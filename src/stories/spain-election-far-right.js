// Story scenes for: 西班牙 | 房租翻倍逼出大選！極右派 Vox 半世紀來首度敲門進政府
import * as THREE from 'three';
import { BRAND } from '../globe.js';
import { P, L, clamp, lerp, outBack, S, floor, countrySlab, beam, bars, houseField, timeline, hemicycle, brickWall, orbit } from '../anim/kit.js';

export const meta = { country: 'ES', isoNumeric: '724' };

export function scenes(ctx, { topo }) {
  const { camera, project } = ctx;
  const W = (obj, x = 0, y = 0, z = 0) => project(obj.localToWorld(new THREE.Vector3(x, y, z)));

  // 1. Hook: Spain votes
  const g1 = new THREE.Group(); g1.add(floor());
  const spain = countrySlab(topo, '724', { scale: .48, depth: .32 }); g1.add(spain);
  const madrid = beam(2.2); madrid.position.copy(spain.userData.toLocal(-3.7, 40.4)); spain.add(madrid);
  const s1 = {
    dur: 5.5, group: g1,
    update(t) {
      orbit(camera, { r: 7.2, h: 5.2, angle: lerp(-.55, .25, t / 5.5), target: new THREE.Vector3(0, .2, .3) });
      const p = clamp(t / .9); spain.scale.set(1, Math.max(.001, outBack(p)), 1); spain.position.y = 0;
      spain.userData.outline.geometry.setDrawRange(0, Math.floor(spain.userData.n * P(t, .3, 2.0)));
      madrid.scale.set(1, Math.max(.001, P(t, 1.4, 2.2)), 1);
      madrid.userData.ring.scale.setScalar(1 + ((t * 1.3) % 1) * 1.5); madrid.userData.ring.material.opacity = 1 - ((t * 1.3) % 1);
    },
    overlay(t, o) {
      o.label('開場', '11/29 西班牙投票', t);
      const [x, y] = W(madrid, 0, 2.2, 0); o.pill('馬德里', x + 90, y, 'rgba(5,11,30,.85)', '#fff', 26, P(t, 2.0, 2.4));
      o.headline('提前大選', 850, t, 2.4, 112);
      o.inText('執政 8 年的社會黨總理桑切斯下台', S / 2, 965, t, 2.9, { size: 42, weight: 500 });
    }
  };

  // 2. Rent nearly doubled in ten years (Idealista via Al Jazeera). Yearly shape is illustrative.
  const RENT = [100, 104, 110, 117, 121, 118, 126, 140, 158, 176, 195];
  const g2 = new THREE.Group(); g2.add(floor());
  const chart = bars(RENT, { width: 8, maxH: 4.2 }); g2.add(chart);
  const s2 = {
    dur: 5.2, group: g2,
    update(t) {
      orbit(camera, { r: 14, h: 3.8, angle: lerp(.4, -.12, t / 5.2), target: new THREE.Vector3(0, 2.2, 0) });
      chart.userData.setGrow(i => outBack(clamp((t - .3 - i * .17) / .5)));
    },
    overlay(t, o) {
      o.label('起', '為什麼提前選？房子', t);
      const it = chart.userData.items, a = W(chart, it[0].x, -.35, 0), b = W(chart, it[10].x, -.35, 0);
      o.txt('2016', a[0], a[1] + 20, { size: 30, font: '"Inter",sans-serif', color: '#9FB0D8', alpha: P(t, .4, .8) });
      o.txt('2026', b[0], b[1] + 20, { size: 30, font: '"Inter",sans-serif', color: '#9FB0D8', alpha: P(t, 2.0, 2.4) });
      const top = W(chart, it[10].x, it[10].h + .3, 0); o.txt('×2', top[0], top[1] - 30, { size: 96, color: BRAND.yellowZh, shadow: BRAND.purple, font: '"Inter",sans-serif', alpha: P(t, 2.3, 2.8) });
      o.headline('平均房租 10 年 ≈ 翻倍', 900, t, 2.6, 80);
    }
  };

  // 3. 750,000 homes missing
  const g3 = new THREE.Group(); g3.add(floor());
  const homes = houseField(13, 9, .3); g3.add(homes);
  const s3 = {
    dur: 4.6, group: g3,
    update(t) { orbit(camera, { r: 9, h: lerp(6.5, 5, t / 4.6), angle: lerp(-.35, .2, t / 4.6), target: new THREE.Vector3(0, 0, .5) }); homes.userData.update(t, 0, 1.6); },
    overlay(t, o) {
      o.label('起', '房子不夠住', t);
      o.headline(`缺 ${Math.round(75 * P(t, 1.7, 3.0))} 萬戶住宅`, 880, t, 1.6, 96);
      o.inText('9 月馬德里 87 歲老太太被驅離，10 月七萬人上街', S / 2, 985, t, 2.4, { size: 36, weight: 500 });
    }
  };

  // 4. Timeline to election day
  const g4 = new THREE.Group(); g4.add(floor());
  const line = timeline(3, { length: 7.5 }); g4.add(line);
  const EV = [['10/2', '住宅法令', '國會否決', BRAND.red], ['10/5', '桑切斯', '解散國會', BRAND.yellow], ['11/29', '提前大選', '投票率 ≈ 79.5%', '#4FC3FF']];
  const s4 = {
    dur: 5.6, group: g4,
    update(t) {
      camera.position.set(lerp(-1.2, 1.2, P(t, 0, 5.6)), 3.4, 13.5); camera.lookAt(lerp(-.4, .4, P(t, 0, 5.6)), .7, 0);
      line.userData.tube.scale.y = Math.max(.001, P(t, 0, 1.2));
      line.userData.nodes.forEach((n, i) => { const p = outBack(clamp((t - .6 - i * 1.15) / .5)); n.g.scale.setScalar(Math.max(.001, p)); n.halo.material.color.set(EV[i][3]); n.halo.rotation.z = t; });
    },
    overlay(t, o) {
      o.label('承', '三步走到投票日', t);
      line.userData.nodes.forEach((n, i) => {
        const st = .8 + i * 1.15, p = P(t, st, st + .5), [x, y] = W(line, n.x, 1.75, 0), [bx, by] = W(line, n.x, -.1, 0);
        o.txt(EV[i][0], x, y - 20, { size: 58, font: '"Inter",sans-serif', color: EV[i][3], alpha: p });
        o.txt(EV[i][1], bx, by + 70, { size: 42, alpha: p }); o.txt(EV[i][2], bx, by + 122, { size: 32, color: '#C9D1EE', weight: 500, alpha: p });
      });
      o.headline('民怨：房租・移民・貪腐案', 960, t, 4.2, 58);
    }
  };

  // 5. Result: 350 seats
  const PARTIES = [['Frente Amplio', 10, '#E0457B'], ['PSOE', 116, '#E30613'], ['其他', 38, '#7D86A8'], ['PP', 132, '#1D84CE'], ['UPN', 2, '#5BA4D9'], ['Vox', 52, '#63BE21']];
  const g5 = new THREE.Group(); g5.add(floor());
  const hemi = hemicycle(PARTIES); g5.add(hemi);
  const seat176 = hemi.userData.seats[350 - 176];
  const majority = new THREE.Mesh(new THREE.BoxGeometry(.04, .04, 4.6), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }));
  majority.position.set(Math.cos(seat176.a) * 4.1, 1.7, -Math.sin(seat176.a) * 4.1); majority.rotation.y = Math.PI / 2 - seat176.a; g5.add(majority);
  const centroid = (from, to) => { const s = hemi.userData.seats.slice(from, to); return new THREE.Vector3(s.reduce((a, b) => a + b.x, 0) / s.length, 1.5, s.reduce((a, b) => a + b.z, 0) / s.length); };
  const cPSOE = centroid(10, 126), cPP = centroid(164, 296), cVox = centroid(298, 350);
  const s5 = {
    dur: 8, group: g5,
    update(t) {
      orbit(camera, { r: lerp(19, 16.5, P(t, 0, 8)), h: lerp(3.5, 11, P(t, 0, 4.5)), angle: lerp(-.35, .15, t / 8), target: new THREE.Vector3(0, 0, -2.6) });
      hemi.userData.update(t, .1, .0035, 1.5);
      majority.scale.set(1, 1, Math.max(.001, P(t, 3.8, 4.4))); majority.position.y = .9;
    },
    overlay(t, o) {
      o.label('轉', '開票結果（99.67%）', t);
      const lab = (txt, v, col, a) => { const [x, y] = project(v); o.txt(txt, x, y, { size: 48, color: col, font: '"Inter","Noto Sans TC",sans-serif', alpha: P(t, a, a + .4) }); };
      lab(`PSOE ${Math.round(116 * P(t, 2.0, 3.0))}`, cPSOE, '#FF6B6B', 2.0);
      lab(`PP ${Math.round(132 * P(t, 2.4, 3.4))}`, cPP, '#6CB8FF', 2.4);
      lab(`Vox 33→${33 + Math.round(19 * P(t, 2.8, 3.8))}`, cVox, '#8CF04A', 2.8);
      o.txt('過半 176', S / 2, 210, { size: 34, alpha: P(t, 4.0, 4.4) * (1 - P(t, 5.6, 6)), weight: 700 });
      const bp = P(t, 4.8, 5.4);
      if (bp > 0) { const X = o; X.pill(`右派 ${Math.round(186 * P(t, 4.8, 5.8))} 席 > 176`, S / 2, 900, 'rgba(99,190,33,.92)', '#0b1430', 56, bp); }
      o.inText('極右派半世紀來首度敲門', S / 2, 1000, t, 5.9, { size: 48 });
    }
  };

  // 6. Europe's firewall cracking
  const g6 = new THREE.Group(); g6.add(floor());
  const wall = brickWall(); g6.add(wall);
  const glow = new THREE.PointLight(BRAND.red, 0, 12, 1.5); glow.position.set(.2, 1.5, -1.2); g6.add(glow);
  const s6 = {
    dur: 6, group: g6,
    update(t) { orbit(camera, { r: 12.5, h: 2.4, angle: lerp(.3, -.18, t / 6), target: new THREE.Vector3(0, 1.3, 0) }); wall.userData.update(t, 0, 2.4); glow.intensity = 60 * P(t, 2.2, 3.4); },
    overlay(t, o) {
      o.label('合', '歐洲的「防火牆」', t);
      [['芬蘭', 200], ['瑞典', 400], ['荷蘭', 600], ['德國 AfD 44%', 850]].forEach(([n, x], i) => o.pill(n, x, 190, 'rgba(154,58,247,.92)', '#fff', 32, P(t, 3.0 + i * .25, 3.4 + i * .25)));
      o.headline('西班牙會是下一個？', 880, t, 4.0, 88);
      o.inText('歐元區第 4 大經濟體', S / 2, 985, t, 4.5, { size: 42, weight: 500 });
    }
  };

  return [s1, s2, s3, s4, s5, s6];
}
