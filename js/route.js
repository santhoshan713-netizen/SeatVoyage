// Route of a post: a map with the way from start to destination.
// While the trip is on the road, the dot shows where the person is now.
// Later the position comes from the driver's phone (GPS); here it follows the clock along the route.
function tripState(p) {
  const start = new Date(`${p.date}T${p.time}`).getTime(), long = hoursOf(p.from, p.to) * 36e5, f = (Date.now() - start) / long;
  return { start, long, f: Math.min(1, Math.max(0, f)), phase: f < 0 ? 'before' : f >= 1 ? 'done' : 'live' };
}
document.body.insertAdjacentHTML('beforeend', `<div class="modal fade" id="routeBox" tabindex="-1" aria-labelledby="routeHead" aria-hidden="true"><div class="modal-dialog modal-dialog-centered modal-lg modal-fullscreen-md-down"><div class="modal-content route-box">
  <div class="route-top"><div id="routeWho"></div><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
  <div class="route-map"><svg id="routeMap" class="map" role="img"></svg><div class="zoom"><button type="button" data-rzoom="0.6" aria-label="Zoom in"><i class="bi bi-plus-lg" aria-hidden="true"></i></button><button type="button" data-rzoom="1.67" aria-label="Zoom out"><i class="bi bi-dash-lg" aria-hidden="true"></i></button></div><p id="routeLive" class="route-live" hidden></p></div>
  <div class="route-info"><h2 id="routeHead"></h2><p id="routeWhen"></p><div id="routeStatus" aria-live="polite"></div><div id="routeAct" class="route-act"></div></div>
</div></div></div>`);
let rMap = null, rPost = null, rTimer = 0, rFrame = 0, rShown = 0, rSeen = 0;
const rBox = $('routeBox'), rModal = new bootstrap.Modal(rBox);
const nearOf = (p, pt) => {
  const all = [...new Set([...[p.from, p.to].flatMap(id => PLACES[id].cc === 'LK' ? NODES : COUNTRY[PLACES[id].cc].rows.slice(0, 300)), p.from, p.to])];
  return all.map(k => { const [x, y] = xy(k); return [Math.hypot(x - pt.x, y - pt.y), k]; }).sort((a, b) => a[0] - b[0])[0][1];
};
function routeText() {
  const p = rPost, s = tripState(p), km = routeOf(p.from, p.to).km, w = whoIs(p.who), v = p.v ? t(p.v) : '';
  $('routeWho').innerHTML = `<a href="profile.html" data-who="${p.who}">${face(w)}<span><b>${esc(w.name)}${tick(w)}</b><small>${ago(p.time0)}</small></span></a>`;
  $('routeHead').innerHTML = `${place(p.from)}<i class="bi bi-arrow-right" aria-label="to"></i>${place(p.to)}`;
  $('routeWhen').innerHTML = [`${niceDay(p.date)}, ${esc(p.time)}`, v, `${t('about')} ${km} ${t('km')}`, `${t('takes')} ${lasts(hoursOf(p.from, p.to))}`].filter(Boolean).map(x => `<span>${x}</span>`).join('');
  $('routeAct').innerHTML = actBtn(p);
}
function routeLive() {
  const p = rPost; if (!p || !rMap) return;
  const s = tripState(p), km = routeOf(p.from, p.to).km;
  if (p.kind !== 'drive' || s.phase === 'before') {
    $('routeLive').hidden = true;
    $('routeStatus').innerHTML = p.kind === 'drive' ? `<p class="route-wait"><i class="bi bi-clock" aria-hidden="true"></i><span><b>${t('notYet')} ${niceDay(p.date)}, ${esc(p.time)}</b>${t('notYetT')}</span></p>` : '';
    return;
  }
  const f = rShown, pt = rMap.car(f);
  if (s.phase === 'done') { $('routeLive').hidden = true; $('routeStatus').innerHTML = `<p class="route-wait"><i class="bi bi-flag" aria-hidden="true"></i><span><b>${t('arrived')} ${place(p.to)}</b>${t('doneTrip')}</span></p>`; return; }
  const sec = Math.round((Date.now() - rSeen) / 1000);
  $('routeLive').hidden = false; $('routeLive').innerHTML = `<em class="live-dot"></em>${t('liveNow')}`;
  $('routeStatus').innerHTML = `<ul class="route-now"><li><small>${t('nearNow')}</small><b>${pt ? place(nearOf(p, pt)) : place(p.from)}</b></li><li><small>${t('left')}</small><b>${Math.max(1, Math.round(km * (1 - s.f)))} ${t('km')}</b></li><li><small>${t('eta')}</small><b>${hhmm(new Date(s.start + s.long))}</b></li></ul><p class="route-upd">${sec < 3 ? t('updated') : `${t('updatedS')} ${sec}${t('secAgo')}`}</p>`;
}
// the dot moves to where the person is now; small steps while the box is open
function moveDot(to, ms) {
  cancelAnimationFrame(rFrame); const from = rShown, t0 = performance.now();
  const step = now => { const k = calm ? 1 : Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); rShown = from + (to - from) * e; routeLive(); if (k < 1) rFrame = requestAnimationFrame(step); };
  rFrame = requestAnimationFrame(step);
}
function openRoute(id) {
  rPost = postBy(id); if (!rPost) return;
  $('routeMap').setAttribute('aria-label', `${place(rPost.from)} to ${place(rPost.to)}`);
  routeText(); rModal.show();
}
rBox.addEventListener('shown.bs.modal', () => {
  if (!rMap) rMap = createMap($('routeMap'), { zoom: 1.5 });
  rMap.show(rPost.from, rPost.to); rShown = 0; rSeen = Date.now();
  const s = tripState(rPost);
  if (rPost.kind === 'drive' && s.phase !== 'before') setTimeout(() => moveDot(s.f, 1400), calm ? 0 : 750); else routeLive();
  clearInterval(rTimer);
  // a new position every 4 seconds
  rTimer = setInterval(() => { const s = tripState(rPost); if (Math.round((Date.now() - rSeen) / 1000) >= 4) { rSeen = Date.now(); if (s.phase !== 'before') moveDot(s.f, 900); } else routeLive(); }, 1000);
});
rBox.addEventListener('hidden.bs.modal', () => { clearInterval(rTimer); cancelAnimationFrame(rFrame); rPost = null; });
document.addEventListener('click', e => {
  const r = e.target.closest('[data-route]'); if (r) { e.preventDefault(); openRoute(r.dataset.route); return; }
  const z = e.target.closest('[data-rzoom]'); if (z && rMap) rMap.zoom(+z.dataset.rzoom);
});
document.addEventListener('keydown', e => { const r = e.target.closest?.('.shot-box[data-route]'); if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openRoute(r.dataset.route); } });
// the post can change while the box is open (join, follow accepted)
renders.push(() => { if (rPost) { const p = postBy(rPost.id); if (p) { rPost = p; routeText(); routeLive(); } } });
// links inside the box close it first
rBox.addEventListener('click', e => { if (e.target.closest('a[href]')) rModal.hide(); });

// who is on the road right now, and who is looking for a ride
const liveNow = () => allPosts().filter(p => p.kind === 'drive' && tripState(p).phase === 'live');
function renderNow() {
  if ($('liveNow')) {
    const list = liveNow();
    $('liveNow').innerHTML = list.map(p => { const w = whoIs(p.who); return `<button type="button" class="live-one" data-route="${p.id}"><span class="ring">${face(w)}<em class="live-dot"></em></span><b>${esc(first(w))}</b><small>${t('goingTo')} ${place(p.to)}</small></button>`; }).join('') || `<p class="empty-s">${t('noLive')}</p>`;
  }
  const row = (p, btn) => { const w = whoIs(p.who); return `<div class="mini-row"><a href="profile.html" data-who="${p.who}">${face(w)}</a><button type="button" class="mini-info" data-route="${p.id}"><b>${esc(w.name)}${tick(w)}</b><small>${place(p.from)} → ${place(p.to)} · ${niceDay(p.date)}</small></button>${btn}</div>`; };
  if ($('liveList')) $('liveList').innerHTML = liveNow().map(p => row(p, `<span class="live-tag2"><em class="live-dot"></em>${t('liveNow')}</span>`)).join('') || `<p class="empty-s">${t('noLive')}</p>`;
  if ($('needList')) $('needList').innerHTML = allPosts().filter(p => p.kind === 'need').slice(0, 5).map(p => row(p, S.join[p.id] ? `<span class="asked">${t('asked')}</span>` : `<button type="button" class="btn-green small-btn" data-join="${p.id}">${t('canTakeU')}</button>`)).join('') || `<p class="empty-s">${t('noNeed')}</p>`;
}
renders.push(renderNow); setInterval(renderNow, 30000);

// women see a clear note that everything here is women only
function womenNote() {
  document.querySelectorAll('.w-only').forEach(n => n.remove()); if (!isWoman()) return;
  const box = (text, extra = '') => `<div class="w-only" role="note"><i class="bi bi-shield-lock-fill" aria-hidden="true"></i><span><b>${t('wOnlyT')}</b>${text}${extra}</span></div>`;
  if ($('liveNow')) document.querySelector('.live-strip').insertAdjacentHTML('beforebegin', box(t('wOnlyFeed')));
  if ($('offer')) $('offer').querySelector('h1').insertAdjacentHTML('afterend', box(t('wOnlyPost'), ` <a href="driver.html">${t('wDriveNeed')}</a>`));
  if ($('foundT') && $('posts')) $('posts').insertAdjacentHTML('beforebegin', box(t('wOnlyFeed')));
}
renders.push(womenNote);
