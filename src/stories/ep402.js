// Story scenes for: 美韓 | 應徵你同事的居然是北韓駭客？直擊驚動 FBI 的「筆電農場」與 AI 面試外掛詐騙！
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'US', isoNumeric: '840' };

export function scenes(ctx, { topo }) {
  return [
    crowdScene(ctx, { chapter: '開場', label: '你的新同事', n: 120, share: .04, accent: BRAND.red, headline: '居然是北韓駭客？', size: 96 }),
    propScene(ctx, {
      chapter: '起', label: '驚動 FBI', headline: '「筆電農場」', sub: '一排排筆電，假裝在美國上班', r: 10, h: 6,
      build(g, pins) {
        const tops = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const l = props.laptop(); l.position.set(-3 + c * 1.2, 0, -1 + r * 1.1); g.add(l); tops.push(l); }
        pins.push({ obj: tops[2], text: 'FBI 查獲', at: 2, dy: 1.4, bg: 'rgba(226,18,38,.92)' });
        return t => tops.forEach((l, i) => { l.scale.setScalar(Math.max(.001, outBack(clamp((t - i * .06) / .4)))); l.userData.screen.material.color.setHSL(.58, 1, .45 + .15 * Math.sin(t * 3 + i)); });
      }
    }),
    stackScene(ctx, { chapter: '轉', label: '面試也能作弊', layers: [['假身分', '#7D86A8'], ['AI 面試外掛', BRAND.blue], ['遠端錄取', BRAND.red]], headline: '一路騙進公司', size: 88 })
  ];
}
