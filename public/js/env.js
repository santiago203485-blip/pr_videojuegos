/* =====================================================================
   LIVING SKY: clock (sunrise, day, sunset, night), the four seasons and
   the weather (rain, storm, snow, fog, sand). One shared clock for every
   map; the player can fix hour/season/weather in Settings.
   ===================================================================== */
import { getSettings } from "./audio.js";

export const DAY_SECONDS = 480;            // one in-game day = 8 real minutes
export const SEASONS = [
  { id: "spring", name: "Primavera", icon: "🌸" },
  { id: "summer", name: "Verano", icon: "☀️" },
  { id: "autumn", name: "Otoño", icon: "🍂" },
  { id: "winter", name: "Invierno", icon: "❄️" },
];
export const WEATHER = {
  clear: { name: "Despejado", icon: "🌤️" }, cloudy: { name: "Nublado", icon: "☁️" }, rain: { name: "Lluvia", icon: "🌧️" },
  storm: { name: "Tormenta", icon: "⛈️" }, snow: { name: "Nieve", icon: "🌨️" }, fog: { name: "Niebla", icon: "🌫️" }, sand: { name: "Tormenta de arena", icon: "🏜️" },
};
/* how likely each weather is, per climate and season */
const CHANCES = {
  temperate: [{ clear: 4, cloudy: 2, rain: 3, fog: 1 }, { clear: 6, cloudy: 1, storm: 2, rain: 1 }, { clear: 3, cloudy: 3, rain: 3, fog: 2 }, { clear: 2, cloudy: 2, snow: 5, fog: 1 }],
  tropical:  [{ clear: 6, cloudy: 2, rain: 2 }, { clear: 7, cloudy: 1, storm: 2 }, { clear: 4, cloudy: 2, rain: 3, storm: 1 }, { clear: 3, cloudy: 2, rain: 3, storm: 2 }],
  desert:    [{ clear: 8, cloudy: 1, sand: 1 }, { clear: 8, sand: 2 }, { clear: 6, cloudy: 1, sand: 3 }, { clear: 5, cloudy: 3, rain: 1, sand: 1 }],
  city:      [{ cloudy: 3, rain: 3, fog: 3, clear: 1 }, { cloudy: 2, storm: 3, fog: 2, rain: 2 }, { fog: 4, rain: 3, cloudy: 2 }, { snow: 5, fog: 3, cloudy: 1 }],
};

/* ---------- the shared clock ---------- */
const KEY = "vq-clock";
let clock = (() => { try { const c = JSON.parse(localStorage.getItem(KEY)); return c && Number.isFinite(c.s) && c.s >= 0 ? c : null; } catch { return null; } })();
if (!clock) {
  const m = new Date().getMonth(); // start in the real season (northern calendar)
  clock = { s: (DAY_SECONDS * ([3, 3, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3][m])) + DAY_SECONDS * (9 / 24) };
}
let saveT = 0;
export function tickClock(dt) { if (!Number.isFinite(dt) || dt < 0) return; clock.s += dt; saveT += dt; if (saveT > 5) { saveT = 0; try { localStorage.setItem(KEY, JSON.stringify(clock)); } catch {} } }
const pick = (tab, r) => { const tot = Object.values(tab).reduce((a, b) => a + b, 0); let x = r * tot; for (const [k, w] of Object.entries(tab)) { x -= w; if (x <= 0) return k; } return "clear"; };
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function envState(climate = "temperate") {
  const S = getSettings();
  const day = clock.s / DAY_SECONDS;
  let hour = (day % 1) * 24;
  if (S.hour && S.hour !== "auto") hour = { dawn: 6.4, day: 12, sunset: 18.4, night: 23 }[S.hour] ?? hour;
  let season = Math.floor(day) % 4;
  if (S.season && S.season !== "auto") season = SEASONS.findIndex(x => x.id === S.season);
  // weather changes every 1/6 of a day (80 s)
  const slot = Math.floor(clock.s / (DAY_SECONDS / 6));
  let weather = pick(CHANCES[climate] ? CHANCES[climate][season] : CHANCES.temperate[season], hash(slot + season * 13));
  if (S.weather && S.weather !== "auto") weather = S.weather;
  if (weather === "snow" && (climate === "desert" || climate === "tropical")) weather = climate === "desert" ? "sand" : "rain";
  if (weather === "sand" && climate !== "desert") weather = "cloudy";
  // 0 = full day … 1 = deep night
  const night = hour < 4.5 || hour >= 21.5 ? 1 : hour < 7 ? 1 - (hour - 4.5) / 2.5 : hour >= 18.5 ? (hour - 18.5) / 3 : 0;
  // golden light strength around sunrise and sunset
  const golden = Math.max(0, 1 - Math.abs(hour - 6.6) / 1.4) * .8 + Math.max(0, 1 - Math.abs(hour - 18.6) / 1.6);
  return { hour, season, seasonId: SEASONS[season].id, weather, night, golden: Math.min(1, golden), climate };
}
export function clockLabel(e) {
  const h = Math.floor(e.hour), m = Math.floor((e.hour % 1) * 60 / 10) * 10;
  const ic = e.night > .6 ? "🌙" : e.golden > .4 ? (e.hour < 12 ? "🌅" : "🌇") : "☀️";
  return `${ic} ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} · ${SEASONS[e.season].icon} ${SEASONS[e.season].name} · ${WEATHER[e.weather].icon}`;
}

/* ---------- particles & screen effects ---------- */
export class Sky {
  constructor() { this.drops = []; this.flakes = []; this.leaves = []; this.flies = []; this.splash = []; this.flash = 0; this.nextBolt = 4; this.wind = 0; this.t = 0; this.clouds = []; }
  update(dt, e, W, H, indoor) {
    this.t += dt;
    this.wind += ((e.weather === "storm" ? 2.2 : e.weather === "sand" ? 3 : .6) * Math.sin(this.t * .3) - this.wind) * dt * .5;
    if (indoor) { this.drops.length = this.flakes.length = this.leaves.length = 0; return; }
    // fewer particles on low graphics quality
    const area = W * H / (1280 * 720) * (this.q === 2 ? .45 : this.q === 1 ? .75 : 1);
    // rain
    const wantDrops = e.weather === "storm" ? 420 : e.weather === "rain" ? 230 : 0;
    while (this.drops.length < wantDrops * area) this.drops.push({ x: Math.random() * W, y: Math.random() * H, v: 900 + Math.random() * 500, l: 12 + Math.random() * 14 });
    if (this.drops.length > wantDrops * area) this.drops.length = Math.floor(wantDrops * area);
    for (const d of this.drops) { d.y += d.v * dt; d.x += this.wind * 120 * dt; if (d.y > H) { if (Math.random() < .35) this.splash.push({ x: d.x, y: H * Math.random(), life: .3 }); d.y = -20; d.x = Math.random() * (W + 200) - 100; } }
    for (const s of this.splash) s.life -= dt; this.splash = this.splash.filter(s => s.life > 0).slice(-120);
    // snow / sand
    const wantFlakes = e.weather === "snow" ? 260 : e.weather === "sand" ? 320 : 0;
    while (this.flakes.length < wantFlakes * area) this.flakes.push({ x: Math.random() * W, y: Math.random() * H, v: 30 + Math.random() * 60, r: 1.2 + Math.random() * 2.8, ph: Math.random() * 6 });
    if (this.flakes.length > wantFlakes * area) this.flakes.length = Math.floor(wantFlakes * area);
    for (const f of this.flakes) { f.y += f.v * dt * (e.weather === "sand" ? .3 : 1); f.x += (Math.sin(this.t + f.ph) * 20 + this.wind * (e.weather === "sand" ? 260 : 40)) * dt; if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } if (f.x > W + 10) f.x = -10; if (f.x < -10) f.x = W + 10; }
    // leaves in autumn, petals in spring
    const wantLeaves = e.climate === "desert" || e.climate === "city" && e.seasonId !== "autumn" ? 0 : e.seasonId === "autumn" ? 34 : e.seasonId === "spring" ? 24 : 0;
    while (this.leaves.length < wantLeaves * area) this.leaves.push({ x: Math.random() * W, y: Math.random() * H - H, v: 25 + Math.random() * 40, a: Math.random() * 6, s: 3 + Math.random() * 4, c: e.seasonId === "autumn" ? ["#e0802a", "#c9472a", "#e8b23a", "#a8542a"][Math.random() * 4 | 0] : ["#ffc3d8", "#ffe1ec", "#fff"][Math.random() * 3 | 0] });
    if (this.leaves.length > wantLeaves * area) this.leaves.length = Math.floor(wantLeaves * area);
    for (const l of this.leaves) { l.y += l.v * dt; l.x += (Math.sin(this.t * 1.3 + l.a) * 30 + this.wind * 60) * dt; l.a += dt * 2; if (l.y > H + 10) { l.y = -10; l.x = Math.random() * W; } }
    // fireflies on summer/spring nights
    const wantFlies = e.night > .5 && (e.seasonId === "summer" || e.seasonId === "spring") && e.climate !== "city" && !["rain", "storm"].includes(e.weather) ? 28 : 0;
    while (this.flies.length < wantFlies) this.flies.push({ x: Math.random() * W, y: Math.random() * H, ph: Math.random() * 6, sp: .5 + Math.random() });
    if (this.flies.length > wantFlies) this.flies.length = wantFlies;
    for (const f of this.flies) { f.x += Math.cos(this.t * f.sp + f.ph) * 20 * dt; f.y += Math.sin(this.t * f.sp * 1.3 + f.ph) * 14 * dt; }
    // lightning
    if (e.weather === "storm") { this.nextBolt -= dt; if (this.nextBolt <= 0) { this.flash = 1; this.nextBolt = 5 + Math.random() * 9; this.bolt = { x: Math.random() * W, seed: Math.random() * 100 }; this.onThunder && this.onThunder(); } }
    this.flash = Math.max(0, this.flash - dt * 2.2);
  }
  /** effects drawn over the world, in screen space */
  draw(ctx, W, H, e, indoor) {
    if (!indoor) {
      // wet look / sand haze
      if (e.weather === "rain" || e.weather === "storm") { ctx.fillStyle = "rgba(30,50,90,.16)"; ctx.fillRect(0, 0, W, H); }
      if (e.weather === "sand") { ctx.fillStyle = "rgba(210,160,80,.28)"; ctx.fillRect(0, 0, W, H); }
      if (e.weather === "fog") { const fc = e.climate === "city" || e.night > .5 ? "150,170,160" : "220,228,235"; const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(${fc},.26)`); g.addColorStop(.5, `rgba(${fc},.06)`); g.addColorStop(1, `rgba(${fc},.22)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        for (let k = 0; k < 4; k++) { const y = (k * H / 3.5 + this.t * 6) % (H + 200) - 100; const fx = W * ((k * .37 + this.t * .01) % 1), R = W * .4; if (this.q === 2) continue; const g2 = ctx.createRadialGradient(fx, y, 10, fx, y, R); g2.addColorStop(0, `rgba(${fc},.16)`); g2.addColorStop(1, `rgba(${fc},0)`); ctx.fillStyle = g2; ctx.fillRect(Math.max(0, fx - R), Math.max(0, y - R), Math.min(W, fx + R) - Math.max(0, fx - R), Math.min(H, y + R) - Math.max(0, y - R)); } }
      if (e.weather === "cloudy" || e.weather === "storm" || e.weather === "rain") { ctx.fillStyle = `rgba(60,70,90,${e.weather === "cloudy" ? .1 : .18})`; ctx.fillRect(0, 0, W, H); }
      // rain streaks
      if (this.drops.length) {
        ctx.strokeStyle = e.night > .5 ? "rgba(170,190,230,.45)" : "rgba(200,215,240,.55)"; ctx.lineWidth = 1.2; ctx.beginPath();
        for (const d of this.drops) { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + this.wind * 4, d.y + d.l); }
        ctx.stroke();
        ctx.strokeStyle = "rgba(220,230,255,.5)"; ctx.lineWidth = 1;
        for (const s of this.splash) { const r = (1 - s.life / .3) * 6 + 1; ctx.globalAlpha = s.life / .3; ctx.beginPath(); ctx.ellipse(s.x, s.y, r, r * .4, 0, 0, Math.PI * 2); ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
      // snow / sand grains
      if (this.flakes.length) {
        ctx.fillStyle = e.weather === "sand" ? "rgba(235,200,140,.75)" : "rgba(255,255,255,.92)";
        ctx.beginPath();
        for (const f of this.flakes) { const r = e.weather === "sand" ? f.r * .6 : f.r; ctx.moveTo(f.x + r, f.y); ctx.arc(f.x, f.y, r, 0, Math.PI * 2); }
        ctx.fill();
      }
      for (const l of this.leaves) { ctx.fillStyle = l.c; ctx.beginPath(); ctx.ellipse(l.x, l.y, l.s, l.s * .5, l.a, 0, Math.PI * 2); ctx.fill(); }
      // fireflies: a soft halo drawn as a bigger faint dot (shadowBlur is very slow)
      for (const f of this.flies) { const a = .5 + .5 * Math.sin(this.t * 3 + f.ph * 5); ctx.fillStyle = `rgba(230,255,120,${a * .18})`; ctx.beginPath(); ctx.arc(f.x, f.y, 7, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = `rgba(230,255,120,${a})`; ctx.beginPath(); ctx.arc(f.x, f.y, 2.2, 0, Math.PI * 2); ctx.fill(); }
      // sunrise / sunset glow
      if (e.golden > .05 && !["rain", "storm", "fog"].includes(e.weather)) {
        const sx = e.hour < 12 ? W * .1 : W * .9;
        const g = ctx.createRadialGradient(sx, -H * .1, 10, sx, -H * .1, Math.max(W, H) * .9);
        g.addColorStop(0, `rgba(255,190,110,${.42 * e.golden})`); g.addColorStop(.45, `rgba(255,120,90,${.16 * e.golden})`); g.addColorStop(1, "rgba(255,120,90,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // god rays (not on medium/low quality)
        if (!this.q) {
        ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = .05 * e.golden;
        for (let k = 0; k < 5; k++) { const a = (e.hour < 12 ? .5 : 2.6) + k * .12 + Math.sin(this.t * .2 + k) * .02; ctx.fillStyle = "#ffd9a0"; ctx.beginPath(); ctx.moveTo(sx, -H * .1); ctx.lineTo(sx + Math.cos(a) * W * 1.4, -H * .1 + Math.sin(a) * W * 1.4); ctx.lineTo(sx + Math.cos(a + .05) * W * 1.4, -H * .1 + Math.sin(a + .05) * W * 1.4); ctx.fill(); }
        ctx.restore();
        }
      }
    }
    // lightning flash
    if (this.flash > 0) {
      if (this.flash > .8 && this.bolt) { ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 3; ctx.beginPath(); let x = this.bolt.x, y = 0; ctx.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (hash(this.bolt.seed + k) - .5) * 80; y += H / 10; ctx.lineTo(x, y); } ctx.stroke(); }
      ctx.fillStyle = `rgba(230,240,255,${this.flash * .55})`; ctx.fillRect(0, 0, W, H);
    }
  }
}

/* ---------- season palettes for grass and leaves ---------- */
export const GRASS = {
  spring: { G: ["#7fd062", "#70c055"], T: ["#53a64a", "#489540"] },
  summer: { G: ["#8cc251", "#7db347"], T: ["#4f9a45", "#448a3c"] },
  autumn: { G: ["#a9b55a", "#9aa64f"], T: ["#7d8a3e", "#717d36"] },
  winter: { G: ["#e9f0f5", "#dde7ef"], T: ["#d2dde6", "#c6d3de"] },
};
export const FOLIAGE = {
  spring: ["#3c9a3f", "#5bb84f", "#7dd067"],
  summer: ["#2f7d32", "#3c9a3f", "#4fae47"],
  autumn: ["#c9572a", "#e08a2a", "#d9b23a"],
  winter: null,
};
