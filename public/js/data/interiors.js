/* =====================================================================
   INTERIORS: rooms you can enter from the maps. Each room has furniture
   and containers (fridges, cupboards, chests…) with items inside.
   - style: look of floor and walls
   - furn: [type, x, y, opts]  (decoration, positions in tiles)
   - box:  containers { id, type, x, y, table, first }  (first = given the
           first time you open it, if you don't have it yet)
   - needs: a key you must carry to enter
   Containers refill once per day.
   ===================================================================== */
import { registerContainer } from "./items.js";

export const INTERIORS = {
  /* ---------- CIUDAD Z ---------- */
  z_refugio: { name: "Refugio", style: "shelter", w: 16, h: 11, dark: .12,
    furn: [["bunk", 2.5, 4.2], ["bunk", 5, 4.2], ["bunk", 7.5, 4.2], ["table", 11, 6.4], ["chair", 9.8, 6.6], ["chair", 12.2, 6.6], ["rug", 8, 8.4, { c: "#6b4a3a" }], ["radio", 14, 3.4], ["window", 10, 1], ["window", 13, 1], ["crate", 2, 9], ["plant", 14.4, 9]],
    box: [{ id: "z_refugio_locker", type: "locker", x: 13.5, y: 4.2, table: "medical", first: "bate" }, { id: "z_refugio_fridge", type: "fridge", x: 2.2, y: 7.4, table: "kitchen" }] },
  z_school: { name: "Escuela", style: "school", w: 18, h: 12,
    furn: [["board", 9, 1], ["tdesk", 9, 3.8], ...[0, 1, 2].flatMap(r => [0, 1, 2, 3].map(c => ["sdesk", 4 + c * 3.3, 6 + r * 1.8])), ["window", 3, 1], ["window", 15, 1], ["plant", 1.6, 10.2], ["globe", 13, 3.4]],
    box: [{ id: "z_school_desk", type: "desk", x: 15.6, y: 4, table: "pantry", first: "tirachinas" }, { id: "z_school_locker", type: "locker", x: 2.2, y: 4, table: "general" }] },
  z_gym: { name: "Gimnasio", style: "gym", w: 16, h: 11,
    furn: [["mat", 8, 6.5], ["hoop", 8, 1.2], ["bench", 4, 9], ["bench", 12, 9], ["ball", 6, 5], ["ball", 10.5, 7.5]],
    box: [{ id: "z_gym_locker", type: "locker", x: 2.2, y: 4, table: "general" }, { id: "z_gym_locker2", type: "locker", x: 13.8, y: 4, table: "kitchen" }] },
  z_library: { name: "Biblioteca", style: "library", w: 18, h: 12,
    furn: [["shelf", 2.5, 3.4], ["shelf", 5, 3.4], ["shelf", 13, 3.4], ["shelf", 15.5, 3.4], ["shelf", 2.5, 7.4], ["shelf", 15.5, 7.4], ["table", 9, 6.4], ["chair", 7.8, 6.6], ["chair", 10.2, 6.6], ["rug", 9, 8.6, { c: "#7a2f3a" }], ["lampd", 9, 5.6], ["window", 9, 1]],
    box: [{ id: "z_library_desk", type: "desk", x: 9, y: 3.6, table: "magic" }] },
  z_hospital: { name: "Hospital", style: "hospital", w: 18, h: 12,
    furn: [["hbed", 3, 4], ["hbed", 6, 4], ["hbed", 9, 4], ["curtain", 4.5, 4], ["curtain", 7.5, 4], ["counter", 13.5, 8.4], ["plant", 16.4, 10.2], ["window", 4, 1], ["window", 8, 1], ["chair", 3, 9], ["chair", 4.2, 9]],
    box: [{ id: "z_hospital_cab", type: "cabinet", x: 15, y: 3.6, table: "medical" }, { id: "z_hospital_fridge", type: "fridge", x: 12.5, y: 3.6, table: "medical" }] },
  z_pharmacy: { name: "Farmacia", style: "shop", w: 14, h: 10,
    furn: [["shelfm", 3, 3.4], ["shelfm", 6, 3.4], ["counter", 10, 6.4], ["shelfm", 3, 6.6], ["plant", 12.4, 8.4]],
    box: [{ id: "z_pharmacy_cab", type: "cabinet", x: 11, y: 3.4, table: "medical" }] },
  z_radio: { name: "Radio Z", style: "studio", w: 14, h: 10,
    furn: [["console", 7, 3.6], ["mic", 7, 5], ["speaker", 2.5, 3.6], ["speaker", 11.5, 3.6], ["sofa", 4, 7.6], ["rug", 7, 7.6, { c: "#3a2a5a" }], ["poster", 4, 1], ["poster", 10, 1]],
    box: [{ id: "z_radio_fridge", type: "fridge", x: 11.8, y: 7.2, table: "kitchen" }] },
  z_house1: { name: "Casa de los Parker", style: "home", w: 14, h: 10,
    furn: [["sofa", 4, 7.4], ["tv", 4, 4.2], ["rug", 4, 6, { c: "#4a6fa5" }], ["table", 10, 6.4], ["chair", 9, 6.6], ["chair", 11, 6.6], ["window", 4, 1], ["painting", 8, 1], ["plant", 1.6, 8.4], ["stove", 12, 3.4]],
    box: [{ id: "z_house1_fridge", type: "fridge", x: 10.4, y: 3.4, table: "kitchen", first: "sarten" }, { id: "z_house1_cup", type: "cupboard", x: 7.6, y: 3.4, table: "pantry" }] },
  z_house2: { name: "Casa del policía", style: "home2", w: 14, h: 10,
    furn: [["bed", 3, 4.4], ["rug", 4, 7, { c: "#8a5a3a" }], ["table", 10, 6.4], ["chair", 9, 6.6], ["window", 6, 1], ["painting", 10, 1], ["plant", 12.4, 8.4], ["badge", 1.6, 8.6]],
    box: [{ id: "z_house2_drawer", type: "desk", x: 7, y: 3.6, table: "general", first: "llave_armeria" }, { id: "z_house2_fridge", type: "fridge", x: 12, y: 3.4, table: "kitchen" }] },
  z_market: { name: "Supermercado", style: "shop", w: 20, h: 12,
    furn: [["shelfm", 3, 4], ["shelfm", 6, 4], ["shelfm", 9, 4], ["shelfm", 3, 7.6], ["shelfm", 6, 7.6], ["shelfm", 9, 7.6], ["counter", 16, 8.4], ["scart", 13, 9.8], ["window", 16, 1]],
    box: [{ id: "z_market_freezer", type: "fridge", x: 14, y: 3.4, table: "kitchen" }, { id: "z_market_freezer2", type: "fridge", x: 16, y: 3.4, table: "pantry" }, { id: "z_market_crate", type: "crate", x: 18, y: 6, table: "general" }] },
  z_police: { name: "Armería de la policía", style: "police", w: 14, h: 10, needs: "llave_armeria",
    furn: [["desk0", 4, 4], ["flag", 7, 1], ["chair", 4, 5.2], ["bench", 10, 8.4], ["crate", 2, 8.6]],
    box: [{ id: "z_police_rack", type: "weaponrack", x: 10.5, y: 3.4, table: "treasure", first: "linterna" }, { id: "z_police_locker", type: "locker", x: 12.6, y: 3.6, table: "general" }] },

  /* ---------- LAB (time machine) ---------- */
  // the lab is a room already; its cupboard is registered below as an outdoor container

  /* ---------- PIRATES ---------- */
  p_tavern: { name: "Taberna El Loro", style: "tavern", w: 18, h: 12,
    furn: [["bar", 13.5, 4.6], ["barrel", 16.2, 3.4], ["barrel", 16.2, 4.4], ["table", 5, 6.4], ["chair", 3.8, 6.6], ["chair", 6.2, 6.6], ["table", 9, 8.6], ["chair", 7.8, 8.8], ["chair", 10.2, 8.8], ["fireplace", 4, 1.6], ["window", 9, 1], ["parrot", 13.5, 2.6], ["rug", 5, 9.6, { c: "#7a3a2a" }]],
    box: [{ id: "p_tavern_rack", type: "weaponrack", x: 9, y: 3.4, table: "general", first: "espada" }, { id: "p_tavern_pantry", type: "cupboard", x: 15.8, y: 8, table: "kitchen" }] },
  p_maps: { name: "Tienda de mapas", style: "hut", w: 14, h: 10,
    furn: [["table", 7, 5.4, { maps: 1 }], ["globe", 3, 4], ["shelf", 11, 3.4], ["window", 7, 1], ["rug", 7, 7.6, { c: "#2f5a7a" }]],
    box: [{ id: "p_maps_chest", type: "chest", x: 11.5, y: 7.6, table: "treasure", first: "llave_capitan" }] },
  p_hut1: { name: "Cabaña", style: "hut", w: 12, h: 9,
    furn: [["hammock", 4, 4], ["table", 8, 5.4], ["chair", 7, 5.6], ["window", 6, 1], ["plant", 10.4, 7.4]],
    box: [{ id: "p_hut1_barrel", type: "barrel", x: 2, y: 7, table: "pantry" }, { id: "p_hut1_crate", type: "crate", x: 9.8, y: 3.4, table: "kitchen" }] },
  p_hut2: { name: "Casa del pescador", style: "hut", w: 12, h: 9,
    furn: [["net", 6, 1.2], ["bed", 3, 4], ["table", 8, 5.4], ["fish", 8, 5], ["window", 9, 1]],
    box: [{ id: "p_hut2_crate", type: "crate", x: 10, y: 7, table: "kitchen" }] },
  p_lighthouse: { name: "Faro", style: "stone", w: 12, h: 10,
    furn: [["stairs", 9.5, 3.6], ["lens", 4, 3.6], ["table", 5, 6.6], ["chair", 4, 6.8], ["window", 6, 1]],
    box: [{ id: "p_light_chest", type: "chest", x: 2.2, y: 7.8, table: "pantry" }] },
  p_cabin: { name: "Camarote del capitán", style: "cabin", w: 14, h: 10, needs: "llave_capitan",
    furn: [["table", 7, 5.4, { maps: 1 }], ["chair", 7, 6.8], ["bed", 2.6, 4.2], ["window", 4, 1], ["window", 10, 1], ["globe", 11.6, 3.8], ["rug", 7, 7.8, { c: "#6b1f1f" }]],
    box: [{ id: "p_cabin_chest", type: "chest", x: 11.6, y: 7.8, table: "treasure", first: "galleta", extra: 2 }] },

  /* ---------- EGYPT ---------- */
  e_house1: { name: "Casa de Ani", style: "mud", w: 12, h: 9,
    furn: [["mat", 6, 5.4, { c: "#c9a04a" }], ["table", 8.6, 4.4], ["window", 6, 1], ["plant", 10.2, 7.4], ["loom", 3, 3.6]],
    box: [{ id: "e_house1_jar", type: "jar", x: 2, y: 7, table: "kitchen" }, { id: "e_house1_jar2", type: "jar", x: 3, y: 7.3, table: "pantry" }] },
  e_house2: { name: "Casa del escriba", style: "mud", w: 12, h: 9,
    furn: [["table", 6, 4.4, { maps: 1 }], ["chair", 6, 5.6], ["shelf", 9.6, 3.4], ["window", 3, 1], ["mat", 4, 7, { c: "#3b6fb0" }]],
    box: [{ id: "e_house2_chest", type: "chest", x: 10, y: 7.2, table: "magic" }] },
  e_temple: { name: "Templo de Amón", style: "temple", w: 18, h: 12,
    furn: [["pillar", 4, 4], ["pillar", 14, 4], ["pillar", 4, 8.4], ["pillar", 14, 8.4], ["altar", 9, 3.4], ["statueg", 9, 1.6], ["torch", 6, 1.4], ["torch", 12, 1.4], ["mat", 9, 7, { c: "#8a2a2a" }]],
    box: [{ id: "e_temple_jar", type: "jar", x: 7, y: 3.6, table: "pantry", first: "escarabajo" }, { id: "e_temple_jar2", type: "jar", x: 11, y: 3.6, table: "medical" }] },
  e_tomb: { name: "Tumba secreta", style: "tomb", w: 16, h: 11, needs: "escarabajo", dark: .55,
    furn: [["torch", 4, 1.4], ["torch", 12, 1.4], ["hiero", 8, 1], ["pillar", 3, 5], ["pillar", 13, 5], ["jarg", 5, 3.4], ["jarg", 11, 3.4], ["gold", 4, 8.6], ["gold", 12, 8.6]],
    box: [{ id: "e_tomb_sarc", type: "sarcophagus", x: 8, y: 5.4, table: "treasure", extra: 2 }] },

  /* ---------- MEDIEVAL ---------- */
  m_bakery: { name: "Panadería de Greta", style: "timber", w: 14, h: 10,
    furn: [["oven", 3, 3.4], ["counter", 9, 6.4], ["bread", 9, 5.8], ["table", 5, 7], ["window", 7, 1], ["flour", 12, 8.4], ["flour", 12.8, 8.8]],
    box: [{ id: "m_bakery_pantry", type: "cupboard", x: 11.6, y: 3.4, table: "pantry", first: "rama" }, { id: "m_bakery_barrel", type: "barrel", x: 2, y: 8.2, table: "kitchen" }] },
  m_house1: { name: "Casa del granjero", style: "timber", w: 12, h: 9,
    furn: [["bed", 2.8, 4], ["fireplace", 7, 1.6], ["table", 8, 5.6], ["chair", 7, 5.8], ["rug", 6, 7.2, { c: "#5a7a3a" }]],
    box: [{ id: "m_house1_chest", type: "chest", x: 10, y: 7.2, table: "kitchen" }] },
  m_house2: { name: "Casa de Robin", style: "timber", w: 12, h: 9,
    furn: [["bed", 9.2, 4], ["target", 3, 2.2], ["table", 4, 5.6], ["chair", 5, 5.8], ["window", 6, 1]],
    box: [{ id: "m_house2_crate", type: "crate", x: 2, y: 7.4, table: "pantry" }] },
  m_smithy: { name: "Herrería", style: "smithy", w: 14, h: 10,
    furn: [["forge", 3.4, 3.2], ["anvil", 6.4, 5.2], ["barrel", 11.8, 8.2], ["tools", 9, 1.2], ["crate", 12.4, 3.6]],
    box: [{ id: "m_smithy_rack", type: "weaponrack", x: 9.6, y: 3.4, table: "general", first: "espada" }] },
  m_castle: { name: "Gran salón del castillo", style: "castle", w: 20, h: 13,
    furn: [["throne", 10, 3.4], ["carpet", 10, 8], ["pillar", 4, 4], ["pillar", 16, 4], ["pillar", 4, 9], ["pillar", 16, 9], ["banner", 6, 1], ["banner", 14, 1], ["torch", 8, 1.4], ["torch", 12, 1.4], ["armor", 2, 6.6], ["armor", 18, 6.6]],
    box: [{ id: "m_castle_chest", type: "chest", x: 17.2, y: 11, table: "treasure", first: "llave_torre" }, { id: "m_castle_barrel", type: "barrel", x: 2.2, y: 11, table: "kitchen" }] },
  m_tower: { name: "Torre del mago", style: "tower", w: 14, h: 10, needs: "llave_torre", dark: .3,
    furn: [["cauldron", 7, 5.6], ["shelf", 2.5, 3.4], ["stars", 7, 1], ["orb", 11, 4], ["rug", 7, 8, { c: "#3a2a6a" }]],
    box: [{ id: "m_tower_chest", type: "chest", x: 11.6, y: 7.6, table: "magic", first: "sombra", extra: 2 }, { id: "m_tower_cup", type: "cupboard", x: 4.6, y: 3.4, table: "magic" }] },

  /* ---------- FUTURE ---------- */
  f_novalab: { name: "Nova Lab", style: "neon", w: 18, h: 12,
    furn: [["console", 4, 3.6], ["console", 14, 3.6], ["holo", 9, 5.4], ["tankf", 2.4, 7.6], ["tankf", 15.6, 7.6], ["robotarm", 9, 2.2]],
    box: [{ id: "f_novalab_locker", type: "locker", x: 11.8, y: 8.6, table: "general", first: "laser" }] },
  f_apartment: { name: "Apartamento 3025", style: "neon2", w: 14, h: 10,
    furn: [["sofa", 4, 7.4], ["tvf", 4, 3.8], ["bed", 11.2, 7.6], ["window", 8, 1], ["plant", 1.6, 4], ["robodog", 8, 7]],
    box: [{ id: "f_apt_fridge", type: "fridge", x: 11.6, y: 3.4, table: "kitchen" }, { id: "f_apt_desk", type: "desk", x: 8, y: 3.6, table: "general", first: "tarjeta" }] },
  f_shop: { name: "Tienda robótica", style: "neon", w: 14, h: 10,
    furn: [["counter", 7, 6.4], ["shelfm", 2.6, 3.6], ["robotarm", 7, 3], ["holo", 11, 4.4]],
    box: [{ id: "f_shop_vend", type: "vending", x: 11.6, y: 3.2, table: "pantry" }, { id: "f_shop_vend2", type: "vending", x: 12.8, y: 3.2, table: "magic" }] },
  f_vault: { name: "Bóveda del Nova Lab", style: "vault", w: 14, h: 10, needs: "tarjeta",
    furn: [["holo", 7, 3.4], ["tankf", 2.4, 4], ["tankf", 11.6, 4], ["gold", 4, 8], ["gold", 10, 8]],
    box: [{ id: "f_vault_chest", type: "chest", x: 7, y: 6.6, table: "treasure", first: "galleta", extra: 2 }] },
};

/** containers that stand outside, on the maps */
export const OUTDOOR = {
  lab: [{ id: "lab_cupboard", type: "cupboard", x: 21, y: 6.6, table: "kitchen", first: "rama" }],
  pirates: [{ id: "p_island_chest", type: "chest", x: 44.6, y: 9.2, table: "treasure" }],
  egypt: [{ id: "e_oasis_jar", type: "jar", x: 4.8, y: 31, table: "pantry" }],
  medieval: [{ id: "m_cart_crate", type: "crate", x: 34.6, y: 23.4, table: "kitchen" }],
  zombie: [{ id: "z_camp_crate", type: "crate", x: 12.8, y: 38.4, table: "kitchen" }, { id: "z_bus_box", type: "crate", x: 41.2, y: 32.9, table: "general" }],
  future: [{ id: "f_drop_box", type: "crate", x: 20, y: 25, table: "general" }],
};

for (const R of Object.values(INTERIORS)) for (const b of R.box) registerContainer(b.id, { table: b.table, first: b.first, extra: b.extra, needs: R.needs });
for (const list of Object.values(OUTDOOR)) for (const b of list) registerContainer(b.id, { table: b.table, first: b.first, extra: b.extra });
