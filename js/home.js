// The feed
const TABS = { tAll: () => true, tRide: p => p.kind !== 'hang', tHang: p => p.kind === 'hang', tFol: p => p.who === 'me' || S.fol[p.who] === 'yes' };
let tab = load('tab', null); save('tab', null); if (!TABS[tab]) tab = 'tAll';
function renderFeed() {
  const role = load('role', 'rider');
  showPosts($('posts'), allPosts().filter(p => TABS[tab](p)), tab === 'tFol' ? 'nothingFol' : 'nothing');
  $('suggest').innerHTML = Object.values(WHO).filter(w => sameSide(w.id) && S.fol[w.id] !== 'yes').slice(0, 4).map(w => `<div class="sug"><a href="profile.html" data-who="${w.id}">${face(w)}<span><b>${w.name}${tick(w)}</b><small>${w.bio.split('.')[0]}</small></span></a>${followBtn(w.id)}</div>`).join('');
}
addEventListener('role', () => { tab = load('role') === 'hang' ? 'tHang' : load('role') === 'driver' ? 'tAll' : 'tRide'; renderFeed(); });
renders.push(renderFeed); render();
