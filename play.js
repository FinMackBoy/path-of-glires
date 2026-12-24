/* Four skill moments, one or two buttons each. Each gives 0 to 3 stars; GAME in rules.js says what they do to the roll. */

const PLAY = {
  row:   { name: "Row for it", keys: 2, secs: 18, how: "Steer left and right. Keep off the rocks and the ice." },
  climb: { name: "Find the holds", keys: 1, secs: 0, how: "Tap when the marker is in the green. Eight holds to the top.", go: "Grab" },
  run:   { name: "Over the ice", keys: 1, secs: 18, how: "Tap to jump the gaps. The weasel is right behind you.", go: "Jump" },
  edge:  { name: "Keep your balance", keys: 2, secs: 16, how: "The wind pushes. Lean left and right to stay upright." }
};

/* returns { tick(dt), draw(g, t), press(side), release(side), done, stars } */
function makePlay(kind, who, S, seed) {
  const r = rng(seed), P = PLAY[kind], m = { t: 0, hits: 0, done: false, stars: 0, hold: { left: false, right: false }, flash: 0 };
  const byHits = h => h === 0 ? 3 : h === 1 ? 2 : h <= 3 ? 1 : 0;
  m.release = s => { if (s) m.hold[s] = false; else m.hold.left = m.hold.right = false; };
  const hud = g => { R(g, "#140f1e", 0, 0, W, 13); if (P.secs) { R(g, "#3a3260", 6, 5, 180, 3); R(g, "#ffd25a", 6, 5, 180 * Math.min(1, m.t / P.secs), 3); }
    const b = GAME[m.now()]; text(g, (b > 0 ? "+" : "-") + Math.abs(b), 246, 3, b > 0 ? "#7de0a8" : "#ff7a5c"); const s = m.now(); for (let i = 0; i < 3; i++) star(g, 276 + i * 14, 6, i < s); };

  if (kind === "row") {
    let x = 160, v = 0, last = 0, safe = 0; const obs = [];
    m.now = () => byHits(m.hits); m.press = s => { m.hold[s || "left"] = true; };
    m.tick = dt => {
      m.t += dt; m.flash -= dt; safe -= dt; v += ((m.hold.right ? 1 : 0) - (m.hold.left ? 1 : 0)) * 420 * dt + Math.sin(m.t * 1.3) * 26 * dt; v *= Math.pow(.06, dt); x = Math.max(34, Math.min(286, x + v * dt));
      last -= dt; if (last <= 0 && m.t < P.secs - 2) { last = .74 - m.t * .012; const aim = r() < .45; obs.push({ x: aim ? x + (r() - .5) * 26 : 30 + r() * 260, y: -14, w: 12 + r() * 12, ice: r() > .45 }); }
      for (const o of obs) { o.y += (62 + m.t * 2.4) * dt; if (safe <= 0 && Math.abs(o.x - x) < o.w * .5 + 10 && o.y > 118 && o.y < 152) { m.hits++; safe = 1; m.flash = .3; sfx("hit"); v = (x < o.x ? -1 : 1) * 90; } }
      if (m.t >= P.secs) { m.done = true; m.stars = m.now(); }
    };
    m.draw = (g, t) => {
      R(g, "#2f6f94", 0, 0, W, H); for (let i = 0; i < 46; i++) R(g, i % 3 ? "#3f86aa" : "#7fb9cf", i * 53.3 % W, (i * 31.7 + m.t * 64) % H, 6 + i % 4 * 3, 1);
      for (const o of obs) if (o.ice) { R(g, "#22465f", o.x - o.w / 2 - 1, o.y - 5, o.w + 2, 12); R(g, "#ffffff", o.x - o.w / 2, o.y - 5, o.w, 6); R(g, "#a9cfe4", o.x - o.w / 2, o.y + 1, o.w, 4); } else { R(g, "#1b1a2a", o.x - o.w / 2 - 1, o.y - 8, o.w + 2, 16); R(g, "#6d6a7c", o.x - o.w / 2, o.y - 7, o.w, 9); R(g, "#46435a", o.x - o.w / 2, o.y + 1, o.w, 5); R(g, "#ffffff", o.x - o.w / 2 + 1, o.y - 8, o.w * .6, 3); R(g, "#cfe6f0", o.x - o.w / 2 - 3, o.y + 7, o.w + 6, 1); }
      const bx = x, by0 = 134 + Math.sin(t * 5), oar = Math.sin(t * 6) * 5; if (safe <= 0 || Math.floor(t * 12) % 2) { R(g, "#d9bb84", bx - 24, by0 + oar, 48, 1); R(g, "#8a5a30", bx - 27, by0 - 1 + oar, 5, 3); R(g, "#8a5a30", bx + 22, by0 - 1 + oar, 5, 3); for (let i = 0; i < 34; i++) { const w = i < 8 ? 2 + i * 1.3 : 12 - Math.max(0, i - 28); R(g, "#3a2214", bx - w, by0 - 18 + i, w * 2, 1); R(g, "#a0683a", bx - w + 2, by0 - 18 + i, Math.max(0, w * 2 - 4), 1); } S.order.forEach((w, i) => { const c = ["#7d3560", "#54688c", "#9c6a40"][["adrien", "beaumont", "tete"].indexOf(w)]; R(g, "#17101a", bx - 5, by0 - 11 + i * 9, 10, 7); R(g, c, bx - 4, by0 - 10 + i * 9, 8, 5); R(g, "#e79a92", bx - 6, by0 - 9 + i * 9, 2, 3); R(g, "#e79a92", bx + 4, by0 - 9 + i * 9, 2, 3); }); }
      snowfall(g, t, 90, 4); if (m.flash > 0) { g.globalAlpha = .3; R(g, "#ffffff", 0, 0, W, H); g.globalAlpha = 1; } hud(g);
    };
  }

  if (kind === "climb") {
    let n = 0, got = 0, pos = 0, zone = .5, size = .3, y = 0, wait = 0, slip = 0, last = null; const night = S.at === "shards";
    m.now = () => got >= 7 ? 3 : got >= 5 ? 2 : got >= 3 ? 1 : 0;
    const next = () => { zone = .16 + r() * .68; size = .3 - n * .016; };
    next();
    m.press = () => { if (wait > 0 || m.done) return; const ok = Math.abs(pos - zone) < size / 2; last = ok; n++; wait = .45; if (ok) { got++; sfx("grab"); } else { slip = .4; sfx("hit"); } };
    m.tick = dt => {
      m.t += dt; slip -= dt; const target = n * 15; y += (target - y) * Math.min(1, dt * 7);
      if (wait > 0) { wait -= dt; if (wait <= 0) { if (n >= 8) { m.done = true; m.stars = m.now(); } else next(); } } else pos = .5 + .5 * Math.sin(m.t * (2.2 + n * .22));
    };
    m.draw = (g, t) => {
      const c = night ? ["#0a0e24", "#3c2a30", "#5a3a30", "#2a1f2c", "#dfe8ff"] : ["#5fa9dc", "#77687c", "#94838e", "#574a62", "#8c7a5a"];
      sky(g, night ? NIGHT : DAY, H); if (night) stars(g, 60, H, 4); const cam = y * 3; for (let yy = 0; yy < H; yy += 2) { const w = yy - cam + 4000, a = 96 + (noise(4, 9)(w) - .5) * 20; R(g, c[1], a, yy, 224 - a + 20, 2); R(g, c[2], a, yy, 8 + noise(7, 5)(w) * 12, 2); R(g, c[3], 224 + noise(3, 8)(w) * 12, yy, 120, 2); }
      const q = rng(11); for (let i = 0; i < 60; i++) { const yy = ((q() * 420 + cam) % 420) - 100; R(g, i % 2 ? c[3] : c[2], 112 + q() * 104, yy, 4 + q() * 16, 1); }
      for (let i = 0; i <= 8; i++) { const hx = 150 + (i * 37 % 40), hy = 120 - i * 45 + cam; R(g, "#140f1e", hx - 6, hy - 2, 13, 5); R(g, i === n + 1 ? "#ffd25a" : "#b9a27c", hx - 5, hy - 1, 11, 3); }
      const i = Math.min(8, n), hx = 150 + (i * 37 % 40), my = 142 - i * 45 + cam + (slip > 0 ? Math.sin(slip * 40) * 2 + 4 : 0); g.fillStyle = "#d9b25c"; g.fillRect(hx, my | 0, 1, H); mouse(g, who, hx, my + 2, step(t, 0, wait > 0 ? 9 : 0), false, 1.5);
      R(g, "#140f1e", 60, 158, 200, 14); R(g, "#7d2c3c", 62, 160, 196, 10); R(g, "#5fc46a", 62 + 196 * (zone - size / 2), 160, 196 * size, 10); R(g, last === false && wait > 0 ? "#ff7a5c" : "#ffffff", 61 + 194 * pos, 157, 3, 16);
      if (night) snowfall(g, t, 60, 5); hud(g); text(g, Math.min(8, n + (wait > 0 ? 0 : 1)) + "/8", 8, 3, "#fff6dc");
    };
  }

  if (kind === "run") {
    let y = 0, v = 0, dist = 0, safe = 0, near = 0; const gaps = []; let at = 210;
    while (at < 3400) { gaps.push({ x: at, w: 20 + r() * 16 }); at += 120 + r() * 100; }
    m.now = () => byHits(m.hits);
    m.press = () => { if (y === 0) { v = 172; y = .01; sfx("jump"); } };
    m.tick = dt => {
      m.t += dt; safe -= dt; m.flash -= dt; const sp = 92 + m.t * 3; dist += sp * dt; near += ((safe > 0 ? 1 : 0) - near) * dt * 3;
      if (y > 0) { v -= 460 * dt; y += v * dt; if (y <= 0) { y = 0; v = 0; } }
      if (y === 0 && safe <= 0) for (const q of gaps) if (dist + 100 > q.x + 5 && dist + 100 < q.x + q.w - 4) { m.hits++; safe = 1.1; m.flash = .25; v = 120; y = .01; sfx("hit"); }
      if (m.t >= P.secs) { m.done = true; m.stars = m.now(); }
    };
    m.draw = (g, t) => {
      const back = STILL.bridge || (paint(g, "bridge", t, S), STILL.bridge); g.drawImage(back, 0, 0, W, 92, 0, 0, W, 116); R(g, "#214a80", 0, 112, W, 68);
      for (let x = 0; x < W; x += 2) { const w = x + dist, hole = gaps.some(q => w > q.x && w < q.x + q.w); if (!hole) { R(g, "#ffffff", x, 122, 2, 5); R(g, "#b4dcf2", x, 127, 2, 14); R(g, "#7db8e0", x, 141, 2, 6 + noise(5, 3)(Math.floor(w / 2)) * 26); } }
      for (const q of gaps) { R(g, "#5f9fd0", q.x - dist - 2, 122, 2, 18); R(g, "#e6f6ff", q.x + q.w - dist, 122, 2, 16); }
      g.save(); g.translate(2 * (38 + near * 24), 0); g.scale(-1, 1); weasel(g, 38 + near * 24, 122, t); g.restore();
      if (safe <= 0 || Math.floor(t * 12) % 2) mouse(g, who, 108, 122 - y, y > 0 ? 0 : step(t, 0, 10), false, 1.4);
      snowfall(g, t, 40, -5); if (m.flash > 0) { g.globalAlpha = .3; R(g, "#fff", 0, 0, W, H); g.globalAlpha = 1; } hud(g);
    };
  }

  if (kind === "edge") {
    let a = 0, v = 0, push = 0, next = 1, safe = 0;
    m.now = () => byHits(m.hits); m.press = s => { m.hold[s || "left"] = true; };
    m.tick = dt => {
      m.t += dt; safe -= dt; m.flash -= dt; next -= dt; if (next <= 0) { push = (r() < .5 ? -1 : 1) * (1.1 + r() * 1.2 + m.t * .05); next = 1.1 + r() * 1; sfx("wind"); }
      push *= Math.pow(.45, dt); v += (a * 2.4 + push + ((m.hold.right ? 1 : 0) - (m.hold.left ? 1 : 0)) * 4.6) * dt; v *= Math.pow(.32, dt); a += v * dt;
      if (Math.abs(a) > .82) { m.hits++; a = 0; v = 0; push = 0; next = 1.3; safe = .8; m.flash = .3; sfx("hit"); }
      if (m.t >= P.secs) { m.done = true; m.stars = m.now(); }
    };
    m.draw = (g, t) => {
      sky(g, ["#27407c", "#4a66a8", "#8a90c8", "#d9a9b8", "#f9dcb4"], H); for (let i = 0; i < 6; i++) cloud(g, (i * 70 + t * 8) % 420 - 60, 130 + i % 3 * 18, 90, "#ffeede", "#d9b4c4");
      const sway = m.t * 2.2; for (let y = 124; y < H; y++) { const w = 5 + (y - 124) * 1.25, n = (noise(5, 5)(y + 300) - .5) * 10; R(g, "#3a3760", 160 - w + n * .4, y, w, 1); R(g, "#1c1a32", 160 + n * .4, y, w, 1); if ((y + sway * 6 | 0) % 14 < 3) R(g, "#ffffff", 160 - w * .7, y, w * .5, 1); } R(g, "#ffffff", 153, 121, 14, 4); R(g, "#a9c3ea", 155, 125, 10, 3);
      g.save(); g.translate(160, 122); g.rotate(a); g.imageSmoothingEnabled = false; if (safe <= 0 || Math.floor(t * 12) % 2) mouse(g, who, 0, 1, step(t, 0, 4), false, 2.6); g.restore();
      if (Math.abs(push) > .35) { g.fillStyle = "#fff6ea"; const d = push > 0 ? 1 : -1; for (let i = 0; i < 16; i++) { const xx = ((i * 71 + d * t * 260) % (W + 40) + W + 40) % (W + 40) - 20; g.fillRect(xx | 0, 34 + i * 7, 12 + Math.abs(push) * 9 | 0, 1); } text(g, d > 0 ? "WIND: LEAN LEFT" : "WIND: LEAN RIGHT", 160 - 47, 20, "#fff6dc", 1, "#27407c"); }
      R(g, "#140f1e", 98, 168, 124, 8); R(g, "#5fc46a", 130, 170, 60, 4); R(g, "#d8433b", 100, 170, 14, 4); R(g, "#d8433b", 206, 170, 14, 4); R(g, "#ffffff", 159 + a / .82 * 59, 166, 3, 12);
      if (m.flash > 0) { g.globalAlpha = .3; R(g, "#fff", 0, 0, W, H); g.globalAlpha = 1; } hud(g);
    };
  }
  return m;
}
function star(g, x, y, on) { const c = on ? "#ffd25a" : "#3a3260"; R(g, c, x - 1, y - 4, 2, 8); R(g, c, x - 5, y - 1, 10, 2); R(g, c, x - 3, y, 6, 3); R(g, c, x - 4, y + 2, 2, 2); R(g, c, x + 2, y + 2, 2, 2); }

/* ---------- sound: a few square-wave bleeps ---------- */
let AC = null, MUTE = false;
try { MUTE = localStorage.getItem("glires-mute") === "1"; } catch (e) {}
function sfx(n) {
  if (MUTE) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
    const T = { tap: [[520, .04]], page: [[330, .03], [440, .04]], step: [[180, .03]], dice: [[300, .03], [420, .03], [260, .03], [500, .03], [340, .05]], win: [[523, .08], [659, .08], [784, .08], [1047, .16]], lose: [[330, .12], [277, .12], [220, .22]], hit: [[140, .09], [90, .1]], grab: [[620, .04], [930, .06]], jump: [[300, .04], [480, .06]], wind: [[120, .08]], end: [[392, .14], [523, .14], [659, .14], [784, .3], [659, .14], [784, .5]] }[n] || [[440, .05]];
    let at = AC.currentTime; for (const [f, d] of T) { const o = AC.createOscillator(), a = AC.createGain(); o.type = "square"; o.frequency.value = f; a.gain.setValueAtTime(.035, at); a.gain.exponentialRampToValueAtTime(.0008, at + d); o.connect(a).connect(AC.destination); o.start(at); o.stop(at + d); at += d; }
  } catch (e) {}
}
