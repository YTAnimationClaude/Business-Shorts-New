// Basic reusable set pieces and props. Every prop is a function that returns an SVG string drawn
// around a local origin, so scenes place it with at({x, y, s}, prop()).
import { C, INK, W, H, path, rect, circle, ellipse, line, poly, text, textBlock, flat, at } from '../core.js';

// A plain room: wall, floor, skirting board. floorY = where wall meets floor.
export function room({ wall = C.wall, floor = C.floor, floorY = 1240, skirting = true, shade = true } = {}) {
  let s = rect(-200, -200, W + 400, floorY + 200, { fill: wall, stroke: 'none' });
  if (shade) s += flat(`M-200,-200 H${W + 200} V200 Q${W / 2},330 -200,200 Z`, 'rgba(0,0,0,0.07)');
  s += rect(-200, floorY, W + 400, H - floorY + 300, { fill: floor, stroke: 'none' });
  if (skirting) s += rect(-200, floorY - 34, W + 400, 34, { fill: 'rgba(0,0,0,0.16)', stroke: 'none' });
  s += line(-200, floorY, W + 200, floorY);
  return s;
}

// Framed picture / poster. Origin = centre.
export function frame(w = 200, h = 150, { fill = C.grey1, art = '' } = {}) {
  return rect(-w / 2, -h / 2, w, h, { fill: C.woodDark, r: 6 }) + rect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, { fill, sw: 5 }) + art;
}

// Window with sky. Origin = centre. `view` = svg drawn inside (clipped by the caller if needed).
export function windowPane(w = 360, h = 300, { sky = '#bfe3f2', view = '', bars = 2 } = {}) {
  let s = rect(-w / 2, -h / 2, w, h, { fill: sky, r: 8 }) + view;
  for (let i = 1; i < bars; i++) s += line(-w / 2 + (w * i) / bars, -h / 2, -w / 2 + (w * i) / bars, h / 2, { sw: 6 });
  s += line(-w / 2, 0, w / 2, 0, { sw: 6 }) + rect(-w / 2 - 14, h / 2 - 4, w + 28, 22, { fill: C.grey1, r: 6 });
  return s;
}

// Coffee mug. Origin = centre of its base.
export function mug({ color = '#fbf8f0', steam = 0 } = {}) {
  let s = path('M38,-58 C70,-58 70,-18 38,-18', { sw: 9 }) + path('M-40,-78 L40,-78 L34,0 L-34,0 Z', { fill: color }) + ellipse(0, -78, 40, 9, { fill: '#5c3a26', sw: 5 });
  if (steam) for (const dx of [-14, 12]) s += path(`M${dx},-96 q${10 * Math.sin(steam * 3 + dx)},-18 0,-34 t0,-30`, { stroke: 'rgba(255,255,255,0.75)', sw: 6 });
  return s;
}

// Sheet of paper with wavy "writing" lines and an optional hand-lettered title. Origin = centre.
export function paper(w = 300, h = 380, { title = '', lines = 6, fill = '#fffdf6', size = 40 } = {}) {
  let s = rect(-w / 2, -h / 2, w, h, { fill, r: 4 });
  let y = -h / 2 + 50;
  if (title) { s += textBlock(title, 0, y + size * 0.3 + (title.split('\n').length - 1) * size * 0.5, { size, font: 'print' }); y += title.split('\n').length * size * 1.05 + 20; }
  for (let i = 0; i < lines && y < h / 2 - 24; i++, y += 34) s += path(`M${-w / 2 + 30},${y} q14,-9 28,0 t28,0 t28,0 t28,0 t28,0 ${i % 3 === 2 ? '' : 't28,0 t28,0'}`, { sw: 4, op: 0.45 });
  return s;
}

// Simple desk seen from the front. Origin = centre of the top's front edge. Draw it OVER a seated character.
export function desk(w = 760, h = 300, { top = C.wood, front = C.woodDark } = {}) {
  return path(`M${-w / 2 - 30},-46 L${w / 2 + 30},-46 L${w / 2 + 60},0 L${-w / 2 - 60},0 Z`, { fill: top }) +
    rect(-w / 2 - 60, 0, w + 120, 34, { fill: top }) + rect(-w / 2 - 36, 34, w + 72, h, { fill: front }) +
    line(-w / 2 - 10, 34 + h * 0.45, w / 2 + 10, 34 + h * 0.45, { sw: 4, op: 0.35 });
}

// Rubber-stamp style word (e.g. "FLOP"). Origin = centre.
export function stamp(word, { color = C.red, size = 150, rot = -10 } = {}) {
  const w = word.length * size * 0.66 + 70, h = size * 1.25;
  return at({ r: rot }, rect(-w / 2, -h / 2, w, h, { r: 18, stroke: color, sw: 14, fill: 'rgba(255,255,255,0.08)' }) +
    text(word, 0, size * 0.36, { size, font: 'marker', fill: color }));
}
