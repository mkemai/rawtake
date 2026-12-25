/* Real-time effects that Web Audio has no node for */
const db = v => Math.pow(10, v / 20);
class Dyn extends AudioWorkletProcessor { // compressor, limiter, gate and de-esser
  constructor(o) { super(); this.p = o.processorOptions || {}; this.e = 0; this.g = 1; this.h = 0; this.n = 0; this.mn = 1; this.lp = [0, 0]; this.port.onmessage = e => { if (e.data === 'x') this.dead = 1; else Object.assign(this.p, e.data); }; const D = this.p.look ? 96 : 0; this.D = D; this.b = [new Float32Array(D + 1), new Float32Array(D + 1)]; this.i = 0; }
  process(I, O) {
    const a = I[0], o = O[0], p = this.p; if (this.dead) return false; if (!a.length) { return true; } const n = o[0].length, C = Math.min(a.length, 2), T = p.type;
    const at = Math.exp(-1 / (sampleRate * Math.max(.00005, p.attack / 1000))), re = Math.exp(-1 / (sampleRate * Math.max(.001, p.release / 1000))), mk = db(p.makeup || 0), mx = p.mix == null ? 1 : p.mix, fc = T === 'deess' ? 1 - Math.exp(-2 * Math.PI * (p.freq || 6500) / sampleRate) : 0;
    for (let i = 0; i < n; i++) {
      let s = 0; const hi = [0, 0];
      for (let c = 0; c < C; c++) { let v = a[c][i]; if (T === 'deess') { this.lp[c] += (v - this.lp[c]) * fc; hi[c] = v - this.lp[c]; v = hi[c]; } s = Math.max(s, Math.abs(v)); }
      this.e = s > this.e ? s + (this.e - s) * at : s + (this.e - s) * re; let g = 1; const L = 20 * Math.log10(this.e + 1e-7);
      if (T === 'gate') { if (L > p.threshold) { this.h = sampleRate * .06; g = 1; } else g = this.h-- > 0 ? 1 : db(-(p.range || 40)); this.g += (g - this.g) * (g > this.g ? .02 : .0012); g = this.g; }
      else if (T === 'limit') { const ov = L - p.threshold; g = ov > 0 ? db(-ov) : 1; }
      else { const k = 6, ov = L - p.threshold; let r = 0; if (ov > k / 2) r = ov * (1 - 1 / p.ratio); else if (ov > -k / 2) r = (1 - 1 / p.ratio) * (ov + k / 2) ** 2 / (2 * k); g = db(-r); }
      if (g < this.mn) this.mn = g;
      for (let c = 0; c < o.length; c++) { const q = Math.min(c, C - 1), v = a[q][i]; let y;
        if (T === 'deess') y = this.lp[q] + hi[q] * g; else if (this.D) { const b = this.b[c]; y = b[this.i] * g * mk; b[this.i] = v; const ce = db(p.ceiling == null ? p.threshold : p.ceiling); if (y > ce) y = ce; else if (y < -ce) y = -ce; } else y = v * g * mk;
        o[c][i] = T === 'limit' ? y : y * mx + v * (1 - mx); }
      if (this.D) this.i = (this.i + 1) % this.D;
    }
    if (++this.n % 12 === 0) { this.port.postMessage(-20 * Math.log10(this.mn)); this.mn = 1; } return true;
  }
}
registerProcessor('dyn', Dyn);
class Cap extends AudioWorkletProcessor { constructor() { super(); this.on = true; this.port.onmessage = () => { this.on = false; }; } process(I) { if (I[0][0]) this.port.postMessage({ t: currentFrame, d: I[0][0].slice() }); return this.on; } }
registerProcessor('cap', Cap);

/* Runs one compiled open-source effect */
/* every effect lives in one shared block of memory; a finished one leaves its place to the next */
const MEM = { m: null, top: 262144, free: {}, mods: {}, get(size) { const need = this.top + size; if (!this.m) this.m = new WebAssembly.Memory({ initial: Math.ceil(need / 65536) + 16 }); const have = this.m.buffer.byteLength; if (have < need) this.m.grow(Math.ceil((need - have) / 65536) + 16); const p = this.top; this.top = (need + 63) & ~63; return p; } };
const WENV = (() => { const M = {}; ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'exp', 'log', 'log10', 'pow', 'fmod', 'floor', 'ceil', 'round', 'rint', 'sinh', 'cosh', 'tanh', 'remainder', 'exp10', 'exp2', 'log2', 'log1p', 'expm1', 'abs'].forEach(k => { const f = k === 'fmod' ? (a, b) => a % b : k === 'rint' ? Math.round : k === 'remainder' ? (a, b) => a - b * Math.round(a / b) : k === 'exp10' ? x => 10 ** x : k === 'exp2' ? x => 2 ** x : Math[k]; M['_' + k + 'f'] = M['_' + k] = f; }); return M; })();
class Plug extends AudioWorkletProcessor {
  constructor(o) { super(); const q = o.processorOptions; this.k = q.k; this.P = q.P; let at = (MEM.free[q.k] || []).pop(), M = MEM.mods[q.k]; const D = (q.n + 63) & ~63; if (at == null) at = MEM.get(D + 16 + 2048 + 64); if (!M) M = MEM.mods[q.k] = new WebAssembly.Instance(new WebAssembly.Module(q.w), { env: { ...WENV, memory: MEM.m } }).exports; this.x = M; this.at = at; this.t = at + D; this.a = at + D + 64; const I = new Int32Array(MEM.m.buffer); for (let k = 0; k < 4; k++) I[(this.t >> 2) + k] = this.a + k * 512; M.init(at, sampleRate); this.set(q.p); this.idle = 0; this.port.onmessage = m => { if (m.data === 'x') this.drop(); else if (this.x) this.set(m.data); }; }
  drop() { if (!this.x) return; (MEM.free[this.k] || (MEM.free[this.k] = [])).push(this.at); this.x = null; }
  set(p) { for (const k in p) (this.P[k] || []).forEach(i => this.x.setParamValue(this.at, i, p[k])); }
  process(I, O) { const x = this.x; if (!x) return false; if (this.buf !== MEM.m.buffer) { this.buf = MEM.m.buffer; this.io = [0, 1, 2, 3].map(k => new Float32Array(this.buf, this.a + k * 512, 128)); } const a = I[0], o = O[0], n = o[0].length, B = this.io; if (a.length) { B[0].set(a[0]); B[1].set(a[1] || a[0]); this.idle = 0; } else { if (++this.idle > 12000) return true; B[0].fill(0); B[1].fill(0); } x.compute(this.at, n, this.t, this.t + 8); for (let c = 0; c < o.length; c++) { const s = B[2 + (c & 1)]; if (!(s[n - 1] === s[n - 1])) { x.instanceClear(this.at); s.fill(0); } o[c].set(s); } return true; }
}
registerProcessor('plug', Plug);

/* Voice engine: finds the note 190 times a second, then rebuilds the voice from single cycles.
   One engine gives live tune, harmonies, voice shape and robot. Constant delay: 1280 samples (27 ms). */
const VLAT = 1280;
class Voice extends AudioWorkletProcessor {
  constructor(o) { super(); this.p = {}; this.N = 16384; this.x = new Float32Array(this.N); this.dx = new Float32Array(4096); this.oL = new Float32Array(this.N); this.oR = new Float32Array(this.N); this.t = 0; this.f = 0; this.T = 240; this.ta = 0; this.mk = new Float64Array(64); this.mi = 0; this.lp = 0; this.lp2 = 0; this.cor = 0; this.avg = 0; this.sinceV = 1e9; this.v = []; this.set(o.processorOptions.p); this.port.onmessage = e => { if (e.data === 'x') this.dead = 1; else this.set(e.data); }; }
  set(p) { Object.assign(this.p, p); const n = (this.p.parts || []).length; while (this.v.length < n) this.v.push({ to: 0, r: 1 }); this.v.length = n; }
  pitch() { // YIN at 12 kHz
    const M = 4095, e = this.t >> 2, W = 200, mx = 170, d = this.dx, c = this.c || (this.c = new Float32Array(mx + 2)); let s = 0, best = -1, en = 0; for (let i = 0; i < W; i++) { const v = d[(e - 1 - i) & M]; en += v * v; } if (en / W < 1e-6) return 0;
    c[0] = 1; for (let L = 1; L <= mx; L++) { let q = 0; for (let i = 0; i < W; i++) { const z = d[(e - 1 - i) & M] - d[(e - 1 - i - L) & M]; q += z * z; } s += q; c[L] = s > 0 ? q * L / s : 1; }
    for (let L = 14; L < mx; L++) if (c[L] < .16) { while (L < mx && c[L + 1] < c[L]) L++; best = L; break; } if (best < 0) { let m = 1; for (let L = 14; L < mx; L++) if (c[L] < m) { m = c[L]; best = L; } if (m > .3) return 0; }
    const a = c[best - 1], b = c[best], g = c[best + 1], den = a - 2 * b + g, L = best + (den > 0 ? .5 * (a - g) / den : 0); return 12000 / L * sampleRate / 48000;
  }
  near(m) { const S = this.p.notes, k = this.p.key || 0; let b = 1e9, r = m; const o = Math.floor((m - k) / 12); for (let q = o - 1; q <= o + 1; q++) for (const s of S) { const n = k + q * 12 + s; if (Math.abs(n - m) < b) { b = Math.abs(n - m); r = n; } } return r; }
  step(n, d) { const S = this.p.notes, k = this.p.key || 0, o = Math.floor((n - k) / 12), i = S.indexOf(Math.round(n - k - o * 12)); if (i < 0) return n + d * 12 / S.length; const j = i + d, L = S.length; return k + 12 * (o + Math.floor(j / L)) + S[((j % L) + L) % L]; }
  process(I, O) {
    if (this.dead) return false; const a = I[0], o = O[0], n = o[0].length, K = this.N - 1, x = this.x, p = this.p;
    for (let i = 0; i < n; i++) { const v = a.length ? (a[1] ? (a[0][i] + a[1][i]) * .5 : a[0][i]) : 0, t = this.t; x[t & K] = v; this.lp += (v - this.lp) * .35; this.lp2 += (this.lp - this.lp2) * .35; if ((t & 3) === 3) this.dx[(t >> 2) & 4095] = this.lp2; this.t++;
      if ((this.t & 255) === 0) { const f = this.pitch(); if (f > 70 && f < 850) { const m = 69 + 12 * Math.log2(f / 440), first = this.sinceV > 9; this.age = first ? 0 : (this.age || 0) + 256; this.sinceV = 0; if (first) this.avg = m; const drift = p.keep || 0; this.avg += (m - this.avg) * (1 - .8 * drift); if (Math.abs(m - this.avg) > 1.2) this.avg = m; let tg = this.near(this.avg); if (this.last != null && Math.abs(this.avg - this.last) < .5 + .12 && !first) tg = this.last; this.last = tg; const want = (tg - this.avg) * (p.amount == null ? 1 : p.amount), al = 1 - Math.exp(-256 / sampleRate / Math.max(.0004, (p.speed || 0) / 1000)); this.cor = first ? want * al : this.cor + (want - this.cor) * al; this.m = m; this.f = f; this.T = sampleRate / f; } else if (++this.sinceV > 3) { this.f = 0; this.last = null; this.T = 240; } if ((this.t & 2047) === 0) this.port.postMessage([this.f ? this.m : 0, this.f ? this.last || 0 : 0]); }
      while (this.ta + this.T <= this.t) { this.ta += this.T; if (this.f) { let b = 0, bi = 0; const r = this.T * .12 | 0; for (let q = -r; q <= r; q += 2) { const z = x[(Math.round(this.ta) - (this.T * .1 | 0) + q) & K]; if (z > b) { b = z; bi = q; } } this.ta += clampv(bi * .12, -this.T * .02, this.T * .02); } this.mk[this.mi++ & 63] = this.ta; }
      if ((this.t & 31) === 0) for (let k = 0; k < this.v.length; k++) this.render(this.v[k], p.parts[k], k);
      const u = this.t - 1; let L = this.oL[u & K], R = this.oR[u & K]; this.oL[u & K] = 0; this.oR[u & K] = 0; const dry = x[(u - VLAT) & K] * (p.dry || 0); L += dry; R += dry; o[0][i] = L; if (o[1]) o[1][i] = R; }
    return true;
  }
  render(v, q, k9) { const K = this.N - 1, x = this.x, p = this.p; if (v.to < this.t - this.T * 2) v.to = this.t;
    for (; ;) { const T = Math.min(this.T, 630), src = v.to - VLAT; if (v.to - T * 1.02 < this.t + 1 && v.to < this.t + T) { v.to = Math.max(v.to, this.t + T + 2); } if (v.to > this.t + VLAT - T - 34) break; let r = 1; if (this.f) { let c = this.cor; if (q.robot != null) c = q.robot - this.m; else if (q.deg) { const b = this.last == null ? this.m : this.last; c += this.step(b, q.deg) - b; } if (q.semi) c += q.semi; const s1 = v.to / sampleRate; if (q.vib) c += q.vib * Math.sin(6.2832 * (q.vr || 5.4) * s1) * Math.min(1, (this.age || 0) / 14000); if (q.wander) c += q.wander * (Math.sin(3.9 * s1) * .6 + Math.sin(9.1 * s1 + 1) * .4); if (p.drift) c += p.drift * .35 * (Math.sin(5.3 * s1 + k9 * 2) * .5 + Math.sin(12.7 * s1 + k9) * .5); r = Math.pow(2, clampv(c, -26, 26) / 12); }
      const s0 = v.to - VLAT + (q.late || 0) * -48; let bd = 1e9, g = s0; for (let i = 0; i < 64; i++) { const z = Math.abs(this.mk[i] - s0); if (z < bd) { bd = z; g = this.mk[i]; } } const fo = q.form || 1, H = Math.min(T, 630) | 0, gi = Math.floor(g), fr = g - gi, oi = Math.floor(v.to), of = v.to - oi, A = (q.gain == null ? 1 : q.gain) * (this.f ? Math.pow(r, -.5) : 1), l = A * Math.sqrt((1 - (q.pan || 0)) / 2) * 1.4142, rr = A * Math.sqrt((1 + (q.pan || 0)) / 2) * 1.4142;
      for (let i = -H + 1; i < H; i++) { const w = .5 + .5 * Math.cos(Math.PI * (i - of) / H), y = (i - of) * fo + fr, yi = Math.floor(y), yf = y - yi, s = (x[(gi + yi) & K] * (1 - yf) + x[(gi + yi + 1) & K] * yf) * w; this.oL[(oi + i) & K] += s * l; this.oR[(oi + i) & K] += s * rr; } v.to += T / r; } }
}
const clampv = (v, a, b) => Math.max(a, Math.min(b, v));
registerProcessor('voice', Voice);

/* Effects that move with the beat. They are told when beat zero is, so they stay on the grid from any starting point */
class Beat extends AudioWorkletProcessor {
  constructor(o) { super(); this.p = o.processorOptions.p; this.z = 0; this.b = 24000; this.g = 1; this.N = 1 << 17; this.L = new Float32Array(this.N); this.R = new Float32Array(this.N); this.w = 0; this.f = 0; this.port.onmessage = e => { const d = e.data; if (d === 'x') this.dead = 1; else if (d.zero != null) { this.z = d.zero * sampleRate; this.b = 60 / d.bpm * sampleRate; } else this.p = d; }; }
  process(I, O) { if (this.dead) return false; const a = I[0], o = O[0], n = o[0].length, p = this.p, K = this.N - 1, sm = 1 - Math.exp(-1 / (sampleRate * .0025));
    for (let i = 0; i < n; i++) { const l = a.length ? a[0][i] : 0, r = a.length ? (a[1] || a[0])[i] : 0, q = (currentFrame + i - this.z) / this.b; let g = 1, x = l, y = r; this.L[this.w & K] = l; this.R[this.w & K] = r;
      if (p.m === 'pump') { const u = ((q / p.every) % 1 + 1) % 1; g = 1 - p.depth * Math.pow(Math.max(0, 1 - u / Math.max(.05, p.shape)), 1.6); }
      else if (p.m === 'gate') { const s = q / p.step, k = ((Math.floor(s) % p.pat.length) + p.pat.length) % p.pat.length, u = s - Math.floor(s); g = p.pat[k] && u < p.hold ? p.pat[k] : 1 - p.depth; if (g < 1 - p.depth) g = 1 - p.depth; }
      else if (p.m === 'stut') { const bar = 4 * p.bars, pos = ((q % bar) + bar) % bar, from = bar - p.len; if (pos >= from) { const S = p.size * this.b, into = (pos - from) * this.b, k = Math.floor(into / S); if (k > 0) { const back = k * S; if (back < this.N - 200) { x = this.L[(this.w - Math.round(back)) & K]; y = this.R[(this.w - Math.round(back)) & K]; const e = into - k * S, fd = Math.min(1, e / 90, (S - e) / 90); x *= fd; y *= fd; } } } }
      this.g += (g - this.g) * (p.m === 'pump' ? sm * .8 : sm); o[0][i] = x * this.g; if (o[1]) o[1][i] = y * this.g; this.w++; }
    return true; }
}
registerProcessor('beat', Beat);
