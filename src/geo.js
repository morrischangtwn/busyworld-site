// Country pins: ISO code -> [中文名, English name, lat, lon]. Add a row to support a new country.
export const COUNTRIES = {
  US: ['美國', 'United States', 39, -98], CA: ['加拿大', 'Canada', 56, -106], MX: ['墨西哥', 'Mexico', 23.6, -102.5],
  CU: ['古巴', 'Cuba', 21.5, -79.5], BR: ['巴西', 'Brazil', -10, -52], AR: ['阿根廷', 'Argentina', -34, -64],
  CL: ['智利', 'Chile', -33, -71], PE: ['秘魯', 'Peru', -9.2, -75], CO: ['哥倫比亞', 'Colombia', 4.6, -74], VE: ['委內瑞拉', 'Venezuela', 7, -66],
  GB: ['英國', 'United Kingdom', 53, -2], IE: ['愛爾蘭', 'Ireland', 53.3, -8], FR: ['法國', 'France', 46.6, 2.3], ES: ['西班牙', 'Spain', 40.4, -3.7],
  PT: ['葡萄牙', 'Portugal', 39.6, -8], DE: ['德國', 'Germany', 51.2, 10.4], IT: ['義大利', 'Italy', 42.8, 12.6], NL: ['荷蘭', 'Netherlands', 52.2, 5.3],
  BE: ['比利時', 'Belgium', 50.6, 4.6], EU: ['歐盟', 'European Union', 50.85, 4.35], CH: ['瑞士', 'Switzerland', 46.8, 8.2], AT: ['奧地利', 'Austria', 47.6, 14.1],
  DK: ['丹麥', 'Denmark', 56, 10], SE: ['瑞典', 'Sweden', 62, 15], NO: ['挪威', 'Norway', 61, 9], FI: ['芬蘭', 'Finland', 64, 26],
  PL: ['波蘭', 'Poland', 52, 19], HR: ['克羅埃西亞', 'Croatia', 45.2, 15.5], GR: ['希臘', 'Greece', 39, 22], UA: ['烏克蘭', 'Ukraine', 49, 31],
  RU: ['俄羅斯', 'Russia', 60, 90], TR: ['土耳其', 'Türkiye', 39, 35], IL: ['以色列', 'Israel', 31.5, 34.9], IR: ['伊朗', 'Iran', 32.4, 53.7],
  SA: ['沙烏地阿拉伯', 'Saudi Arabia', 24, 45], AE: ['阿聯', 'UAE', 24, 54], EG: ['埃及', 'Egypt', 26.8, 30.8], ZA: ['南非', 'South Africa', -29, 24],
  NG: ['奈及利亞', 'Nigeria', 9, 8], KE: ['肯亞', 'Kenya', 0.2, 37.9], IN: ['印度', 'India', 22, 78.9], PK: ['巴基斯坦', 'Pakistan', 30, 70],
  CN: ['中國', 'China', 35, 104], HK: ['香港', 'Hong Kong', 22.3, 114.2], TW: ['台灣', 'Taiwan', 23.7, 121], JP: ['日本', 'Japan', 36.5, 138],
  KR: ['韓國', 'South Korea', 36.5, 127.8], KP: ['北韓', 'North Korea', 40, 127], MN: ['蒙古', 'Mongolia', 46.8, 103.8], PH: ['菲律賓', 'Philippines', 12.5, 122],
  VN: ['越南', 'Vietnam', 16, 107.8], TH: ['泰國', 'Thailand', 15.8, 101], MY: ['馬來西亞', 'Malaysia', 4, 102], SG: ['新加坡', 'Singapore', 1.35, 103.8],
  ID: ['印尼', 'Indonesia', -2.5, 118], MM: ['緬甸', 'Myanmar', 21.9, 96], AU: ['澳洲', 'Australia', -25, 134], NZ: ['紐西蘭', 'New Zealand', -41, 172],
  WORLD: ['全球', 'Global', 0, -140], TECH: ['科技', 'Tech', 0, -140]
};
export function country(code) { const c = COUNTRIES[code]; if (!c) throw new Error('Unknown country code ' + code + ' (add it to src/geo.js)'); return { code, zh: c[0], en: c[1], lat: c[2], lon: c[3] }; }
export function latLonToVec3(lat, lon, r, THREE) {
  const phi = (90 - lat) * Math.PI / 180, theta = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

// Short forms used in titles ("美韓 | …", "南韓 | …", "歐洲 | …"). Checked after full country names.
const ALIASES = { 科技: 'TECH', 荒謬: 'WORLD', 南韓: 'KR', 南韓國: 'KR', 歐洲: 'EU', 英國脫歐: 'GB', 臺灣: 'TW', 中東: 'IL', 美: 'US', 中: 'CN', 台: 'TW', 臺: 'TW', 英: 'GB', 法: 'FR', 德: 'DE', 日: 'JP', 韓: 'KR', 俄: 'RU', 烏: 'UA', 印: 'IN', 澳: 'AU', 加: 'CA', 歐: 'EU' };
// Guess the country code from a title like "西班牙 | …", "08/09 - EP-60: 科技｜…" or "【美國大選特輯】…".
// Falls back to the first country named anywhere in the title, then WORLD (the moon).
const REGIONS = { 亞洲: 'WORLD', 全球: 'WORLD', 世界: 'WORLD', 非洲: 'WORLD', 中東: 'WORLD', 南美: 'WORLD', 拉美: 'WORLD' };
export function guessCountry(title = '') {
  const clean = String(title)
    .replace(/^\s*\d{1,2}\/\d{1,2}\s*[-–]\s*/, '')          // "08/09 - "
    .replace(/^\s*(NEW\s*)?EP\s*-?\s*\d+\s*[:：]\s*/i, '')     // "NEW EP-1: "
    .replace(/^\s*【([^】]+)】\s*/, '$1｜')                       // "【美國大選特輯】" -> "美國大選特輯｜"
    .trim();
  const prefix = clean.split(/[|｜]/)[0].trim(), low = prefix.toLowerCase();
  const names = Object.entries(COUNTRIES).filter(([k]) => k !== 'WORLD' && k !== 'TECH').sort((a, b) => b[1][0].length - a[1][0].length);
  const full = names.find(([, c]) => prefix.startsWith(c[0]) || low.startsWith(c[1].toLowerCase()));
  if (full) return full[0];
  const alias = Object.keys({ ...REGIONS, ...ALIASES }).sort((a, b) => b.length - a.length).find(a => prefix.startsWith(a));
  if (alias) return REGIONS[alias] || ALIASES[alias];
  // No usable prefix: take the earliest country name mentioned anywhere in the title.
  let best = null;
  for (const [code, c] of names) { const i = clean.indexOf(c[0]); if (i >= 0 && (!best || i < best.i)) best = { code, i }; }
  return best ? best.code : 'WORLD';
}

// Episodes that aren't about one place. They go on the moon instead of a pin.
export const OFF_MAP = new Set(['WORLD', 'TECH']);
