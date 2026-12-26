const $ = () => null;
const R = Math.PI / 180;
const norm = d => ((d % 360) + 360) % 360;
const diff = (a, b) => ((a - b + 540) % 360) - 180;
let LANG = 'en';
const tr = (en, bn) => LANG === 'bn' ? bn : en;
const PRICE = {self: '₹199', pack3: '₹999', plan: '₹499'};
const BNDIG = '০১২৩৪৫৬৭৮৯';
const asciiDigits = t => String(t || '').replace(/[০-৯]/g, d => BNDIG.indexOf(d));
const ftIn = f => { let ft = Math.floor(f + 1e-6), inch = Math.round((f - ft) * 12); if (inch === 12) { ft++; inch = 0; } return inch ? `${ft}′-${inch}″` : `${ft}′`; };
const Z16 = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
const ZN = {N:'North',NNE:'North-north-east',NE:'North-east',ENE:'East-north-east',E:'East',ESE:'East-south-east',SE:'South-east',SSE:'South-south-east',S:'South',SSW:'South-south-west',SW:'South-west',WSW:'West-south-west',W:'West',WNW:'West-north-west',NW:'North-west',NNW:'North-north-west',C:'Centre'};
const ZC = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW','C'];
const VMAP = {B: 'best', G: 'ok', D: 'none', A: 'avoid'};
const G = s => { const a = s.split(' '), o = {best: [], ok: [], none: [], avoid: [], at: {}}; ZC.forEach((z, i) => { const v = VMAP[a[i]]; o[v].push(z); o.at[z] = v; }); return o; };
const ROOMS = {
'Kitchen': G('A A A A D D B G G D A D G G G D A'),
'Master bedroom': G('G D A D G A A D G A B G G A D G A'),
'Bedroom': G('G D A D G A A D G A B G G A B G A'),
"Children's bedroom": G('G G B G G A A D G A A G G A G G A'),
'Guest bedroom': G('G D A D G A A D D A A G G A B G A'),
'Toilet': G('A A A A A B A A G B A D G B B D A'),
'Pooja room': G('G G B G G D A A A A A D G D A D G'),
'Staircase': G('A A A A A D G G G G B G B G G G A'),
'Living room': G('G G G B G D D D D A A D G A B G G'),
'Dining': G('G G G G G G G G G D D G B A G G A'),
'Study': G('G G B G B G D D D A G G G A D D A'),
'Store': G('A A A A A D G G G G B G G G G G A'),
'Balcony': G('B G B G B A D D A A A D D D G G A'),
'Locker or cash': G('G D A D D D A D G G B G G D A D A'),
'Inverter or meter': G('D A A A D G B G D D D D D D G D A'),
'Borewell or sump': G('G G B G G D A A A A A A A A A D A'),
'Overhead tank': G('A A A A A A A D G G B G G D D D A'),
'Septic tank': G('A A A A A G A D A G A D D B G D A'),
'Parking': G('G D A D G G G G D A A A D G B G A')
};
const DANGER = {
'Toilet': 'NE SW', 'Kitchen': 'NE', 'Staircase': 'NE', 'Master bedroom': 'NE', 'Guest bedroom': 'SW',
'Borewell or sump': 'S SW W', 'Store': 'NE'
};
const WORST = {
'Kitchen': 'SW', 'Staircase': 'NE', 'Toilet': 'NE SE SW', 'Borewell or sump': 'SE SW', 'Pooja room': 'SW',
'Overhead tank': 'NE', 'Master bedroom': 'NE', 'Guest bedroom': 'SW'
};
const SERIOUS = {
'Toilet': 'NNE NE ENE SW C', 'Kitchen': 'NNE NE ENE SW C', 'Staircase': 'NNE NE ENE C', 'Pooja room': 'S SSW SW',
'Master bedroom': 'NE C', 'Guest bedroom': 'SSW SW', 'Borewell or sump': 'SE SSE S SSW SW WSW W WNW C',
'Store': 'NNE NE ENE', 'Overhead tank': 'NNE NE ENE C', 'Septic tank': 'NNE NE ENE SW C'
};
const isSerious = it => !!(it && it.r && it.z && it.v === 'avoid' && SERIOUS[it.r.type] && SERIOUS[it.r.type].split(' ').includes(it.z));
const SHORT = {'Master bedroom':'Master bed',"Children's bedroom":"Kids' bed",'Guest bedroom':'Guest bed','Locker or cash':'Locker','Inverter or meter':'Meter','Borewell or sump':'Sump','Overhead tank':'OH tank','Septic tank':'Septic','Living room':'Living','Pooja room':'Pooja'};
const WHY = {
'Kitchen': 'Tradition links the South-east with Agni, the fire, so the kitchen is placed there.',
'Master bedroom': 'Tradition gives the South-west, the heaviest and most stable corner, to the head of the family.',
'Toilet': 'Tradition places toilets in in-between zones such as the East-south-east, South-south-west or West-north-west, away from the North-east and the centre.',
'Pooja room': 'Tradition keeps the North-east light, clean and calm, which suits prayer.',
'Living room': 'Tradition prefers the East side, and the North-west, for the most used, open rooms.',
'Staircase': 'Tradition places the heavy staircase in the South or West, and keeps the North-east light.',
'Borewell or sump': 'Tradition places water underground in the North-east.',
'Overhead tank': 'Tradition places heavy weight on top in the South-west.',
'Locker or cash': 'Tradition keeps cash and the locker in the South-west, opening towards the North.'
};
const CENTRE_WHY = 'Tradition keeps the centre of the home (Brahmasthan) open and light.';
const WHYB = {
'Kitchen': 'বাস্তু মতে দক্ষিণ-পূর্ব (অগ্নি কোণ) আগুনের দিক, তাই রান্নাঘর সেখানে রাখা ভালো।',
'Master bedroom': 'বাস্তু মতে দক্ষিণ-পশ্চিম কোণ বাড়ির সবচেয়ে ভারী ও মজবুত কোণ। এটি বাড়ির কর্তার ঘরের জন্য উপযুক্ত।',
'Toilet': 'বাস্তু মতে টয়লেট পূর্ব-দক্ষিণ-পূর্ব, দক্ষিণ-দক্ষিণ-পশ্চিম বা পশ্চিম-উত্তর-পশ্চিম দিকে রাখা ভালো, উত্তর-পূর্ব (ঈশান কোণ) ও বাড়ির মাঝখান থেকে দূরে।',
'Pooja room': 'বাস্তু মতে উত্তর-পূর্ব (ঈশান কোণ) হালকা, পরিষ্কার ও শান্ত রাখা হয়। ঠাকুরঘরের জন্য এটিই উপযুক্ত জায়গা।',
'Living room': 'বাস্তু মতে পরিবারের সবাই যে ঘরে বেশি সময় কাটান, সেই খোলামেলা ঘর পূর্ব বা উত্তর-পশ্চিম দিকে রাখা ভালো।',
'Staircase': 'বাস্তু মতে ভারী সিঁড়ি দক্ষিণ বা পশ্চিম দিকে রাখা ভালো, এবং উত্তর-পূর্ব দিক হালকা রাখা হয়।',
'Borewell or sump': 'বাস্তু মতে মাটির নিচের জল উত্তর-পূর্বে (ঈশান কোণে) রাখা হয়।',
'Overhead tank': 'বাস্তু মতে ছাদের ভারী জিনিস দক্ষিণ-পশ্চিমে রাখা হয়।',
'Locker or cash': 'বাস্তু মতে টাকাপয়সা ও লকার দক্ষিণ-পশ্চিমে রাখা হয়, লকারের মুখ থাকে উত্তর দিকে।'
};
const CENTRE_WHYB = 'বাস্তু মতে বাড়ির মাঝখান (ব্রহ্মস্থান) খোলা ও হালকা রাখা হয়।';
const DOOR_PADA = 'A A B B A A A A  A A B B A A A A  A A B B A A A A  A A B B B A A G'.split(/\s+/);
const doorV = i => ({B: 'best', G: 'ok', D: 'none', A: 'avoid'})[DOOR_PADA[((i % 32) + 32) % 32]];
const DOOR_WALL = ['E', 'S', 'W', 'N'], DOOR_CORNER = ['SE', 'SW', 'NW', 'NE'];
const doorPlace = di => di.cell === 8 ? tr(`${ZN[DOOR_CORNER[di.w]]} corner`, `${ZNB[DOOR_CORNER[di.w]]} কোণ`)
: tr(`${ZN[DOOR_WALL[di.w]]} wall, part ${di.cell + 1}`, `${ZNB[DOOR_WALL[di.w]]} দিকের দেওয়াল, ${di.cell + 1} নম্বর অংশ`);
const doorLabel = di => tr('Front door', 'সদর দরজা') + ` (${doorPlace(di)})`;
const doorBestParts = di => { const ks = []; for (let k = 0; k < 8; k++) if (doorV(di.w * 8 + k) === 'best') ks.push(k + 1); return ks; };
const doorBestPlace = di => { const ks = doorBestParts(di), wE = ZN[DOOR_WALL[di.w]], wB = ZNB[DOOR_WALL[di.w]];
const lE = ks.length > 2 ? `parts ${ks[0]} to ${ks[ks.length - 1]}` : `parts ${ks.join(' and ')}`, lB = ks.length > 2 ? `${ks[0]} থেকে ${ks[ks.length - 1]} নম্বর অংশ` : `${ks.join(' ও ')} নম্বর অংশ`;
return tr(`${wE} wall, ${lE}`, `${wB} দিকের দেওয়ালের ${lB}`); };
const DOOR_PARTS_NOTE = () => tr('Parts: the wall in 8 equal parts, counted from the right corner as you face the door from outside.', 'অংশ: দেওয়ালের ৮টি সমান ভাগ, বাইরে থেকে দরজার দিকে মুখ করলে ডান কোণ থেকে গোনা।');
const doorMoveLine = (di, explain) => tr(`If possible, move the front door to the best position: ${doorBestPlace(di)} (building work).`, `সম্ভব হলে সদর দরজা সবচেয়ে ভালো জায়গায় সরান: ${doorBestPlace(di)} (নির্মাণকাজ লাগবে)।`) + (explain ? ' ' + DOOR_PARTS_NOTE() : '');
const VT_EN = {best:'Best', ok:'Good', avoid:'Avoid', none:'Doubtful', out:'Outside the home'};
const VT_BN = {best:'সেরা', ok:'ভালো', avoid:'এড়িয়ে চলুন', none:'সংশোধন প্রয়োজন', out:'বাড়ির বাইরে'};
const vt = v => (LANG === 'bn' ? VT_BN : VT_EN)[v];
const ZNB = {N:'উত্তর',NNE:'উত্তর-উত্তর-পূর্ব',NE:'উত্তর-পূর্ব',ENE:'পূর্ব-উত্তর-পূর্ব',E:'পূর্ব',ESE:'পূর্ব-দক্ষিণ-পূর্ব',SE:'দক্ষিণ-পূর্ব',SSE:'দক্ষিণ-দক্ষিণ-পূর্ব',S:'দক্ষিণ',SSW:'দক্ষিণ-দক্ষিণ-পশ্চিম',SW:'দক্ষিণ-পশ্চিম',WSW:'পশ্চিম-দক্ষিণ-পশ্চিম',W:'পশ্চিম',WNW:'পশ্চিম-উত্তর-পশ্চিম',NW:'উত্তর-পশ্চিম',NNW:'উত্তর-উত্তর-পশ্চিম',C:'মাঝখান'};
const zn = z => LANG === 'bn' ? ZNB[z] : ZN[z];
const znAt = z => LANG === 'bn' ? ZNB[z] + '\u09C7' : (z === 'C' ? 'the centre' : 'the ' + ZN[z]);
const RNB = {'Kitchen':'রান্নাঘর','Master bedroom':'মাস্টার বেডরুম','Bedroom':'বেডরুম','Toilet':'টয়লেট','Pooja room':'ঠাকুরঘর','Living room':'বসার ঘর','Dining':'ডাইনিং','Staircase':'সিঁড়ি',"Children's bedroom":'ছোটদের ঘর','Guest bedroom':'গেস্ট রুম','Study':'পড়ার ঘর','Store':'স্টোর রুম','Balcony':'বারান্দা','Locker or cash':'লকার বা আলমারি','Inverter or meter':'ইনভার্টার বা মিটার','Borewell or sump':'টিউবওয়েল বা জলের সাম্প','Overhead tank':'ছাদের জলের ট্যাঙ্ক','Septic tank':'সেপটিক ট্যাঙ্ক','Parking':'গাড়ি রাখার জায়গা'};
const SHORTB = {'Kitchen':'রান্নাঘর','Master bedroom':'মাস্টার বেড','Bedroom':'বেডরুম','Toilet':'টয়লেট','Pooja room':'ঠাকুরঘর','Living room':'বসার ঘর','Dining':'ডাইনিং','Staircase':'সিঁড়ি',"Children's bedroom":'ছোটদের ঘর','Guest bedroom':'গেস্ট রুম','Study':'পড়ার ঘর','Store':'স্টোর','Balcony':'বারান্দা','Locker or cash':'লকার','Inverter or meter':'মিটার','Borewell or sump':'সাম্প','Overhead tank':'ছাদের ট্যাঙ্ক','Septic tank':'সেপটিক','Parking':'পার্কিং'};
const rn = t => LANG === 'bn' ? (RNB[t] || t) : t;
const BLAB = {N:'উ',NE:'উ-পূ',E:'পূ',SE:'দ-পূ',S:'দ',SW:'দ-প',W:'প',NW:'উ-প'};
const zoneOf = b => Z16[Math.round(norm(b) / 22.5) % 16];
const rate = (type, z) => { const g = ROOMS[type]; return (g && g.at[z]) || 'none'; };
const prefText = type => { const b = ROOMS[type].best.map(zn); return b.length > 1 ? b.slice(0, -1).join(', ') + tr(' or ', ' বা ') + b[b.length - 1] : b[0]; };
const D8 = [['N',0],['NE',45],['E',90],['SE',135],['S',180],['SW',225],['W',270],['NW',315]];
const dirName = d => zn(zoneOf(d));
let H = null;
const FX = {
door: [
['free', 'Keep the area at the front door clear: no shoes, dustbin or clutter.', 'সদর দরজার সামনে জায়গা পরিষ্কার ও বাধামুক্ত রাখুন। সেখানে জুতো, ডাস্টবিন বা অন্য জিনিস রাখবেন না।', 'Tradition wants the entrance tidy and open.', 'বাস্তু মতে প্রবেশপথ পরিষ্কার ও খোলামেলা থাকা দরকার।'],
['free', 'Oil the hinges so the door opens inwards smoothly, without a creak.', 'দরজার কবজায় তেল লাগান, যাতে দরজা কোনও আওয়াজ ছাড়া ভিতরের দিকে খোলে।', 'Tradition asks for a smooth door that opens inwards.', 'বাস্তু মতে সদর দরজা মসৃণভাবে ভিতরের দিকে খোলা ভালো।'],
['low', 'Fit a bright light at the front door and keep it on after dark.', 'সদর দরজার সামনে একটি উজ্জ্বল আলো লাগান এবং সন্ধ্যার পর জ্বালিয়ে রাখুন।', 'Tradition says the entrance should never be dark.', 'বাস্তু মতে প্রবেশপথ কখনও অন্ধকার রাখা উচিত নয়।']
],
'Kitchen': [
['free', 'Set the stove on the South-east side of the counter, so you face East while cooking. Check the counter, sink and gas line first.', 'গ্যাসের উনুন রান্নার তাকের দক্ষিণ-পূর্ব দিকে রাখুন, যাতে রান্নার সময় পূর্বদিকে মুখ করে দাঁড়ানো যায়। আগে রান্নার তাক, সিঙ্ক ও গ্যাসের লাইন দেখে নিন।', 'Tradition links cooking with facing East.', 'বাস্তু মতে রান্নার সময় পূর্বদিকে মুখ করে দাঁড়ানো ভালো।'],
['free', 'Keep the sink and drinking water on the North-east side of the kitchen, away from the stove.', 'সিঙ্ক ও খাওয়ার জল রান্নাঘরের উত্তর-পূর্ব দিকে, গ্যাসের উনুন থেকে দূরে রাখুন।', 'Tradition keeps water and fire apart.', 'বাস্তু মতে জল ও আগুন আলাদা রাখা হয়।'],
['free', 'Move the fridge and heavy storage to the South and West walls of the kitchen.', 'ফ্রিজ ও ভারী জিনিস রান্নাঘরের দক্ষিণ বা পশ্চিমের দেওয়ালের দিকে রাখুন।', 'Tradition keeps heavy things on the South and West.', 'বাস্তু মতে ভারী জিনিস দক্ষিণ ও পশ্চিম দিকে রাখা হয়।'],
['mid', 'Fit a marble slab under the stove.', 'গ্যাসের উনুনের নিচে মার্বেলের স্ল্যাব লাগাতে পারেন।', 'Tradition advises marble under the gas burner.', 'বাস্তু মতে গ্যাসের উনুনের নিচে মার্বেল ভালো।']
],
'Toilet': [
['free', 'Keep the toilet door shut and the seat lid down.', 'টয়লেটের দরজা বন্ধ রাখুন এবং কমোডের ঢাকনা নামিয়ে রাখুন।', 'Tradition keeps the toilet closed off from the rest of the home.', 'বাস্তু মতে টয়লেট বাড়ির বাকি অংশ থেকে আলাদা রাখা ভালো।'],
['free', 'Hang the mirror on the North or East wall of the toilet.', 'টয়লেটের আয়না উত্তর বা পূর্বের দেওয়ালে লাগান।', 'Tradition places the toilet mirror on these walls.', 'বাস্তু মতে টয়লেটের আয়না এই দেওয়ালে থাকা ভালো।'],
['mid', 'Repaint the toilet in a light shade such as white, cream or light brown.', 'টয়লেটে হালকা রং ব্যবহার করুন, যেমন সাদা, ক্রিম বা হালকা বাদামি।', 'Tradition avoids dark colours in the toilet.', 'বাস্তু মতে টয়লেটে গাঢ় রং এড়িয়ে চলা ভালো।']
],
'Pooja room': [
['free', 'Turn the altar so you face East or North while praying.', 'ঠাকুরের আসন এমনভাবে রাখুন, যাতে পুজোর সময় পূর্ব বা উত্তর দিকে মুখ করে বসতে পারেন।', 'Tradition prefers facing East or North in prayer.', 'বাস্তু মতে পুজোর সময় পূর্ব বা উত্তর দিকে মুখ করে বসা ভালো।'],
['free', 'Keep the lamp in the South-east corner of the pooja room, with nothing on top of the altar.', 'প্রদীপ ঠাকুরঘরের দক্ষিণ-পূর্ব কোণে রাখুন, এবং ঠাকুরের আসনের উপরে কিছু রাখবেন না।', 'Tradition places the lamp in the fire corner.', 'বাস্তু মতে প্রদীপ অগ্নি কোণে রাখা ভালো।'],
['free', 'Remove broken idols, torn pictures and dry flowers.', 'ভাঙা মূর্তি, ছেঁড়া ছবি ও শুকনো ফুল সরিয়ে ফেলুন।', 'Tradition keeps the pooja place clean and whole.', 'বাস্তু মতে পুজোর জায়গা পরিষ্কার ও পরিপাটি রাখা হয়।'],
['low', 'Use a copper vessel for the water you offer.', 'পুজোর জলের জন্য তামার পাত্র ব্যবহার করতে পারেন।', 'Tradition prefers copper vessels in the pooja room.', 'বাস্তু মতে ঠাকুরঘরে তামার পাত্র ভালো।'],
['mid', 'Repaint the pooja room in white, lemon or light blue.', 'ঠাকুরঘরে সাদা, হালকা হলুদ বা হালকা নীল রং ব্যবহার করতে পারেন।', 'Tradition prefers light colours here.', 'বাস্তু মতে এখানে হালকা রং ভালো।']
],
bed: [
['free', 'Sleep with your head towards the South (East or West is also fine), never the North.', 'বিছানা এমনভাবে রাখুন, যাতে মাথা দক্ষিণ দিকে থাকে (পূর্ব বা পশ্চিমও চলে)। উত্তর দিকে মাথা রেখে ঘুমানো এড়িয়ে চলুন।', 'Tradition advises against sleeping with the head to the North.', 'বাস্তু মতে উত্তর দিকে মাথা রেখে ঘুমানো এড়িয়ে চলা ভালো।'],
['free', 'Put the bed against the South or West wall, not facing the door.', 'খাট দক্ষিণ বা পশ্চিমের দেওয়ালের দিকে রাখুন, দরজার ঠিক মুখোমুখি নয়।', 'Tradition places the bed on the South or West wall.', 'বাস্তু মতে খাট দক্ষিণ বা পশ্চিমের দেওয়ালের কাছে থাকা ভালো।'],
['free', 'Move or cover any mirror that faces the bed, and keep phones and the TV away from the bed.', 'খাটের মুখোমুখি আয়না থাকলে সরিয়ে দিন বা ঢেকে রাখুন, এবং ফোন ও টিভি খাট থেকে দূরে রাখুন।', 'Tradition keeps mirrors and gadgets away from sleep.', 'বাস্তু মতে ঘুমের জায়গা থেকে আয়না ও বৈদ্যুতিক যন্ত্র দূরে রাখা ভালো।'],
['mid', 'Repaint in light, earthy shades such as cream, beige or light brown.', 'ঘরের জন্য হালকা ও শান্ত রং বেছে নিন, যেমন ক্রিম, বেজ বা হালকা বাদামি।', 'Tradition prefers light, earthy shades in bedrooms.', 'বাস্তু মতে শোবার ঘরে হালকা রং ভালো।']
],
'Living room': [
['free', 'Move heavy furniture to the South and West sides, and keep the middle of the room open.', 'ভারী আসবাব দক্ষিণ ও পশ্চিম দিকে সরিয়ে রাখুন, এবং ঘরের মাঝখান খোলা রাখুন।', 'Tradition keeps heavy things on the South and West.', 'বাস্তু মতে ভারী জিনিস দক্ষিণ ও পশ্চিম দিকে রাখা হয়।'],
['free', 'Place the TV in the South-east part of the room.', 'টিভি ঘরের দক্ষিণ-পূর্ব দিকে রাখুন।', 'Tradition places electrical things in the South-east.', 'বাস্তু মতে বৈদ্যুতিক জিনিস দক্ষিণ-পূর্ব দিকে রাখা ভালো।'],
['free', 'Seat the head of the family facing East or North.', 'বাড়ির কর্তার বসার জায়গা এমনভাবে রাখুন, যাতে পূর্ব বা উত্তর দিকে মুখ করে বসা যায়।', 'Tradition prefers these facings for the head of the family.', 'বাস্তু মতে বাড়ির কর্তার জন্য এই দিকে মুখ করে বসা ভালো।'],
['mid', 'Repaint in white, yellow, blue or green, not red or black.', 'সাদা, হলুদ, নীল বা সবুজ রং ব্যবহার করুন; লাল বা কালো রং এড়িয়ে চলুন।', 'Tradition prefers these colours for the living room.', 'বাস্তু মতে বসার ঘরে এই রংগুলি ভালো।']
],
'Staircase': [
['free', 'Keep the space under the stairs clear: no pooja place, toilet or kitchen things.', 'সিঁড়ির নিচের জায়গা ফাঁকা রাখুন। সেখানে ঠাকুরের জায়গা, টয়লেট বা রান্নার জিনিস রাখবেন না।', 'Tradition keeps these away from under the stairs.', 'বাস্তু মতে এগুলি সিঁড়ির নিচে রাখা উচিত নয়।']
],
'Study': [
['free', 'Sit facing East or North while studying.', 'পড়ার সময় পূর্ব বা উত্তর দিকে মুখ করে বসুন।', 'Tradition prefers these facings for study.', 'বাস্তু মতে পড়ার সময় এই দিকে মুখ করা ভালো।']
],
centre: [
['free', 'Keep the middle of the home as open and light as you can: move heavy things out of it.', 'বাড়ির মাঝখান যতটা সম্ভব খোলা ও হালকা রাখুন, এবং সেখান থেকে ভারী জিনিস সরিয়ে দিন।', 'Tradition keeps the centre of the home open.', 'বাস্তু মতে বাড়ির মাঝখান খোলা রাখা ভালো।']
]
};
const FX_KEY = t => ['Master bedroom', 'Bedroom', "Children's bedroom", 'Guest bedroom'].includes(t) ? 'bed' : t;
const FX_CAP = {free: 2, low: 1, mid: 1, custom: 1};
const seriousFix = it => { const zE = it.z === 'C' ? 'centre of the home' : ZN[it.z], zB = it.z === 'C' ? 'বাড়ির মাঝখান' : ZNB[it.z] + ' দিক', rE = it.r.type.toLowerCase(), rB = RNB[it.r.type] || it.r.type;
return ['custom', `This ${rE} must be moved out of the ${zE}: tradition counts this among the most serious Vastu faults.`, `এই ${rB} ${zB} থেকে সরাতেই হবে: বাস্তু মতে এটি সবচেয়ে গুরুতর দোষগুলির একটি।`,
`Small changes only ease a ${rE} in the ${zE}; the fault goes only when it is moved. Until then, the other suggestions here help.`, `${zB}-এ ${rB} থাকলে ছোট পরিবর্তনে শুধু কিছুটা সুবিধা হয়; দোষ দূর হয় সরালে। ততদিন এখানকার অন্য পরামর্শগুলি মেনে চলুন।`]; };
const capFx = list => { const n = {}; return list.filter(f => (n[f[0]] = (n[f[0]] || 0) + 1) <= FX_CAP[f[0]]); };
function doorFixes(di) {
const side = ['N', 'E', 'S', 'W'][Math.round(H.facing / 90) % 4], out = [];
if (side === 'S') out.push(['free', 'Keep the space in front of this South-facing door open and bright, like a small verandah.', 'দক্ষিণমুখী এই দরজার সামনের জায়গা ছোট বারান্দার মতো খোলা ও আলোময় রাখুন।', 'Tradition eases a South door when there is open space or a verandah in front of it.', 'বাস্তু মতে সামনে খোলা জায়গা বা বারান্দা থাকলে দক্ষিণের দরজার সমস্যা কমে।']);
if (side === 'W') out.push(['free', 'Keep this West-facing doorway well lit and the door frame in good repair.', 'পশ্চিমমুখী এই দরজার সামনে ভালো আলো রাখুন, আর দরজার ফ্রেম ঠিকঠাক রাখুন।', 'Tradition rates a West door below East and North, and asks for it to be kept bright and sound.', 'বাস্তু মতে পশ্চিমের দরজা পূর্ব ও উত্তরের চেয়ে কম ভালো, তাই তা আলোময় ও মজবুত রাখা হয়।']);
if (side === 'N' || side === 'E') out.push(['free', 'Keep the North-east side of the entrance clean and free of shoes, bins and clutter.', 'প্রবেশপথের উত্তর-পূর্ব দিক পরিষ্কার রাখুন: জুতো, ডাস্টবিন বা জিনিসপত্র রাখবেন না।', 'Tradition wants the North-east of the entrance kept tidy.', 'বাস্তু মতে প্রবেশপথের উত্তর-পূর্ব দিক পরিষ্কার রাখা হয়।']);
return capFx([...out, ...FX.door.slice(1)]);
}
const ZTHEME = {
N: ['money and new chances', 'অর্থ ও নতুন সুযোগ'], NNE: ['health and immunity', 'স্বাস্থ্য ও রোগপ্রতিরোধ'], NE: ['clarity of mind and prayer', 'মনের স্বচ্ছতা ও উপাসনা'],
ENE: ['rest and fun', 'বিশ্রাম ও আনন্দ'], E: ['friends and social ties', 'বন্ধু ও সামাজিক সম্পর্ক'], ESE: ['worry and restless thoughts', 'দুশ্চিন্তা ও মনের অস্থিরতা'],
SE: ['fire and cash flow', 'আগুন ও অর্থের প্রবাহ'], SSE: ['strength and confidence', 'শক্তি ও আত্মবিশ্বাস'], S: ['rest and good name', 'বিশ্রাম ও সুনাম'],
SSW: ['spending and letting go', 'খরচ ও বর্জন'], SW: ['family bonds and skills', 'পারিবারিক বন্ধন ও দক্ষতা'], WSW: ['learning and savings', 'শিক্ষা ও সঞ্চয়'],
W: ['gains and profit', 'লাভ ও প্রাপ্তি'], WNW: ['low mood and clearing out', 'মন খারাপ ও পরিষ্কার-পরিচ্ছন্নতা'], NW: ['support from others', 'অন্যের সহযোগিতা ও সাহায্য'],
NNW: ['closeness and attraction', 'ঘনিষ্ঠতা ও আকর্ষণ'], C: ['the open heart of the home', 'বাড়ির খোলা মাঝখান']
};
const BEDS = ['Master bedroom', 'Bedroom', "Children's bedroom", 'Guest bedroom'];
const NEQ = 'N NNE NE ENE';
const ZT = [
[['Kitchen'], NEQ, '', 'free', 'Keep the North-east corner of this kitchen for the sink and drinking water, and cook only at the South-east end of the counter.', 'এই রান্নাঘরের উত্তর-পূর্ব কোণ সিঙ্ক ও খাওয়ার জলের জন্য রাখুন, আর রান্না করুন শুধু তাকের দক্ষিণ-পূর্ব প্রান্তে।', 'Tradition sees the {Z} as the water side of the home, so the stove is kept as far from it as the kitchen allows.', 'বাস্তু মতে {Z} দিক জলের দিক, তাই উনুন যতটা সম্ভব দূরে রাখা হয়।'],
[['Kitchen'], NEQ, '', 'free', 'Move gas cylinders, grain and heavy steel racks to the South or West wall of this kitchen, and keep the North-east side light.', 'গ্যাস সিলিন্ডার, চাল-ডাল ও ভারী স্টিলের র‍্যাক রান্নাঘরের দক্ষিণ বা পশ্চিমের দেওয়ালে সরান, আর উত্তর-পূর্ব দিক হালকা রাখুন।', 'Tradition keeps the {Z} light and the heavy things on the South and West.', 'বাস্তু মতে {Z} দিক হালকা রাখা হয়, ভারী জিনিস থাকে দক্ষিণ ও পশ্চিমে।'],
[['Kitchen'], NEQ + ' SW SSW WSW', 'avoid', 'mid', 'Have a gas fitter move the stove and gas line to the South-east wall of this kitchen, if the counter allows.', 'রান্নাঘরের তাকে জায়গা থাকলে গ্যাস মিস্ত্রি দিয়ে উনুন ও গ্যাসের লাইন দক্ষিণ-পূর্বের দেওয়ালে সরিয়ে নিন।', 'Tradition gives cooking fire the South-east corner of a kitchen wherever the kitchen itself sits.', 'বাস্তু মতে রান্নাঘর যেখানেই থাকুক, উনুন তার দক্ষিণ-পূর্ব কোণে থাকা ভালো।'],
[['Kitchen'], 'SW SSW WSW', '', 'free', 'Use the South-west corner of this kitchen for the fridge and heavy storage, never for the stove.', 'এই রান্নাঘরের দক্ষিণ-পশ্চিম কোণ ফ্রিজ ও ভারী জিনিসের জন্য রাখুন, উনুনের জন্য নয়।', 'Tradition keeps the {Z} heavy and steady, and warns against cooking fire there.', 'বাস্তু মতে {Z} দিক ভারী ও স্থির রাখা হয়, সেখানে রান্নার আগুন এড়িয়ে চলা হয়।'],
[['Kitchen'], 'E ESE', '', 'free', 'Keep the stove at the South-east end of the counter and the sink at the North-east end, so fire and water stay apart.', 'উনুন তাকের দক্ষিণ-পূর্ব প্রান্তে আর সিঙ্ক উত্তর-পূর্ব প্রান্তে রাখুন, যাতে আগুন ও জল আলাদা থাকে।', 'Tradition accepts the {Z} for a kitchen when fire and water keep to their own sides.', 'বাস্তু মতে আগুন ও জল আলাদা দিকে থাকলে {Z} দিকে রান্নাঘর চলে।'],
[['Kitchen'], 'NNW NW W WNW', '', 'free', 'Keep the stove at the South-east end of the counter and the fridge on the South-west side of this kitchen.', 'উনুন তাকের দক্ষিণ-পূর্ব প্রান্তে আর ফ্রিজ রান্নাঘরের দক্ষিণ-পশ্চিম দিকে রাখুন।', 'Tradition takes the {Z} as a second choice for the kitchen, with the stove turned to the South-east.', 'বাস্তু মতে {Z} দিক রান্নাঘরের দ্বিতীয় পছন্দ, উনুন দক্ষিণ-পূর্ব দিকে রাখলে।'],
[['Kitchen'], 'C', '', 'free', 'Keep the middle of this kitchen floor clear, and cook at the South-east end of the counter.', 'রান্নাঘরের মেঝের মাঝখান ফাঁকা রাখুন, আর রান্না করুন তাকের দক্ষিণ-পূর্ব প্রান্তে।', 'Tradition keeps the centre of the home open and the stove in the South-east.', 'বাস্তু মতে বাড়ির মাঝখান খোলা রাখা হয়, আর উনুন থাকে দক্ষিণ-পূর্বে।'],
[['Toilet'], NEQ + ' E', '', 'free', 'Keep this toilet spotless and dry every day, with the door shut.', 'এই টয়লেট প্রতিদিন পরিষ্কার ও শুকনো রাখুন, দরজা বন্ধ রাখুন।', 'Tradition treats the {Z} as the cleanest side of the home, where a toilet is most warned against.', 'বাস্তু মতে {Z} দিক বাড়ির সবচেয়ে পবিত্র দিক, সেখানে টয়লেট সবচেয়ে বেশি এড়িয়ে চলা হয়।'],
[['Toilet'], NEQ + ' E', '', 'free', 'Keep the pooja place and drinking water well away from the wall this toilet shares.', 'এই টয়লেটের সঙ্গে লাগোয়া দেওয়াল থেকে ঠাকুরের জায়গা ও খাওয়ার জল দূরে রাখুন।', 'Tradition keeps prayer and water apart from the toilet.', 'বাস্তু মতে পুজো ও জল টয়লেট থেকে আলাদা রাখা হয়।'],
[['Toilet'], NEQ + ' E SW C', '', 'mid', 'Fit an exhaust fan so this toilet stays dry and fresh.', 'টয়লেট শুকনো ও ঝরঝরে রাখতে একটি এগজস্ট ফ্যান লাগান।', 'Tradition asks for a toilet here to be kept dry, aired and closed off.', 'বাস্তু মতে এখানে টয়লেট থাকলে তা শুকনো, হাওয়া-চলাচলযুক্ত ও আলাদা রাখা দরকার।'],
[['Toilet'], 'SW', '', 'free', 'Keep the main bed away from the wall this toilet shares, and keep the toilet door shut.', 'এই টয়লেটের লাগোয়া দেওয়াল থেকে খাট দূরে রাখুন, আর টয়লেটের দরজা বন্ধ রাখুন।', 'Tradition keeps the {Z} for the head of the family and for heavy, steady things.', 'বাস্তু মতে {Z} দিক বাড়ির কর্তা ও ভারী, স্থির জিনিসের জন্য।'],
[['Toilet'], 'SE SSE', '', 'free', 'Keep the geyser in the South-east corner of this toilet, and the toilet door shut.', 'গিজার টয়লেটের দক্ষিণ-পূর্ব কোণে রাখুন, আর দরজা বন্ধ রাখুন।', 'Tradition links the {Z} with fire: heaters belong here, but a toilet is kept closed off.', 'বাস্তু মতে {Z} দিক আগুনের সঙ্গে যুক্ত: গিজার এখানে চলে, কিন্তু টয়লেট আলাদা রাখা হয়।'],
[['Toilet'], 'SE SSE', '', 'free', 'If this toilet shares a wall with the kitchen, keep the stove away from that wall.', 'এই টয়লেট রান্নাঘরের সঙ্গে দেওয়াল ভাগ করলে, উনুন সেই দেওয়াল থেকে দূরে রাখুন।', 'Tradition advises against a toilet next to the kitchen fire.', 'বাস্তু মতে রান্নার আগুনের পাশে টয়লেট এড়িয়ে চলা হয়।'],
[['Toilet'], 'WSW NNW', '', 'free', 'Keep the wash basin on the North-east side of this toilet and the mirror on its North or East wall.', 'বেসিন টয়লেটের উত্তর-পূর্ব দিকে আর আয়না উত্তর বা পূর্বের দেওয়ালে রাখুন।', 'Tradition accepts the {Z} for a toilet with care: water on the North-east side, the rest kept light and dry.', 'বাস্তু মতে সাবধানে রাখলে {Z} দিকে টয়লেট চলে: জল উত্তর-পূর্ব দিকে, বাকিটা হালকা ও শুকনো।'],
[['Toilet'], 'C', '', 'free', 'Keep this toilet shut and well aired, and store nothing heavy on the walls around it.', 'টয়লেট বন্ধ ও হাওয়া-চলাচলযুক্ত রাখুন, আর তার চারপাশের দেওয়ালে ভারী জিনিস রাখবেন না।', 'Tradition keeps the centre of the home open, so a toilet here is kept as light and closed off as possible.', 'বাস্তু মতে বাড়ির মাঝখান খোলা রাখা হয়, তাই এখানে টয়লেট যতটা সম্ভব হালকা ও আলাদা রাখা হয়।'],
[['Pooja room'], 'S SSW SSE', '', 'free', 'Set the idols on the North-east side of this room, so you face East or North while praying, never South.', 'ঠাকুর এই ঘরের উত্তর-পূর্ব দিকে বসান, যাতে পুজোর সময় পূর্ব বা উত্তরমুখী হন, দক্ষিণমুখী কখনও নয়।', 'Tradition is strict about not praying facing South, so the altar is turned first.', 'বাস্তু মতে দক্ষিণমুখী হয়ে পুজো এড়িয়ে চলা হয়, তাই আগে ঠাকুরের আসনের দিক ঠিক করুন।'],
[['Pooja room'], 'SW WSW', '', 'free', 'Keep the altar on the North-east side of this room, and keep heavy storage out of the pooja room.', 'ঠাকুরের আসন এই ঘরের উত্তর-পূর্ব দিকে রাখুন, আর ঠাকুরঘরে ভারী জিনিস রাখবেন না।', 'Tradition keeps the {Z} for heavy things and the head of the family, not for prayer.', 'বাস্তু মতে {Z} দিক ভারী জিনিস ও বাড়ির কর্তার জন্য, পুজোর জন্য নয়।'],
[['Pooja room'], 'SE ESE', '', 'free', 'Keep the lamp lit in the South-east corner of this room, and face East while praying.', 'এই ঘরের দক্ষিণ-পূর্ব কোণে প্রদীপ জ্বালিয়ে রাখুন, আর পূর্বমুখী হয়ে পুজো করুন।', 'Tradition links the {Z} with fire, and accepts an altar here mainly with the lamp kept lit, as for Durga worship.', 'বাস্তু মতে {Z} দিক আগুনের সঙ্গে যুক্ত; এখানে ঠাকুরের আসন মূলত প্রদীপ জ্বালিয়ে, যেমন দুর্গাপুজোয়, মানা হয়।'],
[['Pooja room'], 'NW WNW NNW', '', 'free', 'Keep the altar on the North-east side of this room facing East, and keep the pooja place uncluttered.', 'ঠাকুরের আসন এই ঘরের উত্তর-পূর্ব দিকে পূর্বমুখী করে রাখুন, আর জায়গাটি গোছানো রাখুন।', 'Tradition sees the {Z} as a restless, moving zone, so the altar is kept steady on its North-east side.', 'বাস্তু মতে {Z} দিক অস্থির, তাই ঠাকুরের আসন ঘরের উত্তর-পূর্ব দিকে স্থির রাখা হয়।'],
[['Pooja room'], '', '', 'free', 'Make sure the altar is not on a wall shared with a toilet, and not under the stairs.', 'দেখে নিন ঠাকুরের আসন যেন টয়লেটের লাগোয়া দেওয়ালে বা সিঁড়ির নিচে না থাকে।', 'Tradition keeps the altar away from the toilet wall and from under the stairs.', 'বাস্তু মতে ঠাকুরের আসন টয়লেটের দেওয়াল ও সিঁড়ির নিচ থেকে দূরে রাখা হয়।'],
[BEDS, NEQ, '', 'free', 'Keep heavy wardrobes off the North-east wall of this room: put them on the South or West wall.', 'ভারী আলমারি এই ঘরের উত্তর-পূর্বের দেওয়াল থেকে সরিয়ে দক্ষিণ বা পশ্চিমের দেওয়ালে রাখুন।', 'Tradition keeps the {Z} light and open, and advises couples not to sleep here.', 'বাস্তু মতে {Z} দিক হালকা ও খোলা রাখা হয়, দম্পতির শোয়ার জন্য এই দিক এড়িয়ে চলা হয়।'],
[BEDS, 'SE ESE SSE', '', 'free', 'Keep the bed in the South-west part of this room with your head to the South, away from heaters, the inverter and charging points.', 'খাট এই ঘরের দক্ষিণ-পশ্চিম দিকে রাখুন, মাথা দক্ষিণে; হিটার, ইনভার্টার ও চার্জিং পয়েন্ট থেকে দূরে।', 'Tradition links the {Z} with fire and restless sleep, so heat and gadgets are kept away from the bed.', 'বাস্তু মতে {Z} দিক আগুন ও অস্থির ঘুমের সঙ্গে যুক্ত, তাই গরম ও বৈদ্যুতিক জিনিস খাট থেকে দূরে রাখা হয়।'],
[BEDS, 'SSW', '', 'free', 'Keep the bed in the South-west part of this room, head to the South, and keep the room bright and aired by day.', 'খাট এই ঘরের দক্ষিণ-পশ্চিম দিকে রাখুন, মাথা দক্ষিণে, আর দিনের বেলা ঘর আলো-হাওয়াযুক্ত রাখুন।', 'Tradition links the {Z} with spending and letting go, a zone advised against for sleep.', 'বাস্তু মতে {Z} দিক খরচ ও বর্জনের সঙ্গে যুক্ত, শোয়ার জন্য এই দিক এড়িয়ে চলা হয়।'],
[BEDS, 'WNW', '', 'free', 'Open the curtains and windows by day so this room stays bright and fresh, and clear out things you no longer use.', 'দিনের বেলা পর্দা ও জানালা খুলে রাখুন যাতে ঘর আলোময় ও ঝরঝরে থাকে, আর অপ্রয়োজনীয় জিনিস সরিয়ে ফেলুন।', 'Tradition links the {Z} with low mood, so a bedroom here is kept light, clean and airy.', 'বাস্তু মতে {Z} দিক মন খারাপের সঙ্গে যুক্ত, তাই এখানে শোবার ঘর হালকা, পরিষ্কার ও হাওয়াযুক্ত রাখা হয়।'],
[['Master bedroom'], 'NW NNW', '', 'free', 'Keep the bed on the South-west side of this room, with your head to the South.', 'খাট এই ঘরের দক্ষিণ-পশ্চিম দিকে রাখুন, মাথা দক্ষিণে।', 'Tradition sees the {Z} as a room for guests or grown daughters; the head of the house is steadiest in the South-west.', 'বাস্তু মতে {Z} দিক অতিথি বা বড় মেয়েদের জন্য; বাড়ির কর্তার জন্য দক্ষিণ-পশ্চিমই সবচেয়ে ভালো।'],
[["Children's bedroom", 'Guest bedroom'], 'SW S SSE', '', 'free', 'Set the study table or desk so it faces East or North.', 'পড়ার টেবিল এমনভাবে রাখুন যাতে পূর্ব বা উত্তরমুখী হয়ে বসা যায়।', 'Tradition keeps the {Z} for the head of the family; children are better in an East, North or North-east room.', 'বাস্তু মতে {Z} দিক বাড়ির কর্তার জন্য; ছোটদের জন্য পূর্ব, উত্তর বা উত্তর-পূর্বের ঘর ভালো।'],
[BEDS, 'C', '', 'free', 'Keep the middle of this room open, with the bed against the South or West wall.', 'ঘরের মাঝখান ফাঁকা রাখুন, খাট দক্ষিণ বা পশ্চিমের দেওয়ালের দিকে রাখুন।', 'Tradition keeps the centre of the home open, not for sleeping.', 'বাস্তু মতে বাড়ির মাঝখান খোলা রাখা হয়, শোয়ার জন্য নয়।'],
[['Living room'], 'SW SSW WSW', '', 'free', 'Make the South-west corner the heaviest part of this room with the big sofa or a cabinet, and keep the North-east corner open.', 'বড় সোফা বা ক্যাবিনেট রেখে এই ঘরের দক্ষিণ-পশ্চিম কোণ সবচেয়ে ভারী করুন, আর উত্তর-পূর্ব কোণ খোলা রাখুন।', 'Tradition wants the {Z} heavy and quiet, which suits sitting less than a bedroom or store.', 'বাস্তু মতে {Z} দিক ভারী ও শান্ত থাকা দরকার; বসার ঘরের চেয়ে শোবার ঘর বা স্টোর এখানে বেশি মানায়।'],
[['Living room'], 'SE ESE SSE', '', 'free', 'Put the TV and other electrical things in the South-east corner, and seat the family facing East or North.', 'টিভি ও অন্য বৈদ্যুতিক জিনিস দক্ষিণ-পূর্ব কোণে রাখুন, আর সবাই যেন পূর্ব বা উত্তরমুখী হয়ে বসেন।', 'Tradition links the {Z} with fire, so electrical things go here and the seats face away from it.', 'বাস্তু মতে {Z} দিক আগুনের সঙ্গে যুক্ত, তাই বৈদ্যুতিক জিনিস এখানে আর বসার মুখ উল্টো দিকে।'],
[['Living room'], 'S', '', 'free', 'Keep the main seating on the South and West walls, so everyone sits facing North or East.', 'প্রধান বসার জায়গা দক্ষিণ ও পশ্চিমের দেওয়ালে রাখুন, যাতে সবাই উত্তর বা পূর্বমুখী হয়ে বসেন।', 'Tradition prefers the living room in the North or East; in the South, the seating is turned to face those sides.', 'বাস্তু মতে বসার ঘর উত্তর বা পূর্বে ভালো; দক্ষিণে থাকলে বসার মুখ সেই দিকে ঘুরিয়ে দেওয়া হয়।'],
[['Living room'], 'WNW', '', 'free', 'Keep this room bright and airy: open the windows by day and clear out unused things.', 'ঘর আলো-হাওয়াযুক্ত রাখুন: দিনের বেলা জানালা খুলে রাখুন, অপ্রয়োজনীয় জিনিস সরিয়ে ফেলুন।', 'Tradition links the {Z} with low mood, so the room is kept light and open.', 'বাস্তু মতে {Z} দিক মন খারাপের সঙ্গে যুক্ত, তাই ঘর হালকা ও খোলা রাখা হয়।'],
[['Dining'], 'SW SSW', '', 'free', 'Seat the family facing East or North, with the table close to the kitchen.', 'খাবার টেবিল রান্নাঘরের কাছে রাখুন, আর সবাই যেন পূর্ব বা উত্তরমুখী হয়ে বসেন।', 'Tradition keeps the {Z} for rest and heavy things, and wants the dining place next to the kitchen.', 'বাস্তু মতে {Z} দিক বিশ্রাম ও ভারী জিনিসের জন্য, আর খাবার জায়গা রান্নাঘরের পাশে থাকা ভালো।'],
[['Dining'], 'WNW', '', 'free', 'Keep the dining area bright and airy, away from the toilet wall.', 'খাবার জায়গা আলো-হাওয়াযুক্ত রাখুন, টয়লেটের দেওয়াল থেকে দূরে।', 'Tradition links the {Z} with low mood, and keeps the dining table away from the toilet.', 'বাস্তু মতে {Z} দিক মন খারাপের সঙ্গে যুক্ত, আর খাবার টেবিল টয়লেট থেকে দূরে রাখা হয়।'],
[['Dining'], 'C', '', 'free', 'Move the table off the very middle of the home if the space allows, so the centre stays open.', 'জায়গা থাকলে টেবিল বাড়ির একেবারে মাঝখান থেকে সরিয়ে দিন, যাতে মাঝখান খোলা থাকে।', 'Tradition keeps the centre of the home open.', 'বাস্তু মতে বাড়ির মাঝখান খোলা রাখা হয়।'],
[['Staircase'], NEQ, '', 'free', 'Keep heavy things off these stairs and the landing, and keep the area clean.', 'সিঁড়ি ও ল্যান্ডিংয়ে ভারী জিনিস রাখবেন না, জায়গাটি পরিষ্কার রাখুন।', 'Tradition wants the {Z} as light and open as possible, and advises against stairs here.', 'বাস্তু মতে {Z} দিক যতটা সম্ভব হালকা ও খোলা রাখা হয়, এখানে সিঁড়ি এড়িয়ে চলা হয়।'],
[['Staircase'], NEQ + ' E ESE', '', 'low', 'Fit a bright light on the stairs and the landing.', 'সিঁড়ি ও ল্যান্ডিংয়ে একটি উজ্জ্বল আলো লাগান।', 'Tradition keeps stairs outside the South and West light, bright and clear.', 'বাস্তু মতে দক্ষিণ ও পশ্চিমের বাইরে সিঁড়ি থাকলে তা হালকা ও আলোকিত রাখা হয়।'],
[['Staircase'], 'C', '', 'free', 'Keep the area around the stairs open, with nothing heavy stored near them.', 'সিঁড়ির চারপাশ খোলা রাখুন, কাছে ভারী জিনিস রাখবেন না।', 'Tradition keeps the centre of the home free of stairs and weight.', 'বাস্তু মতে বাড়ির মাঝখানে সিঁড়ি ও ভারী জিনিস এড়িয়ে চলা হয়।'],
[['Study'], 'SSW WNW', '', 'free', 'Put the desk near a window so this room stays bright, with the bookshelf on the East or North wall.', 'পড়ার টেবিল জানালার কাছে রাখুন যাতে ঘর আলোময় থাকে, আর বইয়ের তাক পূর্ব বা উত্তরের দেওয়ালে।', 'Tradition links the {Z} with {T}, a zone advised against for study.', 'বাস্তু মতে {Z} দিকের বিষয় {T}; পড়াশোনার জন্য এই দিক এড়িয়ে চলা হয়।'],
[['Study'], 'SE SSE S', '', 'free', 'Place the desk so you sit facing East or North, with your back to the South wall.', 'টেবিল এমনভাবে রাখুন যাতে পূর্ব বা উত্তরমুখী হয়ে বসেন, পিঠ দক্ষিণের দেওয়ালের দিকে।', 'Tradition prefers study in the East or North-east; in the {Z}, the desk is turned to face those sides.', 'বাস্তু মতে পড়ার জন্য পূর্ব বা উত্তর-পূর্ব ভালো; {Z} দিকে থাকলে টেবিলের মুখ সেই দিকে ঘোরানো হয়।'],
[['Study'], 'NW NNW', '', 'free', 'Keep the desk on the South-west side of the room, facing East or North.', 'টেবিল ঘরের দক্ষিণ-পশ্চিম দিকে রাখুন, পূর্ব বা উত্তরমুখী করে।', 'Tradition sees the {Z} as a moving zone, so the desk is kept on the room\'s steadiest side.', 'বাস্তু মতে {Z} দিক অস্থির, তাই টেবিল ঘরের সবচেয়ে স্থির দিকে রাখা হয়।'],
[['Study'], 'C', '', 'free', 'Keep the centre of the room open, with the desk against the South or West wall facing North or East.', 'ঘরের মাঝখান খোলা রাখুন, টেবিল দক্ষিণ বা পশ্চিমের দেওয়ালে, উত্তর বা পূর্বমুখী করে।', 'Tradition keeps the centre of the home open.', 'বাস্তু মতে বাড়ির মাঝখান খোলা রাখা হয়।'],
[['Store'], '', '', 'free', 'Keep heavy things on the South and West walls of this store, and the North-east corner empty and clean.', 'স্টোরের ভারী জিনিস দক্ষিণ ও পশ্চিমের দেওয়ালে রাখুন, আর উত্তর-পূর্ব কোণ ফাঁকা ও পরিষ্কার রাখুন।', 'Tradition keeps the {Z} light; heavy storage there is advised against.', 'বাস্তু মতে {Z} দিক হালকা রাখা হয়; সেখানে ভারী জিনিস এড়িয়ে চলা হয়।'],
[['Balcony'], '', '', 'free', 'Keep this balcony light and clean, with no heavy storage or junk.', 'বারান্দা হালকা ও পরিষ্কার রাখুন, ভারী জিনিস বা পুরনো জিনিসপত্র রাখবেন না।', 'Tradition prefers open space in the North and East.', 'বাস্তু মতে খোলা জায়গা উত্তর ও পূর্বে ভালো।'],
[['Balcony'], 'S SSW SW WSW W WNW', '', 'mid', 'Put tall plants in heavy pots along the outer edge of this balcony.', 'বারান্দার বাইরের ধারে ভারী টবে লম্বা গাছ রাখুন।', 'Tradition keeps the South and West sides closed and heavy, often with tall plants.', 'বাস্তু মতে দক্ষিণ ও পশ্চিম দিক বন্ধ ও ভারী রাখা হয়, প্রায়ই লম্বা গাছ দিয়ে।'],
[['Locker or cash'], '', '', 'free', 'Move the locker or almirah to the South-west corner of its room, so it opens towards the North.', 'লকার বা আলমারি ঘরের দক্ষিণ-পশ্চিম কোণে সরান, যাতে তা উত্তর দিকে খোলে।', 'Tradition keeps cash in the South-west, opening North, and advises against the {Z}.', 'বাস্তু মতে টাকা-পয়সা দক্ষিণ-পশ্চিমে, উত্তরমুখী করে রাখা হয়; {Z} দিক এড়িয়ে চলা হয়।'],
[['Inverter or meter'], '', '', 'free', 'Keep the area around the inverter and meter dry, clean and clear.', 'ইনভার্টার ও মিটারের চারপাশ শুকনো, পরিষ্কার ও ফাঁকা রাখুন।', 'Tradition keeps electrical things tidy and away from water.', 'বাস্তু মতে বৈদ্যুতিক জিনিস গোছানো ও জল থেকে দূরে রাখা হয়।'],
[['Inverter or meter'], NEQ + ' C', 'avoid', 'mid', 'Ask an electrician to shift the inverter and battery to the South-east part of the home.', 'ইলেকট্রিশিয়ান দিয়ে ইনভার্টার ও ব্যাটারি বাড়ির দক্ষিণ-পূর্ব দিকে সরিয়ে নিন।', 'Tradition places electrical things in the South-east, never the {Z}.', 'বাস্তু মতে বৈদ্যুতিক জিনিস দক্ষিণ-পূর্বে রাখা হয়, {Z} দিকে নয়।'],
[['Borewell or sump'], '', '', 'free', 'Keep the sump covered, clean and free of leaks.', 'জলের সাম্প ঢাকা, পরিষ্কার ও লিকমুক্ত রাখুন।', 'Tradition keeps underground water in the North-east; elsewhere it is kept closed and clean.', 'বাস্তু মতে মাটির নিচের জল উত্তর-পূর্বে রাখা হয়; অন্য দিকে থাকলে তা ঢাকা ও পরিষ্কার রাখা হয়।'],
[['Overhead tank'], '', '', 'free', 'Keep the tank stand strong and the roof under the tank dry and free of leaks.', 'ট্যাঙ্কের স্ট্যান্ড মজবুত রাখুন, আর ট্যাঙ্কের নিচের ছাদ শুকনো ও লিকমুক্ত রাখুন।', 'Tradition wants the overhead tank high, heavy and steady.', 'বাস্তু মতে ছাদের ট্যাঙ্ক উঁচু, ভারী ও স্থির থাকা দরকার।'],
[['Overhead tank'], '', 'avoid', 'mid', 'When the tank is next replaced, set the new one on the South-west part of the roof.', 'পরের বার ট্যাঙ্ক বদলানোর সময় নতুনটি ছাদের দক্ষিণ-পশ্চিম অংশে বসান।', 'Tradition places the overhead tank in the South-west, not the {Z}.', 'বাস্তু মতে ছাদের ট্যাঙ্ক দক্ষিণ-পশ্চিমে থাকে, {Z} দিকে নয়।'],
[['Septic tank'], '', '', 'free', 'Keep the septic tank cover sealed and the ground around it dry, and have it cleaned on time.', 'সেপটিক ট্যাঙ্কের ঢাকনা ভালোভাবে বন্ধ রাখুন, চারপাশ শুকনো রাখুন, আর সময়মতো পরিষ্কার করান।', 'Tradition keeps waste well sealed away from the {Z}.', 'বাস্তু মতে বর্জ্য {Z} দিক থেকে ভালোভাবে বন্ধ করে রাখা হয়।'],
[['Parking'], '', '', 'free', 'Keep the North-east part of the parking empty and clean, with the heavier vehicle on the South-west side.', 'পার্কিংয়ের উত্তর-পূর্ব অংশ ফাঁকা ও পরিষ্কার রাখুন, ভারী গাড়ি দক্ষিণ-পশ্চিম দিকে রাখুন।', 'Tradition prefers parking in the North-west, and keeps the North-east free.', 'বাস্তু মতে পার্কিং উত্তর-পশ্চিমে ভালো, আর উত্তর-পূর্ব ফাঁকা রাখা হয়।']
];
const ztFill = (s, z) => s.replace(/\{Z\}/g, z === 'C' ? tr('centre', 'মাঝখান') : (LANG === 'bn' ? ZNB[z] : ZN[z])).replace(/\{T\}/g, ZTHEME[z] ? ZTHEME[z][LANG === 'bn' ? 1 : 0] : '');
const ztFix = (row, z) => [row[3], ztFill(row[4], z), ztFill(row[5], z), ztFill(row[6], z), ztFill(row[7], z)];
function swapFix(it, items) {
if (!BEDS.includes(it.r.type)) return null;
const rk = {best: 0, ok: 1, none: 2, avoid: 3};
const other = items.filter(o => o !== it && o.v !== 'out' && o.z && BEDS.includes(o.r.type) && rk[rate(it.r.type, o.z)] < rk[it.v] && rk[rate(o.r.type, it.z)] <= rk[o.v] + 1)
.sort((a, b) => rk[rate(it.r.type, a.z)] - rk[rate(it.r.type, b.z)])[0];
if (!other) return null;
const oz = other.z === 'C' ? 'C' : other.z;
return ['free', `Swap rooms with the ${other.name} in the ${ZN[oz]}: that side is rated ${vt(rate(it.r.type, oz))} for this room's use.`,
`${ZNB[oz]} দিকের ${other.name}-এর সঙ্গে ঘর বদল করুন: এই ঘরের ব্যবহারের জন্য ওই দিক "${vt(rate(it.r.type, oz))}"।`,
'Swapping costs nothing and moves the bed to a better zone.', 'ঘর বদলে কোনও খরচ নেই, আর খাট ভালো দিকে চলে যায়।'];
}
function fixesFor(it, items) {
if (!it.z || it.v === 'out') return [];
const key = FX_KEY(it.r.type), out = [];
if (isSerious(it)) out.push(seriousFix(it));
const sw = swapFix(it, items || results().items); if (sw) out.push(sw);
ZT.forEach(row => {
if (!row[0].includes(it.r.type) && !(row[0] === BEDS && key === 'bed')) return;
if (row[1] && !row[1].split(' ').includes(it.z)) return;
if (row[2] && !row[2].split(' ').includes(it.v)) return;
out.push(ztFix(row, it.z));
});
const zoneTips = out.length;
if (it.z === 'C' && !zoneTips) out.push(...FX.centre);
const has = re => out.slice(0, zoneTips).some(f => re.test(f[1]));
out.push(...(FX[key] || []).filter(f => !(/^Sleep with your head/.test(f[1]) && has(/head to the South/)) && !(/door shut/.test(f[1]) && has(/door shut/)) && !(/^Set the stove/.test(f[1]) && has(/South-east (end|wall)/))));
const seen = new Set();
return capFx(out.filter(f => !seen.has(f[1]) && seen.add(f[1])));
}
const SC_PTS = {best: 100, ok: 80, none: 50, avoid: 20};
const STEP_UP = {avoid: 'none', none: 'ok', ok: 'ok', best: 'best'};
const ptsText = (g, up) => up || g > 0 ? tr(`+${g} ${g === 1 ? 'point' : 'points'}`, `+${g} নম্বর`) : tr('+0 points until moved', 'না সরানো পর্যন্ত +0 নম্বর');
const stepAfter = p => !p.fx.length || p.ser ? p.v : p.door ? STEP_UP[p.v] : p.v === 'none' ? 'ok' : p.v;
function scoreInfo(h) {
const keep = H; H = h;
try {
const {items, di} = results(), placed = items.filter(i => i.v !== 'out');
const parts = [{name: tr('Front door', 'সদর দরজা'), v: di.v, w: 2, door: true, fx: doorFixes(di)}, ...placed.map(i => ({name: i.name, v: i.v, w: isSerious(i) ? 2 : 1, ser: isSerious(i), fx: fixesFor(i, items)}))];
const W = parts.reduce((a, p) => a + p.w, 0), avg = vf => Math.round(parts.reduce((a, p) => a + SC_PTS[vf(p)] * p.w, 0) / W);
const n = avg(p => p.v), after = avg(stepAfter);
const raw = parts.map(p => (100 - SC_PTS[p.v]) * p.w / W), fl = raw.map(Math.floor);
let left = (100 - n) - fl.reduce((a, b) => a + b, 0);
raw.map((r, i) => [r - fl[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0 && raw[i] > 0) { fl[i]++; left--; } });
const off = parts.map((p, i) => ({name: p.name, pts: fl[i]})).filter(o => o.pts > 0).sort((a, b) => b.pts - a.pts);
const offBy = {}; parts.forEach((p, i) => { offBy[p.name] = fl[i]; });
const gRaw = parts.map(p => (SC_PTS[stepAfter(p)] - SC_PTS[p.v]) * p.w / W), gain = gRaw.map(Math.floor);
let gl = (after - n) - gain.reduce((a, b) => a + b, 0);
gRaw.map((r, i) => [r - gain[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (gl > 0 && gRaw[i] > 0) { gain[i]++; gl--; } });
return {n, after, off, offBy, gain, gRaw};
} finally { H = keep; }
}
const afterLine = si => si.after > si.n ? tr(`Score that can be obtained: ${si.after}/100, with the changes suggested in this report.`, `এই রিপোর্টের পরামর্শ অনুযায়ী পরিবর্তন করলে বাস্তু স্কোর ${si.after}/100 পর্যন্ত বাড়তে পারে।`) : '';
const scoreV = n => n >= 85 ? 'best' : n >= 70 ? 'ok' : n >= 50 ? 'none' : 'avoid';
function summaryOf(h) {
const keep = H; H = h;
try { const {items, di} = results(); const n = v => items.filter(i => i.v === v).length + (di.v === v); return {g: n('best') + n('ok'), f: n('none'), l: n('avoid'), best: n('best'), ok: n('ok'), none: n('none'), avoid: n('avoid')}; }
finally { H = keep; }
}
let pick = 90;
const board = null, svg = null;
let BW = 300, BH = 360, sel = null, showAll = false;
const PAD = 0.1;
function frameFor(h) {
if (h.shape === 'plan' && h.frame) return h.frame;
const aw = BW * (1 - 2 * PAD), ah = BH * (1 - 2 * PAD - 0.03);
const ratio = h.dim ? Math.min(4, Math.max(0.25, h.dim.d / h.dim.w)) : h.prop === 'wide' ? 0.66 : h.prop === 'deep' ? 1.5 : 1;
let w = aw, hh = aw * ratio; if (hh > ah) { hh = ah; w = ah / ratio; }
const x0 = (BW - w) / 2 / BW, y0 = (BH * (1 - 0.03) - hh) / 2 / BH;
return [x0, y0, x0 + w / BW, y0 + hh / BH];
}
const CUT = 0.45;
function cutRect(h, f) {
if (h.shape !== 'L') return null;
const w = f[2] - f[0], hh = f[3] - f[1];
return h.flip ? [f[0], f[1], f[0] + w * CUT, f[1] + hh * CUT] : [f[2] - w * CUT, f[1], f[2], f[1] + hh * CUT];
}
function centreOf(h, f) {
const cx = (f[0] + f[2]) / 2, cy = (f[1] + f[3]) / 2, c = cutRect(h, f);
if (!c) return [cx, cy];
const A = (f[2] - f[0]) * BW * (f[3] - f[1]) * BH, a = (c[2] - c[0]) * BW * (c[3] - c[1]) * BH;
const ccx = (c[0] + c[2]) / 2, ccy = (c[1] + c[3]) / 2;
return [(cx * A - ccx * a) / (A - a), (cy * A - ccy * a) / (A - a)];
}
function inside(h, f, x, y) {
if (x < f[0] || x > f[2] || y < f[1] || y > f[3]) return false;
const c = cutRect(h, f); if (c && x > c[0] && x < c[2] && y > c[1] && y < c[3]) return false;
return true;
}
const up = () => norm(H.facing + 180);
function bearingAt(x, y, f) { const [cx, cy] = centreOf(H, f); const dx = (x - cx) * BW, dy = (y - cy) * BH; return norm(up() + Math.atan2(dx, -dy) / R); }
function placeInfo(r) {
const f = frameFor(H);
if (!inside(H, f, r.x, r.y)) return {v: 'out', z: null};
const [cx, cy] = centreOf(H, f), w = f[2] - f[0], hh = f[3] - f[1];
if (Math.abs(r.x - cx) < w / 6 && Math.abs(r.y - cy) < hh / 6) return {v: rate(r.type, 'C'), z: 'C'};
const b = bearingAt(r.x, r.y, f), z = zoneOf(b);
const off = norm(b + 11.25) % 22.5;
let near = null;
if (off < 3.5) near = Z16[(Z16.indexOf(z) + 15) % 16]; else if (off > 19) near = Z16[(Z16.indexOf(z) + 1) % 16];
const res = {v: rate(r.type, z), z, b};
if (near) { res.near = near; res.nearV = rate(r.type, near); }
return res;
}
function doorInfo() {
const c = Math.round(H.facing / 90) % 4;
const w = (c + 3) % 4;
const s = 1 - H.door;
const cell = Math.min(8, Math.floor(s * 9)), idx = (w * 8 + cell) % 32;
const v = doorV(idx);
let hint = '';
if (v !== 'best') {
let bestCell = null;
for (let k = 0; k <= 8; k++) if (doorV((w * 8 + k) % 32) === 'best' && (bestCell === null || Math.abs(k - cell) < Math.abs(bestCell - cell))) bestCell = k;
if (bestCell !== null) hint = bestCell > cell ? 'left' : 'right';
}
const skew = Math.abs(diff(H.facing, c * 90)) > 20;
return {v, hint, skew, w, cell};
}
const fullLabel = r => { const same = H.rooms.filter(o => o.type === r.type); return rn(r.type) + (same.length > 1 ? ' ' + (same.indexOf(r) + 1) : ''); };
function measure() {}
function planBox() {
const iw = H.planW || 1, ih = H.planH || 1, aw = BW * 0.94, ah = BH * 0.94;
const s = Math.min(aw / iw, ah / ih), w = iw * s / BW, h = ih * s / BH;
return [(1 - w) / 2, (1 - h) / 2, (1 + w) / 2, (1 + h) / 2];
}
function results() {
measure();
const items = H.rooms.map(r => { const pi = placeInfo(r); return {r, ...pi, name: fullLabel(r)}; });
const di = doorInfo();
return {items, di};
}
function lineFor(it) { return LANG === 'bn' ? lineForBn(it) : lineForEn(it); }
function lineForBn(it) {
if (it.v === 'out') return {t: `${it.name} বাড়ির নকশার বাইরে আছে`, w: 'দেখাতে হলে আগের ধাপে গিয়ে এটিকে বাড়ির ভিতরে আনুন।'};
const at = znAt(it.z), t = `${it.name} ${at}`;
const best = `সেরা জায়গা: ${prefText(it.r.type)}।`;
const why = it.z === 'C' && it.v === 'avoid' ? CENTRE_WHYB : (WHYB[it.r.type] || `বাস্তু মতে এর জন্য ${prefText(it.r.type)} দিক ভালো।`);
const near = it.near && it.nearV !== it.v ? ` এটি ${ZNB[it.near]} দিকের খুব কাছে, তাই প্ল্যানে একবার মিলিয়ে নেওয়া ভালো।` : '';
if (it.v === 'best') return {t, w: `${best} ${why}${near}`};
if (isSerious(it)) return {t, w: `${best} এখানে থাকা বাস্তু মতে সবচেয়ে গুরুতর দোষগুলির একটি, তাই সরাতেই হবে।${near}`};
if (it.v === 'avoid') return {t, w: `${best} এখানে না রাখাই ভালো।${it.z === 'C' ? ' ' + CENTRE_WHYB : ''}${near}`};
if (it.v === 'ok') return {t, w: `${best} এই জায়গাও ভালো, তবে প্রথম পছন্দ নয়।${near}`};
return {t, w: `${best} এই জায়গা নিয়ে বাস্তু মতে বিভিন্ন মত রয়েছে।${near}`};
}
function lineForEn(it) {
if (it.v === 'out') return {t: `${it.name} is outside the outline`, w: 'Go back and move it inside the home to check it.'};
const where = it.z === 'C' ? 'the centre' : 'the ' + ZN[it.z], t = `${it.name} in ${where}`;
const best = `Best place: ${prefText(it.r.type)}.`;
const why = it.z === 'C' && it.v === 'avoid' ? CENTRE_WHY : (WHY[it.r.type] || `Tradition prefers the ${prefText(it.r.type)} for this.`);
const near = it.near && it.nearV !== it.v ? ` It sits close to the ${ZN[it.near]}, so check it on the plan.` : '';
if (it.v === 'best') return {t, w: `${best} ${why}${near}`};
if (isSerious(it)) return {t, w: `${best} Here it is one of the most serious Vastu faults and must be moved.${near}`};
if (it.v === 'avoid') return {t, w: `${best} Usually avoided here.${it.z === 'C' ? ' ' + CENTRE_WHY : ''}${near}`};
if (it.v === 'ok') return {t, w: `${best} Also good here, though not the first choice.${near}`};
return {t, w: `${best} Guidance is mixed for this place.${near}`};
}
function doorWhyOf(di) {
const bE = di.v === 'best' ? 'this part of the wall' : di.hint ? `further ${di.hint} on the same wall` : 'another part of the same wall';
const bB = di.v === 'best' ? 'দেওয়ালের এই অংশ' : di.hint === 'left' ? 'একই দেওয়ালে আরও বাঁদিকে' : di.hint === 'right' ? 'একই দেওয়ালে আরও ডানদিকে' : 'একই দেওয়ালের অন্য অংশ';
const rest = di.v === 'best' ? ['Tradition favours it for the main door.', 'বাস্তু মতে সদর দরজার জন্য এটি ভালো।']
: di.v === 'avoid' ? ['Usually avoided for the main door.', 'দেওয়ালের এই অংশে সদর দরজা না রাখাই ভালো।']
: di.v === 'ok' ? ['This part is also fine for the main door, though not the first choice.', 'সদর দরজার জন্য এই অংশও চলনসই, তবে প্রথম পছন্দ নয়।']
: ['Traditional guidance is mixed for this part of the wall.', 'দেওয়ালের এই অংশ নিয়ে বাস্তু মতে বিভিন্ন মত রয়েছে।'];
return tr(`Best place: ${bE}. ${rest[0]}`, `সেরা জায়গা: ${bB}। ${rest[1]}`);
}
const SITE = 'revroomstudio.online';
const BRAND = 'RevRoom.Studio';
const ymd = t => new Date(t || Date.now()).toISOString().slice(2, 10).replace(/-/g, '');
const tag4 = s => String(s).replace(/[^a-z0-9]/gi, '').slice(-4).toUpperCase().padStart(4, 'X');
const langTag = () => LANG === 'bn' ? 'BN' : 'EN';
const repNo = h => `RR-${h.planPaid ? 'P' : 'Q'}-${ymd(h.unlocked || h.created)}-${tag4(h.id)}-${langTag()}`;
const cmpNo = homes => {
const ids = homes.map(h => String(h.id)).sort().join('|'); let a = 0; for (const ch of ids) a = (a * 31 + ch.charCodeAt(0)) >>> 0;
let s = ''; for (let i = 0; i < 4; i++) { s += 'ABCDEFGHJKLMNPQRSTUVWXYZ'[a % 24]; a = Math.floor(a / 24); }
const last = homes.map(h => h.unlocked || 0).filter(Boolean).sort().pop();
return `RR-C-${ymd(last)}-${s}-${langTag()}`;
};
const repDate = t => asciiDigits(new Date(t || Date.now()).toLocaleDateString(LANG === 'bn' ? 'bn-IN' : 'en-IN', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata'}));
const KIND_REP = {build: ['Planning to build', 'নির্মাণের পরিকল্পনা রয়েছে'], buy: ['Planning to buy', 'কেনার পরিকল্পনা রয়েছে'], live: ['Living there now', 'বর্তমানে সেখানে বসবাস করছেন']};
const STAGE_REP = {planning: ['At the planning stage', 'পরিকল্পনার পর্যায়ে'], building: ['Under construction', 'নির্মাণের কাজ চলছে'], built: ['Built', 'নির্মিত']};
const kindRep = k => KIND_REP[k] ? tr(...KIND_REP[k]) : '';
const stageRep = k => STAGE_REP[k] ? tr(...STAGE_REP[k]) : '';
const byYou = h => h.method === 'hand' ? tr('selected by you', 'নিজে নির্বাচন করা') : tr("read twice by your phone's compass", 'ফোনের কম্পাসে দু\'বার মাপা');
const ABOUT_P = () => [
tr('This report is based on the home plan and details you gave: where you placed the rooms, and the front-door direction your phone read or you selected.', 'এই রিপোর্টটি আপনার দেওয়া বাড়ির পরিকল্পনা ও তথ্যের ভিত্তিতে তৈরি করা হয়েছে: আপনি ঘরগুলি যেখানে বসিয়েছেন, এবং ফোনের কম্পাসে মাপা বা আপনার নির্বাচন করা সদর দরজার দিক।'),
tr('It is a general Vastu review. It is not a certificate of structural safety, construction quality or compliance with building rules.', 'এটি বাস্তু-সংক্রান্ত একটি সাধারণ পর্যালোচনা। বাড়ির কাঠামোগত নিরাপত্তা, নির্মাণের গুণমান বা সরকারি নির্মাণবিধি মেনে চলার কোনও সার্টিফিকেট নয়।'),
tr('Vastu methods and expert opinions can differ. Please talk to an architect or a qualified professional before making any big change.', 'বাস্তু নিয়ে বিভিন্ন পদ্ধতি ও বিশেষজ্ঞের মতামত আলাদা হতে পারে। বড় ধরনের পরিবর্তন করার আগে একজন স্থপতি বা সংশ্লিষ্ট পেশাদারের সঙ্গে আলোচনা করুন।'),
tr('How the score works: each place gets points by its rating (Best 100, Good 80, Doubtful 50, Avoid 20), and the score is the average, out of 100. The score after the changes counts a Doubtful room with a suggestion, and the front door, one step better; a room rated Avoid counts the same until it is moved. It is an estimate.', 'স্কোর কীভাবে হিসাব হয়: প্রতিটি জায়গা তার মূল্যায়ন অনুযায়ী নম্বর পায় (সেরা 100, ভালো 80, সংশোধন প্রয়োজন 50, এড়িয়ে চলুন 20), আর স্কোর হল এগুলির গড়, ১০০-এর মধ্যে। পরিবর্তনের পরের স্কোরে পরামর্শ থাকা "সংশোধন প্রয়োজন" ঘর ও সদর দরজাকে এক ধাপ ভালো ধরা হয়েছে; "এড়িয়ে চলুন" ঘর না সরানো পর্যন্ত একই থাকে। এটি আনুমানিক।'),
tr('Vastu is a traditional practice. The suggestions here are traditional Vastu guidance, not proven remedies, and the report does not predict anything about your life.', 'বাস্তু একটি প্রাচীন রীতি। এখানকার পরামর্শগুলি প্রচলিত বাস্তু নির্দেশনা, প্রমাণিত প্রতিকার নয়। এই রিপোর্ট ভবিষ্যতে কী হবে তা বলে না।')
];
const SVC = {
plan: () => ({img: 'plan', t: tr('Vastu Plan Check', 'বিস্তারিত বাস্তু পরিকল্পনা পরীক্ষা'), d: tr('Upload your plan (photo or PDF). The rooms you place are marked on the 16 directions and checked in more detail.', 'আপনার বাড়ির পরিকল্পনাটি (ছবি বা PDF) আপলোড করুন। আপনার বসানো ঘরগুলি ১৬টি দিক অনুযায়ী চিহ্নিত করে আরও বিস্তারিতভাবে পরীক্ষা করা হবে।'), price: PRICE.plan, from: false}),
fix: () => ({img: 'cad', t: tr('Vastu correction advice', 'বাস্তু অনুযায়ী পরিবর্তনের পরামর্শ'), d: tr('Detailed advice on where and what can be changed in your current plan. Materials for the changes are charged separately.', 'আপনার বাড়ির বর্তমান পরিকল্পনায় কোথায় এবং কী ধরনের পরিবর্তন করা যেতে পারে, সে বিষয়ে বিস্তারিত পরামর্শ দেওয়া হবে। প্রয়োজনীয় পরিবর্তনের সামগ্রীর খরচ আলাদা।'), price: '₹1,999', from: true}),
newplan: () => ({img: 'house', t: tr('A new Vastu-based home plan', 'নতুন বাস্তুসম্মত বাড়ির পরিকল্পনা'), d: tr('Before construction starts, RevRoom designs a fresh plan for your home that follows Vastu.', 'বাড়ির নির্মাণকাজ শুরু করার আগে বাস্তু অনুযায়ী নতুনভাবে বাড়ির পরিকল্পনা তৈরি করে দেওয়া হবে।'), price: '₹2,999', from: true})
};
const NEXT_SVC = () => [SVC.fix(), SVC.newplan()];
const UPGRADE = SVC.plan;
const noUpsell = m => { const t = asciiDigits(JSON.stringify(m.secs)), bad = [];
if (/499/.test(t)) bad.push('compare report mentions ₹499');
if (t.includes(UPGRADE().t) || /Plan Check|পরিকল্পনা পরীক্ষা/.test(t)) bad.push('compare report offers the Vastu Plan Check');
if (/upgrade|আপগ্রেড/i.test(t)) bad.push('compare report asks to upgrade');
return bad; };
const CONTACT_LINE = () => tr('To book a service, visit revroomstudio.online or contact us on WhatsApp.', 'বিস্তারিত জানতে ও পরিষেবা নিতে revroomstudio.online ওয়েবসাইটের মাধ্যমে WhatsApp-এ যোগাযোগ করুন।');
const FOOT = () => `${BRAND}  |  ${SITE}`;
const COSTS = () => [
{k: 'free', badge: tr('NO COST', 'খরচ নেই'), t: tr('No Extra Spending Required', 'কোনও অতিরিক্ত খরচ নেই'), d: tr('Simply rearrange your existing furniture or items. Nothing new to buy.', 'বাড়িতে থাকা আসবাবপত্র বা জিনিসপত্রের অবস্থান পরিবর্তন করলেই হবে। নতুন কিছু কেনার প্রয়োজন নেই।'), ex: tr('For example: moving the bed, the stove or the altar.', 'যেমন: খাট, গ্যাসের উনুন বা ঠাকুরের আসন সরানো।')},
{k: 'low', badge: tr('UP TO ₹500', '₹500 পর্যন্ত'), t: tr('Likely Cost: Up to ₹500', 'সম্ভাব্য খরচ: ₹500 পর্যন্ত'), d: tr('This change can most likely be made within ₹500.', 'সাধারণত ₹500-এর মধ্যেই এই পরিবর্তন করা সম্ভব।'), ex: tr('For example: a light, a copper vessel or small accessories.', 'যেমন: একটি আলো, তামার পাত্র বা ছোট জিনিসপত্র।')},
{k: 'lm', badge: '₹500–1,000', t: tr('Likely Cost: ₹500–₹1,000', 'সম্ভাব্য খরচ: ₹500–₹1,000'), d: tr('Simple changes within this budget.', 'সাধারণত এই বাজেটের মধ্যেই এই পরিবর্তন করা সম্ভব।'), ex: tr('For example: a mirror, curtains or a small shelf.', 'যেমন: আয়না, পর্দা বা ছোট তাক।')},
{k: 'mid', badge: '₹1,000–5,000', t: tr('Likely Cost: ₹1,000–₹5,000', 'সম্ভাব্য খরচ: ₹1,000–₹5,000'), d: tr('This change can most likely be made within this budget.', 'সাধারণত এই বাজেটের মধ্যেই এই পরিবর্তন করা সম্ভব।'), ex: tr('For example: repainting a room, a marble slab or simple fittings.', 'যেমন: ঘর রং করা, মার্বেলের স্ল্যাব বা সাধারণ ফিটিং।')},
{k: 'custom', badge: tr('CUSTOM QUOTE', 'আলাদা কোটেশন'), t: tr('Custom Quotation Required', 'প্রয়োজন অনুযায়ী আলাদা কোটেশন'), d: tr('Bigger changes, priced after seeing the site.', 'বড় পরিবর্তন, জায়গা দেখে খরচ জানানো হবে।'), ex: tr('For example: moving a door, a toilet or the kitchen.', 'যেমন: দরজা, টয়লেট বা রান্নাঘর সরানো।')}
];
const COST_NOTE = () => tr('All costs are estimates. They vary with your location, materials, labour and the amount of work.', 'খরচগুলি আনুমানিক। স্থান, উপকরণ, কাজের পরিমাণ ও শ্রমিকের খরচ অনুযায়ী প্রকৃত মূল্য পরিবর্তিত হতে পারে।');
const isColourTip = f => /^Repaint/.test(f[1]);
const shortWhy = (it) => { const w = lineFor(it).w; return w.replace(/\s+/g, ' ').trim(); };
function colourRows(h) {
const keep = H; H = h;
try {
const types = new Set(results().items.filter(i => i.v !== 'out').map(i => FX_KEY(i.r.type)));
const rows = [];
[['Toilet', 'wc', tr('Toilet', 'টয়লেট')], ['Pooja room', 'lotus', tr('Pooja room', 'ঠাকুরঘর')], ['bed', 'bed', tr('Bedrooms', 'বেডরুম')], ['Living room', 'sofa', tr('Living room', 'বসার ঘর')]].forEach(([k, ic, nm]) => {
if (!types.has(k)) return; const f = (FX[k] || []).find(isColourTip); if (f) rows.push({ic, name: nm, t: tr(f[1], f[2])});
});
return rows;
} finally { H = keep; }
}
function costGroups(h, lean) {
const keep = H; H = h;
try {
const {items, di} = results(), at = it => it.z === 'C' ? tr('centre', 'মাঝখান') : zn(it.z);
const by = {free: new Map(), low: new Map(), mid: new Map(), custom: new Map()};
const add = (f, room) => { const m = by[f[0]], e = m.get(f[1]) || {t: tr(f[1], f[2]), why: tr(f[3], f[4]), rooms: []}; if (!e.rooms.includes(room)) e.rooms.push(room); m.set(f[1], e); };
if (di.v === 'avoid' || di.v === 'none') doorFixes(di).forEach(f => add(f, tr('Front door', 'সদর দরজা')));
items.filter(i => i.v === 'avoid' || i.v === 'none').forEach(i => fixesFor(i, items).filter(f => !isColourTip(f)).forEach(f => add(f, `${i.name} (${at(i)})`)));
const names = {Toilet: tr('Toilet', 'টয়লেট'), 'Pooja room': tr('Pooja room', 'ঠাকুরঘর'), bed: tr('Bedrooms', 'বেডরুম'), 'Living room': tr('Living room', 'বসার ঘর')};
const types = new Set(items.filter(i => i.v !== 'out').map(i => FX_KEY(i.r.type)));
if (!lean) Object.keys(names).forEach(k => { if (!types.has(k)) return; const f = (FX[k] || []).find(isColourTip); if (f) add(f, names[k]); });
if (di.v === 'avoid' || di.v === 'none') { const e = {t: doorMoveLine(di, false), why: tr('Most front doors cannot be moved; the small changes above still lift it one step.', 'বেশিরভাগ সদর দরজা সরানো যায় না; উপরের ছোট পরিবর্তনেও এক ধাপ উন্নতি হয়।'), rooms: [tr('Front door', 'সদর দরজা')]}; by.custom.set('door-move', e); }
const moves = items.filter(i => i.v === 'avoid' && !isSerious(i)).map(i => `${i.name} (${at(i)})`);
moves.forEach(n => add(['custom', 'Moving it to a better zone needs building work, priced after seeing the site.', 'ভালো দিকে সরাতে নির্মাণকাজ লাগবে, জায়গা দেখে খরচ জানানো হবে।', 'Rated Avoid: the small changes above help a little, but the rating stays Avoid until the room is moved.', '"এড়িয়ে চলুন" মূল্যায়ন: উপরের ছোট পরিবর্তনে কিছুটা উপকার হয়, কিন্তু ঘর না সরানো পর্যন্ত মূল্যায়ন "এড়িয়ে চলুন"-ই থাকে।'], n));
return COSTS().filter(c => by[c.k] && by[c.k].size).map(c => ({k: c.k, badge: c.badge, t: c.t, lines: [...by[c.k].values()]}));
} finally { H = keep; }
}
const ZONE_NOTE = () => tr('Zone means one of the 16 directions of your home, seen from its centre, like the 16 points on a compass. For example, "North-east" is the corner between North and East.', 'দিক বলতে বাড়ির মাঝখান থেকে দেখা ১৬টি দিকের একটি, কম্পাসের ১৬টি দিকের মতো। যেমন, "উত্তর-পূর্ব" হল উত্তর ও পূর্বের মাঝের কোণ।');
function topDo(h) {
const keep = H; H = h;
try {
const {items, di} = results(), si = scoreInfo(h), at = it => it.z === 'C' ? tr('centre', 'মাঝখান') : zn(it.z);
const parts = [];
if (di.v === 'avoid' || di.v === 'none') parts.push({name: tr('Front door', 'সদর দরজা'), room: tr('Front door', 'সদর দরজা'), fx: doorFixes(di), more: doorMoveLine(di, true)});
items.filter(i => i.v === 'avoid' || i.v === 'none').forEach(i => parts.push({name: i.name, ser: isSerious(i), room: `${i.name} (${at(i)})`, fx: fixesFor(i, items).filter(f => !isColourTip(f))}));
const short = t => { const m = t.match(/^.+?[.।](\s|$)/); return (m ? m[0] : t).trim(); };
return parts.filter(p => p.fx.length).sort((a, b) => (b.ser ? 1 : 0) - (a.ser ? 1 : 0) || (si.offBy[b.name] || 0) - (si.offBy[a.name] || 0)).slice(0, 3)
.map(p => ({room: p.room, tip: short(tr(p.fx[0][1], p.fx[0][2])), tier: p.fx[0][0], ...(p.more ? {more: p.more} : {})}));
} finally { H = keep; }
}
function homeParts(h) {
const {items, di} = results();
const placed = items.filter(i => i.v !== 'out'), out = items.filter(i => i.v === 'out');
const where = it => it.z === 'C' ? tr('Centre', 'মাঝখান') : zn(it.z);
const si = scoreInfo(h), door = tr('Front door', 'সদর দরজা');
const lookNames = [...(di.v === 'avoid' || di.v === 'none' ? [door] : []), ...placed.filter(i => i.v === 'avoid' || i.v === 'none').map(i => `${i.name} (${where(i)})`)];
const goodNames = [...(di.v === 'best' || di.v === 'ok' ? [door] : []), ...placed.filter(i => i.v === 'best' || i.v === 'ok').map(i => `${i.name} (${where(i)})`)];
const kv = [
[tr('Home', 'বাড়ি'), h.name || tr('Not named', 'নাম দেওয়া হয়নি')],
[tr('Status', 'বর্তমান অবস্থা'), kindRep(h.kind)],
...(h.stage ? [[tr('Stage of the house', 'নির্মাণের অবস্থা'), stageRep(h.stage)]] : []),
[tr('Front door faces', 'সদর দরজার দিক'), `${dirName(h.facing)} (${h.facing}°), ${byYou(h)}`],
[tr('Front door position', 'সদর দরজার অবস্থান'), vt(di.v), di.v],
...(h.dim ? [[tr('Size', 'মাপ'), `${ftIn(h.dim.w)} × ${ftIn(h.dim.d)}` + tr(' (front wall × side wall)', ' (সামনের দেওয়াল × পাশের দেওয়াল)')]] : []),
[tr('Rooms checked', 'যে ঘরগুলি দেখা হয়েছে'), tr(String(placed.length), placed.length + 'টি')]
];
const doorWhy = doorWhyOf(di);
const pOff = () => '';
const rows = [{c: [door, doorPlace(di), vt(di.v) + pOff(door), doorWhy], v: di.v},
...placed.map(it => ({c: [it.name, where(it), vt(it.v) + pOff(it.name), shortWhy(it)], v: it.v}))];
const fixes = costGroups(h, true).map(g => ({k: g.k, h: g.t, sub: (COSTS().find(c => c.k === g.k) || {}).d, lines: g.lines}));
const dAfter = stepAfter({v: di.v, door: true, fx: doorFixes(di)});
const moveRoom = i => isSerious(i) ? tr(`Must be moved to the ${prefText(i.r.type)}.`, `${prefText(i.r.type)} দিকে সরাতেই হবে।`)
: tr(`Better after moving to the ${prefText(i.r.type)}.`, `${prefText(i.r.type)} দিকে সরালে ভালো হবে।`);
const steps = [...(di.v === 'avoid' || di.v === 'none' ? [{door: true, c: [doorLabel(di), vt(di.v), ptsText(si.gain[0], dAfter !== di.v)],
sub: (dAfter !== di.v ? tr('With the small changes in this report. ', 'এই রিপোর্টের ছোট পরিবর্তনে। ') : '') + doorMoveLine(di, false), v: di.v, v2: dAfter, pts: si.gain[0], k2: si.gain[0] > 0 ? 'ok' : 'avoid'}] : []),
...placed.map((i, k) => [i, si.gain[k + 1]]).filter(([i]) => i.v === 'avoid' || i.v === 'none').map(([i, g]) => { const a = stepAfter({v: i.v, ser: isSerious(i), fx: fixesFor(i, items)});
return {c: [`${i.name} (${where(i)})`, vt(i.v), ptsText(g, a !== i.v)], sub: a !== i.v ? tr('With the small changes in this report.', 'এই রিপোর্টের ছোট পরিবর্তনে।') : moveRoom(i), v: i.v, v2: a, pts: g, k2: g > 0 ? 'ok' : 'avoid'}; })];
const out2 = {di, placed, out, si, kv, rows, goodNames, lookNames, fixes, todo: topDo(h), counts: summaryOf(h), colours: colourRows(h), steps};
out2.audit = auditParts(h, items, di, out2);
return out2;
}
function auditParts(h, items, di, p) {
const bad = [], where = it => it.z === 'C' ? tr('Centre', 'মাঝখান') : zn(it.z), at = it => it.z === 'C' ? tr('centre', 'মাঝখান') : zn(it.z);
const placed = items.filter(i => i.v !== 'out'), door = tr('Front door', 'সদর দরজা');
Object.entries(SERIOUS).forEach(([t, zs]) => zs.split(' ').forEach(z => { if (!ROOMS[t] || ROOMS[t].at[z] !== 'avoid') bad.push(`table: ${t} ${z} is a serious fault but not rated Avoid`); }));
Object.entries(DANGER).forEach(([t, zs]) => zs.split(' ').forEach(z => { if (!(SERIOUS[t] || '').split(' ').includes(z)) bad.push(`table: ${t} ${z} is a danger zone but not a must-move fault`); }));
Object.entries(WORST).forEach(([t, zs]) => zs.split(' ').forEach(z => { if (!ROOMS[t] || ROOMS[t].at[z] !== 'avoid') bad.push(`table: ${t} ${z} is Worst on Chart 3 but not rated Avoid`); }));
const DOOR_SRC = {E: ['A','A','B','B','A','A','A','A'], S: ['A','A','B','B','A','A','A','A'], W: ['A','A','B','B','A','A','A','A'], N: ['A','A','B','B','B','A','A','G']};
['E','S','W','N'].forEach((side, k) => DOOR_SRC[side].forEach((r, j) => { if (doorV(k * 8 + j) !== ({B: 'best', G: 'ok', A: 'avoid'})[r]) bad.push(`table: front door ${side}${j + 1} does not match the checked door list`); }));
const c = Math.round(h.facing / 90) % 4, w = (c + 3) % 4, cell = Math.min(8, Math.floor((1 - h.door) * 9)), dv = doorV((w * 8 + cell) % 32);
if (di.v !== dv) bad.push(`front door: rated ${di.v}, rule says ${dv}`);
if (!p.rows[0] || p.rows[0].v !== dv || p.rows[0].c[2] !== vt(dv)) bad.push('front door: printed rating does not match');
if (p.rows[0] && !p.rows[0].c[3].startsWith(tr('Best place: ', 'সেরা জায়গা: '))) bad.push('front door: reason does not open with the best place');
placed.forEach((it, i) => {
const want = (ROOMS[it.r.type] && ROOMS[it.r.type].at[it.z]) || 'none', row = p.rows[i + 1];
if (it.v !== want) bad.push(`${it.r.type} ${it.z}: rated ${it.v}, table says ${want}`);
if (!row || row.v !== want || row.c[2] !== vt(want) || row.c[1] !== where(it)) bad.push(`${it.r.type} ${it.z}: printed row does not match the table`);
const ser = !!SERIOUS[it.r.type] && SERIOUS[it.r.type].split(' ').includes(it.z);
if (ser !== isSerious(it)) bad.push(`${it.r.type} ${it.z}: serious fault not flagged`);
if (ser && row && !row.c[3].includes(tr('one of the most serious', 'সবচেয়ে গুরুতর দোষগুলির একটি'))) bad.push(`${it.r.type} ${it.z}: serious fault reason missing`);
if (row && !row.c[3].startsWith(tr('Best place: ', 'সেরা জায়গা: ') + prefText(it.r.type))) bad.push(`${it.r.type} ${it.z}: reason does not open with the best place`);
const nm = `${it.name} (${where(it)})`;
if ((want === 'best' || want === 'ok') && p.lookNames.includes(nm)) bad.push(`${nm}: listed as needing a fix`);
if ((want === 'avoid' || want === 'none') && p.goodNames.includes(nm)) bad.push(`${nm}: listed as fine`);
});
const tipsOf = new Map(), lab = it => `${it.name} (${at(it)})`, move = tr('Moving it to a better zone needs building work, priced after seeing the site.', 'ভালো দিকে সরাতে নির্মাণকাজ লাগবে, জায়গা দেখে খরচ জানানো হবে।');
if (di.v === 'avoid' || di.v === 'none') tipsOf.set(door, {v: di.v, t: [...doorFixes(di).map(f => tr(f[1], f[2])), doorMoveLine(di, false)]});
placed.filter(i => i.v === 'avoid' || i.v === 'none').forEach(i => tipsOf.set(lab(i), {v: i.v, it: i, t: [...fixesFor(i, items).map(f => tr(f[1], f[2])), ...(i.v === 'avoid' && !isSerious(i) ? [move] : [])]}));
(p.fixes || []).forEach(g => g.lines.forEach(l => l.rooms.forEach(r => { const e = tipsOf.get(r); if (!e) bad.push(`cost group: "${r}" has a tip but needs no fix`); else if (!e.t.includes(l.t)) bad.push(`cost group: tip for "${r}" is not one of its own`); })));
const short = t => { const m = t.match(/^.+?[.।](\s|$)/); return (m ? m[0] : t).trim(); };
(p.todo || []).forEach(d => { const e = tipsOf.get(d.room); if (!e) { bad.push(`top things: "${d.room}" needs no fix`); return; }
if (!e.t.map(short).includes(d.tip)) bad.push(`top things: tip for "${d.room}" is not one of its own`);
if (e.it && isSerious(e.it) && d.tier !== 'custom') bad.push(`top things: "${d.room}" is a serious fault but shows a small fix`); });
const serN = placed.filter(isSerious).length;
if (serN && (p.todo || []).length && !(p.todo || []).slice(0, Math.min(serN, 3)).every(d => { const e = tipsOf.get(d.room); return e && e.it && isSerious(e.it); })) bad.push('top things: a serious fault is not listed first');
const dAfter = (di.v === 'avoid' || di.v === 'none') && doorFixes(di).length ? STEP_UP[di.v] : di.v;
const needs = (di.v === 'avoid' || di.v === 'none' ? 1 : 0) + placed.filter(i => i.v === 'avoid' || i.v === 'none').length;
if ((p.steps || []).length !== needs) bad.push(`score steps: ${(p.steps || []).length} rows, but ${needs} places need fixing`);
(p.steps || []).forEach(st => {
if (st.door) {
if (st.c[0] !== doorLabel(di) || !st.c[0].includes(tr(' wall', ' দেওয়াল')) && di.cell !== 8) bad.push('score steps: front door does not show its wall and part');
if (st.v !== di.v || st.v2 !== dAfter) bad.push(`score steps: front door shown ${st.v} -> ${st.v2}, rule says ${di.v} -> ${dAfter}`);
if (!(st.sub || '').includes(doorMoveLine(di, false))) bad.push('score steps: front door does not name its best position');
return;
}
const it = placed.find(i => `${i.name} (${where(i)})` === st.c[0]);
if (!it) { bad.push(`score steps: "${st.c[0]}" is not a room in this home`); return; }
const up = it.v === 'none' && fixesFor(it, items).length && !isSerious(it) ? 'ok' : it.v;
if (st.v !== it.v || st.v2 !== up) bad.push(`score steps: "${st.c[0]}" shown ${st.v} -> ${st.v2}, rule says ${it.v} -> ${up}`);
if (it.v === 'avoid' && st.v2 !== 'avoid') bad.push(`score steps: "${st.c[0]}" is rated Avoid but is shown improving without moving`);
if (st.v2 === it.v && !(st.sub || '').includes(prefText(it.r.type))) bad.push(`score steps: "${st.c[0]}" does not name the place to move it to`);
});
const P = [{v: di.v, w: 2, up: dAfter}, ...placed.map(i => ({v: i.v, w: isSerious(i) ? 2 : 1, up: i.v === 'none' && fixesFor(i, items).length && !isSerious(i) ? 'ok' : i.v}))];
const PW = P.reduce((a, x) => a + x.w, 0), sc = k => Math.round(P.reduce((a, x) => a + SC_PTS[x[k]] * x.w, 0) / PW);
if (p.si && (p.si.n !== sc('v') || p.si.after !== sc('up'))) bad.push(`score: printed ${p.si.n} -> ${p.si.after}, rule says ${sc('v')} -> ${sc('up')}`);
const exact = P.map(x => (SC_PTS[x.up] - SC_PTS[x.v]) * x.w / PW), stepIdx = st => st.door ? 0 : 1 + placed.findIndex(i => `${i.name} (${where(i)})` === st.c[0]);
let ptsSum = 0;
(p.steps || []).forEach(st => { const k = stepIdx(st), g = st.pts; ptsSum += g || 0;
if (!Number.isInteger(g) || g < 0 || k < 0 || Math.abs(g - exact[k]) >= 1) bad.push(`score steps: "${st.c[0]}" adds ${g} points, the rule gives about ${k < 0 ? '?' : exact[k].toFixed(1)}`);
if (st.v2 === st.v && g !== 0) bad.push(`score steps: "${st.c[0]}" does not improve but adds ${g} points`);
if (st.c[2] !== ptsText(g, st.v2 !== st.v)) bad.push(`score steps: "${st.c[0]}" prints the wrong number of points`); });
const unlisted = P.reduce((a, x, k) => a + (k === 0 ? (p.steps || []).some(st => st.door) ? 0 : exact[0] : (p.steps || []).some(st => stepIdx(st) === k) ? 0 : exact[k]), 0);
if (unlisted > 0) bad.push('score steps: a place that adds points is not listed');
if (p.si && (p.steps || []).length && ptsSum !== p.si.after - p.si.n) bad.push(`score steps: the points add up to ${ptsSum}, but the score rises by ${p.si.after - p.si.n}`);
(p.todo || []).forEach(d => { if (d.room === door && d.more !== doorMoveLine(di, true)) bad.push('top things: front door does not name its best position'); });
const n = v => placed.filter(i => i.v === v).length + (di.v === v);
['best', 'ok', 'none', 'avoid'].forEach(v => { if (p.counts[v] !== n(v)) bad.push(`counts: ${v} is ${p.counts[v]}, should be ${n(v)}`); });
return bad;
}
const TABLE_NOTE = () => tr('How to read this table: "Zone" is the direction of the room, seen from the centre of your home. "Rating" says how well that zone suits the room, from Best to Avoid. Door ', 'টেবিলটি কীভাবে পড়বেন: "দিক" মানে বাড়ির মাঝখান থেকে দেখলে ঘরটি কোন দিকে। "মূল্যায়ন" বলে দেয় সেই দিক ঘরটির জন্য কতটা ঠিক, "সেরা" থেকে "এড়িয়ে চলুন" পর্যন্ত। সদর দরজার ') + (LANG === 'bn' ? DOOR_PARTS_NOTE() : DOOR_PARTS_NOTE().charAt(0).toLowerCase() + DOOR_PARTS_NOTE().slice(1));
const AFTER_NOTE = () => tr('This is an estimate: each room rated Doubtful that has a suggestion, and the front door with its small changes, count one step better. Rooms rated Avoid count the same until they are moved. It is not a guarantee.', 'এটি আনুমানিক: "সংশোধন প্রয়োজন" মূল্যায়নের যে ঘরের জন্য পরামর্শ আছে, আর ছোট পরিবর্তনসহ সদর দরজা, এক ধাপ ভালো ধরে হিসাব করা হয়েছে। "এড়িয়ে চলুন" মূল্যায়নের ঘর না সরানো পর্যন্ত একই থাকে। এটি নিশ্চিত ফল নয়।');
const STEPS_LEAD = () => tr('The last column shows how many points each change adds to your score out of 100. Small changes help a Doubtful room or the front door; a room rated Avoid adds nothing until it is moved, and the line under it says where. Door ' + DOOR_PARTS_NOTE().charAt(0).toLowerCase() + DOOR_PARTS_NOTE().slice(1), 'শেষ কলামে দেখানো আছে প্রতিটি পরিবর্তনে ১০০-এর মধ্যে স্কোর কত নম্বর বাড়বে। ছোট পরিবর্তনে "সংশোধন প্রয়োজন" ঘর বা সদর দরজার উন্নতি হয়; "এড়িয়ে চলুন" ঘর না সরানো পর্যন্ত নম্বর বাড়ে না, নিচের লাইনে লেখা আছে কোথায় সরাতে হবে। সদর দরজার ' + DOOR_PARTS_NOTE());
const COLOUR_LEAD = () => tr('Wall colours that Vastu tradition suggests for the rooms in your home. This is traditional guidance, not a proven remedy: use it only if you are repainting anyway.', 'আপনার বাড়ির ঘরগুলির জন্য বাস্তু মতে যে দেওয়ালের রং ভালো। এটি প্রচলিত নির্দেশনা, প্রমাণিত প্রতিকার নয়: রং করার সময় হলে তবেই মেনে চলুন।');
const scoreSteps = (p, plan) => ({h: tr('How your score can improve', 'কীভাবে আপনার স্কোর বাড়তে পারে'), sub: !plan, lead: STEPS_LEAD(), table: {cols: [tr('Place', 'জায়গা'), tr('Rating now', 'এখনকার মূল্যায়ন'), tr('Points added after the changes', 'পরিবর্তনের পরে কত নম্বর বাড়বে')], cw: [0.34, 0.18, 0.48], pills: [1, 2], subCol: 2,
rows: [...p.steps, {total: true, c: [tr('Score out of 100', '১০০-এর মধ্যে স্কোর'), tr(`${p.si.n} now`, `এখন ${p.si.n}`), tr(`about ${p.si.after} after the changes`, `পরিবর্তনের পরে আনুমানিক ${p.si.after}`)]}]},
note: p.si.after > p.si.n ? tr(`Each number is how many points that change adds to your score out of 100; together they add up to the rise from ${p.si.n} to about ${p.si.after}. It is an estimate, not a guarantee.`, `প্রতিটি সংখ্যা বলে সেই পরিবর্তনে ১০০-এর মধ্যে স্কোর কত নম্বর বাড়বে; সব মিলিয়ে ${p.si.n} থেকে আনুমানিক ${p.si.after}। এটি আনুমানিক, নিশ্চিত ফল নয়।`)
: tr('The small changes in this report do not raise the score: the places here rated Avoid add points only when they are moved, which needs building work.', 'এই রিপোর্টের ছোট পরিবর্তনে স্কোর বাড়ে না: এখানে "এড়িয়ে চলুন" জায়গাগুলি শুধু সরালে তবেই নম্বর বাড়ে, তাতে নির্মাণকাজ লাগে।')});
const colourSec = (p, plan) => ({h: tr('Colours that suit each room', 'কোন ঘরে কোন রং ভালো'), sub: !plan, lead: COLOUR_LEAD(), list: p.colours.map(r => `${r.name}: ${r.t}`)});
const FIX_LEAD = () => tr('Every change for the places rated Doubtful or Avoid, grouped by how much it is likely to cost. "For" shows which room each change is for, and why tradition suggests it. These are traditional Vastu suggestions, not proven remedies.', '"সংশোধন প্রয়োজন" বা "এড়িয়ে চলুন" মূল্যায়নের জায়গাগুলির সব পরিবর্তন, সম্ভাব্য খরচ অনুযায়ী ভাগ করা। "যার জন্য" দেখায় পরিবর্তনটি কোন ঘরের জন্য এবং বাস্তু মতে কেন। এগুলি প্রচলিত বাস্তু পরামর্শ, প্রমাণিত প্রতিকার নয়।');
const TODO_LEAD = () => tr('The changes that help your score the most, starting with the place that lowers it the most. The label on the right shows the likely cost: roughly how much the change will cost you.', 'যে পরিবর্তনে স্কোর সবচেয়ে বেশি বাড়ে, যে জায়গা স্কোর সবচেয়ে বেশি কমায় সেখান থেকে শুরু। ডানদিকের লেবেলে সম্ভাব্য খরচ: এই পরিবর্তনে মোটামুটি কত খরচ হতে পারে।');
function plainWords(p, n) {
const v = scoreV(n), list = a => a.join(', ');
return [
tr(`Your home scores ${n} out of 100, where 100 is the best. On the colour bar above, that falls in the ${vt(v)} part.`, `আপনার বাড়ির স্কোর ১০০-এর মধ্যে ${n} (১০০ সবচেয়ে ভালো)। উপরের রঙিন দাগে এটি "${vt(v)}" অংশে পড়ে।`),
p.goodNames.length ? tr(`Fine as they are: ${list(p.goodNames)}.`, `যেমন আছে তেমনই ঠিক: ${list(p.goodNames)}।`) : tr('No place is rated Best or Good yet.', 'এখনও কোনও জায়গা "সেরা" বা "ভালো" মূল্যায়ন পায়নি।'),
p.lookNames.length ? tr(`Need fixing: ${list(p.lookNames)}.`, `সংশোধন করার মত: ${list(p.lookNames)}।`) : tr('Nothing needs fixing.', 'কিছুই সংশোধন করার দরকার নেই।'),
...(p.di.skew ? [tr('The home faces between two directions, so treat the door result as a guide.', 'বাড়িটি দুটি দিকের মাঝামাঝি মুখ করে আছে, তাই সদর দরজার মূল্যায়নটি আনুমানিক হিসেবে ধরুন।')] : [])
];
}
function reportModel(h) {
const keep = H; H = h;
try {
const plan = !!h.planPaid, p = homeParts(h), si = p.si;
const secs = [{h: tr('Your Vastu score', 'আপনার বাস্তু স্কোর'), score: {n: si.n, counts: p.counts, after: plan && si.after > si.n ? afterLine(si) : '', afterNote: AFTER_NOTE()}},
{h: tr('In plain words', 'সহজ কথায়'), p: plainWords(p, si.n)}];
if (p.todo.length) secs.push({h: tr('Top things to do first', 'প্রথমে যা করবেন'), lead: TODO_LEAD(), todo: p.todo});
secs.push({h: tr('Property', 'বাড়ির তথ্য'), kv: p.kv});
if (plan) secs.push({h: tr('Your plan with the 16 zones', '১৬টি দিক অনুযায়ী আপনার প্ল্যান'), lead: ZONE_NOTE(), fig: figModel(h),
small: h.planUpload ? [tr('RevRoom has a copy of your plan and will contact you on WhatsApp if anything needs checking.', 'RevRoom-এর কাছে আপনার প্ল্যানের একটি কপি আছে। কিছু দেখার থাকলে WhatsApp-এ আপনার সঙ্গে যোগাযোগ করা হবে।')] : undefined});
secs.push({h: tr('Room by room', 'ঘর অনুযায়ী মূল্যায়ন'), table: {cols: [tr('Room', 'ঘর'), tr('Zone', 'দিক'), tr('Rating', 'মূল্যায়ন'), tr('Reason', 'কারণ')], rows: p.rows}, note: TABLE_NOTE()});
if (plan && p.fixes.length) secs.push({h: tr('What you can change, by likely cost', 'কী কী বদলাতে পারেন, সম্ভাব্য খরচ অনুযায়ী'), lead: FIX_LEAD(), fixes: p.fixes, small: [COST_NOTE()]});
if (plan && p.steps.length) secs.push(scoreSteps(p, true));
if (plan && p.colours.length) secs.push(colourSec(p, true));
if (p.out.length) secs.push({h: tr('Not checked', 'যা দেখা হয়নি'), p: [p.out.map(i => i.name).join(', ') + tr(': placed outside the outline.', ': বাড়ির নকশার বাইরে বসানো হয়েছে।')]});
if (!plan) { const nFix = p.fixes.reduce((a, g) => a + g.lines.length, 0);
secs.push({h: tr('Want the full picture? Upgrade to the Vastu Plan Check', 'পুরো ছবি চান? বিস্তারিত বাস্তু পরিকল্পনা পরীক্ষায় আপগ্রেড করুন'), list: [
tr('Your own plan with the 16 zones drawn on it, and every room numbered.', 'আপনার নিজের প্ল্যানের উপর ১৬টি দিক আঁকা, প্রতিটি ঘর নম্বর দেওয়া।'),
nFix > p.todo.length ? tr(`All ${nFix} changes for your home, not just the top ${p.todo.length}, grouped by likely cost.`, `আপনার বাড়ির জন্য সব ${nFix}টি পরিবর্তন, শুধু প্রথম ${p.todo.length}টি নয়, সম্ভাব্য খরচ অনুযায়ী ভাগ করা।`) : tr('Every change for every room that needs one, grouped by likely cost.', 'যে ঘরে দরকার, তার সব পরিবর্তন, সম্ভাব্য খরচ অনুযায়ী ভাগ করা।'),
tr('How far your score can go up if you make the changes.', 'পরিবর্তন করলে আপনার স্কোর কত পর্যন্ত বাড়তে পারে।'),
tr('RevRoom keeps a copy of your plan and contacts you on WhatsApp if anything needs checking.', 'RevRoom আপনার প্ল্যানের একটি কপি রাখে এবং কিছু দেখার থাকলে WhatsApp-এ যোগাযোগ করে।')], svc: [UPGRADE()]}); }
secs.push({h: tr('What to do next', 'এরপর কী করবেন?'), svc: NEXT_SVC(), p: [CONTACT_LINE()]});
secs.push({h: tr('About this report', 'এই রিপোর্ট সম্পর্কে'), small: plan ? ABOUT_P() : [0, 1, 2].map(i => ABOUT_P()[i])});
return {title: plan ? tr('Vastu Plan Check Report', 'বাড়ির বাস্তু পরিকল্পনা বিশ্লেষণ রিপোর্ট') : tr('Quick Vastu Check Report', 'দ্রুত বাস্তু যাচাই রিপোর্ট'), no: repNo(h), date: repDate(h.unlocked), secs, foot: FOOT(), audit: p.audit};
} finally { H = keep; }
}
function compareModel(homes) {
const nm = h => h.name || tr('Unnamed home', 'নাম দেওয়া হয়নি');
const rows = homes.map(h => { const keep = H; H = h; try { const p = homeParts(h); return {h, p, c: p.counts, n: p.si.n, after: p.si.after, door: p.di.v}; } finally { H = keep; } });
const RANK = {best: 0, ok: 1, none: 2, avoid: 3};
const order = [...rows].sort((a, b) => b.n - a.n || a.c.avoid - b.c.avoid || RANK[a.door] - RANK[b.door] || a.c.none - b.c.none);
const pick = order[0], others = order.slice(1);
const tie = others.some(r => r.n === pick.n && r.c.avoid === pick.c.avoid && r.door === pick.door && r.c.none === pick.c.none);
const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + tr(' and ', ' ও ') + a[a.length - 1] : a[0];
const why = [];
if (others.every(r => r.n < pick.n)) why.push(tr(`The highest Vastu score: ${pick.n} out of 100, against ${list(others.map(r => r.n))}.`, `সবচেয়ে বেশি বাস্তু স্কোর: ১০০-এর মধ্যে ${pick.n}, অন্যগুলির ${list(others.map(r => r.n))}।`));
else why.push(tr(`The same top score as another home (${pick.n} out of 100), and it wins on the points below.`, `আরেকটি বাড়ির সঙ্গে সমান স্কোর (১০০-এর মধ্যে ${pick.n}), তবে নিচের বিষয়গুলিতে এটি এগিয়ে।`));
why.push(tr(`Front door: ${vt(pick.door)}.`, `সদর দরজা: ${vt(pick.door)}।`) + (others.every(r => RANK[r.door] >= RANK[pick.door]) && others.some(r => RANK[r.door] > RANK[pick.door]) ? tr(' Better placed than in the other homes.', ' অন্য বাড়িগুলির চেয়ে ভালো জায়গায়।') : ''));
why.push(tr(`Places rated Avoid: ${pick.c.avoid}, against ${list(others.map(r => String(r.c.avoid)))}.`, `"এড়িয়ে চলুন" মূল্যায়নের জায়গা: ${pick.c.avoid}টি, অন্যগুলিতে ${list(others.map(r => r.c.avoid + 'টি'))}।`));
if (pick.after > pick.n) why.push(tr(`With the suggested changes, its score can reach about ${pick.after} out of 100 (an estimate).`, `পরামর্শ অনুযায়ী পরিবর্তন করলে এর স্কোর আনুমানিক ১০০-এর মধ্যে ${pick.after} পর্যন্ত বাড়তে পারে।`));
why.push(tr(`"Our pick" means the best of the homes you sent, not a perfect home: ${pick.p.lookNames.length ? `it still has ${pick.p.lookNames.length} places to fix, shown on its page.` : 'it has nothing to fix.'}`, `"আমাদের পছন্দ" মানে আপনার পাঠানো বাড়িগুলির মধ্যে সবচেয়ে ভালো, নিখুঁত বাড়ি নয়: ${pick.p.lookNames.length ? `এখনও ${pick.p.lookNames.length}টি জায়গা সংশোধন করার মত, তার পাতায় দেখানো আছে।` : 'কিছুই সংশোধন করার নেই।'}`));
const secs = [
{h: tr('Vastu scores side by side', 'পাশাপাশি বাস্তু স্কোর'), lead: tr('Each bar shows a home\'s Vastu score out of 100: 100 is the best and 0 the lowest. The colour follows the score: green for Best, light green for Good, yellow for Doubtful and red for Avoid (see the legend at the bottom of the page). The dashed part is how far the suggested changes can take the score (an estimate).', 'প্রতিটি দাগ একটি বাড়ির ১০০-এর মধ্যে বাস্তু স্কোর দেখায়: ১০০ সবচেয়ে ভালো, ০ সবচেয়ে কম। রং স্কোর অনুযায়ী: "সেরা" হলে সবুজ, "ভালো" হলে হালকা সবুজ, "সংশোধন প্রয়োজন" হলে হলুদ, "এড়িয়ে চলুন" হলে লাল (পাতার নিচের সংকেত দেখুন)। ডটেড অংশটি দেখায় পরামর্শ মানলে স্কোর কত পর্যন্ত বাড়তে পারে (আনুমানিক)।'), bars: rows.map(r => ({name: nm(r.h), n: r.n, after: r.after, pick: !tie && r === pick}))},
{h: tr('At a glance', 'এক নজরে'), table: {cols: [tr('Home', 'বাড়ি'), tr('Score', 'স্কোর'), tr('Front door', 'সদর দরজা'), tr('Places to fix', 'সংশোধন করার মত')], cw: [0.36, 0.2, 0.22, 0.22], pills: [2],
rows: order.map(r => ({c: [nm(r.h) + (!tie && r === pick ? tr(' (our pick)', ' (আমাদের পছন্দ)') : ''), `${r.n}/100`, vt(r.door), tr(String(r.p.lookNames.length), r.p.lookNames.length + 'টি')], v: r.door}))},
note: tr('"Places to fix" counts the rooms, and the front door, rated Doubtful or Avoid. Each home has its own pages below.', '"সংশোধন করার মত" মানে "সংশোধন প্রয়োজন" বা "এড়িয়ে চলুন" মূল্যায়নের ঘর ও সদর দরজার সংখ্যা। প্রতিটি বাড়ির নিজের পাতা নিচে আছে।')},
{h: tie ? tr('Our view', 'আমাদের মত') : tr('Our pick: ', 'আমাদের পছন্দ: ') + nm(pick.h), list: tie ? [tr('Two or more homes come out level on every point we check. Look at the places to fix in each one below, and choose the home whose difficult rooms matter least to you.', 'দুই বা তার বেশি বাড়ি সব বিষয়ে সমান। নিচে প্রতিটি বাড়ির সংশোধন করার মত জায়গাগুলি দেখুন, এবং যে বাড়ির অসুবিধার ঘরগুলি আপনার কাছে সবচেয়ে কম গুরুত্বপূর্ণ, সেটি বেছে নিন।')] : why}
];
rows.forEach(r => {
const p = r.p;
secs.push({h: `${nm(r.h)} · ${r.n}/100` + (!tie && r === pick ? tr(' · Our pick', ' · আমাদের পছন্দ') : ''), page: true, score: {n: r.n, after: r.after > r.n ? afterLine(p.si) : '', afterNote: AFTER_NOTE()}});
secs.push({h: tr('In plain words', 'সহজ কথায়'), sub: true, p: plainWords(p, r.n).slice(1)});
secs.push({h: tr('Property', 'বাড়ির তথ্য'), sub: true, kv: p.kv.filter((x, i) => i >= 2 && i < p.kv.length - 1)});
secs.push({h: tr('Room by room', 'ঘর অনুযায়ী মূল্যায়ন'), sub: true, table: {cols: [tr('Room', 'ঘর'), tr('Zone', 'দিক'), tr('Rating', 'মূল্যায়ন'), tr('Reason', 'কারণ')], rows: p.rows}, note: TABLE_NOTE()});
if (p.fixes.length) secs.push({h: tr('What you can change, by likely cost', 'কী কী বদলাতে পারেন, সম্ভাব্য খরচ অনুযায়ী'), sub: true, lead: FIX_LEAD(), fixes: p.fixes});
if (p.steps.length) secs.push(scoreSteps(p, false));
});
const cols = []; rows.forEach(r => r.p.colours.forEach(c => { if (!cols.some(x => x.name === c.name)) cols.push(c); }));
if (cols.length) secs.push({...colourSec({colours: cols}, true), h: tr('Colours that suit each room, in any of these homes', 'কোন ঘরে কোন রং ভালো, যে বাড়িই নিন')});
secs.push({h: tr('What to do next', 'এরপর কী করবেন?'), svc: NEXT_SVC(), p: [CONTACT_LINE()]});
secs.push({h: tr('About this report', 'এই রিপোর্ট সম্পর্কে'), small: [COST_NOTE(), ...ABOUT_P()]});
const m = {cmp: true, title: tr('Smart Vastu Compare Report', 'স্মার্ট বাস্তু তুলনা রিপোর্ট'), no: cmpNo(homes), date: repDate(), secs, foot: FOOT(), audit: rows.flatMap(r => r.p.audit.map(x => `${nm(r.h)}: ${x}`))};
m.audit.push(...noUpsell(m));
return m;
}
function figModel(h) {
const keep = H; H = h;
try {
measure();
const f = frameFor(H), [cx, cy] = centreOf(H, f), c = cutRect(H, f);
const pts = c ? (H.flip
? [[f[0], c[3]], [c[2], c[3]], [c[2], f[1]], [f[2], f[1]], [f[2], f[3]], [f[0], f[3]]]
: [[f[0], f[1]], [c[0], f[1]], [c[0], c[3]], [f[2], c[3]], [f[2], f[3]], [f[0], f[3]]])
: [[f[0], f[1]], [f[2], f[1]], [f[2], f[3]], [f[0], f[3]]];
const dir = deg => { const a = (deg - up()) * R; return [Math.sin(a) / BW, -Math.cos(a) / BH]; };
const rays = []; for (let k = 0; k < 16; k++) rays.push(dir(11.25 + k * 22.5));
const labs = D8.map(([z, deg]) => ({t: LANG === 'bn' ? BLAB[z] : z, d: dir(deg)}));
const zones = Z16.map((z, k) => ({t: z, d: dir(k * 22.5)}));
const items = results().items.filter(i => i.v !== 'out').map((i, k) => ({n: k + 1, x: i.r.x, y: i.r.y, v: i.v, name: i.name, short: (LANG === 'bn' ? SHORTB : SHORT)[i.r.type] || i.name, z: i.z === 'C' ? tr('Centre', 'মাঝখান') : zn(i.z)}));
const di = doorInfo();
return {ar: BH / BW, f, cx, cy, pts, rays, labs, zones, items, north: dir(0), box: [cx - (f[2] - f[0]) / 6, cy - (f[3] - f[1]) / 6, cx + (f[2] - f[0]) / 6, cy + (f[3] - f[1]) / 6],
door: {x: f[0] + (f[2] - f[0]) * H.door, y: f[3], v: di.v}, src: H.shape === 'plan' && H.plan ? H.plan : null, pb: H.shape === 'plan' && H.plan ? planBox() : null,
note: tr('The dashed lines divide the home into 16 directional zones. Each room is assessed according to the zone it occupies.', 'ছকযুক্ত রেখাগুলি বাড়িকে ১৬টি দিক অনুযায়ী ভাগ করেছে। প্রতিটি ঘর কোন দিকে রয়েছে, তার ভিত্তিতে মূল্যায়ন করা হয়েছে।'),
src2: H.shape === 'plan' && H.plan ? tr('Drawn over the plan photo you placed the rooms on.', 'যে প্ল্যানের ছবিতে আপনি ঘর বসিয়েছিলেন, তার উপরেই আঁকা।') : tr('Drawn from the rooms you placed on the outline.', 'আপনি ছকে যেভাবে ঘর বসিয়েছেন, তা থেকেই আঁকা।')};
} finally { H = keep; }
}
const setUp = (lang, bw, bh) => { LANG = lang === 'bn' ? 'bn' : 'en'; BW = bw; BH = bh; };
export function paidView(home, lang, bw, bh) {
setUp(lang, bw, bh); H = home;
const lines = {}; results().items.forEach(it => { lines[it.r.id] = lineFor(it); });
const score = scoreInfo(home).n, model = reportModel(home);
H = null; return {model, score, lines};
}
export const ROOM_TYPES = Object.keys(ROOMS);
export function compareView(homes, lang, bw, bh) { setUp(lang, bw, bh); const model = compareModel(homes); H = null; return {model}; }