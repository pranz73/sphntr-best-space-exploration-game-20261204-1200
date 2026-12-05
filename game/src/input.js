// input.js — keyboard and mouse state for DRIFTWARD.

export function makeInput(canvas) {
  const input = { keys: new Set(), mouseDown: false, mouseX: 0, mouseY: 0, clicked: false };
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    input.keys.add(k);
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
  });
  window.addEventListener("keyup", (e) => input.keys.delete(e.key.toLowerCase()));
  canvas.addEventListener("mousedown", (e) => { input.mouseDown = true; input.clicked = true; setMouse(e); });
  window.addEventListener("mouseup", () => { input.mouseDown = false; });
  canvas.addEventListener("mousemove", setMouse);
  function setMouse(e) {
    const r = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - r.left) / r.width) * canvas.width;
    input.mouseY = ((e.clientY - r.top) / r.height) * canvas.height;
  }
  return input;
}
