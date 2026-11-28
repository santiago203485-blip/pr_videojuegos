/* =====================================================================
   ITEMS: food with powers, weapons, keys and the loot tables of the
   containers you find inside houses. Shared by the browser and the server
   (the server rolls the loot so nobody can cheat).
   ===================================================================== */

/** 10 foods. dur = seconds the power lasts (0 = instant). */
export const FOODS = {
  cafe:      { name: "Café",              en: "coffee",       icon: "☕", power: "Rapidez",   dur: 45,  desc: "Corres mucho más rápido durante 45 s." },
  manzana:   { name: "Manzana",           en: "apple",        icon: "🍎", power: "Salud",     dur: 0,   desc: "Recupera todas tus vidas de la calle. En una misión: +1 vida." },
  pan:       { name: "Pan",               en: "bread",        icon: "🍞", power: "Escudo",    dur: 60,  desc: "Un escudo te protege del próximo enemigo que te toque." },
  chocolate: { name: "Chocolate",         en: "chocolate",    icon: "🍫", power: "Fuerza",    dur: 45,  desc: "Tus golpes aturden el doble de tiempo y llegan más lejos." },
  zanahoria: { name: "Zanahoria",         en: "carrot",       icon: "🥕", power: "Visión",    dur: 60,  desc: "Ves más lejos en la oscuridad y brillan los cofres con premios." },
  miel:      { name: "Miel",              en: "honey",        icon: "🍯", power: "Pista",     dur: 0,   desc: "En una misión: quita dos respuestas incorrectas (50/50)." },
  te:        { name: "Té de hierbas",     en: "tea",          icon: "🍵", power: "Calma",     dur: 45,  desc: "Los enemigos se mueven lento durante 45 s." },
  pimiento:  { name: "Pimiento picante",  en: "hot pepper",   icon: "🌶️", power: "Explosión", dur: 0,   desc: "¡Lanzas fuego! Aturde a todos los enemigos cercanos." },
  galleta:   { name: "Galleta de la suerte", en: "fortune cookie", icon: "🥠", power: "Suerte", dur: 120, desc: "Durante 2 minutos los desafíos de la calle dan el doble de XP." },
  sombra:    { name: "Poción de sombra",  en: "shadow potion", icon: "🧪", power: "Sigilo",   dur: 30,  desc: "Te vuelves casi invisible: los enemigos no te ven durante 30 s." },
};

/** weapons: stun = seconds an enemy stays dizzy; range in tiles; cd = seconds between hits */
export const WEAPONS = {
  punos:    { name: "Puños",            icon: "👊", stun: 2.5, range: 1.2, cd: .45, desc: "Siempre los tienes. Aturden un poco." },
  rama:     { name: "Rama",             icon: "🪵", stun: 3.5, range: 1.5, cd: .5,  desc: "Un palo resistente." },
  bate:     { name: "Bate de béisbol",  icon: "🏏", stun: 5,   range: 1.7, cd: .6,  desc: "Golpe fuerte: aturde 5 segundos." },
  sarten:   { name: "Sartén",           icon: "🍳", stun: 4.5, range: 1.4, cd: .45, desc: "¡CLANG! Rápida y ruidosa." },
  espada:   { name: "Alfanje pirata",   icon: "🗡️", stun: 5,   range: 1.9, cd: .5,  desc: "La espada curva de los piratas." },
  tirachinas: { name: "Tirachinas",     icon: "🪃", stun: 3.5, range: 7,   cd: .7,  ranged: true, desc: "Dispara piedras desde lejos." },
  linterna: { name: "Linterna UV",      icon: "🔦", stun: 6,   range: 3.2, cd: .9,  cone: true, desc: "Luz especial: los Olvidados se quedan quietos 6 s." },
  laser:    { name: "Pistola láser",    icon: "🔫", stun: 5,   range: 9,   cd: .55, ranged: true, desc: "Rayo del futuro. Largo alcance." },
};
export const WEAPON_ORDER = Object.keys(WEAPONS);

/** keys open special buildings */
export const KEYS = {
  llave_armeria: { name: "Llave de la armería", icon: "🗝️", desc: "Abre la Armería de la policía en Ciudad Z." },
  llave_capitan: { name: "Llave del capitán",   icon: "🗝️", desc: "Abre el camarote del barco del capitán." },
  escarabajo:    { name: "Escarabajo dorado",   icon: "🪲", desc: "Abre la tumba secreta de la pirámide." },
  llave_torre:   { name: "Llave de la torre",   icon: "🗝️", desc: "Abre la torre del mago en la aldea." },
  tarjeta:       { name: "Tarjeta de acceso",   icon: "💳", desc: "Abre la bóveda del Nova Lab." },
};

export const ALL_ITEMS = { ...FOODS, ...KEYS };
export const itemInfo = id => FOODS[id] || KEYS[id] || WEAPONS[id] || null;

/** loot tables: weighted list of [itemId, weight]. Each open gives 1-2 items. */
export const TABLES = {
  kitchen: [["manzana", 4], ["pan", 4], ["cafe", 3], ["miel", 2], ["chocolate", 2], ["zanahoria", 3], ["te", 2], ["pimiento", 1]],
  pantry:  [["pan", 3], ["miel", 3], ["zanahoria", 3], ["galleta", 2], ["te", 2], ["pimiento", 2]],
  medical: [["manzana", 3], ["te", 4], ["pan", 2], ["sombra", 1], ["miel", 1]],
  magic:   [["sombra", 3], ["galleta", 3], ["chocolate", 2], ["pimiento", 2], ["cafe", 1]],
  general: [["manzana", 3], ["pan", 3], ["cafe", 2], ["chocolate", 2], ["zanahoria", 2], ["miel", 2], ["te", 2], ["pimiento", 1], ["galleta", 1], ["sombra", 1]],
  treasure:[["galleta", 3], ["sombra", 2], ["chocolate", 2], ["miel", 2], ["pimiento", 2]],
};

/* every container that exists, by id → { table, first (guaranteed the first time), key? }.
   Filled in by data/interiors.js (it registers the containers of each room). */
export const CONTAINERS = {};
export function registerContainer(id, def) { CONTAINERS[id] = def; }

/** tiny seeded random so the server can roll loot */
function rng(seed) { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function rollLoot(containerId, seed, owned = {}) {
  const c = CONTAINERS[containerId];
  if (!c) return null;
  const r = rng(containerId + "|" + seed);
  const out = [];
  if (c.first && !owned[c.first]) out.push(c.first);
  const tab = TABLES[c.table] || TABLES.general;
  const total = tab.reduce((s, [, w]) => s + w, 0);
  const n = c.first && !owned[c.first] ? (c.extra ?? 1) : 1 + (r() < .45 ? 1 : 0);
  for (let k = 0; k < n; k++) { let x = r() * total; for (const [id, w] of tab) { x -= w; if (x <= 0) { out.push(id); break; } } }
  return out;
}
