// Shots for L2-L4: the Denny's origin, the NV1 and its curved squares, DirectX triangles, the flop,
// the Sega NV2 contract, and the "same doomed design" punchline. Builder: origin.
import { C, INK, W, H, path, rect, circle, ellipse, line, poly, text, textBlock, flat, at, cam, bg, clipRect, rays,
  clamp, lerp, ramp, tween, keys, pop, popInOut, shake, wob, rnd, ease, typed } from '../../../engine/core.js';
import { person, idle, talk, blink } from '../../../engine/character.js';
import { stamp, mug, room } from '../../../engine/props/basics.js';
import { dinerWindow, neonSign, pendantLamp, boothBack, boothSeatFront, dinerTable, sauceBottle, shaker, napkinDispenser,
  breakfastPlate, napkinSketch, checkerFloor } from '../../../engine/props/diner.js';
import { ball3d, graphicsCard, crtMonitor, gameConsole, gamepad, cardboardBox, chip, pegboard, workbench, solderingIron, keyboard, mix } from '../../../engine/props/tech.js';
import { jensen, chris, curtis, extra } from '../cast.js';

// ---------- small local helpers ----------
const who = (cfg, x, y, s, pose) => at({ x, y, s }, person(cfg, pose));
// push-in camera that keeps the focus point (fx, fy) where it is in the frame; sx/sy = shake offsets
const QN = 3;   // cube-sphere cells per face for every curved-quad ball in these shots
const push = ({ zoom, fx, fy, sx = 0, sy = 0 }, ...kids) => cam({ zoom, fx, fy, dx: fx - W / 2 + sx, dy: fy - H / 2 + sy }, ...kids);
// progressively drawn stroke (k 0..1)
function draw(d, k, o = {}) {
  if (k <= 0) return '';
  const L = 1000;
  return `<path d="${d}" fill="${o.fill || 'none'}" stroke="${o.stroke || INK}" stroke-width="${o.sw || 7}" stroke-linecap="round" stroke-linejoin="round" pathLength="${L}" stroke-dasharray="${L}" stroke-dashoffset="${(L * (1 - clamp(k))).toFixed(1)}"${o.op !== undefined ? ` opacity="${o.op}"` : ''}/>`;
}
// hand-drawn loop around a point (red marker circle), ~1.15 turns with a little wobble
function scribbleLoop(cx, cy, rx, ry, seed = 1) {
  let d = '';
  for (let i = 0; i <= 64; i++) {
    const a = -2.2 + (i / 64) * Math.PI * 2 * 1.12, w = 1 + 0.05 * Math.sin(i * 0.7 + seed) + i * 0.0012;
    d += (i ? ' L' : 'M') + (cx + Math.cos(a) * rx * w).toFixed(1) + ',' + (cy + Math.sin(a) * ry * w).toFixed(1);
  }
  return d;
}
// curved arrow from (x1,y1) to (x2,y2) with a head; bend sideways by `bend`
function arrowPath(x1, y1, x2, y2, bend = 40) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1;
  const cx = mx - (dy / l) * bend, cy = my + (dx / l) * bend;
  const ang = Math.atan2(y2 - cy, x2 - cx), h = 30;
  const head = `M${(x2 - Math.cos(ang - 0.5) * h).toFixed(1)},${(y2 - Math.sin(ang - 0.5) * h).toFixed(1)} L${x2},${y2} L${(x2 - Math.cos(ang + 0.5) * h).toFixed(1)},${(y2 - Math.sin(ang + 0.5) * h).toFixed(1)}`;
  return [`M${x1},${y1} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2},${y2}`, head];
}
function arrow(x1, y1, x2, y2, k, o = {}) {
  const [body, head] = arrowPath(x1, y1, x2, y2, o.bend ?? 40);
  const sw = o.sw || 9, col = o.color || '#fff';
  let s = '';
  if (o.outline !== false) s += draw(body, k, { sw: sw + 9, stroke: INK }) + (k > 0.85 ? draw(head, (k - 0.85) / 0.15, { sw: sw + 9, stroke: INK }) : '');
  s += draw(body, k, { sw, stroke: col }) + (k > 0.85 ? draw(head, (k - 0.85) / 0.15, { sw, stroke: col }) : '');
  return s;
}
// white hand-lettered label with ink outline
const label = (str, x, y, o = {}) => text(str, x, y, { size: o.size || 58, font: o.font || 'hand', weight: 700, fill: o.fill || '#fff', outline: INK, ow: o.ow || 12, rot: o.rot || 0, anchor: o.anchor });
// small white name card with a pointer underneath. Origin = tip of the pointer (put it just above the head)
function nameCard(str, { size = 58, color = '#fffdf6' } = {}) {
  const w = str.length * size * 0.5 + 50, h = size * 1.22, y0 = -h - 22;
  return path(`M-16,${-24} L0,0 L16,${-24} Z`, { fill: color, sw: 6 }) + rect(-w / 2, y0, w, h, { fill: color, r: 14, sw: 6 }) +
    line(-12, -24, 12, -24, { stroke: color, sw: 8 }) + text(str, 0, y0 + h * 0.74, { size, font: 'print', fill: INK });
}
// yellow year sticker. Origin = centre
function yearTag(str) {
  return rect(-138, -62, 276, 124, { fill: C.yellow, r: 18, sw: 8 }) + circle(-108, -32, 9, { fill: '#fff8dc', sw: 5 }) +
    text(str, 10, 36, { size: 100, font: 'marker', fill: INK });
}
// neon flicker 0..1 after t0
const flick = (t, t0) => (t < t0 ? 0 : keys(t - t0, [[0, 0], [0.04, 1], [0.09, 0.15], [0.14, 1], [0.2, 0.3], [0.26, 1]], ease.linear));
// sparkle star
const star = (x, y, r, col = '#fff6c0') => path(`M${x},${y - r} Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r} Z`, { fill: col, sw: 5 });
// wall clock, hands at given angles. Origin = centre
function wallClock(r, hourA, minA, { face = '#fbf8f0', rim = C.red } = {}) {
  let s = circle(4, 6, r + 4, { fill: C.shadow, stroke: 'none' }) + circle(0, 0, r, { fill: rim }) + circle(0, 0, r * 0.82, { fill: face, sw: 5 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += line(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68, Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76, { sw: i % 3 ? 3 : 6 }); }
  s += line(0, 0, Math.sin(hourA) * r * 0.42, -Math.cos(hourA) * r * 0.42, { sw: 8 }) + line(0, 0, Math.sin(minA) * r * 0.62, -Math.cos(minA) * r * 0.62, { sw: 5, stroke: C.red });
  return s + circle(0, 0, 7, { fill: INK, stroke: 'none' });
}
// quiet floor dressing for the lower third (under captions/UI): soft shadow shapes, a box, a cable, a bin
function floorDressing(y0, t = 0, { dark = '#7a7266' } = {}) {
  return ellipse(540, y0 + 60, 520, 34, { fill: C.shadow, stroke: 'none', op: 0.6 }) +
    path(`M-40,${y0 + 210} L1120,${y0 + 150} L1120,${y0 + 300} L-40,${y0 + 380} Z`, { fill: dark, stroke: 'none', op: 0.35 }) +
    at({ x: 130, y: y0 + 300, s: 0.9 }, cardboardBox({ w: 170, h: 110, d: 40, tape: true })) +
    path(`M300,${y0 + 330} C420,${y0 + 260} 560,${y0 + 360} 700,${y0 + 300} S820,${y0 + 250} 880,${y0 + 280}`, { sw: 10, op: 0.4 }) +
    at({ x: 950, y: y0 + 290 }, path('M-56,-130 L56,-130 L44,0 L-44,0 Z', { fill: C.grey3, sw: 6 }) + line(-50, -112, 50, -112, { sw: 4, op: 0.4 }) + path('M-30,-130 q10,-30 24,-8 q14,-26 26,4', { fill: '#fbf8f0', sw: 4 }));
}
// rolling tumbleweed. Origin = centre
function tumbleweed(r, rot) {
  let s = circle(0, 0, r + 4, { stroke: INK, sw: 7 }) + circle(0, 0, r, { stroke: '#e0bd7c', sw: 8 });
  for (let i = 0; i < 8; i++) { const a = rot + i * 0.8; const d = `M${Math.cos(a) * r},${Math.sin(a) * r} Q${Math.cos(a + 1.6) * r * 0.2},${Math.sin(a + 1.6) * r * 0.2} ${Math.cos(a + 2.6) * r},${Math.sin(a + 2.6) * r}`; s += path(d, { sw: 9 }) + path(d, { stroke: i % 2 ? '#e0bd7c' : '#c99a5a', sw: 5 }); }
  return s;
}
// cobweb in a corner: spokes + sagging rings. Origin = the corner, opening down-right
function cobweb(size, k = 1) {
  let s = '';
  const spokes = 5;
  for (let i = 0; i < spokes; i++) { const a = (i / (spokes - 1)) * Math.PI / 2; s += line(0, 0, Math.cos(a) * size, Math.sin(a) * size, { stroke: '#f4f1ea', sw: 3 }); }
  for (let r = 1; r <= 3; r++) {
    let d = '';
    for (let i = 0; i < spokes; i++) {
      const a = (i / (spokes - 1)) * Math.PI / 2, rr = size * r / 3.4;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      if (!i) d += `M${x},${y}`; else { const am = ((i - 0.5) / (spokes - 1)) * Math.PI / 2; d += ` Q${Math.cos(am) * rr * 0.78},${Math.sin(am) * rr * 0.78} ${x},${y}`; }
    }
    s += path(d, { stroke: '#f4f1ea', sw: 3 });
  }
  return at({ op: k }, s);
}

// =====================================================================================================
export default function (n) {
  const shots = [];

  // ---------------------------------------------------------------------------------------------
  // 1. DINER: three engineers plan Nvidia over a napkin in a Denny's booth (1993)
  {
    const from = n.start('L2') - 0.1, w = (word, nth) => n.word('L2', word, nth) - from;
    const tY = w('1993'), tThree = w('three'), tEng = w('engineers'), tPlan = w('planned'), tNv = w('Nvidia'), tDen = w('Denny'), tBooth = w('booth');
    const S = 1.2, OY = 1063, EDGE = 960, DY = 30;   // DY: the whole table group sits 30 px lower
    const L = (x0, sx, sy) => [(sx - x0) / S, (sy - OY) / S];             // screen point -> local hand position
    shots.push({
      id: 'diner', from,
      sfx: [[tY, 'pop', 0.9], [0.45, 'scribble', 0.5], [tThree, 'pop', 0.7], [tThree + 0.22, 'pop', 0.7], [tThree + 0.44, 'pop', 0.7], [tPlan + 0.2, 'scribble', 0.45], [tDen, 'ding', 0.8]],
      render(t, ctx) {
        const zoom = tween(t, 0, ctx.dur, 1.0, 1.05, ease.inOut);
        const sk = ramp(t, 0.3, tDen + 0.2, ease.linear);                  // napkin sketch progress
        const neon = flick(t, tDen);
        const drawing = t > 0.3 && t < tDen + 0.2;
        const pen = drawing ? L(540, 590 + Math.sin(t * 9) * 14 + sk * 50, 1012 + Math.cos(t * 7.3) * 7) : L(540, 640, 1004);
        const posJ = { ...idle(t, 1), legs: false, mood: 'happy', face: -0.05, lookY: 0.8, lookX: 0.2,
          talk: (t > tPlan - 0.3 && t < tNv + 0.6) ? talk(t, 1) : 0, armL: L(540, 445, 1040), armR: pen,
          holdR: path('M-12,34 L22,-52', { sw: 18 }) + path('M-12,34 L22,-52', { sw: 9, stroke: C.red }) + path('M-12,34 L-16,44', { sw: 6 }) };
        if (t > tDen + 0.1) Object.assign(posJ, { lookY: -0.6, lookX: 0.5, face: 0.15, mouth: 'grin' });
        const posC = { ...idle(t, 2), legs: false, mood: 'happy', face: 0.35, lookX: 0.8, lookY: 0.6,
          armL: L(275, 175, 1012), armR: t > tPlan ? L(275, 400, 984) : L(275, 350, 1004), talk: t > tEng && t < tPlan + 0.1 ? talk(t, 4) * 0.8 : 0 };
        if (t > tDen + 0.25) Object.assign(posC, { face: 0.4, lookY: -0.8, lookX: 0.7, mouth: 'grin' });
        const posU = { ...idle(t, 3), legs: false, mood: t < tPlan ? 'neutral' : 'happy', face: -0.35, lookX: -0.8, lookY: 0.6,
          armL: L(805, 748, 1000), armR: t < tPlan ? 'chin' : L(805, 905, 1006) };
        if (t > tDen + 0.35) Object.assign(posU, { lookY: -0.8, lookX: -0.5, mouth: 'grin' });
        const founders = who(chris, 275, OY, S, posC) + who(curtis, 805, OY, S, posU) + who(jensen, 540, OY, S, posJ);
        const [cdef, cid] = clipRect(-300, EDGE + 9, W + 600, 900);

        const sc = [
          bg('#f0e2c2'),
          // ceiling band + menu board + trim
          rect(-200, -200, W + 400, 380, { fill: '#e3d0a8', stroke: 'none' }),
          rect(150, 40, 780, 110, { fill: '#2e2c36', r: 10 }) + text('COFFEE 25\u00a2   PIE 99\u00a2   PANCAKES', 540, 110, { size: 42, fill: '#f6ecd0', ls: 2 }),
          rect(-200, 168, W + 400, 22, { fill: '#c7c9cf' }),
          // window with night street, blinds
          at({ x: 540, y: 560 }, dinerWindow(940, 600, { t: t + 2, blinds: 0.14 })),
          // neon sign glow on the wall and sign
          neon > 0 ? ellipse(530, 356, 320, 140, { fill: '#ff5d73', stroke: 'none', op: 0.1 * neon }) : '',
          at({ x: 530, y: 352 }, neonSign("Denny's", { w: 360, h: 112, on: neon, size: 88, chain: 80 })),
          // pendant lamps
          at({ x: 170, y: 250 }, pendantLamp({ w: 120, cord: 400 })), at({ x: 975, y: 250 }, pendantLamp({ w: 120, cord: 400 })),
          at({ y: DY },
          // booth back
          at({ x: 540, y: 1000 }, boothBack(1120, 300)),
          // seat front + floor under the table
          at({ x: -20, y: 1100 }, boothSeatFront(1120, 360)), checkerFloor(1460, { tile: 120 }),
          founders,
          // table top (covers bodies), then items
          at({ x: 540, y: 1150 }, dinerTable(1010, 190, { leg: 330, inset: 60 })),
          ellipse(540, 1050, 380, 70, { fill: '#fff3c4', stroke: 'none', op: 0.2 }),      // pool of lamp light
          at({ x: 105, y: 1000, s: 0.85 }, napkinDispenser()), at({ x: 186, y: 994, s: 0.75 }, shaker()), at({ x: 222, y: 996, s: 0.75 }, shaker({ pepper: true })),
          at({ x: 940, y: 1000, s: 0.8 }, sauceBottle({ color: C.red })), at({ x: 992, y: 1004, s: 0.75 }, sauceBottle({ color: C.yellow })),
          at({ x: 556, y: 1030, sy: 0.6, sx: 1.08, r: -2 }, napkinSketch({ w: 330, h: 210, p: sk })),
          cdef + at({ clip: cid }, founders),                                            // hands resting on the table
          at({ x: 300, y: 1122, s: 0.8 }, mug({ color: '#fbf8f0', steam: t })), at({ x: 712, y: 1126, s: 0.8 }, mug({ color: '#f3c9b0', steam: t + 1 })),
          at({ x: 880, y: 1090 }, breakfastPlate({ w: 230 }))),
          // name cards above the heads
          ...[['Jensen', 540, 500, tThree], ['Chris', 275, 502, tThree + 0.22], ['Curtis', 815, 484, tThree + 0.44]].map(([nm, x, y, t0]) =>
            at({ x, y, s: pop(t, t0, 0.3) }, nameCard(nm, { size: 56 }))),
          // 1993 sticker
          at({ x: 188, y: 352, r: -6, s: pop(t, tY, 0.35) * 0.8 }, yearTag('1993')),
        ];
        return push({ zoom, fx: 540, fy: 560 }, ...sc);
      },
    });
  }

  // ---------------------------------------------------------------------------------------------
  // 2. NV1: the proud first chip, and a monitor showing a ball made of curved squares
  {
    const from = n.start('L3') - 0.1, w = (word, nth) => n.word('L3', word, nth) - from;
    const tChip = w('chip'), t3D = w('3D'), tCurved = w('curved'), tSq = w('squares');
    shots.push({
      id: 'nv1', from,
      sfx: [[tChip, 'sparkle', 0.8], [t3D, 'tick', 0.9], [t3D + 0.05, 'rise', 0.4], [tCurved, 'pop', 0.9]],
      render(t, ctx) {
        const zoom = tween(t, 0, ctx.dur, 1.06, 1.12, ease.inOut), fx = tween(t, 0, ctx.dur, 540, 570);
        const on = ramp(t, t3D, t3D + 0.18, ease.out);
        const glowQ = t > tCurved ? 0.5 + 0.5 * Math.sin((t - tCurved) * 8) : 0;
        const ballR = 114 * (0.7 + 0.3 * pop(t, t3D, 0.4));
        const screen = on > 0.02 ? at({ s: on }, ball3d({ kind: 'quad', n: QN, r: ballR, rot: t * 0.9 + 0.3, tilt: 0.42, noShadow: true, glow: glowQ * 0.45 })) :
          (Math.floor(t * 3) % 2 ? rect(-120, -90, 22, 34, { fill: '#7fd07a', stroke: 'none' }) : '');
        const OY = 1222, S = 1.5;
        const cardY = 905 + Math.sin(t * 2.4) * 4;
        const posJ = { ...idle(t, 1), legs: false, mood: 'happy', mouth: t > tChip ? 'grin' : 'smile', face: 0.25, lookX: t > tCurved ? 0.9 : 0.2, lookY: t > tCurved ? 0 : 0.3,
          armL: [(110 - 280) / S, (cardY + 20 - OY) / S], armR: [(468 - 280) / S, (cardY + 20 - OY) / S] };
        const sc = [
          bg('#c9d3c4'),
          rect(-200, -200, W + 400, 330, { fill: '#b9c4b3', stroke: 'none' }), line(-200, 130, W + 200, 130, { sw: 6 }),
          rect(250, 150, 580, 46, { fill: '#e9ecef', r: 10 }) + rect(270, 160, 540, 26, { fill: '#fdfbe9', r: 8, sw: 4 }) + flat('M270,196 L810,196 L900,330 L180,330 Z', '#fdfbe9', 0.18),
          rect(-200, 1440, W + 400, 600, { fill: '#8c8374', stroke: 'none' }), line(-200, 1440, W + 200, 1440), floorDressing(1440, t),
          // wall: pegboard, calendar, shelf
          at({ x: 52, y: 330 }, pegboard(400, 290)),
          at({ x: 578, y: 410, r: 3 }, rect(-74, -84, 148, 176, { fill: '#fbf8f0' }) + rect(-74, -84, 148, 46, { fill: C.red }) + text('1995', 0, -50, { size: 40, fill: '#fff' }) +
            Array.from({ length: 12 }, (_, i) => rect(-60 + (i % 4) * 32, -24 + Math.floor(i / 4) * 34, 24, 24, { sw: 3, op: 0.5 })).join('') + circle(0, -96, 6, { fill: INK, stroke: 'none' })),
          rect(720, 450, 340, 20, { fill: C.woodDark }) + at({ x: 760, y: 450 }, cardboardBox({ w: 90, h: 70, d: 26, tape: false })) +
            rect(860, 360, 26, 90, { fill: C.blue, sw: 5 }) + rect(888, 372, 26, 78, { fill: C.orange, sw: 5 }) + rect(916, 352, 26, 98, { fill: C.teal, sw: 5 }),
          // sparkle rays behind the card
          t > tChip ? at({ x: 300, y: cardY, s: pop(t, tChip, 0.4) }, rays(0, 0, 60, 330, 14, '#fff3b0', t * 0.4, 0.55)) : '',
          // Jensen behind the bench, holding the card up like a trophy
          who(jensen, 280, OY, S, posJ),
          at({ x: 290, y: cardY, r: -3, s: 0.88 }, graphicsCard({ label: 'NV1', sticker: '3D!' })),
          // the arm lines curl over the card edges
          path(`M92,${cardY + 52} Q98,${cardY + 12} 128,${cardY + 6}`, { sw: 21 }), path(`M486,${cardY + 52} Q480,${cardY + 12} 450,${cardY + 6}`, { sw: 21 }),
          // bench
          at({ x: 540, y: 1150 }, workbench(980, 290)),
          // cable from card to monitor
          path(`M${470},${cardY + 40} C560,${1130} 600,1130 640,1080`, { sw: 14 }) + path(`M${470},${cardY + 40} C560,${1130} 600,1130 640,1080`, { sw: 6, stroke: C.grey4 }),
          at({ x: 708, y: 1112 }, crtMonitor({ w: 460, h: 372, screen, on })),
          at({ x: 712, y: 1128, s: 0.75 }, keyboard({ w: 360 })),
          at({ x: 960, y: 1118, s: 0.7 }, solderingIron()),
          at({ x: 140, y: 1126, s: 0.62 }, mug({ color: C.teal, steam: t })),
          // sparkles
          ...[[150, 760, 0], [450, 760, 0.12], [520, 990, 0.24], [90, 1010, 0.06]].map(([x, y, d]) => t > tChip + d ? at({ x, y, s: popInOut(t, tChip + d, tChip + d + 1.3) * (0.8 + 0.2 * Math.sin(t * 9 + x)) }, star(0, 0, 30)) : ''),
          // "curved squares" label + arrow
          t > tCurved ? at({ x: 0, y: 0 }, arrow(715, 645, 705, 752, ramp(t, tCurved, tCurved + 0.25, ease.out), { bend: -24 })) : '',
          at({ x: 628, y: 612, r: -4, s: pop(t, tCurved, 0.3) }, label('curved squares', 0, 0, { size: 68 })),
        ];
        return push({ zoom, fx, fy: 900 }, ...sc);
      },
    });
  }

  // ---------------------------------------------------------------------------------------------
  // 3. TRIANGLES: DirectX picks triangles, everyone follows, NV1 is left alone
  {
    const from = n.word('L3', 'Then') - 0.05, w = (word, nth) => n.word('L3', word, nth) - from;
    const tMs = w('Microsoft'), tTri = w('triangles'), tEvery = w('everyone'), tFol = w('followed');
    const land = tMs + 0.3;
    shots.push({
      id: 'triangles', from,
      sfx: [[tMs, 'whoosh', 0.7], [land, 'thud', 1], [land + 0.02, 'boom', 0.6], [tTri, 'stamp', 1], [tTri + 0.15, 'sparkle', 0.5], [tEvery, 'swish', 0.8], [tEvery + 0.3, 'swish', 0.6], [tFol + 0.5, 'fail', 0.35]],
      render(t, ctx) {
        const zoom = tween(t, 0, ctx.dur, 1.08, 1.14, ease.inOut);
        const sh = shake(t, land, 16, 0.45) + shake(t, tTri, 12, 0.35);
        const boardY = t < tMs ? -400 : t < land ? tween(t, tMs, land, -400, 430, ease.in) : 430 - Math.abs(Math.sin((t - land) * 14)) * 26 * Math.max(0, 1 - (t - land) / 0.4);
        const triOn = ramp(t, tTri + 0.05, tTri + 0.25, ease.out);
        const left = t > tEvery + 0.45;                                     // the NV1 side is deserted
        // the crowd: two staggered rows, back row smaller; everyone first faces the NV1 screen, then runs right
        let back = '', front = '';
        const ROWS = [
          { sc: 0.54, y: 1168, x0: [400, 520, 640], x1: [700, 810, 920], delay: 0.1, ids: [3, 5, 7] },
          { sc: 0.66, y: 1270, x0: [340, 460, 580], x1: [640, 750, 860], delay: 0, ids: [2, 4, 6] },
        ];
        ROWS.forEach((row, ri) => row.x0.forEach((x0, k) => {
          const i = ri * 3 + k, t0 = tEvery + row.delay + k * 0.06 + rnd(i) * 0.05, run = ramp(t, t0, t0 + 0.6, ease.inOut);
          const x = lerp(x0, row.x1[k], run), moving = run > 0.02 && run < 0.98, ph = t * 15 + i * 1.7;
          const fig = who(extra(row.ids[k]), x, row.y - (moving ? Math.abs(Math.sin(ph)) * 10 : 0), row.sc, {
            ...idle(t, i + 10), face: run > 0 ? 0.8 : (t > tMs && t < tEvery ? 0 : -0.6), lookX: run > 0 ? 1 : (t > tMs && t < tEvery ? 0 : -1), lookY: t > tMs && run === 0 ? -1 : 0,
            mood: t > tTri ? 'happy' : (t > tMs ? 'surprised' : 'neutral'), stride: moving ? Math.sin(ph) : 0, lean: moving ? 9 : 0,
            armL: moving ? [-80 + Math.sin(ph) * 40, -180] : (k === 0 && t < tMs ? 'chin' : 'down'),
            armR: moving ? [80 + Math.sin(ph) * 40, -200] : (t > land && t < tEvery && k === 1 ? 'point' : 'down'),
          });
          if (ri === 0) back += fig; else front += fig;
        }));
        const crowd = back + front;
        const jMood = t < tMs ? 'happy' : t < tEvery ? 'surprised' : t < tFol + 0.3 ? 'worried' : 'sad';
        const posJ = { ...idle(t, 1), mood: jMood, face: t > tEvery ? 0.5 : 0.25, lookX: t > tEvery ? 1 : 0.3, lookY: t > tMs && t < tEvery ? -1 : 0,
          armL: t > tFol + 0.3 ? 'down' : 'hip', armR: t > tEvery && t < tFol + 0.3 ? 'out' : (t > tFol + 0.3 ? 'down' : 'hip'), sweat: t > tFol ? t * 1.5 : 0, tilt: t > tFol + 0.3 ? -7 : 0 };
        const curved = ball3d({ kind: 'quad', n: QN, r: 86, rot: t * 0.8, tilt: 0.42, noShadow: true });
        const tri = triOn > 0.02 ? at({ s: triOn }, ball3d({ kind: 'tri', r: 86, rot: t * 0.8, tilt: 0.42, noShadow: true })) : '';
        let planks = '';
        for (let i = 0; i < 6; i++) planks += line(-200, 1200 + i * i * 22 + i * 30, W + 200, 1200 + i * i * 22 + i * 30, { sw: 4, op: 0.25 });
        planks += floorDressing(1160, t, { dark: '#7d7588' });
        const sc = [
          bg('#cfcbd8'),
          rect(-200, -200, W + 400, 330, { fill: '#bdb8c9', stroke: 'none' }), line(-200, 130, W + 200, 130, { sw: 6 }),
          ...[180, 640].map(x => rect(x, 150, 260, 36, { fill: '#e9ecef', r: 8 }) + rect(x + 14, 158, 232, 20, { fill: '#fdfbe9', r: 6, sw: 3 })),
          // wall: window strip with a sunny sky on the left, plant on the right
          at({ x: 70, y: 380 }, rect(0, 0, 150, 220, { fill: '#bfe3f2', r: 6 }) + line(75, 0, 75, 220, { sw: 5 }) + rect(-10, 216, 170, 18, { fill: C.grey1, r: 5 })),
          rect(-200, 1160, W + 400, 800, { fill: '#8f8798', stroke: 'none' }), rect(-200, 1126, W + 400, 34, { fill: 'rgba(0,0,0,0.14)', stroke: 'none' }), line(-200, 1160, W + 200, 1160), planks,
          // two tables with monitors
          rect(170, 960, 420, 30, { fill: C.wood }) + rect(186, 990, 388, 170, { fill: C.woodDark }),
          rect(630, 960, 420, 30, { fill: C.wood }) + rect(646, 990, 388, 170, { fill: C.woodDark }),
          at({ x: 385, y: 964 }, crtMonitor({ w: 340, h: 290, screen: curved, on: 1 })),
          at({ x: 830, y: 964 }, crtMonitor({ w: 340, h: 290, screen: tri, on: triOn, color: '#d8d6d0' })),
          at({ x: 540, y: 950, r: 8, s: 0.28 }, graphicsCard({ label: 'NV1' })),
          left ? at({ x: 221, y: 640 }, cobweb(112, ramp(t, tEvery + 0.45, tEvery + 0.8))) : '',
          // people
          who(jensen, 225, 1196, 1.02, posJ),
          crowd,
          left ? at({ x: tween(t, tEvery + 0.45, ctx.dur + 0.1, -60, 520, ease.linear), y: 1150 - Math.abs(Math.sin(t * 7)) * 40 }, tumbleweed(58, t * 6)) : '',
          // DirectX board drops from the ceiling
          at({ x: 540, y: boardY },
            line(-260, -140, -300, -700, { sw: 6 }) + line(260, -140, 300, -700, { sw: 6 }),
            rect(-410, -140, 820, 280, { fill: C.navy, r: 18 }) + rect(-396, -126, 792, 252, { stroke: '#46507a', sw: 5, r: 12 }),
            text('DirectX', 0, -40, { size: 116, font: 'print', fill: '#fff' }), text('from Microsoft', 0, 32, { size: 56, font: 'print', fill: '#c3c9e6' }),
            t > tTri ? at({ x: 0, y: 116, r: -4, s: lerp(1.8, 1, ramp(t, tTri, tTri + 0.1, ease.out)), op: ramp(t, tTri, tTri + 0.06) },
              rect(-320, -46, 640, 92, { stroke: C.red, sw: 10, r: 12, fill: '#fbf8f0' }) + text('TRIANGLES ONLY', 0, 26, { size: 72, font: 'marker', fill: C.red })) : ''),
        ];
        return push({ zoom, fx: 540, fy: 880, sx: sh, sy: sh * 0.6 }, ...sc);
      },
    });
  }

  // ---------------------------------------------------------------------------------------------
  // 4. FLOP: a sales chart diving off the bottom, a pile of unsold NV1 boxes, red FLOP stamp
  {
    const from = n.start('L4') - 0.1, w = (word, nth) => n.word('L4', word, nth) - from;
    const tFlop = w('flopped');
    shots.push({
      id: 'flop', from,
      sfx: [[0.02, 'whoosh', 0.4], [tFlop, 'stamp', 1], [tFlop + 0.02, 'fail', 0.8]],
      render(t, ctx) {
        const sh = shake(t, tFlop, 18, 0.4);
        const chartK = ramp(t, 0, 0.42, ease.out);
        // chart: rises a little then dives through the bottom axis
        const pts = [[0, 0.5], [0.2, 0.42], [0.36, 0.36], [0.5, 0.48], [0.64, 0.78], [0.78, 1.08], [0.88, 1.32]];
        const cw = 640, ch = 300, cx0 = 210, cy0 = 400;
        const d = 'M' + pts.map(([u, v]) => `${cx0 + u * cw},${cy0 + v * ch}`).join(' L');
        const [lx, ly] = [cx0 + 0.88 * cw, cy0 + 1.32 * ch];
        const boxes = [[270, 1186, 0], [530, 1186, -2], [790, 1186, 1], [400, 1012, 3], [660, 1012, -3]];
        let bx = '';
        boxes.forEach(([x, y, r], i) => { bx += at({ x, y, r }, cardboardBox({ w: 240, h: 170, d: 50, label: 'NV1', labelSize: 68, mark: i === 1 || i === 4 ? 'UNSOLD' : '' })); });
        let planks = '';
        for (let i = 0; i < 6; i++) planks += line(-200, 1230 + i * i * 22 + i * 34, W + 200, 1230 + i * i * 22 + i * 34, { sw: 4, op: 0.22 });
        const sc = [
          bg('#c2bcb0'),
          rect(-200, -200, W + 400, 330, { fill: '#aea89c', stroke: 'none' }), line(-200, 130, W + 200, 130, { sw: 6 }),
          rect(-200, 1180, W + 400, 800, { fill: '#857d70', stroke: 'none' }), rect(-200, 1146, W + 400, 34, { fill: 'rgba(0,0,0,0.14)', stroke: 'none' }), line(-200, 1180, W + 200, 1180), planks,
          ellipse(540, 1196, 470, 30, { fill: C.shadow, stroke: 'none' }),
          // chart on the wall
          rect(cx0 - 44, cy0 - 96, cw + 88, ch + 136, { fill: '#fbf8f0', r: 10 }),
          text('NV1 SALES', cx0 + cw / 2, cy0 - 30, { size: 58, font: 'print' }),
          ...[0.33, 0.66].map(v => line(cx0, cy0 + v * ch, cx0 + cw, cy0 + v * ch, { sw: 3, op: 0.25 })),
          line(cx0, cy0, cx0, cy0 + ch, { sw: 5 }) + line(cx0, cy0 + ch, cx0 + cw, cy0 + ch, { sw: 5 }),
          draw(d, chartK, { stroke: C.red, sw: 14 }),
          chartK > 0.97 ? path(`M${lx - 34},${ly - 22} L${lx},${ly} L${lx + 14},${ly - 38}`, { stroke: C.red, sw: 14 }) : '',
          bx,
          // FLOP stamp over the pile
          t > tFlop ? at({ x: 540, y: 930, s: lerp(2.4, 1, ramp(t, tFlop, tFlop + 0.09, ease.out)), op: ramp(t, tFlop, tFlop + 0.05) }, stamp('FLOP', { size: 230, rot: -12 })) : '',
        ];
        return push({ zoom: tween(t, 0, ctx.dur, 1.0, 1.04), fx: 540, fy: 760, sx: sh, sy: sh * 0.5 }, ...sc);
      },
    });
  }

  // ---------------------------------------------------------------------------------------------
  // 5. SEGA DEAL: the NV2 contract, a mystery console, a ticking clock, Jensen's growing dread
  {
    const from = n.word('L4', 'Worse') - 0.05, w = (word, nth) => n.word('L4', word, nth) - from;
    const tSega = w('Sega'), tHired = w('hired'), tNext = w('next'), tCons = w('console'), tChip = w('chip');
    shots.push({
      id: 'segaDeal', from,
      sfx: [[tSega, 'whoosh', 0.6], [tSega + 0.12, 'pop', 0.8], [tHired + 0.05, 'scribble', 0.6], [tCons, 'pop', 0.8], [tChip, 'pop', 0.9], [tChip + 0.1, 'tick', 0.6], [tChip + 0.35, 'tick', 0.6]],
      render(t, ctx) {
        const zoom = tween(t, 0, ctx.dur, 1.0, 1.08, ease.inOut);
        const OY = 1214, S = 1.6, JX = 360;
        const up = pop(t, tSega, 0.35), cY = 840;                          // contract pops up in his hand
        const dread = ramp(t, tCons, tChip + 0.3);
        const posJ = { ...idle(t, 1), legs: false, mood: t < tNext ? 'neutral' : 'worried', face: 0.4, lookX: t > tCons && t < tChip ? -0.8 : 0.9, lookY: t > tCons && t < tChip ? 0.6 : 0.2,
          wide: t > tChip, sweat: t > tCons + 0.2 ? (t - tCons) * 1.2 : 0, mouth: t > tChip ? 'wavy' : undefined,
          armL: [-70, -84], armR: t < tSega ? [(560 - JX) / S, (1092 - OY) / S] : [(572 - JX) / S, (cY + 40 - OY) / S] };
        // clock hands spin faster as the deadline nears
        const spin = t * 0.6 + Math.max(0, t - tNext) * t * 2.2;
        const sig = ramp(t, tHired, tHired + 0.6, ease.linear);
        const contract = up <= 0 ? '' : at({ x: 732, y: cY, r: 4 - (1 - up) * 10, s: up },
          rect(-176, -230, 352, 460, { fill: '#fffdf6', r: 6 }), rect(-176, -230, 352, 460, { stroke: 'rgba(0,0,0,0.06)', sw: 16, r: 6 }),
          text('CONTRACT', 0, -164, { size: 56, font: 'print', ls: 3 }), line(-120, -146, 120, -146, { sw: 4 }),
          text('SEGA + NVIDIA', 0, -86, { size: 52, font: 'print', fill: C.blueDark }),
          text('NV2: chip for the', 0, -18, { size: 40, font: 'print' }), text('next console', 0, 26, { size: 40, font: 'print' }),
          ...[64, 90].map(y => path(`M-140,${y} q16,-8 32,0 t32,0 t32,0 t32,0 t32,0 t32,0 t32,0 t32,0`, { sw: 3, op: 0.35 })),
          line(-150, 172, -20, 172, { sw: 3 }), line(20, 172, 150, 172, { sw: 3 }),
          draw('M-140,160 c10,-30 20,-30 18,0 c0,-20 14,-26 18,-6 c6,-16 14,-10 20,-2 c8,-10 16,-6 22,0', sig, { stroke: C.blueDark, sw: 5 }),
          draw('M30,160 c12,-34 22,-28 16,2 c10,-24 22,-20 24,-4 l20,-12 c4,10 10,12 30,-2', clamp(sig * 1.4 - 0.4), { stroke: C.blueDark, sw: 5 }),
          text('signed', 0, 210, { size: 30, font: 'hand', weight: 700, op: sig }));
        const sc = [
          bg('#c6cfd6'),
          rect(-200, -200, W + 400, 330, { fill: '#b4bec7', stroke: 'none' }), line(-200, 130, W + 200, 130, { sw: 6 }),
          // bookshelf left, window strip, clock + deadline note
          at({ x: 40, y: 330 }, rect(0, 0, 230, 480, { fill: C.woodDark }) + [0, 1, 2].map(r => rect(14, 14 + r * 156, 202, 140, { fill: '#6b4a32', sw: 5 }) +
            Array.from({ length: 6 }, (_, i) => rect(24 + i * 32, 14 + r * 156 + 140 - (70 + rnd(i + r * 7) * 50), 26, 70 + rnd(i + r * 7) * 50, { fill: [C.red, C.blue, C.yellow, C.teal, C.orange, C.green][(i + r) % 6], sw: 4 })).join('')).join('')),
          at({ x: 840, y: 420 }, wallClock(86, spin / 12, spin)),
          at({ x: 640, y: 420, r: -6, s: pop(t, tNext, 0.3) }, rect(-80, -60, 160, 120, { fill: C.yellow, sw: 6 }) + text('DUE', 0, -6, { size: 46, font: 'marker', fill: C.red }) + text('SOON!', 0, 40, { size: 38, font: 'marker', fill: C.red })),
          who(jensen, JX, OY, S, posJ),
          // desk
          path(`M-40,1080 L${W + 40},1080 L${W + 60},1150 L-60,1150 Z`, { fill: C.wood }), rect(-80, 1150, W + 160, 36, { fill: C.wood }), rect(-60, 1186, W + 120, 400, { fill: C.woodDark }),
          line(-60, 1360, W + 60, 1360, { sw: 4, op: 0.35 }),
          ...[130, 950].map(x => rect(x - 110, 1400, 220, 140, { fill: '#7a4c30', r: 6, sw: 5 }) + rect(x - 30, 1460, 60, 14, { fill: C.grey2, r: 6, sw: 4 })),
          rect(-200, 1586, W + 400, 600, { fill: '#9b917f', stroke: 'none' }), line(-200, 1586, W + 200, 1586), floorDressing(1586, t, { dark: '#8a806e' }),
          // pen + mug on desk
          at({ x: 600, y: 1130, r: -12 }, rect(-70, -7, 140, 14, { fill: C.navy, r: 7, sw: 5 }) + path('M70,-7 L92,0 L70,7 Z', { fill: '#e9e2cf', sw: 4 })),
          // console + gamepad
          t > tCons ? at({ x: 236, y: 1146, s: pop(t, tCons, 0.35) * 0.92 }, gameConsole({ q: pop(t, tChip, 0.35) }), at({ x: -150, y: -10, r: 8, s: 0.7 }, gamepad({}))) : '',
          t > tChip ? at({ x: 250, y: 862 + Math.sin(t * 6) * 6, r: 8, s: pop(t, tChip + 0.06, 0.35) }, text('?', 0, 50, { size: 170, font: 'marker', fill: C.yellow, outline: INK, ow: 16 })) : '',
          contract,
          // the arm line curls over the contract edge
          up > 0.6 ? path(`M548,${cY + 74} Q556,${cY + 40} 588,${cY + 34}`, { sw: 21 }) : '',
        ];
        return push({ zoom, fx: 540, fy: 820 }, ...sc);
      },
    });
  }

  // ---------------------------------------------------------------------------------------------
  // 6. DOOMED: the NV2 blueprint shows the very same curved-square ball
  {
    const from = n.word('L4', 'Same') - 0.05, w = (word, nth) => n.word('L4', word, nth) - from;
    const tDoom = w('doomed'), tDesign = w('design');
    shots.push({
      id: 'doomed', from,
      sfx: [[0.0, 'scribble', 0.8], [tDoom + 0.12, 'stamp', 1], [tDoom + 0.14, 'boom', 0.7]],
      render(t, ctx) {
        const zoom = tween(t, 0, ctx.dur, 1.0, 1.08, ease.out);
        const sh = shake(t, tDoom + 0.12, 16, 0.4);
        const BX = 560, BY = 740;
        // blueprint sheet
        let grid = '';
        for (let x = -100; x < W + 100; x += 60) grid += line(x, -100, x, H + 100, { stroke: '#ffffff', sw: 2, op: 0.12 });
        for (let y = -100; y < H + 100; y += 60) grid += line(-100, y, W + 100, y, { stroke: '#ffffff', sw: 2, op: 0.12 });
        const wl = { stroke: '#eef6ff', sw: 5 };
        const sc = [
          bg('#2a5d9c'), grid,
          // title block
          rect(170, 330, 740, 92, { ...wl, fill: '#2a5d9c' }), text('NV2  prototype', 540, 396, { size: 60, font: 'print', fill: '#eef6ff' }),
          // chip outline around the ball (pins kept clear of the title)
          rect(BX - 270, BY - 270, 540, 540, { ...wl, r: 20 }),
          ...Array.from({ length: 8 }, (_, i) => { const p = BX - 210 + i * 60; return line(p, BY - 270, p, BY - 298, wl) + line(p, BY + 270, p, BY + 298, wl) + line(BX - 270, p - BX + BY, BX - 298, p - BX + BY, wl) + line(BX + 270, p - BX + BY, BX + 298, p - BX + BY, wl); }),
          at({ x: BX, y: BY }, ball3d({ kind: 'quad', n: QN, r: 200, rot: 0.6 + t * 0.5, tilt: 0.42, lines: 'white' })),
          text('quads', BX + 240, BY + 252, { size: 40, font: 'print', fill: '#eef6ff', anchor: 'end' }),
          // lower sheet: dimension line + drawing title block (quiet background detail)
          line(BX - 270, 1440, BX + 270, 1440, { ...wl, sw: 3, op: 0.5 }) + line(BX - 270, 1420, BX - 270, 1460, { ...wl, sw: 3, op: 0.5 }) + line(BX + 270, 1420, BX + 270, 1460, { ...wl, sw: 3, op: 0.5 }),
          at({ op: 0.55 }, rect(560, 1560, 420, 220, wl) + line(560, 1630, 980, 1630, wl) + line(560, 1700, 980, 1700, wl) + line(760, 1630, 760, 1780, wl) +
            text('DWG 002', 660, 1676, { size: 36, font: 'print', fill: '#eef6ff' }) + text('REV A', 870, 1676, { size: 36, font: 'print', fill: '#eef6ff' }) + text('3D CHIP', 770, 1608, { size: 40, font: 'print', fill: '#eef6ff' })),
          at({ op: 0.4 }, rect(100, 1560, 360, 220, wl) + path('M140,1740 L280,1600 L420,1740 Z', { ...wl, sw: 3 }) + circle(280, 1690, 40, { ...wl, sw: 3 })),
          // red marker circle + arrow + label
          draw(scribbleLoop(BX, BY, 240, 240, 2), ramp(t, 0.0, 0.24, ease.out), { stroke: C.red, sw: 16 }),
          arrow(300, 1056, 372, 935, ramp(t, 0.08, 0.26, ease.out), { color: C.red, outline: false, sw: 14, bend: 30 }),
          at({ x: 360, y: 1134, r: -4, s: pop(t, 0.06, 0.25) }, text('same design!', 0, 0, { size: 78, font: 'marker', fill: C.red, outline: '#fbf8f0', ow: 12 })),
          // DOOMED stamp
          t > tDoom + 0.1 ? at({ x: 560, y: 760, s: lerp(2.3, 1, ramp(t, tDoom + 0.1, tDoom + 0.19, ease.out)), op: ramp(t, tDoom + 0.1, tDoom + 0.14) }, stamp('DOOMED', { size: 150, rot: -14 })) : '',
        ];
        // Jensen reaction inset, bottom-right corner of the action zone
        const horror = t > tDoom + 0.12;
        const [cdef, cid] = clipRect(-150, -150, 300, 300, 150);
        const inset = at({ x: 755, y: 1040, s: 0.88 },
          circle(6, 8, 152, { fill: 'rgba(0,0,0,0.3)', stroke: 'none' }),
          circle(0, 0, 150, { fill: '#e9c9a0', stroke: 'none' }),
          cdef + at({ clip: cid }, at({ x: 0, y: 400, s: 0.95 }, person(jensen, { ...idle(t, 1), legs: false, mood: horror ? 'surprised' : 'worried', mouth: horror ? 'gasp' : 'wavy', wide: horror, sweat: t * 2, armL: horror ? 'face' : 'down', armR: horror ? 'face' : 'down', lookX: -0.8, face: -0.2 }))),
          circle(0, 0, 150, { sw: 10 }));
        return push({ zoom, fx: 560, fy: 820, sx: sh, sy: sh * 0.5 }, ...sc) + at({ x: sh * 0.5, y: 0 }, inset);
      },
    });
  }

  return shots;
}
