// Painted horizon, moving weather and the light that follows a day on Glassmere.
import { PALETTES, SURFACE } from './config.js';

function mix(a,b,t) {
  const aa=parseInt(a.slice(1),16), bb=parseInt(b.slice(1),16);
  return `rgb(${[16,8,0].map(n=>Math.round(((aa>>n)&255)*(1-t)+((bb>>n)&255)*t)).join(',')})`;
}
export function lakePalette(time) {
  let i=0;
  while(i<PALETTES.length-2 && time>PALETTES[i+1].at) i++;
  const a=PALETTES[i],b=PALETTES[i+1],t=Math.max(0,Math.min(1,(time-a.at)/(b.at-a.at)));
  return Object.fromEntries(Object.keys(a).filter(k=>k!=='at').map(k=>[k,mix(a[k],b[k],t)]));
}
function polygon(c,points,color) {
  c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
}
function pine(c,x,y,h,color) {
  c.fillStyle=color;c.fillRect(x-1,y-h*.86,2,h*.86);
  for(let j=0;j<4;j++) {
    const yy=y-h+j*h*.18,w=h*(.15+j*.055);
    polygon(c,[[x,yy],[x+w,yy+h*.39],[x-w,yy+h*.39]],color);
  }
}
function cloud(c,x,y,w,a) {
  c.save();c.globalAlpha=a;c.fillStyle='#fff1cc';c.beginPath();
  c.moveTo(x-w*.5,y+8);c.bezierCurveTo(x-w*.44,y-4,x-w*.23,y-1,x-w*.2,y-8);
  c.bezierCurveTo(x-w*.11,y-23,x+w*.08,y-22,x+w*.17,y-10);
  c.bezierCurveTo(x+w*.31,y-15,x+w*.43,y-5,x+w*.5,y+8);c.closePath();c.fill();c.restore();
}
export function renderSky(c,s) {
  const p=lakePalette(s.time),t=s.elapsed||0,par=(s.spot||0)*13;
  if(s.fight?.legendary)Object.assign(p,{sky:"#e95538",horizon:"#ffb74c",far:"#b95640",hill:"#703647"});
  if(s.weather==="rain")Object.assign(p,{sky:"#13374f",horizon:"#78b5b8",far:"#306775",hill:"#214e60"});
  c.save();c.beginPath();c.rect(0,0,1280,SURFACE+8);c.clip();
  const sky=c.createLinearGradient(0,0,0,320);sky.addColorStop(0,p.sky);sky.addColorStop(.85,p.horizon);sky.addColorStop(1,p.light);
  c.fillStyle=sky;c.fillRect(0,0,1280,330);
  const dusk=s.time>1110,cover=s.shot==='cover',golden=s.time>=1020&&s.time<=1110;
  const sunX=dusk?620:cover||golden?953:1025-(s.time<700?120:0),sunY=dusk?146:cover||golden?189:175;
  const sunRadius=cover||golden?70:dusk?31:54;
  const halo=c.createRadialGradient(sunX,sunY,12,sunX,sunY,200);halo.addColorStop(0,dusk?'#f0d9bd55':'#ffebbd77');halo.addColorStop(1,'#ffddb000');
  c.fillStyle=halo;c.fillRect(sunX-220,sunY-220,440,440);
  c.fillStyle=dusk?'#f4e4cc':cover||golden?'#ffb347':'#ffe3a0';c.beginPath();c.arc(sunX,sunY,sunRadius,0,Math.PI*2);c.fill();
  if(dusk) { c.fillStyle=p.sky;c.beginPath();c.arc(sunX-11,sunY-7,28,0,Math.PI*2);c.fill(); }
  if(!dusk) {
    const haze=c.createLinearGradient(sunX,170,sunX,254);haze.addColorStop(0,'#ffe8b100');haze.addColorStop(.6,'#ffe3b022');haze.addColorStop(1,'#ffddb045');c.fillStyle=haze;c.fillRect(sunX-130,170,260,84);
    c.strokeStyle='#ffe4b655';c.lineWidth=5;c.lineCap='round';[[sunX-77,201,83],[sunX-56,218,99],[sunX-97,235,143]].forEach(([x,y,w])=>{c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w*.5,y-3,x+w,y);c.stroke();});
  }
  cloud(c,255+t*.25%110,130,200,.22);cloud(c,685+t*.14%100,147,148,.22);cloud(c,1140,113,200,.14);
  polygon(c,[[-50,262],[-50,236],[68-par*.2,205],[169-par*.2,220],[287-par*.2,173],[384-par*.2,190],[509-par*.2,231],[620-par*.2,204],[745-par*.2,245],[871-par*.2,207],[995-par*.2,231],[1114-par*.2,189],[1310,226],[1310,320],[-50,320]],p.far);
  c.globalAlpha=.55;
  polygon(c,[[-50,280],[-50,246],[84,227],[191,250],[305,216],[388,223],[507,260],[664,226],[819,266],[979,238],[1125,251],[1300,225],[1300,330],[-50,330]],p.hill);c.globalAlpha=1;
  const hill=c.createLinearGradient(0,230,0,320);hill.addColorStop(0,p.hill);hill.addColorStop(1,'#456d70');
  c.beginPath();c.moveTo(-10,260);c.bezierCurveTo(100,235,186,248,265,270);c.bezierCurveTo(388,291,454,270,542,281);c.bezierCurveTo(745,310,808,262,920,270);c.bezierCurveTo(1062,284,1187,231,1290,248);c.lineTo(1290,325);c.lineTo(-10,325);c.fillStyle=hill;c.fill();
  for(let i=0;i<74;i++) {
    const x=i*19-20-par,y=277+Math.sin(i*.41)*10,h=15+(Math.sin(i*5.7)+1)*13;
    pine(c,x,y,h,i%3?'#416a69':'#537775');
  }
  polygon(c,[[-20,301],[-20,285],[48,282],[126,293],[242,297],[409,300],[645,304],[864,299],[990,294],[1105,282],[1300,277],[1300,320]],'#315d60');
  for(let i=0;i<22;i++)pine(c,1085+i*11-par*.6,294-i*.4,26+(Math.sin(i*7.2)+1)*12,'#345b5b');
  // The keeper's dock lies small against the opposite shore.
  c.save();c.translate(1135-par*.5,274);c.fillStyle='#48605d';c.fillRect(-31,-22,52,25);
  polygon(c,[[-39,-22],[-5,-44],[30,-22]],'#5d665c');c.fillStyle='#d1b77f';c.fillRect(-13,-15,9,11);c.fillRect(6,-12,8,15);
  c.strokeStyle='#385752';c.lineWidth=4;c.beginPath();c.moveTo(-42,4);c.lineTo(77,4);c.moveTo(43,4);c.lineTo(43,26);c.moveTo(68,4);c.lineTo(68,20);c.stroke();c.restore();
  c.strokeStyle='#eddaad';c.globalAlpha=.25;c.lineWidth=2;
  for(let i=0;i<13;i++){let y=297+i*1.1;c.beginPath();c.moveTo(610+Math.sin(i)*35,y);c.lineTo(1100-Math.cos(i*2)*20,y);c.stroke();}c.globalAlpha=1;
  if(dusk) {
    for(let i=0;i<25;i++) {c.fillStyle=`rgba(255,235,198,${.25+((i*7)%6)*.08})`;c.beginPath();c.arc((i*173+45)%1280,85+(i*47)%130,i%4===0?1.7:1,0,7);c.fill();}
  } else {
    c.strokeStyle='#655f59';c.lineWidth=1.7;
    [[624,146,9],[655,158,6],[687,144,7]].forEach(([x,y,w])=>{c.beginPath();c.moveTo(x-w,y+3);c.quadraticCurveTo(x-w*.5,y-3,x,y+2);c.quadraticCurveTo(x+w*.5,y-3,x+w,y+2);c.stroke();});
  }
  if(s.weather==="rain") {
    c.fillStyle="#123e5599";c.fillRect(0,0,1280,330);c.strokeStyle="#b3edff92";
    for(let index=0;index<210;index++) {
      const left=(index*173+1300-(t*175)%1300)%1300,top=(index*73+t*460)%350-28;
      c.lineWidth=index%4?1:2;c.beginPath();c.moveTo(left,top);c.lineTo(left-10,top+26);c.stroke();
    }
  }
  if(dusk) {
    const vignette=c.createRadialGradient(640,340,200,640,340,790);
    vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(.68,'rgba(0,0,0,.16)');vignette.addColorStop(1,'rgba(0,0,0,.45)');
    c.fillStyle=vignette;c.fillRect(0,0,1280,SURFACE+8);
  }
  c.restore();
}
