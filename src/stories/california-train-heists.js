// Story scenes for: 美國加州 | 現代版火車大劫案！21歲帶頭搶了36列火車、偷走7億台幣Nike
// Facts from the episode description.
import * as THREE from 'three';
import { BRAND } from '../globe.js';
import { P, clamp, lerp, outBack, S, floor, countrySlab, beam, timeline, orbit, mat, block } from '../anim/kit.js';

export const meta = { country: 'US', isoNumeric: '840' };

export function scenes(ctx, { topo }) {
  const { camera, project } = ctx;
  const W = (obj, x = 0, y = 0, z = 0) => project(obj.localToWorld(new THREE.Vector3(x, y, z)));

  // 1. Port of Los Angeles, 36 trains
  const g1 = new THREE.Group(); g1.add(floor());
  const us = countrySlab(topo, '840', { scale: .13, depth: .25 }); g1.add(us);
  const la = beam(2.2, BRAND.red); la.position.copy(us.userData.toLocal(-118.2, 33.75)); us.add(la);
  const s1 = {
    dur: 5.4, group: g1,
    update(t) {
      orbit(camera, { r: 8.5, h: 6, angle: lerp(-.35, .15, t / 5.4), target: la.position.clone().multiplyScalar(.5) });
      us.scale.set(1, Math.max(.001, outBack(clamp(t / .8))), 1); us.userData.outline.geometry.setDrawRange(0, Math.floor(us.userData.n * P(t, .2, 1.6)));
      la.scale.set(1, Math.max(.001, P(t, 1.2, 2)), 1); la.userData.ring.scale.setScalar(1 + ((t * 1.3) % 1) * 1.6); la.userData.ring.material.opacity = 1 - ((t * 1.3) % 1);
    },
    overlay(t, o) {
      o.label('開場', '洛杉磯港出發的貨運火車', t);
      const [x, y] = W(la, 0, 2.2, 0); o.pill('洛杉磯港', x + 90, y, 'rgba(226,18,38,.92)', '#fff', 30, P(t, 1.8, 2.2));
      o.headline(`兩年半搶了 ${Math.round(36 * P(t, 2.2, 3.6))} 列火車`, 880, t, 2.2, 84);
    }
  };

  // 2. Cut one air hose and the whole train stops
  const g2 = new THREE.Group(); g2.add(floor());
  const rail = new THREE.Group(); g2.add(rail);
  for (const z of [-.45, .45]) { const r = block(40, .06, .08, '#9FB0D8', { metalness: .8 }); r.position.set(0, .03, z); rail.add(r); }
  const train = new THREE.Group(); g2.add(train);
  const cars = [...Array(8)].map((_, i) => { const c = block(2.2, 1.1, 1.1, i === 0 ? '#E21226' : ['#2A5BB0', '#FF8A3D', '#63BE21'][i % 3]); c.position.set(-i * 2.4, .7, 0); train.add(c); return c; });
  const hose = block(.24, .06, .06, BRAND.yellow); hose.position.set(-3.6, .5, .55); train.add(hose);
  const spark = new THREE.PointLight(BRAND.yellow, 0, 4); spark.position.set(-3.6, .6, .8); train.add(spark);
  const stopT = 2.6; let x = 0;
  const s2 = {
    dur: 5.8, group: g2,
    update(t) {
      const v = t < stopT ? 4 : Math.max(0, 4 * (1 - (t - stopT) / .9));
      x = t < stopT ? 4 * t : 4 * stopT + 4 * Math.min(.9, t - stopT) * (1 - Math.min(.9, t - stopT) / 1.8);
      train.position.x = x - 6;
      orbit(camera, { r: 9.5, h: 3.5, angle: .55, target: new THREE.Vector3(train.position.x - 3.6, .6, 0) });
      hose.visible = t < stopT - .1; spark.intensity = t > stopT - .2 && t < stopT + .5 ? 6 : 0;
      cars.forEach((c, i) => { c.position.y = .7 + (v > 0 ? Math.sin(t * 20 + i) * .015 : 0); });
    },
    overlay(t, o) {
      o.label('起', '火車怎麼被搶？', t);
      const [hx, hy] = W(train, -3.6, 1.6, .55); o.pill('✂ 剪斷空氣管', hx, hy, 'rgba(226,18,38,.92)', '#fff', 32, P(t, stopT - .4, stopT));
      o.headline('整列火車乖乖停下', 900, t, stopT + .6, 96);
    }
  };

  // 3. US$22.5M of Nike, Crocs and power tools
  const g3 = new THREE.Group(); g3.add(floor());
  const pile = []; const cols = ['#FF8A3D', '#E8EEFF', '#63BE21', '#E21226'];
  for (let i = 0; i < 60; i++) { const b = block(.7, .4, .45, cols[i % 4]); const lvl = Math.floor(i / 12), j = i % 12; b.position.set((j % 4 - 1.5) * .78, .2 + lvl * .42, (Math.floor(j / 4) - 1) * .52); b.userData.y0 = b.position.y; g3.add(b); pile.push(b); }
  const s3 = {
    dur: 5.4, group: g3,
    update(t) {
      orbit(camera, { r: 8, h: 4, angle: lerp(-.4, .3, t / 5.4), target: new THREE.Vector3(0, 1, 0) });
      pile.forEach((b, i) => { const k = outBack(clamp((t - .3 - i * .035) / .4)); b.position.y = b.userData.y0 + (1 - k) * 3; b.scale.setScalar(k > 0 ? 1 : .0001); });
    },
    overlay(t, o) {
      o.label('承', '贓物', t);
      o.inText('Nike 球鞋・Crocs・電動工具', S / 2, 200, t, .6, { size: 44, weight: 500 });
      o.headline(`US$${(2250 * P(t, 1.4, 3)).toFixed(0)} 萬`, 860, t, 1.4, 120);
      o.inText('約 7 億台幣', S / 2, 970, t, 2.8, { size: 48, weight: 700 });
    }
  };

  // 4. How the ring worked
  const g4 = new THREE.Group(); g4.add(floor());
  const line = timeline(3, { length: 7.5 }); g4.add(line);
  const EV = [['21 歲', '帶頭的人', '', BRAND.red], ['IG 群組', '分工合作', '', BRAND.yellow], ['轉售公司', '把贓貨賣掉', '', '#7FD3FF']];
  const s4 = {
    dur: 5.8, group: g4,
    update(t) {
      camera.position.set(lerp(-1.2, 1.2, P(t, 0, 5.8)), 3.4, 13.5); camera.lookAt(lerp(-.4, .4, P(t, 0, 5.8)), .7, 0);
      line.userData.tube.scale.y = Math.max(.001, P(t, 0, 1.2));
      line.userData.nodes.forEach((n, i) => { n.g.scale.setScalar(Math.max(.001, outBack(clamp((t - .6 - i * 1.1) / .5)))); n.halo.material.color.set(EV[i][3]); n.halo.rotation.z = t; });
    },
    overlay(t, o) {
      o.label('轉', '聯邦檢察官起訴', t);
      line.userData.nodes.forEach((n, i) => { const st = .8 + i * 1.1, p = P(t, st, st + .5), [x, y] = W(line, n.x, 1.75, 0), [bx, by] = W(line, n.x, -.1, 0); o.txt(EV[i][0], x, y - 20, { size: 54, font: '"Inter","Noto Sans TC",sans-serif', color: EV[i][3], alpha: p }); o.txt(EV[i][1], bx, by + 70, { size: 38, alpha: p }); });
      o.headline('加州成了鐵路竊案震央', 950, t, 4.2, 72);
    }
  };

  // 5. What it means for Taiwan's exports
  const g5 = new THREE.Group(); g5.add(floor());
  const tw = countrySlab(topo, '158', { scale: 1.5, depth: .3 }); g5.add(tw);
  const s5 = {
    dur: 4.8, group: g5,
    update(t) { orbit(camera, { r: 8.5, h: 6, angle: lerp(.3, -.2, t / 4.8), target: new THREE.Vector3() }); tw.scale.set(1, Math.max(.001, outBack(clamp(t / .8))), 1); tw.userData.outline.geometry.setDrawRange(0, Math.floor(tw.userData.n * P(t, .2, 1.5))); },
    overlay(t, o) { o.label('合', '回到台灣', t); o.headline('台灣出口到美國的貨', 860, t, 1.2, 84); o.inText('跟這些火車有什麼關係？', S / 2, 965, t, 1.8, { size: 46, weight: 500 }); }
  };
  return [s1, s2, s3, s4, s5];
}
