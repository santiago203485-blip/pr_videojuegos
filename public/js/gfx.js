/* =====================================================================
   GRAPHICS: characters (NPCs, zombies, bosses), the player's avatar
   sprites and the painted backgrounds used by story scenes.
   Everything is drawn with canvas paths: no image files except avatars.
   ===================================================================== */

/* ---------------- characters ---------------- */
export const CHARS = {
  // Ciudad Z
  vera: { name: "Dra. Vera Lind", role: "Científica", look: { skin: "#f1c7a5", hair: "#6b3fa0", hs: "bun", shirt: "#7fb7d9", pants: "#3b4a63", coat: "#f4f6f8", glasses: true } },
  max: { name: "Sargento Max", role: "Líder del refugio", look: { skin: "#a8734f", hair: "#2a1d14", hs: "short", shirt: "#56683c", pants: "#3d4a2b", hat: "cap", hatColor: "#4b5d33", beard: "#2a1d14" } },
  mia: { name: "Mia", role: "Estudiante", look: { skin: "#f3cfb0", hair: "#c4672c", hs: "braids", shirt: "#ff7aa8", pants: "#4b6fb5", small: true, backpack: "#ffd23f" } },
  grimm: { name: "Sr. Grimm", role: "Bibliotecario", look: { skin: "#e8c3a2", hair: "#d8d8d8", hs: "bald", shirt: "#8a5a3b", pants: "#4a3a2e", coat: "#6e4b33", glasses: true, beard: "#d8d8d8" } },
  echo: { name: "DJ Echo", role: "Locutor de radio", look: { skin: "#6e4a32", hair: "#111", hs: "curly", shirt: "#2de2c4", pants: "#2b2b3d", coat: "#ff4fa3", hat: "headphones" } },
  hollow: { name: "Dr. Hollow", role: "Científico", look: { skin: "#c9d6b8", hair: "#3a3a3a", hs: "messy", shirt: "#2f3b2f", pants: "#222", coat: "#e9f2e3", glasses: true, eyes: "#7dff6a" } },
  citizen1: { name: "Vecino", role: "Ciudadano", look: { skin: "#e0ac83", hair: "#4a2f1d", hs: "short", shirt: "#e8b23a", pants: "#3a4f7a" } },
  citizen2: { name: "Vecina", role: "Ciudadana", look: { skin: "#9c6b4a", hair: "#1d1410", hs: "long", shirt: "#4fb37a", pants: "#5a3d6b" } },
  zombie: { name: "Olvidado", role: "Infectado", look: { skin: "#93b58a", hair: "#3e4a35", hs: "messy", shirt: "#7a6f8f", pants: "#4b4458", zombie: true } },
  principal: { name: "La Directora", role: "Mini-jefe", boss: true, look: { skin: "#9dbb8c", hair: "#5b5b5b", hs: "bun", shirt: "#8f3b4b", pants: "#2c2c3a", coat: "#5b2633", glasses: true, zombie: true, big: 1.3 } },
  brutus: { name: "Brutus", role: "Mini-jefe", boss: true, look: { skin: "#86a97b", hair: "#2b2b2b", hs: "bald", shirt: "#bfe3e6", pants: "#5f8f9a", zombie: true, big: 1.6, wide: 1.35 } },
  // Máquina del tiempo
  tico: { name: "TICO", role: "Robot guía", special: "tico" },
  finn: { name: "Viejo Finn", role: "Capitán del puerto", look: { skin: "#d9a27a", hair: "#e6e6e6", hs: "short", shirt: "#e9e2cf", pants: "#3e5675", coat: "#2f4b72", hat: "tricorn", hatColor: "#3a2a1d", beard: "#e6e6e6" } },
  marina: { name: "Marina", role: "Cartógrafa", look: { skin: "#c58b62", hair: "#3b2416", hs: "long", shirt: "#f2e4c4", pants: "#7a4a2b", coat: "#a33b2f", hat: "bandana", hatColor: "#c0392b" } },
  blackbeard: { name: "Capitán Barbanegra", role: "Jefe pirata", boss: true, look: { skin: "#d8a47e", hair: "#111", hs: "long", shirt: "#7a1f1f", pants: "#1c1c1c", coat: "#1b1b2b", hat: "tricorn", hatColor: "#111", beard: "#111", big: 1.4, patch: true } },
  kraken: { name: "El Kraken", role: "Mini-jefe", boss: true, special: "kraken" },
  ani: { name: "Ani", role: "Escriba", look: { skin: "#b07a4f", hair: "#111", hs: "bob", shirt: "#f4ecd8", pants: "#f4ecd8", hat: "band", hatColor: "#d4af37", dress: true } },
  nefi: { name: "Nefi", role: "Sacerdotisa", look: { skin: "#9a6840", hair: "#111", hs: "long", shirt: "#ffffff", pants: "#ffffff", hat: "band", hatColor: "#2bb0a8", dress: true, collar: "#2bb0a8" } },
  sphinx: { name: "La Esfinge", role: "Guardiana", special: "sphinx" },
  mummy: { name: "La Momia", role: "Mini-jefe", boss: true, look: { skin: "#e8dcc0", hair: "#e8dcc0", hs: "bald", shirt: "#e8dcc0", pants: "#d8ccb0", mummy: true, big: 1.4, eyes: "#ff5a3c" } },
  pharaoh: { name: "El Faraón", role: "Jefe final", boss: true, look: { skin: "#a87447", hair: "#111", hs: "bald", shirt: "#ffffff", pants: "#ffffff", hat: "nemes", hatColor: "#d4af37", dress: true, collar: "#2b6cb0", big: 1.4 } },
  robin: { name: "Sir Robin", role: "Caballero", look: { skin: "#f0c8a0", hair: "#c9a227", hs: "short", shirt: "#9aa4ad", pants: "#5f6870", coat: "#2a62b0", armor: true } },
  greta: { name: "Greta", role: "Panadera", look: { skin: "#f2c6a0", hair: "#e0b25b", hs: "braids", shirt: "#c46b4e", pants: "#6b4a3a", hat: "chef", apron: true, dress: true } },
  blackknight: { name: "Caballero Negro", role: "Mini-jefe", boss: true, look: { skin: "#333", hair: "#111", hs: "bald", shirt: "#4a4f5e", pants: "#2e3140", hat: "helmet", hatColor: "#4a4f5e", cape: "#6b1020", armor: true, big: 1.4, eyes: "#ff3b3b" } },
  dragon: { name: "El Dragón", role: "Jefe final", boss: true, special: "dragon" },
  nova: { name: "Dra. Nova", role: "Científica del futuro", look: { skin: "#f0c5a8", hair: "#ffffff", hs: "bob", shirt: "#7b5cff", pants: "#2a2350", coat: "#cfe9ff", visor: true } },
  zed: { name: "Capitán Zed", role: "Piloto espacial", look: { skin: "#7a5235", hair: "#111", hs: "short", shirt: "#ff8a00", pants: "#30323d", coat: "#30323d", visor: true } },
  drone: { name: "Dron del virus", role: "Mini-jefe", boss: true, special: "drone" },
  megabot: { name: "MEGA-BOT", role: "Jefe final", boss: true, special: "megabot" },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export { rr };
const toRGB = c => {
  if (c[0] === "#") { let h = c.slice(1); if (h.length === 3) h = h.replace(/./g, x => x + x); const n = parseInt(h, 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  const m = c.match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]];
};
const toHex = (r, g, b) => "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
// colors are mixed thousands of times per frame: remember the results
const SHADE = new Map(), MIX = new Map();
const shade = (c, k) => { const key = c + "|" + k; let v = SHADE.get(key); if (v === undefined) { const [r, g, b] = toRGB(c); v = toHex(r * k, g * k, b * k); if (SHADE.size > 4000) SHADE.clear(); SHADE.set(key, v); } return v; };
export { shade, mix, toRGB };
const mix = (a, b, k) => { const key = a + "|" + b + "|" + k; let v = MIX.get(key); if (v === undefined) { const A = toRGB(a), B = toRGB(b); v = toHex(A[0] * (1 - k) + B[0] * k, A[1] * (1 - k) + B[1] * k, A[2] * (1 - k) + B[2] * k); if (MIX.size > 4000) MIX.clear(); MIX.set(key, v); } return v; };

/**
 * Draw a character with its feet at (x, y).
 * o: { s scale, t time, walk (0/1), zk (0..1 zombify amount), face (-1/1), stun, hit }
 * Cartoon style: every part has a soft vertical gradient and a dark outline.
 */
export function drawChar(ctx, id, x, y, o = {}) {
  const def = typeof id === "string" ? CHARS[id] : id;
  if (!def) return;
  if (def.special) return SPECIAL[def.special](ctx, x, y, o);
  const L = { ...def.look };
  const s = (o.s || 1) * (L.big || 1) * (L.small ? 0.84 : 1);
  const t = o.t || 0;
  let zk = L.zombie ? 1 : (o.zk || 0);
  if (o.cured) zk = 0;
  const skin = zk ? mix(L.skin, "#8fae84", zk) : L.skin;
  const walk = o.walk ? Math.sin(t * 10) : 0;
  const bob = o.walk ? Math.abs(Math.sin(t * 10)) * 1.8 * s : Math.sin(t * 2) * 0.7 * s;
  const breathe = 1 + Math.sin(t * 2) * 0.012;
  const wide = L.wide || 1;
  const lw = Math.max(1, 1.5 * s);
  const fillP = (base, x0, y0, x1, y1, k = 1) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, shade(base, 1.18 * k)); g.addColorStop(0.55, shade(base, 1 * k)); g.addColorStop(1, shade(base, 0.74 * k));
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = shade(base, 0.42); ctx.lineWidth = lw; ctx.stroke();
  };
  ctx.save();
  ctx.translate(x, y);
  if (o.face === -1) ctx.scale(-1, 1);
  // shadow on the ground
  const sg = ctx.createRadialGradient(0, 0, 1, 0, 0, 16 * s * wide);
  sg.addColorStop(0, "rgba(0,0,0,.35)"); sg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(0, 0, 16 * s * wide, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  if (zk) ctx.rotate(Math.sin(t * 3) * 0.045 * zk);
  if (o.hit) ctx.translate(Math.sin(t * 60) * 2 * s, 0);
  ctx.translate(0, -bob);
  const W = 21 * s * wide, legH = 14 * s, bodyH = 19 * s * breathe, headR = 12.5 * s;
  const by = -legH - bodyH;
  // ---- legs and shoes
  const shoe = L.shoes || (L.armor ? "#4a4f57" : "#2d2a2a");
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * W * 0.21, -legH);
    ctx.rotate(side * walk * 0.38 * (side === 1 ? -1 : 1));
    rr(ctx, -3.8 * s, -1 * s, 7.6 * s, legH, 3.4 * s); fillP(L.pants, -4 * s, 0, 4 * s, 0, .92);
    ctx.beginPath(); ctx.ellipse(1 * s, legH - 1 * s, 5.4 * s, 3 * s, 0, 0, Math.PI * 2); fillP(shoe, 0, legH - 4 * s, 0, legH + 2 * s);
    ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.beginPath(); ctx.ellipse(-0.5 * s, legH - 2.4 * s, 2.4 * s, 0.9 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // ---- backpack / cape behind the body
  if (L.backpack) { rr(ctx, -W * 0.6, by + 3 * s, W * 1.2, bodyH * 0.78, 5 * s); fillP(L.backpack, -W, 0, W, 0); }
  if (L.cape) { ctx.beginPath(); ctx.moveTo(-W * .55, by + 2 * s); ctx.quadraticCurveTo(-W * .9, -legH * .2, -W * .7 + Math.sin(t * 3) * 2 * s, -legH * .55); ctx.lineTo(W * .7 + Math.sin(t * 3 + 1) * 2 * s, -legH * .55); ctx.quadraticCurveTo(W * .9, -legH * .2, W * .55, by + 2 * s); ctx.closePath(); fillP(L.cape, -W, 0, W, 0, .85); }
  // ---- torso
  ctx.beginPath();
  if (L.dress) { ctx.moveTo(-W * .46, by + 1 * s); ctx.quadraticCurveTo(0, by - 2 * s, W * .46, by + 1 * s); ctx.lineTo(W * .68, -legH + 7 * s); ctx.quadraticCurveTo(0, -legH + 10 * s, -W * .68, -legH + 7 * s); ctx.closePath(); }
  else { ctx.moveTo(-W * .5, by + 4 * s); ctx.quadraticCurveTo(-W * .5, by, -W * .3, by); ctx.lineTo(W * .3, by); ctx.quadraticCurveTo(W * .5, by, W * .5, by + 4 * s); ctx.lineTo(W * .46, by + bodyH + 2 * s); ctx.quadraticCurveTo(0, by + bodyH + 4 * s, -W * .46, by + bodyH + 2 * s); ctx.closePath(); }
  fillP(L.shirt, -W / 2, by, W / 2, by + bodyH);
  // shirt details
  if (!L.dress && !L.mummy && !L.armor) {
    ctx.strokeStyle = shade(L.shirt, .55); ctx.lineWidth = lw * .8;
    ctx.beginPath(); ctx.moveTo(-3.5 * s, by); ctx.lineTo(0, by + 4.5 * s); ctx.lineTo(3.5 * s, by); ctx.stroke(); // collar
    ctx.fillStyle = shade(L.pants, .7); ctx.fillRect(-W * .46, by + bodyH - 1 * s, W * .92, 3 * s); // belt
    ctx.fillStyle = "#d9b04a"; ctx.fillRect(-2 * s, by + bodyH - 1 * s, 4 * s, 3 * s);
  }
  if (L.coat) {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * W * .52, by + 3 * s); ctx.lineTo(side * W * .14, by); ctx.lineTo(side * W * .05, by + bodyH + 5 * s); ctx.lineTo(side * W * .54, by + bodyH + 5 * s); ctx.closePath();
      fillP(L.coat, side * W * .5, by, -side * W * .1, by + bodyH);
    }
    ctx.fillStyle = shade(L.coat, .5); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(W * .1, by + 5 * s + k * 5 * s, 1 * s, 0, Math.PI * 2); ctx.fill(); }
  }
  if (L.armor) {
    ctx.fillStyle = "rgba(255,255,255,.28)"; ctx.beginPath(); ctx.ellipse(-W * .12, by + 7 * s, W * .22, 5 * s, -.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = lw * .8; ctx.beginPath(); ctx.moveTo(0, by + 1 * s); ctx.lineTo(0, by + bodyH); ctx.stroke();
    for (const side of [-1, 1]) { ctx.beginPath(); ctx.ellipse(side * W * .5, by + 3 * s, 6 * s, 4.5 * s, 0, 0, Math.PI * 2); fillP(L.shirt, side * W * .5, by, side * W * .5, by + 8 * s, 1.1); }
  }
  if (L.apron) { rr(ctx, -W * .3, by + 6 * s, W * .6, bodyH, 3 * s); fillP("#f4f1ea", 0, by, 0, by + bodyH); }
  if (L.collar) { ctx.beginPath(); ctx.ellipse(0, by + 2 * s, W * .56, 5.5 * s, 0, 0, Math.PI); fillP(L.collar, 0, by, 0, by + 7 * s, 1.1); ctx.fillStyle = "#d4af37"; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(k * W * .2, by + 4.5 * s, 1.1 * s, 0, Math.PI * 2); ctx.fill(); } }
  if (L.mummy) { ctx.strokeStyle = "rgba(110,90,60,.55)"; ctx.lineWidth = 1.3 * s; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-W / 2, by + 4 * s + i * 3.6 * s); ctx.lineTo(W / 2, by + 1 * s + i * 3.6 * s + (i % 2) * 3 * s); ctx.stroke(); } }
  if (zk > 0.5 && !L.mummy) {
    // torn hem, stains and stitches
    ctx.fillStyle = shade(L.shirt, .5);
    ctx.beginPath(); ctx.moveTo(-W * .46, by + bodyH + 2 * s); for (let k = 0; k <= 6; k++) ctx.lineTo(-W * .46 + k * W * .153, by + bodyH + (k % 2 ? -2 : 3) * s); ctx.lineTo(W * .46, by + bodyH + 2 * s); ctx.fill();
    ctx.fillStyle = "rgba(70,110,40,.45)"; ctx.beginPath(); ctx.ellipse(W * .15, by + 9 * s, 3.5 * s, 2.5 * s, .5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3a2a2a"; ctx.lineWidth = .9 * s; ctx.beginPath(); ctx.moveTo(-W * .3, by + 6 * s); ctx.lineTo(-W * .1, by + 9 * s); for (let k = 0; k < 3; k++) { ctx.moveTo(-W * .27 + k * W * .07, by + 5.5 * s + k * s); ctx.lineTo(-W * .23 + k * W * .07, by + 8 * s + k * s); } ctx.stroke();
  }
  // ---- arms with hands
  const armY = by + 3.5 * s;
  const armColor = L.coat || L.shirt;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * (W / 2 - .5 * s), armY);
    const zr = zk > 0.5 ? -side * 1.35 : 0;
    ctx.rotate(zr + (zk > 0.5 ? Math.sin(t * 4 + side) * .1 : side * walk * -.42 + side * .14) + (o.attack && side === 1 ? -1.6 * Math.sin(Math.min(1, o.attack) * Math.PI) : 0));
    rr(ctx, -3.4 * s, -1 * s, 6.8 * s, 15 * s, 3.4 * s); fillP(armColor, -3 * s, 0, 3 * s, 0, .95);
    ctx.fillStyle = shade(armColor, .6); ctx.fillRect(-3.4 * s, 11 * s, 6.8 * s, 1.4 * s); // cuff
    ctx.beginPath(); ctx.arc(0, 15.6 * s, 3.5 * s, 0, Math.PI * 2); fillP(L.mummy ? "#e8dcc0" : skin, 0, 12 * s, 0, 19 * s);
    ctx.beginPath(); ctx.arc(side * -2.6 * s, 14.6 * s, 1.5 * s, 0, Math.PI * 2); fillP(L.mummy ? "#e8dcc0" : skin, 0, 13 * s, 0, 16 * s); // thumb
    if (zk > .5) { ctx.strokeStyle = shade(skin, .4); ctx.lineWidth = .8 * s; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * 1.4 * s, 18 * s); ctx.lineTo(k * 1.6 * s, 20.5 * s); ctx.stroke(); } }
    ctx.restore();
  }
  // ---- neck and head
  ctx.beginPath(); rr(ctx, -3 * s, by - 3 * s, 6 * s, 5 * s, 2 * s); ctx.fillStyle = shade(skin, .82); ctx.fill();
  const hy = by - headR + 2.5 * s;
  if (L.hs === "long" || L.hs === "braids") {
    ctx.beginPath();
    if (L.hs === "long") { rr(ctx, -headR * 1.08, hy - headR * .4, headR * 2.16, headR * 2, headR * .8); }
    else { ctx.ellipse(-headR * 1.05, hy + headR * .85, 3.6 * s, 8.5 * s, .2, 0, Math.PI * 2); ctx.moveTo(headR * 1.05 + 3.6 * s, hy + headR * .85); ctx.ellipse(headR * 1.05, hy + headR * .85, 3.6 * s, 8.5 * s, -.2, 0, Math.PI * 2); }
    fillP(L.hair, 0, hy - headR, 0, hy + headR * 1.6, .9);
    if (L.hs === "braids") { ctx.fillStyle = "#ff6b9a"; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * headR * 1.05, hy + headR * 1.45, 2 * s, 0, Math.PI * 2); ctx.fill(); } }
  }
  // ears
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * headR * .98, hy + 1.5 * s, 2.8 * s, 3.4 * s, 0, 0, Math.PI * 2); fillP(skin, 0, hy - 3 * s, 0, hy + 5 * s); ctx.fillStyle = shade(skin, .75); ctx.beginPath(); ctx.ellipse(sd * headR * 1.0, hy + 1.5 * s, 1.2 * s, 1.8 * s, 0, 0, Math.PI * 2); ctx.fill(); }
  // face
  ctx.beginPath(); ctx.arc(0, hy, headR, 0, Math.PI * 2);
  const hg = ctx.createRadialGradient(-headR * .35, hy - headR * .4, headR * .1, 0, hy, headR * 1.05);
  hg.addColorStop(0, shade(skin, 1.15)); hg.addColorStop(.7, skin); hg.addColorStop(1, shade(skin, .8));
  ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = shade(skin, .45); ctx.lineWidth = lw; ctx.stroke();
  if (L.mummy) { ctx.strokeStyle = "rgba(120,100,70,.5)"; ctx.lineWidth = 1.3 * s; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-headR, hy - 8 * s + i * 4 * s); ctx.lineTo(headR, hy - 10 * s + i * 4 * s); ctx.stroke(); } }
  // hair on top
  const hs = L.hs;
  if (hs !== "bald") {
    ctx.beginPath();
    ctx.arc(0, hy - .5 * s, headR * 1.04, Math.PI * 1.0, Math.PI * 2.0);
    if (hs === "messy") { for (let i = 0; i <= 6; i++) ctx.lineTo(headR - i * headR * .34, hy - headR * (.3 + (i % 2) * .3)); }
    else if (hs === "short" || hs === "curly") { ctx.quadraticCurveTo(headR * .4, hy - headR * .55, -headR * .2, hy - headR * .35); ctx.quadraticCurveTo(-headR * .7, hy - headR * .3, -headR * 1.04, hy); }
    else ctx.quadraticCurveTo(0, hy - headR * .3, -headR * 1.04, hy - .5 * s);
    ctx.closePath();
    fillP(L.hair, 0, hy - headR, 0, hy, 1.05);
    if (hs === "curly") { for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * headR * .42, hy - headR * .85 - Math.abs(i) * -1 * s, headR * .36, 0, Math.PI * 2); fillP(L.hair, 0, hy - headR * 1.2, 0, hy - headR * .5, 1.05); } }
    if (hs === "bun") { ctx.beginPath(); ctx.arc(0, hy - headR * 1.18, headR * .42, 0, Math.PI * 2); fillP(L.hair, 0, hy - headR * 1.6, 0, hy - headR * .8); }
    if (hs === "bob") { for (const sd of [-1, 1]) { rr(ctx, sd === -1 ? -headR * 1.1 : headR * .62, hy - headR * .6, headR * .48, headR * 1.35, 3 * s); fillP(L.hair, 0, hy - headR, 0, hy + headR); } }
    // shine
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.6 * s; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-headR * .1, hy - .5 * s, headR * .8, Math.PI * 1.2, Math.PI * 1.45); ctx.stroke();
  }
  // eyes, brows, nose, mouth
  const eyeY = hy + 1.8 * s;
  const eyeC = zk > .5 ? "#c7ff6b" : (L.eyes || L.iris || "#3b2a1a");
  if (L.hat === "helmet") {
    ctx.beginPath(); ctx.arc(0, hy, headR * 1.1, 0, Math.PI * 2); fillP(L.hatColor, -headR, hy - headR, headR, hy + headR, 1.05);
    ctx.fillStyle = "#0b0b0e"; rr(ctx, -headR * .78, eyeY - 2.5 * s, headR * 1.56, 5 * s, 2 * s); ctx.fill();
    ctx.fillStyle = eyeC; ctx.shadowColor = eyeC; ctx.shadowBlur = 8; ctx.fillRect(-headR * .5, eyeY - 1 * s, 3.2 * s, 2 * s); ctx.fillRect(headR * .3, eyeY - 1 * s, 3.2 * s, 2 * s); ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.moveTo(0, hy - headR * 1.05); ctx.quadraticCurveTo(headR * 1.3, hy - headR * 1.9 + Math.sin(t * 3) * s, headR * 1.5, hy - headR * .5); ctx.lineTo(0, hy - headR * .8); fillP("#c0392b", 0, hy - headR * 2, 0, hy);
  } else if (L.visor) {
    rr(ctx, -headR * .88, eyeY - 4 * s, headR * 1.76, 7 * s, 3.5 * s);
    const vg = ctx.createLinearGradient(0, eyeY - 4 * s, 0, eyeY + 3 * s); vg.addColorStop(0, "rgba(140,250,255,.95)"); vg.addColorStop(1, "rgba(0,140,220,.85)"); ctx.fillStyle = vg; ctx.fill(); ctx.strokeStyle = "#1b2a3a"; ctx.lineWidth = lw; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fillRect(-headR * .6, eyeY - 3 * s, headR * .45, 1.4 * s);
  } else {
    const blink = (Math.sin(t * 1.3 + x * .01) > .985) ? .15 : 1;
    for (const sd of [-1, 1]) {
      const ex = sd * headR * .4;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(ex, eyeY, 2.9 * s, 3.4 * s * blink, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = .8 * s; ctx.stroke();
      ctx.fillStyle = eyeC; ctx.beginPath(); ctx.ellipse(ex + .4 * s, eyeY + .5 * s, 2 * s, 2.3 * s * blink, 0, 0, Math.PI * 2); ctx.fill();
      if (zk > .5 || L.eyes) { ctx.shadowColor = eyeC; ctx.shadowBlur = 8; ctx.fill(); ctx.shadowBlur = 0; }
      else { ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(ex + .5 * s, eyeY + .6 * s, 1.1 * s * blink, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.beginPath(); ctx.arc(ex - .4 * s, eyeY - .8 * s, .8 * s, 0, Math.PI * 2); ctx.fill();
      if (zk > .5) { ctx.strokeStyle = "rgba(60,30,60,.5)"; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.arc(ex, eyeY + 1 * s, 3.4 * s, .15 * Math.PI, .85 * Math.PI); ctx.stroke(); }
      // brows
      ctx.strokeStyle = hs === "bald" || L.mummy ? shade(skin, .5) : shade(L.hair, .7); ctx.lineWidth = 1.4 * s; ctx.lineCap = "round";
      const angry = def.boss || zk > .5 ? .9 : 0;
      ctx.beginPath(); ctx.moveTo(ex - sd * 2.6 * s, eyeY - 5 * s + (angry ? -sd * 0 : 0) - (angry ? 1 * s : 0)); ctx.lineTo(ex + sd * 2.6 * s, eyeY - 5 * s + (angry ? 1.3 * s : -.6 * s)); ctx.stroke();
    }
    if (L.patch) { ctx.fillStyle = "#111"; ctx.beginPath(); ctx.ellipse(headR * .4, eyeY, 3.8 * s, 3.4 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#111"; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.moveTo(-headR, eyeY - 5 * s); ctx.lineTo(headR, eyeY - 2 * s); ctx.stroke(); }
    if (L.glasses) { ctx.strokeStyle = "#1d1d1d"; ctx.lineWidth = 1.2 * s; ctx.fillStyle = "rgba(200,230,255,.18)"; for (const sd of [-1, 1]) { ctx.beginPath(); rr(ctx, sd * headR * .4 - 4.2 * s, eyeY - 3.4 * s, 8.4 * s, 6.8 * s, 2.6 * s); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-headR * .4 + 4.2 * s, eyeY - 1 * s); ctx.lineTo(headR * .4 - 4.2 * s, eyeY - 1 * s); ctx.stroke(); }
  }
  if (L.hat !== "helmet") {
    // nose and cheeks
    ctx.fillStyle = shade(skin, .82); ctx.beginPath(); ctx.ellipse(.5 * s, eyeY + 3.6 * s, 1.3 * s, 1 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = zk > .5 ? "rgba(90,120,60,.3)" : "rgba(255,110,110,.3)";
    ctx.beginPath(); ctx.ellipse(-headR * .62, eyeY + 4.6 * s, 2.4 * s, 1.6 * s, 0, 0, Math.PI * 2); ctx.ellipse(headR * .62, eyeY + 4.6 * s, 2.4 * s, 1.6 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#5a2e22"; ctx.lineWidth = 1.3 * s; ctx.lineCap = "round"; ctx.beginPath();
    if (zk > .5) { ctx.moveTo(-3.2 * s, eyeY + 7 * s); ctx.lineTo(-1.2 * s, eyeY + 6 * s); ctx.lineTo(.8 * s, eyeY + 7.4 * s); ctx.lineTo(3 * s, eyeY + 6.2 * s); ctx.stroke(); ctx.fillStyle = "rgba(120,200,80,.6)"; ctx.beginPath(); ctx.ellipse(2.4 * s, eyeY + 8.5 * s + (t * 2 % 2) * s, .7 * s, 1.1 * s, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (def.boss) { ctx.moveTo(-3 * s, eyeY + 7 * s); ctx.quadraticCurveTo(0, eyeY + 5.5 * s, 3 * s, eyeY + 7 * s); ctx.stroke(); }
    else { ctx.arc(.3 * s, eyeY + 4.6 * s, 2.8 * s, .18 * Math.PI, .82 * Math.PI); ctx.stroke(); }
  }
  if (L.beard) { ctx.beginPath(); ctx.moveTo(-headR * .9, hy + 2 * s); ctx.quadraticCurveTo(-headR * .6, hy + headR * 1.8, 0, hy + headR * 1.75); ctx.quadraticCurveTo(headR * .6, hy + headR * 1.8, headR * .9, hy + 2 * s); ctx.quadraticCurveTo(headR * .3, hy + headR * .95, 0, hy + headR * .95); ctx.quadraticCurveTo(-headR * .3, hy + headR * .95, -headR * .9, hy + 2 * s); fillP(L.beard, 0, hy, 0, hy + headR * 1.8); }
  // ---- hats
  const hc = L.hatColor || "#333";
  if (L.hat === "cap") { ctx.beginPath(); ctx.arc(0, hy - 2 * s, headR * 1.05, Math.PI, 0); ctx.closePath(); fillP(hc, 0, hy - headR, 0, hy); rr(ctx, -1 * s, hy - 4 * s, headR * 1.5, 3.6 * s, 2 * s); fillP(shade(hc, .85), 0, hy - 4 * s, 0, hy); }
  if (L.hat === "tricorn") {
    ctx.beginPath(); ctx.moveTo(-headR * 1.55, hy - headR * .4); ctx.quadraticCurveTo(0, hy - headR * 2.4, headR * 1.55, hy - headR * .4); ctx.quadraticCurveTo(0, hy - headR * .95, -headR * 1.55, hy - headR * .4); fillP(hc, 0, hy - headR * 2, 0, hy - headR * .4);
    ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.moveTo(-headR * 1.4, hy - headR * .48); ctx.quadraticCurveTo(0, hy - headR * 1.0, headR * 1.4, hy - headR * .48); ctx.stroke();
    if (def === CHARS.blackbeard) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, hy - headR * 1.25, 3.2 * s, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#111"; ctx.fillRect(-1.6 * s, hy - headR * 1.3, 1.1 * s, 1.1 * s); ctx.fillRect(.6 * s, hy - headR * 1.3, 1.1 * s, 1.1 * s); }
    else { ctx.beginPath(); ctx.moveTo(headR * .4, hy - headR * 1.3); ctx.quadraticCurveTo(headR * 1.6, hy - headR * 2.4, headR * 1.2, hy - headR * 1.0); fillP("#e8e4d8", 0, hy - headR * 2, 0, hy - headR); }
  }
  if (L.hat === "bandana") { ctx.beginPath(); ctx.arc(0, hy - 1.5 * s, headR * 1.05, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); fillP(hc, 0, hy - headR, 0, hy); ctx.beginPath(); ctx.moveTo(-headR * .95, hy - 2 * s); ctx.lineTo(-headR * 1.7, hy + 3 * s + Math.sin(t * 4) * s); ctx.lineTo(-headR * 1.2, hy + 6 * s); ctx.closePath(); fillP(hc, 0, hy - 2 * s, 0, hy + 6 * s); ctx.fillStyle = "rgba(255,255,255,.7)"; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(k * headR * .35, hy - headR * .55, .9 * s, 0, Math.PI * 2); ctx.fill(); } }
  if (L.hat === "headphones") { ctx.strokeStyle = "#1d1d1d"; ctx.lineWidth = 2.6 * s; ctx.beginPath(); ctx.arc(0, hy, headR * 1.12, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); for (const sd of [-1, 1]) { rr(ctx, sd * headR * 1.25 - 2.6 * s, hy - 4.5 * s, 5.2 * s, 9.5 * s, 2.4 * s); fillP("#ff4fa3", 0, hy - 5 * s, 0, hy + 5 * s); } }
  if (L.hat === "chef") { ctx.beginPath(); ctx.arc(-5 * s, hy - headR * 1.15, 6 * s, 0, Math.PI * 2); ctx.arc(5 * s, hy - headR * 1.15, 6 * s, 0, Math.PI * 2); ctx.arc(0, hy - headR * 1.45, 6.5 * s, 0, Math.PI * 2); fillP("#ffffff", 0, hy - headR * 2, 0, hy - headR); rr(ctx, -headR * .82, hy - headR * 1.05, headR * 1.64, 5 * s, 1.5 * s); fillP("#f2f2f2", 0, hy - headR * 1.1, 0, hy - headR * .6); }
  if (L.hat === "band") { ctx.fillStyle = hc; ctx.fillRect(-headR, hy - headR * .55, headR * 2, 2.6 * s); ctx.beginPath(); ctx.arc(0, hy - headR * .45, 2.6 * s, 0, Math.PI * 2); fillP(hc, 0, hy - headR * .6, 0, hy - headR * .3); }
  if (L.hat === "crown") { ctx.beginPath(); ctx.moveTo(-headR * .8, hy - headR * .6); for (let k = 0; k <= 4; k++) { ctx.lineTo(-headR * .8 + k * headR * .4, hy - headR * (k % 2 ? 1.0 : 1.45)); } ctx.lineTo(headR * .8, hy - headR * .6); ctx.closePath(); fillP("#ffd23f", 0, hy - headR * 1.5, 0, hy - headR * .6); }
  if (L.hat === "nemes") {
    ctx.beginPath(); ctx.moveTo(-headR * 1.12, hy - headR * .3); ctx.quadraticCurveTo(0, hy - headR * 1.75, headR * 1.12, hy - headR * .3);
    ctx.lineTo(headR * 1.55, hy + headR * 1.45); ctx.lineTo(headR * .8, hy + headR * 1.45); ctx.lineTo(headR * .8, hy); ctx.lineTo(-headR * .8, hy); ctx.lineTo(-headR * .8, hy + headR * 1.45); ctx.lineTo(-headR * 1.55, hy + headR * 1.45); ctx.closePath();
    fillP(hc, 0, hy - headR * 1.5, 0, hy + headR * 1.5);
    ctx.strokeStyle = "#2b6cb0"; ctx.lineWidth = 1.6 * s; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-headR * 1.25 - i * .4, hy + i * 3.6 * s); ctx.lineTo(-headR * .85, hy + i * 3.6 * s); ctx.moveTo(headR * .85, hy + i * 3.6 * s); ctx.lineTo(headR * 1.25 + i * .4, hy + i * 3.6 * s); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, hy - headR * .78, 2.6 * s, 0, Math.PI * 2); fillP("#d4af37", 0, hy - headR, 0, hy - headR * .6);
  }
  // stunned: stars around the head
  if (o.stun) { for (let k = 0; k < 3; k++) { const a = t * 5 + k * 2.1; ctx.fillStyle = "#ffe066"; star(ctx, Math.cos(a) * headR * 1.2, hy - headR * 1.25 + Math.sin(a) * 3 * s, 3 * s); } }
  ctx.restore();
}
function star(ctx, x, y, r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } ctx.closePath(); ctx.fill(); }
export { star };

/* ---------------- special characters ---------------- */
const SPECIAL = {
  tico(ctx, x, y, o) {
    const s = o.s || 1, t = o.t || 0;
    const fy = y - 26 * s + Math.sin(t * 3) * 3 * s;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(x, y, 11 * s, 3.5 * s, 0, 0, Math.PI * 2); ctx.fill();
    // thruster flame
    const fl = 1 + Math.sin(t * 25) * .15;
    const fg = ctx.createLinearGradient(x, fy + 10 * s, x, fy + 26 * s * fl); fg.addColorStop(0, "rgba(120,230,255,.9)"); fg.addColorStop(1, "rgba(120,230,255,0)");
    ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(x - 7 * s, fy + 11 * s); ctx.quadraticCurveTo(x, fy + 30 * s * fl, x + 7 * s, fy + 11 * s); ctx.fill();
    // side fins
    for (const sd of [-1, 1]) { ctx.fillStyle = "#7f93ab"; ctx.beginPath(); ctx.ellipse(x + sd * 16 * s, fy + Math.sin(t * 6 + sd) * 1.5 * s, 4 * s, 8 * s, sd * .4, 0, Math.PI * 2); ctx.fill(); }
    const g = ctx.createRadialGradient(x - 6 * s, fy - 10 * s, 2 * s, x, fy, 20 * s); g.addColorStop(0, "#ffffff"); g.addColorStop(.6, "#d5e0ec"); g.addColorStop(1, "#8fa3ba");
    ctx.fillStyle = g; rr(ctx, x - 14 * s, fy - 14 * s, 28 * s, 26 * s, 10 * s); ctx.fill();
    ctx.strokeStyle = "#5c6f86"; ctx.lineWidth = 1.5 * s; ctx.stroke();
    const sg = ctx.createLinearGradient(x, fy - 9 * s, x, fy + 3 * s); sg.addColorStop(0, "#26405a"); sg.addColorStop(1, "#0d1824");
    ctx.fillStyle = sg; rr(ctx, x - 10 * s, fy - 9 * s, 20 * s, 12 * s, 5 * s); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.25)"; rr(ctx, x - 9 * s, fy - 8 * s, 8 * s, 3 * s, 1.5 * s); ctx.fill();
    const blink = (t % 3.2) > 3.05;
    ctx.fillStyle = "#4fe3ff"; ctx.shadowColor = "#4fe3ff"; ctx.shadowBlur = 8;
    if (blink) { ctx.fillRect(x - 7 * s, fy - 3.5 * s, 5 * s, 1.2 * s); ctx.fillRect(x + 2 * s, fy - 3.5 * s, 5 * s, 1.2 * s); }
    else { ctx.beginPath(); ctx.arc(x - 4.5 * s, fy - 3 * s, 2.4 * s, 0, Math.PI * 2); ctx.arc(x + 4.5 * s, fy - 3 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill(); }
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ff8fb0"; ctx.globalAlpha = .6; ctx.beginPath(); ctx.arc(x - 9 * s, fy + 6 * s, 2 * s, 0, 7); ctx.arc(x + 9 * s, fy + 6 * s, 2 * s, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = "#8a9bb0"; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(x, fy - 14 * s); ctx.lineTo(x, fy - 21 * s); ctx.stroke();
    ctx.fillStyle = Math.sin(t * 6) > 0 ? "#ffcf3f" : "#ff7a3f"; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(x, fy - 22 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  kraken(ctx, x, y, o) {
    const s = o.s || 1, t = o.t || 0;
    ctx.save();
    if (o.hit) ctx.translate(Math.sin(t * 60) * 3 * s, 0);
    // tentacles with suckers
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI + (i / 7) * Math.PI;
      const x0 = x + Math.cos(a) * 18 * s, y0 = y - 20 * s;
      const cx = x + Math.cos(a) * 50 * s, cy = y - 20 * s + Math.sin(t * 2 + i) * 15 * s;
      const x1 = x + Math.cos(a) * 64 * s + Math.sin(t * 3 + i) * 8 * s, y1 = y - 50 * s - Math.abs(Math.sin(a)) * 30 * s;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#6b1830"; ctx.lineWidth = 12 * s; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
      ctx.strokeStyle = i % 2 ? "#b4365a" : "#cc4a6c"; ctx.lineWidth = 9 * s; ctx.stroke();
      ctx.fillStyle = "#f6c3cf";
      for (let k = 1; k < 5; k++) { const u = k / 5, px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1, py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1; ctx.beginPath(); ctx.arc(px, py + 2 * s, 1.8 * s * (1.2 - u * .5), 0, 7); ctx.fill(); }
    }
    const g = ctx.createRadialGradient(x - 10 * s, y - 70 * s, 4 * s, x, y - 50 * s, 44 * s); g.addColorStop(0, "#f07a96"); g.addColorStop(.6, "#c2405f"); g.addColorStop(1, "#7b1d36");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y - 52 * s, 32 * s, 42 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#5a1226"; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.18)"; for (const [dx, dy, r] of [[-14, -78, 5], [10, -84, 4], [16, -66, 3], [-20, -60, 3]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill(); }
    // eyes
    for (const sd of [-1, 1]) {
      ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.ellipse(x + sd * 12 * s, y - 45 * s, 8 * s, 7 * s, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#5a1226"; ctx.lineWidth = 1.5 * s; ctx.stroke();
      ctx.fillStyle = "#111"; rr(ctx, x + sd * 12 * s - 1.5 * s, y - 51 * s, 3 * s, 12 * s, 1.5 * s); ctx.fill();
      ctx.strokeStyle = "#5a1226"; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(x + sd * 4 * s, y - 54 * s); ctx.lineTo(x + sd * 20 * s, y - 58 * s); ctx.stroke();
    }
    if (o.stun) stunStars(ctx, x, y - 98 * s, s * 1.6, t);
    // water line with foam
    ctx.globalAlpha = .6; const wg = ctx.createLinearGradient(0, y - 16 * s, 0, y + 4 * s); wg.addColorStop(0, "#5ab4e0"); wg.addColorStop(1, "#1e5f8a");
    ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(x - 84 * s, y + 4 * s);
    for (let k = 0; k <= 16; k++) ctx.lineTo(x - 84 * s + k * 10.5 * s, y - 12 * s + Math.sin(t * 3 + k) * 2.5 * s);
    ctx.lineTo(x + 84 * s, y + 4 * s); ctx.fill();
    ctx.globalAlpha = .9; ctx.fillStyle = "#fff"; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.arc(x - 70 * s + k * 20 * s, y - 12 * s + Math.sin(t * 3 + k * 2) * 2.5 * s, 2.2 * s, 0, 7); ctx.fill(); }
    ctx.restore();
  },
  sphinx(ctx, x, y, o) {
    const s = o.s || 1, t = o.t || 0;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y, 46 * s, 6 * s, 0, 0, 7); ctx.fill();
    const g = ctx.createLinearGradient(0, y - 30 * s, 0, y); g.addColorStop(0, "#ecc982"); g.addColorStop(1, "#b88b46");
    // lion body + tail
    ctx.strokeStyle = "#b88b46"; ctx.lineWidth = 4 * s; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 38 * s, y - 14 * s); ctx.quadraticCurveTo(x + 54 * s, y - 20 * s + Math.sin(t * 2) * 4 * s, x + 50 * s, y - 34 * s); ctx.stroke();
    ctx.fillStyle = "#7a5a2a"; ctx.beginPath(); ctx.arc(x + 50 * s, y - 35 * s + Math.sin(t * 2) * 2 * s, 3.5 * s, 0, 7); ctx.fill();
    ctx.fillStyle = g; rr(ctx, x - 40 * s, y - 28 * s, 82 * s, 28 * s, 12 * s); ctx.fill(); ctx.strokeStyle = "#8a6430"; ctx.lineWidth = 1.5 * s; ctx.stroke();
    ctx.strokeStyle = "rgba(120,80,30,.35)"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - 8 * s + k * 10 * s, y - 24 * s); ctx.lineTo(x - 4 * s + k * 10 * s, y - 6 * s); ctx.stroke(); }
    ctx.fillStyle = "#d9b26b";
    for (const px of [-44, -18]) { rr(ctx, x + px * s, y - 10 * s, 28 * s, 10 * s, 5 * s); ctx.fill(); ctx.strokeStyle = "#8a6430"; ctx.stroke(); for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + px * s + k * 5 * s, y - 4 * s); ctx.lineTo(x + px * s + k * 5 * s, y); ctx.stroke(); } }
    ctx.restore();
    drawChar(ctx, { look: { skin: "#d9b26b", hair: "#111", hs: "bald", shirt: "#d9b26b", pants: "#d9b26b", hat: "nemes", hatColor: "#3b6fb0", collar: "#d4af37", eyes: "#2a7fff" } }, x - 18 * s, y - 18 * s, { ...o, s: s * 1.1 });
    // glowing riddle runes
    ctx.save(); ctx.fillStyle = "#ffe9a8"; ctx.shadowColor = "#ffd23f"; ctx.shadowBlur = 10; ctx.font = `${8 * s}px serif`; ctx.globalAlpha = .5 + Math.sin(t * 2) * .3;
    ctx.fillText("𓂀", x + 8 * s, y - 50 * s + Math.sin(t) * 3 * s); ctx.fillText("𓆣", x - 40 * s, y - 48 * s + Math.cos(t) * 3 * s); ctx.restore();
  },
  dragon(ctx, x, y, o) {
    const s = o.s || 1, t = o.t || 0;
    ctx.save();
    if (o.hit) ctx.translate(Math.sin(t * 60) * 3 * s, 0);
    ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.ellipse(x, y, 40 * s, 8 * s, 0, 0, 7); ctx.fill();
    const wing = Math.sin(t * 4) * 0.3;
    // wings: membrane with bones
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.translate(x + sd * 14 * s, y - 62 * s); ctx.rotate(sd * (0.35 + wing)); ctx.scale(sd, 1);
      const wg = ctx.createLinearGradient(0, -40 * s, 70 * s, 20 * s); wg.addColorStop(0, "#9b2238"); wg.addColorStop(1, "#4e0f1d");
      ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(72 * s, -44 * s); ctx.quadraticCurveTo(66 * s, -14 * s, 74 * s, 4 * s); ctx.quadraticCurveTo(58 * s, 2 * s, 62 * s, 22 * s); ctx.quadraticCurveTo(40 * s, 12 * s, 30 * s, 26 * s); ctx.quadraticCurveTo(20 * s, 10 * s, 0, 12 * s); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 2.2 * s; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(72 * s, -44 * s); ctx.moveTo(20 * s, -12 * s); ctx.lineTo(74 * s, 4 * s); ctx.moveTo(14 * s, -8 * s); ctx.lineTo(62 * s, 22 * s); ctx.moveTo(8 * s, -4 * s); ctx.lineTo(30 * s, 26 * s); ctx.stroke();
      ctx.restore();
    }
    // tail
    ctx.strokeStyle = "#8e1f33"; ctx.lineWidth = 10 * s; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x + 10 * s, y - 14 * s); ctx.quadraticCurveTo(x + 50 * s, y - 4 * s + Math.sin(t * 2) * 6 * s, x + 66 * s, y - 24 * s); ctx.stroke();
    ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.moveTo(x + 62 * s, y - 24 * s); ctx.lineTo(x + 76 * s, y - 36 * s); ctx.lineTo(x + 72 * s, y - 18 * s); ctx.fill();
    // legs
    for (const sd of [-1, 1]) { ctx.fillStyle = "#8e1f33"; ctx.beginPath(); ctx.ellipse(x + sd * 16 * s, y - 10 * s, 10 * s, 12 * s, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#f3eadc"; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(x + sd * 16 * s + k * 5 * s - 2 * s, y); ctx.lineTo(x + sd * 16 * s + k * 5 * s, y + 4 * s); ctx.lineTo(x + sd * 16 * s + k * 5 * s + 2 * s, y); ctx.fill(); } }
    // body
    const bg = ctx.createRadialGradient(x - 8 * s, y - 56 * s, 4 * s, x, y - 40 * s, 40 * s); bg.addColorStop(0, "#e2485f"); bg.addColorStop(1, "#7a1426");
    ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(x, y - 40 * s, 26 * s, 36 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4e0f1d"; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.ellipse(x, y - 32 * s, 15 * s, 25 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c99a2e"; ctx.lineWidth = 1.5 * s; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(x, y - 52 * s + k * 8 * s, 12 * s, 3 * s, 0, 0, Math.PI); ctx.stroke(); }
    // spikes along the back of the neck
    ctx.fillStyle = "#f2c14e"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - 6 * s, y - 70 * s - k * 6 * s); ctx.lineTo(x - 16 * s, y - 74 * s - k * 6 * s); ctx.lineTo(x - 4 * s, y - 76 * s - k * 6 * s); ctx.fill(); }
    // head
    const hy = y - 90 * s + Math.sin(t * 1.6) * 2 * s;
    ctx.fillStyle = "#b8283f"; ctx.beginPath(); ctx.ellipse(x, hy + 10 * s, 13 * s, 12 * s, 0, 0, 7); ctx.fill();
    const hg = ctx.createRadialGradient(x - 6 * s, hy - 6 * s, 2 * s, x, hy, 22 * s); hg.addColorStop(0, "#ea5a70"); hg.addColorStop(1, "#8e1f33");
    ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(x, hy, 20 * s, 17 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4e0f1d"; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, hy + 12 * s, 14 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#4e0f1d"; ctx.beginPath(); ctx.arc(x - 5 * s, hy + 12 * s, 1.6 * s, 0, 7); ctx.arc(x + 5 * s, hy + 12 * s, 1.6 * s, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sd * 9 * s, hy + 17 * s); ctx.lineTo(x + sd * 7 * s, hy + 22 * s); ctx.lineTo(x + sd * 5 * s, hy + 17 * s); ctx.fill(); }
    ctx.fillStyle = "#f2c14e"; ctx.beginPath(); ctx.moveTo(x - 14 * s, hy - 10 * s); ctx.quadraticCurveTo(x - 26 * s, hy - 24 * s, x - 22 * s, hy - 32 * s); ctx.lineTo(x - 6 * s, hy - 13 * s); ctx.moveTo(x + 14 * s, hy - 10 * s); ctx.quadraticCurveTo(x + 26 * s, hy - 24 * s, x + 22 * s, hy - 32 * s); ctx.lineTo(x + 6 * s, hy - 13 * s); ctx.fill();
    ctx.fillStyle = "#ffef5a"; ctx.shadowColor = "#ffef5a"; ctx.shadowBlur = 10; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sd * 8 * s, hy - 3 * s, 4 * s, 3 * s, sd * .3, 0, Math.PI * 2); ctx.fill(); } ctx.shadowBlur = 0;
    ctx.fillStyle = "#111"; ctx.fillRect(x - 8.6 * s, hy - 6 * s, 1.4 * s, 6 * s); ctx.fillRect(x + 7.4 * s, hy - 6 * s, 1.4 * s, 6 * s);
    if (o.stun) stunStars(ctx, x, hy - 30 * s, s * 1.4, t);
    // fire breath every few seconds
    if (!o.stun && Math.sin(t * 1.5) > 0.6) {
      for (let k = 0; k < 10; k++) { const u = k / 10; const fx = x - 6 * s - u * 40 * s, fy2 = hy + 20 * s + u * 40 * s + Math.sin(t * 20 + k) * 3 * s; ctx.fillStyle = `rgba(255,${(200 - u * 140) | 0},40,${.9 - u * .6})`; ctx.beginPath(); ctx.arc(fx, fy2, (4 + u * 10) * s, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  },
  drone(ctx, x, y, o) {
    const s = o.s || 1, t = o.t || 0;
    const fy = y - 50 * s + Math.sin(t * 3) * 5 * s;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(x, y, 26 * s, 5 * s, 0, 0, 7); ctx.fill();
    const aura = ctx.createRadialGradient(x, fy, 4 * s, x, fy, 44 * s); aura.addColorStop(0, "rgba(125,255,106,.35)"); aura.addColorStop(1, "rgba(125,255,106,0)");
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(x, fy, 44 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#5a5f70"; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(x - 24 * s, fy - 6 * s); ctx.lineTo(x - 42 * s, fy - 18 * s); ctx.moveTo(x + 24 * s, fy - 6 * s); ctx.lineTo(x + 42 * s, fy - 18 * s); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.fillStyle = "#30323d"; ctx.beginPath(); ctx.arc(x + sd * 42 * s, fy - 18 * s, 3.5 * s, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(220,230,240,.5)"; ctx.beginPath(); ctx.ellipse(x + sd * 42 * s, fy - 19 * s, 18 * s, 3 * s * Math.abs(Math.sin(t * 30)) + 1 * s, 0, 0, 7); ctx.fill(); }
    const g = ctx.createLinearGradient(x, fy - 14 * s, x, fy + 14 * s); g.addColorStop(0, "#5c6070"); g.addColorStop(1, "#1d1f27");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, fy, 27 * s, 14 * s, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#0f1015"; ctx.lineWidth = 1.5 * s; ctx.stroke();
    ctx.strokeStyle = "#7dff6a"; ctx.globalAlpha = .7; ctx.beginPath(); ctx.ellipse(x, fy + 2 * s, 22 * s, 6 * s, 0, 0, Math.PI); ctx.stroke(); ctx.globalAlpha = 1;
    // biohazard core + scan beam
    ctx.fillStyle = "#7dff6a"; ctx.shadowColor = "#7dff6a"; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(x, fy, 8 * s, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = "#16301a"; for (let k = 0; k < 3; k++) { const a = t * 2 + k * Math.PI * 2 / 3; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 4 * s, fy + Math.sin(a) * 4 * s, 2.2 * s, 0, 7); ctx.fill(); }
    ctx.fillStyle = "rgba(125,255,106,.12)"; ctx.beginPath(); ctx.moveTo(x - 4 * s, fy + 12 * s); ctx.lineTo(x - 18 * s + Math.sin(t * 2) * 10 * s, y); ctx.lineTo(x + 18 * s + Math.sin(t * 2) * 10 * s, y); ctx.lineTo(x + 4 * s, fy + 12 * s); ctx.fill();
    if (o.stun) stunStars(ctx, x, fy - 22 * s, s * 1.4, t);
    ctx.restore();
  },
  megabot(ctx, x, y, o) {
    const s = o.s || 1, t = o.t || 0;
    ctx.save();
    if (o.hit) ctx.translate(Math.sin(t * 60) * 3 * s, 0);
    const metal = (x0, y0, w, h, r, c1, c2) => { const g = ctx.createLinearGradient(x0, y0, x0 + w, y0 + h); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; rr(ctx, x0, y0, w, h, r); ctx.fill(); ctx.strokeStyle = "#1c1f2c"; ctx.lineWidth = 2 * s; ctx.stroke(); };
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(x, y, 44 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
    const step = Math.sin(t * 2) * 2 * s;
    metal(x - 30 * s, y - 42 * s + step, 22 * s, 38 * s, 6 * s, "#5d6482", "#2f3347");
    metal(x + 8 * s, y - 42 * s - step, 22 * s, 38 * s, 6 * s, "#5d6482", "#2f3347");
    metal(x - 34 * s, y - 8 * s + step, 30 * s, 9 * s, 3 * s, "#3b3f52", "#1c1f2c");
    metal(x + 4 * s, y - 8 * s - step, 30 * s, 9 * s, 3 * s, "#3b3f52", "#1c1f2c");
    // arms
    const sw = Math.sin(t * 2) * .12;
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.translate(x + sd * 48 * s, y - 94 * s); ctx.rotate(sd * sw);
      metal(-9 * s, 0, 18 * s, 34 * s, 7 * s, "#7c84a8", "#3b4058");
      metal(-10 * s, 30 * s, 20 * s, 24 * s, 7 * s, "#5d6482", "#2f3347");
      ctx.fillStyle = "#ff8a3d"; ctx.beginPath(); ctx.arc(0, 58 * s, 7 * s, 0, 7); ctx.fill();
      ctx.restore();
    }
    // torso
    metal(x - 40 * s, y - 102 * s, 80 * s, 64 * s, 14 * s, "#a4acd0", "#454b68");
    ctx.fillStyle = "#2a2e3e"; rr(ctx, x - 26 * s, y - 92 * s, 52 * s, 42 * s, 10 * s); ctx.fill();
    for (const sd of [-1, 1]) { ctx.fillStyle = "#ffd23f"; ctx.beginPath(); ctx.arc(x + sd * 32 * s, y - 94 * s, 3 * s, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#ff2d55"; ctx.shadowColor = "#ff2d55"; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(x, y - 71 * s, 11 * s + Math.sin(t * 5) * 2 * s, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.arc(x - 3 * s, y - 75 * s, 3 * s, 0, 7); ctx.fill();
    for (let k = 0; k < 4; k++) { ctx.fillStyle = (t * 4 | 0) % 4 === k ? "#7dff6a" : "#244a2a"; ctx.fillRect(x - 20 * s + k * 11 * s, y - 50 * s, 7 * s, 3 * s); }
    // head
    metal(x - 25 * s, y - 136 * s, 50 * s, 36 * s, 9 * s, "#b5bde0", "#5d6482");
    ctx.fillStyle = "#0b0c12"; rr(ctx, x - 19 * s, y - 128 * s, 38 * s, 15 * s, 5 * s); ctx.fill();
    const sc = (Math.sin(t * 2) + 1) / 2;
    ctx.fillStyle = "#ff2d55"; ctx.shadowColor = "#ff2d55"; ctx.shadowBlur = 12; ctx.fillRect(x - 17 * s + sc * 26 * s, y - 125 * s, 8 * s, 9 * s); ctx.shadowBlur = 0;
    ctx.strokeStyle = "#8e96b8"; ctx.lineWidth = 2.5 * s; ctx.beginPath(); ctx.moveTo(x + 14 * s, y - 136 * s); ctx.lineTo(x + 20 * s, y - 150 * s); ctx.stroke();
    ctx.fillStyle = Math.sin(t * 8) > 0 ? "#ff2d55" : "#661122"; ctx.beginPath(); ctx.arc(x + 20 * s, y - 151 * s, 3.5 * s, 0, 7); ctx.fill();
    if (o.stun) stunStars(ctx, x, y - 150 * s, s * 1.6, t);
    ctx.restore();
  },
};
function stunStars(ctx, x, y, s, t) {
  ctx.save(); ctx.fillStyle = "#ffe14a"; ctx.strokeStyle = "#a07800";
  for (let k = 0; k < 3; k++) { const a = t * 4 + k * Math.PI * 2 / 3; star(ctx, x + Math.cos(a) * 10 * s, y + Math.sin(a) * 3 * s, 3.2 * s); }
  ctx.restore();
}

/* ---------------- the player's avatar (user images) ---------------- */
const avatarCache = {};
export const AVATARS = [
  { id: 0, name: "Leo" }, { id: 2, name: "Valeria" }, { id: 4, name: "Nico" }, { id: 6, name: "Tomás" },
  { id: 8, name: "Don Pepe" }, { id: 10, name: "Sam" }, { id: 12, name: "Diego" },
];
/** avatar index: base id + 1 for the pirate outfit */
export function avatarImg(idx, view) {
  const k = idx + "-" + view;
  if (!avatarCache[k]) { const im = new Image(); im.src = `/assets/avatars/a${idx}-${view}.webp`; avatarCache[k] = im; }
  return avatarCache[k];
}
export function preloadAvatars() { for (let i = 0; i < 14; i++) for (const v of ["front", "side", "back"]) avatarImg(i, v); }
/** draw the avatar with its feet at (x, y); dir: down|up|left|right */
export function drawAvatar(ctx, idx, x, y, o = {}) {
  const view = o.dir === "up" ? "back" : (o.dir === "left" || o.dir === "right") ? "side" : "front";
  const im = avatarImg(idx, view);
  const H = (o.h || 64);
  const t = o.t || 0;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y, H * 0.2, H * 0.06, 0, 0, Math.PI * 2); ctx.fill();
  if (!im.complete || !im.naturalWidth) { ctx.restore(); return; }
  const W = H * im.naturalWidth / im.naturalHeight;
  const bob = o.walk ? Math.abs(Math.sin(t * 10)) * H * 0.04 : Math.sin(t * 2) * H * 0.008;
  const sq = o.walk ? 1 + Math.sin(t * 20) * 0.02 : 1;
  ctx.translate(x, y - bob);
  if (o.dir === "left") ctx.scale(-1, 1);
  if (o.walk) ctx.rotate(Math.sin(t * 10) * 0.05);
  ctx.scale(1 / sq, sq);
  ctx.drawImage(im, -W / 2, -H, W, H);
  ctx.restore();
}

/* ---------------- backgrounds for story scenes ---------------- */
function sky(ctx, w, h, top, bottom) { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
function seeded(i) { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); }
function skyline(ctx, w, h, base, color, lit, seed = 1, scale = 1) {
  let x = -10, i = 0;
  while (x < w + 20) {
    const bw = (40 + seeded(seed + i) * 70) * scale, bh = (80 + seeded(seed + i * 3) * 180) * scale;
    ctx.fillStyle = color; ctx.fillRect(x, base - bh, bw, bh);
    if (lit) for (let wy = base - bh + 10; wy < base - 10; wy += 16 * scale) for (let wx = x + 7; wx < x + bw - 8; wx += 13 * scale) {
      if (seeded(wx * 7 + wy) < lit) { ctx.fillStyle = seeded(wx + wy * 3) < .5 ? "rgba(255,220,120,.85)" : "rgba(160,220,255,.5)"; ctx.fillRect(wx, wy, 6 * scale, 8 * scale); }
    }
    x += bw + 4; i++;
  }
}
function ground(ctx, w, h, y, c1, c2) { const g = ctx.createLinearGradient(0, y, 0, h); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, y, w, h - y); }
function room(ctx, w, h, wall, floor, trim) {
  sky(ctx, w, h * 0.72, shade(wall, 1.08), shade(wall, 0.85)); ground(ctx, w, h, h * 0.72, floor, shade(floor, 0.7));
  ctx.fillStyle = trim; ctx.fillRect(0, h * 0.72 - 6, w, 6);
}
function windowAt(ctx, x, y, ww, hh, inner) { ctx.fillStyle = "#3a2d23"; ctx.fillRect(x - 4, y - 4, ww + 8, hh + 8); ctx.fillStyle = inner; ctx.fillRect(x, y, ww, hh); ctx.fillStyle = "#3a2d23"; ctx.fillRect(x + ww / 2 - 2, y, 4, hh); ctx.fillRect(x, y + hh / 2 - 2, ww, 4); }

export const BG = {
  city_day(ctx, w, h) {
    sky(ctx, w, h, "#7cc4ff", "#d8f0ff");
    ctx.fillStyle = "#fff8c8"; ctx.beginPath(); ctx.arc(w * 0.82, h * 0.18, 40, 0, Math.PI * 2); ctx.fill();
    skyline(ctx, w, h, h * 0.72, "#a9c0d8", 0, 3, 1); skyline(ctx, w, h, h * 0.74, "#7f9ab8", 0.2, 9, 0.8);
    ground(ctx, w, h, h * 0.72, "#8fd16a", "#5ea845"); ctx.fillStyle = "#c9c2b5"; ctx.fillRect(0, h * 0.8, w, h * 0.06);
  },
  city_night(ctx, w, h) {
    sky(ctx, w, h, "#0d1424", "#26314a");
    for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,255,255,${seeded(i) * 0.8})`; ctx.fillRect(seeded(i + 1) * w, seeded(i + 2) * h * 0.5, 2, 2); }
    ctx.fillStyle = "#cde3a5"; ctx.beginPath(); ctx.arc(w * 0.18, h * 0.16, 30, 0, Math.PI * 2); ctx.fill();
    skyline(ctx, w, h, h * 0.74, "#1b2234", 0.08, 5, 1); skyline(ctx, w, h, h * 0.76, "#121827", 0.05, 11, 0.8);
    ground(ctx, w, h, h * 0.74, "#2a3326", "#151a14"); ctx.fillStyle = "#3a3a40"; ctx.fillRect(0, h * 0.82, w, h * 0.07);
  },
  hollow_lab(ctx, w, h, t) {
    sky(ctx, w, h, "#0b1410", "#1d3326");
    ctx.fillStyle = "#1c2420"; ctx.fillRect(w * 0.2, h * 0.3, w * 0.6, h * 0.45);
    ctx.fillRect(w * 0.28, h * 0.12, 30, h * 0.2); ctx.fillRect(w * 0.66, h * 0.08, 30, h * 0.24);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = `rgba(125,255,106,${0.4 + 0.3 * Math.sin(t * 3 + i)})`; ctx.fillRect(w * 0.24 + i * w * 0.07, h * 0.4, w * 0.04, h * 0.08); }
    ctx.fillStyle = "#7dff6a"; ctx.font = `bold ${Math.round(h * 0.04)}px system-ui`; ctx.textAlign = "center"; ctx.fillText("HOLLOW LABS", w * 0.5, h * 0.36);
    ground(ctx, w, h, h * 0.75, "#1d2a1f", "#0b100c");
  },
  shelter(ctx, w, h) {
    room(ctx, w, h, "#6b7a8f", "#8a6b4f", "#3b3f47");
    ctx.fillStyle = "rgba(255,255,255,.08)"; for (let i = 0; i < 6; i++) ctx.fillRect(i * w / 6 + 20, h * 0.1, 4, h * 0.6);
    ctx.fillStyle = "#4d6b3a"; for (let i = 0; i < 3; i++) { rr(ctx, w * 0.06 + i * 70, h * 0.58, 60, 40, 4); ctx.fill(); }
    ctx.fillStyle = "#c33"; ctx.fillRect(w * 0.83, h * 0.3, 60, 40); ctx.fillStyle = "#fff"; ctx.fillRect(w * 0.83 + 24, h * 0.3 + 6, 12, 28); ctx.fillRect(w * 0.83 + 16, h * 0.3 + 14, 28, 12);
    ctx.fillStyle = "rgba(255,230,150,.15)"; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.1, 160, 0, Math.PI * 2); ctx.fill();
  },
  school(ctx, w, h) {
    room(ctx, w, h, "#d8c8a0", "#9b7b55", "#6b4f33");
    ctx.fillStyle = "#2f4f3a"; ctx.fillRect(w * 0.25, h * 0.15, w * 0.5, h * 0.3); ctx.strokeStyle = "#8b5a2b"; ctx.lineWidth = 8; ctx.strokeRect(w * 0.25, h * 0.15, w * 0.5, h * 0.3);
    ctx.fillStyle = "#f4f4f4"; ctx.font = `${Math.round(h * 0.05)}px Comic Sans MS, cursive`; ctx.textAlign = "center"; ctx.fillText("go → went → gone", w * 0.5, h * 0.27); ctx.fillText("play → played", w * 0.5, h * 0.37);
    ctx.fillStyle = "#8b5a2b"; for (let i = 0; i < 4; i++) { ctx.fillRect(w * 0.1 + i * w * 0.22, h * 0.62, w * 0.14, 10); ctx.fillRect(w * 0.1 + i * w * 0.22 + 6, h * 0.62, 6, 40); ctx.fillRect(w * 0.1 + i * w * 0.22 + w * 0.14 - 12, h * 0.62, 6, 40); }
  },
  library(ctx, w, h, t) {
    room(ctx, w, h, "#4a3326", "#5c3d2a", "#2a1b12");
    const cols = ["#a33b2f", "#2f6fa3", "#d9a33a", "#3a8f5a", "#7a3fa0", "#e0e0d0"];
    for (let sx = 0; sx < 3; sx++) { const x0 = w * 0.04 + sx * w * 0.33; ctx.fillStyle = "#2a1b12"; ctx.fillRect(x0, h * 0.08, w * 0.27, h * 0.62); for (let r = 0; r < 5; r++) for (let b = 0; b < 14; b++) { ctx.fillStyle = cols[(b * 7 + r * 3 + sx) % 6]; ctx.fillRect(x0 + 6 + b * (w * 0.27 - 12) / 14, h * 0.1 + r * h * 0.12, (w * 0.27 - 12) / 14 - 2, h * 0.1); } }
    ctx.fillStyle = `rgba(255,200,100,${0.15 + 0.05 * Math.sin(t * 8)})`; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.6, 200, 0, Math.PI * 2); ctx.fill();
  },
  hospital(ctx, w, h) {
    room(ctx, w, h, "#cfe3e0", "#9fb8b5", "#6d8a87");
    for (let i = 0; i < 3; i++) { const x = w * 0.08 + i * w * 0.32; ctx.fillStyle = "#e9eef0"; rr(ctx, x, h * 0.55, w * 0.22, h * 0.08, 6); ctx.fill(); ctx.fillStyle = "#8aa"; ctx.fillRect(x, h * 0.63, 6, 40); ctx.fillRect(x + w * 0.22 - 6, h * 0.63, 6, 40); ctx.fillStyle = "#fff"; rr(ctx, x + 4, h * 0.52, 40, 14, 6); ctx.fill(); }
    ctx.fillStyle = "#3fbf7f"; ctx.fillRect(w * 0.45, h * 0.12, 70, 26); ctx.fillStyle = "#fff"; ctx.font = "bold 16px system-ui"; ctx.textAlign = "center"; ctx.fillText("EXIT", w * 0.45 + 35, h * 0.12 + 19);
  },
  radio(ctx, w, h, t) {
    sky(ctx, w, h, "#2b1e4f", "#ff7a59");
    skyline(ctx, w, h, h * 0.8, "#24193f", 0.1, 21, 0.7);
    ctx.strokeStyle = "#c33"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * 0.42, h * 0.8); ctx.lineTo(w * 0.5, h * 0.08); ctx.lineTo(w * 0.58, h * 0.8); ctx.stroke();
    for (let i = 1; i < 8; i++) { const yy = h * 0.8 - i * h * 0.09, dx = (w * 0.08) * (1 - i / 8.7); ctx.beginPath(); ctx.moveTo(w * 0.5 - dx, yy); ctx.lineTo(w * 0.5 + dx, yy); ctx.stroke(); }
    for (let r = 0; r < 3; r++) { ctx.strokeStyle = `rgba(255,255,255,${0.6 - ((t * 0.8 + r / 3) % 1) * 0.6})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.08, 20 + ((t * 0.8 + r / 3) % 1) * 120, 0, Math.PI * 2); ctx.stroke(); }
    ground(ctx, w, h, h * 0.8, "#2d2340", "#150f22");
  },
  lab(ctx, w, h, t) {
    room(ctx, w, h, "#2c3e57", "#3c4a5e", "#1e2a3b");
    ctx.fillStyle = "#1b2a3a"; for (let i = 0; i < 4; i++) { rr(ctx, w * 0.05 + i * 90, h * 0.2, 70, 50, 6); ctx.fill(); ctx.fillStyle = `hsl(${(i * 70 + t * 40) % 360},70%,60%)`; ctx.fillRect(w * 0.05 + i * 90 + 8, h * 0.2 + 8, 54 * (0.5 + 0.5 * Math.sin(t * 2 + i)), 6); ctx.fillStyle = "#1b2a3a"; }
    const px = w * 0.78, py = h * 0.72;
    ctx.fillStyle = "#8aa0b8"; rr(ctx, px - 60, py - 190, 120, 190, 55); ctx.fill();
    const g = ctx.createRadialGradient(px, py - 95, 5, px, py - 95, 60); g.addColorStop(0, "rgba(120,240,255,.95)"); g.addColorStop(1, "rgba(60,120,255,.2)");
    ctx.fillStyle = g; rr(ctx, px - 45, py - 175, 90, 160, 42); ctx.fill();
    ctx.strokeStyle = "#d4af37"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py - 210, 22, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 8; k++) { const a = t + k * Math.PI / 4; ctx.fillStyle = "#d4af37"; ctx.fillRect(px + Math.cos(a) * 24 - 3, py - 210 + Math.sin(a) * 24 - 3, 6, 6); }
  },
  lab_storm(ctx, w, h, t) {
    BG.lab(ctx, w, h, t);
    ctx.fillStyle = "rgba(10,15,30,.45)"; ctx.fillRect(0, 0, w, h);
  },
  portal(ctx, w, h, t) {
    sky(ctx, w, h, "#05051a", "#1b0b3a");
    for (let i = 0; i < 24; i++) { ctx.strokeStyle = `hsla(${(i * 15 + t * 120) % 360},90%,60%,.6)`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(w / 2, h / 2, 20 + i * 18 + ((t * 80) % 18), 0, Math.PI * 2); ctx.stroke(); }
  },
  island(ctx, w, h, t) {
    sky(ctx, w, h, "#5ec8ff", "#c8f0ff");
    ctx.fillStyle = "#fff8d0"; ctx.beginPath(); ctx.arc(w * 0.15, h * 0.18, 34, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createLinearGradient(0, h * 0.55, 0, h); g.addColorStop(0, "#1e8fd0"); g.addColorStop(1, "#0b4f80"); ctx.fillStyle = g; ctx.fillRect(0, h * 0.55, w, h * 0.45);
    for (let i = 0; i < 12; i++) { ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 2; ctx.beginPath(); const yy = h * 0.6 + i * 14; ctx.moveTo(((t * 30 + i * 60) % (w + 100)) - 100, yy); ctx.lineTo(((t * 30 + i * 60) % (w + 100)) - 60, yy); ctx.stroke(); }
    ctx.fillStyle = "#f0d58c"; ctx.beginPath(); ctx.ellipse(w * 0.35, h * 0.78, w * 0.4, h * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7a4a22"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(w * 0.12, h * 0.75); ctx.quadraticCurveTo(w * 0.1, h * 0.5, w * 0.15, h * 0.4); ctx.stroke();
    ctx.fillStyle = "#2f9b4a"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(w * 0.15 + Math.cos(k * 1.3) * 30, h * 0.4 + Math.sin(k * 1.3) * 10, 40, 10, k * 1.3, 0, Math.PI * 2); ctx.fill(); }
    const sx = w * 0.82 + Math.sin(t * 0.5) * 10; ctx.fillStyle = "#3a2516"; ctx.beginPath(); ctx.moveTo(sx - 60, h * 0.55); ctx.lineTo(sx + 60, h * 0.55); ctx.lineTo(sx + 45, h * 0.6); ctx.lineTo(sx - 45, h * 0.6); ctx.fill(); ctx.fillRect(sx - 2, h * 0.32, 4, h * 0.23); ctx.fillStyle = "#222"; ctx.fillRect(sx - 30, h * 0.34, 60, 40); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(sx, h * 0.39, 7, 0, Math.PI * 2); ctx.fill();
  },
  desert(ctx, w, h) {
    sky(ctx, w, h, "#ffb35c", "#ffe7b0");
    ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.arc(w * 0.8, h * 0.2, 46, 0, Math.PI * 2); ctx.fill();
    const pyr = (x, s, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - s, h * 0.7); ctx.lineTo(x, h * 0.7 - s * 0.9); ctx.lineTo(x + s, h * 0.7); ctx.fill(); ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.beginPath(); ctx.moveTo(x, h * 0.7 - s * 0.9); ctx.lineTo(x + s, h * 0.7); ctx.lineTo(x + s * 0.2, h * 0.7); ctx.fill(); };
    pyr(w * 0.3, 150, "#e3b467"); pyr(w * 0.6, 110, "#d9a85a"); pyr(w * 0.85, 70, "#cf9d50");
    ground(ctx, w, h, h * 0.7, "#f0c879", "#d9a85a");
  },
  castle(ctx, w, h) {
    sky(ctx, w, h, "#6aa7e8", "#d7ecff");
    ctx.fillStyle = "#6fae5a"; ctx.beginPath(); ctx.ellipse(w * 0.6, h * 0.78, w * 0.5, h * 0.25, 0, Math.PI, 0); ctx.fill();
    const cx = w * 0.6, cy = h * 0.55; ctx.fillStyle = "#9da3ab"; ctx.fillRect(cx - 110, cy - 60, 220, 90);
    for (const tx of [-130, 90]) { ctx.fillRect(cx + tx, cy - 120, 40, 150); ctx.fillStyle = "#b03a2e"; ctx.beginPath(); ctx.moveTo(cx + tx - 6, cy - 120); ctx.lineTo(cx + tx + 20, cy - 165); ctx.lineTo(cx + tx + 46, cy - 120); ctx.fill(); ctx.fillStyle = "#9da3ab"; }
    for (let i = 0; i < 11; i++) ctx.fillRect(cx - 110 + i * 20, cy - 72, 12, 12);
    ctx.fillStyle = "#5a3a22"; rr(ctx, cx - 22, cy - 10, 44, 40, 20); ctx.fill();
    ground(ctx, w, h, h * 0.78, "#5f9e4c", "#3f7a33");
  },
  neo_city(ctx, w, h, t) {
    sky(ctx, w, h, "#120c3a", "#5a2a8a");
    skyline(ctx, w, h, h * 0.76, "#2a1f5e", 0.25, 31, 1.2); skyline(ctx, w, h, h * 0.8, "#1a1440", 0.35, 41, 0.9);
    for (let i = 0; i < 4; i++) { const x = ((t * 60 + i * 260) % (w + 100)) - 50, y = h * (0.2 + i * 0.1); ctx.fillStyle = "#ff4fa3"; rr(ctx, x, y, 34, 10, 5); ctx.fill(); ctx.fillStyle = "rgba(79,227,255,.5)"; ctx.fillRect(x - 30, y + 4, 30, 2); }
    ground(ctx, w, h, h * 0.8, "#2b2160", "#0f0b26"); ctx.strokeStyle = "rgba(79,227,255,.4)"; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(w / 2, h * 0.8); ctx.lineTo(i * w / 9, h); ctx.stroke(); }
  },
};
