// world.js — deterministic world: 4 sectors, 18 named sites, routes, hazard zones, stars.
export const WORLD = { w: 2600, h: 1700 };

export const SECTORS = [
  { name: 'Inner Drift', x: 0, y: 850, w: 1300, h: 850, tint: 'rgba(40,90,160,0.10)' },
  { name: 'The Deep Quiet', x: 0, y: 0, w: 1300, h: 850, tint: 'rgba(90,40,160,0.12)' },
  { name: 'Crystal Reach', x: 1300, y: 0, w: 1300, h: 850, tint: 'rgba(30,160,140,0.10)' },
  { name: 'Ember Veil', x: 1300, y: 850, w: 1300, h: 850, tint: 'rgba(200,90,30,0.11)' },
];

// type: planet style key / station / wreck / wonder / small
export const SITES = [
  { id: 'meridian', name: 'Port Meridian', kind: 'station', sector: 'Inner Drift', x: 320, y: 1320, r: 46, desc: 'Home dock of the SS Driftward. Trade, repair and upgrade here.', samples: 0 },
  { id: 'vesperine', name: 'Vesperine', kind: 'ringed', sector: 'Inner Drift', x: 680, y: 1020, r: 62, desc: 'A violet world wrapped in bright rings of ice. Ring dust makes rich samples.', samples: 5 },
  { id: 'halcyon', name: 'Halcyon', kind: 'gas', sector: 'Inner Drift', x: 1050, y: 1380, r: 70, desc: 'A banded gas giant; its slow storms hum against the hull.', samples: 4 },
  { id: 'shards', name: 'The Shards', kind: 'asteroid', sector: 'Inner Drift', x: 520, y: 920, r: 40, desc: 'An asteroid field glittering with sample-rich ore.', samples: 8 },
  { id: 'corvidae', name: 'Wreck of the Corvidae', kind: 'wreck', sector: 'The Deep Quiet', x: 620, y: 420, r: 42, desc: 'A broken survey ship. Its charts mark a safe lane through the radiation.', samples: 3, relic: 'Corvidae Star Chart', lane: 'deep' },
  { id: 'frostmere', name: 'Frostmere', kind: 'ice', sector: 'The Deep Quiet', x: 1050, y: 320, r: 56, desc: 'A cratered ice world, silent under a pale sun.', samples: 4 },
  { id: 'beacon', name: 'Beacon Nine', kind: 'beacon', sector: 'The Deep Quiet', x: 880, y: 620, r: 30, desc: 'A derelict beacon still blinking its old survey code.', samples: 2 },
  { id: 'choir', name: 'The Choir Anomaly', kind: 'wonder-choir', sector: 'The Deep Quiet', x: 350, y: 200, r: 66, desc: 'A singing rift of light. Every instrument aboard hears a different note.', samples: 6, wonder: true, relic: 'Choir Tuning Fork' },
  { id: 'pale', name: 'Pale Garden', kind: 'crystal', sector: 'Crystal Reach', x: 1500, y: 620, r: 56, desc: 'Pale green crystal plains that chime when the wind of space passes.', samples: 5 },
  { id: 'verdance', name: 'Verdance', kind: 'forest', sector: 'Crystal Reach', x: 1850, y: 380, r: 58, desc: 'A dark forest world; its canopy hides warm, wet valleys.', samples: 5 },
  { id: 'tessell', name: 'Tessell', kind: 'ocean', sector: 'Crystal Reach', x: 1650, y: 780, r: 58, desc: 'A blue ocean world tiled with bright island chains.', samples: 5 },
  { id: 'anselm', name: 'Wreck of the Anselm', kind: 'wreck', sector: 'Crystal Reach', x: 2100, y: 520, r: 42, desc: 'A lost freighter. Its nav core still holds a safe lane through the ion storm.', samples: 3, relic: 'Anselm Nav Core', lane: 'ember' },
  { id: 'leviathan', name: 'The Glass Leviathan', kind: 'wonder-leviathan', sector: 'Crystal Reach', x: 2350, y: 250, r: 70, desc: 'A vast translucent creature of glass and light, drifting asleep.', samples: 6, wonder: true, relic: 'Leviathan Glass Scale' },
  { id: 'sirocco', name: 'Sirocco', kind: 'desert', sector: 'Ember Veil', x: 1600, y: 1180, r: 56, desc: 'A sand world of endless dunes and buried stone cities.', samples: 4 },
  { id: 'cinderfall', name: 'Cinderfall', kind: 'lava', sector: 'Ember Veil', x: 2000, y: 980, r: 60, desc: 'A cracked lava world; rivers of fire light its night side.', samples: 5 },
  { id: 'kestrel', name: 'Kestrel Dock', kind: 'station', sector: 'Ember Veil', x: 2280, y: 1280, r: 46, desc: 'A far dock in the Ember Veil. Same honest prices as home.', samples: 0 },
  { id: 'ilya', name: 'Comet Ilya', kind: 'comet', sector: 'Ember Veil', x: 1900, y: 1450, r: 30, desc: 'A slow comet trailing bright ice. Scan it close for a big haul.', samples: 10, moving: true },
  { id: 'crown', name: 'The Ember Crown', kind: 'wonder-crown', sector: 'Ember Veil', x: 2420, y: 900, r: 66, desc: 'A ring of burning stones turning above a dead star, like a crown of embers.', samples: 6, wonder: true, relic: 'Ember Crown Shard' },
];

export const ROUTES = [
  ['meridian', 'shards'], ['meridian', 'vesperine'], ['vesperine', 'halcyon'], ['shards', 'beacon'],
  ['vesperine', 'beacon'], ['beacon', 'corvidae'], ['corvidae', 'choir'], ['beacon', 'frostmere'],
  ['frostmere', 'pale'], ['halcyon', 'tessell'], ['pale', 'tessell'], ['pale', 'verdance'],
  ['verdance', 'anselm'], ['anselm', 'leviathan'], ['tessell', 'sirocco'], ['sirocco', 'cinderfall'],
  ['cinderfall', 'kestrel'], ['cinderfall', 'crown'], ['kestrel', 'ilya'], ['sirocco', 'ilya'],
  ['anselm', 'cinderfall'], ['verdance', 'leviathan'],
];

export const HAZARDS = [
  { id: 'deep', name: 'Radiation belt', x: 350, y: 200, r: 330, kind: 'radiation', color: 'rgba(180,80,255,0.13)' },
  { id: 'ember', name: 'Ion storm', x: 2000, y: 980, r: 310, kind: 'ion', color: 'rgba(255,140,40,0.13)' },
];

// Seeded RNG (mulberry32) so stars and details are identical on every load.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld() {
  const rand = rng(20261204);
  const starsFar = [], starsNear = [];
  for (let i = 0; i < 420; i++) starsFar.push({ x: rand() * WORLD.w, y: rand() * WORLD.h, r: 0.6 + rand() * 1.3, tw: rand() * 6.28 });
  for (let i = 0; i < 200; i++) starsNear.push({ x: rand() * WORLD.w, y: rand() * WORLD.h, r: 1.2 + rand() * 2.0, tw: rand() * 6.28 });
  const sites = SITES.map((s) => ({ ...s, charted: false, seed: Math.floor(rand() * 1e9) }));
  const byId = {};
  for (const s of sites) byId[s.id] = s;
  const drones = [
    { x: 900, y: 350, vx: 0, vy: 0, home: 'frostmere' },
    { x: 1700, y: 500, vx: 0, vy: 0, home: 'verdance' },
    { x: 2100, y: 1100, vx: 0, vy: 0, home: 'cinderfall' },
    { x: 450, y: 500, vx: 0, vy: 0, home: 'corvidae' },
  ];
  return { sites, byId, starsFar, starsNear, drones, cometAngle: 0 };
}

export function sectorAt(x, y) {
  for (const s of SECTORS) if (x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h) return s.name;
  return 'Inner Drift';
}
