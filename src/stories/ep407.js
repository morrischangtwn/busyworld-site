// Story scenes for: 韓國 | 七千八百名警力過萬聖節？梨泰院四週年後，亞洲怎麼和「人潮」共處
// This episode has no description yet, so the scenes only use facts from the title.
import * as THREE from 'three';
import { BRAND } from '../globe.js';
import { P, clamp, lerp, outBack, S, floor, countrySlab, beam, orbit, mat, block, crowd } from '../anim/kit.js';

export const meta = { country: 'KR', isoNumeric: '410' };

export function scenes(ctx, { topo }) {
  const { camera, project } = ctx;
  const W = (obj, x = 0, y = 0, z = 0) => project(obj.localToWorld(new THREE.Vector3(x, y, z)));

  // 1. Seoul, Itaewon, four years on
  const g1 = new THREE.Group(); g1.add(floor());
  const kr = countrySlab(topo, '410', { scale: .9, depth: .3 }); g1.add(kr);
  const se = beam(2.2, BRAND.yellow); se.position.copy(kr.userData.toLocal(126.99, 37.53)); kr.add(se);
  const s1 = {
    dur: 5.4, group: g1,
    update(t) {
      orbit(camera, { r: 8, h: 6, angle: lerp(-.3, .2, t / 5.4), target: new THREE.Vector3(0, 0, -.5) });
      kr.scale.set(1, Math.max(.001, outBack(clamp(t / .8))), 1); kr.userData.outline.geometry.setDrawRange(0, Math.floor(kr.userData.n * P(t, .2, 1.6)));
      se.scale.set(1, Math.max(.001, P(t, 1.2, 2)), 1); se.userData.ring.scale.setScalar(1 + ((t * 1.3) % 1) * 1.6); se.userData.ring.material.opacity = 1 - ((t * 1.3) % 1);
    },
    overlay(t, o) {
      o.label('開場', '首爾・梨泰院', t);
      const [x, y] = W(se, 0, 2.2, 0); o.pill('梨泰院', x + 80, y, 'rgba(5,11,30,.85)', '#fff', 30, P(t, 1.8, 2.2));
      o.headline('事故四週年後的萬聖節', 880, t, 2.4, 84);
    }
  };

  // 2. A narrow alley, a crowd, and 7,800 police
  const g2 = new THREE.Group(); g2.add(floor());
  const wallL = block(14, .5, .3, '#2A3A66'), wallR = block(14, .5, .3, '#2A3A66'); wallL.position.set(0, .25, -1.6); wallR.position.set(0, .25, 1.6); g2.add(wallL, wallR);
  const people = crowd(320, 7); g2.add(people);
  const police = crowd(40, 3); g2.add(police);
  const WARM = new THREE.Color('#FFE6C7'), BLUE = new THREE.Color('#2B8FD6');
  const s2 = {
    dur: 6.2, group: g2,
    update(t) {
      orbit(camera, { r: 9, h: 7, angle: lerp(.5, .1, t / 6.2), target: new THREE.Vector3(0, 0, 0) });
      const spread = P(t, 2.6, 4.2);
      people.userData.update(p => ({ x: ((p.a * 14 + t * (p.b > .5 ? .5 : -.5) * (1 - spread * .6)) % 14 + 14) % 14 - 7, z: (p.c - .5) * 2.6, color: WARM }));
      police.userData.update((p, i) => { const k = outBack(clamp((t - 2.2 - p.a * .8) / .4)); return { x: -6.5 + (i % 20) * .68, z: i < 20 ? -1.25 : 1.25, k, color: BLUE }; });
    },
    overlay(t, o) {
      o.label('起', '今年的萬聖節', t);
      o.headline(`${Math.round(7800 * P(t, 2.2, 3.6)).toLocaleString()} 名警力`, 870, t, 2, 108);
      o.inText('沿街站崗、疏導人潮', S / 2, 975, t, 3.4, { size: 44, weight: 500 });
    }
  };

  // 3. How does Asia live with crowds?
  const g3 = new THREE.Group(); g3.add(floor());
  const ppl = crowd(500, 5); g3.add(ppl); const C = ['#FFE6C7', '#7FD3FF', '#FFDF2B'].map(c => new THREE.Color(c));
  const s3 = {
    dur: 5.2, group: g3,
    update(t) {
      orbit(camera, { r: 11, h: 8, angle: t * .08, target: new THREE.Vector3() });
      ppl.userData.update((p, i) => { const ang = p.a * Math.PI * 2 + t * .15 * (p.b > .5 ? 1 : -1), r = 1 + p.c * 4.5; return { x: Math.cos(ang) * r, z: Math.sin(ang) * r, k: outBack(clamp((t - p.c * .8) / .4)), color: C[i % 3] }; });
    },
    overlay(t, o) {
      o.label('合', '亞洲城市', t);
      o.headline('怎麼和「人潮」共處？', 880, t, 1.4, 92);
    }
  };
  return [s1, s2, s3];
}
