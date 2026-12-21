// Story scenes for: Taiwan Election Watch | Chips, Charts, and Midterm Choice: Inside Taiwan's 2026 Local Elections
// English episode. Only the title is known, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'TW', isoNumeric: '158', lang: 'en' };

export function scenes(ctx, { topo }) {
  return [
    mapScene(ctx, topo, { iso: '158', scale: 1.5, chapter: 'Intro', label: 'Taiwan Election Watch', pins: [{ lon: 121.5, lat: 25.05, text: 'Taipei' }, { lon: 120.3, lat: 22.63, text: 'Kaohsiung' }], headline: "Taiwan's 2026 local elections", size: 66, en: true }),
    stackScene(ctx, { chapter: 'Chips', label: 'What voters weigh', layers: [['Chips', BRAND.blue], ['Charts', '#63BE21'], ['Midterm choice', BRAND.yellow]], headline: 'Chips, charts and a midterm choice', en: true, size: 60 }),
    crowdScene(ctx, { chapter: 'Vote', label: 'A midterm test', n: 420, share: .5, accent: '#2BA84A', base: '#1D84CE', headline: 'Who will voters back?', en: true, size: 78 })
  ];
}
