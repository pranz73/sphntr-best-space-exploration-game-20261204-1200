// render.js — draws the star field, planets, ship, hazards, map and minimap.

import { WORLD_W, WORLD_H, sectorName } from "./world.js";
import { speedOf } from "./ship.js";

export function drawScene(ctx, state, W, H) {
  const cam = cameraOf(state, W, H);
  ctx.fillStyle = "#050816";
  ctx.fillRect(0, 0, W, H);
  drawNebula(ctx, cam, W, H);
  drawStars(ctx, state, cam, W, H);
  drawHazards(ctx, state, cam);
  drawRoutes(ctx, state, cam);
  drawRocks(ctx, state, cam, W, H);
  for (const site of state.world.sites) drawSite(ctx, state, site, cam);
  drawDrones(ctx, state, cam);
  drawParticles(ctx, state, cam);
  drawShip(ctx, state, cam);
  drawScanRing(ctx, state, cam);
  drawEdgeArrows(ctx, state, cam, W, H);
  drawTopStrip(ctx, state, W);
  if (state.mapOpen) drawStarMap(ctx, state, W, H);
}

function cameraOf(state, W, H) {
  const s = state.ship;
  return {
    x: Math.max(0, Math.min(WORLD_W - W, s.x - W / 2)),
    y: Math.max(0, Math.min(WORLD_H - H, s.y - H / 2)),
  };
}

function drawNebula(ctx, cam, W, H) {
  const blobs = [
    { x: 1500, y: 1000, r: 520, c: "rgba(88,60,180,0.16)" },
    { x: 3000, y: 1800, r: 620, c: "rgba(20,110,160,0.14)" },
    { x: 3600, y: 900, r: 460, c: "rgba(180,60,140,0.12)" },
    { x: 900, y: 2300, r: 420, c: "rgba(30,150,120,0.10)" },
  ];
  for (const b of blobs) {
    const g = ctx.createRadialGradient(b.x - cam.x, b.y - cam.y, 0, b.x - cam.x, b.y - cam.y, b.r);
    g.addColorStop(0, b.c);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
}

function drawStars(ctx, state, cam, W, H) {
  for (const st of state.world.stars) {
    const x = st.x - cam.x, y = st.y - cam.y;
    if (x < -4 || y < -4 || x > W + 4 || y > H + 4) continue;
    const tw = 0.55 + 0.45 * Math.sin(state.time * 1.6 + st.tw);
    ctx.fillStyle = `rgba(210,230,255,${0.35 + 0.5 * tw})`;
    ctx.beginPath();
    ctx.arc(x, y, st.r, 0, 6.283);
    ctx.fill();
  }
}

function drawHazards(ctx, state, cam) {
  for (const h of state.world.hazards) {
    const x = h.x - cam.x, y = h.y - cam.y;
    const g = ctx.createRadialGradient(x, y, h.r * 0.2, x, y, h.r);
    if (h.kind === "radiation") { g.addColorStop(0, "rgba(255,90,60,0.20)"); g.addColorStop(1, "rgba(255,90,60,0)"); }
    else { g.addColorStop(0, "rgba(120,200,255,0.16)"); g.addColorStop(1, "rgba(120,200,255,0)"); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, h.r, 0, 6.283); ctx.fill();
    ctx.strokeStyle = h.kind === "radiation" ? "rgba(255,120,90,0.55)" : "rgba(140,210,255,0.5)";
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(x, y, h.r, 0, 6.283); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = h.kind === "radiation" ? "#ffb09a" : "#bfe6ff";
    ctx.font = "bold 15px Verdana";
    ctx.textAlign = "center";
    ctx.fillText("⚠ " + h.label, x, y - h.r + 24);
  }
}

function drawRoutes(ctx, state, cam) {
  for (const r of state.world.routes) {
    const known = r.a.scanned || r.b.scanned || r.a.id === "home" || r.b.id === "home";
    ctx.strokeStyle = r.shortcut ? "rgba(87,230,169,0.8)" : known ? "rgba(120,170,255,0.35)" : "rgba(120,170,255,0.12)";
    ctx.lineWidth = r.shortcut ? 2.5 : 1.4;
    ctx.setLineDash(r.shortcut ? [] : [6, 7]);
    ctx.beginPath();
    ctx.moveTo(r.a.x - cam.x, r.a.y - cam.y);
    ctx.lineTo(r.b.x - cam.x, r.b.y - cam.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawRocks(ctx, state, cam, W, H) {
  ctx.fillStyle = "#5a6b8c";
  for (const rock of state.world.rocks) {
    const x = rock.x - cam.x, y = rock.y - cam.y;
    if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = rock.a + (i / 6) * 6.283;
      const rr = rock.r * (0.75 + 0.25 * Math.sin(a * 3));
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function drawSite(ctx, state, site, cam) {
  const x = site.x - cam.x, y = site.y - cam.y;
  if (x < -220 || y < -220 || x > 1200 || y > 900) return;
  const pulse = 1 + 0.05 * Math.sin(state.time * 2 + site.x);
  if (!site.scanned && site.kind !== "station") {
    ctx.strokeStyle = "rgba(255,212,121,0.5)";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, y, site.r * 1.25 * pulse, 0, 6.283); ctx.stroke();
  }
  if (site.kind === "station") drawStation(ctx, x, y, site, state.time);
  else if (site.kind === "wreck") drawWreck(ctx, x, y, site);
  else if (site.kind === "anomaly") drawAnomaly(ctx, x, y, site, state.time);
  else drawPlanet(ctx, x, y, site);
  ctx.fillStyle = site.scanned ? "#9fd8a9" : "#ffffff";
  ctx.font = "bold 16px Verdana";
  ctx.textAlign = "center";
  const tag = site.effect === "wonder" ? "★ " : "";
  const label = tag + site.name + (site.scanned ? " ✓" : "");
  const labelY = y + site.r + (state.scanTarget === site.id ? 56 : 26);
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = "rgba(4,10,28,0.78)";
  ctx.fillRect(x - tw / 2 - 7, labelY - 17, tw + 14, 24);
  ctx.fillStyle = site.scanned ? "#9fd8a9" : "#ffffff";
  ctx.fillText(label, x, labelY);
  if (!site.scanned && site.kind !== "station") {
    ctx.fillStyle = "#ffd479";
    ctx.font = "12px Verdana";
    ctx.fillText("UNSCANNED — hold E to scan", x, labelY + 18);
  }
}

function drawPlanet(ctx, x, y, site) {
  const r = site.r;
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.15, x, y, r);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.25, site.color);
  g.addColorStop(1, shade(site.color, 0.35));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.clip();
  ctx.fillStyle = "rgba(0,0,0,0.14)";
  if (site.kind === "gas") {
    for (let i = -2; i <= 2; i++) ctx.fillRect(x - r, y + i * r * 0.32 - 4, r * 2, 8);
    ctx.fillStyle = "rgba(255,120,80,0.55)";
    ctx.beginPath(); ctx.ellipse(x + r * 0.3, y + r * 0.25, r * 0.3, r * 0.16, 0, 0, 6.283); ctx.fill();
  } else if (site.kind === "lava") {
    ctx.strokeStyle = "rgba(255,220,120,0.85)";
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(x - r + i * r * 0.4, y - r * 0.5);
      ctx.lineTo(x - r * 0.6 + i * r * 0.4, y);
      ctx.lineTo(x - r * 0.8 + i * r * 0.4, y + r * 0.55);
      ctx.stroke();
    }
  } else if (site.kind === "ocean") {
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(x - r * 0.4 + i * r * 0.28, y - r * 0.2 + (i % 2) * r * 0.4, r * 0.24, r * 0.1, 0.3, 0, 6.283); ctx.fill();
    }
  } else if (site.kind === "ice") {
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.78, r * 0.55, r * 0.22, 0, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.8, r * 0.5, r * 0.2, 0, 0, 6.283); ctx.fill();
  } else if (site.kind === "crystal") {
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    for (let i = 0; i < 6; i++) {
      const cx = x - r * 0.6 + i * r * 0.24;
      ctx.beginPath();
      ctx.moveTo(cx, y + r * 0.4); ctx.lineTo(cx + 6, y - r * 0.25); ctx.lineTo(cx + 12, y + r * 0.4);
      ctx.fill();
    }
  }
  ctx.restore();
  if (site.kind === "ringed") {
    ctx.strokeStyle = "rgba(240,220,255,0.85)";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.65, r * 0.42, -0.28, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = "rgba(200,170,255,0.5)";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.5, -0.28, 0, 6.283); ctx.stroke();
  }
}

function drawStation(ctx, x, y, site, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 0.4) * 0.06);
  ctx.fillStyle = "#2b4a7d";
  ctx.fillRect(-40, -10, 80, 20);
  ctx.fillStyle = "#9fd8ff";
  ctx.fillRect(-46, -26, 14, 52);
  ctx.fillRect(32, -26, 14, 52);
  ctx.fillStyle = "#d7e6ff";
  ctx.beginPath(); ctx.arc(0, 0, 17, 0, 6.283); ctx.fill();
  ctx.fillStyle = "#ffd479";
  ctx.beginPath(); ctx.arc(0, 0, 7, 0, 6.283); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#ffd479";
  ctx.font = "bold 12px Verdana";
  ctx.textAlign = "center";
  ctx.fillText("DOCK · press F", x, y - 42);
}

function drawWreck(ctx, x, y, site) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.7);
  ctx.fillStyle = "#8a93a5";
  ctx.beginPath();
  ctx.moveTo(-34, 0); ctx.lineTo(10, -13); ctx.lineTo(36, 0); ctx.lineTo(10, 13); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#5a6376";
  ctx.fillRect(-8, -22, 18, 10);
  ctx.restore();
  ctx.fillStyle = "#ff6b6b";
  ctx.beginPath(); ctx.arc(x + 20, y - 14, 3.4, 0, 6.283); ctx.fill();
}

function drawAnomaly(ctx, x, y, site, time) {
  for (let i = 0; i < 3; i++) {
    const r = site.r * (0.45 + i * 0.3) * (1 + 0.07 * Math.sin(time * 2.4 + i * 2));
    ctx.strokeStyle = `rgba(255,159,243,${0.75 - i * 0.2})`;
    ctx.lineWidth = 3 - i * 0.6;
    ctx.beginPath(); ctx.arc(x, y, r, time * (0.4 + i * 0.2), time * (0.4 + i * 0.2) + 4.6); ctx.stroke();
  }
  const g = ctx.createRadialGradient(x, y, 0, x, y, site.r * 0.5);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.4, "#ff9ff3");
  g.addColorStop(1, "rgba(255,159,243,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, site.r * 0.5, 0, 6.283); ctx.fill();
}

function drawDrones(ctx, state, cam) {
  for (const d of state.drones) {
    const x = d.x - cam.x, y = d.y - cam.y;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(d.spin);
    ctx.strokeStyle = "#ff6b6b";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-11, -11); ctx.lineTo(11, 11); ctx.moveTo(11, -11); ctx.lineTo(-11, 11);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#ff6b6b";
    ctx.beginPath(); ctx.arc(x, y, 4, 0, 6.283); ctx.fill();
  }
}

function drawParticles(ctx, state, cam) {
  for (const p of state.particles) {
    ctx.fillStyle = `rgba(255,${170 + Math.round(p.life * 80)},80,${Math.min(1, p.life * 1.8)})`;
    ctx.beginPath();
    ctx.arc(p.x - cam.x, p.y - cam.y, p.r, 0, 6.283);
    ctx.fill();
  }
}

function drawShip(ctx, state, cam) {
  const s = state.ship;
  const x = s.x - cam.x, y = s.y - cam.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(s.angle);
  ctx.scale(1.4, 1.4);
  if (s.thrusting) {
    const fl = 16 + 9 * Math.sin(state.time * 34);
    const g = ctx.createLinearGradient(-14, 0, -14 - fl, 0);
    g.addColorStop(0, "#fff3b0");
    g.addColorStop(0.5, "#ffb347");
    g.addColorStop(1, "rgba(255,90,60,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-13, -5); ctx.lineTo(-14 - fl, 0); ctx.lineTo(-13, 5); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#e8f2ff";
  ctx.beginPath();
  ctx.moveTo(20, 0); ctx.lineTo(-8, -11); ctx.lineTo(-14, -5); ctx.lineTo(-14, 5); ctx.lineTo(-8, 11); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#4db8e8";
  ctx.beginPath();
  ctx.moveTo(4, -6); ctx.lineTo(-12, -16); ctx.lineTo(-6, -4); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4, 6); ctx.lineTo(-12, 16); ctx.lineTo(-6, 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd479";
  ctx.beginPath(); ctx.arc(6, 0, 4.4, 0, 6.283); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 12px Verdana";
  ctx.textAlign = "center";
  ctx.fillText("SS DRIFTWARD", x, y - 26);
  if (s.shield) {
    ctx.strokeStyle = "rgba(87,230,169,0.6)";
    ctx.beginPath(); ctx.arc(x, y, 27, 0, 6.283); ctx.stroke();
  }
}

function drawScanRing(ctx, state, cam) {
  if (!state.scanTarget) return;
  const site = state.world.byId[state.scanTarget];
  if (!site) return;
  const x = site.x - cam.x, y = site.y - cam.y;
  const r = site.r + 26;
  ctx.strokeStyle = "rgba(255,212,121,0.35)";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.stroke();
  ctx.strokeStyle = "#ffd479";
  ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + state.scanProgress * 6.283); ctx.stroke();
  ctx.fillStyle = "#ffd479";
  ctx.font = "bold 15px Verdana";
  ctx.textAlign = "center";
  ctx.fillText(`SCANNING ${Math.round(state.scanProgress * 100)}%`, x, y - r - 12);
  const s = state.ship;
  ctx.strokeStyle = "rgba(255,212,121,0.45)";
  ctx.setLineDash([4, 5]);
  ctx.beginPath();
  ctx.moveTo(s.x - cam.x, s.y - cam.y);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawEdgeArrows(ctx, state, cam, W, H) {
  const placed = [];
  for (const site of state.world.sites) {
    const x = site.x - cam.x, y = site.y - cam.y;
    if (x >= 0 && x <= W && y >= 0 && y <= H) continue;
    const cx = Math.max(26, Math.min(W - 26, x));
    const cy = Math.max(48, Math.min(H - 26, y));
    if (placed.some((p) => Math.hypot(p.x - cx, p.y - cy) < 52)) continue;
    placed.push({ x: cx, y: cy });
    const a = Math.atan2(y - cy, x - cx);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.fillStyle = site.scanned ? "rgba(159,216,169,0.8)" : "rgba(255,212,121,0.9)";
    ctx.beginPath();
    ctx.moveTo(11, 0); ctx.lineTo(-7, -6); ctx.lineTo(-7, 6); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#cfe4ff";
    ctx.font = "10px Verdana";
    ctx.textAlign = "center";
    ctx.fillText(site.name.split(" ")[0], cx, cy + 20);
  }
}

function drawTopStrip(ctx, state, W) {
  const s = state.ship;
  ctx.fillStyle = "rgba(4,10,28,0.82)";
  ctx.fillRect(0, 0, W, 34);
  ctx.fillStyle = "#9fd8ff";
  ctx.font = "bold 15px Verdana";
  ctx.textAlign = "left";
  ctx.fillText(`SECTOR: ${sectorName(s.x, s.y).toUpperCase()}`, 12, 22);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(`SPEED ${speedOf(s)}`, 300, 22);
  ctx.fillStyle = s.fuel < 25 ? "#ff8a7a" : "#ffd479";
  ctx.fillText(`FUEL ${Math.ceil(s.fuel)}`, 430, 22);
  ctx.fillStyle = state.inRadiation ? "#ff8a7a" : "#57e6a9";
  ctx.fillText(state.inRadiation ? "⚠ RADIATION — HULL DRAINING" : `HULL ${Math.ceil(s.hull)}`, 560, 22);
  ctx.fillStyle = "#cfe4ff";
  ctx.textAlign = "right";
  ctx.fillText(state.mapOpen ? "M: CLOSE MAP" : "M: STAR MAP", W - 12, 22);
}

export function drawStarMap(ctx, state, W, H) {
  ctx.fillStyle = "rgba(3,7,20,0.94)";
  ctx.fillRect(24, 48, W - 48, H - 76);
  ctx.strokeStyle = "#26509c";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 48, W - 48, H - 76);
  const mx = (x) => 44 + (x / WORLD_W) * (W - 88);
  const my = (y) => 92 + (y / WORLD_H) * (H - 150);
  ctx.fillStyle = "#9fd8ff";
  ctx.font = "bold 22px Verdana";
  ctx.textAlign = "left";
  ctx.fillText("STAR MAP — THE QUIET DARK", 44, 80);
  ctx.fillStyle = "#8fb3e8";
  ctx.font = "13px Verdana";
  ctx.fillText("Gold ring = unscanned · green tick = charted · ★ = Wonder · green line = safe lane", 44, 100);
  for (const r of state.world.routes) {
    ctx.strokeStyle = r.shortcut ? "#57e6a9" : "rgba(120,170,255,0.4)";
    ctx.lineWidth = r.shortcut ? 2.6 : 1.4;
    ctx.beginPath();
    ctx.moveTo(mx(r.a.x), my(r.a.y));
    ctx.lineTo(mx(r.b.x), my(r.b.y));
    ctx.stroke();
  }
  for (const h of state.world.hazards) {
    ctx.strokeStyle = h.kind === "radiation" ? "rgba(255,120,90,0.7)" : "rgba(140,210,255,0.6)";
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.ellipse(mx(h.x), my(h.y), (h.r / WORLD_W) * (W - 88), (h.r / WORLD_H) * (H - 150), 0, 0, 6.283);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const site of state.world.sites) {
    const x = mx(site.x), y = my(site.y);
    ctx.fillStyle = site.color;
    ctx.beginPath(); ctx.arc(x, y, site.kind === "station" ? 6 : 8, 0, 6.283); ctx.fill();
    if (!site.scanned && site.kind !== "station") {
      ctx.strokeStyle = "#ffd479";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 12, 0, 6.283); ctx.stroke();
    }
    ctx.fillStyle = site.scanned ? "#9fd8a9" : "#ffffff";
    ctx.font = "bold 12.5px Verdana";
    ctx.textAlign = "center";
    ctx.fillText((site.effect === "wonder" ? "★ " : "") + site.name + (site.scanned ? " ✓" : ""), x, y - 15);
  }
  const s = state.ship;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(mx(s.x), my(s.y), 5, 0, 6.283);
  ctx.fill();
  ctx.strokeStyle = "#ffd479";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(mx(s.x), my(s.y), 10 + 2 * Math.sin(state.time * 4), 0, 6.283); ctx.stroke();
  ctx.fillStyle = "#ffd479";
  ctx.font = "bold 12px Verdana";
  ctx.fillText("YOU", mx(s.x), my(s.y) + 24);
}

export function drawMinimap(ctx, state, W, H) {
  ctx.fillStyle = "#050816";
  ctx.fillRect(0, 0, W, H);
  const mx = (x) => (x / WORLD_W) * W;
  const my = (y) => (y / WORLD_H) * H;
  ctx.strokeStyle = "rgba(120,170,255,0.3)";
  for (const r of state.world.routes) {
    ctx.beginPath();
    ctx.moveTo(mx(r.a.x), my(r.a.y));
    ctx.lineTo(mx(r.b.x), my(r.b.y));
    ctx.stroke();
  }
  for (const site of state.world.sites) {
    ctx.fillStyle = site.scanned ? "#57e6a9" : site.color;
    ctx.beginPath(); ctx.arc(mx(site.x), my(site.y), 3.4, 0, 6.283); ctx.fill();
  }
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(mx(state.ship.x), my(state.ship.y), 3.6, 0, 6.283); ctx.fill();
  ctx.strokeStyle = "#ffd479";
  ctx.beginPath(); ctx.arc(mx(state.ship.x), my(state.ship.y), 6.5, 0, 6.283); ctx.stroke();
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `rgb(${r},${g},${b})`;
}
