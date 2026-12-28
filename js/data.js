// Vehicles, sample people and sample posts
// max = longest trip this vehicle is offered for, in km
const car = (roof, x1, x2) => `<path d="M3 25V19q0-3 4-4l6-1 ${roof} 6 1q4 1 4 4v6z"/><path class="w" d="${x1}"/><path class="w" d="${x2}"/><circle cx="15" cy="26" r="5"/><circle cx="48" cy="26" r="5"/><circle class="w" cx="15" cy="26" r="2"/><circle class="w" cx="48" cy="26" r="2"/>`;
const VEHICLES = [
  { id: 'bike',  seats: 1,  max: 60,  art: '<g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="24" r="6.5"/><circle cx="48" cy="24" r="6.5"/><path d="M15 24l9-9h15l9 9M39 15l-3-7h5M26 24h10l5-9"/></g><path d="M17 11h15l5 5H22q-4 0-5-5z"/>' },
  { id: 'tuk',   seats: 2,  max: 40,  art: '<path d="M10 8q0-4 4-4h24q3 0 5 3l8 13q3 1 3 5h-8a5 5 0 0 0-9 0H27a5 5 0 0 0-10 0h-7z"/><path class="w" d="M27 8h10q2 0 3 2l4 7h-5l-2 5H27zM14 9h9v6h-9z"/><path d="M33 8h1.5v8H33z"/><circle cx="22" cy="26" r="4.5"/><circle cx="46" cy="26" r="4.5"/><circle class="w" cx="22" cy="26" r="1.6"/><circle class="w" cx="46" cy="26" r="1.6"/>' },
  { id: 'small', seats: 3,  max: 1200, art: car('6-7q1-2 4-2h13q3 0 5 2l6 7', 'M18 14l4-5q1-1 3-1h4v6z', 'M32 8h4q2 0 3 1l4 5H32z') },
  { id: 'big',   seats: 4, max: 1200, art: car('3-8q1-3 4-3h22q3 0 5 3l4 8', 'M15 14l2-6q0-1 2-1h8v7z', 'M30 7h9q2 0 3 1l3 6H30z') },
  { id: 'van',   seats: 8,  max: 1200, art: '<path d="M5 25V7q0-3 3-3h36q4 0 6 3l7 10q2 1 2 4v4z"/><path class="w" d="M9 8h10v7H9zM22 8h10v7H22zM35 8h9q1 0 2 1l5 6H35z"/><circle cx="16" cy="26" r="5"/><circle cx="48" cy="26" r="5"/><circle class="w" cx="16" cy="26" r="2"/><circle class="w" cx="48" cy="26" r="2"/>' }
];
const vehicleArt = v => `<svg viewBox="0 0 64 32" aria-hidden="true">${v.art}</svg>`;
const vehicleOf = id => VEHICLES.find(v => v.id === id);
const TUK_LANDS = 'LK IN PK BD NP TH KH LA PH ID EG SD ET KE TZ UG RW NG GH MG PE GT SV HN NI CU'.split(' '); // three-wheelers are offered only here
const vehiclesIn = cc => VEHICLES.filter(v => v.id !== 'tuk' || !cc || TUK_LANDS.includes(cc));
// ---- sample people
const WHO = Object.fromEntries([
  ['nuwan', 'Nuwan Bandara', 'Kandy. Football on weekdays, hikes on weekends.', 402, 280, 1],
  ['rizwan', 'Rizwan Mohamed', 'Mawanella. Work in Colombo, home at weekends.', 212, 180, 1], ['nimali', 'Nimali Perera', 'Colombo. Beaches, short eats, long drives.', 834, 402, 1, 1], ['kavitha', 'Kavitha Nathan', 'Teacher in Kandy. I drive to Colombo every week.', 461, 233, 1, 1],
  ['lena', 'Lena Fischer', 'Paris for now. Small car, loud radio.', 1204, 611, 1, 1], ['kenji', 'Kenji Tanaka', 'Osaka. Temples and ramen.', 958, 320, 1], ['omar', 'Omar Haddad', 'Marrakesh. Surf when there is wind.', 1730, 845, 1],
  ['diego', 'Diego Quispe', 'Cusco. I take photos of roads.', 2210, 390, 1], ['tom', 'Tom Reid', 'Edinburgh. Visiting family up north a lot.', 143, 98, 0], ['sofia', 'Sofia Romero', 'Seville. Guitar in the back seat.', 677, 512, 1, 1],
  ['ashan', 'Ashan Silva', 'Gampola. Bike, tea, mountains. Always looking for company.', 356, 310, 1],
  ['hannah', 'Hannah Miller', 'Six months in Asia with one backpack.', 1566, 720, 1, 1], ['camila', 'Camila Souza', 'From Recife, studying in Rome.', 389, 344, 0, 1], ['jonas', 'Jonas Weber', 'Slow travel. Gets carsick on buses.', 298, 276, 0]
].map(([id, name, bio, followers, following, tick, women]) => [id, { id, name, bio, followers, following, tick: !!tick, women: !!women, handle: name.toLowerCase().replace(' ', '.') }]));
// more sample people for the map of who is nearby
[['Nadeesha Perera', 1], ['Farhan Ali', 0], ['Pradeep Kumar', 0], ['Marco Rossi', 0], ['Yuki Sato', 0], ['Karim Benali', 0], ['Lucas Martin', 0], ['Sanjay Rao', 0], ['Mateo Diaz', 0], ['Ahmed Nasser', 0], ['Kasun Jayasuriya', 0], ['Ravi Shankar', 0],
 ['Dilini Fernando', 1], ['Ayesha Rahman', 1], ['Priya Nair', 1], ['Chloe Martin', 1], ['Aiko Mori', 1], ['Salma Idrissi', 1], ['Giulia Ricci', 1], ['Thilini Wickrama', 1], ['Ana Lopez', 1], ['Meera Pillai', 1], ['Sara Haddad', 1], ['Ishara Gunawardena', 1]]
  .forEach(([name, women], i) => { const id = 'x' + i; WHO[id] = { id, name, bio: '', followers: 40 + i * 37 % 300, following: 30 + i * 23 % 200, tick: i % 4 !== 3, women: !!women, handle: name.toLowerCase().replace(' ', '.') }; });
// trips done, rating, year joined (sample)
Object.values(WHO).forEach((w, i) => Object.assign(w, { trips: [23, 41, 57, 18, 12, 30, 9, 6, 15, 4, 3, 2, 34][i] ?? (i * 7) % 40, rate: [4.9, 4.8, 5, 4.7, 4.9, 4.8, 4.6, 4.5, 4.9, 4.8, 5, 4.7, 4.9][i] ?? +(4.5 + (i % 5) / 10).toFixed(1), since: [2024, 2023, 2023, 2025, 2024, 2024, 2025, 2026, 2024, 2025, 2026, 2026, 2023][i] ?? 2023 + i % 4 }));
const first = p => p.name.split(' ')[0];
// ---- sample posts. h = hours ago, day = days from today, com = [person, words, hours ago]
const POSTS = [
  { id: 's1', who: 'rizwan', kind: 'drive', h: 1, text: 'Going from Mawanella to Colombo tomorrow morning on my bike. If anyone would like to join, you can join.', from: ['LK', 'Mawanella'], to: ['LK', 'Colombo'], day: 1, time: '06:30', v: 'bike', seats: 1, likes: 18, tags: ['tChat', 'tHelmet', 'tTea'], com: [['tom', 'Careful with the traffic at Kegalle', 1]] },
  { id: 's2', who: 'hannah', kind: 'need', h: 2, text: 'Is anyone driving to Ella this week? I’m in Kandy, just me and a backpack.', from: ['LK', 'Kandy'], to: ['LK', 'Ella'], day: 2, time: '09:00', seats: 1, pic: 'ella', likes: 41, com: [['kavitha', 'Not this week but try the morning, more people go early', 2], ['sofia', 'I want to go too', 1]] },
  { id: 's0', who: 'ashan', kind: 'drive', h: 2, text: 'Going on a day trip to Ella. I’m alone on the bike and that’s boring. Come along if you like.', from: ['LK', 'Gampola'], to: ['LK', 'Ella'], day: 2, time: '05:30', v: 'bike', seats: 1, pic: 'ella', likes: 64, com: [['rizwan', 'Take a jacket machan, it’s cold up there', 1]] },
  { id: 's3', who: 'lena', kind: 'drive', h: 3, text: 'Driving down to Lyon after work tomorrow. Two seats free. You can choose the music.', from: ['FR', 'Paris'], to: ['FR', 'Lyon'], day: 1, time: '17:30', v: 'small', seats: 3, gone: ['camila'], tags: ['tMusic', 'tBags'], likes: 56, com: [['sofia', 'I wish I was in Paris', 2]] },
  { id: 's4', who: 'nimali', kind: 'drive', h: 5, text: 'Girls’ day at Galle Fort. Small car, two seats left.', from: ['LK', 'Colombo'], to: ['LK', 'Galle'], day: 3, time: '07:00', v: 'small', seats: 3, gone: ['kavitha'], pic: 'galle', tags: ['tChat', 'tMusic', 'tTea'], likes: 73, com: [['kavitha', 'I’m bringing the snacks', 4]] },
  { id: 's5', who: 'kenji', kind: 'drive', h: 6, text: 'Going to see the temples in Kyoto with my sister. Room for two more.', from: ['JP', 'Osaka'], to: ['JP', 'Kyoto'], day: 2, time: '08:30', v: 'big', seats: 2, pic: 'kyoto', tags: ['tPhotos', 'tQuiet'], likes: 120, com: [['jonas', 'So pretty. Next year!', 5]] },
  { id: 's6', who: 'omar', kind: 'drive', h: 8, text: 'Taking the van to Essaouira for the weekend. Lots of space, bring your board.', from: ['MA', 'Marrakesh'], to: ['MA', 'Essaouira'], day: 4, time: '10:00', v: 'van', seats: 6, gone: ['rizwan', 'diego'], tags: ['tBags', 'tMusic'], likes: 94, com: [['kenji', 'See you there', 7]] },
  { id: 's7', who: 'camila', kind: 'need', h: 10, text: 'Trains are expensive this week. Anyone driving from Rome to Florence?', from: ['IT', 'Rome'], to: ['IT', 'Florence'], day: 3, time: '10:00', seats: 1, likes: 12, com: [] },
  { id: 's8', who: 'diego', kind: 'drive', h: 13, text: 'Cusco to Puno. I stop a lot for photos, so don’t join if you’re in a hurry.', from: ['PE', 'Cusco'], to: ['PE', 'Puno'], day: 5, time: '06:00', v: 'big', seats: 4, tags: ['tPhotos', 'tTea'], likes: 210, com: [['ashan', 'This is the best way to do it', 12]] },
  { id: 's9', who: 'kavitha', kind: 'drive', h: 20, text: 'Driving to Colombo for work. I leave at 5, so early birds only.', from: ['LK', 'Kandy'], to: ['LK', 'Colombo'], day: 2, time: '05:00', v: 'small', seats: 2, tags: ['tQuiet'], likes: 25, com: [] },
  { id: 's10', who: 'jonas', kind: 'need', h: 22, text: 'Looking for a seat to Pai, car or bike. The minibus makes me sick.', from: ['TH', 'Chiang Mai'], to: ['TH', 'Pai'], day: 2, time: '09:30', seats: 1, likes: 33, com: [['kenji', 'Same. 762 curves!', 21]] },
  { id: 's11', who: 'tom', kind: 'drive', h: 27, text: 'Heading up to Inverness to see my brother. Old car, good heater.', from: ['GB', 'Edinburgh'], to: ['GB', 'Inverness'], day: 4, time: '11:00', v: 'small', seats: 3, tags: ['tChat', 'tPets'], likes: 19, com: [] },
  { id: 's13', who: 'rizwan', kind: 'need', h: 1.5, text: 'Need to get to Kandy this evening for a wedding. Anyone going from Mawanella side? Happy to share the fuel.', from: ['LK', 'Mawanella'], to: ['LK', 'Kandy'], day: 0, time: '17:30', seats: 1, likes: 6, com: [] },
  { id: 's14', who: 'diego', kind: 'need', h: 4, text: 'Buses to Puno are full tomorrow. Anyone driving from Cusco early? I’ll share the fuel.', from: ['PE', 'Cusco'], to: ['PE', 'Puno'], day: 1, time: '06:00', seats: 1, likes: 15, com: [] },
  { id: 'g1', who: 'nuwan', kind: 'hang', h: .8, text: 'Evening football at the Kandy lake grounds today. We are 7, need 3 more. Any level is fine, just come and play.', from: ['LK', 'Kandy'], to: ['LK', 'Kandy'], day: 0, time: '17:30', seats: 3, gone: [], tags: ['tChat'], likes: 19, com: [['ashan', 'I might come after work!', .3]] },
  { id: 'g2', who: 'nimali', kind: 'hang', h: 3.5, text: 'Coffee and a sunset walk at Galle Fort on Sunday. Girls only, come say hi.', from: ['LK', 'Galle'], to: ['LK', 'Galle'], day: 2, time: '16:30', seats: 4, gone: ['kavitha'], tags: ['tTea', 'tPhotos'], pic: 'friends', likes: 34, com: [] },
  { id: 'g3', who: 'lena', kind: 'hang', h: 9, text: 'Picnic by the Seine on Saturday. Bring something small to share, I bring the speaker.', from: ['FR', 'Paris'], to: ['FR', 'Paris'], day: 3, time: '13:00', seats: 6, gone: ['sofia'], tags: ['tMusic', 'tChat'], pic: 'paris', likes: 51, com: [] },
  { id: 's12', who: 'sofia', kind: 'drive', h: 30, text: 'Seville to Granada, coming back on Sunday night. You can join one way or both.', from: ['ES', 'Seville'], to: ['ES', 'Granada'], day: 6, time: '16:00', v: 'small', seats: 3, gone: ['camila'], tags: ['tMusic', 'tChat'], likes: 48, com: [] }
].map(p => ({ gone: [], ...p, from: at(...p.from), to: at(...p.to), date: localDay(p.day), time0: Date.now() - p.h * 36e5 }));
// trips that are on the road right now: they left a few minutes ago
const hhmm = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
[
  { id: 'l1', who: 'ashan', ago: 14, text: 'Leaving Gampola now, going to Kandy on the bike. If you’re somewhere on the way and need a lift, message me and I’ll stop.', from: ['LK', 'Gampola'], to: ['LK', 'Kandy'], v: 'bike', seats: 1, tags: ['tChat', 'tHelmet'], likes: 11, com: [['rizwan', 'Bring me a kottu machan', .1]] },
  { id: 'l2', who: 'tom', ago: 26, text: 'On my way to Glasgow for the match. Car is empty and I hate driving alone. Anyone near Livingston?', from: ['GB', 'Edinburgh'], to: ['GB', 'Glasgow'], v: 'small', seats: 3, tags: ['tMusic', 'tChat'], likes: 7, com: [] },
  { id: 'l3', who: 'nimali', ago: 40, text: 'Driving down to Galle right now, back tonight. One seat left, girls only.', from: ['LK', 'Colombo'], to: ['LK', 'Galle'], v: 'small', seats: 2, gone: ['kavitha'], tags: ['tChat', 'tTea'], likes: 22, com: [] }
].forEach(p => {
  const start = new Date(Date.now() - p.ago * 6e4), d = new Date(start); d.setHours(12);
  POSTS.unshift({ gone: [], kind: 'drive', ...p, from: at(...p.from), to: at(...p.to), date: [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-'), time: hhmm(start), time0: start - 25 * 6e4 });
});
const near = (a, b) => !a || a === b || airKm(a, b) < 45; // the same town or close to it
