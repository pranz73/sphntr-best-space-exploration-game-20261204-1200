// hud.js — resource figures, target card, discovery log and banners in the side panel.

import { SCAN_RANGE } from "./scan.js";

const el = (id) => document.getElementById(id);

export function updateHud(state) {
  const s = state.ship;
  el("fuel").textContent = Math.ceil(s.fuel);
  el("hull").textContent = Math.ceil(s.hull);
  el("samples").textContent = s.samples;
  el("sol").textContent = Math.floor(state.sol);
  el("wonders").textContent = `${state.wonders} / 3`;
  el("fuelbar").style.width = `${Math.max(0, Math.min(100, s.fuel))}%`;
  el("hullbar").style.width = `${Math.max(0, Math.min(100, (s.hull / s.maxHull) * 100))}%`;
  el("fuelbar").style.background = s.fuel < 25 ? "#ff6b6b" : "";
  const site = state.nearSite;
  if (site) {
    el("targetname").textContent = site.name;
    const dist = Math.round(state.nearDist);
    let info = `${site.desc} Range ${dist}.`;
    if (site.kind === "station") info += dist < SCAN_RANGE + site.r ? " In dock range — press F." : " Fly closer to dock.";
    else if (site.scanned) info += " Charted ✓.";
    else info += dist < SCAN_RANGE + site.r ? " In scan range — hold E." : " Fly closer to scan.";
    el("targetinfo").textContent = info;
  }
  const logEl = el("log");
  const html = state.log.map((e) => `<li><span class="sol">SOL ${e.sol}</span> ${e.text}</li>`).join("");
  if (logEl.innerHTML !== html) logEl.innerHTML = html;
  const card = el("card");
  if (state.card) {
    card.classList.remove("hidden");
    el("cardkind").textContent = state.card.kind;
    el("cardname").textContent = state.card.name;
    el("cardtext").textContent = state.card.text;
    el("cardeffect").textContent = state.card.effect;
  } else {
    card.classList.add("hidden");
  }
  const banner = el("banner");
  if (state.banner && state.bannerTimer > 0) {
    banner.classList.remove("hidden");
    banner.textContent = state.banner;
  } else {
    banner.classList.add("hidden");
  }
}
