// world.js — builds the seeded star field, sites, routes and hazards of the Quiet Dark.

export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const WORLD_W = 4200;
export const WORLD_H = 3000;

const SITE_DEFS = [
  { id: "home", name: "Port Meridian", kind: "station", x: 600, y: 1500, r: 46, color: "#9fd8ff",
    desc: "Your home dock. Refuel, repair and sell samples here.",
    finding: "Meridian traffic control logs your departure and wishes you a quiet drift.",
    effect: "dock" },
  { id: "vesperine", name: "Vesperine", kind: "ringed", x: 1350, y: 1150, r: 78, color: "#e8b4f0",
    desc: "A violet world wearing a bright ring of ice.",
    finding: "Ring ice carries frozen spores. The samples hum faintly in the hold.",
    effect: "samples", amount: 3 },
  { id: "tessell", name: "Tessell", kind: "ocean", x: 1200, y: 2050, r: 62, color: "#4db8e8",
    desc: "A blue ocean world under slow white weather.",
    finding: "Warm currents circle the equator. Something large moves below the swell.",
    effect: "samples", amount: 2 },
  { id: "cinder", name: "Cinderfall", kind: "lava", x: 2050, y: 800, r: 58, color: "#ff7a45",
    desc: "A cracked lava world, bright along every fault.",
    finding: "The crust sings as it cools. Heat shielding data is worth a fortune.",
    effect: "shield" },
  { id: "pale", name: "Pale Garden", kind: "crystal", x: 2150, y: 1700, r: 52, color: "#b8f5d8",
    desc: "Crystal spires grow here in slow, perfect rows.",
    finding: "Each spire rings at a different pitch. Together they play a scale.",
    effect: "samples", amount: 4 },
  { id: "wreck", name: "Wreck of the Anselm", kind: "wreck", x: 2750, y: 1200, r: 44, color: "#c9c9c9",
    desc: "A survey ship that never came home. Her beacon still blinks.",
    finding: "The Anselm's charts mark a safe lane through the ion belt.",
    effect: "shortcut" },
  { id: "kestrel", name: "Kestrel Dock", kind: "station", x: 2900, y: 2150, r: 46, color: "#ffd479",
    desc: "A far dock for deep-drift pilots. Fuel is dear, company is good.",
    finding: "Kestrel's keeper trades news of a singing anomaly further out.",
    effect: "dock" },
  { id: "halcyon", name: "Halcyon", kind: "gas", x: 3300, y: 900, r: 92, color: "#f5c97a",
    desc: "A banded gas giant with a storm older than the charts.",
    finding: "The great storm turns against the wind. Your instruments go quiet, then sing.",
    effect: "wonder", amount: 3 },
  { id: "frost", name: "Frostmere", kind: "ice", x: 3450, y: 1900, r: 64, color: "#cfeaff",
    desc: "An ice world where auroras braid the whole sky.",
    finding: "Under the ice, a black ocean knocks twice against the hull of the world.",
    effect: "wonder", amount: 3 },
  { id: "choir", name: "The Choir Anomaly", kind: "anomaly", x: 3800, y: 1450, r: 56, color: "#ff9ff3",
    desc: "It pulses in chords. Scans come back… harmonised.",
    finding: "For nine seconds every clock aboard agrees on a time that is not now.",
    effect: "wonder", amount: 5 },
];

const ROUTE_PAIRS = [
  ["home", "vesperine"], ["home", "tessell"], ["vesperine", "cinder"], ["vesperine", "pale"],
  ["tessell", "pale"], ["cinder", "wreck"], ["pale", "wreck"], ["pale", "kestrel"],
  ["wreck", "halcyon"], ["wreck", "choir"], ["kestrel", "frost"], ["frost", "choir"],
  ["halcyon", "choir"],
];

export function makeWorld() {
  const rng = makeRng(20261204);
  const stars = [];
  for (let i = 0; i < 1700; i++) {
    stars.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, r: 0.7 + rng() * 2.0, tw: rng() * 6.28 });
  }
  const rocks = [];
  for (let i = 0; i < 130; i++) {
    rocks.push({ x: 150 + rng() * (WORLD_W - 300), y: 150 + rng() * (WORLD_H - 300), r: 4 + rng() * 13, a: rng() * 6.28 });
  }
  const sites = SITE_DEFS.map((d) => ({ ...d, scanned: false }));
  const byId = {};
  for (const s of sites) byId[s.id] = s;
  const routes = ROUTE_PAIRS.map(([a, b]) => ({ a: byId[a], b: byId[b], shortcut: false }));
  const hazards = [
    { kind: "radiation", x: 3100, y: 1450, r: 430, label: "RADIATION BELT" },
    { kind: "ion", x: 2400, y: 1050, r: 300, label: "ION STORM" },
  ];
  return { stars, rocks, sites, byId, routes, hazards };
}

export function sectorName(x, y) {
  const d = Math.hypot(x - 600, y - 1500);
  if (d < 950) return "Inner Drift";
  if (d < 1900) return "Crystal Reach";
  if (d < 2650) return "Ion Belt";
  return "The Deep Quiet";
}
