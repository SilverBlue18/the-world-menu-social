// pp.js — the ketchup cast as CUT PAPER IN NATURAL COLOURS (each piece the colour it really has; red only where it's red).
// Generic paper tools come from lb.js (papercut-red kit: grain, wobble, motifs, shadows, bake/put). Faces are swappable
// dark-paper pieces, as in folk paper-cut. Local coordinates: origin = bottom centre, y up is negative.
import { piece, bake, put, halo, circ, heartPts, cv, P, Pl, trace, cut, cutTaper, crescentRows, sawRow, crescent, cloudCut, coin, swirl, dots, rosette } from './lb.js';
export { piece, bake, put, halo, circ, heartPts, cv, P, Pl, trace, cut, cutTaper, crescentRows, sawRow, crescent, cloudCut, coin, swirl, dots, rosette };
export const COL = { ink: '#2B2B2B', cream: '#F4ECD8', white: '#FBF8F0', red: '#C8202A', tomato: '#D7372F', leaf: '#3E7A3E', cork: '#8A6A4A', silver: '#D3DADE', silverD: '#9FAEB6',
  gold: '#E8B33C', terra: '#B5552A', terraD: '#5A2A1A', porcelain: '#F4F1EA', blue: '#3D6FA8', wood: '#8A5A3A', woodL: '#B58A57', glass: '#DCE8EC', brick: '#A0523A', navy: '#23395B' };
const TAU = Math.PI * 2;
export function face(c, x, y, k, mood = 'happy') {
  const E = (s) => x + s * 30 * k, sh = { shadow: .18, blur: 3, off: [2, 3] };
  for (const s of [-1, 1]) {
    if (mood === 'shock' || mood === 'round') piece(c, COL.ink, P(circ(E(s), y, 11 * k, 14 * k, 20), true, .2, 7 + s), null, sh);
    else if (mood === 'heart') piece(c, COL.red, P(heartPts(E(s), y, 14 * k), true, .2, 7 + s), null, sh);
    else if (mood === 'sad') piece(c, COL.ink, P([[E(s) - 15 * k, y - 4 * k], [E(s), y + 8 * k], [E(s) + 15 * k, y - 4 * k], [E(s), y + 2 * k]], true, .2, 7 + s), null, sh);
    else if (mood === 'wink' && s > 0) piece(c, COL.ink, Pl([[E(s) - 15 * k, y - 2 * k], [E(s) + 15 * k, y - 2 * k], [E(s) + 15 * k, y + 4 * k], [E(s) - 15 * k, y + 4 * k]], true, .2, 8), null, sh);
    else piece(c, COL.ink, P([[E(s) - 16 * k, y + 4 * k], [E(s), y - 10 * k], [E(s) + 16 * k, y + 4 * k], [E(s), y - 3 * k]], true, .2, 7 + s), null, sh);
  }
  if (mood === 'shock' || mood === 'round') piece(c, COL.ink, P(circ(x, y + 40 * k, 13 * k, 17 * k, 20), true, .2, 9), null, sh);
  else if (mood === 'sad') piece(c, COL.ink, P([[x - 22 * k, y + 46 * k], [x, y + 32 * k], [x + 22 * k, y + 46 * k], [x, y + 40 * k]], true, .2, 9), null, sh);
  else if (mood === 'flat') piece(c, COL.ink, Pl([[x - 18 * k, y + 36 * k], [x + 18 * k, y + 36 * k], [x + 18 * k, y + 42 * k], [x - 18 * k, y + 42 * k]], true, .2, 9), null, sh);
  else piece(c, COL.ink, P([[x - 26 * k, y + 30 * k], [x, y + 50 * k], [x + 26 * k, y + 30 * k], [x, y + 40 * k]], true, .2, 9), null, sh);
  if (mood !== 'shock') for (const s of [-1, 1]) piece(c, '#F29A8E', P(circ(x + s * 52 * k, y + 26 * k, 10 * k, 6 * k, 16), true, .2, 11 + s), null, { shadow: 0 });
}
const BOT = s => [[-.8, 0], [-1, -.4], [-1.02, -2.6], [-.72, -3.2], [-.38, -3.48], [-.36, -4.6], [.36, -4.6], [.38, -3.48], [.72, -3.2], [1.02, -2.6], [1, -.4], [.8, 0]].map(([x, y]) => [x * s, y * s]);
export function bottle(c, o = {}) {   // s = 110 → ~506 px tall without cork
  const s = o.s || 110, k = s / 110;
  piece(c, COL.red, Pl(BOT(s), true, .5, 3), q => { sawRow(q, [[-100 * k, -50 * k], [100 * k, -50 * k]], 8 * k, 11 * k, -1); cutTaper(q, [[-80 * k, -300 * k], [-84 * k, -150 * k]], 6 * k); }, { shadow: .45 });
  piece(c, COL.cream, P(circ(0, -228 * k, 82 * k, 96 * k, 40), true, .4, 4), null, { shadow: .3 });
  face(c, 0, -244 * k, 1.1 * k, o.mood || 'happy');
  piece(c, COL.cream, Pl([[-44 * k, -492 * k], [44 * k, -492 * k], [44 * k, -462 * k], [-44 * k, -462 * k]], true, .4, 5), null, { shadow: .3 });
  piece(c, COL.cream, Pl([[-112 * k, -120 * k], [112 * k, -120 * k], [108 * k, -72 * k], [-108 * k, -72 * k]], true, .4, 6), q => { q.save(); q.globalCompositeOperation = 'destination-out'; q.font = `900 ${34 * k}px Superclarendon`; q.textAlign = 'center'; q.fillStyle = '#000'; q.fillText('KETCHUP', 0, -83 * k); q.restore(); }, { shadow: .3 });
}
export function cork(c, s = 110) { const k = s / 110; piece(c, COL.cork, Pl([[-32 * k, 0], [-34 * k, -64 * k], [34 * k, -64 * k], [32 * k, 0]], true, .5, 8), q => dots(q, [[-10 * k, -30 * k], [12 * k, -42 * k]], 4 * k)); }
export function fishTail(c, k = 1) {
  piece(c, COL.silver, Pl([[-30 * k, 0], [-32 * k, -90 * k], [-16 * k, -132 * k], [-62 * k, -205 * k], [-10 * k, -172 * k], [0, -156 * k], [10 * k, -172 * k], [62 * k, -205 * k], [16 * k, -132 * k], [32 * k, -90 * k], [30 * k, 0]], true, .4, 6),
    q => { for (let i = 0; i < 4; i++) crescent(q, 0, -18 * k - i * 28 * k, 16 * k, Math.PI * .15, Math.PI * .85, 4 * k); for (const s of [-1, 1]) cutTaper(q, [[s * 10 * k, -160 * k], [s * 44 * k, -196 * k]], 3 * k); });
}
export const jarPts = s => [[-.3, 0], [-.46, -.25], [-.48, -.55], [-.36, -.78], [-.22, -.86], [-.24, -.93], [.24, -.93], [.22, -.86], [.36, -.78], [.48, -.55], [.46, -.25], [.3, 0]].map(([x, y]) => [x * s, y * s]);
export function jar(c, o = {}) {   // s = 420
  const s = o.s || 420;
  piece(c, COL.terra, P(jarPts(s), true, .4, 13), q => { crescentRows(q, -s * .46, -s * .36, s * .46, -s * .12, s * .045, s * .013, 0, .72); sawRow(q, [[-s * .44, -s * .66], [s * .44, -s * .66]], s * .025, s * .03, 1); sawRow(q, [[-s * .4, -s * .1], [s * .4, -s * .1]], s * .025, s * .03, -1); coin(q, 0, -s * .76, s * .04); }, { shadow: .45 });
  face(c, 0, -s * .5, s / 380, o.mood || 'happy');
  piece(c, COL.cream, Pl([[-s * .27, -s * .93], [-s * .2, -s * 1.03], [0, -s * 1.07], [s * .2, -s * 1.03], [s * .27, -s * .93], [s * .1, -s * .88], [-s * .1, -s * .88]], true, .5, 14), q => sawRow(q, [[-s * .22, -s * .92], [s * .22, -s * .92]], 8, 10, -1));
  piece(c, COL.red, Pl([[-s * .26, -s * .94], [s * .26, -s * .94], [s * .26, -s * .92], [-s * .26, -s * .92]], true, .3, 15), null, { shadow: .2 });
}
export function teapot(c, o = {}) {   // the English merchant: blue-and-white porcelain, top hat, monocle, moustache. s = 300
  const s = o.s || 300;
  piece(c, COL.porcelain, P([[-.5, -.5], [-.78, -.72], [-.92, -.98], [-.82, -.8], [-.5, -.62]].map(([x, y]) => [x * s, y * s]), true, .4, 7), null, { shadow: .3 });
  piece(c, COL.porcelain, P(circ(s * .52, -s * .5, s * .2, s * .24, 24), true, .3, 8), q => cut(q, r => trace(r, circ(s * .52, -s * .5, s * .1, s * .14, 20))), { shadow: .3 });
  piece(c, COL.porcelain, P([[-.5, 0], [-.6, -.2], [-.6, -.6], [-.4, -.85], [0, -.9], [.4, -.85], [.6, -.6], [.6, -.2], [.5, 0]].map(([x, y]) => [x * s, y * s]), true, .4, 9), null, { shadow: .4 });
  for (let i = -3; i <= 3; i++) piece(c, COL.blue, P(circ(i * s * .14, -s * .14, s * .035, s * .035, 14), true, .2, 20 + i), null, { shadow: 0 });
  piece(c, COL.blue, Pl([[-s * .56, -s * .26], [s * .56, -s * .26], [s * .56, -s * .22], [-s * .56, -s * .22]], true, .2, 30), null, { shadow: 0 });
  face(c, 0, -s * .58, s / 380, o.mood || 'happy');
  c.save(); c.strokeStyle = COL.ink; c.lineWidth = s * .018; c.beginPath(); c.arc(s * .1, -s * .58, s * .07, 0, TAU); c.stroke(); c.restore();
  piece(c, COL.ink, P([[0, -s * .43], [-s * .18, -s * .47], [-s * .26, -s * .39], [-s * .18, -s * .43], [0, -s * .38], [s * .18, -s * .43], [s * .26, -s * .39], [s * .18, -s * .47]], true, .3, 10), null, { shadow: .2 });
  c.save(); c.translate(0, -s * .9); c.rotate(o.hat || .1);
  piece(c, COL.ink, Pl([[-s * .36, 0], [s * .36, 0], [s * .36, -s * .05], [s * .22, -s * .05], [s * .22, -s * .45], [-s * .22, -s * .45], [-s * .22, -s * .05], [-s * .36, -s * .05]], true, .3, 11), null, { shadow: .35 });
  piece(c, COL.red, Pl([[-s * .22, -s * .1], [s * .22, -s * .1], [s * .22, -s * .15], [-s * .22, -s * .15]], true, .2, 12), null, { shadow: 0 });
  c.restore();
}
export function shroom(c, kind, o = {}) {   // the fake ketchups. s = 260
  const s = o.s || 260;
  if (kind === 'mushroom') {
    piece(c, COL.cream, P([[-.25, 0], [-.22, -.6], [.22, -.6], [.25, 0]].map(([x, y]) => [x * s, y * s]), true, .4, 21), null, { shadow: .35 }); face(c, 0, -s * .36, s / 560, o.mood);
    piece(c, '#8A4A2A', P([[-.6, -.52], [-.5, -.8], [-.2, -.98], [.2, -.98], [.5, -.8], [.6, -.52]].map(([x, y]) => [x * s, y * s]), true, .4, 22), null, { shadow: .4 });
    for (const [x, y, r] of [[-.3, -.72, .06], [0, -.86, .05], [.3, -.7, .06], [-.1, -.64, .04], [.16, -.6, .04]]) piece(c, COL.cream, P(circ(x * s, y * s, r * s, r * s * .8, 16), true, .2, x * 100), null, { shadow: 0 });
  } else if (kind === 'walnut') {
    piece(c, '#B08A5A', P(circ(0, -s * .48, s * .44, s * .48, 40), true, .6, 23), q => { cutTaper(q, [[0, -s * .95], [s * .03, -s * .6], [-s * .02, -s * .3], [0, -s * .02]], s * .02); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = s * (.15 + (i % 3) * .08), x = Math.cos(a) * r * (i % 2 ? 1 : -1), y = -s * .5 + Math.sin(a) * r; cutTaper(q, [[x, y], [x + s * .07, y + s * .03], [x + s * .12, y - s * .02]], s * .014); } }, { shadow: .4 });
    face(c, 0, -s * .5, s / 560, o.mood);
  } else {
    piece(c, '#9A978F', P([[-.62, -.36], [-.5, -.12], [0, 0], [.5, -.12], [.62, -.36]].map(([x, y]) => [x * s, y * s]), true, .4, 24), q => { for (let i = -4; i <= 4; i++) cutTaper(q, [[i * s * .1, -s * .33], [i * s * .08, -s * .06]], s * .013); }, { shadow: .4 });
    face(c, 0, -s * .22, s / 640, o.mood);
    c.save(); c.translate(0, -s * .38); c.rotate(-.35); piece(c, '#7E7B74', P([[-.62, 0], [-.5, -.24], [0, -.36], [.5, -.24], [.62, 0]].map(([x, y]) => [x * s, y * s]), true, .4, 25), q => { for (let i = -4; i <= 4; i++) cutTaper(q, [[i * s * .1, -s * .03], [i * s * .07, -s * .28]], s * .012); }, { shadow: .35 }); c.restore();
    piece(c, COL.white, P(circ(0, -s * .42, s * .07, s * .07, 20), true, .2, 26), null, { shadow: .25 });
  }
}
export function flask(c, o = {}) {   // the 1812 scientist: glass flask, amber liquid, spectacles, bow tie. s = 380
  const s = o.s || 380, pts = [[-.1, -1], [-.1, -.7], [-.4, -.12], [-.36, 0], [.36, 0], [.4, -.12], [.1, -.7], [.1, -1]].map(([x, y]) => [x * s, y * s]);
  piece(c, COL.glass, Pl(pts, true, .4, 31), null, { shadow: .4 });
  piece(c, COL.gold, Pl([[-.27, -.36], [.27, -.36], [.4, -.12], [.36, 0], [-.36, 0], [-.4, -.12]].map(([x, y]) => [x * s, y * s]), true, .4, 32), q => dots(q, [[-s * .12, -s * .2], [s * .08, -s * .12], [0, -s * .28]], s * .02), { shadow: .15 });
  face(c, 0, -s * .56, s / 760, o.mood || 'happy');
  c.save(); c.strokeStyle = COL.ink; c.lineWidth = s * .012; for (const k of [-1, 1]) { c.beginPath(); c.arc(k * s * .04, -s * .56, s * .035, 0, TAU); c.stroke(); } c.restore();
  piece(c, COL.ink, Pl([[0, -s * .68], [-s * .08, -s * .72], [-s * .08, -s * .64], [0, -s * .68], [s * .08, -s * .72], [s * .08, -s * .64]], true, .2, 33), null, { shadow: .2 });
}
export function tomato(c, o = {}) {   // s = 200
  const s = o.s || 200;
  piece(c, COL.tomato, P(circ(0, -s * .46, s * .5, s * .44, 40), true, .5, 41), q => crescent(q, -s * .18, -s * .62, s * .2, Math.PI * 1.1, Math.PI * 1.5, s * .03), { shadow: .4 });
  face(c, 0, -s * .46, s / 400, o.mood || 'happy');
  piece(c, COL.leaf, P(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i / 10 * TAU, r = i % 2 ? s * .07 : s * .22; return [Math.cos(a) * r, -s * .88 + Math.sin(a) * r * .5]; }), true, .3, 42), null, { shadow: .3 });
}
export function fish(c, o = {}) {   // silver, s = length
  const L = o.s || 200, pts = [[-.5, 0], [-.36, -.17], [-.05, -.2], [.25, -.12], [.38, -.03], [.56, -.22], [.5, 0], [.56, .22], [.38, .03], [.25, .12], [-.05, .19], [-.36, .16]].map(([x, y]) => [x * L, y * L]);
  piece(c, o.col || COL.silver, P(pts, true, .3, 51), q => { for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j++) crescent(q, -L * .12 + i * L * .12, j * L * .07, L * .05, -1.1, 1.1, L * .014); }, { shadow: .35 });
  piece(c, COL.ink, P(circ(-L * .34, -L * .04, L * .03, L * .03, 12), true, .1, 52), null, { shadow: 0 });
  if (o.sad) piece(c, COL.ink, P([[-L * .42, L * .08], [-L * .36, L * .05], [-L * .3, L * .08], [-L * .36, L * .07]], true, .1, 53), null, { shadow: 0 });
}
export function moth(c, s = 60, f = 1) { piece(c, '#8C8070', P([[0, -s * .1], [s * f, -s * .9], [s * 1.1 * f, -s * .1], [s * .7 * f, s * .5], [0, s * .2], [-s * .7 * f, s * .5], [-s * 1.1 * f, -s * .1], [-s * f, -s * .9]], true, .3, 61), q => dots(q, [[s * .55 * f, -s * .3], [-s * .55 * f, -s * .3]], s * .1), { shadow: .3 }); }
export function barrel(c, s = 230) {
  piece(c, COL.wood, P([[-.45, 0], [-.52, -.5], [-.45, -1], [.45, -1], [.52, -.5], [.45, 0]].map(([x, y]) => [x * s, y * s]), true, .4, 71), q => { for (let i = -3; i <= 3; i++) cutTaper(q, [[i * s * .12, -s * .95], [i * s * .13, -s * .05]], 1.6); }, { shadow: .45 });
  for (const y of [-.15, -.85]) piece(c, '#4A3428', Pl([[-s * .5, s * y - 8], [s * .5, s * y - 8], [s * .5, s * y + 8], [-s * .5, s * y + 8]], true, .3, 72 + y), null, { shadow: .2 });
  piece(c, COL.cream, Pl([[-s * .3, -s * .62], [s * .3, -s * .62], [s * .3, -s * .38], [-s * .3, -s * .38]], true, .4, 74), q => { q.save(); q.globalCompositeOperation = 'destination-out'; q.font = `900 ${s * .17}px Superclarendon`; q.textAlign = 'center'; q.fillStyle = '#000'; q.fillText('FISH', 0, -s * .43); q.restore(); }, { shadow: .3 });
}
export function ship(c, s = 200) {
  piece(c, '#6B4226', Pl([[-s * .9, -s * .3], [s * .95, -s * .36], [s * .8, -s * .02], [-s * .7, 0]], true, .4, 81), q => sawRow(q, [[-s * .8, -s * .12], [s * .8, -s * .14]], 5, 9, -1), { shadow: .4 });
  for (const [mx, h] of [[-s * .45, 1.1], [0, 1.35], [s * .45, 1.0]]) { piece(c, '#4A2E1A', Pl([[mx - 4, -s * .3], [mx + 4, -s * .3], [mx + 4, -s * h - s * .3], [mx - 4, -s * h - s * .3]], true, .2, 82 + mx), null, { shadow: .2 });
    for (let k = 0; k < 3; k++) { const y0 = -s * .45 - k * s * h * .3, w = s * (.28 - k * .05); piece(c, COL.cream, Pl([[mx - w, y0], [mx + w, y0], [mx + w * .9, y0 - s * .24], [mx - w * .9, y0 - s * .24]], true, .5, 90 + k + mx), null, { shadow: .25 }); } }
}
export function junk(c, s = 230) {
  piece(c, '#7A4A2A', Pl([[-s * .7, -s * .2], [s * .8, -s * .2], [s * .66, 0], [-s * .55, 0]], true, .4, 101), q => sawRow(q, [[-s * .6, -s * .1], [s * .7, -s * .1]], 6, 10, 1));
  piece(c, '#5A3A22', Pl([[-4, -s * 1.32], [4, -s * 1.32], [4, -s * .2], [-4, -s * .2]], true, .2, 104));
  piece(c, '#EAD9B5', Pl([[0, -s * 1.3], [s * .6, -s * 1.1], [s * .52, -s * .22], [0, -s * .22]], true, .4, 102), q => { for (let y = -s * 1.1; y < -s * .3; y += s * .16) cutTaper(q, [[s * .04, y], [s * .52, y + 6]], 3); });
  piece(c, '#E1CFA6', Pl([[-s * .04, -s * 1.1], [-s * .55, -s * .96], [-s * .46, -s * .22], [-s * .04, -s * .22]], true, .4, 103), q => { for (let y = -s * .95; y < -s * .3; y += s * .16) cutTaper(q, [[-s * .44, y + 6], [-s * .06, y]], 3); });
  piece(c, COL.red, Pl([[0, -s * 1.36], [s * .2, -s * 1.3], [0, -s * 1.24]], true, .3, 105), null, { shadow: .2 });
}
// paper letters: text cut from coloured paper (grain + shadow), baked
export function letters(txt, size, col, o = {}) {
  const [m, mg] = cv(10, 10); mg.font = `${o.w || 900} ${size}px ${o.f || 'Superclarendon'}`; const w = Math.ceil(mg.measureText(txt).width) + 60, h = Math.ceil(size * 1.6) + 40;
  return bake(w, h, w / 2, h / 2, c => piece(c, col, [[0, 0]], q => { q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.font = `${o.w || 900} ${size}px ${o.f || 'Superclarendon'}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(txt, w / 2, h / 2 + size * .04); q.restore(); }, { shadow: .45, blur: 5, off: [5, 7] }));
}
