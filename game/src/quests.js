// One clear job, in five legs, each leg teaching one use of the water:
// float the boat, match a gate, drain a causeway, match again, rise to the light.

export const QUESTS = [
  {
    title: '1 · FLOAT THE BOAT',
    text: 'At the LOWMERE SLUICE press E to raise Lowmere Basin to MID, then board your boat at the Lowmere dock (E).',
    target: { x: 470, y: 575, label: 'LOWMERE SLUICE' },
  },
  {
    title: '2 · MATCH THE GATE',
    text: 'Match Midford Basin to Lowmere at the LOCK I WHEEL (Q lowers, E raises) so the gate opens, then sail through and deliver the grain to Midford dock.',
    target: { x: 1260, y: 648, label: 'MIDFORD DOCK' },
  },
  {
    title: '3 · DRAIN THE CAUSEWAY',
    text: 'The mill holds lighthouse oil across the water. Lower Midford to LOW at the LOCK I WHEEL, walk the dry causeway south, and take the oil (E).',
    target: { x: 1260, y: 1085, label: 'MIDFORD MILL' },
  },
  {
    title: '4 · EAST TO HIGHPORT',
    text: 'Raise Midford back to MID, board your boat, match Highport to MID at the LOCK II WHEEL, sail east and deliver the oil at Highport dock.',
    target: { x: 1970, y: 648, label: 'HIGHPORT DOCK' },
  },
  {
    title: '5 · RISE TO THE LAST LIGHT',
    text: 'The harbour sits HIGH. Raise Highport to HIGH at the LOCK III WHEEL, sail through the last gate, dock, and light the lighthouse (E).',
    target: { x: 2435, y: 600, label: 'THE LAST LIGHT' },
  },
];

export function questDone(index, s) {
  switch (index) {
    case 0: return s.aboard && s.water.level[0] >= 1;
    case 1: return s.deliveredGrain;
    case 2: return s.hasOil;
    case 3: return s.deliveredOil;
    case 4: return s.lit;
    default: return false;
  }
}
