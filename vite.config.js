import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { resolve } from 'node:path';

// Every folder in public/episodes/<slug>/ with an episode.md becomes an episode.
function episodesPlugin() {
  const dir = path.resolve('public/episodes');
  const id = 'virtual:episodes', rid = '\0' + id;
  const load = () => fs.readdirSync(dir).filter(s => fs.existsSync(path.join(dir, s, 'episode.md'))).map(slug => {
    const { data, content } = matter(fs.readFileSync(path.join(dir, slug, 'episode.md'), 'utf8'));
    const has = f => f && fs.existsSync(path.join(dir, slug, f));
    return {
      slug, ...data,
      date: data.date ? new Date(data.date).toISOString().slice(0, 10) : null,
      description: content.trim(),
      cover: has(data.cover) ? `episodes/${slug}/${data.cover}` : null,
      animation: has(data.animation) ? `episodes/${slug}/${data.animation}` : null
    };
  }).filter(e => e.status !== 'draft' && (e.audio || e.source === 'notion')).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  // An episode with no audio is not on Firstory yet, so it stays hidden until the daily import fills in its audio.
  // (Old episodes imported from Notion have no audio but are already published.)
  return {
    name: 'episodes',
    resolveId: i => (i === id ? rid : null),
    load: i => (i === rid ? `export default ${JSON.stringify(load())};` : null),
    configureServer(server) {
      server.watcher.add(dir);
      server.watcher.on('all', f => { if (f.endsWith('episode.md')) { const m = server.moduleGraph.getModuleById(rid); if (m) server.moduleGraph.invalidateModule(m); server.ws.send({ type: 'full-reload' }); } });
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [episodesPlugin()],
  build: { rollupOptions: { input: { main: resolve('index.html'), animate: resolve('animate.html') } } }
});
