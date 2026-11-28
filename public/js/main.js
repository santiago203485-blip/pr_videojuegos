/* =====================================================================
   VERB QUEST · app shell: login, world selection, the map, missions,
   street challenges, journal, ranking, profile and settings.
   ===================================================================== */
import { WORLDS, MISSIONS, BY_ID, worldMissions } from "./data/catalog.js";
import { LESSONS } from "./data/lessons.js";
import { VERBS, ALL } from "./data/verbs.js";
import { resolvePool } from "./questions.js";
import { World } from "./world.js";
import { CHARS, BG, drawChar, drawAvatar, AVATARS, preloadAvatars, avatarImg } from "./gfx.js";
import { $, $$, h, esc, modal, toast, dialogue, layer, portrait } from "./ui.js";
import { showLesson, showLessons } from "./lesson.js";
import { playCutscene } from "./cutscene.js";
import { runQuiz, quickChallenge, SKILL } from "./mission.js";
import { say, sfx, playMusic, stopMusic, getSettings, saveSettings, audioCtx, canListen } from "./audio.js";
import { FOODS, WEAPONS, WEAPON_ORDER, KEYS, itemInfo } from "./data/items.js";
import { interiorOf } from "./maps.js";
import { clockLabel, SEASONS, WEATHER } from "./env.js";

/* ---------------- API ---------------- */
async function api(path, body, method) {
  const r = await fetch("/api" + path, { method: method || (body ? "POST" : "GET"), headers: body ? { "content-type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined, credentials: "same-origin" });
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== "/auth/login") { showAuth(); throw new Error(data.error || "401"); }
  if (!r.ok) throw new Error(data.error || "Error de conexión");
  return data;
}

/* ---------------- state ---------------- */
let me = null, world = null, worldId = null, mapId = null, streetHearts = 3, busy = false, outside = null;
const buffs = {}; // power → time (seconds, performance clock) when it ends
const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
if (isTouch) document.body.classList.add("touch");
preloadAvatars();

const done = id => !!(me && me.missions[id] && me.missions[id].stars > 0);
const current = w => worldMissions(w).find(m => !done(m.id)) || null;
const unlockedChapter = w => { const c = current(w); return c ? c.chapterIdx : WORLDS[w].chapters.length; };
const pirateUnlocked = () => done("t11");
const avatarIdx = () => (me.avatar || 0) + (me.outfit === "pirata" && pirateUnlocked() ? 1 : 0);
const seen = k => me.seen.includes(k);
async function markSeen(k) { if (seen(k)) return; me.seen.push(k); try { const r = await api("/progress/seen", { key: k }); me = r.me; } catch {} }
const chapterOf = m => WORLDS[m.world].chapters[m.chapterIdx];
const todayUTC = () => new Date().toISOString().slice(0, 10);
const isLooted = id => !!(me && me.looted && me.looted[id] === todayUTC());
const nowS = () => performance.now() / 1000;
/** missions an NPC can give on this map (any order: everything is open) */
const missionsOf = id => MISSIONS.filter(m => m.world === worldId && (m.npc === id || m.quiz.boss === id) && (worldId === "zombie" || chapterOf(m).map === mapId));
const KEY_WHERE = { llave_armeria: "Búscala en la casa cerca del hospital.", llave_capitan: "Dicen que está en la Tienda de mapas.", escarabajo: "Busca en el Templo de Amón.", llave_torre: "Está guardada en el castillo.", tarjeta: "Revisa los Apartamentos de Neo City." };
const WEAPON_WHERE = { rama: "Laboratorio de TICO o la Panadería", bate: "Refugio de Ciudad Z", sarten: "Casa de los Parker (Ciudad Z)", espada: "Taberna pirata o Herrería", tirachinas: "Escuela de Ciudad Z", linterna: "Armería de la policía (necesita llave)", laser: "Nova Lab (Neo City)" };
const settingOf = m => m.world === "zombie" ? "zombie" : chapterOf(m).map;
const npcName = id => CHARS[id]?.name || id;
const worldStars = w => worldMissions(w).reduce((s, m) => s + (me.missions[m.id]?.stars || 0), 0);

/* ---------------- screens ---------------- */
function show(id) { $$(".screen").forEach(s => s.classList.toggle("hidden", s.id !== id)); }

/* ----- auth ----- */
let regAvatar = 0, authBgStop = null;
function showAuth() {
  if (world) { world.destroy(); world = null; }
  show("auth");
  $("#overlay").innerHTML = "";
  const row = $("#regAvatars");
  row.innerHTML = AVATARS.map(a => `<button type="button" class="av ${a.id === regAvatar ? "on" : ""}" data-av="${a.id}" title="${esc(a.name)}"><img src="/assets/avatars/a${a.id}-front.webp" alt="${esc(a.name)}"></button>`).join("");
  $$("[data-av]", row).forEach(b => b.onclick = () => { regAvatar = +b.dataset.av; $$(".av", row).forEach(x => x.classList.toggle("on", x === b)); });
  if (authBgStop) authBgStop();
  authBgStop = animateAuthBg();
}
function animateAuthBg() {
  const cv = $("#authBg"), ctx = cv.getContext("2d");
  let run = true, t = 0, last = performance.now();
  const z = Array.from({ length: 6 }, (_, i) => ({ x: Math.random(), sp: .02 + Math.random() * .03, d: i % 2 ? 1 : -1 }));
  const loop = now => {
    if (!run) return;
    const dt = (now - last) / 1000; last = now; t += dt;
    if ($("#auth").classList.contains("hidden")) { run = false; authBgStop = null; return; }
    {
      const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const half = W / 2;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, half, H); ctx.clip(); BG.lab(ctx, W, H, t); drawChar(ctx, "tico", half * .35, H * .8, { s: 2.4, t }); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(half, 0, half, H); ctx.clip(); BG.city_night(ctx, W, H, t);
      for (const q of z) { q.x += q.sp * dt * q.d * .3; if (q.x > 1.05) q.x = .5; if (q.x < .45) q.x = 1; drawChar(ctx, "zombie", q.x * W, H * .86, { s: 2, t: t + q.sp * 100, walk: true, face: q.d }); }
      ctx.fillStyle = "rgba(125,255,106,.08)"; ctx.fillRect(half, 0, half, H); ctx.restore();
      ctx.fillStyle = "#0008"; ctx.fillRect(half - 2, 0, 4, H);
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return () => { run = false; };
}
$$(".tab").forEach(b => b.onclick = () => {
  $$(".tab").forEach(x => x.classList.toggle("on", x === b));
  const reg = b.dataset.tab === "register";
  $("#authForm").classList.toggle("reg", reg);
  $("#authBtn").textContent = reg ? "Crear cuenta y jugar" : "Entrar";
  $("[name=password]").autocomplete = reg ? "new-password" : "current-password";
  $("#authErr").textContent = "";
});
$("#authForm").onsubmit = async e => {
  e.preventDefault();
  audioCtx();
  const f = new FormData(e.target);
  const reg = e.target.classList.contains("reg");
  $("#authErr").textContent = "";
  $("#authBtn").disabled = true;
  try {
    const body = { username: f.get("username"), password: f.get("password") };
    if (reg) Object.assign(body, { displayName: f.get("displayName"), avatar: regAvatar });
    const r = await api(reg ? "/auth/register" : "/auth/login", body);
    me = r.me;
    showHome();
    if (reg) toast(`¡Bienvenido, ${esc(me.displayName)}! Elige un camino para empezar.`);
  } catch (err) { $("#authErr").textContent = err.message; }
  $("#authBtn").disabled = false;
};

/* ----- home ----- */
function showHome() {
  if (world) { world.destroy(); world = null; }
  show("home");
  playMusic("menu");
  $("#meName").textContent = me.displayName;
  $("#meStats").textContent = `⭐ ${me.xpTotal} XP · 🌟 ${me.stars} estrellas`;
  const ma = $("#meAvatar"); portrait(ma, "player", avatarIdx());
  avatarImg(avatarIdx(), "front").onload = () => portrait(ma, "player", avatarIdx());
  $("#streak").textContent = me.streak?.days > 1 ? `🔥 ¡Racha de ${me.streak.days} días seguidos jugando!` : "🔥 Juega cada día para hacer una racha.";
  for (const card of $$(".world-card")) {
    const w = card.dataset.world, ms = worldMissions(w), d = ms.filter(m => done(m.id)).length;
    $(".bar i", card).style.width = (100 * d / ms.length) + "%";
    const c = current(w);
    $(".wc-prog", card).textContent = c ? `${d}/${ms.length} misiones · ${chapterOf(c).title}` : `¡Completado! ${worldStars(w)}/${ms.length * 3} estrellas`;
    drawWorldArt($(".wc-art", card), w);
    card.onclick = () => enterWorld(w);
  }
}
function drawWorldArt(cv, w) {
  const dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth || 400, H = cv.clientHeight || 210;
  cv.width = W * dpr; cv.height = H * dpr;
  const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (w === "time") {
    BG.lab(ctx, W, H, 1.2);
    drawChar(ctx, "tico", W * .2, H * .82, { s: 1.6, t: 1 });
    drawChar(ctx, "blackbeard", W * .42, H * .95, { s: 1.15, t: 2 });
    drawChar(ctx, "pharaoh", W * .56, H * .95, { s: 1.1, t: 3 });
    drawChar(ctx, "robin", W * .34, H * .97, { s: 1.5, t: 4 });
    drawChar(ctx, "nova", W * .5, H * 1.02, { s: 1.6, t: 5 });
  } else {
    BG.city_night(ctx, W, H, 1);
    ctx.fillStyle = "rgba(125,255,106,.12)"; ctx.fillRect(0, 0, W, H);
    drawChar(ctx, "zombie", W * .62, H * .95, { s: 1.6, t: 1, walk: true, face: -1 });
    drawChar(ctx, "zombie", W * .8, H * .92, { s: 1.4, t: 2, walk: true, face: -1 });
    drawChar(ctx, "vera", W * .18, H * .98, { s: 1.7, t: 3 });
    drawChar(ctx, "mia", W * .32, H * .99, { s: 1.7, t: 4 });
    drawChar(ctx, "max", W * .43, H * .99, { s: 1.6, t: 5 });
  }
}

/* ---------------- entering a world ---------------- */
async function enterWorld(w) {
  audioCtx();
  worldId = w; streetHearts = 3; outside = null;
  const W = WORLDS[w];
  if (!seen(w + ":prologue")) {
    stopMusic();
    await playCutscene(W.prologue, avatarIdx());
    await markSeen(w + ":prologue");
  }
  const c = current(w);
  const map = w === "zombie" ? "zombie" : (c ? chapterOf(c).map : "lab");
  loadMap(map);
  await checkStory();
}
function loadMap(id, spawn) {
  if (world) world.destroy();
  mapId = id;
  show("game");
  const m = worldId === "zombie" ? "zombie" : "time";
  playMusic(m);
  world = new World($("#world"), {
    mapId: id, avatar: avatarIdx(), spawn, buffs, weapon: () => me.equipped || "punos",
    hooks: {
      questNpc, npcVisible, onTalk, onInteract, onEnemy, npcMark, isLooted, interactLabel,
      gateOpen: () => true,
      enemyChapter: () => 99,
      clock: e => { $("#hudClock").textContent = clockLabel(e); },
      onDrive: on => { if (on && !seen("drive")) { markSeen("drive"); toast(isTouch ? "🚗 Mueve el dedo para conducir. Choca a los Olvidados para aturdirlos. Toca E para bajar." : "🚗 Conduce con WASD o flechas. Choca a los Olvidados para aturdirlos. E para bajar.", 5000); } },
      onStun: () => { if (!seen("stun")) { markSeen("stun"); toast(isTouch ? "💫 ¡Lo aturdiste! Tócalo (E) para curarlo y ganar XP." : "💫 ¡Lo aturdiste! Acércate y pulsa E para curarlo y ganar XP.", 4500); } },
      hint: t => { $("#hint").textContent = t ? (isTouch ? "Toca E: " : "E: ") + t : ""; $("#actBtn").style.opacity = t ? 1 : .5; },
      podHighlight: () => questNpc() === "pod",
    },
  });
  updateHud();
  if (!seen("help2")) { setTimeout(() => toast(isTouch ? "Desliza a la izquierda para moverte, toca a los personajes para hablar y usa ⚔️ para aturdir enemigos. 🎒 es tu mochila." : "Muévete con WASD o flechas. E: hablar o abrir. F: atacar con tu arma. I: mochila. Sigue la flecha amarilla.", 6500), 600); markSeen("help2"); }
  if (id.startsWith("in:") && !seen("loot")) { setTimeout(() => toast("✨ Busca en los muebles que brillan: neveras, armarios, cofres... ¡Hay comida con poderes y armas!", 5000), 500); markSeen("loot"); }
}
function questNpc() {
  const c = current(worldId);
  if (!c) return null;
  if (worldId === "time" && chapterOf(c).map !== mapId) return "pod";
  return c.npc;
}
function npcMark(id) {
  const pend = missionsOf(id).filter(m => !done(m.id));
  if (!pend.length) return null;
  return CHARS[id]?.boss || pend.some(m => m.quiz.boss === id) ? "⚔" : "!";
}
function interactLabel(it) {
  if (it.needs && !(me.inventory && me.inventory[it.needs])) return "🔒 " + it.label.replace("Entrar: ", "") + " (necesitas " + KEYS[it.needs].name + ")";
  if (it.loot && isLooted(it.loot)) return "Vacío (se rellena mañana)";
  return it.label;
}
function npcVisible(key, real) {
  if (worldId === "zombie") {
    const ch = unlockedChapter("zombie");
    if (key === "vera") return ch < 3;
    if (key === "vera2") return ch >= 3 && ch < 5;
    if (key === "vera3") return ch >= 5;
    if (key === "max") return ch < 5;
    if (key === "max2") return ch >= 5;
    if (real === "principal") return !done("z06");
    if (real === "brutus") return !done("z12");
    if (real === "hollow") return !done("z18");
    return true;
  }
  if (real === "blackbeard") return !done("t16");
  if (real === "blackknight") return !done("t35");
  if (real === "megabot") return !done("t46");
  return true;
}
function questText() {
  const c = current(worldId);
  if (!c) return ["¡Mundo completado!", "Repite misiones desde el Diario para ganar más estrellas."];
  const ch = chapterOf(c);
  const head = `Sugerencia · Cap. ${c.chapterIdx + 1} · ${ch.title}`;
  if (mapId && mapId.startsWith("in:")) return [head, `Estás en: ${interiorOf(mapId.slice(3)).name}. Sal por la puerta de abajo.`];
  if (worldId === "time" && ch.map !== mapId) return [head, `Ve a la Máquina del Tiempo y viaja a: ${ch.title} (o haz cualquier misión con «!»)`];
  return [head, `${c.title}: habla con ${npcName(c.npc)}${c.boss ? " ⚔️" : ""}`];
}
function updateHud() {
  const [a, b] = questText();
  $("#questCh").textContent = a; $("#questTxt").textContent = b;
  $("#hudXp").textContent = `⭐ ${me.xpTotal} XP`;
  $("#hudHearts").textContent = "❤️".repeat(streetHearts) + "🖤".repeat(3 - streetHearts);
  $("#hudHearts").title = "Vidas en la calle";
  const W = WEAPONS[me.equipped] || WEAPONS.punos;
  $("#weaponBtn").textContent = W.icon + (isTouch ? "" : " F"); $("#weaponBtn").title = W.name + " (F para atacar)";
  $("#atkBtn").textContent = W.icon;
  const nFood = Object.entries(me.inventory || {}).filter(([k]) => FOODS[k]).reduce((a, [, v]) => a + v, 0);
  $("#invBtn").dataset.n = nFood || "";
  renderBuffs();
}
/** play a chapter intro scene when a new chapter starts */
async function checkStory() {
  const c = current(worldId);
  if (!c || (mapId && mapId.startsWith("in:"))) return updateHud();
  const ch = worldId === "time" ? (WORLDS.time.chapters.find(x => x.map === mapId) || chapterOf(c)) : chapterOf(c);
  const key = `${worldId}:${ch.id}`;
  if (ch.intro && !seen(key) && (worldId === "zombie" || ch.map === mapId)) {
    world && world.setPaused(true);
    await playCutscene(ch.intro, avatarIdx());
    await markSeen(key);
    world && world.setPaused(false);
    playMusic(worldId);
  }
  updateHud();
}

/* ---------------- talking & missions ---------------- */
async function onTalk(id) {
  if (busy) return;
  const ms = missionsOf(id);
  const pend = ms.filter(m => !done(m.id));
  if (pend.length === 1 && ms.length === 1) return startMission(pend[0]);
  if (ms.length) {
    busy = true; world.setPaused(true);
    const m = await chooseMission(id, ms);
    busy = false; world.setPaused(false);
    if (m) startMission(m, done(m.id));
    return;
  }
  busy = true; world.setPaused(true);
  const [, txt] = questText();
  let line;
  if (id === "tico" && worldId === "time") line = { who: id, en: "The machine is ready. Let's travel!", es: "La máquina está lista. Todas las épocas están abiertas: ¡elige la que quieras!" };
  else line = { who: id, en: "Hi! Explore the houses: you can find food with special powers!", es: "¡Hola! Explora las casas: hay comida con poderes. Sugerencia: " + txt };
  await dialogue([line], avatarIdx());
  world.setPaused(false); busy = false;
}
/** an NPC with several missions: pick any of them */
function chooseMission(id, ms) {
  return new Promise(res => {
    const sug = ms.find(m => !done(m.id));
    const el = h(`<div><button class="btn ghost close" data-close>✕</button>
      <div class="who-head"><canvas class="who-pic"></canvas><div><small style="color:var(--gold);font-weight:800">${esc(CHARS[id]?.role || "")}</small><h2>${esc(npcName(id))}</h2><p class="small">Puedes hacer estas misiones en el orden que quieras.</p></div></div>
      <div class="mlist">${ms.map(m => { const st = me.missions[m.id]?.stars || 0; return `<button class="mrow ${m === sug ? "sug" : ""}" data-m="${m.id}"><span class="ic">${st ? "⭐".repeat(st) : m.boss ? "⚔️" : "📜"}</span><div><b>${esc(m.title)}</b><small>Cap. ${m.chapterIdx + 1} · ${esc(chapterOf(m).title)}${m === sug ? " · sugerida" : ""}${st ? " · repetir" : ""}</small></div><span class="go">▶</span></button>`; }).join("")}</div></div>`);
    let chosen = null;
    const md = modal(el, { onClose: () => res(chosen) });
    portrait($(".who-pic", el), id, 0, 1);
    $$("[data-m]", el).forEach(b => b.onclick = () => { chosen = BY_ID[b.dataset.m]; md.close(); });
  });
}
async function startMission(m, replay = false) {
  if (busy) return;
  busy = true;
  world && world.setPaused(true);
  try {
    const first = !me.missions[m.id];
    const ch = chapterOf(m), ckey = `${m.world}:${ch.id}`;
    if (ch.intro && !seen(ckey)) { await playCutscene(ch.intro, avatarIdx()); await markSeen(ckey); playMusic(m.world); }
    if (!replay) await dialogue(m.intro, avatarIdx());
    const go = await preMission(m, first);
    if (go === "lesson") await showLessons(m.lesson);
    if (go === null) return;
    const r = await runQuiz(m, settingOf(m), avatarIdx(), null, { items: { miel: me.inventory?.miel || 0, manzana: me.inventory?.manzana || 0 }, useItem: async id => { try { const o = await api("/inventory/use", { item: id }); me = o.me; return true; } catch (err) { toast(esc(err.message)); return false; } } });
    playMusic(worldId || m.world);
    if (r.quit) return;
    const verbs = {}; for (const [b, ok] of Object.entries(r.verbs)) verbs[b] = ok;
    let res;
    try {
      const out = await api("/progress/mission", { missionId: m.id, correct: r.correct, answered: r.answered, verbs, skills: r.skills });
      me = out.me; res = out.result;
    } catch (err) { toast("No se pudo guardar: " + esc(err.message)); return; }
    const again = await resultScreen(m, r, res);
    if (res.passed) {
      await dialogue(m.outro, avatarIdx());
      if (m.after === "crystal") await crystalScene(chapterOf(m).crystal);
      if (m.after === "epilogue") { stopMusic(); await playCutscene(WORLDS[m.world].epilogue, avatarIdx()); playMusic(m.world); toast("🏆 ¡Completaste el mundo! Mira tu puesto en el ranking."); }
      if (m.id === "t11") toast("🏴‍☠️ ¡Desbloqueaste el traje pirata! Cámbialo en tu Perfil.", 4000);
      busy = false;
      if (world) { world.enemies = []; world.spawnEnemies(); }
      await checkStory();
    } else if (again) { busy = false; world && world.setPaused(false); return startMission(m, true); }
  } finally {
    busy = false;
    if (world) { world.o.avatar = avatarIdx(); world.setPaused(false); }
    updateHud();
  }
}
/** mission card: what you will practice; returns "lesson" | "go" | null */
function preMission(m, first) {
  return new Promise(res => {
    const kinds = [...new Set(m.quiz.mix.map(([t]) => t))];
    const skills = [...new Set(m.quiz.mix.map(([t]) => ({ sound: "L", listen: "L", dictation: "L", speak: "S", type: "W", order: "W", spell: "W", neg: "W", forms: "W" }[t] || "R")))];
    const lessons = (m.lesson || []).map(l => `${LESSONS[l].icon} ${LESSONS[l].title}`).join(" · ");
    const best = me.missions[m.id]?.stars || 0;
    const el = h(`<div><button class="btn ghost close" data-close>✕</button>
      <small style="color:var(--gold);font-weight:800">${m.boss ? "⚔️ BATALLA" : m.timed ? "⏱ CONTRA RELOJ" : "MISIÓN"} · ${esc(npcName(m.npc))}</small>
      <h2>${esc(m.title)}</h2>
      ${lessons ? `<p>Lección: <b>${esc(lessons)}</b></p>` : ""}
      <p>${m.quiz.n} desafíos · ${m.quiz.hearts || 5} vidas${m.timed ? ` · ${Math.round(m.timed / 60 * 10) / 10} minutos` : ""}${m.boss ? ` · vence al jefe con ${Math.ceil(m.quiz.n * .75)} aciertos` : " · aprueba con el 60%"}</p>
      <p>${skills.map(s => `<span class="chip ${s}">${SKILL[s]}</span>`).join(" ")}</p>
      ${best ? `<p>Tu mejor resultado: ${"⭐".repeat(best)}</p>` : ""}
      ${skills.includes("S") && !canListen() ? `<p class="small">🎤 Tu navegador no reconoce la voz: en las preguntas de habla podrás confirmar tú mismo. (Funciona en Chrome o Edge.)</p>` : ""}
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
        ${m.lesson ? `<button class="btn ${first ? "primary big" : "ghost"}" data-l>📘 ${first ? "Ver la lección y empezar" : "Repasar la lección"}</button>` : ""}
        <button class="btn ${!m.lesson || !first ? "primary big" : "ghost"}" data-g>${first && m.lesson ? "Ya la sé, empezar" : "¡Empezar!"} ▶</button>
      </div></div>`);
    let chosen = null;
    const md = modal(el, { onClose: () => res(chosen) });
    const lb = $("[data-l]", el); if (lb) lb.onclick = () => { chosen = "lesson"; md.close(); };
    $("[data-g]", el).onclick = () => { chosen = "go"; md.close(); };
  });
}
function resultScreen(m, r, res) {
  return new Promise(resolve => {
    const pct = r.answered ? Math.round(100 * r.correct / r.answered) : 0;
    const sk = Object.entries(r.skills).map(([k, [ok, n]]) => `<span class="chip ${k}">${SKILL[k]} ${ok}/${n}</span>`).join(" ");
    const title = res.passed ? (m.boss ? `¡Venciste a ${esc(npcName(m.quiz.boss))}!` : "¡Misión cumplida!") : r.answered < m.quiz.n && m.timed ? "¡Se acabó el tiempo!" : "Casi lo logras...";
    const el = h(`<div class="result"><h2>${title}</h2>
      <div class="stars">${[1, 2, 3].map(k => `<span class="${k <= res.stars ? "on" : ""}">⭐</span>`).join("")}</div>
      <p>${r.correct} de ${r.answered} correctas (${pct}%)</p>
      <div class="xp">${res.gained > 0 ? `+${res.gained} XP` : res.passed ? "Ya tenías este puntaje. ¡Supéralo!" : ""}</div>
      <div class="skills">${sk}</div>
      ${res.passed ? "" : `<p>${m.boss ? `Necesitas ${Math.ceil(m.quiz.n * .75)} aciertos antes de perder tus vidas.` : `Necesitas al menos ${Math.ceil(m.quiz.n * .6)} correctas.`} Repasa la lección y vuelve a intentarlo: ¡cada intento te hace más fuerte!</p>`}
      <div class="row">${res.passed ? `<button class="btn ghost" data-a>↻ Repetir</button><button class="btn primary big" data-c>Continuar ▶</button>` : `<button class="btn ghost" data-c>Volver al mapa</button><button class="btn primary big" data-a>↻ Intentar otra vez</button>`}</div></div>`);
    let again = false;
    const md = modal(el, { onClose: () => resolve(again) });
    res.passed ? sfx.win() : sfx.lose();
    $("[data-a]", el).onclick = () => { again = true; md.close(); };
    $("[data-c]", el).onclick = () => md.close();
  });
}
async function crystalScene(name) {
  await playCutscene([{ bg: "lab", fx: ["sparkles", "gears"], actors: [{ id: "tico", x: .5, fx: "bounce" }], who: "tico", en: "We got it! Let's go back to the machine!", es: `💎 ¡Conseguiste: ${name}! Vuelve a la cápsula para viajar a la siguiente época.` }], avatarIdx());
}

/* ---------------- time machine ---------------- */
const ERA_ICON = { lab: "🧪", pirates: "🏴‍☠️", egypt: "🏺", medieval: "🏰", future: "🚀" };
function onInteract(id) {
  if (busy) return;
  if (id.startsWith("door:")) return enterInterior(id.slice(5));
  if (id === "exit") return leaveInterior();
  if (id.startsWith("loot:")) return openContainer(id.slice(5));
  if (id !== "pod") return;
  busy = true; world.setPaused(true);
  const W = WORLDS.time;
  const el = h(`<div><button class="btn ghost close" data-close>✕</button><h2>⏳ Máquina del Tiempo</h2><p class="small">Todas las épocas están abiertas. Viaja a la que quieras.</p><div class="era-list">${W.chapters.map((ch, i) => {
    const ms = ch.missions, d = ms.filter(m => done(m.id)).length;
    return `<button class="era" data-i="${i}"><span class="ic">${ERA_ICON[ch.map]}</span><div><b>${esc(ch.title)}${ch.crystal ? ` · ${esc(ch.crystal)}` : ""}</b><span>${d}/${ms.length} misiones${ch.map === mapId ? " · estás aquí" : ""}</span></div></button>`;
  }).join("")}</div></div>`);
  const md = modal(el, { onClose: () => { busy = false; world && world.setPaused(false); } });
  $$(".era", el).forEach(b => b.onclick = async () => {
    const ch = W.chapters[+b.dataset.i];
    md.close();
    if (ch.map === mapId) return;
    busy = true;
    sfx.portal();
    await portalTransition(`${ERA_ICON[ch.map]} ${ch.title}`);
    loadMap(ch.map);
    busy = false;
    await checkStory();
  });
}

/* ---------------- houses, doors and containers ---------------- */
function fade() {
  return new Promise(res => { const el = layer(h(`<div class="fade"></div>`)); setTimeout(res, 220); setTimeout(() => el.remove(), 520); });
}
async function enterInterior(rid) {
  const R = interiorOf(rid);
  if (R.needs && !(me.inventory && me.inventory[R.needs])) {
    sfx.bad();
    toast(`🔒 ${esc(R.name)} está cerrado. Necesitas: ${KEYS[R.needs].icon} <b>${esc(KEYS[R.needs].name)}</b>. ${esc(KEY_WHERE[R.needs] || "")}`, 5000);
    return;
  }
  busy = true;
  sfx.click();
  outside = { map: mapId, x: world.p.x, y: world.p.y };
  await fade();
  loadMap("in:" + rid);
  busy = false;
}
async function leaveInterior() {
  busy = true; sfx.click();
  await fade();
  const o = outside || { map: worldId === "zombie" ? "zombie" : "lab" };
  outside = null;
  loadMap(o.map, o.x ? [o.x, o.y + .6] : undefined);
  busy = false;
}
const UNCOUNT = new Set(["coffee", "bread", "honey", "tea", "chocolate"]);
const article = en => UNCOUNT.has(en) ? "some" : /^[aeiou]/.test(en) ? "an" : "a";
async function openContainer(cid) {
  if (isLooted(cid)) { toast("Está vacío. Vuelve mañana: se rellena cada día 🌙"); return; }
  busy = true; world.setPaused(true);
  try {
    const r = await api("/inventory/loot", { container: cid });
    me = r.me;
    const items = r.result.items || [];
    if (!items.length) { toast("Está vacío. Vuelve mañana 🌙"); return; }
    sfx.coin();
    const lines = items.map(id => {
      const f = FOODS[id], w = WEAPONS[id], k = KEYS[id];
      if (f) return `<div class="loot-it"><span class="big">${f.icon}</span><div><b>${esc(f.name)}</b> <span class="en"><button class="say" data-s="You found ${article(f.en)} ${f.en}!">🔊</button> ${article(f.en)} <i>${esc(f.en)}</i></span><br><span class="chip pw">${esc(f.power)}</span> <small>${esc(f.desc)}</small></div></div>`;
      if (w) return `<div class="loot-it"><span class="big">${w.icon}</span><div><b>¡Nueva arma: ${esc(w.name)}!</b><br><small>${esc(w.desc)} Ya la tienes equipada. Ataca con <kbd>F</kbd> o ⚔️.</small></div></div>`;
      if (k) return `<div class="loot-it"><span class="big">${k.icon}</span><div><b>${esc(k.name)}</b><br><small>${esc(k.desc)}</small></div></div>`;
      return "";
    }).join("");
    const el = h(`<div class="lootbox"><h2>✨ ¡Encontraste!</h2>${lines}<p class="small">Todo se guarda en tu 🎒 mochila (tecla I).</p><div class="row"><button class="btn primary big" data-close>¡Genial!</button></div></div>`);
    await new Promise(res => { modal(el, { onClose: res }); $$("[data-s]", el).forEach(b => b.onclick = () => say(b.dataset.s)); const first = items.find(i => FOODS[i]); if (first) say(`You found ${article(FOODS[first].en)} ${FOODS[first].en}!`); });
    updateHud();
  } catch (err) { toast(esc(err.message)); }
  finally { busy = false; world && world.setPaused(false); }
}

/* ---------------- backpack ---------------- */
const BUFF_OF = { cafe: "speed", pan: "shield", chocolate: "strength", zanahoria: "vision", te: "calm", galleta: "lucky", sombra: "stealth" };
async function useFood(id) {
  const f = FOODS[id];
  const r = await api("/inventory/use", { item: id });
  me = r.me;
  if (BUFF_OF[id]) buffs[BUFF_OF[id]] = nowS() + f.dur;
  if (id === "manzana") streetHearts = 3;
  if (id === "pimiento" && world) world.blast();
  sfx.coin();
  toast(`${f.icon} ¡${esc(f.power)}! ${esc(f.desc)}`, 3500);
  say(`I ate ${article(f.en)} ${f.en}!`);
  updateHud();
}
function openInventory(tab = "food") {
  const el = h(`<div><button class="btn ghost close" data-close>✕</button><h2>🎒 Mochila</h2>
    <div class="jtabs"><button data-t="food">🍎 Comida</button><button data-t="weapons">⚔️ Armas</button><button data-t="keys">🗝️ Llaves</button></div><div class="jbody inv"></div></div>`);
  const md = modal(el, { wide: true });
  const body = $(".jbody", el);
  const render = t => {
    $$(".jtabs button", el).forEach(b => b.classList.toggle("on", b.dataset.t === t));
    const inv = me.inventory || {};
    if (t === "food") {
      body.innerHTML = `<p class="small">Encuentra comida en neveras, armarios y cofres de las casas. Cada comida te da un poder. Las palabras en inglés: ¡apréndelas!</p><div class="igrid">${Object.entries(FOODS).map(([id, f]) => {
        const n = inv[id] || 0, onlyQuiz = id === "miel";
        return `<div class="icard ${n ? "" : "none"}"><span class="big">${f.icon}</span><div class="nm"><b>${esc(f.name)}</b> <small class="en">${esc(f.en)}</small></div><span class="chip pw">${esc(f.power)}</span><small>${esc(f.desc)}</small><div class="row"><span class="cnt">×${n}</span><button class="btn ${n && !onlyQuiz ? "primary" : "ghost"}" data-use="${id}" ${n && !onlyQuiz && world ? "" : "disabled"}>${onlyQuiz ? "En misiones" : "Usar"}</button></div></div>`;
      }).join("")}</div>`;
      $$("[data-use]", body).forEach(b => b.onclick = async () => { b.disabled = true; try { await useFood(b.dataset.use); md.close(); } catch (err) { toast(esc(err.message)); b.disabled = false; } });
    } else if (t === "weapons") {
      const own = me.weapons || ["punos"];
      body.innerHTML = `<p class="small">Ataca con <kbd>F</kbd> (o ⚔️ en el celular). Los enemigos aturdidos no te persiguen: acércate y pulsa <kbd>E</kbd> para curarlos con un desafío y ganar XP.</p><div class="igrid">${WEAPON_ORDER.map(id => {
        const w = WEAPONS[id], has = own.includes(id), on = me.equipped === id;
        return `<div class="icard ${has ? "" : "none"} ${on ? "on" : ""}"><span class="big">${has ? w.icon : "🔒"}</span><div class="nm"><b>${esc(w.name)}</b></div><small>${has ? esc(w.desc) : "Dónde: " + esc(WEAPON_WHERE[id] || "")}</small><small>💫 ${w.stun}s · 📏 ${w.range} ${w.ranged ? "· a distancia" : ""}</small><div class="row">${has ? `<button class="btn ${on ? "good" : "primary"}" data-eq="${id}" ${on ? "disabled" : ""}>${on ? "Equipada ✓" : "Equipar"}</button>` : ""}</div></div>`;
      }).join("")}</div>`;
      $$("[data-eq]", body).forEach(b => b.onclick = async () => { try { const r = await api("/inventory/equip", { weapon: b.dataset.eq }); me = r.me; sfx.click(); updateHud(); render("weapons"); } catch (err) { toast(esc(err.message)); } });
    } else {
      body.innerHTML = `<p class="small">Las llaves abren edificios especiales con tesoros.</p><div class="igrid">${Object.entries(KEYS).map(([id, k]) => { const has = inv[id]; return `<div class="icard ${has ? "" : "none"}"><span class="big">${has ? k.icon : "❔"}</span><div class="nm"><b>${esc(k.name)}</b></div><small>${esc(k.desc)}</small><small>${has ? "✅ La tienes" : "🔎 " + esc(KEY_WHERE[id] || "")}</small></div>`; }).join("")}</div>`;
    }
  };
  $$(".jtabs button", el).forEach(b => b.onclick = () => render(b.dataset.t));
  render(tab);
}
function renderBuffs() {
  const box = $("#buffs"); if (!box) return;
  const now = nowS();
  const NAMES = { speed: "☕ Rapidez", shield: "🍞 Escudo", strength: "🍫 Fuerza", vision: "🥕 Visión", calm: "🍵 Calma", lucky: "🥠 Suerte x2", stealth: "🧪 Sigilo" };
  box.innerHTML = Object.entries(buffs).filter(([, v]) => v > now).map(([k, v]) => `<span class="buff">${NAMES[k]} <b>${Math.ceil(v - now)}s</b></span>`).join("");
}
setInterval(() => { if (world) renderBuffs(); }, 500);
function portalTransition(text) {
  return new Promise(res => {
    const el = layer(h(`<div class="cut"><canvas></canvas><div class="cap" style="text-align:center;font-family:var(--title);font-size:1.6rem">${esc(text)}</div></div>`));
    const cv = $("canvas", el), ctx = cv.getContext("2d"); let t = 0, last = performance.now(), run = true;
    const f = now => { if (!run) return; t += (now - last) / 1000; last = now; const W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } BG.portal(ctx, W, H, t * 3); drawChar(ctx, "tico", W / 2, H / 2 + 40, { s: 2 + t, t }); requestAnimationFrame(f); };
    requestAnimationFrame(f);
    setTimeout(() => { run = false; el.remove(); res(); }, 1800);
  });
}

/* ---------------- street encounters ---------------- */
async function onEnemy(e, stunned = false) {
  if (busy) return;
  busy = true; world.setPaused(true);
  try { await streetFight(e, stunned); }
  catch (err) { console.error(err); window.__vqErr && window.__vqErr(err); }
  finally { updateHud(); if (world) world.setPaused(false); busy = false; }
}
async function streetFight(e, stunned) {
  sfx.zap();
  const pools = ["reg1", ...worldMissions(worldId).filter(m => done(m.id)).map(m => m.quiz.pool)];
  const cur = current(worldId); if (cur) pools.push(cur.quiz.pool);
  const spec = [...new Set(pools)].slice(-4).join("+");
  const name = stunned ? (worldId === "zombie" ? "💫 Está aturdido: ¡cúralo con la respuesta correcta!" : "💫 Está aturdido: ¡responde bien para vencerlo!") : worldId === "zombie" ? "🧟 ¡Un Olvidado te atrapó! Cúralo" : { pirates: "🏴‍☠️ ¡Un pirata te desafía!", egypt: "🧟 ¡Una momia te atrapó!", medieval: "🗡️ ¡Un bandido te bloquea!", future: "🤖 ¡Un dron te escanea!", lab: "⚙️ Desafío" }[mapId];
  const r = await quickChallenge(spec, worldId === "zombie" ? "zombie" : mapId.startsWith("in:") ? "lab" : mapId, name, avatarIdx());
  if (r.ok) {
    world.resolveEnemy(e, true);
    try { const out = await api("/progress/street", { correct: true, verb: r.verb }); me = out.me; if (!out.result.gained && out.result.left <= 0) toast("Hoy ya ganaste el máximo de XP en la calle. ¡Las misiones siguen dando XP!"); } catch {}
  } else if (stunned) {
    e.stun = 0; e.cool = 2.5; world.p.inv = 1.5;
    if (!r.quit) toast("¡Se despertó! Atúrdelo otra vez e inténtalo de nuevo.");
  } else {
    world.resolveEnemy(e, false);
    if (!r.quit) {
      streetHearts--;
      api("/progress/street", { correct: false, verb: r.verb }).then(o => { me = o.me; }).catch(() => {});
      if (streetHearts <= 0) {
        await dialogue([worldId === "zombie" ? { who: "max", en: "I got you! Back to the shelter.", es: "¡Te atraparon! El Sargento Max te rescató y te llevó al refugio. Tus vidas se recargaron." } : { who: "tico", en: "Careful! I brought you back.", es: "¡Cuidado! TICO te trajo de vuelta a la cápsula. Tus vidas se recargaron." }], avatarIdx());
        world.p.x = world.map.spawn[0]; world.p.y = world.map.spawn[1];
        streetHearts = 3;
      }
    }
  }
}

/* ---------------- journal ---------------- */
function openJournal(tab = "missions") {
  const el = h(`<div><button class="btn ghost close" data-close>✕</button><h2>📖 Diario del explorador</h2>
    <div class="jtabs"><button data-t="missions">Misiones</button><button data-t="lessons">Lecciones</button><button data-t="dict">Diccionario de verbos</button><button data-t="skills">Mis habilidades</button></div><div class="jbody"></div></div>`);
  const md = modal(el, { wide: true });
  const body = $(".jbody", el);
  const render = t => {
    $$(".jtabs button", el).forEach(b => b.classList.toggle("on", b.dataset.t === t));
    if (t === "missions") {
      body.innerHTML = Object.values(WORLDS).map(W => `<h3>${W.id === "time" ? "⏳" : "🧟"} ${esc(W.name)}</h3><div class="lgrid">${W.chapters.flatMap(ch => ch.missions).map(m0 => {
        const m = BY_ID[m0.id], st = me.missions[m.id]?.stars || 0, sug = current(W.id) && current(W.id).id === m.id;
        return `<button class="lcard" data-m="${m.id}" title="${st ? "Repetir misión" : "Jugar ahora"}"><span class="ic">${st ? "⭐".repeat(st) : sug ? "📍" : "▶️"}</span><div>${esc(m.title)}<br><small style="color:var(--muted)">${esc(npcName(m.npc))}</small></div></button>`;
      }).join("")}</div>`).join("") + `<p class="small">Todas las misiones están abiertas: juégalas en el orden que quieras. Repite las terminadas para mejorar tus estrellas.</p>`;
      $$("[data-m]", body).forEach(b => b.onclick = () => { md.close(); const m = BY_ID[b.dataset.m]; if (!worldId) worldId = m.world; startMission(m, done(m.id)); });
    } else if (t === "lessons") {
      const unlocked = new Set(Object.keys(LESSONS));
      body.innerHTML = `<div class="lgrid">${Object.entries(LESSONS).map(([id, L]) => `<button class="lcard ${unlocked.has(id) ? "" : "locked"}" data-l="${id}" ${unlocked.has(id) ? "" : "disabled"}><span class="ic">${unlocked.has(id) ? L.icon : "🔒"}</span>${esc(L.title)}</button>`).join("")}</div><p class="small">Todas las lecciones están disponibles. Empieza por arriba si es tu primera vez.</p>`;
      $$("[data-l]", body).forEach(b => b.onclick = () => showLesson(b.dataset.l));
    } else if (t === "dict") {
      body.innerHTML = `<input class="dict-search" placeholder="Buscar verbo en inglés o español..."><div style="max-height:55vh;overflow:auto"><table class="dict"><thead><tr><th></th><th>Base</th><th>Pasado</th><th>Participio</th><th>Significado</th><th>Tipo</th><th>Dominio</th></tr></thead><tbody></tbody></table></div>`;
      const tb = $("tbody", body);
      const fill = q => {
        q = (q || "").toLowerCase();
        tb.innerHTML = ALL.filter(b => !q || b.includes(q) || VERBS[b].es.toLowerCase().includes(q) || VERBS[b].p.includes(q)).map(b => {
          const v = VERBS[b], s = me.verbs[b] || { ok: 0, bad: 0 };
          const lvl = s.ok >= 6 ? "🟢" : s.ok >= 2 ? "🟡" : s.ok + s.bad ? "🟠" : "⚪";
          return `<tr><td><button class="say" data-s="${b}, ${v.p}, ${v.pp}">🔊</button></td><td><b>${b}</b></td><td>${v.p}</td><td>${v.pp}</td><td>${esc(v.es)}</td><td><span class="tagx ${v.reg ? "reg" : "irr"}">${v.reg ? "regular" : "irregular " + v.fam}</span></td><td title="${s.ok} aciertos, ${s.bad} errores">${lvl}</td></tr>`;
        }).join("");
        $$("[data-s]", tb).forEach(x => x.onclick = () => say(x.dataset.s));
      };
      fill(); $(".dict-search", body).oninput = e => fill(e.target.value);
    } else {
      const S = me.skills || {};
      const learned = Object.values(me.verbs || {}).filter(v => v.ok >= 2).length;
      body.innerHTML = `<div class="skillbars">${["R", "W", "L", "S"].map(k => { const s = S[k] || { ok: 0, n: 0 }; const p = s.n ? Math.round(100 * s.ok / s.n) : 0; return `<div><span>${SKILL[k]}</span><span class="bar" style="--c:var(--${k})"><i style="width:${p}%"></i></span><span>${s.n ? p + "%" : "—"}</span></div>`; }).join("")}</div>
        <p style="margin-top:16px">📚 Verbos que ya dominas (2+ aciertos): <b>${learned}</b> de ${ALL.length}</p><p>🔥 Racha: <b>${me.streak?.days || 0}</b> días · 🌟 Estrellas: <b>${me.stars}</b> · ⭐ XP: <b>${me.xpTotal}</b></p>`;
    }
  };
  $$(".jtabs button", el).forEach(b => b.onclick = () => render(b.dataset.t));
  render(tab);
}

/* ---------------- ranking ---------------- */
function openRanking() {
  const el = h(`<div><button class="btn ghost close" data-close>✕</button><h2>🏆 Ranking</h2><div class="jtabs"><button data-w="all">Global</button><button data-w="time">⏳ Máquina del Tiempo</button><button data-w="zombie">🧟 Ciudad Z</button></div><div class="rank-list">Cargando...</div><p class="mine small"></p></div>`);
  modal(el);
  const load = async w => {
    $$(".jtabs button", el).forEach(b => b.classList.toggle("on", b.dataset.w === w));
    $(".rank-list", el).textContent = "Cargando...";
    try {
      const r = await api("/ranking?world=" + w);
      $(".rank-list", el).innerHTML = r.top.length ? r.top.map(u => `<div class="rk ${u.me ? "me" : ""}"><span class="n">${u.rank <= 3 ? ["🥇", "🥈", "🥉"][u.rank - 1] : u.rank}</span><canvas data-av="${u.avatar}"></canvas><div><b>${esc(u.name)}</b><small>🌟 ${u.stars} · 🔥 ${u.streak} días</small></div><span class="xp">${u.xp} XP</span></div>`).join("") : "<p>Todavía nadie tiene puntos aquí. ¡Sé el primero!</p>";
      $$("canvas[data-av]", el).forEach(c => { portrait(c, "player", +c.dataset.av); avatarImg(+c.dataset.av, "front").addEventListener("load", () => portrait(c, "player", +c.dataset.av)); });
      $(".mine", el).textContent = r.me.rank ? `Tu puesto: #${r.me.rank} con ${r.me.xp} XP` : "Completa misiones para entrar al ranking.";
    } catch (err) { $(".rank-list", el).textContent = err.message; }
  };
  $$(".jtabs button", el).forEach(b => b.onclick = () => load(b.dataset.w));
  load("all");
}

/* ---------------- profile ---------------- */
function openProfile() {
  const el = h(`<div><button class="btn ghost close" data-close>✕</button><h2>👤 Perfil</h2>
    <label style="font-weight:800">Nombre en el ranking<input class="dict-search" maxlength="20" value="${esc(me.displayName)}" data-name></label>
    <p class="small">Personaje:</p><div class="avatar-row">${AVATARS.map(a => `<button class="av ${a.id === me.avatar ? "on" : ""}" data-av="${a.id}" title="${esc(a.name)}"><img src="/assets/avatars/a${a.id}-front.webp" alt="${esc(a.name)}"></button>`).join("")}</div>
    <div class="set-row"><span>Traje pirata ${pirateUnlocked() ? "" : "🔒 (termina «Bienvenido a la isla»)"}</span><input type="checkbox" data-pirate ${me.outfit === "pirata" ? "checked" : ""} ${pirateUnlocked() ? "" : "disabled"}></div>
    <p class="small">Usuario: ${esc(me.username)} · Cuenta creada: ${new Date(me.createdAt).toLocaleDateString("es")}</p>
    <div style="display:flex;gap:10px;justify-content:space-between;margin-top:12px"><button class="btn ghost" data-logout>Cerrar sesión</button><button class="btn primary" data-save>Guardar</button></div></div>`);
  const md = modal(el);
  let av = me.avatar;
  $$("[data-av]", el).forEach(b => b.onclick = () => { av = +b.dataset.av; $$("[data-av]", el).forEach(x => x.classList.toggle("on", x === b)); });
  $("[data-save]", el).onclick = async () => {
    try {
      const r = await api("/me", { avatar: av, outfit: $("[data-pirate]", el).checked ? "pirata" : "normal", displayName: $("[data-name]", el).value }, "PATCH");
      me = r.me; md.close(); toast("Perfil guardado ✓");
      if (world) world.o.avatar = avatarIdx(); else showHome();
    } catch (err) { toast(esc(err.message)); }
  };
  $("[data-logout]", el).onclick = async () => { await api("/auth/logout", {}).catch(() => {}); me = null; md.close(); stopMusic(); showAuth(); };
}

/* ---------------- settings ---------------- */
function openSettings() {
  const s = getSettings();
  const el = h(`<div><button class="btn ghost close" data-close>✕</button><h2>⚙️ Ajustes</h2>
    <div class="set-row"><span>🗣️ Voz en inglés</span><input type="checkbox" data-k="voice" ${s.voice ? "checked" : ""}></div>
    <div class="set-row"><span>🐢 Velocidad de la voz</span><input type="range" min="0.6" max="1.2" step="0.05" value="${s.rate}" data-k="rate"></div>
    <div class="set-row"><span>🔔 Efectos</span><input type="range" min="0" max="1" step="0.05" value="${s.sfx}" data-k="sfx"></div>
    <div class="set-row"><span>🎵 Música</span><input type="range" min="0" max="1" step="0.05" value="${s.music}" data-k="music"></div>
    <div class="set-row"><span>🕒 Hora del día</span><select data-sel="hour">${[["auto", "Automática (ciclo)"], ["dawn", "Amanecer"], ["day", "Día"], ["sunset", "Atardecer"], ["night", "Noche"]].map(([v, l]) => `<option value="${v}" ${(s.hour || "auto") === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    <div class="set-row"><span>🍂 Estación</span><select data-sel="season">${[["auto", "Automática"], ...SEASONS.map(x => [x.id, x.icon + " " + x.name])].map(([v, l]) => `<option value="${v}" ${(s.season || "auto") === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    <div class="set-row"><span>🌦️ Clima</span><select data-sel="weather">${[["auto", "Automático"], ...Object.entries(WEATHER).map(([k, w]) => [k, w.icon + " " + w.name])].map(([v, l]) => `<option value="${v}" ${(s.weather || "auto") === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    <div class="set-row"><span>🖥️ Calidad gráfica</span><select data-sel="quality">${[["auto", "Automática (se ajusta a tu PC)"], ["high", "Alta"], ["medium", "Media"], ["low", "Baja (PC lento)"]].map(([v, l]) => `<option value="${v}" ${(s.quality || "auto") === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
    <div class="set-row"><span>🎤 Reconocimiento de voz</span><span>${canListen() ? "✅ disponible" : "❌ usa Chrome o Edge"}</span></div>
    <p><button class="btn ghost" data-test>🔊 Probar voz</button></p></div>`);
  modal(el);
  $$("[data-k]", el).forEach(i => i.oninput = () => saveSettings({ [i.dataset.k]: i.type === "checkbox" ? (i.checked ? 1 : 0) : +i.value }));
  $$("[data-sel]", el).forEach(i => i.onchange = () => { saveSettings({ [i.dataset.sel]: i.value }); if (world) world.envT = 0; });
  $("[data-test]", el).onclick = () => say("Yesterday I walked to school. I went to the park.");
}

/* ---------------- wiring ---------------- */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-open]");
  if (!b) return;
  sfx.click();
  ({ journal: () => openJournal(), ranking: openRanking, profile: openProfile, settings: openSettings })[b.dataset.open]();
});
$("#toHome").onclick = () => { if (!busy) showHome(); };
$("#actBtn").onclick = () => world && world.action();
$("#atkBtn").onclick = () => world && world.attack();
$("#weaponBtn").onclick = () => { if (world && !busy) openInventory("weapons"); };
$("#invBtn").onclick = () => { if (!busy) openInventory(); };
document.addEventListener("keydown", e => {
  if (!world || busy || document.querySelector(".modal-bg,.dlg-bg,.cut") || e.target.tagName === "INPUT") return;
  if (e.key === "j" || e.key === "J") openJournal();
  if (e.key === "i" || e.key === "I") openInventory();
});

window.__vq = { get world() { return world; }, get me() { return me; }, loadMap: (id, sp) => loadMap(id, sp), setWorld: w => { worldId = w; } };
(async function boot() {
  try { const r = await fetch("/api/me", { credentials: "same-origin" }); if (r.ok) { me = (await r.json()).me; return showHome(); } } catch {}
  showAuth();
})();
