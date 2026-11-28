/* =====================================================================
   WORLD 1 · LA MÁQUINA DEL TIEMPO
   The Chrono-Core runs on verbs: regular verbs are twin gears (+ed),
   irregular verbs are unique gears. A storm broke the machine and its
   four crystals fell into four eras. TICO, the machine's robot, guides
   the player through time to bring them back.
   ===================================================================== */

export const TIME = {
  id: "time",
  name: "La Máquina del Tiempo",
  sub: "Los engranajes perdidos",
  prologue: [
    { bg: "lab_storm", fx: ["rain", "lightning"], actors: [{ id: "player", x: .3, fx: "walk" }], es: "Una noche de tormenta, te refugias en un viejo laboratorio abandonado al final de la calle." },
    { bg: "lab", actors: [{ id: "player", x: .28 }, { id: "tico", x: .62, fx: "bounce" }], who: "tico", en: "Hello! I am TICO. Welcome to the Time Machine!", es: "Una cápsula brillante se enciende y un pequeño robot despierta: «¡Hola! Soy TICO. ¡Bienvenido a la Máquina del Tiempo!»" },
    { bg: "lab", fx: ["gears"], actors: [{ id: "tico", x: .5 }], who: "tico", en: "The Chrono-Core runs on verbs. Regular verbs are twin gears. Irregular verbs are unique gears.", es: "«El Núcleo Crono funciona con verbos. Los regulares son engranajes gemelos: todos usan -ed. Los irregulares son engranajes únicos: cada uno tiene su forma.»" },
    { bg: "lab_storm", fx: ["lightning", "boom", "gears"], actors: [{ id: "tico", x: .5, fx: "shake" }], es: "¡CRASH! Un rayo golpea el laboratorio. Los engranajes salen volando a través de portales... ¡hacia cuatro épocas distintas!" },
    { bg: "lab", fx: ["portal"], actors: [{ id: "player", x: .3 }, { id: "tico", x: .62 }], who: "tico", en: "We need four crystals to fix the machine. Will you help me?", es: "«Necesitamos recuperar cuatro cristales: uno de los piratas, uno de Egipto, uno de la Edad Media y uno del futuro. ¿Me ayudas?»" },
  ],
  chapters: [
    {
      id: "t0", title: "El Laboratorio", map: "lab",
      missions: [
        {
          id: "t01", npc: "tico", title: "Calibrar la máquina", lesson: ["verb", "past"],
          intro: [
            { who: "tico", en: "First, let's calibrate the machine with simple verbs.", es: "Primero calibremos la máquina. Te explico qué es un verbo y qué es el pasado." },
          ],
          quiz: { pool: "reg1", n: 10, mix: [["identify", 4], ["timeword", 3], ["meaning", 3]] },
          outro: [
            { who: "tico", en: "Calibration complete! Next stop: the pirates!", es: "¡Calibración completa! Primera parada: el mar de los piratas. Entra en la cápsula cuando estés listo." },
          ],
        },
      ],
    },
    {
      id: "t1", title: "Piratas", map: "pirates", crystal: "Cristal del Tiempo",
      intro: [
        { bg: "portal", fx: ["portal"], actors: [{ id: "tico", x: .5, fx: "bounce" }], es: "La cápsula gira y gira... ¡zas! Aparecen en el año 1715." },
        { bg: "island", actors: [{ id: "player", x: .3 }, { id: "finn", x: .65 }], who: "finn", en: "Ahoy! A traveler from the future?", es: "En el muelle de Isla Tortuga, un viejo marinero te saluda: «¡Ahoy! ¿Un viajero del futuro?»" },
        { bg: "island", actors: [{ id: "blackbeard", x: .6, fx: "glow" }], who: "blackbeard", en: "The crystal is mine! Ha ha ha!", es: "En el horizonte, el barco del Capitán Barbanegra se aleja. Él tiene el Cristal del Tiempo." },
      ],
      missions: [
        {
          id: "t11", npc: "finn", title: "Bienvenido a la isla", lesson: ["regular"],
          intro: [
            { who: "finn", en: "I am Old Finn. Tell me what the pirates did yesterday.", es: "Soy el Viejo Finn. Cuéntame qué hicieron los piratas ayer y te ayudaré a encontrar a Barbanegra." },
          ],
          quiz: { pool: "reg1", n: 12, mix: [["choose", 5], ["type", 3], ["listen", 2], ["speak", 2]] },
          outro: [{ who: "finn", en: "Good! Marina, the map maker, can help you.", es: "¡Bien! Marina, la cartógrafa, tiene un mapa del barco de Barbanegra." }],
        },
        {
          id: "t12", npc: "marina", title: "El mapa de Marina", lesson: ["spelling"],
          intro: [
            { who: "marina", en: "My map has secret words. Spell them right!", es: "Mi mapa tiene palabras secretas. Si las escribes bien, aparece la ruta." },
          ],
          quiz: { pool: "reg2", n: 12, mix: [["spell", 5], ["type", 4], ["choose", 3]] },
          outro: [{ who: "marina", en: "The route is clear! Listen to the sea songs now.", es: "¡La ruta apareció! Ahora escucha las canciones del mar: ahí se esconde la contraseña del barco." }],
        },
        {
          id: "t13", npc: "finn", title: "Canciones del mar", lesson: ["sounds"],
          intro: [{ who: "finn", en: "Pirates sing: walked, played, wanted!", es: "Los piratas cantan los verbos: /t/, /d/ y /ɪd/. Escúchalos bien." }],
          quiz: { pool: "regSound", n: 12, mix: [["sound", 5], ["dictation", 3], ["speak", 4]] },
          outro: [{ who: "finn", en: "A storm is coming! Run to Marina!", es: "¡Se acerca una tormenta! ¡Corre con Marina!" }],
        },
        {
          id: "t14", npc: "marina", title: "La tormenta", lesson: ["irregular"],
          intro: [
            { who: "marina", en: "The storm broke the gears! These are unique gears.", es: "La tormenta rompió engranajes únicos: los verbos IRREGULARES. No usan -ed." },
          ],
          quiz: { pool: "irr1", n: 12, mix: [["regirr", 3], ["choose", 4], ["type", 3], ["listen", 2]] },
          outro: [{ who: "marina", en: "Look! Something is moving in the water...", es: "¡Mira! Algo enorme se mueve bajo el agua..." }],
        },
        {
          id: "t15", npc: "finn", title: "El Kraken", boss: true,
          intro: [{ who: "finn", en: "The Kraken! Cut its tentacles with your verbs!", es: "¡El Kraken! Cada verbo correcto corta un tentáculo." }],
          quiz: { pool: "mix1", n: 12, hearts: 3, boss: "kraken", mix: [["choose", 5], ["type", 3], ["regirr", 2], ["listen", 2]] },
          outro: [{ who: "finn", en: "You beat the Kraken! Now, Blackbeard...", es: "¡Venciste al Kraken! Ahora sí: al barco de Barbanegra." }],
        },
        {
          id: "t16", npc: "marina", title: "Capitán Barbanegra", boss: true,
          intro: [{ who: "blackbeard", en: "You want the crystal? Beat me with verbs!", es: "«¿Quieres el cristal? ¡Gánamelo con verbos!»" }],
          quiz: { pool: "mix1", n: 15, hearts: 3, boss: "blackbeard", mix: [["choose", 4], ["type", 4], ["story", 2], ["regirr", 2], ["speak", 3]] },
          outro: [
            { who: "blackbeard", en: "Arrr... You won. Take the crystal.", es: "«Arrr... Ganaste. Llévate el cristal.»" },
            { who: "tico", en: "The Time Crystal! One of four!", es: "¡El Cristal del Tiempo! Uno de cuatro. Vuelve a la cápsula: siguiente parada, Egipto." },
          ],
          after: "crystal",
        },
      ],
    },
    {
      id: "t2", title: "Egipto", map: "egypt", crystal: "Cristal Solar",
      intro: [
        { bg: "desert", fx: ["portal"], actors: [{ id: "player", x: .3 }, { id: "tico", x: .5 }], es: "Año 1250 antes de Cristo. El sol quema la arena de Tebas." },
        { bg: "desert", actors: [{ id: "ani", x: .6 }], who: "ani", en: "Welcome to Thebes. The Pharaoh has the Sun Crystal.", es: "La escriba Ani te recibe: «Bienvenido a Tebas. El faraón guarda el Cristal Solar en su pirámide.»" },
      ],
      missions: [
        {
          id: "t21", npc: "ani", title: "Las tablillas del escriba", lesson: ["groups"],
          intro: [{ who: "ani", en: "I write verbs in families. Help me sort them.", es: "Escribo los verbos irregulares por familias. Ayúdame a ordenarlos." }],
          quiz: { pool: "irr2", n: 12, mix: [["family", 5], ["choose", 4], ["type", 3]] },
          outro: [{ who: "ani", en: "Now, the temple of the three forms.", es: "Ahora visita a la sacerdotisa Nefi en el templo de las tres formas." }],
        },
        {
          id: "t22", npc: "nefi", title: "El templo de las 3 formas", lesson: ["forms"],
          intro: [{ who: "nefi", en: "Every verb has three faces: base, past, participle.", es: "Todo verbo tiene tres caras: base, pasado y participio. Están talladas en estas columnas." }],
          quiz: { pool: "threeForms", n: 12, mix: [["forms", 6], ["family", 2], ["dictation", 2], ["speak", 2]] },
          outro: [{ who: "nefi", en: "Good. Now learn to use the third form.", es: "Bien. Ahora aprende a usar la tercera forma." }],
        },
        {
          id: "t23", npc: "nefi", title: "¿Quién ha visto al gato?", lesson: ["perfect"],
          intro: [{ who: "nefi", en: "The sacred cat is lost! Who has seen it?", es: "¡El gato sagrado se perdió! Pregunta a todos: ¿quién lo ha visto? Usa have / has + participio." }],
          quiz: { pool: "threeForms", n: 12, mix: [["hashave", 3], ["perfect", 6], ["order", 3]] },
          outro: [{ who: "nefi", en: "The cat was with the Sphinx!", es: "¡El gato estaba con la Esfinge! Ella cuida la entrada de la pirámide." }],
        },
        {
          id: "t24", npc: "sphinx", title: "Los acertijos de la Esfinge", lesson: ["vs"],
          intro: [{ who: "sphinx", en: "Answer my riddles: past or participle?", es: "«Responde mis acertijos: ¿pasado o participio?»" }],
          quiz: { pool: "mix2", n: 14, mix: [["vs", 5], ["story", 3], ["listen", 3], ["speak", 3]] },
          outro: [{ who: "sphinx", en: "You may enter the pyramid... if you dare.", es: "«Puedes entrar en la pirámide... si te atreves.»" }],
        },
        {
          id: "t25", npc: "ani", title: "La momia", boss: true,
          intro: [{ who: "ani", en: "A giant mummy guards the gallery!", es: "¡Una momia gigante vigila la galería!" }],
          quiz: { pool: "threeForms", n: 12, hearts: 3, boss: "mummy", mix: [["forms", 4], ["perfect", 4], ["choose", 4]] },
          outro: [{ who: "ani", en: "The Pharaoh's chamber is open!", es: "¡La cámara del faraón está abierta!" }],
        },
        {
          id: "t26", npc: "sphinx", title: "La maldición del faraón", boss: true,
          intro: [{ who: "pharaoh", en: "Only a master of the three forms can take my crystal!", es: "«¡Solo quien domine las tres formas puede llevarse mi cristal!»" }],
          quiz: { pool: "threeForms+mix2", n: 15, hearts: 3, boss: "pharaoh", mix: [["forms", 3], ["perfect", 3], ["vs", 4], ["type", 3], ["speak", 2]] },
          outro: [
            { who: "pharaoh", en: "You are wise. The Sun Crystal is yours.", es: "«Eres sabio. El Cristal Solar es tuyo.»" },
            { who: "tico", en: "Two crystals! Next: the Middle Ages!", es: "¡Dos cristales! Siguiente parada: la Edad Media." },
          ],
          after: "crystal",
        },
      ],
    },
    {
      id: "t3", title: "Edad Media", map: "medieval", crystal: "Brújula Mágica",
      intro: [
        { bg: "castle", fx: ["portal"], actors: [{ id: "player", x: .3 }, { id: "tico", x: .5 }], es: "Año 1350. Campanas, caballos y un castillo en la colina." },
        { bg: "castle", actors: [{ id: "robin", x: .62 }], who: "robin", en: "Halt! Nobody enters the village without a test!", es: "Sir Robin, el caballero de la puerta, levanta su espada: «¡Alto! Nadie entra sin una prueba.»" },
        { bg: "castle", fx: ["boom"], actors: [{ id: "dragon", x: .6, fx: "glow" }], es: "En lo alto de la torre, un dragón protege la Brújula Mágica." },
      ],
      missions: [
        {
          id: "t31", npc: "robin", title: "La puerta de la aldea", lesson: ["negative"],
          intro: [{ who: "robin", en: "Tell me what you did NOT do. Didn't!", es: "Dime lo que NO hiciste. Los caballeros siempre dicen la verdad: usa didn't." }],
          quiz: { pool: "mix1", n: 12, mix: [["neg", 6], ["order", 3], ["choose", 3]] },
          outro: [{ who: "robin", en: "You may enter. The tournament starts soon!", es: "Puedes pasar. ¡El torneo real empieza pronto!" }],
        },
        {
          id: "t32", npc: "robin", title: "El torneo real", lesson: ["question"],
          intro: [{ who: "robin", en: "The judges ask questions. Did you train?", es: "Los jueces del torneo hacen preguntas: «Did you train?» Respóndeles y pregúntales tú también." }],
          quiz: { pool: "mix2", n: 12, mix: [["question", 6], ["order", 3], ["listen", 3]] },
          outro: [{ who: "robin", en: "Well done! Greta the baker needs help.", es: "¡Bien hecho! La panadera Greta necesita ayuda." }],
        },
        {
          id: "t33", npc: "greta", title: "El diario de Greta", lesson: ["wasWere"],
          intro: [{ who: "greta", en: "My diary is a mess! Was or were?", es: "¡Mi diario es un desastre! Ayúdame: ¿was o were?" }],
          quiz: { pool: "mix2", n: 12, mix: [["waswere", 6], ["story", 3], ["vs", 3]] },
          outro: [{ who: "greta", en: "Thank you! Take this bread for the battle.", es: "¡Gracias! Lleva este pan para la batalla. El rey te espera." }],
        },
        {
          id: "t34", npc: "greta", title: "El mensaje del rey", lesson: ["summary"],
          intro: [{ who: "greta", en: "The king's message: read, listen, write and speak!", es: "Lleva el mensaje del rey: tendrás que leer, escuchar, escribir y hablar." }],
          quiz: { pool: "mixAll", n: 14, mix: [["story", 3], ["listen", 3], ["type", 3], ["speak", 3], ["neg", 2]] },
          outro: [{ who: "robin", en: "The Black Knight blocks the castle!", es: "¡El Caballero Negro bloquea la puerta del castillo!" }],
        },
        {
          id: "t35", npc: "robin", title: "El Caballero Negro", boss: true,
          intro: [{ who: "blackknight", en: "Nobody passes! Fight me!", es: "«¡Nadie pasa! ¡Pelea conmigo!»" }],
          quiz: { pool: "mix2", n: 12, hearts: 3, boss: "blackknight", mix: [["neg", 4], ["question", 4], ["choose", 4]] },
          outro: [{ who: "robin", en: "The tower is open. The dragon is waiting.", es: "La torre está abierta. El dragón te espera." }],
        },
        {
          id: "t36", npc: "robin", title: "La torre del dragón", boss: true,
          intro: [{ who: "dragon", en: "ROAR! You will forget everything!", es: "«¡GRRR! ¡Te haré olvidar todo!»" }],
          quiz: { pool: "mixAll", n: 15, hearts: 3, boss: "dragon", mix: [["neg", 3], ["question", 3], ["waswere", 3], ["vs", 3], ["type", 3]] },
          outro: [
            { who: "tico", en: "The Magic Compass! Three crystals!", es: "¡La Brújula Mágica! Tres cristales. Solo falta el futuro." },
          ],
          after: "crystal",
        },
      ],
    },
    {
      id: "t4", title: "El Futuro", map: "future", crystal: "Núcleo de Plasma",
      intro: [
        { bg: "neo_city", fx: ["portal"], actors: [{ id: "player", x: .3 }, { id: "tico", x: .5 }], es: "Año 3025. Neo City: coches voladores, torres de cristal... y un silencio extraño." },
        { bg: "neo_city", actors: [{ id: "nova", x: .6 }], who: "nova", en: "MEGA-BOT deleted our history. Nobody remembers the past!", es: "La Dra. Nova corre hacia ti: «¡MEGA-BOT borró nuestra historia! Nadie recuerda el pasado.»" },
      ],
      missions: [
        {
          id: "t41", npc: "nova", title: "La historia perdida",
          intro: [{ who: "nova", en: "Tell the robots what happened in the past.", es: "Cuéntales a los robots lo que pasó en el pasado. Ordena los hechos de la historia." }],
          quiz: { pool: "mixAll", n: 12, mix: [["story", 4], ["order", 4], ["choose", 4]] },
          outro: [{ who: "nova", en: "The archive is waking up!", es: "¡El archivo está despertando!" }],
        },
        {
          id: "t42", npc: "nova", title: "Reparar el archivo",
          intro: [{ who: "nova", en: "Repair the archive: three forms for every verb.", es: "Repara el archivo: tres formas para cada verbo." }],
          quiz: { pool: "threeForms", n: 12, mix: [["forms", 5], ["family", 3], ["perfect", 4]] },
          outro: [{ who: "zed", en: "Captain Zed here. I need you for an interview.", es: "Soy el Capitán Zed. Necesito que entrevistes a los robots." }],
        },
        {
          id: "t43", npc: "zed", title: "Entrevista a los robots",
          intro: [{ who: "zed", en: "Ask the robots: Did you see MEGA-BOT?", es: "Pregunta a los robots: «Did you see MEGA-BOT?» y entiende sus respuestas." }],
          quiz: { pool: "mixAll", n: 12, mix: [["question", 4], ["neg", 4], ["listen", 2], ["speak", 2]] },
          outro: [{ who: "zed", en: "A virus drone is attacking the network!", es: "¡Un dron con virus ataca la red de la ciudad!" }],
        },
        {
          id: "t44", npc: "zed", title: "El dron del virus", boss: true,
          intro: [{ who: "zed", en: "That drone carries a strange green virus!", es: "Ese dron lleva un extraño virus verde... ¡igual al de una ciudad del año 2026!" }],
          quiz: { pool: "mixAll", n: 12, hearts: 3, boss: "drone", mix: [["cure", 4], ["vs", 4], ["type", 4]] },
          outro: [{ who: "nova", en: "Now, MEGA-BOT!", es: "¡Ahora sí, a por MEGA-BOT!" }],
        },
        {
          id: "t45", npc: "nova", title: "Misión: salvar Neo City", timed: 150,
          intro: [{ who: "nova", en: "Run to the tower! Answer fast!", es: "¡Corre a la torre! Responde rápido antes de que MEGA-BOT cierre las puertas." }],
          quiz: { pool: "mixAll", n: 14, mix: [["choose", 4], ["type", 4], ["dictation", 3], ["vs", 3]] },
          outro: [{ who: "nova", en: "We are in! MEGA-BOT is waiting.", es: "¡Entramos! MEGA-BOT espera en la cima." }],
        },
        {
          id: "t46", npc: "zed", title: "MEGA-BOT", boss: true, final: true,
          intro: [{ who: "megabot", en: "THE PAST IS DELETED. ERROR. ERROR.", es: "«EL PASADO FUE BORRADO. ERROR. ERROR.»" }],
          quiz: { pool: "mixAll", n: 18, hearts: 3, boss: "megabot", mix: [["choose", 3], ["type", 3], ["vs", 3], ["neg", 2], ["question", 2], ["perfect", 2], ["speak", 3]] },
          outro: [{ who: "megabot", en: "MEMORY... RESTORED. THANK YOU.", es: "«MEMORIA... RESTAURADA. GRACIAS.»" }],
          after: "epilogue",
        },
      ],
    },
  ],
  epilogue: [
    { bg: "lab", fx: ["gears", "sparkles"], actors: [{ id: "player", x: .3 }, { id: "tico", x: .6, fx: "bounce" }], who: "tico", en: "Four crystals! The Chrono-Core is working again!", es: "De vuelta en el laboratorio, los cuatro cristales encajan en el Núcleo Crono. ¡Los engranajes giran otra vez!" },
    { bg: "lab", fx: ["confetti"], actors: [{ id: "player", x: .3 }, { id: "tico", x: .6, fx: "bounce" }], who: "tico", en: "You are a Master of Time!", es: "«¡Eres un Maestro del Tiempo!»" },
    { bg: "city_night", fx: ["fog"], actors: [{ id: "tico", x: .5 }], who: "tico", en: "Wait... a green signal from Brightville, 2026...", es: "Pero la pantalla parpadea: «Señal verde detectada... Brightville, año 2026». El virus del dron llegó a otra ciudad. (Continúa en el mundo Ciudad Z.)" },
  ],
};
