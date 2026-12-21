// Story scenes for: 中國比利時 | 機器人跑贏博爾特, 銷售員一夜變王子
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'CN', isoNumeric: '156' };

export function scenes(ctx, { topo }) {
  return [
    propScene(ctx, {
      chapter: '開場', label: '中國', headline: '機器人跑贏博爾特？', r: 9, h: 3, target: new THREE.Vector3(0, .8, 0), spin: .2,
      build(g, pins) {
        for (const z of [-.6, .6]) { const l = block(14, .02, .04, '#FFFFFF'); l.position.set(0, .01, z); g.add(l); }
        const bot = new THREE.Group(); const torso = block(.4, .7, .3, '#9FB0D8', { metalness: .7 }); torso.position.y = 1; const head = new THREE.Mesh(new THREE.SphereGeometry(.18, 16, 16), mat.glow('#7FD3FF')); head.position.y = 1.55; const legs = block(.3, .6, .2, '#5B6B8F'); legs.position.y = .35; bot.add(torso, head, legs); bot.position.z = -.4; bot.scale.setScalar(1.5); g.add(bot);
        const man = crowd(1, 2); man.scale.setScalar(3); man.position.z = .4; g.add(man);
        pins.push({ obj: bot, text: '機器人', at: 1.2, dy: 1.4 }, { obj: man, text: '博爾特', at: 1.6, dy: .2 });
        return t => { const p = P(t, .5, 4.2); bot.position.x = lerp(-2.5, 2, p); man.position.x = lerp(-2.5, 1.2, p); man.userData.update(() => ({ x: 0, z: 0, color: new THREE.Color(BRAND.yellow) })); bot.rotation.z = Math.sin(t * 20) * .05; };
      }
    }),
    mapScene(ctx, topo, { iso: '056', scale: 1.6, chapter: '轉', label: '比利時', pins: [{ lon: 4.35, lat: 50.85, text: '布魯塞爾' }], headline: '銷售員一夜變王子', size: 92 })
  ];
}
