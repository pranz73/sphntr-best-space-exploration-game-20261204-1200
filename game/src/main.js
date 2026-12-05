// main.js — boots DRIFTWARD, runs the game loop and sets up screenshot scenes.

import { makeWorld, makeRng } from "./world.js";
import { makeShip, updateShip } from "./ship.js";
import { makeInput } from "./input.js";
import { updateScan, updateHazards, makeDrones, addLog, nearestSite } from "./scan.js";
import { drawScene, drawMinimap } from "./render.js";
import { updateHud } from "./hud.js";
import { setThrust } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const mini = document.getElementById("minimap");
const miniCtx = mini.getContext("2d");
const input = makeInput(canvas);

function freshState() {
  return {
    world: makeWorld(),
    ship: makeShip(760, 1420),
    drones: makeDrones(),
    particles: [],
    log: [],
    time: 0,
    sol: 1,
    solTimer: 0,
    discoveries: 0,
    wonders: 0,
    mapOpen: false,
    scanTarget: null,
    scanProgress: 0,
    nearSite: null,
    nearDist: 0,
    card: null,
    cardTimer: 0,
    banner: "",
    bannerTimer: 0,
    ionScramble: 0,
    inRadiation: false,
    droneHitCooldown: 0,
    rescued: false,
    won: false,
    rng: makeRng(777),
  };
}

let state = freshState();
addLog(state, "Departed Port Meridian. Chart 3 Wonders (★) and return home.");
addLog(state, "Fuel is the route: far sites pay more samples, deep space bites harder.");

const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShot(shot);

function applyShot(name) {
  const s = state.ship;
  const W = state.world.byId;
  if (name === "cover") {
    s.x = 1120; s.y = 1240; s.vx = 165; s.vy = -55; s.angle = -0.42;
    state.pin = { x: 1120, y: 1240 };
    input.keys.add("d");
    input.keys.add("w");
    s.fuel = 62; s.hull = 84; s.samples = 7; s.thrusting = true;
    state.sol = 12;
    W.vesperine.scanned = false;
    W.tessell.scanned = true;
    state.discoveries = 3;
    state.log = [
      { sol: 11, text: "Tessell — Warm currents circle the equator. +2 samples." },
      { sol: 9, text: "Pale Garden sighted beyond the Crystal Reach. Course laid in." },
      { sol: 6, text: "Docked at Port Meridian: fuel full, hull patched, 3 samples sold." },
      { sol: 3, text: "Vesperine's ring caught the light. First wonder-grade signal logged." },
    ];
    state.scanTarget = "vesperine";
    state.scanProgress = 0.55;
    for (let i = 0; i < 26; i++) {
      state.particles.push({ x: s.x - 20 - i * 4, y: s.y + 6 + (i % 5) * 2 - 4, vx: -60, vy: 8, life: 0.5, r: 3 });
    }
  } else if (name === "map") {
    s.x = 2100; s.y = 1500; s.fuel = 48; s.hull = 76; s.samples = 11;
    state.sol = 21;
    state.mapOpen = true;
    W.vesperine.scanned = true;
    W.tessell.scanned = true;
    W.pale.scanned = true;
    W.wreck.scanned = true;
    state.wonders = 0;
    state.discoveries = 4;
    for (const r of state.world.routes) if (r.a.id === "wreck") r.shortcut = true;
    state.log = [
      { sol: 20, text: "Wreck of the Anselm — her charts mark a safe lane. +2 samples." },
      { sol: 17, text: "Pale Garden — each spire rings at a different pitch. +4 samples." },
      { sol: 14, text: "Vesperine — ring ice carries frozen spores. +3 samples." },
      { sol: 11, text: "Tessell — warm currents circle the equator. +2 samples." },
    ];
  } else if (name === "discovery") {
    s.x = 1810; s.y = 1590; s.vx = 40; s.vy = 20; s.angle = 0.3;
    s.fuel = 55; s.hull = 91; s.samples = 9;
    state.sol = 17;
    W.pale.scanned = true;
    W.vesperine.scanned = true;
    state.discoveries = 3;
    state.card = {
      kind: "DISCOVERY",
      name: "Pale Garden",
      text: "Each spire rings at a different pitch. Together they play a scale no instrument on Meridian can name, and the hull answers in sympathy.",
      effect: "+4 samples secured in the hold.",
    };
    state.log = [
      { sol: 17, text: "Pale Garden — each spire rings at a different pitch." },
      { sol: 14, text: "Vesperine — ring ice carries frozen spores. +3 samples." },
      { sol: 11, text: "Tessell — warm currents circle the equator. +2 samples." },
    ];
  } else if (name === "deep") {
    s.x = 3250; s.y = 1420; s.vx = 120; s.vy = 30; s.angle = 0.2;
    s.fuel = 34; s.hull = 58; s.samples = 14; s.shield = true; s.maxHull = 130;
    state.sol = 29;
    state.wonders = 1;
    state.discoveries = 6;
    state.inRadiation = true;
    W.halcyon.scanned = true;
    W.wreck.scanned = true;
    W.pale.scanned = true;
    state.drones[0].x = 3380; state.drones[0].y = 1330;
    state.drones[1].x = 3120; state.drones[1].y = 1560;
    state.log = [
      { sol: 28, text: "Halcyon — the great storm turns against the wind. WONDER 1/3." },
      { sol: 26, text: "Radiation belt crossed under shield. Hull holding." },
      { sol: 23, text: "Rogue drones shadow the deep lanes. Keep moving." },
      { sol: 20, text: "Wreck of the Anselm — safe lane charted. +2 samples." },
    ];
    state.banner = "⚠ RADIATION BELT — hull draining. The Choir Anomaly pulses ahead.";
    state.bannerTimer = 999;
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  if (input.keys.has("m")) { state.mapOpen = !state.mapOpen; input.keys.delete("m"); }
  if (input.keys.has("r")) { state = freshState(); addLog(state, "New drift. Chart 3 Wonders (★) and return home."); input.keys.delete("r"); }
  if (state.card) {
    const near = nearestSite(state);
    state.nearSite = near.site;
    state.nearDist = near.dist;
    state.cardTimer += dt;
    if (input.keys.has("enter") || input.clicked) { state.card = null; input.clicked = false; input.keys.delete("enter"); }
  } else {
    updateShip(state, input, dt);
    if (state.pin) { state.ship.x = state.pin.x; state.ship.y = state.pin.y; }
    updateScan(state, input, dt);
    updateHazards(state, dt);
    state.solTimer += dt;
    if (state.solTimer > 40) { state.solTimer = 0; state.sol += 1; }
    if (state.bannerTimer > 0 && state.bannerTimer < 900) state.bannerTimer -= dt;
  }
  input.clicked = false;
  setThrust(state.ship.thrusting && !state.card);
  drawScene(ctx, state, canvas.width, canvas.height);
  drawMinimap(miniCtx, state, mini.width, mini.height);
  updateHud(state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
