/* =====================================================================
   LESSONS: step-by-step animated explanations for beginners.
   Every step is a list of blocks. Block kinds (rendered by lesson.js):
     text     paragraph in Spanish (may contain <b>, <i>, <u>)
     build    tiles that join: base + ending = result
     swap     a sentence that changes into another one, word by word
     table    rows that appear one by one
     timeline yesterday / now / tomorrow arrow
     examples English sentences with a play button and the Spanish meaning
     rule     a highlighted rule card
     sounds   -ed pronunciation groups with play buttons
     forms    the three forms of a verb as moving gears
     tip      a small warning or trick
     check    one quick question before moving on
   ===================================================================== */

export const LESSONS = {
  verb: {
    title: "¿Qué es un verbo?",
    icon: "🏃",
    steps: [
      [
        { k: "text", t: "Un <b>verbo</b> es una palabra que dice una <b>acción</b>: lo que alguien hace. Correr, comer, jugar, dormir... ¡todo eso son verbos!" },
        { k: "examples", items: [["run", "correr"], ["eat", "comer"], ["play", "jugar"], ["sleep", "dormir"]] },
      ],
      [
        { k: "text", t: "En inglés, el verbo como aparece en el diccionario se llama <b>forma base</b>. Es la forma más simple, sin cambios." },
        { k: "rule", icon: "📘", title: "Forma base", text: "walk · play · go · eat", sub: "Es la forma que usas para hablar del presente: <i>I walk</i> (yo camino)." },
        { k: "examples", items: [["I walk to school.", "Yo camino a la escuela."], ["We play football.", "Nosotros jugamos fútbol."]] },
      ],
      [
        { k: "text", t: "Para encontrar el verbo en una oración, pregúntate: <b>¿qué hace?</b>" },
        { k: "swap", from: "The zombie walks slowly.", to: "The zombie [walks] slowly.", note: "¿Qué hace el zombie? <b>walks</b> (camina). Ese es el verbo." },
        { k: "check", q: "¿Cuál es el verbo en: <i>Mia eats an apple.</i>?", opts: ["Mia", "eats", "apple"], a: 1, why: "¿Qué hace Mia? <b>eats</b> (come)." },
      ],
    ],
  },

  past: {
    title: "El pasado: lo que ya pasó",
    icon: "⏪",
    steps: [
      [
        { k: "text", t: "El <b>Past Simple</b> (pasado simple) sirve para contar acciones que <b>ya terminaron</b>: ayer, la semana pasada, hace dos años..." },
        { k: "timeline" },
      ],
      [
        { k: "text", t: "Estas palabras son <b>pistas de pasado</b>. Cuando las veas, el verbo va en pasado:" },
        { k: "table", head: ["Inglés", "Español"], rows: [["yesterday", "ayer"], ["last night", "anoche"], ["last week", "la semana pasada"], ["two days ago", "hace dos días"], ["in 2010", "en 2010"]] },
      ],
      [
        { k: "text", t: "Mira cómo cambia el verbo cuando la acción pasa ayer:" },
        { k: "swap", from: "Today I walk to school.", to: "Yesterday I walked to school.", note: "<b>walk</b> (camino) → <b>walked</b> (caminé)." },
        { k: "tip", t: "Hay dos tipos de verbos: los <b>regulares</b> (siguen una regla) y los <b>irregulares</b> (cambian a su manera). ¡Vamos a aprender los dos!" },
        { k: "check", q: "¿Qué palabra es una pista de pasado?", opts: ["tomorrow", "now", "yesterday"], a: 2, why: "<b>yesterday</b> = ayer. Ya pasó." },
      ],
    ],
  },

  regular: {
    title: "Verbos regulares: + ed",
    icon: "⚙️",
    steps: [
      [
        { k: "text", t: "Los <b>verbos regulares</b> forman el pasado de la misma manera: se les agrega <b>-ed</b> al final." },
        { k: "build", base: "walk", add: "ed", result: "walked" },
        { k: "build", base: "play", add: "ed", result: "played" },
        { k: "build", base: "clean", add: "ed", result: "cleaned" },
      ],
      [
        { k: "text", t: "¡Y la mejor noticia! En pasado, el verbo es <b>igual para todas las personas</b>. No cambia con I, he, she o they." },
        { k: "table", head: ["Persona", "Pasado de walk"], rows: [["I", "walked"], ["You", "walked"], ["He / She / It", "walked"], ["We", "walked"], ["They", "walked"]], hl: 1 },
        { k: "tip", t: "En presente decimos <i>he walk<b>s</b></i>, pero en pasado <b>no</b> se agrega -s: <i>he walked</i>." },
      ],
      [
        { k: "examples", items: [["Yesterday I played football.", "Ayer jugué fútbol."], ["She cleaned her room.", "Ella limpió su cuarto."], ["They watched a movie last night.", "Ellos vieron una película anoche."]] },
        { k: "check", q: "Yesterday, the pirate ___ on the beach. (walk)", opts: ["walk", "walked", "walks"], a: 1, why: "Hay pista de pasado (yesterday) y walk es regular: <b>walked</b>." },
      ],
    ],
  },

  spelling: {
    title: "Reglas para escribir -ed",
    icon: "✏️",
    steps: [
      [
        { k: "text", t: "Casi siempre solo agregas <b>-ed</b>. Pero hay <b>4 casos especiales</b> que cambian un poquito la escritura." },
        { k: "rule", icon: "1️⃣", title: "Termina en -e → solo -d", text: "live → lived · dance → danced", sub: "Ya tiene la e, así que solo agregas la d." },
        { k: "build", base: "live", add: "d", result: "lived" },
      ],
      [
        { k: "rule", icon: "2️⃣", title: "Consonante + y → -ied", text: "cry → cried · study → studied", sub: "Si antes de la y hay una consonante, la y se cambia por i y se agrega -ed." },
        { k: "build", base: "cry", add: "ied", result: "cried", cut: 1 },
        { k: "rule", icon: "3️⃣", title: "Vocal + y → solo -ed", text: "play → played · stay → stayed", sub: "Si antes de la y hay una vocal (a, e, i, o, u), la y se queda." },
      ],
      [
        { k: "rule", icon: "4️⃣", title: "Consonante-vocal-consonante → doble", text: "stop → stopped · plan → planned", sub: "Verbos cortos que terminan en consonante + vocal + consonante duplican la última letra." },
        { k: "build", base: "stop", add: "ped", result: "stopped" },
        { k: "table", head: ["Caso", "Ejemplo"], rows: [["normal", "walk → walked"], ["termina en e", "smile → smiled"], ["consonante + y", "carry → carried"], ["vocal + y", "enjoy → enjoyed"], ["doble consonante", "hug → hugged"]] },
        { k: "check", q: "¿Cómo se escribe el pasado de <b>study</b>?", opts: ["studyed", "studied", "studed"], a: 1, why: "d + y (consonante + y) → <b>studied</b>." },
      ],
    ],
  },

  sounds: {
    title: "Cómo suena -ed",
    icon: "🔊",
    steps: [
      [
        { k: "text", t: "La terminación -ed se escribe igual, pero <b>suena de 3 formas</b>. Pulsa los botones para escuchar." },
        { k: "sounds" },
      ],
      [
        { k: "rule", icon: "🔤", title: "Sonido /ɪd/ (una sílaba más)", text: "want → wanted · need → needed", sub: "Solo cuando el verbo termina en sonido <b>t</b> o <b>d</b>." },
        { k: "rule", icon: "🤫", title: "Sonido /t/", text: "walk → walked · watch → watched", sub: "Después de sonidos sordos (sin voz): p, k, s, sh, ch, f, x." },
        { k: "rule", icon: "🗣️", title: "Sonido /d/", text: "play → played · open → opened", sub: "En todos los demás casos." },
        { k: "tip", t: "Truco: pon la mano en tu garganta. Si al decir el final del verbo no vibra (k, p, s...), el -ed suena /t/." },
        { k: "check", q: "¿Cómo suena el -ed de <b>wanted</b>?", opts: ["/t/", "/d/", "/ɪd/"], a: 2, why: "want termina en t → /ɪd/: <i>wan-ted</i>." },
      ],
    ],
  },

  irregular: {
    title: "Verbos irregulares",
    icon: "🧩",
    steps: [
      [
        { k: "text", t: "Los <b>verbos irregulares</b> NO usan -ed. Su pasado es una palabra nueva que hay que <b>memorizar</b>." },
        { k: "build", base: "go", add: "ed", result: "went", wrong: "goed" },
        { k: "examples", items: [["go → went", "ir → fue / fui"], ["eat → ate", "comer → comió / comí"], ["see → saw", "ver → vio / vi"], ["have → had", "tener → tuvo / tuve"]] },
      ],
      [
        { k: "text", t: "Igual que los regulares, el pasado irregular es <b>igual para todas las personas</b>:" },
        { k: "table", head: ["Persona", "Pasado de go"], rows: [["I", "went"], ["You", "went"], ["He / She / It", "went"], ["We", "went"], ["They", "went"]], hl: 1 },
        { k: "tip", t: "Los verbos más usados del inglés casi siempre son irregulares (go, have, make, get, see...). ¡Por eso vale la pena aprenderlos!" },
      ],
      [
        { k: "examples", items: [["Yesterday I went to the park.", "Ayer fui al parque."], ["She ate a big pizza.", "Ella comió una pizza grande."], ["We saw a zombie!", "¡Vimos un zombie!"]] },
        { k: "check", q: "Last night we ___ a strange light. (see)", opts: ["seed", "saw", "see"], a: 1, why: "see es irregular: see → <b>saw</b>." },
      ],
    ],
  },

  groups: {
    title: "Familias de irregulares",
    icon: "👨‍👩‍👧",
    steps: [
      [
        { k: "text", t: "Para memorizar más fácil, los irregulares se organizan en <b>familias</b> según cómo cambian sus 3 formas: <b>base → pasado → participio</b>." },
        { k: "rule", icon: "🟢", title: "Familia A-A-A: no cambian", text: "cut → cut → cut · put → put → put · hit → hit → hit", sub: "¡Las más fáciles! Las tres formas son iguales." },
        { k: "rule", icon: "🔵", title: "Familia A-B-B: pasado = participio", text: "buy → bought → bought · make → made → made", sub: "Solo aprendes una forma nueva." },
      ],
      [
        { k: "rule", icon: "🟣", title: "Familia A-B-C: las 3 distintas", text: "go → went → gone · see → saw → seen · eat → ate → eaten", sub: "Muchos participios terminan en <b>-n</b> o <b>-en</b>: seen, eaten, written." },
        { k: "rule", icon: "🎵", title: "Cambio de vocal i → a → u", text: "sing → sang → sung · swim → swam → swum · drink → drank → drunk", sub: "Suenan como una canción." },
        { k: "rule", icon: "🔁", title: "Familia A-B-A: vuelve a la base", text: "come → came → come · run → ran → run", sub: "El participio es igual a la forma base." },
        { k: "check", q: "¿A qué familia pertenece <b>buy → bought → bought</b>?", opts: ["A-A-A", "A-B-B", "A-B-C"], a: 1, why: "Pasado y participio son iguales: <b>A-B-B</b>." },
      ],
    ],
  },

  negative: {
    title: "Negativo en pasado: didn't",
    icon: "🚫",
    steps: [
      [
        { k: "text", t: "Para decir que algo <b>NO pasó</b>, usamos <b>didn't</b> (did not). Mira la magia: <b>didn't se lleva el pasado</b> y el verbo vuelve a su forma base." },
        { k: "swap", from: "She walked to school.", to: "She didn't walk to school.", note: "El <b>-ed</b> desaparece porque <b>didn't</b> ya dice que es pasado." },
        { k: "swap", from: "He went to the party.", to: "He didn't go to the party.", note: "Con irregulares pasa lo mismo: <b>went</b> vuelve a <b>go</b>." },
      ],
      [
        { k: "rule", icon: "📏", title: "Fórmula", text: "sujeto + didn't + verbo BASE", sub: "I didn't eat · They didn't see · She didn't play" },
        { k: "tip", t: "Error muy común: <s>I didn't went</s> ❌ → <b>I didn't go</b> ✅. Nunca pongas dos pasados juntos." },
        { k: "check", q: "The zombie didn't ___ the door. (open)", opts: ["opened", "open", "opens"], a: 1, why: "Después de didn't va la forma base: <b>open</b>." },
      ],
    ],
  },

  question: {
    title: "Preguntas en pasado: Did...?",
    icon: "❓",
    steps: [
      [
        { k: "text", t: "Para preguntar en pasado ponemos <b>Did</b> al principio. Igual que en el negativo, <b>Did se lleva el pasado</b> y el verbo queda en forma base." },
        { k: "swap", from: "You saw the zombie.", to: "Did you see the zombie?", note: "<b>saw</b> → <b>see</b>, porque <b>Did</b> ya marca el pasado." },
        { k: "rule", icon: "📏", title: "Fórmula", text: "Did + sujeto + verbo BASE ...?", sub: "Did you play? · Did she eat? · Did they go?" },
      ],
      [
        { k: "text", t: "Respuestas cortas:" },
        { k: "table", head: ["Pregunta", "Sí", "No"], rows: [["Did you go?", "Yes, I did.", "No, I didn't."], ["Did she call?", "Yes, she did.", "No, she didn't."]] },
        { k: "text", t: "Con palabras de pregunta, el orden es: <b>palabra + did + sujeto + verbo base</b>." },
        { k: "examples", items: [["Where did you go?", "¿A dónde fuiste?"], ["What did she eat?", "¿Qué comió ella?"], ["Why did they run?", "¿Por qué corrieron ellos?"]] },
        { k: "check", q: "___ you find the cure?", opts: ["Did", "Do", "Was"], a: 0, why: "Pregunta en pasado con verbo de acción: <b>Did</b> + sujeto + verbo base." },
      ],
    ],
  },

  forms: {
    title: "Las 3 formas del verbo",
    icon: "⚙️⚙️⚙️",
    steps: [
      [
        { k: "text", t: "Todo verbo en inglés tiene <b>3 formas</b> principales. Son como tres engranajes que trabajan juntos:" },
        { k: "forms", v: ["go", "went", "gone"] },
        { k: "table", head: ["1. Base", "2. Pasado", "3. Participio"], rows: [["play", "played", "played"], ["go", "went", "gone"], ["eat", "ate", "eaten"], ["write", "wrote", "written"]] },
      ],
      [
        { k: "text", t: "¿Para qué sirve cada una?" },
        { k: "rule", icon: "1️⃣", title: "Base", text: "I play · Did you play? · I didn't play", sub: "Presente, preguntas y negativos con did." },
        { k: "rule", icon: "2️⃣", title: "Pasado (Past Simple)", text: "I played yesterday.", sub: "Acciones terminadas en el pasado." },
        { k: "rule", icon: "3️⃣", title: "Participio (Past Participle)", text: "I have played.", sub: "Va después de <b>have / has</b>." },
        { k: "tip", t: "En los verbos <b>regulares</b>, la forma 2 y la 3 son iguales: play → played → played." },
        { k: "check", q: "¿Cuál es la tercera forma (participio) de <b>see</b>?", opts: ["saw", "seen", "seed"], a: 1, why: "see → saw → <b>seen</b>." },
      ],
    ],
  },

  perfect: {
    title: "Have / has + participio",
    icon: "✅",
    steps: [
      [
        { k: "text", t: "El participio se usa con <b>have</b> o <b>has</b> para decir lo que alguien <b>ha hecho</b> (Present Perfect)." },
        { k: "swap", from: "I see a zombie.", to: "I have seen a zombie.", note: "have + <b>seen</b> (participio) = <b>he visto</b>." },
        { k: "table", head: ["Persona", "have / has"], rows: [["I / You / We / They", "have"], ["He / She / It", "has"]], hl: 1 },
      ],
      [
        { k: "examples", items: [["She has written a letter.", "Ella ha escrito una carta."], ["We have found the key.", "Hemos encontrado la llave."], ["Have you ever eaten sushi?", "¿Alguna vez has comido sushi?"], ["He hasn't finished.", "Él no ha terminado."]] },
        { k: "tip", t: "Palabras amigas del participio: <b>ever</b> (alguna vez), <b>never</b> (nunca), <b>already</b> (ya), <b>just</b> (acabar de)." },
        { k: "check", q: "Dr. Vera has ___ the cure. (make)", opts: ["make", "made", "maked"], a: 1, why: "make → made → <b>made</b>. Después de has va el participio." },
      ],
    ],
  },

  vs: {
    title: "¿Pasado o participio?",
    icon: "⚖️",
    steps: [
      [
        { k: "text", t: "¿Cómo sabes cuál forma usar? ¡Busca las <b>pistas</b> en la oración!" },
        { k: "table", head: ["Si ves...", "Usa..."], rows: [["yesterday, last..., ago, in 2010", "PASADO (went)"], ["have / has", "PARTICIPIO (gone)"], ["did / didn't", "BASE (go)"]] },
      ],
      [
        { k: "examples", items: [["Yesterday she went to the hospital.", "Ayer fue al hospital."], ["She has gone to the hospital.", "Ha ido al hospital."], ["Did she go to the hospital?", "¿Fue al hospital?"]] },
        { k: "check", q: "They have ___ the zombie. (see)", opts: ["saw", "seen", "see"], a: 1, why: "Después de <b>have</b> va el participio: <b>seen</b>." },
      ],
    ],
  },

  wasWere: {
    title: "Was y were (to be)",
    icon: "🪞",
    steps: [
      [
        { k: "text", t: "El verbo <b>to be</b> (ser / estar) es especial: ¡tiene <b>dos</b> formas en pasado!" },
        { k: "table", head: ["Persona", "Pasado de be"], rows: [["I", "was"], ["He / She / It", "was"], ["You", "were"], ["We", "were"], ["They", "were"]], hl: 1 },
        { k: "tip", t: "Truco: <b>was</b> para uno solo (I, he, she, it). <b>were</b> para you y para varios (we, they)." },
      ],
      [
        { k: "examples", items: [["I was scared.", "Yo estaba asustado."], ["The zombies were hungry.", "Los zombies tenían hambre."], ["Mia was at school.", "Mia estaba en la escuela."], ["Were you tired?", "¿Estabas cansado?"]] },
        { k: "rule", icon: "🚫", title: "Negativo y pregunta", text: "wasn't / weren't · Was she...? Were they...?", sub: "¡Con was / were NO se usa did!" },
        { k: "check", q: "The streets ___ empty last night.", opts: ["was", "were", "did"], a: 1, why: "the streets = varios → <b>were</b>." },
      ],
    ],
  },

  summary: {
    title: "Resumen: todo el pasado",
    icon: "🗺️",
    steps: [
      [
        { k: "text", t: "¡Ya conoces todo el mapa del pasado! Así se organiza:" },
        { k: "table", head: ["", "Regular (walk)", "Irregular (go)"], rows: [["Afirmativo", "I walked", "I went"], ["Negativo", "I didn't walk", "I didn't go"], ["Pregunta", "Did you walk?", "Did you go?"], ["Have / has", "I have walked", "I have gone"]] },
      ],
      [
        { k: "rule", icon: "🧠", title: "Las 3 preguntas mágicas", text: "1) ¿Es regular o irregular?  2) ¿Hay pista de tiempo?  3) ¿Hay did, have o has?", sub: "Con eso siempre sabrás qué forma usar." },
        { k: "check", q: "I didn't ___ the zombie. (see)", opts: ["saw", "see", "seen"], a: 1, why: "didn't + forma base: <b>see</b>." },
      ],
    ],
  },
};
