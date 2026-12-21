// Story scenes for: 歐洲 | 當正義使者遇上隱形殺手：我調查間諜軟體，結果我被駭了？
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'EU' };

export function scenes(ctx) {
  return [
    propScene(ctx, {
      chapter: '開場', label: '一支手機', headline: '調查間諜軟體的人', sub: '自己也被駭了？', r: 6, h: 2.5, target: new THREE.Vector3(0, 1.1, 0),
      build(g, pins) {
        const ph = props.phone(); g.add(ph);
        const eye = new THREE.Mesh(new THREE.TorusGeometry(.25, .06, 16, 40), mat.glow(BRAND.red)); eye.position.set(0, 1.1, .1); ph.add(eye);
        pins.push({ obj: ph, text: '隱形殺手', at: 2.2, dy: 2.3, bg: 'rgba(226,18,38,.92)' });
        return t => { const k = P(t, 1.6, 2.4); ph.userData.screen.material.color.set('#3FA9F5').lerp(new THREE.Color('#300010'), k); eye.scale.setScalar(Math.max(.001, k)); ph.rotation.y = Math.sin(t * .7) * .4; };
      }
    }),
    crowdScene(ctx, { chapter: '承', label: '被盯上的人', n: 300, share: .15, accent: BRAND.red, headline: '記者、律師、調查員', size: 88 }),
    stackScene(ctx, { chapter: '轉', label: '間諜軟體怎麼運作', layers: [['零點擊入侵', '#7D86A8'], ['讀取訊息', BRAND.blue], ['打開鏡頭與麥克風', BRAND.red]], headline: '當正義使者遇上隱形殺手', size: 76 })
  ];
}
