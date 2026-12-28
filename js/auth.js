// Log in and join. Nothing is sent: the code is shown on the page for the demo.
const joining = document.body.dataset.page === 'join'; let by = 'mobile', code = '';
const LABEL = { mobile: 'fMobile', email: 'email', nic: 'fNic' }, MODE = { mobile: 'byMobile', email: 'byEmail', nic: 'byNic' };
const fail = (id, key) => { $(id + '-e').textContent = key ? t(key) : ''; $(id).setAttribute('aria-invalid', !!key); $(id).dataset.err = key || ''; };
function renderAuth() {
  $('by').innerHTML = (joining ? ['mobile', 'email'] : ['mobile', 'email', 'nic']).map(k => `<button type="button" role="radio" data-pick="${k}" aria-checked="${k === by}" tabindex="${k === by ? 0 : -1}">${t(MODE[k])}</button>`).join('');
  $('contactL').textContent = t(LABEL[by]); $('contact').inputMode = { mobile: 'tel', email: 'email', nic: 'text' }[by];
  $('contact-h').textContent = by === 'mobile' ? t('hMobile') : by === 'nic' ? `${t('hNic')}. ${t('nicCode')}` : '';
  $('shown').textContent = code;
  document.querySelectorAll('[data-err]').forEach(i => { if (i.dataset.err) fail(i.id, i.dataset.err); });
}
arrowPick($('by'), k => { by = k; $('contact').value = ''; fail('contact'); renderAuth(); });
$('ask').addEventListener('submit', e => {
  e.preventDefault(); const bad = {};
  const c = RULE[by]($('contact').value.trim()); if (c) bad.contact = c;
  if (joining) {
    if (!$('name').value.trim()) bad.name = 'eNeed';
    const n = $('nicIn').value.trim(); if (n ? RULE.nic(n) : $('woman').checked) bad.nicIn = n ? 'eNic' : 'eNicWoman';
  }
  ['name', 'contact', 'nicIn'].forEach(id => { if ($(id)) fail(id, bad[id]); });
  const first = ['name', 'contact', 'nicIn'].find(id => bad[id]); if (first) return $(first).focus();
  code = String(Math.floor(1e5 + Math.random() * 9e5)); $('ask').hidden = true; $('check').hidden = false; renderAuth(); $('digits').focus();
});
$('check').addEventListener('submit', e => {
  e.preventDefault(); if ($('digits').value.replace(/\s/g, '') !== code) { fail('digits', 'eCode'); return $('digits').focus(); }
  // only a name and two yes/no marks are kept, never the number, email or NIC
  if (joining) { user = { name: $('name').value.trim(), nic: !!$('nicIn').value.trim(), woman: $('woman').checked }; save('member', user); save('social', null); save('bio', ''); }
  else user = load('member', { name: t('member'), nic: false, woman: false });
  save('user', user); const next = load('next', 'index.html'); save('next', null); if (!load('pending', null) && (!next || next === 'index.html')) try { sessionStorage.removeItem('sw-in'); } catch {} location.href = next || 'index.html';
});
$('goBack').addEventListener('click', () => { $('check').hidden = true; $('ask').hidden = false; fail('digits'); $('digits').value = ''; $('contact').focus(); });
// signing up to join someone's trip: say whose
const pend = load('pending', null), pendPost = pend && POSTS.find(p => p.id === pend.join);
if (pendPost && $('ask')) $('ask').insertAdjacentHTML('beforebegin', `<div class="join-for">${face(WHO[pendPost.who])}<span><b>${t('joinFor')} ${esc(first(WHO[pendPost.who]))}</b>${place(pendPost.from)} → ${place(pendPost.to)}, ${niceDay(pendPost.date)} ${esc(pendPost.time)}</span></div>`);
renders.push(renderAuth); render();
