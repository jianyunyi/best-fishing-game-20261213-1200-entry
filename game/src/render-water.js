// Cross-section life, species portraits, the boat and its beautifully strained fishing line.
import { SPECIES, SURFACE, getGear } from './config.js';
import { lakePalette } from './render-sky.js';

const TAU=Math.PI*2;
const sturgeonMouth={x:-70,y:7};
function fishScale(f) {
  if(f.species.id==="sturgeon")return 2.38+f.size*.32;
  const base={minnow:.28,perch:.48,pike:.88,carp:.65,catfish:.75,trout:.62,eel:.8,sturgeon:1.2}[f.species?.id]||.6;
  return base+(f.size||0)*base*.52;
}
function path(c,points,fill,stroke) {c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
function ellipse(c,x,y,rx,ry,color) {c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
export function sonarStyle(behavior) {
  if(behavior==='predator')return {color:'#FF6A4D',period:2.6,dashed:false,spread:53};
  if(behavior==='shy')return {color:'#d5e8e8',period:1.65,dashed:true,spread:38};
  return {color:'#FFE14D',period:.42,dashed:false,spread:24};
}
function fishOutline(c,id) {
  c.beginPath();
  if(id==='eel') {
    c.moveTo(-82,-4);c.bezierCurveTo(-38,-11,-13,-3,9,2);c.bezierCurveTo(39,9,62,4,91,-5);c.bezierCurveTo(63,9,38,16,7,9);c.bezierCurveTo(-20,3,-48,-2,-82,4);c.quadraticCurveTo(-89,0,-82,-4);
  } else if(id==='carp') {
    c.moveTo(-69,-3);c.bezierCurveTo(-46,-30,6,-38,49,-17);c.lineTo(75,-31);c.lineTo(69,0);c.lineTo(79,27);c.lineTo(49,14);c.bezierCurveTo(10,32,-43,29,-68,10);c.quadraticCurveTo(-78,5,-69,-3);
  } else if(id==='pike') {
    c.moveTo(-120,-1);c.lineTo(-87,-5);c.bezierCurveTo(-44,-17,15,-16,58,-7);c.lineTo(68,-5);c.lineTo(95,-28);c.lineTo(84,0);c.lineTo(97,25);c.lineTo(61,9);c.bezierCurveTo(13,16,-48,16,-87,5);c.lineTo(-120,4);c.closePath();
  } else if(id==='sturgeon') {
    c.moveTo(-91,1);c.lineTo(-64,-12);c.bezierCurveTo(-28,-31,21,-26,53,-9);c.lineTo(91,-36);c.lineTo(75,-1);c.lineTo(86,23);c.lineTo(51,11);c.bezierCurveTo(17,27,-40,19,-64,10);c.closePath();
  } else if(id==='catfish') {
    c.moveTo(-77,-2);c.bezierCurveTo(-48,-22,7,-18,53,-7);c.lineTo(85,-22);c.lineTo(75,2);c.lineTo(86,25);c.lineTo(49,12);c.bezierCurveTo(4,22,-47,22,-75,8);c.closePath();
  } else if(id==='minnow') {
    c.moveTo(-73,0);c.lineTo(-57,-7);c.bezierCurveTo(-22,-13,25,-9,54,-2);c.lineTo(83,-25);c.lineTo(74,0);c.lineTo(84,24);c.lineTo(53,7);c.bezierCurveTo(18,12,-40,10,-62,5);c.closePath();
  } else if(id==='trout') {
    c.moveTo(-70,0);c.bezierCurveTo(-45,-17,5,-18,51,-7);c.lineTo(83,-26);c.lineTo(75,0);c.lineTo(85,24);c.lineTo(51,10);c.bezierCurveTo(7,20,-43,17,-68,6);c.closePath();
  } else {
    const round=id==='perch'?22:25;c.moveTo(-70,0);c.bezierCurveTo(-44,-round,13,-round-4,53,-9);c.lineTo(83,-26);c.lineTo(74,0);c.lineTo(84,25);c.lineTo(51,12);c.bezierCurveTo(4,round+5,-44,round,-70,7);c.closePath();
  }
}
export function drawFish(c,species,x,y,size=1,angle=0,opts={}) {
  const sp=typeof species==='string'?SPECIES.find(f=>f.id===species)||SPECIES[0]:species||SPECIES[0];
  const id=sp.id,flip=opts.facing===1?-1:1,body=opts.silhouette?(typeof opts.silhouette==='string'?opts.silhouette:'#0a0f1a'):opts.backlit?'#293b37':sp.color,accent=opts.silhouette?(typeof opts.silhouette==='string'?opts.silhouette:'#0a0f1a'):opts.backlit?'#42564d':sp.accent;
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size*flip,size);
  if(!opts.silhouette&&opts.glow!==false&&(id==='eel'||opts.trophy)) {c.shadowColor=id==='eel'?'#ffe6a2':'#ffe2a6';c.shadowBlur=id==='eel'?23:12;}
  // Fins remain translucent and separate, giving every fish a recognizable profile.
  c.lineWidth=1.3;
  if(id==='perch')path(c,[[-29,-17],[-19,-40],[-11,-27],[-2,-44],[7,-28],[18,-38],[29,-18]],accent);
  else if(id==='carp')path(c,[[-22,-26],[-6,-48],[28,-32],[40,-17]],accent);
  else if(id==='pike')path(c,[[25,-15],[42,-30],[51,-25],[55,-12]],accent);
  else if(id==='sturgeon')path(c,[[13,-18],[33,-43],[42,-18]],accent);
  else if(id==='catfish')path(c,[[-18,-17],[-6,-40],[11,-19]],accent);
  else if(id!=='eel')path(c,[[-18,-19],[-1,-36],[24,-22]],accent);
  if(id!=='eel') {path(c,[[-17,15],[-3,35],[8,14]],accent);path(c,[[26,12],[40,30],[46,9]],accent);}
  const g=c.createLinearGradient(0,-30,0,30);g.addColorStop(0,body);g.addColorStop(.55,body);g.addColorStop(1,accent);
  fishOutline(c,id);c.fillStyle=g;c.fill();c.shadowBlur=0;
  if(!opts.silhouette) {c.strokeStyle=opts.hero?'#456958':'#31575a66';c.lineWidth=opts.hero?1.9:1;fishOutline(c,id);c.stroke();}
  if(!opts.silhouette) {
    c.save();fishOutline(c,id);c.clip();
    c.globalAlpha=.27;c.fillStyle='#193f49';c.fillRect(-100,-40,210,29);c.globalAlpha=1;
    if(id==='perch') {c.fillStyle='#526c5b';for(let j=0;j<6;j++)path(c,[[-35+j*15,-35],[-27+j*15,-35],[-32+j*15,17],[-40+j*15,10]],'#526c5b');}
    if(id==='pike') {c.fillStyle='#e5e6ac';for(let j=0;j<18;j++)ellipse(c,-72+(j%9)*14,-7+Math.floor(j/9)*10,2.6,1.3,opts.backlit?'#a9b88c':'#dce3ad');}
    if(id==='trout') {c.globalAlpha=.7;c.strokeStyle='#e98d7c';c.lineWidth=7;c.beginPath();c.moveTo(-60,5);c.quadraticCurveTo(0,-2,54,5);c.stroke();c.globalAlpha=1;for(let j=0;j<24;j++){const xx=-44+(j*23)%102,yy=-18+(j*13)%33;ellipse(c,xx,yy,2.1,2.1,j%3?'#665c58':'#f2b36f');}}
    if(id==='carp') {c.strokeStyle='#f4e4bf55';c.lineWidth=1.4;for(let row=0;row<4;row++)for(let j=0;j<7;j++){c.beginPath();c.arc(-38+j*13+(row%2)*6,-21+row*13,8,-1.1,1.1);c.stroke();}}
    if(id==='minnow') {c.strokeStyle='#e4eab6';c.lineWidth=3;c.beginPath();c.moveTo(-59,0);c.quadraticCurveTo(0,-5,57,2);c.stroke();}
    if(id==='sturgeon') {for(let j=0;j<9;j++){const xx=-47+j*12;path(c,[[xx,-14],[xx+5,-22],[xx+10,-13]],'#d7d5bc');path(c,[[xx,4],[xx+5,-1],[xx+10,4],[xx+4,7]],'#bec5bd');}}
    if(id==='eel') {c.strokeStyle='#ffe7a8';c.lineWidth=2.3;c.beginPath();c.moveTo(-68,-5);c.bezierCurveTo(-15,-26,15,35,78,8);c.stroke();for(let j=0;j<12;j++)ellipse(c,-54+j*11,Math.sin(j*.7)*12,1.5,1.5,'#fff1b2');}
    c.restore();
    if(opts.hero) {c.strokeStyle='#fff2bc';c.lineWidth=1.6;c.beginPath();c.moveTo(-69,-12);c.bezierCurveTo(-17,-32,30,-24,55,-10);c.stroke();c.strokeStyle='#57785d';c.lineWidth=1.3;c.beginPath();c.moveTo(-64,11);c.bezierCurveTo(-20,27,24,23,53,12);c.stroke();}
    if(opts.backlit&&id==='pike') {c.strokeStyle='#FFD27A';c.lineWidth=2;c.lineCap='round';c.beginPath();c.moveTo(-117,-1);c.lineTo(-87,-5);c.bezierCurveTo(-44,-22,15,-20,58,-8);c.lineTo(68,-5);c.stroke();}
    c.strokeStyle='#264d5066';c.lineWidth=1.7;c.beginPath();c.moveTo(-40,-15);c.quadraticCurveTo(-27,0,-40,17);c.stroke();
    path(c,[[-28,6],[-4,2],[-10,17]],'#c5d1ad99');
    const eyeX=id==='pike'?-92:id==='sturgeon'?-59:id==='eel'?-69:-54;
    if(id==="sturgeon") {
      c.strokeStyle="#ffc967";c.lineWidth=1.2;fishOutline(c,id);c.stroke();
      c.shadowBlur=24;c.shadowColor="#ff9b16";
      ellipse(c,sturgeonMouth.x,sturgeonMouth.y,5,3,"#fff9aa");ellipse(c,eyeX,-5,6,6,"#ffaf21");c.shadowBlur=0;
      if(opts.backlit) {
        c.strokeStyle="#FFD08A";c.lineWidth=2/size;
        c.beginPath();c.moveTo(-91,1);c.lineTo(-64,-12);c.bezierCurveTo(-28,-31,21,-26,53,-9);c.lineTo(91,-36);
        c.moveTo(16,-22);c.lineTo(33,-43);c.lineTo(42,-18);c.stroke();
      }
    }
    ellipse(c,eyeX,-5,4.1,4.1,'#f5df9b');ellipse(c,eyeX-.8,-5,2.3,2.6,'#163e43');ellipse(c,eyeX-1.5,-6.4,.9,.9,'#fff9dc');
    if(opts.backlit)ellipse(c,eyeX-1.7,-6.7,1.45,1.45,'#ffffff');
    c.strokeStyle='#2e5051';c.lineWidth=1.2;c.beginPath();c.moveTo(id==='pike'?-120:-69,5);c.lineTo(id==='pike'?-88:-57,6);c.stroke();
    if(id==='catfish'||id==='carp'||id==='sturgeon') {c.strokeStyle=accent;c.lineWidth=1.4;c.beginPath();c.moveTo(-68,8);c.quadraticCurveTo(-82,16,-84,25);c.moveTo(-63,11);c.quadraticCurveTo(-66,24,-76,28);if(id==='catfish'){c.moveTo(-69,3);c.quadraticCurveTo(-92,-2,-97,8);}c.stroke();}
  }
  c.restore();
}
function reed(c,x,base,h,tilt,color) {
  c.strokeStyle=color;c.lineWidth=2.5;c.beginPath();c.moveTo(x,base);c.quadraticCurveTo(x-8,base-h*.65,x+tilt,base-h);c.stroke();
  c.fillStyle=color;c.beginPath();c.moveTo(x-2,base-h*.24);c.quadraticCurveTo(x-34,base-h*.58,x-25,base-h*.75);c.quadraticCurveTo(x-8,base-h*.53,x-2,base-h*.24);c.fill();
  c.beginPath();c.moveTo(x,base-h*.4);c.quadraticCurveTo(x+30,base-h*.78,x+36,base-h*.7);c.quadraticCurveTo(x+24,base-h*.45,x,base-h*.4);c.fill();
  c.strokeStyle='#a5aa77';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x+tilt,base-h+7);c.lineTo(x+tilt-2,base-h-14);c.stroke();
}
function cedar(c,offset) {
  c.save();c.translate(offset,0);c.lineCap='round';c.strokeStyle='#214b54';c.lineWidth=37;c.beginPath();c.moveTo(1026,690);c.bezierCurveTo(1039,605,1123,539,1229,485);c.stroke();c.strokeStyle='#526b65';c.lineWidth=22;c.beginPath();c.moveTo(1034,691);c.bezierCurveTo(1048,603,1127,546,1232,484);c.stroke();
  const branches=[[[1071,603],[986,551],[960,494]],[[1110,559],[1100,478],[1131,436]],[[1158,529],[1203,555],[1268,551]],[[1047,638],[1139,631],[1183,595]]];
  branches.forEach((b,i)=>{c.lineWidth=11-i;c.strokeStyle='#405f5f';c.beginPath();c.moveTo(...b[0]);c.quadraticCurveTo(...b[1],...b[2]);c.stroke();c.strokeStyle='#7b806855';c.lineWidth=2;c.stroke();});
  c.strokeStyle='#8a8c6b55';c.lineWidth=2;c.beginPath();c.moveTo(1046,667);c.quadraticCurveTo(1086,564,1207,497);c.stroke();c.restore();
}
function splash(c,x,y,large,t=0) {
  c.save();c.strokeStyle='#e7f4dc';c.lineWidth=2.6;c.globalAlpha=.9;
  for(let j=0;j<3;j++){c.beginPath();c.ellipse(x+(j-1)*5,y+5+j*3,45+large*33+j*19,5+j*2,0,0,TAU);c.stroke();c.globalAlpha-=.2;}
  c.globalAlpha=.85;
  const wide=large*1.95;
  c.fillStyle='#d3eddaaa';c.beginPath();c.moveTo(x-47*wide,y);
  c.bezierCurveTo(x-35*wide,y-5,x-31*wide,y-17*large,x-36*wide,y-28*large);
  c.bezierCurveTo(x-21*wide,y-21*large,x-25*wide,y-3,x-12*wide,y-5);
  c.bezierCurveTo(x-4*wide,y-9,x-11*wide,y-30*large,x-7*wide,y-39*large);
  c.bezierCurveTo(x+2*wide,y-27*large,x-1*wide,y-10,x+13*wide,y-8);
  c.bezierCurveTo(x+21*wide,y-9,x+20*wide,y-26*large,x+30*wide,y-32*large);
  c.bezierCurveTo(x+25*wide,y-11*large,x+34*wide,y-4,x+48*wide,y-13*wide);
  c.quadraticCurveTo(x+45*wide,y-3,x+37*wide,y+2);c.closePath();c.fill();
  c.strokeStyle='#fffdf0';c.globalAlpha=.96;c.lineWidth=3;c.beginPath();c.moveTo(x-128,y+2);c.quadraticCurveTo(x-73,y-12,x-20,y+1);c.quadraticCurveTo(x+42,y+12,x+127,y-1);c.stroke();
  for(let i=0;i<8;i++){const xx=x+Math.sin(i*2.4+t)*wide*(.52+i%3*.12),yy=y-14-(i*23%51)*large;ellipse(c,xx,yy,4+(i%3)*1.5,4+(i%3)*1.5,'#f5fff0');}
  c.restore();
}
function spray(ctx,center,time) {
  ctx.save();ctx.translate(center,SURFACE);ctx.lineCap="round";
  for(let index=0;index<16;index++) {
    const span=(index%2?1:-1)*(62+index*14),height=46+index*37%139;
    ctx.strokeStyle=index%3?"#bcfffbad":"#fffce7";ctx.lineWidth=2+index%4;
    ctx.beginPath();ctx.moveTo(span*.32,6);ctx.quadraticCurveTo(span*.73,-height*.73,span*.83,-height*.56);ctx.stroke();
    for(let drop=0;drop<7;drop++) {
      const age=(time*1.4+drop*.145+index*.36)%1;
      ellipse(ctx,span*(.32+age),5-height*4*age*(1-age),1+drop%3,2+drop%4,"#effff5de");
    }
  }
  ctx.restore();
}

function castRipples(ctx,state) {
  const target=state.cast.toX,flight=state.cast.flight;
  ctx.save();ctx.lineWidth=4;ctx.lineCap="round";ctx.strokeStyle="#fffbea";ctx.setLineDash([2,11]);
  ctx.shadowColor="#ffb237";ctx.shadowBlur=9;
  ctx.beginPath();ctx.moveTo(state.lure.x,state.lure.y);
  for(let step=flight;step<=1.01;step+=.01)ctx.lineTo(state.cast.fromX+(target-state.cast.fromX)*step,SURFACE-80*(1-step)-160*Math.sin(step*Math.PI));
  ctx.stroke();ctx.setLineDash([]);
  ctx.shadowBlur=36;ctx.strokeStyle="#ffedb0";ctx.lineWidth=3;
  ellipse(ctx,state.lure.x,state.lure.y,21,21,"#ffb23766");
  ellipse(ctx,state.lure.x,state.lure.y,14,14,"#fff8c5");ellipse(ctx,state.lure.x,state.lure.y,10,10,"#ff5b20");
  ctx.shadowBlur=0;
  for(let index=0;index<3;index++) {
    ctx.beginPath();ctx.ellipse(target,317,28+index*32,6+index*6,0,0,TAU);ctx.stroke();
    const side=index===1?1:-1;
    drawFish(ctx,index?"carp":"perch",target+side*(234-flight*146+index*27),373+index*40,.9,side*.25,{facing:-side,silhouette:"#082b3cd9"});
  }
  ctx.restore();
}

function lanternWake(ctx,time) {
  ctx.save();ctx.shadowColor="#ffc13f";ctx.shadowBlur=15;
  for(let index=0;index<73;index++) {
    const left=(index*149)%825,top=100+(index*73)%312+Math.sin(time+index)*6;
    ellipse(ctx,left,top,2,2,index%3?"#ffdf79":"#fffdd4");
  }
  ctx.translate(245,464);ctx.shadowBlur=32;ctx.lineCap="round";
  for(const [width,color] of [[42,"#ffb63533"],[26,"#fff0a3"],[19,"#349c98"],[5,"#fffcc4"]]) {
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(0,0);
    ctx.bezierCurveTo(145,-210,295,154,480,-42);ctx.stroke();
  }
  ellipse(ctx,0,0,23,17,"#ffe793");ellipse(ctx,-6,-3,5,5,"#153a49");
  path(ctx,[[470,-40],[519,-82],[508,-48],[524,-33]],"#ffec99");ctx.restore();
}

function legendaryLine(ctx,tip,fish,fight) {
  const size=fishScale(fish),angle=fish.angle||0;
  const offsetX=sturgeonMouth.x*size*(fish.facing===1?-1:1),offsetY=sturgeonMouth.y*size;
  const mouthX=fish.x+offsetX*Math.cos(angle)-offsetY*Math.sin(angle);
  const mouthY=fish.y+offsetX*Math.sin(angle)+offsetY*Math.cos(angle);
  const sag=10+(1-fight.tension)*55;
  ctx.save();ctx.lineCap="round";ctx.lineWidth=3;ctx.strokeStyle="#FFF6E0";
  ctx.shadowColor="#FFB347";ctx.shadowBlur=10;
  ctx.beginPath();ctx.moveTo(tip.x,tip.y);
  ctx.quadraticCurveTo((tip.x+mouthX)/2,(tip.y+mouthY)/2+sag,mouthX,mouthY);ctx.stroke();
  if(fight.tension>=.74)for(let index=0;index<9;index++) {
    const age=(fight.elapsed*1.7+index*.37)%1,along=1-age*.4;
    const sparkX=tip.x+(mouthX-tip.x)*along;
    const sparkY=tip.y+(mouthY-tip.y)*along+2*sag*along*(1-along);
    ellipse(ctx,sparkX,sparkY+Math.sin(index*5+age*3)*(4+age*11),2,2,"#FF7A1A");
  }
  ctx.restore();
}

function boatAndLine(c,s) {
  const bx=s.boatX||310,rock=s.phase==='landed'?Math.sin((s.landingAge||0)*17)*6*Math.max(0,1-(s.landingAge||0)/.8):0,by=300+Math.sin((s.elapsed||0)*1.3)*1.2,t=s.fight?.tension||0;
  const gear=getGear(s),rodColor=['#d4b77b','#e1cc93','#b9cbc7'][gear.rod.tier||0];
  const isFight=s.phase==='fight',lit=s.time>1090||s.inventory?.lantern;
  const rodRoot={x:bx+28,y:by-49},rodTip={x:bx+145-(isFight?t*18:0),y:by-131+(isFight?t*31:0)};
  const legend=isFight&&s.fight.legendary;
  const zoom=legend?1.53:s.phase==="cast"?1.47:s.phase==="summary"?1.45:1.13;
  if(legend){rodRoot.x-=10;rodRoot.y-=10;rodTip.y=by-78;}
  else if(zoom>1.4)rodTip.y+=28;
  c.save();c.translate(bx,by);c.scale(zoom,zoom);c.rotate(rock*Math.PI/180);c.translate(-bx,-by);
  ellipse(c,bx,by+16,115,10,'#133e4b48');
  // A sampled cubic keeps the bend smooth and tapers the flexible tip to a fine point.
  const p1={x:bx+74,y:by-145},p2={x:rodTip.x-70,y:rodTip.y-49};
  if(legend){p1.x=bx+18;p1.y=by-154;p2.x=bx+109;p2.y=by-144;}
  else if(zoom>1.4){p1.y+=25;p2.y+=28;}
  const curve=(u)=>{const v=1-u;return{x:v*v*v*rodRoot.x+3*v*v*u*p1.x+3*v*u*u*p2.x+u*u*u*rodTip.x,y:v*v*v*rodRoot.y+3*v*v*u*p1.y+3*v*u*u*p2.y+u*u*u*rodTip.y};};
  c.lineCap='round';
  for(let i=0;i<20;i++){const a=curve(i/20),b=curve((i+1)/20);c.strokeStyle=i<15?rodColor:'#a89872';c.lineWidth=6-(i/19)*4;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}
  const tipAngle=Math.atan2(rodTip.y-p2.y,rodTip.x-p2.x);
  c.strokeStyle=rodColor;c.lineWidth=2;c.beginPath();c.moveTo(rodTip.x-Math.cos(tipAngle)*18,rodTip.y-Math.sin(tipAngle)*18);c.lineTo(rodTip.x+Math.cos(tipAngle)*5,rodTip.y+Math.sin(tipAngle)*5);c.stroke();
  if(s.phase==='aim'&&s.cast?.charging) {
    const end=bx+(s.cast.toX-bx)/zoom,wind=s.weather==="breeze"?28:0;c.save();c.strokeStyle="#ffe4adbb";c.lineWidth=2;c.setLineDash([2,9]);c.lineCap="round";c.beginPath();c.moveTo(rodTip.x,rodTip.y);c.quadraticCurveTo((rodTip.x+end)/2+wind,by-230-s.cast.power*80,end,SURFACE);c.stroke();c.setLineDash([]);c.strokeStyle="#fff0ba88";c.beginPath();c.ellipse(end,SURFACE+3,18,4,0,0,TAU);c.stroke();c.restore();
  }
  if(!legend&&['cast','wait','bite','fight'].includes(s.phase)) {
    let end=s.lure||{x:700,y:350};
    if(isFight&&s.fish) {
      const f=s.fish,sz=fishScale(f),a=f.angle||0,flip=f.facing===1?-1:1,mx=(f.species.id==="pike"?-120:-70)*sz*flip,my=7*sz;
      end={x:f.x+mx*Math.cos(a)-my*Math.sin(a),y:f.y+mx*Math.sin(a)+my*Math.cos(a)};
    } else if(s.phase!=='cast')end={x:s.lure.x,y:SURFACE+(s.phase==='bite'?8:0)};
    c.save();c.translate(bx,by);c.scale(1/zoom,1/zoom);c.translate(-bx,-by);
    rodTip.x=bx+(rodTip.x-bx)*zoom;rodTip.y=by+(rodTip.y-by)*zoom;
    const slack=isFight?10+(1-t)*55:s.phase==="cast"?-36:38,taut=isFight&&t>=.55;
    const drawLine=()=>{c.beginPath();c.moveTo(rodTip.x,rodTip.y);if(taut)c.lineTo(end.x,end.y);else c.quadraticCurveTo((rodTip.x+end.x)/2,(rodTip.y+end.y)/2+slack,end.x,end.y);};
    c.strokeStyle=taut?'#FFF4D6':'#f1e4bd';c.lineWidth=taut?3:1.5;drawLine();c.stroke();
    if(taut){c.strokeStyle='#ffffff';c.lineWidth=1;drawLine();c.stroke();}
    if(!isFight&&s.phase!=='cast') {
      const x=s.lure.x,dip=s.phase==='bite'?8:Math.sin((s.elapsed||0)*2)*2;
      c.strokeStyle='#e8dec2aa';c.lineWidth=1;c.beginPath();c.moveTo(x,SURFACE+dip);c.lineTo(s.lure.x,s.lure.y);c.stroke();
      c.fillStyle='#eec58e';c.fillRect(x-3,SURFACE-10+dip,6,9);c.fillStyle='#c66d58';c.fillRect(x-3,SURFACE-2+dip,6,7);c.strokeStyle='#fff0c9';c.lineWidth=1;c.strokeRect(x-3,SURFACE-10+dip,6,15);
      ellipse(c,s.lure.x,s.lure.y,4.2,2.6,'#efd9a5');
      for(let j=0;j<3;j++){c.strokeStyle=`rgba(234,231,186,${s.phase==='bite'?.85-j*.18:.3-j*.07})`;c.beginPath();c.ellipse(x,SURFACE+7+dip,15+j*17,3+j*2,0,0,TAU);c.stroke();}
      if(s.phase==='bite') {c.strokeStyle='#ffdea2';c.lineWidth=2;c.beginPath();c.arc(x,SURFACE+dip,36,-Math.PI*.9,-Math.PI*.1);c.stroke();ellipse(c,x,SURFACE-59,23,27,'#FFE14D');c.font='bold 48px Georgia';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#332b25';c.strokeText('!',x,SURFACE-44);c.fillStyle='#FFE14D';c.fillText('!',x,SURFACE-44);}
    }
  }
  if(["cast","wait","bite","fight"].includes(s.phase))c.restore();
  // Leather satchel and visible oar make the little vessel feel lived in.
  path(c,[[bx-103,by-2],[bx+102,by-2],[bx+76,by+23],[bx-72,by+23]],'#725b47','#d7ad72');
  path(c,[[bx-103,by-2],[bx-72,by+14],[bx+75,by+14],[bx+102,by-2],[bx+82,by+30],[bx-69,by+30]],'#8c674b');
  c.strokeStyle='#c29161';c.lineWidth=2;c.beginPath();c.moveTo(bx-76,by+12);c.lineTo(bx+80,by+12);c.moveTo(bx-63,by+23);c.lineTo(bx+65,by+23);c.stroke();
  c.strokeStyle='#e8bf81';c.lineWidth=5;c.beginPath();c.moveTo(bx-101,by-3);c.quadraticCurveTo(bx,by+13,bx+102,by-3);c.stroke();
  c.strokeStyle='#b09060';c.lineWidth=5;c.beginPath();c.moveTo(bx-40,by-1);c.lineTo(bx-102,by+40);c.stroke();path(c,[[bx-111,by+36],[bx-126,by+52],[bx-116,by+61],[bx-94,by+42]],'#ae9365');
  // Boots, wool coat, red neckerchief and broad keeper's hat.
  c.save();
  if(legend){c.translate(bx,by-20);c.rotate(-.34);c.translate(-bx,20-by);}
  path(c,[[bx,by-67],[bx-24,by-61],[bx-52,by-70],[bx-39,by-56],[bx-50,by-53],[bx-22,by-50]],"#dd4c28");
  path(c,[[bx-5,by-30],[bx+23,by-29],[bx+30,by-5],[bx+49,by-3],[bx+48,by+3],[bx+18,by+3]],'#293e43');
  path(c,[[bx-13,by-67],[bx+12,by-67],[bx+25,by-28],[bx-13,by-27]],'#38565a');
  c.strokeStyle='#507271';c.lineWidth=12;c.beginPath();c.moveTo(bx+4,by-57);c.lineTo(bx+19,by-46);c.lineTo(bx+33,by-51);c.stroke();ellipse(c,bx+33,by-51,5,5,'#e9ba8a');
  ellipse(c,bx+2,by-79,11,13,'#e7bb90');path(c,[[bx-5,by-70],[bx+13,by-68],[bx+8,by-60],[bx-3,by-65]],'#c37b5a');
  ellipse(c,bx-1,by-91,24,5,'#493f36');path(c,[[bx-15,by-91],[bx-12,by-105],[bx+7,by-105],[bx+14,by-91]],'#7d7154');c.fillStyle='#d3ab6d';c.fillRect(bx-13,by-95,25,3);
  c.fillStyle='#a98859';c.fillRect(bx-49,by-15,26,18);c.strokeStyle='#dbc294';c.lineWidth=1;for(let i=0;i<6;i++){c.beginPath();c.moveTo(bx-49+i*5,by-15);c.lineTo(bx-49+i*5,by+3);c.stroke();}c.strokeRect(bx-49,by-15,26,18);
  c.restore();
  // Brass lamp is visible even in daylight; its halo becomes the dusk focal point.
  const lx=bx-72,ly=by-57;
  if(lit) {const radius=s.time>1090?117:70,glow=c.createRadialGradient(lx,ly,1,lx,ly,radius);glow.addColorStop(0,'#ffe29acc');glow.addColorStop(.24,'#fbc17866');glow.addColorStop(.65,'#fbc17826');glow.addColorStop(1,'#f3bf6b00');c.fillStyle=glow;c.fillRect(lx-radius,ly-radius,radius*2,radius*2);}
  c.strokeStyle='#765e45';c.lineWidth=2;c.beginPath();c.moveTo(lx-8,by-1);c.lineTo(lx-8,ly-26);c.quadraticCurveTo(lx+5,ly-34,lx+2,ly-14);c.stroke();
  path(c,[[lx-8,ly-10],[lx+8,ly-10],[lx+9,ly+11],[lx-9,ly+11]],lit?'#ffe6a0':'#ccbd88','#796347');
  path(c,[[lx-11,ly-10],[lx,ly-17],[lx+11,ly-10]],'#8d7650');c.fillStyle='#8d7650';c.fillRect(lx-11,ly+11,22,4);
  if(lit)ellipse(c,lx,ly+1,3,7,'#fff6bf');
  if(lit&&s.time>1090) {const reflected=c.createLinearGradient(lx,by+24,lx,by+130);reflected.addColorStop(0,'#ffdf9377');reflected.addColorStop(1,'#efb77000');c.fillStyle=reflected;c.beginPath();c.moveTo(lx-4,by+25);c.lineTo(lx+5,by+25);c.lineTo(lx+43,by+130);c.lineTo(lx-38,by+130);c.closePath();c.fill();}
  c.restore();
  if(legend)return {x:bx+(rodTip.x+5*Math.cos(tipAngle)-bx)*zoom,y:by+(rodTip.y+5*Math.sin(tipAngle)-by)*zoom};
}
export function renderWater(c,s) {
  const p=lakePalette(s.time),t=s.elapsed||0,par=(s.spot||0)*24;
  c.save();c.beginPath();c.rect(0,SURFACE,1280,720-SURFACE);c.clip();
  const water=c.createLinearGradient(0,SURFACE,0,720);water.addColorStop(0,p.water);water.addColorStop(.18,s.weather==="rain"?"#226077":"#20777d");water.addColorStop(.6,"#11465a");water.addColorStop(1,"#062338");c.fillStyle=water;c.fillRect(0,SURFACE,1280,410);
  // Broad submerged shafts pass behind the fish, not over their markings.
  for(let i=0;i<7;i++) {const x=530+i*104-par*.5,g=c.createLinearGradient(x,310,x-190,700);g.addColorStop(0,'#e6e7b324');g.addColorStop(1,'#d5e3ad00');path(c,[[x,310],[x+38,310],[x-65,704],[x-240,704]],g);}
  const reflection=c.createLinearGradient(0,310,0,440);reflection.addColorStop(0,'#ffdfa145');reflection.addColorStop(1,'#ffdfa100');path(c,[[960,310],[1084,310],[1185,450],[826,450]],reflection);
  for(let i=0;i<55;i++){const yy=317+(i*17)%134,xx=715+(i*71)%492+Math.sin(t*.8+i)*5;c.strokeStyle=`rgba(232,222,170,${.04+(1-(yy-317)/140)*.15})`;c.lineWidth=i%3?1:2;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+12+(i%7)*7,yy);c.stroke();}
  // Silty lakebed and soft rock shapes anchor the cross-section.
  c.beginPath();c.moveTo(0,634);c.bezierCurveTo(175,603,235,671,430,674);c.bezierCurveTo(670,709,861,661,1050,678);c.bezierCurveTo(1166,672,1212,630,1280,630);c.lineTo(1280,720);c.lineTo(0,720);c.fillStyle='#214c5b';c.fill();
  for(let i=0;i<21;i++){let x=i*73-23-par*.15,y=677+Math.sin(i*2.13)*18;ellipse(c,x,y,17+(i%4)*9,8+(i%3)*6,i%2?'#2e5960':'#3a6264');c.strokeStyle='#7b8a7450';c.lineWidth=1;c.beginPath();c.ellipse(x,y-2,13+(i%4)*8,6+(i%3)*4,0,Math.PI,TAU);c.stroke();}
  cedar(c,52-par);
  for(let i=0;i<16;i++) {let x=8+i*10-par*.15;reed(c,x,674-i%3*5,238+(i*23)%140,Math.sin(i*2.3)*15,'#335f59');}
  for(let i=0;i<7;i++) {let x=1125+i*27;reed(c,x,710,85+(i*19)%91,Math.sin(i)*9,'#28505a');}
  for(let i=0;i<14;i++){const x=180+(i*83)%930,y=362+(i*47+t*4)%305;c.strokeStyle='#acc9bd35';c.lineWidth=1;c.beginPath();c.arc(x,y,1.3+i%3,0,TAU);c.stroke();}
  // Slow ambient silhouettes establish an ecosystem at several readable depths.
  const ambient=[['minnow',225,391,.31],['perch',461,464,.53],['trout',711,564,.55],['carp',888,624,.53],['minnow',366,371,.26],['perch',1041,421,.39],['catfish',528,629,.53],['minnow',254,411,.23]];
  ambient.forEach(([id,x,y,size],i)=>{const fishX=x+Math.sin(t*.25+i)*15-par*.2,fishY=y+Math.sin(t*.4+i)*4,face=i%3===0?1:-1;c.globalAlpha=.55;drawFish(c,id,fishX+4,fishY+10,size,Math.sin(i)*.04,{facing:face,silhouette:'#0a0f1a',glow:false});c.globalAlpha=.44+(i%3)*.12;drawFish(c,id,fishX,fishY,size,Math.sin(i)*.04,{facing:face,glow:false});});c.globalAlpha=1;
  if(s.fish&&s.phase!=='landed') {
    const f=s.fish;
    if(s.phase==='bite') {ellipse(c,f.x+8,f.y+14,85,19,'#193f4b35');c.strokeStyle='#f6dfad55';c.lineWidth=1.5;c.beginPath();c.ellipse(f.x,f.y+4,73,29,-.13,.2,5.7);c.stroke();}
    if(f.y>SURFACE) {
      const shift=f.y<SURFACE+20?Math.sin(t*2.4)*3:0,size=fishScale(f);
      c.globalAlpha=.55;drawFish(c,f.species,f.x+4+shift,f.y+10,size*.94,f.angle||0,{facing:f.facing,silhouette:'#0a0f1a',glow:false});
      c.globalAlpha=1;drawFish(c,f.species,f.x+shift,f.y,size,f.angle||0,{facing:f.facing,trophy:f.trophy});
    }
  }
  // Foreground fronds frame the composition without hiding the working water.
  for(let i=0;i<11;i++){const x=i*16-28;c.strokeStyle='#153f4d';c.lineWidth=4;c.beginPath();c.moveTo(x,728);c.bezierCurveTo(x+14,675,x+2,650,x+23,620+(i%4)*12);c.stroke();}
  c.restore();
  // A clean luminous rim separates air from the underwater world.
  c.strokeStyle='#d7dcb18a';c.lineWidth=2;c.beginPath();c.moveTo(0,SURFACE);for(let x=0;x<=1280;x+=8)c.lineTo(x,SURFACE+Math.sin(x*.03+t)*1.4);c.stroke();
  for(let i=0;i<21;i++){const x=(i*87+34)%1280,y=SURFACE+2+(i*19)%14;c.strokeStyle=i%3?'#d4e6ca55':'#ffedbaaa';c.lineWidth=i%3?1:2;c.beginPath();c.moveTo(x,y);c.lineTo(x+14+(i%4)*8,y);c.stroke();}
  if(s.weather==='rain') {for(let i=0;i<22;i++){c.strokeStyle='#d4e5d055';c.lineWidth=1;c.beginPath();c.ellipse((i*89+t*7)%1280,315+(i*17)%15,5+i%6,1.6,0,0,TAU);c.stroke();}}
  if(s.phase==='wait'&&s.fish) {
    const behavior=s.fish.species.behavior,x=s.lure.x,pulse=(s.waitElapsed*1.8)%1;
    c.save();
    if(behavior==='predator'||behavior==='shy') {
      c.globalAlpha=.28;ellipse(c,s.fish.x,s.fish.y+17,56,12,'#123c49');
    } else if(s.twitchAge<.75) {
      c.strokeStyle='#f6df9b';c.lineWidth=2;
      c.beginPath();c.moveTo(s.fish.x+35,s.fish.y+3);c.quadraticCurveTo(s.fish.x+70,s.fish.y+10,s.fish.x+91,s.fish.y);c.stroke();
    }
    if(s.tell) {
      c.globalAlpha=1;c.font='italic 18px Georgia';c.textAlign='center';
      const width=c.measureText(s.tell).width+28,tx=Math.max(width/2+12,Math.min(1268-width/2,x));
      c.fillStyle='#183a43e8';c.beginPath();c.roundRect(tx-width/2,342,width,32,8);c.fill();
      c.fillStyle='#f4e4bc';c.fillText(s.tell,tx,364);
    }
    c.restore();
  }
  if(s.phase==='wait'||s.phase==='bite') {
    const behavior=s.fish?.species?.behavior||'nibbler',age=s.phase==='bite'?s.biteAge:s.waitElapsed,style=sonarStyle(behavior);
    c.save();c.lineWidth=behavior==='predator'?2.5:1.8;c.strokeStyle=style.color;
    if(style.dashed)c.setLineDash([8,9]);
    for(let i=0;i<3;i++) {
      const phase=(age/style.period+i/3)%1,base=behavior==='nibbler'?5:behavior==='predator'?21:16,radius=base+phase*style.spread+i*8;
      c.globalAlpha=.8-i*.18;c.beginPath();c.ellipse(s.lure.x,s.lure.y+8,radius,radius*.42,0,0,TAU);c.stroke();
    }
    c.restore();
  }
  // The surface behaves like a lens: a fine sine shift catches near-surface life and the mirrored boat.
  c.save();c.beginPath();c.rect(0,SURFACE,1280,410);c.clip();c.globalAlpha=.18;
  c.translate(Math.sin(t*2.1)*2.2,SURFACE*2);c.scale(1,-1);boatAndLine(c,s);c.restore();
  const legendaryTip=boatAndLine(c,s);
  if(s.phase==="cast")castRipples(c,s);
  if(s.phase==="summary")lanternWake(c,t);
  if(s.phase==='landed'&&(s.landingAge||0)<.72) {
    const age=s.landingAge||0,bx=s.boatX||310;
    for(let i=0;i<3;i++) {
      const u=Math.min(1,age/.48),x=bx-39+i*13+Math.sin(age*12+i*2)*8,y=278-u*26+u*u*55+i*3;
      c.globalAlpha=Math.max(0,1-age/.72);ellipse(c,x,y,3.5,5.5,'#e9f4d9');
    }
    c.globalAlpha=1;
  }
  if(s.fish&&s.phase==='fight'&&s.fish.y<=SURFACE) {
    const f=s.fish; splash(c,f.x+38,SURFACE+3,1.4,t);
    // A tiny wake behind the airborne pike explains the weight of the leap.
    c.save();c.strokeStyle='#e6ebcc55';c.lineWidth=2;c.setLineDash([3,7]);c.beginPath();c.moveTo(f.x+92,298);c.quadraticCurveTo(f.x+110,208,f.x+42,216);c.stroke();c.restore();
    const heroSize=fishScale(f),fishX=f.x;
    if(s.fight.legendary) {
      c.save();
      for(const [frames,opacity] of [[6,.15],[4,.2],[2,.3]]) {
        c.globalAlpha=opacity;
        drawFish(c,f.species,fishX-frames*f.facing*5,f.y+frames*6,heroSize,f.angle||0,{facing:f.facing,silhouette:'#354e4b'});
      }
      c.restore();spray(c,f.x+100,t);
    }
    if(f.y<=SURFACE){c.save();c.globalAlpha=.55;drawFish(c,f.species,f.x+24,SURFACE+15,heroSize*.94,f.angle||0,{facing:f.facing,silhouette:'#0a0f1a',glow:false});c.restore();}
    drawFish(c,f.species,fishX,f.y,heroSize,f.angle||0,{facing:f.facing,trophy:f.trophy,hero:true,backlit:s.fight.legendary});
    if(s.fight.legendary) {
      c.save();c.translate(f.x+117,SURFACE);c.scale(1,.54);c.translate(0,-SURFACE);
      spray(c,0,t);c.restore();
    }
    if(f.trophy) {c.strokeStyle='#ffedb8';c.lineWidth=1.5;[[f.x-14,f.y-40],[f.x+57,f.y+29]].forEach(([x,y])=>{c.beginPath();c.moveTo(x-4,y);c.lineTo(x+4,y);c.moveTo(x,y-4);c.lineTo(x,y+4);c.stroke();});}
  }
  if(legendaryTip&&s.fish)legendaryLine(c,legendaryTip,s.fish,s.fight);
  if((s.landingFish||s.fish)&&s.phase==='landed') {
    const f=s.landingFish||s.fish,age=s.landingAge||0,u=Math.min(1,age/.8),bx=s.boatX||310;
    const x=f.x+(bx-35-f.x)*u,y=f.y+(282-f.y)*u-Math.sin(u*Math.PI)*104;
    c.save();
    drawFish(c,f.species,x,y,fishScale(f)*(1-u*.25),Math.sin(u*Math.PI)*1.6+(u===1?.12:0),{facing:-1,hero:true,trophy:f.trophy});
    c.restore();
  }
  // Two broad water glints and a fine third line keep the surface readable at thumbnail scale.
  c.save();c.strokeStyle='#ffeab5';c.lineCap='round';
  [[185,338,104],[765,350,122],[1010,329,74]].forEach(([x,y,w],i)=>{c.globalAlpha=.42-i*.08;c.lineWidth=i===1?2.5:1.7;c.beginPath();c.moveTo(x+Math.sin(t+i)*3,y);c.quadraticCurveTo(x+w*.48,y+Math.sin(t*1.4+i)*1.5,x+w,y);c.stroke();});
  c.restore();
  if(s.time>1110) {
    c.save();c.beginPath();c.rect(0,SURFACE,1280,720-SURFACE);c.clip();
    const dusk=c.createRadialGradient(640,430,160,640,430,820);dusk.addColorStop(0,'rgba(0,0,0,0)');dusk.addColorStop(.7,'rgba(0,0,0,.16)');dusk.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=dusk;c.fillRect(0,SURFACE,1280,410);c.restore();
  }
}
