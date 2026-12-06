// scan.js — scanning sites, discoveries, relics, safe lanes and Wonder charting.
export function scanRange(upgrades) { return 150 + upgrades.scanner * 45; }
export function scanSpeed(upgrades) { return 0.55 + upgrades.scanner * 0.3; } // progress per second
export function cargoCap(upgrades) { return 10 + upgrades.cargo * 8; }

export function nearestSite(state) {
  let best = null, bd = Infinity;
  for (const s of state.world.sites) {
    const d = Math.hypot(state.ship.x - s.x, state.ship.y - s.y) - s.r;
    if (d < bd) { bd = d; best = s; }
  }
  return { site: best, dist: Math.max(0, bd) };
}

export function inScanRange(state, site) {
  return Math.hypot(state.ship.x - site.x, state.ship.y - site.y) <= site.r + scanRange(state.upgrades);
}

// Advance an active scan. Returns a discovery event object when a scan completes, else null.
export function stepScan(state, dt, held) {
  const { site } = nearestSite(state);
  if (!site || site.kind === 'station' || !held || !inScanRange(state, site)) {
    state.scan = Math.max(0, state.scan - dt * 1.4);
    if (state.scan === 0) state.scanTarget = null;
    return null;
  }
  if (state.scanTarget !== site.id) { state.scanTarget = site.id; state.scan = 0; }
  state.scan += scanSpeed(state.upgrades) * dt;
  if (state.scan < 1) return null;
  state.scan = 0; state.scanTarget = null;
  return completeScan(state, site);
}

export function completeScan(state, site) {
  const first = !site.charted;
  site.charted = true;
  const cap = cargoCap(state.upgrades);
  let gained = 0;
  if (first) {
    gained = Math.min(site.samples, Math.max(0, cap - state.samples));
    state.samples += gained;
  }
  let relic = null, lane = null, wonder = false;
  if (first && site.relic && !state.relics.includes(site.relic)) { state.relics.push(site.relic); relic = site.relic; }
  if (first && site.lane && !state.lanes.includes(site.lane)) { state.lanes.push(site.lane); lane = site.lane; }
  if (first && site.wonder) { state.wonders += 1; wonder = true; }
  const parts = [];
  if (gained > 0) parts.push(`+${gained} samples`);
  if (relic) parts.push(`Relic: ${relic}`);
  if (lane) parts.push('Safe lane charted');
  if (wonder) parts.push(`Wonder charted ${state.wonders}/3`);
  if (!first) parts.push('Already charted — survey refreshed');
  if (first && gained === 0 && site.samples > 0) parts.push('Cargo full — sell samples at a dock');
  const result = parts.join(' · ') || 'Charted';
  addLog(state, `${site.name} charted — ${result}`);
  return { site, first, gained, relic, lane, wonder, result };
}

export function addLog(state, text) {
  state.log.unshift({ sol: Math.floor(state.sol) + 1, text });
  if (state.log.length > 24) state.log.length = 24;
}
