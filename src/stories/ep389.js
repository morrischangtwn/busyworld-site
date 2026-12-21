// Story scenes for: 南韓 | 坦克、拍桌、星巴克：一場拿國家傷痕開玩笑的行銷自殺案
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'KR', isoNumeric: '410' };

export function scenes(ctx, { topo }) {
  return [
    stackScene(ctx, { chapter: '開場', label: '一場行銷活動', layers: [['坦克', '#5B6B3A'], ['拍桌', '#7D86A8'], ['星巴克', '#00704A']], headline: '三個詞，引爆全國怒火', size: 84 }),
    propScene(ctx, {
      chapter: '轉', label: '踩到國家傷痕', headline: '行銷自殺案', size: 100, r: 7, h: 3,
      build(g, pins) {
        const cups = [...Array(5)].map((_, i) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.35, .27, 1, 32), mat.solid('#FFFFFF')); const band = new THREE.Mesh(new THREE.CylinderGeometry(.33, .3, .3, 32), mat.solid('#00704A')); c.add(band); c.position.set(-2 + i, .5, 0); g.add(c); return c; });
        return t => cups.forEach((c, i) => { const k = P(t, 1.5 + i * .15, 2.2 + i * .15); c.rotation.z = k * (Math.PI / 2) * (i % 2 ? 1 : -1); c.position.y = .5 - k * .15; });
      }
    }),
    mapScene(ctx, topo, { iso: '410', scale: .9, chapter: '合', label: '南韓', pins: [{ lon: 126.98, lat: 37.57, text: '首爾' }], headline: '品牌該怎麼道歉？', size: 92 })
  ];
}
