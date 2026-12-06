// Timeline: narration timings -> scenes -> frames, plus the on-screen captions.
import { W, H, FPS, INK, C, FONT, esc, clamp, ramp, ease, finish, resetIds } from './core.js';

const norm = w => w.toLowerCase().replace(/[^a-z0-9$%]/g, '');

// Rough timings from the script text, used only until tools/tts.py has produced build/timings.json.
export function estimateTimings(script) {
  let t = 0.15; const lines = [];
  for (const l of script.lines) {
    const words = l.text.replace(/\*/g, '').split(/\s+/).filter(Boolean);
    const start = t, ws = [];
    for (const w of words) { const d = 0.2 + norm(w).length * 0.035; ws.push({ w, start: t, end: t + d }); t += d + (/[,;:]$/.test(w) ? 0.18 : /[.?!…]$/.test(w) ? 0.3 : 0.02); }
    lines.push({ id: l.id, start, end: t, words: ws }); t += l.gap ?? 0.15;
  }
  return { duration: t + 0.4, lines, estimated: true };
}

// Lookup helper over the timings.
export function narration(script, timings) {
  const byId = Object.fromEntries(timings.lines.map(l => [l.id, l]));
  const find = (id, w, nth = 0) => {
    const l = byId[id]; if (!l) throw new Error('no narration line ' + id);
    const hits = l.words.filter(x => norm(x.w).includes(norm(w)));
    if (!hits.length) throw new Error(`word "${w}" not in line ${id}`);
    return hits[Math.min(nth, hits.length - 1)];
  };
  return {
    duration: timings.duration, lines: timings.lines, estimated: !!timings.estimated,
    start: id => byId[id].start, end: id => byId[id].end,
    word: (id, w, nth) => find(id, w, nth).start, wordEnd: (id, w, nth) => find(id, w, nth).end,
  };
}

// ---- captions ----
let mctx = null;
function measure(str, size, font) {
  if (!mctx) mctx = (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(8, 8) : document.createElement('canvas')).getContext('2d');
  mctx.font = `700 ${size}px "${font}"`; return mctx.measureText(str).width;
}
// Captions are straight (no tilt) and set in one uniform rounded font at one size (owner's request).
// Centred a little left of the middle and kept narrow: the Shorts buttons cover the right 190 px.
export const CAPTION = { cx: 500, y: 1300, size: 104, font: FONT.caption, maxWidth: 800, lineH: 118, maxWords: 3, maxChars: 15, tilt: 0 };

export function buildCaptions(script, timings, opt = {}) {
  const o = { ...CAPTION, ...opt }, chunks = [];
  // emphasis from the script: *word* marks highlighted words
  const emph = {};
  for (const l of script.lines) { emph[l.id] = l.text.split(/\s+/).filter(Boolean).map(w => /\*/.test(w)); }
  for (const l of timings.lines) {
    if (script.lines.find(x => x.id === l.id)?.caption === false) continue;
    let cur = [];
    const flush = () => { if (cur.length) chunks.push({ words: cur, line: l.id }); cur = []; };
    l.words.forEach((w, i) => {
      const word = { text: w.w.replace(/\*/g, ''), start: w.start, end: w.end, hi: !!(emph[l.id] && emph[l.id][i]) };
      const chars = cur.reduce((a, x) => a + x.text.length + 1, 0) + word.text.length;
      const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
      const pairStart = word.hi && emph[l.id] && emph[l.id][i + 1] && !(cur.length && cur[cur.length - 1].hi);   // first of two highlighted words
      const pairEnd = word.hi && cur.length && cur[cur.length - 1].hi;                                               // keep highlighted pairs together
      if (cur.length && !pairEnd && (cur.length >= o.maxWords || chars > o.maxChars || gap > 0.32 || (pairStart && cur.length >= 2))) flush();
      cur.push(word);
      if (/[.,:;?!…]["']?$/.test(word.text)) flush();
    });
    flush();
  }
  // a chunk that would flash by in under 0.3 s joins the one before it
  for (let i = 1; i < chunks.length; i++) {
    const c = chunks[i], p = chunks[i - 1], dur = (chunks[i + 1] ? chunks[i + 1].words[0].start : c.words[c.words.length - 1].end + 0.5) - c.words[0].start;
    if (dur < 0.3 && p.line === c.line && p.words.length + c.words.length <= 4) { p.words.push(...c.words); chunks.splice(i, 1); i--; }
  }
  chunks.forEach((c, i) => {
    c.start = c.words[0].start - 0.04;
    const last = c.words[c.words.length - 1].end, next = chunks[i + 1] ? chunks[i + 1].words[0].start - 0.04 : Infinity;
    c.end = Math.min(next, last + 0.55);
  });
  return chunks;
}

export function drawCaption(chunks, T, opt = {}) {
  const o = { ...CAPTION, ...opt };
  let c = chunks.find(c => T >= c.start && T < c.end); if (!c) return '';
  // lay the words out on one or two lines
  const sp = o.size * 0.26; let size = o.size;
  // a hyphenated word that is too wide for one line breaks at a hyphen instead of shrinking the type
  const words = [];
  for (const w of c.words) {
    if (w.text.includes('-') && measure(w.text, size, o.font) > o.maxWidth) {
      const parts = w.text.split('-'); let best = 1, bd = Infinity;
      for (let k = 1; k < parts.length; k++) { const d = Math.abs(parts.slice(0, k).join('-').length - parts.slice(k).join('-').length); if (d < bd) { bd = d; best = k; } }
      words.push({ ...w, text: parts.slice(0, best).join('-') + '-' }, { ...w, text: parts.slice(best).join('-') });
    } else words.push(w);
  }
  c = { ...c, words };
  const widths = c.words.map(w => measure(w.text, size, o.font));
  const total = widths.reduce((a, b) => a + b, 0) + sp * (c.words.length - 1);
  let rows = [c.words.map((w, i) => i)];
  if (total > o.maxWidth && c.words.length > 1) {
    // best split into two rows
    let best = 1, bestD = Infinity;
    for (let k = 1; k < c.words.length; k++) { const a = widths.slice(0, k).reduce((x, y) => x + y, 0), b = total - a; if (Math.abs(a - b) < bestD) { bestD = Math.abs(a - b); best = k; } }
    rows = [rows[0].slice(0, best), rows[0].slice(best)];
  }
  const rowW = r => r.reduce((a, i) => a + widths[i], 0) + sp * (r.length - 1);
  const widest = Math.max(...rows.map(rowW)); const fit = Math.min(1, o.maxWidth / widest);
  let s = '';
  rows.forEach((r, ri) => {
    let x = o.cx - (rowW(r) * fit) / 2; const y = o.y + (ri - (rows.length - 1) / 2) * o.lineH * fit;
    for (const i of r) {
      const w = c.words[i], ww = widths[i] * fit, cx = x + ww / 2;
      if (T >= w.start - 0.04) {
        const k = ramp(T, w.start - 0.04, w.start + 0.1, ease.out), sc = 0.9 + 0.1 * k;
        const fill = w.hi ? C.yellow : '#ffffff';
        const common = `x="0" y="0" font-family="${o.font}" font-size="${size * fit}" font-weight="700" text-anchor="middle"`;
        s += `<g transform="translate(${cx.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})" opacity="${(0.4 + 0.6 * k).toFixed(2)}">` +
          `<text ${common} fill="${INK}" stroke="${INK}" stroke-width="${size * 0.2}" stroke-linejoin="round" transform="translate(0 7)" opacity="0.9">${esc(w.text)}</text>` +
          `<text ${common} fill="${fill}" stroke="${INK}" stroke-width="${size * 0.17}" stroke-linejoin="round" paint-order="stroke fill">${esc(w.text)}</text></g>`;
      }
      x += ww + sp * fit;
    }
  });
  return o.tilt ? `<g transform="rotate(${o.tilt} ${o.cx} ${o.y})">${s}</g>` : `<g>${s}</g>`;
}

/**
 * makeVideo({ script, timings, scenes, captions })
 *   scenes: [{ id, from, render(t, ctx), sfx: [[localTime, name, gain?]], punch }] in order; each runs until the next one starts.
 *   render gets t = seconds since the scene started and ctx = { T, dur, n, rel(absTime) }.
 */
export function makeVideo({ script, timings, scenes, fps = FPS, captions = {}, tail = 0.35, music = [] }) {
  const n = narration(script, timings);
  const duration = n.duration + tail - 0.4 > 0 ? Math.max(n.duration, timings.lines[timings.lines.length - 1].end + tail) : n.duration;
  const list = scenes.map((s, i) => ({ ...s, to: i + 1 < scenes.length ? scenes[i + 1].from : duration }));
  list[0].from = 0;
  const chunks = captions === false ? [] : buildCaptions(script, timings, captions);
  // the last caption leaves before the end so the final frame can equal the first (seamless loop)
  for (const c of chunks) c.end = Math.min(c.end, duration - 0.3);
  const cues = [];
  for (const s of list) for (const c of (s.sfx || [])) cues.push({ t: +(s.from + c[0]).toFixed(3), sfx: c[1], gain: c[2] ?? 1 });
  for (const m of music) cues.push({ t: m[0], music: m[1] });
  cues.sort((a, b) => a.t - b.t);
  const at = (T) => {
    resetIds();
    T = clamp(T, 0, duration - 1e-4);
    let sc = list[0]; for (const s of list) if (T >= s.from) sc = s;
    const t = T - sc.from, ctx = { T, dur: sc.to - sc.from, n, rel: a => a - sc.from };
    let body = sc.render(t, ctx);
    if (sc.punch !== false && sc.from > 0 && t < 0.2) { const z = 1 + 0.04 * (1 - ramp(t, 0, 0.2, ease.out)); body = `<g transform="translate(${W / 2} ${H / 2}) scale(${z}) translate(${-W / 2} ${-H / 2})">${body}</g>`; }
    const cap = sc.captions === false ? '' : drawCaption(chunks, T, { ...captions, ...(sc.caption || {}) });
    return `<rect width="${W}" height="${H}" fill="${INK}"/>` + body + finish() + cap;
  };
  return { fps, duration, frames: Math.ceil(duration * fps), scenes: list, cues, at, frame: f => at(f / fps), n };
}
