// Story scenes for: 美國 | 雷射驗血是真科學還是 Theranos 2.0？伊莉莎白．霍姆斯伴侶的神祕新創
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'US', isoNumeric: '840' };

export function scenes(ctx, { topo }) {
  return [
    propScene(ctx, {
      chapter: '開場', label: '一道雷射', headline: '不用針頭就能驗血？',
      build(g, pins) {
        const drop = new THREE.Mesh(new THREE.SphereGeometry(.6, 32, 32), mat.solid(BRAND.red, { emissive: BRAND.red, emissiveIntensity: .3 })); drop.scale.set(1, 1.3, 1); drop.position.y = 1; g.add(drop);
        const tip = new THREE.Mesh(new THREE.ConeGeometry(.42, .7, 32), drop.material); tip.position.y = 1.85; g.add(tip);
        const laser = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 6, 8), mat.glow('#7FD3FF')); laser.rotation.z = Math.PI / 2.6; laser.position.set(-2, 1.6, 0); g.add(laser);
        pins.push({ obj: drop, text: '雷射驗血', at: 1.6, dy: 1.6 });
        return t => { const k = P(t, .3, 1.2); drop.scale.set(k, 1.3 * k, k); tip.scale.setScalar(Math.max(.001, k)); laser.scale.y = Math.max(.001, P(t, 1, 1.8)); laser.material.color.setHSL(.55, 1, .5 + .2 * Math.sin(t * 8)); };
      }
    }),
    versusScene(ctx, { chapter: '轉', label: '兩種可能', a: { text: '真科學？', value: 1, color: BRAND.blue }, b: { text: 'Theranos 2.0？', value: 1, color: BRAND.red }, headline: '霍姆斯伴侶的神祕新創' }),
    mapScene(ctx, topo, { iso: '840', scale: .13, depth: .25, chapter: '合', label: '矽谷又一個驗血夢', pins: [{ lon: -122.1, lat: 37.4, text: '矽谷', color: BRAND.red }], headline: '投資人這次會買單嗎？', size: 84 })
  ];
}
