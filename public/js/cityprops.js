/* =====================================================================
   CITY & PARK PROPS: hedges, iron fences, benches, park lamps, flower
   beds, picnic tables, playground, street furniture and barricades.
   Each returns true when it drew the object.
   ===================================================================== */
import { rr, shade } from "./gfx.js";

const TILE = 40, P2 = Math.PI * 2;
const hs = (a, b = 0, c = 0) => { const x = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return x - Math.floor(x); };
const shadow = (ctx, X, Y, w, h = w * .3, a = .22) => { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath(); ctx.ellipse(X, Y, w, h, 0, 0, P2); ctx.fill(); };
function box3(ctx, x, y, w, h, top, c) { // a box with a lit top face and a darker front
  ctx.fillStyle = shade(c, .78); rr(ctx, x, y + top, w, h - top, 3); ctx.fill();
  ctx.fillStyle = shade(c, 1.08); rr(ctx, x, y, w, top + 2, 3); ctx.fill();
}

export function drawCityProp(ctx, o, t, m) {
  const X = o.x * TILE, Y = o.y * TILE, dark = m.dark, night = dark || (m.env && m.env.night > .45), snowy = m.snowy;
  switch (o.type) {
    case "hedge": { // o.len tiles; o.vert = runs down
      const leaf = dark ? ["#2c4a2a", "#36592f", "#41683a"] : m.season === "autumn" ? ["#6f7f33", "#8a8f3a", "#a5922f"] : ["#2f6b2c", "#3a7f35", "#4f9a45"];
      if (o.vert) {
        shadow(ctx, X + 4, Y + TILE * .5, 16, TILE * .55);
        ctx.fillStyle = shade(leaf[0], .8); rr(ctx, X - 13, Y - 22, 26, TILE + 22, 8); ctx.fill();
        for (let k = 0; k < 6; k++) { ctx.fillStyle = leaf[k % 3]; ctx.beginPath(); ctx.arc(X - 6 + (k % 2) * 12, Y - 18 + k * 7.5, 9, 0, P2); ctx.fill(); }
        ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(X - 9, Y - 20, 3, TILE);
        if (snowy) { ctx.fillStyle = "#f4f8fb"; rr(ctx, X - 11, Y - 24, 22, TILE + 4, 7); ctx.fill(); }
        return true;
      }
      const w = o.len * TILE;
      shadow(ctx, X + w / 2, Y + 4, w / 2 + 6, 8);
      ctx.fillStyle = shade(leaf[0], .75); rr(ctx, X, Y - 26, w, 28, 8); ctx.fill();
      ctx.fillStyle = leaf[1]; rr(ctx, X, Y - 32, w, 16, 8); ctx.fill();
      for (let k = 0; k < w / 9; k++) { ctx.fillStyle = leaf[k % 3]; ctx.beginPath(); ctx.arc(X + 5 + k * 9, Y - 30 + (k % 2) * 3, 7, 0, P2); ctx.fill(); }
      for (let k = 0; k < w / 14; k++) { ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.beginPath(); ctx.arc(X + 7 + k * 14, Y - 10, 5, 0, P2); ctx.fill(); }
      if (m.season === "spring" && !dark) for (let k = 0; k < w / 20; k++) { ctx.fillStyle = ["#fff", "#ffb3d0"][k % 2]; ctx.beginPath(); ctx.arc(X + 10 + k * 20 + hs(k, o.x) * 8, Y - 28 + hs(k, o.y) * 14, 2.2, 0, P2); ctx.fill(); }
      if (snowy) { ctx.fillStyle = "#f4f8fb"; rr(ctx, X - 1, Y - 36, w + 2, 12, 6); ctx.fill(); }
      return true;
    }
    case "ironfence": {
      const c = dark ? "#2a2c30" : "#2f3238";
      if (o.vert) { ctx.fillStyle = c; ctx.fillRect(X - 1.5, Y - 30, 3, TILE + 30); for (let k = 0; k <= 4; k++) { const yy = Y + k * TILE / 4; ctx.fillRect(X - 1.2, yy - 28, 2.4, 28); ctx.beginPath(); ctx.moveTo(X - 3, yy - 28); ctx.lineTo(X, yy - 34); ctx.lineTo(X + 3, yy - 28); ctx.fill(); } ctx.fillRect(X - 2.5, Y - 8 + 0, 5, 3); return true; }
      const w = o.len * TILE;
      ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(X, Y, w, 3);
      ctx.fillStyle = c; ctx.fillRect(X, Y - 26, w, 3); ctx.fillRect(X, Y - 8, w, 3);
      for (let xx = X; xx <= X + w; xx += 8) { ctx.fillRect(xx - 1, Y - 30, 2.2, 30); ctx.beginPath(); ctx.moveTo(xx - 3, Y - 30); ctx.lineTo(xx, Y - 36); ctx.lineTo(xx + 3, Y - 30); ctx.fill(); }
      for (let xx = X; xx <= X + w; xx += TILE) { ctx.fillStyle = shade(c, 1.2); ctx.fillRect(xx - 3, Y - 36, 6, 36); ctx.beginPath(); ctx.arc(xx, Y - 38, 4, 0, P2); ctx.fill(); ctx.fillStyle = c; }
      if (dark && hs(o.x, o.y) < .5) { ctx.save(); ctx.translate(X + w * .6, Y - 6); ctx.rotate(.5); ctx.fillStyle = c; ctx.fillRect(0, -24, 2, 24); ctx.restore(); }
      return true;
    }
    case "bench": {
      const wood = dark ? "#5a4030" : "#8a5a33";
      shadow(ctx, X, Y + 2, 30, 7);
      ctx.fillStyle = "#2b2b2b"; ctx.fillRect(X - 24, Y - 14, 4, 14); ctx.fillRect(X + 20, Y - 14, 4, 14); ctx.fillRect(X - 24, Y - 34, 4, 20); ctx.fillRect(X + 20, Y - 34, 4, 20);
      for (let k = 0; k < 3; k++) { ctx.fillStyle = shade(wood, 1 + k * .06); rr(ctx, X - 28, Y - 18 + k * 3.5 - 6, 56, 4, 2); ctx.fill(); }
      for (let k = 0; k < 2; k++) { ctx.fillStyle = shade(wood, .92 + k * .08); rr(ctx, X - 28, Y - 36 + k * 7, 56, 5, 2); ctx.fill(); }
      if (snowy) { ctx.fillStyle = "#f4f8fb"; rr(ctx, X - 27, Y - 26, 54, 5, 2); ctx.fill(); }
      return true;
    }
    case "parklamp": {
      shadow(ctx, X, Y, 9, 4);
      ctx.fillStyle = "#23262b"; ctx.fillRect(X - 3, Y - 8, 6, 8); ctx.fillRect(X - 1.8, Y - 76, 3.6, 70);
      ctx.fillStyle = "#2f3238"; ctx.beginPath(); ctx.moveTo(X - 10, Y - 76); ctx.lineTo(X + 10, Y - 76); ctx.lineTo(X + 6, Y - 92); ctx.lineTo(X - 6, Y - 92); ctx.fill();
      const on = night && !(dark && hs(o.x, o.y) < .35);
      ctx.fillStyle = on ? "#ffe9a8" : "#d9d2bd"; if (on) { ctx.shadowColor = "#ffe9a8"; ctx.shadowBlur = 22; } ctx.fillRect(X - 6, Y - 89, 12, 11); ctx.shadowBlur = 0;
      ctx.fillStyle = "#2f3238"; ctx.beginPath(); ctx.moveTo(X - 12, Y - 92); ctx.lineTo(X, Y - 100); ctx.lineTo(X + 12, Y - 92); ctx.fill();
      return true;
    }
    case "streetlamp": {
      shadow(ctx, X, Y, 8, 4);
      ctx.fillStyle = "#3a3d42"; ctx.fillRect(X - 3, Y - 10, 6, 10); ctx.fillRect(X - 2, Y - 96, 4, 88);
      const dir = o.flip ? -1 : 1;
      ctx.strokeStyle = "#3a3d42"; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(X, Y - 94); ctx.quadraticCurveTo(X, Y - 104, X + 16 * dir, Y - 104); ctx.lineTo(X + 24 * dir, Y - 104); ctx.stroke();
      const on = night && !(dark && hs(o.x, o.y) < .4), flick = dark && on && Math.sin(t * 13 + o.x * 7) > .85;
      ctx.fillStyle = on && !flick ? "#fff2c4" : "#8a8f96"; if (on && !flick) { ctx.shadowColor = "#ffe9a8"; ctx.shadowBlur = 18; }
      ctx.beginPath(); ctx.ellipse(X + 24 * dir, Y - 100, 9, 4, 0, 0, P2); ctx.fill(); ctx.shadowBlur = 0;
      return true;
    }
    case "flowerbed": { // o.w x o.h tiles, raised stone border
      const w = (o.w || 2) * TILE, h = (o.h || 1) * TILE;
      ctx.fillStyle = "rgba(0,0,0,.2)"; rr(ctx, X - w / 2 + 3, Y - h + 5, w, h, 10); ctx.fill();
      ctx.fillStyle = "#a59e90"; rr(ctx, X - w / 2, Y - h - 6, w, h + 6, 10); ctx.fill();
      ctx.fillStyle = "#7d776b"; rr(ctx, X - w / 2, Y - 8, w, 8, 4); ctx.fill();
      ctx.fillStyle = dark ? "#3a2e22" : "#5a3f28"; rr(ctx, X - w / 2 + 5, Y - h - 1, w - 10, h - 6, 7); ctx.fill();
      if (snowy) { ctx.fillStyle = "#f4f8fb"; rr(ctx, X - w / 2 + 4, Y - h - 2, w - 8, h - 6, 7); ctx.fill(); return true; }
      const cols = dark ? ["#6a5a4a", "#5a4a3a", "#7a6a3a"] : m.season === "autumn" ? ["#d9702a", "#e8b23a", "#c9472a"] : ["#ff6b9a", "#ffd23f", "#fff", "#c9a0ff", "#ff7a3a"];
      for (let k = 0; k < (w * h) / 110; k++) {
        const fx = X - w / 2 + 10 + hs(k, o.x) * (w - 20), fy = Y - h + 4 + hs(k, o.y) * (h - 14);
        ctx.fillStyle = dark ? "#3d5a30" : "#3c8a3a"; ctx.beginPath(); ctx.ellipse(fx, fy + 3, 5, 3, 0, 0, P2); ctx.fill();
        ctx.fillStyle = cols[k % cols.length]; for (let q = 0; q < 5; q++) { ctx.beginPath(); ctx.arc(fx + Math.cos(q * 1.26) * 2.6, fy - 2 + Math.sin(q * 1.26) * 2.6, 2.2, 0, P2); ctx.fill(); }
        ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(fx, fy - 2, 1.4, 0, P2); ctx.fill();
      }
      return true;
    }
    case "picnic": {
      shadow(ctx, X, Y + 2, 40, 12);
      const wood = "#9a6a3a";
      ctx.fillStyle = shade(wood, .7); ctx.fillRect(X - 30, Y - 22, 4, 22); ctx.fillRect(X + 26, Y - 22, 4, 22);
      box3(ctx, X - 40, Y - 8, 80, 8, 4, wood);
      box3(ctx, X - 36, Y - 40, 72, 22, 16, wood);
      ctx.fillStyle = "rgba(0,0,0,.15)"; for (let k = 1; k < 4; k++) ctx.fillRect(X - 36, Y - 40 + k * 4, 72, 1);
      if (!dark && !snowy) { ctx.fillStyle = "#d33"; ctx.fillRect(X - 30, Y - 39, 24, 12); ctx.fillStyle = "#fff"; for (let k = 0; k < 4; k++) for (let q = 0; q < 2; q++) if ((k + q) % 2) ctx.fillRect(X - 30 + k * 6, Y - 39 + q * 6, 6, 6); }
      if (snowy) { ctx.fillStyle = "#f4f8fb"; rr(ctx, X - 36, Y - 42, 72, 10, 4); ctx.fill(); }
      return true;
    }
    case "sandbox": {
      const w = 2.2 * TILE, h = 1.4 * TILE;
      ctx.fillStyle = "#8a5a33"; rr(ctx, X - w / 2, Y - h, w, h, 4); ctx.fill();
      ctx.fillStyle = snowy ? "#eef3f7" : "#ecd49a"; rr(ctx, X - w / 2 + 6, Y - h + 5, w - 12, h - 12, 3); ctx.fill();
      ctx.fillStyle = "#6b4423"; ctx.fillRect(X - w / 2, Y - 7, w, 7);
      if (!snowy) { ctx.fillStyle = "#e33"; ctx.beginPath(); ctx.moveTo(X + 12, Y - 26); ctx.lineTo(X + 24, Y - 26); ctx.lineTo(X + 22, Y - 16); ctx.lineTo(X + 14, Y - 16); ctx.fill(); ctx.fillStyle = "#36c"; ctx.fillRect(X - 26, Y - 30, 10, 3); ctx.fillStyle = "rgba(160,120,60,.3)"; ctx.beginPath(); ctx.ellipse(X - 6, Y - 22, 10, 5, 0, 0, P2); ctx.fill(); }
      return true;
    }
    case "seesaw": {
      shadow(ctx, X, Y, 36, 8);
      const a = Math.sin(t * 1.3 + o.x) * .18;
      ctx.fillStyle = "#3a6ea5"; ctx.beginPath(); ctx.moveTo(X - 8, Y); ctx.lineTo(X, Y - 16); ctx.lineTo(X + 8, Y); ctx.fill();
      ctx.save(); ctx.translate(X, Y - 16); ctx.rotate(a); ctx.fillStyle = "#e8b23a"; rr(ctx, -40, -3, 80, 6, 3); ctx.fill(); ctx.fillStyle = "#c33"; ctx.fillRect(-36, -12, 3, 10); ctx.fillRect(33, -12, 3, 10); ctx.restore();
      return true;
    }
    case "swing": {
      shadow(ctx, X, Y, 40, 8);
      ctx.strokeStyle = dark ? "#7a2a22" : "#c0392b"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(X - 40, Y); ctx.lineTo(X - 30, Y - 70); ctx.lineTo(X - 20, Y); ctx.moveTo(X + 20, Y); ctx.lineTo(X + 30, Y - 70); ctx.lineTo(X + 40, Y); ctx.stroke();
      ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X - 32, Y - 70); ctx.lineTo(X + 32, Y - 70); ctx.stroke();
      for (const [sx, ph] of [[-12, 0], [12, 1.7]]) {
        const sw = Math.sin(t * 1.5 + ph) * (dark ? 3 : 7);
        ctx.strokeStyle = "#6a6f76"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X + sx - 6, Y - 70); ctx.lineTo(X + sx - 6 + sw, Y - 22); ctx.moveTo(X + sx + 6, Y - 70); ctx.lineTo(X + sx + 6 + sw, Y - 22); ctx.stroke();
        ctx.fillStyle = "#2b2b2b"; ctx.fillRect(X + sx - 9 + sw, Y - 24, 18, 4);
      }
      ctx.lineCap = "butt"; return true;
    }
    case "slide": {
      shadow(ctx, X, Y, 40, 8);
      ctx.fillStyle = "#3a6ea5"; ctx.fillRect(X + 14, Y - 62, 5, 62); ctx.fillRect(X + 32, Y - 62, 5, 62);
      for (let k = 0; k < 5; k++) { ctx.fillStyle = "#5a8ec5"; ctx.fillRect(X + 14, Y - 12 - k * 11, 23, 3); }
      ctx.fillStyle = "#e05a3a"; rr(ctx, X + 12, Y - 66, 27, 8, 3); ctx.fill();
      ctx.fillStyle = dark ? "#a8822a" : "#f2c230"; ctx.beginPath(); ctx.moveTo(X + 14, Y - 60); ctx.quadraticCurveTo(X - 6, Y - 40, X - 36, Y - 4); ctx.lineTo(X - 22, Y - 4); ctx.quadraticCurveTo(X + 6, Y - 36, X + 28, Y - 60); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.moveTo(X + 18, Y - 58); ctx.quadraticCurveTo(X, Y - 40, X - 28, Y - 6); ctx.lineTo(X - 25, Y - 6); ctx.quadraticCurveTo(X + 3, Y - 40, X + 21, Y - 58); ctx.fill();
      return true;
    }
    case "dumpster": {
      shadow(ctx, X, Y + 2, 40, 9);
      const c = o.c || (dark ? "#2f4a3a" : "#2f6b4a");
      box3(ctx, X - 38, Y - 40, 76, 40, 12, c);
      ctx.fillStyle = shade(c, .6); ctx.fillRect(X - 38, Y - 30, 76, 3);
      ctx.fillStyle = "#222"; ctx.fillRect(X - 30, Y - 2, 8, 4); ctx.fillRect(X + 22, Y - 2, 8, 4);
      if (dark) { ctx.fillStyle = "#555"; ctx.beginPath(); ctx.ellipse(X + 44, Y - 2, 8, 5, 0, 0, P2); ctx.fill(); ctx.fillStyle = "#6a8a5a"; ctx.beginPath(); ctx.ellipse(X - 44, Y, 7, 4, 0, 0, P2); ctx.fill(); }
      ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.font = "800 9px system-ui"; ctx.textAlign = "center"; ctx.fillText("RECYCLE", X, Y - 14);
      return true;
    }
    case "cone": { shadow(ctx, X, Y, 9, 3); ctx.fillStyle = "#ff7a1f"; ctx.beginPath(); ctx.moveTo(X - 8, Y - 2); ctx.lineTo(X, Y - 26); ctx.lineTo(X + 8, Y - 2); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(X - 5, Y - 15, 10, 4); ctx.fillStyle = "#2b2b2b"; ctx.fillRect(X - 10, Y - 3, 20, 3); return true; }
    case "barrier": { // striped road barrier
      shadow(ctx, X, Y, 36, 6);
      ctx.fillStyle = "#666"; ctx.fillRect(X - 30, Y - 22, 4, 22); ctx.fillRect(X + 26, Y - 22, 4, 22);
      ctx.save(); rr(ctx, X - 36, Y - 30, 72, 12, 3); ctx.clip(); ctx.fillStyle = "#f4f4f4"; ctx.fillRect(X - 36, Y - 30, 72, 12); ctx.fillStyle = "#e03a2a"; for (let k = -2; k < 9; k++) { ctx.beginPath(); ctx.moveTo(X - 36 + k * 12, Y - 18); ctx.lineTo(X - 30 + k * 12, Y - 30); ctx.lineTo(X - 24 + k * 12, Y - 30); ctx.lineTo(X - 30 + k * 12, Y - 18); ctx.fill(); } ctx.restore();
      if (Math.sin(t * 4 + o.x) > 0) { ctx.fillStyle = "#ffb52e"; ctx.shadowColor = "#ffb52e"; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(X - 28, Y - 34, 3, 0, P2); ctx.fill(); ctx.shadowBlur = 0; }
      return true;
    }
    case "sandbags": { // a curved wall of bags, o.len tiles wide
      const w = (o.len || 2) * TILE;
      shadow(ctx, X, Y + 2, w / 2 + 6, 8);
      for (let r = 0; r < 3; r++) for (let k = 0; k < w / 18 - r; k++) { const bx = X - w / 2 + 9 + k * 18 + r * 9, by = Y - 6 - r * 9; ctx.fillStyle = shade("#b8a57a", .85 + hs(k, r, o.x) * .25); rr(ctx, bx - 10, by - 6, 20, 11, 5); ctx.fill(); ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(bx - 7, by + 3, 14, 1.5); }
      if (snowy) { ctx.fillStyle = "#f4f8fb"; rr(ctx, X - w / 2 + 18, Y - 32, w - 36, 6, 3); ctx.fill(); }
      return true;
    }
    case "busstop": {
      shadow(ctx, X, Y + 2, 54, 10);
      ctx.fillStyle = "#3a3d42"; ctx.fillRect(X - 48, Y - 66, 4, 66); ctx.fillRect(X + 44, Y - 66, 4, 66);
      ctx.fillStyle = dark ? "rgba(120,150,170,.25)" : "rgba(170,210,235,.45)"; ctx.fillRect(X - 44, Y - 60, 88, 46);
      if (dark) { ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(X + 10, Y - 40); ctx.lineTo(X + 10 + Math.cos(k * 1.3) * 30, Y - 40 + Math.sin(k * 1.3) * 18); ctx.stroke(); } }
      ctx.fillStyle = "#2f3238"; rr(ctx, X - 54, Y - 74, 108, 10, 3); ctx.fill(); ctx.fillStyle = "#4a7fc0"; ctx.fillRect(X - 54, Y - 66, 108, 3);
      ctx.fillStyle = "#6b4a2e"; ctx.fillRect(X - 34, Y - 22, 68, 5); ctx.fillStyle = "#333"; ctx.fillRect(X - 30, Y - 17, 3, 12); ctx.fillRect(X + 27, Y - 17, 3, 12);
      ctx.fillStyle = "#fff"; rr(ctx, X + 52, Y - 80, 18, 18, 9); ctx.fill(); ctx.fillStyle = "#4a7fc0"; ctx.font = "900 11px system-ui"; ctx.textAlign = "center"; ctx.fillText("B", X + 61, Y - 67); ctx.fillStyle = "#3a3d42"; ctx.fillRect(X + 59, Y - 62, 3, 62);
      if (snowy) { ctx.fillStyle = "#f4f8fb"; rr(ctx, X - 54, Y - 80, 108, 7, 3); ctx.fill(); }
      return true;
    }
    case "phonebooth": {
      shadow(ctx, X, Y, 18, 6);
      box3(ctx, X - 16, Y - 82, 32, 82, 8, "#b52a2a");
      ctx.fillStyle = dark ? "rgba(110,140,160,.35)" : "rgba(190,225,245,.7)"; for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) ctx.fillRect(X - 11 + k * 11, Y - 68 + r * 16, 9, 13);
      ctx.fillStyle = "#fff"; ctx.font = "800 7px system-ui"; ctx.textAlign = "center"; ctx.fillText("PHONE", X, Y - 74);
      return true;
    }
    case "kiosk": {
      shadow(ctx, X, Y + 2, 36, 9);
      box3(ctx, X - 32, Y - 52, 64, 52, 10, "#3a6a8a");
      ctx.fillStyle = "#e8e0c8"; ctx.fillRect(X - 26, Y - 36, 52, 18); for (let k = 0; k < 5; k++) { ctx.fillStyle = ["#e33", "#36c", "#fc3", "#3a6", "#fff"][k]; ctx.fillRect(X - 24 + k * 10, Y - 34, 8, 14); }
      ctx.fillStyle = "#c33"; ctx.beginPath(); ctx.moveTo(X - 38, Y - 52); ctx.lineTo(X, Y - 66); ctx.lineTo(X + 38, Y - 52); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "800 8px system-ui"; ctx.textAlign = "center"; ctx.fillText("NEWS", X, Y - 44);
      return true;
    }
    case "planter": { // a sidewalk tree pit with an iron grate
      ctx.fillStyle = "#4a3a2a"; ctx.fillRect(X - 18, Y - 14, 36, 22); ctx.strokeStyle = "#2b2b2b"; ctx.lineWidth = 2; ctx.strokeRect(X - 18, Y - 14, 36, 22);
      ctx.lineWidth = 1; for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(X - 18 + k * 6, Y - 14); ctx.lineTo(X - 18 + k * 6, Y + 8); ctx.stroke(); }
      return true;
    }
    case "puddle": { if (snowy) return true; ctx.fillStyle = "rgba(90,110,130,.35)"; ctx.beginPath(); ctx.ellipse(X, Y, 24, 9, 0, 0, P2); ctx.fill(); ctx.fillStyle = "rgba(200,220,240,.2)"; ctx.beginPath(); ctx.ellipse(X - 6, Y - 2, 10, 3, 0, 0, P2); ctx.fill(); return true; }
    case "debris": { for (let k = 0; k < 7; k++) { ctx.fillStyle = ["#6a6a6a", "#8a7a6a", "#4a4a4a"][k % 3]; ctx.save(); ctx.translate(X + (hs(k, o.x) - .5) * 40, Y + (hs(k, o.y) - .5) * 16); ctx.rotate(hs(k, 3) * 3); ctx.fillRect(-5, -3, 6 + hs(k, 4) * 8, 4 + hs(k, 5) * 4); ctx.restore(); } ctx.fillStyle = "rgba(200,220,235,.6)"; for (let k = 0; k < 6; k++) ctx.fillRect(X + (hs(k, 9) - .5) * 44, Y + (hs(k, 8) - .5) * 14, 2, 2); return true; }
    case "tirestack": { shadow(ctx, X, Y, 18, 6); for (let k = 0; k < 3; k++) { ctx.fillStyle = "#1c1c1c"; ctx.beginPath(); ctx.ellipse(X, Y - 6 - k * 10, 16, 7, 0, 0, P2); ctx.fill(); ctx.fillStyle = "#333"; ctx.beginPath(); ctx.ellipse(X, Y - 8 - k * 10, 7, 3, 0, 0, P2); ctx.fill(); } return true; }
    case "billboardz": { // big billboard on legs, zombie city
      shadow(ctx, X, Y + 2, 60, 8);
      ctx.fillStyle = "#3a3d42"; ctx.fillRect(X - 40, Y - 70, 6, 70); ctx.fillRect(X + 34, Y - 70, 6, 70);
      ctx.fillStyle = "#2b2b2b"; ctx.fillRect(X - 66, Y - 132, 132, 64);
      const g = ctx.createLinearGradient(0, Y - 128, 0, Y - 72); g.addColorStop(0, dark ? "#3a5a7a" : "#6ab0e8"); g.addColorStop(1, dark ? "#2a3a4a" : "#bfe2f5"); ctx.fillStyle = g; ctx.fillRect(X - 62, Y - 128, 124, 56);
      ctx.fillStyle = dark ? "#c9b48a" : "#fff"; ctx.font = "900 15px system-ui"; ctx.textAlign = "center"; ctx.fillText(o.text || "VISIT BRIGHTVILLE", X, Y - 102);
      ctx.font = "700 10px system-ui"; ctx.fillText(o.sub || "the city that never forgets", X, Y - 86);
      if (dark) { ctx.fillStyle = "rgba(20,20,20,.75)"; ctx.beginPath(); ctx.moveTo(X + 20, Y - 128); ctx.lineTo(X + 62, Y - 128); ctx.lineTo(X + 62, Y - 90); ctx.lineTo(X + 40, Y - 110); ctx.fill(); ctx.fillStyle = "rgba(125,255,106,.7)"; ctx.font = "italic 900 16px system-ui"; ctx.fillText("FORGET", X - 30, Y - 78); }
      return true;
    }
  }
  return false;
}
