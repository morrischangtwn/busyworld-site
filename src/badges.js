// "Listen on Apple Podcasts" / "Listen on Spotify" badges, drawn inline so they work offline.
// To use the official artwork instead, drop the SVGs from Apple / Spotify's marketing pages into
// public/badges/apple-podcasts.svg and public/badges/spotify.svg and set USE_OFFICIAL = true.
export const SHOW = {
  apple: 'https://podcasts.apple.com/podcast/id1535888873',
  spotify: 'https://open.spotify.com/show/7xJEUhDeHgg9quYHVBnjFH',
  rss: 'https://feed.firstory.me/rss/user/ckg8d4tdgcghs08751mz294p8'
};
const USE_OFFICIAL = false;

const appleIcon = `<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="apg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F452FF"/><stop offset="1" stop-color="#832BC1"/></linearGradient></defs><rect width="40" height="40" rx="9" fill="url(#apg)"/><circle cx="20" cy="17" r="3.6" fill="#fff"/><path d="M17.6 23.2h4.8l-.9 8.6h-3z" fill="#fff"/><path d="M13.3 25.4a9 9 0 1 1 13.4 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M15.9 22.3a5 5 0 1 1 8.2 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;
const spotifyIcon = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#1ED760"/><path d="M10.5 15.2c6.5-2 13.7-1.3 19.2 1.9M11.6 20.4c5.4-1.6 11.3-1 15.9 1.7M12.6 25.2c4.4-1.2 9-.8 12.6 1.4" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"/></svg>`;

export function appleBadge(href = SHOW.apple) {
  if (USE_OFFICIAL) return `<a class="badge-img" href="${href}" target="_blank" rel="noopener"><img src="./badges/apple-podcasts.svg" alt="Listen on Apple Podcasts" height="44"></a>`;
  return `<a class="badge" href="${href}" target="_blank" rel="noopener" aria-label="Listen on Apple Podcasts">${appleIcon}<span><small>Listen on</small><b>Apple Podcasts</b></span></a>`;
}
export function spotifyBadge(href = SHOW.spotify) {
  if (USE_OFFICIAL) return `<a class="badge-img" href="${href}" target="_blank" rel="noopener"><img src="./badges/spotify.svg" alt="Listen on Spotify" height="44"></a>`;
  return `<a class="badge" href="${href}" target="_blank" rel="noopener" aria-label="Listen on Spotify">${spotifyIcon}<span><small>LISTEN ON</small><b>Spotify</b></span></a>`;
}
