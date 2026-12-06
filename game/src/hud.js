// hud.js — DOM HUD: resource bars, upgrade pips, nearest-site panel, log, contracts, dock panel.
import { UPGRADES, PRICES, shieldMax } from './dock.js';
import { cargoCap, nearestSite, inScanRange } from './scan.js';
import { sectorAt } from './world.js';

const $ = (id) => document.getElementById(id);
const TRACK_SHORT = { engine: 'ENG', scanner: 'SCN', shield: 'SHD', cargo: 'CRG' };

export function buildPips(state) {
  $('pips').innerHTML = UPGRADES.map((u) => {
    const dots = [0, 1, 2].map((i) => `<i class="${state.upgrades[u.key] > i ? 'on' : ''}"></i>`).join('');
    return `<div class="pipset">${TRACK_SHORT[u.key]}<br>${dots}</div>`;
  }).join('');
}

export function updateHUD(state) {
  $('fuel-fill').style.width = `${Math.max(0, state.fuel)}%`;
  $('hull-fill').style.width = `${Math.max(0, state.hull)}%`;
  $('shield-fill').style.width = `${(Math.max(0, state.shield) / shieldMax(state.upgrades)) * 100}%`;
  $('fuel-num').textContent = Math.round(state.fuel);
  $('hull-num').textContent = Math.round(state.hull);
  $('shield-num').textContent = Math.round(state.shield);
  $('samples').textContent = `${state.samples}/${cargoCap(state.upgrades)}`;
  $('credits').textContent = state.credits;
  $('sol').textContent = Math.floor(state.sol) + 1;
  $('wonders').textContent = `${state.wonders}/3`;
  $('relics').textContent = state.relics.length;
  buildPips(state);
  // nearest site panel
  const { site, dist } = nearestSite(state);
  if (site) {
    $('nearest-name').textContent = site.name + (site.charted ? ' ✓' : '');
    $('nearest-desc').textContent = site.desc;
    $('nearest-meta').textContent = `${Math.round(dist)} m · ${sectorAt(site.x, site.y)}${site.wonder ? ' · ★ WONDER' : ''}`;
    let act;
    if (site.kind === 'station') act = dist < 90 ? 'Press E to dock — trade & upgrade' : 'Fly closer, then press E to dock';
    else if (inScanRange(state, site)) act = site.charted ? 'Hold E to re-scan' : 'Hold E (or hold mouse) to scan';
    else act = 'Fly closer to scan';
    $('nearest-action').textContent = act;
  }
  $('scan-fill').style.width = `${Math.round(state.scan * 100)}%`;
  // discovery log — last 5
  $('log').innerHTML = state.log.slice(0, 5).map((e) => `<li><b>Sol ${e.sol}</b> — ${e.text}</li>`).join('') || '<li>No discoveries yet. Scan a site.</li>';
  $('relic-list').textContent = state.relics.length ? state.relics.join(' · ') : 'None yet — scan a wreck or Wonder.';
  // contracts strip
  $('contracts').innerHTML = state.contracts.map((c) => `<div class="contract"><b>CONTRACT +${c.reward} CR</b><span>${c.text}</span></div>`).join('');
}

export function renderDock(state) {
  $('dock-credits').textContent = state.credits;
  $('dock-samples').textContent = `${state.samples}/${cargoCap(state.upgrades)}`;
  $('sell-info').textContent = state.samples > 0 ? `${state.samples} × ${PRICES.sample} cr = ${state.samples * PRICES.sample} cr` : 'no samples aboard';
  $('upgrade-list').innerHTML = UPGRADES.map((u) => {
    const tier = state.upgrades[u.key];
    const dots = [0, 1, 2].map((i) => `<i class="${tier > i ? 'on' : ''}"></i>`).join('');
    const btn = tier >= 3 ? '<button disabled>MAX</button>' : `<button data-upg="${u.key}">Buy tier ${tier + 1} — ${u.costs[tier]} cr</button>`;
    return `<div class="upg"><div class="nm">${u.name}</div><div class="dots">${dots}</div><div class="ds">${u.desc}</div>${btn}</div>`;
  }).join('');
}

export function showDiscovery(ev) {
  $('disc-title').textContent = ev.site.name;
  $('disc-text').textContent = ev.site.desc;
  $('disc-result').textContent = ev.result;
  $('discovery').classList.remove('hidden');
}
export function hideDiscovery() { $('discovery').classList.add('hidden'); }

export function showEnd(state, won, reason) {
  $('end-title').textContent = won ? 'SURVEY COMPLETE — ALL 3 WONDERS CHARTED' : 'THE DRIFTWARD IS LOST';
  $('end-text').textContent = reason;
  $('end-stats').innerHTML =
    `Sols flown: <b>${Math.floor(state.sol) + 1}</b> · Sites charted: <b>${state.world.sites.filter((s) => s.charted).length}/18</b><br>` +
    `Samples sold: <b>${state.stats.sold}</b> · Credits earned: <b>${state.stats.earned}</b> · Contracts done: <b>${state.stats.contracts}</b><br>` +
    `Relics recovered: <b>${state.relics.length}</b>${state.relics.length ? ' — ' + state.relics.join(', ') : ''}`;
  $('end').classList.remove('hidden');
}
