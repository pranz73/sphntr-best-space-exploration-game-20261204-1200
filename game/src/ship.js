// ship.js — ship physics: thrust, drift, brake, engine trail, hazard forces.
export function createShip(x, y) {
  return { x, y, vx: 0, vy: 0, angle: -0.6, thrusting: false, trail: [], flame: 0 };
}

export function enginePower(upgrades) { return 200 + upgrades.engine * 70; }
export function fuelRate(upgrades) { return 3.2 - upgrades.engine * 0.55; } // fuel per second at full thrust

// input: {ax, ay} desired thrust direction (already normalised-ish), brake bool, aim angle or null
export function stepShip(ship, input, dt, upgrades, hazards) {
  let ax = input.ax || 0, ay = input.ay || 0;
  const mag = Math.hypot(ax, ay);
  ship.thrusting = mag > 0.05;
  if (ship.thrusting) {
    const p = enginePower(upgrades);
    ship.vx += (ax / Math.max(1, mag)) * p * dt * Math.min(1, mag);
    ship.vy += (ay / Math.max(1, mag)) * p * dt * Math.min(1, mag);
    ship.angle = Math.atan2(ay, ax);
    ship.flame = Math.min(1, ship.flame + dt * 6);
  } else {
    ship.flame = Math.max(0, ship.flame - dt * 5);
    if (input.aim !== null && input.aim !== undefined) ship.angle = input.aim;
  }
  // ion storm shove
  for (const h of hazards) {
    if (h.kind === 'ion' && Math.hypot(ship.x - h.x, ship.y - h.y) < h.r) {
      ship.vx += Math.sin(ship.x * 0.01 + ship.y * 0.013) * 55 * dt;
      ship.vy += Math.cos(ship.y * 0.011 - ship.x * 0.007) * 55 * dt;
    }
  }
  const damp = input.brake ? 2.6 : 0.12; // light drift damping, strong brake
  const k = Math.exp(-damp * dt);
  ship.vx *= k; ship.vy *= k;
  ship.x += ship.vx * dt; ship.y += ship.vy * dt;
  ship.x = Math.max(20, Math.min(2580, ship.x));
  ship.y = Math.max(20, Math.min(1680, ship.y));
  if (ship.thrusting) {
    ship.trail.push({ x: ship.x - Math.cos(ship.angle) * 20, y: ship.y - Math.sin(ship.angle) * 20, life: 0.7 });
    if (ship.trail.length > 42) ship.trail.shift();
  }
  for (const t of ship.trail) t.life -= dt;
  ship.trail = ship.trail.filter((t) => t.life > 0);
  return ship.thrusting ? fuelRate(upgrades) * dt : 0.06 * dt; // fuel used this step
}

export function speedOf(ship) { return Math.hypot(ship.vx, ship.vy); }
