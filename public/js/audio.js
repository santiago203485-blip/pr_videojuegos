/* Voice (text-to-speech), speech recognition, sound effects and music. */

const settings = loadSettings();
export function loadSettings() {
  try { return Object.assign({ voice: 1, rate: 0.9, sfx: 0.6, music: 0.35 }, JSON.parse(localStorage.getItem("vq-settings") || "{}")); }
  catch { return { voice: 1, rate: 0.9, sfx: 0.6, music: 0.35 }; }
}
export function getSettings() { return settings; }
export function saveSettings(patch) {
  Object.assign(settings, patch);
  try { localStorage.setItem("vq-settings", JSON.stringify(settings)); } catch {}
  if (musicGain) musicGain.gain.value = settings.music * 0.5;
}

/* ---------------- text to speech ---------------- */
let voices = [];
function refreshVoices() {
  if (!("speechSynthesis" in window)) return;
  voices = speechSynthesis.getVoices().filter(v => /^en(-|_)/i.test(v.lang));
}
if ("speechSynthesis" in window) {
  refreshVoices();
  speechSynthesis.onvoiceschanged = refreshVoices;
}
function bestVoice(kind) {
  if (!voices.length) return null;
  const pref = kind === "deep" ? /(Daniel|Fred|Male|Guy|David|Alex)/i : /(Samantha|Google US|Jenny|Aria|Zira|Female|Karen)/i;
  return voices.find(v => pref.test(v.name)) || voices.find(v => /en-US/i.test(v.lang)) || voices[0];
}
export const canSpeak = () => "speechSynthesis" in window;
/** speak English text; resolves when finished (or right away when voice is off) */
export function say(text, opts = {}) {
  return new Promise(res => {
    if (!canSpeak() || !settings.voice || !text) return res();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/_+/g, "blank"));
    u.lang = "en-US";
    const v = bestVoice(opts.voice);
    if (v) u.voice = v;
    u.rate = (opts.rate || 1) * settings.rate;
    u.pitch = opts.pitch || 1;
    let done = false;
    const end = () => { if (!done) { done = true; res(); } };
    u.onend = end; u.onerror = end;
    setTimeout(end, 1500 + text.length * 120);
    speechSynthesis.speak(u);
  });
}
export const stopSay = () => canSpeak() && speechSynthesis.cancel();

/* ---------------- speech recognition ---------------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = () => !!SR;
/** listen once; resolves with a list of transcripts (lowercase) */
export function listen(timeoutMs = 6000) {
  return new Promise((res, rej) => {
    if (!SR) return rej(new Error("no-sr"));
    const r = new SR();
    r.lang = "en-US";
    r.interimResults = false;
    r.maxAlternatives = 5;
    let got = [];
    const t = setTimeout(() => { try { r.stop(); } catch {} }, timeoutMs);
    r.onresult = e => { for (const alt of e.results[0]) got.push(alt.transcript.toLowerCase()); };
    r.onerror = e => { clearTimeout(t); rej(e.error || e); };
    r.onend = () => { clearTimeout(t); res(got); };
    try { r.start(); } catch (e) { rej(e); }
  });
}

/* ---------------- sound effects (synthesized) ---------------- */
let ac, sfxGain, musicGain;
export function audioCtx() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ac = new C();
    sfxGain = ac.createGain(); sfxGain.connect(ac.destination);
    musicGain = ac.createGain(); musicGain.gain.value = settings.music * 0.5; musicGain.connect(ac.destination);
  }
  if (ac.state === "suspended") ac.resume();
  return ac;
}
function tone(freq, dur, type = "sine", vol = 0.3, when = 0, slide = 0) {
  const a = audioCtx(); if (!a || !settings.sfx) return;
  const t = a.currentTime + when;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol * settings.sfx, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(sfxGain);
  o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol = 0.3, when = 0, hp = 800) {
  const a = audioCtx(); if (!a || !settings.sfx) return;
  const t = a.currentTime + when;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(); s.buffer = buf;
  const f = a.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp;
  const g = a.createGain(); g.gain.value = vol * settings.sfx;
  s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t);
}
export const sfx = {
  click: () => tone(660, 0.06, "triangle", 0.15),
  good: () => { tone(660, 0.12, "triangle", 0.25); tone(880, 0.12, "triangle", 0.25, 0.09); tone(1320, 0.2, "triangle", 0.2, 0.18); },
  bad: () => { tone(220, 0.25, "sawtooth", 0.15, 0, -80); tone(180, 0.3, "square", 0.08, 0.08, -60); },
  cure: () => { for (let i = 0; i < 6; i++) tone(700 + i * 160, 0.18, "sine", 0.15, i * 0.05); },
  hit: () => { noise(0.18, 0.35, 0, 400); tone(140, 0.2, "square", 0.15, 0, -60); },
  win: () => { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.25, i * 0.12)); },
  lose: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, "sawtooth", 0.12, i * 0.18)); },
  talk: () => tone(420 + Math.random() * 200, 0.04, "square", 0.04),
  boom: () => { noise(0.8, 0.5, 0, 60); tone(80, 0.8, "sine", 0.4, 0, -40); },
  zap: () => { tone(1200, 0.25, "sawtooth", 0.1, 0, -900); },
  step: () => noise(0.04, 0.05, 0, 2000),
  coin: () => { tone(988, 0.08, "square", 0.12); tone(1318, 0.2, "square", 0.12, 0.07); },
  portal: () => { tone(200, 1.2, "sine", 0.2, 0, 900); tone(300, 1.2, "triangle", 0.1, 0.1, 1200); },
  horn: () => { tone(392, 0.28, "square", 0.08); tone(494, 0.28, "square", 0.06); },
  crash: () => { noise(0.25, 0.4, 0, 300); tone(90, 0.25, "square", 0.12, 0, -40); },
  door: () => { noise(0.08, 0.2, 0, 1200); tone(180, 0.08, "square", 0.08); },
  groan: () => { tone(110 + Math.random() * 30, 0.6, "sawtooth", 0.05, 0, -30); },
};

/* engine hum while driving: engine(speed 0..1) keeps it running, engine(null) stops it */
let eng = null;
export function engine(level) {
  const a = audioCtx(); if (!a) return;
  if (level === null || !settings.sfx) { if (eng) { eng.g.gain.setTargetAtTime(0, a.currentTime, .08); const e = eng; setTimeout(() => { try { e.o.stop(); e.o2.stop(); } catch (_) {} }, 400); eng = null; } return; }
  if (!eng) {
    const o = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain();
    o.type = "sawtooth"; o2.type = "square"; f.type = "lowpass"; f.frequency.value = 420; g.gain.value = 0;
    o.connect(f); o2.connect(f); f.connect(g); g.connect(sfxGain); o.start(); o2.start();
    eng = { o, o2, g };
  }
  const t = a.currentTime;
  eng.o.frequency.setTargetAtTime(48 + level * 95, t, .1); eng.o2.frequency.setTargetAtTime(24 + level * 47, t, .1);
  eng.g.gain.setTargetAtTime((.045 + level * .05) * settings.sfx, t, .1);
}

/* ---------------- music: small generative loops ---------------- */
let musicTimer = null, musicStyle = null;
const SCALES = {
  time: { notes: [261.6, 293.7, 329.6, 392, 440, 523.3], bass: [130.8, 98, 110, 87.3], wave: "triangle", tempo: 0.28 },
  zombie: { notes: [220, 246.9, 261.6, 329.6, 349.2, 440], bass: [110, 87.3, 98, 82.4], wave: "sine", tempo: 0.42 },
  menu: { notes: [293.7, 349.2, 392, 440, 523.3, 587.3], bass: [146.8, 116.5, 130.8, 110], wave: "triangle", tempo: 0.34 },
  boss: { notes: [220, 233, 261.6, 311, 329.6, 440], bass: [110, 110, 116.5, 103.8], wave: "square", tempo: 0.2 },
};
export function playMusic(style) {
  if (musicStyle === style) return;
  stopMusic();
  musicStyle = style;
  const a = audioCtx(); if (!a) return;
  const S = SCALES[style] || SCALES.menu;
  let step = 0;
  const tick = () => {
    if (!settings.music) return;
    const t = a.currentTime + 0.05;
    const note = (f, d, vol, type) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + d + 0.05);
    };
    if (step % 8 === 0) note(S.bass[(step / 8) % S.bass.length], S.tempo * 8, 0.12, "sine");
    if (step % 2 === 0 || Math.random() < 0.3) note(S.notes[Math.floor(Math.random() * S.notes.length)] * (Math.random() < 0.2 ? 2 : 1), S.tempo * 2.5, style === "boss" ? 0.04 : 0.07, S.wave);
    step++;
  };
  musicTimer = setInterval(tick, S.tempo * 1000);
}
export function stopMusic() { clearInterval(musicTimer); musicTimer = null; musicStyle = null; }
