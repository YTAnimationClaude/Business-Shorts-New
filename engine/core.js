// Sketchy Business engine: core helpers.
// Everything is a pure function of time that returns an SVG string. No DOM state, no CSS animation,
// so any frame can be rendered on its own and renders are repeatable.

export const W = 1080, H = 1920, FPS = 30;

// ---- house palette (see docs/STYLE.md) ----
export const INK = '#1c1b22';        // every outline
export const PAPER = '#f4ecd8';      // napkin cream
export const C = {
  ink: INK, paper: PAPER, white: '#fbf8f0', shadow: 'rgba(20,18,28,0.22)',
  red: '#d9483b', redDark: '#a8322b', orange: '#e8893a', yellow: '#f6c945', green: '#76b82a',
  greenDark: '#3f7a2c', teal: '#3d8f8a', blue: '#4a7fc1', blueDark: '#2c4a78', navy: '#232a44',
  purple: '#7a5aa6', pink: '#e88fa0', brown: '#8a5a3c', brownDark: '#5c3a26', wood: '#b07a4e',
  woodDark: '#8a5a3a', grey1: '#e3ded2', grey2: '#bdb8ae', grey3: '#8d8a86', grey4: '#5b5a60',
  grey5: '#3a3942', grey6: '#2a2932', wall: '#d9d2c2', wallDark: '#bfb7a5', floor: '#9c8f7c',
  skin1: '#f6d3ad', skin2: '#e9b98d', skin3: '#c98f62', skin4: '#8f5d3d',
};
export const SW = 7; // default outline width

// ---- maths ----
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = {
  linear: t => t,
  in: t => t * t * t,
  out: t => 1 - Math.pow(1 - t, 3),
  inOut: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outQuad: t => 1 - (1 - t) * (1 - t),
  back: t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  elastic: t => (t === 0 || t === 1) ? t : Math.pow(2, -9 * t) * Math.sin((t * 8 - 0.75) * (2 * Math.PI) / 3) + 1,
  bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; },
};
// 0..1 progress of t between t0 and t1, eased
export const ramp = (t, t0, t1, e = ease.inOut) => e(clamp((t - t0) / Math.max(1e-6, t1 - t0)));
// value going a -> b between t0 and t1
export const tween = (t, t0, t1, a, b, e = ease.inOut) => lerp(a, b, ramp(t, t0, t1, e));
// piecewise keyframes: keys(t, [[0, 10], [1, 50], [2, 20]])
export function keys(t, ks, e = ease.inOut) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) return tween(t, ks[i - 1][0], ks[i][0], ks[i - 1][1], ks[i][1], ks[i][2] || e);
  return ks[ks.length - 1][1];
}
// scale for a "pop in": 0 before t0, overshoots, settles at 1
export const pop = (t, t0, d = 0.32) => (t < t0 ? 0 : ramp(t, t0, t0 + d, ease.back));
// 1 while visible between t0 and t1 with a pop in and quick shrink out
export const popInOut = (t, t0, t1, d = 0.3) => (t < t0 || t > t1 ? 0 : Math.min(ramp(t, t0, t0 + d, ease.back), 1 - ramp(t, t1 - 0.15, t1, ease.in)));
// deterministic pseudo random 0..1
export function rnd(seed) { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
// smooth organic wobble in -1..1
export const wob = (t, speed = 1, seed = 0) => (Math.sin(t * speed * 2.1 + seed * 9.1) + Math.sin(t * speed * 3.7 + seed * 4.3) * 0.6 + Math.sin(t * speed * 5.9 + seed * 1.7) * 0.3) / 1.9;
// decaying shake after an impact at t0
export const shake = (t, t0, amp = 14, d = 0.45) => (t < t0 || t > t0 + d ? 0 : Math.sin((t - t0) * 70) * amp * (1 - (t - t0) / d));

// ---- svg string helpers ----
const n = v => (Math.round(v * 100) / 100);
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function common(o = {}) {
  const fill = o.fill === undefined ? 'none' : o.fill;
  const stroke = o.stroke === undefined ? INK : o.stroke;
  const sw = o.sw === undefined ? SW : o.sw;
  return `fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="${o.cap || 'round'}" stroke-linejoin="round"` +
    (o.op !== undefined ? ` opacity="${n(o.op)}"` : '') + (o.dash ? ` stroke-dasharray="${o.dash}"` : '') + (o.extra ? ' ' + o.extra : '');
}
export const path = (d, o) => `<path d="${d}" ${common(o)}/>`;
export const rect = (x, y, w, h, o = {}) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${o.r || 0}" ${common(o)}/>`;
export const circle = (cx, cy, r, o) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(Math.max(0, r))}" ${common(o)}/>`;
export const ellipse = (cx, cy, rx, ry, o) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(Math.max(0, rx))}" ry="${n(Math.max(0, ry))}" ${common(o)}/>`;
export const line = (x1, y1, x2, y2, o) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" ${common(o)}/>`;
export const poly = (pts, o) => `<polygon points="${pts.map(p => n(p[0]) + ',' + n(p[1])).join(' ')}" ${common(o)}/>`;
// a filled shape without outline
export const flat = (d, fill, op) => `<path d="${d}" fill="${fill}"${op !== undefined ? ` opacity="${op}"` : ''}/>`;

export const FONT = { hand: 'Caveat', brush: 'Caveat Brush', print: 'Patrick Hand', marker: 'Permanent Marker', kalam: 'Kalam', caption: 'Fredoka' };
// text(str, x, y, {size, font, fill, anchor, weight, rot, outline, ow, ls})
export function text(str, x, y, o = {}) {
  const size = o.size || 48, font = FONT[o.font || 'print'] || o.font, fill = o.fill || INK;
  const anchor = o.anchor || 'middle', weight = o.weight || 400;
  const rot = o.rot ? ` transform="rotate(${n(o.rot)} ${n(x)} ${n(y)})"` : '';
  const out = o.outline ? ` stroke="${o.outline}" stroke-width="${o.ow || size * 0.16}" stroke-linejoin="round" paint-order="stroke fill"` : '';
  const ls = o.ls ? ` letter-spacing="${o.ls}"` : '';
  const op = o.op !== undefined ? ` opacity="${n(o.op)}"` : '';
  return `<text x="${n(x)}" y="${n(y)}" font-family="${font}" font-size="${n(size)}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${out}${ls}${op}${rot}>${esc(str)}</text>`;
}
// multi-line text, lines separated by \n
export function textBlock(str, x, y, o = {}) {
  const size = o.size || 48, lh = (o.lh || 1.05) * size, lines = String(str).split('\n');
  const y0 = y - ((lines.length - 1) * lh) / 2;
  return lines.map((l, i) => text(l, x, y0 + i * lh, o)).join('');
}

// group with transform: at({x, y, s, sx, sy, r, op}, ...children). Scale/rotate happen about the local origin.
export function at(o, ...kids) {
  const sx = o.sx ?? o.s ?? 1, sy = o.sy ?? o.s ?? 1;
  let tr = `translate(${n(o.x || 0)} ${n(o.y || 0)})`;
  if (o.r) tr += ` rotate(${n(o.r)})`;
  if (sx !== 1 || sy !== 1) tr += ` scale(${n(sx)} ${n(sy)})`;
  if (o.skew) tr += ` skewX(${n(o.skew)})`;
  return `<g transform="${tr}"${o.op !== undefined ? ` opacity="${n(clamp(o.op))}"` : ''}${o.clip ? ` clip-path="url(#${o.clip})"` : ''}>${kids.join('')}</g>`;
}
export const g = (...kids) => `<g>${kids.join('')}</g>`;
// camera: zoom/pan/rotate the whole scene about a focus point (fx, fy) in frame coordinates
export function cam(o, ...kids) {
  const z = o.zoom ?? 1, fx = o.fx ?? W / 2, fy = o.fy ?? H / 2;
  return `<g transform="translate(${n(W / 2 + (o.dx || 0))} ${n(H / 2 + (o.dy || 0))}) rotate(${n(o.rot || 0)}) scale(${n(z)}) translate(${n(-fx)} ${n(-fy)})">${kids.join('')}</g>`;
}
// zoom about a point without moving it (a push-in that keeps the subject where it is)
export function zoomAt(o, ...kids) {
  const z = o.zoom ?? 1, fx = o.fx ?? W / 2, fy = o.fy ?? H / 2;
  return `<g transform="translate(${n(fx)} ${n(fy)}) rotate(${n(o.rot || 0)}) scale(${n(z)}) translate(${n(-fx)} ${n(-fy)})">${kids.join('')}</g>`;
}
// clip helper: returns [defs, id]
let clipN = 0;
export function clipRect(x, y, w, h, r = 0) { const id = 'c' + (clipN++); return [`<clipPath id="${id}"><rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}"/></clipPath>`, id]; }
export function clipPathD(d) { const id = 'c' + (clipN++); return [`<clipPath id="${id}"><path d="${d}"/></clipPath>`, id]; }
export const resetIds = () => { clipN = 0; };

// full-frame fills
export const bg = (fill) => `<rect x="-200" y="-200" width="${W + 400}" height="${H + 400}" fill="${fill}"/>`;
// soft vignette + light paper grain drawn over every frame (defs live in stage.html)
export const finish = () => `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#vignette)"/><rect x="0" y="0" width="${W}" height="${H}" filter="url(#grain)" opacity="0.07"/>`;

// typewriter: how many characters of a string are visible at time t when typing starts at t0 at cps chars/sec
export const typed = (str, t, t0, cps = 28) => str.slice(0, Math.max(0, Math.floor((t - t0) * cps)));

// starburst / radial rays, handy behind reveals
export function rays(cx, cy, r0, r1, count, color, rot = 0, op = 1) {
  let d = '';
  for (let i = 0; i < count; i++) {
    const a0 = (i / count) * Math.PI * 2 + rot, a1 = a0 + (Math.PI / count) * 0.9;
    d += `M${n(cx + Math.cos(a0) * r0)},${n(cy + Math.sin(a0) * r0)} L${n(cx + Math.cos(a0) * r1)},${n(cy + Math.sin(a0) * r1)} L${n(cx + Math.cos(a1) * r1)},${n(cy + Math.sin(a1) * r1)} L${n(cx + Math.cos(a1) * r0)},${n(cy + Math.sin(a1) * r0)} Z`;
  }
  return `<path d="${d}" fill="${color}" opacity="${op}"/>`;
}
