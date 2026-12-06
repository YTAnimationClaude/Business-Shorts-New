// Courtroom props for "Nvidia's Worst Screen Share": panelled wall, judge's bench, gavel, jury box,
// scales of justice, a lawsuit document, a sound block. Generic drawings, no real seals or emblems.
import { C, INK, W, path, rect, circle, ellipse, line, poly, text, textBlock, flat, at, clamp, lerp } from '../../../engine/core.js';

export const CT = { wood: '#8a5a3a', woodDark: '#6a4128', woodLite: '#a8744c', wall: '#cdbf9f', wallDark: '#b8a888', green: '#2f5a44', marble: '#e9e4d8' };

// Wood-panelled wall from y0 to y1 across the frame, with a dado rail. Origin = frame top-left.
export function panelWall(y0 = -200, y1 = 1240, { wall = CT.wall, wood = CT.wood, rail = 760, cols = 5 } = {}) {
  let s = rect(-200, y0, W + 400, y1 - y0, { fill: wall, stroke: 'none' });
  // upper wall stripes
  for (let i = 0; i < 12; i++) s += flat(`M${-100 + i * 110},${y0} h40 V${rail} h-40 Z`, 'rgba(0,0,0,0.035)');
  s += rect(-200, rail, W + 400, y1 - rail, { fill: wood, stroke: 'none' });
  const pw = (W + 80) / cols;
  for (let i = 0; i < cols; i++) {
    const x = -40 + i * pw + 22;
    s += rect(x, rail + 34, pw - 44, y1 - rail - 80, { r: 6, fill: CT.woodLite, sw: 5 }) + rect(x + 14, rail + 48, pw - 72, y1 - rail - 108, { r: 4, stroke: 'rgba(0,0,0,0.25)', sw: 4 });
  }
  s += rect(-200, rail - 14, W + 400, 28, { fill: CT.woodDark, sw: 6 });
  s += line(-200, y1, W + 200, y1);
  return s;
}

// Judge's bench. Origin = bottom centre. Front panel w x h, with a raised top.
export function judgeBench(w = 760, h = 360, { plate = '' } = {}) {
  let s = rect(-w / 2 - 20, -h - 30, w + 40, 40, { r: 8, fill: CT.woodDark });
  s += rect(-w / 2, -h, w, h, { fill: CT.wood });
  for (let i = 0; i < 3; i++) { const pw = (w - 80) / 3, x = -w / 2 + 20 + i * (pw + 20); s += rect(x, -h + 40, pw, h - 80, { r: 6, fill: CT.woodLite, sw: 5 }) + rect(x + 14, -h + 54, pw - 28, h - 108, { r: 4, stroke: 'rgba(0,0,0,0.22)', sw: 4 }); }
  s += flat(`M${w / 2 - 60},${-h} h60 v${h} h-60 Z`, 'rgba(0,0,0,0.14)');
  if (plate) s += rect(-160, -h + 6, 320, 56, { r: 6, fill: '#d9b25a', sw: 5 }) + text(plate, 0, -h + 46, { size: 36, font: 'print', weight: 700 });
  return s;
}

// Gavel. Origin = the end of the handle (where an arm line ends). ang in degrees (0 = head pointing up-left).
export function gavel({ ang = 0, s = 1 } = {}) {
  return at({ r: ang, s },
    line(0, 0, -150, -40, { sw: 20 }) + line(0, 0, -150, -40, { sw: 9, stroke: CT.woodLite }) +
    at({ x: -170, y: -46, r: -15 }, rect(-28, -60, 56, 120, { r: 14, fill: CT.woodDark }) + rect(-34, -66, 68, 22, { r: 8, fill: '#d9b25a', sw: 5 }) + rect(-34, 44, 68, 22, { r: 8, fill: '#d9b25a', sw: 5 })));
}
// Sound block the gavel hits. Origin = bottom centre.
export const soundBlock = () => ellipse(0, -10, 70, 20, { fill: CT.woodDark }) + rect(-70, -22, 140, 14, { fill: CT.woodDark, stroke: 'none' }) + ellipse(0, -22, 70, 20, { fill: CT.woodLite });

// Scales of justice. Origin = base. tip -1..1 tilts the beam.
export function scales({ h = 300, tip = 0, color = '#d9b25a' } = {}) {
  const a = tip * 14, rad = a * Math.PI / 180, L = 130, dy = Math.sin(rad) * L, dx = Math.cos(rad) * L;
  let s = ellipse(0, -8, 80, 18, { fill: color }) + line(0, -10, 0, -h, { sw: 14 }) + line(0, -10, 0, -h, { sw: 6, stroke: '#f0d48a' });
  s += line(-dx, -h - dy * -1, dx, -h - dy, { sw: 10 }) + circle(0, -h, 14, { fill: color, sw: 5 });
  for (const k of [-1, 1]) {
    const px = k * dx, py = -h + (k < 0 ? dy : -dy);
    s += line(px, py, px - 40, py + 110, { sw: 4 }) + line(px, py, px + 40, py + 110, { sw: 4 }) + path(`M${px - 62},${py + 110} Q${px},${py + 160} ${px + 62},${py + 110} Z`, { fill: color, sw: 5 });
  }
  return s;
}

// Jury box: a rail with n empty chairs behind it. Origin = bottom-left. filled: 0..1 fraction of seats with someone.
export function juryBox(w = 700, { n = 6, rows = 2, people = [] } = {}) {
  let s = '';
  for (let r = 0; r < rows; r++) {
    const y = -200 - (rows - 1 - r) * 90;
    for (let i = 0; i < n; i++) {
      const x = 60 + i * (w - 120) / (n - 1) + (r % 2) * 20;
      s += rect(x - 36, y - 120, 72, 110, { r: 12, fill: '#7d2e3a' }) + rect(x - 30, y - 108, 60, 20, { r: 6, fill: 'rgba(255,255,255,0.15)', stroke: 'none' });
    }
    if (people[r]) s += people[r];
    s += rect(0, y - 20, w, 30, { r: 6, fill: CT.woodDark });
  }
  s += rect(0, -180, w, 180, { fill: CT.wood });
  for (let i = 0; i < 6; i++) s += line(30 + i * (w - 60) / 5, -170, 30 + i * (w - 60) / 5, -8, { sw: 6, stroke: CT.woodDark });
  s += rect(-10, -196, w + 20, 26, { r: 8, fill: CT.woodDark });
  return s;
}

// Lawsuit / complaint document. Origin = centre.
export function lawsuit(w = 520, h = 680, { top = '', vs = '', bottom = '', court = '', stamp = '' } = {}) {
  let s = rect(-w / 2 + 14, -h / 2 + 16, w, h, { r: 6, fill: 'rgba(0,0,0,0.25)', stroke: 'none' });
  s += rect(-w / 2 + 6, -h / 2 + 6, w, h, { r: 6, fill: '#efe9da' }) + rect(-w / 2, -h / 2, w, h, { r: 6, fill: '#fffdf6' });
  for (let i = 0; i < 26; i++) s += text(String(i + 1), -w / 2 + 22, -h / 2 + 44 + i * 24, { size: 14, font: 'print', fill: C.grey3, anchor: 'middle' });
  s += line(-w / 2 + 40, -h / 2, -w / 2 + 40, h / 2, { stroke: '#d9483b', sw: 2.5, op: 0.6 });
  let y = -h / 2 + 60;
  if (court) { s += textBlock(court, 20, y + 10, { size: 26, font: 'print', fill: C.grey4 }); y += 70; }
  if (top) { s += text(top, 20, y + 40, { size: 64, font: 'marker' }); y += 70; }
  if (vs) { s += text(vs, 20, y + 28, { size: 34, font: 'hand', weight: 700, fill: C.grey4 }); y += 50; }
  if (bottom) { s += text(bottom, 20, y + 52, { size: 64, font: 'marker' }); y += 90; }
  for (let i = 0; i < 7 && y < h / 2 - 40; i++, y += 36) s += path(`M${-w / 2 + 64},${y} q14,-9 28,0 t28,0 t28,0 t28,0 t28,0 t28,0 t28,0 t28,0 ${i % 3 === 2 ? '' : 't28,0 t28,0 t28,0'}`, { sw: 4, op: 0.4 });
  if (stamp) s += stamp;
  return s;
}

// A plain flag on a stand (colours only, no emblem). Origin = base.
export function standFlag({ h = 560, cols = ['#2c4a78', '#fbf8f0', '#d9483b'], t = 0, stripes = false } = {}) {
  let s = ellipse(0, -6, 50, 12, { fill: '#d9b25a' }) + line(0, -10, 0, -h, { sw: 12 }) + line(0, -10, 0, -h, { sw: 5, stroke: '#d9b25a' }) + circle(0, -h - 10, 14, { fill: '#d9b25a', sw: 5 });
  const fy = -h + 20, fw = 180, fh = 260, wv = Math.sin(t * 2) * 8;
  const d = `M0,${fy} Q${-fw * 0.3},${fy + fh * 0.3 + wv} ${-fw * 0.1},${fy + fh} L${fw * 0.25},${fy + fh} Q${fw * 0.05},${fy + fh * 0.4 - wv} ${8},${fy} Z`;
  s += path(d, { fill: cols[0] });
  if (stripes) for (let i = 1; i < 4; i++) s += path(`M${-fw * 0.06 + i * 3},${fy + i * 60} q${-20},${40} ${-30 + i * 6},${70}`, { stroke: cols[2], sw: 8, op: 0.9 });
  s += flat(`M2,${fy + 10} Q${-fw * 0.1},${fy + fh * 0.4} ${-fw * 0.02},${fy + fh - 10} L${fw * 0.08},${fy + fh - 10} Q0,${fy + fh * 0.4} 8,${fy + 10} Z`, 'rgba(0,0,0,0.15)');
  return s;
}
