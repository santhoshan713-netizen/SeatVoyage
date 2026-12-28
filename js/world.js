// Countries, places, and the way between two places
const COUNTRY = {}, PLACES = {};
COUNTRIES.forEach(([id, name, land, box, spots, names]) => { COUNTRY[id] = { id, name, land, box, spots, names, rows: [] }; });
PLACE_TEXT.split('\n').forEach(line => {
  const c = COUNTRY[line.slice(0, 2)];
  line.slice(3).split('|').forEach((row, i) => {
    const [name, lat, lon, extra, land] = row.split(','), [own, district] = c.id === 'LK' ? extra.split('~') : [];
    const id = own || c.id.toLowerCase() + i;
    PLACES[id] = { id, cc: c.id, name, lat: +lat, lon: +lon, state: c.id === 'US' ? extra : '', district, land: +land || c.land }; c.rows.push(id);
  });
  c.spots = c.spots.map(([i, kind]) => ({ id: c.rows[i], kind }));
});
const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'‘.\s-]/g, '').replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/ß/g, 'ss').replace(/ı/g, 'i').replace(/æ/g, 'ae');
// find a place by its plain name, for the sample data
const at = (cc, name) => COUNTRY[cc].rows.find(id => fold(PLACES[id].name) === fold(name));

function airKm(a, b) {
  const p = PLACES[a], q = PLACES[b], r = Math.PI / 180, h = Math.sin((q.lat - p.lat) * r / 2) ** 2 + Math.cos(p.lat * r) * Math.cos(q.lat * r) * Math.sin((q.lon - p.lon) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

// Sri Lanka: main roads between towns, in approximate road km
const ROADS = `colombo-kadawatha 17|kadawatha-nittambuwa 23|nittambuwa-warakapola 18|warakapola-kegalle 20|kegalle-mawanella 11|mawanella-peradeniya 21|peradeniya-kandy 6
peradeniya-gampola 15|gampola-pussellawa 18|pussellawa-ramboda 14|ramboda-nuwara 25|gampola-nawalapitiya 15|nawalapitiya-ginigathena 12|ginigathena-hatton 18|hatton-talawakele 14|talawakele-nuwara 28
colombo-avissawella 50|avissawella-kitulgala 35|kitulgala-ginigathena 17|avissawella-kegalle 47|avissawella-ratnapura 42|ratnapura-pelmadulla 18|pelmadulla-balangoda 24|balangoda-haputale 48|haputale-bandarawela 11|bandarawela-ella 11|ella-wellawaya 27|ella-badulla 21|haputale-wellawaya 40|bandarawela-welimada 20|welimada-nuwara 27|welimada-badulla 33|badulla-passara 19|passara-monaragala 40|monaragala-wellawaya 37
monaragala-siyambalanduwa 35|siyambalanduwa-pottuvil 37|siyambalanduwa-ampara 47|pottuvil-akkaraipattu 45|akkaraipattu-kalmunai 27|akkaraipattu-ampara 28|ampara-kalmunai 26|kalmunai-batti 38|kandy-mahiyangana 75|mahiyangana-badulla 62|mahiyangana-mahaoya 45|mahaoya-ampara 48|mahaoya-batti 70|mahiyangana-polonnaruwa 85
batti-valaichchenai 32|valaichchenai-polonnaruwa 73|polonnaruwa-habarana 45|habarana-dambulla 24|dambulla-matale 45|matale-kandy 26|habarana-kantale 43|kantale-trinco 42|valaichchenai-muttur 85|muttur-trinco 30
dambulla-kurunegala 56|kurunegala-kandy 42|kurunegala-kegalle 38|kurunegala-warakapola 34|kurunegala-puttalam 87|kurunegala-kuliyapitiya 36|kuliyapitiya-chilaw 38|kurunegala-anuradhapura 110|dambulla-kekirawa 22|kekirawa-anuradhapura 43|anuradhapura-habarana 57|anuradhapura-puttalam 75|anuradhapura-vavuniya 53|anuradhapura-trinco 106
vavuniya-mankulam 43|vavuniya-mannar 78|vavuniya-trinco 97|mankulam-kilinochchi 30|mankulam-mullaitivu 50|kilinochchi-jaffna 66|jaffna-pointpedro 34
colombo-negombo 37|negombo-chilaw 43|chilaw-puttalam 51|gampaha-kadawatha 12|gampaha-negombo 24|gampaha-nittambuwa 12|negombo-kuliyapitiya 50
colombo-moratuwa 18|moratuwa-panadura 9|panadura-kalutara 15|kalutara-aluthgama 17|aluthgama-ambalangoda 24|ambalangoda-hikkaduwa 14|hikkaduwa-galle 19|galle-weligama 28|weligama-matara 16|matara-tangalle 37|tangalle-hambantota 43|hambantota-tissa 29|tissa-kataragama 17|tissa-wellawaya 60
galle-akuressa 37|matara-akuressa 21|akuressa-deniyaya 47|deniyaya-rakwana 29|rakwana-pelmadulla 25|rakwana-embilipitiya 42|pelmadulla-embilipitiya 52|embilipitiya-hambantota 42|embilipitiya-tangalle 50|colombo-horana 40|panadura-horana 17|horana-ratnapura 63|kalutara-matugama 23|matugama-aluthgama 17`;
const LINKS = {};
ROADS.split(/[|\n]/).forEach(r => {
  const [pair, given] = r.split(' '), [a, b] = pair.split('-'), km = Math.max(+given, airKm(a, b) * 1.08);
  (LINKS[a] ||= []).push([b, km]); (LINKS[b] ||= []).push([a, km]);
});
const NODES = Object.keys(LINKS), cache = {};
// { km, points: [place ids] }. Outside Sri Lanka the road length is estimated from the
// straight line; the maps service will give the real road later.
function routeOf(a, b) {
  const name = a + '>' + b; if (cache[name]) return cache[name];
  if (PLACES[a].cc !== 'LK' || PLACES[b].cc !== 'LK') return cache[name] = { km: Math.max(1, Math.round(airKm(a, b) * 1.28)), points: [a, b] };
  const ends = id => LINKS[id] ? [[id, 0]] : NODES.map(n => [n, airKm(id, n) * 1.35]).sort((x, y) => x[1] - y[1]).slice(0, 4);
  const dist = {}, prev = {}, todo = new Set(NODES), goal = Object.fromEntries(ends(b));
  ends(a).forEach(([n, km]) => { dist[n] = km; });
  while (todo.size) {
    let n = null; todo.forEach(x => { if (dist[x] !== undefined && (n === null || dist[x] < dist[n])) n = x; });
    if (n === null) break;
    todo.delete(n);
    LINKS[n].forEach(([m, km]) => { if (dist[m] === undefined || dist[n] + km < dist[m]) { dist[m] = dist[n] + km; prev[m] = n; } });
  }
  let last = null, best = Infinity;
  Object.keys(goal).forEach(n => { if (dist[n] + goal[n] < best) { best = dist[n] + goal[n]; last = n; } });
  const direct = airKm(a, b) * 1.35, points = [];
  if (!(LINKS[a] && LINKS[b]) && airKm(a, b) < 25 && direct <= best) best = direct;
  else for (let n = last; n; n = prev[n]) points.unshift(n);
  if (points[0] !== a) points.unshift(a);
  if (points[points.length - 1] !== b) points.push(b);
  return cache[name] = { km: Math.max(1, Math.round(best)), points };
}
// why two places cannot be one trip; empty when they can
const LONGEST = 1200;
const noWay = (a, b) => !a || !b || a === b ? '' : PLACES[a].land !== PLACES[b].land ? 'noRoad' : routeOf(a, b).km > LONGEST ? 'tooLong' : '';
