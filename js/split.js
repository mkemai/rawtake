/* Pulls a song apart into the voice and the beat, on this device. Model: Spleeter by Deezer (MIT). Runs in a worker */
'use strict';
importScripts('../split/ort.wasm.min.js');
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1; { const at = f => new URL('../split/' + f, self.location.href).href; ort.env.wasm.wasmPaths = { mjs: at('ort-wasm.js'), wasm: at('ort-wasm-simd-threaded.wasm') }; }
const N = 4096, H = 1024, F = 512, K = 1024, win = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)), cs = new Float64Array(N / 2), sn = new Float64Array(N / 2), rev = new Uint16Array(N);
for (let i = 0; i < N / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = Math.sin(2 * Math.PI * i / N); } for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < 12; b++) if (i >> b & 1) r |= 1 << (11 - b); rev[i] = r; }
function fft(re, im, inv) { for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, st = N / s; for (let i = 0; i < N; i += s) for (let k = 0, w = 0; k < h; k++, w += st) { const a = i + k, b = a + h, c = cs[w], d = inv ? sn[w] : -sn[w], x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
const load = async n => ort.InferenceSession.create(new Uint8Array(await (await fetch('../split/' + n)).arrayBuffer()), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
let S = null;
onmessage = async e => { try {
  const { L, R } = e.data; if (!S) { postMessage({ p: 0, t: 'Getting ready' }); S = [await load('voice.onnx'), await load('beat.onnx')]; }
  const n = L.length, T = Math.ceil((n + N) / H), C = Math.ceil(T / F), out = [0, 1, 2, 3].map(() => new Float32Array(n + 2 * N)), X = [L, R], re = new Float64Array(N), im = new Float64Array(N);
  for (let c = 0; c < C; c++) {
    /* left goes in the real part and right in the imaginary part: one transform for both */
    const sp = new Float32Array(F * N * 2), mag = new Float32Array(2 * F * K);
    for (let f = 0; f < F; f++) { const s = (c * F + f) * H - N + H; if (s >= n) break; for (let i = 0; i < N; i++) { const q = s + i; re[i] = (L[q] || 0) * win[i]; im[i] = (R[q] || 0) * win[i]; } fft(re, im); sp.set(re, f * N * 2); sp.set(im, f * N * 2 + N); for (let k = 0; k < K; k++) { const m = (N - k) % N, a = re[k], b = im[k], x = re[m], y = im[m]; mag[f * K + k] = Math.hypot(a + x, b - y) / 2; mag[F * K + f * K + k] = Math.hypot(b + y, x - a) / 2; } }
    const inp = { x: new ort.Tensor('float32', mag, [2, 1, F, K]) }, v = (await S[0].run(inp)).y.data; postMessage({ p: (c + .5) / C }); const b = (await S[1].run(inp)).y.data;
    for (let f = 0; f < F; f++) { const s = (c * F + f) * H - N + H; if (s >= n) break; const zr = sp.subarray(f * N * 2, f * N * 2 + N), zi = sp.subarray(f * N * 2 + N, f * N * 2 + 2 * N), M = [0, 1].map(h => { const g = new Float32Array(N / 2 + 1), o = h * F * K + f * K; let t = 0; for (let k = 0; k < K; k++) { const p = v[o + k] ** 2, q = b[o + k] ** 2; g[k] = (p + 5e-11) / (p + q + 1e-10); if (k >= K - 128) t += g[k] / 128; } g.fill(t, K); return g; });
      for (const w of [0, 1]) { for (let k = 0; k <= N / 2; k++) { const m = (N - k) % N, lr = (zr[k] + zr[m]) / 2, li = (zi[k] - zi[m]) / 2, rr = (zi[k] + zi[m]) / 2, ri = (zr[m] - zr[k]) / 2, g0 = w ? 1 - M[0][k] : M[0][k], g1 = w ? 1 - M[1][k] : M[1][k]; re[k] = lr * g0 - ri * g1; im[k] = li * g0 + rr * g1; if (m !== k) { re[m] = lr * g0 + ri * g1; im[m] = -li * g0 + rr * g1; } } fft(re, im, 1); const y = out[w * 2], z = out[w * 2 + 1]; for (let i = 0; i < N; i++) { const q = s + i; if (q >= 0) { const g = win[i] / (N * 1.5); y[q] += re[i] * g; z[q] += im[i] * g; } } } }
    postMessage({ p: (c + 1) / C });
  }
  const o = out.map(x => x.slice(0, n)); postMessage({ done: { voice: [o[0], o[1]], beat: [o[2], o[3]] } }, o.map(x => x.buffer));
} catch (x) { postMessage({ err: String(x && x.message || x) }); } };
