// Story scenes for: 法國 | 冰箱也會被駭？法國指控伊朗革命衛隊讓 700 家超市冷凍櫃變烤箱
// Facts come from the episode description (episode.md). Dot positions are illustrative.
import * as THREE from 'three';
import { BRAND } from '../globe.js';
import { P, clamp, lerp, outBack, S, floor, countrySlab, timeline, orbit, mat, scatter, dotField } from '../anim/kit.js';

export const meta = { country: 'FR', isoNumeric: '250' };

const BLUE = new THREE.Color('#7FD3FF'), RED = new THREE.Color(BRAND.red), HOT = new THREE.Color('#FF8A3D');

export function scenes(ctx, { topo }) {
  const { camera, project } = ctx;
  const W = (obj, x = 0, y = 0, z = 0) => project(obj.localToWorld(new THREE.Vector3(x, y, z)));

  // 1. One night, ~700 supermarkets
  const g1 = new THREE.Group(); g1.add(floor());
  const fr = countrySlab(topo, '250', { scale: .5, depth: .3 }); g1.add(fr);
  const shops = scatter(topo, '250', fr, 700); const dots1 = dotField(shops, .032); fr.add(dots1);
  const s1 = {
    dur: 5.6, group: g1,
    update(t) {
      orbit(camera, { r: 7.4, h: 6, angle: lerp(-.45, .2, t / 5.6), target: new THREE.Vector3(0, 0, .2) });
      fr.scale.set(1, Math.max(.001, outBack(clamp(t / .9))), 1);
      fr.userData.outline.geometry.setDrawRange(0, Math.floor(fr.userData.n * P(t, .2, 1.6)));
      dots1.userData.set(p => ({ k: outBack(clamp((t - .9 - p.d * 1.2) / .35)), color: BLUE.clone().lerp(RED, clamp((t - 2.6 - p.d * 1.0) / .4)) }));
    },
    overlay(t, o) {
      o.label('開場', '法國・一個晚上', t);
      o.headline(`${Math.round(700 * P(t, 2.6, 3.8))} 家超市`, 860, t, 2.4, 112);
      o.inText('冷凍櫃同時出事', S / 2, 970, t, 3.2, { size: 46, weight: 500 });
    }
  };

  // 2. Freezer turns into an oven: −18°C → 50°C, alarms off
  const g2 = new THREE.Group(); g2.add(floor());
  const fz = new THREE.Group(); g2.add(fz);
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.6, 1.8), mat.solid('#E8EEFF', { roughness: .3 })); body.position.y = .8; fz.add(body);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(3.9, .1, 1.5), new THREE.MeshStandardMaterial({ color: '#7FD3FF', emissive: '#7FD3FF', emissiveIntensity: .6 })); inner.position.y = 1.62; fz.add(inner);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(4.0, .06, 1.6), mat.glass('#BFE8FF')); lid.position.y = 1.7; fz.add(lid);
  const food = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.5, .28, .4), mat.solid(['#FFDF2B', '#E21226', '#02A7E8', '#FFFFFF'][i % 4])); m.position.set(-1.6 + (i % 6) * .64, 1.78, i < 6 ? -.35 : .35); fz.add(m); food.push(m); }
  const thermo = new THREE.Group(); thermo.position.set(3.1, 0, 0); g2.add(thermo);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 3.2, 24, 1, true), mat.glass('#ffffff')); tube.position.y = 1.9; thermo.add(tube);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.34, 32, 32), mat.glow('#7FD3FF')); bulb.position.y = .34; thermo.add(bulb);
  const fluid = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1, 16), mat.glow('#7FD3FF')); thermo.add(fluid);
  const heat = new THREE.PointLight(BRAND.red, 0, 10, 1.4); heat.position.set(0, 2.6, 0); g2.add(heat);
  const s2 = {
    dur: 6, group: g2,
    update(t) {
      orbit(camera, { r: 11.5, h: 3.6, angle: lerp(.35, -.15, t / 6), target: new THREE.Vector3(.6, 1.6, 0) });
      const h = P(t, 1.2, 4.2), c = BLUE.clone().lerp(HOT, clamp(h * 1.4)).lerp(RED, clamp(h * 2 - 1));
      fluid.scale.y = .15 + h * 2.85; fluid.position.y = .5 + fluid.scale.y / 2; fluid.material.color.copy(c); bulb.material.color.copy(c);
      inner.material.color.copy(c); inner.material.emissive.copy(c);
      heat.intensity = 50 * h;
      food.forEach((m, i) => { m.position.y = 1.78 + Math.sin(t * 9 + i) * .02 * h; m.scale.y = 1 - .35 * clamp(h * 1.2 - (i % 3) * .1); });
    },
    overlay(t, o) {
      o.label('起', '冷凍櫃變烤箱', t);
      const h = P(t, 1.2, 4.2), [x, y] = W(thermo, 0, 3.7, 0);
      o.txt(`${Math.round(lerp(-18, 50, h))}°C`, x, y - 20, { size: 84, font: '"Inter",sans-serif', color: h > .5 ? '#FF6B6B' : '#7FD3FF', alpha: P(t, .5, 1) });
      o.pill('🔕 警報全被關掉', S / 2, 220, 'rgba(226,18,38,.92)', '#fff', 36, P(t, 3.6, 4.1));
      o.headline('食物全部報銷', 900, t, 4.2, 96);
    }
  };

  // 3. No break-in needed: exposed controllers online
  const g3 = new THREE.Group(); g3.add(floor());
  const hacker = new THREE.Mesh(new THREE.IcosahedronGeometry(.55, 1), mat.glow(BRAND.red)); hacker.position.set(-4.6, 1.3, 0); g3.add(hacker);
  const net = new THREE.Mesh(new THREE.IcosahedronGeometry(.9, 2), new THREE.MeshBasicMaterial({ color: '#4FC3FF', wireframe: true, toneMapped: false })); net.position.set(-1.6, 1.3, 0); g3.add(net);
  const ctrls = []; const cm = new THREE.InstancedMesh(new THREE.BoxGeometry(.34, .22, .34), new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: false }), 70);
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 10; c++) ctrls.push({ x: 1 + c * .48, z: -1.45 + r * .48, d: rnd(), hit: rnd() < .55 });
  g3.add(cm);
  const pulses = [...Array(14)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 12), mat.glow(BRAND.yellow)); g3.add(m); return { m, k: i / 14, tgt: ctrls[(i * 37) % ctrls.length] }; });
  const lineMat = new THREE.LineBasicMaterial({ color: '#4FC3FF', transparent: true, opacity: .35 });
  g3.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([hacker.position, net.position]), lineMat));
  const dd = new THREE.Object3D(), GREY = new THREE.Color('#2A3A66');
  const s3 = {
    dur: 6, group: g3,
    update(t) {
      orbit(camera, { r: 15, h: 6.5, angle: lerp(-.15, .15, t / 6), target: new THREE.Vector3(-.3, .5, 0) });
      hacker.scale.setScalar(Math.max(.001, outBack(clamp(t / .6)))); hacker.rotation.y = t;
      net.scale.setScalar(Math.max(.001, outBack(clamp((t - .4) / .6)))); net.rotation.y = -t * .5;
      ctrls.forEach((c, i) => { const k = outBack(clamp((t - .8 - c.d * .8) / .4)); dd.position.set(c.x, .11, c.z); dd.scale.setScalar(Math.max(.0001, k)); dd.updateMatrix(); cm.setMatrixAt(i, dd.matrix); cm.setColorAt(i, GREY.clone().lerp(c.hit ? RED : BLUE, c.hit ? clamp((t - 2.6 - c.d * 1.2) / .3) : .6)); });
      cm.instanceMatrix.needsUpdate = true; cm.instanceColor.needsUpdate = true;
      const on = P(t, 1.8, 2.3);
      pulses.forEach(p => { const u = ((t * .55 + p.k) % 1); const a = u < .4 ? hacker.position.clone().lerp(net.position, u / .4) : net.position.clone().lerp(new THREE.Vector3(p.tgt.x, .3, p.tgt.z), (u - .4) / .6); a.y += Math.sin(u * Math.PI) * .6; p.m.position.copy(a); p.m.scale.setScalar(Math.max(.0001, on)); });
    },
    overlay(t, o) {
      o.label('承', '駭客不用進門', t);
      const [hx, hy] = W(hacker, 0, .9, 0), [nx, ny] = W(net, 0, 1.3, 0);
      o.pill('駭客', hx, hy, 'rgba(226,18,38,.92)', '#fff', 30, P(t, .5, .9));
      o.pill('網路', nx, ny, 'rgba(5,11,30,.85)', '#fff', 30, P(t, .9, 1.3));
      o.headline('上萬個冷凍控制器', 870, t, 3.0, 88);
      o.inText('直接暴露在網路上', S / 2, 975, t, 3.5, { size: 46, weight: 500 });
    }
  };

  // 4. Who did it?
  const g4 = new THREE.Group(); g4.add(floor());
  const line = timeline(3, { length: 7.5 }); g4.add(line);
  const EV = [['法國', '指控伊朗革命衛隊', '推動歐盟制裁', '#4FC3FF'], ['親俄駭客', '搶著認領', '真兇是誰？', BRAND.yellow], ['伊朗外長', '回嗆法國', '「連冰箱都管不好」', BRAND.red]];
  const s4 = {
    dur: 6.4, group: g4,
    update(t) {
      camera.position.set(lerp(-1.2, 1.2, P(t, 0, 6.4)), 3.4, 13.5); camera.lookAt(lerp(-.4, .4, P(t, 0, 6.4)), .7, 0);
      line.userData.tube.scale.y = Math.max(.001, P(t, 0, 1.2));
      line.userData.nodes.forEach((n, i) => { n.g.scale.setScalar(Math.max(.001, outBack(clamp((t - .6 - i * 1.3) / .5)))); n.halo.material.color.set(EV[i][3]); n.halo.rotation.z = t; });
    },
    overlay(t, o) {
      o.label('轉', '誰幹的？', t);
      line.userData.nodes.forEach((n, i) => {
        const st = .8 + i * 1.3, p = P(t, st, st + .5), [x, y] = W(line, n.x, 1.75, 0), [bx, by] = W(line, n.x, -.1, 0);
        o.txt(EV[i][0], x, y - 20, { size: 50, color: EV[i][3], alpha: p });
        o.txt(EV[i][1], bx, by + 70, { size: 36, alpha: p }); o.txt(EV[i][2], bx, by + 120, { size: 30, color: '#C9D1EE', weight: 500, alpha: p });
      });
      o.headline('冰箱也成了戰場', 950, t, 4.8, 80);
    }
  };

  // 5. Back to Taiwan
  const g5 = new THREE.Group(); g5.add(floor());
  const tw = countrySlab(topo, '158', { scale: 1.5, depth: .3 }); g5.add(tw);
  const stores = scatter(topo, '158', tw, 260, 5); const dots5 = dotField(stores, .04); tw.add(dots5);
  const s5 = {
    dur: 5.4, group: g5,
    update(t) {
      orbit(camera, { r: 8.5, h: 6.5, angle: lerp(.3, -.2, t / 5.4), target: new THREE.Vector3(0, 0, 0) });
      tw.scale.set(1, Math.max(.001, outBack(clamp(t / .8))), 1);
      tw.userData.outline.geometry.setDrawRange(0, Math.floor(tw.userData.n * P(t, .2, 1.5)));
      const pulse = .5 + .5 * Math.sin(t * 6);
      dots5.userData.set(p => ({ k: outBack(clamp((t - .8 - p.d * 1.2) / .35)), color: BLUE.clone().lerp(new THREE.Color(BRAND.yellow), clamp((t - 3) / .5) * (p.d > .5 ? pulse : 0)) }));
    },
    overlay(t, o) {
      o.label('合', '回到台灣', t);
      o.inText('便利商店密度世界頂尖', S / 2, 210, t, 1.6, { size: 46, weight: 500 });
      o.headline('冷鏈安全準備好了嗎？', 880, t, 2.8, 88);
    }
  };

  return [s1, s2, s3, s4, s5];
}
