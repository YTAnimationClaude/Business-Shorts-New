// Office set pieces: executive suites and scrappy startup offices.
// Every prop returns an SVG string around the local origin named in its comment; place with at({x, y, s}, prop()).
import { C, INK, W, path, rect, circle, ellipse, line, poly, text, textBlock, flat, at, clipRect, lerp, rnd, clamp } from '../core.js';

const pt = p => p.map(v => Math.round(v * 10) / 10).join(',');

// ---------------------------------------------------------------------------------------------------------
// City skyline. Origin = bottom-left; it spans w to the right and rises up to about h.
// Two layers of buildings (far + near) with window grids, a few windows lit, and an optional lattice tower
// (a generic red-and-white broadcast tower that reads as "Tokyo").
export function skyline(w = 900, h = 420, { seed = 3, far = '#a8a9bf', near = '#7b7f9c', lit = '#ffe6a0', unlit = 'rgba(28,27,34,0.25)', tower = 0.62, towerH = 1, litShare = 0.35 } = {}) {
  let s = '';
  const layer = (col, hMin, hMax, wMin, wMax, sd, win) => {
    let x = -20, i = 0, out = '';
    while (x < w + 20) {
      const bw = lerp(wMin, wMax, rnd(sd + i * 3.1)), bh = lerp(hMin, hMax, rnd(sd + i * 7.7));
      const top = -bh;
      // some buildings get a stepped crown or an antenna
      const kind = Math.floor(rnd(sd + i * 1.3) * 4);
      out += rect(x, top, bw, bh + 6, { fill: col, sw: 5 });
      if (kind === 1) out += rect(x + bw * 0.2, top - bh * 0.08, bw * 0.6, bh * 0.08 + 2, { fill: col, sw: 5 });
      if (kind === 2) out += line(x + bw / 2, top, x + bw / 2, top - 40, { sw: 4 }) + circle(x + bw / 2, top - 42, 4, { fill: C.red, sw: 3 });
      if (win) {
        const cols = Math.max(2, Math.floor((bw - 16) / 20)), rows = Math.floor((bh - 30) / 30);
        const cw = (bw - 16) / cols;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const on = rnd(sd + i * 13 + r * 5.3 + c * 1.7) < litShare;
          out += rect(x + 8 + c * cw + 3, top + 18 + r * 30, cw - 7, 14, { fill: on ? lit : unlit, stroke: 'none' });
        }
      }
      x += bw - 2; i++;
    }
    return out;
  };
  s += layer(far, h * 0.35, h * 0.75, 50, 110, seed, false);
  // lattice tower in the far layer
  if (tower !== false) {
    const tx = w * tower, th = h * 1.02 * towerH, red = '#d9483b', wh = '#f4ecd8';
    const legs = `M${tx - 46},0 Q${tx - 16},${-th * 0.45} ${tx - 5},${-th} L${tx + 5},${-th} Q${tx + 16},${-th * 0.45} ${tx + 46},0 Z`;
    s += path(legs, { fill: red, sw: 5 });
    for (const k of [0.18, 0.36, 0.52, 0.66, 0.78]) { const y = -th * k, half = lerp(46, 5, Math.pow(k, 0.6)) ; s += line(tx - half, y, tx + half, y, { sw: 3 }); }
    s += path(`M${tx - 40},${-th * 0.05} L${tx + 30},${-th * 0.3} M${tx + 40},${-th * 0.05} L${tx - 30},${-th * 0.3}`, { sw: 3 });
    s += rect(tx - 26, -th * 0.5, 52, 18, { fill: wh, sw: 4 }) + rect(tx - 16, -th * 0.74, 32, 12, { fill: wh, sw: 4 });
    s += line(tx, -th, tx, -th - 44, { sw: 4 });
  }
  s += layer(near, h * 0.18, h * 0.5, 70, 150, seed + 40, true);
  return s;
}

// Wide office window with mullions, a deep frame and a sill. Origin = centre. `view` is drawn inside
// (in window-local coordinates, origin at the window centre) and clipped to the glass.
export function bigWindow(w = 700, h = 560, { sky = '#bfe3f2', view = '', cols = 3, frame = C.grey1, glare = true, transom = true } = {}) {
  const [defs, id] = clipRect(-w / 2, -h / 2, w, h, 4);
  let s = defs + rect(-w / 2 - 22, -h / 2 - 22, w + 44, h + 44, { fill: frame, r: 6 });
  s += at({ clip: id }, rect(-w / 2, -h / 2, w, h, { fill: sky, stroke: 'none' }) + view +
    (glare ? flat(`M${-w / 2 + 40},${h / 2} L${-w / 2 + 210},${-h / 2} L${-w / 2 + 290},${-h / 2} L${-w / 2 + 120},${h / 2} Z`, '#fff', 0.13) +
      flat(`M${-w / 2 + 170},${h / 2} L${-w / 2 + 340},${-h / 2} L${-w / 2 + 370},${-h / 2} L${-w / 2 + 200},${h / 2} Z`, '#fff', 0.12) : ''));
  s += rect(-w / 2, -h / 2, w, h, { r: 4 });
  for (let i = 1; i < cols; i++) { const x = -w / 2 + (w * i) / cols; s += rect(x - 7, -h / 2, 14, h, { fill: frame, sw: 5 }); }
  if (transom) s += rect(-w / 2, -h / 2 + h * 0.18 - 6, w, 12, { fill: frame, sw: 5 });
  s += rect(-w / 2 - 40, h / 2 + 10, w + 80, 26, { fill: frame, r: 5 }) + rect(-w / 2 - 30, h / 2 + 36, w + 60, 12, { fill: 'rgba(0,0,0,0.18)', stroke: 'none' });
  return s;
}

// Heavy curtain drape hanging from y=0 down to h. Origin = top centre. side -1 = left curtain, 1 = right.
export function curtain(h = 700, w = 120, { color = '#7d2e3a', side = -1 } = {}) {
  const x0 = -w / 2, x1 = w / 2;
  const d = `M${x0},0 L${x1},0 C${x1 + 8},${h * 0.4} ${x1 - side * 24},${h * 0.7} ${x1 - side * 6},${h} L${x0 + side * 6},${h} C${x0 - 10},${h * 0.7} ${x0 + 4},${h * 0.4} ${x0},0 Z`;
  let s = path(d, { fill: color });
  for (const k of [-0.2, 0.15]) s += path(`M${k * w},6 C${k * w + 6},${h * 0.4} ${k * w - 6},${h * 0.7} ${k * w + side * 4},${h - 4}`, { sw: 4, op: 0.4 });
  s += rect(-w / 2 - 14, -16, w + 28, 22, { fill: C.brownDark, r: 8 });
  return s;
}

// Polished executive desk seen from the front. Origin = centre of the top's front edge. Draw OVER a seated character.
export function execDesk(w = 900, h = 360, { top = '#6e3f26', front = '#5a311d', inlay = '#2f4a3a', depth = 60 } = {}) {
  let s = path(`M${-w / 2 + 20},${-depth} L${w / 2 - 20},${-depth} L${w / 2 + 24},0 L${-w / 2 - 24},0 Z`, { fill: top });
  s += path(`M${-w / 2 + 120},${-depth + 10} L${w / 2 - 120},${-depth + 10} L${w / 2 - 98},-10 L${-w / 2 + 98},-10 Z`, { fill: inlay, sw: 4 });
  s += rect(-w / 2 - 30, 0, w + 60, 30, { fill: top, r: 6 });
  s += rect(-w / 2 - 10, 30, w + 20, h, { fill: front });
  // three raised panels
  const pw = (w - 60) / 3;
  for (let i = 0; i < 3; i++) {
    const x = -w / 2 + 20 + i * (pw + 10);
    s += rect(x, 56, pw, h - 60, { fill: 'rgba(255,255,255,0.06)', sw: 5, r: 4 });
    s += rect(x + 18, 74, pw - 36, h - 96, { fill: 'rgba(0,0,0,0.10)', sw: 4, r: 3 });
  }
  s += flat(`M${-w / 2 - 10},30 H${w / 2 + 10} V44 H${-w / 2 - 10} Z`, 'rgba(0,0,0,0.25)');
  return s;
}

// Wedge nameplate for a desk. Origin = bottom centre.
export function nameplate(str = 'NAME', { w = 300, size = 42, sub = '', face = '#d9b25a', base = '#3a2416' } = {}) {
  let s = path(`M${-w / 2 - 10},0 L${w / 2 + 10},0 L${w / 2},-16 L${-w / 2},-16 Z`, { fill: base, sw: 5 });
  const h = sub ? 86 : 70;
  s += rect(-w / 2, -16 - h, w, h, { fill: face, r: 4, sw: 5 }) + rect(-w / 2 + 8, -16 - h + 8, w - 16, h - 16, { stroke: 'rgba(28,27,34,0.45)', sw: 3, r: 2 });
  s += text(str, 0, -16 - h + (sub ? 46 : 50), { size, font: 'print', ls: 2 });
  if (sub) s += text(sub, 0, -26, { size: size * 0.55, font: 'print' });
  return s;
}

// Green-shaded banker's lamp. Origin = base centre. on: 0..1 light.
export function deskLamp({ on = 1, shade = '#2f6b47' } = {}) {
  let s = '';
  if (on > 0) s += flat('M-104,-140 L104,-140 L170,40 L-170,40 Z', '#ffe7a0', 0.16 * on);
  s += ellipse(0, -6, 62, 14, { fill: '#c8a24a', sw: 5 }) + rect(-8, -150, 16, 146, { fill: '#c8a24a', sw: 5 });
  s += path('M-110,-150 Q-100,-206 0,-210 Q100,-206 110,-150 Z', { fill: shade });
  s += path('M-96,-160 Q0,-150 96,-160', { sw: 3, stroke: 'rgba(255,255,255,0.35)' });
  if (on > 0) s += flat('M-104,-148 L104,-148 L80,-136 L-80,-136 Z', '#fff6c8', on);
  s += line(40, -150, 46, -100, { sw: 3 }) + circle(46, -96, 5, { fill: '#c8a24a', sw: 3 });
  return s;
}

// Office desk phone with a curly cord. Origin = base centre.
export function deskPhone({ color = '#3a3942', lifted = 0 } = {}) {
  let s = path('M-90,0 L90,0 L70,-70 L-70,-70 Z', { fill: color });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s += rect(-30 + c * 22 - 7, -58 + r * 16, 14, 10, { fill: '#e3ded2', sw: 3, r: 2 });
  s += path('M60,-40 c14,10 -2,20 12,30 c14,10 -2,20 12,30', { sw: 4 });
  const hy = -78 - lifted * 60;
  s += path(`M-96,${hy} Q-100,${hy - 30} -70,${hy - 30} L70,${hy - 30} Q100,${hy - 30} 96,${hy} L60,${hy} L54,${hy - 14} L-54,${hy - 14} L-60,${hy} Z`, { fill: color });
  return s;
}

// High-backed leather executive chair, drawn BEHIND a seated character. Origin = the sitter's origin (floor between the feet).
export function execChair({ color = '#2c2b35', stud = '#c8a24a', top = 520 } = {}) {
  let s = path(`M-126,-170 L-118,-${top - 50} Q-112,-${top} -50,-${top + 4} L50,-${top + 4} Q112,-${top} 118,-${top - 50} L126,-170 Z`, { fill: color });
  s += path(`M-90,-200 L-84,-${top - 60} Q-78,-${top - 26} -36,-${top - 24} L36,-${top - 24} Q78,-${top - 26} 84,-${top - 60} L90,-200 Z`, { stroke: 'rgba(255,255,255,0.12)', sw: 5 });
  for (let y = top - 50; y > 200; y -= 50) s += circle(-108, -y, 4, { fill: stud, stroke: 'none' }) + circle(108, -y, 4, { fill: stud, stroke: 'none' });
  // armrests
  s += rect(-176, -200, 64, 40, { fill: color, r: 16 }) + rect(112, -200, 64, 40, { fill: color, r: 16 });
  return s;
}

// Leafy potted plant. Origin = base of the pot.
export function plant({ h = 420, pot = '#c06a45', leaf = '#4f8a3a', leaf2 = '#3d6f2e', sway = 0 } = {}) {
  let s = '';
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = lerp(-1.1, 1.1, i / (n - 1)) + sway * 0.06, len = h * (0.55 + 0.45 * rnd(i + 2));
    const tx = Math.sin(a) * len * 0.75, ty = -100 - Math.cos(a) * len * 0.9;
    const cx = tx * 0.4, cy = -100 - len * 0.6;
    s += path(`M0,-96 Q${cx},${cy} ${tx},${ty}`, { sw: 5, stroke: C.greenDark });
    const ang = Math.atan2(ty - cy, tx - cx) * 180 / Math.PI;
    s += at({ x: tx, y: ty, r: ang + 90 }, path('M0,0 C-38,30 -34,96 0,120 C34,96 38,30 0,0 Z', { fill: i % 2 ? leaf : leaf2, sw: 5 }) + line(0, 8, 0, 110, { sw: 3, op: 0.4 }));
  }
  s += path('M-74,-110 L74,-110 L58,0 L-58,0 Z', { fill: pot }) + rect(-84, -126, 168, 26, { fill: pot, r: 6 });
  return s;
}

// Wall clock. Origin = centre. sec = seconds shown (hands follow; pass a stepped value for a ticking hand).
export function wallClock(sec = 0, { r = 110, face = '#fbf8f0', rim = '#3a3942', hour = 10.2, minute = 9 } = {}) {
  let s = circle(0, 0, r + 14, { fill: rim }) + circle(0, 0, r, { fill: face, sw: 5 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s += line(Math.sin(a) * r * 0.78, -Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.9, -Math.cos(a) * r * 0.9, { sw: i % 3 === 0 ? 7 : 4 }); }
  const hand = (deg, len, sw, col = INK) => line(0, 0, Math.sin(deg * Math.PI / 180) * len, -Math.cos(deg * Math.PI / 180) * len, { sw, stroke: col });
  s += hand(hour * 30, r * 0.5, 9) + hand(minute * 6, r * 0.75, 7) + hand(sec * 6, r * 0.86, 4, C.red) + circle(0, 0, 9, { fill: C.red, sw: 4 });
  return s;
}

// Rug / carpet lying on the floor, seen in perspective. Origin = centre.
export function rug(w = 800, h = 160, { color = '#8a3a34', border = '#d9b25a', inner = '#6e2a28' } = {}) {
  let s = path(`M${-w / 2 + 60},${-h / 2} L${w / 2 - 60},${-h / 2} L${w / 2},${h / 2} L${-w / 2},${h / 2} Z`, { fill: color, sw: 5 });
  s += path(`M${-w / 2 + 92},${-h / 2 + 18} L${w / 2 - 92},${-h / 2 + 18} L${w / 2 - 44},${h / 2 - 18} L${-w / 2 + 44},${h / 2 - 18} Z`, { stroke: border, sw: 6 });
  s += path(`M${-w / 2 + 130},${-h / 2 + 38} L${w / 2 - 130},${-h / 2 + 38} L${w / 2 - 90},${h / 2 - 38} L${-w / 2 + 90},${h / 2 - 38} Z`, { fill: inner, stroke: 'none' });
  return s;
}

// Grand double door with a hand-lettered sign plaque above and an optional brass name plate on the fixed leaf.
// Origin = floor centre of the doorway. open: 0..1 (one leaf swings inward and light spills out); swing: -1 the
// left leaf opens, 1 the right leaf opens.
export function execDoor({ w = 420, h = 760, open = 0, swing = -1, sign = '', plate = '', leaf = '#6e3f26', leafDark = '#5a311d', casing = '#4a2a18', light = '#ffe9a8', signFill = '#2c2b35', signInk = '#e8c46a' } = {}) {
  const hw = w / 2;
  let s = '';
  // casing + cornice
  s += rect(-hw - 46, -h - 40, w + 92, h + 40, { fill: casing });
  s += rect(-hw - 70, -h - 78, w + 140, 42, { fill: casing, r: 4 }) + rect(-hw - 56, -h - 96, w + 112, 22, { fill: leafDark, r: 4 });
  // opening (light behind)
  s += rect(-hw, -h, w, h, { fill: open > 0 ? light : '#2a2932' });
  if (open > 0) s += `<rect x="${-hw}" y="${-h}" width="${w}" height="${h}" fill="#fff" opacity="${0.6 * open}" filter="url(#soft)"/>`;
  // a leaf drawn through a bilinear map: (u across 0..1 from the hinge, v 0..1 from the top)
  const drawLeaf = (hx, dir, ang, plateText) => {
    const cw = Math.cos(ang) * hw, shrink = Math.sin(ang) * 0.09 * h;
    const P = (u, v) => [hx + dir * u * cw, lerp(-h + u * shrink, -u * shrink * 0.6, v)];
    const quad = (u0, v0, u1, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
    let o = poly(quad(0, 0, 1, 1), { fill: ang > 0.05 ? leafDark : leaf });
    for (const [v0, v1] of [[0.07, 0.45], [0.53, 0.92]]) {
      o += poly(quad(0.16, v0, 0.84, v1), { fill: 'rgba(255,255,255,0.06)', sw: 5 });
      o += poly(quad(0.26, v0 + 0.04, 0.74, v1 - 0.04), { fill: 'rgba(0,0,0,0.12)', sw: 4 });
    }
    const hp = P(0.86, 0.52);
    o += circle(hp[0], hp[1], 13, { fill: '#d9b25a', sw: 5 }) + rect(hp[0] - 6, hp[1] - 4, 12, 34, { fill: '#d9b25a', sw: 4, r: 4 });
    if (plateText) {
      const c = P(0.5, 0.36), pw = hw - 30, lines = plateText.split('\n');
      o += rect(c[0] - pw / 2, c[1] - 30 - lines.length * 22, pw, 60 + lines.length * 44 - 30, { fill: '#d9b25a', r: 6, sw: 5 });
      o += textBlock(plateText, c[0], c[1] + 6, { size: 40, font: 'print', lh: 1.0 });
    }
    return o;
  };
  s += drawLeaf(-hw, 1, swing < 0 ? open * 1.25 : 0, swing > 0 ? '' : '');
  s += drawLeaf(hw, -1, swing > 0 ? open * 1.25 : 0, '');
  if (plate) { // plate on the leaf that stays shut
    const cx = swing < 0 ? hw / 2 : -hw / 2, lines = plate.split('\n'), pw = hw - 34, ph = lines.length * 44 + 26;
    s += rect(cx - pw / 2, -h * 0.68 - ph / 2, pw, ph, { fill: '#d9b25a', r: 6, sw: 5 }) + textBlock(plate, cx, -h * 0.68 + 14, { size: 40, font: 'print', lh: 1.0 });
  }
  // threshold
  s += rect(-hw - 50, -8, w + 100, 16, { fill: leafDark, r: 4 });
  if (sign) {
    const sw = Math.max(260, sign.length * 70 + 90);
    s += line(-sw / 2 + 40, -h - 230, -sw / 2 + 30, -h - 96, { sw: 4 }) + line(sw / 2 - 40, -h - 230, sw / 2 - 30, -h - 96, { sw: 4 });
    s += rect(-sw / 2, -h - 230, sw, 120, { fill: signFill, r: 10 }) + rect(-sw / 2 + 12, -h - 218, sw - 24, 96, { stroke: signInk, sw: 4, r: 6 });
    s += text(sign, 0, -h - 142, { size: 82, font: 'print', fill: signInk, ls: 10, weight: 700 });
  }
  return s;
}

// Light spilling from a doorway onto the floor. Origin = floor centre of the doorway; spreads toward the viewer.
// The lit opening runs from x0 to x1 (default the whole doorway); the patch fans out by `spread` over `len`.
export function lightSpill(w = 420, len = 520, { open = 1, color = '#ffe9a8', x0 = -w / 2, x1 = w / 2, spread = 0.45 } = {}) {
  if (open <= 0) return '';
  const c = (x0 + x1) / 2;
  return flat(`M${x0},0 L${x1},0 L${x1 + (x1 - c) * spread * 2 + len * 0.15},${len} L${x0 - (c - x0) * spread * 2 - len * 0.15},${len} Z`, color, 0.42 * open) +
    `<ellipse cx="${c}" cy="${-120}" rx="${(x1 - x0) * 1.2}" ry="380" fill="${color}" opacity="${0.3 * open}" filter="url(#glow)"/>`;
}

// Wall sconce lamp. Origin = wall mount centre.
export function sconce({ on = 1 } = {}) {
  return (on ? `<circle cx="0" cy="-30" r="80" fill="#ffe7a0" opacity="${0.45 * on}" filter="url(#glow)"/>` : '') +
    rect(-14, -10, 28, 40, { fill: '#c8a24a', sw: 5, r: 4 }) + path('M-40,-20 L40,-20 L26,-78 L-26,-78 Z', { fill: '#f4e3b0' });
}

// ---------------------------------------------------------------------------------------------------------
// Startup office pieces

// CRT computer monitor. Origin = base centre. screen = fill colour, content = svg drawn in screen coords (origin centre of screen).
export function crtMonitor({ w = 190, screen = '#2f6f8f', body = '#d8d2c2', content = '', on = true } = {}) {
  const h = w * 0.82;
  let s = path(`M${-w * 0.3},0 L${w * 0.3},0 L${w * 0.2},-26 L${-w * 0.2},-26 Z`, { fill: body, sw: 5 });
  s += rect(-w / 2, -26 - h, w, h, { fill: body, r: 14 });
  s += rect(-w / 2 + 18, -26 - h + 16, w - 36, h - 44, { fill: on ? screen : '#2a2932', r: 10, sw: 5 });
  if (on && content) s += at({ x: 0, y: -26 - h + 16 + (h - 44) / 2 }, content);
  if (on) s += flat(`M${-w / 2 + 30},${-26 - h + 24} L${-w / 2 + 70},${-26 - h + 24} L${-w / 2 + 40},${-40} L${-w / 2 + 26},${-40} Z`, '#fff', 0.15);
  s += circle(w / 2 - 26, -36, 5, { fill: on ? C.green : C.grey3, sw: 2 });
  return s;
}

// Office swivel chair seen from the front/back (empty, or behind a sitter). Origin = floor centre.
export function officeChair({ color = '#3a3942', back = true } = {}) {
  let s = line(0, -170, 0, -60, { sw: 12 }) + path('M-70,-6 L0,-60 L70,-6 M0,-60 L0,-4', { sw: 9 });
  for (const x of [-70, 0, 70]) s += circle(x, -4, 9, { fill: INK, stroke: 'none' });
  if (back) s += rect(-96, -420, 192, 230, { fill: color, r: 40 }) + line(-60, -380, 60, -380, { sw: 4, stroke: 'rgba(255,255,255,0.15)' });
  s += rect(-110, -196, 220, 46, { fill: color, r: 18 });
  return s;
}

// Simple office work desk with an optional CRT, keyboard, papers and a mug. Origin = centre of the top's front edge.
// Draw OVER a seated character. monitorSide: -1 left, 1 right, 0 none.
export function workDesk({ w = 360, h = 180, top = '#d8c7a6', front = '#b8a586', monitorSide = 1, monitorW = 150, screen = '#2f6f8f', mess = 1, seed = 1, empty = false } = {}) {
  let s = path(`M${-w / 2 + 14},-40 L${w / 2 - 14},-40 L${w / 2 + 12},0 L${-w / 2 - 12},0 Z`, { fill: top, sw: 6 });
  if (monitorSide) s += at({ x: monitorSide * w * 0.3, y: -22 }, crtMonitor({ w: monitorW, screen, on: !empty }));
  if (mess > 0) {
    s += at({ x: -monitorSide * w * 0.08, y: -20, r: -6 + rnd(seed) * 12 }, rect(-46, -14, 92, 22, { fill: '#fffdf6', sw: 4 }));
    if (rnd(seed + 1) > 0.4) s += at({ x: -monitorSide * w * 0.36, y: -14, s: 0.42 }, path('M38,-58 C70,-58 70,-18 38,-18', { sw: 9 }) + path('M-40,-78 L40,-78 L34,0 L-34,0 Z', { fill: ['#fbf8f0', C.red, C.yellow][seed % 3] }));
  }
  s += rect(-w / 2 - 12, 0, w + 24, 20, { fill: top, r: 4, sw: 6 }) + rect(-w / 2, 20, w, h, { fill: front, sw: 6 });
  s += rect(w / 2 - 110, 36, 90, 50, { fill: 'rgba(0,0,0,0.08)', sw: 4, r: 3 }) + line(w / 2 - 80, 60, w / 2 - 50, 60, { sw: 4 });
  return s;
}

// Cardboard box of belongings (fired / moving out). Origin = base centre.
export function boxOfStuff({ w = 150, h = 100, seed = 1 } = {}) {
  let s = '';
  // things sticking out
  s += at({ x: -w * 0.22, y: -h + 4, r: -10 }, rect(-26, -52, 52, 60, { fill: C.woodDark, sw: 5 }) + rect(-16, -42, 32, 40, { fill: '#bfe3f2', sw: 4 }));
  if (rnd(seed) > 0.3) s += at({ x: w * 0.2, y: -h + 6 }, path('M0,0 Q-6,-40 -24,-60 M0,0 Q10,-44 26,-56 M0,0 Q2,-30 4,-66', { sw: 5, stroke: C.greenDark }) + ellipse(-24, -62, 12, 7, { fill: C.green, sw: 4 }) + ellipse(26, -58, 12, 7, { fill: C.green, sw: 4 }) + ellipse(4, -70, 7, 12, { fill: C.green, sw: 4 }));
  s += at({ x: w * 0.02, y: -h + 2, r: 8 }, rect(-6, -56, 12, 60, { fill: C.yellow, sw: 4 }));
  s += rect(-w / 2, -h, w, h, { fill: '#c99a5c' }) + path(`M${-w / 2},${-h} L${-w / 2 - 26},${-h - 22} M${w / 2},${-h} L${w / 2 + 26},${-h - 22}`, { sw: 6 });
  s += line(-w / 2 + 14, -h * 0.5, w / 2 - 14, -h * 0.5, { sw: 4, op: 0.35 }) + rect(-24, -h + 18, 48, 14, { fill: 'rgba(0,0,0,0.15)', stroke: 'none' });
  return s;
}

// Whiteboard with scribbles. Origin = centre.
export function whiteboard(w = 360, h = 240, { title = '', seed = 2, frame = C.grey3 } = {}) {
  let s = rect(-w / 2, -h / 2, w, h, { fill: '#fbfbf6', r: 6 }) + rect(-w / 2 - 8, h / 2, w + 16, 16, { fill: frame, r: 4, sw: 5 });
  if (title) s += text(title, 0, -h / 2 + 56, { size: 44, font: 'print', fill: C.blueDark });
  for (let i = 0; i < 3; i++) s += path(`M${-w / 2 + 34},${-h / 2 + 100 + i * 40} q16,-10 32,0 t32,0 t32,0 t32,0${i % 2 ? '' : ' t32,0 t32,0'}`, { sw: 4, stroke: [C.blue, C.red, INK][(seed + i) % 3], op: 0.7 });
  s += path(`M${w / 2 - 120},${h / 2 - 40} L${w / 2 - 80},${h / 2 - 90} L${w / 2 - 50},${h / 2 - 60} L${w / 2 - 20},${h / 2 - 120}`, { sw: 5, stroke: C.green });
  return s;
}

// Hanging pendant lamp with an optional cone of light. Origin = ceiling attach point; the shade hangs `drop` below.
export function hangingLamp({ drop = 200, on = 1, shade = '#2f6b47', cone = 700, coneW = 520, color = '#ffe9a8' } = {}) {
  let s = '';
  if (on > 0) s += flat(`M-70,${drop + 40} L70,${drop + 40} L${coneW / 2},${drop + cone} L${-coneW / 2},${drop + cone} Z`, color, 0.18 * on);
  s += line(0, 0, 0, drop - 40, { sw: 5 });
  s += path(`M-110,${drop + 40} Q-90,${drop - 50} 0,${drop - 54} Q90,${drop - 50} 110,${drop + 40} Z`, { fill: shade });
  if (on > 0) s += ellipse(0, drop + 40, 104, 14, { fill: '#fff6c8', sw: 5 });
  return s;
}
