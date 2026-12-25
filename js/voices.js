/* The voices. Each one is a recipe: how it tunes, which copies of you it adds, how big the voice is, and what it goes through after.
   The knobs on screen are the same for every voice and only bend the recipe, so nobody has to know what is inside. */
'use strict';
const FAM = { Real: ['#1FA37B', '#0F7A5C', '#9BF0CF', '#FFFFFF'], Tuned: ['#FFE07A', '#FFCF33', '#0E2326', '#0E2326'], Together: ['#8069F0', '#5B45CF', '#D6CAFF', '#FFFFFF'], Characters: ['#F0705A', '#CF4030', '#FFC4B5', '#FFFFFF'], Machines: ['#4C90F0', '#1F62C4', '#B4D8FF', '#FFFFFF'], Places: ['#D9629E', '#B03A78', '#FFC6E1', '#FFFFFF'] };
const at = (k, gain, pan, late, o) => ({ ...k, gain, pan, late, ...o }), dg = (deg, gain, pan, late, form) => ({ deg, gain, pan, late, form: form || 1 }), sm = (semi, form, gain, pan, late) => ({ semi, form, gain, pan: pan || 0, late: late || 0 });
/* t: speed in ms, strength, vibrato kept. pic: how the ribbon is drawn [heights of the voices, hardness, wobble] */
const V_ = (name, hint, fam, pic, o) => ({ name, hint, fam, pic, t: [100, .7, .8], main: {}, more: [], dry: 0, warm: .25, air: .35, drift: .1, space: .12, room: 'vplate', eq: [-2.5, 2], push: 9, ex: () => [], g: 1, ...o });
const VOICES = [
  V_('Untouched', 'Clean, no tuning', 'Real', [[0], 0, 0], { raw: 1, warm: 0, air: 0, space: 0, drift: 0, eq: [0, 0], push: 0 }),
  V_('Natural glow', 'Fixes only the misses', 'Real', [[0], .1, .1], { t: [110, .72, .85], air: .45, warm: .3, space: .15 }),
  V_('Silk', 'Smooth and warm', 'Real', [[0], .2, .25], { t: [70, .85, .75], warm: .55, air: .3, space: .2, room: 'bighall', eq: [-2, .5] }),
  V_('Close up', 'Right by your ear', 'Real', [[0], .05, .05], { t: [140, .6, .95], warm: .4, air: .5, space: .03, push: 13, eq: [-1, 1.5] }),
  V_('Gold', 'Radio polish', 'Real', [[0, .4], .15, .1], { t: [50, .9, .6], more: [at({ semi: .1, form: .985 }, .28, -.8, 12), at({ semi: -.1, form: 1.015 }, .28, .8, 19)], warm: .35, air: .6, space: .17, eq: [-3, 3], push: 12 }),
  V_('Soft focus', 'Air and a little haze', 'Real', [[0, .5], .1, .3], { t: [90, .8, .8], warm: .5, air: .25, space: .34, room: 'dream', eq: [-2, -1], push: 6 }),
  V_('Radio', 'Tuned, still human', 'Tuned', [[0], .45, .05], { t: [28, .95, .4], air: .5, space: .15, eq: [-3.5, 3], push: 12, drift: .05 }),
  V_('On the note', 'Quick and exact', 'Tuned', [[0], .7, 0], { t: [8, 1, .15], air: .45, space: .13, eq: [-3.5, 3], push: 12, drift: 0 }),
  V_('Locked', 'The hard edge', 'Tuned', [[0], 1, 0], { t: [0, 1, 0], air: .5, space: .16, eq: [-4, 3.5], push: 14, drift: 0 }),
  V_('Glass', 'High, bright, sharp', 'Tuned', [[1.4], .95, 0], { t: [0, 1, 0], main: { semi: 0, form: 1.24 }, air: .8, warm: .1, space: .2, eq: [-6, 5], push: 15, drift: 0 }),
  V_('Night shift', 'Plus an octave below', 'Tuned', [[0, -2.4], .6, 0], { t: [15, 1, .2], more: [sm(-12, .92, .42)], air: .35, warm: .45, space: .13, push: 13, drift: 0 }),
  V_('Glide', 'Slides between notes', 'Tuned', [[0], .3, .6], { t: [210, 1, 0], air: .4, space: .22, room: 'bighall' }),
  V_('Two of me', 'A third above you', 'Together', [[0, 1.2], .3, .1], { t: [40, .9, .6], more: [dg(2, .55, .45, 9)], space: .17 }),
  V_('Second below', 'A third under you', 'Together', [[0, -1.2], .3, .1], { t: [40, .9, .6], more: [dg(-2, .6, -.45, 9)], space: .16 }),
  V_('Full choir', 'Five voices in key', 'Together', [[0, 1.1, 2.1, -1.1, -2.1], .25, .15], { t: [30, .95, .5], more: [dg(2, .42, -.8, 8), dg(4, .36, .8, 14), dg(-3, .4, .4, 11), dg(-7, .36, -.35, 18, .95)], space: .26, room: 'bighall', drift: .25 }),
  V_('Stadium', 'Huge and wide', 'Together', [[0, .5, 1, -.5, -1], .2, .2], { t: [45, .9, .6], more: [sm(.14, .98, .5, -1, 15), sm(-.13, 1.02, .5, 1, 23), sm(-12, .95, .26, 0, 9), sm(12, 1.04, .16, 0, 12)], space: .34, room: 'bighall', drift: .3 }),
  V_('Late sevenths', 'Smooth R&B chord', 'Together', [[0, 1, 1.9, 2.7], .4, .1], { t: [20, 1, .3], more: [dg(2, .4, -.7, 7), dg(4, .36, .7, 11), dg(6, .3, 0, 15)], space: .24, warm: .5 }),
  V_('Sunday', 'Gospel stack', 'Together', [[0, 1.2, 2.2, -2.2], .2, .3], { t: [45, .9, .8], more: [dg(2, .5, -.6, 9), dg(4, .46, .6, 14), dg(-7, .4, 0, 6, .94)], space: .3, room: 'bighall', drift: .3 }),
  V_('High angel', 'An octave above', 'Together', [[0, 2.5], .3, .25], { t: [40, .9, .6], more: [sm(12, 1.08, .34, .2, 10)], air: .55, space: .3, room: 'dream' }),
  V_('Low shadow', 'An octave below', 'Together', [[0, -2.5], .3, .1], { t: [50, .85, .6], more: [sm(-12, .9, .5, 0, 5)], warm: .5, space: .12 }),
  V_('Squeak', 'Fast and tiny', 'Characters', [[2.2], .3, .1], { t: [40, .8, .5], main: { semi: 9, form: 1.42 }, space: .1 }),
  V_('Little one', 'Younger you', 'Characters', [[1.3], .2, .1], { t: [60, .7, .7], main: { semi: 4, form: 1.2 }, space: .1 }),
  V_('Big man', 'Deep and heavy', 'Characters', [[-1.6], .1, .05], { t: [80, .6, .7], main: { semi: -4, form: .82 }, warm: .55, eq: [-1, 3], space: .08, push: 13 }),
  V_('Cave', 'Deeper, far inside', 'Characters', [[-2.3, -1.7], .1, .2], { t: [90, .5, .8], main: { semi: -7, form: .74 }, more: [sm(-12, .7, .4, 0, 14)], warm: .5, space: .34, room: 'chamber' }),
  V_('Twin demon', 'Two at once', 'Characters', [[0, -2.6, -2.1], .5, .3], { t: [0, 0, 1], main: { gain: .55 }, more: [sm(-12, .72, .9, -.25, 4), sm(-11.6, .76, .6, .3, 21)], space: .2, ex: a => [fx('crunch', { drive: .35, mix: .3 * a })] }),
  V_('Ghost', 'Words arrive early', 'Characters', [[.6, 1.2], .1, .8], { t: [120, .6, .8], main: { semi: 2, form: 1.1 }, warm: .2, space: .4, room: 'dream', ex: a => [fx('reverse', { mix: .45 * a })] }),
  V_('Opera', 'Big slow vibrato', 'Characters', [[.3], .05, 1], { t: [60, .9, .2], main: { vib: .75, vr: 5.2, form: .95 }, space: .34, room: 'bighall', warm: .4 }),
  V_('Dizzy', 'Wanders off the note', 'Characters', [[0], .1, 1.3], { t: [0, 0, 1], main: { wander: 1.7 }, space: .16 }),
  V_('Talking synth', 'A keyboard says it', 'Machines', [[0, 1, 2], 1, 0], { t: [0, 1, 0], air: .3, warm: .2, space: .14, eq: [0, 2], ex: (a, P) => [fx('vocoder', { note: 36 + P.key % 12, chord: .7, mix: Math.min(1, .95 * a) })] }),
  V_('Robot', 'One note only', 'Machines', [[0], 1.3, 0], { t: [0, 1, 0], main: { robot: 1 }, drift: 0, space: .1, eq: [-3, 3] }),
  V_('Circuit', 'Broken and glitchy', 'Machines', [[0, .5], 1.2, .2], { t: [0, 1, 0], main: { form: 1.1 }, drift: 0, space: .1, ex: a => [fx('crush', { drive: .72, mix: .5 * a, tone: 7000 }), fx('chop', { beat: 0, length: .72, pat: 5, mix: .55 * a })] }),
  V_('Satellite', 'From very far up', 'Machines', [[1, 1.6], 1, .5], { t: [0, 1, 0], main: { form: 1.18 }, more: [dg(4, .3, .6, 12)], drift: 0, space: .3, room: 'dream', ex: a => [fx('ring', { freq: 640, mix: .22 * a }), fx('flanger', { mix: .4 * a })] }),
  V_('Organ mouth', 'Funk talkbox', 'Machines', [[-.6, .4, 1.4], .9, .1], { t: [0, 1, 0], warm: .6, space: .12, eq: [1, 1], ex: (a, P) => [fx('vocoder', { note: 40 + P.key % 12, chord: 1, sharp: .9, release: .09, mix: Math.min(1, .9 * a) }), fx('crunch', { drive: .3, mix: .35 })] }),
  V_('Metal', 'Bell in the voice', 'Machines', [[.5], 1.1, .4], { t: [0, 1, 0], drift: 0, space: .18, ex: a => [fx('ring', { freq: 330, mix: .42 * a })] }),
  V_('Phone call', 'Thin and close', 'Places', [[0], 0, .1], { t: [120, .5, .9], warm: .1, air: 0, space: 0, push: 14, ex: a => [fx('phone', { lo: 380 + 120 * a, hi: 3400 - 500 * a }), fx('crunch', { drive: .22, mix: .3 * a })] }),
  V_('Megaphone', 'Loud and rough', 'Places', [[.2], .2, .2], { t: [120, .4, .9], warm: .2, air: 0, space: .06, room: 'chamber', push: 16, ex: a => [fx('phone', { lo: 620, hi: 3900 }), fx('dist', { drive: .62, tone: 5200, mix: .75 * a })] }),
  V_('Under water', 'Muffled, floating', 'Places', [[-.6], 0, .9], { t: [90, .6, .8], air: 0, warm: .3, space: .3, room: 'dream', ex: a => [fx('ladder', { cut: 1500 - 750 * a, peak: 2.2 }), fx('wobble', { depth: 2.2 * a, slow: .8, tone: 9000 })] }),
  V_('Far away', 'Down a long hall', 'Places', [[0, .3, .6], 0, .4], { t: [100, .6, .8], air: .1, space: .62, room: 'bighall', eq: [-7, -1] }),
  V_('Old tape', 'Warm and wobbly', 'Places', [[-.2], .1, .7], { t: [90, .6, .8], warm: .85, air: 0, space: .1, ex: a => [fx('wobble', { depth: 1.7 * a, flutter: .5, tone: 6500 })] }),
  V_('Tiled room', 'Sharp short echo', 'Places', [[0, .3], .1, .1], { t: [100, .6, .8], air: .5, space: .36, room: 'room', eq: [-3, 2] })
];
/* measured, so switching voices never jumps in loudness */
const VTRIM = { 'Big man': -2.3, 'Cave': 0.0, 'Circuit': -1.5, 'Close up': 1.3, 'Dizzy': 2.6, 'Far away': 7.6, 'Full choir': 3.9, 'Ghost': 3.7, 'Glass': 7.2, 'Glide': 4.1, 'Gold': 2.5, 'High angel': 2.2, 'Late sevenths': -2.6, 'Little one': 3.3, 'Locked': 5.3, 'Low shadow': -2.4, 'Megaphone': -10.2, 'Metal': 4.3, 'Natural glow': 3.0, 'Night shift': -0.4, 'Old tape': -9.1, 'On the note': 4.7, 'Opera': 1.4, 'Organ mouth': -12.9, 'Phone call': -1.2, 'Radio': 4.8, 'Robot': 5.8, 'Satellite': 3.5, 'Second below': 3.5, 'Silk': -3.4, 'Soft focus': -4.0, 'Squeak': 5.3, 'Stadium': 3.7, 'Sunday': 4.1, 'Talking synth': 1.0, 'Tiled room': 2.8, 'Twin demon': -0.1, 'Two of me': 4.0, 'Under water': 7.8 };
const VO = Object.fromEntries(VOICES.map(v => [v.name, v]));
const myVoices = () => KV.get('voices', []);
/* knob settings of a voice: what the person turned, or what the recipe says */
const vDef = n => { const v = VO[n]; return { n, amt: .8, speed: v.t[0], keep: v.t[2], size: 1, warm: v.warm, air: v.air, drift: v.drift, second: 0, space: v.space }; };
function voiceChain(s, P) {
  const v = VO[s.n]; if (!v || v.raw) return []; const a = clamp(s.amt / .8, 0, 1.25), k = Math.min(1, a), m = v.main, main = { form: (1 + ((m.form || 1) - 1) * a) * s.size, gain: (m.gain == null ? 1 : m.gain) * v.g, pan: 0 };
  if (m.semi) main.semi = m.semi * a; if (m.vib) { main.vib = m.vib * a; main.vr = m.vr; } if (m.wander) main.wander = m.wander * a; if (m.robot) main.robot = 45 + ((P.key || 0) + 3) % 12;
  const more = v.more.map(q => ({ ...q, form: (q.form || 1) * s.size, gain: q.gain * a * v.g })); if (s.second > .02) more.push({ deg: 2, form: s.size, gain: s.second * .6 * v.g, pan: .5, late: 10 });
  const L = [fx('vox', { speed: s.speed, amount: Math.min(1, v.t[1] * a), keep: s.keep, drift: s.drift, dry: 0, parts: [main, ...more] })];
  L.push(fx('eq', eqb(m.semi < 0 ? 55 : 85, [280, v.eq[0]], [1100, 0], [3800, v.eq[1]], [10500, 1 + s.air * 2.5]))); L.push(fx('deess', { threshold: -30 })); if (v.push) L.push(fx('slam', { push: v.push, ratio: 4, release: .14, out: -v.push * .34 }));
  L.push(fx('tape', { drive: s.warm * .8, tone: 17000 - s.warm * 6000, mix: Math.min(1, s.warm * 1.6) }), fx('air', { amount: s.air * .75 })); v.ex(k, P).forEach(f => L.push(f)); if (s.space > .01) L.push(v.room === 'room' ? fx('room', { time: .45, tone: .9, mix: s.space }) : fx(v.room, { mix: s.space })); L.push(fx('trim', { db: (VTRIM[s.n] || 0) * k })); return L.map((f, i) => ({ ...f, id: 'v' + i, v: 1 }));
}
const rebuildVoice = t => { t.fx = [...(t.v ? voiceChain(t.v, E.P) : []), ...t.fx.filter(f => !f.v)]; };
async function setVoice(t, n, quiet) { if (!quiet) Proj.mark(); const mine = myVoices().find(v => v.id === n); t.v = mine ? { ...mine.s, mine: mine.id } : vDef(n); rebuildVoice(t); t.amount = 1; Proj.save(); await E.rewire(); }
/* while a knob moves, only the settings travel; the chain is rebuilt when an effect has to appear or go */
function tweakVoice(t, k, val, done) { t.v[k] = val; const L = voiceChain(t.v, E.P), old = t.fx.filter(f => f.v), same = L.length === old.length && L.every((f, i) => f.t === old[i].t); if (same) { const s = E.strips.get(t.id); L.forEach((f, i) => { old[i].p = f.p; const n = s && s.nodes[f.id]; if (n && n.set) n.set(f.p); }); } if (done) { if (!same) { rebuildVoice(t); E.rewire(); } Proj.save(); } }
const voiceName = t => t.v ? (t.v.mine && (myVoices().find(v => v.id === t.v.mine) || {}).name) || t.v.n : t.k === 'audio' ? 'Untouched' : '';
/* the picture: one ribbon for every voice you hear, stepped when it is hard, shaking when it wobbles */
function ribbon(n, w, h, sw, al) { const v = VO[n], [L, hard, wob] = v.pic, col = FAM[v.fam][2], M = Math.max(24, Math.min(90, w / 3 | 0)); let rs = 0; for (const c of n) rs += c.charCodeAt(0); const span = Math.max(1.6, Math.max(...L.map(Math.abs)) + 1.1); let o = ''; sw = sw || 1; L.forEach((l, j) => { const up = [], dn = []; for (let i = 0; i <= M; i++) { const u = i / M; let y = Math.sin(u * Math.PI * 2 * (1.15 + .1 * (rs % 5)) + rs * .7 + j * .35) * .42 + Math.sin(u * Math.PI * 5.4 + rs) * .16; if (wob > .35) y += Math.sin(u * Math.PI * 2 * (wob < 1.1 ? 7 : 1.7) + j) * .16 * wob; if (hard > .4) { const q = hard < .9 ? .36 : .5, k = Math.round(y / q) * q; y = y * (1 - Math.min(1, hard)) + k * Math.min(1, hard); } if (hard > 1.25) y = 0; const cy = h * (.56 - (l * .62 + y * .8) / span * .4), th = h * .105 * sw * (Math.sin(Math.PI * u) ** .6 * .8 + .16) * (1 + .45 * Math.sin(u * 17 + rs + j)) / (1 + .13 * (L.length - 1)); up.push((u * w).toFixed(1) + ' ' + (cy - th).toFixed(1)); dn.push((u * w).toFixed(1) + ' ' + (cy + th).toFixed(1)); } o += `<path d="M${up.concat(dn.reverse()).join('L')}Z" fill="${j && j % 2 ? '#FFFFFF' : col}" opacity="${j ? (j % 2 ? .38 : .5) : al || .82}"/>`; }); return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">${o}</svg>`; }
const vbg = n => { const f = FAM[VO[n].fam]; return `linear-gradient(165deg,${f[0]},${f[1]} 62%)`; };
