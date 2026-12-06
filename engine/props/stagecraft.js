// Stagecraft props: tags, sparkles, flags, spotlights, pedestals, product boxes, a rescuing hand,
// thought clouds, confetti, calendars and presentation screens. Every prop returns an SVG string drawn
// around a local origin (stated per prop); place it with at({x, y, s}, prop()). Animated props take a
// time or a 0..1 progress parameter and never read a clock themselves.
import { C, INK, path, rect, circle, ellipse, line, poly, text, flat, at, rnd, clamp, lerp } from '../core.js';

// Pill-shaped label with marker lettering ("1 MONTH LEFT"). Origin = centre.
export function labelTag(str, { size = 56, fill = C.red, color = '#fff', rot = -6, w, outline = true } = {}) {
  const tw = w || str.length * size * 0.62 + size * 1.0, th = size * 1.5;
  return at({ r: rot },
    rect(-tw / 2 + 8, -th / 2 + 10, tw, th, { r: th / 2, fill: 'rgba(20,18,28,0.35)', stroke: 'none' }) +
    rect(-tw / 2, -th / 2, tw, th, { r: th / 2, fill, sw: outline ? 7 : 0 }) +
    text(str, 0, size * 0.36, { size, font: 'marker', fill: color }));
}

// Four-point sparkle star. Origin = centre.
export function sparkle(r = 30, { fill = '#fffbe6', sw = 4 } = {}) {
  const q = r * 0.16;
  return path(`M0,${-r} Q${q},${-q} ${r},0 Q${q},${q} 0,${r} Q${-q},${q} ${-r},0 Q${-q},${-q} 0,${-r} Z`, { fill, sw });
}

// Flag on a pole. Origin = bottom of the pole; the cloth flies to the right (+x). t = time for the wave.
export function flag({ pole = 520, w = 260, h = 160, t = 0, color = C.green, label = '', labelColor = '#fff', size = 62 } = {}) {
  const P = -pole + 16, s1 = Math.sin(t * 7), s2 = Math.sin(t * 7 + 1.4), a = s2 * 10;
  let s = line(0, 0, 0, -pole, { sw: 20 }) + line(0, 0, 0, -pole, { sw: 9, stroke: '#d8b27a' });
  const d = `M0,${P} C${w * 0.33},${P - 22 * s1} ${w * 0.66},${P + 22 * s1} ${w},${P + a} L${w + 6 * s2},${P + h + a} C${w * 0.66},${P + h + 22 * s1} ${w * 0.33},${P + h - 22 * s1} 0,${P + h} Z`;
  s += path(d, { fill: color });
  s += flat(`M${w * 0.5},${P + 4 + 10 * s1} C${w * 0.6},${P + h * 0.4} ${w * 0.6},${P + h * 0.6} ${w * 0.5},${P + h - 4 + 10 * s1} L${w * 0.62},${P + h - 4 + 4 * s1} C${w * 0.7},${P + h * 0.5} ${w * 0.7},${P + h * 0.5} ${w * 0.62},${P + 4 + 4 * s1} Z`, 'rgba(0,0,0,0.13)');
  if (label) s += text(label, w * 0.5, P + h * 0.5 + size * 0.35 + 6 * s1, { size, font: 'marker', fill: labelColor, rot: s1 * -4, outline: INK, ow: 8 });
  s += circle(0, -pole - 8, 16, { fill: C.yellow, sw: 6 });
  return s;
}

// Can-light on a bracket. Origin = pivot. r = rotation (deg, 0 = pointing down). on = 0..1 lens glow.
export function stageLamp({ r = 0, on = 1, color = C.grey5 } = {}) {
  return line(0, -60, 0, 0, { sw: 8 }) + at({ r },
    path('M-34,-20 L34,-20 L44,70 L-44,70 Z', { fill: color }) + rect(-14, -32, 28, 16, { fill: C.grey4, sw: 5 }) +
    ellipse(0, 70, 44, 12, { fill: on > 0.5 ? '#fff4c2' : C.grey3, sw: 6 })) + circle(0, 0, 9, { fill: C.grey3, sw: 5 });
}

// Light beam pointing along +y. Origin = the lamp aperture. Flat translucent fill, no outline.
export function spotBeam({ len = 800, w0 = 90, w1 = 420, color = '#fff2b0', op = 0.28, pool = true } = {}) {
  let s = poly([[-w0 / 2, 0], [w0 / 2, 0], [w1 / 2, len], [-w1 / 2, len]], { fill: color, stroke: 'none', op });
  if (pool) s += ellipse(0, len, w1 / 2, w1 * 0.09, { fill: color, stroke: 'none', op: op * 1.3 });
  return s;
}

// Display pedestal. Origin = bottom centre, top surface at y = -h.
export function pedestal({ w = 260, h = 240, color = '#e9e2d2', trim = C.grey3 } = {}) {
  return ellipse(0, 4, w * 0.62, 16, { fill: C.shadow, stroke: 'none' }) +
    rect(-w / 2 - 18, -40, w + 36, 40, { fill: color, r: 6 }) +
    rect(-w / 2 + 16, -h + 30, w - 32, h - 70, { fill: color }) +
    line(-w / 2 + 40, -h + 50, -w / 2 + 40, -60, { sw: 4, op: 0.25 }) + line(w / 2 - 40, -h + 50, w / 2 - 40, -60, { sw: 4, op: 0.25 }) +
    rect(-w / 2 - 18, -h, w + 36, 34, { fill: color, r: 6 }) + line(-w / 2 - 10, -h + 34, w / 2 + 10, -h + 34, { sw: 4, stroke: trim, op: 0.6 });
}

// Square chip with pins. Origin = centre. s = side length.
export function chipIcon({ s = 80, color = '#2f3340', label = '' } = {}) {
  let o = '';
  const p = s * 0.12;
  for (let i = 0; i < 4; i++) {
    const k = -s / 2 + s * 0.2 + i * s * 0.2;
    o += line(k, -s / 2 - p, k, -s / 2, { sw: 4 }) + line(k, s / 2, k, s / 2 + p, { sw: 4 }) + line(-s / 2 - p, k, -s / 2, k, { sw: 4 }) + line(s / 2, k, s / 2 + p, k, { sw: 4 });
  }
  o += rect(-s / 2, -s / 2, s, s, { fill: color, r: s * 0.08, sw: 5 }) + rect(-s * 0.28, -s * 0.28, s * 0.56, s * 0.56, { stroke: '#c9c6c0', sw: 3, r: 4 });
  if (label) o += text(label, 0, s * 0.1, { size: s * 0.26, font: 'print', fill: '#e8e4da' });
  return o;
}

// Retail product box, front face + right side + top. Origin = bottom centre of the front face.
export function chipBox({ w = 220, h = 270, d = 56, color = '#22305e', side = '#18224a', accent = C.orange, label = 'RIVA', label2 = '128', textColor = C.yellow, sub = '3D' } = {}) {
  const dx = d * 0.8, dy = -d * 0.6;
  let s = poly([[w / 2, 0], [w / 2 + dx, dy], [w / 2 + dx, -h + dy], [w / 2, -h]], { fill: side });
  s += poly([[-w / 2, -h], [w / 2, -h], [w / 2 + dx, -h + dy], [-w / 2 + dx, -h + dy]], { fill: side });
  s += rect(-w / 2, -h, w, h, { fill: color });
  s += flat(`M${-w / 2 + 4},${-h * 0.34} L${w / 2 - 4},${-h * 0.5} L${w / 2 - 4},${-h * 0.38} L${-w / 2 + 4},${-h * 0.22} Z`, accent);
  s += text(label, 0, -h + h * 0.27, { size: w * 0.31, font: 'marker', fill: textColor, outline: INK, ow: w * 0.04 });
  s += text(label2, 0, -h + h * 0.49, { size: w * 0.3, font: 'marker', fill: '#fff', outline: INK, ow: w * 0.04 });
  s += at({ x: -w * 0.16, y: -h * 0.17 }, chipIcon({ s: w * 0.24 }));
  if (sub) s += text(sub, w * 0.2, -h * 0.11, { size: w * 0.2, font: 'marker', fill: accent, outline: INK, ow: w * 0.03 });
  return s;
}

// Sheet draped over an object (a box or a statue before the reveal). Origin = bottom centre.
export function clothCover({ w = 280, h = 320, color = '#b8463c' } = {}) {
  return path(`M${-w / 2 - 20},0 C${-w / 2},${-h * 0.4} ${-w / 2 + 10},${-h * 0.9} ${-w * 0.2},${-h} Q0,${-h - 24} ${w * 0.2},${-h} C${w / 2 - 10},${-h * 0.9} ${w / 2},${-h * 0.4} ${w / 2 + 20},0 Q${w * 0.25},16 0,0 Q${-w * 0.25},16 ${-w / 2 - 20},0 Z`, { fill: color }) +
    path(`M${-w * 0.18},${-h * 0.9} Q${-w * 0.25},${-h * 0.45} ${-w * 0.3},-8 M${w * 0.1},${-h * 0.92} Q${w * 0.16},${-h * 0.5} ${w * 0.14},-4`, { sw: 4, op: 0.35 });
}

// A giant cartoon hand reaching in on a sleeve. Origin = centre of the palm; the sleeve runs up (-y)
// for `len`. grip 0 (open) .. 1 (closed around something at about (0, 40)). label = lettering on the
// cuff, labelPop = its scale (0 hidden .. 1), labelFont = 'marker'|'print', labelTag = draw it on a sewn-on cream tag. Call it twice with part:'back' / part:'front' to put a
// grabbed thing between the palm and the fingers; part:'all' (default) draws everything.
export function reachHand({ len = 1100, sleeve = C.blue, cuff = '#fbf8f0', skin = C.skin1, grip = 0, label = '', labelPop = 1, labelColor, labelFont = 'marker', labelTag = false, part = 'all' } = {}) {
  const sw = 78;
  let back = '';
  back += path(`M${-sw},-118 L${-sw - 22},${-len} L${sw + 22},${-len} L${sw},-118 Z`, { fill: sleeve });
  back += path(`M${-sw + 18},-260 q30,26 70,6 M${sw - 30},-420 q-30,30 -70,8 M${-sw + 10},-600 q40,24 80,0`, { sw: 5, op: 0.35 });
  back += rect(-sw - 10, -164, 2 * sw + 20, 68, { fill: cuff, r: 18 });
  if (label && labelPop > 0.01) {
    const tw = label.length * 34 + 40;
    back += at({ x: 0, y: -130, s: labelPop, r: labelTag ? -4 : 0 },
      (labelTag ? rect(-tw / 2, -30, tw, 60, { fill: '#fbf3dc', r: 6, sw: 5 }) + circle(-tw / 2 + 12, 0, 4, { fill: INK, stroke: 'none' }) + circle(tw / 2 - 12, 0, 4, { fill: INK, stroke: 'none' }) : '') +
      text(label, 0, labelFont === 'print' ? 17 : 20, { size: labelFont === 'print' ? 54 : 58, font: labelFont, fill: labelColor || sleeve }));
  }
  const shade = 'rgba(120,60,30,0.18)';
  back += rect(-48, -108, 96, 46, { fill: skin, sw: 7 });
  // thumb (behind the palm when open): two joints
  const tx = lerp(-112, -66, grip), ty = lerp(2, 40, grip), kx = lerp(-84, -70, grip), ky = lerp(-34, -6, grip);
  back += path(`M-52,-48 Q${kx},${ky} ${tx},${ty}`, { sw: 44 }) + path(`M-52,-48 Q${kx},${ky} ${tx},${ty}`, { sw: 30, stroke: skin });
  // back of the hand: wider at the knuckles
  const palm = 'M-56,-84 C-76,-52 -80,-8 -70,24 L70,24 C80,-8 76,-52 56,-84 Z';
  back += path(palm, { fill: skin }) + flat('M30,-84 C50,-50 54,-10 46,24 L70,24 C80,-8 76,-52 56,-84 Z', shade);
  let front = '';
  const fl = lerp(104, 60, grip);
  for (const [fx, k] of [[-51, 0.84], [-17, 1], [17, 0.98], [50, 0.8]]) {
    const ex = fx * lerp(1, 0.9, grip), ey = 14 + fl * k;
    front += line(fx, 14, ex, ey, { sw: 40 }) + line(fx, 14, ex, ey, { sw: 27, stroke: skin });
    front += path(`M${lerp(fx, ex, 0.5) - 9},${lerp(14, ey, 0.5)} q9,5 18,0`, { sw: 4, op: 0.4 });          // finger joint
  }
  front += flat('M-64,-4 L64,-4 L64,22 Q0,34 -64,22 Z', skin);
  for (const fx of [-51, -17, 17, 50]) front += path(`M${fx - 12},12 q12,-12 24,0`, { sw: 5, op: 0.55 });   // knuckles
  if (part === 'back') return back;
  if (part === 'front') return front;
  return back + front;
}

// Bumpy cloud outline as a path `d` (use it to draw a thought bubble or to clip into one). Origin = centre.
export function cloudPath(rx, ry, bumps = 11, seed = 1) {
  const pts = [];
  for (let i = 0; i < bumps; i++) {
    const a = (i / bumps) * Math.PI * 2 + (rnd(seed + i) - 0.5) * 0.22, k = 1 + (rnd(seed * 7 + i) - 0.5) * 0.06;
    pts.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]);
  }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i <= bumps; i++) {
    const p = pts[i % bumps], q = pts[i - 1], c = Math.hypot(p[0] - q[0], p[1] - q[1]);
    d += ` A${(c * 0.6).toFixed(1)},${(c * 0.6).toFixed(1)} 0 0 1 ${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  }
  return d + ' Z';
}
// Thought bubble: cloud + trailing dots towards (tx, ty) (local). Origin = cloud centre.
export function thoughtCloud(rx, ry, { tx = 0, ty = ry + 200, fill = '#fffdf6', bumps = 11, seed = 1, sw = 8 } = {}) {
  const a = Math.atan2(ty, tx), ex = Math.cos(a) * rx, ey = Math.sin(a) * ry;
  let s = '';
  [[0.3, 34], [0.62, 22], [0.88, 13]].forEach(([k, r]) => { s += circle(lerp(ex, tx, k), lerp(ey, ty, k), r, { fill, sw: sw * 0.8 }); });
  s += path(cloudPath(rx, ry, bumps, seed), { fill, sw });
  return s;
}

// Confetti burst. Origin = burst point, t = seconds since the burst.
const CONF = [C.red, C.yellow, C.blue, C.green, C.pink, C.orange, C.teal, '#fbf8f0'];
export function confettiBurst(t, { n = 40, seed = 1, speed = 1100, gravity = 1500, spread = 1.5, up = -Math.PI / 2, size = 1 } = {}) {
  if (t < 0) return '';
  let s = '';
  const tt = t * (1 - Math.min(0.6, t * 0.25));
  for (let i = 0; i < n; i++) {
    const a = up + (rnd(seed * 31 + i) - 0.5) * Math.PI * spread, v = speed * (0.35 + rnd(seed * 17 + i) * 0.65);
    const x = Math.cos(a) * v * tt + Math.sin(t * 5 + i) * 18, y = Math.sin(a) * v * tt + 0.5 * gravity * t * t * 0.55;
    const r = rnd(i + seed) * 360 + t * 500 * (rnd(i * 3 + seed) - 0.5), fl = Math.cos(t * 9 + i);
    s += at({ x, y, r, sy: Math.abs(fl) < 0.1 ? 0.1 : fl, s: size }, rect(-11, -6, 22, 12, { fill: CONF[i % CONF.length], sw: 3, r: 2 }));
  }
  return s;
}
// Confetti falling through an area w x h. Origin = top-left of the area. t = time (loops).
export function confettiRain(t, { n = 30, w = 1080, h = 1300, seed = 2, speed = 380, size = 1 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const y = ((rnd(seed + i * 3) * (h + 100) + t * speed * (0.7 + rnd(i) * 0.6)) % (h + 100)) - 50;
    const x = rnd(seed * 5 + i) * w + Math.sin(t * 2.3 + i) * 26, fl = Math.cos(t * 7 + i * 1.3);
    s += at({ x, y, r: i * 47 + t * 160, sy: Math.abs(fl) < 0.1 ? 0.1 : fl, s: size }, rect(-11, -6, 22, 12, { fill: CONF[i % CONF.length], sw: 3, r: 2 }));
  }
  return s;
}

// Hanging wall calendar. Origin = centre. big = the large number/word on the page, header = band text.
// flip 0..1 shows the previous page (`prev`) tearing upwards over the current one.
export function wallCalendar({ w = 200, h = 240, header = 'APR', big = '1997', prev = '', flip = 0, color = C.red, bigSize } = {}) {
  const page = (b) => rect(-w / 2, -h / 2 + 50, w, h - 50, { fill: '#fbf8f0', r: 6 }) +
    text(b, 0, -h / 2 + 50 + (h - 50) * 0.46, { size: bigSize || w * 0.34, font: 'marker', fill: INK }) +
    grid();
  const grid = () => { let g = ''; for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) g += rect(-w / 2 + 16 + c * ((w - 32) / 6), h / 2 - 62 + r * 24, (w - 32) / 6 - 6, 16, { fill: C.grey1, stroke: 'none' }); return g; };
  let s = line(0, -h / 2 - 40, 0, -h / 2 - 10, { sw: 4 }) + circle(0, -h / 2 - 42, 7, { fill: C.grey4, sw: 4 });
  s += rect(-w / 2 + 6, -h / 2 + 8, w, h, { fill: 'rgba(0,0,0,0.18)', stroke: 'none', r: 6 });
  s += page(big);
  if (flip > 0 && flip < 1 && prev) s += at({ y: -h / 2 + 50, sy: 1 - flip }, at({ y: h / 2 - 50 }, page(prev)));
  s += rect(-w / 2, -h / 2, w, 56, { fill: color, r: 6 }) + text(header, 0, -h / 2 + 42, { size: 40, font: 'marker', fill: '#fff' });
  s += circle(-w * 0.25, -h / 2, 7, { fill: C.grey2, sw: 4 }) + circle(w * 0.25, -h / 2, 7, { fill: C.grey2, sw: 4 });
  return s;
}

// Big presentation screen hanging on cables. Origin = centre. content = svg drawn in screen-centred
// coordinates (draw it inside -w/2..w/2, -h/2..h/2). on 0..1 fades the picture in from a dark screen.
export function presentationScreen({ w = 820, h = 460, content = '', on = 1, fill = '#141a2e', glow = true } = {}) {
  let s = line(-w * 0.35, -h / 2, -w * 0.35, -h / 2 - 500, { sw: 5, stroke: C.grey4 }) + line(w * 0.35, -h / 2, w * 0.35, -h / 2 - 500, { sw: 5, stroke: C.grey4 });
  if (glow && on > 0) s += rect(-w / 2 - 50, -h / 2 - 50, w + 100, h + 100, { fill: '#6f8cff', stroke: 'none', r: 60, op: 0.12 * on });
  s += rect(-w / 2 - 22, -h / 2 - 22, w + 44, h + 44, { fill: C.grey6, r: 14 });
  s += rect(-w / 2, -h / 2, w, h, { fill, sw: 4 });
  if (on > 0) s += `<g opacity="${clamp(on).toFixed(2)}">${content}</g>`;
  s += flat(`M${-w / 2},${-h / 2} L${-w / 2 + w * 0.3},${-h / 2} L${-w / 2},${-h / 2 + h * 0.5} Z`, 'rgba(255,255,255,0.05)');
  return s;
}
