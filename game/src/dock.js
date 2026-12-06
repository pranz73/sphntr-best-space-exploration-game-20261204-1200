// dock.js — dock economy, four upgrade tracks, and the rolling contract board.
import { addLog } from './scan.js';

export const PRICES = { sample: 8, fuel: 12, hull: 16, shield: 8 };
export const UPGRADES = [
  { key: 'engine', name: 'Engine', desc: 'Stronger thrust, thriftier fuel', costs: [40, 80, 140] },
  { key: 'scanner', name: 'Scanner', desc: 'Longer scan range, faster scans', costs: [35, 70, 120] },
  { key: 'shield', name: 'Shield', desc: 'Radiation hurts far less, bigger charge', costs: [35, 75, 130] },
  { key: 'cargo', name: 'Cargo', desc: '+8 sample capacity per tier', costs: [30, 65, 110] },
];
export function shieldMax(upgrades) { return 50 + upgrades.shield * 30; }

export function sellSamples(state) {
  if (state.samples <= 0) return 'No samples to sell.';
  const n = state.samples, gain = n * PRICES.sample;
  state.samples = 0; state.credits += gain;
  state.stats.sold += n; state.stats.earned += gain;
  addLog(state, `Sold ${n} samples for ${gain} credits`);
  return `Sold ${n} samples → +${gain} credits`;
}
export function buyFuel(state) {
  if (state.credits < PRICES.fuel) return 'Not enough credits for fuel.';
  if (state.fuel >= 100) return 'Fuel already full.';
  state.credits -= PRICES.fuel; state.fuel = Math.min(100, state.fuel + 40);
  return 'Fuel +40';
}
export function repairHull(state) {
  if (state.credits < PRICES.hull) return 'Not enough credits for repairs.';
  if (state.hull >= 100) return 'Hull already sound.';
  state.credits -= PRICES.hull; state.hull = Math.min(100, state.hull + 30);
  return 'Hull repaired +30';
}
export function chargeShield(state) {
  if (state.credits < PRICES.shield) return 'Not enough credits to charge the shield.';
  const max = shieldMax(state.upgrades);
  if (state.shield >= max) return 'Shield already full.';
  state.credits -= PRICES.shield; state.shield = max;
  return 'Shield fully charged';
}
export function buyUpgrade(state, key) {
  const up = UPGRADES.find((u) => u.key === key);
  const tier = state.upgrades[key];
  if (tier >= 3) return `${up.name} is at max tier.`;
  const cost = up.costs[tier];
  if (state.credits < cost) return `Need ${cost} credits for ${up.name} tier ${tier + 1}.`;
  state.credits -= cost; state.upgrades[key] = tier + 1;
  if (key === 'shield') state.shield = shieldMax(state.upgrades);
  addLog(state, `${up.name} upgraded to tier ${tier + 1}`);
  return `${up.name} → tier ${tier + 1}`;
}

// --- contracts: always three active; a finished one is replaced from the pool ---
const POOL = [
  { kind: 'chart', site: 'vesperine', text: 'Chart Vesperine', reward: 30 },
  { kind: 'chart', site: 'halcyon', text: 'Chart Halcyon', reward: 30 },
  { kind: 'chart', site: 'frostmere', text: 'Chart Frostmere', reward: 40 },
  { kind: 'chart', site: 'pale', text: 'Chart Pale Garden', reward: 40 },
  { kind: 'chart', site: 'tessell', text: 'Chart Tessell', reward: 40 },
  { kind: 'chart', site: 'cinderfall', text: 'Chart Cinderfall', reward: 50 },
  { kind: 'sell', n: 6, text: 'Sell 6 samples at any dock', reward: 25 },
  { kind: 'sell', n: 12, text: 'Sell 12 samples at any dock', reward: 45 },
  { kind: 'anomaly', text: 'Scan an anomaly (Beacon or Wonder)', reward: 35 },
  { kind: 'wreck', text: 'Recover a relic from a wreck', reward: 45 },
  { kind: 'wonder', text: 'Chart a Wonder', reward: 60 },
  { kind: 'comet', text: 'Scan Comet Ilya up close', reward: 50 },
];
export function makeContracts(state) {
  state.contracts = [];
  state.contractCursor = 0;
  for (let i = 0; i < 3; i++) state.contracts.push(nextContract(state));
}
function nextContract(state) {
  for (let tries = 0; tries < POOL.length; tries++) {
    const c = POOL[state.contractCursor % POOL.length];
    state.contractCursor += 1;
    if (c.kind === 'chart' && state.world.byId[c.site].charted) continue;
    if (state.contracts.some((a) => a.text === c.text)) continue;
    return { ...c, baseSold: state.stats.sold, baseWonders: state.wonders, baseRelics: state.relics.length };
  }
  return { kind: 'sell', n: 5, text: 'Sell 5 samples at any dock', reward: 20, baseSold: state.stats.sold };
}
// event: discovery event from scan.js, or 'sold' after a dock sale. Returns completed contract or null.
export function checkContracts(state, event) {
  for (let i = 0; i < state.contracts.length; i++) {
    const c = state.contracts[i];
    let done = false;
    if (c.kind === 'chart') done = state.world.byId[c.site].charted;
    else if (c.kind === 'sell') done = state.stats.sold - (c.baseSold || 0) >= c.n;
    else if (c.kind === 'anomaly') done = !!event && event.first && (event.site.id === 'beacon' || event.site.wonder);
    else if (c.kind === 'wreck') done = !!event && event.first && event.site.kind === 'wreck';
    else if (c.kind === 'wonder') done = !!event && event.wonder;
    else if (c.kind === 'comet') done = !!event && event.first && event.site.id === 'ilya';
    if (done) {
      state.credits += c.reward; state.stats.earned += c.reward; state.stats.contracts += 1;
      addLog(state, `Contract complete: ${c.text} (+${c.reward} cr)`);
      state.contracts[i] = nextContract(state);
      return c;
    }
  }
  return null;
}
