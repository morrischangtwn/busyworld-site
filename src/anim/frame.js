// Shared intro + outro for every episode: the 3D globe with all episode pins.
import * as THREE from 'three';
import { feature } from 'topojson-client';
import { createGlobe, makePin, cameraFor, stars, BRAND } from '../globe.js';
import { country } from '../geo.js';
import { P, L, clamp, lerp, outBack, S } from './kit.js';

function paintOnly(topo, id, color, width = 4096) {
  const h = width / 2, cv = document.createElement('canvas'); cv.width = width; cv.height = h; const x = cv.getContext('2d');
  const f = feature(topo, topo.objects.countries).features.find(f => f.id === id); if (!f) return null;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  x.beginPath(); for (const poly of polys) for (const ring of poly) ring.forEach(([lo, la], i) => { const px = (lo + 180) / 360 * width, py = (90 - la) / 180 * h; i ? x.lineTo(px, py) : x.moveTo(px, py); });
  x.fillStyle = color; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildFrame(ctx, { topo, episodes, ep }) {
  const here = country(ep.country);
  const grp = new THREE.Group();
  const globe = createGlobe(topo, { width: 8192 });
  grp.add(globe.group, stars());
  // highlight layer for this episode's country
  const hiTex = ep.isoNumeric ? paintOnly(topo, ep.isoNumeric, BRAND.yellow) : null;
  const hi = new THREE.Mesh(new THREE.SphereGeometry(1.0015, 128, 128), new THREE.MeshBasicMaterial({ map: hiTex, transparent: true, opacity: 0, toneMapped: false }));
  if (hiTex) grp.add(hi);
  // one pin per country with previous episodes
  const counts = new Map();
  for (const e of episodes) if (e.slug !== ep.slug) counts.set(e.country, (counts.get(e.country) || 0) + 1);
  const pins = [...counts].map(([code, n], i) => { const c = country(code), p = makePin(c.lat, c.lon, n); p.userData.i = i; globe.group.add(p); return p; });
  const mine = makePin(here.lat, here.lon, 3, BRAND.red); globe.group.add(mine);
  const total = episodes.length, en = ep.lang === 'en';
  const setPins = (fn) => pins.forEach((p, i) => { const k = Math.max(.0001, fn(i)); p.scale.setScalar(k * 1.8); });
  const cam = (lat, lon, d) => { ctx.camera.position.copy(cameraFor(lat, lon, d)); ctx.camera.up.set(0, 1, 0); ctx.camera.lookAt(0, 0, 0); };

  const intro = {
    dur: 6, group: grp,
    update(t) {
      const fly = P(t, 3.4, 5.9);
      const lon = lerp(lerp(95, 45, L(t, 0, 3.4)), here.lon, fly), lat = lerp(22, here.lat, fly), d = lerp(3.5, 1.55, fly);
      cam(lat, lon, d);
      setPins(i => outBack(clamp((t - .5 - i * .07) / .45)) * (1 - P(t, 3.6, 4.4)));
      mine.scale.setScalar(.0001); hi.material.opacity = P(t, 4.2, 5.2);
      ctx.scene.fog.near = 30;
    },
    overlay(t, o) {
      o.vignette();
      const a = P(t, .2, .9) * (1 - P(t, 3.4, 4.0)); o.brand(a);
      o.txt(en ? `${total} stories around the world` : `${total} 集故事，走遍世界`, S / 2, 900, { size: 60, alpha: P(t, 1.3, 1.9) * (1 - P(t, 3.2, 3.7)) });
      o.headline(en ? `This episode → ${here.en}` : `本集 → ${here.zh}`, 930, t, 4.4, en ? 72 : 84);
    }
  };
  const outro = {
    dur: 5.5, group: grp,
    update(t) {
      const back = P(t, .3, 2.6);
      cam(lerp(here.lat, 24, back), lerp(here.lon, here.lon + 55, back), lerp(1.55, 3.6, back));
      hi.material.opacity = 1 - P(t, 1.6, 2.6) * .6;
      mine.scale.setScalar(Math.max(.0001, outBack(clamp((t - .2) / .5)) * 1.3));
      setPins(i => outBack(clamp((t - 1.2 - i * .03) / .4)));
    },
    overlay(t, o, { project }) {
      o.vignette();
      const [x, y, vis] = project(mine.localToWorld(new THREE.Vector3(0, mine.userData.h * 1.3 + .02, 0)));
      if (vis) o.pill(`+1 ${en ? here.en : here.zh}`, x, y - 40, BRAND.red, '#fff', 30, P(t, .5, .9) * (1 - P(t, 2.2, 2.6)));
      o.brand(P(t, 1.8, 2.4));
      o.headline(en ? 'Hear the full story' : '完整故事，聽這一集', 860, t, 2.4, 70);
      o.pill('Apple Podcasts ・ Spotify ・ @busyworldpod', S / 2, 965, 'rgba(5,11,30,.85)', '#fff', 30, P(t, 2.9, 3.4));
    }
  };
  return { intro, outro };
}
