"use strict";
{
/* ===== helpers ===== */
const $ = id => document.getElementById(id);
const R = Math.PI / 180;
const norm = d => ((d % 360) + 360) % 360;
const diff = (a, b) => ((a - b + 540) % 360) - 180;
async function copyText(t) { // the clipboard, with an older way for in-app browsers that block it
  const ok = () => toast(tr('Report copied', 'রিপোর্ট কপি হয়েছে'));
  try { await navigator.clipboard.writeText(t); return ok(); } catch {}
  try { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length); const done = document.execCommand('copy'); a.remove(); if (done) return ok(); } catch {}
  toast(tr('Copy did not work on this phone. Use Save as PDF instead.', 'এই ফোনে কপি হল না। তার বদলে PDF করে রাখুন।'));
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
let tt; const toast = m => { $('toast').textContent = m; $('toast').style.opacity = 1; clearTimeout(tt); tt = setTimeout(() => $('toast').style.opacity = 0, 3200); };
const cmean = l => { let x = 0, y = 0; l.forEach(d => { x += Math.sin(d * R); y += Math.cos(d * R); }); return norm(Math.atan2(x, y) / R); };
const spread = l => { const m = cmean(l); return Math.max(0, ...l.map(d => Math.abs(diff(d, m)))); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ===== language: English / বাংলা, kept on this phone ===== */
const LKEY = 'revroom-compass-lang';
let LANG = (() => { try { const u = new URLSearchParams(location.search.slice(1).replace(/\?/g, '&')).get('lang'); if (u === 'en' || u === 'bn') { localStorage.setItem(LKEY, u); return u; } } catch {} try { const v = localStorage.getItem(LKEY); if (v === 'en' || v === 'bn') return v; } catch {} return /^bn/i.test(navigator.language || '') ? 'bn' : 'en'; })();
const tr = (en, bn) => LANG === 'bn' ? bn : en;
const inEn = fn => { const k = LANG; LANG = 'en'; try { return fn(); } finally { LANG = k; } }; // what RevRoom's store keeps stays in English
const BN = { // the fixed words on the page, by data-i18n key
  lgPriv: 'গোপনীয়তা', lgTerms: 'শর্তাবলি', lgRef: 'রিফান্ড', lgDel: 'ডেলিভারি', lgCon: 'যোগাযোগ',
  stHome: 'বাড়ি', stDir: 'দিক', stRooms: 'ঘর', stRes: 'ফলাফল',
  hPooja: 'ঠাকুরঘর', hKitchen: 'রান্নাঘর', hToilet: 'টয়লেট',
  h1: 'বাড়ি বানাচ্ছেন বা কিনছেন? আগে বাস্তু মিলিয়ে নিন।',
  lead: 'কাগজে রান্নাঘর সরানো সহজ। ঢালাইয়ের পরে আর নয়।',
  how1: 'সদর দরজার বাইরে দাঁড়িয়ে দু\'বার দিক মাপুন',
  how2: 'আপনার ঘরগুলি বাড়ির ছকে বা প্ল্যানের ছবিতে টেনে বসান',
  how3: 'দেখুন কোনগুলি ভালো, আর কোনগুলি সংশোধন করার মত',
  go: 'চেক শুরু করুন',
  takes: 'মোটামুটি 5 মিনিট লাগে। আপনার ঘরের তথ্য এই ফোনেই থাকে।',
  saved: 'এই ফোনে রাখা চেকগুলি',
  kindH: 'এই বাড়িটি নিয়ে কী করছেন?',
  kBuild: 'বানাতে চলেছি', kBuildS: 'জমি আছে, বা নকশা হাতে আছে',
  kBuy: 'কিনতে চলেছি', kBuyS: 'ফ্ল্যাট বা বাড়ি, বিল্ডারের প্ল্যান দেখে',
  kLive: 'এখন সেখানেই থাকি', kLiveS: 'তৈরি বাড়ি',
  nameL: 'চেকটির একটি নাম দিন (না দিলেও চলবে)', nameP: 'যেমন: ফ্ল্যাট 3B, লেক ভিউ',
  back: 'পিছনে', next: 'পরের ধাপ',
  dirH: 'আপনার সদর দরজা কোন দিকে মুখ করে আছে?',
  houseLbl: "বাড়ি",
  mainDoor: "মূল দরজা",
  gateLbl: "<tspan x=\"266\" dy=\"0\">বাউন্ডারির</tspan><tspan x=\"266\" dy=\"14\">গেট</tspan>",
  faceOut: "<tspan x=\"274\" dy=\"0\">বাইরের</tspan><tspan x=\"274\" dy=\"14\">দিকে মুখ</tspan>",
  okLbl: "ঠিক",
  wrongLbl: "ভুল",
  facesHouse: "<tspan x=\"274\" dy=\"0\">বাড়ির</tspan><tspan x=\"274\" dy=\"14\">দিকে মুখ</tspan>",
  phoneTop: "<tspan x=\"174\" dy=\"0\">ফোনের মাথা</tspan><tspan x=\"174\" dy=\"15\">সামনের দিকে</tspan>",
  flatLbl: "থালার মতো সমান",
  cap1: "বাড়ির মূল দরজায় দাঁড়ান। বাউন্ডারির গেটে নয়।",
  cap2: "দরজা থেকে 2–3 পা বেরিয়ে দাঁড়ান। পিঠ বাড়ির দিকে, মুখ বাইরের দিকে।",
  cap3: "ফোন হাতের উপর সমান করে ধরুন। ফোনের মাথা সামনের দিকে।",
  cap4: "ভুল: বাড়ির দিকে মুখ করে দাঁড়াবেন না।",
  ironNote: "লোহার গেট বা গ্রিল থেকে একটু দূরে থাকুন।",
  flatNote: "ফ্ল্যাট হলে: নিজের ফ্ল্যাটের দরজায় দাঁড়িয়ে একইভাবে ধরুন।",
  redo: 'আবার মাপুন',
  manualS: 'আমার ফোনে কম্পাস নেই, বা আমি নিজে দিক বেছে নেব',
  maps: 'Google Maps খুলে আপনার বাড়িটি খুঁজুন। দেখুন সদর দরজা কোন দিকে মুখ করে আছে। তারপর এখানে বেছে নিন।',
  fineT: 'একটু এদিক-ওদিক করুন:', useManual: 'এই দিকটিই নিন',
  roomsH: 'আপনার ঘরগুলি বসান',
  roomsP: 'আপনার সদর দরজা নিচের দিকে আছে। প্রতিটি ঘর টেনে নিয়ে আপনার বাড়িতে যেখানে আছে, সেখানে বসান।',
  shRect: 'চারকোনা', shL: 'L-আকার', shPlan: 'আমার প্ল্যানের ছবি',
  pSq: 'চৌকো', pWide: 'বেশি চওড়া', pDeep: 'বেশি লম্বা', pFlip: 'L উল্টে দিন',
  choosePlan: 'প্ল্যানের ছবি বেছে নিন', rot: 'প্ল্যান ঘোরান',
  planHelp: 'সদর দরজা নিচে না আসা পর্যন্ত প্ল্যানটি ঘোরান। তারপর সোনালি দুটি কোণ টেনে বাড়ির বাইরের দেওয়ালে মেলান।',
  seeRes: 'ফলাফল দেখুন', cfH: 'সব ঠিক আছে তো?', cfP: 'দিক আর ঘরগুলি আরেকবার মিলিয়ে নিন। ঠিক এটি থেকেই আপনার রিপোর্ট তৈরি হবে।', cfBack: 'ফিরে গিয়ে ঠিক করি', cfYes: 'হ্যাঁ, আমার বাড়ি চেক করুন', restart: 'নতুন করে শুরু', tapStart: 'কম্পাস চালু করতে বোতামটি চাপুন।',
  pdfTitle: 'আপনার PDF তৈরি', pdfSave: 'PDF সেভ করুন', pdfClose: 'বন্ধ করুন', pdfHelp: 'এই অ্যাপে সেভ না হলে নিচের পাতাটি চেপে ধরে সেভ করুন, বা একটি স্ক্রিনশট নিন।',
  print: 'PDF করে রাখুন', copy: 'রিপোর্ট কপি করুন', another: 'আরেকটি বাড়ি চেক করুন', resBack: 'ঘর বদলান',
  dimSum: 'মাপ জানেন? ফুটে লিখুন (ইচ্ছে হলে)', dimHelp: 'বাইরের দেওয়াল মাপুন। ফুট লিখুন, বা ফুট-ইঞ্চি, যেমন 30\'6"।',
  dimW: 'সামনের দেওয়াল (দরজার দিক)', dimD: 'পাশের দেওয়াল (সামনে থেকে পিছনে)', dimPh: 'যেমন 30\'6"', dimUse: 'এই মাপে আঁকুন', dimClear: 'মাপ মুছুন'
};
const EN = new Map();
function applyLang() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i18n]').forEach(el => { if (!EN.has(el)) EN.set(el, el.innerHTML); el.innerHTML = LANG === 'bn' && BN[el.dataset.i18n] ? BN[el.dataset.i18n] : EN.get(el); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { if (!el.dataset.enPh) el.dataset.enPh = el.placeholder; el.placeholder = LANG === 'bn' ? BN[el.dataset.i18nPh] : el.dataset.enPh; });
  const b = document.getElementById('lang'); b.textContent = LANG === 'bn' ? 'English' : 'বাংলা'; b.lang = LANG === 'bn' ? 'en' : 'bn';
  b.setAttribute('aria-label', LANG === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন');
  document.querySelectorAll('#legalFoot a').forEach(x => { x.href = x.getAttribute('href').split('?')[0] + (LANG === 'bn' ? '?lang=bn' : ''); });
}

/* ===== RevRoom contact (WhatsApp only, number never shown as text) ===== */
const WA = '918293011614';
const wa = t => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(LANG === 'bn' ? bnDigits(t) : t);

/* ===== payments: only Cashfree, through RevRoom's server (see startPay). Nothing unlocks without the server confirming the payment. ===== */
const PAY = {self: true, pack3: true, plan: true}; // items that can be bought
const PRICE = {self: '₹199', pack3: '₹999', plan: '₹499'};
const REG = {self: '₹299', pack3: '₹1,499', plan: '₹699'}; // regular prices
const SAVE = {self: '₹100', pack3: '₹500', plan: '₹200'};
const offer = k => `<span class="offer"><s>${REG[k]}</s> <b>${PRICE[k]}</b> · ${tr('Save', 'বাঁচবে')} ${SAVE[k]}<br>${tr('Special introductory price', 'শুরুর বিশেষ দাম')}</span>`;
const GRANT = {self: 1, pack3: 3, plan: 1};

/* ===== sizes in feet and inches ===== */
const BNDIG = '০১২৩৪৫৬৭৮৯';
const asciiDigits = t => String(t || '').replace(/[০-৯]/g, d => BNDIG.indexOf(d));
// Atish, 25 Dec 2026: numbers in the Bengali version use Bengali digits (০-৯). Codes a customer may type or
// search keep 0-9: report and order numbers, email, phone and WhatsApp numbers, web addresses.
const BN_KEEP = /(RR[A-Z0-9-]*\d[A-Z0-9-]*|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|https?:\/\/\S+|(?:[\w-]+\.)+(?:online|com|in|page|io|me)(?:\/\S*)?|\+91[\d\s-]{9,14}\d|\b[6-9]\d{4}\s?\d{5}\b|\b[23]D\b|\b\d+[A-Za-z][\w-]*|\b[A-Za-z]+\d[\w-]*)/;
const bnDigits = t => String(t).split(BN_KEEP).map((x, i) => i % 2 ? x : x.replace(/[0-9]/g, d => BNDIG[d])).join('');
// Every text on screen follows the language: Bengali digits in Bengali, 0-9 in English.
let digitQueued = false;
function digitPass() {
  digitQueued = false;
  if (!document.body) return;
  const f = LANG === 'bn' ? bnDigits : asciiDigits, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const v = n.nodeValue, p = n.parentNode;
    if (!/[0-9০-৯]/.test(v) || !p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) || (p.closest && p.closest('[data-latin]'))) continue;
    const t = f(v); if (t !== v) n.nodeValue = t;
  }
}
const queueDigits = () => { if (!digitQueued) { digitQueued = true; queueMicrotask(digitPass); } };
new MutationObserver(queueDigits).observe(document.documentElement, {childList: true, subtree: true, characterData: true});
function parseFt(t) { // "30", "30.5", "30'6", "30' 6\"", "30-6", "30 6", "30ft 6in" -> feet, or null
  t = asciiDigits(t).toLowerCase().replace(/feet|foot|ft|ফুট/g, "'").replace(/inches|inch|in|ইঞ্চি/g, '"').replace(/[’′`]/g, "'").replace(/[”″]/g, '"').trim();
  if (!t) return null;
  let m = t.match(/^(\d+(?:\.\d+)?)\s*'?\s*$/);
  if (m) return +m[1];
  m = t.match(/^(\d+)\s*(?:'|-|\s)\s*(\d+(?:\.\d+)?)\s*"?$/);
  if (m && +m[2] < 12) return +m[1] + m[2] / 12;
  m = t.match(/^(\d+(?:\.\d+)?)\s*"$/); // inches only
  if (m) return +m[1] / 12;
  return NaN;
}
const ftIn = f => { let ft = Math.floor(f + 1e-6), inch = Math.round((f - ft) * 12); if (inch === 12) { ft++; inch = 0; } return inch ? `${ft}′-${inch}″` : `${ft}′`; };

/* ===== Vastu data (same room rules as the RevRoom survey compass) ===== */
const Z16 = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
const ZN = {N:'North',NNE:'North-north-east',NE:'North-east',ENE:'East-north-east',E:'East',ESE:'East-south-east',SE:'South-east',SSE:'South-south-east',S:'South',SSW:'South-south-west',SW:'South-west',WSW:'West-south-west',W:'West',WNW:'West-north-west',NW:'North-west',NNW:'North-north-west',C:'Centre'};
// Room table checked by Atish on 25 Dec 2026: one verdict per zone, in the order of ZC below.
// B = best, G = ok (Good), D = none (Doubtful), A = avoid.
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
// Serious faults (Atish, 26 Dec 2026: "Toilet on the north east you said ok"). From the charts and guidance gathered
// for this app: the placements tradition calls the worst. They are rated Avoid, count double in the score, are never
// lifted by small changes, and their first suggestion is moving the room.
// Danger cells on Atish's charts (Chart 1 "Danger", Sweet Home chart "D"). Rule (26 Dec): any room in a danger zone must be moved.
// An 8-direction danger cell marks its main zone, plus a neighbouring half-zone only where the table already says Avoid.
const DANGER = {
  'Toilet': 'NE SW', 'Kitchen': 'NE', 'Staircase': 'NE', 'Master bedroom': 'NE', 'Guest bedroom': 'SW',
  'Borewell or sump': 'S SW W', 'Store': 'NE'
};
// Chart 3 "Worst" cells: Atish (26 Dec): "Make them avoid" (Avoid, not must-move unless also a danger zone).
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
const FIRST = 8; // rooms shown before "More rooms"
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
// main door: 32 parts of the outer edge, clockwise from the north-east corner.
// Each wall has 8 parts (padas): E1 Shikhi..E8 Antariksha, S1 Anila..S8 Mriga, W1 Pitra..W8 Papyakshma, N1 Roga..N8 Diti.
// Ratings from the main Vastu website's four facing pages (checked 26 Dec): E3 Jayant, E4 Indra; S3 Vitatha, S4 Grihakshat;
// W3 Sugriva, W4 Pushpadanta; N3 Mukhya, N4 Bhallat, N5 Soma are the good parts; N8 Diti is a fallback; all others avoided.
const DOOR_PADA = 'A A B B A A A A  A A B B A A A A  A A B B A A A A  A A B B B A A G'.split(/\s+/);
const doorV = i => ({B: 'best', G: 'ok', D: 'none', A: 'avoid'})[DOOR_PADA[((i % 32) + 32) % 32]];
// Where the front door sits, as printed (Atish, 26 Dec 2026): the front wall is counted in 8 equal parts from the
// right-hand corner as you stand outside facing the door; the 9th cell is the corner itself.
const DOOR_WALL = ['E', 'S', 'W', 'N'], DOOR_CORNER = ['SE', 'SW', 'NW', 'NE'];
const doorPlace = di => di.cell === 8 ? tr(`${ZN[DOOR_CORNER[di.w]]} corner`, `${ZNB[DOOR_CORNER[di.w]]} কোণ`)
  : tr(`${ZN[DOOR_WALL[di.w]]} wall, part ${di.cell + 1}`, `${ZNB[DOOR_WALL[di.w]]} দিকের দেওয়াল, ${di.cell + 1} নম্বর অংশ`);
const doorLabel = di => tr('Front door', 'সদর দরজা') + ` (${doorPlace(di)})`;
const doorBestParts = di => { const ks = []; for (let k = 0; k < 8; k++) if (doorV(di.w * 8 + k) === 'best') ks.push(k + 1); return ks; };
const doorBestPlace = di => { const ks = doorBestParts(di), wE = ZN[DOOR_WALL[di.w]], wB = ZNB[DOOR_WALL[di.w]];
  const lE = ks.length > 2 ? `parts ${ks[0]} to ${ks[ks.length - 1]}` : `parts ${ks.join(' and ')}`, lB = ks.length > 2 ? `${ks[0]} থেকে ${ks[ks.length - 1]} নম্বর অংশ` : `${ks.join(' ও ')} নম্বর অংশ`;
  return tr(`${wE} wall, ${lE}`, `${wB} দিকের দেওয়ালের ${lB}`); };
// Atish, 26 Dec 2026: most front doors are fixed, so the door gets small changes that lift it one step, plus this line.
const DOOR_PARTS_NOTE = () => tr('Parts: the wall in 8 equal parts, counted from the right corner as you face the door from outside.', 'অংশ: দেওয়ালের ৮টি সমান ভাগ, বাইরে থেকে দরজার দিকে মুখ করলে ডান কোণ থেকে গোনা।');
const doorMoveLine = (di, explain) => tr(`If possible, move the front door to the best position: ${doorBestPlace(di)} (building work).`, `সম্ভব হলে সদর দরজা সবচেয়ে ভালো জায়গায় সরান: ${doorBestPlace(di)} (নির্মাণকাজ লাগবে)।`) + (explain ? ' ' + DOOR_PARTS_NOTE() : '');
const DOOR_MOVE_COST = () => tr('This needs building work, priced after seeing the site.', 'এতে নির্মাণকাজ লাগবে, জায়গা দেখে খরচ জানানো হবে।');
const VT_EN = {best:'Best', ok:'Good', avoid:'Avoid', none:'Doubtful', out:'Outside the home'};
const VT_BN = {best:'সেরা', ok:'ভালো', avoid:'এড়িয়ে চলুন', none:'সংশোধন প্রয়োজন', out:'বাড়ির বাইরে'}; // Atish's four words, 25 Dec 2026
const vt = v => (LANG === 'bn' ? VT_BN : VT_EN)[v];
const vCount = (c, sep = ', ') => ['best', 'ok', 'none', 'avoid'].map(v => `${vt(v)}: ${c[v]}`).join(sep); // same labels as the report's Verdict column
const ZNB = {N:'উত্তর',NNE:'উত্তর-উত্তর-পূর্ব',NE:'উত্তর-পূর্ব',ENE:'পূর্ব-উত্তর-পূর্ব',E:'পূর্ব',ESE:'পূর্ব-দক্ষিণ-পূর্ব',SE:'দক্ষিণ-পূর্ব',SSE:'দক্ষিণ-দক্ষিণ-পূর্ব',S:'দক্ষিণ',SSW:'দক্ষিণ-দক্ষিণ-পশ্চিম',SW:'দক্ষিণ-পশ্চিম',WSW:'পশ্চিম-দক্ষিণ-পশ্চিম',W:'পশ্চিম',WNW:'পশ্চিম-উত্তর-পশ্চিম',NW:'উত্তর-পশ্চিম',NNW:'উত্তর-উত্তর-পশ্চিম',C:'মাঝখান'};
const zn = z => LANG === 'bn' ? ZNB[z] : ZN[z];
const znAt = z => LANG === 'bn' ? ZNB[z] + '\u09C7' : (z === 'C' ? 'the centre' : 'the ' + ZN[z]); // উত্তর → উত্তরে
const RNB = {'Kitchen':'রান্নাঘর','Master bedroom':'মাস্টার বেডরুম','Bedroom':'বেডরুম','Toilet':'টয়লেট','Pooja room':'ঠাকুরঘর','Living room':'বসার ঘর','Dining':'ডাইনিং','Staircase':'সিঁড়ি',"Children's bedroom":'ছোটদের ঘর','Guest bedroom':'গেস্ট রুম','Study':'পড়ার ঘর','Store':'স্টোর রুম','Balcony':'বারান্দা','Locker or cash':'লকার বা আলমারি','Inverter or meter':'ইনভার্টার বা মিটার','Borewell or sump':'টিউবওয়েল বা জলের সাম্প','Overhead tank':'ছাদের জলের ট্যাঙ্ক','Septic tank':'সেপটিক ট্যাঙ্ক','Parking':'গাড়ি রাখার জায়গা'};
const SHORTB = {'Kitchen':'রান্নাঘর','Master bedroom':'মাস্টার বেড','Bedroom':'বেডরুম','Toilet':'টয়লেট','Pooja room':'ঠাকুরঘর','Living room':'বসার ঘর','Dining':'ডাইনিং','Staircase':'সিঁড়ি',"Children's bedroom":'ছোটদের ঘর','Guest bedroom':'গেস্ট রুম','Study':'পড়ার ঘর','Store':'স্টোর','Balcony':'বারান্দা','Locker or cash':'লকার','Inverter or meter':'মিটার','Borewell or sump':'সাম্প','Overhead tank':'ছাদের ট্যাঙ্ক','Septic tank':'সেপটিক','Parking':'পার্কিং'};
const rn = t => LANG === 'bn' ? (RNB[t] || t) : t;
const rnShort = t => LANG === 'bn' ? (SHORTB[t] || RNB[t] || t) : (SHORT[t] || t);
const BLAB = {N:'উ',NE:'উ-পূ',E:'পূ',SE:'দ-পূ',S:'দ',SW:'দ-প',W:'প',NW:'উ-প'}; // board letters
const zoneOf = b => Z16[Math.round(norm(b) / 22.5) % 16];
const rate = (type, z) => { const g = ROOMS[type]; return (g && g.at[z]) || 'none'; };
const prefText = type => { const b = ROOMS[type].best.map(zn); return b.length > 1 ? b.slice(0, -1).join(', ') + tr(' or ', ' বা ') + b[b.length - 1] : b[0]; };
const D8 = [['N',0],['NE',45],['E',90],['SE',135],['S',180],['SW',225],['W',270],['NW',315]];
const dirName = d => zn(zoneOf(d));

/* ===== state, kept on this phone ===== */
const KEY = 'revroom-compass-v1';
let S = {step: 'home', cur: null, homes: [], credits: 0, pending: null, paid: []};
const blankHome = () => ({id: uid(), name: '', kind: '', readings: [], manual: null, facing: null, method: '', shape: 'rect', prop: 'sq', flip: false, plan: null, frame: null, rooms: [], door: 0.5, created: Date.now()});
let H = null; // current home
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.homes)) S = Object.assign({credits: 0, pending: null, paid: []}, s); } catch {} H = S.homes.find(h => h.id === S.cur) || null; };
let saveT;
const save = () => { clearTimeout(saveT); saveT = setTimeout(saveNow, 250); };
const saveNow = () => {
  clearTimeout(saveT);
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch {
    // usually the plan photo is too big for the phone's storage
    try { const copy = JSON.parse(JSON.stringify(S)); copy.homes.forEach(h => { if (h !== H) h.plan = null; }); localStorage.setItem(KEY, JSON.stringify(copy)); }
    catch { toast(tr('This phone could not keep your work. Finish the check without closing the page.', 'এই ফোনে আপনার কাজ সেভ হল না। পেজ বন্ধ না করে চেকটি শেষ করুন।')); }
  }
};
addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
addEventListener('pagehide', saveNow);

/* ===== screens ===== */
const ORDER = ['home','kind','dir','rooms','confirm','result'];
const fixed = h => !!(h && (h.unlocked || h.planPaid)); // a paid result keeps its rooms
function show(step) {
  if (fixed(H) && ['kind', 'dir', 'rooms', 'confirm'].includes(step)) step = 'result';
  S.step = step; save(); clearTimeout(tt); $('toast').style.opacity = 0;
  ORDER.forEach(s => $('s-' + s).hidden = s !== step);
  $('steps').hidden = step === 'home';
  $('restart').hidden = step === 'home';
  const i = ORDER.indexOf(step);
  document.querySelectorAll('#steps li').forEach(li => { const j = ORDER.indexOf(li.dataset.s); li.className = j === i ? 'on' : j < i ? 'done' : ''; });
  scrollTo(0, 0);
  if (step === 'home') renderHome();
  if (step === 'kind') renderKind();
  if (step === 'dir') renderDir();
  if (step === 'rooms') { renderRooms(); requestAnimationFrame(() => drawBoard()); }
  if (step === 'confirm') renderConfirm();
  if (step === 'result') renderResult();
  if (step !== 'dir') stopSensor();
}

/* ----- home ----- */
function renderHome() {
  const done = S.homes.filter(h => h.facing != null || h.kind);
  $('saved').hidden = !done.length;
  const open = done.filter(h => h.unlocked && h.rooms.length && h.facing != null);
  const cmp = open.length >= 2 ? `<div class="cmp"><h3>${tr('Compare your homes', 'আপনার বাড়িগুলি পাশাপাশি দেখুন')}</h3><div class="cmpRow head"><span>${tr('Home', 'বাড়ি')}</span><span>${vt('best')}</span><span>${vt('ok')}</span><span>${vt('none')}</span><span>${vt('avoid')}</span></div>${open.map(h => { const c = summaryOf(h); return `<div class="cmpRow"><span>${esc(h.name || tr('Unnamed home', 'নাম দেওয়া হয়নি'))}<br><span class="small">${tr('Door faces ' + dirName(h.facing), 'দরজা ' + dirName(h.facing) + ' মুখী')}</span></span><b class="g">${c.best}</b><b class="k">${c.ok}</b><b class="o">${c.f}</b><b class="a">${c.l}</b></div>`; }).join('')}<div class="row"><button data-cmp="pdf">${tr('Comparison report (PDF)', 'তুলনা রিপোর্ট (PDF)')}</button><button data-cmp="copy">${tr('Copy comparison', 'তুলনা কপি করুন')}</button></div></div>` : '';
  const cr = S.credits > 0 ? `<p class="small">${tr(`You have ${S.credits} paid check${S.credits === 1 ? '' : 's'} to use.`, `আপনার ${S.credits}টি কেনা চেক এখনও বাকি আছে।`)}</p>` : '';
  $('savedList').innerHTML = cr + cmp + done.map(h => `<div class="it"><span>${esc(h.name || tr('Unnamed home', 'নাম দেওয়া হয়নি'))}<br><span class="small">${tr(`${h.rooms.length} room${h.rooms.length === 1 ? '' : 's'} placed${h.unlocked ? ' · result open' : ''}`, `${h.rooms.length}টি ঘর বসানো${h.unlocked ? ' · ফলাফল খোলা' : ''}`)}</span></span><button data-open="${h.id}">${tr('Open', 'খুলুন')}</button><button data-del="${h.id}" aria-label="${tr('Delete', 'মুছুন')}">${tr('Delete', 'মুছুন')}</button></div>`).join('');
  if (open.length >= 2 || S.credits) $('saved').open = true;
}
// Fixes for a room that sits in a Doubtful or Avoid place. Taken from the two Vastu reference sites Atish chose
// (room pages for entrance, kitchen, toilet, pooja room, bedroom, drawing room, stairs, study, centre), 25 Dec 2026.
// Each fix is for the room it is listed under. Tiers: free = Free now, low = Under ₹500, mid = About ₹1,000–5,000.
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
const FX_CAP = {free: 2, low: 1, mid: 1, custom: 1}; // at most this many fixes of each cost for one room, so the report stays short
// the first suggestion for a serious fault: moving the room (building work, priced after seeing the site)
const seriousFix = it => { const zE = it.z === 'C' ? 'centre of the home' : ZN[it.z], zB = it.z === 'C' ? 'বাড়ির মাঝখান' : ZNB[it.z] + ' দিক', rE = it.r.type.toLowerCase(), rB = RNB[it.r.type] || it.r.type;
  return ['custom', `This ${rE} must be moved out of the ${zE}: tradition counts this among the most serious Vastu faults.`, `এই ${rB} ${zB} থেকে সরাতেই হবে: বাস্তু মতে এটি সবচেয়ে গুরুতর দোষগুলির একটি।`,
    `Small changes only ease a ${rE} in the ${zE}; the fault goes only when it is moved. Until then, the other suggestions here help.`, `${zB}-এ ${rB} থাকলে ছোট পরিবর্তনে শুধু কিছুটা সুবিধা হয়; দোষ দূর হয় সরালে। ততদিন এখানকার অন্য পরামর্শগুলি মেনে চলুন।`]; };
const capFx = list => { const n = {}; return list.filter(f => (n[f[0]] = (n[f[0]] || 0) + 1) <= FX_CAP[f[0]]); };
// Front door tips by the side the door faces (traditional guidance gathered for this app).
function doorFixes(di) {
  const side = ['N', 'E', 'S', 'W'][Math.round(H.facing / 90) % 4], out = [];
  if (side === 'S') out.push(['free', 'Keep the space in front of this South-facing door open and bright, like a small verandah.', 'দক্ষিণমুখী এই দরজার সামনের জায়গা ছোট বারান্দার মতো খোলা ও আলোময় রাখুন।', 'Tradition eases a South door when there is open space or a verandah in front of it.', 'বাস্তু মতে সামনে খোলা জায়গা বা বারান্দা থাকলে দক্ষিণের দরজার সমস্যা কমে।']);
  if (side === 'W') out.push(['free', 'Keep this West-facing doorway well lit and the door frame in good repair.', 'পশ্চিমমুখী এই দরজার সামনে ভালো আলো রাখুন, আর দরজার ফ্রেম ঠিকঠাক রাখুন।', 'Tradition rates a West door below East and North, and asks for it to be kept bright and sound.', 'বাস্তু মতে পশ্চিমের দরজা পূর্ব ও উত্তরের চেয়ে কম ভালো, তাই তা আলোময় ও মজবুত রাখা হয়।']);
  if (side === 'N' || side === 'E') out.push(['free', 'Keep the North-east side of the entrance clean and free of shoes, bins and clutter.', 'প্রবেশপথের উত্তর-পূর্ব দিক পরিষ্কার রাখুন: জুতো, ডাস্টবিন বা জিনিসপত্র রাখবেন না।', 'Tradition wants the North-east of the entrance kept tidy.', 'বাস্তু মতে প্রবেশপথের উত্তর-পূর্ব দিক পরিষ্কার রাখা হয়।']);
  return capFx([...out, ...FX.door.slice(1)]); // the side tip takes the place of the general "keep it clear" tip
}
// What tradition links each of the 16 zones with (Atish's 16-zone chart), used to explain each room card.
const ZTHEME = {
  N: ['money and new chances', 'অর্থ ও নতুন সুযোগ'], NNE: ['health and immunity', 'স্বাস্থ্য ও রোগপ্রতিরোধ'], NE: ['clarity of mind and prayer', 'মনের স্বচ্ছতা ও উপাসনা'],
  ENE: ['rest and fun', 'বিশ্রাম ও আনন্দ'], E: ['friends and social ties', 'বন্ধু ও সামাজিক সম্পর্ক'], ESE: ['worry and restless thoughts', 'দুশ্চিন্তা ও মনের অস্থিরতা'],
  SE: ['fire and cash flow', 'আগুন ও অর্থের প্রবাহ'], SSE: ['strength and confidence', 'শক্তি ও আত্মবিশ্বাস'], S: ['rest and good name', 'বিশ্রাম ও সুনাম'],
  SSW: ['spending and letting go', 'খরচ ও বর্জন'], SW: ['family bonds and skills', 'পারিবারিক বন্ধন ও দক্ষতা'], WSW: ['learning and savings', 'শিক্ষা ও সঞ্চয়'],
  W: ['gains and profit', 'লাভ ও প্রাপ্তি'], WNW: ['low mood and clearing out', 'মন খারাপ ও পরিষ্কার-পরিচ্ছন্নতা'], NW: ['support from others', 'অন্যের সহযোগিতা ও সাহায্য'],
  NNW: ['closeness and attraction', 'ঘনিষ্ঠতা ও আকর্ষণ'], C: ['the open heart of the home', 'বাড়ির খোলা মাঝখান']
};
const themeLine = z => z === 'C' ? tr('Tradition keeps the centre of the home open and light.', 'বাস্তু মতে বাড়ির মাঝখান খোলা ও হালকা রাখা হয়।')
  : tr(`Tradition links the ${ZN[z]} with ${ZTHEME[z][0]}.`, `বাস্তু মতে ${ZNB[z]} দিকের বিষয়: ${ZTHEME[z][1]}।`);
// Tips chosen by the room, the zone it sits in and its rating (Atish, 26 Dec 2026: not every room or report gets the same tips).
// Each line: [rooms, zones ('' = any zone), ratings ('' = Doubtful and Avoid), cost, EN, BN, why EN, why BN]. {Z} = the room's zone.
// Built from the room-and-zone rules gathered for this app (rooms.md, the two reference sites and the ebook); traditional guidance only.
const BEDS = ['Master bedroom', 'Bedroom', "Children's bedroom", 'Guest bedroom'];
const NEQ = 'N NNE NE ENE';
const ZT = [
  // Kitchen
  [['Kitchen'], NEQ, '', 'free', 'Keep the North-east corner of this kitchen for the sink and drinking water, and cook only at the South-east end of the counter.', 'এই রান্নাঘরের উত্তর-পূর্ব কোণ সিঙ্ক ও খাওয়ার জলের জন্য রাখুন, আর রান্না করুন শুধু তাকের দক্ষিণ-পূর্ব প্রান্তে।', 'Tradition sees the {Z} as the water side of the home, so the stove is kept as far from it as the kitchen allows.', 'বাস্তু মতে {Z} দিক জলের দিক, তাই উনুন যতটা সম্ভব দূরে রাখা হয়।'],
  [['Kitchen'], NEQ, '', 'free', 'Move gas cylinders, grain and heavy steel racks to the South or West wall of this kitchen, and keep the North-east side light.', 'গ্যাস সিলিন্ডার, চাল-ডাল ও ভারী স্টিলের র‍্যাক রান্নাঘরের দক্ষিণ বা পশ্চিমের দেওয়ালে সরান, আর উত্তর-পূর্ব দিক হালকা রাখুন।', 'Tradition keeps the {Z} light and the heavy things on the South and West.', 'বাস্তু মতে {Z} দিক হালকা রাখা হয়, ভারী জিনিস থাকে দক্ষিণ ও পশ্চিমে।'],
  [['Kitchen'], NEQ + ' SW SSW WSW', 'avoid', 'mid', 'Have a gas fitter move the stove and gas line to the South-east wall of this kitchen, if the counter allows.', 'রান্নাঘরের তাকে জায়গা থাকলে গ্যাস মিস্ত্রি দিয়ে উনুন ও গ্যাসের লাইন দক্ষিণ-পূর্বের দেওয়ালে সরিয়ে নিন।', 'Tradition gives cooking fire the South-east corner of a kitchen wherever the kitchen itself sits.', 'বাস্তু মতে রান্নাঘর যেখানেই থাকুক, উনুন তার দক্ষিণ-পূর্ব কোণে থাকা ভালো।'],
  [['Kitchen'], 'SW SSW WSW', '', 'free', 'Use the South-west corner of this kitchen for the fridge and heavy storage, never for the stove.', 'এই রান্নাঘরের দক্ষিণ-পশ্চিম কোণ ফ্রিজ ও ভারী জিনিসের জন্য রাখুন, উনুনের জন্য নয়।', 'Tradition keeps the {Z} heavy and steady, and warns against cooking fire there.', 'বাস্তু মতে {Z} দিক ভারী ও স্থির রাখা হয়, সেখানে রান্নার আগুন এড়িয়ে চলা হয়।'],
  [['Kitchen'], 'E ESE', '', 'free', 'Keep the stove at the South-east end of the counter and the sink at the North-east end, so fire and water stay apart.', 'উনুন তাকের দক্ষিণ-পূর্ব প্রান্তে আর সিঙ্ক উত্তর-পূর্ব প্রান্তে রাখুন, যাতে আগুন ও জল আলাদা থাকে।', 'Tradition accepts the {Z} for a kitchen when fire and water keep to their own sides.', 'বাস্তু মতে আগুন ও জল আলাদা দিকে থাকলে {Z} দিকে রান্নাঘর চলে।'],
  [['Kitchen'], 'NNW NW W WNW', '', 'free', 'Keep the stove at the South-east end of the counter and the fridge on the South-west side of this kitchen.', 'উনুন তাকের দক্ষিণ-পূর্ব প্রান্তে আর ফ্রিজ রান্নাঘরের দক্ষিণ-পশ্চিম দিকে রাখুন।', 'Tradition takes the {Z} as a second choice for the kitchen, with the stove turned to the South-east.', 'বাস্তু মতে {Z} দিক রান্নাঘরের দ্বিতীয় পছন্দ, উনুন দক্ষিণ-পূর্ব দিকে রাখলে।'],
  [['Kitchen'], 'C', '', 'free', 'Keep the middle of this kitchen floor clear, and cook at the South-east end of the counter.', 'রান্নাঘরের মেঝের মাঝখান ফাঁকা রাখুন, আর রান্না করুন তাকের দক্ষিণ-পূর্ব প্রান্তে।', 'Tradition keeps the centre of the home open and the stove in the South-east.', 'বাস্তু মতে বাড়ির মাঝখান খোলা রাখা হয়, আর উনুন থাকে দক্ষিণ-পূর্বে।'],
  // Toilet
  [['Toilet'], NEQ + ' E', '', 'free', 'Keep this toilet spotless and dry every day, with the door shut.', 'এই টয়লেট প্রতিদিন পরিষ্কার ও শুকনো রাখুন, দরজা বন্ধ রাখুন।', 'Tradition treats the {Z} as the cleanest side of the home, where a toilet is most warned against.', 'বাস্তু মতে {Z} দিক বাড়ির সবচেয়ে পবিত্র দিক, সেখানে টয়লেট সবচেয়ে বেশি এড়িয়ে চলা হয়।'],
  [['Toilet'], NEQ + ' E', '', 'free', 'Keep the pooja place and drinking water well away from the wall this toilet shares.', 'এই টয়লেটের সঙ্গে লাগোয়া দেওয়াল থেকে ঠাকুরের জায়গা ও খাওয়ার জল দূরে রাখুন।', 'Tradition keeps prayer and water apart from the toilet.', 'বাস্তু মতে পুজো ও জল টয়লেট থেকে আলাদা রাখা হয়।'],
  [['Toilet'], NEQ + ' E SW C', '', 'mid', 'Fit an exhaust fan so this toilet stays dry and fresh.', 'টয়লেট শুকনো ও ঝরঝরে রাখতে একটি এগজস্ট ফ্যান লাগান।', 'Tradition asks for a toilet here to be kept dry, aired and closed off.', 'বাস্তু মতে এখানে টয়লেট থাকলে তা শুকনো, হাওয়া-চলাচলযুক্ত ও আলাদা রাখা দরকার।'],
  [['Toilet'], 'SW', '', 'free', 'Keep the main bed away from the wall this toilet shares, and keep the toilet door shut.', 'এই টয়লেটের লাগোয়া দেওয়াল থেকে খাট দূরে রাখুন, আর টয়লেটের দরজা বন্ধ রাখুন।', 'Tradition keeps the {Z} for the head of the family and for heavy, steady things.', 'বাস্তু মতে {Z} দিক বাড়ির কর্তা ও ভারী, স্থির জিনিসের জন্য।'],
  [['Toilet'], 'SE SSE', '', 'free', 'Keep the geyser in the South-east corner of this toilet, and the toilet door shut.', 'গিজার টয়লেটের দক্ষিণ-পূর্ব কোণে রাখুন, আর দরজা বন্ধ রাখুন।', 'Tradition links the {Z} with fire: heaters belong here, but a toilet is kept closed off.', 'বাস্তু মতে {Z} দিক আগুনের সঙ্গে যুক্ত: গিজার এখানে চলে, কিন্তু টয়লেট আলাদা রাখা হয়।'],
  [['Toilet'], 'SE SSE', '', 'free', 'If this toilet shares a wall with the kitchen, keep the stove away from that wall.', 'এই টয়লেট রান্নাঘরের সঙ্গে দেওয়াল ভাগ করলে, উনুন সেই দেওয়াল থেকে দূরে রাখুন।', 'Tradition advises against a toilet next to the kitchen fire.', 'বাস্তু মতে রান্নার আগুনের পাশে টয়লেট এড়িয়ে চলা হয়।'],
  [['Toilet'], 'WSW NNW', '', 'free', 'Keep the wash basin on the North-east side of this toilet and the mirror on its North or East wall.', 'বেসিন টয়লেটের উত্তর-পূর্ব দিকে আর আয়না উত্তর বা পূর্বের দেওয়ালে রাখুন।', 'Tradition accepts the {Z} for a toilet with care: water on the North-east side, the rest kept light and dry.', 'বাস্তু মতে সাবধানে রাখলে {Z} দিকে টয়লেট চলে: জল উত্তর-পূর্ব দিকে, বাকিটা হালকা ও শুকনো।'],
  [['Toilet'], 'C', '', 'free', 'Keep this toilet shut and well aired, and store nothing heavy on the walls around it.', 'টয়লেট বন্ধ ও হাওয়া-চলাচলযুক্ত রাখুন, আর তার চারপাশের দেওয়ালে ভারী জিনিস রাখবেন না।', 'Tradition keeps the centre of the home open, so a toilet here is kept as light and closed off as possible.', 'বাস্তু মতে বাড়ির মাঝখান খোলা রাখা হয়, তাই এখানে টয়লেট যতটা সম্ভব হালকা ও আলাদা রাখা হয়।'],
  // Pooja room
  [['Pooja room'], 'S SSW SSE', '', 'free', 'Set the idols on the North-east side of this room, so you face East or North while praying, never South.', 'ঠাকুর এই ঘরের উত্তর-পূর্ব দিকে বসান, যাতে পুজোর সময় পূর্ব বা উত্তরমুখী হন, দক্ষিণমুখী কখনও নয়।', 'Tradition is strict about not praying facing South, so the altar is turned first.', 'বাস্তু মতে দক্ষিণমুখী হয়ে পুজো এড়িয়ে চলা হয়, তাই আগে ঠাকুরের আসনের দিক ঠিক করুন।'],
  [['Pooja room'], 'SW WSW', '', 'free', 'Keep the altar on the North-east side of this room, and keep heavy storage out of the pooja room.', 'ঠাকুরের আসন এই ঘরের উত্তর-পূর্ব দিকে রাখুন, আর ঠাকুরঘরে ভারী জিনিস রাখবেন না।', 'Tradition keeps the {Z} for heavy things and the head of the family, not for prayer.', 'বাস্তু মতে {Z} দিক ভারী জিনিস ও বাড়ির কর্তার জন্য, পুজোর জন্য নয়।'],
  [['Pooja room'], 'SE ESE', '', 'free', 'Keep the lamp lit in the South-east corner of this room, and face East while praying.', 'এই ঘরের দক্ষিণ-পূর্ব কোণে প্রদীপ জ্বালিয়ে রাখুন, আর পূর্বমুখী হয়ে পুজো করুন।', 'Tradition links the {Z} with fire, and accepts an altar here mainly with the lamp kept lit, as for Durga worship.', 'বাস্তু মতে {Z} দিক আগুনের সঙ্গে যুক্ত; এখানে ঠাকুরের আসন মূলত প্রদীপ জ্বালিয়ে, যেমন দুর্গাপুজোয়, মানা হয়।'],
  [['Pooja room'], 'NW WNW NNW', '', 'free', 'Keep the altar on the North-east side of this room facing East, and keep the pooja place uncluttered.', 'ঠাকুরের আসন এই ঘরের উত্তর-পূর্ব দিকে পূর্বমুখী করে রাখুন, আর জায়গাটি গোছানো রাখুন।', 'Tradition sees the {Z} as a restless, moving zone, so the altar is kept steady on its North-east side.', 'বাস্তু মতে {Z} দিক অস্থির, তাই ঠাকুরের আসন ঘরের উত্তর-পূর্ব দিকে স্থির রাখা হয়।'],
  [['Pooja room'], '', '', 'free', 'Make sure the altar is not on a wall shared with a toilet, and not under the stairs.', 'দেখে নিন ঠাকুরের আসন যেন টয়লেটের লাগোয়া দেওয়ালে বা সিঁড়ির নিচে না থাকে।', 'Tradition keeps the altar away from the toilet wall and from under the stairs.', 'বাস্তু মতে ঠাকুরের আসন টয়লেটের দেওয়াল ও সিঁড়ির নিচ থেকে দূরে রাখা হয়।'],
  // Bedrooms
  [BEDS, NEQ, '', 'free', 'Keep heavy wardrobes off the North-east wall of this room: put them on the South or West wall.', 'ভারী আলমারি এই ঘরের উত্তর-পূর্বের দেওয়াল থেকে সরিয়ে দক্ষিণ বা পশ্চিমের দেওয়ালে রাখুন।', 'Tradition keeps the {Z} light and open, and advises couples not to sleep here.', 'বাস্তু মতে {Z} দিক হালকা ও খোলা রাখা হয়, দম্পতির শোয়ার জন্য এই দিক এড়িয়ে চলা হয়।'],
  [BEDS, 'SE ESE SSE', '', 'free', 'Keep the bed in the South-west part of this room with your head to the South, away from heaters, the inverter and charging points.', 'খাট এই ঘরের দক্ষিণ-পশ্চিম দিকে রাখুন, মাথা দক্ষিণে; হিটার, ইনভার্টার ও চার্জিং পয়েন্ট থেকে দূরে।', 'Tradition links the {Z} with fire and restless sleep, so heat and gadgets are kept away from the bed.', 'বাস্তু মতে {Z} দিক আগুন ও অস্থির ঘুমের সঙ্গে যুক্ত, তাই গরম ও বৈদ্যুতিক জিনিস খাট থেকে দূরে রাখা হয়।'],
  [BEDS, 'SSW', '', 'free', 'Keep the bed in the South-west part of this room, head to the South, and keep the room bright and aired by day.', 'খাট এই ঘরের দক্ষিণ-পশ্চিম দিকে রাখুন, মাথা দক্ষিণে, আর দিনের বেলা ঘর আলো-হাওয়াযুক্ত রাখুন।', 'Tradition links the {Z} with spending and letting go, a zone advised against for sleep.', 'বাস্তু মতে {Z} দিক খরচ ও বর্জনের সঙ্গে যুক্ত, শোয়ার জন্য এই দিক এড়িয়ে চলা হয়।'],
  [BEDS, 'WNW', '', 'free', 'Open the curtains and windows by day so this room stays bright and fresh, and clear out things you no longer use.', 'দিনের বেলা পর্দা ও জানালা খুলে রাখুন যাতে ঘর আলোময় ও ঝরঝরে থাকে, আর অপ্রয়োজনীয় জিনিস সরিয়ে ফেলুন।', 'Tradition links the {Z} with low mood, so a bedroom here is kept light, clean and airy.', 'বাস্তু মতে {Z} দিক মন খারাপের সঙ্গে যুক্ত, তাই এখানে শোবার ঘর হালকা, পরিষ্কার ও হাওয়াযুক্ত রাখা হয়।'],
  [['Master bedroom'], 'NW NNW', '', 'free', 'Keep the bed on the South-west side of this room, with your head to the South.', 'খাট এই ঘরের দক্ষিণ-পশ্চিম দিকে রাখুন, মাথা দক্ষিণে।', 'Tradition sees the {Z} as a room for guests or grown daughters; the head of the house is steadiest in the South-west.', 'বাস্তু মতে {Z} দিক অতিথি বা বড় মেয়েদের জন্য; বাড়ির কর্তার জন্য দক্ষিণ-পশ্চিমই সবচেয়ে ভালো।'],
  [["Children's bedroom", 'Guest bedroom'], 'SW S SSE', '', 'free', 'Set the study table or desk so it faces East or North.', 'পড়ার টেবিল এমনভাবে রাখুন যাতে পূর্ব বা উত্তরমুখী হয়ে বসা যায়।', 'Tradition keeps the {Z} for the head of the family; children are better in an East, North or North-east room.', 'বাস্তু মতে {Z} দিক বাড়ির কর্তার জন্য; ছোটদের জন্য পূর্ব, উত্তর বা উত্তর-পূর্বের ঘর ভালো।'],
  [BEDS, 'C', '', 'free', 'Keep the middle of this room open, with the bed against the South or West wall.', 'ঘরের মাঝখান ফাঁকা রাখুন, খাট দক্ষিণ বা পশ্চিমের দেওয়ালের দিকে রাখুন।', 'Tradition keeps the centre of the home open, not for sleeping.', 'বাস্তু মতে বাড়ির মাঝখান খোলা রাখা হয়, শোয়ার জন্য নয়।'],
  // Living room
  [['Living room'], 'SW SSW WSW', '', 'free', 'Make the South-west corner the heaviest part of this room with the big sofa or a cabinet, and keep the North-east corner open.', 'বড় সোফা বা ক্যাবিনেট রেখে এই ঘরের দক্ষিণ-পশ্চিম কোণ সবচেয়ে ভারী করুন, আর উত্তর-পূর্ব কোণ খোলা রাখুন।', 'Tradition wants the {Z} heavy and quiet, which suits sitting less than a bedroom or store.', 'বাস্তু মতে {Z} দিক ভারী ও শান্ত থাকা দরকার; বসার ঘরের চেয়ে শোবার ঘর বা স্টোর এখানে বেশি মানায়।'],
  [['Living room'], 'SE ESE SSE', '', 'free', 'Put the TV and other electrical things in the South-east corner, and seat the family facing East or North.', 'টিভি ও অন্য বৈদ্যুতিক জিনিস দক্ষিণ-পূর্ব কোণে রাখুন, আর সবাই যেন পূর্ব বা উত্তরমুখী হয়ে বসেন।', 'Tradition links the {Z} with fire, so electrical things go here and the seats face away from it.', 'বাস্তু মতে {Z} দিক আগুনের সঙ্গে যুক্ত, তাই বৈদ্যুতিক জিনিস এখানে আর বসার মুখ উল্টো দিকে।'],
  [['Living room'], 'S', '', 'free', 'Keep the main seating on the South and West walls, so everyone sits facing North or East.', 'প্রধান বসার জায়গা দক্ষিণ ও পশ্চিমের দেওয়ালে রাখুন, যাতে সবাই উত্তর বা পূর্বমুখী হয়ে বসেন।', 'Tradition prefers the living room in the North or East; in the South, the seating is turned to face those sides.', 'বাস্তু মতে বসার ঘর উত্তর বা পূর্বে ভালো; দক্ষিণে থাকলে বসার মুখ সেই দিকে ঘুরিয়ে দেওয়া হয়।'],
  [['Living room'], 'WNW', '', 'free', 'Keep this room bright and airy: open the windows by day and clear out unused things.', 'ঘর আলো-হাওয়াযুক্ত রাখুন: দিনের বেলা জানালা খুলে রাখুন, অপ্রয়োজনীয় জিনিস সরিয়ে ফেলুন।', 'Tradition links the {Z} with low mood, so the room is kept light and open.', 'বাস্তু মতে {Z} দিক মন খারাপের সঙ্গে যুক্ত, তাই ঘর হালকা ও খোলা রাখা হয়।'],
  // Dining
  [['Dining'], 'SW SSW', '', 'free', 'Seat the family facing East or North, with the table close to the kitchen.', 'খাবার টেবিল রান্নাঘরের কাছে রাখুন, আর সবাই যেন পূর্ব বা উত্তরমুখী হয়ে বসেন।', 'Tradition keeps the {Z} for rest and heavy things, and wants the dining place next to the kitchen.', 'বাস্তু মতে {Z} দিক বিশ্রাম ও ভারী জিনিসের জন্য, আর খাবার জায়গা রান্নাঘরের পাশে থাকা ভালো।'],
  [['Dining'], 'WNW', '', 'free', 'Keep the dining area bright and airy, away from the toilet wall.', 'খাবার জায়গা আলো-হাওয়াযুক্ত রাখুন, টয়লেটের দেওয়াল থেকে দূরে।', 'Tradition links the {Z} with low mood, and keeps the dining table away from the toilet.', 'বাস্তু মতে {Z} দিক মন খারাপের সঙ্গে যুক্ত, আর খাবার টেবিল টয়লেট থেকে দূরে রাখা হয়।'],
  [['Dining'], 'C', '', 'free', 'Move the table off the very middle of the home if the space allows, so the centre stays open.', 'জায়গা থাকলে টেবিল বাড়ির একেবারে মাঝখান থেকে সরিয়ে দিন, যাতে মাঝখান খোলা থাকে।', 'Tradition keeps the centre of the home open.', 'বাস্তু মতে বাড়ির মাঝখান খোলা রাখা হয়।'],
  // Staircase
  [['Staircase'], NEQ, '', 'free', 'Keep heavy things off these stairs and the landing, and keep the area clean.', 'সিঁড়ি ও ল্যান্ডিংয়ে ভারী জিনিস রাখবেন না, জায়গাটি পরিষ্কার রাখুন।', 'Tradition wants the {Z} as light and open as possible, and advises against stairs here.', 'বাস্তু মতে {Z} দিক যতটা সম্ভব হালকা ও খোলা রাখা হয়, এখানে সিঁড়ি এড়িয়ে চলা হয়।'],
  [['Staircase'], NEQ + ' E ESE', '', 'low', 'Fit a bright light on the stairs and the landing.', 'সিঁড়ি ও ল্যান্ডিংয়ে একটি উজ্জ্বল আলো লাগান।', 'Tradition keeps stairs outside the South and West light, bright and clear.', 'বাস্তু মতে দক্ষিণ ও পশ্চিমের বাইরে সিঁড়ি থাকলে তা হালকা ও আলোকিত রাখা হয়।'],
  [['Staircase'], 'C', '', 'free', 'Keep the area around the stairs open, with nothing heavy stored near them.', 'সিঁড়ির চারপাশ খোলা রাখুন, কাছে ভারী জিনিস রাখবেন না।', 'Tradition keeps the centre of the home free of stairs and weight.', 'বাস্তু মতে বাড়ির মাঝখানে সিঁড়ি ও ভারী জিনিস এড়িয়ে চলা হয়।'],
  // Study
  [['Study'], 'SSW WNW', '', 'free', 'Put the desk near a window so this room stays bright, with the bookshelf on the East or North wall.', 'পড়ার টেবিল জানালার কাছে রাখুন যাতে ঘর আলোময় থাকে, আর বইয়ের তাক পূর্ব বা উত্তরের দেওয়ালে।', 'Tradition links the {Z} with {T}, a zone advised against for study.', 'বাস্তু মতে {Z} দিকের বিষয় {T}; পড়াশোনার জন্য এই দিক এড়িয়ে চলা হয়।'],
  [['Study'], 'SE SSE S', '', 'free', 'Place the desk so you sit facing East or North, with your back to the South wall.', 'টেবিল এমনভাবে রাখুন যাতে পূর্ব বা উত্তরমুখী হয়ে বসেন, পিঠ দক্ষিণের দেওয়ালের দিকে।', 'Tradition prefers study in the East or North-east; in the {Z}, the desk is turned to face those sides.', 'বাস্তু মতে পড়ার জন্য পূর্ব বা উত্তর-পূর্ব ভালো; {Z} দিকে থাকলে টেবিলের মুখ সেই দিকে ঘোরানো হয়।'],
  [['Study'], 'NW NNW', '', 'free', 'Keep the desk on the South-west side of the room, facing East or North.', 'টেবিল ঘরের দক্ষিণ-পশ্চিম দিকে রাখুন, পূর্ব বা উত্তরমুখী করে।', 'Tradition sees the {Z} as a moving zone, so the desk is kept on the room\'s steadiest side.', 'বাস্তু মতে {Z} দিক অস্থির, তাই টেবিল ঘরের সবচেয়ে স্থির দিকে রাখা হয়।'],
  [['Study'], 'C', '', 'free', 'Keep the centre of the room open, with the desk against the South or West wall facing North or East.', 'ঘরের মাঝখান খোলা রাখুন, টেবিল দক্ষিণ বা পশ্চিমের দেওয়ালে, উত্তর বা পূর্বমুখী করে।', 'Tradition keeps the centre of the home open.', 'বাস্তু মতে বাড়ির মাঝখান খোলা রাখা হয়।'],
  // Store, balcony, locker, services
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
// A free swap: another bedroom of this home sits in a better zone for this room's use.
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
// The tips for one room: a free swap if there is one, then the tips for its own zone and rating, then the general tips for the room.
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
  // leave out a general tip that a zone tip already covers (head to the South, a shut toilet door, the stove's corner)
  const has = re => out.slice(0, zoneTips).some(f => re.test(f[1]));
  out.push(...(FX[key] || []).filter(f => !(/^Sleep with your head/.test(f[1]) && has(/head to the South/)) && !(/door shut/.test(f[1]) && has(/door shut/)) && !(/^Set the stove/.test(f[1]) && has(/South-east (end|wall)/))));
  const seen = new Set();
  return capFx(out.filter(f => !seen.has(f[1]) && seen.add(f[1])));
}
// Atish's own headings and lines for the three cost groups (25 Dec 2026).
const TIERS = [
  ['free', 'No Extra Spending Required', 'কোনও টাকা খরচ করতে হবে না', 'Simply rearrange your existing furniture or items.', 'শুধু বাড়ির আসবাবপত্র বা জিনিসপত্রের অবস্থান পরিবর্তন করুন।'],
  ['low', 'Likely Cost: Up to ₹500', 'সম্ভাব্য খরচ: ₹500 পর্যন্ত', 'This change can most likely be made within ₹500.', 'সাধারণত ₹500-এর মধ্যেই এই পরিবর্তন করা সম্ভব।'],
  ['mid', 'Likely Cost: ₹1,000–₹5,000', 'সম্ভাব্য খরচ: ₹1,000–₹5,000', 'This change can most likely be made within this budget.', 'সাধারণত এই বাজেটের মধ্যেই এই পরিবর্তন করা সম্ভব।']
];
// Vastu score out of 100 (Atish asked for it on 25 Dec 2026). Each placed room earns points by its verdict:
// Best 100, Good 80, Doubtful 50, Avoid 20. The front door and each serious fault count twice. Score = weighted average, rounded.
// Points off: what each room takes away from 100 (rounded so they add up to 100 minus the score).
// Score after the fixes: see stepAfter (Doubtful rooms and the front door one step; Avoid rooms only by moving).
const SC_PTS = {best: 100, ok: 80, none: 50, avoid: 20};
const STEP_UP = {avoid: 'none', none: 'ok', ok: 'ok', best: 'best'};
// points a change adds to the score out of 100, for the "How your score can improve" table
const ptsText = (g, up) => up || g > 0 ? tr(`+${g} ${g === 1 ? 'point' : 'points'}`, `+${g} নম্বর`) : tr('+0 points until moved', 'না সরানো পর্যন্ত +0 নম্বর');
// Atish, 26 Dec 2026: small changes lift a Doubtful room to Good, and the front door one step (most doors are fixed).
// A room rated Avoid stays Avoid until it is moved, so it counts the same in the score after the changes.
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
    // points each place adds after the changes (Atish, 26 Dec 2026: show numbers); split so they add up to after minus now
    const gRaw = parts.map(p => (SC_PTS[stepAfter(p)] - SC_PTS[p.v]) * p.w / W), gain = gRaw.map(Math.floor);
    let gl = (after - n) - gain.reduce((a, b) => a + b, 0);
    gRaw.map((r, i) => [r - gain[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (gl > 0 && gRaw[i] > 0) { gain[i]++; gl--; } });
    return {n, after, off, offBy, gain, gRaw};
  } finally { H = keep; }
}
const scoreOf = h => scoreInfo(h).n;
const offLine = si => si.off.length ? tr('Points off: ', 'কোথায় নম্বর কমেছে: ') + si.off.map(o => `${o.name} −${o.pts}`).join(', ') + tr('.', '।') : tr('No points off: every room sits in a good place.', 'কোনও নম্বর কমেনি: সব ঘর ভালো জায়গায় আছে।');
const afterLine = si => si.after > si.n ? tr(`Score that can be obtained: ${si.after}/100, with the changes suggested in this report.`, `এই রিপোর্টের পরামর্শ অনুযায়ী পরিবর্তন করলে বাস্তু স্কোর ${si.after}/100 পর্যন্ত বাড়তে পারে।`) : '';
// Fixes for one home, grouped by cost. The same fix for two rooms is listed once, naming both rooms.
function fixGroups(h) {
  const keep = H; H = h;
  try {
    const {items, di} = results(), at = it => it.z === 'C' ? tr('centre', 'মাঝখান') : zn(it.z);
    const who = [];
    if (di.v === 'avoid' || di.v === 'none') who.push({name: tr('Front door', 'সদর দরজা'), fx: doorFixes(di)});
    items.filter(i => i.v === 'avoid' || i.v === 'none').forEach(i => who.push({name: `${i.name} (${at(i)})`, fx: fixesFor(i, items)}));
    return TIERS.map(([k, en, bn, sen, sbn]) => {
      const m = new Map();
      who.forEach(w => w.fx.filter(f => f[0] === k).forEach(f => { const e = m.get(f[1]) || {t: tr(f[1], f[2]), why: tr(f[3], f[4]), rooms: []}; e.rooms.push(w.name); m.set(f[1], e); }));
      return {h: tr(en, bn), sub: tr(sen, sbn), lines: [...m.values()]};
    }).filter(g => g.lines.length);
  } finally { H = keep; }
}
const scoreLabel = n => n >= 85 ? tr('Very good', 'খুব ভালো') : n >= 70 ? tr('Good', 'ভালো') : n >= 50 ? tr('Fair', 'মোটামুটি') : tr('Several places to correct', 'কয়েকটি জায়গা সংশোধন করার মত');
const scoreV = n => n >= 85 ? 'best' : n >= 70 ? 'ok' : n >= 50 ? 'none' : 'avoid';
function summaryOf(h) {
  const keep = H; H = h;
  try { const {items, di} = results(); const n = v => items.filter(i => i.v === v).length + (di.v === v); return {g: n('best') + n('ok'), f: n('none'), l: n('avoid'), best: n('best'), ok: n('ok'), none: n('none'), avoid: n('avoid')}; }
  finally { H = keep; }
}
$('savedList').addEventListener('click', e => {
  const o = e.target.closest('[data-open]'), d = e.target.closest('[data-del]'), k = e.target.closest('[data-cmp]');
  if (k) {
    const homes = S.homes.filter(h => h.unlocked && h.rooms.length && h.facing != null);
    if (k.dataset.cmp === 'pdf') makePdf(k, () => compareModel(homes), cmpNo(homes)).then(() => emailCompare(homes, pdfFile));
    else copyText(reportTextFrom(compareModel(homes)));
    return;
  }
  if (o) { H = S.homes.find(h => h.id === o.dataset.open); S.cur = H.id; show(H.facing == null ? (H.kind ? 'dir' : 'kind') : H.rooms.length ? 'result' : 'rooms'); }
  if (d) {
    if (d.dataset.armed) { S.homes = S.homes.filter(h => h.id !== d.dataset.del); if (S.cur === d.dataset.del) { S.cur = null; H = null; } saveNow(); renderHome(); toast(tr('Deleted', 'মুছে ফেলা হল')); }
    else { d.dataset.armed = 1; d.textContent = tr('Tap again to delete', 'মুছতে আবার চাপুন'); }
  }
});
$('go').onclick = () => { H = blankHome(); S.homes.push(H); S.cur = H.id; show('kind'); };
$('restart').onclick = () => {
  const b = $('restart');
  if (!b.dataset.armed) { b.dataset.armed = 1; b.textContent = tr('Tap again to start over', 'নতুন করে শুরু করতে আবার চাপুন'); setTimeout(() => { delete b.dataset.armed; b.textContent = tr('Start over', 'নতুন করে শুরু'); }, 4000); return; }
  delete b.dataset.armed; b.textContent = tr('Start over', 'নতুন করে শুরু');
  if (H && !H.rooms.length && H.facing == null) S.homes = S.homes.filter(h => h !== H);
  H = null; S.cur = null; show('home');
};

/* ----- kind ----- */
function renderKind() {
  document.querySelectorAll('#kinds button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === H.kind));
  $('hname').value = H.name || '';
  $('kindNext').disabled = !H.kind;
}
$('kinds').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; H.kind = b.dataset.k; renderKind(); save(); });
$('hname').addEventListener('input', () => { H.name = $('hname').value.trim(); save(); });
$('kindBack').onclick = () => show('home');
$('kindNext').onclick = () => show('dir');

/* ----- direction ----- */
const AGREE = 10; // degrees two readings may differ
let sens = {on: false, src: 'none', hist: [], flat: true, gotAny: false, timer: null, ev: null};
const mobile = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent);
function onOri(e) {
  let h = null;
  const beta = e.beta || 0, gamma = e.gamma || 0;
  if (e.webkitCompassHeading != null) { if (e.webkitCompassHeading < 0) return; h = e.webkitCompassHeading; }
  else if ((e.type === 'deviceorientationabsolute' || e.absolute) && e.alpha != null) {
    const scr = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    h = norm(-e.alpha + scr);
  } else return;
  const first = !sens.gotAny; sens.gotAny = true; sens.src = 'live';
  sens.flat = Math.abs(beta) < 35 && Math.abs(gamma) < 35;
  const now = Date.now(); sens.hist.push([now, h]);
  while (sens.hist.length && now - sens.hist[0][0] > 1500) sens.hist.shift();
  drawLive();
  if (first) renderDir();
}
let lastDraw = 0;
function drawLive() {
  const now = Date.now(); if (now - lastDraw < 80) return; lastDraw = now;
  const l = sens.hist.map(x => x[1]); if (!l.length) return;
  const m = cmean(l), sp = spread(l);
  $('needleG').setAttribute('transform', `rotate(${-m} 50 50)`);
  $('now').textContent = dirName(m) + ' · ' + Math.round(m) + '°';
  $('sensorMsg').textContent = !sens.flat ? tr('Hold the phone flat, like a plate.', 'ফোনটি থালার মতো সমান করে ধরুন।') : sp > 6 ? tr('Hold still for a moment…', 'ফোনটি একটু না নড়িয়ে ধরুন…') : tr('Steady. Tap Save when the top of the phone points away from the door.', 'ঠিক আছে। ফোনের মাথা দরজা থেকে উল্টো দিকে থাকলে সেভ চাপুন।');
}
async function startSensor() {
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const r = await DeviceOrientationEvent.requestPermission();
      if (r !== 'granted') { noSensor(pair('The compass was not allowed. On iPhone: close this page, open it again and tap Allow. Or choose the direction by hand below.', 'কম্পাস চালানোর অনুমতি দেওয়া হয়নি। iPhone হলে: পেজটি বন্ধ করে আবার খুলুন আর Allow চাপুন। নইলে নিচে নিজে দিক বেছে নিন।')); return; }
    }
  } catch { noSensor(pair('This page could not use the compass. Choose the direction by hand below.', 'এই পেজ কম্পাস চালাতে পারল না। নিচে নিজে দিক বেছে নিন।')); return; }
  sensNote = null; sens = {on: true, src: 'none', hist: [], flat: true, gotAny: false, timer: null, ev: 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation'};
  addEventListener(sens.ev, onOri);
  $('sensorStart').hidden = true;
  $('sensorMsg').textContent = tr('Starting the compass…', 'কম্পাস চালু হচ্ছে…');
  sens.timer = setTimeout(() => {
    if (!sens.gotAny) { stopSensor(); noSensor(mobile ? pair('No compass is reaching this page on this phone. Choose the direction by hand below.', 'এই ফোনে কম্পাস এই পেজে কাজ করছে না। নিচে নিজে দিক বেছে নিন।') : pair('The compass works on a phone. Open this page on your phone, or choose the direction by hand below.', 'কম্পাস ফোনে কাজ করে। পেজটি আপনার ফোনে খুলুন, নইলে নিচে নিজে দিক বেছে নিন।')); }
    else renderDir();
  }, 2500);
}
function stopSensor() { if (sens.ev) removeEventListener(sens.ev, onOri); clearTimeout(sens.timer); sens.on = false; sens.ev = null; }
let sensNote = null;
const pair = (en, bn) => [en, bn];
function noSensor(p) { sensNote = p; const m = tr(...p); $('sensorStart').hidden = false; $('sensorStart').textContent = tr('Try the compass again', 'আবার কম্পাস চালান'); $('sensorStart').dataset.retry = 1; $('take').hidden = true; $('sensorMsg').textContent = m; $('manualBox').open = true; }
$('sensorStart').onclick = startSensor;
$('take').onclick = () => {
  const l = sens.hist.map(x => x[1]);
  if (!l.length) { toast(tr('Waiting for the compass…', 'কম্পাসের জন্য অপেক্ষা করছি…')); return; }
  if (!sens.flat) { toast(tr('Hold the phone flat first.', 'আগে ফোনটি সমান করে ধরুন।')); return; }
  if (spread(l) > 8) { toast(tr('Hold still for a moment, then tap again.', 'ফোনটি একটু না নড়িয়ে ধরুন, তারপর আবার চাপুন।')); return; }
  H.readings.push(Math.round(cmean(l)));
  H.manual = null; decide(); save(); renderDir();
  if (navigator.vibrate) navigator.vibrate(30);
};
function decide() {
  const r = H.readings; H.facing = null; H.method = ''; H.dirNote = '';
  if (r.length < 2) return;
  if (r.length === 2) { if (Math.abs(diff(r[0], r[1])) <= AGREE) { H.facing = Math.round(cmean(r)); H.method = 'compass'; } return; }
  // three or more: use the closest pair
  let best = null;
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) { const d = Math.abs(diff(r[i], r[j])); if (!best || d < best.d) best = {d, i, j}; }
  if (best.d <= AGREE) { H.facing = Math.round(cmean([r[best.i], r[best.j]])); H.method = 'compass'; H.dirNote = 'outlier'; }
}
function renderDir() {
  $('flatNote').hidden = H.kind === 'build';
  const r = H.readings, n = r.length;
  $('reads').innerHTML = r.map((d, i) => `<li><span>${tr('Reading', 'মাপ')} ${i + 1}</span><b>${dirName(d)} · ${d}°</b></li>`).join('');
  const live = sens.on && sens.gotAny;
  const done = H.facing != null;
  $('take').hidden = !live || done || n >= 4;
  $('take').textContent = tr('Save reading ' + (n + 1), (n + 1) + ' নম্বর মাপ সেভ করুন');
  $('sensorStart').hidden = live || done;
  if (!live && !done) $('sensorStart').textContent = $('sensorStart').dataset.retry ? tr('Try the compass again', 'আবার কম্পাস চালান') : tr('Start the compass', 'কম্পাস চালু করুন');
  $('mismatch').hidden = true;
  if (!done && n >= 2) {
    const d = n === 2 ? Math.abs(diff(r[0], r[1])) : null;
    $('mismatch').hidden = false;
    $('mismatch').innerHTML = n === 2
      ? tr(`<b>The two readings differ by ${Math.round(d)}°.</b> Steel, cars, wires or a phone cover with a magnet can pull the compass. Move a few steps further from the building and save a third reading.`, `<b>দুটি মাপে ${Math.round(d)}° তফাত হচ্ছে।</b> লোহা, গাড়ি, তার বা চুম্বক লাগানো ফোন কভার কম্পাসকে টেনে নিতে পারে। বিল্ডিং থেকে কয়েক পা দূরে সরে গিয়ে তিন নম্বর মাপটি সেভ করুন।`)
      : n < 4 ? tr(`<b>The readings still don't agree.</b> Take off any magnetic phone cover, move further from cars and steel, and save one more reading.`, `<b>মাপগুলি এখনও মিলছে না।</b> চুম্বক লাগানো ফোন কভার থাকলে খুলে ফেলুন, গাড়ি আর লোহা থেকে আরও দূরে সরে আরেকটি মাপ সেভ করুন।`)
              : tr(`<b>The compass keeps giving different answers here.</b> Take the readings again further from the building, or choose the direction by hand below.`, `<b>এখানে কম্পাস বারবার আলাদা দিক দেখাচ্ছে।</b> বিল্ডিং থেকে আরও দূরে গিয়ে আবার মাপুন, নইলে নিচে নিজে দিক বেছে নিন।`);
  }
  if (n === 1 && !done) { $('mismatch').hidden = false; $('mismatch').className = 'note ok'; $('mismatch').innerHTML = tr('Reading 1 saved. Now walk two or three steps to the side, face the same way, and save reading 2.', 'প্রথম মাপ সেভ হয়েছে। এবার পাশে দু-তিন পা সরে যান, একই দিকে মুখ করে দাঁড়ান, আর দ্বিতীয় মাপটি সেভ করুন।'); }
  else $('mismatch').className = 'note warn';
  $('dirDone').hidden = !done;
  if (done) $('dirDone').innerHTML = `<b>${tr(`Your front door faces ${dirName(H.facing)} (${H.facing}°).`, `আপনার সদর দরজা ${dirName(H.facing)} মুখী (${H.facing}°)।`)}</b><br>${H.method === 'hand' ? tr('Chosen by hand.', 'নিজে নির্বাচন করা।') : n === 2 ? tr('Both readings agree.', 'দুটি মাপই মিলেছে।') : H.dirNote ? tr('One reading did not match the others and was left out.', 'একটি মাপ বাকিগুলির সঙ্গে মেলেনি, তাই সেটি বাদ দেওয়া হয়েছে।') : ''}`;
  $('redo').hidden = !(n || H.method === 'hand');
  $('dirNext').disabled = !done;
  if (done) stopSensor();
}
$('redo').onclick = () => { H.readings = []; H.facing = null; H.method = ''; H.manual = null; save(); delete $('sensorStart').dataset.retry; renderDir(); };
// by hand
let pick = 90;
const paintGrid = () => { $('grid8').innerHTML = D8.map(([k, d]) => `<button data-d="${d}">${zn(k)}</button>`).join(''); };
paintGrid();
const paintPick = () => { $('fine').value = pick; $('fineOut').textContent = dirName(pick) + ', ' + pick + '°'; document.querySelectorAll('#grid8 button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === pick)); };
$('grid8').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { pick = +b.dataset.d; paintPick(); } });
$('fine').addEventListener('input', () => { pick = +$('fine').value; paintPick(); });
$('useManual').onclick = () => { H.facing = pick; H.method = 'hand'; H.manual = pick; H.readings = []; stopSensor(); save(); renderDir(); toast(tr('Direction saved', 'দিক সেভ হয়েছে')); };
paintPick();
$('dirBack').onclick = () => show('kind');
$('dirNext').onclick = () => show('rooms');

/* ----- rooms board ----- */
const board = $('board'), svg = $('svg');
let BW = 300, BH = 360, sel = null, showAll = false;
const PAD = 0.1; // space around the outline for direction letters
function frameFor(h) {
  // returns [x0,y0,x1,y1] in board fractions
  if (h.shape === 'plan' && h.frame) return h.frame;
  const aw = BW * (1 - 2 * PAD), ah = BH * (1 - 2 * PAD - 0.03);
  const ratio = h.dim ? Math.min(4, Math.max(0.25, h.dim.d / h.dim.w)) : h.prop === 'wide' ? 0.66 : h.prop === 'deep' ? 1.5 : 1; // depth / width
  let w = aw, hh = aw * ratio; if (hh > ah) { hh = ah; w = ah / ratio; }
  const x0 = (BW - w) / 2 / BW, y0 = (BH * (1 - 0.03) - hh) / 2 / BH;
  return [x0, y0, x0 + w / BW, y0 + hh / BH];
}
const CUT = 0.45;
function cutRect(h, f) { // the missing corner of the L, board fractions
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
// direction of a board point, seen from the centre of the home
const up = () => norm(H.facing + 180); // the top of the screen
function bearingAt(x, y, f) { const [cx, cy] = centreOf(H, f); const dx = (x - cx) * BW, dy = (y - cy) * BH; return norm(up() + Math.atan2(dx, -dy) / R); }
function placeInfo(r) {
  const f = frameFor(H);
  if (!inside(H, f, r.x, r.y)) return {v: 'out', z: null};
  const [cx, cy] = centreOf(H, f), w = f[2] - f[0], hh = f[3] - f[1];
  if (Math.abs(r.x - cx) < w / 6 && Math.abs(r.y - cy) < hh / 6) return {v: rate(r.type, 'C'), z: 'C'};
  const b = bearingAt(r.x, r.y, f), z = zoneOf(b);
  const off = norm(b + 11.25) % 22.5; // 0..22.5 inside the zone
  let near = null;
  if (off < 3.5) near = Z16[(Z16.indexOf(z) + 15) % 16]; else if (off > 19) near = Z16[(Z16.indexOf(z) + 1) % 16];
  const res = {v: rate(r.type, z), z, b};
  if (near) { res.near = near; res.nearV = rate(r.type, near); }
  return res;
}
function doorInfo() {
  // the bottom wall faces H.facing; read the door's part of that wall (9 parts, corners shared)
  const c = Math.round(H.facing / 90) % 4;          // 0 N, 1 E, 2 S, 3 W
  const w = (c + 3) % 4;                            // order E, S, W, N
  const s = 1 - H.door;                             // clockwise runs right to left along the bottom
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
const roomLabel = r => { const same = H.rooms.filter(o => o.type === r.type); const n = same.length > 1 ? ' ' + (same.indexOf(r) + 1) : ''; return rnShort(r.type) + n; };
const fullLabel = r => { const same = H.rooms.filter(o => o.type === r.type); return rn(r.type) + (same.length > 1 ? ' ' + (same.indexOf(r) + 1) : ''); };

function renderRooms() {
  document.querySelectorAll('#shapes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.sh === H.shape));
  document.querySelectorAll('#props button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === 'flip' ? !!H.flip : !H.dim && b.dataset.p === H.prop));
  if (document.activeElement !== $('dimW') && document.activeElement !== $('dimD')) { $('dimW').value = H.dim ? ftIn(H.dim.w) : ''; $('dimD').value = H.dim ? ftIn(H.dim.d) : ''; }
  $('dimClear').hidden = !H.dim; if (H.dim) $('dims').open = true;
  $('props').hidden = H.shape === 'plan'; $('flipBtn').hidden = H.shape !== 'L';
  $('planTools').hidden = H.shape !== 'plan'; $('planHelp').hidden = H.shape !== 'plan' || !H.plan;
  const names = Object.keys(ROOMS), list = showAll ? names : names.slice(0, FIRST);
  $('tray').innerHTML = list.map(t => { const n = H.rooms.filter(r => r.type === t).length; return `<button class="chip" data-t="${esc(t)}">+ ${esc(rn(t))}${n ? ` <small>×${n}</small>` : ''}</button>`; }).join('');
  $('moreRooms').textContent = showAll ? tr('Fewer rooms', 'কম ঘর দেখান') : tr('More rooms (store, study, tanks, parking…)', 'আরও ঘর (স্টোর, পড়ার ঘর, ট্যাঙ্ক, পার্কিং…)');
  $('roomsNext').disabled = !H.rooms.length;
  const needDoor = !H.doorSet && !H.unlocked;
  $('doorHint').hidden = !needDoor; $('doorHint').textContent = tr('Mark your front door: drag the gold "Front door" tag along the bottom wall to where your door is. If it is already in the right place, tap it once.', 'সদর দরজা চিহ্নিত করুন: নিচের দেওয়াল বরাবর সোনালি "সদর দরজা" চিহ্নটি টেনে আপনার দরজার জায়গায় বসান। যদি আগে থেকেই ঠিক জায়গায় থাকে, একবার চিহ্নটির উপর ট্যাপ করুন।');
  board.classList.toggle('needdoor', needDoor);
}
function measure() { const b = board.getBoundingClientRect(); if (b.width > 0 && b.height > 0) { BW = b.width; BH = b.height; } } // keep the last size when the board is hidden (only the 5:6 shape matters)
function drawBoard(skipTokens) {
  if ($('s-rooms').hidden || !H || H.facing == null) return;
  if (!board.getBoundingClientRect().width) return; measure();
  const f = frameFor(H), X = v => v * BW, Y = v => v * BH;
  const [cx, cy] = centreOf(H, f), c = cutRect(H, f);
  const pts = c ? (H.flip
      ? [[f[0], c[3]], [c[2], c[3]], [c[2], f[1]], [f[2], f[1]], [f[2], f[3]], [f[0], f[3]]]
      : [[f[0], f[1]], [c[0], f[1]], [c[0], c[3]], [f[2], c[3]], [f[2], f[3]], [f[0], f[3]]])
    : [[f[0], f[1]], [f[2], f[1]], [f[2], f[3]], [f[0], f[3]]];
  const poly = pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ');
  const far = Math.hypot(BW, BH);
  const ray = (deg, len) => { const a = (deg - up()) * R; return [X(cx) + Math.sin(a) * len, Y(cy) - Math.cos(a) * len]; };
  let lines = '';
  for (let k = 0; k < 16; k++) { const p = ray(11.25 + k * 22.5, far); lines += `<line x1="${X(cx)}" y1="${Y(cy)}" x2="${p[0]}" y2="${p[1]}" class="b-zl"/>`; }
  let wedge = '';
  const sr = sel && H.rooms.find(r => r.id === sel);
  if (sr) { const pi = placeInfo(sr); if (pi.z && pi.z !== 'C') { const zc = Z16.indexOf(pi.z) * 22.5, a = ray(zc - 11.25, far), b2 = ray(zc + 11.25, far); wedge = `<polygon points="${X(cx)},${Y(cy)} ${a[0]},${a[1]} ${b2[0]},${b2[1]}" class="b-wedge"/>`; } }
  // direction letters around the edge
  let labs = '';
  const m = 15;
  for (const [k, d] of D8) {
    const a = (d - up()) * R, vx = Math.sin(a), vy = -Math.cos(a);
    const tx = vx > 0 ? (BW - m - X(cx)) / vx : vx < 0 ? (m - X(cx)) / vx : Infinity;
    const ty = vy > 0 ? (BH - m - Y(cy)) / vy : vy < 0 ? (m - Y(cy)) / vy : Infinity;
    const t = Math.min(tx, ty), lx = X(cx) + vx * t, ly = Y(cy) + vy * t;
    labs += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" class="b-lab${k === 'N' ? ' n' : ''}">${LANG === 'bn' ? BLAB[k] : k}</text>`;
  }
  const w = f[2] - f[0], hh = f[3] - f[1];
  const centre = `<rect x="${X(cx - w / 6)}" y="${Y(cy - hh / 6)}" width="${X(w / 3)}" height="${Y(hh / 3)}" class="b-c"/><text x="${X(cx)}" y="${Y(cy)}" class="b-small">${tr('Centre', 'মাঝখান')}</text>`;
  const isPlan = H.shape === 'plan';
  svg.setAttribute('viewBox', `0 0 ${BW} ${BH}`);
  svg.innerHTML = `<defs><clipPath id="clip"><polygon points="${poly}"/></clipPath></defs>
    ${isPlan ? '' : `<polygon points="${poly}" class="b-out"/>`}
    <g clip-path="url(#clip)">${wedge}${lines}${centre}</g>
    ${isPlan ? `<polygon points="${poly}" class="b-out plan"/>` : `<polygon points="${poly}" class="b-out" style="fill:none"/>`}
    ${labs}${dimLabels(f)}`;
  // plan image
  const img = $('planImg');
  if (isPlan && H.plan) { img.hidden = false; if (img.dataset.src !== H.planId) { img.src = H.plan; img.dataset.src = H.planId; } placePlanImg(); } else img.hidden = true;
  if (skipTokens) renderInfo(); else drawTokens(f);
}
function dimLabels(f) {
  if (!H.dim) return '';
  const X = v => v * BW, Y = v => v * BH, w = f[2] - f[0], hh = f[3] - f[1];
  const bx = X(f[0] + w * 0.27), by = Math.max(6, Y(f[1]) - 9); // back wall, away from the front door
  const rx = Math.min(BW - 6, X(f[2]) + 9), ry = Y(f[1] + hh * 0.3);
  return `<text x="${bx.toFixed(1)}" y="${by.toFixed(1)}" class="b-dim">${ftIn(H.dim.w)}</text><text x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" class="b-dim" transform="rotate(90 ${rx.toFixed(1)} ${ry.toFixed(1)})">${ftIn(H.dim.d)}</text>`;
}
function planBox() { // where the photo sits on the board, fractions
  const iw = H.planW || 1, ih = H.planH || 1, aw = BW * 0.94, ah = BH * 0.94;
  const s = Math.min(aw / iw, ah / ih), w = iw * s / BW, h = ih * s / BH;
  return [(1 - w) / 2, (1 - h) / 2, (1 + w) / 2, (1 + h) / 2];
}
function placePlanImg() { const p = planBox(), img = $('planImg'); img.style.left = p[0] * 100 + '%'; img.style.top = p[1] * 100 + '%'; img.style.width = (p[2] - p[0]) * 100 + '%'; img.style.height = (p[3] - p[1]) * 100 + '%'; }
function drawTokens(f) {
  let html = H.rooms.map(r => { const pi = placeInfo(r); return `<button class="tok ${pi.v}${r.id === sel ? ' sel' : ''}" data-id="${r.id}" style="left:${r.x * 100}%;top:${r.y * 100}%" aria-label="${esc(fullLabel(r))}: ${vt(pi.v)}">${esc(roomLabel(r))}</button>`; }).join('');
  const di = doorInfo();
  const dx = f[0] + (f[2] - f[0]) * H.door, dy = f[3];
  html += `<button class="tok door${sel === 'door' ? ' sel' : ''}" data-id="door" style="left:${dx * 100}%;top:${dy * 100}%" aria-label="${tr('Front door', 'সদর দরজা')}: ${vt(di.v)}">${tr('Front door', 'সদর দরজা')}</button>`;
  if (H.shape === 'plan' && H.plan) html += `<div class="hand" data-h="0" style="left:${f[0] * 100}%;top:${f[1] * 100}%"></div><div class="hand" data-h="1" style="left:${f[2] * 100}%;top:${f[3] * 100}%"></div>`;
  $('tokens').innerHTML = html;
  renderInfo();
}
function renderInfo() {
  const box = $('info');
  if (sel === 'door') {
    const di = doorInfo();
    const slide = tr('Slide it along the bottom wall to where your door really is.', 'নিচের দেওয়াল বরাবর সরিয়ে আপনার দরজা যেখানে আছে সেখানে আনুন।');
    const hintTxt = di.hint ? ' ' + tr(`A spot further ${di.hint} is preferred.`, di.hint === 'left' ? 'আরও বাঁদিকে হলে ভালো।' : 'আরও ডানদিকে হলে ভালো।') : '';
    box.innerHTML = `<span class="t"><b><span class="dot ${di.v}"></span>${tr('Front door', 'সদর দরজা')}: ${vt(di.v)}</b><span class="small">${slide}${hintTxt}</span></span>`;
    return;
  }
  const r = sel && H.rooms.find(x => x.id === sel);
  if (!r) { box.innerHTML = `<span class="small">${H.rooms.length ? tr('Tap a room on the plan to see its result, or add more rooms below.', 'কোনও ঘরের ফলাফল দেখতে প্ল্যানে সেটির উপর চাপুন, বা নিচ থেকে আরও ঘর যোগ করুন।') : tr('Tap a room below to add it, or drag it straight onto the plan.', 'নিচের কোনও ঘরে চাপলে সেটি যোগ হবে, বা সোজা টেনে প্ল্যানে বসান।')}</span>`; return; }
  const pi = placeInfo(r);
  const where = pi.v === 'out' ? tr('Move it inside the outline', 'বাড়ির ছকের ভিতরে আনুন') : zn(pi.z);
  const nearTxt = pi.near && pi.nearV !== pi.v ? tr(`Close to the ${ZN[pi.near]}, where it would be rated ${VT_EN[pi.nearV]}.`, `${ZNB[pi.near]} দিকের খুব কাছে। ওখানে হলে: ${VT_BN[pi.nearV]}।`) : '';
  box.innerHTML = `<span class="t"><b><span class="dot ${pi.v}"></span>${esc(fullLabel(r))}: ${where}</b><span class="small">${pi.v === 'out' ? '' : vt(pi.v) + tr('. ', '। ')}${nearTxt}</span></span><button id="delTok">${tr('Remove', 'সরান')}</button>`;
  $('delTok').onclick = () => { H.rooms = H.rooms.filter(x => x.id !== r.id); sel = null; save(); renderRooms(); drawBoard(); };
}
// adding, dragging
function freeSpot() {
  const f = frameFor(H), [cx, cy] = centreOf(H, f), w = f[2] - f[0], hh = f[3] - f[1];
  const cands = [];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) cands.push([f[0] + w * (0.15 + i * 0.233), f[1] + hh * (0.12 + j * 0.19)]);
  cands.sort((a, b) => Math.hypot(b[0] - cx, b[1] - cy) - Math.hypot(a[0] - cx, a[1] - cy));
  for (const p of cands) if (inside(H, f, p[0], p[1]) && !H.rooms.some(r => Math.abs(r.x - p[0]) < 0.14 && Math.abs(r.y - p[1]) < 0.06)) return p;
  return [cx + (Math.random() - 0.5) * w * 0.3, f[1] + hh * 0.15];
}
function sizeOf(r) { // token size as board fractions
  const el = $('tokens').querySelector(`[data-id="${r.id}"]`);
  const w = el ? el.offsetWidth : roomLabel(r).length * 7.6 + 26, h = el ? el.offsetHeight : 34;
  return [w / (BW || 300), h / (BH || 360)];
}
function clashAt(r, x, y) {
  const [w, h] = sizeOf(r);
  const f = frameFor(H), door = {id: 'door', x: f[0] + (f[2] - f[0]) * H.door, y: f[3]};
  const dw = 96 / (BW || 300), dh = 34 / (BH || 360);
  if (Math.abs(door.x - x) < (w + dw) / 2 + 0.01 && Math.abs(door.y - y) < (h + dh) / 2 + 0.01) return true;
  return H.rooms.some(q => { if (q === r) return false; const [w2, h2] = sizeOf(q); return Math.abs(q.x - x) < (w + w2) / 2 + 0.008 && Math.abs(q.y - y) < (h + h2) / 2 + 0.006; });
}
function unOverlap(r) { // nudge a room to the nearest free spot so labels never sit on each other
  measure();
  if (!clashAt(r, r.x, r.y)) return;
  const f = frameFor(H), wasIn = inside(H, f, r.x, r.y);
  for (let k = 1; k <= 20; k++) for (let a = 0; a < 16; a++) {
    const ang = a * Math.PI / 8, x = r.x + Math.cos(ang) * k * 0.015, y = r.y + Math.sin(ang) * k * 0.015;
    if (x < 0.04 || x > 0.96 || y < 0.04 || y > 0.96) continue;
    if (wasIn && !inside(H, f, x, y)) continue;
    if (!clashAt(r, x, y)) { r.x = x; r.y = y; return; }
  }
}
const toBoard = e => { const b = board.getBoundingClientRect(); return [Math.min(0.98, Math.max(0.02, (e.clientX - b.left) / b.width)), Math.min(0.98, Math.max(0.02, (e.clientY - b.top) / b.height))]; };
let drag = null;
$('tray').addEventListener('pointerdown', e => {
  const c = e.target.closest('.chip'); if (!c) return;
  drag = {kind: 'chip', type: c.dataset.t, x0: e.clientX, y0: e.clientY, id: e.pointerId, r: null, el: c};
  try { c.setPointerCapture(e.pointerId); } catch {}
});
$('tokens').addEventListener('pointerdown', e => {
  const t = e.target.closest('.tok,.hand'); if (!t) return;
  e.preventDefault();
  if (t.classList.contains('hand')) drag = {kind: 'hand', h: +t.dataset.h, id: e.pointerId, el: t};
  else { const id = t.dataset.id; sel = id; drag = {kind: id === 'door' ? 'door' : 'tok', rid: id, id: e.pointerId, el: t, moved: false, x0: e.clientX, y0: e.clientY}; t.classList.add('drag', 'sel'); document.querySelectorAll('.tok.sel').forEach(o => o !== t && o.classList.remove('sel')); renderInfo(); }
  try { t.setPointerCapture(e.pointerId); } catch {}
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (drag.kind === 'chip') {
    if (!drag.r && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 10) {
      const [x, y] = toBoard(e); drag.r = {id: uid(), type: drag.type, x, y}; H.rooms.push(drag.r); sel = drag.r.id; renderRooms(); drawBoard();
    }
    if (drag.r) { e.preventDefault(); [drag.r.x, drag.r.y] = toBoard(e); moveEl(drag.r); }
    return;
  }
  e.preventDefault();
  const [x, y] = toBoard(e);
  if (drag.kind === 'tok') { const r = H.rooms.find(q => q.id === drag.rid); if (!r) return; if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 4) drag.moved = true; r.x = x; r.y = y; moveEl(r); }
  else if (drag.kind === 'door') { const f = frameFor(H); H.door = Math.min(0.97, Math.max(0.03, (x - f[0]) / (f[2] - f[0]))); drag.el.style.left = (f[0] + (f[2] - f[0]) * H.door) * 100 + '%'; renderInfo(); }
  else if (drag.kind === 'hand') {
    const f = H.frame.slice(), p = planBox();
    const cx = Math.min(p[2], Math.max(p[0], x)), cy = Math.min(p[3], Math.max(p[1], y));
    if (drag.h === 0) { f[0] = Math.min(cx, f[2] - 0.15); f[1] = Math.min(cy, f[3] - 0.15); } else { f[2] = Math.max(cx, f[0] + 0.15); f[3] = Math.max(cy, f[1] + 0.15); }
    H.frame = f; drawBoard();
  }
}, {passive: false});
let rafM = 0;
function moveEl(r) {
  const el = $('tokens').querySelector(`[data-id="${r.id}"]`);
  if (el) { el.style.left = r.x * 100 + '%'; el.style.top = r.y * 100 + '%'; const pi = placeInfo(r); el.className = `tok ${pi.v} sel drag`; }
  cancelAnimationFrame(rafM); rafM = requestAnimationFrame(() => drawBoard(true));
}
function endDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  if (d.kind === 'chip') {
    if (!d.r) { const [x, y] = freeSpot(); const r = {id: uid(), type: d.type, x, y}; H.rooms.push(r); unOverlap(r); sel = r.id; toast(tr('Now drag ' + r.type.toLowerCase() + ' to its place', 'এবার ' + rn(r.type) + ' টেনে ঠিক জায়গায় বসান')); }
    else unOverlap(d.r);
  } else if (d.kind === 'tok') { const r = H.rooms.find(q => q.id === d.rid); if (r && d.moved) unOverlap(r); }
  else if (d.kind === 'door') H.doorSet = true;
  save(); renderRooms(); drawBoard();
}
addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
// keyboard: arrows move the selected room
board.addEventListener('keydown', e => {
  const k = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key]; if (!k || !sel) return;
  e.preventDefault();
  if (sel === 'door') { H.door = Math.min(0.97, Math.max(0.03, H.door + k[0] * 0.02)); H.doorSet = true; }
  else { const r = H.rooms.find(q => q.id === sel); if (!r) return; r.x = Math.min(0.98, Math.max(0.02, r.x + k[0] * 0.02)); r.y = Math.min(0.98, Math.max(0.02, r.y + k[1] * 0.02)); }
  save(); drawBoard(); board.querySelector(`[data-id="${sel}"]`)?.focus();
});
$('tokens').addEventListener('click', e => { const t = e.target.closest('.tok'); if (t) { sel = t.dataset.id; drawBoard(); } });
board.addEventListener('pointerdown', e => { if (!e.target.closest('.tok,.hand') && sel) { sel = null; drawBoard(); } });
// shape controls
function refit(fn) { // keep rooms in the same place relative to the outline
  measure(); const a = frameFor(H); fn(); const b = frameFor(H);
  H.rooms.forEach(r => { const u = (r.x - a[0]) / (a[2] - a[0]), v = (r.y - a[1]) / (a[3] - a[1]); r.x = Math.min(0.98, Math.max(0.02, b[0] + u * (b[2] - b[0]))); r.y = Math.min(0.98, Math.max(0.02, b[1] + v * (b[3] - b[1]))); });
  save(); renderRooms(); drawBoard();
}
$('shapes').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const sh = b.dataset.sh; if (sh === 'plan' && !H.plan) { H.shape = 'plan'; save(); renderRooms(); drawBoard(); $('planFile').click(); return; } refit(() => { H.shape = sh; }); });
$('props').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p === 'flip') refit(() => { H.flip = !H.flip; }); else refit(() => { H.prop = b.dataset.p; H.dim = null; $('dimMsg').textContent = ''; }); });
$('dimUse').onclick = () => {
  const w = parseFt($('dimW').value), d = parseFt($('dimD').value), msg = $('dimMsg');
  const okv = v => v != null && !isNaN(v) && v >= 5 && v <= 500;
  msg.classList.add('bad');
  if (w == null || d == null) { msg.textContent = tr('Please write both walls, in feet.', 'দুটি দেওয়ালের মাপই ফুটে লিখুন।'); return; }
  if (isNaN(w) || isNaN(d)) { msg.textContent = tr("Write the size like 30, 30.5 or 30'6\".", "মাপটি এভাবে লিখুন: 30, 30.5 বা 30'6\"।"); return; }
  if (!okv(w) || !okv(d)) { msg.textContent = tr('Each wall should be between 5 and 500 feet.', 'প্রতিটি দেওয়াল 5 থেকে 500 ফুটের মধ্যে হওয়া উচিত।'); return; }
  msg.classList.remove('bad');
  refit(() => { H.dim = {w: Math.round(w * 12) / 12, d: Math.round(d * 12) / 12}; });
  msg.textContent = H.shape === 'plan' ? tr(`Saved: ${ftIn(H.dim.w)} × ${ftIn(H.dim.d)}. Your plan photo sets the shape.`, `সেভ হয়েছে: ${ftIn(H.dim.w)} × ${ftIn(H.dim.d)}। আকারটি আপনার প্ল্যানের ছবি থেকেই হবে।`) : tr(`Drawn to ${ftIn(H.dim.w)} × ${ftIn(H.dim.d)}.`, `${ftIn(H.dim.w)} × ${ftIn(H.dim.d)} মাপে আঁকা হয়েছে।`);
};
$('dimClear').onclick = () => { refit(() => { H.dim = null; }); $('dimMsg').textContent = tr('Size cleared.', 'মাপ মুছে দেওয়া হয়েছে।'); $('dimMsg').classList.remove('bad'); };
$('moreRooms').onclick = () => { showAll = !showAll; renderRooms(); };
// plan photo
function setPlanFromCanvas(cv) {
  let q = 0.82, url = cv.toDataURL('image/jpeg', q);
  while (url.length > 900000 && q > 0.4) { q -= 0.12; url = cv.toDataURL('image/jpeg', q); }
  H.plan = url; H.planId = uid(); H.planW = cv.width; H.planH = cv.height; H.shape = 'plan';
  measure(); const p = planBox(); H.frame = [p[0] + 0.02, p[1] + 0.02, p[2] - 0.02, p[3] - 0.02];
  save(); renderRooms(); drawBoard();
}
$('planFile').addEventListener('change', () => {
  const file = $('planFile').files[0]; $('planFile').value = ''; if (!file) return;
  if (!/^image\//.test(file.type)) { toast(tr('Please choose a photo or picture of the plan.', 'প্ল্যানের একটি ছবি বেছে নিন।')); return; }
  const url = URL.createObjectURL(file), im = new Image();
  im.onload = () => {
    const s = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight));
    const cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * s); cv.height = Math.round(im.naturalHeight * s);
    cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); setPlanFromCanvas(cv); toast(tr('Plan added. Turn it if the front door is not at the bottom.', 'প্ল্যান যোগ হয়েছে। সদর দরজা নিচে না থাকলে প্ল্যানটি ঘোরান।'));
  };
  im.onerror = () => { URL.revokeObjectURL(url); toast(tr('This photo could not be opened. Try a JPG or PNG.', 'এই ছবিটি খোলা গেল না। JPG বা PNG ছবি দিন।')); };
  im.src = url;
});
$('rot').onclick = () => {
  if (!H.plan) { $('planFile').click(); return; }
  const im = new Image();
  im.onload = () => { const cv = document.createElement('canvas'); cv.width = im.naturalHeight; cv.height = im.naturalWidth; const g = cv.getContext('2d'); g.translate(cv.width, 0); g.rotate(Math.PI / 2); g.drawImage(im, 0, 0); setPlanFromCanvas(cv); };
  im.src = H.plan;
};
new ResizeObserver(() => drawBoard()).observe(board);
$('roomsBack').onclick = () => show('dir');
$('roomsNext').onclick = () => {
  if (!H.doorSet && !H.unlocked) { renderRooms(); $('doorHint').scrollIntoView({block: 'center', behavior: 'smooth'}); toast(tr('Please mark your front door first.', 'আগে সদর দরজা চিহ্নিত করুন।')); return; }
  show('confirm');
};
$('cfBack').onclick = () => show('rooms');
$('cfYes').onclick = () => show('result');
// One screen before the reading: the direction and every room as the buyer placed them, with no verdicts.
function renderConfirm() {
  const g = figModel(H), wv = 100, hv = Math.round(100 * g.ar), P = (u, v) => [(u * wv).toFixed(1), (v * hv).toFixed(1)];
  const north = (() => { const a = -up() * R; return [Math.sin(a), -Math.cos(a)]; })();
  const pts = g.pts.map(p => P(p[0], p[1]).join(',')).join(' ');
  const img = g.src && g.pb ? `<image href="${g.src}" x="${g.pb[0] * wv}" y="${g.pb[1] * hv}" width="${(g.pb[2] - g.pb[0]) * wv}" height="${(g.pb[3] - g.pb[1]) * hv}" opacity=".6" preserveAspectRatio="none"/>` : '';
  const dots = g.items.map(it => { const [x0, y0] = P(it.x, it.y), x = Math.max(4, x0 - 6).toFixed(1), y = Math.max(4, y0 - 5.5).toFixed(1); return `<line x1="${x}" y1="${y}" x2="${(x0 - 1.2).toFixed(1)}" y2="${(y0 - 1.2).toFixed(1)}" stroke="#0E2A1F" stroke-width=".7"/><circle cx="${x}" cy="${y}" r="4.2" fill="#0E2A1F" stroke="#fff" stroke-width="1"/><text x="${x}" y="${(+y + 1.7).toFixed(1)}" font-size="4.6" text-anchor="middle" fill="#fff" font-family="system-ui" font-weight="700">${it.n}</text>`; }).join('');
  const [dx, dy] = P(g.door.x, g.door.y);
  const arrow = `<svg viewBox="-16 -18 32 34" aria-hidden="true"><g><circle r="9" fill="#fff" stroke="#B8890F" stroke-width="1"/><line x1="${(-north[0] * 6).toFixed(1)}" y1="${(-north[1] * 6).toFixed(1)}" x2="${(north[0] * 6).toFixed(1)}" y2="${(north[1] * 6).toFixed(1)}" stroke="#B3261E" stroke-width="1.6"/><circle cx="${(north[0] * 6).toFixed(1)}" cy="${(north[1] * 6).toFixed(1)}" r="1.6" fill="#B3261E"/><text x="${(north[0] * 13).toFixed(1)}" y="${(north[1] * 13 + 1.6).toFixed(1)}" font-size="5" text-anchor="middle" fill="#B3261E" font-family="system-ui" font-weight="700">${tr('N', 'উ')}</text></g></svg>`;
  const map = `<svg class="cfmap" viewBox="-2 -2 ${wv + 4} ${hv + 4}" role="img" aria-label="${tr('Your rooms on the plan', 'প্ল্যানে আপনার ঘরগুলি')}">${img}<polygon points="${pts}" fill="${img ? 'none' : '#FFFFFF'}" stroke="#0E2A1F" stroke-width="1.2"/>${dots}<rect x="${(+dx - 8).toFixed(1)}" y="${(+dy - 3).toFixed(1)}" width="16" height="6" rx="1.5" fill="#B8890F"/><text x="${dx}" y="${(+dy + 1.6).toFixed(1)}" font-size="3.8" text-anchor="middle" fill="#fff" font-family="system-ui" font-weight="700">${tr('DOOR', 'দরজা')}</text></svg>`;
  const list = g.items.map(it => `<li><b>${it.n}</b>${esc(it.name)} <span>· ${esc(it.z)}</span></li>`).join('');
  const out = H.rooms.length - g.items.length;
  $('cf').innerHTML = `<div class="cfdir">${arrow}<span>${tr(`Front door faces ${dirName(H.facing)} (${H.facing}°). North is marked on the plan.`, `সদর দরজা ${dirName(H.facing)} মুখী (${H.facing}°)। প্ল্যানে উত্তর দিক দেখানো আছে।`)}</span></div>
    ${map}
    <ol>${list}</ol>
    ${out ? `<p class="small">${tr(`${out} room${out === 1 ? ' is' : 's are'} outside the outline and will not be checked.`, `${out}টি ঘর ছকের বাইরে আছে, ওগুলি চেক হবে না।`)}</p>` : ''}`;
}

/* ----- result ----- */
const KINDTXT_EN = {build: 'Going to build', buy: 'Going to buy', live: 'Already living there'};
const KINDTXT_BN = {build: 'বানাতে চলেছি', buy: 'কিনতে চলেছি', live: 'এখন সেখানেই থাকি'};
const kindTxt = k => (LANG === 'bn' ? KINDTXT_BN : KINDTXT_EN)[k] || '';
const STAGES = [['planning', 'Planning', 'পরিকল্পনার পর্যায়ে'], ['building', 'Under construction', 'নির্মাণের কাজ চলছে'], ['built', 'Built', 'তৈরি বাড়ি']];
const stageTxt = k => { const x = STAGES.find(a => a[0] === k); return x ? tr(x[1], x[2]) : ''; };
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
  // Atish, 26 Dec 2026: the reason always opens with the best place (from the room table), then what is wrong here.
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
  // Atish, 26 Dec 2026: the reason always opens with the best place (from the room table), then what is wrong here.
  const best = `Best place: ${prefText(it.r.type)}.`;
  const why = it.z === 'C' && it.v === 'avoid' ? CENTRE_WHY : (WHY[it.r.type] || `Tradition prefers the ${prefText(it.r.type)} for this.`);
  const near = it.near && it.nearV !== it.v ? ` It sits close to the ${ZN[it.near]}, so check it on the plan.` : '';
  if (it.v === 'best') return {t, w: `${best} ${why}${near}`};
  if (isSerious(it)) return {t, w: `${best} Here it is one of the most serious Vastu faults and must be moved.${near}`};
  if (it.v === 'avoid') return {t, w: `${best} Usually avoided here.${it.z === 'C' ? ' ' + CENTRE_WHY : ''}${near}`};
  if (it.v === 'ok') return {t, w: `${best} Also good here, though not the first choice.${near}`};
  return {t, w: `${best} Guidance is mixed for this place.${near}`};
}
// the front door's reason: the best place on this wall first, then what is wrong here (Atish, 26 Dec 2026)
function doorWhyOf(di) {
  const bE = di.v === 'best' ? 'this part of the wall' : di.hint ? `further ${di.hint} on the same wall` : 'another part of the same wall';
  const bB = di.v === 'best' ? 'দেওয়ালের এই অংশ' : di.hint === 'left' ? 'একই দেওয়ালে আরও বাঁদিকে' : di.hint === 'right' ? 'একই দেওয়ালে আরও ডানদিকে' : 'একই দেওয়ালের অন্য অংশ';
  const rest = di.v === 'best' ? ['Tradition favours it for the main door.', 'বাস্তু মতে সদর দরজার জন্য এটি ভালো।']
    : di.v === 'avoid' ? ['Usually avoided for the main door.', 'দেওয়ালের এই অংশে সদর দরজা না রাখাই ভালো।']
    : di.v === 'ok' ? ['This part is also fine for the main door, though not the first choice.', 'সদর দরজার জন্য এই অংশও চলনসই, তবে প্রথম পছন্দ নয়।']
    : ['Traditional guidance is mixed for this part of the wall.', 'দেওয়ালের এই অংশ নিয়ে বাস্তু মতে বিভিন্ন মত রয়েছে।'];
  return tr(`Best place: ${bE}. ${rest[0]}`, `সেরা জায়গা: ${bB}। ${rest[1]}`);
}
function reportText(res) {
  const {items, di} = res, L = [];
  if (LANG === 'bn') {
    L.push('RevRoom বাস্তু চেক' + (H.name ? ': ' + H.name : ''));
    L.push(kindTxt(H.kind) + '। সদর দরজা ' + dirName(H.facing) + ' মুখী (' + H.facing + '°' + (H.method === 'hand' ? ', নিজে নির্বাচন করা' : '') + ')।');
    if (H.dim) L.push('মাপ: সামনের দেওয়াল ' + ftIn(H.dim.w) + ', পাশের দেওয়াল ' + ftIn(H.dim.d));
    L.push('সদর দরজার জায়গা: ' + vt(di.v));
    items.forEach(it => L.push(it.name + ': ' + (it.v === 'out' ? 'বসানো হয়নি' : zn(it.z) + ', ' + vt(it.v))));
    return L.join('\n');
  }
  L.push('RevRoom Vastu Check' + (H.name ? ': ' + H.name : ''));
  L.push(KINDTXT_EN[H.kind] + '. Front door faces ' + dirName(H.facing) + ' (' + H.facing + '°' + (H.method === 'hand' ? ', direction selected by you' : '') + ').');
  if (H.dim) L.push('Size: front wall ' + ftIn(H.dim.w) + ', side wall ' + ftIn(H.dim.d));
  L.push('Front door position: ' + VT_EN[di.v]);
  items.forEach(it => L.push(it.name + ': ' + (it.v === 'out' ? 'not placed' : (it.z === 'C' ? 'Centre' : ZN[it.z]) + ', ' + VT_EN[it.v])));
  return L.join('\n');
}
/* ----- plan upload for the ₹499 plan check (private Supabase store, public key only) ----- */
const SB = 'https://cffrdtyyuhcbipwdvxcf.supabase.co';
const SB_KEY = 'sb_publishable_6P0hg0f9OxAdUhkIcpi14w_HR1dsDHk'; // public key: it can only add uploads, never read them
const SB_H = {apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY};
const MAXB = 3 * 1024 * 1024;
const PTYPES = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf'};
const uuid4 = () => crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = crypto.getRandomValues(new Uint8Array(1))[0] & 15; return (c === 'x' ? r : (r & 3) | 8).toString(16); });
async function sbFetch(path, opt) {
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 30000);
  try { const r = await fetch(SB + path, {...opt, signal: ctl.signal}); return r; } finally { clearTimeout(tm); }
}
async function uploadPlan(file, name, phone, home, report) {
  const id = uuid4(), d = new Date(), day = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  const path = `${day}/${id}.${PTYPES[file.type]}`;
  const up = await sbFetch(`/storage/v1/object/plans/${path}`, {method: 'POST', headers: {...SB_H, 'Content-Type': file.type, 'x-upsert': 'false'}, body: file});
  if (!up.ok) throw new Error('file ' + up.status);
  const row = await sbFetch('/rest/v1/plan_uploads', {method: 'POST', headers: {...SB_H, 'Content-Type': 'application/json', Prefer: 'return=minimal'},
    body: JSON.stringify({id, name, phone, file_path: path, file_type: file.type, home_name: (home.name || '').slice(0, 100), home_kind: home.kind || null,
      facing: home.facing == null ? null : inEn(() => dirName(home.facing)) + ' ' + home.facing + '°', report: (report || '').slice(0, 5900)})});
  if (!row.ok) throw new Error('row ' + row.status);
  return id;
}
async function markPlanPaid(h) {
  if (!h || !h.planUpload || !h.planPaid || h.planMarked) return;
  try {
    const r = await sbFetch('/rest/v1/rpc/mark_plan_paid', {method: 'POST', headers: {...SB_H, 'Content-Type': 'application/json'}, body: JSON.stringify({upload_id: h.planUpload, pid: String(h.planPaid)})});
    if (r.ok) { h.planMarked = true; saveNow(); }
  } catch {}
}
function planForm(paidAlready, noBuyer, upgrade) {
  return `<div class="upl${upgrade ? ' upgrade' : ''}" id="upl">
    ${upgrade ? `<p class="uptag">${tr('Upgrade', 'আপগ্রেড')}</p><p class="lockline">${tr('Upgrade to Vastu Plan Check', 'বাস্তু প্ল্যান চেকে আপগ্রেড করুন')}</p><p class="small">${tr('Upload your plan. The report draws the 16 zones over your own plan and numbers every room, for a more exact reading than placing rooms by eye.', 'আপনার প্ল্যানটি আপলোড করুন। রিপোর্টে আপনার নিজের প্ল্যানের উপর 16টি দিক এঁকে প্রতিটি ঘর নম্বর দিয়ে দেখানো হবে, যা আন্দাজে ঘর বসানোর চেয়ে বেশি নিখুঁত।')}</p>` : ''}<p class="lockline"${upgrade ? ' hidden' : ''}>${paidAlready ? tr('Your Vastu Plan Check is paid. Upload your plan to start it.', 'আপনার বাস্তু প্ল্যান চেকের টাকা দেওয়া হয়ে গেছে। শুরু করতে প্ল্যানটি আপলোড করুন।') : tr('Vastu Plan Check: upload your plan, then pay.', 'বাস্তু প্ল্যান চেক: আগে প্ল্যান আপলোড করুন, তারপর পেমেন্ট।')}</p>${paidAlready ? '' : `<p class="price">${offer('plan')}</p>`}
    <p class="small">${tr('One flat, or one floor of a house, per check. A photo or PDF, up to 3 MB.', 'একটি চেকে একটি ফ্ল্যাট, বা বাড়ির একটি ফ্লোর। ছবি বা PDF, 3 MB পর্যন্ত।')}</p>
    <label class="btn" for="upFile">${tr('Choose plan (photo or PDF)', 'প্ল্যান বেছে নিন (ছবি বা PDF)')}</label><input type="file" id="upFile" accept="image/jpeg,image/png,image/webp,application/pdf" hidden>
    <p class="small" id="upName">${tr('No file chosen yet.', 'এখনও কোনও ফাইল বাছা হয়নি।')}</p>
    ${noBuyer ? `<p class="small">${tr('We use your details above.', 'উপরে দেওয়া আপনার তথ্যই ব্যবহার হবে।')}</p>` : buyerBox()}
    <button class="btn main" id="upGo">${paidAlready ? tr('Upload my plan', 'প্ল্যান আপলোড করুন') : tr(`Upload plan and pay ${PRICE.plan}`, `প্ল্যান আপলোড করে ${PRICE.plan} দিন`)}</button>
    <p class="small" id="upMsg" role="status"></p>
    <p class="price">${paidAlready ? tr('RevRoom marks the rooms on your plan for an exact result. Payment is taken by Cashfree Payments.', 'একদম ঠিক ফলাফলের জন্য RevRoom আপনার প্ল্যানে ঘরগুলি দাগ দিয়ে দেখাবে। পেমেন্ট নেয় Cashfree Payments।') : tr('RevRoom marks the rooms on your plan for an exact result, and your Vastu Check opens too. Payment is taken by Cashfree Payments.', 'একদম ঠিক ফলাফলের জন্য RevRoom আপনার প্ল্যানে ঘরগুলি দাগ দিয়ে দেখাবে, আর আপনার নিজের চেকের ফলাফলও খুলে যাবে। পেমেন্ট নেয় Cashfree Payments।')}</p>
  </div>`;
}
const planDone = () => `<div class="note ok"><b>${tr('Plan uploaded successfully.', 'প্ল্যান আপলোড হয়ে গেছে।')}</b><br>${tr('RevRoom will check your plan and contact you on the phone number you gave.', 'RevRoom আপনার প্ল্যান দেখে আপনার দেওয়া ফোন নম্বরে যোগাযোগ করবে।')}</div>`;
function wirePlanForm(txt) {
  const f = $('upFile'); if (!f) return;
  let file = null;
  const say = (t, bad) => { $('upMsg').textContent = t; $('upMsg').style.color = bad ? '#F0A59C' : ''; };
  f.onchange = () => {
    file = null; const x = f.files && f.files[0]; if (!x) return;
    if (!PTYPES[x.type]) { $('upName').textContent = tr('No file chosen yet.', 'এখনও কোনও ফাইল বাছা হয়নি।'); say(tr('Please choose a JPG, PNG or WEBP photo, or a PDF.', 'JPG, PNG বা WEBP ছবি, বা একটি PDF বেছে নিন।'), true); f.value = ''; return; }
    if (x.size > MAXB) { $('upName').textContent = tr('No file chosen yet.', 'এখনও কোনও ফাইল বাছা হয়নি।'); say(tr(`This file is ${(x.size / 1048576).toFixed(1)} MB. Please choose one up to 3 MB.`, `এই ফাইলটি ${(x.size / 1048576).toFixed(1)} MB। 3 MB পর্যন্ত একটি ফাইল বেছে নিন।`), true); f.value = ''; return; }
    if (x.size < 200) { say(tr('This file looks empty. Please choose another.', 'ফাইলটি ফাঁকা মনে হচ্ছে। অন্য একটি বেছে নিন।'), true); f.value = ''; return; }
    file = x; $('upName').textContent = x.name + ' · ' + (x.size / 1048576).toFixed(1) + ' MB'; say('');
  };
  $('upGo').onclick = async () => {
    if (!file) return say(tr('Please choose your plan first.', 'আগে আপনার প্ল্যানটি বেছে নিন।'), true);
    const b = readBuyer(); if (!b) return say(tr('Please fill in your details above.', 'উপরে আপনার তথ্যগুলি লিখুন।'), true);
    const name = b.name, phone = '+91' + b.phone;
    if (navigator.onLine === false) return say(tr('You seem to be offline. Connect to the internet and try again.', 'মনে হচ্ছে ইন্টারনেট নেই। ইন্টারনেট চালু করে আবার চেষ্টা করুন।'), true);
    const paidAlready = !!H.planPaid, btn = $('upGo'); btn.disabled = true; say(tr('Uploading your plan…', 'আপনার প্ল্যান আপলোড হচ্ছে…'));
    let id;
    try { id = await uploadPlan(file, name, phone, H, inEn(() => reportText(results()))); }
    catch (e) {
      btn.disabled = false;
      const waL = `<a class="link" href="${wa(tr("Hi RevRoom, I'd like a Vastu Plan Check but the upload did not work.", 'নমস্কার RevRoom, আমি বাস্তু প্ল্যান চেক করাতে চাই, কিন্তু আপলোড হচ্ছে না।'))}" target="_blank" rel="noopener">${tr('message RevRoom on WhatsApp', 'WhatsApp-এ RevRoom-কে মেসেজ করুন')}</a>`;
      $('upMsg').innerHTML = tr(`Your plan did not upload, and you have not been charged. Check your internet and try again. If it still does not work, ${waL}.`, `আপনার প্ল্যান আপলোড হয়নি, আর আপনার কোনও টাকা কাটা হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন। তাও না হলে ${waL}।`);
      $('upMsg').style.color = '#F0A59C'; return;
    }
    H.planUpload = id; saveNow();
    if (paidAlready) { await markPlanPaid(H); renderResult(); toast(tr('Plan uploaded successfully', 'প্ল্যান আপলোড হয়ে গেছে')); return; }
    say(tr('Plan received. Opening the payment page…', 'প্ল্যান চলে গেছে। এবার পেমেন্টের পেজ খুলছে…'));
    S.pending = {item: 'plan', home: H.id, upload: id, at: Date.now()}; saveNow();
    if (framed) { applyPayment('plan', 'TEST-' + uid(), 'Credit'); return; }
    if (!(await startPay('plan', b))) { btn.disabled = false; say(tr('The payment page did not open, and you have not been charged. Check your internet and try again.', 'পেমেন্টের পেজ খোলেনি, আর আপনার কোনও টাকা কাটা হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'), true); }
  };
}
/* ----- buyer details, asked once before paying (kept on this phone only) ----- */
function buyerBox() {
  const b = S.buyer || {};
  return `<div class="buyer" id="buyer">
    <p class="lockline">${tr('Your details', 'আপনার তথ্য')}</p>
    <p class="small">${tr('Fill these in before you pay. RevRoom uses them only to send your result and reply to you.', 'পেমেন্টের আগে এগুলি লিখুন। RevRoom শুধু আপনার ফলাফল পাঠাতে আর উত্তর দিতে এগুলি ব্যবহার করবে।')}</p>
    <label>${tr('Your name', 'আপনার নাম')}<input id="byName" maxlength="60" autocomplete="name" value="${esc(b.name || '')}"></label>
    <label>${tr('WhatsApp number', 'হোয়াটসঅ্যাপ নম্বর')}<span class="cc"><b>+91</b><input id="byPhone" type="tel" inputmode="numeric" maxlength="14" autocomplete="tel-national" placeholder="${tr('10-digit mobile number', '10 সংখ্যার মোবাইল নম্বর')}" value="${esc(b.phone || '')}"></span></label>
    <label>${tr('Email (your report is sent here)', 'ইমেল (রিপোর্ট এখানে পাঠানো হবে)')}<input id="byEmail" type="email" inputmode="email" maxlength="80" autocomplete="email" placeholder="name@example.com" value="${esc(b.email || '')}"></label>
    <label>${tr('Town or city', 'শহর বা এলাকা')}<input id="byTown" maxlength="60" autocomplete="address-level2" value="${esc(b.town || '')}"></label>
    <label>${tr('Stage of the house', 'বাড়ির বর্তমান অবস্থা')}<select id="byStage"><option value="">${tr('Choose one', 'একটি বেছে নিন')}</option>${STAGES.map(([k, en, bn]) => `<option value="${k}"${(H && H.stage || b.stage) === k ? ' selected' : ''}>${tr(en, bn)}</option>`).join('')}</select></label>
    <label class="consent"><input type="checkbox" id="byOk"${b.ok ? ' checked' : ''}> <span>${tr('RevRoom may contact me about my home.', 'RevRoom আমার বাড়ির বিষয়ে আমার সঙ্গে যোগাযোগ করতে পারে।')} <a href="privacy.html${LANG === 'bn' ? '?lang=bn' : ''}" target="_blank" rel="noopener">${tr('Privacy policy', 'গোপনীয়তা নীতি')}</a></span></label>
    <p class="small">${tr('This box is optional. Your report is sent either way.', 'এই ঘরে টিক দেওয়া ঐচ্ছিক। টিক না দিলেও রিপোর্ট পাঠানো হবে।')}</p>
    <p class="small" id="byMsg" role="status"></p>
  </div>`;
}
const normPhone = t => { let d = asciiDigits(t).replace(/\D/g, ''); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; };
function wireBuyer() {
  if (!$('buyer')) return;
  const keep = () => { S.buyer = {name: $('byName').value.trim(), phone: normPhone($('byPhone').value), email: $('byEmail').value.trim(), town: $('byTown').value.trim(), stage: $('byStage').value, ok: $('byOk').checked}; if (H && S.buyer.stage) H.stage = S.buyer.stage; saveNow(); };
  ['byName', 'byEmail', 'byTown', 'byStage', 'byOk'].forEach(id => $(id).addEventListener('change', keep));
  $('byPhone').addEventListener('change', () => { const d = normPhone($('byPhone').value); if (d.length === 10) $('byPhone').value = d; keep(); });
}
function readBuyer() {
  const box = $('buyer'); if (!box) return S.buyer && S.buyer.name && S.buyer.phone && S.buyer.email && S.buyer.town ? S.buyer : null;
  const name = $('byName').value.trim(), phone = normPhone($('byPhone').value), email = $('byEmail').value.trim(), m = $('byMsg');
  const bad = (t, el) => { m.textContent = t; m.classList.add('bad'); box.scrollIntoView({block: 'center', behavior: 'smooth'}); setTimeout(() => el.focus({preventScroll: true}), 350); return null; };
  if (name.length < 2) return bad(tr('Please write your name.', 'আপনার নাম লিখুন।'), $('byName'));
  if (!/^[6-9]\d{9}$/.test(phone)) return bad(tr('Please write your 10-digit mobile number. +91 is added for you.', 'আপনার 10 সংখ্যার মোবাইল নম্বর লিখুন। +91 নিজে থেকেই যোগ হয়ে যাবে।'), $('byPhone'));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad(tr('Please write your email, like name@gmail.com.', 'আপনার ইমেল লিখুন, যেমন name@gmail.com।'), $('byEmail'));
  const town = $('byTown').value.trim(), stage = $('byStage').value, ok = $('byOk').checked;
  if (town.length < 2) return bad(tr('Please write your town or city.', 'আপনার শহর বা এলাকার নাম লিখুন।'), $('byTown'));
  if (!stage) return bad(tr('Please choose the stage of the house.', 'বাড়ির বর্তমান অবস্থা বেছে নিন।'), $('byStage'));
  m.textContent = ''; m.classList.remove('bad'); $('byPhone').value = phone;
  S.buyer = {name, phone, email, town, stage, ok}; if (H) H.stage = stage; saveNow(); return S.buyer;
}
/* ----- paying and unlocking ----- */
const framed = window.self !== window.top && !/(^|\.)revroomstudio\.online$/i.test(location.hostname);
function payBtn(item, label, main) {
  // in the claude.ai preview the payment page could not come back here, so it never opens: a test unlock stands in
  if (framed) return `<button class="btn${main ? ' main' : ''}" disabled>${label}</button><button class="link" data-test="${item}">${tr('Try the unlock without paying (preview only)', 'টাকা না দিয়ে খুলে দেখুন (শুধু প্রিভিউতে)')}</button>`;
  if (PAY[item]) return `<a class="btn${main ? ' main' : ''}" href="#pay" data-pay="${item}">${label}</a>`;
  return `<button class="btn${main ? ' main' : ''}" disabled>${label} ${tr('(payment opens soon)', '(পেমেন্ট শিগগিরই চালু হবে)')}</button>`;
}
function unlock(h) { if (!h || h.unlocked || S.credits < 1) return false; S.credits--; h.unlocked = Date.now(); if (!h.order && S.creditOrder) h.order = S.creditOrder; saveNow(); return true; }
function applyPayment(item, pid, status) {
  if (status && /fail/i.test(status)) { toast(tr('The payment did not go through. You can try again.', 'পেমেন্ট হয়নি। আপনি আবার চেষ্টা করতে পারেন।')); return false; }
  if (pid && S.paid.some(p => p.pid === pid)) { toast(tr('This payment is already counted.', 'এই পেমেন্টটি আগেই যোগ হয়ে গেছে।')); return false; }
  S.paid.push({item, pid: pid || '', at: Date.now()});
  const target = S.homes.find(h => h.id === (S.pending && S.pending.home)) || H;
  if (!(item === 'plan' && target && target.unlocked)) S.credits += GRANT[item]; // a plan check on an open home adds no spare check
  const upl = S.pending && S.pending.upload, ord = (S.pending && S.pending.order) || '';
  if (item === 'pack3' && ord) S.creditOrder = ord;
  S.pending = null;
  if (item === 'plan') S.planPid = pid || 'paid';
  if (target && target.rooms.length) {
    if (item === 'plan') { target.planPaid = pid || 'paid'; if (upl) target.planUpload = upl; }
    if (ord && item !== 'pack3') { target.order = ord; target.emailed = 0; }
    unlock(target);
    H = target; S.cur = target.id; saveNow(); show('result');
    if (item === 'plan') markPlanPaid(target);
    toast(item === 'pack3' ? tr(`Payment received. This home is unlocked, and you have ${S.credits} more check${S.credits === 1 ? '' : 's'}.`, `পেমেন্ট হয়ে গেছে। এই বাড়ির ফলাফল খুলে গেছে, আর আপনার আরও ${S.credits}টি চেক বাকি আছে।`) : item === 'plan' && target.planUpload ? tr('Payment received. Plan uploaded successfully.', 'পেমেন্ট হয়ে গেছে। প্ল্যান আপলোড হয়ে গেছে।') : tr('Payment received. Thank you!', 'পেমেন্ট হয়ে গেছে। ধন্যবাদ!'));
  } else {
    saveNow(); show('home');
    toast(tr(`Payment received. You have ${S.credits} check${S.credits === 1 ? '' : 's'} to use.`, `পেমেন্ট হয়ে গেছে। আপনার ${S.credits}টি চেক ব্যবহার করা বাকি আছে।`));
  }
  return true;
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-pay]');
  if (a) {
    e.preventDefault();
    const b = readBuyer(); if (!b) { toast(tr('Please fill in your details first.', 'আগে আপনার তথ্যগুলি লিখুন।')); return; }
    if (a.getAttribute('aria-busy')) return;
    S.pending = {item: a.dataset.pay, home: H && H.id, at: Date.now()}; saveNow();
    a.setAttribute('aria-busy', 'true');
    startPay(a.dataset.pay, b).then(ok => { a.removeAttribute('aria-busy'); if (!ok) toast(tr('The payment page did not open, and you have not been charged. Check your internet and try again.', 'পেমেন্টের পেজ খোলেনি, আর আপনার কোনও টাকা কাটা হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।')); });
  }
  const t = e.target.closest('[data-test]');
  if (t && framed) { S.pending = {item: t.dataset.test, home: H && H.id, at: Date.now()}; applyPayment(t.dataset.test, 'TEST-' + uid(), 'Credit'); }
});
/* ----- Cashfree: RevRoom's server makes the order and confirms the payment before anything opens ----- */
const devKey = () => { if (!/^[0-9a-f]{32,64}$/.test(S.dev || '')) { const a = new Uint8Array(16); crypto.getRandomValues(a); S.dev = [...a].map(x => x.toString(16).padStart(2, '0')).join(''); saveNow(); } return S.dev; };
async function vc(body) {
  if (body.action === 'verify' || body.action === 'report') body = {...body, claim: devKey()};
  const r = await sbFetch('/functions/v1/vc', {method: 'POST', headers: {...SB_H, 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
  let j = {}; try { j = await r.json(); } catch {} return {http: r.status, ...j};
}
let cfLib = null;
const loadCf = () => cfLib || (cfLib = new Promise((ok, no) => {
  if (window.Cashfree) return ok(window.Cashfree);
  const sc = document.createElement('script'); sc.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
  sc.onload = () => window.Cashfree ? ok(window.Cashfree) : no(new Error('sdk')); sc.onerror = () => { cfLib = null; no(new Error('sdk')); };
  document.head.appendChild(sc);
}));
const TESTPAY = (() => { try { const t = new URLSearchParams(location.search).get('test'); if (t) sessionStorage.setItem('rr-test', t); return sessionStorage.getItem('rr-test') || ''; } catch { return ''; } })();
async function startPay(item, b) {
  if (navigator.onLine === false) return false;
  toast(tr('Opening the payment page…', 'পেমেন্টের পেজ খুলছে…'));
  let o; try { o = await vc({action: 'order', item, buyer: b, home: S.pending && S.pending.home, lang: LANG, test: TESTPAY || undefined}); } catch { return false; }
  if (!o.payment_session_id) return false;
  if (S.pending) { S.pending.order = o.order_id; saveNow(); }
  try { const cf = (await loadCf())({mode: o.mode === 'sandbox' ? 'sandbox' : 'production'}); await cf.checkout({paymentSessionId: o.payment_session_id, redirectTarget: '_self'}); return true; }
  catch { return false; }
}
async function recheck(id) { let v = {}; try { v = await vc({action: 'verify', order_id: id}); } catch {} if (v.status === 'PAID') verifyOrder(id, 0); else if (v.status === 'EXPIRED' || v.status === 'TERMINATED') { S.pending = null; saveNow(); } }
async function verifyOrder(id, tries) {
  if (S.paid.some(p => p.pid === id)) return;
  if (!tries) toast(tr('Checking your payment…', 'আপনার পেমেন্ট দেখা হচ্ছে…'));
  let v = {}; try { v = await vc({action: 'verify', order_id: id}); } catch {}
  if (v.error === 'other_device') { toast(tr('This payment has already been opened on another phone or browser. Open your report there, or send RevRoom your payment screenshot on WhatsApp.', 'এই পেমেন্টটি আগেই অন্য ফোন বা ব্রাউজারে খোলা হয়েছে। রিপোর্টটি সেখানেই দেখুন, অথবা WhatsApp-এ RevRoom-কে পেমেন্টের স্ক্রিনশট পাঠান।')); if (S.pending && S.pending.order === id) { S.pending = null; saveNow(); } return; }
  if (v.status === 'PAID') {
    if (!S.pending || S.pending.order !== id) S.pending = {item: v.item, home: v.home, order: id, at: Date.now()};
    applyPayment(v.item, id, 'Credit'); return;
  }
  if ((tries || 0) < 5 && v.status !== 'EXPIRED' && v.status !== 'TERMINATED') { setTimeout(() => verifyOrder(id, (tries || 0) + 1), 3000); return; }
  toast(tr('The payment was not completed, so your result has not opened. If money was taken, send a screenshot to RevRoom on WhatsApp.', 'পেমেন্ট সম্পূর্ণ হয়নি, তাই ফলাফল খোলেনি। টাকা কেটে থাকলে WhatsApp-এ RevRoom-কে একটি স্ক্রিনশট পাঠান।'));
}
const b64of = async blob => { const a = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
const sending = new Set();
async function emailReport(h) { // the report goes to the buyer's email and to RevRoom's register, once per paid report
  if (!h || !h.unlocked || !h.order || h.emailed || sending.has(h.id)) return;
  sending.add(h.id);
  try {
    const m = reportModel(h), pages = await reportPages(m), pdf = pdfFrom(pages.map(c => b64bytes(c.toDataURL('image/jpeg', 0.88))));
    const r = await vc({action: 'report', order_id: h.order, report_no: m.no, score: scoreInfo(h).n, check: h.planPaid ? 'plan' : 'self', pdf_b64: await b64of(pdf)});
    if (r.ok || r.error === 'limit') { h.emailed = Date.now(); saveNow(); }
    if (r.ok && r.mailed && S.buyer && S.buyer.email && H === h) mailNote(S.buyer.email);
  } catch {} finally { sending.delete(h.id); }
}
async function emailCompare(homes, file) {
  const ord = S.creditOrder; // the comparison is part of the 3-flat order
  if (!file || !ord || !homes.some(h => h.order === ord) || S.cmpMailed === ord) return;
  try {
    const m = compareModel(homes), r = await vc({action: 'report', order_id: ord, report_no: m.no, check: 'compare', pdf_b64: await b64of(file)});
    if (r.ok || r.error === 'limit') { S.cmpMailed = ord; saveNow(); }
    if (r.ok && r.mailed && S.buyer && S.buyer.email) toast(tr('The comparison report has also been emailed to ' + S.buyer.email, 'তুলনা রিপোর্টটি ' + S.buyer.email + '-এ ইমেলও করা হয়েছে'));
  } catch {}
}
function mailNote(email) {
  toast(tr('Your report has also been emailed to ' + email, 'আপনার রিপোর্টটি ' + email + '-এ ইমেলও করা হয়েছে'));
  const n = $('mailMsg'); if (n) n.textContent = tr('A copy of this report has been emailed to ' + email + '.', 'এই রিপোর্টের একটি কপি ' + email + '-এ ইমেল করা হয়েছে।');
}
function shortSum(res, open) {
  const {items, di} = res, n = items.length;
  const who = S.buyer && S.buyer.name ? (LANG === 'bn' ? 'নাম: ' : 'Name: ') + S.buyer.name + '\n' : '';
  const size = H.dim ? (LANG === 'bn' ? ` মাপ ${ftIn(H.dim.w)} × ${ftIn(H.dim.d)}।` : ` Size ${ftIn(H.dim.w)} × ${ftIn(H.dim.d)}.`) : '';
  const head = tr(`${KINDTXT_EN[H.kind] || 'Home'}. Front door faces ${dirName(H.facing)} (${H.facing}°).${size}`, `${kindTxt(H.kind)}। সদর দরজা ${dirName(H.facing)} মুখী (${H.facing}°)।${size}`);
  if (!open) return who + head + tr(` ${n} room${n === 1 ? '' : 's'} placed.`, ` ${n}টি ঘর বসানো হয়েছে।`);
  const look = items.filter(i => i.v === 'avoid' || i.v === 'none'), nGood = items.filter(i => i.v === 'best' || i.v === 'ok').length + (di.v === 'best' || di.v === 'ok'), nLook = look.length + (di.v === 'avoid' || di.v === 'none');
  const where = it => it.z === 'C' ? tr('Centre', 'মাঝখান') : zn(it.z);
  const list = [...(di.v === 'avoid' || di.v === 'none' ? [tr('Front door position', 'সদর দরজার জায়গা')] : []), ...look.map(i => i.name + ' (' + where(i) + ')')];
  return who + head + '\n' + tr(`${nGood} sit${nGood === 1 ? 's' : ''} well, ${nLook} to correct${list.length ? ': ' + list.join(', ') : ''}.`, `${nGood}টি ঠিক জায়গা, ${nLook}টি সংশোধন করার মত জায়গা${list.length ? ': ' + list.join(', ') : ''}।`);
}
const REMEDY = () => tr('Remedies advice from ₹1,999. Remedy items, if needed, are charged separately.', 'প্রতিকারের পরামর্শ ₹1,999 থেকে। প্রতিকারের জিনিস লাগলে তার দাম আলাদা।');
function renderLocked(res) {
  const n = res.items.length, nIn = res.items.filter(i => i.v !== 'out').length;
  $('report').innerHTML = `
    <div class="sum">
      <span class="small">${esc(kindTxt(H.kind))}${H.name ? ' · ' + esc(H.name) : ''}</span>
      <h2>${tr(`Your reading is ready: ${nIn} room${nIn === 1 ? '' : 's'} checked`, `আপনার রিপোর্ট তৈরি: ${nIn}টি ঘর চেক করা হয়েছে`)}</h2>
      <div class="tease" aria-label="${tr('Vastu score, hidden until you unlock', 'বাস্তু স্কোর, খুললে দেখা যাবে')}"><span class="num" aria-hidden="true">??</span><span class="lab"><b>${tr('Vastu score out of 100', '100-এর মধ্যে বাস্তু স্কোর')}</b><br>${tr('Hidden until you unlock it, with the points off, the room-by-room reasons and the fixes.', 'খুললে দেখতে পাবেন, সঙ্গে কোথায় নম্বর কমেছে, ঘর ধরে কারণ আর সমাধান।')}</span></div>
      <span class="small">${tr(`${n} room${n === 1 ? '' : 's'} and the front door, which faces ${dirName(H.facing)}.`, `${n}টি ঘর আর সদর দরজা, যেটি ${dirName(H.facing)} মুখী।`)}</span>
      <p class="lockline">${tr('Unlock it to see which rooms sit well, which to correct, and why.', 'খুললে দেখতে পাবেন কোন ঘরগুলি ঠিক জায়গায় আছে, কোনগুলি সংশোধন করার মত, আর কেন।')}</p>
    </div>`;
  const use = S.credits > 0 ? `<button class="btn main" id="useCredit">${tr(`Use 1 of your ${S.credits} check${S.credits === 1 ? '' : 's'} on this home`, `আপনার ${S.credits}টি চেকের 1টি এই বাড়িতে ব্যবহার করুন`)}</button>` : '';
  $('next').innerHTML = `<h3>${tr('See your result', 'আপনার ফলাফল দেখুন')}</h3>${use}
    ${buyerBox()}
    ${payBtn('self', tr('See my result', 'আমার ফলাফল দেখুন'), !use)}<p class="price"><b>${tr('Quick Vastu Check · Drag n Drop', 'দ্রুত বাস্তু চেক · ড্র্যাগ এন ড্রপ')}</b><br>${offer('self')}<br>${tr('For this home.', 'এই বাড়ির জন্য।')}</p>
    ${planForm(false, true)}
    ${payBtn('pack3', tr('Smart Vastu Compare · 3 Flats', 'স্মার্ট বাস্তু তুলনা · 3টে ফ্ল্যাট'), false)}<p class="price">${offer('pack3')}<br>${tr('3 checks, to see up to 3 homes side by side.', '3টে চেক, 3টে পর্যন্ত বাড়ি পাশাপাশি মিলিয়ে দেখার জন্য।')}</p>
    <a class="btn" href="${wa(tr("Hi RevRoom, I'd like remedies advice for my home.\n\n", 'নমস্কার RevRoom, আমি আমার বাড়ির জন্য প্রতিকারের পরামর্শ চাই।\n\n') + shortSum(res, false))}" target="_blank" rel="noopener">${tr('Ask about remedies on WhatsApp', 'প্রতিকারের ব্যাপারে WhatsApp-এ জিজ্ঞেস করুন')}</a><p class="price">${REMEDY()}</p>
    <p class="price">${tr('Payments are taken securely by Cashfree Payments. After paying, you come back here, your result opens on this phone, and the report is emailed to you.', 'পেমেন্ট নিরাপদে নেয় Cashfree Payments। টাকা দেওয়ার পরে এখানে ফিরে আসবেন, এই ফোনেই ফলাফল খুলে যাবে, আর রিপোর্টটি আপনার ইমেলে পাঠানো হবে।')}</p>`;
  if (use) $('useCredit').onclick = () => { unlock(H); renderResult(); toast(tr('Unlocked', 'খুলে গেছে')); };
  wireBuyer(); wirePlanForm(reportText(res));
  $('copy').hidden = true; $('print').hidden = true; $('resBack').hidden = false;
}
// The four ratings with the report's green-to-red bar (same colours as the PDF chart).
// The app's own score card: the same green-to-red bar as the report, with what every part means (Atish, 26 Dec 2026).
function scoreGauge(n) {
  const bands = [['best', '85–100', tr('Ideal place', 'সবচেয়ে ঠিক জায়গা')], ['ok', '70–84', tr('Fine, no change', 'ঠিক আছে')], ['none', '50–69', tr('Small fixes help', 'সহজ সংশোধনে উপকার')], ['avoid', '0–49', tr('Not advised', 'বাস্তু মতে উচিত নয়')]];
  const pos = n >= 85 ? 0 + (100 - n) / 15 * 25 : n >= 70 ? 25 + (84 - n) / 14 * 25 : n >= 50 ? 50 + (69 - n) / 19 * 25 : 75 + (49 - n) / 49 * 25;
  return `<div class="gscore"><div class="gnum"><b>${n}</b> ${tr('out of 100', '১০০-এর মধ্যে')} · <span class="pill ${scoreV(n)}">${vt(scoreV(n))}</span></div>
    <div class="gbar" role="img" aria-label="${tr('Your score ' + n + ' out of 100', 'আপনার স্কোর ১০০-এর মধ্যে ' + n)}">${bands.map(b => `<i class="${b[0]}">${vt(b[0])}</i>`).join('')}<em style="left:${Math.min(99, Math.max(1, pos)).toFixed(1)}%"></em></div>
    <div class="gkey">${bands.map(b => `<div><b>${b[1]}</b>${b[2]}</div>`).join('')}</div>
    <p class="small">${SCORE_EXPLAIN()}</p></div>`;
}
const rateKey = () => `<div class="rkey"><b>${RATE_LEGEND().t}</b>${RATE_LEGEND().rows.map(r => `<div><span class="pill ${r.v}">${r.l}</span>${r.d}</div>`).join('')}</div>`;
function rateBar(c) {
  const keys = ['best', 'ok', 'none', 'avoid'], tot = keys.reduce((a, k) => a + c[k], 0) || 1;
  return `<div class="rbar" role="img" aria-label="${keys.map(k => c[k] + ' ' + vt(k)).join(', ')}">${keys.map(k => c[k] ? `<i class="${k}" style="width:${(100 * c[k] / tot).toFixed(2)}%"></i>` : '').join('')}</div>
      <div class="counts c4" aria-hidden="true">${keys.map(k => `<div class="${k}"><b>${c[k]}</b>${vt(k)}</div>`).join('')}</div>`;
}
function renderResult() {
  const res = results(), {items, di} = res;
  if (!H.unlocked) return renderLocked(res);
  $('copy').hidden = false; $('print').hidden = false; $('resBack').hidden = true;
  const good = [...items.filter(i => i.v === 'best'), ...items.filter(i => i.v === 'ok')], fine = items.filter(i => i.v === 'none'), look = items.filter(i => i.v === 'avoid'), out = items.filter(i => i.v === 'out');
  const doorIt = LANG === 'bn'
    ? {t: 'সদর দরজা', w: di.v === 'best' ? 'বাস্তু মতে দেওয়ালের এই অংশে সদর দরজা রাখা ভালো।' : di.v === 'avoid' ? `দেওয়ালের এই অংশে সাধারণত সদর দরজা রাখা হয় না।${di.hint ? (di.hint === 'left' ? ' একই দেওয়ালে আরও বাঁদিকে হলে ভালো।' : ' একই দেওয়ালে আরও ডানদিকে হলে ভালো।') : ''}` : di.v === 'ok' ? 'এখন অনেক বাস্তু বিশেষজ্ঞ দেওয়ালের এই অংশে সদর দরজা মেনে নেন।' : 'দেওয়ালের এই অংশ নিয়ে বাস্তু মতে বিভিন্ন মত রয়েছে।'}
    : {t: 'Front door', w: di.v === 'best' ? 'This part of the wall is traditionally favoured for the main door.' : di.v === 'avoid' ? `This part of the wall is usually avoided for the main door.${di.hint ? ' A spot further ' + di.hint + ' along the same wall is preferred.' : ''}` : di.v === 'ok' ? 'Many consultants today accept this part of the wall for the main door.' : 'Traditional guidance is mixed for this part of the wall.'};
  if (di.skew) doorIt.w += tr(' Your home faces between two directions, so treat the door result as a guide.', ' আপনার বাড়ি দুটি দিকের মাঝামাঝি মুখ করে আছে, তাই দরজার ফলাফলটি মোটামুটি হিসেবে ধরুন।');
  const c4 = summaryOf(H), nGood = c4.best + c4.ok, nFix = c4.none + c4.avoid;
  const block = (title, arr, cls) => arr.length ? `<div class="grp"><h3>${title}</h3>${arr.map(x => `<div class="it2 ${x.cls || cls}"><b>${esc(x.t)}</b><span class="w">${esc(x.w)}</span></div>`).join('')}</div>` : '';
  const toL = a => a.map(lineFor);
  $('report').innerHTML = `
    <div class="sum">
      <span class="small repno">${tr('Report no. ', 'রিপোর্ট নং ')}${repNo(H)} · ${repDate(H.unlocked)}</span>
      <span class="small">${esc(kindTxt(H.kind))}${H.name ? ' · ' + esc(H.name) : ''}</span>
      <h2>${tr(`Your home has ${nGood} place${nGood === 1 ? '' : 's'} that sit${nGood === 1 ? 's' : ''} well and ${nFix} place${nFix === 1 ? '' : 's'} to correct.`, `আপনার বাড়িতে ${nGood}টি ঠিক জায়গা আর ${nFix}টি সংশোধন করার মত জায়গা রয়েছে।`)}</h2>
      <span class="small">${tr(`Front door faces ${dirName(H.facing)}, ${H.facing}°${H.method === 'hand' ? ' (direction selected by you)' : ''}`, `সদর দরজা ${dirName(H.facing)} মুখী, ${H.facing}°${H.method === 'hand' ? ' (নিজে নির্বাচন করা)' : ''}`)}${H.dim ? tr(` · Size ${ftIn(H.dim.w)} × ${ftIn(H.dim.d)}`, ` · মাপ ${ftIn(H.dim.w)} × ${ftIn(H.dim.d)}`) : ''}</span>
      ${scoreGauge(scoreInfo(H).n)}
      <span class="small ccap">${tr('How many places (rooms and the front door) got each rating:', 'কতগুলি জায়গা (ঘর ও সদর দরজা) কোন মূল্যায়ন পেয়েছে:')}</span>
      ${rateBar(c4)}
      ${rateKey()}
    </div>
    ${block(tr('Avoid: places to correct', 'এড়িয়ে চলুন: সংশোধন করার মত জায়গা'), [...(di.v === 'avoid' ? [doorIt] : []), ...toL(look)], 'avoid')}
    ${block(tr('Doubtful: worth correcting', 'সংশোধন প্রয়োজন'), [...(di.v === 'none' ? [doorIt] : []), ...toL(fine)], 'none')}
    ${block(tr('Best and Good', 'সেরা ও ভালো দিকগুলি'), [...(di.v === 'best' || di.v === 'ok' ? [doorIt] : []), ...good.map(i => ({...lineFor(i), cls: i.v}))], 'best')}
    ${block(tr('Not checked', 'চেক করা হয়নি'), toL(out), '')}
    <p class="fine-print">${tr("This Vastu Check is based on where you placed the rooms by eye. Vastu is a traditional practice: this check describes its traditional preferences and doesn't predict anything about your life. For an exact check, RevRoom can mark it on your plan.", 'এই বাস্তু চেক আপনার বসানো ঘর দেখে করা। আপনি আন্দাজে ঘরগুলি যেখানে বসিয়েছেন, সেটি দেখেই ফলাফল। বাস্তু একটি পুরনো রীতি। এই চেক শুধু বাস্তুর নিয়মগুলি জানায়, আপনার জীবনে কী হবে তা বলে না। একদম ঠিক ফলাফলের জন্য RevRoom আপনার প্ল্যানে দাগ দিয়ে দেখিয়ে দিতে পারে।')}</p>
    <p class="small fixednote">${tr('This result is paid for, so its rooms stay as they are. To try a different layout, tap Check another home.', 'এই ফলাফলের টাকা দেওয়া হয়ে গেছে, তাই এর ঘরগুলি আর বদলানো যাবে না। অন্যভাবে সাজিয়ে দেখতে চাইলে "আরেকটি বাড়ি চেক করুন" চাপুন।')}</p>`;
  const txt = reportText(res);
  const sum = shortSum(res, true);
  const msg = (en, bn) => tr(`Hi RevRoom, I'd like ${en}.\n\n${sum}`, `নমস্কার RevRoom, আমি ${bn}।\n\n${sum}`);
  const remedies = `<a class="btn ${look.length || di.v === 'avoid' ? 'main' : ''}" href="${wa(msg('remedies advice', 'প্রতিকারের পরামর্শ চাই'))}" target="_blank" rel="noopener">${tr('Get remedies advice on WhatsApp', 'WhatsApp-এ প্রতিকারের পরামর্শ নিন')}</a><p class="price">${REMEDY()}</p>`;
  const redesign = `<a class="btn main" href="${wa(msg('a quote to redesign my plan to Vastu', 'বাস্তু মেনে আমার প্ল্যান নতুন করে সাজানোর খরচ জানতে চাই'))}" target="_blank" rel="noopener">${tr('Redesign it to Vastu', 'বাস্তু মেনে নতুন করে সাজান')}</a><p class="price">${tr('From ₹2,999, before you start building.', '₹2,999 থেকে, বাড়ি বানানো শুরুর আগে।')}</p>`;
  const planChk = H.planPaid && H.planUpload ? planDone() : planForm(!!H.planPaid, false, !H.planPaid);
  const opts = H.planPaid ? planChk + remedies + (H.kind === 'build' ? redesign : '') : H.kind === 'build' ? redesign + remedies + planChk : remedies + planChk;
  const mailed = H.emailed && H.order && S.buyer && S.buyer.email ? tr('A copy of this report has been emailed to ' + S.buyer.email + '.', 'এই রিপোর্টের একটি কপি ' + S.buyer.email + '-এ ইমেল করা হয়েছে।') : '';
  $('next').innerHTML = `<p class="small" id="mailMsg" role="status">${esc(mailed)}</p><h3>${tr('What would you like to do?', 'এবার কী করতে চান?')}</h3>${opts}`;
  wireBuyer(); wirePlanForm(txt);
  if (H.order && !H.emailed) setTimeout(() => emailReport(H), 300);
  $('copy').onclick = () => copyText(reportTextFrom(reportModel(H)));
}
/* ===== report template =====
   One layout for every paid report (self check ₹199, comparison from the 3-check pack ₹999, plan check ₹499).
   reportModel()/compareModel() describe the report as sections; the same description becomes the copied text
   (reportTextFrom) and the A4 PDF pages (reportPages). The WhatsApp number is never written as text. */
const SITE = 'revroomstudio.online';
const BRAND = 'RevRoom.Studio';
// Report numbers (Atish, 25 Dec 2026): RR-{Q|P|C}-YYMMDD-XXXX-{EN|BN}. Q = Quick ₹199, P = Plan ₹499, C = Compare ₹999.
// The same report in English and Bengali shares XXXX; only the ending changes.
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
const repDate = t => asciiDigits(new Date(t || Date.now()).toLocaleDateString(LANG === 'bn' ? 'bn-IN' : 'en-IN', {day: 'numeric', month: 'long', year: 'numeric'}));
// Words for the report's property rows (Atish's review, 25 Dec 2026): the same meaning in both languages.
const KIND_REP = {build: ['Planning to build', 'নির্মাণের পরিকল্পনা রয়েছে'], buy: ['Planning to buy', 'কেনার পরিকল্পনা রয়েছে'], live: ['Living there now', 'বর্তমানে সেখানে বসবাস করছেন']};
const STAGE_REP = {planning: ['At the planning stage', 'পরিকল্পনার পর্যায়ে'], building: ['Under construction', 'নির্মাণের কাজ চলছে'], built: ['Built', 'নির্মিত']};
const kindRep = k => KIND_REP[k] ? tr(...KIND_REP[k]) : '';
const stageRep = k => STAGE_REP[k] ? tr(...STAGE_REP[k]) : '';
const byYou = h => h.method === 'hand' ? tr('selected by you', 'নিজে নির্বাচন করা') : tr("read twice by your phone's compass", 'ফোনের কম্পাসে দু\'বার মাপা');
const dirRef = h => h.method === 'hand'
  ? tr('Direction reference: every direction in this report comes from the front-door direction you selected. If it is off, the results change too.', 'দিকের ভিত্তি: এই রিপোর্টের সব দিক আপনার নিজে নির্বাচন করা সদর দরজার দিক থেকে ধরা হয়েছে। এই দিক ভুল হলে ফলাফলও বদলে যাবে।')
  : tr("Direction reference: every direction in this report comes from the front-door direction your phone's compass read twice. If that reading is off, the results change too.", 'দিকের ভিত্তি: এই রিপোর্টের সব দিক আপনার ফোনের কম্পাসে দু\'বার মাপা সদর দরজার দিক থেকে ধরা হয়েছে। এই মাপ ভুল হলে ফলাফলও বদলে যাবে।');
const SCORE_HOW = () => tr('Each room earns points by its rating: Best 100, Good 80, Doubtful 50, Avoid 20. The front door, and any room placed in one of the most serious positions, carries double weight in the overall Vastu score.', 'প্রতিটি ঘর তার মূল্যায়ন অনুযায়ী নম্বর পায়: সেরা 100, ভালো 80, সংশোধন প্রয়োজন 50, এড়িয়ে চলুন 20। এই মূল্যায়নে সদর দরজাকে বিশেষ গুরুত্ব দেওয়া হয়েছে। তাই মোট বাস্তু স্কোর গণনার সময় সদর দরজার নম্বর, এবং সবচেয়ে গুরুতর দোষযুক্ত জায়গায় থাকা ঘরের নম্বর, দ্বিগুণ ধরা হয়েছে।');
const POT_NOTE = () => tr('An estimate if you follow the suggestions in this report. It is not a guarantee, and it does not change where the rooms are.', 'রিপোর্টের পরামর্শ মেনে চললে আনুমানিক কত স্কোর হতে পারে। এটি নিশ্চিত ফল নয়, আর এতে ঘরগুলির অবস্থান বদলায় না।');
// "About this report" (Atish's wording, 25 Dec 2026)
const ABOUT_P = () => [
  tr('This report is based on the home plan and details you gave: where you placed the rooms, and the front-door direction your phone read or you selected.', 'এই রিপোর্টটি আপনার দেওয়া বাড়ির পরিকল্পনা ও তথ্যের ভিত্তিতে তৈরি করা হয়েছে: আপনি ঘরগুলি যেখানে বসিয়েছেন, এবং ফোনের কম্পাসে মাপা বা আপনার নির্বাচন করা সদর দরজার দিক।'),
  tr('It is a general Vastu review. It is not a certificate of structural safety, construction quality or compliance with building rules.', 'এটি বাস্তু-সংক্রান্ত একটি সাধারণ পর্যালোচনা। বাড়ির কাঠামোগত নিরাপত্তা, নির্মাণের গুণমান বা সরকারি নির্মাণবিধি মেনে চলার কোনও সার্টিফিকেট নয়।'),
  tr('Vastu methods and expert opinions can differ. Please talk to an architect or a qualified professional before making any big change.', 'বাস্তু নিয়ে বিভিন্ন পদ্ধতি ও বিশেষজ্ঞের মতামত আলাদা হতে পারে। বড় ধরনের পরিবর্তন করার আগে একজন স্থপতি বা সংশ্লিষ্ট পেশাদারের সঙ্গে আলোচনা করুন।'),
  tr('How the score works: each place gets points by its rating (Best 100, Good 80, Doubtful 50, Avoid 20), and the score is the average, out of 100. The score after the changes counts a Doubtful room with a suggestion, and the front door, one step better; a room rated Avoid counts the same until it is moved. It is an estimate.', 'স্কোর কীভাবে হিসাব হয়: প্রতিটি জায়গা তার মূল্যায়ন অনুযায়ী নম্বর পায় (সেরা 100, ভালো 80, সংশোধন প্রয়োজন 50, এড়িয়ে চলুন 20), আর স্কোর হল এগুলির গড়, ১০০-এর মধ্যে। পরিবর্তনের পরের স্কোরে পরামর্শ থাকা "সংশোধন প্রয়োজন" ঘর ও সদর দরজাকে এক ধাপ ভালো ধরা হয়েছে; "এড়িয়ে চলুন" ঘর না সরানো পর্যন্ত একই থাকে। এটি আনুমানিক।'),
  tr('Vastu is a traditional practice. The suggestions here are traditional Vastu guidance, not proven remedies, and the report does not predict anything about your life.', 'বাস্তু একটি প্রাচীন রীতি। এখানকার পরামর্শগুলি প্রচলিত বাস্তু নির্দেশনা, প্রমাণিত প্রতিকার নয়। এই রিপোর্ট ভবিষ্যতে কী হবে তা বলে না।')
];
const ABOUT = () => ABOUT_P().join(' ');
const SVC = {
  plan: () => ({img: 'plan', t: tr('Vastu Plan Check', 'বিস্তারিত বাস্তু পরিকল্পনা পরীক্ষা'), d: tr('Upload your plan (photo or PDF). The rooms you place are marked on the 16 directions and checked in more detail.', 'আপনার বাড়ির পরিকল্পনাটি (ছবি বা PDF) আপলোড করুন। আপনার বসানো ঘরগুলি ১৬টি দিক অনুযায়ী চিহ্নিত করে আরও বিস্তারিতভাবে পরীক্ষা করা হবে।'), price: PRICE.plan, from: false}),
  fix: () => ({img: 'cad', t: tr('Vastu correction advice', 'বাস্তু অনুযায়ী পরিবর্তনের পরামর্শ'), d: tr('Detailed advice on where and what can be changed in your current plan. Materials for the changes are charged separately.', 'আপনার বাড়ির বর্তমান পরিকল্পনায় কোথায় এবং কী ধরনের পরিবর্তন করা যেতে পারে, সে বিষয়ে বিস্তারিত পরামর্শ দেওয়া হবে। প্রয়োজনীয় পরিবর্তনের সামগ্রীর খরচ আলাদা।'), price: '₹1,999', from: true}),
  newplan: () => ({img: 'house', t: tr('A new Vastu-based home plan', 'নতুন বাস্তুসম্মত বাড়ির পরিকল্পনা'), d: tr('Before construction starts, RevRoom designs a fresh plan for your home that follows Vastu.', 'বাড়ির নির্মাণকাজ শুরু করার আগে বাস্তু অনুযায়ী নতুনভাবে বাড়ির পরিকল্পনা তৈরি করে দেওয়া হবে।'), price: '₹2,999', from: true})
};
const NEXT_SVC = () => [SVC.fix(), SVC.newplan()];
const UPGRADE = SVC.plan;
// report check for the ₹999 comparison: no ₹499 price, no Vastu Plan Check offer and no "upgrade" anywhere in it
const noUpsell = m => { const t = asciiDigits(JSON.stringify(m.secs)), bad = [];
  if (/499/.test(t)) bad.push('compare report mentions ₹499');
  if (t.includes(UPGRADE().t) || /Plan Check|পরিকল্পনা পরীক্ষা/.test(t)) bad.push('compare report offers the Vastu Plan Check');
  if (/upgrade|আপগ্রেড/i.test(t)) bad.push('compare report asks to upgrade');
  return bad; };
const CONTACT_LINE = () => tr('To book a service, visit revroomstudio.online or contact us on WhatsApp.', 'বিস্তারিত জানতে ও পরিষেবা নিতে revroomstudio.online ওয়েবসাইটের মাধ্যমে WhatsApp-এ যোগাযোগ করুন।');
const FOOT = () => `${BRAND}  |  ${SITE}`;
const TAGLINE = () => tr('Your Home, Your Decision.', 'আপনার বাড়ি, আপনার সিদ্ধান্ত।');
// The five cost groups (Atish's review, 25 Dec 2026). The fixes carry free / low / mid; the other two explain bigger work.
const COSTS = () => [
  {k: 'free', badge: tr('NO COST', 'খরচ নেই'), t: tr('No Extra Spending Required', 'কোনও অতিরিক্ত খরচ নেই'), d: tr('Simply rearrange your existing furniture or items. Nothing new to buy.', 'বাড়িতে থাকা আসবাবপত্র বা জিনিসপত্রের অবস্থান পরিবর্তন করলেই হবে। নতুন কিছু কেনার প্রয়োজন নেই।'), ex: tr('For example: moving the bed, the stove or the altar.', 'যেমন: খাট, গ্যাসের উনুন বা ঠাকুরের আসন সরানো।')},
  {k: 'low', badge: tr('UP TO ₹500', '₹500 পর্যন্ত'), t: tr('Likely Cost: Up to ₹500', 'সম্ভাব্য খরচ: ₹500 পর্যন্ত'), d: tr('This change can most likely be made within ₹500.', 'সাধারণত ₹500-এর মধ্যেই এই পরিবর্তন করা সম্ভব।'), ex: tr('For example: a light, a copper vessel or small accessories.', 'যেমন: একটি আলো, তামার পাত্র বা ছোট জিনিসপত্র।')},
  {k: 'lm', badge: '₹500–1,000', t: tr('Likely Cost: ₹500–₹1,000', 'সম্ভাব্য খরচ: ₹500–₹1,000'), d: tr('Simple changes within this budget.', 'সাধারণত এই বাজেটের মধ্যেই এই পরিবর্তন করা সম্ভব।'), ex: tr('For example: a mirror, curtains or a small shelf.', 'যেমন: আয়না, পর্দা বা ছোট তাক।')},
  {k: 'mid', badge: '₹1,000–5,000', t: tr('Likely Cost: ₹1,000–₹5,000', 'সম্ভাব্য খরচ: ₹1,000–₹5,000'), d: tr('This change can most likely be made within this budget.', 'সাধারণত এই বাজেটের মধ্যেই এই পরিবর্তন করা সম্ভব।'), ex: tr('For example: repainting a room, a marble slab or simple fittings.', 'যেমন: ঘর রং করা, মার্বেলের স্ল্যাব বা সাধারণ ফিটিং।')},
  {k: 'custom', badge: tr('CUSTOM QUOTE', 'আলাদা কোটেশন'), t: tr('Custom Quotation Required', 'প্রয়োজন অনুযায়ী আলাদা কোটেশন'), d: tr('Bigger changes, priced after seeing the site.', 'বড় পরিবর্তন, জায়গা দেখে খরচ জানানো হবে।'), ex: tr('For example: moving a door, a toilet or the kitchen.', 'যেমন: দরজা, টয়লেট বা রান্নাঘর সরানো।')}
];
const COST_NOTE = () => tr('All costs are estimates. They vary with your location, materials, labour and the amount of work.', 'খরচগুলি আনুমানিক। স্থান, উপকরণ, কাজের পরিমাণ ও শ্রমিকের খরচ অনুযায়ী প্রকৃত মূল্য পরিবর্তিত হতে পারে।');
const TIER_BADGE = k => (COSTS().find(c => c.k === k) || {}).badge || '';
const isColourTip = f => /^Repaint/.test(f[1]);
const ROOM_ICON = t => ({'Kitchen': 'pot', 'Toilet': 'wc', 'Pooja room': 'lotus', 'Staircase': 'stairs', 'Living room': 'sofa', 'Dining': 'sofa', 'Study': 'book', door: 'door'})[t] || (FX_KEY(t) === 'bed' ? 'bed' : 'dot');
// RevRoom's own line drawings for every room card (Atish, point 30: no stock photos)
const ROOM_PIC = t => ({'Kitchen': 'v-kitchen', 'Living room': 'v-living', 'Dining': 'v-dining', 'Balcony': 'v-balcony', 'Store': 'v-store', 'Locker or cash': 'v-locker', 'Parking': 'v-car', 'Overhead tank': 'v-tank', 'Borewell or sump': 'v-water', 'Septic tank': 'v-water', 'Inverter or meter': 'v-bolt', 'Study': 'v-study', door: 'v-door', 'Toilet': 'v-wc', 'Pooja room': 'v-pooja', 'Staircase': 'v-stairs'})[t] || (FX_KEY(t) === 'bed' ? 'v-bed' : 'v-house');
const shortWhy = (it) => { const w = lineFor(it).w; return w.replace(/\s+/g, ' ').trim(); };
// What each room adds to the score when the suggestions are followed (they add up to the potential minus the score).
function gainRows(h) {
  const keep = H; H = h;
  try {
    const {items, di} = results(), placed = items.filter(i => i.v !== 'out');
    const parts = [{name: tr('Front door', 'সদর দরজা'), v: di.v, w: 2, door: true, fx: doorFixes(di)}, ...placed.map(i => ({name: i.name, v: i.v, w: isSerious(i) ? 2 : 1, ser: isSerious(i), fx: fixesFor(i, items)}))];
    const W = parts.reduce((a, p) => a + p.w, 0), si = scoreInfo(h);
    const up = parts.map(stepAfter);
    const raw = parts.map((p, i) => (SC_PTS[up[i]] - SC_PTS[p.v]) * p.w / W), fl = raw.map(Math.floor);
    let left = (si.after - si.n) - fl.reduce((a, b) => a + b, 0);
    raw.map((r, i) => [r - fl[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0 && raw[i] > 0) { fl[i]++; left--; } });
    return parts.map((p, i) => ({name: p.name, now: p.v, then: up[i], pts: fl[i]})).filter(r => r.then !== r.now);
  } finally { H = keep; }
}
// The rooms that need attention, as picture cards: a room, its suggestions, and what each one costs.
function roomCards(h) {
  const keep = H; H = h;
  try {
    const {items, di} = results(), at = it => it.z === 'C' ? tr('centre', 'মাঝখান') : zn(it.z);
    const cards = [];
    if (di.v === 'avoid' || di.v === 'none') cards.push({key: 'door', t: tr('Front door', 'সদর দরজা'), names: [], fx: doorFixes(di)});
    // one card per room, each with its own zone's tips (Atish, 26 Dec 2026: not every room gets the same tips)
    items.filter(i => i.v === 'avoid' || i.v === 'none').forEach(i => cards.push({key: FX_KEY(i.r.type), type: i.r.type, t: `${i.name} (${at(i)})`, names: [themeLine(i.z) + ' ' + tr(`Rated ${vt(i.v)} here.`, `এখানে মূল্যায়ন: "${vt(i.v)}"।`)], fx: fixesFor(i, items)}));
    return cards.map(c => {
      const tips = c.fx.filter(f => !isColourTip(f)).map(f => ({t: tr(f[1], f[2]), tier: f[0]}));
      return {pic: ROOM_PIC(c.key === 'door' ? 'door' : c.type || c.key), t: c.t, sub: c.names.join(', '), tips};
    }).filter(c => c.tips.length);
  } finally { H = keep; }
}
// Colour suggestions for the rooms the home has (traditional guidance), shown once as a small table.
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
// This home's own changes, grouped by cost (Atish, 26 Dec 2026: the cost section must say what to do in this home).
// Each group lists the actual changes from this report and the rooms they are for; a group with nothing is left out.
function costGroups(h, lean) {
  const keep = H; H = h;
  try {
    const {items, di} = results(), at = it => it.z === 'C' ? tr('centre', 'মাঝখান') : zn(it.z);
    const by = {free: new Map(), low: new Map(), mid: new Map(), custom: new Map()};
    // f = one fix from the Vastu guidance gathered for this app: [cost, EN, BN, why EN, why BN]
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
function propRows(h, di, placed) {
  return [
    ['house', tr('Property', 'বাড়ি'), h.name || tr('Not named', 'নাম দেওয়া হয়নি')],
    ['clip', tr('Current status', 'বাড়ির বর্তমান অবস্থা'), kindRep(h.kind)],
    ...(h.stage ? [['hammer', tr('Stage of the property', 'নির্মাণের অবস্থা'), stageRep(h.stage)]] : []),
    ['compass', tr('Front door faces', 'সদর দরজার দিক'), `${dirName(h.facing)} (${h.facing}°), ${byYou(h)}`],
    ['door', tr('Front door position', 'সদর দরজার অবস্থান'), {pill: di.v}],
    ...(h.dim ? [['ruler', tr('Size', 'মাপ'), `${ftIn(h.dim.w)} × ${ftIn(h.dim.d)}` + tr(' (front wall × side wall)', ' (সামনের দেওয়াল × পাশের দেওয়াল)')]] : []),
    ['grid', tr('Rooms assessed', 'মূল্যায়ন করা ঘর'), tr(String(placed.length), placed.length + 'টি')]
  ];
}
function roomRows(h, si, di, placed) {
  const where = it => it.z === 'C' ? tr('Centre', 'মাঝখান') : zn(it.z);
  const pts = nm => si.offBy[nm] || 0, door = tr('Front door', 'সদর দরজা');
  const doorWhy = doorWhyOf(di);
  return [{ic: 'door', c: [door, dirName(H.facing) + tr(' wall', ' দিকের দেওয়াল'), '', doorWhy], v: di.v, pts: pts(door)},
    ...placed.map(it => ({ic: ROOM_ICON(it.r.type), c: [it.name, where(it), '', shortWhy(it)], v: it.v, pts: pts(it.name)}))];
}
// Plain-word explanations and legends, shown right where they are used (Atish, 26 Dec 2026: like a legend on a drawing).
const SCORE_EXPLAIN = () => tr('How to read this: 100 is the best and 0 is the lowest. The bar runs from green (Best) on the left to red (Avoid) on the right. The black line shows where your home stands.', 'কীভাবে বুঝবেন: ১০০ সবচেয়ে ভালো, ০ সবচেয়ে কম। বাঁদিকে সবুজ (সেরা) থেকে ডানদিকে লাল (এড়িয়ে চলুন) পর্যন্ত দাগটি সাজানো। কালো রেখাটি দেখায় আপনার বাড়ি কোথায় আছে।');
const COST_TAG = k => TIER_BADGE(k);
const RATE_LEGEND = () => ({type: 'legend', t: tr('Legend: what each rating means', 'সংকেত: প্রতিটি মূল্যায়নের মানে'), rows: [
  {v: 'best', l: vt('best'), d: tr('The ideal direction for this room. Nothing to change.', 'এই ঘরের জন্য সবচেয়ে ঠিক দিক। কিছু বদলাতে হবে না।')},
  {v: 'ok', l: vt('ok'), d: tr('A good place for this room. Nothing needs changing.', 'এই ঘরের জন্য ভালো জায়গা। কিছু বদলানোর দরকার নেই।')},
  {v: 'none', l: vt('none'), d: tr('Not the preferred place. Simple changes in this report help.', 'পছন্দের জায়গা নয়। এই রিপোর্টের সহজ পরিবর্তনে উপকার হয়।')},
  {v: 'avoid', l: vt('avoid'), d: tr('Tradition says this room should not be here. Follow the changes given.', 'বাস্তু মতে ঘরটি এখানে থাকা উচিত নয়। দেওয়া পরিবর্তনগুলি মেনে চলুন।')}]});
const COST_COL = {free: '#1E7A4B', low: '#2E7D5B', lm: '#557A2E', mid: '#A8740C', custom: '#6B5B3E'};
const COST_LEGEND = keys => ({type: 'legend', t: tr('What the cost label means: roughly how much this change will cost you', 'খরচের লেবেলের মানে: এই পরিবর্তনে মোটামুটি কত খরচ হতে পারে'), rows: COSTS().filter(c => !keys || keys.includes(c.k)).map(c => ({c: COST_COL[c.k], l: c.badge, d: c.d}))});
const ZONE_NOTE = () => tr('Zone means one of the 16 directions of your home, seen from its centre, like the 16 points on a compass. For example, "North-east" is the corner between North and East.', 'দিক বলতে বাড়ির মাঝখান থেকে দেখা ১৬টি দিকের একটি, কম্পাসের ১৬টি দিকের মতো। যেমন, "উত্তর-পূর্ব" হল উত্তর ও পূর্বের মাঝের কোণ।');
// The top things to do first: the rooms that take the most points off, each with its first change.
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
function top3(si) { return si.off.slice(0, 3).map(o => `${o.name} (−${o.pts})`); }
// The reports (Atish, 26 Dec 2026): "It was better before, just add the explanations I asked you to make everyone
// understand the report simply." So this is the earlier clean design (25 Dec), plus: the green-to-red score bar
// with the score marked, a legend on every page like the one on a CAD drawing, every scale and label explained
// where it appears, tips that differ by room and direction, and the cost section listing the home's own changes.
// "Just don't put everything on 199, I want people to upgrade the plan to 499": the 199 gives the score, a plain
// verdict, which rooms are fine and which need fixing, and the top 3 changes. The full list of changes by cost,
// the 16-zone plan and how far the score can go up are in the 499.
const LEG_RATE = () => ({best: tr('the ideal place, nothing to change', 'সবচেয়ে ঠিক জায়গা, কিছু বদলাতে হবে না'), ok: tr('a fine place, no change needed', 'ভালো জায়গা, বদলানোর দরকার নেই'),
  none: tr('not the preferred place, simple changes help', 'পছন্দের জায়গা নয়, সহজ পরিবর্তনে উপকার হয়'), avoid: tr('Vastu tradition advises against this place', 'বাস্তু মতে এই জায়গা এড়িয়ে চলা ভালো')});
const COST_SHORT = () => ({free: tr('use what you already have', 'যা আছে তা দিয়েই'), low: tr('a small buy, within ₹500', 'ছোট কেনাকাটা, ₹500-এর মধ্যে'), lm: tr('within ₹500 to ₹1,000', '₹500 থেকে ₹1,000-এর মধ্যে'),
  mid: tr('within ₹1,000 to ₹5,000', '₹1,000 থেকে ₹5,000-এর মধ্যে'), custom: tr('needs building work, priced after a site visit', 'নির্মাণকাজ লাগবে, জায়গা দেখে দাম জানানো হবে')});
const svcPrice = v => v.from ? tr(`From ${v.price}`, `${v.price} থেকে শুরু`) : v.price;
// Everything the reports say about one home (H must be h while this runs).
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
  // How the score can improve (Atish, 26 Dec 2026): Avoid rooms stay Avoid until moved; the door gets small changes plus the move line
  const dAfter = stepAfter({v: di.v, door: true, fx: doorFixes(di)});
  // Atish, 26 Dec 2026: the last column shows the points each change adds to the score, not a rating; the place to
  // move to stays as a short line under it. The numbers add up exactly to the score after minus the score now.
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
// Report check (Atish, 26 Dec 2026: "Please dont print the reports with wrong information"). Before any PDF is made,
// every printed rating, reason, tip, cost group and score step is checked against the room table for its zone.
// Any mismatch stops the report and is logged; nothing is printed or emailed.
function auditParts(h, items, di, p) {
  const bad = [], where = it => it.z === 'C' ? tr('Centre', 'মাঝখান') : zn(it.z), at = it => it.z === 'C' ? tr('centre', 'মাঝখান') : zn(it.z);
  const placed = items.filter(i => i.v !== 'out'), door = tr('Front door', 'সদর দরজা');
  // the table itself: every serious placement must be rated Avoid
  Object.entries(SERIOUS).forEach(([t, zs]) => zs.split(' ').forEach(z => { if (!ROOMS[t] || ROOMS[t].at[z] !== 'avoid') bad.push(`table: ${t} ${z} is a serious fault but not rated Avoid`); }));
  // Atish's rule: every danger zone on his charts must be a serious (must-move) fault
  Object.entries(DANGER).forEach(([t, zs]) => zs.split(' ').forEach(z => { if (!(SERIOUS[t] || '').split(' ').includes(z)) bad.push(`table: ${t} ${z} is a danger zone but not a must-move fault`); }));
  Object.entries(WORST).forEach(([t, zs]) => zs.split(' ').forEach(z => { if (!ROOMS[t] || ROOMS[t].at[z] !== 'avoid') bad.push(`table: ${t} ${z} is Worst on Chart 3 but not rated Avoid`); }));
  // the front door table itself must still match the checked source list (all 32 parts)
  const DOOR_SRC = {E: ['A','A','B','B','A','A','A','A'], S: ['A','A','B','B','A','A','A','A'], W: ['A','A','B','B','A','A','A','A'], N: ['A','A','B','B','B','A','A','G']};
  ['E','S','W','N'].forEach((side, k) => DOOR_SRC[side].forEach((r, j) => { if (doorV(k * 8 + j) !== ({B: 'best', G: 'ok', A: 'avoid'})[r]) bad.push(`table: front door ${side}${j + 1} does not match the checked door list`); }));
  // the front door: its rating must follow the 32-part rule for its place on the wall
  const c = Math.round(h.facing / 90) % 4, w = (c + 3) % 4, cell = Math.min(8, Math.floor((1 - h.door) * 9)), dv = doorV((w * 8 + cell) % 32);
  if (di.v !== dv) bad.push(`front door: rated ${di.v}, rule says ${dv}`);
  if (!p.rows[0] || p.rows[0].v !== dv || p.rows[0].c[2] !== vt(dv)) bad.push('front door: printed rating does not match');
  if (p.rows[0] && !p.rows[0].c[3].startsWith(tr('Best place: ', 'সেরা জায়গা: '))) bad.push('front door: reason does not open with the best place');
  // each room: printed rating and reason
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
  // tips and cost groups: only for places that need fixing, and only that room's own tips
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
  // score steps (Atish, 26 Dec 2026): a room rated Avoid stays Avoid until it is moved; a Doubtful room with a fix
  // goes up one step; the front door (usually fixed) goes up one step with its small changes and names its best position.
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
  // the score after the changes, worked out again from the rule
  const P = [{v: di.v, w: 2, up: dAfter}, ...placed.map(i => ({v: i.v, w: isSerious(i) ? 2 : 1, up: i.v === 'none' && fixesFor(i, items).length && !isSerious(i) ? 'ok' : i.v}))];
  const PW = P.reduce((a, x) => a + x.w, 0), sc = k => Math.round(P.reduce((a, x) => a + SC_PTS[x[k]] * x.w, 0) / PW);
  if (p.si && (p.si.n !== sc('v') || p.si.after !== sc('up'))) bad.push(`score: printed ${p.si.n} -> ${p.si.after}, rule says ${sc('v')} -> ${sc('up')}`);
  // the points column (Atish, 26 Dec 2026): each number is that place's share of the rise, within 1 point of the exact
  // share, a place that does not improve adds 0, the printed number matches, and all of them add up to after minus now
  const exact = P.map(x => (SC_PTS[x.up] - SC_PTS[x.v]) * x.w / PW), stepIdx = st => st.door ? 0 : 1 + placed.findIndex(i => `${i.name} (${where(i)})` === st.c[0]);
  let ptsSum = 0;
  (p.steps || []).forEach(st => { const k = stepIdx(st), g = st.pts; ptsSum += g || 0;
    if (!Number.isInteger(g) || g < 0 || k < 0 || Math.abs(g - exact[k]) >= 1) bad.push(`score steps: "${st.c[0]}" adds ${g} points, the rule gives about ${k < 0 ? '?' : exact[k].toFixed(1)}`);
    if (st.v2 === st.v && g !== 0) bad.push(`score steps: "${st.c[0]}" does not improve but adds ${g} points`);
    if (st.c[2] !== ptsText(g, st.v2 !== st.v)) bad.push(`score steps: "${st.c[0]}" prints the wrong number of points`); });
  const unlisted = P.reduce((a, x, k) => a + (k === 0 ? (p.steps || []).some(st => st.door) ? 0 : exact[0] : (p.steps || []).some(st => stepIdx(st) === k) ? 0 : exact[k]), 0);
  if (unlisted > 0) bad.push('score steps: a place that adds points is not listed');
  if (p.si && (p.steps || []).length && ptsSum !== p.si.after - p.si.n) bad.push(`score steps: the points add up to ${ptsSum}, but the score rises by ${p.si.after - p.si.n}`);
  // the 199's top things: the front door, when listed, names its best position
  (p.todo || []).forEach(d => { if (d.room === door && d.more !== doorMoveLine(di, true)) bad.push('top things: front door does not name its best position'); });
  // counts
  const n = v => placed.filter(i => i.v === v).length + (di.v === v);
  ['best', 'ok', 'none', 'avoid'].forEach(v => { if (p.counts[v] !== n(v)) bad.push(`counts: ${v} is ${p.counts[v]}, should be ${n(v)}`); });
  return bad;
}
const AUDIT_LOG = 'revroom-report-check';
function auditFail(m) {
  const list = m.audit || [];
  if (!list.length) return false;
  try { console.error('Report check failed', m.no, list); const L = JSON.parse(localStorage.getItem(AUDIT_LOG) || '[]'); L.push({at: Date.now(), no: m.no, problems: list.slice(0, 20)}); localStorage.setItem(AUDIT_LOG, JSON.stringify(L.slice(-20))); } catch {}
  return true;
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
  // our pick: the highest score; on a tie, fewer Avoid, then the better front door, then fewer Doubtful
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
  // Atish, 26 Dec 2026: the comparison already gives every detail, so it never suggests the ₹499 Vastu Plan Check; only the follow-up services
  secs.push({h: tr('What to do next', 'এরপর কী করবেন?'), svc: NEXT_SVC(), p: [CONTACT_LINE()]});
  secs.push({h: tr('About this report', 'এই রিপোর্ট সম্পর্কে'), small: [COST_NOTE(), ...ABOUT_P()]});
  const m = {cmp: true, title: tr('Smart Vastu Compare Report', 'স্মার্ট বাস্তু তুলনা রিপোর্ট'), no: cmpNo(homes), date: repDate(), secs, foot: FOOT(), audit: rows.flatMap(r => r.p.audit.map(x => `${nm(r.h)}: ${x}`))};
  m.audit.push(...noUpsell(m));
  return m;
}
function reportTextFrom(m) {
  const L = [BRAND + ' · ' + m.title, tr('Report no. ', 'রিপোর্ট নং ') + m.no + ' · ' + m.date];
  m.secs.forEach(s => {
    L.push('', s.h.toUpperCase());
    if (s.score) { L.push(`${s.score.n}/100 · ${vt(scoreV(s.score.n))} · ${scoreLabel(s.score.n)}`); if (s.score.counts) L.push(vCount(s.score.counts)); if (s.score.after) L.push(s.score.after); }
    if (s.lead) L.push(s.lead);
    if (s.kv) s.kv.forEach(([k, v]) => L.push(`${k}: ${v}`));
    if (s.bars) s.bars.forEach(b => L.push(`${b.name}: ${b.n}/100` + (b.pick ? tr(' (our pick)', ' (আমাদের পছন্দ)') : '')));
    if (s.todo) s.todo.forEach((t, i) => L.push(`${i + 1}. ${t.room}: ${t.tip} (${tr('Likely cost', 'সম্ভাব্য খরচ')}: ${TIER_BADGE(t.tier)})` + (t.more ? ' ' + t.more : '')));
    if (s.fig) s.fig.items.forEach(it => L.push(`${it.n}. ${it.name} · ${it.z} · ${vt(it.v)}`));
    if (s.p) s.p.forEach(x => L.push(x));
    if (s.list) s.list.forEach(x => L.push('• ' + x));
    if (s.table) s.table.rows.forEach((r, i) => { L.push(`${r.total ? '' : i + 1 + '. '}${r.c[0]} · ${r.c[1]} · ${String(r.c[2]).replace(/\n/g, ', ')}`); if (r.c[3]) L.push('   ' + r.c[3]); if (r.sub) L.push('   ' + r.sub); });
    if (s.fixes) s.fixes.forEach(g => { L.push('', g.h + ':', g.sub); g.lines.forEach(l => L.push('• ' + l.t, '   ' + tr('For ', 'যার জন্য: ') + l.rooms.join(', ') + '. ' + l.why)); });
    if (s.svc) s.svc.forEach(v => L.push(`• ${v.t} (${svcPrice(v)}): ${v.d}`));
    if (s.small) s.small.forEach(x => L.push(x));
  });
  L.push('', m.foot);
  return bnD(L.join('\n'));
}

/* ===== Save as PDF =====
   Phones ignore window.print() inside apps (WhatsApp, Instagram, Claude, Gmail), so the page draws the report
   itself onto A4 pages, wraps them in a PDF file, and offers it to save or share. A picture of each page is
   shown too, as a fallback that works everywhere (press and hold, or a screenshot). */
const A4 = {w: 1240, h: 1754, m: 90}; // 150 dots per inch
const bnD = t => LANG !== 'bn' ? String(t) : bnDigits(t);
async function reportPages(m) {
  if (auditFail(m)) throw Object.assign(new Error('report check failed'), {audit: m.audit});
  try { await Promise.all(['600 40px Playfair', '400 26px Archivo', '600 26px Archivo', '400 26px Bangla', '600 26px Bangla'].map(f => document.fonts.load(f, 'Aবা'))); } catch {}
  for (const s of m.secs) if (s.fig && s.fig.src && !s.fig.img) { try { const im = new Image(); im.src = s.fig.src; await im.decode(); s.fig.img = im; } catch {} }
  // Use the largest size that gives the fewest pages, so a report never spills a few lines onto an extra page.
  // Also try the 16-zone drawing after the room table (the table can split across pages, the drawing cannot), so a
  // drawing that does not fit leaves no half-empty page. Pick the fewest pages, then the larger text, then the usual order.
  const orders = [m];
  m.secs.forEach((s, i) => { if (s.fig) { const t = m.secs.findIndex((x, j) => j > i && x.table); if (t > i) { const a = m.secs.slice(); a.splice(i, 1); a.splice(t, 0, s); orders.push({...m, secs: a}); } } });
  // and the short property box ahead of the top tips (the tips stay whole, so they may need a fresh page)
  orders.slice().forEach(o => { const i = o.secs.findIndex((x, j) => x.todo && o.secs[j + 1] && o.secs[j + 1].kv); if (i >= 0) { const a = o.secs.slice(); [a[i], a[i + 1]] = [a[i + 1], a[i]]; orders.push({...o, secs: a}); } });
  // one home's report may use a slightly smaller size to keep to its usual 3 or 6 pages; the comparison keeps the three sizes
  const ks = m.cmp ? [1, 0.94, 0.88] : [1, 0.94, 0.88, 0.84]; let best = null;
  // fewest pages first; then the least empty space left mid-report (a large drawing pushed over leaves a half-empty page),
  // counting larger text as a small plus so the report is not shrunk for a few lines
  // a table broken across two pages counts like a large empty gap, so a layout that keeps tables whole wins when pages are equal
  const cost = (p, k) => p.length * 1e5 + p.gap + (p.tsplit || 0) * 1500 - k * 400;
  for (const k of ks) for (const o of orders) { const p = drawPages(o, k); p.cost = cost(p, k); if (!best || p.cost < best.cost) best = p; }
  return best;
}
function drawPages(m, k) {
  const F = (w, px, serif) => `${w} ${px}px ${serif ? 'Playfair,Bangla,Georgia,serif' : 'Archivo,Bangla,system-ui,sans-serif'}`;
  const C = {ink: '#0E2A1F', dim: '#55645C', gold: '#B8890F', line: '#D9D3C4', band: '#0E2A1F', head: '#F1ECDF',
    v: {best: ['#1F7A4D', '#DDF0E4'], ok: ['#2E6B45', '#E8F3EC'], none: ['#8A6A0A', '#F6E8BF'], avoid: ['#B3261E', '#F8DCD8'], out: ['#5E6B64', '#ECECE7']}};
  const BAR = {best: '#1F7A4D', ok: '#6BAF5B', none: '#D4A017', avoid: '#B3261E'};
  const W = A4.w / k - 2 * A4.m;
  const pages = []; let cx, y, marks, tsplit = 0;
  const wrap = (t, maxW) => { const out = []; String(t).split('\n').forEach(par => { let line = ''; par.split(/\s+/).filter(Boolean).forEach(w => { const t2 = line ? line + ' ' + w : w; if (cx.measureText(t2).width > maxW && line) { out.push(line); line = w; } else line = t2; }); out.push(line); }); return out; };
  const rr = (x, y0, w, h, r, fill) => { cx.beginPath(); cx.moveTo(x + r, y0); cx.arcTo(x + w, y0, x + w, y0 + h, r); cx.arcTo(x + w, y0 + h, x, y0 + h, r); cx.arcTo(x, y0 + h, x, y0, r); cx.arcTo(x, y0, x + w, y0, r); cx.closePath(); cx.fillStyle = fill; cx.fill(); };
  // The legend at the foot of each page, like the one on a drawing: it explains only what that page shows.
  // Marks: 'rate' (the four ratings), 'scale' (score out of 100), 'pts' (points under a rating), 'zone', 'cost:<k>'.
  const LW = A4.w - 2 * A4.m, LX = A4.m, LBL = 150, CELLP = 140;
  const legRows = ms => {
    const r = [], has = t => ms.has(t), costs = COSTS().filter(c => has('cost:' + c.k)), R = LEG_RATE(), CS = COST_SHORT();
    if (has('rate')) r.push({t: tr('Ratings', 'মূল্যায়ন'), grid: ['best', 'ok', 'none', 'avoid'].map(v => ({pill: v, l: vt(v), d: R[v]}))});
    if (has('scale') || has('pts')) r.push({t: tr('Score', 'স্কোর'), d: [has('scale') ? tr('Out of 100: 100 is the best, 0 the lowest. On the bar, 85 to 100 is Best, 70 to 84 Good, 50 to 69 Doubtful and below 50 Avoid.', '১০০-এর মধ্যে: ১০০ সবচেয়ে ভালো, ০ সবচেয়ে কম। দাগে ৮৫ থেকে ১০০ "সেরা", ৭০ থেকে ৮৪ "ভালো", ৫০ থেকে ৬৯ "সংশোধন প্রয়োজন", ৫০-এর নিচে "এড়িয়ে চলুন"।') : '',
      has('pts') ? tr('"−10 points" under a rating: that place lowers the score by 10.', 'মূল্যায়নের নিচে "−10 নম্বর": ওই জায়গার জন্য স্কোর ১০ কমেছে।') : ''].filter(Boolean).join(' ')});
    if (has('zone')) r.push({t: tr('Zone', 'দিক'), d: tr('One of the 16 directions of your home, seen from its centre, like the points of a compass. "North-east" is the corner between North and East.', 'বাড়ির মাঝখান থেকে দেখা ১৬টি দিকের একটি, কম্পাসের মতো। "উত্তর-পূর্ব" মানে উত্তর ও পূর্বের মাঝের কোণ।')});
    if (costs.length) r.push({t: tr('Likely cost', 'সম্ভাব্য খরচ'), lead: tr('What the cost label means: roughly how much this change will cost you.', 'খরচের লেবেলের মানে: এই পরিবর্তনে মোটামুটি কত খরচ হতে পারে।'), grid: costs.map(c => ({cost: c.k, l: c.badge, d: CS[c.k]}))});
    return r;
  };
  const legDraw = (ms, top, dry) => { // the legend's height; drawn too unless dry
    const rows = legRows(ms); if (!rows.length) return 0;
    let q = top + 14; if (!dry) { cx.fillStyle = C.dim; cx.font = F(600, 17, false); cx.fillText(tr('LEGEND: WHAT THE COLOURS AND LABELS ON THIS PAGE MEAN', 'সংকেত: এই পাতার রং ও লেবেলের মানে'), LX + 18, q); } q += 30;
    const x0 = LX + 18 + LBL, cw = (LW - 36 - LBL) / 2;
    rows.forEach(r => {
      if (!dry) { cx.fillStyle = C.ink; cx.font = F(600, 18, false); cx.fillText(r.t, LX + 18, q + 4); }
      if (r.lead) { if (!dry) { cx.fillStyle = C.ink; cx.font = F(400, 17, false); cx.fillText(r.lead, x0, q + 4); } q += 30; }
      if (r.d) { cx.font = F(400, 17, false); const ls = wrap(r.d, LW - 36 - LBL); if (!dry) { cx.fillStyle = C.ink; ls.forEach((t, j) => cx.fillText(t, x0, q + 4 + j * 24)); } q += ls.length * 24 + 8; }
      if (r.grid) for (let i = 0; i < r.grid.length; i += 2) {
        let rh = 30; r.grid.slice(i, i + 2).forEach((g, j) => { const gx = x0 + j * cw; cx.font = F(400, 17, false); const ls = wrap(g.d, cw - CELLP - 10); rh = Math.max(rh, ls.length * 23 + 8);
          if (dry) return;
          if (g.pill) { const c2 = C.v[g.pill]; rr(gx, q, CELLP - 14, 28, 6, c2[1]); cx.fillStyle = c2[0]; cx.fillRect(gx, q, 6, 28); cx.font = F(600, 16, false); cx.textAlign = 'center'; cx.fillText(g.l, gx + (CELLP - 8) / 2, q + 6); cx.textAlign = 'left'; }
          else { rr(gx, q, CELLP - 14, 28, 14, COST_COL[g.cost]); cx.fillStyle = '#FFFFFF'; cx.font = F(600, 14, false); cx.textAlign = 'center'; cx.fillText(g.l, gx + (CELLP - 14) / 2, q + 7); cx.textAlign = 'left'; }
          cx.fillStyle = C.ink; cx.font = F(400, 17, false); ls.forEach((t, z) => cx.fillText(t, gx + CELLP, q + 5 + z * 23)); });
        q += rh + 4;
      }
      q += 6;
    });
    return q - top + 6;
  };
  const legH = ms => { const t = cx.getTransform(); cx.setTransform(1, 0, 0, 1, 0, 0); const h = legDraw(ms, 0, true); cx.setTransform(t); return h; };
  const bottomFor = ms => { const h = legH(ms); return (A4.h - 104 - (h ? h + 18 : 0)) / k; };
  const page = () => {
    if (pages.length) pages[pages.length - 1].gap = Math.max(0, (bottomFor(marks) - y) * k); // empty space left at the bottom of the page just filled
    const cv = document.createElement('canvas'); cv.width = A4.w; cv.height = A4.h; cx = cv.getContext('2d'); marks = new Set(); pages.push({cv, marks});
    { const ft = cx.fillText.bind(cx), mt = cx.measureText.bind(cx); cx.fillText = (t, ...a) => ft(bnD(t), ...a); cx.measureText = t => mt(bnD(t)); }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#FFFFFF'; cx.fillRect(0, 0, A4.w, A4.h); cx.textBaseline = 'top';
    cx.fillStyle = C.band; cx.fillRect(0, 0, A4.w, 150);
    cx.fillStyle = '#D4A017'; cx.fillRect(0, 150, A4.w, 6);
    cx.fillStyle = '#F6F3EC'; cx.font = F(600, 40, true); cx.fillText(BRAND, A4.m, 34);
    cx.fillStyle = '#E8C25A'; cx.font = F(400, 26, false); cx.fillText(m.title, A4.m, 90);
    cx.textAlign = 'right'; cx.fillStyle = '#F6F3EC'; cx.font = F(600, 22, false); cx.fillText(tr('Report number: ', 'রিপোর্ট নম্বর: ') + m.no, A4.w - A4.m, 44);
    cx.fillStyle = '#B9C8BF'; cx.font = F(400, 22, false); cx.fillText(tr('Date: ', 'তারিখ: ') + m.date, A4.w - A4.m, 92); cx.textAlign = 'left';
    cx.setTransform(k, 0, 0, k, 0, 0); y = 196 / k;
  };
  // need(height, marks...): a new page unless the block, and the legend rows it adds, fit on this one
  const need = (hgt, ...ms) => { if (y + hgt > bottomFor(new Set([...marks, ...ms]))) page(); ms.forEach(x => marks.add(x)); };
  const para = (t, font, color, lh, indent = 0) => { cx.font = font; wrap(t, W - indent).forEach(l => { need(lh); cx.font = font; cx.fillStyle = color; cx.fillText(l, A4.m + indent, y); y += lh; }); };
  let hn = 0;
  const heading = (s, more, ms = []) => {
    // a home's own part starts on a fresh page, unless more than a third of this page is still free (then it carries on here)
    if (s.page && y > 196 / k + 10 && bottomFor(marks) - y < 0.33 * (bottomFor(marks) - 196 / k)) page();
    if (s.sub) { need(70 + more, ...ms); cx.fillStyle = C.ink; cx.font = F(600, 27, true); cx.fillText(s.h, A4.m, y); y += 46; return; }
    need(70 + more, ...ms); const t = (++hn) + '. ' + s.h; cx.fillStyle = C.gold; cx.fillRect(A4.m, y + 6, 6, 30); cx.fillStyle = C.ink; cx.font = F(600, 32, true); cx.fillText(t, A4.m + 20, y); y += 54;
  };
  // The green-to-red score bar (Atish's ask): four labelled bands, the score marked, and how to read it.
  const gauge = n => {
    const bands = [['best', 85, 100], ['ok', 70, 84], ['none', 50, 69], ['avoid', 0, 49]], sw = W / 4, bh = 44;
    need(200, 'rate', 'scale');
    const bi = bands.findIndex(([, lo]) => n >= lo), [, lo, hi] = bands[bi], fr = (hi + 1 - n) / (hi + 1 - lo);
    const mx = A4.m + bi * sw + Math.max(0.08, Math.min(0.92, fr)) * sw, lab = tr('Your score: ', 'আপনার স্কোর: ') + n;
    cx.font = F(600, 22, false); const tw = cx.measureText(lab).width + 28, bx = Math.max(A4.m, Math.min(A4.m + W - tw, mx - tw / 2));
    rr(bx, y, tw, 38, 19, C.ink); cx.fillStyle = '#FFFFFF'; cx.textAlign = 'center'; cx.fillText(lab, bx + tw / 2, y + 8); cx.textAlign = 'left';
    cx.fillStyle = C.ink; cx.beginPath(); cx.moveTo(mx - 10, y + 37); cx.lineTo(mx + 10, y + 37); cx.lineTo(mx, y + 52); cx.closePath(); cx.fill();
    y += 56;
    const g = cx.createLinearGradient(A4.m, 0, A4.m + W, 0);
    [['#1E7A4B', 0], ['#5FA052', 0.32], ['#E0A417', 0.6], ['#D2611C', 0.78], ['#B3261E', 1]].forEach(([c, t]) => g.addColorStop(t, c));
    cx.save(); rr(A4.m, y, W, bh, bh / 2, '#000'); cx.clip(); cx.fillStyle = g; cx.fillRect(A4.m, y, W, bh);
    cx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 1; i < 4; i++) cx.fillRect(A4.m + i * sw - 1.5, y, 3, bh); cx.restore();
    bands.forEach(([v], i) => { const f = F(600, 21, false); cx.font = f; const lw = cx.measureText(vt(v)).width, b0 = A4.m + i * sw, b1 = b0 + sw; let cxp = b0 + sw / 2;
      if (Math.abs(mx - cxp) < lw / 2 + 10) { const L = mx - b0, R = b1 - mx; cxp = L >= R ? b0 + L / 2 : mx + R / 2; if (Math.max(L, R) < lw + 16) cxp = L >= R ? mx - lw / 2 - 10 : mx + lw / 2 + 10; }
      cx.fillStyle = '#FFFFFF'; cx.textAlign = 'center'; cx.fillText(vt(v), cxp, y + (bh - 24) / 2); cx.textAlign = 'left'; });
    cx.strokeStyle = C.ink; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(mx, y - 2); cx.lineTo(mx, y + bh + 2); cx.stroke();
    y += bh + 8;
    bands.forEach(([v, a, b], i) => { cx.textAlign = 'center'; cx.fillStyle = C.v[v][0]; cx.font = F(600, 19, false); cx.fillText(`${a}–${b}`, A4.m + i * sw + sw / 2, y); cx.textAlign = 'left'; });
    y += 34;
    para(tr('How to read this bar: 100 is the best and 0 is the lowest. It runs from green (Best) on the left to red (Avoid) on the right, and the black line marks your home\'s score.', 'দাগটি কীভাবে পড়বেন: ১০০ সবচেয়ে ভালো, ০ সবচেয়ে কম। বাঁদিকে সবুজ (সেরা) থেকে ডানদিকে লাল (এড়িয়ে চলুন) পর্যন্ত, আর কালো রেখাটি আপনার বাড়ির স্কোর দেখায়।'), F(400, 21, false), C.dim, 30);
    y += 16;
  };
  const countChart = c => {
    const keys = ['best', 'ok', 'none', 'avoid'], tot = keys.reduce((a, k2) => a + c[k2], 0) || 1;
    need(190, 'rate'); cx.fillStyle = C.dim; cx.font = F(600, 21, false); cx.fillText(tr('HOW THE ROOMS AND THE FRONT DOOR RATE', 'ঘর ও সদর দরজার মূল্যায়ন'), A4.m, y); y += 36;
    let x = A4.m; keys.forEach(k2 => { const w = W * c[k2] / tot; if (w) { cx.fillStyle = BAR[k2]; cx.fillRect(x, y, w, 30); } x += w; }); y += 44;
    const cw = W / 4; keys.forEach((k2, i) => { const x0 = A4.m + i * cw; cx.fillStyle = BAR[k2]; cx.fillRect(x0, y + 4, 22, 22); cx.fillStyle = C.ink; cx.font = F(600, 30, false); cx.fillText(String(c[k2]), x0 + 34, y); const nw = cx.measureText(String(c[k2])).width; cx.font = F(400, 21, false); cx.fillStyle = C.dim; wrap(vt(k2), cw - nw - 50).forEach((t, j) => cx.fillText(t, x0 + 44 + nw, y + 6 + j * 26)); });
    y += 58;
    para(tr('Each colour shows how many places (the rooms and the front door) got that rating. The legend at the bottom of the page says what each rating means.', 'প্রতিটি রং দেখায় কতগুলি জায়গা (ঘর ও সদর দরজা) সেই মূল্যায়ন পেয়েছে। প্রতিটি মূল্যায়নের মানে পাতার নিচের সংকেতে দেওয়া আছে।'), F(400, 20, false), C.dim, 28);
    y += 14;
  };
  const costChip = (tier, xr, y0) => { const t = TIER_BADGE(tier); cx.font = F(600, 16, false); const tw = cx.measureText(t).width + 26; rr(xr - tw, y0, tw, 30, 15, COST_COL[tier]); cx.fillStyle = '#FFFFFF'; cx.textAlign = 'center'; cx.fillText(t, xr - tw / 2, y0 + 7); cx.textAlign = 'left'; return tw; };
  // How tall the drawing and its key are at a given width (share of the page width).
  const KEY_NOTE = () => tr('Numbered dot: a room, coloured by its rating. Dashed lines: the 16 zones, drawn from the centre of the home. Shaded box: the centre. Circles at the edge: the main directions.', 'নম্বর দেওয়া বিন্দু: একটি ঘর, তার মূল্যায়নের রঙে। ডটেড দাগ: বাড়ির মাঝখান থেকে টানা ১৬টি দিক। হালকা রঙের বাক্স: মাঝখান। ধারের গোল চিহ্ন: প্রধান দিকগুলি।');
  const figSize = (g, frac) => {
    const fw = Math.round(W * frac), fh = Math.round(fw * g.ar), kw = W - fw - 34;
    cx.font = F(400, 21, false); let kh = 40 + 6;
    [tr('Front door · ', 'সদর দরজা · ') + vt(g.door.v), ...g.items.map(it => `${it.name} · ${it.z} · ${vt(it.v)}`)].forEach(t => { kh += wrap(t, kw - 52).length * 28 + 12; });
    cx.font = F(400, 19, false); kh += wrap(KEY_NOTE(), kw).length * 26;
    cx.font = F(400, 20, false); const nh = wrap(g.src2 || g.note, W).length * 28 + 42;
    return {fw, fh, h: Math.max(fh, kh) + nh};
  };
  // Shrink the drawing a little (never below 0.36 of the width) rather than leave half a page empty.
  const FIG_FR = [0.44, 0.41, 0.38, 0.36];
  const figMin = g => figSize(g, FIG_FR[FIG_FR.length - 1]).h;
  const drawFig = g => {
    const bot = bottomFor(new Set([...marks, 'zone', 'rate']));
    let fr = FIG_FR.find(f => y + figSize(g, f).h <= bot) || FIG_FR[0];
    const fw = figSize(g, fr).fw, fh = Math.round(fw * g.ar), x0 = A4.m, y0 = (need(figSize(g, fr).h - 42, 'zone', 'rate'), y), P = (u, v) => [x0 + u * fw, y0 + v * fh];
    cx.save(); cx.fillStyle = '#FBF9F3'; cx.fillRect(x0, y0, fw, fh); cx.strokeStyle = C.line; cx.lineWidth = 2; cx.strokeRect(x0, y0, fw, fh);
    cx.beginPath(); cx.rect(x0, y0, fw, fh); cx.clip();
    if (g.img && g.pb) { const [a, b] = P(g.pb[0], g.pb[1]), [c2, d] = P(g.pb[2], g.pb[3]); cx.globalAlpha = 0.85; cx.drawImage(g.img, a, b, c2 - a, d - b); cx.globalAlpha = 1; }
    const poly = () => { cx.beginPath(); g.pts.forEach((p, i) => { const [a, b] = P(p[0], p[1]); i ? cx.lineTo(a, b) : cx.moveTo(a, b); }); cx.closePath(); };
    if (!g.img) { poly(); cx.fillStyle = '#FFFFFF'; cx.fill(); }
    const [ox, oy] = P(g.cx, g.cy), far = fw + fh;
    cx.save(); poly(); cx.clip();
    cx.strokeStyle = 'rgba(184,137,15,0.9)'; cx.lineWidth = 2; cx.setLineDash([10, 7]);
    g.rays.forEach(d => { const L = Math.hypot(d[0] * fw, d[1] * fh); cx.beginPath(); cx.moveTo(ox, oy); cx.lineTo(ox + d[0] * fw / L * far, oy + d[1] * fh / L * far); cx.stroke(); });
    cx.setLineDash([]); const [b1, b2] = P(g.box[0], g.box[1]), [b3, b4] = P(g.box[2], g.box[3]); cx.fillStyle = 'rgba(212,160,23,0.12)'; cx.fillRect(b1, b2, b3 - b1, b4 - b2); cx.strokeStyle = C.gold; cx.strokeRect(b1, b2, b3 - b1, b4 - b2);
    cx.restore();
    poly(); cx.strokeStyle = C.ink; cx.lineWidth = 3; cx.stroke();
    const edge = (d, inset) => { const ux = d[0] * fw, uy = d[1] * fh, L = Math.hypot(ux, uy), vx = ux / L, vy = uy / L; const t = Math.min(vx ? Math.abs(((vx > 0 ? x0 + fw - inset : x0 + inset) - ox) / vx) : 1e9, vy ? Math.abs(((vy > 0 ? y0 + fh - inset : y0 + inset) - oy) / vy) : 1e9); return [ox + vx * t, oy + vy * t]; };
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    if (LANG !== 'bn') g.zones.forEach((z, k2) => { if (k2 % 2) { const [a, b] = edge(z.d, 20); cx.fillStyle = C.dim; cx.font = F(400, 15, false); cx.fillText(z.t, a, b); } });
    g.labs.forEach(l => { const [a, b] = edge(l.d, 26); cx.fillStyle = '#FFFFFF'; cx.beginPath(); cx.arc(a, b, 22, 0, 7); cx.fill(); cx.strokeStyle = C.gold; cx.lineWidth = 2; cx.stroke(); cx.fillStyle = C.ink; cx.font = F(600, l.t.length > 2 ? 15 : 19, false); cx.fillText(l.t, a, b + 1); });
    // the number sits off to the upper left of the spot, joined by a short line, so it never covers the room name on the plan
    g.items.forEach(it => { const [a0, b0] = P(it.x, it.y), col = C.v[it.v] || C.v.none, a = Math.max(x0 + 20, a0 - 30), b = Math.max(y0 + 20, b0 - 28);
      cx.strokeStyle = col[0]; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(a, b); cx.lineTo(a0 - 6, b0 - 6); cx.stroke();
      cx.fillStyle = col[0]; cx.beginPath(); cx.arc(a, b, 15, 0, 7); cx.fill(); cx.strokeStyle = '#FFFFFF'; cx.lineWidth = 3; cx.stroke(); cx.fillStyle = '#FFFFFF'; cx.font = F(600, 17, false); cx.fillText(String(it.n), a, b + 1); });
    { const [a, b] = P(g.door.x, g.door.y), col = C.v[g.door.v] || C.v.none; cx.fillStyle = col[0]; cx.fillRect(a - 26, b - 13, 52, 26); cx.fillStyle = '#FFFFFF'; cx.font = F(600, 15, false); cx.fillText(tr('DOOR', 'দরজা'), a, b + 1); }
    cx.restore(); cx.textAlign = 'left'; cx.textBaseline = 'top';
    // the key, beside the picture
    let ky = y0 + 4; const kx = x0 + fw + 34, kw = W - fw - 34;
    cx.fillStyle = C.dim; cx.font = F(600, 20, false); cx.fillText(tr('KEY: WHAT THE DRAWING SHOWS', 'চিহ্ন: ছবিতে কী দেখানো আছে'), kx, ky); ky += 36;
    const keyRow = (mk, txt, col) => { cx.font = F(400, 21, false); const ls = wrap(txt, kw - 52); mk(kx + 17, ky + 14, col); cx.fillStyle = C.ink; ls.forEach((t, j) => cx.fillText(t, kx + 48, ky + 2 + j * 28)); ky += ls.length * 28 + 12; };
    const dot = n => (a, b, col) => { cx.fillStyle = col[0]; cx.beginPath(); cx.arc(a, b, 15, 0, 7); cx.fill(); cx.fillStyle = '#FFFFFF'; cx.font = F(600, 16, false); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(String(n), a, b + 1); cx.textAlign = 'left'; cx.textBaseline = 'top'; };
    keyRow((a, b, col) => { cx.fillStyle = col[0]; cx.fillRect(a - 17, b - 9, 34, 18); }, tr('Front door · ', 'সদর দরজা · ') + vt(g.door.v), C.v[g.door.v] || C.v.none);
    g.items.forEach(it => keyRow(dot(it.n), `${it.name} · ${it.z} · ${vt(it.v)}`, C.v[it.v] || C.v.none));
    ky += 6; cx.font = F(400, 19, false); wrap(KEY_NOTE(), kw).forEach(t => { cx.fillStyle = C.dim; cx.fillText(t, kx, ky); ky += 26; });
    y = Math.max(y0 + fh, ky) + 14; para(g.src2 || g.note, F(400, 20, false), C.dim, 28); y += 28;
  };
  // Blocks that must stay whole on one page (Atish's review): the top tips, each cost group with its items, the services.
  // Measured first, so a block that would split starts on the next page instead. Only a block taller than most of a page may split.
  const cap = () => 0.82 * (bottomFor(new Set()) - 196 / k);
  const linesH = (t, font, w, lh) => { cx.font = font; return wrap(t, w).length * lh; };
  const todoH = s => (s.lead ? linesH(s.lead, F(400, 21, false), W, 30) + 10 : 0) + s.todo.reduce((a, t) => {
    cx.font = F(600, 16, false); const cw2 = Math.max(cx.measureText(TIER_BADGE(t.tier)).width + 26, 110) + 24;
    return a + Math.max(linesH(t.room, F(600, 23, false), W - 72 - cw2, 32) + linesH(t.tip, F(400, 22, false), W - 72 - cw2, 30) + (t.more ? linesH(t.more, F(400, 20, false), W - 72 - cw2, 28) + 6 : 0) + 30, 92); }, 0) + 24;
  const svcH = s => s.svc.reduce((a, v) => a + linesH(v.d, F(400, 22, false), W - 60, 31) + 98, 0);
  const fixH = g => 56 + (g.sub ? linesH(g.sub, F(400, 21, false), W - 20, 29) + 8 : 0) + g.lines.reduce((a, l) =>
    a + linesH(l.t, F(600, 23, false), W - 40, 32) + linesH(tr('For ', 'যার জন্য: ') + l.rooms.join(', ') + '. ' + l.why, F(400, 21, false), W - 40, 29) + 10, 0) + 8;
  const whole = h => h <= cap() ? h : 150;
  const fixNeed = g => g.lines.length > 3 ? Math.min(whole(fixH(g)), fixH({...g, lines: g.lines.slice(0, 2)})) : whole(fixH(g));
  const listH = s => (s.lead ? linesH(s.lead, F(400, 22, false), W, 32) + 14 : 0) + s.list.reduce((a, t) => a + linesH(t, F(400, 24, false), W - 40, 34) + 8, 0) + 18;
  // a table keeps its header with at least its first three rows (or all, if fewer); a longer table may carry on, header repeated
  const tableH = s => { const cw = s.table.cw || [0.21, 0.19, 0.18, 0.42];
    return 80 + s.table.rows.slice(0, 3).reduce((a, r) => a + Math.max(...r.c.map((t, i) => linesH(t, i === 0 ? F(600, 23, false) : F(400, 22, false), cw[i] * W - 24, 31) + (r.sub && i === s.table.subCol ? linesH(r.sub, F(400, 20, false), cw[i] * W - 24, 28) + 12 : 0))) + 24, 0)
      + (s.table.rows.length <= 3 && s.note ? linesH(s.note, F(400, 20, false), W, 28) + 34 : 0); };
  const tierMarks = s => s.todo ? s.todo.map(t => 'cost:' + t.tier) : s.fixes && s.fixes[0] ? ['cost:' + s.fixes[0].k]
    : s.score ? ['rate', 'scale'] : s.kv && s.kv.some(x => x[2]) ? ['rate'] : [];
  page();
  m.secs.forEach(s => {
    // the score box, its colour bar and the score that can be reached stay together; the property box stays whole
    const scoreH = sc => 146 + 56 + 52 + 34 + 90 + (sc.counts ? 230 : 0) + (sc.after ? linesH(sc.after, F(600, 24, false), W, 34) + linesH(sc.afterNote, F(400, 20, false), W, 28) : 0) + 22;
    const kvH = kv => kv.reduce((a, [k2, v]) => a + Math.max(1, linesH(v, F(400, 24, false), W - 350, 34) / 34) * 34 + 18, 0) + 20;
    const more = s.score ? whole(scoreH(s.score)) : s.fig ? figMin(s.fig) + 110 : s.table ? (s.lead ? linesH(s.lead, F(400, 22, false), W, 32) + 14 : 0) + tableH(s) : s.todo ? whole(todoH(s))
      : s.fixes ? (s.lead ? linesH(s.lead, F(400, 22, false), W, 32) + 10 : 0) + fixNeed(s.fixes[0]) : s.kv ? whole(kvH(s.kv)) : s.svc ? whole(svcH(s)) : s.list ? whole(listH(s)) : s.p || s.small ? whole((s.p ? s.p.reduce((a, x) => a + linesH(x, F(400, 25, false), W, 36) + 8, 0) + 22 : 0)
        + (s.small ? s.small.reduce((a, x) => a + linesH(x, F(400, 21, false), W, 30) + 10, 0) + 16 : 0)) : 40;
    heading(s, more, tierMarks(s));
    if (s.score) {
      const n = s.score.n, col = C.v[scoreV(n)], hh = 120; need(hh + 30, 'rate', 'scale');
      cx.fillStyle = col[1]; cx.fillRect(A4.m, y, W, hh); cx.fillStyle = col[0]; cx.fillRect(A4.m, y, 8, hh);
      cx.font = F(600, 72, true); const nw = cx.measureText(String(n)).width; cx.fillText(String(n), A4.m + 32, y + 18);
      cx.font = F(400, 28, false); cx.fillStyle = C.dim; cx.fillText('/100', A4.m + 40 + nw, y + 56);
      const x2 = A4.m + 230; cx.fillStyle = col[0]; cx.font = F(600, 30, false); cx.fillText(vt(scoreV(n)) + ' · ' + scoreLabel(n), x2, y + 24);
      cx.fillStyle = C.dim; cx.font = F(400, 22, false); cx.fillText(tr('Vastu score out of 100 (100 is the best)', '১০০-এর মধ্যে বাস্তু স্কোর (১০০ সবচেয়ে ভালো)'), x2, y + 70);
      y += hh + 26;
      gauge(n);
      if (s.score.counts) countChart(s.score.counts);
      if (s.score.after) { para(s.score.after, F(600, 24, false), C.v.best[0], 34); para(s.score.afterNote, F(400, 20, false), C.dim, 28); }
      y += 22;
    }
    if (s.bars) {
      s.bars.forEach(b => {
        need(112, 'rate', 'scale'); const col = C.v[scoreV(b.n)], bc = BAR[scoreV(b.n)];
        cx.fillStyle = b.pick ? col[1] : '#F7F4EC'; cx.fillRect(A4.m, y, W, 96); if (b.pick) { cx.fillStyle = col[0]; cx.fillRect(A4.m, y, 8, 96); }
        cx.fillStyle = C.ink; cx.font = F(600, 26, false); cx.fillText(b.name, A4.m + 24, y + 14);
        if (b.pick) { cx.font = F(600, 26, false); const nx = A4.m + 24 + cx.measureText(b.name).width + 16; cx.font = F(600, 19, false); const t = tr('OUR PICK', 'আমাদের পছন্দ'), tw = cx.measureText(t).width + 24; cx.fillStyle = col[0]; cx.fillRect(nx, y + 14, tw, 30); cx.fillStyle = '#FFFFFF'; cx.fillText(t, nx + 12, y + 19); }
        cx.fillStyle = col[0]; cx.font = F(600, 34, true); cx.textAlign = 'right'; cx.fillText(`${b.n}/100`, A4.m + W - 24, y + 10); const sw2 = cx.measureText(`${b.n}/100`).width; cx.font = F(600, 21, false); cx.fillText(vt(scoreV(b.n)), A4.m + W - 40 - sw2, y + 20); cx.textAlign = 'left';
        const bx = A4.m + 24, bw = W - 48; cx.fillStyle = '#FFFFFF'; cx.fillRect(bx, y + 62, bw, 14); cx.fillStyle = bc; cx.fillRect(bx, y + 62, bw * b.n / 100, 14);
        if (b.after > b.n) { cx.strokeStyle = C.v.best[0]; cx.lineWidth = 2; cx.setLineDash([6, 4]); cx.strokeRect(bx + bw * b.n / 100, y + 62, bw * (b.after - b.n) / 100, 14); cx.setLineDash([]); }
        y += 106;
      });
      y += 4; para(s.lead, F(400, 20, false), C.dim, 28);
      y += 26;
    } else if (s.lead && !s.fixes && !s.todo) { para(s.lead, F(400, 22, false), C.dim, 32); y += 14; }
    if (s.fig) drawFig(s.fig);
    if (s.kv) {
      const kw = 330;
      s.kv.forEach(([k2, v, pill], i) => {
        cx.font = F(400, 24, false); const lines = wrap(v, W - kw - 20), hh = Math.max(1, lines.length) * 34 + 18; if (pill) need(hh, 'rate'); else need(hh);
        if (i % 2 === 0) { cx.fillStyle = '#F7F4EC'; cx.fillRect(A4.m, y, W, hh); }
        cx.fillStyle = C.dim; cx.font = F(400, 23, false); cx.fillText(k2, A4.m + 16, y + 10);
        if (pill) { const c2 = C.v[pill]; cx.font = F(600, 22, false); const pw = cx.measureText(v).width + 28; rr(A4.m + kw - 4, y + 7, pw, hh - 14, 6, c2[1]); cx.fillStyle = c2[0]; cx.font = F(600, 22, false); cx.fillText(v, A4.m + kw + 10, y + 12); }
        else { cx.fillStyle = C.ink; cx.font = F(600, 24, false); lines.forEach((l, j) => cx.fillText(l, A4.m + kw, y + 9 + j * 34)); }
        y += hh;
      });
      y += 30;
    }
    if (s.todo) {
      para(s.lead, F(400, 21, false), C.dim, 30); y += 10;
      s.todo.forEach((t, i) => {
        cx.font = F(600, 16, false); const cw2 = Math.max(cx.measureText(TIER_BADGE(t.tier)).width + 26, 110) + 24;
        cx.font = F(600, 23, false); const a = wrap(t.room, W - 72 - cw2); cx.font = F(400, 22, false); const b = wrap(t.tip, W - 72 - cw2); cx.font = F(400, 20, false); const mo = t.more ? wrap(t.more, W - 72 - cw2) : [];
        const hh = Math.max(a.length * 32 + b.length * 30 + (mo.length ? mo.length * 28 + 6 : 0) + 30, 92); need(hh, 'cost:' + t.tier);
        cx.fillStyle = '#F7F4EC'; cx.fillRect(A4.m, y, W, hh - 10); cx.fillStyle = C.gold; cx.fillRect(A4.m, y, 6, hh - 10);
        cx.fillStyle = C.gold; cx.font = F(600, 30, true); cx.fillText(String(i + 1), A4.m + 22, y + 10);
        let q = y + 12; cx.fillStyle = C.ink; cx.font = F(600, 23, false); a.forEach(l => { cx.fillText(l, A4.m + 58, q); q += 32; });
        cx.font = F(400, 22, false); b.forEach(l => { cx.fillText(l, A4.m + 58, q); q += 30; });
        if (mo.length) { q += 6; cx.fillStyle = C.dim; cx.font = F(400, 20, false); mo.forEach(l => { cx.fillText(l, A4.m + 58, q); q += 28; }); }
        cx.fillStyle = C.dim; cx.font = F(400, 17, false); cx.textAlign = 'right'; cx.fillText(tr('Likely cost', 'সম্ভাব্য খরচ'), A4.m + W - 16, y + 12); cx.textAlign = 'left';
        costChip(t.tier, A4.m + W - 16, y + 38);
        y += hh;
      });
      y += 24;
    }
    if (s.list) { s.list.forEach(t => { cx.font = F(400, 24, false); const ls = wrap(t, W - 40); need(ls.length * 34 + 8); cx.fillStyle = C.gold; cx.fillRect(A4.m + 8, y + 12, 9, 9); cx.fillStyle = C.ink; cx.font = F(400, 24, false); ls.forEach(l => { cx.fillText(l, A4.m + 34, y); y += 34; }); y += 8; }); y += 18; }
    if (s.svc) s.svc.forEach(v => {
      cx.font = F(400, 22, false); const ls = wrap(v.d, W - 60); need(ls.length * 31 + 96);
      cx.fillStyle = '#F7F4EC'; cx.fillRect(A4.m, y, W, ls.length * 31 + 84); cx.fillStyle = C.gold; cx.fillRect(A4.m, y, 6, ls.length * 31 + 84);
      cx.fillStyle = C.ink; cx.font = F(600, 25, false); cx.fillText(v.t, A4.m + 26, y + 14);
      cx.textAlign = 'right'; cx.fillStyle = C.gold; cx.font = F(600, 23, false); cx.fillText(svcPrice(v), A4.m + W - 20, y + 16); cx.textAlign = 'left';
      cx.fillStyle = C.dim; cx.font = F(400, 22, false); ls.forEach((t, j) => cx.fillText(t, A4.m + 26, y + 56 + j * 31)); y += ls.length * 31 + 98;
    });
    if (s.p) { s.p.forEach(x => { para(x, F(400, 25, false), C.ink, 36); y += 8; }); y += 22; }
    if (s.table) {
      const cw = s.table.cw || [0.21, 0.19, 0.18, 0.42];
      const xs = []; let acc = A4.m; cw.forEach(f => { xs.push(acc); acc += f * W; });
      const headRow = () => { cx.font = F(600, 21, false); const hl = s.table.cols.map((c, i) => wrap(c.toUpperCase(), cw[i] * W - 24)), hh = Math.max(...hl.map(l => l.length)) * 27 + 25; need(hh + 4, 'rate', ...(s.table.pills ? [] : ['zone'])); cx.fillStyle = C.head; cx.fillRect(A4.m, y, W, hh); cx.fillStyle = C.dim; cx.font = F(600, 21, false); hl.forEach((ls, i) => ls.forEach((l, j) => cx.fillText(l, xs[i] + 12, y + 14 + j * 27))); y += hh; };
      headRow();
      // the table's own note stays under its last row, never alone at the top of a page
      const noteH = s.note ? (cx.font = F(400, 20, false), wrap(s.note, W).length * 28 + 14) : 0;
      s.table.rows.forEach((r, ri) => {
        const cells = r.c.map((t, i) => { cx.font = i === 0 ? F(600, 23, false) : F(400, 22, false); return wrap(t, cw[i] * W - 24); });
        const sc = s.table.subCol, subL = r.sub && sc != null ? (cx.font = F(400, 20, false), wrap(r.sub, cw[sc] * W - 24)) : [];
        const hh = Math.max(...cells.map((c, i) => c.length * 31 + (i === sc && subL.length ? subL.length * 28 + 12 : 0))) + 24, ms = ['rate', ...(s.table.pills ? [] : ['zone'])];
        // a total row stays with the row above it, never alone at the top of a page
        const nx = s.table.rows[ri + 1], nxH = nx && nx.total ? (cx.font = F(600, 23, false), Math.max(...nx.c.map((t, i) => wrap(t, cw[i] * W - 24).length)) * 31 + 24 + noteH) : 0;
        if (y + hh + (ri === s.table.rows.length - 1 ? noteH : nxH) > bottomFor(new Set([...marks, ...ms]))) { if (ri > 0) tsplit++; page(); headRow(); }
        ms.forEach(x => marks.add(x));
        const pc = r.total ? [] : s.table.pills || [2], colOf = i => C.v[(i === pc[1] ? r.k2 || r.v2 : r.v)] || C.v.none;
        if (r.total) { cx.fillStyle = C.head; cx.fillRect(A4.m, y, W, hh); }
        pc.forEach(i => { cx.fillStyle = colOf(i)[1]; cx.fillRect(xs[i] + 6, y + 8, cw[i] * W - 12, cells[i].length * 31 + 8); });
        cells.forEach((lines, i) => { const pill = pc.includes(i); cx.font = i === 0 || r.total ? F(600, 23, false) : pill ? F(600, 22, false) : F(400, 22, false); cx.fillStyle = pill ? colOf(i)[0] : i === 3 ? C.dim : C.ink; lines.forEach((l, j) => cx.fillText(l, xs[i] + 12, y + 12 + j * 31)); });
        if (subL.length) { cx.font = F(400, 20, false); cx.fillStyle = C.dim; subL.forEach((l, j) => cx.fillText(l, xs[sc] + 12, y + 12 + cells[sc].length * 31 + 12 + j * 28)); }
        y += hh; cx.fillStyle = C.line; cx.fillRect(A4.m, y - 1, W, 1);
      });
      y += 14; if (s.note) para(s.note, F(400, 20, false), C.dim, 28); y += 20;
    }
    if (s.fixes) {
      if (s.lead) { para(s.lead, F(400, 22, false), C.dim, 32); y += 10; }
      s.fixes.forEach(g => {
        // a long cost group may run onto the next page (its heading is repeated there), so no page is left half empty
        need(fixNeed(g), 'cost:' + g.k);
        const gHead = more => { cx.fillStyle = C.head; cx.fillRect(A4.m, y, W, 46); cx.fillStyle = C.gold; cx.fillRect(A4.m, y, 6, 46);
          cx.fillStyle = C.ink; cx.font = F(600, 23, false); cx.fillText(g.h + (more ? tr(' (continued)', ' (আগের পাতার পর)') : ''), A4.m + 20, y + 12); costChip(g.k, A4.m + W - 10, y + 8); y += 56; };
        gHead(false);
        if (g.sub) { para(g.sub, F(400, 21, false), C.dim, 29, 20); y += 8; }
        g.lines.forEach(l => {
          cx.font = F(600, 23, false); const a = wrap(l.t, W - 40); cx.font = F(400, 21, false);
          const b = wrap(tr('For ', 'যার জন্য: ') + l.rooms.join(', ') + '. ' + l.why, W - 40), pn = pages.length; need(a.length * 32 + b.length * 29 + 16, 'cost:' + g.k);
          if (pages.length !== pn) gHead(true);
          cx.fillStyle = C.gold; cx.fillRect(A4.m + 8, y + 12, 8, 8);
          cx.fillStyle = C.ink; cx.font = F(600, 23, false); a.forEach(t => { cx.fillText(t, A4.m + 32, y); y += 32; });
          cx.fillStyle = C.dim; cx.font = F(400, 21, false); b.forEach(t => { cx.fillText(t, A4.m + 32, y); y += 29; }); y += 10;
        });
        y += 8;
      });
      y += 20;
    }
    if (s.small) { s.small.forEach(x => { para(x, F(400, 21, false), C.dim, 30); y += 10; }); y += 16; }
  });
  const out = pages.map(({cv, marks: ms}, i) => {
    cx = cv.getContext('2d'); cx.setTransform(1, 0, 0, 1, 0, 0); cx.textBaseline = 'top';
    const lh = legH(ms); if (lh) { const top = A4.h - 100 - lh; rr(LX, top, LW, lh, 10, '#FBF8F0'); cx.strokeStyle = C.line; cx.lineWidth = 2; cx.stroke(); legDraw(ms, top, false); }
    cx.fillStyle = C.line; cx.fillRect(A4.m, A4.h - 84, A4.w - 2 * A4.m, 1); cx.fillStyle = C.dim; cx.font = F(400, 20, false); cx.fillText(m.foot, A4.m, A4.h - 66);
    cx.textAlign = 'right'; cx.fillText(tr(`Page ${i + 1} of ${pages.length}`, `পাতা ${i + 1} / ${pages.length}`), A4.w - A4.m, A4.h - 66); cx.textAlign = 'left';
    return cv;
  });
  out.gap = pages.slice(0, -1).reduce((a, p) => a + (p.gap || 0), 0); // empty space on all but the last page
  out.tsplit = tsplit; // tables broken across two pages
  return out;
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
    const dir = deg => { const a = (deg - up()) * R; return [Math.sin(a) / BW, -Math.cos(a) / BH]; }; // board-fraction step per pixel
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
const b64bytes = u => { const b = atob(u.split(',')[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
function pdfFrom(jpegs) { // a plain PDF, one full-page JPEG per A4 page
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const add = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (n, body) => { offs[n] = len; add(`${n} 0 obj\n`); body.forEach(add); add('\nendobj\n'); };
  const n = jpegs.length, kids = jpegs.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
  obj(2, [`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`]);
  jpegs.forEach((j, i) => {
    const p = 3 + i * 3, draw = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
    obj(p, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${p + 1} 0 R >> >> /Contents ${p + 2} 0 R >>`]);
    obj(p + 1, [`<< /Type /XObject /Subtype /Image /Width ${A4.w} /Height ${A4.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${j.length} >>\nstream\n`, j, '\nendstream']);
    obj(p + 2, [`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`]);
  });
  const total = 3 + n * 3, xref = len;
  add(`xref\n0 ${total}\n0000000000 65535 f \n` + offs.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join(''));
  add(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, {type: 'application/pdf'});
}
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let pdfFile = null;
async function savePdf() {
  if (!pdfFile) return;
  const download = () => { const u = URL.createObjectURL(pdfFile), a = document.createElement('a'); a.href = u; a.download = pdfFile.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); toast(tr('Saving the PDF. If nothing happens, press and hold the page picture below to save it.', 'PDF সেভ হচ্ছে। কিছু না হলে নিচের পাতার ছবিটি চেপে ধরে সেভ করুন।')); };
  const canShare = (() => { try { return !!(navigator.canShare && navigator.canShare({files: [pdfFile]})); } catch { return false; } })();
  if (canShare && (isIOS || !('download' in HTMLAnchorElement.prototype))) {
    try { await navigator.share({files: [pdfFile], title: pdfFile.name}); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  download();
}
let pdfModel = () => reportModel(H);
async function makePdf(b, model, fileStem) {
  if (b.disabled) return; pdfModel = model; b.disabled = true; const was = b.textContent; b.textContent = tr('Making the PDF…', 'PDF তৈরি হচ্ছে…');
  try {
    const pages = await reportPages(pdfModel()), urls = pages.map(c => c.toDataURL('image/jpeg', 0.88));
    const nm = fileStem + '.pdf';
    pdfFile = new File([pdfFrom(urls.map(b64bytes))], nm, {type: 'application/pdf'});
    $('pdfImgs').innerHTML = urls.map((u, i) => `<img src="${u}" alt="${tr('Page ' + (i + 1) + ' of your report', 'রিপোর্টের পাতা ' + (i + 1))}">`).join('');
    $('pdfBox').hidden = false; $('pdfSave').focus();
  } catch (e) { toast(e && e.audit ? tr('Our final check found a problem in this report, so it was not made. Please send a screenshot to RevRoom on WhatsApp and we will fix it.', 'শেষ যাচাইয়ে এই রিপোর্টে একটি সমস্যা পাওয়া গেছে, তাই রিপোর্ট তৈরি হয়নি। WhatsApp-এ RevRoom-কে একটি স্ক্রিনশট পাঠান, আমরা ঠিক করে দেব।') : tr('Could not make the PDF on this phone. Take a screenshot instead.', 'এই ফোনে PDF তৈরি হল না। তার বদলে একটি স্ক্রিনশট নিন।')); }
  finally { b.disabled = false; b.textContent = was; }
}
const stem = (h, what) => (h && h.name ? h.name.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '-' : '') + what;
$('print').onclick = () => makePdf($('print'), () => reportModel(H), repNo(H)); // the file is named by its report number
$('pdfSave').onclick = savePdf;
$('pdfClose').onclick = () => { $('pdfBox').hidden = true; };
$('another').onclick = () => { H = blankHome(); S.homes.push(H); S.cur = H.id; sel = null; show('kind'); };
$('resBack').onclick = () => { if (fixed(H)) { renderResult(); return; } show('rooms'); };

/* ===== start ===== */
load();
applyLang();
$('lang').onclick = () => {
  LANG = LANG === 'bn' ? 'en' : 'bn'; try { localStorage.setItem(LKEY, LANG); } catch {}
  applyLang(); paintGrid(); paintPick();
  if (sensNote && !sens.on) $('sensorMsg').textContent = tr(...sensNote);
  $('restart').textContent = tr('Start over', 'নতুন করে শুরু'); delete $('restart').dataset.armed;
  show(S.step && (S.step === 'home' || H) ? S.step : 'home');
};
const Q = new URLSearchParams(location.search.slice(1).replace(/\?/g, '&'));
const PAID = Q.get('paid'), CFO = Q.get('cf') && Q.get('order_id'); // an old ?paid= address unlocks nothing: only a Cashfree order the server confirms does
if (PAID || CFO || Q.get('test')) try { history.replaceState(null, '', location.pathname); } catch {}
if (CFO) { if (H && S.step !== 'home') show(S.step); else show('home'); verifyOrder(CFO, 0); }
// paid but closed the page before Cashfree sent them back: look the order up again quietly (for a day)
else if (S.pending && S.pending.order && Date.now() - (S.pending.at || 0) < 864e5 && !S.paid.some(p => p.pid === S.pending.order)) { if (H && S.step !== 'home') show(S.step); else show('home'); recheck(S.pending.order); }
else if (H && S.step !== 'home') show(H.kind ? (H.facing == null && ['rooms','result'].includes(S.step) ? 'dir' : S.step) : 'kind'); else show('home');
// finish any 'mark as paid' that could not reach the store last time, and a tiny visit so the free store stays awake
S.homes.forEach(h => { if (h.planUpload && h.planPaid && !h.planMarked) markPlanPaid(h); });
try { if (!sessionStorage.getItem('rc-ping')) { sessionStorage.setItem('rc-ping', '1'); sbFetch('/rest/v1/rpc/ping', {method: 'POST', headers: {...SB_H, 'Content-Type': 'application/json'}, body: '{}'}).catch(() => {}); } } catch {}
}
