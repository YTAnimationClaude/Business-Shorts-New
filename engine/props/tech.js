// Reusable 1990s tech props: 3D wireframe balls (curved quads vs flat triangles), chips, graphics cards,
// CRT monitors, a generic invented game console, cardboard boxes, plus a few lab/workbench set pieces.
// Every prop returns an SVG string around a local origin stated in its comment; place with at({x, y, s}, prop()).
import { C, INK, path, rect, circle, ellipse, line, poly, text, textBlock, flat, at, clipRect, clamp, lerp, rnd } from '../core.js';

// ---------- colour helpers ----------
const hex = h => { const v = parseInt(h.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
export function mix(a, b, k) {
  const A = hex(a), B = hex(b), m = A.map((x, i) => Math.round(lerp(x, B[i], clamp(k))));
  return '#' + m.map(x => x.toString(16).padStart(2, '0')).join('');
}
const f2 = v => Math.round(v * 10) / 10;

// ---------- 3D ball ----------
// Rotate a unit-sphere point by `rot` around the vertical axis, then tip it by `tilt` towards the viewer.
function xf([x, y, z], rot, tilt) {
  const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt);
  const x1 = x * cr + z * sr, z1 = -x * sr + z * cr;
  return [x1, y * ct - z1 * st, y * st + z1 * ct];
}
const norm3 = ([x, y, z]) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const LIGHT = norm3([-0.55, 0.7, 0.75]);
const lambert = n => clamp(n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);

// cube-sphere geometry: 6 faces x N x N cells, every cell a curved four-sided patch
function cubeSpherePatches(N, samples) {
  const faces = [
    (u, v) => [1, v, -u], (u, v) => [-1, v, u], (u, v) => [u, 1, -v],
    (u, v) => [u, -1, v], (u, v) => [u, v, 1], (u, v) => [-u, v, -1],
  ];
  const tq = a => Math.tan(a * Math.PI / 4);           // even-sized cells
  const P = [];
  faces.forEach((F, fi) => {
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const u0 = -1 + 2 * i / N, u1 = -1 + 2 * (i + 1) / N, v0 = -1 + 2 * j / N, v1 = -1 + 2 * (j + 1) / N;
      const pts = [], edge = (ua, va, ub, vb) => { for (let k = 0; k < samples; k++) { const s = k / samples; pts.push(norm3(F(tq(lerp(ua, ub, s)), tq(lerp(va, vb, s))))); } };
      edge(u0, v0, u1, v0); edge(u1, v0, u1, v1); edge(u1, v1, u0, v1); edge(u0, v1, u0, v0);
      P.push({ pts, c: norm3(F(tq((u0 + u1) / 2), tq((v0 + v1) / 2))), k: (i + j + fi) % 2 });
    }
  });
  return P;
}
// icosphere: 20 * 4^sub flat triangles
function icoTriangles(sub) {
  const p = (1 + Math.sqrt(5)) / 2;
  let V = [[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]].map(norm3);
  let Fc = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  let tris = Fc.map(f => f.map(i => V[i]));
  for (let s = 0; s < sub; s++) {
    const out = [];
    for (const [a, b, c] of tris) {
      const m = (x, y) => norm3([(x[0] + y[0]) / 2, (x[1] + y[1]) / 2, (x[2] + y[2]) / 2]);
      const ab = m(a, b), bc = m(b, c), ca = m(c, a);
      out.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
    }
    tris = out;
  }
  return tris;
}
const GEO = {};

/**
 * ball3d(o): a shaded 3D ball. Origin = centre of the ball.
 *  kind  'quad' = built from curved four-sided patches (NV1 style), 'tri' = built from flat triangles
 *  r     radius in px;  rot (radians, spin about the vertical axis);  tilt (radians, top towards viewer)
 *  colors [light, alt]  two fill tones (checker for quads, alternating for tris); dark = shade tone
 *  lines  'ink' (outlined cartoon) | 'white' (blueprint: white strokes, see-through fill)
 *  n      cells per cube face for quads (default 3); sub = subdivisions for tris (default 1 = 80 faces)
 *  sw     inner line width (default r * 0.028)
 *  glow   0..1 highlights the patch edges (used to "point at" the curved squares)
 */
export function ball3d(o = {}) {
  const r = o.r || 150, rot = o.rot || 0, tilt = o.tilt ?? 0.38, kind = o.kind || 'quad';
  const cols = o.colors || (kind === 'quad' ? ['#a6dc52', '#3f8f3a'] : ['#7fb2ea', '#5a8fd0']);
  const dark = o.dark || INK, mode = o.lines || 'ink';
  const sw = o.sw ?? Math.max(2.5, r * 0.028), stroke = mode === 'white' ? '#f4fbff' : INK;
  let s = '';
  if (mode === 'ink' && !o.noShadow) s += ellipse(r * 0.1, r * 1.04, r * 0.86, r * 0.14, { fill: C.shadow, stroke: 'none' });
  if (kind === 'quad') s += circle(0, 0, r, { fill: mode === 'white' ? 'rgba(255,255,255,0.08)' : mix(cols[1], dark, 0.45), stroke: 'none' });
  const proj = q => { const v = xf(q, rot, tilt); let x = v[0], y = -v[1]; if (v[2] < 0) { const l = Math.hypot(x, y) || 1; x /= l; y /= l; } return [x * r, y * r, v[2]]; };
  if (kind === 'quad') {
    const N = o.n || 3, key = 'q' + N;
    const P = GEO[key] || (GEO[key] = cubeSpherePatches(N, 6));
    const items = [];
    for (const p of P) {
      const c = xf(p.c, rot, tilt);
      if (c[2] < -0.25) continue;
      items.push({ z: c[2], p, c });
    }
    items.sort((a, b) => a.z - b.z);
    for (const { p, c } of items) {
      const pts = p.pts.map(proj);
      const d = 'M' + pts.map(q => f2(q[0]) + ',' + f2(q[1])).join(' L') + ' Z';
      const lit = lambert(c), base = cols[p.k];
      const fill = mode === 'white' ? (p.k ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.04)') : mix(base, dark, (1 - lit) * 0.42);
      s += path(d, { fill, stroke, sw });
      if (o.glow) s += path(d, { stroke: '#fff7b0', sw: sw * 1.1, op: o.glow * 0.9 });
    }
  } else {
    const sub = o.sub ?? 1, key = 't' + sub;
    const T = GEO[key] || (GEO[key] = icoTriangles(sub));
    const items = [];
    T.forEach((tri, i) => {
      const v = tri.map(q => xf(q, rot, tilt));
      const nrm = norm3([(v[0][0] + v[1][0] + v[2][0]), (v[0][1] + v[1][1] + v[2][1]), (v[0][2] + v[1][2] + v[2][2])]);
      if (nrm[2] <= 0.02) return;
      items.push({ v, nrm, z: nrm[2], i });
    });
    items.sort((a, b) => a.z - b.z);
    const outer = Math.max(5, r * 0.045) * 2;   // thick backing pass = bold silhouette
    if (mode === 'ink') for (const { v } of items) s += poly(v.map(p => [p[0] * r, -p[1] * r]), { fill: INK, sw: outer });
    for (const { v, nrm, i } of items) {
      const lit = lambert(nrm), q = Math.round(lit * 4) / 4;  // posterised: every face one flat tone
      const fill = mode === 'white' ? (i % 2 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.04)') : mix(cols[i % 2 ? 1 : 0], dark, (1 - q) * 0.5);
      s += poly(v.map(p => [p[0] * r, -p[1] * r]), { fill, stroke, sw });
      if (o.glow) s += poly(v.map(p => [p[0] * r, -p[1] * r]), { stroke: '#fff7b0', sw: sw * 1.1, op: o.glow * 0.9 });
    }
  }
  if (kind === 'quad') s += circle(0, 0, r, { stroke, sw: mode === 'white' ? sw * 1.6 : Math.max(5, r * 0.045) });
  return s;
}

// ---------- chips and cards ----------
// Square chip with pins on all four sides. Origin = centre.
export function chip({ size = 120, label = '', color = '#2b2a33', pins = 7, labelSize, labelColor = '#e9e4d8' } = {}) {
  let s = '';
  const h = size / 2, step = size / (pins + 1);
  for (let i = 1; i <= pins; i++) {
    const p = -h + i * step;
    for (const [x1, y1, x2, y2] of [[p, -h, p, -h - size * 0.12], [p, h, p, h + size * 0.12], [-h, p, -h - size * 0.12, p], [h, p, h + size * 0.12, p]])
      s += line(x1, y1, x2, y2, { stroke: '#c9c2b0', sw: Math.max(3, size * 0.05) }) + line(x1, y1, x2, y2, { sw: Math.max(1.5, size * 0.016), op: 0.5 });
  }
  s += rect(-h, -h, size, size, { fill: color, r: size * 0.06, sw: Math.max(4, size * 0.045) });
  s += rect(-h + size * 0.12, -h + size * 0.12, size * 0.76, size * 0.76, { stroke: 'rgba(255,255,255,0.12)', sw: Math.max(2, size * 0.02), r: size * 0.04 });
  s += circle(-h + size * 0.2, -h + size * 0.2, size * 0.045, { fill: 'rgba(255,255,255,0.3)', stroke: 'none' });
  if (label) s += text(label, 0, (labelSize || size * 0.36) * 0.34, { size: labelSize || size * 0.36, font: 'print', fill: labelColor, ls: 2 });
  return s;
}

// A chunky 1990s add-in graphics card seen from the front. Origin = centre of the board.
// label: big text on the main chip; sticker: optional text on a white sticker.
export function graphicsCard({ w = 440, h = 200, label = 'NV1', board = '#2f8a4a', sticker = '', chipColor = '#2b2a33' } = {}) {
  const x0 = -w / 2, y0 = -h / 2;
  let s = '';
  // metal bracket on the left
  s += path(`M${x0 - 34},${y0 - 30} L${x0 - 6},${y0 - 30} L${x0 - 6},${y0 + h + 18} L${x0 - 20},${y0 + h + 40} L${x0 - 34},${y0 + h + 18} Z`, { fill: C.grey2, sw: 6 });
  s += path(`M${x0 - 28},${y0 + 20} L${x0 - 12},${y0 + 24} L${x0 - 12},${y0 + 64} L${x0 - 28},${y0 + 68} Z`, { fill: C.grey5, sw: 4 });
  s += circle(x0 - 20, y0 - 14, 5, { fill: C.grey4, sw: 3 });
  // edge connector tab with gold fingers
  const tx = x0 + w * 0.22, tw = w * 0.56;
  s += rect(tx, y0 + h - 10, tw, 46, { fill: board, sw: 6 });
  for (let i = 0; i < 16; i++) s += rect(tx + 10 + i * (tw - 20) / 16, y0 + h + 6, (tw - 20) / 16 - 6, 26, { fill: '#e8b93c', sw: 2.5, r: 2 });
  // board
  s += path(`M${x0},${y0} L${x0 + w - 30},${y0} L${x0 + w},${y0 + 30} L${x0 + w},${y0 + h} L${x0},${y0 + h} Z`, { fill: board });
  // traces
  for (let i = 0; i < 7; i++) {
    const yy = y0 + 22 + i * (h - 40) / 6;
    s += path(`M${x0 + 14},${yy} L${x0 + w * 0.18},${yy} L${x0 + w * 0.24},${yy + 10}`, { stroke: 'rgba(255,255,255,0.18)', sw: 3 });
    s += path(`M${x0 + w * 0.62},${yy + 6} L${x0 + w - 16},${yy + 6}`, { stroke: 'rgba(255,255,255,0.14)', sw: 3 });
  }
  // memory chips
  for (let i = 0; i < 4; i++) s += rect(x0 + w * 0.66 + (i % 2) * 64, y0 + 22 + Math.floor(i / 2) * 66, 52, 50, { fill: '#26252d', sw: 4, r: 3 }) + line(x0 + w * 0.66 + (i % 2) * 64 + 10, y0 + 36 + Math.floor(i / 2) * 66, x0 + w * 0.66 + (i % 2) * 64 + 42, y0 + 36 + Math.floor(i / 2) * 66, { stroke: 'rgba(255,255,255,0.25)', sw: 3 });
  // capacitors
  for (let i = 0; i < 3; i++) s += circle(x0 + 30 + i * 30, y0 + h - 36, 11, { fill: i === 1 ? '#3d5fa8' : '#c9c2b0', sw: 4 });
  // main chip
  const cs = Math.min(h * 0.6, w * 0.3);
  s += at({ x: x0 + w * 0.42, y: y0 + h * 0.46 }, chip({ size: cs, label, color: chipColor, pins: 6 }));
  if (sticker) s += at({ x: x0 + w * 0.82, y: y0 + h - 30, r: -4 }, rect(-56, -18, 112, 36, { fill: '#fbf8f0', sw: 4, r: 4 }) + text(sticker, 0, 10, { size: 28 }));
  return s;
}

// ---------- CRT monitor ----------
// Beige 1990s CRT monitor, front view with a hint of the deep back. Origin = bottom centre of the foot.
// screen: svg drawn with (0,0) at the screen centre, clipped to the glass. on: 0..1 screen brightness.
// Screen centre in local coords: (0, -(footH + h/2)) where footH = 40. sw = screen width = w - 2*bez.
export function crtMonitor({ w = 380, h = 320, color = '#e3d8bd', screen = '', on = 1, glass = '#1f2b33', lit = '#24384a', bez = 38, led = null } = {}) {
  const footH = 40, cy = -(footH + h / 2), x0 = -w / 2, y0 = cy - h / 2;
  const shade = mix(color, '#000000', 0.18);
  let s = '';
  // foot
  s += path(`M${-w * 0.3},0 L${w * 0.3},0 L${w * 0.2},${-footH - 4} L${-w * 0.2},${-footH - 4} Z`, { fill: shade });
  s += rect(-w * 0.34, -10, w * 0.68, 14, { fill: color, r: 6, sw: 6 });
  // deep back seen at the right side
  s += path(`M${w / 2 - 10},${y0 + 22} L${w / 2 + w * 0.14},${y0 + h * 0.18} L${w / 2 + w * 0.14},${y0 + h * 0.8} L${w / 2 - 10},${y0 + h - 14} Z`, { fill: shade });
  for (let i = 0; i < 4; i++) s += line(w / 2 + 8, y0 + h * 0.3 + i * 18, w / 2 + w * 0.11, y0 + h * 0.32 + i * 18, { sw: 3, op: 0.5 });
  // bezel
  s += rect(x0, y0, w, h, { fill: color, r: 26 });
  s += rect(x0 + 10, y0 + 10, w - 20, h - 20, { stroke: 'rgba(255,255,255,0.35)', sw: 4, r: 20 });
  // glass
  const sw = w - 2 * bez, sh = h - 2 * bez - 16, gx = -sw / 2, gy = cy - 8 - sh / 2;
  const [cdef, cid] = clipRect(gx, gy, sw, sh, 26);
  s += rect(gx, gy, sw, sh, { fill: mix(glass, lit, on), r: 26, sw: 6 });
  if (screen) s += cdef + at({ clip: cid }, at({ x: 0, y: cy - 8 }, screen));
  // scanlines + glare
  s += at({ clip: cid }, Array.from({ length: Math.floor(sh / 10) }, (_, i) => line(gx, gy + i * 10 + 5, gx + sw, gy + i * 10 + 5, { stroke: 'rgba(0,0,0,0.06)', sw: 2 })).join(''));
  s += flat(`M${gx + 18},${gy + 16} L${gx + sw * 0.42},${gy + 16} L${gx + 18},${gy + sh * 0.5} Z`, 'rgba(255,255,255,0.09)');
  s += rect(gx, gy, sw, sh, { r: 26, sw: 6 });
  // controls under the glass
  s += circle(w / 2 - 34, y0 + h - 22, 7, { fill: led || (on > 0.5 ? '#8fe36b' : '#6b6b6b'), sw: 3 });
  for (let i = 0; i < 3; i++) s += rect(w / 2 - 110 + i * 22, y0 + h - 28, 14, 12, { fill: shade, sw: 3, r: 3 });
  s += rect(x0 + 30, y0 + h - 30, 70, 14, { fill: shade, sw: 3, r: 4 });
  return s;
}

// ---------- invented generic game console (not any real product) ----------
// A chunky 90s console box seen slightly from above, with a cutaway window on top showing its board and
// the empty socket where the graphics chip should go. Origin = bottom centre. q: 0..1 shows the "?" in the socket.
export function gameConsole({ w = 380, h = 120, color = '#e9e6de', stripe = '#e8893a', q = 1, socketLabel = '?', pad = true } = {}) {
  const top = 110, x0 = -w / 2;
  let s = ellipse(0, 6, w * 0.6, 16, { fill: C.shadow, stroke: 'none' });
  // controller cord + pad, lying in front to the left
  if (pad) {
    s += path(`M${x0 + 40},${-h * 0.5} C${x0 - 30},${-h * 0.2} ${x0 - 60},${20} ${x0 - 10},${30}`, { sw: 6 });
  }
  // body: top face (parallelogram) + front face
  s += path(`M${x0},${-h} L${x0 + 40},${-h - top} L${-x0 + 40},${-h - top} L${-x0},${-h} Z`, { fill: mix(color, '#ffffff', 0.35) });
  s += path(`M${-x0},${-h} L${-x0 + 40},${-h - top} L${-x0 + 40},${-top * 0.25} L${-x0},0 Z`, { fill: mix(color, '#000000', 0.15) });
  s += rect(x0, -h, w, h, { fill: color, r: 10 });
  s += rect(x0, -h + 22, w, 18, { fill: stripe, stroke: 'none' }) + line(x0, -h + 22, -x0, -h + 22, { sw: 4 }) + line(x0, -h + 40, -x0, -h + 40, { sw: 4 });
  // front: two controller ports, power button + LED
  for (const px of [x0 + 54, x0 + 118]) s += rect(px - 22, -h + 62, 44, 30, { fill: C.grey5, r: 8, sw: 5 }) + line(px - 10, -h + 77, px + 10, -h + 77, { stroke: C.grey3, sw: 4 });
  s += circle(-x0 - 80, -h + 76, 16, { fill: C.grey2, sw: 5 }) + circle(-x0 - 36, -h + 76, 6, { fill: '#d9483b', sw: 3 });
  // cutaway window in the top face showing the board and an empty socket
  const cx = 20, cy = -h - top / 2;
  s += path(`M${cx - 120},${cy + 34} L${cx - 96},${cy - 34} L${cx + 120},${cy - 34} L${cx + 96},${cy + 34} Z`, { fill: '#2f8a4a', sw: 5 });
  for (let i = 0; i < 3; i++) s += line(cx - 100 + i * 8, cy + 18 - i * 16, cx - 40 + i * 8, cy + 18 - i * 16, { stroke: 'rgba(255,255,255,0.25)', sw: 3 });
  s += rect(cx + 50, cy - 20, 30, 18, { fill: '#26252d', sw: 3 }) + rect(cx + 44, cy + 6, 30, 18, { fill: '#26252d', sw: 3 });
  s += path(`M${cx - 38},${cy + 26} L${cx - 26},${cy - 26} L${cx + 30},${cy - 26} L${cx + 18},${cy + 26} Z`, { fill: '#1d5a31', sw: 4, dash: '8 7' });
  if (q > 0) s += at({ x: cx - 4, y: cy + 2, s: q }, text(socketLabel, 0, 24, { size: 76, font: 'marker', fill: C.yellow, outline: INK, ow: 10 }));
  return s;
}

// Simple generic gamepad. Origin = centre.
export function gamepad({ color = '#d6d2c8', w = 200 } = {}) {
  const h = w * 0.42;
  let s = path(`M${-w / 2 + h / 2},${-h / 2} L${w / 2 - h / 2},${-h / 2} A${h / 2},${h / 2} 0 0 1 ${w / 2 - h / 2},${h / 2} L${-w / 2 + h / 2},${h / 2} A${h / 2},${h / 2} 0 0 1 ${-w / 2 + h / 2},${-h / 2} Z`, { fill: color, sw: 6 });
  s += path(`M${-w * 0.34},${-6} h12 v-12 h12 v12 h12 v12 h-12 v12 h-12 v-12 h-12 Z`.replace(/h12/g, 'h' + (w * 0.05)).replace(/v-12/g, 'v' + (-w * 0.05)).replace(/v12/g, 'v' + (w * 0.05)).replace(/h-12/g, 'h' + (-w * 0.05)), { fill: C.grey5, sw: 3 });
  s += circle(w * 0.26, -h * 0.12, w * 0.045, { fill: C.red, sw: 3 }) + circle(w * 0.36, h * 0.06, w * 0.045, { fill: C.blue, sw: 3 });
  return s;
}

// ---------- cardboard box ----------
// Shipping box in a 3/4 view. Origin = bottom centre of the front face. label: hand-lettered text on the front.
export function cardboardBox({ w = 220, h = 160, d = 60, label = '', labelSize = 54, tape = true, mark = '', color = '#c99a62', flaps = 0 } = {}) {
  const x0 = -w / 2, side = mix(color, '#000000', 0.2), topc = mix(color, '#ffffff', 0.18);
  let s = '';
  s += path(`M${x0},${-h} L${x0 + d},${-h - d * 0.6} L${-x0 + d},${-h - d * 0.6} L${-x0},${-h} Z`, { fill: topc });
  s += path(`M${-x0},${-h} L${-x0 + d},${-h - d * 0.6} L${-x0 + d},${-d * 0.6} L${-x0},0 Z`, { fill: side });
  if (flaps) s += path(`M${x0 + d},${-h - d * 0.6} L${x0 + d - 20},${-h - d * 0.6 - 60 * flaps} L${-x0 + d - 20},${-h - d * 0.6 - 60 * flaps} L${-x0 + d},${-h - d * 0.6} Z`, { fill: topc, sw: 5 });
  s += rect(x0, -h, w, h, { fill: color });
  if (tape) s += path(`M${x0 + d * 0.5 - 14},${-h - d * 0.3} L${-x0 + d * 0.5 - 14},${-h - d * 0.3}`, { stroke: '#e6c98f', sw: 16 }) + rect(-16, -h, 32, h * 0.36, { fill: '#e6c98f', sw: 3 });
  if (label) s += text(label, 0, -h * 0.42 + labelSize * 0.34, { size: labelSize, font: 'print', fill: INK, ls: 2 });
  if (mark) s += at({ x: 0, y: -h * 0.17, r: -8 }, rect(-w * 0.42, -24, w * 0.84, 48, { stroke: C.red, sw: 6, r: 5, fill: 'rgba(255,255,255,0.25)' }) + text(mark, 0, 15, { size: Math.min(42, w * 0.16), font: 'marker', fill: C.red }));
  return s;
}

// ---------- lab set pieces ----------
// Pegboard with hanging tools. Origin = top-left corner.
export function pegboard(w = 420, h = 300, { color = '#c9a477' } = {}) {
  let s = rect(0, 0, w, h, { fill: color, r: 6 });
  for (let x = 24; x < w - 10; x += 34) for (let y = 22; y < h - 10; y += 34) s += circle(x, y, 3.5, { fill: 'rgba(0,0,0,0.28)', stroke: 'none' });
  // wrench
  s += at({ x: w * 0.17, y: 46, r: 8 }, path('M-12,0 L12,0 L9,150 L-9,150 Z', { fill: C.grey2, sw: 5 }) + path('M-26,-6 C-30,-40 -6,-48 0,-30 C6,-48 30,-40 26,-6 C20,10 -20,10 -26,-6 Z', { fill: C.grey2, sw: 5 }) + circle(0, -14, 9, { fill: color, sw: 4 }));
  // screwdriver
  s += at({ x: w * 0.36, y: 40 }, rect(-14, 0, 28, 80, { fill: C.red, r: 10, sw: 5 }) + line(0, 80, 0, 170, { sw: 9, stroke: C.grey3 }) + line(0, 80, 0, 170, { sw: 3 }) + line(-7, 20, -7, 60, { stroke: 'rgba(255,255,255,0.35)', sw: 4 }));
  // pliers
  s += at({ x: w * 0.56, y: 40 }, path('M-6,0 L-18,40 L-30,150', { sw: 16 }) + path('M-6,0 L-18,40 L-30,150', { sw: 8, stroke: C.yellow }) + path('M6,0 L18,40 L30,150', { sw: 16 }) + path('M6,0 L18,40 L30,150', { sw: 8, stroke: C.yellow }) + circle(0, 22, 9, { fill: C.grey3, sw: 4 }));
  // coil of wire
  s += at({ x: w * 0.8, y: 90 }, circle(0, 0, 46, { stroke: '#c0582f', sw: 14 }) + circle(0, 0, 46, { sw: 3, op: 0.4 }) + circle(0, 0, 32, { stroke: '#c0582f', sw: 10 }) + line(0, -46, 0, -64, { sw: 5 }));
  s += line(w * 0.66, h - 40, w - 30, h - 40, { sw: 7 }) + rect(w * 0.68, h - 90, 30, 50, { fill: C.blue, sw: 4, r: 4 }) + rect(w * 0.78, h - 76, 40, 36, { fill: C.yellow, sw: 4, r: 4 });
  return s;
}

// Workbench seen from the front. Origin = centre of the top's front edge. Draw it over figures standing behind.
export function workbench(w = 960, h = 260, { top = '#b98a5a', front = '#8a5a3a' } = {}) {
  let s = path(`M${-w / 2 - 20},-60 L${w / 2 + 20},-60 L${w / 2 + 40},0 L${-w / 2 - 40},0 Z`, { fill: top });
  s += rect(-w / 2 - 40, 0, w + 80, 30, { fill: mix(top, '#000000', 0.12) });
  s += rect(-w / 2 - 20, 30, w + 40, h, { fill: front });
  for (const x of [-w / 4, w / 4]) s += rect(x - 120, 60, 240, h * 0.5, { fill: mix(front, '#ffffff', 0.08), r: 6, sw: 5 }) + rect(x - 30, 60 + h * 0.2, 60, 14, { fill: C.grey2, r: 6, sw: 4 });
  return s;
}

// Soldering iron resting in its stand. Origin = bottom centre of the stand.
export function solderingIron() {
  return rect(-60, -24, 120, 24, { fill: C.grey4, r: 6 }) + path('M-30,-24 C-40,-80 30,-110 60,-150', { stroke: C.grey2, sw: 10 }) + path('M-30,-24 C-40,-80 30,-110 60,-150', { sw: 3, op: 0.5 }) +
    path('M40,-120 L110,-190', { sw: 22 }) + path('M40,-120 L110,-190', { sw: 14, stroke: C.blue }) + line(110, -190, 140, -220, { sw: 8 }) + path('M140,-220 C160,-240 170,-250 190,-252', { sw: 5 }) + ellipse(30, -12, 22, 8, { fill: '#e8b93c', sw: 4 });
}

// Computer keyboard, seen slightly from above. Origin = centre.
export function keyboard({ w = 360, color = '#e3d8bd' } = {}) {
  const h = w * 0.26;
  let s = path(`M${-w / 2 + 16},${-h / 2} L${w / 2 - 16},${-h / 2} L${w / 2},${h / 2} L${-w / 2},${h / 2} Z`, { fill: color });
  for (let r = 0; r < 3; r++) for (let k = 0; k < 11; k++) {
    const y = -h / 2 + 12 + r * (h - 20) / 3, x = -w / 2 + 26 + r * 4 + k * (w - 60) / 11;
    s += rect(x, y, (w - 60) / 11 - 6, (h - 20) / 3 - 6, { fill: mix(color, '#000000', 0.12), sw: 2.5, r: 2 });
  }
  return s;
}
