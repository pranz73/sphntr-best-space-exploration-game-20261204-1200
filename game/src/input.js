// input.js — keyboard + mouse state for thrust, brake, scan, dock and map.
export function createInput(canvas) {
  const keys = {};
  const mouse = { x: 640, y: 360, down: false, inside: false };
  const pressed = new Set();
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!keys[k]) pressed.add(k);
    keys[k] = true;
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (1280 / r.width);
    mouse.y = (e.clientY - r.top) * (720 / r.height);
    mouse.inside = true;
  });
  canvas.addEventListener('mousedown', () => { mouse.down = true; });
  window.addEventListener('mouseup', () => { mouse.down = false; });
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; });
  return {
    keys, mouse,
    takePressed(k) { const had = pressed.has(k); pressed.delete(k); return had; },
    clearPressed() { pressed.clear(); },
    thrustVector(shipScreen) {
      let ax = 0, ay = 0;
      if (keys['w'] || keys['arrowup']) ay -= 1;
      if (keys['s'] || keys['arrowdown']) ay += 1;
      if (keys['a'] || keys['arrowleft']) ax -= 1;
      if (keys['d'] || keys['arrowright']) ax += 1;
      let aim = null;
      if (mouse.inside) {
        aim = Math.atan2(mouse.y - shipScreen.y, mouse.x - shipScreen.x);
        if (mouse.down && ax === 0 && ay === 0) { ax = Math.cos(aim); ay = Math.sin(aim); }
      }
      return { ax, ay, aim, brake: !!keys[' '] };
    },
    scanHeld() { return !!keys['e'] || mouse.down; },
  };
}
