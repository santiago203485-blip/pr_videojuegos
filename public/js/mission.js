/* The activity screen of a mission: questions of the 4 skills, hearts,
   boss health, timer and instant feedback with the rule explained. */
import { buildQuiz, checkText, checkSpeech, quickQuestion } from "./questions.js";
import { bossHp } from "./data/catalog.js";
import { layer, h, esc, $, $$, livePortrait } from "./ui.js";
import { drawChar, CHARS } from "./gfx.js";
import { say, stopSay, sfx, canListen, listen, playMusic } from "./audio.js";

const SKILL = { R: "📖 Lectura", W: "✍️ Escritura", L: "🎧 Escucha", S: "🎤 Habla" };

/** run the questions; resolves { correct, answered, verbs, skills, quit } */
export function runQuiz(mission, setting, avatar, preset, opts = {}) {
  const q = mission.quiz;
  const questions = preset || buildQuiz(q, setting);
  const bossId = q.boss;
  const hp0 = bossId ? bossHp(q.n) : 0;
  const state = { i: 0, correct: 0, answered: 0, hearts: q.hearts || 5, hp: hp0, verbs: {}, skills: {}, marks: [] };
  if (bossId) playMusic("boss");
  return new Promise(res => {
    const el = layer(h(`<div class="modal-bg"><div class="modal quiz">
      <div class="qtop"><h3>${esc(mission.title)}</h3><span class="timer"></span><span class="hearts"></span><span class="qitems"></span><button class="btn ghost" data-quit>Salir</button></div>
      <div class="qprog"></div>
      ${bossId ? `<div class="boss"><canvas></canvas><div class="hp"><b>${esc(CHARS[bossId]?.name || "")}</b><div class="hpbar"><i style="width:100%"></i></div><small class="hpt"></small></div></div>` : ""}
      <div class="qcard"></div></div></div>`));
    let stopBoss = bossId ? livePortrait($(".boss canvas", el), bossId, avatar) : null;
    let timer = null, timeLeft = mission.timed || 0, finished = false, stopCard = null;
    const finish = (quit = false) => {
      if (finished) return; finished = true;
      clearInterval(timer); stopSay(); if (stopBoss) stopBoss(); if (stopCard) stopCard(); document.removeEventListener("keydown", key);
      el.remove();
      res({ correct: state.correct, answered: state.answered, verbs: state.verbs, skills: state.skills, quit, total: questions.length });
    };
    $("[data-quit]", el).onclick = () => { if (confirm("¿Salir de la misión? Perderás el avance de este intento.")) finish(true); };
    if (timeLeft) {
      const tEl = $(".timer", el);
      const upd = () => { tEl.textContent = `⏱ ${Math.floor(timeLeft / 60)}:${String(timeLeft % 60).padStart(2, "0")}`; tEl.classList.toggle("low", timeLeft <= 15); };
      upd();
      timer = setInterval(() => { timeLeft--; upd(); if (timeLeft <= 0) { clearInterval(timer); sfx.lose(); finish(); } }, 1000);
    }
    const hud = () => {
      $(".hearts", el).textContent = "❤️".repeat(Math.max(0, state.hearts)) + "🖤".repeat(Math.max(0, (q.hearts || 5) - state.hearts));
      $(".qprog", el).innerHTML = questions.map((_, k) => `<i class="${state.marks[k] === true ? "ok" : state.marks[k] === false ? "no" : k === state.i ? "cur" : ""}"></i>`).join("");
      if (bossId) { $(".hpbar i", el).style.width = (100 * state.hp / hp0) + "%"; $(".hpt", el).textContent = `Te faltan ${state.hp} aciertos para vencerlo`; }
    };
    // food you can use during a mission: honey (50/50) and apple (+1 heart)
    const items = { ...(opts.items || {}) };
    let cur = null;
    const nudge = b => { b.classList.add("shake"); setTimeout(() => b.classList.toggle("shake", false), 400); };
    const drawItems = () => {
      const box = $(".qitems", el);
      box.innerHTML = [["miel", "🍯", "Miel: quita 2 respuestas incorrectas"], ["manzana", "🍎", "Manzana: +1 vida"]].filter(([id]) => items[id] > 0)
        .map(([id, ic, tip]) => `<button class="btn ghost qitem" data-item="${id}" title="${tip}">${ic}<small>${items[id]}</small></button>`).join("");
      $$("[data-item]", box).forEach(b => b.onclick = async () => {
        const id = b.dataset.item;
        if (id === "miel" && (!cur || cur.done() || cur.Q.input !== "choice" || cur.Q.options.length < 3)) return nudge(b);
        if (id === "manzana" && state.hearts >= (q.hearts || 5) + 2) return nudge(b);
        b.disabled = true;
        const ok = opts.useItem ? await opts.useItem(id) : false;
        if (!ok) { b.disabled = false; return; }
        items[id]--; sfx.coin();
        if (id === "manzana") { state.hearts++; hud(); }
        if (id === "miel") { const wrong = cur.Q.options.map((_, k) => k).filter(k => k !== cur.Q.answer).sort(() => Math.random() - .5).slice(0, 2); $$(".opt", cur.qin).forEach((o, k) => { if (wrong.includes(k)) { o.disabled = true; o.classList.add("gone"); } }); }
        drawItems();
      });
    };
    drawItems();
    let keyHandler = null;
    const key = e => keyHandler && keyHandler(e);
    document.addEventListener("keydown", key);

    const showQ = () => {
      hud();
      const Q = questions[state.i];
      if (location.search.includes("debug")) window.__vqQ = Q;
      const card = $(".qcard", el);
      const hasAudio = Q.say && (Q.listen || Q.listenOpt || Q.input === "speak" || Q.type === "sound");
      card.innerHTML = `<span class="chip ${Q.skill}">${SKILL[Q.skill]}</span>
        ${Q.cure && setting === "zombie" ? `<canvas class="zcan"></canvas>` : ""}
        <div class="qprompt">${Q.prompt}</div>
        ${hasAudio || Q.listen ? `<button class="btn ghost" data-play>🔊 ${Q.listen ? "Escuchar otra vez" : "Escuchar"}</button>` : ""}
        <div class="qin"></div><div class="qfb"></div>`;
      let stopZ = null;
      const zc = $(".zcan", card);
      if (zc) stopZ = livePortrait(zc, "zombie", avatar);
      stopCard = () => stopZ && stopZ();
      const play = () => say(Q.listen || Q.say, { rate: Q.type === "sound" ? .8 : 1 });
      const pb = $("[data-play]", card); if (pb) pb.onclick = play;
      if (Q.listen) setTimeout(play, 350);
      const qin = $(".qin", card);
      let answered = false;
      cur = { Q, qin, done: () => answered };
      const submit = (ok, givenText) => {
        if (answered) return; answered = true;
        state.answered++;
        state.marks[state.i] = ok;
        const sk = state.skills[Q.skill] || [0, 0]; sk[1]++; if (ok) sk[0]++; state.skills[Q.skill] = sk;
        const vb = Q.verb; if (vb) state.verbs[vb] = ok && state.verbs[vb] !== false;
        if (ok) {
          state.correct++; sfx.good();
          if (bossId) { state.hp--; sfx.hit(); $(".boss", el).classList.add("shake", "flash"); setTimeout(() => $(".boss", el)?.classList.remove("shake", "flash"), 450); }
          if (zc) { if (stopZ) stopZ(); stopZ = cureAnim(zc, avatar); sfx.cure(); }
        } else {
          state.hearts--; sfx.bad();
          $(".modal", el).classList.add("shake"); setTimeout(() => $(".modal", el)?.classList.remove("shake"), 400);
        }
        hud();
        const answerText = Q.input === "choice" ? Q.options[Q.answer] : Q.input === "order" ? Q.answer : Q.answer;
        const fb = $(".qfb", card);
        const praise = ["¡Correcto!", "¡Excelente!", "¡Muy bien!", "¡Perfecto!", "¡Así se hace!"][Math.floor(Math.random() * 5)];
        fb.innerHTML = `<div class="fb ${ok ? "ok" : "no"}"><h4>${ok ? "✅ " + praise : "❌ Respuesta correcta: <span class='ans'>" + esc(answerText) + "</span>"}</h4><div>${Q.explain || ""}</div>${Q.full ? `<div style="margin-top:6px;display:flex;gap:8px;align-items:center"><button class="say" data-full>🔊</button><i>${esc(Q.full)}</i></div>` : ""}<div class="row"><button class="btn primary" data-go>Continuar ▶</button></div></div>`;
        const fbtn = $("[data-full]", fb); if (fbtn) fbtn.onclick = () => say(Q.full);
        if (Q.full && Q.input !== "speak") setTimeout(() => say(Q.full), ok ? 300 : 600);
        const go = () => {
          if (stopZ) stopZ();
          stopSay();
          const over = state.hearts <= 0 || (bossId && state.hp <= 0) || state.i >= questions.length - 1;
          if (over) { if (bossId && state.hp <= 0) sfx.win(); return finish(); }
          state.i++; showQ();
        };
        $("[data-go]", fb).onclick = go;
        $("[data-go]", fb).focus();
        keyHandler = e => { if (e.key === "Enter") { e.preventDefault(); go(); } };
      };
      keyHandler = null;
      if (Q.input === "choice") {
        qin.innerHTML = `<div class="opts">${Q.options.map((o, k) => `<button class="opt" data-k="${k}"><kbd>${k + 1}</kbd>${esc(o)}</button>`).join("")}</div>`;
        const pick = k => {
          if (answered) return;
          const ok = k === Q.answer;
          $$(".opt", qin).forEach((b, j) => { b.disabled = true; if (j === Q.answer) b.classList.add("right"); else if (j === k) b.classList.add("wrong"); });
          submit(ok);
        };
        $$(".opt", qin).forEach(b => b.onclick = () => pick(+b.dataset.k));
        keyHandler = e => { const n = +e.key; if (n >= 1 && n <= Q.options.length && !$$(".opt", qin)[n - 1].disabled) pick(n - 1); };
      } else if (Q.input === "text") {
        qin.innerHTML = `<form class="tin"><input autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escribe aquí..." aria-label="Respuesta"><button class="btn primary">Comprobar</button></form>`;
        const f = $("form", qin), inp = $("input", qin);
        setTimeout(() => inp.focus(), 50);
        f.onsubmit = e => { e.preventDefault(); if (!inp.value.trim()) return; inp.disabled = true; submit(checkText(Q, inp.value), inp.value); };
      } else if (Q.input === "order") {
        const pool = shuffleTokens(Q.tokens);
        qin.innerHTML = `<div class="order-zone" aria-label="Tu oración"></div><div class="order-pool"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="btn ghost" data-reset>↺ Reiniciar</button><button class="btn primary" data-check>Comprobar</button></div>`;
        const zone = $(".order-zone", qin), pl = $(".order-pool", qin);
        const picked = [];
        const draw = () => {
          zone.innerHTML = picked.map((w, k) => `<button class="wtile" data-z="${k}">${esc(w)}</button>`).join("");
          pl.innerHTML = pool.map((w, k) => w === null ? "" : `<button class="wtile" data-p="${k}">${esc(w)}</button>`).join("");
          $$("[data-p]", pl).forEach(b => b.onclick = () => { picked.push(pool[+b.dataset.p]); pool[+b.dataset.p] = null; sfx.click(); draw(); });
          $$("[data-z]", zone).forEach(b => b.onclick = () => { const k = +b.dataset.z; const w = picked.splice(k, 1)[0]; pool[pool.indexOf(null)] = w; draw(); });
        };
        draw();
        $("[data-reset]", qin).onclick = () => { while (picked.length) pool[pool.indexOf(null)] = picked.pop(); draw(); };
        $("[data-check]", qin).onclick = () => { if (picked.length < Q.tokens.length) return; $$("button", qin).forEach(b => b.disabled = true); submit(picked.join(" ") === Q.answer); };
      } else if (Q.input === "speak") {
        const can = canListen();
        qin.innerHTML = `<div class="mic">${can ? `<button class="micbtn" aria-label="Hablar">🎤</button><div class="heard">Pulsa el micrófono y habla en inglés</div>` : `<div class="heard">Tu navegador no permite reconocer la voz (usa Chrome o Edge). Escucha el modelo, repítelo en voz alta y luego confirma.</div><button class="btn good" data-self>✓ Ya lo dije en voz alta</button>`}<button class="btn ghost" data-model>🔊 Escuchar el modelo</button></div>`;
        $("[data-model]", qin).onclick = () => say(Q.say);
        if (!can) $("[data-self]", qin).onclick = () => submit(true);
        else {
          let tries = 0;
          const mb = $(".micbtn", qin), heard = $(".heard", qin);
          mb.onclick = async () => {
            if (answered) return;
            mb.classList.add("rec"); heard.textContent = "Escuchando...";
            try {
              const got = await listen();
              mb.classList.remove("rec");
              tries++;
              heard.textContent = got.length ? `Escuché: “${got[0]}”` : "No escuché nada. Intenta otra vez.";
              if (got.length && checkSpeech(Q, got)) submit(true);
              else if (tries >= 3) submit(false);
              else if (got.length) heard.textContent += ` · Intento ${tries} de 3: pronuncia claro “${Q.target ? Q.target.join(" … ") : Q.answer}”.`;
            } catch (err) {
              mb.classList.remove("rec");
              heard.innerHTML = "No se pudo usar el micrófono (revisa el permiso del navegador).";
              if (!$("[data-self]", qin)) { const b = h(`<button class="btn good" data-self>✓ Ya lo dije en voz alta</button>`); b.onclick = () => submit(true); qin.querySelector(".mic").appendChild(b); }
            }
          };
        }
      }
    };
    showQ();
  });
}
function shuffleTokens(t) { let a; do { a = [...t].sort(() => Math.random() - .5); } while (a.join(" ") === t.join(" ") && t.length > 1); return a; }
/** zombie turning back into a person */
function cureAnim(canvas, avatar) {
  let run = true; const t0 = performance.now();
  const tick = now => {
    if (!run || !canvas.isConnected) return;
    const t = Math.max(0, (now - t0) / 1000);
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = canvas.clientWidth, H = canvas.clientHeight;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    const ctx0 = canvas.getContext("2d"); ctx0.setTransform(1, 0, 0, 1, 0, 0); ctx0.clearRect(0, 0, canvas.width, canvas.height);
    const ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const k = Math.min(1, t / 1.2);
    drawChar(ctx, { look: { ...CHARS.citizen1.look } }, W / 2, H * 1.1, { s: H / 52, t, zk: 1 - k });
    if (k < 1) { ctx.fillStyle = `rgba(255,240,150,${.6 * (1 - k)})`; ctx.beginPath(); ctx.arc(W / 2, H / 2, W * .6 * k, 0, Math.PI * 2); ctx.fill(); }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return () => { run = false; };
}

/** one quick question for a street encounter; resolves true/false */
export function quickChallenge(poolSpec, setting, enemyName, avatar) {
  const Q = quickQuestion(poolSpec, setting);
  return runQuiz({ title: enemyName, quiz: { n: 1, hearts: 1, pool: poolSpec, mix: [] } }, setting, avatar, [Q]).then(r => ({ ok: r.correct > 0, verb: Q.verb, quit: r.quit }));
}
export { SKILL };
