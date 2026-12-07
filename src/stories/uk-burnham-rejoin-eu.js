// Story scenes for: 英國 | 脫歐十年想復合？新首相要跟歐盟「腦力激盪」，前首相梅伊：拜託往前走
// Facts from the episode description. Poll bars are illustrative of "over half, then flips".
import * as THREE from 'three';
import { BRAND } from '../globe.js';
import { P, clamp, lerp, outBack, S, floor, countrySlab, beam, timeline, orbit, mat, block } from '../anim/kit.js';

export const meta = { country: 'GB', isoNumeric: '826' };
const EU = '#2B50C8';

export function scenes(ctx, { topo }) {
  const { camera, project } = ctx;
  const W = (obj, x = 0, y = 0, z = 0) => project(obj.localToWorld(new THREE.Vector3(x, y, z)));

  // 1. 2016 → 2026
  const g1 = new THREE.Group(); g1.add(floor());
  const uk = countrySlab(topo, '826', { scale: .55, depth: .3 }); g1.add(uk);
  const s1 = {
    dur: 5.2, group: g1,
    update(t) {
      orbit(camera, { r: 8, h: 6, angle: lerp(-.3, .2, t / 5.2), target: new THREE.Vector3(0, 0, 0) });
      uk.scale.set(1, Math.max(.001, outBack(clamp(t / .8))), 1); uk.userData.outline.geometry.setDrawRange(0, Math.floor(uk.userData.n * P(t, .2, 1.6)));
      uk.position.x = lerp(0, -1.2, P(t, 1.5, 3)) ;
    },
    overlay(t, o) {
      o.label('開場', '脫歐十年', t);
      o.txt(String(Math.round(lerp(2016, 2026, P(t, 1.5, 3.2)))), S / 2, 220, { size: 110, font: '"Inter",sans-serif', alpha: P(t, .5, .9) });
      o.headline('英國想跟歐盟復合？', 880, t, 3, 92);
    }
  };

  // 2. "King of the North" Andy Burnham: mayor → PM
  const g2 = new THREE.Group(); g2.add(floor());
  const uk2 = countrySlab(topo, '826', { scale: .55, depth: .3 }); g2.add(uk2);
  const man = beam(2.2, BRAND.yellow); man.position.copy(uk2.userData.toLocal(-2.24, 53.48)); uk2.add(man);
  const ldn = beam(2.2, BRAND.red); ldn.position.copy(uk2.userData.toLocal(-.13, 51.5)); uk2.add(ldn);
  const s2 = {
    dur: 5.6, group: g2,
    update(t) {
      orbit(camera, { r: 7, h: 5.5, angle: lerp(.3, -.2, t / 5.6), target: new THREE.Vector3(0, 0, .4) });
      man.scale.set(1, Math.max(.001, P(t, .3, 1)), 1); ldn.scale.set(1, Math.max(.001, P(t, 2.2, 2.9)), 1);
      [man, ldn].forEach(b => { b.userData.ring.scale.setScalar(1 + ((t * 1.3) % 1) * 1.6); b.userData.ring.material.opacity = 1 - ((t * 1.3) % 1); });
    },
    overlay(t, o) {
      o.label('起', '「北方之王」Andy Burnham', t);
      const [ax, ay] = W(man, 0, 2.2, 0), [bx, by] = W(ldn, 0, 2.2, 0);
      o.pill('曼徹斯特市長', ax - 120, ay, 'rgba(5,11,30,.85)', '#fff', 30, P(t, .8, 1.2));
      o.pill('唐寧街首相', bx + 110, by, 'rgba(226,18,38,.92)', '#fff', 30, P(t, 2.8, 3.2));
      o.headline('工黨大亂中接下首相', 900, t, 3.4, 84);
    }
  };

  // 3. Three deals in Brussels
  const g3 = new THREE.Group(); g3.add(floor());
  const line = timeline(3, { length: 7.5, color: '#7FA4FF' }); g3.add(line);
  const EV = [['🥖', '食品'], ['🏭', '碳市場'], ['🎓', '青年交流']];
  const s3 = {
    dur: 5.6, group: g3,
    update(t) {
      camera.position.set(lerp(-1.2, 1.2, P(t, 0, 5.6)), 3.4, 13.5); camera.lookAt(lerp(-.4, .4, P(t, 0, 5.6)), .7, 0);
      line.userData.tube.scale.y = Math.max(.001, P(t, 0, 1.2));
      line.userData.nodes.forEach((n, i) => { n.g.scale.setScalar(Math.max(.001, outBack(clamp((t - .6 - i * .9) / .5)))); n.halo.material.color.set(BRAND.yellow); n.halo.rotation.z = t; });
    },
    overlay(t, o) {
      o.label('承', '布魯塞爾', t);
      line.userData.nodes.forEach((n, i) => { const st = .8 + i * .9, p = P(t, st, st + .5), [x, y] = W(line, n.x, 1.75, 0), [bx, by] = W(line, n.x, -.1, 0); o.txt(EV[i][0], x, y - 30, { size: 76, alpha: p, glow: false }); o.txt(EV[i][1], bx, by + 70, { size: 42, alpha: p }); });
      o.headline('簽下三大協議', 930, t, 3.4, 92);
      o.inText('還要用一年「腦力激盪」，重新加入也不排除', S / 2, 1020, t, 3.9, { size: 34, weight: 500 });
    }
  };

  // 4. Polls: over half want back… until the euro and Schengen come up
  const g4 = new THREE.Group(); g4.add(floor());
  const yes = block(1.6, 1, 1.6, EU, { emissive: EU, emissiveIntensity: .3 }), no = block(1.6, 1, 1.6, '#9FB0D8'); yes.position.x = -1.3; no.position.x = 1.3; g4.add(yes, no);
  const s4 = {
    dur: 6, group: g4,
    update(t) {
      orbit(camera, { r: 9, h: 3.2, angle: lerp(-.25, .2, t / 6), target: new THREE.Vector3(0, 1.4, 0) });
      const flip = P(t, 3, 4.2), grow = outBack(clamp((t - .3) / .7));
      const hy = Math.max(.02, grow * lerp(3.2, 2.1, flip)), hn = Math.max(.02, grow * lerp(2.6, 3.4, flip));
      yes.scale.y = hy; yes.position.y = hy / 2; no.scale.y = hn; no.position.y = hn / 2;
    },
    overlay(t, o) {
      o.label('轉', '民調', t);
      const [ax, ay] = W(yes, 0, .5, 0), [bx, by] = W(no, 0, .5, 0);
      o.txt('想回歐盟', ax, ay - 40, { size: 38, alpha: P(t, .6, 1) }); o.txt('不想', bx, by - 40, { size: 38, alpha: P(t, .6, 1) });
      o.headline(t < 3 ? '想回歐盟的人過半' : '一講到歐元、申根就翻盤', 900, t, t < 3 ? 1 : 3.2, 80);
    }
  };

  // 5. Theresa May: move on
  const g5 = new THREE.Group(); g5.add(floor());
  const uk5 = countrySlab(topo, '826', { scale: .55, depth: .3 }); g5.add(uk5);
  const s5 = {
    dur: 5, group: g5,
    update(t) { orbit(camera, { r: 9, h: 5, angle: lerp(.4, -.1, t / 5), target: new THREE.Vector3() }); uk5.rotation.y = t * .08; },
    overlay(t, o) {
      o.label('合', '前首相梅伊', t);
      o.inText('「震驚」', S / 2, 220, t, .6, { size: 60 });
      o.headline('「脫歐結束了，往前走吧」', 880, t, 1.4, 84);
      o.inText('英國接下來怎麼走？', S / 2, 985, t, 2.4, { size: 44, weight: 500 });
    }
  };
  return [s1, s2, s3, s4, s5];
}
