/* =====================================================================
   VERB DICTIONARY
   Each entry: base | past | participle | meaning (es) | complement
   Regular verbs leave past/participle empty: they are generated with the
   spelling rules below, so the rules the game teaches are the rules the
   game uses.
   ===================================================================== */

const REG = `
walk|||caminar|to the park
play|||jugar|football with friends
work|||trabajar|all day
clean|||limpiar|the kitchen
open|||abrir|the door
watch|||mirar|a movie
help|||ayudar|an old man
call|||llamar|the police
look|||mirar|at the map
start|||empezar|the trip
jump|||saltar|over the wall
climb|||escalar|the tall tree
paint|||pintar|the house
pull|||jalar|the heavy rope
push|||empujar|the door
fix|||arreglar|the radio
wash|||lavar|the dishes
kick|||patear|the ball
listen|||escuchar|to the radio
visit|||visitar|my grandma
cook|||cocinar|dinner
talk|||hablar|with the teacher
ask|||preguntar|a question
want|||querer|a new bike
need|||necesitar|help
wait|||esperar|for the bus
finish|||terminar|the homework
rest|||descansar|after lunch
count|||contar (números)|the coins
plant|||plantar|a tree
invent|||inventar|a machine
shout|||gritar|for help
laugh|||reír|at the joke
learn|||aprender|new words
turn|||girar, voltear|left
answer|||responder|the question
remember|||recordar|the password
discover|||descubrir|a secret door
explore|||explorar|the old cave
follow|||seguir|the footprints
return|||regresar|home
rescue|||rescatar|a little cat
collect|||recolectar|shells on the beach
protect|||proteger|the city
repeat|||repetir|the words
end|||terminar|the game
enter|||entrar|the building
search|||buscar|for the key
touch|||tocar|the cold wall
kiss|||besar|the baby
live|||vivir|in a small town
love|||amar|the ocean
dance|||bailar|at the party
smile|||sonreír|at the camera
arrive|||llegar|at the station
save|||salvar, guardar|the little dog
close|||cerrar|the window
move|||mover|the boxes
hate|||odiar|the cold weather
use|||usar|a map
like|||gustar|the pizza
decide|||decidir|to stay
prepare|||preparar|the food
change|||cambiar|the plan
bake|||hornear|a cake
share|||compartir|the snacks
invite|||invitar|my friends
carry|||cargar|the heavy box
cry|||llorar|all night
try|||intentar, probar|the soup
study|||estudiar|for the test
hurry|||apurarse|to school
worry|||preocuparse|about the test
copy|||copiar|the notes
stop|||detener, parar|the car
plan|||planear|a party
drop|||soltar, dejar caer|the glass
shop|||ir de compras|at the market
jog|||trotar|in the morning
grab|||agarrar|the key
chat|||charlar|with friends
hug|||abrazar|my mom
clap|||aplaudir|at the end
stay|||quedarse|at home
enjoy|||disfrutar|the movie
pray|||rezar|in the temple
sail|||navegar|across the sea
row|||remar|to the island
escape|||escapar|from the cave
attack|||atacar|the city
destroy|||destruir|the bridge
`;

// base|past|participle|meaning|complement
const IRR = `
cut|cut|cut|cortar|the paper
put|put|put|poner|the book on the table
hit|hit|hit|golpear|the ball
shut|shut|shut|cerrar|the gate
hurt|hurt|hurt|lastimar|his leg
cost|cost|cost|costar|ten dollars
read|read|read|leer|a comic
buy|bought|bought|comprar|a new jacket
bring|brought|brought|traer|some water
think|thought|thought|pensar|about the problem
catch|caught|caught|atrapar|the ball
teach|taught|taught|enseñar|English
fight|fought|fought|pelear|with a monster
make|made|made|hacer, fabricar|a sandwich
have|had|had|tener|a big lunch
find|found|found|encontrar|the lost key
tell|told|told|contar, decir|a funny story
sell|sold|sold|vender|old toys
say|said|said|decir|goodbye
pay|paid|paid|pagar|the bill
hear|heard|heard|oír|a strange noise
leave|left|left|salir, dejar|the house early
feel|felt|felt|sentir|very tired
keep|kept|kept|guardar, mantener|the secret
sleep|slept|slept|dormir|for ten hours
meet|met|met|conocer, encontrarse|a new friend
lose|lost|lost|perder|the keys
send|sent|sent|enviar|a message
spend|spent|spent|gastar|all the money
build|built|built|construir|a sand castle
sit|sat|sat|sentarse|on the sofa
stand|stood|stood|estar de pie|in the rain
understand|understood|understood|entender|the lesson
win|won|won|ganar|the game
hold|held|held|sostener|the baby
feed|fed|fed|alimentar|the dog
lead|led|led|guiar|the team
get|got|got|obtener, conseguir|a new phone
go|went|gone|ir|to the beach
see|saw|seen|ver|a big turtle
eat|ate|eaten|comer|pizza
take|took|taken|tomar, llevar|a photo
give|gave|given|dar|a present to Mia
write|wrote|written|escribir|a letter
speak|spoke|spoken|hablar|English
break|broke|broken|romper|the window
choose|chose|chosen|elegir|a blue shirt
forget|forgot|forgotten|olvidar|the password
drive|drove|driven|conducir|a truck
ride|rode|ridden|montar|a horse
fly|flew|flown|volar|over the city
know|knew|known|saber, conocer|the answer
grow|grew|grown|crecer, cultivar|tomatoes
throw|threw|thrown|lanzar|the ball
draw|drew|drawn|dibujar|a map
fall|fell|fallen|caer|from the bed
hide|hid|hidden|esconder|the treasure
steal|stole|stolen|robar|the gold
wake|woke|woken|despertar|up early
wear|wore|worn|llevar puesto|a red hat
bite|bit|bitten|morder|the apple
do|did|done|hacer|the homework
sing|sang|sung|cantar|a song
swim|swam|swum|nadar|in the lake
drink|drank|drunk|beber|orange juice
begin|began|begun|empezar|the class
ring|rang|rung|sonar, tocar (timbre)|the bell
sink|sank|sunk|hundirse|to the bottom
come|came|come|venir|to my house
run|ran|run|correr|to the bus
become|became|become|convertirse en|a hero
`;

/* ---------- spelling rules (the same ones the lessons teach) ---------- */
export const DOUBLE = new Set(["stop", "plan", "drop", "shop", "jog", "grab", "chat", "hug", "clap", "rob", "hop", "trip", "swim", "run", "get", "sit", "dig", "begin", "win", "cut", "hit", "put"]);
export function regPast(b) {
  if (DOUBLE.has(b)) return b + b.slice(-1) + "ed";
  if (b.endsWith("e")) return b + "d";
  if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + "ied";
  return b + "ed";
}
/** which spelling rule a regular verb follows */
export function spellRule(b) {
  if (DOUBLE.has(b)) return "double";
  if (b.endsWith("e")) return "e";
  if (/[^aeiou]y$/.test(b)) return "y";
  if (/[aeiou]y$/.test(b)) return "vy";
  return "ed";
}
export const SPELL_TEXT = {
  ed: b => `Regla normal: ${b} + ed → ${regPast(b)}.`,
  e: b => `Termina en -e: solo se agrega -d (${b} → ${regPast(b)}).`,
  y: b => `Consonante + y: la y cambia a i y se agrega -ed (${b} → ${regPast(b)}).`,
  vy: b => `Vocal + y: la y se queda y se agrega -ed (${b} → ${regPast(b)}).`,
  double: b => `Verbo corto que termina en consonante-vocal-consonante: se duplica la última letra (${b} → ${regPast(b)}).`,
};
/** how the -ed ending sounds: t, d or id */
export function edSound(b) {
  if (/(t|d|te|de)$/.test(b)) return "id";
  if (/(p|k|ck|ss|sh|ch|x|f|gh|ce)$/.test(b)) return "t";
  return "d";
}
export function ingOf(b) {
  if (/ie$/.test(b)) return b.slice(0, -2) + "ying";
  if (DOUBLE.has(b)) return b + b.slice(-1) + "ing";
  if (/[^e]e$/.test(b) && b !== "be") return b.slice(0, -1) + "ing";
  return b + "ing";
}

/** irregular family: AAA (cut-cut-cut), ABB (buy-bought-bought), ABA (come-came-come), ABC (go-went-gone) */
function family(b, p, pp) {
  if (b === p && p === pp) return "AAA";
  if (p === pp) return "ABB";
  if (b === pp) return "ABA";
  return "ABC";
}
export const FAMILY_TEXT = {
  AAA: "Las 3 formas son iguales (cut → cut → cut).",
  ABB: "Pasado y participio son iguales (buy → bought → bought).",
  ABA: "El participio vuelve a la forma base (come → came → come).",
  ABC: "Las 3 formas son distintas (go → went → gone).",
};

export const VERBS = {};
for (const line of REG.trim().split("\n")) {
  const [b, , , es, c] = line.split("|");
  const p = regPast(b);
  VERBS[b] = { b, p, pp: p, es, c, reg: true, rule: spellRule(b), snd: edSound(b) };
}
for (const line of IRR.trim().split("\n")) {
  const [b, p, pp, es, c] = line.split("|");
  VERBS[b] = { b, p, pp, es, c, reg: false, fam: family(b, p, pp), vowel: /^(sing|swim|drink|begin|ring|sink)$/.test(b) };
}
// accepted alternatives when the player types an answer
export const ALT = { gotten: ["got"], got: ["gotten"] };

export const ALL = Object.keys(VERBS);
export const REGULAR = ALL.filter(v => VERBS[v].reg);
export const IRREGULAR = ALL.filter(v => !VERBS[v].reg);

/* ---------- named verb pools used by missions ---------- */
const pick = s => s.trim().split(/\s+/);
export const POOLS = {
  reg1: pick("walk play work clean open watch help call look start jump climb paint pull push listen visit cook talk kick wash fix"),
  reg2: pick("live love dance smile arrive save close move use like decide prepare carry cry try study hurry stop plan drop shop grab hug stay enjoy"),
  regSound: pick("walk work watch help look jump wash kick cook talk ask laugh dance kiss push finish shop play clean open call listen live love arrive carry want need start wait visit paint decide count rest end invent shout"),
  reg3: pick("discover explore follow return rescue collect protect search enter touch remember answer learn invent escape attack sail row destroy invite bake share"),
  irr1: pick("go see eat come have get make take give find run swim drink sit"),
  irr2: pick("buy bring think catch teach fight tell sell say hear leave feel keep sleep meet lose send build stand win"),
  irr3: pick("write speak break choose forget drive ride fly know grow throw draw fall hide steal wake wear bite do"),
  irrAAA: pick("cut put hit shut hurt cost read"),
  irrVowel: pick("sing swim drink begin ring sink"),
  irrABA: pick("come run become"),
};
POOLS.irrAll = [...new Set([...POOLS.irr1, ...POOLS.irr2, ...POOLS.irr3, ...POOLS.irrAAA, ...POOLS.irrVowel, ...POOLS.irrABA])];
POOLS.regAll = [...new Set([...POOLS.reg1, ...POOLS.reg2, ...POOLS.reg3])];
POOLS.mix1 = [...POOLS.reg1, ...POOLS.irr1];
POOLS.mix2 = [...POOLS.reg2, ...POOLS.irr2, ...POOLS.irr1];
POOLS.mixAll = [...POOLS.regAll, ...POOLS.irrAll];
POOLS.threeForms = [...POOLS.irr3, ...POOLS.irrAAA, ...POOLS.irrVowel, ...POOLS.irrABA, ...pick("buy make find tell")];

/** every correct spelling a player may type for a verb form */
export function accepts(word) {
  return [word, ...(ALT[word] || [])];
}
