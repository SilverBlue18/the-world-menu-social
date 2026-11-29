// lb.js — paper LIGHTBOX kit for The World Menu (night paper theatre; every character is a paper lantern).
// Paper grain, wobble, motifs: lemo-opuscar papercut-red kit (MIT). Lanterns: light behind, red/rice paper in front with cut-out
// eyes and patterns, transmission tint, bloom through the holes. Objects are BAKED once into their own canvas, then placed.
import { canvas as cv, paperGrain, P, Pl, trace, cut, cutTaper } from '/styles/papercut-red/demo/paper.js';
import { crescentRows, sawRow, crescent, cloudCut, coin, swirl, dots, rosette } from '/styles/papercut-red/demo/motifs.js';
export { cv, P, Pl, trace, cut, cutTaper, crescentRows, sawRow, crescent, cloudCut, coin, swirl, dots, rosette };
export const W = 1080, H = 1920, TAU = Math.PI * 2;
export const PAL = { sky: '#141c3e', far: '#3E5196', mid: '#2A3874', near: '#1A2350', deep: '#10162F', rice: '#F2E8D0', red: '#d2201f', redD: '#9c1323',
  terra: '#b5552a', porcelain: '#efe6d2', leaf: '#2f5a35', wood: '#3a2a26', warm: '#ffc86a', hot: '#fff3c8', amber: '#ff9a3c' };

// ———— a cut paper piece drawn into g (any canvas, any current transform): grain, alpha kept, soft shadow, light/dark cut edge ————
export function piece(g, col, poly, deco, o = {}) {
  const w = g.canvas.width, h = g.canvas.height, M = g.getTransform(), [c, pg] = cv(w, h);
  pg.setTransform(M); pg.fillStyle = col; pg.beginPath(); trace(pg, poly); pg.fill(); if (deco) deco(pg);
  pg.setTransform(1, 0, 0, 1, 0, 0); const [m, mg] = cv(w, h); mg.drawImage(c, 0, 0);
  pg.globalCompositeOperation = 'soft-light'; pg.fillStyle = pg.createPattern(paperGrain('red'), 'repeat'); pg.fillRect(0, 0, w, h);
  pg.globalCompositeOperation = 'destination-in'; pg.drawImage(m, 0, 0); pg.globalCompositeOperation = 'source-over';
  if (o.tint) o.tint(pg, M);
  if (o.raw) return c;
  place(g, c, o); return c;
}
export function place(g, c, o = {}) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (o.shadow !== 0) { g.filter = `blur(${o.blur ?? 7}px) brightness(0)`; g.globalAlpha = o.shadow ?? .45; g.drawImage(c, (o.off || [7, 9])[0], (o.off || [7, 9])[1]); g.filter = 'none'; g.globalAlpha = 1; }
  g.filter = 'brightness(.5)'; g.drawImage(c, 1.6, 1.6); g.filter = 'brightness(1.5)'; g.globalAlpha = .55; g.drawImage(c, -1.2, -1.2); g.filter = 'none'; g.globalAlpha = 1;
  g.drawImage(c, 0, 0); g.restore();
}
// ———— a lantern: light behind, paper with holes in front, transmission tint, bloom through the holes ————
export function lantern(g, col, poly, holes, o = {}) {
  const w = g.canvas.width, h = g.canvas.height, M = g.getTransform(), [lc, lg] = cv(w, h); lg.setTransform(M);
  const [x, y] = o.lc || [0, -200], r = o.lr || 260, L = o.light || [PAL.hot, PAL.warm, PAL.amber];
  const gr = lg.createRadialGradient(x, y, 8, x, y, r); gr.addColorStop(0, L[0]); gr.addColorStop(.55, L[1]); gr.addColorStop(1, L[2]);
  lg.fillStyle = gr; lg.beginPath(); trace(lg, poly); lg.fill();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(lc, 0, 0); g.restore();
  const pc = piece(g, col, poly, holes, { raw: true, tint: (pg, M2) => { pg.save(); pg.globalCompositeOperation = 'source-atop'; pg.setTransform(M2); const t = pg.createRadialGradient(x, y, 10, x, y, r * 1.1); t.addColorStop(0, o.trans || 'rgba(255,150,70,.7)'); t.addColorStop(1, 'rgba(120,10,20,0)'); pg.fillStyle = t; pg.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); pg.restore(); } });
  place(g, pc, { shadow: o.shadow ?? .5 });
  const [bc, bg] = cv(w, h); bg.drawImage(lc, 0, 0); bg.globalCompositeOperation = 'destination-out'; bg.drawImage(pc, 0, 0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(10px)'; g.globalAlpha = .9; g.drawImage(bc, 0, 0); g.filter = 'blur(30px)'; g.globalAlpha = .7; g.drawImage(bc, 0, 0); g.filter = 'none'; g.restore();
}
export function bake(w, h, ox, oy, fn) { const [c, g] = cv(w, h); g.translate(ox, oy); fn(g); return { c, ox, oy, w, h }; }
export function put(g, B, x, y, o = {}) { if (!B) return; g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale((o.k || 1) * (o.sx || 1), (o.k || 1) * (o.sy || 1)); if (o.alpha != null) g.globalAlpha = o.alpha; g.drawImage(B.c, -B.ox, -B.oy); g.restore(); }
export function halo(g, x, y, r, col = 'rgba(255,170,90,.35)', a = 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); }
const circ = (cx, cy, rx, ry = rx, n = 40) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * TAU) * rx, cy + Math.sin(i / n * TAU) * ry]);
export { circ };

// ———— faces as holes (light shines through) ————
export function eyes(c, type, ex, ey, r) {
  for (const s of [-1, 1]) {
    const x = s * ex;
    if (type === 'round') cut(c, q => trace(q, circ(x, ey, r * .9, r * 1.1, 24)));
    else if (type === 'wink' && s < 0) crescent(c, x, ey + r * .3, r, Math.PI * 1.1, Math.PI * 1.9, r * .38);
    else if (type === 'sad') crescent(c, x, ey - r * .6, r, Math.PI * .15, Math.PI * .85, r * .34);
    else if (type === 'heart') cut(c, q => trace(q, heartPts(x, ey, r * 1.1)));
    else crescent(c, x, ey + r * .3, r, Math.PI * 1.1, Math.PI * 1.9, r * .38);       // happy (default)
  }
}
export function smile(c, y, w, type = 'smile') {
  if (type === 'o') cut(c, q => trace(q, circ(0, y, w * .22, w * .3, 20)));
  else if (type === 'flat') cutTaper(c, [[-w * .3, y], [0, y + 2], [w * .3, y]], w * .07);
  else crescent(c, 0, y - w * .35, w * .5, Math.PI * .2, Math.PI * .8, w * .14);
}
export const heartPts = (cx, cy, r) => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU; return [cx + 16 * Math.pow(Math.sin(a), 3) * r / 16, cy - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * r / 16]; });

// ———— the cast (local coordinates: origin = bottom centre, y up is negative) ————
export const BOTTLE = s => [[-.8, 0], [-1, -.4], [-1.02, -2.6], [-.72, -3.2], [-.38, -3.48], [-.36, -4.6], [.36, -4.6], [.38, -3.48], [.72, -3.2], [1.02, -2.6], [1, -.4], [.8, 0]].map(([x, y]) => [x * s, y * s]);
export function bottle(g, o = {}) {   // s ≈ 110 → 500 px tall
  const s = o.s || 110;
  lantern(g, PAL.red, Pl(BOTTLE(s), true, .5, 3), c => {
    sawRow(c, [[-s * .95, -s * .5], [s * .95, -s * .5]], s * .08, s * .1, -1);
    c.save(); c.globalCompositeOperation = 'destination-out'; c.font = `900 ${s * .27}px Superclarendon`; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText('KETCHUP', 0, -s * .8); c.restore();
    eyes(c, o.eyes || 'happy', s * .34, -s * 2.05, s * .2); smile(c, -s * 1.55, s * .9, o.mouth || 'smile');
    for (const k of [-1, 1]) crescent(c, k * s * .62, -s * 2.9, s * .12, Math.PI * .2, Math.PI * .8, s * .04);
  }, { lc: [0, -s * 2], lr: s * 2.6 });
  piece(g, PAL.rice, Pl([[-s * .4, -s * 4.45], [s * .4, -s * 4.45], [s * .4, -s * 4.2], [-s * .4, -s * 4.2]], true, .4, 4), null, { shadow: .3 });
}
export function cork(g, s = 110) { piece(g, '#8a6a4a', Pl([[-s * .3, 0], [-s * .32, -s * .6], [s * .32, -s * .6], [s * .3, 0]], true, .5, 5), c => dots(c, [[-s * .1, -s * .3], [s * .12, -s * .4], [0, -s * .15]], s * .04)); }
export function fishTail(g, s = 110) {
  piece(g, PAL.deep, Pl([[-s * .28, 0], [-s * .3, -s * .8], [-s * .16, -s * 1.2], [-s * .55, -s * 1.85], [-s * .1, -s * 1.55], [0, -s * 1.4], [s * .1, -s * 1.55], [s * .55, -s * 1.85], [s * .16, -s * 1.2], [s * .3, -s * .8], [s * .28, 0]], true, .4, 6),
    c => { for (let i = 0; i < 3; i++) crescent(c, 0, -s * (.2 + i * .28), s * .16, Math.PI * .15, Math.PI * .85, s * .04); for (const k of [-1, 1]) cutTaper(c, [[k * s * .1, -s * 1.42], [k * s * .4, -s * 1.75]], s * .03); });
}
export function jar(g, o = {}) {   // s ≈ 420
  const s = o.s || 420, pts = [[-.3, 0], [-.46, -.25], [-.48, -.55], [-.36, -.78], [-.22, -.86], [-.24, -.93], [.24, -.93], [.22, -.86], [.36, -.78], [.48, -.55], [.46, -.25], [.3, 0]].map(([x, y]) => [x * s, y * s]);
  lantern(g, PAL.terra, P(pts, true, .4, 11), c => {
    crescentRows(c, -s * .46, -s * .36, s * .46, -s * .12, s * .045, s * .013, 0, .72);
    sawRow(c, [[-s * .44, -s * .66], [s * .44, -s * .66]], s * .025, s * .03, 1); sawRow(c, [[-s * .4, -s * .1], [s * .4, -s * .1]], s * .025, s * .03, -1);
    eyes(c, o.eyes || 'happy', s * .12, -s * .52, s * .055); smile(c, -s * .4, s * .2, o.mouth || 'smile'); coin(c, 0, -s * .76, s * .04);
  }, { lc: [0, -s * .45], lr: s * .62 });
  piece(g, '#8c2a1a', Pl([[-s * .27, -s * .93], [-s * .2, -s * 1.02], [0, -s * 1.06], [s * .2, -s * 1.02], [s * .27, -s * .93], [s * .1, -s * .88], [-s * .1, -s * .88]], true, .5, 12), c => sawRow(c, [[-s * .22, -s * .92], [s * .22, -s * .92]], 8, 10, -1));
}
export function teapot(g, o = {}) {   // the English merchant: porcelain lantern, top hat, monocle, moustache. s ≈ 300
  const s = o.s || 300;
  piece(g, PAL.porcelain, P([[-.5, -.5], [-.78, -.72], [-.9, -.95], [-.82, -.8], [-.5, -.62]].map(([x, y]) => [x * s, y * s]), true, .4, 7), null, { shadow: .3 });
  piece(g, PAL.porcelain, P(circ(s * .52, -s * .5, s * .2, s * .24, 24), true, .3, 8), c => cut(c, q => trace(q, circ(s * .52, -s * .5, s * .1, s * .14, 20))), { shadow: .3 });
  lantern(g, PAL.porcelain, P([[-.5, 0], [-.6, -.2], [-.6, -.6], [-.4, -.85], [0, -.9], [.4, -.85], [.6, -.6], [.6, -.2], [.5, 0]].map(([x, y]) => [x * s, y * s]), true, .4, 9), c => {
    eyes(c, o.eyes || 'happy', s * .16, -s * .58, s * .07); smile(c, -s * .34, s * .26, o.mouth || 'smile');
    for (let i = -3; i <= 3; i++) dots(c, [[i * s * .14, -s * .14]], s * .025);
  }, { lc: [0, -s * .45], lr: s * .7, light: [PAL.hot, '#ffe0a8', '#ffb070'], trans: 'rgba(255,200,120,.55)' });
  g.save(); g.strokeStyle = PAL.deep; g.lineWidth = s * .018; g.beginPath(); g.arc(s * .16, -s * .58, s * .11, 0, TAU); g.stroke(); g.restore();
  piece(g, PAL.deep, P([[0, -s * .4], [-s * .2, -s * .44], [-s * .28, -s * .36], [-s * .2, -s * .4], [0, -s * .35], [s * .2, -s * .4], [s * .28, -s * .36], [s * .2, -s * .44]], true, .3, 10), null, { shadow: .2 });
  g.save(); g.translate(0, -s * .9); g.rotate(o.hat || .1);
  piece(g, PAL.deep, Pl([[-s * .36, 0], [s * .36, 0], [s * .36, -s * .05], [s * .22, -s * .05], [s * .22, -s * .45], [-s * .22, -s * .45], [-s * .22, -s * .05], [-s * .36, -s * .05]], true, .3, 11), c => cutTaper(c, [[-s * .2, -s * .12], [s * .2, -s * .12]], s * .02));
  g.restore();
}
export function shroom(g, kind, o = {}) {   // the fake ketchups: mushroom / walnut / oyster lanterns, s ≈ 260
  const s = o.s || 260;
  if (kind === 'mushroom') {
    lantern(g, '#c9a27a', P([[-.25, 0], [-.22, -.6], [.22, -.6], [.25, 0]].map(([x, y]) => [x * s, y * s]), true, .4, 21), c => { eyes(c, o.eyes || 'happy', s * .08, -s * .38, s * .045); smile(c, -s * .26, s * .14); }, { lc: [0, -s * .3], lr: s * .5 });
    lantern(g, '#8a4a2a', P([[-.6, -.52], [-.5, -.8], [-.2, -.98], [.2, -.98], [.5, -.8], [.6, -.52]].map(([x, y]) => [x * s, y * s]), true, .4, 22), c => dots(c, [[-s * .3, -s * .72], [0, -s * .86], [s * .3, -s * .7], [-s * .1, -s * .64], [s * .16, -s * .6]], s * .05), { lc: [0, -s * .75], lr: s * .6 });
  } else if (kind === 'walnut') {
    lantern(g, '#9a6a3a', P(circ(0, -s * .48, s * .44, s * .48, 40), true, .6, 23), c => { cutTaper(c, [[0, -s * .95], [s * .03, -s * .6], [-s * .02, -s * .3], [0, -s * .02]], s * .02); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = s * (.15 + (i % 3) * .08), x = Math.cos(a) * r * (i % 2 ? 1 : -1), y = -s * .5 + Math.sin(a) * r; cutTaper(c, [[x, y], [x + s * .07, y + s * .03], [x + s * .12, y - s * .02]], s * .014); } eyes(c, o.eyes || 'happy', s * .12, -s * .52, s * .05); smile(c, -s * .36, s * .16); }, { lc: [0, -s * .5], lr: s * .55 });
  } else {
    lantern(g, '#cfc6b8', P([[-.62, -.36], [-.5, -.12], [0, 0], [.5, -.12], [.62, -.36]].map(([x, y]) => [x * s, y * s]), true, .4, 24), c => { for (let i = -4; i <= 4; i++) cutTaper(c, [[i * s * .1, -s * .33], [i * s * .08, -s * .06]], s * .013); eyes(c, o.eyes || 'happy', s * .12, -s * .24, s * .045); }, { lc: [0, -s * .25], lr: s * .55 });
    g.save(); g.translate(0, -s * .38); g.rotate(-.35); piece(g, '#a8a090', P([[-.62, 0], [-.5, -.24], [0, -.36], [.5, -.24], [.62, 0]].map(([x, y]) => [x * s, y * s]), true, .4, 25), c => { for (let i = -4; i <= 4; i++) cutTaper(c, [[i * s * .1, -s * .03], [i * s * .07, -s * .28]], s * .012); }); g.restore();
    piece(g, '#fff6e0', P(circ(0, -s * .42, s * .07, s * .07, 20), true, .2, 26), null, { shadow: .2 }); halo(g, 0, -s * .42, s * .25, 'rgba(255,240,200,.6)');
  }
}
export function flask(g, o = {}) {   // the 1812 scientist: a glass flask lantern with spectacles cut out. s ≈ 380
  const s = o.s || 380, pts = [[-.1, -1], [-.1, -.7], [-.4, -.12], [-.36, 0], [.36, 0], [.4, -.12], [.1, -.7], [.1, -1]].map(([x, y]) => [x * s, y * s]);
  lantern(g, '#d8d2c0', Pl(pts, true, .4, 31), c => { for (const k of [-1, 1]) { cut(c, q => trace(q, circ(k * s * .09, -s * .56, s * .07, s * .07, 24))); } eyes(c, o.eyes || 'happy', s * .09, -s * .56, s * .035); smile(c, -s * .44, s * .12, o.mouth || 'smile'); dots(c, [[-s * .14, -s * .2], [s * .08, -s * .12], [s * .02, -s * .3]], s * .025); },
    { lc: [0, -s * .25], lr: s * .55, light: ['#fff8d8', '#ffd86a', '#ffb03a'], trans: 'rgba(255,210,110,.5)' });
  piece(g, PAL.deep, Pl([[0, -s * .66], [-s * .1, -s * .7], [-s * .1, -s * .62], [0, -s * .66], [s * .1, -s * .7], [s * .1, -s * .62]], true, .2, 32), null, { shadow: .2 });
}
export function tomato(g, o = {}) {   // s ≈ 200
  const s = o.s || 200;
  lantern(g, PAL.red, P(circ(0, -s * .46, s * .5, s * .44, 40), true, .5, 41), c => { eyes(c, o.eyes || 'happy', s * .16, -s * .5, s * .07); smile(c, -s * .34, s * .2, o.mouth || 'smile'); for (const k of [-1, 1]) crescent(c, k * s * .3, -s * .62, s * .14, Math.PI * 1.15, Math.PI * 1.55, s * .025); }, { lc: [0, -s * .45], lr: s * .6 });
  piece(g, PAL.leaf, P(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i / 10 * TAU, r = i % 2 ? s * .07 : s * .22; return [Math.cos(a) * r, -s * .88 + Math.sin(a) * r * .5]; }), true, .3, 42), null, { shadow: .3 });
}
export function fish(g, o = {}) {   // dark paper silhouette, s = length
  const L = o.s || 200, pts = [[-.5, 0], [-.36, -.17], [-.05, -.2], [.25, -.12], [.38, -.03], [.56, -.22], [.5, 0], [.56, .22], [.38, .03], [.25, .12], [-.05, .19], [-.36, .16]].map(([x, y]) => [x * L, y * L]);
  piece(g, o.col || PAL.deep, P(pts, true, .3, 51), c => { for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j++) crescent(c, -L * .12 + i * L * .12, j * L * .07, L * .05, -1.1, 1.1, L * .014); dots(c, [[-L * .34, -L * .04]], L * .025); });
}
export function moth(g, s = 60, f = 1) { piece(g, PAL.deep, P([[0, -s * .1], [s * f, -s * .9], [s * 1.1 * f, -s * .1], [s * .7 * f, s * .5], [0, s * .2], [-s * .7 * f, s * .5], [-s * 1.1 * f, -s * .1], [-s * f, -s * .9]], true, .3, 61), c => dots(c, [[s * .55 * f, -s * .3], [-s * .55 * f, -s * .3]], s * .1), { shadow: .3 }); }
export function barrel(g, s = 220, label = 'FISH') {
  piece(g, PAL.wood, P([[-.45, 0], [-.52, -.5], [-.45, -1], [.45, -1], [.52, -.5], [.45, 0]].map(([x, y]) => [x * s, y * s]), true, .4, 71), c => { for (const y of [-.15, -.85]) cutTaper(c, [[-s * .48, s * y], [s * .48, s * y]], 3); for (let i = -3; i <= 3; i++) cutTaper(c, [[i * s * .12, -s * .95], [i * s * .13, -s * .05]], 1.6); });
  piece(g, PAL.rice, Pl([[-s * .3, -s * .62], [s * .3, -s * .62], [s * .3, -s * .38], [-s * .3, -s * .38]], true, .4, 72), c => { c.save(); c.globalCompositeOperation = 'destination-out'; c.font = `900 ${s * .17}px Superclarendon`; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText(label, 0, -s * .43); c.restore(); }, { shadow: .3 });
}
export function ship(g, s = 200, lit = true) {   // a three-mast merchant ship silhouette, lit stern windows
  if (lit) { g.save(); g.fillStyle = '#ffd27a'; for (let i = 0; i < 4; i++) g.fillRect(s * (.55 + i * .08), -s * .28, s * .05, s * .07); g.restore(); halo(g, s * .7, -s * .25, s * .4, 'rgba(255,180,90,.35)'); }
  piece(g, PAL.deep, Pl([[-s * .9, -s * .3], [s * .95, -s * .36], [s * .8, -s * .02], [-s * .7, 0]], true, .4, 81), c => { for (let i = 0; i < 4; i++) c.clearRect(s * (.55 + i * .08), -s * .28, s * .05, s * .07); sawRow(c, [[-s * .8, -s * .12], [s * .8, -s * .14]], 5, 9, -1); });
  for (const [mx, h] of [[-s * .45, 1.1], [0, 1.35], [s * .45, 1.0]]) { piece(g, PAL.deep, Pl([[mx - 4, -s * .3], [mx + 4, -s * .3], [mx + 4, -s * h - s * .3], [mx - 4, -s * h - s * .3]], true, .2, 82 + mx), null, { shadow: .2 });
    for (let k = 0; k < 3; k++) { const y0 = -s * .45 - k * s * h * .3, w = s * (.28 - k * .05); piece(g, '#1f2a55', Pl([[mx - w, y0], [mx + w, y0], [mx + w * .9, y0 - s * .24], [mx - w * .9, y0 - s * .24]], true, .5, 90 + k + mx), null, { shadow: .25 }); } }
}
export function junk(g, s = 200) {
  piece(g, PAL.deep, Pl([[-s * .7, -s * .2], [s * .8, -s * .2], [s * .66, 0], [-s * .55, 0]], true, .4, 101));
  piece(g, PAL.deep, Pl([[0, -s * 1.3], [s * .6, -s * 1.1], [s * .52, -s * .22], [0, -s * .22]], true, .4, 102), c => { for (let y = -s * 1.1; y < -s * .3; y += s * .16) cutTaper(c, [[s * .04, y], [s * .52, y + 6]], 3); });
  piece(g, PAL.deep, Pl([[-s * .04, -s * 1.1], [-s * .55, -s * .96], [-s * .46, -s * .22], [-s * .04, -s * .22]], true, .4, 103), c => { for (let y = -s * .95; y < -s * .3; y += s * .16) cutTaper(c, [[-s * .44, y + 6], [-s * .06, y]], 3); });
}
