// Four-step driver registration. Nothing leaves the browser.
let step = 0, type = '', errors = {};
const STEPS = [['fullName', 'mobile', 'address', 'town', 'facePhoto'], ['nic', 'nicFront', 'nicBack', 'licenceNo', 'licencePhoto', 'clearance'], ['type', 'model', 'plate', 'book', 'empty', 'carPhotos'], []];
const val = id => $(id).value.trim();
const RULES = {
  clearance: () => !$('womanDrv').checked || $('clearance').files.length ? '' : 'ePhoto', // required for women-only rides
  mobile: () => RULE.mobile(val('mobile')),
  nic: () => RULE.nic(val('nic')),
  plate: () => /^[\p{L}\d][\p{L}\d ·-]{1,10}[\p{L}\d]$/u.test(val('plate')) ? '' : 'ePlate',
  type: () => type ? '' : 'eType',
  empty: () => { const n = +val('empty'), v = VEHICLES.find(x => x.id === type); return Number.isInteger(n) && n >= 1 && n <= (v ? v.seats : 8) ? '' : 'eSeats'; },
  carPhotos: () => $('carPhotos').files.length >= 3 ? '' : 'ePhotos'
};
const check = id => RULES[id] ? RULES[id]() : $(id).type === 'file' ? ($(id).files.length ? '' : 'ePhoto') : val(id) ? '' : 'eNeed';

function showErrors() {
  STEPS.flat().forEach(id => {
    const e = errors[id];
    $(id + '-e').textContent = e ? t(e) + (e === 'eSeats' ? ` ${VEHICLES.find(v => v.id === type)?.seats || 8}` : '') : '';
    if (id !== 'type') $(id).setAttribute('aria-invalid', !!e);
  });
}
function fileLabel(id) {
  const f = $(id).files, em = document.querySelector(`label[for="${id}"] em`);
  em.textContent = !f.length ? t('chooseFile') : f.length === 1 ? f[0].name : `${f.length} ${t('photos')}`;
  em.closest('.field').classList.toggle('has', !!f.length);
}
function renderForm() {
  $('typeList').innerHTML = VEHICLES.map((v, i) => `<button type="button" role="radio" data-t="${v.id}" aria-checked="${v.id === type}" tabindex="${v.id === type || (!type && !i) ? 0 : -1}">${vehicleArt(v)}${t(v.id)}</button>`).join('');
  document.querySelectorAll('fieldset').forEach((f, i) => { f.hidden = i !== step; });
  [...$('steps').children].forEach((li, i) => { li.className = i < step ? 'past' : ''; i === step ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current'); });
  $('back').hidden = !step; $('next').textContent = t(step === 3 ? 'send' : 'next');
  document.querySelectorAll('input[type=file]').forEach(i => fileLabel(i.id));
  if (step === 3) $('review').innerHTML = STEPS.flat().filter(id => id !== 'clearance' || $('womanDrv').checked).map(id => {
    const label = id === 'type' ? t('fType') : document.querySelector(`label[for="${id}"] [data-i], label[for="${id}"][data-i]`).textContent;
    const value = id === 'type' ? t(type) : $(id).type === 'file' ? document.querySelector(`label[for="${id}"] em`).textContent : val(id);
    return `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`;
  }).join('');
  showErrors();
}
function go(n) { step = n; renderForm(); $('steps').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); document.querySelector(`[data-step="${n}"] input, [data-step="${n}"] button`)?.focus({ preventScroll: true }); }
function chooseType(id) { type = id; delete errors.type; renderForm(); document.querySelector(`[data-t="${id}"]`).focus(); }

$('typeList').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) chooseType(b.dataset.t); });
$('typeList').addEventListener('keydown', e => {
  const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
  e.preventDefault(); const i = Math.max(0, VEHICLES.findIndex(v => v.id === type));
  chooseType(VEHICLES[(i + d + VEHICLES.length) % VEHICLES.length].id);
});
$('reg').addEventListener('input', e => { const id = e.target.id; if (errors[id]) { delete errors[id]; showErrors(); } if (e.target.type === 'file') fileLabel(id); });
$('womanDrv').addEventListener('change', e => { $('clearBox').hidden = !e.target.checked; delete errors.clearance; showErrors(); });
$('back').addEventListener('click', () => go(step - 1));
$('reg').addEventListener('submit', e => {
  e.preventDefault(); errors = {};
  STEPS[step].forEach(id => { const x = check(id); if (x) errors[id] = x; });
  const first = Object.keys(errors)[0];
  if (first) { showErrors(); (first === 'type' ? document.querySelector('[data-t]') : $(first)).focus(); return; }
  if (step < 3) return go(step + 1);
  $('reg').reset(); $('reg').hidden = $('steps').hidden = true; $('done').hidden = false; $('done').focus();
});
renders.push(() => { if (!$('reg').hidden) renderForm(); });
render();
// keeps ordinary text if the page reloads; identity and licence numbers are left out on purpose
const KEEP = ['fullName', 'town', 'model'];
window.claude?.hot?.snapshot(() => KEEP.map(val));
window.claude?.hot?.ready?.(s => { if (Array.isArray(s)) KEEP.forEach((id, i) => { $(id).value = s[i]; }); });
