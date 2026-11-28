/* =====================================================================
   PROPS: furniture inside houses, containers (with an "open" look once
   you take what's inside), extra outdoor structures, little animals that
   bring the maps to life, and the weapons the player swings.
   All drawn with canvas paths: positions in pixels, (X, Y) = base point.
   ===================================================================== */
import { rr, shade, drawChar } from "./gfx.js";
import { TILE } from "./maps.js";

const P = Math.PI * 2;
function box(ctx, x, y, w, h, c, r = 4, line = true) {
  const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, shade(c, 1.15)); g.addColorStop(1, shade(c, .8));
  ctx.fillStyle = g; rr(ctx, x, y, w, h, r); ctx.fill();
  if (line) { ctx.strokeStyle = shade(c, .5); ctx.lineWidth = 1.5; ctx.stroke(); }
}
function shadowE(ctx, X, Y, w, h = w * .28) { ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(X, Y, w, h, 0, 0, P); ctx.fill(); }
function skyColor(env) {
  if (!env) return ["#9fd3ff", "#d8f0ff"];
  if (env.night > .6) return ["#0d1838", "#1d2b5a"];
  if (env.golden > .3) return ["#ff9a6b", "#ffd28a"];
  if (env.weather === "rain" || env.weather === "storm") return ["#7c8a9e", "#a9b5c4"];
  return ["#7cc4ff", "#d8f0ff"];
}

/** draws a prop; returns false if the type is unknown */
export function drawProp(ctx, o, t, m) {
  const X = o.x * TILE, Y = o.y * TILE, env = m.env, open = o.open;
  switch (o.type) {
    /* ---------------- furniture ---------------- */
    case "window": {
      const [a, b] = skyColor(env);
      ctx.fillStyle = "#5a4636"; rr(ctx, X - 30, Y + 4, 60, 44, 4); ctx.fill();
      const g = ctx.createLinearGradient(0, Y + 8, 0, Y + 44); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(X - 26, Y + 8, 52, 36);
      if (env && env.night > .6) { ctx.fillStyle = "#fff"; for (let k = 0; k < 5; k++) ctx.fillRect(X - 22 + k * 11, Y + 12 + (k * 7) % 14, 1.6, 1.6); ctx.fillStyle = "#fff4c8"; ctx.beginPath(); ctx.arc(X + 14, Y + 16, 5, 0, P); ctx.fill(); }
      if (env && (env.weather === "rain" || env.weather === "storm")) { ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 1; for (let k = 0; k < 7; k++) { const yy = Y + 8 + ((t * 60 + k * 13) % 36); ctx.beginPath(); ctx.moveTo(X - 24 + k * 7, yy); ctx.lineTo(X - 25 + k * 7, yy + 5); ctx.stroke(); } }
      if (env && env.weather === "snow") { ctx.fillStyle = "#fff"; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.arc(X - 24 + (k * 13 + Math.sin(t + k) * 4) % 50, Y + 8 + ((t * 14 + k * 9) % 36), 1.5, 0, P); ctx.fill(); } ctx.fillRect(X - 26, Y + 40, 52, 4); }
      ctx.fillStyle = "#5a4636"; ctx.fillRect(X - 1.5, Y + 8, 3, 36); ctx.fillRect(X - 26, Y + 25, 52, 3);
      ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.beginPath(); ctx.moveTo(X - 24, Y + 10); ctx.lineTo(X - 12, Y + 10); ctx.lineTo(X - 24, Y + 24); ctx.fill();
      ctx.fillStyle = "#c94a4a"; ctx.fillRect(X - 34, Y + 2, 8, 50); ctx.fillRect(X + 26, Y + 2, 8, 50);
      return true;
    }
    case "painting": { ctx.fillStyle = "#b8862b"; ctx.fillRect(X - 22, Y + 8, 44, 34); const g = ctx.createLinearGradient(0, Y + 12, 0, Y + 38); g.addColorStop(0, "#7cc4ff"); g.addColorStop(1, "#5bb84f"); ctx.fillStyle = g; ctx.fillRect(X - 18, Y + 12, 36, 26); ctx.fillStyle = "#fff8b0"; ctx.beginPath(); ctx.arc(X + 8, Y + 19, 4, 0, P); ctx.fill(); ctx.fillStyle = "#3c7a3a"; ctx.beginPath(); ctx.moveTo(X - 18, Y + 38); ctx.lineTo(X - 6, Y + 24); ctx.lineTo(X + 6, Y + 38); ctx.fill(); return true; }
    case "poster": { ctx.fillStyle = ["#ff4fa3", "#4fe3ff", "#ffd23f"][Math.floor(o.x) % 3]; ctx.fillRect(X - 16, Y + 6, 32, 42); ctx.fillStyle = "#1b1b2b"; ctx.font = "bold 10px system-ui"; ctx.textAlign = "center"; ctx.fillText("RADIO", X, Y + 22); ctx.fillText("Z", X, Y + 38); return true; }
    case "board": { ctx.fillStyle = "#6b4423"; ctx.fillRect(X - 92, Y + 4, 184, 54); ctx.fillStyle = "#24533a"; ctx.fillRect(X - 86, Y + 8, 172, 44); ctx.fillStyle = "#f3f3e8"; ctx.font = "15px 'Comic Sans MS', system-ui"; ctx.textAlign = "center"; ctx.fillText("walk → walked   go → went", X, Y + 26); ctx.fillText("I played. She saw.", X, Y + 44); return true; }
    case "hiero": { ctx.fillStyle = "rgba(90,60,20,.5)"; ctx.font = "22px serif"; ctx.textAlign = "center"; ctx.fillText("𓀀 𓁐 𓂀 𓃒 𓆣 𓇳", X, Y + 32); return true; }
    case "banner": { ctx.fillStyle = "#8a1d2a"; ctx.beginPath(); ctx.moveTo(X - 16, Y + 4); ctx.lineTo(X + 16, Y + 4); ctx.lineTo(X + 16, Y + 58); ctx.lineTo(X, Y + 48); ctx.lineTo(X - 16, Y + 58); ctx.fill(); ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(X, Y + 24, 8, 0, P); ctx.fill(); return true; }
    case "flag": { ctx.fillStyle = "#2a4a8a"; ctx.fillRect(X - 20, Y + 6, 40, 28); ctx.fillStyle = "#fff"; ctx.fillRect(X - 20, Y + 16, 40, 6); ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(X, Y + 19, 6, 0, P); ctx.fill(); return true; }
    case "stars": { ctx.fillStyle = "#ffe9a8"; for (let k = 0; k < 9; k++) { ctx.globalAlpha = .4 + .4 * Math.sin(t * 2 + k); ctx.beginPath(); ctx.arc(X - 80 + k * 20, Y + 14 + (k * 13) % 26, 2.5, 0, P); ctx.fill(); } ctx.globalAlpha = 1; ctx.fillStyle = "#e6e0ff"; ctx.beginPath(); ctx.arc(X + 70, Y + 24, 10, 0, P); ctx.fill(); return true; }
    case "tools": { ctx.strokeStyle = "#555"; ctx.lineWidth = 4; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(X - 30 + k * 20, Y + 10); ctx.lineTo(X - 30 + k * 20, Y + 44); ctx.stroke(); } ctx.fillStyle = "#777"; ctx.fillRect(X - 36, Y + 8, 12, 8); ctx.fillRect(X + 24, Y + 40, 12, 8); return true; }
    case "net": { ctx.strokeStyle = "rgba(200,180,140,.8)"; ctx.lineWidth = 1.5; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(X - 60 + k * 20, Y + 4); ctx.lineTo(X - 40 + k * 20, Y + 50); ctx.moveTo(X - 40 + k * 20, Y + 4); ctx.lineTo(X - 60 + k * 20, Y + 50); ctx.stroke(); } return true; }
    case "torch": { ctx.fillStyle = "#5a3a1f"; ctx.fillRect(X - 3, Y + 20, 6, 22); for (let k = 0; k < 3; k++) { const f = Math.sin(t * 12 + k * 2) * 3; ctx.fillStyle = ["#ff5a1f", "#ff9a1f", "#ffe066"][k]; ctx.beginPath(); ctx.moveTo(X - 7 + k * 2, Y + 22); ctx.quadraticCurveTo(X, Y + 2 + k * 5 + f, X + 7 - k * 2, Y + 22); ctx.fill(); } return true; }
    case "rug": case "mat": case "carpet": {
      const w = o.type === "carpet" ? 120 : o.type === "mat" ? 90 : 80, h = o.type === "carpet" ? 200 : 46, c = o.c || "#8a2a2a";
      ctx.fillStyle = shade(c, .8); rr(ctx, X - w / 2, Y - h / 2, w, h, 8); ctx.fill(); ctx.fillStyle = c; rr(ctx, X - w / 2 + 5, Y - h / 2 + 5, w - 10, h - 10, 6); ctx.fill();
      ctx.strokeStyle = o.type === "carpet" ? "#ffd23f" : shade(c, 1.4); ctx.lineWidth = 2; ctx.setLineDash([6, 5]); rr(ctx, X - w / 2 + 10, Y - h / 2 + 10, w - 20, h - 20, 4); ctx.stroke(); ctx.setLineDash([]); return true;
    }
    case "bed": case "bunk": case "hbed": {
      shadowE(ctx, X, Y + 2, 40);
      const frame = o.type === "hbed" ? "#c9d3da" : o.type === "bunk" ? "#6b7a8a" : "#7a4a2a";
      box(ctx, X - 30, Y - 50, 60, 52, frame, 6);
      ctx.fillStyle = "#f4f4f0"; rr(ctx, X - 26, Y - 46, 52, 42, 5); ctx.fill();
      ctx.fillStyle = o.type === "hbed" ? "#9fd3e8" : ["#4a6fa5", "#a54a6f", "#5a8a4a"][Math.floor(o.x) % 3]; rr(ctx, X - 26, Y - 30, 52, 26, 5); ctx.fill();
      ctx.fillStyle = "#fff"; rr(ctx, X - 18, Y - 44, 36, 11, 5); ctx.fill();
      if (o.type === "bunk") { ctx.fillStyle = "#6b7a8a"; ctx.fillRect(X - 30, Y - 80, 4, 34); ctx.fillRect(X + 26, Y - 80, 4, 34); box(ctx, X - 30, Y - 84, 60, 12, "#4a6fa5", 3); }
      return true;
    }
    case "curtain": { ctx.fillStyle = "rgba(160,210,220,.75)"; ctx.fillRect(X - 3, Y - 70, 6, 70); for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? "rgba(140,200,215,.7)" : "rgba(170,220,230,.7)"; ctx.fillRect(X - 6 + k * 3, Y - 66, 3, 64); } return true; }
    case "table": case "tdesk": case "desk0": {
      shadowE(ctx, X, Y + 2, 40);
      const c = o.type === "tdesk" ? "#8a5a33" : o.type === "desk0" ? "#5a5f6a" : "#9a6a3a";
      ctx.fillStyle = shade(c, .6); ctx.fillRect(X - 34, Y - 22, 6, 22); ctx.fillRect(X + 28, Y - 22, 6, 22);
      box(ctx, X - 40, Y - 36, 80, 16, c, 4);
      if (o.maps) { ctx.fillStyle = "#f1e2b8"; ctx.save(); ctx.translate(X - 10, Y - 34); ctx.rotate(-.1); ctx.fillRect(-14, -8, 34, 20); ctx.strokeStyle = "#c33"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, 6); ctx.lineTo(4, -2); ctx.lineTo(12, 4); ctx.stroke(); ctx.fillStyle = "#c33"; ctx.font = "bold 10px system-ui"; ctx.fillText("X", 10, 6); ctx.restore(); }
      else if (o.type === "tdesk") { ctx.fillStyle = "#e33"; ctx.beginPath(); ctx.arc(X + 22, Y - 40, 6, 0, P); ctx.fill(); ctx.fillStyle = "#3a8a3a"; ctx.fillRect(X + 21, Y - 48, 2, 4); ctx.fillStyle = "#f4f4f0"; ctx.fillRect(X - 26, Y - 40, 22, 6); }
      else { ctx.fillStyle = "#e9e2cf"; ctx.beginPath(); ctx.ellipse(X - 12, Y - 31, 8, 3.5, 0, 0, P); ctx.fill(); ctx.fillStyle = "#b0503a"; ctx.fillRect(X + 10, Y - 40, 7, 9); }
      return true;
    }
    case "sdesk": { shadowE(ctx, X, Y + 2, 22); ctx.fillStyle = "#555"; ctx.fillRect(X - 18, Y - 18, 3, 18); ctx.fillRect(X + 15, Y - 18, 3, 18); box(ctx, X - 22, Y - 28, 44, 12, "#c9a46b", 3); ctx.fillStyle = "#fff"; ctx.fillRect(X - 10, Y - 27, 14, 8); ctx.fillStyle = "#4a6fa5"; ctx.fillRect(X - 16, Y - 6, 32, 6); return true; }
    case "chair": { ctx.fillStyle = "#6b4423"; ctx.fillRect(X - 9, Y - 12, 3, 12); ctx.fillRect(X + 6, Y - 12, 3, 12); box(ctx, X - 11, Y - 18, 22, 7, "#8a5a33", 2); box(ctx, X - 11, Y - 36, 22, 18, "#8a5a33", 3); return true; }
    case "sofa": { shadowE(ctx, X, Y + 2, 48); box(ctx, X - 50, Y - 44, 100, 24, o.c || "#7a4a8a", 10); box(ctx, X - 50, Y - 26, 100, 22, shade(o.c || "#7a4a8a", 1.1), 8); box(ctx, X - 56, Y - 36, 14, 34, shade(o.c || "#7a4a8a", .9), 6); box(ctx, X + 42, Y - 36, 14, 34, shade(o.c || "#7a4a8a", .9), 6); ctx.fillStyle = "#ffd23f"; rr(ctx, X - 30, Y - 40, 18, 14, 4); ctx.fill(); return true; }
    case "tv": case "tvf": { shadowE(ctx, X, Y + 2, 30); box(ctx, X - 30, Y - 14, 60, 14, "#3a2d23", 3); ctx.fillStyle = "#111"; rr(ctx, X - 34, Y - 56, 68, 42, 4); ctx.fill(); const g = ctx.createLinearGradient(X - 30, 0, X + 30, 0); g.addColorStop(0, o.type === "tvf" ? "#4fe3ff" : "#3a6ea5"); g.addColorStop(1, o.type === "tvf" ? "#ff4fa3" : "#7aa8d8"); ctx.fillStyle = g; ctx.globalAlpha = .7 + .2 * Math.sin(t * 5); ctx.fillRect(X - 30, Y - 52, 60, 34); ctx.globalAlpha = 1; return true; }
    case "stove": { shadowE(ctx, X, Y + 2, 22); box(ctx, X - 20, Y - 40, 40, 40, "#d8dde2", 3); ctx.fillStyle = "#333"; for (const dx of [-9, 9]) { ctx.beginPath(); ctx.arc(X + dx, Y - 34, 5, 0, P); ctx.fill(); } ctx.fillStyle = "#222"; rr(ctx, X - 14, Y - 24, 28, 18, 3); ctx.fill(); return true; }
    case "counter": case "bar": { shadowE(ctx, X, Y + 2, 70); const c = o.type === "bar" ? "#6b3f1f" : "#c9ced6"; box(ctx, X - 70, Y - 40, 140, 40, c, 4); box(ctx, X - 74, Y - 46, 148, 10, shade(c, 1.2), 3); if (o.type === "bar") { for (let k = 0; k < 4; k++) { ctx.fillStyle = ["#2f6f3a", "#7a2f2f", "#c9a04a", "#3a5a8a"][k]; rr(ctx, X - 50 + k * 30, Y - 64, 10, 20, 3); ctx.fill(); } } else { ctx.fillStyle = "#333"; ctx.fillRect(X + 30, Y - 62, 26, 16); ctx.fillStyle = "#7dff6a"; ctx.fillRect(X + 33, Y - 59, 20, 6); } return true; }
    case "shelfm": { shadowE(ctx, X, Y + 2, 40); box(ctx, X - 40, Y - 70, 80, 70, "#9aa3ad", 3); const cols = ["#e33", "#3a6", "#36c", "#fc3", "#f80", "#c3c", "#fff"]; for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { ctx.fillStyle = cols[(k * 3 + r * 2 + Math.floor(o.x)) % 7]; rr(ctx, X - 36 + k * 10.5, Y - 64 + r * 21, 8, 15, 2); ctx.fill(); } return true; }
    case "radio": case "speaker": { box(ctx, X - 16, Y - 40, 32, 40, "#2b2b2b", 4); ctx.fillStyle = "#555"; ctx.beginPath(); ctx.arc(X, Y - 18, 10 + (o.type === "speaker" ? Math.abs(Math.sin(t * 8)) * 1.5 : 0), 0, P); ctx.fill(); ctx.fillStyle = "#ffd23f"; ctx.fillRect(X - 10, Y - 36, 20, 5); return true; }
    case "mic": { ctx.fillStyle = "#333"; ctx.fillRect(X - 1.5, Y - 40, 3, 40); ctx.fillStyle = "#888"; rr(ctx, X - 5, Y - 52, 10, 16, 5); ctx.fill(); return true; }
    case "globe": { ctx.fillStyle = "#6b4423"; ctx.fillRect(X - 3, Y - 20, 6, 20); ctx.fillRect(X - 12, Y - 3, 24, 4); ctx.fillStyle = "#3a8ad0"; ctx.beginPath(); ctx.arc(X, Y - 32, 14, 0, P); ctx.fill(); ctx.fillStyle = "#5bb84f"; ctx.beginPath(); ctx.ellipse(X - 4 + Math.sin(t) * 4, Y - 34, 6, 8, .3, 0, P); ctx.fill(); return true; }
    case "hoop": { ctx.fillStyle = "#fff"; ctx.fillRect(X - 26, Y + 2, 52, 34); ctx.strokeStyle = "#e33"; ctx.lineWidth = 3; ctx.strokeRect(X - 10, Y + 14, 20, 14); ctx.strokeStyle = "#f80"; ctx.beginPath(); ctx.ellipse(X, Y + 38, 12, 4, 0, 0, P); ctx.stroke(); return true; }
    case "ball": { shadowE(ctx, X, Y, 10); ctx.fillStyle = "#f07a1f"; ctx.beginPath(); ctx.arc(X, Y - 10, 10, 0, P); ctx.fill(); ctx.strokeStyle = "#5a2a0a"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X - 10, Y - 10); ctx.lineTo(X + 10, Y - 10); ctx.moveTo(X, Y - 20); ctx.lineTo(X, Y); ctx.stroke(); return true; }
    case "lampd": { ctx.fillStyle = "#3a3a3a"; ctx.fillRect(X - 1.5, Y - 40, 3, 14); ctx.fillStyle = "#2f6f3a"; ctx.beginPath(); ctx.moveTo(X - 12, Y - 40); ctx.lineTo(X + 12, Y - 40); ctx.lineTo(X + 6, Y - 50); ctx.lineTo(X - 6, Y - 50); ctx.fill(); return true; }
    case "badge": { ctx.fillStyle = "#ffd23f"; ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = i % 2 ? 6 : 11; ctx.lineTo(X + Math.cos(a) * r, Y - 14 + Math.sin(a) * r); } ctx.fill(); return true; }
    case "scart": { ctx.strokeStyle = "#9aa3ad"; ctx.lineWidth = 2; ctx.strokeRect(X - 18, Y - 30, 36, 20); ctx.beginPath(); ctx.moveTo(X + 18, Y - 30); ctx.lineTo(X + 26, Y - 38); ctx.stroke(); ctx.fillStyle = "#333"; ctx.beginPath(); ctx.arc(X - 12, Y - 4, 4, 0, P); ctx.arc(X + 12, Y - 4, 4, 0, P); ctx.fill(); return true; }
    case "fireplace": { ctx.fillStyle = "#7a6a5a"; ctx.fillRect(X - 36, Y, 72, 60); ctx.fillStyle = "#2a1a0a"; rr(ctx, X - 24, Y + 18, 48, 42, 20); ctx.fill(); for (let k = 0; k < 3; k++) { const f = Math.sin(t * 12 + k * 2) * 4; ctx.fillStyle = ["#ff5a1f", "#ff9a1f", "#ffe066"][k]; ctx.beginPath(); ctx.moveTo(X - 16 + k * 5, Y + 58); ctx.quadraticCurveTo(X, Y + 26 + k * 8 + f, X + 16 - k * 5, Y + 58); ctx.fill(); } return true; }
    case "parrot": { const b = Math.sin(t * 3) * 2; ctx.fillStyle = "#6b4423"; ctx.fillRect(X - 14, Y + 6, 28, 3); ctx.fillStyle = "#e33"; ctx.beginPath(); ctx.ellipse(X, Y - 4 + b, 7, 11, 0, 0, P); ctx.fill(); ctx.fillStyle = "#36c"; ctx.beginPath(); ctx.ellipse(X + 3, Y - 2 + b, 4, 8, .3, 0, P); ctx.fill(); ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.moveTo(X - 6, Y - 12 + b); ctx.lineTo(X - 12, Y - 9 + b); ctx.lineTo(X - 6, Y - 8 + b); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(X - 2, Y - 12 + b, 2.4, 0, P); ctx.fill(); ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(X - 2.4, Y - 12 + b, 1.1, 0, P); ctx.fill(); return true; }
    case "hammock": { ctx.fillStyle = "#6b4423"; ctx.fillRect(X - 44, Y - 40, 5, 40); ctx.fillRect(X + 39, Y - 40, 5, 40); ctx.fillStyle = "#e8c070"; ctx.beginPath(); ctx.moveTo(X - 40, Y - 34); ctx.quadraticCurveTo(X, Y - 4 + Math.sin(t) * 3, X + 40, Y - 34); ctx.quadraticCurveTo(X, Y - 18, X - 40, Y - 34); ctx.fill(); return true; }
    case "fish": { ctx.fillStyle = "#9ac"; ctx.beginPath(); ctx.ellipse(X, Y - 36, 10, 4, 0, 0, P); ctx.fill(); ctx.beginPath(); ctx.moveTo(X + 8, Y - 36); ctx.lineTo(X + 14, Y - 40); ctx.lineTo(X + 14, Y - 32); ctx.fill(); return true; }
    case "stairs": { for (let k = 0; k < 6; k++) { box(ctx, X - 24 + k * 4, Y - 8 - k * 12, 48 - k * 8, 12, "#8a7a6a", 1); } return true; }
    case "lens": { ctx.fillStyle = "#5a5f6a"; ctx.fillRect(X - 20, Y - 20, 40, 20); ctx.fillStyle = `rgba(255,240,160,${.6 + .3 * Math.sin(t * 2)})`; ctx.shadowColor = "#ffe9a8"; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(X, Y - 40, 18, 0, P); ctx.fill(); ctx.shadowBlur = 0; return true; }
    case "loom": { ctx.fillStyle = "#8a5a33"; ctx.fillRect(X - 26, Y - 54, 4, 54); ctx.fillRect(X + 22, Y - 54, 4, 54); ctx.fillStyle = "#e8d8b0"; ctx.fillRect(X - 22, Y - 48, 44, 34); ctx.fillStyle = "#3b6fb0"; for (let k = 0; k < 4; k++) ctx.fillRect(X - 22, Y - 44 + k * 8, 44, 3); return true; }
    case "pillar": { shadowE(ctx, X, Y, 22); const c = m.style === "castle" ? "#9da3ab" : "#e3c58a"; box(ctx, X - 18, Y - 14, 36, 14, shade(c, .9), 2); box(ctx, X - 13, Y - 110, 26, 98, c, 2, false); ctx.fillStyle = "rgba(0,0,0,.1)"; for (let k = 0; k < 3; k++) ctx.fillRect(X - 9 + k * 7, Y - 108, 2, 94); box(ctx, X - 18, Y - 120, 36, 12, shade(c, .9), 2); if (m.style === "temple" || m.style === "tomb") { ctx.fillStyle = "#2b6cb0"; ctx.fillRect(X - 13, Y - 100, 26, 4); } return true; }
    case "altar": { shadowE(ctx, X, Y, 50); box(ctx, X - 50, Y - 30, 100, 30, "#d9b26b", 3); ctx.fillStyle = "#d4af37"; ctx.fillRect(X - 50, Y - 30, 100, 4); for (const dx of [-30, 30]) { ctx.fillStyle = "#ffd23f"; ctx.shadowColor = "#ffd23f"; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(X + dx, Y - 38, 4 + Math.sin(t * 8 + dx) * 1, 0, P); ctx.fill(); ctx.shadowBlur = 0; } return true; }
    case "statueg": { ctx.save(); drawChar(ctx, { look: { skin: "#d4af37", hair: "#111", hs: "bald", shirt: "#d4af37", pants: "#d4af37", hat: "nemes", hatColor: "#2b6cb0", collar: "#2b6cb0" } }, X, Y + 70, { s: 1.4, t: 0 }); ctx.restore(); return true; }
    case "jarg": case "gold": { shadowE(ctx, X, Y, 16); if (o.type === "gold") { for (let k = 0; k < 9; k++) { ctx.fillStyle = k % 2 ? "#ffd23f" : "#e8b23a"; ctx.beginPath(); ctx.ellipse(X - 14 + (k % 5) * 7, Y - 4 - Math.floor(k / 5) * 5, 6, 3, 0, 0, P); ctx.fill(); } ctx.fillStyle = "#fff"; ctx.globalAlpha = .5 + .5 * Math.sin(t * 4 + o.x); ctx.fillRect(X - 2, Y - 14, 2, 2); ctx.globalAlpha = 1; } else { box(ctx, X - 12, Y - 30, 24, 30, "#d4af37", 10); ctx.fillStyle = "#2b6cb0"; ctx.fillRect(X - 12, Y - 20, 24, 3); } return true; }
    case "oven": { shadowE(ctx, X, Y, 34); ctx.fillStyle = "#a8603a"; ctx.beginPath(); ctx.moveTo(X - 34, Y); ctx.lineTo(X - 34, Y - 30); ctx.quadraticCurveTo(X, Y - 74, X + 34, Y - 30); ctx.lineTo(X + 34, Y); ctx.fill(); ctx.fillStyle = "#2a1a0a"; rr(ctx, X - 14, Y - 30, 28, 30, 12); ctx.fill(); ctx.fillStyle = `rgba(255,140,40,${.6 + .3 * Math.sin(t * 6)})`; rr(ctx, X - 10, Y - 16, 20, 14, 6); ctx.fill(); return true; }
    case "bread": { for (let k = 0; k < 4; k++) { ctx.fillStyle = "#d9a04a"; ctx.beginPath(); ctx.ellipse(X - 30 + k * 20, Y - 50, 9, 6, 0, 0, P); ctx.fill(); ctx.strokeStyle = "#a8742a"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X - 33 + k * 20, Y - 52); ctx.lineTo(X - 27 + k * 20, Y - 48); ctx.stroke(); } return true; }
    case "flour": { shadowE(ctx, X, Y, 12); box(ctx, X - 11, Y - 26, 22, 26, "#efe6d0", 8); ctx.fillStyle = "#8a6a3a"; ctx.font = "bold 8px system-ui"; ctx.textAlign = "center"; ctx.fillText("FLOUR", X, Y - 10); return true; }
    case "target": { for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? "#fff" : "#c33"; ctx.beginPath(); ctx.arc(X, Y + 24, 20 - k * 5, 0, P); ctx.fill(); } ctx.strokeStyle = "#6b4423"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X + 2, Y + 22); ctx.lineTo(X + 18, Y + 12); ctx.stroke(); return true; }
    case "forge": { shadowE(ctx, X, Y, 40); box(ctx, X - 40, Y - 44, 80, 44, "#6a6a70", 4); ctx.fillStyle = "#2a1a0a"; rr(ctx, X - 26, Y - 36, 52, 22, 6); ctx.fill(); ctx.fillStyle = `rgba(255,120,30,${.7 + .3 * Math.sin(t * 7)})`; ctx.shadowColor = "#ff7a1f"; ctx.shadowBlur = 16; rr(ctx, X - 22, Y - 30, 44, 12, 5); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = "#555"; ctx.fillRect(X - 10, Y - 90, 20, 46); return true; }
    case "anvil": { shadowE(ctx, X, Y, 22); ctx.fillStyle = "#3a3d44"; ctx.fillRect(X - 8, Y - 14, 16, 14); ctx.beginPath(); ctx.moveTo(X - 24, Y - 26); ctx.lineTo(X + 18, Y - 26); ctx.lineTo(X + 26, Y - 22); ctx.lineTo(X + 14, Y - 14); ctx.lineTo(X - 14, Y - 14); ctx.fill(); if (Math.sin(t * 3) > .9) { ctx.fillStyle = "#ffd23f"; for (let k = 0; k < 5; k++) ctx.fillRect(X - 6 + Math.random() * 12, Y - 34 - Math.random() * 14, 2, 2); } return true; }
    case "throne": { shadowE(ctx, X, Y, 34); box(ctx, X - 30, Y - 90, 60, 70, "#d4af37", 8); box(ctx, X - 24, Y - 80, 48, 54, "#8a1d2a", 6); box(ctx, X - 34, Y - 34, 68, 34, "#d4af37", 4); ctx.fillStyle = "#4fe3ff"; ctx.beginPath(); ctx.arc(X, Y - 94, 6, 0, P); ctx.fill(); return true; }
    case "armor": { drawChar(ctx, { look: { skin: "#9aa3ad", hair: "#555", hs: "bald", shirt: "#9aa3ad", pants: "#7a838d", hat: "helmet", hatColor: "#9aa3ad", armor: true, eyes: "#222" } }, X, Y, { s: 1.1, t: 0 }); return true; }
    case "cauldron": { shadowE(ctx, X, Y, 30); ctx.fillStyle = "#2a2a30"; ctx.beginPath(); ctx.arc(X, Y - 22, 26, 0, Math.PI); ctx.fill(); ctx.fillRect(X - 28, Y - 26, 56, 6); ctx.fillStyle = `rgba(125,255,106,${.7 + .2 * Math.sin(t * 3)})`; ctx.beginPath(); ctx.ellipse(X, Y - 24, 24, 6, 0, 0, P); ctx.fill(); for (let k = 0; k < 4; k++) { ctx.fillStyle = "rgba(160,255,140,.6)"; ctx.beginPath(); ctx.arc(X - 12 + k * 8, Y - 28 - ((t * 24 + k * 11) % 40), 3 + k % 2, 0, P); ctx.fill(); } return true; }
    case "orb": { ctx.fillStyle = "#3a2a1a"; ctx.fillRect(X - 10, Y - 20, 20, 20); const g = ctx.createRadialGradient(X - 4, Y - 36, 2, X, Y - 32, 14); g.addColorStop(0, "#fff"); g.addColorStop(1, "#8a4fff"); ctx.fillStyle = g; ctx.shadowColor = "#8a4fff"; ctx.shadowBlur = 18 + Math.sin(t * 3) * 6; ctx.beginPath(); ctx.arc(X, Y - 32, 13, 0, P); ctx.fill(); ctx.shadowBlur = 0; return true; }
    case "holo": { ctx.fillStyle = "#30323d"; ctx.beginPath(); ctx.ellipse(X, Y - 4, 22, 7, 0, 0, P); ctx.fill(); ctx.globalAlpha = .45 + .15 * Math.sin(t * 5); ctx.fillStyle = "#4fe3ff"; ctx.beginPath(); ctx.moveTo(X - 20, Y - 6); ctx.lineTo(X - 30, Y - 74); ctx.lineTo(X + 30, Y - 74); ctx.lineTo(X + 20, Y - 6); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = "#e6fbff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y - 42, 14, t, t + 4.5); ctx.stroke(); return true; }
    case "tankf": { shadowE(ctx, X, Y, 22); box(ctx, X - 20, Y - 76, 40, 76, "#4a5a6f", 10); ctx.fillStyle = `rgba(79,227,255,${.45 + .2 * Math.sin(t * 2 + o.x)})`; rr(ctx, X - 13, Y - 68, 26, 56, 8); ctx.fill(); for (let k = 0; k < 3; k++) { ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.arc(X - 6 + k * 6, Y - 16 - ((t * 18 + k * 13) % 50), 2.5, 0, P); ctx.fill(); } return true; }
    case "robotarm": { ctx.strokeStyle = "#9aa3b8"; ctx.lineWidth = 8; ctx.lineCap = "round"; const a = Math.sin(t * 1.5) * .5; ctx.beginPath(); ctx.moveTo(X, Y + 4); ctx.lineTo(X + Math.sin(a) * 30, Y + 30); ctx.lineTo(X + Math.sin(a) * 30 + Math.cos(a * 2) * 24, Y + 46); ctx.stroke(); ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(X + Math.sin(a) * 30, Y + 30, 5, 0, P); ctx.fill(); return true; }
    case "robodog": { const w = Math.sin(t * 8) * 2; shadowE(ctx, X, Y, 14); ctx.fillStyle = "#c9d3e2"; rr(ctx, X - 14, Y - 20, 28, 12, 5); ctx.fill(); ctx.fillRect(X - 12, Y - 8, 3, 8 + w); ctx.fillRect(X + 9, Y - 8, 3, 8 - w); rr(ctx, X + 10, Y - 30, 14, 12, 4); ctx.fill(); ctx.fillStyle = "#4fe3ff"; ctx.fillRect(X + 16, Y - 26, 5, 3); return true; }
    case "plant": { ctx.fillStyle = "#b0603a"; rr(ctx, X - 10, Y - 16, 20, 16, 3); ctx.fill(); ctx.fillStyle = "#3c9a3f"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(X + (k - 2) * 6, Y - 28, 5, 14, (k - 2) * .3, 0, P); ctx.fill(); } return true; }

    /* ---------------- containers (open = already looted today) ---------------- */
    case "fridge": { shadowE(ctx, X, Y, 22); box(ctx, X - 20, Y - 72, 40, 72, "#e9eef2", 6); ctx.strokeStyle = "#9aa3ad"; ctx.beginPath(); ctx.moveTo(X - 20, Y - 46); ctx.lineTo(X + 20, Y - 46); ctx.stroke(); ctx.fillStyle = "#9aa3ad"; ctx.fillRect(X + 12, Y - 66, 3, 14); ctx.fillRect(X + 12, Y - 40, 3, 18); if (open) { ctx.fillStyle = "#cfe9ff"; ctx.fillRect(X - 18, Y - 44, 30, 40); ctx.fillStyle = "rgba(0,0,0,.1)"; ctx.fillRect(X - 18, Y - 26, 30, 2); } else { ctx.fillStyle = "#ff6b6b"; ctx.beginPath(); ctx.arc(X - 8, Y - 58, 3, 0, P); ctx.fill(); ctx.fillStyle = "#ffd23f"; ctx.fillRect(X - 4, Y - 62, 6, 6); } return true; }
    case "cupboard": case "cabinet": { shadowE(ctx, X, Y, 26); const c = o.type === "cabinet" ? "#e9eef2" : "#9a6a3a"; box(ctx, X - 26, Y - 64, 52, 64, c, 4); ctx.strokeStyle = shade(c, .6); ctx.beginPath(); ctx.moveTo(X, Y - 62); ctx.lineTo(X, Y - 2); ctx.stroke(); if (o.type === "cabinet") { ctx.fillStyle = "#e33"; ctx.fillRect(X - 3, Y - 58, 6, 16); ctx.fillRect(X - 8, Y - 53, 16, 6); } if (open) { ctx.fillStyle = shade(c, .4); ctx.fillRect(X + 1, Y - 62, 23, 60); ctx.fillStyle = shade(c, 1.1); ctx.beginPath(); ctx.moveTo(X + 24, Y - 62); ctx.lineTo(X + 36, Y - 58); ctx.lineTo(X + 36, Y - 6); ctx.lineTo(X + 24, Y - 2); ctx.fill(); } else { ctx.fillStyle = "#d4af37"; ctx.fillRect(X - 6, Y - 34, 3, 6); ctx.fillRect(X + 3, Y - 34, 3, 6); } return true; }
    case "locker": { shadowE(ctx, X, Y, 18); box(ctx, X - 16, Y - 74, 32, 74, o.c || "#5a7a9a", 3); ctx.fillStyle = "rgba(0,0,0,.3)"; for (let k = 0; k < 4; k++) ctx.fillRect(X - 10, Y - 66 + k * 5, 20, 2); if (open) { ctx.fillStyle = "#1b2433"; ctx.fillRect(X - 14, Y - 72, 28, 70); ctx.fillStyle = shade(o.c || "#5a7a9a", 1.2); ctx.beginPath(); ctx.moveTo(X + 14, Y - 72); ctx.lineTo(X + 26, Y - 68); ctx.lineTo(X + 26, Y - 4); ctx.lineTo(X + 14, Y - 2); ctx.fill(); } else { ctx.fillStyle = "#ddd"; ctx.fillRect(X + 8, Y - 40, 3, 8); } return true; }
    case "desk": { shadowE(ctx, X, Y, 34); box(ctx, X - 36, Y - 36, 72, 36, "#8a5a33", 4); ctx.fillStyle = shade("#8a5a33", .7); for (let k = 0; k < 2; k++) ctx.fillRect(X + 4, Y - 30 + k * 14, 28, 10); ctx.fillStyle = "#d4af37"; ctx.fillRect(X + 16, Y - 26, 6, 2); if (open) { ctx.fillStyle = "#2a1a0a"; ctx.fillRect(X + 4, Y - 18, 28, 12); } ctx.fillStyle = "#333"; ctx.fillRect(X - 30, Y - 50, 22, 14); ctx.fillStyle = "#7cc4ff"; ctx.fillRect(X - 28, Y - 48, 18, 10); return true; }
    case "weaponrack": { shadowE(ctx, X, Y, 30); box(ctx, X - 32, Y - 70, 64, 70, "#5a3a1f", 3); if (!open) { ctx.strokeStyle = "#c9ced6"; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(X - 18 + k * 18, Y - 64); ctx.lineTo(X - 18 + k * 18, Y - 14); ctx.stroke(); } ctx.fillStyle = "#d4af37"; for (let k = 0; k < 3; k++) ctx.fillRect(X - 24 + k * 18, Y - 22, 12, 4); } else { ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(X - 26, Y - 64, 52, 56); } return true; }
    case "jar": { shadowE(ctx, X, Y, 14); box(ctx, X - 13, Y - 34, 26, 34, "#c9824a", 12); ctx.fillStyle = "#3b6fb0"; ctx.fillRect(X - 12, Y - 24, 24, 3); if (open) { ctx.fillStyle = "#3a2010"; ctx.beginPath(); ctx.ellipse(X, Y - 34, 8, 3, 0, 0, P); ctx.fill(); } else { box(ctx, X - 9, Y - 40, 18, 7, "#a8603a", 3); } return true; }
    case "sarcophagus": { shadowE(ctx, X, Y, 46); box(ctx, X - 44, Y - 34, 88, 34, "#d4af37", 10); if (!open) { box(ctx, X - 40, Y - 44, 80, 20, "#e8c050", 10); ctx.fillStyle = "#2b6cb0"; for (let k = 0; k < 5; k++) ctx.fillRect(X - 30 + k * 14, Y - 40, 6, 12); ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.arc(X - 30, Y - 34, 6, 0, P); ctx.fill(); } else { ctx.fillStyle = "#2a1a0a"; rr(ctx, X - 38, Y - 30, 76, 20, 8); ctx.fill(); box(ctx, X + 36, Y - 30, 30, 18, "#e8c050", 6); } return true; }
    case "vending": { shadowE(ctx, X, Y, 18); box(ctx, X - 18, Y - 80, 36, 80, "#2a2350", 4); ctx.fillStyle = "rgba(79,227,255,.35)"; ctx.fillRect(X - 13, Y - 74, 20, 50); const cols = ["#ff4fa3", "#ffd23f", "#7dff6a", "#4fe3ff"]; if (!open) for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) { ctx.fillStyle = cols[(r + k) % 4]; ctx.fillRect(X - 11 + k * 9, Y - 70 + r * 12, 7, 8); } ctx.fillStyle = "#ff4fa3"; ctx.shadowColor = "#ff4fa3"; ctx.shadowBlur = 8; ctx.fillRect(X - 16, Y - 80, 32, 3); ctx.shadowBlur = 0; return true; }
    case "chest": case "crate": case "barrel": {
      if (o.type === "chest") { shadowE(ctx, X, Y, 18); box(ctx, X - 18, Y - 22, 36, 22, "#8a5a2b", 3); if (open) { ctx.fillStyle = "#3a2010"; ctx.fillRect(X - 15, Y - 24, 30, 4); box(ctx, X - 18, Y - 38, 36, 12, "#8a5a2b", 5); } else { box(ctx, X - 19, Y - 30, 38, 12, "#9a6a3a", 6); ctx.fillStyle = "#d4af37"; ctx.fillRect(X - 19, Y - 20, 38, 3); ctx.fillRect(X - 3, Y - 22, 6, 8); } }
      else if (o.type === "crate") { shadowE(ctx, X, Y, 14); box(ctx, X - 13, Y - 24, 26, 24, "#a8783f", 2); ctx.strokeStyle = "#6b4a22"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X - 13, Y - 24); ctx.lineTo(X + 13, Y); ctx.stroke(); if (open) { ctx.fillStyle = "#3a2010"; ctx.fillRect(X - 11, Y - 26, 22, 4); } }
      else { shadowE(ctx, X, Y, 12); box(ctx, X - 11, Y - 28, 22, 28, o.toxic ? "#3d6b2a" : "#8a5a2b", 6); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(X - 11, Y - 20, 22, 3); ctx.fillRect(X - 11, Y - 9, 22, 3); if (o.toxic) { ctx.fillStyle = "#7dff6a"; ctx.shadowColor = "#7dff6a"; ctx.shadowBlur = 12; ctx.beginPath(); ctx.ellipse(X, Y - 28, 10, 4, 0, 0, P); ctx.fill(); ctx.shadowBlur = 0; } }
      return true;
    }

    /* ---------------- extra outdoor structures ---------------- */
    case "lighthouse": {
      shadowE(ctx, X, Y, 50, 12);
      const g = ctx.createLinearGradient(X - 30, 0, X + 30, 0); g.addColorStop(0, "#f4f4f0"); g.addColorStop(1, "#c9ced6");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X - 34, Y); ctx.lineTo(X - 22, Y - 190); ctx.lineTo(X + 22, Y - 190); ctx.lineTo(X + 34, Y); ctx.fill();
      ctx.fillStyle = "#c33"; for (let k = 0; k < 3; k++) { const y0 = Y - 40 - k * 56, w0 = 34 - (40 + k * 56) * .063; ctx.beginPath(); ctx.moveTo(X - w0, y0); ctx.lineTo(X - w0 + 3, y0 - 22); ctx.lineTo(X + w0 - 3, y0 - 22); ctx.lineTo(X + w0, y0); ctx.fill(); }
      ctx.fillStyle = "#333"; ctx.fillRect(X - 28, Y - 196, 56, 8); ctx.fillStyle = "#ffe9a8"; ctx.shadowColor = "#ffe9a8"; ctx.shadowBlur = 20; ctx.fillRect(X - 16, Y - 222, 32, 26); ctx.shadowBlur = 0;
      ctx.fillStyle = "#c33"; ctx.beginPath(); ctx.moveTo(X - 22, Y - 222); ctx.lineTo(X, Y - 244); ctx.lineTo(X + 22, Y - 222); ctx.fill();
      if (env && (env.night > .3 || env.weather === "storm" || env.weather === "fog")) { const a = t * 1.2; ctx.fillStyle = "rgba(255,240,170,.18)"; ctx.beginPath(); ctx.moveTo(X, Y - 210); ctx.lineTo(X + Math.cos(a) * 420, Y - 210 + Math.sin(a) * 160 - 40); ctx.lineTo(X + Math.cos(a) * 420, Y - 210 + Math.sin(a) * 160 + 40); ctx.fill(); }
      ctx.fillStyle = "#3a2516"; rr(ctx, X - 11, Y - 34, 22, 34, 10); ctx.fill();
      return true;
    }
    case "windmill": {
      shadowE(ctx, X, Y, 46, 12);
      const g = ctx.createLinearGradient(X - 34, 0, X + 34, 0); g.addColorStop(0, "#efe2c4"); g.addColorStop(1, "#c9b896");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X - 38, Y); ctx.lineTo(X - 26, Y - 130); ctx.lineTo(X + 26, Y - 130); ctx.lineTo(X + 38, Y); ctx.fill();
      ctx.fillStyle = m.snowy ? "#f4f8fb" : "#8a3a2a"; ctx.beginPath(); ctx.moveTo(X - 32, Y - 128); ctx.lineTo(X, Y - 164); ctx.lineTo(X + 32, Y - 128); ctx.fill();
      ctx.fillStyle = "#5a3a1f"; rr(ctx, X - 12, Y - 36, 24, 36, 10); ctx.fill(); ctx.fillStyle = "#5a3a1f"; ctx.fillRect(X - 6, Y - 90, 12, 14);
      const a = t * (env && env.weather === "storm" ? 2.6 : .9);
      // the sails turn: redraw rotating version on top
      ctx.save(); ctx.translate(X, Y - 130); ctx.rotate(a); ctx.globalCompositeOperation = "source-over";
      for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.fillStyle = "#6b4423"; ctx.fillRect(-2, 0, 4, 80); ctx.fillStyle = "#f2ead8"; ctx.fillRect(3, 14, 18, 64); ctx.strokeStyle = "#a08a6a"; ctx.lineWidth = 1; for (let s2 = 0; s2 < 4; s2++) { ctx.beginPath(); ctx.moveTo(3, 18 + s2 * 16); ctx.lineTo(21, 18 + s2 * 16); ctx.stroke(); } }
      ctx.fillStyle = "#3a2516"; ctx.beginPath(); ctx.arc(0, 0, 7, 0, P); ctx.fill(); ctx.restore();
      return true;
    }
    case "stall": {
      shadowE(ctx, X, Y, 46, 10);
      ctx.fillStyle = "#6b4423"; ctx.fillRect(X - 42, Y - 70, 5, 70); ctx.fillRect(X + 37, Y - 70, 5, 70);
      box(ctx, X - 46, Y - 30, 92, 26, "#8a5a33", 3);
      const c = o.c || "#c33";
      for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? "#f4f0e0" : c; ctx.beginPath(); ctx.moveTo(X - 50 + k * 16.6, Y - 70); ctx.lineTo(X - 50 + (k + 1) * 16.6, Y - 70); ctx.lineTo(X - 50 + (k + 1) * 16.6, Y - 58); ctx.quadraticCurveTo(X - 50 + (k + .5) * 16.6, Y - 52, X - 50 + k * 16.6, Y - 58); ctx.fill(); }
      const goods = o.goods || ["#e33", "#fc3", "#3a6", "#f80"];
      for (let k = 0; k < 8; k++) { ctx.fillStyle = goods[k % goods.length]; ctx.beginPath(); ctx.arc(X - 34 + k * 9.6, Y - 34 - (k % 2) * 4, 5, 0, P); ctx.fill(); }
      return true;
    }
    case "wtower": {
      shadowE(ctx, X, Y, 36, 10);
      const g = ctx.createLinearGradient(X - 28, 0, X + 28, 0); g.addColorStop(0, "#8a8aa8"); g.addColorStop(1, "#5a5a78");
      ctx.fillStyle = g; ctx.fillRect(X - 28, Y - 170, 56, 170);
      ctx.fillStyle = "rgba(0,0,0,.12)"; for (let k = 0; k < 10; k++) ctx.fillRect(X - 28, Y - 16 - k * 16, 56, 2);
      ctx.fillStyle = m.snowy ? "#f4f8fb" : "#4a2a8a"; ctx.beginPath(); ctx.moveTo(X - 36, Y - 168); ctx.lineTo(X, Y - 240); ctx.lineTo(X + 36, Y - 168); ctx.fill();
      ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(X, Y - 244, 5, 0, P); ctx.fill();
      ctx.fillStyle = `rgba(190,140,255,${.6 + .3 * Math.sin(t * 2)})`; ctx.shadowColor = "#b48cff"; ctx.shadowBlur = 14; rr(ctx, X - 9, Y - 140, 18, 26, 9); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = "#2a1a3a"; rr(ctx, X - 12, Y - 38, 24, 38, 12); ctx.fill();
      return true;
    }
    case "bus": {
      ctx.save(); ctx.translate(X, Y);
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0, 4, 100, 16, 0, 0, P); ctx.fill();
      box(ctx, -96, -60, 192, 62, "#e8b23a", 10); ctx.fillStyle = "#1b2433"; for (let k = 0; k < 6; k++) { rr(ctx, -84 + k * 28, -52, 22, 18, 3); ctx.fill(); }
      ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(-60, 2, 11, 0, P); ctx.arc(60, 2, 11, 0, P); ctx.fill();
      ctx.fillStyle = "#333"; ctx.font = "bold 12px system-ui"; ctx.textAlign = "center"; ctx.fillText("SCHOOL BUS", 0, -18);
      if (m.dark) { ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-40, -50); ctx.lineTo(-30, -40); ctx.lineTo(-36, -34); ctx.stroke(); }
      ctx.restore(); return true;
    }
    case "trafficlight": { ctx.fillStyle = "#2b2b2b"; ctx.fillRect(X - 2, Y - 70, 4, 70); box(ctx, X - 8, Y - 96, 16, 34, "#2b2b2b", 4); const ph = Math.floor(t / 2) % 3; ["#f33", "#fc3", "#3c6"].forEach((c, k) => { ctx.fillStyle = (m.dark ? (k === 1 && Math.sin(t * 4) > 0) : ph === k) ? c : "#444"; ctx.beginPath(); ctx.arc(X, Y - 90 + k * 10, 3.6, 0, P); ctx.fill(); }); return true; }
    case "hydrant": { shadowE(ctx, X, Y, 8); box(ctx, X - 7, Y - 22, 14, 22, "#d33", 4); box(ctx, X - 10, Y - 16, 20, 5, "#b22", 2); return true; }
    case "trash": { shadowE(ctx, X, Y, 12); box(ctx, X - 11, Y - 28, 22, 28, "#4a6a4a", 3); box(ctx, X - 13, Y - 32, 26, 6, "#3a5a3a", 2); if (m.dark) { ctx.fillStyle = "#ccc"; ctx.beginPath(); ctx.arc(X + 14, Y - 2, 4, 0, P); ctx.fill(); ctx.fillStyle = "#a33"; ctx.fillRect(X - 20, Y - 4, 8, 4); } return true; }
    case "mailbox": { ctx.fillStyle = "#555"; ctx.fillRect(X - 2, Y - 30, 4, 30); box(ctx, X - 10, Y - 44, 20, 16, "#2a4a8a", 6); ctx.fillStyle = "#c33"; ctx.fillRect(X + 8, Y - 46, 3, 10); return true; }
    case "flowers": { const cols = m.season === "autumn" ? ["#d9a03a", "#c9572a"] : m.season === "winter" ? null : ["#ff6b9a", "#ffd23f", "#fff", "#b48cff"]; if (!cols) return true; for (let k = 0; k < 7; k++) { const fx = X + Math.sin(o.x * 9 + k * 2.1) * 16, fy = Y + Math.cos(o.y * 7 + k * 1.7) * 8; ctx.strokeStyle = "#3c8a3a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 8); ctx.stroke(); ctx.fillStyle = cols[k % cols.length]; ctx.beginPath(); ctx.arc(fx, fy - 9, 3, 0, P); ctx.fill(); } return true; }
    case "haystack": { shadowE(ctx, X, Y, 26); ctx.fillStyle = "#e0c05a"; ctx.beginPath(); ctx.moveTo(X - 28, Y); ctx.quadraticCurveTo(X - 26, Y - 46, X, Y - 50); ctx.quadraticCurveTo(X + 26, Y - 46, X + 28, Y); ctx.fill(); ctx.strokeStyle = "#b8963a"; ctx.lineWidth = 1.2; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(X - 20 + k * 5, Y - 4); ctx.lineTo(X - 16 + k * 4, Y - 30); ctx.stroke(); } if (m.snowy) { ctx.fillStyle = "#f4f8fb"; ctx.beginPath(); ctx.ellipse(X, Y - 46, 16, 7, 0, 0, P); ctx.fill(); } return true; }
    case "scarecrow": { ctx.fillStyle = "#6b4423"; ctx.fillRect(X - 2, Y - 60, 4, 60); ctx.fillRect(X - 26, Y - 46, 52, 4); drawChar(ctx, { look: { skin: "#e0c05a", hair: "#e0c05a", hs: "messy", shirt: "#8a3a2a", pants: "#5a5a8a", hat: "cap", hatColor: "#6b4423" } }, X, Y - 4, { s: .8, t: t * .3 }); return true; }
    case "sign": { ctx.fillStyle = "#6b4423"; ctx.fillRect(X - 2, Y - 34, 4, 34); box(ctx, X - 34, Y - 52, 68, 22, "#a8783f", 3); ctx.fillStyle = "#3a2010"; ctx.font = "bold 10px system-ui"; ctx.textAlign = "center"; ctx.fillText(o.text || "", X, Y - 37); return true; }
    case "boat": { const b = Math.sin(t * 1.6 + o.x) * 3; ctx.save(); ctx.translate(X, Y + b); ctx.fillStyle = "#6b4423"; ctx.beginPath(); ctx.moveTo(-36, -14); ctx.lineTo(36, -14); ctx.lineTo(26, 4); ctx.lineTo(-26, 4); ctx.fill(); ctx.fillStyle = "#8a5a33"; ctx.fillRect(-34, -16, 68, 4); if (o.sail) { ctx.fillStyle = "#3a2516"; ctx.fillRect(-2, -80, 4, 66); ctx.fillStyle = "#f4ead8"; ctx.beginPath(); ctx.moveTo(2, -78); ctx.lineTo(34, -24); ctx.lineTo(2, -24); ctx.fill(); } ctx.restore(); return true; }
    case "fountain": { shadowE(ctx, X, Y, 46, 14); ctx.fillStyle = "#9aa3ad"; ctx.beginPath(); ctx.ellipse(X, Y - 10, 46, 18, 0, 0, P); ctx.fill(); ctx.fillStyle = m.snowy ? "#dfeaf2" : "#4a9ad0"; ctx.beginPath(); ctx.ellipse(X, Y - 12, 38, 13, 0, 0, P); ctx.fill(); ctx.fillStyle = "#9aa3ad"; ctx.fillRect(X - 5, Y - 50, 10, 40); if (!m.snowy) { ctx.fillStyle = "rgba(200,235,255,.8)"; for (let k = 0; k < 8; k++) { const a = k / 8 * P, ph = (t * 1.5 + k * .13) % 1; ctx.beginPath(); ctx.arc(X + Math.cos(a) * ph * 30, Y - 52 + ph * 40 - Math.sin(ph * Math.PI) * 18, 2, 0, P); ctx.fill(); } } return true; }
    case "tombstone": { shadowE(ctx, X, Y, 12); box(ctx, X - 11, Y - 26, 22, 26, "#8a8f96", 10); ctx.fillStyle = "#555"; ctx.font = "bold 8px system-ui"; ctx.textAlign = "center"; ctx.fillText("RIP", X, Y - 12); return true; }
    case "billboard": { ctx.fillStyle = "#30323d"; ctx.fillRect(X - 3, Y - 60, 6, 60); const g = ctx.createLinearGradient(X - 50, 0, X + 50, 0); g.addColorStop(0, "#ff4fa3"); g.addColorStop(1, "#4fe3ff"); ctx.fillStyle = g; ctx.globalAlpha = .85; rr(ctx, X - 54, Y - 112, 108, 52, 6); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = "#0a0a20"; ctx.font = "bold 14px system-ui"; ctx.textAlign = "center"; ctx.fillText(["I WILL FLY", "I FLEW!", "I HAVE FLOWN"][Math.floor(t / 2.5 + o.x) % 3], X, Y - 82); return true; }
    case "tentd": { shadowE(ctx, X, Y, 44, 12); ctx.fillStyle = o.c || "#c9a04a"; ctx.beginPath(); ctx.moveTo(X - 48, Y); ctx.lineTo(X - 30, Y - 50); ctx.lineTo(X + 30, Y - 50); ctx.lineTo(X + 48, Y); ctx.fill(); ctx.fillStyle = "rgba(0,0,0,.15)"; for (let k = 0; k < 4; k++) ctx.fillRect(X - 30 + k * 20, Y - 50, 6, 50); ctx.fillStyle = "#3a2010"; ctx.beginPath(); ctx.moveTo(X - 10, Y); ctx.lineTo(X, Y - 30); ctx.lineTo(X + 10, Y); ctx.fill(); return true; }
    default: return false;
  }
}

/** an open-able door marker drawn on top of a building's door */
export function drawDoorMark(ctx, x, y, t, locked) {
  const X = x * TILE, Y = y * TILE;
  ctx.save();
  ctx.globalAlpha = .7 + .3 * Math.sin(t * 3);
  ctx.fillStyle = locked ? "#ff6b6b" : "#ffd23f";
  ctx.beginPath(); ctx.moveTo(X, Y - 4); ctx.lineTo(X - 8, Y - 16); ctx.lineTo(X + 8, Y - 16); ctx.fill();
  ctx.restore();
}

/* ---------------- little animals ---------------- */
export function drawCritter(ctx, c, t, m) {
  const X = c.x * TILE, Y = c.y * TILE, f = c.face || 1;
  ctx.save(); ctx.translate(X, Y); ctx.scale(f, 1);
  const leg = Math.sin(t * 12 + c.ph) * (c.moving ? 3 : 0);
  switch (c.type) {
    case "bird": case "gull": case "crow": case "butterfly": {
      const alt = c.alt || 0;
      if (alt > 0) { ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.beginPath(); ctx.ellipse(0, 0, 6, 2, 0, 0, P); ctx.fill(); }
      ctx.translate(0, -alt * TILE);
      const flap = Math.sin(t * (c.type === "butterfly" ? 18 : 12) + c.ph);
      if (c.type === "butterfly") { ctx.fillStyle = c.col; ctx.beginPath(); ctx.ellipse(-3, 0, 4, 6 * Math.abs(flap) + 1, -.4, 0, P); ctx.ellipse(3, 0, 4, 6 * Math.abs(flap) + 1, .4, 0, P); ctx.fill(); ctx.fillStyle = "#222"; ctx.fillRect(-.6, -4, 1.2, 8); break; }
      const col = c.type === "gull" ? "#f4f4f4" : c.type === "crow" ? "#1b1b22" : "#5a4a3a";
      ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-10, -flap * 5); ctx.quadraticCurveTo(-4, -3, 0, 0); ctx.quadraticCurveTo(4, -3, 10, -flap * 5); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 4, 2.5, 0, 0, P); ctx.fill();
      if (c.type === "gull") { ctx.fillStyle = "#f2a83a"; ctx.fillRect(3, -1, 3, 1.5); }
      break;
    }
    case "crab": { ctx.fillStyle = "#e0502a"; ctx.beginPath(); ctx.ellipse(0, -6, 9, 6, 0, 0, P); ctx.fill(); ctx.strokeStyle = "#c0401a"; ctx.lineWidth = 1.5; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(s * 6, -4); ctx.lineTo(s * (12 + k), -1 + k * 2 + (k % 2 ? leg : -leg) * .3); ctx.stroke(); } ctx.fillStyle = "#e0502a"; ctx.beginPath(); ctx.arc(-11, -12 + Math.sin(t * 6) * 2, 3.5, 0, P); ctx.arc(11, -12 - Math.sin(t * 6) * 2, 3.5, 0, P); ctx.fill(); ctx.fillStyle = "#111"; ctx.fillRect(-3, -13, 2, 3); ctx.fillRect(1, -13, 2, 3); break; }
    case "camel": { ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(0, 0, 26, 6, 0, 0, P); ctx.fill(); ctx.fillStyle = "#c9944a"; for (const lx of [-14, -8, 10, 16]) ctx.fillRect(lx, -28, 4, 28 + (lx > 0 ? leg : -leg) * .4); ctx.beginPath(); ctx.ellipse(0, -32, 22, 11, 0, 0, P); ctx.fill(); ctx.beginPath(); ctx.arc(-6, -42, 9, Math.PI, 0); ctx.arc(8, -42, 8, Math.PI, 0); ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = "#c9944a"; ctx.beginPath(); ctx.moveTo(18, -34); ctx.quadraticCurveTo(30, -40, 28, -58); ctx.stroke(); ctx.beginPath(); ctx.ellipse(32, -58, 7, 4, .2, 0, P); ctx.fill(); ctx.fillStyle = "#111"; ctx.fillRect(31, -60, 2, 2); ctx.fillStyle = "#c33"; ctx.fillRect(-12, -46, 22, 5); break; }
    case "sheep": { ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(0, 0, 14, 4, 0, 0, P); ctx.fill(); ctx.fillStyle = "#333"; for (const lx of [-8, -3, 4, 9]) ctx.fillRect(lx, -10, 3, 10 + (lx > 0 ? leg : -leg) * .3); ctx.fillStyle = "#f4f4f0"; for (const [dx, dy] of [[-8, -16], [0, -19], [8, -16], [-4, -12], [5, -12]]) { ctx.beginPath(); ctx.arc(dx, dy, 7, 0, P); ctx.fill(); } ctx.fillStyle = "#333"; ctx.beginPath(); ctx.ellipse(14, -18, 5, 6, 0, 0, P); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(14, -20, 2, 2); break; }
    case "chicken": { ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(0, 0, 7, 2.5, 0, 0, P); ctx.fill(); ctx.strokeStyle = "#e0a02a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-2, -6); ctx.lineTo(-2 + leg * .3, 0); ctx.moveTo(2, -6); ctx.lineTo(2 - leg * .3, 0); ctx.stroke(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(0, -10, 7, 6, 0, 0, P); ctx.fill(); ctx.beginPath(); ctx.arc(5, -16 + (c.peck ? 4 : 0), 4, 0, P); ctx.fill(); ctx.fillStyle = "#e33"; ctx.fillRect(4, -21 + (c.peck ? 4 : 0), 3, 3); ctx.fillStyle = "#f2a83a"; ctx.fillRect(8, -16 + (c.peck ? 4 : 0), 3, 2); break; }
    case "rat": { ctx.fillStyle = "#6a5f5a"; ctx.beginPath(); ctx.ellipse(0, -4, 7, 4, 0, 0, P); ctx.fill(); ctx.beginPath(); ctx.arc(7, -5, 3, 0, P); ctx.fill(); ctx.strokeStyle = "#c99"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-7, -4); ctx.quadraticCurveTo(-14, -8 + leg, -16, -2); ctx.stroke(); break; }
    case "cat": { ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(0, 0, 12, 3, 0, 0, P); ctx.fill(); ctx.fillStyle = c.col || "#e08a3a"; for (const lx of [-7, -3, 4, 8]) ctx.fillRect(lx, -8, 2.5, 8 + (lx > 0 ? leg : -leg) * .3); ctx.beginPath(); ctx.ellipse(0, -11, 11, 5, 0, 0, P); ctx.fill(); ctx.beginPath(); ctx.arc(11, -15, 5, 0, P); ctx.fill(); ctx.beginPath(); ctx.moveTo(8, -18); ctx.lineTo(9, -24); ctx.lineTo(12, -19); ctx.moveTo(12, -19); ctx.lineTo(15, -23); ctx.lineTo(15, -17); ctx.fill(); ctx.strokeStyle = c.col || "#e08a3a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-10, -12); ctx.quadraticCurveTo(-18, -16, -16, -24 + Math.sin(t * 3) * 2); ctx.stroke(); break; }
    case "robodog": { ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(0, 0, 12, 3, 0, 0, P); ctx.fill(); ctx.fillStyle = "#c9d3e2"; rr(ctx, -12, -18, 24, 10, 4); ctx.fill(); ctx.fillRect(-10, -8, 3, 8 + leg * .3); ctx.fillRect(7, -8, 3, 8 - leg * .3); rr(ctx, 8, -26, 12, 10, 3); ctx.fill(); ctx.fillStyle = "#4fe3ff"; ctx.fillRect(13, -23, 5, 2.5); ctx.strokeStyle = "#ff4fa3"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-12, -16); ctx.lineTo(-18, -22 + Math.sin(t * 10) * 2); ctx.stroke(); break; }
    case "flycar": {
      const alt = 2.2;
      ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(0, 0, 26, 6, 0, 0, P); ctx.fill();
      ctx.translate(0, -alt * TILE + Math.sin(t * 2 + c.ph) * 4);
      const g = ctx.createLinearGradient(0, -14, 0, 8); g.addColorStop(0, c.col || "#ff4fa3"); g.addColorStop(1, shade(c.col || "#ff4fa3", .5));
      ctx.fillStyle = g; rr(ctx, -30, -10, 60, 16, 8); ctx.fill(); ctx.fillStyle = "rgba(160,230,255,.85)"; rr(ctx, -12, -20, 26, 12, 6); ctx.fill();
      ctx.fillStyle = "rgba(79,227,255,.6)"; ctx.shadowColor = "#4fe3ff"; ctx.shadowBlur = 12; ctx.fillRect(-26, 6, 14, 3); ctx.fillRect(12, 6, 14, 3); ctx.shadowBlur = 0;
      ctx.fillStyle = "#fff8b0"; ctx.fillRect(26, -6, 4, 4);
      break;
    }
    case "fish": { const ph = (t * .5 + c.ph) % 3; if (ph < .9) { const k = ph / .9; ctx.translate(0, -Math.sin(k * Math.PI) * 26); ctx.rotate((k - .5) * 2.4); ctx.fillStyle = "#9ac8e8"; ctx.beginPath(); ctx.ellipse(0, 0, 8, 3.5, 0, 0, P); ctx.fill(); ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-12, -4); ctx.lineTo(-12, 4); ctx.fill(); } else if (ph < 1.3) { ctx.strokeStyle = `rgba(255,255,255,${1.3 - ph})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(0, 0, (ph - .9) * 40, (ph - .9) * 14, 0, 0, P); ctx.stroke(); } break; }
  }
  ctx.restore();
}

/* ---------------- weapons in the player's hand ---------------- */
export function drawWeapon(ctx, id, x, y, ang, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.lineCap = "round";
  switch (id) {
    case "punos": { ctx.fillStyle = "#f2c79a"; ctx.strokeStyle = "#8a5a3a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(14, 0, 6, 0, P); ctx.fill(); ctx.stroke(); break; }
    case "rama": { ctx.strokeStyle = "#7a4a22"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(34, -2); ctx.moveTo(22, -1); ctx.lineTo(30, -9); ctx.stroke(); ctx.fillStyle = "#4f9a45"; ctx.beginPath(); ctx.ellipse(31, -10, 4, 2, .4, 0, P); ctx.fill(); break; }
    case "bate": { ctx.fillStyle = "#c98f4a"; ctx.strokeStyle = "#7a4a22"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(16, -3); ctx.lineTo(38, -5.5); ctx.arc(38, 0, 5.5, -Math.PI / 2, Math.PI / 2); ctx.lineTo(16, 3); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#333"; ctx.fillRect(0, -2.5, 8, 5); break; }
    case "sarten": { ctx.fillStyle = "#333"; ctx.fillRect(0, -2, 20, 4); ctx.fillStyle = "#2b2b2b"; ctx.beginPath(); ctx.arc(30, 0, 11, 0, P); ctx.fill(); ctx.fillStyle = "#555"; ctx.beginPath(); ctx.arc(30, 0, 8, 0, P); ctx.fill(); ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(31, 0, 3.5, 0, P); ctx.fill(); break; }
    case "espada": { ctx.fillStyle = "#d4af37"; ctx.fillRect(0, -2.5, 9, 5); ctx.fillRect(8, -7, 3, 14); const g = ctx.createLinearGradient(0, -4, 0, 4); g.addColorStop(0, "#fff"); g.addColorStop(1, "#9aa3ad"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(11, -3); ctx.quadraticCurveTo(30, -6, 44, -12); ctx.quadraticCurveTo(34, 0, 11, 3); ctx.fill(); break; }
    case "tirachinas": { ctx.strokeStyle = "#7a4a22"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(12, 0); ctx.lineTo(20, -7); ctx.moveTo(12, 0); ctx.lineTo(20, 7); ctx.stroke(); ctx.strokeStyle = "#c33"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(20, -7); ctx.lineTo(16, 0); ctx.lineTo(20, 7); ctx.stroke(); break; }
    case "linterna": { ctx.fillStyle = "#3a3d44"; rr(ctx, 0, -4, 22, 8, 3); ctx.fill(); ctx.fillStyle = "#6a4fff"; ctx.fillRect(20, -6, 5, 12); break; }
    case "laser": { ctx.fillStyle = "#c9d3e2"; rr(ctx, 0, -4, 26, 8, 3); ctx.fill(); ctx.fillStyle = "#30323d"; ctx.fillRect(4, 2, 6, 8); ctx.fillStyle = "#ff4fa3"; ctx.shadowColor = "#ff4fa3"; ctx.shadowBlur = 8; ctx.fillRect(24, -2, 4, 4); ctx.shadowBlur = 0; break; }
  }
  ctx.restore();
}
