// Plays an episode's story as live Three.js (no video file).
// Used by the website's episode panel and by animate.html (which also powers `npm run export-video`).
import world50 from 'world-atlas/countries-50m.json';
import { createEngine, makeOverlay, S } from './kit.js';
import { buildFrame } from './frame.js';

const stories = import.meta.glob('../stories/*.js');
export const hasStory = slug => `../stories/${slug}.js` in stories;

export async function mountStory(stage, { slug, episodes, live = true, res = 720, logoSrc = './logo.jpg' }) {
  const story = await stories[`../stories/${slug}.js`]?.();
  if (!story) throw new Error('No story file src/stories/' + slug + '.js');
  const ep = { ...episodes.find(e => e.slug === slug), ...story.meta, slug };
  const gl = document.createElement('canvas'), ov = document.createElement('canvas');
  ov.width = ov.height = S; gl.className = 'gl'; ov.className = 'ov';
  stage.append(gl, ov);
  const ctx = createEngine(gl, ov, { res, live });
  const logo = new Image(); logo.src = logoSrc;
  const o = makeOverlay(ctx.X, logo);
  const { intro, outro } = buildFrame(ctx, { topo: world50, episodes, ep });
  const list = [intro, ...story.scenes(ctx, { topo: world50, ep }), outro];
  for (const s of list) { s.group.visible = false; if (!ctx.scene.children.includes(s.group)) ctx.scene.add(s.group); }
  const TOTAL = list.reduce((a, s) => a + s.dur, 0), FADE = .35;

  function renderAt(T) {
    T = Math.max(0, Math.min(TOTAL - 1e-3, T));
    let acc = 0, i = 0; while (i < list.length - 1 && T >= acc + list[i].dur) { acc += list[i].dur; i++; }
    const s = list[i], t = T - acc;
    for (const x of list) x.group.visible = false; s.group.visible = true;
    s.update(t, ctx);
    ctx.composer.render();
    o.clear(); s.overlay(t, o, ctx);
    const f = Math.min(t / FADE, (s.dur - t) / FADE);
    if (f < 1 && !(i === 0 && t < FADE) && !(i === list.length - 1 && t > s.dur - FADE)) o.fade(1 - f);
  }
  await Promise.all([document.fonts.ready, new Promise(r => (logo.complete ? r() : (logo.onload = logo.onerror = r)))]);

  // playback: loops, pauses when off-screen or the tab is hidden
  let T = 0, last = 0, playing = false, raf = 0, visible = true, onTick = null;
  const loop = now => { raf = requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000); last = now; if (!visible || document.hidden) return; T = (T + dt) % TOTAL; renderAt(T); onTick?.(T / TOTAL); };
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(stage);
  const api = {
    TOTAL, renderAt,
    play() { if (playing) return; playing = true; last = performance.now(); raf = requestAnimationFrame(loop); },
    pause() { playing = false; cancelAnimationFrame(raf); },
    get playing() { return playing; },
    seek(p) { T = p * TOTAL; renderAt(T); onTick?.(p); },
    onTick(fn) { onTick = fn; },
    dispose() {
      api.pause(); io.disconnect();
      ctx.scene.traverse(x => { x.geometry?.dispose(); [].concat(x.material || []).forEach(m => { m.map?.dispose(); m.dispose(); }); });
      ctx.composer.dispose?.(); ctx.renderer.dispose(); ctx.renderer.forceContextLoss(); gl.remove(); ov.remove();
    }
  };
  renderAt(0);
  return api;
}
