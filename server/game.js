/* Game rules on the server: progress, XP, streaks and ranking. The mission
   catalog is the same file the browser uses. */
import { BY_ID, scoreAttempt, STREET_XP, STREET_DAILY_CAP } from "../public/js/data/catalog.js";
import { VERBS } from "../public/js/data/verbs.js";
import { FOODS, WEAPONS, KEYS, CONTAINERS, rollLoot } from "../public/js/data/items.js";
import "../public/js/data/interiors.js"; // registers every container

export const today = () => new Date().toISOString().slice(0, 10);
const yesterday = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10);

export function blankUser(id, username, displayName, passHash) {
  return {
    _id: id, username, displayName, passHash, avatar: 0, outfit: "normal",
    missions: {}, verbs: {}, skills: {}, seen: [],
    xpTime: 0, xpZombie: 0, xpStreet: 0, xpTotal: 0, stars: 0,
    streak: { days: 0, last: "" }, street: { day: "", count: 0 },
    inventory: {}, weapons: ["punos"], equipped: "punos", looted: {}, buffs: {},
    createdAt: new Date(), lastSeen: new Date(),
  };
}
export function touchStreak(u) {
  const d = today();
  const s = u.streak || { days: 0, last: "" };
  if (s.last === d) return;
  s.days = s.last === yesterday() ? s.days + 1 : 1;
  s.last = d;
  u.streak = s;
}
function recount(u) {
  let time = 0, zombie = 0, stars = 0;
  for (const [id, r] of Object.entries(u.missions || {})) {
    const m = BY_ID[id]; if (!m) continue;
    if (m.world === "time") time += r.xp || 0; else zombie += r.xp || 0;
    stars += r.stars || 0;
  }
  u.xpTime = time; u.xpZombie = zombie; u.stars = stars;
  u.xpTotal = time + zombie + (u.xpStreet || 0);
}
export function applyMission(u, body) {
  const m = BY_ID[body.missionId];
  if (!m) throw Object.assign(new Error("Misión desconocida"), { status: 400 });
  const correct = Math.max(0, Math.floor(+body.correct || 0));
  const answered = Math.max(0, Math.floor(+body.answered || 0));
  if (answered > m.n || correct > answered) throw Object.assign(new Error("Resultado inválido"), { status: 400 });
  const res = scoreAttempt(m.id, correct, answered);
  const prev = u.missions[m.id] || { stars: 0, best: 0, xp: 0, attempts: 0 };
  const rec = { ...prev, attempts: (prev.attempts || 0) + 1, last: new Date() };
  const gained = Math.max(0, res.xp - (prev.xp || 0));
  if (res.xp > (prev.xp || 0)) rec.xp = res.xp;
  if (res.stars > (prev.stars || 0)) rec.stars = res.stars;
  if (correct > (prev.best || 0)) rec.best = correct;
  if (res.passed && !prev.done) rec.done = new Date();
  u.missions[m.id] = rec;
  // verb mastery and skill stats (only known verbs / skills)
  for (const [b, ok] of Object.entries(body.verbs || {}).slice(0, 40)) {
    if (!VERBS[b]) continue;
    const v = u.verbs[b] || { ok: 0, bad: 0 };
    if (ok) v.ok++; else v.bad++;
    u.verbs[b] = v;
  }
  for (const k of ["R", "W", "L", "S"]) {
    const s = body.skills && body.skills[k];
    if (!Array.isArray(s)) continue;
    const ok = Math.max(0, Math.min(40, +s[0] || 0)), n = Math.max(ok, Math.min(40, +s[1] || 0));
    const cur = u.skills[k] || { ok: 0, n: 0 };
    u.skills[k] = { ok: cur.ok + ok, n: cur.n + n };
  }
  touchStreak(u);
  recount(u);
  return { ...res, gained, best: rec.stars };
}

export function applyStreet(u, body) {
  const d = today();
  if (!u.street || u.street.day !== d) u.street = { day: d, count: 0 };
  let gained = 0;
  if (body.correct && u.street.count < STREET_DAILY_CAP) {
    const lucky = (u.buffs?.luckyUntil || 0) > Date.now();
    u.street.count++; gained = STREET_XP * (lucky ? 2 : 1); u.xpStreet = (u.xpStreet || 0) + gained;
  }
  const b = String(body.verb || "");
  if (VERBS[b]) { const v = u.verbs[b] || { ok: 0, bad: 0 }; body.correct ? v.ok++ : v.bad++; u.verbs[b] = v; }
  touchStreak(u);
  recount(u);
  return { gained, left: STREET_DAILY_CAP - u.street.count };
}

/* ---------- inventory ---------- */
const bad = (msg, status = 400) => Object.assign(new Error(msg), { status });
export function fixInventory(u) {
  u.inventory ||= {}; u.looted ||= {}; u.buffs ||= {};
  if (!Array.isArray(u.weapons) || !u.weapons.length) u.weapons = ["punos"];
  if (!u.weapons.includes("punos")) u.weapons.unshift("punos");
  if (!WEAPONS[u.equipped] || !u.weapons.includes(u.equipped)) u.equipped = u.weapons[u.weapons.length - 1];
}
/** open a container: once per day each one */
export function applyLoot(u, body) {
  fixInventory(u);
  const id = String(body.container || "");
  if (!CONTAINERS[id]) throw bad("Ese contenedor no existe");
  const need = CONTAINERS[id].needs; if (need && !u.inventory[need]) throw bad("Necesitas la llave para abrir esto");
  const d = today();
  if (u.looted[id] === d) return { items: [], empty: true };
  const owned = { ...u.inventory }; for (const w of u.weapons) owned[w] = 1;
  const items = rollLoot(id, d + u._id, owned) || [];
  for (const it of items) {
    if (WEAPONS[it]) { if (!u.weapons.includes(it)) { u.weapons.push(it); u.equipped = it; } }
    else if (KEYS[it]) u.inventory[it] = 1;
    else if (FOODS[it]) u.inventory[it] = Math.min(99, (u.inventory[it] || 0) + 1);
  }
  u.looted[id] = d;
  // forget old days so the record stays small
  for (const [k, v] of Object.entries(u.looted)) if (v !== d) delete u.looted[k];
  return { items };
}
export function applyUse(u, body) {
  fixInventory(u);
  const id = String(body.item || "");
  if (!FOODS[id]) throw bad("Ese objeto no se puede usar");
  if (!(u.inventory[id] > 0)) throw bad("No tienes ese objeto");
  u.inventory[id]--;
  if (!u.inventory[id]) delete u.inventory[id];
  if (id === "galleta") u.buffs.luckyUntil = Date.now() + FOODS.galleta.dur * 1000;
  return { used: id };
}
export function applyEquip(u, body) {
  fixInventory(u);
  const w = String(body.weapon || "");
  if (!WEAPONS[w] || !u.weapons.includes(w)) throw bad("No tienes esa arma");
  u.equipped = w;
  return { equipped: w };
}

/** what the browser receives about the player (never the password hash) */
export function publicUser(u) {
  fixInventory(u);
  const { passHash, ...rest } = u;
  return rest;
}
