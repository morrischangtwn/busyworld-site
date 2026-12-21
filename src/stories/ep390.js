// Story scenes for: 日本 | 告別彩色洋芋片？石腦油短缺如何引發全日本恐慌
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'JP', isoNumeric: '392' };

export function scenes(ctx, { topo }) {
  const COLORS = [BRAND.red, BRAND.yellow, BRAND.blue, '#63BE21', '#FF8A3D', '#FF6FA8'];
  return [
    propScene(ctx, {
      chapter: '開場', label: '超商貨架', headline: '告別彩色洋芋片？', r: 10.5, h: 3.5, target: new THREE.Vector3(0, 1.2, 0),
      build(g, pins) {
        const bags = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const b = block(.7, .95, .3, COLORS[(r * 6 + c) % 6]); b.position.set(-2.1 + c * .84, .55 + r * 1.1, 0); g.add(b); bags.push(b); }
        const gray = new THREE.Color('#9AA0AE');
        return t => bags.forEach((b, i) => b.material.color.set(COLORS[i % 6]).lerp(gray, P(t, 1.8 + (i % 6) * .15, 2.6 + (i % 6) * .15)));
      }
    }),
    stackScene(ctx, { chapter: '承', label: '從原油到包裝', layers: [['原油', '#1B2440'], ['石腦油', '#7D86A8'], ['塑膠與油墨', BRAND.blue], ['彩色包裝', BRAND.yellow]], headline: '石腦油短缺，包裝跟著變色', size: 76 }),
    mapScene(ctx, topo, { iso: '392', scale: .55, chapter: '轉', label: '日本', pins: [{ lon: 139.7, lat: 35.68, text: '東京' }], headline: '引發全日本恐慌', size: 96 })
  ];
}
