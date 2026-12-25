/* Loops that come with the studio, and the genre names */
(function (G) {
'use strict';
const row = (s) => [...s.replace(/\s/g, '')].map(c => ({ X: 1, x: .72, o: .42 })[c] || 0);
const chord = (t, d, ms, v, st) => ms.map((m, i) => ({ t: t + i * (st || 0), d: d - i * (st || 0), m, v: v || .7 }));
const prog = (cs, d, v, st) => cs.flatMap((c, i) => chord(i * d, d * .98, c, v, st));
const line = (s) => s.map(([t, d, m, v]) => ({ t, d, m, v: v || .8 }));
/* all in A minor; the app shifts them to the song's key */
const DR = {
  dusty: { kit: 'dusty', swing: .3, lanes: { kick: row('X..x..x...x.....'), snare: row('....X.......X..o'), hat: row('x.xox.x.x.xox.xo'), open: row('..............o.'), rim: row('.......o......o.') } },
  trap: { kit: 'trap', swing: 0, lanes: { kick: row('X......x..X.....'), clap: row('........X.......'), snare: row('........x.......'), hat: row('x.x.x.xxx.x.xoxo'), open: row('......o.........'), perc: row('...o.......o....') } },
  afro: { kit: 'afro', swing: .12, lanes: { kick: row('X..x..x.X..x..x.'), rim: row('..x..x....x..x..'), snare: row('....o..x....o..x'), shaker: row('xoxoxoxoxoxoxoxo'), perc: row('..o...o.x...o.x.'), hat: row('..x...x...x...x.') } },
  boom: { kit: 'boom', swing: .42, lanes: { kick: row('X.....x.x.x.....'), snare: row('....X.......X...'), hat: row('x.x.x.x.x.x.x.xo') } },
  house: { kit: 'house', swing: .06, lanes: { kick: row('X...X...X...X...'), clap: row('....X.......X...'), open: row('..x...x...x...x.'), shaker: row('oxoxoxoxoxoxoxox'), hat: row('x..xx..xx..xx..x') } },
  soft: { kit: 'soft', swing: .5, lanes: { kick: row('X......x..x.....'), snare: row('....x.......x...'), hat: row('x.o.x.o.x.o.x.oo'), rim: row('..........o.....') } }
};
const P1 = [[57, 60, 64], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62]], P2 = [[57, 60, 64, 67], [50, 57, 60, 65], [52, 59, 62, 67], [57, 60, 64, 71]], P3 = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [57, 60, 64, 67]], P4 = [[57, 64, 69, 72], [55, 62, 67, 71], [53, 60, 65, 69], [52, 59, 64, 68]];
const bass = (r, pat) => r.flatMap((m, i) => pat.map(([t, d, o]) => ({ t: i * 4 + t, d, m: m + (o || 0), v: .85 })));
const LOOPS = [
  { id: 'dusty', name: 'Dusty kit', k: 'drum', c: 3, d: DR.dusty, beats: 4 }, { id: 'halftime', name: 'Half time', k: 'drum', c: 3, d: DR.trap, beats: 4 }, { id: 'afro', name: 'Afro groove', k: 'drum', c: 3, d: DR.afro, beats: 4 },
  { id: 'subwalk', name: 'Sub walk', k: 'note', c: 4, i: '808s-basement-sub', n: bass([33, 29, 36, 31], [[0, 1.4], [1.75, .5], [2.5, 1.2]]), beats: 16 }, { id: 'pulse', name: 'Low pulse', k: 'note', c: 4, i: 'bass-rubber', n: bass([33, 29, 36, 31], [[0, .4], [.75, .3], [1.5, .4], [2, .4], [2.75, .3], [3.5, .4, 12]]), beats: 16 }, { id: 'slide', name: 'Slide', k: 'note', c: 4, i: '808s-slow-slide', n: bass([33, 33, 29, 31], [[0, 2.2], [2.5, .6, 7], [3.25, .7, 3]]), beats: 16 },
  { id: 'felt', name: 'Felt chords', k: 'note', c: 5, i: 'keyboards-felt-keys', n: prog(P1, 4, .7, .02), beats: 16 }, { id: 'bell', name: 'Bell line', k: 'note', c: 5, i: 'synths-bell-line', n: line([[0, .5, 76], [.75, .5, 72], [1.5, 1, 69], [3, .5, 71], [4, .5, 72], [4.75, .5, 69], [5.5, 2, 65], [8, .5, 76], [8.75, .5, 79], [9.5, 1, 72], [11, .5, 74], [12, .5, 71], [12.75, .5, 67], [13.5, 2, 74]]), beats: 16 }, { id: 'organ', name: 'Organ stab', k: 'note', c: 5, i: 'organs-prayer-organ', n: P1.flatMap((c, i) => [0, 1.5, 2.75].flatMap(t => chord(i * 4 + t, .35, c.map(m => m + 12), .6))), beats: 16 },
  { id: 'choir', name: 'Choir air', k: 'note', c: 1, i: 'voices-choir-air', n: prog(P3, 4, .55), beats: 16 }, { id: 'chop', name: 'Vox chop', k: 'note', c: 1, i: 'voices-vox-stab', n: line([[0, .3, 69], [.5, .25, 72], [1.25, .3, 76], [2.5, .3, 72], [4, .3, 69], [4.5, .25, 72], [5.25, .3, 77], [6.5, .3, 76], [8, .3, 67], [8.5, .25, 72], [9.25, .3, 76], [10.5, .3, 74], [12, .3, 67], [12.5, .25, 71], [13.25, .3, 74], [14.5, .3, 79]]), beats: 16 }, { id: 'strum', name: 'Nylon strum', k: 'note', c: 1, i: 'guitars-nylon', n: P2.flatMap((c, i) => [...chord(i * 4, 1.8, c, .75, .035), ...chord(i * 4 + 2.5, 1.3, c, .55, .025)]), beats: 16 }
];
const GENRES = ['Hip hop', 'Trap', 'R&B and soul', 'Pop', 'Rock', 'Afro', 'Drill', 'Gospel', 'Dancehall', 'Dance', 'Latin', 'Country', 'K-pop', 'Jazz', 'Lo-fi'];
G.Content = { DR, LOOPS, GENRES, row };
})(typeof globalThis !== 'undefined' ? globalThis : self);
