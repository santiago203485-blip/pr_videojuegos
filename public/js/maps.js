/* =====================================================================
   MAPS: built in code with a tiny builder so they are easy to edit.
   Tiles: G grass · T dark grass · D dirt · S sand · W water · R road
          P pavement · C cobblestone · F floor · M metal · X wall (solid)
   Objects (drawn sorted by y): tree, palm, pine, rock, bush, lamp, car,
   barrel, crate, building, hut, fence, column, statue, pyramid, ship,
   pod, hologram, tower, sign. Positions are in tiles.
   ===================================================================== */

import { INTERIORS, OUTDOOR } from "./data/interiors.js";
import { footprint } from "./footprint.js";

export const TILE = 40;
const SOLID_T = new Set(["W", "X"]);

class Builder {
  constructor(w, h, base) {
    this.w = w; this.h = h; this.base = base; this.roads = [];
    this.t = Array.from({ length: h }, () => Array(w).fill(base));
    this.objs = []; this.npcs = {}; this.gates = []; this.enemyZones = []; this.labels = []; this.interact = [];
  }
  fill(x, y, w, h, t) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.t[j] && this.t[j][i] !== undefined) this.t[j][i] = t; return this; }
  disc(cx, cy, r, t, wob = 0, seed = 1) {
    for (let j = Math.floor(cy - r - 2); j <= cy + r + 2; j++) for (let i = Math.floor(cx - r - 2); i <= cx + r + 2; i++) {
      const a = Math.atan2(j - cy, i - cx);
      const rr = r + wob * Math.sin(a * 3 + seed) + wob * 0.5 * Math.cos(a * 5 + seed * 2);
      if ((i - cx) ** 2 + (j - cy) ** 2 <= rr * rr && this.t[j] && this.t[j][i] !== undefined) this.t[j][i] = t;
    }
    return this;
  }
  road(x, y, w, h) { this.roads.push({ x, y, w, h }); return this.fill(x, y, w, h, "R"); }
  border(t = "X") { this.fill(0, 0, this.w, 1, t).fill(0, this.h - 1, this.w, 1, t).fill(0, 0, 1, this.h, t).fill(this.w - 1, 0, 1, this.h, t); return this; }
  obj(type, x, y, o = {}) {
    this.objs.push({ type, x, y, ...o });
    if (o.enter) {
      const R = INTERIORS[o.enter];
      const [dx, dy] = type === "building" ? [x + o.w / 2, y + o.h] : [x, y];
      this.interact.push({ id: "door:" + o.enter, x: dx, y: dy + .25, r: 1.1, label: "Entrar: " + R.name, door: true, needs: R.needs });
    }
    return this;
  }
  line(type, x, y, len, vert, o = {}) { if (vert) for (let k = 0; k < len; k++) this.obj(type, x, y + k, { vert: true, ...o }); else this.obj(type, x, y, { len, ...o }); return this; }
  decal(type, x, y, o = {}) { (this.decals ||= []).push({ type, x, y, ...o }); return this; }
  critter(type, x, y, w, h, n) { (this.critters ||= []).push([type, x, y, w, h, n]); return this; }
  scatter(type, x, y, w, h, n, seed, o = {}) {
    for (let k = 0; k < n; k++) {
      const px = x + rand(seed + k * 2) * w, py = y + rand(seed + k * 2 + 1) * h;
      const tt = this.t[Math.floor(py)] && this.t[Math.floor(py)][Math.floor(px)];
      if (tt === "W" || tt === "X" || tt === "R" || tt === "C" || tt === "D") continue;
      this.objs.push({ type, x: px, y: py, v: rand(seed * 3 + k), ...o });
    }
    return this;
  }
  npc(id, x, y) { this.npcs[id] = [x, y]; return this; }
  done(extra) {
    // keep scattered decoration away from people, doors and the spawn point
    const keep = [...Object.values(this.npcs), ...this.interact.map(i => [i.x, i.y]), extra.spawn];
    this.objs = this.objs.filter(o => o.v === undefined || keep.every(([x, y]) => Math.hypot(o.x - x, o.y - y) > 2));
    // every scattered tree, rock or bush gets its own space: not on top of other things, not in water, not hiding a facade
    const fixed = [];
    for (const o of this.objs) if (o.v === undefined) { const f = footprint(o); for (const r of f ? (Array.isArray(f) ? f : [f]) : []) fixed.push(r); }
    const placed = [], hit = (r, m) => fixed.some(s => r.x < s.x + s.w + m && r.x + r.w > s.x - m && r.y < s.y + s.h + m && r.y + r.h > s.y - m);
    const bigs = this.objs.filter(o => o.type === "building" || o.type === "hut" || o.type === "house" || o.type === "temple" || o.type === "castle" || o.type === "pyramid" || o.type === "tower");
    this.objs = this.objs.filter(o => {
      if (o.v === undefined) return true;
      const t = this.t[Math.floor(o.y)]?.[Math.floor(o.x)];
      if (!t || t === "W" || t === "X") return false;
      const f = footprint(o) || { x: o.x - .3, y: o.y - .3, w: .6, h: .3 };
      if (hit(f, .35)) return false;
      const tc = this.t[Math.floor(f.y + f.h / 2)]?.[Math.floor(f.x + f.w / 2)]; if (tc === "W" || tc === "X") return false;
      if (placed.some(p => Math.hypot(p.x - o.x, p.y - o.y) < (p.type === "flowers" || o.type === "flowers" ? .8 : 1.25))) return false;
      for (const b of bigs) {
        const bx = b.type === "building" || b.type === "tower" ? b.x : b.x - (b.type === "castle" ? 7.5 : b.type === "temple" ? 3.8 : b.type === "pyramid" ? b.s + .5 : 2);
        const bw = b.type === "building" ? b.w : b.type === "tower" ? 3 : (b.x - bx) * 2;
        const by = b.type === "building" ? b.y + b.h : b.y;
        if (o.x > bx - .4 && o.x < bx + bw + .4 && o.y > by - 2.5 && o.y < by + 1.2) return false;
      }
      placed.push(o); return true;
    });
    return { w: this.w, h: this.h, tiles: this.t, objs: this.objs, npcs: this.npcs, gates: this.gates, enemyZones: this.enemyZones, interact: this.interact, critters: this.critters || [], base: this.base, decals: this.decals || [], roads: this.roads.length ? this.roads : null, ...extra }; }
}
function rand(i) { const x = Math.sin(i * 91.17 + 7.3) * 43758.5453; return x - Math.floor(x); }

/* ---------------- CIUDAD Z ---------------- */
// a city grid: 3 avenues x 3 streets, 16 blocks with buildings, parks, a camp and a cemetery
function zombieMap() {
  const b = new Builder(64, 48, "P");
  b.border();
  for (const x of [9, 31, 52]) b.road(x, 1, 3, 46);
  for (const y of [8, 21, 34]) b.road(1, y, 62, 3);
  const PI = Math.PI;
  // ---- north row ----
  b.obj("building", 1.4, 1.5, { w: 7.2, h: 4.3, kind: "school", label: "SCHOOL", door: true, enter: "z_school" });
  b.obj("building", 12.6, 2, { w: 6.4, h: 3.8, kind: "gym", label: "GYM", door: true, enter: "z_gym" });
  b.obj("building", 21.5, 1.4, { w: 8.6, h: 4.4, kind: "library", label: "LIBRARY", door: true, enter: "z_library" });
  b.obj("building", 34.6, 1.3, { w: 9, h: 4.6, kind: "hospital", floors: 3, fh: 50, label: "HOSPITAL", door: true, enter: "z_hospital" });
  b.obj("building", 45.6, 2.2, { w: 5.6, h: 3.6, kind: "pharmacy", label: "PHARMACY", door: true, enter: "z_pharmacy" });
  b.fill(55, 1, 8, 7, "G").obj("billboardz", 59, 5.2).obj("tree", 56.2, 3).obj("tree", 61.6, 3.4).obj("tree", 56.6, 6.6).obj("bench", 61, 7.2);
  b.npc("mia", 7.9, 7.2).npc("principal", 19.9, 6.9).npc("grimm", 28.9, 7.1).npc("vera2", 43.6, 7.1).npc("brutus", 58.5, 9);
  b.obj("kiosk", 20.2, 3.4).obj("ambulance", 37, 9.6, { a: .08, wreck: 1 }).obj("sandbags", 39.1, 7.6, { len: 1.6 });
  // ---- school playground (A2) ----
  b.fill(1, 11, 8, 10, "G");
  b.obj("ironfence", 1.2, 11.4, { len: 2.8 }).obj("ironfence", 5.2, 11.4, { len: 3.4 });
  b.line("ironfence", 8.6, 11.4, 9.2, true);
  b.obj("swing", 3.4, 14.6).obj("slide", 6.6, 15).obj("sandbox", 3.4, 19.4).obj("seesaw", 6.6, 18.8).obj("tree", 1.8, 17).obj("tree", 7.9, 20.2).obj("parklamp", 5, 12.6).obj("bench", 4.6, 20.4);
  // ---- central park (B2) ----
  b.fill(12, 11, 19, 10, "G").fill(21, 11, 2, 10, "P").fill(12, 15, 19, 2, "P");
  b.disc(27.6, 13.4, 1.7, "W", .3, 4);
  b.obj("hedge", 12.4, 11.6, { len: 8.2 }).obj("hedge", 23.4, 11.6, { len: 7.4 }).obj("hedge", 12.4, 20.6, { len: 8.2 }).obj("hedge", 23.4, 20.6, { len: 7.4 });
  b.obj("fountain", 22, 16.6).obj("statue", 16.2, 13.6).obj("flowerbed", 16.2, 19.4, { w: 3, h: 1.2 }).obj("flowerbed", 27.4, 19.4, { w: 3, h: 1.2 });
  b.obj("bench", 18.6, 14.7).obj("bench", 25.4, 14.7).obj("bench", 20.2, 19.2).obj("picnic", 26.6, 17.9).obj("parklamp", 20.4, 15).obj("parklamp", 23.6, 17.4).obj("trash", 24.2, 14.6);
  for (const [x, y] of [[13.4, 13], [14.2, 18.6], [19.4, 12.6], [25, 12.8], [30, 12.6], [30.2, 18.4], [13.3, 16], [24.6, 19.6]]) b.obj("tree", x, y);
  // ---- supermarket + parking (C2) ----
  b.obj("building", 34.6, 11.6, { w: 9, h: 4, kind: "market", label: "SUPERMARKET", door: true, enter: "z_market" });
  b.fill(34, 17, 12, 4, "R").decal("parking", 34.4, 17.2, { w: 11.2, h: 3.6, n: 7 });
  b.obj("car", 36.2, 18.6, { a: -PI / 2, model: "hatch", c: "#8a3a8a", wreck: 1 }).obj("car", 40.6, 18.8, { a: PI / 2, model: "suv", c: "#3a6ea5", drive: true }).obj("car", 43.8, 18.5, { a: -PI / 2 + .2, model: "sedan", c: "#4a4a4a", burnt: true });
  b.obj("scart", 38.4, 16.6).obj("scart", 42.6, 20.4).obj("trash", 44.4, 16.3);
  b.obj("building", 46.6, 11.8, { w: 5, h: 3.6, kind: "house2", wall: "#d8e0e8", roof: "#3a4a6a", label: "HOUSE", door: true, enter: "z_house2" });
  b.obj("hedge", 46.8, 17.2, { len: 1.6 }).obj("hedge", 50.2, 17.2, { len: 1.6 }).obj("flowerbed", 47.6, 16.4, { w: 1.4, h: .6 }).obj("mailbox", 51.2, 16.2).obj("tree", 50.8, 20).obj("tree", 47.2, 20.2);
  // ---- small east park (D2) ----
  b.fill(55, 11, 8, 10, "G");
  b.line("hedge", 55.4, 11.6, 9, true);
  for (const [x, y] of [[57.5, 13], [61.4, 12.6], [60, 16.4], [57, 19.2], [61.6, 19.6]]) b.obj("tree", x, y);
  b.obj("bench", 58.6, 15.2).obj("parklamp", 56.8, 16).obj("picnic", 59.4, 19.6);
  // ---- Parker house (A3) ----
  b.obj("building", 1.8, 24.6, { w: 5.2, h: 3.4, kind: "house", wall: "#efe0c4", roof: "#a0522d", label: "PARKER", door: true, enter: "z_house1" });
  b.obj("hedge", 1.2, 30.6, { len: 2.4 }).obj("hedge", 5.8, 30.6, { len: 2.8 }).obj("flowerbed", 2.6, 29.6, { w: 1.6, h: .8 }).obj("mailbox", 6.6, 29.4).obj("tree", 7.8, 25.6).obj("car", 6.2, 32.6, { a: .05, model: "hatch", c: "#c9a03a", wreck: 2 }).obj("tirestack", 1.8, 33);
  // ---- Hollow Labs (B3) ----
  b.obj("building", 15, 24.6, { w: 13, h: 5.2, kind: "labs", label: "HOLLOW LABS", door: true });
  b.obj("tank", 13.2, 26.6).obj("tank", 13.2, 30.2).obj("tank", 29.8, 26.8);
  b.obj("barrel", 28.6, 30.6, { toxic: true }).obj("barrel", 29.4, 31.2, { toxic: true }).obj("barrel", 30.2, 30.4, { toxic: true });
  b.obj("barrier", 17.4, 33.4).obj("barrier", 25.8, 33.4).obj("cone", 19.6, 33.2).obj("cone", 23.6, 33.2).obj("debris", 22.6, 32.4);
  b.npc("max2", 14.6, 32.2).npc("vera3", 18.2, 31.6).npc("hollow", 25.2, 31.6);
  // ---- Radio Z (C3) ----
  b.obj("building", 35, 24.8, { w: 6.4, h: 3.8, kind: "radio", label: "RADIO Z", door: true, enter: "z_radio" });
  b.obj("radiotower", 49.4, 30.4).obj("dumpster", 43.6, 26.4).obj("car", 44, 32.6, { a: 0, model: "bus", wreck: 1 }).obj("busstop", 37.6, 33.3);
  b.npc("echo", 40.6, 30.2);
  // ---- police (D3) ----
  b.obj("building", 55.6, 24.8, { w: 6.6, h: 3.8, kind: "police", label: "POLICE", door: true, enter: "z_police" });
  b.obj("car", 59.6, 31.6, { a: PI, model: "police", drive: true }).obj("car", 56.4, 31.4, { a: -PI / 2 + .1, model: "police", wreck: 2 }).obj("barrier", 60.6, 29.6).obj("cone", 55.6, 33.4).obj("cone", 62.2, 33.4);
  // ---- shelter (A4) ----
  b.obj("building", 1.4, 37.6, { w: 6.8, h: 4, kind: "shelter", label: "REFUGIO", door: true, enter: "z_refugio" });
  b.obj("sandbags", 2.4, 43.4, { len: 2 }).obj("sandbags", 7.4, 46.2, { len: 2 }).obj("barrel", 1.8, 46).obj("fire", 4.6, 45.6).obj("crate", 7.8, 43.4);
  b.npc("vera", 7.4, 42.9);
  b.obj("car", 10.4, 45.3, { a: -PI / 2, model: "sedan", c: "#c0392b", drive: true });
  // ---- survivor camp + cemetery (B4) ----
  b.obj("tent", 14, 39.6).obj("tent", 18.2, 40.2).obj("tent", 14.6, 43.6).obj("fire", 17, 44.4).obj("crate", 19.6, 43.4).obj("crate", 20.2, 44).obj("barrel", 12.8, 46).obj("sandbags", 17.4, 46.4, { len: 3 });
  b.npc("max", 13.6, 45.6);
  b.fill(22, 37, 9, 10, "T");
  b.obj("ironfence", 22.2, 37.6, { len: 8.6 }).obj("ironfence", 22.2, 46.6, { len: 3.4 }).obj("ironfence", 27.6, 46.6, { len: 3.2 });
  b.line("ironfence", 22.2, 37.6, 9, true).line("ironfence", 30.8, 37.6, 9, true);
  for (let k = 0; k < 8; k++) b.obj("tombstone", 23.8 + (k % 4) * 1.9, 39.6 + Math.floor(k / 4) * 2.6);
  b.obj("deadtree", 23, 45).obj("deadtree", 29.8, 44.6).obj("deadtree", 26.6, 39);
  // ---- pond park (C4) ----
  b.fill(34, 37, 18, 10, "G").disc(42, 42, 2.6, "W", .4, 2);
  b.obj("hedge", 34.4, 37.6, { len: 7 }).obj("hedge", 44.6, 37.6, { len: 7 });
  for (const [x, y] of [[35.4, 39.4], [36, 45.6], [48.6, 39.2], [50.6, 42], [49, 46], [38.4, 46.4]]) b.obj("pine", x, y);
  for (const [x, y] of [[46.4, 44.2], [36.6, 42.6]]) b.obj("tree", x, y);
  b.obj("bench", 39, 39.6).obj("bench", 45.6, 40.4).obj("picnic", 46.4, 46.4).obj("parklamp", 43, 38.8).obj("flowerbed", 42.4, 46.6, { w: 2.4, h: .8 });
  // ---- lot (D4) ----
  b.fill(55, 37, 8, 10, "R").decal("parking", 55.4, 37.4, { w: 7.2, h: 3.2, n: 4 });
  b.obj("car", 56.4, 39, { a: PI / 2, model: "pickup", c: "#6a8a5a", wreck: 2 }).obj("car", 60.2, 39.2, { a: -PI / 2, model: "van", c: "#e8e4d8", wreck: 1 }).obj("dumpster", 57.2, 45.6).obj("tirestack", 61.6, 45.8).obj("billboardz", 60.4, 44.2, { text: "STAY INSIDE", sub: "Radio Z · 99.1" });
  // ---- streets: wrecks, lamps, hydrants ----
  b.obj("car", 24, 9.4, { a: .15, model: "sedan", c: "#5a7a9a", wreck: 1 }).obj("car", 32.4, 15.6, { a: 1.42, model: "van", c: "#9a9a8a", wreck: 2 }).obj("car", 47, 22.4, { a: -.2, model: "sedan", burnt: true });
  b.obj("car", 10.6, 28.4, { a: 1.66, model: "taxi", wreck: 1 }).obj("car", 26, 35.6, { a: 3.0, model: "pickup", c: "#a84a2a", wreck: 2 }).obj("car", 53.4, 41, { a: 1.5, model: "sedan", c: "#2a6a6a", wreck: 1 }).obj("car", 57.2, 9.7, { a: .05, model: "police", wreck: 1 }).obj("car", 4.4, 22.4, { a: .1, model: "hatch", c: "#3a8a5a", wreck: 1 });
  for (const [x, y, f] of [[8.4, 7.4, 1], [12.2, 11.3], [30.4, 7.4, 1], [51.4, 7.4, 1], [8.4, 20.4, 1], [30.4, 23.8, 1], [51.4, 24], [12.6, 33.4], [34.4, 36.6, 1], [55.4, 33.6], [8.4, 36.6, 1], [12.6, 46.4], [51.4, 46.4, 1], [20, 10.9, 1]]) b.obj("streetlamp", x, y, { flip: f ? 1 : 0 });
  b.obj("trafficlight", 12.4, 7.6).obj("trafficlight", 34.4, 7.6).obj("trafficlight", 51.6, 20.6).obj("trafficlight", 30.6, 37.4);
  b.obj("hydrant", 8.4, 33.6).obj("hydrant", 30.75, 20.95).obj("hydrant", 55.2, 24.5).obj("trash", 12.3, 20.95).obj("trash", 51.4, 33.6).obj("phonebooth", 34.7, 46.3).obj("mailbox", 21.4, 46.3);
  b.obj("puddle", 26, 22.6).obj("puddle", 53, 30).obj("debris", 33, 27).obj("debris", 6, 35.2).obj("cone", 31.6, 26).obj("cone", 32.2, 26.6);
  // animals
  b.critter("crow", 2, 2, 60, 44, 7).critter("rat", 1, 8, 60, 3, 3).critter("rat", 22, 34, 20, 3, 2).critter("cat", 2, 24, 7, 8, 1).critter("bird", 13, 11, 17, 9, 3);
  // where zombies roam: [x, y, w, h, chapter]
  b.enemyZones = [[1, 11, 8, 10, 0], [12, 11, 19, 10, 0], [34, 16, 18, 5, 0], [34, 24, 18, 10, 0], [22, 37, 9, 10, 0], [55, 37, 8, 10, 0]];
  return b.done({ name: "Ciudad Z", spawn: [10.5, 42], dark: true, music: "zombie", enemy: "zombie", climate: "city" });
}

/* ---------------- LAB ---------------- */
function labMap() {
  const b = new Builder(24, 18, "F");
  b.border().fill(0, 0, 24, 3, "X");
  b.obj("pod", 12, 6.2);
  b.obj("console", 8, 3.6).obj("console", 16, 3.6).obj("shelf", 2, 3.4).obj("shelf", 20.5, 3.4).obj("crate", 3, 14).obj("crate", 3.8, 14.5).obj("plant", 21, 14.5).obj("plant", 2, 9).obj("gears", 18, 11);
  b.npc("tico", 10, 8.5);
  b.interact.push({ id: "pod", x: 12, y: 6.4, r: 2.2, label: "Máquina del Tiempo" });
  return b.done({ name: "Laboratorio", spawn: [12, 13], music: "time", wallColor: "#22324a", indoor: true });
}

/* ---------------- PIRATES ---------------- */
function piratesMap() {
  const b = new Builder(56, 42, "W");
  b.disc(24, 21, 15, "S", 1.6, 3).disc(24, 21, 12, "G", 1.8, 5).disc(22, 18, 6, "T", 1.2, 9);
  b.disc(46, 10, 6, "S", 1, 7).disc(46, 10, 4, "G", .8, 2);
  b.fill(36, 9, 6, 2, "D"); // bridge to the small island
  b.fill(24, 31, 2, 7, "D"); // dock
  b.fill(47, 14, 3, 3, "D"); // plank to the black ship
  b.fill(10, 20, 26, 2, "D").fill(24, 10, 2, 22, "D");
  b.obj("ship", 26, 39.5).obj("ship", 49, 18, { black: true });
  b.obj("hut", 13, 15, { label: "TAVERN", enter: "p_tavern" }).obj("hut", 29, 14, { label: "MAPS", enter: "p_maps" }).obj("hut", 15, 24, { enter: "p_hut1" }).obj("hut", 31, 25, { enter: "p_hut2" });
  b.obj("lighthouse", 12, 26.4, { enter: "p_lighthouse" }).obj("stall", 21, 15.6, { c: "#2a6fa5", goods: ["#9ac8e8", "#e0502a", "#f2c14e"] }).obj("stall", 34.5, 21.6, { c: "#c33", goods: ["#e33", "#fc3", "#3a6"] });
  b.obj("boat", 6, 31, { sail: 1 }).obj("boat", 40, 35).obj("boat", 33, 5, { sail: 1 }).obj("fire", 19.5, 27.6);
  b.interact.push({ id: "door:p_cabin", x: 48.5, y: 16.3, r: 1.3, label: "Subir al barco: " + INTERIORS.p_cabin.name, door: true, needs: "llave_capitan" });
  b.obj("barrel", 26.6, 31).obj("barrel", 27.2, 31.6).obj("crate", 22.5, 30.6).obj("lamp", 23.4, 33).obj("chest", 46, 9.2).obj("pod", 20, 27.2, { small: true });
  b.scatter("palm", 10, 8, 28, 26, 40, 71).scatter("rock", 8, 6, 32, 30, 10, 77).scatter("palm", 42, 6, 8, 8, 6, 79);
  b.npc("finn", 25, 30).npc("marina", 30.5, 17.6).npc("blackbeard", 46, 12.6);
  b.interact.push({ id: "pod", x: 20, y: 27.4, r: 1.8, label: "Volver a la máquina" });
  b.critter("gull", 0, 0, 56, 42, 8).critter("crab", 12, 30, 24, 4, 4).critter("crab", 9, 10, 4, 20, 2).critter("fish", 2, 2, 52, 38, 10).critter("butterfly", 14, 12, 18, 14, 3);
  b.enemyZones = [[14, 12, 20, 16, 0]];
  return b.done({ name: "Isla Tortuga · 1715", spawn: [21, 29], music: "time", enemy: "pirate", water: "#1e8fd0", climate: "tropical" });
}

/* ---------------- EGYPT ---------------- */
function egyptMap() {
  const b = new Builder(56, 42, "S");
  b.border("X");
  b.fill(6, 1, 5, 40, "W").fill(4, 1, 2, 40, "G").fill(11, 1, 2, 40, "G");
  b.fill(6, 19, 5, 2, "D"); // bridge
  b.fill(11, 19, 40, 2, "D").fill(27, 6, 2, 30, "D");
  b.obj("pyramid", 44, 12, { s: 9, enter: "e_tomb" }).obj("pyramid", 49, 30, { s: 6 }).obj("sphinx", 40, 22);
  b.obj("temple", 27, 4, { enter: "e_temple" }).obj("house", 17, 14, { enter: "e_house1" }).obj("house", 21, 14, { enter: "e_house2" }).obj("house", 17, 24).obj("house", 21, 24).obj("obelisk", 25, 21).obj("obelisk", 31, 21);
  b.obj("stall", 31, 16.6, { c: "#3b6fb0", goods: ["#e8b23a", "#c9572a", "#7a3a8a"] }).obj("stall", 35.5, 16.6, { c: "#c9a04a", goods: ["#fff", "#e33", "#3a6"] }).obj("tentd", 34, 29, { c: "#a83a2a" }).obj("tentd", 38, 33, { c: "#c9a04a" }).obj("fire", 36, 31.4);
  b.obj("boat", 8.5, 9, { sail: 1 }).obj("boat", 8, 33, { sail: 1 }).obj("well", 24, 30);
  b.obj("pod", 15, 20, { small: true });
  b.scatter("palm", 3.5, 2, 2, 38, 10, 81).scatter("palm", 11.5, 2, 2, 38, 10, 83).scatter("rock", 14, 2, 38, 38, 14, 87).scatter("cactus", 30, 26, 20, 14, 8, 89);
  b.npc("ani", 19.5, 17.5).npc("nefi", 28, 9.6).npc("sphinx", 38, 25.5);
  b.interact.push({ id: "pod", x: 15, y: 20.2, r: 1.8, label: "Volver a la máquina" });
  b.critter("camel", 13, 27, 6, 10, 2).critter("camel", 30, 24, 8, 4, 1).critter("bird", 0, 0, 56, 42, 4).critter("fish", 6, 2, 4, 38, 6).critter("butterfly", 3.5, 2, 2, 38, 2);
  b.enemyZones = [[14, 26, 24, 12, 0], [34, 4, 18, 14, 0]];
  return b.done({ name: "Tebas · 1250 a.C.", spawn: [15, 22], music: "time", enemy: "mummy", water: "#2a7f86", climate: "desert" });
}

/* ---------------- MEDIEVAL ---------------- */
function medievalMap() {
  const b = new Builder(56, 42, "G");
  b.border("X");
  b.fill(4, 19, 48, 3, "C").fill(26, 4, 3, 34, "C");
  b.disc(12, 32, 5, "W", .8, 4).disc(44, 34, 3.5, "W", .6, 8);
  b.fill(36, 2, 16, 12, "C");
  b.obj("castle", 44, 8, { enter: "m_castle" }).obj("house", 16, 13, { label: "BAKERY", enter: "m_bakery" }).obj("house", 20.5, 13, { enter: "m_house1" }).obj("house", 16, 25, { enter: "m_house2" }).obj("house", 21, 25, { label: "SMITHY", enter: "m_smithy" }).obj("well", 27.5, 17.4).obj("fence", 32.4, 16.4, { len: 3 }).obj("cart", 33, 23).obj("pod", 8, 20.6, { small: true });
  b.obj("wtower", 9, 14, { enter: "m_tower" }).obj("windmill", 37, 30).obj("haystack", 40.6, 30.4).obj("haystack", 41.4, 32.4).obj("scarecrow", 45, 29.6).obj("fence", 33, 35, { len: 8 }).obj("stall", 31.5, 17.6, { c: "#3a7a3a", goods: ["#e33", "#d9a04a", "#f2c14e"] }).obj("sign", 24, 18.2, { text: "OAK VILLAGE" }).obj("boat", 12, 32);
  b.scatter("pine", 2, 2, 20, 10, 22, 91).scatter("tree", 2, 26, 22, 14, 14, 93).scatter("tree", 46, 26, 8, 14, 6, 95).scatter("bush", 4, 4, 48, 34, 12, 97).scatter("flowers", 4, 4, 48, 34, 16, 99);
  b.npc("robin", 25.5, 22.6).npc("greta", 17.5, 16.4).npc("blackknight", 44, 15.6);
  b.interact.push({ id: "pod", x: 8, y: 20.8, r: 1.8, label: "Volver a la máquina" });
  b.critter("sheep", 33, 31, 9, 3.4, 5).critter("chicken", 13, 15, 10, 9, 4).critter("bird", 0, 0, 56, 42, 5).critter("butterfly", 4, 22, 30, 16, 4).critter("fish", 8, 28, 8, 8, 3).critter("cat", 14, 14, 10, 12, 1);
  b.enemyZones = [[30, 24, 20, 14, 0], [4, 24, 20, 14, 0]];
  return b.done({ name: "Aldea del Roble · 1350", spawn: [9, 23], music: "time", enemy: "bandit", water: "#2f6f8f", climate: "temperate" });
}

/* ---------------- FUTURE ---------------- */
function futureMap() {
  const b = new Builder(56, 42, "M");
  b.border("X");
  b.road(1, 19, 54, 3).road(26, 1, 3, 40).road(1, 33, 54, 2);
  b.disc(42, 30, 4, "W", .5, 2);
  for (const [x, y, f, c, tr] of [[5, 6.4, 6, "#2a3a7a", "#ff4fa3"], [13.6, 4.4, 8, "#3a2a6a", "#4fe3ff"], [37.2, 5.4, 9, "#1f3a5a", "#7dff6a"], [46, 4.4, 7, "#3a2a6a", "#ff4fa3"], [7, 26.6, 5, "#2a3a7a", "#4fe3ff"], [17.4, 26.6, 7, "#1f3a5a", "#ff4fa3"]]) b.obj("building", x, y, { w: 3.4, h: 1.8, kind: "sky", floors: f, wall: c, roof: "#16204a", trim: tr });
  b.obj("building", 30, 10, { w: 6, h: 5, kind: "neon", floors: 3, fh: 50, roof: "#2a2350", wall: "#9ec9ef", trim: "#4fe3ff", label: "NOVA LAB", door: true, enter: "f_novalab" });
  b.obj("building", 31, 25, { w: 4, h: 3, kind: "neon", floors: 1, fh: 70, roof: "#1a1640", wall: "#6a7398", trim: "#ffd23f", label: "VAULT", door: true, enter: "f_vault" });
  b.obj("building", 2, 12, { w: 6, h: 4, kind: "neon", floors: 3, fh: 48, roof: "#30285a", wall: "#b9b0e8", trim: "#ff4fa3", label: "APARTMENTS", door: true, enter: "f_apartment" });
  b.obj("building", 10, 12, { w: 5, h: 4, kind: "neon", floors: 2, fh: 54, roof: "#3a1640", wall: "#e8a9cc", trim: "#ffd23f", label: "ROBO SHOP", door: true, enter: "f_shop" });
  b.obj("spaceport", 44, 14).obj("megatower", 48, 38).obj("hologram", 22, 16).obj("hologram", 38, 26.5).obj("pod", 24, 23.5, { small: true }).obj("billboard", 20, 10).obj("billboard", 41, 23).obj("fountain", 15, 24);
  b.scatter("neontree", 2, 2, 52, 38, 18, 101);
  b.obj("car", 30.6, 23.4, { a: 0, model: "hover", c: "#c9d3ff", drive: true }).obj("car", 22, 30.6, { a: Math.PI, model: "hover", c: "#ffb3e0" }).obj("car", 41, 36.6, { a: 0, model: "hover", c: "#b3ffe0" });
  b.npc("nova", 35.6, 16.4).npc("zed", 44, 18.2).npc("megabot", 53, 39.5);
  b.interact.push({ id: "pod", x: 24, y: 23.7, r: 1.8, label: "Volver a la máquina" });
  b.critter("flycar", 0, 3, 56, 36, 6).critter("robodog", 2, 23, 22, 9, 2).critter("robodog", 32, 2, 20, 16, 1).critter("fish", 39, 27, 6, 6, 2);
  b.enemyZones = [[2, 23, 22, 9, 0], [32, 23, 20, 9, 0]];
  return b.done({ name: "Neo City · 3025", spawn: [24, 26], music: "time", enemy: "robot", water: "#2a8fbf", climate: "temperate", neon: true });
}

/* ---------------- INTERIORS ---------------- */
const OPEN_LABEL = { fridge: "Abrir la nevera", cupboard: "Abrir el armario", locker: "Abrir el casillero", desk: "Revisar el escritorio", cabinet: "Abrir el botiquín", weaponrack: "Revisar el armero", chest: "Abrir el cofre", crate: "Abrir la caja", barrel: "Mirar en el barril", jar: "Mirar en la vasija", sarcophagus: "Abrir el sarcófago", vending: "Usar la máquina" };
const WALL_PROPS = new Set(["window", "painting", "poster", "board", "hiero", "banner", "flag", "stars", "tools", "net", "torch", "fireplace", "hoop", "robotarm", "statueg"]);
function interiorMap(id) {
  const R = INTERIORS[id];
  const b = new Builder(R.w, R.h, "F");
  b.fill(0, 0, R.w, 2, "X").fill(0, 0, 1, R.h, "X").fill(R.w - 1, 0, 1, R.h, "X").fill(0, R.h - 1, R.w, 1, "X");
  for (const [type, x, y, o] of R.furn) b.obj(type, x, y, { ...(o || {}), wall: WALL_PROPS.has(type) || undefined });
  addContainers(b, R.box);
  b.interact.push({ id: "exit", x: R.w / 2, y: R.h - 1.15, r: 1.3, label: "Salir", door: true });
  return b.done({ name: R.name, spawn: [R.w / 2, R.h - 2], interior: true, style: R.style, dark: false, dim: R.dark || 0, indoor: true });
}
function addContainers(b, list) {
  for (const c of list || []) {
    b.obj(c.type, c.x, c.y, { container: c.id });
    b.interact.push({ id: "loot:" + c.id, x: c.x, y: c.y + .2, r: .9, label: OPEN_LABEL[c.type] || "Revisar", loot: c.id });
  }
}

const BUILDERS = { zombie: zombieMap, lab: labMap, pirates: piratesMap, egypt: egyptMap, medieval: medievalMap, future: futureMap };
const cache = {};
export function getMap(id) {
  if (!cache[id]) {
    let m;
    if (id.startsWith("in:")) m = interiorMap(id.slice(3));
    else { const b0 = BUILDERS[id]; m = b0(); }
    if (OUTDOOR[id]) { const tmp = new Builder(1, 1, "F"); addContainers(tmp, OUTDOOR[id]); m.objs.push(...tmp.objs); m.interact.push(...tmp.interact); }
    m.id = id;
    m.solid = m.tiles.map(r => r.map(t => SOLID_T.has(t)));
    cache[id] = m;
  }
  return cache[id];
}
export const interiorOf = id => INTERIORS[id];
// NPCs that appear in several places on the same map (Dr. Vera follows you)
export const NPC_ALIAS = { vera2: "vera", vera3: "vera", max2: "max" };
