# CLAUDE.md — Asedio (repositorio Biithh/Jueguecito)

## Contexto del proyecto

### Qué es el juego
**Asedio** es un juego de acción de navegador hecho con HTML5 Canvas 2D y JavaScript puro, sin frameworks ni
compilación. Es un *survivor* con oleadas: eliges un personaje y aguantas oleadas de mobs que te rodean, con un
jefe cada 5 oleadas. Mientras juegas subes de nivel, eliges mejoras y cargas la ulti.

- Hay **121 personajes jugables**, casi todos inspirados en personajes conocidos (anime, videojuegos, cómics,
  series) pero con **nombres propios en español**: «Cadena» es Scorpion, «Guerrero Ki» es Goku, etc. Ver la tabla
  más abajo.
- Toda la interfaz y los textos están **en español**.
- Se puede jugar solo o **online con un amigo** mediante un código (PeerJS, P2P; necesita internet).
- Funciona en ordenador y en **móvil**: joystick, botones táctiles, autoapuntado y autodisparo.

**Controles (ordenador)**

| Tecla | Acción |
|---|---|
| WASD / flechas | Moverse |
| Ratón | Apuntar |
| Clic | Atacar |
| Clic derecho / Espacio | Habilidad |
| Q | Ulti |
| C | 2.ª habilidad (se consigue con una evolución) |
| R | Recargar |
| V | Elegir mejoras pendientes |
| E | Interactuar (base, puertas) |
| F | Rueda de emotes |
| G | Fusión con el compañero (online) |
| P | Autoapuntado |
| L | Autodisparo |
| M | Silenciar |
| Esc | Pausa / cerrar paneles |
| 1-9 y 0 | Elegir personaje en el vestuario |

**La base (lobby).** Es un mapa en el que caminas entre estaciones (`LOBBY` en `js/05-base.js`):
- «¡A la batalla!»: el portal para empezar partida.
- Personajes: el vestuario, por categorías tanque / daño / apoyo.
- Mesa de mapas: elegir mapa y modo.
- Ordenador: online.
- Ajustes, Vitrina de logros (logros y bestiario), Tablón de sinergias, Gachapón.
- Pedestal de ulti y Banco de mejoras.
- **Zona de pruebas**: una arena a la derecha de la base, abierta por su lado izquierdo, con muñecos quietos,
  muñecos que disparan y aliados heridos para probar curas.

Los caminos de la base **no se pueden cruzar** (lo pidió el usuario).

**Modos**: Normal, Jefe tras jefe, Horda infinita, Caos, Desafío diario y 🛠️ Laboratorio (solo modo developer).

**35 mapas** (`BIOMES` en `js/12-dibujo.js`), entre ellos: Bosque perdido, Planeta de arena, El Muro, Pueblo de
Halloween, Volcán, Ciudad, Tren en marcha, Barco en la tormenta, Colegio de magia, La Tierra de Ooo (castillos de
dulce, hielo y fuego, y la cueva de Marceline, en la que se puede entrar), Coliseo romano, Shibuya, Supermercado,
Planeta Namek, Mundo de cubos, Laberinto amarillo, Estación de combate…

**Progresión**
- **Monedas.** Se ganan jugando.
- **Gachapón.** Es la única forma de conseguir personajes. Se empieza con Recluta, Escopetera y Mago.
- **Mejoras al subir de nivel**, con 3 evoluciones únicas por personaje (mejora de habilidad, mejora de ulti y
  2.ª habilidad en la C) y una legendaria.
- **Sinergias** entre personajes cercanos y de personaje con mapa.
- **Logros** y **bestiario**.
- Exportar e importar la partida.

### Estilo visual
- **Vista cenital (desde arriba) en todo**: mapas, personajes y efectos. Nada de efectos pensados para vista
  lateral.
- Los personajes son **fichas redondas pequeñas**: cabeza con pelo, casco o cara, hombros y el arma en las manos,
  mirando hacia donde apuntan.
- Estilo común (`HEROES` en `js/14-aspecto.js`):
  - colores planos con **volumen** (brillo arriba a la izquierda y sombra abajo a la derecha);
  - contorno oscuro y sombra en el suelo;
  - un halo oscuro que separa al personaje del suelo.
- Los suelos son oscuros, con baldosas, carreteras, hierba o arena según el mapa, y decoración vista desde arriba.
- Efectos con muchas capas: destellos aditivos, ondas, partículas, temblor de pantalla.
- La referencia de calidad es el Rey Hielo: ver `NOTAS-REY-HIELO.md`.

---

### Cómo está organizado el código
No hay *build*. `index.html` carga **scripts clásicos** que comparten el **ámbito global**, en este orden:

```
01-nucleo  02-personajes  03-mejoras  04-estado  05-base  06-combate  07-ultis  08-personajes2  09-evoluciones
10-enemigos  11-bucle  12-dibujo  13-mapas  14-aspecto  16-animaciones  17-monumentos  18-jefes  sonidos/lista.js
19-voces  20-gacha  22-reyhielo  23-laboratorio  15-online (siempre el último)
```

| Archivo | Qué contiene |
|---|---|
| `index.html` | Estructura HTML: lienzo, paneles (`.overlay`), HUD de móvil, orden de los scripts |
| `css/estilo.css` | Estilos de todos los paneles (vestuario, gachapón, bestiario, laboratorio…) |
| `js/01-nucleo.js` | `ctx`, `TAU`, `clamp`, `rand`, `store()` (localStorage), reinicio de progreso (`SAVE_VER`), **sonidos sintetizados** (`sfx`, `tone`, `noiseBurst`) |
| `js/02-personajes.js` | `CHARS`: los datos de cada personaje (stats, habilidad, ulti, descripción, `passive` opcional) |
| `js/03-mejoras.js` | Mejoras genéricas, mejoras por personaje, legendarias, `ETYPES` (tipos de enemigo) y `BOSS_KINDS` |
| `js/04-estado.js` | `newGame`, `P`/`players`/`asP`/`withPlayer`, precios (`PRICES`, usados para la rareza), sinergias, modos, logros, vestuario (`buildMenu`, `showDetail`), monedas (`getCoins`/`setCoins`) |
| `js/05-base.js` | La base: estaciones (`LOBBY`), zona de pruebas (`ARENA`, `spawnDummies`), paneles, teclado, modo developer (`askDevPassword`), y utilidades muy usadas (`addText`, `burst`, `later`, `applyDot`, `stun`, `bulletOut`) |
| `js/06-combate.js` | Disparo y cuerpo a cuerpo (`shootGun`, `coneHit`), habilidades (`useAbility`), dibujo de ORGALORG |
| `js/07-ultis.js` | Las ultis (`useUlt`), `explosionAt` |
| `js/08-personajes2.js` | Mecánicas especiales de personajes, `moveSpeed`, `dmgBonus` |
| `js/09-evoluciones.js` | Evoluciones (`H.*`, ayudantes para crear efectos), 2.ª habilidad C, tick por personaje |
| `js/10-enemigos.js` | `onHit`, `damageEnemy`, `killEnemy`, `spawnEnemy`, oleadas, jefes (`startBoss`), experiencia |
| `js/11-bucle.js` | `update(dt)`: fases, jugadores, balas, **zonas** (bucle por zona), IA de enemigos (`enemyStep`) |
| `js/12-dibujo.js` | `BIOMES` (mapas), tamaño del mundo, paredes, obstáculos (`obstacleAt`, `losBlocked`, `pushOutWalls`) |
| `js/13-mapas.js` | Decoración de mapas, `drawZone` (dibujo de cada tipo de zona), `drawEnemy` |
| `js/14-aspecto.js` | `HEROES` (dibujo de cada personaje), `drawAvatar`, `drawPlayer`, `render()` (orden de capas) y HUD |
| `js/15-online.js` | Multijugador (PeerJS), instantáneas de red, predicción del invitado, `frame()` (bucle principal) y `window.__asedio` (ganchos de prueba) |
| `js/16-animaciones.js` | Animaciones de ataque, habilidad y ulti sincronizadas con el golpe (`ANIMS`, `withAnim`), manos en rayos, espadas del caos… |
| `js/17-monumentos.js` | Monumentos de Ooo (castillos, cueva) y semitransparencia de monumentos |
| `js/18-jefes.js` | Jefes nuevos, fases de jefe (66 % y 33 %), bestiario |
| `js/19-voces.js` | Voces originales en mp3 (`VOICES`, `voiceFor`, `playVoiceFile`) |
| `js/20-gacha.js` | Gachapón: tiradas, rarezas, fragmentos, máquina con físicas y cápsulas |
| `js/22-reyhielo.js` | Rey Hielo y **motor de efectos de hielo** (ver `NOTAS-REY-HIELO.md`) |
| `js/23-laboratorio.js` | Modo Laboratorio (panel para poner enemigos y jefes) |
| `sonidos/` | Voces mp3 + `lista.js` (`VOICE_FILES`: solo suenan los archivos listados aquí) + `LEEME.txt` |
| `referencia/` | GIF y momentos clave de la ulti del Rey Hielo (nivel de calidad buscado) |

**Sistemas compartidos**
- **Jugador actual.** `P` es «el jugador que actúa ahora». `withPlayer(Q, fn)` y `asP(Q, fn)` cambian `P`
  temporalmente. Todo el código de personaje usa `P`; `me` es el jugador local.
- **Listas de entidades** (globales):
  - `enemies`, `bullets`, `ebullets` (balas enemigas);
  - `zones` (efectos de área con `type`, que se actualizan en `11-bucle.js` y se dibujan en `drawZone`);
  - `particles`, `rings`, `bolts`, `texts`, `markers`;
  - `timers` (`later(t, fn)`), `allies`, `minions`, `slashes`.
- **Daño a enemigos**:
  - `damageEnemy(e, dmg)` hace daño sin efectos de golpe;
  - `onHit(e, …)` es un impacto directo (aplica pasivas «por golpe»);
  - `killEnemy(e)`;
  - estados: `e.stun`, `e.slow`, `e.frozen`, `e.dot` (fuego/veneno), `e.fcold` (cargas del Rey Hielo),
    `e.chill` (frío de Zane y Bajo Cero).
- **Efectos rápidos**: `burst`, `addText`, `rings.push`, `game.shake`, `game.flash`, `sfx(nombre)`. Los de hielo
  están en `22-reyhielo.js` (`iceShards`, `iceGlow`, `iceRing`…) y se pueden reutilizar.
- **Dibujo**: `render()` en `14-aspecto.js` define las capas: suelo → zonas → enemigos → jugadores → efectos
  aéreos → HUD. Cada personaje tiene `back`, `weapon`, `top` y `face` en `HEROES`.
- **Interfaz**: paneles HTML `.overlay` (`openPanel(id)` / `closePanel()`); el HUD se dibuja en el lienzo.
- **Guardado**: todo en `localStorage` con claves `asedio_*`:
  - `asedio_monedas`, `asedio_desbloqueados`, `asedio_frag`, `asedio_pity`;
  - `asedio_todos` (todos desbloqueados), `asedio_dev` (modo developer), `asedio_opciones`, `asedio_logros`…
- **Online**:
  - El anfitrión manda: simula todo y envía instantáneas. El invitado dibuja y predice su propio movimiento.
  - `pack()` solo envía números, textos y objetos planos, **no arrays ni lienzos**.
  - Los enemigos van comprimidos en `enemyDyn()`, con banderas por bits.
  - Los sonidos se reenvían porque `sfx` se graba en el anfitrión.
  - Los efectos puramente visuales conviene hacerlos **deterministas** (semilla + tiempo de la zona) para que los
    invitados los vean igual.

**Cosas delicadas que se rompen fácil**
- **Nombres globales repetidos.** Todo comparte ámbito. Una vez, una función `burst` duplicada rompió todas las
  partículas. Antes de añadir una función global, busca que el nombre no exista en `js/`.
- **Orden de los scripts.** Una función que se usa *al cargar* tiene que estar definida en un archivo anterior.
  `15-online.js` va el último. Las funciones de archivos posteriores solo se pueden usar en tiempo de ejecución.
- **`SAVE_VER` (`01-nucleo.js`).** Cambiarlo **borra el progreso de todos los jugadores** (monedas, personajes,
  logros). Está en `'3'`.
- **`sonidos/lista.js`.** Si un mp3 no está listado no suena. Si se lista un mp3 que no existe, da errores 404, que
  además rompían la prueba del online.
- **Los muñecos (`e.dummy`)** tienen su propio camino en `enemyStep` y `drawEnemy`: reciben efectos y vuelven a su
  sitio. Si añades un estado nuevo, contémplalo también ahí.
- **Coordenadas de la base**: la arena de pruebas está desplazada con `AR_DX` / `AR_DY`, y la base es más ancha
  que alta (`sizeW`).
- **Animaciones** (`16-animaciones.js`): el efecto de una habilidad o ulti se lanza **en el momento del golpe de
  la animación** (`withAnim`), no al pulsar.
- **Sincronía online**: lo que guardes como array en una zona no llega a los invitados.
- **Rendimiento**: evita crear degradados por partícula y por fotograma; usa sprites pre-dibujados (ver
  `NOTAS-REY-HIELO.md`, punto 4).

---

### Cómo se ejecuta, se prueba y se publica
- **Ejecutar**: abrir `index.html` en el navegador (funciona con `file://`) o servir la carpeta
  (`python3 -m http.server`). El online necesita internet por PeerJS.
- **Comprobar sintaxis** de todo antes de subir:
  ```bash
  for f in js/*.js; do node --check "$f" || echo "FALLA $f"; done
  ```
- **Probar de verdad.** No hay batería de tests en el repositorio; se prueba con scripts de Playwright fuera del
  repo:
  - Ganchos de prueba en `window.__asedio`: `newGame(i)`, `spawn(tipo, dx, dy)`, `useAbility()`, `useUlt()`,
    `startBoss()`, `withPlayer`, `dbg()`… También se puede llamar a cualquier función global.
  - `page.clock.install()` + `clock.runFor(ms)` dan tiempos exactos.
  - Captura del lienzo con `document.querySelector('canvas').toDataURL()`.
  - En `localStorage`, antes de cargar: `asedio_ver = '3'` (si no, se reinicia), `asedio_tuto = '1'` (sin
    tutorial) y `asedio_todos = '1'` (todos los personajes).
  - El online se prueba abriendo dos páginas (anfitrión e invitado) y comprobando que no hay errores en consola.
  - **Mira siempre capturas reales** del resultado antes de darlo por bueno.
- **Publicar**:
  - El juego se publica con **GitHub Pages** desde la raíz del repositorio (hay `.nojekyll`).
  - Dirección prevista: https://biithh.github.io/Jueguecito/
  - Hoy **la única rama en GitHub es `claude/nifty-keller-q02mxz`** y se trabaja directamente en ella. No hay
    `main`.
  - No se ha podido comprobar desde el entorno de Claude qué rama sirve Pages ni si está activado; hay que
    revisarlo en *Settings → Pages* del repositorio.
- **Git**:
  - Commits en español, describiendo los cambios.
  - Terminan con las dos líneas de atribución:
    ```
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
    Claude-Session: …
    ```
  - Se sube cada bloque terminado a la rama de trabajo.
  - No crear pull requests salvo que el usuario lo pida.

### Modo developer
- **Cómo se activa**: en el vestuario se pulsa la secuencia del código Konami (↑ ↑ ↓ ↓ ← → ← → B A Enter). En el
  móvil, se toca **7 veces seguidas el título del vestuario**. Sale una ventana que pide la contraseña
  **`Monlau2023`**.
- **Cómo está guardada la contraseña**: en el código solo hay su huella FNV-1a (`DEV_HASH` en `05-base.js`). No es
  seguridad real: alguien con conocimientos puede saltársela.
- **Qué activa** (`asedio_dev = '1'`):
  - todos los personajes desbloqueados;
  - **dinero infinito**: `getCoins()` devuelve 999 999 y `setCoins` no gasta nada, así que las monedas guardadas
    no se tocan;
  - el modo **🛠️ Laboratorio** en la Mesa de mapas.
- **Laboratorio** (`js/23-laboratorio.js`):
  - Sin oleadas.
  - Panel a la derecha para poner cualquier enemigo (×1, ×5 o ×10) o cualquier jefe.
  - Herramientas: inmortal, enemigos quietos (se ven los empujones y vuelven a su sitio), sin esperas + ulti,
    ulti llena, subir nivel, curar, borrar enemigos y volver a la base.
  - No da monedas ni logros.

---

### Personajes jugables (121)
Todos tienen ataque, habilidad (clic derecho), ulti (Q), animaciones sincronizadas, mejoras propias y 3
evoluciones (incluida una 2.ª habilidad C) más una mejora legendaria.

- «Inspirado en» es orientativo.
- La rareza decide su probabilidad en el gachapón; «Inicial» son los 3 con los que se empieza.
- La columna Voces indica qué huecos tienen mp3 original: `a` habilidad, `u` ulti, `k`/`kf` carga y disparo del
  Kamehameha.

| Personaje | id | Inspirado en | Rol | Rareza | Habilidad (clic dcho.) | Ulti (Q) | Voces | Notas |
|---|---|---|---|---|---|---|---|---|
| Recluta | `recluta` |  | Daño | Inicial | Barricada | Grieta | — |  |
| Escopetera | `escopetera` |  | Daño | Inicial | Embestida | Aliento de dragón | — |  |
| Mago | `mago` |  | Daño | Inicial | Tormenta arcana | Meteorito | — |  |
| Kaiju | `kaiju` |  | Tanque | Legendario | Rayo atómico | Explosión atómica | — |  |
| Rockera | `rockera` |  | Apoyo | Común | Solo de guitarra | Concierto final | — |  |
| Mono | `mono` |  | Daño | Común | Triple dardo | Bolas de pinchos | — |  |
| Sombra | `sombra` | Batman | Daño | Común | Bomba de humo | Noche cerrada | — |  |
| Tinta | `tinta` |  | Daño | Común | Cambiar disparo | Gran final | — |  |
| Centella | `centella` | Sonic | Daño | Común | Embestida cargada | Tornado | — |  |
| Caballerito | `caballerito` | Hollow Knight | Daño | Común | Alma vengativa | Danza de espadas | — |  |
| Espina | `espina` |  | Daño | Común | Trampa de pinchos | Lluvia de agujas | — |  |
| Chef | `chef` |  | Apoyo | Común | Sartenazo | Gran banquete | — |  |
| Forjadora | `forjadora` |  | Apoyo | Raro | Crear objeto | Martillo gigante | — |  |
| Titán | `titan` |  | Daño | Épico | Picado | Puñetazo devastador | — |  |
| Jardinero | `jardinero` |  | Apoyo | Común | Silbato | Ejército de brotes | — |  |
| Cazador | `cazador` |  | Daño | Común | Red | Modo cacería | — |  |
| Acechador | `acechador` | Depredador | Daño | Común | Sigilo | Sangre ácida | — |  |
| Guerrero Ki | `guerrero` | Goku | Daño | Épico | Onda de energía | Esfera colosal | guerrero:k guerrero:kf | Voces «kame… hame…» al cargar y «HA» al disparar |
| Prodigio | `prodigio` | Deku | Daño | Común | Golpe al 100 % | Golpe definitivo | — |  |
| Boxeador | `boxeador` | Itadori | Daño | Raro | Destello oscuro | Forma maldita | boxeador:a | Voz «Kokusen» en el Destello oscuro |
| Explorador | `explorador` | Link | Daño | Común | Giro de espada | Lluvia de flechas | — |  |
| Shinobi | `shinobi` | Naruto | Daño | Común | Clones | Esfera de viento | — |  |
| Tronador | `tronador` | Thor | Daño | Raro | Rayo del trueno | Tormenta divina | — |  |
| Armadura | `armadura` | Iron Man | Daño | Raro | Micromisiles | Rayo de energía | — |  |
| Elástico | `elastico` | Luffy | Daño | Común | Ráfaga elástica | Puño gigante | — |  |
| Motosierra | `motosierra` |  | Tanque | Común | Peonza | Frenesí | — |  |
| Cadena | `cadena` | Scorpion | Daño | Común | Lanza con cadena | Aliento de fuego | cadena:a | C = teletransporte a donde apuntas; voz «Get over here» recortada |
| Escarcha | `escarcha` |  | Daño | Común | Zona helada | Era glacial | — |  |
| Hechicero | `hechicero` | Doctor Strange | Apoyo | Común | Portal | Tiempo detenido | — |  |
| Mercenario | `mercenario` | Deadpool | Daño | Común | Cambiar arma | Regeneración | — |  |
| Velocista | `velocista` |  | Daño | Común | Parpadeo | Rebobinar | — |  |
| Paladín | `paladin` | Reinhardt | Tanque | Raro | Escudo de barrera | Golpe sísmico | paladin:u |  |
| Tahúr | `tahur` |  | Daño | Común | Tragaperras | Máquina dorada | — |  |
| Pilota | `pilota` |  | Tanque | Raro | Propulsores | Autodestrucción | — |  |
| Mancha | `mancha` |  | Daño | Raro | Bucear | Tormenta de pintura | — |  |
| Tirano | `tirano` |  | Daño | Raro | Espada giratoria | Agarre oscuro | — |  |
| Lobo | `lobo` |  | Daño | Raro | Aullido | Luna llena | — |  |
| Demonio | `demonio` |  | Daño | Raro | Círculo infernal | Infierno | — |  |
| Topo | `topo` |  | Daño | Raro | Excavar | Terremoto | — |  |
| Paragón | `paragon` | Superman | Tanque | Épico | Visión térmica | Vuelo supersónico | — |  |
| Arácnido | `aracnido` | Spider-Man | Daño | Raro | Balanceo | Red gigante | — |  |
| Psíquico | `psiquico` | Mob | Daño | Raro | Telequinesis | Al 100 % | — |  |
| Embaucador | `embaucador` | Reigen | Apoyo | Común | Labia | Reigen al 100 % | — |  |
| Cibernético | `cibernetico` |  | Daño | Raro | Implante | Sobrecarga | — |  |
| Visor | `visor` |  | Daño | Raro | Rebote óptico | Ráfaga total | — |  |
| Triple-T | `triplet` |  | Daño | Común | Tambor | ¡Despierta! | — |  |
| Científico | `cientifico` |  | Daño | Raro | Portal | Dimensión verde | — |  |
| Voltio | `voltio` |  | Daño | Raro | Hoja metálica | Megacarga | — |  |
| Giro | `giro` |  | Daño | Raro | Órbita | Rotación infinita | — |  |
| Saltarín | `saltarin` | Mario | Daño | Raro | Salto aplastante | Superestrella | saltarin:a | Voz «Yahoo» al saltar |
| Glotón | `gloton` |  | Daño | Raro | Aspirar | Gran banquete | — |  |
| Cazadora | `cazadora` |  | Daño | Raro | Esfera | Lluvia de misiles | — |  |
| Segador | `segador` | Reaper | Daño | Épico | Siega | Cosecha | segador:u |  |
| Ánima | `anima` |  | Daño | Épico | Ráfaga | Tiempo parado | — |  |
| Infinito | `infinito` | Gojo | Daño | Épico | Azul | Vacío sin límites | infinito:u | Voz «Ryōiki tenkai» en la ulti |
| Respiro | `respiro` | Tanjiro | Daño | Raro | Danza del agua | Dragón de agua | — |  |
| Capitán | `capitan` | Eren | Daño | Raro | Ganchos | Titán de ataque | — |  |
| Verdugo | `verdugo` |  | Daño | Épico | Motosierra | Furia | — |  |
| Huesitos | `huesos` | Sans | Daño | Raro | Huesos del suelo | Mal rato | — |  |
| Karateka | `karateka` | Ryu | Daño | Raro | Técnicas | Onda definitiva | karateka:a | Voz «Hadouken» solo al lanzar la bola |
| Minero | `minero` | Steve (Minecraft) | Daño | Raro | Construir | Fortaleza y TNT | — |  |
| Taladro | `taladro` | Simon (Gurren Lagann) | Daño | Épico | Perforación | Taladro definitivo | — |  |
| Caos | `caos` |  | Daño | Raro | Control del caos | Explosión del caos | — |  |
| Ñam | `come` | Pac-Man | Daño | Raro | Ñam ñam | Superpastilla | — |  |
| Remolino | `remolino` | Crash | Daño | Raro | Caja de TNT | Supertornado | — |  |
| Espartano | `espartano` | Kratos | Tanque | Épico | Lanzar / llamar el hacha | Furia espartana | — |  |
| Hermano | `hermano` | Todo | Daño | Épico | Palmada | Mejor amigo | — |  |
| Cazaespectros | `cazaespectros` |  | Apoyo | Raro | Trampa | Cruzar los rayos | — |  |
| Coloso | `coloso` | Gigante de Hierro | Tanque | Legendario | Pisotón | Máquina de guerra | — |  |
| Conejo | `conejo` |  | Daño | Raro | Túnel | Lluvia de yunques | — |  |
| Aventurero | `aventurero` | Finn | Daño | Raro | Salto heroico | Espada de hierba | — |  |
| Perro mágico | `perrito` | Jake | Daño | Raro | Brazo largo | Perro gigante | — |  |
| Gema | `gema` |  | Apoyo | Raro | Burbuja | Burbuja gigante | — |  |
| Arrendajo | `arrendajo` | Mordecai | Daño | Raro | Carrito de golf | ¡Ooooh! | — |  |
| Mapache | `mapache` | Rigby | Daño | Raro | Puñetazo de la muerte | Nube de pelea | — |  |
| Omnichico | `omni` | Ben 10 | Daño | Legendario | Transformarse | Alien X | — | Cambia de alien; ulti Alien X |
| Garras | `garras` | Lobezno | Tanque | Épico | Embestida | Frenesí | — |  |
| Rayo | `rayo` | Rayo McQueen | Daño | Raro | Turbo | Velocidad de campeón | — |  |
| Esponja | `esponja` | Bob Esponja | Daño | Raro | ¡Kárate! | Pompas gigantes | — |  |
| Bestia verde | `verde` | Hulk | Tanque | Legendario | Gran salto | Aplauso de trueno | — |  |
| Furia nocturna | `furia` | Desdentao | Daño | Épico | Vuelo | Picado nocturno | — |  |
| Lord Sonrisa | `sonrisa` | Lord Verity | Daño | Épico | Súbditos | Forma verdadera | — |  |
| Caballaura | `aura` | Aura Farmer | Daño | Épico | Pose épica | Aura infinita | — |  |
| Tusk | `tusk` | Johnny (Tusk) | Daño | Legendario | Ráfaga de uñas / Agujero | Rotación dorada / infinita | — |  |
| Gyro | `gyro` | Gyro | Daño | Épico | Ondas de rotación | Ball Breaker | — |  |
| Speed Blaster | `blaster` | Speed Blaster | Daño | Legendario | Blitz | Overdrive | — |  |
| Proyector | `proyector` | Naoya | Daño | Legendario | Proyección | Palacio de los fotogramas | — | Dominio y fotogramas con clic derecho mantenido |
| Impostor | `impostor` | Among Us | Daño | Raro | Rejillas | Sabotaje | — |  |
| Isaac | `isaac` | Isaac | Daño | Raro | Bomba | ¡Mamá! | — |  |
| Thanos | `thanos` | Thanos | Tanque | Legendario | Poder de la gema | Chasquido | — | Recoge gemas repartidas por los mapas |
| Ángel | `angel` | Mercy | Apoyo | Épico | Ángel de la guarda | Valquiria | angel:u |  |
| Médico | `medico` | Médico (TF2) | Apoyo | Épico | Sierra de huesos | Supercarga | — |  |
| Ingeniero | `ingeniero` | Ingeniero (TF2) | Apoyo | Épico | Construir | Mini-centinelas | — |  |
| Lúcio | `ritmo` | Lúcio | Apoyo | Épico | Cambiar canción | ¡Barrera de sonido! | ritmo:u |  |
| Brigitte | `escudera` | Brigitte | Apoyo | Épico | Golpe de escudo | ¡Reagrupaos! | — |  |
| Bola Demoledora | `bola` | Hammond | Tanque | Legendario | Rodar | Campo de minas | — |  |
| Capitán Estrella | `estrella` | Capitán América | Tanque | Legendario | Lanzar escudo | ¡Vengadores, unidos! | estrella:u | Voz «Avengers… assemble!» (Marvel Rivals) |
| Gólem | `golem` |  | Tanque | Épico | Pisotón | Muerte del gólem | — |  |
| Mecha-Kaiju | `mechakaiju` |  | Tanque | Legendario | Escudo hexagonal | Rayo de plasma | — |  |
| Bajo Cero | `glacial` | Sub-Zero | Daño | Épico | Clon de hielo | Ventisca | — |  |
| Subaru | `subaru` | Subaru | Daño | Épico | Regreso por muerte | Shamak | — |  |
| Enten | `enten` |  | Daño | Legendario | Enten: Pez dorado | Enten: Espejo carmesí | — |  |
| Claude | `claude` | Claude | Apoyo | Épico | Usar herramientas | Pensamiento extendido | — |  |
| ChatGPT | `chatgpt` | ChatGPT | Daño | Épico | Alucinación | Modo voz | — |  |
| Duo | `duo` | Duolingo | Daño | Raro | ¡Es hora de tu lección! | Duo furioso | — |  |
| Vegeta | `vegeta` | Vegeta | Daño | Legendario | Big Bang Attack | Final Flash | vegeta:a vegeta:u | Voces Big Bang Attack y Final Flash |
| Mechamaru | `mecamaru` | Mechamaru | Apoyo | Legendario | Llamar robot | Modo absoluto | — |  |
| Broly | `broly` | Broly | Tanque | Legendario | Embestida | Súper saiyan legendario | — |  |
| Balatro Balatrez | `balatro` | Balatro | Daño | Épico | Jugar mano | Escalera real | — |  |
| Madeline | `madeline` | Madeline (Celeste) | Daño | Raro | Impulso | Badeline | — |  |
| Hatsune Miku | `miku` | Hatsune Miku | Apoyo | Épico | Puerro giratorio | Concierto holográfico | — |  |
| Peacemaker | `peacemaker` | Peacemaker | Daño | Épico | Casco sónico | Eagly | — |  |
| Kai | `kai` | Kai | Daño | Raro | Estela de fuego | Spinjitzu de fuego | — |  |
| Cole | `cole` | Cole | Tanque | Raro | Terremoto | Spinjitzu de tierra | — |  |
| Jay | `jay` | Jay | Daño | Raro | Nunchakus del rayo | Spinjitzu del rayo | — |  |
| Zane | `zane` | Zane | Daño | Raro | Lluvia de shurikens | Spinjitzu de hielo | — |  |
| Rey Hielo | `reyhielo` | Rey Hielo | Daño | Épico | Prisión de hielo | Tormenta de Rabia Helada | — | **Referencia de calidad** (ver NOTAS-REY-HIELO.md): pasiva «Frío acumulado» y ulti rehecha |
| Gunter | `gunter` | Gunter | Daño | Raro | Huevo | ORGALORG | — | Ulti ORGALORG redibujado (volumen, cuernos, aura cósmica) |
| El Lich | `lich` | El Lich | Daño | Legendario | Pozo de poder | Caed | — | Pozo de la habilidad = suelo en llamas verdes |
| Tron | `tron` | Tron | Daño | Épico | Desresolución | Moto de luz | — | Ulti: moto que va sola hacia el ratón, sin ataque básico, pared de luz continua |
| Dio | `dio` | Dio | Daño | Legendario | Cuchillos | ¡ZA WARUDO! | — |  |

---

### Decisiones tomadas y preferencias del usuario
**Forma de trabajar**
- Responder siempre **en español**. Textos del juego en español.
- Cuando el usuario pide algo grande, **explicar brevemente el plan y empezar** sin esperar confirmación. Para
  ideas abiertas («¿qué añadirías?»), dar opinión y, si sirve, una **imagen de cómo quedaría** antes de hacerlo.
- **Si no sabes qué poner, pregunta y no pongas nada.** No inventar contenido que no se ha pedido.
- **Ser muy autocrítico.** El usuario no quiere «que funcione», quiere calidad de juego comercial. Para efectos
  importantes, trabajar **por rondas** con capturas, GIFs y notas del 1 al 10 (método en `NOTAS-REY-HIELO.md`,
  punto 6). Decir claramente lo que no se ha podido mejorar.
- Probar todo en el juego real con capturas antes de entregarlo, y enseñar capturas o GIFs al terminar.
- Subir los cambios al terminar cada bloque.

**Visual y jugabilidad**
- Vista cenital en todo, con efectos que se lean bien a escala pequeña.
- Las animaciones tienen que **encajar con el momento del golpe**. El arma que se ve en la mano es la que golpea.
  Los brazos y manos tienen el color de piel o de traje de cada personaje.
- El usuario rechaza lo «cutre»: efectos planos, círculos grises, cosas que aparecen o desaparecen de golpe y
  efectos sin fuerza.
- **Retratos de cara en el vestuario: rechazados** («no se parece ninguno»). Se quedan las fichas vistas desde
  arriba. No volver a intentarlo salvo que lo pida.
- Los monumentos de Ooo tapan, pero se vuelven **semitransparentes** cuando hay un jugador detrás.
- Jefes con 3 fases; bestiario con descripciones y puntos débiles.

**Gachapón y economía**
- Los personajes **no se compran**: solo salen del gachapón. Se empieza con Recluta, Escopetera y Mago.
- Precios de las tiradas:

  | Tirada | Precio | Descuento |
  |---|---|---|
  | ×1 | 600 | — |
  | ×5 | 2700 | 10 % |
  | ×10 | 4800 | 20 % |

- Rarezas, sacadas de los antiguos precios de tienda:

  | Rareza | Probabilidad | Fragmentos si sale repetido | Fragmentos para canjearlo |
  |---|---|---|---|
  | Común | 55 % | 10 | 60 |
  | Raro | 30 % | 25 | 150 |
  | Épico | 12 % | 60 | 350 |
  | Legendario | 3 % | 150 | 900 |

  Hay legendario asegurado a las 60 tiradas.
- Animación: las bolas de la cúpula rebotan rápido contra el cristal (solo algunas chocan entre sí), las cápsulas
  salen rodando y se abren **tocándolas una a una** o con «Revelar todo».
- Las skins quedaron como posible idea futura; no hay nada hecho.
- Se reinició el progreso de todos (`SAVE_VER = '3'`) para estrenar el gachapón.

**Voces y sonido**
- La voz sintetizada del navegador (TTS) **sonaba mal y está desactivada**. Solo suenan **clips originales**
  aprobados por el usuario.
- Antes de añadir voces, **buscarlas y pasárselas por el chat para que las revise**. Solo se añaden las que
  aprueba.
- Requisitos de las voces:
  - cortas, que digan **solo la frase**;
  - sin música ni ruido de fondo;
  - sin cortarse ni ir lentas;
  - con buena calidad.
- Se recortan los silencios, se iguala el volumen y se reproducen al 45 % del volumen general.
- Voces actuales:
  - Cadena: «Get over here», recortada al final porque petardeaba.
  - Guerrero Ki: «kame… hame…» y «HA».
  - Vegeta: Big Bang Attack y Final Flash.
  - Infinito: «Ryōiki tenkai».
  - Boxeador: «Kokusen».
  - Karateka: «Hadouken», **solo al lanzar la bola**.
  - Saltarín: «Yahoo».
  - Capitán Estrella: «Avengers… assemble!».
  - Ángel, Lúcio, Paladín y Segador: frases de Overwatch.
- Cuidado al procesar audio: no usar `afade` con duración 0, porque deja el clip en silencio.

**Base y mapas**
- Los caminos de la base no se cruzan.
- La zona de pruebas sale por la derecha de la base, abierta por la izquierda.
- Los muñecos de pruebas reciben todos los efectos (empuje, hielo, fuego, aturdir) y luego vuelven a su sitio.

**Otros ajustes pedidos**
- Cadena: la C es un teletransporte a donde apuntas.
- Tron: en la moto no hay ataque básico, avanza sola hacia el ratón y deja una pared de luz continua.
- Lich: el pozo es suelo en llamas verdes.
- Gunter: ORGALORG con mejor dibujo.
- Rey Hielo: ver `NOTAS-REY-HIELO.md`.

---

### Pendiente y problemas conocidos
- **Rendimiento real sin medir**: la ulti del Rey Hielo y los efectos de hielo se han medido solo en un
  navegador sin tarjeta gráfica. Allí, con 80 mobs, el fotograma pasa de 28 ms a ~53 ms en el pico. Falta
  comprobarlo en un ordenador real y en un móvil.
- **GitHub Pages**: confirmar qué rama se publica. Solo existe `claude/nifty-keller-q02mxz`.
- En el online, los rayos de la ulti del Rey Hielo caen en puntos repetibles de la zona en el invitado, no
  exactamente encima de cada mob como en el anfitrión.
- Si un mob muere congelado en el online, el invitado no ve explotar el cubo; el anfitrión sí.
- La contraseña del modo developer se puede saltar mirando el código (es solo una huella en el cliente).
- Ideas propuestas y no hechas, a la espera de que el usuario elija:
  - misiones diarias y semanales (hay boceto);
  - maestría de personaje;
  - skins en el gachapón;
  - eventos en mitad de partida;
  - ultis combinadas de pareja;
  - tabla de récords.
- Más voces: el usuario rechazó los candidatos de Dio, Hulk, Thanos, Naruto, Kratos y algunos de Gojo y Mario
  (música de fondo, lentos o con frases de más). Se podría buscar más adelante con las mismas reglas.
