// Serves /public of this folder from the pinned GitHub commit, cached at Cloudflare's edge.
const REPO = 'tzachtohar-byte/video', COMMIT = '__COMMIT__', DIR = 'yo-ya-game/public';
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', woff2: 'font/woff2', jpg: 'image/jpeg', svg: 'image/svg+xml', bin: 'application/octet-stream' };
const FILES = new Set(['index.html', 'game.js', 'suez.woff2', 'suez-latin.woff2', 'cover.jpg', 'icon.svg', 'song.bin']);
export default {
  async fetch(req) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
    let f = new URL(req.url).pathname.slice(1) || 'index.html';
    if (!FILES.has(f)) return new Response('לא נמצא', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    const cf = { cacheEverything: true, cacheTtlByStatus: { '200-299': 31536000, '300-599': 0 } };
    let r;
    for (const base of [`https://raw.githubusercontent.com/${REPO}/${COMMIT}/${DIR}/`, `https://cdn.jsdelivr.net/gh/${REPO}@${COMMIT}/${DIR}/`]) {
      try { r = await fetch(base + f, { cf }); if (r.ok) break; } catch (e) { r = null; }
    }
    if (!r || !r.ok) return new Response('המשחק לא זמין כרגע, נסו שוב בעוד רגע', { status: 502, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    const h = new Headers({ 'content-type': TYPES[f.split('.').pop()], 'cache-control': f === 'index.html' || f === 'game.js' ? 'public, max-age=300' : 'public, max-age=604800', 'x-content-type-options': 'nosniff' });
    return new Response(r.body, { headers: h });
  },
};
