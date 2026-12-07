// Story scenes for: 中國佛山 | 一萬美金的沙發兩百塊買？直擊全球「山寨家具之都」
// Facts from the episode description (based on WIRED's reporting).
import * as THREE from 'three';
import { BRAND } from '../globe.js';
import { P, clamp, lerp, outBack, S, floor, countrySlab, beam, orbit, mat, block, brickWall } from '../anim/kit.js';

export const meta = { country: 'CN', isoNumeric: '156' };

function sofa(color) {
  const g = new THREE.Group(), o = { roughness: .7 };
  const parts = [block(2.6, .42, 1.1, color, o), block(2.6, .8, .28, color, o), block(.3, .6, 1.1, color, o), block(.3, .6, 1.1, color, o), block(1.22, .2, .9, color, o), block(1.22, .2, .9, color, o)];
  const pos = [[0, .41, 0], [0, .82, -.42], [-1.3, .6, 0], [1.3, .6, 0], [-.62, .72, .08], [.62, .72, .08]];
  parts.forEach((m, i) => { m.position.set(...pos[i]); m.userData.home = m.position.clone(); g.add(m); });
  const legs = [[-1.15, .4], [1.15, .4], [-1.15, -.4], [1.15, -.4]].map(([x, z]) => { const l = block(.08, .2, .08, '#3B2A1A'); l.position.set(x, .1, z); g.add(l); return l; });
  g.userData = { parts }; return g;
}

export function scenes(ctx, { topo }) {
  const { camera, project } = ctx;
  const W = (obj, x = 0, y = 0, z = 0) => project(obj.localToWorld(new THREE.Vector3(x, y, z)));

  // 1. $10,000 vs $200
  const g1 = new THREE.Group(); g1.add(floor());
  const orig = sofa('#C9A27A'), dupe = sofa('#C7A07A'); orig.position.x = -1.8; dupe.position.x = 1.8; g1.add(orig, dupe);
  const s1 = {
    dur: 5.8, group: g1,
    update(t) {
      orbit(camera, { r: 9, h: 3.6, angle: lerp(-.25, .25, t / 5.8), target: new THREE.Vector3(0, .6, 0) });
      orig.scale.setScalar(Math.max(.001, outBack(clamp(t / .7))));
      dupe.scale.setScalar(Math.max(.001, outBack(clamp((t - 1.8) / .7))));
    },
    overlay(t, o) {
      o.label('開場', '一模一樣的沙發？', t);
      const [ax, ay] = W(orig, 0, 1.4, 0), [bx, by] = W(dupe, 0, 1.4, 0);
      o.pill('法國手工 US$10,000', ax, ay, 'rgba(5,11,30,.85)', '#fff', 32, P(t, .6, 1));
      o.pill('佛山工廠 US$200', bx, by, 'rgba(226,18,38,.92)', '#fff', 32, P(t, 2.4, 2.8));
      o.headline('價差 50 倍', 880, t, 3.2, 104);
    }
  };

  // 2. Foshan, world capital of dupes
  const g2 = new THREE.Group(); g2.add(floor());
  const cn = countrySlab(topo, '156', { scale: .14, depth: .25 }); g2.add(cn);
  const fs = beam(2.2, BRAND.red); fs.position.copy(cn.userData.toLocal(113.1, 23.0)); cn.add(fs);
  const s2 = {
    dur: 5.4, group: g2,
    update(t) {
      orbit(camera, { r: 8, h: 6, angle: lerp(-.3, .2, t / 5.4), target: fs.position.clone().multiplyScalar(.6) });
      cn.scale.set(1, Math.max(.001, outBack(clamp(t / .8))), 1); cn.userData.outline.geometry.setDrawRange(0, Math.floor(cn.userData.n * P(t, .2, 1.6)));
      fs.scale.set(1, Math.max(.001, P(t, 1.2, 2)), 1); fs.userData.ring.scale.setScalar(1 + ((t * 1.3) % 1) * 1.6); fs.userData.ring.material.opacity = 1 - ((t * 1.3) % 1);
    },
    overlay(t, o) {
      o.label('起', '廣東佛山', t);
      const [x, y] = W(fs, 0, 2.2, 0); o.pill('佛山', x + 70, y, 'rgba(226,18,38,.92)', '#fff', 30, P(t, 1.8, 2.2));
      o.headline('全球「山寨家具之都」', 870, t, 2.2, 86);
      o.inText('比巴黎還大的家具「羅浮宮」', S / 2, 975, t, 2.8, { size: 42, weight: 500 });
    }
  };

  // 3. One container = a whole apartment
  const g3 = new THREE.Group(); g3.add(floor());
  const cols = ['#E21226', '#02A7E8', '#FFDF2B', '#FF8A3D'];
  const left = block(2.4, 1.1, 1.1, cols[0]); left.position.set(-2.6, .55, 0); g3.add(left);
  const right = [0, 1, 2, 3].map(i => { const b = block(2.4, 1.1, 1.1, cols[i]); b.position.set(2.4, .55 + i * 1.12, 0); g3.add(b); return b; });
  const s3 = {
    dur: 5.6, group: g3,
    update(t) {
      orbit(camera, { r: 12, h: 4.5, angle: lerp(.25, -.2, t / 5.6), target: new THREE.Vector3(0, 1.6, 0) });
      const drop = (b, a, y0) => { const k = outBack(clamp((t - a) / .5)); b.position.y = y0 + (1 - k) * 4; b.scale.setScalar(k > 0 ? 1 : .0001); };
      drop(left, .4, .55); right.forEach((b, i) => drop(b, 2.2 + i * .35, .55 + i * 1.12));
    },
    overlay(t, o) {
      o.label('承', 'TikTok 爆紅', t);
      const [ax, ay] = W(left, 0, 1, 0), [bx, by] = W(right[3], 0, 1, 0);
      o.pill('倫敦醫生：6 天買齊整間公寓', ax, ay, 'rgba(5,11,30,.85)', '#fff', 28, P(t, .9, 1.3));
      o.pill('德州「貨櫃女孩」：4 個貨櫃', bx, by, 'rgba(5,11,30,.85)', '#fff', 28, P(t, 3.6, 4));
      o.headline('一個貨櫃運回整個家', 920, t, 4.0, 84);
    }
  };

  // 4. Taking the original apart
  const g4 = new THREE.Group(); g4.add(floor());
  const ex = sofa('#C9A27A'); g4.add(ex);
  const dirs = [[0, -.4, .6], [0, .5, -1], [-1.2, .2, 0], [1.2, .2, 0], [-.6, 1, .7], [.6, 1, .7]];
  const s4 = {
    dur: 5.6, group: g4,
    update(t) {
      orbit(camera, { r: 7.5, h: 3.5, angle: lerp(-.5, .3, t / 5.6), target: new THREE.Vector3(0, .7, 0) });
      const k = P(t, 1, 2.6);
      ex.userData.parts.forEach((m, i) => { m.position.copy(m.userData.home).addScaledVector(new THREE.Vector3(...dirs[i]), k * 1.3); m.rotation.y = k * (i % 2 ? .3 : -.3); });
    },
    overlay(t, o) {
      o.label('轉', '仿品工廠', t);
      o.headline('把名牌沙發一刀一刀拆開', 870, t, 2.2, 78);
      o.pill('「七處不同」都市傳說', S / 2, 985, 'rgba(154,58,247,.92)', '#fff', 36, P(t, 3, 3.4));
    }
  };

  // 5. Can tariffs stop it?
  const g5 = new THREE.Group(); g5.add(floor());
  const wall = brickWall(); g5.add(wall);
  const s5 = {
    dur: 5.4, group: g5,
    update(t) { orbit(camera, { r: 12.5, h: 2.4, angle: lerp(.3, -.18, t / 5.4), target: new THREE.Vector3(0, 1.3, 0) }); wall.userData.update(t, 0, 2.6); },
    overlay(t, o) {
      o.label('合', '美國關稅', t);
      o.headline('擋得住這股熱潮嗎？', 870, t, 2.8, 88);
      o.inText('平替是在省錢，還是在傷害設計？', S / 2, 975, t, 3.4, { size: 42, weight: 500 });
    }
  };
  return [s1, s2, s3, s4, s5];
}
