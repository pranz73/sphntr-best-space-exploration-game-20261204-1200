// ship.js — thrust, drift physics and engine particles for the survey ship.

export function makeShip(x, y) {
  return {
    x, y, vx: 0, vy: 0, angle: -0.4,
    fuel: 100, hull: 100, maxHull: 100, samples: 0,
    thrusting: false, shield: false,
  };
}

const THRUST = 260;
const MAX_SPEED = 340;

export function updateShip(state, input, dt) {
  const s = state.ship;
  let ax = 0, ay = 0;
  if (input.keys.has("w") || input.keys.has("arrowup")) ay -= 1;
  if (input.keys.has("s") || input.keys.has("arrowdown")) ay += 1;
  if (input.keys.has("a") || input.keys.has("arrowleft")) ax -= 1;
  if (input.keys.has("d") || input.keys.has("arrowright")) ax += 1;
  if (state.ionScramble > 0) { const t = ax; ax = ay; ay = -t; }
  const mag = Math.hypot(ax, ay);
  s.thrusting = mag > 0 && s.fuel > 0;
  if (s.thrusting) {
    ax /= mag; ay /= mag;
    s.vx += ax * THRUST * dt;
    s.vy += ay * THRUST * dt;
    s.fuel = Math.max(0, s.fuel - dt * 2.1);
    const want = Math.atan2(ay, ax);
    s.angle = turnToward(s.angle, want, dt * 7);
    spawnExhaust(state, dt);
  }
  if (input.keys.has(" ") && s.fuel > 0) {
    const damp = Math.pow(0.12, dt);
    s.vx *= damp; s.vy *= damp;
    s.fuel = Math.max(0, s.fuel - dt * 1.1);
  }
  const sp = Math.hypot(s.vx, s.vy);
  if (sp > MAX_SPEED) { s.vx = (s.vx / sp) * MAX_SPEED; s.vy = (s.vy / sp) * MAX_SPEED; }
  if (!s.thrusting && sp > 4) s.angle = turnToward(s.angle, Math.atan2(s.vy, s.vx), dt * 2.2);
  s.x += s.vx * dt;
  s.y += s.vy * dt;
  s.x = Math.max(30, Math.min(4170, s.x));
  s.y = Math.max(30, Math.min(2970, s.y));
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.life -= dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
}

function turnToward(cur, want, step) {
  let d = want - cur;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  if (Math.abs(d) <= step) return want;
  return cur + Math.sign(d) * step;
}

function spawnExhaust(state, dt) {
  const s = state.ship;
  const n = Math.max(1, Math.round(dt * 90));
  for (let i = 0; i < n; i++) {
    const back = s.angle + Math.PI + (state.rng() - 0.5) * 0.5;
    const speed = 90 + state.rng() * 90;
    state.particles.push({
      x: s.x - Math.cos(s.angle) * 16, y: s.y - Math.sin(s.angle) * 16,
      vx: Math.cos(back) * speed + s.vx * 0.3, vy: Math.sin(back) * speed + s.vy * 0.3,
      life: 0.35 + state.rng() * 0.4, r: 2 + state.rng() * 3,
    });
  }
}

export function speedOf(ship) {
  return Math.round(Math.hypot(ship.vx, ship.vy));
}
