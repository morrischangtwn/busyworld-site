# 世界忙什麼 website

A 3D globe of every episode. Hover a pin to see the story, click to read and listen.
Each episode can also have a square story animation (MP4 for Instagram/Facebook, live on the site).

## Run it

```bash
npm install
npm run dev          # http://localhost:5173  (the globe)
                     # http://localhost:5173/animate.html?ep=spain-election-far-right  (animation)
npm run build        # static site in dist/ — upload anywhere
```

## Add a new episode (2 minutes)

Every episode is one folder: `public/episodes/<slug>/` with an `episode.md`, a `cover.jpg` and optionally `animation.mp4`.

From the folder the podcast workflow already makes (script.md + cover-3000.jpg):

```bash
npm run add-episode -- "../EP/spain-election-far-right"
```

That reads 標題 / 說明 / 關鍵字 from `script.md`, guesses the country from the title prefix (`西班牙 | …`),
shrinks the cover for the web and writes `episode.md`. Then open `episode.md` and fill in what you have:

```yaml
---
title: "西班牙 | 房租翻倍逼出大選！極右派 Vox 半世紀來首度敲門進政府"
date: 2026-11-30
country: ES          # 2-letter code; see src/geo.js (WORLD = 全球)
status: published    # draft = hidden from the site
audio:               # direct .mp3 link from Firstory → plays on the site
spotify:             # episode link
apple:               # episode link
cover: cover.jpg
animation: animation.mp4
---
說明 paragraph shown on the site.
```

Options: `--country JP`, `--date 2026-12-01`, `--audio URL`, `--spotify URL`, `--apple URL`, `--draft`.
Re-running keeps links you already typed in. To remove an episode, delete its folder or set `status: draft`.
New country? Add one line to `src/geo.js`.

## Episode animations

- Shared intro/outro (globe with all episode pins): `src/anim/frame.js`
- Reusable 3D blocks (country slab, bar chart, houses, timeline, parliament, brick wall): `src/anim/kit.js`
- One story file per episode: `src/stories/<slug>.js` (copy the Spain one as a starting point)
- Export the MP4: `npm run build && npm run export-video -- <slug>` (needs ffmpeg and `npx playwright install chromium`)

## Hosting

Recommended: put this folder on GitHub and connect it to Cloudflare Pages (free, custom domain, auto-deploys
on every push). Build command `npm run build`, output folder `dist`.

## Import every episode from the podcast feed

```
npm run import-feed
```

This reads the Firstory RSS feed (https://feed.firstory.me/rss/user/ckg8d4tdgcghs08751mz294p8) and creates or updates one folder per episode in `public/episodes/`, with title, date, episode number, MP3 audio, artwork and description. Run it again any time: it matches existing episodes by guid, title or episode number, so it never makes duplicates and keeps your hand-set country, cover, animation and links. If an episode lands on the wrong country, change `country:` in its `episode.md` (country is guessed from the title prefix, e.g. `西班牙 |`).

## Themes, badges and artwork

- Light/dark theme: the toggle sits top right of the side panel and is remembered per visitor. The first visit follows the device setting.
- Listen badges live in `src/badges.js` (show links for Apple Podcasts and Spotify). To use Apple's and Spotify's official badge files, put them in `public/badges/` and set `USE_OFFICIAL = true`.
- Artwork falls back in this order: local `cover.jpg`, then the episode image from the feed, then the show logo with the country name on top.
- When nobody touches the globe for 3.5 seconds, it spins and pops up episodes on pins facing the viewer. Tune `IDLE_MS` and `CARD_MS` in `src/main.js`.
