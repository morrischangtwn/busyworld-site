// Story scenes for: 美墨| 2026世界盃大驚奇：從警察助攻到穿球衣的網紅小鴨
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'US', isoNumeric: '840' };

export function scenes(ctx, { topo }) {
  return [
    mapScene(ctx, topo, { iso: '840', scale: .13, depth: .25, chapter: '開場', label: '2026 世界盃', pins: [{ lon: -98, lat: 38, text: '美加墨合辦' }], headline: '世界盃大驚奇', size: 96 }),
    propScene(ctx, {
      chapter: '起', label: '場邊花絮', headline: '警察也來助攻？', r: 10, h: 4, target: new THREE.Vector3(.8, .6, 0),
      build(g, pins) {
        const ball = props.ball('#FFFFFF', .35); g.add(ball);
        const cop = crowd(1, 3); cop.scale.setScalar(5); cop.position.set(-1.5, 0, 0); g.add(cop);
        const goal = new THREE.Group(); for (const x of [-1, 1]) { const p = block(.08, 1.6, .08, '#FFFFFF'); p.position.set(0, .8, x); goal.add(p); } const bar = block(.08, .08, 2, '#FFFFFF'); bar.position.y = 1.6; goal.add(bar); goal.position.x = 3; g.add(goal);
        pins.push({ obj: cop, text: '警察', at: 1.2, dy: .5 });
        return t => { cop.userData.update(() => ({ x: 0, z: 0, color: new THREE.Color('#1D3F8F') })); const p = P(t, 1.4, 2.6); ball.position.set(lerp(-1.2, 3, p), .35 + Math.sin(p * Math.PI) * 1.2, 0); ball.rotation.z = -t * 6; };
      }
    }),
    propScene(ctx, {
      chapter: '轉', label: '最紅的球迷', headline: '穿球衣的網紅小鴨', r: 6, h: 3, target: new THREE.Vector3(0, .6, 0),
      build(g, pins) {
        const duck = new THREE.Group(); const body = new THREE.Mesh(new THREE.SphereGeometry(.6, 32, 32), mat.solid(BRAND.yellow)); body.scale.set(1.2, .9, 1); body.position.y = .55; const head = new THREE.Mesh(new THREE.SphereGeometry(.38, 32, 32), mat.solid(BRAND.yellow)); head.position.set(.5, 1.25, 0); const beak = new THREE.Mesh(new THREE.ConeGeometry(.14, .35, 16), mat.solid('#FF8A3D')); beak.rotation.z = -Math.PI / 2; beak.position.set(.95, 1.2, 0);
        const shirt = new THREE.Mesh(new THREE.CylinderGeometry(.62, .66, .5, 32), mat.solid(BRAND.red)); shirt.position.y = .55; shirt.scale.set(1.2, 1, 1);
        duck.add(body, head, beak, shirt); g.add(duck);
        pins.push({ obj: duck, text: '球衣小鴨', at: 1.4, dy: 1.9 });
        return t => { duck.position.y = Math.abs(Math.sin(t * 3)) * .25; duck.rotation.y = Math.sin(t) * .5; };
      }
    })
  ];
}
