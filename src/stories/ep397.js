// Story scenes for: 南韓 | 銀行金庫變玩具箱？用企鵝跟熊換走170萬的「超萌」劫案
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'KR', isoNumeric: '410' };

export function scenes(ctx, { topo }) {
  const toy = (color, belly) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(.35, 24, 24), mat.solid(color)); b.scale.y = 1.2; b.position.y = .42; const h = new THREE.Mesh(new THREE.SphereGeometry(.24, 24, 24), mat.solid(color)); h.position.y = .98; const f = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 16), mat.solid(belly)); f.scale.set(1, 1.2, .5); f.position.set(0, .42, .2); g.add(b, h, f); return g; };
  return [
    mapScene(ctx, topo, { iso: '410', scale: .9, chapter: '開場', label: '南韓', pins: [{ lon: 126.98, lat: 37.57, text: '一間銀行' }], headline: '銀行金庫變玩具箱？', size: 92 }),
    propScene(ctx, {
      chapter: '起', label: '金庫打開之後', headline: '企鵝跟熊換走 170 萬', size: 88,
      build(g, pins) {
        const vault = block(2.4, 2.4, 1.4, '#5B6B8F', { metalness: .8, roughness: .3 }); vault.position.set(-1.6, 1.2, -.6); g.add(vault);
        const door = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, .15, 40), mat.solid('#C9D2E6', { metalness: .9, roughness: .2 })); door.rotation.x = Math.PI / 2; door.position.set(-1.6, 1.2, .15); g.add(door);
        const peng = toy('#1B2440', '#FFFFFF'), bear = toy('#8B5A2B', '#D9A066'); peng.position.set(1, 0, .4); bear.position.set(2.4, 0, -.2); peng.userData.s = bear.userData.s = 1.7; g.add(peng, bear);
        const cash = [...Array(6)].map((_, i) => { const c = block(.6, .12, .3, '#63BE21'); c.position.set(-1.6, .1 + i * .13, .6); g.add(c); return c; });
        pins.push({ obj: peng, text: '企鵝', at: 1.6, dy: 1.4 }, { obj: bear, text: '熊', at: 2, dy: 1.4 });
        return t => { door.rotation.y = -1.4 * P(t, .4, 1.4); [peng, bear].forEach((x, i) => x.scale.setScalar(Math.max(.001, 1.7 * outBack(clamp((t - 1.2 - i * .3) / .5))))); cash.forEach((c, i) => { c.position.x = lerp(-1.6, 3.5, P(t, 2.6 + i * .15, 3.6 + i * .15)); }); };
      }
    }),
    crowdScene(ctx, { chapter: '合', label: '全網都在看', n: 360, share: .5, accent: BRAND.yellow, headline: '一場「超萌」劫案', size: 96 })
  ];
}
