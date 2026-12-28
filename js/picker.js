// Search box for a place or a country
let plain; // places with a simple spelling, made once when someone starts to type
const landNow = () => load('land', null);
function findPlaces(text) {
  const q = fold(text), here = landNow();
  if (!q) return here ? COUNTRY[here].spots.map(s => s.id) : [['LK', 'Ella'], ['JP', 'Kyoto'], ['IT', 'Rome'], ['TH', 'Bangkok'], ['PE', 'Cusco'], ['MA', 'Marrakesh']].map(x => at(...x));
  plain ||= Object.values(PLACES).map(p => ({ id: p.id, cc: p.cc, s: fold(p.name), area: p.district ? fold(p.district).slice(0, 30) : '', rank: p.cc === 'LK' ? (LINKS[p.id] ? 0 : .6) : Math.min(.9, COUNTRY[p.cc].rows.indexOf(p.id) / 900) }));
  const found = plain.map(p => {
    const n = p.s === q ? 0 : p.s.startsWith(q) ? 1.5 : p.area && p.area.startsWith(q) && here === 'LK' ? 2.8 : q.length > 2 && p.s.includes(q) ? 3.4 : 9;
    return n < 9 && [n + p.rank - (p.cc === here ? 1.6 : 0), p.id];
  }).filter(Boolean).sort((a, b) => a[0] - b[0]).slice(0, 40).map(x => x[1]);
  const lands = q.length > 2 ? findLands(text).slice(0, 2).flatMap(c => COUNTRY[c].spots.map(s => s.id)) : [];
  return [...new Set([...(lands.length && plain.some(p => p.s === q) ? [] : lands), ...found, ...lands])];
}
const ALIAS = { US: 'usa america', GB: 'uk england scotland wales britain', AE: 'uae dubai', LK: 'ceylon', NL: 'holland', CZ: 'czech republic', TR: 'turkey', MM: 'burma', KR: 'korea', CI: 'ivory coast' };
function findLands(text) {
  const q = fold(text); if (!q) return COUNTRIES.map(c => c[0]);
  return COUNTRIES.map(([id, name]) => { const s = fold(name); return [s.startsWith(q) ? 0 : name.split(/[\s-]/).some(w => fold(w).startsWith(q)) ? 1 : (ALIAS[id] || '').split(' ').some(w => w.startsWith(q)) ? 1 : s.includes(q) ? 2 : 9, id]; }).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
// options: hint = placeholder text key, here = offer the current location first, shown = text for the chosen place, lands = choose a country instead
function placePicker(input, get, set, { hint = 'whereTo', here = null, lands = false, shown = id => lands ? COUNTRY[id].name : place(id) } = {}) {
  const list = document.createElement('ul'); let found = [], on = -1;
  list.id = input.id + '-list'; list.className = 'places'; list.hidden = true; list.setAttribute('role', 'listbox'); input.after(list);
  Object.entries({ role: 'combobox', 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': list.id, autocomplete: 'off', spellcheck: 'false' }).forEach(([k, v]) => input.setAttribute(k, v));
  const draw = () => {
    list.innerHTML = found.map((id, i) => `<li role="option" id="${list.id}-${i}" data-id="${id}" aria-selected="${i === on}">${id === 'here' ? `<b class="here"><i class="bi bi-crosshair" aria-hidden="true"></i>${t('useHere')}</b><small>${t('hereDemo')} ${place(herePlace())}</small>` : lands ? `<b>${COUNTRY[id].name}</b>` : `<b>${place(id)}</b><small>${region(id)}</small>`}</li>`).join('') || `<li class="none">${t(lands ? 'noLand' : 'noPlace')}</li>`;
    on >= 0 ? input.setAttribute('aria-activedescendant', `${list.id}-${on}`) : input.removeAttribute('aria-activedescendant');
    list.children[on]?.scrollIntoView({ block: 'nearest' });
  };
  const open = text => { found = (lands ? findLands : findPlaces)(text); if (here && !text) found = ['here', ...found]; on = text ? 0 : -1; list.hidden = false; input.setAttribute('aria-expanded', 'true'); draw(); };
  const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); input.value = get() ? shown(get()) : ''; };
  const choose = id => { if (id === 'here') { close(); input.value = t('locating'); here(); } else { set(id); close(); } };
  input.addEventListener('focus', () => { input.select(); open(''); });
  input.addEventListener('click', () => { if (list.hidden) { input.select(); open(''); } });
  input.addEventListener('mousedown', e => { if (document.activeElement === input) { e.preventDefault(); input.select(); } });
  input.addEventListener('input', () => open(input.value));
  input.addEventListener('blur', () => { if (!list.hidden) close(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') return close();
    if (e.key === 'Enter' && !list.hidden) { e.preventDefault(); if (found[on]) choose(found[on]); return; }
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return;
    e.preventDefault(); if (list.hidden) return open(''); on = (on + d + found.length) % found.length; draw();
  });
  list.addEventListener('mousedown', e => { e.preventDefault(); const li = e.target.closest('[data-id]'); if (li) { choose(li.dataset.id); input.blur(); } });
  return { refresh: () => { input.value = get() ? shown(get()) : ''; input.placeholder = t(hint); } };
}
