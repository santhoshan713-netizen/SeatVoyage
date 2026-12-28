// Someone's profile, or your own
const id = load('who', 'me'), own = id === 'me' || !WHO[id]; let part = 'postsTab', edit = false;
function renderProfile() {
  if (own && !user) { save('next', 'profile.html'); $('prof').innerHTML = `<p class="empty">${t('needLogin')}</p><a class="btn-green" href="login.html">${t('login')}</a>`; return; }
  if (!own && !sameSide(id)) { $('prof').innerHTML = `<p class="empty">${t('private')}</p>`; return; }
  const w = whoIs(own ? 'me' : id), posts = allPosts().filter(p => p.who === w.id), count = o => Object.values(o).filter(x => x === 'yes').length, talk = !own && canTalk(id);
  const followers = own ? count(S.inc) : w.followers + (S.fol[id] === 'yes'), following = own ? count(S.fol) : w.following;
  if (edit && $('bio')) return;
  $('prof').innerHTML = `<div class="prof-head">${face(w)}<div><h1>${esc(w.name)}${tick(w)}</h1><p class="handle">@${esc(w.handle)}</p></div></div>
    <dl class="nums"><div><dt>${t('postsN')}</dt><dd>${posts.length}</dd></div><div><dt>${t('followers')}</dt><dd>${followers.toLocaleString('en')}</dd></div><div><dt>${t('followingN')}</dt><dd>${following.toLocaleString('en')}</dd></div></dl>
    ${edit ? `<form id="bioForm"><textarea id="bio" rows="2" maxlength="160" aria-label="${t('editBio')}">${esc(w.bio)}</textarea><button class="btn-green" type="submit">${t('prSave')}</button></form>` : `<p class="bio">${esc(w.bio) || (own ? t('bioEmpty') : '')}</p>`}
    <div class="acts">${own ? `${edit ? '' : `<button type="button" class="btn-line" id="edit">${t('editBio')}</button>`}${w.tick ? '' : `<a class="btn-line" href="driver.html">${t('getCheck')}</a>`}` : `${followBtn(id)}${talk ? `<a class="btn-line" href="messages.html" id="talk">${t('msgTo')}</a>` : ''}`}</div>${own || talk ? '' : `<p class="sample">${t('notMsg')}</p>`}
    ${own ? `<div class="days" id="parts" role="radiogroup" aria-label="${t('profile')}">${['postsTab', 'joinedTab'].map(k => `<button type="button" role="radio" data-pick="${k}" aria-checked="${k === part}" tabindex="${k === part ? 0 : -1}">${t(k)}</button>`).join('')}</div>` : ''}<div id="posts"></div>`;
  showPosts($('posts'), part === 'joinedTab' ? allPosts().filter(p => S.join[p.id] === 'in') : posts, part === 'joinedTab' ? 'noJoined' : 'noPosts');
  if (own) arrowPick($('parts'), k => { part = k; renderProfile(); });
}
$('prof').addEventListener('click', e => { if (e.target.id === 'edit') { edit = true; renderProfile(); $('bio').focus(); } if (e.target.id === 'talk') { talkTo(id, allPosts().find(p => p.who === id)); keep(); } });
$('prof').addEventListener('submit', e => { if (e.target.id !== 'bioForm') return; e.preventDefault(); save('bio', $('bio').value.trim()); edit = false; $('bio').remove(); renderProfile(); });
renders.push(renderProfile); render();
