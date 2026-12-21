// Story scenes for: 美國| 廉航鼻祖倒閉潮？當「空中灰狗」Spirit 遇上台灣華航，你的機位還好嗎？
// Facts from the episode description (May 2026 liquidation, 5 million seats, China Airlines leasing Spirit's planes).
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'US', isoNumeric: '840' };

export function scenes(ctx, { topo }) {
  return [
    propScene(ctx, {
      chapter: '開場', label: '2026 年 5 月', headline: '精神航空宣布清算', r: 13, h: 4.5,
      build(g, pins) {
        const planes = [...Array(6)].map((_, i) => { const p = props.plane('#F4E04D', '#1B2440'); p.position.set(-3 + (i % 3) * 3, .6, -1 + Math.floor(i / 3) * 2.4); g.add(p); return p; });
        pins.push({ obj: planes[1], text: 'Spirit Airlines', at: .8, dy: .8 });
        return t => planes.forEach((p, i) => { const k = P(t, 2 + i * .25, 2.6 + i * .25); p.scale.setScalar(Math.max(.001, 1 - k)); });
      }
    }),
    crowdScene(ctx, { chapter: '起', label: '機位瞬間蒸發', n: 500, share: .7, accent: '#7D86A8', base: BRAND.yellow, count: { to: 500, fmt: n => n + ' 萬個機位' }, headline: '美國人回流擠灰狗巴士', size: 100 }),
    mapScene(ctx, topo, { iso: '158', scale: 1.5, chapter: '轉', label: '回到台灣', pins: [{ lon: 121.23, lat: 25.08, text: '華航' }], headline: '華航為什麼租它的二手飛機？', size: 76 })
  ];
}
