import "dotenv/config";
import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { openStore, newId, rankField } from "./db.js";
import { blankUser, applyMission, applyStreet, publicUser, touchStreak, applyLoot, applyUse, applyEquip } from "./game.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = +process.env.PORT || 3011;
const store = await openStore();

// JWT secret: from .env, or generated once and kept in data/ so sessions survive restarts
let SECRET = process.env.JWT_SECRET;
if (!SECRET) {
  const f = path.join(ROOT, "data", ".secret");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(32).toString("hex"));
  SECRET = fs.readFileSync(f, "utf8").trim();
}
const COOKIE = "vq_session";
const cookieOpts = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 30 * 864e5 };

const app = express();
app.disable("x-powered-by");
// online hosts (Render, Railway...) put a proxy in front: trust it so HTTPS cookies and the login limit work
if (process.env.NODE_ENV === "production" || process.env.TRUST_PROXY) app.set("trust proxy", 1);
app.use(express.json({ limit: "64kb" }));
app.use(cookieParser());
app.use((req, res, next) => { res.set("X-Content-Type-Options", "nosniff"); res.set("Referrer-Policy", "same-origin"); next(); });

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
async function auth(req, res, next) {
  try {
    const tok = req.cookies[COOKIE];
    const { sub } = jwt.verify(tok, SECRET);
    const u = await store.byId(sub);
    if (!u) throw new Error("no user");
    req.user = u;
    next();
  } catch { res.status(401).json({ error: "Inicia sesión para continuar" }); }
}
const login = (res, u) => res.cookie(COOKIE, jwt.sign({ sub: u._id }, SECRET, { expiresIn: "30d" }), cookieOpts);
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false, message: { error: "Demasiados intentos. Espera unos minutos." } });

const USER_RE = /^[a-z0-9_.-]{3,20}$/;
const cleanName = s => String(s || "").replace(/[<>&"'`]/g, "").replace(/\s+/g, " ").trim().slice(0, 20);

app.post("/api/auth/register", authLimiter, wrap(async (req, res) => {
  const username = String(req.body.username || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!USER_RE.test(username)) return res.status(400).json({ error: "El usuario debe tener de 3 a 20 letras o números (sin espacios)." });
  if (password.length < 6 || password.length > 100) return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres." });
  if (await store.byName(username)) return res.status(409).json({ error: "Ese usuario ya existe. Elige otro." });
  const u = blankUser(newId(), username, cleanName(req.body.displayName) || username, await bcrypt.hash(password, 10));
  if (Number.isInteger(req.body.avatar) && req.body.avatar >= 0 && req.body.avatar < 14) u.avatar = req.body.avatar - (req.body.avatar % 2);
  touchStreak(u);
  try { await store.create(u); } catch (e) { if (e.code === 11000) return res.status(409).json({ error: "Ese usuario ya existe. Elige otro." }); throw e; }
  login(res, u);
  res.json({ me: publicUser(u) });
}));

app.post("/api/auth/login", authLimiter, wrap(async (req, res) => {
  const username = String(req.body.username || "").trim().toLowerCase();
  const u = await store.byName(username);
  if (!u || !(await bcrypt.compare(String(req.body.password || ""), u.passHash))) return res.status(401).json({ error: "Usuario o contraseña incorrectos." });
  u.lastSeen = new Date(); touchStreak(u); await store.save(u);
  login(res, u);
  res.json({ me: publicUser(u) });
}));

app.post("/api/auth/logout", (req, res) => { res.clearCookie(COOKIE, { ...cookieOpts, maxAge: undefined }); res.json({ ok: true }); });

app.get("/api/me", auth, (req, res) => res.json({ me: publicUser(req.user) }));

app.patch("/api/me", auth, wrap(async (req, res) => {
  const u = req.user;
  if (Number.isInteger(req.body.avatar) && req.body.avatar >= 0 && req.body.avatar < 14) u.avatar = req.body.avatar - (req.body.avatar % 2);
  if (["normal", "pirata"].includes(req.body.outfit)) u.outfit = req.body.outfit;
  if (req.body.displayName !== undefined) u.displayName = cleanName(req.body.displayName) || u.username;
  await store.save(u);
  res.json({ me: publicUser(u) });
}));

app.post("/api/progress/mission", auth, wrap(async (req, res) => {
  const u = req.user;
  const result = applyMission(u, req.body);
  await store.save(u);
  res.json({ result, me: publicUser(u) });
}));

app.post("/api/progress/street", auth, wrap(async (req, res) => {
  const u = req.user;
  const result = applyStreet(u, req.body);
  await store.save(u);
  res.json({ result, me: publicUser(u) });
}));

for (const [route, fn] of [["loot", applyLoot], ["use", applyUse], ["equip", applyEquip]]) {
  app.post("/api/inventory/" + route, auth, wrap(async (req, res) => {
    const u = req.user;
    const result = fn(u, req.body);
    await store.save(u);
    res.json({ result, me: publicUser(u) });
  }));
}

app.post("/api/progress/seen", auth, wrap(async (req, res) => {
  const u = req.user;
  const key = String(req.body.key || "").slice(0, 40);
  if (/^[a-z0-9:_-]+$/i.test(key) && !u.seen.includes(key) && u.seen.length < 200) { u.seen.push(key); await store.save(u); }
  res.json({ me: publicUser(u) });
}));

app.get("/api/ranking", auth, wrap(async (req, res) => {
  const field = rankField(req.query.world);
  const top = await store.top(field, 50);
  const mine = req.user[field] || 0;
  res.json({
    field,
    top: top.map((u, i) => ({ rank: i + 1, name: u.displayName || u.username, avatar: u.avatar, xp: u[field] || 0, stars: u.stars || 0, streak: (u.streak && u.streak.days) || 0, me: u._id === req.user._id })),
    me: { rank: mine > 0 ? await store.rankOf(field, mine) : null, xp: mine },
  });
}));

app.get("/api/health", (req, res) => res.json({ ok: true, db: store.kind }));

// Code is served under /b/<version>/ so a new version never reuses old files from the browser cache.
app.use((req, res, next) => { const m = req.url.match(/^\/b\/[\w.-]+(\/.*)$/); if (m) req.url = m[1]; next(); });
app.use(express.static(path.join(ROOT, "public"), {
  extensions: ["html"],
  setHeaders(res, file) {
    if (/\.(html|js|css|json)$/.test(file)) res.setHeader("Cache-Control", "no-cache");
    else res.setHeader("Cache-Control", "public, max-age=3600");
  },
}));
app.use((err, req, res, next) => {
  if (err.status) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: "Error del servidor" });
});

const server = app.listen(PORT, () => {
  console.log(`\n🎮 Verb Quest listo en http://localhost:${PORT}`);
  console.log(`💾 Base de datos: ${store.kind}${store.kind !== "mongodb" ? " (data/db.json). Agrega MONGODB_URI en .env para usar MongoDB." : ""}\n`);
  if (process.env.NODE_ENV === "production" && store.kind !== "mongodb") console.warn("⚠️  En internet falta MONGODB_URI: las cuentas se borrarán cada vez que el servidor se reinicie.");
});

server.on("error", err => {
  if (err.code === "EADDRINUSE") {
    console.error(`\n⚠️  El puerto ${PORT} ya está ocupado: hay otro servidor del juego abierto.`);
    console.error("   Cierra la otra ventana negra (Ctrl+C) y vuelve a ejecutar npm start.\n");
    process.exit(1);
  }
  throw err;
});
