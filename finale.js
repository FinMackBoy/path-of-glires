/* The finale: a short full-screen film made from the climb the player has just done.
   Every shot is drawn in code. A shot gets v = { g, w, h } (the screen), q (0 to 1 through the shot) and t (seconds). */

let cine = null;
const CUTS = {
  first:    [["flight", 8], ["rise", 7], ["crack", 7.5], ["chart", 8]],
  together: [["flight", 8], ["rise", 7], ["crack", 8.5], ["chart", 8]],
  home:     [["flight", 8], ["rise", 7], ["turn", 5], ["dawn", 7.5], ["chart", 8]],
  stay:     [["flight", 6.5], ["seasons", 14], ["chart", 8]],
  beacon:   [["war", 9.5], ["burn", 6], ["chart", 8]]
};
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (q, a = 0, b = 1) => { const x = clamp((q - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix = (a, b, q) => a + (b - a) * q;

/* Look at a point of a world ww x hh pixels big; everything drawn afterwards is in world pixels. */
function look(v, ww, hh, fx, fy, zoom = 1) {
  const k = zoom * Math.max(1, v.w / ww, v.h / hh), x = clamp(fx - v.w / 2 / k, 0, Math.max(0, ww - v.w / k)), y = clamp(fy - v.h / 2 / k, 0, Math.max(0, hh - v.h / k));
  v.g.setTransform(k, 0, 0, k, -Math.round(x * k), -Math.round(y * k)); v.g.imageSmoothingEnabled = false;
  return { x, y, w: v.w / k, h: v.h / k };
}
const flat = v => v.g.setTransform(1, 0, 0, 1, 0, 0);
function wash(v, col, a, how) { const g = v.g; g.save(); flat(v); g.globalAlpha = clamp(a); if (how) g.globalCompositeOperation = how; g.fillStyle = col; g.fillRect(0, 0, v.w, v.h); g.restore(); }
const stillOf = n => { if (!STILL[n]) { const c = canvas(W, H); SCENES[n].still(c.getContext("2d")); STILL[n] = c; } return STILL[n]; };

/* ---------- the way they went ---------- */
function walked(S) {
  const pts = [SPOT[S.path[0]]], at = [0]; let len = 0;
  for (let i = 1; i < S.path.length; i++) { const tr = trail(S.path[i - 1], S.path[i]); for (let j = 1; j < tr.length; j++) { len += Math.hypot(tr[j][0] - tr[j - 1][0], tr[j][1] - tr[j - 1][1]); pts.push(tr[j]); } at.push(len); }
  if (pts.length < 2) { pts.push([pts[0][0], pts[0][1] - 1]); len = 1; }
  return { pts, len, stops: S.path.map((id, i) => ({ id, f: at[i] / len })) };
}
function goldLine(g, way, f, t, cols = ["#4a2408", "#ffb82e", "#fff3b0"]) {
  const n = Math.floor(way.len * f / 2);
  for (const pass of [0, 1]) for (let i = 0; i <= n; i++) { const [x, y] = along(way.pts, i * 2 / way.len); if (!pass) R(g, cols[0], x - 2, y - 2, 5, 5); else R(g, Math.sin(i * .35 - t * 9) > .6 ? cols[2] : cols[1], x - 1, y - 1, 3, 3); }
}
function fogAbove(g, line, cam, t) {
  for (let y = Math.floor(cam.y / 5) * 5; y < Math.min(line + 12, cam.y + cam.h); y += 5) for (let x = 0; x < W; x += 6) {
    const n = Math.sin(x * .061 + t * .5) + Math.sin(y * .17 + x * .023 - t * .3) + Math.sin(x * .13 - y * .09 + t * .2) * .7;
    if (y < line + n * 7) R(g, n > .9 ? "#fbfcff" : n > 0 ? "#e9edf8" : n > -1 ? "#d5dcee" : "#c0c9e2", x, y, 6, 5);
  }
}

const SHOTS = {
  /* over the whole map, along the route they really took */
  flight(v, q, t, S, e) {
    const g = v.g, way = cine.way, f = smooth(q, .05, .92), [x, y, left] = along(way.pts, f), cam = look(v, W, MAP_H, x, y - 22);
    g.drawImage(mapStill(), 0, 0); goldLine(g, way, f, t);
    way.stops.forEach((s, i) => { if (s.f > f + .001) return; const [a, b] = SPOT[s.id], n = LABEL[s.id]; if (NODES[s.id].camp) { glow(g, a, b, 13, "#ffb347", .13); flame(g, a, b + 2, t + i, 1.1); } if (n && s.id !== "crack") { const lx = Math.min(W - textW(n) - 4, a + 9); R(g, "#140f1e", lx - 2, b - 5, textW(n) + 4, 11); text(g, n, lx, b - 3, "#fff6dc"); } });
    fogAbove(g, y - 58 - smooth(q, .8, 1) * 60, cam, t);
    S.order.slice().reverse().forEach((w, i) => g.drawImage(sprite(w, step(t, i, 9), left), Math.round(x - 9 + (left ? 1 : -1) * (2 - i) * 8), Math.round(y - 18 - (i === 2 ? Math.abs(Math.sin(t * 9)) * 2 : 0))));
    flat(v); const d = "Day " + Math.max(1, Math.round(mix(1, DAYS - Math.max(0, S.days), f))); R(g, "#140f1e", 6, v.h - 24, textW(d, 2) + 10, 19); text(g, d, 11, v.h - 21, "#ffd25a", 2);
  },
  /* up the side of the mountain, out of the sunset and into the stars */
  rise(v, q, t, S) {
    const g = v.g, T = tallStill(), f = smooth(q, 0, .95), edge = y => 170 - 165 * Math.pow(clamp((y - 60) / 500), .92), top = mix(505, 88, f), cam = look(v, W, 560, edge(top) + 24, mix(560 - v.h / 2, 96, f)); g.drawImage(T, 0, 0);
    for (let i = 0; i < 26; i++) if (Math.sin(t * 2.4 + i * 1.7) > .3) R(g, "#ffffff", i * 83.7 % W, i * 31.3 % 190);
    for (let i = 0; i < 9; i++) cloud(g, (i * 97 + t * (7 + i % 3 * 5)) % (W + 140) - 120, 250 + i * 37, 60 + i % 4 * 22, "#ffe3c8", "#d59aae");
    const pos = S.order.map((w, i) => [edge(top + i * 24) + 5, top + i * 24]);
    g.fillStyle = "#e2bd74"; for (let i = 0; i < 2; i++) for (let k = 0; k <= 24; k++) g.fillRect(mix(pos[i][0], pos[i + 1][0], k / 24) | 0, mix(pos[i][1], pos[i + 1][1], k / 24) - 8 | 0, 1, 1);
    S.order.forEach((w, i) => mouse(g, w, pos[i][0], pos[i][1], step(t, i, 6)));
    g.save(); g.translate(0, cam.y); snowfall(g, t, 50, 2); g.translate(0, H); snowfall(g, t, 50, 2); g.restore();
    if (q < .08) wash(v, "#ffffff", 1 - q / .08);
  },
  /* in they go */
  crack(v, q, t, S, e) {
    const g = v.g, zoom = 1 + Math.pow(smooth(q, .3, 1), 2) * 7, open = smooth(q, .25, .9); look(v, W, H, mix(140, 165, smooth(q, 0, .4)), mix(110, 128, smooth(q, 0, .5)), zoom); g.drawImage(stillOf("crack"), 0, 0);
    for (let y = 0; y < 168; y++) { const w = (5 + Math.sin(y / 170 * Math.PI) * 24) * open * 1.7; R(g, "#050308", 164 + Math.sin(y / 32) * 5 - w / 2, y, w, 2); }
    motes(g, t); const go = e === "first" ? [S.hero] : S.order, wait = S.order.filter(w => !go.includes(w));
    wait.forEach((w, i) => mouse(g, w, 104 - i * 20, 172 - (Math.sin(t * 9 + i * 2) > .5 ? 3 : 0)));
    go.forEach((w, i) => { const a = clamp((q - .06 - i * .13) / .34), x = mix(136 - i * 20, 165, a), k = 1 - smooth(a, .72, 1) * .75; if (a >= 1) return; g.save(); g.globalAlpha = 1 - smooth(a, .82, 1); mouse(g, w, x, 172 - a * 8, step(t, i, 6), false, k); g.restore(); });
    snowfall(g, t, 26, 1); wash(v, "#050308", smooth(q, .78, .97));
  },
  /* they look at it, and turn round */
  turn(v, q, t, S) {
    const g = v.g, back = q > .5; look(v, W, H, mix(150, 110, smooth(q, .5, 1)), 120, mix(1.5, 1.15, smooth(q))); g.drawImage(stillOf("crack"), 0, 0); motes(g, t);
    const x = back ? 146 - (q - .5) * 150 : 146; S.order.forEach((w, i) => { const stay = i === 0 && q < .62; mouse(g, w, (stay ? 146 : x) - i * 22, 172, back && !stay ? step(t, i, 6) : 0, back && !stay); }); snowfall(g, t, 26, 1); wash(v, "#ffe9c4", smooth(q, .86, 1));
  },
  /* down the ridge with the sun coming up */
  dawn(v, q, t, S) {
    const g = v.g, f = smooth(q), late = S.days < 6; look(v, W, H, 160, 90); g.drawImage(dawnSky(0), 0, 0); g.save(); g.globalAlpha = smooth(q, 0, .7); g.drawImage(dawnSky(1), 0, 0); g.restore();
    const sx = 206, sy = mix(150, 66, f); g.save(); g.globalAlpha = .2 * smooth(q, .15, .6); g.fillStyle = "#fff0b0"; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + t * .12; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a - .1) * 400, sy + Math.sin(a - .1) * 400); g.lineTo(sx + Math.cos(a + .1) * 400, sy + Math.sin(a + .1) * 400); g.fill(); } g.restore();
    glow(g, sx, sy, 46, "#ffd98a", .16); disc(g, sx, sy, 16, "#fff3c0"); disc(g, sx, sy, 13, "#ffffff");
    for (let i = 0; i < 8; i++) cloud(g, (i * 58 + t * 5) % (W + 120) - 100, 126 + i % 3 * 12, 100, "#fff0dc", "#e8aeb0");
    if (late) { glow(g, 46, 138, 22 + Math.sin(t * 7) * 3, "#ff5a2c", .22); flame(g, 46, 140, t, 1.3); }
    const n = noise(9, 9), top = x => 146 + (160 - x) * .06 - n(x) * 12; for (let x = 0; x < W; x++) { const y = Math.round(top(x) / 2) * 2; R(g, "#1c1636", x, y, 2, H - y); R(g, "#ffe6b8", x, y, 2, 2); }
    S.order.forEach((w, i) => { const x = mix(250, 96, q) + i * 22; mouse(g, w, x, top(clamp(x, 0, 319)) + 1, step(t, i, 5), true); }); if (q < .1) wash(v, "#ffe9c4", 1 - q / .1);
  },
  /* a year in the meadow */
  seasons(v, q, t, S) {
    const g = v.g, au = smooth(q, .24, .32) * (1 - smooth(q, .46, .54)), wi = smooth(q, .46, .54) * (1 - smooth(q, .7, .76)), ni = smooth(q, .78, .86); look(v, W, H, 150, 124, mix(1.35, 1, smooth(q))); g.drawImage(stillOf("meadow"), 0, 0);
    if (q > .22) hut(g, 262, 156, 34, 21, "#a98a68", "#7d4a34", ni > .3 ? "#ffd06a" : "#4a3a3a"); wild(g, 84, 152, 1); wild(g, 112, 154, 4); wild(g, 146, 156, 2); goat(g, 172 + Math.sin(t * .6) * 14, 160, Math.cos(t * .6) < 0);
    S.order.forEach((w, i) => mouse(g, w, 206 + i * 18, 174 - (q < .22 && Math.sin(t * 6 + i) > .6 ? 2 : 0), 0, true));
    if (au) { wash(v, "#ffb765", au * .85, "multiply"); look(v, W, H, 150, 124, mix(1.35, 1, smooth(q))); for (let i = 0; i < 30; i++) R(g, ["#ff9d3a", "#d8433b", "#ffd25a"][i % 3], (i * 53 + t * 22 + Math.sin(t * 2 + i) * 8) % W, (i * 37 + t * 24) % H, 3, 2); }
    if (wi) { wash(v, "#dfe9ff", wi * .5); look(v, W, H, 150, 124, mix(1.35, 1, smooth(q))); g.save(); g.globalAlpha = wi; for (let x = 0; x < W; x += 3) R(g, "#ffffff", x, 172 - noise(5, 14)(x) * 8, 3, 20); snowfall(g, t, 130, 1); g.restore(); }
    if (ni) { wash(v, "#27306e", ni, "multiply"); look(v, W, H, 150, 124, mix(1.35, 1, smooth(q))); g.save(); g.globalAlpha = ni; stars(g, 90, 60, 8); glow(g, 270, 146, 26, "#ffb347", .14); R(g, "#ffd06a", 268, 143, 8, 6); if (q > .91) { const r = 9 + Math.sin(t * 8) * 2; glow(g, 34, 122, r * 1.8, "#ff3a2c", .3); R(g, "#ff6a4a", 33, 121, 3, 3); } g.restore(); }
  },
  /* the beacon is lit, and then all the others */
  war(v, q, t, S) {
    const g = v.g, me = SPOT[S.at] || SPOT.gate, a = SPOT.abbey, go = smooth(q, .06, .3), out = smooth(q, .42, .8), hit = Math.max(0, 1 - Math.abs(q - .345) * 40), sh = hit * 5; look(v, W, MAP_H, mix(mix(me[0], a[0], go), 170, out) + Math.sin(t * 60) * sh, mix(mix(me[1], a[1], go), 340, out) + Math.cos(t * 50) * sh);
    const again = () => look(v, W, MAP_H, mix(mix(me[0], a[0], go), 170, out) + Math.sin(t * 60) * sh, mix(mix(me[1], a[1], go), 340, out) + Math.cos(t * 50) * sh);
    g.drawImage(mapStill(), 0, 0); wash(v, "#34397e", 1, "multiply"); if (q > .34) wash(v, "#ff3a1c", .16 + Math.sin(t * 5) * .04); again();
    S.order.forEach((w, i) => mouse(g, w, me[0] - i * 8, me[1]));
    FIRES.forEach(([x, y], i) => { const on = .34 + i * .055; if (q < on) return; const k = i ? 1.1 : 2.4, pop = 1 + Math.max(0, 1 - (q - on) * 30) * 2; glow(g, x, y - 4, 16 * k * pop, "#ff7a2c", .2); flame(g, x, y, t + i, k * pop); });
    if (q > .5) { const road = [...trail("gate", "basil"), ...trail("basil", "abbey").slice(1)]; for (let i = 0; i < 26; i++) { const f = (q - .5) * 1.5 - i * .022; if (f <= 0) continue; const [x, y] = along(road, Math.min(.97, f)); R(g, "#140f1e", x - 2, y - 4, 4, 6); R(g, i % 2 ? "#ff6a4a" : "#ffd9a0", x - 1, y - 3, 2, 4); } }
  },
  burn(v, q, t, S) {
    const g = v.g; look(v, W, H, mix(196, 150, smooth(q, .4, 1)), mix(30, 110, smooth(q, .55, 1)), mix(4, 1, smooth(q, .05, .85))); paint(g, "beacon", t, S); for (let i = 0; i < 40; i++) R(g, i % 3 ? "#ff9d3a" : "#ffe08a", (i * 47 + t * (20 + i % 5 * 9)) % W, H - (i * 31 + t * (26 + i % 4 * 12)) % H, 2, 2);
    wash(v, "#ff2a10", .1 + Math.sin(t * 5) * .05); if (q < .06) wash(v, "#fff3c0", 1 - q / .06);
  },
  chart(v, q, t, S, e) { chart(v, q, t, S, e); }
};
const FIRES = [[171, 266], [203, 330], [188, 384], [262, 300], [70, 300], [120, 352], [288, 352], [34, 372], [246, 392], [90, 396], [300, 398]];
const motes = (g, t) => { for (let i = 0; i < 22; i++) { const q = (t * .22 + i / 22) % 1; g.globalAlpha = (1 - q) * .7; R(g, "#ffcf8a", 164 + Math.sin(i * 5 + t) * 8 + Math.sin(i) * q * 60, 140 - i * 7 % 90 - q * 20, 2, 1); } g.globalAlpha = 1; };

let TALL = null; const SUNUP = [];
function tallStill() {
  if (TALL) return TALL; const c = canvas(W, 560), g = c.getContext("2d");
  sky(g, ["#070a1c", "#0b1130", "#1c2758", "#3f4a8a", "#8a7fb4", "#d9a9b8", "#f9c794", "#f4a470"], 560); stars(g, 240, 210, 17);
  for (const [x, y, l, r, s] of [[40, 380, 120, 110, 5], [292, 350, 120, 100, 9]]) peak(g, { x, y, base: 560, l, r, lit: "#8d6488", shade: "#4b3a70", streak: "#6d5088", snow: "#ffe6cc", snowSh: "#a98fc0", snowTo: y + 60, seed: s, rough: 12 });
  peak(g, { x: 170, y: 60, base: 560, l: 165, r: 190, lit: "#a8788c", shade: "#2f2b5c", streak: "#5d4c84", snow: "#fff2dc", snowSh: "#8f8cc8", snowTo: 250, seed: 33, rough: 16 }); shard(g, 184, 96, 3);
  for (let i = 0; i < 26; i++) pine(g, i * 13 + (i % 3) * 3, 560, 16 + i * 7 % 14, "#1d1a3a", "#2b2550"); return TALL = c;
}
function dawnSky(i) { if (!SUNUP[i]) { const c = canvas(W, H); sky(c.getContext("2d"), i ? ["#4a78c0", "#8fb0dc", "#f0c8c0", "#ffd9a0", "#ffc070"] : ["#0b1130", "#1c2758", "#4a4a86", "#a8708c", "#e08a70"], 150); SUNUP[i] = c; } return SUNUP[i]; }

/* Their own route as a constellation, with the name of the ending. Also the picture on the last page. */
function chart(v, q, t, S, e) {
  const g = v.g, war = e === "beacon", way = v.way || (v.way = walked(S)), xs = way.pts.map(p => p[0]), ys = way.pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  flat(v); R(g, war ? "#16060c" : "#070a1c", 0, 0, v.w, v.h); const rs = rng(77); for (let i = 0; i < v.w * v.h / 420; i++) { const sx = rs() * v.w, sy = rs() * v.h, tw = Math.sin(t * 1.6 + i * 2.3); R(g, tw > .7 ? "#ffffff" : i % 4 ? (war ? "#5a2a30" : "#3a4680") : (war ? "#a0604a" : "#8fa0dc"), sx, sy); }
  for (let i = 0; i < 2; i++) { const s = (t * .23 + i * .5) % 1; if (s < .16) for (let k = 0; k < 14; k++) R(g, k < 3 ? "#ffffff" : war ? "#a0604a" : "#6d7fb8", v.w * (.15 + i * .5) + s * 700 - k * 2, v.h * .08 + s * 260 - k, 2, 1); }
  const box = v.h * .47, ky = box / Math.max(30, y1 - y0), kx = Math.min(ky * 2.6, (v.w - 60) / Math.max(20, x1 - x0)), at = ([x, y]) => [v.w / 2 + (x - (x0 + x1) / 2) * kx, v.h * .1 + (y - y0) * ky];
  const f = smooth(q, .04, .46), n = Math.floor(Math.max(24, way.len * ky / 2.2)); for (let i = 0; i <= n * f; i++) { const [x, y] = at(along(way.pts, i / n)); R(g, war ? "#ff7a4a" : i % 2 ? "#ffb82e" : "#fff0a8", x, y, i % 2 ? 1 : 2, i % 2 ? 1 : 2); }
  way.stops.forEach((s, i) => { if (s.f > f + .001) return; const [x, y] = at(SPOT[s.id]), b = NODES[s.id].camp ? 4 : 2, r = b + (Math.sin(t * 3 + i) > .4 ? 1 : 0); glow(g, x, y, r * 2.4, war ? "#ff5a2c" : "#ffd98a", .12); R(g, "#ffffff", x - r, y, r * 2 + 1); R(g, "#ffffff", x, y - r, 1, r * 2 + 1); R(g, "#ffffff", x - 1, y - 1, 3, 3); });
  const end = at(way.pts[way.pts.length - 1]), b = (q - .47) * (cine ? 8 : 0); if (b > 0 && b < 2.6 && !war) for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2 + r, d = (b - r * .35) * (46 + r * 24); if (d > 0) R(g, ["#fff3b0", "#ffb82e", "#7de0c0"][r], end[0] + Math.cos(a) * d, end[1] + Math.sin(a) * d + b * b * 5, b < 1.6 ? 2 : 1, b < 1.6 ? 2 : 1); }
  const name = ENDINGS[e].title, on = clamp((q - .48) / .16); if (on <= 0) return;
  let k = 4, lines; for (; k > 1; k--) { lines = wrapText(name, Math.floor((v.w - 12) / (6 * k))); if (lines && lines.length * 9 * k < v.h * .24) break; } lines = lines || [name]; let left = Math.ceil(name.length * on), y = v.h * .65;
  for (const l of lines) { text(g, l.slice(0, Math.max(0, left)), Math.round((v.w - textW(l, k)) / 2), Math.round(y), war ? "#ff7a5c" : "#ffd25a", k, war ? "#4a0f14" : "#5a2a10"); left -= l.length + 1; y += 9 * k; }
  if (q > .7) { const a = "Led by " + HEROES[S.hero].name, c = (DAYS - Math.max(0, S.days)) + " days on the mountain"; text(g, a, Math.round((v.w - textW(a)) / 2), Math.round(y + 4), "#fff6dc"); text(g, c, Math.round((v.w - textW(c)) / 2), Math.round(y + 15), "#b3a9cc"); }
}
function wrapText(s, max) { const out = [""]; for (const w of s.split(" ")) { if (w.length > max) return null; const l = out[out.length - 1]; if (!l) out[out.length - 1] = w; else if (l.length + 1 + w.length <= max) out[out.length - 1] = l + " " + w; else out.push(w); } return out; }

/* ---------- running it ---------- */
function cineSize() { const c = $("#cc"), a = innerWidth / innerHeight; c.height = a < 1 ? 360 : 200; c.width = Math.max(150, Math.round(c.height * a)); }
function cineStart(e) {
  if (calm) { sfx("end"); return; }
  const cuts = CUTS[e]; cine = { e, cuts, t: 0, len: cuts.reduce((n, c) => n + c[1], 0), way: walked(S) }; $("#cine").hidden = false; cineSize(); cine.tune = tune(e, cine.len - 8, cine.len); $("#cine button").focus({ preventScroll: true });
}
function cineFrame(dt) {
  cine.t += dt; let t = cine.t, i = 0; while (i < cine.cuts.length - 1 && t >= cine.cuts[i][1]) t -= cine.cuts[i++][1];
  const c = $("#cc"), v = { g: c.getContext("2d"), w: c.width, h: c.height, way: cine.way }, [name, secs] = cine.cuts[i]; flat(v); v.g.globalAlpha = 1; SHOTS[name](v, clamp(t / secs), cine.t, S, cine.e); flat(v);
  if (cine.t > cine.len + 1) cineStop();
}
function cineStop() { if (!cine) return; if (cine.tune) cine.tune(); cine = null; $("#cine").hidden = true; const h = $("#panel h2"); if (h) h.focus({ preventScroll: true }); }
addEventListener("resize", () => { if (cine) cineSize(); });

/* ---------- the music: four chords, a bass and a tune ---------- */
function tune(e, big, len) {
  if (MUTE) return null;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
    const out = AC.createGain(); out.gain.value = 1; out.connect(AC.destination); const t0 = AC.currentTime + .08, hz = n => 220 * Math.pow(2, n / 12);
    const note = (n, at, d, type, vol) => { const o = AC.createOscillator(), a = AC.createGain(); o.type = type; o.frequency.value = hz(n); a.gain.setValueAtTime(.0001, t0 + at); a.gain.linearRampToValueAtTime(vol, t0 + at + .012); a.gain.exponentialRampToValueAtTime(.0005, t0 + at + d); o.connect(a).connect(out); o.start(t0 + at); o.stop(t0 + at + d + .02); };
    const war = e === "beacon", soft = e === "stay", bar = soft ? 2.4 : 2, chords = war ? [[5, 8, 12], [1, 5, 8], [10, 13, 17], [0, 4, 7]] : soft ? [[3, 7, 10], [0, 3, 7], [8, 12, 15], [10, 14, 17]] : [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]];
    const song = war ? [[12, 1.5], [13, .5], [12, 1], [8, 1]] : [[12, 1], [15, .5], [19, .5], [20, 1], [19, 1], [15, 1], [19, .5], [22, .5], [22, 1.5], [17, .5]];
    for (let b = 0; b * bar < big; b++) {
      const c = chords[b % 4], at = b * bar, step = soft ? 4 : 8, loud = Math.min(1, .45 + b * .07); note(c[0] - 24, at, bar * .95, "triangle", .11 * loud); if (!soft) note(c[0] - 24, at + bar / 2, bar * .45, "triangle", .09 * loud);
      for (let i = 0; i < step; i++) if (at + i * bar / step < big) note(c[[0, 1, 2, 1][i % 4]] + (i > 3 && !war ? 12 : 0), at + i * bar / step, .22, "square", .016 * loud);
      if (war) for (let i = 0; i < 4; i++) note(-31, at + i * bar / 4, .16, "sawtooth", .07);
    }
    let at = bar * 2; for (let i = 0; at < big - .4; i++) { const [n, d] = song[i % song.length]; note(n, at, d * bar / 4 * 1.7, soft ? "triangle" : "square", soft ? .05 : .026); at += d * bar / 2; }
    const top = war ? [5, 8, 12] : [3, 7, 10, 15]; top.forEach((n, i) => { note(n - 12, big, 4, "triangle", .06); note(n, big + i * .12, 3.2, "square", .018); });
    [3, 7, 10, 15, 19, 22, 27].forEach((n, i) => note(war ? n - 10 : n, big + 3.75 + i * .09, i === 6 ? 2.6 : .4, "square", .024)); note(war ? -19 : -21, big + 3.75, 3, "triangle", .13);
    return () => { try { out.gain.setTargetAtTime(0, AC.currentTime, .08); setTimeout(() => out.disconnect(), 600); } catch (x) {} };
  } catch (x) { return null; }
}
