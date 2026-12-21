// Story scenes for: 荒謬合集 | 從被松鼠襲擊的Meta辦公室、熊的美食探險、親吻世界紀錄、屋頂謎樣鹿到澳洲神秘太空球現身
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'WORLD' };

export function scenes(ctx, { topo }) {
  return [
    stackScene(ctx, { chapter: '開場', label: '本週荒謬新聞', layers: [['松鼠襲擊 Meta 辦公室', '#8B5A2B'], ['熊的美食探險', '#5B3A1E'], ['親吻世界紀錄', BRAND.red], ['屋頂上的謎樣鹿', '#63BE21'], ['澳洲神秘太空球', BRAND.blue]], headline: '荒謬合集', size: 100 }),
    crowdScene(ctx, { chapter: '承', label: '親吻世界紀錄', n: 300, share: .5, accent: '#FF6FA8', headline: '一起破紀錄？', size: 96 }),
    propScene(ctx, {
      chapter: '轉', label: '澳洲', headline: '天上掉下神秘太空球', size: 88, r: 9, h: 4,
      build(g, pins) {
        const ball = new THREE.Mesh(new THREE.SphereGeometry(.6, 32, 32), mat.solid('#C9D2E6', { metalness: .9, roughness: .25 })); g.add(ball);
        const glow = new THREE.PointLight('#FF8A3D', 0, 8, 1.2); ball.add(glow);
        const crater = new THREE.Mesh(new THREE.RingGeometry(.6, 1.3, 48), new THREE.MeshBasicMaterial({ color: '#5B3A1E', transparent: true, side: THREE.DoubleSide })); crater.rotation.x = -Math.PI / 2; crater.position.y = .02; g.add(crater);
        pins.push({ obj: ball, text: '太空球', at: 2.2, dy: 1 });
        return t => { const p = P(t, .3, 1.6); ball.position.set(lerp(-4, 0, p), lerp(6, .6, p), 0); glow.intensity = 30 * (1 - p); crater.scale.setScalar(Math.max(.001, P(t, 1.5, 2))); };
      }
    })
  ];
}
