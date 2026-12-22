/* One house, drawn from real dimensions. Base plan is 26 x 36 ft (936 sq ft); everything scales from it.
   Coordinates are feet: x left to right, y from the back wall (0) to the front (36). */
var House=(function(){
var INK='#0E2A1F';
// wall: x1,y1,x2,y2,external?,openings. opening: [type,from,to,side]  type w=window v=ventilator d=door o=opening
var WALLS=[
[0,0,26,0,1,[['w',3,8],['w',13,16],['w',20,24]]],
[0,0,0,36,1,[['w',4,9],['v',14.6,16.4],['v',19.6,21.4],['w',27,32]]],
[0,36,11,36,1,[['w',3,8]]],
[11,32,11,36,1,[]],
[11,32,26,32,1,[['d',12.4,15.9,-1],['w',18.5,24]]],
[26,0,26,32,1,[['w',3,7],['w',13,17],['w',23,29]]],
[11,0,11,13,0,[]],[11,23,11,32,0,[]],
[0,13,11,13,0,[['d',2,4.5,1],['d',7.6,10.4,-1]]],
[7,13,7,23,0,[['d',19.2,21.7,-1]]],
[0,18,7,18,0,[]],
[0,23,11,23,0,[['d',7.6,10.4,1]]],
[18,0,18,10,0,[]],
[18,10,26,10,0,[['o',19,22]]]];
var ROOMS=[['Bedroom',3.7,11.2,"11x13"],['Bedroom',3.7,25.2,"11x13"],['Toilet',3.2,16.9],['Toilet',2.9,22],['Kitchen',21,6.6],['Dining',14.6,15.2],['Living',16.7,25.6],['Verandah',20,34.4],['Stair',14.5,1.9]];
function ft(v){var t=Math.round(v*12),f=Math.floor(t/12),i=t%12;return f+"'"+(i?'-'+i+'"':'')}
function rnd(s){return function(){s=(s*16807)%2147483647;return s/2147483647-.5}}
function plan(o){o=o||{};var k=o.k||1,sk=o.sketch,r=rnd(7),s='',col=sk?'#3E4A57':INK;
 function L(x1,y1,x2,y2,w,c){
  if(!sk)return '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke-width="'+w+'"'+(c?' stroke="'+c+'"':'')+'/>';
  var out='',n=w>.3?3:1,h=x1!==x2&&y1===y2;
  for(var i=0;i<n;i++){var off=n>1?(i-1)*w*.42:0,a=r()*.5,b=r()*.5,e=.35;
   var X1=x1+(h?r()*e:off+r()*.16),Y1=y1+(h?off+r()*.16:r()*e),X2=x2+(h?r()*e:off+r()*.16),Y2=y2+(h?off+r()*.16:r()*e);
   out+='<path d="M'+X1.toFixed(2)+' '+Y1.toFixed(2)+'Q'+((X1+X2)/2+(h?0:a)).toFixed(2)+' '+((Y1+Y2)/2+(h?b:0)).toFixed(2)+' '+X2.toFixed(2)+' '+Y2.toFixed(2)+'" stroke-width=".14"/>'}
  return out}
 function R(x,y,w,h){return sk?L(x,y,x+w,y,.1)+L(x+w,y,x+w,y+h,.1)+L(x+w,y+h,x,y+h,.1)+L(x,y+h,x,y,.1):'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>'}
 function E(x,y,a,b){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+(b||a)+'"/>'}
 // furniture
 s+='<g fill="none" stroke-width=".09" stroke="'+(sk?col:'#6B7C73')+'">';
 [[4.3,3],[4.3,27.3]].forEach(function(b){s+=R(b[0],b[1],6.3,6)+R(b[0]+4.7,b[1]+.4,1.3,2.3)+R(b[0]+4.7,b[1]+3.3,1.3,2.3)+L(b[0]+3.9,b[1],b[0]+3.9,b[1]+6,.09)});
 s+=R(18.6,13.2,5,2.8);[19.1,20.5,21.9].forEach(function(x){s+=R(x,11.7,1.2,1.2)+R(x,16.3,1.2,1.2)});
 s+=R(22.9,22.6,2.5,6.2)+L(22.9,24.67,25.4,24.67,.09)+L(22.9,26.73,25.4,26.73,.09)+R(19.9,24.3,1.6,2.8)+R(11.35,23.2,1.1,4.4);
 s+=L(18.3,2.4,23.6,2.4,.09)+L(23.6,2.4,23.6,9.7,.09)+R(20.8,.8,2.2,1.2)+E(24.6,5,.42)+E(24.6,6.3,.42);
 s+=E(5.8,14.7,.6,.8)+E(1.3,20.3,.8,.6)+E(3.3,18.9,.7,.45)+E(.95,16.2,.45,.6);
 for(var y=3.6;y<10;y+=.85)s+=L(11.3,y,17.7,y,.07);
 s+=L(14.5,3.6,14.5,10,.16)+L(11.3,3.6,17.7,3.6,.07);
 s+=L(11,36,26,36,.1)+L(12,37,17,37,.09)+L(12,38,17,38,.09)+L(12,36,12,38,.09)+L(17,36,17,38,.09)+'</g>';
 // walls
 s+='<g fill="none" stroke="'+col+'">';
 WALLS.forEach(function(w){var h=w[1]===w[3],f=h?w[1]:w[0],a=h?w[0]:w[1],b=h?w[2]:w[3],t=w[4]?.83:.42,p=a-(w[4]?.41:0),e=b+(w[4]?.41:0);
  function S(u,v,q,wd){return h?L(u,f+q,v,f+q,wd):L(f+q,u,f+q,v,wd)}
  w[5].forEach(function(o){s+=S(p,o[1],0,t);p=o[2];
   if(o[0]==='w'||o[0]==='v')[-.4,0,.4].forEach(function(q){s+=S(o[1],o[2],q,.09)});
   if(o[0]==='d'){var l=o[2]-o[1],g=o[3];
    s+=h?L(o[1],f,o[1],f+g*l,.16)+'<path stroke-width=".07" d="M'+o[1]+' '+(f+g*l)+'A'+l+' '+l+' 0 0 '+(g>0?0:1)+' '+o[2]+' '+f+'"/>'
        :L(f,o[1],f+g*l,o[1],.16)+'<path stroke-width=".07" d="M'+(f+g*l)+' '+o[1]+'A'+l+' '+l+' 0 0 '+(g>0?1:0)+' '+f+' '+o[2]+'"/>'}
  });s+=S(p,e,0,t)});
 s+='</g>'+(sk?'':'<rect x="25.2" y="35.2" width=".9" height=".9" fill="'+INK+'"/>');
 var fs=(o.fs||1)/k;
 if(o.labels!==false)s+='<g fill="'+col+'" text-anchor="middle" font-size="'+fs+'" font-family="'+(sk?'Kalam,cursive':'Archivo,Arial,sans-serif')+'" font-weight="500" stroke="'+(sk?'#F7F3E6':'#fff')+'" stroke-width="'+fs*.28+'" paint-order="stroke">'+ROOMS.map(function(m){return '<text x="'+m[1]+'" y="'+m[2]+'">'+m[0]+'</text>'}).join('')+'</g>';
 return s}
function dims(k,fs){ // overall dimension lines, drawn in page feet
 var W=26*k,D=36*k,s='<g stroke="#7A5A08" stroke-width=".09" fill="none">';
 s+='<path d="M0 -2.4H'+W+'M0 -3.2v1.6M'+W+' -3.2v1.6M-2.4 0V'+D+'M-3.2 0h1.6M-3.2 '+D+'h1.6"/>';
 s+='</g><g fill="#7A5A08" font-family="Archivo,Arial,sans-serif" font-weight="600" font-size="'+fs+'" text-anchor="middle"><text x="'+W/2+'" y="-3">'+ft(W)+'</text><text transform="translate(-3 '+D/2+') rotate(-90)">'+ft(D)+'</text></g>';
 return s}
function front(){ // front elevation, same 26 ft width
 function r(x,y,w,h,f,e){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" '+(e||'')+'/>'}
 function win(x,y,w,h){return r(x,y,w,h,'#DCE7E1')+'<path d="M'+(x+w/2)+' '+y+'v'+h+'"/>'}
 return '<g stroke="'+INK+'" stroke-width=".14">'+r(11,-20.6,7,7.4,'#fff')+r(0,-15.4,26,3,'#fff')+r(-.8,-12.9,27.6,.5,INK)+
 r(0,-12.4,11,10.4,'#fff')+r(11,-12.4,15,10.4,'#E4EBE6')+win(3,-9,5,4.5)+r(2.4,-9.6,6.2,.4,INK)+
 r(12.4,-9,3.5,7,'#D4A017')+win(18.5,-9,5.5,4.5)+r(25.1,-12.4,.9,10.4,'#fff')+r(0,-2,26,2,'#C9D3CD')+
 r(12,-1.33,5,1.33,'#fff')+'<path d="M12 -.66h5M-5 0h36" /></g>'}
function section(){ // long section: verandah at left, stair at right
 var s='<g stroke="'+INK+'" stroke-width=".14" fill="'+INK+'">';
 s+='<rect x="0" y="-12.9" width="26.6" height=".5"/><rect x="0" y="-2.4" width="36" height=".4"/>';
 [[0,.8,0],[4,.8,1],[35.2,.8,0]].forEach(function(c){s+='<rect x="'+c[0]+'" y="-12.4" width="'+c[1]+'" height="'+(c[2]?3.4:10)+'"/>'});
 s+='<rect x="0" y="-15.4" width=".4" height="2.5"/><rect x="25.6" y="-20.6" width=".6" height="7.7"/><rect x="35.2" y="-20.6" width=".8" height="7.7"/><rect x="25" y="-21" width="11.6" height=".45"/>';
 [0,4,26,35.2].forEach(function(x){s+='<rect x="'+x+'" y="-2" width=".8" height="5"/><rect x="'+(x-1)+'" y="3" width="2.8" height=".7"/>'});
 s+='</g><g fill="none" stroke="'+INK+'" stroke-width=".14"><path d="M26 -2.4';
 for(var i=0;i<8;i++)s+='v-.62h.72';s+='h3.4"/><path d="M31.8 -7.4';for(i=0;i<8;i++)s+='v-.68h-.72';
 return s+'"/><path stroke-width=".1" d="M-5 0h5M36 0h5"/><path stroke="#7A5A08" stroke-width=".1" d="M20 -12.4V-2.4M19.4 -12.4h1.2M19.4 -2.4h1.2"/></g><text x="18.8" y="-6.8" text-anchor="end" font-size="1.9" fill="#7A5A08" font-weight="600" font-family="Archivo,Arial">10\'</text>'}
return {plan:plan,dims:dims,front:front,section:section,ft:ft}})();
