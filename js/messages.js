// Chats open only between people who accepted each other
let open = load('chat', null), warned = '';
// answers for each kind of chat: h = they drive, n = they need a ride, g and d = they joined your post
const TALK = { x: ['x_1', 'x_2', 'x_3'], y: ['y_1', 'y_2', 'y_3'], h: ['h_1', 'h_2', 'h_3', 'h_4'], n: ['n_1', 'n_2', 'n_3'], g: ['g_1', 'g_2', 'g_3'], d: ['d_1', 'd_2', 'd_3'] };
function renderChat() {
  const ids = Object.keys(S.chats).filter(canTalk); if (!ids.includes(open)) open = ids[0];
  $('gate').hidden = !!user && !!ids.length; $('chat').hidden = !$('gate').hidden;
  if (!$('gate').hidden) { if (!user) save('next', 'messages.html'); $('gate').innerHTML = `<p class="empty">${t(user ? 'noChats' : 'needLogin')}</p><a class="btn-green" href="${user ? 'index' : 'login'}.html">${t(user ? 'home' : 'login')}</a>`; return; }
  const c = S.chats[open], w = WHO[open], p = c.post && postBy(c.post), inIt = p && (S.join[p.id] === 'in' || p.gone.includes(open) && p.who === 'me');
  if (c.unread) { c.unread = 0; keep(); badges(); }
  $('threads').innerHTML = ids.map(id => { const last = S.chats[id].log.at(-1); return `<button type="button" data-open="${id}" aria-pressed="${id === open}">${face(WHO[id])}<span><b>${WHO[id].name}</b><small>${last ? esc(last.text) : ''}</small></span></button>`; }).join('');
  $('chatHead').innerHTML = `<a href="profile.html" data-who="${open}">${face(w)}<span><b>${w.name}${tick(w)}</b></span></a><button type="button" class="plain" id="report">${t('report')}</button><button type="button" class="plain" id="block">${t(c.blocked ? 'unblock' : 'block')}</button>`;
  $('about').innerHTML = p ? `<div class="about-trip"><b>${p.kind === 'hang' ? `${t('hangAt')} ${place(p.to)}` : `${place(p.from)} to ${place(p.to)}`}</b><span>${niceDay(p.date)}, ${esc(p.time)}</span>${inIt && isWoman() ? `<span><i class="bi bi-geo-alt" aria-hidden="true"></i> ${t('liveOn')}</span>` : ''}${inIt ? `<a href="live.html" id="live">${t('liveMore')}</a>` : ''}</div>` : '';
  $('log').innerHTML = c.log.map(m => `<p class="${m.sys ? 'sys' : m.me ? 'me' : 'them'}">${esc(m.text)}</p>`).join('') + (c.blocked ? `<p class="sys">${t('blockedNote')}</p>` : '');
  $('log').scrollTop = $('log').scrollHeight; $('say').disabled = $('sendBtn').disabled = !!c.blocked; $('say').placeholder = t('write'); $('say').setAttribute('aria-label', t('write'));
  if (!c.log.length && p && !$('say').value) $('say').value = t(p.kind === 'need' ? 'firstTake' : p.kind === 'hang' ? 'firstHang' : 'firstMsg');
}
$('threads').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) { open = b.dataset.open; save('chat', open); $('say').value = ''; renderChat(); } });
$('chatHead').addEventListener('click', e => { if (e.target.id === 'report') toast('reported'); if (e.target.id === 'block') { S.chats[open].blocked = !S.chats[open].blocked; keep(); renderChat(); } });
$('about').addEventListener('click', e => { if (e.target.id === 'live') { const p = postBy(S.chats[open].post); Object.assign(trip, { from: p.from, to: p.to, here: false }); saveTrip(); } });
$('sayForm').addEventListener('submit', e => {
  e.preventDefault(); const text = $('say').value.trim(); if (!text) return;
  if (/(\+?\d[\s()-]?){8,}|\S+@\S+\.\S+/.test(text) && warned !== text) { warned = text; $('warn').textContent = t('numWarn'); return; }
  $('warn').textContent = warned = ''; const c = S.chats[open], list = TALK[c.role || 'h']; c.log.push({ me: 1, text, time: Date.now() }); $('say').value = '';
  if (c.step < list.length && c.post) { later(1.6, { type: 'msg', who: open, key: list[c.step], done: c.step === list.length - 1 }); c.step++; }
  keep(); renderChat();
});
renders.push(renderChat); render();
