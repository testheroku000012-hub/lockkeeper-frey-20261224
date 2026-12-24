// Deterministic screenshot scenes (?shot=cover|causeway|harbour|win).
// Each one is a real moment of play: same world, same rules, posed mid-task
// so the cover shows map, keeper, route, landmarks, task and boat at once.

export function applyShot(s, name) {
  s.mode = 'play';
  if (name === 'cover') {
    // Sailing east through the open Lock I, Midford ahead, route lit.
    s.water.level = [1, 1, 0, 2]; s.water.shown = [1, 1, 0, 2];
    s.quest = 1; s.aboard = true;
    s.boat.x = 820; s.boat.y = 745; s.boat.angle = 0;
    s.player.x = 820; s.player.y = 745;
    s.cam = { x: 880, y: 675, zoom: 0.72 };
    s.message = 'LOCK I OPEN — levels matched at MID'; s.messageT = 99;
  } else if (name === 'causeway') {
    // Midford drained: the stone causeway stands dry, mill across the mud.
    s.water.level = [1, 0, 0, 2]; s.water.shown = [1, 0, 0, 2];
    s.quest = 2; s.deliveredGrain = true; s.aboard = false;
    s.boat.x = 1260; s.boat.y = 760; s.boat.angle = 0.1;
    s.player.x = 1260; s.player.y = 828; s.player.walk = 1.2;
    s.cam = { x: 1260, y: 760, zoom: 0.8 };
    s.message = 'MIDFORD AT LOW — the causeway is dry'; s.messageT = 99;
  } else if (name === 'harbour') {
    // Raised to HIGH, sailing the last gate toward the lighthouse.
    s.water.level = [1, 1, 2, 2]; s.water.shown = [1, 1, 2, 2];
    s.quest = 4; s.deliveredGrain = true; s.hasOil = true; s.deliveredOil = true;
    s.aboard = true;
    s.boat.x = 2220; s.boat.y = 750; s.boat.angle = 0;
    s.player.x = 2220; s.player.y = 750;
    s.cam = { x: 2080, y: 675, zoom: 0.72 };
    s.message = 'LOCK III OPEN — Highport matched the harbour at HIGH'; s.messageT = 99;
  } else if (name === 'win') {
    s.water.level = [1, 1, 2, 2]; s.water.shown = [1, 1, 2, 2];
    s.quest = 4; s.deliveredGrain = true; s.hasOil = true; s.deliveredOil = true;
    s.lit = true; s.aboard = false; s.mode = 'win';
    s.bells = new Set([0, 1, 2, 3, 4, 5]);
    s.boat.x = 2400; s.boat.y = 790; s.boat.angle = -0.2;
    s.player.x = 2435; s.player.y = 700;
    s.elapsed = 754; s.water.turns = 9;
    s.cam = { x: 1930, y: 680, zoom: 0.72 };
  }
  return s;
}
