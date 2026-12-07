// animate.html?ep=<slug>  — full-size player; window.renderAt(t) is used by scripts/export-video.mjs.
import episodes from 'virtual:episodes';
import { mountStory } from './live.js';

const params = new URLSearchParams(location.search);
const slug = params.get('ep') || 'spain-election-far-right';
const stage = document.getElementById('stage');
mountStory(stage, { slug, episodes, live: false, res: 1080 }).then(p => {
  window.renderAt = p.renderAt; window.TOTAL = p.TOTAL; window.__READY__ = true;
  if (params.has('t')) return p.renderAt(+params.get('t'));
  if (!window.__EXPORT__) p.play();
});
