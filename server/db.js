/* Storage: MongoDB (when MONGODB_URI is set) or a local JSON file so the
   game also runs without installing anything else. Both expose the same
   small API used by the routes. */
import fs from "fs";
import path from "path";
import crypto from "crypto";
import mongoose from "mongoose";
import { fileURLToPath } from "url";

const FIELDS = { all: "xpTotal", time: "xpTime", zombie: "xpZombie" };
export const rankField = w => FIELDS[w] || FIELDS.all;

/* ---------------- MongoDB ---------------- */
function mongoStore() {
  const schema = new mongoose.Schema({
    _id: { type: String },
    username: { type: String, required: true, unique: true, index: true },
    displayName: String,
    passHash: String,
    avatar: { type: Number, default: 0 },
    outfit: { type: String, default: "normal" },
    missions: { type: mongoose.Schema.Types.Mixed, default: {} },
    verbs: { type: mongoose.Schema.Types.Mixed, default: {} },
    skills: { type: mongoose.Schema.Types.Mixed, default: {} },
    seen: { type: [String], default: [] },
    xpTime: { type: Number, default: 0, index: true },
    xpZombie: { type: Number, default: 0, index: true },
    xpStreet: { type: Number, default: 0 },
    xpTotal: { type: Number, default: 0, index: true },
    stars: { type: Number, default: 0 },
    streak: { type: mongoose.Schema.Types.Mixed, default: { days: 0, last: "" } },
    street: { type: mongoose.Schema.Types.Mixed, default: { day: "", count: 0 } },
    inventory: { type: mongoose.Schema.Types.Mixed, default: {} },
    weapons: { type: [String], default: ["punos"] },
    equipped: { type: String, default: "punos" },
    looted: { type: mongoose.Schema.Types.Mixed, default: {} },
    buffs: { type: mongoose.Schema.Types.Mixed, default: {} },
    createdAt: { type: Date, default: Date.now },
    lastSeen: { type: Date, default: Date.now },
  }, { minimize: false, versionKey: false });
  const User = mongoose.models.User || mongoose.model("User", schema);
  return {
    kind: "mongodb",
    async connect(uri) { await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 }); await User.init(); },
    byName: name => User.findOne({ username: name }).lean(),
    byId: id => User.findById(id).lean(),
    async create(doc) { await User.create(doc); return doc; },
    async save(doc) { await User.replaceOne({ _id: doc._id }, doc); return doc; },
    top: (field, limit) => User.find({ [field]: { $gt: 0 } }).sort({ [field]: -1, stars: -1, createdAt: 1 }).limit(limit).lean(),
    rankOf: async (field, value) => 1 + await User.countDocuments({ [field]: { $gt: value } }),
  };
}

/* ---------------- JSON file (no database installed) ---------------- */
function fileStore(file) {
  let data = { users: {} };
  let timer = null, dirty = false;
  const writeNow = () => {
    clearTimeout(timer); timer = null;
    if (!dirty) return; dirty = false;
    try { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file + ".tmp", JSON.stringify(data)); fs.renameSync(file + ".tmp", file); }
    catch (e) { console.error("No se pudo guardar data/db.json:", e.message); dirty = true; }
  };
  // write at most every 300 ms, and always before the server closes (Ctrl+C) so no progress is lost
  const flush = () => { dirty = true; if (!timer) timer = setTimeout(writeNow, 300); };
  for (const sig of ["SIGINT", "SIGTERM"]) process.once(sig, () => { writeNow(); process.exit(0); });
  process.once("exit", writeNow);
  const clone = o => o && JSON.parse(JSON.stringify(o));
  return {
    kind: "archivo local",
    async connect() {
      if (!fs.existsSync(file)) return;
      try { data = JSON.parse(fs.readFileSync(file, "utf8")); if (!data || typeof data.users !== "object") throw new Error("formato"); }
      catch (e) {
        // a damaged file (for example, the PC turned off while saving) must not stop the game: keep a copy and start clean
        const bad = file + ".danado-" + Date.now();
        fs.copyFileSync(file, bad);
        console.error(`⚠️  data/db.json estaba dañado. Se guardó una copia en ${path.basename(bad)} y se empezó uno nuevo.`);
        data = { users: {} };
      }
    },
    async byName(name) { return clone(Object.values(data.users).find(u => u.username === name)); },
    async byId(id) { return clone(data.users[id]); },
    async create(doc) { if (Object.values(data.users).some(u => u.username === doc.username)) { const e = new Error("dup"); e.code = 11000; throw e; } data.users[doc._id] = clone(doc); flush(); return doc; },
    async save(doc) { data.users[doc._id] = clone(doc); flush(); return doc; },
    async top(field, limit) { return clone(Object.values(data.users).filter(u => u[field] > 0).sort((a, b) => b[field] - a[field] || b.stars - a.stars).slice(0, limit)); },
    async rankOf(field, value) { return 1 + Object.values(data.users).filter(u => u[field] > value).length; },
  };
}

export async function openStore() {
  const uri = process.env.MONGODB_URI;
  if (uri) {
    const s = mongoStore();
    await s.connect(uri);
    return s;
  }
  // next to the game folder, no matter from which folder the server was started
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const s = fileStore(path.resolve(root, process.env.DATA_FILE || "data/db.json"));
  await s.connect();
  return s;
}
export const newId = () => crypto.randomBytes(12).toString("hex");
