/* Animated story scenes: painted background, actors with simple motions,
   effects (rain, lightning, fog, explosions, gears, portal, confetti) and a
   caption with the Spanish story text and the English line read aloud. */
import { BG, drawChar, drawAvatar, CHARS } from "./gfx.js";
import { layer, h, esc, $, voiceOf, typeText } from "./ui.js";
import { say, stopSay, sfx } from "./audio.js";

export function playCutscene(shots, avatar) {
  return new Promise(res => {
    if (!shots || !shots.length) return res();
    const el = layer(h(`<div class="cut"><canvas></canvas><div class="dots"></div><div class="ctrl"><button class="btn ghost" data-skip>Saltar ⏭</button></div><div class="cap"><div class="who"></div><div class="en"></div><div class="es"></div><div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="btn primary" data-next>Siguiente ▶</button></div></div></div>`));
    const cv = $("canvas", el), ctx = cv.getContext("2d");
    let i = 0, t = 0, last = performance.now(), raf, parts = [], flash = 0, shake = 0, tw = null;
    const show = () => {
      const s = shots[i];
      t = 0; parts = []; flash = 0; shake = 0;
      $(".dots", el).innerHTML = shots.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("");
      $(".who", el).textContent = s.who ? (s.who === "player" ? "Tú" : CHARS[s.who]?.name || "") : "";
      $(".en", el).innerHTML = s.en ? `<button class="say">🔊</button><span>${esc(s.en)}</span>` : "";
      tw = s.en ? typeText($(".en span", el), s.en) : null;
      $(".es", el).textContent = s.es || "";
      $("[data-next]", el).textContent = i < shots.length - 1 ? "Siguiente ▶" : "Continuar ✓";
      const sb = $(".say", el); if (sb) sb.onclick = () => say(s.en, { voice: voiceOf(s.who) });
      const fx = s.fx || [];
      if (fx.includes("boom")) { sfx.boom(); flash = 1; shake = 1; }
      if (fx.includes("lightning")) setTimeout(() => { flash = .8; sfx.boom(); }, 600);
      if (fx.includes("portal")) sfx.portal();
      if (fx.includes("confetti") || fx.includes("sparkles")) sfx.win();
      if (s.actors && s.actors.some(a => a.fx === "zombify")) setTimeout(() => sfx.groan(), 900);
      if (s.en) setTimeout(() => say(s.en, { voice: voiceOf(s.who) }), 500);
    };
    const next = () => { if (tw && !tw.done()) return tw.finish(); stopSay(); i++; if (i >= shots.length) return end(); sfx.click(); show(); };
    const end = () => { cancelAnimationFrame(raf); stopSay(); document.removeEventListener("keydown", key); el.remove(); res(); };
    const key = e => { if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") { e.preventDefault(); next(); } if (e.key === "Escape") end(); };
    document.addEventListener("keydown", key);
    $("[data-next]", el).onclick = next;
    $("[data-skip]", el).onclick = end;

    const frame = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H0 = cv.clientHeight;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H0 * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H0 * dpr); }
      // the scene uses the space above the caption, so nobody stands hidden behind the text
      const capEl = $(".cap", el), H = Math.max(Math.min(H0, 260), Math.min(H0, capEl ? capEl.offsetTop + 24 : H0));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "#05070f"; ctx.fillRect(0, 0, W, H0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = shots[i];
      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - .5) * 18 * shake, (Math.random() - .5) * 18 * shake); shake -= dt * 1.2; }
      (BG[s.bg] || BG.city_day)(ctx, W, H, t);
      const fx = s.fx || [];
      const groundY = H * (s.bg === "portal" ? .78 : .86);
      const sc = Math.max(1.4, H / 240);
      // actors
      (s.actors || []).forEach((a, k) => {
        let x = a.x * W, y = groundY;
        let o = { s: sc, t: t + k, face: a.x > .5 ? -1 : 1 };
        const intro = Math.min(1, t / .6);
        y += (1 - intro) * 30;
        if (a.fx === "walk") { x += Math.sin(t * .6 + k) * 30; o.walk = true; }
        if (a.fx === "bounce") y -= Math.abs(Math.sin(t * 4)) * 14;
        if (a.fx === "shake") x += Math.sin(t * 40) * 4;
        if (a.fx === "zombify") o.zk = Math.min(1, Math.max(0, (t - .8) / 1.6));
        ctx.globalAlpha = intro;
        if (a.fx === "glow") { const g = ctx.createRadialGradient(x, y - 60 * sc, 0, x, y - 60 * sc, 110 * sc); g.addColorStop(0, CHARS[a.id]?.boss ? "rgba(255,60,60,.35)" : "rgba(125,255,106,.4)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(x - 120 * sc, y - 180 * sc, 240 * sc, 200 * sc); }
        if (a.id === "player") drawAvatar(ctx, avatar, x, y, { h: 70 * sc, t, walk: a.fx === "walk", dir: a.fx === "walk" ? "right" : "down" });
        else if (a.id === "zombie") drawChar(ctx, "zombie", x, y, { ...o, walk: true });
        else {
          const def = CHARS[a.id];
          const special = def && def.special;
          drawChar(ctx, a.id, x, y, { ...o, s: special ? sc * (special === "tico" ? 1.1 : .8) : sc });
        }
        ctx.globalAlpha = 1;
      });
      // effects
      if (fx.includes("rain")) { ctx.strokeStyle = "rgba(180,200,255,.5)"; ctx.lineWidth = 1.5; for (let k = 0; k < 140; k++) { const rx = (k * 97 + t * 900) % (W + 100) - 50, ry = (k * 53 + t * 1400) % H; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 18); ctx.stroke(); } }
      if (fx.includes("fog")) for (let k = 0; k < 9; k++) { const fx2 = ((k * 211 + t * 40) % (W + 400)) - 200, fy = H * (.5 + (k % 3) * .15); const g = ctx.createRadialGradient(fx2, fy, 0, fx2, fy, 220); g.addColorStop(0, "rgba(130,255,100,.22)"); g.addColorStop(1, "rgba(130,255,100,0)"); ctx.fillStyle = g; ctx.fillRect(fx2 - 220, fy - 220, 440, 440); }
      if (fx.includes("sparkles") || fx.includes("confetti") || fx.includes("gears")) {
        if (parts.length < 120 && Math.random() < .7) {
          const conf = fx.includes("confetti"), gear = fx.includes("gears");
          parts.push({ x: gear ? W * .5 : Math.random() * W, y: gear ? H * .45 : conf ? -10 : H * (.3 + Math.random() * .5), vx: gear ? (Math.random() - .5) * 500 : (Math.random() - .5) * 40, vy: gear ? -200 - Math.random() * 200 : conf ? 80 + Math.random() * 80 : -20 - Math.random() * 30, life: 2.5, c: conf ? `hsl(${Math.random() * 360},90%,60%)` : gear ? "#d4af37" : "#fff6a8", kind: gear ? "gear" : conf ? "conf" : "spark", r: Math.random() * Math.PI });
        }
      }
      for (const p of parts) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; p.r += dt * 4;
        if (p.kind === "gear") p.vy += 300 * dt;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.fillStyle = p.c;
        if (p.kind === "gear") { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.beginPath(); for (let q = 0; q < 12; q++) { const a = q * Math.PI / 6, rr = q % 2 ? 9 : 13; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.fill(); ctx.restore(); }
        else if (p.kind === "conf") { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillRect(-4, -2, 8, 4); ctx.restore(); }
        else { ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      parts = parts.filter(p => p.life > 0 && p.y < H + 30);
      if (fx.includes("portal") && s.bg !== "portal") { for (let k = 0; k < 10; k++) { ctx.strokeStyle = `hsla(${(k * 36 + t * 200) % 360},90%,65%,.6)`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(W * .5, groundY - 90 * sc / 1.5, 30 + k * 8 + Math.sin(t * 3) * 4, 60 + k * 10, 0, 0, Math.PI * 2); ctx.stroke(); } }
      if (fx.includes("lightning") && Math.random() < .004) flash = .7;
      if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, W, H); flash -= dt * 2; }
      // letterbox
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H * .05);
      ctx.restore();
      raf = requestAnimationFrame(frame);
    };
    show();
    raf = requestAnimationFrame(frame);
  });
}
