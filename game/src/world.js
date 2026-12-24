// The valley of the Three Locks: one canal, three basins, three villages.
// Every place the player can reach is named here so the map, the route line
// and the quest text all agree about the world.

export const WORLD = { w: 2600, h: 1500 };
export const CANAL_Y = 750;          // centre line of the canal
export const CANAL_HALF = 118;       // half width of the water

// Basins run west to east. Each holds its own water level: 0 low, 1 mid, 2 high.
// A lock gate between two basins opens only while their levels match.
export const BASINS = [
  { id: 'A', name: 'Lowmere Basin', x0: 60, x1: 860 },
  { id: 'B', name: 'Midford Basin', x0: 860, x1: 1660 },
  { id: 'C', name: 'Highport Basin', x0: 1660, x1: 2280 },
  { id: 'D', name: 'Lighthouse Harbour', x0: 2280, x1: 2540 },
];

export const LOCKS = [
  { id: 0, name: 'LOCK I', x: 860 },
  { id: 1, name: 'LOCK II', x: 1660 },
  { id: 2, name: 'LOCK III', x: 2280 },
];

// Sluice wheels on the north towpath. Each wheel raises or lowers one named
// basin; the keeper reaches every wheel on foot, whatever the water is doing.
export const SLUICES = [
  { name: 'LOWMERE SLUICE', basin: 0, x: 470, y: 575 },
  { name: 'LOCK I WHEEL', basin: 1, x: 860, y: 575 },
  { name: 'LOCK II WHEEL', basin: 2, x: 1660, y: 575 },
  { name: 'LOCK III WHEEL', basin: 2, x: 2280, y: 575 },
];

export const VILLAGES = [
  { name: 'LOWMERE', x: 330, y: 470, basin: 0, roof: '#b5542d', dock: { x: 330, y: 648 } },
  { name: 'MIDFORD', x: 1260, y: 455, basin: 1, roof: '#7a4a8c', dock: { x: 1260, y: 648 } },
  { name: 'HIGHPORT', x: 1970, y: 450, basin: 2, roof: '#2d6a8c', dock: { x: 1970, y: 648 } },
];

export const LIGHTHOUSE = { x: 2435, y: 600, name: 'THE LAST LIGHT' };
export const MILL = { x: 1260, y: 1085, name: 'MIDFORD MILL' };

// A stone causeway crosses each basin. It is walkable only at LOW water;
// at MID or HIGH the canal covers it and the boat is the way across.
export const CAUSEWAYS = [
  { basin: 0, x: 560 },
  { basin: 1, x: 1260 },
  { basin: 2, x: 1970 },
];

export const NPCS = [
  { id: 'elder', name: 'Elder Wren', x: 395, y: 545, color: '#e8b64c', line: 'The boat sits in mud, keeper. Raise our water to MID and she will float again.' },
  { id: 'miller', name: 'Miller Bram', x: 1335, y: 530, color: '#c46a9a', line: 'Grain received! My mill keeps the lighthouse oil, across the causeway. Drain us to LOW to walk it.' },
  { id: 'keeper2', name: 'Ferry Nan', x: 1040, y: 980, color: '#6ab04c', line: 'Logs drift with the current. Bump one and you lose your speed, nothing worse.' },
  { id: 'harbour', name: 'Harbourmaster Ivo', x: 2045, y: 525, color: '#4c8ce8', line: 'Oil for the Last Light! Raise Highport to HIGH and Lock III will let you through.' },
  { id: 'child', name: 'Pip', x: 610, y: 1010, color: '#e86a4c', line: 'I hid eight tide bells round the valley. They ring when the water moves!' },
  { id: 'goatherd', name: 'Old Tam', x: 1820, y: 1040, color: '#9a7b4f', line: 'Goats know: low water, dry feet. High water, take the boat.' },
];

export const BELLS = [
  { x: 180, y: 300 }, { x: 700, y: 1120 }, { x: 980, y: 330 }, { x: 1500, y: 1150 },
  { x: 1780, y: 320 }, { x: 2140, y: 1120 }, { x: 420, y: 1240 }, { x: 2380, y: 1010 },
];

// Deterministic scatter so every visit (and every screenshot) sees the same valley.
export function seededScatter(count, seed, place) {
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const out = [];
  for (let i = 0; i < count; i++) out.push(place(rnd, i));
  return out;
}

export const TREES = seededScatter(150, 1234567, (rnd) => {
  const x = 70 + rnd() * (WORLD.w - 140);
  let y = 120 + rnd() * (WORLD.h - 240);
  if (Math.abs(y - CANAL_Y) < CANAL_HALF + 55) y = y < CANAL_Y ? CANAL_Y - CANAL_HALF - 70 - rnd() * 160 : CANAL_Y + CANAL_HALF + 70 + rnd() * 160;
  return { x, y, r: 17 + rnd() * 20, tone: rnd() };
});

export const HOUSES = [];
for (const v of VILLAGES) {
  const spots = [[-95, -55], [-35, -80], [35, -75], [95, -45], [-70, 25], [70, 20], [0, -125]];
  spots.forEach(([dx, dy], i) => HOUSES.push({ x: v.x + dx, y: v.y + dy, w: 54 + (i % 3) * 10, h: 42 + (i % 2) * 10, roof: v.roof, village: v.name }));
}

export function basinAt(x) {
  for (let i = 0; i < BASINS.length; i++) if (x < BASINS[i].x1) return i;
  return BASINS.length - 1;
}

export function inCanal(x, y) {
  return Math.abs(y - CANAL_Y) < CANAL_HALF && x > 50 && x < 2550;
}
