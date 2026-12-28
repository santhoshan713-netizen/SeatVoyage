// Settings: account, privacy, safety, notifications. Kept in this browser for now; later on the server.
const SET = { priv: false, hideLast: false, dm: 'accepted', okCheck: true, shareLive: true, trusted: '', nLike: true, nCom: true, nFol: true, nJoin: true, nMsg: true, nRoute: true, ...load('settings', {}) };
const sw = (k, label, note = '') => `<label class="set-row"><span><b>${label}</b>${note ? `<small>${note}</small>` : ''}</span><input type="checkbox" role="switch" data-set="${k}" ${SET[k] ? 'checked' : ''}></label>`;
function renderSettings() {
  if (!user) { save('next', 'settings.html'); $('setBox').innerHTML = `<div class="set-card"><p class="empty">${t('needLogin')}</p><a class="btn-green" href="join.html">${t('signup')}</a> <a class="btn-line" href="login.html">${t('login')}</a></div>`; return; }
  const me = ME(), woman = isWoman(), blocked = Object.keys(S.chats).filter(id => S.chats[id].blocked);
  $('setBox').innerHTML = `
  <section class="set-card"><h2>${t('sAccount')}</h2>
    <div class="set-me">${face(me)}<div><b>${esc(me.name)}${tick(me)}</b><small>@${esc(me.handle)}</small></div><a class="btn-line" href="profile.html" data-who="me">${t('editBio')}</a></div>
    <div class="set-row"><span><b>${t('sVerify')}</b><small>${me.tick ? t('sVerified') : t('sNotVerified')}</small></span><a class="plain" href="driver.html">${t(me.tick ? 'sDocs' : 'getCheck')}</a></div></section>
  <section class="set-card"><h2>${t('sPrivacy')}</h2>
    ${sw('priv', t('sPriv'), t('sPrivT'))}${sw('hideLast', t('sHideLast'), t('sHideLastT'))}
    <label class="set-row"><span><b>${t('sDm')}</b><small>${t('sDmT')}</small></span><select data-set="dm"><option value="accepted" ${SET.dm === 'accepted' ? 'selected' : ''}>${t('sDmAcc')}</option><option value="following" ${SET.dm === 'following' ? 'selected' : ''}>${t('sDmFol')}</option></select></label></section>
  <section class="set-card"><h2>${t('sSafety')}</h2>
    <div class="set-row"><span><b>${t('wOnlyT')}</b><small>${woman ? t('sWomenOn') : t('sWomenOff')}</small></span><span class="${woman ? 'on-tag' : 'off-tag'}">${t(woman ? 'sOn' : 'sOff')}</span></div>
    ${sw('shareLive', t('o4'))}${sw('okCheck', t('o5'))}
    <label class="set-row"><span><b>${t('sTrusted')}</b><small>${t('sTrustedT')}</small></span><input type="text" data-set="trusted" value="${esc(SET.trusted)}" placeholder="${t('sTrustedP')}" maxlength="60"></label>
    <div class="set-row"><span><b>${t('sosTitle')}</b><small>${t('sosText')}</small></span><a class="plain" href="women.html#sos">${t('footSos')}</a></div></section>
  <section class="set-card"><h2>${t('notif')}</h2>
    ${sw('nLike', t('sNLike'))}${sw('nCom', t('sNCom'))}${sw('nFol', t('sNFol'))}${sw('nJoin', t('sNJoin'))}${sw('nMsg', t('sNMsg'))}${sw('nRoute', t('sNRoute'), t('sNRouteT'))}</section>
  <section class="set-card"><h2>${t('sBlocked')}</h2>${blocked.length ? blocked.map(id => `<div class="set-row"><span>${face(WHO[id])} <b>${esc(WHO[id].name)}</b></span><button type="button" class="plain" data-unblock="${id}">${t('unblock')}</button></div>`).join('') : `<p class="empty-s">${t('sNoBlocked')}</p>`}</section>
  <section class="set-card"><h2>${t('sMore')}</h2>
    <div class="set-row"><span><b>${t('sLang')}</b></span><span>English</span></div>
    <a class="set-row link" href="about.html"><b>${t('aboutUs')}</b><i class="bi bi-chevron-right" aria-hidden="true"></i></a>
    <a class="set-row link" href="women.html"><b>${t('womenNav')}</b><i class="bi bi-chevron-right" aria-hidden="true"></i></a>
    <button type="button" id="logout" class="set-out">${t('logout')}</button></section>`;
}
document.addEventListener('change', e => {
  const k = e.target.dataset.set; if (!k) return;
  SET[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value.trim(); save('settings', SET); toast('sSaved');
});
document.addEventListener('click', e => { const b = e.target.closest('[data-unblock]'); if (b) { S.chats[b.dataset.unblock].blocked = false; keep(); renderSettings(); } });
renders.push(renderSettings); render();
