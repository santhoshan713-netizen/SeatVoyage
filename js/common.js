// Shared by every page: account, trip in progress, small helpers
const $ = id => document.getElementById(id);
const memory = {};
const load = (key, other) => { try { return JSON.parse(localStorage.getItem('sw-' + key)) ?? memory[key] ?? other; } catch { return memory[key] ?? other; } };
const save = (key, value) => { memory[key] = value; try { localStorage.setItem('sw-' + key, JSON.stringify(value)); } catch {} };

const t = key => TEXT[key];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const renders = []; // each page adds its own render function
let user = load('user', null);

function localDay(add = 0) { const d = new Date(); d.setDate(d.getDate() + add); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'); }
const niceDay = d => new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
// the trip a visitor is planning, shared between pages
const trip = { from: null, to: null, here: false, date: localDay(1), seats: 1, women: false, ...load('plan', {}) };
if (!trip.date || trip.date < localDay()) trip.date = localDay(1);
if (!PLACES[trip.from]) { trip.from = null; trip.here = false; }
if (!PLACES[trip.to]) trip.to = null;
const tripReady = () => !!(trip.from && trip.to && trip.from !== trip.to);
const saveTrip = () => save('plan', trip);

const place = id => PLACES[id].name;
const region = id => { const p = PLACES[id]; return (p.district ? p.district + ' District, ' : p.state ? p.state + ', ' : '') + COUNTRY[p.cc].name; };

// about how long a trip takes: slower roads in Sri Lanka, about 70 km/h elsewhere (sample)
const hoursOf = (a, b) => routeOf(a, b).km / (PLACES[a].cc === 'LK' ? 38 : 70);
const clock = h => { const m = Math.round(h * 12) * 5 % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const lasts = h => { const m = Math.max(5, Math.round(h * 12) * 5), x = m % 60; return (m >= 60 ? `${Math.floor(m / 60)} h${x ? ' ' : ''}` : '') + (x ? `${x} min` : ''); };
const plural = (n, one, many) => `${n} ${t(n === 1 ? one : many)}`;

function render() {
  document.querySelectorAll('[data-i]').forEach(n => { n.textContent = t(n.dataset.i); });
  // signed out: two buttons at the end of the menu; signed in: your picture on the Profile item
  $('account').innerHTML = user ? '' : `<a class="btn-green" href="join.html">${t('signup')}</a><a class="btn-line" href="login.html">${t('login')}</a>`;
  if ($('meNav')) $('meNav').innerHTML = user ? `<span class="av mini-av">${esc(user.name[0])}</span>` : '<i class="bi bi-person-circle" aria-hidden="true"></i>';
  const here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === here ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if ($('pickWomen')) $('pickWomen').hidden = !(user && user.woman && user.nic);
  renders.forEach(f => f());
}
document.addEventListener('click', e => { const a = e.target.closest('[data-who]'); if (a) save('who', a.dataset.who); });
let timer;
function toast(key) {
  $('toast').textContent = t(key); $('toast').classList.add('show');
  clearTimeout(timer); timer = setTimeout(() => $('toast').classList.remove('show'), 3500);
}
document.addEventListener('click', e => { if (e.target.closest('#logout')) { user = null; save('user', null); location.href = 'index.html'; } });

// arrow keys for groups of buttons that act as one choice
function arrowPick(box, pick) {
  box.addEventListener('keydown', e => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
    const all = [...box.querySelectorAll('[role=radio]:not(:disabled)')], i = all.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault(); pick(all[(i + d + all.length) % all.length].dataset.pick); box.querySelector('[aria-checked=true]')?.focus();
  });
  box.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) { pick(b.dataset.pick); box.querySelector('[aria-checked=true]')?.focus(); } });
}
const RULE = {
  mobile: v => /^\+\d{8,15}$/.test(v.replace(/[\s()-]/g, '')) ? '' : 'eMobile',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'eEmail',
  nic: v => /^[a-z0-9-]{5,20}$/i.test(v.replace(/\s/g, '')) ? '' : 'eNic'
};

// first screen: a short loading drive, then the question "driving or looking for a ride?"
if (document.documentElement.classList.contains('first')) {
  const root = document.documentElement, way = document.querySelector('#intro .done'), car = $('loadCar'), LONG = calm ? 300 : 1800, t0 = performance.now(); let asked = false;
  const ask = () => { if (asked) return; asked = true; document.querySelector('#intro .load').hidden = true; $('ask-role').hidden = false; $('intro').removeAttribute('role'); $('intro').removeAttribute('aria-label'); $('roleQ').focus(); };
  const step = now => {
    const x = Math.min(1, Math.max(0, (now - t0) / LONG)), p = x < .5 ? 2 * x * x : 1 - Math.pow(2 - 2 * x, 2) / 2, all = way.getTotalLength(), at = way.getPointAtLength(all * p), next = way.getPointAtLength(Math.min(all, all * p + 4)), prev = way.getPointAtLength(Math.max(0, all * p - 4));
    way.style.strokeDashoffset = 1 - p; car.setAttribute('transform', `translate(${at.x} ${at.y}) rotate(${Math.atan2(next.y - prev.y, next.x - prev.x) * 180 / Math.PI})`);
    $('loadNum').textContent = Math.round(p * 100) + '%';
    if (x < 1 && !asked) requestAnimationFrame(step); else setTimeout(ask, 200);
  };
  requestAnimationFrame(step);
  $('ask-role').addEventListener('click', e => {
    const b = e.target.closest('[data-role]'); if (!b) return;
    save('role', b.dataset.role); try { sessionStorage.setItem('sw-in', '1'); } catch {}
    // find a ride: the posts of people who drive; offer a ride: write the post
    const here = location.pathname.split('/').pop() || 'index.html';
    if (b.dataset.role === 'driver' && here !== 'offer.html') { save('offerFor', { kind: 'drive' }); location.href = 'offer.html'; return; }
    if (b.dataset.role === 'hang' && here !== 'offer.html') { save('offerFor', { kind: 'hang' }); location.href = 'offer.html'; return; }
    if (b.dataset.role === 'rider' && here !== 'index.html') { location.href = 'index.html'; return; }
    dispatchEvent(new Event('role')); root.classList.add('enter'); setTimeout(() => root.classList.remove('first', 'enter'), calm ? 0 : 300);
  });
}
// thin bar at the top while another page opens
document.addEventListener('click', e => { const a = e.target.closest('a[href$=".html"]'); if (a && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey) $('pageBar').classList.add('go'); });
addEventListener('pageshow', () => $('pageBar').classList.remove('go'));

// Swipe between Home, Messages, Search and Profile on a phone, with the page sliding like Instagram
(() => {
  const TABS = ['index.html', 'messages.html', 'explore.html', 'profile.html'], ICON = ['house-door', 'send', 'search', 'person-circle'], NAME = ['homeNav', 'messages', 'searchNav', 'profile'];
  const page = location.pathname.split('/').pop() || 'index.html', at = TABS.indexOf(page), main = document.querySelector('main');
  if (!main) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ghost = null, x0 = null, y0 = 0, t0 = 0, dx = 0, mode = null;
  addEventListener('pageshow', () => { main.style.transform = ''; main.style.opacity = ''; ghost && ghost.classList.remove('on'); });
  const came = sessionStorage.getItem('sw-slide');
  if (came && !calm) { sessionStorage.removeItem('sw-slide'); main.classList.add(came === 'l' ? 'in-right' : 'in-left'); setTimeout(() => main.classList.remove('in-right', 'in-left'), 450); }
  document.querySelectorAll('.app-links a[data-nav]').forEach(a => a.addEventListener('click', () => { const to = TABS.indexOf(a.dataset.nav); if (at >= 0 && to >= 0 && to !== at) sessionStorage.setItem('sw-slide', to > at ? 'l' : 'r'); }));
  if (at < 0 || calm) return;
  // places that scroll sideways or take their own gestures keep them
  const skip = el => { if (el.closest('input, textarea, select, button.pick, #nearMap, .near-zoom, .sheet, .sheet-bg, [data-noswipe]')) return true;
    for (let n = el; n && n !== document.body; n = n.parentElement) { const o = getComputedStyle(n).overflowX; if ((o === 'auto' || o === 'scroll') && n.scrollWidth > n.clientWidth + 2) return true; } return false; };
  const showGhost = (next, k) => {
    if (!ghost) { ghost = document.createElement('div'); ghost.className = 'swipe-ghost'; document.body.appendChild(ghost); }
    if (next < 0 || next >= TABS.length) { ghost.classList.remove('on'); return; }
    ghost.innerHTML = `<i class="bi bi-${ICON[next]}" aria-hidden="true"></i><span>${t(NAME[next])}</span>`;
    ghost.dataset.side = dx < 0 ? 'r' : 'l'; ghost.style.opacity = Math.min(1, k * 2.2); ghost.classList.add('on');
  };
  addEventListener('touchstart', e => {
    mode = null; x0 = null;
    if (innerWidth >= 992 || e.touches.length > 1 || document.documentElement.classList.contains('sheet-open') || skip(e.target)) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; t0 = Date.now(); dx = 0;
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (x0 === null || mode === 'no') return;
    const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
    if (!mode) { if (Math.abs(mx) < 14 && Math.abs(my) < 14) return; mode = Math.abs(mx) > Math.abs(my) * 1.5 ? 'x' : 'no'; if (mode !== 'x') return; main.style.transition = 'none'; }
    const next = at + (mx < 0 ? 1 : -1), edge = next < 0 || next >= TABS.length; dx = edge ? mx * .22 : mx;
    main.style.transform = `translateX(${dx}px)`; main.style.opacity = String(1 - Math.min(Math.abs(dx) / innerWidth, 1) * .45);
    showGhost(edge ? -1 : next, Math.abs(dx) / innerWidth);
  }, { passive: true });
  addEventListener('touchend', () => {
    if (mode !== 'x') { mode = null; return; } mode = null;
    const next = at + (dx < 0 ? 1 : -1), fast = Math.abs(dx) / Math.max(Date.now() - t0, 1) > .45;
    if (next >= 0 && next < TABS.length && (Math.abs(dx) > innerWidth * .28 || (fast && Math.abs(dx) > 50))) {
      main.style.transition = 'transform .2s ease-in, opacity .2s'; main.style.transform = `translateX(${dx < 0 ? -innerWidth : innerWidth}px)`; main.style.opacity = '0';
      sessionStorage.setItem('sw-slide', dx < 0 ? 'l' : 'r'); setTimeout(() => { location.href = TABS[next]; }, 170);
    } else {
      main.style.transition = 'transform .3s cubic-bezier(.2,.8,.2,1), opacity .3s'; main.style.transform = ''; main.style.opacity = '';
      ghost && ghost.classList.remove('on'); setTimeout(() => { main.style.transition = ''; }, 320);
    }
  });
})();
