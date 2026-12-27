# Asedio · Alfa · Primero que dé gusto jugar

**Instrucciones completas para Claude Code · Cuarta versión · Ocho personajes, agentes por fases, relevo entre dos cuentas y evaluación final · 27 de diciembre de 2026**

Trabaja en **Biithh/Jueguecito**, exclusivamente en la versión que se abre con `alfa/index.html`. Implementa, prueba y corrige desde esta sesión. El dueño del juego ha detectado que se queda lento en tierra después de salir del agua en Namek, que hay escenarios donde apenas puede moverse por tantos obstáculos y que jugar resulta aburrido. Toma esos síntomas como informes de partida. Comprueba las causas en la revisión actual y busca otros fallos de la misma familia.

**La primera entrega debe devolverme el control del personaje.** Al salir del agua recupero mi velocidad. Si veo un hueco suficiente, puedo cruzarlo. Si rozo una esquina, sigo moviéndome. Cuando llega una oleada difícil, puedo esquivar, elegir rutas y contraatacar. Si muero, quiero entender qué podía haber hecho mejor.

**Grupo seleccionado de ocho personajes.** Escopetera, Mago, Chef, Gólem, Rockera, Médico, Maestro de las Sombras y Rey de las Bestias. Claude, añade tú a los dos últimos a la alfa y aplica a los ocho el mismo nivel de mejora en jugabilidad, modelos, animaciones, sonidos, selección y entrada en partida. Las cinco formas del Rey pertenecen a un único personaje. El grupo queda completo cuando los ocho superen las pruebas de la sección 7.

**Límite del encargo.** Las mejoras individuales de modelos, animaciones, habilidades y sonido se limitan a esos ocho personajes. Solo ampliarás el grupo cuando yo te lo pida expresamente en otro prompt. Esta regla se mantiene durante todo el trabajo, incluida la evaluación final y cualquier reanudación. Los arreglos generales de movimiento, mapas, interfaz y audio siguen beneficiando a toda la plantilla.

## Orden de trabajo

| Prioridad | Resultado que debes entregar | Cómo demostrarlo |
| --- | --- | --- |
| 1 · Control | Actualizar `CLAUDE.md` (secciones 1B y 1C), arreglar Namek y auditar los estados que se quedan activos (sección 2) | Prueba que reproduzca el síntoma antes y pase después. Traza de velocidad y salida del terreno |
| 2 · Colisiones comunes | Corregir en el motor las esquinas, los contactos múltiples, los enganches, los empujones y las posiciones finales dentro de un obstáculo (sección 3, solo lo que afecta a todos los mapas) | Recorridos controlados en Cristal, Ooo y un mapa de control, con radio 16, 24 y 26 |
| 3 · Dos leyendas | Crear al Maestro de las Sombras y al Rey de las Bestias (sección 3B) | Ambos seleccionables y jugables, con su aspecto ya reconocible, sus ataques, invocaciones, cinco formas del Rey y pruebas de guardado y cooperativo |
| 4 · Mapas | Revisar los mapas uno a uno y resolver pasos estrechos, apariciones inválidas y encierros (resto de la sección 3) | Comparación de geometría, recorrido controlado y huida bajo presión con varios tamaños, incluidos los saltos de los dos personajes nuevos |
| 5 · Jugabilidad | Mejorar ritmo, decisiones, respuesta, sonido de combate y ganas de repetir (secciones 4 y 5) | Dos variantes jugables sobre situaciones comparables y evidencia de la diferencia |
| 6 · Presentación | Pulir modelos, gestos y sonidos de los ocho personajes y, después, los menús y la entrada a partida (secciones 6 y 7) | Comparar a cada uno en el Vestuario y en combate a tamaño real, en solitario y en cooperativo |
| 7 · Última fase | Solo después de terminar las prioridades 1 a 6, retoma la evaluación anterior y busca el 100 % de cobertura y resolución dentro del alcance acordado | Documenta cada prueba pendiente, entrega el informe final y detente. Sigue la sección 10 |

**Este orden manda sobre el orden de las secciones del documento.** Los dos personajes van después de las colisiones comunes porque sus saltos dependen de ellas, y antes de los mapas porque sirven para probarlos. Los otros seis se pulen en la prioridad 6, cuando el ritmo y el sonido del combate ya no vayan a cambiar. Al terminar la prioridad 3, enséñame capturas y un vídeo corto de los dos personajes nuevos y sigue sin esperar mi respuesta. Si te pido cambios de aspecto, hazlos antes de su acabado final.

**Trabaja de forma independiente.** No me hagas preguntas ni te pares a esperar mi aprobación. Yo no estaré mirando.

- Al terminar una tarea o una fase, guarda y **empieza la siguiente en la misma respuesta**. Un resumen, unas capturas o un informe parcial no son motivo para acabar el turno. Déjalos escritos y sigue.
- Ante una duda, elige la opción más coherente con este encargo y más fácil de deshacer. Apúntala en «Decisiones» de `RELEVO.md` y continúa. No uses preguntas con opciones ni termines con «¿quieres que siga?».
- Si algo falla, prueba otro camino. Tras tres intentos distintos sin avanzar, déjalo como pendiente con lo que has averiguado y pasa a otra tarea.
- Lo que necesite mi opinión, como el sonido o la diversión, apúntalo en la lista «Para revisar» de `RELEVO.md`. No bloquea nada.
- Si te escribo a mitad, atiende lo que diga y retoma el trabajo sin que tenga que pedírtelo.

**Solo puedes detenerte si** has terminado el encargo completo, se agota el uso, te pido cerrar el turno, el turno es de la otra cuenta y no te he dicho que esté parada, no puedes subir a GitHub tras intentarlo de verdad, o seguir obligaría a borrar trabajo sin copia, pagar algo o tocar la beta. En esos casos, explica el motivo en pocas líneas.

**Agentes.** Este encargo autoriza seis agentes especializados que se activan solo en la fase que los necesita, con un máximo de dos a la vez. El reparto exacto está en la sección 9. Léela antes de empezar la prioridad 1.

**Dos cuentas.** Trabajo con dos cuentas de Claude, A y B, que se turnan en este mismo encargo. Antes de tocar nada, sigue el protocolo de relevo de la sección 9B.

**Otra persona trabaja en la beta, en esta misma rama y a la vez.** Sus commits no son de mis cuentas y no afectan al turno de `RELEVO.md`.

- No modifiques, reviertas ni «arregles» nada suyo. En `beta/` solo puedes crear o ampliar `beta/CLAUDE.md`, como pide la sección 1B.
- **El progreso de este encargo se escribe en `alfa/PROGRESO.md`**, que es nuevo. Donde este documento diga que apuntes algo en `PROGRESO.md`, usa ese. El `PROGRESO.md` de la raíz solo se lee, salvo el cambio inicial del título y la introducción.
- Edita `CLAUDE.md` de la raíz solo en la limpieza inicial y al retirar el bloque final. Las normas nuevas de la alfa van en `alfa/CLAUDE.md`.
- Haz `git pull` antes de esa limpieza y súbela enseguida. Si él ha cambiado esos archivos, conserva lo suyo.
- Si GitHub rechaza una subida porque él ha subido algo, integra sus commits y vuelve a subir. No es un motivo para detenerte ni para repetir pruebas si solo ha tocado la beta.

Trabaja en ese orden. Si un problema requiere otro entorno, conserva el caso pendiente y continúa con las demás tareas de la fase en curso. No pospongas el primer arreglo hasta tener una herramienta perfecta. Si una corrección ya está en HEAD, compruébala y avanza. No gastes las primeras rondas en decoración, personajes ajenos a las dos altas acordadas, relleno de mapas o puntuaciones.

## 1. Contexto y límites del proyecto

- La revisión de referencia del 27 de diciembre de 2026 mostraba la rama `claude/nifty-keller-q02mxz` y el commit corto `81c58a7`. Esa misma noche la rama ya iba por `0388890`, con 19 commits más que tocan `06-combate.js`, `11-bucle.js`, `146-fotos.js`, `145-mapas-datos.js` y `fulgor.js`, entre otros, y que añaden obstáculos nuevos en Supermercado y Sanctum. Comprueba la rama activa, HEAD, el estado del árbol y los cambios recientes. Trabaja sobre la versión vigente. Haz `git fetch` al empezar y antes de cada subida. Si aparecen commits de otra sesión, intégralos sin sobrescribirlos y repite las pruebas afectadas. Respeta las modificaciones en curso y las instrucciones aplicables del repositorio. Los nombres de funciones citados abajo sirven para localizar el código. Confírmalos si ha cambiado.
- Lee en `CLAUDE.md` las secciones de alfa, controles, calidad y pruebas. Busca las entradas de la alfa tanto al principio como al final de `PROGRESO.md`. El objetivo de esta fase amplía el anterior trabajo visual a jugabilidad y sonido. La valoración 9,82 pertenece a otra ronda. No la uses como referencia de diversión, fluidez o audio.
- La raíz abre la beta. Los directorios antiguos de la raíz, `beta/`, el generador de la página principal, el APK, el EXE y las publicaciones quedan fuera. Limita código y recursos a `alfa/`. Documenta el progreso en el lugar previsto por el proyecto, identificando claramente la alfa. Conserva los cambios ajenos.
- La alfa usa JavaScript clásico, Canvas cenital, paneles HTML/CSS y arte modelado o generado fuera del navegador. Revisa el orden real de scripts. `fulgor.js` y `15-online.js` se cargan al final. Respeta el arranque por doble clic y por HTTP, las rutas relativas y la ausencia de compilación obligatoria para jugar.
- Se comparte almacenamiento `asedio_*` en el mismo origen. Usa perfiles de prueba aislados. Conserva claves, índices, orden de CHARS, IDs, skins, desbloqueos, récords, monedas, opciones e importación/exportación. No cambies SAVE_VER para facilitar las pruebas. Comprueba que una partida anterior sigue funcionando.

Las rutas de scripts a partir de aquí son relativas a `alfa/js/`. Los números de línea son pistas de la revisión analizada. Localiza las funciones por nombre en HEAD. La fuente de verdad es el juego que ejecuta el navegador. Si un comentario, este documento o una anotación histórica discrepan de lo que sucede, investiga y registra la diferencia.

## 1B. El Rey Hielo deja de ser la referencia visual

`CLAUDE.md` sigue poniendo la ulti del Rey Hielo como listón de calidad. **Esa regla está anticuada y la retiro.** Se escribió en noviembre, antes de usar Blender, y sus animaciones hoy resultan básicas. Compararse con ella hace que un trabajo corriente parezca un 9.

**Nuevo listón para la alfa**

- **Meta.** Que Asedio tenga la calidad de un juego comercial actual **sin dejar de parecer Asedio**. Volumen, siluetas claras, animación con peso y anticipación, impactos satisfactorios y lectura inmediata en pantalla pequeña.
- **Identidad propia.** No quiero otro Brawl Stars. Ese juego sirve solo como ejemplo de nivel de acabado, no de estilo. Conserva la vista desde arriba, las proporciones, la paleta, el ambiente de cada mapa y el tono actual de Asedio. No imites sus personajes, contornos, colores, interfaz ni efectos. Si una mejora hace que parezca otro juego, descártala.
- **Suelo mínimo.** Lo mejor que ya tenga la alfa actual del mismo tipo, elegido mirando el juego y no por su nota: un personaje con personajes, una ulti con ultis y un menú con menús. Lo nuevo debe igualarlo o superarlo.
- **Comparación.** Pon al lado el antes, el después y esa pieza de la alfa, a tamaño real de partida.
- **Notas.** 9-10 significa que un jugador lo creería de un juego comercial actual y que aguanta a velocidad real, a cámara lenta y sin destellos. 7-8 está bien hecho pero es corriente. 6 o menos es rígido, plano o confuso. Las notas anteriores, incluido el 9,85 de la ronda 41, usaban otro criterio y no son comparables.
- **Rey Hielo.** Pasa a ser un personaje más, sin protección especial. En este encargo no lo rehagas, porque no está entre los ocho. Apúntalo como candidato a mejora.

**Primera tarea, breve y solo de documentación.** Antes de Namek, limpia `CLAUDE.md` en un commit aparte. Autorizo tocar la documentación fuera de `alfa/` solo para esto. Ese archivo lo comparten la alfa y la beta, así que lo antiguo **sale de `CLAUDE.md` y pasa a `beta/CLAUDE.md`**, sin perderse para quien trabaje allí.

1. Mueve a `beta/CLAUDE.md` toda la sección «Reglas de calidad visual del juego», que incluye el «modo ahorro», «Sin subagentes», el listón del Rey Hielo, el orden de los 138 personajes y el inventario. Si `beta/CLAUDE.md` ya existe, añádela sin borrar lo que haya. En la raíz no debe quedar copia.
2. Crea `alfa/CLAUDE.md`, de menos de 60 líneas, con las normas permanentes de la alfa: el listón visual de esta sección, trabajar de forma independiente sin pedir permiso entre tareas, un máximo de dos agentes a la vez, comprobar siempre en el juego real, un commit por apartado, respetar las voces y los créditos, y que los cambios de equilibrio exigen pruebas. Conserva de las reglas antiguas solo lo que siga siendo útil y no mencione al Rey Hielo.
3. Busca el resto de menciones con `grep -n -i "rey hielo" CLAUDE.md` y quita las que lo usan como referencia, listón o método, entre ellas las de «Estilo visual», la tabla de personajes y «Forma de trabajar». Deja solo lo que describe su código, sus habilidades, el modo Reino Helado y los problemas conocidos.
4. Actualiza la descripción del estilo donde ya no coincida con el trabajo actual en Blender. No reescribas el resto del archivo, salvo lo que pide la sección 1C.
5. En `NOTAS-REY-HIELO.md` pon al principio que solo sirve como nota técnica de su código, no como nivel de calidad. No borres sus GIF. En `PROGRESO.md` cambia solo el título y la introducción que lo nombran como meta, sin tocar el historial.
6. Comprueba con una búsqueda que en `CLAUDE.md` y `alfa/CLAUDE.md` ya no aparecen «modo ahorro», «Sin subagentes» ni el Rey Hielo como referencia.

Si algún documento antiguo contradice esta sección, manda esta sección.

## 1C. Qué manda si el repositorio dice otra cosa

El repositorio guarda encargos y normas de otras etapas. **Durante este encargo, si se contradicen, manda este documento.** Lo que no se contradiga sigue vigente.

| Lo que encontrarás | Qué hacer ahora |
| --- | --- |
| «Modo ahorro», «Sin subagentes» y listón del Rey Hielo, en `CLAUDE.md` | Se van de ahí según la sección 1B y no se aplican en la alfa, ni ahora ni después. Mantén solo la costumbre de gastar poco al leer código y mirar imágenes |
| «Si no sabes qué poner, pregunta y no pongas nada» | Vale para contenido nuevo no pedido. En detalles de lo que sí está pedido, decide, anótalo y continúa |
| «Orden de trabajo (138 personajes)», inventario completo y revisión de todos los personajes | Se va con la misma sección. Solo los ocho de este encargo |
| `progreso/inventario/INSTRUCCIONES.md` | Son órdenes antiguas para subagentes, con el Rey Hielo como nota 9. No las sigas ni se las pases a los agentes. Añade un aviso de documento histórico |
| `PROPUESTAS-HABILIDADES.md`, los encargos de `beta/` y la lista de retirar 72 personajes | No son tareas de este encargo. No retires a nadie |
| «Trabajo parado a petición del usuario» en `PROGRESO.md` | Se refiere al encargo anterior. Este empieza ahora |
| «No cambiar daños, tiempos de recarga ni el equilibrio» | Se sustituye por «Cambios de equilibrio permitidos», en la sección 4 |
| Pasos para publicar la beta, el `.exe`, el APK y `beta/version.json` | No los ejecutes. Este encargo no toca la beta |

**Déjalo escrito en `CLAUDE.md`, no solo aquí.** Ese archivo se carga en cada sesión y en los agentes, mientras que este encargo puede quedar resumido cuando la conversación crezca. En el mismo commit de la sección 1B:

1. Pon este bloque al principio de `CLAUDE.md`, justo debajo del título:

```md
## ENCARGO ACTIVO EN LA ALFA (leer primero)
- Si trabajas en `alfa/`, manda `alfa/ENCARGO.md`. El estado está en `alfa/RELEVO.md`. Léelos al empezar y tras cada compactación de la conversación, al menos el orden de trabajo, las secciones 1B, 1C, 9 y 9B y la de la fase en curso.
- Si algo de este archivo lo contradice, manda el encargo.
- Otra persona lleva la beta en esta rama: no tocar lo suyo. El progreso de la alfa va en `alfa/PROGRESO.md`.
- Las normas permanentes de la alfa están en `alfa/CLAUDE.md`. Las de `beta/CLAUDE.md` no se aplican aquí.
- Trabajo independiente: no preguntar ni parar entre tareas o fases. Decidir, anotar y seguir en el orden del encargo.
- Agentes: máximo dos a la vez, solo los de la sección 9 y sin editar el juego.
- Solo los ocho personajes del encargo. No tocar la beta. No quitar objetos de los mapas salvo como último recurso.
- Listón visual: el de la sección 1B.
- Dos cuentas por turnos: comprobar `RELEVO.md` antes de editar y antes de subir.
- Este bloque se retira al terminar el encargo.
```

2. Al empezar cada fase, vuelve a leer su sección en `alfa/ENCARGO.md`. No te fíes de lo que recuerdes.
3. Al terminar todo el encargo, retira solo el bloque. Las normas de `alfa/CLAUDE.md` se quedan y las antiguas no vuelven.

**Normas del repositorio que sí debes respetar**

- **Voces.** No añadas voces ni clips con palabras. Solo entran las que yo apruebe. Los dos personajes nuevos llevan efectos de sonido originales, sin frases.
- **Vestuario.** Siguen las fichas vistas desde arriba. No hagas retratos de cara, ya los rechacé.
- **Personajes nuevos y gachapón.** Déjalos disponibles desde el principio en la alfa mientras los pruebo. No los metas todavía en las tiradas ni en los canjes. Al terminar, propónme su rareza.
- **Guardado compartido con la beta.** Las dos versiones usan las mismas claves, y `asedio_pj` guarda la posición del personaje, no su ID. La posición de los nuevos en la alfa corresponde a otro personaje en la beta. Añádelos al final de la lista y comprueba que, tras jugar con ellos, la beta se abre sin errores y conserva desbloqueos y monedas.
- **Arte y créditos.** Usa las ayudas de efectos que ya tiene la alfa y conserva los créditos obligatorios de los iconos.

## 2. Primera corrección · Salir del agua de Namek

### Lo que explica el código de referencia

1. En `11-bucle.js`, `updatePlayer` obtiene `moveSpeed()`, aplica desplazamiento, límites y colisiones. Más tarde `update` llama a `mapUpdate(dt)`. El estado de terreno de un paso puede afectar al movimiento del siguiente. Distingue este desfase breve de un efecto permanente.
2. En `08-personajes2.js`, `charSpeedMult()` multiplica la velocidad por **0,6** mientras `P.wet > 0`. Hay otros modificadores de carga, animación, sinergia, personaje y modo.
3. En `12-dibujo.js`, `mapEvents(dt)` llama primero a `liquidsUpdate(dt)` y después, si el tiempo no está detenido, a `newMapsEvents(dt)`. En Namek, fuera de las islas, este último asigna `Q.wet = 0.25` a cada jugador vivo que no esté volando ni saltando. En tierra no lo renueva.
4. `liquidsUpdate` construye `game.liquids` solo con objetos de tipo `water`, `lavapool` y `puddle`. En la revisión analizada, `if (!L.length) return` aparece antes de descontar `dt` y de limpiar el efecto en muerte, vuelo o salto.
5. En `146-fotos.js`, `ftGen()` convierte los datos `sol` y `agua` en objetos `cdsol`. `FT.namek.gen` usa las islas de `FT_DATA.namek.isl`. El mar se determina con `!onIsland(x,y)`. Puede existir mar jugable con una lista convencional de líquidos vacía. La espuma o el dibujo del agua no controlan la velocidad.
6. Revisa también `oooEvents(dt)`. El hielo de Ooo aplica `wet` durante 0,15 s con la misma dependencia de limpieza. En `10-enemigos.js`, `travelTo` conserva los jugadores al cambiar de mapa. Comprueba si arrastran estados del anterior.

**Hipótesis principal de alta confianza.** En un mapa sin líquidos convencionales se renueva un temporizador que puede dejar de descontarse. Antes de editar, busca todos los lectores, escritores y rutas de limpieza de `wet` en la alfa actual. Confirma la hipótesis con una ejecución. Si ya no se cumple, mira la geometría de `onIsland`, el orden de los pasos, otros multiplicadores, la entrada y la corrección de red.

### Reproducción precisa

Usa un perfil de prueba aislado, modo Normal, Escopetera sin mejoras ni otras alteraciones. Obtén el ID desde `window.__asedio.chars`. Prueba primero en solitario. Las coordenadas son del mundo y se han contrastado con las formas estáticas del archivo de datos. Son puntos de ensayo, no grabaciones de una partida. Valida terreno, espacio y escala en la revisión actual antes de usarlos.

| Mapa | Trayecto sugerido | Qué comprobar |
| --- | --- | --- |
| Namek | Desde `(1320,1855)` camina al sur hasta `(1320,2050)` y vuelve por la misma línea. La orilla está cerca de `y=1946` | Tierra, mar y tierra firme. Mide con la misma entrada antes, durante y después. Repite al menos dos veces |
| Ooo | De `(1360,780)` a `(1360,500)` y vuelta. El cambio está en `y=640` | Entra en hielo y sal al Dulce Reino. Conserva la curación que le corresponde |
| Cubos | Localiza agua y lava reales en la partida | Comprueba la salida, el daño periódico, la sinergia local y la diferencia entre terreno y muro |
| Viaje | Entra al agua y viaja a una zona seca de otro mapa. Repite con portal normal y con `travel` de pruebas | No queda un penalizador del mapa anterior. Las auras y mejoras que deben viajar permanecen |

Para colocar el personaje en el inicio puedes usar un gancho de pruebas. **Cruza las fronteras caminando con controles reales.** No sobrescribas posición, velocidad ni `wet` en cada fotograma. Evita enemigos y obstáculos durante el ensayo aislado. Repite después en una partida normal bajo presión.

Registra por paso tiempo simulado, jugador, bioma, posición, dirección solicitada y salida real, `dt`, `wet` antes y después, `game.liquids.length`, suelo detectado, otros modificadores, contactos y velocidad efectiva. Proyecta el desplazamiento sobre la dirección solicitada y divide por el tiempo simulado. Compara tramos rectos sin choque ni giro. El desplazamiento en pantalla incluye la cámara y puede engañar.

**Criterio de aceptación.** Con el mismo personaje y modificadores, la velocidad de crucero en tierra debe volver al valor previo dentro del margen de medida. Como prueba inicial usa ±2 % en un tramo recto estable. Si mantienes la cola original, `wet` debe agotarse como máximo en 0,25 s en Namek o 0,15 s en Ooo, más el margen de un paso de simulación para el estado y del siguiente para el desplazamiento. Comprueba de nuevo al segundo y a los tres segundos, con espacio libre suficiente. Si no hay distancia, usa un giro controlado o un tramo seco equivalente. El valor base es la velocidad válida antes de mojarse, no una constante de la ficha.

### Qué tipo de arreglo buscar

- Haz que el estado de terreno caduque exactamente una vez por paso de simulación que deba avanzar. Los emisores activos lo renuevan según sus reglas. Una lista vacía puede ahorrar consultas espaciales sin impedir la caducidad. Respeta las duraciones, el orden y las excepciones. En el viaje, limpia o recalcula solo el efecto procedente del terreno abandonado.
- Conserva el frenado dentro del agua para aislar la corrección. No aumentes la velocidad global, no fuerces `P.speed` al valor inicial y no añadas un segundo reloj con `setTimeout`. No anules otros efectos vigentes. Comprueba congelación temporal, pausa, salto, vuelo, caída, reanimación y un jugador que entra mientras el otro sale.
- Repite a distintas cadencias, con un fotograma lento y en móvil simulado. Contrasta anfitrión e invitado. El invitado usa `guestPredict`, `moveSpeed`, `pushOutSolids` y reconciliación. Revisa qué viaja en `playerDelta` antes de cambiar el protocolo o descontar el estado dos veces.
- Una vez corregido, prueba por separado si la penalización actual del 40 % resulta excesiva al esquivar. Compara el diseño actual con una variante más suave o con salida inmediata. Cambia una variable cada vez y aplícala solo al terreno correspondiente. No alteres a la vez Ooo, Cubos y las habilidades.

**Amplía el diagnóstico.** Haz un inventario breve de estados capaces de robar control. Para cada uno identifica quién lo inicia, renueva y termina, qué reloj usa y qué sucede si se interrumpe por muerte, pausa, cambio de mapa o desconexión. Prioriza cargas y `animLock`, empujones, inmovilizaciones, deslizamientos, habilidades mantenidas, pérdida de foco, joystick cancelado, cierre de paneles y teclas que siguen pulsadas. Prueba que tras cada interrupción se recuperan movimiento, ataque y habilidad cuando corresponde. Guarda un caso repetible por fallo corregido.

## 3. Colisiones y mapas transitables y divertidos

Esta sección se hace en dos momentos. En la **prioridad 2**, corrige solo el comportamiento común del motor, sin retocar mapas concretos ni empezar la auditoría completa. En la **prioridad 4**, revisa cada mapa, sus objetos, recompensas, portales, jefes y apariciones.

### Qué hay que preservar

Quiero escenarios vivos con espacio para esquivar. Conserva las siluetas y la identidad de cada lugar. Un cartel, una flor o una taza pueden aportar vida sin bloquear. Una casa, una pared y una roca que ofrecen cobertura deben conservar coherencia visual. Separa lo que decora, lo que frena, lo que daña, lo que corta el paso y lo que para un proyectil. Una pila de adornos que funciona como una pared invisible es un defecto aunque cada pieza esté bien modelada.

### De dónde sale la colisión

- Sigue `genProps` y `pushOutSolids` en `13-mapas.js`. Cuando `ftOn()` está activo, muchas ubicaciones proceden de `ftGen` en `146-fotos.js`, de `145-mapas-datos.js` y del generador en `alfa/arte/`. Otros mapas generan paredes, puertas o bloques durante la partida. Verifica qué camino se ejecuta en cada caso.
- Cuando el mapa se genera desde arte, corrige el origen de los datos o una transformación mantenible y documentada. Revisa `arte/empaquetar.py` y el guion de cada mapa. Regenera solo lo necesario y comprueba que al volver a generar no se pierda la solución. Si mueves algo visible, alinea las variantes de escritorio y móvil. Evita borrar colisiones a mano de un archivo generado que se sobrescribirá.
- En `12-dibujo.js`, `pushOutWalls` trata rectángulos. La consulta `solidAt` descarta `low`, usa un radio reducido y una rejilla que ignora piezas pequeñas. Es inadecuada como única prueba de paso de un jugador. En una foto, `agua` puede indicar una zona infranqueable que deja pasar tiros. Poner `low: true` por sí solo no hace transitable esa zona.
- `pushOutSolids` resuelve primero muros, bloques mundiales para jugadores y después círculos. Ya intenta deslizar al jugador ante ciertos choques frontales. Investiga contactos múltiples, empujes que devuelven al interior del obstáculo anterior, centros que coinciden, esquinas cóncavas, bordes y cambios bruscos de dirección. Un mismo objeto visual puede tener muchos círculos solapados. No clasifiques la jugabilidad por el número bruto de formas.

### Dos puntos candidatos que debes intentar refutar

| Mapa y punto de partida | Punto interior a investigar | Comprobación |
| --- | --- | --- |
| Cueva de cristal · `cristal` · aprox. `(1600,1705)` | `(609,2509)` | Comprueba entrada y salida con radio 16, 24 y 26, después de un empujón y al perseguir un objeto |
| La Tierra de Ooo · `ooo` · aprox. `(1600,1600)` | `(2103,2999)` | Comprueba rutas desde el centro, alternativas para salir de la zona de fuego y desplazamiento de un aliado grande |

En una aproximación estática con `sol`, `agua` y `wall` expandidos por el radio del personaje, ambos puntos quedaron conectados al inicio para radio 16 y separados para 26. Se contrastó el tamaño grande con rejillas de 4 y 2 unidades y una prueba adicional permisiva en diagonal. Las estimaciones globales varían con la resolución. No cites porcentajes de mapa bloqueado sin validarlos. Puede tratarse de una zona inaccesible por diseño. Verifica que sean espacios relevantes, que puedan aparecer allí jugadores, enemigos, premios o portales y que el motor reproduzca el problema. No abras de oficio un hueco puramente decorativo.

### Auditoría de todos los mapas

1. Obtén el inventario real de `MAP_KEYS`, situaciones especiales y variantes. En la referencia hay 25 destinos base al excluir Aleatorio. Inspecciona por separado la ciudadela, las épocas de Agencia, el Laberinto, El Claro, los mapas con puertas, los bordes de Tren y Barco, el Reino Helado incremental y los cambios durante jefes o viajes. Genera varios diseños reproducibles donde intervenga el azar. Registra la semilla o captura el estado inicial sin cambiar el azar de producción.
2. Empieza por los dos candidatos, Namek y un mapa de control despejado. Continúa por zonas amplias con muchos adornos y por los interiores de Shibuya, Ciudad, Colegio, Nave y Súper. Evalúa pasillos, cruces, esquinas, mesas, sillas, postes, vegetación, rocas, puentes y huecos visualmente abiertos. Continúa con el resto aunque los primeros queden bien.
3. Usa el radio efectivo `Q.r`, incluidas transformaciones. La referencia tiene radios base de 13 a 26. Escopetera y Mago usan 16 y Gólem 24. Incluye el extremo grande real de 26 y los estados de tamaño variable. No reduzcas todas las hitboxes ni cambies el radio de daño para disimular un pasillo estrecho.
4. Calcula fuera del bucle de juego una máscara de centros válidos por radio. Expande círculos por su radio más el del jugador, usa distancia al punto más cercano en rectángulos, respeta límites, puertas, sólidos condicionales y bloques. Comprueba los segmentos entre celdas y evita cruzar esquinas diagonalmente de forma imposible. Repite con paso menor en puntos dudosos. Compara componentes conexas desde apariciones válidas, anchura útil, salidas alternativas, rodeos y bolsillos sin salida. Una ruta de un píxel sigue siendo mala para esquivar.
5. Superpón temporalmente estas formas a la imagen. Distingue suelo caminable, bloqueo físico, cobertura, peligros y zonas lentas con colores y etiquetas. Dibuja entrada prevista, recorrido real y contactos. Conserva vistas antes y después de las peores zonas. Usa un interruptor de desarrollo que quede desactivado en el juego normal.
6. Recorre los puntos conflictivos con el mismo movimiento que usa el jugador, en ambos sentidos. Prueba diagonales, presión sostenida, marcha atrás, giro, entrada analógica parcial, embestida, empujón, aparición junto a pared y cruce en cooperativo. Después repite con una oleada persiguiéndote, tratando de huir en círculo y de volver por otro lado. Compara atascos por minuto, tiempo perdido y distancia de desvío bajo la misma entrada.
7. Señala como candidato un intervalo de unos 0,4 s con intención de movimiento sostenida y progreso menor al 15 % de lo esperado en una ruta que debería ser válida. Es un umbral de investigación. Descarta empujar voluntariamente un muro, aturdimientos válidos, acciones que inmovilizan y fases sin control. Busca también vibración entre dos posiciones, teletransporte correctivo y pérdida del control lateral.
8. Clasifica cada hallazgo como bloqueo reproducido, paso incómodo, confusión visual, riesgo sin confirmar o restricción intencionada. Para cada mapa registra geometría y versión, radios, casos recorridos, peor punto, evidencia, arreglo y repetición. Una celda sin probar queda pendiente. No presentes un volcado de obstáculos como si fuera una partida jugada.

### Conservar antes que quitar

Toca solo los objetos con un problema demostrado. Prueba las soluciones en este orden y quédate con la primera que funcione bien.

1. **Ajustar la colisión** a la base real del objeto o quitársela si se entiende que se puede pasar por encima.
2. **Moverlo o agruparlo** unos pasos, sin deshacer la escena de la que forma parte.
3. **Hacerlo apartable** si es ligero, como un cubo, una silla, una caja vacía, un cesto o una maceta pequeña. Al empujarlo se desplaza o vuelca, pierde la colisión enseguida y se desvanece poco a poco. Nunca frena al jugador ni lo empuja hacia un peligro.
4. **Retirarlo** solo si lo anterior falla o queda peor. Apunta cuál, en qué mapa y por qué, y conserva su modelo y su código para poder recuperarlo.

Los objetos apartables son una propuesta. Si encuentras algo que se vea o se juegue mejor, úsalo y explica por qué. Pruébalos primero en un solo mapa con pocos objetos y extiéndelos si mejoran la partida. Ten en cuenta que:

- Muchos objetos están pintados en la foto del mapa. Para apartarlos hace falta separarlos en una pieza propia y rehacer el fondo sin ellos. Si no compensa, usa los pasos 1 o 2.
- Lo pesado no se mueve. Árboles, rocas, muros, estatuas y coberturas importantes siguen firmes, y a simple vista debe distinguirse qué se aparta.
- En cooperativo, el anfitrión decide y todos ven lo mismo. Vuelven a su sitio en cada partida nueva.
- No deben costar rendimiento con muchos enemigos ni llenar de ruidos el combate.

### Qué corregir y cómo comprobarlo

| Problema | Intervención preferida | Condición para aceptarla |
| --- | --- | --- |
| Adorno pequeño que corta el paso | Sigue el orden de «Conservar antes que quitar» | Su aspecto comunica si se puede atravesar y el jugador deja de engancharse |
| Árbol, mesa o estatua que bloquea más de lo que se ve | Ajusta el apoyo físico al tronco, patas o pedestal. Acerca o separa objetos para que los huecos sean legibles | Se entiende por dónde pasar al tamaño normal de cámara, con disparos y enemigos encima |
| Calle sin salida accidental o cruce demasiado estrecho | Redistribuye objetos para crear una vía de escape y, donde proceda, un circuito de vuelta | Se puede esquivar con un personaje grande sin eliminar coberturas útiles |
| Esquina que retiene al jugador aunque haya paso | Conserva la parte tangencial del movimiento al rozarla. Si se demuestra necesario, resuelve varios contactos con un límite de iteraciones y una salida estable | Sin rebotes, aceleración gratuita, deslizamiento automático excesivo ni paso al otro lado de un muro |
| Embestida, empujón o salto que deja al jugador dentro de una pared | Verifica el trayecto y la posición final respetando las excepciones propias de esa habilidad. Evalúa barrido o subpasos locales cuando haya saltos de colisión | La acción termina en una posición válida del lado correcto. El jugador puede volver a moverse |
| Puerta o geometría cambiante que encierra | Verifica ocupación antes de cerrar, actualiza las consultas espaciales y resuelve solapamientos hacia un espacio válido | No se encierra al jugador ni se le manda al otro lado de una barrera intencionada |

Usa rutas amplias en zonas de combate abierto y conserva la tensión de un pasillo estrecho donde esté diseñada. Busca dos salidas razonables en los focos de combate que las necesiten. No conviertas los laberintos en explanadas. **Quitar es el último recurso.** Estos mapas han costado mucho trabajo y quiero conservarlo. Sigue el orden de «Conservar antes que quitar». Mantén su riqueza con detalles sin colisión en los márgenes, suelo, sombras, luces y movimiento ambiental. Evita la reaparición del defecto con un control de recorridos al regenerar escenarios.

### Casos de alto impacto que suelen escapar a una prueba visual

- **Recompensas.** En `10-enemigos.js`, `spawnItemNear` puede elegir coordenadas por distancia y límites sin validar la ruta. Comprueba también los puntos recibidos de otras funciones. En `11-bucle.js` se recoge según el radio del jugador más 18 unidades en esta revisión. Lo importante es alcanzar la zona de recogida antes de que caduque. Distingue recoger a través de un muro de poder llegar por un trayecto válido. Mantén el lugar y sentido del botín siempre que sea posible.
- **Portales y compañeros.** `spawnPortal` reintenta posiciones locales. Prueba si el último candidato sigue bloqueado o está en una región aislada. Verifica entrada, destino y todos los jugadores tras `ftInicio`, `spawnGuest`, `travelTo` y reanimación. Comprueba que al entrar a mitad de partida el invitado no aparece dentro de una pared. Si hace falta reubicar, busca un punto cercano, alcanzable y del lado correcto, con límite de intentos.
- **Jefes.** `startBoss` reduce la arena de 1100 a 470 de radio objetivo, recoloca jugadores y filtra muros próximos. Los sólidos circulares siguen otra ruta. Prueba el cierre cerca de paredes, bordes y grupos de rocas. Busca conflictos entre `keepInArena` y `pushOutSolids`. Comprueba margen para esquivar, acceso a las recompensas, correspondencia entre foto y colisión y estado de los muros al terminar. Si falla, ensaya una ubicación de arena válida antes de vaciar el mapa o conceder invulnerabilidad.
- **Enemigos.** `102-rutas.js` ya proporciona un campo de distancias para los enemigos. Su rejilla aproximada, tolerancias y alcance limitado no certifican el paso de un jugador grande. Revisa `pfSignature`, el refresco del campo y las rejillas cuando una puerta o sólido cambia de sitio sin cambiar el recuento. Reproduce el fallo antes de modificarlo. Verifica que los enemigos terrestres puedan llegar, que las excepciones de vuelo se mantengan y que no aparezcan oleadas atascadas fuera de vista.
- **Rendimiento.** El recorrido por `solids` se repite en actores y hay mapas con miles de formas, algunas solapadas. Mide primero cuánto cuesta. Si domina el tiempo de fotograma, prueba una consulta de proximidad para círculos de radio variable que conserve los obstáculos pequeños, los marcados como bajos y un orden estable. Comprueba resultados contra una búsqueda completa. Mantén las pruebas de conectividad pesadas fuera del camino crítico.

**Cierre de esta tanda.** Conserva una prueba de regresión para Namek y Ooo, una para los pasos que se hayan reparado y otra para apariciones. Antes de seguir puliendo un mapa verifica que un jugador corriente y uno grande pueden completar sus recorridos esenciales sin una habilidad especial, salvo mecánica explícita. Si hay un bloqueo reproducible en otra zona, trátalo como trabajo prioritario. Mantén una cola corta de casos pendientes y corrige el peor en cada iteración.

## 3B. Dos incorporaciones jugables · Maestro de las Sombras y Rey de las Bestias

**Implementa los dos personajes en la alfa como parte del grupo seleccionado de ocho.** Hazlo tras arreglar el movimiento y las colisiones comunes, sin esperar a la revisión de los mapas. Primero revisa si ya existe trabajo sobre alguno de los dos. Aprovecha lo que funcione y completa una partida real con cada uno. Si se parte de 138 IDs y faltan ambos, el resultado será de 140. Conserva los índices de todos los que ya existían. Esta sección define sus mecánicas. Las secciones 4 a 8 definen el acabado y las pruebas que deben superar junto al resto del grupo.

Trabaja directamente en el código de la alfa con este documento como encargo completo. Observa primero cómo funciona un personaje de AIX en la revisión actual. Usa los sistemas de combate, progresión, sonido y red del propio juego. La implementación debe poder completarse sin archivos adjuntos adicionales.

### Maestro de las Sombras · ID propuesto «umbrarca»

Quiero jugar a entrar en una oleada, absorber las sombras de quienes derribo y decidir cuándo gastarlas. Una marca visible en el suelo me permite volver a una zona que acabo de despejar. El objetivo es que pueda provocar una persecución y aprovecharla para tender una emboscada.

| Entrada | Comportamiento que debe poder probarse |
| --- | --- |
| Básico · Garra del umbral | La mano abre una grieta que viaja por el suelo hasta el objetivo. Surgen garras bajo hasta tres rivales del cono. Distingue el gesto, la trayectoria y el lugar del impacto. Escala de partida de 164 unidades, 2,85 ataques/s y 17 de daño base, con coeficiente 1,15. |
| Pasiva · Absorción | Cada baja directa válida otorga una sombra hasta seis y coloca una marca en el lugar de la última baja durante 6 s. Se ve el fragmento ir hasta la palma y encenderse una de sus seis fisuras de luz. Excluye jefes, muñecos, bloques, objetos destructibles, aliados y bajas de invocaciones. Solo se cobra una vez por enemigo y por su autor. |
| Espacio o clic derecho · Paso umbrío | Si apunto a la marca válida dentro de unas 219 unidades y hay paso, salto a ella. Si apunto en otra dirección, proyecto una sombra y me desplazo hasta 134 unidades. Dejo una marca de retorno en el origen durante 6 s y golpeo en un radio de 72 al llegar. Recarga inicial de 3 s. Una previsualización indica dónde caeré y si puedo volver. |
| C desbloqueada · Corte de espectros | Invoca un aliado base y gasta grupos completos de tres sombras para añadir hasta otros dos. Con cinco obtengo dos y conservo dos cargas. Con seis, tres y quedo a cero. Atacan durante 6 s. Son ayudantes temporales, sin colisión, botín propio, absorción ni cadenas de invocación. Recarga inicial de 11 s. |
| Q · Dominio del eclipse | Durante 8 s un círculo de unas 164 unidades acompaña al jugador. Reduce el movimiento de rivales ordinarios dentro del dominio y hace aparecer tres espectros adicionales. Con C activa el máximo simultáneo es seis. Destaca el borde, los ataques y la salida. El compañero conserva visión, lectura del suelo y sus propios controles. |

**Aspecto.** No es un mago con capucha. Es **una sombra viva con forma humana**.

- Cuerpo casi negro y opaco, con volumen que se lee por un canto de luz fría muy fino. La silueta manda sobre el detalle.
- Dos ojos blancos sin pupila, lo más brillante del personaje. Desde arriba, inclina la cabeza lo justo para que se vean y giren hacia donde apunta.
- El borde del cuerpo no es liso. Se deshilacha en jirones cortos de sombra que siguen el movimiento con retraso y se recogen al parar. En lugar de pelo, una corona irregular de humo sólido.
- **Seis fisuras de luz blanca** repartidas por hombros, espalda y brazos. Cada sombra absorbida enciende una, así que se ve cuántas cargas quedan sin mirar el marcador. Al gastarlas se apagan. Con seis, el cuerpo parece a punto de romperse.
- En reposo está inquietantemente quieto y su sombra del suelo se mueve por su cuenta. Al andar se desliza. Al atacar, el brazo se alarga y se afila.
- En Q las fisuras se abren y la oscuridad sale de dentro del cuerpo. Los espectros de C son versiones más pequeñas y simples, sin fisuras, para no confundirlos con él.
- Debe leerse en suelos oscuros. Comprueba el canto de luz y los ojos en Cueva, Halloween y Nave, y también sobre Nieve. El violeta queda solo como matiz del borde y de los efectos.

**Movimiento y sonido.** Al lanzar Q, separa las manos, recoge los fragmentos hacia la palma, baja el centro de gravedad y toca el suelo para extender el eclipse. La grieta emerge del contacto real. Da una identidad distinta a absorción, salto y orden de ataque. Filtra la cola del salto y agrupa el sonido de los espectros para que seis golpes simultáneos no saturen el audio.

### Rey de las Bestias · ID propuesto «reybestias»

Quiero elegir entre prolongar el combo del bastón y gastar el salto para cambiar el tipo de ataque. Es **un guerrero mono inspirado en el Rey Mono de la leyenda china, Sun Wukong**, el de «Viaje al Oeste».

**Aspecto.** Diseño propio de Asedio, creado a partir de la leyenda.

- Mono ágil y fuerte, de hombros anchos y cintura estrecha, con brazos largos y manos grandes. Pelaje dorado ceniza, cara clara y mirada desafiante. La cola es larga, visible desde arriba, y ayuda a leer el giro y el impulso.
- Diadema de oro y dos plumas largas de faisán hacia atrás, que se arquean al correr y al frenar. Son su seña desde la vista cenital.
- Cota de malla dorada ligera, faldón de piel de tigre, botas de nube y detalles de jade. Metal, pelo y tela deben distinguirse como materiales.
- El bastón de hierro oscuro con remates de oro es tan importante como él. Largo y pesado. Al extenderse, crece de verdad y proyecta su sombra.
- **Cómo lo lleva.** En reposo y al andar o correr lo sujeta con una mano, **en diagonal por detrás, pegado a la espalda**, con los extremos asomando a los lados. No va con el palo por delante. La otra mano queda libre y acompaña el movimiento. Desde arriba se ven la cabeza y los hombros por encima del bastón, que pasa por detrás de ellos.
- **Al atacar,** lo saca desde la espalda con un giro de hombro y cintura, lo agarra con las dos manos durante el golpe y, al terminar el combo, lo devuelve atrás con un giro fluido. El primer golpe sale al instante: sacar el bastón forma parte del ataque y no añade retraso. Entre golpes seguidos no vuelve a la espalda.
- Actitud burlona y segura. Si pasa un rato quieto, hace girar el bastón, se apoya en él o se rasca, y luego lo devuelve a la espalda. En combate es bajo, elástico y acrobático, con golpes de cuerpo entero.
- Todas las formas conservan la diadema dorada y un detalle de jade, para que siempre se sepa que es él.

**No copies el Wukong de League of Legends ni el de otro juego, película o serie.** Tampoco uses sus modelos, texturas, nombres de habilidades, voces ni sonidos. Si el resultado se confunde con uno de ellos, cámbialo. Crea las formas y los efectos desde cero.

- **Básico en forma base.** Dos golpes de vara de unas 117 unidades. El tercero extiende el arma hasta unas 177 y golpea más fuerte. Parte de 16 de daño base y 3,3 ataques/s. Al cortar el combo durante unos 0,94 s se reinicia. Durante el golpe, apoya las dos manos en el arma, desplaza la de delante y muestra la extensión desde el extremo del bastón. Un solo impacto por enemigo y golpe.
- **Espacio o clic derecho.** Salto dirigido con cambio cíclico de forma. Tigre, gorila, águila, dragón y vuelta al tigre. Muestra la forma siguiente antes de pulsar. Cada forma dura hasta 6 s. Un nuevo salto con la habilidad disponible cambia a la siguiente. Al expirar la forma vuelve el bastón y se conserva la posición del ciclo. Empieza con recarga de 2,6 s y desplazamiento de 89 unidades. El águila puede llegar a 155. Prueba que se puede elegir la siguiente forma bajo presión y que el aterrizaje permite contraatacar.
- **C desbloqueada · Mil pelos.** Como en la leyenda, se arranca unos pelos, los sopla y se convierten en dos dobles suyos. Se distinguen del original por un tono más dorado y translúcido. Los dos dobles temporales atacan blancos visibles durante 6 s. Empieza con 12 s de recarga. Deben sentirse como acompañantes que pegan, con un gesto propio legible. No pueden lanzar C o Q, recoger objetos, frenar a un jugador ni multiplicar recompensas.
- **Q · Quilin celestial.** Clava el bastón, se ilumina el jade de los remates, el cuerpo se apoya en cuatro patas, aparecen astas y arranca la tormenta. Durante 10 s dispara un rayo que puede saltar a tres objetivos adicionales distintos, a un máximo inicial de 118 unidades entre objetivos, con daño decreciente. Comprueba línea de visión en cada tramo. Espacio mantiene el salto sin cortar el Quilin. Al terminar vuelve a la forma base sin recuperar gratis la ulti ni reiniciar enfriamientos.

| Forma | Ataque y decisión | Qué tiene que resultar reconocible |
| --- | --- | --- |
| Tigre | Garras rápidas a corto alcance para rematar objetivos sueltos | Carrera baja, hombro alterno, tres trazos unidos a cada zarpazo y retirada breve |
| Gorila | Golpe pesado y lento en área alrededor del cuerpo para abrirse paso | Manos en alto, apoyo de nudillos y onda que nace al tocar el suelo. Respeta las inmunidades |
| Águila | Abanico estrecho de plumas a distancia y el salto más largo para reposicionarse | Alas articuladas, sombra de suelo separada durante la elevación y aterrizaje claro |
| Dragón | Aliento ígneo en cono para castigar una fila o un grupo | Cuello orientado, mandíbula, inhalación y fuego emitido desde la boca. Corta el efecto al llegar a coberturas |
| Quilin | Descarga en cadena para enlazar grupos dispersos | Astas iluminadas, pezuñas y trayectoria legible de cada arco de energía |

Distingue las formas por postura, movimiento, alcance, sonido e impacto aunque se desactive la mayoría de partículas. No basta con recolorear la ficha. Ajusta anatomía, silueta y poses a tamaño de partida. Para la transición, prepara piezas y poses de apoyo, impulso y recuperación. Si usas Blender, conserva las fuentes y exporta al formato que ya consume el navegador.

### Integración y aceptación de las dos altas

1. **Registro.** Confirma el orden de scripts en «alfa/index.html». En la referencia se puede ampliar CHARS al terminar «02-personajes.js» antes de que «03-mejoras.js» recorra los personajes. Mantén identificadores libres y estables. Elige un módulo aislado si encaja con HEAD. Evita reutilizar el ID «sombra» o alterar un personaje anterior. Incluye nombres, descripción, ficha, barras, rol, selección, presentación y controles. Déjalos accesibles para probar en la alfa. Conserva el coste, la rareza y los desbloqueos del resto. No modifiques por tu cuenta la economía del gachapón.
2. **Combate.** Verifica los puntos de entrada de AIX en «96-ias.js», «06-combate.js», «07-ultis.js», «09-evoluciones.js» y «11-bucle.js». Registra la segunda habilidad en EVO antes de calcular EVO_TIER. Conserva el requisito de evoSec, el multiplicador de recarga y el bloqueo de la ulti. No añadas un segundo manejador de teclado. Prueba C antes y después de desbloquearla en una partida normal. Comprueba que las mejoras ofrecidas tienen efecto y no aparecen opciones inútiles para el kit actual.
3. **Movimiento.** Mantén un radio jugable estable de partida de 16. Valida toda la trayectoria con el volumen real del jugador, límites, muros, bloques y anillo de la arena. En la referencia «losBlocked» omite segmentos inferiores a 20 unidades. Para un salto o retorno usa también la resolución física de obstáculos o un barrido equivalente. Detente en el último tramo válido. No atravieses esquinas, no dejes invulnerabilidad, vuelo o velocidad residual y no consumas el salto en un intento enteramente bloqueado sin explicar por qué. Prueba la salida del agua caminando, saltando, volviendo por una marca y al terminar una transformación.
4. **Dibujo y audio.** Revisa «14-aspecto.js», «131-vida.js», «151-volumen.js», «153-manos.js», los efectos de Fulgor y los ganchos de suelo y aire de AIX. Evita dobles manos, doble sombra, recorte de armas largas y destellos que traspasen una pared donde se detuvo el daño. Usa la pose de la sección 7 como origen de los ataques. Crea sus modelos, gestos y sonidos propios y compruébalos en las mismas condiciones que los demás integrantes del grupo.
5. **Cooperativo.** El anfitrión manda sobre daño, marcas, saltos, recursos y cambios de forma. Guarda en cada jugador estado compacto y serializable. Revisa qué replica «playerDelta» en «15-online.js». Dibuja con el jugador que corresponda aunque sea el invitado. Mide coste en red, evita mandar objetos de enemigos y borra actividad pendiente al morir, viajar o reiniciar. No recojas bajas del otro jugador. Comprueba invitado con ambos personajes, dos Maestros a la vez y dos Reyes en formas diferentes.
6. **Pruebas reproducibles.** Ejecuta combinaciones de cero a seis cargas, marca caducada, marca detrás de una pared, muerte en el mismo instante que el impacto, C con Q, objetivo invulnerable, pérdida de foco, cambio de mapa y reaparición. Para el Rey prueba tres golpes seguidos, interrupción del tercero, cuatro saltos, caducidad de cada forma y definitiva durante una transformación. El rayo no debe volver a un objetivo ya alcanzado. Compara los guardados antes y después y abre una partida antigua.
7. **Equilibrio.** Usa los números anteriores como hipótesis ajustables. Compara en al menos tres semillas repetibles con personajes de función parecida en el mismo modo, nivel y mejoras. Mide tiempo para despejar oleadas, daño recibido, uso por forma, supervivencia, eficacia contra jefes, tiempo sin decisiones, legibilidad y coste en móvil con efectos bajos. Evita que una forma vuelva inútiles las demás o que las invocaciones ganen sin participación. Anota cualquier ajuste y su motivo. Incluye un ejemplo real en el que convenga esperar y otro en el que convenga gastar la habilidad.

**Comprobación de las mecánicas.** Muéstrame cómo elegirlos y desbloquear C. Aporta una secuencia por personaje en partida con controles, una prueba como invitado y una comparación del estado anterior y posterior a morir o cambiar de mapa. Diferencia simulaciones, resultados en navegador y sensaciones pendientes de jugadores reales. La mera aparición en el selector o una nota gráfica alta no demuestra que funcionen.

## 4. Que la partida merezca repetirse

Una vez recuperado el control, dedica el siguiente esfuerzo a las decisiones de combate. Una prueba de conectividad puede detectar que la ruta existe, pero no si resulta divertida. Juega hasta el primer jefe con y sin los cambios. Repite con otro estilo de personaje y en cooperativo. Incluye una partida prolongada para ver si el problema reaparece cuando aumenta la densidad.

Estudia `03-mejoras.js`, `04-estado.js`, `05-base.js`, `09-evoluciones.js`, `10-enemigos.js` y `11-bucle.js`. Las referencias actuales de Normal son 25 s por oleada ordinaria, 7 s de descanso y jefe cada cinco oleadas. Las mejoras se acumulan en `pendingUps`. V abre las cartas y en cooperativo se espera a quienes tengan elecciones pendientes. El jugador puede estar guardándolas deliberadamente.

Prueba estas hipótesis y conserva las soluciones que mejoren la experiencia.

- **Primeros segundos.** ¿Se entiende adónde ir, qué disparo ha acertado y por qué he recibido daño? Compara apuntado manual, P y L, ratón, controles táctiles y disparo sostenido. Ajusta respuesta visual y sonora antes de alterar velocidad o aceleración. Un giro rápido debe sentirse inmediato incluso con una animación pesada.
- **Decisiones.** En `rollChoices`, `showCards` y `applyChoice`, muestra con claridad qué cambia al elegir una carta, con valores reales cuando estén disponibles. Diferencia una mejora pasiva de una acción nueva. Al conseguir C enseña qué permite hacer y cómo probarla sin abrir otro cuadro. Respeta las condiciones de aparición, rarezas, cofres y elecciones pendientes de los demás.
- **Ritmo.** Mide tiempos sin blancos, amenazas simultáneas, frecuencia de interrupciones y cuánto cuesta volver a actuar. Si hay descansos vacíos, prueba aprovecharlos para anticipar el siguiente peligro o sugerir una elección pendiente. Si todas las oleadas se juegan igual, ensaya una variación legible de formaciones o prioridades con enemigos existentes. Compara manteniendo parecido el presupuesto de amenaza. Evita limitarte a sumar vida y enemigos.
- **Resultado.** Aprovecha los datos reales de `stats`, el resumen de mejoras y `161-final.js`. Ayúdame a entender qué me derrotó cuando haya datos fiables y qué podría probar en otra partida. Repetir debe seguir siendo inmediato. Nada de esperas o premios artificiales para retenerme.

**Experimento jugable prioritario.** Busca dos oleadas en las que ahora baste hacer lo mismo. Compara la primera versión con otra que plantee dos decisiones distintas usando enemigos y señales que ya existan. Por ejemplo, una aproximación desde dos flancos con un hueco visible para reposicionarse y una presión posterior en la que puedas ir a por una amenaza a distancia o recoger una mejora asumiendo riesgo. Aprovecha la forma de cada mapa. En pasillos reduce los cierres inevitables. En zonas abiertas evita que todo se resuelva manteniendo una sola dirección. No bloquees todas las salidas ni generes enemigos sobre el jugador.

Compara con la misma dificultad, duración y progresión iniciales. Registra tiempo hasta la primera decisión, tramos sin amenazas alcanzables, daño durante encierros, giros de huida, variedad de cartas elegidas y tiempo hasta volver a jugar. Interpreta cada medida con el vídeo. Moverse más puede indicar frustración. Si una variante es peor, reviértela y ensaya otra. Un agente que sobrevive más tiempo no demuestra mayor diversión. Si dispones de opinión humana, prioriza dónde se pierde el interés, cuándo se siente injusto y qué motiva una segunda partida.

**Otro experimento si el diagnóstico lo justifica.** Comprueba qué anticipa hoy el HUD antes del primer jefe. Aprovecha el descanso existente para hacer legible un peligro real y recordar una elección pendiente, solo si mejora la decisión. No fuerces el menú ni vuelvas a sortear las cartas. Descarta el aviso si estorba tras varias partidas.

Separa los retoques de presentación de los experimentos que cambian las reglas. Compara cada experimento con la versión anterior en condiciones parecidas y deja una forma sencilla de revertirlo. Mantén la identidad de Horda, Jefe tras jefe, Caos, Diario, Laboratorio, inspección y el modo incremental de Reino Helado en `130-deshielo.js`. No apliques descansos, relojes ni recompensas de Normal a todos.

### Cambios de equilibrio permitidos

Puedes cambiar daños, recargas, vida, velocidades, oleadas o reglas **solo si el análisis demuestra que hace falta**. Esta autorización sustituye, para este encargo, la prohibición de `CLAUDE.md`. Antes de aplicar uno:

1. Describe el problema con una partida que lo reproduzca, no con una impresión.
2. Comprueba que no viene de un fallo de movimiento, colisión, claridad o efectos. Si es así, arregla eso.
3. Prueba el cambio más pequeño que pueda resolverlo, una variable cada vez, en al menos tres partidas comparables, en solitario y en cooperativo.
4. Mira a quién más afecta. No retoques en bloque a toda la plantilla ni cambies a un personaje ajeno a los ocho salvo que un fallo demostrado lo exija.
5. Aplícalo solo si mejora con claridad. En un commit aparte, apunta en `PROGRESO.md` el valor anterior, el nuevo, el motivo y la prueba. Si hay dudas, no lo cambies y déjalo como propuesta.

Enséñame la lista completa de cambios de equilibrio en el informe final.

## 5. Sonido y respuesta del combate

Mi queja principal es la fatiga por sonidos insistentes. Trabaja el timbre, el ritmo, el silencio y las prioridades de mezcla. Bajar el volumen de todo no resuelve el problema.

1. Sigue `sfx`, `killChime`, `tone` y `noiseBurst` en `01-nucleo.js`, `auPide`, `auToca`, `auSfx`, `auSalida` y `auAire` en `156-sonido.js`, las voces de `19-voces.js` y los eventos de `15-online.js`. Ya existen síntesis en segundo plano, variantes, límites por tipo, compresión, eco por entorno y los estilos Con cuerpo y Clásico. Mantén disponibles los ajustes, incluido silencio, ambiente y voces.
2. Captura en frío y en caliente el primer disparo, disparo mantenido, 6 s de ulti de Escopetera, gemas en cadena, racha de bajas, Rockera, jefe, dos jugadores y cambios rápidos de menú. Registra por familia los eventos pedidos, emitidos y descartados, variantes consecutivas, simultaneidad y picos. Incluye sonidos que no pasan por `auSfx`. Comprueba qué se oye cuando aún no existe el búfer y se recurre a otra ruta. Trata estas posibilidades como hipótesis.
3. Prioriza arreglos audibles. Prueba variantes sin repetición inmediata cuando haya suficientes, agrupa impactos de múltiples perdigones y recogidas masivas, suaviza los agudos y las colas que se acumulan. Que se distinga disparar al aire de acertar. Da espacio a peligro, daño propio y habilidad lista. Conserva la precisión de la Rockera. Evita perder avisos porque otro jugador disparó el mismo tipo de sonido.
4. Escucha por separado el acceso a la base, la selección y el portal. Actualmente `ptFuera` usa el sonido de subir de nivel y el portal combina ulti y magia. Prueba una familia breve y reconocible de sonidos originales de interfaz, distinta de las recompensas de combate. Evita reiniciar colas o dejar voces al salir.
5. Prepara comparaciones A/B de la misma escena a sonoridad percibida similar y una sesión sostenida de 20–30 minutos. Si no puedes escuchar de verdad, entrega clips reproducibles y deja el juicio auditivo pendiente. Un gráfico de frecuencias, una medición de picos o una simulación sin salida de audio no demuestran que algo resulte agradable.

**Prueba de sonido de los ocho.** Escucha el ataque básico en ráfagas y sostenido, un acierto, un fallo, la habilidad principal, C y Q de cada personaje. Con el Maestro, combina la invocación con el eclipse hasta tener seis espectros y comprueba que aún se oye el aviso de peligro. Con el Rey, distingue la extensión del bastón, las cuatro formas normales, los dobles y el Quilin. Evita que una cadena de rayos repita el sonido completo de la ulti en cada blanco.

Para evaluar la mezcla, comprueba que las amenazas decisivas se distingan tanto al disparar rápidamente como con otra persona al lado. Si los controles existentes se quedan cortos, prueba ajustes por familia y una reducción de intensidad para largas sesiones. Preserva los valores anteriores con una migración compatible. No introduzcas sonidos de pasos repetitivos para “dar vida” a escenarios que ya saturan el oído.

## 6. Recorrido completo e interfaces

Usa Escopetera y Mago como referencia común para el primer recorrido. Después comprueba la selección, el gesto de confirmación, el paso por el portal, la llegada y el primer ataque con cada uno de los ocho. Para los dos personajes nuevos, conserva una grabación de la primera versión funcional y compárala con el acabado final en la misma escena.

1. Abre la portada, entra en la ciudadela, prueba el Vestuario y el patio de armas. Usa los muñecos y el pedestal que carga la ulti.
2. En la Mesa de mapas cambia de Bosque a Nieve, vuelve a cambiar rápido, pulsa Listo, sigue la guía hasta el portal y entra. Comprueba también qué ocurre al moverte durante el recorrido de cámara.
3. En Bosque juega la primera oleada en Normal. Ataca, falla, acierta, recarga cuando corresponda, usa la habilidad, recoge gemas, gasta una mejora pendiente con V y prueba la definitiva. En Nieve comprueba contraste. Lleva otra partida hasta el primer jefe con progresión natural.
4. Muere, mira los resultados, pulsa Jugar otra vez y luego vuelve a la base. Repite con un invitado. Si el primer ensayo completo requiere muchas iteraciones, entrega primero mejoras pequeñas verificadas que se puedan jugar.

**Portada y base.** En `152-portada.js`, `ptPinta` ya sobrevuela escenarios y `ptFuera` levanta la portada. El bucle de `15-online.js` mantiene la base preparada debajo. Conserva Jugar, Opciones, Enter, Espacio y toque. Haz que el movimiento desemboque en el personaje que controlo. Evita un segundo arranque, música o voces antes del gesto de usuario y clics que atraviesen la portada.

**Paneles.** Sigue `showOverlay`, `openPanel` y `closePanel` en `04-estado.js` y `05-base.js`, y las reglas de `alfa/css/estilo.css`. Inspecciona qué pantallas ya tienen entrada y cuáles se cortan al desaparecer. Conserva las que funcionan. Diseña entradas, salidas, vuelta atrás, foco, pulsación, selección, compra y recompensa con respuestas diferentes. La confirmación empieza en el siguiente fotograma disponible. Al cerrar, el panel deja de capturar entradas de inmediato. Una animación vieja nunca debe cerrar la pantalla nueva.

Recorre Vestuario y aspectos, Mesa de mapas, Sinergias, Mejoras, Logros, Gachapón y canje, Amigos, Opciones, pausa, cartas, forja cuando proceda, derrota, récord y regreso. Prueba teclado y táctil, pulsaciones rápidas, Esc durante una transición, desplazamiento largo y rotación de pantalla. Respeta movimiento reducido, temblor desactivado y efectos bajos. Evita animar por igual todos los botones o hacer sonar cada paso del puntero.

**Mesa de mapas.** `buildMapButtons` reconstruye la cuadrícula al seleccionar. Mide el coste, la continuidad de foco y el reinicio de la miniatura. Si conviene, actualiza solo la selección anterior y la actual. Reutiliza `mapaMini`, `mapaVivo`, `mapaCv` y `mapaNom`. Haz que se entienda de qué tarjeta procede la vista grande. Mantén el desplazamiento y evita que una imagen que cargue tarde sustituya a la nueva. Al cerrar, cancela trabajo invisible. Seleccionar guarda el destino. Listo cierra la mesa y devuelve el control a la base.

**De la mesa al portal.** En `134-ciudadela.js` ya existe el recorrido de luz `CD.ondaP`, `cdOnda` y `cdCine`. Se puede interrumpir andando. En `05-base.js`, `lobbyUpdate` inicia `lobbyAnim.phase === 'war'` para el anfitrión o el jugador solo. El remolino dura unos 0,55 s y llama a `newGame`. Usa un detalle reconocible del destino que aparezca en la miniatura, el portal y la llegada. Por ejemplo, nieve impulsada por el remolino que se posa al aparecer. Mantén control y orientación, evita otro fundido blanco y no alargues el trayecto por sistema.

**Llegada y repetición.** En Normal, `newGame` inicia el reloj de combate con `spawnT` de 1,2 s. No escondas enemigos ni gastes tiempo de juego bajo una cinemática. Usa una llegada breve que se pueda interrumpir al moverse o atacar y mantén la puntería bajo el cursor. Disminuye el movimiento al repetir. La llegada se resuelve una sola vez por entrada. Distingue la base, la inspección, el reintento directo, `travelTo` en mitad de partida y el portal de batalla. Revisa `160-llegadas.js` antes de reutilizar sus portales y entradas de jefes. No reinicies una partida al viajar. En Aleatorio revela el destino real elegido una sola vez. En Diario respeta el personaje prestado y el mapa fijado. El invitado sigue al anfitrión.

## 7. Modelos y animación del grupo de ocho personajes

Organiza el trabajo en cuatro parejas. Las parejas sirven para compartir soluciones técnicas. Evalúa y documenta cada personaje por separado, con el mismo nivel de exigencia.

| Pareja | Personajes | Qué conviene resolver juntos |
| --- | --- | --- |
| 1 | Escopetera y Mago | Agarre, puntería y salida de proyectiles o magia |
| 2 | Chef y Gólem | Lanzamiento de objetos, peso, apoyo y recuperación |
| 3 | Rockera y Médico | Ritmo, precisión del gesto y efectos sostenidos |
| 4 | Maestro de las Sombras y Rey de las Bestias | Invocaciones, cambios de forma, contacto con el suelo y coordinación de varias figuras |

**Aplica a cada uno de los ocho el ciclo completo.** Revisa modelo, silueta y materiales, poses de selección y llegada, reposo, desplazamiento, giro, básico, habilidad principal, C, definitiva, pasiva si existe, impactos, recuperación, derrota y regreso. Ajusta la respuesta de los controles, el origen de cada efecto y el sonido asociado a cada gesto. En los dos nuevos, comienza este trabajo durante la implementación de la sección 3B y vuelve a comprobarlo con las mejoras comunes activas. La cuarta pareja completa el grupo seleccionado.

**Modelado.** Inspecciona la ruta de dibujo de cada ID y aspecto. Revisa `14-aspecto.js`, `131-vida.js`, las fichas 132, 133, 139, 140 y 142, `153-manos.js`, los módulos particulares y los recursos de `alfa/arte/`. Algunas fichas se redefinen más tarde. Comprueba qué versión se ejecuta. Mejora silueta, volumen, proporciones, separación de manos y arma, ropa, material y sombras de contacto. Revisa a tamaño real en la arena y ampliado en Vestuario. Una mejora que solo se nota con mucho zoom es secundaria.

Para la primera pareja haz una prueba visual de articulaciones y piezas modeladas. Usa Blender para preparar piezas, poses o secuencias si aporta una ventaja visible. Aprovecha el dibujo procedural existente para apuntar libremente. Evalúa rig, cinemática inversa o atlas solo donde resuelvan problemas demostrables. Mide nitidez, memoria, carga y fluidez en móvil. Evita imponer un cambio de motor o crear 138 esqueletos antes de probar la primera pareja. Conserva fuentes y un procedimiento reproducible para generar los recursos modificados.

**Prueba de aceptación visual.** Entrega para cada uno de los ocho una secuencia breve a velocidad real y otra a cámara lenta del mismo movimiento, con vista de juego y detalle. Incluye un pase con los efectos decorativos apagados. Quiero poder ver la transferencia de peso y el momento de liberación incluso sin destellos. Si los modelos siguen pareciendo piezas rígidas flotando, vuelve a trabajar la postura, el volumen y las articulaciones antes de añadir más efectos.

**Un solo gesto coherente.** Sigue `vdTick`, `vdPose`, `vdBody`, `vdHombro`, `fnHombro`, `fnArms`, `HAND_BUSY`, `fnBusy` y `FN_BUSY`. Ya existen balanceo, retroceso, manos ocupadas y gestos. Dibuja cada mano una sola vez y evita duplicar el arma al cambiar de pose. Construye poses legibles de reposo, frenada, giro, ataque, recuperación, reacción al daño, aparición y selección. Al interrumpir una acción, parte de la pose visible. Evita que el torso arrastre la puntería o que una animación de daño oculte una habilidad.

**Conecta manos, armas y efectos.** Traza en `06-combate.js` la salida de `shootGun` y `castOrbs`. Hay distancias lógicas de 26 y 24 unidades en esas rutas. En `131-vida.js`, `vdLado` y `balaLado` ya corrigen algunos orígenes visuales, con una transición de 0,16 s. En `fulgor.js` hay efectos con su propia traslación. Localiza todos los consumidores antes de añadir otro desplazamiento.

- Calcula el punto visible de salida usando la misma pose, escala, giro, lado y retroceso que dibujan la mano o el arma. Incluye la posición de la boca del cañón o de la punta del bastón. No dependas de que se haya pintado un fotograma anterior.
- En un lanzamiento fija el punto de liberación una vez. La bala no debe perseguir la mano tras el disparo. En un haz sostenido actualiza el origen mientras dure. En una explosión corporal, un pisotón o un meteorito respeta el centro físico que corresponde.
- Separa mundo, cámara, pantalla y coordenadas locales. Un desplazamiento estético no debe cambiar daño, alcance, munición, trayectoria, bloqueo por muros ni reglas del anfitrión. Si falla la aproximación junto a una pared, resuelve el tramo visual y verifica el primer impacto a quemarropa. No corrijas dos veces con `balaLado` y un anclaje nuevo.
- Añade una vista de depuración temporal que marque mano, punta, primer fotograma de efecto y origen lógico. Comprueba ocho direcciones, carrera lateral, giro de 180°, ciclos rápidos, pared próxima y dos jugadores cruzados. Mide la separación visual a escala del juego. En un disparo sin oclusión debería ser imperceptible. Documenta excepciones con fotogramas.

**Cuidado con los índices.** En esta revisión las dos tablas siguen órdenes diferentes.

| Acción | Entrada | Gesto en ANIMS / animSpec | Efecto en Fulgor.cast |
| --- | --- | --- | --- |
| Habilidad principal | Clic derecho o Espacio | 0 | 0 |
| Segunda habilidad | C cuando está disponible | 2 | 1 |
| Definitiva | Q | 1 | 2 |

El básico tiene rutas propias. Verifica `startAnim`, `withAnim`, `animLock`, `later`, `ultGo` y las variantes de skins. Un gesto nuevo puede retrasar el daño. Si solo quieres cambiar la pose, comprueba el mecanismo visual con sufijo `!` y sus consecuencias en el dibujo. No dispares dos veces una acción diferida. En `07-ultis.js` revisa la recarga, el anuncio y la segunda entrada a `useUlt`. En `09-evoluciones.js` comprueba `EVO`, `evoSec` y las excepciones. Preserva las acciones al mantener o soltar y las ultis alternativas.

| Personaje | Qué debe poder verse y oírse durante la partida |
| --- | --- |
| Escopetera · `escopetera` | Apoyo en el hombro, agarre a dos manos, fogonazo en el cañón y un retroceso por disparo. Recarga legible. Embestida inclina el cuerpo. Cartucho de dragón abre siete bolas desde el cañón. Aliento de dragón acelera los disparos durante 6 s sin recargar. Diferencia activación, fuego sostenido y final. |
| Mago · `mago` | Apunta con el bastón, libera orbes y Bola de fuego desde el foco visible. Tormenta arcana invoca rayos en los objetivos. En Meteorito separa gesto, señal de suelo y caída. Respeta los 1,1 s actuales entre marca e impacto. |
| Chef · `chef` | Lanza cuchillos con hombro, codo y muñeca. Sartenazo usa la sartén y se lee su zona frontal. La Tarta voladora sale de la mano antes de caer. En Gran banquete se distinguen mesa, curación y cuchillos. Preserva los platos de apoyo automáticos. |
| Gólem · `golem` | Peso en el apoyo, puños alternos y roca con volumen. Pisotón nace en el pie. Lanzar peñasco muestra extracción, impulso y liberación. Muerte del gólem explota alrededor del cuerpo y se entiende la aparición de los dos golemitas. |
| Rockera · `rockera` | Una mano sujeta y la otra rasguea. Respeta `beatLen`, `timingQuality`, toque anticipado, pulsación mantenida y `queuedStrum`. Distingue acierto perfecto y fallo. Sincroniza Solo de guitarra, Amplificador y los pulsos de Concierto final sin tapar el pulso útil. |
| Médico · `medico` | Distingue pistola y jeringas, Sierra de huesos, Jeringa explosiva y haz de curación. Sigue el emisor y el aliado correcto cuando ambos giran. Supercarga debe señalar a quién protege y cuándo acaba. Prueba en solitario y con compañero. |
| Maestro de las Sombras · ID propuesto «umbrarca» | En selección abre los ojos en la oscuridad, se incorpora desde su propia sombra y se le encienden las fisuras. En combate sigue la mano hasta la grieta, la absorción hasta los dedos y el salto hasta la marca. Al usar C se distinguen los gestos de los espectros. En Q se ve el contacto de la mano con el suelo antes de expandirse el dominio. Comprueba con seis espectros que el jugador, el aliado y las amenazas siguen siendo visibles y audibles. |
| Rey de las Bestias · ID propuesto «reybestias» | En selección hace girar el bastón y termina con él cruzado tras la espalda, con aire burlón. En combate comprueba que lleva el bastón pegado a la espalda, que lo saca y lo devuelve sin saltos, el agarre de ambas manos al golpear y el tercer golpe extensible. Da a tigre, gorila, águila, dragón y Quilin modelos, apoyos, desplazamientos, ataques y sonidos propios. Revisa la salida de cada forma en pleno movimiento, los dos dobles de C y el origen de los rayos de Q. Al volver al bastón recupera la pose y el control sin saltos de posición. |

**Cierre del grupo.** Entrega una tabla de ocho filas, una por personaje. Indica el estado de modelo y silueta, selección y llegada, movimiento, básico, habilidad principal, C, Q, sonido, controles y cooperativo. Incluye una evidencia reproducible por personaje y señala qué queda pendiente. Para el Rey añade el resultado por forma dentro de su fila. Para el Maestro incluye la combinación de C y Q. Si una prueba falla, corrígela y repítela antes de dar ese apartado por verificado.

## 8. Pruebas que deben guiar las decisiones

**Herramientas.** Sirve el repositorio localmente y abre `/alfa/index.html`. Confirma la URL y el contenido de `window.__asedio.chars`. Usa Playwright y los ganchos que efectivamente expone `15-online.js`. Por ejemplo, en un perfil de pruebas y en Normal, esta secuencia permite aislar a la Escopetera en Namek después de comprobar el flujo normal de inicio.

```js
const a = window.__asedio
const i = a.chars.indexOf('escopetera')
if (i < 0) throw new Error('Revisar versión y plantilla')
a.newGame(i, 'namek')
console.log(a.state, a.biome, a.P.c.id, a.game.phase)
```

**Prueba corta complementaria para Namek.** Después del arranque anterior, ejecuta este ejemplo síncrono como una sola evaluación dentro de una página de pruebas desechable y sin teclas pulsadas. Sirve para separar la caducidad de `wet` de la detección de colisiones. Coloca al jugador en mar y después en tierra sin modificar `wet`. Comprueba los supuestos en HEAD. La prueba falla expresamente si el terreno de referencia ya no corresponde. Si cambias la representación interna de la ralentización, adapta la lectura y conserva la aserción de velocidad.

```js
(() => {
  const a = window.__asedio
  const p = a.P
  if (a.state !== 'playing' || a.biome !== 'namek' || p.c.id !== 'escopetera')
    throw new Error('Empezar en Normal con Escopetera en Namek')
  const muestras = []
  function medir(y, segundos, fase) {
    p.x = 1320
    p.y = y
    a.tick(segundos)
    if (p !== a.P || a.state !== 'playing' || p.dead ||
        Math.hypot(p.x - 1320, p.y - y) > 1)
      throw new Error('Ensayo interferido. Revisar entrada, posición y modo')
    let velocidad
    a.withPlayer(p, () => { velocidad = moveSpeed() })
    muestras.push({ fase, x: p.x, y: p.y, tierra: onIsland(p.x, p.y),
      wet: p.wet || 0, liquidos: a.game.liquids?.length, velocidad })
    return velocidad
  }
  const base = medir(1855, 0.1, 'seco')
  const mar = medir(2050, 0.1, 'agua')
  const vuelta = medir(1855, 0.5, 'tierra tras medio segundo')
  console.table(muestras)
  if (!muestras[0].tierra || muestras[1].tierra || !muestras[2].tierra)
    throw new Error('Recalibrar coordenadas con la geometría actual')
  if (!(base > 0 && mar > 0 && mar < base))
    throw new Error('No se pudo aislar el frenado dentro del agua')
  if (!Number.isFinite(vuelta) || Math.abs(vuelta / base - 1) > 0.02)
    throw new Error('La velocidad sigue alterada en tierra')
  return muestras
})()
```

Ejecuta cada bloque por separado. El bloque solo inspecciona el multiplicador en una escena controlada. Para cerrar la incidencia se necesita también el recorrido real del apartado 2. Usa una página nueva para cada repetición.

Para aislar situaciones aprovecha `spawn`, `giveXp`, `startBoss`, `useAbility`, `useUlt`, `withPlayer`, `dbg`, `portal` y `travel`. Comprueba C con el control real tras conseguir la mejora y también antes de obtenerla. Usa reloj controlado o `tick` sin duplicar el avance del bucle. `tick` manual omite partes de la entrada táctil. Prueba también con tiempo real, puntero y eventos táctiles. Captura la ventana completa para ver los paneles HTML que no salen al exportar solo el lienzo. Vigila los errores que `frame` captura y manda a la consola.

**Cooperativo.** El anfitrión simula la partida y los invitados reciben estados, efectos y sonidos. Preserva predicción, interpolación y los avisos privados de `PERSONAL_SFX`. `Q._vd` es local. Evita enviar poses completas, audio o partículas decorativas cada fotograma. Comprueba `netFx`, `net.pinta`, `netRecordSfx` y cómo el invitado identifica al emisor. Asegúrate de que un golpe no suene dos veces. Prueba anfitrión e invitado con personajes distintos y luego iguales, cambio de mapa, cartas simultáneas, desconexión y regreso. Ensaya hasta tres invitados si el entorno lo permite. Distingue simulación local con Peer de prueba, WebRTC local y conexión real.

**Rendimiento.** Compara antes y después en el mismo navegador, resolución y escena. Mide mediana y percentil 95 del tiempo por fotograma, picos al abrir la mesa o disparar por primera vez, memoria y recursos que queden tras varios reintentos. Incluye base de día y noche, combate denso, jefe y calidad baja. Prueba escritorio, móvil apaisado y vertical, movimiento reducido, audio silenciado y pestaña en segundo plano. Verifica que una pérdida de rendimiento no se oculta porque el juego reduce solo las partículas con `autoFew`. Identifica hardware y emulación.

**Qué debe quedar después de cada arreglo.** Usa registros locales de pruebas. Si ya hay herramientas equivalentes, amplíalas. Deja una forma sencilla de repetir los casos relevantes con un comando o una secuencia documentada. En pruebas controladas congela solo las variables que estorban al diagnóstico y mantén el mismo código de movimiento y colisión. Repite después en una partida corriente sin instrumentación. No mezcles datos entre usuarios ni añadas telemetría remota.

| Caso | Evidencia mínima |
| --- | --- |
| Terreno | Tiempo de entrada y salida, velocidad antes/dentro/después, estado y vídeo corto con ubicación |
| Recorridos | Mapa, semilla o versión, radio, coordenadas, entradas, contactos y salida real. Imagen con geometría superpuesta en el punto conflictivo |
| Partida | Oleada, número de jugadores, modo, comportamiento esperado y observado, repetición después del arreglo |
| Rendimiento | Misma escena y hardware, tiempo por fotograma y valores atípicos antes/después, con y sin herramientas |
| Grupo de ocho | Registro individual de la sección 7, con comparaciones de movimiento, efectos y audio en condiciones equivalentes |
| Experiencia | Qué decisión nueva aparece o qué molestia desaparece, qué se pudo evaluar y qué requiere opinión del jugador |

## 9. Autonomía, revisión crítica y continuidad

### Permiso para usar agentes

La norma antigua «Sin subagentes» ya no se aplica en la alfa. Existía porque lanzar muchos en paralelo agotaba el límite de cinco horas en una hora. **Autorizo los agentes que describe esta sección, con sus límites.** La aprobación visual final sigue siendo mía.

### Quién hace qué

**Tú, la sesión principal, eres quien programa.** Implementas, decides, corriges, haces los commits y respondes del resultado. Los agentes investigan, prueban y critican. No editan el juego, no hacen commits y no lanzan otros agentes.

| Agente | Misión | Qué debe devolverte | Modelo |
| --- | --- | --- | --- |
| `movilidad` | Romper el movimiento, el terreno, las colisiones, las apariciones, los estados que se quedan activos, el guardado y el cooperativo | Recorrido reproducible, contraejemplo y causa probable con archivo y función | `sonnet` |
| `jugabilidad` | Encontrar dónde la partida es repetitiva, injusta o vacía, y comparar variantes | Momento exacto, medida, qué decisión falta y una propuesta comprobable | `inherit` |
| `arte` | Modelos, anatomía, poses, animación, efectos y contacto entre mano, arma y ataque | Puntos débiles por gesto, con el fotograma que lo demuestra | `inherit` |
| `sonido` | Repeticiones, saturación, prioridades de mezcla, avisos tapados y golpes que suenan dos veces | Recuento por familia, escena que lo reproduce y clips para que yo los escuche | `sonnet` |
| `interfaz` | Menús, transiciones, foco, teclado, táctil, móvil vertical y apaisado | Pasos exactos, pantalla, tamaño y captura | `sonnet` |
| `evaluador` | Juzgar el resultado de una fase sin haber participado en ella | Lista de casos verificados, fallidos y pendientes, y notas con dos puntos débiles cada una | `inherit` |

El arte y la animación van en un solo agente porque ambos miran las mismas grabaciones y las imágenes son lo que más gasta.

Antes de la prioridad 1, crea estos seis agentes en `.claude/agents/`, uno por archivo, con `name`, `description`, `model` y `tools: Read, Glob, Grep, Bash`. Sin `Edit`, `Write` ni `Agent`. Es la única carpeta fuera de `alfa/` que puedes añadir, junto con el registro de progreso. Súbelos para que sirvan a las dos cuentas. Que cada definición sea corta e incluya su misión, las normas comunes de abajo y el formato de respuesta. Si la sesión no los reconoce, usa un agente general con esas mismas instrucciones. Si no hay agentes de ningún tipo, haz tú las revisiones desde una página limpia y dilo. No simules dictámenes independientes.

### Cuándo se activa cada uno

Crear los agentes no significa lanzarlos. Cada uno arranca cuando llega su momento, entrega su informe y termina.

| Fase | Quién se activa y cuándo | A la vez |
| --- | --- | --- |
| 1 · Control | Primero reproduces y arreglas tú. Después `movilidad` intenta romper el arreglo en Namek, Ooo, Cubos, viaje y cooperativo | 1 |
| 2 · Colisiones comunes | Retomas a ese mismo `movilidad` para que busque enganches, atravesar muros y encierros tras tu arreglo | 1 |
| 3 · Dos leyendas | Implementas tú un personaje y después el otro. Con ambos jugables, `movilidad` prueba saltos, muros, guardado e invitado, y `jugabilidad` prueba equilibrio y decisiones | 2 |
| 4 · Mapas | Al empezar, dos `movilidad` se reparten el inventario de mapas en dos lotes distintos. Uno empieza por Cristal y los interiores, el otro por Ooo y las zonas abiertas. Tú arreglas con sus informes delante. Al cerrar, `evaluador` recorre los peores puntos | 2 y luego 1 |
| 5 · Jugabilidad | `jugabilidad` diagnostica la versión actual antes de que cambies nada. Con la variante lista, retoma ese mismo agente para comparar mientras `sonido` revisa la mezcla de combate. `evaluador` cierra la fase | 1, luego 2, luego 1 |
| 6 · Las cuatro parejas | Un `arte` por pareja, cuando la pareja tenga ya una versión que consideres terminada. No abras la siguiente hasta corregir lo grave de la anterior | 1 |
| 6 · Menús y sonidos de los ocho | Con las cuatro parejas hechas, `interfaz` y `sonido` revisan a la vez. `evaluador` cierra la fase | 2 y luego 1 |
| 7 · Evaluación final | `evaluador` repasa la lista de casos de la sección 10 y `movilidad` busca regresiones en toda la plantilla. Después de corregir, retoma a quien encontró cada fallo para que lo compruebe | 2 |

Salen unos 18 lanzamientos en todo el encargo. Tómalo como presupuesto de referencia. Puedes saltarte uno que no aporte nada y añadir otro si aparece un fallo grave que lo justifique, anotando el motivo. **El máximo de dos simultáneos no se supera en ningún caso.**

### Normas para cada lanzamiento

- **Encargo completo y pequeño.** Un agente no ve esta conversación. Dale el commit que debe probar, el comando y la dirección para abrir el juego, los archivos relevantes, el apartado de este documento que le toca copiado en su mensaje, los casos concretos y lo que ya se sabe. No le pidas leer todo el repositorio ni este documento entero.
- **Versión fija.** Haz un commit local antes de lanzarlo y dale una copia aparte de ese commit con `git worktree add --detach` fuera del repositorio. Así puedes seguir programando sin que cambie lo que está probando. Usa un puerto, un perfil de navegador y una carpeta temporal distintos por agente. Borra la copia al terminar.
- **Mientras trabajan, avanza.** Dedícate a algo que no dependa de su respuesta. Si dependes de ella, espera sin repetir su trabajo.
- **Respuesta breve.** Como máximo unas 40 líneas, con los fallos ordenados por gravedad y las evidencias guardadas en su carpeta. Nada de volcados. Para juzgar imágenes, hojas de contacto pequeñas y recortes.
- **Contrasta antes de corregir.** Reproduce tú cada fallo importante. Si no aparece, pídele el recorrido exacto o descártalo con el motivo.
- **Rechequeo por el mismo agente.** Tras arreglar algo, retoma al que lo encontró en lugar de lanzar uno nuevo. Haz una ronda de rechequeo. Una segunda, solo si queda un bloqueo grave.
- **Evaluador imparcial.** Lánzalo siempre nuevo. Dale los criterios, con el listón visual de la sección 1B y no el del Rey Hielo, la versión y los casos, y no le digas tus notas, las de rondas anteriores ni qué esperas que encuentre. Una nota alta sin prueba no cuenta. Sus notas no sustituyen a mi aprobación.
- **Lo que un agente no puede hacer.** Ninguno oye el juego ni se divierte. El de sonido mide y prepara clips, y el de jugabilidad aporta hipótesis y datos. El veredicto queda pendiente de mí.
- **Si se acerca el límite de uso.** Ante cualquier aviso, no lances más agentes. Cierra el turno como indica la sección 9B y, si aún queda margen, sigue solo con lo más importante. Anota qué revisiones quedaron sin hacer y no las des por superadas.

**Para poder reanudar.** Guarda este documento en `alfa/ENCARGO.md` si aún no está. El estado del momento va en `alfa/RELEVO.md` según la sección 9B, y el historial de lo terminado, en `PROGRESO.md`. Una sesión nueva de cualquiera de las dos cuentas debe poder continuar leyendo esos archivos y `CLAUDE.md`.

### Forma de trabajar

- Para cada cambio importante conserva el motivo, una comparación antes/después, el resultado y la limitación. Usa estados **verificado**, **falla** o **pendiente**. Un problema de controles, guardado, daño duplicado, bloqueo de partida, desincronización o audio molesto no se compensa con una media alta. Si no has tenido jugadores humanos, presenta la diversión como hipótesis pendiente de validar.
- Revisa a fondo únicamente a los ocho personajes seleccionados. Cuando cambies un sistema compartido, ejecuta las pruebas automáticas de compatibilidad de toda la plantilla. Si un cambio tuyo rompe a otro personaje, corrige la regresión y vuelve a probar. Si detectas una mejora individual ajena al encargo, anótala para el futuro y déjala fuera de esta entrega.
- Termina primero todo el encargo principal, incluidas las cuatro parejas, la jugabilidad, los mapas, el sonido, los menús, las transiciones y las pruebas correspondientes. Después ejecuta la sección 10 como última fase. No empieces otra tanda de personajes.
- Haz cambios pequeños y reversibles. Separa correcciones, experimentos de reglas y recursos generados. Sigue las instrucciones del repositorio para commits dentro de los permisos de la sesión. No publiques versiones ni cambies de rama por tu cuenta. Mantén un registro corto con revisión, archivos, comprobaciones, evidencias, pendientes y próxima acción exacta. No añadas vídeos pesados al repositorio por defecto.
- Avanza sin esperar mi confirmación para decisiones ordinarias. Después de cada tanda corrige primero el fallo que más afecte al jugador y continúa con la siguiente tarea prevista dentro de esta fase. Si una línea se bloquea, deja constancia y avanza en las demás. Si se agota la sesión, deja un punto de reanudación que otro agente pueda ejecutar sin rehacer el diagnóstico.

En el resumen de cada tanda explica **qué notaré al jugar**, dónde puedo probarlo, qué fallaba antes, qué comprobaste después y cuál es el siguiente problema. Si tienes evidencia, adjunta un recorrido corto real y una comparación antes/después. Registra la revisión de Git y el estado de cada caso. Prioriza fallos observados por el jugador y problemas de control sobre centésimas de una evaluación gráfica.

## 9B. Relevo entre dos cuentas

Uso dos cuentas de Claude. Cuando una agota su límite, sigo con la otra. **Trabajan por turnos, nunca a la vez.** Ninguna ve la conversación, los archivos temporales, los agentes ni la memoria de la otra. Lo único que comparten es lo que está subido a GitHub, así que **lo que no esté subido no existe para la otra cuenta**.

Al abrir la sesión te diré si eres la cuenta A o la B. Si no lo digo, dedúcelo de `RELEVO.md`. Si aún no existe, eres la A.

### Una sola rama común

Las sesiones en la nube suelen crear una rama propia. En este encargo eso dejaría a la otra cuenta sin ver el trabajo. **Autorizo a las dos cuentas a hacer commit y subir directamente a `claude/nifty-keller-q02mxz`**, que es la rama principal de este repositorio. Ahí van el trabajo terminado, `alfa/ENCARGO.md` y `alfa/RELEVO.md`. Si tu sesión ha empezado en otra rama, sitúate en esa antes de editar y no crees pull requests. Las ramas `relevo/` son solo para lo que esté a medias. Si no puedes subir a la rama común, dímelo al principio y no sigas trabajando sin avisar.

### El archivo de turno

`alfa/RELEVO.md` guarda solo el estado actual, en menos de 60 líneas. Se sustituye lo que ya no vale, no se acumula.

| Campo | Contenido |
| --- | --- |
| Turno | `ocupado por A`, `ocupado por B` o `libre`, con fecha y hora |
| Fase | Prioridad y tarea exacta en curso |
| Último commit probado | Hash y qué se comprobó |
| Hecho | Casos de la fase actual ya verificados, para no repetirlos |
| A medias | Qué falta, en qué archivos y funciones, y qué se intentó sin éxito |
| Agentes | Cuáles se han usado en esta fase, su conclusión y los fallos que siguen abiertos |
| Decisiones | Las que la otra cuenta no debe deshacer, con su motivo |
| Para revisar | Lo que necesita la opinión del dueño, sin bloquear el trabajo |
| Próxima acción | Una sola, concreta y ejecutable |

### Al empezar un turno

1. Haz `git fetch`, mira si hay cambios locales sin guardar y ponte al día con la rama remota sin perderlos. Lee `alfa/RELEVO.md` y los commits posteriores al último probado.
2. Si el turno está `libre`, es tuyo o el archivo aún no existe, continúa. Si está ocupado por la otra cuenta, toma el relevo solo si te he dicho que está parada. En otro caso, no edites, avísame y detente.
3. Escribe tu turno, haz un commit solo con ese archivo y súbelo **antes de cambiar nada más**. Si GitHub rechaza la subida, integra lo nuevo y mira `RELEVO.md`. Si el turno lo ha tomado mi otra cuenta, vuelve al paso 1. Si solo son commits de la beta, sube y continúa.
4. Si la otra cuenta se cortó sin cerrar, busca primero ramas `relevo/` con trabajo a medias y continúa desde la más reciente que corresponda a la tarea anotada. Si no hay ninguna, retoma la tarea desde el último commit. Compara el código con lo que dice el archivo. Manda el código. Comprueba que el juego arranca y repite solo las pruebas de lo que quedó dudoso.
5. Sigue por la próxima acción. No rehagas el diagnóstico, no vuelvas a lanzar agentes cuya conclusión ya consta y no cambies decisiones anotadas por gusto. Si una es un error, demuéstralo con una prueba y anota el cambio.

### Durante el turno

- **Guarda sin gastar de más.** El límite puede cortarte sin aviso, pero guardar no debe convertirse en otra tarea. Un paso es un arreglo o una mejora completa que deja el juego funcionando, no cada edición. Al terminarlo, haz una comprobación rápida de lo que has tocado, commit y subida en un solo comando. Las pruebas completas van al cerrar cada tarea o fase, no en cada paso.
- **Actualiza `RELEVO.md` solo cuando cambie lo que la otra cuenta necesita saber:** al empezar o terminar una tarea, al tomar una decisión importante o al cerrar el turno. Cambia únicamente las líneas afectadas y súbelo en el mismo commit que el trabajo. Entre medias bastan mensajes de commit claros. `PROGRESO.md` se actualiza al terminar cada tarea, sin copiar lo que ya dice `RELEVO.md`.
- **Antes de una tarea larga,** como una sesión de Blender, una pareja de personajes o un lanzamiento de agentes, sube lo que tengas y anota qué vas a empezar.
- **Cortes a mitad de una tarea.** Antes de empezar cualquier tarea, deja subido en `RELEVO.md` qué vas a hacer, en qué archivos y cómo se comprobará. Si la tarea es larga, divídela en partes y sube cada parte avanzada a su rama `relevo/`, aunque no esté terminada, con un mensaje de commit que diga qué funciona y qué falta. No hacen falta pruebas completas ni reescribir `RELEVO.md` en esos guardados. Un corte debe costar como mucho la última parte.
- **Trabajo sin terminar.** No subas a la rama principal código que rompa el juego. Si tienes que dejar algo a medias, súbelo a una rama `relevo/` con el nombre de la tarea y apúntala en `RELEVO.md`. Si la sesión no te deja crear esa rama, déjalo sin activar en el juego y explícalo. La cuenta que lo termine lo integra y anota que la rama ya no hace falta.
- **Comprueba el turno antes de cada subida y siempre que retomes tras una pausa o un límite.** Haz `git fetch` y lee `RELEVO.md`. Si el turno ya es de la otra cuenta, no edites ni subas a la rama principal. Guarda lo tuyo en una rama `relevo/`, avísame y detente. Esto evita que una sesión antigua despierte y pise lo nuevo.
- **Nunca borres trabajo ajeno.** Nada de `push --force`, `reset --hard` sobre cambios sin guardar, reescribir commits subidos ni resolver un conflicto quedándote con un lado entero sin leer el otro. Integra ambos cambios y repite las pruebas afectadas.
- **Archivos generados e imágenes.** `145-mapas-datos.js` y los `.webp` no se mezclan a mano. Conserva los cambios de ambos en los guiones de `alfa/arte/` y vuelve a generar el resultado.
- **Evidencias.** Las capturas temporales no pasan a la otra cuenta. Sube los pasos y los números que permitan repetir la prueba, y las capturas ligeras solo si son imprescindibles.
- **Agentes.** El máximo de dos a la vez es para todo el encargo, y el presupuesto de lanzamientos es común. Un agente de la otra cuenta no se puede retomar. Para rechequear un fallo suyo, lanza uno nuevo con su conclusión y el recorrido que la reproduce.

### Al cerrar el turno

Ciérralo cuando yo te lo pida, cuando aparezca un aviso de límite o al terminar una fase si te he dicho que voy a cambiar. Detén tus agentes, termina o aparta lo que esté a medias, comprueba que el juego arranca, actualiza todos los campos con el turno en `libre`, sube y verifica que el commit está en GitHub. Dime el hash, qué queda y la próxima acción. Después no hagas más cambios.

## 10. Cerrar la evaluación anterior de la alfa después del encargo principal

**Esta es la última fase.** Iníciala únicamente al terminar todas las tareas principales y sus pruebas de las secciones 2 a 8. Antes de pasar a ella, confirma qué has completado en cada prioridad y en los ocho personajes. Si queda trabajo que puedes hacer, termínalo primero. Si solo faltan comprobaciones que exigen un dispositivo, una conexión o una revisión humana que no tienes, registra cada bloqueo y pasa a esta fase sin dar esas pruebas por superadas. Reutiliza las evidencias vigentes para evitar repetir trabajo.

### Reconstruye el punto de reanudación

1. Revisa HEAD y los cambios de la alfa posteriores a la última evaluación. Lee las entradas recientes del principio y del final de «PROGRESO.md» y las reglas de «alfa/CLAUDE.md». Busca en la sesión el informe más reciente del evaluador si está disponible. Confronta cada observación con el código actual y una partida. Distingue pendientes vigentes, correcciones ya hechas, propuestas de equilibrio y asuntos exclusivos de la beta.
2. En la revisión del 27 de diciembre de 2026, «81c58a7», constaba la ronda 39 con un 9,82. Ese trabajo se cerró después en `598f217` con la ronda 41 y un 9,85, junto con la lista de fallos leves abiertos y propuestas en la entrada «Cierre» de `PROGRESO.md`. Parte de esa lista. Si hay una ronda posterior, parte de ella. Si falta su informe completo, haz una revisión nueva identificada como tal. No inventes el contenido de una ronda anterior ni conviertas esas notas en un porcentaje de trabajo hecho.
3. Recupera el inventario existente y completa los huecos con el contenido que realmente carga la alfa. Conserva los casos que ya tengan evidencia vigente. Si una corrección cambia un sistema compartido, vuelve a probar los casos afectados. No dupliques pruebas, no elimines fallos del recuento y no abras por defecto encargos viejos de la raíz, de la beta o de otros proyectos.

### Pendientes importantes que debes comprobar primero

| Caso detectado en el repositorio | Prueba y decisión |
| --- | --- |
| Colisiones añadidas al decorar mapas | Aprovecha los recorridos de la sección 3 y revisa especialmente consolas y armarios de Estación, mobiliario de Nave y Coliseo, puestos y postes de Ciudad, obstáculos de Shibuya, baúles del Colegio y fósiles y estalagmitas de Cueva de cristal. Comprueba en una persecución si dejan salidas practicables. Repite con Gólem y con cada forma del Rey. Conserva los detalles que no bloquean el movimiento. |
| Ultis que se pierden al tocar un tronco o poste | Revisa el cambio «c424782» y el camino de «b.endBoom» en «11-bucle.js». En esa revisión, el choque sin rebote llamaba a «zrRompe» y terminaba la bala, mientras que al agotar su vida se llamaba a «explosionAt». Reproduce los casos de Gyro, Ryu, Tusk y las demás esferas que usen esa ruta. Contrasta cada ficha con la regla real. Compara tiro libre, poste, tronco, pared, fin de recorrido e impacto simultáneo. Registra alcance, daño y número de explosiones para ambos jugadores. |
| Regresiones después de las rondas 39 y 40 | Confirma que las correcciones siguen funcionando tras los nuevos modelos, la interfaz y el audio. Revisa los avisos del jefe sobre el fuego, las cifras de los muñecos, las habilidades sobre nieve y arena, el Vestuario en vertical y Opciones, Canje, Sinergias y Dificultad en pantallas estrechas. Si ya pasan, márcalas como comprobadas y sigue. |
| Sonido, equipo y red sin validación real documentada | Comprueba si hay evidencia posterior de escucha humana, rendimiento en móvil físico y ordenador con aceleración gráfica real y cooperativo entre redes distintas. Completa las pruebas disponibles. Para las demás deja clips, instrucciones breves de reproducción y el dato exacto que falta. Distingue escucha de medición, emulación de dispositivo y simulación de red de una partida por Internet. |

**Cuida el equilibrio.** La explosión al chocar figura como propuesta sin aplicar. Corrige los fallos demostrados de ejecución, sincronización y comunicación. Si una solución supone modificar el daño, las recargas o las reglas de una ulti existente, sigue «Cambios de equilibrio permitidos» de la sección 4. Comprueba que una única colisión no cause daño duplicado ni convierta en atravesable toda cobertura. Evita mezclar esa decisión con el arreglo de obstáculos decorativos.

### Qué significa llegar al 100 %

Recupera la lista original del evaluador si está disponible y conserva sus criterios. Distingue su progreso histórico del avance de este encargo. Fija una lista comprobable con las tareas solicitadas y los pendientes importantes de la evaluación anterior que sigan vigentes. Anota por separado las propuestas de mejora individual para otros personajes. Quedan fuera de este encargo y de sus porcentajes. Publica el número de casos y el total de cada indicador.

- **Cobertura** = 100 × casos evaluados con evidencia / casos aplicables. Un caso fallido que se ha reproducido está evaluado. Un caso sin probar, bloqueado o visto únicamente en el código queda pendiente.
- **Resolución** = 100 × casos que pasan en la revisión actual / casos aplicables. Una corrección cuenta cuando se ha repetido la prueba y ha pasado. Registra por separado los pendientes de mi revisión o de pruebas en equipo real.
- **Calidad visual** se puntúa de 1 a 10 por subapartado con la escala de la sección 1B. Para los apartados visuales trabajados, sigue el mínimo de tres rondas con secuencias reales, compara con el nuevo listón de la sección 1B y sigue corrigiendo lo que quede por debajo de 9. Documenta los puntos débiles y prepara las pruebas para mi revisión. No te atribuyas mi aprobación.

Incluye las pruebas de los sistemas comunes, mapas y rutas, modos, base, menús y transiciones, enemigos y jefes, sonidos, controles, rendimiento, guardado y cooperativo. La evaluación individual completa y las rondas de mejora de personajes se limitan a los ocho seleccionados. Para el resto, comprueba la compatibilidad con los cambios comunes y reproduce los fallos importantes ya identificados, como los proyectiles que chocan con obstáculos. Limita la intervención a los arreglos funcionales necesarios. No abras una revisión artística por personaje ni conviertas una sugerencia de rediseño en un requisito de cierre.

**Cuándo cerrar.** Si ya has evaluado todos los casos y quedan fallos dentro del alcance, corrígelos y repite las pruebas. Prioriza bloqueos, pérdidas de control, guardados, daño incorrecto y desajustes de red. El objetivo es alcanzar el 100 % de cobertura y el 100 % de resolución de los casos acordados. Si solo quedan comprobaciones externas, informa de los porcentajes reales, qué impide cada prueba y cómo completarla. No declares que has alcanzado el 100 % si faltan pruebas. Si se agota la sesión antes, deja un punto de reanudación dentro del mismo encargo.

**Informe final.** Muestra qué cambió al jugar, el resultado individual de los ocho, qué pendientes recuperaste de la ronda anterior, qué estaba ya corregido, qué resolviste, qué queda abierto y las pruebas que lo acreditan. Incluye la revisión de Git y los dos porcentajes por área y en total, sumando los casos para evitar que una sección pequeña pese tanto como una grande.

**Después del informe, detente.** No inicies nuevas rondas de mejora ni amplíes el grupo. Espera a que yo te envíe otro prompt para trabajar en más personajes.

## Referencias para tomar decisiones

[Revisión de referencia del repositorio](https://github.com/Biithh/Jueguecito/tree/81c58a75408db2ac582e163b88381752e0bb5322/alfa) · [Lógica del terreno](https://github.com/Biithh/Jueguecito/blob/claude/nifty-keller-q02mxz/alfa/js/12-dibujo.js#L736-L751) · [Resolución de sólidos](https://github.com/Biithh/Jueguecito/blob/claude/nifty-keller-q02mxz/alfa/js/13-mapas.js#L363-L382) · [Datos de colisión](https://github.com/Biithh/Jueguecito/blob/claude/nifty-keller-q02mxz/alfa/js/145-mapas-datos.js)

[Registro de las rondas y últimas propuestas](https://github.com/Biithh/Jueguecito/blob/81c58a75408db2ac582e163b88381752e0bb5322/PROGRESO.md) · [Criterios del proyecto](https://github.com/Biithh/Jueguecito/blob/81c58a75408db2ac582e163b88381752e0bb5322/CLAUDE.md) · [Cambio de los proyectiles al chocar](https://github.com/Biithh/Jueguecito/commit/c42478207f8c63d2734f90e7bdbbc9286108767c)

Estas lecturas justifican el método. Los umbrales de este encargo son puntos de partida para Asedio. Adapta las técnicas al motor existente sin añadir dependencias por defecto.

- [Anthropic · Prácticas para Claude Code](https://code.claude.com/docs/en/best-practices) y [trabajo largo entre sesiones](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents). Empieza por una prueba que revele el defecto y deja resultados reproducibles para continuar.
- [The Level Design Book · Flow](https://book.leveldesignbook.com/process/layout/flow) y [Playtesting](https://book.leveldesignbook.com/process/blockout/playtesting). Contrasta los caminos previstos con los que intenta seguir el jugador.
- [Recast · walkableRadius](https://recastnav.com/structrcConfig.html) y [Red Blob Games · búsqueda desde varios puntos](https://www.redblobgames.com/pathfinding/distance-to-any/). Evalúa margen físico y regiones conectadas para distintos tamaños.
- [Box2D · Character Mover](https://box2d.org/documentation/md_character.html). Estudia deslizamiento y contactos simultáneos para resolver esquinas sin perder control.
- [Valve · Diseño del ritmo de combate](https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf) y [evaluación con jugadores](https://cdn.fastly.steamstatic.com/apps/valve/2009/GDC2009_ValvesApproachToPlaytesting.pdf). Ensaya variaciones de presión con observaciones comparables.
- [Playwright · Clock](https://playwright.dev/docs/clock) y [Trace Viewer](https://playwright.dev/docs/trace-viewer). Controla el avance del tiempo y conserva la secuencia de entradas que reproduce el fallo.
- [Microsoft · Xbox Accessibility Guideline 105](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/105). Haz que los avisos relevantes se distingan y que el jugador pueda ajustar la mezcla.

**Primero, el turno.** Sigue la sección 9B. Si `RELEVO.md` ya indica una fase en curso, continúa por su próxima acción e ignora el resto de este párrafo. **Si es el primer turno, empieza por Namek.** Guarda el encargo, prepara los seis agentes sin lanzarlos, actualiza `CLAUDE.md` según las secciones 1B y 1C, comprueba la rama, reproduce el problema en tierra, deja la prueba que lo detecta, implementa el primer arreglo y repite en Ooo y Cubos. Sigue con las colisiones comunes, los dos personajes nuevos, los mapas, la jugabilidad y la presentación, en el orden de la tabla inicial. Solo al terminar todo lo anterior, retoma la evaluación previa según la sección 10. Entrega el informe con los resultados y las pruebas pendientes, y detente. Cualquier ampliación a otros personajes requiere otro prompt mío.
