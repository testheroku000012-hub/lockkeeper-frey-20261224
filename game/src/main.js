// The Lockkeeper: keep three basins, match three gates, light the harbour.
// Movement, interactions and the quest chain live here; drawing is render.js.

import { WORLD, CANAL_Y, CANAL_HALF, BASINS, LOCKS, SLUICES, VILLAGES, LIGHTHOUSE, MILL, CAUSEWAYS, NPCS, BELLS, basinAt, inCanal } from './world.js';
import { createWater, turnWheel, gateOpen, causewayDry, boatFloats, resetWater, updateWater, LEVEL_NAMES } from './water.js';
import { QUESTS, questDone } from './quests.js';
import { createInput, moveVector } from './input.js';
import { drawWorld, drawHud, drawOverlays } from './render.js';
import { applyShot } from './shots.js';
import { unlockAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function freshState() {
  return {
    mode: 'title', time: 0, elapsed: 0, quest: 0,
    water: createWater(),
    player: { x: 360, y: 575, walk: 0 },
    boat: { x: 330, y: 765, vx: 0, vy: 0, angle: 0 },
    aboard: false, deliveredGrain: false, hasOil: false, deliveredOil: false, lit: false,
    bells: new Set(), mapOpen: false, cam: null,
    message: '', messageT: 0, speech: '', speechT: 0, prompt: '',
    logs: [
      { x: 1100, y: 700, a: 0.4, vx: 26 }, { x: 1450, y: 810, a: -0.3, vx: -20 },
      { x: 1850, y: 705, a: 0.2, vx: 22 }, { x: 2100, y: 805, a: 0.9, vx: -17 },
    ],
  };
}

let s = freshState();
const params = new URLSearchParams(location.search);
if (params.get('shot')) applyShot(s, params.get('shot'));

function say(text, secs = 3.4) { s.message = text; s.messageT = secs; }
function speak(text) { s.speech = text; s.speechT = 5.5; }

function near(x, y, r) {
  const p = s.aboard ? s.boat : s.player;
  return Math.hypot(p.x - x, p.y - y) < r;
}

function nearestSluice() {
  if (s.aboard) return null;
  return SLUICES.find((sl) => Math.hypot(s.player.x - sl.x, s.player.y - sl.y) < 92) || null;
}

function interact() {
  unlockAudio();
  if (s.mode === 'title') { s.mode = 'play'; say('Elder Wren is waiting in Lowmere — follow the golden route ★'); return; }
  if (s.mode === 'win') return;
  if (s.mode !== 'play') return;
  const sl = nearestSluice();
  if (sl) { raiseWater(sl); return; }
  if (!s.aboard && near(MILL.x, MILL.y, 105) && !s.hasOil) {
    s.hasOil = true; sfx('quest');
    say('Lighthouse oil taken. Raise Midford to MID and sail east.');
    return;
  }
  if (!s.aboard && near(LIGHTHOUSE.x, LIGHTHOUSE.y + 60, 130)) {
    if (s.deliveredOil && !s.lit) {
      s.lit = true; s.mode = 'win'; sfx('win');
      statusEl.textContent = 'The Last Light burns. You win.';
    } else speak('The lamp is cold. It needs the mill oil, carried through all three locks.');
    return;
  }
  if (s.aboard) {
    // Climb to the north towpath wherever you are: never trapped by water.
    s.aboard = false;
    s.player.x = s.boat.x; s.player.y = CANAL_Y - CANAL_HALF - 42;
    s.boat.vx = 0; s.boat.vy = 0;
    say('Ashore on the towpath.');
    return;
  }
  if (near(s.boat.x, s.boat.y, 110)) {
    const basin = basinAt(s.boat.x);
    if (boatFloats(s.water, basin)) {
      s.aboard = true; sfx('gate');
      say('Aboard. WASD sails, Shift hurries, E goes ashore.');
    } else {
      say(`Your boat sits in mud — ${BASINS[basin].name} is LOW. Raise it at a sluice wheel.`);
    }
    return;
  }
  const npc = NPCS.find((n) => near(n.x, n.y, 92));
  if (npc) { speak(`${npc.name}: “${npc.line}”`); sfx('bell'); }
}

function raiseWater(sl) {
  if (turnWheel(s.water, sl.basin, +1)) {
    sfx('wheel');
    say(`${BASINS[sl.basin].name} rising to ${LEVEL_NAMES[s.water.level[sl.basin]]}`);
    checkGates();
  } else say(`${BASINS[sl.basin].name} is already HIGH.`);
}

function lowerWater() {
  const sl = nearestSluice();
  if (!sl || s.mode !== 'play') return;
  unlockAudio();
  if (turnWheel(s.water, sl.basin, -1)) {
    sfx('wheel');
    say(`${BASINS[sl.basin].name} draining to ${LEVEL_NAMES[s.water.level[sl.basin]]}`);
    checkGates();
  } else say(`${BASINS[sl.basin].name} is already LOW.`);
}

function checkGates() {
  LOCKS.forEach((lock, i) => {
    if (gateOpen(s.water, i)) setTimeout(() => sfx('gate'), 350);
  });
}

const input = createInput(canvas, (key) => {
  unlockAudio();
  if (key === 'enter' && s.mode === 'title') interact();
  else if (key === 'enter' && s.mode === 'win') { const lit = false; s = freshState(); s.mode = 'play'; say('A new morning on the canal.'); }
  else if (key === 'click' && s.mode === 'title') interact();
  else if (key === 'click' && s.mode === 'play') interact();
  else if (key === 'e') interact();
  else if (key === 'q') lowerWater();
  else if (key === 'm' && (s.mode === 'play' || s.mode === 'pause')) s.mapOpen = !s.mapOpen;
  else if ((key === 'p' || key === 'escape') && s.mode === 'play') { if (s.mapOpen) s.mapOpen = false; else s.mode = 'pause'; }
  else if ((key === 'p' || key === 'escape') && s.mode === 'pause') s.mode = 'play';
  else if (key === 'escape' && s.mode === 'win') s.mode = 'play';
  else if (key === 'r' && s.mode === 'play') { resetWater(s.water); say('Water reset: Lowmere LOW, Midford HIGH, Highport LOW.'); }
});

function walkable(x, y) {
  if (x < 46 || x > WORLD.w - 46 || y < 150 || y > WORLD.h - 46) return false;
  if (!inCanal(x, y)) return true;
  // Dry causeway stones, or a village dock plank, are the ways over water.
  const c = CAUSEWAYS.find((cw) => Math.abs(x - cw.x) < 30);
  if (c && causewayDry(s.water, c.basin)) return true;
  const dock = VILLAGES.find((v) => Math.abs(x - v.dock.x) < 48 && y < v.dock.y + 42);
  if (dock) return true;
  return false;
}

function update(dt) {
  s.time += dt;
  if (s.messageT > 0 && s.messageT < 90) s.messageT -= dt;
  if (s.speechT > 0) s.speechT -= dt;
  updateWater(s.water, dt);
  for (const log of s.logs) {
    log.x += log.vx * dt; log.a += dt * 0.12;
    if (log.x < 940 || log.x > 2200) log.vx *= -1;
    log.x = Math.max(920, Math.min(2220, log.x));
  }
  if (s.mode !== 'play') { s.prompt = ''; return; }
  s.elapsed += dt;

  const mv = moveVector(input);
  const hurry = input.keys.has('shift');
  if (s.aboard) {
    const basin = basinAt(s.boat.x);
    const power = boatFloats(s.water, basin) ? (hurry ? 460 : 320) : 0;
    s.boat.vx += mv.x * power * dt * 2.2;
    s.boat.vy += mv.y * power * dt * 2.2;
    s.boat.vx *= Math.pow(0.32, dt); s.boat.vy *= Math.pow(0.32, dt);
    const sp = Math.hypot(s.boat.vx, s.boat.vy), max = hurry ? 430 : 305;
    if (sp > max) { s.boat.vx *= max / sp; s.boat.vy *= max / sp; }
    let nx = s.boat.x + s.boat.vx * dt;
    // A shut gate is a wall; an open gate is a road.
    LOCKS.forEach((lock, i) => {
      if (!gateOpen(s.water, i) && Math.abs(s.boat.x - lock.x) >= 66 && Math.abs(nx - lock.x) < 66) {
        nx = lock.x + Math.sign(s.boat.x - lock.x) * 66;
        s.boat.vx = 0;
        say(`${lock.name} is SHUT — match the water on both sides.`, 2.2);
      }
    });
    s.boat.x = Math.max(90, Math.min(2500, nx));
    s.boat.y = Math.max(CANAL_Y - CANAL_HALF + 34, Math.min(CANAL_Y + CANAL_HALF - 34, s.boat.y + s.boat.vy * dt));
    if (sp > 26) {
      const target = Math.atan2(s.boat.vy, s.boat.vx);
      let d = target - s.boat.angle;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      s.boat.angle += d * Math.min(1, dt * 5);
    }
    s.player.x = s.boat.x; s.player.y = s.boat.y;
    for (const log of s.logs) {
      if (Math.hypot(s.boat.x - log.x, s.boat.y - log.y) < 58) {
        s.boat.vx *= 0.35; s.boat.vy *= 0.35; sfx('bump');
        say('Thump — a drifting log steals your speed.', 1.8);
        log.x += Math.sign(log.x - s.boat.x || 1) * 46;
      }
    }
    // Deliveries happen by arriving at the right dock with the right cargo.
    if (!s.deliveredGrain && Math.abs(s.boat.x - VILLAGES[1].dock.x) < 105) {
      s.deliveredGrain = true; sfx('quest');
      speak('Miller Bram: “Grain received! My mill keeps the lighthouse oil, across the causeway. Drain us to LOW to walk it.”');
    }
    if (s.hasOil && !s.deliveredOil && Math.abs(s.boat.x - VILLAGES[2].dock.x) < 105) {
      s.deliveredOil = true; sfx('quest');
      speak('Harbourmaster Ivo: “Oil for the Last Light! Raise Highport to HIGH at the LOCK III wheel and sail through.”');
    }
  } else {
    const speed = hurry ? 345 : 238;
    const nx = s.player.x + mv.x * speed * dt;
    const ny = s.player.y + mv.y * speed * dt;
    if (walkable(nx, s.player.y)) s.player.x = nx;
    if (walkable(s.player.x, ny)) s.player.y = ny;
    if (mv.x || mv.y) s.player.walk += dt * (hurry ? 13 : 10);
  }

  BELLS.forEach((b, i) => {
    const p = s.aboard ? s.boat : s.player;
    if (!s.bells.has(i) && Math.hypot(p.x - b.x, p.y - b.y) < 46) {
      s.bells.add(i); sfx('bell');
      say(`Tide bell ${s.bells.size}/8 rings as the water moves.`);
    }
  });

  while (s.quest < QUESTS.length && questDone(s.quest, s)) {
    s.quest++;
    if (s.quest < QUESTS.length) { sfx('quest'); say(`Task complete — next: ${QUESTS[s.quest].title}`); }
  }
  const q = QUESTS[Math.min(s.quest, QUESTS.length - 1)];
  statusEl.textContent = s.lit ? 'The Last Light burns. You win.' : `${q.title}. ${q.text}`;

  // Context prompt: one clear verb at a time.
  const sl = nearestSluice();
  if (sl) s.prompt = `${sl.name}:  E raise ${BASINS[sl.basin].name} (${LEVEL_NAMES[s.water.level[sl.basin]]})  ·  Q lower`;
  else if (s.aboard) s.prompt = boatFloats(s.water, basinAt(s.boat.x)) ? 'WASD sail · Shift hurry · E go ashore' : 'Stranded in mud — E climb to the towpath, then raise the water';
  else if (near(s.boat.x, s.boat.y, 110)) s.prompt = boatFloats(s.water, basinAt(s.boat.x)) ? 'E board your boat' : 'Boat in mud — raise this basin to MID at a sluice wheel';
  else if (!s.hasOil && near(MILL.x, MILL.y, 105)) s.prompt = 'E take the lighthouse oil';
  else if (near(LIGHTHOUSE.x, LIGHTHOUSE.y + 60, 130)) s.prompt = s.deliveredOil ? 'E light the lighthouse ★' : 'The lamp needs mill oil from Midford';
  else if (NPCS.some((n) => near(n.x, n.y, 92))) s.prompt = 'E talk';
  else s.prompt = '';
}

function resize() {
  const dpr = Math.min(1.5, devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
}
addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  const vw = canvas.width, vh = canvas.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawWorld(ctx, s, vw, vh);
  drawHud(ctx, s, vw, vh);
  drawOverlays(ctx, s, vw, vh);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
