#!/usr/bin/env node
// Import (or refresh) every episode from the podcast RSS feed.
//
//   npm run import-feed                      # reads the Firstory feed online
//   npm run import-feed -- ./feed.xml        # or a saved copy of the feed
//
// For each <item> it creates or updates public/episodes/<slug>/episode.md with the
// title, date, episode number, audio (mp3), episode image and description.
// Existing episodes are matched by guid, then by title, then by episode number + date,
// so running it again never duplicates anything. Fields you set by hand (country, cover,
// animation, keywords, spotify, apple, status) are kept.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { guessCountry, COUNTRIES } from '../src/geo.js';

export const FEED = 'https://feed.firstory.me/rss/user/ckg8d4tdgcghs08751mz294p8';
// Firstory's default show image; items using it have no episode artwork of their own.
const DEFAULT_IMAGE = /Avatar\/ckg8d4tdgcghs08751mz294p8\/1605047339730/;

const src = process.argv[2] || FEED;
const xml = /^https?:/.test(src) ? await (await fetch(src)).text() : fs.readFileSync(src, 'utf8');

const decode = s => String(s ?? '').replace(/^<!\[CDATA\[|\]\]>$/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&').trim();
const tag = (s, t) => decode((s.match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`)) || [])[1]);
const attr = (s, t, a) => decode((s.match(new RegExp(`<${t}\\s[^>]*?${a}="([^"]*)"`)) || [])[1]);
const text = html => decode(html).replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n\n').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
const norm = s => String(s || '').replace(/[\s|｜:：，,。!！?？「」『』"'.\-–—]/g, '').toLowerCase();

const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(m => m[1]).map(s => {
  const image = attr(s, 'itunes:image', 'href');
  // Description: keep the story part, drop the long sponsor / links footer.
  let desc = text(tag(s, 'content:encoded') || tag(s, 'description'));
  desc = desc.split(/\n\s*\n/).filter(p => p.trim()).slice(0, 2).join('\n\n').slice(0, 900);
  return {
    title: tag(s, 'title'), guid: tag(s, 'guid'), link: tag(s, 'link'),
    date: new Date(tag(s, 'pubDate')).toISOString().slice(0, 10),
    audio: attr(s, 'enclosure', 'url'), episode: tag(s, 'itunes:episode'), duration: tag(s, 'itunes:duration'),
    image: image && !DEFAULT_IMAGE.test(image) ? image : '', description: desc
  };
});
if (!items.length) { console.error('No <item> found in ' + src); process.exit(1); }

const dir = path.resolve('public/episodes');
const existing = fs.readdirSync(dir).filter(s => fs.existsSync(path.join(dir, s, 'episode.md'))).map(slug => {
  const { data, content } = matter(fs.readFileSync(path.join(dir, slug, 'episode.md'), 'utf8'));
  return { slug, data, content };
});
const byGuid = new Map(existing.filter(e => e.data.guid).map(e => [String(e.data.guid), e]));
const byTitle = new Map(existing.map(e => [norm(e.data.title), e]));
const days = (a, b) => Math.abs(new Date(a) - new Date(b)) / 864e5;

const minutes = d => { if (!d) return ''; const p = String(d).split(':').map(Number); const sec = p.reduce((a, v) => a * 60 + v, 0); return sec ? `${Math.round(sec / 60)} 分鐘` : ''; };
const q = v => JSON.stringify(v ?? '');
let added = 0, updated = 0; const matched = new Set();
for (const it of items) {
  const match = byGuid.get(it.guid) || byTitle.get(norm(it.title))
    || existing.find(e => it.episode && String(e.data.episode) === String(it.episode) && e.data.date && days(e.data.date, it.date) < 4);
  const old = match?.data || {};
  const slug = match?.slug || (it.episode ? `ep${it.episode}` : `fy-${it.guid.slice(-10)}`);
  const finalSlug = !match && fs.existsSync(path.join(dir, slug)) ? `${slug}-${it.guid.slice(-6)}` : slug;
  // Keep a country you set by hand; re-guess ones the importer guessed (country_auto) or left as WORLD.
  const keepCountry = old.country && COUNTRIES[old.country] && old.country !== 'WORLD' && !old.country_auto;
  const country = keepCountry ? old.country : guessCountry(it.title);
  if (match) matched.add(match.slug);
  const fm = {
    title: it.title, date: it.date, country, episode: it.episode || old.episode || '',
    status: old.status || 'published', length: old.length || minutes(it.duration),
    audio: it.audio, spotify: old.spotify || '', apple: old.apple || '', link: it.link || '',
    cover: old.cover || '', image: it.image || old.image || '', animation: old.animation || '',
    keywords: old.keywords || [], guid: it.guid, ...(keepCountry ? {} : { country_auto: true })
  };
  const body = (match?.content || '').trim() || it.description;
  const out = [
    '---',
    ...Object.entries(fm).map(([k, v]) => `${k}: ${Array.isArray(v) ? JSON.stringify(v) : (['date', 'country', 'status', 'country_auto'].includes(k) ? v : q(v))}`),
    ...(old.source ? [`source: ${old.source}`] : []),
    '---', '', body, ''
  ].join('\n');
  fs.mkdirSync(path.join(dir, finalSlug), { recursive: true });
  fs.writeFileSync(path.join(dir, finalSlug, 'episode.md'), out);
  match ? updated++ : added++;
}
// Placeholder rows seeded from Notion that match nothing in the feed are probably duplicates
// under another title: hide them (status: draft) rather than delete, so nothing is lost.
let hidden = 0;
for (const e of existing) {
  if (e.data.source !== 'notion' || e.data.guid || matched.has(e.slug) || e.data.status === 'draft') continue;
  const f = path.join(dir, e.slug, 'episode.md');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/^status:.*$/m, 'status: draft'));
  console.log(`  hid ${e.slug} (from Notion, not in the feed): ${e.data.title}`); hidden++;
}
console.log(`✓ ${items.length} feed items: ${added} new, ${updated} updated${hidden ? `, ${hidden} Notion placeholders hidden` : ''}.`);
