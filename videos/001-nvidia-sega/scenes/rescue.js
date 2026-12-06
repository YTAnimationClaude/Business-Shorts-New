// "How Sega Saved Nvidia": the CONFESSION and the RESCUE (narration lines L5-L8).
// Shots: crazy, confess, payus, silence, yes, lifeline, sixMonths, layoffs, lastChip.
import { W, H, C, INK, cam, at, tween, ramp, keys, pop, popInOut, shake, wob, rnd, text, textBlock, rect, circle, ellipse, line, path, poly, flat, rays, bg, ease, clamp, lerp } from '../../../engine/core.js';
import { person, idle, talk, blink, bubble, nameTag } from '../../../engine/character.js';
import { frame } from '../../../engine/props/basics.js';
import { skyline, bigWindow, curtain, execDesk, nameplate, deskLamp, deskPhone, execChair, plant, wallClock, rug, execDoor, lightSpill, sconce, crtMonitor, officeChair, workDesk, boxOfStuff, whiteboard, hangingLamp } from '../../../engine/props/office.js';
import { cheque, waves, boat, bucket, splash, stormCloud, rain, lightning, lifeRing, hourglass, tearCalendar, gravestone, flatline, pokerChips, pokerTable, siliconChip } from '../../../engine/props/drama.js';
import { jensen, chris, curtis, irimajiri, extra } from '../cast.js';

// ---- small shared helpers ----------------------------------------------------------------------------
// camera that zooms about the frame point (fx, fy) without moving it (core cam() centres the focus point instead)
const zcam = (o, ...kids) => cam({ zoom: o.zoom, fx: o.fx, fy: o.fy, dx: o.fx - W / 2 + (o.dx || 0), dy: o.fy - H / 2 + (o.dy || 0) }, ...kids);
// name tag with a hand-drawn arrow from the label to (ax, ay); k = pop scale
function tag(str, x, y, ax, ay, k = 1, o = {}) {
  if (k <= 0) return '';
  const size = o.size || 52, lines = String(str).split('\n');
  const sx = o.fromX ?? x, sy = o.fromY ?? (ay > y ? y + 22 : y - size * lines.length * 0.9);
  const mx = (sx + ax) / 2 + (o.bend ?? 40), my = (sy + ay) / 2;
  const ang = Math.atan2(ay - my, ax - mx), hl = 26;
  const head = `M${ax - Math.cos(ang - 0.5) * hl},${ay - Math.sin(ang - 0.5) * hl} L${ax},${ay} L${ax - Math.cos(ang + 0.5) * hl},${ay - Math.sin(ang + 0.5) * hl}`;
  const arrow = path(`M${sx},${sy} Q${mx},${my} ${ax},${ay}`, { stroke: '#fff', sw: 16 }) + path(head, { stroke: '#fff', sw: 16 }) +
    path(`M${sx},${sy} Q${mx},${my} ${ax},${ay}`, { sw: 7 }) + path(head, { sw: 7 });
  const label = lines.map((l, i) => nameTag(l, 0, i * size * 0.95, { size: i ? size * 0.8 : size })).join('');
  return at({ x, y, s: k }, at({ x: -x, y: -y }, arrow), label);
}
// a dark radial vignette in frame pixels (centre cx, cy; fully dark at radius r; clear inside r * inner)
const vignette = (op = 0.6, cx = 540, cy = 860, r = 1000, id = 'rv', inner = 0.45) =>
  `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"><stop offset="${inner}" stop-color="#0b0a10" stop-opacity="0"/><stop offset="1" stop-color="#0b0a10" stop-opacity="${op}"/></radialGradient></defs>` +
  `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="url(#${id})"/>`;
// extra sweat drops around a head (head centre hx,hy in frame coords, scale s)
const sweatDrops = (hx, hy, s, t, n = 2, k = 1) => {
  let out = '';
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? -1 : 1, ph = (t * 0.9 + i * 0.37) % 1;
    const x = hx + side * (88 + i * 6) * s, y = hy + (-70 + i * 26 + ph * 50) * s;
    out += at({ x, y, s: s * k * 0.95 }, path('M0,-14 q-12,20 0,28 q12,-8 0,-28 Z', { fill: '#9fd3ee', sw: 4 }));
  }
  return out;
};
// three thought dots appearing one by one inside a thought bubble
function thinkDots(x, y, t, t0s, tx, ty) {
  const k = pop(t, t0s[0] - 0.12, 0.3);
  if (k <= 0) return '';
  let dots = '';
  t0s.forEach((t0, i) => { const p = pop(t, t0, 0.25); if (p > 0) dots += circle(-56 + i * 56, 0, 17 * p, { fill: INK, stroke: 'none' }); });
  return at({ x, y, s: k }, bubble(' ', 0, 0, { thought: true, w: 250, h: 120, tx: tx - x, ty: ty - y }), dots);
}
// the executive office back wall (wainscot, window with a skyline, curtains, carpet)
function execRoom({ floorY = 1240, winX = 640, winY = 560, winW = 560, winH = 440, sky = '#f3cf98', dusk = 0, t = 0 } = {}) {
  const wall = '#c7ab80', wainTop = floorY - 300;
  let s = rect(-200, -200, W + 400, floorY + 200, { fill: wall, stroke: 'none' });
  // wallpaper stripes
  for (let x = -180; x < W + 200; x += 90) s += rect(x, -200, 36, wainTop + 200, { fill: 'rgba(255,255,255,0.07)', stroke: 'none' });
  s += flat(`M-200,-200 H${W + 200} V240 Q${W / 2},360 -200,240 Z`, 'rgba(0,0,0,0.08)');
  // crown moulding
  s += rect(-200, 220, W + 400, 26, { fill: '#8a5a3a', sw: 5 }) + rect(-200, 246, W + 400, 10, { fill: 'rgba(0,0,0,0.15)', stroke: 'none' });
  // wainscot
  s += rect(-200, wainTop, W + 400, floorY - wainTop, { fill: '#7a4a2c', stroke: 'none' }) + rect(-200, wainTop - 16, W + 400, 22, { fill: '#5c3a26', sw: 5 });
  for (let x = -150; x < W + 200; x += 210) s += rect(x, wainTop + 34, 170, floorY - wainTop - 80, { fill: 'rgba(0,0,0,0.12)', sw: 4, r: 4 });
  // window with skyline
  const view = at({ x: -winW / 2 - 20, y: winH / 2 + 4 }, skyline(winW + 60, winH * 0.82, { seed: 11, far: dusk ? '#8c8ca8' : '#b4b2c6', near: dusk ? '#5d6180' : '#8086a3', tower: 0.3, towerH: 1.0 }));
  const sun = circle(winW * 0.3, -winH * 0.1, 46, { fill: '#fbe3a8', stroke: 'none', op: 0.9 });
  s += at({ x: winX, y: winY }, bigWindow(winW, winH, { sky, view: flat(`M${-winW / 2},${-winH / 2} H${winW / 2} V${-winH / 6} H${-winW / 2} Z`, 'rgba(255,255,255,0.18)') + sun + view, cols: 3, frame: '#e9dfc8' }));
  s += at({ x: winX - winW / 2 - 60, y: winY - winH / 2 - 40 }, curtain(winH + 150, 130, { side: -1, color: '#6f2a33' }));
  s += at({ x: winX + winW / 2 + 60, y: winY - winH / 2 - 40 }, curtain(winH + 150, 130, { side: 1, color: '#6f2a33' }));
  s += rect(winX - winW / 2 - 150, winY - winH / 2 - 62, winW + 300, 18, { fill: '#5c3a26', r: 8 });
  // carpet floor
  s += rect(-200, floorY, W + 400, H - floorY + 300, { fill: '#6b3532', stroke: 'none' }) + line(-200, floorY, W + 200, floorY);
  return s;
}

export default function (n) {
  const out = [];
  const W_ = (from) => (id, word, nth) => n.word(id, word, nth) - from;

  // ======================================================================================================
  // 1. crazy: Jensen outside the big door, gulps, then pushes it open on "crazy"
  {
    const from = n.start('L5') - 0.1, w = W_(from);
    const tJ = w('L5', 'Jensen'), tC = w('L5', 'crazy'), tGulp = tJ + 0.55;
    out.push({
      id: 'crazy', from,
      sfx: [[tJ, 'pop', 0.6], [tGulp, 'swish', 0.4], [tC - 0.05, 'whoosh'], [tC + 0.12, 'rise', 0.5]],
      render(t, ctx) {
        const open = ramp(t, tC, tC + 0.45, ease.out);
        const push = ramp(t, tC - 0.12, tC + 0.12, ease.out);
        const zoom = tween(t, 0, ctx.dur, 1.0, 1.07, ease.linear) + 0.03 * ramp(t, tC, tC + 0.5, ease.out);
        const gulp = Math.max(0, Math.sin(clamp((t - tGulp) / 0.35) * Math.PI));
        const floorY = 1240, dx = 640;
        const wall = '#dccaa6';
        let set = rect(-200, -200, W + 400, floorY + 200, { fill: wall, stroke: 'none' });
        for (let x = -180; x < W + 200; x += 80) set += rect(x, -200, 30, 1100, { fill: 'rgba(255,255,255,0.08)', stroke: 'none' });
        set += rect(-200, 200, W + 400, 30, { fill: '#8a5a3a', sw: 5 });
        set += rect(-200, 930, W + 400, floorY - 930, { fill: '#7a4a2c', stroke: 'none' }) + rect(-200, 914, W + 400, 22, { fill: '#5c3a26', sw: 5 });
        for (let x = -160; x < W + 200; x += 190) set += rect(x, 966, 150, 230, { fill: 'rgba(0,0,0,0.12)', sw: 4, r: 4 });
        set += rect(-200, floorY, W + 400, H, { fill: '#5e2c2a', stroke: 'none' }) + line(-200, floorY, W + 200, floorY);
        set += flat(`M${dx - 260},${floorY} L${dx + 260},${floorY} L${dx + 520},${H} L${dx - 520},${H} Z`, '#7c2f2c') + path(`M${dx - 230},${floorY + 14} L${dx - 470},${H}`, { stroke: '#d9b25a', sw: 6 }) + path(`M${dx + 230},${floorY + 14} L${dx + 470},${H}`, { stroke: '#d9b25a', sw: 6 });
        // sconces + frame + plant
        set += at({ x: 960, y: 640 }, sconce());
        set += at({ x: 960, y: floorY }, plant({ h: 380, sway: wob(t, 0.6, 2) }));
        set += at({ x: dx, y: floorY }, execDoor({ w: 400, h: 690, open, swing: -1, sign: 'SEGA', plate: 'Mr.\nIrimajiri' }));
        set += at({ x: dx, y: floorY }, lightSpill(400, H - floorY, { open, x0: -200, x1: 0 }));
        // Jensen
        const jx = 240 + 30 * push, jy = 1400, js = 1.8;
        const after = t > tC - 0.05;
        const pose = {
          ...idle(t, 1), face: 0.55, lookX: 0.7, lookY: gulp * 0.6,
          mood: after ? 'determined' : 'worried', mouth: after ? 'flat' : (gulp > 0.2 ? 'wavy' : 'wavy'),
          sweat: after ? 0 : t * 1.4, bob: (idle(t, 1).bob) + gulp * 8,
          armR: after ? [lerp(100, 190, push), lerp(-170, -290, push)] : [64, -190], armL: after ? 'hip' : [-60, -200],
          lean: 7 * push, stride: 0.35 * push,
        };
        let j = at({ x: jx, y: jy, s: js }, person(jensen, pose));
        if (!after) j += sweatDrops(jx + 10, jy - 372 * js, js, t, 1);
        const gk = popInOut(t, tGulp - 0.05, tGulp + 0.55);
        const gulpTxt = gk > 0 ? at({ x: jx + 230, y: jy - 372 * js + 120, s: gk, r: -8 }, text('gulp!', 0, 0, { size: 66, font: 'hand', weight: 700, fill: '#fff', outline: INK, ow: 11 })) : '';
        const nt = tag('Jensen Huang', 300, 400, jx + 20, jy - 372 * js - 185, pop(t, tJ), { bend: -60, size: 62 });
        const crazyK = pop(t, tC + 0.05, 0.3);
        const spark = crazyK > 0 ? at({ x: jx + 235, y: 600, s: crazyK, r: 14 }, text('!', 0, 0, { size: 120, font: 'marker', fill: C.yellow, outline: INK, ow: 14 })) : '';
        const warm = open > 0 ? flat(`M0,0 H${W} V${H} H0 Z`, '#ffe9a8', 0.1 * open) : '';
        return zcam({ zoom, fx: 520, fy: 860, dx: shake(t, tC + 0.1, 6, 0.3) }, set, j, gulpTxt, warm, nt, spark);
      },
    });
  }

  // ======================================================================================================
  // 2. confess: inside the executive office
  {
    const from = n.word('L5', 'He') - 0.05, w = W_(from);
    const tOur = w('L5', 'our'), tWont = w('L5', "won't"), tWork = w('L5', 'work'), tFind = w('L5', 'Find'), tEnd = n.wordEnd('L5', 'partner') - from;
    const t1End = n.wordEnd('L5', 'work') - from;
    out.push({
      id: 'confess', from,
      sfx: [[tOur - 0.02, 'pop', 0.7], [tWork + 0.15, 'ding', 0.35], [tFind - 0.02, 'pop', 0.7]],
      render(t, ctx) {
        const zoom = tween(t, 0, ctx.dur, 1.0, 1.06, ease.linear);
        const surprised = t > tWork, stunned = t > tFind + 0.15;
        let s = execRoom({ winX: 720, winY: 560, winW: 560, winH: 440 });
        s += at({ x: 160, y: 430 }, frame(170, 210, { fill: '#9fc7b8', art: path('M-50,50 L-10,-10 L20,30 L40,0 L60,50 Z', { fill: '#5d8c6a', sw: 4 }) + circle(30, -50, 18, { fill: C.yellow, sw: 4 }) }));
        s += at({ x: 1010, y: 1240 }, plant({ h: 470, sway: wob(t, 0.5, 4) }));
        s += at({ x: 640, y: 1290 }, rug(1000, 120));
        // Irimajiri behind the desk
        const ix = 765, iy = 1110, is = 1.6;
        const ip = {
          ...idle(t, 4), face: -0.45, lookX: -0.8,
          mood: stunned ? 'surprised' : surprised ? 'surprised' : 'happy', mouth: stunned ? 'gasp' : surprised ? 'o' : 'smile',
          wide: surprised, legs: false, lean: stunned ? -4 : 0,
          armL: [-112, -92], armR: [112, -92],
        };
        s += at({ x: ix, y: iy, s: is }, execChair({ top: 500 })) + at({ x: ix, y: iy, s: is }, person(irimajiri, ip));
        s += at({ x: ix, y: 1010 }, execDesk(660, 380));
        s += at({ x: 960, y: 985, s: 0.8 }, deskLamp());
        s += at({ x: 700, y: 1004 }, nameplate('S. IRIMAJIRI', { w: 300, size: 44 }));
        s += at({ x: 545, y: 990, s: 0.7 }, deskPhone());
        // teacup
        const cupJ = shake(t, tWork + 0.05, 4, 0.4);
        s += at({ x: 900 + cupJ, y: 1000 }, ellipse(0, 0, 44, 10, { fill: '#fbf8f0', sw: 5 }) + path('M-28,-4 L28,-4 L22,-40 L-22,-40 Z', { fill: '#fbf8f0', sw: 5 }) + ellipse(0, -40, 22, 6, { fill: '#9b6a2a', sw: 4 }));
        // surprise marks
        const ek = pop(t, tWork + 0.08, 0.3);
        const ek2 = pop(t, tFind + 0.2, 0.3);
        if (ek > 0) s += at({ x: ix + 150, y: iy - 372 * is - 130, s: ek2 > 0 ? 1 + 0.2 * Math.sin(ek2 * Math.PI) : ek, r: 12 }, text(ek2 > 0 ? '!!' : '!', 0, 0, { size: 110, font: 'marker', fill: C.yellow, outline: INK, ow: 14 }));
        // Jensen standing in front
        const jx = 205, jy = 1380, js = 1.6;
        const speaking = (t > tOur - 0.05 && t < t1End + 0.05) || (t > tFind - 0.05 && t < tEnd + 0.05);
        const jp = {
          ...idle(t, 1), face: 0.55, lookX: 0.8, mood: 'worried', mouth: 'wavy',
          talk: speaking ? talk(t, 2) : 0, sweat: t * 1.3,
          armR: t > tFind ? [150, -250] : t > tOur ? [120, -290] : [60, -200], armL: t > tOur ? [-40, -210] : 'down',
        };
        s += at({ x: jx, y: jy, s: js }, person(jensen, jp));
        // bubbles
        const mouthX = jx + 60, mouthY = jy - 372 * js + 80;
        const b1 = pop(t, tOur - 0.06, 0.3), b2 = pop(t, tFind - 0.06, 0.3);
        if (b1 > 0) s += at({ x: 250, y: 385, s: b1 }, bubble("Our chip\nwon't work.", 0, 0, { size: 56, tx: 140 - 250, ty: 655 - 385 }));
        if (b2 > 0) s += at({ x: 340, y: 562, s: b2 }, bubble('Find another\npartner.', 0, 0, { size: 56, tx: 255 - 340, ty: 655 - 562 }));
        return zcam({ zoom, fx: 560, fy: 720 }, s);
      },
    });
  }

  // ======================================================================================================
  // 3. payus: extreme close-up on Jensen, nervous grin
  {
    const from = n.start('L6') - 0.08, w = W_(from);
    const tPay = w('L6', 'pay'), tDie = w('L6', 'die'), tEnd = n.wordEnd('L6', 'die') - from;
    out.push({
      id: 'payus', from,
      sfx: [[tPay - 0.1, 'pop', 0.7], [tDie + 0.02, 'thud', 0.8], [tDie + 0.05, 'fail', 0.45]],
      render(t, ctx) {
        const zoom = tween(t, 0, ctx.dur, 1.0, 1.08, ease.linear);
        let s = execRoom({ winX: 1100, winY: 520 });
        s += at({ x: 270, y: 470 }, frame(240, 190, { fill: '#c9a27a', art: circle(0, 0, 40, { fill: C.red, sw: 4 }) }));
        const hx = 400, hy = 830, js = 3.2;
        const talking = t > tPay - 0.08 && t < tEnd;
        const dead = t > tDie + 0.08;
        const jp = {
          ...idle(t, 1), face: 0.12, lookX: 0.5, lookY: -0.2,
          mood: 'worried', mouth: 'grin', talk: talking ? talk(t, 3) * 0.85 : 0, eyes: dead ? 'happy' : undefined,
          blush: 1, sweat: t * 1.6, tilt: (idle(t, 1).tilt) + (dead ? -5 : 0),
          armL: [-26, -246], armR: [26, -246], legs: false,
        };
        s += at({ x: hx, y: hy + 372 * js, s: js }, person(jensen, jp));
        s += sweatDrops(hx + 20, hy, js, t, 3);
        s += vignette(0.85, 420, 800, 1050, 'payVig', 0.4);
        const bk = pop(t, tPay - 0.12, 0.3);
        if (bk > 0) s += at({ x: 690, y: 400, s: bk }, bubble('...but pay\nus anyway?', 0, 0, { size: 66, tx: -110, ty: 170 }));
        // gravestone
        const gk = pop(t, tDie, 0.35);
        if (gk > 0) s += at({ x: 840, y: 1160, s: gk * 1.1, r: 3 * Math.sin(t * 3) }, gravestone({ label: 'NVIDIA', sub: 'R.I.P.', w: 230, h: 280 }));
        return zcam({ zoom, fx: 460, fy: 820, dx: shake(t, tDie, 9, 0.35) }, s);
      },
    });
  }

  // ======================================================================================================
  // 4. silence: Irimajiri thinking, the clock ticking
  {
    const from = n.start('L7') - 0.1, w = W_(from);
    const tName = w('L7', 'Shoichiro'), tSaid = w('L7', 'said'), tSaidEnd = n.wordEnd('L7', 'said') - from;
    const tickT = [];
    for (let k = 0.2; k < 2.85; k += 0.5) tickT.push(+k.toFixed(2));
    out.push({
      id: 'silence', from,
      sfx: [...tickT.map((k, i) => [k, 'tick', i % 2 ? 0.55 : 0.85]), [tName - 0.03, 'pop', 0.6]],
      render(t, ctx) {
        const zoom = tween(t, 0, ctx.dur, 1.0, 1.09, ease.inOut);
        let s = execRoom({ winX: 700, winY: 540, winW: 640, winH: 460, sky: '#e9c08c', dusk: 1 });
        // clock
        const ticks = tickT.filter(k => t >= k).length;
        const lastTick = tickT.filter(k => t >= k).pop() ?? -1;
        const ck = 1 + 0.06 * Math.max(0, 1 - (t - lastTick) / 0.15);
        s += at({ x: 215, y: 500, s: ck }, wallClock(30 + ticks * 1, { r: 105 }));
        if (lastTick >= 0 && t - lastTick < 0.35) s += at({ x: 215 + (ticks % 2 ? -10 : 10), y: 360, s: pop(t, lastTick, 0.12), r: ticks % 2 ? -8 : 8 }, text(ticks % 2 ? 'TICK' : 'TOCK', 0, 0, { size: 60, font: 'marker', fill: '#fff', outline: INK, ow: 9 }));
        // Irimajiri close
        const ix = 590, is = 2.7, hy = 680, iy = hy + 372 * is;
        const squint = ramp(t, 0.5, 1.3);
        const life = idle(t, 4);
        const ip = {
          ...life, face: -0.1, lookX: lerp(-0.4, 0.8, squint), lookY: lerp(0.1, -0.9, squint),
          mood: 'neutral', brow: lerp(0, -2, squint), mouth: squint > 0.5 ? 'smirk' : 'flat',
          blink: Math.max(blink(t, 4), 0.25 * squint), legs: false,
          armL: [-104, -170], armR: [40, -300],
        };
        // one raised brow (thinking), drawn over the rig's brow in head coordinates
        const fx = ip.face * 22 + ip.lookX * 6, by = -6 + ip.lookY * 6 - 34, bx = 31 + fx, ang = ip.brow;
        const raise = squint > 0.3 ? at({ y: life.bob * 0.4 }, at({ y: -288 + life.bob, r: life.tilt }, at({ y: -84 },
          line(bx - 13, by + ang, bx + 13, by - ang, { sw: 12, stroke: irimajiri.skin }) +
          path(`M${bx - 15},${by - 8 * squint} Q${bx},${by - 26 * squint} ${bx + 16},${by - 12 * squint}`, { sw: 6 })))) : '';
        s += at({ x: ix, y: iy, s: is }, execChair({ top: 500 })) + at({ x: ix, y: iy, s: is }, person(irimajiri, ip) + raise);
        // glint on the glasses
        const gl = ramp(t, 1.0, 1.35, ease.linear);
        if (gl > 0 && gl < 1) s += at({ x: ix - 84 + gl * 60, y: hy - 30 }, flat('M-8,-26 L4,-26 L-4,26 L-16,26 Z', '#fff', 0.9));
        s += at({ x: 600, y: 1235 }, execDesk(900, 300));
        s += at({ x: 300, y: 1200, s: 0.9 }, nameplate('S. IRIMAJIRI', { w: 300, size: 44 }));
        s += tag('Shoichiro Irimajiri\nSega', 350, 1060, ix - 160, hy + 250, pop(t, tName), { size: 64, fromY: 992, bend: 60 });
        s += thinkDots(790, 370, t, [tSaid - 0.02, tSaid + 0.18, tSaid + 0.36], ix + 150, hy - 180);
        s += vignette(0.6, 600, 700, 1150, 'silVig', 0.45);
        return zcam({ zoom, fx: 600, fy: 700 }, s);
      },
    });
  }

  // ======================================================================================================
  // 5. yes: a burst of relief
  {
    const from = n.word('L7', 'yes') - 0.06;
    out.push({
      id: 'yes', from, punch: false,
      sfx: [[0, 'ding'], [0.02, 'cheer', 0.7], [0.03, 'sparkle', 0.6]],
      render(t, ctx) {
        const k = ramp(t, 0, 0.18, ease.out);
        const zoom = lerp(1.16, 1.0, k);
        let s = bg('#f6c945') + rays(540, 700, 60, 1400, 22, '#f8dc7a', t * 0.8) + rays(540, 700, 60, 1400, 22, '#fbe8a8', t * 0.8 + 0.07, 0.5);
        const ix = 540, is = 2.6, hy = 720, iy = hy + 372 * is;
        s += at({ x: ix, y: iy, s: is }, person(irimajiri, { ...idle(t, 4), mood: 'happy', mouth: 'grin', eyes: 'happy', legs: false, armL: 'cheer', armR: [150, -330], blush: 1 }));
        s += at({ x: 540, y: 1190 }, execDesk(980, 500, { depth: 40 })) + at({ x: 300, y: 1184 }, nameplate('S. IRIMAJIRI', { w: 300, size: 44 }));
        // confetti stars
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + 0.3, d = 260 + 220 * ramp(t, 0, 0.6, ease.out) + rnd(i) * 80;
          const k2 = pop(t, 0.03 * i, 0.2);
          if (k2 > 0) s += at({ x: 540 + Math.cos(a) * d * 1.05, y: 720 + Math.sin(a) * d * 0.9, s: k2 * (0.7 + rnd(i + 3) * 0.6), r: t * 120 + i * 40 },
            path('M0,-30 L8,-8 L30,0 L8,8 L0,30 L-8,8 L-30,0 L-8,-8 Z', { fill: [C.red, '#fff', C.green, C.blue][i % 4], sw: 5 }));
        }
        s += at({ x: 540, y: 400, s: pop(t, 0, 0.14), r: -4 }, bubble('', 0, 0, { w: 560, h: 240, tx: -40, ty: 190 }) + text('YES.', 0, 58, { size: 176, font: 'marker', fill: C.red }));
        return zcam({ zoom, fx: 540, fy: 640, dx: shake(t, 0.02, 10, 0.25) }, s);
      },
    });
  }

  // ======================================================================================================
  // 6. lifeline: the cheque flies in, then patches the sinking boat
  {
    const from = n.word('L7', 'Five') - 0.05, w = W_(from);
    const tFive = w('L7', 'Five'), tFor = w('L7', 'for'), tSink = w('L7', 'sinking'), tComp = w('L7', 'company');
    const tLand = tComp + 0.22;
    const HX = 40, HY = -96;                      // the leak, in boat-local units
    out.push({
      id: 'lifeline', from,
      sfx: [[tFive, 'cash'], [tFor + 0.02, 'whoosh', 0.7], [tFor + 0.25, 'splash', 0.45], [tSink - 0.1, 'boom', 0.35], [tLand, 'splash', 0.9], [tLand + 0.03, 'stamp', 0.5]],
      render(t, ctx) {
        const reveal = ramp(t, tFor, tFor + 0.3, ease.out);
        const zoom = tween(t, tFor, ctx.dur, 1.0, 1.05, ease.linear);
        const landed = t >= tLand;
        // --- the stormy sea ---
        const flash = Math.max(0, 1 - Math.abs(t - (tSink - 0.1)) / 0.12);
        let s = bg(flash > 0 ? '#9aa2bd' : '#59627c');
        s += at({ x: 200, y: 330 }, stormCloud({ w: 560, fill: '#454a5d' })) + at({ x: 840, y: 300 }, stormCloud({ w: 640, fill: '#3c4053' })) + at({ x: 560, y: 450 }, stormCloud({ w: 420, fill: '#50556d' }));
        if (flash > 0) s += at({ x: 800, y: 380, op: flash }, lightning({ s: 1 }));
        s += waves(t, { y: 760, amp: 26, len: 260, color: '#557f99', crest: '#c8dde6', seed: 1, speed: 0.8 });
        const sinkK = ramp(t, tFor, tSink + 0.25), saveK = landed ? ramp(t, tLand, tLand + 0.5, ease.out) : 0;
        const bob = Math.sin(t * 3.2) * 9;
        const tilt = lerp(-3, -12, sinkK) * (1 - 0.6 * saveK) + Math.sin(t * 2.6) * 2.5;
        const bx = 540, by = 1100 + lerp(0, 60, sinkK) - 45 * saveK + bob, bs = 1.45;
        // Jensen bailing with a bucket
        const bail = (t * 2.2) % 1, up = Math.sin(bail * Math.PI);
        const jp = { ...idle(t, 1), face: 0.35, lookX: 0.2, mood: landed ? 'happy' : 'worried', mouth: landed ? 'grin' : 'gasp', sweat: landed ? 0 : t * 2, legs: false,
          armR: [lerp(100, 150, up), lerp(-160, -360, up)], armL: [lerp(-40, 90, up), lerp(-170, -340, up)],
          holdR: at({ y: 40, r: lerp(0, -80, up) }, bucket({ water: 1 })) };
        const throwP = (bail - 0.35) / 0.5;
        const water = at({ x: 150, y: -560 }, splash(throwP, { r: 130, n: 7, seed: Math.floor(t * 2.2) }));
        const patch = landed ? at({ r: -8, s: pop(t, tLand, 0.22) }, rect(-62, -38, 124, 76, { fill: '#e6f1d8', sw: 5, r: 4 }) + text('$5M', 0, 16, { size: 44, font: 'marker', fill: C.greenDark })) : '';
        s += at({ x: bx, y: by, s: bs, r: tilt },
          at({ x: -80, y: -40, s: 0.62 }, person(jensen, jp)) + (landed ? '' : at({ s: 1 / bs }, water)),
          boat({ w: 440, flag: 'NVIDIA', flagWave: t * 6, hole: landed ? 0 : 1, holeY: HY, holeX: HX, t, patch }));
        s += waves(t + 0.4, { y: 1075, amp: 30, len: 240, color: '#2f6584', crest: '#e8f4f8', seed: 3, speed: 1.1 });
        // where the leak is now, in frame coordinates
        const rad = tilt * Math.PI / 180;
        const holeX = bx + bs * (HX * Math.cos(rad) - HY * Math.sin(rad)), holeY = by + bs * (HX * Math.sin(rad) + HY * Math.cos(rad));
        s += at({ x: holeX, y: holeY }, splash(ramp(t, tLand, tLand + 0.55, ease.linear), { r: 190, n: 10, seed: 3 }));
        s += waves(t + 1.1, { y: 1240, amp: 40, len: 300, color: '#244f6a', crest: '#d6eaf2', seed: 5, speed: 1.4 });
        s += rain(t, { n: 70, y0: 200, y1: 1600 });
        const sk = pop(t, tSink, 0.3);
        if (sk > 0 && !landed) s += at({ x: 820, y: 860, s: sk, r: 8 }, text('glug glug', 0, 0, { size: 58, font: 'hand', weight: 700, fill: '#fff', outline: INK, ow: 10 }));
        const sv = pop(t, tLand + 0.08, 0.3);
        if (sv > 0) s += at({ x: 300, y: 560, s: sv, r: -6 }, text('PATCHED!', 0, 0, { size: 76, font: 'marker', fill: C.yellow, outline: INK, ow: 14 }));
        // --- the cheque: big and centred, then it flies down onto the leak ---
        const ckIn = ramp(t, 0, tFive + 0.22, ease.out);
        let ch = '';
        if (!landed) {
          const fp = ramp(t, tFor, tLand, ease.inOut);
          const x0 = lerp(1000, 540, ckIn), y0 = lerp(420, 760, ckIn);
          const cx = lerp(x0, holeX, fp) + Math.sin(fp * 10) * 220 * fp * (1 - fp);
          const cy = lerp(y0, holeY, fp) - Math.sin(fp * Math.PI) * 200;
          const cs = lerp(1.15, 0.16, ease.out(fp)) * lerp(0.6, 1, ckIn), cr = lerp(lerp(35, -5, ckIn), 352, fp);
          const sq = fp > 0 ? 0.45 + 0.55 * Math.abs(Math.cos(fp * 12)) : 1;
          ch = at({ x: cx, y: cy, r: cr, s: cs }, at({ sy: sq }, cheque({ from: 'SEGA', payTo: 'NVIDIA', amount: '$5,000,000' })));
        }
        const dim = 1 - reveal;
        const cover = dim > 0 ? at({ op: dim }, bg('#20283a') + rays(540, 760, 80, 1300, 20, '#f6c945', t * 0.6, 0.4)) : '';
        return zcam({ zoom, fx: 540, fy: 900 }, s, cover, ch);
      },
    });
  }

  // ======================================================================================================
  // 7. sixMonths: the hourglass on Jensen's desk
  {
    const from = n.start('L8') - 0.1, w = W_(from);
    const tSix = w('L8', 'six'), tMonths = w('L8', 'months');
    out.push({
      id: 'sixMonths', from,
      sfx: [[0.05, 'tick', 0.5], [tSix, 'stamp', 0.8], [tMonths + 0.1, 'pop', 0.5]],
      render(t, ctx) {
        const zoom = tween(t, 0, ctx.dur, 1.0, 1.07, ease.linear);
        let s = rect(-200, -200, W + 400, 1400, { fill: '#c9cbb4', stroke: 'none' }) + flat(`M-200,-200 H${W + 200} V240 Q${W / 2},360 -200,240 Z`, 'rgba(0,0,0,0.08)');
        for (let x = -150; x < W + 200; x += 140) s += line(x, 250, x, 1190, { sw: 3, op: 0.12 });
        s += at({ x: 900, y: 720, r: 3 }, rect(-110, -40, 220, 80, { fill: '#fffdf6', r: 6 }) + text('NVIDIA', 0, 20, { size: 50, font: 'marker', fill: C.greenDark }));
        s += at({ x: 170, y: 480 }, wallClock(t * 6, { r: 70 }));
        // Jensen peeking at the hourglass
        const jp = { ...idle(t, 1), face: 0.5, lookX: 0.8, lookY: 0.4, mood: 'worried', mouth: 'wavy', sweat: t * 1.5, legs: false, armR: [140, -110], armL: [-30, -120] };
        s += at({ x: 200, y: 1380, s: 1.65 }, person(jensen, jp));
        s += sweatDrops(200, 1380 - 372 * 1.65, 1.65, t, 1);
        // desk top
        s += rect(-200, 1190, W + 400, 800, { fill: '#b8a586', stroke: 'none' }) + rect(-200, 1180, W + 400, 30, { fill: '#d8c7a6', sw: 6 });
        s += at({ x: 880, y: 1196, s: 0.6 }, path('M38,-58 C70,-58 70,-18 38,-18', { sw: 9 }) + path('M-40,-78 L40,-78 L34,0 L-34,0 Z', { fill: C.red }));
        const p = tween(t, 0, ctx.dur, 0.1, 0.38, ease.linear);
        s += at({ x: 610, y: 1196 }, ellipse(0, 0, 200, 22, { fill: C.shadow, stroke: 'none' }) + hourglass(p, t, { h: 660, w: 340 }));
        const k = pop(t, tSix, 0.35);
        if (k > 0) s += at({ x: 610, y: 390, s: k, r: -4 }, text('6 MONTHS', 0, 0, { size: 116, font: 'marker', fill: '#fff', outline: INK, ow: 18 }));
        const k2 = pop(t, tMonths + 0.1, 0.3);
        if (k2 > 0) s += at({ x: 770, y: 492, s: k2, r: -5 }, text('to live', 0, 0, { size: 74, font: 'marker', fill: C.red, outline: '#fff', ow: 12 }));
        return zcam({ zoom, fx: 560, fy: 860 }, s);
      },
    });
  }

  // ======================================================================================================
  // 7b. layoffs: the startup office empties
  {
    const from = n.word('L8', 'Nvidia') - 0.05, w = W_(from);
    const tCut = w('L8', 'cut'), tHalf = w('L8', 'half'), tStaff = w('L8', 'staff');
    const rows = [
      { y: 810, s: 0.66, xs: [150, 345, 540, 735, 930] },
      { y: 1110, s: 0.78, xs: [150, 345, 540, 735, 930] },
    ];
    const gone = { 0: 2, 2: 0, 4: 4, 5: 1, 7: 5, 8: 3 };      // desk index -> order of leaving (6 of 10 go)
    const leaveT = k => lerp(tCut + 0.02, tStaff + 0.05, k / 5);
    out.push({
      id: 'layoffs', from,
      sfx: [[tCut, 'swish', 0.6], [leaveT(0), 'thud', 0.55], [leaveT(2), 'thud', 0.5], [leaveT(4), 'thud', 0.5], [leaveT(5) + 0.05, 'thud', 0.6]],
      render(t, ctx) {
        const zoom = tween(t, 0, ctx.dur, 1.0, 1.05, ease.linear);
        let s = rect(-200, -200, W + 400, 840, { fill: '#cfd1bd', stroke: 'none' }) + rect(-200, 660, W + 400, 1600, { fill: '#9a9585', stroke: 'none' }) + line(-200, 660, W + 200, 660);
        for (let i = 0; i < 10; i++) s += line(-300 + i * 190, 660, -1400 + i * 420, 1920, { sw: 3, op: 0.16 });
        s += rect(-200, 640, W + 400, 20, { fill: 'rgba(0,0,0,0.12)', stroke: 'none' });
        s += at({ x: 250, y: 400, r: -2 }, rect(-180, -62, 360, 124, { fill: '#fffdf6', r: 6 }) + text('NVIDIA', 0, 34, { size: 82, font: 'marker', fill: C.greenDark }) + circle(-160, -50, 8, { fill: C.red, sw: 3 }) + circle(160, -50, 8, { fill: C.red, sw: 3 }));
        let idx = 0;
        rows.forEach((r) => {
          r.xs.forEach((x, ci) => {
            const i = idx++, seed = i * 3 + 7;
            const order = gone[i];
            const lt = order === undefined ? 1e9 : leaveT(order);
            const leaving = ramp(t, lt, lt + 0.16, ease.in);
            const py = r.y + 60 * r.s;
            s += at({ x, y: r.y + 150 * r.s, s: r.s }, officeChair({ color: [C.grey4, C.blueDark, C.grey5][i % 3] }));
            if (leaving < 1) {
              const worried = t > tCut;
              const pose = { ...idle(t, seed), legs: false, face: (rnd(seed) - 0.5) * 0.5, lookX: (rnd(seed + 1) - 0.5), mood: worried ? (i % 2 ? 'sad' : 'worried') : 'neutral', mouth: worried ? 'wavy' : 'flat', armL: [-100, -120], armR: [100, -120], sweat: worried ? t * 1.5 + i : 0 };
              s += at({ x, y: py - leaving * 80, sx: r.s * (1 - leaving * 0.7), sy: r.s * (1 + leaving * 0.5), op: 1 - leaving * 0.8 }, person(extra(i), pose));
            }
            const puff = ramp(t, lt + 0.05, lt + 0.4, ease.out);
            if (puff > 0 && puff < 1) s += at({ x, y: py - 260 * r.s, s: r.s * (0.6 + puff * 0.8), op: 1 - puff }, circle(-50, 0, 46, { fill: '#fff', sw: 5 }) + circle(36, -26, 56, { fill: '#fff', sw: 5 }) + circle(24, 36, 40, { fill: '#fff', sw: 5 }));
            s += at({ x, y: r.y, s: r.s }, workDesk({ w: 320, monitorSide: ci % 2 ? -1 : 1, seed: i, empty: t > lt, monitorW: 120 }));
            if (t > lt) s += at({ x: x + (ci % 2 ? 60 : -60) * r.s, y: r.y - 30 * r.s, s: r.s * pop(t, lt + 0.08, 0.25) }, boxOfStuff({ seed: i }));
          });
        });
        // counter
        const cnt = Math.round(tween(t, tCut, tStaff + 0.2, 100, 40, ease.inOut));
        const ck = pop(t, 0.0, 0.25);
        s += at({ x: 720, y: 410, s: ck, r: 2 }, rect(-265, -105, 530, 210, { fill: '#fffdf6', r: 18 }) +
          text('about', -150, -50, { size: 50, font: 'hand', weight: 700, fill: C.grey5 }) +
          text(String(cnt), 60, 74, { size: 140, font: 'marker', fill: cnt < 100 ? C.red : INK, anchor: 'end' }) + text('people', 80, 64, { size: 58, font: 'print', anchor: 'start' }) +
          (t > tHalf ? at({ x: 165, y: -44, s: pop(t, tHalf, 0.3), r: -8 }, text('-60%', 0, 0, { size: 56, font: 'marker', fill: C.red })) : ''));
        return zcam({ zoom, fx: 540, fy: 820, dx: shake(t, leaveT(0), 4, 0.2) + shake(t, leaveT(5), 5, 0.25) }, s);
      },
    });
  }

  // ======================================================================================================
  // 8. lastChip: all in on one last chip
  {
    const from = n.word('L8', 'bet') - 0.05, w = W_(from);
    const tRest = w('L8', 'rest'), tOne = w('L8', 'one'), tLast = w('L8', 'last'), tChip = w('L8', 'chip');
    out.push({
      id: 'lastChip', from,
      sfx: [[0.08, 'swish', 0.6], [tRest, 'cash', 0.4], [tOne - 0.3, 'rise', 0.9], [tOne + 0.02, 'sparkle', 0.8], [tLast + 0.02, 'pop', 0.6]],
      render(t, ctx) {
        const zoom = tween(t, 0, ctx.dur, 1.0, 1.08, ease.inOut);
        const glow = ramp(t, tOne - 0.08, tOne + 0.3, ease.out);
        let s = bg('#2a2932') + rect(-200, -200, W + 400, 1100, { fill: '#3a3446', stroke: 'none' });
        for (let x = -100; x < W + 200; x += 160) s += rect(x, -200, 70, 1100, { fill: 'rgba(255,255,255,0.03)', stroke: 'none' });
        s += at({ x: 540, y: 150 }, hangingLamp({ drop: 120, cone: 820, coneW: 1150 }));
        // the rest of the team behind, dim
        for (const [x, i, f] of [[360, 11, 0.4], [720, 12, -0.4]]) s += at({ x, y: 990, s: 1.1 }, person(extra(i), { ...idle(t, i), legs: false, face: f, lookY: 0.7, mood: glow > 0.5 ? 'determined' : 'worried', mouth: glow > 0.5 ? 'smile' : 'wavy', armL: 'down', armR: 'down' }));
        s += flat(`M0,0 H${W} V${H} H0 Z`, '#1c1b22', 0.22);
        // founders
        const push = ramp(t, 0.02, tRest + 0.05, ease.out);
        const det = glow > 0.4;
        s += at({ x: 205, y: 1180, s: 1.35 }, person(chris, { ...idle(t, 2), legs: false, face: 0.5, lookX: 0.6, lookY: 0.7, mood: det ? 'determined' : 'worried', mouth: det ? 'smile' : 'wavy', armL: 'down', armR: [110, -170], tilt: 4 }));
        s += at({ x: 875, y: 1180, s: 1.35 }, person(curtis, { ...idle(t, 3), legs: false, face: -0.5, lookX: -0.6, lookY: 0.7, mood: det ? 'determined' : 'worried', mouth: det ? 'smile' : 'wavy', armR: 'down', armL: [-110, -170], tilt: -4 }));
        s += at({ x: 540, y: 1160, s: 1.4 }, person(jensen, { ...idle(t, 1), legs: false, lookY: 0.8, mood: 'determined', mouth: glow > 0.5 ? 'smirk' : 'flat',
          armL: [lerp(-120, -150, push), lerp(-200, -110, push)], armR: [lerp(120, 150, push), lerp(-200, -110, push)] }));
        s += at({ x: 540, y: 1250 }, pokerTable({ w: 1200, d: 360 }));
        // chips shoved toward the pot
        const stacks = [[-230, 7, 0], [-150, 9, 1], [150, 8, 2], [230, 6, 3]];
        for (const [dx, nn, sd] of stacks) s += at({ x: 540 + dx * lerp(1.15, 0.95, push), y: lerp(960, 1110, push) + (sd % 2) * 14, s: 0.8 }, pokerChips(nn, { seed: sd }));
        // the one last chip
        if (glow > 0) s += rays(540, 1045, 40, 700, 18, '#d8ff9a', t * 0.5, 0.1 * glow);
        const ck = pop(t, tOne - 0.06, 0.35);
        if (ck > 0) s += at({ x: 540, y: 1045, s: 0.8 * ck }, siliconChip({ w: 180, glow }));
        const lk = pop(t, tLast - 0.02, 0.3);
        if (lk > 0) s += at({ x: 540, y: 420, s: lk, r: -3 }, text('ONE LAST CHIP', 0, 0, { size: 100, font: 'marker', fill: '#c8f58a', outline: INK, ow: 16 }));
        if (glow > 0) s += flat(`M0,0 H${W} V${H} H0 Z`, '#b6f06a', 0.06 * glow);
        s += vignette(0.8, 540, 900, 1100, 'chipVig', 0.35);
        return zcam({ zoom, fx: 540, fy: 900 }, s);
      },
    });
  }

  return out;
}
