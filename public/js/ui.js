/* Small UI helpers: overlays, dialogue boxes, toasts. */
import { drawChar, drawAvatar, CHARS } from "./gfx.js";
import { say, stopSay, sfx } from "./audio.js";

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export function h(html) { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }

const overlay = () => document.getElementById("overlay");
export function layer(el) { overlay().appendChild(el); return el; }

export function toast(text, ms = 2600) {
  const el = h(`<div class="toast">${text}</div>`);
  document.getElementById("toasts").appendChild(el);
  setTimeout(() => el.remove(), ms);
}

/** a centered modal; returns { el, body, close } */
export function modal(inner, { onClose, wide } = {}) {
  const bg = h(`<div class="modal-bg"><div class="modal"></div></div>`);
  const box = bg.firstElementChild;
  if (wide) box.style.width = "min(900px,100%)";
  if (typeof inner === "string") box.innerHTML = inner; else box.appendChild(inner);
  layer(bg);
  const close = () => { bg.remove(); document.removeEventListener("keydown", key); stopSay(); onClose && onClose(); };
  const key = e => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", key);
  bg.addEventListener("click", e => { if (e.target === bg) close(); });
  box.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", close));
  return { el: bg, body: box, close };
}

/** portrait of a character (NPC id, or {avatar: n}) on a canvas */
export function portrait(canvas, who, avatar, t = 0) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (!canvas.dataset.w) { canvas.dataset.w = canvas.clientWidth || canvas.width; canvas.dataset.h = canvas.clientHeight || canvas.height; }
  const W = canvas.clientWidth || +canvas.dataset.w, H = canvas.clientHeight || +canvas.dataset.h;
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  const ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  if (who === "player") { drawAvatar(ctx, avatar, W / 2, H * 1.25, { h: H * 1.5, t }); return; }
  const def = CHARS[who];
  if (!def) return;
  const special = def.special;
  const s = special ? H / (special === "megabot" || special === "dragon" ? 150 : special === "kraken" ? 110 : special === "sphinx" ? 80 : 60) : H / 52;
  drawChar(ctx, who, W / 2, special ? H * .97 : H * 1.12, { s: s / (def.look?.big || 1), t });
}

/** animated portrait loop; returns stop() */
export function livePortrait(canvas, who, avatar) {
  let run = true, t0 = performance.now();
  const tick = now => { if (!run || !canvas.isConnected) return; portrait(canvas, who, avatar, Math.max(0, (now - t0) / 1000)); requestAnimationFrame(tick); };
  requestAnimationFrame(() => requestAnimationFrame(tick));
  return () => { run = false; };
}

/**
 * Show dialogue lines one by one: [{ who, en, es }]. Resolves at the end.
 */
/** typewriter: reveal the text letter by letter; returns { done(), finish() } */
export function typeText(el, text, cps = 48) {
  if (!el) return { done: () => true, finish() {} };
  let n = 0, timer = null;
  const finish = () => { clearInterval(timer); timer = null; el.textContent = text; el.classList.remove("typing"); };
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return { done: () => true, finish }; }
  el.textContent = ""; el.classList.add("typing");
  timer = setInterval(() => { n += 2; el.textContent = text.slice(0, n); if (n >= text.length) finish(); }, 2000 / cps);
  return { done: () => !timer, finish };
}
export function dialogue(lines, avatar) {
  return new Promise(res => {
    if (!lines || !lines.length) return res();
    let i = 0, stop = null, tw = null;
    const bg = layer(h(`<div class="dlg-bg"><div class="dlg" role="dialog"><canvas></canvas><div style="flex:1;min-width:0"><span class="who"></span><div class="en"></div><div class="es"></div></div><span class="next">▶</span></div></div>`));
    const cv = $("canvas", bg);
    const show = () => {
      const L = lines[i];
      const name = L.who === "player" ? "Tú" : (CHARS[L.who]?.name || "");
      $(".who", bg).textContent = name;
      $(".en", bg).innerHTML = L.en ? `<button class="say" title="Escuchar">🔊</button><span>${esc(L.en)}</span>` : "";
      tw = L.en ? typeText($(".en span", bg), L.en) : null;
      $(".es", bg).textContent = L.es || "";
      $(".next", bg).textContent = i < lines.length - 1 ? "▶" : "✓";
      if (stop) stop();
      stop = livePortrait(cv, L.who, avatar);
      const sb = $(".say", bg); if (sb) sb.onclick = e => { e.stopPropagation(); say(L.en, { voice: voiceOf(L.who) }); };
      if (L.en) say(L.en, { voice: voiceOf(L.who) });
      sfx.talk();
    };
    const next = () => {
      if (tw && !tw.done()) return tw.finish();
      i++;
      if (i >= lines.length) { stopSay(); if (stop) stop(); bg.remove(); document.removeEventListener("keydown", key); res(); return; }
      show();
    };
    const key = e => { if (e.key === "Enter" || e.key === " " || e.key === "e" || e.key === "E") { e.preventDefault(); next(); } };
    document.addEventListener("keydown", key);
    $(".dlg", bg).addEventListener("click", next);
    show();
  });
}
const DEEP = new Set(["max", "grimm", "hollow", "finn", "blackbeard", "pharaoh", "blackknight", "dragon", "megabot", "brutus", "zed", "sphinx", "kraken"]);
export const voiceOf = who => DEEP.has(who) ? "deep" : "bright";
