// Story scenes for: Taiwan | 300,000 Comments, One Word: How "Drug" Took Over the Taipei Mayor Race
// English episode. Only the title is known, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'TW', isoNumeric: '158', lang: 'en' };

export function scenes(ctx, { topo }) {
  return [
    crowdScene(ctx, { chapter: 'Intro', label: 'Online comments', n: 600, share: .25, accent: BRAND.yellow, count: { to: 300000, fmt: n => n.toLocaleString('en-US') + ' comments' }, headline: 'about the Taipei mayor race', en: true, size: 78 }),
    propScene(ctx, {
      chapter: 'Twist', label: 'One word', headline: 'One word took over', en: true, size: 76,
      build(g, pins) { const s = props.sign('DRUG'); s.position.y = 1.4; g.add(s); return t => { const k = outBack(clamp((t - .4) / .6)); s.scale.setScalar(Math.max(.001, k * 1.6)); s.rotation.y = Math.sin(t * .8) * .25; }; }
    }),
    mapScene(ctx, topo, { iso: '158', scale: 1.5, chapter: 'Taipei', label: '2026 mayor race', pins: [{ lon: 121.5, lat: 25.05, text: 'Taipei' }], headline: 'How did it happen?', en: true, size: 76 })
  ];
}
