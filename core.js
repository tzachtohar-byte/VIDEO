// טעינת נכסים, כלי עזר, קול ומוזיקה
import * as T from 'three';
export const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.floor(Math.random() * a.length)];
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const $ = id => document.getElementById(id);

// ---------- חבילת הנכסים ----------
const F = {};
async function gunzip(u8) {
  const s = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
export async function loadPack(onProgress) {
  const idx = await (await fetch('d/pack.json')).json(), S = idx.part, all = new Uint8Array(idx.size), need = Math.ceil(idx.core / S); let done = 0;
  const get = async i => {
    const n = 'd/p' + String(i).padStart(2, '0') + '.json';
    for (let k = 0; ; k++) {
      try { const r = await fetch(n); if (!r.ok) throw new Error(n + ' ' + r.status); const s = atob((await r.json()).b), o = i * S; for (let q = 0; q < s.length; q++) all[o + q] = s.charCodeAt(q); break; }
      catch (e) { if (k > 2) throw e; await new Promise(r => setTimeout(r, 500 * (k + 1))); }
    }
    if (i < need) onProgress(++done / need);
  };
  const run = (a, b) => { const q = [...Array(b - a).keys()].map(i => i + a); return Promise.all([0, 1, 2, 3, 4, 5].map(async () => { while (q.length) await get(q.shift()); })); };
  const open = async L => { for (const [n, o, l, z] of L) { const b = all.slice(o, o + l); F[n] = z ? await gunzip(b) : b; } };
  await run(0, need); await open(idx.files.filter(f => f[1] < idx.core)); J = JSON.parse(new TextDecoder().decode(F.joints));
  run(need, idx.parts).then(() => open(idx.files.filter(f => f[1] >= idx.core))).catch(() => { }); // הסרטונים מגיעים ברקע
}
export const videoURL = async n => { for (let i = 0; i < 40 && !F[n]; i++) await new Promise(r => setTimeout(r, 100)); return F[n] ? URL.createObjectURL(new Blob([F[n]], { type: 'video/mp4' })) : ''; };
export let J = {};
export const raw = n => F[n];
const urls = {};
export function imgURL(n) {
  if (!urls[n]) { const b = F['i/' + n]; let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); urls[n] = 'data:image/webp;base64,' + btoa(s); }
  return urls[n];
}
export function imgTexture(n) {
  const c = document.createElement('canvas'); c.width = c.height = 8; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const i = new Image(); i.onload = () => { const d = document.createElement('canvas'); d.width = i.width; d.height = i.height; d.getContext('2d').drawImage(i, 0, 0); t.dispose(); t.image = d; t.needsUpdate = true; }; i.src = imgURL(n); return t;
}
export async function loadFonts() {
  const R = { he: 'U+0590-05FF,U+FB1D-FB4F', la: 'U+0000-024F,U+2000-206F' };
  for (const w of ['900', '700']) for (const [s, k] of [['hebrew', 'he'], ['latin', 'la']]) {
    try { const f = new FontFace('Shtak', F[s + '-' + w].buffer, { weight: w, unicodeRange: R[k] }); await f.load(); document.fonts.add(f); } catch (e) { }
  }
}

// ---------- פענוח מודלים ----------
const col = new T.Color();
function colors(C, n, st) { const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { col.setRGB(C[i * st] / 255, C[i * st + 1] / 255, C[i * st + 2] / 255, T.SRGBColorSpace); col.toArray(c, i * 3); } return c; }
export function parseSkin(name) {
  const b = F[name].buffer, v = new DataView(b), n = v.getUint32(4, true), m = v.getUint32(8, true); let o = 12;
  const q = s => { const p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = v.getInt16(o + i * 2, true) * s; o += n * 6; return p; };
  const g = new T.BufferGeometry(), P = q(2.2 / 32767), M = q(.1 / 32767), B = q(.1 / 32767);
  const N = new Int8Array(b.slice(o, o + n * 3)); o += n * 3; const C = new Uint8Array(b, o, n * 3); const c = colors(C, n, 3); o += n * 3;
  const I = new Uint8Array(b.slice(o, o + n * 4)); o += n * 4; const W = new Uint8Array(b.slice(o, o + n * 4)); o += n * 4; o += (4 - o % 4) % 4;
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('color', new T.BufferAttribute(c, 3));
  g.setAttribute('skinIndex', new T.Uint8BufferAttribute(I, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4, true));
  g.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(b, o, m) : new Uint16Array(b, o, m), 1));
  g.morphAttributes.position = [new T.BufferAttribute(M, 3), new T.BufferAttribute(B, 3)]; g.morphTargetsRelative = true;
  g.boundingSphere = new T.Sphere(V3(0, .9, 0), 1.6); return g;
}
export function parseStat(name, paint) {
  const b = F[name].buffer, v = new DataView(b), n = v.getUint32(4, true), m = v.getUint32(8, true), s = v.getFloat32(12, true); let o = 16;
  const P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = v.getInt16(o + i * 2, true) * s; o += n * 6;
  const N = new Int8Array(b.slice(o, o + n * 3)); o += n * 3; const C = new Uint8Array(b, o, n * 4); o += n * 4; o += (4 - o % 4) % 4;
  const c = colors(C, n, 4), g = new T.BufferGeometry(), k = paint && new T.Color(paint);
  if (k) for (let i = 0; i < n; i++) if (C[i * 4 + 3] === 255) k.toArray(c, i * 3);
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('color', new T.BufferAttribute(c, 3));
  g.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(b, o, m) : new Uint16Array(b, o, m), 1)); g.computeBoundingSphere(); return g;
}

// ---------- קול ----------
export const BEAT = 60 / 107, T0 = 2.36, SONG = 173.4;
export const A = {
  ctx: null, music: true, sfx: true, songBuf: null, shoutBuf: null, src: null, startAt: 0, off: 0, vol: .42, free: performance.now() / 1000,
  async init() {
    if (this.ctx) { this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    this.ctx = new C(); this.ctx.resume();
    this.master = this.ctx.createGain(); this.master.gain.value = 1; const cp = this.ctx.createDynamicsCompressor(); this.master.connect(cp); cp.connect(this.ctx.destination);
    this.mg = this.ctx.createGain(); this.mg.gain.value = 0; this.mlp = this.ctx.createBiquadFilter(); this.mlp.type = 'lowpass'; this.mlp.frequency.value = 18000; this.mg.connect(this.mlp); this.mlp.connect(this.master);
    this.sg = this.ctx.createGain(); this.sg.gain.value = .8; this.sg.connect(this.master);
    const nb = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noise = nb;
    this.startEngine();
    const dec = b => new Promise((r, j) => { const p = this.ctx.decodeAudioData(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), r, j); if (p && p.catch) p.catch(j); });
    try { this.shoutBuf = await dec(F.shout); } catch (e) { }
    try { this.songBuf = await dec(F.song); } catch (e) { }
  },
  // השיר מתנגן רק כשיש סצנה שמתאימה לו. כל קטע מתחיל ונגמר על הביט, אז הלולאה חלקה
  parts: { ride: [2.36, 38.25], driver: [38.25, 56.19], barber: [56.19, 92.08], barber2: [92.08, 110.02], uncle: [110.02, 145.91], finale: [145.91, 163.85], radio: [0, Math.floor((SONG - T0) / BEAT) * BEAT] },
  cur: null, radioAt: 0, radioPos: T0,
  scene(name) {
    if (!this.music || !this.songBuf || !this.ctx) name = null; if (name === this.cur) return; const t = this.ctx ? this.ctx.currentTime : 0;
    if (this.src) { const now = this.time(); if (this.cur === 'radio') this.radioPos = now % this.parts.radio[1]; const s = this.src, g = this.srcG; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .5); try { s.stop(t + .6); } catch (e) { } this.src = null; this.free = performance.now() / 1000 - now; }
    this.cur = name; if (!name) return; const [a, b] = this.parts[name], at = name === 'radio' ? this.radioPos : a, s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.songBuf; s.loop = true; s.loopStart = a; s.loopEnd = b; g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (name === 'radio' ? .7 : .15)); s.connect(g); g.connect(this.mg); s.start(t, at); this.src = s; this.srcG = g; this.startAt = t - at; this.mg.gain.setTargetAtTime(this.vol, t, .1);
  },
  stop() { this.scene(null); },
  duck(k) { if (this.ctx) this.mg.gain.setTargetAtTime(this.music ? this.vol * k : 0, this.ctx.currentTime, .15); },
  muffle(on) { if (this.ctx) this.mlp.frequency.setTargetAtTime(on ? 380 : 18000, this.ctx.currentTime, .12); },
  setMusic(on) { this.music = on; if (!on) this.scene(null); },
  time() { return this.src ? (this.ctx.currentTime - this.startAt) : performance.now() / 1000 - this.free; },
  // 0 = בדיוק על הביט, 0.5 = הכי רחוק
  phase() { return (((this.time() - T0) / BEAT) % 1 + 1) % 1; },
  beatN() { return Math.floor((this.time() - T0) / BEAT); },
  onBeat() { const p = this.phase(); return p < .24 || p > .8; },
  tone(f, d, type = 'sine', g = .3, f2, delay = 0) {
    if (!this.ctx || !this.sfx) return; const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), a = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a); a.connect(this.sg); o.start(t); o.stop(t + d + .02);
  },
  hiss(d, g = .3, f = 1200, q = .8, f2, delay = 0) {
    if (!this.ctx || !this.sfx) return; const t = this.ctx.currentTime + delay, s = this.ctx.createBufferSource(), b = this.ctx.createBiquadFilter(), a = this.ctx.createGain(); s.buffer = this.noise; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q;
    a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b); b.connect(a); a.connect(this.sg); s.start(t, Math.random() * .5, d + .05);
  },
  shout(on) {
    if (!this.ctx || !this.sfx) return;
    if (this.shoutBuf) { const s = this.ctx.createBufferSource(), a = this.ctx.createGain(); s.buffer = this.shoutBuf; s.playbackRate.value = on ? 1 : .92; a.gain.value = 1.5; s.connect(a); a.connect(this.sg); s.start(); }
    this.tone(on ? 220 : 150, .35, 'sawtooth', on ? .22 : .12, 50); this.hiss(.35, on ? .4 : .2, 900, .6, 200); if (on) this.tone(880, .25, 'triangle', .16, 1760);
  },
  // הברה אחת של חפירה: מקור מסור דרך שני פורמנטים
  babble(vol, pitch) {
    if (!this.ctx || !this.sfx || vol < .02) return; const t = this.ctx.currentTime, o = this.ctx.createOscillator(), a = this.ctx.createGain(); o.type = 'sawtooth'; const f = pitch * rnd(.86, 1.2); o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * rnd(.85, 1.15), t + .12);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vol * .5, t + .02); a.gain.exponentialRampToValueAtTime(.001, t + .14);
    const vw = pick([[730, 1090], [570, 840], [530, 1840], [440, 1020]]); for (const q of vw) { const b = this.ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = q; b.Q.value = 7; o.connect(b); b.connect(a); } a.connect(this.sg); o.start(t); o.stop(t + .16);
  },
  coin() { this.tone(988, .09, 'square', .09); this.tone(1319, .28, 'square', .09, undefined, .08); },
  good() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .22, 'triangle', .2, undefined, i * .09)); },
  bad() { this.tone(300, .3, 'sawtooth', .14, 180); this.tone(200, .5, 'sawtooth', .14, 90, .22); },
  click() { this.tone(660, .05, 'square', .05); },
  hit() { this.hiss(.16, .6, 260, .8, 90); this.tone(120, .16, 'sine', .4, 45); },
  splat() { this.hiss(.14, .45, 1600, .7, 400); this.tone(420, .1, 'sine', .2, 160); },
  horn(v = 1) { this.tone(392, .32, 'square', .07 * v); this.tone(494, .32, 'square', .07 * v); },
  startEngine() {
    const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = 40; o2.frequency.value = 20; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(this.sg); o.start(); o2.start(); this.eng = { o, o2, f, g };
  },
  // רקע של עיר: גלים ליד הים ורחש רחוב שקט
  ambience(sea, town) {
    if (!this.ctx) return; const t = this.ctx.currentTime; if (!this.amb) { const mk = (f, q) => { const s = this.ctx.createBufferSource(), b = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = this.noise; s.loop = true; b.type = 'lowpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(this.master); s.start(); return g.gain; }; this.amb = [mk(620, .3), mk(170, .4)]; }
    const k = this.sfx ? 1 : 0; this.amb[0].setTargetAtTime(k * sea * (.05 + .04 * Math.sin(t * .75)), t, .3); this.amb[1].setTargetAtTime(k * town * .10, t, .5);
  },
  pulse() { this.tone(96, .11, 'sine', .3, 52); this.hiss(.03, .07, 5200, 1.2); },
  engine(on, v = 0, load = 0) { if (!this.eng) return; const t = this.ctx.currentTime, gear = v % 9 / 9, r = 42 + gear * 46 + v * 1.6; this.eng.o.frequency.setTargetAtTime(r, t, .06); this.eng.o2.frequency.setTargetAtTime(r / 2, t, .06); this.eng.f.frequency.setTargetAtTime(220 + load * 420 + v * 12, t, .08); this.eng.g.gain.setTargetAtTime(on && this.sfx ? .10 + load * .05 : 0, t, .1); }
};
