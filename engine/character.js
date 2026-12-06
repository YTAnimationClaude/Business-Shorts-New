// The house character rig, version 2: a detailed "bean" person.
// Round head with ears, nose, shaded hair and a shadow side; shaped torso with real clothes (collars, lapels,
// zips, pockets, folds). Arms and legs are single ink lines, like the reference videos: no hands, small shoes.
// One function draws everybody; looks differ by config (skin, hair, glasses, outfit).
// Local origin = the point on the floor between the feet. Up is negative y. Standing height ~470.
// Anchors that scenes rely on: head centre (0,-372) radius 96, shoulders (+-72,-258), hands via handPos().
import { C, INK, path, circle, ellipse, line, rect, at, flat, clamp, lerp, rnd, clipPathD, textBlock, text as txt } from './core.js';

const HEAD_Y = -372, HEAD_R = 96, NECK_Y = -288;
const SH = [72, -258];          // shoulder (mirrored for the left arm)

// lighten (k > 0) or darken (k < 0) a #rrggbb colour
export function tone(hex, k) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return hex;
  const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const o = v.map(c => Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k)));
  return '#' + o.map(c => clamp(c, 0, 255).toString(16).padStart(2, '0')).join('');
}
const lum = hex => { if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return 0.5; const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255); return 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]; };

// ---------------------------------------------------------------- hair
// Drawn relative to the head centre (0,0), head radius 96. Each style = base shape + sheen + strands.
function hairKit(col) {
  const dark = lum(col) < 0.3;
  return { o: { fill: col }, hi: tone(col, dark ? 0.26 : 0.34), lo: tone(col, dark ? 0.5 : -0.3) };
}
const sideburns = (col) => path('M-99,-10 C-103,8 -100,24 -93,32 C-91,18 -92,4 -93,-12 Z', { fill: col, sw: 5 }) + path('M99,-10 C103,8 100,24 93,32 C91,18 92,4 93,-12 Z', { fill: col, sw: 5 });

function hairBehind(style, col) {   // parts of the hair that sit behind the head and ears
  const { o, lo } = hairKit(col);
  if (style === 'bob') return path('M-108,64 C-134,-44 -80,-130 0,-126 C80,-130 134,-44 108,64 C96,78 78,74 70,60 L-70,60 C-78,74 -96,78 -108,64 Z', o) +
    path('M-98,10 C-100,30 -98,48 -92,60', { stroke: lo, sw: 4, op: 0.5 }) + path('M98,10 C100,30 98,48 92,60', { stroke: lo, sw: 4, op: 0.5 });
  if (style === 'curly') { let s = ''; for (const [x, y, r] of [[-92, -30, 34], [92, -30, 34], [-66, -84, 38], [66, -84, 38], [0, -108, 42], [-100, 8, 24], [100, 8, 24]]) s += circle(x, y, r, o); return s; }
  if (style === 'bun') return circle(0, -124, 34, o) + path('M-18,-140 q18,-12 36,0', { stroke: lo, sw: 4, op: 0.6 }) + path('M-22,-122 q22,-12 44,0', { stroke: lo, sw: 4, op: 0.6 });
  return '';
}
function hairFront(style, col, face) {
  const { o, hi, lo } = hairKit(col);
  const sheen = (d, w = 7) => path(d, { stroke: hi, sw: w, op: 0.85 });
  const strand = (d) => path(d, { stroke: lo, sw: 4, op: 0.55 });
  switch (style) {
    case 'side':   // side-swept fringe
      return sideburns(col) + path('M-100,-2 C-118,-82 -58,-130 8,-124 C76,-122 118,-70 100,4 C97,-22 88,-42 72,-54 C40,-22 -26,-26 -64,-68 C-82,-54 -96,-30 -100,-2 Z', o) +
        sheen('M-56,-82 C-34,-104 0,-112 36,-106') + sheen('M52,-96 C70,-88 84,-74 90,-58', 5) +
        strand('M-64,-68 C-46,-60 -24,-52 0,-48') + strand('M-30,-40 C0,-36 34,-40 60,-52') + strand('M-84,-52 C-90,-40 -94,-28 -96,-16');
    case 'short':  // neat short crop, side parting, high hairline
      return sideburns(col) + path('M-97,-18 C-110,-86 -54,-124 0,-121 C56,-124 110,-86 97,-18 C93,-48 82,-68 60,-80 C34,-94 0,-94 -26,-82 C-42,-90 -62,-84 -76,-66 C-88,-52 -94,-36 -97,-18 Z', o) +
        sheen('M-26,-84 C-18,-98 -2,-108 18,-112', 6) + sheen('M40,-106 C60,-98 76,-84 84,-66', 5) + strand('M-60,-80 C-72,-70 -82,-56 -88,-40') + strand('M10,-94 C30,-92 50,-84 64,-72');
    case 'curly': { // cloud of curls with little curl marks
      let d = 'M-100,-6 '; let prev = [-100, -6];
      for (const p of [[-116, -48], [-96, -98], [-48, -128], [6, -134], [58, -122], [100, -88], [114, -40], [100, -6]]) { const mx = (prev[0] + p[0]) / 2, my = (prev[1] + p[1]) / 2; d += `Q${mx * 1.22},${my * 1.22 - 6} ${p[0]},${p[1]} `; prev = p; }
      d += 'C86,-40 62,-58 30,-56 C4,-66 -30,-62 -52,-52 C-76,-46 -90,-30 -100,-6 Z';
      let s = path(d, o);
      for (const [x, y, r] of [[-84, -62, 12], [-52, -100, 13], [-8, -112, 13], [38, -104, 13], [78, -76, 12], [-30, -78, 10], [20, -80, 10], [92, -36, 9], [-96, -30, 9]]) s += path(`M${x - r},${y} a${r},${r} 0 1 1 ${r},${r}`, { stroke: x < 0 ? hi : lo, sw: 4, op: 0.7 });
      return s;
    }
    case 'spiky':
      return sideburns(col) + path('M-98,-12 L-112,-62 L-82,-70 L-84,-112 L-46,-98 L-28,-138 L0,-104 L32,-140 L46,-100 L86,-112 L82,-68 L112,-58 L98,-12 C88,-46 60,-62 30,-60 C0,-68 -40,-64 -62,-54 C-82,-46 -92,-30 -98,-12 Z', o) +
        sheen('M-72,-78 L-60,-64', 6) + sheen('M-34,-112 L-24,-84', 6) + sheen('M24,-112 L18,-84', 6) + strand('M60,-98 L50,-74') + strand('M92,-64 L76,-56');
    case 'parted': // centre parting, a little longer at the sides
      return path('M-100,14 C-118,-70 -60,-124 0,-120 C62,-124 118,-70 100,14 C96,-28 78,-56 44,-64 C22,-70 8,-78 0,-94 C-8,-78 -22,-70 -44,-64 C-78,-56 -96,-28 -100,14 Z', o) +
        sheen('M-12,-102 C-30,-96 -52,-88 -70,-72') + sheen('M14,-102 C34,-96 54,-88 72,-72', 5) + strand('M0,-94 L0,-118') + strand('M-84,-52 C-92,-36 -96,-16 -97,0') + strand('M84,-52 C92,-36 96,-16 97,0');
    case 'sides':  // bald on top, hair at the sides
      return path('M-97,-4 C-120,-18 -116,-70 -82,-68 C-88,-46 -90,-26 -97,-4 Z', o) + path('M97,-4 C120,-18 116,-70 82,-68 C88,-46 90,-26 97,-4 Z', o) +
        strand('M-104,-22 C-104,-38 -98,-52 -90,-60') + strand('M104,-22 C104,-38 98,-52 90,-60') + path('M-44,-74 q22,-16 48,-14', { stroke: 'rgba(255,255,255,0.55)', sw: 6 });
    case 'bob':    // fringe; the long part is drawn by hairBehind
      return path('M-100,8 C-114,-66 -62,-124 0,-120 C62,-124 114,-66 100,8 C92,-30 72,-54 40,-60 C8,-70 -38,-66 -62,-52 C-84,-38 -94,-14 -100,8 Z', o) +
        sheen('M-66,-84 C-36,-106 20,-110 62,-90') + strand('M-40,-62 C-10,-70 20,-68 44,-60');
    case 'bun':
      return sideburns(col) + path('M-98,-10 C-108,-84 -50,-120 0,-118 C54,-118 108,-82 98,-10 C88,-48 60,-66 0,-68 C-60,-66 -88,-48 -98,-10 Z', o) +
        sheen('M-62,-88 C-36,-106 10,-110 50,-98') + strand('M-70,-56 C-50,-74 -24,-84 0,-86') + strand('M70,-56 C50,-74 24,-84 0,-86');
    case 'cap': {   // baseball cap, peak toward the side the face is turned
      const s = face < 0 ? -1 : 1;
      return path('M-99,-30 C-100,-98 -50,-124 0,-122 C52,-124 100,-98 99,-30 Z', o) + path(`M${-99 * s},-30 L${99 * s},-30 C${132 * s},-30 ${154 * s},-20 ${154 * s},-8 L${56 * s},-12 Z`, { fill: tone(col, -0.18) }) +
        path('M0,-122 L0,-32', { stroke: lo, sw: 4, op: 0.5 }) + path('M-52,-112 C-58,-84 -60,-56 -58,-32', { stroke: lo, sw: 4, op: 0.5 }) + path('M52,-112 C58,-84 60,-56 58,-32', { stroke: lo, sw: 4, op: 0.5 }) + circle(0, -122, 7, { fill: tone(col, -0.2), sw: 4 });
    }
    case 'bald': default: return path('M-46,-72 q22,-16 50,-14', { stroke: 'rgba(255,255,255,0.55)', sw: 7 });
  }
}
function hairBack(style, col) {   // whole back of the head, for view:'back'
  const { o, hi, lo } = hairKit(col);
  const strands = path('M-40,-96 C-52,-50 -52,-10 -44,30', { stroke: lo, sw: 4, op: 0.5 }) + path('M0,-112 C-4,-60 -4,-10 0,40', { stroke: lo, sw: 4, op: 0.5 }) + path('M42,-96 C54,-50 54,-10 46,30', { stroke: lo, sw: 4, op: 0.5 }) + path('M-70,-70 C-50,-98 -10,-110 30,-104', { stroke: hi, sw: 7, op: 0.8 });
  if (style === 'bald') return path('M-46,-72 q22,-16 50,-14', { stroke: 'rgba(255,255,255,0.5)', sw: 7 });
  if (style === 'sides') return path('M-97,-10 C-116,10 -90,70 -40,84 C-10,92 10,92 40,84 C90,70 116,10 97,-10 C80,20 40,34 0,34 C-40,34 -80,20 -97,-10 Z', o) + path('M-60,40 L-56,66 M0,48 L0,80 M60,40 L56,66', { stroke: lo, sw: 4, op: 0.5 });
  if (style === 'bob') return path('M-106,70 C-132,-40 -78,-126 0,-122 C78,-126 132,-40 106,70 Z', o) + strands;
  if (style === 'curly') return circle(0, -10, 112, o) + circle(-70, -70, 40, o) + circle(70, -70, 40, o) + circle(0, -100, 44, o) + circle(0, -10, 100, { fill: col, stroke: 'none' }) + [[-50, -40, 14], [30, -60, 14], [-10, 10, 14], [56, 6, 12], [-60, 30, 12], [10, -100, 12]].map(([x, y, r]) => path(`M${x - r},${y} a${r},${r} 0 1 1 ${r},${r}`, { stroke: lo, sw: 4, op: 0.6 })).join('');
  if (style === 'bun') return circle(0, -124, 34, o) + path('M-99,20 C-118,-70 -56,-124 0,-120 C56,-124 118,-70 99,20 C70,60 -70,60 -99,20 Z', o) + strands;
  return path('M-99,20 C-118,-70 -56,-124 0,-120 C56,-124 118,-70 99,20 C70,60 -70,60 -99,20 Z', o) + strands;
}

// ---------------------------------------------------------------- face
function face(cfg, p) {
  const skin = cfg.skin || C.skin1;
  const fx = (p.face ?? 0) * 22 + (p.lookX ?? 0) * 6, fy = (p.lookY ?? 0) * 6;
  const ex = 31, ey = -6 + fy, blink = clamp(p.blink ?? 0), ry = lerp(12, 1.2, blink);
  const wide = p.wide ? 1.35 : 1;
  const mood = p.mood || 'neutral';
  let s = '';
  // nose: a small soft hook between and below the eyes
  const nx = fx * 1.25 + ((p.face ?? 0) >= 0 ? 2 : -2), ny = 16 + fy;
  s += path(`M${nx - 6},${ny} q${(p.face ?? 0) >= 0 ? 8 : 4},11 ${(p.face ?? 0) >= 0 ? 13 : 12},2`, { stroke: tone(skin, -0.42), sw: 5 });
  const eye = (sx) => {
    const cx = sx * ex + fx + (p.lookX ?? 0) * 3;
    if (p.eyes === 'closed' || blink > 0.85) return path(`M${cx - 11},${ey + 1} Q${cx},${ey + 8} ${cx + 11},${ey + 1}`, { sw: 5.5 });
    if (p.eyes === 'happy') return path(`M${cx - 12},${ey + 5} Q${cx},${ey - 11} ${cx + 12},${ey + 5}`, { sw: 6.5 });
    if (p.eyes === 'x') return line(cx - 9, ey - 9, cx + 9, ey + 9, { sw: 6 }) + line(cx - 9, ey + 9, cx + 9, ey - 9, { sw: 6 });
    return ellipse(cx, ey, 8.2 * wide, ry * wide, { fill: INK, stroke: 'none' }) +
      (blink < 0.3 ? circle(cx + 2.8, ey - 4.5, 2.8, { fill: '#fff', stroke: 'none' }) + circle(cx - 2.6, ey + 4.4, 1.4, { fill: 'rgba(255,255,255,0.55)', stroke: 'none' }) : '');
  };
  // glasses sit behind the pupils: frame, lens tint, a glint and arms to the ears
  if (cfg.glasses) {
    const round = cfg.glasses === 'round', gw = round ? 28 : 31, gh = round ? 28 : 22, gr = round ? 28 : 9;
    s += line(-ex - gw + fx, ey - 4, -94, ey - 12, { sw: 5 }) + line(ex + gw + fx, ey - 4, 94, ey - 12, { sw: 5 });
    for (const sx of [-1, 1]) {
      const x0 = sx * ex + fx - gw;
      s += rect(x0, ey - gh, gw * 2, gh * 2, { r: gr, fill: 'rgba(255,255,255,0.5)', sw: 6 });
      s += line(x0 + gw * 0.5, ey - gh + 7, x0 + gw * 0.25, ey - gh + 17, { stroke: 'rgba(255,255,255,0.95)', sw: 4 }) + line(x0 + gw * 0.82, ey - gh + 7, x0 + gw * 0.62, ey - gh + 15, { stroke: 'rgba(255,255,255,0.8)', sw: 3 });
    }
    s += path(`M${-ex + gw + fx},${ey - 3} q${ex - gw},-7 ${(ex - gw) * 2},0`, { sw: 6 });
  }
  s += eye(-1) + eye(1);
  // brows: mood sets the angle. angle > 0 = angry (inner ends down), < 0 = worried (inner ends up)
  const ang = p.brow ?? ({ angry: 9, determined: 6, worried: -9, sad: -11, surprised: 0, happy: -2, smug: 4, neutral: 0 })[mood] ?? 0;
  const lift = (p.browLift ?? ({ surprised: 12, worried: 5, sad: 3, happy: 4 })[mood] ?? 0) + (cfg.glasses ? 9 : 0);
  const bc = cfg.browColor || (lum(cfg.hairColor || INK) > 0.62 ? tone(cfg.hairColor, -0.45) : INK);
  for (const sx of [-1, 1]) {
    const cx = sx * ex + fx, by = ey - 26 - lift;
    s += path(`M${cx - 14 * sx},${by + ang} Q${cx},${by - 4 - Math.abs(ang) * 0.2} ${cx + 14 * sx},${by - ang}`, { stroke: bc, sw: 7 });
  }
  // mouth (a beard, if any, goes underneath it)
  const mx = fx * 1.1, my = 44 + fy, open = clamp(p.talk ?? 0);
  if (cfg.beard) { const hb = cfg.hairColor || INK; s += path('M-92,-4 C-92,62 -56,104 0,104 C56,104 92,62 92,-4 C84,18 62,22 40,20 C24,12 -24,12 -40,20 C-62,22 -84,18 -92,-4 Z', { fill: hb, sw: 5 }) + path('M-50,58 q6,14 2,26 M0,66 q4,12 0,24 M50,58 q-6,14 -2,26', { stroke: tone(hb, lum(hb) < 0.3 ? 0.4 : -0.3), sw: 4, op: 0.5 }) + ellipse(mx, my + 2, 30, 20, { fill: cfg.skin || C.skin1, stroke: 'none' }); }
  const mouth = p.mouth || ({ happy: 'smile', angry: 'frown', sad: 'frown', worried: 'wavy', surprised: 'o', determined: 'flat', smug: 'smirk', neutral: 'flat' })[mood] || 'flat';
  const cavity = (rx, ry2, cy) => ellipse(mx, cy, rx, ry2, { fill: '#5a1f24', sw: 5 }) +
    (ry2 > 9 ? flat(`M${mx - rx * 0.62},${cy + ry2 * 0.42} Q${mx},${cy + ry2 * 0.1} ${mx + rx * 0.62},${cy + ry2 * 0.42} Q${mx},${cy + ry2 * 1.02} ${mx - rx * 0.62},${cy + ry2 * 0.42} Z`, '#e0707c') : '') +
    (ry2 > 7 ? flat(`M${mx - rx * 0.7},${cy - ry2 * 0.5} Q${mx},${cy - ry2 * 1.02} ${mx + rx * 0.7},${cy - ry2 * 0.5} Q${mx},${cy - ry2 * 0.3} ${mx - rx * 0.7},${cy - ry2 * 0.5} Z`, '#fbf8f0') : '');
  if (open > 0.08) s += cavity(13 + open * 4, 4 + open * 15, my + 2);
  else if (mouth === 'smile') s += path(`M${mx - 19},${my - 5} Q${mx},${my + 17} ${mx + 19},${my - 5}`, { sw: 6 }) + path(`M${mx - 23},${my - 9} l5,5 M${mx + 23},${my - 9} l-5,5`, { sw: 4, op: 0.6 });
  else if (mouth === 'grin') s += path(`M${mx - 25},${my - 8} Q${mx},${my + 32} ${mx + 25},${my - 8} Z`, { fill: '#fbf8f0', sw: 5 }) + path(`M${mx - 20},${my + 2} Q${mx},${my + 8} ${mx + 20},${my + 2}`, { sw: 3, op: 0.4 });
  else if (mouth === 'frown') s += path(`M${mx - 17},${my + 8} Q${mx},${my - 9} ${mx + 17},${my + 8}`, { sw: 6 });
  else if (mouth === 'wavy') s += path(`M${mx - 18},${my + 2} q6,-9 12,0 t12,0 t12,0`, { sw: 5.5 });
  else if (mouth === 'o') s += cavity(9, 12, my + 2);
  else if (mouth === 'smirk') s += path(`M${mx - 14},${my + 2} Q${mx + 4},${my + 8} ${mx + 18},${my - 8}`, { sw: 6 }) + path(`M${mx + 20},${my - 13} l3,7`, { sw: 4, op: 0.6 });
  else if (mouth === 'gasp') s += cavity(16, 20, my + 6);
  else s += line(mx - 14, my, mx + 14, my, { sw: 6 });
  // extras
  const hc = cfg.hairColor || INK;
  if (cfg.moustache) s += path(`M${mx},${my - 20} C${mx - 10},${my - 26} ${mx - 26},${my - 20} ${mx - 28},${my - 8} C${mx - 16},${my - 10} ${mx - 8},${my - 10} ${mx},${my - 14} C${mx + 8},${my - 10} ${mx + 16},${my - 10} ${mx + 28},${my - 8} C${mx + 26},${my - 20} ${mx + 10},${my - 26} ${mx},${my - 20} Z`, { fill: hc, sw: 4 });
  if (p.sweat) s += path(`M${78},${-52 + (p.sweat * 30) % 30} q-10,17 0,24 q10,-7 0,-24 Z`, { fill: '#9fd3ee', sw: 4 }) + path(`M${74},${-38 + (p.sweat * 30) % 30} q-3,5 0,8`, { stroke: '#fff', sw: 3 });
  if (p.tear) s += path(`M${-ex + fx - 4},${ey + 16} q-8,16 0,22 q8,-6 0,-22 Z`, { fill: '#9fd3ee', sw: 4 });
  if (p.blush) s += ellipse(-54 + fx, 24, 14, 8, { fill: '#f0a090', stroke: 'none', op: 0.7 }) + ellipse(54 + fx, 24, 14, 8, { fill: '#f0a090', stroke: 'none', op: 0.7 });
  return s;
}

// ---------------------------------------------------------------- body + clothes
const BODY = 'M-76,-264 C-80,-298 -56,-307 -30,-307 L30,-307 C56,-307 80,-298 76,-264 L86,-130 C90,-94 68,-84 44,-84 L-44,-84 C-68,-84 -90,-94 -86,-130 Z';
function clothes(cfg) {
  const o = cfg.outfit || {}, col = o.color || C.blue, type = o.type || 'shirt';
  const lite = tone(col, 0.2), dark = tone(col, -0.22), seam = { sw: 4, stroke: tone(col, lum(col) < 0.25 ? 0.35 : -0.45), op: 0.75 };
  const btn = (x, y) => circle(x, y, 4.2, { fill: tone(col, lum(col) < 0.3 ? 0.45 : -0.5), stroke: 'none' });
  const [defs, id] = clipPathD(BODY);
  let in_ = '', over = '';     // in_ is clipped to the body shape, over is drawn on top of the outline
  if (type === 'shirt' || type === 'plaid') {
    if (type === 'plaid') {
      for (const x of [-66, -38, -10, 18, 46, 74]) in_ += flat(`M${x},-310 L${x + 12},-310 L${(x + 12) * 1.14},-80 L${x * 1.14},-80 Z`, 'rgba(0,0,0,0.13)');
      for (const y of [-272, -232, -192, -152, -112]) in_ += flat(`M-100,${y} H100 V${y + 13} H-100 Z`, 'rgba(0,0,0,0.13)');
      for (const y of [-256, -216, -176, -136, -96]) in_ += line(-100, y, 100, y, { stroke: 'rgba(255,255,255,0.3)', sw: 2.5 });
    }
    in_ += line(-7, -266, -7, -80, seam) + line(7, -266, 7, -80, seam);
    for (const y of [-240, -204, -168, -132, -98]) in_ += btn(0, y);
    in_ += path('M24,-226 h36 v24 q-18,10 -36,0 Z', seam) + line(24, -218, 60, -218, seam);
    over += path('M-34,-307 L-2,-266 L-30,-248 L-46,-292 Z', { fill: lite, sw: 5 }) + path('M34,-307 L2,-266 L30,-248 L46,-292 Z', { fill: lite, sw: 5 });
  } else if (type === 'suit') {
    in_ += path('M-30,-310 L0,-196 L30,-310 Z', { fill: o.shirt || '#fbf8f0', sw: 5 });
    in_ += path('M-11,-300 L11,-300 L8,-278 L-8,-278 Z', { fill: tone(o.tie || C.red, -0.15), sw: 4 }) + path('M-8,-278 L8,-278 L14,-216 L0,-198 L-14,-216 Z', { fill: o.tie || C.red, sw: 4 }) + line(-6, -256, 8, -244, { stroke: 'rgba(255,255,255,0.35)', sw: 4 }) + line(-9, -236, 10, -222, { stroke: 'rgba(255,255,255,0.35)', sw: 4 });
    in_ += path('M-30,-310 L-56,-262 L-30,-246 L0,-196 Z', { fill: lite, sw: 5 }) + path('M30,-310 L56,-262 L30,-246 L0,-196 Z', { fill: lite, sw: 5 });
    in_ += line(0, -196, 0, -80, seam) + btn(9, -164) + btn(9, -130);
    in_ += path('M30,-232 h30', seam) + path('M34,-232 l8,-14 l8,10 l6,-10 l2,14 Z', { fill: '#fbf8f0', sw: 3 });
    in_ += path('M-66,-140 h30', seam) + path('M36,-140 h30', seam);
  } else if (type === 'jacket') { // open leather jacket over a tee
    const tee = o.shirt || '#3b3a44';
    in_ += path('M-26,-310 L-20,-80 L20,-80 L26,-310 Z', { fill: tee, sw: 5 }) + path('M-22,-302 Q0,-282 22,-302', { stroke: tone(tee, 0.3), sw: 4 });
    in_ += path('M-26,-310 L-56,-268 L-36,-246 L-21,-184 Z', { fill: lite, sw: 5 }) + path('M26,-310 L56,-268 L36,-246 L21,-184 Z', { fill: lite, sw: 5 });
    in_ += line(-20, -184, -19, -80, { stroke: '#a9a9b4', sw: 4, dash: '3 7' }) + line(20, -184, 19, -80, { stroke: '#a9a9b4', sw: 4, dash: '3 7' });
    in_ += path('M-68,-150 L-40,-142', { sw: 5, stroke: tone(col, 0.45) }) + circle(-40, -142, 4, { fill: '#a9a9b4', sw: 2 }) + path('M68,-150 L40,-142', { sw: 5, stroke: tone(col, 0.45) }) + circle(40, -142, 4, { fill: '#a9a9b4', sw: 2 });
    in_ += path('M-74,-280 q16,12 34,8', seam) + path('M74,-280 q-16,12 -34,8', seam);
    in_ += path('M-66,-248 q-6,54 2,96', { stroke: 'rgba(255,255,255,0.2)', sw: 7 }) + path('M-84,-104 H84', seam);
  } else if (type === 'hoodie') {
    in_ += path('M-42,-310 Q0,-250 42,-310', { fill: tone(col, -0.3), sw: 5 });
    in_ += line(-14, -276, -17, -226, { sw: 5, stroke: '#fbf8f0' }) + line(14, -276, 17, -226, { sw: 5, stroke: '#fbf8f0' }) + circle(-17, -224, 5, { fill: '#fbf8f0', sw: 3 }) + circle(17, -224, 5, { fill: '#fbf8f0', sw: 3 });
    in_ += path('M-46,-156 L46,-156 L54,-108 L-54,-108 Z', { fill: dark, sw: 4 }) + path('M-30,-156 L-38,-108 M30,-156 L38,-108', seam);
    in_ += flat('M-100,-98 H100 V-80 H-100 Z', 'rgba(0,0,0,0.14)') + line(-90, -98, 90, -98, seam);
  } else if (type === 'tee') {
    in_ += path('M-32,-310 Q0,-274 32,-310 Z', { fill: tone(cfg.skin || C.skin1, -0.06), sw: 5 }) + path('M-38,-308 Q0,-264 38,-308', seam);
    if (o.print !== false) in_ += circle(0, -200, 26, { fill: tone(col, 0.3), sw: 4 }) + path('M-12,-200 l8,10 l16,-20', { sw: 5, stroke: tone(col, -0.4) });
    in_ += line(-90, -96, 90, -96, seam);
  } else if (type === 'dress') {
    in_ += path('M-32,-310 Q0,-270 32,-310 Z', { fill: tone(cfg.skin || C.skin1, -0.06), sw: 5 });
    in_ += flat('M-100,-178 H100 V-160 H-100 Z', dark) + line(-100, -178, 100, -178, seam) + line(-100, -160, 100, -160, seam) + rect(-10, -180, 20, 22, { r: 4, fill: tone(col, 0.4), sw: 3 });
    in_ += path('M-50,-158 q-6,40 -4,76 M0,-158 v76 M50,-158 q6,40 4,76', seam);
  } else if (type === 'apron') {
    in_ += path('M-34,-307 L-2,-266 L-30,-248 L-46,-292 Z', { fill: lite, sw: 5 }) + path('M34,-307 L2,-266 L30,-248 L46,-292 Z', { fill: lite, sw: 5 });
    in_ += path('M-42,-252 L42,-252 L54,-80 L-54,-80 Z', { fill: o.apron || '#fbf8f0', sw: 5 }) + path('M-28,-306 L-42,-252 M28,-306 L42,-252', { sw: 6, stroke: o.apron || '#fbf8f0' });
    in_ += path('M-26,-170 h52 v40 q-26,12 -52,0 Z', { sw: 4, op: 0.6 }) + line(0, -170, 0, -126, { sw: 3, op: 0.4 });
  }
  if (o.badge) in_ += rect(26, -236, 36, 24, { r: 4, fill: '#fbf8f0', sw: 3 }) + line(32, -228, 56, -228, { sw: 3, op: 0.5 }) + line(32, -220, 50, -220, { sw: 3, op: 0.5 });
  // shadow side (light comes from the left) and a soft shadow under the chin
  in_ += flat('M36,-312 C56,-220 56,-150 34,-78 L110,-78 L110,-312 Z', 'rgba(0,0,0,0.13)') + ellipse(0, -300, 64, 15, { fill: 'rgba(0,0,0,0.2)', stroke: 'none' });
  return path(BODY, { fill: col }) + defs + `<g clip-path="url(#${id})">${in_}</g>` + path(BODY) + over;
}

// arm: one thick ink line from the shoulder that simply ends, with no drawn hand (the owner's choice,
// matching the reference videos). A loose two-bone solve decides where the elbow bulges: outward and a
// little downward, more the closer the hand point is to the shoulder.
export const ARM_W = 12;
function arm(side, hand, cfg, bend) {
  const sx = side * SH[0], sy = SH[1], hx = hand[0], hy = hand[1];
  const dx = hx - sx, dy = hy - sy, len = Math.hypot(dx, dy) || 1, L = 104;
  const d = Math.min(len, 2 * L - 2), h = Math.sqrt(L * L - (d / 2) * (d / 2)) * 0.95 * (bend ?? 1);
  let px = -dy / len, py = dx / len;
  if (px * side + py * 0.6 < 0) { px = -px; py = -py; }
  const cx = (sx + hx) / 2 + px * h, cy = (sy + hy) / 2 + py * h;
  return path(`M${sx},${sy} Q${cx},${cy} ${hx},${hy}`, { sw: ARM_W });
}
const ARM_PRESETS = {
  down: s => [s * 96, -132], hip: s => [s * 80, -150], up: s => [s * 132, -400], cheer: s => [s * 112, -452],
  point: s => [s * 176, -276], out: s => [s * 160, -214], chin: s => [s * 36, -306], head: s => [s * 86, -420],
  phone: s => [s * 84, -356], table: s => [s * 104, -196], chest: s => [s * 14, -206], cross: s => [-s * 36, -196],
  shrug: s => [s * 138, -268], wave: s => [s * 150, -410], forward: s => [s * 70, -230], face: s => [s * 44, -346],
};
export function handPos(side, a) { return typeof a === 'string' ? ARM_PRESETS[a](side) : (a || ARM_PRESETS.down(side)); }

// legs: ink lines like the arms, ending in small drawn shoes
function legs(cfg, p) {
  const o = cfg.outfit || {}, type = o.type || 'shirt';
  const shoe = cfg.shoeColor || (type === 'suit' || type === 'jacket' ? '#3a3942' : '#f1ede2');
  const sole = lum(shoe) > 0.5 ? '#b9b3a6' : '#77767e';
  const shoeAt = (x, s) => path(`M${x - s * 13},-20 L${x + s * 8},-20 C${x + s * 30},-20 ${x + s * 41},-10 ${x + s * 40},0 L${x - s * 13},0 Z`, { fill: shoe, sw: 6 }) +
    flat(`M${x - s * 10},-6 L${x + s * 37},-6 L${x + s * 37},-3 L${x - s * 10},-3 Z`, sole);
  let s = '';
  if (p.legs === 'sit') {
    for (const k of [-1, 1]) s += path(`M${k * 30},-96 L${k * 60},-76 L${k * 60},-16`, { sw: ARM_W }) + shoeAt(k * 60, k);
  } else {
    const st = p.stride || 0;
    for (const k of [-1, 1]) { const fx = k * (30 + st * 26); s += path(`M${k * 28},-96 Q${k * 30 + (fx - k * 30) * 0.4},-56 ${fx},-16`, { sw: ARM_W }) + shoeAt(fx, k); }
  }
  return s;
}

/**
 * person(cfg, pose) -> svg string, origin at the feet.
 * cfg : { skin, hair, hairColor, glasses:'rect'|'round'|false, moustache, beard, legColor, shoeColor,
 *         outfit:{type:'shirt'|'suit'|'jacket'|'hoodie'|'tee'|'dress'|'apron'|'plaid', color, sleeve, shirt, tie, badge, print} }
 * pose: { view:'front'|'back', face:-1..1 (turn), lookX, lookY, mood, mouth, talk:0..1, blink:0..1, eyes, wide,
 *         armL, armR (preset name or [x,y]), bendL, bendR, legs:true|false|'sit', stride, tilt (deg), bob (px), lean (deg),
 *         breath (0..1), sweat, tear, blush, shadow:false, holdL, holdR (svg drawn at the end of that arm, under the arm line) }
 */
export function person(cfg = {}, p = {}) {
  const skin = cfg.skin || C.skin1, hc = cfg.hairColor || INK, back = p.view === 'back';
  const lean = p.lean || 0, bob = p.bob || 0, tilt = p.tilt || 0, br = 1 + (p.breath ?? 0) * 0.012;
  const style = cfg.hair || 'short';
  let s = '';
  if (p.shadow !== false && p.legs !== false) s += ellipse(0, 4, 100, 15, { fill: C.shadow, stroke: 'none' });
  if (p.legs !== false) s += legs(cfg, p);
  const aL = handPos(-1, p.armL), aR = handPos(1, p.armR);
  const upper = [];
  // hood sits behind the head
  if ((cfg.outfit || {}).type === 'hoodie') upper.push(path('M-72,-296 C-96,-330 -64,-352 0,-348 C64,-352 96,-330 72,-296 Z', { fill: tone(cfg.outfit.color || C.blue, -0.14) }));
  upper.push(`<g transform="translate(0 -84) scale(1 ${br}) translate(0 84)">${clothes(cfg)}</g>`);
  if (p.holdL) upper.push(at({ x: aL[0], y: aL[1] }, p.holdL));
  if (p.holdR) upper.push(at({ x: aR[0], y: aR[1] }, p.holdR));
  upper.push(arm(-1, aL, cfg, p.bendL), arm(1, aR, cfg, p.bendR));
  // head
  const ear = (k) => ellipse(k * 95, 6, 13, 18, { fill: skin, sw: 6 }) + path(`M${k * 98},-2 q${k * 6},8 ${-k * 2},14`, { stroke: tone(skin, -0.4), sw: 4 });
  const shade = flat('M0,-96 A96,96 0 0 1 0,96 A66,96 0 0 0 0,-96 Z', tone(skin, -0.5), 0.2);      // crescent on the right
  let head = back ? '' : hairBehind(style, hc);
  head += ear(-1) + ear(1) + circle(0, 0, HEAD_R, { fill: skin }) + shade;
  if (back) head += hairBack(style, hc);
  else head += flat('M-58,74 Q0,104 58,74 Q0,92 -58,74 Z', tone(skin, -0.5), 0.14) + face(cfg, p) + hairFront(style, hc, p.face ?? 0);
  upper.push(`<g transform="translate(0 ${NECK_Y + bob}) rotate(${tilt}) translate(0 ${HEAD_Y - NECK_Y})">${head}</g>`);
  s += `<g transform="translate(0 -88) rotate(${lean}) translate(0 ${88 + bob * 0.4})">${upper.join('')}</g>`;
  return s;
}

// ---- life: blink + talk helpers so characters never sit frozen ----
// blink(t, seed): 0..1, a quick blink every ~2.5-4.5 s
export function blink(t, seed = 0) {
  const period = 2.6 + rnd(seed + 1) * 1.9, ph = (t + rnd(seed + 2) * period) % period, d = 0.16;
  return ph < d ? Math.sin((ph / d) * Math.PI) : 0;
}
// talk(t): mouth openness 0..1 that looks like syllables (use while a character is "speaking")
export function talk(t, seed = 0) {
  const a = Math.abs(Math.sin(t * 13.5 + seed)) * 0.75 + Math.abs(Math.sin(t * 7.3 + seed * 2.1)) * 0.45;
  return clamp(a - 0.22) * (Math.sin(t * 3.1 + seed) > -0.75 ? 1 : 0.1);
}
// idle(t, seed): spread into a pose for breathing + blinking + the tiniest head sway
export function idle(t, seed = 0) {
  return { blink: blink(t, seed), breath: Math.sin(t * 2.2 + seed * 3), tilt: Math.sin(t * 0.9 + seed * 5) * 1.2, bob: Math.sin(t * 2.2 + seed * 3) * 1.5 };
}

// speech bubble with a tail. (x,y) = centre of bubble, tail points to (tx,ty). Text may contain \n.
export function bubble(str, x, y, o = {}) {
  const size = o.size || 54, lines = String(str).split('\n');
  const w = o.w || Math.max(...lines.map(l => l.length)) * size * 0.43 + 70, h = o.h || lines.length * size * 1.05 + 46;
  const tx = o.tx ?? x, ty = o.ty ?? y + h / 2 + 70, fill = o.fill || '#fffdf6';
  const bx = clamp(tx, x - w / 2 + 50, x + w / 2 - 50), below = ty > y;
  const ey = below ? y + h / 2 - 4 : y - h / 2 + 4;
  let s = '';
  if (o.thought) {
    s += rect(x - w / 2, y - h / 2, w, h, { r: h / 2, fill });
    s += circle(lerp(bx, tx, 0.35), lerp(ey, ty, 0.4), 16, { fill }) + circle(lerp(bx, tx, 0.75), lerp(ey, ty, 0.8), 9, { fill });
  } else {
    s += rect(x - w / 2, y - h / 2, w, h, { r: 34, fill });
    s += path(`M${bx - 26},${ey} L${tx},${ty} L${bx + 26},${ey}`, { fill }) + line(bx - 22, ey, bx + 22, ey, { stroke: fill, sw: 9 });
  }
  s += textBlock(str, x, y + size * 0.3, { size, font: o.font || 'hand', weight: 700, fill: o.color || INK });
  return s;
}
// name tag with a little arrow, like "↑ Curtis": label under/over a character
export function nameTag(str, x, y, o = {}) {
  const size = o.size || 46;
  return txt(str, x, y, { size, font: 'hand', weight: 700, fill: o.fill || '#fff', outline: INK, ow: 9 });
}
