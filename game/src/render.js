// render.js — all canvas drawing: nebula, parallax stars, planets, stations, ship, map.
import { WORLD, SECTORS, ROUTES, HAZARDS, rng } from './world.js';

let nebula = null;
function buildNebula() {
  nebula = document.createElement('canvas');
  nebula.width = 1280; nebula.height = 720;
  const c = nebula.getContext('2d');
  c.fillStyle = '#060d22'; c.fillRect(0, 0, 1280, 720);
  const blobs = [
    [300, 180, 520, 'rgba(46,80,180,0.30)'], [950, 520, 560, 'rgba(120,40,170,0.22)'],
    [700, 140, 380, 'rgba(20,150,160,0.16)'], [150, 600, 420, 'rgba(180,70,40,0.12)'],
    [1150, 120, 340, 'rgba(60,120,220,0.18)'],
  ];
  for (const [x, y, r, col] of blobs) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
  }
}

function circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = fill; c.fill(); }

function drawPlanet(c, s, t) {
  const { x, y, r } = s;
  const rand = rng(s.seed);
  // atmosphere glow
  const glowCols = { ringed: 'rgba(170,120,255,', gas: 'rgba(255,190,110,', lava: 'rgba(255,110,40,', crystal: 'rgba(150,255,190,', ocean: 'rgba(80,160,255,', desert: 'rgba(255,210,130,', ice: 'rgba(190,230,255,', forest: 'rgba(90,220,130,' };
  const gc = glowCols[s.kind] || 'rgba(140,180,255,';
  const g = c.createRadialGradient(x, y, r * 0.8, x, y, r * 1.45);
  g.addColorStop(0, gc + '0.28)'); g.addColorStop(1, gc + '0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.45, 0, 6.2832); c.fill();

  c.save();
  c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.clip();
  if (s.kind === 'ringed') {
    const pg = c.createLinearGradient(x - r, y - r, x + r, y + r);
    pg.addColorStop(0, '#9a6cff'); pg.addColorStop(0.55, '#6a3fd4'); pg.addColorStop(1, '#3d1f8f');
    c.fillStyle = pg; c.fillRect(x - r, y - r, r * 2, r * 2);
    c.fillStyle = 'rgba(255,255,255,0.20)';
    for (let i = 0; i < 5; i++) c.fillRect(x - r, y - r + i * r * 0.42 + rand() * 6, r * 2, r * 0.14);
  } else if (s.kind === 'gas') {
    const bands = ['#e8b06a', '#c97e3f', '#f4d19a', '#b45f2e', '#eec27f', '#a8542a'];
    bands.forEach((col, i) => { c.fillStyle = col; c.fillRect(x - r, y - r + (i * r * 2) / 6, r * 2, r / 3 + 2); });
    c.fillStyle = 'rgba(255,240,210,0.5)';
    c.beginPath(); c.ellipse(x + r * 0.3, y + r * 0.15, r * 0.34, r * 0.16, 0, 0, 6.2832); c.fill();
  } else if (s.kind === 'lava') {
    c.fillStyle = '#2a0f08'; c.fillRect(x - r, y - r, r * 2, r * 2);
    c.strokeStyle = '#ff7a26'; c.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      let px = x - r + rand() * r * 2, py = y - r + rand() * r * 2;
      c.moveTo(px, py);
      for (let j = 0; j < 4; j++) { px += (rand() - 0.5) * r * 0.7; py += (rand() - 0.5) * r * 0.7; c.lineTo(px, py); }
      c.stroke();
    }
    c.fillStyle = '#ffb43a';
    for (let i = 0; i < 7; i++) circle(c, x - r + rand() * r * 2, y - r + rand() * r * 2, 3 + rand() * 5, '#ffb43a');
  } else if (s.kind === 'crystal') {
    c.fillStyle = '#bfe8c8'; c.fillRect(x - r, y - r, r * 2, r * 2);
    for (let i = 0; i < 16; i++) {
      const px = x - r + rand() * r * 2, py = y - r + rand() * r * 2, s2 = 6 + rand() * 16;
      c.fillStyle = rand() > 0.5 ? 'rgba(70,190,130,0.65)' : 'rgba(230,255,240,0.8)';
      c.beginPath(); c.moveTo(px, py - s2); c.lineTo(px + s2 * 0.6, py + s2 * 0.5); c.lineTo(px - s2 * 0.6, py + s2 * 0.5); c.closePath(); c.fill();
    }
  } else if (s.kind === 'ocean') {
    c.fillStyle = '#1d5fb8'; c.fillRect(x - r, y - r, r * 2, r * 2);
    c.fillStyle = '#3fae6a';
    for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(x - r + rand() * r * 2, y - r + rand() * r * 2, 10 + rand() * 22, 7 + rand() * 13, rand() * 3, 0, 6.2832); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(x - r + rand() * r * 2, y - r + rand() * r * 2, 16 + rand() * 20, 5 + rand() * 6, 0, 0, 6.2832); c.fill(); }
  } else if (s.kind === 'desert') {
    c.fillStyle = '#e0a558'; c.fillRect(x - r, y - r, r * 2, r * 2);
    c.strokeStyle = 'rgba(160,95,35,0.7)'; c.lineWidth = 3;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x - r + rand() * r, y - r + i * r * 0.34, r * 0.8, 0.2, 2.2); c.stroke(); }
    c.fillStyle = 'rgba(120,70,30,0.5)';
    for (let i = 0; i < 4; i++) c.fillRect(x - r + rand() * r * 1.6, y - r + rand() * r * 1.8, 8, 5);
  } else if (s.kind === 'ice') {
    c.fillStyle = '#d9ecf7'; c.fillRect(x - r, y - r, r * 2, r * 2);
    for (let i = 0; i < 11; i++) {
      const px = x - r + rand() * r * 2, py = y - r + rand() * r * 2, cr = 4 + rand() * 11;
      circle(c, px, py, cr, 'rgba(150,190,220,0.75)');
      circle(c, px - cr * 0.25, py - cr * 0.25, cr * 0.6, 'rgba(245,252,255,0.9)');
    }
  } else if (s.kind === 'forest') {
    c.fillStyle = '#123d24'; c.fillRect(x - r, y - r, r * 2, r * 2);
    for (let i = 0; i < 42; i++) circle(c, x - r + rand() * r * 2, y - r + rand() * r * 2, 3 + rand() * 7, rand() > 0.4 ? 'rgba(40,120,60,0.85)' : 'rgba(90,180,100,0.7)');
    c.strokeStyle = 'rgba(90,200,255,0.55)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x - r * 0.7, y - r * 0.4); c.quadraticCurveTo(x, y + r * 0.1, x + r * 0.6, y + r * 0.55); c.stroke();
  }
  // terminator shadow
  const tg = c.createLinearGradient(x - r, y, x + r, y);
  tg.addColorStop(0, 'rgba(255,255,255,0.13)'); tg.addColorStop(0.55, 'rgba(0,0,0,0)'); tg.addColorStop(1, 'rgba(2,4,16,0.55)');
  c.fillStyle = tg; c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
  c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.strokeStyle = 'rgba(220,238,255,0.5)'; c.lineWidth = 1.5; c.stroke();
  if (s.kind === 'ringed') {
    c.save(); c.translate(x, y); c.rotate(-0.32);
    c.strokeStyle = 'rgba(210,230,255,0.9)'; c.lineWidth = 7;
    c.beginPath(); c.ellipse(0, 0, r * 1.75, r * 0.42, 0, 0, 6.2832); c.stroke();
    c.strokeStyle = 'rgba(150,190,255,0.55)'; c.lineWidth = 4;
    c.beginPath(); c.ellipse(0, 0, r * 2.05, r * 0.5, 0, 0, 6.2832); c.stroke();
    c.restore();
  }
  if (s.charted) {
    c.fillStyle = '#7dffb0'; c.font = 'bold 15px Verdana'; c.textAlign = 'center';
    c.fillText('✓', x, y - r - 10);
  }
}

function drawStation(c, s, t) {
  const { x, y } = s;
  c.save(); c.translate(x, y);
  c.strokeStyle = '#9fc4ee'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-52, 0); c.lineTo(52, 0); c.moveTo(0, -40); c.lineTo(0, 40); c.stroke();
  c.fillStyle = '#2c4f83'; c.strokeStyle = '#cfe4ff'; c.lineWidth = 2;
  c.beginPath(); c.arc(0, 0, 22, 0, 6.2832); c.fill(); c.stroke();
  c.fillStyle = '#ffd95e'; c.beginPath(); c.arc(0, 0, 9, 0, 6.2832); c.fill();
  for (const [px, py] of [[-52, 0], [52, 0], [0, -40], [0, 40]]) {
    c.fillStyle = '#3f6db3'; c.fillRect(px - 10, py - 8, 20, 16);
    c.strokeRect(px - 10, py - 8, 20, 16);
  }
  const blink = Math.sin(t * 3 + x) > 0 ? '#ff5e5e' : '#5e1d1d';
  for (const [px, py] of [[-52, -12], [52, -12], [0, -52]]) circle(c, px, py, 4, blink);
  c.strokeStyle = 'rgba(255,217,94,0.5)'; c.lineWidth = 2; c.setLineDash([6, 6]);
  c.beginPath(); c.arc(0, 0, 64, 0, 6.2832); c.stroke(); c.setLineDash([]);
  c.restore();
}

function drawWreck(c, s, t) {
  c.save(); c.translate(s.x, s.y); c.rotate(0.7);
  c.fillStyle = '#4a4238'; c.strokeStyle = '#a89a80'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-44, -10); c.lineTo(20, -16); c.lineTo(44, 4); c.lineTo(10, 14); c.lineTo(-30, 12); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#241d14'; c.fillRect(-14, -8, 20, 12);
  c.strokeStyle = '#6e6250'; c.beginPath(); c.moveTo(20, -16); c.lineTo(38, -34); c.stroke();
  const blink = Math.sin(t * 1.6 + s.y) > 0.4 ? '#ffb43a' : '#4a3208';
  circle(c, 38, -36, 3.5, blink);
  c.restore();
}

function drawWonder(c, s, t) {
  const { x, y, r } = s;
  if (s.kind === 'wonder-choir') {
    for (let i = 5; i >= 1; i--) {
      c.strokeStyle = `rgba(190,130,255,${0.16 + i * 0.1})`; c.lineWidth = 4;
      c.beginPath(); c.arc(x, y, r * (i / 5) + Math.sin(t * 1.5 + i) * 4, t * 0.3 + i, t * 0.3 + i + 4.2); c.stroke();
    }
    circle(c, x, y, 12, '#efe0ff'); circle(c, x, y, 6, '#ffffff');
  } else if (s.kind === 'wonder-leviathan') {
    c.save(); c.translate(x, y + Math.sin(t * 0.7) * 5); c.rotate(Math.sin(t * 0.4) * 0.06);
    c.fillStyle = 'rgba(170,230,255,0.5)'; c.strokeStyle = 'rgba(230,250,255,0.95)'; c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(-78, 6); c.quadraticCurveTo(-30, -34, 30, -22); c.quadraticCurveTo(72, -12, 84, 4);
    c.quadraticCurveTo(50, 22, 0, 20); c.quadraticCurveTo(-50, 18, -78, 6); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(84, 4); c.lineTo(112, -20); c.lineTo(104, 10); c.lineTo(114, 26); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-6, 18); c.lineTo(16, 44); c.lineTo(30, 16); c.closePath(); c.fill(); c.stroke();
    circle(c, -52, -4, 5, '#ffffff');
    c.restore();
  } else {
    c.save(); c.translate(x, y);
    c.strokeStyle = 'rgba(255,150,50,0.85)'; c.lineWidth = 3;
    c.beginPath(); c.arc(0, 0, r * 0.95, 0, 6.2832); c.stroke();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.2832 + t * 0.15;
      const px = Math.cos(a) * r * 0.95, py = Math.sin(a) * r * 0.95;
      c.save(); c.translate(px, py); c.rotate(a);
      c.fillStyle = i % 2 ? '#ff8c2e' : '#ffc46a';
      c.beginPath(); c.moveTo(0, -15); c.lineTo(8, 8); c.lineTo(-8, 8); c.closePath(); c.fill();
      c.restore();
    }
    circle(c, 0, 0, 14, '#3a1408'); circle(c, 0, 0, 8, '#ff9a3a');
    c.restore();
  }
  // wonder star marker
  c.fillStyle = '#ffd95e'; c.font = 'bold 20px Verdana'; c.textAlign = 'center';
  c.fillText('★', x, y - r - 16);
}

function drawSmall(c, s, t) {
  if (s.kind === 'asteroid') {
    const rand = rng(s.seed);
    for (let i = 0; i < 18; i++) {
      const px = s.x + (rand() - 0.5) * 150, py = s.y + (rand() - 0.5) * 100, rr = 3.5 + rand() * 8;
      c.fillStyle = '#6e5f45'; c.strokeStyle = '#c9b98f'; c.lineWidth = 1.2;
      c.beginPath();
      for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.2832 + rand() * 0.5; const vx = px + Math.cos(a) * rr * (0.7 + rand() * 0.5), vy = py + Math.sin(a) * rr * (0.7 + rand() * 0.5); if (k === 0) c.moveTo(vx, vy); else c.lineTo(vx, vy); }
      c.closePath(); c.fill(); c.stroke();
      circle(c, px - rr * 0.3, py - rr * 0.3, rr * 0.28, '#e8d9ae');
    }
  } else if (s.kind === 'beacon') {
    c.save(); c.translate(s.x, s.y);
    c.strokeStyle = '#9fc4ee'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, -22); c.lineTo(0, 22); c.moveTo(-16, 10); c.lineTo(16, 10); c.stroke();
    const on = Math.sin(t * 2.4) > 0;
    circle(c, 0, -26, on ? 8 : 5, on ? '#7dffb0' : '#1d4a2c');
    if (on) { c.strokeStyle = 'rgba(125,255,176,0.5)'; c.beginPath(); c.arc(0, -26, 18 + (t % 1) * 22, 0, 6.2832); c.stroke(); }
    c.restore();
  } else if (s.kind === 'comet') {
    c.save(); c.translate(s.x, s.y); c.rotate(-0.5);
    const g = c.createLinearGradient(0, 0, -130, 0);
    g.addColorStop(0, 'rgba(190,240,255,0.85)'); g.addColorStop(1, 'rgba(190,240,255,0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(0, -10); c.lineTo(-140, -26); c.lineTo(-140, 26); c.lineTo(0, 10); c.closePath(); c.fill();
    circle(c, 0, 0, 14, '#eafcff'); circle(c, -4, -3, 6, '#ffffff');
    c.restore();
  }
}

function drawShip(c, ship, t) {
  for (const tr of ship.trail) circle(c, tr.x, tr.y, 3 + tr.life * 5, `rgba(120,190,255,${tr.life * 0.35})`);
  c.save(); c.translate(ship.x, ship.y); c.rotate(ship.angle); c.scale(1.4, 1.4);
  if (ship.flame > 0.05) {
    const fl = 16 + ship.flame * 26 + Math.sin(t * 31) * 5;
    const g = c.createLinearGradient(-14, 0, -14 - fl, 0);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(0.4, '#ff9a3a'); g.addColorStop(1, 'rgba(255,90,40,0)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(-14, -6); c.lineTo(-14 - fl, 0); c.lineTo(-14, 6); c.closePath(); c.fill();
  }
  c.fillStyle = '#dfeaff'; c.strokeStyle = '#7fb2f2'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(24, 0); c.lineTo(-8, -13); c.lineTo(-16, -6); c.lineTo(-16, 6); c.lineTo(-8, 13); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#2c6fd4';
  c.beginPath(); c.moveTo(-4, -12); c.lineTo(-18, -22); c.lineTo(-14, -4); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-4, 12); c.lineTo(-18, 22); c.lineTo(-14, 4); c.closePath(); c.fill();
  circle(c, 6, 0, 6, '#4fc3ff'); circle(c, 8, -2, 2.5, '#ffffff');
  c.fillStyle = '#ffd95e'; c.fillRect(-15, -2, 6, 4);
  c.restore();
}

function drawDrone(c, d, t) {
  c.save(); c.translate(d.x, d.y); c.rotate(Math.atan2(d.vy, d.vx) || 0);
  c.fillStyle = '#ff5e5e'; c.strokeStyle = '#ffb0b0'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(13, 0); c.lineTo(-9, -8); c.lineTo(-5, 0); c.lineTo(-9, 8); c.closePath(); c.fill(); c.stroke();
  circle(c, 2, 0, 3, Math.sin(t * 6 + d.x) > 0 ? '#ffffff' : '#7a1010');
  c.restore();
}

export function drawWorld(ctx, state, cam) {
  if (!nebula) buildNebula();
  const t = state.time;
  ctx.drawImage(nebula, 0, 0);
  const sx = (wx, f) => (wx - cam.x * f) * cam.zoom + 640;
  const sy = (wy, f) => (wy - cam.y * f) * cam.zoom + 360;
  // parallax stars
  for (const st of state.world.starsFar) {
    const px = ((st.x - cam.x * 0.35) % 1400 + 1400) % 1400 - 60;
    const py = ((st.y - cam.y * 0.35) % 840 + 840) % 840 - 60;
    ctx.globalAlpha = 0.45 + 0.3 * Math.sin(t * 1.3 + st.tw);
    circle(ctx, px, py, st.r, '#bcd6ff');
  }
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(640, 360); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y);
  for (const st of state.world.starsNear) {
    ctx.globalAlpha = 0.6 + 0.35 * Math.sin(t * 1.8 + st.tw);
    circle(ctx, st.x, st.y, st.r, '#ffffff');
  }
  ctx.globalAlpha = 1;
  // sector tints + names
  for (const sec of SECTORS) {
    ctx.fillStyle = sec.tint; ctx.fillRect(sec.x, sec.y, sec.w, sec.h);
    ctx.fillStyle = 'rgba(190,220,255,0.55)'; ctx.font = 'bold 26px Verdana'; ctx.textAlign = 'left';
    ctx.fillText(sec.name.toUpperCase(), sec.x + 26, sec.y + 44);
  }
  // hazard zones
  for (const h of HAZARDS) {
    const safe = state.lanes.includes(h.id);
    ctx.fillStyle = h.color; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = safe ? 'rgba(90,255,150,0.7)' : 'rgba(255,120,120,0.55)'; ctx.lineWidth = 2.5; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, 6.2832); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = safe ? '#7dffb0' : '#ffb0b0'; ctx.font = 'bold 17px Verdana'; ctx.textAlign = 'center';
    ctx.fillText(safe ? `${h.name} — SAFE LANE` : h.name.toUpperCase(), h.x, h.y - h.r - 12);
  }
  // routes
  ctx.strokeStyle = 'rgba(130,180,240,0.4)'; ctx.lineWidth = 2; ctx.setLineDash([7, 7]);
  for (const [a, b] of ROUTES) {
    const A = state.world.byId[a], B = state.world.byId[b];
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
  }
  ctx.setLineDash([]);
  // safe lanes (bright green) once unlocked
  ctx.strokeStyle = 'rgba(90,255,150,0.85)'; ctx.lineWidth = 3.5;
  if (state.lanes.includes('deep')) {
    const A = state.world.byId.corvidae, B = state.world.byId.choir;
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(480, 260, B.x, B.y); ctx.stroke();
  }
  if (state.lanes.includes('ember')) {
    const A = state.world.byId.anselm, B = state.world.byId.kestrel;
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(2300, 900, B.x, B.y); ctx.stroke();
  }
  // sites
  for (const s of state.world.sites) {
    if (s.kind === 'station') drawStation(ctx, s, t);
    else if (s.kind === 'wreck') drawWreck(ctx, s, t);
    else if (s.kind.startsWith('wonder')) drawWonder(ctx, s, t);
    else if (['asteroid', 'beacon', 'comet'].includes(s.kind)) drawSmall(ctx, s, t);
    else drawPlanet(ctx, s, t);
  }
  // scan ring on target
  if (state.scanTarget) {
    const s = state.world.byId[state.scanTarget];
    ctx.strokeStyle = '#4fc3ff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 22, -1.5708, -1.5708 + state.scan * 6.2832); ctx.stroke();
    ctx.strokeStyle = 'rgba(79,195,255,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 22, 0, 6.2832); ctx.stroke();
  }
  for (const d of state.world.drones) drawDrone(ctx, d, t);
  drawShip(ctx, state.ship, t);
  // nearby labels (only within view, big enough to read)
  ctx.font = 'bold 16px Verdana'; ctx.textAlign = 'center';
  for (const s of state.world.sites) {
    const d = Math.hypot(state.ship.x - s.x, state.ship.y - s.y);
    if (d > 520) continue;
    ctx.fillStyle = 'rgba(4,10,26,0.65)';
    const w = ctx.measureText(s.name).width + 14;
    ctx.fillRect(s.x - w / 2, s.y + s.r + 8, w, 24);
    ctx.fillStyle = s.wonder ? '#ffd95e' : '#eaf2ff';
    ctx.fillText(s.name, s.x, s.y + s.r + 26);
  }
  ctx.restore();
}

// --- full star map overlay ---
const LABELS = { // dx, dy, align — hand-tuned so nothing overlaps or clips
  meridian: [0, 34, 'center'], vesperine: [0, 34, 'center'], halcyon: [0, 36, 'center'], shards: [-8, -18, 'right'],
  corvidae: [0, -18, 'center'], frostmere: [0, -20, 'center'], beacon: [12, 6, 'left'], choir: [0, -20, 'center'],
  pale: [0, 34, 'center'], verdance: [0, -20, 'center'], tessell: [0, 34, 'center'], anselm: [0, -18, 'center'],
  leviathan: [0, -20, 'center'], sirocco: [0, 34, 'center'], cinderfall: [0, -20, 'center'], kestrel: [0, 34, 'center'],
  ilya: [0, 30, 'center'], crown: [-10, -20, 'right'],
};
export function drawMap(ctx, state) {
  ctx.fillStyle = 'rgba(3,8,22,0.97)'; ctx.fillRect(0, 64, 1280, 656);
  const mx = 70, my = 140, mw = 1140, mh = 468;
  const X = (wx) => mx + (wx / WORLD.w) * mw;
  const Y = (wy) => my + (wy / WORLD.h) * mh;
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 25px Verdana'; ctx.textAlign = 'left';
  ctx.fillText('STAR MAP — 18 SITES · 4 SECTORS · 3 WONDERS', mx, 100);
  ctx.fillStyle = '#8fc3ff'; ctx.font = 'bold 14px Verdana';
  ctx.fillText(`Charted ${state.world.sites.filter((s) => s.charted).length}/18 · Wonders ${state.wonders}/3 · Press M to close`, mx, 124);
  for (const sec of SECTORS) {
    ctx.fillStyle = sec.tint; ctx.fillRect(X(sec.x), Y(sec.y), (sec.w / WORLD.w) * mw, (sec.h / WORLD.h) * mh);
    ctx.strokeStyle = 'rgba(120,170,240,0.35)'; ctx.strokeRect(X(sec.x), Y(sec.y), (sec.w / WORLD.w) * mw, (sec.h / WORLD.h) * mh);
    ctx.fillStyle = 'rgba(200,225,255,0.8)'; ctx.font = 'bold 15px Verdana';
    ctx.fillText(sec.name.toUpperCase(), X(sec.x) + 10, Y(sec.y) + 22);
  }
  ctx.save(); ctx.beginPath(); ctx.rect(mx, my, mw, mh); ctx.clip();
  for (const h of HAZARDS) {
    ctx.fillStyle = h.color; ctx.beginPath(); ctx.arc(X(h.x), Y(h.y), (h.r / WORLD.w) * mw, 0, 6.2832); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(130,180,240,0.5)'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 5]);
  for (const [a, b] of ROUTES) {
    const A = state.world.byId[a], B = state.world.byId[b];
    ctx.beginPath(); ctx.moveTo(X(A.x), Y(A.y)); ctx.lineTo(X(B.x), Y(B.y)); ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(90,255,150,0.9)'; ctx.lineWidth = 3;
  if (state.lanes.includes('deep')) { const A = state.world.byId.corvidae, B = state.world.byId.choir; ctx.beginPath(); ctx.moveTo(X(A.x), Y(A.y)); ctx.quadraticCurveTo(X(480), Y(260), X(B.x), Y(B.y)); ctx.stroke(); }
  if (state.lanes.includes('ember')) { const A = state.world.byId.anselm, B = state.world.byId.kestrel; ctx.beginPath(); ctx.moveTo(X(A.x), Y(A.y)); ctx.quadraticCurveTo(X(2300), Y(900), X(B.x), Y(B.y)); ctx.stroke(); }
  ctx.font = 'bold 13.5px Verdana';
  for (const s of state.world.sites) {
    const px = X(s.x), py = Y(s.y);
    const col = s.wonder ? '#ffd95e' : s.kind === 'station' ? '#7dffb0' : s.kind === 'wreck' ? '#ffb43a' : '#9fd0ff';
    circle(ctx, px, py, s.wonder ? 8 : 6, col);
    if (s.charted) { ctx.strokeStyle = '#7dffb0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(px, py, 11, 0, 6.2832); ctx.stroke(); }
    if (s.wonder) { ctx.fillStyle = '#ffd95e'; ctx.textAlign = 'center'; ctx.fillText('★', px, py - 13); }
    const [dx, dy, align] = LABELS[s.id] || [0, 26, 'center'];
    ctx.textAlign = align;
    ctx.fillStyle = 'rgba(3,8,22,0.75)';
    const w = ctx.measureText(s.name).width + 8;
    const lx = align === 'center' ? px + dx - w / 2 : align === 'right' ? px + dx - w : px + dx;
    ctx.fillRect(lx, py + dy - 12, w, 17);
    ctx.fillStyle = s.charted ? '#c9ffe0' : '#eaf2ff';
    ctx.fillText(s.name, px + dx, py + dy + 1);
  }
  // ship marker
  const spx = X(state.ship.x), spy = Y(state.ship.y);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(spx, spy - 10); ctx.lineTo(spx + 7, spy + 7); ctx.lineTo(spx - 7, spy + 7); ctx.closePath(); ctx.fill();
  ctx.font = 'bold 12px Verdana'; ctx.textAlign = 'center'; ctx.fillText('YOU', spx, spy + 22);
  // legend
  const lx = mx, ly = my + mh + 14;
  ctx.textAlign = 'left'; ctx.font = 'bold 13px Verdana';
  const items = [['#ffd95e', '★ Wonder'], ['#7dffb0', 'Dock / charted ring'], ['#ffb43a', 'Wreck'], ['#9fd0ff', 'Planet / site'], ['rgba(90,255,150,0.9)', 'Safe lane']];
  let cx = lx;
  for (const [col, txt] of items) {
    ctx.fillStyle = col; ctx.fillRect(cx, ly - 10, 14, 10);
    ctx.fillStyle = '#eaf2ff'; ctx.fillText(txt, cx + 20, ly);
    cx += 26 + ctx.measureText(txt).width + 26;
  }
  ctx.fillStyle = '#ffb0b0';
  ctx.fillText('Shaded circles: radiation belt (Deep Quiet) and ion storm (Ember Veil).', lx, ly + 22);
}

export function drawMinimap(ctx, state) {
  const w = 196, h = 128;
  ctx.clearRect(0, 0, w, h);
  const X = (wx) => (wx / WORLD.w) * w, Y = (wy) => (wy / WORLD.h) * h;
  for (const sec of SECTORS) { ctx.fillStyle = sec.tint; ctx.fillRect(X(sec.x), Y(sec.y), (sec.w / WORLD.w) * w, (sec.h / WORLD.h) * h); }
  for (const s of state.world.sites) {
    circle(ctx, X(s.x), Y(s.y), s.wonder ? 3.4 : 2.2, s.wonder ? '#ffd95e' : s.charted ? '#7dffb0' : '#9fd0ff');
  }
  circle(ctx, X(state.ship.x), Y(state.ship.y), 3.6, '#ffffff');
  ctx.fillStyle = '#8fc3ff'; ctx.font = 'bold 9px Verdana'; ctx.textAlign = 'left';
  ctx.fillText('SECTOR MAP · M', 5, 11);
}
