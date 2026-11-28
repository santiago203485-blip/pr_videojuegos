/* =====================================================================
   WORLD ENGINE: top-down 2D map with the player's avatar, NPCs that give
   missions, enemies that challenge you, gates that open by chapter, a
   quest arrow, day/night lighting and touch controls.
   ===================================================================== */
import { TILE, getMap, NPC_ALIAS } from "./maps.js";
import { drawChar, drawAvatar, CHARS, rr, shade, star } from "./gfx.js";
import { sfx, engine } from "./audio.js";
import { envState, tickClock, Sky, GRASS, FOLIAGE } from "./env.js";
import { getSettings } from "./audio.js";
import { drawProp, drawCritter, drawWeapon } from "./props.js";
import { WEAPONS } from "./data/items.js";
import { paintGround } from "./ground.js";
import { drawBuilding, drawHouseStyled, drawMonument } from "./buildings.js";
import { drawVehicle, carBox, carCorners, MODELS } from "./vehicles.js";
import { drawCityProp } from "./cityprops.js";
import { footprint, sortY } from "./footprint.js";

const PAL = {
  G: ["#7cc95a", "#6cb94c"], T: ["#4f9a45", "#448a3c"], D: ["#c9a46b", "#b8925a"], S: ["#efd79a", "#e5c985"],
  W: ["#2f8fd0", "#2a82bf"], R: ["#4a4d55", "#43464e"], P: ["#9a9a96", "#8f8f8b"], C: ["#a39b8f", "#958d81"],
  F: ["#5b6b80", "#53637a"], M: ["#3a3f5c", "#33384f"], X: ["#3b3b3b", "#333"],
};
const ENEMY_LOOK = {
  zombie: () => ({ look: { ...CHARS.zombie.look, shirt: ["#7a6f8f", "#8f5a5a", "#5a7a8f", "#8f8a5a", "#6f8f6a"][Math.floor(Math.random() * 5)], hs: Math.random() < .5 ? "messy" : "long" } }),
  pirate: () => ({ look: { skin: "#d8a47e", hair: "#222", hs: "short", shirt: "#e9e2cf", pants: "#5a3d2b", hat: "bandana", hatColor: ["#c0392b", "#2c3e50", "#8e44ad"][Math.floor(Math.random() * 3)], eyes: "#222", patch: Math.random() < .5 } }),
  mummy: () => ({ look: { ...CHARS.mummy.look, big: 1 } }),
  bandit: () => ({ look: { skin: "#e0b48f", hair: "#3a2a1a", hs: "short", shirt: "#4a5a3a", pants: "#3a2a1a", hat: "cap", hatColor: "#2f3a26", coat: "#5a4a2a" } }),
  robot: () => ({ special: "drone" }),
};
const QUALITY_AUTO = { level: 0 };
const GROUND_CACHE = { key: null, cv: null };
// enemies: they notice you only up close, take a moment to react, give up after a short chase and then rest
const SPEED = 4.6, ENEMY_SPEED = 1.9, CHASE_R = 3.4, CHASE_MAX = 3.5, NOTICE_T = .7, REST_T = [7, 11];
const FLYERS = new Set(["bird", "gull", "crow", "flycar"]);
const SHY = new Set(["chicken", "cat", "rat", "crab"]);
/* look of the floor and walls inside buildings */
const ISTYLE = {
  shelter: { floor: "concrete", f: "#8a8f86", wall: "#6b7a6b", trim: "#4a554a" },
  school: { floor: "tiles", f: "#e8e2d0", f2: "#d6cfb8", wall: "#9fc6a8", trim: "#6b8f72" },
  gym: { floor: "wood", f: "#d9a868", wall: "#c9ced6", trim: "#7a8a96" },
  library: { floor: "wood", f: "#7a4a2a", wall: "#7a2f3a", trim: "#4a1a22", paper: true },
  hospital: { floor: "tiles", f: "#eef4f6", f2: "#dfe9ed", wall: "#bfe0e6", trim: "#7fb0ba" },
  shop: { floor: "tiles", f: "#f0f0f0", f2: "#d8dde2", wall: "#e8d8a8", trim: "#a89060" },
  studio: { floor: "carpet", f: "#4a3a6a", wall: "#2b2b3d", trim: "#ff4fa3" },
  home: { floor: "wood", f: "#b07a45", wall: "#e8d8b0", trim: "#8a6a4a", paper: true },
  home2: { floor: "wood", f: "#9a6a3a", wall: "#b8cce0", trim: "#5a6a8a", paper: true },
  police: { floor: "tiles", f: "#9aa3ad", f2: "#8a939d", wall: "#3a4a6a", trim: "#22304a" },
  tavern: { floor: "wood", f: "#8a5a33", wall: "#8a8078", trim: "#5a3a1f", stone: true },
  hut: { floor: "wood", f: "#b8864a", wall: "#b07a45", trim: "#7a4a22", planks: true },
  stone: { floor: "stone", f: "#9a9a96", wall: "#c9c2b5", trim: "#7a756a", stone: true },
  cabin: { floor: "wood", f: "#6b4423", wall: "#8a5a33", trim: "#4a2c16", planks: true },
  mud: { floor: "sand", f: "#d9b27a", wall: "#c99a55", trim: "#a8783f" },
  temple: { floor: "stone", f: "#e3c58a", wall: "#d9b26b", trim: "#2b6cb0", stone: true },
  tomb: { floor: "stone", f: "#8a7450", wall: "#6b5a3a", trim: "#d4af37", stone: true },
  timber: { floor: "wood", f: "#9a6a3a", wall: "#efe2c4", trim: "#5a3a1f", beams: true },
  smithy: { floor: "dirt", f: "#6a5a4a", wall: "#7a756a", trim: "#3a3a3a", stone: true },
  castle: { floor: "stone", f: "#8a8f96", wall: "#9da3ab", trim: "#6b1020", stone: true },
  tower: { floor: "stone", f: "#5a4a7a", wall: "#4a3a6a", trim: "#ffd23f", stone: true },
  neon: { floor: "metal", f: "#2a3048", wall: "#1a1640", trim: "#4fe3ff" },
  neon2: { floor: "metal", f: "#3a3058", wall: "#e4dcff", trim: "#ff4fa3" },
  vault: { floor: "metal", f: "#30323d", wall: "#4a4f5e", trim: "#ffd23f" },
};

export class World {
  constructor(canvas, opts) {
    this.c = canvas; this.ctx = canvas.getContext("2d");
    this.o = opts; // { mapId, avatar, hooks: { questNpc(), npcVisible(id), gateOpen(chapter), enemyChapter(), onTalk(id), onInteract(id), onEnemy(enemy), hud() } }
    this.map = getMap(opts.mapId);
    this.env = envState(this.map.climate || "temperate"); this.map.env = this.env; this.applySeason();
    this.sky = new Sky(); this.sky.onThunder = () => sfx.boom();
    this.projectiles = []; this.atkCd = 0; this.swing = 0; this.envT = 0; this.clockT = 0;
    this.clouds = Array.from({ length: 8 }, (_, k) => ({ x: Math.random() * this.map.w, y: Math.random() * this.map.h, r: 3 + Math.random() * 4, k }));
    this.t = 0; this.keys = {}; this.paused = false; this.joy = null;
    const sp = opts.spawn || this.map.spawn;
    this.p = { x: sp[0], y: sp[1], dir: "down", walk: false, inv: 0 };
    this.cam = { x: this.p.x, y: this.p.y };
    this.enemies = []; this.particles = []; this.floaters = [];
    this.buildGround();
    this.buildSolids();
    this.bind();
    this.fog = Array.from({ length: 40 }, () => ({ x: Math.random() * this.map.w, y: Math.random() * this.map.h, r: 2 + Math.random() * 4, s: .2 + Math.random() * .3 }));
    this.spawnEnemies();
    this.critters = []; this.spawnCritters();
    this.last = performance.now();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); this.unbind(); if (this.drive) { this.drive.driving = false; engine(null); } }

  /* ---------- seasons ---------- */
  applySeason() {
    const m = this.map, e = this.env;
    m.season = m.indoor ? "summer" : e.seasonId;
    m.snowy = !m.indoor && e.seasonId === "winter" && (m.climate === "temperate" || m.climate === "city");
    this.groundKey = m.season + m.snowy;
  }
  buff(k) { const B = this.o.buffs; return !!(B && B[k] > performance.now() / 1000); }

  /* ---------- static layers ---------- */
  buildGround() {
    // painting a whole city takes a moment: keep it, so leaving a house is instant
    // (only the last outdoor map is kept, to save memory)
    const m = this.map, key = m.id + "|" + this.groundKey;
    if (GROUND_CACHE.key === key) { this.ground = GROUND_CACHE.cv; return; }
    this.paintGroundNow();
    if (!m.interior) { GROUND_CACHE.key = key; GROUND_CACHE.cv = this.ground; }
  }
  paintGroundNow() {
    const m = this.map, cv = document.createElement("canvas");
    if (m.interior) { this.ground = this.buildInterior(); return; }
    if (!m.indoor) { this.ground = paintGround(m); return; }
    const pal = { ...PAL, ...(GRASS[m.season] && m.climate !== "desert" && !(m.climate === "tropical" && m.season === "winter") ? GRASS[m.season] : {}) };
    if (m.snowy) pal.W = ["#cfe6f2", "#c4ddea"];
    cv.width = m.w * TILE; cv.height = m.h * TILE;
    const g = cv.getContext("2d");
    const hash = (i, j, k = 0) => { const x = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453; return x - Math.floor(x); };
    for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) {
      const t = m.tiles[j][i], p = pal[t] || pal.G;
      g.fillStyle = p[0]; g.fillRect(i * TILE, j * TILE, TILE, TILE);
      g.fillStyle = `rgba(${hash(i, j) < .5 ? "255,255,255" : "0,0,0"},${(hash(i, j, 40) * .035).toFixed(3)})`; g.fillRect(i * TILE, j * TILE, TILE, TILE);
      // texture
      for (let k = 0; k < 6; k++) {
        const a = hash(i, j, k + 1);
        g.fillStyle = m.snowy && (t === "G" || t === "T") ? `rgba(150,175,200,${.12 + a * .1})` : m.season === "autumn" && (t === "G" || t === "T") ? `rgba(${a < .5 ? "200,90,30" : "90,70,20"},${.16 + a * .12})` : t === "G" || t === "T" ? `rgba(30,90,20,${.12 + a * .12})` : t === "S" ? `rgba(160,120,60,${.1 + a * .1})` : t === "R" ? `rgba(255,255,255,${a * .05})` : `rgba(0,0,0,${a * .08})`;
        if (t === "G" || t === "T") g.fillRect(i * TILE + hash(i, j, k + 9) * TILE, j * TILE + hash(i, j, k + 19) * TILE, 2, 5);
        else g.fillRect(i * TILE + hash(i, j, k + 9) * TILE, j * TILE + hash(i, j, k + 19) * TILE, 3, 3);
      }
      if (t === "P" || t === "C" || t === "F" || t === "M") { g.strokeStyle = t === "M" ? "rgba(79,227,255,.12)" : "rgba(0,0,0,.12)"; g.lineWidth = 1; g.strokeRect(i * TILE + .5, j * TILE + .5, TILE - 1, TILE - 1); }
      if (t === "C") { g.fillStyle = "rgba(0,0,0,.1)"; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(i * TILE + (k % 2) * 20 + 10, j * TILE + Math.floor(k / 2) * 20 + 10, 8, 7, 0, 0, Math.PI * 2); g.stroke(); } }
      if (t === "D" && m.id === "pirates" && (m.tiles[j + 1]?.[i] === "W" || m.tiles[j - 1]?.[i] === "W" || m.tiles[j][i + 1] === "W" || m.tiles[j][i - 1] === "W")) {
        g.fillStyle = "#8a5a33"; g.fillRect(i * TILE, j * TILE, TILE, TILE); g.fillStyle = "#6e4526"; for (let k = 0; k < 4; k++) g.fillRect(i * TILE, j * TILE + k * 10, TILE, 2);
      }
      if (t === "X") this.drawWallTile(g, i, j);
      if (t === "R" && m.id === "zombie") {
        const horiz = m.tiles[j][i - 1] === "R" && m.tiles[j][i + 1] === "R" && m.tiles[j - 1]?.[i] === "R" && m.tiles[j + 1]?.[i] === "R";
        if (!horiz && (i + j) % 3 === 0) { g.fillStyle = "rgba(255,230,120,.35)"; if (m.tiles[j - 1]?.[i] === "R" && m.tiles[j + 1]?.[i] === "R" && m.tiles[j][i - 1] !== "R") {} }
      }
      if (t === "W") { if (m.snowy) { g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1; g.beginPath(); g.moveTo(i * TILE + hash(i, j, 3) * 30, j * TILE + 5); g.lineTo(i * TILE + 10 + hash(i, j, 4) * 25, j * TILE + 30); g.stroke(); } continue; }
      if (m.snowy && t !== "X") { g.fillStyle = "rgba(255,255,255,.55)"; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(i * TILE + hash(i, j, k + 30) * TILE, j * TILE + hash(i, j, k + 33) * TILE, 6 + hash(i, j, k + 36) * 10, 3 + hash(i, j, k + 39) * 4, 0, 0, Math.PI * 2); g.fill(); } }
      if (m.season === "spring" && (t === "G") && hash(i, j, 50) < .12) { g.fillStyle = ["#ff9ac0", "#fff", "#ffe066"][Math.floor(hash(i, j, 51) * 3)]; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(i * TILE + hash(i, j, k + 52) * TILE, j * TILE + hash(i, j, k + 56) * TILE, 2, 0, Math.PI * 2); g.fill(); } }
      if (m.season === "autumn" && (t === "G" || t === "T" || t === "P" || t === "C") && hash(i, j, 60) < .3) { for (let k = 0; k < 3; k++) { g.fillStyle = ["#d9702a", "#c9472a", "#e8b23a"][Math.floor(hash(i, j, k + 61) * 3)]; g.beginPath(); g.ellipse(i * TILE + hash(i, j, k + 64) * TILE, j * TILE + hash(i, j, k + 67) * TILE, 3.5, 2, hash(i, j, k) * 3, 0, Math.PI * 2); g.fill(); } }
      // shoreline foam
      if (m.tiles[j + 1]?.[i] === "W") { g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(i * TILE, (j + 1) * TILE - 4, TILE, 4); }
    }
    // cracks and stains in Ciudad Z
    if (m.dark) for (let k = 0; k < 160; k++) {
      const x = hash(k, 1) * m.w * TILE, y = hash(k, 2) * m.h * TILE;
      g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 4; s++) g.lineTo(x + (hash(k, s + 3) - .5) * 40, y + (hash(k, s + 7) - .5) * 40);
      g.stroke();
      if (k % 4 === 0) { g.fillStyle = "rgba(90,140,60,.18)"; g.beginPath(); g.ellipse(x, y, 14, 8, 0, 0, Math.PI * 2); g.fill(); }
    }
    this.ground = cv;
  }
  buildInterior() {
    const m = this.map, S = ISTYLE[m.style] || ISTYLE.home, cv = document.createElement("canvas");
    cv.width = m.w * TILE; cv.height = m.h * TILE;
    const g = cv.getContext("2d");
    const hash = (i, j, k = 0) => { const x = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453; return x - Math.floor(x); };
    g.fillStyle = "#14100c"; g.fillRect(0, 0, cv.width, cv.height);
    // floor
    for (let j = 2; j < m.h - 1; j++) for (let i = 1; i < m.w - 1; i++) {
      const x = i * TILE, y = j * TILE;
      if (S.floor === "wood") { g.fillStyle = shade(S.f, .92 + hash(i, j) * .16); g.fillRect(x, y, TILE, TILE); g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x, y + TILE / 2, TILE, 1.5); g.fillRect(x, y + TILE - 1.5, TILE, 1.5); g.fillRect(x + (hash(i, j, 2) * TILE | 0), y, 1.5, TILE / 2); g.fillRect(x + (hash(i, j, 3) * TILE | 0), y + TILE / 2, 1.5, TILE / 2); }
      else if (S.floor === "tiles") { g.fillStyle = (i + j) % 2 ? S.f : S.f2; g.fillRect(x, y, TILE, TILE); g.strokeStyle = "rgba(0,0,0,.08)"; g.strokeRect(x + .5, y + .5, TILE - 1, TILE - 1); }
      else if (S.floor === "stone") { g.fillStyle = shade(S.f, .9 + hash(i, j) * .2); g.fillRect(x, y, TILE, TILE); g.strokeStyle = "rgba(0,0,0,.2)"; g.lineWidth = 1.5; g.strokeRect(x + 1 + (j % 2) * 10, y + 1, TILE - 2, TILE - 2); }
      else if (S.floor === "metal") { g.fillStyle = shade(S.f, .95 + hash(i, j) * .1); g.fillRect(x, y, TILE, TILE); g.strokeStyle = "rgba(79,227,255,.14)"; g.strokeRect(x + .5, y + .5, TILE - 1, TILE - 1); g.fillStyle = "rgba(255,255,255,.12)"; for (const [a, b2] of [[4, 4], [TILE - 6, 4], [4, TILE - 6], [TILE - 6, TILE - 6]]) g.fillRect(x + a, y + b2, 2, 2); }
      else if (S.floor === "carpet") { g.fillStyle = S.f; g.fillRect(x, y, TILE, TILE); g.fillStyle = "rgba(255,255,255,.04)"; g.fillRect(x + hash(i, j) * 30, y + hash(i, j, 1) * 30, 6, 6); }
      else { g.fillStyle = shade(S.f, .9 + hash(i, j) * .2); g.fillRect(x, y, TILE, TILE); g.fillStyle = "rgba(0,0,0,.1)"; for (let k = 0; k < 5; k++) g.fillRect(x + hash(i, j, k + 4) * TILE, y + hash(i, j, k + 9) * TILE, 3, 3); }
    }
    // soft shadow under the back wall
    const sg = g.createLinearGradient(0, 2 * TILE, 0, 2 * TILE + 26); sg.addColorStop(0, "rgba(0,0,0,.35)"); sg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = sg; g.fillRect(TILE, 2 * TILE, (m.w - 2) * TILE, 26);
    // back wall
    const wg = g.createLinearGradient(0, 0, 0, 2 * TILE); wg.addColorStop(0, shade(S.wall, .8)); wg.addColorStop(1, S.wall);
    g.fillStyle = wg; g.fillRect(TILE, 0, (m.w - 2) * TILE, 2 * TILE);
    if (S.paper) { g.fillStyle = "rgba(255,255,255,.12)"; for (let i = 1; i < m.w - 1; i++) for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(i * TILE + 10 + (k % 2) * 20, 12 + Math.floor(k / 2) * 30, 3, 0, Math.PI * 2); g.fill(); } }
    if (S.stone) { g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 1.5; for (let r = 0; r < 4; r++) for (let i = 1; i < m.w * 2; i++) g.strokeRect(i * 20 + (r % 2) * 10, r * 20, 20, 20); }
    if (S.planks) { g.fillStyle = "rgba(0,0,0,.18)"; for (let i = 1; i < m.w * 3; i++) g.fillRect(i * 14, 0, 2, 2 * TILE); }
    if (S.beams) { g.fillStyle = S.trim; for (let i = 1; i < m.w - 1; i += 3) g.fillRect(i * TILE, 0, 8, 2 * TILE); g.fillRect(TILE, 6, (m.w - 2) * TILE, 8); }
    g.fillStyle = S.trim; g.fillRect(TILE, 2 * TILE - 8, (m.w - 2) * TILE, 8);
    if (m.style === "neon" || m.style === "neon2") { g.fillStyle = S.trim; g.shadowColor = S.trim; g.shadowBlur = 10; g.fillRect(TILE, 2 * TILE - 10, (m.w - 2) * TILE, 3); g.shadowBlur = 0; }
    // side and front walls
    g.fillStyle = shade(S.wall, .55); g.fillRect(0, 0, TILE, cv.height); g.fillRect(cv.width - TILE, 0, TILE, cv.height); g.fillRect(0, cv.height - TILE, cv.width, TILE);
    g.fillStyle = shade(S.trim, .9); g.fillRect(TILE - 6, 2 * TILE, 6, cv.height - 3 * TILE); g.fillRect(cv.width - TILE, 2 * TILE, 6, cv.height - 3 * TILE); g.fillRect(TILE, cv.height - TILE, cv.width - 2 * TILE, 6);
    // door mat + opening
    const dx = m.w / 2 * TILE;
    g.fillStyle = "#3a2516"; g.fillRect(dx - 30, cv.height - TILE, 60, TILE);
    g.fillStyle = "rgba(255,240,200,.25)"; g.fillRect(dx - 26, cv.height - TILE + 4, 52, TILE - 4);
    g.fillStyle = "#8a3a2a"; rr(g, dx - 34, cv.height - TILE - 26, 68, 22, 6); g.fill(); g.fillStyle = "rgba(255,255,255,.15)"; g.fillRect(dx - 28, cv.height - TILE - 20, 56, 2);
    return cv;
  }
  spawnCritters() {
    const m = this.map;
    for (const [type, x, y, w, h, n] of m.critters || []) for (let k = 0; k < n; k++) {
      for (let tries = 0; tries < 30; tries++) {
        const cx = x + Math.random() * w, cy = y + Math.random() * h, tl = m.tiles[Math.floor(cy)]?.[Math.floor(cx)];
        if (type === "fish" ? tl !== "W" : type === "crab" ? tl !== "S" && tl !== "D" : !FLYERS.has(type) && type !== "butterfly" && this.blocked(cx, cy)) continue;
        const a = Math.random() * Math.PI * 2;
        this.critters.push({ type, x: cx, y: cy, zone: [x, y, w, h], tx: cx, ty: cy, wait: Math.random() * 3, ph: Math.random() * 10, face: 1,
          vx: FLYERS.has(type) ? Math.cos(a) * (type === "flycar" ? 4 : 2.2) : 0, vy: FLYERS.has(type) ? Math.sin(a) * (type === "flycar" ? 0 : 1) : 0,
          alt: type === "butterfly" ? .8 : FLYERS.has(type) ? 2.5 + Math.random() * 1.5 : 0, col: (type === "cat" ? ["#e08a3a", "#8a8a8a", "#3a3a3a", "#f4f4f4"] : type === "flycar" ? ["#ff4fa3", "#4fe3ff", "#ffd23f", "#7dff6a"] : ["#ff9ac0", "#ffd23f", "#8ad0ff", "#fff"])[k % 4] });
        break;
      }
    }
  }
  updateCritters(dt) {
    const m = this.map, e = this.env;
    for (const c of this.critters) {
      c.moving = false;
      if (FLYERS.has(c.type)) {
        c.x += c.vx * dt; c.y += c.vy * dt; c.face = c.vx < 0 ? -1 : 1;
        if (c.x < -3) c.x = m.w + 3; if (c.x > m.w + 3) c.x = -3; if (c.y < -3) c.y = m.h + 3; if (c.y > m.h + 3) c.y = -3;
        if (c.type !== "flycar" && Math.random() < dt * .2) { const a = Math.atan2(c.vy, c.vx) + (Math.random() - .5); c.vx = Math.cos(a) * 2.2; c.vy = Math.sin(a) * 1.2; }
        continue;
      }
      if (c.type === "fish") continue;
      const dp = Math.hypot(this.p.x - c.x, this.p.y - c.y);
      let sp = c.type === "camel" || c.type === "sheep" ? .7 : c.type === "butterfly" ? 1.2 : c.type === "rat" ? 2.6 : 1.4;
      if (SHY.has(c.type) && dp < 2.5) { c.tx = c.x + (c.x - this.p.x) * 2; c.ty = c.y + (c.y - this.p.y) * 2; sp *= 2.4; c.wait = 0; }
      c.wait -= dt;
      if (c.wait <= 0) { const z = c.zone; c.tx = z[0] + Math.random() * z[2]; c.ty = z[1] + Math.random() * z[3]; c.wait = 2 + Math.random() * 5; }
      const gx = c.tx - c.x, gy = c.ty - c.y, gl = Math.hypot(gx, gy);
      if (gl > .15) {
        const nx = c.x + gx / gl * sp * dt, ny = c.y + gy / gl * sp * dt;
        if (c.type === "butterfly" || (!this.blocked(nx, ny) && (c.type !== "crab" || ["S", "D"].includes(m.tiles[Math.floor(ny)]?.[Math.floor(nx)])))) { c.x = nx; c.y = ny; c.moving = true; c.face = gx < 0 ? -1 : 1; }
        else c.wait = 0;
      }
      c.peck = c.type === "chicken" && !c.moving && Math.sin(this.t * 6 + c.ph) > .6;
    }
  }
  /** butterflies only by day in spring/summer, birds hide in the rain */
  critterVisible(c) {
    const e = this.env;
    if (c.type === "butterfly") return e.night < .4 && (e.seasonId === "spring" || e.seasonId === "summer") && !["rain", "storm", "snow"].includes(e.weather);
    if (c.type === "bird" || c.type === "gull") return e.night < .7 && e.weather !== "storm";
    if (c.type === "fish") return !this.map.snowy;
    return true;
  }

  /* ---------- combat ---------- */
  weapon() { const id = (this.o.weapon && this.o.weapon()) || "punos"; return { id, ...(WEAPONS[id] || WEAPONS.punos) }; }
  attack() {
    if (this.paused || this.atkCd > 0) return;
    const W = this.weapon(), strong = this.buff("strength");
    const range = W.range * (strong ? 1.4 : 1), stun = W.stun * (strong ? 2 : 1);
    this.atkCd = W.cd; this.swing = .28;
    const dv = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[this.p.dir];
    // aim at the closest enemy in reach
    let target = null, bd = W.ranged ? range : range + 1.2;
    for (const e of this.enemies) { if (e.cured) continue; const d = Math.hypot(e.x - this.p.x, e.y - this.p.y); if (d < bd) { bd = d; target = e; } }
    let ax = dv[0], ay = dv[1];
    if (target) { const d = Math.hypot(target.x - this.p.x, target.y - this.p.y) || 1; ax = (target.x - this.p.x) / d; ay = (target.y - this.p.y) / d; this.p.dir = Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? "right" : "left") : (ay > 0 ? "down" : "up"); }
    this.aim = [ax, ay];
    if (W.ranged) {
      const sp = W.id === "laser" ? 16 : 11;
      this.projectiles.push({ x: this.p.x, y: this.p.y - .5, vx: ax * sp, vy: ay * sp, life: range / sp, kind: W.id, stun });
      sfx.zap(); return;
    }
    sfx.hit && sfx.hit();
    let hits = 0;
    for (const e of this.enemies) {
      if (e.cured) continue;
      const dx = e.x - this.p.x, dy = e.y - this.p.y, d = Math.hypot(dx, dy);
      if (d > range) continue;
      const dot = d < .5 ? 1 : (dx * ax + dy * ay) / d;
      if (dot < (W.cone ? .45 : -.1)) continue;
      this.stunEnemy(e, stun, ax, ay); hits++;
    }
    if (W.cone) this.flashCone = .25;
  }
  stunEnemy(e, sec, ax = 0, ay = 0) {
    const first = !(e.stun > 0);
    e.stun = Math.max(e.stun || 0, sec); e.hitT = .35; e.chase = false;
    this.tryMoveEnemy(e, ax * .6, ay * .6);
    this.burst(e.x, e.y - 1.2, "#ffe14a", 10);
    if (first) this.float(e.x, e.y - 2, "💫 ¡Aturdido!", "#ffe14a");
    this.o.hooks.onStun && this.o.hooks.onStun(e);
  }
  /** hot pepper: fire ring that stuns everyone around */
  blast() {
    for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; this.particles.push({ x: this.p.x, y: this.p.y - .5, vx: Math.cos(a) * 7, vy: Math.sin(a) * 7, g: 0, life: .6, color: ["#ff5a1f", "#ff9a1f", "#ffe066"][k % 3], r: 5 }); }
    sfx.boom();
    for (const e of this.enemies) if (!e.cured && Math.hypot(e.x - this.p.x, e.y - this.p.y) < 4.5) this.stunEnemy(e, 7);
  }

  drawWallTile(g, i, j) {
    const m = this.map, x = i * TILE, y = j * TILE;
    if (m.id === "zombie") {
      g.fillStyle = "#5d5f63"; g.fillRect(x, y, TILE, TILE); g.fillStyle = "#4b4d51"; g.fillRect(x, y + TILE * .55, TILE, TILE * .45);
      g.strokeStyle = "#2b2b2b"; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k < 4; k++) { g.moveTo(x + k * 10, y + 2); g.lineTo(x + k * 10 + 6, y + 8); g.moveTo(x + k * 10 + 6, y + 2); g.lineTo(x + k * 10, y + 8); } g.stroke();
    } else if (m.id === "lab") {
      g.fillStyle = m.wallColor || "#22324a"; g.fillRect(x, y, TILE, TILE); g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(x + 3, y + 3, TILE - 6, TILE - 6);
    } else if (m.id === "future") {
      g.fillStyle = "#1a1640"; g.fillRect(x, y, TILE, TILE); g.fillStyle = "#4fe3ff"; g.fillRect(x, y + TILE - 4, TILE, 2);
    } else if (m.id === "egypt") {
      g.fillStyle = "#c99a55"; g.fillRect(x, y, TILE, TILE); g.fillStyle = "#b5874a"; g.fillRect(x, y + 20, TILE, 2); g.fillRect(x + 20, y, 2, 20);
    } else {
      g.fillStyle = "#2f5e2a"; g.fillRect(x, y, TILE, TILE); g.fillStyle = "#3d7a35"; g.beginPath(); g.arc(x + 12, y + 14, 14, 0, Math.PI * 2); g.arc(x + 28, y + 24, 14, 0, Math.PI * 2); g.fill();
    }
  }
  buildSolids() {
    this.solids = [];
    for (const o of this.map.objs) { if (o.drive) continue; const f = footprint(o); if (Array.isArray(f)) this.solids.push(...f); else if (f) this.solids.push(f); }
    this.cars = this.map.objs.filter(o => o.drive);
  }

  /* ---------- enemies ---------- */
  spawnEnemies() {
    const m = this.map;
    if (!m.enemy || this.o.noEnemies) return;
    const maxCh = this.o.hooks.enemyChapter ? this.o.hooks.enemyChapter() : 99;
    m.enemyZones.forEach((z, zi) => {
      if (z[4] > maxCh) return;
      const n = m.dark ? 4 : 3;
      for (let k = 0; k < n; k++) this.addEnemy(z, zi);
    });
  }
  addEnemy(z, zi) {
    for (let tries = 0; tries < 20; tries++) {
      const x = z[0] + Math.random() * z[2], y = z[1] + Math.random() * z[3];
      if (this.blocked(x, y)) continue;
      if (Math.hypot(x - this.p.x, y - this.p.y) < 6) continue;
      const kind = this.map.enemy;
      this.enemies.push({ x, y, zone: zi, kind, def: ENEMY_LOOK[kind](), tx: x, ty: y, wait: Math.random() * 2, face: 1, cured: 0, cool: 0 });
      return;
    }
  }
  resolveEnemy(e, good) {
    if (good) {
      e.cured = 0.01; sfx.cure(); this.p.safe = 2.5;
      this.burst(e.x, e.y - .6, this.map.dark ? "#c7ff6b" : "#ffe066", 26);
      this.float(e.x, e.y - 1.6, this.map.dark ? "¡Curado! +XP" : "+XP", "#c7ff6b");
      setTimeout(() => { const z = this.map.enemyZones[e.zone]; if (z && !this.dead) this.addEnemy(z, e.zone); }, 25000);
    } else {
      e.cool = 9; e.chaseT = 0; e.notice = 0; this.p.inv = 2.5;
      const a = Math.atan2(this.p.y - e.y, this.p.x - e.x);
      this.tryMove(this.p, Math.cos(a) * 1.4, Math.sin(a) * 1.4);
    }
  }

  /* ---------- input ---------- */
  bind() {
    this._kd = e => {
      if (this.paused || typeof e.key !== "string") return;
      // a menu, dialogue or story is open over the map: its keys are not for the player
      if (document.querySelector(".modal-bg,.dlg-bg,.cut") || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target && e.target.tagName)) { this.keys = {}; return; }
      const k = e.key.toLowerCase();
      if ((k === " " || k === "enter") && e.target && e.target.tagName === "BUTTON") return;
      this.keys[k] = true;
      if (k === "e" || k === " " || k === "enter") { this.action(); e.preventDefault(); }
      if (k === "f") { this.attack(); e.preventDefault(); }
      if (k.startsWith("arrow")) e.preventDefault();
    };
    this._ku = e => { if (typeof e.key === "string") this.keys[e.key.toLowerCase()] = false; };
    this._blur = () => { this.keys = {}; this.joy = null; };
    this._ts = e => {
      if (this.paused) return;
      for (const t of e.changedTouches) {
        const r = this.c.getBoundingClientRect();
        if (!this.joy && t.clientX - r.left < r.width * 0.6) this.joy = { id: t.identifier, x0: t.clientX, y0: t.clientY, dx: 0, dy: 0 };
        else this.tapAt(t.clientX - r.left, t.clientY - r.top);
      }
    };
    this._tm = e => { for (const t of e.changedTouches) if (this.joy && t.identifier === this.joy.id) { this.joy.dx = t.clientX - this.joy.x0; this.joy.dy = t.clientY - this.joy.y0; } e.preventDefault(); };
    this._te = e => { for (const t of e.changedTouches) if (this.joy && t.identifier === this.joy.id) this.joy = null; };
    this._click = e => { const r = this.c.getBoundingClientRect(); this.tapAt(e.clientX - r.left, e.clientY - r.top); };
    window.addEventListener("keydown", this._kd); window.addEventListener("keyup", this._ku); window.addEventListener("blur", this._blur);
    document.addEventListener("visibilitychange", this._blur);
    this.c.addEventListener("touchstart", this._ts, { passive: true }); this.c.addEventListener("touchmove", this._tm, { passive: false }); this.c.addEventListener("touchend", this._te); this.c.addEventListener("touchcancel", this._te);
    this.c.addEventListener("click", this._click);
  }
  unbind() {
    window.removeEventListener("keydown", this._kd); window.removeEventListener("keyup", this._ku); window.removeEventListener("blur", this._blur);
    document.removeEventListener("visibilitychange", this._blur);
    this.c.removeEventListener("touchstart", this._ts); this.c.removeEventListener("touchmove", this._tm); this.c.removeEventListener("touchend", this._te); this.c.removeEventListener("touchcancel", this._te);
    this.c.removeEventListener("click", this._click);
  }
  tapAt(sx, sy) {
    if (this.paused) return;
    const w = this.screenToWorld(sx, sy);
    for (const n of this.visibleNpcs()) if (Math.hypot(n.x - w.x, n.y - 0.7 - w.y) < 1.1) {
      if (Math.hypot(n.x - this.p.x, n.y - this.p.y) < 3) return this.o.hooks.onTalk(n.id);
      this.goal = { x: n.x, y: n.y + .6 }; return;
    }
    for (const it of this.map.interact) if (Math.hypot(it.x - w.x, it.y - w.y) < it.r) {
      if (Math.hypot(it.x - this.p.x, it.y - this.p.y) < it.r + 1) return this.o.hooks.onInteract(it.id);
      this.goal = { x: it.x, y: it.y + 1 }; return;
    }
    if (!("ontouchstart" in window)) this.goal = { x: w.x, y: w.y };
  }
  action() {
    if (this.drive) return this.exitCar();
    const car = this.nearCar();
    if (car) {
      const n0 = this.nearNpc(), i0 = this.nearInteract(), dc = Math.hypot(car.x - this.p.x, car.y - this.p.y) - .6;
      if ((!n0 || Math.hypot(n0.x - this.p.x, n0.y - this.p.y) > dc) && (!i0 || Math.hypot(i0.x - this.p.x, i0.y - this.p.y) > dc)) return this.enterCar(car);
    }
    const se = this.enemies.find(e => !e.cured && e.stun > 0 && Math.hypot(e.x - this.p.x, e.y - this.p.y) < 1.7);
    if (se) return this.o.hooks.onEnemy(se, true);
    const n = this.nearNpc(), it = this.nearInteract();
    const dn = n ? Math.hypot(n.x - this.p.x, n.y - this.p.y) : 99, di = it ? Math.hypot(it.x - this.p.x, it.y - this.p.y) - .3 : 99;
    if (n && dn <= di) return this.o.hooks.onTalk(n.id);
    if (it) return this.o.hooks.onInteract(it.id);
  }
  /* ---------- cars you can drive ---------- */
  nearCar() { let best = null, bd = 1.8; for (const c of this.cars || []) { const d = Math.hypot(c.x - this.p.x, c.y - this.p.y); if (d < bd) { bd = d; best = c; } } return best; }
  enterCar(c) {
    this.drive = c; c.driving = true; c.v = 0; c.a = c.a || 0; this.goal = null; sfx.door();
    this.float(c.x, c.y - 1.4, "¡A conducir! E para bajar", "#ffd23f");
    this.o.hooks.onDrive && this.o.hooks.onDrive(true);
  }
  exitCar() {
    const c = this.drive, s = Math.sin(c.a), co = Math.cos(c.a);
    for (const [u, v] of [[0, 1.1], [0, -1.1], [-1.6, 0], [1.6, 0], [0, 1.6], [0, -1.6]]) {
      const x = c.x + u * co - v * s, y = c.y + u * s + v * co;
      this.drive = null; const bad = this.blocked(x, y); this.drive = c;
      if (!bad) { this.drive = null; c.driving = false; c.v = 0; c.brake = false; this.p.x = x; this.p.y = y; engine(null); sfx.door(); this.o.hooks.onDrive && this.o.hooks.onDrive(false); return; }
    }
    this.float(c.x, c.y - 1.4, "No hay espacio para bajar", "#ff9a6b");
  }
  carBlocked(c, x, y, a) {
    const m = this.map;
    for (const [px, py] of carCorners(c, x, y, a)) {
      const i = Math.floor(px), j = Math.floor(py);
      if (i < 0 || j < 0 || i >= m.w || j >= m.h || m.solid[j][i]) return true;
      for (const s of this.solids) if (px > s.x && px < s.x + s.w && py > s.y && py < s.y + s.h) return true;
      for (const o of this.cars) if (o !== c) { const b = carBox(o, -.08); if (px > b.x && px < b.x + b.w && py > b.y && py < b.y + b.h) return true; }
      for (const n of this.visibleNpcs()) if (Math.hypot(n.x - px, n.y - py) < .45) return true;
    }
    return false;
  }
  updateCar(dt, mx, my) {
    const c = this.drive, L = Math.hypot(mx, my), MAXF = 8.5 * (this.buff("speed") ? 1.25 : 1), MAXR = 3.2;
    const ang = d => Math.atan2(Math.sin(d), Math.cos(d));
    let thr = 0;
    if (L > .1) {
      const ta = Math.atan2(my, mx); let d = ang(ta - c.a);
      if (Math.abs(d) > 2.4 && c.v < 1.5) { thr = -1; d = ang(ta + Math.PI - c.a); } else thr = Math.abs(d) < 1.9 ? 1 : 0;
      if (thr === 0 && c.v > .5) thr = -1;
      const rate = 2.9 * Math.min(1, Math.abs(c.v) / 2.2 + .3) * dt, turn = Math.max(-rate, Math.min(rate, d));
      if (!this.carBlocked(c, c.x, c.y, c.a + turn)) c.a += turn;
    }
    if (thr > 0) c.v += (c.v < 0 ? 12 : 6.5) * dt;
    else if (thr < 0) c.v -= (c.v > 0 ? 12 : 5) * dt;
    else c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), 3 * dt);
    c.v = Math.max(-MAXR, Math.min(MAXF, c.v));
    c.brake = (thr < 0 && c.v > .2) || (thr === 0 && Math.abs(c.v) > .4);
    const nx = c.x + Math.cos(c.a) * c.v * dt, ny = c.y + Math.sin(c.a) * c.v * dt;
    if (!this.carBlocked(c, nx, ny, c.a)) { c.x = nx; c.y = ny; }
    else if (!this.carBlocked(c, nx, c.y, c.a)) { c.x = nx; c.v *= .92; }
    else if (!this.carBlocked(c, c.x, ny, c.a)) { c.y = ny; c.v *= .92; }
    else { if (Math.abs(c.v) > 3) { sfx.crash(); this.shake = .25; this.burst(c.x + Math.cos(c.a) * 1, c.y + Math.sin(c.a) * 1 - .3, "#c9ced6", 10); } c.v *= -.25; }
    // knock out zombies or pirates you drive into
    for (const e of this.enemies) if (!e.cured && Math.hypot(e.x - c.x, e.y - c.y) < 1 && Math.abs(c.v) > 1.6 && !(e.stun > 0)) {
      this.stunEnemy(e, 5, Math.cos(c.a) * 1.2, Math.sin(c.a) * 1.2); c.v *= .7; sfx.crash(); this.float(e.x, e.y - 1.8, "¡Bam!", "#ffd23f");
    }
    if (c.v > 1 && thr > 0 && Math.random() < dt * 14) this.particles.push({ x: c.x - Math.cos(c.a) * 1.05, y: c.y - Math.sin(c.a) * 1.05 - .15, vx: -Math.cos(c.a) * .6, vy: -.6, g: -.3, life: .7, color: "rgba(200,200,200,.45)", r: 4 });
    this.p.x = c.x; this.p.y = c.y; this.p.walk = false;
    engine(Math.min(1, Math.abs(c.v) / MAXF));
  }
  setPaused(v) { this.paused = v; this.keys = {}; this.joy = null; this.goal = null; this.last = performance.now(); }

  /* ---------- queries ---------- */
  visibleNpcs() {
    if (this._npcCache && this._npcFrame === this.frame) return this._npcCache;
    const out = [];
    for (const [id, pos] of Object.entries(this.map.npcs)) {
      const real = NPC_ALIAS[id] || id;
      if (!this.o.hooks.npcVisible(id, real)) continue;
      out.push({ id: real, key: id, x: pos[0], y: pos[1] });
    }
    this._npcCache = out; this._npcFrame = this.frame;
    return out;
  }
  nearNpc() { let best = null, bd = 1.9; for (const n of this.visibleNpcs()) { const d = Math.hypot(n.x - this.p.x, n.y - this.p.y); if (d < bd) { bd = d; best = n; } } return best; }
  nearInteract() { return this.map.interact.find(it => Math.hypot(it.x - this.p.x, it.y - this.p.y) < it.r + .4); }
  blocked(x, y) {
    const m = this.map, r = 0.28;
    for (const [dx, dy] of [[-r, -r * .5], [r, -r * .5], [-r, r * .3], [r, r * .3]]) {
      const i = Math.floor(x + dx), j = Math.floor(y + dy);
      if (i < 0 || j < 0 || i >= m.w || j >= m.h || m.solid[j][i]) return true;
    }
    for (const s of this.solids) if (x > s.x - r && x < s.x + s.w + r && y > s.y - r * .3 && y < s.y + s.h + r * .3) return true;
    for (const g of m.gates) if (!this.o.hooks.gateOpen(g.chapter) && x > g.x - r && x < g.x + g.w + r && y > g.y - r && y < g.y + g.h + r) return true;
    for (const n of this.visibleNpcs()) if (Math.hypot(n.x - x, (n.y - y) * 1.6) < .45) return true;
    return false;
  }
  tryMove(e, dx, dy) {
    if (!this.blocked(e.x + dx, e.y)) e.x += dx;
    if (!this.blocked(e.x, e.y + dy)) e.y += dy;
  }

  /* ---------- update ---------- */
  loop(now) {
    if (this.dead) return;
    this.raf = requestAnimationFrame(this.loop);
    this.frame = (this.frame || 0) + 1;
    let dt = (now - this.last) / 1000; this.last = now; dt = Number.isFinite(dt) ? Math.max(0, Math.min(0.05, dt)) : 0;
    this.lastDt = dt;
    if (!Number.isFinite(this.t)) this.t = 0;
    try {
      if (!this.paused) this.update(dt);
      this.t += dt;
      // while a mission/menu covers the map, redraw only a few times per second
      if (this.paused && document.querySelector(".modal-bg,.cut") && (this.frame % 6)) return;
      const a = performance.now();
      this.draw();
      this.tuneQuality(performance.now() - a, dt);
    } catch (err) { reportDrawError(err); }
  }
  update(dt) {
    const k = this.keys;
    tickClock(dt);
    this.envT -= dt;
    if (this.envT <= 0) {
      this.envT = .5;
      this.env = envState(this.map.climate || "temperate"); this.map.env = this.env;
      const key0 = this.groundKey; this.applySeason();
      if (key0 !== this.groundKey) this.buildGround();
      this.clockT -= .5; if (this.clockT <= 0) { this.clockT = 2; this.o.hooks.clock && this.o.hooks.clock(this.env); }
    }
    if (this.atkCd > 0) this.atkCd -= dt;
    if (this.swing > 0) this.swing -= dt;
    if (this.flashCone > 0) this.flashCone -= dt;
    let mx = (k["arrowright"] || k["d"] ? 1 : 0) - (k["arrowleft"] || k["a"] ? 1 : 0);
    let my = (k["arrowdown"] || k["s"] ? 1 : 0) - (k["arrowup"] || k["w"] ? 1 : 0);
    if (this.joy) { const L = Math.hypot(this.joy.dx, this.joy.dy); if (L > 12) { mx = this.joy.dx / Math.max(L, 50); my = this.joy.dy / Math.max(L, 50); } }
    if (mx || my) this.goal = null;
    if (this.goal) { const gx = this.goal.x - this.p.x, gy = this.goal.y - this.p.y, L = Math.hypot(gx, gy); if (L < .15) this.goal = null; else { mx = gx / L; my = gy / L; } }
    const L = Math.hypot(mx, my);
    if (this.drive) { this.goal = null; this.updateCar(dt, mx, my); }
    this.p.walk = !this.drive && L > 0.05;
    if (this.p.walk) {
      if (L > 1) { mx /= L; my /= L; }
      const bx = this.p.x, by = this.p.y;
      const sp = SPEED * (this.buff("speed") ? 1.6 : 1);
      this.tryMove(this.p, mx * sp * dt, my * sp * dt);
      if (this.buff("speed") && Math.random() < dt * 20) this.particles.push({ x: this.p.x, y: this.p.y - .1, vx: -mx, vy: -my * .5, g: 0, life: .4, color: "rgba(255,255,255,.7)", r: 3 });
      if (this.goal && Math.hypot(this.p.x - bx, this.p.y - by) < 0.001) this.goal = null;
      this.p.dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? "right" : "left") : (my > 0 ? "down" : "up");
      this.stepT = (this.stepT || 0) + dt; if (this.stepT > .32) { this.stepT = 0; sfx.step(); }
    }
    if (this.p.inv > 0) this.p.inv -= dt;
    if (this.p.safe > 0) this.p.safe -= dt;
    // enemies
    const stealth = this.buff("stealth"), calm = this.buff("calm") ? .45 : 1;
    for (const e of this.enemies) {
      if (e.cured) { e.cured += dt; e.y += dt * .4; continue; }
      if (e.hitT > 0) e.hitT -= dt;
      if (e.stun > 0) { e.stun -= dt; e.moving = false; e.chase = false; continue; }
      if (e.cool > 0) e.cool -= dt;
      const d = Math.hypot(this.p.x - e.x, this.p.y - e.y);
      let vx = 0, vy = 0;
      const canSee = d < (e.chase ? CHASE_R + 1.5 : CHASE_R) && !stealth && !this.drive && e.cool <= 0 && this.p.inv <= 0 && !(this.p.safe > 0);
      if (canSee && !e.chase) { e.notice = (e.notice || 0) + dt; if (e.notice >= NOTICE_T) { e.chase = true; e.chaseT = 0; } }
      else if (!canSee) e.notice = 0;
      if (e.chase && canSee) {
        e.chaseT += dt;
        // tired: give up and rest for a while
        if (e.chaseT > CHASE_MAX) { e.chase = false; e.notice = 0; e.cool = REST_T[0] + Math.random() * (REST_T[1] - REST_T[0]); e.tx = e.x - (this.p.x - e.x); e.ty = e.y - (this.p.y - e.y); e.wait = 3; }
        else { vx = (this.p.x - e.x) / d; vy = (this.p.y - e.y) / d; }
      }
      else {
        e.chase = false; e.wait -= dt;
        if (e.wait <= 0) { const z = this.map.enemyZones[e.zone]; e.tx = z[0] + Math.random() * z[2]; e.ty = z[1] + Math.random() * z[3]; e.wait = 3 + Math.random() * 4; }
        const gx = e.tx - e.x, gy = e.ty - e.y, gl = Math.hypot(gx, gy);
        if (gl > .2) { vx = gx / gl * .45; vy = gy / gl * .45; }
      }
      if (vx || vy) { this.tryMoveEnemy(e, vx * ENEMY_SPEED * calm * dt, vy * ENEMY_SPEED * calm * dt); e.face = vx < 0 ? -1 : 1; e.moving = true; } else e.moving = false;
      if (e.chase && Math.random() < dt * .3 && this.map.dark) sfx.groan();
      if (d < .75 && !stealth && !this.drive && e.cool <= 0 && this.p.inv <= 0 && !(this.p.safe > 0)) {
        if (this.buff("shield")) { this.o.buffs.shield = 0; this.stunEnemy(e, 4, (e.x - this.p.x) / (d || 1), (e.y - this.p.y) / (d || 1)); this.float(this.p.x, this.p.y - 2, "🛡️ ¡Escudo!", "#8ad0ff"); this.p.inv = 1; sfx.zap(); continue; }
        this.o.hooks.onEnemy(e); break;
      }
    }
    this.enemies = this.enemies.filter(e => !e.cured || e.cured < 3);
    // projectiles
    for (const pr of this.projectiles) {
      pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.life -= dt;
      const i = Math.floor(pr.x), j = Math.floor(pr.y + .5);
      if (this.map.solid[j]?.[i] && this.map.tiles[j][i] === "X") pr.life = 0;
      for (const e of this.enemies) if (!e.cured && pr.life > 0 && Math.hypot(e.x - pr.x, e.y - .6 - pr.y) < .7) { this.stunEnemy(e, pr.stun, pr.vx / 12, pr.vy / 12); pr.life = 0; }
    }
    this.projectiles = this.projectiles.filter(p => p.life > 0);
    this.updateCritters(dt);
    for (const c of this.clouds) { c.x += (.5 + this.sky.wind * .4) * dt; c.y += .12 * dt; if (c.x > this.map.w + 8) c.x = -8; if (c.y > this.map.h + 8) c.y = -8; }
    // particles
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt; }
    this.particles = this.particles.filter(p => p.life > 0);
    for (const f of this.floaters) { f.y -= dt * .8; f.life -= dt; }
    this.floaters = this.floaters.filter(f => f.life > 0);
    for (const f of this.fog) { f.x += f.s * dt; if (f.x > this.map.w + 4) f.x = -4; }
    // camera
    const lead = this.drive ? .35 * this.drive.v : 0, tx = this.p.x + (this.drive ? Math.cos(this.drive.a) * lead : 0), ty = this.p.y + (this.drive ? Math.sin(this.drive.a) * lead : 0);
    this.cam.x += (tx - this.cam.x) * Math.min(1, dt * 6);
    this.cam.y += (ty - this.cam.y) * Math.min(1, dt * 6);
    if (this.shake > 0) this.shake -= dt;
    // hint about what you can do here
    const se = this.enemies.find(e => !e.cured && e.stun > 0 && Math.hypot(e.x - this.p.x, e.y - this.p.y) < 1.7);
    let n = !se && this.nearNpc(), it = !se && this.nearInteract();
    if (n && it) { if (Math.hypot(n.x - this.p.x, n.y - this.p.y) <= Math.hypot(it.x - this.p.x, it.y - this.p.y) - .3) it = null; else n = null; }
    const car = !this.drive && this.nearCar();
    const hint = this.drive ? "Bajar del auto" : car && !n && !it ? "Conducir el auto" : se ? (this.map.dark ? "Curar al Olvidado (+XP)" : "Desafiarlo mientras está aturdido (+XP)") : n ? `Hablar con ${CHARS[n.id]?.name || n.id}` : it ? (this.o.hooks.interactLabel ? this.o.hooks.interactLabel(it) : it.label) : "";
    if (hint !== this.hint) { this.hint = hint; this.o.hooks.hint && this.o.hooks.hint(hint); }
  }
  tryMoveEnemy(e, dx, dy) {
    const old = this.solidsNpc; // enemies ignore NPC blocking
    const ok = (x, y) => {
      const m = this.map; const i = Math.floor(x), j = Math.floor(y);
      if (i < 1 || j < 1 || i >= m.w - 1 || j >= m.h - 1 || m.solid[j][i]) return false;
      for (const s of this.solids) if (x > s.x - .2 && x < s.x + s.w + .2 && y > s.y && y < s.y + s.h + .1) return false;
      for (const g of m.gates) if (!this.o.hooks.gateOpen(g.chapter) && x > g.x - .4 && x < g.x + g.w + .4 && y > g.y - .4 && y < g.y + g.h + .4) return false;
      return true;
    };
    if (ok(e.x + dx, e.y)) e.x += dx;
    if (ok(e.x, e.y + dy)) e.y += dy;
    return old;
  }
  burst(x, y, color, n = 20) {
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 3; this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, g: 4, life: .6 + Math.random() * .6, color, r: 2 + Math.random() * 3 }); }
  }
  float(x, y, text, color) { this.floaters.push({ x, y, text, color, life: 1.6 }); }

  /* ---------- drawing ---------- */
  get zoom() { const w = this.c.clientWidth, h = this.c.clientHeight, m = this.map; if (m.interior) return Math.max(.62, Math.min(1.7, w / (TILE * (m.w + 1)), h / (TILE * (m.h + .5)))); return Math.max(.62, Math.min(1.25, w / (TILE * 19))); }
  screenToWorld(sx, sy) { const z = this.zoom; return { x: (sx - this.c.clientWidth / 2) / (z * TILE) + this.cam.x, y: (sy - this.c.clientHeight / 2) / (z * TILE) + this.cam.y }; }
  /* ---------- graphics quality: 0 high, 1 medium, 2 low (auto lowers it on slow computers) ---------- */
  get quality() {
    const q = getSettings().quality || "auto";
    if (q === "high") return 0; if (q === "low") return 2; if (q === "medium") return 1;
    return Math.max(QUALITY_AUTO.level, 0);
  }
  get dpr() { const d = window.devicePixelRatio || 1; return Math.min(d, [2, 1.25, 1][this.quality]); }
  tuneQuality(ms, dt) {
    if ((getSettings().quality || "auto") !== "auto" || this.paused || document.hidden) { this.qAcc = null; return; }
    const A = this.qAcc || (this.qAcc = { n: 0, sum: 0, skip: 45 });
    if (A.skip > 0) { A.skip--; return; }
    A.n++; A.sum += dt;
    if (A.n >= 120) {
      const avg = A.sum / A.n;
      if (avg > 1 / 40 && QUALITY_AUTO.level < 2) { QUALITY_AUTO.level++; A.skip = 90; }
      A.n = 0; A.sum = 0;
    }
  }
  draw() {
    const c = this.c, ctx = this.ctx, dpr = this.dpr, Q = this.quality;
    const W = c.clientWidth, H = c.clientHeight;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    const z = this.zoom, m = this.map, t = this.t;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = m.id === "pirates" ? (m.snowy ? "#cfe6f2" : "#2a82bf") : "#111"; ctx.fillRect(0, 0, W, H);
    // clamp camera to map
    const halfW = W / 2 / (z * TILE), halfH = H / 2 / (z * TILE);
    const cx = Math.max(halfW, Math.min(m.w - halfW, this.cam.x)), cy = Math.max(halfH, Math.min(m.h - halfH, this.cam.y));
    const camX = m.w < halfW * 2 ? m.w / 2 : cx, camY = m.h < halfH * 2 ? m.h / 2 : cy;
    this.viewCam = { x: camX, y: camY };
    ctx.save();
    ctx.translate(W / 2 + (this.shake > 0 ? (Math.random() - .5) * 8 : 0), H / 2 + (this.shake > 0 ? (Math.random() - .5) * 8 : 0)); ctx.scale(z, z); ctx.translate(-camX * TILE, -camY * TILE);
    ctx.imageSmoothingEnabled = true;
    {
      const gx = Math.max(0, Math.floor((camX - halfW - 1) * TILE)), gy = Math.max(0, Math.floor((camY - halfH - 1) * TILE));
      const gw = Math.min(this.ground.width - gx, Math.ceil((halfW * 2 + 2) * TILE)), gh = Math.min(this.ground.height - gy, Math.ceil((halfH * 2 + 2) * TILE));
      if (gw > 0 && gh > 0) ctx.drawImage(this.ground, gx, gy, gw, gh, gx, gy, gw, gh);
    }
    // water shimmer
    if (m.water) {
      ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 2;
      const i0 = Math.max(0, Math.floor(camX - halfW - 1)), i1 = Math.min(m.w, Math.ceil(camX + halfW + 1)), j0 = Math.max(0, Math.floor(camY - halfH - 1)), j1 = Math.min(m.h, Math.ceil(camY + halfH + 1));
      for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) if (m.tiles[j][i] === "W" && (i * 7 + j * 13) % 5 === 0) {
        const ph = (t * .8 + i * .37 + j * .21) % 1;
        ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.beginPath(); ctx.moveTo(i * TILE + 8 + ph * 10, j * TILE + 20); ctx.quadraticCurveTo(i * TILE + 16 + ph * 10, j * TILE + 15, i * TILE + 24 + ph * 10, j * TILE + 20); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // gates
    for (const g of m.gates) if (!this.o.hooks.gateOpen(g.chapter)) drawGate(ctx, g, t);
    // y-sorted drawables
    const list = [];
    const looted = this.o.hooks.isLooted || (() => false), vision = this.buff("vision");
    const vx0 = camX - halfW - 2, vx1 = camX + halfW + 2, vy0 = camY - halfH - 1, vy1 = camY + halfH + 13;
    const inView = (x, y, w = 0, h = 0) => x + w + 6 > vx0 && x - 6 < vx1 && y + h + 3 > vy0 && y < vy1;
    for (const o of m.objs) {
      if (!o.wall && !inView(o.x, o.y, o.w || o.len || 0, o.h || 0)) continue;
      if (o.container) o.open = looted(o.container);
      list.push({ y: o.wall ? -99 : sortY(o), d: () => {
        drawObj(ctx, o, t, m);
        if (o.container && !o.open && (vision || Math.hypot(o.x - this.p.x, o.y - this.p.y) < 3)) { ctx.fillStyle = "#ffe14a"; ctx.globalAlpha = .5 + .5 * Math.sin(t * 5 + o.x); star(ctx, o.x * TILE + 14, o.y * TILE - 46 + Math.sin(t * 3) * 3, vision ? 7 : 5); ctx.globalAlpha = 1; }
      } });
    }
    for (const c of this.critters) if (!FLYERS.has(c.type) && inView(c.x, c.y) && this.critterVisible(c)) list.push({ y: c.type === "fish" ? -50 : c.y, d: () => drawCritter(ctx, c, t, m) });
    const quest = this.o.hooks.questNpc();
    const markOf = this.o.hooks.npcMark || ((id) => quest === id ? "!" : null);
    for (const n of this.visibleNpcs()) list.push({ y: n.y, d: () => {
      drawChar(ctx, n.id, n.x * TILE, n.y * TILE, { s: CHARS[n.id]?.boss ? 1.25 : 1.15, t: t + n.x, face: this.p.x < n.x ? -1 : 1 });
      const near = Math.hypot(n.x - this.p.x, n.y - this.p.y) < 3.5;
      const mk = markOf(n.id, n.key);
      if (near || mk) nameTag(ctx, CHARS[n.id]?.name || n.id, n.x * TILE, n.y * TILE - (CHARS[n.id]?.boss ? 112 : 84));
      if (mk) questMark(ctx, n.x * TILE, n.y * TILE - (CHARS[n.id]?.boss ? 132 : 104), t, mk, quest === n.id);
    } });
    for (const e of this.enemies) if (inView(e.x, e.y)) list.push({ y: e.y, d: () => {
      ctx.save();
      if (e.cured) ctx.globalAlpha = Math.max(0, 1 - e.cured / 3);
      const st = e.stun > 0, hit = e.hitT > 0;
      if (e.def.special) drawChar(ctx, { special: e.def.special }, e.x * TILE, e.y * TILE + 30, { s: .5, t: st ? 0 : t + e.x, stun: st, hit });
      else drawChar(ctx, e.def, e.x * TILE, e.y * TILE, { s: 1.05, t: st ? t * .3 : t + e.x * 3, walk: e.moving, face: e.face, cured: !!e.cured, stun: st, hit });
      if (st && !e.cured) { ctx.fillStyle = "rgba(255,225,74,.9)"; for (let k = 0; k < 3; k++) { const a = t * 5 + k * 2.1; star(ctx, e.x * TILE + Math.cos(a) * 16, e.y * TILE - 82 + Math.sin(a) * 5, 5); } }
      if (!e.cured && !st && (e.chase || e.notice > 0)) { const k = e.chase ? 1 : e.notice / NOTICE_T; ctx.globalAlpha = Math.min(1, .3 + k); ctx.fillStyle = e.chase ? "#ff4d4d" : "#ffd23f"; ctx.strokeStyle = "#000a"; ctx.lineWidth = 4; ctx.font = "900 24px system-ui"; ctx.textAlign = "center"; const yy = e.y * TILE - 72 - (e.chase ? Math.abs(Math.sin(t * 8)) * 4 : 0); ctx.strokeText(e.chase ? "!" : "?", e.x * TILE, yy); ctx.fillText(e.chase ? "!" : "?", e.x * TILE, yy); ctx.globalAlpha = 1; }
      if (e.cured) { ctx.fillStyle = "#ff6b9a"; ctx.font = "20px system-ui"; ctx.textAlign = "center"; ctx.fillText("♥", e.x * TILE, e.y * TILE - 72 - e.cured * 10); }
      ctx.restore();
    } });
    list.push({ y: this.p.y, d: () => this.drawPlayer(ctx, t) });
    list.sort((a, b) => a.y - b.y);
    for (const it of list) {
      ctx.save();
      try { it.d(); } catch (err) { reportDrawError(err); }
      ctx.restore();
    }
    // projectiles
    for (const pr of this.projectiles) {
      if (pr.kind === "laser") { ctx.strokeStyle = "#ff4fa3"; ctx.lineWidth = 4; ctx.shadowColor = "#ff4fa3"; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(pr.x * TILE, pr.y * TILE); ctx.lineTo((pr.x - pr.vx * .05) * TILE, (pr.y - pr.vy * .05) * TILE); ctx.stroke(); ctx.shadowBlur = 0; }
      else { ctx.fillStyle = "#8a8a8a"; ctx.beginPath(); ctx.arc(pr.x * TILE, pr.y * TILE, 5, 0, Math.PI * 2); ctx.fill(); }
    }
    // flying animals above everything
    for (const c of this.critters) if (FLYERS.has(c.type) && inView(c.x, c.y - 4) && this.critterVisible(c)) drawCritter(ctx, c, t, m);
    // cloud shadows on sunny days
    if (Q < 2 && !m.indoor && this.env.night < .5 && (this.env.weather === "clear" || this.env.weather === "cloudy")) { const spr = glowSprite("rgba(10,20,40,.13)"); for (const c of this.clouds) if (inView(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2 - 12)) ctx.drawImage(spr, (c.x - c.r) * TILE, (c.y - c.r) * TILE, c.r * 2 * TILE, c.r * 2 * TILE); }
    // cars you can drive
    for (const c of this.cars || []) if (!c.driving && Math.hypot(c.x - this.p.x, c.y - this.p.y) < 4) nameTag(ctx, "🚗 Conducir (E)", c.x * TILE, c.y * TILE - 58, "#ffd23f");
    // interact markers
    for (const it of m.interact) {
      const near = Math.hypot(it.x - this.p.x, it.y - this.p.y) < it.r + 2.5;
      if (it.door && it.id !== "exit") { ctx.save(); ctx.globalAlpha = .6 + .4 * Math.sin(t * 3); ctx.fillStyle = it.needs ? "#ff9a6b" : "#ffd23f"; ctx.beginPath(); const dy = it.y * TILE - 30 + Math.sin(t * 3) * 3; ctx.moveTo(it.x * TILE, dy + 10); ctx.lineTo(it.x * TILE - 8, dy); ctx.lineTo(it.x * TILE + 8, dy); ctx.fill(); ctx.restore(); }
      if (it.loot) continue;
      if (near || (it.id === "pod" && this.o.hooks.podHighlight?.())) nameTag(ctx, this.o.hooks.interactLabel ? this.o.hooks.interactLabel(it) : it.label, it.x * TILE, it.y * TILE + (it.id === "exit" ? 30 : it.door ? -50 : -120), it.door ? "#ffd23f" : "#4fe3ff");
    }
    // particles
    for (const p of this.particles) { ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x * TILE, p.y * TILE, p.r, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
    // fog
    if (Q < 2 && m.dark && !m.indoor) { const spr = glowSprite("rgba(140,220,120,.10)"); for (const f of this.fog) if (inView(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2 - 12)) ctx.drawImage(spr, (f.x - f.r) * TILE, (f.y - f.r) * TILE, f.r * 2 * TILE, f.r * 2 * TILE); }
    ctx.restore();
    // lighting: sunset tint, night darkness, then weather
    const e = this.env;
    if (!m.indoor && e.golden > .02) { ctx.save(); ctx.globalCompositeOperation = Q === 2 ? "source-over" : "multiply"; ctx.fillStyle = `rgba(255,${190 - 40 * e.golden | 0},${150 - 60 * e.golden | 0},${.55 * e.golden})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    if (m.snowy && e.night < .6) { ctx.fillStyle = "rgba(200,225,255,.06)"; ctx.fillRect(0, 0, W, H); }
    const dk = this.darkness();
    if (dk > .03) this.drawLight(ctx, W, H, z, camX, camY, dk);
    this.sky.q = Q;
    this.sky.update(this.paused ? 0 : this.lastDt || 1 / 60, e, W, H, m.indoor);
    this.sky.draw(ctx, W, H, e, m.indoor);
    if (this.buff("stealth")) { ctx.fillStyle = "rgba(60,20,90,.18)"; ctx.fillRect(0, 0, W, H); }
    // floaters (screen space)
    for (const f of this.floaters) { const sx = (f.x - camX) * TILE * z + W / 2, sy = (f.y - camY) * TILE * z + H / 2; ctx.globalAlpha = Math.min(1, f.life); ctx.font = "bold 18px system-ui"; ctx.textAlign = "center"; ctx.lineWidth = 4; ctx.strokeStyle = "#000"; ctx.strokeText(f.text, sx, sy); ctx.fillStyle = f.color; ctx.fillText(f.text, sx, sy); ctx.globalAlpha = 1; }
    // arrow to the quest target
    const target = this.questPos(quest);
    if (target) {
      const sx = (target.x - camX) * TILE * z + W / 2, sy = (target.y - 1 - camY) * TILE * z + H / 2;
      if (sx < 30 || sy < 70 || sx > W - 30 || sy > H - 30) {
        const a = Math.atan2(sy - H / 2, sx - W / 2);
        const ex = W / 2 + Math.cos(a) * (Math.min(W, H) / 2 - 46), ey = H / 2 + Math.sin(a) * (Math.min(W, H) / 2 - 46);
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(a);
        ctx.fillStyle = "#ffd23f"; ctx.strokeStyle = "#5a3d00"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(22 + Math.sin(t * 6) * 3, 0); ctx.lineTo(-10, -14); ctx.lineTo(-4, 0); ctx.lineTo(-10, 14); ctx.closePath(); ctx.stroke(); ctx.fill();
        ctx.restore();
      }
    }
    // joystick
    if (this.joy) { ctx.globalAlpha = .4; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(this.joy.x0 - c.getBoundingClientRect().left, this.joy.y0 - c.getBoundingClientRect().top, 46, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = .8; ctx.beginPath(); const L = Math.min(46, Math.hypot(this.joy.dx, this.joy.dy)), a = Math.atan2(this.joy.dy, this.joy.dx); ctx.arc(this.joy.x0 - c.getBoundingClientRect().left + Math.cos(a) * L, this.joy.y0 - c.getBoundingClientRect().top + Math.sin(a) * L, 22, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
  }
  questPos(id) {
    if (!id) return null;
    if (id === "pod") { const it = this.map.interact.find(i => i.id === "pod"); return it && { x: it.x, y: it.y }; }
    const n = this.visibleNpcs().find(n => n.id === id);
    return n || null;
  }
  darkness() {
    const e = this.env, m = this.map;
    if (m.indoor) return m.id === "lab" ? e.night * .15 : Math.max(m.dim || 0, e.night * .35);
    let d = m.dark ? .2 + e.night * .52 : e.night * (m.neon ? .5 : .66);
    if (e.weather === "storm") d += .16; else if (e.weather === "rain" || e.weather === "snow") d += .06; else if (e.weather === "sand") d += .05;
    return Math.min(.86, d);
  }
  drawPlayer(ctx, t) {
    const p = this.p, X = p.x * TILE, Y = p.y * TILE;
    if (this.drive) return;
    if (p.inv > 0 && Math.floor(t * 12) % 2) return;
    const W = this.weapon();
    const side = { right: 1, left: -1, up: 1, down: -1 }[p.dir];
    const base = { right: 0, left: Math.PI, up: -Math.PI / 2, down: Math.PI / 2 }[p.dir];
    const sw = this.swing > 0 ? (1 - this.swing / .28) : -1;
    const ang = base + (sw >= 0 ? (sw * 2.2 - 1.3) * (p.dir === "left" ? -1 : 1) : (p.dir === "left" ? .5 : -.5));
    const hx = X + side * 16, hy = Y - 30;
    const drawW = () => { if (W.id !== "punos" || this.swing > 0) drawWeapon(ctx, W.id, hx, hy, ang, 1); };
    ctx.save();
    if (this.buff("stealth")) ctx.globalAlpha = .38;
    if (p.dir === "up") drawW();
    drawAvatar(ctx, this.o.avatar, X, Y, { dir: p.dir, walk: p.walk, t, h: 74 });
    if (p.dir !== "up") drawW();
    ctx.restore();
    if (this.swing > 0 && !W.ranged) {
      const a0 = Math.atan2(this.aim ? this.aim[1] : 0, this.aim ? this.aim[0] : 1);
      ctx.strokeStyle = `rgba(255,255,255,${this.swing / .28 * .8})`; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(X, Y - 30, W.range * TILE * .8, a0 - .9, a0 + .9 * (sw * 2 - 1)); ctx.stroke();
    }
    if (this.flashCone > 0 && this.aim) { const a0 = Math.atan2(this.aim[1], this.aim[0]); ctx.fillStyle = `rgba(150,110,255,${this.flashCone * 1.4})`; ctx.beginPath(); ctx.moveTo(X, Y - 30); ctx.arc(X, Y - 30, W.range * TILE, a0 - .5, a0 + .5); ctx.fill(); }
    if (this.buff("shield")) { ctx.strokeStyle = `rgba(140,210,255,${.5 + .2 * Math.sin(t * 4)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(X, Y - 36, 30, 44, 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = "rgba(140,210,255,.08)"; ctx.fill(); }
    if (this.buff("strength")) { ctx.fillStyle = "rgba(255,90,60,.6)"; for (let k = 0; k < 3; k++) { const a = t * 3 + k * 2.1; ctx.beginPath(); ctx.arc(X + Math.cos(a) * 26, Y - 40 + Math.sin(a) * 30, 3, 0, Math.PI * 2); ctx.fill(); } }
  }
  drawLight(ctx, W, H, z, camX, camY, level = .5) {
    if (!this.lightCv) this.lightCv = document.createElement("canvas");
    // the darkness is soft, so it is painted at a lower resolution and stretched (much faster)
    const L = this.lightCv, ls = this.quality === 2 ? .25 : .5;
    const lw = Math.max(1, Math.round(W * ls)), lh = Math.max(1, Math.round(H * ls));
    if (L.width !== lw || L.height !== lh) { L.width = lw; L.height = lh; }
    const g = L.getContext("2d");
    g.setTransform(ls, 0, 0, ls, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, W, H);
    g.fillStyle = this.map.indoor ? `rgba(10,8,20,${level})` : this.map.dark ? `rgba(6,12,22,${level})` : `rgba(8,12,42,${level})`; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "destination-out";
    const hole = (wx, wy, r, k = 1) => {
      const sx = (wx - camX) * TILE * z + W / 2, sy = (wy - camY) * TILE * z + H / 2, R = r * TILE * z;
      if (sx < -R || sy < -R || sx > W + R || sy > H + R) return;
      const gr = g.createRadialGradient(sx, sy, R * .15, sx, sy, R); gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, R, 0, Math.PI * 2); g.fill();
    };
    const night = this.env.night > .35;
    hole(this.p.x, this.p.y - .8, (this.buff("vision") ? 9.5 : 6.2) + Math.sin(this.t * 3) * .15);
    if (!this.lightObjs) this.lightObjs = this.map.objs.filter(o => LIGHT_TYPES.has(o.type));
    for (const o of this.lightObjs) {
      if (o.type === "torch") hole(o.x, o.y + .6, 3, .85);
      if (o.type === "fireplace" || o.type === "forge" || o.type === "oven") hole(o.x, o.y + .8, 3.4, .85);
      if (o.type === "lighthouse") hole(o.x, o.y - 5, 4, .9);
      if (o.type === "window" && !night) hole(o.x, o.y + 2, 3.2, .7);
      if ((o.type === "house" || o.type === "hut") && night) hole(o.x, o.y - .5, 2.2, .55);
      if (o.type === "stall" || o.type === "billboard" || o.type === "tankf" || o.type === "holo" || o.type === "orb" || o.type === "cauldron" || o.type === "lens") hole(o.x, o.y - 1, 2.2, .6);
      if (o.type === "lamp") hole(o.x, o.y - 1.6, 3, .85);
      if ((o.type === "streetlamp" || o.type === "parklamp") && (night || this.map.dark)) { const hsh = Math.sin(o.x * 12.9898 + o.y * 78.233) * 43758.5453, broken = this.map.dark && (hsh - Math.floor(hsh)) < (o.type === "streetlamp" ? .4 : .35); if (!broken) hole(o.x + (o.type === "streetlamp" ? (o.flip ? -.6 : .6) : 0), o.y - .2, o.type === "streetlamp" ? 3.4 : 2.8, .8); }
      if (o.type === "car" && o.driving) { hole(o.x + Math.cos(o.a) * 2.6, o.y + Math.sin(o.a) * 2.6, 3, .8); hole(o.x, o.y, 1.6, .5); }
      if (o.type === "fire") hole(o.x, o.y, 3.4 + Math.sin(this.t * 9) * .2, .9);
      if (o.type === "building" && (o.glow || o.neon || o.door)) hole(o.x + o.w / 2, o.y + o.h, 2.4, .6);
      if (o.type === "barrel" && o.toxic) hole(o.x, o.y, 1.4, .6);
      if (o.type === "neontree" || o.type === "hologram" || o.type === "tower") hole(o.x + (o.type === "tower" ? 1.5 : 0), o.y, 2.6, .7);
    }
    for (const n of this.visibleNpcs()) hole(n.x, n.y - .7, 2.2, .75);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(L, 0, 0, W, H);
    // lantern glow tint
    if (this.map.dark) { const sx = (this.p.x - camX) * TILE * z + W / 2, sy = (this.p.y - .8 - camY) * TILE * z + H / 2; const gr = ctx.createRadialGradient(sx, sy, 0, sx, sy, 4 * TILE * z); gr.addColorStop(0, "rgba(255,230,150,.16)"); gr.addColorStop(1, "rgba(255,230,150,0)"); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
  }
}

/* ---------- helpers for drawing ---------- */
const LIGHT_TYPES = new Set(["torch", "fireplace", "forge", "oven", "lighthouse", "window", "house", "hut", "stall", "billboard", "tankf", "holo", "orb", "cauldron", "lens", "lamp", "streetlamp", "parklamp", "car", "fire", "building", "barrel", "neontree", "hologram", "tower"]);
/** a soft round glow painted once and reused (radial gradients are slow to build every frame) */
const SPRITES = new Map();
function glowSprite(color) {
  let s = SPRITES.get(color);
  if (!s) {
    s = document.createElement("canvas"); s.width = s.height = 64;
    const g = s.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, color); gr.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); SPRITES.set(color, s);
  }
  return s;
}
function nameTag(ctx, text, x, y, color = "#fff") {
  ctx.font = "bold 13px system-ui"; ctx.textAlign = "center";
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = "rgba(10,14,25,.72)"; rr(ctx, x - w / 2, y - 14, w, 20, 10); ctx.fill();
  ctx.fillStyle = color; ctx.fillText(text, x, y + 1);
}
function questMark(ctx, x, y, t, mark = "!", main = true) {
  const by = y + Math.sin(t * 4) * 5, r = main ? 14 : 11;
  ctx.fillStyle = mark === "⚔" ? "#ff6b6b" : main ? "#ffd23f" : "#ffe9a8"; ctx.strokeStyle = mark === "⚔" ? "#6b0000" : "#7a5200"; ctx.lineWidth = 3;
  if (main) { ctx.shadowColor = "#ffd23f"; ctx.shadowBlur = 14; }
  ctx.beginPath(); ctx.arc(x, by, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.fillStyle = "#5a3d00"; ctx.font = `bold ${main ? 20 : 15}px system-ui`; ctx.textAlign = "center"; ctx.fillText(mark, x, by + (main ? 7 : 5));
}
function drawGate(ctx, g, t) {
  const x = g.x * TILE, y = g.y * TILE, w = g.w * TILE, h = g.h * TILE;
  ctx.save();
  ctx.fillStyle = "#6b4a2b"; ctx.fillRect(x, y + h * .2, w, h * .6);
  ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 6; ctx.setLineDash([12, 10]); ctx.beginPath();
  if (g.w >= g.h) { ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); } else { ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); }
  ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = "#c0392b"; for (let k = 0; k < Math.max(g.w, g.h); k++) { const cx = g.w >= g.h ? x + k * TILE + TILE / 2 : x + w / 2, cy = g.w >= g.h ? y + h / 2 : y + k * TILE + TILE / 2; ctx.beginPath(); ctx.moveTo(cx, cy - 16); ctx.lineTo(cx + 9, cy + 6); ctx.lineTo(cx - 9, cy + 6); ctx.fill(); }
  nameTag(ctx, "🔒 " + g.label, x + w / 2, y - 6, "#ffd23f");
  ctx.restore();
}
/** draw a map object; positions in tiles, (x, y) = base */
/** show each different drawing error once (red box on screen), without stopping the game */
const seenErr = new Set();
function reportDrawError(err) {
  const k = String(err && err.message || err).slice(0, 160); if (seenErr.has(k)) return; seenErr.add(k);
  console.error(err); if (window.__vqErr) window.__vqErr(err);
}
function drawObj(ctx, o, t, m) {
  const X = o.x * TILE, Y = o.y * TILE, dark = m.dark;
  const shadow = (w, h = w * .3) => { ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(X, Y, w, h, 0, 0, Math.PI * 2); ctx.fill(); };
  switch (o.type) {
    case "tree": {
      shadow(26);
      const tg = ctx.createLinearGradient(X - 5, 0, X + 5, 0); tg.addColorStop(0, "#7a5230"); tg.addColorStop(1, "#4a2c16"); ctx.fillStyle = tg; ctx.fillRect(X - 5, Y - 34, 10, 34);
      const sw = Math.sin(t + o.x) * 1.5, k = .9 + (o.v || 0) * .25;
      if (m.snowy || (m.season === "winter" && m.climate !== "tropical" && m.climate !== "desert")) {
        ctx.strokeStyle = "#5a3a20"; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(X, Y - 30); ctx.lineTo(X - 18, Y - 64); ctx.moveTo(X, Y - 34); ctx.lineTo(X + 16, Y - 70); ctx.moveTo(X, Y - 34); ctx.lineTo(X + 2, Y - 82); ctx.moveTo(X - 9, Y - 48); ctx.lineTo(X - 24, Y - 52); ctx.moveTo(X + 8, Y - 52); ctx.lineTo(X + 24, Y - 56); ctx.stroke();
        if (m.snowy) { ctx.fillStyle = "#f4f8fb"; for (const [dx, dy] of [[-18, -66], [16, -72], [2, -84], [-24, -54], [24, -58]]) { ctx.beginPath(); ctx.ellipse(X + dx, Y + dy, 6, 3, 0, 0, Math.PI * 2); ctx.fill(); } }
        break;
      }
      const c = dark ? ["#2f4a2a", "#3b5b33", "#4a6b3e"] : FOLIAGE[m.season] || ["#2f7d32", "#3c9a3f", "#5bb84f"];
      [[0, -62, 26], [-16, -48, 20], [16, -48, 20], [0, -78, 18]].forEach(([dx, dy, r], i) => {
        const g = ctx.createRadialGradient(X + dx - r * .3, Y + dy + sw - r * .4, r * .2, X + dx, Y + dy + sw, r * k);
        g.addColorStop(0, shade(c[(i + 2) % 3], 1.15)); g.addColorStop(1, c[i % 3]);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X + dx, Y + dy + sw, r * k, 0, Math.PI * 2); ctx.fill();
      });
      if (m.season === "spring" && !dark) { ctx.fillStyle = "#ffc3d8"; for (let q = 0; q < 9; q++) { ctx.beginPath(); ctx.arc(X + Math.sin(o.x * 7 + q * 2.3) * 22, Y - 60 + Math.cos(o.y * 5 + q * 1.7) * 18 + sw, 2.6, 0, Math.PI * 2); ctx.fill(); } }
      if (m.season === "summer" && !dark && (o.v || 0) > .6) { ctx.fillStyle = "#e33"; for (let q = 0; q < 4; q++) { ctx.beginPath(); ctx.arc(X - 12 + q * 8, Y - 52 + (q % 2) * 10 + sw, 3, 0, Math.PI * 2); ctx.fill(); } }
      break;
    }
    case "deadtree": { shadow(18); ctx.strokeStyle = "#3a2a1d"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X, Y - 60); ctx.moveTo(X, Y - 40); ctx.lineTo(X - 20, Y - 62); ctx.moveTo(X, Y - 50); ctx.lineTo(X + 18, Y - 74); ctx.stroke(); break; }
    case "pine": { shadow(22); ctx.fillStyle = "#5a3a1f"; ctx.fillRect(X - 4, Y - 18, 8, 18); const c = dark ? "#24402a" : "#2a6b3a"; for (let k = 0; k < 3; k++) { ctx.fillStyle = k % 2 ? shade(c, 1.2) : c; ctx.beginPath(); ctx.moveTo(X - 24 + k * 5, Y - 14 - k * 20); ctx.lineTo(X, Y - 52 - k * 20); ctx.lineTo(X + 24 - k * 5, Y - 14 - k * 20); ctx.fill(); if (m.snowy) { ctx.fillStyle = "#f4f8fb"; ctx.beginPath(); ctx.moveTo(X - 10 + k * 2, Y - 36 - k * 20); ctx.lineTo(X, Y - 52 - k * 20); ctx.lineTo(X + 10 - k * 2, Y - 36 - k * 20); ctx.quadraticCurveTo(X, Y - 40 - k * 20, X - 10 + k * 2, Y - 36 - k * 20); ctx.fill(); } } break; }
    case "palm": { shadow(22); ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + 12, Y - 40, X + 6, Y - 76); ctx.stroke(); ctx.fillStyle = "#2f9b4a"; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.sin(t + o.x) * .05; ctx.beginPath(); ctx.ellipse(X + 6 + Math.cos(a) * 22, Y - 76 + Math.sin(a) * 10, 26, 7, a, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = "#6b3f1f"; ctx.beginPath(); ctx.arc(X + 2, Y - 72, 5, 0, Math.PI * 2); ctx.arc(X + 10, Y - 70, 5, 0, Math.PI * 2); ctx.fill(); break; }
    case "neontree": { shadow(16); ctx.fillStyle = "#555a7a"; ctx.fillRect(X - 3, Y - 30, 6, 30); ctx.fillStyle = (o.v || 0) < .5 ? "#4fe3ff" : "#ff4fa3"; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(X, Y - 44, 18, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; break; }
    case "bush": { shadow(16); ctx.fillStyle = dark ? "#2f4a2a" : m.season === "autumn" ? "#b8742a" : "#3c9a3f"; ctx.beginPath(); ctx.arc(X - 9, Y - 10, 11, 0, Math.PI * 2); ctx.arc(X + 9, Y - 10, 11, 0, Math.PI * 2); ctx.arc(X, Y - 18, 12, 0, Math.PI * 2); ctx.fill(); if (m.snowy) { ctx.fillStyle = "#f4f8fb"; ctx.beginPath(); ctx.ellipse(X, Y - 24, 14, 6, 0, 0, Math.PI * 2); ctx.ellipse(X - 10, Y - 16, 8, 4, 0, 0, Math.PI * 2); ctx.fill(); } else if (m.season === "spring") { ctx.fillStyle = "#fff"; for (let q = 0; q < 5; q++) { ctx.beginPath(); ctx.arc(X - 12 + q * 6, Y - 14 - (q % 2) * 8, 2, 0, Math.PI * 2); ctx.fill(); } } break; }
    case "rock": { shadow(16); ctx.fillStyle = "#8a8a8a"; ctx.beginPath(); ctx.ellipse(X, Y - 8, 16, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#a5a5a5"; ctx.beginPath(); ctx.ellipse(X - 4, Y - 12, 8, 5, 0, 0, Math.PI * 2); ctx.fill(); break; }
    case "cactus": { shadow(12); ctx.fillStyle = "#3f8f4a"; rr(ctx, X - 6, Y - 40, 12, 40, 6); ctx.fill(); rr(ctx, X - 18, Y - 30, 8, 16, 4); ctx.fill(); rr(ctx, X + 10, Y - 34, 8, 14, 4); ctx.fill(); break; }
    case "lamp": { shadow(8); ctx.fillStyle = "#2b2b2b"; ctx.fillRect(X - 2, Y - 70, 4, 70); ctx.fillRect(X - 2, Y - 70, 16, 4); const on = dark || (m.env && m.env.night > .3); ctx.fillStyle = on ? "#ffe9a8" : "#fff4c8"; ctx.shadowColor = "#ffe9a8"; ctx.shadowBlur = on ? 20 : 0; ctx.beginPath(); ctx.arc(X + 12, Y - 64, 6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; break; }
    case "car": drawVehicle(ctx, o, t, m, !!o.drive); break;
    case "ambulance": drawVehicle(ctx, { ...o, model: "ambulance", type: "car" }, t, m, false); break;
    case "fire": { ctx.fillStyle = "#5a3a1f"; ctx.fillRect(X - 14, Y - 4, 28, 6); for (let k = 0; k < 3; k++) { const f = Math.sin(t * 12 + k * 2) * 4; ctx.fillStyle = ["#ff5a1f", "#ff9a1f", "#ffe066"][k]; ctx.beginPath(); ctx.moveTo(X - 12 + k * 4, Y); ctx.quadraticCurveTo(X, Y - 40 + k * 10 + f, X + 12 - k * 4, Y); ctx.fill(); } break; }
    case "tent": { shadow(40, 12); ctx.fillStyle = "#4d6b3a"; ctx.beginPath(); ctx.moveTo(X - 44, Y); ctx.lineTo(X, Y - 46); ctx.lineTo(X + 44, Y); ctx.fill(); ctx.fillStyle = "#2c3e22"; ctx.beginPath(); ctx.moveTo(X - 10, Y); ctx.lineTo(X, Y - 30); ctx.lineTo(X + 10, Y); ctx.fill(); break; }
    case "statue": { shadow(22); ctx.fillStyle = "#8f9599"; ctx.fillRect(X - 22, Y - 22, 44, 22); drawChar(ctx, { look: { skin: "#b5bbbf", hair: "#9aa0a4", hs: "short", shirt: "#a5abaf", pants: "#9aa0a4", coat: "#9aa0a4" } }, X, Y - 22, { s: 1.1 }); break; }
    case "building": drawBuilding(ctx, o, t, m); break;
    case "hut": case "house": drawHouseStyled(ctx, o, t, m); break;
    case "temple": case "pyramid": drawMonument(ctx, o, t, m); break;
    case "obelisk": { shadow(14); ctx.fillStyle = "#d9b26b"; ctx.beginPath(); ctx.moveTo(X - 12, Y); ctx.lineTo(X - 8, Y - 90); ctx.lineTo(X, Y - 104); ctx.lineTo(X + 8, Y - 90); ctx.lineTo(X + 12, Y); ctx.fill(); ctx.fillStyle = "#d4af37"; ctx.beginPath(); ctx.moveTo(X - 8, Y - 90); ctx.lineTo(X, Y - 104); ctx.lineTo(X + 8, Y - 90); ctx.fill(); break; }
    case "sphinx": drawChar(ctx, "sphinx", X, Y, { s: 1.6, t }); break;
    case "castle": drawMonument(ctx, o, t, m); break;
    case "well": { shadow(20); ctx.fillStyle = "#8a8a8a"; ctx.beginPath(); ctx.ellipse(X, Y - 12, 22, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#1e4f80"; ctx.beginPath(); ctx.ellipse(X, Y - 14, 15, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#6b4423"; ctx.fillRect(X - 22, Y - 56, 4, 44); ctx.fillRect(X + 18, Y - 56, 4, 44); ctx.fillStyle = "#a33b2f"; ctx.beginPath(); ctx.moveTo(X - 30, Y - 50); ctx.lineTo(X, Y - 70); ctx.lineTo(X + 30, Y - 50); ctx.fill(); break; }
    case "fence": { ctx.fillStyle = "#8a5a2b"; for (let k = 0; k <= o.len * 2; k++) ctx.fillRect(X + k * 20 - 3, Y - 26, 6, 26); ctx.fillRect(X, Y - 20, o.len * TILE, 4); ctx.fillRect(X, Y - 10, o.len * TILE, 4); break; }
    case "cart": { shadow(30); ctx.fillStyle = "#8a5a2b"; ctx.fillRect(X - 32, Y - 30, 64, 20); ctx.fillStyle = "#e0b25b"; ctx.beginPath(); ctx.arc(X - 10, Y - 32, 10, 0, Math.PI * 2); ctx.arc(X + 8, Y - 34, 12, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.arc(X - 20, Y - 6, 9, 0, Math.PI * 2); ctx.arc(X + 20, Y - 6, 9, 0, Math.PI * 2); ctx.fill(); break; }
    case "ship": {
      const bob = Math.sin(t * 1.4 + o.x) * 4;
      ctx.save(); ctx.translate(X, Y + bob);
      ctx.fillStyle = "#4a2c16"; ctx.beginPath(); ctx.moveTo(-160, -40); ctx.lineTo(160, -40); ctx.lineTo(130, 10); ctx.lineTo(-130, 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#6b4423"; ctx.fillRect(-150, -48, 300, 10);
      for (const mx of [-60, 50]) { ctx.fillStyle = "#3a2516"; ctx.fillRect(mx - 4, -200, 8, 160); ctx.fillStyle = o.black ? "#1c1c1c" : "#f0ead8"; ctx.beginPath(); ctx.moveTo(mx - 60, -190); ctx.quadraticCurveTo(mx, -170 + Math.sin(t * 2) * 6, mx + 60, -190); ctx.lineTo(mx + 54, -80); ctx.quadraticCurveTo(mx, -70, mx - 54, -80); ctx.closePath(); ctx.fill(); }
      if (o.black) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-60, -140, 14, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#111"; ctx.fillRect(-66, -144, 4, 4); ctx.fillRect(-58, -144, 4, 4); }
      ctx.restore(); break;
    }
    case "pod": {
      const s = o.small ? .6 : 1;
      ctx.save(); ctx.translate(X, Y); ctx.scale(s, s);
      ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(0, 0, 70, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5c6f86"; ctx.beginPath(); ctx.ellipse(0, -6, 64, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#8aa0b8"; rr(ctx, -48, -150, 96, 146, 46); ctx.fill();
      const g = ctx.createRadialGradient(0, -78, 4, 0, -78, 50); g.addColorStop(0, "rgba(140,250,255,.95)"); g.addColorStop(1, "rgba(60,120,255,.35)"); ctx.fillStyle = g; rr(ctx, -34, -136, 68, 118, 32); ctx.fill();
      ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -170, 18, 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 8; k++) { const a = t * 1.5 + k * Math.PI / 4; ctx.fillStyle = "#d4af37"; ctx.fillRect(Math.cos(a) * 20 - 3, -170 + Math.sin(a) * 20 - 3, 6, 6); }
      ctx.restore(); break;
    }
    case "console": { shadow(36, 8); ctx.fillStyle = "#2a3a50"; rr(ctx, X - 38, Y - 40, 76, 40, 6); ctx.fill(); ctx.fillStyle = "#4fe3ff"; ctx.fillRect(X - 30, Y - 34, 60 * (.5 + .5 * Math.sin(t * 2 + o.x)), 6); ctx.fillStyle = "#ff4fa3"; ctx.fillRect(X - 30, Y - 22, 20, 6); ctx.fillStyle = "#ffd23f"; ctx.fillRect(X - 4, Y - 22, 10, 6); break; }
    case "shelf": { ctx.fillStyle = "#3a2d23"; ctx.fillRect(X - 38, Y - 70, 76, 70); const cols = ["#a33b2f", "#2f6fa3", "#d9a33a", "#3a8f5a"]; for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { ctx.fillStyle = cols[(k + r) % 4]; ctx.fillRect(X - 34 + k * 10, Y - 66 + r * 22, 8, 18); } break; }
    case "gears": { for (let k = 0; k < 3; k++) { const r = 14 + k * 6, gx = X + k * 26, a = t * (k % 2 ? -1 : 1); ctx.fillStyle = k === 1 ? "#d4af37" : "#9aa7b8"; ctx.beginPath(); for (let i = 0; i < 16; i++) { const aa = a + i * Math.PI / 8, rr2 = i % 2 ? r : r + 5; ctx.lineTo(gx + Math.cos(aa) * rr2, Y - 30 + Math.sin(aa) * rr2); } ctx.fill(); ctx.fillStyle = "#2c3e57"; ctx.beginPath(); ctx.arc(gx, Y - 30, r * .35, 0, Math.PI * 2); ctx.fill(); } break; }
    case "tower": { const h = (o.h || 8) * TILE * .6, w = 3 * TILE; ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(X, Y - 10, w, 14); const g = ctx.createLinearGradient(X, 0, X + w, 0); g.addColorStop(0, "#2a3a7a"); g.addColorStop(1, "#16204a"); ctx.fillStyle = g; ctx.fillRect(X, Y - h, w, h); for (let wy = Y - h + 10; wy < Y - 10; wy += 16) for (let wx = X + 8; wx < X + w - 8; wx += 14) { ctx.fillStyle = (wx * 3 + wy) % 7 < 3 ? "rgba(79,227,255,.75)" : "rgba(255,79,163,.4)"; ctx.fillRect(wx, wy, 8, 8); } ctx.fillStyle = "#ff4fa3"; ctx.fillRect(X, Y - h, w, 4); break; }
    case "megatower": { const h = 360; ctx.fillStyle = "#2b2b3d"; ctx.beginPath(); ctx.moveTo(X - 100, Y); ctx.lineTo(X - 50, Y - h); ctx.lineTo(X + 50, Y - h); ctx.lineTo(X + 100, Y); ctx.fill(); ctx.fillStyle = "#ff2d55"; ctx.shadowColor = "#ff2d55"; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(X, Y - h + 40, 20 + Math.sin(t * 3) * 3, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = "#ff2d55"; ctx.font = "bold 16px system-ui"; ctx.textAlign = "center"; ctx.fillText("MEGA-BOT", X, Y - 30); break; }
    case "spaceport": { ctx.fillStyle = "#30323d"; ctx.beginPath(); ctx.ellipse(X, Y - 20, 120, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4fe3ff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(X, Y - 20, 100, 26, 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = "#e9eef5"; ctx.beginPath(); ctx.moveTo(X - 20, Y - 30); ctx.lineTo(X, Y - 120); ctx.lineTo(X + 20, Y - 30); ctx.fill(); ctx.fillStyle = "#ff8a00"; ctx.beginPath(); ctx.moveTo(X - 14, Y - 30); ctx.lineTo(X, Y - 10 - Math.abs(Math.sin(t * 10)) * 10); ctx.lineTo(X + 14, Y - 30); ctx.fill(); break; }
    case "hologram": { ctx.fillStyle = "#30323d"; ctx.beginPath(); ctx.ellipse(X, Y - 4, 20, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = .55 + Math.sin(t * 6) * .15; ctx.fillStyle = "#4fe3ff"; ctx.beginPath(); ctx.moveTo(X - 18, Y - 6); ctx.lineTo(X - 28, Y - 70); ctx.lineTo(X + 28, Y - 70); ctx.lineTo(X + 18, Y - 6); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = "#0a1a3a"; ctx.font = "bold 13px system-ui"; ctx.textAlign = "center"; ctx.fillText(["go→went", "see→saw", "fly→flew"][Math.floor(t / 2 + o.x) % 3], X, Y - 40); break; }
    case "radiotower": { ctx.strokeStyle = "#c33"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X - 40, Y); ctx.lineTo(X, Y - 300); ctx.lineTo(X + 40, Y); ctx.stroke(); for (let i = 1; i < 9; i++) { const yy = Y - i * 32, dx = 40 * (1 - i / 9.4); ctx.beginPath(); ctx.moveTo(X - dx, yy); ctx.lineTo(X + dx, yy); ctx.stroke(); } ctx.fillStyle = Math.sin(t * 4) > 0 ? "#f33" : "#600"; ctx.beginPath(); ctx.arc(X, Y - 304, 7, 0, Math.PI * 2); ctx.fill(); for (let r = 0; r < 3; r++) { const k = ((t * .7 + r / 3) % 1 + 1) % 1; ctx.strokeStyle = `rgba(255,255,255,${.5 - k * .5})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y - 304, 14 + k * 70, 0, Math.PI * 2); ctx.stroke(); } break; }
    case "lamp-x": break;
    case "tank": { shadow(32, 9); ctx.fillStyle = "#4a5a4f"; rr(ctx, X - 30, Y - 70, 60, 70, 14); ctx.fill(); ctx.fillStyle = `rgba(125,255,106,${.5 + .2 * Math.sin(t * 3 + o.y)})`; rr(ctx, X - 20, Y - 60, 40, 46, 10); ctx.fill(); for (let k = 0; k < 3; k++) { ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.arc(X - 8 + k * 8, Y - 20 - ((t * 20 + k * 13) % 40), 3, 0, Math.PI * 2); ctx.fill(); } break; }
    default: if (!drawCityProp(ctx, o, t, m)) drawProp(ctx, o, t, m); break;
  }
}
