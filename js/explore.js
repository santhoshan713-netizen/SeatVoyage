// Explore: search a route or pick a popular place, then see the posts for it
const setLand = cc => save('land', cc);
function chooseTo(id) {
  if (trip.from === id || (trip.from && noWay(trip.from, id))) { trip.from = null; trip.here = false; }
  trip.to = id; setLand(PLACES[id].cc); changed();
}
const pickers = [
  placePicker($('from'), () => trip.from, id => { trip.from = id; trip.here = false; if (!trip.to) setLand(PLACES[id].cc); changed(); }, {
    hint: 'whereFrom', shown: id => trip.here ? `${t('yourPlace')}, ${place(id)}` : place(id),
    here: async () => { const id = await currentPlace(); trip.from = id; trip.here = true; changed(); if (!trip.to) $('to').focus(); }
  }),
  placePicker($('to'), () => trip.to, id => { trip.to = id; setLand(PLACES[id].cc); changed(); })
];
function changed() {
  const stop = noWay(trip.from, trip.to), same = trip.from && trip.from === trip.to; saveTrip();
  pickers.forEach(p => p.refresh());
  $('tripLine').textContent = same ? t('same') : stop ? t(stop) : ''; $('tripLine').className = 'bad'; $('tripLine').hidden = !same && !stop;
  renderFound();
}
// posts on the chosen route, or the latest ones
function renderFound() {
  const route = trip.from || trip.to;
  const list = allPosts().filter(p => !route || (near(trip.from, p.from) && near(trip.to, p.to)));
  $('foundT').textContent = route ? t('foundWay') : t('foundAll'); $('clear').hidden = !route;
  showPosts($('posts'), route ? list : list.slice(0, 6));
}
$('swap').addEventListener('click', () => { [trip.from, trip.to] = [trip.to, trip.from]; trip.here = false; changed(); });
$('plan').addEventListener('submit', e => { e.preventDefault(); $('found').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); $('foundT').focus({ preventScroll: true }); });
$('clear').addEventListener('click', () => { trip.from = trip.to = null; trip.here = false; changed(); });
// photo, country, place, part of the photo to keep
const TILES = [['ella', 'LK', 'Ella'], ['galle', 'LK', 'Galle'], ['kyoto', 'JP', 'Kyoto', '24% 40%'], ['santorini', 'GR', 'Fira', '50% 30%', 'Santorini'], ['hallstatt', 'AT', 'Hallstatt', '50% 62%'], ['machupicchu', 'PE', 'Machu Picchu', '50% 45%'],
  ['sigiriya', 'LK', 'Sigiriya', '0% 50%'], ['agra', 'IN', 'Agra', '50% 60%'], ['paris', 'FR', 'Paris', '20% 35%'], ['sydney', 'AU', 'Sydney', '30% 80%'], ['ubud', 'ID', 'Ubud', '30% 50%'], ['chefchaouen', 'MA', 'Chefchaouen', '50% 60%']];
$('routeList').innerHTML = TILES.map(([pic, cc, name, part = 'center', label = name]) => `<button type="button" class="tile" data-tile="${at(cc, name)}" style="background-image:url(images/${pic}.jpg);background-position:${part}"><span><b>${label}</b><em>${COUNTRY[cc].name}</em></span></button>`).join('');
$('routeList').addEventListener('click', e => { const b = e.target.closest('[data-tile]'); if (!b) return; chooseTo(b.dataset.tile); $('found').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); $('foundT').focus({ preventScroll: true }); });
// people to meet: name, a line about them, how many follow them
function renderPeople() {
  const q = fold($('pplQ').value.trim()); $('pplQ').placeholder = t('pplHint');
  const list = Object.values(WHO).filter(w => sameSide(w.id) && (!q || fold(w.name).includes(q) || fold(w.bio).includes(q)));
  $('people').innerHTML = list.map(w => { const trips = allPosts().filter(p => p.who === w.id).length;
    return `<div class="ppl-card"><a href="profile.html" data-who="${w.id}">${face(w)}<b>${esc(w.name)}${tick(w)}</b><small>${esc(w.bio)}</small><span class="ppl-n"><b>${w.followers.toLocaleString('en')}</b> ${t('followers')} · <b>${trips}</b> ${t('mTrips')}</span></a>${followBtn(w.id)}</div>`; }).join('') || `<p class="empty-s">${t('noPeople')}</p>`;
}
$('pplQ').addEventListener('input', renderPeople);
renders.push(renderFound, renderPeople); changed(); render();
