// World map: every trip as a line, people on the road as moving dots
window.theMap = createMap($('map'), { zoom: 1.6, side: 0 });
const svgEl = $('map'), NSV = 'http://www.w3.org/2000/svg';
let mapTab = 'live', picked = null;
const routes = {}; // post id -> { path, dot, post }
function drawRoutes() {
  svgEl.querySelectorAll('.r-all,.r-dot,.r-end').forEach(n => n.remove());
  Object.keys(routes).forEach(k => delete routes[k]);
  allPosts().filter(p => p.kind !== 'hang').forEach(p => {
    if (noWay(p.from, p.to)) return;
    const s = tripState(p), live = p.kind === 'drive' && s.phase === 'live';
    const path = document.createElementNS(NSV, 'path');
    path.setAttribute('d', curve(routeOf(p.from, p.to).points)); path.setAttribute('class', `r-all${live ? ' r-live' : ''}${p.kind === 'need' ? ' r-need' : ''}`); path.dataset.rid = p.id;
    svgEl.appendChild(path);
    const [x, y] = xy(p.to), end = document.createElementNS(NSV, 'circle');
    Object.entries({ cx: x, cy: y, class: 'r-end', 'data-r': 4 }).forEach(([k, v]) => end.setAttribute(k, v)); svgEl.appendChild(end);
    let dot = null;
    if (live) { dot = document.createElementNS(NSV, 'circle'); dot.setAttribute('class', 'r-dot'); dot.dataset.r = 7; dot.dataset.rid = p.id; svgEl.appendChild(dot); }
    routes[p.id] = { path, dot, post: p };
  });
  moveDots();
}
function moveDots() {
  Object.values(routes).forEach(({ path, dot, post }) => {
    if (!dot) return; const f = tripState(post).f, q = path.getPointAtLength(path.getTotalLength() * f);
    dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y);
  });
}
function pick(id) {
  picked = id; const p = id && postBy(id);
  Object.values(routes).forEach(r => r.path.classList.toggle('r-on', r.post.id === id));
  if (p) theMap.show(p.from, p.to); else theMap.show(null, null);
  $('worldBtn').hidden = !p; renderList();
}
function renderList() {
  const all = allPosts().filter(p => p.kind !== 'hang'), live = all.filter(p => p.kind === 'drive' && tripState(p).phase === 'live'), lands = new Set(all.flatMap(p => [PLACES[p.from].cc, PLACES[p.to].cc]));
  $('mapStats').innerHTML = `<span><b>${all.length}</b> ${t('mTrips')}</span><span><b>${lands.size}</b> ${t('mLands')}</span><span><em class="live-dot"></em><b>${live.length}</b> ${t('mLive')}</span>`;
  $('mapTabs').innerHTML = [['live', 'liveTab'], ['drive', 'tDrive'], ['need', 'tNeed']].map(([k, l]) => `<button type="button" role="radio" data-pick="${k}" aria-checked="${k === mapTab}" tabindex="${k === mapTab ? 0 : -1}">${t(l)}</button>`).join('');
  const list = mapTab === 'live' ? live : all.filter(p => p.kind === mapTab);
  $('mapList').innerHTML = list.map(p => { const w = whoIs(p.who), on = tripState(p).phase === 'live' && p.kind === 'drive';
    return `<div class="map-item${p.id === picked ? ' on' : ''}"><button type="button" class="mi-main" data-show="${p.id}">${face(w)}<span><b>${esc(w.name)}${tick(w)}</b><small>${place(p.from)} → ${place(p.to)}</small><small>${COUNTRY[PLACES[p.to].cc].name} · ${on ? `<em class="live-dot"></em> ${t('onWay')}` : `${niceDay(p.date)}, ${esc(p.time)}`}</small></span></button><button type="button" class="btn-line small-btn" data-route="${p.id}">${t('seeRoute')}</button></div>`; }).join('') || `<p class="empty-s">${t(mapTab === 'live' ? 'noLive' : 'nothing')}</p>`;
}
arrowPick($('mapTabs'), k => { mapTab = k; renderList(); });
$('mapList').addEventListener('click', e => { const b = e.target.closest('[data-show]'); if (b) pick(b.dataset.show === picked ? null : b.dataset.show); });
svgEl.addEventListener('click', e => { const r = e.target.closest('.r-all,.r-dot'); if (r) { e.stopPropagation(); pick(r.dataset.rid); } }, true);
$('worldBtn').addEventListener('click', () => pick(null));
drawRoutes(); renders.push(renderList); render(); theMap.show(null, null);
setInterval(moveDots, 4000);
