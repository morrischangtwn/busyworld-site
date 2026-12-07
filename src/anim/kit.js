// Animation kit: engine, 2D text overlay helpers and reusable 3D story blocks.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { feature } from 'topojson-client';
import { BRAND } from '../globe.js';

export const S = 1080;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const outBack = t => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const P = (t, a, b) => ease(clamp((t - a) / (b - a)));
export const L = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, p) => a + (b - a) * p;
export const FZ = '"Noto Sans TC","WenQuanYi Zen Hei",sans-serif';
export const FE = '"Inter","Noto Sans TC","WenQuanYi Zen Hei",sans-serif';

// ---------- engine ----------
export function createEngine(gl, ov, { res = S, live = false } = {}) {
  // res = WebGL resolution (the overlay stays in 1080 coordinates). live = in-page player: no readback buffer.
  const renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: !live, powerPreference: live ? 'low-power' : 'default' });
  renderer.setPixelRatio(1); renderer.setSize(res, res, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(BRAND.space);
  scene.fog = new THREE.Fog(BRAND.space, 30, 60);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 200);
  scene.add(new THREE.AmbientLight(0xffffff, 1.2));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-4, 6, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fd3ff, 1.4); rim.position.set(5, 2, -6); scene.add(rim);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  composer.setSize(res, res);
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(res, res), 0.55, 0.5, 0.82));
  composer.addPass(new OutputPass());
  const X = ov.getContext('2d');
  const v = new THREE.Vector3();
  const project = (p) => { v.copy(p).project(camera); return [(v.x + 1) / 2 * S, (1 - v.y) / 2 * S, v.z < 1]; };
  return { renderer, scene, camera, composer, X, project };
}

// ---------- 2D overlay ----------
export function makeOverlay(X, logo) {
  const o = {
    clear() { X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.clearRect(0, 0, S, S); },
    txt(s, x, y, { size = 60, color = '#F4F6FF', font = FZ, weight = 900, align = 'center', alpha = 1, dy = 0, shadow = null, base = 'middle', glow = true } = {}) {
      if (alpha <= 0) return; X.save(); X.globalAlpha *= alpha; X.font = `${weight} ${size}px ${font}`; X.textAlign = align; X.textBaseline = base;
      if (glow) { X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = size * 0.35; }
      if (shadow) { X.fillStyle = shadow; for (let k = 2; k <= size * 0.07; k += 2) X.fillText(s, x + k, y + dy + k); X.shadowBlur = 0; }
      X.fillStyle = color; X.fillText(s, x, y + dy); X.restore();
    },
    inText(s, x, y, t, a, opt = {}) { const p = P(t, a, a + .55); o.txt(s, x, y, { ...opt, alpha: p * (opt.alpha ?? 1), dy: (1 - p) * 34 }); },
    headline(s, y, t, a, size = 104) { o.inText(s, S / 2, y, t, a, { size, color: BRAND.yellowZh, shadow: BRAND.purple }); },
    pill(s, x, y, bg, fg, size = 34, alpha = 1, align = 'center') {
      if (alpha <= 0) return; X.save(); X.globalAlpha *= alpha; X.font = `900 ${size}px ${FZ}`; const w = X.measureText(s).width + size * 1.4, h = size * 1.75;
      const x0 = align === 'left' ? x : x - w / 2; X.fillStyle = bg; X.beginPath(); X.roundRect(x0, y - h / 2, w, h, h / 2); X.fill();
      X.fillStyle = fg; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(s, x0 + w / 2, y + 2); X.restore();
    },
    label(n, s, t) { // scene chapter label, top-left
      o.vignette(); const p = P(t, 0, .5); if (p <= 0) return;
      X.save(); X.globalAlpha = p; X.fillStyle = BRAND.yellow; X.fillRect(60, 64, 8, 46); X.restore();
      o.txt(n, 84, 88, { size: 28, color: BRAND.yellow, align: 'left', alpha: p, glow: false });
      o.txt(s, 84 + 28 * n.length + 18, 88, { size: 30, align: 'left', alpha: p, weight: 500, glow: false });
    },
    logoBadge(x, y, size, alpha = 1, scale = 1) {
      if (alpha <= 0 || !logo.complete) return; X.save(); X.globalAlpha = alpha; X.translate(x + size / 2, y + size / 2); X.scale(scale, scale);
      X.beginPath(); X.roundRect(-size / 2, -size / 2, size, size, size * .16); X.fillStyle = '#fff'; X.fill();
      const i = size * .06; X.beginPath(); X.roundRect(-size / 2 + i, -size / 2 + i, size - 2 * i, size - 2 * i, size * .12); X.clip();
      X.drawImage(logo, -size / 2 + i, -size / 2 + i, size - 2 * i, size - 2 * i); X.restore();
    },
    brand(alpha) { o.logoBadge(60, 60, 140, alpha); o.txt('世界忙什麼', 226, 110, { size: 62, color: BRAND.yellowZh, shadow: BRAND.purple, align: 'left', alpha }); o.txt('THE WORLD IN 5 MINS', 228, 172, { size: 28, color: BRAND.yellow, font: FE, align: 'left', alpha, glow: false }); },
    fade(a) { if (a <= 0) return; X.save(); X.globalAlpha = clamp(a); X.fillStyle = BRAND.space; X.fillRect(0, 0, S, S); X.restore(); },
    vignette() { const g = X.createRadialGradient(S / 2, S / 2, S * .35, S / 2, S / 2, S * .75); g.addColorStop(0, 'rgba(5,11,30,0)'); g.addColorStop(1, 'rgba(5,11,30,.55)'); X.fillStyle = g; X.fillRect(0, 0, S, S); const b = X.createLinearGradient(0, S * .68, 0, S); b.addColorStop(0, 'rgba(5,11,30,0)'); b.addColorStop(1, 'rgba(5,11,30,.8)'); X.fillStyle = b; X.fillRect(0, S * .68, S, S * .32); }
  };
  return o;
}

// ---------- materials ----------
export const mat = {
  glow: c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }),
  solid: (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .45, metalness: .15, ...o }),
  glass: c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .15, metalness: 0, transmission: 0, transparent: true, opacity: .85, clearcoat: 1 })
};

// Floor grid that fades out, for "studio" scenes.
export function floor(size = 30) {
  const g = new THREE.Group();
  const grid = new THREE.GridHelper(size, size * 2, 0x2a5bb0, 0x16305f); grid.material.transparent = true; grid.material.opacity = .55; g.add(grid);
  const plane = new THREE.Mesh(new THREE.CircleGeometry(size / 2, 64), new THREE.MeshStandardMaterial({ color: 0x07122f, roughness: 1 }));
  plane.rotation.x = -Math.PI / 2; plane.position.y = -0.01; g.add(plane);
  return g;
}

// ---------- country slab: an extruded country shape ----------
export function countrySlab(topo, isoNumeric, { depth = 0.35, color = BRAND.land, edge = BRAND.yellow, scale = 1 } = {}) {
  const f = feature(topo, topo.objects.countries).features.find(x => x.id === isoNumeric);
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  // keep the biggest polygon (mainland)
  const area = r => { let s = 0; for (let i = 0; i < r.length - 1; i++) s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(s / 2); };
  const main = polys.map(p => p[0]).sort((a, b) => area(b) - area(a))[0];
  const lons = main.map(p => p[0]), lats = main.map(p => p[1]);
  const cLon = (Math.min(...lons) + Math.max(...lons)) / 2, cLat = (Math.min(...lats) + Math.max(...lats)) / 2, k = Math.cos(cLat * Math.PI / 180);
  const toXY = ([lo, la]) => [(lo - cLon) * k * scale, (la - cLat) * scale];
  const shape = new THREE.Shape(main.map(p => new THREE.Vector2(...toXY(p))));
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: .05, bevelSize: .04, bevelSegments: 3 });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat.solid(color, { roughness: .35, metalness: .25 }));
  const pts = main.map(p => { const [x, y] = toXY(p); return new THREE.Vector3(x, depth + .06, -y); });
  const outline = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: edge, toneMapped: false }));
  const grp = new THREE.Group(); grp.add(mesh, outline);
  grp.userData = { outline, n: pts.length, toLocal: (lon, lat) => { const [x, y] = toXY([lon, lat]); return new THREE.Vector3(x, depth + .06, -y); } };
  return grp;
}

// Light beam marker (e.g. a capital city).
export function beam(h = 2, color = BRAND.yellow) {
  const g = new THREE.Group();
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, h, 12, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .85, toneMapped: false }));
  cyl.position.y = h / 2;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.09, 24, 24), mat.glow(color)); ball.position.y = h;
  const ring = new THREE.Mesh(new THREE.RingGeometry(.12, .16, 48), new THREE.MeshBasicMaterial({ color: BRAND.purple, side: THREE.DoubleSide, transparent: true, toneMapped: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .01;
  g.add(cyl, ball, ring); g.userData = { cyl, ball, ring, h };
  return g;
}

// ---------- 3D bar chart ----------
export function bars(values, { width = 7, maxH = 4, color0 = BRAND.blue, color1 = BRAND.yellow } = {}) {
  const g = new THREE.Group(), n = values.length, step = width / n, max = Math.max(...values);
  const items = values.map((v, i) => {
    const c = new THREE.Color(color0).lerp(new THREE.Color(color1), i / (n - 1));
    const m = new THREE.Mesh(new THREE.BoxGeometry(step * .62, 1, step * .62), mat.solid(c, { emissive: c, emissiveIntensity: .25 }));
    m.position.x = -width / 2 + step * (i + .5); g.add(m);
    return { m, h: v / max * maxH, x: m.position.x };
  });
  g.userData = { items, setGrow(fn) { items.forEach((it, i) => { const k = Math.max(0.001, fn(i)); it.m.scale.y = it.h * k; it.m.position.y = it.h * k / 2; }); } };
  return g;
}

// ---------- hemicycle (parliament) ----------
export function hemicycle(parties, { rows = 12, r0 = 2.2, r1 = 6, seatR = .13 } = {}) {
  const total = parties.reduce((a, p) => a + p[1], 0);
  const radii = [...Array(rows)].map((_, i) => r0 + (r1 - r0) * i / (rows - 1));
  const sum = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map(r => Math.round(total * r / sum)); counts[rows - 1] += total - counts.reduce((a, b) => a + b, 0);
  const seats = [];
  radii.forEach((r, i) => { for (let k = 0; k < counts[i]; k++) { const a = Math.PI - Math.PI * (k + .5) / counts[i]; seats.push({ x: r * Math.cos(a), z: -r * Math.sin(a), y: i * .12, a, row: i }); } });
  seats.sort((p, q) => q.a - p.a);
  let idx = 0; parties.forEach(([, c, col]) => { for (let k = 0; k < c; k++) seats[idx++].col = new THREE.Color(col); });
  const geo = new THREE.CylinderGeometry(seatR, seatR, .16, 16);
  const im = new THREE.InstancedMesh(geo, mat.solid(0xffffff, { roughness: .4 }), total);
  const dummy = new THREE.Object3D(), grey = new THREE.Color('#2A3A66');
  const g = new THREE.Group(); g.add(im);
  g.userData = {
    seats, update(t, a0 = 0, perSeat = .004, fillAt = 1.4) {
      seats.forEach((s, i) => {
        const p = clamp((t - a0 - i * perSeat) / .45), drop = (1 - outBack(p)) * 3;
        dummy.position.set(s.x, s.y + drop, s.z); dummy.scale.setScalar(p <= 0 ? 0.0001 : 1); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
        const f = clamp((t - fillAt - i * perSeat * .9) / .3); im.setColorAt(i, grey.clone().lerp(s.col, f));
      });
      im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
    }
  };
  return g;
}

// ---------- brick wall ----------
export function brickWall({ cols = 9, rows = 7, bw = .9, bh = .42, bd = .45 } = {}) {
  const bricks = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const off = r % 2 ? bw / 2 : 0, x = -cols * bw / 2 + off + c * bw + bw / 2;
    if (x > cols * bw / 2) continue;
    bricks.push({ x, y: bh / 2 + r * bh, r, c, crack: Math.abs(x - 0.2) < bw * .9 && r >= 2 && r <= 5 });
  }
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(bw * .96, bh * .92, bd), mat.solid('#C9D1EE', { roughness: .8 }), bricks.length);
  const d = new THREE.Object3D(), g = new THREE.Group(); g.add(im);
  const base = new THREE.Color('#B9C3E6'), red = new THREE.Color(BRAND.red);
  g.userData = {
    bricks, update(t, buildA = 0, crackA = 2.4) {
      bricks.forEach((b, i) => {
        const p = clamp((t - buildA - (b.r * 9 + b.c) * .025) / .35);
        let y = b.y + (1 - outBack(p)) * 2.5, z = 0, rx = 0, rz = 0;
        const fall = b.crack ? clamp((t - crackA - (6 - b.r) * .12) / 1.6) : 0;
        if (fall > 0) { z = fall * 2.2; y -= fall * fall * b.y; rx = fall * 1.6 * (b.c % 2 ? 1 : -1); rz = fall * .9; }
        d.position.set(b.x, y, z); d.rotation.set(rx, 0, rz); d.scale.setScalar(p <= 0 ? .0001 : 1); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
        im.setColorAt(i, b.crack ? base.clone().lerp(red, clamp((t - crackA + .6) / .5)) : base);
      });
      im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
    }
  };
  return g;
}

// ---------- timeline path with milestones ----------
export function timeline(n, { length = 10, color = BRAND.blue } = {}) {
  const g = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, length, 16), mat.glow(color)); tube.rotation.z = Math.PI / 2; g.add(tube);
  const nodes = [...Array(n)].map((_, i) => {
    const x = -length / 2 + length * (i + .5) / n;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .12, 48), mat.solid('#16306A', { emissive: '#0b1a40' }));
    const halo = new THREE.Mesh(new THREE.TorusGeometry(.46, .045, 16, 64), mat.glow(BRAND.yellow)); halo.rotation.x = Math.PI / 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1.6, 8), new THREE.MeshBasicMaterial({ color: '#7FD3FF', transparent: true, opacity: .6, toneMapped: false })); post.position.y = .8;
    const n3 = new THREE.Group(); n3.add(disc, halo, post); n3.position.x = x; g.add(n3);
    return { g: n3, halo, x };
  });
  g.userData = { tube, nodes, length };
  return g;
}

// Little houses (instanced) for housing stories.
export function houseField(cols = 12, rows = 8, missing = 0.3, seed = 3) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const body = new THREE.BoxGeometry(.5, .45, .5); body.translate(0, .225, 0);
  const roof = new THREE.ConeGeometry(.42, .32, 4); roof.rotateY(Math.PI / 4); roof.translate(0, .61, 0);
  const items = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) items.push({ x: (c - (cols - 1) / 2) * .8, z: (r - (rows - 1) / 2) * .8, miss: rnd() < missing, d: rnd() });
  const m1 = new THREE.InstancedMesh(body, mat.solid('#E8EEFF'), items.length), m2 = new THREE.InstancedMesh(roof, mat.solid(BRAND.blue), items.length);
  const ghost = new THREE.InstancedMesh(body, new THREE.MeshBasicMaterial({ color: BRAND.red, wireframe: true, toneMapped: false }), items.length);
  const d = new THREE.Object3D(), g = new THREE.Group(); g.add(m1, m2, ghost);
  g.userData = {
    update(t, a = 0, missA = 1.5) {
      items.forEach((it, i) => {
        const p = clamp((t - a - it.d * .9) / .4), gone = it.miss ? clamp((t - missA - it.d * .6) / .4) : 0;
        d.position.set(it.x, 0, it.z); d.scale.set(1, Math.max(.0001, outBack(p) * (1 - gone)), 1); d.updateMatrix(); m1.setMatrixAt(i, d.matrix); m2.setMatrixAt(i, d.matrix);
        d.scale.set(1, it.miss ? Math.max(.0001, gone) : .0001, 1); d.updateMatrix(); ghost.setMatrixAt(i, d.matrix);
      });
      [m1, m2, ghost].forEach(m => (m.instanceMatrix.needsUpdate = true));
    }
  };
  return g;
}

export function orbit(camera, { r = 10, h = 4, angle = 0, target = new THREE.Vector3() }) {
  camera.position.set(target.x + r * Math.sin(angle), target.y + h, target.z + r * Math.cos(angle));
  camera.lookAt(target);
}

// ---------- dots scattered inside a country slab ----------
// Scatter n points inside a country's mainland, as local slab coordinates.
export function scatter(topo, iso, slab, n, seed = 7) {
  const f = feature(topo, topo.objects.countries).features.find(x => x.id === iso);
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const ring = polys.map(p => p[0]).sort((a, b) => b.length - a.length)[0];
  const inside = (x, y) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const lons = ring.map(p => p[0]), lats = ring.map(p => p[1]);
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pts = [];
  while (pts.length < n) { const lo = lerp(Math.min(...lons), Math.max(...lons), rnd()), la = lerp(Math.min(...lats), Math.max(...lats), rnd()); if (inside(lo, la)) pts.push({ v: slab.userData.toLocal(lo, la), d: rnd() }); }
  return pts;
}
export function dotField(pts, r = .05) {
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, .12, 10), new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: false }), pts.length);
  const d = new THREE.Object3D(); im.userData.set = (fn) => { pts.forEach((p, i) => { const { k, color } = fn(p, i); d.position.copy(p.v); d.scale.setScalar(Math.max(.0001, k)); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, color); }); im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; };
  return im;
}

// ---------- props ----------
// Cargo ship (hull + bridge + container rows). userData.containers = container meshes.
export function ship({ length = 5, color = '#2A3A66', boxes = 3 } = {}) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(length, .7, 1.3), mat.solid(color)); hull.position.y = .35; g.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(.65, 1, 4), mat.solid(color)); bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.scale.set(1, 1, .7); bow.position.set(length / 2 + .45, .35, 0); g.add(bow);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(.7, .9, 1.1), mat.solid('#E8EEFF')); bridge.position.set(-length / 2 + .5, 1.15, 0); g.add(bridge);
  const cols = ['#E21226', '#FFDF2B', '#02A7E8', '#FF8A3D', '#63BE21'], containers = [];
  for (let i = 0; i < boxes * 2; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.62, .42, .55), mat.solid(cols[i % 5])); c.position.set(-length / 2 + 1.3 + (i % boxes) * .7, .91, i < boxes ? -.3 : .3); g.add(c); containers.push(c); }
  g.userData = { containers, hull };
  return g;
}
// Simple car. userData.wheels for spinning.
export function car(color = '#E8EEFF') {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, .45, 1.1), mat.solid(color, { metalness: .5, roughness: .25 })); body.position.y = .45; g.add(body);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.3, .4, 1), mat.glass('#9FD8FF')); cab.position.set(-.1, .85, 0); g.add(cab);
  const wheels = [[-.75, .55], [.75, .55], [-.75, -.55], [.75, -.55]].map(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .18, 20), mat.solid('#111827')); w.rotation.x = Math.PI / 2; w.position.set(x, .24, z); g.add(w); return w; });
  const lights = new THREE.Mesh(new THREE.BoxGeometry(.04, .08, .9), mat.glow('#FFFFFF')); lights.position.set(1.21, .52, 0); g.add(lights);
  g.userData = { wheels, body }; return g;
}
// Crowd of little people (instanced). update(fn) with fn(person,i) -> {x,z,k,color}.
export function crowd(n = 300, seed = 9) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const geo = new THREE.CapsuleGeometry(.08, .18, 4, 8); geo.translate(0, .17, 0);
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#fff', roughness: .6 }), n);
  const people = [...Array(n)].map(() => ({ a: rnd(), b: rnd(), c: rnd() }));
  const d = new THREE.Object3D();
  im.userData = { people, update(fn) { people.forEach((p, i) => { const { x, z, k = 1, color } = fn(p, i); d.position.set(x, 0, z); d.scale.setScalar(Math.max(.0001, k)); d.updateMatrix(); im.setMatrixAt(i, d.matrix); if (color) im.setColorAt(i, color); }); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } };
  return im;
}
// Block (used for sofas, crates, towers).
export const block = (w, h, d, color, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat.solid(color, o)); return m; };
// Water plane for ocean scenes.
export function water(size = 30, color = '#0B3A7A') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size, 1, 1), new THREE.MeshStandardMaterial({ color, roughness: .25, metalness: .3, transparent: true, opacity: .92 }));
  m.rotation.x = -Math.PI / 2; return m;
}
