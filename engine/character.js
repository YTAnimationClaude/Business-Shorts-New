// The house character rig: a "bean" person. Round head, bean body, noodle arms with mitten hands,
// stick legs. One function draws everybody; looks differ by config (skin, hair, glasses, outfit).
// Local origin = the point on the floor between the feet. Up is negative y. Standing height ~470.
import { C, INK, path, circle, ellipse, line, rect, at, clamp, lerp, rnd } from './core.js';

const HEAD_Y = -372, HEAD_R = 96, NECK_Y = -288;
const SH = [72, -258];          // shoulder (mirrored for the left arm)

// ---- hair. Drawn relative to the head centre (0,0), head radius 96. ----
function hairFront(style, col, face) {
  const f = face * 10, o = { fill: col };
  switch (style) {
    case 'side':   // side-swept fringe
      return path(`M-99,-4 C-116,-80 -56,-126 10,-120 C76,-116 114,-66 99,2 C96,-22 86,-40 70,-50 C40,-22 -24,-26 -62,-66 C-80,-52 -94,-30 -99,-4 Z`, o) +
        path(`M-62,-66 C-40,-92 -6,-102 30,-98`, { sw: 5, stroke: 'rgba(255,255,255,0.22)' });
    case 'short':  // neat short crop: a thin cap with a side parting and a high hairline
      return path(`M-97,-18 C-110,-86 -54,-124 0,-121 C56,-124 110,-86 97,-18 C93,-48 82,-68 60,-80 C34,-94 0,-94 -26,-82 C-42,-90 -62,-84 -76,-66 C-88,-52 -94,-36 -97,-18 Z`, o) +
        path(`M-26,-82 C-18,-96 -4,-106 14,-110`, { sw: 4, stroke: 'rgba(255,255,255,0.25)' });
    case 'curly': { // cloud of curls
      let d = 'M-100,-6 ';
      const pts = [[-116, -48], [-96, -98], [-48, -128], [6, -134], [58, -122], [100, -88], [114, -40], [100, -6]];
      let prev = [-100, -6];
      for (const p of pts) { const mx = (prev[0] + p[0]) / 2, my = (prev[1] + p[1]) / 2; const nx = mx * 1.22, ny = my * 1.22 - 6; d += `Q${nx},${ny} ${p[0]},${p[1]} `; prev = p; }
      d += 'C86,-40 62,-58 30,-56 C4,-66 -30,-62 -52,-52 C-76,-46 -90,-30 -100,-6 Z';
      return path(d, o);
    }
    case 'spiky':
      return path(`M-98,-12 L-112,-62 L-82,-70 L-84,-112 L-46,-98 L-28,-138 L0,-104 L32,-140 L46,-100 L86,-112 L82,-68 L112,-58 L98,-12 C88,-46 60,-62 30,-60 C0,-68 -40,-64 -62,-54 C-82,-46 -92,-30 -98,-12 Z`, o);
    case 'parted': // centre parting, a little longer at the sides
      return path(`M-100,10 C-116,-70 -60,-122 0,-118 C62,-122 116,-70 100,10 C96,-30 78,-56 44,-64 C22,-70 8,-78 0,-94 C-8,-78 -22,-70 -44,-64 C-78,-56 -96,-30 -100,10 Z`, o);
    case 'sides':  // bald on top, hair at the sides
      return path(`M-97,-6 C-116,-22 -112,-66 -84,-64 C-88,-44 -90,-26 -97,-6 Z`, o) + path(`M97,-6 C116,-22 112,-66 84,-64 C88,-44 90,-26 97,-6 Z`, o);
    case 'bob':    // long bob falling to the jaw
      return path(`M-104,58 C-128,-40 -78,-124 0,-120 C78,-124 128,-40 104,58 C92,58 86,40 88,10 C88,-28 66,-56 34,-62 C4,-70 -40,-66 -62,-54 C-84,-40 -90,-10 -88,14 C-86,42 -92,58 -104,58 Z`, o);
    case 'bun':
      return circle(0, -122, 30, o) + path(`M-98,-10 C-108,-84 -50,-120 0,-118 C54,-118 108,-82 98,-10 C88,-48 60,-66 0,-68 C-60,-66 -88,-48 -98,-10 Z`, o);
    case 'cap':    // baseball cap, peak forward
      return path(`M-99,-30 C-100,-96 -50,-122 0,-120 C52,-122 100,-96 99,-30 Z`, o) + path(`M${-99},-30 L${99 + 0},-30 ${face >= 0 ? 'C130,-30 150,-20 150,-10 L60,-12' : ''}`, o) +
        (face < 0 ? path(`M-99,-30 C-130,-30 -150,-20 -150,-10 L-60,-12`, o) : '');
    case 'bald': default: return '';
  }
}
function hairBack(style, col) {
  // whole back of the head, for view:'back'
  const o = { fill: col };
  if (style === 'bald') return '';
  if (style === 'sides') return path(`M-97,-10 C-116,10 -90,70 -40,84 C-10,92 10,92 40,84 C90,70 116,10 97,-10 C80,20 40,34 0,34 C-40,34 -80,20 -97,-10 Z`, o);
  if (style === 'bob') return path(`M-104,70 C-130,-40 -78,-124 0,-120 C78,-124 130,-40 104,70 Z`, o);
  if (style === 'curly') return circle(0, -10, 112, o) + circle(-70, -70, 40, o) + circle(70, -70, 40, o) + circle(0, -100, 44, o) + circle(0, -10, 100, { fill: col, stroke: 'none' });
  return path(`M-99,20 C-118,-70 -56,-124 0,-120 C56,-124 118,-70 99,20 C70,60 -70,60 -99,20 Z`, o);
}

// ---- face ----
function face(cfg, p) {
  const fx = (p.face ?? 0) * 22 + (p.lookX ?? 0) * 6, fy = (p.lookY ?? 0) * 6;
  const ex = 31, ey = -6 + fy, blink = clamp(p.blink ?? 0), ry = lerp(11, 1.2, blink);
  const wide = p.wide ? 1.35 : 1;
  let s = '';
  // eyes
  const eye = (sx) => {
    const cx = sx * ex + fx + (p.lookX ?? 0) * 3;
    if (p.eyes === 'closed' || blink > 0.85) return path(`M${cx - 10},${ey + 1} Q${cx},${ey + 7} ${cx + 10},${ey + 1}`, { sw: 5 });
    if (p.eyes === 'happy') return path(`M${cx - 11},${ey + 4} Q${cx},${ey - 10} ${cx + 11},${ey + 4}`, { sw: 6 });
    if (p.eyes === 'x') return line(cx - 9, ey - 9, cx + 9, ey + 9, { sw: 6 }) + line(cx - 9, ey + 9, cx + 9, ey - 9, { sw: 6 });
    return ellipse(cx, ey, 7.5 * wide, ry * wide, { fill: INK, stroke: 'none' }) + (blink < 0.3 ? circle(cx + 2.5, ey - 4, 2.4, { fill: '#fff', stroke: 'none' }) : '');
  };
  // glasses sit behind the pupils
  if (cfg.glasses) {
    const gw = cfg.glasses === 'round' ? 27 : 30, gh = cfg.glasses === 'round' ? 27 : 21, gr = cfg.glasses === 'round' ? 27 : 9;
    for (const sx of [-1, 1]) s += rect(sx * ex + fx - gw, ey - gh, gw * 2, gh * 2, { r: gr, fill: 'rgba(255,255,255,0.55)', sw: 5 });
    s += line(-ex + gw + fx, ey - 2, ex - gw + fx, ey - 2, { sw: 5 });
  }
  s += eye(-1) + eye(1);
  // brows: mood sets the angle. angle>0 = angry (inner ends down), <0 = worried (inner ends up)
  const mood = p.mood || 'neutral';
  const ang = p.brow ?? ({ angry: 9, determined: 6, worried: -9, sad: -11, surprised: 0, happy: -2, smug: 4, neutral: 0 })[mood] ?? 0;
  const lift = (p.browLift ?? ({ surprised: 12, worried: 5, sad: 3, happy: 4 })[mood] ?? 0) + (cfg.glasses ? 9 : 0);
  for (const sx of [-1, 1]) {
    const cx = sx * ex + fx, by = ey - 25 - lift;
    s += line(cx - 13 * sx, by + ang, cx + 13 * sx, by - ang, { sw: 6 });
  }
  // mouth
  const mx = fx * 1.1, my = 42 + fy, open = clamp(p.talk ?? 0);
  const mouth = p.mouth || ({ happy: 'smile', angry: 'frown', sad: 'frown', worried: 'wavy', surprised: 'o', determined: 'flat', smug: 'smirk', neutral: 'flat' })[mood] || 'flat';
  if (open > 0.08) {
    s += ellipse(mx, my + 2, 13 + open * 4, 4 + open * 15, { fill: '#5a1f24', sw: 5 });
  } else if (mouth === 'smile') s += path(`M${mx - 18},${my - 4} Q${mx},${my + 16} ${mx + 18},${my - 4}`, { sw: 6 });
  else if (mouth === 'grin') s += path(`M${mx - 24},${my - 8} Q${mx},${my + 30} ${mx + 24},${my - 8} Z`, { fill: '#fff', sw: 5 });
  else if (mouth === 'frown') s += path(`M${mx - 17},${my + 8} Q${mx},${my - 9} ${mx + 17},${my + 8}`, { sw: 6 });
  else if (mouth === 'wavy') s += path(`M${mx - 18},${my + 2} q6,-9 12,0 t12,0 t12,0`, { sw: 5 });
  else if (mouth === 'o') s += ellipse(mx, my + 2, 9, 12, { fill: '#5a1f24', sw: 5 });
  else if (mouth === 'smirk') s += path(`M${mx - 14},${my + 2} Q${mx + 4},${my + 8} ${mx + 18},${my - 8}`, { sw: 6 });
  else if (mouth === 'gasp') s += ellipse(mx, my + 6, 16, 20, { fill: '#5a1f24', sw: 5 });
  else s += line(mx - 14, my, mx + 14, my, { sw: 6 });
  // extras
  if (cfg.moustache) s += path(`M${mx - 22},${my - 12} Q${mx},${my - 24} ${mx + 22},${my - 12} Q${mx},${my - 6} ${mx - 22},${my - 12} Z`, { fill: cfg.hairColor || INK, sw: 4 });
  if (cfg.beard) s += path(`M-74,34 C-60,96 60,96 74,34 C50,62 -50,62 -74,34 Z`, { fill: cfg.hairColor || INK, sw: 5 });
  if (p.sweat) s += path(`M${78},${-52 + (p.sweat * 30) % 30} q-9,16 0,22 q9,-6 0,-22 Z`, { fill: '#9fd3ee', sw: 4 });
  if (p.tear) s += path(`M${-ex + fx - 4},${ey + 16} q-8,16 0,22 q8,-6 0,-22 Z`, { fill: '#9fd3ee', sw: 4 });
  if (p.blush) s += ellipse(-52 + fx, 22, 13, 8, { fill: '#f0a090', stroke: 'none', op: 0.7 }) + ellipse(52 + fx, 22, 13, 8, { fill: '#f0a090', stroke: 'none', op: 0.7 });
  return s;
}

// ---- body + clothes ----
const BODY = 'M-70,-266 C-74,-300 -52,-304 -30,-304 L30,-304 C52,-304 74,-300 70,-266 L84,-128 C88,-92 66,-84 44,-84 L-44,-84 C-66,-84 -88,-92 -84,-128 Z';
function clothes(cfg) {
  const o = cfg.outfit || {}, col = o.color || C.blue, type = o.type || 'shirt';
  let s = path(BODY, { fill: col });
  if (type === 'shirt') {
    s += path('M-26,-300 L0,-262 L26,-300', { sw: 5 }) + line(0, -262, 0, -90, { sw: 4, op: 0.55 });
    for (const y of [-232, -196, -160, -124]) s += circle(0, y, 3.6, { fill: INK, stroke: 'none', op: 0.6 });
  } else if (type === 'suit') {
    s += path('M-30,-302 L0,-200 L30,-302 Z', { fill: o.shirt || '#fbf8f0', sw: 5 });
    s += path('M-9,-290 L9,-290 L7,-272 L13,-216 L0,-200 L-13,-216 L-7,-272 Z', { fill: o.tie || C.red, sw: 4 });
    s += path('M-30,-302 L-46,-250 L-22,-246 L0,-200', { sw: 5 }) + path('M30,-302 L46,-250 L22,-246 L0,-200', { sw: 5 });
    s += line(0, -200, 0, -90, { sw: 4, op: 0.6 }) + circle(8, -160, 3.6, { fill: INK, stroke: 'none' }) + circle(8, -128, 3.6, { fill: INK, stroke: 'none' });
  } else if (type === 'jacket') { // open jacket over a tee
    s += path('M-24,-303 L-18,-86 L18,-86 L24,-303 Z', { fill: o.shirt || '#3b3a44', sw: 5 });
    s += path('M-24,-303 L-48,-262 L-30,-246 L-20,-180', { sw: 5 }) + path('M24,-303 L48,-262 L30,-246 L20,-180', { sw: 5 });
    s += line(-60, -150, -36, -146, { sw: 4, op: 0.6 }) + line(60, -150, 36, -146, { sw: 4, op: 0.6 });
  } else if (type === 'hoodie') {
    s += path('M-40,-300 Q0,-250 40,-300', { sw: 5 }) + line(-12, -272, -14, -230, { sw: 4 }) + line(12, -272, 14, -230, { sw: 4 });
    s += path('M-40,-150 L40,-150 L46,-108 L-46,-108 Z', { sw: 4, op: 0.6 });
  } else if (type === 'tee') {
    s += path('M-28,-303 Q0,-276 28,-303', { sw: 5 });
  } else if (type === 'dress') {
    s += path('M-28,-303 Q0,-276 28,-303', { sw: 5 }) + path('M-80,-150 Q0,-136 80,-150', { sw: 4, op: 0.6 });
  } else if (type === 'apron') {
    s += path('M-40,-250 L40,-250 L52,-86 L-52,-86 Z', { fill: o.apron || '#fbf8f0', sw: 5 }) + path('M-26,-300 L-40,-250 M26,-300 L40,-250', { sw: 5 });
  } else if (type === 'plaid') {
    s += path('M-26,-300 L0,-262 L26,-300', { sw: 5 });
    for (const x of [-48, -16, 16, 48]) s += line(x, -296, x * 1.16, -90, { sw: 3, op: 0.35 });
    for (const y of [-250, -205, -160, -115]) s += line(-82, y, 82, y, { sw: 3, op: 0.35 });
  }
  if (o.badge) s += rect(26, -236, 34, 22, { r: 4, fill: '#fbf8f0', sw: 3 });
  return s;
}

// arm: a soft noodle from shoulder to hand. A loose two-bone solve decides where the elbow bulges:
// outward and a little downward, more the closer the hand is to the shoulder.
function arm(side, hand, cfg, bend) {
  const sx = side * SH[0], sy = SH[1], hx = hand[0], hy = hand[1];
  const dx = hx - sx, dy = hy - sy, len = Math.hypot(dx, dy) || 1, L = 104;
  const d = Math.min(len, 2 * L - 2), h = Math.sqrt(L * L - (d / 2) * (d / 2)) * 0.95 * (bend ?? 1);
  let px = -dy / len, py = dx / len;
  if (px * side + py * 0.6 < 0) { px = -px; py = -py; }
  const cx = (sx + hx) / 2 + px * h, cy = (sy + hy) / 2 + py * h;
  const sleeve = (cfg.outfit && cfg.outfit.sleeve) || (cfg.outfit && cfg.outfit.color) || C.blue;
  return path(`M${sx},${sy} Q${cx},${cy} ${hx},${hy}`, { sw: 25 }) + path(`M${sx},${sy} Q${cx},${cy} ${hx},${hy}`, { sw: 13, stroke: sleeve }) +
    circle(hx, hy, 15, { fill: cfg.skin || C.skin1, sw: 6 });
}
const ARM_PRESETS = {
  down: s => [s * 96, -132], hip: s => [s * 80, -150], up: s => [s * 132, -400], cheer: s => [s * 112, -452],
  point: s => [s * 176, -276], out: s => [s * 160, -214], chin: s => [s * 36, -306], head: s => [s * 86, -420],
  phone: s => [s * 84, -356], table: s => [s * 104, -196], chest: s => [s * 14, -206], cross: s => [-s * 36, -196],
  shrug: s => [s * 138, -268], wave: s => [s * 150, -410], forward: s => [s * 70, -230], face: s => [s * 44, -346],
};
export function handPos(side, a) { return typeof a === 'string' ? ARM_PRESETS[a](side) : (a || ARM_PRESETS.down(side)); }

/**
 * person(cfg, pose) -> svg string, origin at the feet.
 * cfg : { skin, hair, hairColor, glasses:'rect'|'round'|false, moustache, beard,
 *         outfit:{type:'shirt'|'suit'|'jacket'|'hoodie'|'tee'|'dress'|'apron'|'plaid', color, sleeve, shirt, tie}, legColor }
 * pose: { view:'front'|'back', face:-1..1 (turn), lookX, lookY, mood, mouth, talk:0..1, blink:0..1, eyes, wide,
 *         armL, armR (preset name or [x,y]), bendL, bendR, legs:true|false|'sit', tilt (deg), bob (px), lean (deg),
 *         breath (0..1), sweat, tear, blush, shadow:false, holdL, holdR (svg drawn at the hand, under the mitten) }
 */
export function person(cfg = {}, p = {}) {
  const skin = cfg.skin || C.skin1, hc = cfg.hairColor || INK, back = p.view === 'back';
  const lean = p.lean || 0, bob = p.bob || 0, tilt = p.tilt || 0, br = 1 + (p.breath ?? 0) * 0.012;
  let s = '';
  if (p.shadow !== false && p.legs !== false) s += ellipse(0, 4, 104, 16, { fill: C.shadow, stroke: 'none' });
  // legs
  if (p.legs !== false) {
    const lc = { sw: 11 };
    if (p.legs === 'sit') {
      s += path('M-30,-92 L-58,-70 L-58,0 L-84,0', lc) + path('M30,-92 L58,-70 L58,0 L84,0', lc);
    } else {
      const st = p.stride || 0; // -1..1 walk cycle
      s += path(`M-28,-92 L${-30 - st * 26},0 L${-56 - st * 26},0`, lc) + path(`M28,-92 L${30 + st * 26},0 L${56 + st * 26},0`, lc);
    }
  }
  const aL = handPos(-1, p.armL), aR = handPos(1, p.armR);
  const upper = [];
  // arms that reach across the body are drawn in front, others behind... simple rule: draw both in front of body, behind head
  upper.push(`<g transform="translate(0 -84) scale(1 ${br}) translate(0 84)">${clothes(cfg)}</g>`);
  if (p.holdL) upper.push(at({ x: aL[0], y: aL[1] }, p.holdL));
  if (p.holdR) upper.push(at({ x: aR[0], y: aR[1] }, p.holdR));
  upper.push(arm(-1, aL, cfg, p.bendL), arm(1, aR, cfg, p.bendR));
  // head
  let head = '';
  if (back) {
    head += circle(0, 0, HEAD_R, { fill: skin }) + hairBack(cfg.hair || 'short', hc);
    if (cfg.hair !== 'bald' && cfg.hair !== 'sides') head += '';
    head += path('M-97,8 C-108,10 -110,34 -96,32', { fill: skin, sw: 5 }) + path('M97,8 C108,10 110,34 96,32', { fill: skin, sw: 5 });
  } else {
    if (cfg.hair === 'bob' || cfg.hair === 'curly') head += '';
    head += circle(0, 0, HEAD_R, { fill: skin });
    head += face(cfg, p);
    head += hairFront(cfg.hair || 'short', hc, p.face ?? 0);
  }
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
import { textBlock, text as txt } from './core.js';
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
