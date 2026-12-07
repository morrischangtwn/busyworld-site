#!/usr/bin/env node
// Add (or update) an episode on the website from an episode folder made by the podcast workflow.
//
//   npm run add-episode -- "/path/to/EP/spain-election-far-right" [--country ES] [--date 2026-11-30]
//                          [--audio https://...mp3] [--spotify URL] [--apple URL] [--draft]
//
// Reads script.md (標題 / 說明 / 關鍵字 lines) and cover-3000.jpg, and writes
// public/episodes/<slug>/episode.md + cover.jpg (+ animation.mp4 if the folder has one).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { COUNTRIES } from '../src/geo.js';

const args = process.argv.slice(2);
const src = args.find(a => !a.startsWith('--') && !args[args.indexOf(a) - 1]?.startsWith('--'));
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : undefined; };
if (!src) { console.error('Usage: npm run add-episode -- <episode folder> [--country XX] [--date YYYY-MM-DD] [--audio URL] [--spotify URL] [--apple URL] [--draft]'); process.exit(1); }

const slug = opt('slug') || path.basename(path.resolve(src));
const script = fs.readFileSync(path.join(src, 'script.md'), 'utf8');
const line = k => (script.match(new RegExp('^' + k + '[：:]\\s*(.+)$', 'm')) || [])[1]?.trim();
const title = line('標題') || slug;
const description = line('說明') || '';
const keywords = (line('關鍵字') || '').split(/[,，]\s*/).filter(Boolean);
const length = line('長度');

// Guess the country from the title prefix ("西班牙 | ...") unless --country is given.
let code = opt('country');
if (!code) {
  const prefix = title.split(/[|｜]/)[0].trim();
  const hit = Object.entries(COUNTRIES).sort((a, b) => b[1][0].length - a[1][0].length)
    .find(([, c]) => prefix.startsWith(c[0]) || prefix.toLowerCase().startsWith(c[1].toLowerCase()));
  code = hit ? hit[0] : 'WORLD';
  console.log(`country: ${code} (guessed from "${prefix}", override with --country)`);
}
if (!COUNTRIES[code]) { console.error(`Unknown country code ${code}. Add it to src/geo.js.`); process.exit(1); }

const out = path.resolve('public/episodes', slug);
fs.mkdirSync(out, { recursive: true });
const coverSrc = ['cover-3000.jpg', 'cover-3000.png', 'cover.jpg'].map(f => path.join(src, f)).find(f => fs.existsSync(f));
if (coverSrc) await sharp(coverSrc).resize(900, 900).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(out, 'cover.jpg'));
const anim = ['animation-1080.mp4', 'animation.mp4'].map(f => path.join(src, f)).find(f => fs.existsSync(f));
if (anim) fs.copyFileSync(anim, path.join(out, 'animation.mp4'));

// Keep fields the user already filled in (audio links etc.) when re-running.
const prev = fs.existsSync(path.join(out, 'episode.md')) ? fs.readFileSync(path.join(out, 'episode.md'), 'utf8') : '';
const keep = k => (prev.match(new RegExp('^' + k + ':\\s*(.*)$', 'm')) || [])[1]?.trim() || '';
const date = opt('date') || keep('date') || fs.statSync(path.join(src, 'script.md')).mtime.toISOString().slice(0, 10);
const q = s => JSON.stringify(s ?? '');
const fm = [
  '---',
  `title: ${q(title)}`,
  `date: ${date}`,
  `country: ${code}`,
  `status: ${opt('draft') ? 'draft' : (keep('status') || 'published')}`,
  `length: ${q(length || '')}`,
  `audio: ${opt('audio') || keep('audio')}`,
  `spotify: ${opt('spotify') || keep('spotify')}`,
  `apple: ${opt('apple') || keep('apple')}`,
  `cover: ${coverSrc ? 'cover.jpg' : ''}`,
  `animation: ${anim ? 'animation.mp4' : ''}`,
  `keywords: ${JSON.stringify(keywords.slice(0, 20))}`,
  '---', '', description, ''
].join('\n');
fs.writeFileSync(path.join(out, 'episode.md'), fm);
console.log(`✓ ${slug} → public/episodes/${slug}/episode.md`);
