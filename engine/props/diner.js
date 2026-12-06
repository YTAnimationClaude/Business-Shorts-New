// American diner set pieces: night window, neon sign, booth, table, pendant lamp, condiments, breakfast
// plate, napkin with a progressive doodle, checkered floor. One function per prop; origin stated per prop.
import { C, INK, W, H, path, rect, circle, ellipse, line, poly, text, textBlock, flat, at, clipRect, clamp, lerp, rnd, ramp, ease } from '../core.js';
import { mix } from './tech.js';

// Night street seen through a window (no frame). Origin = centre; fills w x h. t (seconds) moves the car.
export function nightStreet(w = 900, h = 600, { t = 0, sky = '#28305a', far = '#353d6b', near = '#1d2342' } = {}) {
  const x0 = -w / 2, y0 = -h / 2;
  let s = rect(x0, y0, w, h, { fill: sky, stroke: 'none' });
  s += rect(x0, y0 + h * 0.45, w, h * 0.55, { fill: '#2f3866', stroke: 'none' });
  for (let i = 0; i < 26; i++) { const sx = x0 + rnd(i * 3.1) * w, sy = y0 + rnd(i * 7.7) * h * 0.4; s += circle(sx, sy, 2 + rnd(i) * 2.5, { fill: '#fdf3c8', stroke: 'none', op: 0.5 + 0.5 * Math.abs(Math.sin(t * 2 + i)) }); }
  // moon
  s += circle(x0 + w * 0.82, y0 + h * 0.16, 38, { fill: '#f7ecc4', sw: 5 }) + circle(x0 + w * 0.82 + 10, y0 + h * 0.16 - 8, 8, { fill: '#e4d7a6', stroke: 'none' });
  // far skyline
  let d = `M${x0},${y0 + h}`;
  const fb = [[0, 0.5], [0.08, 0.36], [0.17, 0.44], [0.24, 0.3], [0.32, 0.4], [0.42, 0.26], [0.52, 0.42], [0.6, 0.34], [0.7, 0.46], [0.78, 0.32], [0.88, 0.42], [1, 0.38]];
  fb.forEach(([fx, fy], i) => { const nx = fb[i + 1] ? fb[i + 1][0] : 1; d += ` L${x0 + fx * w},${y0 + fy * h} L${x0 + nx * w},${y0 + fy * h}`; });
  s += path(d + ` L${x0 + w},${y0 + h} Z`, { fill: far, stroke: 'none' });
  // near buildings with lit windows
  const nb = [[0, 0.52, 0.2], [0.22, 0.6, 0.18], [0.62, 0.5, 0.2], [0.84, 0.58, 0.16]];
  nb.forEach(([fx, fy, fw], bi) => {
    const bx = x0 + fx * w, by = y0 + fy * h, bw = fw * w;
    s += rect(bx, by, bw, h, { fill: near, stroke: 'none' });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const on = rnd(bi * 17 + r * 5 + c) > 0.42;
      s += rect(bx + 14 + c * (bw - 20) / 3, by + 18 + r * 44, (bw - 20) / 3 - 14, 26, { fill: on ? '#f3cf6a' : '#2a3156', stroke: 'none', op: on ? 0.9 : 1 });
    }
  });
  // palm tree silhouette
  const px = x0 + w * 0.5, py = y0 + h * 0.86;
  s += path(`M${px},${py} C${px + 6},${py - 120} ${px - 4},${py - 200} ${px + 14},${py - 260}`, { stroke: near, sw: 16 });
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55; const ex = px + 14 + Math.cos(a) * 110, ey = py - 260 + Math.sin(a) * 60 + 40; s += path(`M${px + 14},${py - 260} Q${(px + 14 + ex) / 2},${py - 300} ${ex},${ey}`, { stroke: near, sw: 14 }); }
  // street lamp
  const lx = x0 + w * 0.13;
  s += line(lx, y0 + h, lx, y0 + h * 0.5, { stroke: '#151a33', sw: 10 }) + path(`M${lx},${y0 + h * 0.5} q30,-14 54,4`, { stroke: '#151a33', sw: 10 });
  s += circle(lx + 54, y0 + h * 0.5 + 12, 44, { fill: '#ffe9a0', stroke: 'none', op: 0.22 }) + circle(lx + 54, y0 + h * 0.5 + 10, 11, { fill: '#ffe9a0', stroke: 'none' });
  // road + passing car
  s += rect(x0, y0 + h * 0.86, w, h * 0.14, { fill: '#1a1f38', stroke: 'none' });
  for (let i = 0; i < 6; i++) s += rect(x0 + ((i * 180 - t * 90) % (w + 180) + w + 180) % (w + 180) - 90, y0 + h * 0.93, 70, 7, { fill: '#e8d37a', stroke: 'none', op: 0.6 });
  const cx = x0 + ((t * 140 + w * 0.15) % (w + 400)) - 200, cy = y0 + h * 0.9;
  s += path(`M${cx - 80},${cy} L${cx - 76},${cy - 26} L${cx - 40},${cy - 30} L${cx - 22},${cy - 56} L${cx + 40},${cy - 56} L${cx + 62},${cy - 30} L${cx + 84},${cy - 24} L${cx + 84},${cy} Z`, { fill: '#b8423b', stroke: '#11142a', sw: 4 });
  s += circle(cx - 46, cy + 2, 14, { fill: '#11142a', stroke: 'none' }) + circle(cx + 50, cy + 2, 14, { fill: '#11142a', stroke: 'none' });
  s += flat(`M${cx + 84},${cy - 20} L${cx + 220},${cy - 44} L${cx + 220},${cy + 10} Z`, '#fff1b0', 0.25);
  return s;
}

// Diner window: chrome frame, night street, half-raised blinds, reflections. Origin = centre.
export function dinerWindow(w = 920, h = 640, { t = 0, blinds = 0.16, view = null, frame = '#c7c9cf' } = {}) {
  const x0 = -w / 2, y0 = -h / 2;
  const [cdef, cid] = clipRect(x0, y0, w, h, 6);
  let s = rect(x0 - 26, y0 - 26, w + 52, h + 52, { fill: frame, r: 12 });
  s += cdef + at({ clip: cid }, view ?? nightStreet(w, h, { t }));
  // reflections
  s += at({ clip: cid }, flat(`M${x0 + 60},${y0 + h} L${x0 + 230},${y0} L${x0 + 290},${y0} L${x0 + 120},${y0 + h} Z`, '#ffffff', 0.06) + flat(`M${x0 + 330},${y0 + h} L${x0 + 500},${y0} L${x0 + 530},${y0} L${x0 + 360},${y0 + h} Z`, '#ffffff', 0.05));
  // blinds stacked at the top
  const bh = h * blinds;
  for (let i = 0; i < 6; i++) s += rect(x0 - 6, y0 + i * bh / 6, w + 12, bh / 6 + 2, { fill: i % 2 ? '#efe7d4' : '#e4dbc5', sw: 4 });
  s += line(x0 + w * 0.2, y0 + bh, x0 + w * 0.2, y0 + bh + 70, { sw: 3 }) + circle(x0 + w * 0.2, y0 + bh + 76, 7, { fill: '#efe7d4', sw: 3 });
  // mullion + frame lines
  s += rect(x0, y0, w, h, { r: 6, sw: 7 }) + rect(-10, y0 + bh, 20, h - bh, { fill: frame, sw: 6 });
  return s;
}

// Neon sign on a dark backing board, hung on two chains. Origin = centre of the board.
// on: 0..1 (0 = dull tubes, 1 = lit with glow). Plain hand lettering, never a real logo.
export function neonSign(str, { w = 420, h = 130, on = 1, color = '#ff5d73', size = 96, font = 'Caveat Brush', chain = 140, sub = '' } = {}) {
  let s = '';
  s += line(-w * 0.32, -h / 2, -w * 0.32, -h / 2 - chain, { sw: 4, dash: '10 6' }) + line(w * 0.32, -h / 2, w * 0.32, -h / 2 - chain, { sw: 4, dash: '10 6' });
  s += rect(-w / 2, -h / 2, w, h, { fill: '#241d2e', r: 22 }) + rect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20, { stroke: '#4b3f5a', sw: 4, r: 16 });
  const ty = size * 0.33 - (sub ? 12 : 0);
  const t = (fill, stroke, sw, extra = '') => `<text x="0" y="${ty}" font-family="${font}" font-size="${size}" text-anchor="middle" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" ${extra}>${str.replace(/&/g, '&amp;')}</text>`;
  if (on > 0) {
    s += `<g opacity="${(on * 0.85).toFixed(2)}" filter="url(#glow)">${t(color, color, 22)}</g>`;
    s += `<g opacity="${(on * 0.6).toFixed(2)}" filter="url(#soft)">${t(color, color, 10)}</g>`;
  }
  s += t('none', mix('#6d5560', color, on * 0.9), 9);
  if (on > 0) s += t('none', mix(color, '#fff6f8', 0.75), 3.2, `opacity="${on.toFixed(2)}"`);
  if (sub) s += text(sub, 0, h / 2 - 20, { size: 30, fill: on > 0.5 ? '#ffe28a' : '#6d6470', ls: 4 });
  return s;
}

// Pendant lamp: cord from far above down to a dome shade. Origin = bottom centre of the shade.
export function pendantLamp({ glow = 1, color = '#c8423a', w = 150, cord = 600 } = {}) {
  let s = '';
  if (glow > 0) s += flat(`M${-w * 0.42},0 L${w * 0.42},0 L${w * 2.2},${700} L${-w * 2.2},${700} Z`, '#ffe9b0', 0.1 * glow);
  s += line(0, -w * 0.5, 0, -w * 0.5 - cord, { sw: 6 });
  s += path(`M${-w / 2},0 C${-w / 2},${-w * 0.55} ${w / 2},${-w * 0.55} ${w / 2},0 Z`, { fill: color });
  s += rect(-14, -w * 0.5 - 14, 28, 18, { fill: C.grey2, sw: 5, r: 4 });
  s += path(`M${-w * 0.3},${-w * 0.12} C${-w * 0.28},${-w * 0.3} ${-w * 0.1},${-w * 0.38} ${w * 0.02},${-w * 0.38}`, { stroke: 'rgba(255,255,255,0.35)', sw: 6 });
  s += ellipse(0, 4, w * 0.22, 12, { fill: '#fff3c4', sw: 5 });
  return s;
}

// Red vinyl booth backrest with tufted channels and a chrome cap. Origin = bottom centre (seat level).
export function boothBack(w = 1000, h = 380, { color = '#c8423a', channels = 9 } = {}) {
  const x0 = -w / 2, dark = mix(color, '#000000', 0.25);
  let s = rect(x0, -h, w, h + 40, { fill: color, r: 40 });
  for (let i = 1; i < channels; i++) { const x = x0 + (w * i) / channels; s += line(x, -h + 40, x, -10, { stroke: dark, sw: 6 }); }
  for (let i = 0; i < channels; i++) { const x = x0 + (w * (i + 0.5)) / channels; s += path(`M${x - w / channels * 0.28},${-h + 70} Q${x},${-h + 56} ${x + w / channels * 0.28},${-h + 70}`, { stroke: 'rgba(255,255,255,0.28)', sw: 6 }); }
  s += rect(x0 - 10, -h - 16, w + 20, 34, { fill: '#d5d7dc', r: 16 }) + line(x0 + 20, -h - 6, -x0 - 20, -h - 6, { stroke: '#ffffff', sw: 4, op: 0.6 });
  return s;
}

// Booth seat front (the part under the table). Origin = top-left corner.
export function boothSeatFront(w = 1100, h = 260, { color = '#9e3730' } = {}) {
  let s = rect(0, 0, w, h, { fill: color, stroke: 'none' }) + line(0, 0, w, 0) + rect(0, 0, w, 26, { fill: mix(color, '#ffffff', 0.15) });
  for (let x = 90; x < w; x += 110) s += line(x, 34, x, h - 10, { stroke: mix(color, '#000000', 0.25), sw: 5 });
  return s;
}

// Diner table top in perspective, chrome edge, single pedestal. Origin = centre of the front edge (top surface).
export function dinerTable(w = 940, depth = 150, { top = '#e9dfc8', inset = 50, leg = 380, speckle = true } = {}) {
  const x0 = -w / 2;
  let s = '';
  // pedestal
  s += rect(-26, 20, 52, leg, { fill: '#c7c9cf', sw: 6 }) + line(-8, 30, -8, leg + 10, { stroke: '#ffffff', sw: 5, op: 0.6 });
  s += path(`M-150,${leg + 20} L150,${leg + 20} L110,${leg - 10} L-110,${leg - 10} Z`, { fill: '#b7b9c0', sw: 6 });
  // top
  s += path(`M${x0 + inset},${-depth} L${-x0 - inset},${-depth} L${-x0},0 L${x0},0 Z`, { fill: top });
  if (speckle) for (let i = 0; i < 70; i++) { const u = rnd(i * 1.7), v = rnd(i * 4.3); const yy = -depth * v, xx = lerp(x0 + inset * v, -x0 - inset * v, u); s += circle(xx, yy, 2.4, { fill: i % 3 ? '#c9bfa8' : '#d98a7a', stroke: 'none', op: 0.8 }); }
  s += rect(x0 - 6, 0, w + 12, 30, { fill: '#c7c9cf', r: 6 }) + line(x0 + 14, 9, -x0 - 14, 9, { stroke: '#ffffff', sw: 4, op: 0.7 });
  return s;
}

// Condiment squeeze bottle. Origin = bottom centre.
export function sauceBottle({ color = C.red, h = 150, label = '' } = {}) {
  let s = ellipse(0, 2, 40, 8, { fill: C.shadow, stroke: 'none' });
  s += path(`M-30,0 L-32,${-h * 0.72} C-32,${-h * 0.86} -12,${-h * 0.88} -10,${-h * 0.9} L10,${-h * 0.9} C12,${-h * 0.88} 32,${-h * 0.86} 32,${-h * 0.72} L30,0 Z`, { fill: color });
  s += path(`M-12,${-h * 0.9} L-6,${-h} L6,${-h} L12,${-h * 0.9} Z`, { fill: '#fbf8f0', sw: 5 });
  s += line(-18, -h * 0.66, -18, -h * 0.2, { stroke: 'rgba(255,255,255,0.4)', sw: 6 });
  if (label) s += rect(-24, -h * 0.5, 48, 30, { fill: '#fbf8f0', sw: 4, r: 4 }) + text(label, 0, -h * 0.5 + 22, { size: 20 });
  return s;
}

// Salt or pepper shaker. Origin = bottom centre.
export function shaker({ pepper = false } = {}) {
  return ellipse(0, 2, 26, 6, { fill: C.shadow, stroke: 'none' }) + path('M-20,0 L-22,-56 L22,-56 L20,0 Z', { fill: pepper ? '#6f6a66' : '#f2eee6', sw: 5 }) +
    path('M-22,-56 C-22,-76 22,-76 22,-56 Z', { fill: '#c7c9cf', sw: 5 }) + circle(-6, -66, 2.4, { fill: INK, stroke: 'none' }) + circle(6, -66, 2.4, { fill: INK, stroke: 'none' });
}

// Chrome napkin dispenser. Origin = bottom centre.
export function napkinDispenser() {
  return ellipse(0, 2, 60, 8, { fill: C.shadow, stroke: 'none' }) + rect(-52, -80, 104, 80, { fill: '#c7c9cf', r: 8, sw: 6 }) + rect(-36, -62, 72, 50, { fill: '#fbf8f0', sw: 4, r: 4 }) +
    line(-44, -72, 44, -72, { stroke: '#ffffff', sw: 4, op: 0.7 });
}

// Plate of half-eaten diner breakfast (pancakes, egg, bacon) seen from slightly above. Origin = centre.
export function breakfastPlate({ w = 230, eaten = 0.5, fork = true } = {}) {
  const h = w * 0.36;
  let s = ellipse(0, h * 0.18, w * 0.52, h * 0.55, { fill: C.shadow, stroke: 'none' });
  s += ellipse(0, 0, w / 2, h / 2, { fill: '#fbf8f0' }) + ellipse(0, -2, w * 0.36, h * 0.33, { stroke: '#dcd5c4', sw: 4 });
  // pancakes: stack with a bite missing
  const px = -w * 0.14;
  for (let i = 0; i < 3; i++) s += ellipse(px, -i * 10, w * 0.2, h * 0.2, { fill: i === 2 ? '#e7a85a' : '#d48f45', sw: 5 });
  s += path(`M${px + w * 0.1},${-28} q12,6 6,18 q12,4 4,16`, { fill: '#fbf8f0', stroke: 'none' });
  s += path(`M${px - 18},${-30} q18,-8 30,4 q-8,10 -30,-4 Z`, { fill: '#f5d36a', sw: 4 });       // butter
  s += path(`M${px - 30},${-24} q10,22 26,18`, { stroke: '#8a4a1c', sw: 6, op: 0.8 });        // syrup drip
  // egg (half gone) + bacon strip
  s += path(`M${w * 0.1},${-h * 0.05} q20,-24 46,-8 q14,${16 * (1 - eaten)} -6,24 q-30,4 -40,-16 Z`, { fill: '#fffdf6', sw: 5 }) + circle(w * 0.18, -h * 0.04, 11, { fill: C.yellow, sw: 4 });
  s += path(`M${w * 0.02},${h * 0.2} q20,-14 40,0 t40,0`, { stroke: '#b5452f', sw: 13 }) + path(`M${w * 0.02},${h * 0.2} q20,-14 40,0 t40,0`, { stroke: '#e78d6d', sw: 4 });
  if (fork) s += at({ x: w * 0.38, y: h * 0.3, r: -18 }, rect(-5, -8, 10, 60, { fill: '#c7c9cf', sw: 4, r: 4 }) + path('M-10,-8 L-10,-34 M0,-8 L0,-36 M10,-8 L10,-34', { sw: 4 }));
  return s;
}

// Paper napkin with a progressive doodle of a chip, an arrow and a little curved-grid ball.
// p: 0..1 drawing progress. Drawn flat; squash it with at({sy}) to lay it on a table. Origin = centre.
export function napkinSketch({ w = 300, h = 220, p = 1, ink = '#2a3a8a' } = {}) {
  let s = path(`M${-w / 2},${-h / 2 + 6} L${w / 2 - 8},${-h / 2} L${w / 2},${h / 2 - 4} L${-w / 2 + 6},${h / 2} Z`, { fill: '#fbf8f0', sw: 5 });
  s += path(`M${-w / 2 + 14},${-h / 2 + 18} L${w / 2 - 20},${-h / 2 + 14}`, { stroke: '#e5ded0', sw: 3 }) + path(`M${-w / 2 + 14},${h / 2 - 16} L${w / 2 - 14},${h / 2 - 18}`, { stroke: '#e5ded0', sw: 3 });
  // strokes, each revealed in turn
  const cs = h * 0.42, cx = -w * 0.2, cy = 0;
  const strokes = [
    `M${cx - cs / 2},${cy - cs / 2} L${cx + cs / 2},${cy - cs / 2} L${cx + cs / 2},${cy + cs / 2} L${cx - cs / 2},${cy + cs / 2} Z`,
    ...[-1, 0, 1].map(k => `M${cx + k * cs * 0.28},${cy - cs / 2} l0,-16 M${cx + k * cs * 0.28},${cy + cs / 2} l0,16 M${cx - cs / 2},${cy + k * cs * 0.28} l-16,0 M${cx + cs / 2},${cy + k * cs * 0.28} l16,0`),
    `M${cx + cs * 0.7},${cy} L${w * 0.08},${cy} M${w * 0.08 - 14},${cy - 10} L${w * 0.08},${cy} L${w * 0.08 - 14},${cy + 10}`,
    `M${w * 0.26},${cy - 42} A42,42 0 1 1 ${w * 0.259},${cy - 42}`,
    `M${w * 0.26 - 42},${cy} Q${w * 0.26},${cy + 22} ${w * 0.26 + 42},${cy} M${w * 0.26},${cy - 42} Q${w * 0.26 - 22},${cy} ${w * 0.26},${cy + 42} M${w * 0.26 - 30},${cy - 28} Q${w * 0.26},${cy - 12} ${w * 0.26 + 30},${cy - 28}`,
  ];
  const n = strokes.length, len = 900;
  strokes.forEach((d, i) => {
    const k = clamp(p * n - i); if (k <= 0) return;
    s += `<path d="${d}" fill="none" stroke="${ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" pathLength="${len}" stroke-dasharray="${len}" stroke-dashoffset="${(len * (1 - k)).toFixed(1)}"/>`;
  });
  if (p > 0.92) s += text('$$$', w * 0.3, h / 2 - 22, { size: 34, font: 'hand', weight: 700, fill: ink, op: (p - 0.92) / 0.08 });
  return s;
}

// Black-and-white checkered floor from y0 to the bottom of the frame, in perspective (vanishing point above).
export function checkerFloor(y0 = 1450, { tile = 110, a = '#efe8da', b = '#2e2c36', horizon = 600 } = {}) {
  let s = rect(-200, y0, W + 400, H - y0 + 300, { fill: a, stroke: 'none' });
  const f = horizon, hy = y0 - f, wx = tile / f, dz = wx * 0.9;
  const P = (X, Z) => [W / 2 + (X * f) / Z, hy + f / Z];
  for (let r = 0; ; r++) {
    const za = 1 - r * dz, zb = 1 - (r + 1) * dz; if (zb <= 0.05) break;
    if (P(0, za)[1] > H + 40) break;
    for (let c = -12; c <= 12; c++) if ((c + r) % 2 === 0) {
      const xa = (c - 0.5) * wx, xb = (c + 0.5) * wx;
      s += poly([P(xa, za), P(xb, za), P(xb, zb), P(xa, zb)], { fill: b, stroke: 'none' });
    }
  }
  s += line(-200, y0, W + 200, y0);
  return s;
}
