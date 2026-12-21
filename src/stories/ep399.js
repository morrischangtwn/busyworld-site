// Story scenes for: 科技 | 辦公神器的「無痕」殺豬盤！微軟 Teams 竟成詐騙天堂？
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'TECH' };

export function scenes(ctx) {
  return [
    propScene(ctx, {
      chapter: '開場', label: '每天開會用的軟體', headline: '微軟 Teams 竟成詐騙天堂？', size: 82,
      build(g, pins) {
        const bubbles = [...Array(6)].map((_, i) => { const b = block(2.2, .5, .1, i % 2 ? '#5B5FC7' : '#E8EEFF'); b.position.set(i % 2 ? .7 : -.7, .5 + i * .6, 0); g.add(b); return b; });
        pins.push({ obj: bubbles[5], text: '陌生人來訊', at: 3.2, dy: .5, bg: 'rgba(226,18,38,.92)' });
        return t => bubbles.forEach((b, i) => b.scale.setScalar(Math.max(.001, outBack(clamp((t - .3 - i * .4) / .4)))));
      }
    }),
    crowdScene(ctx, { chapter: '承', label: '殺豬盤', n: 400, share: .3, accent: BRAND.red, headline: '先養信任，再騙錢', size: 92 }),
    stackScene(ctx, { chapter: '轉', label: '為什麼抓不到', layers: [['正規辦公軟體', '#5B5FC7'], ['訊息「無痕」', '#7D86A8'], ['受害者不敢說', BRAND.red]], headline: '辦公神器的「無痕」陷阱', size: 80 })
  ];
}
