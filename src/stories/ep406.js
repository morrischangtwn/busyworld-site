// Story scenes for: 美國 | 付了清潔費還要拆床洗碗？Airbnb 新規禁「房客做家事」，房東氣炸喊罷工
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'US', isoNumeric: '840' };

export function scenes(ctx) {
  return [
    propScene(ctx, {
      chapter: '開場', label: '退房之前', headline: '付了清潔費，還要做家事？',
      build(g, pins) {
        const h = props.house(); g.add(h);
        const fee = props.coin(); fee.position.set(1.6, .6, .8); fee.rotation.x = Math.PI / 2; g.add(fee);
        pins.push({ obj: fee, text: '清潔費', at: 1.2, dy: .5 }, { obj: h, text: '拆床、洗碗、倒垃圾', at: 1.8, dy: 2 });
        return t => { h.scale.setScalar(Math.max(.001, outBack(clamp(t / .7)))); fee.rotation.z = t * 2; fee.position.y = .6 + Math.sin(t * 2) * .1; };
      }
    }),
    stackScene(ctx, { chapter: '起', label: 'Airbnb 新規', layers: [['拆床單', '#7D86A8'], ['洗碗', '#02A7E8'], ['倒垃圾', '#63BE21'], ['開洗衣機', '#FF8A3D']], headline: '禁止要求「房客做家事」' }),
    crowdScene(ctx, { chapter: '轉', label: '房東的反應', n: 360, share: .45, accent: BRAND.red, headline: '房東氣炸，喊罷工', mode: 'march' })
  ];
}
