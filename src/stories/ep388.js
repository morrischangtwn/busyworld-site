// Story scenes for: 旅遊 | 訂房系統被駭、繳費 QR Code 也有詐？旅遊詐騙全解析
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'WORLD' };

export function scenes(ctx) {
  return [
    propScene(ctx, {
      chapter: '開場', label: '出國之前', headline: '訂房系統被駭？', r: 9, h: 5,
      build(g, pins) {
        const hotel = block(2, 3, 1.4, '#C9D2E6'); hotel.position.y = 1.5; g.add(hotel);
        const wins = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(.3, .3), mat.glow('#FFE6A0')); w.position.set(-.6 + c * .4, .5 + r * .5, .71); g.add(w); wins.push(w); }
        pins.push({ obj: hotel, text: '假訂房訊息', at: 2, dy: 1.9, bg: 'rgba(226,18,38,.92)' });
        return t => wins.forEach((w, i) => w.material.color.set('#FFE6A0').lerp(new THREE.Color(BRAND.red), P(t, 1.5 + i * .04, 2 + i * .04)));
      }
    }),
    propScene(ctx, {
      chapter: '轉', label: '路邊繳費', headline: '繳費 QR Code 也有詐', r: 7, h: 6, target: new THREE.Vector3(0, 0, 0),
      build(g) {
        let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
        const cells = []; for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) { const corner = (x < 3 && y < 3) || (x > 7 && y < 3) || (x < 3 && y > 7); if (corner || rnd() > .5) { const c = block(.26, .2, .26, '#E8EEFF'); c.position.set((x - 5) * .28, .1, (y - 5) * .28); g.add(c); cells.push(c); } }
        return t => cells.forEach((c, i) => { c.scale.y = Math.max(.001, outBack(clamp((t - (i % 11) * .05) / .4))); c.material.color.set('#E8EEFF').lerp(new THREE.Color(BRAND.red), P(t, 2.4, 3)); });
      }
    }),
    stackScene(ctx, { chapter: '合', label: '旅遊詐騙全解析', layers: [['假訂房網站', '#7D86A8'], ['假客服訊息', BRAND.blue], ['假 QR Code', BRAND.red]], headline: '出門玩，先看這幾招', size: 84 })
  ];
}
