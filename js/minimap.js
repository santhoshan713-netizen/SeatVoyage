// A small picture of one route, for posts without a photo
function miniMap(from, to) {
  const W = 600, H = 600, pts = routeOf(from, to).points.map(xyOf), X = pts.map(p => p[0]), Y = pts.map(p => p[1]);
  const x1 = Math.min(...X), x2 = Math.max(...X), y1 = Math.min(...Y), y2 = Math.max(...Y), h = Math.max((y2 - y1) * 1.9, (x2 - x1) * 1.6 * H / W, 30), w = h * W / H, l = (x1 + x2) / 2 - w / 2, t0 = (y1 + y2) / 2 - h * .44, px = h / H;
  const inView = Object.values(COUNTRY).filter(c => { const [a, b, d, e] = c.box, p = flatOf(e, a), q = flatOf(b, d); return p[0] < l + w && q[0] > l && p[1] < t0 + h && q[1] > t0; });
  const name = (id, other) => { const [x, y] = xyOf(id), left = x < xyOf(other)[0] ? (x - l) / px > 130 : (l + w - x) / px < 130; return `<circle cx="${x}" cy="${y}" r="${7 * px}" class="${id === to ? 'goal' : 'end'}"/><text x="${x + (left ? -14 : 14) * px}" y="${y + 6 * px}" font-size="${23 * px}" text-anchor="${left ? 'end' : 'start'}" class="end">${place(id)}</text>`; };
  return `<svg class="map mini" viewBox="${l} ${t0} ${w} ${h}" role="img" aria-label="${place(from)} to ${place(to)}">${inView.map(c => SHAPES[c.id] ? `<path class="land" d="${SHAPES[c.id]}"/>` : '').join('')}<path class="on" d="${wayOf(pts)}"/>${name(from, to)}${name(to, from)}</svg>`;
}
const flatOf = (lat, lon) => [(lon + 180) / 360 * 50000, 25000 - Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 50000 / (2 * Math.PI)];
const xyOf = id => flatOf(PLACES[id].lat, PLACES[id].lon);
const wayOf = p => p.length === 2 ? `M${p[0].join(' ')}Q${(p[0][0] + p[1][0]) / 2 - (p[1][1] - p[0][1]) * .09} ${(p[0][1] + p[1][1]) / 2 + (p[1][0] - p[0][0]) * .09} ${p[1].join(' ')}` : 'M' + p.map(q => q.join(' ')).join('L');
