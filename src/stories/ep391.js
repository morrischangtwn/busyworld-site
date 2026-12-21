// Story scenes for: 中非 | 伊波拉噩夢重演與防疫撤僑大爭議 美國專屬醫院？
// Facts from the episode description (2026 Ebola outbreak in Congo, a US-only field hospital planned in Kenya).
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'KE', isoNumeric: '404' };

export function scenes(ctx, { topo }) {
  return [
    mapScene(ctx, topo, { iso: '180', scale: .32, chapter: '開場', label: '2026 年・剛果', pins: [{ lon: 25, lat: -1, text: '伊波拉疫情', color: BRAND.red, bg: 'rgba(226,18,38,.92)' }], headline: '伊波拉噩夢重演', sub: '規模恐直追 2014 年', size: 96 }),
    crowdScene(ctx, { chapter: '承', label: '疫情擴散', n: 420, share: .35, accent: BRAND.red, headline: '前線防疫人員最危險', size: 88 }),
    mapScene(ctx, topo, { iso: '404', scale: .55, chapter: '轉', label: '肯亞', pins: [{ lon: 36.8, lat: -1.29, text: '美僑專用野戰醫院' }], headline: '防疫變成政治角力？', size: 88 })
  ];
}
