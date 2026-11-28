/* Solid ground rectangles (in tiles) and draw order of map objects. Shared by the engine and the layout checker. */
import { carBox } from "./vehicles.js";

export function sortY(o) {
  if (o.type === "building") return o.y + o.h;
  if ((o.type === "hedge" || o.type === "ironfence") && o.vert) return o.y + 1;
  if (o.type === "car" || o.type === "ambulance") { const b = carBox(o); return o.y + b.h * .3; }
  if (o.type === "flowerbed" || o.type === "sandbox" || o.type === "puddle" || o.type === "debris" || o.type === "planter") return o.type === "flowerbed" ? o.y - .3 : -60 + o.y * .01;
  if (["hut", "house", "temple", "castle", "pyramid", "tower", "spaceport", "megatower", "radiotower", "ship", "lighthouse", "windmill", "wtower"].includes(o.type)) return o.y + .2;
  return o.y;
}
/** solid rectangle of an object, in tiles */
export function footprint(o) {
  if (o.wall) return null;
  switch (o.type) {
    case "bed": case "hbed": case "bunk": return { x: o.x - .75, y: o.y - 1.25, w: 1.5, h: 1.25 };
    case "table": case "tdesk": case "desk0": case "desk": return { x: o.x - 1, y: o.y - .7, w: 2, h: .7 };
    case "sofa": return { x: o.x - 1.35, y: o.y - .8, w: 2.7, h: .8 };
    case "counter": case "bar": return { x: o.x - 1.8, y: o.y - .9, w: 3.6, h: .9 };
    case "shelfm": return { x: o.x - 1, y: o.y - .6, w: 2, h: .6 };
    case "fridge": case "locker": case "cupboard": case "cabinet": case "vending": case "weaponrack": case "stove": case "tv": case "tvf": case "radio": case "speaker": return { x: o.x - .6, y: o.y - .5, w: 1.2, h: .5 };
    case "oven": case "forge": case "altar": case "throne": case "sarcophagus": return { x: o.x - 1.1, y: o.y - .8, w: 2.2, h: .8 };
    case "anvil": case "cauldron": case "jar": case "tankf": case "orb": case "flour": case "globe": case "pillar": case "loom": case "stairs": case "lens": case "armor": return { x: o.x - .45, y: o.y - .4, w: .9, h: .45 };
    case "sdesk": return { x: o.x - .55, y: o.y - .5, w: 1.1, h: .5 };
    case "lighthouse": return { x: o.x - .9, y: o.y - .8, w: 1.8, h: .9 };
    case "windmill": return { x: o.x - 1, y: o.y - .8, w: 2, h: .9 };
    case "wtower": return { x: o.x - .75, y: o.y - .8, w: 1.5, h: .9 };
    case "stall": return { x: o.x - 1.15, y: o.y - .6, w: 2.3, h: .6 };
    case "haystack": return { x: o.x - .7, y: o.y - .5, w: 1.4, h: .6 };
    case "fountain": return { x: o.x - 1.1, y: o.y - .75, w: 2.2, h: .9 };
    case "hedge": return o.vert ? { x: o.x - .33, y: o.y, w: .66, h: 1 } : { x: o.x, y: o.y - .45, w: o.len, h: .5 };
    case "ironfence": return o.vert ? { x: o.x - .1, y: o.y, w: .2, h: 1 } : { x: o.x, y: o.y - .15, w: o.len, h: .25 };
    case "bench": return { x: o.x - .7, y: o.y - .35, w: 1.4, h: .4 };
    case "parklamp": case "streetlamp": case "lamp": return { x: o.x - .12, y: o.y - .15, w: .24, h: .2 };
    case "flowerbed": return { x: o.x - (o.w || 2) / 2, y: o.y - (o.h || 1), w: o.w || 2, h: o.h || 1 };
    case "picnic": return { x: o.x - 1, y: o.y - .9, w: 2, h: .9 };
    case "seesaw": return { x: o.x - 1, y: o.y - .25, w: 2, h: .3 };
    case "swing": return { x: o.x - 1.05, y: o.y - .2, w: 2.1, h: .3 };
    case "slide": return { x: o.x - .9, y: o.y - .3, w: 1.9, h: .35 };
    case "dumpster": return { x: o.x - .95, y: o.y - .5, w: 1.9, h: .55 };
    case "cone": return { x: o.x - .15, y: o.y - .12, w: .3, h: .15 };
    case "barrier": return { x: o.x - .9, y: o.y - .2, w: 1.8, h: .25 };
    case "sandbags": return { x: o.x - (o.len || 2) / 2, y: o.y - .45, w: o.len || 2, h: .5 };
    case "busstop": return { x: o.x - 1.35, y: o.y - .45, w: 2.7, h: .5 };
    case "phonebooth": return { x: o.x - .4, y: o.y - .3, w: .8, h: .35 };
    case "kiosk": return { x: o.x - .8, y: o.y - .4, w: 1.6, h: .45 };
    case "tirestack": return { x: o.x - .4, y: o.y - .25, w: .8, h: .3 };
    case "billboardz": return [{ x: o.x - 1.05, y: o.y - .15, w: .3, h: .2 }, { x: o.x + .8, y: o.y - .15, w: .3, h: .2 }];
    case "fire": return { x: o.x - .35, y: o.y - .2, w: .7, h: .3 };
    case "scarecrow": return { x: o.x - .15, y: o.y - .15, w: .3, h: .2 };
    case "tentd": return { x: o.x - 1.1, y: o.y - .7, w: 2.2, h: .8 };
    case "hydrant": case "trash": case "mailbox": case "tombstone": case "trafficlight": case "sign": return { x: o.x - .2, y: o.y - .2, w: .4, h: .25 };
    case "building": return { x: o.x, y: o.y, w: o.w, h: o.h };
    case "tree": case "pine": case "palm": case "deadtree": case "neontree": return { x: o.x - .2, y: o.y - .25, w: .4, h: .3 };
    case "rock": case "bush": case "cactus": return { x: o.x - .35, y: o.y - .3, w: .7, h: .35 };
    case "car": return carBox(o, -.05);
    case "ambulance": return carBox({ ...o, model: "ambulance" }, -.05);
    case "hut": case "house": return { x: o.x - 1.6, y: o.y - 1.8, w: 3.2, h: 2 };
    case "temple": return { x: o.x - 3.5, y: o.y - 3, w: 7, h: 3 };
    case "pyramid": return { x: o.x - o.s, y: o.y - o.s * .9, w: o.s * 2, h: o.s * .95 };
    case "sphinx": return { x: o.x - 2.4, y: o.y - 1.6, w: 4.8, h: 1.8 };
    case "castle": return { x: o.x - 7, y: o.y - 5, w: 14, h: 5.6 };
    case "tower": return { x: o.x, y: o.y - 1.5, w: 3, h: 1.6 };
    case "megatower": return { x: o.x - 2.5, y: o.y - 2, w: 5, h: 2.2 };
    case "spaceport": return { x: o.x - 3, y: o.y - 2.6, w: 6, h: 2.8 };
    case "radiotower": return { x: o.x - 1.5, y: o.y - 1, w: 3, h: 1.2 };
    case "pod": return o.small ? { x: o.x - .8, y: o.y - .6, w: 1.6, h: .7 } : { x: o.x - 1.4, y: o.y - 1.2, w: 2.8, h: 1.3 };
    case "console": case "shelf": return { x: o.x - 1, y: o.y - .6, w: 2, h: .7 };
    case "ship": return { x: o.x - 4, y: o.y - 1.2, w: 8, h: 1.6 };
    case "tank": return { x: o.x - .8, y: o.y - .6, w: 1.6, h: .7 };
    case "statue": case "obelisk": case "well": return { x: o.x - .6, y: o.y - .5, w: 1.2, h: .6 };
    case "tent": return { x: o.x - 1.1, y: o.y - .8, w: 2.2, h: .9 };
    case "fence": return { x: o.x, y: o.y - .2, w: o.len, h: .3 };
    case "barrel": case "crate": case "chest": return { x: o.x - .3, y: o.y - .25, w: .6, h: .3 };
    case "cart": return { x: o.x - .9, y: o.y - .5, w: 1.8, h: .6 };
    default: return null;
  }
}

