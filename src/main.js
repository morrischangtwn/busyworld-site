import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import world from 'world-atlas/countries-110m.json';
import episodes from 'virtual:episodes';
import { country, OFF_MAP } from './geo.js';
import { createGlobe, lights, stars, makePin, cameraFor, BRAND } from './globe.js';
import { appleBadge, spotifyBadge, SHOW } from './badges.js';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TOTAL_EPISODES = 548;
// Episodes with a live Three.js story (src/stories/<slug>.js). Only the file list is read here; the code loads on demand.
const STORIES = new Set(Object.keys(import.meta.glob('./stories/*.js')).map(k => k.slice(10, -3)));
let liveStory = null;
const stopLive = () => { liveStory?.dispose(); liveStory = null; }; // shown on Firstory; update when the show grows (or run import-feed)

// ---------- data ----------
// Each country gets a pin; global and tech stories get chips floating above the globe.
const groups = new Map();
const topicGroups = { WORLD: { code: 'WORLD', zh: '全球', en: 'Global', icon: '🌐', topic: true, eps: [] }, TECH: { code: 'TECH', zh: '科技', en: 'Tech', icon: '💡', topic: true, eps: [] } };
for (const ep of episodes) {
  if (OFF_MAP.has(ep.country)) { topicGroups[ep.country].eps.push(ep); continue; }
  const c = country(ep.country);
  if (!groups.has(c.code)) groups.set(c.code, { ...c, eps: [] });
  groups.get(c.code).eps.push(ep);
}
const latest = episodes[0];
$('stats').innerHTML = `<div class="stat"><b>${episodes.length}</b><span>集上了地圖</span></div><div class="stat"><b>${groups.size}</b><span>個國家地區</span></div><div class="stat"><b>${Math.max(TOTAL_EPISODES, episodes.length)}</b><span>集節目</span></div>`;
$('listen').innerHTML = appleBadge() + spotifyBadge();

// ---------- artwork (cover → feed image → show logo + country name) ----------
const art = e => (e.cover ? './' + e.cover : e.image || '');
const logoThumb = (e, cls = 'thumb') => `<div class="${cls} logo"><img src="./logo.jpg" alt=""><span>${esc(country(e.country).zh)}</span></div>`;
function thumb(e, cls = 'thumb') {
  const src = art(e);
  return src ? `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy" data-fallback="${esc(e.slug)}">` : logoThumb(e, cls);
}
function heroArt(e) {
  const c = country(e.country), src = art(e);
  const logo = `<div class="hero logo"><img src="./logo.jpg" alt="世界忙什麼"><div class="hero-c"><b>${esc(c.zh)}</b><span>${esc(c.en)}</span></div></div>`;
  return src ? `<img class="cover" src="${esc(src)}" alt="" data-fallback="${esc(e.slug)}" data-hero="1">` : logo;
}
// If a remote image fails to load, fall back to the logo version.
document.addEventListener('error', ev => {
  const img = ev.target;
  if (!(img instanceof HTMLImageElement) || !img.dataset.fallback) return;
  const e = episodes.find(x => x.slug === img.dataset.fallback); if (!e) return;
  img.outerHTML = img.dataset.hero ? heroArt({ ...e, cover: null, image: null }) : logoThumb(e, img.className);
}, true);

// ---------- theme ----------
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
let theme = store.get('bw-theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');

// ---------- three.js scene ----------
const canvas = $('globe');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 200);
lights(scene);
const starField = stars(); scene.add(starField);
const globe = createGlobe(world);
scene.add(globe.group);

function applyTheme(t) {
  theme = t;
  document.documentElement.dataset.theme = t;
  globe.setPalette(t);
  starField.visible = t === 'dark';
  $('theme').setAttribute('aria-label', t === 'dark' ? '切換淺色模式' : '切換深色模式');
  $('theme').textContent = t === 'dark' ? '☀︎' : '☾';
}
$('theme').addEventListener('click', () => { applyTheme(theme === 'dark' ? 'light' : 'dark'); store.set('bw-theme', theme); });
applyTheme(theme);

const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.06, enablePan: false, minDistance: 1.45, maxDistance: 5, autoRotate: true, autoRotateSpeed: 0.6, rotateSpeed: 0.5 });
camera.position.copy(cameraFor(30, 60, 3.7));

const pins = [];
for (const g of groups.values()) {
  const isLatest = g.eps.includes(latest);
  const pin = makePin(g.lat, g.lon, g.eps.length, isLatest ? BRAND.red : BRAND.yellow);
  pin.userData.group = g; pin.userData.shown = 0; pins.push(pin); globe.group.add(pin);
  if (g.eps.length > 1) {
    const badge = countSprite(g.eps.length, isLatest ? BRAND.red : '#FFFFFF');
    badge.position.y = pin.userData.h + 0.034; pin.add(badge); pin.userData.badge = badge;
  }
}

// ---------- 全球 / 科技 chips above the globe ----------
const topics = Object.values(topicGroups).filter(g => g.eps.length).map(g => {
  const el = document.createElement('button');
  el.className = 'topic'; el.type = 'button';
  el.innerHTML = `<span class="dot"></span>${g.icon} ${esc(g.zh)}<b>${g.eps.length}</b>`;
  $('topics').append(el);
  const item = { userData: { group: g, shown: 0, isTopic: true, el } };
  el.addEventListener('click', () => { touch(); selectCountry(g); });
  el.addEventListener('mouseenter', () => { hovered = item; touch(); });
  el.addEventListener('mouseleave', () => { if (hovered === item) hovered = null; });
  return item;
});
const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), upv = new THREE.Vector3();
function placeTopics() {
  if (!topics.length) return;
  const r = canvas.getBoundingClientRect();
  const toPx = v => [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height];
  const [cx, cy] = toPx(v0.set(0, 0, 0).project(camera));
  upv.copy(camera.up).applyQuaternion(camera.quaternion).normalize();
  const [, ty] = toPx(v1.copy(upv).multiplyScalar(1.13).project(camera));
  const box = $('topics');
  box.style.transform = `translate(${cx}px, ${Math.max(r.top + 58, ty - 14)}px) translate(-50%, -100%)`;
}
const hitTargets = [globe.sphere, ...pins.map(p => p.userData.hit)];

function countSprite(n, color) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  x.beginPath(); x.arc(64, 64, 56, 0, Math.PI * 2); x.fillStyle = color; x.fill();
  x.lineWidth = 8; x.strokeStyle = '#02A7E8'; x.stroke();
  x.fillStyle = color === '#FFFFFF' ? '#0B1430' : '#FFFFFF';
  const label = n > 99 ? '99+' : String(n);
  x.font = `900 ${label.length > 2 ? 44 : 60}px Inter, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, 64, 68);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false }));
  s.scale.setScalar(0.05 + Math.min(0.022, n * 0.0015)); return s;
}
const isWide = () => innerWidth > 820;
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  const shift = isWide() ? 200 / w : 0; // on desktop, shift the globe right of the side panel
  camera.setViewOffset(w, h, -shift * w, 0, w, h);
}
addEventListener('resize', resize); resize();

// ---------- camera fly-to ----------
let fly = null;
function flyTo(lat, lon, dist = 2.3) {
  fly = { from: camera.position.clone(), to: cameraFor(lat, lon, dist), t0: performance.now(), dur: 1300 };
  controls.autoRotate = false;
}

// ---------- idle tour: spin the globe and pop up episodes on their pins ----------
const IDLE_MS = 3500, CARD_MS = 3600;
let lastInteract = -1e9, tour = { pin: null, ep: null, t0: 0 }, tourCount = 0;
const touch = () => { lastInteract = performance.now(); hideSpot(); };
['pointerdown', 'wheel', 'touchstart'].forEach(t => canvas.addEventListener(t, touch, { passive: true }));
const spot = $('spot');
function hideSpot() { if (tour.pin) { spot.classList.remove('show'); tour.pin = null; } }
const tmp = new THREE.Vector3(), camDir = new THREE.Vector3();
function pinScreen(p) {
  if (p.userData.isTopic) { const b = p.userData.el.getBoundingClientRect(); return { x: b.left + b.width / 2 - 18, y: b.bottom + 34, facing: 1 }; }
  p.userData.head.getWorldPosition(tmp);
  const facing = tmp.clone().normalize().dot(camDir.copy(camera.position).normalize());
  const v = tmp.project(camera), r = canvas.getBoundingClientRect();
  return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, facing };
}
function nextSpot(now) {
  const panelRight = isWide() ? $('panel').getBoundingClientRect().right + 30 : 0;
  const cands = [...pins, ...topics].map(p => ({ p, s: pinScreen(p) }))
    .filter(({ p, s }) => s.facing > 0.55 && s.x > panelRight + 20 && s.x < innerWidth - 200 && s.y > 150 && s.y < canvas.clientHeight - 40 && p !== tour.last);
  if (!cands.length) return;
  cands.sort((a, b) => a.p.userData.shown - b.p.userData.shown || b.s.facing - a.s.facing);
  const { p } = cands[0], g = p.userData.group, e = g.eps[p.userData.shown % g.eps.length];
  p.userData.shown++;
  tour = { pin: p, ep: e, t0: now, last: p };
  spot.innerHTML = `${thumb(e)}<div><div class="c">${esc(g.zh)} · ${g.eps.length} 集</div><div class="t">${esc(e.title)}</div><div class="go">▶ 點我聽這集</div></div>`;
  spot.dataset.slug = e.slug;
  spot.classList.add('show');
  tourCount++;
  if (tourCount === 2) $('hint').style.opacity = 0;
}
spot.addEventListener('click', () => { const e = episodes.find(x => x.slug === spot.dataset.slug); if (e) { touch(); openEpisode(e); } });
function updateTour(now) {
  const idle = now - lastInteract > IDLE_MS && !fly && $('detail').hidden && coll.hidden && !hovered;
  if (!idle) { hideSpot(); return; }
  controls.autoRotate = true;
  if (tour.pin) {
    const s = pinScreen(tour.pin);
    spot.style.transform = `translate(${s.x}px, ${s.y}px)`;
    if (now - tour.t0 > CARD_MS || s.facing < 0.3) { spot.classList.remove('show'); tour.pin = null; tour.t0 = now; }
  } else if (now - tour.t0 > 700) nextSpot(now);
}

// ---------- hover + click ----------
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
let hovered = null, selected = null, downAt = null;
function pick(ev) {
  const r = canvas.getBoundingClientRect();
  mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObjects(hitTargets, false)[0];
  return hit && hit.object !== globe.sphere ? pins.find(p => p.userData.hit === hit.object) : null;
}
canvas.addEventListener('pointermove', ev => {
  const p = pick(ev);
  if (p !== hovered) { hovered = p; canvas.classList.toggle('hovering', !!p); }
  const tip = $('tip');
  if (!p) { tip.hidden = true; return; }
  touch(); controls.autoRotate = false;
  const g = p.userData.group, e = g.eps[0];
  tip.hidden = false; tip.style.left = ev.clientX + 'px'; tip.style.top = ev.clientY + 'px';
  tip.innerHTML = `<div class="row">${thumb(e)}<div><div class="c">${esc(g.zh)} ${esc(g.en)}</div><div class="n">${g.eps.length} 集 · 最新 ${esc(e.date || '')}</div><div class="t">${esc(e.title)}</div></div></div>`;
  $('hint').style.opacity = 0;
});
canvas.addEventListener('pointerleave', () => { $('tip').hidden = true; hovered = null; });
canvas.addEventListener('pointerdown', ev => { downAt = [ev.clientX, ev.clientY]; controls.autoRotate = false; });
canvas.addEventListener('pointerup', ev => {
  if (!downAt || Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]) > 5) return;
  const p = pick(ev); if (p) selectCountry(p.userData.group);
});

// ---------- side list ----------
let listFilter = null;
function renderList() {
  const q = $('search').value.trim().toLowerCase();
  let list = listFilter ? listFilter.eps : episodes;
  if (q) list = list.filter(e => (e.title + country(e.country).zh + country(e.country).en + (e.keywords || []).join(' ')).toLowerCase().includes(q));
  $('listTitle').textContent = listFilter ? `${listFilter.zh} · ${listFilter.eps.length} 集` : (q ? `搜尋結果 ${list.length}` : '最新單集');
  $('showAll').hidden = !listFilter;
  $('eps').innerHTML = list.map(e => `<li data-slug="${esc(e.slug)}" class="${selected?.slug === e.slug ? 'active' : ''}">${thumb(e)}<div><div class="t">${esc(e.title)}</div><div class="m">${esc(country(e.country).zh)} · ${esc(e.date || '')}${e.episode ? ' · EP' + esc(e.episode) : ''}${e.audio ? ' · 🎧' : ''}</div></div></li>`).join('') || '<li><div class="m">找不到符合的單集</div></li>';
}
$('eps').addEventListener('click', ev => { const li = ev.target.closest('li[data-slug]'); if (li) { touch(); openEpisode(episodes.find(e => e.slug === li.dataset.slug)); } });
$('search').addEventListener('input', renderList);
$('showAll').addEventListener('click', () => { listFilter = null; renderList(); });

function selectCountry(g) {
  listFilter = g; renderList();
  controls.autoRotate = false; hideSpot(); $('tip').hidden = true;
  if (!g.topic) flyTo(g.lat, g.lon, 2.6);
  if (g.eps.length === 1) { openEpisode(g.eps[0], false); return; }
  $('detail').hidden = true;
  openCollection(g);
}

// ---------- collection modal: every episode for one country or topic ----------
const flag = code => /^[A-Z]{2}$/.test(code) ? String.fromCodePoint(...[...code].map(ch => 0x1F1A5 + ch.charCodeAt(0))) : '';
const coll = $('coll');
let collState = null;
function openCollection(g) {
  collState = { g, year: null, sort: 'new', q: '' };
  const eps = g.eps, years = {};
  for (const e of eps) { const y = (e.date || '').slice(0, 4); if (y) years[y] = (years[y] || 0) + 1; }
  const ys = Object.keys(years).sort(), max = Math.max(1, ...Object.values(years));
  const first = ys[0], last = ys[ys.length - 1];
  const icon = g.topic ? g.icon : flag(g.code) || '📍';
  coll.innerHTML = `<div class="coll-card" role="dialog" aria-modal="true" aria-labelledby="collTitle">
    <header class="coll-head"><div class="coll-flag">${icon}</div><div class="coll-name"><h2 id="collTitle">${esc(g.zh)}</h2><p>${esc(g.en)}</p></div>
      <button class="close" type="button" aria-label="關閉">✕</button></header>
    <div class="coll-stats"><div><b>${eps.length}</b><span>集節目</span></div><div><b>${first && last ? (first === last ? first : first + '–' + last.slice(2)) : '—'}</b><span>報導期間</span></div><div><b>${esc((eps[0].date || '').slice(5).replace('-', '/')) || '—'}</b><span>最新一集</span></div></div>
    <div class="coll-tools">${ys.length > 1 ? `<div class="coll-years" role="group" aria-label="依年份"><button type="button" data-year="" class="on">全部</button>${[...ys].reverse().map(y => `<button type="button" data-year="${y}">${y}<small>${years[y]}</small></button>`).join('')}</div>` : ''}<input type="search" placeholder="在${esc(g.zh)}的故事裡搜尋…" autocomplete="off"></div>
    <div class="coll-body"></div></div>`;
  coll.hidden = false; requestAnimationFrame(() => coll.classList.add('show'));
  coll.querySelector('.close').onclick = closeCollection;
  coll.querySelector('.coll-years')?.addEventListener('click', ev => { const b = ev.target.closest('[data-year]'); if (!b) return; collState.year = b.dataset.year || null; renderCollection(); coll.querySelector('.coll-body').scrollTop = 0; });
  coll.querySelector('.coll-tools input').addEventListener('input', ev => { collState.q = ev.target.value.trim().toLowerCase(); renderCollection(); });
  renderCollection();
  coll.querySelector('.close').focus({ preventScroll: true });
}
function renderCollection() {
  const { g, year, q } = collState;
  const list = g.eps.filter(e => (!year || (e.date || '').startsWith(year)) && (!q || (e.title + (e.keywords || []).join(' ')).toLowerCase().includes(q)));
  coll.querySelectorAll('[data-year]').forEach(b => b.classList.toggle('on', (b.dataset.year || null) === year));
  const row = e => `<li><button type="button" class="ep-row" data-slug="${esc(e.slug)}">${thumb(e, 'art')}<div class="ep-txt"><div class="t">${esc(e.title)}</div><div class="m">${esc(e.date || '')}${e.episode ? ' · EP' + esc(e.episode) : ''}${e.length ? ' · ' + esc(e.length) : ''}</div></div><span class="play" aria-hidden="true">▶</span></button></li>`;
  let html = '', cur = null;
  for (const e of list) {
    const y = (e.date || '').slice(0, 4) || '—';
    if (y !== cur) { if (cur !== null) html += '</ul>'; html += `<h4 class="coll-yh">${y}</h4><ul class="coll-list">`; cur = y; }
    html += row(e);
  }
  if (cur !== null) html += '</ul>';
  coll.querySelector('.coll-body').innerHTML = (q ? `<div class="coll-note">${list.length} 集符合「${esc(q)}」</div>` : '') + (html || '<p class="coll-empty">找不到符合的單集</p>');
}
function closeCollection() {
  if (coll.hidden) return;
  coll.classList.remove('show'); collState = null;
  setTimeout(() => { if (!collState) coll.hidden = true; }, 220);
  lastInteract = performance.now() - IDLE_MS + 2500;
}
coll.addEventListener('click', ev => {
  if (ev.target === coll) return closeCollection();
  const b = ev.target.closest('.ep-row'); if (!b) return;
  const g = collState.g, e = g.eps.find(x => x.slug === b.dataset.slug);
  closeCollection(); openEpisode(e, !g.topic, g);
});
addEventListener('keydown', ev => { if (ev.key === 'Escape') { if (!coll.hidden) closeCollection(); else if (!$('detail').hidden) $('detail').querySelector('.close')?.click(); } });

// ---------- episode detail ----------
function openEpisode(e, doFly = true, from = null) {
  selected = e; const c = country(e.country);
  if (doFly && !OFF_MAP.has(e.country)) flyTo(c.lat, c.lon);
  stopLive();
  const live = STORIES.has(e.slug); // live 3D story wins over the MP4 (MP4s are kept for social posts)
  const media = !live && e.animation
    ? `<video src="./${esc(e.animation)}" poster="${e.cover ? './' + esc(e.cover) : ''}" autoplay muted loop playsinline controls></video>`
    : live ? `<div class="live" style="${e.cover ? `background-image:url('./${esc(e.cover)}')` : ''}"><div class="live-load">載入 3D 動畫…</div><div class="live-bar"><button type="button" class="live-pp" aria-label="暫停">❚❚</button><div class="live-prog"><i></i></div><span class="live-tag">即時 3D</span></div></div>`
    : heroArt(e);
  const audio = e.audio ? `<audio controls preload="none" src="${esc(e.audio)}"></audio>` : '';
  const badges = `<div class="badges">${appleBadge(e.apple || SHOW.apple)}${spotifyBadge(e.spotify || SHOW.spotify)}</div>`;
  const d = $('detail');
  const back = from ? `<button class="back" type="button">← ${esc(from.zh)} 全部 ${from.eps.length} 集</button>` : '';
  d.innerHTML = `<button class="close" aria-label="關閉">✕</button>${back}${media}<div class="body"><div><span class="pill">${esc(c.zh)}</span><span class="meta">${esc(e.date || '')}${e.length ? ' · ' + esc(e.length) : ''}${e.episode ? ' · EP' + esc(e.episode) : ''}</span></div><h3>${esc(e.title)}</h3>${audio}${badges}${e.description ? `<p>${esc(e.description)}</p>` : ''}</div>`;
  d.hidden = false; d.scrollTop = 0;
  if (live) startLive(d.querySelector('.live'), e);
  if (from) d.querySelector('.back').onclick = () => { stopLive(); d.hidden = true; selected = null; renderList(); openCollection(from); };
  d.querySelector('.close').onclick = () => { stopLive(); d.hidden = true; selected = null; lastInteract = performance.now() - IDLE_MS + 1500; renderList(); history.replaceState(null, '', location.pathname + location.search); };
  renderList();
  history.replaceState(null, '', '#' + e.slug);
}

async function startLive(stage, e) {
  try {
    const { mountStory } = await import('./anim/live.js');
    if (!stage.isConnected) return;
    const p = await mountStory(stage, { slug: e.slug, episodes, res: innerWidth > 820 ? 720 : 600 });
    if (!stage.isConnected) return p.dispose();
    liveStory = p; stage.classList.add('ready');
    const btn = stage.querySelector('.live-pp'), bar = stage.querySelector('.live-prog');
    const sync = () => { btn.textContent = p.playing ? '❚❚' : '▶'; btn.setAttribute('aria-label', p.playing ? '暫停' : '播放'); };
    p.onTick(f => { bar.firstChild.style.width = (f * 100).toFixed(2) + '%'; });
    btn.onclick = () => { p.playing ? p.pause() : p.play(); sync(); };
    bar.onclick = ev => { const r = bar.getBoundingClientRect(); p.seek(Math.min(.999, Math.max(0, (ev.clientX - r.left) / r.width))); };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) p.play();
    sync();
  } catch (err) { console.error(err); stage.querySelector('.live-load').textContent = '動畫無法載入'; }
}

// ---------- loop ----------
const clock = new THREE.Clock();
function frame() {
  const t = clock.getElapsedTime(), now = performance.now();
  if (fly) {
    const k = Math.min(1, (now - fly.t0) / fly.dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const len = fly.from.length() + (fly.to.length() - fly.from.length()) * e;
    camera.position.copy(fly.from.clone().normalize().lerp(fly.to.clone().normalize(), e).normalize().multiplyScalar(len));
    if (k === 1) fly = null;
  }
  for (const p of pins) {
    const u = p.userData, active = p === hovered || u.group === listFilter || p === tour.pin;
    const s = 1 + 0.35 * Math.sin(t * 3 + p.id) ** 2;
    u.ring.scale.setScalar(active ? 2.2 : s);
    u.head.scale.setScalar(active ? 1.7 : 1);
    if (u.badge) u.badge.scale.setScalar((active ? 1.3 : 1) * (0.05 + Math.min(0.022, u.group.eps.length * 0.0015)));
  }
  updateTour(now);
  controls.update();
  camera.updateMatrixWorld(); placeTopics();
  for (const it of topics) { const u = it.userData; u.el.classList.toggle('active', it === hovered || u.group === listFilter || it === tour.pin); }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
renderList();
const fromHash = episodes.find(e => '#' + e.slug === decodeURIComponent(location.hash));
if (fromHash) openEpisode(fromHash);
lastInteract = performance.now() - IDLE_MS + 1200; // first pop-up shortly after load
frame();
