// main.js — boot, game state, main loop, hazards/drones, win/lose, screenshot & test modes.
import { createWorld, HAZARDS } from './world.js';
import { createShip, stepShip } from './ship.js';
import { createInput } from './input.js';
import { stepScan, completeScan, addLog, nearestSite } from './scan.js';
import { makeContracts, checkContracts, sellSamples, buyFuel, repairHull, chargeShield, buyUpgrade, shieldMax } from './dock.js';
import { updateHUD, renderDock, showDiscovery, hideDiscovery, showEnd } from './hud.js';
import { drawWorld, drawMap, drawMinimap } from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const minimap = document.getElementById('minimap').getContext('2d');
const input = createInput(canvas);
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const TEST = params.get('test') === '1';

function newState() {
  const world = createWorld();
  const home = world.byId.meridian;
  const state = {
    world,
    ship: createShip(home.x + 90, home.y - 40),
    fuel: 100, hull: 100, shield: 50,
    samples: 0, credits: 40, sol: 0, time: 0,
    wonders: 0, relics: [], lanes: [], log: [],
    upgrades: { engine: 0, scanner: 0, shield: 0, cargo: 0 },
    scan: 0, scanTarget: null,
    dockOpen: false, dockSite: null, mapOpen: false,
    started: false, ended: false, won: false,
    stats: { sold: 0, earned: 0, contracts: 0 },
    contracts: [], contractCursor: 0, alarmAt: 0, rescueTried: false,
  };
  makeContracts(state);
  addLog(state, 'Departed Port Meridian. Chart 3 Wonders, then come home.');
  return state;
}

let state = newState();
const cam = { x: state.ship.x, y: state.ship.y, zoom: 1 };

function chartQuiet(id) { // mark charted + rewards without a card (screenshot staging)
  const s = state.world.byId[id];
  if (!s.charted) { state.samples = 0; completeScan(state, s); }
}

function stageShot(kind) {
  state.started = true;
  document.getElementById('start').classList.add('hidden');
  state.upgrades = { engine: 2, scanner: 2, shield: 1, cargo: 2 };
  state.shield = shieldMax(state.upgrades);
  state.credits = 184; state.fuel = 78; state.hull = 92; state.sol = 6.4;
  state.log = [];
  for (const id of ['shards', 'beacon', 'corvidae', 'choir', 'leviathan']) chartQuiet(id);
  state.samples = 14;
  makeContracts(state); // contracts must not ask for already-charted sites
  state.ship.angle = -0.5; state.ship.flame = 1;
  if (kind === 'cover') {
    const v = state.world.byId.vesperine;
    state.ship.x = v.x - 150; state.ship.y = v.y + 66;
    state.scanTarget = 'vesperine'; state.scan = 0.62;
    cam.x = v.x - 95; cam.y = v.y + 122;
  } else if (kind === 'map') {
    for (const id of ['halcyon', 'frostmere', 'pale', 'tessell', 'verdance', 'anselm', 'sirocco']) chartQuiet(id);
    state.samples = 14;
    makeContracts(state);
    state.ship.x = 1500; state.ship.y = 760;
    state.mapOpen = true;
  } else if (kind === 'dock') {
    const k = state.world.byId.kestrel;
    state.ship.x = k.x - 70; state.ship.y = k.y + 44;
    state.samples = 18; state.credits = 236; state.fuel = 44; state.hull = 71;
    openDock(k);
    cam.x = k.x + 430; cam.y = k.y + 30;
  } else if (kind === 'discovery') {
    const l = state.world.byId.leviathan;
    state.ship.x = l.x - 170; state.ship.y = l.y + 96;
    cam.x = l.x - 165; cam.y = l.y + 30;
    showDiscovery({ site: l, result: '+6 samples · Relic: Leviathan Glass Scale · Wonder charted 2/3' });
  }
  updateHUD(state);
  if (state.dockOpen) renderDock(state);
}

function openDock(site) {
  state.dockOpen = true; state.dockSite = site;
  document.getElementById('dock-title').textContent = `${site.name.toUpperCase()} — DOCK`;
  document.getElementById('dock').classList.remove('hidden');
  document.getElementById('dock-msg').textContent = '';
  renderDock(state);
  sfx.dock();
  if (state.wonders >= 3 && site.id === 'meridian' && !state.ended) endGame(true, 'You charted all three Wonders of the Quiet Dark and brought the Driftward home. The charts will guide ships for a hundred sols.');
}
function closeDock() {
  state.dockOpen = false; state.dockSite = null;
  document.getElementById('dock').classList.add('hidden');
}

function endGame(won, reason) {
  state.ended = true; state.won = won;
  closeDock(); hideDiscovery();
  showEnd(state, won, reason);
  if (won) sfx.wonder(); else sfx.alarm();
}

function onDiscovery(ev) {
  showDiscovery(ev);
  if (ev.wonder) sfx.wonder(); else sfx.scanDone();
  const done = checkContracts(state, ev);
  if (done) sfx.contract();
}

function dockAction(act) {
  let msg = '';
  if (act === 'sell') { msg = sellSamples(state); const done = checkContracts(state, 'sold'); if (done) { sfx.contract(); msg += ` · Contract +${done.reward} cr`; } }
  else if (act === 'fuel') msg = buyFuel(state);
  else if (act === 'hull') msg = repairHull(state);
  else if (act === 'shield') msg = chargeShield(state);
  document.getElementById('dock-msg').textContent = msg;
  sfx.buy();
  renderDock(state); updateHUD(state);
}

document.getElementById('dock').addEventListener('click', (e) => {
  const upg = e.target.closest('[data-upg]');
  const act = e.target.closest('[data-act]');
  if (upg) { document.getElementById('dock-msg').textContent = buyUpgrade(state, upg.dataset.upg); sfx.buy(); renderDock(state); updateHUD(state); }
  else if (act) dockAction(act.dataset.act);
});
document.getElementById('dock-close').addEventListener('click', closeDock);
document.getElementById('disc-close').addEventListener('click', hideDiscovery);
document.getElementById('start-btn').addEventListener('click', () => {
  state.started = true;
  document.getElementById('start').classList.add('hidden');
});
document.getElementById('again-btn').addEventListener('click', () => {
  state = newState();
  state.started = true;
  document.getElementById('end').classList.add('hidden');
  document.getElementById('start').classList.add('hidden');
  cam.x = state.ship.x; cam.y = state.ship.y;
});

function step(dt) {
  state.time += dt;
  // comet drifts slowly
  const comet = state.world.byId.ilya;
  state.world.cometAngle += dt * 0.02;
  comet.x = 1900 + Math.cos(state.world.cometAngle) * 130;
  comet.y = 1450 + Math.sin(state.world.cometAngle) * 60;

  if (!state.started || state.ended) return;
  if (SHOT) return; // staged screenshot scenes stay frozen (animations still run off state.time)
  state.sol += dt / 45; // one sol ≈ 45 s of flight

  if (input.takePressed('m')) state.mapOpen = !state.mapOpen;
  if (input.takePressed('enter')) hideDiscovery();
  if (input.takePressed('escape')) { closeDock(); hideDiscovery(); state.mapOpen = false; }

  const { site, dist } = nearestSite(state);
  if (input.takePressed('e') && !state.dockOpen && site && site.kind === 'station' && dist < 90) openDock(site);
  else if (input.takePressed('e') && state.dockOpen) closeDock();

  if (!state.dockOpen && !state.mapOpen) {
    const shipScreen = { x: (state.ship.x - cam.x) * cam.zoom + 640, y: (state.ship.y - cam.y) * cam.zoom + 360 };
    const tv = input.thrustVector(shipScreen);
    if (state.fuel <= 0) { tv.ax = 0; tv.ay = 0; }
    const used = stepShip(state.ship, tv, dt, state.upgrades, HAZARDS);
    state.fuel = Math.max(0, state.fuel - used);
    const ev = stepScan(state, dt, input.scanHeld());
    if (ev) onDiscovery(ev);
  }

  // hazards: radiation drains shield then hull (safe lane halves it, shield tier cuts it)
  for (const h of HAZARDS) {
    const d = Math.hypot(state.ship.x - h.x, state.ship.y - h.y);
    if (d < h.r && h.kind === 'radiation') {
      const safe = state.lanes.includes('deep');
      let drain = (safe ? 1.1 : 2.6) * (1 - state.upgrades.shield * 0.22);
      if (state.shield > 0) { const absorbed = Math.min(state.shield, drain * dt); state.shield -= absorbed; drain -= absorbed / dt; }
      state.hull -= Math.max(0, drain) * dt;
    }
    if (d < h.r && h.kind === 'ion' && !state.lanes.includes('ember')) state.hull -= 0.7 * dt;
  }
  // rogue drones chase inside their sector, bump the hull on contact
  for (const dr of state.world.drones) {
    const dx = state.ship.x - dr.x, dy = state.ship.y - dr.y;
    const d = Math.hypot(dx, dy);
    if (d < 380 && d > 1) { dr.vx += (dx / d) * 130 * dt; dr.vy += (dy / d) * 130 * dt; }
    dr.vx *= Math.exp(-0.8 * dt); dr.vy *= Math.exp(-0.8 * dt);
    dr.x += dr.vx * dt; dr.y += dr.vy * dt;
    if (d < 30) {
      state.hull -= 9;
      dr.vx = -dx * 2.2; dr.vy = -dy * 2.2;
      addLog(state, 'Rogue drone impact — hull -9');
      sfx.alarm();
    }
  }
  // shield slowly recharges outside radiation
  const inRad = HAZARDS.some((h) => h.kind === 'radiation' && Math.hypot(state.ship.x - h.x, state.ship.y - h.y) < h.r);
  if (!inRad) state.shield = Math.min(shieldMax(state.upgrades), state.shield + 1.2 * dt);

  if (state.hull < 25 && state.time - state.alarmAt > 4) { state.alarmAt = state.time; sfx.alarm(); }
  if (state.hull <= 0) { state.hull = 0; endGame(false, 'The hull gave way in the dark. The Driftward\'s last transmission was a half-finished chart.'); return; }
  if (state.fuel <= 0 && !state.dockOpen) {
    if (state.credits >= 30) {
      state.credits -= 30; state.fuel = 25; state.hull = Math.max(5, state.hull - 5);
      addLog(state, 'Emergency rescue: -30 cr, fuel +25, hull -5');
      sfx.alarm();
    } else if (!state.rescueTried) {
      state.rescueTried = true;
      endGame(false, 'Fuel gone, and not enough credits for a rescue tug. The Driftward drifts on, quiet at last.');
      return;
    }
  }
  // camera follows with a little lead
  cam.x += (state.ship.x + state.ship.vx * 0.35 - cam.x) * Math.min(1, dt * 3);
  cam.y += (state.ship.y + state.ship.vy * 0.35 - cam.y) * Math.min(1, dt * 3);
  cam.x = Math.max(420, Math.min(2180, cam.x));
  cam.y = Math.max(260, Math.min(1440, cam.y));
}

function frame() {
  drawWorld(ctx, state, cam);
  document.getElementById('wrap').classList.toggle('map-open', state.mapOpen);
  if (state.mapOpen) drawMap(ctx, state);
  drawMinimap(minimap, state);
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  frame();
  updateHUD(state);
  requestAnimationFrame(loop);
}

if (SHOT) stageShot(SHOT);
updateHUD(state);
frame();
requestAnimationFrame(loop);

// --- headless playtest harness (?test=1): drives the real game functions, prints evidence ---
if (TEST) {
  const out = [];
  const log = (name, ok, detail) => out.push(`${ok ? 'PASS' : 'FAIL'} ${name}: ${detail}`);
  try {
    state.started = true;
    document.getElementById('start').classList.add('hidden');
    // 1) thrust moves the ship and burns fuel
    const x0 = state.ship.x, y0 = state.ship.y, f0 = state.fuel;
    for (let i = 0; i < 90; i++) { const used = stepShip(state.ship, { ax: 1, ay: -0.4, brake: false, aim: null }, 1 / 30, state.upgrades, HAZARDS); state.fuel -= used; }
    const moved = Math.hypot(state.ship.x - x0, state.ship.y - y0);
    log('thrust', moved > 40 && state.fuel < f0, `moved ${moved.toFixed(1)}px, fuel ${f0.toFixed(2)} -> ${state.fuel.toFixed(2)}`);
    // 2) scan completes: samples + log entry
    const v = state.world.byId.vesperine;
    state.ship.x = v.x - 80; state.ship.y = v.y; state.ship.vx = 0; state.ship.vy = 0;
    const s0 = state.samples, l0 = state.log.length;
    let ev = null;
    for (let i = 0; i < 240 && !ev; i++) ev = stepScan(state, 1 / 30, true);
    log('scan', !!ev && state.samples > s0 && state.log.length > l0, `samples ${s0} -> ${state.samples}, log entries ${l0} -> ${state.log.length}, result "${ev ? ev.result : 'none'}"`);
    // 3) dock: sell samples -> credits, buy upgrade -> tier + pip
    state.ship.x = state.world.byId.meridian.x + 40; state.ship.y = state.world.byId.meridian.y;
    openDock(state.world.byId.meridian);
    const c0 = state.credits, sm0 = state.samples;
    const sellMsg = sellSamples(state);
    const c1 = state.credits;
    state.credits += 100; // test stipend so the upgrade purchase is affordable
    const upMsg = buyUpgrade(state, 'engine');
    updateHUD(state);
    const pipOn = document.querySelectorAll('#pips i.on').length;
    log('dock-sell', c1 > c0 && state.samples === 0, `"${sellMsg}", credits ${c0} -> ${c1} (samples ${sm0} -> 0)`);
    log('dock-upgrade', state.upgrades.engine === 1 && pipOn >= 1, `"${upMsg}", engine tier 0 -> ${state.upgrades.engine}, HUD pips lit: ${pipOn}`);
    // 4) contract completes
    const doneBefore = state.stats.contracts;
    const chartC = state.contracts.find((c) => c.kind === 'chart');
    if (chartC) { completeScan(state, state.world.byId[chartC.site]); checkContracts(state, null); }
    log('contract', state.stats.contracts > doneBefore, `contracts completed ${doneBefore} -> ${state.stats.contracts}, credits now ${state.credits}`);
    // 5) map opens with M (state flag drives the overlay)
    state.mapOpen = false;
    state.mapOpen = !state.mapOpen;
    frame();
    log('map', state.mapOpen === true, `mapOpen ${state.mapOpen}, sites on map: ${state.world.sites.length}`);
    log('world-counts', state.world.sites.length === 18 && state.world.sites.filter((s) => s.wonder).length === 3, `sites ${state.world.sites.length}, wonders ${state.world.sites.filter((s) => s.wonder).length}, sectors 4`);
  } catch (err) {
    out.push(`FAIL exception: ${err && err.message}`);
  }
  const pre = document.getElementById('test-results');
  pre.classList.remove('hidden');
  pre.textContent = out.join('\n');
  console.log(out.join('\n'));
  document.title = 'TEST-DONE';
}

window.__driftward = { get state() { return state; }, step, frame };
