# Verb Quest (v13)

Juego web para aprender **verbos regulares e irregulares en inglés**, con cuentas de jugador, progreso guardado en base de datos y ranking.

- **Frontend:** HTML + JavaScript (2D en canvas, sin instalar nada extra).
- **Backend:** Node.js + Express.
- **Base de datos:** MongoDB (con Mongoose). Si no configuras MongoDB, se usa un archivo local `data/db.json` para poder probar enseguida.

## Dos mundos

| Mundo | Historia | Misiones |
|---|---|---|
| ⏳ **La Máquina del Tiempo** | TICO y el Núcleo Crono: recupera 4 cristales en Piratas, Egipto, Edad Media y el Futuro | 25 |
| 🧟 **Ciudad Z: El Virus del Olvido** | Un virus borró el pasado de los verbos. Cura a los Olvidados con la Linterna de la Memoria | 18 |

Cada misión la da un personaje (NPC). Antes de la misión hay una **lección animada** (14 lecciones: qué es un verbo, el pasado, +ed, ortografía, pronunciación de -ed, irregulares, familias, didn't, Did...?, las 3 formas, have/has + participio, pasado vs participio, was/were y resumen). Las preguntas cubren las 4 habilidades: lectura, escritura, escucha y habla (micrófono en Chrome/Edge).

## Novedades de la v13 (aspecto más profesional)

- **Pantalla de inicio nueva:** escena animada con el portal del tiempo y TICO a un lado y Ciudad Z de noche con los Olvidados al otro; tarjeta de cristal con logo brillante.
- **Elegir mundo:** tarjetas animadas (portal girando, niebla, zombis caminando), botón "Jugar ▶" y barra de progreso con brillo.
- **Transiciones suaves** entre pantallas, al entrar al mapa, en menús y avisos.
- **Diálogos e historias:** el texto en inglés aparece letra por letra (clic para mostrarlo completo), barras de cine en las historias y los personajes ya no quedan tapados por el texto.
- **HUD y ventanas** con estilo de cristal, sombras y bordes más finos.
- **Enemigos menos insistentes:** te ven solo de cerca, muestran "?" antes de perseguirte, se cansan a los ~3 segundos y descansan un rato. Después de un desafío te dejan en paz más tiempo.

## Novedades de la v12 (rendimiento y errores)

- **Más fluido:** el mapa solo dibuja lo que se ve en pantalla, la oscuridad de la noche se pinta a menor resolución, la niebla y las sombras de nubes se reutilizan en vez de recalcularse, y los colores se recuerdan. En Ciudad Z el tiempo de dibujo bajó de ~10 ms a ~3 ms por cuadro.
- **Calidad gráfica automática:** si el computador va lento, el juego baja la calidad solo. También se puede elegir en ⚙️ Ajustes → Calidad gráfica (Alta, Media, Baja).
- Salir de una casa en Ciudad Z ya no se congela un momento (el suelo de la ciudad se guarda).
- Con un menú abierto (Ajustes, Diario...), la tecla E ya no habla con el personaje que está detrás.
- Si cambias de ventana mientras caminas, el personaje ya no sigue caminando solo.
- Al salir de una pregunta de zombi antes de tiempo, la animación del zombi ya no queda funcionando escondida (gastaba memoria).
- Si un desafío en la calle falla, el juego ya no queda congelado.
- La lluvia y la nieve van a la misma velocidad en cualquier pantalla (60 Hz, 120 Hz o PC lento).
- El progreso se guarda siempre en la carpeta del juego (aunque abras la terminal en otra carpeta) y no se pierde al cerrar con Ctrl+C. Si `data/db.json` se daña, el juego guarda una copia y sigue funcionando.

## Novedades de la v10

- Arreglado: en algunos computadores el juego mostraba solo el suelo (sin personaje, edificios ni autos). Era un fallo en el primer cuadro de animación, y además el navegador guardaba los archivos viejos por una hora.
- Ahora el navegador siempre carga la versión nueva, y si algo falla el juego sigue andando y muestra un cuadro rojo con el error para enviarlo.

## Novedades de la v9

- **Gráficos nuevos:** suelo con texturas (pasto, arena, tierra, adoquín, asfalto), agua con orillas, espuma y reflejos, calles con líneas, cruces peatonales y alcantarillas.
- **Ciudad Z rediseñada:** cuadras con calles, escuela, gimnasio, biblioteca, hospital, farmacia, mercado, casas, radio, policía y refugio, cada uno con su fachada, techo, ventanas y letrero. Parques con juegos, fuente, estanque, bancas, faroles y setos; cementerio con reja; estacionamientos.
- **Autos:** sedanes, camionetas, furgonetas, taxi, bus, ambulancia y patrulla; muchos están dañados u oxidados y algunos quemados y humeando. **Tres se pueden conducir** (y una nave flotante en el Futuro): acércate y pulsa **E**. Con el auto aturdes zombis.
- **Colisiones y espacio:** cada edificio, auto, árbol y objeto tiene su espacio y no se encima con otros; nada tapa puertas ni fachadas.
- Pirámide, templo y castillo redibujados con antorchas y banderas; casas de cada época con su propio estilo.

## Novedades de la v8

- **Todo desbloqueado:** cualquier misión, lección o época se puede jugar en cualquier orden sin romper la historia.
- **Cielo vivo:** día, atardecer y noche (un día dura 8 minutos), estaciones (primavera, verano, otoño, invierno) y clima: lluvia, tormenta con rayos, nieve, niebla, viento y arena en Egipto. Se puede fijar en Ajustes.
- **30 edificios con interior** (casas, escuela, hospital, taberna, castillo, tumba, laboratorio...). Algunos necesitan una llave que encuentras en otro lugar.
- **Mochila (tecla I):** 10 comidas con poderes (Rapidez, Fuerza, Escudo, Visión, Calma, Suerte, Sigilo, Explosión, Salud y Pista 50/50), 8 armas y 5 llaves.
- **Combate (tecla F):** aturde zombis y piratas con puños, rama, bate, sartén, espada, tirachinas, linterna o láser. Con un enemigo aturdido, pulsa E para curarlo con la misión.
- Personajes y jefes redibujados con más detalle; animales en cada época.

## Cómo ejecutarlo en tu computadora

1. Instala **Node.js 18 o más nuevo**: https://nodejs.org
2. Abre una terminal en esta carpeta (`juego-v12`) y ejecuta:
   ```
   npm install
   npm start
   ```
3. Abre **http://localhost:3011** en Chrome o Edge.

Así ya funciona (guarda en `data/db.json`).

### Usar MongoDB

1. Crea una base de datos gratis en **MongoDB Atlas** (https://www.mongodb.com/atlas) o instala MongoDB Community en tu PC.
2. Copia `.env.example` como `.env` y pega tu conexión en `MONGODB_URI`. Escribe también un texto largo cualquiera en `JWT_SECRET`.
3. Ejecuta `npm start`. En la terminal debe decir `Base de datos: mongodb`.

## Controles

- Moverse: **WASD** / flechas, o clic en el mapa. En celular: desliza el dedo en la parte izquierda.
- Hablar con un personaje: **E** (o tocarlo). Sigue la **flecha amarilla** y el **!** sobre la cabeza.
- **E**: entrar a edificios, abrir cofres, cajones o neveras, y subir o bajar de un auto (al conducir: WASD / flechas).
- **F**: atacar / aturdir. **I**: mochila (comer, equipar armas, ver llaves).
- En una misión puedes usar 🍯 miel (quita 2 respuestas malas) y 🍎 manzana (+1 vida).
- **J**: Diario (misiones, lecciones, diccionario de verbos, habilidades).

## Estructura

```
server/        index.js (rutas y login), db.js (MongoDB o archivo), game.js (XP, estrellas, racha)
public/js/data items.js (comidas, armas, llaves), interiors.js (edificios), verbs.js (diccionario), lessons.js, story-time.js, story-zombie.js, catalog.js
public/js      main.js (pantallas), world.js (mapa 2D), maps.js, questions.js, mission.js,
               lesson.js, cutscene.js, env.js (cielo, estaciones, clima), props.js (objetos y animales),
               ground.js (suelo y agua), buildings.js (edificios y monumentos), vehicles.js (autos), cityprops.js (parques y calle),
               footprint.js (colisiones), gfx.js (personajes y fondos), audio.js (voz y sonido)
```

Para cambiar textos de la historia o agregar misiones edita `story-time.js` / `story-zombie.js`. Para agregar verbos, `verbs.js`.

## API

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/me`, `PATCH /api/me`
- `POST /api/progress/mission` (el servidor valida la misión y calcula XP y estrellas)
- `POST /api/inventory/loot|use|equip` (el servidor sortea el botín, revisa llaves y guarda la mochila)
- `POST /api/progress/street`, `POST /api/progress/seen`
- `GET /api/ranking?world=all|time|zombie`
