# PROGRESO de la alfa

Historial del encargo de `alfa/ENCARGO.md` (27-12-2026). El estado del momento está en `alfa/RELEVO.md`. Lo anterior, en el
`PROGRESO.md` de la raíz (entradas «Alfa»).

## 18.ª ronda de los ocho personajes (2 de enero de 2027)
- **De espaldas ya no parecen de frente**: el tigre tiene las orejas de punta, la nuca rayada y el nudo del pañuelo a un lado, y agacha la cabeza en vez de echarla atrás; el gorila lleva una bandolera con un broche en la paletilla y una franja de plata a lo ancho.
- **Gólem**: el golpe se ve donde da (`gohit`: estrella de cristal, piedra y esquirlas en cada enemigo alcanzado), el puño acaba donde alcanza y lleva placa, cristales y runas. Fuera las losas curvas que parecían chapas (también en el gorila). Los dos golemitas salen uno a cada lado.
- **Fuego del mismo tipo que el meteorito**: aliento y entrada del dragón del Rey, y chorros del concierto de la Rockera.
- **Escopetera**: dragón rojo con el doble de cuerpo, patas y cola en llama; al disparar es él quien se mete en el cañón.
- **Maestro**: hacia arriba, las garras barren por delante y nada le cruza la nuca. El eclipse nace más alto.
- **Rockera**: el solo mantiene ondas de color gordas hasta el final. **Médico**: con la Supercarga, las jeringas dejan estela de oro; sin ella, azul. **Chef**: la sartén va por delante del aire que levanta, la nata ya no suelta humo marrón y el muslo desaparece antes. **Rey**: los dos dobles no se montan uno encima del otro; las nubes del quilin dejan ver el suelo.
- **Bosque**: los golpes y disparos pasan por encima del pedestal del centro (`FT_BAJO`, `146`). Andar sigue bloqueado.
- Después de cerrar la ronda: la estela de la sierra del **Médico** sale de la hoja y acaba en ella (`179`), y las herramientas de captura y modelado pasan a `alfa/herramientas/` (antes solo existían en la sesión).

## 17.ª ronda de los ocho personajes (2 de enero de 2027)
- **Roca de verdad** (`arte/tresd/brote.py`, `penasco.py`; `t3Brotes` en `179`): el Pisotón y la ulti del Gólem levantan brotes modelados de piedra y cristal que rompen el suelo y se vuelven a hundir (antes, cucuruchos); los del gorila toman el color del suelo del mapa. Las grietas también.
- **Gólem**: hacia arriba, el puño se abre a un lado y su golpe queda detrás de la cabeza (`t3Atras`).
- **Escopetera**: el dragón ya no se le enrosca como un flotador; sube en espiral y nada entero sobre su hombro, mirando a donde apunta.
- **Mago**: la bola de fuego nace con relieve, no como un disco crema. **Rockera**: chorros de fuego afilados con chispas en vez de gotas. **Quilin**: el rayo de entrada baja en haces.
- **Maestro**: eclipse del doble de tamaño, por encima de la cabeza; espectros pequeños y a un lado de su presa. **Rey**: los dobles nacen dorados y no se le pegan (`sep` en `acMueve`).
- **Médico**: tres jeringas clavadas como mucho, sierra con mango a tamaño fijo. Con golpes seguidos, el enemigo ya no se queda blanco.
- **Gólem, puñetazo**: puño más grande y lascas del suelo justo en el borde de lo que alcanza. **Chef**: cada cuchillada se nota y la sartén ya no le tapa la boca. **Médico**: el charco se ve hasta el final.
- **Marcador**: con la ventana estrecha, la ficha ya no se mete bajo el reloj.

## 16.ª ronda de los ocho personajes (2 de enero de 2027)
- **Fuego que da luz** (`ASTRO` −2, `175`): las explosiones ya no son bolas pintadas; el calor sale de dentro (blanco, amarillo, naranja, rojo) y solo el humo tiene sombra. Meteorito y bola del Mago.
- **Quilin**: pisotón y cascos levantan volutas de tormenta; fuera los rayos del suelo y el garabato del hocico.
- **Escopetera**: las llamaradas que no hacen daño ya no llegan a nadie, y el dragón la ronda a buen tamaño toda la ulti.
- **Chef**: mantel sin la fuente central bajo sus pies (`fx-mantel-solo`, `arte/mantel_solo.py`), bocados que llegan por un lado y se encogen en la boca, y cuchillo de dos tonos que destella al girar.
- **Médico**: la cruz cae sin que nada la tape; el rótulo sale con el impacto. **Rockera**: focos más estrechos, de dos en dos colores. **Gólem**: golpe limpio, sin tira marrón. **Tigre**: el zarpazo sale por delante de la cara.

## 15.ª ronda de los ocho personajes (2 de enero de 2027)
- **Médico**: las jeringas se clavan cada una en un sitio y con su ángulo, hasta cinco a la vez: el enemigo acaba lleno de ellas. El cañón escupe un fogonazo de medicina.
- **Rockera**: el concierto arranca con ocho chorros de fuego de color alrededor de la tarima; los focos ya no queman el centro.
- **Chef**: la tarta revienta en una corona de nata, y la mesa sigue viva mientras cura: cada segundo la fuente brinca, suelta vapor y vuela un bocado a cada compañero.
- **Gorila**: puños con nudillos que crecen al descargar y losas arrancadas del suelo.

## 14.ª ronda de los ocho personajes (2 de enero de 2027)
- **Cada uno con su onda** (`T3_ONDAS`, `175` y `179`): losas que se levantan (Gólem), corro de descargas (Mago, quilin), aro limpio con eco (Médico, Chef), barras de sonido (Rockera) y llamas (Escopetera). Antes, el mismo aro de fuego en todos.
- **Explosiones con volumen**: bolas con luz, sombra y vida propia que suben, se enrojecen y acaban en humo oscuro (`ASTRO` −2). Ninguna pasa por delante de un jugador (`t3Cerca`).
- **Rayos y grietas continuos**: la cinta gira en cada codo y nace fina y transparente (`RAYO`, `q[2]` = 1 por el principio, −1 por el final); las grietas ya no doblan a escuadra.
- **Quilin**: cabeza un 20 % mayor, crin pegada a la nuca y gola en el pecho (parecía un pegaso); su pisotón abre un anillo de nube de tormenta.
- **Médico**: la cruz flota sobre la cabeza y la ulti arranca con un fogonazo limpio. **Rey**: golpea girando el cuerpo entero. **Escopetera**: retrocede con cada tiro. **Chef**: el cuchillo deja estela. **Mago**: cada choque de su estrella se ve. **Rockera**: el altavoz se rompe en altavoces.
- **Gólem**: el puño y su onda se ven justo hasta donde hieren. **Maestro**: los espectros se colocan detrás de su presa. Los ocho ya no se vuelven transparentes al recibir daño, y los enemigos 3D arden por detrás.

## 13.ª ronda de los ocho personajes (2 de enero de 2027)
- **Quilin (ulti del Rey)**: crin y cola con mechones de tres tonos (antes, ruido fino quemado a cian) y cuerpo vivo: cada disparo es una embestida con las astas y una patada; quieto respira, escarba y mueve la cola. El pisotón levanta nubes de tormenta unidas por rayos en vez de pinchos con pie de piedra, que eran los del Gólem.
- **Cambios de forma**: `rbMorf` (`176`): el cuerpo de antes se enciende y se encoge en 0,09 s y el nuevo sale de esa misma silueta, pasa de largo y se asienta. Ya no se ve al mono entero ni a medio animal. Gorila con cresta de mechones.
- **Explosiones que no tapan**: el meteorito del Mago, la Supercarga y el arranque del concierto se abren por el centro desde el principio; los enemigos y el personaje quedan siempre por encima. La cruz de la Supercarga cae detrás del Médico. El concierto abre con doce fuegos artificiales en vez de una estrella plana.
- **Lo que se ve es lo que hiere**: la sierra del Médico barre el ancho justo del golpe y el puñetazo del Gólem es una onda en el puño, no una cuchilla más ancha que su alcance. Los golpes del tigre y del águila chispean en el enemigo.
- **Chef**: tarta al 60 % y al lado de la cara; los 48 cuchillos de la ulti salen en tres brazos que giran (en 0,15 s; mismo daño). **Mago**: círculo mágico macizo. **Rockera**: el altavoz revienta en tablas y astillas.
- **Maestro**: capa en jirones, cresta y púas de hombro por la espalda. Los estallidos salían estirados un 23 % en vertical; corregido para todos.

## 11.ª ronda de los ocho personajes (2 de enero de 2027)
- **El arma llega cuando sale el daño**: al atacar, el cuerpo gira hacia el blanco casi al instante; el puño del Gólem hace el daño 0,05 s después de pulsar, con el brazo ya estirado; la sierra del Médico pasa por delante cuando hiere; el primer golpe del Rey lleva la vara al frente; el águila da un aletazo con las dos alas y saca las garras; el dragón levanta la cabeza y ondula al echar fuego.
- **El Rey cambia de forma de cuatro maneras**: zarpazos (tigre), caída que revienta el suelo (gorila), remolino de viento (águila) y espiral de fuego (dragón). En la ulti, el quilin alzado patalea y junta la tormenta bajo los cascos hasta que pisa.
- **Ultis que no se apagan a la mitad**: el dragón ronda a la Escopetera los 6 s (se va con cada tiro y vuelve) y el Médico lleva detrás un sol de rayos y un chorro más ancho. Los altavoces de la Rockera se van de un salto y encogen, sin volverse transparentes.
- **Explosiones y polvo**: una sola masa que se abre y se deshace en humo, sin bolas sueltas. El ataque de la Rockera son tres ondas gordas de color.
- **El Mago** sujeta el báculo apartado de la cara; su bola de fuego crece en la gema y sale de ahí.
- El cráter del Gólem es más pequeño y pisa menos decorado. Los árboles se aclaran también cuando tapan el cuerpo del personaje, no solo los pies. El cuchillo del Chef tiene mango rojo y lomo.
- **Falta**: que el usuario lo juegue con su gráfica y su móvil.

## 10.ª ronda de los ocho personajes (2 de enero de 2027)
- **Qué se nota**: las explosiones son racimos de bocanadas redondas que se abren, se vacían por dentro (siempre se ve quién hay en medio) y acaban en humo; las usan el meteorito, las bolas de fuego, el cierre del eclipse (moradas) y el polvo de todo golpe contra el suelo (del color del terreno). El aliento del Rey dragón, el de la Escopetera y la cola del meteorito son chorros de fuego continuos. La Rockera abre su ulti con una estrella y el Médico con una cruz de luz (antes abrían cinco con el mismo erizo), y el Médico arde en dorado los 8 s. El peñasco del Gólem sube por encima de la cabeza sin taparla. La marca de vuelta del Maestro es una mano de sombra sobre su charco, que encoge con el tiempo que le queda. El Chef ya no se queda transparente al servir el banquete.
- **Cambio que afecta a todos los personajes**: los enemigos en 3D sobresalen hacia arriba y un disparo o un tajo que los cruzaba por el pecho o la cabeza no daba. Ahora cuenta todo el cuerpo que se ve (`eAlza` en `06-combate.js`; lo usan `coneHit` y el choque de balas de `11-bucle.js`). Los daños no cambian; se acierta algo más disparando por encima de un enemigo.
- **Qué fallaba**: el surco del puño del Gólem se veía como un palo negro; las púas del gorila y los cristales del quilin tapaban al personaje.

## 9.ª ronda de los ocho personajes (2 de enero de 2027), sin tocar daños ni alcances
- **Golpes de todos**: fuera las bolitas («palomitas»). Un toque común (`t3Toque`): estrella de dos capas con el color de cada uno y astillas en la dirección del golpe. Fogonazo de la Escopetera de lenguas afiladas (`t3Fogata`).
- **Restos del dibujo antiguo**: medidos técnica a técnica. Chispas, gotas y ondas sueltas de los seis pasan al estilo nuevo (`o.p3`, puesto por `t3Nace`); la roca del Gólem ya no saca esquirlas planas.
- **Mago**: bola de fuego rehecha (cometa con cola) y se apaga con un estallido contra un muro (`balaMuere`, `t3apaga`; solo aspecto). Anillo de fuego continuo antes del meteorito. De frente, el báculo va al lado.
- **Maestro**: el espectro crece desde el charco y se coloca por encima del rival, de cara; púas del eclipse cortas; capa con volumen y corona derecha de espaldas.
- **Rey**: vara visible desde cualquier lado, tercer golpe sin la banda, final de la ulti con tres rayos y onda, plumas de color desde las alas, gorila sin parche. **Chef**: melena hasta el gorro. **Gólem**: el peñasco se rompe en tierra parda.
- Las formas del Rey y las piezas de las ultis se piden al aparecer: los primeros segundos salían con el dibujo viejo.

## 8.ª ronda de los ocho personajes (2 de enero de 2027)
- Chispas: ya no son bolitas, son astillas de luz con cola (`ROCAS` con `q[3] = 1`, `t3Chispas`). Los tajos acaban en punta.
- Médico: la jeringa se clava modelada y se vacía; Supercarga sin huevo: aro que se vacía con el tiempo, cruz en el suelo y dos cruces en órbita; la estela de la sierra va detrás de la hoja; la jeringa explosiva ya no tapa al enemigo.
- Mago: el orbe es una estrella arcana con cola (pieza nueva `ASTRO`); báculo más bajo y adelantado, con el cristal azul desde cualquier ángulo.
- Gólem: el puño está extendido y crece cuando sale el daño. El peñasco se parte al acabar, no en el primer enemigo.
- Chef: la sartén toca cuando sale el daño. Rockera: las ondas nacen en las cuerdas.
- Maestro: tres cortes en vez de la zarpa; los espectros se ponen detrás del rival; marca de vuelta mayor. Rey: aliento de dragón de lenguas que corren desde los dientes, plumas mayores que salen de las alas, el quilin se alza sobre su sitio.

## Preparación (27-12-2026)
- Normas antiguas movidas a `beta/CLAUDE.md`; normas de la alfa en `alfa/CLAUDE.md`; seis agentes en `.claude/agents/`.
- Candidato a mejora para otro encargo: **Rey Hielo** (sus animaciones son anteriores al trabajo en Blender).

## Prioridad 1 · Que el control no se quede enganchado (27-12-2026)
- **Qué se nota**: al salir del agua de Namek o del hielo de Ooo se recupera la velocidad; al volver de la pausa, de las mejoras o de otra ventana el personaje responde a la primera; un portal en mitad de un salto ya no te lanza por el mapa nuevo.
- **Qué fallaba**: 30 casos de `estados.js` en la versión anterior. Los peores: Goku y Linterna Verde clavados para siempre si soltabas la habilidad en pausa; viajar en pleno salto, gancho, dominio o ulti de Bakugo te llevaba a las coordenadas del mapa anterior (hasta 1500 unidades); el joystick seguía empujando tras perder el foco; las teclas pulsadas se olvidaban al cerrar un panel.
- **Inventario de estados que quitan el control**: mantenidos (`kiCharge`, `forgeHold`, `spinCharge`, `inhale`, `building`, `web`, `diveHold`, `projPlan`) → los acaba `releaseAbility`, ahora también sin foco o con la partida parada. Con recorrido (`jump`, `zip`, `tunnel`, `projRun`, `sgFly`, `bkUlt`, `dash`, `rush`, `storm`) → reloj propio y `cortaMov` al viajar o caer. De tiempo (`animLock`, `domCast`, `pose`, `windup`, `mechDrop`, `wet`) → reloj del jugador; se vacían al caer.
- **Pruebas**: `node alfa/pruebas/terreno.js`, `estados.js` (admite `--movil`) y `red.js` (dos páginas con 40 ms de retraso y 5 % de pérdidas).
- **Sin comprobar**: red entre dos casas reales y móvil físico.

## Prioridad 2 · Choques comunes (27-12-2026)
- **Qué se nota**: las rocas y troncos juntos se rodean o te paran, pero ya no te metes dentro ni apareces al otro lado; en un rincón el personaje se queda quieto en vez de temblar; las embestidas resbalan igual a 20 que a 60 fotogramas; tras un salto, gancho, parpadeo, portal o reaparición siempre caes en un sitio del que se sale andando. Objetos y portales salen donde se puede llegar.
- **Qué fallaba**: `pushOutSolids` empujaba de cada obstáculo una sola vez y el último podía meterte en el anterior (hasta 28 unidades en Cristal); los traslados no comprobaban el destino. `choques.js` daba 117 fallos entre Bosque, Cristal y Ooo con radios 16, 24 y 26.
- **Cómo queda** (`js/163-choques.js`): contactos del más hondo al menos, recorrido a trocitos desde el último sitio bueno, y zonas del mapa por las que cabe cada radio. Enemigos incluidos: con 150 en pantalla, 26 estaban dentro de algo en Cristal y ahora ninguno.
- **Coste** (150 enemigos, sin dibujar): de 3,1 a 0,2 ms por fotograma en Bosque, de 4,2 a 0,2 en Cristal, de 5,5 a 0,1 en Ooo.
- **Pruebas**: `choques.js` y `plantel.js` (los 138 personajes con clic derecho, C y ulti en Cristal: 1242 usos). En el Barco, la cubierta que se inclina sigue empujando un poco al que se apoya en una esquina.

### Repaso independiente del control
- El agente `movilidad` probó 96 casos en agua y hielo, los 138 personajes con pausa, foco, viaje y caída, 135 toques de móvil y 24 casos en cooperativo con 120 ms y 10 % de pérdidas: no se rompe. Encontró que Tron reaparecía montado en la moto y se iba solo unas 750 unidades; ya no (`P.cycle = 0` al caer).

## Prioridad 3 · Maestro de las Sombras y Rey de las Bestias (27-12-2026)
- **Qué se nota**: dos personajes nuevos al final de «Ataque y daño» (140 en total), abiertos desde el principio y fuera de tiradas y canjes. El Maestro (`umbrarca`) enciende en el cuerpo una fisura por cada enemigo que derriba y las gasta en espectros; vuelve a sus marcas. El Rey (`reybestias`) alterna el combo de bastón con tigre, gorila, águila, dragón y Quilin.
- **Cómo elegirlos**: vestuario → «Ataque y daño» → al final. La C (Corte de espectros / Mil pelos) sale entre las mejoras al subir de nivel, como en todos.
- **Archivos**: reglas y dibujo en `js/164-umbrarca.js` y `js/165-reybestias.js`; piezas de Blender en `arte/umbrarca.py` y `arte/reybestias.py`; 25 sonidos propios en `156-sonido.js`; seis emblemas propios.
- **Reglas** (`pruebas/nuevos.js`, también con `--movil`): 0-6 cargas, marca caducada o tras pared, baja por otra causa, invulnerables, C con Q (seis espectros como mucho), morir y viajar; tres golpes, interrupción del tercero, cuatro formas y su caducidad, Q en plena forma, rayo sin repetir objetivo. 1040 saltos del Maestro y 360 del Rey en Laberinto, Cristal, Claro y Nave: nunca dentro de nada ni al otro lado de una pared.
- **Cooperativo** (`pruebas/red-nuevos.js 1|2|3`, 60 ms y 5 % de pérdidas): invitado con cada uno, dos Maestros y dos Reyes en formas distintas; las dos pantallas coinciden y nadie cobra bajas ajenas. Menos de 200 bytes por jugador. De paso, tras cualquier salto del invitado la posición se corrige antes.
- **Guardado**: un guardado antiguo conserva personaje, monedas, desbloqueos, fragmentos y skins; después de jugar con ellos la beta abre sin errores con lo mismo (en ella, el número guardado cae en otro personaje suyo).
- **Equilibrio** (`pruebas/equilibrio.js`: jugador automático, 4 min, cinco semillas): daño medio Maestro 42 000, Rey 35 000, Lobezno 44 000, Genji 32 000 (con tres semillas, Joker 44 000 y Ben 10 67 000). Único ajuste: el golpe de los espectros, de 11 a 13, porque contra el jefe se quedaba corto. Ninguna forma del Rey pasa del 30 % de su daño.
- **Esperar o gastar**: guardar la C del Maestro hasta seis sombras hizo un 5-10 % más de daño que soltarla siempre; con el jefe delante y pocas bajas conviene lo contrario. El Rey sin saltar nunca aguanta el tipo (30 000-45 000), pero tarda más con el jefe.
- **Rareza propuesta**: Maestro, **Legendario** (hay que leer el campo y guardar cargas); Rey, **Legendario** (cinco formas completas). No se ha tocado la economía.
- **Sin comprobar**: sensaciones de jugadores reales, móvil físico y dos casas distintas.

## Prioridad 4 · Mapas (27-12-2026)
### Primera pasada: que cualquier tamaño llegue a todas partes
- **Qué se nota**: un personaje grande (Gólem, Godzilla…) ya entra en el sur de Cristal, en la orilla de lava de Ooo, en el invernadero de la Estación, en los corrales del Claro y en todo el Laberinto. En Cristal, las setas pequeñas se pisan y sueltan esporas de luz.
- **Qué fallaba** (`pruebas/mapas.js`, plano de cada mapa con radios 16 y 26): el grande no llegaba al 9 % de Cristal, al 8 % de Ooo ni, según el azar, hasta al 16 % del Laberinto. Los dos puntos candidatos del encargo se confirman: (609,2509) y (2103,2999).
- **Cómo se ha arreglado**: `ensancha` en `arte/empaquetar.py` lima el choque de lo que estrecha un paso (13 unidades como mucho y casi siempre menos de 9) y nunca mueve ni quita nada; se aplica solo al empaquetar. Las zonas grandes con todas las entradas justas tienen ahora una de 76 o más. En el Laberinto, `muAbre` cuenta con el personaje grande y los muebles se apartan 60 de las paredes.
- **Sin choque ahora**: las setas pequeñas de Cristal (`setita` en `arte/cristal.py`) y la punta de la cola del esqueleto de Ooo. El dibujo sigue igual.
- **Quedan a propósito** rincones de menos de 12 000 unidades² donde el grande no entra (detrás de los rayos X de la Estación, el jardín de plantas carnívoras del Pantano, el callejón del coche de Ciudad…). No sale nada dentro.
- **Regresión corregida**: desde la prioridad 2, en el Tren los parpadeos e impulsos de muchos personajes no avanzaban y gastaban la recarga. También se quedaba fuera quien saltaba a las vías: ahora vuelve a bordo con su golpe de «¡Las vías!». Lo encontró el agente `movilidad` y lo vigila `choques.js --parte alcance` en los 25 mapas.

### Segunda pasada: que nadie se enganche y que los enemigos lleguen
- **Prueba nueva**: `node alfa/pruebas/recorre.js [--mapa a,b]` pasea al Gólem con las teclas de verdad por diez caminos de cada mapa y luego suelta enemigos en tres sitios. Resultado en todos los mapas y en seis épocas de la Agencia: ningún paseo enganchado y casi ningún enemigo parado (2 de unos 1300).
- **Qué fallaba con los enemigos**: en el Bosque, con el río en medio y el puente lejos, un corro entero se quedaba en la orilla (la ruta solo se calculaba hasta 2600 unidades). En Desierto, Nieve y Estación, los gordos se clavaban en pasos por los que no cabían.
- **Cómo se ha arreglado**: la ruta cubre todo el mapa (en Claro y Laberinto, 4160); los enemigos chocan con el escenario con algo menos de cuerpo (`chqCuerpo` en `163-choques.js`) y se encogen un poco si tocan dos cosas a la vez; la ruta da por cerrados los huecos de menos de 34 y los que quedan junto al borde del mapa (`PF_HUECO`). Coste medido: el mismo de antes.
- **Objetos del suelo**: siempre salen donde se pueden recoger, también con personajes grandes.


### Tercera pasada: jefes, hordas, portales, base y Reino Helado
- **Qué se nota**: el jefe ya no te encierra en un rincón. Su arena se coloca en el sitio más despejado que haya cerca, los muros que caen dentro se apagan mientras dura (quedan como un velo morado con motas) y vuelven al derrotarlo. En el Reino Helado te deslizas por los bordes inclinados del hielo en vez de clavarte.
- **Pantano**: era el mapa con peor comienzo (solo el 12 % de los alrededores se podía pisar y un paso junto al gran mangle no dejaba salir al grande). El foso del árbol ahora es un **vado** claro que se cruza andando, con nenúfares y ondas en los pies; los barriles y cajas están pegados al tronco. No se ha quitado nada. El canal del este sigue siendo hondo y se distingue por el color.
- **Comprobado**: `choques.js --parte mundo` (inicio, portales, viajes y arena con sus muros) en los 25 mapas; `recorre.js --horda 40` (lo mismo que la segunda pasada, pero con cuarenta enemigos detrás); todas las estaciones de la base con cualquier tamaño.
- **Laboratorio**: herramienta «Ver los choques» (apagada de serie): pinta lo que de verdad choca encima del mapa.
- **Objetos apartables**: no han hecho falta; ningún paso depende ya de mover o quitar nada. Quedan como idea.
- **Retirado de los mapas en todo el encargo**: nada.

## Prioridad 5 · Jugabilidad y sonido (28-12-2026)
### Oleadas con plan (experimento, solo en Normal)
- **Problema** (`pruebas/ritmo.js`: jugador automático que se mueve de tres maneras): en las oleadas 1 a 4 servía exactamente lo mismo, retroceder con todos a un lado; de media quedaban 223° libres alrededor.
- **Cambio**: las oleadas 2 y 7 llegan por dos lados opuestos y se avisa del hueco (a mitad cambian de eje); en la 4 y la 8 unos tiradores se apostan junto al objeto que tocaba y se decide si ir a por ellos. En los descansos se dice qué viene después, también el jefe. Mismos enemigos, misma cantidad y mismo ritmo.
- **Medido** (seis semillas en Bosque y Nieve): el resultado de la partida es parecido; dar vueltas sin mirar se castiga igual que antes y el hueco es más estrecho y está señalado. Un jugador automático no mide diversión: falta que lo prueben personas.
- **Para quitarlo**: `OL_ON = false` en `js/166-oleadas.js`. En pasillos sin sitio para el hueco la oleada sale como siempre.

### Cartas, primera C, daño y final de partida
- **Cartas**: la línea de abajo dice el valor real que cambia («+15 % de daño», «1 de 3») y separa lo que se nota siempre de lo que cambia el clic derecho, la ulti o añade la tecla C.
- **Al conseguir la C**: un globo junto a su barra (en móvil, «Nueva» sobre el botón) hasta que la usas o pasan 25 s. No abre ningún cuadro.
- **Daño desde lejos**: una garra roja señala alrededor del personaje de dónde ha venido el golpe.
- **Final**: «Lo que más te ha herido» con sus porcentajes y una sola pista sacada de la partida (mejoras sin elegir, ulti cargada sin usar, vida perdida de golpe o el punto débil de quien más daño hizo). Repetir sigue siendo inmediato.
- Todo en `js/167-cartas.js`.

### Sonido: menos cansancio
- **Medido** con `pruebas/sonido.js`, que graba la mezcla de verdad y cuenta lo que se pide, suena y se descarta. Antes → ahora, en 6 s:

| Escena | Antes | Ahora |
| --- | --- | --- |
| Gemas en cadena | 88 pitidos, 73 % de la energía en agudos | 31 toques en escala, 9 % |
| Racha de 72 bajas | 72 golpes y 144 pitidos añadidos | 37 golpes y un toque cada cinco bajas |
| Ulti de Escopetera | misma versión seguida 21 veces | ninguna |

- **Cómo**: lo que se repite se va apartando (fuerza y brillo) y vuelve entero al callarse; daño propio y avisos abren un hueco breve en la mezcla; los golpes de un compañero suenan más bajos y desde su lado; ya no se pierde un aviso porque el otro jugador hizo sonar lo mismo. Los sonidos del personaje se calculan antes del primer toque.
- **Corregido de paso**: el tono de la Rockera variaba al azar en cada nota; ahora sale afinado.
- **Menús**: familia propia (abrir, cerrar, elegir, cartas, entrar y partir). La portada ya no usa la fanfarria de subir de nivel ni el portal mezcla ulti y magia; abrir las cartas tampoco repite la fanfarria.
- **Ajuste nuevo**: Opciones → «Sonidos que se repiten» (Vivos, Medidos, Discretos). El estilo Clásico queda como estaba.
- **Sin comprobar**: no puedo escuchar. Las medidas comparan niveles y repeticiones, pero falta que lo juzgue un oído, sobre todo en una sesión larga.

## Prioridad 6 · Presentación
### Los ocho por parejas
- **Cómo**: cada ficha son piezas modeladas (`arte/ocho.py` → `fx-p-<id>.webp`) que `js/169-piezas.js` mueve por separado: tronco, cabeza, brazos con codo, arma y pies. Balas, fogonazos y rayos nacen a la vista en la punta del arma (`salidaDe`, `emisorDe`); daño, alcance y momento del golpe no cambian.
- **Pareja 1**: Escopetera (retroceso, corredera, recarga cartucho a cartucho, dragón) y Mago (bastón, canalización, vara clavada en el Meteorito).
- **Pareja 2**: Chef (cuchillo, sartén, bandeja) y Gólem (peso, pisotón, golemitas con la misma ficha).
- **Pareja 3**: Rockera (lleva el pulso con la cabeza; acierto perfecto en dorado, fallo gris con notas que se caen; ondas de cuerda en vez de rayos; el Solo ya no tapa al personaje) y Médico (curadora en la izquierda, siempre hacia el paciente; jeringas en la derecha; sierra; la Supercarga marca a los protegidos con un aro que se vacía y parpadea al final, con aviso sonoro).
- **Ultis**: las de Escopetera, Mago, Chef, Gólem, Rockera y Médico tienen sonido por capas; seguían con el sintetizador antiguo. Falta que lo juzgue un oído.
- **Caída**: los de ficha por piezas caen con sus mangas, guantes y botas; antes salían negros.
- **Tras la crítica del agente `arte`** (parejas 1 y 2): el puño del Gólem coincide con el impacto y echa el brazo atrás antes; el pisotón se ve en el pie; la escopeta va por delante en la embestida; el báculo no desaparece junto a una pared ni bajo el sombrero; la sartén ya no barre el frente al cargar; la comida del banquete llega a la mano y no sobre el gorro; la estela del orbe nace en el foco; el repaso claro tras una explosión es un filo fino; el Gólem derrotado queda en piezas; codos y coleta de la Escopetera rehechos.
- **Dos tiempos cambiados por el gesto** (daño, recarga y duración iguales): el Aliento de dragón empieza 0,3 s después de pulsar, cuando el cartucho ya está dentro (el Mago tardaba ya 0,4), y el peñasco sale a los 0,3 s en vez de 0,2 para que se vea el esfuerzo.
- **Maestro y Rey, afinado**: el Rey se arranca el mechón, se lo lleva a la boca y de los pelos salen los dobles; al dejar una forma encoge desde su tamaño en vez de aparecer pequeño; al caer suelta el bastón. El Maestro caído se deshace en jirones (no tiene piernas) y su orden a los espectros es más corta.
- **Menús y entrada a la partida (sección 6)**:
  - `showOverlay` da salida a los paneles (`.sale`, 0,17 s; 0,11 en pausa y cartas). Desde el primer instante el panel que se va está `inert`: ni clics ni teclas. Cada salida tiene su reloj y se anula si el panel vuelve a abrirse. Cada panel entra desde un lado distinto. Con movimiento reducido no hay animación.
  - Mesa de mapas: la cuadrícula se construye una vez y al elegir solo cambia la marca (antes se rehacían 26 miniaturas y se perdía el foco). La tarjeta vuela hasta la vista grande y por ella cae lo que lleva el aire de ese mapa.
  - `PASO` (`146-fotos.js`): lo mismo que sale del portal según el mapa (`cdMota`: copos, hojas, arena…) entra en el remolino, un iris oscuro se cierra sobre ti y se abre ya en el mapa, y las motas se posan a tu alrededor. Sin fogonazo blanco. Moverse, atacar o usar una técnica lo corta. Al repetir en el mismo mapa el telón dura 0,42 s en vez de 0,7 y hay la mitad de motas. No sale al viajar entre mapas ni al inspeccionar.
  - Con el telón cerrado (foto sin cargar, 1,5 s como mucho) no corre el reloj de la oleada.
  - Con mapa al azar, el rótulo del principio dice qué mapa ha tocado.
  - Portada: se abre en círculo desde el personaje que vas a llevar. Con el foco en «Opciones», Intro abre las opciones (antes empezaba el juego).
- **Vestuario y sinergias**: los retratos se pintan por tandas (`retrato`, `RET` en `04-estado.js`). La primera apertura del vestuario pasa de 3,3 s a 0,06 s de bloqueo (medido sin tarjeta gráfica).
- **Crítica de la pareja 3 (Rockera y Médico)**: sin graves. Corregido: la mira de la Rockera se lee en el concierto (fondo oscuro, púas claras, cifras apartadas); el altavoz se enchufa con un cable al pedal que pisa y ya no lleva marco de selección; la pistola de curación no se cruza por detrás (el haz se curva hasta el paciente) y cambia de lado una sola vez, con margen; el final de la Supercarga late entero en rojo; la jeringa explosiva tiene culatazo recto; la sierra y su arco van juntos. De la ronda anterior: puño del Gólem en la línea del golpe, pisotón apartado de la cara, el peñasco sube por encima sin salto y el contorno ya no se queda vacío bajo el fuego.
- **Huellas**: el Gólem deja pies de roca, el Rey garras o cascos según la forma y el Maestro ninguna.
- **Corrección sobre las pruebas en red**: `red.js` juega siempre con dos Escopeteras y no admite `--id`; las veces que se anotó «red.js» para otros personajes no los probaba. Ahora hay `pruebas/red-ocho.js --id X [--con Y] [--salida foto.png]` (básico, clic derecho, C y ulti del invitado, los dos a la vez y la caída, con fotos de las dos pantallas). Pasan escopetera, mago, chef, golem, rockera y medico; Maestro y Rey, con `red-nuevos.js 1|2|3`. `plantel.js` tampoco usa `--id`: recorre siempre la plantilla entera (`--de`, `--a` para un tramo). Estas pruebas van en tiempo real: lanzar más de dos navegadores a la vez da fallos falsos.
- **Recorrido completo (sección 6)**: `pruebas/entrada.js` (portal en Normal, Aleatorio y Diario; moverse durante la llegada, repetir, viajar, efectos bajos y movimiento reducido; `--parte 2`, el invitado) y `pruebas/menus.js` (gachapón, canje, forja, abrir y cerrar deprisa y giro de pantalla en siete paneles) pasan. Corregido por el camino: canjear hacía perder el foco del teclado; canjear sin fragmentos no decía nada (ahora dice cuántos faltan); la forja explicaba los objetos solo al pasar el ratón y hablaba de «clic derecho» también en el móvil; en el móvil apaisado las sinergias de cuatro o más se salían de la pantalla con el texto encima.
- **Salida de los proyectiles y paredes**: `pruebas/bocas.js --id X` mide, en ocho direcciones, quieto, corriendo de lado y tras girar 180°, cuánto se aparta el dibujo del proyectil de la mano o del arma (0,0 en Escopetera, Mago, Chef y Médico), que a quemarropa se acierta y que nada pega a través de una pared. Pasan los ocho.
- **Aliados que se montaban unos sobre otros**: golemitas, clones, gatitos y demás aliados seguían todos el mismo punto y se veían como uno solo. Ahora cada uno tiene su sitio en el corro y se separan al atacar al mismo enemigo (`updateAllies`). No cambia su daño, su vida ni su velocidad. Los 140 personajes pasan `plantel.js`.
- **Crítica de la pareja 4 (Maestro y Rey)**. Graves, corregidos: la pompa lila que el juego pintaba bajo cada espectro y cada doble; el penacho de la cola del dragón, separado del cuerpo; la vara del Rey, que se dibujaba entera a través de las paredes (ahora se para en ellas, como el golpe). Además:
  - **Rey**: peto lacado oscuro, hombreras rojas, pelaje castaño y cara más clara (antes era todo dorado y se fundía con la arena). Los golpes 1 y 2 cargan, barren y arrastran. Cambia de forma dentro de una nube corta que lo tapa, avisa parpadeando 0,9 s antes de perderla y se carga de luz de jade antes de ser quilin. Un solo zarpazo por golpe, desde las uñas. La masa del aliento va por debajo de los rivales. Los dobles nacen de su nube. Si cae transformado, vuelve a ser él.
  - **Maestro**: el eclipse es un remolino de sombra con corona de hebras de luz y al acabar se le mete dentro. Los espectros llevan canto claro y se leen sobre la noche. En el Paso umbrío su silueta se hunde donde estaba y una sombra corre por el suelo hasta donde sale. Las fisuras guardadas tienen fondo violeta y no blanco plano. Al caer se escurre en un charco y ya no levanta polvo al andar.
  - **Un tiempo cambiado por el gesto** (daño, alcance y recarga iguales): los golpes 1 y 2 de vara pegan 0,075 s después de pulsar, cuando la vara cruza por delante, y el zarpazo del tigre, a los 0,045 s. Prueba: `equilibrio.js reybestias --semillas 1,2,3,4,5 --seg 240`, 38 300 de daño medio frente a 39 700 antes, dentro de lo que varía entre semillas (de 28 000 a 46 000). No cambia ninguna cifra.
  - Comprobado: `nuevos.js`, `red-nuevos.js 1|2|3`, `bocas.js` de los dos y `cae.js`.
  - **Leves sin tocar**: dos Reyes pegados se enredan a la vista; el giro de 180° es inmediato (la puntería manda).
- **Coste de dibujo**: `pruebas/coste.js --id X` (tamaño de móvil, sin tarjeta gráfica: solo sirve para comparar). Mediana de «todo a la vez» en ms: Goku 242, Hulk 175, Escopetera 105, Rockera 142, Mago 216, Médico 178, Chef 227, Gólem 155, Maestro 222, Rey 199. Ninguno de los ocho cuesta más que los personajes de siempre.

### Segunda mirada al Maestro y al Rey (agente `arte`) y revisión de menús (agente `interfaz`)
- **Maestro y Rey**, sin fallos graves. Corregido lo medio: la vara enlaza un golpe con el siguiente sin saltos y su estela empieza con el barrido; el Maestro lleva un filo violeta dentro de su eclipse; el Quilin no dispara hasta que se le ve y su cráter se abre en vez de aparecer; si el Rey cae transformado, la nube no se queda parada; la sombra del Paso va por debajo y se corta antes de llegar; el golpe recibido echa el cuerpo atrás en los dos; la vara gira por encima de la cabeza en reposo; espectros menos teñidos por dentro.
- **Menús corregidos**: los resultados ya no se saltan con un clic o una tecla del combate (0,55 s sordos); Esc en Opciones vuelve a la pausa; tabulador, flechas e Intro funcionan en todos los menús y se ve qué botón tiene el foco; «Repetir tutorial» solo sale en la base; textos de ratón y teclas fuera de las fichas y la forja en táctil; la forja tiene Cerrar en táctil; botones y deslizadores con 36 px o más de zona de toque; el doble clic en la portada no dispara; la barra del Maestro solo habla de la C cuando la tiene; ficha del vestuario con letra mayor en móvil apaisado.
- **Prueba nueva**: `node alfa/pruebas/teclado.js`. Repetidas y bien: `menus.js` 1-2, `entrada.js` 1-2, `red-nuevos.js` 2-3, `nuevos.js`.
- **Propuesta sin hacer** (es economía): las monedas se calculan con la dificultad elegida al acabar, así que se puede pasar a Difícil justo antes de rendirse. Se arreglaría contando la más baja que se haya usado en la partida.

### Revisión de sonido de los ocho (agente `sonido`) y corrección
Todo son medidas sobre la mezcla grabada; **falta un oído humano**.
- El latido de vida baja callaba con «Sonido ambiente» a 0: ya no depende de ese ajuste (5 latidos en 6 s con 60 y con 0).
- El disparo de los jefes tiene familia propia (`amenaza`), sale por el camino de avisos y se aparta el resto; con seis espectros y eclipse sonó 8 de 8.
- El acierto lleva un toque corto propio y pesa más en quien golpea fuerte (Escopetera, Gólem, Rockera, Rey): de -36 a -31 dB, junto a básicos de -25. «Habilidad lista», de -36 a -32.
- **La C de cada uno suena a lo suyo**: cartucho de dragón, bola de fuego, peñasco, jeringón, tarta de nata (antes, una explosión) y el amplificador de la Rockera, que era mudo: cae, se enchufa y pulsa mientras está en el suelo.
- **Ultis que se callaban a los dos segundos**: cada disparo del Aliento de dragón lleva su llamarada, cada onda del Concierto su acorde y la Supercarga zumba una vez por segundo.
- **Niveles**: Chef y Médico suben, Gólem y Rockera bajan un poco; la diferencia entre básicos pasa de 21 a 13 dB. La ulti del Chef ya queda por encima de su C.
- Sin saturación (pico -7,5 dB), sin repeticiones iguales seguidas y sin sonidos dobles. En frío, los de cada personaje se calculan al entrar.

### Los ocho, uno por uno
✔ = comprobado en el juego con la prueba que se cita. «Oído» = medido, falta escucharlo. Todas las pruebas están en `alfa/pruebas/`; las tiras se repiten con `gesto.js --id X --que basico,habilidad,segunda,ulti,recarga,dano,anda [--sinfx] --mapa M` y la ficha en grande con `ficha.js --id X`.

| Personaje | Modelo y silueta | Selección y llegada | Movimiento | Básico | Habilidad | C | Q | Sonido | Controles | Cooperativo | Evidencia propia y pendiente |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Escopetera | ✔ | ✔ | ✔ | ✔ sale de la boca del arma | ✔ embestida con el arma delante | ✔ | ✔ empieza a los 0,3 s | oído | ✔ | ✔ | `red-ocho.js --id escopetera`, `bocas.js`. Leve: coleta con el borde algo escalonado |
| Mago | ✔ | ✔ | ✔ | ✔ sale del foco del báculo | ✔ | ✔ | ✔ | oído | ✔ | ✔ | `red-ocho.js --id mago`. Leve: marca del meteorito pálida en la nieve |
| Chef | ✔ | ✔ | ✔ | ✔ sale de la mano | ✔ sartén | ✔ la tarta suena a nata | ✔ | oído | ✔ | ✔ | `red-ocho.js --id chef`, `bocas.js --id chef` |
| Gólem | ✔ | ✔ | ✔ pasa por todos los mapas | ✔ puño en el impacto | ✔ pisotón en el pie | ✔ | ✔ golemitas separadas | oído | ✔ | ✔ | `red-ocho.js --id golem`, `mapas.js`, `recorre.js --horda 40` |
| Rockera | ✔ | ✔ | ✔ | ✔ distingue perfecto, bien y fallo | ✔ | ✔ el altavoz ya suena | ✔ | oído | ✔ | ✔ | `red-ocho.js --id rockera`. Leve: contorno doble en algún ángulo; «bien» y mantener pulsado se parecen |
| Médico | ✔ | ✔ | ✔ | ✔ jeringa de la derecha | ✔ sierra | ✔ | ✔ avisa antes de acabar | oído | ✔ | ✔ | `red-ocho.js --id medico`, `bocas.js --id medico`. Leve: borde de la bata |
| Maestro de las Sombras | ✔ filo violeta en su eclipse | ✔ | ✔ sin polvo | ✔ | ✔ Paso umbrío | ✔ hasta tres espectros | ✔ y **C + Q con seis espectros** | oído | ✔ la barra solo nombra la C si la tiene | ✔ | `nuevos.js`, `red-nuevos.js 1` y `2` |
| Rey de las Bestias | ✔ | ✔ | ✔ | ✔ dos barridos y el golpe largo | ✔ **tigre**, **gorila**, **águila** y **dragón**: entrada, ataque, aviso y salida | ✔ dobles | ✔ **quilin** | oído | ✔ la barra dice la forma que sigue | ✔ | `nuevos.js`, `red-nuevos.js 3`. Leve: dos Reyes pegados se enredan a la vista |

Falta en los ocho: escucharlos, un móvil de verdad y una partida entre dos casas.

### Evaluador de la fase de presentación y corrección
Agente nuevo, sin notas previas. Notas suyas **antes** de corregir (silueta / movimiento / básico / habilidad / C / ulti / daño y caída): Escopetera 8/7/8/7/8/8/7, Mago 8/7/7/8/6/5/7, Chef 7/7/6/6/4/8/7, Gólem 9/7/7/7/8/6/8, Rockera 8/7/7/7/7/6/7, Médico 7/7/6/7/6/7/7, Maestro 8/8/9/8/6/9/8, Rey 7/8/8/7/5/7/7. Menús entre 7 y 8; mesa de mapas en vertical, 5. Lo corregido después no se ha vuelto a puntuar.
- **Botón «Pasear» vacío** en el móvil de pie: lo había roto una zona de toque. Arreglado.
- **Ulti del Mago**: el sello se abre donde cae el meteorito y su aro marca el alcance real (antes, a sus pies). El de la C va por el suelo, no encima de los enemigos.
- **Nubes grandes de los ocho** (`efAsoma`, `js/150-efectos.js`): pasado el fogonazo, enemigos y jugador asoman por encima del fuego, el humo y el polvo.
- **Gólem**: los cráteres grandes se abren desde el centro con la onda y no pasan del alcance del daño; menos polvo.
- **Tarta del Chef**: los «huevos» eran el dibujo de reserva, porque la nata modelada no estaba precargada. Precargada, con piezas más pequeñas.
- **Dragón del Rey**: el fuego sale de la boca. **Dobles**, con canto oscuro. **Espectros del Maestro**, más grandes y con canto claro.
- **Rockera**: el humo ya no tapa los altavoces y el disco oscuro de la mira es casi transparente.
- **Daño**: los otros seis también echan el cuerpo atrás (`acDano`). El marcador de combate ya no asoma al llegar a la base. Letra del arma en el vestuario apaisado, de 10 a 11 px.
- Coste (ulti del Mago, 40 enemigos, sin tarjeta gráfica): media de 57-59 ms antes y 54-61 ahora; el peor fotograma pasa de 75-79 a 91-95.
- Quedan: pelo de casco del Médico, básicos discretos del Chef y del Médico, y caída con la misma pose en cinco de los ocho.

## Prioridad 7 · Evaluación final
### Cambio de regla: las bolas gigantes de las ultis no se pierden contra un poste
- **Problema** (`pruebas/bolas.js`): las ultis de Naruto, Ryu, Johnny y Gyro acaban en un estallido, pero si la bola tocaba un tronco, un poste o una pared se deshacía sin hacer nada. La ficha de Naruto dice «estalla al final». Es un fallo de ejecución, no de fuerza.
- **Antes → ahora**, a quien está junto al obstáculo: Ryu 0 → 260, Gyro 0 → 260, Naruto 0 → 200, Johnny 0 → 120. Son los mismos daños y radios que ya tenían al acabar su recorrido; tiro libre igual que antes. Estalla una sola vez y no alcanza a quien esté detrás del obstáculo (`bolaChoca`, `07-ultis.js`).
- **Partidas** (`equilibrio.js`, tres semillas por personaje, 200 s): daño medio de los cuatro 20 900 ahora, 21 300 antes: no se nota en el total, porque depende de la ulti y de si había un obstáculo. En línea: `red-ocho.js --id karateka`, bien.
### Regresiones de las rondas 39 y 40
Vistas otra vez en el juego y siguen bien: avisos rojos de los meteoritos por encima del fuego del Dragón (nieve, arena y volcán); cifra del golpe arriba y daño por segundo en la placa de los pies en los muñecos; habilidades de Thanos, Shang-Chi, Jay y Capitán América sobre nieve y arena; Vestuario vertical y Opciones, Canje, Sinergias y Dificultad a 390×844 y 844×390 (`teclado.js`, `menus.js`).

### Informe de `movilidad` y corrección (28-12-2026)
Persecuciones, hordas y saltos en siete mapas: nadie queda encerrado y los saltos del Rey y del Maestro acaban siempre fuera de los objetos. Fallos encontrados y qué se ha hecho:
- **Enemigos que no llegaban nunca** (Estrella, Cristal, Colegio). Cuatro causas en `js/102-rutas.js` y `js/11-bucle.js`: desde una casilla tapada salían hacia el otro lado de la valla; los postes de radio 2 o 3 no contaban como valla; el punto de destino podía caer dentro de un poste pequeño; y el borde del mapa estrechaba el paso a los enemigos grandes. Persecuciones al azar de 40 s (unas 100 por mapa, 14 mapas): ningún enemigo clavado, salvo tres en el Colegio que golpean puertas cerradas. En Cristal, antes, 3 de 124.
- **Puente oeste de Cristal**: el personaje grande no cabía por una piedra de la boca. Afinada (`AFINA` en `arte/empaquetar.py`); cruza en los dos sentidos.
- **Gran Comedor del Colegio**: dos rincones parecían libres y no se entraba. Los bancos de las mesas ya no chocan, las mesas sí.
- **Puestos rectangulares estrechos** (Shibuya): el jugador resbala por el lado, como con un tronco (`chqResbala`).
- Queda: huecos de un cuerpo entre rocas en Cristal y Shibuya (se entra y se sale) y dos Reyes en línea que se molestan si caen en el mismo sitio.

### Batería completa
- **102 pruebas, 2865 comprobaciones, 0 fallos**: choques, mapas y persecución con 40 enemigos en los 25 mapas, estados, terreno, menús, entrada, teclado, bolas de ulti, salida de los proyectiles y cooperativo simulado (60 a 120 ms con pérdidas). La primera pasada dio 38 fallos: casi todos eran falsos avisos de la prueba (puertas que se abren con la E, límite redondo del Coliseo). Dos eran reales y están arreglados: objetos y reapariciones fuera de la arena del Coliseo (`chqVale`) y un error del invitado con el Chef (`efRastro`).
- `plantel.js`: los 140 personajes, bien. `modos.js` (nueva): los seis modos 70 s cada uno, los diez jefes con sus tres fases, y exportar, estropear e importar la partida. Reino Helado: dos minutos con cuatro personajes, incluidos los dos nuevos.
- Una pasada de `bolas.js` se cortó con tres navegadores a la vez; sola, bien.
- **Coste** (móvil emulado sin tarjeta gráfica, 40 enemigos, dos pasadas): los seis de antes cuestan lo mismo o menos que en `598f217`. Ejemplo, mediana de la ulti: Mago 304 y 186 antes, 246 y 195 ahora; Gólem 344 y 364 antes, 276 y 260 ahora. La medida varía mucho entre pasadas: solo dice que no ha empeorado.

### Evaluador final y corrección
Notas del agente `evaluador` (silueta / movimiento / básico / habilidad / C / ulti / daño / caída). La flecha es su única ronda de rechequeo, sobre `08548a7`; lo corregido después no se ha vuelto a puntuar.

| Personaje | Notas | Con 38 enemigos |
|---|---|---|
| Escopetera | 8,5 / 8 / 7 / 7 / 8 / 6,5 → 8 / 7 / 8 | 7 → 7,5 |
| Mago | 9 / 7,5 / 7,5 / 7,5 / 7 / 8,5 / 7 / 8 | 6 → 8 |
| Chef | 8,5 / 7,5 / 6,5 → 7,5 / 7,5 → 7 / 8 / 8 / 7 / 8 | 6,5 → 7,5 |
| Gólem | 8,5 / 7,5 / 7,5 / 8,5 / 8 / 8 / 7 / 9 | 5,5 → 7 |
| Rockera | 8 / 7,5 / 7 / 7 / 8 / 8,5 / 7 / 8 | 5,5 → 6,5 |
| Médico | 8 / 7,5 / 6,5 / 7 → 7,5 / 7,5 / 6 / 7 / 8 | 8 |
| Maestro | 8 / 7,5 / 7 → 8 / 7,5 / 7 / 8,5 → 9 / 6,5 / 8,5 | 7 → 8,5 |
| Rey | 6,5 → 7,5 / 7,5 / 8 / 8 / 7 / 7 → 7,5 / 6,5 / 8 | 7,5 → 8 |

**El listón de 9 no se alcanza**: solo lo tocan la silueta del Mago, la caída del Gólem y la ulti del Maestro. Menús: de 7,5 a 8,5.
- **Tras su primer informe**: el héroe rodeado ya no se vuelve transparente ni rosa; las chispas de muchos golpes no se amontonan; Aliento de dragón continuo; garras del Maestro pegadas a la mano; proyectiles del Chef con silueta; Supercarga del Médico con halo; filo oscuro en las piezas del Rey.
- **Tras el rechequeo** (visto por mí en capturas): rodeado, el héroe se repasa por encima de sus propios destellos (Rockera); golemitas más oscuras que el Gólem; jeringa con filo; el tajo del Sartenazo y el de la sierra ya no llegan a quien no reciben daño; sin bola blanca ante el cañón de la Escopetera.
- **Pendientes de la ronda 41** (`598f217`): rehechos el fotomatón, la poción derramada, la torre de ajedrez rota, las llamas de la chimenea, el reloj del Fin del mundo y los carros del Súper; ya no fallaban las letras de la Estación, el sombrero del Tren, las copas de Halloween, las vetas de Cristal ni las flechas del Futuro.

### Recuento de casos
Un caso = una pantalla, un mapa con una prueba, un aspecto de un personaje… Cobertura = con evidencia; resolución = pasa en la versión actual.

| Área | Casos | Evaluados | Pasan | Cobertura | Resolución |
|---|---|---|---|---|---|
| Sistemas comunes | 8 | 8 | 8 | 100 % | 100 % |
| Mapas y rutas | 91 | 91 | 88 | 100 % | 97 % |
| Modos | 8 | 7 | 7 | 88 % | 88 % |
| Base, menús y transiciones | 59 | 59 | 58 | 100 % | 98 % |
| Controles | 18 | 18 | 18 | 100 % | 100 % |
| Jefes | 10 | 10 | 10 | 100 % | 100 % |
| Sonido común | 11 | 10 | 10 | 91 % | 91 % |
| Rendimiento | 11 | 8 | 8 | 73 % | 73 % |
| Guardado | 3 | 3 | 3 | 100 % | 100 % |
| Cooperativo | 13 | 12 | 10 | 92 % | 77 % |
| Los ocho (diez aspectos cada uno) | 80 | 72 | 72 | 90 % | 90 % |
| Regresiones de las rondas 39 y 40 | 4 | 4 | 4 | 100 % | 100 % |
| **Total** | **316** | **302** | **296** | **95,6 %** | **93,7 %** |

- **Evaluados que no pasan (6, leves)**: huecos de un cuerpo entre rocas en Cristal y en Shibuya; cristal rosa junto a la plaza de Cristal; hueco vacío en la pausa vertical sin mejoras; en el invitado, un enemigo arrastrado aparece de golpe; dos Reyes pegados se enredan a la vista.
- **Sin evaluar (14)**: oído de los ocho personajes (8) y de una sesión larga (1), móvil físico, ordenador con tarjeta gráfica, partida larga, dos casas distintas, y las gotas sobre el cartel del Reino Helado (cambiado, sin mirar en pantalla).
- «Pasa» en los ocho quiere decir que funciona y coincide con su daño; la calidad visual va aparte, en la tabla de notas.

### Aparte: otros personajes (fuera de los porcentajes)
Peces y enemigos rojos de Chihiro, «¡GRAAAH!» de Broly, «30!» de Meta AI y corazón del Joker. Rey Hielo, candidato a rehacer.

## Decisiones del dueño (28-12-2026)
- **Rareza del Maestro y del Rey**: pendiente hasta que los pruebe. Siguen abiertos y fuera del gachapón (sin entrada en `PRICES`). No ponerles rareza sin que lo diga.
- **Monedas**: cuentan la dificultad más baja con la que se ha jugado la partida (antes, la que hubiera al terminar). Cada jugador apunta la suya (`dfUsa` y `dfPaga` en `js/04-estado.js`; `game.dfMin`, sin claves nuevas en el guardado). Cambiarla en la pausa sin volver a jugar no cuenta. La pantalla final dice cuál se ha usado y Opciones lo avisa.
  - El invitado antes cobraba siempre ×1; ahora cobra según su dificultad, **con la del anfitrión como tope** (decisión del dueño, 28-12-2026: los enemigos los pone él). El anfitrión la manda en `over` (`df`, la más baja que ha jugado).
  - Si se gastó en torretas más de lo ganado, la cifra final sale «−50» y no «+-50».
  - Prueba: `node alfa/pruebas/monedas.js --parte 1|2|3|4`.

## Ronda extra · Las piezas flojas de los ocho (28-12-2026)
- **Pedida por el dueño** («Sigue trabajando sin pedir confirmaciones»). Solo aspecto: ni daños, ni recargas, ni alcances.
- **Qué se nota**
  - **Médico**: con la Supercarga el cuerpo entero se vuelve de oro, una cruz por segundo restante, un electrocardiograma alrededor y el oro que se rompe al acabar. Las jeringas se clavan y se vacían.
  - **Rockera**: el rasgueo son cuerdas que salen disparadas hasta donde pega; tres colores en vez de cinco; fuera los aros.
  - **Escopetera**: fogonazo macizo, perdigones que se ven, tiro que empuja si entran tres plomos; la Embestida lleva cuña de aire, golpe al arrollar, frenazo con surcos y choque contra pared.
  - **Chef**: el sartenazo empuja el aire hasta su alcance, estalla en cada enemigo tocado, «¡CLANG!» nuevo y olor a comida que llega justo hasta donde cura.
  - **Mago**: la bola es un cometa de fuego con cola violeta; el sello va por debajo de los enemigos y su canto prende.
  - **Maestro**: la sombra corre a cada charco, se ven saltar las sombras gastadas y los espectros son más grandes, con cinta y zarpazo legibles.
  - **Rey**: los pelos salen de la boca, se enroscan y hacen ¡puf!; los dobles son de oro nítido.
- **Fallo encontrado y arreglado**: los impactos del sartenazo salían del dibujo, con los enemigos ya empujados, y a los del borde no se les veía el golpe aunque recibían el daño.
- **Notas propias (no de un evaluador independiente)**: Médico ulti 8,5 y básico 8; Rockera 8 (rodeada 7,5); Escopetera básico 8,5 y habilidad 8; Chef 8; Mago 8,5; Maestro 8; Rey 8. **Ninguna llega al 9.**
- **Pruebas** (todas bien): `bocas.js` (seis personajes), `red-ocho.js` (Escopetera, Chef, Mago, Médico con Rockera), `red-nuevos.js` 1-3, `red.js`, `plantel.js` (1260 usos). Capturas en Nieve, Bosque y Desierto, rodeados y en «bajo».
- **Coste** (sin tarjeta gráfica, 40 enemigos): los efectos nuevos de la Escopetera, 9 ms de 92 por fotograma. Los demás, dentro del ruido de la medida.
- **Sin comprobar**: móvil y tarjeta gráfica reales, y las dos pantallas en línea a ojo (solo por datos y errores).

## Mapas y remates pendientes (28-12-2026, 2.ª tanda)
Cierra la lista de fallos leves de `../PROGRESO.md` (apartado «Cierre»).
- **Mapas**: Cristal, los tres cristales caídos son monolitos partidos de verdad (`mono`/`caido` en `arte/cristal.py`; adiós al «lápiz»); Colegio, fuego en una parrilla que asoma del hogar con tres llamas distintas, poción abombada con brillo y torre de ajedrez con la rotura a la vista; Estación, rótulo claro sobre banda azul; Fin del mundo, agujas de hierro negro con la punta al rojo (`hierro` en `147-epocas.js`); Tren, el pasajero del ajedrez se sienta en su butaca; Halloween, el árbol que nacía dentro de la casa morada está al lado.
- **Mirado y dado por bueno**: números y fotomatón del Súper, puntas de las vetas de Cristal, coches de la época futura, huecos entre rocas (se entra y se sale: `recorre.js` y `choques.js` limpios).
- **`arte/pega_trozo.py`**: pega en la foto solo lo que cambia de un trozo renderizado aparte, sin costura.
- **`js/171-remates.js`** (`rz`): la caja de Crash vuela desde sus manos y cae a plomo; la roca de Cole, Hulk y Gólem golpea y se parte (la de Cole deja cráter); los discos de Tron deshacen en cubos lo que tocan; Lobezno abre seis surcos; Thanos sin gemas lanza una cuña de energía; Inkling salpica al entrar y salir de la pintura y, en seco, avisa «¡Pinta el suelo primero!». Lobezno, Thanos, Crash y Reigen ya no llevan el motivo genérico (`PROPIA`). Mismos daños.
- **Fallo mío corregido**: `gpFrena` daba error al acabar un impulso sin carga con la Escopetera (lo encontró `choques.js`).
- **`pruebas/larga.js`** (nueva): partida larga acelerada. Diez partidas en diez mapas, de 6 a 14 minutos de juego (hasta la oleada 28), sin errores y con la memoria quieta (31-35 MB).
- Visto en Nieve y Coliseo, en calidad baja y en la pantalla del invitado. El resto de habilidades de la lista de ideas (Reinhardt, Gigante de Hierro, Jake, Mario, Chainsaw Man, Capitán América, Mercy, Rey Hielo) se miraron y están bien.

## Limpieza de fallos leves (28-12-2026)
Encargo del dueño: seguir de autónomo, con sus comprobaciones para el final.
- **En línea, enemigo arrastrado** (Scorpion, Jake): el anfitrión avisa en `enemyDyn` (banderas 8192 y 16384) y el invitado lo ve viajar con la cadena; antes, un salto de 220 en un fotograma.
- **Joker**: la tarjeta final deja una ventana de papel rasgado sobre el héroe (`PZ_V`): no te deja a ciegas mientras te pueden pegar. Fuera de ella no salen cifras.
- **Broly**: «¡GRAAAAAAH!» va por encima de rocas y llamas. **Meta AI**: las cifras dejan libre la foto. **Chihiro**: el pez rojo es dorado y quien pisa la laca la enciende, para no confundirse con ella; el golpe devuelto ya no son rayas.
- **Dos Reyes**: si uno cae encima de un compañero, se aparta lo justo.
- **Pausa sin mejoras**: enseña, apagadas, las propias del personaje que pueden salir.
- **Ventanas estrechas** (nuevo): el panel del arma se encoge en vez de montarse en el de la habilidad. Gotas sobre el cartel del Reino Helado: mirado, se lee.
- Las dos pantallas de los siete personajes de la ronda extra, miradas a ojo: el invitado ve todos los efectos nuevos.

## Salto de calidad · motor 3D y sonido grabado (01-01-2027)
- **Pedido por el dueño**: los ocho «no están bien aún, ni de lejos», el sonido es «muy cutre y básico», las ultis «no impresionan» y el Rey no mira hacia donde anda. Autonomía total y romper el techo «de la manera que sea».
- **Por qué había techo**: fichas de canvas vistas desde arriba y sonidos calculados con osciladores. No se pasa a base de retoques.
- **Qué hay ahora**
  - **Motor 3D propio** (three.js empaquetado en `js/lib/tres.js`): cuerpos y efectos de cada fotograma se pintan de una vez en una lámina WebGL y se copian al lienzo de siempre. Mapas, choques, daños y red no cambian. Sin WebGL 2 sale el dibujo anterior.
  - **Los ocho, esculpidos desde cero** con esqueleto y movimientos; miran hacia donde andan y apuntan con el torso. Las cinco formas del Rey (tigre, gorila, águila, dragón y quilin) tienen su propio esqueleto. 20 tipos de enemigo en 3D animado.
  - **Técnicas modeladas** de los ocho: fuego, púas, cráteres, ondas, rayos y objetos con volumen y contorno. Caída con cuerpo 3D; vestuario y retratos de cuerpo entero con el mismo modelo.
  - **Sonido por capas con grabaciones** (170 sonidos, 430 variantes): golpe, habilidad, C, ulti e impacto propios de cada uno de los ocho; la ulti aparta al resto 0,6 s.
- **Cambio de equilibrio** (lo pidió el dueño: «hace poco daño»), medido con 12 enemigos alrededor: ulti del Rey, 936 → 3700 aprox.; ulti del Maestro, 1087 → 3500 aprox. (púas de 20, cierre de 100). Nadie más cambia.
- **Créditos** en Ajustes y en `LEEME.txt`.
- **Fallo mío corregido**: una subida dejó cortado `js/178-tresd-golpes.js` unas horas (faltaban técnicas 3D de seis personajes y daba error en la red). Lo sacó `red-ocho.js`.

## Ocho héroes: escenas de las ultis y limpieza (02-01-2027)
- **Sonido, 2.ª ronda (02-01-2027)**: auditoría medida de los 170 sonidos. Lo lanzado con la C (bola de fuego, jeringa, peñasco) ya suena al estallar; preparación audible en habilidades y C; bajas distintas por tamaño y por cantidad; pasos según el suelo; cápsulas del gachapón con su premio por rareza; avisos y rayos de jefe por capas. En los golpes, el agudo que se oye en un móvil pasa del 2-6 % al 10-20 % y las versiones de un mismo sonido dejan de ser casi iguales (parecido medio de 0,98 a 0,6). Falta el juicio de oído.
- **Qué se nota**: cada ulti tiene su pieza modelada (dragón de fuego, meteorito, campana y festín, Gólem que se desarma, cañones de luz y altavoces, cruz de oro, eclipse). La tarta y la jeringa gorda levantan una corona de líquido. El Maestro sale del suelo entre tinta. Jeringa y escopeta apuntan justo adonde va el tiro, y el Médico saca la sierra de verdad. De perfil se les ve la cara. El golpe de la sartén llega en 0,2 s (antes 0,45).
- **Qué fallaba**: en Chef, Médico, Gólem, Mago y Rockera los dibujos planos antiguos se pintaban encima de los 3D.
- **Daño añadido por la ulti** (ocho enemigos quietos, 12 s): Mago 3670, Rey 2930, Gólem 2800, Maestro 2780, Rockera 2170, Escopetera 710, Chef 600, Médico 0 (protege y cura).
- **Pruebas**: `plantel.js`, `estados.js` y `red-ocho.js` (Médico, Chef, Rockera, Gólem) bien.

### Efectos, 3.ª ronda (02-01-2027)
- **Qué se nota**: cada ulti tiene un golpe de verdad (púas de luz, suelo rajado que brilla, onda). El meteorito cae donde apuntas y arde en corona dejando ver a quien está dentro; el Médico se queda de oro los 8 s; la campana y el festín del Chef van detrás de él; el eclipse cierra en un solo golpe; la sierra y la jeringa explosiva son grandes; el amplificador cae al lado de la Rockera; los espectros brotan de su charco. Los rótulos propios no se pisan.
- **Qué fallaba**: cuerpos que ya no salían seguían encendidos en la lámina 3D y tapaban a otros (asado negro, manos y dragón cortados); un comentario se comía la sombra y la luz del meteorito; la roca giraba sobre su base y caía a 75 unidades del objetivo; el oro del Médico era un baño 2D que no se aplicaba al modelo.
- **Pruebas**: `red.js`, `red-nuevos.js` 1 y 3, `red-ocho.js` (Chef+Mago, Médico+Rockera, Gólem+Escopetera), `estados.js`, `menus.js` 1 y 2 y `sonido.js`, todo bien. Móvil apaisado y efectos en «bajo», mirados con el Mago y el Gólem.
- **4.ª ronda (02-01-2027)**: las explosiones ya no acaban en una costra gris que parecía roca: arden y se deshacen en lengüetas (`FUEGO`), con humo blando aparte; la del enemigo bomba es la misma para todos (`t3Bomba`). Las grietas paran en los muros (`t3Abanico`). Concierto con tarima (`arte/tresd/tarima.py`), haces y ondas de ecualizador (`ONDA` con `q[2]` = número de barras). Meteorito con lecho de fuego y llamas desiguales. Gólem con cara (cejas, ojos, mandíbula), Médico con espejo, mechones y sonrisa, Mago con ala limpia y babuchas. El Maestro sale de su charco con halo claro y el quilin es un 28 % menor.

- **12.ª ronda (02-01-2027)**: casi todos los fallos que quedaban eran el mismo, un efecto que no nacía de quien lo produce. El peñasco del Gólem va pegado a sus manos hasta que lo suelta; el Chef saca la tarta de detrás, la lleva en la palma y la lanza; la sierra sale y se recoge; la bola del Mago es fuego con cola y no cambia de tamaño al salir; la Escopetera se traga el fuego antes de que nazca el dragón; el eclipse acaba entre las garras del Maestro y de ahí revienta; los dobles del Rey nacen uno a cada lado; sus cambios de forma crecen sin estrella que los tape. El altavoz de la Rockera hace daño alrededor de la caja y revienta en trozos. **Único cambio que se nota al jugar**: el daño del rasgueo llega con la onda (0 a 0,16 s según la distancia), con la misma cantidad. Pruebas: `plantel`, `red-ocho` (Rockera, Gólem), `red-nuevos` 1-3, `estados` y `choques`, bien (`red-nuevos 1` falló una vez, en la C del invitado, con la máquina cargada, y pasó las dos repeticiones).
- **7.ª ronda (02-01-2027)**, sin tocar daños ni alcances. El báculo del Mago ya no apunta a la cámara: de pie en reposo y hacia el blanco al disparar; su orbe es una bola violeta con cola y núcleo blanco. El puño del Gólem llega justo hasta donde pega, su peñasco es de tierra parda y ya no tiene «orejas». La sierra es de acero, la mano la sigue todo el arco y cambia con la jeringa en una décima. Supercarga: campana dorada y cruz en el suelo los 8 s, y parpadeo claro al acabarse. Solo de guitarra: rodilla al suelo, melena atrás, ecualizador de luz al compás, notas mayores y acorde final de un salto. El primer golpe del amplificador espera a que toque el suelo (mismos golpes y mismo daño total). El fuego del dragón del Rey va por debajo de los enemigos, el quilin pisa nubes y los espectros del Maestro son negros con ojos blancos; su marca de vuelta se ve también de noche.
- **Qué fallaba por debajo**: un efecto nacido mientras se pintaba salía un fotograma con su dibujo plano antiguo (`t3Nace` lo evita), y el arranque del peñasco había borrado los efectos de la ulti del Gólem.
- **Sonido, notas de verdad (02-01-2027)**: 89 notas de 50 sonidos (subir de nivel, gemas, cápsulas, ultis, magia, menús…) salían de un oscilador y sonaban a juguete; ahora son carillón, arpa, marimba y campana tubular grabados (VSCO 2 CE, CC0; `nota()` en `arte/sonidos/mezcla_piezas.py`, que elige el instrumento por altura y duración). Mismo volumen que antes (±2 dB). Falta que el dueño los oiga.
- **6.ª ronda (02-01-2027)**, sin tocar daños ni alcances. Sartenazo: la sartén crece, la lleva a dos manos y barre el arco de verdad. Corte de espectros: ya no parece un tajo; abre las garras y su sombra se desgarra hasta cada espectro, que nace a 62 y lleva filo claro. Mil pelos: se arranca un mechón, lo sopla y dos remolinos de pelo traen a los dobles, con su ropa y filo de oro; como bestia se sacude. La bola de fuego se forma en la gema, el peñasco sale del suelo, la sierra va en la mano, el dragón de la Escopetera se enrosca en ella sin llegar a los enemigos, el puñetazo del Gólem no se dibuja más lejos de lo que pega, la onda de la Rockera llega con el daño, el amplificador enseña su borde y el eclipse se carga a la vista y es más pequeño. Mientras baja un modelo el personaje se ve como una columna de luz (`t3Viene`, `t3Llega`); los créditos están al final de Opciones.
- **5.ª ronda (02-01-2027)**: la Rockera toca una guitarra eléctrica grabada (antes, cuerda calculada) y las ocho ultis llevan bombo y timbal de orquesta grabados, cuatro de ellas con metales. El fuego cruje, los aciertos suben, las habilidades dejan sitio a la ulti y el aviso de disparo de un jefe aparta el resto. Las golemitas y la mesa del Chef ya suenan. Medido en partida: la ulti queda 2-3 LU por encima del combate normal. Gólem de piedra tallada (arista clara, grietas, dedos), melena del Rey por mechones y amplificador más apartado de la Rockera.
