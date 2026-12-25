/* Sound generation. Pure functions on Float32Arrays, used in the app and in tools/ */
(function (G) {
'use strict';
const SR = 48000, TAU = Math.PI * 2;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function rng(s) { s = (s | 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; }
function svf() { let l = 0, b = 0; return (x, f, q) => { const g = Math.tan(Math.PI * Math.min(f, SR * .45) / SR), k = 1 / q, a1 = 1 / (1 + g * (g + k)), v3 = x - l, v1 = a1 * b + g * a1 * v3, v2 = l + g * v1; b = 2 * v1 - b; l = 2 * v2 - l; return [v2, v1, x - k * v1 - v2]; }; }
const tri = p => 1 - 4 * Math.abs(((p % 1) + 1) % 1 - .5);
function blep(t, dt) { if (t < dt) { t /= dt; return t + t - t * t - 1; } if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; } return 0; }

/* ---------- drums ---------- */
const KITS = {
  dusty: { name: 'Dusty kit', k: [50, 8, 7.5, .25], s: [185, 19, .55, 2400], h: 7200, hd: 70, lo: .35 },
  trap: { name: 'Trap kit', k: [44, 11, 5, .5], s: [215, 24, .7, 3400], h: 9500, hd: 95, lo: 0 },
  afro: { name: 'Afro kit', k: [54, 6, 11, .15], s: [330, 30, .35, 2900], h: 8200, hd: 80, lo: .1 },
  boom: { name: 'Boom bap kit', k: [58, 7, 9, .4], s: [170, 15, .75, 1900], h: 6500, hd: 60, lo: .5 },
  house: { name: 'House kit', k: [50, 10, 8, .3], s: [240, 20, .5, 3000], h: 10000, hd: 65, lo: 0 },
  soft: { name: 'Soft kit', k: [47, 5, 9, .05], s: [200, 24, .3, 1700], h: 5600, hd: 90, lo: .6 }
};
const LANES = [['kick', 'Kick'], ['snare', 'Snare'], ['clap', 'Clap'], ['hat', 'Closed hat'], ['open', 'Open hat'], ['rim', 'Rim'], ['perc', 'Perc'], ['shaker', 'Shaker']];
function drum(kit, lane, o) {
  o = o || {}; const K = KITS[kit] || KITS.dusty, r = rng(lane.length * 77 + kit.length * 13 + lane.charCodeAt(0)), tune = Math.pow(2, (o.tune || 0) / 12), dec = Math.pow(2, ((o.decay == null ? .5 : o.decay) - .5) * 3), pun = o.punch == null ? .5 : o.punch;
  const L = { kick: .7, snare: .42, clap: .4, hat: .12, open: .5, rim: .14, perc: .32, shaker: .16 }[lane] * Math.max(.6, dec) * 1.2, n = Math.floor(L * SR), x = new Float32Array(n), f = svf(), f2 = svf();
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, w = r() * 2 - 1; let v = 0;
    if (lane === 'kick') { const fr = K.k[0] * tune * (1 + K.k[1] * .55 * Math.exp(-t * 42) + .9 * Math.exp(-t * 12)); ph += fr / SR; v = Math.sin(TAU * ph) * Math.exp(-t * K.k[2] / dec); v = Math.tanh(v * (1.2 + K.k[3] * 4)) * .95 + w * Math.exp(-t * 420) * (.15 + pun * .5); }
    else if (lane === 'snare') { ph += K.s[0] * tune * (1 + .7 * Math.exp(-t * 60)) / SR; const nz = f(w, K.s[3], .8); v = (Math.sin(TAU * ph) * .55 * Math.exp(-t * 28 / dec) + (nz[1] * .9 + nz[2] * .55) * K.s[2] * 1.5 * Math.exp(-t * K.s[1] / dec)) + w * Math.exp(-t * 500) * pun * .5; v = Math.tanh(v * 1.5); }
    else if (lane === 'clap') { const e = t < .034 ? Math.exp(-((t % .0113)) * 260) : Math.exp(-(t - .034) * 22 / dec); v = f(w, 1500 * tune, 1.6)[1] * e * 1.9; }
    else if (lane === 'hat' || lane === 'open') { let m = 0; for (const q of [1, 1.342, 1.2312, 1.6532, 1.9523, 2.1523]) m += ((t * 3200 * tune * q) % 1) < .5 ? 1 : -1; v = f(m * .12 + w * .5, K.h, .9)[2] * Math.exp(-t * (lane === 'hat' ? K.hd : 9) / dec) * .9; }
    else if (lane === 'rim') { v = (Math.sin(TAU * 1720 * tune * t) * .6 + Math.sin(TAU * 540 * tune * t) * .5) * Math.exp(-t * 60 / dec) + w * Math.exp(-t * 600) * .3; }
    else if (lane === 'perc') { ph += 330 * tune * (1 + .35 * Math.exp(-t * 30)) / SR; v = Math.sin(TAU * ph) * Math.exp(-t * 15 / dec) * .8 + w * Math.exp(-t * 260) * .2; }
    else { const e = Math.min(1, t / .03) * Math.exp(-Math.max(0, t - .03) * 34 / dec); v = f(w, 6800 * tune, 1.1)[1] * e * 1.1; }
    if (K.lo) v = f2(v, 16000 - K.lo * 9000, .7)[0];
    x[i] = v * Math.min(1, (n - i) / 200);
  }
  return x;
}
/* ---------- instruments ---------- */
const INST = [];
const I = (cat, name, hint, e, p) => INST.push({ id: (cat + '-' + name).toLowerCase().replace(/[^a-z0-9]+/g, '-'), cat, name, hint, e, p: Object.assign({ tone: .5, drive: .15, a: .004, r: .25, glide: 0 }, p) });
I('808s', 'Basement sub', 'Deep, long', 'sub', { d: 1.1, drive: .35, tone: .3 }); I('808s', 'Short punch', 'Tight, dry', 'sub', { d: 4, drive: .5, tone: .5, k: 1 }); I('808s', 'Tape low', 'Warm, soft', 'sub', { d: 1.6, drive: .15, tone: .2 }); I('808s', 'Slow slide', 'Glides between notes', 'sub', { d: .8, drive: .45, tone: .35, glide: .12 }); I('808s', 'Grit low', 'Driven, loud', 'sub', { d: 1.3, drive: .95, tone: .75 });
I('Bass', 'Round finger', 'Warm electric bass', 'pluck', { d: 1.3, tone: .28, b: 1 }); I('Bass', 'Rubber', 'Bouncy synth bass', 'saw', { v: 1, cut: 500, env: 1800, ed: 9, tone: .4, s: .5 }); I('Bass', 'Square floor', 'Hollow, steady', 'saw', { v: 1, sq: 1, cut: 420, env: 500, ed: 6, s: .8 });
I('Keyboards', 'Felt keys', 'Soft upright piano', 'piano', { d: 2.2, tone: .25 }); I('Keyboards', 'Bright grand', 'Clear, open piano', 'piano', { d: 1.6, tone: .8 }); I('Keyboards', 'Electric keys', 'Bell-like, smooth', 'fm', { m: 1, i: 1.1, id: 4, d: 1.5, tr: .25 }); I('Keyboards', 'Wah keys', 'Funky, short', 'fm', { m: 2, i: 2, id: 7, d: 2.4 });
I('Organs', 'Prayer organ', 'Full, gospel', 'organ', { bars: [1, .8, .7, .5, .2, .4], s: 1, r: .08, tr: .2 }); I('Organs', 'Thin organ', 'Light, retro', 'organ', { bars: [.3, 1, 0, .6], s: 1, r: .05 });
I('Guitars', 'Nylon', 'Plucked, soft', 'pluck', { d: .9, tone: .45 }); I('Guitars', 'Steel', 'Bright strum', 'pluck', { d: .7, tone: .85 }); I('Guitars', 'Muted', 'Short, percussive', 'pluck', { d: 6, tone: .5 });
I('Strings', 'Slow strings', 'Wide, emotional', 'saw', { v: 5, det: 11, cut: 2300, env: 0, a: .28, r: .6, s: 1, vib: .12 }); I('Strings', 'Short strings', 'Quick, dramatic', 'saw', { v: 4, det: 9, cut: 2800, env: 900, ed: 8, a: .012, r: .16, s: .35 });
I('Brass', 'Horn section', 'Big, bold', 'saw', { v: 3, det: 8, cut: 700, env: 3200, ed: 3, a: .035, r: .18, s: .75 }); I('Brass', 'Soft horn', 'Round, far away', 'saw', { v: 2, det: 5, cut: 600, env: 700, ed: 2, a: .08, r: .3, s: .8 });
I('Winds', 'Air flute', 'Breathy, light', 'wind', { a: .06, r: .15, s: 1, vib: .25 }); I('Winds', 'Low reed', 'Dark, close', 'wind', { a: .04, r: .1, s: 1, od: 1, vib: .1 });
I('Leads', 'Night lead', 'Smooth, singing', 'saw', { v: 2, det: 7, cut: 1900, env: 1500, ed: 3, s: .7, glide: .06, vib: .15 }); I('Leads', 'Whistle', 'Pure, high', 'wind', { a: .02, r: .1, s: 1, pure: 1, vib: .3, glide: .05 }); I('Leads', 'Sharp lead', 'Cuts through', 'saw', { v: 1, sq: 1, cut: 3800, env: 1500, ed: 4, s: .8 });
I('Pads', 'Warm pad', 'Slow, soft bed', 'saw', { v: 5, det: 14, cut: 900, env: 300, ed: .8, a: .5, r: 1.1, s: 1 }); I('Pads', 'Glass pad', 'Clear, floating', 'fm', { m: 3, i: .7, id: .6, d: .35, a: .4, r: 1.2 }); I('Pads', 'Dust pad', 'Dark, hazy', 'saw', { v: 4, det: 20, cut: 520, env: 200, ed: .6, a: .35, r: 1, s: 1 });
I('Synths', 'Bell line', 'Sparkly, clean', 'fm', { m: 3.5, i: 1.8, id: 5, d: 2 }); I('Synths', 'Pluck stack', 'Wide, bouncy', 'saw', { v: 4, det: 12, cut: 700, env: 4500, ed: 13, s: .05, r: .2 }); I('Synths', 'Super wide', 'Huge chords', 'saw', { v: 7, det: 17, cut: 5200, env: 0, s: .9, r: .25, a: .01 });
I('Voices', 'Choir air', 'Ah, soft', 'choir', { a: .16, r: .5, s: 1, vib: .2 }); I('Voices', 'Vox stab', 'Short, chopped', 'choir', { a: .01, r: .12, s: .4, d: 5 });
const byId = {}; INST.forEach(i => byId[i.id] = i);
const CATS = [...new Set(INST.map(i => i.cat))];
/* one note, stereo */
function note(inst, midi, dur, vel, from) {
  const p = inst.p, f0 = mtof(midi), rel = Math.max(.02, p.r), n = Math.floor((dur + rel) * SR), L = new Float32Array(n), Rr = new Float32Array(n), r = rng(midi * 91 + 7), dn = dur * SR, att = Math.max(1, p.a * SR), tone = p.tone, dv = 1 + p.drive * 5, nm = 1 / Math.tanh(dv * .9);
  const gl = from ? mtof(from) : f0, gn = (p.glide || 0) * SR, F = svf(), F2 = svf(), F3 = svf(), F4 = svf(), d = p.d || 0;
  let ph = 0, ph2 = 0;
  const pitch = i => { let f = f0; if (gn && i < gn) f = gl * Math.pow(f0 / gl, i / gn); if (p.vib) { const t = i / SR; f *= 1 + p.vib * .022 * Math.sin(TAU * 5.3 * t) * Math.min(1, t * 2.4); } return f; };
  const amp = i => { let e = i < att ? i / att : 1; const t = i / SR; if (d) e *= Math.exp(-t * d); else if (p.s != null && p.s < 1) e *= p.s + (1 - p.s) * Math.exp(-t * 7); if (i > dn) e *= Math.exp(-(i - dn) / SR * 5 / rel); return e * Math.min(1, (n - i) / 96); };
  if (inst.e === 'pluck') {
    const per = SR / f0 - (.5 - tone * .22), N = Math.max(2, Math.ceil(per)), fr = N - per, b = new Float32Array(N + 1); let lp = 0; const br = .12 + tone * .85;
    for (let i = 0; i <= N; i++) { lp += ((r() * 2 - 1) - lp) * br; b[i] = lp; }
    const pk = Math.max(...b.map(Math.abs)) || 1; let j = 0, prev = 0; const damp = Math.pow(.001, 1 / (f0 * (p.b ? 5 : 4.2)));
    for (let i = 0; i < n; i++) { const a = b[j], nx = b[(j + 1) % N]; const y = a * (1 - fr) + nx * fr; b[j] = (y * (.5 + tone * .22) + prev * (.5 - tone * .22)) * damp; prev = y; j = (j + 1) % N; const v = Math.tanh(a / pk * dv * .8) * nm * amp(i) * vel; L[i] = v; Rr[i] = v; }
  } else if (inst.e === 'saw') {
    const V = p.v || 1, phs = Array.from({ length: V }, () => r()), dt = Array.from({ length: V }, (_, k) => V > 1 ? Math.pow(2, ((k / (V - 1)) * 2 - 1) * (p.det || 0) / 1200) : 1), pan = Array.from({ length: V }, (_, k) => V > 1 ? (k % 2 ? 1 : -1) * (.25 + .75 * k / (V - 1)) : 0);
    for (let i = 0; i < n; i++) {
      const f = pitch(i); let l = 0, q = 0;
      for (let k = 0; k < V; k++) { const inc = f * dt[k] / SR; phs[k] += inc; if (phs[k] >= 1) phs[k] -= 1; let s = 2 * phs[k] - 1 - blep(phs[k], inc); if (p.sq) { const p2 = (phs[k] + .5) % 1; s = (s - (2 * p2 - 1 - blep(p2, inc))) * .7; } l += s * (1 - pan[k] * .7); q += s * (1 + pan[k] * .7); }
      const cf = ((p.cut || 2000) + (p.env || 0) * Math.exp(-i / SR * (p.ed || 4)) * (.4 + .6 * vel)) * Math.pow(2, (tone - .5) * 4) * (.6 + f0 / 900), a = amp(i) * vel * .62 / Math.sqrt(V);
      L[i] = Math.tanh(F(l, cf, .9)[0] * dv * .5) * nm * a * 1.3; Rr[i] = V > 1 ? Math.tanh(F2(q, cf, .9)[0] * dv * .5) * nm * a * 1.3 : L[i];
    }
  } else {
    const parts = 9, amps = [], brt = .35 + tone * .5; for (let k = 1; k <= parts; k++) amps.push(Math.pow(brt, k - 1) * (k % 7 ? 1 : .3));
    const phs = new Float64Array(parts).map(() => r());
    for (let i = 0; i < n; i++) {
      const f = pitch(i), t = i / SR; let v = 0, w = 0; ph += f / SR;
      if (inst.e === 'sub') { const pe = 1 + (p.k ? 2.6 : 1.5) * Math.exp(-t * 46); ph2 += f * pe / SR; v = Math.tanh(Math.sin(TAU * ph2) * dv) * nm * .9; v = F(v, 200 + tone * tone * 6000, .7)[0] * 1.05; w = v; }
      else if (inst.e === 'piano') { for (let k = 0; k < parts; k++) { const h = k + 1, fk = f0 * h * Math.sqrt(1 + .0004 * h * h); if (fk > 16000) break; phs[k] += fk / SR; const e = amps[k] * Math.exp(-t * (.35 + .5 * k) * (1 + f0 / 500)); v += Math.sin(TAU * phs[k]) * e; w += Math.sin(TAU * phs[k] * 1.0007 + k * .4) * e; } const hm = (r() * 2 - 1) * Math.exp(-t * 160) * .12; v = (v + F(hm, 1800, .7)[0]) * .42; w = (w + hm * .4) * .42; }
      else if (inst.e === 'fm') { const ix = p.i * (.4 + tone * 1.2) * Math.exp(-t * p.id) * (.5 + .5 * vel); v = Math.sin(TAU * ph + ix * Math.sin(TAU * ph * p.m)); w = Math.sin(TAU * ph * 1.0012 + ix * Math.sin(TAU * ph * p.m + .3)); if (p.tr) { const q = Math.sin(TAU * 4.6 * t) * p.tr; v *= 1 - q; w *= 1 + q; } v *= .55; w *= .55; }
      else if (inst.e === 'organ') { const H = [1, 2, 3, 4, 5, 6]; let g = 0; p.bars.forEach((b, k) => { v += Math.sin(TAU * ph * H[k]) * b; g += b; }); const q = (p.tr || 0) * Math.sin(TAU * 6.2 * t); w = v * (1 + q) / g * .7; v = v * (1 - q) / g * .7; }
      else if (inst.e === 'wind') { const nz = F(r() * 2 - 1, f * 2, 3)[1]; v = Math.sin(TAU * ph) + (p.pure ? 0 : Math.sin(TAU * ph * (p.od ? 3 : 2)) * (p.od ? .4 : .22) + Math.sin(TAU * ph * (p.od ? 5 : 3)) * .12) + nz * (p.pure ? .02 : .1); v *= .5; w = v; }
      else { const inc = f / SR, q = ph % 1, s = 2 * q - 1 - blep(q, inc), s2q = (ph * 1.004) % 1, s2 = 2 * s2q - 1; const u = s + s2 * .8; v = F(u, 700 + tone * 200, 6)[1] * .9 + F2(u, 1180, 7)[1] * .55 + F3(u, 2700, 8)[1] * .22; w = F4(u, 760 + tone * 200, 5)[1] + v * .4; v *= .45; w *= .4; }
      const a = amp(i) * vel, q = inst.e === 'sub' ? 1 : 0; L[i] = (q ? v : Math.tanh(v * (1 + p.drive)) ) * a; Rr[i] = (q ? w : Math.tanh(w * (1 + p.drive))) * a;
    }
  }
  return [L, Rr];
}
const ncache = new Map();
function noteC(inst, m, dur, vel, from) { const k = [inst.id, JSON.stringify(inst.p), m, dur.toFixed(3), vel.toFixed(2), inst.p.glide ? from || 0 : 0].join('|'); let x = ncache.get(k); if (!x) { x = note(inst, m, dur, vel, from); if (ncache.size > 180) ncache.delete(ncache.keys().next().value); ncache.set(k, x); } return x; }
const mix = (d, s, at, g) => { at = Math.round(at); const n = Math.min(s.length, d.length - at); for (let i = Math.max(0, -at); i < n; i++) d[at + i] += s[i] * g; };
/* pattern: {kit, lanes:{kick:[vel*16..]}, swing, set:{lane:{tune,decay,punch,pan,level}}}, steps per 16th */
function renderDrums(pt, bpm, beats) {
  const st = 60 / bpm / 4, n = Math.ceil(beats * 60 / bpm * SR) + SR * .5 | 0, L = new Float32Array(n), Rr = new Float32Array(n), len = pt.steps || 16;
  for (const [ln] of LANES) { const row = pt.lanes[ln]; if (!row || !row.some(v => v)) continue; const o = (pt.set || {})[ln] || {}, x = drum(pt.kit, ln, o), pan = o.pan || (ln === 'hat' ? .18 : ln === 'shaker' ? -.3 : ln === 'perc' ? .28 : 0), lv = o.level == null ? 1 : o.level;
    for (let i = 0; i < beats * 4; i++) { const v = row[i % len]; if (!v) continue; const at = (i * st + (i % 2 ? (pt.swing || 0) * st * .66 : 0)) * SR; mix(L, x, at, v * lv * (1 - Math.max(0, pan)) * .8); mix(Rr, x, at, v * lv * (1 + Math.min(0, pan)) * .8); } }
  return [L, Rr];
}
/* notes: [{t(beats),d(beats),m,v}] */
function renderNotes(inst, notes, bpm, beats) {
  const b = 60 / bpm, n = Math.ceil((beats * b + Math.max(.3, inst.p.r)) * SR), L = new Float32Array(n), Rr = new Float32Array(n), s = [...notes].sort((a, c) => a.t - c.t); let prev = 0; const lv = inst.p.level == null ? 1 : inst.p.level;
  for (const q of s) { if (q.t >= beats) continue; const pn = q.p || 0, [l, r] = noteC(inst, q.m + (q.f || 0) / 100, q.d * b, q.v == null ? .8 : q.v, prev); prev = q.m; mix(L, l, q.t * b * SR, .55 * lv * (1 - Math.max(0, pn))); mix(Rr, r, q.t * b * SR, .55 * lv * (1 + Math.min(0, pn))); }
  return [L, Rr];
}
G.Synth = { SR, KITS, LANES, drum, INST, byId, CATS, note, noteC, renderDrums, renderNotes, mtof, mix, rng };
})(typeof globalThis !== 'undefined' ? globalThis : self);
