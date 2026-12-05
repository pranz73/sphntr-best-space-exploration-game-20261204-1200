// scan.js — scanning sites, discoveries, docking, hazards and rogue drones.

import { playPing, playChime, playAlarm } from "./audio.js";

export const SCAN_RANGE = 190;

export function nearestSite(state) {
  const s = state.ship;
  let best = null, bestD = Infinity;
  for (const site of state.world.sites) {
    const d = Math.hypot(site.x - s.x, site.y - s.y);
    if (d < bestD) { bestD = d; best = site; }
  }
  return { site: best, dist: bestD };
}

export function addLog(state, text) {
  state.log.unshift({ sol: Math.floor(state.sol), text });
  if (state.log.length > 7) state.log.pop();
}

export function updateScan(state, input, dt) {
  const { site, dist } = nearestSite(state);
  state.nearSite = site;
  state.nearDist = dist;
  const wantsScan = input.keys.has("e") || input.mouseDown;
  const inRange = site && dist < SCAN_RANGE + site.r && !site.scanned && site.kind !== "station";
  if (wantsScan && inRange && !state.card) {
    if (state.scanTarget !== site.id) { state.scanTarget = site.id; state.scanProgress = 0; playPing(); }
    state.scanProgress += dt / 1.6;
    if (state.scanProgress >= 1) {
      state.scanProgress = 0;
      state.scanTarget = null;
      completeDiscovery(state, site);
    }
  } else if (state.scanTarget && (!site || site.id !== state.scanTarget || !inRange)) {
    state.scanProgress = Math.max(0, state.scanProgress - dt * 0.8);
    if (state.scanProgress === 0) state.scanTarget = null;
  }
  if (input.keys.has("f") && site && site.kind === "station" && dist < SCAN_RANGE + site.r) {
    dock(state, site);
    input.keys.delete("f");
  }
}

export function completeDiscovery(state, site) {
  site.scanned = true;
  state.discoveries += 1;
  playChime();
  let effectText = "";
  if (site.effect === "samples") {
    state.ship.samples += site.amount;
    effectText = `+${site.amount} samples secured in the hold.`;
  } else if (site.effect === "shield") {
    state.ship.shield = true;
    state.ship.maxHull = 130;
    state.ship.hull = Math.min(130, state.ship.hull + 30);
    effectText = "Heat-shield blueprint fitted: hull capacity 130, +30 repaired.";
  } else if (site.effect === "shortcut") {
    for (const r of state.world.routes) {
      if ((r.a.id === "wreck" && r.b.id === "choir") || (r.a.id === "wreck" && r.b.id === "halcyon")) r.shortcut = true;
    }
    state.ship.samples += 2;
    effectText = "Safe lane charted through the ion belt. +2 salvage samples.";
  } else if (site.effect === "wonder") {
    state.wonders += 1;
    state.ship.samples += site.amount;
    effectText = `WONDER CHARTED ${state.wonders} / 3 · +${site.amount} samples.`;
    if (state.wonders >= 3) effectText += " Now bring the charts home to Port Meridian.";
  }
  addLog(state, `${site.name} — ${site.finding.split(".")[0]}.`);
  state.card = { name: site.name, text: site.finding, effect: effectText, kind: site.effect === "wonder" ? "★ WONDER CHARTED" : "DISCOVERY" };
  state.cardTimer = 0;
}

export function dock(state, site) {
  const s = state.ship;
  const sold = s.samples;
  s.samples = 0;
  s.fuel = 100;
  s.hull = s.maxHull;
  playChime();
  addLog(state, `Docked at ${site.name}: fuel full, hull patched, ${sold} samples sold.`);
  state.banner = `Docked at ${site.name} — refuelled, repaired, ${sold} samples sold.`;
  state.bannerTimer = 3.2;
  if (site.id === "home" && state.wonders >= 3 && !state.won) {
    state.won = true;
    state.banner = `THE QUIET DARK IS CHARTED — 3 Wonders logged in ${Math.floor(state.sol)} sols. You win! Press R to drift again.`;
    state.bannerTimer = 999;
  }
}

export function updateHazards(state, dt) {
  const s = state.ship;
  state.inRadiation = false;
  for (const h of state.world.hazards) {
    const d = Math.hypot(s.x - h.x, s.y - h.y);
    if (d < h.r) {
      if (h.kind === "radiation") {
        state.inRadiation = true;
        s.hull -= dt * (s.shield ? 1.6 : 3.4);
      } else if (h.kind === "ion") {
        state.ionScramble = Math.max(state.ionScramble, 0.4);
      }
    }
  }
  if (state.ionScramble > 0) state.ionScramble -= dt;
  for (const drone of state.drones) {
    const d = Math.hypot(s.x - drone.x, s.y - drone.y);
    if (d < 620 && d > 1) {
      drone.vx += ((s.x - drone.x) / d) * 130 * dt;
      drone.vy += ((s.y - drone.y) / d) * 130 * dt;
    }
    const dsp = Math.hypot(drone.vx, drone.vy);
    if (dsp > 150) { drone.vx = (drone.vx / dsp) * 150; drone.vy = (drone.vy / dsp) * 150; }
    drone.x += drone.vx * dt;
    drone.y += drone.vy * dt;
    drone.spin += dt * 3;
    if (d < 30 && state.droneHitCooldown <= 0) {
      s.hull -= 7;
      state.droneHitCooldown = 1.2;
      playAlarm();
      addLog(state, "A rogue drone raked the hull. Shake it off, pilot.");
    }
  }
  if (state.droneHitCooldown > 0) state.droneHitCooldown -= dt;
  if (s.hull <= 0 && !state.rescued) {
    state.rescued = true;
    const lost = Math.ceil(s.samples / 2);
    s.samples -= lost;
    s.x = 700; s.y = 1500; s.vx = 0; s.vy = 0; s.hull = 45; s.fuel = Math.max(s.fuel, 30);
    state.banner = `Hull breached — Meridian rescue towed you home. ${lost} samples lost.`;
    state.bannerTimer = 5;
    setTimeout(() => { state.rescued = false; }, 4000);
  }
  if (s.fuel <= 0 && Math.hypot(s.vx, s.vy) < 6 && !state.rescued) {
    state.rescued = true;
    const lost = Math.ceil(s.samples / 2);
    s.samples -= lost;
    s.x = 700; s.y = 1500; s.vx = 0; s.vy = 0; s.fuel = 35;
    state.banner = `Tanks dry — towed home by Meridian rescue. ${lost} samples lost.`;
    state.bannerTimer = 5;
    setTimeout(() => { state.rescued = false; }, 4000);
  }
}

export function makeDrones() {
  return [
    { x: 3050, y: 1300, vx: 0, vy: 0, spin: 0 },
    { x: 3600, y: 1700, vx: 0, vy: 0, spin: 1.5 },
    { x: 2550, y: 900, vx: 0, vy: 0, spin: 3 },
  ];
}
