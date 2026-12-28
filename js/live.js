// Live trip, simulated
window.theMap = createMap($('map'), { zoom: 1.5, side: .42 });
const LIVE_SECONDS = 45, START = 6.5; // trip starts 06:30
let done = .35, running = false, last = 0, sharing = false;
if (!tripReady() || noWay(trip.from, trip.to)) { trip.from = 'kandy'; trip.to = 'ella'; trip.here = false; }
const whole = routeOf(trip.from, trip.to).km, MAIN = [...new Set([...[trip.from, trip.to].flatMap(id => PLACES[id].cc === 'LK' ? NODES : COUNTRY[PLACES[id].cc].rows.slice(0, 250)), trip.from, trip.to])];
function drawLive() {
  const at = theMap.car(done); if (!at) return;
  const near = MAIN.map(k => { const [x, y] = xy(k); return [Math.hypot(x - at.x, y - at.y), k]; }).sort((p, q) => p[0] - q[0])[0][1];
  $('liveNow').textContent = done >= 1 ? `${t('arrived')} ${place(trip.to)}` : `${t('near')} ${place(near)}`;
  $('liveBar').style.width = done * 100 + '%';
  $('liveLeft').textContent = `${Math.round(whole * (1 - done))} ${t('km')}`;
  $('liveEta').textContent = clock(START + hoursOf(trip.from, trip.to));
  $('play').textContent = t(running ? 'pause' : done >= 1 ? 'again' : 'play');
  $('share').textContent = t(sharing ? 'shared' : 'share'); $('share').setAttribute('aria-pressed', sharing);
}
function move(now) {
  if (!running) return;
  done = Math.min(1, done + Math.min(now - last, 100) / 1000 / LIVE_SECONDS); last = now;
  if (done >= 1) { running = false; sharing = false; }
  drawLive(); if (running) requestAnimationFrame(move);
}
function setRunning(on) { running = on; if (on) { if (done >= 1) done = 0; last = performance.now(); requestAnimationFrame(move); } drawLive(); }
$('play').addEventListener('click', () => setRunning(!running));
$('share').addEventListener('click', () => { sharing = !sharing; drawLive(); });
renders.push(() => { $('tripLine').textContent = `${place(trip.from)} to ${place(trip.to)}`; theMap.show(trip.from, trip.to); drawLive(); });
render(); if (!calm) setRunning(true);
