// Drawing the valley: terrain, water that visibly rises and falls, villages,
// locks, the keeper and boat, the golden route, gauges and the living minimap.

import { WORLD, CANAL_Y, CANAL_HALF, BASINS, LOCKS, SLUICES, VILLAGES, LIGHTHOUSE, MILL, CAUSEWAYS, NPCS, BELLS, TREES, HOUSES } from './world.js';
import { LEVEL_NAMES, gateOpen, causewayDry, basinColour } from './water.js';
import { QUESTS } from './quests.js';

const FONT = 'system-ui, "Segoe UI", Roboto, sans-serif';

function pill(ctx, x, y, text, size = 17, bg = 'rgba(16,34,24,0.82)', fg = '#fff7e0') {
  ctx.font = `700 ${size}px ${FONT}`;
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - size * 0.85, w, size * 1.55, 9); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  return w;
}

function label(ctx, x, y, text, size = 20) { pill(ctx, x, y, text, size); }

export function cameraFor(s, vw, vh) {
  if (s.cam) return s.cam;
  const focus = s.aboard ? s.boat : s.player;
  const zoom = Math.max(0.62, Math.min(1.05, vw / 1400));
  const x = Math.max(vw / zoom / 2 - 60, Math.min(WORLD.w - vw / zoom / 2 + 60, focus.x));
  const y = Math.max(vh / zoom / 2 - 40, Math.min(WORLD.h - vh / zoom / 2 + 40, focus.y));
  return { x, y, zoom };
}

function drawTerrain(ctx, s) {
  ctx.fillStyle = '#69a854'; ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  // Meadow patches and ploughed fields.
  const patches = ['#74b45c', '#5f9c4b', '#7fb968', '#639f52'];
  for (let i = 0; i < 46; i++) {
    const x = (i * 613) % WORLD.w, y = (i * 389) % WORLD.h;
    if (Math.abs(y - CANAL_Y) < CANAL_HALF + 70) continue;
    ctx.fillStyle = patches[i % 4];
    ctx.beginPath(); ctx.ellipse(x, y, 130 + (i % 5) * 34, 62 + (i % 3) * 26, i, 0, 7); ctx.fill();
  }
  for (let i = 0; i < 7; i++) {
    const x = 160 + i * 350, y = i % 2 ? 1180 : 210;
    ctx.fillStyle = i % 2 ? '#c9a44e' : '#a8b84e'; ctx.fillRect(x, y, 230, 120);
    ctx.strokeStyle = 'rgba(90,70,20,0.35)'; ctx.lineWidth = 3;
    for (let r = 12; r < 120; r += 18) { ctx.beginPath(); ctx.moveTo(x, y + r); ctx.lineTo(x + 230, y + r); ctx.stroke(); }
  }
  // Northern hills with snow caps: the horizon landmarks.
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 310, h = 150 + ((i * 47) % 90);
    ctx.fillStyle = '#4a7a5e';
    ctx.beginPath(); ctx.moveTo(x - 190, 210); ctx.lineTo(x, 210 - h); ctx.lineTo(x + 190, 210); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#eef6f2';
    ctx.beginPath(); ctx.moveTo(x - 42, 210 - h + 44); ctx.lineTo(x, 210 - h); ctx.lineTo(x + 42, 210 - h + 44); ctx.lineTo(x + 14, 210 - h + 34); ctx.lineTo(x, 210 - h + 48); ctx.lineTo(x - 16, 210 - h + 34); ctx.closePath(); ctx.fill();
  }
  // South woods band.
  ctx.fillStyle = '#477f43'; ctx.fillRect(0, WORLD.h - 120, WORLD.w, 120);
}

function drawCanal(ctx, s) {
  // Stone banks and the north towpath the keeper walks.
  ctx.fillStyle = '#9b8f7a'; ctx.fillRect(40, CANAL_Y - CANAL_HALF - 26, WORLD.w - 80, 26);
  ctx.fillRect(40, CANAL_Y + CANAL_HALF, WORLD.w - 80, 22);
  ctx.fillStyle = '#cbb98d'; ctx.fillRect(40, CANAL_Y - CANAL_HALF - 58, WORLD.w - 80, 34);
  ctx.strokeStyle = 'rgba(120,95,55,0.5)'; ctx.lineWidth = 3; ctx.setLineDash([16, 14]);
  ctx.beginPath(); ctx.moveTo(50, CANAL_Y - CANAL_HALF - 41); ctx.lineTo(WORLD.w - 50, CANAL_Y - CANAL_HALF - 41); ctx.stroke();
  ctx.setLineDash([]);
  // Water per basin: colour and width follow the animated level.
  BASINS.forEach((b, i) => {
    const shown = s.water.shown[i];
    const half = CANAL_HALF * (0.42 + shown * 0.29);
    ctx.fillStyle = basinColour(shown);
    ctx.fillRect(b.x0, CANAL_Y - half, b.x1 - b.x0, half * 2);
    if (shown < 0.6) { // cracked mud with puddles at low water
      ctx.fillStyle = 'rgba(70,50,28,0.55)';
      for (let j = 0; j < 14; j++) {
        const x = b.x0 + 40 + ((j * 173 + i * 61) % Math.max(60, b.x1 - b.x0 - 80));
        ctx.beginPath(); ctx.ellipse(x, CANAL_Y + ((j * 37) % 90) - 45, 34, 9, 0, 0, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(120,190,205,0.8)';
      for (let j = 0; j < 6; j++) {
        const x = b.x0 + 70 + ((j * 211 + i * 43) % Math.max(60, b.x1 - b.x0 - 140));
        ctx.beginPath(); ctx.ellipse(x, CANAL_Y + ((j * 53) % 70) - 35, 40, 10, 0, 0, 7); ctx.fill();
      }
    } else { // moving sparkle lines
      ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 3;
      for (let j = 0; j < 12; j++) {
        const x = b.x0 + 30 + ((j * 149 + Math.floor(s.time * 26)) % Math.max(60, b.x1 - b.x0 - 60));
        const y = CANAL_Y - half + 18 + ((j * 41) % Math.max(20, half * 2 - 36));
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 42, y); ctx.stroke();
      }
    }
    pill(ctx, (b.x0 + b.x1) / 2, CANAL_Y + CANAL_HALF + 52, `${b.name} · ${LEVEL_NAMES[s.water.level[i]]}`, 16,
      s.water.level[i] === 0 ? 'rgba(105,74,35,0.9)' : 'rgba(15,70,105,0.9)');
  });
  // Causeways: dry stone at LOW, drowned posts otherwise.
  for (const c of CAUSEWAYS) {
    const dry = causewayDry(s.water, c.basin);
    ctx.fillStyle = dry ? '#d8c9a3' : 'rgba(216,201,163,0.28)';
    ctx.fillRect(c.x - 26, CANAL_Y - CANAL_HALF - 24, 52, CANAL_HALF * 2 + 48);
    ctx.strokeStyle = dry ? '#8a7a55' : 'rgba(90,70,40,0.5)'; ctx.lineWidth = 3;
    for (let y = CANAL_Y - CANAL_HALF; y < CANAL_Y + CANAL_HALF; y += 34) {
      ctx.beginPath(); ctx.moveTo(c.x - 26, y); ctx.lineTo(c.x + 26, y); ctx.stroke();
    }
    if (dry) label(ctx, c.x, CANAL_Y - CANAL_HALF - 86, 'DRY CAUSEWAY', 15);
  }
}

function drawLocks(ctx, s) {
  LOCKS.forEach((lock, i) => {
    const open = gateOpen(s.water, i);
    // Stone piers.
    ctx.fillStyle = '#7d7466';
    ctx.fillRect(lock.x - 20, CANAL_Y - CANAL_HALF - 30, 40, 66);
    ctx.fillRect(lock.x - 20, CANAL_Y + CANAL_HALF - 36, 40, 66);
    ctx.fillStyle = '#958a78';
    ctx.fillRect(lock.x - 26, CANAL_Y - CANAL_HALF - 38, 52, 14);
    ctx.fillRect(lock.x - 26, CANAL_Y + CANAL_HALF + 24, 52, 14);
    // Timber gates: swung open against the piers, or shut across the canal.
    ctx.fillStyle = '#7a4a26'; ctx.strokeStyle = '#4c2c12'; ctx.lineWidth = 3;
    const swing = open ? 1.25 : 0.06;
    for (const side of [-1, 1]) {
      const hingeY = CANAL_Y + side * CANAL_HALF;
      const tipX = lock.x + Math.sin(swing) * CANAL_HALF * 0.98;
      const tipY = hingeY - side * Math.cos(swing) * CANAL_HALF * 0.98;
      ctx.beginPath();
      ctx.moveTo(lock.x - 15, hingeY); ctx.lineTo(tipX - 15, tipY); ctx.lineTo(tipX + 15, tipY); ctx.lineTo(lock.x + 15, hingeY);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd94c';
      ctx.beginPath(); ctx.arc(tipX, tipY, 10, 0, 7); ctx.fill();
      ctx.fillStyle = '#7a4a26';
    }
    label(ctx, lock.x, CANAL_Y - CANAL_HALF - 122, `${lock.name} ${open ? '· OPEN' : '· SHUT'}`, 22);
    // Level pips either side explain the gate at a glance.
    for (const [basin, dx] of [[i, -78], [i + 1, 78]]) {
      for (let p = 0; p < 3; p++) {
        ctx.fillStyle = p <= s.water.level[basin] ? '#ffd94c' : 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.arc(lock.x + dx, CANAL_Y - CANAL_HALF - 74 + p * 0, 1, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(lock.x + dx + (p - 1) * 20, CANAL_Y - CANAL_HALF - 74, 7, 0, 7); ctx.fill();
      }
    }
  });
  // Sluice wheels.
  for (const sl of SLUICES) {
    const shown = s.water.shown[sl.basin];
    ctx.fillStyle = '#6b5a43'; ctx.fillRect(sl.x - 8, sl.y + 16, 16, 34);
    ctx.save(); ctx.translate(sl.x, sl.y); ctx.rotate(shown * 2.1 + s.time * 0.05);
    ctx.strokeStyle = '#a63d2a'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.stroke();
    ctx.lineWidth = 7;
    for (let a = 0; a < 4; a++) {
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a * Math.PI / 2) * 34, Math.sin(a * Math.PI / 2) * 34); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#ffd94c'; ctx.beginPath(); ctx.arc(sl.x, sl.y, 8, 0, 7); ctx.fill();
    label(ctx, sl.x, sl.y - 60, `${sl.name} → ${BASINS[sl.basin].name.split(' ')[0].toUpperCase()} ${LEVEL_NAMES[s.water.level[sl.basin]]}`, 17);
  }
}

function drawHouse(ctx, h) {
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(h.x, h.y + h.h / 2 + 8, h.w * 0.62, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#f3e5c8'; ctx.fillRect(h.x - h.w / 2, h.y - h.h / 2, h.w, h.h);
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(h.x - h.w / 2 - 8, h.y - h.h / 2 + 6); ctx.lineTo(h.x, h.y - h.h / 2 - 30); ctx.lineTo(h.x + h.w / 2 + 8, h.y - h.h / 2 + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3a20'; ctx.fillRect(h.x - 7, h.y + 2, 14, h.h / 2 - 2);
  ctx.fillStyle = '#ffe9a3';
  ctx.fillRect(h.x - h.w / 2 + 8, h.y - 8, 11, 11); ctx.fillRect(h.x + h.w / 2 - 19, h.y - 8, 11, 11);
}

function drawPlaces(ctx, s) {
  for (const h of HOUSES) drawHouse(ctx, h);
  for (const v of VILLAGES) {
    // Road from village to dock, wooden dock into the canal.
    ctx.strokeStyle = '#cbb98d'; ctx.lineWidth = 20;
    ctx.beginPath(); ctx.moveTo(v.x, v.y + 40); ctx.lineTo(v.dock.x, v.dock.y); ctx.stroke();
    ctx.fillStyle = '#8a6238'; ctx.fillRect(v.dock.x - 44, v.dock.y - 8, 88, 42);
    ctx.strokeStyle = '#5f3f1e'; ctx.lineWidth = 3;
    for (let x = -36; x <= 36; x += 18) { ctx.beginPath(); ctx.moveTo(v.dock.x + x, v.dock.y - 8); ctx.lineTo(v.dock.x + x, v.dock.y + 34); ctx.stroke(); }
    label(ctx, v.x, v.y - 172, v.name, 27);
  }
  // The mill south of Midford, wheel turning with the water.
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(MILL.x - 46, MILL.y - 40, 92, 84);
  ctx.fillStyle = '#6a4a8c';
  ctx.beginPath(); ctx.moveTo(MILL.x - 56, MILL.y - 36); ctx.lineTo(MILL.x, MILL.y - 92); ctx.lineTo(MILL.x + 56, MILL.y - 36); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(MILL.x + 62, MILL.y + 6); ctx.rotate(s.time * (0.4 + s.water.shown[1] * 0.5));
  ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.stroke();
  for (let a = 0; a < 6; a++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a * Math.PI / 3) * 36, Math.sin(a * Math.PI / 3) * 36); ctx.stroke(); }
  ctx.restore();
  label(ctx, MILL.x, MILL.y - 122, MILL.name, 18);
  // Lighthouse on its rock, beam sweeping once lit.
  const L = LIGHTHOUSE;
  ctx.fillStyle = '#8d8578';
  ctx.beginPath(); ctx.ellipse(L.x, L.y + 86, 105, 42, 0, 0, 7); ctx.fill();
  if (s.lit) {
    const a = s.time * 0.55;
    const grad = ctx.createRadialGradient(L.x, L.y - 118, 10, L.x, L.y - 118, 560);
    grad.addColorStop(0, 'rgba(255,240,170,0.55)'); grad.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(L.x, L.y - 118);
    ctx.arc(L.x, L.y - 118, 560, a - 0.24, a + 0.24); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(L.x, L.y - 118);
    ctx.arc(L.x, L.y - 118, 560, a + Math.PI - 0.24, a + Math.PI + 0.24); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#e8e2d4' : '#c23b2a';
    const w = 58 - i * 6;
    ctx.fillRect(L.x - w / 2, L.y + 70 - i * 38, w, 38);
  }
  ctx.fillStyle = '#33404f'; ctx.fillRect(L.x - 24, L.y - 152, 48, 34);
  ctx.fillStyle = s.lit ? '#ffe97a' : '#9fb4c4';
  ctx.beginPath(); ctx.arc(L.x, L.y - 135, 14, 0, 7); ctx.fill();
  ctx.fillStyle = '#c23b2a';
  ctx.beginPath(); ctx.moveTo(L.x - 32, L.y - 152); ctx.lineTo(L.x, L.y - 190); ctx.lineTo(L.x + 32, L.y - 152); ctx.closePath(); ctx.fill();
  label(ctx, L.x, L.y - 224, L.name, 19);
}

function drawNature(ctx, s) {
  for (const t of TREES) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath(); ctx.ellipse(t.x + 6, t.y + t.r * 0.8, t.r * 0.9, t.r * 0.34, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6a4a2c'; ctx.fillRect(t.x - 4, t.y, 8, t.r * 0.7);
    ctx.fillStyle = t.tone > 0.75 ? '#c97b3d' : t.tone > 0.4 ? '#3e7d3a' : '#2f6b34';
    ctx.beginPath(); ctx.arc(t.x, t.y - t.r * 0.4, t.r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath(); ctx.arc(t.x - t.r * 0.35, t.y - t.r * 0.75, t.r * 0.45, 0, 7); ctx.fill();
  }
  BELLS.forEach((b, i) => {
    if (s.bells.has(i)) return;
    const bob = Math.sin(s.time * 2.4 + i) * 4;
    ctx.fillStyle = '#ffd94c';
    ctx.beginPath(); ctx.arc(b.x, b.y + bob, 13, Math.PI, 0); ctx.fill();
    ctx.fillRect(b.x - 13, b.y + bob, 26, 7);
    ctx.beginPath(); ctx.arc(b.x, b.y + bob + 12, 5, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,76,0.65)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(b.x, b.y + bob, 22 + Math.sin(s.time * 3 + i) * 4, 0, 7); ctx.stroke();
  });
  for (const log of s.logs) {
    ctx.save(); ctx.translate(log.x, log.y); ctx.rotate(log.a);
    ctx.fillStyle = '#7a5636'; ctx.beginPath(); ctx.roundRect(-34, -9, 68, 18, 9); ctx.fill();
    ctx.fillStyle = '#a97e50'; ctx.beginPath(); ctx.arc(30, 0, 8, 0, 7); ctx.fill();
    ctx.restore();
  }
}

function drawPerson(ctx, x, y, color, walk, hat = '#33404f') {
  const bob = Math.abs(Math.sin(walk)) * 4;
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(x, y + 20, 17, 7, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  const step = Math.sin(walk) * 11;
  ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x + step, y + 20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x - step, y + 20); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x - 13, y - 22 - bob, 26, 30, 9); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x - 12, y - 14 - bob); ctx.lineTo(x - 20, y + 2 - bob + step * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 12, y - 14 - bob); ctx.lineTo(x + 20, y + 2 - bob - step * 0.5); ctx.stroke();
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(x, y - 32 - bob, 12, 0, 7); ctx.fill();
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(x, y - 40 - bob, 17, 6, 0, 0, 7); ctx.fill();
  ctx.fillRect(x - 10, y - 54 - bob, 20, 15);
}

function drawBoat(ctx, s) {
  const b = s.boat;
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.angle);
  if (Math.hypot(b.vx, b.vy) > 24) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-52, -14); ctx.lineTo(-96, -30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-52, 14); ctx.lineTo(-96, 30); ctx.stroke();
  }
  ctx.fillStyle = '#8a4a26';
  ctx.beginPath();
  ctx.moveTo(58, 0); ctx.lineTo(30, -24); ctx.lineTo(-48, -24); ctx.lineTo(-58, 0); ctx.lineTo(-48, 24); ctx.lineTo(30, 24);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4c2c12'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#c98d54'; ctx.fillRect(-44, -17, 76, 34);
  ctx.fillStyle = '#2d6a8c'; ctx.fillRect(-16, -15, 34, 30);
  ctx.fillStyle = '#f3e5c8'; ctx.fillRect(-12, -11, 26, 22);
  ctx.fillStyle = '#b5542d';
  ctx.beginPath(); ctx.moveTo(-20, -15); ctx.lineTo(1, -30); ctx.lineTo(22, -15); ctx.closePath(); ctx.fill();
  // Cargo tells the story: grain sacks east, then the oil barrel.
  if (!s.deliveredGrain) {
    ctx.fillStyle = '#e3c878';
    for (const [x, y] of [[34, -10], [34, 9], [46, 0]]) { ctx.beginPath(); ctx.ellipse(x, y, 11, 8, 0, 0, 7); ctx.fill(); }
  } else if (s.hasOil && !s.deliveredOil) {
    ctx.fillStyle = '#33404f'; ctx.beginPath(); ctx.arc(38, 0, 13, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd94c'; ctx.beginPath(); ctx.arc(38, 0, 6, 0, 7); ctx.fill();
  }
  ctx.restore();
  if (s.aboard) drawPerson(ctx, b.x - 6, b.y - 8, '#c23b2a', 0, '#ffd94c');
}

function drawRoute(ctx, s) {
  if (s.mode !== 'play' && s.mode !== 'title') return;
  const q = QUESTS[Math.min(s.quest, QUESTS.length - 1)];
  if (s.lit) return;
  const from = s.aboard ? s.boat : s.player;
  ctx.strokeStyle = 'rgba(255,210,60,0.95)'; ctx.lineWidth = 6;
  ctx.setLineDash([18, 16]); ctx.lineDashOffset = -s.time * 42;
  ctx.beginPath(); ctx.moveTo(from.x, from.y);
  const midY = Math.abs(from.y - q.target.y) > 60 ? (from.y + q.target.y) / 2 : from.y;
  ctx.quadraticCurveTo((from.x + q.target.x) / 2, midY, q.target.x, q.target.y);
  ctx.stroke(); ctx.setLineDash([]);
  const pulse = 26 + Math.sin(s.time * 4) * 6;
  ctx.strokeStyle = '#ffd94c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(q.target.x, q.target.y, pulse, 0, 7); ctx.stroke();
  label(ctx, q.target.x, q.target.y - 52, `★ ${q.target.label}`, 17);
}

export function drawWorld(ctx, s, vw, vh) {
  const cam = cameraFor(s, vw, vh);
  ctx.fillStyle = '#69a854'; ctx.fillRect(0, 0, vw, vh);
  ctx.save();
  ctx.translate(vw / 2, vh / 2); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-cam.x, -cam.y);
  drawTerrain(ctx, s);
  drawCanal(ctx, s);
  drawPlaces(ctx, s);
  drawLocks(ctx, s);
  drawNature(ctx, s);
  for (const n of NPCS) {
    drawPerson(ctx, n.x, n.y, n.color, Math.sin(s.time * 1.6 + n.x) * 0.4);
    label(ctx, n.x, n.y - 78, n.name, 15);
  }
  drawBoat(ctx, s);
  if (!s.aboard) drawPerson(ctx, s.player.x, s.player.y, '#c23b2a', s.player.walk, '#ffd94c');
  drawRoute(ctx, s);
  ctx.restore();
  return cam;
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, x, yy); line = ''; yy += lh; }
    line += w + ' ';
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

export function drawHud(ctx, s, vw, vh) {
  // Objective banner: the task is always on screen.
  const q = QUESTS[Math.min(s.quest, QUESTS.length - 1)];
  ctx.fillStyle = 'rgba(14,32,22,0.88)';
  ctx.beginPath(); ctx.roundRect(16, 14, Math.min(560, vw - 330), 104, 14); ctx.fill();
  ctx.strokeStyle = '#ffd94c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd94c'; ctx.font = `800 21px ${FONT}`;
  ctx.fillText(s.lit ? '★ THE LAST LIGHT BURNS' : `TASK ${q.title}`, 34, 46);
  ctx.fillStyle = '#fff7e0'; ctx.font = `500 17px ${FONT}`;
  wrapText(ctx, s.lit ? 'Every village can see the harbour again. You kept the water, keeper.' : q.text, 34, 72, Math.min(524, vw - 366), 21);

  // Water gauges.
  ctx.fillStyle = 'rgba(14,32,22,0.85)';
  ctx.beginPath(); ctx.roundRect(16, 132, 252, 118, 12); ctx.fill();
  ctx.fillStyle = '#fff7e0'; ctx.font = `800 15px ${FONT}`;
  ctx.fillText('WATER LEVELS', 30, 156);
  BASINS.slice(0, 3).forEach((b, i) => {
    const y = 176 + i * 26;
    ctx.font = `700 14px ${FONT}`; ctx.fillStyle = '#fff7e0';
    ctx.fillText(b.name.split(' ')[0].toUpperCase(), 30, y + 5);
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p <= s.water.level[i] ? (s.water.level[i] === 0 ? '#c9a44e' : '#37b6d9') : 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.roundRect(112 + p * 30, y - 8, 25, 15, 4); ctx.fill();
    }
    ctx.fillStyle = '#ffd94c'; ctx.font = `800 13px ${FONT}`;
    ctx.fillText(LEVEL_NAMES[s.water.level[i]], 112 + 3 * 30 + 2, y + 5);
  });

  drawMinimap(ctx, s, vw, vh, s.mapOpen);

  // Cargo, bells, clock.
  ctx.fillStyle = 'rgba(14,32,22,0.85)';
  ctx.beginPath(); ctx.roundRect(16, vh - 58, 430, 44, 12); ctx.fill();
  ctx.fillStyle = '#fff7e0'; ctx.font = `700 16px ${FONT}`;
  const cargo = s.lit ? 'Lighthouse lit' : s.hasOil && !s.deliveredOil ? 'Cargo: lighthouse oil' : !s.deliveredGrain ? 'Cargo: Lowmere grain' : 'Cargo: empty';
  ctx.fillText(`${cargo}   🔔 ${s.bells.size}/8   ⏱ ${Math.floor(s.elapsed / 60)}:${String(Math.floor(s.elapsed % 60)).padStart(2, '0')}   ${s.aboard ? '⛵ SAILING' : '🥾 ON FOOT'}`, 30, vh - 30);

  if (s.prompt) pill(ctx, vw / 2, vh - 96, s.prompt, 19, 'rgba(60,38,8,0.92)', '#ffe9a3');
  if (s.message && s.messageT > 0) pill(ctx, vw / 2, 150, s.message, 19, 'rgba(20,60,40,0.92)');
  if (s.speech && s.speechT > 0) {
    ctx.fillStyle = 'rgba(255,250,235,0.96)';
    const w = Math.min(620, vw - 80);
    ctx.beginPath(); ctx.roundRect(vw / 2 - w / 2, vh - 196, w, 74, 14); ctx.fill();
    ctx.fillStyle = '#26332a'; ctx.font = `600 17px ${FONT}`; ctx.textAlign = 'center';
    wrapText(ctx, s.speech, vw / 2, vh - 164, w - 36, 22);
    ctx.textAlign = 'left';
  }
}

export function drawMinimap(ctx, s, vw, vh, big) {
  const w = big ? Math.min(880, vw - 80) : 292;
  const h = w * WORLD.h / WORLD.w;
  const x = big ? (vw - w) / 2 : vw - w - 16;
  const y = big ? (vh - h) / 2 : 46;
  const sx = (wx) => x + wx / WORLD.w * w;
  const sy = (wy) => y + wy / WORLD.h * h;
  ctx.fillStyle = 'rgba(20,46,30,0.94)';
  ctx.beginPath(); ctx.roundRect(x - 8, y - 30, w + 16, h + 44, 14); ctx.fill();
  ctx.strokeStyle = '#ffd94c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffd94c'; ctx.font = `800 ${big ? 19 : 15}px ${FONT}`; ctx.textAlign = 'left';
  ctx.fillText('MAP · THE THREE LOCKS VALLEY', x, y - 10);
  ctx.fillStyle = '#69a854'; ctx.fillRect(x, y, w, h);
  BASINS.forEach((b, i) => {
    ctx.fillStyle = basinColour(s.water.shown[i]);
    ctx.fillRect(sx(b.x0), sy(CANAL_Y - CANAL_HALF), sx(b.x1) - sx(b.x0), sy(CANAL_Y + CANAL_HALF) - sy(CANAL_Y - CANAL_HALF));
  });
  ctx.strokeStyle = '#cbb98d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(sx(50), sy(CANAL_Y - CANAL_HALF - 40)); ctx.lineTo(sx(WORLD.w - 50), sy(CANAL_Y - CANAL_HALF - 40)); ctx.stroke();
  LOCKS.forEach((lock, i) => {
    ctx.fillStyle = gateOpen(s.water, i) ? '#7ee787' : '#ff7b6b';
    ctx.fillRect(sx(lock.x) - 3, sy(CANAL_Y - CANAL_HALF), 6, sy(CANAL_Y + CANAL_HALF) - sy(CANAL_Y - CANAL_HALF));
    if (big) { ctx.fillStyle = '#fff'; ctx.font = `700 13px ${FONT}`; ctx.fillText(lock.name, sx(lock.x) - 24, sy(CANAL_Y) - 8); }
  });
  for (const v of VILLAGES) {
    ctx.fillStyle = '#fff7e0';
    ctx.beginPath(); ctx.arc(sx(v.x), sy(v.y), big ? 7 : 5, 0, 7); ctx.fill();
    ctx.font = `800 ${big ? 15 : 11}px ${FONT}`; ctx.fillText(v.name, sx(v.x) - 26, sy(v.y) - 10);
  }
  ctx.fillStyle = s.lit ? '#ffe97a' : '#e8e2d4';
  ctx.beginPath(); ctx.arc(sx(LIGHTHOUSE.x), sy(LIGHTHOUSE.y), big ? 8 : 6, 0, 7); ctx.fill();
  ctx.font = `800 ${big ? 15 : 11}px ${FONT}`; ctx.fillText('LIGHT', sx(LIGHTHOUSE.x) - 18, sy(LIGHTHOUSE.y) - 12);
  // Golden route + keeper.
  const q = QUESTS[Math.min(s.quest, QUESTS.length - 1)];
  const from = s.aboard ? s.boat : s.player;
  if (!s.lit) {
    ctx.strokeStyle = '#ffd94c'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(sx(from.x), sy(from.y)); ctx.lineTo(sx(q.target.x), sy(q.target.y)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd94c'; ctx.font = `800 ${big ? 20 : 16}px ${FONT}`;
    ctx.fillText('★', sx(q.target.x) - 8, sy(q.target.y) + 6);
  }
  ctx.fillStyle = '#c23b2a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(sx(from.x), sy(from.y), big ? 9 : 7, 0, 7); ctx.fill(); ctx.stroke();
}

export function drawOverlays(ctx, s, vw, vh) {
  if (s.mode === 'title') {
    ctx.fillStyle = 'rgba(10,26,18,0.45)'; ctx.fillRect(0, 0, vw, vh);
    const w = Math.min(760, vw - 60), x = (vw - w) / 2, y = vh * 0.16;
    ctx.fillStyle = 'rgba(14,36,24,0.94)';
    ctx.beginPath(); ctx.roundRect(x, y, w, 330, 20); ctx.fill();
    ctx.strokeStyle = '#ffd94c'; ctx.lineWidth = 4; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94c'; ctx.font = `900 58px ${FONT}`;
    ctx.fillText('THE LOCKKEEPER', vw / 2, y + 78);
    ctx.fillStyle = '#fff7e0'; ctx.font = `600 21px ${FONT}`;
    ctx.fillText('You keep the water. The valley moves when you do.', vw / 2, y + 118);
    ctx.font = `500 18px ${FONT}`;
    ctx.fillText('Three villages, three locks, one boat, one dark lighthouse.', vw / 2, y + 152);
    ctx.fillText('Raise and lower each basin: gates open when levels match,', vw / 2, y + 188);
    ctx.fillText('causeways dry at LOW, docks float at MID. Cross on foot or by boat.', vw / 2, y + 216);
    ctx.fillStyle = '#ffe9a3'; ctx.font = `700 18px ${FONT}`;
    ctx.fillText('WASD move · E interact / raise water · Q lower water · Shift hurry', vw / 2, y + 262);
    ctx.fillText('M map · P pause · R reset water · touch: drag left, tap to interact', vw / 2, y + 290);
    pill(ctx, vw / 2, y + 372, '▶  PRESS ENTER OR CLICK TO KEEP THE LOCKS', 20, 'rgba(120,70,10,0.95)', '#fff3cf');
    ctx.textAlign = 'left';
  }
  if (s.mode === 'pause') {
    ctx.fillStyle = 'rgba(10,26,18,0.55)'; ctx.fillRect(0, 0, vw, vh);
    pill(ctx, vw / 2, vh / 2 - 30, '⏸ PAUSED — the water waits', 26);
    pill(ctx, vw / 2, vh / 2 + 24, 'P or Esc to resume · R reset water · M map', 18);
  }
  if (s.mode === 'win') {
    ctx.fillStyle = 'rgba(10,26,18,0.42)'; ctx.fillRect(0, 0, vw, vh);
    const w = Math.min(620, vw - 60), x = (vw - w) / 2 - 70, y = vh * 0.24;
    ctx.fillStyle = 'rgba(14,36,24,0.94)';
    ctx.beginPath(); ctx.roundRect(x, y, w, 300, 20); ctx.fill();
    ctx.strokeStyle = '#ffd94c'; ctx.lineWidth = 4; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94c'; ctx.font = `900 40px ${FONT}`;
    ctx.fillText('★ THE LAST LIGHT BURNS ★', x + w / 2, y + 72);
    ctx.fillStyle = '#fff7e0'; ctx.font = `600 20px ${FONT}`;
    ctx.fillText('Grain delivered, oil carried, three gates matched, harbour lit.', x + w / 2, y + 118);
    ctx.fillText(`Time ${Math.floor(s.elapsed / 60)}:${String(Math.floor(s.elapsed % 60)).padStart(2, '0')} · wheel turns ${s.water.turns} · tide bells ${s.bells.size}/8`, x + w / 2, y + 158);
    ctx.fillText('The valley is yours to wander — or press Enter to keep it again.', x + w / 2, y + 200);
    pill(ctx, x + w / 2, y + 252, '▶  ENTER: PLAY AGAIN · ESC: KEEP WANDERING', 18, 'rgba(120,70,10,0.95)', '#fff3cf');
    ctx.textAlign = 'left';
  }
}
