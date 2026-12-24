// Keyboard, mouse and touch, normalised into one small state object.
// WASD / arrows move, E interacts, Q lowers water, Shift hurries,
// M opens the big map, P pauses, R resets the water.

export function createInput(canvas, onPress) {
  const keys = new Set();
  const input = { keys, joy: null, pressed: new Set() };

  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!keys.has(k)) { input.pressed.add(k); onPress(k); }
    keys.add(k);
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (e.pointerType === 'touch' && x < 0.45 && y > 0.45) {
      input.joy = { id: e.pointerId, ox: x, oy: y, dx: 0, dy: 0 };
    } else {
      onPress('click');
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!input.joy || e.pointerId !== input.joy.id) return;
    const r = canvas.getBoundingClientRect();
    input.joy.dx = ((e.clientX - r.left) / r.width - input.joy.ox) * 4;
    input.joy.dy = ((e.clientY - r.top) / r.height - input.joy.oy) * 4;
  });
  const end = (e) => { if (input.joy && e.pointerId === input.joy.id) input.joy = null; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  return input;
}

export function moveVector(input) {
  let x = 0, y = 0;
  const k = input.keys;
  if (k.has('a') || k.has('arrowleft')) x -= 1;
  if (k.has('d') || k.has('arrowright')) x += 1;
  if (k.has('w') || k.has('arrowup')) y -= 1;
  if (k.has('s') || k.has('arrowdown')) y += 1;
  if (input.joy) { x += Math.max(-1, Math.min(1, input.joy.dx)); y += Math.max(-1, Math.min(1, input.joy.dy)); }
  const len = Math.hypot(x, y);
  return len > 1 ? { x: x / len, y: y / len } : { x, y };
}
