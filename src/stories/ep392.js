// Story scenes for: 英國 | 美人計、神祕飯局與 LinkedIn 陷阱：英國調查官的親身諜戰實錄
// Facts from the episode description.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'GB', isoNumeric: '826' };

export function scenes(ctx, { topo }) {
  return [
    mapScene(ctx, topo, { iso: '826', scale: .7, chapter: '開場', label: '英國內政部', pins: [{ lon: -0.13, lat: 51.5, text: '倫敦' }], headline: '一位調查官的諜戰實錄', size: 84 }),
    propScene(ctx, {
      chapter: '起', label: 'LinkedIn 陷阱', headline: '美女頭貼背後是誰？', r: 10, h: 3.5, target: new THREE.Vector3(0, 1, 0),
      build(g, pins) {
        const cards = [...Array(5)].map((_, i) => { const c = block(1.2, 1.6, .06, '#E8EEFF'); c.position.set(-2.6 + i * 1.3, 1, 0); const top = block(1.2, .3, .07, '#0A66C2'); top.position.y = .65; c.add(top); const face = new THREE.Mesh(new THREE.CircleGeometry(.3, 32), mat.solid(i === 2 ? BRAND.red : '#9FB0D8')); face.position.set(0, .2, .04); c.add(face); g.add(c); return c; });
        pins.push({ obj: cards[2], text: '交友邀請', at: 2, dy: 1.1, bg: 'rgba(226,18,38,.92)' });
        return t => cards.forEach((c, i) => { c.rotation.y = lerp(Math.PI, 0, P(t, .3 + i * .2, 1 + i * .2)); c.position.y = 1 + (i === 2 ? .3 * P(t, 1.8, 2.3) : 0); });
      }
    }),
    stackScene(ctx, { chapter: '轉', label: '一連串的滲透', layers: [['LinkedIn 搭訕', '#0A66C2'], ['神祕飯局', '#7D86A8'], ['美人計', BRAND.red]], headline: '調查中國黑幫，反被盯上', size: 76 })
  ];
}
