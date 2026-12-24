/* Pixel art drawn in code: a small bitmap font, the mice, the icons and every scene.
   Scenes are 320 x 180. Each one paints a still picture once, then a light moving layer on top. */

const W = 320, H = 180;
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const R = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };

/* ---------- font: 5 x 7, capitals and figures ---------- */
const GLYPHS = {
  A: "0e11111f111111", B: "1e11111e11111e", C: "0e11101010110e", D: "1e11111111111e", E: "1f10101e10101f", F: "1f10101e101010",
  G: "0e11101713110e", H: "1111111f111111", I: "0e04040404040e", J: "0702020202120c", K: "11121418141211", L: "1010101010101f",
  M: "111b1515111111", N: "11191513111111", O: "0e11111111110e", P: "1e11111e101010", Q: "0e11111115120d", R: "1e11111e141211",
  S: "0f10100e01011e", T: "1f040404040404", U: "1111111111110e", V: "11111111110a04", W: "1111111515150a", X: "11110a040a1111",
  Y: "11110a04040404", Z: "1f01020408101f", 0: "0e11131519110e", 1: "040c040404040e", 2: "0e11010204081f", 3: "1f02040201110e",
  4: "02060a121f0202", 5: "1f101e0101110e", 6: "0608101e11110e", 7: "1f010204080808", 8: "0e11110e11110e", 9: "0e11110f01020c",
  "’": "04040800000000", ":": "00040000000400", ".": "00000000000c0c", ",": "000000000c0408", "-": "0000001f000000", "!": "04040404040004",
  "?": "0e110102040004", "+": "0004041f040400", "/": "01010204081010", "Ê": "040a1f101e101f", "É": "02041f101e101f", "(": "02040808080402", ")": "08040202020408", "%": "18190204081303"
};
const textW = (s, k = 1) => s.length * 6 * k - k;
function text(g, s, x, y, col, k = 1, shadow) {
  s = s.toUpperCase();
  if (shadow) text(g, s, x + k, y + k, shadow, k);
  g.fillStyle = col;
  for (const ch of s) {
    const q = GLYPHS[ch];
    if (q) for (let r = 0; r < 7; r++) { const b = parseInt(q.substr(r * 2, 2), 16); for (let c = 0; c < 5; c++) if (b >> 4 - c & 1) g.fillRect(x + c * k, y + r * k, k, k); }
    x += 6 * k;
  }
}

/* ---------- the three mice, facing right, 16 x 18 ---------- */
const BODY = {
  adrien: { pal: { o: "#1b1420", w: "#f4efe2", h: "#7d3560", H: "#592244", f: "#c99463", F: "#a87246", e: "#e79a92", k: "#17101a", n: "#ee9d95", s: "#2f8078", S: "#1f5a58", c: "#a02c4e", C: "#d9a84a", g: "#6b4526", p: "#6d5636", b: "#3b2619", t: "#d98a86" }, rows: [
    ".....ww.........", "...wwwhhhh......", "...wwhhhhhh.....", "..ee.HHHHHH.....", ".eeeeffffff.....", ".eeefffffkff....", "..eefffffffffn..", "...Fffffffff....",
    "...sssssssF.....", "..ssssssscc.....", ".Sssscccccccf...", ".SS.cCcCcCccff..", ".S..ccccccc.....", "....ggggggg....." ] },
  beaumont: { pal: { o: "#14161f", u: "#54688c", U: "#37476a", f: "#a9a6a6", F: "#7f7c80", e: "#dd9490", k: "#14101a", n: "#e79a92", r: "#a13b3b", m: "#b9c4d4", M: "#6f7c92", B: "#2f55a4", W: "#f3f6ff", l: "#b9793a", L: "#7a4a22", b: "#4d566a", p: "#8693a8", t: "#cf8683" }, rows: [
    "....uuuuuu......", "...uuuuuuuu.....", "..eeuuffffu.....", ".eeeufffffff....", ".eeeufffrkff....", "..eeuffffffffn..", "...uuFffffff....", ".l.uuuuuuu......",
    ".ll.mmmmmmm.....", ".llmmBBBBBmm....", "lllLmBBWBBmmm...", "llLLmBWWWBMmmf..", "llLL.BBWBBm.ff..", ".ll..MMMMMM....." ] },
  tete: { pal: { o: "#171310", r: "#d9bb84", R: "#a98650", f: "#9c6a40", F: "#7b4f2d", e: "#dc948a", k: "#130d0b", n: "#e59a90", q: "#e6d6b4", a: "#2c5cb0", y: "#f2c53f", v: "#7c5534", V: "#523620", g: "#c9ccd2", p: "#4d4a4f", b: "#3a2718", t: "#cf8a7e" }, rows: [
    "....ee...ee.....", ".rrreee.eee.....", "rRrrfffffff.....", "rRRrffffffff....", ".rrrffffffkff...", "...Fffffffffffn.", "..qqqfffffff....", ".aqqqqqqqqq.....",
    ".aaqqqqqqqv.....", "aayavvvvvvvv....", "aaaaVvvvvvvvff..", "ayyaVgggggVvff..", "aaaavvvvvvv.....", ".aa.VVVVVVV....." ] }
};
const LEGS = [
  ["t...ppp.ppp.....", ".tt.pp...pp.....", "...tbbb..bbb....", "...bbbb..bbbb..."],
  ["t....ppppp......", ".tt..pppp.......", "...t.bbbb.......", ".....bbbbb......"]
];
const SPR = {};
function sprite(who, frame = 0, flip = false) {
  const key = who + frame + flip;
  if (SPR[key]) return SPR[key];
  const { pal, rows } = BODY[who], all = rows.concat(LEGS[frame]), c = canvas(18, 20), g = c.getContext("2d");
  const at = (x, y) => all[y] && all[y][x] && all[y][x] !== "." ? all[y][x] : null;
  if (flip) { g.translate(18, 0); g.scale(-1, 1); }
  for (let y = -1; y < 19; y++) for (let x = -1; x < 17; x++) {
    const q = at(x, y);
    if (q) R(g, pal[q] || "#f0f", x + 1, y + 1);
    else if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) R(g, pal.o, x + 1, y + 1);
  }
  return SPR[key] = c;
}
/* Draw a mouse with its feet at (x, y). */
const mouse = (g, who, x, y, frame = 0, flip = false, k = 1) => { const s = sprite(who, frame, flip); g.drawImage(s, Math.round(x - 9 * k), Math.round(y - 19 * k), 18 * k, 20 * k); };
const step = (t, i = 0, speed = 5) => Math.floor(t * speed + i * .7) % 2;
/* A roped party: order[0] is in front. */
function party(g, order, x, y, t, o = {}) {
  const gap = o.gap || 20, dir = o.left ? -1 : 1, yy = i => y + (o.slope || 0) * i * gap;
  if (o.rope !== false) { g.fillStyle = "#c9a25c"; for (let i = 0; i < 2; i++) for (let q = 0; q <= gap; q++) { const f = q / gap; g.fillRect(Math.round(x - dir * (i * gap + q)), Math.round(yy(i) * (1 - f) + yy(i + 1) * f - 7 + Math.sin(f * Math.PI) * 3), 1, 1); } }
  order.forEach((w, i) => mouse(g, w, x - dir * i * gap, yy(i), o.still ? 0 : step(t, i), !!o.left));
}

/* ---------- item icons, 12 x 12 ---------- */
const ICON = {
  tent: ["............", ".....o......", "....odo.....", "....oddo....", "...oLddo....", "...oLddDo...", "..oLLkdDo...", "..oLLkkdDo..", ".oLLkkkdDo..", ".oLLkkkddDo.", "oLLLkkkdddDo", "oooooooooooo"],
  stove: ["....y.......", "...yr.y.....", "...rry......", "..oooooooo..", "..ommmmmmo..", "...oooooo...", "..ommmmmmo..", "..omkkkkmo..", "..omkrykmo..", "..ommmmmmo..", "..oooooooo..", "..o......o.."],
  rope: ["............", "...ooooo....", "..oyyyyyo...", ".oyoooooyo..", "oyoyyyyyoyo.", "oyoyoooyoyo.", "oyoyo.oyoyo.", "oyoyoooyoyo.", "oyoyyyyyoyo.", ".oyoooooyoo.", "..oyyyyyoyyo", "...ooooo.oo."],
  lantern: ["....ooo.....", "...o...o....", "...ooooo....", "..ommmmmo...", "..oyyyyyo...", "..oywwyyo...", "..oywwyyo...", "..oyyyryo...", "..oyyyyyo...", "..ommmmmo...", "..ooooooo...", "............"],
  pitons: ["..........o.", ".........omo", "...ooo..omo.", "..omoo.omo..", "..oo..omo...", ".....omo....", "....omo.oo..", "...omo.omoo.", "..omo..ooomo", ".omo......o.", ".oo.........", "............"],
  crampons: ["............", "............", "..ooooooo...", ".obbbbbbbo..", ".obyyyyybbo.", ".obbbbbbbbbo", ".ommmmmmmmmo", ".omoomoomoom", ".om.om.om.om", ".o..o..o..o.", "............", "............"],
  shield: [".oooooooooo.", ".oaaaaaaaao.", ".oayyaaaaao.", ".oayyaayyao.", ".oaaaaayyao.", ".oaaaaaaaao.", ".oaaayyaaao.", "..oaayyaao..", "..oaaaaaao..", "...oaaaao...", "....oaao....", ".....oo....."],
  lute: ["..........oo", ".........olo", "........olo.", ".......olo..", "..oooooLo...", ".olllllLo...", "olllkkllo...", "ollkkkkllo..", "olllkkLllo..", "ollllLlllo..", ".olllllllo..", "..ooooooo..."],
  goggles: ["............", "............", "............", "ooooo..ooooo", "owwwwoowwwwo", "owwwwwwwwwwo", "okkkkwwkkkko", "owwwwwwwwwwo", "owwwwoowwwwo", ".oooo..oooo.", "............", "............"],
  horn: ["............", "oo..........", "owo.........", "owwo........", ".owwo.......", ".owwwo......", "..owwwoo....", "..oLwwwwoo..", "...oLLwwwwoo", "....ooLLwwwo", "......oooLko", ".........ooo"],
  honey: ["............", "...oooooo...", "..owwwwwwo..", "...oooooo...", "..oyyyyyyo..", ".oyyyyyyyyo.", ".oyLLLLLLyo.", ".oyLwwwwLyo.", ".oyLLLLLLyo.", ".oyyyyyyyyo.", "..oyyyyyyo..", "...oooooo..."],
  food: ["............", "............", "......ooo...", "....ooyyyo..", "..ooyyyyyyo.", "ooyyyyyyyyyo", "oLLLLLLLLLLo", "oyyyooyyyyyo", "oyyyooyyyoyo", "oyoyyyyyyyyo", "oyyyyyyoyyyo", "oooooooooooo"],
  iron: ["....oooo....", ".....LL.....", "....o..o....", "....omwo....", "...o.m.wo...", "..ommmmmwo..", ".ommmmmmmwo.", ".omwmmmmmmo.", ".ommmmmmmmo.", ".ommmmmmmmo.", "..ommmmmmo..", "...oooooo..."],
  red: ["....oooo....", ".....LL.....", "....o..o....", "....orwo....", "...orrrwo...", "..orrrrrwo..", ".orrrrrrrwo.", ".orwrrrrrro.", ".orrrrrrrro.", ".orrrrrrrro.", "..orrrrrro..", "...oooooo..."],
  dice: ["............", "...ooooooo..", "..owwwwwwo..", ".owwwwwwoo..", ".ooooooowo..", ".owwwwwowo..", ".owkwwwowo..", ".owwkwwowo..", ".owwwkwowo..", ".owwwwwoo...", ".oooooooo...", "............"],
  helm: ["......rr....", ".....rrrr...", "....oooorr..", "..oommmmoo..", ".ommmmmmwmo.", ".ommmmmmmwo.", ".omkkkkkkmo.", ".omkkomkkmo.", ".ommmommmmo.", "..ommommmo..", "..omm.mmmo..", "...oo.ooo..."],
  adored: ["..oo....oo..", ".o........o.", "o..........o", "o..........o", ".o........o.", ".o........o.", "..o......o..", "...o....o...", "....orro....", "...orrwro...", "....orro....", ".....oo....."]
};
ICON.spare = ICON.rope;
const IPAL = { o: "#1a1622", d: "#c08a4a", D: "#8a5a2c", L: "#e0b070", k: "#2b2230", m: "#a9b4c4", w: "#f5f1e6", y: "#f3c64a", r: "#d8433b", b: "#7b4c2a", a: "#2c5cb0", l: "#c57f3c" };
IPAL.L = "#b8762f";
function icon(name) {
  const c = canvas(12, 12), g = c.getContext("2d");
  (ICON[name] || ICON.food).forEach((r, y) => [...r].forEach((q, x) => q !== "." && R(g, IPAL[q] || "#f0f", x, y)));
  return c;
}

/* ---------- landscape kit ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/* A sky in flat bands with dithered edges. */
function sky(g, cols, h = H, y0 = 0) {
  const n = cols.length - 1;
  for (let y = 0; y < h; y++) { const v = y / h * n; for (let x = 0; x < W; x++) { const i = Math.min(n, Math.floor(v) + (v % 1 > .72 + (BAYER[(y % 4) * 4 + x % 4] / 16) * .28 ? 1 : 0)); g.fillStyle = cols[i]; g.fillRect(x, y0 + y, 1, 1); } }
  if (y0 + h < H) R(g, cols[n], 0, y0 + h, W, H);
}
function noise(seed, stepN) { const r = rng(seed), v = Array.from({ length: 200 }, r); return x => { const q = Math.abs(x) / stepN, i = Math.floor(q) % 199, f = q % 1; return v[i] * (1 - f) + v[i + 1] * f; }; }
/* One mountain: lit on the left, shaded on the right, snow on top, streaks down the shaded side. */
function peak(g, o) {
  const { x, y, base, l, r, lit, shade, streak, snow, snowSh, snowTo = y, seed = 1, rough = 9 } = o;
  const nl = noise(seed, 5), nr = noise(seed + 7, 5), nm = noise(seed + 13, 7), ns = noise(seed + 19, 3), hh = base - y;
  for (let yy = y; yy < base; yy++) {
    const t = (yy - y) / hh, j = Math.floor(yy / 2) * 2 - y;
    const a = Math.round(x - l * Math.pow(t, .92) - (nl(j) - .5) * rough * Math.min(1, t * 5)), b = Math.round(x + r * Math.pow(t, .92) + (nr(j) - .5) * rough * Math.min(1, t * 5));
    const m = Math.round(x + (nm(j) - .5) * 22 * Math.min(1, t * 3) + (r - l) * t * .16);
    const mm = Math.max(a, Math.min(b, m));
    R(g, lit, a, yy, mm - a, 1); R(g, shade, mm, yy, b - mm, 1);
    if (snow) for (let q = a; q < b; q++) { const edge = snowTo + (ns(q + 40) - .5) * 26 + (q < mm ? 6 : -4); if (yy < edge) R(g, q < mm ? snow : snowSh, q, yy); }
  }
  if (streak) { const rr = rng(seed + 3); for (let i = 0; i < (r + l) / 7; i++) { let sx = x - l * .5 + rr() * (r + l) * .8, sy = y + hh * (.18 + rr() * .6); const right = sx > x, n = 5 + rr() * 16; for (let k = 0; k < n; k++) { const t = (sy - y) / hh; if (sx > x - l * t * .85 && sx < x + r * t * .85) R(g, streak, sx, sy, 2, 1); sx += right ? 1 : -1; sy += 1; if (rr() > .7) sy++; } } }
}
/* A rolling hill line filled to the bottom. */
function hill(g, y, amp, seed, col, top, wl = 40, tilt = 0) { const n = noise(seed, wl); for (let x = 0; x < W; x++) { const yy = Math.round((y - n(x) * amp + tilt * (x - W / 2)) / 2) * 2; R(g, col, x, yy, 1, H - yy); if (top) R(g, top, x, yy, 1, 3 + (x * 7 % 3)); } }
function pine(g, x, y, h, a, b) { R(g, "#2a1a1c", x, y - 2, 2, 3); for (let i = 0; i < h; i++) { const w = Math.floor((i % 6) * .7 + i * .34) + 1; R(g, a, x - w, y - h + i - 1, w * 2 + 1, 1); R(g, b, x + 1, y - h + i - 1, w, 1); } }
function bush(g, x, y, r, a, b, c) { const q = rng(x * 31 + y); for (let i = 0; i < r * 2; i++) { const dx = (q() - .5) * r * 2.4, dy = -q() * r; R(g, i < r * .8 ? b : a, x + dx, y + dy, 3 + q() * 4, 3); } for (let i = 0; i < r; i++) R(g, c, x + (q() - .6) * r * 1.8, y - r * .5 - q() * r * .7, 3, 1); }
function cloud(g, x, y, w, a, b) { const q = rng(Math.round(x * 3 + y)); for (let i = 0; i < 5; i++) { const ww = w * (1 - i * .18), xx = x + (w - ww) * (.2 + q() * .6); R(g, i === 0 ? b : a, xx, y - i * 4, ww, 4); } }
function stars(g, n, h, seed, cols = ["#fff", "#9fb4e8", "#6d7fb8"]) { const q = rng(seed); for (let i = 0; i < n; i++) R(g, cols[Math.floor(q() * 3)], q() * W, q() * h); }
function speckle(g, x, y, w, h, n, cols, seed, sw = 3, sh = 1) { const q = rng(seed); for (let i = 0; i < n; i++) R(g, cols[Math.floor(q() * cols.length)], x + q() * w, y + q() * h, 1 + q() * sw, sh); }
/* The black shard on the shoulder of the last peak. */
function shard(g, x, y, k = 1) { for (let i = 0; i < 14 * k; i++) R(g, "#050309", x + i * .25 - (i % 3 === 0 ? 1 : 0), y + i, Math.max(1, (i < 7 * k ? i : 14 * k - i) * .45), 1); }
/* Moving weather. */
const snowfall = (g, t, n = 60, wind = 1, col = "#eef4ff") => { g.fillStyle = col; for (let i = 0; i < n; i++) { const s = 14 + (i % 5) * 9; g.fillRect(((i * 53.7 + t * s * wind) % W + W) % W | 0, (i * 37.3 + t * s) % H | 0, i % 4 ? 1 : 2, 1); } };
const rain = (g, t, n = 90) => { g.fillStyle = "#a9c4de"; for (let i = 0; i < n; i++) g.fillRect((i * 41.3 - t * 60 + 9000) % W | 0, (i * 29.7 + t * 260) % H | 0, 1, 4); };
const gust = (g, t, n = 26, col = "#dfe9fb") => { g.fillStyle = col; for (let i = 0; i < n; i++) g.fillRect((i * 67.3 + t * (170 + i % 4 * 40)) % (W + 30) - 30 | 0, i * 41.9 % H | 0, 8 + i % 5 * 4, 1); };
const twinkle = (g, t, n = 14, h = 70) => { for (let i = 0; i < n; i++) if (Math.sin(t * 2 + i * 1.9) > .55) R(g, "#ffffff", i * 83.7 % W, i * 47.1 % h); };
function flame(g, x, y, t, k = 1) { for (let i = 0; i < 5; i++) { const w = Math.max(1, (5 - i) * k * (.7 + .3 * Math.sin(t * 11 + i * 2))), dx = Math.sin(t * 9 + i) * k * .6; R(g, ["#fff3b0", "#ffd25a", "#ff9d3a", "#f0642c", "#b8382a"][i], x + dx - w / 2, y - (i + 1) * 2 * k, w, 2 * k); } }
function glow(g, x, y, r, col, a) { g.save(); g.globalAlpha = a; g.fillStyle = col; for (const k of [1, .7, .42]) { const q = r * k; for (let i = -q | 0; i < q; i += 2) { const w = Math.sqrt(q * q - i * i); g.fillRect(x - w | 0, y + i | 0, w * 2 | 0, 2); } } g.restore(); }
function disc(g, x, y, r, col) { for (let i = -r; i <= r; i++) { const w = Math.round(Math.sqrt(r * r - i * i)); R(g, col, x - w, y + i, w * 2 + 1, 1); } }
function tent(g, x, y, k = 1, lit) { for (let i = 0; i < 16 * k; i++) { R(g, "#1d1720", x - i - 1, y - 16 * k + i, i * 2 + 3, 1); R(g, lit ? "#f0a94e" : "#a97f48", x - i, y - 16 * k + i, i + 1, 1); R(g, lit ? "#c7742f" : "#73532f", x + 1, y - 16 * k + i, i, 1); } R(g, lit ? "#7a3a1c" : "#2c2026", x - 2 * k, y - 8 * k, 4 * k, 8 * k); }
function hut(g, x, y, w, h, wall, roof, win) { R(g, "#1b1520", x - 1, y - h - 1, w + 2, h + 1); R(g, wall, x, y - h, w, h); for (let i = 0; i < w / 2 + 3; i++) R(g, i % 3 ? roof : "#1b1520", x - 3 + i, y - h - i * .7, w + 6 - i * 2, 1); R(g, "#2a1a1a", x + w * .62, y - h * .62, w * .22, h * .62); R(g, win, x + w * .18, y - h * .6, w * .24, h * .26); }
function tower(g, x, y, w, h, a, b, win, spire = "#2a3a66") { R(g, a, x, y - h, w, h); R(g, b, x + w * .6, y - h, w * .4, h); for (let i = 0; i < w * 1.5; i++) R(g, spire, x + i / 3, y - h - i, w - i / 1.5, 1); const q = rng(x * 7 + h); for (let yy = y - h + 4; yy < y - 3; yy += 6) for (let xx = x + 2; xx < x + w - 2; xx += 4) if (q() > .45) R(g, win, xx, yy, 1, 2); }
/* The big blue northern mountains used in many scenes. */
function north(g, o = {}) {
  const night = o.night, A = night ? { lit: "#36446f", shade: "#1d2749", streak: "#46568a", snow: "#8fa3d6", snowSh: "#5c6ea6" } : { lit: "#8f7f9e", shade: "#2f5a9c", streak: "#6f97cf", snow: "#fbf7ea", snowSh: "#a9c3ea" };
  const y = o.y || 0, b = o.base || 140;
  peak(g, { ...A, x: 58, y: 62 + y, base: b, l: 80, r: 66, snowTo: 82 + y, seed: 4 });
  peak(g, { ...A, x: 282, y: 58 + y, base: b, l: 70, r: 80, snowTo: 80 + y, seed: 9 });
  peak(g, { ...A, x: 176, y: 20 + y, base: b, l: 112, r: 120, snowTo: 62 + y, seed: 21, rough: 12 });
  if (o.shard) shard(g, 206, 38 + y, 1);
}
const NIGHT = ["#070a1c", "#0b1130", "#121b44", "#1d2a5c", "#31406f"], DAY = ["#2f7fc4", "#3f97d2", "#56addb", "#86c8e4", "#c5e4ee"], DUSK = ["#241a4a", "#4a2a66", "#8a3f74", "#d0626a", "#f3a35e", "#f9d489"], DAWN = ["#4a5fa8", "#7d86c4", "#c39ac4", "#f0b6a4", "#fbe0ae"];

/* ---------- photographs of the paintings, already turned into pixels ---------- */
const IMG = {};
const loadArt = () => Promise.all(["lake", "glacier", "night", "map", "adrien", "beaumont", "tete"].map(n => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => r(IMG[n] = i); i.src = "img/" + n + ".png"; })));
const photo = n => g => { if (IMG[n] && IMG[n].width) g.drawImage(IMG[n], 0, 0); };

/* ---------- scenes: still(g) once, move(g, t, S) every frame ---------- */
const order = S => S && S.order || ["adrien", "beaumont", "tete"];
const SCENES = {
  title: {
    still(g) { sky(g, DUSK, 130); cloud(g, 6, 74, 60, "#f7c79a", "#d98a7a"); cloud(g, 252, 66, 60, "#f7c79a", "#d98a7a");
      const A = { lit: "#c46a72", shade: "#3c2f6e", streak: "#6f529a", snow: "#ffe9c4", snowSh: "#a98ac4" };
      peak(g, { ...A, x: 40, y: 78, base: 150, l: 70, r: 70, snowTo: 92, seed: 4 }); peak(g, { ...A, x: 292, y: 72, base: 150, l: 70, r: 60, snowTo: 90, seed: 9 }); peak(g, { ...A, x: 178, y: 50, base: 156, l: 118, r: 104, snowTo: 88, seed: 33, rough: 12 }); shard(g, 204, 68);
      hill(g, 150, 14, 3, "#2a1f4c", "#3b2a62", 30); for (let i = 0; i < 16; i++) pine(g, 6 + i * 22 + i % 3 * 5, 156 + i % 4 * 2, 14 + i * 7 % 12, "#1d1638", "#2c2050"); hill(g, 170, 6, 8, "#120d26", "#1d1638", 60); },
    move(g, t, S) { party(g, order(S), 60 + (t * 9) % 330, 170, t); twinkle(g, t, 8, 26); }
  },
  kingdoms: {
    still(g) { sky(g, DUSK, 110); peak(g, { x: 160, y: 46, base: 120, l: 170, r: 170, lit: "#7d5a86", shade: "#4b3a72", streak: "#8f6c9c", seed: 3 }); hill(g, 118, 12, 5, "#5f7a3c", "#8aa64a", 50); hill(g, 142, 8, 6, "#46602f", "#5f7a3c", 40);
      for (const [x, h] of [[8, 58], [24, 74], [42, 50]]) tower(g, x, 122, 13, h, "#8d93b8", "#5f668f", "#ffd77a"); for (const [x, w, h] of [[262, 18, 34], [280, 24, 46], [304, 16, 32]]) { R(g, "#8a5a48", x, 122 - h, w, h); R(g, "#5f3a34", x + w * .6, 122 - h, w * .4, h); for (let i = 0; i < w; i += 5) R(g, "#8a5a48", x + i, 119 - h, 3, 3); }
      for (let i = 0; i < 16; i++) { mini(g, 74 + i * 5, 146 + i % 3 * 6, "#2c5cb0"); mini(g, 176 + i * 5, 146 + i % 3 * 6, "#b03a34"); } },
    move(g, t) { flag(g, 30, 34, t, "#2c5cb0", "#f2c53f"); flag(g, 292, 60, t + 1, "#b8332e", "#6b3a22"); for (let i = 0; i < 9; i++) { const q = (t * .9 + i * .37) % 1; R(g, "#2a2030", 120 + q * 80, 140 - Math.sin(q * Math.PI) * (26 + i * 2), 4, 1); R(g, "#2a2030", 200 - ((q + .5) % 1) * 80, 142 - Math.sin(((q + .5) % 1) * Math.PI) * (24 + i * 2), 4, 1); } }
  },
  horns: {
    still(g) { sky(g, NIGHT, 140); stars(g, 110, 110, 5); hill(g, 126, 10, 12, "#1a2140", "#27305a", 40); R(g, "#2f3454", 0, 132, W, 48); for (let y = 0; y < 6; y++) for (let x = 0; x < 22; x++) R(g, (x + y) % 2 ? "#3a4066" : "#343a5e", x * 16 - (y % 2) * 8, 132 + y * 8, 15, 7);
      for (const [x, k] of [[52, 1], [150, 1.5], [252, 1.1]]) hornBig(g, x, 150, k); tower(g, 292, 134, 18, 80, "#4a5078", "#333a5e", "#ffd77a", "#232a4c"); mouseMonk(g, 122, 162); mouseMonk(g, 226, 158, true); },
    move(g, t) { twinkle(g, t, 20, 90); for (let i = 0; i < 3; i++) { const q = (t * .4 + i / 3) % 1; g.globalAlpha = 1 - q; g.fillStyle = "#ffe9a8"; for (let a = -4; a <= 4; a++) g.fillRect(198 + (30 + q * 40) * Math.sin(a * .14 + .6) | 0, 84 - (30 + q * 40) * Math.cos(a * .14 + .6) | 0, 2, 1); g.globalAlpha = 1; } }
  },
  diary: {
    still(g) { R(g, "#1c1118", 0, 0, W, H); for (let i = 0; i < 9; i++) { R(g, i % 2 ? "#4a2c1e" : "#54331f", 0, i * 20, W, 19); speckle(g, 0, i * 20, W, 18, 24, ["#3f2418", "#603c26"], i + 2, 22); }
      R(g, "#2a1712", 62, 24, 206, 140); R(g, "#6d3a26", 58, 20, 206, 140); R(g, "#ecdcb4", 66, 26, 94, 126); R(g, "#e2cf9f", 162, 26, 94, 126); R(g, "#b89a68", 158, 26, 6, 126);
      for (let i = 0; i < 14; i++) R(g, "#6b5038", 74, 36 + i * 8, 46 + (i * 29 % 32), 1); for (const [x, y, l] of [[190, 60, 20], [212, 44, 34], [236, 66, 18]]) for (let i = 0; i < 40; i++) if (y + i < 106) { R(g, "#6b5038", x - i * l / 40, y + i); R(g, "#6b5038", x + i * l / 40, y + i); }
      shard(g, 220, 54); for (let i = 0; i < 9; i++) R(g, "#a03028", 176 + i * 5, 138 - i * 6 - (i % 2) * 3, 3, 1); text(g, "G", 238, 138, "#6b5038"); R(g, "#6b5038", 238, 133, 5, 1); R(g, "#6b5038", 238, 131); R(g, "#6b5038", 240, 131); R(g, "#6b5038", 242, 131); R(g, "#efe6d0", 288, 104, 10, 40); R(g, "#cfc3a4", 295, 104, 3, 40); },
    move(g, t) { glow(g, 292, 96, 52 + Math.sin(t * 7) * 2, "#ffb347", .1); flame(g, 293, 104, t, 1.4); }
  },
  maze: {
    still(g) { R(g, "#0d0a14", 0, 0, W, H); for (let d = 5; d >= 0; d--) { const k = 1 - d * .15, w = 60 * k + 6, y0 = 90 - 88 * k, y1 = 90 + 86 * k, c = ["#4a3020", "#40291c", "#352118", "#291a15", "#1d1312", "#140d10"][d], q = rng(d + 3); for (const side of [0, 1]) { const x = side ? W / 2 + 160 * k - w + 0 : W / 2 - 160 * k; R(g, c, x, y0, w, y1 - y0); for (let s = 0; s < 7; s++) { const sy = y0 + (y1 - y0) * s / 7; R(g, "#0d0a14", x, sy, w, 2); for (let b = x + 1; b < x + w - 3; b += 3 + q() * 3) R(g, ["#7a3b34", "#3c5a6e", "#8a7040", "#4a5f3c", "#5c3f6a"][Math.floor(q() * 5)], b, sy + 4 + q() * 5, 2, (y1 - y0) / 7 - 6); } } } R(g, "#2a2028", 60, 160, 200, 20); g.globalAlpha = .55; for (let d = 1; d < 5; d++) R(g, "#0d0a14", 60 + d * 18, 30, 200 - d * 36, 150 - d * 10); g.globalAlpha = 1;
      const b = "#070509"; R(g, b, 140, 70, 40, 66); R(g, b, 132, 80, 56, 30); R(g, b, 146, 52, 28, 24); for (let i = 0; i < 12; i++) { R(g, "#8f836c", 144 - i, 56 - i * .9, 3, 2); R(g, "#8f836c", 174 + i, 56 - i * .9, 3, 2); } R(g, b, 142, 130, 12, 14); R(g, b, 166, 130, 12, 14); R(g, "#6a5030", 198, 44, 2, 96); R(g, "#9aa4b4", 190, 46, 12, 12); },
    move(g, t, S) { const o = Math.sin(t * 1.3) > -.9; if (o) { R(g, "#ff5a36", 153, 62, 3, 2); R(g, "#ff5a36", 165, 62, 3, 2); } const p = Math.sin(t * 2) * 3; g.globalAlpha = .35; R(g, "#cdd6ea", 150 - p, 72, 6, 2); R(g, "#cdd6ea", 166 + p, 72, 6, 2); g.globalAlpha = 1; party(g, order(S), 92, 172, t, { still: 1, gap: 18, rope: false }); flame(g, 104, 158, t, .8); glow(g, 104, 156, 26, "#ff9d3a", .12); }
  },
  augustine: {
    still(g) { sky(g, NIGHT, 140); stars(g, 90, 80, 9); disc(g, 268, 26, 9, "#f3ecc8"); disc(g, 265, 24, 2, "#d9cfa4"); disc(g, 271, 29, 1, "#d9cfa4"); north(g, { night: 1, y: 34, base: 120 }); hill(g, 118, 8, 2, "#141a36", "#1c2447", 40);
      const q = rng(12); for (let i = 0; i < 26; i++) { const x = 70 + i * 9 + q() * 4, h = 14 + q() * 20; R(g, i % 2 ? "#2b3258" : "#232a4c", x, 138 - h, 11, h); for (let k = 0; k < 7; k++) R(g, "#1a1f3c", x - 1 + k, 138 - h - k * .8, 13 - k * 2, 1); if (q() > .3) R(g, "#ffcf6b", x + 3, 142 - h, 2, 2); if (q() > .5) R(g, "#ffb347", x + 7, 148 - h, 1, 2); }
      tower(g, 160, 138, 16, 74, "#3a4270", "#2b3258", "#ffd77a", "#1f2748"); tower(g, 186, 138, 16, 74, "#3a4270", "#2b3258", "#ffd77a", "#1f2748"); R(g, "#333b66", 170, 96, 22, 42); R(g, "#ffcf6b", 177, 104, 8, 8); R(g, "#c04a4a", 179, 106, 4, 4); tower(g, 250, 138, 12, 48, "#3a4270", "#2b3258", "#ffd77a", "#1f2748"); tower(g, 100, 138, 11, 44, "#3a4270", "#2b3258", "#ffd77a", "#1f2748");
      R(g, "#39406a", 60, 134, 260, 12); for (let i = 0; i < 32; i++) R(g, "#39406a", 60 + i * 8, 131, 5, 3); R(g, "#0e1228", 66, 136, 12, 10); hill(g, 152, 5, 7, "#10152c", "#1b2342", 50); for (let i = 0; i < 9; i++) R(g, "#4a4a5e", 72 - i * 8, 148 + i * 3, 14, 4); },
    move(g, t, S) { twinkle(g, t, 16, 60); for (let i = 0; i < 4; i++) flame(g, 94 + i * 62, 133, t + i, .5); party(g, order(S), 44 - (t * 3 % 6), 172, t, { left: 1, gap: 17, rope: false }); }
  },
  road: {
    still(g) { sky(g, DAWN, 120); cloud(g, 30, 40, 60, "#fff0dc", "#dba9b4"); north(g, { y: 34, base: 126 }); hill(g, 112, 16, 6, "#6f8f3e", "#a4be4e", 46); peak(g, { x: 227, y: 88, base: 150, l: 74, r: 70, lit: "#8aa64a", shade: "#5f8038", streak: "#6f8f3e", seed: 5, rough: 6 }); R(g, "#1e2028", 220, 18, 14, 74); R(g, "#121319", 229, 18, 5, 74); for (let i = 0; i < 22; i++) R(g, "#1e2028", 220 + i / 3, 18 - i, 14 - i / 1.6, 1); for (let i = 0; i < 8; i++) { R(g, "#1e2028", 217 - (i % 2) * 2, 26 + i * 8, 3, 2); R(g, "#ffd77a", 224, 26 + i * 8, 1, 3); } R(g, "#2a2c36", 200, 86, 54, 8); for (let i = 0; i < 7; i++) R(g, "#2a2c36", 200 + i * 8, 83, 4, 3);
      hill(g, 138, 8, 9, "#4f7434", "#7d9e40", 50); hut(g, 30, 142, 26, 16, "#d9c29a", "#a34a38", "#ffd77a"); hut(g, 64, 146, 24, 15, "#cdb48c", "#7d4a5a", "#ffd77a"); R(g, "#cfc7b8", 98, 112, 18, 34); for (let i = 0; i < 16; i++) R(g, "#5a4a78", 98 + i / 2, 112 - i, 18 - i, 1); R(g, "#5a3626", 104, 132, 7, 14); R(g, "#f2c53f", 106, 134, 3, 4); hut(g, 124, 148, 26, 15, "#d9c29a", "#a34a38", "#ffd77a"); for (let x = 0; x < W; x++) R(g, x % 9 ? "#cbb07a" : "#b3955e", x, 158 + Math.sin(x / 30) * 3, 1, 9); bush(g, 178, 150, 9, "#c4573e", "#8a2f3a", "#e98a56"); bush(g, 294, 152, 12, "#c4573e", "#8a2f3a", "#e98a56"); },
    move(g, t, S) { for (let i = 0; i < 4; i++) { const q = (t * .25 + i / 4) % 1; g.globalAlpha = 1 - q; R(g, "#f4ece0", 42 + q * 10, 118 - q * 26, 3 + q * 4, 3); g.globalAlpha = 1; } party(g, order(S), 40 + t * 8 % 300, 166, t, { rope: false }); }
  },
  wood: {
    still(g) { sky(g, ["#cfe6b0", "#b4d998", "#8fc486", "#69a874"], 130); for (let i = 0; i < 26; i++) { R(g, "#5f9468", i * 13 + i % 3 * 3, 0, 4, 126); } for (let i = 0; i < 15; i++) { R(g, "#3d6b4c", i * 23 + i % 4 * 4, 0, 7, 134); R(g, "#315a42", i * 23 + i % 4 * 4 + 5, 0, 2, 134); } for (let i = 0; i < 26; i++) bush(g, i * 13, 20 + i % 3 * 6, 14, "#4f8a4c", "#3d6b4c", "#a4cf62"); hill(g, 126, 8, 4, "#3f7040", "#6f9f48", 30); for (let x = 0; x < W; x++) { R(g, "#3c86a8", x, 140 + Math.sin(x / 34) * 4, 1, 14); R(g, "#6fb7cc", x, 140 + Math.sin(x / 34) * 4); } hill(g, 162, 5, 14, "#2c5236", "#4f7f3c", 40); R(g, "#7a5434", 236, 148, 16, 12); R(g, "#d9b27c", 236, 146, 16, 4); for (const x of [18, 292]) { R(g, "#3a2a26", x, 0, 16, 168); R(g, "#57403a", x, 0, 5, 168); } tent(g, 80, 160, 1.3); },
    move(g, t, S) { g.fillStyle = "#fffbd0"; g.globalAlpha = .13; for (let i = 0; i < 4; i++) for (let k = 0; k < 150; k += 2) g.fillRect(70 + i * 62 + k * .35 + Math.sin(t * .4 + i) * 4 | 0, k, 14, 2); g.globalAlpha = 1; for (let i = 0; i < 14; i++) R(g, "#cfeaf0", (i * 31 + t * 16) % W, 145 + i % 4 * 2, 5, 1); party(g, order(S), 176, 168, t, { still: 1, rope: false, gap: 22 }); for (let i = 0; i < 8; i++) R(g, "#f4e37a", (i * 47 + Math.sin(t + i) * 12) % W, 40 + (i * 23 + Math.cos(t * .7 + i) * 10) % 90); }
  },
  abbey: {
    still(g) { sky(g, NIGHT, 130); stars(g, 80, 70, 14); north(g, { night: 1, y: 18, base: 130 }); peak(g, { x: 206, y: 84, base: 180, l: 150, r: 130, lit: "#2c3560", shade: "#1a2140", streak: "#38427a", seed: 17 }); R(g, "#4a5284", 160, 74, 96, 26); R(g, "#363d68", 222, 74, 34, 26); for (let i = 0; i < 12; i++) R(g, "#4a5284", 160 + i * 8, 71, 5, 3); for (let i = 0; i < 9; i++) R(g, i % 3 ? "#ffcf6b" : "#1f2748", 166 + i * 10, 82, 2, 5); tower(g, 152, 100, 14, 44, "#535c92", "#3a4270", "#ffd77a", "#232a50"); tower(g, 226, 98, 13, 34, "#535c92", "#3a4270", "#ffd77a", "#232a50"); R(g, "#535c92", 188, 40, 16, 40); R(g, "#3a4270", 198, 40, 6, 40); R(g, "#22242e", 184, 34, 24, 6); for (let i = 0; i < 7; i++) R(g, "#22242e", 184 + i * 4, 29, 1, 6); for (let i = 0; i < 22; i++) pine(g, i * 15 + i % 3 * 4, 152 + i % 4 * 5, 20 + i * 7 % 14, "#0f1730", "#19234a"); hill(g, 172, 4, 4, "#0b1024", "#141b38", 40); },
    move(g, t, S) { twinkle(g, t, 14, 50); for (let i = 0; i < 3; i++) { const x = 150 + ((t * 7 + i * 13) % 120); R(g, "#ffcf6b", x, 104 + Math.sin(x / 9), 2, 2); glow(g, x, 104, 6, "#ffcf6b", .12); } party(g, order(S), 90, 174, t, { still: 1, rope: false }); }
  },
  beacon: {
    still(g) { SCENES.abbey.still(g); for (let y = 0; y < 130; y += 5) { g.globalAlpha = .26 * Math.min(1, (130 - y) / 70); R(g, "#d0442c", 0, y, W, 5); } g.globalAlpha = 1; },
    move(g, t, S) { glow(g, 196, 22, 60 + Math.sin(t * 6) * 4, "#ff7a2c", .16); flame(g, 196, 36, t, 4); flame(g, 190, 36, t + 1, 3); flame(g, 202, 36, t + 2, 3); for (let i = 0; i < 12; i++) { const q = (t * .3 + i / 12) % 1; R(g, "#ffb35a", 196 + Math.sin(i * 3 + t) * 30 * q, 24 - q * 40); } party(g, order(S), 90, 174, t, { still: 1, rope: false }); }
  },
  gorge: {
    still(g) { sky(g, DAY, 100); cloud(g, 130, 24, 60, "#ffffff", "#c9dff0"); north(g, { y: 10, base: 110 }); R(g, "#1d3a5c", 90, 100, 140, 80); for (let y = 0; y < H; y++) { const n1 = noise(3, 9), n2 = noise(8, 9), a = 104 + (n1(y) - .5) * 26 + y * .06, b = 216 + (n2(y) - .5) * 26 - y * .1; if (y > 34) R(g, "#8a5f4e", 0, y, a, 1); if (y > 34) R(g, "#5f4048", a - 24 - n2(y) * 14, y, 24 + n2(y) * 14, 1); if (y > 26) R(g, "#6f4a4c", b, y, W - b, 1); if (y > 26) R(g, "#96705a", b + 30 + n1(y) * 26, y, W - b, 1); }
      speckle(g, 0, 40, 84, 140, 70, ["#a4785c", "#74504a", "#b98c68"], 4, 16); speckle(g, 246, 34, 74, 146, 70, ["#7d5a50", "#a98264", "#5f4048"], 5, 16); R(g, "#7fa844", 0, 30, 102, 8); R(g, "#5a8038", 0, 36, 98, 3); R(g, "#7fa844", 222, 22, 98, 8); pine(g, 20, 32, 22, "#2c5a44", "#3f7a50"); pine(g, 300, 24, 20, "#2c5a44", "#3f7a50"); pine(g, 44, 32, 16, "#2c5a44", "#3f7a50");
      for (let i = 0; i < 118; i++) { const y = 84 + Math.sin(i / 118 * Math.PI) * 12, x = 104 + i; if (i % 6 < 4 && ![36, 60, 61, 84].includes(i - i % 6)) R(g, i % 12 < 6 ? "#a87a44" : "#8a6034", x, y, 1, 3); R(g, "#d9bb84", x, y - 14 - Math.sin(i / 118 * Math.PI) * -2); if (i % 14 === 0) R(g, "#d9bb84", x, y - 14, 1, 14); } R(g, "#7f5a30", 100, 62, 4, 26); R(g, "#7f5a30", 222, 62, 4, 26); R(g, "#f2c53f", 160, 84, 4, 4); R(g, "#5a8038", 0, 82, 104, 5); R(g, "#5a8038", 224, 82, 96, 5); R(g, "#7fa844", 0, 80, 104, 3); R(g, "#7fa844", 224, 80, 96, 3); },
    move(g, t, S) { for (let i = 0; i < 18; i++) { R(g, i % 2 ? "#7fb7d8" : "#cfe9f4", 122 + (i * 17 + t * 30) % 76, 158 + i % 6 * 3, 8, 1); } party(g, order(S), 92, 82, t, { still: 1, gap: 22 }); }
  },
  valley: {
    still(g) { sky(g, DAY, 110); cloud(g, 20, 36, 80, "#ffffff", "#bfd8ee"); cloud(g, 236, 28, 70, "#ffffff", "#bfd8ee"); north(g, { y: 6, base: 128 }); hill(g, 118, 18, 5, "#4f8f3c", "#a9c832", 60, .08); hill(g, 136, 12, 9, "#2f6a44", "#7fae36", 44, -.06); hill(g, 156, 8, 13, "#6d9c34", "#c2d848", 50); for (const [x, y, k] of [[250, 118, 5], [196, 128, 8], [120, 142, 12]]) for (let i = 0; i < k; i++) R(g, i % 2 ? "#a7a3a8" : "#7a7680", x - (k - i) * .6, y - i * 1.6, (k - i) * 1.3 + 2, 2); for (let i = 0; i < 9; i++) R(g, "#8a8690", 52 + i * 5, 150 + i * 5 % 9, 4, 3); for (const [x, y, r] of [[20, 150, 13], [286, 146, 15], [220, 158, 8]]) bush(g, x, y, r, "#c9573e", "#7d2c44", "#f08a52"); pine(g, 306, 134, 34, "#1f2f5a", "#2f4a7a"); pine(g, 292, 138, 22, "#1f2f5a", "#2f4a7a"); goat(g, 74, 146); },
    move(g, t, S) { party(g, order(S), 190 + Math.sin(t * .2) * 6, 172, t, { still: 1 }); for (let i = 0; i < 6; i++) { const x = (i * 57 + t * 11) % W, y = 120 + Math.sin(t * 3 + i * 2) * 9 + i * 7; R(g, Math.sin(t * 14 + i) > 0 ? "#fff6c4" : "#f3c64a", x, y, 2, 1); } }
  },
  village: {
    still(g) { sky(g, DUSK, 110); north(g, { night: 1, y: 14, base: 124 }); for (let y = 60; y < H; y++) { const n = noise(5, 10)(y); const s = Math.min(66, (y - 60) * 1.5); R(g, "#5a3a56", 0, y, s + n * 16 * s / 66, 1); R(g, "#44304e", W - s - n * 18 * s / 66, y, 90, 1); } hill(g, 126, 8, 3, "#54603a", "#8a8a44", 40); hill(g, 150, 6, 6, "#3c4a34", "#6a7438", 36); hut(g, 92, 134, 28, 18, "#a98a68", "#7d4a34", "#ffd06a"); hut(g, 134, 128, 24, 16, "#97795c", "#6a3f36", "#ffd06a"); hut(g, 176, 132, 30, 19, "#a98a68", "#7d4a34", "#ffd06a"); hut(g, 222, 138, 26, 17, "#97795c", "#6a3f36", "#ffd06a"); hut(g, 62, 146, 24, 16, "#97795c", "#6a3f36", "#ffd06a"); for (let i = 0; i < 8; i++) R(g, "#7f9a3c", 236 + i * 8, 152 + i % 2, 4, 5); R(g, "#e6dfc8", 130, 156, 60, 3); R(g, "#6a4a30", 134, 159, 3, 8); R(g, "#6a4a30", 184, 159, 3, 8); R(g, "#f2c53f", 158, 153, 3, 3); },
    move(g, t, S) { for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) { const q = (t * .2 + k / 4 + i * .2) % 1; g.globalAlpha = .7 - q * .7; R(g, "#e9d6d0", 100 + i * 42 + Math.sin(q * 6) * 3, 106 - q * 34, 3 + q * 4, 3); g.globalAlpha = 1; } glow(g, 112, 168, 40, "#ff9d3a", .1); flame(g, 112, 170, t, 1.8); wild(g, 84, 172, 0); wild(g, 206, 170, 1); wild(g, 226, 174, 2); wild(g, 246, 170, 3); party(g, order(S), 176, 174, t, { still: 1, rope: false, gap: 18, left: 1 }); }
  },
  high: {
    still(g) { sky(g, ["#8fa4bc", "#a9bccd", "#c3d1db", "#dbe3e6"], 120); north(g, { y: 10, base: 120 }); g.globalAlpha = .5; R(g, "#dbe3e6", 0, 84, W, 26); g.globalAlpha = 1; for (let x = 0; x < W; x++) { const y = 150 - x * .22 + (noise(6, 12)(x) - .5) * 12; R(g, "#7f7d88", x, y, 1, H); R(g, "#a9a7b0", x, y, 1, 4); } const q = rng(5); for (let i = 0; i < 420; i++) { const x = q() * W, y = 152 - x * .22 + q() * 90; const s = 2 + q() * 5; R(g, "#54525e", x, y + s * .6, s, 1); R(g, ["#8f8d98", "#9d9ba4", "#73717c", "#b5b3b8"][Math.floor(q() * 4)], x, y, s, s * .6); if (q() > .93) R(g, "#d98a3a", x, y, s * .6, 1); } goat(g, 268, 88); goat(g, 296, 80, 1); },
    move(g, t, S) { party(g, order(S), 176, 116, t, { still: 1, slope: .22, gap: 22 }); for (let i = 0; i < 9; i++) { const q = (t * .5 + i * .31) % 1, x = 240 - q * 150 + i * 6; R(g, "#73717c", x, 104 + q * 60 + Math.abs(Math.sin(q * 20)) * -5, 3, 2); } g.globalAlpha = .35; cloud(g, (t * 6) % 420 - 90, 170, 90, "#e6ebee", "#cfd8de"); g.globalAlpha = 1; }
  },
  stream: {
    still(g) { sky(g, ["#3f4f68", "#506079", "#64758c", "#7d8c9e"], 110); peak(g, { x: 90, y: 30, base: 150, l: 120, r: 110, lit: "#5a6478", shade: "#3c465c", streak: "#6f7b90", seed: 6 }); peak(g, { x: 250, y: 22, base: 150, l: 110, r: 110, lit: "#5a6478", shade: "#3c465c", streak: "#6f7b90", seed: 11 }); hill(g, 124, 16, 5, "#3d5a40", "#55744a", 34); for (let i = 0; i < 12; i++) pine(g, 10 + i * 28, 128 + i % 3 * 5, 24 + i * 7 % 12, "#1f3a38", "#2c5248"); for (let y = 96; y < H; y++) { const w = 6 + (y - 96) * .75, x = 170 - (y - 96) * .5 + Math.sin(y / 9) * 6; R(g, "#5a4634", x - w / 2 - 5, y, w + 10, 1); R(g, "#7c93a4", x - w / 2, y, w, 1); } hill(g, 170, 6, 9, "#4c3a2c", "#6a523c", 30); },
    move(g, t, S) { for (let i = 0; i < 40; i++) { const y = 96 + (i * 13.7 + t * 50) % 84, w = 6 + (y - 96) * .75; R(g, i % 2 ? "#d9e6ec" : "#a9bfcc", 170 - (y - 96) * .5 + Math.sin(y / 9) * 6 - w / 2 + i * 7.3 % w, y, 4, 1); } party(g, order(S), 262, 168, t, { still: 1, gap: 22 }); rain(g, t); }
  },
  lake: { still: photo("lake"), move(g, t, S, o) { for (let i = 0; i < 16; i++) R(g, "#cfeaf2", (i * 37 + Math.sin(t * .7 + i) * 6) % 200 + 95, 104 + i * 5 % 34, 4 + i % 3 * 2, 1); if (o && o.snow) { g.globalAlpha = .45; R(g, "#d9e4ee", 0, 0, W, H); g.globalAlpha = 1; snowfall(g, t, 150, 5); } } },
  chimney: {
    still(g) { sky(g, DAY, H); for (let y = 0; y < H; y++) { const a = 122 + (noise(4, 8)(y) - .5) * 24 - y * .05, b = 192 + (noise(9, 8)(y) - .5) * 24 + y * .08; R(g, "#6d5f74", 0, y, a, 1); R(g, "#4c4460", a - 34 - noise(2, 6)(y) * 18, y, 34 + noise(2, 6)(y) * 18, 1); R(g, "#2f2c48", a - 10, y, 10, 1); R(g, "#8c7a86", b, y, W - b, 1); R(g, "#a9949a", b, y, 9 + noise(3, 6)(y) * 14, 1); } speckle(g, 0, 0, 80, H, 90, ["#7d6e82", "#5c5068", "#8c7a8c"], 5, 20); speckle(g, 222, 0, 98, H, 90, ["#77687a", "#9d8a92", "#5f5468"], 7, 20); for (let i = 0; i < 9; i++) { const y = 14 + i * 18; R(g, "#a0562c", 196 + i % 2 * 3, y, 8, 2); R(g, "#6d3418", 196 + i % 2 * 3, y + 2, 2, 2); } R(g, "#4a3f56", 100, 170, 120, 10); text(g, "G", 256, 92, "#54485c"); R(g, "#54485c", 256, 88, 5, 1); R(g, "#54485c", 256, 86); R(g, "#54485c", 258, 86); R(g, "#54485c", 260, 86); },
    move(g, t, S) { const o = order(S), y = 104 + Math.sin(t * 1.4) * 2; g.fillStyle = "#d9b25c"; g.fillRect(176, y - 6 | 0, 1, 172 - y | 0); mouse(g, o[0], 178, y, step(t, 0, 2)); mouse(g, o[1], 142, 172, 0); mouse(g, o[2], 122, 172, 0); g.globalAlpha = .5; R(g, "#fff", 140 + (t * 5 % 40), 24, 22, 3); g.globalAlpha = 1; }
  },
  goats: {
    still(g) { sky(g, ["#16204a", "#263064", "#46447e", "#7d5a8c", "#c47d86"], 120); stars(g, 50, 50, 3); north(g, { night: 1, y: 10, base: 126 }); for (let x = 0; x < W; x++) { const y = 150 - Math.pow(x / W, 1.5) * 118 + (noise(7, 9)(x) - .5) * 16; R(g, "#2d2a4c", x, y, 1, H); R(g, "#46406a", x, y, 1, 5); } speckle(g, 60, 130, 260, 50, 120, ["#393560", "#242142", "#4a4470"], 6, 12); goat(g, 222, 82, 0, "#cfc9dc"); goat(g, 256, 62, 1, "#cfc9dc"); goat(g, 296, 44, 0, "#cfc9dc"); },
    move(g, t, S) { twinkle(g, t, 10, 40); const x = 196 + Math.sin(t * .8) * 12, y = 130 + Math.sin(t * 2.1) * 5; glow(g, x, y, 22 + Math.sin(t * 5) * 3, "#5fd0ff", .16); R(g, "#e6fbff", x - 2, y - 2, 4, 4); R(g, "#8fe4ff", x - 1, y - 5, 2, 10); party(g, order(S), 104, 166, t, { gap: 20, slope: .08 }); const q = (t * .6) % 1; R(g, "#8c84ac", 230 - q * 120, 90 + q * 90, 4, 3); }
  },
  rook: {
    still(g) { sky(g, DUSK, 130); cloud(g, 0, 60, 90, "#f7c79a", "#c97a7c"); const A = { lit: "#d98a7c", shade: "#4a3a7c", streak: "#7d5fa4", snow: "#ffedd0", snowSh: "#b39ad0" }; peak(g, { ...A, x: 214, y: 16, base: 140, l: 120, r: 110, snowTo: 76, seed: 21, rough: 12 }); shard(g, 240, 36, 1.2); R(g, "#6f8f52", 176, 132, 30, 3); for (let x = 0; x < W; x++) { const y = 146 + (noise(6, 14)(x) - .5) * 10 - (x < 130 ? (130 - x) * .12 : 0); R(g, "#2f2546", x, y, 1, H); R(g, "#4c3a62", x, y, 1, 4); } speckle(g, 0, 152, W, 28, 80, ["#3c2f56", "#231b36"], 3, 10); R(g, "#1b1428", 25, 101, 56, 40); const q = rng(4); for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) R(g, ["#8a7a86", "#77687a", "#9d8c92"][Math.floor(q() * 3)], 26 + x * 8 - (y % 2) * 3 + (y % 2 && !x ? 3 : 0), 102 + y * 5.6, 7, 5); for (let i = 0; i < 18; i++) R(g, i % 3 ? "#5a3f4a" : "#3c2a38", 18 + i * 1.4, 101 - i, 70 - i * 2.8, 1); R(g, "#ffd77a", 36, 112, 14, 11); R(g, "#7a4a2c", 42, 112, 1, 11); R(g, "#7a4a2c", 36, 117, 14, 1); R(g, "#6a3f2a", 62, 114, 12, 27); R(g, "#77687a", 66, 72, 8, 18); },
    move(g, t, S) { glow(g, 43, 118, 20 + Math.sin(t * 5), "#ffb347", .14); for (let k = 0; k < 5; k++) { const q = (t * .18 + k / 5) % 1; g.globalAlpha = .8 - q * .8; R(g, "#f4dcd0", 68 + Math.sin(q * 7) * 4 + q * 14, 70 - q * 44, 3 + q * 5, 3); g.globalAlpha = 1; } party(g, order(S), 160, 150, t, { still: 1, gap: 20, rope: false }); cook(g, 88, 146, t); }
  },
  meadow: {
    still(g) { sky(g, DAY, 110); cloud(g, 0, 38, 90, "#ffffff", "#bfd8ee"); cloud(g, 246, 46, 80, "#ffffff", "#bfd8ee"); north(g, { y: -6, base: 126, shard: 1 }); hill(g, 116, 8, 4, "#8a8a92", "#b4b2b4", 30); hill(g, 132, 8, 6, "#3f8a44", "#a9c832", 60); for (let y = 0; y < 14; y++) { const w = Math.sqrt(1 - Math.pow((y - 7) / 7.5, 2)) * 44; R(g, y < 4 ? "#a9dbe8" : "#4fa6cc", 222 - w, 138 + y, w * 2, 1); } hill(g, 164, 7, 11, "#5f9c34", "#c2d848", 50); tent(g, 62, 142, 1.1); tent(g, 100, 138, .9); tent(g, 132, 142, 1); for (const [x, y, r] of [[14, 158, 12], [304, 152, 14], [272, 164, 8]]) bush(g, x, y, r, "#c9573e", "#7d2c44", "#f08a52"); speckle(g, 0, 160, W, 20, 40, ["#f4f0d0", "#f3c64a", "#e98a9a"], 9, 1); },
    move(g, t, S) { for (let i = 0; i < 7; i++) R(g, "#dff3f8", 190 + (i * 23 + Math.sin(t + i) * 5) % 62, 143 + i % 4 * 2, 5, 1); wild(g, 84, 152, 1); wild(g, 112, 154, 4); wild(g, 146, 156, 2); goat(g, 172, 160); party(g, order(S), 226, 174, t, { still: 1, left: 1, rope: false, gap: 18 }); }
  },
  blackridge: {
    still(g) { sky(g, ["#2f6fb8", "#4a8fcc", "#7db4dc", "#c9e2ee"], 130); north(g, { y: -10, base: 150, shard: 1 }); g.globalAlpha = .75; for (let i = 0; i < 5; i++) cloud(g, i * 74 - 20, 146, 90, "#ffffff", "#cfe0ee"); g.globalAlpha = 1; for (let x = 0; x < W; x++) { const y = 138 - x * .12 + (noise(12, 10)(x) - .5) * 16; R(g, "#1f1c2c", x, y, 1, H); R(g, "#35304a", x, y + 9 + noise(3, 6)(x) * 12, 1, 6); R(g, "#ffffff", x, y, 1, 4 + noise(5, 4)(x) * 5); R(g, "#b9cfea", x, y + 4 + noise(5, 4)(x) * 5, 1, 2); } },
    move(g, t, S) { party(g, order(S), 176, 119, t, { slope: .12, gap: 24 }); gust(g, t); snowfall(g, t, 40, 7); }
  },
  camp: {
    still(g) { sky(g, NIGHT, 150); stars(g, 220, 130, 31); const q = rng(8); for (let i = 0; i < 260; i++) { const x = q() * W, y = 70 - x * .16 + (q() - .5) * 26 * (1 + q()); R(g, ["#2c3a78", "#46589c", "#8fa0dc"][Math.floor(q() * 3)], x, y); } peak(g, { x: 246, y: 34, base: 170, l: 110, r: 110, lit: "#2c3866", shade: "#161e40", streak: "#3c4a80", snow: "#7f93cc", snowSh: "#4c5d98", snowTo: 96, seed: 21, rough: 12 }); shard(g, 268, 52, 1.1); hill(g, 154, 10, 5, "#8fa3d6", "#c3d1f2", 40); hill(g, 168, 6, 8, "#5c6ea6", "#8fa3d6", 50); },
    move(g, t, S) { twinkle(g, t, 40, 110); g.globalAlpha = .1; for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? "#7de0c0" : "#8fa0ff"; for (let x = 0; x < W; x += 4) g.fillRect(x, 20 + Math.sin(x / 40 + t * .5 + i) * 10 + i * 5 | 0, 4, 12); } g.globalAlpha = 1; glow(g, 104, 146, 40, "#ffb347", .1 + Math.sin(t * 6) * .01); tent(g, 104, 160, 1.7, true); party(g, order(S), 190, 166, t, { still: 1, left: 1, rope: false, gap: 17 }); snowfall(g, t, 16, .4); }
  },
  glacier: { still: photo("glacier"), move(g, t) { snowfall(g, t, 30, 3); for (let i = 0; i < 8; i++) if (Math.sin(t * 2.4 + i * 2) > .8) R(g, "#ffffff", 20 + i * 41 % 280, 104 + i * 23 % 66, 2, 2); } },
  bridge: {
    still(g) { sky(g, ["#5fa9dc", "#8cc6e8", "#c3e3f2", "#eaf6fa"], 120); north(g, { y: 0, base: 120, shard: 1 }); R(g, "#2c5f9c", 70, 100, 180, 80); for (let y = 100; y < H; y++) R(g, y > 150 ? "#16305e" : "#214a80", 70, y, 180, 1); for (let y = 88; y < H; y++) { const a = 76 + (noise(3, 7)(y) - .5) * 14, b = 246 + (noise(9, 7)(y) - .5) * 14; R(g, "#e3eef8", 0, y, a, 1); R(g, "#a9c6e6", a - 16, y, 16, 1); R(g, "#cfe0f2", b, y, W - b, 1); R(g, "#f4faff", b + 18, y, W, 1); } for (let i = 0; i < 180; i++) { const x = 70 + i, c = Math.abs(i - 90) / 90, th = 10 + c * c * 26; R(g, "#f6fbff", x, 94 + noise(4, 6)(i) * 3, 1, 4); R(g, "#b4dcf2", x, 98, 1, th); R(g, "#7db8e0", x, 98 + th * .55, 1, th * .45); const ic = noise(7, 2)(i); if (ic > .55) R(g, "#d6eefa", x, 98 + th, 1, ic * 26); } R(g, "#ffffff", 0, 86, 78, 6); R(g, "#ffffff", 244, 86, 76, 6); },
    move(g, t, S) { party(g, order(S), 92, 94, t, { still: 1, gap: 22 }); weasel(g, 232 + Math.sin(t * 1.6) * 4, 94, t); snowfall(g, t, 40, 2); }
  },
  night: { still: photo("night"), move(g, t) { glow(g, 183, 80, 34 + Math.sin(t * 8) * 3, "#ff9d3a", .1); snowfall(g, t, 70, 5, "#c9d6f0"); twinkle(g, t, 12, 50); } },
  edge: {
    still(g) { sky(g, ["#27407c", "#4a66a8", "#8a90c8", "#d9a9b8", "#f9dcb4"], 140); for (let i = 0; i < 6; i++) cloud(g, i * 66 - 30, 132 + i % 2 * 8, 96, "#ffeede", "#d9b4c4"); peak(g, { x: 268, y: 14, base: 180, l: 96, r: 90, lit: "#b98a94", shade: "#3f3a6c", streak: "#7d6a9c", snow: "#fff4e0", snowSh: "#a9a0d0", snowTo: 110, seed: 27, rough: 10 }); shard(g, 238, 50, 2.6); const n9 = noise(9, 7), n4 = noise(4, 5); for (let x = 0; x < W; x++) { const top = 128 - x * .1 + (n9(x) - .5) * 9 - Math.max(0, x - 226) * .7; R(g, "#1c1a32", x, top, 1, H); R(g, "#ffffff", x, top, 1, 3); R(g, "#a9c3ea", x, top + 3, 1, 4 + n4(x) * 8); } speckle(g, 0, 146, W, 34, 90, ["#2c2a48", "#3a3760", "#14122a"], 6, 14); },
    move(g, t, S) { party(g, order(S), 150, 116, t, { slope: .1, gap: 26 }); gust(g, t, 18, "#fff4ea"); }
  },
  cave: {
    still(g) { R(g, "#1a0f12", 0, 0, W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x += 2) { const d = Math.hypot((x - 190) / 1.5, y - 110) + noise(5, 9)(x) * 14 + BAYER[(y % 4) * 4 + (x >> 1) % 4]; R(g, d < 46 ? "#a9683c" : d < 72 ? "#7f4a30" : d < 98 ? "#573226" : d < 122 ? "#38201e" : "#1f1216", x, y, 2, 1); } const q = rng(6), k = "#2a1614"; for (let m = 0; m < 5; m++) { const x = 96 + m * 34, y = 30 + m % 2 * 10; for (let i = 0; i < 16; i++) { R(g, k, x - i * .7, y + i); R(g, k, x + i * .7, y + i); } } for (let i = 0; i < 74; i++) R(g, k, 112 + i, 96 - i * .5, 2, 1); for (const i of [0, 1, 2]) { const x = 126 + i * 22, y = 86 - i * 11; R(g, k, x, y - 7, 3, 7); R(g, k, x - 1, y - 10, 5, 4); R(g, "#7f4a30", x, y - 9, 3, 2); } text(g, "G", 266, 60, k); R(g, k, 266, 56, 5, 1); R(g, k, 266, 54); R(g, k, 268, 54); R(g, k, 270, 54); R(g, "#2c1a18", 0, 152, W, 28); speckle(g, 0, 152, W, 28, 60, ["#3c2420", "#4c2e26"], 4, 14); for (const x of [54, 240, 286]) { R(g, "#efe6d0", x, 140, 4, 12); R(g, "#cfc3a4", x - 2, 150, 8, 3); } },
    move(g, t, S) { for (const x of [56, 242, 288]) { flame(g, x, 140, t + x, .8); glow(g, x, 134, 18 + Math.sin(t * 6 + x), "#ffb347", .1); } tallow(g, 214, 166, t); party(g, order(S), 140, 170, t, { still: 1, rope: false, gap: 20 }); }
  },
  crack: {
    still(g) { sky(g, ["#0b1130", "#1c2758", "#3f4a8a", "#8a7fb4"], H); stars(g, 60, 70, 3); for (let x = 60; x < 268; x += 13) { const c = ["#5a3a28", "#4c3022", "#68452e", "#553625"][(x / 13 | 0) % 4]; R(g, c, x, 0, 13, 168); R(g, "#2e1c16", x + 12, 0, 1, 168); speckle(g, x + 1, 0, 9, 168, 26, ["#3f281d", "#7a5236"], x, 2, 7); } for (let y = 0; y < 170; y++) { const w = 5 + Math.sin(y / 170 * Math.PI) * 24 + (noise(8, 4)(y) - .5) * 13, x = 164 + Math.sin(y / 32) * 5; R(g, "#a8764a", x - w / 2 - 2, y, w + 4, 1); R(g, "#050308", x - w / 2, y, w, 1); } for (let y = 0; y < H; y++) { const a = 66 + (noise(3, 8)(y) - .5) * 22 - y * .05, b = 262 + (noise(6, 8)(y) - .5) * 22; R(g, "#3a3a5e", 0, y, a, 1); R(g, "#565a86", a - 9, y, 9, 1); R(g, "#2c2c4c", b, y, W, 1); R(g, "#4a4e78", b, y, 7, 1); } hill(g, 160, 8, 5, "#c3d1f2", "#ffffff", 40); hill(g, 174, 4, 9, "#8fa3d6", "#c3d1f2", 40); },
    move(g, t, S) { for (let i = 0; i < 12; i++) { const q = (t * .22 + i / 12) % 1; g.globalAlpha = (1 - q) * .5; R(g, "#ffcf8a", 164 + Math.sin(i * 5 + t) * 8 + Math.sin(i) * q * 50, 120 - i * 7 % 60 - q * 20, 2, 1); } g.globalAlpha = 1; party(g, order(S), 146, 172, t, { still: 1, gap: 22 }); snowfall(g, t, 26, 1); }
  },
  drift: {
    still(g) { sky(g, ["#a9c3dc", "#c3d7e8", "#dfeaf2"], 120); peak(g, { x: 200, y: 10, base: 130, l: 150, r: 130, lit: "#8a9ab8", shade: "#5f78a4", streak: "#a9bcd8", snow: "#ffffff", snowSh: "#cfdcee", snowTo: 70, seed: 21 }); hill(g, 120, 14, 4, "#e6eff8", "#ffffff", 50); hill(g, 150, 8, 7, "#cfdcee", "#f4f9ff", 40); },
    move(g, t, S) { order(S).forEach((w, i) => { const x = 108 + i * 52, y = 148 + i % 2 * 5; g.save(); g.translate(x, y); g.scale(1, -1); mouse(g, w, 0, 14, step(t, i, 4), i === 1); g.restore(); R(g, "#f4f9ff", x - 13, y - 1, 26, 4); R(g, "#cfdcee", x - 15, y + 3, 30, 8); }); snowfall(g, t, 50, 1); }
  }
};
function mini(g, x, y, c) { R(g, "#1d1720", x, y - 6, 3, 6); R(g, c, x, y - 4, 3, 3); R(g, "#c9a27c", x, y - 6, 3, 2); R(g, "#d9d9e0", x + 3, y - 11, 1, 9); }
function flag(g, x, y, t, a, b) { R(g, "#3a2a26", x, y, 1, 30); for (let i = 0; i < 20; i++) { const dy = Math.sin(t * 5 - i * .5) * 1.6; R(g, a, x + 1 + i, y + dy, 1, 11); if (i > 7 && i < 13) R(g, b, x + 1 + i, y + 3 + dy, 1, 5); } }
function hornBig(g, x, y, k) { for (let i = 0; i < 60 * k; i++) { const w = 3 * k + Math.pow(i / (60 * k), 3) * 30 * k, xx = x + i * .55, yy = y - i; R(g, "#8a5f24", xx - w / 2, yy, w, 1); R(g, "#d9a441", xx - w / 2, yy, w * .55, 1); R(g, "#f7dc86", xx - w / 2 + w * .16, yy, Math.max(1, w * .12), 1); } const tx = x + 33 * k, ty = y - 60 * k; for (let i = -16 * k; i < 16 * k; i++) { const h = Math.sqrt(1 - Math.pow(i / (16.5 * k), 2)) * 4 * k; R(g, "#f7dc86", tx + i, ty - h, 1, h * 2); R(g, "#3a230f", tx + i * .86, ty - h * .7, 1, h * 1.4); } R(g, "#4a3322", x - 8 * k, y, 18 * k, 5); }
function mouseMonk(g, x, y, f) { R(g, "#14101c", x - 5, y - 17, 11, 17); R(g, "#5c4632", x - 4, y - 10, 9, 10); R(g, "#6f563e", x - 3, y - 16, 7, 6); R(g, "#6f563e", x - 4, y - 14, 9, 4); R(g, "#b99a7a", f ? x - 4 : x + 1, y - 13, 4, 3); R(g, "#17101a", f ? x - 3 : x + 3, y - 13); R(g, "#d9c9a0", x - 4, y - 6, 9, 1); R(g, "#d9c9a0", x, y - 5, 1, 4); }
function wild(g, x, y, i) { const f = ["#b98a5c", "#8c8890", "#c9a27c", "#7d5a3c", "#e6dcc8"][i], c = ["#5f7f3c", "#a35a34", "#4a6a7a", "#7a4a6a", "#8a5a3c"][i], o = "#1b1420"; R(g, o, x - 5, y - 9, 11, 9); R(g, o, x - 6, y - 14, 13, 7); R(g, o, x - 6, y - 17, 5, 5); R(g, o, x + 2, y - 17, 5, 5); R(g, "#e09a92", x - 5, y - 16, 3, 3); R(g, "#e09a92", x + 3, y - 16, 3, 3); R(g, f, x - 5, y - 13, 11, 5); R(g, f, x - 3, y - 14, 7, 1); R(g, o, x - 3, y - 11); R(g, o, x + 3, y - 11); R(g, "#ee9d95", x, y - 9); R(g, c, x - 4, y - 8, 9, 7); R(g, "#efe0b8", x - 4, y - 4, 9, 1); R(g, "#3a2a20", x - 3, y - 1, 3, 1); R(g, "#3a2a20", x + 1, y - 1, 3, 1); }
function goat(g, x, y, f, c = "#f0ece0") { const d = f ? -1 : 1; R(g, "#1b1822", x - 7, y - 10, 14, 7); R(g, c, x - 6, y - 9, 12, 5); R(g, c, x + 5 * d - 1, y - 13, 4, 5); R(g, "#1b1822", x + 6 * d, y - 12, 1, 1); R(g, "#8a7a5c", x + 4 * d, y - 16, 1, 4); R(g, "#8a7a5c", x + 6 * d, y - 16, 1, 4); for (const q of [-5, -3, 3, 5]) R(g, "#6a6470", x + q, y - 4, 1, 4); }
function cook(g, x, y, t) { R(g, "#1b1420", x - 6, y - 18, 13, 18); R(g, "#c98a52", x - 5, y - 16, 11, 7); R(g, "#7a4426", x - 5, y - 17, 11, 3); R(g, "#17101a", x - 2, y - 13); R(g, "#17101a", x + 2, y - 13); R(g, "#f4c49a", x - 1, y - 11, 3, 1); R(g, "#4a7a4a", x - 5, y - 9, 11, 3); R(g, "#f4efe2", x - 5, y - 6, 11, 5); const w = Math.sin(t * 5) > 0 ? 3 : 0; R(g, "#c98a52", x + 6, y - 10 - w, 3, 3); }
function tallow(g, x, y, t) { const b = Math.sin(t * 1.4) > 0 ? 1 : 0; for (let i = 0; i < 24; i++) R(g, "#17100f", x - 9 - i * .45, y - 26 + i + b, 20 + i * .9, 1); for (let i = 0; i < 22; i++) R(g, i % 4 === 0 ? "#6a4a38" : "#83604a", x - 8 - i * .42, y - 24 + i + b, 18 + i * .84, 1); R(g, "#17100f", x - 13, y - 36 + b, 21, 14); R(g, "#a39a94", x - 11, y - 35 + b, 18, 12); R(g, "#a39a94", x - 17, y - 30 + b, 8, 6); R(g, "#e09a92", x - 18, y - 29 + b, 2, 2); R(g, "#17100f", x - 10, y - 31 + b, 2, 2); R(g, "#e09a92", x, y - 38 + b, 6, 6); R(g, "#dfd8d0", x - 14, y - 25 + b, 8, 2); }
function weasel(g, x, y, t) { const b = step(t, 0, 3); R(g, "#22304a", x - 15, y - 13 - b, 32, 10); R(g, "#f4faff", x - 14, y - 12 - b, 30, 8); for (let i = 0; i < 6; i++) R(g, "#a9c6e6", x - 6 + i * 3, y - 11 - b, 1, 6); R(g, "#22304a", x - 23, y - 19 - b, 12, 10); R(g, "#f4faff", x - 22, y - 18 - b, 10, 8); R(g, "#f4faff", x - 25, y - 14 - b, 4, 3); R(g, "#7de0ff", x - 20, y - 16 - b, 2, 2); R(g, "#22304a", x - 26, y - 14 - b); R(g, "#ffffff", x - 23, y - 11 - b, 1, 2); R(g, "#f4faff", x - 14, y - 21 - b, 3, 4); for (const q of [-12, -8, 8, 12]) { R(g, "#22304a", x + q - 1, y - 5, 4, 5); R(g, "#dcebf8", x + q, y - 5, 2, 5); } for (let i = 0; i < 12; i++) R(g, "#f4faff", x + 15 + i, y - 11 - b - i * .4 + Math.sin(t * 4 + i * .4), 1, 3); }

/* Paint a scene. The still layer is kept, so only the moving part costs time. */
const STILL = {};
function paint(g, name, t, S, o) {
  const s = SCENES[name] || SCENES.title;
  if (!STILL[name]) { const c = canvas(W, H); s.still(c.getContext("2d")); STILL[name] = c; }
  g.drawImage(STILL[name], 0, 0);
  if (s.move) s.move(g, t, S, o);
}
