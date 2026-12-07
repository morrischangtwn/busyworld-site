// Story scenes for: 美國 | 美國工廠造的車也不能賣？Polestar 極星被「連網汽車禁令」踢出美國
// Facts from the episode description.
import * as THREE from 'three';
import { BRAND } from '../globe.js';
import { P, clamp, lerp, outBack, S, floor, countrySlab, beam, timeline, orbit, mat, block, car } from '../anim/kit.js';

export const meta = { country: 'US', isoNumeric: '840' };

export function scenes(ctx, { topo }) {
  const { camera, project } = ctx;
  const W = (obj, x = 0, y = 0, z = 0) => project(obj.localToWorld(new THREE.Vector3(x, y, z)));

  // 1. Polestar rolls in, then gets stopped
  const g1 = new THREE.Group(); g1.add(floor());
  const ps = car('#D9DEE8'); g1.add(ps);
  const bar = block(.12, .12, 3, BRAND.red, { emissive: BRAND.red, emissiveIntensity: .6 }); bar.position.set(1.6, .9, 0); g1.add(bar);
  const post = block(.2, 1, .2, '#E8EEFF'); post.position.set(1.6, .5, -1.5); g1.add(post);
  const s1 = {
    dur: 5.6, group: g1,
    update(t) {
      orbit(camera, { r: 8, h: 3, angle: lerp(.7, .35, t / 5.6), target: new THREE.Vector3(0, .5, 0) });
      const k = P(t, 0, 2); ps.position.x = lerp(-7, -.2, k); ps.userData.wheels.forEach(w => (w.rotation.y = -ps.position.x * 2));
      bar.scale.z = Math.max(.001, P(t, 1.6, 2.2)); bar.position.z = -1.5 + 1.5 * bar.scale.z;
    },
    overlay(t, o) {
      o.label('開場', '瑞典電動車 Polestar 極星', t);
      o.pill('美國商務部：不授權', S / 2, 220, 'rgba(226,18,38,.92)', '#fff', 36, P(t, 2.2, 2.6));
      o.headline('2027 年款起不能在美賣新車', 880, t, 2.8, 76);
    }
  };

  // 2. Same owner: Volvo passes, Polestar doesn't
  const g2 = new THREE.Group(); g2.add(floor());
  const vo = car('#1D3B6E'), ps2 = car('#D9DEE8'); vo.position.z = -1.3; ps2.position.z = 1.3; g2.add(vo, ps2);
  const gate = block(.12, .12, 1.6, BRAND.red, { emissive: BRAND.red, emissiveIntensity: .6 }); gate.position.set(1.8, .9, 1.3); g2.add(gate);
  const s2 = {
    dur: 5.6, group: g2,
    update(t) {
      orbit(camera, { r: 10, h: 5, angle: lerp(.5, .2, t / 5.6), target: new THREE.Vector3(1, .3, 0) });
      vo.position.x = lerp(-5, 6, P(t, .6, 4)); ps2.position.x = lerp(-5, .3, P(t, .6, 2.4));
      [vo, ps2].forEach(c => c.userData.wheels.forEach(w => (w.rotation.y = -c.position.x * 2)));
    },
    overlay(t, o) {
      o.label('起', '同一個老闆：吉利', t);
      const [ax, ay] = W(vo, 0, 1.4, 0), [bx, by] = W(ps2, 0, 1.4, 0);
      o.pill('Volvo ✓ 拿到授權', ax, ay, 'rgba(99,190,33,.92)', '#0b1430', 30, P(t, 1.4, 1.8) * (1 - P(t, 3.6, 4)));
      o.pill('Polestar ✕', bx, by, 'rgba(226,18,38,.92)', '#fff', 30, P(t, 2.4, 2.8));
      o.headline('為什麼 Volvo 過了？', 900, t, 3.2, 92);
    }
  };

  // 3. Even US-built cars are blocked
  const g3 = new THREE.Group(); g3.add(floor());
  const us = countrySlab(topo, '840', { scale: .13, depth: .25 }); g3.add(us);
  const sc = beam(2.2, BRAND.yellow); sc.position.copy(us.userData.toLocal(-80.9, 33.8)); us.add(sc);
  const s3 = {
    dur: 5.2, group: g3,
    update(t) {
      orbit(camera, { r: 8.5, h: 6, angle: lerp(.3, -.1, t / 5.2), target: sc.position.clone().multiplyScalar(.5) });
      us.scale.set(1, Math.max(.001, outBack(clamp(t / .8))), 1); us.userData.outline.geometry.setDrawRange(0, Math.floor(us.userData.n * P(t, .2, 1.6)));
      sc.scale.set(1, Math.max(.001, P(t, 1.2, 2)), 1); sc.userData.ring.scale.setScalar(1 + ((t * 1.3) % 1) * 1.6); sc.userData.ring.material.opacity = 1 - ((t * 1.3) % 1);
    },
    overlay(t, o) {
      o.label('承', '美國工廠造的也不行', t);
      const [x, y] = W(sc, 0, 2.2, 0); o.pill('南卡羅來納州工廠', x - 130, y, 'rgba(5,11,30,.85)', '#fff', 30, P(t, 1.8, 2.2));
      o.headline('Polestar 3 也被擋', 880, t, 2.4, 96);
    }
  };

  // 4. A car is a computer on wheels
  const g4 = new THREE.Group(); g4.add(floor());
  const c4 = car('#D9DEE8'); g4.add(c4);
  const cloud = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 2), new THREE.MeshBasicMaterial({ color: '#4FC3FF', wireframe: true, toneMapped: false })); cloud.position.set(2.5, 3.2, -1); g4.add(cloud);
  const bits = [...Array(12)].map((_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.08, .08, .08), mat.glow(i % 2 ? BRAND.yellow : '#7FD3FF')); g4.add(m); return { m, k: i / 12 }; });
  const s4 = {
    dur: 5.6, group: g4,
    update(t) {
      orbit(camera, { r: 8, h: 3.5, angle: lerp(-.4, .2, t / 5.6), target: new THREE.Vector3(.8, 1.3, 0) });
      cloud.rotation.y = t * .4; cloud.scale.setScalar(Math.max(.001, outBack(clamp((t - .4) / .6))));
      const a = new THREE.Vector3(0, .9, 0);
      bits.forEach(b => { const u = (t * .45 + b.k) % 1, up = b.k < .5; const p = up ? a.clone().lerp(cloud.position, u) : cloud.position.clone().lerp(a, u); p.y += Math.sin(u * Math.PI) * .5; b.m.position.copy(p); b.m.scale.setScalar(P(t, 1, 1.4) || .0001); });
    },
    overlay(t, o) {
      o.label('轉', '「連網汽車規則」防什麼？', t);
      o.inText('車聯網・資料安全・OTA 軟體更新', S / 2, 210, t, 1.4, { size: 40, weight: 500 });
      o.headline('汽車 = 會跑的電腦', 880, t, 2.4, 96);
      o.inText('買車也變成國安問題', S / 2, 975, t, 3.1, { size: 44, weight: 500 });
    }
  };

  // 5. What about current owners?
  const g5 = new THREE.Group(); g5.add(floor());
  const line = timeline(3, { length: 7.5 }); g5.add(line);
  const EV = [['🛡', '保固'], ['🔧', '維修'], ['📡', '軟體更新']];
  const s5 = {
    dur: 5.2, group: g5,
    update(t) {
      camera.position.set(lerp(-1.2, 1.2, P(t, 0, 5.2)), 3.4, 13.5); camera.lookAt(lerp(-.4, .4, P(t, 0, 5.2)), .7, 0);
      line.userData.tube.scale.y = Math.max(.001, P(t, 0, 1.2));
      line.userData.nodes.forEach((n, i) => { n.g.scale.setScalar(Math.max(.001, outBack(clamp((t - .6 - i * .8) / .5)))); n.halo.rotation.z = t; });
    },
    overlay(t, o) {
      o.label('合', '已經買車的美國車主', t);
      line.userData.nodes.forEach((n, i) => { const st = .8 + i * .8, p = P(t, st, st + .5), [x, y] = W(line, n.x, 1.75, 0), [bx, by] = W(line, n.x, -.1, 0); o.txt(EV[i][0], x, y - 30, { size: 76, alpha: p, glow: false }); o.txt(EV[i][1], bx, by + 70, { size: 42, alpha: p }); });
      o.headline('接下來會怎麼樣？', 930, t, 3.2, 92);
    }
  };
  return [s1, s2, s3, s4, s5];
}
