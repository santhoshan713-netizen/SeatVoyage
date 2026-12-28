// Likes, comments, follows and messages. DEMO: other people answer by a timer; later this comes from the server.
const S = { likes: {}, com: {}, fol: {}, inc: {}, join: {}, mine: [], notes: [], later: [], chats: {}, clike: {}, ...load('social', {}) };
S.clike ||= {};
const keep = () => save('social', S);
const ME = () => ({ id: 'me', name: user?.name || t('member'), handle: (user?.name || 'me').toLowerCase().trim().replace(/\s+/g, '.'), bio: load('bio', ''), tick: !!user?.nic, women: !!user?.woman, trips: 0, rate: 0, since: new Date().getFullYear() });
const myTrips = () => S.mine.filter(p => p.kind === 'drive').length;
const whoIs = id => id === 'me' ? ME() : WHO[id];
const face = p => `<span class="av c${p.id === 'me' ? 0 : Object.keys(WHO).indexOf(p.id) % 5 + 1}" aria-hidden="true">${esc(p.name[0])}</span>`;
const tick = p => p.tick ? `<i class="bi bi-patch-check-fill tick" role="img" aria-label="${t('verified')}"></i>` : '';
const ago = time => { const m = (Date.now() - time) / 6e4; return m < 1 ? t('justNow') : m < 60 ? `${Math.floor(m)} ${t('mn')}` : m < 1440 ? `${Math.floor(m / 60)} ${t('hr')}` : `${Math.floor(m / 1440)} ${t('dy')}`; };
// women see and meet only women; nobody else sees their posts, comments or profile
const isWoman = () => !!(user && user.woman && user.nic), sameSide = id => id === 'me' || WHO[id].women === isWoman();
// prices are not allowed in posts and comments: people talk about petrol in messages
const hasPrice = text => /(\brs\.?|\blkr|\busd|\beur|[$€£₹])\s*\d|\d\s*(rs\b|lkr\b|rupees|usd\b|dollars|euros?\b|\/[=-]|[$€£₹])/i.test(text);
const allPosts = () => [...S.mine.filter(p => p.date >= localDay()), ...POSTS].filter(p => sameSide(p.who)).sort((a, b) => b.time0 - a.time0);
const postBy = id => allPosts().find(p => p.id === id);
const seatsLeft = p => p.seats - p.gone.length - (S.join[p.id] === 'in' ? 1 : 0);
const comments = p => [...(p.com || []).map(([who, text, h]) => ({ who, text, time: Date.now() - h * 36e5 })), ...(S.com[p.id] || [])].filter(c => sameSide(c.who));
const canTalk = id => sameSide(id) && (S.fol[id] === 'yes' || S.inc[id] === 'yes');
const later = (sec, act) => S.later.push({ due: Date.now() + sec * 1000, ...act });
const note = n => S.notes.unshift({ time: Date.now(), ...n });
// an account is needed to take part
function member() { if (user) return true; save('next', location.pathname.split('/').pop() || 'index.html'); location.href = 'join.html'; return false; }

function follow(id, post = null) {
  if (S.fol[id]) delete S.fol[id]; else { S.fol[id] = 'req'; later(3, { type: 'accept', who: id, post }); }
}
const followText = id => t(S.fol[id] === 'yes' ? 'following' : S.fol[id] ? 'requested' : S.inc[id] === 'yes' ? 'followBack' : 'follow');
const followBtn = id => `<button type="button" class="fol ${S.fol[id] || ''}" data-follow="${id}">${followText(id)}</button>`;
function joinPost(p) {
  S.join[p.id] = 'asked'; S.likes[p.id] = 1; (S.com[p.id] ||= []).push({ who: 'me', text: t(p.kind === 'need' ? 'canTakeU' : 'wantJoin'), time: Date.now() });
  if (S.fol[p.who] !== 'yes' && !S.fol[p.who]) { follow(p.who, p.id); toast('askSent'); }
}
// what the other people do, when their time comes
const ACT = {
  accept: a => { if (!S.fol[a.who]) return false; S.fol[a.who] = 'yes'; note({ type: 'acc', who: a.who, post: a.post }); },
  like: a => { const p = S.mine.find(x => x.id === a.post); if (!p) return false; p.likes++; note({ type: 'like', who: a.who, post: a.post }); },
  com: a => { if (!S.mine.some(x => x.id === a.post)) return false; (S.com[a.post] ||= []).push({ who: a.who, text: a.text, time: Date.now() }); note({ type: 'com', who: a.who, post: a.post, text: a.text }); },
  freq: a => { if (S.inc[a.who]) return false; S.inc[a.who] = 'req'; note({ type: 'freq', who: a.who, post: a.post }); },
  msg: a => { const c = S.chats[a.who] ||= { log: [], step: 0, post: a.post, role: a.role }; if (c.blocked) return false; c.log.push({ text: t(a.key), time: Date.now() }); c.unread = 1; note({ type: 'msg', who: a.who, post: c.post, text: t(a.key) });
    if (a.done) { const p = postBy(c.post); if (p && p.who === 'me') { if (!p.gone.includes(a.who) && p.gone.length < p.seats) p.gone.push(a.who); c.log.push({ sys: 1, text: `${first(WHO[a.who])} ${t('theyIn')}` }); } else if (p) { S.join[p.id] = 'in'; c.log.push({ sys: 1, text: t('youIn') }); } } }
};
function clockTick() {
  const now = Date.now(), due = S.later.filter(x => x.due <= now); if (!due.length) return;
  S.later = S.later.filter(x => x.due > now); due.forEach(x => ACT[x.type](x)); keep(); badges(); renders.forEach(f => f());
}
function badges() {
  const a = S.notes.filter(n => !n.seen).length, m = Object.values(S.chats).filter(c => c.unread).length;
  [['nAct', a], ['nMsg', m]].forEach(([id, n]) => { $(id).hidden = !n || !user; $(id).textContent = n; });
  document.querySelectorAll('.nActDot').forEach(d => { d.hidden = !a || !user; }); document.querySelectorAll('.nMsgDot').forEach(d => { d.hidden = !m || !user; });
}

// what makes a person easy to trust: checked ID, trips done, rating, people you know
function trustLine(w) {
  const known = w.id === 'me' ? [] : Object.values(WHO).filter(x => x.id !== w.id && sameSide(x.id) && S.fol[x.id] === 'yes').slice(0, 1).map(first);
  const sample = known.length ? known : w.id === 'me' ? [] : [first(Object.values(WHO).find(x => x.id !== w.id && sameSide(x.id)))];
  return [w.tick && `<span><i class="bi bi-person-check" aria-hidden="true"></i>${t('verified')}</span>`, w.trips ? `<span><i class="bi bi-star-fill" aria-hidden="true"></i>${w.rate} · ${w.trips} ${t('tripsDone')}</span>` : `<span>${t('newHere')}</span>`,
    sample.length && `<span><i class="bi bi-people" aria-hidden="true"></i>${t('knows')} ${sample[0]}</span>`].filter(Boolean).join('');
}
// seats as little chairs: taken and free
const seatRow = (all, taken) => `<span class="chairs" aria-hidden="true">${Array.from({ length: Math.min(all, 8) }, (_, i) => `<i class="bi bi-person${i < taken ? '-fill' : ''}"></i>`).join('')}</span>`;
function tripBox(p, left) {
  const bits = [p.v ? `<li>${vehicleArt(vehicleOf(p.v))}${t(p.v)}</li>` : '', ...(p.tags || []).map(k => `<li><i class="bi bi-${TAGS[k]}" aria-hidden="true"></i>${t(k)}</li>`)].join('');
  return bits ? `<ul class="vibe">${bits}</ul>` : '';
}
// date, time and seats in one short line for the glass label on the picture
function tripFacts(p, left) {
  const hang = p.kind === 'hang', drive = p.kind === 'drive';
  const seats = left < 1 && p.kind !== 'need' ? t('fFull') : hang ? plural(left, 'spot1', 'spots2') : drive ? plural(left, 'seat1', 'seats2') : plural(p.seats, 'people1', 'people2');
  return `<span><i class="bi bi-calendar3" aria-hidden="true"></i>${niceDay(p.date)}</span><span><i class="bi bi-clock" aria-hidden="true"></i>${esc(p.time)}</span><span><i class="bi bi-person" aria-hidden="true"></i>${seats}</span>`;
}
const TAGS = { tChat: 'chat-dots', tMusic: 'music-note-beamed', tQuiet: 'volume-mute', tTea: 'cup-hot', tPhotos: 'camera', tBags: 'suitcase', tHelmet: 'shield-check', tPets: 'heart', tAc: 'snow' };
// ---- one post
const openCom = new Set();
function postCard(p) {
  const w = whoIs(p.who), mine = p.who === 'me', list = comments(p), more = openCom.has(p.id), liked = !!S.likes[p.id], left = seatsLeft(p), n = p.likes + (liked ? 1 : 0), state = S.join[p.id];
  const gone = [...p.gone, ...(state === 'in' ? ['me'] : [])];
  const act = actBtn(p);
  return cardHtml(p, w, mine, list, more, liked, left, n, gone, act);
}
// the main button of a post: join, message, asked, full or delete
function actBtn(p) {
  const w = whoIs(p.who), mine = p.who === 'me', left = seatsLeft(p), state = S.join[p.id];
  return mine ? `<button type="button" class="plain" data-del="${p.id}">${t('deleteP')}</button>` : state === 'in' ? `<a class="btn-line" href="messages.html" data-talk="${p.id}">${t('msgTo')}</a>` : state ? (canTalk(p.who) ? `<a class="btn-green" href="messages.html" data-talk="${p.id}">${t('msgTo')} ${first(w)}</a>` : `<button type="button" class="btn-line" disabled>${t('asked')}</button>`)
    : p.kind !== 'need' && left < 1 ? `<button type="button" class="btn-line" disabled>${t(p.kind === 'hang' ? 'noSpot' : 'noSeat')}</button>` : `<button type="button" class="btn-green" data-join="${p.id}">${t(p.kind === 'need' ? 'canTakeU' : 'wantJoin')}</button>`;
}
function cardHtml(p, w, mine, list, more, liked, left, n, gone, act) {
  const live = window.tripState && p.kind === 'drive' && tripState(p).phase === 'live', hang = p.kind === 'hang';
  const known = w.id === 'me' ? '' : (Object.values(WHO).find(x => x.id !== w.id && sameSide(x.id) && S.fol[x.id] === 'yes') || Object.values(WHO).find(x => x.id !== w.id && sameSide(x.id)));
  const sub = [w.trips ? `<span><i class="bi bi-star-fill" aria-hidden="true"></i>${w.rate} · ${w.trips} ${t('tripsDone')}</span>` : `<span>${t('newHere')}</span>`, known ? `<span>${t('knows')} ${first(known)}</span>` : ''].join('');
  const pic = p.photo ? `<img src="${p.photo}" alt="">` : p.pic ? `<img src="images/${p.pic}.jpg" alt="${place(p.to)}" loading="lazy">` : hang ? `<div class="hang-pic"><i class="bi bi-people-fill" aria-hidden="true"></i></div>` : window.miniMap ? miniMap(p.from, p.to) : '';
  const where = hang ? `<i class="bi bi-geo-alt-fill" aria-hidden="true"></i>${place(p.to)}` : `${place(p.from)}<i class="bi bi-arrow-right" aria-hidden="true"></i>${place(p.to)}`;
  const peek = list.slice(-1).map(c => `<p><a href="profile.html" data-who="${c.who}"><b>${esc(whoIs(c.who).handle)}</b></a> ${esc(c.text)}</p>`).join('');
  return `<article class="post-card k2-${p.kind}" data-post="${p.id}">
    <header><a href="profile.html" data-who="${p.who}">${face(w)}<span><b>${esc(w.name)}${tick(w)}</b><small class="sub">${sub}</small></span></a>${mine ? '' : followBtn(p.who)}</header>
    <p class="words">${esc(p.text)}</p>
    ${tripBox(p, left)}
    <div class="shot-box"${hang ? '' : ` data-route="${p.id}" role="button" tabindex="-1" aria-label="${t('seeRoute')}"`}>${pic}
      <div class="glass-top"><em class="chip k-${p.kind}">${t('kind_' + p.kind)}</em>${live ? `<em class="chip live"><i></i>${t('liveNow')}</em>` : ''}${w.women ? `<em class="chip pink">${t('tOnly')}</em>` : ''}<em class="chip safe" title="${t('sLive')} · ${t('sNum')} · ${t('sFree')}"><i class="bi bi-shield-check" aria-hidden="true"></i>${t('safeChip')}</em></div>
      <div class="glass-way"><b>${where}</b><p>${tripFacts(p, left)}</p></div></div>
    <div class="post-acts"><button type="button" data-like="${p.id}" aria-pressed="${liked}" aria-label="${t('like')}"><i class="bi bi-heart${liked ? '-fill' : ''}" aria-hidden="true"></i></button><button type="button" data-com="${p.id}" aria-label="${t('comments')}"><i class="bi bi-chat" aria-hidden="true"></i></button>${hang ? '' : `<button type="button" data-route="${p.id}" aria-label="${t('seeRoute')}"><i class="bi bi-signpost-2" aria-hidden="true"></i></button>`}<span class="act-main">${act}</span></div>
    <p class="count-line"><b>${plural(n, 'like1', 'likes2')}</b>${gone.length ? `<span class="gone">${gone.slice(0, 3).map(id => face(whoIs(id))).join('')}${gone.map(id => id === 'me' ? t('going') : first(WHO[id])).join(', ')}${gone.includes('me') && gone.length === 1 ? '' : gone.length === 1 ? ` ${t('goes1')}` : ''}</span>` : ''}</p>
    <div class="coms">${list.length ? `<button type="button" class="more" data-com="${p.id}">${list.length > 1 ? `${t('viewAll')} ${list.length} ${t('commentsW')}` : t('viewOne')}</button>${peek}` : `<button type="button" class="more" data-com="${p.id}">${t('addCom')}</button>`}</div>
    <p class="ago">${ago(p.time0)}</p></article>`;
}
const showPosts = (box, list, none = 'nothing') => { // keep a half-written comment while the page changes
  const el = document.activeElement, id = el?.closest?.('[data-form]')?.dataset.form, text = id && el.value;
  box.innerHTML = list.map(postCard).join('') || `<p class="empty">${t(none)}</p><a class="btn-green" href="offer.html">${t('postTrip')}</a>`;
  if (id) { const i = box.querySelector(`[data-form="${id}"] input`); if (i) { i.value = text; i.focus({ preventScroll: true }); } }
};
const refresh = () => { keep(); badges(); renders.forEach(f => f()); };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-like],[data-com],[data-join],[data-follow],[data-del],[data-talk]'); if (!b) return; const d = b.dataset;
  if (d.com) { openSheet(d.com); return; }
  if (!user && d.join) save('pending', { join: d.join, page: location.pathname.split('/').pop() || 'index.html' });
  if (!member()) { e.preventDefault(); return; }
  if (d.like) S.likes[d.like] ? delete S.likes[d.like] : S.likes[d.like] = 1;
  if (d.follow) follow(d.follow);
  if (d.join) joinPost(postBy(d.join));
  if (d.del) S.mine = S.mine.filter(p => p.id !== d.del);
  if (d.talk) { const p = postBy(d.talk); talkTo(p.who, p); return keep(); }
  refresh(); document.querySelector(d.like ? `[data-like="${d.like}"]` : d.follow ? `[data-follow="${d.follow}"]` : 'none')?.focus({ preventScroll: true });
});
// open a chat about a post
function talkTo(id, p) { const c = S.chats[id] ||= { log: [], step: 0 }; if (p && c.post !== p.id) Object.assign(c, { post: p.id, role: p.kind === 'need' ? 'n' : p.kind === 'hang' ? 'x' : 'h', step: 0 }); save('chat', id); }
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-form]'); if (!f) return; e.preventDefault(); const text = f.querySelector('input').value.trim(), id = f.dataset.form; if (!text || !member()) return; if (hasPrice(text)) return toast('noPrice');
  (S.com[id] ||= []).push({ who: 'me', text, time: Date.now() }); openCom.add(id); f.querySelector('input').value = ''; refresh();
});
setInterval(clockTick, 700); renders.push(badges);

// after signing up from "I want to join", the request goes out by itself
(() => {
  const pend = load('pending', null); if (!user || !pend) return; save('pending', null);
  const p = postBy(pend.join); if (!p || S.join[p.id]) return;
  joinPost(p); keep(); setTimeout(() => { refresh(); document.querySelector(`[data-post="${p.id}"]`)?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }, 400);
})();

// Comments open in a sheet that slides up from the bottom, like Instagram
let sheetFor = null;
// each comment gets a key so people can like it; sample comments start with a few likes
const comKey = (p, c, i) => `${p.id}:${c.who}:${i}`;
const comBase = (c, i) => c.who === 'me' ? 0 : [...(c.text + c.who)].reduce((a, ch) => a + ch.charCodeAt(0), i) % 14;
function comRow(p, c, i) {
  const k = comKey(p, c, i), on = !!S.clike[k], n = comBase(c, i) + (on ? 1 : 0), who = whoIs(c.who);
  return `<div class="c" data-ck="${k}">${face(who)}<div class="cb"><p><b>${esc(who.handle)}</b><small>${c.time ? ago(c.time) : ''}</small></p><p class="ct">${esc(c.text)}</p>
    <p class="cacts"><button type="button" data-creply="${esc(who.handle)}">${t('replyC')}</button><button type="button" data-cshare="${i}">${t('shareC')}</button>${n ? `<span>${plural(n, 'like1', 'likes2')}</span>` : ''}</p></div>
    <button type="button" class="cl" data-clike="${k}" aria-pressed="${on}" aria-label="${t('like')}"><i class="bi bi-heart${on ? '-fill' : ''}" aria-hidden="true"></i>${n ? `<em>${n}</em>` : ''}</button></div>`;
}
function sheetHtml(p) {
  const list = comments(p), w = whoIs(p.who);
  return `<div class="sheet-grab" aria-hidden="true"></div><header><b>${t('comments')}</b><button type="button" class="x" data-close-sheet aria-label="${t('close')}"><i class="bi bi-x-lg" aria-hidden="true"></i></button></header>
    <div class="sheet-list"><div class="c op">${face(w)}<div class="cb"><p><b>${esc(w.handle)}</b><small>${ago(p.time0)}</small></p><p class="ct">${esc(p.text)}</p></div></div>
    ${list.map((c, i) => comRow(p, c, i)).join('') || `<p class="none">${t('noComYet')}</p>`}</div>
    <div class="emoji-row" aria-label="${t('quickC')}">${['❤️', '🙌', '🔥', '👏', '😢', '😍', '😮', '😂'].map(e => `<button type="button" data-emoji="${e}">${e}</button>`).join('')}</div>
    <form class="sheet-form">${face(ME())}<input type="text" maxlength="300" placeholder="${t('addComFor')} ${esc(first(w))}…" aria-label="${t('addCom')}" autocomplete="off"><button type="submit">${t('sendC')}</button></form>`;
}
const redrawSheet = () => { const bg = $('sheetBg'), list = bg?.querySelector('.sheet-list'); if (!bg || !sheetFor) return; const top = list.scrollTop, text = bg.querySelector('.sheet-form input').value;
  bg.firstChild.innerHTML = sheetHtml(postBy(sheetFor)); bg.querySelector('.sheet-list').scrollTop = top; bg.querySelector('.sheet-form input').value = text; };
document.addEventListener('click', e => {
  const like = e.target.closest('[data-clike]'), reply = e.target.closest('[data-creply]'), share = e.target.closest('[data-cshare]'), emo = e.target.closest('[data-emoji]');
  if (like) { if (!member()) return; const k = like.dataset.clike; S.clike[k] ? delete S.clike[k] : S.clike[k] = 1; keep(); redrawSheet();
    const b = $('sheetBg')?.querySelector(`[data-clike="${CSS.escape(k)}"]`); if (b && S.clike[k]) { b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 400); } return; }
  if (reply) { const i = $('sheetBg').querySelector('.sheet-form input'); i.value = `@${reply.dataset.creply} `; i.focus(); return; }
  if (emo) { const i = $('sheetBg').querySelector('.sheet-form input'); i.value += emo.dataset.emoji; i.focus(); return; }
  if (share) { const p = postBy(sheetFor), c = comments(p)[+share.dataset.cshare]; if (!c) return;
    const text = `“${c.text}” — ${whoIs(c.who).handle}, on ${whoIs(p.who).name}’s post on SeatVoyage`, url = location.href.split('#')[0];
    if (navigator.share) navigator.share({ title: 'SeatVoyage', text, url }).catch(() => {});
    else navigator.clipboard?.writeText(`${text}\n${url}`).then(() => toast('copiedC'), () => toast('copiedC'));
  }
});
// double-tap a comment to like it, like Instagram
document.addEventListener('dblclick', e => { const row = e.target.closest('.sheet .c[data-ck]'); if (row && !S.clike[row.dataset.ck]) row.querySelector('[data-clike]')?.click(); });
function openSheet(id) {
  const p = postBy(id); if (!p) return; sheetFor = id;
  let bg = $('sheetBg'); if (!bg) { bg = document.createElement('div'); bg.id = 'sheetBg'; bg.className = 'sheet-bg'; bg.innerHTML = '<section class="sheet" role="dialog" aria-modal="true"></section>'; document.body.appendChild(bg); }
  bg.firstChild.innerHTML = sheetHtml(p); bg.hidden = false; requestAnimationFrame(() => bg.classList.add('on')); document.documentElement.classList.add('sheet-open');
  const list = bg.querySelector('.sheet-list'); list.scrollTop = list.scrollHeight;
  setTimeout(() => bg.querySelector('.sheet-form input')?.focus({ preventScroll: true }), 250);
}
function closeSheet() { const bg = $('sheetBg'); if (!bg) return; bg.classList.remove('on'); document.documentElement.classList.remove('sheet-open'); sheetFor = null; setTimeout(() => { if (!bg.classList.contains('on')) bg.hidden = true; }, 260); }
document.addEventListener('click', e => { if (e.target.closest('[data-close-sheet]') || e.target.id === 'sheetBg') closeSheet(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheetFor) closeSheet(); });
document.addEventListener('submit', e => {
  const f = e.target.closest('.sheet-form'); if (!f) return; e.preventDefault();
  const input = f.querySelector('input'), text = input.value.trim(), id = sheetFor; if (!text || !id) return;
  if (!member()) return; if (hasPrice(text)) return toast('noPrice');
  (S.com[id] ||= []).push({ who: 'me', text, time: Date.now() }); input.value = ''; refresh();
  $('sheetBg').firstChild.innerHTML = sheetHtml(postBy(id)); const list = $('sheetBg').querySelector('.sheet-list'); list.scrollTop = list.scrollHeight; $('sheetBg').querySelector('.sheet-form input').focus({ preventScroll: true });
});
// drag the sheet down to close it
(() => { let y0 = null, dy = 0;
  document.addEventListener('touchstart', e => { const g = e.target.closest('.sheet-grab, .sheet > header'); if (g) { y0 = e.touches[0].clientY; dy = 0; } }, { passive: true });
  document.addEventListener('touchmove', e => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); const s = document.querySelector('.sheet'); if (s) s.style.transform = `translateY(${dy}px)`; }, { passive: true });
  document.addEventListener('touchend', () => { if (y0 === null) return; const s = document.querySelector('.sheet'); if (s) s.style.transform = ''; if (dy > 90) closeSheet(); y0 = null; });
})();
