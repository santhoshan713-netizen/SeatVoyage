// Follow requests, likes and comments
function renderActs() {
  if (!user) { save('next', 'activity.html'); $('acts').innerHTML = `<p class="empty">${t('needLogin')}</p><a class="btn-green" href="login.html">${t('login')}</a>`; return; }
  const asks = Object.keys(S.inc).filter(id => S.inc[id] === 'req'), row = (id, text, side, time) => `<div class="act-row"><a href="profile.html" data-who="${id}">${face(WHO[id])}</a><p><a href="profile.html" data-who="${id}"><b>${WHO[id].name}</b></a> ${text}${time ? ` <small>${ago(time)}</small>` : ''}</p>${side}</div>`;
  const list = S.notes.filter(n => n.type !== 'freq');
  $('acts').innerHTML = (asks.length ? `<h2>${t('reqsT')}</h2>` + asks.map(id => row(id, t('nFreq'), `<div class="acts"><button type="button" class="btn-green" data-yes="${id}">${t('accept2')}</button><button type="button" class="btn-line" data-no="${id}">${t('del2')}</button></div>`)).join('') : '')
    + (list.map(n => row(n.who, { like: t('nLike'), com: `${t('nCom')} ${esc(n.text || '')}`, acc: t('nAcc'), msg: `${t('nMsgT')} “${esc((n.text || '').length > 60 ? n.text.slice(0, 58) + '…' : n.text || '')}”` }[n.type], n.type === 'msg' ? `<a class="btn-line" href="messages.html" data-chat="${n.who}|${n.post || ''}">${t('replyT')}</a>` : n.type === 'acc' ? `<a class="btn-line" href="messages.html" data-chat="${n.who}|${n.post || ''}">${t('msgTo')}</a>` : S.inc[n.who] === 'yes' ? followBtn(n.who) : '', n.time)).join('') || (asks.length ? '' : `<p class="empty">${t('noAct')}</p>`));
  S.notes.forEach(n => { n.seen = 1; }); keep(); badges();
}
$('acts').addEventListener('click', e => {
  const y = e.target.closest('[data-yes]'), n = e.target.closest('[data-no]'), c = e.target.closest('[data-chat]');
  if (y) { const id = y.dataset.yes, from = S.notes.find(x => x.type === 'freq' && x.who === id), p = from && postBy(from.post), role = p?.kind === 'need' ? 'd' : p?.kind === 'hang' ? 'y' : 'g'; S.inc[id] = 'yes'; later(2, { type: 'msg', who: id, key: role + '_0', post: from?.post, role }); refresh(); }
  if (n) { delete S.inc[n.dataset.no]; S.notes = S.notes.filter(x => !(x.type === 'freq' && x.who === n.dataset.no)); refresh(); }
  if (c) { const [id, post] = c.dataset.chat.split('|'); talkTo(id, post && postBy(post)); keep(); }
});
renders.push(renderActs); render();
