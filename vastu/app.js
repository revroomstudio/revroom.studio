"use strict";
{
const $=i=>document.getElementById(i),R=Math.PI/180,norm=d=>((d%360)+360)%360,diff=(a,b)=>((a-b+540)%360)-180;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmtD=d=>new Date(d).toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
let tt;const toast=m=>{$('toast').textContent=m;$('toast').style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>$('toast').style.opacity=0,3500)};

/* ---------- Vastu data ---------- */
const Z16=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
const ZN={N:'North',NNE:'North-north-east',NE:'North-east',ENE:'East-north-east',E:'East',ESE:'East-south-east',SE:'South-east',SSE:'South-south-east',S:'South',SSW:'South-south-west',SW:'South-west',WSW:'West-south-west',W:'West',WNW:'West-north-west',NW:'North-west',NNW:'North-north-west',C:'Centre'};
const LORD={N:'Kubera',NE:'Ishanya',E:'Indra',SE:'Agni',S:'Yama',SW:'Nairutya',W:'Varuna',NW:'Vayavya'};
// 32 outer Devatas, clockwise from the north-east corner (45 degrees)
const D32=['Shikhi','Parjanya','Jayanta','Indra','Surya','Satya','Bhrisha','Antariksha','Anila','Pushan','Vitatha','Grihakshata','Yama','Gandharva','Bhringaraja','Mriga','Pitri','Dauvarika','Sugriva','Pushpadanta','Varuna','Asura','Shosha','Papayakshma','Roga','Naga','Mukhya','Bhallata','Soma','Bhujaga','Aditi','Diti'];
// Entrances. TEXT = favourable in Brihat Samhita 53.72-75. PRACT = favoured by many consultants today, against that text.
const TEXT=[2,3,11,19,20,26,27,28],PRACT=[10,18];
const EFFECT=['Risk of fire','More daughters','Great wealth','Favour of those in power','Short temper','Untruthfulness','Harshness','Theft','Few sons','Servitude','Loss of standing','Plenty, and a growing family','Anger','Ingratitude','Poverty','Loss of children and strength','Trouble for children','More enemies','Lack of wealth and children','Growth of family, wealth and strength','Opulence','Trouble from authorities','Loss of wealth','Illness','Harm','More enemies','Gain of wealth and children','All good qualities','Children and wealth','Discord with children','Trouble in the household','Loss of wealth'];
const WALL=['east','south','west','north'],CORNER=['north-east','south-east','south-west','north-west'];
const entV=i=>TEXT.includes(i)?'best':PRACT.includes(i)?'ok':i===1?'none':'avoid';
const ENTT={best:'Favoured, in the text and in practice',ok:'Favoured in current practice, not in Brihat Samhita',none:'Neutral',avoid:'Not favoured'};
const zone=b=>Z16[Math.round(norm(b)/22.5)%16],pada=b=>Math.floor(norm(b-45)/11.25)%32;
const code=i=>'ESWN'[i>>3]+(i%8+1);
const lord=b=>LORD[Z16[(Math.round(norm(b)/45)%8)*2]];
// 9x9 Mandala, north up. Returns [name, ring index or -1]
function deity(r,c){
  const ring=Math.min(r,c,8-r,8-c);
  const out=(r,c)=>c===8&&r<8?r:r===8&&c>0?16-c:c===0&&r>0?24-r:24+c;
  if(ring===0){const i=out(r,c);return[D32[i],i]}
  if(ring===1){
    if((r===1||r===7)&&(c===1||c===7))return[{'17':'Apa','77':'Savitra','71':'Jaya','11':'Rudra'}[r+''+c],-1];
    const i=c===7?r:r===7?16-c:c===1?24-r:24+c;return[D32[i],i]}
  if(ring===2){
    const k={'26':'Apavatsa','66':'Savitri','62':'Indra (inner)','22':'Rajayakshma'}[r+''+c];if(k)return[k,-1];
    return[c===6?'Aryaman':r===6?'Vivasvan':c===2?'Mitra':'Prithvidhara',-1]}
  return['Brahma',-1];
}
const G=(best,ok,avoid)=>({best:best.split(' '),ok:ok.split(' '),avoid:avoid.split(' ')});
const ROOMS={
 'Main entrance':null,
 'Kitchen':G('SE','ESE SSE NW','NE SW N NNE C'),
 'Pooja room':G('NE','ENE NNE E N W','S SSW SW SE C'),
 'Master bedroom':G('SW','S W WSW','NE SE ENE C'),
 'Children\'s bedroom':G('W NW','N E WNW NNW','SW SE C'),
 'Guest bedroom':G('NW','WNW NNW W N','SW NE C'),
 'Bedroom':G('W NW','S SW N E WNW NNW','NE SE C'),
 'Living room':G('N E NE','NW NNE ENE C','SW'),
 'Dining':G('W','E SE S WNW WSW','SW C'),
 'Study':G('E N NE WSW','W ENE NNE','SW SE C'),
 'Toilet':G('SSW WNW ESE','NW W S','NE SW E N NNE ENE C'),
 'Staircase':G('S SW W','SSW WSW SE NW','NE NNE ENE C'),
 'Locker or cash':G('N','E NE NNE','SE SW C'),
 'Balcony':G('N E NE','NW NNE ENE','SW'),
 'Inverter or meter':G('SE','ESE SSE','NE C'),
 'Store':G('SW S W','NW SSW WSW','NE C'),
 'Borewell or sump':G('NE N E','NNE ENE','SW S SE SSW C'),
 'Overhead tank':G('SW W','S WSW SSW','NE SE C'),
 'Septic tank':G('WNW NW','NNW W','NE SW SE E N C'),
 'Parking':G('NW SE','E N W','SW NE'),
 'Other':undefined};
const V={best:['Preferred','good'],ok:['Acceptable',''],avoid:['Usually avoided','warn'],none:['No firm rule','']};

const opt=(v,t)=>`<option value="${esc(v)}">${esc(t)}</option>`,grp=(l,o)=>`<optgroup label="${l}">${o}</optgroup>`;
const RN=Object.keys(ROOMS),INNER=['Brahma','Aryaman','Vivasvan','Mitra','Prithvidhara','Apa','Apavatsa','Savitra','Savitri','Jaya','Indra (inner)','Rudra','Rajayakshma'];
const rel=z=>{const o={best:[],ok:[],avoid:[]};for(const r of RN){const g=ROOMS[r];if(g)for(const k in o)if(g[k].includes(z))o[k].push(r)}return o};
const list=(g,k)=>g[k].map(z=>ZN[z]).join(', ');

/* ---------- storage ---------- */
let db=null;const mem={projects:new Map,photos:new Map};
const openDb=()=>new Promise(r=>{try{const q=indexedDB.open('vastu-compass',1);q.onupgradeneeded=()=>{q.result.createObjectStore('projects',{keyPath:'id'});q.result.createObjectStore('photos',{keyPath:'id'}).createIndex('pid','pid')};q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const run=(st,mode,f)=>new Promise((ok,no)=>{const t=db.transaction(st,mode),q=f(t.objectStore(st));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)});
const put=(st,o)=>db?run(st,'readwrite',s=>s.put(o)):mem[st].set(o.id,o);
const all=async st=>db?run(st,'readonly',s=>s.getAll()):[...mem[st].values()];
const del=(st,id)=>db?run(st,'readwrite',s=>s.delete(id)):mem[st].delete(id);
const photosOf=async pid=>(db?await run('photos','readonly',s=>s.index('pid').getAll(pid)):[...mem.photos.values()].filter(x=>x.pid===pid)).sort((a,b)=>a.at-b.at);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
let projects=[],P=null,photos=[],saveT;
const blank=n=>({id:uid(),name:n,client:'',address:'',notes:'',created:Date.now(),updated:Date.now(),corners:[],rooms:[],surveys:[],up:0,upSet:false,frontSide:180,rect:[.08,.08,.92,.92],w:'',d:''});
let entered=false;
const flush=async()=>{clearTimeout(saveT);if(!P||!projects.includes(P))return;P.updated=Date.now();try{await put('projects',P)}catch{toast('Could not save. The phone may be out of space.')}};
const save=()=>{clearTimeout(saveT);saveT=setTimeout(flush,350)};
addEventListener('visibilitychange',()=>{if(document.hidden&&P)flush()});

/* ---------- compass ---------- */
let cmode='free';
const S={mag:0,cam:0,src:'none',on:false,hist:[],iosOff:null,acc:null,roll:0,x:0,y:0,camOk:true};
const yearNow=()=>{const d=new Date,y=d.getFullYear();return y+(d-new Date(y,0,1))/(new Date(y+1,0,1)-new Date(y,0,1))};
const declAt=(la,lo,alt)=>wmm(la,lo,(alt||0)/1000,yearNow()).decl;
const decl=()=>P&&P.lat!=null?declAt(P.lat,P.lon,P.alt):fix?declAt(fix.lat,fix.lon,fix.alt):null;
let fix=null;
const trueH=m=>norm(m+(decl()||0));
let last=0;
function onOri(e){
  if(S.src==='manual')return;
  let a=e.alpha;const b=(e.beta||0)*R,g=(e.gamma||0)*R;
  if(e.webkitCompassHeading!=null){
    if(e.webkitCompassHeading<0)return;S.acc=e.webkitCompassAccuracy;
    if(Math.abs(e.beta)<45&&Math.abs(e.gamma)<45)S.iosOff=norm(e.webkitCompassHeading+a);
    if(S.iosOff==null)return;a=norm(a-S.iosOff);
  }else if(!(e.type==='deviceorientationabsolute'||e.absolute)||a==null)return;
  const A=a*R,scr=(screen.orientation?.angle??window.orientation??0);
  let top=norm(-a+scr);if(Math.abs(e.beta)>90)top=norm(top+180);
  const E=-(Math.cos(A)*Math.sin(g)+Math.sin(A)*Math.sin(b)*Math.cos(g)),N=-(Math.sin(A)*Math.sin(g)-Math.cos(A)*Math.sin(b)*Math.cos(g));
  S.camOk=Math.hypot(E,N)>.35;S.cam=norm(Math.atan2(E,N)/R);
  S.roll=Math.atan2(-Math.sin(g)*Math.cos(b),Math.sin(b))/R;S.tilt=Math.hypot(e.beta,e.gamma);
  const now=Date.now(),k=S.src==='live'?.18:1;
  S.x+=(Math.sin(top*R)-S.x)*k;S.y+=(Math.cos(top*R)-S.y)*k;S.mag=norm(Math.atan2(S.x,S.y)/R);
  S.src='live';S.hist.push([now,top]);while(S.hist.length&&now-S.hist[0][0]>2000)S.hist.shift();
  if(now-last>60){last=now;requestAnimationFrame(draw)}
}
const circ=l=>{let x=0,y=0;l.forEach(d=>{x+=Math.sin(d*R);y+=Math.cos(d*R)});return norm(Math.atan2(x,y)/R)};
const spread=l=>{const m=circ(l);return Math.max(...l.map(d=>Math.abs(diff(d,m))))};
const jitter=()=>S.hist.length>5?spread(S.hist.map(h=>h[1])):null;
async function startSensor(){
  try{if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission){if(await DeviceOrientationEvent.requestPermission(true)!=='granted'){msg('Compass access was refused. Allow Motion and Orientation for this site in the browser settings, then reload.');$('start').hidden=false;return}}}catch{}
  S.src='none';S.on=true;
  addEventListener('ondeviceorientationabsolute' in window?'deviceorientationabsolute':'deviceorientation',onOri);
  navigator.wakeLock?.request('screen').catch(()=>{});
  $('start').hidden=true;msg('Starting the compass…');
  setTimeout(()=>{if(S.src==='live'){$('start').hidden=true;draw()}else{S.src='manual';$('start').hidden=false;msg('No compass sensor is reaching this page. Turn the dial with your finger instead.');draw()}},1800);
}
const msg=m=>$('state').textContent=m;
const SHORT={'Pooja room':'Pooja','Master bedroom':'Master bed','Children\'s bedroom':'Kids bed','Guest bedroom':'Guest bed','Living room':'Living','Staircase':'Stairs','Locker or cash':'Locker','Inverter or meter':'Inverter','Borewell or sump':'Borewell','Overhead tank':'Water tank'};
let ring='rooms';try{ring=localStorage.vastuRing||ring}catch{}
function drawRing(){
  const p=(r,d)=>`${(r*Math.sin(d*R)).toFixed(2)} ${(-r*Math.cos(d*R)).toFixed(2)}`,rooms=ring==='rooms',n=rooms?16:32,w=360/n,o=rooms?-w/2:45;let h='';
  for(let i=0;i<n;i++){const s=o+i*w,m=s+w/2,fl=norm(m)>180;let fill=i%2?'#efe3c2':'#f6efdc',ls;
    if(rooms){const g=rel(Z16[i]),b=g.best.length?g.best:g.ok;ls=b.slice(0,3).map(x=>[SHORT[x]||x,g.best.length?'#14291f':'#7c6a3c'])}
    else if(ring==='ent'){fill={best:'#9fd0ae',ok:'#ecca7c',avoid:'#f0b3a5',none:'#d5d6cc'}[entV(i)];ls=[[code(i),'#14291f']]}
    else ls=[[D32[i],'#14291f']];
    h+=`<path d="M${p(146,s)}A146 146 0 0 1 ${p(146,s+w)}L${p(88,s+w)}A88 88 0 0 0 ${p(88,s)}Z" fill="${fill}" stroke="#b9974a" stroke-width=".6"/>`;
    const ent=ring==='ent';ls.forEach((l,k)=>{const y=(k-(ls.length-1)/2)*11.5;h+=ent?`<text transform="rotate(${m}) translate(0,-117)" text-anchor="middle" dy="4" font-size="13" font-weight="600" fill="${l[1]}">${l[0]}</text>`:`<text transform="rotate(${m}) translate(0,-117) rotate(${fl?90:-90})" text-anchor="middle" y="${y}" dy="3.4" font-size="10" fill="${l[1]}" font-weight="500">${l[0]}</text>`})}
  $('rg').innerHTML=h;$('ring').value=ring;
}
const setRing=(v,keep)=>{ring=v;if(keep)try{localStorage.vastuRing=v}catch{}drawRing();if($('find').value)$('find').onchange();draw()};
$('ring').onchange=e=>setRing(e.target.value,true);
function buildDial(){
  const p=(r,d)=>[(r*Math.sin(d*R)).toFixed(2),(-r*Math.cos(d*R)).toFixed(2)];let h='<circle r="177" fill="#f6efdc" stroke="#d3ac58" stroke-width="5"/>';
  for(let d=0;d<360;d+=2){const L=d%30===0?11:d%10===0?8:4;h+=`<path d="M${p(173,d)}L${p(173-L,d)}" stroke="#14291f" stroke-width="${d%10?0.6:1.3}"/>`}
  for(let d=0;d<360;d+=30)h+=`<text transform="rotate(${d}) translate(0,-151)" text-anchor="middle" font-size="11" fill="#14291f">${d}</text>`;
  h+='<g id="rg"></g>';
  Z16.forEach((z,i)=>{const d=i*22.5,main=z.length<3;h+=`<path d="M${p(88,d+11.25)}L${p(60,d+11.25)}" stroke="#b9974a" stroke-width=".7"/><text transform="rotate(${d}) translate(0,-69)" text-anchor="middle" font-size="${main?16:9.5}" font-family="Playfair,serif" fill="${z==='N'?'#c8432b':'#14291f'}">${z}</text>`});
  h+='<g id="mark"></g><circle r="60" fill="#0f2e24"/>';
  for(let i=0;i<8;i++){const d=i*45,L=i%2?34:54;h+=`<path d="M0 0L${p(9,d+45)}L${p(L,d)}Z" fill="${i?'#d3ac58':'#c8432b'}"/><path d="M0 0L${p(9,d-45)}L${p(L,d)}Z" fill="${i?'#8a6a24':'#8f2c1b'}"/>`}
  $('dial').innerHTML=h;
}
function draw(){
  if(!P)return;const t=trueH(S.mag),i=pada(t),dc=decl(),j=jitter();
  $('dial').style.transform=`rotate(${-t}deg)`;$('deg').textContent=(Math.round(t)%360)+'°';
  $('zone').textContent=ZN[zone(t)];{const g=rel(zone(t));$('pada').textContent=ring==='rooms'?(g.best.length?'Best for: '+g.best.join(', ').toLowerCase():'Suitable for: '+g.ok.join(', ').toLowerCase()):ring==='ent'?`Entrance ${code(i)} ${D32[i]}. ${ENTT[entV(i)]}.`:`${lord(t)} · ${code(i)} ${D32[i]}`}
  if(S.src==='live'){const flat=S.tilt<35;msg(!flat?'Hold the phone flat for an accurate reading.':S.acc>15||j>6?'Unsteady. Move the phone in a figure of eight, and step away from metal.':cmode==='free'?'The red line shows where the top of the phone points.':'Ready.')}
  $('cf').innerHTML=[['Compass reading',S.mag.toFixed(1)+'°'],['True north correction',dc==null?'Needs GPS position':(dc>=0?'+':'−')+Math.abs(dc).toFixed(2)+'°'],['Sensor',S.src==='live'?'Live':S.src==='manual'?'By hand':'Not started'],['Steadiness',S.src==='live'?(S.acc>0?'± '+Math.round(S.acc)+'° (phone)':j==null?'Reading':'± '+j.toFixed(1)+'° over 2 s'):'—']].map(x=>`<div><small>${x[0]}</small><b>${x[1]}</b></div>`).join('');
  if(tab==='camera')hud();showFind(t);
}
const FC={best:'#2e9a5b',ok:'#d3a02c',avoid:'#d1452f',none:'#8a968f'};
function verdict(x,t){const g=ROOMS[x],z=zone(t),e=x==='Main entrance',r=e?entV(pada(t)):g?.best.includes(z)?'best':g?.ok.includes(z)?'ok':g?.avoid.includes(z)?'avoid':'none';
  return`<b style="font-weight:600;color:${{best:'var(--ok)',avoid:'var(--bad)'}[r]||'var(--ivory)'}">${esc(x)} in ${ZN[z]}: ${(e?ENTT[r]:V[r][0]).toLowerCase()}.</b>`}
function showFind(t){if(cmode==='rooms')$('rv').innerHTML=$('rsel').value?verdict($('rsel').value,t):'';const v=$('find').value;$('found').hidden=!v;const k=v[0],x=v.slice(2);if(!v)return;
  if(k==='r'){$('found').innerHTML=verdict(x,t);return}
  const to=k==='d'?Z16.indexOf(x)*22.5:45+x*11.25+5.625,half=k==='d'?11.25:5.625,d=diff(to,t);
  $('found').innerHTML=Math.abs(d)<=half?'<b class="good" style="font-weight:600">You are pointing at it.</b>':`Turn ${d>0?'right':'left'} <b>${Math.abs(d).toFixed(0)}°</b>`}
$('find').innerHTML=opt('','Choose a room, direction or entrance')+grp('Rooms',RN.filter(r=>r!=='Other').map(r=>opt('r:'+r,r)).join(''))+grp('Directions',Z16.map(z=>opt('d:'+z,`${z}, ${ZN[z]}`)).join(''))+[0,1,2,3].map(w=>grp(`${WALL[w][0].toUpperCase()+WALL[w].slice(1)} entrances`,D32.slice(w*8,w*8+8).map((n,j)=>opt('e:'+(w*8+j),`${code(w*8+j)} ${n}`)).join(''))).join('');
$('find').onchange=()=>{const v=$('find').value,k=v[0],x=v.slice(2),q=(r,d)=>`${(r*Math.sin(d*R)).toFixed(2)} ${(-r*Math.cos(d*R)).toFixed(2)}`,arc=(a,b,c,r0=60,r1=88,o=.55)=>`<path d="M${q(r1,a)}A${r1} ${r1} 0 0 1 ${q(r1,b)}L${q(r0,b)}A${r0} ${r0} 0 0 0 ${q(r0,a)}Z" fill="${c}" fill-opacity="${o}"/>`;let m='';if(((k==='r'&&x==='Main entrance')||k==='e')&&ring==='rooms')return setRing('ent');if(k==='r'&&x!=='Main entrance'&&ring==='ent')return setRing('rooms');
  if(k==='r'&&x==='Main entrance')for(let i=0;i<32;i++)m+=arc(45+i*11.25,56.25+i*11.25,FC[entV(i)],88,146,.4);
  else if(k==='r'){const g=ROOMS[x];Z16.forEach((z,i)=>{for(const c of['best','ok','avoid'])if(g[c].includes(z))m+=arc(i*22.5-11.25,i*22.5+11.25,FC[c],60,ring==='rooms'?146:88,.45)})}
  else if(k==='d'){const i=Z16.indexOf(x);m=arc(i*22.5-11.25,i*22.5+11.25,FC.best,60,146,.5)}else if(k==='e')m=arc(45+x*11.25,56.25+x*11.25,FC[entV(+x)],60,146,.5);
  $('mark').innerHTML=m;if(P)draw()};
let drag=null;const ang=e=>{const r=$('dialbox').getBoundingClientRect();return Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2))/R};
$('dialbox').onpointerdown=e=>{if(S.src==='live')return;S.src='manual';drag=[ang(e),S.mag];$('dialbox').setPointerCapture(e.pointerId)};
$('dialbox').onpointermove=e=>{if(!drag)return;S.mag=norm(drag[1]-(ang(e)-drag[0]));draw()};
$('dialbox').onpointerup=$('dialbox').onpointercancel=()=>drag=null;
$('start').onclick=startSensor;
let reads=[];
function drawReads(){
  const l=reads.map(r=>r.v);let h=reads.map((r,i)=>`<div class="item"><div>Reading ${i+1}: <b>${r.v.toFixed(1)}°</b> ${ZN[zone(r.v)]}${r.src==='live'?'':', by hand'}</div><button data-x="${i}">Remove</button></div>`).join('');
  if(l.length){const m=circ(l),s=spread(l),t=trueH(m);h+=`<p style="padding-top:12px">The building faces <b>${ZN[zone(t)]}, ${t.toFixed(1)}°</b>. `+(l.length<3?`<span class="note">Take ${3-l.length} more to check for interference.</span>`:s>3?`<span class="warn">Readings disagree by up to ${s.toFixed(1)}° from the average. Something nearby is magnetic: move and repeat.</span>`:`<span class="good">Readings agree within ${s.toFixed(1)}°.</span>`)+'</p>'}
  $('readings').innerHTML=h;$('saveb').disabled=!l.length;
}
$('readings').onclick=e=>{const i=e.target.dataset.x;if(i!=null){reads.splice(i,1);drawReads()}};
$('take').onclick=()=>{if(S.src==='none')return toast('Start the compass first, or drag the dial.');reads.push({v:S.src==='live'&&S.hist.length?circ(S.hist.map(h=>h[1])):S.mag,src:S.src});drawReads()};
const askDir=(q='Which way does it face?')=>new Promise(r=>{const d=$('dlg');d.innerHTML=`<form><h2>${esc(q)}</h2><label>Direction<select id="as">${opt('','Choose')+Z16.map((z,i)=>opt(i*22.5,`${ZN[z]}, ${i*22.5}°`)).join('')}</select></label><label>Or exact degrees, 0 to 360<input id="av" inputmode="decimal"></label><p class="note">0 is North, 90 East, 180 South, 270 West.</p><div class="row"><button type="button" id="no">Cancel</button><button class="main">Save</button></div></form>`;let v=null;$('as').onchange=e=>$('av').value=e.target.value;d.querySelector('form').onsubmit=e=>{e.preventDefault();v=$('av').value.trim();d.close()};$('no').onclick=()=>d.close();d.addEventListener('close',()=>r(v||null),{once:true});d.showModal();$('as').focus()});
const autoUp=()=>{if(P.upAuto&&P.front){P.up=norm(P.front.tru-P.frontSide);P.upSet=true;$('up').value=P.up.toFixed(1)}};
function saveDir(l,manual){
  const m=circ(l),d=decl();P.front={mag:m,decl:d,tru:norm(m+(d||0)),spread:spread(l),n:l.length,manual,at:Date.now()};P.surveys.push({...P.front});
  if(!P.upSet)P.upAuto=true;autoUp();
  save();fill();toast(`Saved. The building faces ${ZN[zone(P.front.tru)]}.`);quietGps();go('home')}
$('typed').onclick=async()=>{const v=await askDir();if(v==null)return;const n=parseFloat(v);if(!isFinite(n)||n<0||n>360)return toast('Enter a number from 0 to 360.');saveDir([norm(n)],true)};
$('saveb').onclick=()=>{const l=reads.map(r=>r.v),m=reads.some(r=>r.src!=='live');reads=[];saveDir(l,m);drawReads()};
$('savedir').onclick=()=>{if(steady())saveDir([nowDir()],S.src!=='live')};
const reFront=()=>{if(P.front&&P.lat!=null){P.front.decl=declAt(P.lat,P.lon,P.alt);P.front.tru=norm(P.front.mag+P.front.decl);autoUp()}};

/* ---------- GPS and plot ---------- */
let watch=null,want=null;
function gpsStart(cb){
  if(!navigator.geolocation)return toast('This browser has no GPS access.');
  if(watch!=null)navigator.geolocation.clearWatch(watch);fix=null;want=cb||null;$('gs').textContent='Finding satellites…';
  const t0=Date.now();
  const stop=()=>{if(watch==null)return;navigator.geolocation.clearWatch(watch);watch=null;const c=want;want=null;if(c)c(fix);drawGps()};
  watch=navigator.geolocation.watchPosition(p=>{const c=p.coords;if(!fix||c.accuracy<=fix.acc)fix={lat:c.latitude,lon:c.longitude,acc:c.accuracy,alt:c.altitude};drawGps();draw();if(fix.acc<=4||Date.now()-t0>20000)stop()},e=>{$('gs').textContent=e.code===1?'Location access was refused, or is not available on this page. Allow Location for this site and try again.':'No GPS fix. Move to open sky and try again.';watch!=null&&navigator.geolocation.clearWatch(watch);watch=null;want=null},{enableHighAccuracy:true,timeout:25000,maximumAge:0});
  setTimeout(()=>{if(fix)stop()},21000);
}
function drawGps(){
  const f=fix||(P.lat!=null?P:null),d=f?declAt(f.lat,f.lon,f.alt):null;
  $('gf').innerHTML=[['Latitude',f?f.lat.toFixed(6)+'°':'—'],['Longitude',f?f.lon.toFixed(6)+'°':'—'],['GPS accuracy',f?'± '+Math.round(f.acc)+' m':'—'],['Altitude (GPS)',f&&f.alt!=null?Math.round(f.alt)+' m':'—'],['Magnetic declination',d==null?'—':Math.abs(d).toFixed(2)+'° '+(d>=0?'east':'west')],['Model','WMM2025, valid to 2030']].map(x=>`<div><small>${x[0]}</small><b>${x[1]}</b></div>`).join('');
  if(fix)$('gs').textContent=(watch!=null?'Improving… ':'')+(fix.acc<=8?'Good fix.':'Weak fix. Wait under open sky, or try again.')+' Not saved yet.';else if(f)$('gs').textContent='Saved with this project.';
  $('savep').disabled=!fix;$('maps').hidden=$('addrb').hidden=!f;if(f){const m=mapHref(f.lat,f.lon,pinName(P));$('maps').href=m;if(m.startsWith('geo'))$('maps').removeAttribute('target')}
}
$('gps').onclick=()=>gpsStart();
$('savep').onclick=()=>{if(!fix)return;Object.assign(P,fix);fix=null;reFront();save();fill();toast('Position saved to '+P.name)};
$('addrb').onclick=async()=>{const f=fix||P;$('addrb').disabled=true;try{const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${f.lat}&lon=${f.lon}`);const j=await r.json();if(!j.display_name)throw 0;P.address=j.display_name;$('address').value=P.address;save();toast('Address filled in. Check it before using it.')}catch{toast('Address lookup needs internet. You can type it instead.')}$('addrb').disabled=false};
const ft=s=>{s=String(s||'').replace(/[′’]/g,"'").replace(/[″”]/g,'"').trim();const m=s.match(/^(\d+(?:\.\d+)?)\s*(?:'|ft|feet)?\s*-?\s*(?:(\d+(?:\.\d+)?)\s*(?:"|in|inch(?:es)?)?)?$/i);if(m)return +m[1]+(+m[2]||0)/12;const i=s.match(/^(\d+(?:\.\d+)?)\s*"$/);return i?i[1]/12:null};
function drawArea(){const w=ft(P.w),d=ft(P.d);$('area').textContent=w&&d?areaText(w*d)+' (rectangular plot)':(P.w||P.d)?`Enter both as feet and inches, such as 30' 6".`:''}
const areaText=a=>`${a.toLocaleString('en-IN',{maximumFractionDigits:0})} sq ft · ${(a/10.7639).toFixed(1)} sq m · ${(a/720).toFixed(2)} katha · ${(a/435.6).toFixed(2)} decimal`;
const xy=()=>{const o=P.corners[0];return P.corners.map(c=>[(c.lon-o.lon)*111320*Math.cos(o.lat*R),(c.lat-o.lat)*110574])};
function cornerSvg(ink='#f6efdc'){if(P.corners.length<2)return'';const q=xy(),X=q.map(a=>a[0]),Y=q.map(a=>-a[1]),x0=Math.min(...X),y0=Math.min(...Y),w=Math.max(...X)-x0||1,h=Math.max(...Y)-y0||1,s=220/Math.max(w,h);
  const t=q.map((a,i)=>[(X[i]-x0)*s+30,(Y[i]-y0)*s+30]);
  return`<svg viewBox="0 0 ${w*s+60} ${h*s+60}" style="width:100%;max-height:260px"><polygon points="${t.map(a=>a.join()).join(' ')}" fill="#d3ac5833" stroke="#d3ac58" stroke-width="2"/>${t.map((a,i)=>`<circle cx="${a[0]}" cy="${a[1]}" r="4" fill="${ink}"/><text x="${a[0]+7}" y="${a[1]-6}" font-size="13" fill="${ink}">${i+1}</text>`).join('')}<text x="8" y="16" font-size="13" fill="${ink}">N ↑</text></svg>`}
function drawCorners(){$('corners').innerHTML=P.corners.length?cornerSvg()+`<p class="note">${P.corners.length} corner${P.corners.length>1?'s':''} recorded, accuracy ± ${Math.round(Math.max(...P.corners.map(c=>c.acc)))} m at worst.</p>`:''}
$('addc').onclick=()=>{toast('Hold still at the corner for up to 20 seconds.');gpsStart(f=>{if(!f)return;P.corners.push({lat:f.lat,lon:f.lon,acc:f.acc});fix=null;save();drawCorners();drawGps();toast('Corner '+P.corners.length+' saved')})};
$('undoc').onclick=()=>{P.corners.pop();save();drawCorners()};

/* ---------- camera ---------- */
let stream=null,track=null,zoomV=1;
let cfix=null,cw=null;
function camGps(){if(cw!=null||!navigator.geolocation)return;cw=navigator.geolocation.watchPosition(p=>{const c=p.coords;cfix={lat:c.latitude,lon:c.longitude,acc:c.accuracy,alt:c.altitude,at:Date.now()};hud()},e=>{if(e.code===1)cfix={no:1};hud()},{enableHighAccuracy:true,maximumAge:5000,timeout:30000})}
function camGpsStop(){if(cw!=null)navigator.geolocation.clearWatch(cw);cw=null}
const hereNow=()=>cfix&&cfix.lat!=null&&Date.now()-cfix.at<120000?{lat:cfix.lat,lon:cfix.lon,acc:Math.round(cfix.acc),alt:cfix.alt}:null;
const pinName=p=>[p.client||p.name||'Site',p.ptype].filter(Boolean).join(' - ');
const mapHref=(la,lo,n)=>/Android/i.test(navigator.userAgent)?`geo:${la},${lo}?q=${la},${lo}(${encodeURIComponent(n.replace(/[()]/g,' '))})`:`https://www.google.com/maps/search/?api=1&query=${la},${lo}`;
const bearingNow=()=>S.src==='live'&&S.camOk?trueH(S.cam):null;
function hud(){const b=bearingNow();$('hud').textContent=(b==null?(S.src==='live'?'Hold the phone up to see the direction':'Compass not started'):`Looking ${Math.round(b)}° ${zone(b)}`)+' · '+(cfix?.no?'Location not allowed':hereNow()?`${cfix.lat.toFixed(5)}, ${cfix.lon.toFixed(5)} ± ${Math.round(cfix.acc)} m`:'Finding GPS…');
  $('lev').setAttribute('transform',`rotate(${-S.roll||0})`);$('lev').setAttribute('stroke',Math.abs(S.roll)<1.2?'#8fd19e':'#d3ac58')}
let vmode=false,rec=null,recT;
const shut=()=>{$('shoot').textContent=!stream?'Open':rec?'Stop':vmode?'Record':'Capture';$('shoot').classList.toggle('on',!!rec);$('camon').hidden=!stream};
function camStop(){if(rec)rec.stop();stream?.getTracks().forEach(t=>t.stop());stream=track=null;$('vid').srcObject=null;$('vmsg').textContent='Camera is off';$('vmsg').style.display='';$('zooms').innerHTML='';$('torch').hidden=$('lens').hidden=$('exl').hidden=true;shut()}
async function camStart(id){
  camStop();if(!S.on)startSensor();camGps();
  try{stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{...(id?{deviceId:{exact:id}}:{facingMode:{ideal:'environment'}}),width:{ideal:vmode?1920:4096},height:{ideal:vmode?1080:3072}}})}
  catch{$('vmsg').textContent="Camera access was refused, or isn't available on this page. Use the phone's own camera below.";return}
  if(tab!=='camera'){camStop();return}
  track=stream.getVideoTracks()[0];$('vid').srcObject=stream;$('vmsg').style.display='none';shut();
  const c=track.getCapabilities?.()||{};
  if(c.zoom){const o=[c.zoom.min<1?c.zoom.min:null,1,2,3,5,10].filter(z=>z&&z>=c.zoom.min&&z<=c.zoom.max);$('zooms').innerHTML=o.map(z=>`<button data-z="${z}" aria-pressed="${z===1}">${+z.toFixed(1)}×</button>`).join('')}
  $('torch').hidden=!c.torch;$('torch').setAttribute('aria-pressed','false');
  const xc=c.exposureCompensation;$('exl').hidden=!xc;if(xc){$('ex').min=xc.min;$('ex').max=xc.max;$('ex').step=xc.step||.1;$('ex').value=track.getSettings().exposureCompensation||0}
  const dv=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput'&&!/front|user|selfie/i.test(d.label));
  if(dv.length>1&&track){$('lens').hidden=false;$('lens').innerHTML=dv.map((d,i)=>opt(d.deviceId,`Lens ${i+1}: ${d.label||'rear'}`)).join('');$('lens').value=track.getSettings().deviceId}
  hud();
}
$('camon').onclick=camStop;$('lens').onchange=e=>camStart(e.target.value);
$('ex').oninput=e=>track?.applyConstraints({advanced:[{exposureCompensation:+e.target.value}]}).catch(()=>{});
$('vid').onclick=e=>{const c=track?.getCapabilities?.()||{};if(!c.focusMode?.includes('single-shot'))return;const r=$('vid').getBoundingClientRect();track.applyConstraints({advanced:[{pointsOfInterest:[{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}],focusMode:'single-shot'}]}).catch(()=>{})};
const setMode=v=>{if(rec)return toast('Stop recording first.');vmode=v;$('mp').setAttribute('aria-pressed',!v);$('mv').setAttribute('aria-pressed',v);stream?camStart():shut()};$('mp').onclick=()=>setMode(false);$('mv').onclick=()=>setMode(true);
$('zooms').onclick=e=>{const z=e.target.dataset.z;if(!z)return;track.applyConstraints({advanced:[{zoom:+z}]}).catch(()=>{});for(const b of $('zooms').children)b.setAttribute('aria-pressed',b===e.target)};
$('torch').onclick=()=>{const on=$('torch').getAttribute('aria-pressed')!=='true';track.applyConstraints({advanced:[{torch:on}]}).catch(()=>{});$('torch').setAttribute('aria-pressed',on)};
$('gridb').onclick=()=>{const on=$('gridb').getAttribute('aria-pressed')!=='true';$('gridb').setAttribute('aria-pressed',on);$('grid').style.display=on?'':'none'};
async function record(){
  if(!window.MediaRecorder)return toast('This browser cannot record video. Use the phone camera.');
  const pid=P.id,name=P.name,b=bearingNow(),cat=$('cat').value,tag=$('tag').value,v=$('vid'),c=document.createElement('canvas');c.width=640;c.height=640*v.videoHeight/v.videoWidth;c.getContext('2d').drawImage(v,0,0,c.width,c.height);const poster=await new Promise(r=>c.toBlob(r,'image/jpeg',.8));
  let mic=null;try{mic=await navigator.mediaDevices.getUserMedia({audio:true})}catch{toast('Recording without sound.')}
  if(!stream){mic?.getTracks().forEach(t=>t.stop());return}
  const type=['video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),parts=[],r=new MediaRecorder(new MediaStream([...stream.getVideoTracks(),...(mic?.getAudioTracks()||[])]),{mimeType:type,videoBitsPerSecond:6e6}),t0=Date.now();
  r.ondataavailable=e=>e.data.size&&parts.push(e.data);
  r.onstop=async()=>{clearInterval(recT);$('rec').hidden=true;mic?.getTracks().forEach(t=>t.stop());rec=null;shut();try{await put('photos',{id:uid(),pid,at:t0,cat,tag,cap:'',b,g:hereNow(),video:true,poster,blob:new Blob(parts,{type:(type||'video/webm').split(';')[0]})});await loadPhotos();toast('Video saved to '+name)}catch{toast('Video could not be saved. The phone may be out of space.')}};
  rec=r;r.start(1000);shut();$('rec').hidden=false;const tick=()=>{const s=Math.floor((Date.now()-t0)/1000);$('rec').textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} of 2:00`;if(s>=120)r.state==='recording'&&r.stop()};tick();recT=setInterval(tick,500);
}
// Writes GPS, direction and time into the JPEG itself, so Google Photos and similar apps can place it on a map.
async function exif(blob,g,b,at){
  if(!g&&b==null)return blob;
  const d=new Date(at),z=n=>String(n).padStart(2,'0'),ds=`${d.getFullYear()}:${z(d.getMonth()+1)}:${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}\0`;
  const asc=t=>[2,t.length,[...t].map(c=>c.charCodeAt(0))],u32=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255],rat=l=>[5,l.length,l.flatMap(([n,m])=>[...u32(n),...u32(m)])];
  const dms=v=>{v=Math.abs(v);let D=Math.floor(v),M=Math.floor((v-D)*60),S=Math.round(((v-D)*60-M)*60*1000);if(S>=60000){S=0;M++}if(M>=60){M=0;D++}return rat([[D,1],[M,1],[S,1000]])};
  const gps=[[0,[1,4,[2,3,0,0]]]];
  if(g){gps.push([1,asc((g.lat<0?'S':'N')+'\0')],[2,dms(g.lat)],[3,asc((g.lon<0?'W':'E')+'\0')],[4,dms(g.lon)]);if(g.alt!=null)gps.push([5,[1,1,[g.alt<0?1:0]]],[6,rat([[Math.round(Math.abs(g.alt)*10),10]])])}
  if(b!=null)gps.push([16,asc((decl()==null?'M':'T')+'\0')],[17,rat([[Math.round(b*100),100]])]);
  const ifd=(es,off)=>{const head=2+es.length*12+4,data=[];const o=[es.length>>8,es.length&255];for(const[t,[ty,n,v]]of es){o.push(t>>8,t&255,0,ty,...u32(n));if(v.length<=4)o.push(...v,...Array(4-v.length).fill(0));else{o.push(...u32(off+head+data.length));data.push(...v);if(data.length%2)data.push(0)}}return[...o,0,0,0,0,...data]};
  const mk=o=>ifd([[0x132,asc(ds)],[0x8825,[4,1,u32(o)]]],8),i0=mk(8+mk(0).length),t=[0x4d,0x4d,0,42,0,0,0,8,...i0,...ifd(gps,8+i0.length)],body=[0x45,0x78,0x69,0x66,0,0,...t],L=body.length+2;
  const src=new Uint8Array(await blob.arrayBuffer());return new Blob([src.slice(0,2),new Uint8Array([0xff,0xe1,L>>8,L&255,...body]),src.slice(2)],{type:'image/jpeg'});
}
async function addPhoto(src,b,approx,live){
  const im=src instanceof Blob?await createImageBitmap(src):src,W=im.videoWidth||im.width,H=im.videoHeight||im.height,k=Math.min(1,4096/Math.max(W,H));
  const c=document.createElement('canvas');c.width=W*k;c.height=H*k;const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);
  if(live&&!hereNow()&&!cfix?.no&&cw!=null){toast('Photo taken. Finding location…');for(let i=0;i<16&&!hereNow()&&!cfix?.no;i++)await new Promise(r=>setTimeout(r,500))}
  const g=live?hereNow():null,now=Date.now();
  if($('stamp').value){const u=Math.max(c.width,c.height)/62,l=[[P.client,P.name,P.ptype].filter((v,i,a)=>v&&a.indexOf(v)===i).join(' · '),[g?`GPS ${g.lat.toFixed(6)}, ${g.lon.toFixed(6)} (± ${g.acc} m)`:'',b!=null?`${approx?'Approx. ':''}${Math.round(b)}° ${ZN[zone(b)]}`:''].filter(Boolean).join(' · '),live?P.address:'',[fmtD(now),$('cat').value,$('tag').value].filter(Boolean).join(' · ')].filter(Boolean);
    const H=u*(1.2+l.length*1.55);x.fillStyle='rgba(10,34,26,.78)';x.fillRect(0,c.height-H,c.width,H);x.fillStyle='#f6efdc';l.forEach((t,i)=>{x.font=`${i?400:600} ${u*(i?1:1.2)}px Archivo,sans-serif`;while(x.measureText(t).width>c.width-2*u&&t.length>8)t=t.slice(0,-2).trimEnd()+(t.endsWith('…')?'':'…');x.fillText(t,u,c.height-H+u*(1.65+i*1.55))})}
  let blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));blob=await exif(blob,g,b,now);
  if(g&&P.lat==null&&g.acc<=20){Object.assign(P,{lat:g.lat,lon:g.lon,acc:g.acc,alt:g.alt});reFront();save();drawGps();setTimeout(()=>toast('Photo saved. Its GPS is now the project position too.'),600)}
  await put('photos',{id:uid(),pid:P.id,at:Date.now(),cat:$('cat').value,tag:$('tag').value,cap:'',b,approx,g,blob});
}
const wrap=async f=>{try{await f();await loadPhotos();toast('Photo saved to '+P.name)}catch{toast('Photo could not be saved.')}};
let busy=false;
$('shoot').onclick=()=>{if(busy)return;if(!stream)return camStart();if(rec)return rec.stop();if(vmode){busy=true;return record().finally(()=>busy=false)}
  wrap(async()=>{const b=bearingNow();busy=true;try{let s=$('vid');try{if(window.ImageCapture)s=await new ImageCapture(track).takePhoto()}catch{}await addPhoto(s,b,false,true)}finally{busy=false}})};
$('cproj').onchange=async e=>{if(rec){e.target.value=P.id;return toast('Stop recording first.')}const p=projects.find(p=>p.id===e.target.value);if(p){await open(p);toast('Now saving to '+p.name)}};
let natB=null;$('native').onclick=()=>{natB=bearingNow();camGps();camStop()};
$('native').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)wrap(()=>addPhoto(f,natB,true,true))};
$('gal').onchange=e=>{const l=[...e.target.files];e.target.value='';if(l.length)wrap(async()=>{for(const f of l)await addPhoto(f,null,false,false)})};
const urls=new Map,url=p=>{if(!urls.has(p.id))urls.set(p.id,URL.createObjectURL(p.blob));return urls.get(p.id)};
const thumb=p=>p.video?url({id:p.id+'t',blob:p.poster}):url(p),cnt={};
async function loadPhotos(){photos=(await photosOf(P.id)).filter(p=>p.cat!=='__plan');cnt[P.id]={n:photos.length,t:photos[0]};$('pch').textContent=`Project photos (${photos.length})`;drawSteps();$('shots').innerHTML=photos.map((p,i)=>`<button data-i="${i}" aria-label="Open photo ${i+1}"><img src="${thumb(p)}" alt=""><span>${p.video?'Video: ':''}${esc(p.cap||p.tag||p.cat)}${p.b!=null?' '+Math.round(p.b)+'°':''}</span></button>`).join('')||'<p class="note" style="grid-column:1/-1">No photos yet.</p>'}
$('shots').onclick=e=>{const b=e.target.closest('button');if(b)openPhoto(photos[b.dataset.i])};
async function openPhoto(p){
  if(p.video){$('dlg').innerHTML=`<div><video controls playsinline src="${url(p)}" style="width:100%;max-height:58vh;background:#000"></video><p class="note">${fmtD(p.at)}${p.b!=null?', started looking '+Math.round(p.b)+'°':''}</p><label>Caption<input id="cp" value="${esc(p.cap)}"></label><div class="row"><button id="dl">Share or download</button><button id="rm">Delete video</button><button class="main" id="ok">Save and close</button></div></div>`;$('dl').onclick=()=>give(p.blob,`${safe(P.name)}_${p.id}.${p.blob.type.includes('mp4')?'mp4':'webm'}`);$('rm').onclick=async()=>{if($('rm').textContent!=='Tap again to delete'){$('rm').textContent='Tap again to delete';return}await del('photos',p.id);$('dlg').close();loadPhotos()};$('ok').onclick=async()=>{p.cap=$('cp').value.trim();await put('photos',p);$('dlg').close();loadPhotos()};$('dlg').showModal();return}
  $('dlg').innerHTML=`<div><canvas id="pv"></canvas><p class="note">Drag on the photo to draw an arrow. ${fmtD(p.at)}${p.g?`<br><a style="color:var(--gold)" href="${esc(mapHref(p.g.lat,p.g.lon,pinName(P)))}">${p.g.lat.toFixed(6)}, ${p.g.lon.toFixed(6)}</a> (± ${p.g.acc} m)`:''}</p><label>Arrow label<input id="al" placeholder="North wall, crack, 12' 4&quot;"></label><label>Caption<input id="cp" value="${esc(p.cap)}"></label><div class="row"><button id="un">Undo arrow</button><button id="dl">Share or download</button><button id="rm">Delete photo</button><button class="main" id="ok">Save and close</button></div></div>`;
  const im=await createImageBitmap(p.blob),c=$('pv'),x=c.getContext('2d'),A=[];c.width=im.width;c.height=im.height;const u=Math.max(im.width,im.height)/110;
  const paint=l=>{x.drawImage(im,0,0);l.forEach(([a,b,d,e,t])=>{const g=Math.atan2(e-b,d-a);x.strokeStyle=x.fillStyle='#ff4a2b';x.lineWidth=u*.6;x.beginPath();x.moveTo(a,b);x.lineTo(d,e);x.stroke();x.beginPath();x.moveTo(d+Math.cos(g)*u,e+Math.sin(g)*u);for(const s of[2.7,-2.7])x.lineTo(d+Math.cos(g+s)*u*2.6,e+Math.sin(g+s)*u*2.6);x.fill();if(t){x.font=`600 ${u*2.6}px Archivo,sans-serif`;const w=x.measureText(t).width,tx=Math.min(Math.max(a-w/2,u),im.width-w-u),ty=Math.min(Math.max(b+(e<b?u*3:-u),u*3),im.height-u);x.fillStyle='#fff';x.fillRect(tx-u*.5,ty-u*2.4,w+u,u*3.2);x.fillStyle='#b32c12';x.fillText(t,tx,ty)}})};
  paint([]);$('dlg').showModal();
  const pt=e=>{const r=c.getBoundingClientRect(),s=Math.min(r.width/c.width,r.height/c.height);return[(e.clientX-r.left-(r.width-c.width*s)/2)/s,(e.clientY-r.top-(r.height-c.height*s)/2)/s]};let st=null;
  c.onpointerdown=e=>{st=pt(e);c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(st)paint([...A,[...st,...pt(e),$('al').value]])};c.onpointerup=e=>{if(!st)return;const q=pt(e);if(Math.hypot(q[0]-st[0],q[1]-st[1])>u*3)A.push([...st,...q,$('al').value]);st=null;paint(A)};
  const jpg=()=>new Promise(r=>c.toBlob(r,'image/jpeg',.9));
  $('un').onclick=()=>{A.pop();paint(A)};$('dl').onclick=async()=>give(A.length?await exif(await jpg(),p.g,p.b,p.at):p.blob,`${safe(P.name)}_${p.id}.jpg`);
  $('rm').onclick=async()=>{if($('rm').textContent!=='Tap again to delete'){$('rm').textContent='Tap again to delete';return}await del('photos',p.id);$('dlg').close();loadPhotos()};
  $('ok').onclick=async()=>{p.cap=$('cp').value.trim();if(A.length){p.blob=await exif(await jpg(),p.g,p.b,p.at);urls.delete(p.id)}await put('photos',p);$('dlg').close();loadPhotos()};
}
const safe=s=>s.replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'project';
async function give(blob,name){if(window.top!==window)return toast('Saving files works in the installed app, not in this preview.');const f=new File([blob],name,{type:blob.type});try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}

/* ---------- plan ---------- */
let layer='zones',mode=null,first=null,pim=null;
async function loadPlan(){pim=null;const q=(await photosOf(P.id)).find(p=>p.cat==='__plan');if(q){const b=await createImageBitmap(q.blob);const data=await new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result);f.readAsDataURL(q.blob)});pim={w:b.width,h:b.height,src:data}}drawPlan()}
const dims=()=>{if(pim)return[1000,1000*pim.h/pim.w];const w=ft(P.w)||30,d=ft(P.d)||40,side=P.frontSide%180!==0,[a,b]=side?[d,w]:[w,d];return a>b?[1000,Math.max(450,1000*b/a)]:[Math.max(450,1000*a/b),1000]};
const rectPx=()=>{const[W,H]=dims(),r=P.rect;return[r[0]*W,r[1]*H,r[2]*W,r[3]*H]};
const polyPx=()=>{const[W,H]=dims();if(P.poly?.length>2)return P.poly.map(p=>[p[0]*W,p[1]*H]);const[a,b,c,d]=rectPx();return[[a,b],[c,b],[c,d],[a,d]]};
const ctr=()=>{const q=polyPx();let A=0,x=0,y=0;q.forEach((p,i)=>{const n=q[(i+1)%q.length],k=p[0]*n[1]-n[0]*p[1];A+=k;x+=(p[0]+n[0])*k;y+=(p[1]+n[1])*k});return[x/(3*A),y/(3*A)]};
const inside=(x,y,q)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][1]>y)!==(q[j][1]>y)&&x<(q[j][0]-q[i][0])*(y-q[i][1])/(q[j][1]-q[i][1])+q[i][0])c=!c;return c};
function rayAt(b,k=1){const[cx,cy]=ctr(),q=polyPx(),a=(b-P.up)*R,dx=Math.sin(a),dy=-Math.cos(a);let t=0;q.forEach((p,i)=>{const n=q[(i+1)%q.length],ex=n[0]-p[0],ey=n[1]-p[1],D=dx*ey-dy*ex;if(Math.abs(D)<1e-9)return;const s=((p[0]-cx)*ey-(p[1]-cy)*ex)/D,u=((p[0]-cx)*dy-(p[1]-cy)*dx)/D;if(s>0&&u>=-1e-6&&u<=1+1e-6)t=Math.max(t,s)});return[cx+dx*t*k,cy+dy*t*k]}
function zoneShares(){const q=polyPx(),[cx,cy]=ctr(),[a,b,c,d]=rectPx(),n=Object.fromEntries(Z16.map(z=>[z,0]));let T=0;for(let i=0;i<120;i++)for(let j=0;j<120;j++){const x=a+(i+.5)*(c-a)/120,y=b+(j+.5)*(d-b)/120;if(!inside(x,y,q))continue;T++;n[zone(Math.atan2(x-cx,cy-y)/R+P.up)]++}return{n:Z16.map(z=>[z,n[z]/T]),fill:T/14400}}
function cellAt(u,v){ // u,v in 0..1 within outer walls, plan up; returns deity
  const k=Math.round(norm(P.up)/90)%4;let r=Math.min(8,Math.max(0,Math.floor(v*9))),c=Math.min(8,Math.max(0,Math.floor(u*9)));
  let x=c-4,y=4-r;for(let i=0;i<k;i++)[x,y]=[y,-x];return deity(4-y,x+4)}
const roomXY=q=>{if(q.b==null)return[q.x,q.y];const[W,H]=dims(),p=rayAt(q.b,q.t==='Main entrance'?1:.75);return[p[0]/W,p[1]/H]};
function assess(q0){const[rx,ry]=roomXY(q0),q={...q0,x:rx,y:ry};
  if(q0.b==null&&!P.upSet)return{b:0,z:'',d:'',where:'Direction not known yet',v:'none',txt:'Save the building direction first',un:true};
  const[x0,y0,x1,y1]=rectPx(),[W,H]=dims(),x=q.x*W,y=q.y*H,u=(x-x0)/(x1-x0),v=(y-y0)/(y1-y0),[cx,cy]=ctr(),b=norm(Math.atan2(x-cx,cy-y)/R+P.up);
  const[dn,di]=cellAt(u,v);
  if(q.t==='Main entrance'){
    let i;if(P.dm==='angle'||q0.b!=null)i=pada(b);else{const s=[[v,[u,0]],[1-v,[u,1]],[u,[0,v]],[1-u,[1,v]]].sort((a,b)=>a[0]-b[0])[0][1];i=cellAt(...s)[1]}
    return{b,z:zone(b),d:D32[i],where:`${code(i)} ${D32[i]}`,v:entV(i),txt:ENTT[entV(i)]}}
  const z=u>1/3&&u<2/3&&v>1/3&&v<2/3?'C':zone(b),g=ROOMS[q.t];
  const r=!g?'none':g.best.includes(z)?'best':g.ok.includes(z)?'ok':g.avoid.includes(z)?'avoid':'none';
  return{b,z,d:dn,where:ZN[z]+(z==='C'?' (Brahmasthan)':''),v:r,txt:V[r][0]}}
let focus=null,noFocus=false,pts=[];
const cells=f=>{const o=[];for(let r=0;r<9;r++)for(let c=0;c<9;c++){const d=cellAt((c+.5)/9,(r+.5)/9);if(f(d,r,c))o.push([r,c,d])}return o};
const outer=(r,c)=>!r||!c||r===8||c===8;
function focusSvg(){
  const[x0,y0,x1,y1]=rectPx(),cw=(x1-x0)/9,ch=(y1-y0)/9,[cx,cy]=ctr();
  const cell=(r,c,k,o=.6)=>`<rect x="${x0+c*cw}" y="${y0+r*ch}" width="${cw}" height="${ch}" fill="${k}" fill-opacity="${o}"/>`;
  const wedge=(a,b,k,o=.5)=>{let p=`${cx},${cy}`;for(let d=a;d<=b+.01;d+=(b-a)/12)p+=' '+rayAt(d).join();return`<polygon points="${p}" fill="${k}" fill-opacity="${o}"/>`};
  const mid=(k,o=.5)=>`<rect x="${x0+3*cw}" y="${y0+3*ch}" width="${3*cw}" height="${3*ch}" fill="${k}" fill-opacity="${o}"/>`;
  const{k,v}=focus;let s='';
  if(k==='rm'){const g=ROOMS[v];Z16.forEach((z,i)=>{for(const c of['best','ok','avoid'])if(g[c].includes(z))s+=wedge(i*22.5-11.25,i*22.5+11.25,FC[c],.42)});if(g.avoid.includes('C'))s+=mid(FC.avoid);else if(g.ok.includes('C'))s+=mid(FC.ok)}
  if(k==='dir')s=v==='C'?mid('#2e9a5b'):wedge(Z16.indexOf(v)*22.5-11.25,Z16.indexOf(v)*22.5+11.25,'#2e9a5b');
  if(k==='dev')s=cells(d=>d[0]===v).map(a=>cell(a[0],a[1],'#2e9a5b',.75)).join('');
  if(k==='ent'){const on=i=>v==='all'||+v===i;if(P.dm==='angle')for(let i=0;i<32;i++)on(i)&&(s+=wedge(45+i*11.25,56.25+i*11.25,FC[entV(i)]));else s=cells((d,r,c)=>outer(r,c)&&on(d[1])).map(([r,c,d])=>cell(r,c,FC[entV(d[1])],.7)+(layer!=='mandala'?`<text x="${x0+(c+.5)*cw}" y="${y0+(r+.5)*ch+8}" font-size="25" font-weight="600" text-anchor="middle" fill="#14291f">${code(d[1])}</text>`:'')).join('')}
  return s;
}
const fi=x=>{let n=Math.round(x*12);return`${Math.floor(n/12)}' ${n%12}"`};
const chip=(v,t)=>`<span style="display:inline-block;width:13px;height:13px;border-radius:3px;background:${FC[v]};margin-right:6px"></span>${t}`;
function info(){
  const e=$('info');e.hidden=!focus;if(!focus)return;const{k,v}=focus;let h='';
  if(k==='rm'){const g=ROOMS[v];h=`<h3>${esc(v)}</h3><p>${chip('best','Preferred: '+list(g,'best'))}</p><p>${chip('ok','Acceptable: '+list(g,'ok'))}</p><p>${chip('avoid','Usually avoided: '+list(g,'avoid'))}</p>`}
  if(k==='dir'){const o=rel(v);h=`<h3>${ZN[v]}${LORD[v]?', '+LORD[v]:v==='C'?', Brahmasthan':''}</h3>`+['best','ok','avoid'].map(c=>o[c].length?`<p>${chip(c,V[c][0]+' for: '+o[c].join(', ').toLowerCase())}</p>`:'').join('')}
  if(k==='dev'){const n=cells(d=>d[0]===v).length,i=D32.indexOf(v);h=`<h3>${esc(v)}</h3><p>${n} of 81 squares${i>=0?`, ${WALL[i>>3]} side, entrance ${code(i)}`:v==='Brahma'?', the open centre':', inner ring'}.</p>`+(i>=0?`<p>${chip(entV(i),'As an entrance: '+EFFECT[i].toLowerCase()+'. '+ENTT[entV(i)]+'.')}</p>`:'')}
  if(k==='ent'&&v==='all')h=`<h3>All 32 entrances</h3>`+[0,1,2,3].map(w=>`<p><b style="font-weight:600">${WALL[w][0].toUpperCase()+WALL[w].slice(1)}:</b> ${D32.map((n,i)=>i).filter(i=>i>>3===w&&['best','ok'].includes(entV(i))).map(i=>`${code(i)} ${D32[i]}${entV(i)==='ok'?' (practice only)':''}`).join(', ')}</p>`).join('')+`<p class="note">${chip('best','Favoured')} &nbsp; ${chip('ok','Practice only')} &nbsp; ${chip('avoid','Not favoured')}</p>`;
  else if(k==='ent'){const i=+v,n=i%8,w=i>>3,L=ft(P.wl);h=`<h3>${code(i)} ${D32[i]}</h3><p>${chip(entV(i),ENTT[entV(i)]+'.')}</p><p>Traditional effect: ${EFFECT[i].toLowerCase()}.</p><p>${P.dm==='angle'?`From ${(45+i*11.25)%360}° to ${(56.25+i*11.25)%360}°, measured from the centre.`:`Ninth number ${n+1} of the ${WALL[w]} wall, counted from the ${CORNER[w]} corner.${L?` On a ${fi(L)} wall, keep the door between <b>${fi(L*n/9)}</b> and <b>${fi(L*(n+1)/9)}</b> from that corner.`:' Enter the wall length below to get the distance.'}`}</p><button id="pent">Place the entrance here</button>`}
  e.innerHTML=h;
  if($('pent'))$('pent').onclick=()=>{const i=+v,[W,H]=dims(),[x0,y0,x1,y1]=rectPx();let p;if(P.dm==='angle')p=rayAt(45+i*11.25+5.625);else{const[r,c]=cells((d,r,c)=>outer(r,c)&&d[1]===i)[0],a=((1+(i>>3)-Math.round(norm(P.up)/90))%4+4)%4;p=[x0+(c+.5)*(x1-x0)/9,y0+(r+.5)*(y1-y0)/9];if(a===0)p[1]=y0;if(a===1)p[0]=x1;if(a===2)p[1]=y1;if(a===3)p[0]=x0}P.rooms=P.rooms.filter(q=>q.t!=='Main entrance');P.rooms.push({t:'Main entrance',x:p[0]/W,y:p[1]/H});save();drawPlan();toast('Entrance placed at '+code(i)+' '+D32[i])};
}
const SEL={ent:'fent',rm:'frm',dir:'fdir',dev:'fdev'};
const setFocus=(k,v)=>{focus=v?{k,v}:null;for(const j in SEL)if(j!==k)$(SEL[j]).value='';if(v&&k==='dev'){layer='mandala';$('layers').value=layer}if(v&&(k==='rm'||k==='dir')&&layer==='mandala'){layer='zones';$('layers').value=layer}drawPlan();if(v)$('stage').scrollIntoView({block:'start',behavior:'smooth'})};
for(const k in SEL)$(SEL[k]).onchange=e=>setFocus(k,e.target.value);
const cap=w=>w[0].toUpperCase()+w.slice(1);
$('fent').innerHTML=opt('','Choose')+opt('all','Show all 32')+grp('Favoured',[...TEXT].map(i=>opt(i,`${code(i)} ${D32[i]}`)).join(''))+grp('Favoured in practice only',PRACT.map(i=>opt(i,`${code(i)} ${D32[i]}`)).join(''))+[0,1,2,3].map(w=>grp(`Other ${WALL[w]} entrances`,D32.map((n,i)=>i).filter(i=>i>>3===w&&['avoid','none'].includes(entV(i))).map(i=>opt(i,`${code(i)} ${D32[i]}`)).join(''))).join('');
$('frm').innerHTML=opt('','Choose')+RN.filter(r=>ROOMS[r]).map(r=>opt(r,r)).join('');
$('fdir').innerHTML=opt('','Choose')+[...Z16,'C'].map(z=>opt(z,z==='C'?'Centre, Brahmasthan':`${z}, ${ZN[z]}`)).join('');
$('fdev').innerHTML=opt('','Choose')+grp('Centre and inner ring',INNER.map(n=>opt(n,n)).join(''))+[0,1,2,3].map(w=>grp(cap(WALL[w])+' side',D32.slice(w*8,w*8+8).map(n=>opt(n,n)).join(''))).join('');
$('tag').innerHTML=opt('','Not set')+grp('Rooms',RN.filter(r=>r!=='Other').map(r=>opt(r,r)).join(''))+grp('Directions',Z16.map(z=>opt(ZN[z],ZN[z])).join(''))+grp('Entrances',D32.map((n,i)=>opt(`${code(i)} ${n}`,`${code(i)} ${n}`)).join(''));
$('dm').onchange=e=>{P.dm=e.target.value;save();drawPlan()};$('wl').oninput=e=>{P.wl=e.target.value;save();info()};
function planSvg(){
  const[W,H]=dims(),[x0,y0,x1,y1]=rectPx(),[cx,cy]=ctr(),w=x1-x0,h=y1-y0,F=26;
  let s=pim?`<image href="${pim.src}" width="${W}" height="${H}"/>`:`<rect width="${W}" height="${H}" fill="#f6efdc"/>`;
  if(focus&&!noFocus)s+=focusSvg();
  s+=P.poly?.length>2?`<polygon points="${polyPx().map(p=>p.join()).join(' ')}" fill="none" stroke="#0f2e24" stroke-width="6"/><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="#0f2e24" stroke-dasharray="14 10" stroke-width="2"/>`:`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="#0f2e24" stroke-width="6"/>`;
  const ray=rayAt;
  const line=(b,c,o)=>{const[p,q]=ray(b);return`<path d="M${cx} ${cy}L${p} ${q}" stroke="${c}" stroke-width="${o}"/>`};
  const txt=(p,t,f,c='#14291f')=>`<text x="${p[0]}" y="${p[1]+f*.35}" text-anchor="middle" font-size="${f}" fill="${c}" stroke="#fffbee" stroke-width="${f/5}" paint-order="stroke" font-family="Archivo,sans-serif" font-weight="600">${t}</text>`;
  if(layer==='zones'){Z16.forEach((z,i)=>s+=line(i*22.5+11.25,'#8a6a24',2.5));s+=`<rect x="${x0+w/3}" y="${y0+h/3}" width="${w/3}" height="${h/3}" fill="#d3ac5833" stroke="#8a6a24" stroke-width="2.5"/>`;if(!focus||noFocus||focus.k!=='ent')Z16.forEach((z,i)=>s+=txt(ray(i*22.5,.86),z,z.length<3?34:F,z==='N'?'#c8432b':'#14291f'));s+=txt([cx,y0+h/3+24],'Brahmasthan',22)}
  if(layer==='s32')for(let i=0;i<32;i++){s+=line(45+i*11.25,'#8a6a24',2);if(!focus||noFocus||focus.k!=='ent'||P.dm==='angle')s+=txt(ray(45+i*11.25+5.625,i%2?.9:.74),code(i),23)}
  if(layer==='mandala'){const cw=w/9,ch=h/9,M=[];for(let r=0;r<9;r++)for(let c=0;c<9;c++){const d=cellAt((c+.5)/9,(r+.5)/9);(M[r]??=[])[c]=d}
    const col=n=>n==='Brahma'?'#d3ac58':['Aryaman','Vivasvan','Mitra','Prithvidhara'].includes(n)?'#8fb79c':D32.includes(n)?'#fff':'#e3b9a4';const seen={};
    for(let r=0;r<9;r++)for(let c=0;c<9;c++){const n=M[r][c][0],x=x0+c*cw,y=y0+r*ch;s+=`<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${col(n)}" fill-opacity=".5"/>`;if(!r||M[r-1][c][0]!==n)s+=`<path d="M${x} ${y}h${cw}" stroke="#0f2e24" stroke-width="2"/>`;if(!c||M[r][c-1][0]!==n)s+=`<path d="M${x} ${y}v${ch}" stroke="#0f2e24" stroke-width="2"/>`;(seen[n]??=[]).push([x+cw/2,y+ch/2])}
    for(const n in seen){const q=seen[n],p=[q.reduce((a,b)=>a+b[0],0)/q.length,q.reduce((a,b)=>a+b[1],0)/q.length],nm=n.replace(' (inner)','');const across=new Set(q.map(a=>a[0])).size,down=new Set(q.map(a=>a[1])).size,L=(k,l)=>Math.min(24,k*.94/(l*.56));
      if(n==='Brahma')s+=txt(p,nm,40);else if(down>across&&L(ch*down,nm.length)>L(cw,nm.length)+3)s+=`<g transform="rotate(-90 ${p[0]} ${p[1]})">${txt(p,nm,L(ch*down,nm.length))}</g>`;
      else{const f=L(cw*across,nm.length);if(f>=17)s+=txt(p,nm,f);else{const k=Math.ceil(nm.length/2),g=L(cw*across,k+1);s+=txt([p[0],p[1]-g*.5],nm.slice(0,k)+'-',g)+txt([p[0],p[1]+g*.5],nm.slice(k),g)}}}}
  P.rooms.forEach((q0,i)=>{const[rx,ry]=roomXY(q0),q={x:rx,y:ry},a=assess(q0),c={best:'#1f7a45',ok:'#6b6a2a',avoid:'#c8432b',none:'#44515a'}[a.v];s+=`<circle cx="${q.x*W}" cy="${q.y*H}" r="22" fill="${c}" stroke="#fff" stroke-width="4"/><text x="${q.x*W}" y="${q.y*H+9}" text-anchor="middle" font-size="25" font-weight="600" fill="#fff">${i+1}</text>`});
  const a=-P.up;s+=`<g transform="translate(${W-46},46)"><circle r="40" fill="#fffbee" stroke="#0f2e24" stroke-width="2"/><g transform="rotate(${a})"><path d="M0-34L9 4H-9Z" fill="#c8432b"/><path d="M0 26L9 4H-9Z" fill="#14291f"/></g><text transform="rotate(${a}) translate(0,2) rotate(${-a})" dy="6" text-anchor="middle" font-size="18" font-weight="600" fill="#fff" stroke="#14291f" stroke-width="3" paint-order="stroke">N</text></g>`;
  if(mode==='poly'&&pts.length)s+=`<polyline points="${pts.map(p=>[p[0]*W,p[1]*H].join()).join(' ')}" fill="none" stroke="#c8432b" stroke-width="5"/>`+pts.map(p=>`<circle cx="${p[0]*W}" cy="${p[1]*H}" r="10" fill="#c8432b"/>`).join('');
  if(first)s+=`<circle cx="${first[0]*W}" cy="${first[1]*H}" r="10" fill="#c8432b"/>`;
  return[s,W,H];
}
const posT=a=>esc(a.where)+(a.z==='C'||a.un?'':', '+Math.round(a.b)%360+'°');
const roomRows=()=>P.rooms.map((q,i)=>({i,q,a:assess(q)}));
function drawPlan(){
  const[s,W,H]=planSvg();$('stage').setAttribute('viewBox',`0 0 ${W} ${H}`);$('stage').innerHTML=s;
  $('layers').value=layer;info();
  const zs=zoneShares(),mx=Math.max(...zs.n.map(a=>a[1])),ar=!pim&&!P.poly&&ft(P.w)&&ft(P.d);$('bars').innerHTML=zs.n.map(([z,v])=>`<div><span>${z}</span><i style="width:${v/mx*100}%"></i><b>${(v*100).toFixed(1)}%</b></div>`).join('')+`<p class="note" style="padding-top:6px">Share of the ${P.poly?'outline':'rectangle'} in each 22.5° zone. Zones facing a corner or the long side are naturally larger.${P.poly?` The outline fills ${(zs.fill*100).toFixed(0)}% of its enclosing rectangle, so ${(100-zs.fill*100).toFixed(0)}% is cut away.`:''}</p>`;
  const off=Math.abs(diff(P.up,Math.round(P.up/90)*90));
  $('hint').textContent=mode==='room'?`Tap the centre of the ${$('room').value.toLowerCase()}.`:mode==='poly'?`Tap each outer corner in order, then Finish outline. ${pts.length} marked.`:mode==='rect'?(first?'Now tap the opposite outer corner.':'Tap one outer corner of the building.'):!P.upSet?'Set which way the top of the plan points before reading any zones. It is assumed to be north for now.':off>22.5?`The walls are turned ${off.toFixed(0)}° from the compass points. The Mandala follows the walls, so its corners do not face the true corners. Check with your chosen text.`:layer==='s32'?'Divisions are measured by angle from the centre. A main entrance is judged by its ninth of the wall instead, so on a long plot the two can differ.':layer==='mandala'?'Tap any square to read its Devata and direction.':pim?'':'No plan uploaded. Showing a plain rectangle in the plot proportions.';
  $('roomlist').innerHTML=roomRows().map(({i,q,a})=>`<div class="item"><div><b>${i+1}. ${esc(q.t)}</b><br><span class="note">${posT(a)}. </span><span class="${V[a.v][1]||'note'}">${a.txt}</span></div><button data-x="${i}">Remove</button></div>`).join('');
}
$('room').innerHTML=RN.map(r=>opt(r,r==='Other'?'Other, type a name':r)).join('');
$('layers').onchange=e=>{layer=e.target.value;drawPlan()};
let custom='';
$('place').onclick=async()=>{custom='';if($('room').value==='Other'){custom=await ask('Name this space','Name');if(!custom)return}mode='room';first=null;drawPlan();$('stage').scrollIntoView({block:'center'})};$('setp').onclick=()=>{mode='poly';pts=[];first=null;$('pdone').hidden=false;drawPlan();$('stage').scrollIntoView({block:'center'})};
$('pdone').onclick=()=>{if(pts.length<3)return toast('Mark at least three corners.');const X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]);P.poly=pts;P.rect=[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)];pts=[];mode=null;$('pdone').hidden=true;save();drawPlan()};
$('setr').onclick=()=>{mode='rect';first=null;$('pdone').hidden=true;drawPlan();$('stage').scrollIntoView({block:'center'})};
$('stage').onclick=e=>{const m=$('stage').getScreenCTM().inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m),[W,H]=dims(),x=p.x/W,y=p.y/H;if(x<0||y<0||x>1||y>1)return;
  if(!mode){const r=P.rect,u=(x-r[0])/(r[2]-r[0]),v=(y-r[1])/(r[3]-r[1]);if(u<0||v<0||u>1||v>1)return;const[n,i]=cellAt(u,v),cc=ctr(),b=norm(Math.atan2(x*W-cc[0],cc[1]-y*H)/R+P.up);$('hint').textContent=`This square: ${n}${i>=0?' ('+code(i)+')':''}. Direction from centre: ${Math.round(b)%360}°, ${ZN[zone(b)]}.`;return}
  if(mode==='room'){P.rooms.push({t:custom||$('room').value,x,y});mode=null}
  else if(mode==='poly'){pts.push([x,y]);drawPlan();return}
  else if(!first)first=[x,y];else{const r=[Math.min(first[0],x),Math.min(first[1],y),Math.max(first[0],x),Math.max(first[1],y)];first=null;if(r[2]-r[0]<.1||r[3]-r[1]<.1)toast('Those corners are too close. Try again.');else{P.rect=r;P.poly=null;mode=null}}
  save();drawPlan()};
$('roomlist').onclick=e=>{if(e.target.dataset.x!=null){P.rooms.splice(e.target.dataset.x,1);save();drawPlan()}};
$('up').oninput=e=>{const n=parseFloat(e.target.value);P.upAuto=false;P.upSet=isFinite(n);P.up=P.upSet?norm(n):0;save();drawPlan()};
$('fs').onchange=e=>{P.frontSide=+e.target.value;autoUp();save();drawPlan()};
$('useb').onclick=()=>{if(!P.front)return toast('Record the direction on the Compass tab first.');P.upAuto=true;autoUp();save();drawPlan();toast(`Front faces ${P.front.tru.toFixed(1)}°, so the plan's top points to ${P.up.toFixed(1)}°.`)};
$('pimg').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const b=await createImageBitmap(f),k=Math.min(1,2400/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.88));await put('photos',{id:'plan-'+P.id,pid:P.id,at:Date.now(),cat:'__plan',cap:'',b:null,blob});P.rooms=[];P.poly=null;mode='rect';first=null;save();await loadPlan()}catch{toast('That file is not a readable image. Export the plan as JPG or PNG.')}};

/* ---------- projects ---------- */
function ask(title,lab,val='',im='text'){return new Promise(r=>{$('dlg').innerHTML=`<form><h2>${esc(title)}</h2><label>${esc(lab)}<input id="av" inputmode="${im}" value="${esc(val)}"></label><div class="row"><button type="button" id="no">Cancel</button><button class="main">Save</button></div></form>`;const d=$('dlg');let v=null;d.querySelector('form').onsubmit=e=>{e.preventDefault();v=$('av').value.trim();d.close()};$('no').onclick=()=>d.close();d.addEventListener('close',()=>r(v||null),{once:true});d.showModal()})}
const bind={address:'address',notes:'notes',pw:'w',pd:'d'};
for(const i in bind)$(i).oninput=e=>{P[bind[i]]=e.target.value;if(i==='pw'||i==='pd')drawArea();save()};
const FOLD='<svg viewBox="0 0 24 24"><path d="M4 6h6l2 2.500h8V19H4z"/></svg>';
function drawList(){$('pbk').hidden=$('pick').hidden=$('delp').hidden=!entered;$('pick').hidden=!entered;$('intro').hidden=$('justc').hidden=entered;$('ptitle').textContent=projects.length?'Saved on this phone':'Restore a backup';$('q').hidden=projects.length<5;const q=$('q').value.toLowerCase();$('cproj').innerHTML=projects.map(p=>opt(p.id,p.name||'Untitled')).join('');$('cproj').value=P.id;
  $('plist').innerHTML=projects.filter(p=>(p.name+p.client+p.address).toLowerCase().includes(q)).sort((a,b)=>b.updated-a.updated).map(p=>{const c=cnt[p.id]||{n:0};return`<div class="pc">${c.t?`<img class="th" src="${thumb(c.t)}" alt="">`:`<div class="th">${FOLD}</div>`}<div><b>${esc(p.name||'Untitled')}</b><br><span class="note">${(x=>x?esc(x)+'<br>':'')([p.client===p.name?'':p.client,p.ptype].filter(Boolean).join(' · '))}${p.front?`Faces ${Math.round(p.front.tru)%360}° ${zone(p.front.tru)}`:'Direction not saved'} · ${c.n} photo${c.n===1?'':'s'}<br>${fmtD(p.updated)}</span></div><div class="row">${p===P?'<button disabled>Open now</button>':`<button data-id="${p.id}">Open project</button>`}<button data-r="${p.id}">Report</button>${p.lat!=null?`<a class="btn" href="${esc(mapHref(p.lat,p.lon,pinName(p)))}">Map</a>`:''}</div></div>`}).join('')||(projects.length?'<p class="note">No project matches.</p>':'')}
function fill(){
  for(const i in bind)$(i).value=P[bind[i]]||'';$('pick').firstChild.textContent=P.name||'Untitled';$('up').value=P.upSet?P.up.toFixed(1):'';$('fs').value=P.frontSide;$('dm').value=P.dm||'wall';$('wl').value=P.wl||'';
  $('hist').innerHTML=P.surveys.length?P.surveys.map(s=>`<div class="item"><div>${fmtD(s.at)}<br><span class="note">${s.tru.toFixed(1)}° ${s.decl==null?'magnetic':'true'}, ${ZN[zone(s.tru)]}, ${s.n} reading${s.n>1?'s':''}, within ${s.spread.toFixed(1)}°${s.manual?', by hand':''}</span></div></div>`).join(''):'<p class="note">Facings you save on the Compass tab are listed here.</p>';
  drawSteps();
  drawList();drawArea();drawCorners();drawGps();draw();
}
async function open(p){if(P)await flush();P=p;entered=projects.includes(p);gpsMsg='';try{entered?sessionStorage.vastuOpen=p.id:sessionStorage.removeItem('vastuOpen')}catch{}fix=null;reads=[];mode=first=null;pts=[];$('pdone').hidden=true;drawReads();fill();await loadPhotos();drawList();await loadPlan()}
const leave=async back=>{await open(blank(''));$('saved').open=false;go('projects',back)};
const create=async n=>{const p=blank(n);projects.push(p);await put('projects',p);await open(p)};
const TY=['Residence','Apartment','Shop','Commercial','Office','Interior','Renovation','Healthcare','School','Godown','Plot','Other'];
function projForm(p){const d=$('dlg'),blankName=p&&/^Site \d+$/.test(p.name);d.innerHTML=`<form><h2>${p?'Project details':'New project'}</h2><label>Client name<input id="nc" value="${esc(p?.client)}"></label><label>Project name<input id="av" value="${blankName?'':esc(p?.name)}" placeholder="Leave empty to use the client name"></label><label>Project type<select id="nt">${opt('','Choose')+TY.map(t=>opt(t,t)).join('')}</select></label><div class="row"><button type="button" id="no">Cancel</button><button class="main">Save</button></div></form>`;
  $('nt').value=p?.ptype||'';$('no').onclick=()=>d.close();d.querySelector('form').onsubmit=async e=>{e.preventDefault();const c=$('nc').value.trim(),n=$('av').value.trim()||c||p?.name,t=$('nt').value;if(!n)return toast('Enter the client name.');d.close();if(!p)await create(n);P.name=n;P.client=c;P.ptype=t;await flush();fill();go('home')};d.showModal()}
$('newp').onclick=$('newp2').onclick=()=>projForm(null);
$('kml').onclick=()=>{const l=projects.filter(p=>p.lat!=null);if(!l.length)return toast('No project has a GPS position yet.');
  const x=`<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Project sites</name>${l.map(p=>`<Placemark><name>${esc(pinName(p))}</name><description>${esc([p.name,p.front?'Faces '+ZN[zone(p.front.tru)]:'',p.address].filter(Boolean).join(', '))}</description><Point><coordinates>${p.lon},${p.lat},0</coordinates></Point></Placemark>`).join('')}</Document></kml>`;give(new Blob([x],{type:'application/vnd.google-earth.kml+xml'}),'Project sites.kml');const m=projects.length-l.length;if(m)toast(`${m} project${m>1?'s have':' has'} no GPS position, so left out.`)};
$('plist').onclick=async e=>{const d=e.target.dataset,p=projects.find(p=>p.id===(d.id||d.r));if(!p)return;if(p!==P)await open(p);if(d.r)report();else{go('home');toast('Opened '+p.name)}};
$('q').oninput=drawList;$('pick').onclick=()=>{go('projects');$('saved').open=true};
$('justc').onclick=()=>document.querySelector('nav [data-t=compass]').click();
$('delp').onclick=async()=>{const v=await ask(`Delete ${P.name}?`,'This removes its photos and records from this phone for good. Type DELETE to confirm');if(v!=='DELETE')return;clearTimeout(saveT);for(const p of await photosOf(P.id))await del('photos',p.id);await del('projects',P.id);projects=projects.filter(p=>p!==P);P=null;await leave();toast('Project deleted')};
const toData=b=>new Promise(r=>{const f=new FileReader;f.onload=()=>r(f.result);f.readAsDataURL(b)});
$('bak').onclick=async()=>{await flush();toast('Preparing backup…');const ph=[];for(const p of await all('photos'))if(!p.video)ph.push({...p,blob:await toData(p.blob)});give(new Blob([JSON.stringify({app:'vastu-compass',v:1,at:Date.now(),projects,photos:ph})],{type:'application/json'}),`Vastu Compass backup ${new Date().toLocaleDateString('en-CA')}.json`)};
$('res').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const j=JSON.parse(await f.text());if(j.app!=='vastu-compass')throw 0;let n=0;
  for(const p of j.projects){const id=String(p.id).replace(/[^a-z0-9]/gi,''),o=projects.find(x=>x.id===id);if(o&&o.updated>=p.updated)continue;const m={...blank(''),...p,id};await put('projects',m);if(o)projects[projects.indexOf(o)]=m;else projects.push(m);n++}
  for(const p of j.photos){const[h,d]=p.blob.split(','),b=Uint8Array.from(atob(d),c=>c.charCodeAt(0));await put('photos',{...p,blob:new Blob([b],{type:h.slice(5).split(';')[0]})})}
  const cur=projects.find(p=>p.id===P.id);P=null;if(cur)await open(cur);else await leave();toast(`Restored ${n} project${n===1?'':'s'}. Newer records on this phone were kept.`)}catch{toast('That is not a Vastu Compass backup file.')}};

/* ---------- report ---------- */
async function report(force){
  const miss=[!P.front&&['dir','Building direction'],!P.rooms.length&&['rooms','Rooms']].filter(Boolean);
  if(miss.length&&force!==true){const d=$('dlg');d.innerHTML=`<div><h2>Report is not complete</h2><p>Still to do: ${miss.map(m=>m[1].toLowerCase()).join(' and ')}.</p><div class="row"><button id="any">Open anyway</button><button class="main" id="fix">Do it now</button></div></div>`;d.showModal();$('any').onclick=()=>{d.close();report(true)};$('fix').onclick=()=>{d.close();step(miss[0][0])};return}
  toast('Preparing the report…');
  const f=P.front,rows=l=>{const r=l.filter(r=>r[1]);return r.length?'<table>'+r.map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')+'</table>':''},w=ft(P.w),d=ft(P.d),keep=layer,fig=l=>{layer=l;const[s,W,H]=planSvg();return`<figure style="margin:0"><svg viewBox="0 0 ${W} ${H}">${s}</svg></figure>`};
  const rr=roomRows(),known=P.upSet||P.rooms.some(q=>q.b!=null);noFocus=true;const z=known?fig('zones'):'',m=known&&P.upSet?fig('mandala'):'';noFocus=false;layer=keep;
  const small=[];for(const p of photos){try{const b=await createImageBitmap(p.video?p.poster:p.blob),k=Math.min(1,1100/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close();small.push(c.toDataURL('image/jpeg',.72))}catch{small.push('')}}
  $('report').innerHTML=`<div class="bar"><button id="rc">Close</button><button class="main" id="pr">Print or save as PDF</button></div><article>
  <div class="lh"><div><b>RevRoom.Studio</b><br>House plans, interiors and 3D visualization</div><div>revroomstudio.online<br>revroom.studio@gmail.com</div></div>
  <div><h2>Vastu report</h2><p>${esc([P.client||P.name,P.ptype].filter(Boolean).join(', '))}</p><p>${fmtD(Date.now())}</p></div>
  ${f?`<div style="background:#0f2e24;color:#f6efdc;padding:14px 18px;-webkit-print-color-adjust:exact;print-color-adjust:exact"><p style="font:400 26px/1.2 Playfair,serif">The building faces ${ZN[zone(f.tru)]}, ${Math.round(f.tru)%360}°</p></div>`:''}
  ${rr.length?`<h3>Rooms</h3><table><thead><tr><th>Room</th><th>Position</th><th>Vastu view</th></tr></thead><tbody>${rr.map(({i,q,a})=>`<tr><td>${i+1}. ${esc(q.t)}</td><td>${posT(a)}</td><td>${a.txt}</td></tr>`).join('')}</tbody></table>`:''}
  ${z?`<h3>Directions</h3>${P.upSet?'':'<p>North is at the top.</p>'}${z}`:''}
  ${(x=>x?`<h3>Site</h3>${x}`:'')(rows([['Project',P.client&&P.name!==P.client?esc(P.name):''],['Address',esc(P.address)],['Location',P.lat!=null?`${P.lat.toFixed(6)}, ${P.lon.toFixed(6)} (± ${Math.round(P.acc)} m)`:''],['Plot',w&&d?`${esc(P.w)} × ${esc(P.d)}<br>${areaText(w*d)}`:''],['Notes',esc(P.notes).replace(/\n/g,'<br>')],['Compass',f?`${f.n} reading${f.n>1?'s, within '+f.spread.toFixed(1)+'° of their average':''}${f.manual?', entered by hand':''}`:'']]))}${P.corners.length>2?cornerSvg('#14291f'):''}
  ${photos.length?`<h3>Photos</h3><div class="ph">${photos.map((p,i)=>`<figure style="margin:0"><img src="${small[i]}" alt="">${p.video?'Video. ':''}${esc([p.tag||p.cat,p.cap].filter(Boolean).join(': '))}${p.b!=null?`, looking ${ZN[zone(p.b)]}`:''}${p.g?`<br>${p.g.lat.toFixed(6)}, ${p.g.lon.toFixed(6)}`:''}</figure>`).join('')}</div>`:''}
  ${m?`<h3>Vastu Purusha Mandala</h3>${m}`:''}
  <p style="font-size:13.5px;color:#56635b">Directions are from a phone compass. Confirm by total station before setting out. Vastu views follow common traditional practice, which differs between texts, and do not replace structural, fire, ventilation or building-rule requirements.</p></article>`;
  $('report').hidden=false;$('report').scrollTop=0;document.body.style.overflow='hidden';history.pushState({t:tab,r:1},'');
  $('rc').onclick=()=>history.back();
  $('pr').onclick=()=>{const t=document.title;document.title=safe(P.client||P.name)+' Vastu report';print();document.title=t};
}
const shutReport=()=>{$('report').hidden=true;$('report').innerHTML='';document.body.style.overflow=''};

/* ---------- shell ---------- */
let tab='home';
function setC(m){cmode=m;$('guide').hidden=m==='free';$('ringl').hidden=$('cfree').hidden=m!=='free';$('cdir').hidden=m!=='dir';$('crooms').hidden=$('rsl').hidden=m!=='rooms';
  $('compass').classList.toggle('tight',m!=='free');$('gt').textContent=m==='dir'?'Building direction':'Rooms';$('gp').textContent=m==='dir'?'Stand at the front door and look out. Hold the phone flat, then tap Save.':'Stand in the centre of the house. Choose a room, point the phone at it, then tap Save.';
  let v='rooms';try{v=localStorage.vastuRing||v}catch{}ring=m==='free'?v:'rooms';drawRing();$('find').value=m==='rooms'?'r:'+$('rsel').value:'';$('find').onchange();if(m==='rooms')drawRooms()}
const step=m=>{go('compass');setC(m);if(!S.on||S.src==='manual')startSensor()};
const drawRooms=()=>{$('rlist').innerHTML=roomRows().map(({i,q,a})=>`<div class="item"><div><b style="font-weight:500">${esc(q.t)}</b><br><span class="note">${esc(q.t==='Main entrance'?ZN[a.z]+', '+a.where:a.where)}. </span><span class="${V[a.v][1]||'note'}">${a.txt}</span></div><button data-x="${i}">Remove</button></div>`).join('')};
$('rsel').innerHTML=RN.filter(r=>r!=='Other').map(r=>opt(r,r)).join('');
$('rsel').onchange=()=>{$('find').value='r:'+$('rsel').value;if($('rsel').value!=='Main entrance'&&ring!=='rooms')ring='rooms',drawRing();$('find').onchange()};
$('rlist').onclick=e=>{if(e.target.dataset.x!=null){P.rooms.splice(e.target.dataset.x,1);save();drawRooms();drawSteps()}};
function addRoom(b){const x=$('rsel').value;P.rooms=P.rooms.filter(r=>r.t!==x);P.rooms.push({t:x,b,x:0,y:0});save();drawRooms();drawSteps();toast(`${x} saved in ${ZN[zone(b)]}.`);const o=[...$('rsel').options].map(o=>o.value),n=o.find(r=>!P.rooms.some(q=>q.t===r));if(n){$('rsel').value=n;$('rsel').onchange()}}
const steady=()=>{if(S.src==='none'){startSensor();toast('Starting the compass. Try again in a moment.');return false}if(S.src==='manual')return true;if(S.tilt>=35){toast('Hold the phone flat, then tap again.');return false}if(jitter()>8){toast('Hold the phone still for two seconds, then tap again.');return false}return true};
const nowDir=()=>S.src==='live'?circ(S.hist.map(h=>h[1])):S.mag;
$('rsave').onclick=()=>{if(steady())addRoom(trueH(nowDir()))};
$('rhand').onclick=async()=>{const v=await askDir('Where is the '+$('rsel').value.toLowerCase()+'?');const n=parseFloat(v);if(v!=null&&isFinite(n)&&n>=0&&n<=360)addRoom(norm(n))};
$('rdone').onclick=()=>go('home');
let gpsMsg='';
function quietGps(){ // saves the site position in the background
  const p=P;if(p.lat!=null||!navigator.geolocation)return;let best=null,done=false;gpsMsg='Finding location…';drawSteps();
  const end=()=>{if(done)return;done=true;navigator.geolocation.clearWatch(w);gpsMsg='';if(best&&p.lat==null){Object.assign(p,best);if(p===P){reFront();save();drawGps()}else put('projects',p)}else if(!best&&!gpsMsg)gpsMsg='Location not found';drawSteps()};
  const w=navigator.geolocation.watchPosition(g=>{const c=g.coords;if(!best||c.accuracy<best.acc)best={lat:c.latitude,lon:c.longitude,acc:c.accuracy,alt:c.altitude};if(best.acc<=6)end()},e=>{if(e.code===1){done=true;navigator.geolocation.clearWatch(w);gpsMsg='Location not allowed';drawSteps()}},{enableHighAccuracy:true,timeout:20000,maximumAge:0});setTimeout(end,18000)}
const named=()=>!!P.client||!/^Site \d+$/.test(P.name||'');
const ICON={ok:'<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>',go:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>'};
function drawSteps(){if(!P)return;$('hname').textContent=P.name||'Untitled';$('hsub').textContent=[P.client===P.name?'':P.client,P.ptype].filter(Boolean).join(' · ')||'Follow the steps from top to bottom.';
  const loc=P.lat!=null?'Location saved':gpsMsg,n=P.rooms.length,L=[
   ['proj','Project details',named(),named()?[P.client,P.ptype].filter(Boolean).join(', ')||P.name:'Client name and project type'],
   ['dir','Building direction',!!P.front,P.front?`Faces ${ZN[zone(P.front.tru)]}, ${Math.round(P.front.tru)%360}°${loc?' · '+loc:''}`:'Which way the front door looks'],
   ['rooms','Rooms',n>0,n?`${n} room${n>1?'s':''} saved`:'Where the kitchen, toilet and others are'],
   ['photos','Photos',photos.length>0,photos.length?`${photos.length} saved`:'Pictures with location and direction'],
   ['report','Report',false,'See it, print it or share as PDF']];
  const nx=L.findIndex(x=>!x[2]);$('steps').innerHTML=L.map((x,i)=>`<button class="st${x[2]?' done':i===nx?' next':''}" data-s="${x[0]}"><i>${x[2]?ICON.ok:i+1}</i><div><b>${x[1]}</b><span>${esc(x[3])}</span></div>${ICON.go}</button>`).join('')}
$('steps').onclick=e=>{const k=e.target.closest('button')?.dataset.s;if(k==='proj')projForm(P);if(k==='dir'||k==='rooms')step(k);if(k==='photos'){go('camera');if(!stream)camStart()}if(k==='report')report()};
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(!g)return;go(g.dataset.go);if(g.dataset.go==='projects')$('saved').open=true});
const TABS=[['home','Home','<path d="M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z"/>'],['compass','Compass','<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'],['camera','Camera','<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>']];
document.querySelector('nav').innerHTML=TABS.map(t=>`<button data-t="${t[0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${t[2]}</svg>${t[1]}</button>`).join('');
function go(t,back){
  if(t==='home'&&!entered)t='projects';
  if(t==='camera'&&!entered){toast('Choose or create a project first.');t='projects'}
  if(!back&&t!==tab){if(history.state?.t&&tab!=='home')history.replaceState({t},'');else history.pushState({t},'')}
  const mine=t==='compass'||t==='camera'?t:'home';if(tab==='camera'&&t!=='camera'){camStop();camGpsStop()}if(t==='camera'&&S.on)camGps();tab=t;for(const s of document.querySelectorAll('main section'))s.hidden=s.id!==t;for(const b of document.querySelectorAll('nav button'))b.dataset.t===mine?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');scrollTo(0,0);if(t==='plan')drawPlan();if(t==='projects')drawList();if(t==='camera')hud();if(t==='home')drawSteps();draw()}
addEventListener('popstate',e=>{if(!$('report').hidden){shutReport();return}if($('dlg').open)$('dlg').close();if(e.state?.t)go(e.state.t,true);else leave(true)});
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;go(t);if(t==='compass'){setC('free');if(!S.on)startSensor()}if(t==='camera'&&entered&&!stream)camStart()};
(async()=>{
  buildDial();drawRing();db=await openDb();
  try{projects=await all('projects')}catch{db=null;projects=[]}
  for(const p of await all('photos'))if(p.cat!=='__plan'){const c=cnt[p.pid]??={n:0,t:p};c.n++}
  let l=null;try{l=sessionStorage.vastuOpen}catch{} // only when the page reloads during a visit
  const p=projects.find(p=>p.id===l);
  if(p){await open(p);history.replaceState({t:'home'},'');go('home',true)}else{history.replaceState({},'');await leave(true)}
  if(!db)toast('This browser is not keeping records. Save a backup before you leave.');
  if(window.top===window&&'serviceWorker' in navigator&&location.protocol==='https:'){const had=!!navigator.serviceWorker.controller;let due=false;
    const swap=()=>{if(due&&!stream&&!rec&&!reads.length&&!$('dlg').open&&$('report').hidden)flush().finally(()=>location.reload())};
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had){due=true;swap();setInterval(swap,4000)}});
    navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{r.update();document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{});navigator.storage?.persist?.()}
})();
}
