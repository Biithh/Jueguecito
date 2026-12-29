# PROGRESO — Asedio, historial de la beta y de la alfa

Historial de trabajo. El progreso del encargo actual de la alfa se lleva en `alfa/PROGRESO.md`. Herramienta de grabación:
`herramientas/LEEME.md`.

## Sonidos grabados elegidos por el usuario (29-12-2026, beta)
- [x] Página para escuchar y elegir: https://claude.ai/artifact/CbPupbfD2Q2ns7i7xbdKQh (privada, del usuario). Primera ronda votada.
- [x] En el juego y publicados (`f957675`), 22 sonidos: jab, maza, kick, hit, kill, saber, swing, rifle, smg, plasma, throw, glass, magic, flame, sombraS, warp, jump, bubble, uiabre, uicierra, boton y uielige. Van en `beta/js/sonidos-datos.js`; procedencia (todo CC0) en `beta/sonidos/LEEME.txt`.
- «El de ahora» (no se tocan): hurt, sword, clang, knife, shotgun, reload, dart, boom, nuke, x_metralla, meteor, agua, dash, splat, gem, coin, pickup, level, ready, jackpot y alarma.
- [ ] **A la espera del usuario**: segunda ronda, ya en la misma página, para los 13 que marcó «ninguno»: slam, claw, bite, chain, wall, ki, zap, thunder, frost, shield, roar, howl y bossShot. Siguen con el sonido anterior. Cuando diga que ha elegido: leer sus votos en la página, meter los clips de `herramientas/sonidos/pagina/g/` y publicar.
- Los enemigos de metal, roca, hueso, blandos o de aire conservan su propio sonido de golpe y de caída. Se le ha preguntado si quiere los nuevos en todos.
- **Sin comprobar**: cómo suenan de oído (se ha medido que cargan, salen a tiempo y con el mismo volumen).
- Propuesto y sin respuesta, no hacer sin su sí: entradas más cortas o que se puedan saltar, y una sola regla al caer.

## Fallos, oleadas con plan, información y sonido (29-12-2026, beta)
- [x] Fallos comprobados y arreglados: el agua dejaba lento para siempre (Namek, Ooo…), la carga de Goku se quedaba pillada si soltabas en pausa, la moto de Tron seguía al caer, y las bolas gigantes de Ryu, Johnny y Gyro se deshacían sin estallar.
- [x] De la alfa, adaptado: choques sin engancharse ni atravesar, embestidas y teletransportes que nunca acaban en un muro, jefe siempre con sitio, rutas, corte de estados al caer o viajar, teclas que no se quedan pulsadas, corrección en línea más rápida, monedas por la dificultad más baja, objetos siempre alcanzables y ventana en la tarjeta final de Joker.
- [x] Quitadas las frases de los personajes y de los habitantes de la base (petición del usuario).
- [x] Oleadas con plan (`oleadas.js`), cartas con valores reales, marca del golpe y pista al caer (`pistas.js`), mezcla de sonido (`mezcla.js`).
- **Sin comprobar**: cómo suena de oído (solo se ha medido), móvil y dos ordenadores de verdad.

## 72 personajes retirados (29-12-2026, beta)
- [x] Los 72 que eligió el usuario ya no salen en el juego; quedan 255. No se ha borrado nada: la lista está en `beta/js/retirados.js` y la ficha de cada uno en `personajes-desechados/`.
- Lo que cada jugador tuviera (personajes y variantes) sigue en su guardado: si vuelven, los conserva. El último personaje usado (`asedio_pj`, que guarda la posición) se recoloca solo cuando cambia la lista.
- Arreglado de paso: la Galería dependía de posiciones fijas de `CHARS` (ahora va por id) y el Glaciar Eterno tenía a Escarcha de héroe por rescatar (ahora Zane). Se va la sinergia «Fuego y hielo».
- Probado: vestuario, paneles, galería, diario, aliados rescatados, 1.500 tiradas del gachapón, Vegito, guardados antiguos, los 259 en la pantalla de carga con todas sus técnicas y online simulado. Sin probar: dos ordenadores de verdad.

## Rendimiento, segunda tanda (26-12-2026, beta)
- Órdenes a la gráfica por fotograma: Ciudad de 276 a 107, Volcán de 327 a 133 y Bosque de unas 150 a 64-75.
- Oleada 6 en el Bosque, tamaño de móvil, solo procesador: fotograma normal de 7,9 a 5,0 ms; fotogramas de más de 12 ms, de 109 a 17; el peor, de 52 a 23 ms. Volcán con Thor: de 4,1 a 3,3 ms y de 18 a 8 lentos. Ciudad en 1920×1080: dos pasadas: de 8,3 a 6,9 y de 9,0 a 7,5 ms; lentos, de 122 a 95 y de 194 a 102. **El peor pico no mejora con claridad** (de 36 a 49 ms en una, de 37 a 34 en la otra). En el descanso cada fotograma cuesta ~3 ms más, porque ahí se prepara la oleada.
- Misma imagen: enemigos con 0 píxeles distintos y partidas restadas (Bosque, Ciudad, Bifröst y Pantano) con diferencia media por debajo de 0,5 sobre 255, salvo un instante del Pantano (1,70): el reflejo del agua entra algo después al llegar.
- Probado: los 331 personajes sin errores, pérdida de la gráfica, aplicación simulada, online simulado y dibujo del navegador. Sin probar: móvil y gráfica de verdad.

## Fluidez en el móvil (26-12-2026, beta)
- Causa principal: el velo oscuro de los bordes se rehacía y se subía a la gráfica en cada fotograma, porque en el móvil el ancho de la pantalla lleva decimales y la comparación nunca coincidía.
- Además: choques con objetos por zonas (mismo resultado, comprobado en 33 mapas), hoja de humo y explosiones que solo sube el trozo nuevo, pantalla de una sola pasada aunque haya capas, cifras compuestas dígito a dígito, suelo y enemigos a la resolución de su pantalla.
- Medido en móvil simulado, sin tarjeta gráfica (844×390 y 390×844, ~65 enemigos): Bosque 16,7 → 9,0 ms por fotograma y 761 → 149 MB; Pantano 16,3 → 13,1 ms. Imagen comparada con la versión anterior: igual.
- **Sin comprobar**: un móvil de verdad.

## Tercera tanda de ideas de la alfa (26-12-2026, beta)
- Elegido por el usuario: Peacemaker, Tung Tung, Grok, Brigitte (bandera, sin alas) y Kirby, en `nuevas-17.js`; mismos daños. Corregido después a petición suya: Grok como antes, Sonic Boom alrededor (240 de radio en vez de cono de 300) con escudo azul de 1,6 s, y bandera pequeña a la espalda. Mapas al día: Barco, Shibuya, Bosque (agua), Camping, Cristal, Desierto, Jurásico, Nieve, Ooo, Sanctum y Súper.
- Probado: los 330 personajes, en línea simulado, efectos en bajo y capturas de Barco, Shibuya, Bosque y Camping.
- **Sin comprobar**: tarjeta gráfica y móvil reales.

## Segunda tanda de ideas de la alfa (26-12-2026, beta)
- Hecho a nuestra manera: diez técnicas, símbolo y progreso de cada logro, bestiario por secciones, iconos de mejora, pausa en rejilla, 13 lindes de mapa y salto del río. Fotos al día de Bosque, Camping, El Claro, Coliseo y Nieve.
- No adaptado porque la beta ya lo tenía igual o mejor: Coloso (jefe), muralla del jefe, Capitán América, Genji, Topo, Kai, Hulk, MrBeast, Kirby, Shang-Chi, Lobezno, Mechamaru… ni lo que es de su base o de su Deshielo (cascada, colmenas, castillos).
- **Sin comprobar**: tarjeta gráfica y móvil reales.

## Cuatro estilos de la base (26-12-2026, beta)
- Navidad, Halloween, primavera y verano (`js/estilos-base.js`), por fecha o a mano en Opciones. Suelo, árboles, objetos, guirnaldas, tiempo y vecinos propios de cada uno; también en el menú.
- Probado: se llega a todo a pie en los cuatro, pelota sin colarse en nada, ordenador y móvil de pie, y en línea el invitado ve el estilo del anfitrión.
- **Sin comprobar**: tarjeta gráfica y móvil reales.

## Ideas de la alfa adaptadas a la beta (25-12-2026)
- Hecho a nuestra manera: Navidad en la isla, móvil en vertical, textos con los botones de la pantalla, borde del personaje en las hordas y tres técnicas que casi no se veían (champiñón de Mario, granada de Bakugo, espejo de Badeline).
- Probado: los 330 personajes con el motor propio sin errores; en línea (dos páginas), el invitado ve las técnicas nuevas y las máquinas de Grok, Meta AI, Perplexity e Ingeniero.
- **Sin comprobar**: móvil y tarjeta gráfica reales.

## Motor gráfico propio (25-12-2026, beta)
- `motor.js`, `trazador.js`, capas en la gráfica (luz, halos, agua, copas), ajuste, informe y programa de Windows 2.
- Comparado con el navegador en 34 mapas, jefe, base, portal, cápsula, glaciar, tiempo parado, dominio y película antigua: iguales salvo el suavizado. Los 330 personajes hacen ataque, habilidad, C y ulti sin errores. En línea, bien en dos páginas.
- **Sin comprobar**: en una tarjeta gráfica de verdad y en Windows (lo prueba el usuario con F3 y «Copiar informe»).

## 25-12-2026: la beta pasa a ser el juego principal y se actualiza sola
- La raíz carga el juego de `beta/`. Programa de Windows con actualización desde el menú (probado con Electron en Linux y un servidor que falla a propósito; en Windows, sin probar). Release única preparada en `herramientas/exe/release.yml`; falta que el usuario la active desde la web.

## Alfa · Cierre: última nota 9,85, fallos abiertos y propuestas (27-12-2026)
Trabajo parado a petición del usuario; no hay otra ronda en marcha.
- **Última nota del evaluador (ronda 41): 9,85** (la 40: 9,84). Mapas: Tren 9,90, Sanctum 9,89, Colegio 9,87, Camping 9,87, Cristal 9,86, Barco 9,85, Súper 9,85 y Shibuya 9,82. Ultis: Gemini 9,90, Pac-Man 9,87, Gyro 9,87, Deadpool 9,86, Peacemaker 9,85, Claude 9,85, Chihiro 9,84, Copilot 9,83, ChatGPT 9,82 y Luffy 9,79; habilidad de Naruto 9,74; bolas gigantes de Ryu y Johnny al chocar, 9,80 y 9,76. Es la nota de antes de corregir su lista: lo corregido después no se ha vuelto a puntuar.
- **De esa lista, corregido**: los cinco fallos medios (clientes de Shibuya, humo de Naruto, cráter de Luffy, resaca del muelle, amarillos sucios) y, de los leves, las bolas gigantes, Copilot, Claude, ChatGPT, Gemini, el aviso de Pac-Man, la estela de Eagly y el trigo de Sanctum.
- **Los leves que quedaban**: revisados el 28-12-2026; corregidos o dados por buenos uno a uno en `alfa/PROGRESO.md` («Mapas y remates pendientes» y «Limpieza de fallos leves»).
- **Propuestas de equilibrio sin hacer** (esperan al usuario): que la bola gigante de Ryu, Johnny y Gyro suelte su explosión final al chocar con un obstáculo (la ficha de Ryu dice que lo atraviesa todo).
- **Ideas de aspecto de esa lista**: hechas el 28-12-2026 (`alfa/js/171-remates.js`).
- **Sin probar**: tarjeta gráfica y móvil reales, sonido de oído, conexión real entre dos casas y partida larga. El humo nuevo, los cráteres y los remates de hoy no se han mirado uno a uno en calidad baja ni en móvil, ni medido su coste; el juego en línea se probó con los 138 personajes antes de esos cambios y, después, con los ocho que tocan (sin errores).

## Alfa · Rondas 37 y 38 del evaluador: notas 9,80 y 9,81, y la lista de la 38 corregida (27-12-2026)
- **Mapas**: montañas y lagos de Ooo con estratos, nieve en placas y ventisquero; colegio con retratos de magos dormidos que abren los ojos, círculo de tiza con velas y mesa de estudio; Laberinto con la moqueta rasgada donde cambia de sala (`lbJunta`), penumbra difuminada (`lbSombra`) y sillas nuevas; toldos del Coliseo cosidos, con faldón y ribete, y emperador con laurel; casas de nácar de Namek y espuma al vadear (`efVado`, en vez de la marca de «ralentizado»); charcos y café del Súper; mercado y grafiti de Ciudad; leña de la Nieve.
- **Época glacial**: mamut lanudo nuevo dentro de un bloque de hielo tallado (con grietas, burbujas y nieve en las esquinas), ventisquero de una pieza y manchas de tundra sin escalones (`gnoise`).
- **Personajes**: el reloj de Ben 10 es una esfera de metal y cristal; el mono lanza con brazos de verdad, por turnos; Spider-Man, Deadpool, el Chef y otros giran el hombro que lanza (`VD_HOM`); ultis con firma propia de Escopetera, Chainsaw Man y Doom Slayer (`EF_FRENTE_DE`); letras de Mordecai; bocadillo de Sans; rosa de Steven, yunques de Bugs y martillo de Linterna Verde modelados.
- **Sin círculos de compás**: los aros de alcance y de onda van a pincel (`efPincelAro`, dentro de `efCirc` y `efAlcance`; los sellos y escudos que se preparan en su propia hoja siguen exactos); lo que queda de una mejora se cuenta con una corona de cuentas que se apagan (`alRato`: Mario, el Capitán y la carga de Sonic); Brigitte cura con un corro de pétalos y cruces; el humo de Batman tiene volumen; el latido de la rockera es una cuerda que vibra. Las copas de los árboles se abren más cuando debajo hay un jefe.
- **Jefe y pantallas**: el fuego del Dragón es un chorro (antes parecían escamas); el cartel de fase no tapa al jefe; bestiario con retratos grandes al mismo tamaño y fondo que contrasta; el final de partida en vertical ya no deja asomar filas bajo los botones; Gachapón con el precio en rojo cuando no llega.
- **Sin probar**: gráfica y móvil reales, sonido de oído y conexión real.

## Alfa · Ronda 36 del evaluador: nota 9,79 y su lista en marcha (27-12-2026)
- **Explosiones de energía nuevas**: hebras de luz que se abren y se vacían por dentro, en vez de humo teñido que parecía un arbusto. Se ve a quién le das.
- **Ocho ondas de choque distintas** según el poder del personaje (luz, hielo, polvareda, cuerda que vibra, casillas digitales, tinta, pinceladas de aire, arcos eléctricos); antes casi todos compartían la misma.
- **A oscuras se ven los enemigos**: noche de Batman, apagón del Impostor y película de Cuphead los vuelven a pintar por encima; la niebla de Subaru ya no tiene lados rectos.
- **Definitivas más legibles**: rayo de Cíclope sin anillos que lo tapen, calavera del Lich que clarea antes, Big Bang de Vegeta sin destello blanco, llegada de Alien X con cielo estrellado, onda de miedo de Lord Sonrisa.
- **Runas solo para magos**: Johnny traza una espiral áurea; Steven, Mob, Shang-Chi y Claude tienen motivo propio.
- **Hecho de su lista**: faraón del Desierto tallado de nuevo, foso del gusano con garganta y tres coronas de dientes, pilas de rocío; mina de Cristal con bocamina de verdad; molino en escorzo, cañón y nubes del Reino; mamut con patas; esqueleto del Jurásico articulado; charca del Pantano; minigolf y círculos del Camping; espiral y laboratorio de Halloween; motos de Sanctum; orillas mojadas en Namek. Base: postes de bastón de caramelo, borde de nieve con volumen y rótulos que no se pisan en el móvil. La vida del jefe se lee entera aunque él se ponga detrás. Bosque: hierba entre las losas del ajedrez y setas que se leen como setas. **Épocas**: el Oeste estrena pasarelas de tablones, charco del pozo y partida de herraduras en plena calle; el lago glaciar es hielo de verdad.

## Alfa · Estación y Coliseo: los dos mapas más vacíos, amueblados (26-12-2026)
- **Fallo corregido en la Estación**: las torretas que se encienden con monedas habían desaparecido al rehacer el mapa. Vuelven, con 24 repartidas por el borde y los pasos entre sectores. Cuestan y pegan lo mismo que antes. En línea el invitado ve cuáles están encendidas.
- **Estación**: taller con un caza abierto y su motor, depósito de combustible, sala de ordenadores, muelle de carga con cinta y rayos X, canales de refrigerante, segundo jardín con huertos y colmenas, munición del cañón, recreativas, sofás y ping-pong, y sala de cartas con constelaciones, telescopio y planetario. Bancos y catalejo en cada mirador.
- **Coliseo**: cabeza y mano de una estatua gigante caída, jaula abierta con las huellas de su león (que duerme encadenado), patio donde entrenan tres aprendices, balista de asedio, metas de carreras, red y tridente, y pétalos bajo el palco.
- Los muebles nuevos chocan: hay algo más de cobertura que antes en los dos mapas.

## Alfa · Ronda 34 del evaluador: nota 9,79 y su lista corregida (26-12-2026)
- **Obstáculo invisible corregido** en el Claro: la charca de los patos existía pero la tapaba la hierba. Ahora se ve, con nenúfares y juncos.
- **Agua nueva** en la base, el Reino Helado, las épocas y todos los mapas que tienen agua: fondo, orilla y brisa, sin la red blanca de antes.
- **Épocas de la Agencia**: cada una es un trozo de historia arrancado, con el borde roto y pedazos flotando en el túnel del tiempo. Egipto tiene una tumba a medio desenterrar.
- **Estación**: planeta con mares, continentes, nubes, noche y halo, y una luna.
- **Base de Navidad**: nieve apartada a pala, con montones y suelo mojado.
- **Mapas**: tiendas de tres formas, islote del faro con casa y huerto, nubes de cubos con volumen, pantallas de Shibuya sin repetir y puente de basalto en el Reino de Fuego.
- **Habilidades**: repasadas las segundas habilidades. Rehechas la trenza de Gemini, la bola de aire de Aang, la barrera de Shang-Chi, las Espadas del caos, la jaula de Linterna Verde, la escopeta de fuego, la seda de Hornet y el rayo de los ojos.
- **Combate**: cada jefe dispara un proyectil propio y cada personaje rompe el suelo a su manera.
- **Rincones nuevos**: mercado de Cubos con tres oficios, campamento de una expedición en el Glaciar, laboratorio de la Nave con un tanque roto y su rastro, charcos de lluvia en la época medieval y croquet y carretilla en los jardines de la base.
- **Retratos**: los 138 caben enteros en los menús (se cortaban diez, entre ellos el pico de Steve y las cuchillas de Eren y Depredador). Cuchillos del Chef y del Impostor modelados.
- **Sin probar**: gráfica y móvil reales, sonido de oído y conexión real.

## Alfa · Ronda 32 del evaluador: nota 9,78 y su lista corregida (25-12-2026)
- **Fallo grave corregido**: el Vestuario en móvil vertical se tapaba con las monedas.
- **Reino de Fuego**: suelo nuevo. Las placas cambian de tamaño y color según lo cerca que estén de la lava; hay ceniza, árboles abrasados, obsidiana y respiraderos. El puente del castillo acaba en tierra firme.
- **Restos propios en cada reino**: dragón y espada de gigante (Fuego), mano con anillo (Nocheósfera), ballena (Glaciar) y costillar (Helado). Antes era el mismo esqueleto.
- **Mejoras**: 24 iconos nuevos (48 en total). Las que cambian una técnica llevan su emblema con una chapa que dice qué mejora.
- **Base**: el desagüe del estanque entra en la muralla por una bóveda de piedra con reja, también nevada.
- **Combate**: explosiones de color calculadas en volumen, chorro de tinta líquido de Cuphead, vuelo de Desdentao con sombra, robots de Mechamaru y victoria del Reino Helado con cámara y ola.
- **Móvil vertical**: las tarjetas de pausa y final del Reino Helado caben enteras y con los botones siempre a la vista. En ventanas estrechas de ordenador la fila de mejoras ya no cae en columna por el centro.
- **Sin probar**: gráfica y móvil reales, sonido de oído y conexión real.

## Alfa · Tras la ronda 31: detalles con historia (25-12-2026)
- **Mapas**: medallón de bronce con laurel y gladios en el centro del Coliseo (antes una bola lisa) y plazoleta con un copo de hielo en el cruce de senderos de la Nieve. Las dos son llanas: no cambian el trazado ni los choques.
- **Base**: prado con colmenar, abejas y hamaca.
- **Habilidades**: Badeline sale de un espejo; el Colossus de Grok tiene torres de verdad y cañones que siguen al enemigo; el cheque de MrBeast cae con su sombra; el terremoto del Topo ramifica la misma grieta en cada sacudida; sierra de hueso del Médico y katana de oro de Kai.
- Solo cambia el aspecto: daños, recargas y alcances, iguales.

## Alfa · Ronda 31 del evaluador: nota 9,77, ningún fallo grave, y su lista corregida (25-12-2026)
- **Deshielo, los cinco reinos rehechos en Blender**: glaciares nuevos; suelos con lago, tres arroyos con pasarela y cosas que el hielo guardaba (esqueletos, barca, tronco, grimorio, yunque, dónut, columnas, menhires); **cinco castillos distintos**: corona de hielo, tarta de tres pisos con torres de cucurucho, fortaleza en la boca de un volcán, bastión de la luna con alas y rosetón, y templo del copo. El choque del castillo pasa de rectángulo a óvalo para seguir la planta nueva.
- **Al vencer al jefe el castillo se derrumba**: se agrieta, cae por bloques de fuera adentro, salpica y se hunde en su lago (antes se volvía transparente).
- **Jefes**: si se ponen detrás de su barra, esta se aclara y el nombre sigue legible; los carteles de fase y victoria bajan para no taparlos.
- **Contorno de luz** del personaje cuando la horda lo rodea.
- **Final de la partida**: versión vertical propia para el móvil y portal de vuelta a la base al salirse.
- **Prados del oeste de la base**: colmenar con lavanda y abejas que salen a libar (duermen de noche y con nieve), y rincón con hamaca, libro y limonada; en Navidad la nieve cuaja a parches encima. Iconos de mejora rehechos como objetos (velocímetro, cargador, catalejo, flechas, gota).
- **Móvil en vertical**: el juego entero se puede usar de pie. Tiempo, bajas y monedas en columna a la derecha (antes tapaban la vida), barra del jefe entera, avisos fuera de los botones, las tres mejoras de nivel a la vez, y vestuario, mapas, sinergias, pausa y Deshielo recolocados.
- **Explosiones** con volutas y color pleno (`arte/brasa.py`).
- **Destrucción**: cuatro ruinas distintas (casa, aula, tienda y cafetería). La puerta temporal de la oficina ya no pisa el rótulo del mostrador.
- **Base nevada**: el fuerte sale de debajo del árbol.
- Solo aspecto: daños, recargas y precios, iguales.

## Alfa · Ronda 30 del evaluador: nota 9,75 y sus arreglos (25-12-2026)
- **Hordas legibles**: al pintar (`efTextos`), críticos y golpes grandes primero, más aire cuantas más cifras haya, tope de cifras y nada encima del personaje; un solo multiplicador de racha a la vez. No cambia ningún daño.
- **Jefes**: rótulo de fase bajo la barra (también en móvil), barra que se aclara si el jefe está detrás, cámara que sube un poco cuando lo tienes justo encima, y destello de golpe corto: con fuego seguido ya no se quedan en blanco.
- **Explosiones de energía** (`fx-brasa.webp`, `arte/brasa.py`): la misma bola con volumen que la granada, teñida de cualquier color.
- **Escena del final** (`js/161-final.js`): el sitio donde acabó la partida, el personaje tendido y quien lo derribó; con récord, sello de oro y papelillos; al salir, el personaje entero.
- **Menús**: listas que se desvanecen con una flecha si siguen, pausa/final/opciones mayores en pantalla grande, ficha del HUD que se ensancha con nombres largos.
- **Home run** de Tung Tung con pelota y estallido en el bate.
- **Base nevada**: muñecos, trineo, fuerte, bola a medio rodar, pala, ángeles, huellas y rodadas (`arte/nieve_juegos.py` + `nevada.py`; `python nevada.py prueba` guarda el PNG en `SAL`). Solo en Navidad; muñecos, bola, trineo y fuerte chocan.
- **Campamento**: huerta con seis cultivos (`arte/cultivos.py`, compartido con el claro).

## 25-12-2026 (tarde) · Épocas de la Agencia, tren y ultis con forma propia (alfa)
Solo aspecto: ni daños ni recargas. Nota del agente evaluador en la ronda 27: **9,6** (la 26 fue 9,5).
- **Agencia del Tiempo**: vikinga, glaciar, futuro, oeste, egipto, destrucción y medieval rehechas o enriquecidas (fragua, runas, oasis, catas, mosaico con águila, taller de asedio, puestos de alfombra…). La puerta temporal ya no aparece pegada al gran reloj.
- **Tren**: paisaje exterior nuevo (río con puente, siega con tractor, calabazas, viña, granja).
- **Base en Navidad** (del 8-12 al 6-1): nevada sobre toda la ciudadela. Solo adorno.
- **Combate**: ultis de fuego con llamaradas propias por personaje, también en calidad baja; sello arcano del Mago, telaraña y capullos de Espina, ruleta de casino del Tahúr, portal del Hechicero, nube de pelea del Joker, tajos que se leen en nieve y arena; rocas con volumen.
- **Menús**: vestuario y mesa de mapas más compactos en móvil tumbado.
- **Sin probar**: tarjeta gráfica y móvil reales, sonido de oído, conexión entre dos casas.

## 25-12-2026 · Pantano encharcado y nueva Prehistoria (alfa)
- **Pantano**: un quinto del terreno es ahora agua somera con el barro del fondo a la vista, junqueras, lentejas, piedras y corros de setas que alumbran. **Se pisa sin frenar**; al andar levanta ondas y gotas (jugadores y enemigos). El agua honda, la que corta el paso, sigue donde estaba.
- **Prehistoria (Agencia del tiempo)**: fuente termal de colores con costra, vaho y burbujas en el sitio de la charca; cuatro losas con pinturas rupestres, veredas pisadas, pieles secándose, taller de sílex y colmillos a la entrada de la cueva.
- **Aldea vikinga (Agencia del tiempo)**: foto nueva, mismo trazado.
- **Navidad**: la base entera nevada (tejados, setos y copas) y nevada en tres profundidades; solo del 8 de diciembre al 6 de enero.
- **Ultis de fuego** con forma propia para cada personaje; Ingeniero con engranajes y llave grande; el orbe del Mago tiene cuerpo; nube de pelea del Joker; tajos con base oscura en nieve y arena; el disparo sale de la altura del que vuela.
- **Vestuario**: en pantalla grande se ven todas las técnicas a la vez, sin pestañas. En móviles estrechos, dos columnas, y la mesa de mapas con tres. Cada icono cambia según la técnica.
- **Coliseo**: medallones con teselas menudas y contorno: se leen a tamaño de juego.
- **Barco**: rosa de los vientos taraceada entre las escotillas, tablas oscuras siguiendo el casco, red de pesca y rayuela de tiza. No chocan.
- **Supermercado**: el lateral izquierdo es una zona fría (suelo helado, género tras el cristal, ventiladores, vaho y un pingüino de peluche).
- **Laberinto**: charcos de luz en la moqueta en vez de reflejos.
- Comprobado: los 138 personajes sin errores en solitario y en línea simulado (antes de los retoques de barco, súper y Laberinto, que son de dibujo). Sin comprobar: móvil y gráfica reales, sonido de oído y conexión real.

## 25-12-2026 · Laberinto con salas, Coliseo y ficha con aspectos (alfa)
- **Laberinto amarillo**: las cuatro esquinas son ahora salas distintas (piscina cubierta, sótano de calderas, oficina azul y sala de fiestas), con su pared, su suelo, sus muebles y una pieza grande en medio. **Cambia el trazado**: se despeja el centro de cada sala y hay cuatro piezas sólidas (por encima de la piscina pasan los disparos). Comprobado que los enemigos llegan.
- **Navidad en la base**: árbol adornado con regalos, guirnaldas de luces que alumbran de noche y nieve. Sale solo del 8 de diciembre al 6 de enero y es únicamente adorno.
- **Coliseo**: calzada medio enterrada y cinco medallones de gladiadores en la arena. No chocan.
- **Vestuario**: pestaña «Aspecto» con el retrato de cada uno. En ordenador ninguna ficha necesita desplazarse; en móvil bajan de unas 60 a 18.
- **Llamas de verdad** en las ultis de fuego y energía; portal de Doctor Strange con hondura; puños que llegan al enemigo; iconos nuevos; el Reino de Fuego empieza separado del borde.
- Sin probar: móvil y gráfica reales, sonido de oído y conexión real.

## 25-12-2026 · Cómo se mueve cada personaje (alfa)
- **Nadie se hincha ni se deforma al andar**, y cada uno se mueve a su manera: Superman, Goku o Iron Man vuelan sobre su sombra con las piernas detrás; Claude, el Lich o el Rey Hielo flotan; Bugs y Duo van a botes; Gunter se bambolea; Hulk y Thanos pesan; Lúcio patina. Los pies van con la distancia recorrida, así que no patinan. Al disparar en vuelo bajan un poco para que el tiro salga de la mano. Tabla en `alfa/js/131-vida.js` (`VD_ST`).
- **Jake**: el puñetazo empuja con ondas hacia delante en vez de un aro. **Mundo de cubos**: el volcán echa una columna de humo de bloques. **Lobby**: los pétalos se levantan a los lados del personaje, no encima.
- Comprobado: los 138 personajes sin errores en solitario y también en línea (simulado en la misma máquina). Sin comprobar: móvil y gráfica reales, sonido de oído y conexión real.

## Estado actual
- [x] Reglas de calidad añadidas a CLAUDE.md.
- [x] GIF de referencia comprobado (`referencia/ulti_rey_hielo.gif`, 78 fotogramas a 150 ms).
- [x] Herramienta común de grabación y medición (`herramientas/`).
- [~] Inventario en árbol: **aparcado** (gastaba demasiado). Partes a medias en `progreso/inventario/`, solo como
      referencia.
- **Modo de trabajo nuevo (18-11-2026)**: sin subagentes, una cosa cada vez elegida por el usuario, él revisa los GIFs
  (ver CLAUDE.md).



## Beta · Entrar en la partida de un amigo (26-12-2026)
- [x] «Entrando en la base de tu amigo…» para siempre: dos causas reproducidas (copias distintas del juego; anfitrión en la pantalla del final) y arregladas. Ahora siempre se entra, se explica por qué se espera o se vuelve a la base.
- [x] De paso: las técnicas que cambian la ficha ya no salen translúcidas si algo dejaba la transparencia puesta (`nuevas.js`).
- Sin comprobar: dos casas distintas con el servidor público de PeerJS y el `.exe` en Windows.

## Beta · Las seis mejoras que eligió el usuario (24-12-2026)
- [x] Sonido por capas, enemigos propios de cada mapa, choques entre cuerpos y repaso de efectos flojos.
- [x] Cinco ultis combinadas nuevas (`duos-2.js`): vistas entre dos jugadores, con aliado, en móvil con efectos en bajo y en línea simulado.
- [x] Personajes que se hablan: 374 personajes y variantes con frase propia y 261 conversaciones de pareja.
- [x] Multidisparo y Perforación: medido con los 327 personajes; funcionan donde hay proyectiles y no se ofrecen donde no harían nada.
- [x] Fallo encontrado al medir: el ataque básico de Daredevil no hacía daño (`z.k` se machacaba). Arreglado.
- Sin comprobar: Windows y móvil de verdad, en línea por internet y los sonidos de oído. El equilibrio de los 11 personajes que ahora aprovechan Multidisparo y Perforación (pegan bastante más con esas mejoras) hay que verlo jugando.

## Beta · Ultis combinadas y portales (24-12-2026)
- [x] Seis ultis combinadas que saltan solas al coincidir dos técnicas (`duos.js`, `duos-vista.js`): probadas entre dos jugadores, con un aliado y en línea simulado.
- [x] Gomu Gomu no Rasengan rehecha tras la captura del usuario (brazo cortado, bola encima del puño): brazo y puño de una pieza desde el hombro y el Rasengan alrededor del puño. Lo mismo en el puñetazo, el Gatling y la Gigant Pistol de Luffy y en los golpes de Jake.
- [x] Por los portales de Doctor Strange se ve el otro lado (unos 3 ms por fotograma con los dos en pantalla, sin tarjeta gráfica).
- Sin comprobar: Windows y móvil de verdad, en línea por internet y cómo suenan los efectos nuevos (solo se ha medido que no saturan).

## Beta · Lo que pidió el usuario tras probar la copia de escritorio (22-12-2026)
**Fallos**
- [x] Clic derecho mantenido: el ratón se queda quieto hasta soltarlo. Son los gestos del ratón de Edge u Opera (en Chromium con eventos reales el juego responde bien): la web lo detecta y explica cómo quitarlos; en el .exe no existen. **Falta que el usuario lo confirme en su equipo.**
- [x] Va a tirones; los rayos (Broly) sobre todo. La próxima copia, en **.exe** (entregada el 23-12-2026 con los 305 personajes; comprobado que arranca con el mismo Electron en Linux, no en un Windows de verdad; sin firma digital). Falta que el usuario diga si aún va a tirones. Hecho: nitidez y efectos que se ajustan solos (`nitidezAuto`) y ajuste «Nitidez». Hecho también (23-12-2026): el suelo guardado por baldosas (`suelos.js`), que era lo que más pesaba en todos los mapas (la mitad de coste). Falta probarlo en su ordenador con el .exe.
- [x] El ácido del Alien daña donde no se ve ácido.
- [x] Pac-Man tiene pies que se mueven: fuera.
- [x] Bill Cipher mira siempre hacia arriba: que mire hacia delante.
- [x] Los bots de la base se salen de los muros y no vuelven.
- [x] Omni-Man (y otras ultis que van a por alguien): si el enemigo está detrás de un muro no llegan y pegan al aire.
**Sistemas**
- [x] Rayos anchos: que se corten por tiras contra las paredes, no enteros.
- [x] Explosiones menos de dibujos animados, con el estilo del juego: humo y fuego con volumen en pocos tonos (`volumen.js`).
- [x] Puñetazos con el brazo de la propia ficha (`Posturas.golpe`).
- [x] Los que saltan, saltan de verdad (`KT.leap`).
- [x] Ultis con preparación (`gesto@segundos` en `ANIMS`, `impulso` en `16-animaciones.js`); Iron Man carga el reactor 1,1 s.
- [x] Alientos en cono (`soplos.js`): Superman, Sub-Zero y Demonio; Scorpion se corta con los muros.
- [x] Proyectiles de los básicos y habilidades: cada uno con su estela y su cabeza (`proyectiles.js`; fuera la cola de luz común de `Fulgor.shot`).
- [x] Repaso de todas las ultis (26 rehechas el 23-12-2026 en `nuevas-9.js` y `nuevas-10.js`): que peguen con el personaje y se entiendan. Vistas las 268 (23-12-2026). **Por rehacer el dibujo**: Tanjiro (dragón de agua), los cuatro Spinjitzu, Moon Knight, Fern, Korra, Aquaman (Karathen), Freddy, Harry (ciervo), Mewtwo, Homer (Cerdo Araña), Tormenta, Knuckles (que se vea la Esmeralda), Madara (meteoritos), Cell (que se hinche), Freezer (Supernova) e Itachi (Tsukuyomi). **No se nota nada al lanzarla**: Escopetera, Mono, Tracer, Doom Slayer, Maki, Jett y Nezuko.
**Personajes**
- [x] Godzilla: seis alientos distintos (`titanes.js`) y macroexplosión de Minus One.
- [x] David Martínez: el Sandevistan cambia toda la pantalla.
- [x] Hollow Knight: ulti (o mejora) con la forma del vacío.
- [x] Bowser: aliento de fuego al clic derecho y lo del clic derecho a la C.
- [x] Deku (ulti Detroit Smash) y All Might (puñetazos).
- [x] Finn: la espada de hierba lo envuelve al lanzar la ulti; el proyectil, un corte más grande.
- [x] Desdentao: ulti con las escamas azules encendidas.
- [x] Piccolo: Makankosappo se carga todo lo que quieras, más daño cuanto más cargas, se cancela si te pegan.
- [x] Mob: mejor en general y el 100 % como en la serie.
- [x] El Lich: la bomba.
- [x] Gambito: aprovechar la energía cinética (lo que toca explota).
- [x] Gohan Bestia: gesto del básico y ulti nueva.
- [x] Toji: ataque básico que se entienda.
- [x] Loki, Dios de las Historias: rehacer efectos.
- [x] Samurai Jack y Flash: ulti nueva.
- [x] Marceline: el murciélago gigante (dibujo de ChatGPT, tanda 1).
- [x] **Tandas 1, 2 y 3 de ChatGPT integradas (23-12-2026)**: Ultron y 24 variantes con kit, efectos y sonidos propios (`variantes*.js`). Probado: sin errores en alto, en línea (anfitrión e invitado) y en «bajo»; ninguna ulti gasta más que la del Rey Hielo. Faltan por venir `vfundador` (Eren) y `vtanjirorey` (Tanjiro).
- [x] **Tandas 4, 5, 6 y 7 integradas (23-12-2026)**: 13 variantes y 36 personajes (`tanda-*.js`); la beta tiene 305. Probado: los 305 sin errores; 30 de los nuevos en línea simulado (anfitrión e invitado); 24 ultis medidas (la más cara, Akaza: pico 75 ms; Rey Hielo 95-98 en la misma prueba de antes); vestuario. Sin comprobar: tarjeta gráfica y móvil de verdad.
- [ ] Segundo encargo a ChatGPT entregado (23-12-2026): `beta/ENCARGO-PERSONAJES-2.txt`, 120 en 9 tandas. Falta que lleguen los dibujos.
**Para el usuario**
- [x] Lista de variantes y personajes nuevos con sus habilidades, lista para pasar a ChatGPT: `beta/ENCARGO-PERSONAJES.txt` (42 variantes, 56 nuevos y la ulti de Marceline, en 8 tandas). ChatGPT entrega `fichas-tandaN.js` con `Fichas`, `Cosas` y `Efectos`; el kit lo hace Claude. El usuario añadirá sus ideas en la tanda 9.
- [ ] Con la lista cerrada: conectarse al ordenador del usuario, abrir su ChatGPT y encargarle los dibujos (permiso dado por él el 22-12-2026).

## Beta · Puesta en marcha de las propuestas votadas (22-12-2026)
Votos del usuario: 108 «sí» y 7 «no» (Kai, Cole y Medusa se quedan igual; Pepinillo Rick como variante; otra C para Rigby y Mordecai; fuera Alicia).
- [x] **Rayos y relámpagos**: cada uno con su dibujo y saliendo del sitio exacto (ojos, visor, boca abierta, palmas, hacha, varita). Manos propias por debajo del pelo. Ulti de Cíclope rehecha. Ace sin el puño de dibujo. Shrek monta a Dragona. Probado: 268 personajes y 49 variantes sin errores en alto y bajo; en línea dos parejas; rendimiento igual que antes.
- [x] **Explosiones, marcas del suelo y textos**: 24 clases de explosión con su suelo y su aviso (`beta/js/estallidos.js`), textos y nombres de técnicas corregidos. Probado: personajes y 49 variantes sin errores, en línea sin errores.
- [x] **Habilidades nuevas de los personajes clásicos** (`beta/js/nuevas*.js`). Probado: sin errores en alto; en línea dos parejas.
- [x] **Doce dioses rehechos y Alicia fuera** (`beta/js/dioses*.js`): Anubis, Sun Wukong, Zeus, Orfeo, Atenea, Poseidón, Hades, Artemisa, Ra, Bastet, Odín y Freyja, cada uno con su mito. Probado: 267 personajes y 47 variantes sin errores en alto (los dioses también en bajo); en línea tres parejas; la ulti más pesada (Maremoto) 83-90 ms por fotograma frente a 76-81 de la del Rey Hielo.
- [x] **Sentry y The Void** (del zip de ChatGPT que trajo el usuario; `beta/js/sentry*.js`). Dibujo sin cambios, kit y efectos pasados al motor. Probado: 268 personajes sin errores, en línea, móvil y vestuario; pico de la ulti 77 ms (Rey Hielo 95-98), Supernova 80-90 ms. Daño: básico 51/s a un enemigo (otros legendarios 40-61).
- [ ] Reaper: sin cambiar. No se copia el de Overwatch; falta decidir si se le da un kit propio.
- [ ] El usuario está probando la copia de escritorio (22-12-2026) y dirá qué efectos y personajes quiere mejorar: **eso va antes que la lista de abajo**.
- [x] Efectos de las ultis y habilidades flojas: rehechas las que quedaban (23-12-2026, `nuevas-11.js`): Siri (habilidad, C y ulti), Ace (C y ulti), Widowmaker (C y ulti), Ghost Rider, Loki (el Cetro), Papyrus, 2B, Perry y el meteorito del Mago. Mismos daños. En línea simulado sin errores.

## Beta · Propuestas de habilidades (22-12-2026, pedidas por el usuario)
Repasados los 268 personajes: **`PROPUESTAS-HABILIDADES.md`** (14 rehacer, 54 cambiar una habilidad, 44 mejorar efectos, 156 dejar igual, y 3 arreglos generales). **No hay nada hecho**: espera a que el usuario elija.
- El usuario marca sí / no y notas en https://claude.ai/artifact/1rmzaJQkBVJHR3nsZatcHp (se leen con `ArtifactData`, colección `votos`, un documento por `id`: `{v: 'si'|'no'|'', nota}`; los generales son `g-zonas`, `g-explosion` y `g-textos`).
- **Fallo encontrado, sin arreglar**: la ulti de Subaru (zona `shamak`) hace daño y aturde, pero no se dibuja, ni en la beta ni en el juego principal.

## Beta · Base nueva (22-12-2026, pedida por el usuario)
La ciudadela de la alfa, pasada a `beta/` y optimizada (`beta/js/ciudadela.js`, ver `CLAUDE.md`).
- **Medido** (1280×720, sin tarjeta gráfica, ms por fotograma, día / noche): alfa 131 / 178; beta nueva 23 / 29; base anterior de la beta 25 / 22.
- **Comprobado**: todas las estaciones alcanzables y usables, portal de batalla y vuelta, memoria liberada al salir, modo de prueba, «bajo», móvil simulado, online (visita a la base y partida), 33 mapas y 268 personajes sin errores en alto y en bajo.
- **Sin comprobar**: ordenador con tarjeta gráfica y móvil de verdad.

## Alfa · Gran repaso visual (22-12-2026, pedido por AdrianJM)
Solo en `alfa/`, solo aspecto (daños, recargas e `id` iguales). Archivos `131` a `144` (ver `CLAUDE.md`, «Alfa»).
- **Hecho**: movimiento vivo de los 138 personajes; 104 de las 138 fichas y varias skins rehechas; manos sin duplicar; brazo en los puñetazos; Kamehameha sin brazo cruzado; base entera nueva; suelo con detalle en 23 mapas y en el tren; enemigos, balas enemigas y jefes redibujados; la base ya no deja atascado al jugador.
- **Comprobado**: los 138 personajes y sus skins con ataque, habilidad, C y ulti sin errores; jefes en partida; online anfitrión + invitado; efectos en «bajo»; pantalla de móvil simulada.
- **Sin comprobar**: rendimiento en un ordenador con tarjeta gráfica y en un móvil de verdad (medido solo en un navegador sin gráfica).

## Alfa · Mapas y base en 3D (22-12-2026, pedido por AdrianJM)
Base y mapas modelados en Blender y fotografiados desde arriba (`alfa/arte/`, `alfa/img/arte/`, `js/145` a `149`; ver `CLAUDE.md`). Un agente evaluador los puntúa y se corrigen hasta que pasan.
- **Con foto definitiva y luz nueva (23-12-2026)**: base y todos los mapas en 3D.
- **Últimas notas del evaluador (ronda 18, 23-12-2026)**: portada 9,5; base 9,5 en ordenador y 9,2 en móvil; interfaz 9,3 y 9,2; vitrina, bestiario y avisos 9,2; Ciudad 9,5; Estación, Tren y Jurásico 9,4; Barco 9,3; Cubos 9,1; Nave 8,8; reinos del Reino Helado entre 9,2 y 9,3 (9,0 en móvil) y sus jefes 8,6; jefes normales 9,2; efectos 9,4.
- **Corregido después de esa ronda (sin nueva nota todavía)**: grúa y árbol de la Nave, coches, nubes y copas que tapaban enemigos; bloques del Mundo de cubos en su suelo; huellas en nieve y arena; avisos de los jefes del reino, cresta en el fin del mundo y textos enteros de la tienda; aliento del Dragón, Gran Gusano bajo tierra, cartel de jefe que sube y bestiario modelado; Jotaro en color al parar el tiempo; pintura del Inkling; entrada a la base por el centro de la rosa de los vientos; flecha de «hay más» en el vestuario.
- **Ronda 19 (24-12-2026)**, sin fallos graves: portada 9,5; base 9,5 y 9,4 en móvil; interfaz y vitrina 9,4; Nieve, Sanctum, Ciudad y Shibuya 9,5; Desierto 9,4; Cubos 9,3; Nave 9,2; reinos entre 9,3 y 9,4 y sus jefes 9,0; jefes 9,3; efectos 9,3. Por debajo de 9 quedaron el básico de Mob (8,0) y Reaper y Finn (8,3 a 8,7), corregidos después y sin nota nueva.
- **Habilidades (24-12-2026)**: vistas otra vez las 138, una a una. Nuevos en 3D: dragón de Genji, huesos de Sans, construcciones de Linterna Verde, red y disco del Depredador, moto de Tron, servidores de Grok, peces de Chihiro, Puerta mágica y alas de plumas. Las balas teledirigidas ya hacen daño a los enemigos que tienes pegados (antes daban 0) y el jefe del Reino Helado ya no puede encerrarte sin pausa.
- **Ronda 23 y derrota de jefes (24-12-2026)**: nota global 9,3. Los jefes ya no desaparecen de golpe: se agrietan con la luz de su color y revientan en trozos de su dibujo (los diez, también en línea y en móvil). 32 emblemas cambiados por otros que cuentan su técnica, llamaradas de la C de Tanjiro, cartas de nivel que caben en el móvil, puñetazos que se recogen, barra de la C con su tecla, y en el Deshielo combos con el nombre de cada reino y púas del Demonio en carmín. También: los enemigos normales caen con cuerpo (ruedan, se desmontan o se desparraman), recoger objetos y abrir el cofre tiene animación, subir de nivel marca un sello dorado con «¡Nivel N!» y Goku reúne energía a su alrededor al cargar. Los portales dejan ver el mapa de destino y los jefes caen del cielo al llegar.
- **Momentos corrientes (24-12-2026)**: los enemigos caen con cuerpo, los objetos saltan hacia ti, subida de nivel y cofre con sello y luz, portales que dejan ver el mapa de destino, jefes que caen del cielo, escudo de placas, curación con hojas de luz, máscara de Crash, marca del Verdugo, auras de curación y números grandes con espacio (25 000).
- **Estelas y piezas pequeñas (24-12-2026)**: las estelas de Sans, Mechagodzilla, Batman, Madeline, Invencible, Miles, Reigen, Lobezno y Genji eran manchas redondas; ahora son la figura del personaje hecha de luz. Gotas con forma, humo suave, pintura con textura, vacío estrellado de Alien X, alma del Espectro, merienda de la mochila de Finn y costuras de la pelota de Mordecai (se dibujaban fuera de la bola). Prueba de los 138 sin errores.
- **En línea**: arreglado un error por fotograma del invitado con la barrera de Mechagodzilla.
- **Interfaz y habilidades (23-12-2026)**: marcador rehecho, básicos con peso, ultis con cuerpo de color, dominios que se tragan el mundo poco a poco.
- **Rendimiento**: iluminar a cada personaje cuesta la mitad o menos (base: de 82 a 52 ms por fotograma sin tarjeta gráfica, con la máquina ocupada).
- **Combate al mismo nivel (en curso)**: 22 enemigos y 10 jefes modelados en 3D; los 138 personajes iluminados como figuras; explosiones, plasma, humo, llamas, hielo, puños y objetos de habilidad en volumen; ultis sin garabatos. Habilidades de los 138 vistas una a una; aros lisos sustituidos por ondas de energía, grietas y cascotes con volumen, círculos mágicos encendidos y enemigo congelado en un bloque de hielo tallado. Falta repasar algunas ultis sueltas.
- **Sin comprobar**: tarjeta gráfica y móvil de verdad; varios jugadores con las puertas de época.

## Beta · Repaso visual (22-12-2026, pedido por el usuario)
Solo en `beta/`, solo dibujo (daños, recargas e `id` iguales). Detalle de los archivos en `CLAUDE.md`, «Beta 2.0».
- [x] **Combate común** (`pulido.js`, `fulgor.js`): golpes, números, muertes, apariciones, balas enemigas, luces y trazos de las firmas.
- [x] **Mobs y jefes** (`horda.js`, `colosos.js`): 19 mobs y 9 jefes redibujados y animados; bestiario con sus dibujos nuevos.
- [x] **Fichas de todos** (`arsenal.js`): armas, capas con vuelo, piernas, volumen y sombra de contacto.
- [x] **Explosiones gigantes** (`pulido.js`, `boomAir`): las de más de 120 de radio son un frente de fuego que se abre; antes eran burbujas enormes que tapaban a los mobs.
- [x] **Medusa**: los mobs petrificados son estatuas de piedra que se agrietan y revientan (antes salían cubos de hielo).
- [x] **Personajes propios** (`propios.js`): Lobo y Topo rehechos; efectos de Giro, Chef, Lobo y Topo.
- **Comprobado**: los 268 con ataque, habilidad, C y ulti sin errores, en efectos altos y bajos; los 10 jefes en partida; vestuario en ordenador y en tamaño de móvil. Online simulado en local (anfitrión + invitado, 3 parejas) sin errores y con los mismos dibujos en los dos. Tiempo por fotograma con 80 mobs, ulti y explosiones en un navegador sin gráfica: 44,5 → 48,7 ms en «alto» (+9 %) y 23,5 → 23,8 ms en «bajo».
- **Sin comprobar**: ordenador con tarjeta gráfica, móvil de verdad y online por internet con dos ordenadores.
- **No hecho**: las caras de los personajes conocidos no se han redibujado una a una (son las de ChatGPT, que gustan); reciben las mejoras comunes.
- Quitadas las siluetas genéricas que salían del personaje al atacar o lanzar habilidades, C y ultis (`fulgor.js` y su sustituto en `pulsos.js`), a petición del usuario. Comprobados los 268 en alto y bajo y una pareja online simulada: 0 errores.


## Beta · Kits nuevos del Elenco (16-12-2026)
- Pedido: «cámbiales las habilidades, básicos y mejoras a cosas que sean más referencias… haz como si no tuvieran nada». Se rehacen los 112 desde cero con técnicas de su serie y una mecánica propia cada uno (barra, forma, marcas, contador…). Motor `beta/js/kits.js` (`KT`).
- [x] Anime (36) — `kits-anime.js`. Ejemplos: Gohan (Ira → forma Bestia, Masenko, Makankosappo), Freezer (sube de forma con las bajas hasta Golden), Kakashi (la C copia la última técnica), Itachi (marcas de cuervo que revienta el Tsukuyomi), Nobara (clavos + Resonancia), Zenitsu (dormido carga truenos para el Hekireki), All Might (el Poder se gasta solo), Saitama (Puñetazo serio), Jin-Woo (almas → «¡Levántate!»), Gon (Jajanken piedra/papel/tijera).
- [x] Héroes (16) — `kits-heroes.js`: Black Panther (energía cinética), Bruja Escarlata (caos que estalla, Westview), Loki (ilusiones, variantes, el Cetro; skin Dios de las Historias), Venom (biomasa), Rocket y Groot (chatarra → torreta), Tormenta (mojados + rayos), Magneto (atrapa balas y las devuelve, Golden Gate), Ghost Rider (pecados + Mirada de penitencia), Moon Knight (3 personalidades), Omni-Man («¡PIENSA, MARK!»), Wonder Woman (brazaletes y lazo), Flash (correr carga, Speed Force), Aquaman (agua y Karathen), Joker (gas de la risa), Harley (home run), Cyborg (escaneo).
- [x] Videojuegos (32) — `kits-juegos.js`: Hanzo (Dragonstrike), Widowmaker (tiro a la cabeza, visión infrarroja), Winston (Furia primigenia), Kiriko (ofudas, zorro), Junkrat (RIP-Tire), Jinx (Pow-Pow/Fishbones, ¡me emociono!), Vi, Luigi (Succionaentes, Gooigi, Linternazo), Bowser (Bowser Furia), DK (Puñetazo gigante que se carga), Pikachu, Lucario (aura con poca vida, megaevolución), Mewtwo, Knuckles, Tails, Spyro (gemas → Sparx), Ratchet (rueda de armas y tornillos), Jefe Maestro (escudo que se recarga), Lara, Geralt (Señales y plata/acero), Dante (estilo D → SSS, Devil Trigger), Cloud (Límite, Omnislash), Sefirot, Chun-Li (barra de Super), Raiden, Ezio, 2B (Pod), Jett (Tormenta de cuchillas), Leon (tiro y patada), Freddy (energía y apagón), Papyrus (ataque azul), Zagreus (bendiciones).
- [x] Dibujos (28): Marceline (se come el rojo), Patricio (roca, ¡Wumbo!), Homer (dónuts, Cerdo Araña), Shrek (capas de cebolla, «¡Esta es mi ciénaga!»), Po (paz interior, llave Wuxi), Stitch (4 brazos, ¡Ohana!), Buzz («¡Hasta el infinito…!»), Zuko (honor, redirigir el rayo, Agni Kai), Toph (sentido sísmico, metal control), Korra (4 elementos, Estado Avatar), Jack (concentración), Bill Cipher (tratos, Raromagedón), Perry (-inadores), Gumball (Darwin, mamá enfadada), Yoda (Fuerza, ala-X), Mando y Grogu (beskar, silbadores), Harry (Expelliarmus, Accio, Patronus), Gandalf («¡No puedes pasar!»), John Wick (doble toque, el lápiz), Terminator («Volveré»), Neo (tiempo bala, el Elegido), Eleven (Fuerza y nariz, cerrar la puerta), Ghostface (la llamada, Scream), Kong (furia, hacha), Ghidorah (3 cabezas, vuelve a crecer), Mothra (polvo de escamas, sacrificio), Skibidi Toilet (baile, ejército de váteres), Nyan Cat (estela de arcoíris). Probado: 268 personajes sin errores; daños en la escala de los demás kits.
- Probado: 268 personajes sin errores; daño de cada habilidad contra 14 mobs juntos, bajando las ultis que se pasaban. Los efectos son sencillos (los del motor de ChatGPT).

## Beta · Elenco de 112 personajes nuevos (15-12-2026)
- Pedido: «hazlos todos directamente». ChatGPT no quiso hacer personajes reconocibles solo con texto, así que Claude hizo la base de todos: kit completo, ficha y cara con el estilo de la beta. Después el usuario se los pasa a ChatGPT para que mejore el dibujo y los efectos.
- Hecho: motor `beta/js/elenco.js` y kits en `elenco-anime.js` (36), `elenco-heroes.js` (16), `elenco-juegos.js` (32) y `elenco-dibujos.js` (28). Las fichas, caras y mascotas están en `elenco-caras.js`.
- Cada personaje tiene: ataque, habilidad, C, ulti, 2 mejoras propias, 3 evoluciones y una legendaria, con habilidades distintas entre sí. Loki tiene la variante «Dios de las Historias».
- Probado con `kit.js`: todos usan ataque, habilidad, C y ulti con todas las evoluciones sin errores en consola. Revisé las cifras de daño contra 14 mobs juntos y bajé las que se pasaban mucho.
- **Pendiente** (lo dijo el usuario): repasar juntos los efectos de los ataques. Ahora son sencillos: anillos, destellos, balas con forma y zonas con su símbolo. **No llegan al listón del Rey Hielo.**
- **Pendiente**: algunas fichas son aproximadas (por ejemplo, las trenzas de Lara o las coletas de Harley quedan tapadas por la cabeza). Los kaiju (Ghidorah y Mothra) se ven grandes en el vestuario.
- **Sin probar**: el online con estos personajes.

## Encargo del 11-12-2026: personajes nuevos y rediseños (se hacen de uno en uno, con /clear entre medias)
Pedido del usuario, por este orden. Marcar al terminar cada uno (un commit por personaje).
- [x] **Shang-Chi** (Marvel, los Diez Anillos) — `js/121-shangchi.js`. Ver abajo.
- [x] **Genji** (Overwatch): «cúrratelo».
- [x] **Joker** (Persona 5) con su Persona, **Arsène**.
- [x] **Batman** (`sombra`): rediseño de aspecto (que se parezca más) y habilidades más suyas + skin **Batman Beyond**
      con habilidades propias (`108-skins.js`).
- [x] **Superman** (`paragon`): que se parezca más (aspecto).
- [x] **Doctor Doom** (Marvel).
- [x] **MrBeast** («no sé cómo lo vas a hacer, pero añádelo»).
- [x] **Bakugo** (My Hero Academia).
- [x] **Piccolo** (Dragon Ball).
- [x] **Doctor Strange** (`hechicero`): que se vea como él, y sus habilidades y su básico también.

### Shang-Chi (11-12-2026) — `js/121-shangchi.js` (personaje nuevo, épico, daño)
- Ficha: pelo negro con mechón, chaqueta roja con escamas doradas de dragón, puños en guardia de kung-fu y los anillos
  apilados en las muñecas (5 por brazo). Los anillos lanzados **desaparecen del brazo** y la barra del HUD dice
  «Anillos: N/10».
- Básico: un anillo por puñetazo (brazos alternos, kind `boomer`): golpea a la ida y a la vuelta (11 de daño, 2,6/s).
- Habilidad «Látigo de anillos» (7 s): los 10 anillos encadenados barren un arco de 130° y 235 de largo; el golpe
  llega a cada mob cuando pasa el látigo (48 de daño, empuje, aturde 0,45 s). Deja surcos azules en el suelo.
- C «Barrera de anillos» (10 s, evolución): 3,5 s de anillos girando alrededor (14 por toque, empujan) que paran las
  balas enemigas.
- Ulti «Los Diez Anillos»: halo de 10 anillos con mandala sobre él; caen uno a uno (cada 0,17 s) sobre los mobs con
  más vida (82 de daño en 88 de radio, aturde 0,5 s, aro quemado en el suelo con grietas) y al final vuelven en
  espiral con una onda de 220 (60 de daño y empuje fuerte).
- Mejoras: Kung-fu de Ta Lo (+20 %), Puños rápidos (+15 % cadencia), Cadena ágil (−15 % recarga). Legendaria:
  Maestro de los Diez Anillos (+30 % y 2 anillos por lanzamiento). Evoluciones: Barrera de anillos (C), Látigo del
  dragón, El Gran Protector.
- GIFs: `progreso/shangchi/` (ataque, habilidad, segunda, ulti). 2 rondas propias.
- Notas propias: ficha 7,5 · básico 7,5 · látigo 8,5 · barrera 7,5 · ulti 8,5. Puntos débiles: los anillos de las
  muñecas son pequeños a escala real; la barrera es sencilla (aros que giran sin más capas); en la ulti, con muchos
  mobs juntos, los aros quemados y los números se amontonan; el Gran Protector (el dragón de Ta Lo) no sale.

### Genji (11-12-2026) — `js/122-genji.js` (personaje nuevo, épico, daño)
- Ficha: armadura plateada, casco con visera negra y luces verdes a los lados, katana y wakizashi cruzadas a la espalda,
  shurikens entre los dedos (en la ulti y al desviar, la katana en la mano).
- Básico: ráfaga de 3 shurikens en línea (18 cada uno, 1,1 ráfagas/s). Nuevo gancho general: `AIX[id].shoot` sustituye
  el ataque básico (`11-bucle.js`), y cualquier `AIB[estilo]` se dibuja solo (`drawBullet`).
- Desviar (8 s): 2 s con la katana girando delante; sin daño y las balas que llegan por delante vuelven como
  shurikens verdes (×3 de daño, mínimo 30) con «¡TING!».
- C Golpe veloz (6 s): atraviesa 270 en línea (55 de daño); si mata, se recarga.
- Ulti Hoja de dragón: 6 s con el dragón verde enroscado; el ataque pasa a tajos en media luna (72 en 150 de radio).
- GIFs: `progreso/genji/` (desviar, segunda, ulti). 1 ronda + retoques.
- Notas propias: ficha 7,5 · básico 7 · desviar 8 · golpe veloz 7,5 · ulti 8. Puntos débiles: los shurikens son
  pequeños a escala real; el dragón de la ulti es de motas de luz, sin escamas; Desviar no para golpes cuerpo a cuerpo
  (solo da invulnerabilidad).

### Joker de Persona 5 (11-12-2026) — `js/123-joker.js` (personaje nuevo, legendario, daño)
- Ficha: pelo negro rizado, antifaz blanco con puntas, gabardina negra de cuello alto con faldones partidos (forro rojo),
  guantes rojos y cuchillo (pistola en el remate).
- Básico: combo tajo, tajo (24, cuerpo a cuerpo, tajo rojo con filo blanco) y tiro de pistola (34) con estrella de
  impacto de cómic.
- ¡Persona!: Eiha (7 s): llamas azules, «¡PERSONA!» en letras recortadas y Arsène detrás (alas negras con plumas
  rojas, chistera con cinta roja, ojos amarillos y cadenas); la maldición vuela al enemigo apuntado y estalla en un
  remolino negro y rojo con púas (70 en 85 de radio, aturde 0,5 s) y sello en el suelo.
- C Emboscada (7 s): gancho al enemigo apuntado, vuela hasta él y crítico de 95 (aturde 1 s).
- Ulti Ataque total: barrido rojo con «¡ATAQUE TOTAL!» en letras recortadas, nubes de pelea con tajos sobre todos los
  mobs en 520 (8 golpes de 14) y remate de 130 con la tarjeta final de rayos rojos y negros, la silueta de Joker y
  «TE ROBAREMOS EL CORAZÓN» (la tarjeta solo en la pantalla de quien la lanza; las nubes las ven todos).
- GIFs: `progreso/joker/` (habilidad, ulti). 3 rondas en la ulti, 1 en lo demás.
- Notas propias: ficha 7,5 · combo 7 · Eiha + Arsène 8,5 · emboscada 7 · ulti 8,5. Puntos débiles: Arsène se ve
  desde arriba y no se reconoce tanto como de frente; el combo no tiene «One More»; la tarjeta final tapa la pantalla
  0,8 s (a propósito, pero puede molestar).

## Batman rehecho + skin Batman Beyond (11-12-2026)
`js/124-batman.js` (prefijos `bm` y `bb`). GIFs: `progreso/batman/`.
- **Ficha** (8/10): capucha con orejas, barbilla al aire, guanteletes con aletas y capa con festones de ala. Débil: a escala de juego las orejas se confunden a veces con el pelo; la capa no ondea al correr.
- **Ataque** (batarang de siempre, 7/10): no se ha tocado (`33-sombra.js`).
- **Combate fluido** (8/10): salta de mob en mob con el contador «×N» y acaba con «¡DERRIBO!». Débil: los saltos son tan rápidos que en un GIF se ven pocas siluetas; el derribo no tiene un golpe de cámara propio.
- **C Humo y batgancho** (8/10): humo con murciélagos + gancho + invisible 2,5 s. Débil: el cable del gancho es fino; reutiliza la nube de humo antigua.
- **Ulti Noche cerrada + Batwing** (8/10): oscurece, aturde y el Batwing hace dos pasadas soltando misiles. Débil: el Batwing tapa algo la acción en su pasada; las explosiones son las genéricas en amarillo.
- **Skin Batman Beyond** (7-8/10): batarangs láser, Vuelo con alas, C Camuflaje óptico y ulti Ataque aéreo (silueta con alas por encima de los mobs, bat-bombas repartidas con quemadura en forma de murciélago y picado final). Débil: con muchos mobs juntos los números de daño tapan al personaje durante la ulti; el camuflaje solo se ve como un contorno rojo discontinuo.

## Superman: ficha nueva (11-12-2026)
Solo aspecto (`pgCape` en `49-paragon.js` y `HEROES.paragon`). GIF: `progreso/superman/ulti.gif`, ficha: `progreso/superman/ficha.png`.
- **Ficha** (8/10): capa roja larga con pliegues que ondean (más al andar y al volar), escudo amarillo con la S roja en la espalda, pelo negro engominado con brillo azulado y el rizo en S, mangas azules con puño rojo. Débil: el rizo es pequeño a escala de juego; el escudo del pecho no se ve desde arriba (está debajo de la cabeza).

## Doctor Doom (11-12-2026)
Personaje nuevo `doom` (`js/125-doom.js`, prefijo `dd`, legendario). GIFs: `progreso/doom/`. 2 rondas.
- **Ficha** (8/10): máscara de acero con rendijas, nariz, rejilla y remaches; capucha y capa verdes con pliegues; guanteletes que brillan al disparar. Débil: la capa es muy ancha en diagonal; el cinturón dorado apenas se ve.
- **Rayos místicos** (7/10): zigzag verde con núcleo blanco y chispazo alrededor del mob. Débil: a velocidad de juego el zigzag se lee como una raya; el impacto es pequeño.
- **Campo de fuerza** (8/10): esfera con dos aros de runas que giran al revés y chispazos por la superficie, estalla al acabar. Débil: se parece de lejos a otras burbujas; las runas son cuadraditos simples.
- **C Misiles de la armadura** (7/10): 6 minimisiles en curva con humo y explosión con quemadura. Débil: los misiles siguen siendo pequeños; las explosiones son las genéricas.
- **Ulti Hechicero supremo** (8/10): círculo mágico pre-dibujado (runas, estrella de ocho puntas, máscara de Doom) que se abre y gira, rayos que caen del cielo y estallido final con columna de llamas verdes. Débil: con muchos mobs juntos los números tapan los rayos; los rayos caen siempre desde el mismo lado.

## MrBeast (11-12-2026)
Personaje nuevo `mrbeast` (`js/126-mrbeast.js`, prefijo `mb`, épico). GIFs: `progreso/mrbeast/`. 2 rondas.
- **Ficha** (7/10): pelo castaño, barba corta, sonrisa, sudadera azul con capucha y cordones rosas, fajo de billetes. Débil: desde arriba se parece a cualquier chico con barba; la sonrisa queda tapada por la barba en algunos ángulos.
- **Fajos de billetes** (8/10): billete pre-dibujado con «$», 3 billetes que giran, al chocar revientan en billetes sueltos y un «$». Débil: el impacto no tiene destello fuerte; cansa poco pero tampoco sorprende.
- **Último en salir del círculo** (8/10): círculo rojo que se pinta, línea discontinua que gira, temporizador dorado y cuenta atrás gigante; confeti y «¡FIN DEL RETO!» al acabar. Débil: con el círculo lejos, la cuenta atrás sale fuera de la pantalla; el daño durante el reto apenas se ve.
- **C Feastables** (7/10): tabletas de chocolate que salen en corro y van a los compañeros, curan 30. Débil: sin compañeros solo se ven las tabletas; el aro marrón es flojo.
- **Ulti Regalo de un millón** (8/10): cheque gigante de «BEAST BANK» que cae y rebota, lluvia de billetes determinista, montones en el suelo, aro dorado y confeti final. Débil: el cheque tapa un momento a los mobs del centro; la lluvia es uniforme (no se concentra sobre los mobs).

## Bakugo (11-12-2026)
Personaje nuevo `bakugo` (`js/127-bakugo.js`, prefijo `bk`, épico). GIFs: `progreso/bakugo/`. 2 rondas.
- **Ficha** (8/10): pelo rubio ceniza de pinchos, antifaz negro con borde naranja y ojos rojos, X naranja en la espalda, guanteletes-granada con bandas naranjas y anilla. Débil: el pelo ocupa casi toda la ficha y la cara se ve poco; los guanteletes son más pequeños que en el anime.
- **Explosiones de las palmas** (8/10): fogonazo en la palma, bola de fuego con estela y explosión con humo, chispas y fuego que se abre (también al final del recorrido). Débil: con muchos disparos el humo se acumula; el sonido es el «boom» genérico.
- **AP Shot** (8/10): manos juntas, rayo de tres capas con espiral y explosiones en cada mob atravesado. Débil: dura poco (0,4 s); no hay retroceso visible del personaje.
- **C Granada aturdidora** (8/10): fogonazo blanco con rayos que se abren y aro. Débil: los mobs aturdidos no muestran un estado de «cegado» propio; tapa un instante el centro.
- **Ulti Howitzer Impact** (8/10): tornado de dos brazos de explosiones, vuelo con sombra y explosiones por el camino, marca del objetivo con mira, y hongo de fuego con aro, humo y quemadura al caer. Débil: el vuelo es corto (0,6 s) y se ve poco el giro; el hongo es un corro de bolas de fuego, no una columna.

## Piccolo (11-12-2026)
Personaje nuevo `piccolo` (`js/128-piccolo.js`, prefijo `pc`, épico). GIFs: `progreso/piccolo/`. 2 rondas.
- **Ficha** (8/10): turbante blanco con vueltas de tela y ribete morado, frente verde con antenas, orejas puntiagudas, capa blanca con hombreras, fajín azul y brazos con manchas rosas. Débil: la capa ocupa mucho en diagonal; el gi morado casi no se ve desde arriba.
- **Ráfagas de ki** (7/10): bolitas amarillas con estela, mano alterna, chispas y aro al chocar. Débil: son pequeñas y muy parecidas a otros disparos de ki; el impacto es suave.
- **Makankosappo** (8/10): dedos en la frente, motas y espiral morada que cargan, y rayo fino con dos hebras (amarilla y morada) que giran. Débil: la carga deja al personaje quieto sin aviso en el suelo; el rayo dura medio segundo.
- **C Brazo elástico** (7/10): el brazo verde se estira con sus manchas rosas, agarra y trae al mob. Débil: el brazo es una línea recta; el golpe al traerlo es un destello genérico.
- **Ulti Hellzone Grenade** (8/10): 16 esferas que salen en curva, flotan con una red de luz alrededor del grupo más denso y caen a la vez en una cúpula con rayos y cráter. Débil: la zona dorada del suelo es plana; con muchos mobs las esferas se pierden entre ellos.

## Doctor Strange, rediseño (11-12-2026)
`hechicero` (`js/64-hechicero.js`; la ficha vieja de `14-aspecto.js` se ha quitado y la nueva está en 64). GIFs: `progreso/strange/`. 2 rondas (la 2.ª solo para la C).
- **Ficha** (8/10): Capa de Levitación roja que se mueve sola (`hcCloak`, pliegues y costura dorada), cuello alto rojo con broches, traje azul oscuro con puños dorados, pelo negro con las sienes canosas, perilla y el Ojo de Agamotto en el pecho; en cada mano un mandala naranja (verde durante el Tiempo detenido) y el anillo de hechicero en la izquierda. Débil: la capa en diagonal ocupa mucho; las sienes canosas son dos trazos que a tamaño real casi no se ven.
- **Básico, runas** (8/10): cada runa sale de un círculo mágico que se abre delante de la mano (`hccast`, visto casi de canto) y vuela como un mandala que gira con chispas. Débil: el círculo de salida dura 0,3 s y a veces se tapa con la mano; el impacto es el mismo aro de antes.
- **Portal** (8/10): el aro de chispas ahora se traza con una cabeza dorada que gira, como cuando abre portales con el anillo, y luego queda girando. Débil: dentro del portal solo hay negro, no se ve «el otro lado»; la salida es igual que la entrada.
- **C Látigo eldritch** (8/10): antes solo era una bola rápida que casi no se veía; ahora sale una cinta naranja de la mano a la punta, ondula y se apaga (`hclash`). Débil: es recta en conjunto (no restalla en curva); el golpe es el de las runas.
- **Escudos de Seraphim** (7/10): con escudo se ve un mandala dorado delante y otro grande alrededor. Débil: es solo dibujo, no reacciona al recibir un golpe; se parece mucho a los otros mandalas.
- **Ulti Tiempo detenido** (8/10, sin cambios salvo las manos en verde): Ojo de Agamotto, bandas de reloj y mobs parados. Débil: el texto grande tapa un poco; el destello inicial blanquea mucho la pantalla.

## Skins con kit propio (10-12-2026) — `js/108-skins.js` … `js/113-armaduras.js`
Pedido por el usuario: skins que cambien el personaje entero, como los estilos de Godzilla, «de una pasada». Se han
hecho las 16 que pidió. Mismo daño por segundo que el personaje base; los números nuevos de cada skin (cadencia, daño
por golpe, alcance) están ajustados para no cambiar el equilibrio. Todas grabadas con `grabar.js --skin` sin errores
de consola. Ronda 1 en todas y ronda 2 en lo que se veía mal; **no se ha llegado a 3 rondas en cada una**.

| Skin | Nota propia | Puntos débiles |
|---|---|---|
| Mechagodzilla 1974 (normal del Mecha-Kaiju) | 8 | ficha algo cargada a tamaño pequeño; el arcoíris de la ulti se mezcla con el láser del pecho |
| Mechagodzilla MonsterVerse | 8 | (2.ª vuelta) plata con luz roja y cola con taladro; la ficha redonda no tiene la silueta alta del de la película; las chispas del taladro solo se ven en local |
| Godzilla Última | 8 | (2.ª vuelta) colores de Godzilla normal y aliento azul (pedido por el usuario), carga con 7 anillos delante de la boca; los zarpazos se leen como arcos; durante el rayo los anillos se pierden un poco |
| Godzilla Earth | 8 | (2.ª vuelta) ahora 1,7 veces más grande; el Escudo asimétrico sigue siendo un anillo; la cabeza se ve pequeña al lado de las placas |
| Mono ninja | 7 | el shuriken sigue siendo pequeño; la ulti no se distingue bien cuando hay muchos mobs encima |
| Mono francotirador | 8 | la trazadora dura poco y a 10 fps casi no sale en las capturas; la caja de suministros es pequeña |
| Mono bumerán | 8 | el bumerán de la mano desaparece de golpe; las gujas de la ulti podrían dejar más estela |
| Súper mono | 8 | los rayos del Avatar del sol se pierden entre los mobs; el antifaz casi no se ve |
| Gear 2 | 7 | el vapor es poco visible; el Jet Gatling necesita más puños a la vez |
| Gear 3 | 8 | el brazo inflado de la carga tapa un momento al personaje; falta el «chibi» del final |
| Gear 4 | 7 | los botes solo se ven en la sombra; la ficha no parece tan inflada como en el anime |
| Gear 5 | 8 | la ficha blanca se confunde con efectos blancos; el Bajrang Gun tapa mucha pantalla al caer |
| War Machine | 7 | la cabeza plateada se ve como una bola; el misil Ex-Wife es pequeño |
| Hulkbuster | 8 | la jaula hexagonal tapa los mobs de dentro; los puñetazos neumáticos se parecen a puñetazos normales |

### Godzilla y Mechagodzilla, 2.ª vuelta (10-12-2026, pedida por el usuario)
- **Cargas del aliento, una por Godzilla.** Se quita el aro que se cerraba en el suelo (no lo hace ninguno) y las
  partículas genéricas que iban a la boca. Ahora:
  - MonsterVerse: las placas se encienden de la cola a la nuca con chispazos que saltan de placa en placa, y la luz
    azul se escapa entre los dientes.
  - Shin: placas moradas, humo negro y fuego que se estrecha en luz morada; la mandíbula de abajo se abre en dos.
  - −1.0: las placas salen una a una («¡clac!»), se traga la energía por la boca en espiral (con el polvo del suelo),
    la bola se comprime y lo suelta de golpe («¡pum!»: fogonazo, onda en abanico y polvo detrás).
  - Última: aletas y boca con luz blanca azulada; aparecen 7 anillos de distintos tamaños delante de la boca y el
    rayo sale fino y se abre al atravesarlos.
  - Earth: chisporroteo en las placas (el amplificador) y el rayo nace en un punto delante de la boca.
  Los rayos de MonsterVerse, Shin y −1.0 no se han tocado (al usuario le gustan).
- **Godzilla Earth enorme**: se dibuja 1,7 veces más grande, sombra grande y pasos con polvo y grietas. Su cuerpo
  choca un 40 % más grande (`hit: 1.4`) y, para compensar, el pisotón llega un poco más lejos (×1,3 en vez de ×1,12).
  **Propuesta de equilibrio apuntada**: si se nota que recibe demasiados golpes por ser más grande, bajar `hit` a 1,25.
- **Mechagodzilla MonsterVerse**: plata metálica con luz roja entre las placas, placas rojas en brazos y pecho, aletas
  afiladas con borde rojo, y la cola acaba en un **taladro de tres púas que giran**. La C ahora es «Cola taladro»: la
  cola pasa por encima y clava el taladro delante (aturde, lo hunde girando, deja un agujero con grietas). La carga
  del Grito de protones ya no tiene anillos que se cierran.
- **Silueta propia de cada Godzilla** (pedido después: «los veo todos muy iguales»), `GZ_SH`, `gzSkin`, `gzHead*`:
  - MonsterVerse: corpulento, hombros anchos de oso, cabeza pequeña cuadrada y chata, agallas en el cuello, cola gruesa
    y placas de hoja de arce plateadas.
  - −1.0: casi negro con piel de queloide (bultos) y costados pardos, espinas altas y dentadas color hueso con hueco en
    la base (`gzThorn`), cejas de hueso y dientes que asoman.
  - Última: gris verdoso con escamas, muslos enormes, cola larga que barre, aletas azuladas que brillan siempre,
    hocico largo de dinosaurio con filas de dientes y los ojos muy juntos.
  - Shin y Earth no cambian (ya eran distintos).
  Puntos débiles: las agallas del MonsterVerse casi no se ven a tamaño normal; las garras siguen siendo iguales en todos.
- Fuentes: wikizilla y el wiki de Godzilla en fandom (Mechagodzilla 2021, Godzilla Ultima/Singular Point, Godzilla Earth).

### Miles Morales (10-12-2026, pedido por el usuario) — `js/116-miles.js`
Skin del Arácnido con kit propio. Las telarañas tienen el mismo daño, cadencia y frenado: 64 de daño en la misma
prueba que el Arácnido normal. La ulti tiene el mismo daño, radio y aturdimiento que la Red gigante (90, R 430, 3 s).
- **Clic derecho: Puñetazo veneno** (espera de 6 s). Sustituye al Balanceo, cuya espera era de 0,3 s pero que es
  otra mecánica (mantener). Miles se lanza 150 px y suelta una descarga de 60 de daño en R 90 que aturde 1,2 s.
  - **Decisión a revisar por el usuario**: ¿prefiere que Miles conserve el Balanceo y el puñetazo vaya a otra tecla?
- **C: Camuflaje**: `P.stealth` durante 3 s; la siguiente telaraña hace el triple y le descubre.
- **Ulti: Megaexplosión veneno**: carga 0,7 s flotando y estalla.
- **Rondas**:
  - r1: el estallido de la ulti blanqueaba la pantalla; en la carga, las bolas roja y cian tapaban a Miles;
    «Camuflaje» salía escrito dos veces.
  - r2: menos destello; el desfase de color de la carga pasa a ser solo contorno.
  - r3: comprobación completa en normal y en «bajo», sin errores.
- **Notas propias** (falta la del usuario):

  | Apartado | Nota | Puntos débiles |
  |---|---|---|
  | Ficha | 8 | las manos negras apenas se ven sobre suelos oscuros; la araña de la espalda parece una «X» roja |
  | Telarañas | 7 | la bola es pequeña y se pierde; el impacto (telaraña pegada) es sutil |
  | Puñetazo veneno | 8 | las siluetas del impulso son bolitas, no la silueta de Miles; poco tiempo en pantalla |
  | Camuflaje | 7 | entrar y salir se lee bien, pero estando camuflado es solo un contorno; falta el «brillo» del traje |
  | Megaexplosión veneno | 8 | con muchos mobs, los números de daño tapan el aro; la trama de puntos se queda gris sobre el suelo |
- **GIFs**: `progreso/aracnido/miles-*.gif`.
- **Sin probar**: online real y móvil.

### Link de Breath of the Wild y de Tears of the Kingdom (10-12-2026, pedido por el usuario) — `js/115-link.js`
Dos skins del Explorador con kit propio y el mismo daño base (tajo de 22 × 2,2/s, alcance 95). Hecho de memoria
de los juegos: no se ha consultado ninguna fuente.
- **Link (BotW)**: Espada Maestra y escudo hyliano. Clic derecho: Bomba remota (bota, pita y estalla en azul).
  C: Paralización (el mob se tiñe de amarillo, el reloj se apaga, acumula los golpes en una flecha que pasa de
  amarillo a rojo y al acabar sale disparado y arrolla a otros). Ulti: Furia de Urbosa (cúpula y rayos que
  aturden). Legendaria «Espada destructora del mal» (haces de luz con la vida casi llena).
- **Link (TotK)**: brazo de Rauru, rama con roca fusionada y escudo con cohete. Clic derecho: Ultramano (agarra,
  levanta y lanza). C: Cañón zonai (holograma de Autoconstrucción a su lado y torreta que apunta sola, 5 balas).
  Ulti: Los Sabios (Tulin, Riju, Yunobo y Sidon, por turnos).
- **Rondas**:
  - r1: el Cañón zonai se montaba donde apuntabas y quedaba tapado bajo el mob; el amarillo de la Paralización
    quedaba debajo del mob.
  - r2: la Paralización se dibuja encima del mob (`lkAir`); el cañón se monta a su lado.
  - r3: el cañón se rehace (base cuadrada de piedra con ribete turquesa, cañón con anillos que brillan y retroceso)
    y se dibuja por encima de los mobs.
- **Notas propias** (falta la del usuario):

  | Apartado | Nota | Puntos débiles |
  |---|---|---|
  | Fichas | 7 | las orejas puntiagudas apenas se ven; el escudo hyliano se lee poco a este tamaño |
  | Tajos | 7 | arco genérico, parecido al del Explorador normal; poco impacto propio |
  | Bomba remota | 7 | la explosión es un círculo azul con aro, falta la esfera sheikah característica |
  | Paralización | 8 | las vetas de luz son finas; la flecha tapa a los mobs de detrás |
  | Furia de Urbosa | 8 | el destello inicial blanquea mucho; los rayos son finos para la escala |
  | Ultramano | 7 | el mob lanzado no deja estela clara; el agarre dura poco para leerse |
  | Cañón zonai | 8 | los anillos verdes brillan demasiado y tapan el cañón; las balas son bolas negras simples |
  | Los Sabios | 7 | los espíritus son pequeños; mucho texto de daño junto tapa el efecto |
- **GIFs**: `progreso/explorador/botw-*.gif` y `totk-*.gif`.
- **Sin probar**: online real, móvil y rendimiento con muchos mobs.

### Space Godzilla (10-12-2026, pedido por el usuario) — `js/114-spacegodzilla.js`
6.º estilo de Kaiju. «Que vaya dejando cristales por ahí y los cristales le hagan más fuerte».
- **Ficha**: azul marino con escamas cristalinas en el pecho, dos racimos grandes de cristal en los hombros (brillan
  más cuantos más cristales tiene enlazados y se vuelven dorados al cargar), cabeza ancha con colmillos de marfil y
  cresta de cristal, placas dorsales de cristal translúcido con punta rosa.
- **Pasiva «Torres de cristal»**: cada 240 px andados brota un cristal detrás de él (grietas, esquirlas, campanilla);
  6 como mucho (el más viejo se rompe). Cada cristal a menos de 300 px le da +10 % de daño y le manda un hilo de luz
  con motas a los hombros. Aviso «Cristales ×N +N %» cuando sube. Duran 30 s.
- **Clic**: tres zarpazos violeta con esquirlas; el 3.º hace brotar cristales debajo de los mobs tocados (aturden 0,4 s).
- **Rayo corona**: carga con energía dorada en espiral en la boca y los hilos de los cristales en dorado; rayo dorado
  con dos hebras trenzadas (oro y cristal). Evolución: cada cristal enlazado lanza rayos mientras dispara.
- **C «Vuelo de cristal»**: capullo de cristal hexagonal, vuela 0,75 s hasta el cursor (invulnerable, la sombra se
  queda en el suelo), cae, revienta el suelo (70 de daño, aturde) y planta dos cristales.
- **Ulti «Campo de cristales»**: 8 torres brotan en corro (90 de daño y aturden al salir), cada 0,6 s lanzan un rayo
  al mob más cercano (25), cuentan para la pasiva y al acabar (10 s) estallan (80).
- **Equilibrio**: los zarpazos hacen ×0,8 del Godzilla normal para compensar la pasiva (con 2-3 cristales cerca queda
  igual). **Propuesta apuntada**: si con 6 cristales (+60 %) o durante la ulti (hasta +100 %) pega demasiado, bajar a
  +8 % por cristal.
- Rondas: 3 (r1: todo; r2: hombros más grandes, menos destellos, sin hilos de las torres; r3: cristales como prismas
  hexagonales con altura y sombra larga; r4: efectos en «bajo»). Sin errores en la consola.
- Notas: ficha 8, pasiva 8, zarpazos 7, Rayo corona 8, Vuelo 7, ulti 8. Puntos débiles: los zarpazos se parecen a
  los de Última (arcos de luz); el capullo del vuelo aún tapa algo al kaiju; las torres parecen algo achaparradas; los
  rayos de las torres se cruzan cuando todos los mobs están encima de él.
- GIFs: `progreso/kaiju/sg-cristales.gif`, `sg-zarpazos.gif`, `sg-rayo-corona.gif`, `sg-vuelo.gif`, `sg-ulti.gif`.

Sin comprobar todavía: online con dos páginas (la skin se envía en `join` y en `Q.skin`), móvil, efectos en «bajo» y
medición de rendimiento. El aspecto de los monos de BTD6 se ha hecho de memoria (la wiki no se podía abrir desde el
entorno): el del Mono bumerán es el menos fiel.

## Mono dardero / Bloons TD (08-12-2026) — `js/107-mono.js`
Pedido por el usuario: mejorar el Mono como el mono dardero de BTD6. Solo aspecto: no se han tocado daños, tiempos ni
equilibrio (la mejora «Cerbatana rápida» pasa a llamarse «Brazo rápido» porque ya no lleva cerbatana). 3 rondas.
Notas antes → después (revisor: el usuario, pendiente):
- Ficha 4 → 8: pelo marrón con volumen y mechón, cara color melocotón en forma de corazón, orejas grandes y redondas,
  ojos con brillo y sonrisa, cola larga en espiral que se mueve; tira los dardos con la mano (la mano se queda vacía
  al lanzar y coge otro), con 3 dardos en abanico durante el Triple dardo y una bola de pinchos en la ulti. Débil:
  el mechón de la coronilla se lee como un rombo; a tamaño real el dardo de la mano casi no se ve.
- Dardo (básico) 4 → 7,5: punta de acero, palo de madera y plumas rojas con estela; al dar, estallido dentado blanco
  de globo; si el mob muere, «POP» grande con trozos de goma de su color y el rótulo «¡POP!». Débil: a escala real
  el dardo es pequeño; el «POP» se repite igual en cada muerte.
- Triple dardo 3 → 7: aro dorado, 12 dardos que saltan en abanico, insignia «×3» sobre la cabeza y los 3 dardos en
  la mano. Débil: mientras dura no hay nada más que lo distinga, aparte de los 3 dardos por disparo.
- Piel de plátano (C) 3 → 7,5: piel con cuatro tiras dobladas, cara blanca de dentro, puntas oscuras y rabito, con
  destellos; los mobs que resbalan tienen un aro con estrellas que les dan vueltas. Débil: aparece en su sitio sin
  verse el lanzamiento; la zona sigue siendo el círculo amarillo genérico debajo.
- Bolas de pinchos (ulti) 4 → 6,5: bolas de hierro con pinchos cónicos de dos tonos, remaches que se ven rodar,
  sombra, estela, marcas en el suelo, chispas, onda y polvo al rebotar; al empezar, golpe metálico con mini bolas que
  salen y polvo; pinchazos pequeños limitados para no tapar la pantalla. Débil: **sigue muy lejos de la tormenta
  del Rey Hielo**: la ulti solo cambia el disparo durante 8 s y no tiene un momento «wow»; sin disparar no se ve
  nada (para grabarla hay una opción nueva, `--ulti-disparo`, en `herramientas/ejemplos/personaje.js`).
- Propuesta (no hecha, cambiaría la mecánica): que la ulti sea un «Juggernaut» gigante que rueda por el mapa
  rebotando, o un «Super Monkey Fan Club» con monos que tiran dardos, para que tenga su momento espectacular.
- Rendimiento: sin cambio apreciable (16 mobs ~20-25 ms con y sin ulti; las medidas oscilan).
- Online: los efectos se lanzan al ver `tripleT` y `ultBuff` en la ficha (`_dm` es local); los estallidos de los
  impactos solo se ven en el anfitrión. **No probado con dos páginas.**
- GIFs: `progreso/mono/ataque.gif`, `habilidad.gif`, `segunda.gif`, `ulti.gif`, `ulti-vs-referencia-hoja.png`.

## Frieren (08-12-2026) — `js/106-frieren.js` (personaje nuevo)
Pedido por el usuario: Frieren, épica y de apoyo. 4 rondas. Notas (revisor: el usuario, pendiente):
- Ficha 7,5: pelo blanco con raya en medio y flequillo, dos coletas gruesas con lazo oscuro que se mecen al andar,
  orejas de elfa, pendientes rojos, capa blanca con ribete dorado y bastón con media luna dorada y gema roja.
  Débil: vista desde arriba la cabeza blanca recuerda un poco a un casco; la cara se ve poco (solo los ojos verdes).
- Zoltraak (básico) 7,5: rayito blanco con halo cian y estela que sale de la gema, con un circulito mágico que gira
  en la punta del bastón; al dar, chispas, estrella y anillo. Atraviesa a 1 (las mejoras suben). Débil: a escala
  real es pequeño; el impacto se parece al de otros disparos mágicos.
- Magia defensiva 8: la cúpula se forma con hexágonos que vienen desde fuera, rejilla más densa en el borde (se lee
  como una cúpula vista desde arriba), un brillo que la recorre, reflejo, círculo mágico en el suelo; cada bala
  parada deja un hexágono de luz y al acabar se rompe en hexágonos. Débil: durante los 3 s es bastante estática;
  los mobs empujados no hacen ninguna onda al chocar con ella.
- Zoltraak concentrado (C) 8: círculo mágico de canto con otro dentro que gira al revés, rayo gordo blanco con bordes
  cian y anillos que corren por él, estrellas en cada mob atravesado (en orden, según la distancia) y una marca en el
  suelo que se apaga. Débil: dura poco (0,6 s) y el destello del inicio puede quedar a medias en los GIFs.
- Campo de flores (ulti) 8: círculo de lanzamiento con estrella que se abre bajo Frieren, ola de luz, el suelo se
  tiñe de verde y brotan 170 flores azules (80 en bajo) del centro hacia fuera; anillo de runas en el borde, seis
  círculos mágicos que giran y disparan Zoltraak a 3 mobs cada 0,5 s, motas de luz y pétalos que vuelan; al acabar
  se dispersan los pétalos. Débil: es más tranquila que la tormenta del Rey Hielo (encaja con Frieren, pero
  impresiona menos); los mobs frenados se amontonan encima de Frieren y tapan su ficha.
- Datos: épica (precio 6600), apoyo, 110 de vida. Mejoras: Mil años de magia, Zoltraak perfeccionado, Defensa
  amplia. Evoluciones: C «Zoltraak concentrado», «Defensa de mil años» (cúpula 2 s más), «Flores de Himmel» (la
  ulti cura el doble). Legendaria: «La gran maga» (+30 % de daño y campo un 30 % más grande).
- Rendimiento: las flores van pre-dibujadas (3 sprites). 16 mobs ~20 ms → ulti ~23-25 ms (+3-5 ms; las medidas
  de este entorno oscilan).
- Online: `frDome`, `frField` (objetos planos con los blancos en campos sueltos y un contador), `frZb`, `frBlk`,
  `frBx`, `frBy`, `frBig`, `frLeg` llegan al invitado; `_fr` es local. **No probado con dos páginas** (sin internet).
- GIFs: `progreso/frieren/ataque.gif`, `habilidad.gif`, `segunda.gif`, `ulti.gif`, `ulti-vs-referencia-hoja.png`.

## Aang (08-12-2026) — `js/105-aang.js` (personaje nuevo)
Pedido por el usuario: Aang, legendario y de apoyo. Notas (revisor: el usuario, pendiente):
- Ficha 8: cabeza rapada con la flecha azul de la nuca a la frente (con brillo de calva), túnica naranja con faja
  amarilla que ondea, bastón de madera con las alas rojas plegadas y una luz del elemento activo en la mano libre;
  un orbe del elemento gira a su alrededor. Débil: a tamaño real los ojos se leen poco; el bastón tapa el hombro.
- Disparo 7,5: remolino de aire que empuja (atraviesa a 2), gota de agua con gotitas que frena y cura un 1 % al
  equipo cercano, roca con volumen que aturde 0,3 s y salta en trozos, 3 llamas que queman. Débil: a escala real
  los proyectiles son pequeños; el agua y el aire se distinguen menos que la roca y el fuego.
- Cambiar de elemento 8: cada elemento con su onda (remolinos que salen girando, ola con cresta de espuma y gotas,
  9 picos de roca que salen y se hunden con grietas y polvo, aro de llamas) y el símbolo de la nación sobre la
  cabeza. Débil: la onda de aire es la menos vistosa; el gesto genérico de «empujar» añade unos arcos naranjas.
- Patinete de aire (C) 7: bola de aire con arcos que giran bajo los pies, luz, sombra y ráfagas detrás; aparta a
  los mobs. Débil: Aang tapa casi toda la bola; no hay efecto al chocar con un mob.
- Estado Avatar (ulti) 8: destello con rayos y cuatro anillos de colores, grietas y polvo al empezar; tatuaje y
  ojos que brillan; esfera de aire, anillo de agua que ondula con espuma, 6 rocas que orbitan al revés, aro de 26
  llamas en el borde del daño y, a cada golpe (0,4 s), una onda del elemento que toca; al acabar las rocas caen,
  el agua salpica y el fuego se apaga en ascuas. Débil: comparado con el Rey Hielo es más pequeño y ordenado (no
  llena la pantalla); los mobs se quedan en corro en el borde y tapan el aro de fuego.
- Datos: legendario (precio 7200), apoyo, 120 de vida. Mejoras: Monje del aire, Sanación con agua, Meditación.
  Evoluciones: C «Patinete de aire», «Maestro de los cuatro» (onda un 50 % más grande), «Avatar Roku» (ulti 3 s más
  y cura el doble). Legendaria: «Equilibrio de los cuatro elementos».
- Rendimiento: 16 mobs 19,9 ms → ulti 23,6-25,3 ms (+5,4 ms en el pico).
- Online: `aaEl`, `aaSw`, `aaScoot`, `aaBig`, `aaLeg` y `avatar` llegan al invitado; `_aa` es local. **No probado
  con dos páginas** (sin internet para PeerJS en este entorno).
- GIFs: `progreso/aang/ataque.gif`, `habilidad.gif`, `segunda.gif`, `ulti.gif`, `ulti-vs-referencia-hoja.png`.

## Caballerito / Hollow Knight (08-12-2026) — `js/36-caballerito.js`
Notas antes → después (revisor: el usuario, pendiente):
- Ficha 5 → 8: máscara blanca con volumen (brillo arriba a la izquierda y sombra abajo a la derecha, fijos aunque
  gire), cuernos curvos que salen por detrás de la máscara (ya no cruzan la cara), ojos negros grandes, capa gris
  azulada con el borde roto que ondea al andar y el aguijón (hoja fina y pálida con guarda) en la mano. Débil: a
  tamaño real la capa aún parece algo de pelo por detrás; los cuernos son cortos para no tapar.
- Aguijón (ataque) 5 → 8,5: media luna blanca afilada con sombra interior, estela azul aditiva y borde; al dar,
  raya blanca que cruza al mob, estrella, gotas de tinta negra y gotas naranjas de la Infección, y un «alma» que
  vuela hacia el Caballerito. Débil: el destello blanco común de los mobs sigue tapando el color un instante; el
  tajo es igual en cada golpe.
- Parada (devolver balas) 3 → 8,5: estrella grande, anillo, chispas y «¡TING!» como en el juego (como mucho uno cada
  0,3 s; en medio solo chispas). Débil: el sonido es el de cuchillo común; con muchas balas seguidas se ven pocas
  diferencias entre paradas.
- Alma vengativa (habilidad) 4 → 8,5: espíritu blanco con cabeza de gota, ojos y boca que grita, 4 zarcillos que
  ondean y brillo azul; al salir, destello y anillo pequeños y motas; estela de motas; al dar, brillo, anillo, raya,
  tinta y gotas naranjas; al acabar se deshace en motas. Débil: a escala real la cara se lee poco; el lanzamiento
  no tiene una pose propia.
- Abismo descendente (C) 4 → 8,5: rayas de vacío que se cierran sobre él, destello, onda blanca que llega justo al
  borde del daño (160), anillo de vacío, púas de alma por el suelo, zarcillos negros, grietas, cráter, polvo, motas y
  tinta, temblor fuerte. Ya no salen los anillos genéricos de «nova». Débil: el destello del primer instante tapa al
  Caballerito; no se ve la caída desde arriba (es vista cenital, solo se insinúa con las rayas).
- Danza de espadas (ulti) 4 → 8: ciclón de vacío en el suelo con 5 brazos en espiral, jirones negros y almas que se
  tragan desde fuera, anillo discontinuo justo en el alcance real (130), 3 estelas del aguijón en media luna que
  giran, viento, motas despedidas; el Caballerito gira; destello al empezar y anillo con motas al acabar. Destello de
  los mobs muy corto para que no se queden blancos. Débil: comparada con el Rey Hielo es mucho más pequeña y oscura
  (la ulti es un ciclón alrededor, no una tormenta en toda la pantalla; no se ha cambiado el alcance); todos los
  mobs parpadean a la vez a cada golpe (cada 0,15 s).
- Rendimiento: 16 mobs 16,7 ms → ulti 19,4-20,5 ms (+3,8 ms en el pico; otras medidas variaron entre 17 y 25 ms de base).
- Online: `chDive` (número) y `ultBuff` llegan al invitado; el estado `_ch` del jugador y de las balas es local de cada
  cliente; las balas `chsoul` conservan su identidad en el invitado.
- Sin cambios de daño, recarga ni alcance (el Abismo hace el mismo `coneHit` de 160 con 80 de daño y 0,6 s de aturdir).
- GIFs: `progreso/caballerito/ataque.gif`, `habilidad.gif`, `segunda.gif`, `ulti.gif` y
  `ulti-vs-referencia-hoja.png` (se borran los GIFs viejos `alma`, `abismo` y `danza`).

## Voltio / Mega Man (07-12-2026) — `js/104-voltio.js`
Notas antes → después (revisor: el usuario, pendiente):
- Ficha 4 → 8: casco azul con la franja celeste de la nuca a la frente, discos en las orejas, la cara asomando
  delante, guante azul y el brazo derecho convertido en cañón (con brillo, aro y boca que se enciende al cargar). Al
  cargar al máximo parpadea de colores; con la Hoja metálica el traje pasa a los colores del arma (marrón y crema).
  Débil: a tamaño real la cara se ve pequeña; los hombros y las orejas quedan muy juntos.
- Disparo 3 → 8: «limones» amarillos con núcleo blanco y estela, fogonazo en estrella en la boca del cañón y chispa
  «tink» al dar. Ahora salen del cañón y no del pecho (mismo daño, velocidad y cadencia). Débil: a escala real el
  limón es pequeño; el fogonazo se parece al de otras armas.
- Carga 4 → 9: dos fases (celeste y verde-amarilla) con motas que entran en el cañón, arcos que giran en la boca y,
  al máximo, medias lunas alrededor del cuerpo, rayitos, luz en el suelo, parpadeo del traje y anillo; suena una
  subida al pasar a la 2.ª fase, dos notas al llegar al máximo y un pitido en bucle (solo para quien juega).
  Débil: el parpadeo del traje no se aprecia en capturas sueltas; el sonido es sintetizado.
- Cañonazo cargado 3 → 8,5: bola de plasma con colas en media luna, borde que chispea, fogonazo con anillo y chispas
  hacia atrás, onda en el suelo, anillo y quemadura en el primer mob (los siguientes que atraviesa solo chispean para
  no tapar). Débil: el medio cargado y el cargado del todo se parecen; en la ulti muchos impactos seguidos aún
  aclaran la zona.
- Muertes 3 → 8: los mobs normales revientan en la explosión de 4 destellos de los robots de la saga; los grandes,
  élites y jefes en el anillo de esferas. Al morir Voltio sale su anillo de esferas con melodía descendente.
  Débil: si mueren muchos a la vez se juntan muchos destellos; el sonido de la explosión es el común.
- Hoja metálica 3 → 8,5: sierras de acero pre-dibujadas con tornillo rojo, giro con 2 copias, aro de luz, sombra y
  chispas naranjas; al dar, chispas, estrella y tajo naranja sobre el mob; salen del cañón y el traje cambia de color
  con destello. Débil: las 3 sierras juntas se tapan un poco al salir; el tajo se repite igual.
- Perro cohete (C) 2 → 8: el perro rojo llega en un rayo de teletransporte (aro que se cierra y parpadeo), te subes,
  asoma la cabeza delante, flota con sombra y echa fuego por dos propulsores; al acabar se va en otro rayo. Mismo
  efecto de antes (más rápido 4 s y 1 s invencible). Débil: desde arriba Voltio tapa casi todo el lomo; el rayo
  sigue siendo un aro, no una columna.
- Megacarga (ulti) 3 → 8: rayos de energía que se le meten (como al ganar un arma), onda y temblor, barra de 28
  muescas en el suelo que se llena pitando y se vacía en los 6 s, traje que cambia de color (azul, claro, dorado),
  luz en el suelo y cañonazos cargados con fogonazo; al acabar las muescas salen volando. Débil: comparada con el
  Rey Hielo es pequeña (es un modo de disparo, no una tormenta; no se ha cambiado); con muchos mobs atravesados la
  zona de impacto se llena de destellos.
- Rendimiento: 16 mobs ~22-28 ms → ulti 25-30 ms (una medida suelta dio 40,8 ms; las mediciones de este entorno
  varían mucho).
- Online: `vcharge`, `megaT`, `vlSw` y `vlRush` llegan al invitado y cada cliente lanza sus efectos; `_vl` es local.
- GIFs: `progreso/voltio/ataque.gif` (incluye la carga), `habilidad.gif`, `segunda.gif`, `ulti.gif`.
- No hecho: la evolución «Arma copiada» y el disparo final de «Disparo cargado final» usan el mismo dibujo de bala
  (no tienen efecto propio).

## Huesitos / Sans (07-12-2026) — `js/103-sans.js`
Notas antes → después (revisor: el usuario, pendiente):
- Ficha 4 → 8: capucha caída con el borde de pelo blanco, mano de hueso con un hueso, la otra en el bolsillo, sonrisa y
  ojo izquierdo que se enciende (azul con centro amarillo y llama) en la ulti, al usar la C, al esquivar y siempre con
  «Ojo que brilla». Débil: a escala real la cara es pequeña; la llama del ojo es fina.
- Ataque 4 → 8: hueso con volumen que gira, dos copias fantasma, estela y brillo azul; al pegar se rompe en
  trocitos de hueso con un anillo y sale «KR» en magenta (el karma). Débil: el «KR» es muy pequeño; el impacto no
  cambia si el hueso atraviesa.
- Huesos del suelo 3 → 9: valla de 3 huesos de través que revienta el suelo (raja, brillo azul, sombra, destello,
  cascotes, polvo y grietas que se quedan 1,6 s), en vista cenital. Débil: no hay aviso antes de salir; el brillo azul
  se repite igual en cada punto.
- Cañón calavera (C) 3 → 9: una Gaster Blaster entra girando por un lado, abre la boca, se le enciende un ojo, entran
  motas en la boca, línea de aviso, dispara un rayo blanco que vibra con vetas y retroceso, deja marca en el suelo y
  se deshace en polvo. Cambio de tiempos: el rayo sale 0,28 s después de pulsar (antes al instante); mismo daño y
  recarga. Débil: el rayo sale de la calavera, no de Sans (unos 40 px de diferencia); la calavera es pequeña.
- Mal rato (ulti) 5 → 8,5: las 5 Gaster Blasters nuevas, el mundo se apaga (solo quedan los rayos, que van por debajo
  de los mobs para que se vean), bocadillo blanco con borde negro que se escribe en minúsculas, anillos al disparar,
  marcas de los rayos que se apagan y polvo al irse. Débil: dura ~2,4 s (no se toca); los 5 rayos juntos aclaran
  bastante la zona.
- Esquiva (pasiva) 3 → 8: silueta azul donde estaba, rastro de 3 líneas y destello; sigue el «FALLO». Débil: el
  «FALLO» es el texto común, no el gris de Undertale.
- Rendimiento: 16 mobs 18,2 ms → pico de la ulti 24,9 ms (+6,7 ms, menos que el Rey Hielo).
- GIFs: `progreso/huesos/ataque.gif`, `habilidad.gif`, `segunda.gif`, `ulti.gif`.
- No hecho: las evoluciones «Alma azul» (aturdir) y «Karma» (anillo de 20 huesos) usan los efectos comunes (el anillo
  sí usa el hueso nuevo).
## Rutas de los mobs (07-12-2026)
Pedido: «que los enemigos sepan llegar a ti aunque estés detrás de una pared».
- Nuevo `js/102-rutas.js`: rejilla de 32 px con paredes, sólidos grandes y bloques; Dijkstra (recto 10, diagonal 14, sin
  cortar esquinas) desde los jugadores vivos, hasta 2600 px andando; se rehace como mucho ~6 veces por segundo.
- Cada mob mira cada pocos fotogramas si te ve con su cuerpo entero; si no, va al punto más lejano de la ruta que ve
  (sin zigzag). Pegado a una pared, primero sale a la casilla libre. Los de distancia también rodean para verte.
- Puertas cerradas: paso caro (+500); si no hay otro camino, van a la puerta y la aporrean.
- Al aparecer se prefiere un sitio con camino (en el Laberinto amarillo ~39 % del mapa son cuartos cerrados de verdad).
- Murciélagos, fantasmas y jefes no cambian (vuelan o atraviesan).
- Prueba (30 mobs detrás de una pared, 25 s): Laberinto 8 → 30, Colegio de magia 15 → 30, El Claro 25 → 30,
  Parque jurásico 9-19 → 29, Supermercado 28 → 30. Los únicos que no llegan son los que la prueba ponía en sitios sin
  salida (fuera del tren o encajados entre asientos).
- Coste: rejilla 0,1-0,6 ms (solo al cambiar el mapa), distancias 1-3 ms unas 4 veces por segundo; con 200 mobs el
  fotograma de lógica sube ~0,1-0,3 ms.
- Imágenes: `progreso/rutas/rutas-mobs.png` (trayectorias antes/ahora) y `progreso/rutas/rutas-mobs.gif`.
## Siguiente (pedido el 07-12-2026: «mejora a los demás legendarios y muchísimo a Linterna Verde, Reigen y Peacemaker»)
El usuario permite **cambiar habilidades** si se ve conveniente. Investigar cómo es cada personaje y qué hace antes de
tocarlo. Un personaje por sesión (≈ 20-30 % de la ventana de 5 h), un commit cada uno, GIFs al usuario.
1. [x] Forjadora (`forjadora`) — Linterna Verde: rehecha a fondo (06-12-2026, ver «Forjadora — 2.ª pasada»). Pendiente de que el usuario la revise.
2. [x] Embaucador (`embaucador`) — Reigen: rehecho (06-12-2026, ver «Embaucador — 2.ª pasada»).
3. [x] Peacemaker (`peacemaker`) — módulo nuevo `js/87-peacemaker.js` (06-12-2026). Pendiente de revisión del usuario.
4. Legendarios sin módulo propio todavía: [x] Vegeta (`js/88-vegeta.js`, pendiente de revisión), [x] Omnichico (Ben 10) (`js/89-omni.js`, pendiente de revisión), [x] Tusk (`js/90-tusk.js`, pendiente de revisión), [x] Speed Blaster (`js/91-blaster.js`, pendiente de revisión), [x] Enten (`js/92-enten.js`, pendiente de revisión).
5. Segunda pasada a legendarios que ya tienen módulo: Coloso, Bestia verde, Thanos, Bola Demoledora, Capitán Estrella,
   Mecha-Kaiju, Proyector, Mechamaru, Broly, El Lich, Dio, Doraemon (Kaiju/Godzilla ya está hecho).

## Siguiente (pedido el 18-11-2026, 2.ª lista, en este orden; el usuario permite cambiar habilidades y básico si se le ocurre algo mejor)
1. [x] Duo (`duo`) — Duolingo
2. [x] Proyector (`proyector`) — Naoya (repaso de lo flojo)
3. [x] Científico (`cientifico`) — Rick (Rick y Morty)
4. [x] Minero (`minero`) — Steve (Minecraft)
5. [x] Claude (`claude`)
6. [x] ChatGPT (`chatgpt`)
7. [x] Kai (`kai`) — Ninjago
8. [x] Zane (`zane`) — Ninjago
9. [x] Jay (`jay`) — Ninjago
10. [x] Cole (`cole`) — Ninjago
11. [x] Hatsune Miku (`miku`)
12. [x] Espartano (`espartano`) — Kratos

## Hecho antes (1.ª lista del 18-11-2026, completada)
1. [x] Coloso (`coloso`) — Gigante de Hierro
2. [x] Boxeador (`boxeador`) — Itadori
3. [x] Prodigio (`prodigio`) — Deku
4. [x] Lúcio (`ritmo`)
5. [x] Brigitte (`escudera`)
6. [x] Paragón (`paragon`) — Superman
7. [x] Broly (`broly`)

## Hecho antes (lista anterior, completada)
1. [x] Proyector (`proyector`) — Naoya (Jujutsu Kaisen)
2. [x] Visor (`visor`) — Cíclope (X-Men)
3. [x] Cazaespectros (`cazaespectros`) — Cazafantasmas
4. [x] Embaucador (`embaucador`) — Reigen (Mob Psycho 100)
5. [x] Forjadora (`forjadora`) — Linterna Verde

## Hecho antes (lista anterior, completada)
Mismo método que la Rockera, Kaiju o el Lich: un módulo `js/NN-<id>.js` por personaje, 3 rondas con hojas de
contacto, un commit por personaje y los GIFs en `progreso/<id>/`. Plantillas de guion: `progreso/<id>/rondas/detalle.js`
de los ya hechos (no se suben) y `herramientas/ejemplos/hoja4.py` para juntar hojas.
1. [x] Arrendajo (`arrendajo`) — Mordecai (Historias Corrientes)
2. [x] Mapache (`mapache`) — Rigby (Historias Corrientes)
3. [x] Sombra (`sombra`) — Batman
4. [x] Tinta (`tinta`) — Cuphead
5. [x] Centella (`centella`) — Sonic
6. [x] Caballerito (`caballerito`) — Hollow Knight
7. [x] Espina (`espina`) — Hornet (Hollow Knight: Silksong)

## Hecho
### Rockera (`rockera`) — 18-11-2026
Código: `js/24-rockera.js` (módulo nuevo, solo visual; motor de partículas propio `RFX` con altura y sombra) + ganchos
en `14-aspecto.js` (rasgueo, notas, capas, cielo del concierto), `13-mapas.js` (zona `evoz` con `fx: 'amp'`),
`09-evoluciones.js` (marca el amplificador) y `06-combate.js` (quitado el aro amarillo plano del «¡Perfecto!»).
GIFs: `progreso/rockera/` (ataque, perfecto, habilidad, segunda, amp, ulti y `ulti-hoja.jpg`).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Rasgueo (ataque) | 4 | 6,5 | 8 | 8,5 | pendiente |
| «¡Perfecto!» | 4 | 7 | 8,5 | 9 | pendiente |
| Solo (habilidad) | 3 | 6,5 | 8 | 8,5 | pendiente |
| Amplificador (C) | 2 | 5,5 | 8 | 9 | pendiente |
| Concierto final (ulti) | 3 | 7 | 8,5 | 9 | pendiente |
| Rendimiento | — | — | — | 9 (pico +15 ms con 16 mobs; el Rey Hielo sube +30) | — |

Puntos débiles que quedan (sinceros):
- Rasgueo: las notas siguen siendo pequeñas a la escala del juego; el golpe normal (no perfecto) podría tener más
  «pegada» (no hay retroceso visible del mob más allá del empuje que ya había).
- Solo: el pentagrama giratorio carga un poco la zona alrededor de ella; las notas no hacen un efecto propio al
  chocar con un mob (no hay gancho de «bala que choca» sin tocar el sistema de balas).
- Amplificador: los mobs de dentro también parpadean en blanco por el daño continuo (sistema compartido de golpes).
- Ulti: con muchos mobs pegados a ella se tapa la tarima; las torres de altavoces siguen a la rockera en vez de
  quedarse fijas.
- Online: los efectos se lanzan al dibujar a partir de lo que ya se sincroniza, pero no se ha podido probar con dos
  navegadores (no hay internet en el entorno).

Propuesta (no aplicada): la descripción del Amplificador dice «aturde», pero en el código solo frena (50 %) y daña.

### Kaiju (`kaiju`) — 18-11-2026
Código: `js/25-kaiju.js` (usa el motor `RFX` de la Rockera para chispas/humo/escombros y su propia lista `KFX` para lo
que queda en el suelo, la bola de fuego y el hongo). Ganchos: `14-aspecto.js` (zarpazo `kaiju` en azul atómico +
`kjClawFx`, `kjBeamFx` tras el rayo, capas), `13-mapas.js` (zona `rad` con `fx: 'kaiju'`), `07-ultis.js` (quitados
los aros planos; `game.flash` 0,7 → 0,45 para no quemar la pantalla en blanco), `09-evoluciones.js` (`P.kjTail`).
GIFs: `progreso/kaiju/` (zarpazo, coletazo, rayo, ulti).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Zarpazo | 5 | 6,5 | 7 | 8,5 | pendiente |
| Rayo atómico (carga + rayo + suelo fundido + impactos) | 6 | 7 | 7,5 | 8,5 | pendiente |
| Coletazo (C) | 4 | 6,5 | 7,5 | 8,5 | pendiente |
| Explosión atómica (pulso, bola de fuego, hongo, cráter) | 4 | 7 | 8 | 9 | pendiente |
| Aura radiactiva y modo rojo | 3 | 7 | 8 | 8,5 | pendiente |
| Rendimiento | — | — | — | 9 (pico +8 ms con 16 mobs) | — |

Puntos débiles que quedan: la ficha del Kaiju sigue siendo pequeña y sus placas solo se iluminan con el rayo; la ulti
no tiene anticipación propia (las placas no se cargan antes del pulso); el hongo visto desde arriba se lee más como
humo oscuro que como hongo; los golpes del zarpazo quedan algo tapados por el parpadeo blanco del mob (sistema
compartido); el rayo solo dibuja la espiral para el jugador local (como ya pasaba con el rayo).

### Mecha-Kaiju (`mechakaiju`) — 18-11-2026
Código: `js/26-mechakaiju.js` (usa `RFX` y las marcas `KFX` de Kaiju). Ganchos: `14-aspecto.js` (misil con `b.mk`,
`mkBeamFx` tras el rayo, capas), `13-mapas.js` (escudo `bubble` con `hex`), `06-combate.js` y `07-ultis.js` (marcan
`mk: 1` en sus misiles), `11-bucle.js` (`mkMissileHit` al impactar), `09-evoluciones.js` (`P.mkDrill`).
GIFs: `progreso/mechakaiju/` (misiles, taladro, escudo, ulti-inicio, ulti).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Misiles (ataque) e impactos | 4 | 7 | 8 | 8,5 | pendiente |
| Escudo de hexágonos (montaje, golpes, grietas, rotura) | 6 | 7,5 | 8,5 | 8,5 | pendiente |
| Garra taladro (C) | 3 | 8 | 8 | 8,5 | pendiente |
| Rayo de plasma (retículas, salva de misiles, anillos, impactos) | 6 | 8 | 8,5 | 9 | pendiente |
| Rendimiento | — | — | — | 9 (pico +6 ms con 16 mobs) | — |

Puntos débiles que quedan: los misiles siguen siendo pequeños a la escala de la pantalla; el destello de golpe en
el escudo se ve poco cuando hay muchos mobs pegados; el taladro solo se ve durante la embestida (no hay brazo
taladro en la ficha); los impactos de misil se lanzan en el anfitrión (los invitados del online ven solo las
partículas que ya se sincronizaban).

### Aventurero (`aventurero`, Finn) — 18-11-2026
Código: `js/27-aventurero.js`. Ganchos: `14-aspecto.js` (`avSlashFx` en los tajos `blade` del Aventurero y capas),
`09-evoluciones.js` (`P.avBag`). El salto y la espada de hierba se detectan por `P.jump` y `P.grass`.
GIFs: `progreso/aventurero/` (espada, salto, mochila, hierba).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Espadazo dorado | 5 | 7 | 8 | 8 | pendiente |
| Salto heroico (despegue, vuelo, aterrizaje) | 5 | 7 | 8,5 | 8,5 | pendiente |
| Mochila (C): tortitas, poción, curación | 2 | 4 | 7,5 | 8 | pendiente |
| Espada de hierba (lianas, hojas, hierba que brota) | 3 | 7 | 7,5 | 8 | pendiente |

Puntos débiles: con la espada de hierba, la media luna del tajo sigue saliendo amarillenta (se mezcla con el dibujo
original de la espada dorada); los objetos de la mochila son pequeños; la hierba del suelo se ve poco en asfalto
oscuro; falta una frase o gesto de Finn («¡Algebraico!») que le dé más gracia.

### Perro mágico (`perrito`, Jake) — 18-11-2026
Código: `js/28-perrito.js`. Ganchos: `14-aspecto.js` (`jkPunchFx` en el tajo `stretch`, `drawJakeArm` en la bala `arm`,
capas), `11-bucle.js` (`jkGrab` al atrapar), `09-evoluciones.js` (`P.jkHam` con el punto del martillo).
GIFs: `progreso/perrito/` (puño, brazo, martillo, gigante).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Puñetazo elástico | 6 | 7,5 | 7,5 | 8 | pendiente |
| Brazo largo (estirar, agarrar, tirón) | 3 | 7 | 7 | 7,5 | pendiente |
| Brazo martillo (C) | 5 | — | 8 | 8,5 | pendiente |
| Perro gigante (transformación, pisotones) | 4 | 5 | 8 | 8 | pendiente |

Puntos débiles: el brazo largo va tan rápido que la mano casi no se llega a ver; el tirón es una línea discontinua
sencilla; el gigante no cambia de dibujo (solo de tamaño) y no tiene gracia propia de Jake (cara, chiste); falta
algún guiño a «tortitas con beicon».

### Gunter (`gunter`) — 18-11-2026
Código: `js/29-gunter.js`. Ganchos: `11-bucle.js` (`guBottleHit`), `10-enemigos.js` (`guGlassSplash` en la pasiva de
cristales), `13-mapas.js` (zona `egg` → `drawGuEgg`), `14-aspecto.js` (botella más grande con sombra y brillo, capas),
`09-evoluciones.js` (`P.guSlide`). El dibujo de ORGALORG no se ha tocado (ya estaba rehecho); se añade la
transformación y el aura cósmica.
GIFs: `progreso/gunter/` (botella, huevo, desliz, orga).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Botellas e impacto de cristal (pasiva incluida) | 4 | 6,5 | 7,5 | 8 | pendiente |
| Huevo → gatito | 4 | 6 | 7,5 | 8 | pendiente |
| Deslizarse (C) | 4 | 7,5 | 7,5 | 8 | pendiente |
| ORGALORG (transformación y aura) | 7 | 8 | 8 | 8,5 | pendiente |

Puntos débiles: el gatito sale con el dibujo de siempre; el pingüino no se tumba de barriga al deslizarse (solo los
efectos alrededor); el destello de la transformación es casi blanco durante un instante; las estrellas que caen hacia
ORGALORG solo se dibujan bien para el jugador 1.

### El Lich (`lich`) — 18-11-2026
Código: `js/30-lich.js`. Ganchos: `11-bucle.js` (`lcFireHit`), `14-aspecto.js` (`lcBeamFx` en la mirada, capas),
`07-ultis.js` (`P.lcCaed`; `game.flash` 0,3 → 0,15 y quitado el aro plano), `24-rockera.js` (las columnas `jet`
admiten `lc: true` para salir verdes). El dibujo del pozo en llamas verdes no se ha tocado (lo pidió así el usuario);
se añade la apertura, las almas y el final.
GIFs: `progreso/lich/` (fuego, pozo, mirada, caed).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Fuego verde (ataque e impacto) | 6 | 7 | 7 | 7,5 | pendiente |
| Pozo de poder (apertura, almas, final) | 7 | 8 | 8 | 8,5 | pendiente |
| Mirada del Lich (C) | 6 | 7 | 7 | 7,5 | pendiente |
| «Caed» (ulti) | 3 | 7,5 | 8,5 | 8,5 | pendiente |

Puntos débiles: el destello del primer instante de «Caed» aún aclara la pantalla y los rayos oscuros del código
original salen rojizos; la mirada sigue siendo dos rayos rectos sin espiral ni hipnosis; el fuego verde normal no
deja llamas en el suelo; las calaveras sobre los mobs son pequeñas.

### Arrendajo (`arrendajo`, Mordecai) — 18-11-2026
Código: `js/31-arrendajo.js`. Ganchos: `14-aspecto.js` (`arPunchFx` en el tajo `punch`; el cono plano del grito se
oculta; bala `plasma` con `ard` → pelota; quitado el carrito plano antiguo; capas), `07-ultis.js` (`P.ardShout`; la
embestida con carrito ya no suelta la estela de bolas blancas), `09-evoluciones.js` (`ard: 1` en el pelotazo).
GIFs: `progreso/arrendajo/` (golpe, pelota, grito, carrito).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Puñetazo (¡PAF! y plumas) | 5 | — | 7,5 | 7,5 | pendiente |
| Carrito de golf (carrito, polvo, marcas, golpes) | 4 | 4 | 5 | 8 | pendiente |
| Pelotazo (C): pelota de béisbol con estela y rebotes | 4 | 6,5 | 7 | 7,5 | pendiente |
| ¡Ooooh! (oleadas, Os gigantes, mareo) | 5 | 7,5 | 7,5 | 8 | pendiente |

Puntos débiles: falta Rigby/compañero en el grito; las Os y el texto «¡OOOOOH!» original se repiten; la pelota es
pequeña; el puñetazo es un golpe genérico con plumas.

### Mapache (`mapache`, Rigby) — 18-11-2026
Código: `js/32-mapache.js`. Ganchos: `14-aspecto.js` (`mpPunchFx` en el tajo `punch`, bala `fist` → puño,
nube de pelea ×1,4, capas), `11-bucle.js` (`mpFistHit`), `25-kaiju.js` (los surcos `scar` admiten color).
GIFs: `progreso/mapache/` (golpes, muerte, combo, nube).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Golpes | 5 | 5,5 | 7 | 7 | pendiente |
| Puñetazo de la muerte (carga en molinillo, puño gigante, ondas) | 4 | 8 | 8 | 8,5 | pendiente |
| Combo de puñetazos (C) | 3 | 7 | 7 | 7,5 | pendiente |
| Nube de pelea (polvo, estrellas, palabras de cómic) | 5 | 7 | 7 | 8 | pendiente |

Puntos débiles: el ataque normal es rapidísimo y sus efectos son pequeños; el polvo de la nube apenas se ve en
suelos oscuros; el puño gigante dura muy poco; falta Mordecai en el «¡Ooooh!» de la sinergia.

### Sombra (`sombra`, Batman) — 18-11-2026
Código: `js/33-sombra.js`. Ganchos: `14-aspecto.js` (bala `boomerang` → batarang; la oscuridad de «Noche cerrada»
entra y sale con suavidad y es más intensa; capas), `13-mapas.js` (zona `smoke` → humo con volumen), `11-bucle.js`
(`sbHit`), `09-evoluciones.js` (`P.sbHook` con origen y destino del batgancho).
GIFs: `progreso/sombra/` (batarang, humo, gancho, noche).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Batarang | 4 | 6,5 | 7,5 | 7,5 | pendiente |
| Bomba de humo (estallido, murciélagos, humo, «?») | 4 | 6,5 | 8 | 8 | pendiente |
| Batgancho (C) | 3 | 7 | 7 | 7 | pendiente |
| Noche cerrada (oscuridad, batseñal, enjambre, ojos) | 3 | 7 | 8 | 8,5 | pendiente |

Puntos débiles: el batgancho sigue dejando la estela de puntos de `H.dash`; la batseñal se proyecta en el suelo (no
hay nubes en vista cenital); los «?» del humo se repiten en todos los mobs; el batarang no hace curva propia.

### Tinta (`tinta`, Cuphead) — 18-11-2026
Código: `js/34-tinta.js`. Ganchos: `14-aspecto.js` (bala `ink` → gota con brillo y estela; película antigua junto a
`drawConcertSky`; capas), `11-bucle.js` (`tnHit`), `09-evoluciones.js` (`P.tnParry`), `07-ultis.js`
(`P.tnSuper = { t, k }` con la variante elegida).
GIFs: `progreso/tinta/` (disparo, cambio, parry, ulti0 = chorro, ulti1 = fantasma, ulti2 = invencible).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Disparos e impacto (gotas, salpicaduras, manchas) | 4 | 6,5 | 7 | 7,5 | pendiente |
| Cambiar disparo (carta que gira) | 3 | 6,5 | 7,5 | 7,5 | pendiente |
| Parry (C, rosa) | 3 | 7,5 | 7,5 | 7,5 | pendiente |
| Super Art: chorro (película antigua, burbujas, salpicaduras) | 6 | 6,5 | 8 | 8 | pendiente |
| Super Art: fantasma (aureola, estela) | 4 | 6,5 | 7,5 | 7,5 | pendiente |
| Super Art: invencible (aura dorada que parpadea) | 2 | 7 | 7 | 7,5 | pendiente |

Puntos débiles: el chorro sigue usando el rayo azul y blanco compartido (no parece tinta); el fantasma es pequeño;
el sepia apaga el color de los mobs mientras dura; falta el estilo «manguera de goma» en la propia ficha.

### Centella (`centella`, Sonic) — 18-11-2026
Código: `js/35-centella.js`. Ganchos: `13-mapas.js` (zona `tornado` con `fx: 'sonic'`), `07-ultis.js` (`fx` en el
tornado; sin estela de bolas en las embestidas de Centella), capas en `14-aspecto.js`. La velocidad se detecta por
`P.dash`/`P.rush` y la carga por `P.spinCharge`.
GIFs: `progreso/centella/` (ataque, carga, spindash, tornado).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Ataque teledirigido (siluetas, golpe, anillos dorados) | 5 | 7 | 7,5 | 7,5 | pendiente |
| Embestida cargada (revoluciones, chispas, explosión sónica) | 5 | 6,5 | 7 | 7,5 | pendiente |
| Spin dash (C) | 4 | 6,5 | 7,5 | 7,5 | pendiente |
| Tornado (ciclón azul en espiral) | 5 | 8 | 8 | 8 | pendiente |

Puntos débiles: el ataque normal aún deja la estela de puntos de `dash`; la ficha no se convierte en bola al cargar
(solo hay efectos alrededor); los anillos solo los ve el anfitrión en el online.

### Caballerito (`caballerito`, Hollow Knight) — 18-11-2026
Código: `js/36-caballerito.js`. Ganchos: `14-aspecto.js` (`chNailFx` en el tajo `nail`; capas), `09-evoluciones.js`
(`P.chDive`). El alma vengativa se detecta en `bullets` (estilo `soul`) y la danza por `ultBuff 'blades'`.
GIFs: `progreso/caballerito/` (ataque, alma, abismo, danza).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Aguijón (destello, tinta negra, almas que vuelven) | 5 | 6 | 7 | 7 | pendiente |
| Alma vengativa (zarcillos de vacío, estallido) | 5 | 7 | 7 | 7,5 | pendiente |
| Abismo descendente (C): columna, ondas blanca y negra, zarcillos, grietas | 2 | — | 8,5 | 8,5 | pendiente |
| Danza de espadas (remolino de vacío, chispas) | 5 | 7,5 | 7,5 | 7,5 | pendiente |

Puntos débiles: el tajo del aguijón sigue siendo el de antes con efectos pequeños; el alma vengativa usa el dibujo
de bola de siempre (no tiene forma de espíritu); la danza no muestra varias espadas a la vez.

### Espina (`espina`, Hornet) — 18-11-2026
Código: `js/37-espina.js`. Ganchos: `13-mapas.js` (zona `spikes` → telaraña), `11-bucle.js` (`esHit`),
`09-evoluciones.js` (`P.esPull`), `07-ultis.js` (`P.esRain` y `esNeedleDrop` en cada aguja), capas en `14-aspecto.js`.
GIFs: `progreso/espina/` (ataque, trampa, hilo, agujas).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Aguja (impacto de seda) | 6 | 6,5 | 6,5 | 7 | pendiente |
| Trampa de seda (agujas que caen, telaraña, enredados, rotura) | 5 | 6 | 8,5 | 8,5 | pendiente |
| Hilo de seda (C): hilos y capullos | 3 | 6 | 6,5 | 6,5 | pendiente |
| Lluvia de agujas (agujas que caen y se clavan, remolino de seda) | 5 | 7 | 7,5 | 7,5 | pendiente |

Puntos débiles: los capullos del hilo de seda no se distinguen cuando los mobs quedan amontonados sobre ella; la
aguja normal apenas cambió; la lluvia se pierde entre los números de daño.

### La base (lobby) — 18-11-2026 (rediseño visual, primera pasada)
Código: `js/38-base.js` + ganchos en `05-base.js` (`drawLobbyFloor` llama a `lbUnder`, `lbRoads`, `lbHub` y `lbPad`) y en
`14-aspecto.js` (`lbFloor` antes del suelo de la base y `lbAir` después). La disposición y los caminos no cambian.
Todo el suelo fijo (losas, luz de colores bajo cada estación, caminos y bordes de luz) se pre-dibuja una vez a 0,75 de
resolución (`LB_BAKE.all`); en cada fotograma solo se copia el trozo visible y encima va lo que se mueve.
GIFs: `progreso/base/paseo.gif` y `progreso/base/estaciones.jpg`.

- Suelo de losas de piedra oscura con bisel, grano y vetas de energía (antes: tablero de cuadros grises).
- Caminos de piedra con juntas y bordes de luz del color de cada estación, con pulsos que van del centro a cada sitio.
- Plataformas vivas: aro segmentado que gira, marcas, onda que late y motas que suben; al acercarte giran más rápido,
  brillan más y aparecen flechas que señalan la estación.
- Centro con anillos de runas que giran y estrellitas; luciérnagas por toda la base.
- Rendimiento: +2-4 ms por fotograma (dentro del ruido de la medición).

Pendiente (no hecho): las estaciones en sí (gachapón, vitrina, ordenador…) siguen con su dibujo; la zona de pruebas
sigue igual; no hay animaciones de «usar» ni de salir de cada estación.

### Proyector (`proyector`, Naoya) — 18-11-2026
Código: `js/39-proyector.js`. Ganchos: `13-mapas.js` (enemigo en fotograma → `pjFramed`, contador `pjPips`, zonas
`pframe` y `evoz` con `fx: 'pjframe'`), `08-personajes2.js` (`pjHitFx` en cada golpe, `pjShatter` al romper el
fotograma), `09-evoluciones.js` (marca el fotograma lanzado), capas en `14-aspecto.js`.
GIFs: `progreso/proyector/` (golpes, proyeccion, fotograma, dominio).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Golpes (foto en cada golpe, contador de 3, congelado en celuloide, rotura en cristales y trozos de película) | 5 | 8 |
| Proyección (tira de película del recorrido, imágenes residuales a 24 fps) | 3 | 7,5 |
| Fotograma lanzado (C): panel gigante que cae, atrapa y estalla | 4 | 8 |
| Palacio de los fotogramas (tira con perforaciones por el borde, contador ▶ n/24) | 6 | 7,5 |

Puntos débiles: la tira del borde del dominio solo se ve cerca del borde; las imágenes residuales son círculos dorados
(no la silueta de Naoya); el recorrido de la proyección es corto si el ratón no se mueve.

**Repaso (18-11-2026, 2.ª lista)**: las imágenes residuales ya son la ficha de Naoya congelada dentro de un fotograma
con perforaciones y su número (1…24), con rayas doradas de velocidad; al empezar y al terminar la proyección se abre
y se cierra un obturador de cámara de 6 láminas (y los mobs atravesados sacan su foto); el dominio tiene aspecto de
película antigua (parpadeo cálido, rayas, motas y una línea de encuadre que baja), todo determinista por fotograma.
Notas: Proyección 7,5 → 8,5; Palacio de los fotogramas 7,5 → 8. Puntos débiles que siguen: el recorrido sigue siendo
corto si el ratón no se mueve; el obturador tapa un instante parte de la ficha; los fotogramas del dominio flotan
igual que antes.

### Visor (`visor`, Cíclope) — 18-11-2026
Código: `js/40-visor.js`. Ganchos: `06-combate.js` (`vsShotFx` al disparar), `11-bucle.js` (`vsHit`),
`09-evoluciones.js` (`opticBounce` guarda los puntos y llama a `vsBounceFx`; destello en el rayo doble),
`14-aspecto.js` (`vsBeamFx` tras el rayo, capas).
GIFs: `progreso/visor/` (disparo, rebote, doble, rayo).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Disparo (destello del visor, golpe de fuerza con polvo empujado) | 5 | 7,5 |
| Rebote óptico (trayectoria, ángulo calculado en cada rebote, ondas) | 5 | 8 |
| Rayo doble (C) | 4 | 7 |
| Ráfaga total (el visor se abre con luz que se escapa; ondas de choque por el rayo, surco y polvo apartado) | 6 | 8 |

Puntos débiles: el rayo de la ulti sigue usando la forma ancha compartida; el rayo doble es corto y se ve poco; falta
el gesto de llevarse la mano al visor.

### Cazaespectros (`cazaespectros`, Cazafantasmas) — 18-11-2026
Código: `js/41-cazaespectros.js`. Ganchos: `13-mapas.js` (trampa extra `evoz` con `fx: 'gbtrap'`),
`09-evoluciones.js` (marca la trampa extra), capas en `14-aspecto.js`. La trampa normal (`gtrap`) conserva su dibujo
y se le añaden humo, absorción y cierre.
GIFs: `progreso/cazaespectros/` (protones, trampa, trampa2, cruzar).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Rayo de protones (boca y punta brillantes, arcos, ectoplasma, chispas, mochila con medidor) | 6 | 7,5 |
| Trampa (humo al caer, apertura, luces que caen dentro, hilos a los atrapados, cierre con humo) | 6 | 8 |
| Trampa extra (C) | 3 | 7,5 |
| Cruzar los rayos (aviso, aura inestable, rayos, explosiones de ectoplasma) | 4 | 7,5 |

Puntos débiles: el rayo cruzado es una masa muy blanca que tapa a los mobs de la punta; la mochila es diminuta;
no hay segundo rayo que se cruce de verdad.

### Embaucador (`embaucador`, Reigen) — 18-11-2026
Código: `js/42-embaucador.js`. Ganchos: `14-aspecto.js` (bala `salt` → `drawSalt`; capas), `11-bucle.js`
(`rgSaltHit`), `06-combate.js` (`rgTalkFx` en la labia), `09-evoluciones.js` (patada especial con `P.rgKick`).
GIFs: `progreso/embaucador/` (sal, labia, patada, cien).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Sal (granos que brillan, crujido, nube, «¡Purificado!») | 3 | 7 |
| Labia (onda rosa, bocadillos de charla, tarjetas de visita, espirales de confusión) | 4 | 8 |
| Patada especial (C) | 3 | 7,5 |
| Reigen al 100 % (aura de llama violeta, escombros que flotan, contador «100 %», grietas) | 5 | 8 |

Puntos débiles: el círculo violeta antiguo de la ulti sigue debajo y carga la escena; la sal sigue siendo pequeña;
falta Mob o el espíritu Dimple.

### Forjadora (`forjadora`, Linterna Verde) — 18-11-2026
Código: `js/43-forjadora.js`. Ganchos: `14-aspecto.js` (bala `fist` de la Forjadora → puño de luz; capas),
`11-bucle.js` (`glFistHit`), `09-evoluciones.js` (`glConstructFx` al crear cualquier objeto; jaula con `P.glCage`),
`07-ultis.js` (`glHammerCast` y `glHammerImpact`).
GIFs: `progreso/forjadora/` (punos, objeto, jaula, martillo).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Puños de luz (puño translúcido con contorno, estela, cuadraditos de luz al golpear) | 5 | 7,5 |
| Crear objeto (destello del anillo, rayo, plano que se dibuja y se llena, símbolo del farol) | 4 | 8 |
| Jaula de energía (C) (aro que se cierra, barrotes vistos desde arriba, símbolo) | 3 | 8 |
| Martillo gigante (rayo del anillo, impacto con el símbolo estampado, grietas, cuadraditos) | 6 | 8,5 |

Puntos débiles: los objetos ya existentes (sierra, torreta, muro…) mantienen su dibujo antiguo; el puño es pequeño;
falta el juramento de los Linterna Verde.

### Embaucador — 2.ª pasada (06-12-2026)
Código: `js/42-embaucador.js` (sal, labia, patada y ulti reescritas). Ganchos: `06-combate.js` (la labia ya no pone el
aro plano ni el texto suelto: va en un bocadillo de cómic), `07-ultis.js` y `09-evoluciones.js` (quitados los aros
violetas planos), `14-aspecto.js` (sin el disco violeta del Psíquico debajo de Reigen; disparos `psy` propios).
GIFs: `progreso/embaucador/` (sal, labia, patada, ulti). Sin cambios de equilibrio.

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Sal (granos cristalinos con cara iluminada, destellos en estrella, puñado de polvo en la mano, vapor al «quemar» al espíritu, «¡Purificado!» con onda) | 7 | 8,5 |
| Labia (bocadillo de cómic con pinchos que tiembla, onda de carisma, chispas, tarjetas de visita que vuelan a cada mob convencido, «?» y estrellitas encima) | 8 | 9 |
| Patada especial (C) (siluetas rosas del recorrido, estrella de cómic con rayas, polvo, destello en los mobs) | 7,5 | 8,5 |
| Reigen al 100 % (sin el disco plano; aura en llamas de tres capas, chispas que suben, escombros con volumen, onda en cada empujón telequinético, mobs levantados con aura, disparos psíquicos propios, contador «100 %») | 8 | 9 |

Puntos débiles: la sal sigue siendo pequeña a la escala del juego; el texto genérico «Patada especial» de la C sigue
saliendo además del propio; en la ulti el banner y los números de daño tapan parte del aura; falta Mob o Dimple; las
tarjetas, bocadillos y chispas solo salen en el anfitrión del online.

### Online: el estado local de los efectos ya no viaja (06-12-2026)
Los módulos guardan en el jugador un estado local (`Q._bl`, `Q._tl`, `Q._iv`, `Q._gk`…) para lanzar los efectos al ver
cambiar un campo sincronizado (empieza la ulti, aterrizan las torres…). Ese estado se enviaba en la instantánea y pisaba el
del invitado, que se saltaba esos efectos de arranque. `playerDelta` ya no envía los campos que empiezan por `_` (ninguno se
usa en la lógica del juego). Comprobado que la instantánea de las 5 IA lleva su ulti y ningún campo `_`. Sin poder probar
con dos navegadores reales: el servidor de PeerJS no es accesible desde este entorno.

### Meta AI — personaje nuevo (06-12-2026)
`101-metaai.js`. Apoyo. El anillo del logo y el mundo de Meta: reacciones de las redes, gafas con cámara y realidad virtual:
- **Ficha**: moneda oscura con el anillo en degradado que gira y unas gafas de RV delante con la luz azul; una mano azul y otra rosa.
- **Básico** (12 de daño, 4 por segundo): anillitos de tres colores que giran con estela; impacto con anillo morado y chispas.
- **Habilidad «Lluvia de «me gusta»»** (8 s): onda con el degradado, 10 reacciones (corazones rojos y «me gusta» azules) que
  salen en corro y persiguen a los mobs (25 de daño) y cura un 12 % al equipo cercano, con reacciones que suben.
- **C «Gafas inteligentes»** (9 s): foto con flash en abanico (degradado que se apaga), esquinas del visor y «● REC»; 20 de
  daño y 1,5 s de aturdimiento delante.
- **Ulti «Metaverso»** (8 s): cartel «Bienvenido al metaverso», el suelo alrededor se vuelve una rejilla de neón pegada al mundo,
  con cubitos de píxel que flotan, pulsos y el borde con el degradado del logo; los mobs de dentro llevan **gafas de realidad
  virtual**, van lentos y reciben 12 de daño cada medio segundo; el equipo de dentro hace +50 % de daño. Al acabar, el borde se
  cierra y los píxeles vuelven al centro.
- Evoluciones: «Compartir» (la lluvia protege 1 s), «Realidad mixta» (cura dentro del metaverso) y la C. Legendaria «Llama»
  (4 s más y un 30 % más grande). Mejoras: Más reacciones, Comunidad y Alcance.
GIFs: `progreso/metaai/rondas/r1`, `r2` (r2: flash con degradado en vez de una cuña gris plana).
Rendimiento (exigente): primero +20,3 ms; tras dibujar la rejilla en dos trazos y las gafas con rectángulos, entre +9,9 y
+16 ms según la medida (el entorno sin tarjeta gráfica da medidas con ruido).

| Subapartado | Nota |
|---|---|
| Ficha | 7,5 |
| Básico e impacto | 7,5 |
| Lluvia de «me gusta» | 8 |
| Gafas inteligentes | 7,5 |
| Metaverso | 8,5 |

Puntos débiles: la rejilla del metaverso es plana (sin perspectiva, por la vista cenital) y puede cansar con 8 s seguidos;
las gafas de los mobs no se ven en jefes muy grandes de forma proporcionada; el visor de la foto es fino; sin voz; no probado
en móvil. Daños propuestos por mí: revisar el equilibrio jugando.

### Perplexity — personaje nuevo (06-12-2026)
`100-perplexity.js`. Su seña de identidad son las citas numeradas [1] [2] [3] y las fuentes:
- **Ficha**: moneda casi negra con el logo geométrico (libro abierto de líneas) en turquesa; manos crema.
- **Básico** (12 de daño, 4,5 por segundo, persiguen): pastillas turquesa con su número (1-9) y estela; al impactar sube la cita.
- **Habilidad «Buscar fuentes»** (7 s): barra de búsqueda crema que se escribe sola («¿Dónde están los enemigos?»), enlaces
  discontinuos que se tienden a los 5 mobs más cercanos y, al llegar, cada uno recibe su cita grande y 55 de daño.
- **C «Pregunta de seguimiento»** (6 s): «¿Y qué más?» y 3 citas grandes que rebotan (35 de daño por golpe, hasta 4 golpes).
- **Ulti «Investigación a fondo»** (6 s): 6 tarjetas de fuentes (favicon de color, líneas, su número) giran alrededor con el
  contador «Investigando… N fuentes»; cada 0,5 s cada tarjeta tira un enlace a un mob (20 de daño). Al final se marca el
  suelo, cae del cielo la hoja del «Informe» con su sombra y revienta (250 de daño en área y aturde 1 s): onda, polvo,
  grietas, cráter, 14 hojas volando y el sello «INFORME LISTO · 69 fuentes citadas».
- Evoluciones: «Más fuentes» (+3 citados), «Modo Labs» (informe +50 % y aturde 2,5 s) y la C. Legendaria «Perplexity Pro»
  (9 tarjetas e informe un 50 % más grande). Mejoras: Fuentes fiables, Más citas y Respuesta rápida.
GIFs: `progreso/perplexity/rondas/r1`. Rendimiento (exigente): +4,9 ms.

| Subapartado | Nota |
|---|---|
| Ficha | 7 |
| Básico e impacto | 7,5 |
| Buscar fuentes | 8 |
| Pregunta de seguimiento | 7,5 |
| Investigación a fondo | 8,5 |

Puntos débiles: el logo de la ficha a escala de juego se lee como un garabato; las tarjetas de la ulti y los números de
daño se mezclan; la hoja que cae es enorme y tapa los mobs medio segundo; los enlaces de la ulti solo los ve el anfitrión;
sin voz; no probado en móvil. Daños propuestos por mí: revisar el equilibrio jugando.

### Copilot — personaje nuevo (06-12-2026)
`99-copilot.js`. Apoyo. Es «el copiloto»: lleva auriculares de piloto y su ulti es un avión; y es el asistente de
programación, así que su habilidad es el texto fantasma que se acepta con Tab:
- **Ficha**: moneda oscura con el logo de dos cintas entrelazadas en degradado (azul-turquesa y rosa-amarillo), diadema,
  cascos y micrófono; una mano azul y otra rosa.
- **Básico** (11 de daño, 4,5 por segundo, persiguen un poco): bolita blanca con dos cintas de colores que ondean detrás;
  impacto con anillo turquesa y chispas de los cuatro colores.
- **Habilidad «Autocompletar»** (6 s): aparece la tecla «Tab ⇥» sobre Copilot y una línea discontinua gris con código fantasma
  (`atacar(enemigos);`…); a los 0,45 s se pulsa la tecla, la línea se llena de color (60 de daño a lo largo) y cura un 8 % a
  los compañeros cercanos.
- **C «Clippy»** (12 s): aparece Clippy (el clip de Office visto desde arriba, con ojazos y cejas que suben) a su lado 10 s
  con el bocadillo amarillo («Parece que estás luchando. ¿Te ayudo?»…), cura 3 de vida cada medio segundo y lanza clips que
  persiguen (20 de daño).
- **Ulti «Piloto automático»**: aviso de cabina («✈ Les habla su copiloto: ¡agárrense!»), cura un 25 % y da 6 s de +50 % de
  daño al equipo; un avión de pasajeros con la franja de colores cruza la pantalla con su sombra en el suelo y dos estelas, y
  suelta 7 bombas que caen y estallan (90 de daño) dejando cráteres.
- Evoluciones: «Sugerencias múltiples» (dos líneas más en abanico), «Modo agente» (Clippy 6 s tras la ulti) y la C.
  Legendaria «Copilot Pro» (dos aviones y Clippy el doble). Mejoras: Atajos de teclado, Revisión de código y Clippy incansable.
GIFs: `progreso/copilot/rondas/r1`. Rendimiento (exigente): +7,6 ms.

| Subapartado | Nota |
|---|---|
| Ficha | 7,5 |
| Básico e impacto | 7,5 |
| Autocompletar | 8 |
| Clippy | 8,5 |
| Piloto automático | 8,5 |

Puntos débiles: el avión cruza en 1,6 s y casi no da tiempo a verlo; el texto fantasma es pequeño; el bocadillo de Clippy
puede salirse por el borde de la pantalla; las bombas que caen solo se ven bien si no hay muchos mobs; sin voz; no probado
en móvil. Daños propuestos por mí: revisar el equilibrio jugando.

### Gemini — personaje nuevo (06-12-2026)
`98-gemini.js`. Todo va de dos en dos (Géminis = gemelos) con el destello de 4 puntas y el degradado de la marca:
- **Ficha**: moneda azul noche con el destello en degradado que late; una mano azul y otra rosa.
- **Básico** (14 de daño, 4 por segundo): dos chispas (azul y rosa) que se trenzan en hélice con estela; al impactar, destello
  de 4 puntas que gira.
- **Habilidad «Destello»** (6 s): estalla un destello al salir (45 de daño), te teletransportas dejando un rastro de destellitos
  y estalla otro al llegar.
- **C «Nano Banana»** (7 s): sale una cajita de «prompt» que se escribe sola («Un plátano que explota») y lanzas un plátano que
  gira y estalla en píxeles de colores (80 de daño en área).
- **Ulti «Constelación de Géminis»** (3,2 s): cae un cielo nocturno con estrellas que titilan, aparece una estrella sobre cada
  uno de los 7 mobs más cercanos, se unen con líneas azul y rosa por las que corre la energía, y a los 1,8 s la constelación
  estalla por sus líneas (120 de daño) y por sus estrellas (60), con un destello gigante en el centro.
- Evoluciones: «Gemelos» (gemela que estalla al segundo), «Pensamiento profundo» (la constelación estalla dos veces) y la C.
  Legendaria «Gemini Ultra» (12 estrellas y +50 % de daño en las líneas). Mejoras: Contexto de un millón, Multimodal y Flash.
GIFs: `progreso/gemini/rondas/r1`, `r2` (r2: destellos aditivos en vez de planos). Rendimiento (exigente): +9,2 ms.

| Subapartado | Nota |
|---|---|
| Ficha | 7,5 |
| Básico e impacto | 8 |
| Destello | 7,5 |
| Nano Banana | 8 |
| Constelación de Géminis | 8,5 |

Puntos débiles: los mobs se mueven y la constelación se queda donde estaban al lanzarla (a propósito, pero puede fallar a
mobs rápidos); los números de daño tapan las estrellas del centro; el destello del teletransporte es grande y tapa un
instante; sin voz; no probado en móvil. Daños propuestos por mí: revisar el equilibrio jugando.

### Grok — personaje nuevo (06-12-2026)
Pedido por el usuario (IA nuevas, todas épicas). `96-ias.js` (registro común para las IA nuevas) y `97-grok.js`:
- **Ficha**: moneda negra con el logo de Grok (anillo roto cruzado por una barra), brillo arriba a la izquierda, manos blancas.
- **Básico** (15 de daño, 4 por segundo, atraviesa 1): equis blancas que giran con estela; al impactar, marca en cruz, chispas y anillo.
- **Habilidad «Publicación viral»** (7 s): sale una tarjeta de publicación sobre Grok y otra vuela de mob en mob 6 veces
  (40 de daño cada salto); en cada salto sube un corazón con los «me gusta» (12 → 87 → 640 → 4,8 K…) y al final «¡VIRAL!».
- **C «Respuesta sarcástica»** (8 s): abanico de líneas blancas, 25 de daño y 1,5 s de aturdimiento delante; sobre los
  mobs salen bocadillos («¿En serio?», «Ratio», «Skill issue»…).
- **Ulti «Superordenador Colossus»** (8 s): texto de consola (`> colossus --boot`), 4 torres de servidores caen del cielo
  (sombra que crece, polvo, grietas, temblor), quedan enchufadas a Grok con cables por los que corren datos, suelo de centro
  de datos con rejilla y el logo gigante girando; cada 0,45 s cada torre dispara un rayo (18 de daño) al mob más cercano. Al
  acabar echan humo y se apagan.
- Evoluciones: «Hilo» (otra publicación hacia atrás), «Modo divertido» (torres al doble de ritmo) y la C. Legendaria:
  «Grok Heavy» (6 torres y 4 s más). Mejoras: Tendencia, Más GPU y Tiempo real. Precio 6300 (épico). Sinergia «Inteligencias
  artificiales» ampliada a todas las IA.
GIFs: `progreso/grok/rondas/r1`, `r2`. Rendimiento (caso exigente, 2 Grok con la ulti, 80 mobs): +15,4 ms.

| Subapartado | Nota |
|---|---|
| Ficha | 7,5 |
| Básico e impacto | 7,5 |
| Publicación viral | 8 |
| Respuesta sarcástica | 7,5 |
| Superordenador Colossus | 8,5 |

Puntos débiles: los rayos de las torres solo los ve el anfitrión (las torres sí se ven en el online); las tarjetas de la
publicación son pequeñas a escala de juego; los bocadillos se amontonan si hay muchos mobs juntos; sin voz; no probado en
pantalla de móvil. Daños propuestos por mí (personaje nuevo): revisar el equilibrio jugando.

### Claude y ChatGPT — 2.ª pasada (06-12-2026)
Pedido por el usuario. Cambios pequeños sobre lo que ya había (los módulos estaban bien encaminados):
- **Claude** (`54-claude.js`): las chispas llevan estela, doble asterisco y núcleo blanco; al impactar florece un
  asterisco más grande con anillo crema, chispas y motas. La ulti ya **no tiñe la pantalla de rojo** (se quitó el disco
  relleno): el asterisco gigante es más fino, unos pulsos de luz corren por sus rayos, el razonamiento se escribe letra a
  letra en corro con cursor («Pensando paso a paso…»), arranca con un asterisco que florece en toda la zona y al acabar
  sale la tarjeta «¡Ya está!» con el visto.
- **ChatGPT** (`55-chatgpt.js`): los tokens son algo más grandes y legibles, con estela; al impactar el token se rompe
  en sus letras, con anillo y destello. En el Modo voz la esfera es más grande y salen **subtítulos** de lo que dice
  («¡Hola! ¿En qué te ayudo?», «Déjame pensar…») que se escriben solos.
Habilidades y C sin tocar. Sin cambios de daño.
GIFs: `progreso/claude/rondas/r0` (antes), `r1`, `r2`; `progreso/chatgpt/rondas/r0`, `r1`.
Rendimiento (caso exigente, 2 a la vez con la ulti, 80 mobs): Claude +7,1 ms, ChatGPT +4,8 ms.

| Subapartado | Antes | Ahora |
|---|---|---|
| Claude: chispas e impacto | 6 | 7,5 |
| Claude: ulti | 6,5 (tapaba con rojo) | 8 |
| ChatGPT: tokens e impacto | 6 | 7,5 |
| ChatGPT: Modo voz | 7,5 | 8 |
| Habilidades y C de los dos | 7,5 | 7,5 (sin tocar) |

Puntos débiles: el texto en corro de Claude es tenue y con muchos mobs encima casi no se lee; los rayos del asterisco
siguen cruzando a los mobs; los subtítulos de ChatGPT quedan tapados por los números de daño cuando hay muchos mobs;
las fichas siguen siendo los logos en una moneda, sin hombros ni manos; no probado en pantalla de móvil.

### Titán / Invincible — 2.ª pasada (06-12-2026)
Pedido por el usuario («mejora a invencible»; confirmó que es Titán). Módulo nuevo `95-invencible.js`:
- **Ficha nueva**: traje amarillo, hombros y guantes azules con volumen, antifaz azul que envuelve los ojos con las
  lentes blancas de la serie y pelo negro revuelto hacia atrás (antes era una ficha genérica).
- **Puñetazos**: destello blanco, estampido en abanico, anillo de choque y gotas de sangre que salen despedidas y dejan
  manchas en el suelo unos segundos (la violencia seca de la serie).
- **Picado**: estampido sónico al arrancar (cono de vapor y anillo), siluetas azul y amarillo durante el vuelo.
- **Ulti**: despegue con ondas, vuelo dibujado desde arriba con estela de viento mientras eliges dónde caer, caída como
  un meteorito con cráter, grietas, salpicaduras y el rótulo **«INVENCIBLE»** amarillo con borde azul en el centro de la
  pantalla, que se mancha de sangre como en la cabecera de la serie. La descripción de la ulti estaba mal (hablaba de
  quedarse quieto cargando) y se ha corregido para que diga lo que hace.
Sin cambios de daño ni de tiempos.
GIFs: `progreso/titan/rondas/r0` (antes), `r1` y `r2` (ahora).
Rendimiento: caso exigente (2 Titanes con la ulti, 80 mobs) 21,8 → 40,2 ms en el pico (+18,4 ms).

| Subapartado | Antes | Ahora |
|---|---|---|
| Ficha | 4 | 8 |
| Puñetazos | 5 | 8 |
| Picado | 5 | 8 |
| Ulti (despegue, vuelo, caída) | 6 | 8,5 |

Puntos débiles: la sangre es pequeña a escala de ficha y se pierde entre los números de daño; el vuelo de la ulti se ve
desde arriba pero no da sensación de altura más allá del tamaño y la sombra; el rótulo «INVENCIBLE» tapa un momento el
centro de la pantalla; sin voz; no probado en pantalla de móvil.

### Broly — 2.ª pasada («que se vea y sea espectacular», 06-12-2026)
Pedido por el usuario. `50-broly.js`:
- **Ficha nueva** (antes era una bola de pelo negro que lo tapaba todo): espalda ancha y deltoides enormes con brillo
  y sombra, brazales oscuros con una luz verde en las muñecas (al principio eran brazaletes dorados, que son del Broly de Z; el usuario pidió el de Dragon Ball Super), el **collar de control** de la película con luces verdes
  que parpadean, melena negra larga hacia atrás con mechones (más erizada con mucha furia, con los ojos rojos), y en
  el súper saiyan legendario la melena verde amarillenta erizada que ondea, con brillo interior y **ojos blancos sin
  pupila**. En la ulti es un 40 % más grande (antes un 30 %).
- **Transformación** (ulti): columna de luz vista desde arriba (disco cegador con rayos verdes y dorados que giran),
  rugido «¡GRAAAAAAH!» enorme que tiembla (antes «¡KAKAROTTOOO!», que es la frase del Broly de Z), tres ondas, cráter con grietas verdes, onda de polvo en corro, 22 rocas
  despedidas, rocas que se levantan, rayos y temblor fuerte.
- **Durante la ulti**: aura de llamas en dos capas (lenguas verdes y claras que suben, núcleo blanco) en vez del aura
  genérica; cada paso agrieta el suelo y levanta polvo; un pulso de poder cada 1,6 s; rayos y rocas flotando como
  antes. Al acabar, el aura se apaga en una nube de vapor. Quitada el aura genérica de `05-base.js` para Broly.
- **Eraser Cannon**: las bolas de la ulti salían **azules** (usaban el dibujo genérico de 'hadou'); ahora son verdes
  con borde oscuro, núcleo blanco, estela y chispazos, y al explotar dejan cúpula verde, onda, grietas, rocas y polvo.
Puñetazos, embestida y rayo de la boca sin tocar. Sin cambios de daño (solo el tamaño visual en la ulti).
GIFs: `progreso/broly/rondas/r0` (antes), `r1` y `r2` (ahora).
Rendimiento: caso exigente (2 Broly con la ulti, 80 mobs) 32,2 → 50,3 ms en el pico de la transformación (+18,1 ms).

| Subapartado | Antes | Ahora |
|---|---|---|
| Ficha (base) | 4 | 7,5 |
| Ficha (legendario) | 5 | 8,5 |
| Transformación | 6,5 | 9 |
| Aura de la ulti | 6,5 | 8,5 |
| Eraser Cannon | 4 (azul) | 8 |
| Puñetazos, embestida, rayo de la boca | 7,5 | 7,5 (sin tocar) |

Puntos débiles: la ficha base sigue dominada por la melena negra y la cara se ve poco; en la transformación el destello
tapa a los mobs durante unas décimas; con muchos mobs encima el aura y los números de daño se mezclan; la embestida y
el rayo de la boca no se han mejorado en esta pasada; sin voz (no hay clip aprobado de «¡Kakarotto!»).
Falta que el usuario lo revise.

### Taladro (Gurren Lagann) — 2.ª pasada (06-12-2026)
Pedido por el usuario («que es Tengen Toppa Gurren Lagann»). Módulo nuevo `94-taladro.js` (prefijo `tl`).
- **Ficha nueva**: el robot Gurren Lagann visto desde arriba: cuerpo rojo, cara de Gurren delante con las **gafas
  puntiagudas de Kamina** en naranja y la sonrisa de dientes, Lagann (la cabecita azul con ojos amarillos y el taladro
  del núcleo) encima, y hombreras con pinchos amarillos.
- **Taladro**: metálico (degradado plateado, estrías en hélice que corren hacia la punta, collar rojo y dorado) en vez
  del triángulo gris plano; con poder espiral lo envuelven dos hebras de energía verde.
- **Ataque**: chispas naranjas de metal en la punta (y verdes con poder espiral) y un remolino espiral cada 3 golpes.
- **Perforación**: el taladro se alarga un 35 % y gira más rápido, onda y polvo al arrancar, surcos en el suelo con el
  borde verde, escombros y chispas a los lados, y estallido en espiral al terminar.
- **Taladro lanzado (C)**: un taladro de verdad que gira, con estela en hélice verde y chispas en cada mob atravesado.
- **Pasiva (poder espiral)**: aura verde de tres brazos en espiral bajo los pies que crece con el poder; cada 50 de
  poder, espiral que se abre, onda y motas verdes que suben.
- **Ulti «Giga Drill Break»** (antes «Taladro definitivo», mismo efecto): en vez del cono arcoíris, un taladro gigante
  metálico que crece con rebote, sombra, halo verde, hebras espirales, aros de energía que viajan a la punta y punta
  al rojo verde con destello; **líneas de impacto de manga** en los bordes de la pantalla al empezar, escombros y
  chispas por los lados, surcos bajo la punta, y al final la punta revienta en una espiral verde gigante con ondas y
  trozos del taladro.
Todo sale de `Q.drillSpin`, `Q.rush.drill`, `Q.giga`, `Q.spiral` y `b.tlDrill`, así que lo ve también el invitado.
GIFs: `progreso/taladro/rondas/r0` (antes) y `r1` (ahora). Sin cambios de daño.
Rendimiento: caso exigente (2 Taladro con la ulti, 80 mobs) ≈27 → 38,5 ms (+11 ms).

| Subapartado | Antes | Ahora |
|---|---|---|
| Ficha | 5 | 8 |
| Ataque | 6 | 8 |
| Perforación | 5,5 | 8 |
| Taladro lanzado (C) | 4 (bolita verde) | 8 |
| Poder espiral (pasiva) | 4 (solo texto) | 8 |
| Giga Drill Break | 6 (cono arcoíris) | 8,5 |

Puntos débiles: no hay ninguna referencia a Simon ni a Kamina como personajes (solo las gafas); la ficha es pequeña y
Lagann tapa parte de la cara de Gurren; los surcos de la ulti se ven poco; el final de la ulti ocurre lejos, fuera del
encuadre si se apunta al borde; falta el emblema de la Brigada Dai-Gurren (calavera en llamas con gafas).
Falta que el usuario lo revise.

### Mapache (Rigby) — 2.ª pasada y ulti nueva (06-12-2026)
Pedido por el usuario («cámbiale la ulti a una más acorde a la serie»). La «Nube de pelea» se sustituye por **«El
Poder»**, el teclado mágico del primer episodio de Historias Corrientes: Rigby saca un sintetizador de los 80 (cuerpo
oscuro, franja roja, teclas blancas y negras, lucecitas) y toca durante 6 s sin que le dañen; cada 0,5 s suena una nota
(la tecla se ilumina y se hunde, sale un pulso de neón y notas ♪♫ de colores) y los **3 mobs más cercanos (320 px)
desaparecen**: un rayo de sintetizador ondulado los alcanza, se encogen girando dentro de una espiral de neón y se van
con un «¡PUF!» y destellos. Los jefes no desaparecen: reciben 150 de daño y les tiembla el aire alrededor. Todo sale de
`Q.kbd`/`Q.kbdN` y de la zona `mpvanish` (campos planos), así que lo ve también el invitado. Ficha recoloreada a
marrón, como en la serie (antes era gris), y la cara de Rigby que aparece en el grito de Mordecai también.
Código: `32-mapache.js` (`mpPowerNote`, `mpKeyboard`, `mpPowerWatch`, `mpVanishDraw`), `07-ultis.js`,
`08-personajes2.js`, `04-estado.js` (invulnerable durante El Poder), `13-mapas.js`, `14-aspecto.js`, `02-personajes.js`
y `03-mejoras.js` (la legendaria hace que El Poder dure el doble).
GIFs: `progreso/mapache/rondas/r1` (ataque, habilidad, segunda y la 1.ª versión de la ulti) y `r2/ulti.gif`.
Rendimiento: caso exigente (2 Rigby con El Poder, 80 mobs) pico de 28,7 ms (los mobs desaparecen, así que baja enseguida).

**Cambio de equilibrio (pedido por el usuario al cambiar la ulti):** antes, 6 s invulnerable con +30 % de velocidad y
16 de daño cada 0,12 s a 62 px (≈133 de daño por segundo alrededor). Ahora, 6 s invulnerable sin velocidad extra: 12
notas que eliminan a 3 mobs normales cada una (hasta 36) a 320 px, o 150 de daño a los jefes.

| Subapartado | Antes | Ahora |
|---|---|---|
| Ficha | 7 | 7,5 |
| Ulti «El Poder» | 6,5 (nube de pelea genérica) | 8,5 |
| Puñetazo, puñetazo de la muerte, combo (C) | 8 | 8 (sin tocar) |

Puntos débiles: Rigby no mueve las manos sobre el teclado; los mobs que desaparecen siguen dejando la mancha normal en
el suelo (en la serie no queda nada); sin un sonido propio de sintetizador (usa el de nota); la espiral se pierde un
poco cuando caen varias a la vez. Falta que el usuario lo revise.

### Arrendajo (Mordecai) — 2.ª pasada (06-12-2026)
Pedido por el usuario. `31-arrendajo.js`: en «¡Ooooh!» cada oleada lleva ahora la palabra «OOOOOOH!» gigante curvada
sobre su frente (la del medio en amarillo; se lee siempre de izquierda a derecha aunque grite hacia abajo) y **Rigby
aparece a su lado gritando con él**, como hacen siempre en la serie: cara de mapache con antifaz, orejas y la boca
abierta que vibra. Todo se dibuja con `Q.ardShout`/`Q.ardA`, así que lo ve también el invitado. Ficha: cola de tres
plumas azules con puntas blancas que se mueve y cresta de tres plumas más larga.
GIFs: `progreso/arrendajo/` (golpe y grito actualizados; carrito y pelota sin cambios). Sin cambios de daño.
Rendimiento: caso exigente (2 Mordecai, 80 mobs) 26,4 → 36,4 ms (+10 ms).

| Subapartado | Antes | Ahora |
|---|---|---|
| Ficha | 6,5 | 7,5 |
| «¡Ooooh!» (ulti) | 7 | 8,5 |
| Puñetazo, carrito, pelotazo | 7,5 | 7,5 (sin tocar) |

Puntos débiles: el puñetazo, el carrito y el pelotazo no se han tocado; con muchos mobs la palabra curvada se monta
sobre ellos; Rigby es solo una cara (sin cuerpo) y no aparece si el compañero real ya es Rigby; la ficha de Mordecai
sigue siendo muy sencilla. Falta que el usuario lo revise.

### Hatsune Miku — 2.ª pasada (06-12-2026)
Pedido por el usuario. Ficha nueva en `14-aspecto.js`: coletas larguísimas y anchas que ondean (más al andar), con
mechones y brillo, lazos negros con borde rosa, flequillo en puntas, raya del pelo, cascos con luz rosa, micro delante
de la boca y manguitos negros con borde turquesa. `57-miku.js`: el puerro giratorio ya no deja un abanico verde plano
(solo un barrido fino en la punta y tres copias del puerro que giran detrás); en el «Concierto holográfico» dos Mikus
holográficas (copias de su ficha, más grandes, con tinte turquesa, líneas de escaneo y aro del proyector) bailan por el
escenario mirando al centro y saltan con cada compás, y la rejilla de hexágonos está más apagada para que no domine.
GIFs: `progreso/miku/` (ataque, habilidad, segunda, ulti). Sin cambios de daño.
Rendimiento: caso exigente (2 Miku con concierto, 80 mobs) 26 → 43,1 ms (+17 ms; antes +13,4 ms).

| Subapartado | Antes | Ahora |
|---|---|---|
| Ficha | 6 | 8 |
| Rayo musical | 7,5 | 7,5 (sin tocar) |
| Puerro giratorio | 7 | 8 |
| Nota aguda (C) | 7,5 | 7,5 (sin tocar) |
| Concierto holográfico (ulti) | 7,5 | 8,5 |

Puntos débiles: el rayo y la nota aguda no se han tocado en esta pasada; las Mikus holográficas son su misma ficha
agrandada, no tienen poses de baile propias; con 80 mobs el escenario queda muy cargado (focos, público, hexágonos y
números); las coletas atraviesan a veces a los mobs pegados. Falta que el usuario lo revise.

### Hermano / Aoi Todo — módulo propio (06-12-2026)
Pedido por el usuario. Código: `js/93-todo.js` (prefijo `ao`), cargado antes de `15-online.js`. Ganchos: `09-evoluciones.js`
(la palmada y `swapWith` ya no ponen aros, partículas ni «¡PLAS!» genéricos: marcan `P.aoClapT/aoCX/aoCY` y
`P.aoSwapT/aoSX0/aoSY0`; la C «Intercambio» va a `aoDashSwap`; la evolución «Destello negro doble» usa el 黒閃 en vez de
aros planos), `08-personajes2.js` (fuera el «¡PLAS!» de cada salto de la ulti), `06-combate.js` (sin el texto
«¡DESTELLO OSCURO!» en cada golpe de la ulti: ya sale el 黒閃), `14-aspecto.js` (ficha nueva, `aoPunchFx` y capas
`drawAoGround`/`drawAoAir`). Todo sale de campos sincronizados (palmada, intercambio y `P.bestFriend`).
Ficha: moño con goma blanca y coleta que se mueve, mechones peinados, patillas, cejas gruesas, cicatriz clara con
puntos sobre el ojo, brazos más grandes con brillo.
GIFs: `progreso/hermano/` (punetazo, boogie-woogie, intercambio, mejor-amigo, mejor-amigo-pantalla). Sin cambios de daño.
Rendimiento: caso exigente (2 Todo, 80 mobs, ultis) 29,8 → 50,4 ms (+20,6 ms); antes del cambio ya era +14,5 ms por los
destellos oscuros encadenados de la ulti (grietas y rayos del 黒閃), así que esto añade unos 6 ms.

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Ficha | 6 | 8 |
| Puñetazo (aire comprimido delante del puño, estrella de impacto blanca, polvo y cascotes en lo que toca, temblor pequeño) | 3 | 7,5 |
| Palmada / Boogie Woogie (las manos se cierran y revientan en líneas de impacto, «¡PLAS!» en bocadillo, destello que se cierra donde estaba y se abre donde aparece, dos arcos dorados que se cruzan, silueta de Todo que se queda un instante, esquirlas) | 3 | 8,5 |
| Intercambio (C) (la misma palmada y los arcos entre el sitio de salida y el de llegada) | 3 | 8 |
| Mejor amigo (ulti) (líneas de manga hacia Todo, brillo, destellos; el hermano imaginario, Itadori con pelo rosa y capucha roja, pelea a su lado a ritmo de las palmadas con contorno dorado de «recuerdo»; viñeta dorada con destellos y pétalos en los bordes de la pantalla; cada salto con su palmada, arcos y 黒閃; al acabar el hermano se despide entre destellos) | 5 | 8,5 |

Puntos débiles: el puñetazo normal sigue siendo discreto (a propósito, para no cansar, pero le falta peso); en la ulti
hay mucho texto a la vez (nombre de la ulti, «¡¡HERMANO!!», 黒閃 y números de daño); el hermano imaginario es solo
visual (no pega de verdad) y con mobs pegados queda tapado a veces; el destello oscuro es el mismo que el del Boxeador
(en la serie es la misma técnica); la viñeta del recuerdo solo la ve quien hace la ulti. Nada llega a 9 aún: falta
que el usuario lo revise.

### Enten — módulo propio (06-12-2026)
Inspirado en Chihiro y su katana encantada Enten (Kagurabachi): pinceladas de tinta negra con filo de oro, peces dorados
y los nombres de las técnicas en kanji a pincel. Código: `js/92-enten.js` (prefijo `et`, porque `en` es del Ingeniero),
cargado antes de `15-online.js`. Ganchos: `14-aspecto.js` (el tajo de la katana va a `etSlashFx` en vez de la estela
genérica; el tajo de energía `swordbeam` de Enten va a `etBeamDraw`; capas `drawEtGround`/`drawEtAir`), `11-bucle.js`
(`etBeamHit`), `13-mapas.js` (la zona `mirrorfx` **no tenía dibujo: el reflejo del Espejo carmesí era invisible**; ahora
va a `etReflect`), `06-combate.js` y `07-ultis.js` (fuera los aros planos), `05-base.js` (fuera el aura genérica de
peces y rayitas rojas), `09-evoluciones.js` (la Ola llama a `etOlaFx`). El inicio y el fin del Pez dorado y del Espejo se
detectan con `Q.entenBoost` y `Q.mirror`, que llegan al invitado; los tajos, las balas y la zona del reflejo también.
GIFs: `progreso/enten/` (katana, pez-dorado, ola, espejo-carmesi, espejo-rotura). Sin cambios de daño ni recargas.
Rendimiento: caso exigente (2 Enten, 80 mobs) 25 → 30,7 ms (+5,7 ms).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Tajo de la katana (pincelada de tinta en media luna, filo de oro aditivo, borde blanco en la punta, brillo en el filo; corte dorado y gotas de tinta en cada mob que pilla; a veces salta un pez del filo) | 4 | 8,5 |
| Tajo de energía (media luna de tinta con filo de oro y estela, pez dorado nadando dentro, gotas de tinta que suelta; carmesí durante el Espejo) | 3 | 8 |
| Impacto del tajo de energía (corte fino que se abre con núcleo blanco, destello y salpicadura de tinta) | 3 | 8 |
| Pez dorado (6 peces saltan de la katana, onda dorada, «金魚»; 5 peces con cola de velo nadan alrededor con estela, ondas de agua bajo los pies, motas; escamas que paran el golpe; al acabar se deshacen en gotas) | 4 | 8,5 |
| Enten: Ola (C) (3 ondas en abanico, 4 peces que salen disparados, tinta, «波», y los 5 tajos con su pez) | 3 | 8,5 |
| Espejo carmesí (ulti) (destello, temblor, «鏡»; círculo de tinta carmesí con el tiempo que queda; 6 espejos de cristal que giran con un reflejo que los recorre; 2 peces carmesí; al acabar los espejos se rompen en trozos) | 3 | 8,5 |
| Golpe devuelto (antes invisible: destello en el espejo, tajo carmesí que viaja hasta el agresor y corte en cruz blanco y rojo) | 1 | 8 |

Puntos débiles: con muchos mobs pegados, el reflejo recorre muy poca distancia y el corte en cruz se pierde entre mobs
rojos; los peces del banco son pequeños a la escala del juego; las gotas de tinta de los impactos y las ondas de la Ola
solo salen en el anfitrión (los peces, los espejos, los kanjis y el reflejo sí en el invitado); no hay sonido propio (sigue `sword`/`magic`); la mejora
legendaria (tajos el doble de grandes) solo escala el dibujo. Nada llega a 9 aún: falta que el usuario lo revise.

### Speed Blaster — módulo propio (06-12-2026)
Código: `js/91-blaster.js` (prefijo `bz`; `sb` ya era de Sombra). Ganchos: `14-aspecto.js` (puñetazos y patada propios:
antes la patada era la pierna de kimono del Karateka), `08-personajes2.js` (remate, Blitz y Overdrive sin aros planos;
el final del Overdrive conserva su daño con `H.nova` pero sin sus aros). El Overdrive y el combo se detectan por
`overdrive` y `combo` (llegan al invitado).
GIFs: `progreso/blaster/` (combo, blitz, bala-combo, overdrive). Sin cambios de daño.
Rendimiento: caso exigente (2 Speed Blaster, 80 mobs) 25,4 → 36,1 ms (+10,7 ms).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Combo (puñetazos con estela y estrella eléctrica, patada giratoria en torbellino con rayo, remate con chispazos en abanico y onda; el color sube por tramos de combo) | 5 | 8 |
| Contador de combo encima del jugador (crece al subir, cambia de color a 25/50/100, barra del tiempo que le queda) | 3 | 8,5 |
| Blitz (zigzag de rayo de mob en mob, siluetas del corredor por el camino, estrella en cada golpe) | 4 | 8 |
| Overdrive (arranque con rayos, onda y «OVERDRIVE»; halo, chispazos, arcos que giran y estela de siluetas; final con anillo y rayos) | 4 | 8 |

Puntos débiles: la Bala de combo (C) sigue siendo la bola de plasma común; con el Overdrive no se ve el mundo más
lento (los mobs van al 30 %); el contador puede tapar los números de daño; las chispas y siluetas del Blitz son solo
del anfitrión.

### Tusk — módulo propio (06-12-2026)
Código: `js/90-tusk.js` (prefijo `tk`), con la **espiral áurea** como motivo común. Ganchos: `14-aspecto.js` (uñas propias
y capas), `13-mapas.js` (agujero `thole` propio), `11-bucle.js` (`tkNailHit`), `08-personajes2.js` (sin aros planos al
subir de acto, al saltar por el agujero ni en el ACT 4; fogonazos blancos más suaves). El acto nuevo y el ACT 4 se
detectan por el cambio de `act` e `inf4` (llegan al invitado).
GIFs: `progreso/tusk/` (acto1…acto4 con ataque y habilidad, rotacion-dorada, act4-rotacion-infinita). Sin cambios de daño.
Rendimiento: caso exigente (2 Tusk, 80 mobs, las dos ultis) 26,5 → 28,7 ms (+2,2 ms).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Uñas (peonza que gira con anillo de rotación, estela en hélice, halo; doradas con espiral áurea en el ACT 4; chispa en el dedo al disparar; taladro en espiral al dar) | 6 | 8,5 |
| Ráfaga de 10 uñas (habilidad) | 6 | 8 |
| Agujeros (pozo negro con tierra removida, borde irregular, espiral que gira dentro, estrellas alrededor, tierra que salta) | 6 | 8 |
| Salto por el agujero (ACT 3: espiral que se traga a Johnny y lo escupe, rastro rosa) | 4 | 8 |
| Subir de acto (espiral áurea que se abre y gira, estrellas) | 4 | 8,5 |
| Rotación dorada y ACT 4 (espirales doradas que giran a su alrededor, ráfaga de puños del espíritu con destellos, «ORA») | 5 | 8,5 |

Puntos débiles: los agujeros quedan debajo del mob que persiguen y se ven a medias; la uña dorada grande de la ulti
(actos 1-3) sale de la pantalla muy deprisa; los puños del ACT 4 son pequeños; falta el caballo galopando con polvo;
las chispas son solo del anfitrión.

### Omnichico — módulo propio (06-12-2026)
Código: `js/89-omni.js` (prefijo `om`). La transformación y el fin del reloj se detectan por el cambio de `alien` (llega
al invitado). Ganchos: `09-evoluciones.js` (sin el aro verde plano al transformarse; chispazos de Chispa; las supernovas
de Alien X sin aros planos), `07-ultis.js` (Alien X sin los 4 aros y con el fogonazo blanco a 0,2 en vez de 0,5),
`08-personajes2.js` (sin las partículas verdes al apagarse el reloj), `10-enemigos.js` (los láseres de Alien X estallan
en estrellas, sin aro), `11-bucle.js` (`omBulletHit`), `14-aspecto.js` (golpes de cada alien con `omSlashFx`, bola de
fuego de Llamarada, láseres de Circuito y Alien X, capas).
GIFs: `progreso/omni/` (un GIF por alien con su transformación y su ataque, y `alien-x.gif`). Sin cambios de daño.
Rendimiento: caso exigente (2 Omnichico en Alien X, 80 mobs) 25,3 → 36,1 ms (+10,8 ms; Rey Hielo +25 ms).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Transformación (destello verde, símbolo del reloj en el suelo, rayos, doble hélice de ADN que se cierra, motas del color del alien) | 4 | 8,5 |
| Fin del reloj (destello rojo y símbolo que parpadea con pitidos; el reloj del chico parpadea en rojo mientras recarga) | 3 | 8 |
| Presencia de cada alien (llamas de Llamarada, brillo de cristal de Diamante, estelas de Turbo al correr, estela fantasma de Espectro, pulso de Circuito, chispas de Chispa) | 4 | 7,5 |
| Golpes: Turbo (cortes de aire y siluetas), Cuatrobrazos (cuatro puños con guante, onda y cascotes), Espectro (zarcillos de sombra con ojo), Enredadera (liana con espinas, hojas y chasquido), Fiera (tres zarpazos), Minúsculo y el chico (puñetazo con estrella) | 5 | 8 |
| Disparos: bola de fuego de Llamarada (llamas que se mueven, chispas, estallido), láser verde de Circuito, rayo de Chispa con chispazos | 5 | 8 |
| Alien X (charco de espacio con estrellas y constelación bajo los pies, onda de espacio estrellado al llegar con el símbolo, supernovas con un trozo de espacio, rayos y estrellas, láseres cósmicos) | 4 | 8,5 |

Puntos débiles: son 10 aliens y no todos tienen el mismo cuidado (Diamante usa el cristal de Madeline; Enredadera,
Fiera y Minúsculo no tienen presencia propia); no hay animación de cambio de forma del cuerpo, solo el destello; el
destello tapa al alien un cuarto de segundo; los números de daño de Alien X tapan las supernovas; las chispas son solo
del anfitrión (destellos, símbolo, onda y supernovas sí se ven en el invitado).

### Vegeta — módulo propio (06-12-2026)
Código: `js/88-vegeta.js` (prefijo `vg`). Ganchos: `06-combate.js` (`vgBigBangCast` al lanzar el Big Bang),
`10-enemigos.js` (la explosión del Big Bang ya no pone el aro azul plano: marca sincronizada `vgBoom` con cúpula y
cráter), `11-bucle.js` (`vgKiHit`), `14-aspecto.js` (ki y Big Bang propios, `vgBeamFx` en Galick Ho y Final Flash, capas,
**pelo dorado de súper saiyan mientras carga y dispara el Final Flash**), `05-base.js` (sin el aura genérica en el azul:
la dibuja el módulo), `16-animaciones.js` (las manos brillan moradas en el Galick Ho) y `07-ultis.js` (el Final Flash
lleva `taper`: sale de las manos y se abre en cono; **solo dibujo**, antes un círculo blanco de 230 px tapaba a Vegeta).
GIFs: `progreso/vegeta/` (rafagas-ki, big-bang, galick-ho, final-flash, orgullo, ssj-azul). Sin cambios de daño.
Rendimiento: caso exigente (2 Vegeta, 80 mobs, dos Final Flash) 25,9 → 36,2 ms (+10,3 ms; Rey Hielo +25 ms).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Ráfagas de ki (bola dorada con cola de llama y núcleo blanco, arcos que giran, sale alternando las manos con destello en la palma, estallido con chispas y humo) | 5 | 8 |
| Big Bang Attack (destello y onda en la palma, esfera azul con corona que hierve, chispazos y estela; explosión: destello blanco, cúpula de luz con borde y rayos, onda de choque, anillo de humo, cascotes, polvo y cráter con grietas brillantes) | 5 | 9 |
| Galick Ho (C) (aura morada al cargar con energía que se junta en las manos, hebras en espiral, anillos que corren, punta que estalla, manos moradas) | 6 | 8,5 |
| Final Flash (pelo dorado, aura de llamas que crece al cargar, chispazos, el suelo se levanta, destello y onda al disparar, rayo en cono desde las manos con espiral y anillos, mobs que se deshacen en motas, rastro de chispas al acabar) | 6,5 | 9 |
| Orgullo saiyan (pasiva: con menos del 40 % de vida, aura dorada que tiembla con chispas rojizas) y súper saiyan azul (aura azul propia) | 3 | 8 |

Puntos débiles: con muchos mobs los números de daño del Final Flash tapan el rayo (es del sistema común); el ki sigue
siendo pequeño a la escala del juego; la pasiva no enseña la armadura rota del anime; el Galick Ho no tiene la pose
propia (usa la del Final Flash); el aura en la capa de suelo queda debajo de los mobs pegados; las chispas, motas y
cascotes solo salen en el anfitrión (cúpula, cráter, aura y rayos sí se ven en el invitado).

### Peacemaker — módulo propio (06-12-2026)
Código: `js/87-peacemaker.js` (prefijo `pm`), cargado antes de `15-online.js`. Ganchos: `06-combate.js` (el casco sónico
ya no pone 4 aros grises planos: llama a `pmBoom`), `07-ultis.js` (`pmEaglyCast`), `11-bucle.js` (`pmBulletHit` en
las trazadoras del Peacemaker), `14-aspecto.js` (trazadora propia y capas `drawPmGround`/`drawPmAir`).

**Cambio pedido por el usuario (06-12-2026): Sonic Boom en vez del láser.** El clic derecho se llama ahora «Sonic Boom»
y el casco avisa «ACTIVATE SONIC BOOM» en una pantallita bajo la ficha (letra a letra, luces roja y azul del casco) justo
antes del estampido. La C ya no es el «Láser del casco»: es «Sonic Boom a toda potencia», que se carga 0,45 s (aviso con
«MÁX.») y suelta el estampido en todas direcciones. Todo sale de campos sincronizados (`Q.anim` del gesto, `Q.pmCallT`,
`Q.pmBoomT/A/R/Arc`), así que el invitado lo ve igual. **Propuesta de equilibrio aplicada por el cambio:** la C hace
110 de daño (×daño del arma) a todos en 280 px y empuja 240; el láser hacía unos 45 cada 0,15 s durante 1,2 s en línea
recta. La recarga de la C sigue en 7 s y la del clic derecho no cambia. **Eagly antes era invisible** (la zona `eagly` no tenía dibujo): ahora es un águila calva
vista desde arriba que se dibuja a partir de la zona sincronizada (`x`, `y`, `tx`, `ty`), así que el invitado también la
ve. El fogonazo de la pistola se detecta con `P.lastShotT` (también llega al invitado).
GIFs: `progreso/peacemaker/` (pistola, sonic-boom, sonic-boom-maximo, eagly). Sin cambios de daño, recargas ni alcance
en el resto.
Rendimiento: caso exigente (2 Peacemaker, 80 mobs, las dos ultis) 25 → 30,1 ms (+5,1 ms; el Rey Hielo +25 ms).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Pistola (fogonazo en estrella de 4 puntas con halo dorado, humo, casquillo que salta y rebota, trazadora dorada con núcleo blanco, chispas al dar) | 5 | 8 |
| Sonic Boom (aviso «ACTIVATE SONIC BOOM» del casco, destello, 5 frentes de onda en cono con borde blanco que vibra, presión translúcida, nube de vapor del estampido pegada al casco, rayas de velocidad, polvo, onda y chispa en cada mob, «¡BOOM!») | 4 | 8,5 |
| Sonic Boom a toda potencia (C) (aviso con «MÁX.», casco que se carga con un aro que se cierra, 6 ondas en círculo completo, corona de vapor, 22 rayas de velocidad, «¡BOOOOM!», temblor fuerte) | — | 8,5 |
| Eagly (ulti) (águila calva con alas de primarias separadas, hileras de plumas, cabeza blanca, pico amarillo y cola blanca; entra en picado desde fuera de la pantalla, vuela en círculos con aleteo y estela, sombra en el suelo según la altura, picados con las alas plegadas y estela de aire, arañazo de 3 garras, destello, plumas marrones y blancas, chillidos «¡CRAAA!»; al final se va volando) | 1 (invisible) | 8,5 |

Puntos débiles: el águila, cuando pica a mobs pegados al jugador, lo tapa un momento; los picados son instantáneos en
la lógica (el daño llega al elegir el mob) y el dibujo tarda 0,2 s en llegar, así que el número de daño sale un poco
antes que las garras; la granada de la evolución sigue siendo la explosión genérica; el aviso del casco es texto, no
voz (no hay clip aprobado de «Activate sonic boom»); no hay sonido propio (sigue `boom`); falta un guiño a la canción o
al personaje en la pasiva; las chispas, plumas y casquillos solo salen en el anfitrión del online. Nada llega a 9 aún:
falta que el usuario lo revise.

### Forjadora — 2.ª pasada a fondo (06-12-2026)
Código: `js/43-forjadora.js` reescrito con un **motor de «luz sólida»** común (`glHL`/`glShape`): contorno que se dibuja,
relleno translúcido, brillo arriba a la izquierda, reflejo que recorre la forma, sombra en el suelo según la altura y
rotura en esquirlas (`glShatter` con RFX en el anfitrión y `glShards` repetibles para el online). Hilo de luz del anillo
a las construcciones grandes (`glTether`). Formas vistas desde arriba en `GLP`.
Ganchos: `09-evoluciones.js` (`forgeCreate`: `t0` de sierra/torreta, `carMax`, muro y burbuja con `gl`, tajos `style: 'glc'`
con `k` = hammer/sword/heal/cannon/chain/magnet; iconos en las cartas; jaula sin el aro plano), `14-aspecto.js` (tajos
`glc`, balas missile/ki/plasma de la Forjadora, torreta, sierra, coche, sin estelas amarillas, mantener para el menú,
marcas del martillo), `13-mapas.js` (muro y burbuja), `11-bucle.js` (impactos de misil, bala de cañón, disparo de torreta
y atropello), `07-ultis.js` (marcas `glHam` y `glHam2` con ángulo y origen), `css/estilo.css` (icono de las cartas).
**Sin cambios de daño, recargas ni alcance** (la espada y el martillo dibujan ya el alcance real con `reachMult`).
GIFs: `progreso/forjadora/` (punos, sierra, guante, cadenas, coche, jaula, martillo) y `objetos.png` (los 13 objetos).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Puños de luz (mano con nudillos, estela de cuadraditos, destello del anillo, impacto hacia atrás) | 7,5 | 8 |
| Sierra (crece, unida al anillo por un hilo con pulsos, estela de giro, chispas donde tritura, se rompe) | 3 | 9 |
| Misiles (cohetes de luz con estela de cuadraditos, explosión de luz) | 4 | 8,5 |
| Torreta (cae y aterriza con onda, trípode y cabeza de dos cañones que retroceden, fogonazo, sensor) | 2 | 8 |
| Martillo (martillo de luz que barre el arco real, estela, golpe con grietas de luz, se rompe) | 4 | 8,5 |
| Muro (ladrillos que suben del centro, cara con volumen, se deshacen hacia fuera; antes era ámbar) | 2 | 8 |
| Burbuja (cúpula con curvas, pulso, reflejo, símbolo, grietas según el daño, estalla) | 5 | 9 |
| Curación (cruz de luz que se mete en ella, anillo y cuadraditos que suben) | 2 | 7,5 |
| Coche (coche de luz con ruedas que giran, faros, rayas de velocidad, chispas al atropellar) | 3 | 8,5 |
| Espada gigante (espadón de luz, media luna de luz, se rompe) | 4 | 8,5 |
| Puño gigante (guante de boxeo de luz unido al anillo, golpe con temblor) | 4 | 9 |
| Cañón (cañón con ruedas que retrocede, fogonazo, bala de luz, explosión con grietas y símbolo) | 3 | 8,5 |
| Cadenas (cadenas de eslabones del anillo a cada mob y grilletes, se rompen al final; antes, un aro) | 1 | 9 |
| Imán (imán de herradura, líneas de campo, estelas de la experiencia) | 1 | 7,5 |
| Menú de objetos (icono de luz sólida en cada carta) | 4 | 9 |
| Mantener para abrir el menú (aro de luz con cuadraditos) | 4 | 7,5 |
| Jaula (C) (cúpula de barrotes con perspectiva que caen uno a uno, aros, gancho con el símbolo, se rompe) | 8 | 9 |
| Martillo gigante (ulti: juramento verso a verso, farol que recarga el anillo, martillo que se construye en el aire, sube, cae, tiñe la pantalla, sello del símbolo y lluvia de esquirlas) | 8,5 | 8,5 |
| Rendimiento | — | ulti: +5 ms en el pico con 11 mobs; caso exigente con el Rey Hielo, la Forjadora sube ~+4 ms (el Rey Hielo, +25) |

Puntos débiles (sinceros):
- **La ulti sigue por debajo del Rey Hielo**: es un golpe de 2,3 s, no una tormenta de 10 s. Tiene buen momento (farol,
  juramento, martillo, golpe) pero no la duración ni la cantidad de capas de la referencia. El farol es pequeño. Para
  subirla de verdad habría que cambiar la habilidad (p. ej. varios martillazos repartiendo el mismo daño): **propuesta,
  no aplicada**.
- El banner «¡MARTILLO GIGANTE!» genérico tapa parte del martillo cuando sube.
- Puños: siguen pequeños a la escala del juego; todos los golpes son iguales.
- Curación e Imán: correctos pero pequeños y sin un gran momento.
- Torreta: los disparos son rayitas pequeñas; la cabeza de lejos parece un ventilador.
- Muro: no reacciona cuando le dan las balas enemigas; de lejos parece una escalera.
- Online: lo que dura se dibuja a partir del estado sincronizado (balas, sierra, torreta, coche, muros, zonas, tajos y
  marcas), pero las chispas sueltas (RFX) solo salen en el anfitrión. No se ha podido probar con dos navegadores.

Comprobación final: desglose completo (sí) · 3 rondas o más con capturas reales (sí, 5) · todo ≥ 9 y aprobado por el
usuario (**no**: 12 de 18 subapartados por debajo de 9; pendiente de revisión) · comparado con la referencia (sí, la
ulti) · se ven mobs, jugador e interfaz (sí; el martillo en el aire es translúcido) · lo que se ve coincide con el daño
(sí) · fluido en el caso exigente y en móvil (sí) · lo demás sigue igual, Rey Hielo incluido (sí).

### Coloso (`coloso`, Gigante de Hierro) — 18-11-2026
Código: `js/44-coloso.js`. Ganchos: `14-aspecto.js` (`coPunchFx` en el tajo `punch`, `coEyesFx` en el rayo doble,
capas), `06-combate.js` (`coStompFx` en el pisotón).
GIFs: `progreso/coloso/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Puñetazos de hierro (chispas, onda, polvo, grietas) | 5 | 7,5 |
| Pisotón (onda, cráter, grietas, polvo, piedras, temblor) | 5 | 8 |
| Rayo de los ojos (C) (ojos y punta brillantes, suelo fundido, humo) | 6 | 7,5 |
| Máquina de guerra (placas que saltan, grietas rojas, anillos de puntería, retículas, ojos rojos) | 7 | 8 |

Puntos débiles: los rayos azules de las descargas de la ulti (ya existían) dominan la escena; la ficha no cambia de
forma al transformarse.

### Boxeador (`boxeador`, Itadori) — 18-11-2026
Código: `js/45-boxeador.js`. Ganchos: `14-aspecto.js` (`bxPunchFx` en el tajo `punch`; capas), `06-combate.js`
(`bxBlackFlashFx` en `blackFlash`, sustituye al aro plano), `09-evoluciones.js` (`bxDivergentFx`), `11-bucle.js`
(`bxCutHit`).
GIFs: `progreso/boxeador/` (ataque, habilidad = Destello oscuro, segunda = Puño divergente, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Puñetazos (golpe y energía maldita azul que llega tarde) | 5 | 7 |
| Destello oscuro (rayos negros con borde rojo, distorsión, «黒閃», pantalla oscura, grietas) | 6 | 8,5 |
| Puño divergente (C) (golpe y explosión azul con retraso, llamas azules) | 4 | 8 |
| Forma maldita (aura roja, llamas negras, marcas de Sukuna, cortes que marcan el suelo) | 5 | 7,5 |

Puntos débiles: las marcas de Sukuna son muy pequeñas a escala de ficha; los cortes de la forma maldita mantienen el
dibujo antiguo.

### Prodigio (`prodigio`, Deku) — 18-11-2026
Código: `js/46-prodigio.js`. Ganchos: `06-combate.js` (el Golpe al 100 % usaba el estilo `strum` de la Rockera y le
salían sus notas: ahora usa el estilo propio `deku`), `14-aspecto.js` (`drawDekuSlash`, capas), `09-evoluciones.js`
(`dkFlickFx`), `11-bucle.js` (`dkAirHit`). El golpe definitivo conserva su dibujo (`drawDekuSmash`) y se le añaden la
carga y el impacto.
GIFs: `progreso/prodigio/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Golpes de aire (presión, polvo empujado) y Full Cowl (rayos verdes alrededor) | 5 | 7,5 |
| Golpe al 100 % — «¡DETROIT SMASH!» (cono de presión, rayas de viento, escombros, brazo resentido) | 4 | 8 |
| Smash de aire (C) — «¡DELAWARE SMASH!» | 5 | 7 |
| Golpe definitivo (carga «ONE FOR ALL… 100 %» con rayos; «¡UNITED STATES OF SMASH!», polvo, escombros, grietas) | 7 | 8,5 |

Puntos débiles: las grietas rojas del brazo son pequeñas; las ondas de aire del ataque normal siguen con su dibujo.

### Lúcio (`ritmo`) — 18-11-2026
Código: `js/47-ritmo.js`. Ganchos: `14-aspecto.js` (bala `note` de Lúcio → bolita sónica propia en vez de las notas de
la Rockera; capas), `11-bucle.js` (`luHit`), `06-combate.js` (`luSwitchFx`), `09-evoluciones.js` (`luWallFx`),
`07-ultis.js` (`luBarrierFx`).
GIFs: `progreso/ritmo/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Ondas sónicas (bolitas con anillos que vibran) | 4 | 7 |
| Canción y cambio de canción (ecualizador que baila, notas ♪, disco que gira) | 5 | 7,5 |
| Pared de sonido (C) (ondas onduladas, polvo empujado, líneas de empujón) | 5 | 7,5 |
| Barrera de sonido (salto y golpe al suelo, grietas, escudo brillante con reflejo sobre cada jugador) | 6 | 8 |

Puntos débiles: la barrera aún no tiene el salto visible de Lúcio (solo un brillo); los aros antiguos de la ulti
siguen dominando la escena.

### Brigitte (`escudera`) — 18-11-2026
Código: `js/48-escudera.js`. Ganchos: `14-aspecto.js` (el tajo `blade` de Brigitte se dibuja como mangual con cadena;
bala `fist` de Brigitte → bola con cadena; capas), `11-bucle.js` (`brWhipHit`).
GIFs: `progreso/escudera/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Mangual (bola de pinchos con cadena que recorre el arco, chispas, cura de Inspiración con cruces) | 4 | 7,5 |
| Golpe de escudo (escudo grande por delante, polvo, ¡PAF!, estrellas al terminar) | 4 | 7,5 |
| Latigazo (C) (bola con cadena, golpe con chispas) | 3 | 7 |
| ¡Reagrupaos! (aura dorada, placas de armadura en el equipo, estandarte que ondea, chispas) | 4 | 7,5 |

Puntos débiles: el ataque es rápido y la bola casi no se aprecia; el estandarte es pequeño; falta el paquete de
reparación.

### Paragón (`paragon`, Superman) — 18-11-2026
Código: `js/49-paragon.js`. Ganchos: `14-aspecto.js` (`pgPunchFx` en el tajo `punch`, `pgHeatFx` en los dos rayos de
los ojos, capas), `07-ultis.js` (sin estela de bolas al volar), `13-mapas.js` y `09-evoluciones.js` (zona `pgfrost`
del soplido helado; en la grabación la C que salió fue «Aliento helado», que conserva su cono azul).
GIFs: `progreso/paragon/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Puñetazos (estampido de aire, polvo empujado) | 5 | 7 |
| Visión térmica (ojos rojos, dos surcos fundidos, chispas y humo en la punta) | 5 | 7,5 |
| Soplido / aliento helado (C) | 6 | 6,5 (sin cambios visibles) |
| Vuelo supersónico (sombra lejos en el suelo, capa roja al viento, estampidos, polvo al despegar y grietas al aterrizar) | 5 | 7,5 |

Puntos débiles: la C apenas ha cambiado; los aros blancos antiguos del vuelo siguen siendo planos; la ficha no se
eleva de verdad durante el vuelo.

### Broly (`broly`) — 18-11-2026
Código: `js/50-broly.js`. Ganchos: `14-aspecto.js` (`blPunchFx` en el tajo `punch`, `blBeamFx` tras el rayo de la
boca, capas). La embestida se detecta por `P.dash.charge`, la furia por `P.rage` y la ulti por `P.lssj`.
GIFs: `progreso/broly/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Puñetazos (chispas verdes, rocas, grietas que crecen con la furia) | 5 | 7,5 |
| Embestida (cometa de ki, surco verde, polvo; al llegar onda, grietas y rocas) | 5 | 8 |
| Rayo de la boca (C) (punta que estalla, rocas, polvo, suelo quemado) | 6 | 7,5 |
| Furia (pasiva: aura de llamas que crece con la barra) | 3 | 7,5 |
| Súper saiyan legendario (explosión de ki, grietas enormes, aura gigante con llamas y rayos, rocas que se levantan) | 5 | 8,5 |

Puntos débiles: la ficha no cambia de pelo ni de tamaño; la explosión inicial reutiliza los aros antiguos.

### Duo (`duo`, Duolingo) — 18-11-2026
Código: `js/51-duo.js`. Ganchos: `14-aspecto.js` (bala `lesson` → `drawDuoCard`, el grito `shock` verde → `dyYellFx`,
capas), `11-bucle.js` (`dyHit`), `13-mapas.js` (mobs aterrados por Duo → `drawDuoFear` en vez del azul de la
superpastilla), `06-combate.js` (quitados los tres textos sueltos del grito). Daños y tiempos sin tocar.
GIFs: `progreso/duo/` (ataque, habilidad, segunda, racha, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Tarjetas (básico): naipe blanco con canto verde que gira y enseña palabras (Hola, Bonjour, Ciao…) o el búho; al acertar, «✓» verde que salta, papelitos y aro | 4 | 7,5 |
| «¡Es hora de tu lección!»: 4 ondas de altavoz, notificaciones del móvil con globo rojo, «!» y campana que suena sobre cada mob aturdido | 3 | 8 |
| Notificación push (C): notificaciones con el búho y el «1» que late, estela roja, el móvil vibra al lanzarlas; al llegar, globo «+1» y campana | 3 | 7 |
| Racha (pasiva): llama naranja con el número que crece; a las 25/50… llama gigante con brasas y aro dorado; protector = cubo azul; al perderla, humo y corazón partido | 2 | 8 |
| Duo furioso (ulti): estallido rojo con plumas y notificaciones rojas, sombra gigante del búho con ojos rojos detrás de él, vena de enfado, picotazos; los mobs se ponen pálidos, tiemblan, sudan y muestran «!» | 3 | 8 |
| Rendimiento | — | +7 ms en el estallido de la ulti con 22 mobs (el Rey Hielo sube +30) |

Puntos débiles: la ficha de Duo no crece en la ulti; las palabras de la tarjeta son pequeñas a escala real; la C dura
poco en pantalla si el mob está cerca; los picotazos solo se ven en el anfitrión (el daño de contacto no se
sincroniza); las plumas siguen pasando por encima de la ficha de vez en cuando.

### Científico (`cientifico`, Rick) — 18-11-2026
Código: `js/52-cientifico.js`. Ganchos: `13-mapas.js` (zona `rift` → `drawRickPortal`), `14-aspecto.js` (bala `goo`
del Científico → `drawCkGoo`, capas), `11-bucle.js` (`ckGooHit`, `ckRocketHit`, y `ckWarp` cuando el portal manda
lejos a un mob). Daños, tiempos y mecánicas sin tocar.
GIFs: `progreso/cientifico/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Babas (básico): plasma lima que tiembla, gotea y deja estela; al chocar, salpicadura, gotas y charco que se seca | 4 | 7,5 |
| Portal (habilidad): el de la serie, borde líquido que ondula, interior en espiral hacia un centro blanco, gotas por el borde; se abre con rebote y se cierra encogiéndose; el mob entra girando y sale por un portal pequeño lejos | 4 | 8,5 |
| Cohetes de bolsillo (C): explosión de baba verde con charco grande | 4 | 6,5 |
| Dimensión verde (ulti): suelo que se oscurece, 7 brazos de remolino exterior, ondas que se encogen, escombros que caen en espiral, chispazos y «¡Wubba lubba dub dub!» | 4 | 8,5 |
| Rendimiento | — | sin subida medible con 40 mobs (dentro del ruido) |

Puntos débiles: los cohetes siguen con el dibujo genérico de misil (solo cambia la explosión); al cerrarse la
dimensión los mobs se quedan amontonados sin efecto de «escupirlos»; el mob absorbido es una elipse de su color, no
su silueta; los escombros son rectángulos simples.

### Minero (`minero`, Steve) — 18-11-2026
Código: `js/53-minero.js`. Ganchos: `14-aspecto.js` (barrido del pico `mnSwingFx`, rastro de crítico de la flecha,
capas), `13-mapas.js` (grietas por fases `mnCracks`, TNT de la ulti `drawMcTnt`; la TNT de Remolino, con contador,
no cambia), `09-evoluciones.js` (`mnPlace` al poner bloque, `mnTierFx` al mejorar el pico), `10-enemigos.js`
(`mnXp`), `11-bucle.js` (`mnBlockBreak`, `mnBoom`), `07-ultis.js` (`mnFortFx`). Daños y mecánicas sin tocar.
GIFs: `progreso/minero/` (ataque, habilidad, romper, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Pico (básico): barrido de píxeles blancos, chispas de crítico, trozos cúbicos del mob; con pico de diamante o netherita, brillo de encantamiento | 5 | 8 |
| Construir: el bloque aparece con un marco blanco, polvo y cubitos | 5 | 7,5 |
| Bloques dañados y rotos: grietas de píxeles en 5 fases; al romperse, lluvia de cubos del material | 4 | 8 |
| Experiencia y pico nuevo: orbes verde-amarillos que vuelan hacia él; aviso «¡Logro conseguido! Pico de …» | 3 | 8 |
| Arco (C): rastro de crítico | 4 | 6,5 |
| Fortaleza y TNT (ulti): onda al levantar el muro; TNT que salta, echa humo y parpadea en blanco; explosión de humo cúbico, trozos y cráter | 5 | 8 |

Puntos débiles: la flecha sigue con el dibujo genérico; el barrido no sigue al pico, es un arco fijo; la fortaleza
aparece entera de golpe (solo el marco va en cadena); las partículas cúbicas se ven poco sobre suelo gris.

### Claude (`claude`) — 18-11-2026
Código: `js/54-claude.js`. Ganchos: `14-aspecto.js` (bala `spark` → `drawClSpark`, capas), `11-bucle.js` (`clHit`),
`09-evoluciones.js` (`clToolFx` en vez del texto «🔧 …», `clPlanFx` en la C; quitado el texto «Plan listo» que se
solapaba). Daños, tiempos y mecánicas sin tocar.
GIFs: `progreso/claude/` (ataque, busqueda, codigo, editar, artefacto, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Chispas (básico): asterisco del logo con brillo y estela de puntitos; al chocar, el asterisco florece sobre el mob | 5 | 7,5 |
| Búsqueda web: tarjeta crema con icono, onda y barrido de radar | 4 | 7,5 |
| Ejecutar código: tarjeta de terminal y símbolos de código ({ }, </>, =>…) que vuelan a cada objetivo | 3 | 7 |
| Editar: ventana de diff («- daño» tachado, «+ curado» que entra), onda de cura y «+» verdes sobre los aliados | 3 | 8 |
| Crear artefacto: ventana que se monta pieza a pieza sobre la torreta | 3 | 7 |
| Modo plan (C): lista «Plan» con tareas que se van marcando | 2 | 7,5 |
| Pensamiento extendido (ulti): mandala del asterisco que gira en el suelo, onda de cura cada medio segundo, encabezado «Pensando…» como en la app, pensamientos que suben y asteriscos sobre los aliados potenciados | 3 | 8 |
| Rendimiento | — | +3 ms con la ulti y 10 mobs |

Puntos débiles: los rayos de «Ejecutar código» siguen siendo los genéricos azules (no pegan con la paleta); la torreta
del artefacto es la del Ingeniero; las tarjetas tienen texto pequeño a escala de móvil; la ulti no tiene un momento de
«estallido» final fuerte.

### ChatGPT (`chatgpt`) — 18-11-2026
Código: `js/55-chatgpt.js`. Ganchos: `14-aspecto.js` (bala `plasma` de ChatGPT → `drawGptTok`, capas), `11-bucle.js`
(`gtHit`), `06-combate.js` (`gtHalluFx`), `09-evoluciones.js` (C: la imagen se genera y la explosión llega a los 0,45 s,
justo cuando estalla el lienzo; mismo daño y radio; quitados los aros genéricos del modo voz).
GIFs: `progreso/chatgpt/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Ráfagas (básico): «tokens» (la, de, ¡Claro!…) en chips oscuros con borde verde y estela; al chocar, cursor «▍» que parpadea y chispitas | 4 | 7,5 |
| Alucinación: al aparecer, interferencias y «?»; mientras duran, colores separados, franjas desplazadas y el aviso «Puede cometer errores»; al acabarse se deshacen en píxeles | 3 | 7,5 |
| Generar imagen (C): lienzo que se genera de arriba abajo con barra y «Creando imagen…», y estalla en teselas de colores | 3 | 8 |
| Modo voz (ulti): esfera azul y blanca que respira y late con cada golpe de voz, ecualizador de 40 barras alrededor, ondas con forma de onda de sonido y alcance marcado | 3 | 8 |
| Rendimiento | — | sin subida medible con 12 mobs |

Puntos débiles: con 7 disparos por segundo los chips de texto se amontonan delante del mob; las alucinaciones siguen
siendo copias exactas por debajo del efecto; la esfera tapa en parte la ficha durante el modo voz.

### Kai (`kai`, Ninjago) — 19-11-2026
Código: `js/56-ninjago.js` (módulo común de los cuatro ninjas). Ganchos: `14-aspecto.js` (el Spinjitzu de los cuatro
pasa a `drawSpinjitzu`; tajo `blade` de Kai → `kaSlashFx`; capas), `13-mapas.js` (zona `trail` → `drawKaiTrail`),
`06-combate.js` (`kaDashFx`). Daños, tiempos y mecánicas sin tocar.
GIFs: `progreso/kai/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Espada de fuego (básico): llamas que siguen el arco del tajo; al golpear, llamarada, brasas y chispas | 5 | 7,5 |
| Estela de fuego: destello y brasas al salir; el rastro es suelo quemado con lenguas de fuego que bailan y se apagan | 3 | 8 |
| Bola de fuego (C): sin cambios propios (la bola es la compartida) | 5 | 5 |
| Spinjitzu de fuego (ulti): tornado de 7 bandas rojas, amarillas y doradas alrededor de un núcleo blanco, alcance marcado en el suelo, llamas y brasas por toda la zona de daño, suelo chamuscado, hilos dorados; al acabar se deshace con un soplo | 4 | 8 |
| Rendimiento | — | +2 ms con la ulti y 12 mobs |

El tornado es común: Zane, Jay y Cole ya lo usan con sus colores (sus detalles de elemento llegan en sus apartados).
Puntos débiles: la bola de fuego (C) sigue siendo la genérica; el tornado visto desde arriba se parece a un disco;
las quemaduras de los mobs son las del sistema compartido.

### Zane (`zane`, Ninjago) — 19-11-2026
Código: `js/56-ninjago.js` (sección de Zane). Ganchos: `14-aspecto.js` (bala `ice` de Zane → `drawZnShuriken`; la de
Escarcha y el Rey Hielo no cambia), `11-bucle.js` (`znHit`), `06-combate.js` (`znRainFx`). Efectos propios, sin usar
el motor de hielo del Rey Hielo. Daños y mecánicas sin tocar.
GIFs: `progreso/zane/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Shurikens (básico): estrella de 4 puntas de hielo que gira, con brillo y estela de nieve; al clavarse, copo que se abre, cristalitos que saltan y chispas | 4 | 7,5 |
| Lluvia de shurikens: estallido de escarcha y un copo gigante de helechos de hielo que queda en el suelo | 3 | 8 |
| Shuriken gigante (C): el mismo shuriken a lo grande con mucha nieve | 3 | 7 |
| Spinjitzu de hielo (ulti): tornado blanco y celeste con ventisca que gira alrededor, copos que se abren y escarcha en el suelo | 4 | 7,5 |

Puntos débiles: el tornado de hielo es casi blanco y se distingue poco del suelo claro; la C no tiene impacto propio
al atravesar; el enfriamiento de los mobs es el del sistema compartido.

### Jay (`jay`, Ninjago) — 19-11-2026
Código: `js/56-ninjago.js` (sección de Jay). Sus rayos ya no caen del cielo (era un efecto de vista lateral): salen de
Jay y saltan de mob en mob. `jyStrike` hace exactamente el mismo daño y área que `lightningAt` (120 de radio,
base × 1,5) y `jyChain` elige los mismos objetivos que `H.bolts`. Ganchos: `06-combate.js` (habilidad),
`09-evoluciones.js` (C y rayos del Spinjitzu), `10-enemigos.js` (rayo al golpear, solo Jay), `14-aspecto.js`
(`jySwingFx` en los nunchakus).
GIFs: `progreso/jay/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Nunchakus (básico): chispazos que recorren el arco, chispas amarillas y mob chisporroteando; el rayo al golpear sale de Jay | 5 | 7,5 |
| Nunchakus del rayo: rayo en cadena de tres capas (halo azul, cuerpo, filo blanco) con ramitas amarillas, destello y onda en cada mob, suelo chamuscado | 4 | 8,5 |
| Rayo en cadena (C): igual, a 8 mobs | 4 | 8 |
| Spinjitzu del rayo (ulti): tornado azul y amarillo con chispazos que salen hacia fuera; los rayos de daño salen del tornado | 4 | 7,5 |

Puntos débiles: en el Spinjitzu los chispazos son pequeños comparados con el área de daño; los aros de impacto se
amontonan si hay muchos mobs juntos; el sonido es el «zap» de siempre.

### Cole (`cole`, Ninjago) — 19-11-2026
Código: `js/56-ninjago.js` (sección de Cole). Ganchos: `14-aspecto.js` (`cnPunchFx` en el puñetazo), `06-combate.js`
(`cnQuakeFx` en vez del aro gris). Daños y mecánicas sin tocar.
GIFs: `progreso/cole/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Martillo de tierra (básico): trozos de roca, polvo hacia delante, grieta corta en el suelo y temblor | 4 | 7,5 |
| Terremoto: suelo rajado en estrella (con grietas ámbar dentro), 3 ondas de polvo, losas que saltan en orden desde el centro, nube de polvo y rocas | 4 | 8,5 |
| Roca lanzada (C): sin cambios propios (la roca es la compartida) | 5 | 5 |
| Spinjitzu de tierra (ulti): tornado marrón y piedra con núcleo ámbar, rocas que orbitan, polvo en remolino y grietas | 4 | 7,5 |

Puntos débiles: la roca de la C no tiene efecto propio al romperse; el polvo del terremoto tapa un momento a los mobs
del centro; las rocas que orbitan son pequeñas.

### Hatsune Miku (`miku`) — 19-11-2026
Código: `js/57-miku.js`. Ganchos: `14-aspecto.js` (capas), `06-combate.js` (puerro: mismo daño que `H.nova` pero sin
los aros genéricos), `09-evoluciones.js` (`muHighFx` en la C). Antes la ulti y el puerro no tenían dibujo propio
(solo el cartel y dos aros). Daños y mecánicas sin tocar.
GIFs: `progreso/miku/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Rayo musical (básico): el de antes (ondas turquesa y rosa con notas) + notas y chispas donde termina | 7 | 7,5 |
| Puerro giratorio: el puerro de verdad (tallo blanco, hojas verdes) da dos vueltas con estela verde, hojas que salen volando, estrellitas en los mobs aturdidos y notas | 3 | 8 |
| Nota aguda (C): clave de sol que salta y ondas agudas | 5 | 7 |
| Concierto holográfico (ulti): escenario con suelo de LED hexagonal que se ilumina en onda con cada compás, 4 focos que barren, borde de neón, público con barras de luz que se mueven al ritmo, dos pantallas holográficas con su silueta y líneas de escaneo, holograma sobre Miku y notas | 1 | 8,5 |
| Rendimiento | — | sin subida medible con 12 mobs (las baldosas apagadas se dibujan de una vez) |

Puntos débiles: el escenario oscurece un poco el suelo del mapa durante 10 s; las pantallas holográficas son pequeñas;
el rayo musical apenas ha cambiado.

### Espartano (`espartano`, Kratos) — 19-11-2026
Código: `js/58-espartano.js`. Ganchos: `09-evoluciones.js` (`spStickFx` al clavarse el hacha), `08-personajes2.js`
(quitado el texto «¡Hacha!»: la atrapada se dibuja), `07-ultis.js` (quitado el aro naranja: rugido propio),
`14-aspecto.js` (`spSwingFx`, capas). Las Espadas del caos (`drawChaosSwing`) ya estaban bien y no se tocan. Daños y
mecánicas sin tocar.
GIFs: `progreso/espartano/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Hachazo (básico): chispas de escarcha, brillo azul y vaho en los mobs | 5 | 7 |
| Lanzar el hacha: estela de escarcha mientras vuela; al clavarse, estallido de hielo con 7 púas que salen del suelo, cristales y escarcha que se queda | 3 | 8 |
| Llamar el hacha: se arranca del suelo, vuelve girando con arcos de movimiento y chispas; al atraparla, destello y rayas de impacto | 3 | 8 |
| Espadas del caos (C): las de antes (espadas con cadena y fuego) | 7 | 7 |
| Furia espartana (ulti): rugido con onda roja, grietas ardientes, brasas y destello; mientras dura, aura roja con llamas alrededor y el tatuaje encendido; las espadas de la furia son las de antes | 4 | 8 |

Puntos débiles: el hacha clavada es pequeña a escala real; las llamas del aura tapan un poco a los mobs muy pegados;
la C no ha cambiado.

### Dio (`dio`, JoJo) — 23-11-2026
Código: `js/59-dio.js`. Ganchos: `14-aspecto.js` (puñetazo → `diPunchFx`, cuchillo de Dio → `drawDiKnife`, capas y
`diTimeTop` justo después del filtro gris del tiempo parado), `13-mapas.js` (zona `zawave` → `drawZaWave`),
`11-bucle.js` (`diKnifeHit`), `06-combate.js` (`diKnivesFx`), `09-evoluciones.js` (¡WRYYY!: mismo daño y
aturdimiento que `H.nova`, sin los aros genéricos), `07-ultis.js` (la apisonadora es una zona `roadroller` que cae
en 0,5 s; la explosión llega a la vez que antes y con el mismo daño). Daños y tiempos sin tocar.
GIFs: `progreso/dio/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| ¡MUDA MUDA! (básico): El Mundo aparece al lado de Dio mientras pega, puños dorados con imágenes residuales, estallidos blancos, «無駄» que salta cada pocos golpes y la vida robada vuela hacia Dio | 4 | 8 |
| Cuchillos: cuchillos grandes con mango y guarda dorada, estela y destello en el filo; con el tiempo parado se quedan quietos en el aire | 3 | 7,5 |
| ¡WRYYY! (C): grito grande que tiembla, onda dorada y roja, grietas y «ゴゴゴ» amenazante | 3 | 8 |
| ¡ZA WARUDO! (ulti): esfera que invierte los colores y se cierra; el mundo queda gris pero Dio y El Mundo siguen en color; reloj parado sobre Dio con la cuenta, «ゴ» flotando y, al volver, una onda dorada | 5 | 8,5 |
| La apisonadora: cae del cielo con la sombra creciendo y el alcance marcado, aplasta con destello, ondas, rocas, polvo y «ドォン», y Dio la remata con «無駄» | 2 | 8,5 |
| Rendimiento | — | sin subida medible con 14 mobs |

Puntos débiles: El Mundo se pone al lado de Dio y en ataques seguidos tapa un poco su ficha; las letras japonesas
dependen de que el navegador tenga una fuente japonesa; el texto pequeño «¡WRYYY!» de la evolución se monta con el
grande.

### El Lich (`lich`) — rehecho a petición del usuario, 23-11-2026
Pedido: mejorar el básico, la apariencia (como las fotos de la serie), cambiar la C por algo característico y la ulti
por la Bomba del Champiñón (de la que salió el Lich).
Código: `14-aspecto.js` (ficha nueva y calavera dentro de la bola de fuego), `30-lich.js` (`lichCaed`, `lichBomb`,
`drawLichBomb`, cráter), `07-ultis.js`, `09-evoluciones.js`, `02-personajes.js` y `03-mejoras.js` (textos).
GIFs: `progreso/lich/` (ataque, segunda, ulti) y `progreso/lich/ficha.png`.

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Aspecto: capucha verde con corona dentada, calavera con cuencas negras y pupilas verdes, dientes y barba, cuernos de carnero en espiral crema con franjas, capa harapienta que ondea y manos de hueso con fuego verde | 4 | 8 |
| Fuego verde (básico): la bola lleva una calavera que grita dentro | 7 | 7,5 |
| C nueva, «Caed»: los mobs a 300 caen de rodillas (calavera gigante con cuernos detrás del Lich, columnas de fuego bajo cada mob, almas que vuelan a él, calavera sobre cada aturdido) | — | 8,5 |
| Ulti nueva, la Bomba del Champiñón: aviso de alcance y sombra, la bomba con aletas cae, destello blanco, ondas, grietas, cráter, y un hongo verde con la columna, el anillo de condensación y caras que gritan | — | 8,5 |

Cambios de mecánica pedidos por el usuario:
- **Ulti**: antes «Caed» a todos los de la pantalla; ahora la bomba cae donde apuntas (1 s) con el mismo daño en un
  radio de 420. La legendaria «El fin de toda vida» ahora dice que la bomba quita la mitad.
- **C**: antes «Mirada del Lich» (rayo); ahora «Caed» en un radio de 300: 60 de daño, 1,5 s aturdidos, cura 2 por mob
  (máx. 20 % de la vida). Recarga igual (7 s). **Propuesta de equilibrio**: revisar si 60 de daño es mucho o poco.
Puntos débiles: el hongo tapa un poco a los mobs del centro durante los primeros 2 s; la ficha es pequeña y los
cuernos se leen mejor de lado que de frente; las letras «C A E D» salen dos veces (cartel y texto).

**Segunda pasada al nivel del Rey Hielo (23-11-2026, pedida por el usuario):**
| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Fuego verde (básico): al impactar, lenguas de fuego verde que suben, destello blanco, suelo chamuscado que late y el mob sigue ardiendo en verde mientras dura la quemadura | 7,5 | 8,5 |
| Pozo de poder: se abre un abismo negro verdoso con remolino hacia dentro, muro de llamas en el borde, almas que suben y manos de hueso que salen, cierran los dedos y se hunden | 6,5 | 9 |
| Caed (C): las letras C·A·E·D caen una a una y golpean (temblor en cada una), además de la calavera gigante, columnas de fuego y almas | 8,5 | 9 |
| Bomba del Champiñón (ulti): onda que cruza la pantalla, el mundo se oscurece, relámpagos dentro del hongo, ceniza y brasas que caen y la silueta del Lich con cuernos y ojos verdes alzándose delante de la columna | 8,5 | 9 |
| Pasiva visible: el alma de cada mob que muere cerca vuela hasta el Lich | — | 8,5 |
| Rendimiento | — | pico +12 ms con 16 mobs al caer la bomba (el Rey Hielo sube +30); probado en móvil con efectos en «bajo» |

Puntos débiles: el abismo del pozo tapa el suelo del mapa; la silueta del Lich es negra plana (sin volumen); con
muchos mobs muertos a la vez las almas se amontonan sobre el Lich.

**Revisión del usuario (23-11-2026): la calavera de la C y la sombra del hongo eran horribles.** Las dos se cambian por
`lcApparition`: la cara del Lich de frente como en la serie (capucha verde con corona dentada, cuernos de carnero
crema con franjas, calavera con cuencas negras y pupilas verdes encendidas, boca abierta que se mueve con dientes y
barba). En la C se alza detrás del Lich; en la bomba sale de la copa del hongo (el Lich nace de la bomba). El pozo ahora
también se cierra al acabar. Notas propias: C 9, bomba 9. Puntos débiles: la capucha es algo cuadrada; los cuernos de la
aparición son pequeños comparados con la foto.

**Revisión del usuario: «las calaveras son feísimas» y fuera el vórtice del pozo.** Quitadas la cara/calavera de la C y de
la bomba y las calaveritas sobre los mobs aturdidos; el pozo es solo fuego (lenguas verdes por dentro y muro de llamas
en el borde), sin abismo, remolino, manos ni almas. Límite reconocido: con dibujo por código no se consigue una
cara del Lich con la calidad de la serie; se plantea usar imágenes (ver conversación del 23-11-2026).

### Doraemon (`doraemon`) — personaje nuevo, 23-11-2026
Legendario, Apoyo (precio 7200). Kit aprobado por el usuario. Código: `js/60-doraemon.js` y datos en `02-personajes`,
`03-mejoras` (3 mejoras y legendaria «Bolsillo sin fondo»), `04-estado` (precio, rol, invulnerable en el gorrocóptero),
`06-combate`, `07-ultis`, `08-personajes2` (velocidad volando), `09-evoluciones` (C Gorrocóptero, evolución «Puerta de
ida y vuelta», tick del bolsillo), `14-aspecto` (ficha, bala `airshot`, capas), `16-animaciones`, `01-nucleo` (sonido).
GIFs: `progreso/doraemon/` (ataque, habilidad, segunda, ulti y ficha.png).

| Subapartado | Nota (propia) |
|---|---|
| Ficha: cabeza azul, cara blanca, ojos, nariz roja, bigotes, collar rojo con cascabel y cañón de aire en la mano | 7,5 |
| Cañón de aire (básico): anillos de aire que avanzan, fogonazo al salir; al golpear, onda, rayitas de viento y polvo | 7,5 |
| Puerta mágica: puerta rosa que aparece con rebote y chispas, se abre con luz blanca; Doraemon sale por la otra y los mobs de alrededor salen despedidos | 8 |
| Gorrocóptero (C): hélice amarilla girando sobre la cabeza, sombra separada en el suelo, viento hacia abajo | 7 |
| Bolsillo mágico (ulti): el bolsillo brilla y cada 1,2 s saca un invento en alto con rayos y su nombre: linterna reductora (cono de luz, aturde), cañón de aire gigante (ondas en abanico, empuja), dorayakis (vuelan a los aliados y curan) | 7,5 |

Números puestos por mí (no había antes): vida 130, daño 16, 2,4 disparos/s; puerta 35 de daño en 130, recarga 7 s;
gorrocóptero 2 s, recarga 6 s; ulti 8 s con linterna 45, cañón 60 y dorayakis 12 % de vida. **Propuesta**: revisarlos jugando.
Puntos débiles: la ulti es una sucesión de efectos medianos, sin un gran momento final; la linterna no encoge de verdad
a los mobs (solo flechitas); el gorrocóptero no levanta la ficha.

**Revisión del usuario (23-11-2026): «una mierda»; rehecho:**
- Ficha redibujada mirando a Doraemon de frente y pasándolo a vista cenital (frente detrás, barbilla delante): cara
  blanca grande, ojos ovalados juntos con pupilas al centro, nariz roja con brillo, raya y sonrisa, 3 bigotes por lado
  en las mejillas, collar rojo bajo la barbilla con el cascabel dorado, manos blancas y barriga asomando.
- 8 inventos (`DR_GADGETS`): linterna reductora, cañón de aire gigante, dorayakis, abanico del viento (ráfaga con
  hojas que empuja), linterna amplificadora (Doraemon gigante translúcido y +50 % de daño 4 s), pañuelo del tiempo
  (cae ondeando sobre un grupo: daño, frenado y relojitos), ¡¡un ratón!! (Doraemon se asusta: grito que aturde) y el
  gorrocóptero. Cada uno sale con el gesto del anime: en alto, rayos, destello y su nombre.
- **C = invento al azar** (sin repetir el anterior). **Ulti**: un invento al azar cada 0,9 s durante 8 s y al final
  «¡Bolsillo vaciado!»: todos los inventos salen volando, destello y onda de aire gigante (80 de daño en 320).
GIFs: `progreso/doraemon/` (ataque, inventos, ulti, ficha.png). Notas propias: ficha 8, inventos 8, ulti 8,5.
Puntos débiles: los nombres de los inventos se pisan si salen muy seguidos; la linterna amplificadora no agranda la
ficha de verdad (es un doble translúcido); números nuevos sin probar jugando (propuesta de revisión).

## Apoyos (pedido el 24-11-2026: «mejora todos los personajes de apoyo»)
Ya hechos antes: Forjadora, Cazaespectros, Rockera, Embaucador, Lúcio, Brigitte, Claude, Miku, Doraemon. Brigitte: ahora
al pegar se ve el área (300) donde cura «Inspiración». Lista que falta, en orden:
1. [x] Chef  2. [x] Gema  3. [x] Jardinero  4. [x] Hechicero  5. [x] Ángel  6. [x] Médico  7. [x] Ingeniero  8. [x] Mechamaru

### Chef (`chef`) — 24-11-2026
Código: `js/61-chef.js`. Ganchos: `14-aspecto.js` (cuchillo del Chef, sartén `pan`, capas), `11-bucle.js`
(`cfKnifeHit`), `09-evoluciones.js` (tarta: vuela 0,32 s y el daño llega al caer, mismo daño), `13-mapas.js` (zona de
nata `fx: 'cream'`). Antes el plato y la mesa del banquete no se dibujaban.
GIFs: `progreso/chef/` (ataque, habilidad, segunda, ulti).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Cuchillos (básico): cuchillo de cocina ancho con mango remachado y filo brillante; al clavar, tajo blanco y chispas | 4 | 7,5 |
| Sartenazo: la sartén barre con estela, «¡CLANG!» de cómic, estrellitas sobre los aturdidos, vapor y un aro de olor hasta donde cura, comida que vuela a los aliados | 3 | 8 |
| Plato al compañero (pasiva): plato con campana que vuela en arco y humea al llegar | 1 | 7,5 |
| Tarta voladora (C): tarta con guinda en arco, salpicadura de nata y mancha de nata en el suelo | 3 | 8 |
| Gran banquete (ulti): mantel de cuadros que se despliega, fuentes con comida, plato fuerte, vapor y comida volando a los aliados | 2 | 8 |

Puntos débiles: el mantel tapa un poco el suelo durante 6 s; la comida es pequeña a escala real.

### Gema (`gema`, Steven Universe) — 24-11-2026
Código: `js/62-gema.js`. Ganchos: `14-aspecto.js` (bala `pshield`, escudo en el brazo, burbuja `P.pbub`, capas),
`13-mapas.js` (zona `bubble` rosa), `11-bucle.js` (impacto `gmShieldHit` y atrapar el escudo `gmCatch`),
`09-evoluciones.js` (C «Curación mágica»: mismo curado, ahora con efecto). Sin cambios de daño ni tiempos.
GIFs: `progreso/gema/` (ataque, habilidad, segunda, ulti, ulti-entrada, ulti-estallido). Rendimiento: 2 ultis + 80
mobs suben ~2 ms (Rey Hielo en la misma prueba: ~60 ms).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Escudo (básico): escudo de Rose con la rosa en relieve, gira con estela y pétalos; impacto con estrella rosa y chispas; al volver, destello en la mano (que queda vacía mientras vuela) | 4 | 8 |
| Burbuja (habilidad): nace de la gema con destello, entra elástica, película irisada con brillos, se abolla y brilla donde empuja a los mobs, parpadea al acabarse y estalla con «¡POP!» y gotas | 3 | 8,5 |
| Curación mágica (C): destellos que se meten en Gema, brillo verde y rosa, corazones, cruces de curación y rosas que brotan alrededor | 1 | 8 |
| Burbuja gigante (ulti): sale de Gema con destello y onda, se bambolea como gelatina, estrella amarilla de la camiseta en el suelo, pétalos flotando, pulso de curación, cruces sobre los aliados de dentro, se abolla con los mobs, parpadea y estalla en grande | 2 | 8,5 |
| Pasiva (cura dentro de la burbuja gigante) | 1 | 7,5 (pulso y cruces) |

Puntos débiles: las grietas al dañar la burbuja gigante son las genéricas (blancas y rectas); las rosas de la C se
ven pequeñas a escala de juego; la evolución «Fusión» (Stevonnie) sigue siendo un texto y un aumento sin dibujo
propio; los efectos que se lanzan al pulsar (pétalos, C) solo los ve el anfitrión en el online.

### Jardinero (`jardinero`, estilo Pikmin) — 24-11-2026
Código: `js/63-jardinero.js`. Ganchos: `14-aspecto.js` (bala `sprout`, brotes en el suelo y en órbita, capas),
`13-mapas.js` (charco `puddle` y seta `fx: 'shroom'`), `11-bucle.js` (`jdHit`), `06-combate.js` (silbato),
`07-ultis.js` (nave), `09-evoluciones.js` (seta y fantasmita al morir). Sin cambios de daño ni tiempos.
GIFs: `progreso/jardinero/`. Rendimiento: 2 ultis + 80 mobs suben ~10 ms en el pico (Rey Hielo ~60).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Brotes (básico): bichito de su tipo con rasgo propio (nariz, aletas, orejas, piedra, bigotes, alas…), vuela en arco girando con sombra y hojitas; impacto distinto por tipo (llamas, salpicadura, chispas, piedras, nube, «¡PUM!», esquirlas, plumas) | 3 | 8 |
| Silbato (habilidad): aro punteado amarillo que se abre hasta donde llegan los brotes, notas | 3 | 7,5 |
| Seta venenosa (C): seta morada con motas que sale con rebote, onda y esporas; nube que se extiende hasta el borde marcado | 2 | 7,5 |
| Ejército de brotes (ulti): nave cebolla que baja con su luz, brotes que salen de la tierra, andan con patitas, se lanzan al atacar, pasan de hoja a capullo y flor; fantasmita que sube al morir | 3 | 8 |
| Charco de veneno (estado): charco irregular con brillo y burbujas que revientan | 2 | 7,5 |

Puntos débiles: a escala de juego los rasgos de cada tipo se distinguen poco; el silbato es corto y discreto; la nave
no deja caer a los brotes uno a uno (salen todos a la vez del suelo); los efectos al pulsar solo los ve el anfitrión.

### Hechicero (`hechicero`, Doctor Strange) — 24-11-2026
Código: `js/64-hechicero.js`. Ganchos: `14-aspecto.js` (bala `rune`, capas, viñeteado del tiempo), `13-mapas.js`
(zona `portal`), `11-bucle.js` (`hcHit`), `02-personajes.js` (color de la runa a naranja, solo visual).
GIFs: `progreso/hechicero/`.

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Runa (básico): mandala naranja de dos anillos que giran al revés, con runas y chispas; en la mano crece mientras cargas; impacto con aro dorado y chispas | 3 | 8 |
| Portal (habilidad): aro de chispas naranjas que gira con segundo aro al revés, se abre con estallido y escupe chispas tangentes; dentro, oscuro | 3 | 8 |
| Látigo eldritch (C): cinta de energía ondulante de tres capas con chispas | 2 | 7 (muy rápido: se ve poco) |
| Tiempo detenido (ulti): onda verde al empezar, Ojo de Agamotto en el suelo con marcas de reloj que se encienden, bandas de reloj y agujita sobre cada mob, viñeteado verde; onda inversa al acabar | 3 | 8,5 |

Puntos débiles: el látigo cruza la pantalla en dos fotogramas; el ojo del centro es pequeño y queda bajo la ficha; el
portal no enseña lo que hay al otro lado; los mobs parados no tienen otro cambio (color) además de las bandas.

### Ángel (`angel`, Mercy) — 24-11-2026
Código: `js/65-angel.js`. Ganchos: `05-base.js` (`drawHealBeams` llama a `drawAgBeam`), `14-aspecto.js` (bala
`agbolt`, capas), `02-personajes.js` (estilo de bala `agbolt`, solo visual), `06-combate.js` (vuelo y fogonazo),
`07-ultis.js` (pilar al resucitar), `09-evoluciones.js` (Resplandor), `11-bucle.js` (`agBoltHit`). GIFs: `progreso/angel/`.

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Rayo del bastón (pasiva): tres capas, dos hebras en espiral, motas que viajan, brillo en el aliado y símbolo encima («+» amarillo o flecha azul de daño) | 5 | 8,5 |
| Pistola (básico): balas doradas con estela, fogonazo y chispas al impactar | 3 | 7,5 |
| Ángel de la guarda (habilidad): estela dorada de tres capas, silueta de alas al llegar, plumas y aro | 4 | 8 |
| Resplandor (C): rayos de luz con degradado que se abren, dos aros, plumas y pilar de luz sobre cada aliado curado | 3 | 8 |
| Valquiria (ulti): destello y onda, pilares de luz en todo el equipo, rayos que giran detrás, halo, plumas que caen; pilar grande al resucitar | 4 | 8,5 |

Puntos débiles: el fogonazo de la pistola es pequeño; el halo queda tapado por los números de curación; en
Valquiria con muchos aliados los rayos se cruzan y cargan la pantalla; efectos al pulsar solo en el anfitrión.

### Médico (`medico`, estilo TF2) — 24-11-2026
Código: `js/66-medico.js`. Ganchos: `05-base.js` (`drawHealBeams` llama a `drawMdBeam`), `14-aspecto.js` (jeringa
gorda, capas), `06-combate.js` (sierra), `07-ultis.js` (inicio de la Supercarga), `11-bucle.js` (`mdSyrHit`).
GIFs: `progreso/medico/`. Rendimiento: 2 ultis + 80 mobs, +15 ms en el pico.

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Pistola de curación (pasiva): dos cintas en hélice que fluyen, motas, contorno que gira en el paciente y cruces rojas | 5 | 8,5 |
| Jeringas (básico): salpicadura azul al impactar | 5 | 7 |
| Sierra de huesos (habilidad): sierra dentada que barre el arco con estela, chispas en cada mob y cruces si cura | 4 | 7,5 |
| Jeringa explosiva (C): jeringa gorda que brilla, estallido de líquido, cristales, aro y charco azul | 3 | 8 |
| Supercarga (ulti): destello, aros y rayos dorados; rayo dorado más grueso con chispazos; brillo metálico que barre al médico y a su paciente | 4 | 8 |

Puntos débiles: las jeringas normales siguen siendo pequeñas; la sierra es corta (0,25 s) y se pierde entre mobs;
el brillo metálico no cambia de verdad el color de la ficha; el charco azul tiene el borde algo dentado.

### Ingeniero (`ingeniero`, estilo TF2) — 24-11-2026
Código: `js/67-ingeniero.js`. Ganchos: `13-mapas.js` (plano holográfico y despliegue de la torreta), `06-combate.js`
(fogonazo de la escopeta), `09-evoluciones.js` (llave inglesa), `07-ultis.js` (minitorretas), capa en `14-aspecto.js`.
GIFs: `progreso/ingeniero/`. Dos rondas (no tres).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Escopeta (básico): fogonazo en cono y casquillo que salta | 4 | 6,5 |
| Construir (habilidad): plano azul holográfico con línea que escanea, despliegue con rebote, chispas y «¡CLANK!» | 4 | 7,5 |
| Torreta: fogonazo y casquillos al disparar, chispas y «¡Nv 2/3!» al subir | 5 | 7,5 |
| Dispensador: rayos verdes curvos hacia cada aliado de dentro, con mota que viaja | 5 | 7,5 |
| Teletransportador: columna de chispas giratoria en las dos plataformas | 5 | 7 |
| Llave inglesa (C): llave que golpea cada edificio, chispas, aro verde y «¡CLANK!» | 2 | 7 |
| Minitorretas (ulti): destello, aro y chispas al empezar; las minitorretas salen con su plano | 3 | 7 |

Puntos débiles: los edificios siguen siendo pequeños y planos a escala de juego; la escopeta no tiene impacto
propio; la ulti no tiene un momento «wow» (es construir tres torretas); solo dos rondas.

### Mechamaru (`mecamaru`, Jujutsu Kaisen) — 24-11-2026
Código: `js/68-mecamaru.js`. Ganchos: `02-personajes.js` (estilo de bala `mmshot`, solo visual), `14-aspecto.js`
(bala y capas), `06-combate.js` (fogonazo y robot que cae), `11-bucle.js` (`mmShotHit`). GIFs: `progreso/mecamaru/`.
Dos rondas (no tres).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Cañón ultra (básico): pulso azul alargado de tres capas, aro en la boca del cañón, aro y chispas al impactar | 4 | 7,5 |
| Llamar robot (habilidad): el robot baja del cielo con llamas de los propulsores, su sombra crece sobre la zona marcada y aterriza con polvo, piedras y chispas | 3 | 8 |
| Robots en el suelo: propulsores encendidos, haz del sensor que barre y fogonazos al disparar | 4 | 7 |
| Rayo de los ojos (C) | 6 | 6 (sin cambios: usa el rayo común) |
| Modo absoluto (ulti): ensamblaje con destello, aro, placas y chispas; propulsores azules a la espalda con escape; sombra grande; humo al acabar | 5 | 7,5 |

Puntos débiles: la C no se ha tocado; el robot gigante sigue siendo la misma ficha agrandada; los misiles del modo
absoluto son los comunes; solo dos rondas.

## Tanques (pedido el 25-11-2026: «mejora todos los tanques, basándote en la ulti del Rey Hielo; rediseña básico y ficha si hace falta»)
Ya tenían archivo propio de antes: Kaiju, Mecha-Kaiju, Coloso, Paragón, Broly, Espartano, Cole. Sin tocar hasta ahora
(se hacen primero): Bestia verde, Paladín, Pilota, Garras, Thanos, Motosierra, Bola Demoledora, Capitán Estrella, Gólem.
**Pendiente (el usuario pidió parar el 25-11-2026):** Pilota sin hacer; y no se han repasado los tanques que ya tenían archivo (Kaiju, Mecha-Kaiju, Coloso, Paragón, Broly, Espartano, Cole).

### Bestia verde (`verde`, Hulk) — 25-11-2026
Código: `js/69-verde.js` (sustituye la ficha de `HEROES.verde`). Ganchos: `14-aspecto.js` (salto, roca, capas),
`06-combate.js` (puñetazos), `07-ultis.js` (aplauso), `08-personajes2.js` (quitado el impacto genérico del salto),
`09-evoluciones.js` (arrancar la roca), `11-bucle.js` (impacto de la roca). 4 rondas. GIFs: `progreso/verde/`.
Rendimiento: 2 ultis + 80 mobs, ~+14 ms en el pico (Rey Hielo ~+60).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Ficha: espalda ancha, melena negra revuelta con flequillo, cejas en V, ojos que brillan y dientes con enfado, antebrazos gruesos y puños con nudillos (el del golpe sale disparado) | 4 | 8 |
| Puñetazos: barrido, estrella de impacto verde y blanca, arco de choque, cascotes con altura y polvo; más fuerte con enfado | 3 | 8 |
| Gran salto: cráter y polvo al despegar, sube alto y crece con sombra en el suelo, aviso punteado de dónde cae; al caer cráter con grietas en relieve, 3 ondas, 26 cascotes, polvo, estrellas sobre los aturdidos y «¡APLASTAR!» | 3 | 8,5 |
| Lanzar roca (C): arranca un trozo de suelo (cráter), la roca vuela alta con sombra y tierra que cae; impacto con cráter y cascotes | 3 | 8 |
| Aplauso de trueno (ulti): energía verde entre las manos abiertas y polvo aspirado; palmada con estrella enorme, «¡¡CLAP!!», frentes de onda en cono con banda de presión, pared de polvo que avanza, suelo arrancado con grietas, los mobs salen volando con estela de polvo y estrellas | 3 | 8,5 |
| Enfado (pasiva): aura verde que crece y late, vapor por la cabeza, chispas, ojos brillantes y el suelo cede al pisar con enfado máximo | 2 | 8 |

Puntos débiles: la melena tiene mechones que parecen rayas en zoom; los mobs no se ven volando por el aire (solo
estela); el «¡¡CLAP!!» y el nombre de la ulti se pisan; el suelo arrancado del aplauso se ve algo repetitivo.

### Paladín (`paladin`, Reinhardt) — 25-11-2026
Código: `js/70-paladin.js`. Ganchos: `06-combate.js` (martillo), `07-ultis.js` (Golpe sísmico), `14-aspecto.js`
(barrera y capas). 3 rondas. GIFs: `progreso/paladin/`. Ficha sin cambios (ya tenía armadura, cresta y visor).

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Martillo (básico): estela de metal caliente en 3 capas con copias de la cabeza del martillo, estrella de impacto, chispas doradas y cascotes | 4 | 8 |
| Escudo de barrera: se despliega con rebote desde el pecho, panal de hexágonos con barrido de brillo, destello y aro donde le pegan, se vuelve naranja y se agrieta con poca vida, estalla en hexágonos al romperse | 5 | 8 |
| Carga (C): fuego de los propulsores, polvo, chispas de las botas y huellas en el suelo; al acabar, cráter, estrella y cascotes | 3 | 7,5 |
| Golpe sísmico (ulti): estrella y cráter, 7 grietas de magma que corren hacia delante y se estrechan, losas que saltan conforme pasa la grieta, mobs tumbados con sombra y estrellas, el magma se enfría | 3 | 8,5 |

Puntos débiles: la ficha no se ha tocado; la barrera no muestra al paladín detrás con transparencia; la Carga no
lleva a los mobs pegados al martillo de forma visible; las losas son rectángulos sencillos.

### Garras (`garras`, Lobezno) — 25-11-2026
Código: `js/71-garras.js` (sustituye la ficha de `HEROES.garras`). Ganchos: `09-evoluciones.js` (`clawSwipe` →
`gwSwipe`), `07-ultis.js` (Frenesí; sin puntos genéricos en la embestida), `14-aspecto.js` (capas y bordes rojos).
4 rondas. GIFs: `progreso/garras/`. Rendimiento: 2 ultis + 80 mobs ~+5 ms.

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Ficha: máscara amarilla con las aletas negras que salen de los ojos, ojos blancos (rojos y brillantes en Frenesí), mandíbula, guantes amarillos y 3 garras de metal con brillo por mano | 4 | 8 |
| Zarpazo (básico): abanico de 3 líneas siguiendo la mano y 3 rayas de metal sobre cada mob, chispas y brillo | 4 | 8 |
| Embestida (habilidad): «¡SNIKT!», estela dorada y siluetas, cortes en X sobre cada mob que cruza con chispas | 3 | 7,5 |
| Lanzamiento rápido (C): estela, siluetas, aro al salir; al llegar cortes en X, aro, cascotes y polvo | 3 | 7,5 |
| Frenesí (ulti): rugido con ondas rojas, «¡BERSERKER!», cortes rojos sobre todos los cercanos, aura roja que late, bordes de la pantalla rojos, ojos encendidos y zarpazos rojos más grandes | 3 | 8 |
| Factor curativo (pasiva): chispitas verdes cuando le falta vida (más en Frenesí) | 2 | 6,5 |

Puntos débiles: el factor curativo apenas se ve; las siluetas de la embestida son planas; el «¡FRENESÍ!» genérico y
el «¡BERSERKER!» salen a la vez; los cortes del Frenesí sobre mobs lejanos parecen pegatinas.

### Motosierra (`motosierra`, estilo hombre motosierra) — 25-11-2026
Código: `js/72-motosierra.js` (sustituye la ficha). Ganchos: `06-combate.js` (cortes), `14-aspecto.js` (peonza,
sierra lanzada, capas), `11-bucle.js` (impacto de la sierra lanzada). 3 rondas. GIFs: `progreso/motosierra/`.

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Ficha: cabeza naranja con la gran sierra saliendo de la frente (la cadena corre al atacar), orejitas, dientes a los lados, motor con escape a la espalda, cuchillas cortas en los antebrazos | 4 | 7,5 |
| Sierra (básico): cadena que corre, humo del motor, chorros de chispas en la dirección de la cadena, cortes blancos sobre los mobs, gotas | 3 | 7,5 |
| Peonza (habilidad): disco borroso de acero, estelas de las dos sierras, anillo de chispas que corre, chispas tangentes, cortes en los mobs | 3 | 8 |
| Sierra lanzada (C): disco dentado con brillo y centro naranja, chispas al girar y al cortar | 3 | 7,5 |
| Frenesí (ulti): «¡BRRRUM!» con ondas, humo negro y chispas en estrella; tirón del motor cada 1,2 s, punta al rojo con chorro de chispas continuo, aura naranja y cortes incandescentes | 2 | 7,5 |

Puntos débiles: el Frenesí sigue siendo un aumento sin un momento «wow» grande (no cambia de forma); los cortes son
líneas simples; la ficha a escala de juego se parece poco al personaje.

### Gólem (`golem`) — 25-11-2026
Código: `js/73-golem.js` (sustituye la ficha). Ganchos: `06-combate.js` (puños y pisotón), `07-ultis.js` (Muerte del
gólem), `14-aspecto.js` (peñasco con el de 69-verde.js, capas), `11-bucle.js`. 2 rondas. GIFs: `progreso/golem/`.

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Ficha: bloque de roca con cara en sombra, musgo irregular, grietas turquesa que laten, ojos turquesa con ceja de piedra, puños de roca con grieta encendida | 4 | 7,5 |
| Puños (básico): barrido, estrella, lascas de roca, chispas turquesa y polvo | 3 | 7,5 |
| Pisotón (habilidad): cráter, 3 ondas, cascotes, polvo y una corona de pilares de piedra que salen del suelo con sombra y se hunden | 3 | 8,5 |
| Lanzar peñasco (C): peñasco alto con sombra y tierra que cae; impacto con cráter y cascotes (comparte dibujo con la Bestia verde) | 3 | 7,5 |
| Muerte del gólem (ulti): la luz se escapa por grietas antes del golpe, estallido turquesa con 18 rayos de luz, 30 rocas con altura que llevan un trozo de grieta encendida, cráter enorme y polvo; los golemitas se forman con rocas que vuelan hacia ellos | 3 | 8,5 |

Puntos débiles: el peñasco es el mismo que el de la Bestia verde; los golemitas usan la misma ficha en pequeño; el
gólem no se ve «partido» tras la ulti; solo 2 rondas.

### Capitán Estrella (`estrella`, Capitán América) — 25-11-2026
Código: `js/74-estrella.js` (prefijo `cq` porque `es` es de Espina y `ct` de Centella). Ganchos: `06-combate.js`
(puños), `05-base.js` (bloqueo), `07-ultis.js`, `09-evoluciones.js` (grito), `11-bucle.js` (impacto y recoger),
`14-aspecto.js` (escudo lanzado y capas; escudo nuevo en el brazo). 2 rondas. GIFs: `progreso/estrella/`.

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Escudo (ficha y lanzado): anillos con degradado metálico, estrella, brillo que barre; al volar, estela tricolor y halo; «¡CLANG!», chispas y aro al chocar; destello al recogerlo | 4 | 8 |
| Puños (básico): estrella azul y blanca de impacto y chispas | 3 | 7 |
| Bloqueo (pasiva): destello y chispas en el escudo al devolver un disparo | 3 | 7 |
| Grito de guerra (C): 3 ondas, aros y estrellitas en cada aliado | 2 | 7,5 |
| ¡Vengadores, unidos! (ulti): escudo en alto con rayos de luz, gran estrella de luz estampada en el suelo que dura toda la ulti, 3 ondas, estrellas sobre los aturdidos, aura azul con estrellitas en los aliados | 3 | 8,5 |

Puntos débiles: **el escudo no rebota de mob en mob** aunque la descripción lo dice (`bounces: 4` no se usa en
ningún sitio; es un fallo de mecánica que no he tocado); la ficha sigue igual salvo el escudo; el texto de la ulti
sale dos veces (cartel y texto pequeño); solo 2 rondas.

### Bola Demoledora (`bola`, Hammond) — 25-11-2026
Código: `js/75-bola.js`. Ganchos: `06-combate.js` (fogonazos), `05-base.js` (minas), `07-ultis.js`,
`09-evoluciones.js` (garfio), `13-mapas.js` (mina), `14-aspecto.js` (bola rodando y capas). 1 ronda con correcciones.
GIFs: `progreso/bola/`. `herramientas/ejemplos/tanque.js` admite ahora `--habmover 1`.

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Cañones (básico): fogonazos alternos en los 4 cañones y casquillos | 3 | 6,5 |
| Rodar (habilidad): bola de placas con degradado que gira según la marcha, luces amarillas, líneas de velocidad, chispas en el suelo, surcos, «¡BONK!» y estrella al atropellar; al acabar golpe sísmico con cráter, ondas y cascotes | 3 | 8 |
| Garfio magnético (C): garra con cable que sale y se recoge, líneas de arrastre, chispas y aro | 2 | 7 |
| Campo de minas (ulti): las minas salen volando en arco con sombra, aterrizan con polvo, púas y luz roja que parpadea con aro de aviso; revientan en bola de fuego, humo, cráter y cascotes | 3 | 8 |

Puntos débiles: el hámster no se ve dentro de la bola; los cañones siguen siendo balas genéricas; solo 1 ronda.

### Thanos (`thanos`) — 25-11-2026
Código: `js/76-thanos.js`. Ganchos: `08-personajes2.js` (puño, `thanosBeam`, `thanosSnap`), capa en `14-aspecto.js`.
2 rondas. GIFs: `progreso/thanos/` (ataque, una por gema, ulti). Ficha sin cambios.

| Subapartado | Antes | Ahora (propia) |
|---|---|---|
| Puño del guantelete: estrella, brillo del color de la gema activa, chispas doradas | 3 | 7 |
| Poder: explosión morada con cráter, ondas, rayos y cascotes | 4 | 7,5 |
| Espacio: desgarros azules en el espacio | 4 | 7 |
| Realidad: ondas rojas onduladas y burbujas que suben | 4 | 7 |
| Mente: hilos amarillos hasta cada mob controlado | 4 | 7 |
| Tiempo: esfera verde con marcas y aguja de reloj | 4 | 7 |
| Alma: almas naranjas que vuelan hacia Thanos | 3 | 7 |
| Chasquido (ulti): destello dorado, ondas de los 6 colores, los mobs se desmoronan en ceniza que se lleva el viento | 4 | 8 |

Puntos débiles: la ficha no se ha tocado; los poderes de gema son correctos pero no espectaculares; la ceniza a
escala de juego es discreta.

### Capitán Estrella, Bola Demoledora y Thanos — 2.ª pasada (25-11-2026, el usuario no veía cambios)
- Capitán Estrella: ficha nueva (casco azul con volumen, alas blancas, la A, ojos por la máscara, escudo grande en el
  brazo con brillo, guante rojo, franjas en el cinturón); el básico alterna puño y golpe con el escudo (arco azul,
  chispas y «¡CLANG!»).
- Bola Demoledora: ficha nueva (mecha de placas con franja amarilla, propulsor con franjas de peligro, cúpula de
  cristal con el hámster visible y dos cañones por brazo); disparos propios naranjas con estela (`wbshot`).
- Thanos: ficha nueva (hombreras de oro con relieve, arrugas y barbilla de surcos, guantelete dorado con nudillos y
  las 6 gemas en su sitio, que se encienden y dan brillo del color de la gema activa). **Las 6 gemas se pueden coger
  como mejoras** (`03-mejoras.js`, `g_poder`… → `thanosGive` en `76-thanos.js`), al subir de nivel o en el Banco de
  mejoras.

### Caballaura (`aura`, The Aura Farmer de Horror Skunx) — 28-11-2026
Código: `js/77-caballaura.js` (ficha nueva + efectos, motor `RFX`). Ganchos: `08-personajes2.js` (`hoofHit` → `cbHoof`,
ondas con estilo `cbwave`, sin aros planos en la pose ni texto en `gainAura`), `07-ultis.js` (sin aros planos),
`09-evoluciones.js` (la C usa `cbwave`), `14-aspecto.js` (capas suelo/aire, `cbOverlay`, bala `cbwave`, tajo `hoof`;
el halo verde de «Piel radiactiva» ya no sale en Caballaura). Referencias del usuario: caballo marrón con tupé, gafas de
aviador doradas, sonrisa, traje azul con hombreras, camisa roja de lunares y cadena de oro.
GIFs: `progreso/aura/` (ataque, habilidad, segunda, ulti).

| Subapartado | R0 | R1 | R2 | R3 (final, propia) | Usuario |
|---|---|---|---|---|---|
| Ficha | 4 | 6,5 | 7,5 | 8 | pendiente |
| Cascos (básico) | — | — | — | — | **vuelto al de antes** (28-11-2026, al usuario no le gustó el nuevo) |
| Pose épica (foco, llamas, flashes de cámara, onda al radio real, «+1000 AURA», viñeta) | 3 | 7 | 8,5 | 8,5 | pendiente |
| Ráfaga de aura (C) y ondas con aura alta (medias lunas de fuego) | 3 | 5 | 6,5 | 8 | pendiente |
| Aura infinita (estallido, suelo, corro de llamas en el radio de daño 150, chispazos, mobs ardiendo) | 3 | 6,5 | 8,5 | 8,5 | pendiente |
| Pasiva (llamas según el aura, aviso cada 25, chispas doradas al posar) | 3 | 7 | 7,5 | 8 | pendiente |
| Rendimiento | — | — | — | 9 (16 mobs: 21 → 29 ms con la ulti) | — |

Puntos débiles que quedan: el puñetazo con el mob pegado se ve poco (la estela queda debajo del mob); el tupé y las
gafas a tamaño normal se leen pero no tanto como en la referencia; la sonrisa de dientes casi no se ve desde arriba; la
ulti no tiene final propio más allá de un aro que se cierra; no se ha probado con dos navegadores (online) ni en móvil.
Propuesta (no aplicada): el aura de Caballaura también cuenta como «Piel radiactiva» en `11-bucle.js` (los que le tocan
reciben `aura × 0,25` cada 0,25 s). Parece accidental; no se ha tocado.

### Lord Sonrisa (`sonrisa`, Lord Verity de Horror Skunx) — 28-11-2026
Código: `js/78-verity.js` (ficha nueva + efectos, motor `RFX`). Ganchos: `08-personajes2.js` (`monsterSwipe` con tajo
`lvclaw` y `lvGashes`, `spawnSubdito` → `lvSummon`, sin partículas granates en la forma verdadera), `07-ultis.js` (sin
aro plano), `14-aspecto.js` (capas, `lvOverlay`, bala `smile` → `lvBullet`, tajo `lvclaw`; ficha vieja de chistera y
capa borrada). Referencias del usuario: cara sonriente amarilla, sombrero y traje blancos con dorado, guantes dorados,
bastón; forma verdadera esquelética con dientes enormes.
GIFs: `progreso/sonrisa/` (ataque, habilidad, segunda, ulti).

| Subapartado | R0 | R1 | R2 (final, propia) | Usuario |
|---|---|---|---|---|
| Ficha (sombrero de ala ancha, levita, bastón, guantes; la sonrisa crece y enseña los dientes) | 4 | 5,5 | 8 | pendiente |
| Disparo (carita dorada con brillo, estela de lunares, revienta al chocar) | 4 | 6,5 | 8 | pendiente |
| Súbditos (foco desde arriba, carita pintada en el suelo, máscara con ojos en espiral) | 4 | 7,5 | 7,5 | pendiente |
| Sonrisa de oro (C: destello, aro y lunares dorados) | 3 | 7 | 7,5 | pendiente |
| Forma verdadera (carita que se rompe, onda de miedo con «!», «¡JI-JI!», monstruo con dientes, viñeta) | 4 | 7,5 | 8,5 | pendiente |
| Monstruo rehecho (28-11-2026): solo se ve el sombrero (al usuario no le gustó la cara), levita, mangas con galones y manos huesudas | — | — | 8 | pendiente |
| Zarpazos del monstruo (4 surcos dorados y granates, cortes en los mobs) | 4 | 7,5 | 8 | pendiente |
| Pasiva (sonrisa completa: destello y aro rojo; si le tocan, se le caen lunares) | 3 | 6,5 | 7 | pendiente |

Puntos débiles que quedan: solo 2 rondas completas con GIF (la regla pide 3) por ahorrar ventana; el sombrero del
monstruo queda un poco suelto detrás del cráneo; la C es discreta; la pasiva se lee más en el HUD que en la ficha; la
inclinación de *Smooth Criminal* no se ha podido representar desde arriba; sin probar online ni en móvil.

### Josuke (`josuke`, JoJo parte 4, con Crazy Diamond) — personaje nuevo, 28-11-2026
Código: `js/79-josuke.js` (mecánicas, efectos y ficha). Alta en `02-personajes.js` (épico, daño, cuerpo a cuerpo, con
pasiva), `03-mejoras.js` (3 mejoras y legendaria «Diamante irrompible»), `04-estado.js` (precio 6600 → épico),
`06-combate.js` (`jsPunch`, `jsRushStart`), `07-ultis.js` (`jsRestore`), `09-evoluciones.js` (C «Bala restaurada»,
evolución de habilidad «Remate demoledor», mejora de ulti «Arreglo total», `jsTick`), `16-animaciones.js`,
`14-aspecto.js` (capas, tajo `jsfist`, bala `jsglass`). Sin voz (no hay clip aprobado).
- Básico: Crazy Diamond aparece a un lado y pega; estrella rosa y chispas de diamante.
- Habilidad «¡DORARARA!»: 1 s de puños (16 golpes de 7) y remate de 40 que lanza lejos.
- C «Bala restaurada»: 5 trozos de cristal que persiguen y atraviesan.
- Ulti «Restaurar»: cura un 50 % a los compañeros cercanos (a él un 15 %); los enemigos en 260 quedan encajados en
  roca 2,5 s (aturdidos, 60 de golpe + 20 cada 0,5 s).
- Pasiva: cada 5 s cura un 8 % al compañero herido más cercano (a él no, como en la serie).
GIFs: `progreso/josuke/`.

| Subapartado | R1 | R2 (final, propia) | Usuario |
|---|---|---|---|
| Ficha (tupé enorme, uniforme, chapas de corazón y paz) | 6,5 | 7 | pendiente |
| Crazy Diamond (aparece, pega y se va con suavidad) | 4 | 8 | pendiente |
| Básico (estela, estrella rosa, diamantes) | 6,5 | 7,5 | pendiente |
| ¡DORARARA! (muchos puños, texto, remate con aro) | 6,5 | 8 | pendiente |
| Bala restaurada (C) | 6 | 6,5 | pendiente |
| Restaurar (onda con diamantes, cascotes que vuelven, mobs en roca que se desmorona, curas con corazón) | 7 | 8 | pendiente |
| Pasiva (hilo de luz y corazón sobre el compañero) | — | 7 (sin probar con 2 jugadores) | pendiente |

Puntos débiles que quedan: la cara de Josuke no se ve (el tupé la tapa entera desde arriba); la C es pequeña y poco
vistosa; en la ulti el stand gigante tapa a Josuke; los números de daño de las rocas llenan mucho la pantalla; la
pasiva y el online no se han probado con dos jugadores; los números (daño, cura, tiempos) son una propuesta mía
parecida a otros épicos y conviene que el usuario los revise.

### Infinito (`infinito`, Gojo Satoru) — 28-11-2026
Código: `js/80-gojo.js`. Ganchos: `13-mapas.js` (`drawZone`: dominio `void` → `gjVoid`, zona `blue` → `gjBlue`),
`14-aspecto.js` (barrera → `gjBarrier`, bala `redorb` → `drawGjRed`, bala nueva `gjpurple`, capas), `09-evoluciones.js`
(Púrpura hueco con estilo `gjpurple` en vez de `hadou`). GIFs: `progreso/infinito/` (rojo, azul, barrera, ulti, purpura).

| Subapartado | R0 | R1 | R2 (final, propia) | Usuario |
|---|---|---|---|---|
| Rojo (básico y C: esfera que gira, anillos que empujan, onda al chocar) | 4 | 7 | 7 | pendiente |
| Azul (espirales, centro negro con horizonte, escombros hacia dentro, implosión) | 3 | 8 | 8 | pendiente |
| Barrera Infinito (reflejos, ondas donde frena a los mobs, rotura en cristal y vuelta) | 4 | 7,5 | 7,5 | pendiente |
| Vacío sin límites (espacio con nebulosa y 2 capas de estrellas, 無量空処, información que cae sobre los mobs, borde de luz) | 4 | 8,5 | 8,5 | pendiente |
| Púrpura hueco (esfera de luz con el rojo y el azul dentro, surco de vacío, 虚式「茈」) | 4 | 6 | 8,5 | pendiente |

Puntos débiles: solo 2 rondas; el Rojo es pequeño a escala normal; la ficha de Gojo no se ha retocado; los mobs
paralizados en el dominio parpadean en blanco por el daño (sistema común) y se confunde con el efecto de
«información»; sin probar online ni en móvil.

### Cibernético (`cibernetico`, David Martínez de Cyberpunk: Edgerunners) — 28-11-2026
Código: `js/81-david.js`. Ganchos: `14-aspecto.js` (siluetas `ghosts` con `hue` → `cyGhost`, tinte verde → `cyOverlay`,
bala `tracer` propia solo para él, capas), `08-personajes2.js` (las siluetas guardan jugador y si es la ulti),
`09-evoluciones.js` (la C lanza `cyHackFx`). GIFs: `progreso/cibernetico/` (sandevistan, ulti, hackeo, disparo).

| Subapartado | R0 | R1 | R2 (final, propia) | Usuario |
|---|---|---|---|---|
| Subfusil (fogonazo, casquillos, trazadora que se desdobla en colores con el implante, chispas al chocar) | 4 | 7 | 7 | pendiente |
| Sandevistan (siluetas de David en verde y cian, motas congeladas, líneas de vídeo, aberración, fallo de imagen y «SANDEVISTAN») | 3 | 6,5 | 8,5 | pendiente |
| Sobrecarga (lo mismo en magenta y rojo, «⚠ CIBERPSICOSIS ⚠», fallos de imagen de vez en cuando) | 3 | 6,5 | 8,5 | pendiente |
| Hackeo rápido (retícula, línea de datos y «HACKEADO») | 3 | 7 | 7 | pendiente |

Puntos débiles: solo 2 rondas; la ficha de David no se ha retocado; el hackeo se pierde entre muchos números de daño;
los fallos de imagen copian el lienzo (algo de coste); sin probar online ni en móvil.

### Tronador (`tronador`, Thor) — 28-11-2026
Código: `js/82-thor.js`. Ganchos: `07-ultis.js` (`lightningAt` llama a `tdStrike` si el que lanza es Tronador),
`14-aspecto.js` (bala `hammer` → `drawTdHammer`, capas, `tdStormOverlay`). GIFs: `progreso/tronador/` (martillo, rayo, c, ulti).

| Subapartado | R0 | R1 (final, propia) | Usuario |
|---|---|---|---|
| Mjolnir (relieve, mango de cuero, chispas alrededor, chispazo al volver a la mano) | 3 | 7 | pendiente |
| Rayo del trueno (rayo grueso de 3 capas, hebras que tiemblan, destellos y chispas) | 3 | 8 | pendiente |
| Rayos invocados (tormenta, C y mejora: destello, ramas por el suelo, quemadura con grietas) | 3 | 7,5 | pendiente |
| Tormenta divina (pantalla oscura, nubes que pasan, relámpagos, Thor cargado) | 3 | 7,5 | pendiente |

Puntos débiles: solo 1 ronda; las nubes se ven poco en mapas oscuros; la ficha (casco) no se ha retocado y se lee
regular; los rayos de los demás personajes siguen con el dibujo común; sin probar online ni en móvil.

### Armadura (`armadura`, Iron Man) — 28-11-2026
Código: `js/83-ironman.js` (también retoca la ficha: palmas que brillan, hombreras doradas y reactor del pecho).
Ganchos: `14-aspecto.js` (balas `plasma` y `missile` propias solo para él, `irBeamFx` en el rayo, capas).
GIFs: `progreso/armadura/` (repulsor, misiles, c, ulti). Los GIF se grabaron antes de cambiar el humo de los misiles
(ahora gris claro y más grande).

| Subapartado | R0 | R1 (final, propia) | Usuario |
|---|---|---|---|
| Repulsores (palma, anillo de choque, rayo de luz, aro y chispas al chocar) | 3 | 7 | pendiente |
| Micromisiles (misil rojo y dorado con llama, humo, bola de fuego) | 3 | 7 | pendiente |
| Unirrayo (reactor que brilla, destello en lente, aros de calor, chispas y suelo quemado) | 4 | 7,5 | pendiente |
| Ficha (reactor, hombreras, palmas) | 5 | 6,5 | pendiente |

Puntos débiles: solo 1 ronda; el unirrayo sigue usando el rayo común por debajo; la C (Unirrayo corto, estilo
`laser`) no se ha tocado; sin probar online ni en móvil.

### Kaiju → Godzilla en 3 estilos (pedido el 06-12-2026: «los legendarios con los mejores efectos») — 1.ª pasada
Código: `js/84-godzilla.js` (prefijo `gz`). Ganchos: `04-estado.js` (`gzInit`, selector de estilo en el vestuario),
`03-mejoras.js` (quitadas «Cola atómica» y «Rayo concentrado», como pidió el usuario), `06-combate.js` (`gzMelee`,
`gzAbility`), `07-ultis.js` (`gzUltAgain` para el pulso, `gzUlt`, cola del aliento con `b.tail`), `08-personajes2.js`
(`gzSpeed`), `10-enemigos.js` (`gzArmor`), `09-evoluciones.js` (`gzTick`), `13-mapas.js` (`drawKaiju` → `gzDraw`),
`14-aspecto.js` (capas), `25-kaiju.js` (calor naranja en el modo fuego). El estilo se guarda en `asedio_kaiju_estilo`.
GIFs: `progreso/kaiju/` (mv-golpes, mv-aliento, mv-ulti, shin1, shin2, shin3-aliento, shin3-dorsales, m1-aliento).

Cambios de juego pedidos por el usuario (no son propuestas, están hechos):
- **Godzilla (MonsterVerse)**: velocidad ×1,3; combo zarpazo, zarpazo, coletazo (360°, ×1,3 de daño). Ulti: explosión
  atómica + modo fuego (antes rojo). Pulsar Q durante la ulti: pulso nuclear (420 de radio, hasta 180 de daño,
  empuja y aturde 0,8 s; la onda llega a cada mob cuando pasa).
- **Shin Godzilla**: formas por tiempo de partida (75 s, 180 s y 660 s). Velocidad ×0,9 / 0,8 / 0,45 / 0,45; daño
  recibido ×1 / 1,15 / 0,3 / 0,3. 1.ª: cabezazo y coletazo. 2.ª: escupe sangre (quema). 3.ª: llamarada corta;
  habilidad = aliento morado fino por la boca y la cola a la vez; ulti = rayos dorsales 5 s (sin poder usar la boca).
  4.ª: además saca un mini Godzilla de la cola cada 3 s (máx. 5). En 1.ª y 2.ª la habilidad es un chorro de sangre
  por las branquias y la ulti la explosión atómica de siempre (**elegido por mí**: el usuario no lo especificó).
- **Godzilla −1.0**: regenera un 3,5 % de vida por segundo; recibe un 10 % más de daño. Aliento: carga de 2,6 s con las
  placas subiendo una a una («¡CLAC!») y, al tocar al primer enemigo, macroexplosión (250 de radio, 520 de daño).
  Después, 20 s sin regenerar y con la cara quemada. Ulti: la explosión atómica de siempre (**elegido por mí**).

2.ª pasada (06-12-2026, pedida por el usuario): **ningún ataque principal tiene coletazo**. MonsterVerse: zarpazo,
zarpazo y doble zarpazo en cruz. Shin 1.ª: solo cabezazos. −1.0: mordiscos (mandíbulas que se cierran). **Cada uno
tiene su ulti**: MonsterVerse = explosión atómica + modo fuego + pulso; Shin 1.ª-2.ª = «Erupción de branquias»
(3 oleadas de sangre y charcos 6 s que queman y frenan); Shin 3.ª-4.ª = rayos dorsales (ahora de 3 en 3); −1.0 =
«Regeneración celular» (se cura entero, quita la cara quemada, 8 s regenerando el triple y recibiendo un 45 % menos,
onda que empuja). En el vestuario, con Shin elegido, se puede fijar la forma para probarla en la base y el
Laboratorio (`asedio_shin_forma`; en partida normal sigue por tiempo).
GIFs nuevos: mv-golpes, m1-mordisco, m1-regeneracion, shin1, shin1-branquias, shin2, shin4-dorsales.

3.ª pasada (06-12-2026, pedida por el usuario): **mejoras, legendaria, C y evoluciones propias de cada estilo**
(`GZ_KIT`; `gzInit` cambia `Q.perks` y `EVO.kaiju` lee el kit del estilo del jugador actual). C: MonsterVerse
Coletazo; Shin «Rayo de la cola» (3.ª-4.ª) o vapor de branquias (1.ª-2.ª); −1.0 «Embestida marina». Legendarias:
«Rey ardiente», «Forma final», «Bomba de Ginza». La macroexplosión del −1.0 sale 0,55 s después del impacto (el punto
se hincha) y con hongo nuclear azul (`drawNuke` de 25-kaiju.js con `blue`). El aliento de Shin es un rayo fino y
limpio (`gzThinBeam`, damage con `wide` 0,22) y durante los rayos dorsales le brilla toda la espalda.

Notas (1.ª pasada, propia): MonsterVerse 7,5 · Shin 7 · −1.0 7,5. Faltan rondas: ficha del MonsterVerse algo confusa
(placas del lomo como estrellas blancas), llamarada de Shin 3.ª pequeña, mini Godzillas sin probar a fondo, sin
hongo nuclear propio en la macroexplosión, y online: **el estilo de los demás jugadores se toma del navegador del
anfitrión** (no se envía por red).

### Rótulos de ulti y habilidad («cut-ins», `129-rotulos.js`) — 11-12-2026
Pedido: que las frases que salen al lanzar la ulti o una habilidad sean más inmersivas, como el rótulo de la ulti de Joker.
- Antes: texto plano de 42 px con contorno negro, del color del personaje, 2,6 s en el centro. Nota: **4**.
- Ahora: `cutin(texto, sub)` dibuja un rótulo de 2,1 s con entrada, espera y salida, con la ficha del personaje dentro y su
  nombre, en uno de 8 estilos según el origen del personaje (`RO_STYLE`): anime, cómic, terminal, retro pixelado, dibujos
  animados, círculo mágico, título de película y Persona 5 (Joker). Los avisos del juego (oleadas, jefes, mapas) siguen con
  `banner()`. Se adapta a móvil (escala y no tapa el HUD de arriba). GIF: `progreso/rotulos.gif`.
- Notas propias por estilo (1.ª ronda): anime 8, cómic 8,5, terminal 8,5, retro 8, dibujos 8, mágico 8, cine 8,5, Persona 8,5.
- Puntos débiles: en el estilo anime algunas fichas vistas desde arriba se leen solo como pelo (Goku); el retro se ve
  pixelado pero el texto pasa por el suavizado del navegador; los estilos son por familia, no uno propio por personaje;
  en fuentes de Linux sin Impact la letra cae a una genérica (en Windows sale Impact).
- Revisión del usuario: **no le gusta para todos ni el nuevo de Joker** (prefiere el de antes). Pide que solo lo tengan
  algunos, con un rótulo propio de su serie. `RO_STYLE` se ha vaciado: todos vuelven al aviso normal.
- Conceptos enseñados (maquetas, a la espera de que elija): Gojo (tarjeta de dominio 無量空処 / 領域展開), Dio
  («ゴゴゴゴ» y letras de manga de JoJo), Steve (aviso de logro de Minecraft), Jimbo (mano de Balatro con fichas × multi),
  Hollow Knight (título de jefe con adorno) y Gurren Lagann (GIGA DRILL BREAK de manga con líneas de concentración).
- **12-12-2026, elección del usuario**: le gustan las ideas; rótulo grande **solo para los que les queda bien y para
  los legendarios** (31 personajes, lista en `RO_STYLE`). Hechos los 7 estilos propios: dominio (Gojo, Naoya, Hakari, Sukuna
  en el dominio de Itadori), JoJo (Dio, Johnny, Jotaro, Josuke, Gyro), logro de Minecraft (Steve), Balatro (Jimbo, con las
  cuentas reales 105 × 40), título de jefe (Hollow Knight, Hornet), manga (Gurren Lagann) y título de película de Toho
  (Godzilla, Mechagodzilla). Los demás legendarios usan los estilos genéricos (cómic, anime, dibujos, mágico, cine, terminal).
  Probados en partida a 1280×720 y 740×360, sin errores.
  - Puntos débiles: la tarjeta de dominio tapa la pantalla 1,5 s (como en el anime, pero no deja ver a los mobs); en la
    primera muerte, el aviso de logro del juego («Primera sangre») se pinta encima del rótulo de Balatro y de Hollow Knight;
    el kana de JoJo sale pequeño y se lee poco.
- **12-12-2026, 2.ª revisión del usuario**: el texto plano de siempre («¡ATAQUE TOTAL!» de Joker, etc.) le parece cutre:
  **quitado para todos**. Al lanzar la ulti o una habilidad solo sale algo si el personaje tiene un rótulo propio de su
  serie (los 7 estilos de arriba + la viñeta de cómic para los 4 de Marvel). Se quitan los estilos genéricos anime,
  dibujos, mágico, cine y terminal de los legendarios. Comprobado con los 138 personajes: ninguno saca el aviso plano.
  Johnny ya no pone «Rotación dorada / infinita», sino la que toca según el acto.
- Estilos artísticos: al usuario no le gusta ninguno de los propuestos por ahora. No se cambia nada.
- **Las ultis ya no cargan la ulti**: durante la ulti (lo que dure según su descripción + 1,5 s, mínimo 6 s) no carga nada.
  Efecto secundario: en ultis largas (aliado de Jonesy 20 s) tampoco cargan tus propias muertes con el arma durante ese rato.

### Propuesta de estilos artísticos — 12-12-2026
Pedido: ver a Godzilla, Hollow Knight, Mordecai, Jotaro y Steve rediseñados en varios estilos a los que podría pasar el
juego, con los 5 coherentes dentro de cada estilo. Imagen: `progreso/estilos_arte.png` (fila de arriba: las fichas
actuales sacadas del juego; debajo, dibujos animados, pixel art 16 bits, tinta y acuarela y vector plano, todos en vista
3/4). Solo es una maqueta: no se ha cambiado nada del juego. A la espera de que el usuario elija.
- El usuario la quiere **vista desde arriba** y con más detalle para reconocer a cada uno. Rehecha:
  `progreso/estilos_arte_cenital.png` (fichas cenitales nuevas mirando hacia abajo, con la cara a la vista: placas
  dorsales de Godzilla, máscara y cuernos de Hollow Knight, cresta y pico de Mordecai, gorra con la placa, cadena y ojos
  verdes de Jotaro, cabeza cuadrada y pico de diamante de Steve) en 5 estilos: dibujos animados, pixel art, tinta y
  acuarela, vector plano y pintado. A la espera de que elija.

## Partes del inventario
| Parte | Archivo | Estado |
|---|---|---|
| Sistemas compartidos | `progreso/inventario/01-sistemas.md` | en curso |
| Legendarios (17) | `progreso/inventario/10-legendarios.md` | en curso |
| Épicos 1 (titan … gyro) | `progreso/inventario/11-epicos-1.md` | en curso |
| Épicos 2 (angel … tron) | `progreso/inventario/12-epicos-2.md` | en curso |
| Raros 1 (forjadora … cientifico) | `progreso/inventario/13-raros-1.md` | en curso |
| Raros 2 (voltio … aventurero) | `progreso/inventario/14-raros-2.md` | en curso |
| Raros 3 (perrito … gunter) | `progreso/inventario/15-raros-3.md` | en curso |
| Iniciales y comunes 1 (recluta … acechador) | `progreso/inventario/16-comunes-1.md` | en curso |
| Comunes 2 (prodigio … triplet) | `progreso/inventario/17-comunes-2.md` | en curso |
| Resto A: jugador, mobs, jefes, partida, mapas | `progreso/inventario/20-resto-a.md` | en curso |
| Resto B: base, interfaz, sonidos | `progreso/inventario/21-resto-b.md` | en curso |

## Convenciones
- GIFs finales de cada apartado: `progreso/<apartado>/` (se suben; máx. ~2,5 MB cada uno).
- Material de trabajo de las rondas: `progreso/<apartado>/rondas/` (no se sube a git).
- Un commit por apartado.

## Propuestas de equilibrio (no aplicadas)
- **Reino Helado (alfa)**: 1 s sin poder volver a ser atrapado después de «¡Libre!»; ahora el jefe puede encerrarte otra vez al momento.

## Propuesta: modo incremental «Derretir el Reino Helado» (12-12-2026, solo maqueta)
- Género «tarea absurda gigante» (limpiar la luna, secar el mar con una pajita…): un glaciar cubre el mapa y se empieza con una cerilla (0,001 gotas por clic).
- Herramientas: cerilla → mechero → aliento de dragón (Escopetera) → Kai → Bakugo → Vegeta → rayo atómico (Godzilla).
- Ayudantes: personajes del gachapón que derriten solos. Al derretir salen mobs congelados que dan premio, y al final se pelea contra el Rey Hielo.
- Maqueta: `progreso/reino_helado_maqueta.png` (al empezar y a medio derretir). Pendiente de que el usuario la apruebe; no hay código del juego.

## Modo incremental «Derretir el Reino Helado» — metido en el juego (12-12-2026)
- Archivo nuevo `js/130-deshielo.js` (+ HTML de la tienda en `index.html` y estilos `dh-` en `css/estilo.css`). Estación nueva en la base: «❄ Reino Helado» (1720, 1360), con su camino sin cruces.
- Hecho:
  - glaciar con grietas, castillo y mobs congelados en bloques de hielo, que se derrite en manchas irregulares (sombra, labio blanco, borde mojado, trozos sueltos, charcos);
  - agujeros de los clics que se vuelven a helar;
  - 7 herramientas en el cursor, cada una con su golpe propio;
  - 8 ayudantes del gachapón que caminan hasta el borde del hielo, cada uno con su efecto;
  - avisos;
  - mobs que despiertan, tiritan («brrr…») y huyen;
  - progreso mientras no juegas;
  - jefe final, el Rey Hielo: presentación, congela ayudantes, el castillo estalla y la pradera florece;
  - tarjeta final con «Empezar de nuevo».
- Probado con Playwright a 1280×720 y en iPhone 13 (vertical y horizontal): sin errores en la consola. Mismo tiempo por fotograma que la base (17,8 ms frente a 19,5 ms en este entorno sin tarjeta gráfica).
- Economía simulada (`DH_TOTAL = 4e10`): unos 93 min jugando sin parar y a la vez óptima; en la práctica más.
- Pendiente o a decidir con el usuario:
  - si el modo da premios al juego principal (monedas, logro);
  - más ayudantes;
  - rondas de calidad con GIF de cada efecto (ahora están a nivel de primera versión).

## Reino Helado: se juega con tu personaje (12-12-2026)
- Pedido por el usuario: «más jugable, con tu personaje, no con clics; que puedas escoger personaje; los cuerpo a cuerpo rompen el hielo a golpes, los de distancia a disparos y los de fuego rompen más».
- Hecho (`js/130-deshielo.js` rehecho):
  - el hielo es una rejilla con vida por celda: es sólido, se rompe a trozos irregulares y es más gordo cuanto más lejos del inicio y cerca del castillo;
  - te mueves con WASD y atacas con el clic o Espacio; en el móvil, joystick y ataque automático;
  - selector de personaje con los que tienes (⚔️ cuerpo a cuerpo, 🎯 distancia, 🔥 fuego ×2);
  - tajo en abanico con estela (llamas si es de fuego) y balas del color de cada personaje, con perdigones en la escopeta;
  - trozos de hielo, polvo, vapor, grietas en el hielo duro y aviso «Hielo muy duro: mejora tu Fuerza»;
  - mejoras Fuerza, Área y Rapidez en lugar de herramientas;
  - los ayudantes buscan hielo y lo rompen de verdad con su efecto;
  - cámara que te sigue, minimapa y flecha al hielo que queda;
  - jefe: el Rey Hielo lanza carámbanos y púas (con aviso) que te congelan;
  - la rejilla se guarda comprimida (las partidas del modo de clics se empiezan de nuevo).
- Probado: 1280×720 e iPhone 13 (vertical y horizontal) sin errores; entrar con E, guardar, recargar y volver; jefe y final; fotograma igual que en la base.
- Economía simulada con bot (ataca el hielo más cercano y compra lo más barato): 10-25 min hasta el jefe según el personaje (fuego más rápido). Para que no hubiera mucha varianza se cambiaron tres cosas:
  - las gotas salen del daño de cada golpe;
  - las balas lentas tienen la explosión más grande;
  - las motas sueltas se deshacen solas.
- Pendiente: rondas de calidad con GIF de los efectos (primera versión); decidir si el modo da premios al juego principal.

## Reino Helado v3: dentro del motor, con el kit entero del personaje (13-12-2026)
- Pedido por el usuario: «que se puedan usar todas las habilidades del personaje, más secretos bajo el hielo, que no todos los ataques sean de fuego, x100 más satisfactorio de quitar cosas y que el personaje no ataque automático».
- Hecho (`js/130-deshielo.js` rehecho otra vez; ganchos en `10-enemigos`, `11-bucle`, `13-mapas`, `14-aspecto`, `12-dibujo`, `01-nucleo`, `04-estado`, `05-base` y `15-online`):
  - es una partida del motor (`game.mode = 'hielo'`, mapa `BIOMES.helado`): ataque, habilidad, C y ulti reales de tu personaje; la ulti se carga rompiendo hielo;
  - cada personaje ataca con lo suyo (ya no es todo fuego); los de fuego rompen el doble;
  - el hielo son trozos de Voronoi: al romperse saltan triángulos que rebotan, destello, brillos, gotas que vuelan al marcador, grieta que salta a los vecinos, combo con notas que suben y rótulos (¡Rompehielos!, ¡AVALANCHA!…), sonido de avalancha con muchos a la vez;
  - 49 secretos (antes 12): 16 mobs congelados, 12 cofres, 8 pingüinos de Gunter (+10 % de gotas cada uno), 5 gemas (+25 % de fuerza), Finn y Jake (ayudantes gratis) y 6 páginas del diario del Rey Hielo;
  - sin ataque automático: en el móvil hay botón ⚔ (mantener), tienda en cajón 🛒 y pausa ❚❚;
  - jefe: Rey Hielo con carámbanos, púas que te congelan (pulsa para salir) y ayudantes congelados; al ganar, ola de deshielo y el castillo se derrumba.
- Economía (bot que juega mejor que una persona, `dhBotTick`): Mago 11 min, Finn 15, Godzilla 15, Escopetera 23, Jonesy 26 hasta el final. Ajustes: Fuerza c0 3000 ×1,65; ayudantes ×10 de precio por escalón; límite `dhBudget` para kits de área.
- Fallos encontrados con las simulaciones y arreglados: perder el foco abría la pausa normal en vez de la del modo; ayudantes que se quedaban empujando contra hielo (ahora rompen lo que les corta el paso); el jefe no acababa si lo remataba un ayudante; regalos de cofres que se sumaban al ritmo y se disparaban.
- Rendimiento (sin GPU): hielo quieto 8 ms; atacando 17 ms; ulti de Godzilla + 4 ayudantes 26 ms (partida normal: 21 ms).
- Puntos débiles: la duración varía según el kit (los de área siguen siendo los más rápidos); los secretos se intuyen con un destello pero no hay pista de cuáles faltan en el mapa; en el móvil el texto de ayuda inicial puede tapar algún aviso; no hay GIF comparado con el Rey Hielo de los efectos de rotura.
- Pendiente: que el usuario lo pruebe; decidir si el modo da monedas o un logro al juego principal.


## Reino Helado v4: cinco reinos, más largo y bloques especiales (13-12-2026)
- Pedido por el usuario: «el modo se acaba súper rápido (20 min); que sea bastante más largo, más satisfactorio y con más mundos para seguir».
- Hecho (`js/130-deshielo.js`, `css/estilo.css`):
  - 5 reinos (`DH_WORLDS`): Reino Helado → Reino de Dulce (azúcar rosa sobre chocolate, jefe El Lich) → Reino de Fuego (obsidiana sobre lava, jefe Demonio) → Nocheósfera (cristal de sombra sobre roca con runas, jefe ORGALORG) → Glaciar Eterno (hielo eterno sobre tundra, jefe Sub-Zero). Cada uno tiene sus colores de trozos, suelo, castillo, mapa de trozos, 49 secretos (mobs propios, 2 héroes propios: Chef y Steven, Scorpion y Bakugo, Reaper y Batman, Rey Hielo y Escarcha), diario de 6 páginas (Mentita, el Demonio, Gunter, el Lin Kuei), textos del jefe y trofeo;
  - en cada reino rompen el doble otros personajes: fuego en Hielo, Dulce y Glaciar; hielo en el Reino de Fuego; luz en la Nocheósfera;
  - al vencer al jefe se viaja al siguiente: se empieza de cero (gotas, mejoras y ayudantes) y el trofeo da Fuerza ×1,25 para siempre; los números de cada reino son 10^1,5 veces mayores (llega a billones y trillones);
  - núcleos explosivos (1 %): revientan un círculo de hielo, encadenan con otros núcleos y dejan una quemadura; vetas de oro (0,9 %): fuente de gotas (12 veces su valor). Se ven desde lejos (el núcleo late, la veta destella) y salen en el minimapa;
  - pausa con la tira de los 5 reinos, trofeos y tiempo total; rótulo grande del reino al llegar; tarjeta final con «Viajar a…»; los saves antiguos siguen en el Reino Helado.
- Economía (bot, juega mejor que una persona): Reino Helado 24-48 min según el personaje (antes 11-26), reinos 2-5 entre 35 y 75 min: ~4 h en total. Cambios: ayudantes a 300 s por nivel (antes 150), gotas ×0,6, tope de daño sostenido de los kits de área 2× (antes 3,5×).
- Lo que se probó y se descartó: trofeo ×2 de Fuerza y ×1,5 de gotas, también para los ayudantes → los reinos 3-5 se pasaban en 3-6 min.
- Probado: los 5 reinos con capturas, los 5 jefes (aparición, combate, victoria y tarjeta), el viaje y la pausa, explosiones y vetas de cerca, 7 personajes, móvil y partida normal después; sin errores.
- Puntos débiles: el núcleo y la veta reutilizan los mismos efectos en todos los reinos (solo cambia el color); los jefes nuevos usan los mismos ataques que el Rey Hielo con otros colores (carámbanos o bolas de fuego y púas); el título de la Nocheósfera (🌑) casi no se ve sobre fondo oscuro; la duración sigue variando según el kit y el reino (un personaje que no rompe el doble en ese reino tarda más).
- Pendiente: que el usuario lo pruebe; decidir si el modo da monedas o un logro al juego principal.


## Beta 2.0 con los cambios de ChatGPT (15-12-2026)
- El usuario trajo un zip («Asedio 2.0 · Alpha 8.2 · Origen») hecho por ChatGPT sobre el juego actual. Le gustan su base «Observatorio» y sus caras mucho más que la maqueta que le propuse (base de islas flotantes y caras siempre derechas: descartada).
- Se sube entera en `beta/` para que la pruebe (https://biithh.github.io/Jueguecito/beta/). Comprobado: sintaxis de todos los archivos; base, partida con habilidad, ulti y jefe; Reino Helado; base en móvil. Sin errores en consola.
- Pendiente: que el usuario la pruebe y diga qué entra en la «2.0» del juego principal.
- 15-12-2026, ronda 1 de correcciones de la beta: el usuario vio rediseños que no se parecían. Revisados los 138 personajes (original contra ChatGPT); 16 vuelven a su ficha original entera y 5 conservan la cara nueva con el cuerpo y el arma originales (lista en `beta/js/fieles.js`). Los destellos de las habilidades usan los colores de cada personaje; se quitan los añadidos genéricos a balas, tajos y rayos. Arreglado el ataque que seguía solo tras usar el clic derecho (también en el juego principal). Probados los 152 personajes de la beta sin errores.

### Beta 2.0 · rediseños de ChatGPT, 2.ª tanda (15-12-2026)
- Integrado el zip «Asedio-Beta-17»: 17 personajes rehechos por ChatGPT (`beta/js/figuras.js`) y quitados de `FIEL_TODO`. Mega Man con un solo cañón.
- Probado: los 152 personajes atacan, usan la habilidad y la ulti sin errores; capturas dentro de la partida de cada uno (incluidos los 6 Godzilla y la skin MonsterVerse de Mechagodzilla).
- Pendiente de que el usuario lo revise en el navegador.

### Beta 2.0 · plan aprobado por el usuario (15-12-2026)
El usuario quiere «fundir los tokens» (sin modo ahorro) y mejorar todo el juego con la estética de ChatGPT:
- Hecho: arreglos de Godzilla (cara al cargar), Wrecking Ball (bola cerrada, entrar/salir), invocaciones con aspecto propio, Shang-Chi, Inkling naranja.
- **Cómo se dibujan los personajes nuevos**: igual que los de ChatGPT, con una entrada en `gear` de `beta/js/figuras.js` («cuerpo arma colorA colorB») y un `case` en `beta/js/retratos.js` con sus piezas (`face`, `cut`, `eyes`, `mirror`, `oval`, `dot`, `gem`…). Los no humanoides (Pikachu, Nyan Cat, Skibidi Toilet, Kong, Ghidorah, Mothra…) llevan una función propia en `bespoke` (como `hamster` o `granite`). Probado con Zoro, Sasuke, Pikachu, Shrek y Freezer: quedan con el mismo estilo.
- **Todos con habilidades únicas** (que no se repitan entre personajes). Registro recomendado: `AIX` (`96-ias.js`).
- Pendiente: modos de juego nuevos y enemigos nuevos (con el estilo nuevo).
- **Personajes nuevos aprobados (115)**, por tandas de ~5, subiendo cada tanda:
  - Dragon Ball: Gohan (Bestia), Freezer, Cell, Trunks del futuro, Majin Buu.
  - Naruto: Sasuke, Kakashi, Itachi, Madara.
  - One Piece: Zoro, Sanji, Ace.
  - Jujutsu Kaisen: Megumi, Nobara, Yuta, Toji, Maki.
  - Kimetsu no Yaiba: Zenitsu, Rengoku, Inosuke, Nezuko.
  - Otros animes: Todoroki, All Might, Ichigo, Levi, Mikasa, Saitama, Genos, Gon, Killua, Giorno, Joseph, Power, Sung Jin-Woo, Yor, Fern.
  - Marvel: Black Panther, Bruja Escarlata, Loki (**con variante «Dios de las Historias»**, el final de la temporada 2), Venom, Rocket y Groot, Tormenta, Magneto, Ghost Rider, Moon Knight, Omni-Man.
  - DC: Wonder Woman, Flash, Aquaman, Joker (DC), Harley Quinn, Cyborg.
  - Overwatch / Arcane: Hanzo, Widowmaker, Winston, Kiriko, Junkrat, Jinx, Vi.
  - Nintendo / Pokémon: Luigi, Bowser, Donkey Kong, Pikachu, Lucario, Mewtwo.
  - Otros juegos: Knuckles, Tails, Spyro, Ratchet y Clank, Jefe Maestro, Lara Croft, Geralt, Dante, Cloud, Sefirot, Chun-Li, Raiden, Ezio, 2B, Jett, Leon Kennedy, Freddy Fazbear, Papyrus, Zagreus.
  - Dibujos: Marceline, Patricio, Homer Simpson, Shrek, Gato con Botas, Po, Stitch, Buzz Lightyear, Zuko, Toph, Korra, Samurái Jack, Bill Cipher, Perry el Ornitorrinco, Gumball.
  - Películas y series: Yoda, Mandaloriano y Grogu, Harry Potter, Gandalf, John Wick, Terminator, Neo, Eleven, Ghostface, King Kong, King Ghidorah, Mothra.
  - Internet: Skibidi Toilet, Nyan Cat.
  - IA: DeepSeek, Siri, Alexa.
  - Rechazados (no añadir): Tralalero Tralala, Bombardiro Crocodilo, Ballerina Cappuccina, Brr Brr Patapim, Chill Guy, Mistral, Miércoles.

## Beta · fichas (23-12-2026)
- Los 327 personajes conservan el dibujo de ChatGPT con la cara al frente, sin barriga, puños sin dedos y su propio tamaño. El intento de redibujar los cuerpos se descartó (no le gustó al usuario).
- Por dibujar: tanda 9, cuatro de la 8 (Jack Sparrow, Jason, Pennywise e Indiana Jones) y las 11-16.

## Beta · mapas, cápsula, base y minijuegos (23-12-2026)
- Hecho: 25 mapas de la alfa y mesa de mapas; cápsula de batalla; base nueva (isla de multiversos con grietas); 7 minijuegos; Monte Olimpo modelado en 3D con sus santuarios.
- Probado: base de día, de noche, en móvil, con efectos en «bajo» y en línea; todas las estaciones y minijuegos alcanzables a pie; los 7 minijuegos en ordenador y móvil; Olimpo con oleadas y sus 20 santuarios alcanzables.
- Los otros seis mapas propios (Duat, Maravillas, Atlántida, Bifröst, Nautilus y Oz) también están modelados en 3D; todo se alcanza a pie. En línea, probados Oz, Nautilus y Atlántida.
- Efectos de los personajes nuevos rehechos (`remates.js`): los 327 probados sin errores; el pico por fotograma queda por debajo de la ulti del Rey Hielo.
- Aliento atómico nuevo para cada Godzilla: metido el 24-12-2026 (`beta/js/alientos.js`).
- Sin probar: el sonido de los minijuegos de oído y el rendimiento en un ordenador real.

## Beta · efectos (24-12-2026)
- Hecho: seis alientos de Godzilla; luz y ondas nuevas (`luces.js`); 19 ultis rehechas (`nuevas-12.js`, `nuevas-13.js`); estela propia en todas las embestidas (`estelas.js`); ocho materias nuevas de explosión y «ki», «luz», «corte» y «viento» rehechas (`estallidos.js`).
- Probado: los 327 sin errores; en línea con seis personajes; efectos en alto y bajo, cinco mapas y móvil.
- Pendiente de ojo: colas de Naruto Barión y dragona de Bayonetta, algo planas; círculos verdes de la C de Broly; rayas verdes de la ulti de Doom Slayer.
- Sin probar: sonido de oído y rendimiento en un ordenador real.

## Beta · menú principal (24-12-2026)
- Hecho: logo modelado en 3D, entrada letra a letra, personajes que saltan a la isla, picado hasta la base, vuelta con Esc, ajustes encima del menú.
- Probado: ordenador, móvil en vertical y apaisado, teclado y ratón, jugador nuevo con tutorial, pausa en partida y en línea. Sin probar: sonidos de oído.

## Beta · portal entre mapas (24-12-2026)
- Hecho: apertura, reposo, aviso de que se cierra, cierre, caída, aterrizaje, flecha, cartel, puerta temporal y salto de las expediciones.
- Probado: los 32 mapas como destino, 8 ultis a medias, jefe en plena caída, móvil, efectos en bajo y en línea (simulado). Cuesta unos 4 ms por fotograma sin tarjeta gráfica. Sin probar: sonidos de oído.

## Beta · mejoras y jefes (24-12-2026)
- Hecho: pantalla y animación de las mejoras guardadas; entrada, mecánica propia, barra de vida nueva y remate de los diez jefes.
- Probado: los diez jefes con combate simulado de 95 s, 327 personajes sin errores, móvil, efectos en bajo y dos jefes en línea (simulado). Sin tarjeta gráfica, las escenas cuestan unos 30-39 ms de media por fotograma (16-22 antes de salir el jefe), con máximos de 50-70 y uno de unos 130 en el primer fotograma del dragón.
- Equilibrio: cambia. Hay ataques nuevos y ratos en los que el jefe recibe +50 % o solo el 30 % del daño. Falta jugarlo a mano. Sin probar: sonidos de oído.

## Alfa · Habilidades de los 138, uno a uno (24-12-2026)
- Hecho: vistas en capturas las cuatro técnicas (básico, clic derecho, C y ulti) de los 138 y rehechas las flojas; objetos modelados en Blender (`fx-lanza`: guadaña, mangual, peñasco, estandarte…); los efectos de cada técnica viajan ahora al invitado.
- Arreglado de paso: las balas teledirigidas hacían 0 de daño cuando los enemigos estaban en corro; errores del invitado al recibir estados de dibujo; tregua al soltarse del jefe del Reino Helado.
- Probado: los 138 en solitario sin errores; en línea (simulado, dos páginas), la C de 112 personajes usada por el invitado sin errores.
- Sin probar: tarjeta gráfica y móvil de verdad, sonido de oído, conexión real por internet y partida larga.

## Alfa · Sonido por capas y ronda 20 del evaluador (24-12-2026)
- **Sonido nuevo** (`156-sonido.js`): casi todo sonaba con un solo pitido por efecto. Ahora cada golpe, disparo y magia tiene cuerpo, 82 recetas, un timbre propio por personaje, eco según el lugar y ambiente en la base y en los mapas. En Ajustes se puede volver al clásico y bajar el ambiente. Medido (niveles, picos, sin errores en http ni con doble clic); **nadie lo ha oído todavía**: hay que probarlo con altavoces.
- **Cañón calavera de Sans** (C): disparaba en paralelo a la mira y no daba a lo apuntado; ahora cruza el punto de mira. El daño es el mismo, pero acierta más.
- Tajos con la punta afilada (antes cortada a escuadra), sombra de Duo con forma de búho, linterna de Doraemon con luz de verdad, ráfaga de The Aura Farmer en llamas, Gólem modelado en Blender, grietas del color del suelo también con efectos reducidos y rótulos de la base que ya no se pisan.
- Repaso automático de los 138 personajes (todas sus técnicas): sin errores.

## Alfa · Supermercado, rótulos que no se pisan y resto de la ronda 20 (24-12-2026)
- **Supermercado**: estanterías nuevas en Blender con género de verdad (cajas, bolsas, botes, latas, tarros), cabeceras de oferta, expositores de cartón y medallones por pasillo. Todo se alcanza a pie, ningún enemigo se atasca y los clientes rodean los expositores.
- **Cifras y rótulos del combate**: ninguno se escribe encima de otro, en los 138 personajes (`efTextos`). Si no caben, se quedan los rótulos y sobran las cifras.
- **Efectos repasados después**: danza de fuego de Tanjiro, brazo elástico de Luffy y Jake con volumen, ondas de voz y bocadillo de ChatGPT, y la bomba del Lich con humo de verdad también en efectos bajos.
- **Mapas**: cancha y piscina en azoteas de Shibuya, estelas de espuma en el lago del Campamento y piezas que salían negras corregidas en el Tren, el Barco, el Bosque, la Cueva y el Jurásico.
- **Propuesta (sin hacer)**: un recuerdo en la vitrina por cada mapa superado; hoy no se guarda qué mapas se han superado, así que haría falta un dato nuevo en el guardado.
- Rehechos: torbellino y martillazo de Cole (se ve al ninja dentro), estela de Rayo McQueen, danza de fuego de Tanjiro, salva de flechas de Link, uñas de Tusk, bastón de Gambito y aviso del círculo de MrBeast.
- **Reino Helado**: los avisos esperan mientras sale el título o el jefe; el contador de combo se lee.

## Alfa · Cosas que no se veían o no cumplían su texto (24-12-2026, noche)
- Hecho: once zonas que hacían daño sin dibujo (entre ellas las grietas de lava de Namek); bancos de la base en los que te sientas; tomatazos del Coliseo; rachas de los enemigos acelerados; panel del arma sin «NaN»; el escudo del Capitán América rebota de enemigo en enemigo; legendarias de Tron y Steven; «Multidisparo» y «Perforación» ya no se ofrecen a quien no le sirven.
- Probado: todas las mejoras, legendarias y evoluciones de los 138, una a una y con las cuatro técnicas, sin errores ni valores rotos.
- **Ojo, equilibrio**: el rebote del escudo y las dos legendarias dan ahora el daño o la cura que su descripción prometía (Steven: 6 de vida por compañero y lanzamiento). Si se notan fuertes, se ajustan los rebotes (4 y 3) o la cura.
- Propuesta: que «Multidisparo» y «Perforación» funcionen de verdad en Aang, Frieren, Genji, Doom, MrBeast, Bakugo y Piccolo.
- El juego principal y la beta tienen las mismas zonas invisibles; aquí no se han tocado.


## Beta · eventos de mitad de partida (24-12-2026)
- Hecho: invasiones desde otros mundos, aliados que se rescatan, avisos del juego nuevos y eventos de cada mapa redibujados (gusano, superláser, ventisca, géiseres, grietas de lava, tomates, barco, túnel, fieras, horda dorada, cofre). Las grietas de lava de Namek y otras diez zonas de Sub-Zero, Hornet y Subaru hacían efecto sin verse: ya se dibujan.
- Probado: 100 s simulados en 16 mapas, 327 personajes, móvil y en línea (simulado), sin errores. Sin tarjeta gráfica, la invasión cuesta unos 20 ms más por fotograma y la ventisca unos 7 (en bajo, más de lo esperado: 33 y 17 ms).
- Equilibrio: cambia. Hay más enemigos y más ayuda que antes. Falta jugarlo a mano y escuchar los sonidos.

## Alfa · Rondas 21 y 22: trazos con forma, proyectiles y entrada a los mapas (24-12-2026)
- Hecho: telón de entrada en cada mapa; noche de la base en efectos bajos; proyectiles, tajos, estrella de Mario, bomba de Isaac, lanza de hielo y Spinjitzu rehechos; puñetazos definitivos de Luffy y Deku y flecha de fuego de Sukuna con onda de aire; inventos de Doraemon y babosita modelados en Blender; esfera de ChatGPT; las rayas y arcos de grosor fijo de unos cuarenta personajes ahora se afilan.
- Añadido después: bolas de fuego con llamas, círculo de runas al conjurar, notas musicales modeladas, zarpazos con filo, chispas en forma de cometa, estallidos grandes que se abren y dejan ver, cascotes de verdad (Verde, Broly, Josuke), tinta de Enten y el suelo del concierto de Miku, que baila como un ecualizador.
- Añadido al final: portada con fotos del propio juego, menús de Logros, Pausa y Teletransportador, telón con el nombre del mapa, suelo chamuscado, brazo entero en la ulti de Luffy, puños perfilados, fuego de Tanjiro, humo blando en Peacemaker y McQueen, una sola cola en el Alien y cuenta atrás de la TNT por encima de los enemigos.
- Iconos: las 414 técnicas (y las de las variantes) tienen emblema propio en vez de una bola de luz.
- Textos: coma decimal en toda la partida, nombres de botón en vez de teclas en el móvil y rótulos que no se pisan.
- Probado: los 138 personajes en la prueba automática, sin errores; capturas en efectos altos y bajos. Sin probar: gráfica y móvil reales, sonido de oído y conexión real.
- Equilibrio: igual.

## Beta · fusiones (24-12-2026)
- Hecho: animación de unión propia de cada pareja (danza, pendientes Potara, Finn dentro de Jake, las dos IA girando), fichas con el estilo nuevo, aura, tiempo que queda, luces de la C y los cuatro ataques conjuntos redibujados con los mismos daños.
- Probado: 327 personajes, móvil y en línea (simulado) sin errores; de 0 a 11 ms más por fotograma sin tarjeta gráfica. Sin probar: sonidos de oído y con dos personas de verdad.

## Beta · variantes en el gachapón (24-12-2026)
- Hecho: las 70 variantes salen del gachapón (cápsula irisada), se canjean por fragmentos y se ven con candado en el vestuario; a quien ya llevaba una puesta se le queda.
- Probado: 4000 tiradas simuladas (ninguna repetida ni de un personaje que falte), las 70 variantes en partida, los 327 personajes y móvil, sin errores.
- Economía: cambia. Las variantes eran gratis y ahora hay que conseguirlas.
- Comprobado después: los diez jefes quedan expuestos en casi todas sus mecánicas (el Rey de los Huesos, 5 de 5); mejoras elegidas por el invitado, con el dedo, con efectos en bajo y desde un cofre; fusión con la G y ataque con la C desde dos pantallas (simulado).

## Beta · Hacha atómica rehecha y tamaños de los kaijus (24-12-2026)
- Hecho (pedido por el usuario): fuera el rayo curvo hacia el hacha. Kong se planta, el aliento de Godzilla choca contra el filo y lo carga, y entonces salta y golpea. Kong ya no parpadea transparente. Godzilla se ve más grande que Kong; Ghidorah, Mothra y los Mechagodzilla, a su escala.
- Probado: dos jugadores, con aliado rescatado, hacha ya cargada, los seis alientos, en línea (simulado), móvil y efectos en bajo, sin errores. Mismos daños (380 + 450 + 300).
- Solo cambia el dibujo del tamaño: el cuerpo que recibe golpes es el mismo.

## Beta · Cada personaje se mueve a su manera (24-12-2026)
- Pedido: «los personajes cuando andan medio que se deforman raro, eso quítalo» y «no todos los personajes andan, algunos flotan, o saltan».
- Causa: `Pulido.body` estiraba la ficha según la velocidad y `drawAvatar` la hinchaba un 3,5 % catorce veces por segundo. Quitado, también el aplastado leve de los enemigos (salvo las babosas).
- Nuevo `js/andares.js`: 19 estilos de movimiento, pasos según la distancia, capas sin sacudidas, sombra separada para quien flota, vuela o salta, y polvo solo de quien pisa.
- Comprobado: 411 personajes y variantes andando, en alto y en bajo, sin errores; los 327 con todas sus técnicas; en línea simulado. Unos 120 siguen con el paso normal (con su tamaño de zancada).

### 24-12-2026 (noche) · La caída, el maizal y las mejoras con emblema (alfa)
- Al morir, el personaje ya no desaparece: golpe congelado, vuelo, polvo, tendido con estrellas, cámara que se acerca, mundo sin color y foco; el panel del final deja ver la escena detrás.
- En línea: el compañero caído se queda en el suelo con un aro de lo que le falta, y vuelve con un estallido de su color. El aviso de fin de partida del invitado ya no se corta por los lados.
- Halloween: maizal con matas de maíz de verdad (hojas arqueadas, penacho y mazorcas) en vez de hojas en rombo.
- Las mejoras que hablan de una técnica llevan su emblema. En la derrota ya no dice «Todavía no llevas ninguna».
- `arte/cementerio.py` ya no reproduce al detalle los objetos sueltos de la foto guardada: para retocar una zona, pegar solo ese recorte y no regenerar `datos/cementerio.json`.

### 24-12-2026 (noche) · Ronda 24 del evaluador: nota 9,3 y su lista corregida (alfa)
- Hecho: textos que caben en sus cajas, pausa del móvil que no pisa barras, lanzas de fuego de Tanjiro, rótulo de MrBeast, esfera de Goku en vuelo, humo final continuo, Laberinto con esquinas unidas, caída con brazos sueltos y corro de enemigos, básicos de Kirby, Mob y Jimbo, aura de Tung Tung, barrera de Mob, seis emblemas, derrota del jefe, pirámide y lava de Cubos, combo del Deshielo, vestuario con pestañas, portales de Doctor Strange, barras de C y ulti y aviso del Topo bajo tierra.
- Encontrado de paso: los retratos de jefe del bestiario salían vacíos desde que los jefes caen del cielo. Arreglado.
- El Laberinto cambia algo su trazado: ya no salen tabiques dobles ni trocitos sueltos. No cambian daños ni recargas.
- Sin probar: gráfica y móvil de verdad, sonido de oído y conexión real.

## Beta · versus y repaso de personajes (25-12-2026)
- Versus: duelo al mejor de tres contra la máquina o en línea. Unos 370 duelos automáticos sin errores. Sin probar: que el rival se vaya a mitad y una conexión real.
- Repaso visual: guantelete de Thanos y unas 25 piezas mal puestas más.
- Fuerza (**cambia el equilibrio, pedido por el usuario**): subidos Kirby, Tracer, Lúcio, Escarcha, Spider-Man, David, Bugs, Duo, Johnny, Cuphead, Mono, Jett y Hanzo; bajados Alien X, Speed Blaster, Anakin, EVA-01, Sun Wukong y Ant-Man.

## Beta · Comprobación a fondo del online (25-12-2026)
- Probado con dos a cinco navegadores separados y conexión WebRTC real en la misma máquina: todos los personajes y variantes como invitado, 32 mapas, 10 jefes, invasión, aliado, portal, fusiones, versus, móvil simulado, red mala (90-130 ms y 6 % de pérdidas), cortes, recargas, pausa y partida llena. 0 errores del juego.
- Arreglado: la partida se congelaba si el anfitrión cambiaba de pestaña; el invitado se quedaba colgado si el anfitrión se iba; muñeco fantasma del que se va; quinto jugador atrapado; código que moría tras un corte; cápsula bloqueada tras un código malo; elección de mejoras bloqueada por un recién llegado; dependencia de unpkg.com; pantalla rota del invitado con Olimar, Naoya y Mechagodzilla; restos del personaje anterior al cambiar.
- El invitado ve ahora lo que antes solo veía el anfitrión: efectos de técnicas, balas con su dibujo, cartas de Jimbo, gemas de Thanos, rayos de Mercy y el Médico, herramientas de Hornet y sinergias.
- Dos copias del programa de escritorio (versión de Linux) conectadas entre sí: bien. El `.exe` no se ha podido abrir en Windows desde aquí.
- Sin probar: el servidor público de códigos y dos casas distintas con sus routers.

## Beta · Levantar, marcar, tirones (26-12-2026)
- Levantar al compañero y marcar cosas: probado con dos navegadores (red buena y mala) y con móvil simulado. 0 errores.
- Tirones: la textura más cara calculada en un solo fotograma baja de 88 ms (Cell) a 16 ms (Charizard); casi todas, menos de 10. Medido sin tarjeta gráfica.

## Beta · Vuelta a la base en línea (26-12-2026)
- Arreglado: el invitado no podía salir de la partida (Esc y ❚❚ no hacían nada) y se quedaba con un cartel oscuro hasta que el anfitrión volviera. Ahora tiene pausa con «Salir y volver a mi base» y su propia pantalla de final.
- Arreglado: al volver a la base la cámara se iba sola 4 segundos si habías cambiado de mapa. Solo debe hacerlo al elegir mapa estando en la base.
- El invitado ve ahora el minimapa y los tres botones de habilidades. Probado con dos navegadores, también con móvil simulado. 0 errores.

## Beta · Piernas, efectos flojos y sonidos (25-12-2026)
- Andares: ahora se ven las piernas y el balanceo de hombros; pantalón y calzado de cada uno.
- Efectos: segunda pasada a todos los personajes. Fuego dibujado (tonos planos y contorno), remolinos, círculos con runas, agua con mallas de luz, cráteres, pintura y charcos con volumen.
- Sonidos: censo de 392 personajes y variantes. Había 132 técnicas mudas y unas 500 voces sueltas de una sola capa. Ahora cada técnica muda tiene su mezcla, 102 ultis que solo llevaban el golpe genérico tienen capa propia, y los sonidos sueltos tienen cuerpo y volumen igualado.
- Probado: ataque, habilidad, C y ulti de los personajes visibles sin errores; el invitado oye las técnicas del anfitrión (dos navegadores). No cambian daños ni recargas.
- Sin probar: el sonido **de oído** (aquí no hay altavoces: solo está medido) y el rendimiento con tarjeta gráfica.

## Beta · Repaso para superar a la alfa (25-12-2026)
- Avisos en una esquina y marcador con el emblema de cada técnica; enemigos más vivos; caída y pantalla final; 17 ultis con dibujo propio; menús nuevos en ordenador y móvil.
- Llegada al mapa con su nombre, muralla de fuego del color de cada jefe, base despejada (carteles legibles) y mapas al día con la alfa: Laberinto con salas, Pantano encharcado, Barco, Supermercado y otros.
- Corrección de la comparativa: el «suelo sin dibujar» al entrar era de mi prueba, que se saltaba la cápsula; y el mapa de Nieve no estaba vacío.
- Probado: 328 fichas con ataque, habilidad, C y ulti sin errores; los 32 mapas con su jefe; en línea (dos páginas, conexión simulada) el invitado ve el mismo Laberinto y la muralla de su color. La muralla cuesta 2,4 ms sin tarjeta gráfica.
- Sin probar: dos casas distintas, móvil real y tarjeta gráfica.

## Beta · Enemigos integrados, ulti de Thor y cartel del móvil (25-12-2026)
- Enemigos y jefes sin contorno negro: línea fina del color de cada uno, sombra con su silueta y luz del mapa. Coste: 1-2 ms con 30 enemigos, sin tarjeta gráfica.
- Tormenta divina: rayos macizos, sello de runas, cráteres y banco de nubes alrededor de la pantalla. Mismos daños. Cuesta unos 6 ms más que antes.
- Base en el móvil: ninguna placa queda bajo los botones (medido junto a todas las estaciones, tumbado).
- Los personajes jugables conservan su contorno (dibujos de ChatGPT): decidirlo con el usuario.

## Beta · Rescate con gancho y cámara quieta al caer (25-12-2026)
- Nave modelada en Blender (cuatro turbinas que giran, torno, cable trenzado y garra). 3,7 s de principio a fin; con una tecla o un toque va 2,6 veces más deprisa.
- Probado: morir, rendirse, retos, mapa al azar, dos muertes seguidas, móvil de pie y tumbado, y dos jugadores (el invitado entra en la partida nueva y en la base).
- El invitado no ve la nave (solo el anfitrión o quien juega solo).

## Beta · Glaciar nuevo, mapas nítidos y nave para dos (25-12-2026)
- **«Rompe el glaciar»**: modo incremental rehecho entero (capas que se hunden, árbol de 43 mejoras, ingenios, ayudantes, era glacial, colección, abismo). Probado: los 5 reinos y sus jefes, todos los personajes 6 s sin errores, 45 minutos simulados con tres personajes, móvil tumbado, partida antigua, salir y volver, ausencia de 5 h. Coste: 25 ms de dibujo por fotograma sin tarjeta gráfica.
- **Mapas**: fotos a 2 px por unidad en baldosas y hojas de árboles y muebles a la misma nitidez; el mapa elegido va llegando ya en la base.
- **Nave**: recoge a los dos y lleva a otro mapa. Números de daño juntos con ajuste.
- Arreglado: rendirse o volver a la base sin haber caído daba un error (`Caida.rinde`).
- Sin probar: tarjeta gráfica, móvil real, sonido de oído y dos casas distintas.
## Beta · Laberinto con zonas, épocas nuevas, puerta temporal y suelo que se rompe (25-12-2026)
- **Laberinto amarillo**: más grande y con cuatro zonas nuevas. **Agencia del tiempo**: las nueve épocas hechas de nuevo y casi el doble de superficie. **Puerta temporal**: como la de la serie.
- **Grietas y cráteres**: ya no pisan casas, muros ni agua; se quedan en el suelo, levantan la hierba, tumban árboles y rompen cajas, barriles y rocas sueltas.
- Probado: todo se alcanza a pie, 20 personajes con ataque, habilidad y ulti en cinco mapas, móvil tumbado y dos jugadores con conexión simulada (mismos árboles y objetos rotos en las dos pantallas).
- `volcan` sigue sin modelar: no se puede elegir en la mesa de mapas. Pendiente de que el usuario lo pida.

## Alfa · Barrido de habilidades de los 138 personajes (25-12-2026)
Vistas en capturas la habilidad y la C de los 138, y rehecho el dibujo de las más flojas. Solo aspecto: ni daños ni recargas.
- **Con escena nueva**: Tron, Capitán América, Mario (champiñón), Lobezno (C), Lúcio, Hulk (peñasco), Bakugo (granada), Madeline (melena y copos), Shang-Chi (látigo), Genji (golpe veloz), Reaper, Link y Kirby (giros con el arma grande), Shadow (reloj y esmeraldas), Ryu (Hadouken), Mechamaru (robot visto desde arriba) y Copilot (el clip sobre su libreta).
- **En línea**: los 138 sin errores, y repetidos los 15 que han cambiado.
- **Sin probar**: gráfica y móvil reales, sonido de oído y conexión real.

## Alfa · Ronda 29 del evaluador: nota 9,75 y su lista corregida (25-12-2026)
- **Cascotes nuevos** (`arte/cantos.py` → `fx-cantos.webp`): ocho rocas partidas con costra y fractura, en todas las habilidades que levantan piedras (Hulk, Gólem, Kratos, Doom…).
- **Ultis**: el agarre de Vader revienta el suelo de una pieza y ya no tapa a los enemigos; Mario lleva la estrella y rayos detrás; sombra real en el taladro gigante; el kanji de Gojo sale por encima de él; el visor de Meta AI se lee sobre el destello.
- **Calidad baja**: cráter del meteoro del Mago y motivo propio en Mapache, Segador, Finn y Wrecking Ball.
- **Disparos**: limón de Mega Man, proyectiles pequeños rehechos (jeringas, estrellas, ki, cristal) y notificación de Duo más grande. En línea, el invitado veía una tarjeta normal en vez de la notificación: corregido.
- **Base**: nieve amontonada bajo el banco de mejoras (antes una hilera de dientes de sombra) y dirigible nevado en Navidad.
- **Agencia del Tiempo**: charcos con agua transparente en el patio medieval y canales del futuro con agua en vez de rayos. Puertas temporales y portales ya no salen bajo un árbol ni pegados a un objeto.
- **Oficina de la Agencia**: moqueta tejida con relojes de arena, pasillos hasta SALIDAS y recepción, rosetones de marquetería bajo los relojes de péndulo y la luz de una vidriera redonda sobre el suelo. **Destrucción**: brocal de piedra rota alrededor del reloj y lava con costra en los cráteres.
- **Claro del Laberinto**: cabañas de paja con briznas de verdad, toldos, faroles y banderines; mesa puesta y puchero al fuego; montacargas con planchas y franjas de aviso; huerta con seis cultivos distintos, cobertizo y balas de paja, nido, atalaya con el plano del laberinto y hamacas a rayas. Todo sigue en su sitio; solo hay un objeto nuevo que choca: la cesta de la cosecha.
- **Vestuario**: el título de la ficha sigue el aspecto elegido de Godzilla; icono nuevo de Kai; títulos en una línea en móvil.
- Repaso general antes de estos cambios: 138 personajes sin errores, solos y en línea simulada.

## Alfa · Base con jardines y repaso de las segundas habilidades (25-12-2026)
- **Base**: los cuatro jardines tienen césped a franjas, margaritas y cada uno su historia: croquet, merienda, cometa y carretilla de flores. En Navidad se recogen (la foto nevada sale de una base sin ellos).
- **Vestuario en pantalla grande**: el hueco que dejaba la ficha enseña al elegido paseando por la plaza (`paseoFicha`, `04-estado.js`).
- **Objetos que se ven volar** antes de caer: granadas, bombas y globo (`EF_LANZA`).
- **Efecto propio en vez de la nube genérica**: Rasengan, puño divergente, brazo de Piccolo, mazo de Jake, garfio-imán de Wrecking Ball, plátano de Gemini en píxeles, cartas de Gambito, diamantes de Ben, home run de Tung Tung y bala de combo.
- Solo cambia el aspecto: daños, recargas y alcances, iguales.

## Alfa · Rondas 25 a 28 del evaluador: nota 9,7 y su lista corregida (25-12-2026)
- **Base**: el Reino Helado tiene nieve en polvo que se deshace en el borde; de noche la plaza enciende la rosa de los vientos y los canales. En Navidad (8-12 al 6-1) hay islotes nevados.
- **Agencia del Tiempo**: las nueve épocas están rehechas en Blender. Futuro con aerodeslizadores, puesto de fideos, motos y dron; glaciar con orillas de nieve redondeada y puente de hielo; neveros vikingos sin formas cuadradas; letreros del Oeste legibles. Cada puerta temporal lleva el marco de su época y deja ver el destino al fondo.
- **Tren**: el paisaje ya no enseña la costura en la orilla del río.
- **Habilidades**: supertornado de Crash, flechas de Link que se clavan, aspas en la esfera de Naruto, sonrisa de oro que se abre en el suelo, arco y flecha de bloques de Steve, fogonazo de Bakugo, matriz de D.Va, perro cohete, zanahoria del conejo, ráfaga de Jotaro, carcajada de Grok, foto de Meta AI y nube de pelea del Joker. Catorce ultis que en calidad baja no se veían conservan ahora un dibujo ligero.
- **Vestuario**: ninguna ficha se desborda a 667, 844, 1366, 1440 ni 1920 de ancho. Iconos nuevos: bola de fuego y Rayo atómico.
- **Cambios que se notan al jugar**: el pantano encharcado se pisa sin frenar, y las puertas temporales piden un poco más de sitio libre para aparecer.
- **Sin probar**: móvil y gráfica reales, sonido de oído y partidas en línea con conexión real.

## Alfa · Rondas 29 a 33 del evaluador: nota 9,78 (26-12-2026)
- **Mapas**: los 14 mapas abiertos enseñan qué los cierra (arboleda, pinar nevado, farallón, manglar, cueva, calle cortada…). Shibuya con seis azoteas propias, puesto de guardia en el Jurásico, tiendas de campaña y tiro con arco del Camping rehechos, lava en bloques en Cubos.
- **Barco**: mar con el doble de detalle, remolino que gira de verdad, crestas de espuma, bestia y tentáculos rehechos.
- **Reino Helado**: cinco castillos distintos y su derrumbe, suelos propios, paso de basalto en el de Fuego y pradera más limpia en el primero para que se lea al personaje.
- **Jefes y menús**: muro de aurora por jefe, Coloso rehecho, un símbolo por logro, bestiario con pistas, 48 iconos de mejora y juego completo en móvil vertical.
- **Ataques**: repaso del ataque básico de los 138 y de las habilidades más flojas. Daños y recargas, iguales.
- **Sin probar**: móvil y gráfica reales, sonido de oído y partidas en línea con conexión real.

## Alfa · Ronda 34: armas de mano, técnicas flojas y tiendas (26-12-2026)
- **Tiendas de campaña** de lona cosida en Desierto, Cristal, Nieve, Jurásico, Sanctum, Ooo y Bosque, además del Camping.
- **Reino Helado**: en una ventana estrecha de ordenador la barra de progreso baja a una segunda fila y la ayuda de teclas ya no queda tapada.
- **Hojas nuevas**: katanas de Deadpool (se desenvainan desde la espalda), Tanjiro y Enten; cuchillas a segmentos de Eren. La escopeta de Doom Slayer se adelanta para que se vea entera.
- **Técnicas rehechas** (solo aspecto): «Tun tun tun» (el suelo suena como un tronco hueco), BFG (plasma con latigazos y cúpula hueca, sin humo) y la carcajada de Grok.
- **Primeras habilidades, repasadas una a una en los 138** (solo aspecto, mismo daño y recarga). Rehechas: Lobo (manada espectral), David (se desdobla en copias de color), Escarcha (flor y muro de hielo), Spider-Man (cartucho de seda), Tracer (bomba con reloj), Mob (aura psíquica de colores que levanta cascotes), Enten (peces de cola blanca), Piccolo (la espiral del Makankosappo se ve), Peacemaker (el estampido es un muro de aire), Rey Hielo (esquirlas en vez de burbujas), Luffy (muro de puños), Pac-Man (hilera de puntos) y Wrecking Ball (bola blindada que rueda de verdad).

## Beta · Aplicación de Android y minijuegos (26-12-2026)
- **Asedio.apk**: aplicación propia que baja el juego la primera vez y se actualiza con el botón del menú, igual que el `.exe`. Motor de dibujo propio encendido, pantalla completa, todos los hercios de la pantalla, botón atrás, exportar e importar la partida.
- «Turno en el Crustáceo», más llevadero al final. «¿Quién es ese personaje?»: siluetas enteras y foco que enseña un trozo, más pequeño cada vez.
- **Sin probar**: la aplicación en un móvil de verdad (fluidez, sonido y juego en línea).

## Beta · Pantalla de carga (26-12-2026)
- `js/precarga.js`: la base se carga bajo el menú y cada partida se prepara durante el vuelo de la cápsula, con un ensayo escondido de las técnicas del personaje.
- Medido (solo procesador, seis partidas, primeras veces de ataque, habilidad, C y ulti): fotogramas de más de 16 ms, de 29 a 2; el peor, de 40 a 17 ms. La entrada tarda entre 2 y 3,5 s de carga; de la cápsula al suelo, unos 7-9 s (antes 5-7,5).
- Comprobado: todos los personajes, los siete modos, expedición, nave, vuelta a la base, jugador nuevo, en línea simulado, los dos motores, ordenador y móvil. Durante el ensayo no se guarda nada.
- Arreglado: el aviso de los rayos decía «Mueve el ratón» en el móvil.
- **Sin probar**: en un móvil y un ordenador de verdad.

## Beta · Lo de la alfa: personajes, combate y mapas (26-12-2026)
- **Personajes** (solo aspecto): Hornet, Escopetera, Doom Slayer, Eren, Levi, Mikasa, Depredador, Kratos, Aang, Shang-Chi, Gemini, Invencible, rayo de los ojos y jaula de Linterna Verde. Grok, sin textos encima de las cifras. Los ninjas, Eagly y la granada de Bakugo ya estaban bien.
- **Combate**: tres formas de suelo roto con la luz de cada poder, seis balas de jefe nuevas y copas que se apartan con la ulti. Arreglado: las balas de los jefes salían medio transparentes.
- **Mapas**: quince al día con la alfa (agua, islote del Barco, mercado de Cubos, laboratorio de la Nave, planeta de la Estación, charca de El Claro). Agencia a nuestra manera: agua en cinco épocas, tumba de la barca del sol, charcos medievales y filo roto en el túnel del tiempo.

## Alfa · Ronda 35: explosiones, mapas con más vida y suelos que se rompen (26-12-2026)
- **Nota del evaluador**: 9,79, igual que la anterior. Corregido casi todo lo que señaló.
- **Mapas**: Estación amueblada por sectores (y vuelven sus 24 torretas, que habían desaparecido); Coliseo con coloso caído, jaula, patio de aprendices y balista; Barco con partida de dados, hamaca y mar que salta la borda; siete tiendas distintas en el Camping; lago y arroyo de la Nieve con hielo de verdad; criaturas modeladas en los tanques de la Nave; épocas de la Agencia con el borde roto flotando en el túnel del tiempo.
- **Explosiones**: las grandes son un racimo de bolas con humo y pavesas (antes, un borrón blanco). El suelo se rompe según de qué es: tierra, tablas, chapa o losas; en el mar, chapuzón.
- **Habilidades** (solo aspecto): bomba del Lich con nube y calavera, Makankosappo, Giga Drill Break, tarta del Chef, definitiva de Link, puntería de Sans, yunques de Bugs.
- **Cambios que se notan al jugar**: los muebles nuevos de la Estación y el Coliseo chocan (algo más de cobertura), y en el Barco se pisa un poco más de cubierta.
- **Sin probar**: móvil y gráfica reales, sonido de oído y partidas en línea con conexión real.

## Alfa · Mapas sin huecos (26 y 27-12-2026)
- **Cubos**: la montaña nevada tiene cumbre (abetos, agujas de hielo, charca de pesca y campamento de escaladores). No se pisa: solo se ve.
- **Bosque**: siete rincones con su senda: osera, prado de colmenas, ciervo de bronce, carromato de un viajero, tronco caído, pozo de los deseos y ajedrez de piedra. Los habitan un oso, un caballo, un viajero y abejas.
- **Jurásico**: siete rincones: pozas termales con dos géiseres y pasarela, torre de guardabosques, autobús de la visita volcado, esqueleto de cuello largo, tocón de ámbar, peñasco con nido y huellas llenas de lluvia.
- **Cristal**: siete rincones: aldea de geodas, forja, órgano de cristal con grada, gólem dormido, capullos en su tela, círculo de runas y jardín de arena.
- **Halloween**: siete rincones: galeón fantasma con su capitán, círculo de invocación, banquete de fantasmas, laboratorio con relámpagos, reloj caído que anda hacia atrás, carromato de la vidente y calabazar.
- **Desierto**: siete rincones: cohete estrellado con su campamento, globo a medio hinchar, mosaico enterrado, excavación con sarcófago y obelisco, salinas de colores, observatorio y torres de rocío con huerto.
- **Nieve**: siete rincones: pista de patinar con patinadores, guerra de bolas entre dos fuertes, iglús, espada de un gigante, invernadero, mamut en el hielo y tobogán en espiral.
- **Camping**: seis rincones: minigolf de cinco hoyos con molino y dinosaurio, prado de las estrellas con telescopio, castillo hinchable, casa del árbol con tobogán, guiñol y círculo en la hierba.
- **Pantano**: siete rincones: hidroavión amarrado, cabaña de la curandera con su caldero, orquesta de ranas sobre nenúfares, tortuga dormida con un jardín en el caparazón, huerto de plantas carnívoras, aldea de setas y hoguera de los tótems.
- **Reino Champiñón**: ocho rincones: taller de karts con dos coches a medio montar, cañón de estrellas, tren de juguete que da vueltas entre bloques con letras, huerto de fresas gigantes, carrusel, piano de suelo que suena al pisarlo los vecinos, fábrica de bloques con su cinta y casa tetera.
- **Sanctum**: ocho rincones: cápsulas de sueño en corro, árbol corazón que late, reloj de los dos soles, pista de motos voladoras, portal en ruinas, termas de siete colores, antenas que escuchan el cielo y nido de ciervos de luz.
- **Base, fuera de la muralla**: la franja que rodea la ciudadela (antes solo hierba) tiene senda de losas, hiedra colgando del risco, gallinero con gallinas, ovejas en su aprisco, ropa tendida, leñera, calabazas, manzanos, viña, girasoles, mirador con catalejo, muelle con una grúa que sube cestas desde las nubes, un pescador de nubes, tienda con hoguera, bancales, corros de setas, banderines, globo en reparación, nido y molinillos. De noche se encienden los farolillos; en Navidad la nieve cuaja a parches sobre cada cosa. No añade choques. Sin probar en móvil real.
- **Namek**: los doce islotes pequeños tienen escena: cuerno del viento, catalejo sobre un mapa de estrellas, criadero de mantas, corro de tambores con fuego azul, torre faro, almeja gigante con perla, siesta con hamaca y sombrilla, varadero, nido de huevos pintados, campanas de colores, rana de piedra y merienda.
- **Ondas**: fuera los anillos apilados que parecían una diana (Shadow, Lúcio, Thanos y fusiones); queda la onda principal.
- **De cerca** (solo se ve): el robot de D.Va con volumen, el hacha de Kratos modelada (`fx-hacha.webp`, `armas.py frio`) y sus cristales, el rayo de Thor sale del martillo, gas de Eren, barritas de blindaje, escudo y recarga en cápsula (`efBarrita`), y el polvo ya no tapa la cara de Godzilla ni a Sonic. McQueen y Bob Esponja redibujados con volumen, D.Va a pie con ficha propia (`HEROES.dvapie`), respiradero del Impostor modelado (`fx-rejilla.webp`), escudo de Mechagodzilla en cúpula y las partículas `rgba(…)` gordas son ahora vapor (`EF_HUMO`). Rey Hielo, Gunter, su gatito y su huevo, el Lich y Arsène (la Persona de Joker) redibujados con volumen (`fqLuz(g)` da la luz dentro de la ficha girada). También el pelo de Hulk (`hkPelo`) y de Broly, el casco de Genji, la telaraña de Hornet y los zarcillos del Caballero. El pelo común de las fichas (`fnHair`) lleva ahora mechas desde un remolino propio de cada peinado y mechones de dos caras según la luz: lo ganan unos 45 personajes. Steve de píxeles, Batman con capucha y capa por paños, cresta de David Martínez y canas de Doctor Strange; las fichas sencillas (`hair`) usan las mismas mechas (`fnPeina`). Caballos de Johnny y Gyro redibujados (`drawHorse`), gorro de Jimbo con tela fruncida, raíces de Naoya y garfio de Wrecking Ball. Cintas de tela que ondean y se retuercen (`fnCinta`, 132) para Ryu, Naruto, Scorpion, Sub-Zero y los cuatro ninjas. Coletas con mechas y puntas sueltas (`fnCola`, 132) para Frieren y Miku, turbante enrollado y hombreras de Piccolo, puño de roca de Cole y pista de hielo modelada de Gunter (`arte/pista.py` → `fx-pista.webp`). Misiles modelados con llama verde de Doom, brazos de Jake del color de su cuerpo y siete retratos reencuadrados. Melena de la Escopetera, alas plegadas de Mercy y grieta de Jonesy con su torbellino y canto de cristal. Definitivas repasadas otra vez: Superman vuela con cono de vapor, estela roja y azul y discos de vapor al romper la barrera del sonido; el dragón de Tanjiro aparta el agua con la cabeza; los rayos cruzados de los Cazafantasmas son haces de protones; Desdentao abre alas de membrana y no de plumas; bolas de acero de Gyro grabadas y la del Ball Breaker de oro con calavera y espiral áurea; columna de luz de Mercy; esfera de voz de ChatGPT con cielo y nubes; metaverso de Meta AI con baldosas de cristal que se colocan solas, cubos con volumen y gafas de realidad virtual de verdad; Spinjitzu de Kai con tres brazos de llamas, billetes en vez de naipes y cheque sin franjas en MrBeast, chorro de Cuphead sin dientes, Peacemaker sin alas de más; las ascuas del fuego son chispas alargadas.
- **Habilidades retocadas** (solo se ve; no cambia nada del equilibrio): la Pluma de Madeline da alas de oro que baten mientras dura, el parry de Cuphead enseña con naipes rosas que sigue activo, la merienda de Finn está modelada, el yoyó bomba se ve y la sonrisa de oro ya no tiene el borde a esquinas.
- **Detalles**: charcos medievales con ondas, ruinas carbonizadas en el Reino de Fuego y bomba del Lich más ligera.
- **Se nota al jugar**: los objetos nuevos chocan y las sendas quitan algún árbol, así que cambia un poco la cobertura en el Bosque y el Jurásico.
- **Cubos**: doce rincones de bloques: molino con la rueda en el río, casa calabaza, setas gigantes, casa en obras con grúa, casa del árbol, observatorio con su rosa de estrellas, serrería, cuatro mosaicos (uno a medio poner), excavación con fósil, casa de té con carpas, estación al pie del volcán y caravana. Con vecinos trabajando.
- **Claro del Laberinto**: diez rincones de oficio: telar con tintes, astillero con una canoa a medio hacer, enfermería, horno de pan, pozo, colmenas con lavanda, pista de vallas, tiro con arco, leñera y muro de los nombres con velas. Con quien teje, corre, dispara y canta junto a la hoguera.
- **Caballos** (solo se ve): el Oeste tiene caballos ensillados atados a los postes y dos tirando de la diligencia (chocan), y los de Johnny y Gyro son ahora modelos que galopan con sus patas, dejan huellas de herradura y mueven la cabeza al esperar. La melena de Gyro ya es pelo.
- **Época vikinga**: el fiordo rompe en la orilla con olas que llegan y se deshacen, el agua lame los drakkars y ha desaparecido la raya de tono junto al borde del mapa.
- **Edad Media y prehistoria**: dos caballos comen en la paja del establo (chocan) y quien pisa el manantial, el oasis o el charco del Oeste hace ondas, también los enemigos.
- **Rayos** (solo se ve): nacen de la boca, los ojos o el pecho sin la bola ni las púas que tapaban a quien dispara (Cíclope, Vegeta, Broly, Iron Man); fuera los óvalos finos que los recorrían en Cíclope e Iron Man, ahora hay hebras y esquirlas de luz. El Gigante de Hierro suelta chapas de blindaje con remaches al volverse máquina de guerra.
- **Golpes cuerpo a cuerpo** (solo se ve): al acabar el tajo el arma se recoge hasta su postura en vez de saltar, el golpe siguiente sale de donde estuviera y los brazos nacen siempre del hombro (`heldSwingRot` en 16-animaciones, `fnHombro` en 132-fichas).
- **Gesto al disparar** (solo se ve): quien ataca a mano limpia adelanta una mano y luego la otra (`VD_MANO` en 131-vida), y el tiro nace de esa mano, del cañón de Doraemon o de la pistola de Mercy (`VD_CANON`, `balaLado`). Rosco de aire de Doraemon y lanza de maná de Frieren nuevos.
- **Marcador**: con el jefe arriba la cámara sube más y el reloj también se transparenta; la flecha del portal y la de las gemas van por dentro de los paneles (`bordeHud`).
- **Ondas de choque**: cuatro formas más (`arte/ondas.py pluma sello alma risa`): plumas (Mercy, Duo), sello mágico (Strange, Reigen, Frieren), zarcillos (Caballero, Batman, Subaru) y dentadura (Lord Sonrisa, Joker). La de luz ya no es un aro perfecto y la de tinta pesa menos.
- **Pantallas y marcador** (ronda 37): el verde queda solo para la acción principal y las salidas van en gris; títulos a la izquierda en el móvil apaisado; descuentos del gachapón sin pisar botones; ficha del vestuario con las cuatro barras en dos columnas en vertical y colores oscuros aclarados (`colLegible`); al subir de nivel los paneles de abajo se guardan; las barras claras se oscurecen bajo el texto (`barCol`); el botón de la segunda habilidad pone «Segunda» en el móvil; los rótulos de la base no se quedan bajo la munición.
- **Habilidades** (ronda 37): Spinjitzu de Cole y Zane en brazos de roca y de hielo (sin aros), remolino de Kirby con garganta oscura, amplificador de la Rockera con neón (se ve a oscuras), estelas de Batman casi negras, sello de Doom y pared de Lúcio más limpios, gritos del águila por encima de ella, y las cifras de golpes seguidos se abren en abanico.
- **Jefes**: canto de luz con su propia silueta (`boFilo` en `137-jefes.js`), para que no se confundan con el mapa; las esquirlas de la Torre pasan a azul eléctrico (`zafiro`), que en rosa parecían pétalos.
- **Mapas** (ronda 37): faraón con sombra de ojos y barba trenzada en la piedra; leña de la Nieve con la nieve posada en cada tronco; colina de Halloween con escalera de losas; charca del norte del Pantano con lenguas de tierra, helechos y un tronco hundido; Glaciar con iglús sin costuras y tundra que se deshilacha en la nieve; Oeste con hierba que entra y sale de la calle, charco azul y una calavera de res de verdad.
- **Barco**: la vela ya no se vuelve transparente entera al pasar por debajo; se abre un claro difuso solo alrededor del héroe.
- **Efectos** (ronda 37): el fuego del Dragón son lenguas de llama y no terrones; Shadow se ve dentro de su explosión; símbolo del reloj de Ben en verde firme; flecha de Steve con plumas; el fotograma de Naoya enseña las perforaciones de la película.
- **Líquidos y avisos**: el charco de la botella de Gunter es líquido con canto, brillo y gotas (`efPringue`); los avisos de Reigen salen más espaciados; los fuegos lejanos del laberinto tienen núcleo.
- **Manchas negras de los mapas**: eran caras a la misma altura. Corregido de raíz en el taller (`kit.py`) y rehechos los sitios donde se veían: cruces de las lápidas (Halloween y Ooo), rejas del Coliseo, esquinas de vallas del Claro y de Cubos, calabazas y faroles de Cubos, señales del paso a nivel de Shibuya, vigas de la Nave, mesa de Hogwarts, casa-seta del Reino, hojas de la orquesta del Pantano y cruces del campo de prácticas de la base. Los nenúfares del huerto de la Nave tienen su corte y alguna flor.
- **Alfa, zona de pruebas de la base**: ahora es un patio de armas (`arte/patio_armas.py`): tarimas con diana bajo los muñecos, dos calles de tiro de ladrillo con flechas, estera de curas con botiquín, pendones y hierba; en Navidad, con nieve modelada (`ARENA_NEVADA=1`).
- **Alfa, Estación**: consolas con pantallas, teclados y palancas, butacas, armarios de ordenador, depósitos de agua y suelo con rejillas, registros abiertos y goteos (`arte/naval.py`, kit que comparten la Estación y la Nave). Las consolas y armarios nuevos chocan.
- **Alfa, jefes**: los avisos de meteorito tuestan el suelo y enseñan la sombra del pedrusco, y al caer estallan; el Glaciar lanza carámbanos y no bolas de fuego (campo `hielo` del peligro). Daños y tiempos, iguales.
- **Alfa, habilidades** (ronda 39 del evaluador, 9,82): estrella tallada del Capitán América, chispazos de Jay, fogonazo de la Escopetera, terminal de Grok, anillos de Shang-Chi legibles en la nieve, puñetazo de Thanos cuando faltan gemas, alcances grandes a mechones (`efLinde`) y ondas de luz a pincel (`efAroLuz`).
- **Alfa, menús**: en el móvil vertical el vestuario enseña qué hace la habilidad sin desplazar, todos los nombres al mismo cuerpo y el personaje centrado en el final con récord.
- **Alfa, Nave**: consolas del puente con sus butacas, cocina, futbolín, estantería y mantas en los camarotes, generadores, bobinas, carritos de herramientas, sacos del huerto, escarcha en criogenia y suelo con registros, rejas y escotillas. Los muebles nuevos chocan.
- **Alfa, Fin del mundo**: el reloj central se ha partido de verdad: fallas de lava melladas, de ancho distinto y con el canto carbonizado, que se ramifican por la calzada (`esfera_rota` y `raja` en `arte/agencia.py`, `arte/apaga_lava.py`).
- **Alfa, Opciones**: tres grupos con icono (Sonido, Imagen y Partida) en dos columnas. En el móvil apaisado «Volver» y «Cerrar» ya no se van al desplazar (también en Logros, Sinergias y Mejoras).
- **Alfa, Gachapón**: el canje es un álbum de cromos con el color de la rareza, el precio en una chapa y una barra de lo que falta; los nombres largos encogen en vez de aplastarse.
- **Alfa, D.Va** (solo se ve): el MEKA tiembla, traga luz y suelta chispazos antes de estallar, y sus pedazos se quedan unos segundos por el suelo (`dvResto`).
- **Alfa, Tracer** (solo se ve): al Rebobinar desanda de espaldas el camino real de sus últimos tres segundos, con las flechas de rebobinar y la luz cerrándose al llegar (`rwViaje` en `162-alardes.js`).
- **Alfa, Shibuya: vida de barrio** (`barrio()` en `arte/shibuya.py`, `barrio` en `146-fotos.js`): mosaico de carpas, patio de farolillos con mesas, terraza de café, rincón de patín, máquinas de baile (se encienden al paso de quien baila), nueve máquinas de cápsulas, cabina de fotos, furgonetas de té con perlas y de peces dulces, quiosco y maletas en el andén, músico callejero, obras con mini excavadora, coches y motos aparcados, buzones, charcos que reflejan los neones y suelo con pétalos, hojas y folletos. Lo sólido choca (mesas, máquinas, furgonetas, quiosco, vallas, coches aparcados): **obstáculos nuevos**, repartidos por las aceras y las dos calles del sur.
- **Alfa, rayos y ondas sobre nieve y arena** (solo se ve): en los suelos claros (`efClaro()` en `150-efectos.js`) los rayos de Thor, Jay y compañía llevan cuerpo de color y canto hondo, y las ondas pálidas se pintan con su tono más oscuro; antes casi no se veían.
- **Alfa, Frieren** (solo se ve): el «Zoltraak concentrado» es ahora la misma lanza de maná de su disparo básico en grande (filo violeta que tiembla, corazón blanco e hilos trenzados) y no una línea recta celeste. Y su ulti por fin es un campo de flores: matas azules modeladas (`arte/prado.py` → `fx-prado.webp`) que brotan del centro hacia fuera y se mecen.
- **Alfa, Sonic** (solo se ve): la estela del Spin dash y de la carrera se pinta de azul también sobre nieve y arena, donde solo quedaba una raya negra.
- **Alfa, Doctor Strange** (solo se ve): el Látigo eldritch es una correa trenzada que se afila, con sellos ensartados; sus círculos son naranjas (antes morados) y los de la ulti, verdes.
- **Alfa, el Gólem de Hielo se lee mejor** (solo se ve): los avisos de sus carámbanos son azul hondo con el suelo oscurecido sobre la nieve, el carámbano cae con el aire rasgado detrás (no en copias) y al dar se hace añicos sobre una placa de hielo que se funde (antes, cinco bolas blancas y hollín). El marcador conserva su fondo aunque el jefe pase por debajo.
- **Alfa, menos aros iguales** (solo se ve): cuando un mismo golpe da a varios enemigos a la vez, de cada uno saltan esquirlas de luz en vez de repetirse un aro por cabeza (`efSalta` en `150-efectos.js`); el rayo de Cíclope se ve rebotar de verdad; los hexágonos del suelo quedan solo para Perplexity.
- **Alfa, Opciones en el móvil apaisado**: título y «Volver» fijos arriba y solo se desplaza la lista; antes el botón tapaba un interruptor.
- **Alfa, Colegio: rincones nuevos** (`rincones()` en `arte/hogwarts.py`): baúles a los pies de las camas, gramófono que suena, poción derramada, rincón de lectura, corro de setas, estanques con nenúfares, macetas y manguera del patio, partida de ajedrez con piezas caídas. Baúles y demás cosas sólidas chocan.
- **Alfa, patio de armas**: los rótulos MUÑECOS, LÍNEA DE TIRO y CURAS son tablas pintadas con letras claras (se leen aunque les caiga una sombra) y en Navidad la arena está helada, con zonas pisadas junto a los muñecos y las calles de tiro. En el Fin del mundo, el gran reloj tiene cinco fallas y se sigue leyendo como reloj.
- **Alfa, ultis** (solo se ve): el escudo del Capitán América está modelado (`arte/escudo.py` → `fx-escudo.webp`), cae sobre el campo, se clava y deja su huella; la Hellzone Grenade de Piccolo pierde la burbuja y gana suelo en penumbra, charcos de luz y guijarros que saltan; el «¡Ataque total!» de Joker cruza por arriba y no tapa el combate; sus rótulos y los golpes de Rigby ya no se pisan. El meteorito del Fin del mundo parece un meteorito.
- **Alfa, ultis y menús (leves de la ronda 40)** (solo se ve): Tung Tung canta «TUN TUN TUN ¡SAHUR!» alrededor mientras dura su ulti; el viento de Naruto son hebras de aire cortante y la espiral de Tusk una cinta de oro con bulto (antes, dibujos planos); el búho de sombra de Duo ya no se monta con él ni los avisos pisan el grito; el «OOOOOOH!» de Mordecai crece y se apaga. Canje: nombres en blanco, primero lo que tienes más a mano y barra de progreso visible; Sinergias con las parejas alineadas; Dificultad en una línea.
- **Alfa, repaso de avisos y ultis** (solo se ve): el daño por segundo de los muñecos va en una placa a sus pies (antes se apilaba con la cifra del golpe y la barra de vida); el aviso rojo de los meteoritos del Dragón se pinta también por encima de su aliento de fuego; los hexágonos quedan solo para Perplexity (se quitaron de las ultis del Ingeniero, Bola, Gigante de Hierro, Depredador, Iron Man, D.Va, Médico y del escudo de Reinhardt); el «¡PERSONA!» de Joker ya no lo tapa el ala de Arsène.
- **Alfa, Cueva de cristal rehecha** (`arte/cristal.py`): el suelo tiene estratos con cantos de luz, dunas de polvo de cristal y losas de basalto; de la gran geoda salen ocho filones de cristalitos que recorren la cueva, y unos latidos de luz corren por ellos (`FT_DATA.cristal.venas`). Nuevos: pozas escalonadas que humean, esqueleto de una bestia, amonites gigante, estalagmitas y columnas irregulares (ya no son un panal). El amonites (parte), el cráneo y las estalagmitas chocan; algunas rocas han cambiado de sitio. Los paseos de mineros y vecinos esquivan las rocas nuevas.
- **Alfa, Nave y Ciudad**: en la criogenia, el hielo son placas con borde y escarcha fina en vez de manchas; las consolas del puente dejan sitio al casco. En el mercado de Ciudad cada puesto vende lo suyo (fruta, pescado, flores, loza) y las guirnaldas cuelgan de cuatro postes que ahora chocan.
- **Alfa, Estación**: literas con mantas arrugadas y las cosas de cada cual (libro, cascos, un osito), cúpula del cañón con gajos remachados, y el rótulo BASTIÓN AURORA despejado (sin rejilla debajo).
- **Alfa, vehículos de habilidad** (`arte/vehiculos.py`, ahora 1536×512): el avión de Copilot es un reactor con planchas, flaps y turbinas, con la franja de colores pegada a la curva del fuselaje; carrito de golf y bomba con cantos redondeados. Copilot y Grok pierden los hexágonos.
- **Alfa, Camping**: nenúfares con nervios y borde ondulado en el lago y, junto a la playa, un plano del campamento (lago, pinos, senderos, tiendas y «estás aquí») donde había un tablero que parecía un arenero.
- **Alfa, Sanctum**: huertos nuevos (trigal con siega y gavillas, girasoles, coles, calabazas y flores en franjas), abejas y brisa; diez cestos y obstáculos pequeños nuevos que chocan.
- **Alfa, Empuje de la Fuerza**: la onda dobla de verdad lo que hay debajo (`efLente(g, x, y, R, ancho, fuerza)` en `150-efectos.js`: copia el fondo una vez y lo pinta por anillos) y lanza las piedras que flotaban. Kratos ya no suelta llamas rosas.
- **Alfa, ondas de presión**: `rfx({ k: 'emlente', x, y, R, life, w, a, arc })` dobla el aire sin pintar nada (Hulk, Peacemaker, Broly). Reservarlo para rugidos, palmadas y estampidos. No ponerlo donde salgan balas a la vez: las deforma (probado con las notas de Miku).
- **Alfa, trigales de Sanctum**: espigas de verdad (granos en dos filas y barbas, `espigas` en `arte/cultivos.py`) que se doblan con el viento, en vez de tiras de paja.
- **Alfa, remates de ultis**: las ramas de Claude se esquivan entre sí, no se salen del aro y acaban en flor; Pac-Man lleva alrededor un corro de puntos que se va comiendo y dice cuánto le queda a la superpastilla (y al invitado en línea los fantasmas ya no le parpadean desde el principio); la noche de Gemini se recoge al irse; barras macizas de ChatGPT en la nieve y esfera centrada; bombas de Copilot con cráteres desiguales; las bolas gigantes de Ryu y Johnny, al topar con algo, se aplastan, dejan la marca y revientan hacia atrás en hebras; la estela de Eagly nace en punta.
- **Alfa, humo y cráteres**: la hoja `fx-humo` es ahora humo calculado en volumen (`arte/humo.py`: densidad en 3D y luz que se pierde al atravesarla); la usan todas las nubes de polvo y humo del juego. Las grandes pasan de un momento a otro fundidas. El cráter en suelo blando es un hoyo hondo con las paredes en capas (`arte/crateres.py tierra`) y en la nieve tiene el labio blanco y la tierra al fondo (`… nieve`, `EF_FIRME.nieve`). La nube de los clones de Naruto se abre por el centro para que se vea quién sale. Los amarillos ya no dejan mancha mostaza (`rkHondo`: su tono hondo es el ámbar y, sobre nieve o arena, solo luz).
- **Alfa, Barco**: borregos de mar abierto nuevos (`arte/olas.py` → `fx-olas.webp`, `efOla`): cinco olas en cuatro momentos, sin repetir la misma mancha; el muelle del faro queda por encima de la resaca. **Shibuya**: los clientes de la furgoneta rosa ya no pisan el tejado.
- **Alfa, Topo**: la «Trampa de túnel» es un pozo modelado (`arte/madriguera.py` → `fx-madriguera.webp`, zona `evoz` con `fx: 'zhpozo'`): se abre, deja a los de dentro en sombra y se cierra. **Gurren Lagann**: el taladro lanzado, más grande y con hebras espirales. Mismo daño y radio.
- **Alfa, Sonic**: la estela del Spin dash y de la carrera es viento enroscado por el giro (`ctCinta`), ya no una barra. Jonesy, Deadpool, Link y Giro no abren grietas en el suelo al lanzar una granada, una bomba o un yoyó (parecían raíces).
- **Alfa, proyectiles gigantes**: la pompa de Bob Esponja (tinte, pompitas dentro, revienta en gotas) y el shuriken de Zane (carámbanos a los lados de su paso, estalla en esquirlas); la lágrima de Isaac se estampa y deja su mancha. Un proyectil con `remate: 'zh…'` lanza ese efecto al acabarse (`11-bucle.js` → `162-alardes.js`). Mismo daño y mismo radio de golpe.
- **Alfa, Nave**: los rótulos «PUENTE» y «BODEGA 2» del suelo, aclarados (no se leían).
- **Alfa, grietas**: las del Topo, Deku, Reinhardt, Hulk y demás se recortan contra casas, puestos y rocas (`efSinMuros` vale también con el lienzo trasladado).
- **Alfa, Supermercado**: entrada nueva (medallón, filas en las cajas, máquinas de bolas, cohete, fotomatón, taquillas, reciclaje, cestas; `entrada_()` en `arte/super.py`). Obstáculos nuevos: esas máquinas y muebles.
- **Alfa, Tren**: huellas de los viajeros en los nueve coches (`rastros()` en `arte/tren.py`), gramófono que gira con notas, gato que duerme y sombra del tren con su silueta (`trSombra`). La foto va recortada a `caja` (1080×3912, RGBA).
- **Alfa, clones de Naruto** (`zcPuf`, `162-alardes.js`): nube de humo al aparecer y al deshacerse cada clon. Solo dibujo.
- **Alfa, ulti de Luffy** (`lfAplasta`, `112-gears.js`): el puño gigante revienta el suelo donde llega; los cráteres de Gear 3, 4 y 5 usan la rotura modelada. Solo dibujo.
- **Alfa, Barco**: doce arrecifes de roca con espuma, resaca viva alrededor de cada escollo, del faro y del pecio (`arte/resaca.py` → `fx-resaca.webp`; repetirlo si cambia `orilla`), islote del tesoro junto al remolino, que ahora lo rodea (`shIslote`). El islote no choca.
- **Alfa, ulti de Claude** (`clRamas`, `clFlor`, `54-claude.js`): el pensamiento crece en ramas que se bifurcan hasta el borde y florecen; las flores laten al paso de cada cura. Solo dibujo.
- **Alfa, ulti de ChatGPT** (`gtEspectro`, `55-chatgpt.js`): dos espectros de audio enrollados marcan el alcance del Modo voz y se estiran con cada palabra. Solo dibujo.
- **Alfa, ulti de Gemini** (`gnCielo`, `98-gemini.js`): la Constelación abre en el suelo un trozo de noche con vía láctea, estrellas que titilan y fugaces; las líneas son hebras de luz. Solo dibujo.
- **Alfa, ulti de Peacemaker** (`pmHumo`, `87-peacemaker.js`): Eagly deja humo de exhibición rojo, blanco y azul, y cada zarpazo lleva golpe, polvo y garras más grandes. Solo dibujo.
- **Alfa, ulti de Chihiro** (`92-enten.js`, `etLaca` y `etEnso`): el Espejo carmesí es un estanque de laca cerrado por un trazo de tinta, con dos carpas grandes nadando por debajo, ondas y el tiempo que queda en el borde. Solo dibujo; no marca ningún alcance.
- **Alfa, bolas gigantes contra un obstáculo** (`zrRompe`, prefijo `zr`): las ultis de Ryu, Gyro, Tusk y la esfera desaparecían en seco al tocar un tronco; ahora se aplastan y se deshacen en lenguas de su color. Solo dibujo. Propuesta de equilibrio, sin aplicar: que ahí suelten también su explosión final, porque la ficha de Ryu dice que lo atraviesa todo.
- **Alfa, ulti de Deadpool** (`162-alardes.js`, `zd`): estallido de viñeta en el suelo, rojo y a tinta con trama de puntos, y las dos katanas abriéndose en aspa. Solo dibujo.
- **Alfa, ultis de Pac-Man y Gyro** (`162-alardes.js`, `zp` y `zg`): la superpastilla enciende en el suelo un laberinto de recreativa que se abre desde él, con sus puntos; el Ball Breaker traza el rectángulo áureo cuadrado a cuadrado con su espiral y la bola deja un surco. Solo dibujo. Propuesta de equilibrio, sin aplicar: la bola gigante de Gyro se deshace, sin su explosión, en cuanto toca un tronco o un poste, así que en mapas llenos la ulti dura muy poco.
