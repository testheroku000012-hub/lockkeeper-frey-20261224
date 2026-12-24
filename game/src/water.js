// Water is the road system. Each basin has a level (0 low, 1 mid, 2 high);
// lock wheels move one basin at a time, gates open when neighbours match,
// causeways appear at low water and docks work at mid water or above.
// The keeper can always reach a wheel on foot, so no order can soft-lock.

export const LEVEL_NAMES = ['LOW', 'MID', 'HIGH'];

export function createWater() {
  return {
    // A stranded low, B high, C low, the harbour held high behind Lock III.
    level: [0, 2, 0, 2],
    shown: [0, 2, 0, 2],   // animated value the renderer draws
    turns: 0,
  };
}

export function turnWheel(water, basin, dir) {
  const next = Math.max(0, Math.min(2, water.level[basin] + dir));
  if (next === water.level[basin]) return false;
  water.level[basin] = next;
  water.turns++;
  return true;
}

export function gateOpen(water, lockIndex) {
  return water.level[lockIndex] === water.level[lockIndex + 1];
}

export function causewayDry(water, basin) {
  return water.level[basin] === 0;
}

export function dockUsable(water, basin) {
  return water.level[basin] >= 1;
}

export function boatFloats(water, basin) {
  return water.level[basin] >= 1;
}

export function resetWater(water) {
  water.level = [0, 2, 0, 2];
}

export function updateWater(water, dt) {
  for (let i = 0; i < 4; i++) {
    const diff = water.level[i] - water.shown[i];
    water.shown[i] += Math.sign(diff) * Math.min(Math.abs(diff), dt * 0.55);
  }
}

// Colour of a basin's canal at its animated level: dry mud, teal, deep blue.
export function basinColour(shown) {
  if (shown < 0.5) return '#8a6b42';
  if (shown < 1.5) return '#2e8fa3';
  return '#1d5f9e';
}
