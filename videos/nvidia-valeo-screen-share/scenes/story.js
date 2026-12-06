// "Nvidia's Worst Screen Share": the set-up shots. leave (L2), copy (L3), project (L4).
import { W, H, C, INK, zoomAt, at, tween, ramp, keys, pop, popInOut, shake, wob, rnd, ease, clamp, lerp, bg, rect, circle, ellipse, line, path, poly, flat, text, textBlock } from '../../../engine/core.js';
import { person, idle, talk, blink, nameTag } from '../../../engine/character.js';
import { boxOfStuff, plant, wallClock } from '../../../engine/props/office.js';
import { labelTag, sparkle } from '../../../engine/props/stagecraft.js';
import { stamp } from '../../../engine/props/basics.js';
import { UI, flatMonitor, desktop, progressBar, usbStick, carSide, folderIcon } from '../props/call.js';
import { engineer, engineerBadge, valeoA, nvMate } from '../cast.js';

const push = (zoom, fx, fy, ...kids) => zoomAt({ zoom, fx, fy }, ...kids);
const fileIcon = (col = C.blue) => path('M-22,-30 h28 l16,16 v44 h-44 Z', { fill: '#fffdf6', sw: 5 }) + path('M6,-30 v16 h16', { sw: 4 }) + flat('M-22,8 h44 v14 h-44 Z', col);

// a simple office door with a sign above. Origin = floor centre. open 0..1 (dark gap + light).
function door({ w = 300, h = 640, open = 0, leaf = '#7a8a6a', sign = '', signFill = '#2a2932', signInk = '#fff', light = '#fff3c4' } = {}) {
  let s = rect(-w / 2 - 26, -h - 26, w + 52, h + 26, { fill: '#e9e4d8' });
  s += rect(-w / 2, -h, w, h, { fill: open > 0 ? light : '#2a2932' });
  const lw = w * (1 - 0.82 * open);
  s += rect(-w / 2, -h, lw, h, { fill: leaf }) + rect(-w / 2 + 22, -h + 30, lw - 44, h * 0.42, { r: 6, fill: 'rgba(255,255,255,0.12)', sw: 4 }) + rect(-w / 2 + 22, -h + 60 + h * 0.42, lw - 44, h * 0.42, { r: 6, fill: 'rgba(0,0,0,0.1)', sw: 4 });
  s += circle(-w / 2 + lw - 26, -h * 0.5, 11, { fill: '#d9b25a', sw: 4 });
  if (sign) { const sw = sign.length * 44 + 70; s += rect(-sw / 2, -h - 150, sw, 96, { r: 12, fill: signFill }) + text(sign, 0, -h - 82, { size: 66, font: 'marker', fill: signInk }); }
  return s;
}

// ---------------------------------------------------------------- 2. LEAVE (L2)
function drawLeave(t, w) {
  const tLeft = w('L2', 'left'), tNv = w('L2', 'Nvidia'), tGer = w('L2', 'Germany');
  const z = tween(t, 0, 4.8, 1.0, 1.06, ease.linear);
  let s = bg('#d9d2c2');
  for (let i = 0; i < 10; i++) s += flat(`M${-60 + i * 130},-100 h56 V1240 h-56 Z`, 'rgba(255,255,255,0.14)');
  const FY = 1240;
  s += rect(-60, FY, W + 120, H, { fill: '#9c8f7c', stroke: 'none' }) + rect(-60, FY - 30, W + 120, 30, { fill: 'rgba(0,0,0,0.14)', stroke: 'none' }) + line(-60, FY, W + 60, FY);
  for (let i = -2; i < 10; i++) s += line(540 + (i - 4) * 160, FY, 540 + (i - 4) * 300, H, { sw: 4, op: 0.25 });
  for (let k = 1; k < 5; k++) s += line(-60, FY + k * k * 40, W + 60, FY + k * k * 40, { sw: 4, op: 0.2 });
  // ceiling lights
  for (const x of [200, 540, 880]) s += rect(x - 90, -40, 180, 30, { r: 8, fill: '#fff6d8', sw: 5 });
  // the two doors
  const vOpen = keys(t, [[tLeft - 0.5, 0], [tLeft - 0.2, 1], [tLeft + 0.9, 1], [tLeft + 1.3, 0]]);
  const nOpen = keys(t, [[tNv - 0.6, 0], [tNv - 0.2, 1]]);
  const vs = 1 + 0.08 * popInOut(t, w('L2', 'Valeo') - 0.05, w('L2', 'Valeo') + 0.4, 0.12);
  s += at({ x: 215, y: FY }, door({ leaf: '#3fae6a', open: vOpen, sign: '', light: '#e9f5e0' }));
  s += at({ x: 215, y: FY - 640 - 100, s: vs }, rect(-150, -48, 300, 96, { r: 12, fill: '#3fae6a' }) + text('VALEO', 0, 22, { size: 66, font: 'marker', fill: '#fff' }));
  s += at({ x: 865, y: FY }, door({ leaf: '#2a2932', open: nOpen, light: '#e9ffd0' }));
  const ns = 1 + 0.08 * popInOut(t, tNv - 0.05, tNv + 0.4, 0.12);
  s += at({ x: 865, y: FY - 640 - 100, s: ns }, rect(-160, -48, 320, 96, { r: 12, fill: '#2a2932' }) + text('NVIDIA', 0, 22, { size: 66, font: 'marker', fill: UI.nv }));
  // between the doors: a framed car poster and a water cooler
  s += at({ x: 540, y: 600 }, rect(-120, -90, 240, 180, { r: 6, fill: '#6e4a32' }) + rect(-104, -74, 208, 148, { fill: '#cfe6ef', sw: 5 }) + at({ y: 50, s: 0.33 }, carSide({ color: '#d9603b' })));
  s += at({ x: 560, y: FY }, rect(-50, -250, 100, 250, { r: 10, fill: '#e3ded2' }) + rect(-36, -400, 72, 150, { r: 24, fill: '#9fd3ee', sw: 6 }) + rect(-14, -190, 28, 18, { r: 4, fill: C.blue, sw: 4 }));
  // the engineer walks from one door to the other with a box of his things
  const walk = ramp(t, tLeft - 0.1, tNv + 0.25, ease.inOut);
  const ex = lerp(215, 865, walk), moving = walk > 0.01 && walk < 0.99;
  const stride = moving ? Math.sin(t * 13) : 0, hop = moving ? -Math.abs(Math.sin(t * 13)) * 10 : 0;
  const S = 1.2;
  s += at({ x: ex, y: FY - 25 + hop, s: S }, person(walk > 0.6 ? engineerBadge : engineer, { ...idle(t, 4), face: walk < 0.02 ? 0 : 0.55, mood: 'happy', stride: stride * 0.8, armL: [-60, -200], armR: [60, -200], bob: hop * 0.2 }));
  s += at({ x: ex + 4, y: FY - 25 - 160 * S + hop, s: 0.9 }, boxOfStuff({ w: 170, h: 110, seed: 2 }));
  // "2021" and "GERMANY"
  const y21 = pop(t, w('L2', '2021') - 0.05);
  let out = push(z, 540, 820, s);
  if (y21 > 0) out += at({ x: 540, y: 380, s: y21, r: -4 }, labelTag('2021', { size: 96, fill: C.yellow, color: INK }));
  const g = pop(t, tGer - 0.05);
  if (g > 0) out += at({ x: 455, y: 660, s: g, r: 3 }, rect(-250, -66, 500, 132, { r: 66, fill: '#fffdf6' }) +
    rect(-210, -33, 84, 22, { fill: INK, stroke: 'none' }) + rect(-210, -11, 84, 22, { fill: C.red, stroke: 'none' }) + rect(-210, 11, 84, 22, { fill: C.yellow, stroke: 'none' }) + rect(-210, -33, 84, 66, { sw: 5 }) +
    text('GERMANY', 48, 27, { size: 76, font: 'marker' }));
  return out;
}

// ---------------------------------------------------------------- 3. COPY (L3): Valeo's allegation
function drawCopy(t, w) {
  const tSays = w('L3', 'says'), tTook = w('L3', 'took'), tNum = w('L3', '27,000');
  const z = tween(t, 0, 4.6, 1.0, 1.07, ease.linear);
  let s = bg('#2c3452');
  for (let i = 0; i < 10; i++) s += flat(`M${-60 + i * 130},-100 h56 V1200 h-56 Z`, 'rgba(255,255,255,0.03)');
  // night window with the moon and an office tower
  s += rect(660, 330, 380, 330, { fill: '#1a1f38', r: 8 }) + circle(950, 410, 40, { fill: '#f6e7b0', stroke: 'none' }) + circle(966, 398, 36, { fill: '#1a1f38', stroke: 'none' });
  for (let i = 0; i < 3; i++) s += rect(690 + i * 110, 520 - i * 40, 90, 200, { fill: '#232a48', stroke: 'none' });
  for (let i = 0; i < 9; i++) s += rect(705 + (i % 3) * 110 + (i % 2) * 30, 560 - ((i / 3) | 0) * 30, 14, 18, { fill: '#f6e7b0', stroke: 'none', op: 0.7 });
  s += line(850, 330, 850, 660, { sw: 6 }) + line(660, 495, 1040, 495, { sw: 6 }) + rect(646, 654, 408, 22, { fill: C.grey2, r: 6 });
  // wall clock: late
  s += at({ x: 190, y: 420 }, circle(0, 0, 80, { fill: '#fbf8f0' }) + line(0, 0, -8, -52, { sw: 7 }) + line(0, 0, 40, -10, { sw: 6 }) + circle(0, 0, 8, { fill: INK, stroke: 'none' }));
  // desk with a lamp glow
  const DY = 1170;
  s += `<ellipse cx="420" cy="${DY - 200}" rx="520" ry="380" fill="#ffe7a0" opacity="0.12" filter="url(#glow)"/>`;
  s += rect(-60, DY - 16, W + 120, 40, { fill: '#6e4a32', r: 6 }) + rect(-60, DY + 24, W + 120, H, { fill: '#4a3226', stroke: 'none' }) + line(-60, DY + 24, W + 60, DY + 24);
  // the monitor: copying progress
  const p = ramp(t, tTook, tNum + 0.2, ease.inOut);
  const count = Math.round(27000 * p);
  const MW = 560, MH = 380, iw = MW - 36, ih = MH - 36;
  let scr = desktop(iw, ih, { wall: '#3a5a7a', inner: '' });
  scr += rect(40, 70, iw - 80, ih - 130, { r: 14, fill: UI.win, sw: 5 }) + text('COPYING...', iw / 2, 140, { size: 50, font: 'marker', fill: C.navy });
  scr += at({ x: iw / 2, y: 210 }, progressBar(p, { w: iw - 140, color: C.red }));
  scr += text(count.toLocaleString('en-US') + ' files', iw / 2, 282, { size: 40, font: 'print', weight: 700, fill: INK });
  s += at({ x: 380, y: DY }, flatMonitor(MW, MH, { content: scr }));
  // the USB stick on the desk, files flying into it
  const USB = [620, DY - 30];
  s += at({ x: USB[0], y: USB[1], r: -8, s: 0.9 + 0.08 * Math.abs(Math.sin(t * 8)) * (p > 0 && p < 1 ? 1 : 0) }, usbStick({ color: C.red }));
  if (t > tTook && t < tNum + 0.4) for (let i = 0; i < 6; i++) {
    const k = ((t - tTook) * 1.4 + i / 6) % 1, x0 = 430, y0 = 720;
    const x = lerp(x0, USB[0], k), y = lerp(y0, USB[1], k) - Math.sin(k * Math.PI) * 220;
    s += at({ x, y, s: 0.8 * (1 - k * 0.5), r: k * 200 + i * 40 }, fileIcon([C.blue, C.green, C.orange][i % 3]));
  }
  // the engineer at the desk, glancing over his shoulder
  const look = keys(t, [[0, -0.6], [tSays + 0.1, -0.6], [tSays + 0.35, 0.7], [tTook + 0.8, 0.7], [tTook + 1.1, -0.6]]);
  s += at({ x: 805, y: DY + 120, s: 1.45 }, person(engineer, { ...idle(t, 4), legs: false, shadow: false, face: look, lookX: look, mood: 'worried', sweat: t > tSays ? t : 0, armL: [-150, -230], armR: 'table' }));
  let out = push(z, 520, 820, s);
  // "VALEO SAYS" tag: this shot is Valeo's account
  const vs = pop(t, tSays - 0.05);
  if (vs > 0) out += at({ x: 300, y: 390, s: vs, r: -6 }, labelTag('VALEO SAYS', { size: 64, fill: '#3fae6a' }));
  const nb = pop(t, tNum - 0.05, 0.36);
  if (nb > 0) out += at({ x: 540, y: 1080, s: nb, r: -3 }, labelTag('27,000+ FILES', { size: 80, fill: C.red }));
  return out;
}

// ---------------------------------------------------------------- 4. PROJECT (L4)
function drawProject(t, w) {
  const tCar = w('L4', "carmaker's"), tSw = w('L4', 'software'), tSen = w('L4', 'sensors'), tUp = w('L4', 'teamed');
  const z = tween(t, 0, 5.3, 1.0, 1.06, ease.linear);
  let s = bg('#b9bcc0');
  // test garage: block wall, roll-up door, hazard stripes, a tyre stack
  for (let r = 0; r < 14; r++) for (let c = 0; c < 6; c++) s += rect(-60 + c * 200 + (r % 2) * 100, -20 + r * 90, 196, 86, { fill: r % 3 ? '#c2c5c8' : '#b4b7ba', stroke: 'rgba(0,0,0,0.12)', sw: 3 });
  const FY = 1200;
  s += rect(-60, FY, W + 120, H, { fill: '#7f8286', stroke: 'none' }) + line(-60, FY, W + 60, FY);
  for (let i = 0; i < 14; i++) s += poly([[-60 + i * 90, FY - 40], [-20 + i * 90, FY - 40], [-60 + i * 90, FY], [-100 + i * 90, FY]], { fill: i % 2 ? C.yellow : INK, stroke: 'none' });
  s += line(-60, FY - 40, W + 60, FY - 40, { sw: 5 });
  // parking bay lines on the floor
  s += line(120, FY + 10, 40, H, { stroke: '#fbf8f0', sw: 14 }) + line(960, FY + 10, 1040, H, { stroke: '#fbf8f0', sw: 14 });
  s += at({ x: 110, y: FY - 40 }, [0, 1, 2].map(i => ellipse(0, -i * 50 - 25, 70, 30, { fill: '#2b2a33' }) + ellipse(0, -i * 50 - 25, 30, 12, { fill: '#4a4952', sw: 4 })).join(''));
  // the car
  const sensors = ramp(t, tSen - 0.1, tSen + 0.3);
  s += at({ x: 540, y: FY + 40, s: 1.15 }, carSide({ w: 600, color: '#e8e4d8', sensors, t }));
  // two people from the two companies, either side
  const up = t > tUp - 0.05, cheer = ramp(t, tUp - 0.1, tUp + 0.15, ease.back);
  s += at({ x: 175, y: FY + 60, s: 1.15 }, person(nvMate, { ...idle(t, 1), face: 0.4, lookX: 0.6, mood: up ? 'happy' : 'neutral', armL: 'hip', armR: up ? [lerp(100, 140, cheer), lerp(-200, -440, cheer)] : 'hip' }));
  s += at({ x: 915, y: FY + 60, s: 1.15 }, person(valeoA, { ...idle(t, 2), face: -0.4, lookX: -0.6, mood: up ? 'happy' : 'neutral', armR: 'hip', armL: up ? [lerp(-100, -140, cheer), lerp(-200, -440, cheer)] : 'hip' }));
  let out = push(z, 540, 900, s);
  // "A CARMAKER" tag on the car
  const cm = pop(t, tCar - 0.05);
  if (cm > 0) out += at({ x: 540, y: 975, s: cm, r: 3 }, labelTag('A CARMAKER', { size: 50, fill: C.navy }));
  // the two job cards; they slide together on "teamed up"
  const join = ramp(t, tUp - 0.15, tUp + 0.2, ease.back);
  const card = (x, k, head, who, col, glyph) => at({ x, y: 500, s: k, r: (x < 540 ? -4 : 4) * (1 - join) },
    rect(-200, -150, 400, 300, { r: 24, fill: '#fffdf6' }) + rect(-200, -150, 400, 84, { r: 24, fill: col }) + rect(-200, -90, 400, 24, { fill: col, stroke: 'none' }) + line(-200, -66, 200, -66, { sw: 6 }) +
    text(who, 0, -92, { size: 58, font: 'marker', fill: who === 'NVIDIA' ? UI.nv : '#fff' }) + text(head, 0, 120, { size: 56, font: 'marker' }) + glyph);
  const k1 = pop(t, tSw - 0.05), k2 = pop(t, tSen - 0.05);
  const swGlyph = at({ y: 20 }, rect(-90, -40, 180, 90, { r: 10, fill: '#262833', sw: 5 }) + line(-66, -16, 0, -16, { stroke: '#7cc26a', sw: 8 }) + line(-50, 8, 50, 8, { stroke: '#f2c14e', sw: 8 }) + line(-66, 30, 20, 30, { stroke: '#8fb8f0', sw: 8 }));
  const snGlyph = at({ y: 20 }, circle(-40, 0, 34, { fill: '#d6d2c8', sw: 5 }) + circle(-40, 0, 14, { fill: '#5b5a60', sw: 4 }) + path('M10,-30 q24,30 0,60 M36,-48 q38,48 0,96', { stroke: C.orange, sw: 7 }));
  if (k1 > 0) out += card(lerp(285, 335, join), k1, 'SOFTWARE', 'NVIDIA', '#2a2932', swGlyph);
  if (k2 > 0) out += card(lerp(795, 745, join), k2, 'SENSORS', 'VALEO', '#3fae6a', snGlyph);
  const pl = pop(t, tUp + 0.05);
  if (pl > 0) out += at({ x: 540, y: 520, s: pl }, circle(0, 0, 58, { fill: C.yellow }) + text('+', 0, 30, { size: 96, font: 'marker' })) + at({ x: 540, y: 380, s: popInOut(t, tUp, tUp + 0.6, 0.12), r: t * 80 }, sparkle(40));
  return out;
}

export default function (n) {
  const rel = (from) => (id, word, nth) => n.word(id, word, nth) - from;
  const sLeave = n.start('L2') - 0.1, sCopy = n.start('L3') - 0.08, sProj = n.start('L4') - 0.08;
  const a = rel(sLeave), b = rel(sCopy), c = rel(sProj);
  return [
    { id: 'leave', from: sLeave, sfx: [[a('L2', '2021'), 'pop'], [a('L2', 'left') - 0.4, 'swish', 0.6], [a('L2', 'Nvidia') - 0.2, 'swish', 0.6], [a('L2', 'Germany'), 'pop', 0.8]], render: t => drawLeave(t, a) },
    { id: 'copy', from: sCopy, sfx: [[b('L3', 'says'), 'stamp', 0.8], [b('L3', 'took'), 'type', 0.7], [b('L3', '27,000'), 'ding']], render: t => drawCopy(t, b) },
    { id: 'project', from: sProj, sfx: [[c('L4', "carmaker's"), 'pop', 0.6], [c('L4', 'software'), 'pop'], [c('L4', 'sensors'), 'pop'], [c('L4', 'sensors') + 0.3, 'tick', 0.6], [c('L4', 'teamed'), 'ding']], render: t => drawProject(t, c) },
  ];
}
