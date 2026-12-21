// Story scenes for: 法國 | 羅浮宮關門、巴黎宵禁！高中生點燃的怒火，怎麼燒到觀光大國的錢包？
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'FR', isoNumeric: '250' };

export function scenes(ctx, { topo }) {
  return [
    mapScene(ctx, topo, { iso: '250', scale: .6, chapter: '開場', label: '巴黎', pins: [{ lon: 2.35, lat: 48.86, text: '羅浮宮關門', color: BRAND.red, bg: 'rgba(226,18,38,.92)' }], headline: '巴黎實施宵禁', sub: '觀光大國按下暫停鍵' }),
    crowdScene(ctx, { chapter: '起', label: '怒火從哪裡來', n: 420, share: .6, accent: '#FF8A3D', headline: '高中生走上街頭', mode: 'march' }),
    propScene(ctx, {
      chapter: '合', label: '最後誰買單', headline: '燒到觀光大國的錢包',
      build(g, pins) {
        const coins = [...Array(8)].map((_, i) => { const c = props.coin(); c.position.set(0, .05 + i * .1, 0); g.add(c); return c; });
        pins.push({ obj: coins[7], text: '觀光收入', at: 1.4, dy: .6 });
        return t => coins.forEach((c, i) => { const gone = i >= 8 - Math.round(5 * P(t, 1.6, 3.6)); c.position.y = .05 + i * .1 + (gone ? 3 * P(t, 1.6 + (7 - i) * .3, 2.4 + (7 - i) * .3) : 0); c.visible = c.position.y < 3; });
      }
    })
  ];
}
