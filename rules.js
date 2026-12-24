/* The rules, with no drawing in them. S is the whole saved game. */

const MAX = 8, ROPE_MAX = 4, DAYS = 20;
const GAME = [-5, -2, 4, 8], AIR = 3300;
const START_PACK = ["tent", "lantern", "lute"];

function newGame(hero) {
  const order = ["adrien", "beaumont", "tete"];
  return { v: 1, hero, order, fat: { adrien: 1, beaumont: 1, tete: 1 }, items: START_PACK.slice(), food: 5, rope: 3, days: DAYS, power: 1,
    at: "gate", camp: "gate", path: ["gate"], set: {}, seen: {}, diary: [], falls: 0, phase: "outfit", page: 0, note: [] };
}
const node = S => NODES[S.at];
const load = S => 3 + S.food + S.items.reduce((n, i) => n + ITEMS[i].w, 0);
const room = S => 24 + (S.hero === "tete" ? 4 : 0);
function burden(S) { const e = S.hero === "tete" ? 4 : 0, l = load(S); return l <= 13 + e ? "light" : l <= 19 + e ? "steady" : "heavy"; }
const roller = (S, c) => { const w = c.who || (c.k === "heart" ? "main" : c.k === "strong" ? "last" : "first"); return w === "first" ? S.order[0] : w === "last" ? S.order[2] : w === "main" ? S.hero : w; };
const weary = f => f >= 7 ? -5 : f >= 5 ? -3 : f >= 3 ? -1 : 0;

function open(S, c) {
  if (c.only && c.only !== S.hero) return false;
  if (c.need && !has(S, c.need)) return false;
  return !(c.needFood && S.food < c.needFood);
}
/* Everything that is added to the d20, with its reason. stars: 0 to 3 if the playable section was played, else null. */
function parts(S, c, stars = null) {
  const w = roller(S, c), p = [[SKILLS[c.k], HEROES[w].skill[c.k]]], add = (t, n) => n && p.push([t, n]);
  if (w === S.hero) add("leader", 1);
  if (c.tag === "rock" && has(S, "pitons")) add("pitons", 2);
  if (c.tag === "ice" && has(S, "crampons")) add("crampons", 2);
  if (c.tag === "ice" && has(S, "goggles")) add("goggles", 1);
  if (c.tag === "dark" && has(S, "lantern")) add("lantern", 2);
  if (c.k === "heart" && has(S, "adored")) add("necklace", 3);
  if (has(S, "helm") && w === S.order[2] && c.k !== "heart") add("helmet", 2);
  if (c.k === "nimble" || c.k === "strong") add(burden(S) + " packs", { light: 1, steady: 0, heavy: -1 }[burden(S)]);
  const n = NODES[S.at]; if (n.bonus) add(n.bonusText, n.bonus(S));
  add(TIRED[S.fat[w]].toLowerCase(), weary(S.fat[w]));
  if (S.hero === "beaumont" && w !== S.hero) add("Beaumont’s singing", 1);
  if (stars != null) add(["a disaster", "a shaky go", "good work", "a perfect go"][stars], GAME[stars]);
  return p;
}
const total = p => p.reduce((n, q) => n + q[1], 0);
const chance = (S, c, stars) => Math.max(5, Math.min(95, (21 - (c.d - total(parts(S, c, stars)))) * 5));
const d20 = (rnd = Math.random) => 1 + Math.floor(rnd() * 20);
const good = (n, bonus, d) => n === 20 || (n !== 1 && n + bonus >= d);

const tire = (S, w, n) => { S.fat[w] = Math.max(0, Math.min(MAX, S.fat[w] + n)); };
function day(S, walking, log) {
  S.days--; log.push(["day", -1]);
  if (S.food > 0) { S.food--; log.push(["food", -1]); } else { S.order.forEach(w => tire(S, w, 2)); log.push(["No supper: everyone", 2]); }
  if (!walking) return;
  const heavy = burden(S) === "heavy";
  S.order.forEach((w, i) => tire(S, w, 1 + (heavy ? 1 : 0) + (i === 0 && S.hero !== "adrien" ? 1 : 0)));
  log.push([heavy ? "Heavy packs: everyone" : "Walking: everyone", heavy ? 2 : 1]);
  if (S.hero !== "adrien") log.push(["breaking trail: " + HEROES[S.order[0]].name, 1]);
}
function apply(S, f = {}, who) {
  const log = [];
  if (f.all) { S.order.forEach(w => tire(S, w, f.all)); log.push(["everyone", f.all]); }
  if (f.who && who) { tire(S, who, f.who); log.push([HEROES[who].name, f.who]); }
  if (f.food) { const b = S.food; S.food = Math.max(0, S.food + f.food); if (S.food !== b) log.push(["food", S.food - b]); }
  if (f.rope) { const b = S.rope; S.rope = Math.max(0, Math.min(ROPE_MAX, S.rope + f.rope)); if (S.rope !== b) log.push(["rope", S.rope - b]); }
  (f.get || []).forEach(i => { if (!has(S, i)) { S.items.push(i); log.push(["get", i]); } });
  (f.lose || []).forEach(i => { if (has(S, i)) { S.items = S.items.filter(q => q !== i); log.push(["lose", i]); } });
  Object.assign(S.set, f.set || {});
  for (let i = 0; i < (f.day || 0); i++) day(S, false, log);
  if (S.rope <= 0 && has(S, "spare")) { S.items = S.items.filter(q => q !== "spare"); S.rope = 3; log.push(["spare", 1]); }
  return log;
}
/* What, if anything, has gone wrong: out of days, out of rope, or a mouse who cannot go on. */
function trouble(S) {
  if (S.days <= 0) return "beacon";
  if (S.rope <= 0) return "rope";
  S.down = S.order.find(w => S.fat[w] >= MAX);
  return S.down ? "tired" : null;
}
function fallBack(S) {
  S.falls++; S.days -= 2; S.order.forEach(w => { S.fat[w] = Math.min(S.fat[w], w === S.down ? 4 : 3); });
  S.rope = Math.max(S.rope, 2); S.food = Math.max(S.food, 2); S.power = 1;
  S.at = S.camp; S.path = S.path.slice(0, S.path.lastIndexOf(S.camp) + 1); S.phase = "camp"; S.note = [];
}
function travel(S, to) {
  const n = NODES[to], log = [], days = n.daysFrom && S.at in n.daysFrom ? n.daysFrom[S.at] : n.days || 0;
  for (let i = 0; i < days; i++) day(S, true, log);
  if (days && n.alt >= AIR) { S.order.forEach(w => tire(S, w, 1)); log.push(["thin air: everyone", 1]); }
  S.at = to; S.path.push(to); S.phase = "story"; S.page = 0;
  return log;
}
/* A night at camp: how much fatigue comes off, and why. */
function night(S) {
  const n = NODES[S.at], p = [];
  if (n.warm) p.push(["a roof and a fire", 3]);
  else { if (has(S, "tent")) p.push(["tent", 1]); else if (n.snow) p.push(["no tent in the snow", -1]); if (n.snow && has(S, "stove")) p.push(["stove", 1]); }
  if (has(S, "lute")) p.push(["the lute", 1]);
  if (S.hero === "beaumont") p.push(["Beaumont’s songs", 1]);
  return p;
}
function enterCamp(S) {
  S.camp = S.at; S.power = 1; S.phase = "camp"; S.fed = 0;
  S.note = night(S); const n = Math.max(0, total(S.note)); S.order.forEach(w => tire(S, w, -n));
}
function restDay(S) { const log = []; day(S, false, log); S.order.forEach(w => tire(S, w, -2)); return log; }
/* The score on the last page, line by line. */
const RANKS = [[1000, "Legend of the peak"], [800, "Master climber"], [600, "Steady paws"], [350, "Cold, late and alive"], [-1e9, "Lost in the snow"]];
function score(S) {
  const d = Math.max(0, S.days), e = { together: 350, first: 300, home: d >= 6 ? 350 : 200, stay: 150, beacon: 0 }[S.end];
  const rows = [["The ending", e], [d + (d === 1 ? " day" : " days") + " left", d * 40], [S.diary.length + " diary pages", S.diary.length * 40], [(S.perfect || 0) + " perfect goes", (S.perfect || 0) * 80], [S.falls + (S.falls === 1 ? " trip" : " trips") + " back to camp", S.falls * -80]].filter((q, i) => !i || q[1]);
  const sum = Math.max(0, total(rows)), i = RANKS.findIndex(q => sum >= q[0]); return { rows, sum, rank: RANKS[i][1], stars: 5 - i };
}
function verdict(S) {
  const ok = S.days >= 6;
  if (S.end === "beacon") return ["no", "The war has started. You ran out of days."];
  if (S.end === "stay") return ["mid", "You found peace. The war came without you."];
  if (S.end === "home") return ok ? ["ok", "You saw the Crack, and you will be home in time."] : ["mid", "You saw the Crack, but the war will be home before you."];
  return ok ? ["ok", "You reached the Crack, with time to stop the war."] : ["mid", "You reached the Crack, but the war is starting behind you."];
}
