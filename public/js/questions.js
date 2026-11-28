/* =====================================================================
   QUESTION GENERATOR
   Builds the activities of a mission from a verb pool. Every question:
   { type, skill: R|W|L|S, prompt (html), say (english to speak),
     input: choice|text|order|speak, options, answer, accept, explain,
     verb, full (complete english sentence) }
   ===================================================================== */
import { VERBS, POOLS, regPast, spellRule, SPELL_TEXT, edSound, FAMILY_TEXT, accepts, IRREGULAR, REGULAR, ingOf } from "./data/verbs.js";

const rnd = n => Math.floor(Math.random() * n);
const pickOne = a => a[rnd(a.length)];
export function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const uniq = a => [...new Set(a)];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

/* ---------- subjects per setting: n = 1 (he/she/it) | 2 (plural) | I | you ---------- */
const PEOPLE = {
  zombie: [["Mia", 1, "she"], ["Dr. Vera", 1, "she"], ["Sergeant Max", 1, "he"], ["Mr. Grimm", 1, "he"], ["DJ Echo", 1, "he"], ["The zombie", 1, "it"], ["The zombies", 2, "they"], ["My friends", 2, "they"], ["I", "I", "I"], ["We", 2, "we"], ["They", 2, "they"], ["You", "you", "you"]],
  lab: [["TICO", 1, "he"], ["The robot", 1, "it"], ["I", "I", "I"], ["We", 2, "we"], ["You", "you", "you"], ["My friend", 1, "she"]],
  pirates: [["Old Finn", 1, "he"], ["Marina", 1, "she"], ["The pirate", 1, "he"], ["The pirates", 2, "they"], ["The crew", 2, "they"], ["Blackbeard", 1, "he"], ["I", "I", "I"], ["We", 2, "we"]],
  egypt: [["Ani", 1, "she"], ["Nefi", 1, "she"], ["The Pharaoh", 1, "he"], ["The scribes", 2, "they"], ["The workers", 2, "they"], ["I", "I", "I"], ["We", 2, "we"], ["You", "you", "you"]],
  medieval: [["Sir Robin", 1, "he"], ["Greta", 1, "she"], ["The king", 1, "he"], ["The knights", 2, "they"], ["The villagers", 2, "they"], ["I", "I", "I"], ["We", 2, "we"], ["You", "you", "you"]],
  future: [["Dr. Nova", 1, "she"], ["Captain Zed", 1, "he"], ["The robots", 2, "they"], ["TICO", 1, "he"], ["The aliens", 2, "they"], ["I", "I", "I"], ["We", 2, "we"], ["You", "you", "you"]],
};
const PAST_WORDS = ["Yesterday", "Last night", "Last week", "Two days ago", "Last Monday", "Three years ago"];
const FUTURE_WORDS = ["Tomorrow", "Next week", "Now", "Every day", "Next year"];
const BE_PLACES = ["tired", "happy", "scared", "at home", "at school", "in the library", "very hungry", "brave", "sad", "at the hospital", "very busy", "angry"];
const NAMES_ONLY = setting => (PEOPLE[setting] || PEOPLE.zombie).filter(p => p[1] === 1 && /^[A-Z][a-z]/.test(p[0]) && !/^The /.test(p[0]) && p[2] !== "it");

function subj(setting) { const p = pickOne(PEOPLE[setting] || PEOPLE.zombie); return { en: p[0], n: p[1], pro: p[2] }; }
const lowerSubj = s => (s === "I" || !/^(The|My|We|They|You)\b/.test(s)) ? s : s.charAt(0).toLowerCase() + s.slice(1);
const hasHave = n => n === 1 ? "has" : "have";
const wasWere = n => (n === 1 || n === "I") ? "was" : "were";
function s3(b) {
  if (b === "have") return "has";
  if (b === "do" || b === "go") return b + "es";
  if (/(s|sh|ch|x|z)$/.test(b)) return b + "es";
  if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + "ies";
  return b + "s";
}
/** a misspelled past that looks plausible */
function fakePast(v) {
  if (!v.reg) {
    if (v.b.endsWith("e")) return v.b + "d";
    if (/[^aeiou]y$/.test(v.b)) return v.b.slice(0, -1) + "ied";
    return v.b + "ed";
  }
  switch (v.rule) {
    case "e": return v.b + "ed";
    case "y": return v.b + "ed";
    case "double": return v.b + "ed";
    case "vy": return v.b.slice(0, -1) + "ied";
    default: return /[aeiou][^aeiouwxy]$/.test(v.b) && v.b.length <= 4 ? v.b + v.b.slice(-1) + "ed" : v.b + "d";
  }
}
function pastExplain(v) {
  if (!v.reg) return `<b>${v.b}</b> es irregular: no lleva -ed. Su pasado es <b>${v.p}</b> (se memoriza).`;
  return `<b>${v.b}</b> es regular. ${SPELL_TEXT[v.rule](v.b)}`;
}
const meaning = v => `<span class="mean">${esc(v.b)} = ${esc(v.es)}</span>`;
const choice = (options, answer) => { const opts = shuffle(uniq(options)); return { options: opts, answer: opts.indexOf(answer) }; };

/* sentence pieces */
function pastSentence(v, setting, withTime = true) {
  const s = subj(setting);
  const tw = withTime ? pickOne(PAST_WORDS) : "";
  const start = tw ? `${tw}, ${lowerSubj(s.en)}` : s.en;
  return { s, tw, before: `${start} `, after: ` ${v.c}.`, full: `${start} ${v.p} ${v.c}.` };
}

/* ---------- the question types ---------- */
const GEN = {
  identify(v, set) {
    const s = subj(set);
    const third = s.n === 1;
    const verb = third ? s3(v.b) : v.b;
    const full = `${s.en} ${verb} ${v.c}.`;
    const nouns = v.c.replace(/[.]/g, "").split(" ").filter(w => w.length > 2 && !/^(the|with|for|at|to|on|in|of|a|an|and|all|very|my|his)$/i.test(w));
    const opts = [s.en.split(" ").pop(), verb, nouns.length ? nouns[nouns.length - 1] : "the"];
    return { skill: "R", prompt: `¿Cuál es el <b>verbo</b> (la acción) en esta oración?<div class="sent">${esc(full)}</div>`, say: full, ...choice(opts, verb), explain: `Pregúntate: ¿qué hace? → <b>${verb}</b>. ${meaning(v)}.`, full };
  },
  timeword(v, set) {
    const ps = pastSentence(v, set, false);
    const right = pickOne(PAST_WORDS);
    const wrong = shuffle(FUTURE_WORDS).slice(0, 2);
    const body = `${lowerSubj(ps.s.en)} ${v.p} ${v.c}.`;
    return { skill: "R", prompt: `El verbo <b>${v.p}</b> está en pasado. ¿Qué palabra completa la oración?<div class="sent">___, ${esc(body)}</div>`, ...choice([right, ...wrong], right), explain: `<b>${right}</b> es una pista de pasado. Tomorrow / next... hablan del futuro.`, full: `${right}, ${body}`, say: `${right}, ${body}` };
  },
  meaning(v, set, pool) {
    const others = shuffle(pool.filter(b => b !== v.b && VERBS[b].es !== v.es)).slice(0, 2).map(b => VERBS[b].es);
    return { skill: "R", prompt: `¿Qué significa el verbo <b class="big">${v.b}</b>?<div class="qhint">pasado: ${v.p}</div>`, say: v.b, ...choice([v.es, ...others], v.es), explain: `${meaning(v)}. En pasado: <b>${v.p}</b>.` };
  },
  choose(v, set) {
    const ps = pastSentence(v, set);
    const opts = [v.p, v.b, fakePast(v), v.reg ? ingOf(v.b) : s3(v.b)];
    return { skill: "R", prompt: `Completa la oración con el verbo <b>${v.b}</b>:<div class="sent">${esc(ps.before)}<u>___</u>${esc(ps.after)}</div>`, ...choice(opts, v.p), explain: pastExplain(v), full: ps.full, say: ps.full };
  },
  type(v, set) {
    const ps = pastSentence(v, set);
    return { skill: "W", input: "text", prompt: `Escribe el pasado de <b>${v.b}</b> <span class="mean-s">(${esc(v.es)})</span>:<div class="sent">${esc(ps.before)}<u>___</u>${esc(ps.after)}</div>`, answer: v.p, accept: accepts(v.p), explain: pastExplain(v), full: ps.full, say: ps.full };
  },
  regirr(v) {
    const ans = v.reg ? "Regular" : "Irregular";
    return { skill: "R", prompt: `¿Este verbo es regular o irregular?<div class="sent big">${v.b} → ${v.p}</div>`, say: `${v.b}, ${v.p}`, options: ["Regular", "Irregular"], answer: v.reg ? 0 : 1, explain: v.reg ? `Regular: su pasado termina en -ed (${v.p}).` : `Irregular: ${v.p} no termina en -ed, cambia la palabra.` , answerText: ans };
  },
  spell(v) {
    if (!v.reg) return GEN.choose(v, "zombie");
    const wrong = uniq([fakePast(v), v.b + "ed", v.b + "d", v.b + v.b.slice(-1) + "ed", v.b.replace(/y$/, "ied"), v.b + "t"]).filter(x => x !== v.p);
    return { skill: "W", prompt: `¿Cuál es la forma correcta del pasado de <b class="big">${v.b}</b>?`, say: v.b, ...choice([v.p, ...shuffle(wrong).slice(0, 2)], v.p), explain: SPELL_TEXT[v.rule](v.b) };
  },
  sound(v) {
    if (!v.reg) v = VERBS[pickOne(POOLS.regSound)];
    const snd = edSound(v.b);
    const labels = { t: "/t/  (como walkt)", d: "/d/  (como playd)", id: "/ɪd/  (una sílaba más)" };
    const why = { t: "termina en un sonido sordo (p, k, s, sh, ch, f, x) → /t/", d: "termina en un sonido con voz → /d/", id: "termina en t o d → /ɪd/ (se agrega una sílaba)" };
    return { skill: "L", verb: v.b, listen: v.p, prompt: `Escucha: <b class="big">${v.p}</b><br>¿Cómo suena la terminación -ed?`, say: v.p, options: [labels.t, labels.d, labels.id], answer: ["t", "d", "id"].indexOf(snd), explain: `<b>${v.b}</b> ${why[snd]}.` };
  },
  listen(v, set, pool) {
    const ps = pastSentence(v, set);
    const others = shuffle(pool.filter(b => b !== v.b)).slice(0, 2).map(b => VERBS[b].p);
    return { skill: "L", listen: ps.full, hideText: true, prompt: `🎧 Escucha la oración. ¿Qué verbo en pasado escuchaste?`, say: ps.full, ...choice([v.p, ...others], v.p), explain: `La oración era: <i>${esc(ps.full)}</i> → <b>${v.p}</b> (${esc(v.es)}).`, full: ps.full };
  },
  dictation(v, set) {
    const ps = pastSentence(v, set);
    return { skill: "L", input: "text", listen: ps.full, prompt: `🎧 Escucha y escribe la palabra que falta:<div class="sent">${esc(ps.before)}<u>___</u>${esc(ps.after)}</div>`, say: ps.full, answer: v.p, accept: accepts(v.p), explain: `Era <b>${v.p}</b>, el pasado de ${v.b} (${esc(v.es)}).`, full: ps.full };
  },
  speak(v, set) {
    if (Math.random() < 0.4) {
      return { skill: "S", input: "speak", prompt: `🎤 Di en voz alta las 3 formas de <b>${v.b}</b>:<div class="sent big">${v.b} – ${v.p} – ${v.pp}</div>`, say: `${v.b}, ${v.p}, ${v.pp}`, answer: v.p, target: [v.p, v.pp], explain: `${v.b} → ${v.p} → ${v.pp}.` };
    }
    const ps = pastSentence(v, set);
    return { skill: "S", input: "speak", prompt: `🎤 Lee esta oración en voz alta:<div class="sent">${esc(ps.full)}</div>`, say: ps.full, answer: v.p, target: [v.p], explain: `La palabra clave era <b>${v.p}</b>.`, full: ps.full };
  },
  order(v, set) {
    const s = subj(set);
    const kind = rnd(3);
    let words;
    if (kind === 0) words = [s.en, v.p, ...v.c.split(" ")];
    else if (kind === 1) words = [s.en, "didn't", v.b, ...v.c.split(" ")];
    else words = ["Did", lowerSubj(s.en), v.b, ...v.c.split(" ")];
    const full = words.join(" ") + (kind === 2 ? "?" : ".");
    const toks = words.length > 7 ? [...words.slice(0, 6), words.slice(6).join(" ")] : words;
    return { skill: "W", input: "order", prompt: kind === 0 ? "Ordena las palabras (pasado afirmativo):" : kind === 1 ? "Ordena las palabras (negativo con didn't):" : "Ordena las palabras para hacer la pregunta:", tokens: toks, answer: toks.join(" "), explain: kind === 0 ? `Sujeto + verbo en pasado + resto: <i>${esc(full)}</i>` : kind === 1 ? `Sujeto + didn't + verbo base: <i>${esc(full)}</i>` : `Did + sujeto + verbo base: <i>${esc(full)}</i>`, full, say: full };
  },
  neg(v, set) {
    const ps = pastSentence(v, set, false);
    const sub = ps.s.en;
    if (Math.random() < 0.5) {
      const full = `${sub} didn't ${v.b} ${v.c}.`;
      return { skill: "W", prompt: `Pasa a negativo:<div class="sent">${esc(ps.full)}</div><div class="sent">${esc(sub)} didn't <u>___</u> ${esc(v.c)}.</div>`, ...choice([v.b, v.p, s3(v.b)], v.b), explain: `Después de <b>didn't</b> va la forma base: <b>${v.b}</b>. ${v.b !== v.p ? `Nunca «didn't ${v.p}».` : ""}`, full, say: full };
    }
    const right = `${sub} didn't ${v.b} ${v.c}.`;
    const opts = [right, `${sub} didn't ${v.p} ${v.c}.`, `${sub} don't ${v.p} ${v.c}.`];
    if (v.b === v.p) opts[1] = `${sub} not ${v.p} ${v.c}.`;
    return { skill: "R", prompt: `¿Cuál es el negativo correcto de:<div class="sent">${esc(ps.full)}</div>`, ...choice(opts, right), explain: `Fórmula: sujeto + <b>didn't</b> + verbo base.`, full: right, say: right };
  },
  question(v, set) {
    const s = subj(set);
    const kind = rnd(3);
    const low = lowerSubj(s.en);
    if (kind === 0) {
      const full = `Did ${low} ${v.b} ${v.c}?`;
      return { skill: "R", prompt: `Completa la pregunta:<div class="sent"><u>___</u> ${esc(low)} ${v.b} ${esc(v.c)}?</div>`, ...choice(["Did", s.n === 1 ? "Does" : "Do", wasWere(s.n) === "was" ? "Was" : "Were"], "Did"), explain: `Pregunta en pasado con un verbo de acción: <b>Did</b> + sujeto + verbo base.`, full, say: full };
    }
    if (kind === 1) {
      const full = `Did ${low} ${v.b} ${v.c}?`;
      return { skill: "R", prompt: `Completa la pregunta:<div class="sent">Did ${esc(low)} <u>___</u> ${esc(v.c)}?</div>`, ...choice([v.b, v.p, ingOf(v.b)], v.b), explain: `Después de <b>Did</b> + sujeto va la forma base: <b>${v.b}</b>.`, full, say: full };
    }
    const yes = Math.random() < 0.5;
    const pro = s.n === "you" ? "I" : s.n === "I" ? "you" : s.pro;
    const ans = yes ? `Yes, ${pro} did.` : `No, ${pro} didn't.`;
    const full = `Did ${low} ${v.b} ${v.c}? ${ans}`;
    const wrong = yes ? [`Yes, ${pro} ${v.p}.`, `Yes, ${pro} do.`] : [`No, ${pro} didn't ${v.p}.`, `No, ${pro} don't.`];
    return { skill: "R", prompt: `Elige la respuesta corta ${yes ? "afirmativa (sí)" : "negativa (no)"}:<div class="sent">Did ${esc(low)} ${v.b} ${esc(v.c)}?</div>`, ...choice([ans, ...wrong], ans), explain: `Respuesta corta: <b>Yes, ... did</b> / <b>No, ... didn't</b>.`, full, say: full };
  },
  forms(v, set, pool) {
    const blank = v.reg ? 1 + rnd(2) : (v.p === v.pp ? 1 + rnd(2) : (Math.random() < 0.5 ? 2 : 1));
    const row = [v.b, v.p, v.pp];
    const ans = row[blank];
    const shown = row.map((w, i) => i === blank ? "<u>___</u>" : w).join(" → ");
    const typeIt = Math.random() < 0.45;
    const base = { prompt: `Completa las 3 formas de <b>${v.b}</b> <span class="mean-s">(${esc(v.es)})</span>:<div class="sent big">${shown}</div><div class="qhint">${blank === 1 ? "2ª forma: pasado" : "3ª forma: participio"}</div>`, explain: `${v.b} → ${v.p} → ${v.pp}. ${v.reg ? "Regular: pasado y participio iguales." : FAMILY_TEXT[v.fam]}`, say: `${v.b}, ${v.p}, ${v.pp}` };
    if (typeIt) return { skill: "W", input: "text", ...base, answer: ans, accept: accepts(ans) };
    const opts = uniq([ans, v.p, v.pp, v.b, fakePast(v), v.b + "en"]).filter(x => x !== row[0] || x === ans);
    return { skill: "R", ...base, ...choice([ans, ...shuffle(opts.filter(x => x !== ans)).slice(0, 2)], ans) };
  },
  family(v) {
    if (v.reg) v = VERBS[pickOne(IRREGULAR)];
    const labels = { AAA: "A-A-A (no cambian)", ABB: "A-B-B (pasado = participio)", ABA: "A-B-A (vuelve a la base)", ABC: "A-B-C (las 3 distintas)" };
    const keys = ["AAA", "ABB", "ABA", "ABC"];
    return { skill: "R", verb: v.b, prompt: `¿A qué familia pertenece este verbo?<div class="sent big">${v.b} → ${v.p} → ${v.pp}</div>`, say: `${v.b}, ${v.p}, ${v.pp}`, options: keys.map(k => labels[k]), answer: keys.indexOf(v.fam), explain: FAMILY_TEXT[v.fam] };
  },
  perfect(v, set) {
    const s = subj(set);
    const hh = hasHave(s.n);
    const full = `${s.en} ${hh} ${v.pp} ${v.c}.`;
    const opts = uniq([v.pp, v.p, v.b, fakePast(v), ingOf(v.b)]);
    return { skill: "R", prompt: `Completa con el participio de <b>${v.b}</b>:<div class="sent">${esc(s.en)} ${hh} <u>___</u> ${esc(v.c)}.</div>`, ...choice([v.pp, ...opts.filter(x => x !== v.pp).slice(0, 2)], v.pp), explain: `Después de <b>${hh}</b> va el participio (3ª forma): ${v.b} → ${v.p} → <b>${v.pp}</b>.`, full, say: full };
  },
  hashave(v, set) {
    const s = subj(set);
    const hh = hasHave(s.n);
    const full = `${s.en} ${hh} ${v.pp} ${v.c}.`;
    return { skill: "R", prompt: `¿have o has?<div class="sent">${esc(s.en)} <u>___</u> ${v.pp} ${esc(v.c)}.</div>`, options: ["have", "has"], answer: hh === "have" ? 0 : 1, explain: hh === "has" ? `<b>has</b> con he / she / it (una persona o cosa).` : `<b>have</b> con I, you, we, they (o varias personas).`, full, say: full };
  },
  vs(v, set) {
    if (v.reg || v.p === v.pp) { const abc = IRREGULAR.filter(b => VERBS[b].fam === "ABC"); v = VERBS[pickOne(abc)]; }
    const s = subj(set);
    const k = rnd(3);
    let pre, post, ans, why;
    if (k === 0) { const tw = pickOne(PAST_WORDS); pre = `${tw}, ${lowerSubj(s.en)}`; post = v.c; ans = v.p; why = `Hay pista de pasado (<b>${tw.toLowerCase()}</b>) → pasado: <b>${v.p}</b>.`; }
    else if (k === 1) { pre = `${s.en} ${hasHave(s.n)}`; post = v.c; ans = v.pp; why = `Hay <b>${hasHave(s.n)}</b> → participio: <b>${v.pp}</b>.`; }
    else { pre = `${s.en} didn't`; post = v.c; ans = v.b; why = `Hay <b>didn't</b> → forma base: <b>${v.b}</b>.`; }
    const full = `${pre} ${ans} ${post}.`;
    return { skill: "R", verb: v.b, prompt: `Elige la forma correcta de <b>${v.b}</b>:<div class="sent">${esc(pre)} <u>___</u> ${esc(post)}.</div>`, ...choice([v.b, v.p, v.pp], ans), explain: why, full, say: full };
  },
  waswere(v, set) {
    const s = subj(set);
    const place = pickOne(BE_PLACES);
    const ww = wasWere(s.n);
    const k = rnd(3);
    if (k === 0) {
      const full = `${s.en} ${ww} ${place} yesterday.`;
      return { skill: "R", prompt: `¿was o were?<div class="sent">${esc(s.en)} <u>___</u> ${place} yesterday.</div>`, options: ["was", "were"], answer: ww === "was" ? 0 : 1, explain: ww === "was" ? `<b>was</b> con I, he, she, it (una persona o cosa).` : `<b>were</b> con you, we, they (o varias personas).`, full, say: full };
    }
    if (k === 1) {
      const neg = ww + "n't";
      const full = `${s.en} ${neg} ${place} last night.`;
      return { skill: "R", prompt: `Completa en negativo:<div class="sent">${esc(s.en)} <u>___</u> ${place} last night.</div>`, ...choice([neg, ww === "was" ? "weren't" : "wasn't", "didn't"], neg), explain: `Negativo de be: <b>wasn't / weren't</b>. ¡Con be no se usa didn't!`, full, say: full };
    }
    const q = cap(ww);
    const full = `${q} ${lowerSubj(s.en)} ${place}?`;
    return { skill: "R", prompt: `Completa la pregunta:<div class="sent"><u>___</u> ${esc(lowerSubj(s.en))} ${place}?</div>`, ...choice([q, q === "Was" ? "Were" : "Was", "Did"], q), explain: `Con be la pregunta empieza con <b>Was / Were</b>, sin did.`, full, say: full };
  },
  story(v, set, pool) {
    const people = NAMES_ONLY(set);
    const [name, , pro] = people.length ? pickOne(people) : ["Mia", 1, "she"];
    const vs = uniq([v.b, ...shuffle(pool.filter(b => b !== v.b))]).slice(0, 3).map(b => VERBS[b]);
    const P = cap(pro);
    const text = `${pickOne(PAST_WORDS)}, ${name} ${vs[0].p} ${vs[0].c}. Then ${pro} ${vs[1].p} ${vs[1].c}. Finally, ${pro} ${vs[2].p} ${vs[2].c}.`;
    const k = rnd(3);
    const card = `<div class="story">📖 ${esc(text)}</div>`;
    if (k === 0) {
      const opts = vs.map(x => `${x.b} ${x.c}`);
      return { skill: "R", prompt: `Lee la historia:${card}What did ${name} do <b>first</b>? <span class="mean-s">(¿Qué hizo primero?)</span>`, say: text, listenOpt: true, ...choice(opts, opts[0]), explain: `Primero: <b>${vs[0].p}</b> ${esc(vs[0].c)}. En la respuesta va la forma base porque la pregunta tiene <b>did</b>.` };
    }
    if (k === 1) {
      const irr = vs.filter(x => !x.reg);
      if (irr.length === 1) return { skill: "R", prompt: `Lee la historia:${card}¿Qué verbo de la historia es <b>irregular</b>?`, say: text, listenOpt: true, ...choice(vs.map(x => x.p), irr[0].p), explain: `<b>${irr[0].p}</b> viene de ${irr[0].b} y no usa -ed. ${vs.filter(x => x.reg).map(x => x.p).join(", ")} ${vs.filter(x => x.reg).length ? "son regulares." : ""}` };
    }
    const fake = VERBS[pickOne(pool.filter(b => !vs.some(x => x.b === b))) || "dance"];
    const yes = Math.random() < 0.5;
    const t = yes ? vs[rnd(3)] : fake;
    const q = `Did ${name} ${t.b} ${t.c}?`;
    const ans = yes ? `Yes, ${pro} did.` : `No, ${pro} didn't.`;
    return { skill: "R", prompt: `Lee la historia:${card}${esc(q)}`, say: text, listenOpt: true, ...choice([`Yes, ${pro} did.`, `No, ${pro} didn't.`], ans), explain: yes ? `Sí, la historia dice que ${name} ${t.p} ${esc(t.c)}.` : `No, en la historia no aparece «${t.p} ${esc(t.c)}».` };
  },
  cure(v, set) {
    const ps = pastSentence(v, set === "zombie" ? "zombie" : set);
    const wrongWord = Math.random() < 0.5 || v.reg ? v.b : fakePast(v);
    const broken = `${ps.before}${wrongWord}${ps.after}`;
    return { skill: "R", cure: true, prompt: `<div class="zbubble">${esc(broken)}</div>${set === "future" ? "El sistema tiene un error." : "El Olvidado dice una frase rota."} ¿Qué palabra la arregla?`, ...choice([v.p, wrongWord, v.reg ? fakePast(v) : (v.b === wrongWord ? fakePast(v) : v.b)], v.p), explain: `${pastExplain(v)} Frase curada: <i>${esc(ps.full)}</i>`, full: ps.full, say: ps.full };
  },
};

export const TYPE_NAMES = Object.keys(GEN);
const SKILL_OF = { identify: "R", timeword: "R", meaning: "R", choose: "R", type: "W", regirr: "R", spell: "W", sound: "L", listen: "L", dictation: "L", speak: "S", order: "W", neg: "W", question: "R", forms: "W", family: "R", perfect: "R", hashave: "R", vs: "R", waswere: "R", story: "R", cure: "R" };

export function resolvePool(spec) {
  return uniq(spec.split("+").flatMap(p => POOLS[p] || [])).filter(b => VERBS[b]);
}

/** build all the questions of a mission */
export function buildQuiz(quiz, setting) {
  const pool = resolvePool(quiz.pool);
  let bag = shuffle(pool);
  const next = () => { if (!bag.length) bag = shuffle(pool); return VERBS[bag.pop()]; };
  const out = [];
  for (const [type, count] of quiz.mix) {
    for (let i = 0; i < count; i++) {
      let q, tries = 0;
      while (!q && tries++ < 6) {
        const v = next();
        try { q = GEN[type](v, setting, pool); if (q && !q.verb) q.verb = v.b; } catch (e) { console.warn(type, e); }
      }
      if (q) out.push({ input: "choice", skill: SKILL_OF[type], ...q, type });
    }
  }
  const qs = shuffle(out);
  return qs.slice(0, quiz.n);
}

/** one quick question for street encounters, from the verbs met so far */
export function quickQuestion(poolSpec, setting) {
  const pool = resolvePool(poolSpec);
  const types = ["choose", "cure", "choose", "type", "regirr"];
  const v = VERBS[pickOne(pool)];
  const type = pickOne(types);
  return { input: "choice", skill: SKILL_OF[type], verb: v.b, ...GEN[type](v, setting, pool), type };
}

/** text answers: ignore case, spaces and final punctuation */
export const norm = s => String(s || "").toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ").trim();
export function checkText(q, given) {
  const g = norm(given);
  return (q.accept || [q.answer]).some(a => norm(a) === g);
}
export function checkSpeech(q, transcripts) {
  const targets = (q.target || [q.answer]).map(norm);
  return transcripts.some(t => { const n = " " + norm(t) + " "; return targets.every(w => n.includes(" " + w + " ")); });
}
export { VERBS, REGULAR, IRREGULAR, regPast, spellRule };
