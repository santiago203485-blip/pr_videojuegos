/* =====================================================================
   VEHICLES: cars drawn as stacked 3D slices so they can face any angle.
   o = { type: "car", x, y, a (angle, 0 = facing east), model, c (color),
         wreck: 0 | 1 | 2, burnt, drive (can be driven) }
   ===================================================================== */
import { shade } from "./gfx.js";

const TILE = 40, P2 = Math.PI * 2, SC = 2;
const hs = (a, b = 0, c = 0) => { const x = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return x - Math.floor(x); };

// length/width in px, z heights, cabin shape (fraction of length, offset), extras
export const MODELS = {
  sedan:  { L: 78, Wd: 36, body: 14, cab: 25, cabL: .5, cabOff: -.04, roofL: .36 },
  hatch:  { L: 66, Wd: 34, body: 14, cab: 25, cabL: .55, cabOff: -.1, roofL: .42 },
  suv:    { L: 82, Wd: 38, body: 17, cab: 30, cabL: .62, cabOff: -.08, roofL: .52 },
  pickup: { L: 86, Wd: 38, body: 16, cab: 28, cabL: .3, cabOff: .1, roofL: .22, bed: true },
  van:    { L: 88, Wd: 40, body: 18, cab: 38, cabL: .78, cabOff: -.08, roofL: .72 },
  police: { L: 80, Wd: 36, body: 14, cab: 25, cabL: .5, cabOff: -.04, roofL: .36, police: true },
  taxi:   { L: 78, Wd: 36, body: 14, cab: 25, cabL: .5, cabOff: -.04, roofL: .36, taxi: true },
  ambulance: { L: 96, Wd: 42, body: 18, cab: 40, cabL: .66, cabOff: -.14, roofL: .62, amb: true },
  bus:    { L: 196, Wd: 50, body: 22, cab: 50, cabL: .94, cabOff: 0, roofL: .92, bus: true },
  hover:  { L: 80, Wd: 36, body: 12, cab: 22, cabL: .5, cabOff: -.04, roofL: .34, hover: true },
};
const DEF_COL = { bus: "#e8b23a",  police: "#f4f4f4", taxi: "#f2c230", ambulance: "#f4f4f4", hover: "#c9d3ff" };

function rrect(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/** draws the car centered at (0,0) on the ground; caller has translated there */
function paintCar(g, o, t, st) {
  const M = MODELS[o.model] || MODELS.sedan, a = o.a || 0, L = M.L, Wd = M.Wd;
  const wreck = o.wreck || 0, burnt = !!o.burnt;
  let col = o.c || DEF_COL[o.model] || "#a33";
  if (burnt) col = "#3a3634"; else if (wreck) col = shade(col, .78);
  if (st.dark && !burnt) col = shade(col, .82);
  const lift = M.hover ? 10 + Math.sin(t * 3) * 2 : 0;
  // ground shadow
  g.save(); g.rotate(a); g.fillStyle = `rgba(0,0,0,${M.hover ? .2 : .32})`; rrect(g, -L / 2 - 3, -Wd / 2 - 2 + 4, L + 8, Wd + 6, 12); g.fill(); g.restore();
  const slice = (z, fn) => { g.save(); g.translate(0, -z - lift); g.rotate(a); fn(); g.restore(); };
  // wheels (or hover pads)
  for (let z = 0; z < 7; z++) slice(z, () => {
    g.fillStyle = M.hover ? (z > 4 ? "#4fe3ff" : "#2a2f45") : z === 6 ? "#3a3a3a" : "#151515";
    for (const [wx, wy] of [[-L * .3, -Wd / 2 - 1], [L * .3, -Wd / 2 - 1], [-L * .3, Wd / 2 + 1], [L * .3, Wd / 2 + 1]]) {
      if (wreck === 2 && wx > 0 && wy > 0 && !M.hover) continue; // a missing wheel
      rrect(g, wx - 8, wy - 4, 16, 8, 3); g.fill();
    }
  });
  // lower body
  for (let z = 3; z <= M.body; z++) slice(z, () => {
    const k = .7 + .3 * (z - 3) / (M.body - 3);
    g.fillStyle = shade(col, k); rrect(g, -L / 2, -Wd / 2, L, Wd, 10); g.fill();
    if (z >= M.body - 5 && z <= M.body - 3 && !burnt) { // lights band
      g.fillStyle = st.lights ? "#fffbe0" : "#e8e4d0"; g.fillRect(L / 2 - 3, -Wd / 2 + 3, 3, 7); g.fillRect(L / 2 - 3, Wd / 2 - 10, 3, 7);
      g.fillStyle = st.brake ? "#ff2a2a" : "#b01c1c"; g.fillRect(-L / 2, -Wd / 2 + 3, 3, 7); g.fillRect(-L / 2, Wd / 2 - 10, 3, 7);
    }
    if (z === 8) { g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(-L / 2 + 2, -Wd / 2, L - 4, 1.5); g.fillRect(-L / 2 + 2, Wd / 2 - 1.5, L - 4, 1.5); }
    if (M.police && z > 7) { g.fillStyle = "#1b1f2a"; g.fillRect(-L * .32, -Wd / 2, L * .5, Wd); }
    if (M.amb && z > 8 && z < 12) { g.fillStyle = "#d32f2f"; g.fillRect(-L / 2, -Wd / 2, L, Wd); }
    if (M.bus && z > 10 && z < 14) { g.fillStyle = "#1b1b1b"; g.fillRect(-L / 2, -Wd / 2, L, Wd); }
    if (M.taxi && z > 7 && z < 10) { g.fillStyle = "#1b1b1b"; for (let q = 0; q < 8; q++) g.fillRect(-L * .3 + q * 6, (q % 2 ? -1 : 1) * Wd / 2 - (q % 2 ? 0 : 2), 3, 2); }
  });
  // top of the hood / trunk
  slice(M.body, () => {
    g.fillStyle = shade(col, 1.12); rrect(g, -L / 2 + 1, -Wd / 2 + 1, L - 2, Wd - 2, 9); g.fill();
    g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(L * .18, -Wd / 2 + 6, L * .26, 2); g.fillRect(L * .18, Wd / 2 - 8, L * .26, 2);
    if (M.bed) { g.fillStyle = shade(col, .55); rrect(g, -L / 2 + 4, -Wd / 2 + 4, L * .44, Wd - 8, 4); g.fill(); g.fillStyle = "rgba(0,0,0,.2)"; for (let q = 0; q < 4; q++) g.fillRect(-L / 2 + 6, -Wd / 2 + 7 + q * 7, L * .4, 1.5); }
    if (wreck) { for (let q = 0; q < 5 + wreck * 3; q++) { g.fillStyle = q % 2 ? "rgba(120,60,20,.55)" : "rgba(80,40,15,.45)"; g.beginPath(); g.ellipse((hs(q, o.x) - .5) * L * .9, (hs(q, o.y) - .5) * Wd * .8, 3 + hs(q, 3) * 6, 2 + hs(q, 4) * 4, hs(q, 5) * 3, 0, P2); g.fill(); } }
    if (wreck === 2 && !burnt) { g.fillStyle = "#1a1a1a"; rrect(g, L * .14, -Wd / 2 + 5, L * .32, Wd - 10, 4); g.fill(); g.fillStyle = "#555"; g.fillRect(L * .2, -6, 10, 12); }
    if (burnt) { g.fillStyle = "rgba(0,0,0,.45)"; for (let q = 0; q < 6; q++) { g.beginPath(); g.arc((hs(q, o.x, 2) - .5) * L * .8, (hs(q, o.y, 3) - .5) * Wd * .7, 5 + hs(q, 6) * 6, 0, P2); g.fill(); } }
  });
  // cabin glass (slanted windshields)
  const glass = burnt ? "#141414" : st.dark ? "#1d2734" : "#2c3e55";
  for (let z = M.body + 1; z < M.cab; z++) slice(z, () => {
    const k = (z - M.body) / (M.cab - M.body), len = L * (M.cabL - (M.cabL - M.roofL) * k), cx = L * M.cabOff;
    const wdt = Wd - 6 - k * 4;
    g.fillStyle = z === M.body + 1 ? shade(col, .9) : glass; rrect(g, cx - len / 2, -wdt / 2, len, wdt, 6); g.fill();
    if (M.bus && z > M.body + 3) { g.fillStyle = shade(col, .9); for (let q = -L / 2 + 20; q < L / 2 - 10; q += 26) { g.fillRect(cx + q, -wdt / 2, 4, 2); g.fillRect(cx + q, wdt / 2 - 2, 4, 2); } }
    if (z > M.body + 2 && !burnt) { g.fillStyle = `rgba(160,210,255,${.12 + .1 * (1 - k)})`; g.fillRect(cx - len / 2 + 4, -wdt / 2, len * .3, 1.5); }
    if (wreck && z === M.body + 4) { g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1; g.beginPath(); for (let q = 0; q < 4; q++) { g.moveTo(cx + len * .3, 0); g.lineTo(cx + len * .3 + Math.cos(q * 1.6) * 10, Math.sin(q * 1.6) * 10); } g.stroke(); }
  });
  // roof
  slice(M.cab, () => {
    const len = L * M.roofL, cx = L * M.cabOff;
    g.fillStyle = shade(col, 1.06); rrect(g, cx - len / 2, -Wd / 2 + 5, len, Wd - 10, 6); g.fill();
    g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(cx - len / 2 + 4, -Wd / 2 + 7, len - 8, 2);
    if (M.amb) { g.fillStyle = "#d32f2f"; g.fillRect(cx - 4, -10, 8, 20); g.fillRect(cx - 10, -4, 20, 8); }
    if (wreck && !burnt) { g.fillStyle = "rgba(90,60,30,.4)"; g.beginPath(); g.arc(cx, 0, 6, 0, P2); g.fill(); }
  });
  // roof accessories
  if (M.taxi) for (let z = M.cab + 1; z < M.cab + 5; z++) slice(z, () => { g.fillStyle = z === M.cab + 4 ? "#fff6c8" : "#e8c547"; g.fillRect(L * M.cabOff - 4, -9, 8, 18); });
  if (M.police || (M.amb && !wreck)) for (let z = M.cab + 1; z < M.cab + 4; z++) slice(z, () => {
    const on = !wreck && Math.sin(t * 8) > 0;
    g.fillStyle = "#222"; g.fillRect(L * M.cabOff - 4, -12, 8, 24);
    g.fillStyle = on ? "#ff3030" : "#6a1010"; g.fillRect(L * M.cabOff - 3, -11, 6, 10);
    g.fillStyle = on ? "#1d3b8a" : "#3b7aff"; g.fillRect(L * M.cabOff - 3, 1, 6, 10);
  });
  if (M.hover) slice(-lift + 2, () => { g.fillStyle = `rgba(79,227,255,${.25 + .15 * Math.sin(t * 6)})`; g.beginPath(); g.ellipse(0, 0, L * .45, Wd * .5, 0, 0, P2); g.fill(); });
}

const cache = new WeakMap();
export function drawVehicle(ctx, o, t, m, live) {
  const X = o.x * TILE, Y = o.y * TILE;
  const night = !!(m.dark || (m.env && m.env.night > .45));
  const st = { dark: !!m.dark, lights: live && night && o.driving, brake: live && o.brake };
  const animated = live || o.model === "police" || o.model === "hover" || (o.model === "ambulance" && !o.wreck);
  if (animated) { ctx.save(); ctx.translate(X, Y); paintCar(ctx, o, t, st); ctx.restore(); }
  else {
    const key = [o.a, st.dark, m.snowy].join();
    let c = cache.get(o);
    if (!c || c.key !== key) {
      const cv = c?.cv || document.createElement("canvas"), S = Math.max(150, (MODELS[o.model] || MODELS.sedan).L + 90); cv.width = S * SC; cv.height = S * SC;
      const g = cv.getContext("2d"); g.setTransform(SC, 0, 0, SC, S / 2 * SC, S * .62 * SC);
      paintCar(g, o, 0, st);
      c = { cv, key, S }; cache.set(o, c);
    }
    ctx.drawImage(c.cv, X - c.S / 2, Y - c.S * .62, c.S, c.S);
  }
  // headlight beams at night while driving
  if (live && night && o.driving) {
    const a = o.a || 0, M = MODELS[o.model] || MODELS.sedan;
    ctx.save(); ctx.translate(X + Math.cos(a) * M.L / 2, Y - 10 + Math.sin(a) * M.L / 2); ctx.rotate(a);
    const gr = ctx.createLinearGradient(0, 0, 160, 0); gr.addColorStop(0, "rgba(255,245,200,.35)"); gr.addColorStop(1, "rgba(255,245,200,0)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(160, -50); ctx.lineTo(160, 50); ctx.lineTo(0, 12); ctx.fill(); ctx.restore();
  }
  // smoke from wrecks
  if (o.wreck === 2 || o.burnt) for (let k = 0; k < 5; k++) {
    const ph = (t * .35 + k / 5 + o.x) % 1, a = o.a || 0, M = MODELS[o.model] || MODELS.sedan;
    const sx = X + Math.cos(a) * M.L * .3, sy = Y - 20 + Math.sin(a) * M.L * .3;
    ctx.fillStyle = `rgba(${o.burnt ? "60,60,60" : "120,120,120"},${.35 * (1 - ph)})`; ctx.beginPath(); ctx.arc(sx + Math.sin(ph * 5 + k) * 6 + ph * 14, sy - ph * 70, 5 + ph * 14, 0, P2); ctx.fill();
  }
}

/** axis-aligned box (tiles) around a car on the ground */
export function carBox(o, pad = 0) {
  const M = MODELS[o.model] || MODELS.sedan, a = o.a || 0;
  const hx = (Math.abs(Math.cos(a)) * M.L / 2 + Math.abs(Math.sin(a)) * M.Wd / 2) / TILE + pad;
  const hy = (Math.abs(Math.sin(a)) * M.L / 2 + Math.abs(Math.cos(a)) * M.Wd / 2) / TILE + pad;
  return { x: o.x - hx, y: o.y - hy, w: hx * 2, h: hy * 2 };
}
/** the four ground corners of a car (tiles), for precise collision while driving */
export function carCorners(o, x = o.x, y = o.y, a = o.a || 0) {
  const M = MODELS[o.model] || MODELS.sedan, l = M.L / 2 / TILE * .92, w = M.Wd / 2 / TILE * .9, c = Math.cos(a), s = Math.sin(a);
  const pts = [];
  for (const [u, v] of [[l, w], [l, -w], [-l, w], [-l, -w], [l, 0], [-l, 0], [0, w], [0, -w]]) pts.push([x + u * c - v * s, y + u * s + v * c]);
  return pts;
}
