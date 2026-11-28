/* =====================================================================
   BUILDINGS: detailed 3/4-view buildings. Each one is painted once into
   an offscreen sprite (bricks, windows, roofs, signs, damage) and only
   the animated bits (lights, smoke, neon) are drawn every frame.
   o = { x, y, w, h (footprint in tiles), kind, floors, wall, roof, trim, label }
   ===================================================================== */
import { rr, shade } from "./gfx.js";

const TILE = 40, P2 = Math.PI * 2, SC = 2;
const hs = (a, b = 0, c = 0) => { const x = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return x - Math.floor(x); };

export const KINDS = {
  house:    { floors: 1, fh: 66, roof: "gable", mat: "siding", door: "wood", porch: true, chimney: true, wall: "#e8d8c0", roofC: "#8a4a3a" },
  house2:   { floors: 2, fh: 58, roof: "gable", mat: "siding", door: "wood", porch: true, chimney: true, wall: "#d8e0e8", roofC: "#3a4a6a" },
  school:   { floors: 2, fh: 60, roof: "flat", mat: "brick", door: "double", plaque: true, clock: true, wall: "#b8573e", roofC: "#7a7670", trim: "#efe6d2" },
  gym:      { floors: 1, fh: 86, roof: "barrel", mat: "concrete", door: "double", plaque: true, wall: "#c9c4b8", roofC: "#6f8fa8", trim: "#7a4b3a" },
  library:  { floors: 2, fh: 62, roof: "flat", mat: "stone", door: "double", columns: true, pediment: true, steps: true, wall: "#ddd2bb", roofC: "#8f8a80", trim: "#f2ead8" },
  market:   { floors: 1, fh: 84, roof: "flat", mat: "concrete", door: "glass", storefront: true, fascia: "#2f7a5a", wall: "#e9e4d4", roofC: "#9a9a94" },
  hospital: { floors: 3, fh: 56, roof: "flat", mat: "panel", door: "glass", cross: true, helipad: true, canopy: true, wall: "#f2f6f6", roofC: "#a9b4b8", trim: "#7fb0ba" },
  pharmacy: { floors: 1, fh: 74, roof: "flat", mat: "stucco", door: "glass", storefront: true, fascia: "#2a8a55", greencross: true, wall: "#dfe8e2", roofC: "#8a9690" },
  radio:    { floors: 2, fh: 58, roof: "flat", mat: "concrete", door: "double", dish: true, onair: true, wall: "#6a5a8a", roofC: "#4a4a5a", trim: "#ff4fa3" },
  police:   { floors: 2, fh: 58, roof: "flat", mat: "brick", door: "double", siren: true, plaque: true, wall: "#5a6a8a", roofC: "#5a5f68", trim: "#d8dde6" },
  labs:     { floors: 2, fh: 64, roof: "flat", mat: "metal", door: "double", labs: true, wall: "#3a4a3f", roofC: "#26302a", trim: "#7dff6a" },
  shelter:  { floors: 1, fh: 74, roof: "flat", mat: "concrete", door: "double", shelter: true, wall: "#c9c2b5", roofC: "#7d847c", trim: "#5d6d7e" },
  neon:     { floors: 2, fh: 62, roof: "flat", mat: "glass", door: "glass", neon: true, wall: "#cfe9ff", roofC: "#2a2350", trim: "#4fe3ff" },
  sky:      { floors: 7, fh: 46, roof: "flat", mat: "glass", door: "glass", neon: true, sky: true, wall: "#2a3a7a", roofC: "#16204a", trim: "#ff4fa3" },
};

const kindOf = o => ({ ...(KINDS[o.kind] || KINDS.house), ...(o.floors ? { floors: o.floors } : {}), ...(o.fh ? { fh: o.fh } : {}) });

/* ---------- facade materials ---------- */
function material(g, mat, x, y, w, h, c, seed) {
  g.fillStyle = c; g.fillRect(x, y, w, h);
  if (mat === "brick") {
    for (let r = 0, yy = y; yy < y + h; r++, yy += 8) for (let xx = x - (r % 2) * 9; xx < x + w; xx += 18) {
      g.fillStyle = shade(c, .86 + hs(xx, yy, seed) * .24); g.fillRect(Math.max(x, xx + 1), yy + 1, Math.min(16, x + w - xx - 1), 6);
    }
  } else if (mat === "siding") {
    for (let yy = y; yy < y + h; yy += 10) { g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x, yy, w, 2); g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(x, yy + 8, w, 2); }
  } else if (mat === "stone") {
    for (let r = 0, yy = y; yy < y + h; r++, yy += 15) for (let xx = x - (r % 2) * 14; xx < x + w; xx += 28) {
      g.fillStyle = shade(c, .92 + hs(xx, yy, seed) * .14); g.fillRect(Math.max(x, xx + 1), yy + 1, Math.min(26, x + w - xx - 1), 13);
      g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(Math.max(x, xx + 1), yy + 1, Math.min(26, x + w - xx - 1), 2);
    }
  } else if (mat === "concrete") {
    for (let xx = x + 60; xx < x + w; xx += 60) { g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(xx, y, 2, h); }
    for (let k = 0; k < 6; k++) { const gx = x + hs(k, seed) * w, gy = y + hs(k, seed, 2) * h; const gr = g.createRadialGradient(gx, gy, 0, gx, gy, 30); gr.addColorStop(0, "rgba(0,0,0,.07)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(gx - 30, gy - 30, 60, 60); }
  } else if (mat === "panel") {
    for (let yy = y; yy < y + h; yy += 28) for (let xx = x; xx < x + w; xx += 44) { g.strokeStyle = "rgba(0,0,0,.1)"; g.lineWidth = 1; g.strokeRect(xx + .5, yy + .5, 44, 28); }
  } else if (mat === "stucco") {
    for (let k = 0; k < 40; k++) { g.fillStyle = hs(k, seed) < .5 ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.05)"; g.beginPath(); g.arc(x + hs(k, seed, 1) * w, y + hs(k, seed, 2) * h, 4 + hs(k, seed, 3) * 10, 0, P2); g.fill(); }
  } else if (mat === "metal") {
    for (let xx = x; xx < x + w; xx += 7) { g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(xx, y, 2, h); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(xx + 4, y, 1.5, h); }
  } else if (mat === "glass") {
    const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, shade(c, 1.25)); gr.addColorStop(.5, c); gr.addColorStop(1, shade(c, .7)); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(255,255,255,.12)"; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + w * (.1 + k * .3), y); g.lineTo(x + w * (.18 + k * .3), y); g.lineTo(x + w * (.02 + k * .3), y + h); g.lineTo(x + w * (-.06 + k * .3), y + h); g.fill(); }
  }
}

/* ---------- windows ---------- */
function windowAt(g, x, y, w, h, st) {
  // frame + sill
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x - 3, y - 3, w + 6, h + 7);
  g.fillStyle = st.frame; g.fillRect(x - 2, y - 2, w + 4, h + 4);
  if (st.boarded) {
    g.fillStyle = "#1c1814"; g.fillRect(x, y, w, h);
    for (let k = 0; k < 3; k++) { g.save(); g.translate(x + w / 2, y + 6 + k * (h - 8) / 2); g.rotate((k - 1) * .12); g.fillStyle = shade("#8a6a45", .85 + k * .1); g.fillRect(-w / 2 - 4, -4, w + 8, 8); g.fillStyle = "#555"; g.fillRect(-w / 2, -1, 2, 2); g.fillRect(w / 2 - 2, -1, 2, 2); g.restore(); }
  } else {
    let glass;
    if (st.lit) { glass = g.createLinearGradient(0, y, 0, y + h); glass.addColorStop(0, "#ffe7a8"); glass.addColorStop(1, "#f5b356"); }
    else if (st.dark) { glass = g.createLinearGradient(0, y, 0, y + h); glass.addColorStop(0, "#2a3442"); glass.addColorStop(1, "#141a22"); }
    else { glass = g.createLinearGradient(0, y, 0, y + h); glass.addColorStop(0, st.golden ? "#ffd2a0" : "#cfeaff"); glass.addColorStop(1, st.golden ? "#c9805a" : "#6fa6d6"); }
    g.fillStyle = glass; g.fillRect(x, y, w, h);
    if (st.curtain && !st.broken) { g.fillStyle = st.curtain; g.fillRect(x, y, w * .3, h); g.fillRect(x + w * .7, y, w * .3, h); g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(x + w * .28, y, 1.5, h); }
    if (!st.lit && !st.dark) { g.fillStyle = "rgba(255,255,255,.45)"; g.beginPath(); g.moveTo(x + 2, y + 2); g.lineTo(x + w * .45, y + 2); g.lineTo(x + 2, y + h * .55); g.fill(); }
    if (st.broken) { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 1; const cx = x + w * (.3 + st.r * .4), cy = y + h * .4; for (let k = 0; k < 6; k++) { const a = k * 1.05 + st.r; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * w, cy + Math.sin(a) * h); g.stroke(); } g.fillStyle = "#0e1116"; g.beginPath(); g.moveTo(cx - 5, cy - 4); g.lineTo(cx + 6, cy - 2); g.lineTo(cx + 2, cy + 6); g.lineTo(cx - 6, cy + 3); g.fill(); }
    g.fillStyle = st.frame; g.fillRect(x + w / 2 - 1.5, y, 3, h); g.fillRect(x, y + h * .45, w, 3);
  }
  g.fillStyle = shade(st.frame, 1.1); g.fillRect(x - 4, y + h + 1, w + 8, 4);
  g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x - 4, y + h + 5, w + 8, 2);
  if (st.flowers) { g.fillStyle = "#6b4423"; g.fillRect(x - 2, y + h + 2, w + 4, 6); for (let k = 0; k < 5; k++) { g.fillStyle = ["#e33", "#ffd23f", "#ff6b9a", "#fff"][k % 4]; g.beginPath(); g.arc(x + 2 + k * (w / 4), y + h, 2.6, 0, P2); g.fill(); g.fillStyle = "#3c8a3a"; g.fillRect(x + 1 + k * (w / 4), y + h + 1, 2, 3); } }
}

function door(g, cx, B, K, wall, dark, trim) {
  const dbl = K.door === "double" || K.door === "glass", w = dbl ? 54 : 32, h = dbl ? 52 : 50, x = cx - w / 2, y = B - h;
  // frame and lintel
  g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x - 6, y - 8, w + 12, h + 8);
  g.fillStyle = trim; g.fillRect(x - 5, y - 7, w + 10, h + 7);
  if (K.door === "glass") {
    const gr = g.createLinearGradient(0, y, 0, B); gr.addColorStop(0, dark ? "#1b2433" : "#bfe2f5"); gr.addColorStop(1, dark ? "#0e131a" : "#6f9fbf"); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = "#7d868f"; g.fillRect(x + w / 2 - 1.5, y, 3, h); g.fillRect(x, y, w, 3);
    g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(x + 6, y + 6, 4, h - 12); g.fillRect(x + w / 2 + 6, y + 6, 4, h - 12);
  } else if (dbl) {
    for (const s of [0, 1]) { const dx = x + s * w / 2; g.fillStyle = dark ? "#3a2a1e" : "#6b4a2e"; g.fillRect(dx + 1, y, w / 2 - 2, h); g.fillStyle = dark ? "#16202a" : "#9fc6dd"; g.fillRect(dx + 6, y + 6, w / 2 - 12, 18); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(dx + 6, y + 30, w / 2 - 12, 2); g.fillStyle = "#d4af37"; g.fillRect(s ? dx + 4 : dx + w / 2 - 7, y + 30, 3, 8); }
  } else {
    g.fillStyle = dark ? "#3a2418" : "#7a4a2a"; g.fillRect(x, y, w, h);
    g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(x + 5, y + 6, w - 10, 16); g.fillRect(x + 5, y + 27, w - 10, 17);
    g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(x + 5, y + 6, w - 10, 2); g.fillRect(x + 5, y + 27, w - 10, 2);
    g.fillStyle = "#e0c060"; g.beginPath(); g.arc(x + w - 7, y + 28, 2.6, 0, P2); g.fill();
  }
  // doormat + step
  g.fillStyle = shade(trim, .7); g.fillRect(x - 10, B - 2, w + 20, 7);
  g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x - 10, B + 5, w + 20, 2);
  return { x, y, w, h };
}

function plaque(g, cx, y, text, bg, fg, font = 13) {
  g.font = `800 ${font}px system-ui`; g.textAlign = "center"; g.textBaseline = "middle";
  const tw = g.measureText(text).width + 20, h = font + 11;
  g.fillStyle = "rgba(0,0,0,.35)"; rr(g, cx - tw / 2 + 2, y + 3, tw, h, 5); g.fill();
  g.fillStyle = bg; rr(g, cx - tw / 2, y, tw, h, 5); g.fill();
  g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1.5; rr(g, cx - tw / 2 + 2.5, y + 2.5, tw - 5, h - 5, 4); g.stroke();
  g.fillStyle = fg; g.fillText(text, cx, y + h / 2 + 1); g.textBaseline = "alphabetic";
}

/* ---------- roofs ---------- */
function flatRoof(g, x, y, w, d, c, K, o, snowy, dark) {
  g.fillStyle = shade(c, .8); g.fillRect(x - 4, y - 4, w + 8, d + 8);           // parapet outer
  g.fillStyle = c; g.fillRect(x + 4, y + 4, w - 8, d - 6);                      // roof deck
  for (let k = 0; k < 30; k++) { g.fillStyle = hs(k, o.x) < .5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.06)"; g.fillRect(x + 6 + hs(k, o.y, 1) * (w - 14), y + 6 + hs(k, o.x, 2) * (d - 14), 4 + hs(k, 3) * 10, 3); }
  const sh = g.createLinearGradient(0, y + 4, 0, y + 16); sh.addColorStop(0, "rgba(0,0,0,.3)"); sh.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = sh; g.fillRect(x + 4, y + 4, w - 8, 12);
  g.fillStyle = shade(c, 1.15); g.fillRect(x - 4, y - 4, w + 8, 3);
  // equipment
  const units = Math.max(1, Math.floor(w / 110));
  for (let k = 0; k < units; k++) {
    const ux = x + 20 + k * (w - 60) / Math.max(1, units - 1 || 1) * (units > 1 ? 1 : 0) + (units === 1 ? w * .62 : 0), uy = y + d * .35;
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(ux + 3, uy + 3, 30, 20);
    g.fillStyle = "#b9bec4"; g.fillRect(ux, uy, 30, 20); g.fillStyle = "#8a9096"; g.beginPath(); g.arc(ux + 15, uy + 10, 7, 0, P2); g.fill(); g.strokeStyle = "#5a5f66"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(ux + 9, uy + 10); g.lineTo(ux + 21, uy + 10); g.moveTo(ux + 15, uy + 4); g.lineTo(ux + 15, uy + 16); g.stroke();
  }
  if (!K.helipad && w > 140) { const vx = x + 22, vy = y + d - 26; g.fillStyle = "#7d8288"; g.fillRect(vx, vy, 10, 12); g.fillStyle = "#5a5f66"; g.fillRect(vx - 2, vy - 3, 14, 4); }
  if (K.helipad) { const hx = x + w * .3, hy = y + d / 2; g.fillStyle = "#56606a"; g.beginPath(); g.arc(hx, hy, Math.min(d * .36, 34), 0, P2); g.fill(); g.strokeStyle = "#f2f2f2"; g.lineWidth = 3; g.beginPath(); g.arc(hx, hy, Math.min(d * .36, 34) - 5, 0, P2); g.stroke(); g.fillStyle = "#f2f2f2"; g.font = "900 22px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("H", hx, hy + 1); g.textBaseline = "alphabetic"; }
  if (K.labs) for (let k = 0; k < 3; k++) { const tx = x + 30 + k * 50, ty = y + d * .3; g.fillStyle = "#4a5a4f"; g.beginPath(); g.ellipse(tx, ty + 10, 14, 6, 0, 0, P2); g.fill(); g.fillRect(tx - 14, ty - 8, 28, 18); g.fillStyle = "#6a7a6f"; g.beginPath(); g.ellipse(tx, ty - 8, 14, 6, 0, 0, P2); g.fill(); }
  if (K.sky) { g.fillStyle = "#2a2f45"; g.fillRect(x + w / 2 - 12, y + d * .2, 24, 18); }
  if (dark) for (let k = 0; k < 3; k++) { g.fillStyle = "rgba(20,30,40,.35)"; g.beginPath(); g.ellipse(x + hs(k, o.x, 4) * w, y + d * (.3 + hs(k, o.y, 5) * .5), 14, 6, 0, 0, P2); g.fill(); }
  if (snowy) { g.fillStyle = "rgba(245,249,252,.95)"; g.fillRect(x - 4, y - 4, w + 8, d * .9); g.fillStyle = "rgba(190,210,230,.6)"; for (let k = 0; k < w; k += 26) { g.beginPath(); g.ellipse(x + k + 13, y + d * .9 - 4, 13, 5, 0, 0, Math.PI); g.fill(); } }
}
function gableRoof(g, x, y, w, d, c, o, snowy, dark) {
  const ov = 12, ridge = y, eave = y + d;
  // back slope sliver
  g.fillStyle = shade(c, .62); g.fillRect(x - ov + 6, ridge - 8, w + ov * 2 - 12, 10);
  // front slope with shingles
  const gr = g.createLinearGradient(0, ridge, 0, eave); gr.addColorStop(0, shade(c, 1.15)); gr.addColorStop(1, shade(c, .88));
  g.fillStyle = gr; g.beginPath(); g.moveTo(x - ov + 6, ridge); g.lineTo(x + w + ov - 6, ridge); g.lineTo(x + w + ov, eave); g.lineTo(x - ov, eave); g.closePath(); g.fill();
  g.save(); g.clip();
  for (let r = 0, yy = ridge + 4; yy < eave; r++, yy += 9) {
    g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(x - ov, yy + 7, w + ov * 2, 2);
    for (let xx = x - ov - (r % 2) * 8; xx < x + w + ov; xx += 16) { g.fillStyle = `rgba(${hs(xx, yy) < .5 ? "255,255,255" : "0,0,0"},${(hs(xx, yy, 2) * .1).toFixed(3)})`; g.fillRect(xx + 1, yy, 14, 7); g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(xx, yy, 1.2, 7); }
  }
  if (dark) for (let k = 0; k < 2; k++) { g.fillStyle = "#1a1410"; const mx = x + hs(k, o.x, 7) * w, my = ridge + 10 + hs(k, o.y, 8) * (d - 20); g.beginPath(); g.moveTo(mx - 9, my); g.lineTo(mx + 7, my - 4); g.lineTo(mx + 10, my + 6); g.lineTo(mx - 4, my + 8); g.fill(); }
  if (snowy) { g.fillStyle = "rgba(245,249,252,.97)"; g.fillRect(x - ov, ridge, w + ov * 2, d * .78); for (let k = 0; k < w + ov * 2; k += 18) { g.beginPath(); g.ellipse(x - ov + k + 9, ridge + d * .78, 9, 4 + hs(k, 2) * 3, 0, 0, Math.PI); g.fill(); } }
  g.restore();
  g.fillStyle = shade(c, .55); g.fillRect(x - ov - 2, eave - 2, w + ov * 2 + 4, 6); // fascia board
  g.fillStyle = shade(c, 1.3); g.fillRect(x - ov + 6, ridge - 2, w + ov * 2 - 12, 4); // ridge cap
  if (snowy) { g.fillStyle = "rgba(220,240,255,.95)"; for (let k = 4; k < w + ov * 2; k += 13) { g.beginPath(); g.moveTo(x - ov + k, eave + 3); g.lineTo(x - ov + k + 3, eave + 3); g.lineTo(x - ov + k + 1.5, eave + 9 + hs(k, 5) * 8); g.fill(); } }
}
function barrelRoof(g, x, y, w, d, c, snowy) {
  const gr = g.createLinearGradient(0, y, 0, y + d); gr.addColorStop(0, shade(c, 1.25)); gr.addColorStop(.45, c); gr.addColorStop(1, shade(c, .7));
  g.fillStyle = gr; g.beginPath(); g.moveTo(x - 6, y + d); g.quadraticCurveTo(x - 6, y - d * .15, x + 30, y); g.lineTo(x + w - 30, y); g.quadraticCurveTo(x + w + 6, y - d * .15, x + w + 6, y + d); g.closePath(); g.fill();
  g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 1.5; for (let xx = x + 10; xx < x + w; xx += 14) { g.beginPath(); g.moveTo(xx, y + 2); g.lineTo(xx, y + d); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,.25)"; g.fillRect(x + 20, y + d * .18, w - 40, 4);
  if (snowy) { g.fillStyle = "rgba(245,249,252,.95)"; g.fillRect(x + 6, y + 1, w - 12, d * .45); }
}

/* ---------- full building sprite ---------- */
function paintBuilding(g, o, L, st) {
  const K = kindOf(o);
  const { X, W, B, D, FH, RD } = L, top = B - FH, dark = st.dark, wall = o.wall || K.wall, roofC = o.roof || K.roofC, trim = o.trim || K.trim || "#efe6d2";
  // shadow on the ground (sun from the upper left)
  g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.moveTo(X + W, B); g.lineTo(X + W + 26, B - 10); g.lineTo(X + W + 26, top - RD + 30); g.lineTo(X + W, top - RD + 14); g.fill();
  const sg = g.createLinearGradient(0, B - 2, 0, B + 16); sg.addColorStop(0, "rgba(0,0,0,.35)"); sg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = sg; g.fillRect(X - 6, B - 2, W + 30, 18);
  // roof
  if (K.roof === "flat") flatRoof(g, X, top - RD, W, RD, roofC, K, o, st.snowy, dark);
  else if (K.roof === "barrel") barrelRoof(g, X, top - RD, W, RD, roofC, st.snowy);
  // facade
  material(g, K.mat, X, top, W, FH, dark ? shade(wall, .78) : wall, o.x * 7 + o.y);
  if (K.mat !== "glass") { const sh = g.createLinearGradient(X, 0, X + W, 0); sh.addColorStop(0, "rgba(255,255,255,.07)"); sh.addColorStop(.7, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,.16)"); g.fillStyle = sh; g.fillRect(X, top, W, FH); }
  if (K.roof === "gable") gableRoof(g, X, top - RD, W, RD, roofC, o, st.snowy, dark);
  // cornice + floor bands + plinth
  if (K.roof !== "gable") { g.fillStyle = trim; g.fillRect(X - 4, top - 2, W + 8, 8); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(X - 4, top + 6, W + 8, 3); }
  for (let f = 1; f < K.floors; f++) { const yy = B - f * K.fh; g.fillStyle = shade(trim, .92); g.fillRect(X, yy - 3, W, 4); g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(X, yy + 1, W, 2); }
  g.fillStyle = shade(wall, .62); g.fillRect(X, B - 9, W, 9);
  // the door (center bottom)
  const cx = X + W / 2, dr = { x: cx - 27, w: 54 };
  // windows
  const frame = K.neon ? "#1a1f33" : K.mat === "brick" ? "#efe6d2" : shade(trim, 1);
  for (let f = 0; f < K.floors; f++) {
    if (f === 0 && K.storefront) continue;
    const wh = Math.min(34, K.fh * .52), ww = K.sky ? 18 : 28, n = Math.max(1, Math.round(W / (K.sky ? 30 : 62)));
    const y0 = B - (f + 1) * K.fh + (K.fh - wh) / 2 - (f === 0 ? 2 : 0);
    for (let k = 0; k < n; k++) {
      const wx = X + (k + .5) * W / n - ww / 2;
      if (f === 0 && wx + ww > dr.x - 14 && wx < dr.x + dr.w + 14) continue;
      if (K.columns && f === 0) continue;
      const r = hs(o.x + k, o.y + f, 3), lit = st.night && r < (dark ? .28 : .6);
      windowAt(g, wx, y0, ww, wh, { frame, lit, dark: !lit && (st.night || K.neon && !K.sky), golden: st.golden, boarded: dark && r > .72 && f === 0 || dark && r > .86, broken: dark && r > .55 && r <= .72, r, curtain: !K.sky && r > .2 && r < .45 ? ["#c94a4a", "#4a7ac9", "#e8c050", "#6a9a5a"][k % 4] : null, flowers: K.porch && f === 0 && !dark && !st.snowy });
    }
  }
  // storefront glass
  if (K.storefront) {
    const sy = B - K.fh + 22, sh2 = K.fh - 32;
    for (const [a, b] of [[X + 10, dr.x - 10], [dr.x + dr.w + 10, X + W - 10]]) {
      if (b - a < 20) continue;
      g.fillStyle = "#444a52"; g.fillRect(a - 3, sy - 3, b - a + 6, sh2 + 6);
      const gl = g.createLinearGradient(0, sy, 0, sy + sh2); gl.addColorStop(0, dark ? "#26303c" : st.night ? "#ffe7a8" : "#cfeaff"); gl.addColorStop(1, dark ? "#10151c" : st.night ? "#f0b060" : "#7ab0d8"); g.fillStyle = gl; g.fillRect(a, sy, b - a, sh2);
      if (!dark) for (let k = 0; k < (b - a) / 16; k++) { g.fillStyle = ["#e33", "#3a6", "#36c", "#fc3", "#f80"][k % 5]; g.fillRect(a + 4 + k * 16, sy + sh2 - 14, 10, 12); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(a, sy + sh2 - 16, b - a, 2); }
      for (let xx = a + 40; xx < b; xx += 40) { g.fillStyle = "#444a52"; g.fillRect(xx, sy, 3, sh2); }
      if (!st.night && !dark) { g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(a + 6, sy); g.lineTo(a + 26, sy); g.lineTo(a + 6, sy + sh2 * .6); g.fill(); }
      if (dark) { g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(a + (b - a) * .4, sy + sh2 * .4); g.lineTo(a + (b - a) * hs(k, o.x), sy + sh2 * hs(k, o.y)); g.stroke(); } }
    }
    // fascia band with the shop name
    g.fillStyle = K.fascia; g.fillRect(X - 2, B - K.fh - 2, W + 4, 22); g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(X - 2, B - K.fh - 2, W + 4, 3);
    if (o.label) { g.font = "900 14px system-ui"; g.textAlign = "center"; g.fillStyle = "#fff"; g.fillText(o.label, X + W / 2, B - K.fh + 14); }
    // striped awning
    const ay = B - K.fh + 20;
    for (let k = 0; k < W / 16; k++) { g.fillStyle = k % 2 ? "#f4f4ee" : shade(K.fascia, 1.15); g.beginPath(); g.moveTo(X + k * 16, ay); g.lineTo(X + k * 16 + 16, ay); g.lineTo(X + k * 16 + 18, ay + 10); g.lineTo(X + k * 16 + 2, ay + 10); g.fill(); }
    g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(X, ay + 10, W, 4);
  }
  // columns + pediment (library)
  if (K.columns) {
    const n = Math.max(4, Math.round(W / 44));
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(X + 8, B - K.fh - 6, W - 16, K.fh - 2);
    for (let k = 0; k < n; k++) {
      const cx2 = X + 18 + k * (W - 36) / (n - 1);
      if (Math.abs(cx2 - cx) < 30) continue;
      g.fillStyle = shade(trim, .95); g.fillRect(cx2 - 9, B - K.fh - 4, 18, K.fh - 6); g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(cx2 - 4, B - K.fh - 4, 3, K.fh - 6); g.fillRect(cx2 + 3, B - K.fh - 4, 2, K.fh - 6);
      g.fillStyle = trim; g.fillRect(cx2 - 12, B - K.fh - 8, 24, 6); g.fillRect(cx2 - 12, B - 12, 24, 6);
    }
  }
  if (K.pediment) { const py = top - 2; g.fillStyle = shade(trim, .9); g.beginPath(); g.moveTo(X + W * .18, py); g.lineTo(cx, py - 38); g.lineTo(X + W * .82, py); g.fill(); g.fillStyle = shade(trim, .75); g.beginPath(); g.moveTo(X + W * .25, py - 3); g.lineTo(cx, py - 30); g.lineTo(X + W * .75, py - 3); g.fill(); }
  // hospital canopy
  if (K.canopy) { g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(cx - 50, B - 62, 100, 10); g.fillStyle = "#e9eef0"; g.fillRect(cx - 52, B - 70, 104, 10); g.fillStyle = "#e03a3a"; g.fillRect(cx - 52, B - 62, 104, 3); g.fillStyle = "#c9ced3"; g.fillRect(cx - 48, B - 60, 4, 60); g.fillRect(cx + 44, B - 60, 4, 60); }
  const d = door(g, cx, B, K, wall, dark, K.neon ? "#2a2f45" : shade(trim, .9));
  if (K.steps) { for (let k = 0; k < 3; k++) { g.fillStyle = shade("#d8d2c4", 1 - k * .06); g.fillRect(cx - 50 - k * 6, B - 6 + k * 5, 100 + k * 12, 5); } }
  // porch: small roof over the door, lamp, mailbox
  if (K.porch) {
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(cx - 32, d.y - 10, 64, 6);
    g.fillStyle = shade(roofC, .9); g.beginPath(); g.moveTo(cx - 34, d.y - 8); g.lineTo(cx, d.y - 24); g.lineTo(cx + 34, d.y - 8); g.fill();
    g.fillStyle = "#efe6d2"; g.fillRect(cx - 30, d.y - 8, 4, B - d.y + 8); g.fillRect(cx + 26, d.y - 8, 4, B - d.y + 8);
    g.fillStyle = "#2b2b2b"; g.fillRect(cx + 34, d.y + 6, 6, 9); g.fillStyle = st.night ? "#ffe7a8" : "#e8e0c8"; g.fillRect(cx + 35, d.y + 8, 4, 5);
  }
  // signs
  if (o.label && !K.storefront) {
    if (K.cross) { plaque(g, cx, top + 4, o.label, "#ffffff", "#c0392b", 15); }
    else if (K.neon) plaque(g, cx, top + 4, o.label, "#151229", "#4fe3ff", 13);
    else if (K.labs) plaque(g, cx, top + 4, o.label, "#0d1a10", "#7dff6a", 14);
    else plaque(g, cx, d.y - (K.porch ? 46 : 30), o.label, K.plaque ? "#f6efdc" : "#2b2b30", K.plaque ? "#3a2a1a" : "#ffd23f", 13);
  }
  if (K.cross) { g.fillStyle = "#fff"; rr(g, X + W - 46, top + 10, 34, 34, 6); g.fill(); g.fillStyle = "#e03a3a"; g.fillRect(X + W - 33, top + 14, 8, 26); g.fillRect(X + W - 42, top + 23, 26, 8); }
  if (K.clock) { const cy = top - 22; g.fillStyle = trim; g.beginPath(); g.moveTo(cx - 30, top); g.lineTo(cx - 30, cy); g.lineTo(cx, cy - 20); g.lineTo(cx + 30, cy); g.lineTo(cx + 30, top); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(cx, cy + 2, 13, 0, P2); g.fill(); g.strokeStyle = "#333"; g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(cx, cy + 2); g.lineTo(cx, cy - 7); g.moveTo(cx, cy + 2); g.lineTo(cx + 6, cy + 4); g.stroke(); }
  if (K.chimney) { const chx = X + W * .75, chy = top - RD * .7; g.fillStyle = "#8f5a45"; g.fillRect(chx, chy - 22, 18, 30); g.fillStyle = "#6f4a38"; g.fillRect(chx - 2, chy - 26, 22, 6); if (st.snowy) { g.fillStyle = "#f4f8fb"; g.fillRect(chx - 2, chy - 30, 22, 5); } }
  if (K.dish) { const dx = X + W * .7, dy = top - RD * .6; g.strokeStyle = "#7d828a"; g.lineWidth = 3; g.beginPath(); g.moveTo(dx, dy + 10); g.lineTo(dx, dy - 14); g.stroke(); g.fillStyle = "#d8dde2"; g.beginPath(); g.ellipse(dx, dy - 22, 18, 12, -.5, 0, P2); g.fill(); g.fillStyle = "#b8bec6"; g.beginPath(); g.ellipse(dx + 2, dy - 21, 12, 7, -.5, 0, P2); g.fill(); }
  if (K.shelter) {
    for (let k = 0; k < 7; k++) { const sx = X + 6 + (k % 4) * 15 + (k > 3 ? 8 : 0), sy = B - 8 - (k > 3 ? 9 : 0); g.fillStyle = shade("#b8a57a", .9 + hs(k, 1) * .2); rr(g, sx, sy - 9, 16, 10, 4); g.fill(); g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(sx + 2, sy - 1, 12, 1.5); }
    g.fillStyle = "#fff"; rr(g, X + W - 40, top + 14, 28, 28, 4); g.fill(); g.fillStyle = "#e03a3a"; g.fillRect(X + W - 29, top + 17, 6, 22); g.fillRect(X + W - 37, top + 25, 22, 6);
  }
  if (K.siren) { g.fillStyle = "#1b2a4a"; g.fillRect(X + 10, top + 10, 44, 10); g.fillStyle = "#ffd23f"; g.font = "900 9px system-ui"; g.textAlign = "center"; g.fillText("911", X + 32, top + 18); }
  // pipes on labs
  if (K.labs) { g.strokeStyle = "#5a6a5f"; g.lineWidth = 6; g.beginPath(); g.moveTo(X + 14, B); g.lineTo(X + 14, top + 12); g.lineTo(X + 60, top + 12); g.moveTo(X + W - 14, B); g.lineTo(X + W - 14, top + 20); g.stroke(); g.fillStyle = "#e8c547"; for (let k = 0; k < W; k += 28) { g.beginPath(); g.moveTo(X + k, B - 9); g.lineTo(X + k + 14, B - 9); g.lineTo(X + k + 7, B); g.fill(); } }
  // drainpipe
  if (!K.neon && !K.columns) { g.fillStyle = shade(trim, .7); g.fillRect(X + W - 10, top + 4, 5, FH - 6); g.fillRect(X + W - 14, B - 6, 12, 4); }
  // decay of Ciudad Z: grime, cracks, ivy, graffiti
  if (dark) {
    const gr = g.createLinearGradient(0, B - 40, 0, B); gr.addColorStop(0, "rgba(40,50,30,0)"); gr.addColorStop(1, "rgba(40,50,30,.35)"); g.fillStyle = gr; g.fillRect(X, B - 40, W, 40);
    g.strokeStyle = "rgba(0,0,0,.4)"; g.lineWidth = 1.4; for (let k = 0; k < 3; k++) { let px = X + hs(k, o.x, 9) * W, py = top + 6; g.beginPath(); g.moveTo(px, py); for (let s = 0; s < 5; s++) { px += (hs(k, s, o.y) - .5) * 18; py += 6 + hs(s, k) * 8; g.lineTo(px, py); } g.stroke(); }
    const ivx = hs(o.x, o.y, 11) < .5 ? X : X + W; for (let k = 0; k < 22; k++) { g.fillStyle = ["#2f5a2a", "#3d6f34", "#4a7f3e"][k % 3]; g.beginPath(); g.arc(ivx + (hs(k, 1, o.x) - .5) * 40 * (ivx === X ? 1 : -1) * .7 + (ivx === X ? 10 : -10), B - hs(k, 2, o.y) * FH * .85, 4 + hs(k, 3) * 5, 0, P2); g.fill(); }
    if (!K.labs && hs(o.x, o.y, 13) < .45) { g.save(); g.globalAlpha = .7; g.font = "italic 900 13px system-ui"; g.textAlign = "left"; g.fillStyle = ["rgba(255,79,163,.6)", "rgba(79,227,255,.55)", "rgba(125,255,106,.55)"][Math.floor(o.x) % 3]; g.translate(X + 12, B - 14); g.rotate(-.12); g.fillText(["Z!", "RUN", "HELP", "NO VIRUS"][Math.floor(o.y) % 4], 0, 0); g.restore(); }
  }
}

const cache = new WeakMap();
export function drawBuilding(ctx, o, t, m) {
  const K = kindOf(o), trimC = o.trim || K.trim;
  const X = o.x * TILE, W = o.w * TILE, D = o.h * TILE, B = (o.y + o.h) * TILE;
  const FH = K.floors * K.fh + (K.roof === "gable" ? 0 : 0);
  const RD = K.roof === "gable" ? Math.min(D * .75, 90) : K.roof === "barrel" ? Math.min(D * .6, 80) : Math.min(D * .62, 100);
  const night = !!(m.dark || (m.env && m.env.night > .45));
  const st = { dark: !!m.dark, night, snowy: !!m.snowy, golden: !!(m.env && m.env.golden > .4 && !night) };
  const key = [st.night, st.snowy, st.golden].join();
  let c = cache.get(o);
  const left = X - 40, top = B - FH - RD - 70, wpx = W + 90, hpx = FH + RD + 100;
  if (!c || c.key !== key) {
    const cv = c?.cv || document.createElement("canvas"); cv.width = wpx * SC; cv.height = hpx * SC;
    const g = cv.getContext("2d"); g.setTransform(SC, 0, 0, SC, -left * SC, -top * SC);
    paintBuilding(g, o, { X, W, B, D, FH, RD }, st);
    c = { cv, key }; cache.set(o, c);
  }
  ctx.drawImage(c.cv, left, top, wpx, hpx);
  // animated details
  const cx = X + W / 2, topF = B - FH;
  if (K.greencross) { const on = !m.dark || Math.sin(t * 6) > -.2; ctx.save(); ctx.fillStyle = on ? "#2ee07a" : "#145a32"; if (on) { ctx.shadowColor = "#2ee07a"; ctx.shadowBlur = 14; } const gx = X + W - 26, gy = B - K.fh - 30; ctx.fillRect(gx - 4, gy - 12, 8, 24); ctx.fillRect(gx - 12, gy - 4, 24, 8); ctx.restore(); }
  if (K.siren) { const ph = Math.sin(t * 7) > 0; ctx.fillStyle = "#333"; ctx.fillRect(cx - 18, topF - 12, 36, 8); ctx.fillStyle = ph ? "#ff3b3b" : "#5a1010"; ctx.fillRect(cx - 16, topF - 14, 14, 6); ctx.fillStyle = ph ? "#1d3b8a" : "#3b8aff"; ctx.fillRect(cx + 2, topF - 14, 14, 6); }
  if (K.onair) { const on = Math.sin(t * 3) > -.3; ctx.fillStyle = on ? "#ff3b5b" : "#4a1a22"; if (on) { ctx.shadowColor = "#ff3b5b"; ctx.shadowBlur = 10; } rr(ctx, X + 10, topF + 12, 48, 16, 4); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = "#fff"; ctx.font = "900 10px system-ui"; ctx.textAlign = "center"; ctx.fillText("ON AIR", X + 34, topF + 24); }
  if (K.labs) { ctx.fillStyle = `rgba(125,255,106,${.35 + .2 * Math.sin(t * 3)})`; ctx.fillRect(X, topF - 2, W, 4); for (let k = 0; k < 3; k++) { ctx.fillStyle = "rgba(125,255,106,.15)"; ctx.beginPath(); ctx.arc(X + W * (.2 + k * .3), topF - RD - 10 - ((t * 15 + k * 20) % 60), 16 + k * 4, 0, P2); ctx.fill(); } }
  if (K.neon) { ctx.save(); ctx.strokeStyle = trimC; ctx.lineWidth = 3; ctx.shadowColor = trimC; ctx.shadowBlur = 12; ctx.globalAlpha = .75 + .25 * Math.sin(t * 2 + o.x); ctx.beginPath(); ctx.moveTo(X, B - 2); ctx.lineTo(X, topF); ctx.lineTo(X + W, topF); ctx.lineTo(X + W, B - 2); ctx.stroke(); ctx.restore(); if (K.sky) { ctx.fillStyle = Math.sin(t * 3 + o.x) > 0 ? "#ff3b5b" : "#5a1020"; ctx.beginPath(); ctx.arc(cx, topF - RD * .2 - 26, 4, 0, P2); ctx.fill(); ctx.fillStyle = "#555a7a"; ctx.fillRect(cx - 1.5, topF - RD * .2 - 22, 3, 22); } }
  if (K.chimney && (night || m.snowy || m.season === "autumn") && !m.dark) for (let k = 0; k < 4; k++) { const ph = (t * .4 + k / 4) % 1, chx = X + W * .75 + 9, chy = topF - RD * .7 - 28; ctx.fillStyle = `rgba(220,220,225,${.4 * (1 - ph)})`; ctx.beginPath(); ctx.arc(chx + Math.sin(ph * 4 + k) * 6 + ph * 18, chy - ph * 50, 6 + ph * 10, 0, P2); ctx.fill(); }
}
/** how far above the footprint a building is drawn (for sorting labels, etc.) */
export function buildingTop(o) { const K = kindOf(o); return K.floors * K.fh; }

/* =====================================================================
   ERA HOUSES: pirate huts, Egyptian mud-brick houses, medieval timber
   houses. Base point (x, y) = middle of the front wall on the ground.
   ===================================================================== */
function signIcon(g, x, y, label) {
  // hanging sign on a bracket with a small picture for the shop
  g.strokeStyle = "#2b2b2b"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 34, y); g.stroke();
  g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 10, y); g.lineTo(x + 10, y + 8); g.moveTo(x + 30, y); g.lineTo(x + 30, y + 8); g.stroke();
  g.fillStyle = "#6b4423"; rr(g, x + 4, y + 8, 32, 24, 4); g.fill(); g.fillStyle = "#8a5a33"; rr(g, x + 6, y + 10, 28, 20, 3); g.fill();
  const cx = x + 20, cy = y + 20;
  if (label === "TAVERN") { g.fillStyle = "#e8b23a"; g.fillRect(cx - 6, cy - 6, 10, 12); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(cx - 1, cy - 7, 6, 3, 0, 0, P2); g.fill(); g.strokeStyle = "#e8b23a"; g.lineWidth = 2; g.beginPath(); g.arc(cx + 5, cy, 4, -1.2, 1.2); g.stroke(); }
  else if (label === "MAPS") { g.fillStyle = "#f2e2b8"; g.fillRect(cx - 9, cy - 6, 18, 12); g.strokeStyle = "#c0392b"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 3, cy - 3); g.lineTo(cx + 3, cy + 3); g.moveTo(cx + 3, cy - 3); g.lineTo(cx - 3, cy + 3); g.stroke(); }
  else if (label === "BAKERY") { g.fillStyle = "#d9a04a"; g.beginPath(); g.ellipse(cx, cy, 10, 6, 0, 0, P2); g.fill(); g.strokeStyle = "#a8742a"; g.lineWidth = 1.2; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(cx + k * 5 - 2, cy - 4); g.lineTo(cx + k * 5 + 2, cy + 4); g.stroke(); } }
  else if (label === "SMITHY") { g.fillStyle = "#3a3d44"; g.fillRect(cx - 4, cy, 8, 6); g.beginPath(); g.moveTo(cx - 11, cy - 4); g.lineTo(cx + 8, cy - 4); g.lineTo(cx + 12, cy - 1); g.lineTo(cx + 6, cy + 1); g.lineTo(cx - 6, cy + 1); g.fill(); }
  else { g.fillStyle = "#f2e2b8"; g.font = "800 8px system-ui"; g.textAlign = "center"; g.fillText(label.slice(0, 6), cx, cy + 3); }
}
function paintHut(g, o, st, style) {
  const X = 0, Y = 0, night = st.night, snowy = st.snowy;
  g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(X + 8, Y + 4, 76, 16, 0, 0, P2); g.fill();
  if (style === "hut") {
    // deck on stilts
    g.fillStyle = "#5a3a1f"; for (const sx of [-58, -20, 20, 56]) g.fillRect(X + sx, Y - 10, 6, 12);
    for (let k = 0; k < 4; k++) { g.fillStyle = shade("#8a5a33", .9 + hs(k, o.x) * .2); g.fillRect(X - 66, Y - 16 + k * 2.5 - 2, 132, 3); }
    g.fillStyle = "#6b4423"; g.fillRect(X - 66, Y - 12, 132, 4);
    // bamboo walls
    for (let k = 0; k < 14; k++) { const bx = X - 56 + k * 8; g.fillStyle = shade("#c08a4a", .86 + hs(k, o.y) * .22); rr(g, bx, Y - 74, 8, 60, 3); g.fill(); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(bx + 1.5, Y - 72, 1.5, 56); g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(bx, Y - 50 + (k % 3) * 6, 8, 2); }
    g.fillStyle = "#8a5a2b"; g.fillRect(X - 58, Y - 46, 116, 4);
    // windows with shutters
    for (const wx of [-44, 26]) { g.fillStyle = night ? "#ffcf7a" : "#3a2414"; g.fillRect(X + wx, Y - 62, 18, 16); g.fillStyle = "#6b4423"; g.fillRect(X + wx - 8, Y - 63, 7, 18); g.fillRect(X + wx + 19, Y - 63, 7, 18); g.fillStyle = "rgba(0,0,0,.25)"; for (let q = 0; q < 3; q++) { g.fillRect(X + wx - 7, Y - 60 + q * 5, 5, 1.5); g.fillRect(X + wx + 20, Y - 60 + q * 5, 5, 1.5); } }
    // door
    g.fillStyle = "#3a2414"; rr(g, X - 13, Y - 54, 26, 40, 4); g.fill(); g.fillStyle = "#6b4423"; for (let q = 0; q < 4; q++) g.fillRect(X - 11 + q * 6, Y - 52, 4, 38); g.fillStyle = "#c9a86a"; g.fillRect(X + 6, Y - 36, 3, 3);
    // thatched roof
    const roofC = snowy ? "#e8eef2" : "#d4aa5a";
    g.fillStyle = shade(roofC, .7); g.beginPath(); g.moveTo(X - 82, Y - 64); g.lineTo(X, Y - 136); g.lineTo(X + 82, Y - 64); g.closePath(); g.fill();
    for (let r = 0; r < 5; r++) {
      const yy = Y - 70 - r * 14, hw = 82 - r * 16;
      for (let k = -hw; k < hw; k += 6) { g.strokeStyle = shade(roofC, .8 + hs(k, r, o.x) * .35); g.lineWidth = 3; g.beginPath(); g.moveTo(X + k, yy - 14); g.quadraticCurveTo(X + k + 1, yy - 4, X + k - 1 + (k / hw) * 4, yy + 6 + hs(k, r) * 4); g.stroke(); }
    }
    g.fillStyle = shade(roofC, .6); g.beginPath(); g.arc(X, Y - 134, 6, 0, P2); g.fill();
    // lantern + net
    g.strokeStyle = "#555"; g.lineWidth = 1; g.beginPath(); g.moveTo(X + 50, Y - 64); g.lineTo(X + 50, Y - 56); g.stroke();
    g.fillStyle = "#3a3a3a"; g.fillRect(X + 46, Y - 56, 8, 12); g.fillStyle = night ? "#ffdf8a" : "#e8d8a8"; g.fillRect(X + 47.5, Y - 54, 5, 8);
    if (!o.label) { g.strokeStyle = "rgba(220,200,160,.8)"; g.lineWidth = 1; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(X - 62 + k * 5, Y - 44); g.lineTo(X - 52 + k * 5, Y - 18); g.moveTo(X - 52 + k * 5, Y - 44); g.lineTo(X - 62 + k * 5, Y - 18); g.stroke(); } }
    if (o.label) signIcon(g, X + 30, Y - 92, o.label);
  } else if (style === "mud") {
    const wall = "#dcb37c";
    // walls with mud texture
    g.fillStyle = wall; g.fillRect(X - 62, Y - 72, 124, 72);
    for (let k = 0; k < 40; k++) { g.fillStyle = hs(k, o.x) < .5 ? "rgba(255,240,200,.18)" : "rgba(120,80,30,.12)"; g.beginPath(); g.ellipse(X - 60 + hs(k, 1, o.y) * 120, Y - 70 + hs(k, 2, o.x) * 68, 4 + hs(k, 3) * 9, 3 + hs(k, 4) * 5, 0, 0, P2); g.fill(); }
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { g.fillStyle = "rgba(150,100,50,.35)"; g.fillRect(X - 50 + k * 13 - (r % 2) * 6, Y - 30 + r * 7, 11, 5); }
    const sg = g.createLinearGradient(X - 62, 0, X + 62, 0); sg.addColorStop(0, "rgba(255,255,255,.08)"); sg.addColorStop(1, "rgba(0,0,0,.16)"); g.fillStyle = sg; g.fillRect(X - 62, Y - 72, 124, 72);
    // flat roof with parapet and beams
    g.fillStyle = "#c89c62"; g.fillRect(X - 66, Y - 98, 132, 28); g.fillStyle = "#b88a50"; g.fillRect(X - 66, Y - 74, 132, 4);
    g.fillStyle = "#e0bf88"; g.fillRect(X - 58, Y - 96, 116, 18);
    for (let k = 0; k < 7; k++) { g.fillStyle = "#6b4423"; g.fillRect(X - 58 + k * 19, Y - 72, 5, 6); }
    if (snowy) { g.fillStyle = "#f2f6f8"; g.fillRect(X - 66, Y - 100, 132, 8); }
    // rooftop shade + jars
    g.fillStyle = "#6b4423"; g.fillRect(X - 50, Y - 120, 3, 26); g.fillRect(X - 14, Y - 120, 3, 26);
    for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? "#f2ead8" : "#3b6fb0"; g.fillRect(X - 52 + k * 8, Y - 122, 8, 5); }
    g.fillStyle = "#c9824a"; rr(g, X + 22, Y - 106, 12, 14, 5); g.fill(); rr(g, X + 38, Y - 104, 10, 12, 5); g.fill();
    // windows + door with painted frame
    for (const wx of [-46, 30]) { g.fillStyle = "#6b4423"; g.fillRect(X + wx - 2, Y - 60, 20, 4); g.fillStyle = night ? "#ffcf7a" : "#2a1a0e"; g.fillRect(X + wx, Y - 56, 16, 14); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(X + wx, Y - 42, 16, 3); }
    g.fillStyle = "#2b6cb0"; rr(g, X - 17, Y - 50, 34, 50, 14); g.fill();
    g.fillStyle = "#3a2414"; rr(g, X - 13, Y - 46, 26, 46, 11); g.fill();
    g.fillStyle = "#d4af37"; g.beginPath(); g.arc(X, Y - 40, 3, 0, P2); g.fill();
    // linen awning
    g.fillStyle = "#6b4423"; g.fillRect(X - 30, Y - 58, 3, 58); g.fillRect(X + 27, Y - 58, 3, 58);
    for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? "#f2ead8" : "#c0392b"; g.beginPath(); g.moveTo(X - 32 + k * 10.6, Y - 62); g.lineTo(X - 32 + (k + 1) * 10.6, Y - 62); g.lineTo(X - 32 + (k + 1) * 10.6 + 2, Y - 52); g.lineTo(X - 32 + k * 10.6 + 2, Y - 52); g.fill(); }
    // pots by the door
    for (const [px, c] of [[-46, "#b0603a"], [46, "#c9824a"]]) { g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(X + px, Y + 1, 9, 3, 0, 0, P2); g.fill(); g.fillStyle = c; rr(g, X + px - 8, Y - 18, 16, 18, 7); g.fill(); g.fillStyle = shade(c, .7); g.fillRect(X + px - 5, Y - 21, 10, 4); }
    if (o.label) signIcon(g, X + 34, Y - 92, o.label);
  } else {
    // medieval timber house: stone ground floor, half-timbered upper floor, steep roof
    const plaster = "#efe2c4", timber = "#4a2f1a";
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { g.fillStyle = shade("#9a958c", .85 + hs(k, r, o.x) * .25); rr(g, X - 62 + k * 21 - (r % 2) * 10, Y - 34 + r * 11, 20, 10, 2); g.fill(); }
    g.fillStyle = "#7a756a"; g.fillRect(X - 62, Y - 36, 124, 3);
    g.fillStyle = plaster; g.fillRect(X - 64, Y - 86, 128, 52);
    g.fillStyle = timber; g.fillRect(X - 66, Y - 88, 132, 6); g.fillRect(X - 66, Y - 38, 132, 5);
    for (const bx of [-64, -3, 60]) g.fillRect(X + bx, Y - 86, 6, 50);
    g.lineWidth = 4; g.strokeStyle = timber; g.beginPath(); g.moveTo(X - 3, Y - 84); g.lineTo(X - 22, Y - 40); g.moveTo(X + 3, Y - 84); g.lineTo(X + 22, Y - 40); g.stroke();
    // leaded windows with flower boxes
    for (const wx of [-48, 28]) {
      const wy = Y - 76; g.fillStyle = timber; g.fillRect(X + wx - 3, wy - 3, 26, 24);
      g.fillStyle = night ? "#ffcf7a" : "#9fc6dd"; g.fillRect(X + wx, wy, 20, 18);
      g.strokeStyle = "rgba(40,30,20,.6)"; g.lineWidth = 1; for (let q = -20; q < 40; q += 6) { g.beginPath(); g.moveTo(X + wx + q, wy); g.lineTo(X + wx + q + 18, wy + 18); g.moveTo(X + wx + q + 18, wy); g.lineTo(X + wx + q, wy + 18); g.stroke(); }
      g.fillStyle = "#6b4423"; g.fillRect(X + wx - 4, wy + 19, 28, 6);
      if (!snowy) for (let q = 0; q < 6; q++) { g.fillStyle = ["#e33", "#ffd23f", "#ff6b9a"][q % 3]; g.beginPath(); g.arc(X + wx - 1 + q * 4.6, wy + 18, 2.5, 0, P2); g.fill(); }
    }
    // door
    g.fillStyle = "#3a2414"; rr(g, X - 14, Y - 34, 28, 34, 12); g.fill();
    g.fillStyle = "#5a3a1f"; for (let q = 0; q < 4; q++) g.fillRect(X - 12 + q * 6.5, Y - 30, 5, 30);
    g.fillStyle = "#2b2b2b"; g.fillRect(X - 12, Y - 24, 24, 2.5); g.fillRect(X - 12, Y - 10, 24, 2.5); g.fillStyle = "#c9a86a"; g.fillRect(X + 8, Y - 18, 3, 3);
    g.fillStyle = "#8a8378"; g.fillRect(X - 20, Y - 2, 40, 5);
    // steep roof
    const rc = "#8a3a2a";
    g.fillStyle = shade(rc, .65); g.beginPath(); g.moveTo(X - 80, Y - 84); g.lineTo(X, Y - 150); g.lineTo(X + 80, Y - 84); g.fill();
    g.save(); g.beginPath(); g.moveTo(X - 78, Y - 86); g.lineTo(X, Y - 148); g.lineTo(X + 78, Y - 86); g.closePath(); g.clip();
    for (let r = 0, yy = Y - 146; yy < Y - 84; r++, yy += 8) for (let k = -80; k < 80; k += 12) { g.fillStyle = shade(rc, .85 + hs(k, r, o.y) * .3); g.fillRect(X + k + (r % 2) * 6, yy, 11, 7); }
    if (snowy) { g.fillStyle = "rgba(245,249,252,.97)"; g.fillRect(X - 80, Y - 150, 160, 58); }
    g.restore();
    g.fillStyle = shade(rc, .5); g.beginPath(); g.moveTo(X - 82, Y - 82); g.lineTo(X, Y - 152); g.lineTo(X + 82, Y - 82); g.lineTo(X + 76, Y - 82); g.lineTo(X, Y - 145); g.lineTo(X - 76, Y - 82); g.fill();
    g.fillStyle = "#8a8378"; g.fillRect(X + 34, Y - 140, 14, 30); g.fillStyle = "#6a655a"; g.fillRect(X + 32, Y - 144, 18, 5);
    if (snowy) { g.fillStyle = "#f4f8fb"; g.fillRect(X + 32, Y - 148, 18, 5); }
    if (o.label) signIcon(g, X - 74, Y - 66, o.label);
  }
}
export function drawHouseStyled(ctx, o, t, m) {
  const style = m.id === "egypt" ? "mud" : m.id === "medieval" ? "timber" : "hut";
  const night = !!(m.env && m.env.night > .45), key = [night, !!m.snowy].join();
  let c = cache.get(o);
  const left = -100, top = -170, w = 210, h = 200;
  if (!c || c.key !== key) {
    const cv = c?.cv || document.createElement("canvas"); cv.width = w * SC; cv.height = h * SC;
    const g = cv.getContext("2d"); g.setTransform(SC, 0, 0, SC, -left * SC, -top * SC);
    paintHut(g, o, { night, snowy: !!m.snowy }, style);
    c = { cv, key }; cache.set(o, c);
  }
  const X = o.x * TILE, Y = o.y * TILE;
  ctx.drawImage(c.cv, X + left, Y + top, w, h);
  if (style === "timber" && (night || m.snowy || m.season === "autumn")) for (let k = 0; k < 4; k++) { const ph = (t * .4 + k / 4 + o.x) % 1; ctx.fillStyle = `rgba(220,220,225,${.4 * (1 - ph)})`; ctx.beginPath(); ctx.arc(X + 41 + Math.sin(ph * 4 + k) * 5 + ph * 16, Y - 150 - ph * 46, 5 + ph * 9, 0, P2); ctx.fill(); }
}

/* =====================================================================
   MONUMENTS: pyramids, the Egyptian temple and the castle (cached).
   ===================================================================== */
function paintPyramid(g, o, st) {
  const s = o.s * TILE, ax = s * .14, ay = -s * 1.3, mid = s * .5;
  g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s + 40, 0); g.lineTo(s + 70, -14); g.lineTo(ax + 30, ay + 40); g.fill();
  // front face (lit) and side face (shade)
  const fg = g.createLinearGradient(0, ay, 0, 0); fg.addColorStop(0, "#f2cf8a"); fg.addColorStop(1, "#dcae62");
  g.fillStyle = fg; g.beginPath(); g.moveTo(-s, 0); g.lineTo(mid, 0); g.lineTo(ax, ay); g.closePath(); g.fill();
  const sg = g.createLinearGradient(mid, 0, s, 0); sg.addColorStop(0, "#c08a48"); sg.addColorStop(1, "#a8763a");
  g.fillStyle = sg; g.beginPath(); g.moveTo(mid, 0); g.lineTo(s, -s * .12); g.lineTo(ax, ay); g.closePath(); g.fill();
  // stone courses
  const rows = Math.round(o.s * 3.2);
  for (let r = 1; r < rows; r++) {
    const k = r / rows, y = ay * k, xl = -s + (ax + s) * k, xm = mid + (ax - mid) * k, xr = s + (ax - s) * k, yr = -s * .12 + (ay + s * .12) * k;
    g.strokeStyle = "rgba(120,80,30,.32)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(xl, y); g.lineTo(xm, y); g.lineTo(xr, yr); g.stroke();
    for (let x = xl + (r % 2) * 9; x < xm - 6; x += 18) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + (ay / rows) * -1); g.stroke(); }
  }
  // worn blocks
  for (let k = 0; k < 20; k++) { const u = hs(k, o.x), v = hs(k, o.y) * .85, y = ay * v, xl = -s + (ax + s) * v, xm = mid + (ax - mid) * v; g.fillStyle = "rgba(255,240,200,.18)"; g.fillRect(xl + (xm - xl) * u, y - 8, 14, 7); }
  // golden cap
  const cap = .1; g.fillStyle = "#f5d55a"; g.beginPath(); g.moveTo(-s + (ax + s) * (1 - cap), ay * (1 - cap)); g.lineTo(mid + (ax - mid) * (1 - cap), ay * (1 - cap)); g.lineTo(ax, ay); g.fill();
  g.fillStyle = "#c9a22a"; g.beginPath(); g.moveTo(mid + (ax - mid) * (1 - cap), ay * (1 - cap)); g.lineTo(s + (ax - s) * (1 - cap), -s * .12 + (ay + s * .12) * (1 - cap)); g.lineTo(ax, ay); g.fill();
  // entrance
  if (o.enter) { g.fillStyle = "#c9a060"; g.fillRect(-26, -54, 52, 54); g.fillStyle = "#2a1a0a"; g.fillRect(-16, -42, 32, 42); g.fillStyle = "#e0bf80"; g.beginPath(); g.moveTo(-32, -54); g.lineTo(0, -74); g.lineTo(32, -54); g.fill(); g.fillStyle = "#2b6cb0"; g.fillRect(-26, -58, 52, 4); }
  // sand drift
  g.fillStyle = "rgba(236,212,154,.9)"; g.beginPath(); g.moveTo(-s - 10, 2); g.quadraticCurveTo(-s * .5, -12, -s * .1, 2); g.fill(); g.beginPath(); g.moveTo(s * .3, 2); g.quadraticCurveTo(s * .7, -10, s + 12, 2); g.fill();
  if (st.snowy) { g.fillStyle = "rgba(245,249,252,.9)"; g.beginPath(); g.moveTo(ax - s * .25, ay * .75); g.lineTo(ax, ay); g.lineTo(ax + s * .18, ay * .78); g.fill(); }
}
function paintTemple(g, o, st) {
  g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(-150, -6, 320, 16);
  for (let k = 0; k < 3; k++) { g.fillStyle = shade("#e3c58a", 1 - k * .06); g.fillRect(-150 + k * 6, -8 - k * 8, 300 - k * 12, 9); g.fillStyle = "rgba(0,0,0,.15)"; g.fillRect(-150 + k * 6, -1 - k * 8, 300 - k * 12, 2); }
  g.fillStyle = "#3a2a1a"; g.fillRect(-130, -140, 260, 116);
  const dg = g.createLinearGradient(0, -140, 0, -24); dg.addColorStop(0, "rgba(255,200,120,.12)"); dg.addColorStop(1, "rgba(0,0,0,.3)"); g.fillStyle = dg; g.fillRect(-130, -140, 260, 116);
  for (let k = 0; k < 6; k++) {
    const cx = -110 + k * 44;
    g.fillStyle = "#efd6a0"; g.fillRect(cx - 12, -132, 24, 108); g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(cx + 4, -132, 8, 108);
    g.fillStyle = "#2b6cb0"; g.fillRect(cx - 12, -110, 24, 4); g.fillStyle = "#c0392b"; g.fillRect(cx - 12, -104, 24, 3); g.fillStyle = "#2b6cb0"; g.fillRect(cx - 12, -48, 24, 4);
    g.fillStyle = "#e3c58a"; g.beginPath(); g.moveTo(cx - 18, -132); g.quadraticCurveTo(cx, -150, cx + 18, -132); g.fill(); g.fillStyle = "#3a8a5a"; g.fillRect(cx - 14, -138, 28, 3);
    g.fillStyle = "#d9b26b"; g.fillRect(cx - 15, -28, 30, 6);
  }
  g.fillStyle = "#e3c58a"; g.fillRect(-142, -170, 284, 34); g.fillStyle = "#c99a55"; g.fillRect(-142, -140, 284, 5);
  g.fillStyle = "rgba(90,60,20,.55)"; g.font = "16px serif"; g.textAlign = "center"; g.fillText("𓀀 𓁐 𓂀 𓃒 𓆣 𓇳 𓀀 𓁐 𓂀", -60, -147); g.fillText("𓃒 𓆣 𓇳 𓀀", 90, -147);
  g.fillStyle = "#d4af37"; g.beginPath(); g.arc(0, -158, 9, 0, P2); g.fill();
  for (const sgn of [-1, 1]) { g.fillStyle = "#2b6cb0"; g.beginPath(); g.moveTo(sgn * 9, -160); g.quadraticCurveTo(sgn * 40, -172, sgn * 60, -158); g.quadraticCurveTo(sgn * 36, -156, sgn * 9, -154); g.fill(); }
  g.fillStyle = "#c99a55"; g.fillRect(-150, -176, 300, 8);
  if (st.snowy) { g.fillStyle = "rgba(245,249,252,.95)"; g.fillRect(-150, -180, 300, 7); }
}
function paintCastle(g, o, st, night) {
  const stone = "#a3a9b1";
  const wallTex = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); for (let r = 0, yy = y; yy < y + h; r++, yy += 14) for (let xx = x - (r % 2) * 13; xx < x + w; xx += 26) { g.fillStyle = shade(c, .9 + hs(xx, yy) * .16); g.fillRect(Math.max(x, xx + 1), yy + 1, Math.min(24, x + w - xx - 1), 12); } };
  g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(-286, -8, 590, 22);
  // curtain wall + crenellations
  wallTex(-250, -170, 500, 170, stone);
  for (let i = 0; i < 25; i++) { g.fillStyle = shade(stone, .95); g.fillRect(-250 + i * 20, -186, 12, 16); g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(-250 + i * 20 + 9, -186, 3, 16); }
  g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(-250, -170, 500, 6);
  // round towers
  for (const tx of [-262, 262]) {
    const tg = g.createLinearGradient(tx - 40, 0, tx + 40, 0); tg.addColorStop(0, shade(stone, 1.1)); tg.addColorStop(1, shade(stone, .7));
    g.fillStyle = tg; g.fillRect(tx - 40, -260, 80, 260);
    for (let r = 0; r < 18; r++) { g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(tx - 40, -260 + r * 14, 80, 1.5); }
    g.fillStyle = "#b03a2e"; g.beginPath(); g.moveTo(tx - 50, -258); g.lineTo(tx, -340); g.lineTo(tx + 50, -258); g.fill();
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.moveTo(tx, -340); g.lineTo(tx + 50, -258); g.lineTo(tx + 8, -258); g.fill();
    for (const wy of [-200, -130]) { g.fillStyle = night ? "#ffcf7a" : "#1e1e24"; rr(g, tx - 6, wy, 12, 26, 6); g.fill(); }
    if (st.snowy) { g.fillStyle = "rgba(245,249,252,.97)"; g.beginPath(); g.moveTo(tx - 24, -298); g.lineTo(tx, -340); g.lineTo(tx + 26, -296); g.fill(); }
  }
  // keep
  wallTex(-60, -320, 120, 160, shade(stone, .92));
  for (let i = 0; i < 6; i++) { g.fillStyle = shade(stone, .9); g.fillRect(-60 + i * 21, -334, 13, 16); }
  g.fillStyle = "#b03a2e"; g.beginPath(); g.moveTo(-70, -332); g.lineTo(0, -402); g.lineTo(70, -332); g.fill();
  for (const wx of [-30, 18]) { g.fillStyle = night ? "#ffcf7a" : "#1e1e24"; rr(g, wx, -290, 14, 30, 7); g.fill(); g.fillStyle = shade(stone, .7); g.fillRect(wx - 3, -262, 20, 4); }
  if (st.snowy) { g.fillStyle = "rgba(245,249,252,.97)"; g.beginPath(); g.moveTo(-34, -366); g.lineTo(0, -402); g.lineTo(34, -366); g.fill(); g.fillRect(-250, -188, 500, 5); }
  // gate with portcullis
  g.fillStyle = shade(stone, .7); rr(g, -48, -112, 96, 112, 44); g.fill();
  g.fillStyle = "#1a120c"; rr(g, -38, -100, 76, 100, 36); g.fill();
  g.strokeStyle = "#4a4f58"; g.lineWidth = 3; for (let k = -30; k <= 30; k += 12) { g.beginPath(); g.moveTo(k, -96); g.lineTo(k, -30); g.stroke(); } for (let k = -88; k < -30; k += 14) { g.beginPath(); g.moveTo(-36, k); g.lineTo(36, k); g.stroke(); }
  g.fillStyle = "#6b4423"; g.fillRect(-40, -30, 80, 30); g.fillStyle = "rgba(0,0,0,.25)"; for (let k = 0; k < 5; k++) g.fillRect(-40 + k * 16, -30, 2, 30);
  // arrow slits + torches
  for (const wx of [-190, -140, 140, 190]) { g.fillStyle = "#1e1e24"; g.fillRect(wx - 3, -130, 6, 26); g.fillRect(wx - 9, -120, 18, 5); }
  // ivy
  for (let k = 0; k < 26; k++) { g.fillStyle = ["#2f6b2c", "#3a7f35", "#4f9a45"][k % 3]; g.beginPath(); g.arc(-240 + hs(k, 2) * 60, -hs(k, 3) * 120, 5 + hs(k, 4) * 6, 0, P2); g.fill(); }
}
export function drawMonument(ctx, o, t, m) {
  const night = !!(m.env && m.env.night > .45), key = [night, !!m.snowy].join(), st = { snowy: !!m.snowy };
  let c = cache.get(o);
  const B = o.type === "pyramid" ? { l: -o.s * TILE - 20, t: -o.s * TILE * 1.3 - 20, w: o.s * TILE * 2 + 110, h: o.s * TILE * 1.3 + 40 } : o.type === "temple" ? { l: -160, t: -190, w: 340, h: 210 } : { l: -310, t: -410, w: 640, h: 430 };
  if (!c || c.key !== key) {
    const cv = c?.cv || document.createElement("canvas"); cv.width = B.w * SC; cv.height = B.h * SC;
    const g = cv.getContext("2d"); g.setTransform(SC, 0, 0, SC, -B.l * SC, -B.t * SC);
    if (o.type === "pyramid") paintPyramid(g, o, st); else if (o.type === "temple") paintTemple(g, o, st); else paintCastle(g, o, st, night);
    c = { cv, key }; cache.set(o, c);
  }
  const X = o.x * TILE, Y = o.y * TILE;
  ctx.drawImage(c.cv, X + B.l, Y + B.t, B.w, B.h);
  if (o.type === "castle") { // banners in the wind + torches
    for (const [fx, fy] of [[-262, -340], [262, -340], [0, -402]]) { ctx.fillStyle = "#3a2a1a"; ctx.fillRect(X + fx - 1.5, Y + fy - 34, 3, 34); ctx.fillStyle = "#c9302c"; ctx.beginPath(); ctx.moveTo(X + fx + 1.5, Y + fy - 34); for (let k = 0; k <= 6; k++) ctx.lineTo(X + fx + 1.5 + k * 5, Y + fy - 34 + Math.sin(t * 5 + k * .8) * 2.5); for (let k = 6; k >= 0; k--) ctx.lineTo(X + fx + 1.5 + k * 5, Y + fy - 20 + Math.sin(t * 5 + k * .8) * 2.5); ctx.fill(); }
    for (const tx of [-62, 62]) { ctx.fillStyle = "#3a2a1a"; ctx.fillRect(X + tx - 2, Y - 92, 4, 16); for (let k = 0; k < 3; k++) { const f = Math.sin(t * 12 + k * 2 + tx) * 3; ctx.fillStyle = ["#ff5a1f", "#ff9a1f", "#ffe066"][k]; ctx.beginPath(); ctx.moveTo(X + tx - 6 + k * 2, Y - 92); ctx.quadraticCurveTo(X + tx, Y - 112 + k * 5 + f, X + tx + 6 - k * 2, Y - 92); ctx.fill(); } }
  }
  if (o.type === "temple") for (const tx of [-140, 140]) { ctx.fillStyle = "#8a6a3a"; ctx.fillRect(X + tx - 6, Y - 40, 12, 30); ctx.fillStyle = "#d4af37"; ctx.fillRect(X + tx - 10, Y - 44, 20, 6); for (let k = 0; k < 3; k++) { const f = Math.sin(t * 12 + k * 2 + tx) * 3; ctx.fillStyle = ["#ff5a1f", "#ff9a1f", "#ffe066"][k]; ctx.beginPath(); ctx.moveTo(X + tx - 8 + k * 2.5, Y - 44); ctx.quadraticCurveTo(X + tx, Y - 70 + k * 6 + f, X + tx + 8 - k * 2.5, Y - 44); ctx.fill(); } }
}
