// Props for "Nvidia's Worst Screen Share": a generic video-call app (no real product), a desktop file
// window, a flat monitor, a laptop, a USB stick, a side-view car with parking sensors, a phone camera.
// Every prop returns an SVG string drawn around a local origin stated per prop.
import { C, INK, path, rect, circle, ellipse, line, poly, text, flat, at, clamp, lerp, rnd, clipRect } from '../../../engine/core.js';

export const UI = {
  app: '#2a2d3a', appDark: '#1d1f29', tile: '#3a3e50', bar: '#23252f', accent: '#4a7fc1', share: '#3fa66a',
  red: '#d9483b', desk: '#3c6e9a', deskDark: '#2c5578', win: '#f7f4ec', winBar: '#dcd6c8', sel: '#ffe58a',
  valeo: '#3fae6a',  // our own colour for the parts maker's team (hand-lettered name only, no logo)
  nv: '#76b82a',
};

// File-type glyphs used in the file list
const fileGlyph = (x, y, col) => path(`M${x - 12},${y - 16} h16 l8,8 v24 h-24 Z`, { fill: '#fffdf6', sw: 3.5 }) + flat(`M${x - 12},${y + 4} h24 v12 h-24 Z`, col) + line(x - 12, y + 16, x + 12, y + 16, { sw: 3.5 });
export const folderIcon = ({ s = 1, color = '#f2c14e', label = '' } = {}) => at({ s },
  path('M-46,-30 L-14,-30 L-4,-20 L46,-20 L46,32 L-46,32 Z', { fill: color, sw: 5 }) +
  path('M-46,-12 L46,-12 L46,32 L-46,32 Z', { fill: '#f6d36e', sw: 5 }) +
  (label ? text(label, 0, 70, { size: 26, font: 'print', fill: '#fff', outline: INK, ow: 6 }) : ''));

// Desktop window listing files. Origin = top-left. p (0..1) reveals rows; hi = index of a highlighted row.
// rows: [{name, col}]; title shown in the bar, path shown in the address field.
export function fileWindow(w = 520, h = 380, { title = 'ValeoDocs', addr = '', rows = [], p = 1, hi = -1, sel = -1, glow = 0 } = {}) {
  let s = '';
  if (glow > 0) s += rect(-14, -14, w + 28, h + 28, { r: 22, fill: 'none', stroke: '#ffe066', sw: 14, op: glow });
  s += rect(8, 10, w, h, { r: 14, fill: 'rgba(0,0,0,0.25)', stroke: 'none' });
  s += rect(0, 0, w, h, { r: 14, fill: UI.win, sw: 5 });
  s += path(`M0,14 Q0,0 14,0 H${w - 14} Q${w},0 ${w},14 V52 H0 Z`, { fill: UI.winBar, sw: 5 });
  for (const [i, c] of [['#e86a5c'], ['#f2c14e'], ['#7cc26a']].entries()) s += circle(24 + i * 26, 26, 8, { fill: c[0], sw: 3 });
  s += at({ x: 112, y: 26, s: 0.42 }, folderIcon({}));
  s += text(title, 140, 38, { size: 32, font: 'print', anchor: 'start', weight: 700 });
  // address row
  s += rect(14, 64, w - 28, 36, { r: 8, fill: '#fffdf6', sw: 3.5 });
  if (addr) s += text(addr, 26, 90, { size: 24, font: 'print', anchor: 'start', fill: C.grey4 });
  const rh = 44, y0 = 112;
  rows.forEach((r, i) => {
    const k = clamp(p * rows.length - i);
    if (k <= 0) return;
    const y = y0 + i * rh;
    if (y + rh > h - 6) return;
    if (i === hi || i === sel) s += rect(10, y, w - 20, rh - 4, { r: 6, fill: i === hi ? UI.sel : '#cfe0f5', stroke: 'none' });
    s += at({ op: k }, fileGlyph(36, y + 21, r.col || C.blue) + text(r.name, 62, y + 31, { size: 27, font: 'print', anchor: 'start' }) +
      line(w - 120, y + 22, w - 40, y + 22, { sw: 3, op: 0.25 }));
  });
  return s;
}

// The shared desktop: wallpaper, taskbar, optional window. Origin = top-left; size w x h.
export function desktop(w, h, { inner = '', wall = UI.desk } = {}) {
  let s = rect(0, 0, w, h, { fill: wall, stroke: 'none' });
  s += flat(`M0,${h * 0.62} Q${w * 0.3},${h * 0.42} ${w * 0.6},${h * 0.6} T${w},${h * 0.5} V${h} H0 Z`, UI.deskDark);
  s += flat(`M0,${h * 0.78} Q${w * 0.4},${h * 0.62} ${w},${h * 0.8} V${h} H0 Z`, 'rgba(0,0,0,0.12)');
  // icons on the left
  for (let i = 0; i < 3; i++) s += at({ x: 50, y: 50 + i * 90, s: 0.55 }, folderIcon({}));
  s += inner;
  s += rect(0, h - 40, w, 40, { fill: 'rgba(20,20,30,0.75)', stroke: 'none' });
  for (let i = 0; i < 5; i++) s += rect(20 + i * 46, h - 32, 30, 24, { r: 6, fill: ['#f2c14e', '#4a7fc1', '#e86a5c', '#7cc26a', '#bdb8ae'][i], stroke: 'none' });
  s += text('09:41', w - 20, h - 12, { size: 22, font: 'print', anchor: 'end', fill: '#fff' });
  return s;
}

// One person's tile in a call. Origin = top-left. who = svg of a head drawn by the caller (clipped here).
export function callTile(w, h, { who = '', name = '', bg = UI.tile, talking = 0, muted = false } = {}) {
  const [def, id] = clipRect(0, 0, w, h, 14);
  let s = def + rect(0, 0, w, h, { r: 14, fill: bg, sw: 5 });
  s += at({ clip: id }, who);
  if (talking > 0) s += rect(3, 3, w - 6, h - 6, { r: 12, stroke: '#6ee08f', sw: 6, op: talking });
  if (name) {
    const tw = name.length * 15 + 40;
    s += rect(10, h - 46, tw, 36, { r: 10, fill: 'rgba(15,15,22,0.72)', stroke: 'none' }) + text(name, 22, h - 19, { size: 25, font: 'print', anchor: 'start', fill: '#fff' });
    if (muted) s += at({ x: tw + 26, y: h - 28 }, circle(0, 0, 14, { fill: UI.red, sw: 3 }) + line(-6, -6, 6, 6, { stroke: '#fff', sw: 3 }));
  }
  s += rect(0, 0, w, h, { r: 14, sw: 5 });
  return s;
}

// Control bar of the call app. Origin = centre. share: 0..1 highlight on the share button.
export function callBar(w = 640, { share = 0, sharing = false } = {}) {
  let s = rect(-w / 2, -42, w, 84, { r: 42, fill: UI.bar, sw: 5 });
  const xs = [-0.36, -0.18, 0, 0.18, 0.36].map(k => k * w);
  // mic
  s += at({ x: xs[0] }, circle(0, 0, 28, { fill: '#3a3e50', sw: 4 }) + rect(-8, -16, 16, 24, { r: 8, fill: '#fff', stroke: 'none' }) + path('M-13,2 q13,16 26,0 M0,12 v8', { stroke: '#fff', sw: 3.5 }));
  // camera
  s += at({ x: xs[1] }, circle(0, 0, 28, { fill: '#3a3e50', sw: 4 }) + rect(-15, -10, 20, 20, { r: 4, fill: '#fff', stroke: 'none' }) + poly([[7, -2], [16, -9], [16, 9], [7, 2]], { fill: '#fff', stroke: 'none' }));
  // share
  const sc = sharing ? UI.share : '#3a3e50';
  s += at({ x: xs[2], s: 1 + share * 0.25 }, circle(0, 0, 30, { fill: sc, sw: 4 }) + rect(-16, -12, 32, 22, { r: 4, fill: 'none', stroke: '#fff', sw: 3.5 }) + path('M0,6 V-6 M-6,0 L0,-7 L6,0', { stroke: '#fff', sw: 3.5 }) +
    (share > 0 ? circle(0, 0, 30 + share * 16, { stroke: '#ffe066', sw: 5, op: 1 - share * 0.6 }) : ''));
  // chat
  s += at({ x: xs[3] }, circle(0, 0, 28, { fill: '#3a3e50', sw: 4 }) + path('M-14,-10 h28 v18 h-16 l-8,8 v-8 h-4 Z', { fill: '#fff', stroke: 'none' }));
  // hang up
  s += at({ x: xs[4] }, rect(-36, -24, 72, 48, { r: 24, fill: UI.red, sw: 4 }) + path('M-18,4 q18,-18 36,0', { stroke: '#fff', sw: 6 }));
  return s;
}

// A sharing banner "You are sharing your screen". Origin = centre.
export function shareBanner(str = 'SHARING SCREEN', { w = 420 } = {}) {
  return rect(-w / 2, -24, w, 48, { r: 24, fill: UI.share, sw: 4 }) + circle(-w / 2 + 28, 0, 9, { fill: '#fff', stroke: 'none' }) + text(str, 14, 10, { size: 28, font: 'print', fill: '#fff', weight: 700 });
}

// Modern flat monitor. Origin = bottom centre of the stand. content = svg drawn with origin at screen top-left.
export function flatMonitor(w = 620, h = 380, { content = '', bezel = 18, body = '#2b2a33', stand = '#8d8a86' } = {}) {
  const sy = -h - 120, x0 = -w / 2;
  let s = path(`M-30,-120 L30,-120 L46,-16 L-46,-16 Z`, { fill: stand, sw: 5 }) + rect(-120, -20, 240, 20, { r: 8, fill: stand, sw: 5 });
  s += rect(x0, sy, w, h, { r: 16, fill: body });
  const iw = w - 2 * bezel, ih = h - 2 * bezel;
  const [def, id] = clipRect(x0 + bezel, sy + bezel, iw, ih, 6);
  s += def + rect(x0 + bezel, sy + bezel, iw, ih, { r: 6, fill: '#1a1c24', stroke: 'none' });
  if (content) s += at({ clip: id }, at({ x: x0 + bezel, y: sy + bezel }, content));
  s += flat(`M${x0 + bezel},${sy + bezel} L${x0 + bezel + iw * 0.3},${sy + bezel} L${x0 + bezel},${sy + bezel + ih * 0.45} Z`, 'rgba(255,255,255,0.06)');
  s += rect(x0 + bezel, sy + bezel, iw, ih, { r: 6, sw: 4 });
  s += circle(0, sy + bezel / 2, 3, { fill: '#555', stroke: 'none' });
  return s;
}
// inner size of a flatMonitor screen
export const monitorInner = (w, h, bezel = 18) => [w - 2 * bezel, h - 2 * bezel];

// Laptop seen from the front-ish, lid up. Origin = front centre of the base. content at screen top-left.
export function laptop(w = 520, { content = '', body = '#c9c6c0', open = 1 } = {}) {
  const h = w * 0.62 * open, bz = 16;
  let s = path(`M${-w / 2 - 30},0 L${w / 2 + 30},0 L${w / 2},-26 L${-w / 2},-26 Z`, { fill: body, sw: 6 }) + rect(-60, -6, 120, 8, { r: 4, fill: 'rgba(0,0,0,0.25)', stroke: 'none' });
  s += rect(-w / 2, -26 - h, w, h, { r: 14, fill: '#2b2a33', sw: 6 });
  const [def, id] = clipRect(-w / 2 + bz, -26 - h + bz, w - 2 * bz, h - 2 * bz, 6);
  s += def + rect(-w / 2 + bz, -26 - h + bz, w - 2 * bz, h - 2 * bz, { r: 6, fill: '#1a1c24', stroke: 'none' });
  if (content) s += at({ clip: id }, at({ x: -w / 2 + bz, y: -26 - h + bz }, content));
  s += rect(-w / 2 + bz, -26 - h + bz, w - 2 * bz, h - 2 * bz, { r: 6, sw: 4 });
  return s;
}
export const laptopInner = (w, open = 1) => [w - 32, w * 0.62 * open - 32];

// USB stick. Origin = centre. fill: 0..1 shows a bar.
export function usbStick({ w = 170, color = C.red, label = '' } = {}) {
  let s = rect(w / 2 - 6, -22, 56, 44, { r: 4, fill: '#d8d6d0', sw: 5 }) + rect(w / 2 + 12, -12, 14, 9, { fill: INK, stroke: 'none' }) + rect(w / 2 + 12, 4, 14, 9, { fill: INK, stroke: 'none' });
  s += rect(-w / 2, -34, w, 68, { r: 16, fill: color, sw: 6 }) + flat(`M${-w / 2 + 12},-26 h${w - 40} v10 h${-(w - 40)} Z`, 'rgba(255,255,255,0.3)');
  s += circle(-w / 2 + 22, 0, 8, { fill: '#fff', sw: 3 });
  if (label) s += text(label, 10, 12, { size: 30, font: 'marker', fill: '#fff' });
  return s;
}

// Progress bar with a label. Origin = centre.
export function progressBar(p, { w = 520, label = '', color = C.green } = {}) {
  let s = rect(-w / 2, -26, w, 52, { r: 26, fill: '#fffdf6', sw: 6 });
  if (p > 0) s += rect(-w / 2 + 8, -18, Math.max(36, (w - 16) * clamp(p)), 36, { r: 18, fill: color, stroke: 'none' });
  for (let i = 0; i < 9; i++) { const x = -w / 2 + 30 + i * 60; if (x < -w / 2 + (w - 16) * p) s += line(x, 14, x + 18, -14, { stroke: 'rgba(255,255,255,0.35)', sw: 6 }); }
  if (label) s += text(label, 0, -50, { size: 44, font: 'print', weight: 700, fill: '#fff', outline: INK, ow: 9 });
  return s;
}

// Side view of a generic hatchback (not any real model). Origin = ground under the middle. sensors 0..1 shows beeps.
export function carSide({ w = 560, color = '#e8e4d8', glass = '#9fd3ee', sensors = 0, t = 0 } = {}) {
  const h = w * 0.34, x0 = -w / 2, wr = w * 0.1;
  let s = ellipse(0, 4, w * 0.52, 16, { fill: C.shadow, stroke: 'none' });
  s += path(`M${x0 + 10},${-wr * 0.7} L${x0},${-h * 0.5} Q${x0 + 4},${-h * 0.62} ${x0 + w * 0.12},${-h * 0.64} L${x0 + w * 0.3},${-h * 0.66} L${x0 + w * 0.42},${-h} L${x0 + w * 0.8},${-h} Q${x0 + w * 0.92},${-h * 0.96} ${x0 + w},${-h * 0.56} L${x0 + w},${-wr * 0.7} Z`, { fill: color });
  s += path(`M${x0 + w * 0.35},${-h * 0.64} L${x0 + w * 0.45},${-h * 0.92} L${x0 + w * 0.62},${-h * 0.92} L${x0 + w * 0.62},${-h * 0.64} Z`, { fill: glass, sw: 5 });
  s += path(`M${x0 + w * 0.66},${-h * 0.64} L${x0 + w * 0.66},${-h * 0.92} L${x0 + w * 0.8},${-h * 0.92} Q${x0 + w * 0.88},${-h * 0.88} ${x0 + w * 0.93},${-h * 0.64} Z`, { fill: glass, sw: 5 });
  s += line(x0 + w * 0.36, -h * 0.4, x0 + w * 0.94, -h * 0.4, { sw: 4, op: 0.4 }) + line(x0 + w * 0.64, -h * 0.64, x0 + w * 0.64, -wr * 0.9, { sw: 4, op: 0.5 });
  s += rect(x0 + w * 0.5, -h * 0.5, 30, 8, { r: 4, fill: INK, stroke: 'none', op: 0.6 }) + rect(x0 + w * 0.78, -h * 0.5, 30, 8, { r: 4, fill: INK, stroke: 'none', op: 0.6 });
  s += ellipse(x0 + 14, -h * 0.5, 12, 16, { fill: '#f6c945', sw: 4 }) + rect(x0 + w - 14, -h * 0.6, 12, 26, { r: 4, fill: C.red, sw: 4 });
  for (const wx of [x0 + w * 0.2, x0 + w * 0.8]) s += circle(wx, -wr * 0.7, wr, { fill: '#2b2a33' }) + circle(wx, -wr * 0.7, wr * 0.5, { fill: '#bdb8ae', sw: 4 }) + circle(wx, -wr * 0.7, wr * 0.12, { fill: INK, stroke: 'none' });
  // parking sensor beeps from the rear bumper
  if (sensors > 0) for (let i = 0; i < 3; i++) {
    const k = ((t * 1.6 + i / 3) % 1), r = 30 + k * 150;
    s += path(`M${x0 + w + r * 0.5},${-wr - r * 0.7} Q${x0 + w + r},${-wr} ${x0 + w + r * 0.5},${-wr + r * 0.7}`, { stroke: '#ffe066', sw: 7, op: sensors * (1 - k) });
  }
  return s;
}

// Phone held up to take a picture of something. Origin = centre. flash 0..1.
export function phoneCam({ w = 220, h = 400, flash = 0, content = '' } = {}) {
  let s = rect(-w / 2, -h / 2, w, h, { r: 30, fill: '#2b2a33' });
  const [def, id] = clipRect(-w / 2 + 14, -h / 2 + 40, w - 28, h - 110, 8);
  s += def + rect(-w / 2 + 14, -h / 2 + 40, w - 28, h - 110, { r: 8, fill: '#3a3e50', stroke: 'none' }) + at({ clip: id }, content);
  s += rect(-w / 2 + 14, -h / 2 + 40, w - 28, h - 110, { r: 8, sw: 4 });
  s += circle(0, h / 2 - 36, 22, { fill: '#fbf8f0', sw: 5 }) + rect(-22, -h / 2 + 16, 44, 10, { r: 5, fill: '#555', stroke: 'none' });
  if (flash > 0) s += rect(-w / 2 + 14, -h / 2 + 40, w - 28, h - 110, { r: 8, fill: '#fff', stroke: 'none', op: flash });
  return s;
}

// Polaroid-style screenshot print with content. Origin = centre.
export function snapshot(w = 360, h = 300, { content = '', caption = '' } = {}) {
  const ih = h - 70;
  let s = rect(-w / 2 + 8, -h / 2 + 10, w, h, { r: 6, fill: 'rgba(0,0,0,0.3)', stroke: 'none' }) + rect(-w / 2, -h / 2, w, h, { r: 6, fill: '#fffdf6' });
  const [def, id] = clipRect(-w / 2 + 16, -h / 2 + 16, w - 32, ih - 16, 2);
  s += def + rect(-w / 2 + 16, -h / 2 + 16, w - 32, ih - 16, { fill: '#1a1c24', stroke: 'none' }) + at({ clip: id }, at({ x: -w / 2 + 16, y: -h / 2 + 16 }, content));
  s += rect(-w / 2 + 16, -h / 2 + 16, w - 32, ih - 16, { sw: 4 });
  if (caption) s += text(caption, 0, h / 2 - 20, { size: 36, font: 'hand', weight: 700 });
  return s;
}

// Little head-and-shoulders for a call tile, drawn without the rig's legs (the caller provides person()).
export const tilePerson = (svg, w, h, s = 1) => at({ x: w / 2, y: h + 60 * s, s }, svg);

// Code editor window: title bar with a file name, a path bar, abstract coloured code lines (not readable code).
// Origin = top-left. path: text in the path bar; typedPath: 0..1 how much of it shows; hiPath: 0..1 highlight.
export function codeWindow(w = 560, h = 330, { file = 'park_assist.c', path: addr = 'ValeoDocs', typedPath = 1, hiPath = 0, pathSize = 34, seed = 3, scroll = 0, glow = 0 } = {}) {
  let s = '';
  if (glow > 0) s += rect(-16, -16, w + 32, h + 32, { r: 24, fill: 'none', stroke: '#ffe066', sw: 16, op: glow });
  s += rect(8, 10, w, h, { r: 14, fill: 'rgba(0,0,0,0.28)', stroke: 'none' });
  s += rect(0, 0, w, h, { r: 14, fill: '#262833', sw: 5 });
  s += path(`M0,14 Q0,0 14,0 H${w - 14} Q${w},0 ${w},14 V50 H0 Z`, { fill: UI.winBar, sw: 5 });
  ['#e86a5c', '#f2c14e', '#7cc26a'].forEach((c, i) => { s += circle(24 + i * 26, 25, 8, { fill: c, sw: 3 }); });
  s += text(file, 112, 36, { size: 28, font: 'print', anchor: 'start', weight: 700 });
  // path bar
  const ph = pathSize + 22;
  s += rect(12, 60, w - 24, ph, { r: 8, fill: hiPath > 0 ? '#fff3b0' : '#fffdf6', sw: 4 });
  s += at({ x: 40, y: 60 + ph / 2, s: 0.4 }, folderIcon({}));
  const shown = addr.slice(0, Math.round(addr.length * clamp(typedPath)));
  s += text(shown, 70, 60 + ph / 2 + pathSize * 0.36, { size: pathSize, font: 'print', anchor: 'start', weight: 700, fill: INK });
  if (hiPath > 0) s += line(70, 60 + ph - 8, 70 + addr.length * pathSize * 0.5 * hiPath, 60 + ph - 8, { stroke: C.red, sw: 5 });
  // code lines
  const cols = ['#7cc26a', '#f2c14e', '#8fb8f0', '#e88fa0', '#d6d2c8'];
  let y = 60 + ph + 26, i = 0;
  while (y < h - 14) {
    const k = i + Math.floor(scroll), ind = (rnd(seed + k * 3) * 3 | 0) * 22;
    s += text(String(k + 12), 30, y + 7, { size: 18, font: 'print', fill: '#6b6e80' });
    let x = 56 + ind; const n = 1 + (rnd(seed + k * 7) * 3 | 0);
    for (let j = 0; j < n && x < w - 40; j++) { const len = 30 + rnd(seed + k * 11 + j) * 110; s += line(x, y, Math.min(w - 30, x + len), y, { stroke: cols[(k + j * 2) % 5], sw: 9 }); x += len + 22; }
    y += 26; i++;
  }
  s += rect(0, 0, w, h, { r: 14, sw: 5 });
  return s;
}

// Presentation window with one slide (a car and a heading). Origin = top-left.
export function slideWindow(w = 600, h = 360, { title = 'PARKING SOFTWARE', sub = 'project plan', t = 0 } = {}) {
  let s = rect(8, 10, w, h, { r: 14, fill: 'rgba(0,0,0,0.28)', stroke: 'none' });
  s += rect(0, 0, w, h, { r: 14, fill: '#e9e4d8', sw: 5 });
  s += path(`M0,14 Q0,0 14,0 H${w - 14} Q${w},0 ${w},14 V44 H0 Z`, { fill: '#d9603b', sw: 5 });
  ['#fbf8f0', '#fbf8f0', '#fbf8f0'].forEach((c, i) => { s += circle(22 + i * 22, 22, 7, { fill: c, sw: 3 }); });
  s += text('slides', 98, 32, { size: 24, font: 'print', anchor: 'start', fill: '#fff', weight: 700 });
  // the slide
  const sx = 24, sy = 58, sw2 = w - 48, sh = h - 80;
  s += rect(sx, sy, sw2, sh, { r: 4, fill: '#fffdf6', sw: 4 });
  s += text(title, sx + sw2 / 2, sy + 54, { size: Math.min(46, sw2 / 12), font: 'marker', fill: C.navy });
  s += text(sub, sx + sw2 / 2, sy + 92, { size: 28, font: 'print', fill: C.grey4 });
  s += at({ x: sx + sw2 * 0.4, y: sy + sh - 26, s: sw2 / 1500 }, carSide({ sensors: 1, t }));
  s += rect(sx + sw2 * 0.68, sy + sh - 120, 22, 94, { fill: '#ffe066', sw: 4 }) + rect(sx + sw2 * 0.76, sy + sh - 120, 22, 94, { fill: '#ffe066', sw: 4 });
  return s;
}

// A full call app. Origin = top-left, fixed size 900 x 720 (scale it with at()). o:
//   share: svg for the shared area (876 x 414, origin top-left), tiles: [{who, name, talking, muted}] x4,
//   title: text in the app bar, shareHi: 0..1 pulse on the share button, sharing: bool.
export const APP_W = 900, APP_H = 720, SHARE = { x: 12, y: 56, w: 876, h: 414 };
export function callApp({ share = '', tiles = [], title = 'Parking project · joint call', shareHi = 0, sharing = true, border = 0 } = {}) {
  let s = rect(0, 0, APP_W, APP_H, { fill: UI.app, stroke: 'none' });
  s += rect(0, 0, APP_W, 44, { fill: UI.appDark, stroke: 'none' }) + text(title, 18, 31, { size: 26, font: 'print', anchor: 'start', fill: '#e9e4d8' });
  s += circle(APP_W - 30, 22, 9, { fill: UI.red, stroke: 'none' }) + text('LIVE', APP_W - 46, 31, { size: 22, font: 'print', anchor: 'end', fill: '#e9e4d8' });
  const [def, id] = clipRect(SHARE.x, SHARE.y, SHARE.w, SHARE.h, 10);
  s += def + rect(SHARE.x, SHARE.y, SHARE.w, SHARE.h, { r: 10, fill: '#1a1c24', stroke: 'none' }) + at({ clip: id }, at({ x: SHARE.x, y: SHARE.y }, share));
  if (border > 0) s += rect(SHARE.x - 2, SHARE.y - 2, SHARE.w + 4, SHARE.h + 4, { r: 12, stroke: UI.share, sw: 8, op: border });
  else s += rect(SHARE.x, SHARE.y, SHARE.w, SHARE.h, { r: 10, sw: 4 });
  const tw = (SHARE.w - 3 * 12) / 4, ty = SHARE.y + SHARE.h + 12, th = 170;
  tiles.forEach((tl, i) => { s += at({ x: SHARE.x + i * (tw + 12), y: ty }, callTile(tw, th, tl)); });
  s += at({ x: APP_W / 2, y: APP_H - 30, s: 0.62 }, callBar(640, { share: shareHi, sharing }));
  return s;
}
export const TILE = { w: (SHARE.w - 36) / 4, h: 170 };
