// Dramatic story props: money, survival, time running out, high stakes.
// Every prop returns an SVG string around the local origin named in its comment; place with at({x, y, s}, prop()).
import { C, INK, W, H, path, rect, circle, ellipse, line, poly, text, textBlock, flat, at, clipRect, lerp, rnd, clamp, wob } from '../core.js';

// Bank cheque, hand-lettered. Origin = centre. fold: 0..1 squashes it horizontally like it is being folded.
export function cheque({ w = 780, h = 360, amount = '$5,000,000', payTo = 'NVIDIA', from = '', words = 'five million dollars', paper = '#e6f1d8', ink = INK, sign = true, num = '0001' } = {}) {
  let s = rect(-w / 2, -h / 2, w, h, { fill: paper, r: 10 });
  // guilloche-ish wavy security lines
  for (let i = 0; i < 4; i++) s += path(`M${-w / 2 + 20},${-h / 2 + 40 + i * 12} ` + Array.from({ length: 12 }, (_, k) => `q${w / 48},${i % 2 ? 8 : -8} ${w / 24},0`).join(' '), { sw: 2, stroke: '#9fc08a', op: 0.8 });
  s += rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, { stroke: '#9fc08a', sw: 3, r: 6 });
  if (from) s += text(from, -w / 2 + 40, -h / 2 + 96, { size: 46, font: 'print', anchor: 'start', fill: C.blueDark, ls: 3 });
  s += text('No. ' + num, -w / 2 + 40, -h / 2 + 140, { size: 28, font: 'print', anchor: 'start', op: 0.55 });
  // pay to line
  s += text('PAY TO', -w / 2 + 40, 44, { size: 34, font: 'print', anchor: 'start', op: 0.75 });
  s += text(payTo, -w / 2 + 170, 46, { size: 62, font: 'marker', anchor: 'start', fill: ink });
  s += line(-w / 2 + 160, 58, w / 2 - 40, 58, { sw: 3, op: 0.6 });
  // amount box
  const bw = Math.max(250, amount.length * 32 + 30);
  s += rect(w / 2 - 40 - bw, -h / 2 + 36, bw, 92, { fill: '#fffdf6', sw: 5, r: 6 });
  s += text(amount, w / 2 - 40 - bw / 2, -h / 2 + 100, { size: 56, font: 'marker', fill: ink });
  // words line + signature
  s += text(words, -w / 2 + 40, h / 2 - 50, { size: 44, font: 'hand', weight: 700, anchor: 'start', fill: C.blueDark });
  s += line(-w / 2 + 34, h / 2 - 38, w * 0.12, h / 2 - 38, { sw: 3, op: 0.6 });
  if (sign) s += path(`M${w / 2 - 250},${h / 2 - 60} c20,-40 30,-40 26,-6 c-4,30 24,-44 40,-30 c14,12 -6,30 14,20 c20,-10 30,-28 50,-12 c14,12 40,-10 70,-14`, { sw: 4, stroke: C.blueDark });
  s += line(w / 2 - 270, h / 2 - 40, w / 2 - 40, h / 2 - 40, { sw: 3, op: 0.6 });
  return s;
}

// Stormy sea band. Spans x -200..W+200, wavy top edge at y (animated by t), filled down by `depth`.
// Origin = frame origin (use at() to shift). layer: 0 back (lighter), 1 front (darker).
export function waves(t = 0, { y = 0, depth = 900, amp = 34, len = 220, speed = 1.2, color = '#2c6e8f', crest = '#e8f4f8', seed = 0, foam = true } = {}) {
  const x0 = -260, x1 = W + 260, step = len / 2;
  const ph = (t * speed * 90 + seed * 77) % len;
  let d = `M${x0},${y + depth} L${x0},${y}`;
  const tops = [];
  for (let x = x0 - ph, i = 0; x < x1 + len; x += step, i++) {
    const up = i % 2 === 0, h = amp * (0.8 + 0.4 * Math.sin(i * 1.7 + seed)) * (1 + 0.2 * Math.sin(t * 2 + i));
    const nx = x + step;
    d += ` Q${x + step / 2},${y + (up ? -h * 1.6 : h * 0.6)} ${nx},${y}`;
    if (up) tops.push([x + step / 2, y - h * 0.78]);
  }
  d += ` L${x1 + len},${y + depth} Z`;
  let s = path(d, { fill: color });
  if (foam) for (const [x, ty] of tops) s += path(`M${x - 34},${ty + 10} Q${x},${ty - 14} ${x + 34},${ty + 10}`, { stroke: crest, sw: 7 });
  return s;
}

// Small wooden boat with a mast and a flag. Origin = keel (bottom centre of the hull).
// hole: show a leak hole (at holeX, holeY) with water spurting (0..1 strength), patch: svg drawn over the hole (e.g. a folded cheque).
export function boat({ w = 420, hull = '#a8643f', hullDark = '#7c4529', flag = '', flagColor = '#76b82a', flagWave = 0, hole = 0, holeX, holeY = -56, patch = '', t = 0 } = {}) {
  let s = '';
  // mast + flag
  s += line(0, -110, 0, -440, { sw: 9 });
  const fw = Math.max(200, flag.length * 34 + 50), wv = Math.sin(flagWave) * 12;
  s += path(`M4,-436 Q${fw * 0.5},${-450 + wv} ${fw},${-430 - wv} L${fw},${-336 - wv} Q${fw * 0.5},${-352 + wv} 4,-340 Z`, { fill: flagColor });
  if (flag) s += text(flag, fw / 2 + 2, -370, { size: 46, font: 'marker', fill: '#fff', outline: INK, ow: 6 });
  // hull
  s += path(`M${-w / 2},-120 L${w / 2 + 30},-130 Q${w / 2},-10 ${w * 0.3},0 L${-w * 0.32},0 Q${-w / 2 + 10},-40 ${-w / 2},-120 Z`, { fill: hull });
  s += path(`M${-w / 2 + 6},-120 L${w / 2 + 26},-130 L${w / 2 + 22},-108 L${-w / 2 + 6},-98 Z`, { fill: hullDark, sw: 5 });
  for (const k of [-60, -34]) s += path(`M${-w / 2 + 20},${k} Q0,${k + 10} ${w / 2 - 10},${k - 6}`, { sw: 4, op: 0.35 });
  // leak
  const hx = holeX ?? w * 0.1, hy = holeY;
  if (hole > 0 && !patch) {
    s += ellipse(hx, hy, 20, 14, { fill: '#1c1b22', sw: 4 });
    const sp = 1 + Math.sin(t * 20) * 0.15;
    s += path(`M${hx},${hy} q${-40 * hole * sp},${-70 * hole} ${-110 * hole},${-30 * hole}`, { stroke: '#9fd3ee', sw: 14 * hole }) + path(`M${hx},${hy} q${-40 * hole * sp},${-70 * hole} ${-110 * hole},${-30 * hole}`, { stroke: INK, sw: 4, op: 0.5 });
  }
  if (patch) s += at({ x: hx, y: hy }, patch);
  return s;
}

// Simple bucket. Origin = bottom centre. tip: degrees to tip it (pour), water: 0..1.
export function bucket({ color = '#8d8a86', water = 0 } = {}) {
  let s = path('M-46,-96 L46,-96 L36,0 L-36,0 Z', { fill: color }) + ellipse(0, -96, 46, 12, { fill: water > 0 ? '#5fa8c8' : '#5b5a60', sw: 5 });
  s += path('M-46,-96 Q0,-160 46,-96', { sw: 5 }) + line(-40, -60, 40, -60, { sw: 3, op: 0.4 });
  return s;
}

// Water splash: droplets flying out from the origin. p 0..1 animation progress.
export function splash(p = 0, { n = 9, r = 160, color = '#9fd3ee', seed = 1 } = {}) {
  if (p <= 0 || p >= 1) return '';
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.15 + 0.7 * (i / (n - 1))) + (rnd(seed + i) - 0.5) * 0.3;
    const d = r * (0.6 + 0.4 * rnd(seed + i * 2)) * p, gy = 260 * p * p;
    const x = Math.cos(a) * d, y = Math.sin(a) * d + gy, sz = 16 * (1 - p * 0.6);
    s += path(`M${x},${y - sz * 1.6} q${-sz},${sz * 1.5} 0,${sz * 2} q${sz},${-sz * 0.5} 0,${-sz * 2} Z`, { fill: color, sw: 4 });
  }
  return s;
}

// Storm cloud. Origin = centre. dark: fill.
export function stormCloud({ w = 420, fill = '#4b4f63' } = {}) {
  const k = w / 420;
  return path(`M${-200 * k},${40 * k} Q${-230 * k},${-30 * k} ${-150 * k},${-40 * k} Q${-140 * k},${-120 * k} ${-50 * k},${-100 * k} Q${0},${-160 * k} ${70 * k},${-100 * k} Q${150 * k},${-120 * k} ${160 * k},${-40 * k} Q${230 * k},${-30 * k} ${200 * k},${40 * k} Z`, { fill });
}

// Diagonal rain streaks over the area x0..x1, y0..y1. t animates them.
export function rain(t, { x0 = -100, x1 = W + 100, y0 = 0, y1 = H, n = 60, color = 'rgba(220,235,245,0.55)', speed = 1400, seed = 5 } = {}) {
  let d = '';
  const hgt = y1 - y0;
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, rnd(seed + i * 1.3)), y = y0 + ((rnd(seed + i * 2.9) * hgt + t * speed) % hgt);
    d += `M${x.toFixed(1)},${y.toFixed(1)} l-22,60 `;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
}

// Lightning bolt. Origin = top.
export function lightning({ s = 1, color = '#fff6c8' } = {}) {
  return at({ s }, path('M0,0 L-40,140 L4,136 L-30,280 L60,110 L14,114 L40,0 Z', { fill: color, sw: 6 }));
}

// Life ring (life buoy). Origin = centre.
export function lifeRing({ r = 110, label = '', color = '#d9483b', band = '#fbf8f0' } = {}) {
  let s = circle(0, 0, r, { fill: color }) + circle(0, 0, r * 0.52, { fill: 'none' });
  // white bands
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, a0 = a - 0.32, a1 = a + 0.32, R = r - 3, q = r * 0.52 + 3;
    s += path(`M${Math.cos(a0) * q},${Math.sin(a0) * q} L${Math.cos(a0) * R},${Math.sin(a0) * R} A${R},${R} 0 0 1 ${Math.cos(a1) * R},${Math.sin(a1) * R} L${Math.cos(a1) * q},${Math.sin(a1) * q} A${q},${q} 0 0 0 ${Math.cos(a0) * q},${Math.sin(a0) * q} Z`, { fill: band, sw: 4 });
  }
  s += circle(0, 0, r, {}) + circle(0, 0, r * 0.52, { fill: 'none' });
  if (label) s += text(label, 0, -r - 18, { size: 44, font: 'print', fill: '#fff', outline: INK, ow: 8 });
  return s;
}

// Hourglass. Origin = base centre. p 0..1 = share of sand that has fallen. t animates the falling stream.
export function hourglass(p = 0, t = 0, { h = 520, w = 300, sand = '#e8b54a', glass = 'rgba(220,240,250,0.55)', wood = C.woodDark } = {}) {
  const top = -h, mid = -h / 2, gw = w * 0.42, neck = 14;
  const bulb = (dir) => `M${-gw},${mid + dir * (h / 2 - 40)} C${-gw},${mid + dir * 90} ${-neck - 20},${mid + dir * 50} ${-neck},${mid} M${gw},${mid + dir * (h / 2 - 40)} C${gw},${mid + dir * 90} ${neck + 20},${mid + dir * 50} ${neck},${mid}`;
  const outline = `M${-gw},${top + 40} C${-gw},${mid - 90} ${-neck - 20},${mid - 50} ${-neck},${mid} C${-neck - 20},${mid + 50} ${-gw},${mid + 90} ${-gw},-40 L${gw},-40 C${gw},${mid + 90} ${neck + 20},${mid + 50} ${neck},${mid} C${neck + 20},${mid - 50} ${gw},${mid - 90} ${gw},${top + 40} Z`;
  const [defs, id] = [`<clipPath id="hg${Math.round(h)}${Math.round(w)}"><path d="${outline}"/></clipPath>`, `hg${Math.round(h)}${Math.round(w)}`];
  let s = defs + path(outline, { fill: glass, stroke: 'none' });
  // sand: top bulb drains (level falls toward the neck), bottom bulb fills as a mound
  const topLevel = lerp(top + 90, mid - 6, clamp(p));
  const pileH = lerp(0, h / 2 - 80, clamp(p));
  let sandSvg = rect(-gw - 10, topLevel, gw * 2 + 20, mid - topLevel, { fill: sand, stroke: 'none' });
  sandSvg += path(`M${-gw - 10},-40 L${-gw - 10},${-40 - pileH * 0.55} Q0,${-40 - pileH * 1.25} ${gw + 10},${-40 - pileH * 0.55} L${gw + 10},-40 Z`, { fill: sand, stroke: 'none' });
  if (p < 0.995) {
    sandSvg += rect(-4, mid - 4, 8, h / 2 - 40 - pileH * 0.9, { fill: sand, stroke: 'none' });
    for (let i = 0; i < 4; i++) { const yy = mid + ((t * 400 + i * 60) % (h / 2 - 50 - pileH * 0.9)); sandSvg += circle(((i % 2) - 0.5) * 6, yy, 4, { fill: '#c9932f', stroke: 'none' }); }
  }
  s += `<g clip-path="url(#${id})">${sandSvg}</g>`;
  s += path(outline, { sw: 6 }) + path(`M${-gw + 26},${top + 70} C${-gw + 26},${mid - 100} ${-neck - 10},${mid - 60} ${-neck - 4},${mid - 30}`, { sw: 6, stroke: 'rgba(255,255,255,0.6)' });
  // wooden caps + posts
  s += rect(-w / 2, top, w, 44, { fill: wood, r: 10 }) + rect(-w / 2, -44, w, 44, { fill: wood, r: 10 });
  for (const x of [-w / 2 + 22, w / 2 - 22]) s += rect(x - 10, top + 40, 20, h - 84, { fill: C.wood, sw: 5, r: 6 });
  return s;
}

// Tear-off desk calendar. Origin = base centre. label on the page, torn: 0..1 progress of the top page flying off.
export function tearCalendar({ label = '6', sub = 'MONTHS', w = 280, h = 300, torn = 0, header = C.red } = {}) {
  let s = rect(-w / 2 + 10, -h + 10, w, h, { fill: C.grey2, r: 8 });
  s += rect(-w / 2, -h, w, h, { fill: '#fffdf6', r: 8 }) + rect(-w / 2, -h, w, 70, { fill: header, r: 8 });
  for (const x of [-w / 4, w / 4]) s += circle(x, -h + 18, 10, { fill: INK, stroke: 'none' });
  s += text(label, 0, -h + 210, { size: 150, font: 'marker' }) + text(sub, 0, -34, { size: 42, font: 'print' });
  if (torn > 0) s += at({ x: torn * 300, y: -h + 60 - torn * 200, r: torn * 70, op: 1 - torn }, rect(-w / 2, 0, w, h - 70, { fill: '#fffdf6', r: 6 }));
  return s;
}

// Gravestone. Origin = base centre.
export function gravestone({ label = 'R.I.P.', sub = '', w = 220, h = 260, stone = '#b9b6b0' } = {}) {
  let s = ellipse(0, 0, w * 0.75, 22, { fill: C.green, sw: 5 });
  s += path(`M${-w / 2},0 L${-w / 2},${-h + w / 2} A${w / 2},${w / 2} 0 0 1 ${w / 2},${-h + w / 2} L${w / 2},0 Z`, { fill: stone });
  s += path(`M${-w / 2 + 18},-12 L${-w / 2 + 18},${-h + w / 2} A${w / 2 - 18},${w / 2 - 18} 0 0 1 ${w / 2 - 18},${-h + w / 2}`, { sw: 4, op: 0.3 });
  s += text(label, 0, -h + 100, { size: 50, font: 'print' });
  if (sub) s += text(sub, 0, -h + 158, { size: 40, font: 'print' });
  for (const x of [-w / 2 - 6, w / 2 + 2]) s += path(`M${x},0 l6,-26 l6,26`, { sw: 4, stroke: C.greenDark });
  return s;
}

// Heart-monitor style line that goes flat. Origin = left end; spans w. p 0..1 drawn, flat: x share after which it is flat.
export function flatline(w = 300, { p = 1, flatAt = 0.55, color = C.green } = {}) {
  const pts = [[0, 0], [w * 0.12, 0], [w * 0.17, -40], [w * 0.22, 36], [w * 0.27, -70], [w * 0.32, 20], [w * 0.38, 0], [w * flatAt, 0], [w, 0]];
  const L = Math.round(w * 2.2);
  return `<path d="M${pts.map(q => q.join(',')).join(' L')}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - clamp(p))}"/>`;
}

// Stack of poker chips. Origin = base centre. n chips, colours cycle.
export function pokerChips(n = 6, { r = 46, colors = [C.red, C.blueDark, C.green, '#fbf8f0'], seed = 0 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const y = -i * 14, dx = (rnd(seed + i) - 0.5) * 6, col = colors[(i + seed) % colors.length];
    s += path(`M${dx - r},${y - 7} L${dx - r},${y} A${r},${r * 0.32} 0 0 0 ${dx + r},${y} L${dx + r},${y - 7}`, { fill: col, sw: 4 });
    for (const k of [-0.6, 0, 0.6]) s += rect(dx + k * r - 5, y - 4, 10, 6, { fill: '#fff', stroke: 'none', op: 0.8 });
    s += ellipse(dx, y - 7, r, r * 0.32, { fill: col, sw: 4 });
  }
  return s;
}

// Poker table seen from the front at a low angle. Origin = centre of the front edge of the felt.
export function pokerTable({ w = 1000, d = 300, felt = '#2f7a4a', rail = '#5a311d' } = {}) {
  let s = path(`M${-w / 2},0 Q${-w / 2 - 40},${-d / 2} ${-w / 2 + 90},${-d} L${w / 2 - 90},${-d} Q${w / 2 + 40},${-d / 2} ${w / 2},0 Z`, { fill: rail });
  s += path(`M${-w / 2 + 44},-18 Q${-w / 2 + 6},${-d / 2} ${-w / 2 + 120},${-d + 26} L${w / 2 - 120},${-d + 26} Q${w / 2 - 6},${-d / 2} ${w / 2 - 44},-18 Z`, { fill: felt, sw: 5 });
  s += path(`M${-w / 2 + 160},${-d / 2 + 10} Q0,${-d / 2 + 40} ${w / 2 - 160},${-d / 2 + 10}`, { sw: 4, stroke: 'rgba(255,255,255,0.25)', dash: '14 14' });
  s += rect(-w / 2 - 6, 0, w + 12, 60, { fill: rail, r: 18 }) + rect(-w / 2 + 40, 60, w - 80, 400, { fill: '#3a2416' });
  return s;
}

// Silicon chip (processor package). Origin = centre. glow 0..1 adds a halo. label drawn on the die.
export function siliconChip({ w = 200, label = '', glow = 0, body = '#2a2932', die = '#76b82a', pins = '#d9b25a' } = {}) {
  let s = '';
  if (glow > 0) s += `<circle cx="0" cy="0" r="${w * 1.1}" fill="#c8f58a" opacity="${0.55 * glow}" filter="url(#glow)"/>`;
  const n = 6, step = w / (n + 1);
  for (let i = 1; i <= n; i++) {
    const k = -w / 2 + i * step;
    s += rect(k - 7, -w / 2 - 26, 14, 30, { fill: pins, sw: 4 }) + rect(k - 7, w / 2 - 4, 14, 30, { fill: pins, sw: 4 });
    s += rect(-w / 2 - 26, k - 7, 30, 14, { fill: pins, sw: 4 }) + rect(w / 2 - 4, k - 7, 30, 14, { fill: pins, sw: 4 });
  }
  s += rect(-w / 2, -w / 2, w, w, { fill: body, r: 12 });
  s += rect(-w * 0.3, -w * 0.3, w * 0.6, w * 0.6, { fill: glow > 0.3 ? '#b6f06a' : die, r: 6, sw: 5 });
  for (let i = 0; i < 3; i++) s += line(-w * 0.2, -w * 0.15 + i * w * 0.15, w * 0.2, -w * 0.15 + i * w * 0.15, { sw: 3, op: 0.45 });
  s += circle(-w / 2 + 20, -w / 2 + 20, 6, { fill: '#fbf8f0', stroke: 'none' });
  if (label) s += text(label, 0, w / 2 + 90, { size: 50, font: 'marker', fill: '#fff', outline: INK, ow: 10 });
  return s;
}
