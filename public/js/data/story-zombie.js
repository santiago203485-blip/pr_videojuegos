/* =====================================================================
   WORLD 2 · CIUDAD Z: EL VIRUS DEL OLVIDO
   A green virus made people forget the past of the verbs. Without the
   past they forgot who they are. The player is immune and carries the
   Memory Lantern: every verb said correctly cures a zombie.
   Dialogue lines: { who, es, en } → en is spoken aloud, es is the subtitle.
   ===================================================================== */

export const ZOMBIE = {
  id: "zombie",
  name: "Ciudad Z",
  sub: "El Virus del Olvido",
  map: "zombie",
  prologue: [
    { bg: "city_day", actors: [{ id: "citizen1", x: .25 }, { id: "citizen2", x: .5 }, { id: "mia", x: .72 }], who: "mia", en: "Yesterday I played in the park!", es: "Brightville era una ciudad tranquila. La gente contaba lo que había hecho cada día: «¡Ayer jugué en el parque!»" },
    { bg: "hollow_lab", actors: [{ id: "hollow", x: .5, fx: "glow" }], who: "hollow", en: "No more yesterday. No more mistakes!", es: "Pero en los Laboratorios Hollow, el Dr. Hollow preparaba algo en secreto: el virus Z-ED. «¡Basta de ayer! ¡Basta de errores!»" },
    { bg: "hollow_lab", fx: ["boom", "fog"], actors: [{ id: "hollow", x: .5, fx: "shake" }], es: "Algo salió mal. ¡BOOM! Una nube verde escapó del laboratorio y cubrió toda la ciudad." },
    { bg: "city_night", fx: ["fog"], actors: [{ id: "citizen1", x: .3, fx: "zombify" }, { id: "citizen2", x: .62, fx: "zombify" }], who: "citizen1", en: "Yesterday I... walk? I... go?", es: "El virus borró el PASADO de los verbos. Las personas no podían decir lo que hicieron... y sin pasado, olvidaron quiénes eran." },
    { bg: "city_night", fx: ["fog"], actors: [{ id: "zombie", x: .2, fx: "walk" }, { id: "zombie", x: .5, fx: "walk" }, { id: "zombie", x: .8, fx: "walk" }], es: "Ahora vagan por las calles repitiendo verbos sin pasado. Los llaman los OLVIDADOS." },
    { bg: "shelter", actors: [{ id: "player", x: .3 }, { id: "vera", x: .58 }, { id: "max", x: .78 }], who: "vera", en: "You are awake! The virus did not touch you.", es: "Despiertas en el Refugio. La Dra. Vera Lind te mira sorprendida: «¡Despertaste! El virus no te afectó.»" },
    { bg: "shelter", fx: ["sparkles"], actors: [{ id: "player", x: .3 }, { id: "vera", x: .58 }], who: "vera", en: "This is the Memory Lantern. Correct verbs cure them.", es: "Ella te da la Linterna de la Memoria: «Cada verbo dicho correctamente le devuelve la memoria a un Olvidado. ¡Eres nuestra esperanza!»" },
  ],
  chapters: [
    {
      id: "z1", title: "El Refugio", zone: "shelter",
      missions: [
        {
          id: "z01", npc: "vera", title: "¿Qué es un verbo?", lesson: ["verb", "past"],
          intro: [
            { who: "vera", en: "Before you go out, you must understand the virus.", es: "Antes de salir tienes que entender el virus." },
            { who: "vera", en: "It attacks verbs: the words for actions.", es: "Ataca a los verbos: las palabras que dicen acciones. Primero, aprende qué son y qué es el pasado." },
          ],
          quiz: { pool: "reg1", n: 10, mix: [["identify", 4], ["timeword", 3], ["meaning", 3]] },
          outro: [{ who: "vera", en: "Great! Now you can see the verbs.", es: "¡Excelente! Ya puedes reconocer los verbos y las pistas de pasado." }],
        },
        {
          id: "z02", npc: "vera", title: "La primera cura", lesson: ["regular"],
          intro: [
            { who: "vera", en: "A sick man is at the door. Let's try the Lantern!", es: "Hay un Olvidado en la puerta del refugio. ¡Probemos la Linterna!" },
            { who: "vera", en: "Most verbs only need -ed to get their past back.", es: "La mayoría de los verbos recuperan su pasado con -ed. Son los verbos REGULARES." },
          ],
          quiz: { pool: "reg1", n: 12, mix: [["cure", 4], ["choose", 4], ["type", 2], ["listen", 2]] },
          outro: [
            { who: "citizen1", en: "I... I walked to work yesterday! I remember!", es: "«¡Ayer caminé al trabajo! ¡Lo recuerdo!» ¡Funcionó!" },
            { who: "vera", en: "It works! The past is the cure!", es: "¡Funciona! El pasado es la cura." },
          ],
        },
        {
          id: "z03", npc: "max", title: "Provisiones", lesson: ["spelling"],
          intro: [
            { who: "max", en: "I am Sergeant Max. We need food from the market.", es: "Soy el Sargento Max. Necesitamos comida del mercado, pero la calle está llena de Olvidados." },
            { who: "max", en: "Be careful with the spelling. The Lantern is strict!", es: "Cuidado con la ortografía: la Linterna es muy estricta. Algunos verbos cambian al agregar -ed." },
          ],
          quiz: { pool: "reg2", n: 12, mix: [["spell", 5], ["type", 4], ["cure", 3]] },
          outro: [{ who: "max", en: "Good job, soldier. The road to the school is open.", es: "Buen trabajo. Despejaste el camino a la escuela. Dicen que ahí hay una niña que todavía recuerda..." }],
        },
      ],
    },
    {
      id: "z2", title: "La Escuela", zone: "school",
      intro: [
        { bg: "school", fx: ["fog"], actors: [{ id: "mia", x: .5, fx: "bounce" }], who: "mia", en: "Hello? Are you a zombie?", es: "En la escuela abandonada, una niña se esconde detrás de los pupitres: «¿Hola? ¿Eres un zombie?»" },
        { bg: "school", actors: [{ id: "player", x: .3 }, { id: "mia", x: .6 }], who: "mia", en: "I am Mia. I wrote the verbs in my notebook!", es: "Es Mia. Escribió todos los verbos que recordaba en su cuaderno antes de que llegara la nube." },
      ],
      missions: [
        {
          id: "z04", npc: "mia", title: "El cuaderno de Mia", lesson: ["sounds"],
          intro: [
            { who: "mia", en: "The zombies can hear. Say the verbs well!", es: "Los Olvidados escuchan muy bien. Si pronuncias bien el -ed, la cura es más fuerte." },
          ],
          quiz: { pool: "regSound", n: 12, mix: [["sound", 5], ["dictation", 3], ["speak", 4]] },
          outro: [{ who: "mia", en: "Wow! You sound like my English teacher!", es: "¡Guau! Suenas como mi profesora de inglés." }],
        },
        {
          id: "z05", npc: "mia", title: "Was o were", lesson: ["wasWere"],
          intro: [
            { who: "mia", en: "My friends were here yesterday. Now they are zombies.", es: "Mis amigos estaban aquí ayer... ahora son Olvidados. Ellos olvidaron hasta el verbo TO BE." },
            { who: "mia", en: "Help them remember: was and were!", es: "¡Ayúdalos a recordar was y were!" },
          ],
          quiz: { pool: "reg1", n: 10, mix: [["waswere", 7], ["cure", 3]] },
          outro: [{ who: "mia", en: "They were zombies, but now they are free!", es: "¡Eran zombies, pero ahora son libres! Pero... la directora sigue en su oficina." }],
        },
        {
          id: "z06", npc: "mia", title: "La Directora Olvidada", boss: true,
          intro: [
            { who: "mia", en: "The principal is the strongest zombie in the school!", es: "La directora es la Olvidada más fuerte de la escuela. ¡Repasa todo lo de los regulares!" },
          ],
          quiz: { pool: "reg2", n: 12, hearts: 3, boss: "principal", mix: [["cure", 4], ["spell", 3], ["choose", 3], ["waswere", 2]] },
          outro: [
            { who: "principal", en: "I... I was the principal. I worked here for twenty years!", es: "«Yo... yo era la directora. ¡Trabajé aquí veinte años!»" },
            { who: "mia", en: "You did it! Mr. Grimm at the library knows more.", es: "¡Lo lograste! El Sr. Grimm, el bibliotecario, sabe de verbos aún más difíciles." },
          ],
        },
      ],
    },
    {
      id: "z3", title: "La Biblioteca", zone: "library",
      intro: [
        { bg: "library", actors: [{ id: "grimm", x: .55 }], who: "grimm", en: "Shhh! This is a library. Even in the apocalypse.", es: "Entre estantes polvorientos, un anciano lee con una vela: «¡Shhh! Esto es una biblioteca. Incluso en el apocalipsis.»" },
        { bg: "library", fx: ["sparkles"], actors: [{ id: "grimm", x: .55 }, { id: "player", x: .3 }], who: "grimm", en: "Some verbs do not use -ed. The Lantern can't guess them.", es: "«Hay verbos rebeldes que no usan -ed. La Linterna no puede adivinarlos: hay que aprenderlos.»" },
      ],
      missions: [
        {
          id: "z07", npc: "grimm", title: "El libro prohibido", lesson: ["irregular"],
          intro: [
            { who: "grimm", en: "This book has the rebel verbs. The irregular verbs.", es: "Este libro guarda los verbos rebeldes: los IRREGULARES." },
          ],
          quiz: { pool: "irr1", n: 12, mix: [["regirr", 3], ["choose", 4], ["type", 3], ["cure", 2]] },
          outro: [{ who: "grimm", en: "Good. But there are many more...", es: "Bien. Pero hay muchos más. Te enseñaré a organizarlos." }],
        },
        {
          id: "z08", npc: "grimm", title: "Familias de verbos", lesson: ["groups"],
          intro: [
            { who: "grimm", en: "Verbs are like families. They share faces.", es: "Los verbos son como familias: los de una misma familia se parecen. Así se memorizan más fácil." },
          ],
          quiz: { pool: "irr2", n: 12, mix: [["family", 4], ["forms", 3], ["choose", 3], ["listen", 2]] },
          outro: [{ who: "grimm", en: "Wait... do you hear that? They are coming!", es: "Espera... ¿escuchas eso? ¡Vienen muchos Olvidados!" }],
        },
        {
          id: "z09", npc: "grimm", title: "Noche en la biblioteca", timed: 120,
          intro: [
            { who: "grimm", en: "Read fast and cure them before they break the door!", es: "¡Lee rápido y cúralos antes de que rompan la puerta! Tienes 2 minutos." },
          ],
          quiz: { pool: "irr1+irr2", n: 14, mix: [["story", 3], ["cure", 5], ["type", 3], ["dictation", 3]] },
          outro: [
            { who: "grimm", en: "We survived! Go to the hospital. Dr. Vera needs you.", es: "¡Sobrevivimos! Ve al hospital. La Dra. Vera encontró algo importante." },
          ],
        },
      ],
    },
    {
      id: "z4", title: "El Hospital", zone: "hospital",
      intro: [
        { bg: "hospital", fx: ["fog"], actors: [{ id: "vera", x: .5 }], who: "vera", en: "The patients here say: I didn't went! I didn't saw!", es: "En el hospital, los pacientes repiten frases rotas: «I didn't went! Did you saw?» El virus mezcla los pasados." },
        { bg: "hospital", actors: [{ id: "vera", x: .6 }, { id: "player", x: .3 }], who: "vera", en: "If we fix negatives and questions, we find patient zero.", es: "«Si arreglamos los negativos y las preguntas, podremos interrogarlos y encontrar al paciente cero.»" },
      ],
      missions: [
        {
          id: "z10", npc: "vera", title: "Pacientes que niegan", lesson: ["negative"],
          intro: [{ who: "vera", en: "Remember: didn't takes the past away.", es: "Recuerda: didn't se lleva el pasado. Después va la forma base." }],
          quiz: { pool: "mix1", n: 12, mix: [["neg", 6], ["cure", 3], ["order", 3]] },
          outro: [{ who: "vera", en: "Perfect. Now let's ask questions.", es: "Perfecto. Ahora vamos a interrogarlos." }],
        },
        {
          id: "z11", npc: "vera", title: "Preguntas del doctor", lesson: ["question"],
          intro: [{ who: "vera", en: "Ask them: Did you see the green cloud?", es: "Pregúntales qué vieron: «Did you see the green cloud?»" }],
          quiz: { pool: "mix2", n: 12, mix: [["question", 5], ["order", 3], ["listen", 2], ["speak", 2]] },
          outro: [
            { who: "citizen2", en: "I saw a man in the lab. He had green eyes.", es: "Un paciente recuerda: «Vi a un hombre en el laboratorio. Tenía los ojos verdes.»" },
            { who: "vera", en: "Hollow! My old partner... But first, Brutus.", es: "¡Hollow! Mi antiguo compañero... Pero primero hay que pasar a Brutus, el guardia del hospital." },
          ],
        },
        {
          id: "z12", npc: "vera", title: "Brutus, el gigante", boss: true,
          intro: [{ who: "vera", en: "Brutus is huge. Cure him with every form!", es: "Brutus es enorme. Usa afirmativos, negativos y preguntas." }],
          quiz: { pool: "mix2", n: 14, hearts: 3, boss: "brutus", mix: [["neg", 4], ["question", 4], ["cure", 4], ["type", 2]] },
          outro: [
            { who: "brutus", en: "I... was a nurse. I helped people. Thank you.", es: "«Yo... era enfermero. Ayudaba a la gente. Gracias.»" },
            { who: "vera", en: "We need to send the cure to everyone. The radio tower!", es: "Necesitamos enviar la cura a toda la ciudad. ¡La torre de radio!" },
          ],
        },
      ],
    },
    {
      id: "z5", title: "La Torre de Radio", zone: "radio",
      intro: [
        { bg: "radio", actors: [{ id: "echo", x: .55, fx: "bounce" }], who: "echo", en: "Yo! DJ Echo here, the last voice of Brightville!", es: "En lo alto de la torre, alguien sigue transmitiendo música: «¡Aquí DJ Echo, la última voz de Brightville!»" },
        { bg: "radio", fx: ["sparkles"], actors: [{ id: "echo", x: .6 }, { id: "player", x: .3 }], who: "echo", en: "If we broadcast the three forms, the whole city will hear.", es: "«Si transmitimos las 3 formas de los verbos, toda la ciudad las escuchará.»" },
      ],
      missions: [
        {
          id: "z13", npc: "echo", title: "Tres formas al aire", lesson: ["forms"],
          intro: [{ who: "echo", en: "Base, past, participle. Three gears, one song!", es: "Base, pasado, participio. ¡Tres engranajes, una canción!" }],
          quiz: { pool: "threeForms", n: 12, mix: [["forms", 6], ["family", 2], ["dictation", 2], ["speak", 2]] },
          outro: [{ who: "echo", en: "The signal is getting stronger!", es: "¡La señal se hace más fuerte!" }],
        },
        {
          id: "z14", npc: "echo", title: "Have you heard?", lesson: ["perfect"],
          intro: [{ who: "echo", en: "Have you heard the news? We have found the cure!", es: "¿Ya escucharon la noticia? ¡Hemos encontrado la cura! Para decirlo bien necesitamos have / has + participio." }],
          quiz: { pool: "threeForms", n: 12, mix: [["hashave", 3], ["perfect", 6], ["order", 3]] },
          outro: [{ who: "echo", en: "Almost ready for the big broadcast!", es: "¡Casi listos para la gran transmisión!" }],
        },
        {
          id: "z15", npc: "echo", title: "Transmitir la cura", lesson: ["vs"],
          intro: [{ who: "echo", en: "Read, listen, write and speak. Live on air!", es: "Lee, escucha, escribe y habla. ¡En vivo para toda la ciudad! Elige bien: ¿pasado o participio?" }],
          quiz: { pool: "mixAll", n: 14, mix: [["vs", 5], ["story", 2], ["listen", 2], ["type", 2], ["speak", 3]] },
          outro: [
            { who: "echo", en: "It worked! People are waking up all over the city!", es: "¡Funcionó! La gente está despertando en toda la ciudad..." },
            { who: "max", en: "But the lab is still sending the virus. We attack tonight.", es: "Pero el laboratorio sigue soltando el virus. Esta noche vamos a Laboratorios Hollow." },
          ],
        },
      ],
    },
    {
      id: "z6", title: "Laboratorios Hollow", zone: "lab",
      intro: [
        { bg: "hollow_lab", fx: ["fog", "rain"], actors: [{ id: "max", x: .3 }, { id: "player", x: .5 }, { id: "vera", x: .7 }], who: "max", en: "This is it. Hollow Labs.", es: "Es de noche. Frente a los Laboratorios Hollow, la nube verde sale por las chimeneas." },
        { bg: "hollow_lab", actors: [{ id: "vera", x: .55, fx: "bounce" }], who: "vera", en: "I worked with Hollow. He was my friend...", es: "La Dra. Vera baja la mirada: «Trabajé con Hollow. Era mi amigo... algo terrible le pasó.»" },
      ],
      missions: [
        {
          id: "z16", npc: "max", title: "El diario de Hollow", lesson: ["summary"],
          intro: [{ who: "max", en: "We found his diary. Read it carefully.", es: "Encontramos el diario del Dr. Hollow. Léelo con cuidado: ahí está la verdad." }],
          quiz: { pool: "mixAll", n: 12, mix: [["story", 4], ["vs", 3], ["neg", 2], ["question", 3]] },
          outro: [
            { who: "vera", en: "He made a mistake years ago and wanted to forget it.", es: "Hace años, un experimento de Hollow falló. Él quería olvidar ese error... y creó un virus para que TODOS olvidaran el pasado." },
          ],
        },
        {
          id: "z17", npc: "max", title: "El ejército olvidado", timed: 150,
          intro: [{ who: "max", en: "Hundreds of them! Cure them fast!", es: "¡Son cientos! Cúralos rápido para abrir paso hasta Hollow." }],
          quiz: { pool: "mixAll", n: 16, mix: [["cure", 6], ["type", 4], ["choose", 3], ["dictation", 3]] },
          outro: [{ who: "max", en: "The door is open. Finish this!", es: "La puerta está abierta. ¡Termina con esto!" }],
        },
        {
          id: "z18", npc: "vera", title: "Dr. Hollow", boss: true, final: true,
          intro: [
            { who: "hollow", en: "Why remember the past? The past only hurts!", es: "«¿Para qué recordar el pasado? ¡El pasado solo duele!»" },
            { who: "vera", en: "No! We learn from the past. Cure him!", es: "«¡No! Del pasado aprendemos.» ¡Usa todo lo que sabes para curarlo!" },
          ],
          quiz: { pool: "mixAll", n: 18, hearts: 3, boss: "hollow", mix: [["cure", 4], ["vs", 3], ["neg", 2], ["question", 2], ["perfect", 2], ["waswere", 2], ["type", 3]] },
          outro: [
            { who: "hollow", en: "I made a mistake... and I have learned from it.", es: "«Cometí un error... y he aprendido de él.»" },
          ],
          after: "epilogue",
        },
      ],
    },
  ],
  epilogue: [
    { bg: "hollow_lab", fx: ["sparkles"], actors: [{ id: "hollow", x: .6 }, { id: "player", x: .35 }], who: "hollow", en: "I remember everything now. I am sorry.", es: "La luz de la Linterna llena el laboratorio. El Dr. Hollow recuerda todo: «Lo siento mucho.»" },
    { bg: "radio", fx: ["sparkles"], actors: [{ id: "echo", x: .5, fx: "bounce" }], who: "echo", en: "Brightville, wake up! The past is back!", es: "DJ Echo transmite la cura una última vez: «¡Despierta, Brightville! ¡El pasado volvió!»" },
    { bg: "city_day", fx: ["confetti"], actors: [{ id: "mia", x: .2, fx: "bounce" }, { id: "max", x: .4 }, { id: "player", x: .55 }, { id: "vera", x: .7 }, { id: "grimm", x: .87 }], who: "mia", en: "Yesterday we saved the city!", es: "La gente vuelve a contar sus historias. Mia grita feliz: «¡Ayer salvamos la ciudad!»" },
    { bg: "city_day", fx: ["portal"], actors: [{ id: "tico", x: .5, fx: "bounce" }], who: "tico", en: "Hello! I am TICO. I need your help in another time!", es: "De repente, un portal se abre en la plaza y sale un pequeño robot: «¡Hola! Soy TICO. ¡Necesito tu ayuda en otra época!» (Continúa en el mundo de la Máquina del Tiempo.)" },
  ],
};
