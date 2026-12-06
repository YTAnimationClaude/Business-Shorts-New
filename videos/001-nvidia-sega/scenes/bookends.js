// Bookends of "How Sega Saved Nvidia": the opening hook (L1), the launch (L9) and the ending that
// loops back to frame 0 (L10). Six shots: hookTop, hookCliff, payroll, million, motto, loop.
import { W, H, C, INK, cam, at, tween, ramp, keys, pop, popInOut, shake, wob, rnd, ease, clamp, lerp, rays, bg, rect, circle, ellipse, line, path, poly, flat, text } from '../../../engine/core.js';
import { person, idle, talk } from '../../../engine/character.js';
import { room, windowPane } from '../../../engine/props/basics.js';
import { MONEY, bill, coin, coinStack, goldBar, moneyBag, moneyMountain, safe, payrollGauge, cashRegister, tallyBoard } from '../../../engine/props/money.js';
import { labelTag, sparkle, flag, stageLamp, spotBeam, pedestal, chipBox, clothCover, reachHand, cloudPath, thoughtCloud, confettiBurst, confettiRain, wallCalendar, presentationScreen } from '../../../engine/props/stagecraft.js';
import { jensen, jensenNow, chris, curtis, extra } from '../cast.js';

// unique clip ids per frame (core's counter is reset each frame; ours use a separate prefix)
let clipK = 0;
const clipShape = (inner) => { const id = 'bk' + (clipK++ % 100000); return [`<clipPath id="${id}">${inner}</clipPath>`, id]; };
// push-in camera that keeps the focus point (fx, fy) where it is on screen
const push = (zoom, fx, fy, o = {}) => ({ zoom, fx, fy, dx: fx - W / 2 + (o.dx || 0), dy: fy - H / 2 + (o.dy || 0) });
const rot = (x, y, deg) => { const a = (deg * Math.PI) / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
// marker text squeezed/stretched to an exact width
const fitText = (str, x, y, len, size, o = {}) =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="Permanent Marker" font-size="${size}" text-anchor="middle" textLength="${len}" lengthAdjust="spacingAndGlyphs" fill="${o.fill || '#fff'}"` +
  (o.outline ? ` stroke="${o.outline}" stroke-width="${o.ow || size * 0.16}" stroke-linejoin="round" paint-order="stroke fill"` : '') + `>${str}</text>`;

// ============================================================================================
// 1. HOOK TOP: Jensen planting a flag on a mountain of cash. drawHookTop(t) is the whole frame
//    (no captions), so the loop shot can iris back into drawHookTop(0).
// ============================================================================================
const T_SLAM = 0.1;
// the hookTop camera centres world x 500 at screen x 540, so world x 440 is screen centre-left (480)
const GROUPS = [['$5', 124], [',000', 154], [',000', 154], [',000', 154], [',000', 154]];
const NUM_X = 440, NUM_Y = 1020;
export function drawHookTop(t, { groupTimes = [0.38, 0.5, 0.62, 0.74] } = {}) {
  const z = tween(t, 0, 2.2, 1, 1.05, ease.linear), sk = shake(t, T_SLAM, 18, 0.45);
  const PX = 500, PEAK = 905, MB = 2005, MH = MB - PEAK;
  let s = bg('#1c5a3a');
  s += rays(PX, 600, 0, 1800, 22, '#f6c945', t * 0.16, 0.2);
  s += circle(PX, 600, 420, { fill: '#f6d35a', stroke: 'none', op: 0.16 }) + circle(PX, 600, 260, { fill: '#ffe58a', stroke: 'none', op: 0.22 });
  // far hills and coin towers
  s += path('M-200,1260 Q60,1060 260,1150 Q380,1210 520,1300 L-200,1400 Z', { fill: '#2d7046', sw: 6 });
  s += path('M1280,1240 Q1040,1040 820,1150 Q700,1210 560,1300 L1280,1400 Z', { fill: '#2d7046', sw: 6 });
  for (const [x, y, n, r] of [[40, 1250, 16, 52], [150, 1240, 11, 44], [930, 1250, 14, 50], [1040, 1230, 18, 46], [250, 1250, 7, 40], [830, 1250, 8, 40]]) s += at({ x, y }, coinStack({ n, r }));
  // the mountain
  s += at({ x: PX, y: MB }, moneyMountain({ w: 2100, h: MH, seed: 4, xmin: -640, xmax: 640, t }));
  // treasure on the summit
  s += at({ x: PX - 175, y: PEAK + 30 }, moneyBag({ size: 0.72 })) + at({ x: PX + 230, y: PEAK + 36 }, goldBar({ w: 120, h: 40 })) +
    at({ x: PX + 270, y: PEAK + 6 }, goldBar({ w: 110, h: 38 })) + at({ x: PX - 270, y: PEAK + 50 }, coinStack({ n: 5, r: 34 }));
  // coins bursting out of the summit when the flag slams in
  const dt = t - T_SLAM;
  if (dt > 0 && dt < 1.4) for (let i = 0; i < 9; i++) {
    const vx = (rnd(i + 40) - 0.5) * 1100, vy = -700 - rnd(i + 50) * 600;
    s += at({ x: PX + 140 + vx * dt, y: PEAK - 10 + vy * dt + 1300 * dt * dt }, coin({ r: 26, spin: Math.cos(dt * 14 + i) }));
  }
  // Jensen + flag
  const S = 1.25, JX = 470, plant = keys(t, [[0, -100], [T_SLAM, 0, ease.in]]);
  const bob = dt > 0 ? -Math.abs(Math.sin(dt * 10)) * 8 * Math.max(0, 1 - dt * 2) : 0;
  const poleX = JX + S * 132;
  s += at({ x: poleX, y: PEAK + 14 + plant }, flag({ pole: 560, w: 240, h: 150, t: t + 0.3, color: '#fbf8f0', label: 'NVIDIA', labelColor: C.green, size: 58 }));
  s += at({ x: JX, y: PEAK + bob, s: S }, person(jensenNow, {
    ...idle(t + 0.6, 3), blink: 0, mood: 'happy', mouth: 'grin', face: 0.12, lookY: -0.2,
    armL: [-116, -448 + wob(t, 3, 1) * 8], armR: [132, -250 + plant / S],
  }));
  // fluttering bills
  for (const [x0, y0, i] of [[120, 380, 0], [960, 640, 1], [200, 760, 2], [300, 300, 3], [990, 880, 4], [70, 900, 5], [800, 760, 6]]) {
    const y = y0 + t * 80, x = x0 + Math.sin(t * 2 + i) * 30;
    s += at({ x, y, r: Math.sin(t * 3 + i) * 35 + i * 40 }, bill({ w: 120, h: 58, flip: Math.cos(t * 5 + i * 1.7), color: [MONEY.bill, MONEY.bill3][i % 2] }));
  }
  // the number: complete from frame 0 (poster). "$5" slams as a pulse with the flag, then each ",000"
  // group punches (scale pulse + glint + coins) one at a time while "five-trillion-dollar" is said.
  let num = at({ x: NUM_X, y: NUM_Y, r: -3 },
    poly([[-372, -40], [-446, -60], [-418, 6], [-446, 66], [-372, 56]], { fill: '#123a24' }) + poly([[372, -40], [446, -60], [418, 6], [446, 66], [372, 56]], { fill: '#123a24' }) +
    rect(-400, -84, 800, 164, { fill: '#1b4d30', r: 22 }) + rect(-384, -70, 768, 136, { stroke: C.yellow, sw: 4, r: 16, op: 0.55 }));
  const total = GROUPS.reduce((a, g) => a + g[1], 0);
  let x = NUM_X - total / 2;
  const pulse = (t0, d = 0.3) => (t < t0 || t > t0 + d ? 0 : Math.sin(Math.PI * (t - t0) / d) * (1 - (t - t0) / d * 0.4));
  GROUPS.forEach(([str, wd], i) => {
    const cx = x + wd / 2; x += wd;
    const sc = i === 0 ? keys(t, [[T_SLAM - 0.06, 1], [T_SLAM, 1.4, ease.out], [T_SLAM + 0.12, 0.94], [T_SLAM + 0.22, 1.05], [T_SLAM + 0.32, 1]]) : 1 + 0.32 * pulse(groupTimes[i - 1], 0.26);
    const y = NUM_Y - (cx - NUM_X) * Math.tan(3 * Math.PI / 180);
    const hot = i === 0 ? 0 : pulse(groupTimes[i - 1], 0.26);
    num += at({ x: cx, y: y + 36, s: sc, r: -3 },
      fitText(str, 4, 9, wd - 6, 98, { fill: INK, outline: INK, ow: 19 }) +
      fitText(str, 0, 0, wd - 6, 98, { fill: hot > 0.3 ? '#fff3b0' : '#ffd84a', outline: INK, ow: 14 }));
    if (i > 0) {
      const g0 = groupTimes[i - 1], dg = t - g0;
      const v = popInOut(t, g0, g0 + 0.4, 0.12);
      if (v > 0) num += at({ x: cx + wd * 0.3, y: y - 52, s: v, r: dg * 160 }, sparkle(26));
      if (dg > 0 && dg < 0.7) for (let k = 0; k < 3; k++) {
        const vx = (k - 1) * 160 + (rnd(i * 7 + k) - 0.5) * 80, vy = -520 - rnd(i * 3 + k) * 260;
        num += at({ x: cx + vx * dg, y: y - 40 + vy * dg + 1500 * dg * dg }, coin({ r: 20, spin: Math.cos(dg * 16 + k) }));
      }
    }
  });
  // glint across the number once complete
  const g = ramp(t, 1.2, 1.7, ease.inOut);
  if (g > 0 && g < 1) num += at({ x: lerp(NUM_X - 340, NUM_X + 340, g), y: NUM_Y - 20, r: g * 90 }, sparkle(lerp(20, 44, Math.sin(g * Math.PI))));
  s += num;
  // glints on the summit after "company"
  for (const [gx, gy, t0] of [[PX - 175, PEAK - 70, 1.05], [PX + 240, PEAK - 20, 1.2], [poleX, PEAK - 560, 1.35]]) {
    const v = popInOut(t, t0, t0 + 0.45, 0.18);
    if (v > 0) s += at({ x: gx, y: gy, s: v, r: (t - t0) * 120 }, sparkle(30));
  }
  return cam({ zoom: z, fx: 500, fy: 880, dx: sk * 0.6, dy: sk }, s);
}

// ============================================================================================
// 2. HOOK CLIFF: young Jensen dangling from a crumbling cliff; a big blue-sleeved hand grabs him on
//    "saved", "SEGA" pops onto the cuff on "Sega". drawCliff(t, opts) = whole frame.
// ============================================================================================
const cloudBlob = (x, y, s, fill) => at({ x, y, s }, path('M-160,40 C-200,40 -210,-20 -160,-30 C-170,-90 -90,-110 -60,-70 C-40,-130 60,-130 70,-70 C110,-110 190,-80 170,-20 C220,-10 210,40 160,40 Q80,62 0,46 Q-80,62 -160,40 Z', { fill, sw: 5 }));
const pebble = (r, seed) => poly([[-r, 0], [-r * 0.4, -r * 0.9], [r * 0.6, -r * 0.7], [r, r * 0.1], [r * 0.3, r * 0.8], [-r * 0.6, r * 0.6]].map(([x, y]) => [x * (0.8 + rnd(seed) * 0.4), y]), { fill: '#7d6e63', sw: 4 });
export function drawCliff(t, { tGrab = 0.28, tSega = 1.26, camera = true, rain = true } = {}) {
  const LX = 405, LY = 600;                         // ledge corner where Jensen grips
  const S = 1.4, broke = tGrab + 0.14;
  const lift = tween(t, tGrab + 0.08, tGrab + 1.6, 0, -45, ease.out);
  // arms stretched over his head: he hangs from the ledge by the left hand, the right reaches up
  const LH = [-70, -585], RH = [110, -585];
  const JX = LX - LH[0] * S, JY = LY - LH[1] * S + lift;
  const hand = [JX + RH[0] * S, JY + RH[1] * S], HS = 1.35;
  // pendulum swing: about the ledge grip before the grab, about the rescuer's grip after it
  const grabbedNow = t >= tGrab;
  const pivot = grabbedNow ? hand : [LX, LY], swing = grabbedNow ? 6 * Math.sin((t - tGrab) * 3.4 + 0.6) * Math.exp(-(t - tGrab) * 0.7) : 2.5 * Math.sin(t * 2.6);
  let s = bg('#283052');
  // sky, clouds, lightning
  s += cloudBlob(160 + t * 12, 150, 1.6, '#3a4368') + cloudBlob(820 - t * 10, 230, 1.9, '#3f4972') + cloudBlob(520 + t * 6, 90, 1.4, '#353d60');
  s += cloudBlob(980 - t * 14, 520, 1.1, '#343c62') + cloudBlob(-40 + t * 8, 470, 1.0, '#343c62');
  const flash = t > tGrab - 0.02 ? Math.max(0, 1 - (t - tGrab + 0.02) / 0.22) : 0;
  if (flash > 0) s += path('M930,140 L880,330 L940,320 L860,560 L900,550 L830,760', { stroke: '#fff7c0', sw: 12, op: flash }) + path('M930,140 L880,330 L940,320 L860,560 L900,550 L830,760', { stroke: '#fffdf0', sw: 5, op: flash });
  // far cliffs and the abyss
  s += poly([[680, 1920], [740, 1420], [820, 1360], [890, 1400], [960, 1300], [1100, 1340], [1100, 1920]], { fill: '#1f2542', sw: 6 });
  s += rect(-100, 1420, W + 200, 600, { fill: '#151a2e', stroke: 'none' });
  for (let i = 0; i < 18; i++) { const x = 380 + i * 42 + rnd(i) * 20, y = 1450 + rnd(i + 9) * 40, h = 30 + rnd(i + 4) * 26; s += poly([[x - h * 0.35, y], [x, y - h], [x + h * 0.35, y]], { fill: '#232a48', stroke: 'none' }); }
  s += ellipse(760, 1430, 420, 40, { fill: '#2d3556', stroke: 'none', op: 0.6 }) + ellipse(300, 1600, 520, 50, { fill: '#2d3556', stroke: 'none', op: 0.4 });
  // rain
  if (rain) for (let i = 0; i < 34; i++) {
    const y = ((rnd(i + 3) * 2200 + t * 1700) % 2200) - 200, x = rnd(i + 90) * 1300 - 100 - ((y + 200) * 0.3);
    s += line(x, y, x - 24, y + 80, { stroke: '#a9b5dd', sw: 4, op: 0.3 });
  }
  // cliff mass
  s += poly([[-80, 540], [120, 530], [260, 548], [360, 536], [LX + 14, LY - 10], [LX + 40, LY + 50], [LX + 4, LY + 110], [LX + 22, LY + 200], [LX - 30, LY + 320], [LX - 6, LY + 420], [LX - 60, LY + 560], [LX - 36, LY + 720], [LX - 100, LY + 900], [LX - 80, 1940], [-80, 1940]], { fill: '#6f625a' });
  s += flat(`M${LX + 40},${LY + 50} L${LX + 4},${LY + 110} L${LX + 22},${LY + 200} L${LX - 30},${LY + 320} L${LX - 6},${LY + 420} L${LX - 60},${LY + 560} L${LX - 36},${LY + 720} L${LX - 100},${LY + 900} L${LX - 80},1940 L${LX - 190},1940 L${LX - 170},${LY + 700} L${LX - 120},${LY + 400} L${LX - 70},${LY + 140} Z`, 'rgba(0,0,0,0.22)');
  s += path(`M60,${LY + 120} l40,60 l-20,70 M200,${LY + 300} l50,40 l-10,80 M120,${LY + 600} l60,30 M300,${LY + 820} l-40,70`, { sw: 5, op: 0.5 });
  s += path(`M-80,540 L120,530 L260,548 L360,536 L${LX + 14},${LY - 10} L${LX + 6},${LY + 14} L340,560 L240,572 L110,556 L-80,566 Z`, { fill: '#5a7a3a', sw: 6 });
  for (const x of [20, 90, 170, 250, 310]) s += path(`M${x},540 l6,-26 l6,22 l8,-30 l4,32`, { stroke: '#5a7a3a', sw: 5 });
  // crumbling chunk under Jensen's grip
  const fall = t > broke ? t - broke : 0;
  const chunk = poly([[LX - 70, LY - 4], [LX + 14, LY - 10], [LX + 40, LY + 50], [LX - 10, LY + 64], [LX - 54, LY + 36]], { fill: '#7d6e63' }) + path(`M${LX - 40},${LY + 8} l18,22 l-6,22`, { sw: 4, op: 0.6 });
  s += at({ x: LX - 10 + fall * 60, y: LY + 30 + 0.5 * 2600 * fall * fall, r: fall * 160 + (t < broke ? Math.sin(t * 40) * 1.2 : 0) }, at({ x: -(LX - 10), y: -(LY + 30) }, chunk));
  s += path(`M${LX - 90},${LY + 2} l20,26 l-16,30 l26,34`, { sw: 5, op: 0.7 });
  // falling pebbles
  for (let i = 0; i < 9; i++) {
    const per = 0.8 + rnd(i) * 0.5, ph = ((t + rnd(i + 7) * per) % per) / per;
    s += at({ x: LX - 60 + rnd(i + 20) * 90 + ph * 30, y: LY + 30 + ph * ph * 1100, r: ph * 300 }, pebble(8 + rnd(i + 5) * 10, i));
  }
  // the rescuing hand: comes down along its sleeve, palm ends just above Jensen's hand
  const HR = 9, grabOff = rot(0, 40 * HS, HR), palmEnd = [hand[0] - grabOff[0], hand[1] - grabOff[1]];
  const dirUp = rot(0, -1, HR), dist = tween(t, 0, tGrab, 1100, 0, ease.out);
  const palm = [palmEnd[0] + dirUp[0] * dist, palmEnd[1] + dirUp[1] * dist];
  const grip = ramp(t, tGrab - 0.05, tGrab + 0.05), labelPop = pop(t, tSega, 0.3);
  const handO = { sleeve: '#3f6fd1', cuff: '#2f57b0', grip, label: 'SEGA', labelPop, labelColor: INK, labelFont: 'print', labelTag: true, len: 1300 };
  // speed lines along the sleeve
  const sl = 1 - ramp(t, tGrab, tGrab + 0.16);
  if (t > 0.02 && sl > 0) for (const k of [-110, 0, 110]) {
    const [ox, oy] = rot(k * HS, -260 * HS, HR), [ex, ey] = rot(k * HS, -620 * HS, HR);
    s += line(palm[0] + ox, palm[1] + oy, palm[0] + ex, palm[1] + ey, { stroke: '#e8ecff', sw: 6, op: 0.6 * sl });
  }
  s += at({ x: palm[0], y: palm[1], r: HR, s: HS }, reachHand({ ...handO, part: 'back' }));
  // Jensen
  const grabbed = t >= tGrab, relief = t >= tSega + 0.08;
  const armL = t < broke ? LH : [-150 + wob(t, 4, 1) * 25, -330 + wob(t, 5, 2) * 40];
  const armR = grabbed ? RH : [RH[0] + wob(t, 3, 2) * 12, RH[1] + wob(t, 4, 3) * 10];
  // kicking-feet motion marks
  let jen = '';
  for (const [dx, k] of [[-95, 0], [95, 1]]) { const v = 0.5 + 0.5 * Math.sin(t * 6 + k * 2); jen += path(`M${JX + dx * S},${JY - 40 + k * 10} q${dx > 0 ? 16 : -16},20 0,44`, { stroke: '#cfd6f2', sw: 5, op: 0.6 * v }); }
  jen += at({ x: JX, y: JY, s: S }, person(jensen, {
    ...idle(t, 2), shadow: false, stride: wob(t, 5.5, 1) * (grabbed ? 1.0 : 1.5),
    mood: relief ? 'surprised' : 'worried', mouth: relief ? 'smile' : grabbed ? 'o' : 'gasp', wide: !relief,
    browLift: relief ? 16 : undefined, face: 0.35, lookX: 0.5, lookY: -1, sweat: relief ? 0 : (t * 1.6) % 1 + 0.01, blush: relief,
    armL, armR,
  }));
  s += at({ x: pivot[0], y: pivot[1], r: swing }, at({ x: -pivot[0], y: -pivot[1] }, jen));
  s += at({ x: palm[0], y: palm[1], r: HR, s: HS }, reachHand({ ...handO, part: 'front' }));
  // impact lines at the grab and sparkles on SEGA
  const im = popInOut(t, tGrab, tGrab + 0.35, 0.08);
  if (im > 0) for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.3, r0 = 110, r1 = 110 + 70 * im; s += line(hand[0] + Math.cos(a) * r0, hand[1] + Math.sin(a) * r0, hand[0] + Math.cos(a) * r1, hand[1] + Math.sin(a) * r1, { stroke: '#fff7c0', sw: 9, op: im }); }
  const cuff = rot(0, -130 * HS, HR);
  for (const [dx, dy, d, r] of [[-120, -50, 0, 34], [130, 20, 0.1, 26], [70, -80, 0.2, 20]]) {
    const v = popInOut(t, tSega + d, tSega + d + 0.6, 0.2);
    if (v > 0) s += at({ x: palm[0] + cuff[0] + dx, y: palm[1] + cuff[1] + dy, s: v, r: (t - tSega) * 90 }, sparkle(r));
  }
  if (flash > 0) s += rect(-200, -200, W + 400, H + 400, { fill: '#e8ecff', stroke: 'none', op: flash * 0.35 });
  if (!camera) return s;
  const z = tween(t, 0, 2.4, 1.0, 1.07, ease.linear), sk = shake(t, tGrab, 22, 0.4);
  return cam({ zoom: z, fx: 600, fy: 760, dx: sk, dy: sk * 0.6 }, s);
}

// ============================================================================================
// 5/6. MOTTO STAGE: decades later, jensenNow on a keynote stage. Shared by motto and loop.
// ============================================================================================
const QUOTE = ['Our company is', '30 days from', 'going out of', 'business.'];   // "30 days" opens line 2
const QUOTE_LEN = QUOTE.join(' ').length;
const SCR = { x: 470, y: 520, w: 790, h: 470 };
const JN = { x: 790, y: 1150, s: 1.32 }, QS = 88, QCW = 0.394 * QS, QY0 = -SCR.h / 2 + 132, QLH = 90;   // quote size and average glyph width
function stageWorld(t, st) {
  let s = bg('#1d2238');
  // back wall panels
  for (let i = 0; i < 7; i++) s += rect(-60 + i * 180, 170, 170, 980, { fill: i % 2 ? '#262c47' : '#232842', stroke: 'none' });
  s += rect(-100, 160, W + 200, 30, { fill: '#151a2c', stroke: 'none' });
  // lighting truss + lamps + soft beams
  s += rect(-100, 196, W + 200, 30, { fill: C.grey5, sw: 6 });
  for (let i = 0; i < 12; i++) s += line(-60 + i * 100, 200, -10 + i * 100, 222, { sw: 4, stroke: C.grey3 });
  for (const [x, r] of [[140, -20], [400, -8], [940, 18]]) s += at({ x, y: 280 }, stageLamp({ r }));
  s += at({ x: 940, y: 350, r: 24 }, spotBeam({ len: 900, w0: 80, w1: 460, op: 0.1 }));
  // year calendar on the wall
  s += at({ x: 175, y: 905 }, wallCalendar({ w: 190, h: 220, header: 'YEAR', big: String(st.year), prev: String(st.prevYear || ''), flip: st.flip || 0, color: C.blue, bigSize: 64 }));
  // the screen
  let scr = '';
  const x0 = -SCR.w / 2 + 44;
  if (st.slide > 0) {
    scr += at({ x: -SCR.w / 2 + 110, y: -SCR.h / 2 + 46, s: st.slide }, rect(-84, -28, 168, 56, { fill: '#2f3a66', r: 10, sw: 0 }) + text('SLIDE 1', 0, 14, { size: 42, font: 'print', fill: '#c9d3ff' }));
    scr += line(x0, SCR.h / 2 - 40, SCR.w / 2 - 44, SCR.h / 2 - 40, { stroke: '#3b4677', sw: 4 });
  }
  let rem = st.chars;
  QUOTE.forEach((l, i) => {
    const vis = l.slice(0, Math.max(0, rem)); rem -= l.length + 1;
    const y = QY0 + i * QLH;
    if (vis) scr += text(vis, x0, y, { size: QS, font: 'print', fill: '#fbf8f0', anchor: 'start' });
    if (st.caret && ((rem < 0 && rem > -l.length - 2) || (i === QUOTE.length - 1 && rem >= 0)) && Math.floor(st.t * 3) % 2 === 0) {
      const cw = vis.length * QCW;
      scr += rect(x0 + cw + 8, y - 70, 9, 82, { fill: '#fbf8f0', stroke: 'none' });
    }
  });
  if (st.circle > 0) {
    const cx = x0 + 3.5 * QCW, cy = QY0 + QLH - QS * 0.3, rx = 3.5 * QCW + 18, ry = QS * 0.56;
    let d = '';
    for (let k = 0; k <= 40; k++) { const a = -2.4 + (k / 40) * Math.PI * 2.15, rr = 1 + k * 0.004; d += (k ? ' L' : 'M') + (cx + Math.cos(a) * rx * rr).toFixed(1) + ',' + (cy + Math.sin(a) * ry * rr - k * 0.3).toFixed(1); }
    scr += path(d, { stroke: '#ff5a4a', sw: 9, extra: `pathLength="1" stroke-dasharray="${st.circle.toFixed(3)} 1"` });
  }
  s += at({ x: SCR.x, y: SCR.y }, presentationScreen({ w: SCR.w, h: SCR.h, on: st.screenOn, content: scr }));
  // stage floor
  s += rect(-100, 1100, W + 200, 140, { fill: '#3a3045' }) + rect(-100, 1100, W + 200, 22, { fill: '#4a3e58', stroke: 'none' });
  s += rect(-100, 1240, W + 200, 700, { fill: '#121522', stroke: 'none' });
  s += ellipse(JN.x, JN.y + 4, 230, 30, { fill: '#fff2b0', stroke: 'none', op: 0.12 });
  // lectern with a laptop
  s += at({ x: 455, y: 1130 }, ellipse(0, 4, 120, 14, { fill: C.shadow, stroke: 'none' }) + path('M-80,0 L-64,-230 L64,-230 L80,0 Z', { fill: '#2e2a3a' }) +
    rect(-96, -262, 192, 34, { fill: '#3d3850', r: 6 }) + path('M-20,-120 L20,-120', { sw: 5, op: 0.4 }) +
    path('M-64,-262 L-50,-330 L50,-330 L64,-262 Z', { fill: '#9aa3b8' }) + path('M-40,-275 L-32,-318 L32,-318 L40,-275 Z', { fill: '#cfe0ff', sw: 4, op: 0.9 }));
  // Jensen
  s += at({ x: JN.x, y: JN.y, s: JN.s }, person(st.cfg || jensenNow, st.pose));
  // audience heads from behind
  for (let i = 0; i < 5; i++) {
    const g = st.glance || 0, dir = i % 2 ? -1 : 1;
    const hx = 70 + i * 230 + dir * g * 10, tilt = dir * g * 16 + Math.sin(st.t * 1.3 + i) * 2;
    s += at({ x: hx, y: 1880 + (i % 2) * 30 + st.audienceBob * Math.sin(i * 1.7), s: 1.35 }, person(extra(i + 2), { view: 'back', tilt, legs: false, armL: 'down', armR: 'down' }));
    if (g > 0.3 && (i === 1 || i === 3)) s += at({ x: hx + dir * 120, y: 1240, s: g }, path('M0,-26 q-14,24 0,32 q14,-8 0,-32 Z', { fill: '#9fd3ee', sw: 4 }));
  }
  s += rect(-100, 1160, W + 200, 900, { fill: '#10132a', stroke: 'none', op: 0.38 });
  return s;
}
const clicker = rect(-12, -30, 24, 46, { fill: C.grey5, r: 6, sw: 4 }) + circle(0, -16, 5, { fill: C.red, stroke: 'none' });

// ============================================================================================
// Payroll office and the computer shop
// ============================================================================================
function moth(t) {
  const f = Math.sin(t * 40);
  return ellipse(0, 0, 8, 16, { fill: '#8d8478', sw: 4 }) + at({ sy: Math.abs(f) + 0.2 }, path('M0,-4 C-30,-40 -48,-6 -6,6 Z M0,-4 C30,-40 48,-6 6,6 Z', { fill: '#c9bfae', sw: 4 }));
}
function nightCity() {
  let s = circle(90, -60, 30, { fill: '#f4ecd8', sw: 5 }) + circle(104, -70, 26, { fill: '#1b2140', stroke: 'none' });
  for (const [x, w, h] of [[-150, 60, 90], [-90, 50, 130], [-35, 70, 70], [40, 46, 110], [90, 60, 60]]) {
    s += rect(x, 110 - h, w, h, { fill: '#2b3258', sw: 4 });
    for (let k = 0; k < 4; k++) if (rnd(x + k) > 0.45) s += rect(x + 10 + (k % 2) * 20, 110 - h + 14 + Math.floor(k / 2) * 26, 10, 12, { fill: '#f6c945', stroke: 'none' });
  }
  for (const [x, y] of [[-120, -80], [-40, -95], [20, -60], [-150, -30]]) s += circle(x, y, 3, { fill: '#fff', stroke: 'none' });
  return s;
}

// ============================================================================================
// the shots
// ============================================================================================
export default function (n) {
  const fromCliff = n.word('L1', 'once') - 0.08;
  const fromPay = n.start('L9') - 0.1, fromMil = n.word('L9', 'sold') - 0.1;
  const fromMotto = n.start('L10') - 0.1, fromLoop = n.word('L10', 'Because') - 0.05;
  let tQuote; try { tQuote = n.word('L10', '"Our'); } catch (e) { tQuote = n.word('L10', 'thirty') - 0.25; }
  const L = (from) => (id, word, nth) => n.word(id, word, nth) - from;

  // ---------- 1. hookTop ----------
  const w0 = L(0), tFive = w0('L1', 'five'), tComp = w0('L1', 'company');
  const span = n.wordEnd('L1', 'five') - tFive;
  const groupTimes = [0, 1, 2, 3].map(i => tFive + span * (0.08 + i * 0.22));
  const hookTop = {
    id: 'hookTop', from: 0,
    sfx: [[T_SLAM - 0.04, 'boom', 1], [T_SLAM, 'thud', 0.8], ...groupTimes.map((g, i) => [g, 'pop', 0.45 + i * 0.1]), [tComp, 'sparkle', 0.6]],
    render: (t) => drawHookTop(t, { groupTimes }),
  };

  // ---------- 2. hookCliff ----------
  const w1 = L(fromCliff), tGrab = w1('L1', 'saved'), tSega = w1('L1', 'Sega');
  const hookCliff = {
    id: 'hookCliff', from: fromCliff,
    sfx: [[0, 'whoosh', 0.9], [tGrab, 'thud', 1], [tGrab + 0.02, 'boom', 0.35], [tSega, 'sparkle', 0.9], [tSega, 'pop', 0.6]],
    render: (t) => drawCliff(t, { tGrab, tSega }),
  };

  // ---------- 3. payroll ----------
  const w3 = L(fromPay), tLaunch = w3('L9', 'launched'), tOne = w3('L9', 'one'), tPay = w3('L9', 'payroll'), tLeft = w3('L9', 'left');
  const payroll = {
    id: 'payroll', from: fromPay,
    sfx: [[tLaunch - 0.08, 'swish', 0.8], [tLaunch, 'thud', 0.8], [tLaunch + 0.1, 'sparkle', 0.5], [tOne, 'pop', 0.9], [tPay + 0.05, 'fail', 0.45]],
    render(t, ctx) {
      const z = tween(t, 0, ctx.dur, 1.1, 1.16, ease.linear);
      let s = room({ wall: '#474c66', floor: '#34303f', floorY: 1180 });
      s += rect(-100, -100, W + 200, 300, { fill: '#2c3046', stroke: 'none' }) + line(-100, 200, W + 100, 200, { sw: 6 });
      s += rect(-100, 1146, W + 200, 34, { fill: '#2c2a38', stroke: 'none' });
      // wall: night window, clock, calendar, a "3D" poster
      s += at({ x: 270, y: 395 }, windowPane(280, 200, { sky: '#1b2140', view: nightCity() }));
      s += at({ x: 520, y: 330 }, circle(0, 0, 50, { fill: '#e9e4d8', sw: 6 }) + line(0, 0, -8, -32, { sw: 6 }) + line(0, 0, -20, -12, { sw: 5 }) + circle(0, 0, 5, { fill: INK, stroke: 'none' }));
      s += at({ x: 690, y: 450, r: 3 }, wallCalendar({ w: 180, h: 210, header: 'LAUNCH', big: '1997', bigSize: 58 }));
      // the safe and the payroll gauge
      const needle = keys(t, [[0, 0.3], [tPay - 0.05, 0.27], [tPay + 0.3, 0.05, ease.back]]) + Math.sin(t * 30) * 0.006;
      const warn = t > tLeft ? (Math.floor((t - tLeft) * 6) % 2 === 0 ? 1 : 0.2) : 0;
      s += rect(225, 790, 30, 100, { fill: C.grey4, sw: 6 });
      s += at({ x: 240, y: 1200 }, safe({ w: 300, h: 330, door: 1, coins: 1 }));
      s += at({ x: 240, y: 712 }, payrollGauge({ value: needle, r: 118, warn }));
      // moth escapes the safe on "one month"
      if (t > tOne - 0.2) { const m = t - tOne + 0.2; s += at({ x: 250 + Math.sin(m * 5) * 40 + m * 60, y: 1110 - m * 300, s: 1.8 }, moth(t)); }
      // the chip under a cloth, revealed on "launched"
      const rev = ramp(t, tLaunch - 0.12, tLaunch + 0.25, ease.out), on = t > tLaunch - 0.02 ? (t < tLaunch + 0.12 ? (Math.floor(t * 30) % 2 ? 0.4 : 1) : 1) : 0;
      if (on) {
        s += at({ x: 740, y: 250 }, spotBeam({ len: 940, w0: 90, w1: 440, op: 0.26 * on }));
        s += rays(740, 860, 120, 380, 14, '#fff2b0', t * 0.4, 0.14 * on);
      }
      s += at({ x: 740, y: 1196 }, pedestal({ w: 250, h: 240, color: '#d9d0bd' }));
      s += at({ x: 722, y: 956 + Math.sin(t * 3) * 3 * (rev > 0 ? 1 : 0), s: 1 }, chipBox({ w: 200, h: 250 }));
      if (rev < 1) s += at({ x: 740 + rev * 320, y: 966 - rev * 900, r: rev * 50 }, clothCover({ w: 250, h: 290, color: '#9b3a33' }));
      s += at({ x: 740, y: 236 }, stageLamp({ r: 0, on }));
      if (rev > 0) s += at({ x: 640, y: 760, s: popInOut(t, tLaunch + 0.05, tLaunch + 0.7, 0.2), r: t * 100 }, sparkle(30)) + at({ x: 850, y: 820, s: popInOut(t, tLaunch + 0.18, tLaunch + 0.8, 0.2) }, sparkle(22));
      // crumpled papers on the floor
      for (const [x, y, r] of [[440, 1196, 0], [560, 1210, 1], [80, 1212, 2]]) s += at({ x, y, r: r * 60 }, path('M-22,0 L-16,-18 L4,-24 L22,-10 L18,10 L-6,16 Z', { fill: '#f0ead8', sw: 4 }) + line(-10, -10, 8, 4, { sw: 3, op: 0.5 }));
      // Jensen biting his nails
      const look = t < tOne - 0.1 ? 1 : t < tLeft + 0.1 ? -1 : 0;
      s += at({ x: 490, y: 1300, s: 1.42 }, person(jensen, {
        ...idle(t, 5), mood: 'worried', wide: look === 0, face: look * 0.45, lookX: look, lookY: look === -1 ? -0.4 : 0, sweat: (t * 1.3) % 1 + 0.01,
        armR: [4 + look * 17, -322 + Math.sin(t * 26) * 4], armL: [40, -196],
      }));
      { const bx = 490 + (4 + look * 17) * 1.42, by = 1300 + (-322 + Math.sin(t * 26) * 4 - 6) * 1.42 - 7;
        const ex = bx + 34, ey = by + 96, sl = jensen.outfit.color;
        s += line(ex, ey, bx, by + 8, { sw: 36 }) + line(ex, ey, bx, by + 8, { sw: 20, stroke: sl });
        s += circle(bx, by + 4, 23, { fill: jensen.skin, sw: 7 });
        for (const k of [-1, 0, 1]) s += circle(bx + k * 13, by - 16, 9, { fill: jensen.skin, sw: 5 });
        const ch = Math.sin(t * 26) > 0 ? 1 : 0;
        s += path(`M${bx - 48},${by - 30} l-16,-10 M${bx - 50},${by - 6} l-20,0 M${bx + 46},${by - 32} l16,-12`, { sw: 5, op: 0.4 + ch * 0.5 }); }
      // "1 MONTH LEFT" tag
      const tg = pop(t, tOne, 0.3);
      if (tg > 0) s += at({ x: 300, y: 522, s: tg }, labelTag('1 MONTH LEFT', { size: 50, fill: C.red, rot: -5 }));
      return cam({ zoom: z, fx: 490, fy: 800, dx: shake(t, tLaunch, 8, 0.3) }, s);
    },
  };

  // ---------- 4. million ----------
  const w4 = L(fromMil), tMil = w4('L9', 'million'), tFour = w4('L9', 'four');
  const catches = [0.2, 0.42];
  const million = {
    id: 'million', from: fromMil,
    sfx: [[0.02, 'whoosh', 0.6], [tMil, 'cash', 1], [tMil + 0.02, 'cheer', 0.9], [tMil + 0.04, 'pop', 0.5], [tFour, 'pop', 0.8]],
    render(t, ctx) {
      const z = tween(t, 0, ctx.dur, 1.0, 1.05, ease.linear), sk = shake(t, tMil, 12, 0.35);
      let s = room({ wall: '#f2d58c', floor: '#b9774a', floorY: 1060 });
      for (let i = 0; i < 12; i++) s += rect(-40 + i * 100, -100, 50, 1160, { fill: 'rgba(200,140,40,0.12)', stroke: 'none' });
      s += rect(-100, -100, W + 200, 290, { fill: '#e0a94e', stroke: 'none' }) + line(-100, 190, W + 100, 190, { sw: 6 });
      for (const x of [140, 540, 940]) s += at({ x, y: 190 }, rect(-60, 0, 120, 20, { fill: '#fff7d8', sw: 5 }));
      if (t >= tMil) s += rays(470, 440, 140, 900, 18, '#fff3c0', t * 0.5, 0.55);
      // 'NEW! 3D' poster
      s += at({ x: 960, y: 560, r: 4 }, rect(-80, -50, 160, 100, { fill: '#e8f6ff', r: 10 }) + text('NEW!', 0, -2, { size: 40, font: 'marker', fill: C.red }) + text('3D', 0, 38, { size: 36, font: 'marker', fill: C.blue }));
      // shelves with boxes
      s += rect(50, 560, 440, 500, { fill: '#c98c55' }) + rect(50, 560, 440, 20, { fill: '#a96f3e', stroke: 'none' });
      const slots = [];
      for (const [r, y] of [[0, 740], [1, 900], [2, 1050]]) {
        s += rect(40, y, 460, 22, { fill: '#a96f3e' });
        for (let c = 0; c < 4; c++) slots.push([102 + c * 108, y, r * 4 + c]);
      }
      const flying = [2, 7];
      for (const [x, y, k] of slots) {
        const fi = flying.indexOf(k);
        if (fi >= 0 && t > catches[fi] - 0.36) continue;
        s += at({ x, y, s: 0.38 }, chipBox({ w: 220, h: 270 }));
      }
      // register on a little counter
      s += rect(520, 930, 170, 130, { fill: '#9a5b34' }) + rect(510, 916, 190, 22, { fill: '#c98c55' });
      s += at({ x: 605, y: 918, s: 0.55 }, cashRegister({ drawer: ramp(t, tMil, tMil + 0.12, ease.back), display: t < tMil ? '$...' : '$$$' }));
      // customers catching boxes
      const custs = [[720, 2], [930, 6]];
      custs.forEach(([x, i], k) => {
        const got = t > catches[k];
        const hp = [-130, -400], CS = 0.95, CY = 1075;
        const hx = x + CS * hp[0], hy = CY + CS * hp[1];
        s += at({ x, y: CY, s: CS }, person(extra(i), {
          ...idle(t, i), mood: got ? 'happy' : 'surprised', mouth: got ? 'grin' : 'o', face: -0.5, lookY: got ? 0 : -1, lookX: -1,
          armL: got ? [-34, -214] : [-140, -430], armR: got ? [40, -206] : 'up',
          holdL: got ? at({ x: 36, y: 46, s: 0.42 }, chipBox({ w: 220, h: 270 })) : '',
        }));
        // the box in flight from its slot to the hand
        const [sx0, sy0] = slots.find(sl => sl[2] === flying[k]);
        const f = ramp(t, catches[k] - 0.36, catches[k], ease.linear);
        if (f > 0 && f < 1) s += at({ x: lerp(sx0, hx, f), y: lerp(sy0 - 60, hy - 50, f) - Math.sin(f * Math.PI) * 220, s: 0.4, r: f * 360 }, at({ y: 135 }, chipBox({ w: 220, h: 270 })));
      });
      // the tally board
      const cnt = Math.round(1e6 * ramp(t, 0, tMil, ease.outQuad));
      const hit = t >= tMil;
      s += at({ x: 470, y: 440, s: hit ? 1 + 0.12 * (1 - ramp(t, tMil, tMil + 0.25, ease.out)) : 1 }, tallyBoard({ value: cnt, roll: hit ? 0 : t }));
      // founders in front, cheering on "million"
      const jump = (k) => hit ? -Math.abs(Math.sin((t - tMil) * 9 + k)) * 34 * Math.max(0.3, 1 - (t - tMil) * 0.6) : 0;
      const fp = (k, extraPose) => ({ ...idle(t, k), legs: false, mood: hit ? 'happy' : 'surprised', mouth: hit ? 'grin' : 'o', lookY: hit ? 0 : -1, ...extraPose });
      s += at({ x: 185, y: 1550 + jump(0), s: 1.38 }, person(chris, fp(1, { face: 0.3, armL: hit ? 'cheer' : 'down', armR: hit ? 'cheer' : 'chest' })));
      s += at({ x: 765, y: 1550 + jump(1.3), s: 1.38 }, person(curtis, fp(2, { face: -0.3, armL: hit ? 'cheer' : 'face', armR: hit ? 'wave' : 'down' })));
      s += at({ x: 470, y: 1530 + jump(0.6), s: 1.48 }, person(jensen, fp(3, { eyes: hit ? 'happy' : undefined, armL: hit ? 'cheer' : 'chin', armR: hit ? 'cheer' : 'down' })));
      // confetti, ka-ching, 4 MONTHS
      if (hit) s += at({ x: 250, y: 550 }, confettiBurst(t - tMil, { n: 34, seed: 3 })) + at({ x: 700, y: 550 }, confettiBurst(t - tMil, { n: 34, seed: 8 })) + confettiRain(t, { n: 20, h: 1300 });
      const kc = popInOut(t, tMil, tFour + 0.05, 0.25);
      if (kc > 0) s += at({ x: 640, y: 680, s: kc, r: -8 }, text('KA-CHING!', 0, 0, { size: 76, font: 'marker', fill: C.yellow, outline: INK, ow: 14 }));
      const tg = pop(t, tFour, 0.3);
      if (tg > 0) s += at({ x: 290, y: 625, s: tg }, labelTag('IN 4 MONTHS', { size: 52, fill: C.green, rot: -5 }));
      return cam(push(z, 480, 760, { dx: sk * 0.5, dy: sk }), s);
    },
  };

  // ---------- 5. motto ----------
  const w5 = L(fromMotto), tDec = w5('L10', 'decades'), tMeet = w5('L10', 'meetings'), tLine = w5('L10', 'line');
  const tQ = tQuote - fromMotto, tThirty = w5('L10', 'thirty'), tBiz = n.wordEnd('L10', 'business') - fromMotto;
  const cps = QUOTE_LEN / Math.max(0.6, tBiz - tQ - 0.15);
  const yearK = (t) => ramp(t, tDec - 0.1, tDec + 1.4, ease.inOut);
  const yearAt = (t) => { const v = lerp(1998, 2024, yearK(t)); return [Math.floor(v), v - Math.floor(v)]; };
  const mix = (a, b, k) => '#' + [0, 2, 4].map(i => Math.round(lerp(parseInt(a.slice(1 + i, 3 + i), 16), parseInt(b.slice(1 + i, 3 + i), 16), k)).toString(16).padStart(2, '0')).join('');
  const mottoState = (t, o = {}) => {
    const [yr, fr] = yearAt(t);
    const pointing = t > tLine - 0.1;
    const speaking = t > tQ - 0.05 && t < tBiz + 0.05;
    return {
      t, year: yr, prevYear: yr - 1, flip: yr < 2024 ? 1 - fr : 0, cfg: { ...jensenNow, hairColor: mix('#1c1b22', '#c9c6c0', yearK(t)) },
      slide: pop(t, tLine - 0.2, 0.3), screenOn: ramp(t, tLine - 0.25, tLine - 0.1), chars: Math.floor(clamp((t - tQ) * cps, 0, QUOTE_LEN)), caret: t > tLine,
      circle: ramp(t, tThirty + 0.08, tThirty + 0.5, ease.inOut), glance: ramp(t, tBiz - 0.1, tBiz + 0.25, ease.back),
      audienceBob: pop(t, tMeet, 0.3) < 1 ? (1 - pop(t, tMeet, 0.3)) * -40 : 0,
      pose: {
        ...idle(t, 7), mood: 'neutral', mouth: 'flat', talk: speaking ? talk(t, 3) : 0, face: pointing ? -0.25 : 0, lookX: speaking ? 0.3 : 0,
        armL: pointing ? [-176, -330 + wob(t, 2, 4) * 6] : 'down', armR: 'forward', holdR: at({ y: 10 }, clicker), ...o,
      },
    };
  };
  const motto = {
    id: 'motto', from: fromMotto,
    sfx: [[tDec, 'swish', 0.6], [tMeet, 'pop', 0.4], [tLine - 0.22, 'tick', 0.8], [tLine - 0.15, 'ding', 0.5], [tQ, 'type', 0.5], [tThirty + 0.08, 'scribble', 0.7]],
    render(t, ctx) {
      const z = tween(t, 0, ctx.dur, 1.0, 1.06, ease.linear);
      return cam(push(z, 520, 760), stageWorld(t, mottoState(t)));
    },
  };

  // ---------- 6. loop ----------
  const w6 = L(fromLoop), tForgot = w6('L10', 'forgot');
  const mottoEnd = fromLoop - fromMotto;
  const loop = {
    id: 'loop', from: fromLoop, punch: false,
    sfx: [[0.12, 'whoosh', 0.5], [tForgot, 'thud', 0.5], [0.9, 'rise', 0.9], [Math.max(1.0, n.duration - fromLoop - 0.4), 'whoosh', 0.7]],
    render(t, ctx) {
      const dur = ctx.dur;
      const ip = ramp(t, dur - 0.55, dur - 0.034, ease.in);
      if (ip >= 1) return drawHookTop(0, { groupTimes });
      // push in on Jensen's face
      const k = ramp(t, 0, 0.75, ease.inOut);
      const st = { ...mottoState(mottoEnd + t, { armL: 'down', face: 0, lookX: 0.2, lookY: -0.6 * k, mood: 'neutral', talk: 0 }), glance: 0 };
      st.screenOn = 1 - ramp(t, 0, 0.35);
      const headY = JN.y - 372 * JN.s;
      const sx = lerp(520, 560, k), sy = lerp(760, 960, k);
      let s = cam({ zoom: lerp(1.06, 1.62, k), fx: lerp(520, JN.x, k), fy: lerp(760, headY, k), dx: sx - W / 2, dy: sy - H / 2 }, stageWorld(mottoEnd + t, st));
      // thought bubble with the cliff memory
      const bc = [520, 470], bs = pop(t, 0.22, 0.4);
      if (bs > 0) {
        s += rect(-100, -100, W + 200, H + 200, { fill: '#0c0f22', stroke: 'none', op: 0.45 * clamp(bs) });
        const rx = 420 * bs, ry = 218 * bs;
        const [defs, id] = clipShape(`<path transform="translate(${bc[0]} ${bc[1]})" d="${cloudPath(rx, ry, 12, 3)}"/>`);
        const ct = 0.28 + (t - tForgot);                    // the grab lands on "forgot"
        const mem = at({ x: bc[0], y: bc[1], s: 0.58 }, at({ x: -600, y: -780 }, drawCliff(ct, { tGrab: 0.28, tSega: 0.9, camera: false, rain: false })));
        s += at({ x: bc[0], y: bc[1] }, thoughtCloud(rx, ry, { tx: 40, ty: 330 * bs, bumps: 12, seed: 3, sw: 10 }));
        s += defs + at({ clip: id }, mem + rect(0, 0, W, H, { fill: '#f6c945', stroke: 'none', op: 0.1 }));
        s += at({ x: bc[0], y: bc[1] }, path(cloudPath(rx, ry, 12, 3), { sw: 10 }));
      }
      // iris into the first frame
      if (ip > 0) {
        const r = lerp(30, 2300, ip);
        const [defs, id] = clipShape(`<circle cx="${bc[0]}" cy="${bc[1]}" r="${r.toFixed(1)}"/>`);
        s += defs + at({ clip: id }, drawHookTop(0, { groupTimes })) + circle(bc[0], bc[1], r, { stroke: '#ffd84a', sw: 18 }) + circle(bc[0], bc[1], r + 9, { sw: 8 });
      }
      return s;
    },
  };

  return [hookTop, hookCliff, payroll, million, motto, loop];
}
