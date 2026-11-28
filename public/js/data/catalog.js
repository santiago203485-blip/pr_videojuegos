/* Flat mission catalog shared by the browser and the server.
   The server imports this file to validate progress and compute XP, so
   the rules here are the single source of truth. */
import { TIME } from "./story-time.js";
import { ZOMBIE } from "./story-zombie.js";

export const WORLDS = { time: TIME, zombie: ZOMBIE };
export const MISSIONS = [];
export const BY_ID = {};

for (const w of Object.values(WORLDS)) {
  let idx = 0;
  w.chapters.forEach((ch, ci) => {
    ch.missions.forEach((m, mi) => {
      const flat = { ...m, world: w.id, chapter: ch.id, chapterIdx: ci, idxInChapter: mi, idx: idx++, n: m.quiz.n };
      MISSIONS.push(flat);
      BY_ID[m.id] = flat;
    });
  });
}

export const worldMissions = world => MISSIONS.filter(m => m.world === world);

/** previous mission in the same world (null for the first one) */
export function prevMission(id) {
  const m = BY_ID[id];
  if (!m || m.idx === 0) return null;
  return worldMissions(m.world)[m.idx - 1];
}
export function isUnlocked(missions, id) {
  const p = prevMission(id);
  return !p || !!(missions && missions[p.id] && missions[p.id].stars > 0);
}
/** bosses fall when this many answers are right */
export const bossHp = n => Math.ceil(n * 0.75);
export const passMark = n => Math.ceil(n * 0.6);
export function starsFor(correct, answered) {
  if (!answered) return 0;
  const pct = correct / answered;
  return pct >= 0.9 ? 3 : pct >= 0.75 ? 2 : 1;
}
/** returns { passed, stars, xp } for a finished attempt */
export function scoreAttempt(id, correct, answered) {
  const m = BY_ID[id];
  if (!m) return null;
  const need = m.boss ? bossHp(m.n) : passMark(m.n);
  const passed = correct >= need && answered <= m.n + 0 && correct <= answered;
  const stars = passed ? starsFor(correct, answered) : 0;
  const xp = passed ? correct * 10 + stars * 20 + (m.boss ? 50 : 0) + (m.final ? 100 : 0) : correct * 2;
  return { passed, stars, xp };
}
export const STREET_XP = 5;
export const STREET_DAILY_CAP = 60; // street cures that give XP per day
