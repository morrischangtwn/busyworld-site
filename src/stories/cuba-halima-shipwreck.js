// Story scenes for: 古巴 | 大海送來的聖誕禮物？貨輪沉沒、貨櫃漂上岸，竟成古巴人的意外之財
// Facts from the episode description. Positions and crowd sizes are illustrative.
import * as THREE from 'three';
import { BRAND } from '../globe.js';
import { P, clamp, lerp, outBack, S, floor, countrySlab, timeline, orbit, mat, ship, crowd, water, houseField } from '../anim/kit.js';

export const meta = { country: 'CU', isoNumeric: '192' };

export function scenes(ctx, { topo }) {
  const { camera, project } = ctx;
  const W = (obj, x = 0, y = 0, z = 0) => project(obj.localToWorld(new THREE.Vector3(x, y, z)));

  // 1. The Halima sinks with 208 containers
  const g1 = new THREE.Group(); g1.add(water());
  const sh = ship({ length: 5.5, boxes: 5 }); g1.add(sh);
  const float = sh.userData.containers.map(c => ({ c, p0: c.position.clone(), d: Math.random() }));
  const s1 = {
    dur: 6, group: g1,
    update(t) {
      orbit(camera, { r: 11, h: 4, angle: lerp(-.5, .1, t / 6), target: new THREE.Vector3(0, .2, 0) });
      const sink = P(t, 1.5, 5);
      sh.position.y = -sink * 2.4; sh.rotation.z = sink * .35; sh.rotation.x = Math.sin(t * 1.4) * .04;
      float.forEach((f, i) => { const k = clamp((t - 2 - f.d) / 2); f.c.position.copy(f.p0); if (k > 0) { f.c.position.y += k * (2.4 / Math.cos(.3)) * sink + Math.sin(t * 2 + i) * .05; f.c.position.z += (i % 2 ? 1 : -1) * k * 1.6; f.c.position.x += (f.d - .5) * k * 2; f.c.rotation.y = k * f.d * 2; } });
    },
    overlay(t, o) {
      o.label('開場', '古巴外海・哈立瑪號', t);
      o.headline(`${Math.round(208 * P(t, 2, 4))} 個貨櫃`, 870, t, 1.8, 112);
      o.inText('老貨輪沉沒，貨物一路漂上岸', S / 2, 975, t, 2.6, { size: 42, weight: 500 });
    }
  };

  // 2. Thousands walk to the beach
  const g2 = new THREE.Group(); g2.add(floor());
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), mat.solid('#E9D9A6', { roughness: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.set(0, .01, 0); g2.add(sand);
  const sea = water(16, '#0B4C9A'); sea.scale.set(1, .4, 1); sea.position.set(0, .02, -5); g2.add(sea);
  const boxes = []; const cols = ['#E21226', '#FFDF2B', '#02A7E8', '#FF8A3D'];
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, .7, .7), mat.solid(cols[i % 4])); b.position.set(-5.4 + i * 1.8, .35, -2.2 + (i % 2) * .4); b.rotation.y = (i % 3 - 1) * .4; g2.add(b); boxes.push(b); }
  const people = crowd(260); g2.add(people); const WARM = new THREE.Color('#FFE6C7');
  const s2 = {
    dur: 6, group: g2,
    update(t) {
      orbit(camera, { r: 12, h: 6.5, angle: lerp(.4, -.1, t / 6), target: new THREE.Vector3(0, 0, -1) });
      boxes.forEach((b, i) => { const k = P(t, .2 + i * .15, 1.2 + i * .15); b.position.z = lerp(-5, -2.2 + (i % 2) * .4, k); b.position.y = .35 + Math.sin(t * 2 + i) * .03 * (1 - k); });
      people.userData.update(p => { const k = clamp((t - 1.2 - p.a * 2.5) / 2.2); const tx = -5.4 + Math.floor(p.b * 7) * 1.8 + (p.c - .5) * 1.4; return { x: lerp((p.b - .5) * 15, tx, k), z: lerp(3 + p.c * 2, -1.3 + p.c * .8, k), k: k > 0 ? 1 : 0, color: WARM }; });
    },
    overlay(t, o) {
      o.label('起', '大海送來的禮物', t);
      o.headline('幾千人走十幾公里撿貨', 860, t, 2.2, 84);
      o.inText('「大海送給孩子的聖誕禮物」', S / 2, 975, t, 3.2, { size: 44, weight: 500 });
    }
  };

  // 3. Economic crisis: lights go out
  const g3 = new THREE.Group(); g3.add(floor());
  const town = houseField(11, 7, 0, 4); g3.add(town);
  const glow = new THREE.InstancedMesh(new THREE.BoxGeometry(.2, .14, .02), mat.glow(BRAND.yellow), 77); g3.add(glow);
  const dd = new THREE.Object3D(); const order = [...Array(77)].map((_, i) => ((i * 37) % 77) / 77);
  const s3 = {
    dur: 6.4, group: g3,
    update(t) {
      orbit(camera, { r: 10, h: 5.5, angle: lerp(-.3, .2, t / 6.4), target: new THREE.Vector3(0, 0, .3) });
      town.userData.update(t, 0, 99);
      for (let i = 0; i < 77; i++) { const r = Math.floor(i / 11), c = i % 11; const on = t < 3 + order[i] * 1.6; dd.position.set((c - 5) * .8, .25, (r - 3) * .8 + .26); dd.scale.setScalar(on && t > .6 ? 1 : .0001); dd.updateMatrix(); glow.setMatrixAt(i, dd.matrix); }
      glow.instanceMatrix.needsUpdate = true;
    },
    overlay(t, o) {
      o.label('承', '數十年最嚴重的經濟危機', t);
      [['月薪只有 15 美元', 1.0], ['一年少掉二十幾萬人', 1.6], ['美國能源封鎖', 2.2]].forEach(([s, a], i) => o.pill(s, S / 2, 200 + i * 78, 'rgba(5,11,30,.85)', '#fff', 34, P(t, a, a + .4)));
      o.headline('全國大停電', 900, t, 3.4, 104);
    }
  };

  // 4. A 29-year-old ship that should not have sailed
  const g4 = new THREE.Group(); g4.add(floor());
  const line = timeline(3, { length: 7.5 }); g4.add(line);
  const EV = [['29 歲', '老貨輪', '', '#7FD3FF'], ['82 項', '三年內查出缺失', '', BRAND.yellow], ['3 次', '被扣留', '', BRAND.red]];
  const s4 = {
    dur: 5.8, group: g4,
    update(t) {
      camera.position.set(lerp(-1.2, 1.2, P(t, 0, 5.8)), 3.4, 13.5); camera.lookAt(lerp(-.4, .4, P(t, 0, 5.8)), .7, 0);
      line.userData.tube.scale.y = Math.max(.001, P(t, 0, 1.2));
      line.userData.nodes.forEach((n, i) => { n.g.scale.setScalar(Math.max(.001, outBack(clamp((t - .6 - i * 1.1) / .5)))); n.halo.material.color.set(EV[i][3]); n.halo.rotation.z = t; });
    },
    overlay(t, o) {
      o.label('轉', '這艘船怎麼還能出海？', t);
      line.userData.nodes.forEach((n, i) => { const st = .8 + i * 1.1, p = P(t, st, st + .5), [x, y] = W(line, n.x, 1.75, 0), [bx, by] = W(line, n.x, -.1, 0); o.txt(EV[i][0], x, y - 20, { size: 62, font: '"Inter","Noto Sans TC",sans-serif', color: EV[i][3], alpha: p }); o.txt(EV[i][1], bx, by + 70, { size: 38, alpha: p }); });
      o.headline('為什麼還能在海上跑？', 950, t, 4.2, 76);
    }
  };

  // 5. Taiwan, also an island
  const g5 = new THREE.Group(); g5.add(floor());
  const tw = countrySlab(topo, '158', { scale: 1.5, depth: .3 }); g5.add(tw);
  const s5 = {
    dur: 4.8, group: g5,
    update(t) { orbit(camera, { r: 8.5, h: 6, angle: lerp(.3, -.2, t / 4.8), target: new THREE.Vector3() }); tw.scale.set(1, Math.max(.001, outBack(clamp(t / .8))), 1); tw.userData.outline.geometry.setDrawRange(0, Math.floor(tw.userData.n * P(t, .2, 1.5))); },
    overlay(t, o) { o.label('合', '回到台灣', t); o.headline('同樣是海島', 860, t, 1.2, 96); o.inText('台灣可以看到什麼？', S / 2, 965, t, 1.8, { size: 46, weight: 500 }); }
  };
  return [s1, s2, s3, s4, s5];
}
