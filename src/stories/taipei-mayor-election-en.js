// Story scenes for: Taiwan | Can a Man Wanted by Beijing Win Taipei? The 2026 Mayor Race Explained
// English episode, English text. Facts from the episode description.
import * as THREE from 'three';
import { BRAND } from '../globe.js';
import { P, clamp, lerp, outBack, S, floor, countrySlab, beam, timeline, orbit, mat, block, FE } from '../anim/kit.js';

export const meta = { country: 'TW', isoNumeric: '158', lang: 'en' };
const KMT = '#1D84CE', DPP = '#2BA84A';

export function scenes(ctx, { topo }) {
  const { camera, project } = ctx;
  const W = (obj, x = 0, y = 0, z = 0) => project(obj.localToWorld(new THREE.Vector3(x, y, z)));
  const E = { font: FE };

  // 1. Taipei: no DPP mayor in 30+ years
  const g1 = new THREE.Group(); g1.add(floor());
  const tw = countrySlab(topo, '158', { scale: 1.5, depth: .3 }); g1.add(tw);
  const tp = beam(2.2, BRAND.yellow); tp.position.copy(tw.userData.toLocal(121.56, 25.04)); tw.add(tp);
  const s1 = {
    dur: 5.4, group: g1,
    update(t) {
      orbit(camera, { r: 8.5, h: 6, angle: lerp(-.3, .2, t / 5.4), target: new THREE.Vector3(0, 0, -.6) });
      tw.scale.set(1, Math.max(.001, outBack(clamp(t / .8))), 1); tw.userData.outline.geometry.setDrawRange(0, Math.floor(tw.userData.n * P(t, .2, 1.5)));
      tp.scale.set(1, Math.max(.001, P(t, 1, 1.8)), 1); tp.userData.ring.scale.setScalar(1 + ((t * 1.3) % 1) * 1.6); tp.userData.ring.material.opacity = 1 - ((t * 1.3) % 1);
    },
    overlay(t, o) {
      o.label('NOV 28', 'Nine-in-one elections', t);
      const [x, y] = W(tp, 0, 2.2, 0); o.pill('Taipei', x + 80, y, 'rgba(5,11,30,.85)', '#fff', 30, P(t, 1.6, 2));
      o.headline('No DPP mayor in 30+ years', 870, t, 2.2, 74);
      o.inText('Can that change this time?', S / 2, 970, t, 2.8, { ...E, size: 44, weight: 700 });
    }
  };

  // 2. The two candidates
  const g2 = new THREE.Group(); g2.add(floor());
  const pA = block(1.6, 3, 1.6, KMT, { emissive: KMT, emissiveIntensity: .25 }), pB = block(1.6, 3, 1.6, DPP, { emissive: DPP, emissiveIntensity: .25 });
  pA.position.x = -1.9; pB.position.x = 1.9; g2.add(pA, pB);
  const s2 = {
    dur: 6, group: g2,
    update(t) {
      orbit(camera, { r: 10, h: 3, angle: lerp(-.2, .2, t / 6), target: new THREE.Vector3(0, 1.4, 0) });
      [[pA, .2], [pB, 1.4]].forEach(([p, a]) => { const k = Math.max(.001, outBack(clamp((t - a) / .6))); p.scale.set(1, k, 1); p.position.y = 1.5 * k; });
    },
    overlay(t, o) {
      o.label('VS', 'Who is running', t);
      const [ax, ay] = W(pA, 0, 1.6, 0), [bx, by] = W(pB, 0, 1.6, 0);
      o.txt('Chiang Wan-an', ax, ay - 70, { ...E, size: 40, alpha: P(t, .6, 1) }); o.txt('Incumbent · KMT', ax, ay - 24, { ...E, size: 26, weight: 700, color: '#9FCFFF', alpha: P(t, .8, 1.2) });
      o.txt('Puma Shen', bx, by - 70, { ...E, size: 40, alpha: P(t, 1.8, 2.2) }); o.txt('Challenger · DPP', bx, by - 24, { ...E, size: 26, weight: 700, color: '#9FF0B4', alpha: P(t, 2, 2.4) });
      o.inText('Ex-Silicon Valley lawyer, Chiang family', S * .27, 880, t, 2.8, { ...E, size: 26, weight: 700 });
      o.inText('Studies Chinese propaganda;', S * .73, 865, t, 3.3, { ...E, size: 26, weight: 700 });
      o.inText('wanted by Chongqing police', S * .73, 905, t, 3.3, { ...E, size: 26, weight: 700, color: '#FF8A8A' });
    }
  };

  // 3. 28 points behind in May → close by November
  const g3 = new THREE.Group(); g3.add(floor());
  const gap = block(1.6, 1, 1.6, BRAND.red, { emissive: BRAND.red, emissiveIntensity: .3 }); g3.add(gap);
  const s3 = {
    dur: 5.8, group: g3,
    update(t) {
      orbit(camera, { r: 9, h: 3.2, angle: lerp(.3, -.2, t / 5.8), target: new THREE.Vector3(0, 1.6, 0) });
      const h = .05 + 3.6 * outBack(clamp((t - .3) / .7)) * (1 - P(t, 2, 4.2) * .97);
      gap.scale.y = h; gap.position.y = h / 2;
    },
    overlay(t, o) {
      o.label('POLLS', 'The gap', t);
      const pts = Math.round(28 * (1 - P(t, 2, 4.2)));
      o.headline(pts > 1 ? `${pts} points behind` : 'Neck and neck', 860, t, .6, 92);
      o.inText(t < 3 ? 'May' : 'November: some polls had Shen ahead', S / 2, 965, t, .8, { ...E, size: 40, weight: 700 });
    }
  };

  // 4. Local issues
  const g4 = new THREE.Group(); g4.add(floor());
  const line = timeline(3, { length: 7.5 }); g4.add(line);
  const EV = [['Rats', '🐀', BRAND.red], ['Street trees', '🌳', '#63BE21'], ['Childcare', '🧸', BRAND.yellow]];
  const s4 = {
    dur: 5.6, group: g4,
    update(t) {
      camera.position.set(lerp(-1.2, 1.2, P(t, 0, 5.6)), 3.4, 13.5); camera.lookAt(lerp(-.4, .4, P(t, 0, 5.6)), .7, 0);
      line.userData.tube.scale.y = Math.max(.001, P(t, 0, 1.2));
      line.userData.nodes.forEach((n, i) => { n.g.scale.setScalar(Math.max(.001, outBack(clamp((t - .6 - i * 1) / .5)))); n.halo.material.color.set(EV[i][2]); n.halo.rotation.z = t; });
    },
    overlay(t, o) {
      o.label('ISSUES', 'What tightened the race', t);
      line.userData.nodes.forEach((n, i) => { const st = .8 + i * 1, p = P(t, st, st + .5), [x, y] = W(line, n.x, 1.75, 0), [bx, by] = W(line, n.x, -.1, 0); o.txt(EV[i][1], x, y - 30, { size: 76, alpha: p, glow: false }); o.txt(EV[i][0], bx, by + 70, { ...E, size: 40, alpha: p }); });
      o.headline('Then came Super Sunday', 950, t, 3.9, 70);
    }
  };

  // 5. A test run for 2028
  const g5 = new THREE.Group(); g5.add(floor());
  const tw5 = countrySlab(topo, '158', { scale: 1.5, depth: .3 }); g5.add(tw5);
  const rings = [0, 1, 2].map(i => { const r = new THREE.Mesh(new THREE.RingGeometry(1, 1.06, 96), new THREE.MeshBasicMaterial({ color: BRAND.red, transparent: true, side: THREE.DoubleSide, toneMapped: false })); r.rotation.x = -Math.PI / 2; r.position.y = .4; g5.add(r); return r; });
  const s5 = {
    dur: 5.2, group: g5,
    update(t) {
      orbit(camera, { r: 9, h: 6.5, angle: lerp(.3, -.2, t / 5.2), target: new THREE.Vector3() });
      tw5.scale.set(1, Math.max(.001, outBack(clamp(t / .8))), 1);
      rings.forEach((r, i) => { const u = ((t * .5 + i / 3) % 1); r.scale.setScalar(.5 + u * 4); r.material.opacity = (1 - u) * P(t, 1.5, 2); });
    },
    overlay(t, o) {
      o.label('2028', 'Why it matters', t);
      o.headline('A test run for 2028', 870, t, 1, 92);
      o.inText('and Beijing is watching', S / 2, 970, t, 1.8, { ...E, size: 44, weight: 700, color: '#FF8A8A' });
    }
  };
  return [s1, s2, s3, s4, s5];
}
