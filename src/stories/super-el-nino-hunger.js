// Story scenes for: 全球 | 史上最強「超級聖嬰」來了！太平洋發燒，為什麼讓 4,900 萬人餓肚子？
// Facts from the episode description. Shapes and crowd sizes are illustrative.
import * as THREE from 'three';
import { BRAND } from '../globe.js';
import { P, clamp, lerp, outBack, S, floor, countrySlab, orbit, mat, block, ship, crowd, water } from '../anim/kit.js';

export const meta = { country: 'WORLD' };

export function scenes(ctx, { topo }) {
  const { camera, project } = ctx;
  const W = (obj, x = 0, y = 0, z = 0) => project(obj.localToWorld(new THREE.Vector3(x, y, z)));

  // 1. The Pacific runs a fever: +3°C
  const g1 = new THREE.Group(); g1.add(water(30, '#0B3A7A'));
  const blobs = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: ['#FFDF2B', '#FF8A3D', '#E21226', '#B00018'][i], transparent: true, opacity: .55, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = .02 + i * .01; m.scale.set(1.9, 1, 1); g1.add(m); return m; });
  const heat = new THREE.PointLight('#FF5533', 0, 14, 1.2); heat.position.set(0, 2, 0); g1.add(heat);
  const s1 = {
    dur: 5.8, group: g1,
    update(t) {
      orbit(camera, { r: 12, h: 8, angle: lerp(-.3, .25, t / 5.8), target: new THREE.Vector3() });
      blobs.forEach((b, i) => { const k = P(t, .4 + i * .5, 2 + i * .5); b.scale.set(Math.max(.001, k * (5 - i) * 1.4), Math.max(.001, k * (5 - i) * .8), 1); });
      heat.intensity = 60 * P(t, 1, 3);
    },
    overlay(t, o) {
      o.label('開場', '太平洋中間', t);
      o.txt(`+${(3 * P(t, .8, 3)).toFixed(1)}°C`, S / 2, 470, { size: 120, font: '"Inter",sans-serif', color: '#FFFFFF', alpha: P(t, .6, 1) });
      o.headline('史上最強「超級聖嬰」', 880, t, 2.8, 88);
    }
  };

  // 2. Fishing boats idle, fewer ships through Panama
  const g2 = new THREE.Group(); g2.add(water(30, '#0B4C9A'));
  const boats = [0, 1, 2, 3, 4].map(i => { const b = ship({ length: 2.4, boxes: 0, color: ['#E21226', '#FFDF2B', '#E8EEFF'][i % 3] }); b.scale.setScalar(.7); b.position.set(-4.5 + i * 1.1, 0, -1.6 + (i % 2) * .5); b.rotation.y = Math.PI / 2; g2.add(b); return b; });
  const queue = [0, 1, 2, 3, 4, 5].map(i => { const b = ship({ length: 4, boxes: 3 }); b.scale.setScalar(.55); b.position.set(1.4 + i * 1.5, 0, 1.3); g2.add(b); return b; });
  const lock = block(.3, 1.2, 3, '#9FB0D8'); lock.position.set(.8, .6, 1.3); g2.add(lock);
  const s2 = {
    dur: 5.8, group: g2,
    update(t) {
      orbit(camera, { r: 12, h: 6, angle: lerp(.25, -.15, t / 5.8), target: new THREE.Vector3(0, 0, 0) });
      boats.forEach((b, i) => { b.position.y = Math.sin(t * 1.5 + i) * .03; b.rotation.z = Math.sin(t + i) * .03; });
      queue.forEach((b, i) => { b.position.x = lerp(9 + i * 1.5, 1.4 + i * 1.5, P(t, .4, 2.4)); b.position.y = Math.sin(t * 1.3 + i) * .03; });
    },
    overlay(t, o) {
      o.label('起', '海水熱了，世界跟著亂', t);
      const [ax, ay] = W(boats[2], 0, 2.4, 0), [bx, by] = W(queue[2], 0, 3, 0);
      o.pill('秘魯漁船整季停擺', ax, ay, 'rgba(5,11,30,.85)', '#fff', 30, P(t, 1.2, 1.6));
      o.pill('巴拿馬運河每天少過好幾艘船', Math.min(bx, 780), by, 'rgba(5,11,30,.85)', '#fff', 30, P(t, 2.4, 2.8));
      o.headline('漁業和航運一起卡住', 900, t, 3.2, 84);
    }
  };

  // 3. 49 million more people facing severe hunger
  const g3 = new THREE.Group(); g3.add(floor());
  const people = crowd(600, 4); g3.add(people); const OK = new THREE.Color('#9FB0D8'), RED = new THREE.Color(BRAND.red);
  const s3 = {
    dur: 5.6, group: g3,
    update(t) {
      orbit(camera, { r: 11, h: 7, angle: lerp(-.2, .2, t / 5.6), target: new THREE.Vector3() });
      people.userData.update((p, i) => ({ x: ((i % 30) - 14.5) * .3, z: (Math.floor(i / 30) - 9.5) * .32, k: outBack(clamp((t - p.a * 1.2) / .4)), color: OK.clone().lerp(RED, p.b < .45 ? clamp((t - 1.8 - p.c * 1.6) / .3) : 0) }));
    },
    overlay(t, o) {
      o.label('承', '聯合國警告', t);
      o.headline(`${Math.round(4900 * P(t, 1.8, 3.6)).toLocaleString()} 萬人`, 870, t, 1.6, 112);
      o.inText('可能多出這麼多人陷入嚴重飢餓', S / 2, 975, t, 2.4, { size: 42, weight: 500 });
    }
  };

  // 4. Crises stacking up
  const g4 = new THREE.Group(); g4.add(floor());
  const LAYERS = [['乾旱', '#FF8A3D'], ['荷莫茲海峽危機', '#E21226'], ['肥料與能源漲價', '#FFDF2B'], ['援助資金縮水', '#7D86A8']];
  const stack = LAYERS.map(([, c], i) => { const b = block(3.6 - i * .4, .8, 2.4 - i * .25, c, { emissive: c, emissiveIntensity: .15 }); b.userData.y0 = .4 + i * .85; g4.add(b); return b; });
  const s4 = {
    dur: 6, group: g4,
    update(t) {
      orbit(camera, { r: 10, h: 3.8, angle: lerp(-.45, .2, t / 6), target: new THREE.Vector3(0, 1.6, 0) });
      stack.forEach((b, i) => { const k = outBack(clamp((t - .4 - i * .7) / .5)); b.position.y = b.userData.y0 + (1 - k) * 4; b.scale.setScalar(k > 0 ? 1 : .0001); });
    },
    overlay(t, o) {
      o.label('轉', '不只是天氣', t);
      stack.forEach((b, i) => { const [x, y] = W(b, 0, 0, 0); o.pill(LAYERS[i][0], x + 300, y, 'rgba(5,11,30,.85)', '#fff', 30, P(t, .7 + i * .7, 1.1 + i * .7)); });
      o.headline('糧食夠吃，卻運不到、買不起', 950, t, 3.6, 70);
    }
  };

  // 5. Taiwan's dinner table
  const g5 = new THREE.Group(); g5.add(floor());
  const tw = countrySlab(topo, '158', { scale: 1.5, depth: .3 }); g5.add(tw);
  const s5 = {
    dur: 5, group: g5,
    update(t) { orbit(camera, { r: 8.5, h: 6, angle: lerp(.3, -.2, t / 5), target: new THREE.Vector3() }); tw.scale.set(1, Math.max(.001, outBack(clamp(t / .8))), 1); tw.userData.outline.geometry.setDrawRange(0, Math.floor(tw.userData.n * P(t, .2, 1.5))); },
    overlay(t, o) {
      o.label('合', '回到台灣', t);
      [['破紀錄颱風季', 1], ['進口飼料', 1.4], ['魚粉', 1.8]].forEach(([s, a], i) => o.pill(s, 260 + i * 280, 210, 'rgba(5,11,30,.85)', '#fff', 32, P(t, a, a + .4)));
      o.headline('跟台灣餐桌的關係', 880, t, 2.4, 92);
    }
  };
  return [s1, s2, s3, s4, s5];
}
