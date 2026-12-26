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
  how1: 'প্ল্যান আপলোড করুন, বা সদর দরজার বাইরে দাঁড়িয়ে দিক মাপুন',
  how2: 'RevRoom-এর পড়া ঘরগুলি মিলিয়ে নিন, বা ঘরগুলি ছকের উপর টেনে বসান',
  how3: 'দেখুন কোনগুলি ভালো, আর কোনগুলি সংশোধন করার মত',
  go: 'চেক শুরু করুন',
  takes: 'টাকা দিতে হয় একদম শেষে, ফলাফল দেখার জন্য। আপনার প্ল্যান এই ফোনেই পড়া হয়।',
  tierH: 'কোন চেকটা নেবেন', tQuick: 'দ্রুত বাস্তু চেক · ড্র্যাগ এন ড্রপ · ₹199', tQuickS: 'স্মার্টফোন লাগবে। ফোনের কম্পাস দিয়ে দিক মাপুন, তারপর ঘরগুলি টেনে ছকের উপর বসান।',
  tPlan: 'বাস্তু প্ল্যান চেক · ₹499', tPlanS: '1টি প্ল্যান আপলোড করুন (PDF বা ছবি)। RevRoom ঘরের নাম পড়ে নিজেই ঘরগুলি বসিয়ে দেবে।',
  tCmp: 'স্মার্ট বাস্তু তুলনা · 3টে ফ্ল্যাট · ₹999', tCmpS: '3টে প্ল্যান আপলোড করুন, প্রতিটি ফ্ল্যাটের জন্য একটি। কেনার আগে তিনটি পাশাপাশি মিলিয়ে দেখুন।',
  upH: 'আপনার প্ল্যান আপলোড করুন', upP: 'একটি ফ্ল্যাট, বা বাড়ির একটি ফ্লোর। PDF বা ছবি (JPG, PNG বা WEBP), 3 MB পর্যন্ত। প্ল্যানে ঘরের নাম লেখা থাকতে হবে, যেমন Kitchen, Bedroom, Toilet।',
  upChoose: 'প্ল্যান বেছে নিন (PDF বা ছবি)', upPriv: 'আপনার প্ল্যান এই ফোনেই পড়া হয়। শুধু টাকা দেওয়ার সময় এটি RevRoom-এর কাছে যায়, যাতে আপনার রিপোর্টের সঙ্গে রাখা যায়।',
  orH: 'দিক আর সদর দরজা ঠিক করুন', orNH: 'আপনার প্ল্যানে উত্তর (North) তীরটি কোন দিকে?', orNP: 'প্ল্যানে উত্তরের তীরটি খুঁজুন (অনেক সময় N লেখা থাকে)। নিচের যে তীরটি স্ক্রিনে একই দিকে, সেটিতে চাপুন।',
  noNorth: 'আমার প্ল্যানে উত্তরের তীর নেই', orFP: 'তাহলে বলুন সদর দরজা কোন দিকে মুখ করে আছে। Google Maps খুলে আপনার বাড়িটি খুঁজুন, দেখুন সদর দরজা কোন দিকে মুখ করে আছে।',
  orDH: 'প্ল্যানে আপনার সদর দরজার উপর চাপুন', orDP: 'ফ্ল্যাট বা বাড়ির মূল দরজা, যেখান দিয়ে ঢোকেন। ফ্ল্যাটে এটি সিঁড়ি বা লিফটের সামনের দরজা।',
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
const FIRST = 8; // rooms shown before "More rooms"
const SHORT = {'Master bedroom':'Master bed',"Children's bedroom":"Kids' bed",'Guest bedroom':'Guest bed','Locker or cash':'Locker','Inverter or meter':'Meter','Borewell or sump':'Sump','Overhead tank':'OH tank','Septic tank':'Septic','Living room':'Living','Pooja room':'Pooja'};
// main door: 32 parts of the outer edge, clockwise from the north-east corner.
// Each wall has 8 parts (padas): E1 Shikhi..E8 Antariksha, S1 Anila..S8 Mriga, W1 Pitra..W8 Papyakshma, N1 Roga..N8 Diti.
// Ratings from the main Vastu website's four facing pages (checked 26 Dec): E3 Jayant, E4 Indra; S3 Vitatha, S4 Grihakshat;
// W3 Sugriva, W4 Pushpadanta; N3 Mukhya, N4 Bhallat, N5 Soma are the good parts; N8 Diti is a fallback; all others avoided.
const DOOR_PADA = 'A A B B A A A A  A A B B A A A A  A A B B A A A A  A A B B B A A G'.split(/\s+/);
const doorV = i => ({B: 'best', G: 'ok', D: 'none', A: 'avoid'})[DOOR_PADA[((i % 32) + 32) % 32]];
const VT_EN = {best:'Best', ok:'Good', avoid:'Avoid', none:'Doubtful', out:'Outside the home'};
const VT_BN = {best:'সেরা', ok:'ভালো', avoid:'এড়িয়ে চলুন', none:'সংশোধন প্রয়োজন', out:'বাড়ির বাইরে'}; // Atish's four words, 25 Dec 2026
const vt = v => (LANG === 'bn' ? VT_BN : VT_EN)[v];
const vCount = (c, sep = ', ') => ['best', 'ok', 'none', 'avoid'].map(v => `${vt(v)}: ${c[v]}`).join(sep); // same labels as the report's Verdict column
const ZNB = {N:'উত্তর',NNE:'উত্তর-উত্তর-পূর্ব',NE:'উত্তর-পূর্ব',ENE:'পূর্ব-উত্তর-পূর্ব',E:'পূর্ব',ESE:'পূর্ব-দক্ষিণ-পূর্ব',SE:'দক্ষিণ-পূর্ব',SSE:'দক্ষিণ-দক্ষিণ-পূর্ব',S:'দক্ষিণ',SSW:'দক্ষিণ-দক্ষিণ-পশ্চিম',SW:'দক্ষিণ-পশ্চিম',WSW:'পশ্চিম-দক্ষিণ-পশ্চিম',W:'পশ্চিম',WNW:'পশ্চিম-উত্তর-পশ্চিম',NW:'উত্তর-পশ্চিম',NNW:'উত্তর-উত্তর-পশ্চিম',C:'মাঝখান'};
const zn = z => LANG === 'bn' ? ZNB[z] : ZN[z];
 // উত্তর → উত্তরে
const RNB = {'Kitchen':'রান্নাঘর','Master bedroom':'মাস্টার বেডরুম','Bedroom':'বেডরুম','Toilet':'টয়লেট','Pooja room':'ঠাকুরঘর','Living room':'বসার ঘর','Dining':'ডাইনিং','Staircase':'সিঁড়ি',"Children's bedroom":'ছোটদের ঘর','Guest bedroom':'গেস্ট রুম','Study':'পড়ার ঘর','Store':'স্টোর রুম','Balcony':'বারান্দা','Locker or cash':'লকার বা আলমারি','Inverter or meter':'ইনভার্টার বা মিটার','Borewell or sump':'টিউবওয়েল বা জলের সাম্প','Overhead tank':'ছাদের জলের ট্যাঙ্ক','Septic tank':'সেপটিক ট্যাঙ্ক','Parking':'গাড়ি রাখার জায়গা'};
const SHORTB = {'Kitchen':'রান্নাঘর','Master bedroom':'মাস্টার বেড','Bedroom':'বেডরুম','Toilet':'টয়লেট','Pooja room':'ঠাকুরঘর','Living room':'বসার ঘর','Dining':'ডাইনিং','Staircase':'সিঁড়ি',"Children's bedroom":'ছোটদের ঘর','Guest bedroom':'গেস্ট রুম','Study':'পড়ার ঘর','Store':'স্টোর','Balcony':'বারান্দা','Locker or cash':'লকার','Inverter or meter':'মিটার','Borewell or sump':'সাম্প','Overhead tank':'ছাদের ট্যাঙ্ক','Septic tank':'সেপটিক','Parking':'পার্কিং'};
const rn = t => LANG === 'bn' ? (RNB[t] || t) : t;
const rnShort = t => LANG === 'bn' ? (SHORTB[t] || RNB[t] || t) : (SHORT[t] || t);
const BLAB = {N:'উ',NE:'উ-পূ',E:'পূ',SE:'দ-পূ',S:'দ',SW:'দ-প',W:'প',NW:'উ-প'}; // board letters
const zoneOf = b => Z16[Math.round(norm(b) / 22.5) % 16];
const rate = (type, z) => { const g = ROOMS[type]; return (g && g.at[z]) || 'none'; };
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
const ORDER = ['home','kind','dir','upload','orient','rooms','confirm','result'];
const fixed = h => !!(h && (h.unlocked || h.planPaid)); // a paid result keeps its rooms
function show(step) {
  if (fixed(H) && ['kind', 'dir', 'upload', 'orient', 'rooms', 'confirm'].includes(step)) step = 'result';
  if (step === 'dir' && isPlanTier(H)) step = 'upload';
  if (step === 'orient' && !RD) step = 'upload';
  S.step = step; save(); clearTimeout(tt); $('toast').style.opacity = 0;
  ORDER.forEach(s => $('s-' + s).hidden = s !== step);
  $('steps').hidden = step === 'home';
  $('restart').hidden = step === 'home';
  const i = ORDER.indexOf(step === 'upload' || step === 'orient' ? 'dir' : step);
  document.querySelectorAll('#steps li').forEach(li => { const j = ORDER.indexOf(li.dataset.s); li.className = j === i ? 'on' : j < i ? 'done' : ''; });
  const dl = document.querySelector('#steps li[data-s="dir"]'); if (dl) dl.textContent = isPlanTier(H) ? tr('Plan', 'প্ল্যান') : tr('Direction', 'দিক');
  scrollTo(0, 0);
  if (step === 'home') renderHome();
  if (step === 'kind') renderKind();
  if (step === 'dir') renderDir();
  if (step === 'upload') renderUpload();
  if (step === 'orient') renderOrient();
  if (step === 'rooms') { renderRooms(); requestAnimationFrame(() => drawBoard()); }
  if (step === 'confirm') renderConfirm();
  if (step === 'result') renderResult();
  if (step !== 'dir') stopSensor();
}

/* ----- home ----- */
function renderHome() {
  const done = S.homes.filter(h => h.facing != null || h.kind);
  $('saved').hidden = !done.length;
  const open = cmpGroup();
  const cmp = open.length >= 2 ? `<div class="cmp"><h3>${tr('Compare your homes', 'আপনার বাড়িগুলি পাশাপাশি দেখুন')}</h3><div class="cmpRow head"><span>${tr('Home', 'বাড়ি')}</span><span>${vt('best')}</span><span>${vt('ok')}</span><span>${vt('none')}</span><span>${vt('avoid')}</span></div>${open.map(h => { const c = summaryOf(h); return `<div class="cmpRow"><span>${esc(h.name || tr('Unnamed home', 'নাম দেওয়া হয়নি'))}<br><span class="small">${tr('Door faces ' + dirName(h.facing), 'দরজা ' + dirName(h.facing) + ' মুখী')}</span></span><b class="g">${c.best}</b><b class="k">${c.ok}</b><b class="o">${c.f}</b><b class="a">${c.l}</b></div>`; }).join('')}<div class="row"><button data-cmp="pdf">${tr('Comparison report (PDF)', 'তুলনা রিপোর্ট (PDF)')}</button><button data-cmp="copy">${tr('Copy comparison', 'তুলনা কপি করুন')}</button></div></div>` : '';
  const cr = S.credits > 0 ? `<p class="small">${tr(`You have ${S.credits} paid check${S.credits === 1 ? '' : 's'} to use.`, `আপনার ${S.credits}টি কেনা চেক এখনও বাকি আছে।`)}</p>` : '';
  $('savedList').innerHTML = cr + cmp + done.map(h => `<div class="it"><span>${esc(h.name || tr('Unnamed home', 'নাম দেওয়া হয়নি'))}<br><span class="small">${tr(`${h.rooms.length} room${h.rooms.length === 1 ? '' : 's'} placed${h.unlocked ? ' · result open' : ''}`, `${h.rooms.length}টি ঘর বসানো${h.unlocked ? ' · ফলাফল খোলা' : ''}`)}</span></span><button data-open="${h.id}">${tr('Open', 'খুলুন')}</button><button data-del="${h.id}" aria-label="${tr('Delete', 'মুছুন')}">${tr('Delete', 'মুছুন')}</button></div>`).join('');
  if (open.length >= 2 || S.credits) $('saved').open = true;
}
 // at most this many fixes of each cost for one room, so the report stays short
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
    openCompare(k, cmpGroup());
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
$('kindNext').onclick = () => show(isPlanTier(H) ? 'upload' : 'dir');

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
  if (isPlanTier(H)) { $('shapes').hidden = true; $('props').hidden = true; $('planTools').hidden = true; $('planHelp').hidden = true; }
  $('roomsP').hidden = isPlanTier(H); renderPlanNote();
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
  const retype = isPlanTier(H) ? `<label class="small retype">${tr('Name', 'নাম')} <select id="retype">${Object.keys(ROOMS).map(t => `<option value="${esc(t)}"${t === r.type ? ' selected' : ''}>${esc(rn(t))}</option>`).join('')}</select></label>` : '';
  box.innerHTML = `<span class="t"><b><span class="dot ${pi.v}"></span>${esc(fullLabel(r))}: ${where}</b><span class="small">${pi.v === 'out' ? '' : vt(pi.v) + tr('. ', '। ')}${nearTxt}</span>${retype}</span><button id="delTok">${tr('Remove', 'সরান')}</button>`;
  if ($('retype')) $('retype').onchange = () => { r.type = $('retype').value; save(); renderRooms(); drawBoard(); };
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
$('roomsBack').onclick = () => show(isPlanTier(H) ? 'orient' : 'dir');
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
function results() {
  measure();
  const items = H.rooms.map(r => { const pi = placeInfo(r); return {r, ...pi, name: fullLabel(r)}; });
  const di = doorInfo();
  return {items, di};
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
  if (!h || !h.planUpload || !h.planPaid || h.planMarked || !h.order) return;
  try { const r = await vc({action: 'plan_paid', order_id: h.order, upload: h.planUpload}); if (r.ok) { h.planMarked = true; saveNow(); } } catch {}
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
function payBtn(item, label, main) {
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
  if (ord && (item === 'pack3' || !(target && target.rooms.length))) S.creditOrder = ord; // the order the spare checks belong to
  S.pending = null;
  if (item === 'plan') S.planPid = pid || 'paid';
  if (target && target.rooms.length) {
    if (item === 'plan') { target.planPaid = pid || 'paid'; if (upl) target.planUpload = upl; }
    if (ord && item !== 'pack3') { target.order = ord; target.emailed = 0; }
    unlock(target);
    if (item === 'pack3') openCmpRest(target);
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
});
/* ----- Cashfree: RevRoom's server makes the order and confirms the payment before anything opens ----- */
const devKey = () => { if (!/^[0-9a-f]{32,64}$/.test(S.dev || '')) { const a = new Uint8Array(16); crypto.getRandomValues(a); S.dev = [...a].map(x => x.toString(16).padStart(2, '0')).join(''); saveNow(); } return S.dev; };
async function vc(body) {
  if (['verify', 'report', 'result', 'compare', 'plan_paid'].includes(body.action)) body = {...body, claim: devKey()};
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
async function emailCompare(ord, file) { // the comparison is part of the 3-flat order
  if (!file || !ord || S.cmpMailed === ord) return;
  try {
    const m = compareModel(), r = await vc({action: 'report', order_id: ord, report_no: m.no, check: 'compare', pdf_b64: await b64of(file)});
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
  const ln = lockedNext(res);
  if (ln) {
    $('next').innerHTML = ln + `<a class="btn" href="${wa(tr("Hi RevRoom, I'd like remedies advice for my home.\n\n", 'নমস্কার RevRoom, আমি আমার বাড়ির জন্য প্রতিকারের পরামর্শ চাই।\n\n') + shortSum(res, false))}" target="_blank" rel="noopener">${tr('Ask about remedies on WhatsApp', 'প্রতিকারের ব্যাপারে WhatsApp-এ জিজ্ঞেস করুন')}</a><p class="price">${REMEDY()}</p>`;
    if ($('useCredit')) $('useCredit').onclick = () => { unlock(H); renderResult(); toast(tr('Unlocked', 'খুলে গেছে')); };
    wireBuyer(); wireLockedNext();
    $('copy').hidden = true; $('print').hidden = true; $('resBack').hidden = false;
    return;
  }
  $('next').innerHTML = `<h3>${tr('See your result', 'আপনার ফলাফল দেখুন')}</h3>${use}
    ${buyerBox()}
    ${payBtn('self', tr('See my result', 'আমার ফলাফল দেখুন'), !use)}<p class="price"><b>${tr('Quick Vastu Check · Drag n Drop', 'দ্রুত বাস্তু চেক · ড্র্যাগ এন ড্রপ')}</b><br>${offer('self')}<br>${tr('For this home.', 'এই বাড়ির জন্য।')}</p>
    <div class="upl upgrade"><p class="uptag">${tr('Upgrade', 'আপগ্রেড')}</p><p class="lockline">${tr('Have a plan drawing? Get the Vastu Plan Check', 'প্ল্যানের ড্রয়িং আছে? বাস্তু প্ল্যান চেক নিন')}</p><p class="small">${tr('Upload your plan as a PDF or photo. RevRoom reads the room names and draws the 16 zones over your own plan, for a more exact reading than placing rooms by eye.', 'আপনার প্ল্যান PDF বা ছবি হিসেবে আপলোড করুন। RevRoom ঘরের নাম পড়ে আপনার নিজের প্ল্যানের উপর 16টি দিক এঁকে দেবে, যা আন্দাজে ঘর বসানোর চেয়ে বেশি নিখুঁত।')}</p><button class="btn" id="toPlan">${tr('Upload my plan instead', 'বদলে আমার প্ল্যান আপলোড করুন')}</button><p class="price">${offer('plan')}</p></div>
    <a class="btn" href="${wa(tr("Hi RevRoom, I'd like remedies advice for my home.\n\n", 'নমস্কার RevRoom, আমি আমার বাড়ির জন্য প্রতিকারের পরামর্শ চাই।\n\n') + shortSum(res, false))}" target="_blank" rel="noopener">${tr('Ask about remedies on WhatsApp', 'প্রতিকারের ব্যাপারে WhatsApp-এ জিজ্ঞেস করুন')}</a><p class="price">${REMEDY()}</p>
    <p class="price">${tr('Payments are taken securely by Cashfree Payments. After paying, you come back here, your result opens on this phone, and the report is emailed to you.', 'পেমেন্ট নিরাপদে নেয় Cashfree Payments। টাকা দেওয়ার পরে এখানে ফিরে আসবেন, এই ফোনেই ফলাফল খুলে যাবে, আর রিপোর্টটি আপনার ইমেলে পাঠানো হবে।')}</p>`;
  if (use) $('useCredit').onclick = () => { unlock(H); renderResult(); toast(tr('Unlocked', 'খুলে গেছে')); };
  wireBuyer(); wireLockedNext();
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
  if (!repOf(H)) return renderWait(res);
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
  const planChk = isPlanTier(H) ? '' : H.planPaid && H.planUpload ? planDone() : planForm(!!H.planPaid, false, !H.planPaid);
  const opts = H.planPaid ? planChk + remedies + (H.kind === 'build' ? redesign : '') : H.kind === 'build' ? redesign + remedies + planChk : remedies + planChk;
  const mailed = H.emailed && H.order && S.buyer && S.buyer.email ? tr('A copy of this report has been emailed to ' + S.buyer.email + '.', 'এই রিপোর্টের একটি কপি ' + S.buyer.email + '-এ ইমেল করা হয়েছে।') : '';
  $('next').innerHTML = `<p class="small" id="mailMsg" role="status">${esc(mailed)}</p><h3>${tr('What would you like to do?', 'এবার কী করতে চান?')}</h3>${opts}`;
  wireBuyer(); wirePlanForm(txt);
  if (H.order && !H.emailed) { const h = H; setTimeout(() => emailReport(h), 300); }
  $('copy').onclick = () => copyText(reportTextFrom(reportModel(H)));
}
/* ===== report template =====
   One layout for every paid report (self check ₹199, comparison from the 3-check pack ₹999, plan check ₹499).
   reportModel()/compareModel() describe the report as sections; the same description becomes the copied text
   (reportTextFrom) and the A4 PDF pages (reportPages). The WhatsApp number is never written as text. */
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
// The five cost groups (Atish's review, 25 Dec 2026). The fixes carry free / low / mid; the other two explain bigger work.
const COSTS = () => [
  {k: 'free', badge: tr('NO COST', 'খরচ নেই'), t: tr('No Extra Spending Required', 'কোনও অতিরিক্ত খরচ নেই'), d: tr('Simply rearrange your existing furniture or items. Nothing new to buy.', 'বাড়িতে থাকা আসবাবপত্র বা জিনিসপত্রের অবস্থান পরিবর্তন করলেই হবে। নতুন কিছু কেনার প্রয়োজন নেই।'), ex: tr('For example: moving the bed, the stove or the altar.', 'যেমন: খাট, গ্যাসের উনুন বা ঠাকুরের আসন সরানো।')},
  {k: 'low', badge: tr('UP TO ₹500', '₹500 পর্যন্ত'), t: tr('Likely Cost: Up to ₹500', 'সম্ভাব্য খরচ: ₹500 পর্যন্ত'), d: tr('This change can most likely be made within ₹500.', 'সাধারণত ₹500-এর মধ্যেই এই পরিবর্তন করা সম্ভব।'), ex: tr('For example: a light, a copper vessel or small accessories.', 'যেমন: একটি আলো, তামার পাত্র বা ছোট জিনিসপত্র।')},
  {k: 'lm', badge: '₹500–1,000', t: tr('Likely Cost: ₹500–₹1,000', 'সম্ভাব্য খরচ: ₹500–₹1,000'), d: tr('Simple changes within this budget.', 'সাধারণত এই বাজেটের মধ্যেই এই পরিবর্তন করা সম্ভব।'), ex: tr('For example: a mirror, curtains or a small shelf.', 'যেমন: আয়না, পর্দা বা ছোট তাক।')},
  {k: 'mid', badge: '₹1,000–5,000', t: tr('Likely Cost: ₹1,000–₹5,000', 'সম্ভাব্য খরচ: ₹1,000–₹5,000'), d: tr('This change can most likely be made within this budget.', 'সাধারণত এই বাজেটের মধ্যেই এই পরিবর্তন করা সম্ভব।'), ex: tr('For example: repainting a room, a marble slab or simple fittings.', 'যেমন: ঘর রং করা, মার্বেলের স্ল্যাব বা সাধারণ ফিটিং।')},
  {k: 'custom', badge: tr('CUSTOM QUOTE', 'আলাদা কোটেশন'), t: tr('Custom Quotation Required', 'প্রয়োজন অনুযায়ী আলাদা কোটেশন'), d: tr('Bigger changes, priced after seeing the site.', 'বড় পরিবর্তন, জায়গা দেখে খরচ জানানো হবে।'), ex: tr('For example: moving a door, a toilet or the kitchen.', 'যেমন: দরজা, টয়লেট বা রান্নাঘর সরানো।')}
];
const TIER_BADGE = k => (COSTS().find(c => c.k === k) || {}).badge || '';
// Plain-word explanations and legends, shown right where they are used (Atish, 26 Dec 2026: like a legend on a drawing).
const SCORE_EXPLAIN = () => tr('How to read this: 100 is the best and 0 is the lowest. The bar runs from green (Best) on the left to red (Avoid) on the right. The black line shows where your home stands.', 'কীভাবে বুঝবেন: ১০০ সবচেয়ে ভালো, ০ সবচেয়ে কম। বাঁদিকে সবুজ (সেরা) থেকে ডানদিকে লাল (এড়িয়ে চলুন) পর্যন্ত দাগটি সাজানো। কালো রেখাটি দেখায় আপনার বাড়ি কোথায় আছে।');
const RATE_LEGEND = () => ({type: 'legend', t: tr('Legend: what each rating means', 'সংকেত: প্রতিটি মূল্যায়নের মানে'), rows: [
  {v: 'best', l: vt('best'), d: tr('The ideal direction for this room. Nothing to change.', 'এই ঘরের জন্য সবচেয়ে ঠিক দিক। কিছু বদলাতে হবে না।')},
  {v: 'ok', l: vt('ok'), d: tr('A good place for this room. Nothing needs changing.', 'এই ঘরের জন্য ভালো জায়গা। কিছু বদলানোর দরকার নেই।')},
  {v: 'none', l: vt('none'), d: tr('Not the preferred place. Simple changes in this report help.', 'পছন্দের জায়গা নয়। এই রিপোর্টের সহজ পরিবর্তনে উপকার হয়।')},
  {v: 'avoid', l: vt('avoid'), d: tr('Tradition says this room should not be here. Follow the changes given.', 'বাস্তু মতে ঘরটি এখানে থাকা উচিত নয়। দেওয়া পরিবর্তনগুলি মেনে চলুন।')}]});
const COST_COL = {free: '#1E7A4B', low: '#2E7D5B', lm: '#557A2E', mid: '#A8740C', custom: '#6B5B3E'};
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
const AUDIT_LOG = 'revroom-report-check';
function auditFail(m) {
  const list = m.audit || [];
  if (!list.length) return false;
  try { console.error('Report check failed', m.no, list); const L = JSON.parse(localStorage.getItem(AUDIT_LOG) || '[]'); L.push({at: Date.now(), no: m.no, problems: list.slice(0, 20)}); localStorage.setItem(AUDIT_LOG, JSON.stringify(L.slice(-20))); } catch {}
  return true;
}
/* ----- the paid result comes from RevRoom's server (26 Dec 2026) -----
   The score, the room-by-room reasons and the PDF report are worked out on RevRoom's server, only for a paid
   Cashfree order and only for the phone that paid. This phone keeps a copy so the result opens again offline. */
const REPV = 1;
const repOf = h => h && h.rep && h.rep.v === REPV && h.rep.order && h.rep.order === h.order ? h.rep : null;
const repL = h => { const r = repOf(h); return r && r[LANG === 'bn' ? 'bn' : 'en']; };
function scoreInfo(h) { const r = repL(h); return {n: r ? r.score : 0}; }
function lineFor(it) { const r = repL(H); return (r && r.lines && r.lines[it.r.id]) || {t: it.name, w: ''}; }
function reportModel(h) {
  const r = repL(h); if (!r) throw new Error('result not loaded');
  const m = JSON.parse(JSON.stringify(r.model));
  // the plan photo never leaves this phone, so the plan drawing with the 16 zones is made here, from the same rooms
  if (h.shape === 'plan' && h.plan) m.secs.forEach(s => { if (s.fig) s.fig = figModel(h); });
  return m;
}
let CMP = null; // the comparison for one Smart Vastu Compare order, from the server
function compareModel() { const c = CMP && CMP[LANG === 'bn' ? 'bn' : 'en']; if (!c) throw new Error('comparison not loaded'); return JSON.parse(JSON.stringify(c.model)); }
// the homes opened with one Smart Vastu Compare order (the current order first, otherwise the latest with 2 or more)
function cmpGroup() {
  const by = new Map(); S.homes.forEach(h => { if (h.pack && h.unlocked) { if (!by.has(h.pack)) by.set(h.pack, []); by.get(h.pack).push(h); } });
  const g = [...by.values()].filter(a => a.length >= 2);
  return g.find(a => a[0].pack === S.creditOrder) || g[g.length - 1] || [];
}
async function getResult(h) {
  measure();
  const {plan, rep, ...home} = h; // the plan photo stays on this phone
  const v = await vc({action: 'result', order_id: h.order, home, bw: BW, bh: BH});
  if (!v.ok || !v.home || !v.en || !v.bn) return v;
  const s = v.home; // the home as RevRoom's server keeps it: the rooms are fixed from the first time it was opened
  ['rooms', 'facing', 'door', 'doorSet', 'shape', 'prop', 'flip', 'unlocked'].forEach(k => { if (s[k] !== undefined) h[k] = s[k]; });
  if (s.frame) h.frame = s.frame;
  if (s.dim) h.dim = s.dim; else delete h.dim;
  if (s.planPaid) h.planPaid = s.planPaid; else delete h.planPaid;
  if (v.item === 'pack3') { h.pack = v.order; if (v.order === S.creditOrder) S.credits = Math.max(0, Number(v.left) || 0); }
  h.rep = {v: REPV, order: v.order, en: v.en, bn: v.bn}; saveNow();
  return v;
}
const repLoading = new Set();
async function loadRep(h, tries) {
  if (!h || repLoading.has(h.id)) return;
  repLoading.add(h.id);
  let v = {}; try { v = await getResult(h); } catch {} finally { repLoading.delete(h.id); }
  if (!repOf(h) && v.error === 'busy' && (tries || 0) < 3) return setTimeout(() => loadRep(h, (tries || 0) + 1), 1200);
  if (v.error === 'used_up' && !repOf(h)) { // every check on this order is used: the home goes back to locked
    h.unlocked = null; if (h.order === S.creditOrder) h.order = ''; S.credits = 0; saveNow();
    toast(tr('All the checks on your order have been used, so this home is not unlocked.', 'আপনার অর্ডারের সব চেক ব্যবহার হয়ে গেছে, তাই এই বাড়ির ফলাফল খোলেনি।'));
  }
  if (H !== h || S.step !== 'result') return;
  if (repOf(h) || !h.unlocked) return renderResult();
  renderWait(results(), v);
}
function renderWait(res, v) { // while the result comes from RevRoom's server, or if it could not come
  $('copy').hidden = true; $('print').hidden = true; $('resBack').hidden = false;
  const err = !v ? '' : v.error === 'other_device'
    ? tr('This payment has already been opened on another phone or browser. Open your result there, or send RevRoom your payment screenshot on WhatsApp.', 'এই পেমেন্টটি আগেই অন্য ফোন বা ব্রাউজারে খোলা হয়েছে। ফলাফলটি সেখানেই দেখুন, অথবা WhatsApp-এ RevRoom-কে পেমেন্টের স্ক্রিনশট পাঠান।')
    : v.http >= 400 && v.http < 500 && v.error !== 'busy'
    ? tr('Your result could not be opened for this home. If you have paid, send RevRoom your payment screenshot on WhatsApp and we will sort it out.', 'এই বাড়ির ফলাফল খোলা গেল না। টাকা দিয়ে থাকলে WhatsApp-এ RevRoom-কে পেমেন্টের স্ক্রিনশট পাঠান, আমরা ঠিক করে দেব।')
    : tr('Your result could not be loaded just now. Check your internet and tap Try again. Your payment is safe.', 'এই মুহূর্তে ফলাফল খোলা গেল না। ইন্টারনেট দেখে "আবার চেষ্টা করুন" চাপুন। আপনার পেমেন্ট সুরক্ষিত আছে।');
  $('report').innerHTML = `<div class="sum"><span class="small">${esc(kindTxt(H.kind))}${H.name ? ' · ' + esc(H.name) : ''}</span>
    <h2>${err ? tr('Your result is not open yet', 'আপনার ফলাফল এখনও খোলেনি') : tr('Opening your result…', 'আপনার ফলাফল খুলছে…')}</h2>${err ? `<p class="lockline">${esc(err)}</p>` : ''}</div>`;
  $('next').innerHTML = err ? `<button class="btn main" id="repRetry">${tr('Try again', 'আবার চেষ্টা করুন')}</button><a class="btn" href="${wa(tr("Hi RevRoom, I paid for a Vastu check but my result did not open.", 'নমস্কার RevRoom, আমি বাস্তু চেকের টাকা দিয়েছি, কিন্তু ফলাফল খোলেনি।') + (H.order ? '\n' + tr('Order: ', 'অর্ডার: ') + H.order : ''))}" target="_blank" rel="noopener">${tr('Message RevRoom on WhatsApp', 'WhatsApp-এ RevRoom-কে মেসেজ করুন')}</a>` : '';
  if (err) $('repRetry').onclick = () => { renderWait(res); loadRep(H); };
  else loadRep(H);
}
async function openCompare(k, homes) {
  const ord = homes[0] && homes[0].pack; if (!ord || k.disabled) return;
  k.disabled = true; let v = {};
  try { measure(); v = await vc({action: 'compare', order_id: ord, bw: BW, bh: BH}); } catch {}
  k.disabled = false;
  if (!v.ok || !v.en || !v.bn) { toast(tr('The comparison could not be loaded. Check your internet and try again.', 'তুলনা রিপোর্টটি খোলা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।')); return; }
  CMP = {order: ord, en: v.en, bn: v.bn};
  if (k.dataset.cmp === 'pdf') makePdf(k, () => compareModel(), compareModel().no).then(() => emailCompare(ord, pdfFile));
  else copyText(reportTextFrom(compareModel()));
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
$('print').onclick = () => makePdf($('print'), () => reportModel(H), repNo(H)); // the file is named by its report number
$('pdfSave').onclick = savePdf;
$('pdfClose').onclick = () => { $('pdfBox').hidden = true; };
$('another').onclick = () => { H = null; S.cur = null; sel = null; RD = null; show('home'); };
$('resBack').onclick = () => { if (fixed(H)) { renderResult(); return; } show('rooms'); };

/* ===== plan reader (trial, 26 Dec 2026): Plan Check reads 1 plan, Compare reads 3 ===== */
const TIERS = ['quick', 'plan', 'compare'];
const tierOf = h => (h && TIERS.includes(h.tier)) ? h.tier : 'quick';
const isPlanTier = h => tierOf(h) !== 'quick';
let RD = null; // what the reader found on the plan just chosen (kept in memory, never sent)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const titleCase = t => String(t).toLowerCase().replace(/(^|[\s/(-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
function startTier(t) {
  const reuse = H && !H.kind && !H.rooms.length && H.facing == null && !fixed(H);
  if (!reuse) { H = blankHome(); S.homes.push(H); }
  H.tier = t; S.cur = H.id; sel = null; RD = null;
  if (t === 'compare') { S.cmpSet = openCmpSet().filter(id => id !== H.id).concat(H.id).slice(-3); }
  show('kind');
}
function openCmpSet() { // the compare homes made but not paid yet, in order
  return (S.cmpSet || []).filter(id => { const h = S.homes.find(x => x.id === id); return h && tierOf(h) === 'compare' && !h.unlocked; });
}
$('tiers').addEventListener('click', e => { const b = e.target.closest('[data-tier]'); if (b) { H = null; startTier(b.dataset.tier); } });
function nextComparePlan() {
  const unf = openCmpSet().map(id => S.homes.find(h => h.id === id)).find(h => h !== H && !(h.rooms.length && h.facing != null));
  if (unf) { H = unf; S.cur = H.id; sel = null; RD = null; show(H.kind ? 'upload' : 'kind'); return; }
  const keep = H; H = blankHome(); S.homes.push(H); H.tier = 'compare'; H.kind = keep ? keep.kind : ''; S.cur = H.id; sel = null; RD = null;
  S.cmpSet = openCmpSet().concat(H.id).slice(-3); show('kind');
}
// upload
function renderUpload() {
  const set = openCmpSet(), k = set.indexOf(H.id) + 1;
  $('upCount').hidden = tierOf(H) !== 'compare'; $('upCount').textContent = tr(`Plan ${k || 1} of 3`, `প্ল্যান ${k || 1} / 3`);
  if (tierOf(H) === 'compare' && !H.name) H.name = tr(`Plan ${k || 1}`, `প্ল্যান ${k || 1}`);
  $('rdProg').hidden = true; $('rdBad').hidden = true; $('rdFile').disabled = false;
}
$('upBack').onclick = () => show('kind');
function rdBlock(html) { $('rdProg').hidden = true; $('rdBad').hidden = false; $('rdBad').innerHTML = html; $('rdFile').disabled = false; }
const UNCLEAR = () => tr('This plan is not clear enough to read. Please upload a clearer PDF, or a straight, sharp photo, where the room names are printed, like Kitchen, Bedroom and Toilet.', 'এই প্ল্যানটি পড়ার মত পরিষ্কার নয়। আরও পরিষ্কার একটি PDF, বা সোজা করে তোলা ঝকঝকে ছবি দিন, যেখানে ঘরের নাম ছাপা আছে, যেমন Kitchen, Bedroom, Toilet।');
$('rdFile').addEventListener('change', async () => {
  const f = $('rdFile').files[0]; $('rdFile').value = ''; if (!f) return;
  $('rdBad').hidden = true;
  if (!PTYPES[f.type]) return rdBlock(esc(tr('Please choose a PDF, or a JPG, PNG or WEBP photo.', 'একটি PDF, বা JPG, PNG বা WEBP ছবি বেছে নিন।')));
  if (f.size > MAXB) return rdBlock(esc(tr(`This file is ${(f.size / 1048576).toFixed(1)} MB. Please choose one up to 3 MB.`, `এই ফাইলটি ${(f.size / 1048576).toFixed(1)} MB। 3 MB পর্যন্ত একটি ফাইল বেছে নিন।`)));
  if (f.size < 200) return rdBlock(esc(tr('This file looks empty. Please choose another.', 'ফাইলটি ফাঁকা মনে হচ্ছে। অন্য একটি বেছে নিন।')));
  if (!window.RRReader) return rdBlock(esc(tr('The plan reader did not load. Check your internet and reload the page.', 'প্ল্যান পড়ার অংশটি খোলেনি। ইন্টারনেট দেখে পেজটি আবার খুলুন।')));
  $('rdFile').disabled = true; $('rdProg').hidden = false;
  const bar = p => { $('rdBar').style.width = Math.round(p) + '%'; };
  const say = (k, p) => {
    if (k === 'pdf' || k === 'img') { bar(10); $('rdMsg').textContent = tr('Opening your plan…', 'আপনার প্ল্যান খোলা হচ্ছে…'); }
    else if (k === 'ocr') { bar(15 + 70 * (p || 0)); $('rdMsg').textContent = tr('Reading the room names on this phone…', 'এই ফোনেই ঘরের নামগুলি পড়া হচ্ছে…'); }
    else if (k === 'walls') { bar(90); $('rdMsg').textContent = tr('Finding the outer walls…', 'বাইরের দেওয়াল খোঁজা হচ্ছে…'); }
  };
  say('img');
  let r = null; try { r = await RRReader.read(f, say); } catch (e) { r = null; }
  if (H && S.step !== 'upload') return; // they left the screen
  if (!r || r.labels.length < 2) {
    const quick = tierOf(H) === 'plan' ? `<br><button class="link" id="toQuick">${tr('A hand sketch with no printed names? Use the Quick Vastu Check (₹199) and place the rooms yourself.', 'ছাপা নাম ছাড়া হাতে আঁকা প্ল্যান? দ্রুত বাস্তু চেক (₹199) নিন, ঘরগুলি নিজে বসিয়ে দিন।')}</button>` : '';
    rdBlock(esc(UNCLEAR()) + quick);
    if ($('toQuick')) $('toQuick').onclick = () => { H.tier = 'quick'; save(); show('dir'); };
    return;
  }
  bar(100);
  RD = {...r, file: f, src: r.canvas.toDataURL('image/jpeg', 0.8), n: null, face: null, door: null};
  show('orient');
});
// orient: which way north points on the sheet, and where the front door is
const ARW = [['↑', 0], ['↗', 45], ['→', 90], ['↘', 135], ['↓', 180], ['↙', 225], ['←', 270], ['↖', 315]];
function renderOrient() {
  if (!RD) return;
  const {canvas: cv, box, labels, skipped} = RD;
  $('orImg').src = RD.src;
  const names = [...new Set(labels.map(l => rn(l.type)))];
  $('orFound').textContent = tr(`RevRoom read ${labels.length} room${labels.length === 1 ? '' : 's'} on your plan: ${names.join(', ')}. You can fix them on the next screen.`, `RevRoom আপনার প্ল্যানে ${labels.length}টি ঘর পড়েছে: ${names.join(', ')}। পরের পাতায় এগুলি ঠিক করে নিতে পারবেন।`);
  $('nArrows').innerHTML = ARW.map(([a, d]) => `<button data-n="${d}" aria-pressed="${RD.n === d}" aria-label="${tr('North points', 'উত্তর')} ${a}">${a}</button>`).join('');
  $('faceGrid').innerHTML = D8.map(([k, d]) => `<button data-f="${d}" aria-pressed="${RD.face === d}">${zn(k)}</button>`).join('');
  $('faceBox').hidden = !RD.noArrow;
  $('noNorth').textContent = RD.noArrow ? tr('My plan has a North arrow', 'আমার প্ল্যানে উত্তরের তীর আছে') : tr('My plan has no North arrow', 'আমার প্ল্যানে উত্তরের তীর নেই');
  $('nArrows').hidden = !!RD.noArrow;
  $('orNorth').classList.toggle('done', RD.noArrow ? RD.face != null : RD.n != null);
  $('orDoor').classList.toggle('done', !!RD.door);
  $('orDoorMsg').textContent = RD.door ? tr('Front door marked. Tap again to move it.', 'সদর দরজা চিহ্নিত হয়েছে। সরাতে আবার চাপুন।') : '';
  $('orNote').hidden = !(RD.pages > 1);
  $('orNote').textContent = RD.pages > 1 ? tr(`Your PDF has ${RD.pages} pages. RevRoom read page 1. If your plan is on another page, upload that page alone.`, `আপনার PDF-এ ${RD.pages}টি পাতা আছে। RevRoom প্রথম পাতাটি পড়েছে। প্ল্যান অন্য পাতায় থাকলে শুধু সেই পাতাটি আপলোড করুন।`) : '';
  const fs = Math.max(cv.width, cv.height) / 55, sw = fs / 6;
  const dots = labels.map(l => `<circle cx="${l.x}" cy="${l.y}" r="${fs * 0.45}" fill="#0E2A1F" stroke="#fff" stroke-width="${sw}"/><text x="${l.x}" y="${l.y - fs * 0.7}" font-size="${fs}" text-anchor="middle" fill="#0E2A1F" stroke="#fff" stroke-width="${sw * 1.6}" paint-order="stroke" font-family="system-ui" font-weight="700">${esc(rnShort(l.type))}</text>`).join('')
    + skipped.map(l => `<circle cx="${l.x}" cy="${l.y}" r="${fs * 0.4}" fill="#8A8A8A" stroke="#fff" stroke-width="${sw}"/>`).join('');
  const door = RD.door ? `<rect x="${RD.door[0] - fs * 1.6}" y="${RD.door[1] - fs * 0.7}" width="${fs * 3.2}" height="${fs * 1.4}" rx="${fs * 0.3}" fill="#B8890F" stroke="#fff" stroke-width="${sw}"/><text x="${RD.door[0]}" y="${RD.door[1] + fs * 0.35}" font-size="${fs * 0.9}" text-anchor="middle" fill="#fff" font-family="system-ui" font-weight="700">${tr('DOOR', 'দরজা')}</text>` : '';
  $('orSvg').setAttribute('viewBox', `0 0 ${cv.width} ${cv.height}`);
  $('orSvg').innerHTML = `<rect x="${box[0]}" y="${box[1]}" width="${box[2] - box[0]}" height="${box[3] - box[1]}" fill="none" stroke="#D4A017" stroke-width="${sw * 2}" stroke-dasharray="${fs * 0.6} ${fs * 0.4}"/>${dots}${door}`;
  $('orNext').disabled = !((RD.noArrow ? RD.face != null : RD.n != null) && RD.door);
}
$('nArrows').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b && RD) { RD.n = +b.dataset.n; renderOrient(); } });
$('faceGrid').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b && RD) { RD.face = +b.dataset.f; renderOrient(); } });
$('noNorth').onclick = () => { if (RD) { RD.noArrow = !RD.noArrow; renderOrient(); } };
$('orBox').addEventListener('click', e => {
  if (!RD) return;
  const b = $('orImg').getBoundingClientRect(); if (!b.width) return;
  const x = (e.clientX - b.left) / b.width * RD.canvas.width, y = (e.clientY - b.top) / b.height * RD.canvas.height;
  const [x0, y0, x1, y1] = RD.box, d = [[Math.abs(y - y0), 0], [Math.abs(x1 - x), 90], [Math.abs(y1 - y), 180], [Math.abs(x - x0), 270]].sort((a, c) => a[0] - c[0])[0];
  // the door sits on the nearest outer wall
  const px = d[1] === 90 ? x1 : d[1] === 270 ? x0 : clamp(x, x0, x1), py = d[1] === 0 ? y0 : d[1] === 180 ? y1 : clamp(y, y0, y1);
  RD.door = [px, py]; RD.dw = d[1]; renderOrient();
});
$('orBack').onclick = () => show('upload');
function rot90(cv) { const o = document.createElement('canvas'); o.width = cv.height; o.height = cv.width; const g = o.getContext('2d'); g.translate(o.width, 0); g.rotate(Math.PI / 2); g.drawImage(cv, 0, 0); return o; }
$('orNext').onclick = () => {
  if (!RD || !RD.door) return;
  const dw = RD.dw, facing = RD.noArrow ? RD.face : norm(dw - RD.n);
  const [x0, y0, x1, y1] = RD.box, m = 0.06 * Math.max(x1 - x0, y1 - y0);
  const cx0 = Math.max(0, Math.floor(x0 - m)), cy0 = Math.max(0, Math.floor(y0 - m)), cx1 = Math.min(RD.canvas.width, Math.ceil(x1 + m)), cy1 = Math.min(RD.canvas.height, Math.ceil(y1 + m));
  let cv = document.createElement('canvas'); cv.width = cx1 - cx0; cv.height = cy1 - cy0;
  const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(RD.canvas, cx0, cy0, cv.width, cv.height, 0, 0, cv.width, cv.height);
  let pts = {box: [[x0 - cx0, y0 - cy0], [x1 - cx0, y1 - cy0]], door: [[RD.door[0] - cx0, RD.door[1] - cy0]], rooms: RD.labels.map(l => [l.x - cx0, l.y - cy0]), skip: RD.skipped.map(l => [l.x - cx0, l.y - cy0])};
  const k = Math.round(norm(180 - dw) / 90) % 4; // quarter turns, clockwise, that bring the door wall to the bottom
  for (let i = 0; i < k; i++) { const hh = cv.height; cv = rot90(cv); for (const key in pts) pts[key] = pts[key].map(([x, y]) => [hh - y, x]); }
  const s = Math.min(1, 1400 / Math.max(cv.width, cv.height));
  if (s < 1) { const o = document.createElement('canvas'); o.width = Math.round(cv.width * s); o.height = Math.round(cv.height * s); o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height); cv = o; for (const key in pts) pts[key] = pts[key].map(([x, y]) => [x * s, y * s]); }
  setPlanFromCanvas(cv);
  const pb = planBox(), U = x => pb[0] + x / H.planW * (pb[2] - pb[0]), V = y => pb[1] + y / H.planH * (pb[3] - pb[1]);
  const bx = pts.box, f = [U(Math.min(bx[0][0], bx[1][0])), V(Math.min(bx[0][1], bx[1][1])), U(Math.max(bx[0][0], bx[1][0])), V(Math.max(bx[0][1], bx[1][1]))];
  H.frame = f;
  const inF = ([x, y]) => [clamp(U(x), f[0] + 0.015, f[2] - 0.015), clamp(V(y), f[1] + 0.015, f[3] - 0.015)];
  H.rooms = RD.labels.slice(0, 40).map((l, i) => { const [x, y] = inF(pts.rooms[i]); return {id: uid(), type: l.type, x, y}; });
  H.rd = {n: RD.labels.length, skipped: RD.skipped.slice(0, 8).map((l, i) => { const [x, y] = inF(pts.skip[i]); return {name: (/^\s*wash\s*$/i.test(l.raw) ? 'Wash area' : titleCase(l.raw)).slice(0, 30), x, y}; }), how: RD.how, pages: RD.pages};
  H.door = clamp((U(pts.door[0][0]) - f[0]) / (f[2] - f[0]), 0.02, 0.98); H.doorSet = true;
  H.facing = facing; H.manual = facing; H.readings = []; H.method = 'hand'; H.shape = 'plan';
  H.northSet = RD.noArrow ? null : RD.n;
  H.planFile = null; RD.used = H.id; sel = null; saveNow();
  show('rooms');
};
// rooms screen extras for a plan check
function renderPlanNote() {
  const on = isPlanTier(H) && H.shape === 'plan' && !!H.rd;
  $('rdNote').hidden = !on; if (!on) return;
  const sk = (H.rd.skipped || []).filter(s => !s.used);
  $('rdNote').innerHTML = `<b>${tr(`RevRoom read ${H.rd.n} room${H.rd.n === 1 ? '' : 's'} from your plan and placed ${H.rd.n === 1 ? 'it' : 'them'}.`, `RevRoom আপনার প্ল্যান থেকে ${H.rd.n}টি ঘর পড়ে বসিয়ে দিয়েছে।`)}</b>
    <ul><li>${tr('Drag a room if it sits in the wrong place.', 'কোনও ঘর ভুল জায়গায় থাকলে টেনে সরান।')}</li><li>${tr('Tap a room to rename it or remove it.', 'নাম বদলাতে বা সরাতে ঘরটির উপর চাপুন।')}</li><li>${tr('Add any room it missed from the list below.', 'বাদ পড়া ঘর নিচের তালিকা থেকে যোগ করুন।')}</li><li>${tr('Drag the gold corners onto the outer walls if the outline is off.', 'ছক ঠিক না থাকলে সোনালি কোণগুলি টেনে বাইরের দেওয়ালে বসান।')}</li></ul>
    ${sk.length ? `<p class="small">${tr(`Not checked: ${sk.map(s => s.name).join(', ')}. Our Vastu table has no rule for ${sk.length === 1 ? 'it' : 'these'}. If one is part of a toilet, count it as a toilet.`, `চেক হবে না: ${sk.map(s => s.name).join(', ')}। আমাদের বাস্তু তালিকায় এর কোনও নিয়ম নেই। টয়লেটের অংশ হলে টয়লেট হিসেবে ধরুন।`)}</p>${sk.map(s => `<button class="chip" data-rdt="${esc(s.name)}">+ ${esc(s.name)} ${tr('as Toilet', 'টয়লেট হিসেবে')}</button>`).join(' ')}` : ''}`;
}
$('rdNote').addEventListener('click', e => {
  const b = e.target.closest('[data-rdt]'); if (!b || !H.rd) return;
  const s = H.rd.skipped.find(x => x.name === b.dataset.rdt && !x.used); if (!s) return;
  s.used = true; const r = {id: uid(), type: 'Toilet', x: s.x, y: s.y}; H.rooms.push(r); sel = r.id; save(); renderRooms(); drawBoard();
});
// paying for a Plan Check: the plan file is kept with the order, then Cashfree opens
async function payPlan(btn) {
  const b = readBuyer(); if (!b) { toast(tr('Please fill in your details first.', 'আগে আপনার তথ্যগুলি লিখুন।')); return; }
  if (navigator.onLine === false) { toast(tr('You seem to be offline. Connect to the internet and try again.', 'মনে হচ্ছে ইন্টারনেট নেই। ইন্টারনেট চালু করে আবার চেষ্টা করুন।')); return; }
  btn.disabled = true; const was = btn.textContent; btn.textContent = tr('Saving your plan…', 'আপনার প্ল্যান সেভ হচ্ছে…');
  let file = RD && RD.used === H.id && RD.file;
  if (!file && H.plan) { try { file = await (await fetch(H.plan)).blob(); } catch { file = null; } }
  let id = H.planUpload || null;
  if (!id && file) { try { id = await uploadPlan(file, b.name, '+91' + b.phone, H, inEn(() => reportText(results()))); H.planUpload = id; saveNow(); } catch { id = null; } }
  S.pending = {item: 'plan', home: H.id, upload: id || undefined, at: Date.now()}; saveNow();
  const ok = await startPay('plan', b);
  btn.disabled = false; btn.textContent = was;
  if (!ok) toast(tr('The payment page did not open, and you have not been charged. Check your internet and try again.', 'পেমেন্টের পেজ খোলেনি, আর আপনার কোনও টাকা কাটা হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'));
}
function lockedNext(res) { // what to pay, by the check they chose
  const t = tierOf(H), cashfree = `<p class="price">${tr('Payments are taken securely by Cashfree Payments. After paying, you come back here, your result opens on this phone, and the report is emailed to you.', 'পেমেন্ট নিরাপদে নেয় Cashfree Payments। টাকা দেওয়ার পরে এখানে ফিরে আসবেন, এই ফোনেই ফলাফল খুলে যাবে, আর রিপোর্টটি আপনার ইমেলে পাঠানো হবে।')}</p>`;
  const use = S.credits > 0 ? `<button class="btn main" id="useCredit">${tr(`Use 1 of your ${S.credits} check${S.credits === 1 ? '' : 's'} on this home`, `আপনার ${S.credits}টি চেকের 1টি এই বাড়িতে ব্যবহার করুন`)}</button>` : '';
  if (t === 'plan') return `<h3>${tr('See your result', 'আপনার ফলাফল দেখুন')}</h3>${buyerBox()}
    <button class="btn main" id="planPay">${tr(`Pay ${PRICE.plan} and see my result`, `${PRICE.plan} দিয়ে ফলাফল দেখুন`)}</button><p class="price"><b>${tr('Vastu Plan Check', 'বাস্তু প্ল্যান চেক')}</b><br>${offer('plan')}<br>${tr('The 16 zones are drawn over your own plan, every room is numbered, and you get the full list of changes with likely costs.', 'আপনার নিজের প্ল্যানের উপর 16টি দিক আঁকা হবে, প্রতিটি ঘর নম্বর দিয়ে দেখানো হবে, আর সম্ভাব্য খরচ সহ সব পরিবর্তনের তালিকা পাবেন।')}</p>${cashfree}`;
  if (t === 'compare') {
    if (!openCmpSet().includes(H.id)) S.cmpSet = openCmpSet().concat(H.id).slice(-3);
    const set = openCmpSet().map(id => S.homes.find(h => h.id === id)), ready = set.filter(h => h.rooms.length && h.facing != null), k = ready.length;
    const list = `<ol class="small">${set.map(h => `<li>${esc(h.name || tr('Unnamed home', 'নাম দেওয়া হয়নি'))} · ${h.rooms.length && h.facing != null ? tr(`${h.rooms.length} rooms, door faces ${dirName(h.facing)}`, `${h.rooms.length}টি ঘর, দরজা ${dirName(h.facing)} মুখী`) : tr('not finished', 'শেষ হয়নি')}</li>`).join('')}</ol>`;
    if (k < 3) return `<h3>${tr(`Plan ${k} of 3 is ready`, `3টের মধ্যে ${k}টে প্ল্যান তৈরি`)}</h3>${list}
      <button class="btn main" id="cmpNext">${tr(`Upload plan ${k + 1}`, `প্ল্যান ${k + 1} আপলোড করুন`)}</button>
      <p class="price">${tr(`You pay once, ${PRICE.pack3}, when all 3 plans are in. Then all 3 results open, with a side-by-side comparison.`, `3টে প্ল্যান দেওয়া হলে একবারই ${PRICE.pack3} দেবেন। তখন তিনটির ফলাফল আর পাশাপাশি তুলনা খুলে যাবে।`)}</p>
      ${k === 2 ? `<details class="small"><summary>${tr('Only have 2 plans?', 'মাত্র 2টে প্ল্যান আছে?')}</summary>${buyerBox()}${payBtn('pack3', tr(`Pay ${PRICE.pack3} for these 2`, `এই 2টের জন্য ${PRICE.pack3} দিন`), false)}<p class="price">${tr('The third check stays on this phone for later.', 'তৃতীয় চেকটি পরে ব্যবহারের জন্য এই ফোনে থেকে যাবে।')}</p></details>` : ''}`;
    return `<h3>${tr('All 3 plans are ready', '3টে প্ল্যানই তৈরি')}</h3>${list}${use}${buyerBox()}
      ${payBtn('pack3', tr(`Pay ${PRICE.pack3} and see all 3`, `${PRICE.pack3} দিয়ে তিনটিই দেখুন`), !use)}<p class="price"><b>${tr('Smart Vastu Compare · 3 Flats', 'স্মার্ট বাস্তু তুলনা · 3টে ফ্ল্যাট')}</b><br>${offer('pack3')}<br>${tr('All 3 results open, with a side-by-side comparison report.', 'তিনটির ফলাফল আর পাশাপাশি তুলনার রিপোর্ট খুলে যাবে।')}</p>${cashfree}`;
  }
  return null; // the Quick Vastu Check keeps its own screen
}
function wireLockedNext() {
  if ($('planPay')) $('planPay').onclick = () => payPlan($('planPay'));
  if ($('cmpNext')) $('cmpNext').onclick = nextComparePlan;
  if ($('toPlan')) $('toPlan').onclick = () => { const keep = H; H = blankHome(); S.homes.push(H); H.tier = 'plan'; H.kind = keep.kind; H.name = keep.name; S.cur = H.id; sel = null; RD = null; show('upload'); };
}
// after a Smart Vastu Compare payment, the other plans in the set open with the same order
function openCmpRest(target) {
  const rest = openCmpSet().map(id => S.homes.find(h => h.id === id)).filter(h => h && h !== target && h.rooms.length && h.facing != null);
  rest.forEach(h => { if (unlock(h)) h.emailed = 0; });
  S.cmpSet = []; saveNow();
  rest.forEach((h, i) => setTimeout(() => loadRep(h), 1500 * (i + 1)));
}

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
const TIERQ = TIERS.includes(Q.get('tier')) ? Q.get('tier') : '';
if (PAID || CFO || Q.get('test') || TIERQ) try { history.replaceState(null, '', location.pathname + (Q.get('lang') ? '?lang=' + Q.get('lang') : '')); } catch {}
if (CFO) { if (H && S.step !== 'home') show(S.step); else show('home'); verifyOrder(CFO, 0); }
// paid but closed the page before Cashfree sent them back: look the order up again quietly (for a day)
else if (S.pending && S.pending.order && Date.now() - (S.pending.at || 0) < 864e5 && !S.paid.some(p => p.pid === S.pending.order)) { if (H && S.step !== 'home') show(S.step); else show('home'); recheck(S.pending.order); }
else if (TIERQ && !(H && S.step !== 'home' && tierOf(H) === TIERQ && !fixed(H))) startTier(TIERQ);
else if (H && S.step !== 'home') show(H.kind ? (H.facing == null && ['rooms','result'].includes(S.step) ? 'dir' : S.step) : 'kind'); else show('home');
// finish any 'mark as paid' that could not reach the store last time, and a tiny visit so the free store stays awake
S.homes.forEach(h => { if (h.planUpload && h.planPaid && !h.planMarked) markPlanPaid(h); });
try { if (!sessionStorage.getItem('rc-ping')) { sessionStorage.setItem('rc-ping', '1'); sbFetch('/rest/v1/rpc/ping', {method: 'POST', headers: {...SB_H, 'Content-Type': 'application/json'}, body: '{}'}).catch(() => {}); } } catch {}
}
