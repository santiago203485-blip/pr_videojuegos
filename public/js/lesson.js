/* Animated lessons: one step at a time, with a quick check at the end. */
import { LESSONS } from "./data/lessons.js";
import { VERBS } from "./data/verbs.js";
import { modal, h, esc, $, $$ } from "./ui.js";
import { say, sfx } from "./audio.js";

const speakBtn = text => `<button class="say" data-say="${esc(text)}" title="Escuchar">🔊</button>`;

function block(b) {
  switch (b.k) {
    case "text": return `<p class="ltext">${b.t}</p>`;
    case "build": {
      const base = b.cut ? `${esc(b.base.slice(0, -b.cut))}<s>${esc(b.base.slice(-b.cut))}</s>` : esc(b.base);
      return `<div class="build"><span class="tile">${base}</span><span class="op">+</span><span class="tile add">${esc(b.add)}</span><span class="eq">=</span>${b.wrong ? `<span class="tile wrong">${esc(b.wrong)}</span><span class="eq">→</span>` : ""}<span class="tile res">${esc(b.result)}</span>${speakBtn(b.base + ", " + b.result)}</div>`;
    }
    case "swap": {
      const toHtml = esc(b.to).replace(/\[(.+?)\]/g, "<mark>$1</mark>");
      const fromW = b.from.split(" "), toW = b.to.replace(/[[\]]/g, "").split(" ");
      const marked = toW.map(w => fromW.includes(w) ? esc(w) : `<mark>${esc(w)}</mark>`).join(" ");
      const fromMarked = fromW.map(w => toW.includes(w) ? esc(w) : `<del>${esc(w)}</del>`).join(" ");
      return `<div class="swap"><div class="from">${fromMarked} ${speakBtn(b.from)}</div><div class="arrow">⬇</div><div class="to">${b.to.includes("[") ? toHtml : marked} ${speakBtn(b.to.replace(/[[\]]/g, ""))}</div>${b.note ? `<div class="note">${b.note}</div>` : ""}</div>`;
    }
    case "table": return `<table class="lt"><tr>${b.head.map(x => `<th>${esc(x)}</th>`).join("")}</tr>${b.rows.map((r, i) => `<tr>${r.map((c, j) => `<td class="${j === b.hl ? "hl" : ""}" style="animation-delay:${.15 * i}s">${esc(c)}</td>`).join("")}</tr>`).join("")}</table>`;
    case "timeline": return `<div class="timeline"><div class="line"></div><div class="mk past" style="left:12%">yesterday<i></i><small>ayer · PASADO</small></div><div class="mk" style="left:50%">now<i></i><small>ahora</small></div><div class="mk" style="left:88%">tomorrow<i></i><small>mañana</small></div><div class="ball"></div></div>`;
    case "examples": return `<div class="exs">${b.items.map(([en, es]) => `<div class="ex">${speakBtn(en.replace(/→/g, ","))}<b>${esc(en)}</b><span>${esc(es)}</span></div>`).join("")}</div>`;
    case "rule": return `<div class="rule"><span class="ic">${b.icon}</span><h4>${b.title}</h4><div class="big">${esc(b.text)}</div><p>${b.sub || ""}</p></div>`;
    case "tip": return `<div class="tip">💡 ${b.t}</div>`;
    case "sounds": {
      const g = { t: ["walked", "watched", "helped", "danced"], d: ["played", "opened", "cleaned", "lived"], id: ["wanted", "needed", "visited", "decided"] };
      return `<div class="sounds">${[["t", "/t/"], ["d", "/d/"], ["id", "/ɪd/"]].map(([k, l]) => `<div><h4>${l}</h4>${g[k].map(w => `<button data-say="${w}">🔊 ${w}</button>`).join("")}</div>`).join("")}</div>`;
    }
    case "forms": return `<div class="gears">${["Base", "Pasado", "Participio"].map((l, i) => `<div class="gear"><div class="g">${i + 1}</div><div class="w">${esc(b.v[i])}</div><small>${l}</small></div>`).join("")}</div><div style="text-align:center">${speakBtn(b.v.join(", "))}</div>`;
    case "check": return `<div class="check" data-check><div class="q">✋ ${b.q}</div><div class="opts">${b.opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}</div><div class="why"></div></div>`;
    default: return "";
  }
}

/** show a list of lessons one after another; resolves when closed */
export function showLessons(ids) {
  return ids.reduce((p, id) => p.then(() => showLesson(id)), Promise.resolve());
}
export function showLesson(id) {
  const L = LESSONS[id];
  if (!L) return Promise.resolve();
  return new Promise(res => {
    let step = 0;
    const el = h(`<div class="lesson"><div class="lhead"><span class="ic">${L.icon}</span><div style="flex:1"><small style="color:var(--gold);font-weight:800">LECCIÓN</small><h2>${esc(L.title)}</h2></div><button class="btn ghost" data-close>✕</button></div><div class="ldots"></div><div class="lbody"></div><div class="lnav"><button class="btn ghost" data-prev>◀ Anterior</button><button class="btn primary" data-next>Siguiente ▶</button></div></div>`);
    const m = modal(el, { onClose: res });
    const render = () => {
      const blocks = L.steps[step];
      $(".ldots", el).innerHTML = L.steps.map((_, i) => `<i class="${i <= step ? "on" : ""}"></i>`).join("");
      $(".lbody", el).innerHTML = blocks.map(block).join("");
      $("[data-prev]", el).style.visibility = step ? "visible" : "hidden";
      const last = step === L.steps.length - 1;
      const nb = $("[data-next]", el);
      nb.textContent = last ? "¡Entendido! ✓" : "Siguiente ▶";
      const chk = $("[data-check]", el);
      nb.disabled = !!chk;
      if (chk) {
        const def = blocks.find(b => b.k === "check");
        $$(".opt", chk).forEach(btn => btn.onclick = () => {
          const i = +btn.dataset.i;
          $$(".opt", chk).forEach(b => b.disabled = true);
          btn.classList.add(i === def.a ? "right" : "wrong");
          $$(".opt", chk)[def.a].classList.add("right");
          $(".why", chk).innerHTML = (i === def.a ? "✅ ¡Muy bien! " : "❌ Casi. ") + def.why;
          i === def.a ? sfx.good() : sfx.bad();
          nb.disabled = false;
          if (i !== def.a) setTimeout(() => { $$(".opt", chk).forEach(b => { b.disabled = false; b.classList.remove("right", "wrong"); }); $(".why", chk).innerHTML += " <i>Puedes intentarlo otra vez.</i>"; }, 1800);
        });
      }
      $$("[data-say]", el).forEach(b => b.onclick = () => say(b.dataset.say));
      // read the first English example aloud when the step opens
      const first = blocks.find(b => b.k === "build" || b.k === "swap");
      if (first) setTimeout(() => say(first.k === "build" ? `${first.base}, ${first.result}` : first.to.replace(/[[\]]/g, "")), 900);
      sfx.click();
    };
    $("[data-next]", el).onclick = () => { if (step < L.steps.length - 1) { step++; render(); } else m.close(); };
    $("[data-prev]", el).onclick = () => { if (step > 0) { step--; render(); } };
    render();
  });
}
export { LESSONS, VERBS };
