// Paper, ink, and a few useful numbers: the lake's entire interface.
import { SPECIES, SPOTS, RODS, LINES, LURES } from './config.js';
import { drawFish } from './render-water.js';

const INK = '#182f36';
const CREAM = '#fff1d0';
const GOLD = '#f9c875';
const MUTED = '#a9c4bd';
const uiRegions = [];
export const SHOP_CHOICES = [
  ...RODS.map(item => ({ itemType: 'rod', id: item.id })),
  ...LINES.map(item => ({ itemType: 'line', id: item.id })),
  ...LURES.map(item => ({ itemType: 'lure', id: item.id })),
  { itemType: 'lantern', id: 'lantern' },
];

export function dockStampMessage(coins) {
  const balance = Math.max(0, Math.round(Number(coins) || 0));
  return balance >= 120 ? 'FEE PAID' : `${120 - balance} TO GO`;
}

function rounded(ctx, x, y, w, h, r = 12) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function panel(ctx, x, y, w, h, opacity = 0.9) {
  ctx.fillStyle = `rgba(16,39,46,${opacity})`;
  rounded(ctx, x, y, w, h);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,236,186,.19)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function text(ctx, str, x, y, size = 18, color = CREAM, serif = false, align = 'left', weight = 400) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${serif ? 'Georgia, serif' : 'system-ui, sans-serif'}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(String(str), x, y);
}

function spaced(ctx, str, x, y, size, color, spacing = 3) {
  ctx.font = `600 ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  for (const ch of str) {
    ctx.fillText(ch, x, y);
    x += ctx.measureText(ch).width + spacing;
  }
}

function rule(ctx, x, y, w, color = '#b5a98b') {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
}

function button(ctx, label, x, y, w, h, action, gold = false) {
  ctx.fillStyle = gold ? GOLD : '#f6e8c7';
  rounded(ctx, x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = gold ? '#ffe4a9' : '#b9ad91'; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 6, 17, INK, false, 'center', 650);
  uiRegions.push({ x, y, w, h, action });
}

function clock(time) {
  const t = Math.max(0, Math.floor(time || 340));
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

function speciesOf(catchRow) {
  if (!catchRow) return SPECIES[0];
  if (typeof catchRow.species === 'object') return catchRow.species;
  return SPECIES.find(s => s.id === (catchRow.speciesId || catchRow.species)) || SPECIES[0];
}

function fishIcon(ctx, species, x, y, size = .4, silhouette = false) {
  ctx.save();
  drawFish(ctx, species, x, y, size, 0, { silhouette, glow: false, ledger: true });
  ctx.restore();
}

function drawSunClock(ctx, s) {
  const x = 397, y = 73, r = 28;
  ctx.strokeStyle = 'rgba(255,231,177,.3)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI, Math.PI * 2); ctx.stroke();
  const a = Math.PI + Math.max(0, Math.min(1, (s.time - 340) / 820)) * Math.PI;
  const sx = x + Math.cos(a) * r, sy = y + Math.sin(a) * r;
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();
  rule(ctx, x - r - 3, y + 2, r * 2 + 6, 'rgba(255,231,177,.25)');
}

function weatherIcon(ctx, x, y, type) {
  ctx.strokeStyle = CREAM; ctx.fillStyle = CREAM; ctx.lineWidth = 1.6;
  if (type === 'rain') {
    ctx.beginPath(); ctx.arc(x - 5, y - 3, 7, Math.PI, 0); ctx.arc(x + 4, y - 5, 8, Math.PI, 0); ctx.lineTo(x + 12, y + 4); ctx.lineTo(x - 14, y + 4); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - 9 + i * 8, y + 9); ctx.lineTo(x - 12 + i * 8, y + 16); ctx.stroke(); }
  } else if (type === 'breeze') {
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - 15, y - 8 + i * 8); ctx.bezierCurveTo(x + 20, y - 8 + i * 8, x + 12, y - 19 + i * 8, x + 5, y - 13 + i * 8); ctx.stroke(); }
  } else {
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); ctx.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); ctx.stroke(); }
  }
}

function topbar(ctx, s) {
  panel(ctx, 28, 18, 1224, 64, .92);
  ctx.save();
  if(s.phase!=="summary") {
    ctx.shadowColor="#FF7A1A";ctx.shadowBlur=10;
    ctx.strokeStyle="#FFB347";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(52,67);
    for(let wave=0;wave<8;wave++)ctx.quadraticCurveTo(63+wave*22,wave%2?71:63,74+wave*22,67);
    ctx.stroke();
  }
  spaced(ctx, "EMBERLINE", 52, 58, 24, CREAM, 3);
  ctx.restore();
  text(ctx, clock(s.time), 292, 60, 29, CREAM, true);
  weatherIcon(ctx, 434, 49, s.weather);
  text(ctx, s.weather === "rain" ? "Rain — fish rise" : SPOTS[s.spot].name, 460, 58, 23, MUTED);
  if (s.streak) {
    ctx.save();ctx.translate(738,49);ctx.fillStyle="#ff8445";
    ctx.beginPath();ctx.moveTo(-12,-6);ctx.bezierCurveTo(-2,2,0,-13,-3,-21);
    ctx.bezierCurveTo(35,14,-14,29,-12,-6);ctx.fill();
    ctx.fillStyle=GOLD;ctx.beginPath();ctx.ellipse(1,8,6,8,0,0,Math.PI*2);ctx.fill();ctx.restore();
    text(ctx, `×${s.streak}`, 761, 59, 27, GOLD, false, "left", 700);
  }
  text(ctx, `${s.coins} / 120 coins`, 858, 58, 23, GOLD);
  text(ctx, "Tab · Journal", 1225, 58, 21, CREAM, false, "right");
}

function encounter(ctx,s) {
  const shade=ctx.createRadialGradient(640,300,265,640,300,766);
  shade.addColorStop(0,"#021c2900");shade.addColorStop(1,"#021224dc");
  ctx.fillStyle=shade;ctx.fillRect(0,0,1280,720);
  const pulse=.5+.5*Math.sin(s.fight.elapsed*9);
  ctx.save();ctx.translate(640,452);
  const foil=ctx.createLinearGradient(-340,0,340,0);
  foil.addColorStop(0,"#d58536");foil.addColorStop(.5,"#fff0a9");foil.addColorStop(1,"#e39541");
  ctx.fillStyle=foil;ctx.strokeStyle="#ffe7a2";ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(-340,-36);ctx.lineTo(340,-36);ctx.lineTo(312,0);ctx.lineTo(340,36);ctx.lineTo(-340,36);ctx.lineTo(-312,0);ctx.closePath();ctx.fill();ctx.stroke();
  text(ctx,"LEGENDARY — OLD MOTHER",0,12,36,"#372419",true,"center",700);
  ctx.restore();
  panel(ctx,160,574,500,97,.94);
  text(ctx,"TENSION",182,602,21,GOLD,false,"left",700);
  text(ctx,s.fight.tension>.74?"Ease off!":"Hold to reel",638,602,25,CREAM,true,"right");
  ctx.save();ctx.shadowColor="#ff9843";ctx.shadowBlur=8+pulse*22;
  ctx.fillStyle="#415862";rounded(ctx,182,612,456,14,7);ctx.fill();
  ctx.fillStyle=`rgb(255,${140+75*pulse},75)`;rounded(ctx,182,612,456*Math.min(1,s.fight.tension),14,7);ctx.fill();ctx.restore();
  ctx.fillStyle="#ff6857";ctx.fillRect(597,608,5,22);
  text(ctx,`${Math.round(s.fight.distance)} m left   ·   ${Math.round(s.fight.stamina*100)}% stamina`,410,656,22,MUTED,false,"center");
}

function spotPlate(ctx, s) {
  const spot = SPOTS[s.spot || 0];
  panel(ctx, 30, 563, 324, 128, .87);
  spaced(ctx, `0${(s.spot || 0) + 1}  /  GLASSMERE LAKE`, 49, 585, 9, GOLD, 1.7);
  text(ctx, spot?.name || 'Reed Shallows', 49, 617, 29, CREAM, true);
  const hints = ['Quick taps among the reeds.', 'Circle. Pause. Then strike.', 'Still water. Patient giants.', 'A light for the late arrivals.'];
  text(ctx, hints[s.spot || 0], 50, 642, 14, MUTED);
  const choices = [[0, 1, 3], [1, 2, 5], [3, 4, 7], [3, 5, 6]][s.spot || 0];
  choices.forEach((idx, i) => fishIcon(ctx, SPECIES[idx], 74 + i * 57, 670, .23));
  text(ctx, 'A / D  move', 333, 676, 11, MUTED, false, 'right');
}

function tensionGauge(ctx, s) {
  const f = s.fight;
  if (!f || s.phase !== 'fight') return;
  const tension = Math.max(0, Math.min(1, f.tension));
  panel(ctx, 1114, 380, 136, 270, .9);
  spaced(ctx, 'TENSION', 1131, 389, 10, GOLD, 1.3);
  const gx = 1136, gy = 426, gw = 21, gh = 157;
  // The small fish glyph and endurance track keep the fight's remaining stamina visible.
  fishIcon(ctx, s.fish.species, 1124, 410, .12);
  ctx.fillStyle = '#354947'; rounded(ctx, 1141, 405, 96, 7, 4); ctx.fill();
  ctx.fillStyle = '#f0cf85'; rounded(ctx, 1141, 405, 96 * Math.max(0, Math.min(1, f.stamina ?? s.fish.stamina ?? 1)), 7, 4); ctx.fill();
  ctx.fillStyle = '#6da18c'; rounded(ctx, gx, gy, gw, gh, 4); ctx.fill();
  ctx.fillStyle = '#e7b366'; ctx.fillRect(gx, gy, gw, gh * .42);
  ctx.fillStyle = '#d46d61'; rounded(ctx, gx, gy, gw, gh * .15, [4, 4, 0, 0]); ctx.fill();
  const py = gy + gh * (1 - tension);
  ctx.fillStyle = CREAM;
  ctx.beginPath(); ctx.moveTo(gx - 6, py); ctx.lineTo(gx - 17, py - 8); ctx.lineTo(gx - 17, py + 8); ctx.closePath(); ctx.fill();
  rule(ctx, gx - 4, py, gw + 8, CREAM);
  text(ctx, 'SNAP', 1167, 439, 15, '#f6a39a');
  text(ctx, 'EASE', 1167, 480, 15, GOLD);
  text(ctx, 'REEL', 1167, 556, 15, '#a9d2b9');
  text(ctx, `${Math.round(tension * 100)}%`, 1182, 612, 32, tension > .85 ? '#ffb5a3' : GOLD, true, 'center');
  const remaining = Math.max(0, Number(f.distance ?? (1 - (f.progress || 0)) * 32));
  text(ctx, `${remaining.toFixed(0)} m to boat`, 1182, 636, 11, MUTED, false, 'center');
  if (s.fish?.species) {
    const sp = s.fish.species;
    text(ctx, sp.name, 795, 125, 22, INK, true, 'center');
    text(ctx, 'READ THE RUN  ·  GIVE IT ROOM', 795, 146, 12, '#4f6659', false, 'center', 650);
  }
}

function powerGauge(ctx, s) {
  if (!s.cast?.charging) return;
  panel(ctx, 420, 525, 440, 71, .93);
  text(ctx, 'CAST POWER', 442, 549, 10, GOLD);
  ctx.fillStyle = '#485c5a'; rounded(ctx, 442, 563, 395, 12, 6); ctx.fill();
  const power = Math.max(0, Math.min(1, s.cast.power || 0));
  ctx.fillStyle = GOLD; rounded(ctx, 442, 563, 395 * power, 12, 6); ctx.fill();
  rule(ctx, 760, 559, 1, CREAM);
  text(ctx, 'release', 837, 549, 12, CREAM, false, 'right');
}

function prompt(ctx, s) {
  const depth = (Number(s.lure?.targetDepth || .3) * 8).toFixed(1);
  const labels = {
    aim: ['HOLD TO CAST', `Depth ${depth} m  ·  W / S  ·  Mouse or Space`],
    cast: ['A LITTLE PATIENCE', 'A good cast starts a good story.'],
    wait: ['WATCH THE WATER', s.fish?.species?.behavior === 'shy' ? `Depth ${depth} m  ·  Keep the lure still.` : `Depth ${depth} m  ·  W / S  ·  Tap Space to twitch`],
    bite: ['STRIKE — Space!', 'The ring is your moment.'],
    fight: [s.fight?.surge ? 'SURGE — GIVE LINE' : 'HOLD TO REEL', 'Release to ease tension  ·  read the fish’s run'],
  };
  const label = labels[s.phase];
  if(s.phase==='fight'&&s.fight?.snag>.18) {label[0]='SNAG — GIVE IT SLACK';label[1]='Deep branches pull back. Ease the line to free it.';}
  if (!label) return;
  const strike = s.phase === 'bite';
  panel(ctx, 426, 617, 494, 74, strike ? .98 : .88);
  if (strike) {
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; rounded(ctx, 429, 620, 488, 68, 11); ctx.stroke();
    const bx = s.lure?.x || 690, by = 310;
    ctx.fillStyle = GOLD; ctx.shadowColor = '#ffe0a0'; ctx.shadowBlur = 22;
    ctx.beginPath(); ctx.arc(bx, by - 51, 29, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; text(ctx, '!', bx, by - 36, 41, INK, true, 'center', 700);
  }
  text(ctx, label[0], 673, 649, strike ? 29 : 24, strike || s.fight?.surge ? GOLD : CREAM, strike, 'center', strike ? 700 : 500);
  text(ctx, label[1], 673, 675, ['aim', 'wait'].includes(s.phase) ? 15 : 13, MUTED, false, 'center');
}

function footer(ctx, s) {
  if (s.notice && s.phase !== 'bite') {
    const message = typeof s.notice === 'object' ? s.notice.text : s.notice;
    if (message) text(ctx, message, 641, 126, 15, INK, false, 'center', 600);
  }
  if (s.phase !== 'fight') text(ctx, `${s.casts || 0} casts   ·   ${s.bites || 0} bites   ·   ${s.landed || 0} landed`, 1238, 685, 11, '#b0c9c0', false, 'right');
}

function menu(ctx, s) {
  ctx.fillStyle = 'rgba(16,34,40,.24)'; ctx.fillRect(0, 0, 1280, 720);
  ctx.save(); ctx.shadowColor = 'rgba(255,235,185,.5)'; ctx.shadowBlur = 30;
  spaced(ctx, 'THE LAKE IS WAITING', 88, 164, 13, INK, 4.6);
  text(ctx, 'EMBERLINE', 80, 254, 86, '#203c3f', true);
  ctx.restore();
  text(ctx, 'One boat. One day. A hundred little stories.', 89, 292, 21, '#27484a', true);
  panel(ctx, 85, 369, 464, 190, .94);
  text(ctx, 'The dock fee is 120 coins.', 109, 407, 27, CREAM, true);
  text(ctx, 'Read the ripples, trust the willow,', 110, 438, 17, MUTED);
  text(ctx, 'and bring a good day home before dark.', 110, 463, 17, MUTED);
  button(ctx, 'CAST OFF  [Enter]', 110, 487, 207, 47, { type: 'start' }, true);
  button(ctx, 'How to play', 333, 487, 190, 47, { type: 'help' });
  panel(ctx, 905, 154, 307, 290, .91);
  spaced(ctx, 'A SMALL FIELD GUIDE', 931, 185, 10, GOLD, 2);
  const lines = [['HOLD · RELEASE', 'Charge a cast into the lake.'], ['WATCH · STRIKE', 'Hook on the bright ring.'], ['REEL · RELAX', 'Keep your line out of red.'], ['KEEP · DISCOVER', 'Eight species. Four waters.']];
  lines.forEach(([title, desc], i) => { text(ctx, title, 931, 224 + i * 58, 13, CREAM, false, 'left', 600); text(ctx, desc, 931, 244 + i * 58, 13, MUTED); });
  text(ctx, `DAY SEED  ${s.seed}     ·     ${s.bestDay ? `BEST ${typeof s.bestDay === 'object' ? s.bestDay.coins : s.bestDay} COINS` : 'A fresh page in the journal'}`, 88, 686, 12, CREAM);
}

function paper(ctx, x, y, w, h) {
  ctx.save(); ctx.shadowColor = 'rgba(5,17,23,.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 15;
  const gradient = ctx.createLinearGradient(x, y, x + w, y + h);
  gradient.addColorStop(0, '#fff1ce'); gradient.addColorStop(.45, '#f0dfb6'); gradient.addColorStop(1, '#e7d1a4');
  ctx.fillStyle = gradient; rounded(ctx, x, y, w, h, 8); ctx.fill(); ctx.restore();
  ctx.strokeStyle = '#b4a07b'; ctx.lineWidth = 1; rounded(ctx, x + 8, y + 8, w - 16, h - 16, 3); ctx.stroke();
  ctx.save(); ctx.globalAlpha = .06;
  for (let i = 0; i < 300; i++) {
    const xx = x + 15 + ((i * 83.21) % (w - 30)), yy = y + 15 + ((i * 47.19) % (h - 30));
    ctx.fillStyle = '#8A6F45';
    ctx.beginPath(); ctx.arc(xx, yy, .45 + (i % 4) * .13, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function coffeeRing(ctx, x, y) {
  ctx.save(); ctx.globalAlpha = .15; ctx.strokeStyle = '#7A5530'; ctx.lineCap = 'round';
  ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 25, -.35, 5.7); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 1, y - 1, 19, .3, 5.1); ctx.stroke();
  ctx.fillStyle = '#7A5530'; ctx.beginPath(); ctx.ellipse(x - 19, y + 8, 4, 2, -.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function dockStamp(ctx, coins) {
  ctx.save(); ctx.translate(628, 575); ctx.rotate(-12 * Math.PI / 180); ctx.globalAlpha = .8;
  ctx.strokeStyle = '#B8322A'; ctx.fillStyle = '#B8322A'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 53, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, 47, 0, Math.PI * 2); ctx.stroke();
  ctx.font = '700 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('DOCK FEE  ·  120', 0, -22);
  ctx.font = 'bold 17px Georgia, serif'; ctx.fillText(dockStampMessage(coins), 0, 5);
  ctx.font = '600 9px system-ui, sans-serif'; ctx.fillText(coins >= 120 ? 'COLLECTED' : 'GLASSMERE LANDING', 0, 24);
  ctx.restore();
}

function caughtRows(s) {
  return (s.ledger?.length ? s.ledger : s.creel) || [];
}

function renderLedger(ctx, s) {
  ctx.fillStyle = 'rgba(9,25,32,.65)'; ctx.fillRect(0, 0, 1280, 720);
  paper(ctx, 42, 35, 1196, 654);
  spaced(ctx, 'GLASSMERE  /  THE LANTERN-KEEPER’S JOURNAL', 73, 68, 10, '#77694d', 1.9);
  text(ctx, 'A day worth keeping.', 72, 112, 40, INK, true);
  text(ctx, `${clock(s.time)}  ·  DAY ${s.seed}`, 1004, 68, 11, '#77694d', false, 'right');
  button(ctx, 'Close  [Tab]', 1080, 60, 125, 37, { type: 'closeLedger' });
  rule(ctx, 73, 132, 1132, '#af9d77');
  const rows = caughtRows(s);
  const caught = new Map();
  rows.forEach(row => {
    const sp = speciesOf(row), existing = caught.get(sp.id) || { count: 0, best: 0 };
    existing.count++; existing.best = Math.max(existing.best, row.weight || 0); caught.set(sp.id, existing);
  });
  spaced(ctx, '01   THE SPECIES', 73, 161, 11, '#6e624b', 1.8);
  text(ctx, `${caught.size} / 8 discovered`, 398, 161, 12, '#6e624b', false, 'right');
  SPECIES.forEach((sp, i) => {
    const x = 73 + (i % 2) * 167, y = 183 + Math.floor(i / 2) * 104;
    ctx.fillStyle = caught.has(sp.id) ? 'rgba(255,248,222,.6)' : 'rgba(117,111,88,.08)';
    rounded(ctx, x, y, 156, 94, 5); ctx.fill();
    ctx.strokeStyle = caught.has(sp.id) ? '#bfae85' : '#c4b48e'; ctx.lineWidth = 1; ctx.stroke();
    fishIcon(ctx, sp, x + 78, y + 33, .42, !caught.has(sp.id));
    const name = sp.name === 'Old Mother Sturgeon' ? 'Old Mother' : sp.name;
    text(ctx, name, x + 78, y + 65, 14, caught.has(sp.id) ? INK : '#958971', true, 'center');
    const info = caught.get(sp.id);
    text(ctx, info ? `${info.best.toFixed(2)} kg  ·  ${info.count} caught` : 'a story still out there', x + 78, y + 83, 10, info ? '#6e7258' : '#9d9074', false, 'center');
  });
  text(ctx, 'Eight fish. One changing lake.', 73, 624, 13, '#857453', true);
  ctx.save(); ctx.translate(358, 633); ctx.rotate(-.12); ctx.strokeStyle = '#9d6444'; ctx.lineWidth = 1.5; rounded(ctx, -91, -15, 114, 29, 2); ctx.stroke(); text(ctx, 'LAKE NOTES', -34, 5, 11, '#9d6444', false, 'center', 650); ctx.restore();
  rule(ctx, 427, 156, 1, '#c1ae86');
  spaced(ctx, '02   TODAY’S CREEL', 454, 161, 11, '#6e624b', 1.7);
  text(ctx, 'TIME', 454, 193, 10, '#887857'); text(ctx, 'CATCH', 511, 193, 10, '#887857');
  text(ctx, 'KG', 739, 193, 10, '#887857', false, 'right'); text(ctx, 'COIN', 803, 193, 10, '#887857', false, 'right');
  rule(ctx, 454, 205, 349, '#b8a47e');
  rows.slice(0, 8).forEach((row, i) => {
    const y = 234 + i * 36;
    text(ctx, clock(row.time), 454, y, 12, '#7c7055');
    const sp = speciesOf(row);
    text(ctx, sp.name.replace('Old Mother Sturgeon', 'Old Mother'), 511, y, 15, INK, true);
    text(ctx, Number(row.weight || 0).toFixed(2), 739, y, 13, INK, false, 'right');
    text(ctx, row.released ? 'rel.' : (row.value ?? row.coins ?? 0), 803, y, 14, '#7a5e30', false, 'right', 600);
    rule(ctx, 454, y + 10, 349, 'rgba(129,108,69,.16)');
  });
  const kg = rows.reduce((sum, row) => sum + Number(row.weight || 0), 0);
  coffeeRing(ctx, 70, 666);
  text(ctx, `${s.earned ?? rows.reduce((sum, row) => sum + Number(row.value || 0), 0)} earned  −  ${s.spent || 0} tackle  =  ${s.coins || 0} balance`, 454, 525, 13, '#7b6d50');
  rule(ctx, 454, 539, 349, '#a48e63');
  text(ctx, `${kg.toFixed(2)} kg`, 454, 573, 32, INK, true);
  text(ctx, `${Math.round(s.coins || 0)} coins`, 803, 573, 32, INK, true, 'right');
  dockStamp(ctx, s.coins || 0);
  text(ctx, 'WEIGHT LANDED', 454, 593, 10, '#8a7956');
  text(ctx, '120 COINS TO KEEP THE DOCK', 803, 593, 10, '#8a7956', false, 'right');
  ctx.fillStyle = '#cdbb91'; rounded(ctx, 454, 611, 349, 8, 4); ctx.fill();
  ctx.fillStyle = '#718666'; rounded(ctx, 454, 611, 349 * Math.min(1, (s.coins || 0) / 120), 8, 4); ctx.fill();
  text(ctx, s.coins >= 120 ? 'The dock fee is covered. The rest is yours.' : `${120 - (s.coins || 0)} coins until the dock is paid.`, 454, 643, 13, '#706a4f', true);
  rule(ctx, 831, 156, 1, '#c1ae86');
  renderShop(ctx, s);
}

function owned(s, type, item) {
  const inv = s.inventory?.[type] || s.inventory?.[`${type}s`];
  return Array.isArray(inv) ? inv.includes(item.id) : Boolean(inv?.[item.id]);
}

function renderShop(ctx, s) {
  spaced(ctx, '03   THE DOCK SHOP', 857, 161, 11, '#6e624b', 1.7);
  text(ctx, 'Better tools. Different waters.', 857, 186, 14, '#8b7956', true);
  const groups = [['rod', RODS, 'RODS  /  CAST RANGE'], ['line', LINES, 'LINE  /  STRENGTH'], ['lure', LURES, 'LURES  /  CHARACTER']];
  groups.forEach(([type, items, title], gi) => {
    const start = 213 + gi * 119;
    text(ctx, title, 857, start, 9, '#8b7956', false, 'left', 650);
    items.forEach((item, i) => {
      const y = start + 13 + i * 28;
      const equipped = s.equipped?.[type] === item.id;
      const isOwned = owned(s, type, item) || i === 0;
      const highlight = (s.shopIndex ?? (s.shot === 'ledger' ? 8 : 0)) === gi * 3 + i;
      if (highlight) { ctx.fillStyle = '#d9b96f'; rounded(ctx, 847, y - 2, 358, 28, 4); ctx.fill(); }
      text(ctx, equipped ? '●' : '○', 858, y + 16, 11, equipped ? '#55715d' : '#9a8b6b');
      text(ctx, item.name, 879, y + 16, 14, INK, true);
      const detail = type === 'rod' ? `${Math.round(item.range * 100)}% range` : type === 'line' ? `${item.strength.toFixed(2)}×` : `${item.sink < .08 ? 'slow' : item.sink > .15 ? 'fast' : 'mid'} sink`;
      text(ctx, detail, 1126, y + 16, 9, '#8b7956', false, 'right');
      const price = Number(item.price ?? item.cost ?? 0);
      const right = equipped ? 'equipped' : isOwned ? 'equip' : `${price} c`;
      text(ctx, right, 1192, y + 16, 11, equipped ? '#55715d' : '#755d32', false, 'right', 600);
      uiRegions.push({ x: 849, y: y - 2, w: 355, h: 28, action: { type: 'buy', itemType: type, id: item.id } });
    });
  });
  const lanternY = 584;
  ctx.fillStyle = s.shopIndex === 9 ? '#d9b96f' : 'rgba(126,104,58,.09)'; rounded(ctx, 848, lanternY - 8, 357, 44, 4); ctx.fill();
  text(ctx, '✦', 860, lanternY + 18, 21, '#b78b43');
  text(ctx, 'Keeper’s lantern', 887, lanternY + 12, 16, INK, true);
  text(ctx, 'Calls rare fish after sundown.', 887, lanternY + 28, 10, '#8a7956');
  text(ctx, s.inventory?.lantern ? 'lit ✓' : '24 c', 1191, lanternY + 15, 12, '#755d32', false, 'right', 600);
  uiRegions.push({ x: 848, y: lanternY - 8, w: 357, h: 44, action: { type: 'buy', itemType: 'lantern', id: 'lantern' } });
  const selected = SHOP_CHOICES[s.shopIndex ?? (s.shot === 'ledger' ? 8 : 0)];
  const item = selected.itemType === 'lantern' ? null : ({ rod: RODS, line: LINES, lure: LURES }[selected.itemType] || []).find(g => g.id === selected.id);
  text(ctx, item ? `${item.name} · ${item.description}` : 'Warm light · evening bite bonus', 857, 637, 11, '#755d32', true);
  text(ctx, '↑↓ browse  ·  Enter buy  ·  Tab return', 857, 657, 11, '#8b7956');
}

function landed(ctx, s) {
  const c = s.lastCatch || s.fish;
  if (!c) return;
  const sp = speciesOf(c);
  if(c.record) {
    panel(ctx,497,115,650,547,.96);
    ctx.save();ctx.translate(822,115+70);ctx.rotate(-.045);
    ctx.strokeStyle=GOLD;ctx.lineWidth=3;ctx.strokeRect(-155,-32,310,60);
    text(ctx,"NEW RECORD",0,11,36,GOLD,false,"center",800);ctx.restore();
    drawFish(ctx,sp,822,349,sp.id==="pike"?2.45:sp.id==="carp"?2.55:3,-.075,{trophy:true});
    text(ctx,sp.name,822,485,42,CREAM,true,"center");
    text(ctx,`${c.weight.toFixed(2)} kg   ·   +${c.value} coins`,822,548,44,GOLD,true,"center",700);
    button(ctx,"KEEP  [Enter]",523,579,282,54,{type:"keep"},true);
    button(ctx,"RELEASE  [X]  +luck",839,579,282,54,{type:"release"});
    return;
  }
  panel(ctx, 405, 247, 531, 353, .97);
  spaced(ctx, c.isNew || c.newSpecies ? 'A NEW PAGE IN THE JOURNAL' : 'A GOOD FISH, WELL FOUGHT', 446, 279, 10, GOLD, 2);
  fishIcon(ctx, sp, 668, 339, 1.05);
  text(ctx, sp.name, 671, 403, 35, CREAM, true, 'center');
  text(ctx, `${Number(c.weight || 0).toFixed(2)} kg`, 582, 453, 37, GOLD, true, 'center');
  text(ctx, `${Math.round(c.length || 0)} cm`, 771, 453, 29, CREAM, true, 'center');
  text(ctx, `Worth ${c.value ?? c.coins ?? 0} coins at the dock`, 671, 488, 16, MUTED, false, 'center');
  button(ctx, 'KEEP  [Enter]', 433, 523, 229, 48, { type: 'keep' }, true);
  button(ctx, 'RELEASE [X]  ·  +luck', 680, 523, 228, 48, { type: 'release' });
}

function summary(ctx,s) {
  const sum=s.summary;
  paper(ctx,837,132,404,506);
  text(ctx,"Last light",870,202,42,INK,true);
  ctx.save();ctx.translate(1161,210);ctx.rotate(-.14);ctx.strokeStyle="#ac5031";ctx.lineWidth=3;
  for(const radius of [43,49]) {ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();}
  text(ctx,sum.grade,0,21,61,"#ac5031",true,"center",700);ctx.restore();
  text(ctx,`${s.coins} coins`,870,271,42,INK,true);
  text(ctx,sum.paid?"DOCK FEE PAID  ✓":`${sum.short} COINS SHORT`,870,310,22,sum.paid?"#446a49":"#a66545",false,"left",700);
  rule(ctx,870,336,336);
  text(ctx,`${sum.landed} landed  ·  ${sum.species} / 8 species`,870,381,25,INK,true);
  text(ctx,`${sum.totalWeight.toFixed(2)} kg in the creel`,870,421,25,INK,true);
  text(ctx,"FISH OF THE DAY",870,479,19,"#805232",false,"left",700);
  text(ctx,sum.bestFish?`${sum.bestFish.species.name} · ${sum.bestFish.weight.toFixed(2)} kg`:"The one that got away",870,516,22,INK,true);
  button(ctx,"FISH ANOTHER DAY  →",869,550,340,55,{type:"restart"},true);
  text(ctx,"Goodnight, Glassmere.",79,617,53,CREAM,true);
}

function help(ctx) {
  ctx.fillStyle = 'rgba(9,25,32,.75)'; ctx.fillRect(0, 0, 1280, 720);
  paper(ctx, 232, 93, 816, 545);
  spaced(ctx, 'A KEEPER’S FIELD GUIDE', 269, 132, 11, '#8a7956', 2.8);
  text(ctx, 'Read the lake.', 267, 180, 42, INK, true);
  text(ctx, 'Every fish has a tell. Every pull deserves an answer.', 269, 212, 19, '#7b7157', true);
  const controls = [['Hold mouse / Space', 'Charge the cast. Release to send it.'], ['Click / Space at the ring', 'Set the hook when the bobber dips.'], ['Hold to reel · release to ease', 'Amber is a warning. Red breaks the line.'], ['A / D or ← / → · 1–4', 'Move between the four fishing spots.'], ['W / S or ↑ / ↓', 'Set the depth. Tap Space to twitch.'], ['Tab / L · P / Esc · M · R', 'Journal · Pause · Mute · New day']];
  controls.forEach(([keys, description], i) => {
    const y = 257 + i * 43;
    text(ctx, keys, 270, y, 14, INK, false, 'left', 650);
    text(ctx, description, 592, y, 13, '#7e7359');
    rule(ctx, 269, y + 13, 741, '#d2bf95');
  });
  text(ctx, 'Nibblers tap. Predators circle. Shy fish need stillness.', 269, 548, 16, '#7b7157', true);
  button(ctx, 'BACK TO THE LAKE  [H]', 654, 570, 356, 42, { type: 'help' }, true);
}

function pause(ctx) {
  ctx.fillStyle = 'rgba(9,25,32,.65)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 439, 259, 402, 202, .97);
  text(ctx, 'Let the lake breathe.', 640, 317, 31, CREAM, true, 'center');
  text(ctx, 'The day will wait for you.', 640, 349, 17, MUTED, false, 'center');
  button(ctx, 'RESUME  [P / Esc]', 475, 386, 330, 44, { type: 'resume' }, true);
}

export function renderHUD(ctx, s) {
  uiRegions.length = 0;
  ctx.save();
  if (s.phase === 'menu') menu(ctx, s);
  else {
    if(s.phase==="fight"&&s.fight.legendary)encounter(ctx,s);
    topbar(ctx, s);
    if(s.phase==="cast") {
      panel(ctx,356,518,568,105,.94);
      text(ctx,`CAST POWER   ${Math.round(s.cast.power*100)}%`,640,562,26,GOLD,false,"center",700);
      ctx.fillStyle="#47676c";rounded(ctx,397,582,486,16,8);ctx.fill();
      ctx.fillStyle=GOLD;rounded(ctx,397,582,486*s.cast.power,16,8);ctx.fill();
    }
    if (s.phase === 'ledger') renderLedger(ctx, s);
    else if (s.phase === 'summary') summary(ctx, s);
    else if(s.phase==="landed")landed(ctx,s);
    else if(s.phase!=="cast"&&!s.fight?.legendary) {
      spotPlate(ctx, s);
      tensionGauge(ctx, s);
      powerGauge(ctx, s);
      prompt(ctx, s);
      footer(ctx, s);
    }
  }
  if (s.muted) text(ctx, 'SOUND OFF  [M]', 1230, 119, 10, '#c8d1c1', false, 'right');
  if (s.paused) { uiRegions.length = 0; pause(ctx); }
  if (s.help) { uiRegions.length = 0; help(ctx); }
  ctx.restore();
}

export function hitTestUI(s, x, y) {
  for (let i = uiRegions.length - 1; i >= 0; i--) {
    const r = uiRegions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.action;
  }
  return null;
}
