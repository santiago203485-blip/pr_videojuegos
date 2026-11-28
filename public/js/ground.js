/* =====================================================================
   GROUND: paints the static floor of an outdoor map once.
   Terrain is drawn in smooth layers (rounded, organic edges instead of
   square tiles), with textures, grass lips, curbs, shallow water, foam,
   road markings, crosswalks and seasonal details.
   ===================================================================== */
import { shade } from "./gfx.js";
import { GRASS } from "./env.js";

const TILE = 40, R = 10, PS = 160; // R: mask samples per tile · PS: texture tile size
const P2 = Math.PI * 2;
const hash = (i, j, k = 0) => { const x = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453; return x - Math.floor(x); };
function vnoise(x, y, s) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

/* ---------- seamless texture tiles ---------- */
function wrap(fn, x, y, r) { // draw near the edges again on the other side so the tile repeats seamlessly
  for (const dx of [0, -PS, PS]) for (const dy of [0, -PS, PS]) if (x + dx > -r && x + dx < PS + r && y + dy > -r && y + dy < PS + r) fn(x + dx, y + dy);
}
function blotches(g, n, rMin, rMax, light, dark, seed) {
  for (let k = 0; k < n; k++) {
    const x = hash(k, seed) * PS, y = hash(k, seed + 1) * PS, r = rMin + hash(k, seed + 2) * (rMax - rMin), lt = hash(k, seed + 3) < .5;
    wrap((X, Y) => { const gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, lt ? light : dark); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(X - r, Y - r, r * 2, r * 2); }, x, y, r);
  }
}
function specks(g, n, cols, size, seed) {
  for (let k = 0; k < n; k++) { g.fillStyle = cols[k % cols.length]; const s = size * (.6 + hash(k, seed + 9) * .8); g.fillRect(hash(k, seed) * PS, hash(k, seed + 1) * PS, s, s); }
}
const TEX = {
  grass(g, c, m) {
    g.fillStyle = c; g.fillRect(0, 0, PS, PS);
    blotches(g, 16, 18, 46, "rgba(255,255,200,.10)", "rgba(0,40,0,.10)", 3);
    const snow = m.snowy;
    for (let k = 0; k < (snow ? 160 : 1100); k++) {
      const x = hash(k, 7) * PS, y = hash(k, 8) * PS, l = 3 + hash(k, 9) * 5, a = (hash(k, 10) - .5) * .7, t = hash(k, 11);
      g.strokeStyle = snow ? `rgba(160,185,210,${.25 + t * .2})` : t < .5 ? shade(c, .72 + t * .3) : shade(c, 1.08 + (t - .5) * .4);
      g.lineWidth = 1.3; wrap((X, Y) => { g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.sin(a) * l, Y - Math.cos(a) * l); g.stroke(); }, x, y, 8);
    }
    if (!snow) for (let k = 0; k < 10; k++) { const x = hash(k, 30) * PS, y = hash(k, 31) * PS; g.fillStyle = shade(c, 1.18); wrap((X, Y) => { for (let q = 0; q < 3; q++) { g.beginPath(); g.arc(X + Math.cos(q * 2.1) * 2.2, Y + Math.sin(q * 2.1) * 2.2, 2, 0, P2); g.fill(); } }, x, y, 6); }
  },
  sand(g, c) {
    g.fillStyle = c; g.fillRect(0, 0, PS, PS);
    blotches(g, 14, 20, 50, "rgba(255,250,220,.16)", "rgba(150,100,40,.10)", 5);
    for (let k = 0; k < 26; k++) {
      const x = hash(k, 40) * PS, y = hash(k, 41) * PS, w = 10 + hash(k, 42) * 18;
      g.strokeStyle = hash(k, 43) < .5 ? "rgba(255,255,240,.28)" : "rgba(160,110,50,.18)"; g.lineWidth = 1.4;
      wrap((X, Y) => { g.beginPath(); g.moveTo(X - w / 2, Y); g.quadraticCurveTo(X, Y - 4, X + w / 2, Y); g.stroke(); }, x, y, w);
    }
    specks(g, 260, ["rgba(120,80,30,.25)", "rgba(255,255,255,.35)", "rgba(90,60,20,.2)"], 2, 50);
  },
  dirt(g, c) {
    g.fillStyle = c; g.fillRect(0, 0, PS, PS);
    blotches(g, 16, 14, 40, "rgba(255,230,180,.12)", "rgba(60,30,10,.14)", 7);
    specks(g, 200, ["rgba(70,40,15,.3)", "rgba(255,240,210,.25)"], 2, 60);
    for (let k = 0; k < 22; k++) {
      const x = hash(k, 70) * PS, y = hash(k, 71) * PS, r = 2 + hash(k, 72) * 3.5;
      wrap((X, Y) => { g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(X + 1, Y + 1.5, r, r * .7, 0, 0, P2); g.fill(); g.fillStyle = shade(c, .82 + hash(k, 73) * .35); g.beginPath(); g.ellipse(X, Y, r, r * .7, 0, 0, P2); g.fill(); g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.arc(X - r * .3, Y - r * .3, r * .35, 0, P2); g.fill(); }, x, y, 6);
    }
  },
  water(g, c, m) {
    g.fillStyle = c; g.fillRect(0, 0, PS, PS);
    blotches(g, 12, 30, 60, m.snowy ? "rgba(255,255,255,.25)" : "rgba(120,220,255,.12)", "rgba(0,20,60,.12)", 9);
    if (m.snowy) { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 1; for (let k = 0; k < 14; k++) { const x = hash(k, 80) * PS, y = hash(k, 81) * PS; wrap((X, Y) => { g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 12 + hash(k, 82) * 18, Y + 6 + hash(k, 83) * 10); g.lineTo(X + 20, Y + 22); g.stroke(); }, x, y, 30); } }
  },
  asphalt(g, c, m) {
    g.fillStyle = c; g.fillRect(0, 0, PS, PS);
    blotches(g, 10, 20, 46, "rgba(255,255,255,.04)", "rgba(0,0,0,.12)", 11);
    specks(g, 900, ["rgba(255,255,255,.10)", "rgba(0,0,0,.25)", "rgba(200,200,190,.12)"], 1.6, 90);
    if (m.dark) for (let k = 0; k < 2; k++) { const x = hash(k, 95) * PS, y = hash(k, 96) * PS; wrap((X, Y) => { g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.ellipse(X, Y, 9, 5, hash(k, 97) * 3, 0, P2); g.fill(); }, x, y, 12); }
  },
  slabs(g, c, m) { // sidewalk / plaza slabs
    const s = 40, city = m.climate === "city";
    for (let y = 0; y < PS; y += s) for (let x = 0; x < PS; x += s) {
      g.fillStyle = shade(c, .93 + hash(x, y, 3) * .12); g.fillRect(x, y, s, s);
      if (city) { g.fillStyle = "rgba(0,0,0,.05)"; g.fillRect(x + s / 2, y, 1, s); g.fillRect(x, y + s / 2, s, 1); }
      g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x + 1, y + 1, s - 2, 1.5); g.fillRect(x + 1, y + 1, 1.5, s - 2);
      g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(x, y + s - 1.5, s, 1.5); g.fillRect(x + s - 1.5, y, 1.5, s);
    }
    specks(g, 240, ["rgba(0,0,0,.12)", "rgba(255,255,255,.14)"], 1.6, 100);
  },
  cobble(g, c) {
    g.fillStyle = shade(c, .55); g.fillRect(0, 0, PS, PS);
    const rowH = 16;
    for (let r = 0; r < PS / rowH; r++) {
      let x = (r % 2) * 9;
      for (let k = 0; x < PS + 20; k++) {
        const w = 14 + hash(r, k, 5) * 10, y = r * rowH, col = shade(c, .85 + hash(r, k, 6) * .3);
        wrap((X, Y) => {
          g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(X + w / 2, Y + rowH / 2 + 1.5, w / 2 - 1, rowH / 2 - 1.5, 0, 0, P2); g.fill();
          g.fillStyle = col; g.beginPath(); g.ellipse(X + w / 2, Y + rowH / 2, w / 2 - 1.5, rowH / 2 - 2.2, 0, 0, P2); g.fill();
          g.fillStyle = "rgba(255,255,255,.2)"; g.beginPath(); g.ellipse(X + w / 2 - 2, Y + rowH / 2 - 2.5, w / 4, 2, 0, 0, P2); g.fill();
        }, x, y, 30);
        x += w;
      }
    }
  },
  metal(g, c) {
    for (let y = 0; y < PS; y += 40) for (let x = 0; x < PS; x += 40) {
      const gr = g.createLinearGradient(x, y, x + 40, y + 40); gr.addColorStop(0, shade(c, 1.12)); gr.addColorStop(1, shade(c, .9));
      g.fillStyle = gr; g.fillRect(x, y, 40, 40);
      g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 1.5; g.strokeRect(x + .75, y + .75, 38.5, 38.5);
      g.strokeStyle = "rgba(79,227,255,.10)"; g.lineWidth = 1; g.strokeRect(x + 3.5, y + 3.5, 33, 33);
      g.fillStyle = "rgba(255,255,255,.18)"; for (const [a, b] of [[5, 5], [33, 5], [5, 33], [33, 33]]) { g.beginPath(); g.arc(x + a + 1, y + b + 1, 1.4, 0, P2); g.fill(); }
      if (hash(x, y, 4) < .25) { g.strokeStyle = "rgba(0,0,0,.25)"; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + 10, y + 12 + k * 5); g.lineTo(x + 30, y + 12 + k * 5); g.stroke(); } }
    }
  },
  floor(g, c) {
    for (let y = 0; y < PS; y += 40) for (let x = 0; x < PS; x += 40) { g.fillStyle = shade(c, .96 + hash(x, y, 8) * .08); g.fillRect(x, y, 40, 40); g.strokeStyle = "rgba(0,0,0,.18)"; g.strokeRect(x + .5, y + .5, 39, 39); g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(x + 2, y + 2, 36, 2); }
  },
};
const KIND = { G: "grass", T: "grass", S: "sand", D: "dirt", W: "water", R: "asphalt", P: "slabs", C: "cobble", M: "metal", F: "floor", X: "slabs" };
const BASECOL = { G: "#7cc95a", T: "#4f9a45", D: "#c4a06a", S: "#ecd49a", W: "#2f8fd0", R: "#4a4d55", P: "#a7a7a1", C: "#a39b8f", F: "#5b6b80", M: "#3a3f5c", X: "#3b3b3b" };

function colorsFor(m) {
  const col = { ...BASECOL };
  const useGrass = GRASS[m.season] && m.climate !== "desert" && !(m.climate === "tropical" && m.season === "winter");
  if (useGrass) { col.G = GRASS[m.season].G[0]; col.T = GRASS[m.season].T[0]; }
  if (m.climate === "desert") { col.G = "#8fbf5a"; col.T = "#6fa548"; }
  if (m.climate === "city") { col.R = m.dark ? "#3f4249" : "#4a4d55"; col.P = m.dark ? "#9a9b96" : "#b0b0aa"; }
  if (m.water) col.W = m.water;
  if (m.snowy) { col.W = "#cfe6f2"; col.D = "#e6edf2"; col.S = "#eef3f7"; }
  if (m.id === "pirates") col.D = "#c99a62";
  return col;
}

/* ---------- smooth masks ----------
   A low-resolution field (R samples per tile) says how much each point
   belongs to a terrain. Edges, curbs, shadows and foam are just different
   thresholds of that field, so everything is computed at low resolution
   and only scaled up once. */
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
function boxOf(m, set, pad = 2) {
  let x0 = m.w, y0 = m.h, x1 = -1, y1 = -1;
  for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (set.has(m.tiles[j][i])) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  if (x1 < 0) return null;
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(m.w - 1, x1 + pad); y1 = Math.min(m.h - 1, y1 + pad);
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
function field(m, set, organic, seed, box, smooth = 0) {
  const W = box.w * R, H = box.h * R, v = new Float32Array(W * H);
  const at = (i, j) => set.has(m.tiles[Math.max(0, Math.min(m.h - 1, j))][Math.max(0, Math.min(m.w - 1, i))]) ? 1 : 0;
  const ind = new Float32Array((box.w + 2) * (box.h + 2));
  for (let j = -1; j <= box.h; j++) for (let i = -1; i <= box.w; i++) ind[(j + 1) * (box.w + 2) + i + 1] = at(box.x + i, box.y + j);
  if (smooth) { // round off blocky tile shapes (used for lakes and rivers)
    const bw = box.w + 2, bh = box.h + 2, t2 = new Float32Array(ind.length);
    for (let pass = 0; pass < smooth; pass++) {
      for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) t2[j * bw + i] = (ind[j * bw + Math.max(0, i - 1)] + 2 * ind[j * bw + i] + ind[j * bw + Math.min(bw - 1, i + 1)]) / 4;
      for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) ind[j * bw + i] = (t2[Math.max(0, j - 1) * bw + i] + 2 * t2[j * bw + i] + t2[Math.min(bh - 1, j + 1) * bw + i]) / 4;
    }
  }
  const I = (i, j) => ind[(Math.max(-1, Math.min(box.h, j)) + 1) * (box.w + 2) + Math.max(-1, Math.min(box.w, i)) + 1];
  for (let y = 0; y < H; y++) {
    const fy = (y + .5) / R - .5, j0 = Math.floor(fy), ty = fy - j0;
    for (let x = 0; x < W; x++) {
      const fx = (x + .5) / R - .5, i0 = Math.floor(fx), tx = fx - i0;
      const a = I(i0, j0), b = I(i0 + 1, j0), c = I(i0, j0 + 1), d = I(i0 + 1, j0 + 1);
      let val = (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
      if (organic && val > .05 && val < .95) { const gx = box.x + x / R, gy = box.y + y / R; val += ((vnoise(gx * .8, gy * .8, seed) - .5) * .55 + (vnoise(gx * 2.6, gy * 2.6, seed + 3) - .5) * .22) * organic; }
      v[y * W + x] = val;
    }
  }
  return { W, H, v, box };
}
/** a low-res canvas whose alpha is fn(value, x, y) and color is rgb */
function shape(F, rgb, fn) {
  const c = canvas(F.W, F.H), g = c.getContext("2d"), img = g.createImageData(F.W, F.H), d = img.data;
  for (let y = 0; y < F.H; y++) for (let x = 0; x < F.W; x++) {
    const k = (y * F.W + x) * 4, a = fn(F.v[y * F.W + x], x, y);
    d[k] = rgb[0]; d[k + 1] = rgb[1]; d[k + 2] = rgb[2]; d[k + 3] = a * 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}
const step = (v, thr, soft = 7) => clamp01((v - thr) * soft + .5);
const dil = px => .5 - px / TILE; // threshold that grows a shape by px pixels

/* ---------- main ---------- */
export function paintGround(m) {
  const W = m.w * TILE, H = m.h * TILE;
  const out = canvas(W, H), g = out.getContext("2d");
  const tmp = canvas(W, H), tg = tmp.getContext("2d");
  g.imageSmoothingEnabled = true; tg.imageSmoothingEnabled = true;
  const col = colorsFor(m), present = new Set(m.tiles.flat());
  const pats = {};
  const pat = t => {
    if (!pats[t]) { const c = canvas(PS, PS), cg = c.getContext("2d"); TEX[KIND[t]](cg, col[t], m); pats[t] = g.createPattern(c, "repeat"); }
    return pats[t];
  };
  const put = (c, F, dx = 0, dy = 0, alpha = 1) => { g.globalAlpha = alpha; g.drawImage(c, F.box.x * TILE + dx, F.box.y * TILE + dy, F.box.w * TILE, F.box.h * TILE); g.globalAlpha = 1; };
  const texturize = (mask, F, fill) => {
    const X = F.box.x * TILE, Y = F.box.y * TILE, BW = F.box.w * TILE, BH = F.box.h * TILE;
    tg.globalCompositeOperation = "copy"; tg.drawImage(mask, X, Y, BW, BH);
    tg.globalCompositeOperation = "source-in"; tg.fillStyle = fill; tg.fillRect(X, Y, BW, BH);
    tg.globalCompositeOperation = "source-over";
    g.drawImage(tmp, X, Y, BW, BH, X, Y, BW, BH);
  };
  // 1. base terrain everywhere
  const base = m.base || "G";
  g.fillStyle = pat(base); g.fillRect(0, 0, W, H);
  // 2. water with shallows, bank shadow and foam
  if (present.has("W")) {
    const set = new Set(["W"]), box = base === "W" ? { x: 0, y: 0, w: m.w, h: m.h } : boxOf(m, set, 2);
    const F = field(m, set, m.climate === "city" ? .1 : .4, 21, box, base === "W" ? 0 : 1);
    if (base !== "W") texturize(shape(F, [255, 255, 255], v => step(v, .5)), F, pat("W"));
    put(shape(F, m.snowy ? [255, 255, 255] : [130, 235, 220], v => step(v, .5) * clamp01(1 - (v - .5) * 2.2) * .6), F);
    const sh = R * .6 | 0; put(shape(F, [0, 30, 50], (v, x, y) => step(v, .5) * (1 - step(F.v[Math.max(0, y - sh) * F.W + x], .5)) * .35), F);
    if (!m.snowy) put(shape(F, [255, 255, 255], v => step(v, .5) * clamp01(1 - (v - .5) * 9) * .75), F);
  }
  // 3. land layers from low to high
  const city = m.climate === "city", neon = !!m.neon;
  const CFG = {
    S: { organic: 1 },
    D: { organic: .7, lip: .12 },
    G: city ? { rim: [169, 165, 151], rimW: 4, lip: .22 } : { organic: 1, lip: .2 },
    T: city ? { rim: [169, 165, 151], rimW: 4, lip: .22 } : { organic: 1, lip: .08 },
    C: { rim: [111, 103, 92], rimW: 3, lip: .15, organic: .15 },
    P: {},
    R: city ? { curb: [207, 205, 196], rimW: 5 } : neon ? { glow: [79, 227, 255] } : {},
    M: {}, F: {},
  };
  for (const t of ["S", "D", "G", "T", "C", "P", "R", "M", "F"]) {
    if (!present.has(t) || t === base) continue;
    // sand runs under every other land layer and grass under dark grass, so organic edges never leave gaps
    const set = t === "S" ? new Set(["S", "D", "G", "T", "C", "P", "R", "M", "F"].filter(k => k !== base)) : t === "G" ? new Set(["G", "T"]) : new Set([t]);
    const cfg = CFG[t], box = boxOf(m, set, 2); if (!box) continue;
    const F = field(m, set, cfg.organic || 0, 30 + t.charCodeAt(0), box);
    if (cfg.lip) put(shape(F, [0, 0, 0], v => step(v, .5, 3.5) * cfg.lip), F, 0, 4);
    if (cfg.rim) { put(shape(F, [0, 0, 0], v => step(v, dil(cfg.rimW + 1.5)) * .3), F, 0, 2); put(shape(F, cfg.rim, v => step(v, dil(cfg.rimW))), F); }
    if (cfg.curb) { put(shape(F, [0, 0, 0], v => step(v, dil(cfg.rimW + 2)) * .35), F); put(shape(F, cfg.curb, v => step(v, dil(cfg.rimW))), F); put(shape(F, [255, 255, 255], v => step(v, dil(cfg.rimW)) * .25), F, 0, -1.5); }
    if (cfg.glow) put(shape(F, cfg.glow, v => step(v, dil(3), 2.5) * .7), F);
    texturize(shape(F, [255, 255, 255], v => step(v, .5)), F, pat(t));
  }
  // 4. tile-bound details
  for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) {
    const t = m.tiles[j][i], x = i * TILE, y = j * TILE;
    if (t === "D" && m.id === "pirates" && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => m.tiles[j + b]?.[i + a] === "W")) {
      g.fillStyle = "#8a5a33"; g.fillRect(x, y, TILE, TILE);
      for (let k = 0; k < 4; k++) { g.fillStyle = shade("#8a5a33", .85 + hash(i, j, k) * .3); g.fillRect(x, y + k * 10, TILE, 9); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x, y + k * 10 + 9, TILE, 1.2); g.fillStyle = "#4a2c16"; g.fillRect(x + 4, y + k * 10 + 4, 2, 2); g.fillRect(x + 34, y + k * 10 + 4, 2, 2); }
    }
    if (t === "X") wallTile(g, m, i, j);
  }
  // 5. roads: markings, crosswalks, manholes
  if (m.roads) roadMarks(g, m);
  for (const d of m.decals || []) decal(g, m, d);
  // 6. large soft light/dark variation so big areas do not look flat
  const nv = canvas(m.w, m.h), ng = nv.getContext("2d");
  for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const v = vnoise(i * .35, j * .35, 77); ng.fillStyle = v < .5 ? `rgba(0,0,0,${(.5 - v) * .16})` : `rgba(255,255,230,${(v - .5) * .12})`; ng.fillRect(i, j, 1, 1); }
  g.imageSmoothingEnabled = true; g.drawImage(nv, 0, 0, W, H);
  // 7. seasons and decay
  seasonal(g, m);
  if (m.dark) decay(g, m);
  return out;
}

function wallTile(g, m, i, j) {
  const x = i * TILE, y = j * TILE, below = m.tiles[j + 1]?.[i] !== "X" && j < m.h - 1;
  if (m.id === "zombie") {
    g.fillStyle = "#7d7a72"; g.fillRect(x, y, TILE, TILE);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { g.fillStyle = shade("#8f5a45", .8 + hash(i * 3 + k, j * 4 + r) * .35); g.fillRect(x + k * 14 - (r % 2) * 7 + 1, y + r * 10 + 1, 12, 8); }
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x, y + TILE - 4, TILE, 4);
    g.fillStyle = "#a9a59a"; g.fillRect(x, y, TILE, 5);
    if (below) { g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(x, y + TILE, TILE, 6); }
  } else if (m.id === "lab") {
    g.fillStyle = m.wallColor || "#22324a"; g.fillRect(x, y, TILE, TILE); g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(x + 3, y + 3, TILE - 6, TILE - 6);
  } else if (m.id === "future") {
    g.fillStyle = "#1a1640"; g.fillRect(x, y, TILE, TILE); g.fillStyle = "#4fe3ff"; g.shadowColor = "#4fe3ff"; g.shadowBlur = 8; g.fillRect(x, y + TILE - 5, TILE, 2); g.shadowBlur = 0;
    g.fillStyle = "rgba(79,227,255,.12)"; g.fillRect(x + 6, y + 6, TILE - 12, TILE - 18);
  } else if (m.id === "egypt") {
    g.fillStyle = "#c99a55"; g.fillRect(x, y, TILE, TILE);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) { g.fillStyle = shade("#d4a862", .88 + hash(i * 2 + k, j * 3 + r) * .2); g.fillRect(x + k * 20 - (r % 2) * 10 + 1, y + r * 13 + 1, 18, 11); }
    if (below) { g.fillStyle = "rgba(80,50,10,.3)"; g.fillRect(x, y + TILE, TILE, 6); }
  } else {
    g.fillStyle = "#264d22"; g.fillRect(x, y, TILE, TILE);
    for (let k = 0; k < 5; k++) { const cx = x + hash(i, j, k) * TILE, cy = y + hash(i, j, k + 5) * TILE, r = 10 + hash(i, j, k + 9) * 8; g.fillStyle = k % 2 ? "#2f6a2a" : "#3d7f36"; g.beginPath(); g.arc(cx, cy, r, 0, P2); g.fill(); g.fillStyle = "rgba(255,255,255,.1)"; g.beginPath(); g.arc(cx - r * .3, cy - r * .3, r * .4, 0, P2); g.fill(); }
    if (m.snowy) { g.fillStyle = "rgba(255,255,255,.75)"; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + hash(i, j, k + 20) * TILE, y + hash(i, j, k + 21) * TILE, 9, 5, 0, 0, P2); g.fill(); } }
  }
}

function roadMarks(g, m) {
  const roads = m.roads, city = m.climate === "city", dash = city ? (m.dark ? "rgba(232,197,71,.6)" : "#e8c547") : "rgba(79,227,255,.75)";
  const inter = (a, b) => !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
  for (const r of roads) {
    const horiz = r.w >= r.h, len = horiz ? r.w : r.h, cross = roads.filter(o => o !== r && inter(o, r) && (o.w >= o.h) !== horiz);
    const skip = cross.map(o => horiz ? [o.x, o.x + o.w] : [o.y, o.y + o.h]);
    const free = p => skip.every(([a, b]) => p < a - .9 || p > b + .9);
    const start = horiz ? r.x : r.y;
    // center dashes
    g.fillStyle = dash;
    if (neonGlow(g, m)) { g.shadowColor = "#4fe3ff"; g.shadowBlur = 6; }
    for (let k = 0; k < len; k += 1) {
      const p = start + k + .2; if (!free(p) || !free(p + .5)) continue;
      if (horiz) g.fillRect(p * TILE, (r.y + r.h / 2) * TILE - 2, TILE * .5, 4); else g.fillRect((r.x + r.w / 2) * TILE - 2, p * TILE, 4, TILE * .5);
    }
    g.shadowBlur = 0;
    // crosswalks + stop lines next to each crossing
    for (const [a, b] of skip) for (const side of [a - .85, b + .1]) {
      if (side < start || side + .75 > start + len) continue;
      g.fillStyle = city ? (m.dark ? "rgba(235,235,225,.55)" : "rgba(245,245,238,.9)") : "rgba(79,227,255,.35)";
      const across = horiz ? r.h : r.w;
      for (let s = .12; s < across - .1; s += .36) {
        if (horiz) g.fillRect(side * TILE, (r.y + s) * TILE, TILE * .75, TILE * .2); else g.fillRect((r.x + s) * TILE, side * TILE, TILE * .2, TILE * .75);
      }
    }
    // manholes
    if (city) for (let k = 3; k < len - 2; k += 7) {
      const p = start + k; if (!free(p)) continue;
      const X = horiz ? p * TILE : (r.x + r.w * .3) * TILE, Y = horiz ? (r.y + r.h * .3) * TILE : p * TILE;
      g.fillStyle = "#2c2e33"; g.beginPath(); g.arc(X, Y, 9, 0, P2); g.fill(); g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 1; for (let q = -6; q <= 6; q += 4) { g.beginPath(); g.moveTo(X - 7, Y + q); g.lineTo(X + 7, Y + q); g.stroke(); }
    }
  }
}
const neonGlow = (g, m) => !!m.neon;

function decal(g, m, d) {
  if (d.type === "parking") {
    const x = d.x * TILE, y = d.y * TILE, w = d.w * TILE, h = d.h * TILE, n = d.n || 4, sw = w / n;
    g.strokeStyle = m.dark ? "rgba(235,235,225,.5)" : "rgba(250,250,245,.85)"; g.lineWidth = 3;
    for (let k = 0; k <= n; k++) { g.beginPath(); g.moveTo(x + k * sw, y); g.lineTo(x + k * sw, y + h * .42); g.moveTo(x + k * sw, y + h * .58); g.lineTo(x + k * sw, y + h); g.stroke(); }
    g.beginPath(); g.moveTo(x, y + h / 2); g.lineTo(x + w, y + h / 2); g.stroke();
    g.fillStyle = "rgba(240,240,230,.25)"; g.font = "900 22px system-ui"; g.textAlign = "center"; g.fillText("P", x + sw / 2, y + h * .3);
  }
}
function seasonal(g, m) {
  const W = m.w, H = m.h, onLand = (x, y) => { const t = m.tiles[Math.floor(y)]?.[Math.floor(x)]; return t && t !== "W" && t !== "X"; };
  if (m.snowy) {
    for (let k = 0; k < W * H * 1.6; k++) { const x = hash(k, 1, 5) * W, y = hash(k, 2, 5) * H; if (!onLand(x, y)) continue; const t = m.tiles[Math.floor(y)][Math.floor(x)]; g.fillStyle = `rgba(255,255,255,${t === "R" ? .35 : .6})`; g.beginPath(); g.ellipse(x * TILE, y * TILE, 6 + hash(k, 3, 5) * 12, 3 + hash(k, 4, 5) * 5, 0, 0, P2); g.fill(); }
  } else if (m.season === "autumn" && m.climate !== "desert" && m.climate !== "tropical") {
    const cols = ["#d9702a", "#c9472a", "#e8b23a", "#a8501f"];
    for (let k = 0; k < W * H * 1.2; k++) { const x = hash(k, 1, 6) * W, y = hash(k, 2, 6) * H; if (!onLand(x, y)) continue; g.fillStyle = cols[k % 4]; g.beginPath(); g.ellipse(x * TILE, y * TILE, 3.5, 2, hash(k, 3, 6) * 3, 0, P2); g.fill(); }
  } else if (m.season === "spring") {
    const cols = ["#ff9ac0", "#fff", "#ffe066", "#c9a0ff"];
    for (let k = 0; k < W * H * .9; k++) { const x = hash(k, 1, 7) * W, y = hash(k, 2, 7) * H, t = m.tiles[Math.floor(y)]?.[Math.floor(x)]; if (t !== "G" && t !== "T") continue; g.fillStyle = cols[k % 4]; for (let q = 0; q < 4; q++) { g.beginPath(); g.arc(x * TILE + Math.cos(q * 1.57) * 2.2, y * TILE + Math.sin(q * 1.57) * 2.2, 1.8, 0, P2); g.fill(); } g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(x * TILE, y * TILE, 1.3, 0, P2); g.fill(); }
  }
}
function decay(g, m) {
  for (let k = 0; k < 220; k++) {
    const x = hash(k, 1) * m.w * TILE, y = hash(k, 2) * m.h * TILE, t = m.tiles[Math.floor(y / TILE)]?.[Math.floor(x / TILE)];
    if (t === "W" || t === "X") continue;
    g.strokeStyle = "rgba(0,0,0,.3)"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y);
    let px = x, py = y; for (let s = 0; s < 5; s++) { px += (hash(k, s + 3) - .5) * 26; py += (hash(k, s + 7) - .5) * 26; g.lineTo(px, py); }
    g.stroke();
    if (k % 5 === 0 && t === "R") { g.fillStyle = "rgba(20,20,22,.55)"; g.beginPath(); g.ellipse(x, y, 10 + hash(k, 9) * 8, 6 + hash(k, 10) * 4, 0, 0, P2); g.fill(); g.strokeStyle = "rgba(255,255,255,.08)"; g.stroke(); }
    if (k % 4 === 1 && (t === "P" || t === "R")) { g.fillStyle = "rgba(70,110,50,.35)"; for (let q = 0; q < 6; q++) { g.beginPath(); g.moveTo(x + q * 3 - 8, y); g.lineTo(x + q * 3 - 7, y - 6 - hash(k, q) * 6); g.lineTo(x + q * 3 - 6, y); g.fill(); } }
  }
}
