/* The hero house. One set of shapes drawn twice: as a line drawing (left) and as the finished building at dusk (right). */
var Villa=(function(){
var G='#0E2A1F';
// type, x, y, w, h, finished colour
var B=[
['r',905,62,92,100,'#C9BFAE'],                                   // stair tower
['r',470,128,330,152,'#D9D0C0'],['r',800,140,240,140,'#A99F8E'], // first floor, balcony back wall
['r',470,292,300,168,'#BFB5A3'],['r',770,292,290,168,'#5A5348'], // ground floor, porch recess
['r',452,112,360,16,'#F4EFE4'],['r',452,112,16,178,'#F4EFE4'],['r',796,112,16,178,'#F4EFE4'], // white portal
['r',812,122,262,14,'#F4EFE4'],['r',440,278,640,16,'#F4EFE4'],   // roof and floor slabs
['r',893,52,116,12,'#F4EFE4'],
['w',505,150,170,104,3],['w',850,160,120,118,3],                 // upper windows
['w',500,322,176,104,4],['w',800,322,70,80,2],
['r',702,322,54,138,'#8A5A2B'],['r',742,388,5,22,'#F4EFE4'],      // door
['r',690,308,78,8,'#F4EFE4'],
['r',1034,294,20,166,'#F4EFE4'],['r',430,452,650,10,'#8C8474']];
var W=[];for(var i=0;i<9;i++)W.push(['r',694+i*11,132,5,144,'#9A6330']);for(i=0;i<6;i++)W.push(['r',914+i*14,72,5,40,'#9A6330']);
function rail(c){var s='<g stroke="'+c+'" stroke-width="2.4" fill="none"><path d="M812 236H1062V278"/>';for(var x=824;x<1062;x+=14)s+='<path d="M'+x+' 236V278" stroke-width="1.4"/>';return s+'</g>'}
function tree(x,y,k,line){var o='';var c=[[0,-92,44],[-34,-66,32],[34,-68,34],[-10,-126,30],[20,-112,28]];
 o+='<g transform="translate('+x+' '+y+') scale('+k+')">';
 o+=line?'<path d="M0 0V-70M0 -44L-22 -66M0 -52L22 -74" stroke="'+G+'" fill="none" stroke-width="2"/>':'<path d="M-4 0L-2 -80H3L5 0Z" fill="#2B2118"/>';
 c.forEach(function(q,i){o+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+q[2]+'" '+(line?'fill="none" stroke="'+G+'" stroke-width="1.1"':'fill="'+['#1E4A34','#173D2B','#2A5C40','#245239','#33694A'][i]+'"')+'/>'});
 return o+'</g>'}
function draw(line){var s='';
 function shape(b){if(b[0]==='r')return '<rect x="'+b[1]+'" y="'+b[2]+'" width="'+b[3]+'" height="'+b[4]+'" fill="'+(line?'#fff':b[5])+'"/>';
  var o='<rect x="'+b[1]+'" y="'+b[2]+'" width="'+b[3]+'" height="'+b[4]+'" fill="'+(line?'#fff':'url(#lit)')+'"/>',n=b[5];
  for(var i=1;i<n;i++)o+='<path d="M'+(b[1]+b[3]*i/n)+' '+b[2]+'v'+b[4]+'" fill="none"/>';return o}
 if(line)s+='<rect width="1440" height="520" fill="#fff"/>';
 else s+='<rect width="1440" height="520" fill="url(#sky)"/><path d="M700 400Q860 340 1010 382T1290 352T1440 372V470H700Z" fill="#1C4431"/><path d="M700 430Q900 390 1120 415T1440 402V470H700Z" fill="#153625"/>';
 s+=tree(1180,452,1.15,line)+tree(1345,456,1.6,line)+tree(272,452,1.25,line)+tree(110,456,1.05,line);
 s+='<g stroke="'+(line?G:'none')+'" stroke-width="1.7">';
 s+=B.slice(0,5).map(shape).join('');
 if(!line)s+='<rect x="770" y="292" width="290" height="168" fill="url(#porch)"/><rect x="800" y="140" width="240" height="26" fill="#0003"/><rect x="470" y="294" width="300" height="20" fill="#0003"/><rect x="470" y="128" width="326" height="16" fill="#0002"/>';
 s+=W.map(shape).join('')+B.slice(5).map(shape).join('');
 s+='</g>'+rail(line?G:'#1b1712');
 // boundary wall and ground
 s+='<g stroke="'+(line?G:'none')+'" stroke-width="1.5" fill="'+(line?'#fff':'#D9D0C0')+'"><rect x="-5" y="416" width="395" height="44"/><rect x="1118" y="416" width="330" height="44"/><rect x="384" y="402" width="16" height="58"/><rect x="1106" y="402" width="16" height="58"/></g>';
 s+=line?'<path d="M0 461H1440" stroke="'+G+'" stroke-width="4"/>':'<rect y="460" width="1440" height="60" fill="#0B2118"/><path d="M770 460H1060L1120 520H740Z" fill="#E9B95A" opacity=".28"/>';
 if(line){s+='<g stroke="#8A6400" stroke-width="1.4" fill="none"><path d="M418 112V460M410 112h16M410 286h16M410 460h16M470 492H770M470 484v16M770 484v16M690 484v16"/><path stroke-dasharray="14 5 3 5" d="M470 112V40M690 112V40"/><circle cx="470" cy="26" r="14"/><circle cx="690" cy="26" r="14"/></g><g fill="#8A6400" font-family="Archivo,Arial" font-weight="600" font-size="15" text-anchor="middle"><text x="470" y="31">A</text><text x="690" y="31">B</text><text transform="translate(408 199) rotate(-90)">10\'-6"</text><text transform="translate(408 373) rotate(-90)">10\'-6"</text><text x="580" y="510">13\'-0"</text></g>'}
 return s}
return function(){return '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17392B"/><stop offset=".55" stop-color="#5E7F63"/><stop offset=".88" stop-color="#F0B94A"/></linearGradient><linearGradient id="lit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9AE"/><stop offset="1" stop-color="#F2B441"/></linearGradient><linearGradient id="porch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2B441" stop-opacity=".75"/><stop offset="1" stop-color="#F2B441" stop-opacity=".1"/></linearGradient><clipPath id="cr"><path d="M760 0H1440V520H640Z"/></clipPath></defs>'+draw(true)+'<g clip-path="url(#cr)">'+draw(false)+'</g><path d="M760 0L640 520" stroke="#D4A017" stroke-width="5"/>'}})();
