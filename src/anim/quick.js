// Ready-made story scenes, so a new episode's story can be a short list of scene calls.
// Every builder returns { dur, group, update(t), overlay(t, o) } like a hand-written scene.
// Use them for episodes where only the title (and maybe a short description) is known.
import * as THREE from 'three';
import { BRAND } from '../globe.js';
import { P, clamp, lerp, outBack, S, floor, countrySlab, beam, orbit, mat, block, crowd, FE } from './kit.js';

const DARK = 'rgba(5,11,30,.85)';
const project3 = (ctx, obj, x = 0, y = 0, z = 0) => ctx.project(obj.localToWorld(new THREE.Vector3(x, y, z)));
const rise = (obj, t, a = 0, d = .8) => obj.scale.set(1, Math.max(.001, outBack(clamp((t - a) / d))), 1);
const pulse = (b, t) => { b.userData.ring.scale.setScalar(1 + ((t * 1.3) % 1) * 1.6); b.userData.ring.material.opacity = 1 - ((t * 1.3) % 1); };

// Text helpers that switch font for English stories.
const fontOf = en => (en ? FE : undefined);
function pills(o, list, t, { x = S / 2, y = 190, gap = 74, start = 1, step = .4, size = 32, en } = {}) {
  list.forEach((s, i) => o.pill(s, x, y + i * gap, DARK, '#fff', size, P(t, start + i * step, start + i * step + .4)));
}

// A country slab with up to three glowing pins.
// pins: [{ lon, lat, text, color }]
export function mapScene(ctx, topo, { iso, scale = 1, depth = .3, chapter, label, pins = [], headline, sub, dur = 5.6, en = false, r = 8.5, h = 6, size = 88, extra = [] }) {
  const g = new THREE.Group(); g.add(floor());
  const slab = countrySlab(topo, iso, { scale, depth }); g.add(slab);
  const beams = pins.map(p => { const b = beam(2, p.color || BRAND.yellow); b.position.copy(slab.userData.toLocal(p.lon, p.lat)); slab.add(b); return b; });
  return {
    dur, group: g,
    update(t) {
      orbit(ctx.camera, { r, h, angle: lerp(-.3, .2, t / dur), target: new THREE.Vector3() });
      rise(slab, t); slab.userData.outline.geometry.setDrawRange(0, Math.floor(slab.userData.n * P(t, .2, 1.6)));
      beams.forEach((b, i) => { b.scale.set(1, Math.max(.001, P(t, 1.1 + i * .3, 1.9 + i * .3)), 1); pulse(b, t); });
    },
    overlay(t, o) {
      o.label(chapter, label, t);
      beams.forEach((b, i) => { const [x, y] = project3(ctx, b, 0, 2, 0); o.pill(pins[i].text, clamp(x + 80, 160, S - 160), y, pins[i].bg || DARK, '#fff', 30, P(t, 1.7 + i * .3, 2.1 + i * .3)); });
      pills(o, extra, t, { start: 2, en });
      o.headline(headline, 870, t, 2.2, size);
      if (sub) o.inText(sub, S / 2, 970, t, 3, { size: 42, weight: 500, font: fontOf(en) });
    }
  };
}

// A field of little people. A share of them turn to an accent colour, with an optional counter.
// count: { to, fmt(n) } shows a number that counts up.
export function crowdScene(ctx, { chapter, label, n = 400, share = .3, accent = BRAND.red, base = '#9FB0D8', headline, sub, count, dur = 5.6, en = false, size = 92, extra = [], mode = 'grid' }) {
  const g = new THREE.Group(); g.add(floor());
  const people = crowd(n, 4); g.add(people);
  const A = new THREE.Color(base), B = new THREE.Color(accent), cols = Math.ceil(Math.sqrt(n * 1.4));
  return {
    dur, group: g,
    update(t) {
      orbit(ctx.camera, { r: 11, h: 7, angle: lerp(-.2, .2, t / dur), target: new THREE.Vector3() });
      people.userData.update((p, i) => {
        const turn = p.b < share ? clamp((t - 1.8 - p.c * 1.6) / .3) : 0;
        if (mode === 'march') return { x: ((p.a * 12 + t * .6) % 12) - 6, z: (p.c - .5) * 4, k: outBack(clamp((t - p.a * 1) / .4)), color: A.clone().lerp(B, turn) };
        return { x: ((i % cols) - cols / 2) * .3, z: (Math.floor(i / cols) - n / cols / 2) * .32, k: outBack(clamp((t - p.a * 1.2) / .4)), color: A.clone().lerp(B, turn) };
      });
    },
    overlay(t, o) {
      o.label(chapter, label, t);
      pills(o, extra, t, { start: 2.2, en });
      const txt = count ? count.fmt(Math.round(count.to * P(t, 1.6, 3.4))) : headline;
      o.headline(txt, 870, t, 1.6, size);
      if (count && headline) o.inText(headline, S / 2, 975, t, 2.6, { size: 44, weight: 500, font: fontOf(en) });
      else if (sub) o.inText(sub, S / 2, 975, t, 2.6, { size: 42, weight: 500, font: fontOf(en) });
    }
  };
}

// Blocks dropping into a stack, each with a label. layers: [[text, color], ...] bottom first.
export function stackScene(ctx, { chapter, label, layers, headline, dur = 6, en = false, size = 80 }) {
  const g = new THREE.Group(); g.add(floor());
  const stack = layers.map(([, c], i) => { const b = block(3.4 - i * .3, .7, 2.2 - i * .2, c, { emissive: c, emissiveIntensity: .15 }); b.userData.y0 = .35 + i * .75; g.add(b); return b; });
  const top = .35 + layers.length * .75;
  return {
    dur, group: g,
    update(t) {
      orbit(ctx.camera, { r: 10 + layers.length * .4, h: 3.8, angle: lerp(-.45, .2, t / dur), target: new THREE.Vector3(0, top / 2, 0) });
      stack.forEach((b, i) => { const k = outBack(clamp((t - .4 - i * .55) / .5)); b.position.y = b.userData.y0 + (1 - k) * 4; b.scale.setScalar(k > 0 ? 1 : .0001); });
    },
    overlay(t, o) {
      o.label(chapter, label, t);
      stack.forEach((b, i) => { const [x, y] = project3(ctx, b); o.pill(layers[i][0], Math.min(x + 280, S - 200), y, DARK, '#fff', 30, P(t, .7 + i * .55, 1.1 + i * .55)); });
      o.headline(headline, 950, t, .9 + layers.length * .55, size);
    }
  };
}

// Two columns compared side by side. a/b: { text, value, color }.
export function versusScene(ctx, { chapter, label, a, b, headline, sub, dur = 5.6, en = false, size = 88 }) {
  const g = new THREE.Group(); g.add(floor());
  const max = Math.max(a.value, b.value), H = 3.2;
  const cols = [a, b].map((v, i) => { const m = block(1.3, 1, 1.3, v.color, { emissive: v.color, emissiveIntensity: .2 }); m.position.x = i ? 1.3 : -1.3; g.add(m); return m; });
  return {
    dur, group: g,
    update(t) {
      orbit(ctx.camera, { r: 9, h: 4.2, angle: lerp(-.3, .25, t / dur), target: new THREE.Vector3(0, 1.3, 0) });
      [a, b].forEach((v, i) => { const h = Math.max(.001, H * v.value / max * P(t, .5 + i * .6, 1.6 + i * .6)); cols[i].scale.y = h; cols[i].position.y = h / 2; });
    },
    overlay(t, o) {
      o.label(chapter, label, t);
      [a, b].forEach((v, i) => { const [x, y] = project3(ctx, cols[i], 0, .5, 0); o.txt(v.text, x, y - 50, { size: 44, color: i ? BRAND.yellow : '#fff', alpha: P(t, 1.2 + i * .6, 1.6 + i * .6), font: fontOf(en) }); });
      o.headline(headline, 880, t, 2.4, size);
      if (sub) o.inText(sub, S / 2, 975, t, 3.2, { size: 42, weight: 500, font: fontOf(en) });
    }
  };
}

// A free-form scene: build(g) adds props and returns an update(t) function.
// pins: [{ obj, text, at, dy }] label props on screen.
export function propScene(ctx, { chapter, label, build, headline, sub, dur = 5.6, en = false, size = 88, r = 9, h = 5.5, target = new THREE.Vector3(0, .6, 0), spin = .45, extra = [] }) {
  const g = new THREE.Group(); g.add(floor());
  const pinsOut = [];
  const update = build(g, pinsOut) || (() => {});
  return {
    dur, group: g,
    update(t) { orbit(ctx.camera, { r, h, angle: lerp(-spin / 2, spin / 2, t / dur), target }); update(t); },
    overlay(t, o) {
      o.label(chapter, label, t);
      pinsOut.forEach(p => { const [x, y] = project3(ctx, p.obj, 0, p.dy ?? 1, 0); o.pill(p.text, clamp(x, 170, S - 170), y, p.bg || DARK, '#fff', 30, P(t, p.at ?? 1.5, (p.at ?? 1.5) + .4)); });
      pills(o, extra, t, { start: 2, en });
      o.headline(headline, 880, t, 2.4, size);
      if (sub) o.inText(sub, S / 2, 975, t, 3.2, { size: 42, weight: 500, font: fontOf(en) });
    }
  };
}

// Small reusable props for propScene.
export const props = {
  phone(color = '#1B2440') { const g = new THREE.Group(); const body = block(1.1, 2, .12, color); body.position.y = 1.1; const screen = new THREE.Mesh(new THREE.PlaneGeometry(.95, 1.75), mat.glow('#3FA9F5')); screen.position.set(0, 1.1, .07); g.add(body, screen); g.userData.screen = screen; return g; },
  laptop(color = '#C9D2E6') { const g = new THREE.Group(); const base = block(1.2, .06, .8, color); base.position.y = .03; const lid = block(1.2, .8, .05, color); lid.position.set(0, .43, -.4); lid.rotation.x = -.2; const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.08, .68), mat.glow('#3FA9F5')); scr.position.set(0, .44, -.37); scr.rotation.x = -.2; g.add(base, lid, scr); g.userData.screen = scr; return g; },
  house(color = '#E8EEFF', roof = '#E21226') { const g = new THREE.Group(); const b = block(1.4, 1, 1.2, color); b.position.y = .5; const r = new THREE.Mesh(new THREE.ConeGeometry(1.1, .7, 4), mat.solid(roof)); r.rotation.y = Math.PI / 4; r.position.y = 1.35; g.add(b, r); return g; },
  ball(color = '#FFFFFF', r = .4) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat.solid(color, { flatShading: true })); return m; },
  plane(color = '#E8EEFF', tail = '#FFDF2B') { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CapsuleGeometry(.22, 2, 6, 12), mat.solid(color)); body.rotation.z = Math.PI / 2; const wing = block(.5, .05, 2.4, color); const t = block(.35, .5, .05, tail); t.position.set(-1, .3, 0); g.add(body, wing, t); g.position.y = .6; return g; },
  coin(color = '#FFDF2B') { const m = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .08, 32), mat.solid(color, { metalness: .8, roughness: .2 })); return m; },
  sign(text, color = BRAND.red) { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, 512, 256); x.fillStyle = '#fff'; x.font = '900 120px "Noto Sans TC","Inter",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 136); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide })); return m; }
};
export { P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE };
