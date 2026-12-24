/* The game: draws the screens and handles every click. Data in story.js, rules in rules.js, pictures in art.js. */

const RUN = "path-of-glires-run", FOUND = "path-of-glires-endings", BEST = "path-of-glires-best", TITLE = "The Path of Glires: Stormy’s peak";
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

let S = null, view = "title", pro = 0, pickHero = "adrien", overlay = null, game = null, map = {}, fast = false;
const found = store.get(FOUND) || [];
const say = t => { $("#say").textContent = t; };
const told = x => typeof x === "function" ? x(S) : x;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const save = () => S && store.set(RUN, S);

/* ---------- small pieces ---------- */
const PX = {};
function pxWord(w, col, k = 1) { const key = w + col + k; if (!PX[key]) { const c = canvas(Math.max(1, textW(w)), 8); text(c.getContext("2d"), w, 0, 0, col); PX[key] = c.toDataURL(); } return `<img src="${PX[key]}" alt="" style="height:${8 * k}px;width:${Math.max(1, textW(w)) * k}px">`; }
const head = (t, k = 3, col = "#ffd25a", tag = "h2") => `<${tag} class="px" tabindex="-1"><span class="unseen">${esc(t)}</span><span aria-hidden="true">${t.split(" ").map(w => pxWord(w, col, k)).join(" ")}</span></${tag}>`;
const iconUrl = {};
const ico = (n, size = 24) => `<img class="ico" src="${iconUrl[n] = iconUrl[n] || icon(n).toDataURL()}" alt="" width="${size}" height="${size}">`;
const face = w => `<img class="face" src="img/${w}.png" alt="">`;
const paras = p => p.map(q => `<p>${esc(q)}</p>`).join("");
const btn = (t, act, cls = "", extra = "") => `<button type="button" class="${cls}" data-act="${act}" ${extra}>${t}</button>`;
const plus = n => (n > 0 ? "+" : "−") + Math.abs(n);
const pips = f => `<span class="pips f${f >= 7 ? 3 : f >= 5 ? 2 : f >= 3 ? 1 : 0}" role="img" aria-label="fatigue ${f} of ${MAX}, ${TIRED[f]}">${Array.from({ length: MAX }, (_, i) => `<i class="${i < f ? "on" : ""}"></i>`).join("")}</span>`;

function chips(log) {
  const rows = log.filter(q => q[1] !== 0).map(([k, v]) => {
    if (k === "get") return ["good", ico(v, 18) + "You have: " + ITEMS[v].n];
    if (k === "lose") return ["bad", ico(v, 18) + "Gone: " + ITEMS[v].n];
    if (k === "spare") return ["good", ico("spare", 18) + "The old rope is finished. You tie in to the spare"];
    if (k === "day") return ["bad", "1 day gone"];
    if (k === "food") return [v > 0 ? "good" : "bad", ico("food", 18) + "Food " + plus(v)];
    if (k === "rope") return [v > 0 ? "good" : "bad", ico("rope", 18) + "Rope " + plus(v) + (Math.abs(v) === 1 ? " strand" : " strands")];
    return [v < 0 ? "good" : "bad", esc(k[0].toUpperCase() + k.slice(1)) + ": fatigue " + plus(v)];
  });
  return rows.length ? `<ul class="chips">${rows.map(([c, t]) => `<li class="${c}">${t}</li>`).join("")}</ul>` : "";
}

/* ---------- the strip under the picture ---------- */
function hud() {
  if (!S || view !== "game" || S.phase === "end") return "";
  const b = burden(S), names = ["Front", "Middle", "Back"];
  return `<div class="hud"><ul class="mice">${S.order.map((w, i) => `<li class="${w === S.hero ? "main" : ""}">${face(w)}<div><b>${HEROES[w].name}</b><small>${names[i]}${w === S.hero ? " · leader" : ""}</small>${pips(S.fat[w])}</div></li>`).join("")}</ul>
  <ul class="stats"><li><b class="${S.days < 8 ? "warn" : ""}">${S.days}</b> days</li><li>${ico("food", 18)}<b class="${S.food < 2 ? "warn" : ""}">${S.food}</b> food</li><li>${ico("rope", 18)}<b class="${S.rope < 2 ? "warn" : ""}">${S.rope}</b> rope</li><li><b class="${b === "heavy" ? "warn" : ""}">${load(S)}</b>/${room(S)} ${b}</li></ul></div>`;
}

/* ---------- screens. Each returns { html, pic, tag } ---------- */
const now = () => { const n = node(S), pages = n.pages, seenIt = S.seen[S.at]; return { n, pages, page: pages[Math.min(S.page, pages.length - 1)], again: seenIt }; };

function titleScreen() {
  const run = store.get(RUN), ok = run && run.v === 1 && NODES[run.at] && run.phase !== "end";
  return { pic: "title", html: `<h1 class="unseen">${TITLE}</h1>
    <p>A thousand years ago a king walked into the mountains with a notebook, and came back blind, talking about a crack in the sky.</p>
    <p>Three mice have stolen his diary. There are twenty days until the war.</p>
    <div class="acts">${ok ? btn(`Go on: ${esc(NODES[run.at].place)}, ${run.days} days left`, "resume", "main") : ""}${btn(ok ? "Start again from Augustine" : "Begin", "begin", ok ? "" : "main")}</div>
    <p class="dim">About half an hour. It saves by itself, so you can stop and come back.${found.length ? ` Endings found: ${found.length} of ${Object.keys(ENDINGS).length}.` : ""}</p>` };
}
function prologue() {
  const p = PROLOGUE[pro];
  return { pic: p.pic, html: `${head(p.h)}${paras(p.p)}<div class="acts">${btn("Next", "pro-next", "main")}${btn("Skip the history", "pro-skip", "quiet")}</div><p class="dim">${pro + 1} of ${PROLOGUE.length}</p>` };
}
function heroScreen() {
  const h = HEROES[pickHero];
  return { pic: "augustine", html: `${head("Who leads?")}<p>All three go. You make the decisions as one of them, and whoever leads gets +1 on everything he does himself.</p>
    <div class="tabs" role="group" aria-label="Choose a leader">${Object.keys(HEROES).map(w => `<button type="button" data-act="hero" data-v="${w}" aria-pressed="${w === pickHero}">${face(w)}<b>${HEROES[w].name}</b></button>`).join("")}</div>
    <div class="card"><p><b>${h.full}</b><br><span class="dim">${h.role}</span></p><p>${h.line}</p>
    <ul class="skills">${Object.keys(SKILLS).map(k => `<li><b>+${h.skill[k]}</b> ${SKILLS[k]}</li>`).join("")}</ul>
    <p><b class="gold">${h.power}.</b> ${h.powerText}</p><p><b class="gold">${h.perk.split(":")[0]}.</b> ${h.perk.split(": ")[1].replace(/^./, c => c.toUpperCase())}</p></div>
    <div class="acts">${btn("Lead as " + h.name, "hero-go", "main")}</div>` };
}

const orderBox = () => `<section class="box"><h3>Climbing order</h3><p class="dim">The front mouse does the nimble and clever work. The back mouse holds the rope. The front one tires faster.</p><ol class="order">${S.order.map((w, i) => `<li>${face(w)}<div><b>${["Front", "Middle", "Back"][i]}: ${HEROES[w].name}</b><small>${Object.keys(SKILLS).map(k => SKILLS[k] + " " + HEROES[w].skill[k]).join(" · ")}</small>${pips(S.fat[w])}</div><span>${btn("▲", "up", "sq", `data-v="${i}" aria-label="Move ${HEROES[w].name} forward" ${i ? "" : "disabled"}`)}${btn("▼", "down", "sq", `data-v="${i}" aria-label="Move ${HEROES[w].name} back" ${i < 2 ? "" : "disabled"}`)}</span></li>`).join("")}</ol></section>`;

const FOOD_AT = { gate: 8, village: 8, meadow: 6 };
function packBox() {
  const here = Object.keys(ITEMS).filter(i => (ITEMS[i].where || []).includes(S.camp) && !has(S, i)), l = load(S), r = room(S), b = burden(S);
  const row = (i, mine) => { const t = ITEMS[i], full = !mine && l + t.w > r; return `<li class="${mine ? "mine" : ""}">${ico(i, 30)}<div><b>${t.n}</b> <span class="w">${t.w || "no"} weight</span><small>${t.d}</small></div>${btn(mine ? "Leave" : "Take", mine ? "leave" : "take", "sm", `data-v="${i}" aria-label="${mine ? "Leave" : "Take"} ${t.n}" ${full ? "disabled" : ""}`)}</li>`; };
  const cap = FOOD_AT[S.camp] || 0;
  return `<section class="box"><h3>Packs</h3><div class="bar ${b}" role="img" aria-label="Weight ${l} of ${r}, ${b}"><i style="width:${Math.min(100, l / r * 100)}%"></i></div><p class="dim">${l} of ${r}: <b>${b}</b>. ${{ light: "+1 on nimble and strong rolls.", steady: "No bonus, no penalty.", heavy: "−1 on nimble and strong rolls, and every day’s walk is harder." }[b]}</p>
    <ul class="items"><li class="mine">${ico("food", 30)}<div><b>Food: ${S.food}</b> <span class="w">1 weight each</span><small>One a day feeds all three of you.${cap ? ` You can fill up to ${cap} here.` : ""}</small></div><span>${btn("−", "food-", "sq", `aria-label="Less food" ${S.food > 0 ? "" : "disabled"}`)}${btn("+", "food+", "sq", `aria-label="More food" ${S.food < Math.max(cap, S.fed || 0) && l < r ? "" : "disabled"}`)}</span></li>
    <li class="mine">${ico("rope", 30)}<div><b>Rope: ${S.rope} strands</b> <span class="w">3 weight</span><small>Hard ground wears it. At nothing, you all fall off.</small></div></li>${S.items.map(i => row(i, true)).join("")}</ul>${here.length ? `<h4>On the blanket</h4><ul class="items">${here.map(i => row(i, false)).join("")}</ul>` : ""}</section>`;
}
function powerBox() {
  let h = "";
  if (S.hero === "beaumont" && S.power) h += `<p>Lay on Hands, 5 fatigue off: ${S.order.filter(w => S.fat[w]).map(w => btn(HEROES[w].name, "lay", "sm", `data-v="${w}"`)).join(" ") || "nobody needs it"}</p>`;
  if (has(S, "red")) h += `<p>Red potion, 4 fatigue off: ${S.order.filter(w => S.fat[w]).map(w => btn(HEROES[w].name, "red", "sm", `data-v="${w}"`)).join(" ") || "nobody needs it"}</p>`;
  return h ? `<section class="box"><h3>Patching up</h3>${h}</section>` : "";
}
function outfit() {
  return { pic: "augustine", html: `${head("What to carry")}<p>Everything on the blanket is something you will be glad of. Everything on the blanket is something you will have to carry. The wild mice have better climbing gear, if you get that far.</p>${packBox()}${orderBox()}<div class="acts">${btn("Shoulder the packs", "outfit-go", "main")}</div>` };
}
function campScreen() {
  const n = node(S), t = total(S.note);
  return { pic: n.pic, snow: n.snow, html: `${head("Camp: " + n.place)}${S.back ? `<p>${esc(S.back)}</p><p>You wake at the last camp, in blankets. It cost you a day.</p>` : `<p>${t > 0 ? `You sleep. Everyone loses ${t} fatigue.` : "Nobody sleeps. Nobody feels any better."} ${S.note.length ? `<span class="dim">(${S.note.map(q => q[0] + " " + plus(q[1])).join(", ")})</span>` : ""}</p>`}
    ${powerBox()}${orderBox()}${packBox()}
    <section class="box"><h3>Stay a day?</h3><p>Everyone loses 2 fatigue. It costs a day and some food.</p>${btn("Rest a whole day", "rest", "", S.days > 1 ? "" : "disabled")}</section>
    <div class="acts">${btn("Look at the map", "to-map", "main")}</div>` };
}
function story() {
  const { n, pages, page, again } = now(), last = S.page >= pages.length - 1, d = page.diary;
  const p = told(page.p);
  const where = `<p class="where">${esc(n.place)} · ${n.alt.toLocaleString("en-GB")} m</p>`;
  const body = d ? `<div class="diary"><p class="date">From the diary · ${esc(d)}</p>${paras(p)}</div>` : head(page.h) + paras(p);
  return { pic: d ? "diary" : page.pic || n.pic, snow: n.snow, html: `${where}${S.log && S.page === 0 ? chips(S.log) : ""}${body}${last ? choices(n) : `<div class="acts">${btn("Next", "page", "main")}${again ? btn("I know this bit", "page-last", "quiet") : ""}</div>`}` };
}
function choices(n) {
  return `<div class="choices">${n.choices.map((c, i) => [c, i]).filter(([c]) => open(S, c)).map(([c, i]) => {
    const w = c.k && roller(S, c), pc = c.k && chance(S, c);
    const meta = c.k ? `<span class="meta">${face(w)}<span>${HEROES[w].name} · ${SKILLS[c.k]}${c.play ? " · playable" : ""}</span><b class="${pc >= 65 ? "hi" : pc >= 45 ? "mid" : "lo"}">${pc}%</b></span>` : `<span class="meta">${c.end ? "This ends the climb" : "No roll"}</span>`;
    return `<button type="button" data-act="pick" data-v="${i}"><span>${esc(c.t)}</span>${meta}</button>`;
  }).join("")}</div>`;
}
function rollScreen() {
  const n = node(S), c = n.choices[S.pick], w = roller(S, c), p = parts(S, c, S.stars), b = total(p), r = S.roll;
  let foot;
  if (!r) {
    foot = `<div class="acts">${c.play && S.stars == null ? btn(`Play: ${PLAY[c.play].name}`, "play", "main") + btn(`Just roll (${chance(S, c)}%)`, "roll") : btn(`Roll (${chance(S, c, S.stars)}%)`, "roll", "main")}${S.hero === "adrien" && S.power ? btn("Roll twice with Mage Hand", "roll2") : ""}${S.stars == null ? btn("Think again", "unpick", "quiet") : ""}</div>${c.play && S.stars == null ? `<ul class="swings" aria-label="What playing does to the roll"><li class="good"><b>+8</b> perfect</li><li class="good"><b>+4</b> good</li><li class="bad"><b>−2</b> shaky</li><li class="bad"><b>−5</b> disaster</li></ul>` : ""}`;
  } else {
    const opts = r.ok ? "" : (S.hero === "tete" && S.power ? btn("Add a superiority die (d8)", "d8") : "") + (has(S, "dice") ? btn("Throw the Dice of Fate", "fate") : "") + (has(S, "shield") ? btn("Let the shield take it", "shield") : "");
    foot = `<p class="verdict ${r.ok ? "ok" : "no"}">${r.n === 20 ? "A natural twenty." : r.n === 1 ? "A one. Of course." : r.ok ? "Yes." : "No."} ${r.n}${r.plus ? " + " + r.plus : ""} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${r.n + (r.plus || 0) + b}, against ${c.d}.</p><div class="acts">${opts}${btn("Go on", "accept", opts ? "" : "main")}</div>`;
  }
  return { pic: n.pic, snow: n.snow, html: `${head(c.t, 2)}<div class="rollbox"><div class="die ${r ? (r.ok ? "ok" : "no") : ""}" id="die">${r ? r.n : "20"}</div><div><p>${face(w)} <b>${HEROES[w].name}</b> needs <b>${c.d}</b> or more.</p><ul class="parts">${p.map(q => `<li>${esc(q[0])} <b>${plus(q[1])}</b></li>`).join("")}</ul></div></div>${S.stars != null && !r ? `<p class="swing ${GAME[S.stars] > 0 ? "good" : "bad"}"><b>${plus(GAME[S.stars])}</b> ${["That was a disaster. Everybody saw.", "Shaky. The rope noticed.", "Good work. The others stand up straighter.", "Perfect. Nobody will believe you."][S.stars]}</p>` : ""}${foot}` };
}
function resultScreen() {
  const n = node(S), c = n.choices[S.pick], r = S.res;
  return { pic: n.pic, snow: n.snow, html: `${head(r.ok === false ? "Well, that happened" : r.ok ? "Well done" : c.t)}<p>${esc(r.x)}</p>${chips(r.log)}<div class="acts">${btn("Go on", "after", "main")}</div>` };
}
function backScreen() { const b = BACK[S.bad]; return { pic: b.pic, html: `${head(b.h)}<p>${esc(b.x(S))}</p><div class="acts">${btn("Back to the last camp", "fallback", "main")}</div>` }; }
function mapScreen() {
  const n = node(S), rs = n.routes || [];
  return { map: true, html: `<p class="where">${esc(n.place)} · ${n.alt.toLocaleString("en-GB")} m</p>${head(rs.length > 1 ? "Which way?" : "Onwards")}<div class="choices routes">${rs.map((r, i) => { const m = NODES[r.to], d = m.daysFrom && S.at in m.daysFrom ? m.daysFrom[S.at] : m.days || 0; return `<button type="button" data-act="route" data-v="${i}"><span><b class="tagl r${i}">${"AB"[i]}</b> ${esc(r.t)}</span><span class="meta"><span>${esc(r.hint)}</span></span><span class="meta"><span>${esc(r.ask)}</span><b>${d === 0 ? "same day" : d === 1 ? "1 day" : d + " days"}</b></span></button>`; }).join("")}</div>${n.camp ? orderBox() : ""}<div class="acts">${n.camp ? btn("Back to camp", "to-camp", "quiet") : ""}</div>` };
}
function travelScreen() { return { map: true, html: `${head(NODES[S.to].place)}<p class="dim">${esc((node(S).routes || []).find(r => r.to === S.to)?.t || "Onwards and upwards")}.</p><div class="acts">${btn("Hurry up", "hurry", "quiet")}</div>` }; }
function endScreen() {
  const e = ENDINGS[S.end], names = Object.keys(ENDINGS), up = S.path.includes("crack"), v = verdict(S), r = score(S), best = Math.max(r.sum, store.get(BEST) || 0);
  return { end: true, html: `<p class="where">The end</p>${head(e.title)}<p class="verdict ${v[0]}">${v[1]}</p>
    <section class="box rank"><p class="stars5" role="img" aria-label="${r.stars} of 5 stars">${"★".repeat(r.stars)}<span>${"★".repeat(5 - r.stars)}</span></p><p><b class="big">${r.sum}</b> points<br><b class="gold">${r.rank}</b></p><p class="dim">${S.record ? "Your best climb so far." : `Your best so far: ${best}.`}</p></section>
    ${paras(e.p(S))}
    <section class="box"><h3>How it adds up</h3><ul class="sum">${r.rows.map(q => `<li><span>${q[0]}</span><b class="${q[1] < 0 ? "lo" : ""}">${q[1] < 0 ? "−" : ""}${Math.abs(q[1])}</b></li>`).join("")}</ul>
    <h4>Endings: ${found.length} of ${names.length}</h4><ul class="chips">${names.map(k => `<li class="${found.includes(k) ? "good" : ""}">${found.includes(k) ? ENDINGS[k].title : "?"}</li>`).join("")}</ul></section>
    <div class="acts">${btn("Climb again", "restart", "main")}${btn("Copy my result", "share")}${calm ? "" : btn("Watch the ending again", "cine-again")}${up ? btn("Back to the Crack, choose again", "recrack", "quiet") : ""}</div>` };
}
function playScreen() { const P = PLAY[game.kind]; return { play: true, html: `${head(P.name)}<p>${P.how}</p>${game.on ? "" : `<div class="acts">${btn("Start", "play-start", "main")}${btn("Skip it and just roll", "play-skip", "quiet")}</div>`}${game.on ? `<div class="pads">${P.keys === 2 ? `<button type="button" data-pad="left" aria-label="Left">◀</button><button type="button" data-pad="right" aria-label="Right">▶</button>` : `<button type="button" data-pad="go">${P.go}</button>`}</div><p class="dim">${P.keys === 2 ? "Arrow keys work too." : "Space bar works too."}</p>` : ""}` }; }

/* ---------- overlay: diary and help ---------- */
function overlayHtml() {
  if (overlay === "diary") { const got = Object.values(NODES).flatMap(n => n.pages).filter(p => p.diary && S && S.diary.includes(p.diary + p.p[0].slice(0, 8))); return `<div class="sheet" role="dialog" aria-modal="true" aria-label="Diary">${head("The diary of Glires")}${got.length ? got.map(p => `<div class="diary"><p class="date">${p.diary}</p>${paras(p.p)}</div>`).join("") : "<p>It is a thousand years old and Beaumont will not let you read ahead. The pages turn up as you walk his path.</p>"}<div class="acts">${btn("Close", "close", "main")}</div></div>`; }
  if (overlay === "help") return `<div class="sheet" role="dialog" aria-modal="true" aria-label="How it works">${head("How it works")}<ul class="help"><li><b>Get to the Crack</b> with days to spare. The Bishop moves when they run out, and it takes six to get home.</li><li><b>Fatigue.</b> Each mouse has his own. From 3 it costs him 1 on every roll, from 5 it costs 3, and from 7 it costs 5. At 8 he drops, and the others carry him back to the last camp. Tents, fires and music take it off. Thin air, high up, puts it on.</li><li><b>Playable sections.</b> A perfect go is +8 on the roll and a good one +4. A shaky go is −2 and a disaster is −5. You can always roll without playing.</li><li><b>Climbing order.</b> The front mouse usually does nimble and clever things. The back mouse holds the rope. The front one tires faster, so take turns.</li><li><b>Rolls.</b> A twenty-sided die plus skill, gear and packs. The number on each choice is your chance.</li><li><b>Food.</b> One a day. With none, everyone gets 2 more fatigue.</li><li><b>Rope.</b> Hard ground wears strands off it. At nothing, you all fall.</li><li><b>Weight.</b> Light packs help you climb. Heavy ones wear you out.</li></ul><div class="acts">${btn("Close", "close", "main")}</div></div>`;
  return "";
}

/* ---------- drawing a screen ---------- */
let scr = { pic: "title" };
function draw(keep) {
  scr = view === "title" ? titleScreen() : view === "prologue" ? prologue() : view === "hero" ? heroScreen() : game ? playScreen()
    : { outfit, camp: campScreen, story, roll: rollScreen, result: resultScreen, back: backScreen, map: mapScreen, travel: travelScreen, end: endScreen }[S.phase]();
  const panel = $("#panel"), top = panel.scrollTop, y = scrollY;
  panel.innerHTML = scr.html; $("#hud").innerHTML = hud(); $("#over").innerHTML = overlayHtml(); $("#over").hidden = !overlay;
  document.body.className = view + (S && view === "game" ? " p-" + (game ? "play" : S.phase) : ""); $("#mute").textContent = MUTE ? "Sound off" : "Sound on"; $("#mute").setAttribute("aria-pressed", String(!MUTE)); $("#diary").hidden = !(S && view === "game");
  const cv = $("#cv"); cv.height = scr.map ? VIEW_H : H; cv.setAttribute("aria-label", scr.map ? "Map of the mountains" : "Pixel picture: " + (S && view === "game" ? node(S).place : TITLE));
  if (keep) { panel.scrollTop = top; scrollTo(0, y); } else { panel.scrollTop = 0; scrollTo(0, 0); const h = $("#panel h2"); if (h && document.activeElement !== document.body) h.focus({ preventScroll: true }); }
  if (overlay) $("#over button")?.focus();
  save(); frame(true);
}

/* ---------- the picture ---------- */
let t0 = performance.now(), lastT = 0, SKYV = { w: W, h: H };
function frame(once) {
  const cv = $("#cv"), g = cv.getContext("2d"), t = (performance.now() - t0) / 1000, dt = Math.min(.05, t - lastT);
  if (cine && !once) { cineFrame(dt); lastT = t; return; }
  g.imageSmoothingEnabled = false;
  if (game) { if (game.on && !once && !game.over) game.m.tick(dt); game.m.draw(g, t); if (game.over) { const s = game.m.stars, a = ["Disaster", "Shaky", "Good work", "Perfect"][s], b = (GAME[s] > 0 ? "+" : "-") + Math.abs(GAME[s]), c = s > 1 ? "#ffd25a" : "#ff7a5c"; R(g, "#140f1e", 0, 52, W, 66); R(g, c, 0, 52, W, 2); R(g, c, 0, 116, W, 2); text(g, a, (W - textW(a, 3)) / 2 | 0, 62, "#fff6dc", 3); text(g, b, (W - textW(b, 3)) / 2 | 0, 90, c, 3); } if (game.m.done && !game.over) endPlay(); }
  else if (scr.map) {
    const v = S.phase === "travel" ? { at: S.at, to: S.to, f: map.f } : { at: S.at, routes: node(S).routes, pick: map.pick };
    if (S.phase === "travel" && !once) { map.f += dt / (fast ? .3 : map.secs); if (map.f >= 1) { arrive(); return; } }
    const y = v.to ? along(trail(v.at, v.to), Math.min(1, map.f))[1] : SPOT[S.at][1], goal = Math.max(0, Math.min(MAP_H - VIEW_H, y - (v.to ? 110 : 134)));
    map.cam = map.cam == null ? goal : map.cam + (goal - map.cam) * Math.min(1, dt * 4);
    const ahead = v.to ? Math.min(SPOT[v.to][1], y) : Math.min(...(v.routes || []).map(r => SPOT[r.to][1]), y); map.fog = map.fog == null ? ahead - 16 : map.fog + (ahead - 16 - map.fog) * Math.min(1, dt * 2);
    paintMap(g, calm ? 1 : t, S, { ...v, cam: map.cam, fog: map.fog });
  } else if (scr.end) { SKYV.g = g; chart(SKYV, 1, calm ? 1.3 : t, S, S.end); }
  else {
    paint(g, scr.pic, calm ? 1.3 : t, S && view === "game" ? S : null, { snow: scr.snow });
    if (view === "title") { text(g, "The path of Glires", 53, 9, "#fff6dc", 2, "#3a1f4c"); text(g, "Stormy’s peak", 85, 28, "#ffd25a", 2, "#3a1f4c"); }
  }
  lastT = t;
}
let lastFrame = 0;
function loop(ms) { if (ms - lastFrame > (cine || game && game.on || S && S.phase === "travel" ? 0 : 70)) { lastFrame = ms; if (!document.hidden) { if (!(calm && !game && !scr.map)) frame(); } } requestAnimationFrame(loop); }

/* ---------- flow ---------- */
function go(phase) { S.phase = phase; draw(); }
function check(next) { const bad = trouble(S); if (bad === "beacon") return finish("beacon"); if (bad) { S.bad = bad; return go("back"); } next(); }
function finish(e) { S.end = e; if (!found.includes(e)) { found.push(e); store.set(FOUND, found); } const n = score(S).sum; S.record = n > (store.get(BEST) || 0); if (S.record) store.set(BEST, n); go("end"); cineStart(e); }
function startTravel(to) { S.to = to; S.phase = "travel"; const pts = trail(S.at, to), len = pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0); map = { ...map, f: 0, secs: calm ? .2 : Math.max(1.6, Math.min(4, len / 24)) }; fast = false; draw(); }
function arrive() { const to = S.to; S.log = travel(S, to); S.back = null; map = { cam: map.cam, fog: map.fog }; sfx("page"); check(() => { noteDiary(); draw(); }); }
function noteDiary() { const p = node(S).pages[S.page]; if (p && p.diary) { const k = p.diary + p.p[0].slice(0, 8); if (!S.diary.includes(k)) S.diary.push(k); } }
function settle(x, ok, f, who) { S.res = { x: told(x), ok, log: apply(S, f, who) }; S.seen[S.at] = 1; S.log = null; say(S.res.x); go("result"); }
function endPlay() { game.over = true; S.stars = game.m.stars; if (S.stars === 3) S.perfect = (S.perfect || 0) + 1; save(); sfx(S.stars > 1 ? "win" : "lose"); setTimeout(() => { game = null; draw(); }, 1500); }
function rollDie(twice) {
  const c = node(S).choices[S.pick]; let n = d20(); if (twice) { S.power = 0; n = Math.max(n, d20()); }
  const done = () => { S.roll = { n, ok: good(n, total(parts(S, c, S.stars)), c.d) }; sfx(S.roll.ok ? "win" : "lose"); rolling = false; draw(true); };
  sfx("dice"); if (calm) return done(); rolling = true; const die = $("#die"); let i = 0; die.classList.add("spin"); $$("#panel button").forEach(b => b.disabled = true); const iv = setInterval(() => { die.textContent = d20(); if (++i > 9) { clearInterval(iv); done(); } }, 60);
}
let rolling = false;

const acts = {
  begin() { view = "prologue"; pro = 0; S = null; draw(); },
  resume() { S = store.get(RUN); map = {}; game = null; view = "game"; if (S.phase === "travel") { map = {}; return startTravel(S.to); } draw(); },
  "pro-next"() { if (++pro >= PROLOGUE.length) view = "hero"; draw(); },
  "pro-skip"() { view = "hero"; draw(); },
  hero(v) { pickHero = v; draw(true); },
  "hero-go"() { S = newGame(pickHero); view = "game"; map = {}; draw(); },
  "outfit-go"() { go("story"); },
  page() { S.page++; noteDiary(); draw(); }, "page-last"() { S.page = node(S).pages.length - 1; draw(); },
  pick(v) { const c = node(S).choices[+v]; if (!c || !open(S, c)) return; S.pick = +v; S.roll = null; S.stars = null; S.log = null; if (c.end) return finish(c.end); if (c.go) return settle(c.go.x, null, c.go.f, null); go("roll"); },
  unpick() { go("story"); },
  play() { const c = node(S).choices[S.pick]; game = { kind: c.play, on: false, m: makePlay(c.play, roller(S, c), S, Date.now() & 0xffff) }; draw(); },
  "play-start"() { game.on = true; draw(); $("#panel [data-pad]")?.focus({ preventScroll: true }); },
  "play-skip"() { game = null; draw(); if (!S.roll && !rolling) rollDie(false); },
  roll() { if (!rolling && !S.roll) rollDie(false); }, roll2() { if (!rolling && !S.roll && S.power) rollDie(true); },
  d8() { const c = node(S).choices[S.pick]; S.power = 0; S.roll.plus = 1 + Math.floor(Math.random() * 8); S.roll.ok = S.roll.n + S.roll.plus + total(parts(S, c, S.stars)) >= c.d; sfx(S.roll.ok ? "win" : "lose"); draw(true); },
  fate() { S.items = S.items.filter(i => i !== "dice"); S.roll = null; rollDie(false); },
  shield() { const c = node(S).choices[S.pick], keep = c.lose.f && c.lose.f.set; S.items = S.items.filter(i => i !== "shield"); S.res = { x: "It should have been much worse. There is a noise like a dropped kitchen, and then you are all sitting in a heap, counting paws, and the shield is in two halves. The cheese on it was your favourite part.", ok: null, log: [["lose", "shield"]] }; Object.assign(S.set, keep || {}); S.seen[S.at] = 1; go("result"); },
  accept() { const c = node(S).choices[S.pick], o = S.roll.ok ? c.win : c.lose; settle(o.x, S.roll.ok, o.f, roller(S, c)); },
  after() { check(() => { const n = node(S); if (n.start) return go("map"); if (n.camp) { enterCamp(S); S.back = null; return draw(); } if (n.next) return startTravel(n.next); go("map"); }); },
  fallback() { const text = BACK[S.bad].x(S); fallBack(S); S.back = text; map = {}; if (S.days <= 0) return finish("beacon"); if (S.camp === "gate") { S.phase = "map"; } draw(); },
  "to-map"() { go("map"); }, "to-camp"() { go(node(S).start ? "outfit" : "camp"); },
  route(v) { const r = node(S).routes[+v]; if (r) startTravel(r.to); }, hurry() { fast = true; },
  up(v) { swap(+v, +v - 1); }, down(v) { swap(+v, +v + 1); },
  take(v) { if (load(S) + ITEMS[v].w <= room(S)) S.items.push(v); draw(true); }, leave(v) { S.items = S.items.filter(i => i !== v); draw(true); },
  "food+"() { S.food++; draw(true); }, "food-"() { S.fed = Math.max(S.fed || 0, S.food); S.food--; draw(true); },
  lay(v) { S.power = 0; tire(S, v, -5); sfx("win"); draw(true); }, red(v) { S.items = S.items.filter(i => i !== "red"); tire(S, v, -4); sfx("win"); draw(true); },
  rest() { S.back = null; const l = restDay(S); check(() => { S.note = [["a whole day off", 2]]; draw(true); say("You rest a day. " + S.days + " days left."); }); },
  restart() { S = null; store.del(RUN); view = "hero"; draw(); }, recrack() { S.phase = "story"; S.page = node(S).pages.length - 1; S.end = null; draw(); },
  "cine-skip"() { cineStop(); }, "cine-again"() { cineStart(S.end); },
  share() { let shown = false; const r = score(S), s = `${TITLE}\n${ENDINGS[S.end].title}, led by ${HEROES[S.hero].name}\n${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)} ${r.sum} points: ${r.rank}\n${location.href.split(/[?#]/)[0]}`, b = $('[data-act="share"]'), ok = () => { shown = true; b.textContent = "Copied"; say("Your result is copied."); }, no = () => { if (shown || !b.isConnected) return; shown = true; const p = document.createElement("textarea"); p.value = s; p.readOnly = true; p.rows = 5; p.setAttribute("aria-label", "Your result, to copy"); b.replaceWith(p); p.focus(); p.select(); }; try { navigator.clipboard.writeText(s).then(ok, no); setTimeout(no, 900); } catch (e) { no(); } },
  close() { overlay = null; draw(true); }, diary() { overlay = "diary"; draw(true); }, help() { overlay = "help"; draw(true); }, home() { game = null; view = "title"; draw(); },
  mute() { MUTE = !MUTE; try { localStorage.setItem("glires-mute", MUTE ? "1" : "0"); } catch (e) {} draw(true); }
};
function swap(a, b) { if (b < 0 || b > 2) return; [S.order[a], S.order[b]] = [S.order[b], S.order[a]]; draw(true); $(`[data-act="${b < a ? "up" : "down"}"][data-v="${b}"]:not(:disabled)`)?.focus({ preventScroll: true }); }

document.addEventListener("click", e => { const b = e.target.closest("[data-act]"); if (!b || b.disabled) return; const a = acts[b.dataset.act]; if (!a) return; if (b.dataset.act !== "mute") sfx("tap"); a(b.dataset.v); });
/* skill moments: hold or tap, by finger, mouse or key */
const press = s => game && game.on && game.m.press(s === "go" ? null : s), release = s => game && game.m.release(s === "go" ? null : s);
document.addEventListener("pointerdown", e => { if (!game || !game.on) return; const p = e.target.closest("[data-pad]"), cv = e.target.closest("#cv"); if (!p && !cv) return; e.preventDefault(); if (p) return press(p.dataset.pad); const r = $("#cv").getBoundingClientRect(); press(PLAY[game.kind].keys === 1 ? "go" : e.clientX < r.left + r.width / 2 ? "left" : "right"); });
for (const n of ["pointerup", "pointercancel", "blur"]) window.addEventListener(n, () => release());
const KEYS = { ArrowLeft: "left", a: "left", ArrowRight: "right", d: "right", " ": "go", ArrowUp: "go", Enter: "go" };
document.addEventListener("keydown", e => {
  if (cine) { if (e.key === "Escape") cineStop(); if (e.key === "Tab") e.preventDefault(); return; }
  if (game && game.on) { const k = KEYS[e.key]; if (k) { e.preventDefault(); if (!e.repeat && (PLAY[game.kind].keys === 1 || k !== "go")) press(k); } return; }
  if (overlay && e.key === "Escape") return acts.close();
  if (/^[1-5]$/.test(e.key) && !overlay) { const b = $$("#panel .choices button")[+e.key - 1]; if (b) b.click(); }
});
document.addEventListener("keyup", e => { const k = KEYS[e.key]; if (game && game.on && k) release(k); });
document.addEventListener("pointerover", e => { const b = e.target.closest('[data-act="route"]'); map.pick = b ? +b.dataset.v : null; });

loadArt().then(() => { draw(); requestAnimationFrame(loop); });
