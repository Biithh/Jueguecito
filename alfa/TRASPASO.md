# TRASPASO · cómo seguir con la alfa (2 de enero de 2027, de la cuenta A a la cuenta B)

Escrito para una sesión que no ha visto nunca este proyecto. Lo que no esté en GitHub no existe para ti: ni la conversación, ni los agentes, ni la memoria de la otra cuenta. El estado vivo está en `alfa/RELEVO.md`; si algo no coincide, manda el código.

## 1. Empezar (en este orden)
1. `git fetch origin claude/nifty-keller-q02mxz && git switch claude/nifty-keller-q02mxz` (si no existe en local, `git switch -c claude/nifty-keller-q02mxz origin/claude/nifty-keller-q02mxz`). El dueño autoriza a las dos cuentas a hacer commit y subir **directamente a esa rama**. Sin pull requests, sin `--force`, sin ramas propias.
2. Leer, en este orden: este archivo entero · `alfa/RELEVO.md` · `alfa/CLAUDE.md` (normas y cómo funciona el 3D) · las cuatro primeras entradas de `alfa/PROGRESO.md` · de `alfa/ENCARGO.md`, «Orden de trabajo» y las secciones 1B, 1C, 3B, 7, 9 y 9B. El `CLAUDE.md` de la raíz se carga solo y es larguísimo: para este trabajo basta la parte «Alfa».
3. En `alfa/RELEVO.md`, cambiar el turno a `trabajando: cuenta B` con la fecha y subir **solo ese archivo** antes de tocar nada.
4. `bash alfa/herramientas/prepara.sh` (capturas). Si vas a tocar modelos: `nohup bash alfa/herramientas/prepara.sh modelos > /tmp/prep.txt 2>&1 &`.
5. Sacar una captura (sección 5) para confirmar que todo arranca, y seguir por la sección 4.

## 2. Qué es esto
- **Asedio**: juego de navegador, vista desde arriba, oleadas de enemigos. HTML, Canvas 2D y JavaScript clásico **sin compilación**; todos los archivos comparten ámbito global y tiene que abrir con `file://`.
- Solo se trabaja en **`alfa/`**. `beta/` es de otra persona que sube a la misma rama a la vez: no tocar ni revertir nada suyo. La raíz tampoco.
- Los personajes siguen siendo de Canvas 2D, salvo **ocho**, que desde el 1 de enero se dibujan con un **motor 3D** (three.js dentro del juego, modelos hechos en Blender con guiones propios y efectos con sombreadores), a la misma escala y vista: `escopetera`, `mago`, `chef`, `golem`, `rockera`, `medico`, `umbrarca` (Maestro de las Sombras) y `reybestias` (Rey de las Bestias; el dueño lo llama «Rey Mono»).

## 3. Lo que pide el dueño (petición activa, 1 de enero de 2027)
- El juego va fluido, pero el **sonido** le parecía básico, los **modelos** de esos ocho «no están bien, ni de lejos» y sus **habilidades y ultis** tampoco. Listón: **un Brawl Stars bien hecho**.
- Trabajo **autónomo, sin preguntas y sin parar**: un agente revisa, tú arreglas, vuelve a revisar… Lo cutre se ve a simple vista, así que hay que detectarlo antes que él. Si una vía toca techo, buscar otra (motor, modelos, investigar).
- Lo que solo él pueda probar va en **una sola lista al final**.
- Quejas concretas, ya atendidas: la ulti del Rey impresionaba poco y hacía poco daño; el Rey andaba sin girar el cuerpo; el Maestro se veía pobre entero.
- Límite: mejoras de modelo, animación, habilidad y sonido **solo en esos ocho**.
- Hablarle siempre en **español**, con frases cortas y pronombres neutros. Al entregar, capturas de la partida de verdad. Retratos de cara: rechazados.

### Decisiones que no se cambian
- Maestro y Rey: abiertos para probarlos, **fuera del gachapón y sin precio** hasta que él elija su rareza.
- Monedas: cuentan la dificultad más baja jugada, y el invitado nunca por encima de la del anfitrión.
- No tocar `SAVE_VER`, claves de guardado, ids ni el orden de `CHARS`. No retirar a nadie.
- Ni voces ni clips con palabras sin su visto bueno. No quitar los créditos obligatorios (iconos y guitarra).
- No copiar el Wukong ni personajes de otros juegos.
- Sigue esperando su respuesta: que la bola gigante de Ryu, Johnny y Gyro estalle al chocar con un obstáculo. **No hacerlo sin que lo diga.**

## 4. Dónde está el trabajo y qué toca ahora
**Hecho**: motor 3D, ocho modelos propios, las cinco formas del Rey, efectos 3D de todo su repertorio, sonido grabado por capas, vestuario en 3D y 18 rondas de arreglos (`PROGRESO.md`). Última nota del evaluador: **7,9 de 10** de media (15.ª vuelta, antes de la ronda 18): Mago 8,5 · Rockera 8,0 · Escopetera 7,9 · Maestro 7,9 · Rey 7,9 · Chef 7,8 · Médico 7,7 · Gólem 7,6. Sus 7 fallos graves se corrigieron en la ronda 18, pero **nadie independiente lo ha confirmado**: la 16.ª vuelta se paró nada más empezar, sin conclusiones.

**Siguiente, en orden**
1. **Dragón de la Escopetera apuntando hacia abajo** (sin arreglar, encontrado al cerrar): en el primer segundo de la ulti se le enrosca a la cintura como un flotador. Se ve con `DIR=abajo bash alfa/herramientas/captura.sh escopetera coliseo ulti .4,.6,.8,1,1.2 /tmp/a.jpg`. La entrada en espiral está en `js/179-tresd-escenas.js` (`t3Mordisco`, `t3DragonHu`, `t3Rondador`). Idea: que salga del cañón o del suelo por detrás y suba por un lado, sin cerrar nunca el círculo delante del cuerpo.
2. **Lanzar la 16.ª vuelta**: un `evaluador` nuevo sobre una copia fija (`mkdir /tmp/ev && git archive HEAD alfa | tar -x -C /tmp/ev`, y capturas con `RAIZ=/tmp/ev/alfa`), para poder seguir editando. Darle el listón (Brawl Stars) y las cuatro direcciones, **sin** decirle notas anteriores. Arreglar los graves, y otra vuelta, hasta que no queden.
3. **Menores conocidos**:
   - Chef: en la ulti el gorro tapa el asado, y las copas de los árboles se pintan sobre el mantel en la nieve.
   - Médico: las jeringas casi no se ven al disparar hacia arriba.
   - Escopetera: la nube final de la C queda mostaza.
   - Maestro: el portal de salida parece una canica con garras; las seis fisuras del pecho se ven poco; con Paso umbrío el eclipse cae sobre los enemigos.
   - Rey: el tigre y el gorila aterrizan encima del enemigo; el gorila de perfil es su peor ángulo; los dobles dorados son algo planos (`T3_HE.reybestias.luz`, `js/174`).
   - Rockera: hacia arriba, las chispas le salen por la espalda.
4. **Sin comprobar por nadie**: movimiento real a velocidad normal y sonido con oídos.
5. Al acabar cada ronda: «bajo» (`BAJO=1`), móvil de pie, pruebas de la sección 5, nota en `PROGRESO.md` y subida.

**Última comprobación (ronda 18, commit `b4afd10`)**: `plantel` 0-146, `choques --rapido`, `estados`, `red-ocho` (golem+escopetera, chef+medico, mago+rockera) y `red-nuevos` 1-3, todo bien. Coste por fotograma del Gólem, igual que antes; Rockera y Rey no se llegaron a medir. Después solo ha cambiado la estela de la sierra del Médico (`js/179`), vista en captura en dos direcciones y con `plantel` del Médico.

## 5. Herramientas
| Para | Orden |
| --- | --- |
| Ver una técnica en partida | `bash alfa/herramientas/captura.sh <id> <mapa> <ataque\|hab\|c\|ulti\|tigre\|gorila\|aguila\|dragon> .3,.6,1,1.5 /tmp/a.jpg` · con `DIR=arriba\|abajo\|izquierda`, `BAJO=1` |
| Ampliar fotogramas de 460 de ancho | `python3 alfa/herramientas/recorta.py /tmp/z.jpg x0 y0 x1 y1 2 /tmp/a.jpg:0,1,2,3` (zoom entero; si falta Pillow, `/tmp/asedio-taller/py/bin/python`) |
| Móvil de pie | `NODE_PATH=$(npm root -g) node alfa/herramientas/pie.js golem /tmp/p.jpg "useUlt()" 45` (45 fotogramas; tarda ~30 s) |
| Rehacer un modelo | `bash alfa/herramientas/modelo.sh gorila rbgorila /tmp/m.jpg` |
| Daño en 12 s | `NODE_PATH=$(npm root -g) node alfa/herramientas/dano.js golem,mago` |
| Pruebas en serie | `nohup bash alfa/herramientas/tanda.sh /tmp/t.txt "plantel.js --de 0 --a 50" "choques.js --rapido" &` |
| Guardar y subir | `CUENTA=B ATRIB="<tus líneas de atribución>" bash alfa/herramientas/sube.sh "mensaje" alfa` |

- Pruebas en `alfa/pruebas/`: `plantel.js --de N --a M` (0-146), `choques.js --rapido`, `estados.js`, `red-ocho.js --id X --con Y` (~2 min), `red-nuevos.js 1|2|3`, `coste.js --id a,b` (~2 min por personaje, **sin nada más en marcha**), `cae.js`, `menus.js --parte 1|2`, `teclado.js`, `sonido.js`. Antes de subir, `node --check` de lo tocado.
- **Como mucho dos procesos pesados o agentes a la vez**: con tres, las pruebas de red dan fallos falsos.
- Chromium y Playwright ya vienen instalados; no reinstalarlos. Sin tarjeta gráfica todo va a ~300 ms por fotograma: sirve para comparar, no para medir fluidez.
- Sonido: las bibliotecas no están en el repositorio; qué paquetes son y cómo se mezclan está en `alfa/CLAUDE.md` («Sonidos grabados») y `alfa/arte/sonidos/`. Solo hacen falta si hay que rehacer un sonido.

## 6. Lo que más tiempo ahorra saber
- Archivos del 3D: `172` motor · `174` los ocho (modelo, postura, tamaño) · `175` sombreadores · `176` y `177` formas y técnicas del Rey y del Maestro · `178` golpes y balas de los otros seis · `179` ultis y escenas. Si algo está definido dos veces, **manda el último archivo**. Busca primero quién lo dibuja: más de una vez el efecto feo venía de otro sitio.
- `t3Fx(capa, tipo, x, y, r, {f, t, s, a, p, q, c1, c2, c3…})`: capa 0 = debajo de los cuerpos, 1 = encima. `t3Atras(Q, x, y)` elige la capa de lo que se lanza hacia arriba para que no tape la cabeza.
- **Mirar siempre las cuatro direcciones.** La espalda es lo que más ha fallado: nada simétrico detrás que parezca una cara o un pecho.
- Lo que funciona: fuego como el meteorito del Mago (`ASTRO` con `p[0] = -2`), roca modelada que rompe el suelo (`t3Brotes`), estrella de impacto donde de verdad da el golpe. Lo que se vio cutre: conos lisos, aros planos, losas curvas, humo marrón, destellos que tapan al personaje.
- Lo que se ve debe coincidir con el alcance real; los cambios son de aspecto, sin tocar daños ni recargas.
- Un error en un sombreador no rompe nada: esa pieza simplemente no sale. En GLSL no existe `TAU`.
- El invitado del online dibuja con lo que llega en la instantánea: estado nuevo, sin guion bajo delante y comprobado con `red-ocho`.

## 7. Lista final para el dueño (solo él puede probarlo)
Oír los sonidos nuevos · fluidez en su móvil y con su tarjeta gráfica · online entre dos casas · rareza del Maestro y del Rey · sensación de los golpes al jugar · oleadas con plan (`OL_ON`).

## 8. Al terminar tu turno: devolvérselo igual de bien a la cuenta A
Hazlo cuando el dueño lo pida, o **antes de agotar el límite**: con cada ronda subida, el corte cuesta poco.
1. Parar tus agentes y procesos. Nada a medias en la rama común: si algo no está terminado, a una rama `relevo/<tarea>` y apuntarla.
2. Comprobar que arranca (una captura) y `node --check` de lo tocado.
3. `alfa/PROGRESO.md`: una entrada por ronda, arriba del todo. Lo técnico que no se deduzca del código, a `alfa/CLAUDE.md`.
4. **Reescribir este archivo** (secciones 4 y 7 enteras, y lo que haya cambiado del resto), de B a A: qué has hecho, notas y graves del evaluador, qué está visto y qué no, qué has probado y con qué resultado, qué intentaste sin éxito y la siguiente acción. Si has creado herramientas, a `alfa/herramientas/`; lo que se quede en tu carpeta temporal se pierde.
5. `alfa/RELEVO.md` al día con el turno en `libre`; subir, comprobar que el commit está en GitHub y decirle al dueño el código del commit, qué queda y la próxima acción. Después, no cambiar nada más.
