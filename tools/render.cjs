#!/usr/bin/env node
// Renders a video folder with headless Chromium.
//   node tools/render.cjs videos/001-x --stills 0,1.5,3        -> build/stills/*.png (+ sheet.jpg)
//   node tools/render.cjs videos/001-x --sheet 24              -> 24 evenly spaced frames in one contact sheet
//   node tools/render.cjs videos/001-x --range 3-6             -> preview mp4 of seconds 3..6 (no audio)
//   node tools/render.cjs videos/001-x                         -> all frames + build/cues.json + silent build/video.mp4
//   node tools/render.cjs videos/001-x --cues                  -> only write build/cues.json (sound cues, scene list)
//   add --entry dev_x.js to render another entry file in the same folder (outputs get the suffix _dev_x)
// Options: --guides (draw Shorts UI safe zones on stills), --workers N (default 4), --scale 0.5 (stills/sheet/preview only), --cols N (sheet columns)
const http = require('http'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const dir = (args[0] || '').replace(/\/$/, '');
const opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true); };
if (!dir || !fs.existsSync(path.join(ROOT, dir, 'script.json'))) { console.error('usage: node tools/render.cjs videos/<name> [--stills t,t] [--sheet N] [--range a-b]'); process.exit(1); }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.svg': 'image/svg+xml' };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, '127.0.0.1', () => res(srv));
  });
}
const ff = (a) => { const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' }); if (r.status) process.exit(r.status); };

(async () => {
  const srv = await serve(), port = srv.address().port;
  const browser = await chromium.launch();
  const entry = opt('entry', 'video.js'), tag = entry === 'video.js' ? '' : '_' + path.basename(entry, '.js');
  const url = `http://127.0.0.1:${port}/engine/stage.html?video=${dir}&entry=${entry}`;
  const open = async () => {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    page.on('pageerror', e => { console.error('PAGE ERROR:', e.message); });
    page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
    await page.goto(url);
    await page.waitForFunction('window.__ready === true', null, { timeout: 30000 }).catch(() => { console.error('stage did not become ready'); process.exit(2); });
    return page;
  };
  const page = await open();
  const meta = await page.evaluate('window.__meta');
  const build = path.join(ROOT, dir, 'build'); fs.mkdirSync(build, { recursive: true });
  const scale = parseFloat(opt('scale', '0.5'));
  const guides = !!opt('guides', false);

  const stills = opt('stills'), sheet = opt('sheet'), range = opt('range');
  const writeCues = () => fs.writeFileSync(path.join(build, 'cues.json'), JSON.stringify({ duration: meta.duration, fps: meta.fps, cues: meta.cues, scenes: meta.scenes }, null, 1));
  if (opt('cues')) { writeCues(); console.log(`cues.json: ${meta.cues.length} cues, ${meta.scenes.length} scenes, ${meta.duration.toFixed(2)}s`); await browser.close(); srv.close(); return; }
  if (stills || sheet) {
    let times;
    if (stills) times = String(stills).split(',').map(Number);
    else { const N = parseInt(sheet, 10); times = Array.from({ length: N }, (_, i) => +(((i + 0.5) / N) * meta.duration).toFixed(2)); }
    const out = path.join(build, 'stills' + tag); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
    let i = 0;
    for (const t of times) {
      await page.evaluate(([t, guides]) => {
        window.renderTime(t);
        if (guides) document.getElementById('root').innerHTML += '<rect x="65" y="290" width="825" height="1210" fill="none" stroke="#0ff" stroke-width="3" stroke-dasharray="14 10"/><rect x="0" y="1500" width="1080" height="420" fill="#f0f" opacity="0.18"/><rect x="890" y="0" width="190" height="1920" fill="#f0f" opacity="0.12"/><rect x="0" y="0" width="1080" height="290" fill="#f0f" opacity="0.12"/>';
      }, [t, guides]);
      await page.screenshot({ path: path.join(out, `s_${String(i++).padStart(3, '0')}.png`) });
    }
    const cols = parseInt(opt('cols', Math.min(times.length, 6)), 10), rows = Math.ceil(times.length / cols);
    const w = Math.round(1080 * scale), h = Math.round(1920 * scale);
    ff(['-framerate', '1', '-i', path.join(out, 's_%03d.png'), '-vf', `scale=${w}:${h},tile=${cols}x${rows}:padding=6:color=white`, '-frames:v', '1', '-q:v', '3', path.join(build, `sheet${tag}.jpg`)]);
    console.log(`stills at t=${times.join(', ')}\nsheet: ${path.join(dir, `build/sheet${tag}.jpg`)} (full-size stills in build/stills${tag}/) (${cols}x${rows}, each ${w}x${h}); duration ${meta.duration.toFixed(2)}s; scenes: ${meta.scenes.map(s => s.id + '@' + s.from.toFixed(2)).join(' ')}`);
    await browser.close(); srv.close(); return;
  }

  // frame render
  let f0 = 0, f1 = meta.frames;
  if (range) { const [a, b] = String(range).split('-').map(Number); f0 = Math.floor(a * meta.fps); f1 = Math.min(meta.frames, Math.ceil(b * meta.fps)); }
  const frames = path.join(build, range ? 'preview_frames' + tag : 'frames'); fs.rmSync(frames, { recursive: true, force: true }); fs.mkdirSync(frames, { recursive: true });
  const workers = parseInt(opt('workers', '4'), 10), pages = [page];
  while (pages.length < workers) pages.push(await open());
  let next = f0, done = 0; const t0 = Date.now();
  await Promise.all(pages.map(async (pg) => {
    for (;;) {
      const f = next++; if (f >= f1) break;
      await pg.evaluate(f => window.renderFrame(f), f);
      await pg.screenshot({ path: path.join(frames, `f_${String(f - f0).padStart(5, '0')}.png`) });
      if (++done % 150 === 0) console.log(`  ${done}/${f1 - f0} frames, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }));
  await browser.close(); srv.close();
  if (range) {
    const w = Math.round(1080 * scale / 2) * 2, h = Math.round(1920 * scale / 2) * 2;
    ff(['-framerate', String(meta.fps), '-i', path.join(frames, 'f_%05d.png'), '-vf', `scale=${w}:${h}`, '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', path.join(build, `preview${tag}.mp4`)]);
    console.log('preview: ' + path.join(dir, `build/preview${tag}.mp4`));
  } else {
    writeCues();
    ff(['-framerate', String(meta.fps), '-i', path.join(frames, 'f_%05d.png'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', path.join(build, 'video.mp4')]);
    console.log(`rendered ${f1 - f0} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${path.join(dir, 'build/video.mp4')}`);
  }
})();
