# Normas permanentes de la alfa

Valen para todo lo que se haga en `alfa/`. Si hay un encargo activo (`alfa/ENCARGO.md`), manda el encargo.

**Cuenta o sesión nueva**: empezar por `alfa/TRASPASO.md` (qué se está haciendo, qué toca y cómo se usan las herramientas de `alfa/herramientas/`).

## Listón visual
- **Meta**: calidad de juego comercial actual **sin dejar de parecer Asedio**: volumen, siluetas claras, animación con peso y anticipación, impactos que se notan y lectura inmediata en pantalla pequeña.
- **Identidad**: vista desde arriba, proporciones, paleta, ambiente de cada mapa y tono actuales. No imitar personajes, contornos, colores, interfaz ni efectos de otro juego. Si una mejora hace que parezca otro juego, se descarta.
- **Suelo mínimo**: lo mejor que ya tenga la alfa del mismo tipo (personaje con personajes, ulti con ultis, menú con menús), elegido mirando el juego y no por su nota. Lo nuevo lo iguala o lo supera.
- **Comparar** siempre antes, después y esa pieza, a tamaño real de partida.
- **Notas**: 9-10 = un jugador lo creería de un juego comercial actual, y aguanta a velocidad real, a cámara lenta y sin destellos. 7-8 = bien hecho pero corriente. 6 o menos = rígido, plano o confuso. Cada nota lleva al menos dos puntos débiles.

## Forma de trabajar
- Independiente: no pedir permiso entre tareas. Ante la duda, la opción más coherente y más fácil de deshacer; se anota y se sigue.
- Como máximo **dos agentes a la vez**; investigan y prueban, no editan el juego.
- Comprobar siempre **en el juego real**, con capturas o grabaciones; no juzgar por el código. Mirar hojas pequeñas y recortes.
- Decir qué está verificado, qué falla y qué queda pendiente. Lo no probado no está superado.
- **Un commit por apartado**, en español, con el juego funcionando. El progreso va en `alfa/PROGRESO.md`.
- No tocar `beta/` ni lo que haga la otra persona en ella.

## Calidad de lo que se entrega
- Bajar hasta la última parte: cada habilidad tiene inicio, efecto, impacto, reacción del enemigo y final. Si una parte está floja, el conjunto no está terminado.
- Cada personaje tiene identidad propia. Nada de reciclar efectos de otro cambiándoles el color.
- El arma que se ve en la mano es la que golpea; el efecto sale de la mano o de la punta, en el momento del golpe.
- Lo que se ve coincide con la zona real donde hace daño. Enemigos, jugador, compañero e interfaz se ven siempre.
- Nada aparece ni desaparece de golpe. Usar las ayudas de efectos que ya existen (`150-efectos.js` y siguientes).
- Fluido en el peor caso (varios jugadores, muchos enemigos), en móvil y con efectos en «bajo». Medir antes y después.
- Probar también en tamaño de móvil, vertical y apaisado, y como invitado en línea.

## Mapas y movimiento
- Lo que parece un hueco se puede cruzar con radio 16 y 26. Un adorno pequeño no frena.
- Antes de quitar un objeto: ajustar su colisión, moverlo o hacerlo apartable. Quitar es el último recurso.
- Choques (`js/163-choques.js`): lo que empuje al jugador con velocidad usa `mueveCuerpo(o, dx, dy)`; un parpadeo pregunta antes a `chqRecula`; para poner algo en el mapa, `sitioLibre(x, y, r)`. Los saltos con `P.jump`, `P.zip`… se asientan solos al caer. Pruebas: `node alfa/pruebas/choques.js --mapa <mapa>` y `plantel.js`.
- Los datos de colisión salen de `alfa/arte/`: se corrige el guion, no el archivo generado.

## Lo que no se toca sin motivo
- **Equilibrio**: cambios de daño, recarga, vida o reglas solo con pruebas que demuestren que hacen falta, en commit aparte y apuntando valor anterior, nuevo, motivo y prueba.
- **Guardado** `asedio_*`, compartido con la beta: ni claves, ni índices de `CHARS`, ni ids, ni `SAVE_VER`.
- **Voces**: solo entran las que apruebe el dueño. **Créditos** de los iconos: obligatorios.
- **Vestuario**: fichas vistas desde arriba, nunca retratos de cara.
- Personajes por piezas modeladas (Maestro y Rey): `HEROES[id].cuerpo(g, V)` dibuja la ficha entera; `alto(Q)` = altura, `bajo(r, a, o, alto)` = lo que va debajo y no cabe en el recuadro que se esculpe (el bastón), `sinVo` = no pasa por `voFicha`. Ayudas en `js/164-umbrarca.js`: `acPieza`, `acCinta` (tira doblada sobre una curva), `acGesto`, y `acPon`/`acMueve`/`acPose`/`acLee` para acompañantes temporales (rumbo y golpe viajan en `z.hp`). Personaje nuevo sin entrada en `PRICES` = abierto y fuera del gachapón. Pruebas: `nuevos.js`, `red-nuevos.js` y `equilibrio.js`.
- Pasos de los mapas: `empaquetar.py` lima solo los choques que no dejan pasar al personaje grande (`ensancha`; retoques a mano en `AFINA`). Tras tocar un mapa, `node alfa/pruebas/mapas.js --mapa <mapa> [--foto carpeta]` tiene que decir que el grande llega a todas las zonas. Después, `recorre.js --mapa <mapa> --horda 40` (paseos con enemigos detrás) y `choques.js --mapa <mapa> --parte mundo` (inicio, portales y arena del jefe).
- Arena del jefe (`js/163-choques.js`): `arSitio` elige el hueco, `arAbre` apaga los muros de dentro y `arCierra` los devuelve; todo lo que rehaga `mapWalls` pasa por `arLimpia`.
- Enemigos y rutas: chocan con `chqCuerpo(r)`; `PF_HUECO` (102-rutas) es el hueco más estrecho por el que se les manda; `pfRoza` dice si algo suelto se interpone. Un choque más gordo que su dibujo en un paso: `AFINA` de `empaquetar.py`.
- Laboratorio → «Ver los choques» enseña lo que choca encima de la foto. Mirarlo antes de dar por bueno un mapa.
- Oleadas con plan: `js/166-oleadas.js` (`ol`; `OL_ON = false` las quita). Se miden con `node alfa/pruebas/ritmo.js`. Partida larga (errores y memoria): `node alfa/pruebas/larga.js --id cole --mapa nieve --seg 45`.
- Cartas, estreno de la C, garra de daño y pista del final: `js/167-cartas.js` (`ca`).
- Mezcla de sonido: `js/168-mezcla.js` (`mx`). Sonido nuevo: receta en `156-sonido.js` y su familia en `MX_DE`; si es una nota musical, en `musica` (sin variación de tono). Se compara con `node alfa/pruebas/sonido.js --id <id> --escena aire,acierto,ulti --salida <carpeta>`. Los de menú empiezan por `ui`.
- Fichas de los ocho por piezas: `js/169-piezas.js` (`fp`; `fpRegistra(id, { hoja, pose, pinta, sal })`), hojas `fx-p-<id>.webp` de `arte/ocho.py`. `salidaDe(Q)` es la punta visible del arma y `emisorDe(Q)` la de la pistola de curación. Se miran con `pruebas/ficha.js` (en grande), `pruebas/gesto.js` (tiras: `--que basico,habilidad,segunda,ulti,recarga,dano,anda --mapa <mapa>`) y `pruebas/cae.js` (caída).
- Golpes con cuerpo: `js/170-golpes.js` (`gp`): fogonazo y perdigones de la Escopetera, embestida, impactos del sartenazo, bola del Mago, nacimiento de espectros y dobles. Formas macizas con canto oscuro (`gpEstrella`, `gpAguja`, `gpCinta`): solo luz no se lee sobre nieve ni arena. Los impactos se lanzan desde el golpe, no desde el dibujo. `gpSuelo` pinta por debajo de los enemigos.
- Remates: `js/171-remates.js` (`rz`): impactos de rocas y discos (`rzBalas`, mira `hitsLeft`), caja de Crash en vuelo, surcos de Lobezno, rayo de Thanos, chapuzón de Inkling. Personaje con escena propia en la habilidad → a `PROPIA` (`fulgor.js`).
- Cambiar un trozo de un mapa hecho: renderizar solo esa caja a 1.2 y `python -B arte/pega_trozo.py mapa salida.png x,y=trozo.png`; luego `empaquetar.py`.
- Sonido de una ulti: receta `ul<id>` en `156-sonido.js`; si no existe suena el sintetizador antiguo.
- Paneles: se abren con `openPanel`/`showOverlay` y se van con la clase `.sale` (ya no reciben entradas mientras se van). Lista larga → `conMas(el)`. Al rehacer una lista tras pulsar, conservar `scrollTop` y foco. Nada que solo se explique al pasar el ratón: en el móvil no existe.
- Llegada por el portal: `PASO` y `pasoAbre` (`146-fotos.js`), con las motas del destino (`cdMota`, `CD_TEMAS`); se corta al moverse o atacar. Retratos de los menús: `retrato(cv, c, lista)`, por tandas. Huellas propias: `hlTipo` (`154-huellas.js`).
- Aliados (`updateAllies`): cada uno tiene su sitio en el corro y se separan solos. No darles a todos el mismo destino.
- Pruebas de recorrido: `entrada.js` (portal, modos, repetir, viajar; `--parte 2`, invitado), `menus.js` (`--parte 1|2`), `bocas.js --id X` (salida del proyectil y paredes) y `red-ocho.js --id X` (el invitado usa todo). `red.js` juega solo con Escopeteras. Las de red van en tiempo real: dos navegadores a la vez como mucho.
- Que las ultis no tapen: `efAsoma` (`150-efectos.js`) repinta por encima a enemigos y jugador en los estallidos grandes de los ocho; `efRastro` es la estela de algo lanzado. Hoja `fx-…` nueva → a la lista de precarga.
- Mezcla: `AU_GANA`, `AU_TIRA`, `AU_SUYO` y `AU_ACIERTA` son retoques por personaje. Un proyectil gigante de ulti estalla al chocar (`11-bucle.js`): `bolas.js` comprueba que lo hace una sola vez. Menús con teclado y con dedos: `teclado.js`.
- Lanzado sobre suelo claro: `efLanzado` (silueta oscura y sombra). Hoja de piezas que no se separa del fondo: `python reybestias.py filo foto.png salida.webp`, una sola vez sobre la foto recién hecha. Modos, jefes y guardado: `modos.js`.

## Motor 3D y sonido grabado (desde el 01-01-2027)
- **Archivos**: `js/lib/tres.js` (three.js) · `172-tresd.js` (motor, prefijo `t3`) · `173` enemigos (`T3_EN`) · `174` los ocho (`T3_HE[id]`: modelo, movimientos, tamaño, `luz(S)`, `fx(S, e, t)`) · `175` efectos (`t3Fx`: BOCA, LLAMA, ROCAS, PICOS, ONDA, HAZ, RAYO, PILAR, DOMO, GIRO, TAJO, CHARCO, SURCO, SELLO, GRIETA, LUZ) · `176` formas del Rey · `177` técnicas del Rey y del Maestro · `178` técnicas de los otros seis y objetos que vuelan (`t3Cosa`) · `js/modelos/*.js` (generados, no editar).
- **Cómo se pinta**: `t3Prepara` coloca todo, `t3Pinta` lo dibuja de una vez en una lámina y `t3Copia` lo lleva al lienzo. Nada de crear materiales ni geometrías en partida. El 3D es solo dibujo: no decide daños ni posiciones.
- **Efectos con retraso**: `later(seg, () => rfx({...}))`, nunca `t` negativo (con `t` negativo sale el dibujo plano antiguo). Para orientar lo que lleva una mano, `t3Blande`; para llevar la mano a un punto, `t3Mano`. `T3_HE.<id>.fx` se define dos veces en algún personaje: la segunda tiene que llamar a la primera.
- **Hacer o cambiar un modelo**: `arte/tresd/<nombre>.py` (formas con `taller.py`, en Blender sin ventana) → `.glb` → `node arte/tresd/cuece.mjs <receta.mjs> <node_modules> <carpeta de los GLB> <nombre>`. La cuarta cifra del color es el acabado: 1 mate, 0,6 brillo, 0,2 luz propia, 0,75 rasgo de la cara sin tinta.
- **Contorno**: la tinta es siempre oscura. Un aviso de color (rodeado, Supercarga…) va en `uBorde`, que dibuja otro contorno **por fuera** sin tocar la tinta.
- **Un efecto `T3_FX.<k>` o `aiReg` nuevo no puede llamarse como otro**: se pisan sin dar error. Mirar antes con `grep`.
- **Retratos y vestuario**: `t3Encaja` y `t3Vitrina`, siempre de cuerpo entero (los de cara están rechazados).
- **Sonido**: recetas por capas en `arte/sonidos/recetas.py` → `python -B arte/sonidos/mezcla.py <carpeta de bibliotecas>` → `js/180-muestras.js`. Un sonido llamado `tipo_idPersonaje` lo usa solo ese personaje. El golpe de la receta va en t = 0: lo que se ve y lo que suena tienen que caer juntos. En una capa, `'a|b|c'` da una grabación distinta a cada versión. `prep_<id>` y `prec_<id>` suenan al pulsar la habilidad y la C; `estalla_<id>`, cuando revienta lo lanzado con la C. Bajas por tamaño en `mxBaja` y pasos en `mxPisa` (`168-mezcla.js`; mapa nuevo → `MX_SUELO`). Solo grabaciones CC0, sin voces ni palabras.
- **Escenas de las ultis** (`179-tresd-escenas.js`): `t3Pieza(capa, nombre, x, y, k, {z, yaw, tinte, canto, hu})` pinta un objeto modelado (dragón, meteorito, campana, festín, foco, cruz, eclipse, sierra, `salpica` = corona de líquido que se tiñe). Pieza nueva → guion en `arte/tresd/`, línea en `heroes.mjs`, `T3_PZ` y `T3_PD`.
- **Roca que sale del suelo**: `t3Brotes(nombre, x, y, R, N, u, D, semilla, k, tono)` con `brote` (cristal) o `brotepiedra`; `tono` = `t3Mat().c2` para que sea del suelo del mapa. Nada de `PICOS` para piedra. `GRIETA` toma sola el color del suelo. Lo que se lanza hacia arriba va por detrás de la cabeza: capa `t3Atras(O, x, y)`.
- **Fuego que avanza** (aliento, chorros): varias piezas `ASTRO` con `p: [-2, 2.3, 0.15, humo]` que nacen pequeñas en la boca, crecen con la distancia y suben `f`; nunca un cono liso ni lenguas cerradas. **Modelos**: mirarlos siempre también de espaldas (`mouse.y` arriba); nada simétrico en la espalda que parezca una cara o un pecho. `S.esp` (formas del Rey) = cuánto da la espalda. `FT_BAJO` (`146-fotos.js`) = obstáculos de un mapa por encima de los que se dispara.
- **Golpe fuerte de una ulti**: `t3Fogonazo(e, x, y, R, u, s, color, capa, k)` en los primeros 0,3 s (púas de luz; capa 0 si el héroe está en el centro). Una pieza con `cen: 1` gira sobre su centro. Las rajas del suelo son `GRIETA` (brillan con `c2`/`c1` y se apagan solas). Una `ONDA` nace baja a propósito: alta y estrecha parecía una cápsula. Una bola de `BOCA` con `q[3] = 0` es polvo blando; con más de 0, fuego o nube firme.
- **Ojo**: antes de pintar la lámina se apagan todos los cuerpos de la escena (`t3Pinta`); si uno se queda encendido tapa o ensucia la celda de otro. Y un comentario `//` en mitad de una línea larga se come lo que va detrás: pasó con la sombra del meteorito.
- **Cada ulti, una sola idea protagonista**, distinta de las demás, y el héroe siempre a la vista: los aros y ondas van en la capa 0. Explosión de fuego → tipo `FUEGO`; líquido → `t3Corona`/`t3Tinta`, no bolitas.
- **Más piezas de efectos**: `ONDA` con `q[2]` > 0 sale como corro de barras de ecualizador; `HAZ` con `p[3]: 1` es un foco liso (con `suma: 1`); `t3Abanico(x, y, r)` recorta una grieta contra los muros; `t3Bomba(x, y, r)` es la explosión de los enemigos bomba para todos. `FUEGO` se deshace en lengüetas; el humo se hace con bocanadas `LUZ`, nunca con `BOCA` gris (parece roca).
- **Piedra tallada** (`bloque` en `arte/tresd/golem.py`): arista clara = `1 + g.f(p - n·H)/H`; hueco oscuro entre mechones o piezas = `1 - g.f(p + n·h)/h` (`pelo` en `rey.py`). Necesitan bastantes triángulos: el color va por vértice.
- **Sonidos grabados**: bibliotecas en una carpeta aparte (no se suben): `game-sound-effects`, `_fastmotion_sfx`, `_orq` (bombo, timbal, trombón y tuba de VSCO 2 CE, del paquete npm `@minicut/music-samples-1/2`) y `_guitarra` (`tonejs-instrument-guitar-electric-mp3`, **CC BY 3.0: crédito obligatorio** en Ajustes y `LEEME.txt`). `riff()`/`guitarra()` = esas notas con amplificador. Niveles finales, en `AJ` al final de `recetas.py`: definitiva por encima de habilidades, y aciertos 4-6 dB por debajo del ataque.
- **Un efecto pasado a 3D no se dibuja también en 2D**: todo bucle que pinte `RFX` o `KFX` salta los que lleven `o._f3 === T3.f`. Por ahí venía buena parte de lo que se veía plano.
- El arma apunta sola (`t3Apunta`) y de perfil el cuerpo se abre un poco hacia la cámara (`tres`), para que se vea la cara.
- **`ASTRO`**: con `p[0] = 1` es cometa (cabeza hacia `a`; con `a + π`, lengua de fuego), con `p[0] ≥ 2` estrella de n puntas. El toque de cualquier golpe es `t3Toque` (estrella de dos capas y astillas), el fogonazo `t3Fogata`. Nada de bolitas ni de llamas redondas. Con `p[0] = −1`, chorro de fuego continuo (usar `t3Chorro`); con `p[0] = −2`, **estallido** en una sola masa de bocanadas unidas (`p[1]` bocanadas a lo ancho, `p[2]` cuánto se vacía el centro, `p[3]` humo al final; negativo = polvo); con `p[0] = −3`, tres ondas de sonido (`p[1]` media abertura). Todo lo que explote o levante polvo va con este último; el suelo en capa 0 y, encima del personaje, solo la primera mitad.
- **Regla de las explosiones grandes**: el centro abierto desde los primeros 0,15 s, el grueso en la capa 0 (por debajo de los cuerpos) y delante solo lo que cae por debajo de los pies; ninguna estrella, aro ni mancha plana. Para arrancar una ulti, un corro de estallidos pequeños mejor que uno enorme. Nubes en corro: un solo `ASTRO` −2 con `p[2]` > 1 (anillo abierto), no muchas sueltas. Nada cambia de tamaño ni de cuerpo en un fotograma: `rbMorf` es el ejemplo.
- **Ondas**: la forma sale sola de los colores (`T3_ONDAS`; 1 losas, 2 aro limpio, 3 descargas, 9 barras) o de `q[3]`. Paleta nueva → apuntarla. `RAYO` que llega de fuera de la pantalla: `q[2]` = 1 (o −1 si su punta alta es el final). `ASTRO` −2 (explosión): el fuego da luz, no la recibe; `p[3]` < −0,5 dibuja cada bola como voluta de nube.
- **`SELLO`** con `p[3]` > 0 rellena el círculo y engorda las líneas (círculo mágico macizo).
- **Todo efecto nace de quien lo produce**: posición con `t3HePunto(Q, hueso)` o `t3Salida(Q)`; lo que se agarra lleva una sola cuenta para la pieza y las manos (`t3GolRoca`, `t3SierraA`). Nada de estrellas de puntas tapando al personaje. Bola de fuego: `t3BolaFuego`. `coneYa`/`coneHasta` (`06-combate.js`) reparten un cono por distancia para que el daño llegue con la onda.
- **Aciertos**: `eAlza(e)` (`06-combate.js`) es cuánto sobresale hacia arriba el cuerpo 3D de un enemigo; un golpe o disparo nuevo que mire la distancia por su cuenta tiene que contarlo, o cruzará al enemigo sin darle.
- **Chispas, gotas y ondas sueltas** (`spark`, `mddrop`, `ring`) salen con el trazo nuevo solo si las lanza uno de los ocho (`o.p3`, lo pone `t3Nace`). Una bala que muere sin acertar: `balaMuere` → `t3apaga`.
- Dos `PICOS:n` con el mismo n salen en los mismos sitios: con el segundo, bajo y ancho y de color `t3Mat()`, los cristales quedan hincados en el suelo.
- Los modelos de formas y piezas de ulti se piden al aparecer el personaje (`t3FxPrepara`), no al usarlos.
- **Después de tocar `172`-`179`**: `node pruebas/red-ocho.js --id medico --con chef` y `red-nuevos.js`; son las que avisan si falta algo.
