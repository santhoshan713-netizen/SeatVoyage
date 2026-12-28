// Where the visitor is now.
// DEMO: answers with the largest town of the chosen country (Kandy for Sri Lanka).
// Later, use navigator.geolocation and the maps service, and return the nearest place.
const herePlace = () => { const c = COUNTRY[load('land', null)]; return !c || c.id === 'LK' ? 'kandy' : c.rows.find(id => id !== trip.to && (!trip.to || PLACES[id].land === PLACES[trip.to].land)) || c.rows[0]; };
const currentPlace = () => new Promise(done => setTimeout(() => done(herePlace()), 700));
