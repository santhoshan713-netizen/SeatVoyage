// Who is around you: drivers and people who need a ride within 100 km, on a big live map.
// DEMO: the people and where they are come from a sample made for each place; later this comes from the server and their phones.
const RADIUS = 100, KM = 50000 / 40075; // map units per km at the equator
let nearAt = load('nearAt', null), nearPick = null, nearTab = 'all', nearPeople = [], nearView = null; // nearView: where the map looks after zooming or dragging
const seeded = text => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; };
const flatPt = (lat, lon) => flatOf(lat, lon);
// sample people around one place: near real towns, so nobody stands in the sea
function peopleAround(id) {
  const c = PLACES[id], r = seeded(id + (isWoman() ? 'w' : 'm')), towns = COUNTRY[c.cc].rows.filter(x => airKm(id, x) < RADIUS * .95).slice(0, 60);
  const far = COUNTRY[c.cc].rows.filter(x => airKm(id, x) > 30 && airKm(id, x) < 400).slice(0, 80), pool = Object.values(WHO).filter(w => sameSide(w.id)).sort(() => r() - .5);
  return pool.slice(0, 10 + Math.floor(r() * (pool.length - 9))).map((w, i) => {
    const town = towns.length ? towns[Math.floor(r() * towns.length)] : id, a = r() * 6.283, k = r() * 4, lat = PLACES[town].lat + Math.sin(a) * k / 111, lon = PLACES[town].lon + Math.cos(a) * k / 111 / Math.cos(PLACES[town].lat * Math.PI / 180);
    const to = far.length ? far[Math.floor(r() * far.length)] : town, h = 6 + Math.floor(r() * 14), kind = ['d', 'p', 'd', 'h', 'p'][i % 5], drive = kind === 'd';
    return { w, kind, drive, hang: kind === 'h', lat, lon, from: town, to, time: `${String(h).padStart(2, '0')}:${r() > .5 ? '30' : '00'}`, day: Math.floor(r() * 3), seats: 1 + Math.floor(r() * 3), v: ['bike', 'small', 'small', 'big', 'van'][Math.floor(r() * 5)], km: Math.round(Math.hypot((lat - c.lat) * 111, (lon - c.lon) * 111 * Math.cos(c.lat * Math.PI / 180))) };
  });
}
function drawNear() {
  const svg = $('nearMap'), c = PLACES[nearAt], [cx, cy] = flatPt(c.lat, c.lon), R = RADIUS * KM / Math.cos(c.lat * Math.PI / 180);
  const W = svg.clientWidth || 800, H = svg.clientHeight || 420, base = R * 2.7, v = nearView || { x: cx, y: cy, h: base }, h = v.h, w = h * W / H, px = h / H, x0 = v.x - w / 2, y0 = v.y - h / 2, far = h > base * 3;
  const inView = (x, y, m = 0) => x > x0 - m && x < x0 + w + m && y > y0 - m && y < y0 + h + m;
  const lands = Object.values(COUNTRY).filter(k => { const [a, b, d, e] = k.box, p = flatPt(e, a), q = flatPt(b, d); return p[0] < x0 + w && q[0] > x0 && p[1] < y0 + h && q[1] > y0; });
  // main roads (Sri Lanka has a road list; elsewhere only towns are shown)
  let roads = '';
  if (!far) for (const a in LINKS) for (const [b] of LINKS[a]) { if (a > b) continue; const [x1, y1] = flatPt(PLACES[a].lat, PLACES[a].lon), [x2, y2] = flatPt(PLACES[b].lat, PLACES[b].lon);
    if (inView(x1, y1, w * .3) || inView(x2, y2, w * .3)) roads += `M${x1} ${y1}L${x2} ${y2}`; }
  // town names: big towns first, skipping any that would sit on top of another name
  const taken = [[cx - 30 * px, cy - 34 * px, 170 * px, 40 * px]], hit = (x, y, bw, bh) => taken.some(([X, Y, Wd, Hd]) => x < X + Wd && x + bw > X && y < Y + Hd && y + bh > Y);
  const showName = nearPeople.map((p, i) => { const [x, y] = flatPt(p.lat, p.lon), bw = (first(p.w).length * 7.2 + 8) * px, bh = 16 * px, bx = x + 11 * px, by = y - 21 * px; if (far && nearPick !== i) return false; if (nearPick !== i && hit(bx, by, bw, bh)) return false; taken.push([bx, by, bw, bh]); return true; });
  // zoomed out: the biggest towns of every country in view; zoomed in: the towns and road stops of this country
  const size = k => { const [a, b, d, e] = k.box; return (d - a) * (e - b); }, pool = far ? [...lands].sort((p, q) => size(q) - size(p)).flatMap(k => (k.rows || []).slice(0, h > base * 40 ? 1 : h > base * 12 ? 2 : 4)) : [...new Set([...NODES.filter(id => PLACES[id].cc === c.cc), ...COUNTRY[c.cc].rows.slice(0, 400)])].filter(id => id !== nearAt);
  let towns = '', count = 0;
  for (const id of pool) { if (count >= (W < 600 ? (far ? 14 : 9) : (far ? 28 : 16))) break; const [x, y] = flatPt(PLACES[id].lat, PLACES[id].lon); if (!inView(x, y, -20 * px)) continue;
    const name = place(id), bw = (name.length * 7.6 + 14) * px, bh = 20 * px; if (hit(x - 4 * px, y - 12 * px, bw, bh)) continue; taken.push([x - 4 * px, y - 12 * px, bw, bh]); count++;
    towns += `<circle cx="${x}" cy="${y}" r="${3.5 * px}" class="town"/><text x="${x + 8 * px}" y="${y + 5 * px}" font-size="${14 * px}" class="town">${name}</text>`; }
  svg.setAttribute('viewBox', `${x0} ${y0} ${w} ${h}`);
  svg.innerHTML = lands.map(k => SHAPES[k.id] ? `<path class="land" d="${SHAPES[k.id]}"/>` : '').join('')
    + (roads ? `<path class="road" d="${roads}" stroke-width="${2.2 * px}"/>` : '')
    + `<circle cx="${cx}" cy="${cy}" r="${R}" class="ring"/>${far ? '' : `<text x="${cx}" y="${cy - R - 8 * px}" font-size="${14 * px}" class="ring-t" text-anchor="middle">100 km</text>`}` + towns
    + nearPeople.map((p, i) => { const [x, y] = flatPt(p.lat, p.lon), on = nearPick === i;
      return `<g class="pin ${p.kind}${on ? ' on' : ''}" data-i="${i}" transform="translate(${x} ${y})">${p.drive ? `<circle r="${16 * px}" class="pulse"/>` : ''}<circle r="${(on ? 11 : 8) * px}"/>${showName[i] ? `<text x="${12 * px}" y="${-9 * px}" font-size="${12.5 * px}" class="who-t">${esc(first(p.w))}</text>` : ''}</g>`; }).join('')
    + `<circle cx="${cx}" cy="${cy}" r="${20 * px}" class="me-halo"/><circle cx="${cx}" cy="${cy}" r="${9 * px}" class="me"/><text x="${cx + 14 * px}" y="${cy - 12 * px}" font-size="${17 * px}" class="you">${t('youHere')} · ${place(nearAt)}</text>`;
}
function nearCardHtml(p) {
  const w = p.w, when = `${niceDay(localDay(p.day))}, ${p.time}`;
  return `<button type="button" class="x" id="nearX" aria-label="${t('close')}"><i class="bi bi-x-lg" aria-hidden="true"></i></button><a href="profile.html" data-who="${w.id}" class="who">${face(w)}<span><b>${esc(w.name)}${tick(w)}</b><small><i class="bi bi-star-fill" aria-hidden="true"></i> ${w.rate} · ${w.trips} ${t('tripsDone')} · ${p.km} ${t('kmAway')}</small></span></a>
    <p class="what"><b>${p.hang ? `${t('hangAt')} ${place(p.from)}` : `${t(p.drive ? 'drivingTo' : 'needTo')} ${place(p.to)}`}</b><span>${p.hang ? `${when} · ${plural(p.seats + 1, 'spot1', 'spots2')}` : `${t('from')} ${place(p.from)} · ${when}${p.drive ? ` · ${t(p.v)} · ${plural(p.seats, 'seat1', 'seats2')}` : ''}`}</span></p>${followBtn(w.id)}`;
}
function renderNear() {
  if (!nearAt) return;
  const d = nearPeople.filter(p => p.kind === 'd').length, n = nearPeople.filter(p => p.kind === 'p').length, g = nearPeople.filter(p => p.kind === 'h').length;
  $('nearSum').innerHTML = `<b>${plural(d, 'drv1', 'drv2')}</b>, <b>${plural(n, 'pas1', 'pas2')}</b> ${t('andW')} <b>${plural(g, 'hng1', 'hng2')}</b> ${t('within')} ${place(nearAt)}${isWoman() ? `<span class="pink">${t('onlyWomenShown')}</span>` : ''}`;
  $('nearTabs').innerHTML = [['all', 'tAll'], ['d', 'lgD'], ['p', 'lgP'], ['h', 'lgH']].map(([k, label]) => `<button type="button" role="radio" data-pick="${k}" aria-checked="${k === nearTab}" tabindex="${k === nearTab ? 0 : -1}">${t(label)}</button>`).join('');
  const list = nearPeople.map((p, i) => [p, i]).filter(([p]) => nearTab === 'all' || nearTab === p.kind).sort((a, b) => a[0].km - b[0].km);
  $('nearList').innerHTML = list.map(([p, i]) => `<button type="button" data-near="${i}" aria-pressed="${nearPick === i}">${face(p.w)}<span><b>${esc(first(p.w))}${tick(p.w)}</b><small>${p.hang ? `${t('hangAt')} ${place(p.from)}` : `${t(p.drive ? 'drivingTo' : 'needTo')} ${place(p.to)}`}</small></span><em>${p.km} ${t('km')}</em></button>`).join('');
  $('nearCard').hidden = nearPick === null; if (nearPick !== null) $('nearCard').innerHTML = nearCardHtml(nearPeople[nearPick]);
  drawNear();
}
const setNear = id => { nearAt = id; save('nearAt', id); nearPick = null; nearView = null; $('nearHome').hidden = true; nearPeople = peopleAround(id); renderNear(); };
const nearPicker = placePicker($('nearIn'), () => nearAt, setNear, { hint: 'whereFrom', here: async () => setNear(await currentPlace()) });
arrowPick($('nearTabs'), k => { nearTab = k; renderNear(); });
const pickNear = i => { nearPick = nearPick === i ? null : i; renderNear(); };
$('nearMap').addEventListener('click', e => { const g = e.target.closest('[data-i]'); if (g) pickNear(+g.dataset.i); });
$('nearList').addEventListener('click', e => { const b = e.target.closest('[data-near]'); if (b) { pickNear(+b.dataset.near); $('nearCard').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); } });
$('nearCard').addEventListener('click', e => { if (e.target.closest('#nearX')) { const i = nearPick; nearPick = null; renderNear(); document.querySelector(`[data-near="${i}"]`)?.focus(); } });
// live: drivers creep towards where they are going
setInterval(() => { if (calm || !nearPeople.length) return; nearPeople.forEach((p, i) => { if (!p.drive) return; const q = PLACES[p.to], k = .0016; p.lat += (q.lat - p.lat) * k; p.lon += (q.lon - p.lon) * k;
  const [x, y] = flatPt(p.lat, p.lon); document.querySelector(`#nearMap [data-i="${i}"]`)?.setAttribute('transform', `translate(${x} ${y})`); }); }, 1200);
addEventListener('resize', () => nearAt && drawNear());
renders.push(() => { if (!nearAt || !PLACES[nearAt]) { nearAt = 'kandy'; } if (!nearPeople.length || nearPeople.side !== isWoman()) { nearPeople = peopleAround(nearAt); nearPeople.side = isWoman(); } nearPicker.refresh(); renderNear(); });

// Zoom and drag the map: two fingers to pinch, one finger or the mouse to drag, the wheel to zoom, or the buttons
(() => {
  const svg = $('nearMap'), pts = new Map(); let moved = false, start = { v: null, p: [] }, redraw = 0, frame = 0;
  const radius = () => { const c = PLACES[nearAt]; return RADIUS * KM / Math.cos(c.lat * Math.PI / 180); };
  const view = () => { const c = PLACES[nearAt], [cx, cy] = flatPt(c.lat, c.lon); return nearView || { x: cx, y: cy, h: radius() * 2.7 }; };
  const limits = v => { v.h = Math.min(Math.max(v.h, radius() * .7), 42000); v.y = Math.min(Math.max(v.y, 4000), 46000); v.x = Math.min(Math.max(v.x, -2000), 52000); return v; };
  // a quick look while the fingers move, then a full drawing (names, roads, countries) once they rest
  const show = v => { nearView = limits(v); const W = svg.clientWidth, H = svg.clientHeight, w = v.h * W / H;
    cancelAnimationFrame(frame); frame = requestAnimationFrame(() => svg.setAttribute('viewBox', `${v.x - w / 2} ${v.y - v.h / 2} ${w} ${v.h}`));
    clearTimeout(redraw); redraw = setTimeout(drawNear, 140); $('nearHome').hidden = false; };
  const toMap = (sx, sy) => { const r = svg.getBoundingClientRect(), v = view(), w = v.h * r.width / r.height; return [v.x - w / 2 + (sx - r.left) / r.width * w, v.y - v.h / 2 + (sy - r.top) / r.height * v.h]; };
  const zoomAt = (sx, sy, k) => { const v = view(), [mx, my] = toMap(sx, sy), r = limits({ ...v, h: v.h * k }).h / v.h; show({ x: mx + (v.x - mx) * r, y: my + (v.y - my) * r, h: v.h * r }); };
  svg.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(e.deltaY * .0016)); }, { passive: false });
  const restart = () => { start = { v: { ...view() }, p: [...pts.values()].map(q => [...q]) }; };
  svg.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = false; restart(); });
  svg.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); const now = [...pts.values()], r = svg.getBoundingClientRect();
    if (now.length !== start.p.length) { restart(); return; }
    const mid = a => [a.reduce((s, q) => s + q[0], 0) / a.length, a.reduce((s, q) => s + q[1], 0) / a.length], m0 = mid(start.p), m1 = mid(now);
    const gap = a => a.length > 1 ? Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) : 1, k = now.length > 1 ? gap(start.p) / Math.max(gap(now), 1) : 1;
    if (!moved && Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) < 6 && Math.abs(k - 1) < .03) return;
    if (!moved) { moved = true; try { svg.setPointerCapture(e.pointerId); } catch {} }
    const v = start.v, unit = v.h / r.height, ax = (m0[0] - r.left - r.width / 2) * unit, ay = (m0[1] - r.top - r.height / 2) * unit;
    show({ x: v.x + ax - ax * k - (m1[0] - m0[0]) * unit * k, y: v.y + ay - ay * k - (m1[1] - m0[1]) * unit * k, h: v.h * k });
  });
  const up = e => { pts.delete(e.pointerId); restart(); };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up); svg.addEventListener('pointerleave', up);
  svg.addEventListener('click', e => { if (moved) { e.stopImmediatePropagation(); moved = false; } }, true);
  const centre = () => { const r = svg.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  $('nearZoomIn').addEventListener('click', () => zoomAt(...centre(), 1 / 1.8));
  $('nearZoomOut').addEventListener('click', () => zoomAt(...centre(), 1.8));
  $('nearHome').addEventListener('click', () => { nearView = null; $('nearHome').hidden = true; drawNear(); });
})();
