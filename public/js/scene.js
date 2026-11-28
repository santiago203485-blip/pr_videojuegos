/* =====================================================================
   Menu scenes: the animated backgrounds of the login screen and the
   world cards. Same characters as the game (TICO, the Olvidados, the
   heroes of each world), painted with depth: sky, stars, glow, fog,
   parallax skyline and soft light.
   ===================================================================== */
import { drawChar } from "./gfx.js";

const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function stars(ctx, x0, w, h, t, n, seed = 0) {
  for (let i = 0; i < n; i++) {
    const a = .25 + .75 * Math.abs(Math.sin(t * (0.6 + rnd(i + seed) * 1.6) + i));
    ctx.fillStyle = `rgba(255,255,255,${(a * (.35 + rnd(i + seed + 9) * .65)).toFixed(3)})`;
    const s = rnd(i + seed + 3) < .12 ? 2.2 : 1.3;
    ctx.fillRect(x0 + rnd(i + seed + 1) * w, rnd(i + seed + 2) * h * .62, s, s);
  }
}
function glow(ctx, x, y, r, color, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace("A", a)); g.addColorStop(1, color.replace("A", 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function skylineLayer(ctx, x0, w, base, h, color, seed, minW, maxW, lit, t) {
  let x = x0 - 20;
  ctx.fillStyle = color;
  const wins = [];
  while (x < x0 + w + 20) {
    const bw = minW + rnd(seed + x * .37) * (maxW - minW), bh = h * (.35 + rnd(seed + x * .71) * .65);
    ctx.fillRect(x, base - bh, bw, bh);
    if (rnd(seed + x) < .25) ctx.fillRect(x + bw * .4, base - bh - 14, 3, 14);
    if (lit) for (let yy = base - bh + 8; yy < base - 10; yy += 12) for (let xx = x + 5; xx < x + bw - 6; xx += 9) if (rnd(xx * 3.1 + yy * 7.7 + seed) < lit) wins.push([xx, yy]);
    x += bw + 2;
  }
  for (const [xx, yy] of wins) { const f = rnd(xx + yy) < .1 ? .4 + .6 * Math.abs(Math.sin(t * 2 + xx)) : 1; ctx.fillStyle = `rgba(255,214,120,${(.55 * f).toFixed(2)})`; ctx.fillRect(xx, yy, 4, 5); }
}
/** the swirling time portal */
function portal(ctx, x, y, r, t) {
  glow(ctx, x, y, r * 2.4, "rgba(80,170,255,A)", .35);
  for (let k = 0; k < 7; k++) {
    const rr = r * (1 - k * .12), a = t * (k % 2 ? -1.2 : 1.6) + k;
    ctx.strokeStyle = `hsla(${200 + k * 12},100%,${62 + k * 4}%,${.75 - k * .07})`; ctx.lineWidth = Math.max(1.5, r * .07);
    ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 1.12, 0, a, a + Math.PI * 1.45); ctx.stroke();
  }
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * .7); g.addColorStop(0, "rgba(230,250,255,.95)"); g.addColorStop(.5, "rgba(120,200,255,.5)"); g.addColorStop(1, "rgba(60,120,255,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r * .7, r * .78, 0, 0, Math.PI * 2); ctx.fill();
  // golden gear ring
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * .25); ctx.strokeStyle = "rgba(255,210,63,.85)"; ctx.lineWidth = Math.max(2, r * .05);
  ctx.beginPath(); ctx.ellipse(0, 0, r * 1.12, r * 1.25, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "rgba(255,210,63,.9)";
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; ctx.save(); ctx.translate(Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.25); ctx.rotate(a); ctx.fillRect(-r * .04, -r * .04, r * .08, r * .08); ctx.restore(); }
  ctx.restore();
}
function sparks(ctx, x0, w, h, t, color, n, seed) {
  for (let i = 0; i < n; i++) {
    const sp = .15 + rnd(i + seed) * .35, ph = (t * sp + rnd(i + seed + 5)) % 1;
    const x = x0 + rnd(i + seed + 1) * w + Math.sin(t + i) * 12, y = h * (1 - ph);
    ctx.globalAlpha = Math.sin(ph * Math.PI) * .8; ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, 1.2 + rnd(i + seed + 2) * 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function fogBand(ctx, x0, w, y, h, t, color, a = .5) {
  for (let k = 0; k < 5; k++) {
    const x = x0 + ((k * .27 + t * .015 * (k % 2 ? 1 : -1)) % 1 + 1) % 1 * w;
    glow(ctx, x, y + Math.sin(t * .5 + k) * 6, h * (1 + (k % 3) * .3), color, a);
  }
}

/** left: the lab and the time portal with TICO · right: Ciudad Z at night with the Olvidados */
export function paintHero(ctx, W, H, t, opts = {}) {
  const split = opts.split ?? .5, half = W * split;
  // ----- left: time lab -----
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(half + H * .08, 0); ctx.lineTo(half - H * .08, H); ctx.lineTo(0, H); ctx.clip();
  let g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0a1230"); g.addColorStop(.6, "#1a2a5e"); g.addColorStop(1, "#24356e"); ctx.fillStyle = g; ctx.fillRect(0, 0, half + H * .1, H);
  stars(ctx, 0, half, H, t, 70, 1);
  glow(ctx, half * .3, H * .2, H * .5, "rgba(123,92,255,A)", .25);
  // floor with grid
  const fy = H * .8;
  g = ctx.createLinearGradient(0, fy, 0, H); g.addColorStop(0, "#1c2b58"); g.addColorStop(1, "#0b1330"); ctx.fillStyle = g; ctx.fillRect(0, fy, half + H * .1, H - fy);
  ctx.strokeStyle = "rgba(79,184,255,.18)"; ctx.lineWidth = 1;
  for (let i = -10; i < 20; i++) { ctx.beginPath(); ctx.moveTo(half * .5 + i * 40, fy); ctx.lineTo(half * .5 + i * 120 - 400 * 0, H); ctx.stroke(); }
  for (let k = 1; k < 6; k++) { const yy = fy + (H - fy) * (k / 6) ** 1.6; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(half + H * .1, yy); ctx.stroke(); }
  const side = W > 900 ? (W - 470) / 2 : half, px = Math.max(side * .5, 70), py = H * .5, pr = Math.min(side * .34, H * .2, 170);
  portal(ctx, px, py, pr, t);
  // TICO floating in front of the portal
  glow(ctx, px, fy, pr * .9, "rgba(79,227,255,A)", .25);
  drawChar(ctx, "tico", px + pr * .1, fy - 10 + Math.sin(t * 2) * 6, { s: Math.max(1.6, H / 300), t });
  sparks(ctx, 0, half, H, t, "#ffd23f", 18, 3);
  ctx.restore();

  // ----- right: Ciudad Z -----
  ctx.save(); ctx.beginPath(); ctx.moveTo(half + H * .08, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(half - H * .08, H); ctx.clip();
  const x0 = half - H * .1, w2 = W - x0;
  g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#050b12"); g.addColorStop(.55, "#0f2a22"); g.addColorStop(1, "#1d3a24"); ctx.fillStyle = g; ctx.fillRect(x0, 0, w2, H);
  stars(ctx, x0, w2, H, t, 60, 40);
  const mx = x0 + w2 * .78, my = H * .2;
  glow(ctx, mx, my, H * .3, "rgba(200,255,170,A)", .28);
  ctx.fillStyle = "#e4f5c8"; ctx.beginPath(); ctx.arc(mx, my, H * .055, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c8dfa6"; ctx.beginPath(); ctx.arc(mx - H * .015, my - H * .01, H * .012, 0, Math.PI * 2); ctx.arc(mx + H * .02, my + H * .015, H * .008, 0, Math.PI * 2); ctx.fill();
  const base = H * .8;
  skylineLayer(ctx, x0 - (t * 3) % 40, w2 + 40, base, H * .42, "#0d1c1a", 7, 40, 90, .08, t);
  fogBand(ctx, x0, w2, base - H * .1, H * .22, t, "rgba(125,255,106,A)", .35);
  skylineLayer(ctx, x0, w2, base, H * .28, "#08120f", 19, 30, 70, .14, t);
  g = ctx.createLinearGradient(0, base, 0, H); g.addColorStop(0, "#1a2a1c"); g.addColorStop(1, "#0a120b"); ctx.fillStyle = g; ctx.fillRect(x0, base, w2, H - base);
  ctx.fillStyle = "#2a2f33"; ctx.fillRect(x0, base + H * .05, w2, H * .05);
  ctx.fillStyle = "rgba(255,210,63,.5)"; for (let x = x0 + ((t * 0) % 60); x < W; x += 60) ctx.fillRect(x, base + H * .072, 26, 3);
  // the Olvidados shambling
  const zs = opts.zombies ?? 4, s = Math.max(1.5, H / 330);
  for (let i = 0; i < zs; i++) {
    const sp = .018 + rnd(i + 70) * .012;
    const k = ((rnd(i + 80) - t * sp) % 1 + 1) % 1;
    const x = x0 + w2 * (.12 + k * .95);
    drawChar(ctx, "zombie", x, base + H * .07 + (i % 2) * H * .025, { s: s * (i % 2 ? .92 : 1), t: t + i * 1.7, walk: true, face: -1 });
  }
  fogBand(ctx, x0, w2, H * .96, H * .2, t * 1.3, "rgba(160,255,140,A)");
  sparks(ctx, x0, w2, H, t + 3, "rgba(170,255,140,.9)", 14, 50);
  ctx.restore();

  // glowing seam between both worlds
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const sg = ctx.createLinearGradient(half - 40, 0, half + 40, 0); sg.addColorStop(0, "rgba(79,184,255,0)"); sg.addColorStop(.5, `rgba(255,220,120,${(.35 + .15 * Math.sin(t * 2)).toFixed(2)})`); sg.addColorStop(1, "rgba(142,224,90,0)");
  ctx.strokeStyle = sg; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(half + H * .08, 0); ctx.lineTo(half - H * .08, H); ctx.stroke();
  ctx.restore();
  // vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.55)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

/** world card art for the home screen, animated */
export function paintCard(ctx, W, H, t, world) {
  if (world === "time") {
    let g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0a1230"); g.addColorStop(1, "#22346c"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    stars(ctx, 0, W, H, t, 40, 11);
    const fy = H * .86;
    g = ctx.createLinearGradient(0, fy, 0, H); g.addColorStop(0, "#1c2b58"); g.addColorStop(1, "#0b1330"); ctx.fillStyle = g; ctx.fillRect(0, fy, W, H - fy);
    portal(ctx, W * .78, H * .46, H * .3, t);
    drawChar(ctx, "tico", W * .14, H * .74 + Math.sin(t * 2) * 4, { s: 1.5, t });
    drawChar(ctx, "robin", W * .32, H * .98, { s: 1.45, t: t + 4 });
    drawChar(ctx, "blackbeard", W * .44, H * .96, { s: 1.1, t: t + 2 });
    drawChar(ctx, "pharaoh", W * .56, H * .96, { s: 1.05, t: t + 3 });
    drawChar(ctx, "nova", W * .66, H * 1.02, { s: 1.5, t: t + 5 });
    sparks(ctx, 0, W, H, t, "#ffd23f", 10, 21);
  } else {
    let g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#050b12"); g.addColorStop(1, "#1d3a24"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    stars(ctx, 0, W, H, t, 30, 61);
    glow(ctx, W * .85, H * .2, H * .35, "rgba(200,255,170,A)", .3);
    ctx.fillStyle = "#e4f5c8"; ctx.beginPath(); ctx.arc(W * .85, H * .2, H * .07, 0, Math.PI * 2); ctx.fill();
    const base = H * .84;
    skylineLayer(ctx, 0, W, base, H * .55, "#0d1c1a", 3, 30, 70, .1, t);
    fogBand(ctx, 0, W, base - H * .08, H * .22, t, "rgba(125,255,106,A)", .28);
    ctx.fillStyle = "#16241a"; ctx.fillRect(0, base, W, H - base);
    drawChar(ctx, "vera", W * .14, H * .99, { s: 1.6, t: t + 3 });
    drawChar(ctx, "mia", W * .27, H * 1, { s: 1.6, t: t + 4 });
    drawChar(ctx, "max", W * .38, H * 1, { s: 1.55, t: t + 5 });
    for (let i = 0; i < 3; i++) {
      const k = ((rnd(i + 5) - t * .02) % 1 + 1) % 1;
      drawChar(ctx, "zombie", W * (.55 + k * .5), H * (.96 + (i % 2) * .03), { s: 1.4, t: t + i * 2, walk: true, face: -1 });
    }
    fogBand(ctx, 0, W, H, H * .2, t * 1.4, "rgba(160,255,140,A)");
  }
  const v = ctx.createLinearGradient(0, H * .55, 0, H); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.35)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
