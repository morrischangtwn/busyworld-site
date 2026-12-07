#!/usr/bin/env node
// Render an episode animation to a square MP4 (needs ffmpeg on PATH).
//   npm run build && npm run export-video -- spain-election-far-right [--fps 30] [--size 1080]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const slug = args.find(a => !a.startsWith('--'));
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const fps = +opt('fps', 30);
if (!slug) { console.error('Usage: npm run export-video -- <episode-slug>'); process.exit(1); }

// tiny static server for dist/
const root = path.resolve('dist');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.json': 'application/json', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const port = server.address().port;

const out = path.resolve('public/episodes', slug, 'animation.mp4');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
await page.addInitScript(() => { window.__EXPORT__ = true; });
await page.goto(`http://localhost:${port}/animate.html?ep=${slug}`);
await page.waitForFunction(() => window.__READY__, null, { timeout: 120000 });
const total = await page.evaluate(() => window.TOTAL);
const n = Math.round(total * fps);
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'slow', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const stage = page.locator('#stage');
for (let i = 0; i < n; i++) {
  await page.evaluate(t => window.renderAt(t), i / fps);
  ff.stdin.write(await stage.screenshot({ type: 'jpeg', quality: 95 }));
  if (i % fps === 0) process.stdout.write(`\r${(i / fps).toFixed(0)}s / ${total.toFixed(0)}s`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r));
await browser.close(); server.close();
console.log(`\n✓ ${out}`);
