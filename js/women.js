const OPTIONS = ['o2', 'o4', 'o5'], set = load('safety', { o2: true, o3: true, o4: true, o5: true });
renders.push(() => { $('options').innerHTML = OPTIONS.map(k => `<label class="switch"><input type="checkbox" role="switch" id="${k}" ${(k === 'o1' ? trip.women : set[k]) ? 'checked' : ''}><span>${t(k)}</span></label>`).join(''); });
$('options').addEventListener('change', e => { if (e.target.id === 'o1') { trip.women = e.target.checked; saveTrip(); } else { set[e.target.id] = e.target.checked; save('safety', set); } });
$('findWomen').addEventListener('click', () => {  });
// Sample emergency numbers; check every one with an official source before launch
const EU112 = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE NO IS CH LI TR UA'.split(' ');
const SOS = { LK: [['119', 'nPolice'], ['1990', 'nAmb'], ['1938', 'nWomen']], US: [['911', 'nAll']], CA: [['911', 'nAll']], MX: [['911', 'nAll']], AR: [['911', 'nAll']], PH: [['911', 'nAll']], GB: [['999', 'nAll'], ['112', 'nAll']], AU: [['000', 'nAll']], NZ: [['111', 'nAll']], IN: [['112', 'nAll'], ['181', 'nWomen']], JP: [['110', 'nPolice'], ['119', 'nAmb']], KR: [['112', 'nPolice'], ['119', 'nAmb']], CN: [['110', 'nPolice'], ['120', 'nAmb']], TH: [['191', 'nPolice'], ['1155', 'nTour']], VN: [['113', 'nPolice'], ['115', 'nAmb']], SG: [['999', 'nPolice'], ['995', 'nAmb']], MY: [['999', 'nAll']], MV: [['119', 'nPolice'], ['102', 'nAmb']], AE: [['999', 'nPolice'], ['998', 'nAmb']], EG: [['122', 'nPolice'], ['123', 'nAmb'], ['126', 'nTour']], ZA: [['10111', 'nPolice'], ['10177', 'nAmb']], BR: [['190', 'nPolice'], ['192', 'nAmb']], ...Object.fromEntries(EU112.map(c => [c, [['112', 'nAll']]])) };
let sosLand = load('land', null) || (trip.from ? PLACES[trip.from].cc : 'LK');
$('sosLand').innerHTML = COUNTRIES.map(([id, name]) => `<option value="${id}">${name}</option>`).join('');
$('sosLand').addEventListener('change', e => { sosLand = e.target.value; renderSos(); });
function renderSos() {
  $('sosLand').value = sosLand; const list = SOS[sosLand];
  $('sosList').innerHTML = list ? list.map(([n, k]) => `<li><a href="tel:${n}">${n}</a><span>${t(k)}</span></li>`).join('') : `<li class="any"><a href="tel:112">112</a><span>${t('sosAny')}</span></li>`;
}
renders.push(renderSos);
render();
