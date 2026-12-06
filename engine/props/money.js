// Money props: bills, coins, stacks, bags, a whole mountain of cash, a safe, a payroll gauge,
// a cash register and a sales tally board. Every prop returns an SVG string drawn around a local
// origin (stated per prop); place it with at({x, y, s}, prop()). Animated props take a time or a 0..1 value.
import { C, INK, path, rect, circle, ellipse, line, poly, text, flat, at, rnd, clamp, lerp } from '../core.js';

export const MONEY = {
  bill: '#8cc36a', billDark: '#4f8a3c', billLight: '#c4e3a2', bill2: '#7ab35b', bill3: '#9fd07c',
  gold: '#f4c43a', goldDark: '#c48a1c', goldLight: '#ffe48a', pile: '#3f7f3c', pileDark: '#2c5f2e',
  metal: '#5d6470', metalDark: '#454b56', metalLight: '#8790a0',
};

// Banknote. Origin = centre. flip (-1..1) squashes it horizontally for a fluttering/tumbling note.
export function bill({ w = 150, h = 74, color = MONEY.bill, flip = 1, sw = 5 } = {}) {
  const k = h / 74;
  return at({ sx: Math.abs(flip) < 0.04 ? 0.04 : flip, sy: 1 },
    rect(-w / 2, -h / 2, w, h, { fill: color, r: 6 * k, sw }) +
    rect(-w / 2 + 9 * k, -h / 2 + 8 * k, w - 18 * k, h - 16 * k, { stroke: MONEY.billDark, sw: 3 * k, r: 4 * k }) +
    ellipse(0, 0, h * 0.3, h * 0.32, { fill: MONEY.billLight, stroke: MONEY.billDark, sw: 3 * k }) +
    text('$', 0, h * 0.17, { size: h * 0.46, font: 'marker', fill: MONEY.billDark }) +
    circle(-w / 2 + 22 * k, 0, 7 * k, { fill: MONEY.billDark, stroke: 'none', op: 0.7 }) +
    circle(w / 2 - 22 * k, 0, 7 * k, { fill: MONEY.billDark, stroke: 'none', op: 0.7 }));
}

// A neat brick of bills with a paper band. Origin = bottom centre.
export function billStack({ w = 170, h = 60, color = MONEY.bill } = {}) {
  let s = rect(-w / 2, -h, w, h, { fill: color, r: 6 });
  for (let i = 1; i < 4; i++) s += line(-w / 2 + 8, -h + (h * i) / 4, w / 2 - 8, -h + (h * i) / 4, { sw: 3, stroke: MONEY.billDark, op: 0.6 });
  s += rect(-18, -h - 2, 36, h + 4, { fill: '#fbf8f0', sw: 4 });
  return s;
}

// Upright coin. Origin = centre. spin = cos of the spin angle (1 = facing us, 0 = edge on).
export function coin({ r = 34, spin = 1, sw = 5 } = {}) {
  const sx = Math.abs(spin) < 0.08 ? 0.08 : spin;
  return circle(0, 0, r, { fill: MONEY.goldDark, sw }) + at({ sx },
    circle(-r * 0.08, 0, r * 0.92, { fill: MONEY.gold, stroke: 'none' }) +
    circle(-r * 0.08, 0, r * 0.62, { stroke: MONEY.goldDark, sw: sw * 0.6 }) +
    text('$', -r * 0.08, r * 0.3, { size: r * 0.9, font: 'marker', fill: MONEY.goldDark }) +
    path(`M${-r * 0.6},${-r * 0.35} Q${-r * 0.5},${-r * 0.62} ${-r * 0.22},${-r * 0.72}`, { stroke: '#fff7d0', sw: sw * 0.8 }));
}

// Coin lying flat, seen from slightly above. Origin = centre of the top face.
export function coinFlat({ r = 34, sw = 5 } = {}) {
  const ry = r * 0.42, th = r * 0.28;
  return path(`M${-r},0 L${-r},${th} A${r},${ry} 0 0 0 ${r},${th} L${r},0`, { fill: MONEY.goldDark, sw }) +
    ellipse(0, 0, r, ry, { fill: MONEY.gold, sw }) + ellipse(0, 0, r * 0.62, ry * 0.62, { stroke: MONEY.goldDark, sw: sw * 0.6 });
}

// Stack of n coins. Origin = bottom centre.
export function coinStack({ n = 6, r = 34, sw = 5 } = {}) {
  const ry = r * 0.42, th = r * 0.3;
  let s = path(`M${-r},${-n * th} L${-r},0 A${r},${ry} 0 0 0 ${r},0 L${r},${-n * th}`, { fill: MONEY.goldDark, sw });
  for (let i = 1; i < n; i++) s += path(`M${-r},${-i * th} A${r},${ry} 0 0 0 ${r},${-i * th}`, { sw: sw * 0.55, stroke: '#8a5c10' });
  s += ellipse(0, -n * th, r, ry, { fill: MONEY.gold, sw }) + ellipse(0, -n * th, r * 0.6, ry * 0.6, { stroke: MONEY.goldDark, sw: sw * 0.6 });
  return s;
}

// Gold bar. Origin = bottom centre.
export function goldBar({ w = 140, h = 46 } = {}) {
  const t = w * 0.16;
  return poly([[-w / 2, 0], [w / 2, 0], [w / 2 - t, -h], [-w / 2 + t, -h]], { fill: MONEY.gold }) +
    poly([[-w / 2 + t, -h], [w / 2 - t, -h], [w / 2 - t * 1.6, -h - h * 0.35], [-w / 2 + t * 1.6, -h - h * 0.35]], { fill: MONEY.goldLight, sw: 5 }) +
    line(-w / 2 + t + 10, -h + 12, w / 2 - t - 10, -h + 12, { stroke: '#fff7d0', sw: 4 });
}

// Money sack with a "$". Origin = bottom centre.
export function moneyBag({ size = 1, label = '$', color = '#c9a46a' } = {}) {
  return at({ s: size },
    ellipse(0, 2, 90, 14, { fill: C.shadow, stroke: 'none' }) +
    path('M-34,-150 C-90,-120 -100,-20 -70,0 L70,0 C100,-20 90,-120 34,-150 Z', { fill: color }) +
    path('M-34,-150 C-40,-176 -20,-182 -10,-170 C0,-188 20,-182 22,-170 C36,-180 50,-168 34,-150 Z', { fill: color }) +
    path('M-40,-148 Q0,-136 40,-148', { sw: 9, stroke: C.brownDark }) +
    text(label, 0, -42, { size: 84, font: 'marker', fill: C.greenDark }));
}

// A mountain of cash and coins. Origin = bottom centre, peak at (0, -h) with a small flat top.
// xmin/xmax (local x) limit the detail to what is on screen. t = time, for glinting coins.
export function moneyMountain({ w = 2000, h = 1100, seed = 3, xmin = -1e9, xmax = 1e9, t = 0, rowStep = 40, glint = true } = {}) {
  const hw = w / 2, top = 0.07, ex = 1.15;
  const prof = u => 1 - Math.pow(Math.max(0, u - top) / (1 - top), ex);
  const yAt = x => -h * prof(Math.min(1, Math.abs(x) / hw));
  let d = `M${-hw},40`;
  for (let i = 0; i <= 80; i++) { const x = -hw + (i * w) / 80; d += ` L${x.toFixed(1)},${yAt(x).toFixed(1)}`; }
  d += ` L${hw},40 Z`;
  let s = path(d, { fill: MONEY.pile });
  const items = [], glints = [];
  let k = seed * 1000;
  for (let y = -h + 14, row = 0; y < 60; y += rowStep, row++) {
    const f = clamp(-y / h, 0, 1), u = top + (1 - top) * Math.pow(1 - f, 1 / ex), half = u * hw - 26;
    let x = -half + rnd(k++) * 50;
    while (x < half) {
      const r = rnd(k++), rot = (rnd(k++) - 0.5) * 70, jy = (rnd(k++) - 0.5) * 14;
      if (x > xmin && x < xmax) {
        if (r < 0.62) {
          const col = [MONEY.bill, MONEY.bill2, MONEY.bill3][Math.floor(rnd(k++) * 3)];
          items.push(at({ x, y: y + jy, r: rot }, bill({ w: 132, h: 64, color: col })));
        } else if (r < 0.84) {
          items.push(at({ x, y: y + jy }, coinFlat({ r: 28 })));
          if (rnd(k++) < 0.35) glints.push([x - 6, y + jy - 6]);
        } else if (r < 0.93) {
          items.push(at({ x, y: y + jy + 12, r: rot * 0.5 }, coin({ r: 30, spin: 0.55 + rnd(k++) * 0.45 })));
          glints.push([x + 8, y + jy]);
        } else {
          items.push(at({ x, y: y + jy + 14 }, coinStack({ n: 3 + Math.floor(rnd(k++) * 4), r: 28 })));
        }
      }
      x += 92 + rnd(k++) * 46;
    }
  }
  s += items.join('');
  // shade the right flank
  let sh = `M0,${-h}`;
  for (let i = 0; i <= 40; i++) { const x = (i * hw) / 40; sh += ` L${x.toFixed(1)},${yAt(x).toFixed(1)}`; }
  sh += ` L${hw},40 L${hw * 0.15},40 Z`;
  s += flat(sh, 'rgba(10,40,20,0.16)');
  if (glint) glints.forEach(([gx, gy], i) => {
    if (gx < xmin || gx > xmax) return;
    const v = Math.pow(clamp(Math.sin(t * 3.1 + i * 2.39)), 6);
    if (v > 0.05) s += at({ x: gx, y: gy, s: v, r: t * 40 + i * 20 }, starShape(24));
  });
  return s;
}
const starShape = r => path(`M0,${-r} Q${r * 0.14},${-r * 0.14} ${r},0 Q${r * 0.14},${r * 0.14} 0,${r} Q${-r * 0.14},${r * 0.14} ${-r},0 Q${-r * 0.14},${-r * 0.14} 0,${-r} Z`, { fill: '#fffbe6', sw: 3.5 });

// Height of moneyMountain's surface at local x (same defaults), handy to stand things on it.
export function mountainY(x, { w = 2000, h = 1100 } = {}) {
  const u = Math.min(1, Math.abs(x) / (w / 2)), top = 0.07;
  return -h * (1 - Math.pow(Math.max(0, u - top) / (1 - top), 1.15));
}

// Office safe, door swung open showing a nearly empty inside. Origin = bottom centre.
// door 0..1 (closed..open), coins = how many lonely coins are inside.
export function safe({ w = 300, h = 330, door = 1, coins = 1, cobweb = true } = {}) {
  let s = ellipse(0, 4, w * 0.6, 16, { fill: C.shadow, stroke: 'none' });
  s += rect(-w / 2 + 16, -10, 34, 14, { fill: MONEY.metalDark, sw: 5 }) + rect(w / 2 - 50, -10, 34, 14, { fill: MONEY.metalDark, sw: 5 });
  s += rect(-w / 2, -h, w, h - 6, { fill: MONEY.metal, r: 16 });
  s += rect(-w / 2 + 20, -h + 20, w - 40, h - 46, { fill: '#24262d', r: 8, sw: 5 });
  // inside: a shelf, a lonely coin, a cobweb
  s += line(-w / 2 + 22, -h * 0.52, w / 2 - 22, -h * 0.52, { sw: 5, stroke: MONEY.metalDark });
  for (let i = 0; i < coins; i++) s += at({ x: -20 + i * 46, y: -36 }, coinFlat({ r: 22 }));
  if (cobweb) s += path(`M${w / 2 - 22},${-h + 22} m-70,0 q35,24 70,70 M${w / 2 - 22},${-h + 70} m-40,-48 q8,22 40,48 M${w / 2 - 70},${-h + 22} q10,18 0,36 M${w / 2 - 22},${-h + 80}`, { stroke: '#cfd4dc', sw: 3, op: 0.8 });
  // the door, hinged on the left, swinging towards us
  const dw = (w - 30) * (1 - door * 0.78), dx = -w / 2 + 4;
  const skew = door * 26;
  s += poly([[dx, -h + 8], [dx - dw, -h + 8 - skew], [dx - dw, -8 + skew], [dx, -8]], { fill: MONEY.metalLight });
  const cx = dx - dw * 0.5, cy = -h / 2;
  if (dw > 40) {
    s += at({ x: cx, y: cy, sx: dw / (w - 30) }, circle(0, 0, 48, { fill: MONEY.metal, sw: 6 }) + circle(0, 0, 14, { fill: MONEY.metalDark, sw: 5 }) +
      line(0, -48, 0, -34, { sw: 5 }) + line(48, 0, 34, 0, { sw: 5 }) + line(0, 48, 0, 34, { sw: 5 }) + line(-48, 0, -34, 0, { sw: 5 }));
  }
  return s;
}

// Fuel-gauge style dial. Origin = needle pivot. value 0 (empty, needle left) .. 1 (full, right).
export function payrollGauge({ value = 0.1, label = 'PAYROLL', r = 120, warn = 0 } = {}) {
  const R = r, arc = (a0, a1, col, rr = R - 18) => {
    const p = a => [Math.cos(a) * rr, Math.sin(a) * rr];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return path(`M${x0.toFixed(1)},${y0.toFixed(1)} A${rr},${rr} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)}`, { stroke: col, sw: 26, cap: 'butt' });
  };
  const A = v => Math.PI + v * Math.PI;
  let s = circle(0, 30, R + 34, { fill: MONEY.metalDark, sw: 7 });
  s += circle(0, 30, R + 18, { fill: '#f6f0e0', sw: 6 });
  s += arc(A(0), A(0.2), C.red) + arc(A(0.2), A(0.45), C.yellow) + arc(A(0.45), A(1), C.green);
  for (let i = 0; i <= 8; i++) { const a = A(i / 8); s += line(Math.cos(a) * (R - 36), Math.sin(a) * (R - 36), Math.cos(a) * (R - 52), Math.sin(a) * (R - 52), { sw: 4 }); }
  s += text('E', -R + 50, -18, { size: 40, font: 'marker', fill: C.redDark }) + text('F', R - 50, -18, { size: 40, font: 'marker', fill: C.greenDark });
  if (warn > 0) s += circle(0, -R * 0.42, 16, { fill: warn > 0.5 ? '#ff5a3c' : '#7a2a22', sw: 5 }) + (warn > 0.5 ? circle(0, -R * 0.42, 30, { fill: '#ff5a3c', stroke: 'none', op: 0.3 }) : '');
  const a = A(clamp(value, -0.02, 1.02));
  s += line(0, 0, Math.cos(a) * (R - 30), Math.sin(a) * (R - 30), { sw: 13 }) + line(0, 0, Math.cos(a) * (R - 30), Math.sin(a) * (R - 30), { sw: 6, stroke: C.red });
  s += circle(0, 0, 16, { fill: INK, stroke: 'none' });
  s += text(label, 0, 82, { size: 46, font: 'marker', fill: INK });
  return s;
}

// Shop cash register. Origin = bottom centre. drawer 0..1 slides the cash drawer out, display = text on the screen.
export function cashRegister({ w = 300, drawer = 0, display = '$0.00', color = C.red } = {}) {
  const h = 200;
  let s = '';
  // drawer
  const dy = drawer * 34;
  s += rect(-w / 2 - 10, -40 + dy, w + 20, 44, { fill: '#d6cfc0', r: 6 });
  if (drawer > 0.2) s += at({ y: -36 + dy }, at({ x: -60 }, bill({ w: 70, h: 30, sw: 3 })) + at({ x: 60 }, coinFlat({ r: 16, sw: 4 })));
  s += path(`M${-w / 2},-40 L${-w / 2 + 30},${-h} L${w / 2 - 20},${-h} L${w / 2},-40 Z`, { fill: color });
  // keys
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) s += rect(-w / 2 + 52 + c * 44 + r * 6, -h + 40 + r * 40, 32, 26, { fill: '#fbf8f0', r: 5, sw: 4 });
  s += rect(w / 2 - 70, -h + 46, 34, 104, { fill: C.yellow, r: 6, sw: 4 });
  // display on a post
  s += rect(-16, -h - 40, 32, 42, { fill: C.grey4, sw: 5 });
  s += rect(-110, -h - 120, 220, 84, { fill: '#2a2932', r: 10 });
  s += text(display, 0, -h - 60, { size: 46, font: 'marker', fill: '#9ef07a' });
  return s;
}

// Hanging sales tally board with flip digits. Origin = centre. value = integer shown with commas.
export function tallyBoard({ value = 0, digits = 7, label = 'UNITS SOLD', w = 760, color = C.navy, roll = 0 } = {}) {
  const str = Math.max(0, Math.round(value)).toString().padStart(digits, '0').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const h = 230;
  let s = line(-w * 0.32, -h / 2, -w * 0.38, -h / 2 - 260, { sw: 5 }) + line(w * 0.32, -h / 2, w * 0.38, -h / 2 - 260, { sw: 5 });
  s += rect(-w / 2, -h / 2, w, h, { fill: color, r: 22 });
  s += text(label, 0, -h / 2 + 52, { size: 44, font: 'marker', fill: C.yellow, ls: 3 });
  const cw = 70, gap = 8, comma = 26;
  const widthOf = ch => (ch === ',' ? comma : cw);
  const total = [...str].reduce((a, ch) => a + widthOf(ch) + gap, -gap);
  let x = -total / 2;
  [...str].forEach((ch, i) => {
    const lead = str.slice(0, i + 1).replace(/[,0]/g, '') === '' && i < str.length - 1;   // leading zeros stay blank
    if (ch === ',') { if (!lead) s += text(',', x + comma / 2, 76, { size: 90, font: 'marker', fill: '#fff' }); x += comma + gap; return; }
    s += rect(x, -30, cw, 116, { fill: '#fbf8f0', r: 10, sw: 5 });
    const jig = roll ? Math.sin(roll * 40 + i) * 10 * clamp((i - str.length + 6) / 6) : 0;
    if (!lead) s += text(ch, x + cw / 2, 58 + jig, { size: 92, font: 'marker', fill: INK });
    s += line(x + 6, 28, x + cw - 6, 28, { sw: 3, op: 0.35 });
    x += cw + gap;
  });
  return s;
}
