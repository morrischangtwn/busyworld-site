// Story scenes for: 科技 | 掃地機器人抓姦竟判刑？當智慧家電變成隱私雙刃劍＆ 抗 AI 的「88 美元迷彩襯衫」
// Only the title is known for this episode, so the scenes stick to the title's facts.
import { mapScene, crowdScene, stackScene, versusScene, propScene, props, P, clamp, lerp, outBack, block, crowd, mat, BRAND, THREE } from '../anim/quick.js';

export const meta = { country: 'TECH' };

export function scenes(ctx) {
  return [
    propScene(ctx, {
      chapter: '開場', label: '客廳裡的眼睛', headline: '掃地機器人抓姦竟判刑？',
      build(g, pins) {
        const bot = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .25, 40), mat.solid('#E8EEFF')); bot.position.y = .13; g.add(bot);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 16), mat.glow(BRAND.red)); eye.position.set(.6, .25, 0); bot.add(eye);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3, 32, 1, true), new THREE.MeshBasicMaterial({ color: BRAND.red, transparent: true, opacity: .15, toneMapped: false, side: THREE.DoubleSide })); cone.rotation.z = Math.PI / 2; cone.position.set(2.1, .25, 0); bot.add(cone);
        pins.push({ obj: bot, text: '鏡頭一直開著', at: 1.6, dy: .8, bg: 'rgba(226,18,38,.92)' });
        return t => { bot.position.x = Math.sin(t * .6) * 1.5; bot.position.z = Math.cos(t * .45) * 1; bot.rotation.y = -t * .6; };
      }
    }),
    stackScene(ctx, { chapter: '承', label: '智慧家電', layers: [['掃地機器人', '#7D86A8'], ['智慧音箱', BRAND.blue], ['門鈴攝影機', '#63BE21']], headline: '隱私的雙刃劍', size: 92 }),
    crowdScene(ctx, { chapter: '轉', label: '反擊 AI 監控', n: 300, share: .12, accent: '#63BE21', headline: '「88 美元迷彩襯衫」', sub: '讓 AI 認不出你', size: 88 })
  ];
}
