// Write a post about a trip
// anyone can see the choices and fill the form; signing up is asked for only when posting
const wish = load('offerFor', null) || {}; save('offerFor', null);
const o = { kind: wish.kind || 'drive', from: wish.from || null, to: wish.to || null, v: 'small', seats: 1, photo: '', tags: ['tChat'] };
const pick = [placePicker($('from'), () => o.from, id => { o.from = id; renderOffer(); }, { hint: 'whereFrom' }), placePicker($('to'), () => o.to, id => { o.to = id; if (o.kind === 'hang') o.from = id; renderOffer(); })];
const hang = () => o.kind === 'hang';
const kinds = () => vehiclesIn(o.from && PLACES[o.from].cc);
function renderOffer() {
  pick.forEach(p => p.refresh()); if (!kinds().some(x => x.id === o.v)) o.v = 'small'; if (hang()) o.from = o.to; const drive = o.kind === 'drive', top = drive ? vehicleOf(o.v).seats : hang() ? 12 : 4; o.seats = Math.min(o.seats, top);
  $('meAv').innerHTML = face(ME()); $('text').placeholder = t(drive ? 'wDrive' : hang() ? 'wHang' : 'wNeed'); $('fromBox').hidden = hang(); $('toL').textContent = t(hang() ? 'whereH' : 'to'); $('text').setAttribute('aria-label', t('postTrip'));
  $('kind').innerHTML = [['drive', 'driving'], ['need', 'rider'], ['hang', 'hangR']].map(([k, label]) => `<button type="button" role="radio" data-pick="${k}" aria-checked="${k === o.kind}" tabindex="${k === o.kind ? 0 : -1}">${t(label)}</button>`).join('');
  $('carBox').hidden = !drive; $('freeL').textContent = t(drive ? 'freeL1' : hang() ? 'freeL3' : 'freeL2');
  $('typeList').innerHTML = kinds().map(x => `<button type="button" role="radio" data-pick="${x.id}" aria-checked="${x.id === o.v}" tabindex="${x.id === o.v ? 0 : -1}">${vehicleArt(x)}${t(x.id)}</button>`).join('');
  $('free').innerHTML = Array.from({ length: top }, (_, i) => `<option ${i + 1 === o.seats ? 'selected' : ''}>${i + 1}</option>`).join('');
  $('noPhoto').hidden = !o.photo;
  const okTags = Object.keys(TAGS).filter(k => drive || (hang() ? ['tChat', 'tMusic', 'tTea', 'tPhotos', 'tPets'] : ['tChat', 'tQuiet', 'tTea', 'tPhotos', 'tBags', 'tPets']).includes(k)).filter(k => k !== 'tHelmet' || o.v === 'bike'); o.tags = o.tags.filter(k => okTags.includes(k));
  $('tagList').innerHTML = okTags.map(k => `<label><input type="checkbox" value="${k}" ${o.tags.includes(k) ? 'checked' : ''}><span><i class="bi bi-${TAGS[k]}" aria-hidden="true"></i>${t(k)}</span></label>`).join('');
  $('starts').innerHTML = (drive ? ['say1', 'say2', 'say3'] : hang() ? ['say6', 'say7', 'say8'] : ['say4', 'say5']).map(k => `<button type="button" data-start="${k}">${t(k).replace('{to}', o.to ? place(o.to) : t('there'))}</button>`).join('');
  drawLook();
}
// the post as other people will see it, while it is being written
function drawLook() {
  const drive = o.kind === 'drive', ok = hang() ? !!o.to : o.from && o.to && o.from !== o.to && !noWay(o.from, o.to);
  if (!ok) { $('look').innerHTML = `<div class="look-empty"><i class="bi bi-signpost-split" aria-hidden="true"></i><p>${t('lookEmpty')}</p></div>`; }
  else { const p = { id: 'look', who: 'me', kind: o.kind, time0: Date.now(), text: $('text').value.trim() || t(drive ? 'defDrive' : hang() ? 'defHang' : 'defNeed'), from: o.from, to: o.to, date: $('date').value || localDay(1), time: $('time').value || '08:00', v: drive ? o.v : '', seats: o.seats, photo: o.photo, tags: o.tags, likes: 0, gone: [] };
    $('look').innerHTML = postCard(p); }
  const me = ME(), checks = [[me.tick, 'cId', 'driver.html', 'cIdGo'], [!!load('bio', ''), 'cBio', 'profile.html', 'cBioGo'], [!!o.photo, 'cPhoto'], [$('text').value.trim().length > 20, 'cText'], [o.tags.length > 0, 'cTags']];
  $('trustMe').innerHTML = `<h3>${t('trustT')}</h3><p class="hint">${t('trustTt')}</p><ul>${checks.map(([done, k, href, go]) => `<li class="${done ? 'yes' : ''}"><i class="bi bi-${done ? 'check-circle-fill' : 'circle'}" aria-hidden="true"></i><span>${t(k)}</span>${!done && href ? `<a href="${href}" data-who="me">${t(go)}</a>` : ''}</li>`).join('')}</ul>`;
}
arrowPick($('kind'), k => { o.kind = k; renderOffer(); }); arrowPick($('typeList'), id => { o.v = id; renderOffer(); });
$('free').addEventListener('change', e => { o.seats = +e.target.value; drawLook(); });
['text', 'date', 'time'].forEach(id => $(id).addEventListener('input', drawLook));
$('tagList').addEventListener('change', () => { o.tags = [...$('tagList').querySelectorAll(':checked')].map(x => x.value); drawLook(); });
$('starts').addEventListener('click', e => { const b = e.target.closest('[data-start]'); if (!b) return; $('text').value = t(b.dataset.start).replace('{to}', o.to ? place(o.to) : t('there')); drawLook(); $('text').focus(); });
$('date').min = localDay(); $('date').value = localDay(1);
// the photo is made smaller and stays in this browser
$('photo').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return; $('offerMsg').textContent = '';
  try { const b = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); o.photo = c.toDataURL('image/jpeg', .72); } catch { $('offerMsg').textContent = t('badPhoto'); }
  e.target.value = ''; renderOffer();
});
$('noPhoto').addEventListener('click', () => { o.photo = ''; renderOffer(); });
$('offer').addEventListener('submit', e => {
  e.preventDefault();
  if (!user) { save('offerFor', { kind: o.kind, from: o.from, to: o.to }); save('next', 'offer.html'); location.href = 'join.html'; return; }
  const drive = o.kind === 'drive', date = $('date').value, time = $('time').value;
  if (hang()) o.from = o.to;
  const bad = hang() ? (!o.to ? 'needWhere' : !date || !time || date < localDay() ? 'noDate' : hasPrice($('text').value) ? 'noPrice' : '') : !o.from || !o.to ? 'needPlace' : o.from === o.to ? 'same' : noWay(o.from, o.to) || (!date || !time || date < localDay() ? 'noDate' : drive && routeOf(o.from, o.to).km > vehicleOf(o.v).max && !['bike', 'tuk'].includes(o.v) ? 'tooFarV' : drive && S.mine.filter(p => p.kind === 'drive' && p.date === date).length >= 2 ? 'eTwo' : hasPrice($('text').value) ? 'noPrice' : ''); // 2 driving trips a day
  $('offerMsg').textContent = bad ? t(bad) : ''; if (bad) return;
  const id = 'm' + Date.now(), guest = isWoman() ? ['camila', 'hannah'] : ['jonas', 'ashan'];
  S.mine.push({ id, who: 'me', kind: o.kind, time0: Date.now(), text: $('text').value.trim() || t(drive ? 'defDrive' : hang() ? 'defHang' : 'defNeed'), from: o.from, to: o.to, date, time, v: drive ? o.v : '', seats: o.seats, photo: o.photo, tags: o.tags, likes: 0, gone: [] });
  later(5, { type: 'like', who: guest[0], post: id }); later(8, { type: 'com', who: guest[1], post: id, text: t(o.kind === 'need' ? 'canTakeU' : 'wantJoin') }); later(9, { type: 'freq', who: guest[1], post: id });
  keep(); location.href = 'index.html';
});
renders.push(renderOffer); render();
