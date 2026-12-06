// "Nvidia's Worst Screen Share": the call shots. hook (L1), share (L5), minimize (L6), recognize (L7) and
// loop (L12, ends on the hook's first frame). drawHook(t) is the whole hook frame so the loop can return to it.
import { W, H, C, INK, cam, zoomAt, at, tween, ramp, keys, pop, popInOut, shake, wob, rnd, ease, clamp, lerp, rays, bg, rect, circle, ellipse, line, path, poly, flat, text, textBlock } from '../../../engine/core.js';
import { person, idle, talk, blink, bubble, nameTag } from '../../../engine/character.js';
import { plant, wallClock, deskLamp } from '../../../engine/props/office.js';
import { mug } from '../../../engine/props/basics.js';
import { labelTag, sparkle, wallCalendar } from '../../../engine/props/stagecraft.js';
import { keyboard } from '../../../engine/props/tech.js';
import { UI, callApp, APP_W, APP_H, SHARE, TILE, desktop, codeWindow, slideWindow, flatMonitor, shareBanner, callBar, phoneCam, snapshot, folderIcon } from '../props/call.js';
import { engineer, engineerBadge, valeoA, valeoB, valeoC, valeoD, nvMate } from '../cast.js';

const push = (zoom, fx, fy, ...kids) => zoomAt({ zoom, fx, fy }, ...kids);

// ---------------------------------------------------------------- the shared desktop (876 x 414)
// slide: 1 = slides window open, 0 = minimized; code: 0..1 code window shown; hiPath, glow; ring: 0..1 red marker ring drawn
const CODE = { x: 136, y: 40, w: 604, h: 332 };
export function sharedDesk(t, { slide = 0, code = 1, hiPath = 0, glow = 0, ring = 0, ringPulse = 0 } = {}) {
  let inner = '';
  if (code > 0) inner += at({ x: CODE.x, y: CODE.y, op: code }, codeWindow(CODE.w, CODE.h, { file: 'parking_main.c', path: 'ValeoDocs', hiPath, glow, pathSize: 40, seed: 5, scroll: t * 0.6 }));
  if (slide > 0) {
    const k = slide, sx = lerp(300, 60, k), sy = lerp(400, 22, k), sc = lerp(0.04, 1, k);
    inner += at({ x: sx, y: sy, s: sc, op: clamp(k * 3) }, slideWindow(756, 352, { t }));
  }
  if (ring > 0) {
    // hand-drawn red marker loop around the path bar
    const cx = CODE.x + 250, cy = CODE.y + 91, rx = 232 * (1 + ringPulse * 0.06), ry = 50 * (1 + ringPulse * 0.1);
    const len = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * 1.12;
    const d = `M${cx - rx * 0.2},${cy - ry * 1.05} C${cx + rx * 0.7},${cy - ry * 1.25} ${cx + rx * 1.08},${cy - ry * 0.5} ${cx + rx},${cy + ry * 0.15} C${cx + rx * 0.9},${cy + ry * 1.1} ${cx - rx * 0.4},${cy + ry * 1.2} ${cx - rx * 0.95},${cy + ry * 0.5} C${cx - rx * 1.15},${cy - ry * 0.3} ${cx - rx * 0.7},${cy - ry * 1.1} ${cx + rx * 0.15},${cy - ry * 1.15}`;
    inner += `<path d="${d}" fill="none" stroke="${C.red}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${len.toFixed(0)}" stroke-dashoffset="${(len * (1 - ring)).toFixed(1)}"/>`;
  }
  return desktop(SHARE.w, SHARE.h, { inner });
}

// a head-and-shoulders in a call tile
const tileWho = (cfg, pose) => at({ x: TILE.w / 2, y: 252, s: 0.46 }, person(cfg, { legs: false, shadow: false, ...pose }));
export function tiles(t, { shock = 1, engTalk = 0, engMood = 'happy', seed = 0 } = {}) {
  const sh = shock;
  const v = (cfg, s, o = {}) => ({ ...idle(t, s), mood: sh > 0.5 ? 'surprised' : 'neutral', mouth: sh > 0.5 ? 'gasp' : undefined, wide: sh > 0.5, ...o });
  return [
    { who: tileWho(valeoA, v(valeoA, 1, { face: -0.1, lookX: -0.4 })), name: 'Valeo' },
    { who: tileWho(valeoB, v(valeoB, 2, { face: 0.1 })), name: 'Valeo' },
    { who: tileWho(valeoC, v(valeoC, 3, { face: 0.15, lookX: 0.4, mouth: sh > 0.5 ? 'o' : undefined })), name: 'Valeo' },
    { who: tileWho(engineerBadge, { ...idle(t, 4), mood: engMood, talk: engTalk, face: -0.05 }), name: 'Nvidia', talking: 1, bg: '#3c4a3a' },
  ];
}

// ---------------------------------------------------------------- 1. HOOK
// The call on a big monitor in a dim office. Frame 0 is the poster: the stray window is already ringed in red.
const MON = { x: 540, base: 1205, w: 984, h: 768 };
export function drawHook(t, { ringP = 1, tagP = 1, nvTag = 0, onePulse = 0, shareHi = 0, engTalk = 0, still = false } = {}) {
  const T = still ? 0 : t;
  let s = bg('#46506e');
  // wall: soft stripes, shelf with binders on the left, a window with night sky on the right
  for (let i = 0; i < 10; i++) s += flat(`M${-60 + i * 130},-100 h52 V1250 h-52 Z`, 'rgba(255,255,255,0.025)');
  s += rect(-40, 210, 300, 24, { fill: '#6e4a32', r: 4 });
  ['#d9483b', '#f6c945', '#4a7fc1', '#76b82a', '#e8e4d8'].forEach((c, i) => { s += rect(10 + i * 40, 120, 32, 90, { fill: c, r: 3, sw: 5 }) + line(14 + i * 40, 150, 38 + i * 40, 150, { sw: 3, op: 0.4 }); });
  s += rect(820, 90, 300, 250, { fill: '#1e2440', r: 6 }) + circle(980, 170, 34, { fill: '#f6e7b0', stroke: 'none' }) + circle(992, 160, 30, { fill: '#1e2440', stroke: 'none' });
  for (const [x, y] of [[860, 140], [900, 260], [1060, 240], [940, 120]]) s += circle(x, y, 4, { fill: '#f6e7b0', stroke: 'none' });
  s += line(820, 215, 1120, 215, { sw: 6 }) + line(970, 90, 970, 340, { sw: 6 });
  // the desk
  s += rect(-60, MON.base - 14, W + 120, 40, { fill: '#8a5a3a', r: 6 }) + rect(-60, MON.base + 26, W + 120, H, { fill: '#6e4a32', stroke: 'none' }) + line(-60, MON.base + 26, W + 60, MON.base + 26);
  for (let i = 0; i < 5; i++) s += path(`M${-40 + i * 260},${MON.base + 90 + (i % 2) * 40} q60,-10 120,0`, { stroke: 'rgba(0,0,0,0.18)', sw: 5 });
  // the monitor with the call app
  const [iw, ih] = [MON.w - 36, MON.h - 36], sc = Math.min(iw / APP_W, ih / APP_H);
  const app = callApp({ share: sharedDesk(T, { slide: 0, code: 1, ring: ringP, ringPulse: onePulse, glow: onePulse * 0.8 }), tiles: tiles(T, { shock: 1, engTalk }).map(x => x), shareHi, sharing: true });
  s += at({ x: MON.x, y: MON.base }, flatMonitor(MON.w, MON.h, { content: at({ x: (iw - APP_W * sc) / 2, y: (ih - APP_H * sc) / 2, s: sc }, app), body: '#24232b' }));
  // desk things: lamp, mug, plant edge
  s += at({ x: 70, y: MON.base, s: 0.9 }, deskLamp({ on: 1 })) + at({ x: 990, y: MON.base + 4, s: 0.9 }, mug({ color: '#76b82a', steam: T }));
  // tag "ONE WINDOW" + arrow to the ring
  const tg = tagP;
  if (tg > 0) {
    s += at({ x: 790, y: 350, s: tg * (1 + onePulse * 0.12), r: -4 }, labelTag('ONE WINDOW', { size: 62, fill: C.red }));
    s += path('M905,400 C930,450 880,500 790,522', { sw: 9, op: tg }) + path('M790,522 l30,-20 M790,522 l32,10', { sw: 9, op: tg });
  }
  if (onePulse > 0) s += at({ x: 820, y: 470, s: onePulse, r: t * 90 }, sparkle(34));
  // "NVIDIA ENGINEER" tag under his tile
  if (nvTag > 0) s += at({ x: 1000, y: 1140, s: nvTag }, text('NVIDIA ENGINEER ↑', 0, 0, { size: 64, font: 'hand', weight: 700, fill: '#fff', outline: INK, ow: 10, anchor: 'end' }));
  return s;
}

// ---------------------------------------------------------------- 5. SHARE
// Over the engineer's shoulder at his Nvidia desk: slides on his monitor, a call strip, then "sharing".
function drawShare(t, w) {
  const z = tween(t, 0, 4, 1.0, 1.07, ease.linear);
  let s = bg('#d6dccf');
  for (let i = 0; i < 9; i++) s += flat(`M${-40 + i * 140},-100 h70 V1200 h-70 Z`, 'rgba(255,255,255,0.18)');
  // window with rooftops
  s += rect(700, 90, 360, 300, { fill: '#bfe3f2', r: 8 });
  s += poly([[700, 390], [700, 300], [760, 250], [820, 300], [820, 390]], { fill: '#d9603b', sw: 5 }) + poly([[830, 390], [830, 280], [900, 230], [970, 280], [970, 390]], { fill: '#c98f62', sw: 5 }) + rect(985, 260, 70, 130, { fill: '#e3ded2', sw: 5 });
  s += line(880, 90, 880, 390, { sw: 6 }) + line(700, 240, 1060, 240, { sw: 6 }) + rect(686, 384, 388, 22, { fill: C.grey1, r: 6 });
  // Nvidia banner on the wall (hand-lettered name)
  s += at({ x: 960, y: 520, r: 3 }, rect(-110, -55, 220, 110, { fill: '#2a2932', r: 10 }) + text('NVIDIA', 0, 18, { size: 50, font: 'marker', fill: UI.nv }));
  // calendar: MARCH pops on "March", 2022 on "2022"
  const cm = pop(t, w('L5', 'March') - 0.05), cy = pop(t, w('L5', '2022') - 0.05);
  s += at({ x: 150, y: 450, s: 0.9 + 0.1 * cm }, wallCalendar({ w: 220, h: 250, header: cm > 0 ? 'MARCH' : 'FEB', big: cy > 0.5 ? '2022' : '', color: C.red, bigSize: 72 }));
  // desk
  const DY = 1180;
  s += rect(-60, DY - 16, W + 120, 40, { fill: '#c9b38f', r: 6 }) + rect(-60, DY + 24, W + 120, H, { fill: '#a8916c', stroke: 'none' }) + line(-60, DY + 24, W + 60, DY + 24);
  s += at({ x: 980, y: DY + 4, s: 0.85, r: wob(t, 0.5, 2) * 2 }, plantSmall());
  // monitor content: desktop with slides; a call strip slides in on "video call"; sharing border on "shared"
  const MW = 700, MH = 470, iw = MW - 36, ih = MH - 36;
  const strip = ramp(t, w('L5', 'video') - 0.1, w('L5', 'video') + 0.25, ease.back);
  const shareAt = w('L5', 'shared'), shOn = ramp(t, shareAt + 0.12, shareAt + 0.3, ease.out);
  let content = desktop(iw, ih, { inner: at({ x: 40, y: 30 }, slideWindow(iw - 80, ih - 90, { t, title: 'PARKING SOFTWARE', sub: 'joint project plan' })) });
  if (strip > 0) {
    const sx = iw - 330, sy = lerp(-120, 14, strip);
    let st = rect(sx, sy, 316, 104, { r: 18, fill: UI.bar, sw: 4 });
    [valeoA, valeoB, valeoC].forEach((cfg, i) => {
      st += rect(sx + 10 + i * 74, sy + 10, 66, 60, { r: 10, fill: UI.tile, sw: 3 }) + at({ x: sx + 43 + i * 74, y: sy + 108, s: 0.2 }, person(cfg, { legs: false, shadow: false, ...idle(t, i + 1) }));
    });
    st += rect(sx + 10, sy + 10, 210, 60, { r: 10, stroke: UI.bar, sw: 1 });
    const hi = popInOut(t, shareAt - 0.15, shareAt + 0.4, 0.15);
    st += at({ x: sx + 270, y: sy + 40, s: 1 + hi * 0.3 }, circle(0, 0, 30, { fill: shOn > 0 ? UI.share : '#3a3e50', sw: 4 }) + rect(-15, -11, 30, 21, { r: 4, stroke: '#fff', sw: 3.5 }) + path('M0,5 V-6 M-6,0 L0,-7 L6,0', { stroke: '#fff', sw: 3.5 }));
    st += rect(sx + 10, sy + 78, 210, 18, { r: 9, fill: '#3a3e50', stroke: 'none' }) + text('joint call', sx + 115, sy + 93, { size: 18, font: 'print', fill: '#e9e4d8' });
    content += st;
  }
  if (shOn > 0) content += rect(4, 4, iw - 8, ih - 8, { r: 6, stroke: UI.share, sw: 14, op: shOn });
  s += at({ x: 600, y: DY }, flatMonitor(MW, MH, { content }));
  if (shOn > 0) s += at({ x: 600, y: DY - 120 - MH - 2, s: shOn }, shareBanner('SHARING SCREEN', { w: 440 }));
  s += at({ x: 560, y: DY + 2 }, keyboardFlat());
  // the engineer, from behind, at the lower left; his arm goes to the mouse on "shared"
  const click = keys(t, [[shareAt - 0.5, 0], [shareAt - 0.1, 1], [shareAt + 0.05, 0.85], [shareAt + 0.3, 1]]);
  s += at({ x: 215, y: DY + 128, s: 1.55 }, person(engineer, { ...idle(t, 4), view: 'back', legs: false, shadow: false, armL: 'down', armR: [lerp(150, 240, click), lerp(-150, -190, click)] }));
  s += at({ x: 215 + 240 * 1.55, y: DY - 8 }, ellipse(0, 0, 30, 16, { fill: '#e9e4d8' }));
  return push(z, 600, 760, s);
}
const plantSmall = () => path('M-40,0 L40,0 L32,-80 L-32,-80 Z', { fill: '#c06a45' }) + path('M0,-80 C-10,-160 -60,-180 -80,-220 C-30,-210 -10,-170 0,-80 C10,-180 30,-230 70,-250 C60,-200 20,-160 0,-80', { fill: '#4f8a3a', sw: 5 });
const keyboardFlat = () => path('M-200,0 L200,0 L180,-26 L-180,-26 Z', { fill: '#e3ded2', sw: 5 }) + Array.from({ length: 9 }, (_, i) => line(-160 + i * 40, -13, -140 + i * 40, -13, { sw: 4, op: 0.4 })).join('');

// ---------------------------------------------------------------- 6. MINIMIZE
// What everyone on the call saw: the slides shrink away and the code file sits there. Push in on the path.
function drawMinimize(t, w) {
  const mn = w('L6', 'minimized'), cf = w('L6', 'code'), pt = w('L6', 'path'), vd = w('L6', 'ValeoDocs');
  const slide = 1 - ramp(t, mn + 0.05, mn + 0.55, ease.in);
  const glow = popInOut(t, cf - 0.05, cf + 0.6, 0.12) * 0.9;
  const hiPath = ramp(t, vd - 0.05, vd + 0.35, ease.out);
  const shock = t > vd + 0.15 ? 1 : 0;
  const zoom = keys(t, [[0, 1.0], [pt - 0.2, 1.06, ease.linear], [vd + 0.2, 1.42, ease.inOut]]);
  let s = bg('#3f5a4c');
  for (let i = 0; i < 9; i++) s += flat(`M${-40 + i * 140},-100 h70 V1300 h-70 Z`, 'rgba(255,255,255,0.04)');
  s += rect(-60, 1205, W + 120, H, { fill: '#4a3a30', stroke: 'none' }) + rect(-60, 1190, W + 120, 30, { fill: '#6e4a32', r: 6 });
  const MW = 1010, MH = 800, iw = MW - 36, ih = MH - 36, sc = Math.min(iw / APP_W, ih / APP_H);
  const app = callApp({ share: sharedDesk(t, { slide, code: 1, glow, hiPath }), tiles: tiles(t, { shock, engTalk: t < mn + 0.6 ? talk(t, 4) : 0, engMood: 'neutral' }), sharing: true, border: 1 });
  s += at({ x: 540, y: 1205 }, flatMonitor(MW, MH, { content: at({ x: (iw - APP_W * sc) / 2, y: (ih - APP_H * sc) / 2, s: sc }, app) }));
  // focus point: the path bar on screen
  const fx = 540 - MW / 2 + 18 + (iw - APP_W * sc) / 2 + (SHARE.x + CODE.x + 250) * sc, fy = 1205 - 120 - MH + 18 + (ih - APP_H * sc) / 2 + (SHARE.y + CODE.y + 91) * sc;
  const lift = -130 * ramp(t, pt - 0.2, vd + 0.2, ease.inOut);
  let out = at({ y: lift }, push(zoom, fx, fy, s));
  // "minimized" whoosh lines near the taskbar
  const wl = popInOut(t, mn + 0.1, mn + 0.6, 0.1);
  if (wl > 0) out += at({ op: wl }, path('M380,820 l-60,40 M440,830 l-40,50 M320,800 l-80,20', { stroke: '#fff', sw: 8 }));
  if (hiPath > 0) out += at({ x: fx + 60, y: fy + lift + 200, s: pop(t, vd + 0.05), r: -5 }, labelTag('VALEO DOCS?!', { size: 64, fill: C.red }));
  return out;
}

// ---------------------------------------------------------------- 7. RECOGNIZE
// Valeo's meeting room: three engineers turn from the wall screen in shock; one takes a screenshot.
function drawRecognize(t, w) {
  const own = w('L7', 'own'), shot = w('L7', 'screenshot');
  const z = tween(t, 0, 3.6, 1.0, 1.06, ease.linear), sk = shake(t, own, 10, 0.4);
  const shock = t > own - 0.05;
  let s = bg('#cfd8c9');
  for (let i = 0; i < 9; i++) s += flat(`M${-40 + i * 140},-100 h70 V1200 h-70 Z`, 'rgba(255,255,255,0.16)');
  // wall screen on the left with the shared desktop
  const TV = { x: 60, y: 330, w: 560, h: 330 };
  s += rect(TV.x - 16, TV.y - 16, TV.w + 32, TV.h + 32, { r: 14, fill: '#24232b' });
  s += at({ x: TV.x, y: TV.y, s: TV.w / SHARE.w }, sharedDesk(t, { slide: 0, code: 1, hiPath: 1 }));
  s += rect(TV.x, TV.y, TV.w, TV.h, { r: 4, sw: 5 });
  s += line(TV.x + 120, TV.y + TV.h + 16, TV.x + 120, 1000, { sw: 6, op: 0.4 });
  // wall clock + plant + a green team pennant on the right
  s += at({ x: 900, y: 420 }, wallClockSmall(t));
  s += at({ x: 900, y: 650, r: 4 }, rect(-110, -50, 220, 100, { r: 8, fill: '#3fae6a' }) + text('VALEO', 0, 18, { size: 50, font: 'marker', fill: '#fff' }));
  // table
  const TY = 1150;
  s += rect(-60, TY - 18, W + 120, 44, { fill: '#e9e4d8', r: 8 }) + rect(-60, TY + 26, W + 120, H, { fill: '#7d8a80', stroke: 'none' }) + line(-60, TY + 26, W + 60, TY + 26);
  // three engineers behind the table, looking left at the screen
  const ppl = [[valeoA, 330, 1], [valeoD, 600, 2], [valeoB, 860, 3]];
  const phoneUp = ramp(t, shot - 0.45, shot - 0.1, ease.back);
  const flash = t > shot ? Math.max(0, 1 - (t - shot) / 0.25) : 0;
  ppl.forEach(([cfg, x, k]) => {
    const p = { ...idle(t, k), legs: false, shadow: false, face: -0.6, lookX: -1, lookY: -0.3, mood: shock ? 'surprised' : 'neutral', wide: shock, mouth: shock ? (k === 2 ? 'gasp' : 'o') : undefined };
    if (shock) { p.armL = k === 1 ? 'face' : 'chin'; p.armR = k === 3 ? 'down' : 'down'; p.lean = -3; }
    if (k === 3) { p.armL = [lerp(-80, -140, phoneUp), lerp(-150, -430, phoneUp)]; p.holdL = phoneUp > 0.1 ? at({ r: -10, s: 0.45 }, phoneCam({ flash })) : ''; }
    s += at({ x, y: TY + 175 - (k === 2 ? 14 : 0), s: 1.32 }, person(cfg, p));
    if (shock) s += at({ x: x + 70, y: TY + 175 - 1.32 * 540, s: pop(t, own + 0.05 * k) }, text('!', 0, 0, { size: 110, font: 'marker', fill: C.red, outline: INK, ow: 12 }));
  });
  let out = at({ x: sk * 0.6, y: sk }, zoomAt({ zoom: z, fx: 540, fy: 800 }, s));
  if (flash > 0) out += rect(0, 0, W, H, { fill: '#fff', stroke: 'none', op: flash * 0.85 });
  // the screenshot print pops into the frame
  const sp = pop(t, shot + 0.18, 0.4);
  if (sp > 0) out += at({ x: 330, y: 470, s: sp * 0.72, r: -7 }, snapshot(460, 380, { content: at({ s: 428 / SHARE.w }, sharedDesk(0, { slide: 0, code: 1, hiPath: 1 })), caption: 'screenshot!' }));
  return out;
}
const wallClockSmall = (t) => circle(0, 0, 70, { fill: '#fbf8f0' }) + line(0, 0, 0, -44, { sw: 6 }) + line(0, 0, Math.cos(t) * 30, Math.sin(t) * 30, { sw: 5 }) + circle(0, 0, 7, { fill: INK, stroke: 'none' });

// ---------------------------------------------------------------- scenes
export default function (n) {
  const L = (id, word, nth) => n.word(id, word, nth);
  const sHook = 0, sShare = n.start('L5') - 0.05, sMin = n.start('L6') - 0.05, sRec = n.start('L7') - 0.08, sLoop = n.start('L12') - 0.1;
  const rel = (from) => (id, word, nth) => L(id, word, nth) - from;
  return [
    {
      id: 'hook', from: sHook,
      sfx: [[L('L1', 'Nvidia'), 'pop', 0.7], [L('L1', 'one'), 'scribble', 0.9], [L('L1', 'video'), 'tick', 0.7]],
      render(t) {
        const z = tween(t, 0, 3.8, 1, 1.05, ease.linear);
        const one = L('L1', 'one');
        return push(z, 540, 760, drawHook(t, { nvTag: pop(t, L('L1', 'Nvidia')), onePulse: popInOut(t, one - 0.02, one + 0.7, 0.14), shareHi: popInOut(t, L('L1', 'video'), L('L1', 'video') + 0.5, 0.15), engTalk: 0 }));
      },
    },
    { id: 'share', from: sShare, sfx: [[rel(sShare)('L5', 'March'), 'pop', 0.6], [rel(sShare)('L5', '2022'), 'tick'], [rel(sShare)('L5', 'video'), 'whoosh', 0.6], [rel(sShare)('L5', 'shared') + 0.05, 'ding']], render: t => drawShare(t, rel(sShare)) },
    { id: 'minimize', from: sMin, sfx: [[rel(sMin)('L6', 'minimized') + 0.05, 'whoosh'], [rel(sMin)('L6', 'code'), 'ding', 0.7], [rel(sMin)('L6', 'ValeoDocs'), 'stamp']], render: t => drawMinimize(t, rel(sMin)) },
    { id: 'recognize', from: sRec, sfx: [[rel(sRec)('L7', 'own'), 'boom', 0.6], [rel(sRec)('L7', 'screenshot'), 'tick', 1], [rel(sRec)('L7', 'screenshot') + 0.18, 'pop']], render: t => drawRecognize(t, rel(sRec)) },
    {
      id: 'loop', from: sLoop, sfx: [[0.05, 'whoosh', 0.6]],
      render(t, ctx) {
        // pull back to exactly the hook's first frame; the red ring redraws on the way
        const end = ctx.dur - 0.12, k = ramp(t, 0, end, ease.inOut);
        const z = lerp(1.25, 1, k);
        return push(z, 540, 700, drawHook(0, { ringP: ramp(t, 0.15, end, ease.inOut), tagP: pop(t, 0.5, 0.35), still: true }));
      },
    },
  ];
}
