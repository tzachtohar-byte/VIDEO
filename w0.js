// העיר: רחובות, בניינים, ים, עצים, שלטים, אור ושעות היום
import * as T from 'three';
import { V3, clamp, lerp, smooth, rng, pick, imgTexture } from './core.js';
export const P = 64, N = 6, RW = 5.5, SW = 4, SIZE = P * N, SEA = -52;
const R = rng(2107);
const rr = (a, b) => a + R() * (b - a), rp = a => a[Math.floor(R() * a.length)];
export const MAP = [
  'RRPRHR',
  'RTRRRG',
  'RRSRRR',
  'PRRKRB',
  'RMRRRF',
  'RRRPRR'];
export const at = (i, j, dx = 0, dz = 0) => V3((i + .5) * P + dx, 0, (j + .5) * P + dz);
// נקודות ציון (הכניסות)
export const LM = {
  home: at(1, 3, 0, 26.5 - 1.5), taxi: at(1, 1, -8, 24), shop: at(2, 2, 0, 24.4), hall: at(4, 0, 0, 24.4), park: at(0, 3), park2: at(2, 0), market: at(1, 4), square: at(3, 3), football: at(5, 4),
  garage: at(5, 1, 0, 24), boutique: at(5, 3, 0, 24.4), kiosk: V3(-13, 0, 3.0 * P), beach: V3(-30, 0, 2.5 * P), pier: V3(-26, 0, 5.4 * P), park3: at(3, 5)
};
export const NAMES = { home: 'הבית', taxi: 'תחנת מוניות', shop: 'המספרה', hall: 'אולמי הרעש', park: 'גינת הדוד', market: 'השוק', square: 'הכיכר', football: 'המגרש', garage: 'המוסך', boutique: 'הבוטיק', kiosk: 'הקיוסק' };

// ---------- התנגשויות ----------
const CELL = 16, grid = new Map(); export const boxes = [];
const key = (i, k) => i * 4096 + k;
export function addBox(x0, x1, z0, z1, h = 99) {
  const b = { x0, x1, z0, z1, h }; boxes.push(b);
  for (let i = Math.floor((x0 - 3) / CELL); i <= Math.floor((x1 + 3) / CELL); i++) for (let k = Math.floor((z0 - 3) / CELL); k <= Math.floor((z1 + 3) / CELL); k++) { const q = key(i + 64, k + 64); if (!grid.has(q)) grid.set(q, []); grid.get(q).push(b); } return b;
}
export function near(x, z) { return grid.get(key(Math.floor(x / CELL) + 64, Math.floor(z / CELL) + 64)) || []; }
export function collide(p, r, y = 0) {
  let hit = false; p.x = clamp(p.x, SEA + r, SIZE + RW + SW - r + .5); p.z = clamp(p.z, -RW - SW + r - .5, SIZE + RW + SW - r + .5);
  for (let n = 0; n < 2; n++) for (const b of near(p.x, p.z)) {
    if (b.off || y > b.h - .1) continue; const cx = clamp(p.x, b.x0, b.x1), cz = clamp(p.z, b.z0, b.z1), dx = p.x - cx, dz = p.z - cz, d = dx * dx + dz * dz;
    if (d >= r * r) continue; hit = true;
    if (d > 1e-6) { const l = Math.sqrt(d); p.x = cx + dx / l * r; p.z = cz + dz / l * r; }
    else { const a = p.x - b.x0, c = b.x1 - p.x, e = p.z - b.z0, f = b.z1 - p.z, m = Math.min(a, c, e, f); if (m === a) p.x = b.x0 - r; else if (m === c) p.x = b.x1 + r; else if (m === e) p.z = b.z0 - r; else p.z = b.z1 + r; }
  } return hit;
}
export function blocked(x, y, z) { for (const b of near(x, z)) if (!b.off && b.h > 3 && y < b.h && x > b.x0 - .25 && x < b.x1 + .25 && z > b.z0 - .25 && z < b.z1 + .25) return true; return false; }
export function groundY(x, z) {
  if (x < -RW) { if (x > -19) return .14; return lerp(.14, -1.5, smooth(-19, SEA - 6, x)); }
  const dx = Math.abs(x - Math.round(clamp(x / P, 0, N)) * P), dz = Math.abs(z - Math.round(clamp(z / P, 0, N)) * P);
  if (dx < RW || dz < RW) return 0; return .14;
}

// ---------- בונה גאומטריה ----------
export class Q {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  quad(a, b, c, d, n, col, uv) { const k = this.p.length / 3; this.p.push(...a, ...b, ...c, ...d); for (let j = 0; j < 4; j++) { this.n.push(...n); this.c.push(col.r, col.g, col.b); } const t = uv || [0, 0, 1, 1]; this.u.push(t[0], t[1], t[2], t[1], t[2], t[3], t[0], t[3]); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  box(x, y, z, sx, sy, sz, col, ry = 0, top) {
    const X = sx / 2, Y = sy / 2, Z = sz / 2, c = Math.cos(ry), s = Math.sin(ry), w = (a, b, d) => [x + a * c + d * s, y + b, z - a * s + d * c], n = (a, b, d) => [a * c + d * s, b, -a * s + d * c];
    this.quad(w(-X, -Y, Z), w(X, -Y, Z), w(X, Y, Z), w(-X, Y, Z), n(0, 0, 1), col); this.quad(w(X, -Y, -Z), w(-X, -Y, -Z), w(-X, Y, -Z), w(X, Y, -Z), n(0, 0, -1), col);
    this.quad(w(X, -Y, Z), w(X, -Y, -Z), w(X, Y, -Z), w(X, Y, Z), n(1, 0, 0), col); this.quad(w(-X, -Y, -Z), w(-X, -Y, Z), w(-X, Y, Z), w(-X, Y, -Z), n(-1, 0, 0), col);
    this.quad(w(-X, Y, Z), w(X, Y, Z), w(X, Y, -Z), w(-X, Y, -Z), [0, 1, 0], top || col); if (y - Y > .3) this.quad(w(-X, -Y, -Z), w(X, -Y, -Z), w(X, -Y, Z), w(-X, -Y, Z), [0, -1, 0], col);
  }
  cyl(x, y, z, r, h, col, seg = 10, r2 = r) { for (let i = 0; i < seg; i++) { const a = i / seg * 6.2832, b = (i + 1) / seg * 6.2832, m = (a + b) / 2; this.quad([x + Math.cos(b) * r, y, z + Math.sin(b) * r], [x + Math.cos(a) * r, y, z + Math.sin(a) * r], [x + Math.cos(a) * r2, y + h, z + Math.sin(a) * r2], [x + Math.cos(b) * r2, y + h, z + Math.sin(b) * r2], [Math.cos(m), 0, Math.sin(m)], col); this.quad([x, y + h, z], [x + Math.cos(b) * r2, y + h, z + Math.sin(b) * r2], [x + Math.cos(a) * r2, y + h, z + Math.sin(a) * r2], [x, y + h, z], [0, 1, 0], col); } }
  flat(x0, x1, z0, z1, y, col, s = 0) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], col, s ? [x0 / s, -z1 / s, x1 / s, -z0 / s] : null); }
  mesh(mat, sh = true) { if (!this.i.length) return null; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeBoundingSphere(); const m = new T.Mesh(g, mat); m.castShadow = sh; m.receiveShadow = true; m.matrixAutoUpdate = false; return m; }
}
export const C = s => new T.Color(s), WHITE = C('#ffffff');
export const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
export const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };

// אטלס קירות 4×4: כל אריח הוא מפתח אחד בחזית
function wallAtlas() {
  const S = 256, day = document.createElement('canvas'), ngt = document.createElement('canvas'); day.width = day.height = ngt.width = ngt.height = S * 4; const g = day.getContext('2d'), e = ngt.getContext('2d'), r = rng(5); e.fillStyle = '#000'; e.fillRect(0, 0, S * 4, S * 4);
  const tile = (k, f) => { g.save(); e.save(); const x = k % 4 * S, y = Math.floor(k / 4) * S; for (const c of [g, e]) { c.beginPath(); c.rect(x, y, S, S); c.clip(); c.translate(x, y); } f(); g.restore(); e.restore(); };
  const wall = (b = '#f4f1ea') => { g.fillStyle = b; g.fillRect(0, 0, S, S); for (let i = 0; i < 260; i++) { g.fillStyle = r() < .5 ? 'rgba(90,75,55,.035)' : 'rgba(255,255,255,.06)'; const q = r() * 26 + 4; g.fillRect(r() * S, r() * S, q, q * r()); } for (let i = 0; i < 5; i++) { const x = r() * S, l = 40 + r() * 120, q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, 'rgba(70,58,42,.13)'); q.addColorStop(1, 'rgba(70,58,42,0)'); g.fillStyle = q; g.fillRect(x, 0, 3 + r() * 8, l); } };
  const win = (x, y, w, h, lit, o = {}) => {
    g.fillStyle = 'rgba(40,32,22,.35)'; g.fillRect(x - 5, y - 9, w + 10, h + 9); g.fillStyle = '#e9e6de'; g.fillRect(x - 6, y - 5, w + 12, h + 11); const q = g.createLinearGradient(x, y, x + w * .4, y + h); q.addColorStop(0, '#5d7688'); q.addColorStop(.5, '#2a3a46'); q.addColorStop(1, '#19232b'); g.fillStyle = q; g.fillRect(x, y, w, h);
    if (o.curt) { g.fillStyle = 'rgba(235,225,205,.75)'; g.fillRect(x, y, w * .28, h); g.fillRect(x + w * .8, y, w * .2, h); }
    g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(x + w * .1, y + h); g.lineTo(x + w * .5, y); g.lineTo(x + w * .7, y); g.lineTo(x + w * .3, y + h); g.fill(); g.fillStyle = '#e4e1d8'; g.fillRect(x + w / 2 - 3, y, 6, h);
    if (o.sh) { const s = h * o.sh; g.fillStyle = o.sc || '#d9d3c4'; g.fillRect(x, y, w, s); g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < s; i += 7) g.fillRect(x, y + i, w, 2); }
    g.fillStyle = '#cfc9bb'; g.fillRect(x - 10, y + h + 4, w + 20, 7); g.fillStyle = 'rgba(40,32,22,.28)'; g.fillRect(x - 8, y + h + 11, w + 16, 6);
    if (lit) { const k = o.sh || 0; e.fillStyle = lit; e.fillRect(x, y + h * k, w, h * (1 - k)); e.fillStyle = 'rgba(0,0,0,.6)'; e.fillRect(x + w / 2 - 3, y, 6, h); if (o.curt) { e.fillStyle = 'rgba(60,30,0,.35)'; e.fillRect(x, y, w * .28, h); } }
  };
  tile(0, () => { wall(); win(58, 62, 140, 122, '#ffcf87', { sh: .3 }); });
  tile(1, () => { wall(); win(50, 58, 156, 128, 0, { curt: 1 }); });
  tile(2, () => { wall(); win(58, 62, 140, 122, 0, { sh: 1 }); });
  tile(3, () => { wall(); win(34, 78, 92, 100, '#d9e8ff', { sh: .15 }); g.fillStyle = 'rgba(30,25,20,.3)'; g.fillRect(154, 128, 76, 54); g.fillStyle = '#e8e8e4'; g.fillRect(150, 120, 76, 54); g.fillStyle = '#6a6d70'; g.beginPath(); g.arc(178, 147, 21, 0, 7); g.fill(); g.strokeStyle = '#e8e8e4'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(178, 147, i * 4, 0, 7); g.stroke(); } g.fillStyle = '#b9b9b4'; g.fillRect(206, 126, 14, 42); });
  tile(4, () => { wall(); win(44, 40, 168, 206, '#ffd79a', { curt: 1 }); });
  tile(5, () => { wall(); });
  tile(6, () => { wall(); win(58, 56, 140, 118, '#ffe2b0', {}); for (let i = 0; i < 42; i++) { g.fillStyle = pick(['#3f7a33', '#57963f', '#2f6128', '#d8443c', '#e8b72c']); g.beginPath(); g.arc(56 + r() * 146, 184 + r() * 18, 5 + r() * 6, 0, 7); g.fill(); } g.fillStyle = '#9a5a3a'; g.fillRect(52, 198, 154, 14); });
  tile(7, () => { wall(); win(26, 66, 92, 116, 0, { sh: .55, sc: '#8fb0a4' }); win(142, 66, 92, 116, '#ffc46a', { sh: .2, sc: '#8fb0a4' }); });
  const shop = (lit, f) => { wall('#d8d2c6'); g.fillStyle = '#2b2a2a'; g.fillRect(8, 44, 240, 212); const q = g.createLinearGradient(0, 50, 200, 250); q.addColorStop(0, '#6f8794'); q.addColorStop(1, '#22303a'); g.fillStyle = q; g.fillRect(16, 52, 224, 196); f(); g.fillStyle = '#c9ccce'; g.fillRect(124, 52, 6, 196); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(30, 248); g.lineTo(100, 52); g.lineTo(140, 52); g.lineTo(70, 248); g.fill(); e.globalAlpha = .9; e.fillStyle = lit; e.fillRect(16, 52, 224, 196); e.globalAlpha = 1; };
  tile(8, () => shop('#ffdba6', () => { for (let y = 0; y < 3; y++) for (let i = 0; i < 11; i++) { g.fillStyle = pick(['#d8443c', '#e8b72c', '#2f8f80', '#f2eee4', '#5b4b9a', '#ef7a35']); g.fillRect(22 + i * 19.5, 92 + y * 52, 14, 34); } g.fillStyle = '#7a5a40'; for (let y = 0; y < 3; y++) g.fillRect(16, 126 + y * 52, 224, 6); }));
  tile(9, () => { wall('#d8d2c6'); g.fillStyle = '#8d9296'; g.fillRect(12, 40, 232, 216); g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 40; y < 256; y += 11) g.fillRect(12, y, 232, 3); g.font = '900 58px Shtak,sans-serif'; g.fillStyle = '#e23a6a'; g.save(); g.translate(128, 170); g.rotate(-.12); g.textAlign = 'center'; g.fillText('בלה', 0, 0); g.restore(); });
  tile(10, () => shop('#bfe6ff', () => { for (let i = 0; i < 3; i++) { const x = 46 + i * 80; g.fillStyle = pick(['#c2362e', '#1d9a86', '#5a3aa0', '#e8b72c']); g.beginPath(); g.moveTo(x - 20, 110); g.lineTo(x + 20, 110); g.lineTo(x + 26, 210); g.lineTo(x - 26, 210); g.fill(); g.fillStyle = '#e8d2bc'; g.beginPath(); g.arc(x, 94, 12, 0, 7); g.fill(); } }));
  tile(11, () => { wall('#e6e0d4'); g.fillStyle = '#6d4a30'; g.fillRect(74, 50, 108, 206); g.fillStyle = '#4c3220'; g.fillRect(82, 58, 92, 190); g.fillStyle = '#8fa3ad'; g.fillRect(92, 70, 72, 84); g.fillStyle = '#d8b24a'; g.fillRect(160, 164, 8, 24); e.fillStyle = '#ffce88'; e.fillRect(92, 70, 72, 84); });
  tile(12, () => { wall('#7a1420'); g.fillStyle = '#f0c24a'; g.fillRect(18, 30, 220, 226); const q = g.createLinearGradient(0, 40, 0, 256); q.addColorStop(0, '#6a2140'); q.addColorStop(1, '#2c0f22'); g.fillStyle = q; g.fillRect(28, 40, 200, 216); g.fillStyle = '#f0c24a'; g.fillRect(124, 40, 8, 216); g.fillRect(100, 140, 14, 44); g.fillRect(142, 140, 14, 44); e.fillStyle = '#ff8fb8'; e.fillRect(28, 40, 200, 216); });
  tile(13, () => shop('#fff0d0', () => { g.fillStyle = '#e9dfc9'; g.fillRect(16, 52, 224, 196); for (const x of [62, 190]) { g.fillStyle = '#c99a3a'; g.fillRect(x - 40, 66, 80, 86); g.fillStyle = '#a8c0c8'; g.fillRect(x - 32, 74, 64, 70); g.fillStyle = '#8c1620'; g.fillRect(x - 26, 160, 52, 70); g.fillRect(x - 14, 146, 28, 18); } }));
  tile(14, () => { wall('#c9c4b8'); g.fillStyle = '#3b5f8a'; g.fillRect(10, 30, 236, 226); g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 30; y < 256; y += 28) g.fillRect(10, y, 236, 4); });
  tile(15, () => wall('#e4ded2'));
  return [tex(day), tex(ngt)];
}
const tileUV = k => { const m = .004, x = k % 4 / 4, y = 1 - Math.floor(k / 4) / 4; return [x + m, y - .25 + m, x + .25 - m, y - m]; };
const SIGNS = [['מכולת השכונה', '#c5281c', '#fff'], ['פלאפל בשקט', '#f2b705', '#20150a'], ['קפה דממה', '#2b2320', '#f1dcb0'], ['נעלי הליכה מפה', '#1a7f70', '#fff'], ['ספרים בלחש', '#33407a', '#fff'], ['פיצוחי הפיצוץ', '#e2631f', '#fff'], ['מאפיית שששש', '#f1e4c8', '#7a2c12'], ['אופטיקה לא רואה', '#0e5f8a', '#fff'], ['מספרת השפם', '#7a0f18', '#ffd45e'], ['אולמי הרעש', '#5b1140', '#ffd45e'], ['בית ספר יסודי', '#f3efe2', '#2d4d7a'], ['פנימיית הגבעה', '#24435c', '#fff'], ['מוסך בום', '#274b78', '#fff'], ['חדר נגינה', '#2a1a12', '#ffcf7a'], ['נצרת עילית', '#1d5c3a', '#fff'], ['כביסה ושקט', '#6fb6d6', '#0d2c3a']];
function signAtlas() { return tex(cv(1024, 1024, (g, w, h) => { SIGNS.forEach(([t, b, f], i) => { const x = i % 2 * 512, y = Math.floor(i / 2) * 128; g.fillStyle = b; g.fillRect(x, y, 512, 128); g.strokeStyle = f; g.globalAlpha = .5; g.lineWidth = 5; g.strokeRect(x + 9, y + 9, 494, 110); g.globalAlpha = 1; g.fillStyle = f; g.font = '900 66px Shtak,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; let s = 66; while (g.measureText(t).width > 462) g.font = `900 ${--s}px Shtak,sans-serif`; g.fillText(t, x + 256, y + 68); }); })); }
const signUV = i => { const x = i % 2 / 2, y = 1 - Math.floor(i / 2) / 8; return [x + .002, y - .125 + .002, x + .498, y - .002]; };

export class World {
  constructor(scene, bare) {
    this.scene = scene; this.t = .32; const [wm, we] = wallAtlas();
    this.mWall = new T.MeshLambertMaterial({ map: wm, emissiveMap: we, emissive: '#ffffff', emissiveIntensity: 0, vertexColors: true });
    this.mSign = new T.MeshLambertMaterial({ map: signAtlas(), emissive: '#ffffff', emissiveIntensity: .12, vertexColors: true }); this.mSign.emissiveMap = this.mSign.map;
    this.mCol = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
    const nz = (b, n, a, sz) => tex(cv(256, 256, (g, w) => { g.fillStyle = b; g.fillRect(0, 0, w, w); for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * w, Math.random() * sz + 1, Math.random() * sz + 1); } }), true);
    this.mRoad = new T.MeshLambertMaterial({ map: nz('#6b6b70', 5200, .13, 2), vertexColors: true });
    this.mPave = new T.MeshLambertMaterial({ map: tex(cv(256, 256, (g, w) => { g.fillStyle = '#c9c0b0'; g.fillRect(0, 0, w, w); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const q = 188 + Math.random() * 24; g.fillStyle = `rgb(${q + 8},${q},${q - 14})`; g.fillRect(x * 64 + (y % 2) * 32 + 1.5, y * 64 + 1.5, 61, 61); if (y % 2) g.fillRect(1.5 - 32, y * 64 + 1.5, 61, 61); } for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(60,45,30,${Math.random() * .1})`; g.fillRect(Math.random() * w, Math.random() * w, 3, 3); } }), true), vertexColors: true });
    this.mGrass = new T.MeshLambertMaterial({ map: nz('#7fa457', 7000, .16, 3), vertexColors: true }); this.mSand = new T.MeshLambertMaterial({ map: nz('#ead3a2', 4200, .08, 3), vertexColors: true });
    this.chunks = new Map(); this.palms = []; this.trees = []; this.lamps = []; this.benches = []; this.parking = []; this.palettes = ['#fbf3e2', '#f3e2c4', '#fffaf0', '#eed3b4', '#f6e9d2', '#dfe6dd', '#f2d9cc', '#e6dcc8', '#fff4dc'];
    if (bare) return; this.buildGround(); this.buildCity(); this.buildSea(); this.flush(); this.buildPlants(); this.buildLamps(); this.buildSky(scene);
  }
  ch(x, z) { const k = Math.floor(x / (P * 2)) + ',' + Math.floor(z / (P * 2)); if (!this.chunks.has(k)) this.chunks.set(k, { wall: new Q, sign: new Q, col: new Q, pave: new Q, grass: new Q, road: new Q }); return this.chunks.get(k); }
  flush() { for (const c of this.chunks.values()) { for (const [q, m, s] of [[c.wall, this.mWall, true], [c.sign, this.mSign, false], [c.col, this.mCol, true], [c.pave, this.mPave, false], [c.grass, this.mGrass, false], [c.road, this.mRoad, false]]) { const o = q.mesh(m, s); if (o) this.scene.add(o); } } this.chunks.clear(); }

  buildGround() {
    const w = WHITE, line = C('#e9e6da'), yel = C('#e9c23a'), curb = C('#f1efe8'), red = C('#c0392b');
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      const x = i * P, z = j * P, c = this.ch(clamp(x, 0, SIZE - 1), clamp(z, 0, SIZE - 1)); c.road.flat(x - RW, x + RW, z - RW, z + RW, 0, w, 8);
      if (i < N) { c.road.flat(x + RW, x + P - RW, z - RW, z + RW, 0, w, 8); for (let q = RW + 5; q < P - RW - 5; q += 5) c.col.flat(x + q, x + q + 2.4, z - .08, z + .08, .012, line); }
      if (j < N) { c.road.flat(x - RW, x + RW, z + RW, z + P - RW, 0, w, 8); for (let q = RW + 5; q < P - RW - 5; q += 5) c.col.flat(x - .08, x + .08, z + q, z + q + 2.4, .012, line); }
      // מעברי חצייה
      for (let q = -RW + .6; q < RW - .4; q += 1.15) { if (i < N) c.col.flat(x + RW + .6, x + RW + 3.2, z + q, z + q + .6, .014, line); if (i > 0) c.col.flat(x - RW - 3.2, x - RW - .6, z + q, z + q + .6, .014, line); if (j < N) c.col.flat(x + q, x + q + .6, z + RW + .6, z + RW + 3.2, .014, line); if (j > 0) c.col.flat(x + q, x + q + .6, z - RW - 3.2, z - RW - .6, .014, line); }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x0 = i * P + RW, x1 = (i + 1) * P - RW, z0 = j * P + RW, z1 = (j + 1) * P - RW, c = this.ch(x0, z0), h = .14; c.pave.flat(x0, x1, z0, z1, h, w, 3);
      const side = (a, b, n) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.round(L / 2); for (let q = 0; q < k; q++) { const s = q / k, e = (q + 1) / k, p = [lerp(a[0], b[0], s), lerp(a[1], b[1], s)], r = [lerp(a[0], b[0], e), lerp(a[1], b[1], e)], cc = (i + j) % 3 === 0 ? (q % 2 ? red : curb) : (q % 2 ? C('#3d6fb0') : curb); c.col.quad([p[0], 0, p[1]], [r[0], 0, r[1]], [r[0], h + .004, r[1]], [p[0], h + .004, p[1]], n, cc); c.col.quad([p[0], h + .004, p[1]], [r[0], h + .004, r[1]], [r[0] - n[0] * .22, h + .004, r[1] - n[2] * .22], [p[0] - n[0] * .22, h + .004, p[1] - n[2] * .22], [0, 1, 0], cc); } };
      side([x0, z1], [x1, z1], [0, 0, 1]); side([x1, z1], [x1, z0], [1, 0, 0]); side([x1, z0], [x0, z0], [0, 0, -1]); side([x0, z0], [x0, z1], [-1, 0, 0]);
    }
    // שוליים חיצוניים + שורת בניינים שסוגרת את העיר
    const c = this.ch(1, 1); c.pave.flat(-RW, SIZE + 40, -40, -RW, .14, w, 3);
    for (let q = 0; q < N; q++) { this.ch(SIZE - 1, q * P + 1).pave.flat(SIZE + RW, SIZE + 40, q * P - RW, (q + 1) * P - RW, .14, w, 3); this.ch(q * P + 1, SIZE - 1).pave.flat(q * P - RW, (q + 1) * P + (q === N - 1 ? 40 : -RW), SIZE + RW, SIZE + 40, .14, w, 3); }
    let x = -4; while (x < SIZE + 8) { const d = rr(15, 23); this.building(x + d / 2, -RW - SW - 7.5, d - .3, 14, 3 + Math.floor(R() * 4), rp(this.palettes), { sides: 'S', shop: R() < .7 }); this.building(x + d / 2, SIZE + RW + SW + 7.5, d - .3, 14, 3 + Math.floor(R() * 4), rp(this.palettes), { sides: 'N', shop: R() < .7 }); x += d; }
    let z = -4; while (z < SIZE + 8) { const d = rr(15, 23); this.building(SIZE + RW + SW + 7.5, z + d / 2, 14, d - .3, 3 + Math.floor(R() * 4), rp(this.palettes), { sides: 'W', shop: R() < .7 }); z += d; }
  }

  building(x, z, w, d, fl, tint, o = {}) {
    const c = this.ch(clamp(x, 0, SIZE - 1), clamp(z, 0, SIZE - 1)), H = 3.15, h = fl * H + .2, t = C(tint), sides = o.sides || 'NSEW', y0 = .14, wh = C('#f7f3ea'), dk = C(tint).multiplyScalar(.82), theme = R(), accent = C(rp(['#1c8f7d', '#c5402c', '#e2a11f', '#5a4a9c', '#d8cdb6', '#2f6f9f']));
    if (!o.nocol) (globalThis.NOBOX||addBox)(x - w / 2, x + w / 2, z - d / 2, z + d / 2, h + 1);
    const faces = [['S', [x - w / 2, z + d / 2], [1, 0], [0, 1], w], ['E', [x + w / 2, z + d / 2], [0, -1], [1, 0], d], ['N', [x + w / 2, z - d / 2], [-1, 0], [0, -1], w], ['W', [x - w / 2, z - d / 2], [0, 1], [-1, 0], d]];
    for (const [nm, a, dir, n, L] of faces) {
      const front = sides.includes(nm), bays = Math.max(1, Math.round(L / 3.3)), bw = L / bays, N3 = [n[0], 0, n[1]], pt = (s, y, off = 0) => [a[0] + dir[0] * s + n[0] * off, y, a[1] + dir[1] * s + n[1] * off];
      if (!front) { c.wall.quad(pt(0, y0), pt(L, y0), pt(L, y0 + h), pt(0, y0 + h), N3, t, tileUV(15)); continue; }
      const ent = Math.floor(R() * bays), bal = o.bal === false ? 0 : R() < .72, bs = Math.floor(R() * Math.max(1, bays - 2)), bl = Math.min(bays, 2 + Math.floor(R() * 2));
      for (let f = 0; f < fl; f++) for (let b = 0; b < bays; b++) {
        const y = y0 + f * H + (f ? .2 : 0), yy = y0 + (f + 1) * H + .2; let k;
        if (f === 0) k = o.tile0 !== undefined && (nm === (o.main || 'S')) ? (b === ent ? 11 : o.tile0) : o.shop ? (b === ent ? 11 : rp([8, 8, 10, 9])) : (b === ent ? 11 : rp([0, 2, 5, 3])); else if (bal && b >= bs && b < bs + bl) k = b % 2 ? 1 : 4; else k = theme < .5 ? rp([0, 0, 1, 2, 7, 6]) : rp([3, 7, 0, 1, 2, 6]);
        c.wall.quad(pt(b * bw, y), pt((b + 1) * bw, y), pt((b + 1) * bw, yy), pt(b * bw, yy), N3, f === 0 && o.t0 ? C(o.t0) : t, tileUV(k));
      }
      // מרפסות באוהאוס
      if (bal) for (let f = 1; f < fl; f++) {
        const y = y0 + f * H + .2, sh = f % 2 && theme > .6 ? 1 : 0, s0 = clamp(bs + sh, 0, bays - bl) * bw + .12, s1 = s0 + bl * bw - .24, m = pt((s0 + s1) / 2, 0, .72), ry = Math.atan2(n[0], n[1]), W = s1 - s0; c.col.box(m[0], y - .02, m[2], W, .16, 1.44, wh, ry); const q = pt((s0 + s1) / 2, 0, 1.38);
        c.col.box(q[0], y + .52, q[2], W, .92, .12, f % 2 ? t : wh, ry); for (const s of [s0 + .06, s1 - .06]) { const e = pt(s, 0, .7); c.col.box(e[0], y + .52, e[2], .12, .92, 1.3, dk, ry); }
      }
      // סוכך ושלט
      if (f0(o, nm)) {
        const s0 = .5, s1 = L - .5, y = y0 + 2.75; const st = Math.max(2, Math.round((s1 - s0) / .9)); for (let i = 0; i < st; i++) { const p = lerp(s0, s1, i / st), q = lerp(s0, s1, (i + 1) / st); c.col.quad(pt(p, y - .55, 1.5), pt(q, y - .55, 1.5), pt(q, y, .03), pt(p, y, .03), [n[0] * .35, .9, n[1] * .35], i % 2 ? wh : accent); }
        const si = o.sign !== undefined ? o.sign : rp([0, 1, 2, 3, 4, 5, 6, 7, 15]), m = L / 2, sw = Math.min(L - 1, o.sign !== undefined ? 11 : 6.4), sh = sw / 4, yb = y0 + (o.sign !== undefined ? 3.2 : 2.9); c.sign.quad(pt(m - sw / 2, yb, .22), pt(m + sw / 2, yb, .22), pt(m + sw / 2, yb + sh, .22), pt(m - sw / 2, yb + sh, .22), N3, WHITE, signUV(si));
      }
    }
    // גג: מעקה, דודי שמש, אנטנות
    c.col.flat(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y0 + h, C('#cfcabd')); for (const [sx, sz, px, pz] of [[w, .22, 0, d / 2 - .11], [w, .22, 0, -d / 2 + .11], [.22, d, w / 2 - .11, 0], [.22, d, -w / 2 + .11, 0]]) c.col.box(x + px, y0 + h + .4, z + pz, sx, .8, sz, t);
    const nk = 2 + Math.floor(R() * 4); for (let i = 0; i < nk; i++) { const a = x + rr(-.36, .36) * w, b = z + rr(-.36, .36) * d, y = y0 + h; c.col.box(a, y + 1.25, b, 1.5, .55, .55, wh); c.col.box(a, y + .5, b, .1, 1, .1, C('#777')); c.col.quad([a - .8, y + .15, b + 1.7], [a + .8, y + .15, b + 1.7], [a + .8, y + .95, b + .4], [a - .8, y + .95, b + .4], [0, .85, .5], C('#1b2a3d')); }
    if (R() < .5) c.col.box(x + rr(-.3, .3) * w, y0 + h + 1.4, z + rr(-.3, .3) * d, 2.6, 2.8, 2.6, t);
  }

  buildCity() {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const t = MAP[j][i], o = at(i, j), c = this.ch(o.x, o.z), I = 22.5; // חצי רוחב פנימי
      // עצים ופנסים לאורך המדרכות
      for (const s of [-1, 1]) for (let q = -20; q <= 20; q += 10) { const a = (q / 10 + i + j) & 1; const e = 26.5 - 1, open = s > 0 && ('STBHG'.includes(t) || (i === 1 && j === 3)) && Math.abs(q) < 15; if (!open) (a ? this.palms : this.trees).push([o.x + q, o.z + s * e]); (a ? this.trees : this.palms).push([o.x + s * e, o.z + q + 4]); }
      for (const [a, b, r] of [[-15, 26, 0], [15, -26, Math.PI], [26, 9, Math.PI / 2], [-26, -11, -Math.PI / 2]]) this.lamps.push([o.x + a, o.z + b, r]);
      if ('STBHG'.includes(t)) this.parking.push([o.x - 26.5 - 1.0, o.z - 8, Math.PI]); else if (i % 2 === j % 2) this.parking.push([o.x - 6, o.z + 26.5 + 1.0, Math.PI / 2]); else this.parking.push([o.x + 26.5 + 1.0, o.z + 8, 0]);
      if (t === 'R' || t === 'S' || t === 'B' || t === 'G') {
        const g = 1.6; const lay = R() < .5 ? [[-1, -1], [1, -1], [-1, 1], [1, 1]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]]; c.grass.flat(o.x - I + 2, o.x + I - 2, o.z - I + 2, o.z + I - 2, .15, C('#d8e6b8'), 6);
        const cut = rr(-4, 4), cz = rr(-3, 3); for (const [sx, sz] of lay) { const x0 = sx < 0 ? -I : cut + g, x1 = sx < 0 ? cut - g : I, z0 = sz < 0 ? -I : cz + g, z1 = sz < 0 ? cz - g : I; const sp = {}; let S = (sz > 0 ? 'S' : 'N') + (sx > 0 ? 'E' : 'W'); let fl = 3 + Math.floor(R() * 4); if ((t === 'S' || t === 'B' || t === 'G') && sz > 0) { if (sx > 0) continue; const q = { S: [13, 8, '#efe6d2'], B: [10, 11, '#22252a'], G: [14, 12, '#c9cfd4'] }[t]; this.building(o.x, o.z + (z0 + I) / 2, I * 2, I - z0, t === 'G' ? 1 : 3, rp(this.palettes), { sides: 'NSEW', tile0: q[0], sign: q[1], main: 'S', shop: 1, t0: t === 'B' ? '#d8d2cc' : undefined }); continue; } this.building(o.x + (x0 + x1) / 2, o.z + (z0 + z1) / 2, x1 - x0, z1 - z0, fl, rp(this.palettes), { sides: S, shop: R() < .62, ...sp }); }
      }
      if (t === 'P') { c.grass.flat(o.x - I, o.x + I, o.z - I, o.z + I, .155, WHITE, 7); for (const a of [0, 1]) a ? c.pave.flat(o.x - 1.6, o.x + 1.6, o.z - I, o.z + I, .165, WHITE, 3) : c.pave.flat(o.x - I, o.x + I, o.z - 1.6, o.z + 1.6, .163, WHITE, 3); for (let k = 0; k < 16; k++) { const a = rr(-20, 20), b = rr(-20, 20); if (Math.abs(a) < 3 || Math.abs(b) < 3) continue; this.trees.push([o.x + a, o.z + b, rr(1, 1.6)]); } for (const [a, b, r] of [[4, 2.4, 0], [-5, 2.4, 0], [2.4, -7, Math.PI / 2], [-12, -2.4, Math.PI]]) this.bench(c, o.x + a, o.z + b, r); this.playground(c, o.x + 11, o.z + 11); }
      if (t === 'K') { c.pave.flat(o.x - I, o.x + I, o.z - I, o.z + I, .16, C('#fff1d8'), 5); const b = C('#efe6d4'); c.col.cyl(o.x, .16, o.z, 5.4, .7, b, 28); c.col.cyl(o.x, .5, o.z, 5.0, .4, C('#3fb3c9'), 28); c.col.cyl(o.x, .16, o.z, 1.1, 2.2, b, 16, .7); c.col.cyl(o.x, 2.3, o.z, 2.3, .3, C('#e2562c'), 20, 2.6); (globalThis.NOBOX||addBox)(o.x - 4.6, o.x + 4.6, o.z - 4.6, o.z + 4.6, 1.2); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; this.bench(c, o.x + Math.cos(a) * 9.5, o.z + Math.sin(a) * 9.5, Math.PI / 2 - a); this.palms.push([o.x + Math.cos(a + .39) * 15, o.z + Math.sin(a + .39) * 15, 1.15]); } this.fountain = V3(o.x, 2.6, o.z); }
      if (t === 'T') { c.road.flat(o.x - I, o.x + I, o.z - 2, o.z + I + 4, .15, C('#e8e8ea'), 8); this.building(o.x, o.z - 13, I * 2, 19, 3, '#f7e7bb', { sides: 'NSEW', tile0: 8, sign: 10, main: 'S', shop: 1 }); for (let k = 0; k < 5; k++) c.col.flat(o.x - 16 + k * 8 - .08, o.x - 16 + k * 8 + .08, o.z + 6, o.z + 14, .165, C('#f7c812')); }
      if (t === 'H') { this.building(o.x, o.z - 2, I * 2 - 4, 34, 3, '#c9607e', { sides: 'NSEW', tile0: 12, sign: 9, main: 'S', shop: 1, bal: false, t0: '#ffffff' }); for (let k = 0; k < 6; k++) { c.col.flat(o.x - 2.2, o.x + 2.2, o.z + 15.5, o.z + 26, .17, C('#a3101f')); c.col.cyl(o.x + (k % 2 ? 2.8 : -2.8), .14, o.z + 17 + Math.floor(k / 2) * 3.6, .08, 1, C('#f0c24a'), 8); } }
      if (t === 'M') { c.pave.flat(o.x - I, o.x + I, o.z - I, o.z + I, .16, C('#f0dcc0'), 4); const col = ['#c5402c', '#2f7a34', '#e2a11f', '#1c7f8f']; let q = 0; for (const a of [-14, -4.6, 4.6, 14]) for (const b of [-15, -5, 5, 15]) this.stall(c, o.x + a, o.z + b, C(col[q++ % 4])); c.sign.quad([o.x - 6, 3.4, o.z + I], [o.x + 6, 3.4, o.z + I], [o.x + 6, 6.4, o.z + I], [o.x - 6, 6.4, o.z + I], [0, 0, 1], WHITE, signUV(14)); c.sign.quad([o.x + 6, 3.4, o.z + I - .1], [o.x - 6, 3.4, o.z + I - .1], [o.x - 6, 6.4, o.z + I - .1], [o.x + 6, 6.4, o.z + I - .1], [0, 0, -1], WHITE, signUV(14)); for (const a of [-6, 6]) c.col.box(o.x + a, 3.2, o.z + I, .22, 6.4, .22, C('#7a5a40')); }
      if (t === 'F') { c.grass.flat(o.x - I, o.x + I, o.z - I, o.z + I, .16, C('#c9ecb0'), 9); const l = C('#ffffff'), L = (a, b, d, e) => c.col.flat(o.x + a, o.x + b, o.z + d, o.z + e, .172, l); L(-15, 15, -20, -19.85); L(-15, 15, 19.85, 20); L(-15, -14.85, -20, 20); L(14.85, 15, -20, 20); L(-15, 15, -.08, .08); for (const s of [-1, 1]) { for (const a of [-3, 3]) c.col.box(o.x + a, 1.25, o.z + s * 20, .12, 2.5, .12, l); c.col.box(o.x, 2.5, o.z + s * 20, 6.12, .12, .12, l); L(-6, 6, s * 15 - .06, s * 15 + .06); for (let k = 0; k <= 12; k++) c.col.box(o.x - 3 + k * .5, 1.25, o.z + s * 21.2, .02, 2.5, .02, C('#e8e8e8')); for (let k = 0; k <= 5; k++) c.col.box(o.x, k * .5, o.z + s * 21.2, 6, .02, .02, C('#e8e8e8')); } }
    }
  }
  bench(c, x, z, r) { const w = C('#9a6a3c'), m = C('#3a3f44'), f = (a, y, b, sx, sy, sz, q) => c.col.box(x + a * Math.cos(r) + b * Math.sin(r), y, z - a * Math.sin(r) + b * Math.cos(r), sx, sy, sz, q, r); for (const b of [-.18, 0, .18]) f(0, .6, b, 1.8, .06, .14, w); for (const y of [.82, 1.0]) f(0, y, .28, 1.8, .14, .05, w); for (const a of [-.75, .75]) f(a, .36, 0, .08, .46, .5, m); this.benches.push([x, z, r]); (globalThis.NOBOX||addBox)(x - .7, x + .7, z - .7, z + .7, .9); }
  playground(c, x, z) { const r = C('#d8443c'), y = C('#f2b705'), b = C('#2f7fb0'); c.col.cyl(x, .16, z, 5, .02, C('#e2b98a'), 20); for (const [a, d] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.col.box(x + a, 1.4, z + d, .14, 2.6, .14, b); c.col.box(x, 1.5, z, 2.2, .12, 2.2, y); c.col.quad([x - .6, .25, z + 4], [x + .6, .25, z + 4], [x + .6, 1.6, z + 1.1], [x - .6, 1.6, z + 1.1], [0, .8, .5], r); c.col.quad([x - 1.4, 2.7, z + 1.4], [x + 1.4, 2.7, z + 1.4], [x, 3.7, z], [x, 3.7, z], [0, .7, .7], r); c.col.quad([x + 1.4, 2.7, z - 1.4], [x - 1.4, 2.7, z - 1.4], [x, 3.7, z], [x, 3.7, z], [0, .7, -.7], r); c.col.quad([x + 1.4, 2.7, z + 1.4], [x + 1.4, 2.7, z - 1.4], [x, 3.7, z], [x, 3.7, z], [.7, .7, 0], r); c.col.quad([x - 1.4, 2.7, z - 1.4], [x - 1.4, 2.7, z + 1.4], [x, 3.7, z], [x, 3.7, z], [-.7, .7, 0], r); (globalThis.NOBOX||addBox)(x - 1.2, x + 1.2, z - 1.2, z + 1.2, 1.5); }
  stall(c, x, z, col) {
    const w = C('#8a6440'), W = C('#fff8ea'); c.col.box(x, .6, z, 4.4, .9, 1.8, w); (globalThis.NOBOX||addBox)(x - 2.2, x + 2.2, z - .9, z + .9, 1.1); for (const a of [-2.1, 2.1]) for (const b of [-.9, .9]) c.col.box(x + a, 1.5, z + b, .08, 2.8, .08, C('#666')); for (let i = 0; i < 8; i++) { const a = x - 2.6 + i * .65; c.col.quad([a, 2.5, z + 1.7], [a + .65, 2.5, z + 1.7], [a + .65, 3.1, z], [a, 3.1, z], [0, .9, .35], i % 2 ? col : W); c.col.quad([a + .65, 2.5, z - 1.7], [a, 2.5, z - 1.7], [a, 3.1, z], [a + .65, 3.1, z], [0, .9, -.35], i % 2 ? col : W); }
    const fr = ['#f4cf1f', '#e2532a', '#5f9a35', '#8a2f62', '#f29a1f']; for (let i = 0; i < 5; i++) { const q = C(fr[Math.floor(R() * 5)]), a = x - 1.7 + i * .85; c.col.box(a, 1.12, z, .78, .16, 1.6, C('#a87f55')); for (let k = 0; k < 9; k++) c.col.box(a + (k % 3 - 1) * .23, 1.26, z + (Math.floor(k / 3) - 1) * .48, .18, .16, .2, q, k); }
  }

  buildSea() {
    const q = new Q, w = WHITE, xs = [-19, -26, -34, -42, -50, -62]; for (let k = -2; k < N + 2; k++) { const z0 = k * P, z1 = z0 + P; for (let i = 0; i < 5; i++) { const a = xs[i + 1], b = xs[i], ya = lerp(.14, -1.5, smooth(-19, SEA - 6, a)), yb = lerp(.14, -1.5, smooth(-19, SEA - 6, b)); q.quad([a, ya, z1], [b, yb, z1], [b, yb, z0], [a, ya, z0], [0, 1, 0], w, [a / 6, -z1 / 6, b / 6, -z0 / 6]); } } this.scene.add(q.mesh(this.mSand, false));
    for (let k = -1; k < N + 1; k++) { const c = this.ch(1, clamp(k * P, 0, SIZE - 1)); c.pave.flat(-19, -RW, k * P - (k < 0 ? 40 : 0), (k + 1) * P, .14, C('#ffe9cc'), 5); for (let z = k * P; z < (k + 1) * P; z += 2) { const cc = (z / 2 & 1) ? C('#3d6fb0') : C('#f1efe8'); c.col.quad([-RW, 0, z + 2], [-RW, 0, z], [-RW, .144, z], [-RW, .144, z + 2], [1, 0, 0], cc); } if (k >= 0 && k < N) for (let z = 6; z < P; z += 13) { this.palms.push([-9, k * P + z, 1.1]); if ((z - 6) % 26 === 0) { this.lamps.push([-8, k * P + z + 6, Math.PI / 2]); this.bench(c, -17, k * P + z + 4, Math.PI / 2); } } }
    const c = this.ch(1, 3 * P); const k = LM.kiosk, u = C('#1c8f9a'), W = C('#fffaf0'); c.col.box(k.x, 1.4, k.z, 4, 2.6, 3, u); c.col.box(k.x + 2.06, 1.75, k.z, .1, 1.1, 2.4, C('#20313a')); c.col.box(k.x + 2.3, 1.15, k.z, .6, .08, 2.6, W); c.col.box(k.x, 2.8, k.z, 5, .2, 4, W); c.sign.quad([k.x + 2.12, 2.9, k.z + 2], [k.x + 2.12, 2.9, k.z - 2], [k.x + 2.12, 3.9, k.z - 2], [k.x + 2.12, 3.9, k.z + 2], [1, 0, 0], WHITE, signUV(13)); (globalThis.NOBOX||addBox)(k.x - 2, k.x + 2.1, k.z - 1.5, k.z + 1.5, 3); LM.kioskF = V3(k.x + 3.4, 0, k.z);
    // שמשיות, מציל, מזח
    const cs = ['#e2532a', '#1c8f7d', '#f2b705', '#d8443c', '#5a4a9c']; for (let i = 0; i < 26; i++) { const x = rr(-36, -24), z = 14 + i * 14 + rr(-3, 3), y = groundY(x, z), q = C(cs[i % 5]); c.col.cyl(x, y, z, .04, 2.2, W, 5); for (let s = 0; s < 8; s++) { const a = s / 8 * 6.283, b = (s + 1) / 8 * 6.283; c.col.quad([x + Math.cos(b) * 1.5, y + 1.95, z + Math.sin(b) * 1.5], [x + Math.cos(a) * 1.5, y + 1.95, z + Math.sin(a) * 1.5], [x, y + 2.45, z], [x, y + 2.45, z], [0, 1, 0], s % 2 ? q : W); } c.col.box(x + 1.4, y + .3, z + .3, .7, .1, 1.9, W, .3); }
    for (const z of [2.5 * P + 20, 4.6 * P]) { const x = -33, y = groundY(x, z); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.col.box(x + a, y + 1.3, z + b, .14, 2.8, .14, C('#a87f55')); c.col.box(x, y + 3.4, z, 2.6, 1.6, 2.6, C('#f2e6c8')); c.col.box(x, y + 4.35, z, 3.2, .16, 3.2, C('#c5402c')); (globalThis.NOBOX||addBox)(x - 1.1, x + 1.1, z - 1.1, z + 1.1, 5); }
    this.water = new T.Mesh(new T.PlaneGeometry(700, 900, 70, 90), new T.ShaderMaterial({ fog: false, transparent: true, uniforms: { t: { value: 0 }, sun: { value: V3(0, 1, 0) }, sky: { value: C('#8fc4ea') }, fogC: { value: C('#cfe0ea') }, k: { value: 1 } }, vertexShader: 'uniform float t;varying vec3 w;varying float d;void main(){vec4 p=modelMatrix*vec4(position,1.);p.y+=sin(p.x*.18+t*1.1)*.09+sin(p.z*.11+t*.7)*.07;w=p.xyz;vec4 v=viewMatrix*p;d=-v.z;gl_Position=projectionMatrix*v;}', fragmentShader: `uniform float t,k;uniform vec3 sun,sky,fogC;varying vec3 w;varying float d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float q(vec2 p){return n(p*.55+vec2(t*.35,t*.2))*.6+n(p*1.4-vec2(t*.5,t*.3))*.3+n(p*3.1+t*.6)*.14;}void main(){float e=.12;vec3 N=normalize(vec3(q(w.xz)-q(w.xz+vec2(e,0)),e*1.6,q(w.xz)-q(w.xz+vec2(0,e))));vec3 V=normalize(cameraPosition-w);float f=.04+.96*pow(1.-max(dot(N,V),0.),4.);float dp=smoothstep(-30.,-110.,w.x);vec3 c=mix(vec3(.10,.52,.54),vec3(.015,.14,.28),dp)*k;c=mix(c,sky,f*.75);float s=pow(max(dot(reflect(-V,N),sun),0.),160.);c+=vec3(1.,.9,.7)*s*1.6*k;float sh=w.x+42.+sin(w.z*.12+t*.5)*2.2+q(w.xz*.7)*3.;float fo=smoothstep(3.2,.0,abs(sh))*.75+smoothstep(1.6,.0,abs(sh+9.+sin(t*.4)*2.))*.4;c=mix(c,vec3(.97)*mix(.25,1.,k),fo*smoothstep(.3,.62,q(w.xz*2.)));c=mix(c,fogC,smoothstep(120.,420.,d));gl_FragColor=vec4(c,mix(.55,.96,smoothstep(-39.,-52.,w.x)));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); this.water.rotation.x = -Math.PI / 2; this.water.position.set(-350 - 36, -.62, SIZE / 2); this.scene.add(this.water);
  }

  buildPlants() {
    const r = rng(77), inst = (geo, mat, list, f, sh = true) => { const by = new Map(); for (const p of list) { const k = Math.floor((p[0] + 40) / 130) + ',' + Math.floor(p[1] / 130); if (!by.has(k)) by.set(k, []); by.get(k).push(p); } const m4 = new T.Matrix4; for (const l of by.values()) { const m = new T.InstancedMesh(geo, mat, l.length); l.forEach((p, i) => { f(m4, p); m.setMatrixAt(i, m4); }); m.computeBoundingSphere(); m.castShadow = sh; m.receiveShadow = false; this.scene.add(m); } };
    // כף דקל וענף עלים כטקסטורות שקופות
    const frond = tex(cv(128, 512, (g) => { g.lineCap = 'round'; for (let i = 0; i < 74; i++) { const y = 16 + i * 6.5, l = 60 * Math.sin(Math.PI * clamp((i + 5) / 80)) + 3; for (const s of [-1, 1]) { g.strokeStyle = pick(['#4f7a34', '#5d8c3a', '#3f6a2c', '#6f9a44']); g.lineWidth = 3.6; g.beginPath(); g.moveTo(64, y + 14); g.quadraticCurveTo(64 + s * l * .5, y, 64 + s * l, y - 12); g.stroke(); } } g.strokeStyle = '#8a9a50'; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 512); g.stroke(); }));
    const leaves = tex(cv(256, 256, g => { for (let i = 0; i < 520; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 104, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d; g.fillStyle = pick(['#4b7a30', '#5b8c3a', '#3c6627', '#6c9c46', '#2f5420']); g.save(); g.translate(x, y); g.rotate(r() * 6.3); g.beginPath(); g.ellipse(0, 0, 13, 5.5, 0, 0, 7); g.fill(); g.restore(); } }));
    const lm = (m, c = '#ffffff') => new T.MeshLambertMaterial({ map: m, alphaTest: .45, side: T.DoubleSide, color: c }); this.mFrond = lm(frond, '#e8f0c8'); this.mLeaf = lm(leaves, '#f0f6d8');
    const q = new Q; for (let i = 0; i < 17; i++) { const a = i / 17 * 6.283 * 2.02, el = i < 9 ? .15 + r() * .35 : .7 + r() * .5, L = 2.9 + r() * .7; let pr = null; for (let j = 0; j <= 5; j++) { const t = j / 5, rad = L * t * Math.cos(el * (1 - t * .5)), y = 7.5 + L * t * Math.sin(el) - 2.3 * t * t, w = .62, c = Math.cos(a), s = Math.sin(a), p = [[c * rad - s * w, y - .22, s * rad + c * w], [c * rad, y, s * rad], [c * rad + s * w, y - .22, s * rad - c * w]]; if (pr) { const v0 = (j - 1) / 5, v1 = t; q.quad(pr[0], pr[1], p[1], p[0], [c * .3, .9, s * .3], WHITE, [0, v0, .5, v1]); q.quad(pr[1], pr[2], p[2], p[1], [c * .3, .9, s * .3], WHITE, [.5, v0, 1, v1]); } pr = p; } }
    const cg = q.mesh(this.mFrond).geometry, tk = new Q; for (let i = 0; i < 8; i++) { const f = k => .3 * Math.sin(k * .5) * k / 8; const y0 = i * 7.55 / 8, y1 = (i + 1) * 7.55 / 8, R0 = .24 - i * .008, cc = C(i % 2 ? '#8a6e50' : '#7a6046'); for (let s = 0; s < 7; s++) { const a = s / 7 * 6.283, b = (s + 1) / 7 * 6.283, m = (a + b) / 2, x0 = f(i) - f(8), x1 = f(i + 1) - f(8); tk.quad([x0 + Math.cos(b) * R0 * 1.12, y0, Math.sin(b) * R0 * 1.12], [x0 + Math.cos(a) * R0 * 1.12, y0, Math.sin(a) * R0 * 1.12], [x1 + Math.cos(a) * R0 * .9, y1, Math.sin(a) * R0 * .9], [x1 + Math.cos(b) * R0 * .9, y1, Math.sin(b) * R0 * .9], [Math.cos(m), 0, Math.sin(m)], cc); } }
    const pose = (m, p) => { const s = (p[2] || 1) * (.86 + r() * .3); m.compose(V3(p[0], groundY(p[0], p[1]), p[1]), new T.Quaternion().setFromAxisAngle(V3(0, 1, 0), r() * 6.283), V3(s, s, s)); };
    let cache = new Map(); const same = (m, p) => { const k = p[0] + ',' + p[1]; if (!cache.has(k)) { pose(m, p); cache.set(k, m.clone()); } else m.copy(cache.get(k)); };
    inst(cg, this.mFrond, this.palms, same); inst(tk.mesh(this.mCol).geometry, this.mCol, this.palms, same); for (const p of this.palms) (globalThis.NOBOX||addBox)(p[0] - .25, p[0] + .25, p[1] - .25, p[1] + .25, 3);
    const lq = new Q, tt = new Q; tt.cyl(0, 0, 0, .17, 2.5, C('#6d5a48'), 7, .12); for (let i = 0; i < 20; i++) { const a = r() * 6.283, h = r(), d = Math.sqrt(1 - Math.pow(h * 2 - 1, 2)) * 1.05, c = [Math.cos(a) * d, 3.0 + h * 1.7, Math.sin(a) * d], s = 1.0 + r() * .35, u = V3(r() - .5, r() - .5, r() - .5).normalize(), v = V3(r() - .5, r() - .5, r() - .5).cross(u).normalize(), n = V3(c[0], c[1] - 3.2, c[2]).normalize(), k = (x, y) => [c[0] + u.x * x + v.x * y, c[1] + u.y * x + v.y * y, c[2] + u.z * x + v.z * y]; lq.quad(k(-s, -s), k(s, -s), k(s, s), k(-s, s), [n.x, Math.abs(n.y) * .7 + .3, n.z], WHITE); }
    cache = new Map(); inst(lq.mesh(this.mLeaf).geometry, this.mLeaf, this.trees, same); inst(tt.mesh(this.mCol).geometry, this.mCol, this.trees, same); for (const p of this.trees) (globalThis.NOBOX||addBox)(p[0] - .2, p[0] + .2, p[1] - .2, p[1] + .2, 3);
  }
  buildLamps() {
    const q = new Q, m = C('#3a4048'); q.cyl(0, 0, 0, .09, 5.2, m, 7, .06); q.box(0, 5.2, .7, .08, .08, 1.5, m); q.box(0, 5.12, 1.4, .3, .1, .6, m); const g = q.mesh(this.mCol).geometry, h = new T.BoxGeometry(.24, .05, .5); h.translate(0, 5.05, 1.4); this.mLamp = new T.MeshBasicMaterial({ color: '#6a6a60' });
    this.mPool = new T.MeshBasicMaterial({ map: tex(cv(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,200,120,.85)'); r.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); })), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); const pl = new T.PlaneGeometry(13, 13); pl.rotateX(-Math.PI / 2); pl.translate(0, .06, 2.4);
    const M = new T.Matrix4, U = V3(0, 1, 0), mk = (geo, mat, sh) => { const o = new T.InstancedMesh(geo, mat, this.lamps.length); this.lamps.forEach((p, i) => { M.compose(V3(p[0], .14, p[1]), new T.Quaternion().setFromAxisAngle(U, p[2]), V3(1, 1, 1)); o.setMatrixAt(i, M); }); o.computeBoundingSphere(); o.castShadow = sh; this.scene.add(o); return o; }; mk(g, this.mCol, true); mk(h, this.mLamp, false); this.pools = mk(pl, this.mPool, false); for (const p of this.lamps) (globalThis.NOBOX||addBox)(p[0] - .12, p[0] + .12, p[1] - .12, p[1] + .12, 5);
  }
  buildSky(scene) {
    this.sky = new T.Mesh(new T.SphereGeometry(900, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: C('#2f7fd0') }, hor: { value: C('#cfe4f0') }, sun: { value: V3(0, 1, 0) }, sc: { value: C('#fff2d0') }, night: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `uniform vec3 top,hor,sun,sc;uniform float night,t;varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.55));float s=max(dot(v,sun),0.);c+=sc*(pow(s,900.)*6.+pow(s,24.)*.28+pow(s,4.)*.10);if(v.y>.02){vec2 p=v.xz/(v.y+.22)*2.2+t*.012;float q=n(p)*.55+n(p*2.1)*.28+n(p*4.3)*.17;float k=smoothstep(.52,.86,q)*smoothstep(.02,.22,v.y);c=mix(c,mix(vec3(1.)*(.55+.55*length(hor)*.6),hor*1.1,.35)*(1.-night*.75),k*.78);vec2 g=floor(v.xz/(v.y+.3)*170.);float st=step(.9965,h(g));c+=st*night*(1.-k)*.9;}gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); this.sky.frustumCulled = false; this.sky.renderOrder = -10; scene.add(this.sky);
    this.hemi = new T.HemisphereLight('#cfe4ff', '#a08a6a', 1.1); scene.add(this.hemi); this.sun = new T.DirectionalLight('#fff0d8', 2.7); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(1536, 1536); s.camera.left = s.camera.bottom = -34; s.camera.right = s.camera.top = 34; s.camera.near = 1; s.camera.far = 190; s.bias = -.0006; s.normalBias = .05; scene.add(this.sun, this.sun.target); scene.fog = new T.Fog('#cfe0ea', 90, 330);
  }
  // t: 0..1, שעה ביממה
  update(dt, focus) {
    this.t = (this.t + dt / 600) % 1; const h = this.t * 24, e = Math.sin((h - 6) / 12 * Math.PI), day = smooth(-.12, .22, e), dusk = smooth(.42, .02, Math.abs(e - .02)); this.day = day; this.hour = h;
    const a = (h - 6) / 12 * Math.PI, dir = e > -.02 ? V3(-Math.cos(a) * -.8, Math.max(.16, e), .55).normalize() : V3(.45, .8, -.35).normalize(); this.dir = dir;
    const S = this.sky.material.uniforms, top = C('#0b1330').lerp(C('#2a78cc'), day), hor = C('#1c2547').lerp(C('#cfe3ef'), day).lerp(C('#ff9a5c'), dusk * .75); S.top.value.copy(top); S.hor.value.copy(hor); S.sun.value.copy(dir); S.sc.value.copy(C('#fff0cc').lerp(C('#ff9040'), dusk)).multiplyScalar(day > .05 ? 1 : .35); S.night.value = 1 - day; S.t.value += dt; this.sky.position.copy(focus);
    this.scene.fog.color.copy(hor); this.hemi.intensity = lerp(.85, 1.25, day); this.hemi.color.copy(C('#5a70b8').lerp(C('#cfe2ff'), day)); this.hemi.groundColor.copy(C('#4a3f52').lerp(C('#a8906c'), day)); this.sun.color.copy(C('#8fa6ff').lerp(C('#fff0d8'), day).lerp(C('#ffa25e'), dusk * .7 * day)); this.sun.intensity = lerp(.55, 2.7, day);
    const g = 68 / 1536 * 4, fx = Math.round(focus.x / g) * g, fz = Math.round(focus.z / g) * g; this.sun.target.position.set(fx, 0, fz); this.sun.position.set(fx + dir.x * 90, dir.y * 90, fz + dir.z * 90);
    const n = 1 - smooth(.15, .6, day); this.night = n; this.mWall.emissiveIntensity = n * .95; this.mSign.emissiveIntensity = .1 + n * .8; this.mLamp.color.copy(C('#8a8a80').lerp(C('#ffe2a8'), n)).multiplyScalar(1 + n); this.mPool.opacity = n * .5; this.pools.visible = n > .02;
    const W = this.water.material.uniforms; W.t.value += dt; W.sun.value.copy(dir); W.sky.value.copy(hor).lerp(top, .35); W.fogC.value.copy(hor); W.k.value = lerp(.22, 1, day);
  }
  clock() { const h = Math.floor(this.hour), m = Math.floor((this.hour % 1) * 60 / 10) * 10; return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }
}
function f0(o, nm) { return (o.shop && (o.sign === undefined || nm === (o.main || 'S'))); }

// ציור המפה לרדאר ולמסך המפה
export function drawMap(S) {
  const c = document.createElement('canvas'), k = S / (SIZE + 100); c.width = c.height = S; const g = c.getContext('2d'), X = v => (v + 65) * k, Z = v => (v + 50) * k, r = (a, b, d, e, col) => { g.fillStyle = col; g.fillRect(X(a), Z(d), (b - a) * k, (e - d) * k); };
  g.fillStyle = '#2f8fa8'; g.fillRect(0, 0, S, S); r(-46, -19, -50, SIZE + 50, '#ecd6a4'); r(-19, SIZE + 50, -50, SIZE + 50, '#cbbfa8'); r(-RW, SIZE + RW, -RW, SIZE + RW, '#55565c');
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i * P, z = j * P, t = MAP[j][i]; r(x + RW, x + P - RW, z + RW, z + P - RW, '#d9cfbd'); r(x + RW + 4, x + P - RW - 4, z + RW + 4, z + P - RW - 4, { P: '#7fae5a', F: '#69a84f', K: '#f0dfb8', T: '#f2cf55', M: '#e0b98a' }[t] || '#b8ab96'); }
  for (const b of boxes) if (b.x1 - b.x0 > 6 && b.x0 > -30) r(b.x0, b.x1, b.z0, b.z1, '#8f836f'); r(LM.square.x - 5, LM.square.x + 5, LM.square.z - 5, LM.square.z + 5, '#3fb3c9'); return { c, k, X, Z };
}
