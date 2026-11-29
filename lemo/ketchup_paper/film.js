// film.js — The World Menu · "Ketchup" in CUT PAPER, NATURAL COLOURS, 9:16. Same event list (story.json) as the other versions.
// Paper sets baked as parallax layers; characters baked per face; moves on twos (12 fps) for a handmade stop-motion feel.
import * as K from './pp.js';
import { COUNTRIES } from './geo.js';
const { COL, put, bake, piece, P, Pl, circ } = K;
const W = 1080, H = 1920, TAU = Math.PI * 2;
let ST, g, B = {};
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const k01 = (t, a, b) => clamp((t - a) / (b - a)), eo = t => 1 - Math.pow(1 - clamp(t), 3), eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const back = (t, s = 1.8) => { t = clamp(t) - 1; return 1 + t * t * ((s + 1) * t + s); };
const q2 = t => Math.floor(t * 12 + 1e-6) / 12;                                     // on twos
const beats = t => q2(t) * ST.bpm / 60, bob = (t, ph = 0, a = .02) => a * Math.cos(TAU * (beats(t) + ph)), hop = (t, ph = 0) => Math.max(0, Math.sin(TAU * (beats(t) / 2 + ph)));
const get = (key, fn) => B[key] || (B[key] = fn());

const BK = {
  bottle: (mood = 'happy') => get('b' + mood, () => bake(640, 760, 320, 680, c => K.bottle(c, { s: 120, mood }))),
  cork: () => get('cork', () => bake(200, 200, 100, 140, c => K.cork(c, 120))),
  tail: () => get('tail', () => bake(320, 320, 160, 280, c => K.fishTail(c, 1.2))),
  jar: (mood = 'happy') => get('j' + mood, () => bake(600, 600, 300, 560, c => K.jar(c, { s: 420, mood }))),
  tea: (mood = 'happy', hat = .1) => get('t' + mood + hat, () => bake(560, 600, 300, 500, c => K.teapot(c, { s: 300, mood, hat }))),
  sh: (k, mood = 'happy') => get('s' + k + mood, () => bake(420, 400, 210, 360, c => K.shroom(c, k, { s: 260, mood }))),
  flask: (mood = 'happy') => get('f' + mood, () => bake(440, 480, 220, 450, c => K.flask(c, { s: 380, mood }))),
  tom: (mood = 'happy') => get('to' + mood, () => bake(320, 320, 160, 290, c => K.tomato(c, { s: 200, mood }))),
  fish: (sad = false) => get('fish' + sad, () => bake(320, 180, 160, 90, c => K.fish(c, { s: 220, sad }))),
  moth: f => get('moth' + f, () => bake(200, 200, 100, 100, c => K.moth(c, 60, f))),
  barrel: () => get('barrel', () => bake(320, 320, 160, 290, c => K.barrel(c, 230))),
  lid: () => get('lid', () => bake(300, 120, 150, 60, c => piece(c, COL.wood, P(circ(0, 0, 112, 26, 30), true, .4, 3), null, { shadow: .3 }))),
  ship: () => get('ship', () => bake(560, 460, 280, 420, c => K.ship(c, 200))),
  junk: () => get('junk', () => bake(440, 420, 200, 380, c => K.junk(c, 230))),
  heart: () => get('heart', () => bake(140, 140, 70, 70, c => piece(c, COL.red, P(K.heartPts(0, 0, 40), true, .3, 9), null, { shadow: .3 }))),
  label: () => get('label', () => bake(220, 120, 110, 60, c => piece(c, COL.cream, Pl([[-70, -28], [70, -28], [70, 28], [-70, 28]], true, .4, 5), q => { q.save(); q.globalCompositeOperation = 'destination-out'; q.font = '900 34px Superclarendon'; q.textAlign = 'center'; q.fillStyle = '#000'; q.fillText('FISH', 0, 12); q.restore(); }, { shadow: .3 }))),
  pin: () => get('pin', () => bake(140, 200, 70, 170, c => { piece(c, COL.ink, Pl([[-4, 0], [4, 0], [4, -70], [-4, -70]], true, .2, 2), null, { shadow: .2 }); piece(c, COL.red, P(circ(0, -96, 30, 30, 30), true, .3, 3), q => K.crescent(q, -8, -104, 14, Math.PI * 1.1, Math.PI * 1.6, 4)); })),
  oy: () => get('oy', () => bake(120, 80, 60, 50, c => piece(c, '#9A978F', P([[-40, 0], [-34, -24], [0, -34], [34, -24], [40, 0], [0, 12]], true, .3, 7), q => { for (let i = -2; i <= 2; i++) K.cutTaper(q, [[i * 12, -28], [i * 10, -4]], 2); }, { shadow: .25 }))),
  balloon: () => get('balloon', () => bake(560, 320, 280, 160, c => piece(c, COL.white, P([[-230, -90], [0, -120], [230, -90], [250, 20], [150, 90], [60, 92], [170, 150], [-20, 94], [-200, 84], [-250, 0]], true, .5, 4), null, { shadow: .4 }))),
  dash: () => get('dash', () => bake(60, 40, 30, 20, c => piece(c, COL.red, Pl([[-14, -5], [14, -5], [14, 5], [-14, 5]], true, .3, 3), null, { shadow: .25, blur: 3, off: [2, 3] }))),
  word: (txt, size, col, f, w) => get('w' + txt + size + col + (f || ''), () => K.letters(txt, size, col, { f, w })),
  plate: (w, h, col = COL.navy) => get('pl' + w + h + col, () => bake(w + 60, h + 60, w / 2 + 30, h / 2 + 30, c => piece(c, col, Pl([[-w / 2, -h / 2], [w / 2, -h / 2 + 4], [w / 2 - 6, h / 2], [-w / 2 + 4, h / 2 - 4]], true, .6, 3), null, { shadow: .45 }))),
};

// ———— sets: baked parallax layers [canvas, depth] ————
function layer(fn) { const [c, cg] = K.cv(W + 400, H); cg.translate(200, 0); fn(cg); return c; }
const ridge = (peaks, base) => { const pts = [[-220, H + 20], [-220, base]]; for (const [x, h, w] of peaks) pts.push([x - w, base - h * .1], [x - w * .45, base - h * .7], [x - w * .12, base - h], [x + w * .12, base - h * .98], [x + w * .45, base - h * .65], [x + w, base - h * .08]); pts.push([W + 220, base], [W + 220, H + 20]); return pts; };
const wave = (y, amp, n, ph = 0) => { const pts = [[-220, H + 20], [-220, y]]; for (let i = 0; i <= 70; i++) pts.push([-220 + (W + 440) * i / 70, y + amp * Math.sin(i / 70 * n * TAU + ph)]); pts.push([W + 220, H + 20]); return pts; };
const full = (c, col, sd = 1) => piece(c, col, [[-220, -20], [W + 220, -20], [W + 220, H + 20], [-220, H + 20]], null, { shadow: 0 });
const cloud = (c, x, y, w, sd) => piece(c, COL.white, P(Array.from({ length: 30 }, (_, i) => { const a = Math.PI + i / 29 * Math.PI; return [x + Math.cos(a) * w, y + Math.sin(a) * w * .42 * (1 + .25 * Math.sin(a * 6 + sd))]; }), true, .4, sd), q => K.cloudCut(q, x - w * .3, y - w * .12, w * .12, 3, 0, 1), { shadow: .25 });
const puff = (c, x, y, w, col, sd) => piece(c, col, P(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * TAU; return [x + Math.cos(a) * w * (1 + .18 * Math.sin(a * 5 + sd)), y + Math.sin(a) * w * .5]; }), true, .5, sd), q => K.cloudCut(q, x, y, w * .2, 4, 0, 1), { shadow: .25 });
function bricks(c, x0, x1, top, base, col, sd, lit = true) {
  c.fillStyle = '#3A2A26'; c.fillRect(x0, top, x1 - x0, base - top); if (lit) { c.fillStyle = '#F2C14E'; for (let y = top + 40; y < base - 20; y += 56) for (let x = x0 + 24; x < x1 - 30; x += 52) if (Math.sin(x * 1.7 + y * .3 + sd) > .2) c.fillRect(x, y, 26, 32); }
  const roof = [[x0, base], [x0, top]]; for (let x = x0; x < x1; x += 64) roof.push([x + 48, top - 34], [x + 64, top]); roof.push([x1, top], [x1, base]);
  piece(c, col, Pl(roof, true, .4, sd), q => { for (let y = top + 40; y < base - 20; y += 56) for (let x = x0 + 24; x < x1 - 30; x += 52) q.clearRect(x, y, 26, 32); }, { shadow: .35 });
}
const SETS = {
  kitchen: () => [[layer(c => { full(c, '#9FCBE4'); cloud(c, 720, 760, 120, 3); cloud(c, 900, 900, 90, 5); }), .15],
    [layer(c => { piece(c, '#F2DFA8', [[-220, -20], [W + 220, -20], [W + 220, 1420], [-220, 1420]], q => K.cut(q, r => K.trace(r, [[586, 546], [974, 546], [974, 1014], [586, 1014]])), { shadow: .35 });
      piece(c, '#7A5A3A', Pl([[560, 520], [1000, 520], [1000, 1040], [560, 1040]], true, .4, 2), q => K.cut(q, r => K.trace(r, [[586, 546], [974, 546], [974, 1014], [586, 1014]])), { shadow: .4 });
      piece(c, '#7A5A3A', Pl([[774, 546], [786, 546], [786, 1014], [774, 1014]], true, .2, 3)); piece(c, '#7A5A3A', Pl([[586, 774], [974, 774], [974, 786], [586, 786]], true, .2, 4));
      for (const [x, y] of [[120, 700], [300, 760], [190, 880]]) piece(c, '#E8C77A', P(circ(x, y, 22, 22, 16), true, .3, x), q => K.rosette(q, x, y, 20, 6, 0, .2), { shadow: .2 }); }), .45],
    [layer(c => { piece(c, COL.white, Pl([[-220, 1400], [W + 220, 1390], [W + 220, H + 20], [-220, H + 20]], true, .4, 9), q => { q.fillStyle = 'rgba(61,111,168,.55)'; for (let x = -220; x < W + 220; x += 90) q.fillRect(x, 1390, 45, 560); for (let y = 1400; y < H; y += 90) q.fillRect(-220, y, W + 440, 45); K.sawRow(q, [[-220, 1410], [W + 220, 1400]], 10, 14, 1); }, { shadow: .5 });
      piece(c, COL.white, P(circ(150, 1700, 180, 56, 48), true, .4, 10), null, { shadow: .4 });
      for (let i = 0; i < 8; i++) piece(c, '#E9B949', Pl([[60 + i * 26, 1690], [76 + i * 26, 1690], [82 + i * 24 + (i % 3) * 6, 1550 + (i % 4) * 20], [66 + i * 24 + (i % 3) * 6, 1550 + (i % 4) * 20]], true, .3, 20 + i), null, { shadow: .3 });
      piece(c, COL.red, P(circ(230, 1710, 46, 14, 30), true, .3, 30), null, { shadow: .2 });
      piece(c, COL.white, Pl([[900, 1640], [990, 1640], [996, 1760], [894, 1760]], true, .3, 40), null, { shadow: .4 }); piece(c, '#9A978F', Pl([[896, 1596], [994, 1596], [990, 1642], [900, 1642]], true, .3, 41), q => K.dots(q, [[925, 1612], [945, 1608], [965, 1612]], 4)); }), 1]],
  harbour: () => [[layer(c => { full(c, '#CFE3EA'); cloud(c, 250, 640, 160, 3); cloud(c, 940, 980, 110, 6); piece(c, COL.gold, P(circ(820, 760, 120, 120, 40), true, .4, 2), q => K.rosette(q, 820, 760, 112, 8, 0, .16)); }), .1],
    [layer(c => piece(c, '#A8C8A0', P(ridge([[140, 380, 160], [470, 470, 150], [900, 330, 170]], 1240), true, .5, 4), null, { shadow: .25 })), .25],
    [layer(c => { piece(c, '#6FA37A', P(ridge([[40, 300, 120], [330, 260, 130], [760, 420, 120], [1060, 300, 110]], 1330), true, .5, 5), q => K.sawRow(q, [[-220, 1318], [W + 220, 1318]], 12, 14, -1), { shadow: .3 }); }), .4],
    [layer(c => { piece(c, '#5B9CC4', P(wave(1400, 14, 6), true, .4, 10), q => { for (let x = -180; x < W + 200; x += 120) K.cloudCut(q, x, 1450, 22, 4, 0, 1); }, { shadow: .3 }); piece(c, '#3D7FA8', P(wave(1520, 18, 5, 1.2), true, .4, 11), q => { K.sawRow(q, [[-220, 1550], [W + 220, 1550]], 12, 16, 1); for (let x = -130; x < W + 200; x += 160) K.swirl(q, x, 1610, 26, 2, 5, 0, 1); }); }), .7],
    [layer(c => piece(c, '#A87B4F', P(wave(1730, 8, 3, .4), true, .5, 12), q => { for (let x = -200; x < W + 200; x += 150) K.cutTaper(q, [[x, 1800], [x + 110, 1802]], 3); }, { shadow: .35 })), 1]],
  london: () => [[layer(c => { full(c, '#B9C6CF'); puff(c, 200, 600, 180, '#D5DCE2', 3); puff(c, 860, 520, 200, '#D5DCE2', 5); }), .1],
    [layer(c => { bricks(c, -220, 260, 1060, 1500, '#7D8590', 21); bricks(c, 300, 700, 980, 1500, '#8E6E5A', 22); bricks(c, 740, W + 220, 1040, 1500, '#7D8590', 23);
      piece(c, COL.cream, Pl([[340, 1000], [660, 1000], [660, 1080], [340, 1080]], true, .4, 24), q => { q.save(); q.globalCompositeOperation = 'destination-out'; q.font = '900 36px Superclarendon'; q.textAlign = 'center'; q.fillStyle = '#000'; q.fillText('LONDON · 1700', 500, 1054); q.restore(); }, { shadow: .3 }); }), .5],
    [layer(c => piece(c, '#8E8C86', Pl([[-220, 1500], [W + 220, 1490], [W + 220, H + 20], [-220, H + 20]], true, .4, 25), q => { for (let r = 0, y = 1540; y < H; r++, y += 50 + r * 6) for (let x = -200 + (r % 2) * 60; x < W + 200; x += 120) K.cutTaper(q, [[x, y], [x + 86, y]], 2.4); }, { shadow: .45 })), 1]],
  stage: () => [[layer(c => { full(c, '#3A2A40'); for (let x = -200; x < W + 200; x += 80) piece(c, '#4A3550', Pl([[x, -20], [x + 40, -20], [x + 40, 1640], [x, 1640]], true, .3, x), null, { shadow: 0 }); }), .4],
    [layer(c => { for (const k of [-1, 1]) { const x0 = k < 0 ? -220 : W + 220, xi = k < 0 ? 170 : W - 170; piece(c, '#8E1B2A', P([[x0, -20], [xi, -20], [xi - k * 40, 700], [xi + k * 20, 1200], [xi - k * 60, 1640], [x0, 1640]], true, .5, 3 + k), q => { for (let i = 1; i < 4; i++) K.cutTaper(q, [[x0 + (xi - x0) * i / 4, 20], [x0 + (xi - x0) * i / 4, 1600]], 2); }, { shadow: .5 }); piece(c, COL.gold, P(circ(xi - k * 30, 1200, 26, 18, 16), true, .3, 7 + k), null, { shadow: .3 }); }
      const sc = [[-220, -20], [W + 220, -20]]; for (let x = W + 220; x >= -220; x -= 90) sc.push([x, 200], [x - 45, 236]); piece(c, '#8E1B2A', P(sc, true, .4, 9), q => K.sawRow(q, [[-220, 150], [W + 220, 150]], 8, 12, 1), { shadow: .5 });
      piece(c, '#B07A4A', Pl([[-220, 1640], [W + 220, 1640], [W + 220, H + 20], [-220, H + 20]], true, .4, 11), q => { for (let x = -200; x < W + 200; x += 120) K.cutTaper(q, [[x, 1660], [x - 60, H]], 2); }, { shadow: .6 }); }), 1]],
  lab: () => [[layer(c => { full(c, '#CFE0CC'); piece(c, '#7A5A3A', Pl([[70, 760], [700, 760], [700, 1260], [70, 1260]], true, .4, 2), null, { shadow: .4 }); piece(c, '#2F4A3F', Pl([[92, 782], [678, 782], [678, 1238], [92, 1238]], true, .3, 3), null, { shadow: .2 });
      c.save(); c.fillStyle = 'rgba(240,238,230,.85)'; c.font = '54px Chalkduster'; c.fillText('1812', 130, 880); c.font = '40px Chalkduster'; c.fillText('tomato = ?', 360, 880); c.fillText('"love apple"', 150, 1020); c.fillText('→ sauce !', 400, 1140); c.restore();
      for (const y of [1060, 1250]) { piece(c, '#8A5A3A', Pl([[760, y], [1080, y], [1080, y + 18], [760, y + 18]], true, .3, y), null, { shadow: .4 }); for (let i = 0; i < 4; i++) { const x = 790 + i * 72; piece(c, ['#E8B33C', '#6FA37A', '#5B9CC4', '#D7372F'][(i + y) % 4], Pl([[x, y], [x + 14, y - 40], [x + 6, y - 70], [x + 30, y - 70], [x + 22, y - 40], [x + 36, y]], true, .3, x + y), null, { shadow: .3 }); } } }), .5],
    [layer(c => piece(c, '#8A5A3A', Pl([[-220, 1560], [W + 220, 1560], [W + 220, H + 20], [-220, H + 20]], true, .4, 5), q => { K.sawRow(q, [[-220, 1575], [W + 220, 1575]], 8, 12, 1); for (let x = -200; x < W + 200; x += 200) K.cutTaper(q, [[x, 1660], [x + 140, 1662]], 2.4); }, { shadow: .6 })), 1]],
  pitt: () => [[layer(c => { full(c, '#D3D8DD'); for (const [x, y, w, col, s] of [[150, 640, 150, '#9A9EA6', 3], [900, 600, 170, '#9A9EA6', 5]]) puff(c, x, y, w, col, s); }), .1],
    [layer(c => { piece(c, '#A9B4A0', P(ridge([[200, 160, 260], [700, 200, 260], [1000, 150, 200]], 1250), true, .5, 4), null, { shadow: .25 });
      for (const [x, w, top] of [[110, 54, 820], [250, 44, 900], [780, 58, 780], [940, 40, 930]]) piece(c, '#7E3B2B', Pl([[x - w / 2, 1240], [x - w * .4, top], [x + w * .4, top], [x + w / 2, 1240]], true, .3, x), q => { for (let y = top + 30; y < 1200; y += 80) K.cutTaper(q, [[x - w * .35, y], [x + w * .35, y]], 4); });
      bricks(c, -220, 400, 1040, 1250, COL.brick, 50); bricks(c, 640, W + 220, 1020, 1250, COL.brick, 60);
      piece(c, COL.cream, Pl([[684, 1060], [960, 1060], [960, 1114], [684, 1114]], true, .3, 30), q => { q.save(); q.globalCompositeOperation = 'destination-out'; q.font = '700 24px Copperplate'; q.textAlign = 'center'; q.fillStyle = '#000'; q.fillText('FINE CONDIMENTS', 822, 1096); q.restore(); }); }), .4],
    [layer(c => { piece(c, '#6E92AE', P(wave(1290, 8, 5), true, .4, 31), q => { for (let i = 0; i < 9; i++) K.cutTaper(q, [[120 + (i * 131) % 800, 1330 + i * 16], [220 + (i * 131) % 800, 1331 + i * 16]], 3); }, { shadow: .3 });
      piece(c, COL.ink, Pl([[-220, 1250], [W + 220, 1250], [W + 220, 1266], [-220, 1266]], true, .2, 32), null, { shadow: .3 }); for (let x = -200; x < W + 200; x += 54) piece(c, COL.ink, Pl([[x, 1252], [x + 4, 1252], [x + 31, 1214], [x + 27, 1214]], true, .1, 33 + x), null, { shadow: 0 }); }), .7],
    [layer(c => piece(c, '#9C9A93', Pl([[-220, 1500], [W + 220, 1490], [W + 220, H + 20], [-220, H + 20]], true, .4, 34), q => { for (let r = 0, y = 1540; y < H; r++, y += 50 + r * 6) for (let x = -200 + (r % 2) * 60; x < W + 200; x += 120) K.cutTaper(q, [[x, y], [x + 86, y]], 2.4); }, { shadow: .4 })), 1]],
};
let CAM = { x: 0, z: 1, cy: 1100 };
function drawSet(name) { for (const [c, d] of get('set_' + name, SETS[name])) { const z = 1 + (CAM.z - 1) * d, dx = -CAM.x * d; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(540, CAM.cy); g.scale(z, z); g.translate(-540 + dx, -CAM.cy); g.drawImage(c, -200, 0); g.restore(); } }
function world(fn) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(540, CAM.cy); g.scale(CAM.z, CAM.z); g.translate(-540 - CAM.x, -CAM.cy); fn(); g.restore(); }
const scr = (x, y) => [540 + (x - CAM.x - 540) * CAM.z, CAM.cy + (y - CAM.cy) * CAM.z];

// ———— paper type ————
function title(txt, x, y, size, o = {}) { const b = BK.word(txt, size, o.col || COL.cream, o.f, o.w); if (o.plate) put(g, BK.plate(b.w - 20, size * 1.5, o.plate), x, y, { sy: o.sy ?? 1 }); put(g, b, x, y, { sy: o.sy ?? 1, k: o.k || 1, rot: o.rot || 0 }); }
function caption(t) {
  if (t >= ST.shots[ST.shots.length - 1][0]) return;
  const G = ST.groups; let gi = -1; for (let i = 0; i < G.length; i++) if (t >= G[i].t0 - .06) gi = i; if (gi < 0) return; const grp = G[gi]; if (t > grp.t1 + 1.1) return;
  put(g, get('strip', () => bake(840, 260, 420, 20, c => piece(c, COL.navy, Pl([[-390, 0], [390, 4], [386, 200], [-386, 196]], true, .6, 3), null, { shadow: .5 }))), 540, 262);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); let size = 56; g.font = `700 ${size}px "Bodoni 72"`; let ws = grp.w.map(w => g.measureText(w[0]).width), sp = g.measureText(' ').width, tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  if (tot > 700) { size = Math.floor(size * 700 / tot); g.font = `700 ${size}px "Bodoni 72"`; ws = grp.w.map(w => g.measureText(w[0]).width); sp = g.measureText(' ').width; tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); }
  let x = 540 - tot / 2; g.textBaseline = 'middle';
  grp.w.forEach((wd, i) => { const nx = grp.w[i + 1], on = t >= wd[1] - .04 && (nx ? t < nx[1] - .04 : t < wd[2] + .5), done = t >= wd[1] - .04; g.fillStyle = on ? '#F2C14E' : done ? COL.cream : 'rgba(244,236,216,.45)'; g.fillText(wd[0], x, 332); x += ws[i] + sp; });
  g.font = 'italic 32px "Bodoni 72"'; g.textAlign = 'center'; g.fillStyle = 'rgba(244,236,216,.8)'; g.fillText(grp.fr, 540, 404); g.restore();
}

// ———— paper map ————
const D2R = Math.PI / 180, merc = lat => Math.log(Math.tan(Math.PI / 4 + clamp(lat, -80, 80) * D2R / 2)) / D2R;
const RINGS = COUNTRIES.filter(c => c.n !== 'Antarctica').flatMap(c => c.r.filter(r => r.every((p, i) => i === 0 || Math.abs(p[0] - r[i - 1][0]) < 180)).map(ring => ({ n: c.n, ring })));
const lerpV = (a, b, k) => ({ lon: lerp(a.lon, b.lon, k), lat: lerp(a.lat, b.lat, k), scale: a.scale * Math.pow(b.scale / a.scale, k) });
function map(v, hi = []) {
  const Pj = (lo, la) => [540 + (lo - v.lon) * v.scale, 1150 - (merc(la) - merc(v.lat)) * v.scale];
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(get('sea', () => { const [c, cg] = K.cv(W, H); piece(cg, '#8FC1DA', [[-10, -10], [W + 10, -10], [W + 10, H + 10], [-10, H + 10]], q => { for (let y = 60; y < H; y += 90) for (let x = (y % 180 ? 0 : 60); x < W; x += 120) K.cloudCut(q, x, y, 16, 3, 0, 1); }, { shadow: 0 }); return c; }), 0, 0);
  const land = new Path2D(), hp = new Path2D();
  for (const { n, ring } of RINGS) { const pts = ring.map(([a, b]) => Pj(a, b)); if (!pts.some(([x, y]) => x > -200 && x < W + 200 && y > -200 && y < H + 200)) continue; const pa = hi.includes(n) ? hp : land; pts.forEach(([x, y], i) => i ? pa.lineTo(x, y) : pa.moveTo(x, y)); pa.closePath(); }
  g.save(); g.filter = 'blur(5px)'; g.fillStyle = 'rgba(30,40,50,.4)'; g.translate(6, 8); g.fill(land); g.fill(hp); g.restore();
  const grain = get('grain', () => { const [c, cg] = K.cv(256, 256); for (let i = 0; i < 4000; i++) { cg.fillStyle = Math.random() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.06)'; cg.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } return c; });
  g.fillStyle = '#EAD9B0'; g.fill(land); g.fillStyle = '#F2C46D'; g.fill(hp); g.fillStyle = g.createPattern(grain, 'repeat'); g.fill(land); g.fill(hp);
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5; g.save(); g.translate(-1, -1); g.stroke(land); g.stroke(hp); g.restore(); g.strokeStyle = 'rgba(90,70,40,.6)'; g.lineWidth = 1.6; g.stroke(land); g.stroke(hp);
  return Pj;
}
function pin(x, y, d) { if (d <= 0) return; put(g, BK.pin(), x, y - (1 - back(d, 2.2)) * 360); }
function route(Pj, pts, p) {
  const S = pts.map(([a, b]) => Pj(a, b)), sm = []; for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < 12; k++) sm.push([lerp(S[i][0], S[i + 1][0], k / 12), lerp(S[i][1], S[i + 1][1], k / 12)]); sm.push(S[S.length - 1]);
  let L = 0; const acc = [0]; for (let i = 1; i < sm.length; i++) { L += Math.hypot(sm[i][0] - sm[i - 1][0], sm[i][1] - sm[i - 1][1]); acc.push(L); }
  let head = sm[0], dir = 1; for (let d = 0; d <= L * clamp(p); d += 34) { let i = acc.findIndex(a => a >= d); if (i < 1) i = 1; const k = (d - acc[i - 1]) / (acc[i] - acc[i - 1] || 1), x = lerp(sm[i - 1][0], sm[i][0], k), y = lerp(sm[i - 1][1], sm[i][1], k); put(g, BK.dash(), x, y, { rot: Math.atan2(sm[i][1] - sm[i - 1][1], sm[i][0] - sm[i - 1][0]) }); head = [x, y]; dir = Math.sign(sm[i][0] - sm[i - 1][0]) || 1; }
  return { head, dir };
}
function wipe(u, d = .4) { if (u < d) { g.setTransform(1, 0, 0, 1, 0, 0); const x = W * eo(u / d); g.drawImage(get('wipe', () => { const [c, cg] = K.cv(W + 200, H); piece(cg, COL.navy, P([[0, -20], [W, -20], [W + 120, 300], [W + 40, 700], [W + 140, 1100], [W + 60, 1500], [W + 120, H + 20], [0, H + 20]], true, .5, 4), null, { shadow: .5 }); return c; }), x - 40, 0); } }
function fade(a) { if (a > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(20,24,40,${a})`; g.fillRect(0, 0, W, H); } }

// ———— shots ————
const SHOT = {
  hook(t, u) {
    CAM = { x: 0, z: 1 + .06 * eio(u / 3.5), cy: 1300 }; drawSet('kitchen');
    const POP = 2.66, after = u >= POP, hic = u > 2.3 && u < 2.44, K2 = 1.25, BY = 1720, NECK = BY - 506 * K2 - 15;
    world(() => {
      if (after) { const k = back(k01(q2(u), POP, POP + .3), 2.4); put(g, BK.tail(), 540, NECK + 40, { k: 1.25 * k, rot: Math.sin(q2(t) * 20) * .1 * k });
        const a = 1 - k01(u, POP, POP + .6); for (let i = 0; i < 7 && a > 0; i++) { const an = -Math.PI / 2 + (i - 3) * .35, r = 300 + (1 - a) * 120; put(g, get('spark', () => bake(60, 120, 30, 60, c => piece(c, COL.white, Pl([[-10, -40], [10, -40], [0, 50]], true, .3, 3), null, { shadow: .2 }))), 540 + Math.cos(an) * r, NECK + 60 + Math.sin(an) * r, { rot: an + Math.PI / 2, alpha: a }); } }
      put(g, BK.bottle(after ? 'shock' : hic ? 'round' : 'happy'), 540, BY, { k: K2, sy: (hic ? .93 : 1) * (1 + bob(t)), sx: hic ? 1.05 : 1 });
      if (!after) put(g, BK.cork(), 545, NECK + 10, { k: K2, rot: -.05 }); else { const v = q2(u - POP); put(g, BK.cork(), 545 + v * 700, NECK - v * 1300 + v * v * 1500, { k: K2, rot: v * 10 }); }
    });
  },
  mapChina(t, u) { const v = lerpV({ lon: 104, lat: 26, scale: 9 }, { lon: 114, lat: 24, scale: 22 }, eio(k01(u, 0, 1.4))); const Pj = map(v, ['China']); const [x, y] = Pj(116.4, 23.6); pin(x, y, k01(q2(u), .8, 1.15)); if (u > 1.05) title('SOUTHERN CHINA', 540, Math.max(620, y - 240), 46, { plate: COL.red, sy: eo(k01(u, 1.05, 1.3)) }); wipe(u); },
  jar(t, u) {
    CAM = { x: 0, z: 1 + .04 * eio(u / 4.6), cy: 1400 }; drawSet('harbour');
    const LAND = [6.3, 6.9, 7.5], mouth = [540, 1860 - 420 * .93], tq = q2(t);
    world(() => {
      put(g, BK.junk(), 260, 1440, { rot: Math.sin(tq * 1.5) * .03 });
      LAND.forEach(l => { if (tq > l - .55 && tq < l) { const k = k01(tq, l - .55, l), x = lerp(120, mouth[0], k), y = lerp(1500, mouth[1], k) - Math.sin(k * Math.PI) * 420; put(g, BK.fish(), x, y, { k: .55, sx: -1, rot: -(Math.cos(k * Math.PI) * 1.1) }); } });
      const burp = tq > 8.5 && tq < 9.1 ? Math.sin(k01(tq, 8.5, 9.1) * Math.PI) : 0, land = LAND.some(l => tq >= l && tq < l + .25);
      put(g, BK.jar(tq > 8.5 && tq < 9.0 ? 'shock' : land ? 'round' : 'happy'), 540, 1860, { sy: (1 + burp * .08) * (1 + bob(t)), sx: 1 - burp * .05 });
      if (tq > 7.6 && tq < 8.6) for (let i = 0; i < 6; i++) { const tt = (tq - 7.6 + i * .15) % .9, x = 540 + Math.sin(i * 2.1) * 50, y = mouth[1] - 30 - tt * 260; put(g, get('bub' + (i % 3), () => bake(60, 60, 30, 30, c => piece(c, COL.white, P(circ(0, 0, 8 + (i % 3) * 4, 8 + (i % 3) * 4, 16), true, .2, i), null, { shadow: .2 }))), x, y); }
    });
    if (t >= 8.72) { const s = back(k01(q2(t), 8.72, 9.0), 2); title('KÊ-TSIAP', 540, 700, 128, { col: COL.navy, k: s, plate: null }); if (t > 8.9) title('FERMENTED FISH SAUCE', 540, 830, 34, { plate: COL.navy, f: 'Copperplate', w: 700, sy: eo(k01(t, 8.9, 9.15)) }); }
  },
  taste(t, u) {
    CAM = { x: 0, z: 1.08, cy: 1450 }; drawSet('harbour');
    const tq = q2(t), walk = k01(q2(u), 0, 1.4), x = lerp(-200, 360, eo(walk)), hy = walk < 1 ? hop(t * 2) * 30 : 0, love = tq >= 13.08;
    world(() => {
      put(g, BK.ship(), lerp(-260, 460, eo(k01(u, 0, 3.6))), 1470, { k: .9, rot: Math.sin(tq * 1.4) * .02 });
      put(g, BK.jar(love ? 'happy' : 'happy'), 820, 1860, { k: .78, rot: tq > 12.3 && tq < 12.9 ? -.18 * Math.sin(k01(tq, 12.3, 12.9) * Math.PI) : 0 });
      if (tq > 12.45 && tq < 12.8) { const k = k01(tq, 12.45, 12.8); put(g, get('drop', () => bake(60, 80, 30, 40, c => piece(c, '#6B4A2A', P([[0, -26], [14, 4], [0, 18], [-14, 4]], true, .2, 3), null, { shadow: .2 }))), lerp(720, x + 30, k), lerp(1540, 1640, k) - Math.sin(k * Math.PI) * 120); }
      put(g, BK.tea(love ? 'heart' : tq > 12.75 && tq < 13.08 ? 'wink' : 'happy', love ? -.25 : .1), x, 1860 - hy - (love ? Math.max(0, Math.sin(k01(tq, 13.08, 13.6) * Math.PI)) * 50 : 0), { sy: 1 + bob(t, .25) });
      if (love) for (let i = 0; i < 6; i++) { const t0 = 13.1 + i * .12; if (tq < t0) continue; const d = tq - t0; put(g, BK.heart(), x - 60 + i * 26 + Math.sin(d * 4 + i) * 20, 1520 - d * 280, { k: .5 + (i % 3) * .15 }); }
    });
    if (t >= 10.04) title('1700', 540, 640 - (1 - back(k01(q2(t), 10.04, 10.4), 2)) * 500, 180, { col: COL.navy });
  },
  mapRoute(t, u) { const Pj = map({ lon: 52, lat: 22, scale: 5.6 + u * .2 }, ['China', 'United Kingdom']); const R = [[117, 22], [110, 10], [100, 4], [88, 6], [74, 6], [60, -6], [44, -24], [26, -38], [14, -34], [6, -14], [-14, 8], [-22, 24], [-14, 40], [-6, 48], [-1, 51]];
    const [cx, cy] = Pj(117, 22); pin(cx, cy, 1); const { head, dir } = route(Pj, R, eio(k01(q2(u), .2, 1.75))); put(g, BK.ship(), head[0], head[1] + 10, { k: .3, sx: -dir });
    const [ex, ey] = Pj(-.1, 51.5); pin(ex, ey, k01(q2(u), 1.6, 1.9)); if (u > 1.7) title('ENGLAND', ex + 170, ey - 150, 40, { plate: COL.red, sy: eo(k01(u, 1.7, 1.9)) }); wipe(u); },
  noFish(t, u) {
    CAM = { x: 0, z: 1.04 + .03 * eio(u / 3.6), cy: 1500 }; drawSet('london');
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = 'rgba(80,100,130,.35)'; g.lineWidth = 2.2; const tq = q2(t); for (let i = 0; i < 80; i++) { const x = (i * 157 + tq * 400) % (W + 200) - 100, y = (i * 263 + tq * 1500) % H; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 34); g.stroke(); } g.restore();
    const lidUp = eo(k01(tq, 16.55, 16.85)), sad = tq >= 17.55 && tq < 18.16, wink = tq >= 19.02, lab = tq >= 18.7;
    world(() => {
      put(g, BK.barrel(), 600, 1860); put(g, BK.lid(), 600 - lidUp * 30, 1860 - 230 - lidUp * 50, { rot: -.7 * lidUp });
      put(g, BK.sh('mushroom', lab && tq < 19.0 ? 'shock' : 'happy'), 880, 1850, { k: .85, sy: 1 + bob(t, .5) });
      if (lab) put(g, BK.label(), 880, 1740, { k: .7, rot: -.12 }); else if (tq > 18.42) { const k = k01(tq, 18.42, 18.7); put(g, BK.label(), lerp(420, 880, k), lerp(1600, 1740, k) - Math.sin(k * Math.PI) * 160, { k: .7, rot: k * TAU }); }
      put(g, BK.tea(sad ? 'sad' : wink ? 'wink' : tq > 17.4 && tq < 17.6 ? 'shock' : 'happy'), 290, 1860, { sy: (sad ? .95 : 1) * (1 + bob(t, .25)), rot: tq > 16.6 && tq < 17.4 ? .12 : 0 });
      if (tq >= 17.4) { const v = tq - 17.4; put(g, BK.moth(Math.floor(t * 12) % 2 ? 1 : .4), 600 + v * 120 + Math.sin(v * 9) * 40, 1600 - v * 420, { k: 1.2 }); }
    });
  },
  lineup(t, u) {
    CAM = { x: 0, z: 1.1, cy: 1560 }; drawSet('stage'); const tq = q2(t);
    const POPS = [[19.78, 230, 'mushroom', 'MUSHROOM'], [21.1, 540, 'walnut', 'WALNUT'], [22.52, 850, 'oyster', 'OYSTER']];
    world(() => { for (const [ti, x, k] of POPS) { if (tq < ti - .05) continue; const r = back(k01(tq, ti - .05, ti + .3), 2.2), y = 1740 + (1 - r) * 520;
      g.save(); g.globalAlpha = .18; g.fillStyle = '#FFF6D8'; g.beginPath(); g.moveTo(x - 60, 0); g.lineTo(x + 60, 0); g.lineTo(x + 240, 1740); g.lineTo(x - 240, 1740); g.fill(); g.restore();
      g.save(); g.beginPath(); g.rect(-400, -400, W + 800, 1755 + 400); g.clip(); put(g, BK.sh(k, tq - ti < .5 ? 'shock' : 'happy'), x, y, { k: 1.25, sy: 1 + bob(t, x * .001, .03) }); if (k === 'mushroom') put(g, BK.label(), x, y - 90, { k: .6, rot: -.12 }); g.restore(); } });
    for (const [ti, x, , name] of POPS) if (tq > ti + .15) { const [sx, sy] = scr(x, 1820); title(name, sx, sy, 30, { plate: COL.navy, f: 'Copperplate', w: 700, sy: eo(k01(t, ti + .15, ti + .4)) }); }
    if (tq > 24.25) { for (let i = 0; i < 46; i++) { const t0 = 24.25 + (Math.sin(i * 7.7) * .5 + .5) * .75; if (tq < t0) continue; const d = tq - t0, gy = 1720 + (Math.sin(i * 3.3) * .5 + .5) * 180, y = Math.min(gy, -80 + 2600 * d * d), x = 70 + (Math.sin(i * 1.9) * .5 + .5) * 940; put(g, BK.oy(), x, y, { rot: y < gy ? d * 9 + i : Math.sin(i) * .4, k: 1.1 }); }
      title('×100', 540, 640, 180, { k: back(k01(tq, 24.36, 24.7), 2.4), col: COL.cream }); }
  },
  mapUS(t, u) { const v = lerpV({ lon: -42, lat: 40, scale: 7 }, { lon: -74, lat: 40.3, scale: 24 }, eio(k01(u, 0, 1.2))); const Pj = map(v, ['United States of America']); const [x, y] = Pj(-75.16, 39.95); pin(x, y, k01(q2(u), .85, 1.15));
    if (t >= 26.3) title('1812', 540, 640 - (1 - back(k01(q2(t), 26.3, 26.65), 2)) * 500, 180, { col: COL.navy }); if (u > 1.15) title('PHILADELPHIA', 540, 800, 40, { plate: COL.red, sy: eo(k01(u, 1.15, 1.4)) }); wipe(u); },
  lab(t, u) {
    CAM = { x: 0, z: 1.12 + .05 * eio(u / 3), cy: 1500 }; drawSet('lab'); const tq = q2(t), drop = tq > 28.75 && tq < 29.0, yum = tq >= 29.3, gulp = tq >= 29.0 && tq < 29.3;
    world(() => {
      put(g, BK.tom(yum ? 'happy' : 'shock'), 790, 1780, { k: 1.2, sy: 1 + bob(t, .5, .03) });
      if (!drop && !gulp && !yum) put(g, get('mag', () => bake(260, 300, 130, 150, c => { piece(c, '#4A2E1A', Pl([[-14, 40], [14, 40], [-60, 140], [-88, 130]], true, .3, 2), null, { shadow: .3 }); piece(c, COL.ink, P(circ(0, -20, 78, 78, 40), true, .3, 3), q => K.cut(q, r => K.trace(r, circ(0, -20, 62, 62, 40))), { shadow: .35 }); piece(c, '#CFE3EA', P(circ(0, -20, 62, 62, 40), true, .2, 4), null, { shadow: 0, }); c.globalAlpha = 1; })), 690 + Math.sin(tq * 2) * 30, 1580, { alpha: .95 });
      if (drop) { const k = k01(tq, 28.75, 29.0); put(g, get('rdrop', () => bake(60, 80, 30, 40, c => piece(c, COL.red, P([[0, -26], [14, 4], [0, 18], [-14, 4]], true, .2, 3), null, { shadow: .2 }))), lerp(770, 360, k), lerp(1620, 1540, k) - Math.sin(k * Math.PI) * 160); }
      put(g, BK.flask(gulp ? 'wink' : yum ? 'shock' : 'happy'), 330, 1780 - (yum ? Math.max(0, Math.sin(k01(tq, 29.3, 29.8) * Math.PI)) * 50 : 0), { k: 1.15, sy: 1 + bob(t) });
    });
  },
  love(t, u) {
    CAM = { x: 120, z: 1.25, cy: 1500 }; drawSet('lab'); const tq = q2(t);
    world(() => {
      put(g, BK.flask('heart'), 330, 1780, { k: 1.1, sy: 1 + bob(t) });
      for (const [x, ph, k] of [[640, 0, 1.05], [880, .5, .92]]) put(g, BK.tom('heart'), x, 1780 - hop(t, ph) * 30, { k });
      for (let i = 0; i < 9; i++) { const t0 = 30.15 + i * .2; if (tq < t0) continue; const d = tq - t0; put(g, BK.heart(), 600 + (i % 3) * 140 + Math.sin(d * 4 + i) * 30, 1520 - d * 260, { k: .6 + (i % 3) * .2 }); }
    });
    if (t >= 30.85) title('LOVE APPLES', 540, 650, 96, { col: COL.red, k: back(k01(q2(t), 30.85, 31.2), 2) });
  },
  y1876(t, u) {
    CAM = { x: 0, z: 1.02, cy: 1450 }; drawSet('pitt'); const tq = q2(t);
    for (const [x, y, w, s] of [[300, 780, 110, 7], [780, 760, 130, 9]]) put(g, get('puff' + s, () => bake(400, 260, 200, 130, c => { const pts = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * TAU; return [Math.cos(a) * w * (1 + .18 * Math.sin(a * 5 + s)), Math.sin(a) * w * .5]; }); piece(c, '#7A7E88', P(pts, true, .5, s), q => K.cloudCut(q, 0, 0, w * .2, 4, 0, 1), { shadow: .25 }); })), x + Math.sin(tq * .7 + s) * 10, y - (tq * 12 % 30));
    world(() => {
      put(g, BK.fish(true), 300 - u * 25, 1360, { k: .4 });
      put(g, get('crate', () => bake(560, 260, 280, 30, c => piece(c, COL.woodL, Pl([[-240, 0], [240, 0], [240, 180], [-240, 180]], true, .4, 40), q => { q.save(); q.globalCompositeOperation = 'destination-out'; q.font = '900 50px Copperplate'; q.textAlign = 'center'; q.fillStyle = '#000'; q.fillText('TOMATOES', 0, 105); q.restore(); K.cutTaper(q, [[-230, 50], [230, 50]], 3); K.cutTaper(q, [[-230, 140], [230, 140]], 3); }, { shadow: .45 }))), 540, 1660);
      const rise = back(k01(tq, 32.4, 32.9), 1.6), ta = tq >= 33.5;
      put(g, BK.bottle(ta ? 'happy' : 'round'), 540, 1662 + (1 - rise) * 700, { k: 1.05, sy: 1 + bob(t) }); put(g, BK.cork(), 545, 1662 + (1 - rise) * 700 - 506 * 1.05 - 15, { k: 1.05 });
      put(g, BK.tom(), 160, 1900 - hop(t) * 40, { k: .95 }); put(g, BK.tom('wink'), 920, 1905 - hop(t, .5) * 40, { k: .9 });
    });
    title('1876', 540, 566 - (1 - back(k01(q2(t), 32.36, 32.75), 2.2)) * 600, 180, { col: COL.navy }); if (t > 32.6) title('PITTSBURGH, PA.', 540, 700, 40, { plate: COL.red, sy: eo(k01(t, 32.6, 32.85)) });
  },
  fishGone(t, u) {
    CAM = { x: -260, z: 1.6, cy: 1380 }; drawSet('pitt');
    world(() => { const fx = 420 - q2(u) * 220; put(g, BK.fish(true), fx, 1372 + Math.sin(q2(t) * 6) * 6, { k: .6, rot: Math.sin(q2(t) * 6) * .05 }); });
    fade(eio(k01(u, .6, 1.7)) * .9);
  },
  name(t, u) {
    CAM = { x: 0, z: 1, cy: 1300 }; drawSet('kitchen'); const tq = q2(t), shake = tq >= 38.55;
    world(() => { put(g, BK.jar(shake ? 'happy' : 'round'), 300, 1820, { k: .8, rot: shake ? .08 : 0 }); put(g, BK.bottle(shake ? 'happy' : 'round'), 800, 1820, { k: .95, rot: shake ? -.08 : 0 }); put(g, BK.cork(), 805, 1820 - 506 * .95 - 15, { k: .95, rot: shake ? -.08 : 0 }); });
    const OLD = ['K', 'Ê', '-', 'T', 'S', 'I', 'A', 'P'], NEW = ['K', 'E', 'T', 'C', 'H', 'U', 'P'], app = back(k01(tq, 37.2, 37.5), 2), slide = eio(k01(tq, 38.98, 39.2));
    for (let i = 0; i < 8; i++) { const tf = 38.12 + i * .11, f = k01(tq, tf, tf + .16), nw = f >= .5 && i < 7; if (i === 7 && f >= .5) continue;
      title(nw ? NEW[i] : OLD[i], 540 + (i - 3.5 + (nw ? slide * .5 : 0)) * 100, 700, 104, { col: nw ? COL.red : COL.navy, sy: Math.max(.02, Math.abs(Math.cos(f * Math.PI)) * app) }); }
  },
  finale(t, u) {
    const tq = q2(t), dance = tq >= 41.4; CAM = { x: 0, z: 1.04, cy: 1300 }; drawSet('kitchen');
    const wink = tq >= 42.35, beat = dance ? hop(t) : 0;
    world(() => {
      put(g, BK.bottle(wink ? 'wink' : 'happy'), 540, 1720 - beat * 40, { k: 1.25, sy: 1 + bob(t, 0, dance ? .05 : .02) });
      put(g, BK.cork(), 545, 1720 - beat * 40 - 506 * 1.25 - 5, { k: 1.25, rot: -.05 });
      if (dance) { const r = eo(k01(tq, 41.4, 41.8)); put(g, BK.tom(), 150, 2040 - r * 160 - hop(t, .5) * 40, { k: .9 }); put(g, BK.tom('wink'), 940, 2040 - r * 160 - hop(t) * 40, { k: .85 }); }
    });
    if (tq >= 41.46) { const a = back(k01(tq, 41.46, 41.75), 2); put(g, BK.balloon(), 330, 660, { k: a }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(330, 650); g.scale(a, a); g.font = 'italic 700 72px "Bodoni 72"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = COL.red; g.fillText('kê-tsiap!', 0, 0); g.restore(); }
  },
  end(t, u) {
    if (u < .9) { SHOT.finale(t, u + 3.75); g.setTransform(1, 0, 0, 1, 0, 0); const x = W * (1 - eio(u / .85)); g.drawImage(get('curtain', () => { const [c, cg] = K.cv(W + 200, H); piece(cg, COL.navy, P([[120, -20], [W + 200, -20], [W + 200, H + 20], [120, H + 20], [40, 1500], [100, 1100], [20, 700], [90, 300]], true, .5, 6), null, { shadow: .5 }); return c; }), x - 120, 0); return; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(get('endbg', () => { const [c, cg] = K.cv(W, H); piece(cg, COL.navy, [[-10, -10], [W + 10, -10], [W + 10, H + 10], [-10, H + 10]], null, { shadow: 0 }); return c; }), 0, 0);
    const s = back(k01(q2(t), 44.0, 44.4), 2.2); if (s <= 0) return;
    put(g, get('logo', () => bake(460, 460, 230, 230, c => { c.save(); c.translate(-190, -200); c.scale(1.9, 1.9);
      piece(c, '#D7263D', P(circ(100, 104, 98, 98, 60), true, .2, 2), null, { shadow: .4 });
      piece(c, '#F6F1E7', P([[36, 140], [40, 104], [56, 78], [80, 62], [100, 58], [120, 62], [144, 78], [160, 104], [164, 140]], true, .2, 3), q => { q.save(); q.globalCompositeOperation = 'destination-out'; q.lineWidth = 5; q.lineCap = 'round'; for (const d of ['M100 60 V138', 'M100 60 C80 74 72 104 74 138', 'M100 60 C120 74 128 104 126 138', 'M42 112 Q100 122 158 112', 'M56 84 Q100 92 144 84']) q.stroke(new Path2D(d)); q.restore(); }, { shadow: .3 });
      piece(c, '#2B2B2B', Pl([[20, 138], [180, 138], [180, 151], [20, 151]], true, .2, 4), null, { shadow: .3 }); piece(c, '#2B2B2B', P(circ(100, 40, 10, 10, 16), true, .1, 5), null, { shadow: .2 }); piece(c, '#2B2B2B', Pl([[95, 44], [105, 44], [105, 60], [95, 60]], true, .1, 6), null, { shadow: .2 }); c.restore(); })), 540, 760, { k: s });
    title('THE WORLD', 540, 1080, 96, { col: COL.cream }); title('MENU', 540, 1196, 96, { col: '#D7263D' });
    const a = eo(k01(t, 44.5, 44.8)); if (a > 0) { g.save(); g.globalAlpha = a; put(g, BK.plate(760, 150, '#F6F1E7'), 540, 1380); g.setTransform(1, 0, 0, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = COL.navy; g.font = '700 48px "Bodoni 72"'; g.fillText('Follow for the next food story', 540, 1356); g.fillStyle = 'rgba(35,57,91,.75)'; g.font = 'italic 32px "Bodoni 72"'; g.fillText('Abonne-toi pour la prochaine histoire', 540, 1412); g.restore(); }
  },
};
function post() { g.setTransform(1, 0, 0, 1, 0, 0); const vg = g.createRadialGradient(W / 2, H * .55, 520, W / 2, H * .55, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,20,10,.28)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
export async function init(story, cv) { ST = story; g = cv.getContext('2d'); }
export function render(t) {
  t = Math.min(t, ST.dur - 1e-4); const shots = ST.shots; let i = 0; while (i + 1 < shots.length && t >= shots[i + 1][0]) i++;
  const [t0, name] = shots[i]; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  SHOT[name](t, t - t0); caption(t); post();
}
