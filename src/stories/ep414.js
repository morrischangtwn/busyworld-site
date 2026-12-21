// Story scenes for: 美國 | 一年近一兆磅的動物大便，國會剛剛讓它更難管
// Facts from the episode script (Food & Water Watch 2024, BAAJA signed 2026-12-03, NOAA 2026 dead zone,
// Taiwan Ministry of Environment manure-reuse targets). Shapes and counts on screen are illustrative.
import * as THREE from 'three';
import { BRAND } from '../globe.js';
import { P, clamp, lerp, outBack, S, floor, countrySlab, beam, orbit, mat, block, crowd, water } from '../anim/kit.js';

export const meta = { country: 'US', isoNumeric: '840' };

const MUD = '#7A4E24', MUD_LIGHT = '#A8743A';

// A simple confinement barn: long body, pitched roof, a row of fans on the gable end.
function barn() {
  const g = new THREE.Group();
  const body = block(4.6, 1, 1.6, '#C9D2E6'); body.position.y = .5; g.add(body);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, 4.7, 3, 1), mat.solid('#3A4660'));
  roof.rotation.z = Math.PI / 2; roof.rotation.x = Math.PI / 6; roof.scale.set(1, 1, .55); roof.position.y = 1.18; g.add(roof);
  const fans = [];
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Mesh(new THREE.CircleGeometry(.15, 24), mat.solid('#8C7A5A')); f.rotation.y = Math.PI / 2;
    f.position.set(2.31, .5, -.6 + i * .4); g.add(f); fans.push(f);
  }
  g.userData = { fans };
  return g;
}

export function scenes(ctx, { topo }) {
  const { camera, project } = ctx;
  const W = (obj, x = 0, y = 0, z = 0) => project(obj.localToWorld(new THREE.Vector3(x, y, z)));

  // 1. Iowa, the most manure of any state: ~941 billion lb a year nationwide
  const g1 = new THREE.Group(); g1.add(floor());
  const us = countrySlab(topo, '840', { scale: .13, depth: .25 }); g1.add(us);
  const ia = beam(2.2, BRAND.yellow); ia.position.copy(us.userData.toLocal(-93.5, 42)); us.add(ia);
  const s1 = {
    dur: 5.6, group: g1,
    update(t) {
      orbit(camera, { r: 8.5, h: 6, angle: lerp(-.3, .15, t / 5.6), target: ia.position.clone().multiplyScalar(.5) });
      us.scale.set(1, Math.max(.001, outBack(clamp(t / .8))), 1); us.userData.outline.geometry.setDrawRange(0, Math.floor(us.userData.n * P(t, .2, 1.6)));
      ia.scale.set(1, Math.max(.001, P(t, 1.2, 2)), 1); ia.userData.ring.scale.setScalar(1 + ((t * 1.3) % 1) * 1.6); ia.userData.ring.material.opacity = 1 - ((t * 1.3) % 1);
    },
    overlay(t, o) {
      o.label('開場', '美國的工廠化農場', t);
      const [x, y] = W(ia, 0, 2.2, 0); o.pill('愛荷華', x + 80, y, 'rgba(5,11,30,.85)', '#fff', 30, P(t, 1.8, 2.2));
      o.headline(`一年 ${Math.round(9410 * P(t, 2.2, 3.8)).toLocaleString()} 億磅大便`, 870, t, 2.2, 86);
      o.inText('大約是全美國人類污水的兩倍', S / 2, 975, t, 3.6, { size: 42, weight: 500 });
    }
  };

  // 2. Barn, open-air lagoon, manure sprayed on the fields
  const g2 = new THREE.Group(); g2.add(floor());
  const b = barn(); b.position.set(-1.6, 0, -1.4); g2.add(b);
  const lagoon = new THREE.Mesh(new THREE.CircleGeometry(1.6, 64), mat.solid(MUD, { roughness: .2, metalness: .2 }));
  lagoon.rotation.x = -Math.PI / 2; lagoon.position.set(2.4, .03, -1); g2.add(lagoon);
  const field = new THREE.Group(); field.position.set(0, 0, 2.2); g2.add(field);
  const rows = [];
  for (let i = 0; i < 9; i++) { const r = block(7, .12, .22, '#5E8F2E'); r.position.set(0, .06, -1 + i * .26); field.add(r); rows.push(r); }
  const spray = crowd(160, 5); spray.material.color.set(MUD_LIGHT); g2.add(spray);
  const pigs = crowd(80, 11); pigs.material.color.set('#F3B6B0'); g2.add(pigs);
  const s2 = {
    dur: 6.2, group: g2,
    update(t) {
      orbit(camera, { r: 14, h: 9, angle: lerp(.4, -.1, t / 6.2), target: new THREE.Vector3(-1.2, .2, .4) });
      b.scale.setScalar(Math.max(.001, outBack(clamp(t / .7))));
      pigs.userData.update((p, i) => ({ x: -5.8 + (i % 10) * .2, z: -.5 + Math.floor(i / 10) * .2, k: P(t, .6 + p.a * .6, 1 + p.a * .6) * 1.1 }));
      const k = P(t, 1.4, 2.6); lagoon.scale.setScalar(Math.max(.001, k));
      const sp = P(t, 3, 4.6);
      spray.userData.update(p => {
        const ph = (p.a + t * .6) % 1;
        return { x: lerp(2.4, -3.4 + p.b * 6.8, ph), z: lerp(-1, 1.2 + p.c * 2.2, ph), k: sp * (1 - ph * .4) * .7 };
      });
      rows.forEach((r, i) => r.material.color.set('#5E8F2E').lerp(new THREE.Color(MUD), P(t, 3.4 + i * .1, 4.6 + i * .1) * .6));
    },
    overlay(t, o) {
      o.label('起', '糞便去了哪裡', t);
      const [lx, ly] = W(lagoon, 0, 0, 0); o.pill('露天糞池', lx, ly - 60, 'rgba(122,78,36,.95)', '#fff', 30, P(t, 2, 2.4));
      const [fx, fy] = W(field, 0, 0, .3); o.pill('灑到玉米、黃豆田', fx, fy + 40, 'rgba(5,11,30,.85)', '#fff', 30, P(t, 3.4, 3.8));
      o.headline('沒有污水廠，直接進田裡', 890, t, 4, 84);
    }
  };

  // 3. Rain washes it down the Mississippi into the Gulf dead zone
  const g3 = new THREE.Group(); g3.add(water(30, '#0B2E66'));
  const us3 = countrySlab(topo, '840', { scale: .13, depth: .25 }); g3.add(us3);
  const river = [[-93.3, 45], [-91.5, 43], [-90.2, 38.6], [-89.2, 36.9], [-90.1, 35.1], [-91.1, 32.3], [-91.2, 30.5], [-90.1, 29.9], [-89.3, 29.2]]
    .map(([lo, la]) => us3.userData.toLocal(lo, la).add(new THREE.Vector3(0, .02, 0)));
  const curve = new THREE.CatmullRomCurve3(river);
  const riverLine = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, .045, 8), mat.glow('#7FD3FF'));
  riverLine.geometry.setDrawRange(0, 0); g3.add(riverLine);
  const flow = crowd(90, 3); flow.material.color.set(MUD_LIGHT); g3.add(flow);
  const gulf = us3.userData.toLocal(-90.6, 27.3); gulf.y = .04;
  const zone = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: BRAND.red, transparent: true, opacity: .6, toneMapped: false }));
  zone.rotation.x = -Math.PI / 2; zone.position.copy(gulf); g3.add(zone);
  const s3 = {
    dur: 6.4, group: g3,
    update(t) {
      orbit(camera, { r: 6.5, h: 5.5, angle: lerp(-.2, .2, t / 6.4), target: gulf.clone().lerp(river[2], .5) });
      riverLine.geometry.setDrawRange(0, Math.floor(riverLine.geometry.index.count * P(t, .3, 2)));
      const on = P(t, 1.6, 2.2), v = new THREE.Vector3();
      flow.userData.update(p => { curve.getPointAt((p.a + t * .18) % 1, v); return { x: v.x + (p.b - .5) * .25, z: v.z + (p.c - .5) * .25, k: on * .9 }; });
      const k = P(t, 2.6, 4.4); zone.scale.set(Math.max(.001, k * 1.1), Math.max(.001, k * .5), 1);
    },
    overlay(t, o) {
      o.label('承', '下雨之後', t);
      const [x, y] = W(zone, 0, 0, 0); o.pill('死亡區', x, y + 70, 'rgba(226,18,38,.92)', '#fff', 30, P(t, 3.4, 3.8));
      o.headline('氮、磷沖進墨西哥灣', 860, t, 2, 88);
      o.inText('四十年平均 5,200 平方英里，魚活不下去', S / 2, 965, t, 3.8, { size: 40, weight: 500 });
    }
  };

  // 4. Fewer than 1/3 hold permits; BAAJA stretches renewal from 5 to 10 years
  const g4 = new THREE.Group(); g4.add(floor());
  const farms = [];
  for (let i = 0; i < 30; i++) { const f = block(.7, .45, .45, '#3A4660'); f.position.set(-3.4 + (i % 10) * .75, .225, -1.6 + Math.floor(i / 10) * .75); g4.add(f); farms.push(f); }
  const permitted = new Set([1, 4, 8, 12, 15, 19, 23, 26, 28]);
  const y5 = block(.9, 1, .9, BRAND.blue, { emissive: BRAND.blue, emissiveIntensity: .2 }), y10 = block(.9, 1, .9, BRAND.yellow, { emissive: BRAND.yellow, emissiveIntensity: .2 });
  y5.position.set(-1, 0, 1.6); y10.position.set(1, 0, 1.6); g4.add(y5, y10);
  const s4 = {
    dur: 6.6, group: g4,
    update(t) {
      orbit(camera, { r: 9.5, h: 6, angle: lerp(-.25, .2, t / 6.6), target: new THREE.Vector3(0, .6, 0) });
      farms.forEach((f, i) => {
        f.scale.setScalar(Math.max(.001, outBack(clamp((t - i * .03) / .5))));
        const lit = permitted.has(i) ? P(t, 1.2, 1.8) : 0;
        f.material.color.set('#3A4660').lerp(new THREE.Color('#02A7E8'), lit);
      });
      const h5 = 1.2 * P(t, 3, 3.8), h10 = 2.4 * P(t, 3.6, 4.6);
      y5.scale.y = Math.max(.001, h5); y5.position.y = h5 / 2; y10.scale.y = Math.max(.001, h10); y10.position.y = h10 / 2;
    },
    overlay(t, o) {
      o.label('轉', '2026 年 12 月 BAAJA 法案', t);
      o.pill('有排放許可的不到三分之一', S / 2, 220, 'rgba(2,167,232,.92)', '#fff', 34, P(t, 1.6, 2));
      const [ax, ay] = W(y5, 0, .5, 0), [bx, by] = W(y10, 0, .5, 0);
      o.txt('5 年', ax, ay - 40, { size: 48, font: FEi(), alpha: P(t, 3.6, 4) });
      o.txt('10 年', bx, by - 40, { size: 48, font: FEi(), color: BRAND.yellow, alpha: P(t, 4.4, 4.8) });
      o.headline('換證期限拉長一倍', 900, t, 4.6, 92);
    }
  };

  // 5. Taiwan: turning manure into fertilizer, with deadlines
  const g5 = new THREE.Group(); g5.add(floor());
  const tw = countrySlab(topo, '158', { scale: 1.5, depth: .3 }); g5.add(tw);
  const s5 = {
    dur: 5.4, group: g5,
    update(t) { orbit(camera, { r: 9.5, h: 6, angle: lerp(.3, -.2, t / 5.4), target: new THREE.Vector3(0, 0, -.6) }); tw.scale.set(1, Math.max(.001, outBack(clamp(t / .8))), 1); tw.userData.outline.geometry.setDrawRange(0, Math.floor(tw.userData.n * P(t, .2, 1.5))); },
    overlay(t, o) {
      o.label('合', '回到台灣', t);
      [['沼液沼渣當肥料', 1], ['大場 2027 年達 10%', 1.4], ['4,219 場已投入', 1.8]].forEach(([s, a], i) => o.pill(s, S / 2, 165 + i * 70, 'rgba(5,11,30,.85)', '#fff', 32, P(t, a, a + .4)));
      o.headline('有人管，糞便才是資源', 880, t, 2.6, 88);
    }
  };
  return [s1, s2, s3, s4, s5];
}

function FEi() { return '"Inter",sans-serif'; }
