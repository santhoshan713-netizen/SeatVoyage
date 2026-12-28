// World map. Three views: the world, one country with its popular places,
// and a trip, where only the start, the destination and the way between them are marked.
const NS = 'http://www.w3.org/2000/svg', FULL = 50000;
const flat = (lat, lon) => [(lon + 180) / 360 * FULL, FULL / 2 - Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * FULL / (2 * Math.PI)];
const xy = id => flat(PLACES[id].lat, PLACES[id].lon);

// smooth line through the points; two points get one soft bend
function curve(ids) {
  const p = ids.map(xy); let d = 'M' + p[0].join(' ');
  if (p.length === 2) { const [[x1, y1], [x2, y2]] = p; return `${d}Q${(x1 + x2) / 2 - (y2 - y1) * .09} ${(y1 + y2) / 2 + (x2 - x1) * .09} ${x2} ${y2}`; }
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
    d += `C${b[0] + (c[0] - a[0]) / 8} ${b[1] + (c[1] - a[1]) / 8} ${c[0] - (e[0] - b[0]) / 8} ${c[1] - (e[1] - b[1]) / 8} ${c[0]} ${c[1]}`;
  }
  return d;
}
function createMap(svg, { zoom = 1.8, side = 0, low = 0, onCountry, onPlace, onHover } = {}) {
  let view = null, frame = 0, a, b, here = false, land = null, line, marks, scale = 1;
  const el = (tag, attrs, to = svg) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return to.appendChild(n); };
  const size = () => [svg.clientWidth || 1, svg.clientHeight || 1];
  const free = () => (innerWidth > 991 ? 1 - side : 1); // share of the width that the text does not cover
  for (const id in SHAPES) el('path', { d: SHAPES[id], class: 'land', ...(id === '_' ? {} : { 'data-cc': id }) });
  line = el('path', { class: 'on', d: '' }); marks = el('g', {});
  const boxOf = ([w, s, e, n]) => { const [x1, y1] = flat(n, w), [x2, y2] = flat(s, e); return [x1, y1, x2, y2]; };
  function target() {
    const [all, H] = size(), W = all * free(), L = low; // L = pixels hidden under the panel below
    const fit = ([x1, y1, x2, y2], pad, least) => { const h = Math.max((y2 - y1) * pad * H / (H - L), (x2 - x1) * pad * H / W, least) * scale; return { x: (x1 + x2) / 2 - h * (all - W) / H / 2, y: (y1 + y2) / 2 + h * L / H / 2, h }; };
    if (a && b && a !== b) { const p = routeOf(a, b).points.map(xy), X = p.map(q => q[0]), Y = p.map(q => q[1]); return fit([Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], W < 600 ? 1.9 : zoom, 34); }
    const cc = a || b ? PLACES[a || b].cc : land;
    if (cc) return fit(boxOf(COUNTRY[cc].box), W < 600 ? 1.2 : 1.16, 24);
    return fit(boxOf([-170, -55, 180, 77]), 1.02, 0);
  }
  const sizeDots = px => svg.querySelectorAll('circle').forEach(c => { c.setAttribute('r', c.dataset.r * px); });
  function setView(v, rest = true) {
    view = v; const [W, H] = size(), w = v.h * W / H, px = v.h / H;
    svg.setAttribute('viewBox', [v.x - w / 2, v.y - v.h / 2, w, v.h].join(' '));
    marks.style.opacity = rest ? 1 : 0;
    if (rest) (a || b ? drawTrip : drawSpots)(v, w, px);
    sizeDots(px);
  }
  // only the chosen places get a mark and a name
  function drawTrip(v, w, px) {
    marks.replaceChildren();
    const ends = [a, b].filter(Boolean), [p, q] = ends.map(xy), side = q && Math.abs(p[1] - q[1]) / px < 26; // same height: names go outwards
    ends.forEach((id, i) => {
      const [x, y] = xy(id), me = id === a && here, left = (side && x < (i ? p : q)[0]) || (v.x + w / 2 - x) / px < 130;
      if (me) el('circle', { cx: x, cy: y, class: 'me-halo', 'data-r': 18 }, marks);
      el('circle', { cx: x, cy: y, class: me ? 'me' : id === b ? 'goal' : 'end', 'data-r': me ? 8 : 7 }, marks);
      el('text', { x: x + (left ? -15 : 15) * px, y: y + 6 * px, 'font-size': 17 * px, class: 'end', 'text-anchor': left ? 'end' : 'start' }, marks).textContent = place(id);
    });
  }
  // popular places of the chosen country; a name is left out when it would cover another one
  function drawSpots(v, w, px) {
    marks.replaceChildren(); if (!land) return;
    const dots = COUNTRY[land].spots.map(s => ({ id: s.id, p: xy(s.id) })), taken = dots.map(({ p: [x, y] }) => [x - 9 * px, y - 9 * px, x + 9 * px, y + 9 * px]);
    dots.forEach(({ id, p: [x, y] }) => {
      const g = el('g', { class: 'spot', 'data-id': id }, marks); el('circle', { cx: x, cy: y, class: 'hit', 'data-r': 18 }, g); el('circle', { cx: x, cy: y, class: 'goal', 'data-r': 6.5 }, g);
      const long = place(id).length * 8.4 * px, high = 17 * px;
      const spot = [[x + 12 * px, y + 5 * px, 'start'], [x - 12 * px, y + 5 * px, 'end'], [x, y - 13 * px, 'middle'], [x, y + 24 * px, 'middle']].find(([tx, ty, how]) => {
        const x1 = how === 'start' ? tx : how === 'end' ? tx - long : tx - long / 2, box = [x1, ty - high, x1 + long, ty + 3 * px];
        if (box[0] < v.x - w / 2 || box[2] > v.x + w / 2 || box[1] < v.y - v.h / 2 || box[3] > v.y + v.h / 2 || taken.some(o => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1])) return false;
        taken.push(box); return true;
      });
      if (spot) el('text', { x: spot[0], y: spot[1], 'text-anchor': spot[2], 'font-size': 15.5 * px, class: 'end' }, g).textContent = place(id);
    });
  }
  function moveTo(end) {
    cancelAnimationFrame(frame);
    if (!view || calm) return setView(end);
    const start = view, t0 = performance.now(), far = end.h / start.h; setView(start, false);
    const step = now => {
      const p = Math.min(1, Math.max(0, (now - t0) / 750)), e = p < .5 ? 2 * p * p : 1 - Math.pow(2 - 2 * p, 2) / 2, h = start.h * Math.pow(far, e);
      const k = Math.abs(far - 1) < .02 ? e : (h - start.h) / (end.h - start.h); // keeps the goal steady on screen while zooming
      setView(p === 1 ? end : { x: start.x + (end.x - start.x) * k, y: start.y + (end.y - start.y) * k, h }, p === 1);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }
  const light = () => svg.querySelectorAll('[data-cc]').forEach(p => p.classList.toggle('chosen', p.dataset.cc === land));
  new ResizeObserver(() => { cancelAnimationFrame(frame); setView(target()); }).observe(svg);
  if (onCountry) {
    svg.addEventListener('click', e => { const s = e.target.closest('.spot'), c = e.target.closest('[data-cc]'); if (s) onPlace(s.dataset.id); else if (c && c.dataset.cc !== land) onCountry(c.dataset.cc); });
    svg.addEventListener('pointermove', e => { const c = e.target.closest('[data-cc]'), s = e.target.closest('.spot'); onHover(s ? place(s.dataset.id) : c ? COUNTRY[c.dataset.cc].name : ''); });
    svg.addEventListener('pointerleave', () => onHover(''));
  }
  return {
    show(from, to, isHere = false, country = null) {
      a = from; b = to; here = isHere; land = country || (a || b ? PLACES[b || a].cc : null); scale = 1; light();
      line.setAttribute('d', a && b && a !== b && !noWay(a, b) ? curve(routeOf(a, b).points) : ''); svg.querySelectorAll('.halo,.car,.passed').forEach(n => n.remove());
      moveTo(target());
    },
    zoom(by) { scale = Math.min(6, Math.max(.2, scale * by)); moveTo(target()); },
    // put the vehicle at a share (0 to 1) of the trip; returns its position
    car(p) {
      if (!line.getAttribute('d')) return null;
      let halo = svg.querySelector('.halo'), dot = svg.querySelector('.car'), passed = svg.querySelector('.passed');
      if (!passed) { passed = document.createElementNS(NS, 'path'); passed.setAttribute('class', 'passed'); line.after(passed); }
      const all = line.getTotalLength(), n = Math.max(2, Math.ceil(60 * p)); // the part already driven
      passed.setAttribute('d', 'M' + Array.from({ length: n + 1 }, (_, i) => { const q = line.getPointAtLength(all * p * i / n); return `${q.x} ${q.y}`; }).join('L'));
      if (!dot) { halo = el('circle', { class: 'halo', 'data-r': 17 }); dot = el('circle', { class: 'car', 'data-r': 8 }); if (view) sizeDots(view.h / size()[1]); }
      const spot = line.getPointAtLength(line.getTotalLength() * p);
      [halo, dot].forEach(c => { c.setAttribute('cx', spot.x); c.setAttribute('cy', spot.y); });
      return spot;
    }
  };
}
document.addEventListener('click', e => { const z = e.target.closest('[data-zoom]'); if (z) window.theMap?.zoom(+z.dataset.zoom); });
renders.push(() => document.querySelectorAll('[data-zoom]').forEach(z => z.setAttribute('aria-label', t(+z.dataset.zoom < 1 ? 'zoomIn' : 'zoomOut'))));
