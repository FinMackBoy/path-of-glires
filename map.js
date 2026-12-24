/* The map: the DM's own relief map in pixels, 320 x 366, with the plain and the sea added below it. */

const MAP_H = 430, VIEW_H = 200;
const SPOT = {
  gate: [188, 396], basil: [200, 336], wood: [243, 344], abbey: [171, 275], gorge: [136, 250], valley: [213, 247], village: [124, 209],
  high: [112, 180], stream: [172, 197], lake: [187, 165], crossing: [196, 156], chimney: [214, 124], goats: [171, 122], rook: [192, 93],
  meadow: [218, 76], blackridge: [197, 60], base: [240, 54], glacier: [249, 43], bridge: [250, 34], foot: [246, 26], shards: [240, 20],
  edge: [233, 15], cave: [226, 21], crack: [230, 10]
};
const TRAIL = {
  "gate>basil": [[190, 372], [193, 350]], "gate>wood": [[204, 380], [226, 366]],
  "basil>abbey": [[199, 318], [192, 303], [186, 290]], "wood>abbey": [[222, 326], [200, 306], [184, 290]],
  "abbey>gorge": [[166, 262], [152, 254]], "gorge>village": [[122, 241], [116, 226]],
  "abbey>valley": [[186, 268], [205, 262]], "valley>village": [[208, 233], [184, 221], [160, 213], [142, 208]],
  "village>high": [[118, 197], [105, 188]], "high>lake": [[124, 175], [140, 174], [156, 166], [172, 162]],
  "village>stream": [[143, 208], [160, 210]], "stream>lake": [[178, 186], [185, 175]],
  "lake>crossing": [[191, 161]], "crossing>chimney": [[207, 150], [214, 138]], "chimney>rook": [[213, 108], [206, 100]],
  "lake>goats": [[178, 156], [169, 146], [170, 134]], "goats>rook": [[175, 106], [183, 98]],
  "rook>meadow": [[206, 88]], "meadow>base": [[228, 66]], "rook>blackridge": [[194, 78], [203, 68]], "blackridge>base": [[196, 48], [212, 46], [228, 50]],
  "base>glacier": [], "glacier>bridge": [], "bridge>foot": [], "foot>shards": [], "shards>edge": [], "shards>cave": [], "edge>crack": [], "cave>crack": []
};
const LABEL = { gate: "Augustine", basil: "Basil", abbey: "Abbey", village: "Village", lake: "Lake", rook: "Rook Peak", meadow: "Meadow", crack: "Stormy’s Peak" };
const trail = (a, b) => [SPOT[a], ...(TRAIL[a + ">" + b] || []), SPOT[b]];

let MAPC = null;
function mapStill() {
  if (MAPC) return MAPC;
  const c = canvas(W, MAP_H), g = c.getContext("2d");
  R(g, "#5f8f5c", 0, 0, W, MAP_H);
  if (IMG.map && IMG.map.width) {
    g.drawImage(IMG.map, 0, 0);
    g.save(); g.translate(0, 366 * 2); g.scale(1, -1); g.drawImage(IMG.map, 0, 322, W, 44, 0, 322, W, 44); g.restore();
  }
  const q = rng(4);
  for (let y = 358; y < 412; y++) for (let x = 0; x < W; x++) if (q() * 34 < y - 358) R(g, ["#7a9f6e", "#7a9f6e", "#83a874", "#719666"][Math.floor(q() * 4)], x, y);
  for (let i = 0; i < 26; i++) { const x = q() * W, y = 370 + q() * 34; R(g, ["#8aa64a", "#c2b45a", "#7f9a4c"][i % 3], x, y, 8 + q() * 12, 4 + q() * 4); }
  for (let x = 0; x < W; x++) { const y = 408 + Math.sin(x / 17) * 4 + Math.sin(x / 6) * 2; R(g, "#e2d29a", x, y - 3, 1, 4); R(g, "#7fd0dc", x, y, 1, 4); R(g, "#3f97c4", x, y + 4, 1, 40); }
  // the river goes on to the sea
  let rx = 246; for (let y = 350; y < 412; y++) { rx += Math.sin(y / 7) * .8; R(g, "#2f86d8", rx, y, 3, 1); }
  // the lake
  for (const [x, y, w] of [[185, 154, 3], [185, 156, 4], [184, 158, 6], [184, 160, 8], [184, 162, 11], [186, 164, 11], [186, 166, 8], [187, 168, 5], [188, 170, 3]]) { R(g, "#0f5f74", x - 1, y, w + 2, 3); R(g, "#36d0d8", x, y, w, 2); }
  // places
  const roof = (x, y, a, b) => { R(g, "#1b1420", x - 1, y - 1, 7, 7); R(g, a, x, y + 2, 5, 3); R(g, b, x, y, 5, 2); };
  R(g, "#1b1420", 170, 388, 38, 14); R(g, "#c9cde0", 171, 392, 36, 9); for (let i = 0; i < 9; i++) R(g, "#c9cde0", 171 + i * 4, 389, 3, 3); for (const x of [180, 190, 198]) { R(g, "#1b1420", x - 1, 376, 7, 16); R(g, "#e6e8f4", x, 380, 5, 12); R(g, "#2c5cb0", x + 1, 377, 3, 4); R(g, "#2c5cb0", x + 2, 374, 1, 3); }
  roof(196, 331, "#e6d2a4", "#b0483a"); roof(203, 334, "#e6d2a4", "#7d4a5a"); R(g, "#0d0c14", 199, 296, 6, 16); R(g, "#2a2c3a", 200, 297, 3, 14); R(g, "#0d0c14", 201, 290, 2, 6);
  for (let i = 0; i < 9; i++) pine(g, 232 + i % 5 * 6, 338 + (i / 5 | 0) * 9, 7, "#1f5a3c", "#2f7a4c");
  R(g, "#1b1420", 164, 263, 15, 11); R(g, "#d9d3c4", 165, 267, 13, 6); R(g, "#d9d3c4", 169, 260, 4, 8); R(g, "#ff9d3a", 170, 257, 2, 3);
  roof(114, 204, "#c9a27c", "#6a3f36"); roof(121, 200, "#c9a27c", "#7d4a34"); roof(128, 204, "#c9a27c", "#6a3f36");
  roof(189, 84, "#a9a2ae", "#5a3f4a"); disc(g, 219, 74, 5, "#6fb43c"); R(g, "#36d0d8", 217, 74, 4, 2);
  shard(g, 230, 2, .7);
  return MAPC = c;
}

/* v = { at, from, to, f (0..1 along the way), routes, pick, fog, cam } */
function paintMap(g, t, S, v) {
  const still = mapStill(), cam = Math.round(v.cam);
  g.drawImage(still, 0, cam, W, VIEW_H, 0, 0, W, VIEW_H);
  g.save(); g.translate(0, -cam);
  const dots = (pts, col, gap, move = 0, size = 2) => { let d = move % gap; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, e] = pts[i + 1], len = Math.hypot(c - a, e - b); while (d < len) { const f = d / len; R(g, "#140f1e", a + (c - a) * f - size / 2 - 1, b + (e - b) * f - size / 2 - 1, size + 2, size + 2); R(g, col, a + (c - a) * f - size / 2, b + (e - b) * f - size / 2, size, size); d += gap; } d -= len; } };
  for (let i = 0; i < S.path.length - 1; i++) dots(trail(S.path[i], S.path[i + 1]), "#fff6dc", 5);
  (v.routes || []).forEach((r, i) => { const on = v.pick == null || v.pick === i; dots(trail(v.at, r.to), on ? ["#ffd25a", "#ff7a5c"][i] : "#8a7a8c", 6, on ? t * 9 : 0); });
  for (const k in LABEL) { const [x, y] = SPOT[k]; const lx = Math.min(W - textW(LABEL[k]) - 3, x + 11), ly = k === "crack" ? 12 : k === "meadow" ? y + 3 : y - 3; if (k !== "crack" && !(v.routes && k === v.at) && y > v.fog + 6) { R(g, "#140f1e", lx - 2, ly - 2, textW(LABEL[k]) + 4, 11); text(g, LABEL[k], lx, ly, k === "crack" ? "#ff9d7a" : "#fff6dc"); } }
  // fog over the country nobody has seen yet; the peak itself shows through
  for (let y = Math.floor(Math.max(0, cam - 6) / 5) * 5; y < Math.min(v.fog + 14, cam + VIEW_H); y += 5) for (let x = 0; x < W; x += 6) {
    const n = Math.sin(x * .061 + t * .22) + Math.sin(y * .17 + x * .023 - t * .13) + Math.sin(x * .13 - y * .09 + t * .1) * .7;
    if (Math.hypot((x - 245) / 1.7, y - 12) < 24 + n * 3 || y > v.fog + n * 6) continue;
    R(g, n > .9 ? "#fbfcff" : n > 0 ? "#e9edf8" : n > -1 ? "#d5dcee" : "#c0c9e2", x, y, 6, 5);
  }
  (v.routes || []).forEach((r, i) => { const pts = trail(v.at, r.to), [x, y] = pts[Math.min(pts.length - 1, Math.max(1, pts.length - 2))]; const bx = Math.max(6, Math.min(W - 12, x + (pts[1][0] < SPOT[v.at][0] ? -12 : 7))); R(g, "#140f1e", bx - 3, y - 6, 11, 13); R(g, ["#ffd25a", "#ff7a5c"][i], bx - 2, y - 5, 9, 11); text(g, "AB"[i], bx, y - 3, "#140f1e"); });
  R(g, "#140f1e", 252, 10, 64, 11); text(g, "Stormy’s", 262, 12, "#ff9d7a"); R(g, "#140f1e", 252, 21, 64, 10); text(g, "peak", 274, 21, "#ff9d7a");
  let [x, y] = SPOT[v.at], left = false;
  if (v.to) { const p = along(trail(v.at, v.to), v.f); left = p[2]; [x, y] = p; }
  const hop = v.to ? Math.abs(Math.sin(t * 9)) * 2 : Math.abs(Math.sin(t * 3)) * 2;
  S.order.slice().reverse().forEach((w, i) => { const s = sprite(w, v.to ? step(t, i, 7) : 0, left); g.drawImage(s, Math.round(x - 9 + (left ? 1 : -1) * (2 - i) * 7), Math.round(y - 17 - (i === 2 ? hop : 0))); });
  g.restore();
}
function along(pts, f) {
  const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = L.reduce((a, b) => a + b, 0) || 1; let d = f * tot;
  for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const k = L[i] ? Math.min(1, d / L[i]) : 1; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k, pts[i + 1][0] < pts[i][0]]; } d -= L[i]; }
}
