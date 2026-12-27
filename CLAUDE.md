# CLAUDE.md — Asedio (repositorio Biithh/Jueguecito)

## Contexto del proyecto

### Qué es el juego
**Asedio** es un juego de acción de navegador hecho con HTML5 Canvas 2D y JavaScript puro, sin frameworks ni
compilación. Es un *survivor* con oleadas: eliges un personaje y aguantas oleadas de mobs que te rodean, con un
jefe cada 5 oleadas. Mientras juegas subes de nivel, eliges mejoras y cargas la ulti.

- Hay **138 personajes jugables**, casi todos inspirados en personajes conocidos (anime, videojuegos, cómics,
  series). Desde el 11-12-2026 se llaman **por su nombre real** (Scorpion, Goku…), por petición del usuario. Los
  `id` internos siguen siendo los antiguos en español (`cadena`, `guerrero`…), porque el guardado, las skins y el
  online dependen de ellos: **no cambiarlos**. Los que no tienen un personaje real claro conservan su nombre propio.
  Ver la tabla más abajo.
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
- **Reino Helado** (abajo a la derecha, bajo la zona de pruebas): entrada al modo incremental «Derretir el Reino Helado» (se juega con tu personaje).
- Pedestal de ulti y Banco de mejoras.
- **Zona de pruebas**: una arena a la derecha de la base, abierta por su lado izquierdo, con muñecos quietos,
  muñecos que disparan y aliados heridos para probar curas.

Los caminos de la base **no se pueden cruzar** (lo pidió el usuario).

**Modos**: Normal, Jefe tras jefe, Horda infinita, Caos, Desafío diario y 🛠️ Laboratorio (solo modo developer).
Aparte, el **modo incremental «Derretir el Reino Helado»** (`130-deshielo.js`, desde su estación de la base): **5 reinos** seguidos
(Reino Helado, Reino de Dulce, Reino de Fuego, Nocheósfera y Glaciar Eterno), cada uno cubierto de trozos (hielo, azúcar, obsidiana,
cristal de sombra, hielo eterno) que se rompen **con tu personaje y todo su kit** (ataque, habilidad, C y ulti; nada ataca solo).
En cada reino rompen el doble unos personajes distintos (fuego, hielo o luz). Gotas → Fuerza, Rapidez, Recarga y ayudantes; bajo cada
reino hay 49 secretos y su jefe sale al 99,5 % (Rey Hielo, El Lich, Demonio, ORGALORG y Sub-Zero). Al vencerlo viajas al siguiente:
empiezas de cero, pero el trofeo da Fuerza ×1,25 para siempre. Núcleos explosivos y vetas de oro entre los trozos. ~40-75 min por reino.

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
19-voces  20-gacha  22-reyhielo  23-laboratorio  24-rockera  25-kaiju  26-mechakaiju  27-aventurero  28-perrito  29-gunter  30-lich  31-arrendajo  32-mapache  33-sombra  34-tinta  35-centella  36-caballerito  37-espina  38-base  39-proyector  40-visor  41-cazaespectros  42-embaucador  43-forjadora  44-coloso  45-boxeador  46-prodigio  47-ritmo  48-escudera  49-paragon  50-broly  51-duo  52-cientifico  53-minero  54-claude  55-chatgpt  56-ninjago  57-miku  58-espartano  59-dio  60-doraemon  61-chef  62-gema  63-jardinero  64-hechicero  65-angel  66-medico  67-ingeniero  68-mecamaru  69-verde  70-paladin  71-garras  72-motosierra  73-golem  74-estrella  75-bola  76-thanos  77-caballaura  78-verity  79-josuke  80-gojo  81-david  82-thor  83-ironman  84-godzilla  85-jonesy  86-madeline  87-peacemaker  88-vegeta  89-omni  90-tusk  91-blaster  92-enten  93-todo  94-taladro  95-invencible  96-ias  97-grok  98-gemini  99-copilot  100-perplexity  101-metaai  102-rutas  103-sans  104-voltio  105-aang  106-frieren  107-mono  108-skins  109-mecha  110-godzillas  111-monos  112-gears  113-armaduras  114-spacegodzilla  115-link  116-miles  117-dva  118-hakari  119-gambito  120-cazadores  121-shangchi  122-genji  123-joker  124-batman  125-doom  126-mrbeast  127-bakugo  128-piccolo  129-rotulos  130-deshielo  fulgor  15-online (siempre el último)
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
| `js/24-rockera.js` | Efectos de la Rockera (rasgueo, notas del solo, amplificador, «Concierto final») con su motor de partículas `RFX` |
| `js/25-kaiju.js` | Efectos de Kaiju (zarpazo, rayo atómico, coletazo, explosión atómica, aura radiactiva) y sus marcas de suelo `KFX` |
| `js/26-mechakaiju.js` | Efectos de Mecha-Kaiju (misiles, escudo de hexágonos, garra taladro, rayo de plasma con retículas) |
| `js/27-aventurero.js` | Efectos del Aventurero / Finn (espadazo dorado, salto heroico, mochila, espada de hierba) |
| `js/28-perrito.js` | Efectos del Perro mágico / Jake (puño elástico, brazo largo, brazo martillo, perro gigante) |
| `js/29-gunter.js` | Efectos de Gunter (botellas de cristal, huevo, deslizarse, transformación y aura de ORGALORG) |
| `js/30-lich.js` | Efectos del Lich (fuego verde, apertura y almas del pozo, «Caed» con calavera y columnas de fuego, la Bomba del Champiñón con hongo de caras) |
| `js/31-arrendajo.js` | Efectos del Arrendajo / Mordecai (puñetazo con plumas, carrito de golf, pelotazo, «¡Ooooh!») |
| `js/32-mapache.js` | Efectos del Mapache / Rigby (golpes, puñetazo de la muerte, combo de puños, «El Poder»: el teclado mágico del primer episodio con notas de neón y mobs que desaparecen en espiral con «¡PUF!») |
| `js/33-sombra.js` | Efectos de Sombra / Batman (batarang, bomba de humo con murciélagos, batgancho, «Noche cerrada» con batseñal) |
| `js/34-tinta.js` | Efectos de Tinta / Cuphead (gotas de tinta, carta al cambiar de arma, parry rosa, «Super Arts» con película antigua) |
| `js/35-centella.js` | Efectos de Centella / Sonic (siluetas de velocidad, anillos dorados, carga y explosión sónica, ciclón azul) |
| `js/36-caballerito.js` | Caballerito / Hollow Knight (ficha con máscara, cuernos, capa y aguijón; tajo de media luna con tinta, gotas de la Infección y almas; parada con «¡TING!»; Alma vengativa: espíritu que grita con zarcillos; Abismo descendente con vacío, púas y cráter; Danza de espadas: ciclón de vacío con 3 estelas que giran). Prefijo `ch` |
| `js/37-espina.js` | Efectos de Espina / Hornet (telaraña de seda con agujas, hilo de seda y capullos, lluvia de agujas) |
| `js/38-base.js` | Aspecto de la base: suelo de losas y caminos pre-dibujados (`LB_BAKE`), plataformas vivas, centro con runas, luciérnagas |
| `js/39-proyector.js` | Efectos del Proyector / Naoya (fotogramas de celuloide, congelado y rotura, proyección a 24 fps, dominio) |
| `js/40-visor.js` | Efectos del Visor / Cíclope (destello del visor, golpes de fuerza, rebotes con ángulos, ráfaga total) |
| `js/41-cazaespectros.js` | Efectos del Cazaespectros (punta del rayo de protones, ectoplasma, mochila, trampas, «Cruzar los rayos») |
| `js/42-embaucador.js` | Efectos del Embaucador / Reigen (sal, labia con bocadillos y tarjetas, patada especial, «Reigen al 100 %») |
| `js/43-forjadora.js` | Efectos de la Forjadora / Linterna Verde (puños de luz, plano de las construcciones, jaula, martillo con el símbolo) |
| `js/44-coloso.js` | Efectos de Coloso / Gigante de Hierro (puños de hierro, pisotón, rayo de los ojos, máquina de guerra) |
| `js/45-boxeador.js` | Efectos del Boxeador / Itadori (energía maldita con retraso, Destello oscuro «黒閃», puño divergente, forma maldita) |
| `js/46-prodigio.js` | Efectos de Prodigio / Deku (Full Cowl, golpe de aire, «DETROIT SMASH» con estilo de tajo `deku`, golpe definitivo) |
| `js/47-ritmo.js` | Efectos de Lúcio (ondas sónicas, ecualizador de la canción, disco, pared de sonido, barrera de sonido) |
| `js/48-escudera.js` | Efectos de Brigitte (mangual con cadena, Inspiración, golpe de escudo, latigazo, «¡Reagrupaos!» con estandarte) |
| `js/49-paragon.js` | Superman: capa roja con pliegues que ondean y el escudo de la S en la espalda (`pgCape`, rehecha el 11-12-2026); efectos (estampidos, visión térmica, soplido helado, vuelo supersónico con capa) |
| `js/50-broly.js` | Broly (ficha nueva: hombros enormes con volumen, collar de control con luces verdes, brazales oscuros (sin las joyas doradas del Broly de Z), melena negra larga que se vuelve verde amarillenta y erizada con ojos blancos en la ulti; aura de furia, embestida de ki, rayo de la boca; transformación con columna de luz, rugido «¡GRAAAAAAH!», cráter y onda de polvo; aura de llamas, pasos que agrietan el suelo, pulsos de poder y bolas Eraser Cannon verdes) |
| `js/51-duo.js` | Efectos de Duo / Duolingo (tarjetas con palabras y «✓», grito con notificaciones y campanas, llama de la racha, Duo furioso con su sombra gigante) |
| `js/52-cientifico.js` | Efectos del Científico / Rick (portal de la serie con borde líquido y espiral, babas que salpican, mobs absorbidos y portal de salida, Dimensión verde) |
| `js/53-minero.js` | Efectos del Minero / Steve (barrido de píxeles, crítico, cubos, grietas por fases, orbes de experiencia, aviso de logro, TNT y humo cúbico) |
| `js/54-claude.js` | Efectos de Claude (chispas con estela, asterisco del logo que florece al impactar, tarjetas de cada herramienta, radar, código, diff, plan, mandala del Pensamiento extendido con pulsos por los rayos, razonamiento que se escribe en corro y tarjeta «¡Ya está!») |
| `js/55-chatgpt.js` | Efectos de ChatGPT (ráfagas de tokens con estela que se rompen en letras, alucinaciones con fallos de imagen, imagen generada que estalla, esfera, ecualizador y subtítulos del Modo voz) |
| `js/56-ninjago.js` | Spinjitzu común de Kai, Zane, Jay y Cole (tornado del elemento con hilos dorados) y efectos propios de cada ninja (fuego, hielo, rayo y tierra) |
| `js/57-miku.js` | Efectos de Hatsune Miku (puerro giratorio, clave de sol, notas, escenario del Concierto holográfico con LED, focos, público y pantallas) |
| `js/58-espartano.js` | Efectos del Espartano / Kratos (estela de escarcha del hacha, estallido de hielo al clavarse, vuelta y atrapada, aura y rugido de la Furia espartana) |
| `js/59-dio.js` | Efectos de Dio (El Mundo y la ráfaga de MUDA, cuchillos, ¡WRYYY!, esfera de ZA WARUDO con Dio en color y reloj parado, apisonadora que cae del cielo) |
| `js/60-doraemon.js` | Doraemon (personaje nuevo): cañón de aire, Puerta mágica (teletransporte), Gorrocóptero, Bolsillo mágico con inventos (linterna reductora, cañón gigante, dorayakis) |
| `js/61-chef.js` | Efectos del Chef (cuchillos de cocina, sartén con «¡CLANG!», plato con campana, tarta con nata, mesa del Gran banquete) |
| `js/62-gema.js` | Efectos de Gema / Steven Universe (escudo de Rose con pétalos, burbuja irisada que se abolla y estalla, rosas de la curación, burbuja gigante con la estrella) |
| `js/63-jardinero.js` | Efectos del Jardinero (estilo Pikmin: brotes de 8 tipos con rasgos e impactos propios, silbato, seta venenosa, charco de veneno, nave cebolla y fantasmitas) |
| `js/64-hechicero.js` | Doctor Strange: **ficha `HEROES.hechicero`** (rehecha el 11-12-2026: Capa de Levitación `hcCloak`, cuello alto, sienes canosas, Ojo de Agamotto, mandalas en las manos y anillo de hechicero); runas que salen de un círculo mágico (`hccast`), portal que se traza con chispas, látigo eldritch con cinta desde la mano (`hclash`), Escudos de Seraphim (`hcCastFx2`), Ojo de Agamotto y bandas de reloj del Tiempo detenido. Prefijo `hc` |
| `js/65-angel.js` | Efectos de Ángel / Mercy (rayo del bastón con hebras y símbolo, balas doradas, vuelo con plumas, Resplandor, Valquiria con pilares de luz y halo) |
| `js/66-medico.js` | Efectos del Médico (rayo en hélice de la pistola de curación, jeringas que salpican, sierra, jeringa explosiva y brillo metálico de la Supercarga) |
| `js/67-ingeniero.js` | Efectos del Ingeniero (planos holográficos y despliegue de edificios, fogonazos y casquillos, rayos del dispensador, chispas del teletransportador, llave inglesa) |
| `js/68-mecamaru.js` | Efectos de Mechamaru (pulsos del Cañón ultra, robots que caen del cielo con propulsores, sensor y fogonazos, propulsores del Modo absoluto) |
| `js/69-verde.js` | Bestia verde / Hulk (ficha nueva, puñetazos con cascotes, Gran salto con cráter, roca arrancada, Aplauso de trueno con ondas y pared de polvo, aura del enfado) |
| `js/70-paladin.js` | Paladín / Reinhardt (estela del martillo, escudo de barrera que se despliega, se agrieta y estalla, Carga con propulsores, Golpe sísmico con grietas de magma y losas) |
| `js/71-garras.js` | Garras / Lobezno (ficha nueva, marcas de 3 garras, embestida con «¡SNIKT!», lanzamiento, Frenesí con rugido, aura y bordes rojos) |
| `js/72-motosierra.js` | Motosierra (ficha nueva con la sierra en la frente, cadena que corre, chispas, Peonza, sierra lanzada, Frenesí con «¡BRRRUM!» y punta al rojo) |
| `js/73-golem.js` | Gólem (ficha nueva con grietas turquesa, puños de roca, Pisotón con corona de pilares, Muerte del gólem con rayos por las grietas y lluvia de rocas) |
| `js/74-estrella.js` | Capitán Estrella (escudo metálico con estela tricolor y «¡CLANG!», bloqueo, grito de guerra, «¡Vengadores, unidos!» con estrella de luz en el suelo). Prefijo `cq` |
| `js/75-bola.js` | Bola Demoledora / Hammond (bola de placas que rueda con surcos y chispas, «¡BONK!», golpe sísmico, garfio con cable, minas en arco que revientan en fuego) |
| `js/76-thanos.js` | Thanos (puño del guantelete, efecto propio de cada gema, chasquido con ceniza que se lleva el viento) |
| `js/77-caballaura.js` | Caballaura / The Aura Farmer (ficha nueva de caballo con traje azul, cascos con herradura de aura, Pose épica con flashes y «+1000 AURA», medias lunas de fuego morado, Aura infinita con corro de llamas). Prefijo `cb` |
| `js/78-verity.js` | Lord Sonrisa / Lord Verity (ficha nueva con sombrero blanco, levita y bastón, caritas doradas que revientan, foco de los súbditos, Sonrisa de oro, Forma verdadera con monstruo esquelético, onda de miedo y zarpazos). Prefijo `lv` |
| `js/79-josuke.js` | Josuke y Crazy Diamond (personaje nuevo: stand que aparece al pegar, «¡DORARARA!», Bala restaurada, «Restaurar» que encaja a los mobs en roca y cura, pasiva que arregla al compañero). Prefijo `js` |
| `js/80-gojo.js` | Infinito / Gojo (Rojo que repele, Azul con espirales e implosión, barrera Infinito con ondas, Vacío sin límites con espacio infinito, Púrpura hueco). Prefijo `gj` |
| `js/81-david.js` | Cibernético / David Martínez (siluetas del Sandevistan, motas congeladas, líneas de vídeo y fallos de imagen, Sobrecarga con «CIBERPSICOSIS», subfusil con casquillos, hackeo). Prefijo `cy` |
| `js/82-thor.js` | Tronador / Thor (Mjolnir con chispas, rayo del trueno de varias hebras, rayos con quemaduras, Tormenta divina con nubes y relámpagos). Prefijo `td` |
| `js/83-ironman.js` | Armadura / Iron Man (repulsores con anillo de choque, micromisiles con humo y bola de fuego, Unirrayo con reactor, lente y aros de calor; retoca la ficha). Prefijo `ir` |
| `js/84-godzilla.js` | Kaiju en 3 estilos elegibles en el vestuario: Godzilla MonsterVerse (combo con coletazo, modo fuego, pulso nuclear con 2.ª Q), Shin Godzilla (4 formas por tiempo, sangre, aliento morado por boca y cola, rayos dorsales, mini Godzillas) y Godzilla −1.0 (regeneración, placas que suben, macroexplosión, cara quemada). Cada estilo carga el aliento a su manera (`gzChargeFx`, `gzChargeAir`, `gzReleaseFx`): nada de aros que se cierran. `GZ_X[estilo].scale` agranda el dibujo y `.hit` el cuerpo. Silueta propia de MonsterVerse, −1.0 y Última en `GZ_SH` (tronco, muslos, cola, placas) con `gzSkin` y `gzHeadMV/M1/Ult`. Prefijo `gz` |
| `js/85-jonesy.js` | Recluta / Jonesy de Fortnite (ficha con pelo castaño, barba, chaleco y SCAR dorado; grieta de la ulti como las de Fortnite: desgarrón de luz con bordes de cristal roto, grietas moradas y cubitos). Prefijo `jn` |
| `js/86-madeline.js` | Madeline / Celeste (melena que ondea y cambia de color con el impulso, siluetas del impulso, cristales verdes que se rompen, pluma dorada, espejo de Badeline). Prefijo `ml` |
| `js/87-peacemaker.js` | Peacemaker (trazadoras doradas, Sonic Boom con «ACTIVATE SONIC BOOM» en el clic derecho y a toda potencia en la C, Eagly: águila calva que pica a los mobs). Prefijo `pm` |
| `js/88-vegeta.js` | Vegeta (aura de llamas, ráfagas de ki, Big Bang con cúpula y cráter, Galick Ho y Final Flash con hebras en espiral, aura del orgullo y del súper saiyan azul). Prefijo `vg` |
| `js/89-omni.js` | Omnichico / Ben 10 (reloj con destello al transformarse y pitido al volver, presencia y golpes de cada alien, Alien X con espacio cósmico). Prefijo `om` |
| `js/90-tusk.js` | Tusk (uñas que giran, espirales áureas, agujeros que se arrastran, actos 1-4, rotación infinita). Prefijo `tk` |
| `js/91-blaster.js` | Speed Blaster (combos eléctricos con siluetas, remate, Blitz en zigzag de mob en mob, Overdrive, contador de combo). Prefijo `bz` |
| `js/92-enten.js` | Enten / Chihiro de Kagurabachi (tajos de tinta con filo de oro, pez dorado dentro de los tajos de energía, banco de peces «金魚», Ola «波», anillo de espejos carmesí «鏡» y golpe devuelto). Prefijo `et` |
| `js/93-todo.js` | Aoi Todo (palmada Boogie Woogie **instantánea y de energía maldita azul**: sin la animación de palmada de Hulk, con «¡PLAS!», llamas azules `aoCursed`, aura al aparecer, destellos y arcos cruzados del intercambio, puñetazos de aire comprimido, «Mejor amigo» con el hermano imaginario y el recuerdo dorado). Prefijo `ao` |
| `js/94-taladro.js` | Taladro / Gurren Lagann (ficha con las gafas de Kamina y Lagann de cabeza, taladro metálico con estrías y energía espiral verde, chispas y surcos de la Perforación, taladro lanzado, aura del poder espiral, Giga Drill Break con líneas de manga y estallido en espiral). Prefijo `tl` |
| `js/95-invencible.js` | Titán / Invincible (ficha con traje amarillo, hombros y guantes azules, antifaz con lentes blancas y pelo negro; puñetazos con estampido, anillo de vapor y salpicadura de sangre que mancha el suelo; Picado con estampido sónico y siluetas; ulti: despegue con ondas, vuelo visto desde arriba con capa de viento, caída como un meteorito con cráter, grietas y el rótulo «INVENCIBLE» de la cabecera manchado de sangre). Prefijo `iv` |
| `js/96-ias.js` | Registro común de las IA nuevas: `AIX[id]` (habilidad, ulti, C, evoluciones, tick, barra del HUD, capas de dibujo), `AIB[estilo de bala]` (dibujo e impacto) y `AIK[prefijo]` (un solo recorrido de RFX/KFX para todas). El núcleo solo tiene un gancho por sistema |
| `js/97-grok.js` | Grok (ficha negra con el logo del anillo roto y la barra; equis blancas que giran; publicación viral que salta de mob en mob con «me gusta»; respuesta sarcástica con bocadillos; Superordenador Colossus: torres de servidores que caen del cielo, cables con datos, suelo con rejilla y el logo gigante, rayos a los mobs). Prefijo `gk` |
| `js/98-gemini.js` | Gemini (ficha azul noche con el destello de 4 puntas en degradado azul-morado-rosa; dos chispas que se trenzan; Destello que estalla al salir y al llegar; Nano Banana con cajita de «prompt» y píxeles; Constelación de Géminis: cielo nocturno, estrellas sobre los mobs, líneas que se dibujan y estallan, destello gigante). Prefijo `gn` |
| `js/99-copilot.js` | Copilot (ficha oscura con el logo de dos cintas en degradado y auriculares de piloto; cintas de colores que ondean; Autocompletar: línea fantasma con texto gris y tecla «Tab» que se acepta y se llena de color; Clippy, el clip de Office con ojos, cejas y bocadillo amarillo; Piloto automático: avión visto desde arriba con su sombra y estelas que suelta bombas). Prefijo `cp` |
| `js/100-perplexity.js` | Perplexity (ficha casi negra con el logo geométrico turquesa; citas numeradas que persiguen; barra de búsqueda que se escribe y enlaces discontinuos a los mobs con su cita; Investigación a fondo: tarjetas de fuentes con favicon que giran, contador de fuentes, enlaces a los mobs y el informe que cae del cielo con hojas volando y el sello «INFORME LISTO»). Prefijo `px` |
| `js/101-metaai.js` | Meta AI (ficha oscura con el anillo del logo en degradado azul-morado-rosa y gafas de RV delante; anillitos de tres colores; lluvia de reacciones (corazones y «me gusta») que persiguen y curan; foto con flash y visor «REC» de las gafas inteligentes; Metaverso: suelo de rejilla de neón con cubitos de píxel, borde con el degradado y gafas de RV sobre los mobs de dentro). Prefijo `mt` |
| `js/102-rutas.js` | **Rutas de los mobs**: mapa de distancias (flow field) en una rejilla de 32 px con Dijkstra desde los jugadores vivos. Los mobs que no te ven (pared, sólido grande o bloque en medio) siguen la ruta hacia el punto más lejano que ven; las puertas cerradas son paso caro (van a aporrearlas si no hay otro camino); `pfReachable` hace que los mobs aparezcan donde hay camino. Prefijo `pf` |
| `js/103-sans.js` | Huesitos / Sans (ficha con capucha de pelo blanco, sonrisa y ojo que se enciende en azul y amarillo; huesos que giran con estela y se rompen con «KR»; Huesos del suelo como valla de huesos que revienta el suelo; Gaster Blasters que entran girando, cargan, disparan un rayo que vibra y se deshacen en polvo; mundo apagado y bocadillo «* vas a pasarlo muy mal.» en la ulti; esquiva con rastro azul). Prefijo `sn` |
| `js/104-voltio.js` | Voltio / Mega Man (ficha con casco, franja y cañón en el brazo; limones; carga en 2 fases con motas, arcos y traje que parpadea; plasma con colas en media luna; explosión de 4 destellos y anillo de esferas; Hoja metálica con traje del color del arma; perro cohete que llega en un rayo de teletransporte; Megacarga con rayos que se le meten y barra de 28 muescas en el suelo). Prefijo `vl` |
| `js/105-aang.js` | Aang (personaje nuevo, registrado en `AIX`): ficha con la flecha azul en la cabeza, túnica naranja y bastón planeador; disparo del elemento activo (remolino de aire, gota de agua que frena y cura, roca que aturde, llamas que queman); «Cambiar de elemento» con onda propia de cada uno (remolinos, ola, picos de roca, aro de fuego) y el símbolo de la nación; C: patinete de aire; ulti Estado Avatar con tatuaje y ojos que brillan, esfera de aire, anillo de agua, rocas y aro de fuego que golpean por turnos. Prefijo `aa` |
| `js/106-frieren.js` | Frieren (personaje nuevo, registrado en `AIX`): ficha con pelo blanco, dos coletas con lazo, orejas de elfa, pendientes rojos, capa blanca con ribete dorado y bastón con la gema roja; Zoltraak (rayitos blancos que salen de un circulito mágico); Magia defensiva: cúpula de hexágonos más densa en el borde que para las balas con un destello hexagonal; C: Zoltraak concentrado (círculo mágico de canto y rayo gordo con marca en el suelo); ulti Campo de flores: círculo de lanzamiento con estrella, flores azules pre-dibujadas que brotan del centro hacia fuera, anillo de runas y seis círculos en el borde que disparan Zoltraak. Prefijo `fr` |
| `js/107-mono.js` | Mono dardero (Bloons TD): ficha nueva (pelo marrón, cara de corazón, orejas grandes, cola en espiral; tira los dardos con la mano y coge otro), dardos con punta de acero y plumas rojas (`dmdart`), estallido «¡POP!» de globo con trozos de goma al reventar mobs, abanico de dardos y «×3» del Triple dardo, bolas de pinchos de hierro que ruedan con chispas al rebotar (`dmspike`) y piel de plátano con mobs mareados (zona `evoz` con `fx: 'dmbanana'`). Solo aspecto. Prefijo `dm` |
| `js/108-skins.js` | **Skins con kit propio**: `SKINS[charId]` (lista; la 1.ª es la normal), `SKD[id]` (definición: `c` con los campos de `CHARS` que cambian, `shoot`/`melee`/`ab`/`ult`/`tick`/`ground`/`air`/`bar`/`beam`/`draw`, `perks`, `evo`, `leg`, `anims`), `skBase`, `skAdd`, `skMake` (copia de `Q.c` con la skin), `skHookEvo` (las evoluciones salen de la skin), botones del vestuario (`skStyleHtml`), `SKZ[fx]` (zonas `evoz` propias). Se guarda en `asedio_skin_<id>`; `Q.skin` llega al invitado. Ganchos en `shootGun`, `meleeSwing`, `abilityBody`, `useUlt`, el tick, `animSpec`, `drawHero` (`c.hero`), `drawBullet` (estilos `sk…` vía `AIB`) y `drawZone` |
| `js/109-mecha.js` | Mecha-Kaiju en 2 skins: **Mechagodzilla 1974** (la normal: misiles de los dedos, barrera giratoria, Rayo espacial en la C, ulti Ataque total con láser del pecho y haces arcoíris) y **Mechagodzilla MonsterVerse** (plata con luces rojas, cuerpo a cuerpo: puñetazos, propulsores, Cola taladro en la C, ulti Grito de protones). Prefijo `mz` |
| `js/110-godzillas.js` | Kaiju: estilos **Godzilla Última** (Singular Point: color de Godzilla normal, Polvo rojo, Rayo atómico azul por 7 anillos, cristales de Archetype en la C, ulti Catástrofe roja) y **Godzilla Earth** (enorme, se dibuja 1,7 veces más grande; lento y duro, Rayo calorífico de largo alcance, Escudo asimétrico en la C, ulti Pulso electromagnético + sobrecalentamiento). Se enganchan con `GZ_X` en `84-godzilla.js`. Prefijo `gq` |
| `js/111-monos.js` | Mono dardero en 4 skins de BTD6: **Ninja** (shurikens, Bomba cegadora, Sabotaje, Gran maestro ninja), **Francotirador** (disparo instantáneo, Tiro incapacitante, Metralla, élite + caja de suministros), **Bumerán** (bumeranes, Turbo, Rebote de gujas, Señor de las gujas) y **Súper mono** (láseres, Plasma, Aniquilación, Avatar del sol). Prefijo `mq` |
| `js/112-gears.js` | Elástico (Luffy) en 4 skins: **Gear 2** (Jet Pistol/Gatling/Bazooka, Red Hawk), **Gear 3** (Gigant Pistol, Elephant Gun, Gigant Axe, Elephant Gatling), **Gear 4** (Kong Gun, Culverin, Leo Bazooka, King Kong Gun) y **Gear 5** (golpes de cómic, Suelo de goma, Agarrar el rayo, Bajrang Gun). Prefijo `lf` |
| `js/113-armaduras.js` | Armadura (Iron Man) en 2 skins: **War Machine** (ametralladora de hombro, Andanada, misil Ex-Wife, Fuego a discreción) y **Hulkbuster** (puños neumáticos, Martillo neumático, Recambio de Verónica, cápsula de Verónica con jaula hexagonal). Prefijo `ws` |
| `js/114-spacegodzilla.js` | Kaiju: 6.º estilo **Space Godzilla** (azul marino, racimos de cristal en los hombros, colmillos y cresta de cristal, placas de cristal `sgShardPlate`). Pasiva: siembra cristales al andar (zonas `evoz` con `fx: 'sgcrys'`, 6 como mucho) y cada uno cerca da +10 % de daño (`P.sgPow`, en `dmgBonus`) con hilos de energía a los hombros; Rayo corona trenzado, C Vuelo de cristal (`P.sgFly`, invulnerable), ulti Campo de cristales (8 torres `fx: 'sgtower'` que lanzan rayos). Usa los ganchos `GZ_X.headShape` y `GZ_X.plateFn` de `84-godzilla.js`. Prefijo `sg` |
| `js/115-link.js` | Explorador en 2 skins: **Link (BotW)** (túnica azul, Espada Maestra y escudo hyliano; Bomba remota que bota y pita, C Paralización: el mob se tiñe de amarillo, acumula los golpes en una flecha que crece y sale disparado; ulti Furia de Urbosa) y **Link (TotK)** (brazo de Rauru, rama con roca fusionada y escudo con cohete; Ultramano que agarra y lanza, C Cañón zonai montado con Autoconstrucción a tu lado, ulti Los Sabios: Tulin, Riju, Yunobo y Sidon). La Paralización y el cañón se dibujan encima de los mobs (`lkAir`). `drawHeldTrail` acepta `s.tc` (color del rastro). Prefijo `lk` |
| `js/116-miles.js` | Arácnido: skin **Miles Morales** (ficha negra con telaraña roja, ojos blancos angulosos y araña roja en la espalda; telarañas `skmrweb` con el mismo daño y frenado; Puñetazo veneno: se lanza con siluetas rojo/cian y suelta una descarga con «¡ZAP!» de cómic; C Camuflaje: `P.stealth` + contorno con desfase rojo/cian, la siguiente telaraña hace el triple; ulti Megaexplosión veneno: flota cargando y estalla con aro dentado, trama de puntos y «¡BZZZT!», mismo daño y radio que la Red gigante). La skin no se balancea: `useAbility` solo llama a `webAttach` si el Arácnido no lleva skin. Prefijo `mr` |
| `js/117-dva.js` | D.Va (id `pilota`): MEKA rosa y blanco con el conejito, cabina con D.Va, cañones de fusión y turbinas con llama azul (`dvDraw`, al que llama `drawPilota`); D.Va a pie con melena, auriculares y pistola rosa; Matriz de defensa en la C (`dvMatrix`/`dvTick`: cono con rejilla de hexágonos que se come las balas enemigas, `P.dvMx`); «¡NERF THIS!» y explosión rosa en la Autodestrucción. **Los efectos de `aiReg` no se envuelven solos en `save`/`restore`: hazlo en cada uno** (si no, el HUD y la decoración salen desplazados). Prefijo `dv` |
| `js/118-hakari.js` | Hakari (id `tahur`, ficha `HEROES.hakari`): pelo rubio hacia atrás, abrigo oscuro con capucha y bola de pachinko en la mano; bolas de pachinko de acero y de oro (`AIB.hqball`, «¡REACH!»); panel de pachinko con bombillas sobre la cabeza (`drawSlotMachine`); dominio «Idle Death Gamble» 坐殺博徒 en la ulti (zona `evoz` con `fx: 'hqdom'`: tablero con clavos, bolas que caen y marco de neón); vapor y brillo dorado durante el jackpot (técnica inversa). Misma tragaperras y números que el Tahúr. Prefijo `hq` (`hk` es de Hulk) |
| `js/119-gambito.js` | Gambito (personaje nuevo, registrado en `AIX`; ficha `HEROES.gambito`): gabardina marrón con faldones al viento, capucha magenta con ribete negro, melena castaña, ojos rojos sobre negro y abanico de cartas cargadas; cartas cinéticas `AIB.rlcard` que estallan al chocar (`rlBurst`, radio `P.rlBoom`); Bastón cinético que gira con estela (`P.rlSpin`); C Baraja cargada (12 cartas en círculo); ulti Royal Flush: abanico de 10-J-Q-K-A de corazones (`P.rlFlush`) que salen hacia los enemigos con más vida. Prefijo `rl` |
| `js/120-cazadores.js` | Depredador (`cazador`) y Alien (`acechador`) con **diseños propios** (no copias de las películas): `HEROES.cazador` (casco de bronce con cuernos hacia atrás, rendija ámbar, capa con jirones y colmillos, guantelete con dos cuchillas, cañón en el hombro izquierdo) y `HEROES.acechador` (caparazón negro con venas de ácido, 4 ojos verdes, pinzas, púas y cola segmentada con aguijón). `ytDraw` (gancho en `drawPlayer`): camuflaje que tiembla, sombra del sigilo y mira roja; red que vuela y se cierra (`ytNet`, `ytNetLand`); disco `AIB.ytdisc`; bomba de muñeca `ytBomb`; aguijón `AIB.xnsting` (C del Alien); charco de ácido `xnAcid` (zona `rad` con `acid`). Prefijos `yt` y `xn` |
| `js/121-shangchi.js` | Shang-Chi (personaje nuevo, registrado en `AIX`; ficha `HEROES.shangchi`): pelo negro, chaqueta roja con escamas doradas de dragón y los Diez Anillos en los antebrazos (los que están fuera desaparecen del brazo; `sqRingsOut`); anillos que van y vuelven (`AIB.sqring`, kind `boomer`, brazos alternos); Látigo de anillos (`P.sqWhip`: cadena de 10 anillos que barre un arco); C Barrera de anillos (`P.sqOrb`: giran alrededor y paran balas); ulti Los Diez Anillos (`P.sqUlt`: halo con mandala, caen uno a uno sobre los más fuertes con aro quemado `sqmark` y vuelven en espiral con onda). Prefijo `sq` |
| `js/122-genji.js` | Genji (personaje nuevo, registrado en `AIX` con ataque propio `shoot`; ficha `HEROES.genji`): armadura plateada, casco con visera negra y luces verdes, katana y wakizashi a la espalda; ráfaga de 3 shurikens `AIB.geshur`; Desviar (`P.geDef`: katana girando delante, devuelve las balas con «¡TING!»); C Golpe veloz (`P.geDash`, se recarga si mata); ulti Hoja de dragón (`P.geUlt`: dragón verde enroscado y tajos en media luna). Prefijo `ge` |
| `js/123-joker.js` | Joker de Persona 5 (personaje nuevo, registrado en `AIX` con `shoot`; ficha `HEROES.joker`): pelo negro rizado, antifaz blanco, gabardina con faldones partidos y guantes rojos; combo tajo-tajo-tiro (`AIB.pzshot`); ¡Persona!: Eiha (`P.pzArs`: Arsène con alas, chistera y ojos amarillos entre llamas azules; remolino de maldición `pzeiha` y sello en el suelo); C Emboscada con gancho (`P.pzHook`); ulti ¡Ataque total! (`P.pzAoa`: rótulo de letras recortadas `pzRansom`, nubes de pelea sobre los mobs y tarjeta final roja y negra solo en la pantalla de quien la lanza). Prefijo `pz` |
| `js/124-batman.js` | **Batman rehecho** (id `sombra`, registrado en `AIX` sin `shoot`: el batarang sigue siendo el de `33-sombra.js`): ficha nueva `HEROES.sombra` (capucha con orejas, barbilla, guanteletes con aletas y capa con festones de ala `bmCapePath`); Combate fluido (`P.bmFF`: salta de mob en mob con contador «×N» y derribo); C Humo y batgancho (zona `smoke` + gancho + invisible); ulti Noche cerrada + Batwing (`P.bmWing`, dos pasadas con misiles `bmmis`). **Skin Batman Beyond** (`skbbeyond`, ficha `HEROES.bbeyond`: traje negro con el murciélago rojo y alas): batarangs láser `AIB.skbbrang`, Vuelo con alas, C Camuflaje óptico, ulti Ataque aéreo (`P.bbAir`, bat-bombas y picado). Prefijos `bm` y `bb` |
| `js/125-doom.js` | Doctor Doom (personaje nuevo, registrado en `AIX` con `shoot`; ficha `HEROES.doom`): máscara de acero con rendijas y rejilla, capucha y capa verdes con pliegues, guanteletes de acero; rayos místicos en zigzag (`AIB.ddbolt`, `ddBolt`) que salen de mano alterna; Campo de fuerza (`P.ddFld`: esfera con dos aros de runas y chispazos, para las balas y estalla al acabar); C Misiles de la armadura (6 minimisiles en curva con humo); ulti Hechicero supremo (`P.ddUlt`/`ddUX`/`ddUY`: círculo mágico pre-dibujado `ddCircleSpr` con runas, estrella de ocho puntas y la máscara de Doom, rayos que caen del cielo y columna de llamas verdes al final). Prefijo `dd` |
| `js/126-mrbeast.js` | MrBeast (personaje nuevo, registrado en `AIX` con `shoot`; ficha `HEROES.mrbeast`): pelo castaño corto, barba, sonrisa y sudadera azul con la capucha a la espalda y cordones rosas, fajo de billetes en la mano; fajos que giran y revientan en billetes y «$» (`AIB.mbcash`, billete pre-dibujado `mbBillSpr`); Último en salir del círculo (`P.mbCirc`/`mbCX`/`mbCY`: círculo rojo pintado con cuenta atrás gigante y confeti al acabar); C Feastables (tabletas de chocolate que curan); ulti Regalo de un millón (`P.mbUlt`/`mbUX`/`mbUY`: cheque gigante que cae y rebota, lluvia de billetes determinista, montones en el suelo y confeti final). Prefijo `mb` |
| `js/127-bakugo.js` | Bakugo de My Hero Academia (personaje nuevo, registrado en `AIX` con `shoot`; ficha `HEROES.bakugo`): pelo rubio ceniza de pinchos, antifaz negro con borde naranja, ojos rojos, X naranja en la espalda y guanteletes-granada (`bkGauntlet`, el derecho con la anilla); explosiones de las palmas (`AIB.bkblast`, `bkBoom`: fuego que se vuelve humo, chispas y quemaduras; revientan también al final del recorrido); AP Shot (rayo en línea con espiral, manos juntas `P.bkAp`); C Granada aturdidora (fogonazo blanco con rayos); ulti Howitzer Impact (`P.bkUlt`/`bkSX`/`bkTX`…: tornado de dos brazos de explosiones, vuelo con sombra, marca del objetivo y hongo de fuego al caer). Prefijo `bk` |
| `js/128-piccolo.js` | Piccolo de Dragon Ball (personaje nuevo, registrado en `AIX` con `shoot`; ficha `HEROES.piccolo`): piel verde, turbante blanco con pliegues y antenas, orejas puntiagudas, capa blanca con hombreras, gi morado con fajín azul y brazos con manchas rosas; ráfagas de ki amarillo (`AIB.pcki`); Makankosappo (`P.pcCh`: dedos en la frente con motas y espiral, rayo fino con dos hebras en espiral); C Brazo elástico (`P.pcArm`: brazo que se estira, agarra y trae al mob); ulti Hellzone Grenade (`P.pcUlt`/`pcUX`/`pcUY`: 16 esferas deterministas `pcOrbPos` que salen en curva, flotan con una red de luz y caen a la vez en una cúpula de luz con cráter). Prefijo `pc` |
| `js/129-rotulos.js` | **Rótulos de ulti y habilidad** («cut-ins»): `cutin(texto, sub)` (se llama con `P` = quien lo lanza) en vez de `banner()`. **Solo para los personajes de `RO_STYLE`**; los demás **no sacan ningún texto** al lanzar la ulti o una habilidad (12-12-2026: el usuario quitó el aviso plano de todos los personajes; solo se pone rótulo si hay algo chulo de su serie, y Joker conserva el suyo de `123-joker.js`). Estilos en uso: `dominio` (tarjeta de expansión de dominio con el kanji de `RO_DOM`: Gojo, Naoya, Hakari y Sukuna; `RO_ONLY` hace que Itadori solo lo use en el dominio), `jojo` («ゴゴゴゴ» y letras de manga, kana de `RO_KANA`: Dio, Johnny, Jotaro, Josuke, Gyro), `logro` (aviso de logro de Minecraft: Steve), `balatro` (fichas × multi con las cuentas reales de la Escalera real: Jimbo), `hk` (título de jefe con adorno: Hollow Knight, Hornet), `manga` (GIGA DRILL BREAK con líneas de concentración: Gurren Lagann), `toho` (título de película ゴジラ / メカゴジラ: Godzilla, Mechagodzilla) y `comic` (viñeta de cómic: Hulk, Thanos, Capitán América, Doom). Quedan escritos sin usar `anime`, `tech`, `retro`, `toon`, `arcane`, `cine` y `persona`. `ultCutName()` (07-ultis) elige la parte que toca de un nombre de ulti con « / » (Johnny). Duración por estilo en `RO_LENS`. `banner()` queda para los avisos del juego y deja `game.bannerWho` vacío. `game.bannerWho`/`bannerPi` viajan en la instantánea (`bn`). Prefijo `ro` |
| `js/130-deshielo.js` | **Modo incremental «Derretir el Reino Helado»** (12-12-2026; rehecho el 13-12 para jugarse **dentro del motor** con el kit entero del personaje). `dhOpen` → `dhRun` monta una partida con `game.mode = 'hielo'`, `game.phase = 'hielo'` y `curBiome = 'helado'` (`BIOMES.helado`, 2400×1720; no está en `BIOME_KEYS`), sin tocar tu personaje de la base; `dhLeave` guarda y vuelve con `goMenu`. El hielo son **trozos de Voronoi** (`DH_C`, rejilla de 40 px con sitios desplazados) con vida `25·K·10^(E·rango^1,1)` (más gordos lejos de `DH_START` y alrededor del castillo). Los trozos cerca de la cámara son **enemigos invisibles y quietos** (`e.dhc` = número del trozo; el jefe, `e.dhBoss`): ganchos en `damageEnemy`/`killEnemy` (→ `dhIceDamage`/`dhIceKill`), el bucle de enemigos y `separate` de `11-bucle.js` (no se mueven), `drawEnemy` (no se dibujan), `render` (`dhFloor` en vez del suelo del mapa, `dhWorld` tras los enemigos, `dhAir` arriba), `drawHud` (`dhHudTop` en vez de la vida y `dhHud` en el centro), `resize` (`dhPanelW`: la tienda ocupa la derecha), `mobileTick` (solo ataca mientras mantienes ⚔, `DHX.atk`), `invulnerable` y `achUnlock` (sin logros). Daño al hielo = daño del motor × `dhK` (iguala a los personajes) × `dhStr` (Fuerza ×1,5 por nivel, gemas ×1,25, fuego ×2), y pasa por `dhBudget` (reserva de 20 s de daño «normal» que se rellena a 2/s; sin reserva cada golpe hace el 10 %: así los kits que golpean cientos de trozos a la vez no se pasan el modo en 5 min). Los ayudantes y el bot eligen trozo con `dhBestIce` (camino + golpes) y, si se atascan contra hielo, rompen el que les corta el paso. Al romperse: triángulos que saltan y rebotan (`DHX.shards`), destello, brillos, gotas que vuelan al marcador, combo con notas que suben y rótulos (`DH_CMB`), grieta que salta a los vecinos (18 % de su vida) y sonido de avalancha con muchos a la vez. El hielo es sólido (`dhPrePlayer`/`dhPostPlayer`; los que vuelan o van bajo tierra pasan). Baldosas de 320 px pre-dibujadas (`DH_TILES`, se rehacen solo las que cambian). Secretos `DH_SEC` (siempre en el mismo sitio, se intuyen bajo el hielo con un destello). Ayudantes `DH_HELP` (cada nivel se paga en ~300 s, ×2 a los niveles 10, 25, 50…) con su efecto (`dhHelperTick`). Jefe: el Rey Hielo (vida ≈ 25 s de tu daño + ayudantes) lanza carámbanos y púas que te congelan (pulsa para romper el cubo) y congela ayudantes (acércate para soltarlos); al ganar, ola de deshielo y el castillo se derrumba. La ulti se carga rompiendo hielo. Pausa con Esc o al perder el foco (`pauseGame` llama a `dhPause`; `state = 'dhpause'`). Guardado en `asedio_hielo` (`v: 3`, vida de cada trozo en 16 niveles por tramos).  **Reinos (13-12-2026)**: `DH_WORLDS` (5 reinos: colores de los trozos `ice`, suelo `floor` pintado por `dhFloorBake` con `DH_FLOOR`, castillo `cas`, jefe `boss` con textos y colores, héroes, mobs, diario, trofeo, los que rompen el doble `weak`, dureza `E` y escala `K = 10^(1,5·reino)` que multiplica vida, gotas, precios y poder), `DHV` = reino actual, `dhSetWorld` (mueve `DH_START`/`DH_CASTLE` y obliga a rehacer texturas), `dhTravel`/`dhGoWorld` (reino nuevo desde cero, guarda `world`, `tplay`, `best`), trofeos `dhTro()` = reinos liberados → `dhTroStr()` (Fuerza ×1,25 cada uno, solo al personaje: si se dan a los ayudantes, los reinos siguientes se pasan en 3 min). Bloques especiales `c.sp` (`DH_SPC`, siempre los mismos): 1 = núcleo explosivo (`dhBoomGo`: revienta un radio de 105 con 3,2× su vida, encadena, deja quemadura), 2 = veta de oro (`dhGold`, 12× sus gotas). El jefe sale del castillo hacia el inicio (`dhBossDir`) y se dibuja con `dhBossDraw` (ORGALORG con `drawOrgalorg`). Pausa con la tira de reinos (`dhWorldStrip`). Ayudantes a 300 s por nivel y tope de daño sostenido 2× (`dhBudget`). Bot de prueba `DHX.bot = 1` (`dhBotTick`). Ganchos `__asedio.dh`. Prefijo `dh` |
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
- **Rótulos**: los de ulti o habilidad de un personaje van con `cutin(texto, sub)` (`129-rotulos.js`; si el personaje no tiene rótulo propio no sale nada), estilo según el
- **Las ultis no cargan la ulti** (12-12-2026): al lanzarla, `P.ultLockT = game.t + ultLockDur(desc)` (los segundos más largos que pone la descripción de la ulti + 1,5 s; mínimo 6 s). Mientras `ultLocked(P)`, ni las muertes, ni las curas, ni la sinergia «rivales» suben `P.ult`. Si añades otra fuente de carga de ulti, ponle `!ultLocked(P)`.
  personaje); `banner(texto, sub)` es solo para avisos del juego.
- **Efectos rápidos**: `burst`, `addText`, `rings.push`, `game.shake`, `game.flash`, `sfx(nombre)`. Los de hielo
  están en `22-reyhielo.js` (`iceShards`, `iceGlow`, `iceRing`…) y se pueden reutilizar.
- **Dibujo**: `render()` en `14-aspecto.js` define las capas: suelo → zonas → enemigos → jugadores → efectos
  aéreos → HUD. Cada personaje tiene `back`, `weapon`, `top` y `face` en `HEROES`.
- **Interfaz**: paneles HTML `.overlay` (`openPanel(id)` / `closePanel()`); el HUD se dibuja en el lienzo.
- **Guardado**: todo en `localStorage` con claves `asedio_*`:
  - `asedio_monedas`, `asedio_desbloqueados`, `asedio_frag`, `asedio_pity`;
  - `asedio_todos` (todos desbloqueados), `asedio_dev` (modo developer), `asedio_opciones`, `asedio_logros`…
  - `asedio_skin_<id>` (skin elegida de cada personaje) y `asedio_kaiju_estilo`;
  - `asedio_hielo` (partida del modo incremental: reino actual `world`, su progreso y el tiempo de los anteriores).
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
- **Campos «_…» del jugador**: no se envían a los invitados (`playerDelta` en `15-online.js`). Son el estado local con el que
  cada cliente detecta cambios y lanza los efectos (`Q._gk`, `Q._bl`…). Lo que deba llegar al invitado no puede empezar por `_`.
- **Rutas de los mobs** (`102-rutas.js`): la rejilla se rehace sola si cambian paredes, sólidos o bloques. Si añades un tipo de obstáculo nuevo que los mobs no puedan cruzar, márcalo en `pfBuildBlocked`.
- **Rendimiento**: evita crear degradados por partícula y por fotograma; usa sprites pre-dibujados (ver
  `NOTAS-REY-HIELO.md`, punto 4).

---

### Juego principal, versión y programa de Windows (25-12-2026)
- **El juego principal ES la beta** (lo pidió el usuario). `index.html` de la raíz es el de `beta/` cargando sus archivos desde ahí (`<base href="beta/">`): se genera con `herramientas/principal.sh` y no se edita a mano. Se trabaja en `beta/`; `alfa/` sigue aparte. `js/`, `css/`, `img/` y `sonidos/` de la raíz son el juego antiguo y ya no los carga nadie.
- **En cada actualización de `beta/`** (lo pidió el usuario), al final:
  1. si cambió `beta/index.html`: `herramientas/principal.sh`;
  2. poner lo nuevo en `herramientas/exe/novedades.txt` (es público: sin pistas de nada cifrado) y hacer commit de todo;
  3. `node herramientas/exe/version.js guarda` → escribe `beta/version.json` (huella de cada archivo y commit del que se bajan) → commit y push. **Ese archivo es el que avisa a los jugadores.**
- **Actualización desde el juego**: `beta/js/actualiza.js` (botón «Actualizar» del menú y «Versión del juego» en Ajustes; solo existe en el programa) y `herramientas/exe/app/actualiza.js` (baja solo lo que cambia, comprueba la huella, monta la carpeta en los datos del programa y recarga; si algo falla sigue con la que tenía). No cambiar el origen `file://` ni el `productName`: se perderían las partidas guardadas.
- **Release única** (etiqueta `juego`, con `Asedio.exe`): la hace GitHub con `.github/workflows/release.yml` cuando cambia `beta/version.json`. Las sesiones de Claude no pueden crear releases (403), por eso ese archivo lo pone el usuario desde la web; su contenido está en `herramientas/exe/release.yml`. Si cambia `herramientas/exe/app/`, subir `programa` en `app/package.json`: a los jugadores les saldrá «Descargar el programa nuevo».
- **Aplicación de Android (26-12-2026)**: `Asedio.apk` en la raíz (se baja de `https://biithh.github.io/Jueguecito/Asedio.apk`), hecha con `herramientas/apk/` sin Gradle. Es solo la cáscara (0,3 MB): la primera vez baja el juego (`assets/carga.html`) y después se actualiza con el mismo botón y el mismo `beta/version.json` que el `.exe`, así que **con publicar como siempre se actualiza también el móvil**.
  - `Principal.java` (la ventana: un WebView a pantalla completa, a todos los hercios; sirve los archivos guardados), `Juego.java` (bajar y actualizar; cada archivo se guarda por su huella) y `assets/puente.js` (`AsedioPC` con `apk: 1`; `window.ASEDIO_APK`; `__atras()` = botón atrás). En ella el motor propio va encendido también en el móvil.
  - Solo hay que volver a montarla si cambia esa carpeta: subir `numero`, `monta.sh` y publicar; `version.js` apunta su número y su huella (`apk`) y a los jugadores les sale «Actualizar». **Hace falta la llave de firma**, que no está en el repositorio: la tiene el usuario en su carpeta privada (`asedio.p12` y `clave.txt`). Sin ella, pedírsela; no crear otra.
  - **No cambiar** `SITIO` (Principal.java), el paquete `asedio.juego` ni la llave: se perderían las partidas.
  - Probarla: `DEPURA=1 monta.sh p.apk` y `am start -n asedio.juego/.Principal --es prueba http://10.0.2.2:8099/` contra un servidor propio.
- Montarlo a mano: `cd herramientas/exe && npm ci && node monta.js && npx electron-builder --win portable --x64 --prepackaged listo -c constructor.json`.

### Motor gráfico propio (25-12-2026, beta)
- Al usuario (RTX 5070) le iba a 16 FPS: Chromium dibujaba el lienzo 2D con el procesador. **`beta/js/motor.js` (`Motor`)** es un contexto 2D propio sobre WebGL 2: el juego sigue llamando a `ctx.fill()`, `ctx.drawImage()`… y todo va directo a la tarjeta. Se elige en `01-nucleo.js`; sin WebGL 2, con gráfica emulada o en móvil se usa el del navegador (`Motor.on`, `Motor.fallo`). Ajuste «Motor gráfico» (`asedio_motor` = `auto|propio|nav`). `trazador.js` alivia los trazos cuando dibuja el navegador.
- **Reglas**: nada de `getImageData` en partida; un lienzo que se rehace en cada fotograma se hace con `capaAbre(clave, w, h)` … `capaCierra(clave)` (se queda en la gráfica; se pueden anidar, pero no dibujar una capa sobre sí misma) y para copiar la pantalla, `capaPantalla(clave, w, h)`, nunca `drawImage(cv…)`. Una función nueva del lienzo que use el juego tiene que existir en la clase `Lienzo`, y un modo de mezcla nuevo, en su tabla (si falta, pinta un cuadro blanco). Cambiar píxeles de un lienzo guardado se detecta solo (`_v`).
- **Medidor**: `beta/js/rendimiento.js` (F3, Ajustes y «Copiar informe»).
- **Móvil fluido (26-12-2026)**: en el móvil `VW` y `VH` llevan **decimales**: no compararlos nunca con el ancho de un lienzo (así se rehacía el velo de los bordes en cada fotograma). Lo que sigue ahorra mucho y no hay que deshacerlo:
  - Mientras hay una capa abierta (`capaAbre`), lo apuntado para la pantalla espera en `aparte` y la pantalla se dibuja de una sola pasada. Dentro del motor, antes de cambiar una textura que ya puede estar en uso, `libre(t)`; antes de vaciar una hoja común, `vuelca()` y `suelta()`.
  - `render()` llama a `Motor.entero()` (este fotograma tapa toda la pantalla). Quien dibuje sin pasar por `render()` no debe llamarla.
  - `putImageData` sobre un lienzo que ya está en la gráfica sube solo ese trozo. Las cifras se componen dígito a dígito (`CIFRA`).
  - Choques: `solidosCerca(x, y)` (`13-mapas.js`), nunca un bucle por todos los `solids` y por enemigo. `toLocaleString` no se usa en partida (`miles` en `pulido.js`).
  - En el móvil: `spriteK()` y `esc()` de `baldosas.js` dan la resolución justa, y `NZ_NIVEL` baja antes. En el navegador de Android el motor propio va encendido, con seguro (`asedio_motor_cae`); en iPhone dibuja el navegador.
  - Medir siempre en un tamaño de móvil (844×390 a 2,6 y de pie) y leyendo un fotograma cada vez con `Motor.entrega()`; las capturas del lienzo se copian justo después de dibujar o salen negras.
- **Menos órdenes y sin tirones (26-12-2026, 2.ª tanda)**. Todo esto dibuja exactamente lo mismo; no hay que deshacerlo:
  - Los dibujos de 320 px o menos que no cambian van juntos en **hojas comunes** (`HM`, `enHoja`), los rellenos con huecos se reparten en triángulos (`estrellada`, `orejas`) y, si la gráfica tiene `WEBGL_blend_func_extended`, todas las mezclas van en la misma orden (`Motor.dos`). Quien cree un dibujo pequeño con márgenes vacíos le pone `cv._caja = [x, y, ancho, alto]`: en la gráfica solo ocupa eso.
  - `m0…`, `x0…`, `px…` del motor viven en `MT`, `CJ`, `PU` y `DT` (listas de decimales): sueltos dejaban 1 MB de basura por fotograma. Nada de `Object.assign`, `{...S}` ni destructurar dentro del motor.
  - **Lo caro se prepara antes**: `Fogon.luego(clave, fn)` es la cola de lo que no corre prisa. `bichosDeOleada()` (`13-mapas.js`) deja hechos los enemigos de esta oleada y la siguiente; `listaTipos(w)` (`10-enemigos.js`) dice cuáles pueden salir. Un dibujo de enemigo se hace en pasos (`bichoSilueta`, `enemyCaja`, `enemySprite`).
  - `Motor.trae(imagen, url)` abre una hoja grande en otro hilo y la sube por franjas (`artGet` ya lo hace). `ctx.trama(cv)` = `createPattern` sin copia, solo para el lienzo del motor. `Motor.blanco` = destello del golpe sin otra copia del enemigo.
  - Letra que cambia de tamaño en cada fotograma: pedirla a un tamaño fijo y usar `ctx.scale` (`textsDraw`).
- **Precarga (26-12-2026, beta)**: `js/precarga.js` (`Precarga`). Todo no cabe en memoria, así que se prepara lo que se va a ver.
  - **Al abrir**: `Precarga.menu(dt)` dibuja la base escondida bajo el menú y el botón «Jugar» enseña el porcentaje; si se pulsa antes, entra solo al acabar.
  - **Al salir en la cápsula**: `Precarga.va(fn)`. Primero un **ensayo** (una partida de mentira, tapada por el cielo, en la que el personaje usa ataque, habilidad, C y ulti; una vez por personaje y aspecto) y luego `fn` (`newGame` y `Capsula.cae`), que se dibuja sin moverse hasta `Precarga.lista()` (suelo y colas de `Fogon`). Topes de 9 s y 7 s. En línea y con la nave no hay ensayo, pero se espera igual a `lista()`.
  - `ensayando` (`01-nucleo.js`) es `true` solo durante cada paso del ensayo: `store` no guarda, `sfx` solo deja calculado el sonido y no salen avisos. **Lo que guarde algo sin pasar por `store`, o suene sin pasar por `sfx`/`audio()`, tiene que mirarlo.**
  - Algo nuevo que se calcule la primera vez que se usa queda cubierto solo si sale en el ensayo; si no, `Fogon.luego` o `AIX[id].prepara`.
- **Probarlo sin gráfica**: `asedio_motor = 'propio'` y Chromium con `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`. Comparar los dos motores con la misma semilla y el mismo reloj y restar las imágenes: lo normal es una diferencia media de 3-5 sobre 255 (bordes y letras).

### Beta 2.0 (`beta/`, 15-12-2026)
- `beta/` es una **copia aparte y completa** del juego con los cambios que hizo ChatGPT («Asedio 2.0 · Alpha 8.2 · Origen», ver `beta/LEEME.txt`): base «El Nexo · Observatorio», caras y fichas nuevas (`figuras.js`, `retratos.js`, `mirada.js`, `taller.js`), HUD con retrato y barra de habilidades, retos, rutas de mapas, maestría con auras, 14 personajes nuevos (dioses de Atlas y Mitos), mapas retocados, portada…
- Desde el 25-12-2026 es también el juego principal. Se subió tal cual vino, sin el `CLAUDE.md` de ChatGPT.
- Comparte el guardado con el juego principal (mismo origen y mismas claves `asedio_*`; solo añade `asedio_fav_`, `asedio_mx_`, `asedio_aura_`, `asedio_reto_`, `asedio_skip`). Los personajes nuevos van al final de `CHARS`, así que los índices de los antiguos no cambian.
- **Correcciones del 15-12-2026** (`beta/js/fieles.js`): `FIEL_TODO` (vuelven a la ficha original entera: Gólem, Mechagodzilla, D.Va, Reinhardt, Chainsaw Man, Wrecking Ball, Gurren Lagann, Gigante de Hierro, Godzilla, Depredador, Alien, Escarcha, Hakari, The Aura Farmer, El Lich y Mechamaru) y `FIEL_CUERPO` (cuerpo y arma originales con la cara nueva: Kratos, Mega Man, Superman, Naoya y Hollow Knight). Se miran en `Figuras.draw`, `Taller.head` y `Retratos.head`. Escarcha vuelve a llamarse Escarcha (ChatGPT la había convertido en Sub-Zero). Los destellos al lanzar habilidades (`Pulsos`/`Tecnicas.fx`) usan los colores del personaje (`pulsoPal`, `PULSO_PAL`). `Tecnicas.shot`, `.slash` y `.beam` quedan desactivados: ponían la misma punta de espada a todos los golpes y cambiaban las balas de cada personaje.
- **Rediseños de ChatGPT, 2.ª tanda (15-12-2026, zip «Asedio-Beta-17»)**: los 17 personajes de `FIEL_TODO` y Mega Man rehechos en `beta/js/figuras.js` con su estilo y fieles a la referencia (Gólem de roca, Mechagodzilla con silueta de Godzilla y skin MonsterVerse, D.Va en el MEKA rosa, Chainsaw Man con motosierras, Hammond en la bola, Gurren Lagann con la cara del pecho, los 6 Godzilla, Hakari rubio, The Aura Farmer caballo, El Lich con cuernos de carnero, Mega Man con un solo Mega Buster). `FIEL_TODO` queda vacío y `FIEL_CUERPO` = Kratos, Superman, Naoya y Hollow Knight. `75-bola.js` dibuja la bola con `Figuras.draw`; `84-godzilla.js` añade `o.curvedPortrait` (cola enroscada solo en retratos).
- **Arreglos del 15-12-2026 (beta)**: Godzilla conserva la cara nueva al cargar el aliento (boca abierta con la garganta encendida en `reptile`, `figuras.js`); Wrecking Ball rueda con la bola cerrada (`o.wbClosed`/`o.wbDir` en `hamster`) y entra y sale de la bola cuando quiere (clic derecho otra vez; hasta 6 s seguidos; escudo como mucho una vez por recarga, `P._wbSh`); `H.clones(n, t, look)` acepta un aspecto: un id de personaje o skin (Todo → Itadori, Spider-Man → Miles) o una invocación dibujada con `Figuras.summon` (`skeleton` del Lich, `snowman` del Rey Hielo); golemitas a 0,72 de tamaño; Shang-Chi sin anillos en la cara (`retratos.js`); Inkling con pintura naranja (`#ff832d`).
- **Ratón (juego principal y beta)**: `mouse.down` se corrige con `e.buttons` en `mousemove`/`mouseup` y el menú contextual se bloquea en toda la ventana mientras juegas; así no se queda atacando solo si se pierde el «soltar» del clic izquierdo al usar el derecho.
- **Zip «Asedio-Beta-Carabas» (15-12-2026)**: ChatGPT añadió Gato con Botas (`128-gatobotas.js`) y dejó DeepSeek, Siri y Alexa (`128-deepseek.js`, `128-siri.js`, `128-alexa.js`). No quiso hacer personajes reconocibles solo con texto; por eso los hice yo («Elenco»).
- **Elenco (15-12-2026, beta)**: 112 personajes nuevos hechos por Claude (la beta pasa de 156 a 268), para que luego ChatGPT mejore su dibujo y sus efectos. Van al final de `CHARS`, así que los índices de los antiguos no cambian. Sus efectos son **sencillos a propósito**: el usuario quiere repasar los ataques luego, junto a Claude.
  - **`beta/js/elenco.js`** es el motor común `NV`. `NV.def({...})` registra cada personaje en `CHARS`, `PERKS`, `LEGENDARY`, `EVO`, `EVO_TIER`, `PRICES` (rareza), `ROLE_OF`, `ANIMS`, `AIX` y, opcionalmente, en `RO_STYLE`.
  - **Ayudantes de `NV`**:
    - daño con estados: `hurt` (`kb`, `stun`, `slow`, `burn`, `poison`, `freeze`, `mark`, `weak`, `leech`, `pull`, `exec`);
    - golpes: `blast`, `cone`, `lineHit`, `beam`, `dash`, `blink`;
    - proyectiles: `shot` (formas `nv…` en `AIB`), `fan`, `ringShots`;
    - el resto: `zone`, `aura`, `buff`, `guard`, `cure`, `rain`, `rep`, `after`, `say` y `pop`.
  - **Ataque básico** con `NV.basic` (`shot`, `melee` o `beam`). Los tajos usan `slashes` con `style: 'nv'` (gancho en `drawSlash`).
  - **Zonas.** Todo lo que dura es una zona `evoz` con `fx: 'nv'` y `k` (`field`, `dome`, `vortex`, `mark`, `beam`, `wall`, `storm`, `pet`), dibujada por `SKZ.nv`. Así llega al invitado.
    - Comportamiento: `seek`, `orbit`, `bite`, `pull`, `heal`, `eat` (se come balas), `pulse`, `shoot`, `boomAt`, `beamDps`, `grow`, `taunt`, `blockFoes` y `onTick`.
    - Mascotas y dibujos propios: `NV.art[nombre]`.
  - **Variantes como skin**: `d.skins` (usa `skBase`, `skAdd` y `skHookEvo`). Por ahora solo Loki tiene una: «Dios de las Historias» (`nvlokit`).
  - **Archivos de los kits**:
    - `elenco-anime.js` (36): Dragon Ball, Naruto, One Piece, Jujutsu, Kimetsu y otros;
    - `elenco-heroes.js` (16): Marvel y DC;
    - `elenco-juegos.js` (32): Overwatch, Arcane, Nintendo, Pokémon y otros;
    - `elenco-dibujos.js` (28): dibujos animados, películas, series e internet.
  - **`elenco-caras.js`** tiene las fichas y caras con el estilo de ChatGPT, más las mascotas:
    - `Figuras.add(id, 'tipo arma colorA colorB', {tone, paw, body…})`;
    - `Retratos.add(id, fn)`;
    - para los que no son humanoides, cuerpo propio con `{body}`: Patricio, Bill Cipher, Skibidi, Nyan Cat, Ghidorah y Mothra.
  - **Ids que no son el nombre**: `jokerdc` (el `joker` es el de Persona 5), `yorha` (2B), `dk`, `jefemaestro` y `pantera`.
  - **Gancho en el núcleo**: `P.nvT800` en `10-enemigos.js` (el Terminator no baja de 1 de vida durante «Volveré»).
- **Zip «Asedio-Beta-Elenco-112» (15-12-2026)**: ChatGPT rehízo `beta/js/elenco-caras.js` (de 344 a 2210 líneas): caras y fichas mucho más fieles de los 112 del Elenco y nuevos dibujos de mascotas e invocaciones. No tocó nada más. Probado: 268 personajes sin errores.
- **Zip «Asedio-Beta-Efectos-Juegos-05» (15-12-2026)**: ChatGPT mejoró los efectos de 84 de los 112 del Elenco (anime, héroes y videojuegos; notas en `beta/EFECTOS-*.md`, encargo en `beta/EFECTOS-CHATGPT.txt`): motor `NV` con más capas, `NV.steps` (comportamientos de zona por nombre), `NV.attach` (zona pegada a un mob, `z.nvAnchor`, también en `moving` de `15-online.js`) y efectos firma por personaje; cambió algunas técnicas por otras más icónicas con el mismo poder. Faltan los 28 de `elenco-dibujos.js`. Daños comprobados iguales.
- **Kits nuevos del Elenco (16-12-2026, Claude)**: al usuario no le gustaron las técnicas de ChatGPT («genéricas»), así que los 112 se rehacen desde cero con técnicas y mecánicas de su serie (como Thanos, Hakari o Jimbo). Se quedan las caras, las fichas y el motor de dibujo de ChatGPT.
  - **`beta/js/kits.js`** (`KT`, va justo después de `elenco.js`) amplía `NV.def`: barra propia `meter {max, c, name, regen}` (`P.ktM`, `gain`/`has`/`spend`), formas `form(nombre, s, {dmg, spd, rate, aura})` (`P.ktF`/`P.ktFT`, `formEnd`), marcas en los mobs (`mark`/`marks`/`unmark`), `onKill(e)` (gancho en `killEnemy`), `onHurt(d)`, una vida extra `P.ktLife` → `onRevive()` (gancho en `10-enemigos.js`), `timeStop`, `grab`, `hop`, `pet`, `bolt` (rayo solo de aspecto). `KT.heal` junta las curas pequeñas. En `elenco.js`, `NV.hurt` con 0 de daño solo pone el estado (sin el número «0»). Lanza el `abEvo`/`ultEvo` justo después de la habilidad o la ulti si la evolución está cogida (NV solo ponía `P.evoAb`/`P.evoUlt`).
  - Kits: `kits-anime.js` (36, hecho), `kits-heroes.js` (16, hecho), `kits-juegos.js` (32, hecho) y `kits-dibujos.js` (28, hecho) sustituyen a `elenco-anime/heroes/juegos/dibujos.js` en `index.html`. Los 112 están rehechos; los cuatro archivos viejos de ChatGPT siguen en la carpeta **sin cargar**, solo como referencia (se pueden borrar). Campos de dibujo que leen las fichas de `elenco-caras.js`: Patricio `nvRoll`/`nvRock`, Stitch `nvMad`/`nvArms`, Korra `nvEl` (0 agua, 1 tierra, 2 fuego, 3 aire), Terminator `nvT800`, Eleven `nvNose`.
- **Zip «Asedio-Beta-112-Revisada» (16-12-2026, ChatGPT)**: efectos y animaciones de los 112 kits nuevos sin tocar los cuatro `kits-*.js` (daños iguales, comprobado). Todo va en **`beta/js/kits-vistas.js`** (`KitVistas`, se carga después de `elenco-caras.js`): marca cada dibujo con la técnica que lo lanza (`KitVistas.clave()`/`diferir`, también en `rep`/`after` de `elenco.js`), impactos, marcas con número y dueño, gestos de las manos y la lámina de animaciones de la portada (`ANIMACIONES.html` → `index.html#animaciones`). **Arma lanzada**: `Q.armaFuera` (número de piezas en vuelo, llega al invitado) y `Q.armaVuelve` (destello al atraparla), calculados en `KitVistas.vuelo(dt)` (llamada en `11-bucle.js`); la lista de quién la usa está en `objetos` de `kits-vistas.js` (Thor, Shang-Chi, Capitán América, Kratos, Gyro, Hornet, Batman, Tron, Giro, Steven, Chainsaw Man, Vader, Homer, Perry, Toji, Maki, Joseph, Yor, Itachi, Kakashi, Loki, Jett, Kiriko, Papyrus, Moon Knight). `figuras.js` y `14-aspecto.js` dejan de dibujar el arma mientras está fuera; `sqRingsOut` cuenta solo los anillos de ese Shang-Chi. En `15-online.js` viajan las marcas de los mobs (`ktMk`, `ktMkO`, `ktMkT`, `nvWet`, `nvWeak`, `gfCall`, `ktTS`…) y la dirección y el largo de las zonas que se mueven. Notas de ChatGPT: `beta/Kits-*.md`.
- **Zip «Asedio-Firmas» (16-12-2026, ChatGPT)**: capa de efectos **`js/fulgor.js`** (`Fulgor`), en el juego principal **y** en la beta (mismo archivo; se carga justo antes de `15-online.js`). Dibuja cuatro animaciones firma por personaje (`art`: una letra por «partitura» del básico, clic derecho, C y Q) sin tocar la simulación. Ganchos: `Fulgor.cast(P, n)` (0 habilidad, 1 C, 2 ulti, 3 ataque; en `06-combate`, `07-ultis`, `09-evoluciones`, `11-bucle`, `84-godzilla`), `Fulgor.hit` en `damageEnemy`, `Fulgor.beam/slash/shot` en `14-aspecto`, `begin/stage/over` en `render()`, `Fulgor.corona` en el aliento de Godzilla, `Fulgor.zone` para las zonas `nv` (beta). `Fulgor.enabled()` la apaga con efectos en «bajo», con movimiento reducido o con `Taller.original`; en la beta, `pulsos.js` deja de dibujar su lanzamiento si está encendida. Arregla el `vx` de las partículas de Meta AI (`drift`). Añade `galeria.html` + `muestras/` (galería de las 268 técnicas sin entrar en partida). Probado: 268 y 138 personajes con ataque, habilidad, C y ulti sin errores; el online no se ha probado.
- **Zip «Asedio-Beta-04» (16-12-2026, ChatGPT, solo la beta)**: nuevo **`beta/js/escena.js`** (`Escena`, se carga después de `fulgor.js`): ORGALORG redibujado (`drawOrgalorg` → `Escena.orgalorg`, con escamas, tres ojos que apuntan, astas y brazos que reaccionan; C propia durante la forma), puño `Escena.fist` (sustituye a `drawPalm`), cinco alientos de Godzilla redibujados (el rayo se corta bien contra obstáculos: `rayClip` con búsqueda binaria en `12-dibujo`, `b.blocked`/`b.boomed` en `07-ultis`), sonidos propios por nombre (`Escena.sound`, gancho en `sfx`; `tone`/`noiseBurst` aceptan `attack`), **C temporales de 32 formas** (`Escena.mode`/`Escena.cd`, también en el HUD de `nexo.js`). Cambios de kit: Susanoo de Sasuke barre con su espada en vez del básico (`Escena.bladeAttack` en `elenco.js`) y tiene C Corte celestial; All Might pega con puño corto y Texas Smash / United States of Smash son conos (`Escena.smash`, mismos números); Buzz vuela en la dirección elegida (`P.flightBuzz`, `Escena.flight`/`step`); los dragones de Hanzo se tensan 0,88 s y dañan con su silueta larga (`z.dragonSpeed`, `Escena.inWyrm`, también en `moving` de `15-online`); Ghidorah con rayos dorados (`bolts[].gold`). Arreglo de ChatGPT en Buzz y Ghidorah: el objetivo al azar se elegía entre 6-8 aunque hubiera menos mobs y a veces fallaba; ahora siempre acierta (pegan algo más con pocos mobs). Añade `beta/HABILIDADES.html` (guía de los 268) y `beta/Asedio-Disenos.png`. Probado: 268 sin errores; Sasuke, Gunter, Buzz, Hanzo, All Might, Thor, Shang-Chi, Madeline, Gojo, Ghidorah, Bowser, Luffy y los 6 Godzilla con ulti + C durante la forma sin errores.
- **Zip «Asedio-Beta-06» (17-12-2026, ChatGPT, solo la beta; incluye la Beta 05)**: nuevo **`beta/js/bocas.js`** (`Bocas`, se carga antes de `05-base`): los disparos y rayos salen de la boca del arma según la orientación de la ficha (`Bocas.point(P, port)`, `Bocas.ray(P)`, `Bocas.bind` en `bulletOut`), con comprobación de pared delante y del tramo entre fotogramas para muros finos (`b.srcX`/`srcY`, también en `BU_FULL` de `15-online`). Beta 06: Jonesy (SCAR), Tracer (dos pistolas a la vez, la mitad de daño cada una, gastan 1 de munición), Doom Slayer (4 perdigones por boca), Cíclope (manos libres, rayo desde el visor), Samus (un solo cañón), Kakashi (kunái), Darth Vader («Sable de luz»), Leon (dos pistolas; con la Q cambia a un lanzacohetes `leRocket` que estalla al impactar), Lara, Jefe Maestro y Widowmaker; Cazafantasmas y Miku apuntan con `Bocas.ray`. Beta 05: **Eren pega más** (puñetazo del titán 130 → 160 y empuje 90 → 110, cambio de equilibrio de ChatGPT), Piccolo sin la espiral inicial, Freezer sin el dibujo superpuesto, Megumi apaga la luz en el dominio, Gon adulto guarda la caña y el 3.er puño aturde, Magneto con sombra del puente (cae a 1,4 s, 300 en 560), Marceline murciélago gigante con 8 aleteos de 70 en radio 230; puños compactos en el resto. Probado: 268 sin errores y los 20 personajes cambiados con ataque, habilidad, C y ulti.
- **Repaso visual de la beta (22-12-2026, Claude, pedido por el usuario: «mejora el juego todo lo que seas capaz… sobre la beta»)**: solo dibujo, sin tocar daños, recargas ni `id`. **Todo en `beta/`; el usuario no quiere que se toque `alfa/`.** Archivos nuevos (orden en `index.html`: `… bocas, posturas … escena, pulido, estallidos, colosos, arsenal, propios, rayos, fulgor, 15-online …`):
  - `beta/js/pulido.js` (`Pulido`): lo común del combate. Reacción de los mobs al golpe (`pose`, `flash`), aparición, muertes, números de daño, temblor, luces del suelo (`floorLight`), barras de vida con el daño que se vacía detrás (`bar`), formas de las balas enemigas por **color+radio** (hielo, roca, terrón, ácido, cráneo, fuego: así llegan al invitado sin mandar nada) y `pisa` (polvo de las pisadas; cuánto anda alguien lo dice `Andares`).
  - `beta/js/horda.js` (`Horda`): los 19 mobs, animados por fotogramas (`paint(g, tipo, x, y, r, color, oscuro, flash, fase)`; 10 fotogramas, 5 en «bajo»). `Horda.kit(g, A, B, flash)` es el vocabulario de dibujo (`O` contorno, `V` volumen, `L` línea, `D`/`E` círculo/elipse, `ball`, `limb`, `two`, `at`, `glow`, `eye`…): usarlo para dibujar cosas nuevas.
  - `beta/js/colosos.js`: los 9 jefes de `NEW_BOSS_DRAW` (el resto de jefes son personajes o tienen dibujo propio). Leen el estado de la IA y nunca lo cambian.
  - `beta/js/arsenal.js` (`Arsenal`): armas en la mano (`hold`; devuelve `false` si no conoce el arma y entonces dibuja `figuras.js`), tipo de hoja por personaje en `kind`, piernas (`legs`) y capas que ondean (`cape`).
  - `beta/js/propios.js` (`Propios`): personajes propios del juego. Fichas de Lobo y Topo, montículo del Topo (`mound`), yoyós de Giro (`yoShot`, `orbit`, `yoSlash`), sartén del Chef (`pan`), luna del Lobo (`floor`) y **estatuas de Medusa** (`stoneBody`, `stone`; `e.stoneT` = hasta cuándo es de piedra, `e.stoneF` si además está congelado; viaja al invitado como bandera 4096 de `enemyDyn`).
  - `fulgor.js` y `pulsos.js` (beta): **sin siluetas al lanzar**. El usuario pidió quitar los «efectos raros» que salían del personaje (cintas, manchas, garabatos, molinillos); no volver a ponerlos. `Fulgor.cast` deja solo un brillo breve con chispas (nada en el ataque básico); siguen impactos, tajos, balas, rayos y zonas. El juego principal (raíz) conserva la versión anterior.
  - **Sprites de mobs**: `enemySprite(tipo, r, flash, fotograma)` en `13-mapas.js` los guarda pre-dibujados; `spriteBudget` limita a 2 dibujos nuevos por fotograma (1 en «bajo») para que no haya tirones al salir una oleada.
  - **Ojo**: `tr`/`ln` de `Figuras.kit` guardan cada trazo por su texto; no les pases textos que cambien en cada fotograma (la memoria crecería sin parar). Las fichas también se dibujan **sin partida** (portada, vestuario): no uses `game.t`, usa el `t` que te llega.
  - **Medir el rendimiento**: repetir la misma escena con semilla y quedarse con el **mínimo** de cada fotograma; una sola pasada varía ±15 ms por el ruido de la máquina. Para comparar dos versiones, intercalarlas ronda a ronda en el mismo proceso.
  - **Probar el online sin internet**: `window.Peer` de mentira con `BroadcastChannel`, las dos páginas servidas por http en el mismo contexto; el anfitrión llama a `netHost()` y `newGame(i)`, y el invitado a `netJoin()` y `guestJoin(i)`.
- **Motor de la base de la beta** (`js/ciudadela.js`, prefijo `cd`; la foto ya no es la ciudadela, ver «isla flotante de multiversos»). Medido en 1280×720 sin tarjeta gráfica: 23 ms de día y 29 de noche; la de la alfa, 131 y 178.
  - **Por qué va ligera (no deshacer)**: baldosas solo de lo que se ve, a la escala de la pantalla, y `cdSoltar()` libera todo al salir de la base; el cielo solo en la franja que asoma; agua (`cdAgua`) y noche (`cdLuces`, luces fijas guardadas) en lienzos pequeños anclados al mundo; placas (`placaDibuja`/`ST_CARD`), expositores, cartas, orbe, remolino y fuego (`fuego.webp`) son dibujos guardados; con un panel abierto la base se repinta uno de cada 4 fotogramas (`panelN` en `15-online`).
  - `cdCalidad()` baja sola el nivel (`CD.q` 1 sin adornos, 2 sin vecinos) si los fotogramas pasan de 24 ms durante un rato. Al medir, poner `CD.q = 0`.
  - No usar `rkGlowSpr`/`cdSoft` con colores que cambien en cada fotograma: pasarlos por `cdTono`.
  - `pushOutSolids` hace que el jugador resbale al chocar de frente (`_mdx`, `_mdy`), también en los mapas.
- **Rayos y posturas (22-12-2026, beta)**: cada rayo y cada relámpago con su dibujo, que nace del sitio exacto del personaje.
  - `beta/js/rayos.js` (`Rayos`): recetas `R[…]` (una por técnica), `DE` (técnica → receta), `HUECO` (receta de cada hueco: 0 habilidad, 1 ulti, 2 C), `SALE` (de dónde sale, en unidades de la ficha `[lado, delante]`), `CARA`/`CARAZ` (rayos de ojos o boca: se pintan por encima de la cabeza con `Rayos.ojos`), `BOCAS` (ancho al salir: nacen estrechos y se abren), `carga` (energía que se junta antes de salir). Relámpagos: `bolts.push({… w: id})` y `Rayos.bolt`.
  - `beta/js/posturas.js` (`Posturas`, se carga tras `bocas.js`): mueve **las manos de la propia ficha**, siempre por debajo del pelo. `TIRA` (mientras sale el rayo), `CARGA` (mientras coge impulso), `GESTO` (cast, force, punch, slam…) y `BOCA` (quién abre la boca). **No volver a dibujar manos o puños sueltos encima** (al usuario no le gusta): `fist()` de `kits-vistas.js` pinta ahora solo el aire del golpe, y `SOLORAYO` quita los adornos de las técnicas que ya son un rayo.
  - `anims` en `NV.def` va en orden **[habilidad, ulti, C]**.
- **Estallidos (22-12-2026, beta)**: `beta/js/estallidos.js` (`Estallidos`) da a cada explosión, zona y aviso del suelo la **materia** de quien los hace (24: fuego, plasma, tinta, cristal, ki, ácido, rayo, roca, cómic, sombra, píxel, vapor, sonido, agua, viento, luz, confeti, metralla, dato, magia, cosmos, corte, infernal y llamas).
  - El mapa `DE` (`pon('materia', 'ids…')`) va por personaje, por variante o por técnica (`id` + 0 básico, 1 habilidad, 2 C, 3 ulti). Personaje nuevo → apuntarlo ahí; si no está, sale fuego.
  - `mia()` es la materia del `P` actual. Viaja al invitado dentro de `rings[].boom` (materia + 1) y `markers[].mat` (sin `mat` = aviso rojo de un enemigo). `explosionAt(…, materia)` la fuerza (0 = fuego, los mobs).
  - `marca(z, r, q, aviso, cual)` dibuja el borde y el suelo de una zona; `marcador(m, x, y, f)` el aviso de algo que cae. Con muchas a la vez se dibujan más ligeras.
- **Habilidades nuevas votadas por el usuario (22-12-2026, beta)**: lista y votos en `PROPUESTAS-HABILIDADES.md`. **La beta tiene ahora 267 personajes** (se borró Alicia; en `mitos.js` su fila es `null` para no mover a los demás).
  - **`beta/js/nuevas.js` (`Nuevas`)** es el motor: `C[id]()` lanza la técnica; `V[k] = {p lógica, s suelo, a aire, fin}` son zonas (`zona(k, x, y, r, vida, {mv, sigue, a, len, v, n, seed, cola}, enemigo)`); `J[k] = {n, bajo, sobre, cuerpo, mueve, p, fin}` son estados del jugador (`estado(k, seg)`: montar, transformarse…). Ayudantes: `da` (daño), `vivos`, `cerca`, `boom`, `luego`, `veces`, `anda`, `luz`, `cinta`, `trazo`, `kit`, `estrella`, `onda`… Las técnicas están en `nuevas-1.js` … `nuevas-6.js`. `MUDO` = personajes sin rótulo doble al usar la C.
  - **`beta/js/dioses.js` (`Dioses`)**: `def(id, {...})` cambia el kit entero de un dios en todas sus variantes (`basic`, `ab`, `sec`, `ult`, `abEvo`, `ultEvo`, `perks`, `leg`, `anims`, `tick`, `bar`, `hud`, `muere`, `revive`). Trae `bestia` (animal de cuatro patas o más visto desde arriba, con cabezas `CAB`), `guerrero`, `bala`, `tira`, `sinArma`. Kits en `dioses-1.js` (Anubis, Sun Wukong, Zeus, Orfeo), `dioses-2.js` (Atenea, Poseidón, Hades, Artemisa) y `dioses-3.js` (Ra, Bastet, Odín, Freyja). Medusa conserva el suyo de `mitos.js`. Prefijo `dg`.
  - Orden de carga: `… estallidos, nuevas, nuevas-1..6, dioses, dioses-1..3, colosos …`.
- **Sentry (22-12-2026, beta; 268 personajes otra vez)**: viene de la arena suelta «Asedio-Sentry» que hizo ChatGPT y trajo el usuario. Último de `CHARS` (se carga después del script en línea que mueve a DeepSeek, Siri, Alexa y Gato).
  - `beta/js/sentry-ficha.js` es su dibujo **tal cual** (`Sentry.draw(g, x, y, ángulo, t, {void, side, punch, cast, drift, speed})`; no retocar). `sentry.js` es el kit (`KT.def`) y `sentry-vistas.js` (`Sombras`) la ficha en el juego, las zonas `se…`, el aura y los sonidos.
  - Técnicas de la arena con los números a la escala de los legendarios: Puño solar, Vuelo rasante, Supernova (C) y **The Void** (Q, 12 s, `P.ktF === 'void'`): tentáculos a 3 enemigos, Paso umbrío, Singularidad (`Escena.modes.sentry`) y −65 % de daño (línea propia en `hurt()` de `10-enemigos.js`). Las evoluciones, las mejoras y la legendaria las añadió Claude: la arena no las tenía.
  - `Escena.modes[id].ab` cambia el nombre del clic derecho en el HUD durante la forma; `AIX[id].iconos` y `modes[id].iconos` eligen los dibujos de los tres botones.
- **Copia para probar**: desde el 22-12-2026 el usuario la quiere en **`.exe`** (Electron con la carpeta del juego dentro, montado fuera del repositorio; se manda por el chat, no se sube). `python3 herramientas/un-archivo.py salida.html` sigue sacando un solo `.html`, pero con las fotos pesa mucho; si se añade código que pide un archivo (`img/`, `sonidos/`), apuntarlo en `CAMBIOS`.
- **Rayos por franjas, saltos y nitidez (22-12-2026, beta)**:
  - Rayos: cada franja a lo ancho choca con su pared. `rayAncho(x, y, ang, len, h)` da el largo de la franja que más llega (usarlo en vez de `rayClip` si el rayo tiene anchura), `rayToca(…, e)` dice si llega a un enemigo, `NV.lineRay` hace el daño y `Escena.contact`/`finish` recorta el dibujo. En las zonas `nn`, `V[k].rayo = medio ancho` activa el recorte.
  - Ir hasta un enemigo: `hop(e)` (kits) o `junto(e, sep)`/`asienta(e, sep)` (`12-dibujo.js`): buscan un sitio libre a su alrededor y, si está encerrado, lo sacan a él. No poner nunca `P.x = e.x…` sin `asienta`.
  - `nitidezAuto` (`15-online.js`): si la pantalla no llega a su ritmo, baja `NITIDEZ` (multiplica `DPR`) y luego los efectos (`fxAuto`); vuelve sola. `OPT.fx` es lo que se dibuja ahora y `fxReal` lo que eligió el jugador. Ajuste «Nitidez» (`OPT.res`).
  - Clic derecho «congelado»: son los gestos del ratón de Edge/Opera; `gestoMira` (`05-base.js`) lo detecta y saca `#avisoRaton` una vez.
- **`beta/js/materias.js`** (`Materias`): efectos de materia (agua, fuego, niebla, púas…) para ultis y habilidades flojas; hechos Topo, Subaru, Alien, Scorpion, Goku y la C de Spider-Man.
- **Textos**: las descripciones de los personajes antiguos dicen quién es cada uno (ya no «una liebre» en Sonic) y las técnicas que son exactamente las de su serie llevan su nombre (Kamehameha, Genkidama, Boogie Woogie…). Los alienígenas de Ben 10 llevan su nombre oficial.
- **Variantes y tandas de ChatGPT (23-12-2026, beta; 269 personajes)**: ChatGPT hizo **solo el dibujo** (`fichas-tanda1.js`, `-2`, `-3`, tal cual, no retocar) y Claude los kits, efectos y sonidos. Son 24 variantes, Ultron (personaje nuevo) y el monstruo de la ulti de Marceline. Faltan `vfundador` (Eren) y `vtanjirorey` (Tanjiro): estaban en `beta/ENCARGO-PERSONAJES.txt` y no vinieron en los zips.
  - **Cómo funcionan**: cada variante es un personaje entero **escondido** con su propio id (`c.de` = id del base) que se elige como skin de ese personaje. `Variantes.def({...})` = `KT.def` + `{ de, short, lema, ficha(r, q, t, o) }`; se guarda en `Variantes.PERS[id]` y no ocupa sitio en `CHARS`. Sinergias y red pasan por `vaFam` (`04-estado.js`).
  - **Fichas**: `Fichas.ID(ctx, segundos, {mueve, golpe, lado, ab, c, ulti, carga, forma, sinArma})`, con el frente hacia **+Y**. Gestos en `anims: [habilidad, ulti, C]`: `vab`, `vce`, `vul`, `vca`, `vgo`; `gesto@seg` cambia la duración **y retrasa el efecto en proporción**.
  - **`variantes.js`** tiene el motor de dibujo: `luna` (tajo), `frente` (anillo de borde roto), `mancha`, `charco`, `barre`, `clava`, `hoja`/`pinta` (dibujo guardado), `plena`/`cubre` (toda la pantalla), `camina`, `quieto`, `punto`. `window.VA2` (`variantes-2.js`): rayos, `llamas`, `poli`, `objetivo`. En `variantes-3.js`: `aura`, `estalla` (estallido con el centro abierto, para no tapar al jugador), `rayo`, `copia`.
  - Kits: `variantes-1.js` (tanda 1), `variantes-2.js` y `variantes-2b.js` (tanda 2), `variantes-3.js` (tanda 3). Campos nuevos de `KT.def`: `herida(d)` → daño que queda, `hud()` → `[grande, pequeño, color]`.
  - Ojo: en `NV.hurt`, `weak` = **recibe** un 25 % más; con `P.stealth > 0` **todos** los golpes son críticos (también los del suelo).
- **Tandas 4-7 de ChatGPT (23-12-2026, beta; 305 personajes)**: 13 variantes y 36 personajes nuevos. Dibujo en `fichas-tanda4.js` … `-7` (tal cual, no retocar); kits, efectos y sonidos míos:
  - `tanda-4a.js`, `tanda-4b.js` (variantes: Super Sonic, Mario Odyssey, Mega Man X, Doom de la Edad Oscura, Herobrine, Cuphead del Cáliz, Springtrap, Fionna, Steven rosa, Jack viejo, Anakin, T-1000, Mecha-Ghidorah), `tanda-5a/5b` (Visión, Duende Verde, Octopus, Daredevil, Silver Surfer, Homelander, Darkseid, Raven, Spawn), `tanda-6a/6b` (Vegetto, Beerus, Meruem, Hisoka, Pain, Alucard de Castlevania, Guts, Edward, Makima, Escanor, Akaza, Rimuru, Sailor Moon) y `tanda-7a/7b` (Zero, Ganondorf, Bayonetta, Snake, Chell, Akuma, Sekiro, Charizard, Gengar, Meta Knight, Yasuo, Zenyatta, Heavy, Spy).
  - **`tandas.js` (`TA`)**: piezas para escribir un kit corto: `tajo`/`pega` (básico cuerpo a cuerpo), `puño`, `embiste`, `rayo`, `bala` (dibujo de una bala de `NV.shot`), `fogata`, `atrae`, `blanco`, `dice`, `suena(nombre, fn)`, y formas `rueda`, `disco`, `elip`, `caja`. `tanda-7a.js` es la mejor plantilla para el siguiente personaje.
  - **Ojo**: `NV.shot` guarda el estilo como `'nv' + f` (`b.style === 'nvsnbala'`); acepta `x`/`y` de salida. En `ficha(r, q)`, `r.tam` agranda la ficha. `P.ktM` empieza sin valor. Las listas de enemigos de una zona van en `z._l` (no viajan); lo que se dibuja, en números sueltos (`x0`, `y0`, `v`).
  - **Reloj de las zonas**: las de `Nuevas.V` definidas después de `variantes.js` descuentan su propio `z.tick` (11-bucle.js las salta); las anteriores están en `Nuevas.antiguas`.
  - Personaje nuevo → apuntarlo en `estallidos.js` y darle iconos (`AIX.<id>.iconos`).
  - `beta/ENCARGO-PERSONAJES-2.txt`: 120 más para ChatGPT (tandas 8 a 16; la 9 son los 9 que faltaron en los zips: vfundador, vtanjirorey, vdeidad, vkongb, aizen, mustang, law, barbablanca, malenia).
- **Ultis rehechas (23-12-2026, beta)**: `nuevas-9.js` (Freezer, Cell, Itachi, Madara, Fern, Tormenta, Moon Knight, Aquaman) y `nuevas-10.js` (Mewtwo, Knuckles, Jett, Freddy, Homer, Korra, Harry, Tanjiro, los cuatro Spinjitzu, Escopetera, Mono, Tracer, Doom Slayer, Maki, Nezuko). Mismos daños; los kits llaman a `Nuevas.F.<nombre>()` y lo que dura mientras está activa va en `Nuevas.S[id]`. `nuevas-11.js`: Siri, Ace, Widowmaker, Ghost Rider, Loki, Papyrus, 2B, Perry y el meteorito del Mago (`Nuevas.F.meteorito`, llamado desde `14-aspecto.js`). En una zona no se puede guardar un `Map` en `z.hitT` (rompe el envío al invitado): usar `una(z, e, cada)`. `aura` y `estalla` están ahora en `Variantes`.
- **Efectos del 24-12-2026 (beta)**:
  - `alientos.js`: el aliento atómico de cada Godzilla (`titanes.js` ya no los dibuja). `luces.js` (`Luces.onda`, `Luces.aro`): ondas con cuerpo; quien necesite sumar luz de verdad pide `'suma'`.
  - `nuevas-12.js` y `nuevas-13.js`: 19 ultis rehechas (Rayo, Mario, Demonio, Reaper, Claude, Neo, John Wick, Pac-Man…). Mismo sistema: `Nuevas.F.<nombre>()` y `Nuevas.S[id]`.
  - `estelas.js` (`Estelas`): lo que deja cada uno al embestir (`P.dash`, `P.rush` y las zonas `trail` de los kits). Sale sola de la materia de su explosión; `MIA`/`TONO` la cambian por personaje, `PROPIA` y `SUYA` son los que ya dibujan la suya.
  - `estallidos.js`: 32 materias (tope 40, van en `rings[].boom`). Nuevas: `tajazo`, `iai`, `lunas`, `zarpa`, `sierra`, `presion`, `maldita` (energía maldita) e `impacto` (golpe de lucha). Una materia nueva necesita `AIRE`, `SUELO`, `MARCA` y su línea en `CUAL` de `estelas.js`.
  - `Remates.tex` guarda el dibujo una vez y luego solo lo tiñe. `hudCabe` (`14-aspecto.js`) encoge los textos del HUD que no caben.
- **Menú principal (24-12-2026, beta)**: `js/menu.js` (`Menu`, va el último) y `css/menu.css`; su HTML (`#mp`) es lo primero de `index.html` para que se vea mientras carga. Escena: la isla de la base vista desde muy arriba, con personajes que saltan de las grietas y de la O del título. **Jugar** baja la cámara en picado hasta coincidir con la de la base; **Ajustes** abre `#options` encima. Se vuelve con Esc en la base (`pauseGame`) o con «Menú principal» en los ajustes (no en línea).
  - `frame()` llama a `Menu.cuadro(dt)` mientras `Menu.on`; si devuelve `true`, el juego de debajo no se actualiza ni se dibuja.
  - Fotos: `img/arte/titulo.webp` (`beta/arte/titulo.py`, seis celdas de 220×240) e `isla.webp` (las baldosas de la base juntas a 0,7: **rehacerla si cambia la foto de la base**).
  - Para las pruebas: `asedio_skipMenu = '1'` lo salta (`asedio_skipAtlas` ya no existe). La portada de ChatGPT ya no sale al empezar; sigue en «✦ Galería».
- **Portal entre mapas (24-12-2026, beta)**: `js/umbral.js` (`Umbral`), textura `img/arte/portal.webp` (`beta/arte/portal.py`). Un hueco en el suelo por el que se ve la foto del destino; al pisarlo caen todos (el que está lejos, por uno que se abre a sus pies) y aterrizan sin corte: la foto crece hasta escala 1 y se funde con el mapa de verdad.
  - `game.portal` lo pone el anfitrión; `Umbral.entra(po)` empieza la caída (`Q.vi`, 1,34 s) y luego `travelTo` (`Q.baja`, 0,3 s). Mientras tanto nadie se mueve, ataca ni recibe daño, y no empiezan oleadas. Las expediciones lo usan con `auto` y `fn`. La puerta temporal de la Agencia (`tva`) es lo mismo con forma de puerta.
  - Al salir de la base se borran todas las hojas (`cdSoltar`): lo que haga falta en partida hay que volver a pedirlo con `artGet`.
- **Mejoras (24-12-2026, beta)**: `js/mejoras-vista.js` (`Mejoras`), `css/mejoras.css` e iconos en `img/arte/iconos.webp`. Solo aspecto: las guardadas son un montón de cartas en el marcador; con la V salen boca abajo, vuelan a su sitio y se giran con el brillo de su rareza. Quién elige y qué sale sigue en `05-base.js`.
- **Jefes (24-12-2026, beta)**: `js/jefes.js` (`Jefes`: reglas) y `js/jefes-vista.js` (`JefesVista`: dibujo). Cada uno de los diez tiene **entrada**, **mecánica** (`Jefes.MEC[kind]`) y **remate** propios.
  - `game.cj = {f: 1 entrada | 2 remate, k, x, y, t…}` es la escena; con `f: 1` el mundo está parado (`Jefes.paso`), con `f: 2` va a cámara lenta (`ritmo`). `cineZ` es el zoom. Un jefe se saca con `startBoss()` o `Jefes.presenta(e)`, y al morir pasa por `Jefes.cae(e)` (el botín sale al final). Enter o un toque abajo se la salta (solo sin compañeros).
  - Piezas de las mecánicas: enemigos `type: 'pieza'` con `pk` (`placa`, `ojillo`, `huevo`, `copia`, `pilar`) y número `pn` (**al invitado el 0 le llega vacío: usar `pn | 0`**). `e.vul` = expuesto (+50 % de daño), `e.esc` = protegido (×0,3).
  - Peligros nuevos en `hazards`: `linea` (grietas de lava, fuego) y `cerco` (muralla que se cierra).
  - Jefe nuevo → su entrada en `E`, su remate en `M`, su color en `PAL` y su `MEC`. Las copas de los árboles se abren solas alrededor de la escena (`146-fotos.js`).
  - **Medir fotogramas**: tras `render()` hay que leer un píxel (`getImageData`), o Chromium acumula el dibujo y lo suelta de golpe: salen medianas falsas de 3 ms y picos falsos de 1 s.
- **Eventos de mitad de partida (24-12-2026, beta)**: `js/eventos.js` (`Eventos`: reglas), `js/eventos-vista.js` (`EventosVista`: dibujo y avisos del juego), `js/eventos-mapas.js` (`Mapas`: dibujo de los eventos de cada mapa) y `js/zonas-vista.js` (zonas de personajes que hacían efecto sin verse).
  - `game.inv` = **invasión**: grieta a otro mapa, tandas de enemigos y un capitán (`e.cap`); desde la oleada 7 puede salir un jefe. `game.res` = **aliado**: un personaje en un cristal; te quedas a su lado hasta romperlo y pelea contigo 30 s (`al.res`). `Eventos.elige()` reparte estos dos con la horda dorada y el cofre. Para probar: `Eventos.invasion('volcan')`, `Eventos.aliado('frieren')` o los botones del Laboratorio.
  - Zona nueva → su dibujo en `Mapas.suelo[tipo]` (a ras de suelo) o `Mapas.aire[tipo]` (por encima de todo); con cualquiera de los dos ya no pasa por `drawZone`.
  - `e.ivc` es el color del invasor; **`e.inv` ya existía** y es el escudo del jefe al cambiar de fase. `pack()` no manda los campos `to` ni `c`: en la instantánea van como `mu` y `co`.
- **Fusiones (24-12-2026, beta)**: `js/fusiones.js` (`Fusiones`: unión, ficha, ataque conjunto y separación) y `js/fichas-fusiones.js` (`Fichas.gogeta`, `Fichas.jakefinn`; Vegito usa la ficha `vegetto` y ClaudeGPT son las dos fichas cortadas por la mitad). Quién se fusiona, cuánto dura y los daños siguen en `05-base.js` (`FUSIONS`, `jointAttack`). `Q.fusIn` son los segundos que faltan de la unión (1,5 → 0): mientras tanto no se mueven, no reciben daño y no corre `fusT`. Zonas: `stardust`, `fupolvo`, `fusello`, `furesp` y `fufin`. El rayo de Vegito es la receta `finalkame` de `rayos.js`.
- **Ultis combinadas (24-12-2026, beta)**: `js/duos.js` (`Duos`: reglas) y `js/duos-vista.js` (`DuosVista`: dibujo). Nadie se fusiona: saltan solas cuando dos técnicas coinciden de verdad en el campo. `Duos.L` = las seis parejas (Godzilla + Kong, Gojo + Itadori, Mario + Sonic, Iron Man + Thor, Luffy + Naruto, Rick + Doctor Strange), `SI[k](d)` = cuándo salta, zonas `du…`. También con un aliado rescatado (`al.res`); el del cristal es tu pareja un 40 % de las veces. Para probar: `Duos.trae('kong')` o el botón «Traer a…» del Laboratorio. Espera de 14 s por pareja.
  - **Tamaños de los kaijus**: Godzilla siempre se ve más grande que Kong (`gzVis` en `84-godzilla.js`: 1,4 para todos los estilos, Earth 2,1; la boca `b.eye` va con él); Kong, Ghidorah, Mothra y los Mechagodzilla en `talla(...)` de `estilo.js`. Solo dibujo: el cuerpo que recibe golpes no cambia.
  - **Rayo de Mechagodzilla (1974)**: el de siempre (`mzBeam74` y `mzeye` en `109-mecha.js`): láser naranja y dos haces finos con colores que corren. Se cambió por unas cintas gordas (`Rayos` «arcoiris») y al usuario le parecieron horribles: no volver a ellas.
  - **Hacha atómica**: `dusalto` tiene dos partes: `z.t < z.ca` = Kong plantado con el hacha delante (`DuosVista.hachaFicha`, la pinta su ficha bajo los puños) y el aliento de verdad muriendo en el filo (`G.breath.tope` limita su largo); después, el salto (`z.dur`). Nada de rayos dibujados aparte hacia el hacha: al usuario no le gustó.
  - **Brazos de goma** (Luffy y sus Gear, Jake): brazo y puño son **una sola pieza** (`pieza`) que nace en el hombro de la ficha y la pinta la propia ficha (`brazoLibre`/`brazoGoma`, llamadas desde `arm` en `figuras.js`), por debajo de la cabeza. Al usuario no le gustan las partes sueltas pegadas encima ni un arma repetida: mientras una técnica dibuja el arma o la mano, la ficha no la dibuja.
- **Cómo se mueve cada personaje (24-12-2026, beta)**: `js/andares.js` (`Andares`). **El cuerpo nunca se estira ni se hincha al andar** (al usuario le parecía raro): solo se desplaza y gira un poco. Hay 19 estilos en `ST` (paso, sereno, pesado, nudillos, robot, ninja, rayo, pato, papel, bote, saltito, brinco, galope, trote, patina, zancos, rueda, flota, vuela) y las listas de quién usa cada uno están en `pon_('estilo', 'ids…')`; vale el id de una skin. Personaje nuevo → apuntarlo; si no, anda normal.
  - Los pasos van con la distancia recorrida, no con `game.t`: en una ficha usar `Andares.mano/lado/pie(o, t, s)` para brazos y pies y `Andares.viento(o, t)` para capas. No escribir `o.moving ? sin(t * 13) : 0`, ni multiplicar el reloj por algo que cambie al andar: da sacudidas al arrancar y al parar.
  - Las fichas de las tandas reciben `o.paso` (paso 6 de `herramientas/retoques-fichas.py`).
- **Portales de Doctor Strange (24-12-2026, beta)**: por el hueco se ve el sitio al que llevan (`hcVentana` en `64-hechicero.js`): suelo de `Suelo.trozo(x, y, lado, escala)` guardado una vez por portal, y enemigos y jugadores en vivo. El destino va en `z.qx`, `z.qy` (números, para que llegue al invitado). En el Laberinto cada portal lleva siempre al siguiente. Los de Rick siguen siendo su remolino verde.
- **Sonido por capas de la beta (24-12-2026)**: `js/156-sonido.js` (el motor de la alfa, adaptado) y `js/sonido-materias.js`: cada materia de `estallidos.js` tiene su explosión, su golpe de ulti, su carga y su rayo. Materia nueva → apuntarla en `M`. Un sonido propio de técnica sigue siendo `sfx(nombre)`.
- **Enemigos por mapa y choques (24-12-2026, beta)**: `js/fauna.js` (`Fauna`: reglas; estado en `e.fm`, `e.ft`, `e.fa`, `e.fv`, que viajan al invitado) y `js/fauna-vista.js` (dibujo). `js/choque.js` (`Choque`) sustituye a `separate()`: nadie se atraviesa, cada uno pesa según su tamaño y, si te rodean y empujas, a la media te abres hueco. Un estado del jugador que tenga que atravesar enemigos (vuelo, embestida…) → apuntarlo en `pasa(Q)`.
- **Repaso de efectos flojos (24-12-2026, beta)**: `js/repaso.js` (`Repaso`): bandas de aire para rugidos, palmas y puñetazos en vez de rayas y círculos de grosor fijo.
- **Cinco ultis combinadas más (24-12-2026, beta)**: `js/duos-2.js` (reglas, dibujo y sonido): `rivales` (Goku + Vegeta), `ragna` (Kratos + Thor), `mega` (Ryu + Mega Man), `rave` (Miku + Lúcio) y `tela` (Spider-Man + Doctor Strange). Un personaje puede tener varias parejas: `Duos.parejas(Q)`.
- **Personajes que se hablan (24-12-2026, beta)**: `js/charlas-textos.js` (textos: `CHARLA_UNO` = frase al aterrizar | al caer un jefe; `CHARLA_DOS` = conversación de una pareja, por turnos) y `js/charlas.js` (`Charlas`: cuándo y dibujo). Solo texto, sin voces. Personaje nuevo → su línea en `CHARLA_UNO`; la forma del bocadillo (grito, máquina, sombra) en `pon(…)`. Decide el anfitrión y viaja en `game.hb`. Se apaga en Ajustes (`OPT.habla`).
- **Multidisparo y Perforación (24-12-2026, beta)** (`03-mejoras.js`): `MULTI_AUTO` = personajes con disparo propio a los que `bulletOut` les pone solas las dos mejoras; `SIN_MULTI`, `SIN_PERFORA` y `SIN_BALA` = a quién no se le ofrecen porque no harían nada. Personaje nuevo de `kind: 'gun'` → comprobar que le hacen algo.
- **Bloque cifrado (beta)**: `js/eco-datos.js` está cifrado **a propósito, por petición del usuario**, y `js/eco.js` es quien lo abre. No escribir aquí, ni en `PROGRESO.md`, ni en comentarios, ni en mensajes de commit qué lleva ni cómo se abre. Para cambiarlo hay que pedir al usuario su carpeta privada (fuentes, notas e instrucciones); si no la da, no se toca.
  - Personajes con `c.fijo`: fuera del gachapón, de los rivales, de los aliados y de `Enlace.version`. `prestado(id)` = ficha que ha llegado por la red y no es tuya; toda lista o cuenta de `CHARS` que vea el jugador pasa por `aLaVista()` o `prestado()`.
  - `Nuevas.V[k].cima` dibuja por encima de todo menos del HUD.
  - **Personajes con varias armas**: `AIX[id].recarga(n)` (lo llama `startReload` con R, rueda, 1-3 o el botón `#tbArma` del móvil), `.nombre(Q)` (clic derecho en el HUD) y `.alcance(Q)` (móvil y máquina del versus), `.cambio` (texto del botón del móvil) y `.medalla(q, i)` → `[clave, dibujo]` (icono de técnica hecho por el propio personaje).
- **Levantar y marcar (26-12-2026, beta)**: `js/compa.js` (`Compa`). Quédate 2,6 s junto a quien cae y se levanta con media vida; si te vas, el aro se vacía. Marcar: T o clic central (en móvil, botón «Marcar» y un toque): sitio, enemigo u objeto, una marca por jugador (`game.mk`, viaja como `mcs`; `mk` ya era la lista de avisos del suelo). En el versus no existe.
- **Sin tirones (26-12-2026, beta)**: venían de calcular texturas de golpe en mitad del combate. `js/fogon.js` (`Fogon`) reparte ese trabajo: `Fogon.cola(clave, fn)` lo deja para ratos libres y `Fogon.cabe()` dice si en este fotograma aún se puede. `AIX[id].prepara(Q)` = lo que un personaje quiere tener listo al salir. Las de `Remates` se calculan en otro hilo a partir de `js/remates-datos.js`, que escribe `python3 herramientas/moldes.py` (**repetirlo al añadir** `rafaga`, `anillo` o `corona` nuevas).
- **Repaso para superar a la alfa (25-12-2026, beta)**: seis bloques, solo aspecto e interfaz.
  - `js/marcador.js`: `Emblemas.pinta/lienzo(q, i, …)` (silueta de cada técnica: 0 habilidad, 1 C, 2 ulti; datos en `emblemas-datos.js`, **con crédito obligatorio en Opciones**) y `Marcador.avisa` (logros y avisos en una esquina, nunca sobre el personaje).
  - `js/caida.js` (`Caida`): caer derrotado y pantalla final. `js/horda.js`: enemigos redibujados.
  - `js/nuevas-14.js` (17 ultis) y `js/mantos.js` (`Mantos.M[id] = [Q => segundos que quedan, dibujo]`: lo que cubre el suelo mientras dura una ulti; sale del estado del jugador, así lo ve también el invitado).
  - **Paneles**: `css/paneles.css` y `js/paneles.js` (`Paneles`). Todo `.overlay` va en una tarjeta con título y equis; su color es `--pa`. Los `<select>` de Opciones siguen existiendo escondidos: `Paneles` los convierte en botones, así que una opción nueva se añade como `<select>` normal. La ficha del vestuario es `Paneles.ficha(c, i)`.
  - **Muralla de la arena del jefe**: `js/muralla.js`, con los colores de `JefesVista.PAL`. Jefe nuevo → basta con su línea en `PAL`.
  - **Llegada**: `capsula.js` espera entre las nubes a que cargue la foto (`tapado`, 3 s como mucho) y pone el nombre del mapa (`letrero`).
  - En la base la munición solo sale en la zona de pruebas, y las placas se apartan de los menús (`cdLabel`).
  - **Mapas al día con la alfa** hasta el commit `5188881`: fotos, datos, Laberinto con salas (`lbZona`, `LB_C`, props `lbplaza` y `lbmue`) y charcos del Pantano (`HL_AGUA`). Al copiar de la alfa: `'lighter'` pasa a `'screen'` y `'suma'` a `'lighter'`.
  - Para comparar entradas hay que llamar a `Capsula.cae()` tras `newGame`: sin ella se ve el suelo a medio cargar, y en el juego real no pasa.
- **Enemigos dentro del mapa (25-12-2026, beta)**: al usuario no le gustan los enemigos con **contorno negro gordo** («parecen puestos ahí a la fuerza»). `Horda.kit(g, A, B, fl, fino)`: con `fino` el trazo es delgado y del tono oscuro de cada bicho (`Horda.tinta`); usarlo en todo enemigo o jefe nuevo. `enemySprite` guarda además la sombra con su silueta (`sp.so`) y un velo con la luz del mapa (`ENEMY_LUZ`, de `BIOMES[].grade`); por eso se vacía al cambiar de mapa.
  - Relámpago macizo: `m: '#contorno'` en `Rayos.Z[id]` (Thor). Su ulti: `tdManto`, `tdNube` y `tdOscuro` en `82-thor.js`.
  - En el móvil las placas de la base se apartan de los botones con su posición real (`placaSube`, `05-base.js`).
- **El rescate (25-12-2026, beta)**: `js/rescate.js` (`Rescate`), hoja `img/arte/rescate.webp` (`beta/arte/rescate.py`). En la pantalla final, «Jugar otra vez» y «Volver a la base» llaman a `Rescate.va(fn)`: llega una nave, te engancha, vuela y te suelta en la partida nueva o en la base (sustituye a la cápsula en ese caso; la cápsula sigue saliendo desde la base). Cualquier tecla o toque lo acelera. `fn` se ejecuta a mitad de vuelo. El invitado del online conserva su camino de siempre.
  - Cámara al caer (`Caida.camara`): una sacudida y el encuadre en el primer medio segundo; después no se mueve. El usuario no quiere que la cámara viaje.
- **Nombres repetidos**: dos archivos que definan la misma zona (`V.x`), estado (`J.x`) o sonido se pisan sin dar error (así se perdieron las garras del Viejo Logan, los rayos del caza de Jay y el golpe del Maestro). Pasar `herramientas/nombres.sh` antes de subir: tiene que salir vacío.
- **Andares con piernas (25-12-2026, beta)**: `Andares.piernas` y `Andares.hombros` (`andares.js`) dibujan los pasos por debajo del cuerpo; `PANT` = color de pantalón y calzado de cada uno, `SIN` = quien no lleva (flotan, son bichos…). Personaje nuevo → apuntarlo con `pantalon('#pantalón', '#calzado', 'ids…')`.
- **Efectos dibujados, no de foto (25-12-2026, beta)**: al usuario no le gustó el fuego con degradados «demasiado realista». Fuego, agua y suelo van con **pocos tonos planos, contorno y forma clara**. Piezas:
  - `cercos.js` (`Cerco.pon` anillo de fuego, `Cerco.llama` llama suelta, `Cerco.remolino`), `charcos.js` (`Charco.pon` salpicadura, `Charco.red` malla de luz del agua), `circulos.js` (`Circulo.pon`: 0 runas, 1 estrella, 2 cuadros, 3 ojo), `trazos.js` (`Trazos.mancha/vetas/cono`) y `crateres.js` (`Crater.pon/brasa/roca`). Usarlas antes de trazar círculos o rellenos planos.
- **Vuelta a la base en línea**: `Enlace.pausa`, `.sale`, `.espera` y `.final`.
- **Sonido de cada técnica (25-12-2026, beta)**: `js/sonido-tecnicas.js` (`TEC`, `TecSon`). `TEC[id] = {h, c, u}` (habilidad, C, ulti) es una mezcla escrita como `'nombre@retraso*volumen~tono …'` con los sonidos de `AU_R`; la lanza `Fulgor.cast` en el momento del golpe y llega al invitado como `sfx('tec', …)`. Personaje nuevo cuya técnica no llame a `sfx` → su línea ahí (había 130 mudas). Las variantes no la usan (tienen kit propio), salvo las formas de Medusa.
  - Los sonidos sueltos de `suena(…)`/`SFX_EXTRA` (hechos con `tone` y `noiseBurst`) reciben solos una segunda capa (`tonoCuerpo` en `01-nucleo.js`) y su volumen se iguala con `AU_NIVEL`. Con el estilo de sonido «clásico» todo queda como antes.
  - `AU_TONO`: sonidos que usa medio plantel (dash, zap, sword…); cada personaje los toca a su altura.
- **Modo versus (25-12-2026, beta)**: `js/versus.js` (`Versus`: reglas y máquina en 3 dificultades), `js/versus-vista.js` (dibujo) y `js/versus-datos.js` (daño por segundo medido de cada personaje; con él se iguala el daño entre rivales). Duelo al mejor de tres contra la máquina o en línea. El rival entra en `enemies` como blanco `e.vsQ`. Topes de daño: 20 % de la vida por segundo y 42 % en 4 s (34 y 62 con ulti). Personaje nuevo → su número en `VERSUS_DATOS`.
- **Repaso visual y de fuerza (25-12-2026, beta)**: `js/detalles.js` = piezas de cada personaje (guantelete de Thanos, Omnitrix…). `una(z, e, cada)` cuenta con el reloj de la zona, el choque de balas mira el tramo recorrido y `P.cuero` es la reducción de daño por partes.
- **Online (25-12-2026, beta)**: `js/enlace.js` (`Enlace`, va justo antes de `15-online.js`): cortes, reconexión con el servidor de códigos, avisos («Sin señal de tu amigo», «El anfitrión ha pausado la partida»), versiones distintas y un Worker que sigue simulando si el anfitrión está en otra pestaña. PeerJS va dentro del juego (`js/lib/`); unpkg queda de reserva.
  - `Enlace.version` sale de la lista de ids de `CHARS`: si dos personas tienen listas distintas no se conectan y se les avisa. Si se cambia el formato de las instantáneas, subir su «r3».
  - `Enlace.fuera(motivo)` devuelve al invitado a su base; `Enlace.suelta()` cierra la conexión. No cerrar `net.peer` a mano.
  - `pack()` manda números, textos, objetos planos y solo las listas de `PACK_LISTA`; los campos de una bala que lea su dibujo van en `BU_FULL`. Campo nuevo que lea el dibujo → apuntarlo ahí o el invitado verá otra cosa (o se le cortará el dibujo por un error).
  - `rfx`/`kfx` nacidos en la simulación llegan al invitado (`netFx`, `guestFx`); los que se crean al dibujar (`net.pinta`) no.
  - `g.gen`/`net.gen` descartan las instantáneas de antes de cambiar de personaje.
  - **Para probarlo de verdad**: dos navegadores de Playwright separados y un servidor `peer` propio en `127.0.0.1` (`iceServers: []`, `--disable-features=WebRtcHideLocalIpsWithMdns`), con retraso y pérdidas metidos en `RTCDataChannel.send`. El servidor público de PeerJS y dos casas distintas no se pueden probar desde aquí.
  - **Entrar en la partida de un amigo (26-12-2026)**: «Entrando en la base de tu amigo…» = la conexión está abierta y falta el `start` del anfitrión. `join` lleva la versión (`v`); si no coincide, `Enlace.otraCopia` avisa a los dos. Si el anfitrión está en la pantalla del final contesta `espera` y el invitado entra solo cuando salga. Sin respuesta se vuelve a pedir cada 4 s y a los 20 s vuelve a su base; Esc o un toque también. Cada panel enseña su versión (`#netVer`).
- **Variantes en el gachapón (24-12-2026, beta)**: `js/armario.js` (`Armario`). Las 70 variantes (skins, `Variantes.PERS` y estilos de Godzilla) se consiguen en el gachapón y se guardan en `asedio_skins` como `personaje:variante`. Solo salen las de personajes que ya tienes, hasta en el 25 % de las cápsulas (irisadas) y nunca repetidas; también se canjean por fragmentos. Rareza: la del personaje, como poco Raro (los dioses, Épico). En el vestuario las que faltan llevan candado, pero se ven y se prueban (`Armario.vista`, `Armario.prueba`). `skChosen` y `gzStyle` solo devuelven una variante que tengas. Con `asedio_todos` están todas. Variante nueva → sale sola.
- **El mapa se rompe (25-12-2026, beta)**: `js/terreno.js` (`Terreno`). Al usuario no le gusta que las grietas pisen edificios y quiere que se queden y rompan cosas.
  - **Recorte**: `Crater.pon`, `Charco.pon` y toda marca `kfx` se recortan solos contra muros, sólidos y agua (`poza`). Los bucles sobre las marcas se escriben `for (const o of KFX.en(n))` con un `n` que no use nadie (hay 32). Un dibujo de suelo propio que no pase por ahí: `const P = Terreno.charco(0, 0, R); ctx.save(); if (P) Terreno.ponClip(P); …`.
  - **Huella**: un cráter de más de 44 de radio que se ha abierto del todo se graba en las baldosas (`Suelo.graba`) y queda el resto de la partida; donde hay hierba, nieve o arena sale tierra (`TIERRA`, un color por mapa; mapa nuevo con plantas → su línea). A mano: `Terreno.nueva({ x, y, r, s })`. Con 58 o más tumba árboles (`copa`) y rompe objetos sueltos (`fragil`).
  - Las huellas y los árboles los calcula cada pantalla; los objetos rotos los decide el anfitrión (`game.rt`, `rt` en la instantánea).
- **Laberinto amarillo propio (25-12-2026, beta)**: 8320 de lado, con cuatro zonas distintas de las de la alfa alrededor de la cruz de pasillos (`lbZona`, `LB_C` en `149-muros.js`; dibujos en `beta/arte/`, hojas `laberinto-*.webp`; `FT[k].hojas` = las que hay que tener antes de entrar).
- **Épocas de la Agencia (25-12-2026, beta)**: las nueve son propias, de 2200 de lado con el reloj en (1100, 1100). Se modelan en `beta/arte/epocas.py` (`EP`): `epocas.py foto.png <época> 1.2 20` → `empaqueta.py era_<época> foto.png 84` (la del oeste pasa antes por `dientes.py`; borrar el `-m` que crea) → `nitidez.py`. Su vida, en `js/147-epocas.js`. La puerta temporal es un bloque de cristal ámbar como en la serie.
- **Que se entienda con qué se hace daño (25-12-2026, beta)**: si algo dispara, tiene que verse el arma (cañón, torreta, lupa, puño…). Máquinas de los personajes en `js/maquinas.js` (`Maquinas`: torreta, dispensador, teletransportador, robot de Mechamaru, artefacto de Claude): cabeza que gira y cañón que retrocede leyendo `z.cd`.
- **Cuatro estilos de la base (26-12-2026, beta)**: `js/estilos-base.js` (`Temporada`): Navidad, Halloween, primavera y verano. Solo adorno. Sale el que toca por la fecha del aparato (`toca`: 1 dic-7 ene, 10 oct-5 nov, 20 mar-20 jun, 21 jun-22 sep) o el que elijas en Opciones → «Estilo de la base» (`OPT.base`); en línea, el del anfitrión (`es` en la instantánea, `net.hostEs`). Cada estilo tiene: `letra` (capa de suelo `img/arte/ciudadela/<letra><ij>.webp`, que se pinta con su baldosa), `copas`, `sol` (lo que choca), `suelo`, `aire`, `clima` y, si quiere, `hora` y `noche` (Halloween siempre es de noche).
  - Dibujos: `beta/arte/estilos.py` (piezas; hojas `estilo-*.webp`) y `beta/arte/suelo_estilos.py` (suelos y `suelo-<estilo>.webp` para el menú): **repetir el segundo si cambia la foto de la base**. Lo que se mueve (fantasmas que se tapan la cara si los miras, conejos, pelota, flotadores, cangrejos) es de cada pantalla: no viaja.
- **Navidad en la base (25-12-2026, beta)**: `js/navidad.js` (`Navidad`), el estilo de Navidad; la enciende `Temporada`. Piezas en `beta/arte/navidad.py` (`piezas|arbol|via`). La nieve son hojas transparentes sobre la foto (`img/arte/ciudadela/n<ij>.webp` y `nieve-isla.webp`): **repetir `python beta/arte/nieve_base.py` si cambia la foto de la base**.
- **Móvil de pie y hordas (25-12-2026, beta)**: `hudAlto()` (`14-aspecto.js`) recoloca el marcador en vertical. Todo texto con «clic», «Q», «ratón» o «Espacio» pasa por `dedos(s)` (`01-nucleo.js`), que en táctil nombra los botones de la pantalla. **Nada de resaltar al personaje cuando lo rodean** (borde, halo…): el usuario lo pidió quitar.
- **Símbolos de logros y mejoras (26-12-2026, beta)**: `beta/arte/simbolos.js` lee `simbolos.json` y escribe `img/arte/simbolos.webp` y `js/simbolos-datos.js` (`SIMB`). Logro nuevo → su línea en `logros`; mejora de personaje → `reglas` (manda la primera regla cuya palabra salga en el nombre; si no, en la descripción). `iconFor` devuelve `'~celda:tipo'`; el color se pide con `iconCol(ik)`, nunca con `ICON_COLOR[ik]`. Formas de game-icons.net guardadas en `simbolos-formas.json` (**crédito obligatorio en Opciones**).
  - Bestiario por secciones (`buildBestiary`, `bestiaryPista`): enemigo nuevo sin mapa propio → su oleada en `BEST_OLA`.
- **Lindes (26-12-2026, beta)**: `FT_LINDE` y `ftLinde` (`146-fotos.js`): en los mapas abiertos la cámara asoma 66 por fuera y se ve qué los cierra. Tiras de 800 × 170 en `beta/arte/lindes.py`. Mapa abierto nuevo → su función ahí y su línea en `FT_LINDE`. El salto del río del Bosque es `ftCascada`.
- **El reloj vuelve a cero (beta)**: `game.t` empieza de nuevo en cada partida y al volver a la base. Lo que guarde un instante fuera de la partida o del jugador (listas de la base, módulos) tiene que descartar los instantes futuros (`t < guardado`) o borrarse cuando cambia `game`, como hace `cdTema`.
- **De la alfa, adaptado (26-12-2026, beta, ronda 34)**:
  - **Suelo roto con firma**: `crateres.js` tiene tres formas de rotura (losas, anillos hundidos, telaraña) y la luz del poder de cada uno (`FIRMA`, con `firma(tipo, color, 'ids…')`). Personaje nuevo → su línea. `Fulgor.cast` apunta `q._crT` y así el cráter sabe de quién es.
  - **Balas de jefe con forma**: en `pulido.js`, por color + radio (`who`): gema, esquirla, ascua, ojo, cuarzo y púa.
  - **`nuevas-18.js`**: aguja con hilo (Hornet), llamarada (Escopetera, nube de bocanadas de tres tonos), BFG en las manos (Doom Slayer, la pone `bocas.js`), Espadas del Caos, bola de aire (Aang), barrera de anillos (Shang-Chi), estrellas y trenza (Gemini), vuelo de Invencible.
  - **Copas**: `ftClaros()` (`146-fotos.js`) las aparta mientras dura una ulti.
  - **Agencia**: la cámara asoma 84 por fuera y se ve el filo roto de la época flotando en el túnel (`filo` en `147-epocas.js`, hojas `borde-<época>.webp` de `beta/arte/bordes.py`: **repetirlo si cambia la foto de una época**). Egipto tiene la tumba con la barca del sol (`eg_tumba`); la foto medieval lleva los charcos de `beta/arte/charcos.py`.
  - **Rehacer solo el agua de una época**: `AGUA=carpeta python -B beta/arte/epocas.py x.png <época> 1.2 28`, luego `alfa/arte/pega_agua.py` y `nitidez.py` con `ANTES=`. Blender: `pip install bpy` en un entorno aparte de Python 3.13.
- **`nuevas-17.js` (26-12-2026, beta)**: técnicas adaptadas de la alfa y corregidas por el usuario. Peacemaker: el Sonic Boom es una **explosión a su alrededor** (radio 240, `F.estampido` y `F.muro`) y lo cubre un **escudo azul** (`P.pmEsc`, 1,6 s sin daño, `F.escudoCasco`). Brigitte: bandera **pequeña y a la espalda** (`S.escudera`), **sin alas**. Tung Tung: `F.tronco`. Kirby: `F.banquete` (se hincha con `Nuevas.talla`). La C de **Grok se queda como estaba** (abanico de líneas y bocadillos): al usuario no le gustaron las carcajadas.
- **`nuevas-16.js` (beta)**: diez técnicas adaptadas de la alfa (`F.derez`, `F.controlCaos`, `F.vinilo`, `F.giro`, `F.hadou`, `F.portalRick`, `F.clippy`, `F.alas`).
- **`nuevas-15.js` (beta)**: champiñón de Mario (`Nuevas.talla` agranda solo el dibujo), granada de Bakugo y espejo de Badeline. En el invitado los aliados se rehacen en cada instantánea: no guardar nada en ellos (`Nuevas.espejo` lleva la cuenta aparte).
- **Ideas de la alfa (25-12-2026)**: el usuario quiere que, al terminar cada tanda, se miren los cambios nuevos de `alfa/` y se lleven a la beta los que valgan la pena, **adaptados y hechos a nuestra manera, no copiados**. No tocar `alfa/`.
- **Alfa y beta son dos juegos separados** (25-12-2026): no juntarlas en bloque. La beta va camino de ser el juego oficial. El contorno y el manejo de los personajes jugables se quedan como están.
- **Modo del glaciar rehecho (25-12-2026, beta)**: «Rompe el glaciar», incremental por capas. Sustituye en la beta a `130-deshielo.js` (que sigue en la raíz y la alfa) y usa los mismos ganchos `dh…`.
  - Archivos: `glaciar-datos.js` (`Glaciar`: números y árboles `N` y `E`, sin nada del navegador), `glaciar-reinos.js` (`DH_WORLDS`, suelos, castillos `DH_CAS`), `glaciar.js` (reglas), `glaciar-vista.js` (dibujo), `glaciar-panel.js` (`DHA`: árbol, era glacial, colección, pausa), `glaciar-iconos.js` y `css/glaciar.css`.
  - Rompes una parte de la capa → el suelo cede y caes a la siguiente. Cada 10 capas, castillo y jefe del reino; tras la 50, el abismo sin final. Gotas → árbol de mejoras; **era glacial** = reinicio desde la capa 10 a cambio de copos eternos; colección (gemas, diario, héroes, pingüinos, trofeos) para siempre; ganancias con el juego cerrado (`hr`). Guardado `asedio_hielo` `v: 4` (el `v: 3` se cambia por copos).
  - Ritmo buscado: capa 10 en ~10 min, 20-26 en 30-40 min y ahí freno para reiniciar. Se comprueba con `node herramientas/glaciar-sim.js [minutos] [eras]` y, dentro del juego, con `DHX.bot = 2` (juega y compra solo). Ojo con lo que rompe solo (aterrizaje, núcleos, metralla): con valores altos las capas caen en 3 s sin jugar. `DH_AJ` iguala a los personajes que rompen poco. Al jefe se le hace más daño a partir de 22 s.
- **Mapas nítidos (25-12-2026, beta)**: `js/baldosas.js` (`Baldosas`) sirve las fotos a 2 px por unidad en cuadros de 640 (`img/arte/mapas/<foto>/ij.webp`), primero lo que tienes delante. `Baldosas.trae(mapa)` precarga; en la base ya va llegando el mapa que toca (`mapaQueToca()`, también con «al azar»). Mientras un sitio no se ve bien lo tapan la cápsula, la nave o un telón de nubes (`Baldosas.listo()`).
  - Las hace `beta/arte/nitidez.py` (superresolución, a partir de la foto grande de siempre); con `hojas` hace lo mismo con las hojas de piezas y copas, que quedan a 2080 de ancho. **Si cambia la foto de un mapa hay que volver a pasarlo.** La foto grande ya no está en `img/arte` (se saca del historial de git); quedan `-m` y `-s` para portales, miniaturas y móvil.
  - Ajuste «Nitidez» con «Máxima»; en el `.exe` (`ASEDIO_PC`) empieza al máximo.
- **La nave para dos (25-12-2026, beta)**: `Rescate` recoge a todos y lleva a **otro mapa** (`mapaSig`, `otroMapa()`); en línea el invitado también la ve (`net.finG`).
- **Números de daño juntos** por enemigo, con ajuste (`OPT.numj`). `enemRecto(x, y, fn)` (`13-mapas.js`): lo escrito sobre un enemigo no gira con él.
- **Suelo guardado (23-12-2026, beta)**: `beta/js/suelos.js` (`Suelo`). El suelo de cada mapa se pinta **una vez** en baldosas de 400 unidades y luego solo se copia lo que se ve; lo que se mueve (hierba, velas, luciérnagas, charcos) lo pinta `Suelo.vivo`. `sueloParte` (en `01-nucleo.js`) dice a `drawGround`, `drawBiomeDecor`, `Entornos.floor`, `Mitos.floor` y `sueloAtlas` qué mitad pintar: 0 todo, 1 solo lo fijo, 2 solo lo vivo. **Si se añade al suelo algo que dependa de `game.t`, hay que saltárselo con `sueloParte === 1`** y pintarlo en `Suelo.vivo`, o saldrá congelado. El tono de color del mapa va horneado en la baldosa (`Suelo.tono`) y los bordes oscuros de la pantalla van en el lienzo de la luz (`bordes`, `haloLuces` en `13-mapas.js`). Los mapas cuestan la mitad que antes (desierto 29 → 14 ms, nave 34 → 11, cementerio 50 → 20, sin tarjeta gráfica).
- **Remates y fuego (23-12-2026, beta)**: `beta/js/remates.js` (`Remates`, va entre `variantes.js` y `variantes-1.js`). El usuario quiere explosiones **a medio camino entre dibujo animado y realista y una distinta por personaje**: nada de púas con borde negro ni remates genéricos (`Variantes.estalla` ya no existe).
  - Piezas: `rafaga`, `anillo`, `corona` (texturas de ruido guardadas; se ponen con `pon(tex, R, giro, al)`), `sol`, `llama` (una lengua de fuego), `fuego` (fuego que arde), `haces`, `fogonazo`. `Remates.F[nombre](R, f, s, t)` es el remate de cada uno: personaje nuevo → el suyo ahí.
  - `Variantes.aura` y `TA.fogata` ya usan ese fuego; `Nuevas.grietas` y las ondas de `frente` también están rehechas.
  - `Volumen.pon` deja cambiado `ctx.globalAlpha`: envolverlo en `save`/`restore` si después se sigue dibujando.
- **Motores de efectos de la beta (22-12-2026)**: `volumen.js` (`Volumen.pon(hoja, tono, f, x, y, R, giro, o)`: bola, polvo, energía, líquido y llamas con volumen), `soplos.js` (alientos), `titanes.js` (gigantes), `proyectiles.js` (dibujo de cada bala), puñetazos con los propios puños (`Posturas.golpe`/`aire`/`disparo`/`resorte`), saltos de verdad (`KT.leap`), `nuevas-7.js` y `nuevas-8.js` (técnicas rehechas tras probar el usuario la copia de escritorio). Una zona de `Nuevas` pegada a un enemigo puede encogerlo, ocultarlo, subirlo o girarlo (`esc`, `tapa`, `alto`, `gira`).
- **Fichas: se conservan los dibujos de ChatGPT (23-12-2026, beta; 327 personajes)**. Se probó a redibujar los cuerpos con un estilo propio y **al usuario no le gustó** («bolas», caras aplastadas, cabezones). Lo que vale:
  - El cuerpo es el de ChatGPT; lo único que cambia es que **la cara mira al frente** y se quita la barriga. Lo hace `beta/js/giro.js` (`Giro`); los emblemas del pecho (estrella, S…) van con `Giro.insignia` antes de la cabeza.
  - Puños sin dedos (`Estilo.puno`), arma agarrada bajo el puño, anillos de Shang-Chi en los antebrazos, cañón de Samus = su brazo, guitarra cruzada, Godzilla y Mechagodzilla encorvados y con la cabeza a su proporción (`kaijus.js`).
  - **Cada uno a su tamaño**: `talla([tamaño, ancho, grosor], 'ids')` en `estilo.js` (solo dibujo; el radio de golpe `c.r` no cambia).
  - Al recibir fichas nuevas: `python3 herramientas/retoques-fichas.py` (no debe imprimir avisos). **No redibujar cuerpos.**
  - Dipper y Mabel son dos personajes. Lo que no tiene dibujo (tandas 9 y 11-16 de `beta/ENCARGO-PERSONAJES-2.txt`, Jack Sparrow, Jason, Pennywise e Indiana Jones) está **descartado por el usuario** (25-12-2026): no son personajes pendientes.
- **Base de la beta: isla flotante de multiversos (23-12-2026)**. Sustituye a la ciudadela. Cada parte es un guiño a una franquicia, unidas por caminos y separadas por **grietas como las de Fortnite**; el agua cae al vacío.
  - `js/multiverso-datos.js` (`MV_DATA`: lo que choca, luces, agua) y `js/multiverso.js` (prefijo `mv`: grietas, habitantes, cielo, mundos vecinos); `js/ciudadela.js` sigue siendo el motor (baldosas, día y noche, calidad automática).
  - La foto son 5 × 4 baldosas de **1280×1150** px (2 px por unidad) en `img/arte/ciudadela/`: con menos se veía borrosa. Taller en `beta/arte/`: `multiverso.py` (y `mv_isla.py`), piezas en `mv_piezas.py` y `mv_vacio.py`, y `trocea.py` para cortarla. La foto entera tarda ~17 min; para cambiar algo, renderizar solo ese recorte a escala 2 y pegarlo.
- **Cápsula de batalla (beta)**: `js/capsula.js`. Se entra con la E, se cierra, despega y aterriza en el mapa, como en Risk of Rain 2. `P.capL` = segundos de despegue, `P.cae` = caída; `Capsula.cae()` va después de `newGame`.
- **¿Quién es ese personaje?** (`mj-quien.js`): silueta oscura lisa; un foco pasea por encima y enseña un trozo en color, más pequeño con cada personaje (el usuario probó con la silueta en dos tonos y era demasiado fácil).
- **Minijuegos de la base (beta)**: `js/minijuegos.js` (`MJ`, `MJ.def({...})`), `css/minijuegos.css` y un archivo por juego: `mj-festival` (ritmo), `mj-dino`, `mj-hamburguesas`, `mj-motos`, `mj-quien`, `mj-caza` y `mj-luces`. Guardan récord y estrellas en `asedio_mj_<id>[_op]`; no dan monedas.
- **Mapas modelados en la beta**: los 25 de la alfa, **copiados** (`145-mapas-datos.js`, `146-fotos.js`, `mapas-ayudas.js`…; si la alfa cambia una foto, hay que copiarla otra vez). Al copiar hay que cambiar `'lighter'` por `'screen'` en esos archivos: la alfa lo hace sola en `01-nucleo.js` y la beta no.
  - **Mapas propios** (Olimpo, Duat, Maravillas, Atlántida, Bifröst, Nautilus y Oz; `mitos.js`): se modelan en `beta/arte/<mapa>.py` con `mundos.py`; se empaquetan con `beta/arte/empaqueta.py mapa foto.png [calidad [techo]]` (escribe la foto y `js/mapas-propios-datos.js`); lo vivo va en `js/mapas-propios.js` (`FT.<mapa>`). Los santuarios son las placas `altar` de la foto y su luz la pone `mpAltares`. **Hechos los siete**, cada uno con estructura y santuarios propios (al usuario no le gustó que se parecieran: «no hagas todos los mapas iguales»).
    - En los datos, `wall` es `[x, y, ANCHO, ALTO]`, no esquinas: con esquinas el jugador sale encerrado. Las fotos con transparencia (Bifröst) pintan lo de debajo en `FT.<mapa>.bajo`. Tras empaquetar hay que comprobar que todo se alcanza a pie.
  - En `inclina(fn, x, y, z, a, s)`, `a` negativo enseña la cara de la pieza.
- Opinión ya dada al usuario: buenos el HUD, los retos, las rutas y el vestuario con filtros; malos los efectos por «familias» (`tecnicas.js`/`pulsos.js` sustituyen los de cada personaje), el recorte de efectos alrededor del jugador y los 14 personajes genéricos. El online no lo probó ChatGPT. En móvil el título de la base se monta con la vida y las monedas.

### Alfa (`alfa/`, 22-12-2026)
- `alfa/` es otra **copia aparte y completa** del juego principal (raíz, 22-12-2026: `index.html`, `css/`, `js/`, `img/`, `sonidos/`) para **AdrianJM**, amigo del usuario, que quiere hacer sus propios cambios. Es independiente: lo que se cambie ahí no toca la raíz ni `beta/`, y al revés. Comparte el guardado (`asedio_*`) por estar en la misma web. Se juega en `alfa/index.html` (`/Jueguecito/alfa/` en Pages).
- La invitación de colaborador no se pudo mandar desde el entorno de Claude (la API de colaboradores está bloqueada): la manda el usuario en *Settings → Collaborators*.
- **Gran repaso visual del 22-12-2026 (Claude, a petición de AdrianJM)**: solo aspecto, sin tocar daños, recargas ni `id`. Archivos nuevos, todos antes de `fulgor.js` y `15-online.js`:
  - `131-vida.js` (`vd`): movimiento vivo (inclinación, pasos, respiración, parpadeo `vdBlink`, capas y pelo con inercia en `g.V`).
  - `132-fichas.js` (`fn`), `133-fichas2.js` (`fq`), `139-fichas3.js` (`fk`), `140-fichas4.js` (`fx4`) y `142-fichas5.js` (`fv`, animales): fichas rehechas. Envuelven o sustituyen `HEROES[id]`. Ayudantes: `fnHair` (pelo por mechones, pre-dibujado), `fnEyes`, `fnMouth`, `fnArms` (mangas), `fnCape`, `fqDome`, `fkBot` (cuerpo común de las IA), `fkStraw`. Campos nuevos de `HEROES`: `pad(g, s)` (hombro), `hs` (tamaño de la cabeza), `head`, `fist`.
  - **Manos ocupadas**: `HAND_BUSY` (`14-aspecto.js`) y `fnBusy(pl)` (`132-fichas.js`) hacen que la ficha no dibuje la mano que ya dibuja un gesto, un rayo o un puñetazo. Si añades un gesto con manos en `ANIMS`, apúntalo en `FN_BUSY`.
  - `134-ciudadela.js` (`cd`): la base entera (jardín, foso, plaza, estaciones, árboles, placas `cdLabel`). Lo que choca está en `cdSolids()` (`props` de tipo `cdsol`). Los caminos siguen sin cruzarse.
  - `135-suelos.js`, `138-suelos2.js` y `141-suelos3.js` (`su`, `tr`): `SU[mapa](g, B)` pinta el suelo por trozos de 512 px que se guardan (`suFloor` lo llama `drawGround`); `suWall` para tejados y estanterías; `trLand`, `trTrack` y `trWagon` son el paisaje, las vías y los vagones del tren.
  - `136-mobs.js` (`fo`: enemigos con `foeDraw` y balas enemigas con `foShot`) y `137-jefes.js` (`bo`: jefes con `boDraw`).
  - `143-aliados.js` (`ay`): Star Platinum (`ayStar`), cuerpo de Crazy Diamond (`ayCrazy`), los diez aliens de Ben 10 (`AYO[id](r, t, o)`) y el robot gigante de Mechamaru (`ayMecha…`).
  - `144-suelos4.js` (`sv`): `SU.nieve`, `SU.desierto` y `SU.cubos`; `svIso` pinta contornos suaves por niveles. En `141-suelos3.js`, `trRipples` son las ondas al pisar el agua del pantano.
  - **Color de la mano en los gestos**: `animSkin` (`16-animaciones.js`) usa `HAND_OV[id]`, luego `HEROES[id].fist`. Si una ficha lleva guantes, ponle `fist`.
  - Al chocar de frente con un tronco o una estación, el jugador resbala por un lado (`_mdx`, `_sl` en `pushOutSolids`).
- **Mapas y base en 3D (desde el 22-12-2026)**: los escenarios se modelan en Blender (`bpy`, Cycles) y se fotografían en vertical desde arriba; el juego dibuja la foto y le pone encima lo que se mueve. Donde hay foto, mandan estos archivos y no `SU[mapa]` ni `LAYOUTS`.
  - **Taller `alfa/arte/`** (no lo carga el juego): `kit.py` (materiales `mat`/`water`/`lava`/`glow`, `B(material).add(malla, color)`, césped, setos, árboles, luces, `letters`), `mapa.py` (`mundo`, `hoyo`, `pool`, `correr`), `gente.py` (habitantes propios), y un guion por mapa (`ooo.py`, `sanctum.py`, `reino.py`…; `agencia.py` = nueve épocas y `epocas.py` = sus habitantes; `ciudadela.py` = la base; `planeta.py` = planeta por píxeles). Uso: `python nave.py salida.png 1.2 16`; con `piezas` saca la hoja de objetos sueltos; con `SOLO_DATOS=1` solo los datos.
  - **Rincones de los mapas grandes**: en los guiones de `alfa/arte/` (bosque, jurasico, cristal, cementerio, desierto, nieve, camping, pantano, reino, sanctum, cubos y claro), `rincones()` reúne las escenas pequeñas. En `namek.py` son los islotes: `islotes()` y la lista `ISO`. Cada una es una función con su `seed` propio y su punto en una constante de arriba. Para añadir otra: su hueco sin árboles (`SITIOS`, `RADIOS`, `RIN` o `CERO`, según el guion), su senda si la lleva y su línea en `rincones()`; lo que se mueve va en `FT.<mapa>` de `js/146-fotos.js`, con las mismas coordenadas. El terreno tiene que quedar llano debajo (`hf` × `llano`), o la hierba se come los suelos planos. Cambiar una senda o un hueco recoloca los árboles, así que hay que hacer la foto entera y volver a empaquetar. El Reino usa además la hoja `reino-juguetes` (`python reino.py x.png juguetes`).
  - **Datos**: cada guion apunta en `DATA` lo que choca y brilla (`sol`, `wall`, `copa`, `luz`, `agua`, `fuego`, `poza`, y propios como `puertas`, `holo`, `capsulas`, `caja` si la foto solo cubre un trozo, `abierto`) → `arte/datos/<mapa>.json`. `python empaquetar.py mapa foto.png [calidad]` hace los `.webp` (normal, `-m` móvil, `-s` miniatura) y regenera `145-mapas-datos.js`; sin argumentos, solo regenera los datos.
  - **Hojas de piezas**: 1040 px de ancho a escala 1 (`ftPiece` cuenta con ello). Copas de árbol: celda de 256 y radio 100.
  - `146-fotos.js` (`ft`): `FT[mapa] = { bg, solo, copa, gen, bajo, ground, air, noche(), wet }`. `bajo` se pinta debajo de la foto (fotos con partes transparentes: agua, espacio), `ground` encima del suelo, `air` por encima de los personajes. Ayudantes: `ftWalk`/`ftWalker` (alguien que recorre un camino), `ftRuta`, `ftSmoke`, `ftFog`, `ftDrift`, `ftMari`, `ftPoza`, `cdSoft('r,g,b')` (mancha suave), `cdSee` (¿se ve?), `srnd(i, semilla)`. `ftNom()` da la foto que toca (la Agencia tiene una por época).
  - `147-epocas.js` (Agencia del tiempo), `148-nave.js` (carguero Albatros), `149-muros.js` (El Claro y el laberinto amarillo: **muros al azar**; llevan `azar: true`, `genProps` los levanta como siempre y `muros` los dibuja con tramos modelados. Sus objetos sí viajan por la red).
  - **Combate en volumen** (`150-efectos.js`, prefijo `ef`): hojas `img/arte/fx-*.webp` calculadas en `arte/efectos.py` (numpy: fuego, energía, onda, humo, plasma, bola, tajo, mancha, **llama**), `trozos.py` (cascotes), `armas.py` y `enseres.py` (objetos de habilidad en celdas de 130, `EF_ENSER`/`efEnser`; aparte `fx-puno`, `fx-mantel` y `fx-placa`). Las hojas blancas se tiñen con `efHoja(nombre, '#rrggbb', w, h)`; el blanco puro pasa antes por `efTono` porque no tiene volumen. Fuego de cualquier color: `efLengua(g, tono, x, y, largo, ángulo, t, alfa)` con los tonos de `EF_LL`; **no volver a dibujar llamas con gotas ni círculos**. Hoja nueva → añadirla a la lista de precarga de `150-efectos.js`, o la primera vez sale el dibujo antiguo.
  - **Más ayudas de combate** (`150-efectos.js`): espuma `efCresta`/`efFranja`/`efEstela`; rayos `efRelamp` y `efRayoPts` (nunca zigzag de rectas); suelo rajado `efFalla` (dobla `fx-fisura` sobre una curva de `efCurva`); el suelo roto toma el material del mapa con `efTierra` (`EF_TIERRA`); naipes `efNaipe`/`naMano`; gemas `efGema`; focos `efFoco` (haz con borde deshecho, **nunca un triángulo**); boca del gusano `efFauces`. Los blancos grandes que suman luz se atenúan solos (`rkPalido` en `24-rockera.js`). Hojas propias en `enseres.py`: taladro, aguila, fisura, billete, cheque, panuelo, naipes, gemas, escenario, fauces.
  - **Mapas**: `empaquetar.py` abre solo los claros cerrados grandes (`tapar`) y redondea rincones donde se clavaban enemigos (`RINCON`).
  - **Ayudas de efectos** (todas en `150-efectos.js`; usarlas antes de dibujar formas a mano): `efCirc` (aro: con luz sale como frente de energía; **no volver a trazar `arc` lisos**), `efOnda` y `efArco` (onda entera o en abanico), `efBola`, `efAura`, `efBurbuja`, `efTajo`, `efZarpa`, `efPortal`, `efSorbo` (vórtice), `efCono`, `efRayito`, `efGrieta`/`efFisura`/`efTrazo` (roturas del suelo), `efPiedra` y `efCasco` (cascotes), `efYoyo`, `efAgua`, `efPintura`, `efTela`/`efHebra`, `efSello`, `efInfierno`, y `efEncendido(canvas, color)`, que convierte un círculo mágico de líneas ya guardado en un grabado al rojo (una sola vez). Hojas añadidas: meteoro, anillo, corazon, hielo, altavoz, seda, grieta, zapato, agua, aro, bulbo, portal, yoyo y **cubo** (enemigo congelado; la Tormenta de Rabia Helada del Rey Hielo conserva el suyo).
  - **Rótulos del combate**: `efTextos` reparte cifras y avisos para que no se pisen. Los que una técnica escribe por su cuenta se apuntan solos (`TXC`) al llamar a `ctx.strokeText` con más de dos letras; las cifras que no caben no se pintan. En el Reino Helado, `dhCalla()` retiene los avisos mientras se lee el título o sale el jefe.
  - **Caras negras en Blender**: dos superficies a la misma altura salen negras en Cycles; separarlas 0,2 o más y cerrar los tubos huecos (`tube` no tapa los extremos). Tras un render, buscar píxeles casi negros antes de empaquetar.
  - **Épocas de la Agencia**: `python agencia.py salida.png <época> [escala] [muestras] [x0,y0,x1,y1]` (1.2 y 36 la definitiva) → `empaquetar.py era_<época> foto.png`. Con recuadro no se reescriben los datos.
  - **Paisaje del tren**: `K=1 MU=24 python tren.py salida.png paisaje` → `img/arte/tren-paisaje.webp` (se repite cada 1600 px; los dos bordes tienen que casar).
  - **Cascotes, charcos y dirigible (alfa)**: `python cantos.py salida.png piezas` → `fx-cantos.webp` (8 celdas de 96, calidad 90), que pinta `efPiedra`; en `fulgor.js` las piedras se guardan en `cantos` y se sueltan al final, encima de la luz. `python charcos.py foto.png salida.png` compone los charcos del patio medieval sobre la foto sin ellos: hay que pasarlo cada vez que se rehaga esa época. `python nevada.py dirigible` → `navidad-dirigible.webp`. La oficina de la Agencia lleva la luz de la claraboya compuesta: `python claraboya.py foto.png salida.png` antes de `empaquetar.py era_oficina`.
- **Final, estallidos y juegos de nieve (alfa)**: `js/161-final.js` pinta la escena del fin de partida (`FE.foto` = pintar el mundo sin personaje, marcador ni luces de cine); las explosiones de color salen de `fx-nova.webp` (`arte/nova.py`: cientos de hebras de luz que se vacían por dentro; `efNova`, `efNovaGrande`); los muñecos, trineo y huellas de la base nevada los posa `arte/nevada.py` (necesita `nieve_juegos.png`, de `arte/nieve_juegos.py salida.png 2`; variable `JUEGOS`). Cultivos compartidos: `arte/cultivos.py`.
- **Ondas de choque por personaje (alfa)**: `arte/ondas.py` → `fx-onda-<clase>.webp` (luz, hielo, tierra, son, dato, tinta, aire, rayo, pluma, sello, alma, risa). `EF_ONDA_DE` en `150-efectos.js` dice cuál lleva cada personaje; `efOnda(…, low, id)` la usa y `efDe(o)` averigua de quién es una onda suelta. Runas solo para magos (`AN_MAGO` en `16-animaciones.js`). Si un efecto oscurece o tiñe la pantalla, terminar con `efResalta(cx, cy, x, y, R, 'r,g,b')`, que vuelve a pintar a los enemigos por encima. Con un estallido grande sobre el héroe, `siEncima` (`14-aspecto.js`) lo repasa entero por encima (`SI.luz`). Jefes: `boFilo` (`137-jefes.js`) les pone el canto de luz; colores de ficha con `colLegible` y `barCol`.
  - **Base nevada**: `BASE=foto.png python nevada.py`, con una foto de la base hecha con `SIN_JUEGOS=1` (sin croquet, merienda, cometa ni carretilla: en Navidad se recogen); sin `BASE` parte de `ciudadela.webp`. Repetirlo cada vez que cambie la foto de la base.
  - **Golpes con efecto propio** (`150-efectos.js`): `explosionAt` pinta su nube solo si la onda vive `EF_BOOM` y el color no está reservado. Para un estallido a medida, usar un color reservado (`EF_PIXEL`, `EF_RASEN`, `EF_MALD`, `EF_PINTA`) y dibujarlo con un `rfx`. `EF_LANZA`/`efLanzar` hacen volar el objeto durante el gesto de la C. En `enseres.py`, `DESDE=n` renderiza solo de la celda n en adelante.
  - **Foto de la base**: `ciudadela.py` a escala 1,4 con 300 de margen (píxel = (x + 300) · 1,4). El patio helado se renderiza dos veces (`NIEVE=llena` y `NIEVE=nada`, con `NIEVE_M=carpeta`) y `funde_nieve.py` une las dos para que el borde de la nieve sea difuso.
  - **Puertas temporales**: `python puertas.py salida.png 2 48` → `fx-puertas.webp` (5×2 celdas de 190×230, una por época, en el orden de `LG_MARCO` de `160-llegadas.js`).
  - **Orillas nevadas**: `ventisquero(...)` en `agencia.py` hace la cornisa redondeada y la pared de hielo; mejor que apilar losas recortadas.
  - **Calidad baja**: `BAJA_UL` en `fulgor.js` lista las ultis que conservan su dibujo, en versión ligera, cuando los efectos están en bajo.
  - **Firma propia de una ulti**: `EF_FRENTE_DE[id] = (g, x, y, R, u, t, al, sd, few, ang) => …` (antes de `efFrente`) manda sobre el frente común; `few` = calidad reducida.
  - **Recortar manchas en Blender** (tundra, nieve, charcos por umbral): `gnoise`, no `fnoise` (saca escalones). Para rehacer una pieza sin mover el resto del mapa, `quieto(fn, n, k)` de `arte/agencia.py`.
  - **Frente de fuego de las ultis**: `efFrente` con la tabla `EF_FRENTE[id]` = [inclinación, brazos, cuánto sobresalen, cuerpo del aro]. Es lo único de `fulgor.js` que también se dibuja en calidad baja. `TONO_UL` fija el tono de la ulti e `IC_TONO` el color de un icono.
  - **Piezas nuevas sin mover las demás**: en `arte/ciudad.py`, el decorador `_quieto` guarda y restaura el azar; así se añadieron `cancha` y `solario` sin cambiar el resto de la ciudad.
  - **Hojas de piezas y copas**: `ftPreload` (146-fotos) las pide al entrar en el mapa según `FT_HOJA`; `copaAl` por mapa aclara las copas que tapan el juego.
  - **Brazo de goma**: `gomaBrazo` (14-aspecto) dibuja el brazo de Luffy y Jake con volumen; lo usa todo tajo de estilo `stretch`.
  - `efSalva`: abanico de viento por flecha (ulti de Link). **Supermercado** (`arte/super.py`): cada estantería son seis `modulo` de `MOD` (género por tipo); si se mueve algo sólido, repasar las rutas `CLI`, `NIN` y `ROB` de `146-fotos.js`.
  - En móvil y con calidad reducida (`few` en `fulgor.js`) las técnicas también son de plasma, con una sola variante y menos resolución.
  - **Corregir un trozo de un mapa ya fotografiado**: cada parte del guion tiene su semilla (`seed(400+i)`), así que se puede cambiar una zona sin mover las demás; se renderiza solo ese recorte (`x0,y0,x1,y1`) a la misma escala y se pega con fundido. Después hay que regenerar los datos (`SOLO_DATOS=1`), empaquetar y comprobar que todo el mapa sigue siendo alcanzable y que se aparece en sitio libre.
  - **Caras negras en Blender**: salen de dos tapas a la misma altura (darles alturas distintas), de biseles grandes en contornos estrechos o de prismas cóncavos con muchos dientes (`buffer(9).buffer(-18).buffer(9)`).
  - El brillo del agua (`cdWater`) se apaga hacia la orilla; `ftCaldo` dibuja calderos con líquido que gira, `ftNoria` ruedas de molino (hoja `noria`, seis fotogramas de una pala) y `ftFaro` los haces de un faro. `efPeonza` es el torbellino de quien gira sobre sí mismo. Las copas de `ftCopon` se abren por tiempo, no por fotogramas. En `poza`, el tipo tiene que existir en `FT_AGUA`.
  - **Luz en trama**: `01-nucleo.js` cambia `globalCompositeOperation = 'lighter'` por `'screen'` para que los destellos no quemen; quien necesite sumar de verdad pide `'suma'`. Al leerlo devuelve `'screen'`: comparar con `/screen|lighter/`.
  - **Más ayudas de combate (23-12-2026)**: `efFuego` (explosión de la hoja de fuego), `efTerroso`/`efBocanada`/`efVol` (polvo), `efImpacto`, `efLanza`, `efBoca`, `efProton`, `efCadena`, `efEspadin`, `efCola`, `drawPresas` (enemigos agarrados), `drawGestos` (cambios de arma y dardos que rondan al mono), `omPuno`, `mzArco` (haz arcoíris continuo), `rkHondo`/`rkCuerpo` y el motivo `hondo` de `fulgor.js` (una ulti lleva cuerpo de color debajo de la luz; si no, se ve lavada). Hojas `fx-topo`, `fx-buceo`, `fx-cine`, `fx-boca`, `fx-impacto`, `fx-sierra`. Los números de daño del mismo enemigo se suman en 0,32 s (`e._nT`, solo sin red).
  - **Ayudas nuevas (23-12-2026, tarde)**: líneas y avisos `efCarril` (pasillo rojo que se llena antes de un golpe recto), `efAlcance` (hasta dónde llega algo), `efHilo` y `efDestello`; espirales `efEspiral`/`efCiclon`; auras y objetos `efPoder`, `efIris`, `efEsfera`, `efPrisa`, `efGota`, `efRecompone`, `efCorriente`, `efCabezaAgua`; vehículos `efVehiculo`/`efVehSombra` (hoja `fx-vehiculos`, `arte/vehiculos.py`); fuego enemigo `efBrasa`. En `fulgor.js`, `MOJA` lista a quien salpica líquido en vez de soltar chispas al golpear. Manos en `153-manos.js` y `arte/manos.py`; muñecos de prácticas en `arte/munecos.py`.
  - **Magia y relojes**: `efMandala(g, x, y, R, giro, alfa, 'r,g,b', tipo)` graba una vez y guarda el círculo mágico (`estrella`, `cuadros`, `corona` = solo el aro con runas, `nucleo` = solo el centro, `esfera` = reloj con numerales y engranaje) y `efAguja` pinta las manecillas. Los motivos `G` y `T` de `fulgor.js` ya los usan: **no volver a trazar sellos con líneas**.
  - **Que nada tape a un enemigo**: `hayDebajo(x, y, ancho, alto)` (`146-fotos.js`) dice si hay enemigos bajo una pieza alta para transparentarla (velas y tentáculos del Barco); las copas ya lo hacen solas.
  - **Jefes**: `nextBoss()` (`10-enemigos.js`) elige y precarga el jefe durante el descanso; todo ataque lleva antes su aviso rojo (`efPonAviso` en círculo, `efCarril` en línea), también en el Reino Helado (`130-deshielo.js`; `dhTono` tiñe una hoja del color del reino).
  - **Estrella tiene transparencia** (ventanas al planeta): si se recompone su foto a mano, conservar el canal alfa.
  - **El Claro**: `drawMazeFog` (penumbra difuminada, muros en azul, luces de `muBrillos` que se adivinan) y `claro-restos.webp` (ocho escenas; `SECTOR` en `149-muros.js` da un carácter a cada rumbo). Desierto, Cristal, Ciudad, Pantano, Halloween y Cubos llevan `ini` porque el centro es macizo.
  - **Halloween**: el tren fantasma recorre `FT_DATA.cementerio.via`. **Shibuya**: coches y peatones se esquivan.
  - **Base**: `cdGuia` es la senda de luz del tutorial (grafo `CD_NUDOS`/`CD_ARISTAS`: si se mueve un camino, cambiarlo ahí); los trofeos por ganar salen en silueta (`cdSilueta`).
  - **Volumen de los personajes** (`151-volumen.js`, prefijo `vo`): `drawAvatar` pasa por `voFicha`, que ilumina el dibujo con WebGL 2 (relieve, luz arriba a la izquierda, brillo, sombra de recovecos y luz de relleno en la piel). Dos pasadas (relieve y luz). Tope `VO.tope` por fotograma (`VO.n` se pone a 0 en `render`); si cada ficha cuesta demasiado, el tope y el detalle bajan solos. Con efectos en básico, sin WebGL 2 o con `VO.no = true` sale el dibujo plano de siempre.
  - **Enemigos y jefes modelados**: `arte/bichos.py` → `mob-<tipo>.webp` (22) y `arte/jefes.py` → `jefe-<tipo>.webp` y `jefe-piezas.webp` (10 jefes); si falta la hoja se ve el dibujo a mano.
  - **`fulgor.js` (alfa)**: las formas cerradas son plasma liso (`lengua`, tres variantes guardadas por color) y los trazos abiertos, cometas que recorren el camino; nada de siluetas recortadas ni garabatos quietos.
  - `empaquetar.py mapa foto.png calidad techo`: `techo` (0,94 en mapas claros) baja los blancos sin cambiar el tono. `coliseo` ya tiene la foto definitiva.
  - **Base**: `134-ciudadela.js` dibuja la foto de `ciudadela.py` con ciclo de día y noche, mapa de luces (`hazLuz`), cascadas y habitantes. `38-base.js` ya no existe en la alfa.
  - **Gestos y manos (23-12-2026)**: `drawFist`, `drawPalm` y `animArm` usan las hojas `fx-puno`, `fx-palma` y `fx-brazo` (blancas, teñidas con `efPiel`; se aclaran con `arte/piel.py`). `efMazo` es el martillo cohete y la sartén (`fx-mazos`), los mismos en la mano y en el golpe. Para verlos: poner `P.anim` a mano y capturar cuatro fases.
  - **Suelo, líquidos y avisos**: `efMarca` (quemadura), `efSalpicon`, `efCharco` (ácido, fuego…), `efPringue`, `efPonAviso` (alcance de algo que va a estallar), `efMira`, `efCopito`, `efVidaAliado`, `efVelo`, `efSurco`. Humo y polvo siempre con `efBocanada`; hojas que caen con `efHojilla`; notas con `efNota`; pompas con `efPompa`; relojes con `efReloj`.
  - **Estados de los enemigos**: `efElite`, `efDorado`, `efMal` (fuego o veneno), `efLento`, `efFrio`, `efMiedo`, `efSusto`, `efAturde`. Lo que se recoge: `efBotin` y `efMoneda`. Textos del combate: `efTexto`/`efLetra`. Dibujos que se repiten: `efEstHoja(clave, S, fn)` los guarda.
  - **Interfaz modelada**: iconos de `fx-iconos` (`EF_ICONO`, `iconHtml`, `iconPinta`), `Fulgor.icono` (botones de técnicas), `hudCara`/`hudAro`/`hudMedalla`/`hudCartel`, `fichaHtml`, `cuentaHasta`, `mapaMini`/`mapaVivo`, `detalleVivo`, `bestiaryIcon`, gemas `gemaHoja`, gachapón (`gcSala`, `gcCapsula`), portada (`152-portada.js`, no sale con navegadores de prueba salvo `#portada`). En la base, con la vida llena, la tarjeta del jugador se encoge (`body.paseo`). `golpeDe()`/`P.golpe` recuerda quién te derribó. No usar `toDataURL`: falla al abrir el juego con doble clic.
  - **Reino Helado con fotos**: `arte/helado.py` (`hielo N`, `suelo N`, castillos) → `hielo-N.webp`, `suelo-N.webp`, `castillo-N.webp`, y los datos en `arte/datos-helado/`. `dhFotoTick`/`dhGrietas` rompen la foto trozo a trozo; si falta la foto de un reino sale el dibujo de antes.
    - Castillos: 460×400 con el centro en (230, 180) (`CW, CH, KX, KY`; `dhCasMed` en el juego); piezas comunes `chapitel`, `lienzo` y `porton`. Choque: óvalo de 158×102 en `dhSolid`. Derrumbe: `dhCasTrozos`/`dhCasCae`, desde `W.t` 1,2 hasta `DH_CAE`.
    - Suelos: `charcos()` pone lago, arroyos (`RIOS`) y pozas; `hueco()` reserva `SITIOS` para las piezas grandes y `cruces(fn)` monta una pasarela por arroyo. Lo que va sobre el basalto se sube 9 (`resto` en `brasas`).
  - **Personaje y jefes siempre a la vista** (`14-aspecto.js`): `siContorno` (contorno de luz si la horda tapa al personaje) y `hudTapa` (aclara un panel si hay un jefe debajo). `TVA_NO` (`10-enemigos.js`) guarda, por época, dónde no puede salir una puerta temporal.
  - **Iconos de mejora** (`js/05-base.js`): 48 símbolos en `fx-iconos` (`EF_ICONO`, 8 por fila). `iconFor` elige por nombre (`ICON_BY_NAME`) y, si no, por `ICON_REGLAS` (`iconFamilia`). `'f0+crono'` = emblema de la técnica (`f0` habilidad, `f1` C, `f2` ulti) con una chapa (`iconChapa`). Añadir uno: `ic_nombre` en `arte/enseres.py`, `DESDE=n` y su nombre al final de `EF_ICONO`.
  - **Victoria del Reino Helado**: `DHX.ola` (ola que limpia el mapa) y `dhFoco` (cámara). `restos` de cada reino en `arte/helado.py`; `charcos(..., sur=)` aparta los arroyos del sur del castillo.
  - **Tinta y vuelo**: `arte/chorro.py` → hoja del chorro que pinta `efTintero` (con `edad`); `furiaAlto(Q)` y `furiaSombra(c)`, altura y sombra de Desdentao.
  - **Desagüe de la base**: `boca_canal()` en `arte/ciudadela.py`.
  - **Prados de la base**: `prados()` en `arte/ciudadela.py` (colmenas, tocón, hamaca, mesita), sus parches de nieve en `nevada.py`, choques en `cdSolids` y abejas en `cdAbejas` (`134-ciudadela.js`).
  - **Fuera de la muralla**: `arte/extramuros.py` (`objetos()` = lo modelado; `python extramuros.py x.png piezas` → `extramuros-piezas.webp`; `… mascara` → silueta que `nevada.py` lee en `SILUETA=` para no enterrarlo) y `cdExtramuros` en `134-ciudadela.js` (rebaño, cesta de la grúa, pescador, hoguera, molinillos, luces). El muelle, el embarcadero y el mirador sobresalen de la isla: al pegar un trozo ahí hay que unir también el alfa.
  - **Zona de pruebas de la base**: `arte/patio_armas.py` (la llama `ciudadela.py`; guarda y restaura el azar). `ARENA_NEVADA=1` le posa la nieve de Navidad y `SIN_NIEVE=1` se salta la del Reino Helado al renderizar solo ese trozo. Sus obstáculos están en `134-ciudadela.js`.
  - **Interior de naves**: `arte/naval.py` es el mobiliario común de la Estación y la Nave (consolas, butacas, armarios, depósitos, bobinas, generadores, carritos, robots) y `suelovivo` reparte registros, rejas, aceite y roces sin pisar nada que choque (`cabe`). `SIN_REJ` (`estrella.py`) libra de rejillas los rótulos del suelo.
  - **Fin del mundo**: `esfera_rota` y `raja` (`agencia.py`) hacen las fallas de lava del reloj; después de renderizar, `python -B apaga_lava.py foto.png salida.png` baja el brillo para que se lean los enemigos.
  - **Peligros de hielo**: un `hazard` con `hielo: 1` se dibuja como carámbano (`efEstacaHielo`, aviso azul) en vez de meteorito; el daño no cambia. Alcances grandes de luz: `efAroLuz` y `efLinde` (`150-efectos.js`).
  - **Añadido el 27-12-2026 (alfa)**: `arte/faraon.py` (`faraon_talla(st)`, la estatua del Desierto; `coloso.py` es el Gólem del jugador, no confundir), `arte/ribete.py` (labio de nieve del borde de la base: `python ribete.py x.png` y `… pega foto.png ribete.png salida.png`; **si se rehace la foto nevada hay que volver a pegarlo**), `arte/bastones.py` (postes de caramelo de las guirnaldas, `nvPostes` en `161-navidad.js`), `arte/orilla.py` (arena mojada y encaje de espuma de Namek, se aplica sobre la foto ya hecha). En `bosque.py` y `camping.py`, `remate()` es el último paso: lo que se añada ahí no mueve el azar del resto. **Compuesto a mano en los JSON** (repetir si se regeneran): las luces de la charca norte del Pantano y dos copas del Jurásico (1788,2730 → 1746,2744 y 1295,199 → 1350,160). Épocas: `oe_polvo()` en `agencia.py` es el último paso del Oeste (pasarelas, charco, herraduras) y el lago glaciar usa `hielo_lago('glacial', …)`; ojo con dos losas a la misma altura, que salen negras.
  - **Transparencia**: al volver a guardar `ciudadela*.webp`, objetos u hojas `fx-…`, conservar el canal alfa (`Image.open(...).mode == 'RGBA'`); sin él la base se queda sin cielo.
  - **Móvil en vertical**: `hudEst()` (`14-aspecto.js`) recoloca el HUD, también en el Deshielo; los menús, en las reglas `(max-width:760px) and (orientation:portrait)` del final de `estilo.css`. Al tocar un panel, probarlo a 390×844 además de a 844×390.
  - **Final en vertical**: clase y modo `alto` en `161-final.js`; `fePortal` dibuja la salida voluntaria.
  - **Copas de árbol en Blender**: material con `visible_diffuse=False` y mundo con `sampling_method='NONE'`, o dejan manchas de color en el suelo. No superponer piezas a la misma altura (salen negras).
  - `noche` en `FT` es una función. Nada de esto decide daños ni azar del combate: todo sale de `game.t` y `srnd`, para que en línea se vea igual.
  - **Añadido el 23-12-2026 (tarde)**: `efCerco` (borde de zona), `efTintero(g, ox, oy, ang, largo, ancho, al)` (chorro de tinta) y `EF_FOGATA` (fuego del suelo); `efRelamp` pinta primero un cuerpo oscuro de su color para leerse sobre hierba o arena al sol. `foCalor(c)`/`e._fa` (`136-mobs.js`): silueta térmica de los enemigos; `ytFija(Q, x, y)` (`120-cazadores.js`): mira láser, que se dibuja después del filtro térmico.
  - **Reino Helado**: tarjetas de gala con `dhCaras`, `dhDato` y las clases `dh-gala`/`dh-cara`/`dh-dato`; el plano usa la foto del reino; el color de las gotas viaja al HTML en `--dh0`, `--dh1` y `--dh2` (`dhSetWorld`).
  - **Interfaz de móvil**: la munición va abajo a la izquierda y la ficha de la habilidad solo sale cuando cuenta algo que su botón no dice (`abilityTxt`). Los logros se pintan en bronce, plata u oro según sus monedas (menos de 80, menos de 200, el resto). `achToasts` admite `cv` (retrato).
  - **Pegar un recorte en una foto con transparencia** (nave, estación espacial) tiene que conservar el canal alfa: por ahí se ve el espacio. Las piezas cóncavas, con `slab` (triangula) y no en una sola cara, o salen negras.
  - **Añadido el 23-12-2026 (noche)**: `154-huellas.js` (`hl`: huellas en nieve y arena; `HL_DURO` son los suelos sin huella); `ftBombolla` (pompa) y `muCharco` (charco); `cubos.py` guarda `DATA['suelo']` (qué hay en cada casilla) para que los bloques sueltos salgan del material correcto; en `copa` de `FT`, el tercer valor es el factor de radio con el que se aclara; `domTapa` esconde las copas dentro de un dominio. Chorro de fuego: `efBrasa` pasa a bocanadas de `fx-fuego` si hay más de 9 en pantalla. `boTopera` es el gusano bajo tierra. Reino Helado: `dhBorde` (cresta del fin del mundo) y `dhAvisoCol` (color de los avisos).
  - **Añadido el 24-12-2026**:
    - Hojas modeladas nuevas, cada una con su guion en `arte/`: `fx-maquinas` (`efMoto`, `efMaquina`), `fx-dragon` (`geDragon`), `fx-luzdura` (construcciones de luz; `path.art` en `43-forjadora.js`), `fx-redes`, `fx-huesos` (`snBone`), `fx-peces` (`etFish`), `fx-puerta`, `fx-alas` (`efAla(g, x, y, lado, escala, abre, color, alfa, borde)`: ala de plumas de cualquier color), `fx-luna`, `fx-magma`, `fx-torre` (`efTorre`: torre de cómputo y su cañón, que apunta con `gkMira`) y `fx-filos` (`efFilo`: sierra y katana del gesto `slash`).
    - Badeline (ulti de Madeline, `mlBade*`): en el invitado los aliados se recrean en cada instantánea, así que sus datos viajan en campos sin guion bajo (`bt0`, `bx`, `by`). Lo mismo vale para cualquier aliado nuevo.
    - Para añadir un detalle a un mapa ya terminado: función nueva con `seed(n)` propio, la última en `correr`, renderizar solo su caja y pegarla en la foto (así se hicieron `medallon` en `coliseo.py` y `plazuela` en `nieve.py`).
    - Ayudas: `efPlenilunio`, `efTelarana`, `efMagma`, `efYunque`, `efOjo` y `efEspiral` (devuelven un lienzo guardado), `efGuadana`, `efEspumon`, `efMuroLuz`, `efArmario`, `topoSismo`, `kfxBarre`, `avOnda`/`avTono`, `lcHogueras` (suelo en llamas verdes), `hudClaro` (color de un personaje legible sobre los paneles).
    - Orden de `efArco`: `(g, x, y, R, u, col, al, ángulo, arco)`. `efTajo` con barridos muy grandes deja cortes rectos: para girar entero, `efEspiral` u `efOjo`. `efTira` (boca de los rayos) se compone aparte en columnas de píxel entero para que no salga una rejilla.
    - Textos del combate: el daño a enemigos sube y el del jugador baja (`texts[].dn`); los rótulos de una técnica van por encima de `e.y - e.r - 34` o por debajo del enemigo, nunca sobre la cifra.
    - `presaDe(b)` (11-bucle) da el objetivo a las balas teledirigidas; `DHX.libre` es la tregua tras soltarse del jefe del Reino Helado; `z.pz` es el dibujo de cada bloque suelto de Cubos.
    - **En línea**, los objetos `_…` de zonas y jefes no viajan (`pack`): son estado del dibujo de cada pantalla y llegaban sin sus listas.
  - **Segundas habilidades, básicos y en línea (24-12-2026, tarde)**:
    - Hoja `fx-lanza` (`arte/brote.py`; trece piezas de 200 unidades, en el orden de `lanza()`), con `efPieza(g, i, x, y, largo, giro, alfa, sombra)`: guadaña, espada, amanita, yoyó bomba, arco, caja de nitro, mangual, muñeco de nieve (`efMuneco`, aliado con `al.nieve`), shuriken de hielo, peñasco, tableta de chocolate, estandarte (`brPendon` lo ondea a tiras) y escudo de Brigitte. En `brote.py` y `platano.py` están además `fx-seta`, `fx-nata`, `fx-jaula`, `fx-helada` y `fx-quijada`.
    - Efectos de la C con dibujo propio: `efEmpuje`, `efMordisco`, `efEspadazo`, `efCrecida`, `efYoBomba`, `efNitro`, `efDerrape`, `efApagon`, `efInvisible`, `efRobar`, `efRafaga`, `efZona` (`EF_ZONA`, aspecto de una zona por su dueño), `EF_PINTA`, `guPista`, `brLatigo`, `geDragon`. Se lanzan con `rfx({k, x, y, q: P, …})` desde `09-evoluciones.js`.
    - **Los efectos `rfx`/`kfx` viajan al invitado** (`netFx`, `netFxManda`, `guestFx` en `15-online.js`): solo los que nacen en la simulación; los que se crean **al dibujar** (`net.pinta`) no, porque cada pantalla hace los suyos. Un efecto llega si sus campos son números, textos, listas cortas, objetos simples, jugadores o enemigos; con una función, un lienzo o un `Set` dentro no se manda.
    - `efCiclon` y `efEspiral` reciben colores `'r,g,b'`; `efTajo`, `efLuna` y `efArco`, hexadecimales.
  - **Trazos con forma y textos (24-12-2026, rondas 21 y 22)**, todo en `150-efectos.js` salvo lo indicado:
    - **Nada de rayas ni arcos de grosor fijo**: `efPua(g, x0, y0, x1, y1)` sustituye a `moveTo/lineTo/stroke` (usa el `strokeStyle`, `lineWidth` y alfa que haya), `efZarpa` a los arcos y `efCanonazo(g, x, y, a, R, arco, f, col, luz, suelo)` a los conos de aire o de empuje.
    - **Más piezas con forma (24-12-2026, noche)**: `efCurvo(g, x, y, r, a0, a1)` es el arco de pincel (sustituye a `arc` + `stroke`; usa el estilo que haya puesto); `cometa` en `fulgor.js` y `efChispas` pintan chispas con cabeza y cola; `efHaces(g, R, n, 'r,g,b', 'r,g,b', alfa, giro)` son rayos de luz que se deshacen (en vez de cuñas); `efNova` y `efHondo` hacen los estallidos de energía de más de 180 de radio; `efMandala(..., 'estrella', 1)` conserva el detalle en radios pequeños; los cascotes son siempre `efPiedra`. La tarima de Miku son dos hojas iguales (`fx-escenario` apagada y `fx-escenario-luz` encendida) y el juego enseña de cada columna las baldosas que toquen.
    - Proyectiles con cuerpo: `efDardo`, `efCarambano`, `efLamina`, `efCable`, `efSableGira`, `efDiscoLuz`, `efBolaAire`. `b._ef3 = 3` les quita la estela común.
    - Otras piezas: `efSuperestrella`/`efEstrellazo` (Mario), `efSendaHielo` (Sub-Zero), `gtVoiceAir` (esfera de cristal de ChatGPT, `55-chatgpt.js`), hoja `fx-inventos` (`arte/inventos.py`, ocho celdas de 200, dibujada por `drIcon` de `60-doraemon.js`).
    - `esTxt(s)`: todo lo que se escribe en el lienzo pasa por aquí (coma decimal; en móvil «Q» y «Espacio» pasan a «Ulti» y «Habilidad»). En HTML hay que llamarla a mano.
    - `TXC` recoge las cajas de rótulos y bocadillos mientras `TXC.on`; cifras, avisos y copas de árboles los respetan.
    - `ftTelon` (`146-fotos.js`): telón que se abre al entrar en un mapa cuando su foto ya está lista. `cdNocheBaja` (`134-ciudadela.js`): la noche de la base en efectos bajos.
  - **Repaso de cosas que no se veían o no hacían nada (24-12-2026, noche)**:
    - `155-zonas.js` (`zo`): dibujo de las zonas que hacían daño sin verse (`ZO[tipo](g, z, x, y, fin)`; `zoAire` = lo que va por encima de los personajes). Tipo de zona nuevo → ponerle dibujo ahí o en `drawZone`.
    - `SIN_MULTI`/`sinMulti(c)` (`03-mejoras.js`): personajes y skins con disparo propio en los que «Multidisparo» y «Perforación» no harían nada; no se les ofrecen. Personaje nuevo con `shoot` que no lea `P.extraProj` ni `P.pierce` → apuntarlo.
    - `tiroNom(c, n)` (`14-aspecto.js`): cómo se llama lo que dispara cada uno en el panel del arma.
    - `b.bounces`: un proyectil que vuelve a la mano (`boomer`) salta antes a otros tantos enemigos (escudo del Capitán América, disco de Tron con su legendaria).
    - `cdSienta(Q)` (`134-ciudadela.js`): te sientas en los bancos de la base al pararte junto a uno (`CD_BANCOS`).
  - **Sonido por capas (24-12-2026)**: `156-sonido.js` (`au`), sin archivos: cada sonido se calcula en un hilo aparte la primera vez y se guarda en `AU_BUF`.
    - `auTaller()` tiene las piezas (`auN` ruido con barrido, `auO` oscilador, `auM` cuerpo que resuena, `auK` cuerda, `auG` granos) y las recetas `AU_R[nombre] = [segundos, pico, b => {…}]`. Va **entera dentro de la función** porque se manda como texto al hilo: no puede usar nada de fuera salvo `TAU_AU`.
    - `sfx(tipo)` pasa por `auSfx`: `AU_IGUAL` (nombres equivalentes), `AU_PROPIO[id]` (ataque básico de cada personaje) y `AU_MAT[id]` (de qué está hecho su «magic»). Si aún no está calculado suena el clásico.
    - Todo sale por `SFX.out` (compresor y eco del lugar). Conectar ahí cualquier sonido nuevo, nunca a `a.destination`.
    - Ambiente por mapa en `AU_LUGAR` (capas de bucle, sonidos sueltos y tipo de eco). Mapa nuevo → apuntarlo.
    - Ajustes: «Sonido ambiente» (`OPT.amb`) y «Estilo de sonido» (`OPT.snd`: `nuevo` o `clasico`).
  - **El Gólem va por piezas modeladas** (`arte/coloso.py` → `fx-golem`: cuerpo, cabeza y puño; `goPieza`). `sinBola: true` en `HEROES` quita la bola de la cabeza a quien no es redondo. `efHazLuz` es el haz de una linterna. `lbHueco` aparta los rótulos de la base unos de otros y de las esquinas.
  - **Añadido el 24-12-2026 (última tanda)**:
    - Hojas: `fx-quemado` (tierra chamuscada tras una explosión), `fx-mina` (bloques del Minero), `portal-base` y la cola del Acechador. La portada vuela sobre fotos hechas dentro del juego con `arte/portada.js`.
    - Puños: `drawFist` lleva contorno oscuro, guardado una vez por color y tamaño con `efEstHoja`. Mientras dura un golpe de estilo `stretch`, `fnBusy` esconde la mano de la ficha para que no salgan tres. La ulti de Luffy se carga con el brazo desde el hombro.
    - `efTajoFuego` (Tanjiro) nace pequeño y se abre al alejarse; el impacto de los tajos de su C es de fuego (`q._fcC` en `fulgor.js`).
    - `mdCharco` (charco de la jeringa del Médico) y `zoCuenta` (cuenta atrás de la TNT, por encima de los enemigos).
    - `efBocanada` con radio menor de 44 sale con bordes duros: para humo blando, 45 o más.
    - Camping: las canoas y la pata nadan por aguas libres (`CAN` en `146-fotos.js`); si se mueve algo del lago, repasar sus elipses.
  - **Emblemas de las técnicas (24-12-2026)**: cada habilidad, C y ulti tiene su silueta en relieve, también las variantes. `157-emblemas.js` (`EMB[id]` = `[habilidad, C, ulti]`) lo escribe `arte/emblemas.py`; no editarlo a mano.
    - Cambiar o añadir uno: tocar `arte/datos-emblemas.json` (`mapa` y `formas`), luego `node arte/emblemas.js carpeta` y `python arte/emblemas.py carpeta`. Personaje nuevo → añadirlo al `mapa` (si falta, sale el botón sin emblema).
    - Las cartas de mejora que nombran una técnica del personaje llevan su emblema (`iconFor` en `05-base.js`); las demás, el icono de siempre.
  - **La caída (24-12-2026)**: `158-caida.js` (`cae`). El que cae sale despedido, aterriza con polvo y se queda tendido (`caeCuerpo`); si era el último, cámara, color y foco (`caeCamara`, `caeAire`) hasta que entra el panel (`game.deathT` = 2,3 s). Con compañeros: aro con lo que falta para volver, `caeVuelta` al reaparecer, `caeAviso` y `caeEspera` (avisos del invitado). Sale de `Q.dead` y del reloj de pantalla: nada viaja por la red. `render()` pone la transformada con `caeCamara`, no con `setTransform`.
  - **La derrota del jefe (24-12-2026)**: `159-derrota.js` (`jd`). Al faltar el jefe de `enemies` (lo mira `jdCuerpo` cada fotograma, así sirve igual para el invitado) se guarda su dibujo en una hoja (`jdHojas`, con `e._foto` = sin aura), tiembla y se agrieta 0,95 s y revienta en trozos de Voronoi de sí mismo. `jdAgoniza()` retrasa el cartel «¡Jefe derrotado!». Jefe nuevo: basta con que esté en `BO` y `BO_AURA`. Los enemigos normales caen con `jdBajas` (mismo archivo): se entera de quién falta entre fotogramas; si una técnica se traga o deshace al enemigo, poner `e._sinCuerpo = 1` antes de `killEnemy`. En el mismo archivo: `jdRecoge` (recoger objetos y cofre) y `jdNivel` (subir de nivel), que también se disparan solos al ver el cambio. `js/160-llegadas.js`: portal (`lgPortal`, deja ver el mapa de destino), puerta temporal (`lgPuerta`), flecha del borde (`lgFlecha`) y caída del jefe al llegar (`lgJefe`, `lgSuelo`, `lgPolvo`), escudo de placas (`lgEscudo`), curación (`lgCura`, se dispara sola al subir la vida de golpe), máscara de Crash (`mscDraw`) y marca del Verdugo (`vdMarca`). Los números grandes, con `miles(v)`.
  - **Estelas y piezas pequeñas (24-12-2026)**: en `160-llegadas.js`. Estela de un personaje: `lgSilueta(g, o, x, y, a, al, 'r,g,b', id)` con `o: Q` en el `rfx` (usa `bzGhost`, que respeta el aspecto puesto); nada de discos de color. Gotas: `lgGota(g, x, y, s, vx, vy, hex, al)`. Espacio: `lgVacio`. También `lgHierro`, `lgAlma`, `lgPerla`, `lgMerienda`. Relleno de una zona: `cdSoft`, nunca un `arc` de color plano.
  - **Alardes (25-12-2026)**: `js/162-alardes.js` (después de `161-navidad.js`): técnicas con escena propia. Prefijos `tz` (Tron), `cg` (Capitán América), `mh` (Mario; `maCrece` agranda el dibujo con `Q.champT`, que viaja al invitado), `sh` (Shadow: reloj, esmeraldas y cristal), `mmBaja` (robot de Mechamaru) y `ryHadou` (Hadouken).
    - `alCola(g, x, y, r, a, barre, w, col, al)`: estela fina de algo que gira. `alFilo(g, x0, y0, x1, y1, w, col, u, semilla)`: tajo recto. `alGiro`/`AL_ARMA`: vuelta entera con el arma grande de `fx-lanza` unida a su estela (mientras tanto la mano no dibuja la suya).
    - **Copias de carrera**: `lgSilueta` se salta sola las que quedan a menos de 46 del anterior (pegadas parecían un gusano). No quitarlo.
    - Cambiar una pieza de `fx-lanza`: renderizar la hoja con `PIEZA=lanza python -B brote.py salida.png piezas` y pegar solo su celda (260 px en la hoja).
    - En `aiReg`, algunas ayudas (`efOnda`…) dejan `globalAlpha` tocado: ponerlo a 1 antes de seguir.
  - **Ronda 24 (24-12-2026)**: básicos y auras en `160-llegadas.js`: `lgEsfera` (Genkidama en vuelo), `lgSoplo` (Kirby), `lgMente` (Mob), `lgNaipe` (Jimbo), `lgTambor` (Tung Tung), `lgMuro` (barrera de Mob). Portales de Doctor Strange: `hcVentana` pinta dentro el trozo de la foto del mapa del otro lado y `hcAro` es el aro de virutas. Caída: `CAE_ARMA`/`CAE_ENTERO`, `caeMiembros`, `caeCorro` y `o.tend` en `drawHero` (1 = sin manos ni arma, 2 = solo el arma). El botín y el charco del jefe salen con el estallido (`JD_ROMPE`); cualquier retrato de jefe necesita `_foto: true` o lo pilla cayendo del cielo. Laberinto: `genMaze` sin tabiques dobles y `149-muros.js` por pasadas (color, textura, luz).
  - **Laberinto con salas (alfa, 25-12-2026)**: `lbZona(x, y)` en `149-muros.js` (0 pasillo amarillo en cruz, 1 piscina, 2 sótano, 3 oficina, 4 fiesta), centros en `LB_C`. Props `lbplaza` (la pieza grande; la 1 es `low`: los disparos pasan por encima, y el invitado lo deduce en `15-online.js` porque `low` no viaja) y `lbmue`. Dibujos: `arte/laberinto_salas.py salida.png muebles|suelos|plazas`.
  - **Ronda 25 (alfa, 25-12-2026)**: motivo `'B'` de `fulgor.js` = llamas reales (`efLengua`) en el tono del personaje (`tonoLL(col)`); un puño (`punch`) acaba en el alcance real del golpe; `caeAviso` dice «No queda nadie en pie» si no hay quien reviva; arena del Coliseo en `rueda()` de `arte/coliseo.py`.
  - **Caballos (alfa)**: `arte/monturas.py piezas` → `monturas.webp` (época del Oeste, `cab` en `147-epocas.js`, con sus choques en `agencia.py`) y `galope` → `galope.webp` con contorno (`drawCaballo` en `14-aspecto.js`: filas 0/1 al galope, 2/3 parados; Johnny y Gyro). Huella `casco` en `154-huellas.js`.
  - **Charcos del pantano (alfa)**: `MAN` en `arte/pantano.py` decide dónde hay agua somera (se cruza andando); `HL_AGUA` en `154-huellas.js` es la misma mancha en casillas de 32 px para las ondas (`hlCharco`, `hlOnda`). Si se cambia `MAN`, hay que volver a sacar esa cadena. `helecho` vive en `arte/mapa.py`.
  - **Nieve de Navidad (alfa)**: `arte/nevada.py` saca `ciudadela-nieve*.webp` y las copas nevadas de la foto normal de la base; si se rehace la foto de la base, hay que volver a pasarlo. **Suelos claros**: `EF_CLAROS` en `150-efectos.js` dice en qué mapas el tajo lleva base oscura.
  - **Ficha del vestuario (alfa)**: con 1400×860 o más lleva la clase `todas` (sin pestañas); `apre` la aprieta si no cabe.
  - **Navidad en la base (alfa)**: `js/161-navidad.js` (`NV`, `nv`), solo del 8 de diciembre al 6 de enero según la fecha del aparato. Árbol en lugar de `CD_TREES[0]`, regalos, guirnaldas entre farolas y nieve. Dibujos: `arte/navidad.py`. Para verlo en otra fecha: `NV.on = true` en la consola y volver a la base.
  - **Ficha del vestuario**: la pestaña 4 es «Aspecto» (`skStyleHtml`, `gzStyleHtml`, retratos con `aspFicha`). Si el texto no cabe, la ficha se aprieta sola con la clase `apre`.
  - **Textos y HUD (24-12-2026)**: `hudCabe(s, x, y, w)` encoge el texto para que quepa; en móvil `hudPausa(y)` baja el botón de pausa bajo las barras. `tacTx(s)` cambia «clic», «Q» o «C» por los botones de la pantalla en táctil: pasar por ahí cualquier descripción nueva. La ficha del vestuario tiene pestañas (`detPes`, `.abt`/`.abd`): habilidad, segunda, ulti y pasiva.
  - **Cómo se mueve cada uno (alfa, 24-12-2026)**: `VD_ST` y la lista de ids en `131-vida.js` (paso, sereno, pesado, robot, ninja, rayo, pato, bote, saltito, brinco, galope, trote, patina, rueda, flota, vuela). Los pasos van con la distancia recorrida; nadie cambia de tamaño al andar. `vdAlto` separa el cuerpo de su sombra y `vdGiro` lo balancea. Personaje nuevo: apuntarlo en su lista; si no está, anda normal.
  - **Barra de la C**: la pinta `hudBarraC` (14-aspecto.js) para todos (herramientas de Hornet, Paragón y evoluciones). **Emblemas**: siluetas propias en `arte/datos-emblemas.json` con nombre `@…`; tras tocarlo, `node arte/emblemas.js carpeta` y `python arte/emblemas.py carpeta`.
  - **Combos del Deshielo**: cada reino con sus nombres en `DH_CMB_R` (130-deshielo.js); en móvil los avisos van siempre a la izquierda.
    - Las siluetas vienen de game-icons.net (CC BY 3.0): **el crédito de Ajustes y de `LEEME.txt` es obligatorio**, no quitarlo.
    - Los dibuja `Fulgor.icono` (HUD, vestuario, mejoras y botones del móvil); `hudC` pone el de la C en su barra.
  - Los habitantes y objetos son **de diseño propio** (inspirados en el ambiente, no copias de personajes de series).

- **Rondas 29 a 33 (26-12-2026, alfa)**. Lo que hay que saber al añadir cosas:
  - **Mapa abierto nuevo → su linde**: `arte/lindes.py salida.png <tipo>` pinta una baldosa que se repite (800 × 150 unidades) y `FT_LINDE` (`146-fotos.js`) dice cuál lleva cada mapa (Ooo cambia por región); `ftLinde` la dibuja y `updateCam` deja asomar la cámara 64 unidades.
  - **Jefe nuevo → su color** en `EF_CERCO` (muro de aurora, `arte/cerco.py`). **Logro nuevo → su símbolo** (`ACH_SIM`; trofeos en `arte/trofeos.py`, hoja de 6 × 4). **Enemigo nuevo → su oleada** (`BEST_OLA`, pista del bestiario). **Mejora nueva**: `iconPosibles`/`ICON_PJ` eligen el icono, `dobleDe` el nombre del arma.
  - Agua: `arte/salto.py` (`ftSalto`, `ftHervor`), `arte/remolino.py` (`fx-remolino`: dos discos de espuma que giran a distinta velocidad) y `efectos.py` (`espuma`: crestas y franja). La espuma se calcula con `encaje`; no se pinta en la foto del mapa lo que tiene que moverse.
  - Barco: `piel_k`, `tono_k` y `brazo` dan la misma piel a la bestia y a los tentáculos sueltos; `mar_` usa malla de 3,2 (con 6 la espuma salía dentada).
  - Armas: `alHilos` (estela pegada al filo), `HELD_GIRO` y `av` (giro del arma en la mano), `mnPico`/`mnBrazos`/`mnBarre` (pico de Steve), `alYoyos`, `alRato`, `tzCuerpo`, `EF_PORTAL`.
  - Menús: `conMas` avisa de que hay más abajo (lo llama `openPanel`); `hudBarra`; `esTxt` pone la coma decimal y los espacios que no se parten (`ES_UNI`). En móvil no hay barras de C ni de definitiva: van en los botones.
  - `mapa.py` `tienda`: cada paño lleva sus propios vértices para que la raya de la lona salga limpia.
- **Ronda 34 (26-12-2026, alfa)**. Lo que hay que saber al añadir cosas:
  - Katanas: `alKatana(clave, C)` en `js/162-alardes.js` hace la hoja una vez por clave (la mano en el centro, la punta a +x); `fnKatana(L, {id, …})` la usa en las fichas. `AL_ACERO` son los colores del acero corriente. `alCuter()` es la hoja a segmentos.
  - `EF_BFG` es otro color reservado de explosión: `efBooms` se lo pasa a `bfBoom`. No uses `#4ade83` para otra cosa.
  - Desierto, Sanctum y Ooo se empaquetan con `empaquetar.py mapa foto.png 84 .935`; sin ese último número sus claros salen quemados.
  - `PROPIA` (en `js/fulgor.js`) lista los personajes cuya primera habilidad ya tiene efecto propio: Fulgor no les añade el motivo genérico. Al rehacer una, mete ahí su `id`.
  - `EF_PULSO` (`#38bdf9`) es otro color reservado de explosión: la bomba de Tracer. `efSeda` es el cartucho de seda de Spider-Man.
  - El contorno del personaje (`siContorno`) son 15 copias en anillo; más copias cuestan y no se notan.
  - Hojas hechas con numpy, sin Blender, en segundos: `arte/lamina.py` (lámina y flor de hielo) y `arte/esfera.py` (la bola de Wrecking Ball: 12 fases que se repiten cada 120°; la luz la pone el juego encima porque la hoja gira con el rumbo). `arte/manada.py` (los lobos) sí usa Blender.
  - `alRafaga` (puños de Luffy), `aiReg('pk')` (Mob), `aiReg('nm')` (los puntos de Pac-Man) y `aiReg('lb')` (la manada) están en `js/162-alardes.js`. Lo que pintan nunca se sale del alcance real del golpe.
- **Ronda 35 (26-12-2026, alfa)**. Lo que hay que saber al añadir cosas:
  - **Agua**: el material `water()` de `kit.py` tiene fondo, orilla y brisa. Se dibuja con `pool(región, z, water(…), fondo, paso)`; un `slab(…, water())` no se registra. Para rehacer solo el agua de un mapa: `AGUA=<carpeta> python -B <mapa>.py x.png 1.2 28` y luego `python -B pega_agua.py foto.png <carpeta> salida.png`. Un hueco se registra con `hoyo()` **antes** de crear el suelo; si no, la hierba lo tapa y queda un obstáculo invisible (pasó en el Claro).
  - **Base**: la foto (`ciudadela.py`) guarda siempre su canal alfa: sin él el cielo sale negro. `nevada.py` aparta la nieve en montones (`mont`), deja velo (`velo`) y suelo mojado (`moja`).
  - **Tiendas**: `tienda(…, tipo='raya'|'lisa'|'cono'|'cob')`. **Lona o matas en un mapa hecho**: saca las matas de encima con un filtro, sin tocar el azar.
  - **Épocas de la Agencia** (`js/147-epocas.js`): fuera del mapa va el túnel del tiempo (`tunel`). `pedir` recorta de la foto los pedazos del borde: los pegados siguen el suelo en espejo, sin costura, y los demás flotan (`pedazos`). La tumba de Egipto es `eg_foso` en `agencia.py`.
  - **Hojas nuevas** en `arte/`: `balas.py` (`FO_BALA`, proyectil propio de cada jefe), `crateres.py` (`EF_GR`, suelo roto con la luz de cada poder: `efGrietaDe`), `orga.py` (ser cósmico de Gunter), `alas.py` (`efAla`), `planeta.py` (planeta y luna de la Estación), `nube_cubos.py`. En `brote.py`: `PIEZA=lanza|corona|jaula`.
  - **Definitivas y árboles**: `cast(q, 2)` llama a `ftClaro(q)` y las copas de alrededor se apartan mientras dura.
  - **Rayo de los ojos**: `efOjosRayo`. **Espadas del caos**: `chaosCola`, `drawChaosBlade`, `drawChaosSwing`. **Invencible volando**: `ivCuerpo`. **Aang**: `aaBola`. **Gemini**: `gnflash` y `gntrail` (dos estrellas y una trenza).
  - **Cambiar un trozo de un mapa hecho sin mover el resto**: guarda el azar (`RNG.getstate()`, `NR.bit_generator.state`), dibuja lo nuevo con su propio `seed(n)` y restáuralo; o añade el sitio nuevo como último paso de `correr(…)` (así va `labo()` en `nave.py`). Luego se renderiza solo la caja y se pega.
  - **Charcos de la época medieval**: `charcos.py` los compone sobre la foto **sin charcos** y sigue las juntas del empedrado. No lo pases dos veces sobre la misma foto.
  - **Tanques de la Nave**: cada espécimen está en la foto y `148-nave.js` recorta su círculo y lo gira. El cuarto está roto y vacío a propósito.
  - **Arma de mano nueva**: función en `arte/manos.py` al final de `LISTA`, `ESC=2 python -B manos.py x.png piezas`, `manos.py monta x.png` y su nombre en `MANOS` (`js/153-manos.js`). Si el arma cambia de tamaño, cambia también la caja del personaje en `AV_CAJA` (`js/14-aspecto.js`) o el retrato la corta.
  - **Estación**: `vida()` en `arte/estrella.py` es el último paso y tiene una función por sector (`v_hangar`, `v_puente`…). Las torretas de monedas salen de `FT_DATA.estrella.torretas` (`gen()` en `146-fotos.js`): la peana está en la foto y la cabeza la dibuja `drawTurrets`. El anfitrión avisa de las encendidas con `sendTurrets()` y en `propsMsg().tu`. Un mapa modelado que pierda objetos que se usan (torretas, metro, cuadros) hay que devolvérselos en su `gen()`.
  - **Coliseo**: `juegos()` en `arte/coliseo.py` es el último paso (coloso caído, jaula, patio, escorpión, metas). El león y los aprendices los mueve `FT.coliseo.ground`.
  - **Barco**: `faena()` en `arte/barco.py` (dados, hamaca, armero, bandera a medio coser). En cubierta/mar: `enMar(x,y,m)`, `efMar(g,x,y)` y `efChapuz` (`150-efectos.js`): una grieta o cráter que cae al agua es un chapuzón (`fx-chapuz.webp`, `arte/chapuz.py`).
  - **Suelo roto según el material**: `EF_FIRME` (mapa → `tierra`, `tabla`, `chapa` o losas) y hojas `fx-crater-<material>.webp` de `arte/crateres.py` (izquierda, color; derecha, máscara de luz del poder). Vale para todos, también para quien no está en `EF_GR`; solo la telaraña fina (`EF_GR[id][0] === 1`) sigue usando `fx-crateres`.
  - **Explosiones**: con radio > 130, `efGordo(g, E, x, y, u, cal)` (racimo de bolas, luz en el suelo, humo y pavesas), de fuego (`cal`) o teñidas (`efBolaTen(col)` + `efTonos(hex)` → claro, vivo, hondo). También la usa el estallido de los jefes (`159-derrota.js`). `EF_NATA` es la tarta del Chef: sin fuego ni quemadura, con `fx-natap.webp` (`enseres.py … natap`).
  - **Bomba del Champiñón del Lich**: `fx-hongo.webp` (4×4 fotogramas, `arte/hongo.py`, volumen calculado como `fx-fuego`).
  - **Avisos de rayos**: `efCarril` (pasillo con flechas) para lo que hacen los enemigos; `efPunteria` (dos haces que se cierran) para los cráneos de Sans.
  - **Rótulos propios** (`cbTxtPon` de Caballo de Aura, `mpWordPon` de Rigby): los pinta `efTextos`, por encima de las copas. Un rótulo nuevo que se dibuje con `RFX` va ahí.
  - **Caras a la misma altura**: donde dos piezas se pisaban a la misma `z` salía una mancha negra (cruces de lápidas, esquinas de vallas, rejas). Desde el 27-12-2026 `Batch.add` de `kit.py` sube cada pieza una milésima distinta; si aun así tiene que verse una encima de otra, dale su altura. Dos postes en el mismo sitio, uno solo.
  - **Hielo de lago**: `hielo_lago()` en `arte/kit.py` (fondo hondo, fracturas por dentro, burbujas y nieve barrida). Lo usan el lago y el arroyo de la Nieve. **Tanques de la Nave**: `especimenes()` en `arte/nave.py`; `sierpe(P, R, col)` hace cuerpos de grosor variable con color por vértice.
  - **Tiendas** (`tienda(..., tipo=)` en `arte/mapa.py`): `raya`, `lisa`, `cono`, `cob`, `iglu`, `tunel`; las dos últimas, con la boca hacia +x.
  - **Orilla de las épocas** (`147-epocas.js`, `pedir()`): contorno roto único y trozos flotantes; `updateCam` deja asomar 104 px por los cuatro lados.
  - **Emblema propio**: dibuja la silueta en `arte/datos-emblemas.json` (`formas`, caja de 512) y vuelve a pasar `emblemas.js` y `emblemas.py`. La granada es nuestra.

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

### Personajes jugables (138)
Todos tienen ataque, habilidad (clic derecho), ulti (Q), animaciones sincronizadas, mejoras propias y 3
evoluciones (incluida una 2.ª habilidad C) más una mejora legendaria.

- «Inspirado en» es orientativo.
- La rareza decide su probabilidad en el gachapón; «Inicial» son los 3 con los que se empieza.
- La columna Voces indica qué huecos tienen mp3 original: `a` habilidad, `u` ulti, `k`/`kf` carga y disparo del
  Kamehameha.

| Personaje | id | Inspirado en | Rol | Rareza | Habilidad (clic dcho.) | Ulti (Q) | Voces | Notas |
|---|---|---|---|---|---|---|---|---|
| Jonesy | `recluta` | Jonesy (Fortnite) | Daño | Inicial | Barricada | Grieta | — |  |
| Escopetera | `escopetera` |  | Daño | Inicial | Embestida | Aliento de dragón | — |  |
| Mago | `mago` |  | Daño | Inicial | Tormenta arcana | Meteorito | — |  |
| Godzilla | `kaiju` | Godzilla (MonsterVerse / Shin / Minus One / Singular Point / Earth / SpaceGodzilla) | Tanque | Legendario | Rayo atómico | Explosión atómica | — | 6 estilos en el vestuario (`asedio_kaiju_estilo`): MonsterVerse, Shin, −1.0, Última, Earth y Space Godzilla, cada uno con su ataque y su ulti; forma de Shin elegible para probar (`asedio_shin_forma`); sin las mejoras «Cola atómica» ni «Rayo concentrado» |
| Rockera | `rockera` |  | Apoyo | Común | Solo de guitarra | Concierto final | — |  |
| Mono dardero | `mono` | Mono dardero (Bloons TD) | Daño | Común | Triple dardo | Bolas de pinchos | — | Lanza los dardos a mano; los mobs revientan con «¡POP!» como globos; C: piel de plátano; skins: Ninja, Francotirador, Bumerán y Súper mono (`111-monos.js`) |
| Batman | `sombra` | Batman | Daño | Común | Combate fluido | Noche cerrada | — | Rehecho el 11-12-2026 (`124-batman.js`): batarang, combate de los Arkham, C Humo y batgancho, Batwing en la ulti; skin Batman Beyond |
| Cuphead | `tinta` | Cuphead | Daño | Común | Cambiar disparo | Gran final | — |  |
| Sonic | `centella` | Sonic | Daño | Común | Embestida cargada | Tornado | — |  |
| Hollow Knight | `caballerito` | Hollow Knight | Daño | Común | Alma vengativa | Danza de espadas | — |  |
| Hornet | `espina` | Hornet (Hollow Knight: Silksong) | Daño | Común | Trampa de pinchos | Lluvia de agujas | — |  |
| Chef | `chef` |  | Apoyo | Común | Sartenazo | Gran banquete | — |  |
| Linterna Verde | `forjadora` | Linterna Verde | Apoyo | Raro | Crear objeto | Martillo gigante | — |  |
| Invencible | `titan` | Invincible (Mark Grayson) | Daño | Épico | Picado | Puñetazo devastador | — | Ulti: sale volando, eliges dónde caer (Q otra vez para caer ya) y se estrella |
| Olimar | `jardinero` |  | Apoyo | Común | Silbato | Ejército de brotes | — |  |
| Depredador | `cazador` | Depredador | Daño | Común | Red | Modo cacería | — | Diseño propio (`120-cazadores.js`) |
| Alien | `acechador` | Alien | Daño | Común | Sigilo | Sangre ácida | — | Diseño propio (`120-cazadores.js`); C: Aguijón |
| Goku | `guerrero` | Goku | Daño | Épico | Onda de energía | Esfera colosal | guerrero:k guerrero:kf | Voces «kame… hame…» al cargar y «HA» al disparar |
| Deku | `prodigio` | Deku (My Hero Academia) | Daño | Común | Golpe al 100 % | Golpe definitivo | — |  |
| Itadori | `boxeador` | Itadori (Jujutsu Kaisen) | Daño | Raro | Destello oscuro | Forma maldita | boxeador:a | Voz «Kokusen» en el Destello oscuro; la ulti «Forma maldita» es Sukuna (no añadirlo aparte) |
| Link | `explorador` | Link | Daño | Común | Giro de espada | Lluvia de flechas | — | skins: Link (BotW) y Link (TotK) (`115-link.js`) |
| Naruto | `shinobi` | Naruto | Daño | Común | Clones | Esfera de viento | — |  |
| Thor | `tronador` | Thor | Daño | Raro | Rayo del trueno | Tormenta divina | — |  |
| Iron Man | `armadura` | Iron Man | Daño | Raro | Micromisiles | Rayo de energía | — | skins: War Machine y Hulkbuster (`113-armaduras.js`) |
| Luffy | `elastico` | Luffy | Daño | Común | Ráfaga elástica | Puño gigante | — | skins: Gear 2, 3, 4 y 5 (`112-gears.js`) |
| Chainsaw Man | `motosierra` | Denji (Chainsaw Man) | Tanque | Común | Peonza | Frenesí | — |  |
| Scorpion | `cadena` | Scorpion | Daño | Común | Lanza con cadena | Aliento de fuego | cadena:a | C = teletransporte a donde apuntas; voz «Get over here» recortada |
| Escarcha | `escarcha` |  | Daño | Común | Zona helada | Era glacial | — |  |
| Doctor Strange | `hechicero` | Doctor Strange | Apoyo | Común | Portal | Tiempo detenido | — |  |
| Deadpool | `mercenario` | Deadpool | Daño | Común | Cambiar arma | Regeneración | — |  |
| Tracer | `velocista` | Tracer (Overwatch) | Daño | Común | Parpadeo | Rebobinar | — |  |
| Reinhardt | `paladin` | Reinhardt | Tanque | Raro | Escudo de barrera | Golpe sísmico | paladin:u |  |
| Hakari | `tahur` | Hakari (Jujutsu Kaisen) | Daño | Común | Pachinko | Idle Death Gamble | — | Antes era el Tahúr (inventado); las cartas son ahora de Gambito |
| D.Va | `pilota` | D.Va (Overwatch) | Tanque | Raro | Propulsores | Autodestrucción | — | C: Matriz de defensa (se come las balas); a pie: pistola y «Llamar al mecha» |
| Inkling | `mancha` | Inkling (Splatoon) | Daño | Raro | Bucear | Tormenta de pintura | — |  |
| Darth Vader | `tirano` | Darth Vader | Daño | Raro | Espada giratoria | Agarre oscuro | — |  |
| Lobo | `lobo` |  | Daño | Raro | Aullido | Luna llena | — |  |
| Demonio | `demonio` |  | Daño | Raro | Círculo infernal | Infierno | — |  |
| Topo | `topo` |  | Daño | Raro | Excavar | Terremoto | — |  |
| Superman | `paragon` | Superman | Tanque | Épico | Visión térmica | Vuelo supersónico | — |  |
| Spider-Man | `aracnido` | Spider-Man | Daño | Raro | Balanceo | Red gigante | — | skin: Miles Morales (`116-miles.js`) |
| Mob | `psiquico` | Mob | Daño | Raro | Telequinesis | Al 100 % | — |  |
| Reigen | `embaucador` | Reigen (Mob Psycho 100) | Apoyo | Común | Labia | Reigen al 100 % | — |  |
| David Martínez | `cibernetico` | David Martínez (Cyberpunk: Edgerunners) | Daño | Raro | Implante | Sobrecarga | — |  |
| Cíclope | `visor` | Cíclope (X-Men) | Daño | Raro | Rebote óptico | Ráfaga total | — |  |
| Tung Tung Tung Sahur | `triplet` | Tung Tung Tung Sahur | Daño | Común | Tambor | ¡Despierta! | — |  |
| Rick | `cientifico` |  | Daño | Raro | Portal | Dimensión verde | — |  |
| Mega Man | `voltio` | Mega Man | Daño | Raro | Hoja metálica | Megacarga | — |  |
| Giro | `giro` |  | Daño | Raro | Órbita | Rotación infinita | — |  |
| Mario | `saltarin` | Mario | Daño | Raro | Salto aplastante | Superestrella | saltarin:a | Voz «Yahoo» al saltar |
| Kirby | `gloton` | Kirby | Daño | Raro | Aspirar | Gran banquete | — |  |
| Samus | `cazadora` | Samus (Metroid) | Daño | Raro | Esfera | Lluvia de misiles | — |  |
| Reaper | `segador` | Reaper | Daño | Épico | Siega | Cosecha | segador:u |  |
| Jotaro | `anima` | Jotaro (JoJo) | Daño | Épico | Ráfaga | Tiempo parado | — |  |
| Gojo | `infinito` | Gojo | Daño | Épico | Azul | Vacío sin límites | infinito:u | Voz «Ryōiki tenkai» en la ulti |
| Tanjiro | `respiro` | Tanjiro | Daño | Raro | Danza del agua | Dragón de agua | — |  |
| Eren | `capitan` | Eren | Daño | Raro | Ganchos | Titán de ataque | — |  |
| Doom Slayer | `verdugo` | Doom Slayer (DOOM) | Daño | Épico | Motosierra | Furia | — |  |
| Sans | `huesos` | Sans | Daño | Raro | Huesos del suelo | Mal rato | — | C: Cañón calavera = una Gaster Blaster que carga 0,28 s y dispara |
| Ryu | `karateka` | Ryu | Daño | Raro | Técnicas | Onda definitiva | karateka:a | Voz «Hadouken» solo al lanzar la bola |
| Steve | `minero` | Steve (Minecraft) | Daño | Raro | Construir | Fortaleza y TNT | — |  |
| Gurren Lagann | `taladro` | Gurren Lagann (Tengen Toppa Gurren Lagann) | Daño | Épico | Perforación | Giga Drill Break | — | Ficha del robot Gurren Lagann; el poder espiral se ve como un aura verde que crece |
| Shadow | `caos` | Shadow (Sonic) | Daño | Raro | Control del caos | Explosión del caos | — |  |
| Pac-Man | `come` | Pac-Man | Daño | Raro | Ñam ñam | Superpastilla | — |  |
| Crash | `remolino` | Crash | Daño | Raro | Caja de TNT | Supertornado | — |  |
| Kratos | `espartano` | Kratos | Tanque | Épico | Lanzar / llamar el hacha | Furia espartana | — |  |
| Aoi Todo | `hermano` | Aoi Todo (Jujutsu Kaisen) | Daño | Épico | Palmada (Boogie Woogie) | Mejor amigo | — | En la ulti aparece su hermano imaginario (Itadori) |
| Cazafantasmas | `cazaespectros` | Cazafantasmas | Apoyo | Raro | Trampa | Cruzar los rayos | — |  |
| Gigante de Hierro | `coloso` | Gigante de Hierro | Tanque | Legendario | Pisotón | Máquina de guerra | — |  |
| Bugs Bunny | `conejo` | Bugs Bunny | Daño | Raro | Túnel | Lluvia de yunques | — |  |
| Finn | `aventurero` | Finn | Daño | Raro | Salto heroico | Espada de hierba | — |  |
| Jake | `perrito` | Jake | Daño | Raro | Brazo largo | Perro gigante | — |  |
| Steven | `gema` |  | Apoyo | Raro | Burbuja | Burbuja gigante | — |  |
| Mordecai | `arrendajo` | Mordecai (Historias Corrientes) | Daño | Raro | Carrito de golf | ¡Ooooh! | — |  |
| Rigby | `mapache` | Rigby (Historias Corrientes) | Daño | Raro | Puñetazo de la muerte | El Poder | — | Ulti del episodio «The Power»: toca el teclado mágico y cada nota hace desaparecer a los 3 mobs más cercanos |
| Ben 10 | `omni` | Ben 10 | Daño | Legendario | Transformarse | Alien X | — | Cambia de alien; ulti Alien X |
| Lobezno | `garras` | Lobezno | Tanque | Épico | Embestida | Frenesí | — |  |
| Rayo McQueen | `rayo` | Rayo McQueen | Daño | Raro | Turbo | Velocidad de campeón | — |  |
| Bob Esponja | `esponja` | Bob Esponja | Daño | Raro | ¡Kárate! | Pompas gigantes | — |  |
| Hulk | `verde` | Hulk | Tanque | Legendario | Gran salto | Aplauso de trueno | — |  |
| Desdentao | `furia` | Desdentao | Daño | Épico | Vuelo | Picado nocturno | — |  |
| Lord Verity | `sonrisa` | Lord Verity (Horror Skunx) | Daño | Épico | Súbditos | Forma verdadera | — |  |
| The Aura Farmer | `aura` | The Aura Farmer (Horror Skunx) | Daño | Épico | Pose épica | Aura infinita | — |  |
| Johnny Joestar | `tusk` | Johnny (Tusk) | Daño | Legendario | Ráfaga de uñas / Agujero | Rotación dorada / infinita | — |  |
| Gyro Zeppeli | `gyro` | Gyro | Daño | Épico | Ondas de rotación | Ball Breaker | — |  |
| Speed Blaster | `blaster` | Speed Blaster | Daño | Legendario | Blitz | Overdrive | — |  |
| Naoya | `proyector` | Naoya (Jujutsu Kaisen) | Daño | Legendario | Proyección | Palacio de los fotogramas | — | Dominio y fotogramas con clic derecho mantenido |
| Impostor | `impostor` | Among Us | Daño | Raro | Rejillas | Sabotaje | — |  |
| Isaac | `isaac` | Isaac | Daño | Raro | Bomba | ¡Mamá! | — |  |
| Thanos | `thanos` | Thanos | Tanque | Legendario | Poder de la gema | Chasquido | — | Recoge gemas repartidas por los mapas |
| Mercy | `angel` | Mercy | Apoyo | Épico | Ángel de la guarda | Valquiria | angel:u |  |
| Médico | `medico` | Médico (TF2) | Apoyo | Épico | Sierra de huesos | Supercarga | — |  |
| Ingeniero | `ingeniero` | Ingeniero (TF2) | Apoyo | Épico | Construir | Mini-centinelas | — |  |
| Lúcio | `ritmo` | Lúcio (Overwatch) | Apoyo | Épico | Cambiar canción | ¡Barrera de sonido! | ritmo:u |  |
| Brigitte | `escudera` | Brigitte (Overwatch) | Apoyo | Épico | Golpe de escudo | ¡Reagrupaos! | — |  |
| Wrecking Ball | `bola` | Hammond | Tanque | Legendario | Rodar | Campo de minas | — |  |
| Capitán América | `estrella` | Capitán América | Tanque | Legendario | Lanzar escudo | ¡Vengadores, unidos! | estrella:u | Voz «Avengers… assemble!» (Marvel Rivals) |
| Gólem | `golem` | Gólem (Clash Royale) | Tanque | Épico | Pisotón | Muerte del gólem | — |  |
| Mechagodzilla | `mechakaiju` |  | Tanque | Legendario | Escudo hexagonal | Rayo de plasma | — | la normal es el Mechagodzilla de 1974; skin Mechagodzilla MonsterVerse (`109-mecha.js`) |
| Sub-Zero | `glacial` | Sub-Zero | Daño | Épico | Clon de hielo | Ventisca | — |  |
| Subaru | `subaru` | Subaru | Daño | Épico | Regreso por muerte | Shamak | — |  |
| Chihiro | `enten` |  | Daño | Legendario | Enten: Pez dorado | Enten: Espejo carmesí | — |  |
| Claude | `claude` | Claude | Apoyo | Épico | Usar herramientas | Pensamiento extendido | — |  |
| ChatGPT | `chatgpt` | ChatGPT | Daño | Épico | Alucinación | Modo voz | — |  |
| Grok | `grok` | Grok (xAI) | Daño | Épico | Publicación viral | Superordenador Colossus | — | C: Respuesta sarcástica (aturde a los de delante) |
| Gemini | `gemini` | Gemini (Google) | Daño | Épico | Destello | Constelación de Géminis | — | C: Nano Banana (plátano que estalla en píxeles) |
| Copilot | `copilot` | Microsoft Copilot | Apoyo | Épico | Autocompletar | Piloto automático | — | C: Clippy (cura y lanza clips 10 s) |
| Perplexity | `perplexity` | Perplexity | Daño | Épico | Buscar fuentes | Investigación a fondo | — | C: Pregunta de seguimiento (3 citas que rebotan) |
| Meta AI | `metaai` | Meta AI | Apoyo | Épico | Lluvia de «me gusta» | Metaverso | — | C: Gafas inteligentes (foto con flash que aturde) |
| Duo | `duo` | Duolingo | Daño | Raro | ¡Es hora de tu lección! | Duo furioso | — |  |
| Vegeta | `vegeta` | Vegeta | Daño | Legendario | Big Bang Attack | Final Flash | vegeta:a vegeta:u | Voces Big Bang Attack y Final Flash |
| Mechamaru | `mecamaru` | Mechamaru | Apoyo | Legendario | Llamar robot | Modo absoluto | — |  |
| Broly | `broly` | Broly (Dragon Ball Super: Broly) | Tanque | Legendario | Embestida | Súper saiyan legendario | — |  |
| Jimbo | `balatro` | Balatro | Daño | Épico | Jugar mano | Escalera real | — |  |
| Madeline | `madeline` | Madeline (Celeste) | Daño | Raro | Impulso | Badeline | — |  |
| Hatsune Miku | `miku` | Hatsune Miku | Apoyo | Épico | Puerro giratorio | Concierto holográfico | — |  |
| Peacemaker | `peacemaker` | Peacemaker | Daño | Épico | Sonic Boom | Eagly | — | El casco avisa «ACTIVATE SONIC BOOM»; C: Sonic Boom a toda potencia en todas direcciones (antes era un láser) |
| Kai | `kai` | Kai | Daño | Raro | Estela de fuego | Spinjitzu de fuego | — |  |
| Cole | `cole` | Cole | Tanque | Raro | Terremoto | Spinjitzu de tierra | — |  |
| Jay | `jay` | Jay | Daño | Raro | Nunchakus del rayo | Spinjitzu del rayo | — |  |
| Zane | `zane` | Zane | Daño | Raro | Lluvia de shurikens | Spinjitzu de hielo | — |  |
| Rey Hielo | `reyhielo` | Rey Hielo | Daño | Épico | Prisión de hielo | Tormenta de Rabia Helada | — | **Referencia de calidad** (ver NOTAS-REY-HIELO.md): pasiva «Frío acumulado» y ulti rehecha |
| Gunter | `gunter` | Gunter | Daño | Raro | Huevo | ORGALORG | — | Ulti ORGALORG redibujado (volumen, cuernos, aura cósmica) |
| El Lich | `lich` | El Lich | Daño | Legendario | Pozo de poder | La Bomba del Champiñón | — | Pozo = suelo en llamas verdes; C = «Caed» (los de alrededor caen de rodillas); ulti = la bomba de la que salió, con hongo de caras |
| Tron | `tron` | Tron | Daño | Épico | Desresolución | Moto de luz | — | Ulti: moto que va sola hacia el ratón, sin ataque básico, pared de luz continua |
| Dio | `dio` | Dio | Daño | Legendario | Cuchillos | ¡ZA WARUDO! | — |  |
| Doraemon | `doraemon` | Doraemon | Apoyo | Legendario | Puerta mágica | Bolsillo mágico | — | Básico: cañón de aire; C: Gorrocóptero (vuela 2 s sin que le toquen) |
| Josuke | `josuke` | Josuke Higashikata (JoJo parte 4) | Daño | Épico | ¡DORARARA! | Restaurar | — | Pega su stand, Crazy Diamond; C: Bala restaurada; pasiva: cura al compañero más cercano, nunca a sí mismo |
| Aang | `aang` | Aang (Avatar: la leyenda de Aang) | Apoyo | Legendario | Cambiar de elemento | Estado Avatar | — | Dispara el elemento activo (aire → agua → tierra → fuego); el agua cura al equipo; C: Patinete de aire |
| Frieren | `frieren` | Frieren (Frieren: más allá del final del viaje) | Apoyo | Épico | Magia defensiva | Campo de flores | — | Básico: Zoltraak (atraviesa); C: Zoltraak concentrado (rayo en línea); la ulti cura, frena y dispara desde el borde |
| Gambito | `gambito` | Gambito (Marvel, X-Men) | Daño | Épico | Bastón cinético | Royal Flush | — | Cartas cinéticas que estallan; C: Baraja cargada |
| Shang-Chi | `shangchi` | Shang-Chi (Marvel) | Daño | Épico | Látigo de anillos | Los Diez Anillos | — | Lanza los anillos y vuelven al brazo; C: Barrera de anillos |
| Genji | `genji` | Genji (Overwatch) | Daño | Épico | Desviar | Hoja de dragón | — | Ráfagas de 3 shurikens; C: Golpe veloz (se recarga si mata) |
| Joker | `joker` | Joker (Persona 5) | Daño | Legendario | ¡Persona!: Eiha | Ataque total | — | Su Persona es Arsène; combo de cuchillo con remate de pistola; C: Emboscada (gancho) |
| Doctor Doom | `doom` | Doctor Doom (Marvel) | Daño | Legendario | Campo de fuerza | Hechicero supremo | — | Rayos místicos con los guanteletes; C: Misiles de la armadura |
| MrBeast | `mrbeast` | MrBeast | Daño | Épico | Último en salir del círculo | Regalo de un millón | — | Lanza fajos de billetes; C: Feastables (cura) |
| Bakugo | `bakugo` | Bakugo (My Hero Academia) | Daño | Épico | AP Shot | Howitzer Impact | — | Explosiones de las palmas; C: Granada aturdidora |
| Piccolo | `piccolo` | Piccolo (Dragon Ball) | Daño | Épico | Makankosappo | Hellzone Grenade | — | Ráfagas de ki; C: Brazo elástico |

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
- **Skins (10-12-2026)**: no son solo de aspecto, cambian el personaje entero como los estilos de Godzilla (ficha, ataque,
  habilidad, C, ulti, mejoras, evoluciones y legendaria), con el mismo daño por segundo que el personaje base. Se eligen
  en el vestuario y no se compran (de momento no están en el gachapón). Hay en Mecha-Kaiju, Kaiju, Mono, Elástico,
  Armadura, Explorador, Arácnido y Batman.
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
- Lich: el pozo es suelo en llamas verdes; aspecto como en la serie (capucha verde, cuernos de carnero), C «Caed» y
  ulti la Bomba del Champiñón.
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

---

## Reglas de calidad visual del juego

> Pedido por el usuario el 17-11-2026. La ulti del Rey Hielo («Tormenta de Rabia Helada») es el **LISTÓN DE
> REFERENCIA**: el nivel mínimo de calidad para TODO el juego (personajes, mobs, base, interfaz, menús, sonidos…).
> Referencia: `NOTAS-REY-HIELO.md` y `referencia/ulti_rey_hielo.gif` (78 fotogramas a 150 ms) y
> `referencia/ulti_rey_hielo_momentos.png`. El avance se lleva en `PROGRESO.md`.

### Cómo vamos a trabajar (modo ahorro, cambiado por el usuario el 18-11-2026)
El modo con muchos subagentes en paralelo y revisor automático **gastaba el límite de 5 horas del plan Pro en una
hora**. Se sustituye por este modo, con la **misma exigencia de calidad**:

1. **Sin subagentes.** Se trabaja en la sesión principal, **una cosa cada vez** (un personaje o un sistema), con
   **Opus**.
2. **El usuario elige** qué toca. Antes de empezar, se le dice qué se va a mejorar y un coste aproximado (un personaje
   completo ≈ 20-30 % de la ventana de 5 h).
3. **El usuario es el revisor.** Al terminar se le enseñan los GIFs y las hojas de momentos clave, y él aprueba o
   pide cambios. Ya no hay subagente revisor.
4. Para gastar poco: leer solo el código del personaje o sistema en cuestión; juzgar con **hojas de contacto
   pequeñas y recortes con zoom** (las imágenes grandes son lo más caro); no rehacer el inventario completo
   (`progreso/inventario/` queda como referencia parcial).
5. Al terminar cada cosa: actualizar `PROGRESO.md`, **un commit solo de eso**, subirlo y avisar al usuario para que
   haga **/clear** antes de la siguiente (una conversación larga encarece cada mensaje).
6. Todo tiene que poder retomarse leyendo `CLAUDE.md`, `NOTAS-REY-HIELO.md` y `PROGRESO.md`.

### Principio básico: desglose completo
Cada apartado tiene subapartados, y cada subapartado puede tener los suyos. Bajar siempre hasta el último nivel y
hacer que **cada** subapartado llegue al nivel, no solo el apartado en general. Ejemplos:
- Un personaje → ataque normal, habilidad principal, habilidad secundaria, ulti, pasiva y estados que aplica.
  - Cada habilidad → inicio (cómo se lanza), el proyectil o efecto en sí, el impacto, la reacción del enemigo y el
    final (cómo desaparece).
- Los mobs → cada tipo de mob → aparecer, moverse, atacar, recibir daño, morir y cada estado (congelado,
  quemado…).
- La base → cada zona → en reposo, al acercarte, al usarla y la transición al salir.
- La interfaz → cada menú, ventana, botón, barra y texto → aparecer, reaccionar al ratón o al toque, pulsarlo y
  desaparecer.

Son solo ejemplos: se aplica a cualquier cosa del juego que tenga partes. Si un apartado está muy bien pero uno de
sus subapartados está flojo, el apartado **no** está terminado.

### Orden de trabajo (138 personajes)
1. Primero, los **sistemas compartidos** que usan muchos personajes: impactos, estados (congelar, quemar,
   ralentizar…), reacción de los mobs al recibir daño, partículas, proyectiles y temblor de pantalla. Cada sistema
   compartido cuenta como un apartado.
2. Después, los **personajes uno a uno**: los de rareza más alta primero y, dentro de cada rareza, los que tengan
   peor nota en el inventario.
3. Al final, **el resto del juego** (base, mobs, interfaz, menús…). Las cosas pequeñas y parecidas entre sí (por
   ejemplo, todos los botones de un mismo menú) pueden ir juntas en un apartado, pero tienen que llegar igualmente
   al nivel.

Cada personaje es un apartado completo, con todas sus habilidades al nivel. **No juntar varios personajes en un
mismo apartado** para ir más rápido.

### La regla de calidad
No se puede dar un apartado por terminado hasta que todos sus subapartados lleguen al nivel:
1. **Mínimo 3 rondas de mejora.** En cada ronda: ejecutar el juego, usar todo lo que se esté mejorando y grabar
   GIFs o secuencias de fotogramas seguidos (una captura suelta no enseña el movimiento). No juzgar mirando el
   código: mirar cómo se ve de verdad.
2. Poner el GIF de lo que se mejora **al lado del GIF de referencia del Rey Hielo** y compararlos con sinceridad.
3. Puntuar cada subapartado del 1 al 10. Para cada nota, escribir:
   - por qué se le da esa nota;
   - **como mínimo 2 puntos débiles** que todavía tenga, AUNQUE la nota sea un 9 o un 10. Si no se encuentra
     ninguno, es que no se ha mirado bien.
4. Qué significa cada nota:
   - **9-10**: al nivel de la ulti del Rey Hielo o por encima. Varias capas de efectos, movimiento fluido, se siente
     potente y un jugador lo grabaría para enseñarlo.
   - **7-8**: bien hecho, pero un jugador lo vería «normal». **NO vale.**
   - **6 o menos**: plano, cutre, de prototipo, o tapa la acción.
5. Mejorar todo lo que esté por debajo de 9. Si después de 3 rondas algo sigue por debajo, seguir haciendo rondas.
   Hacer las 3 rondas no da permiso para terminar: lo que da permiso es que **todo** tenga un 9 o más.
6. El revisor es el usuario: se le enseñan los GIFs al terminar.
7. Ser muy crítico con uno mismo. Ponerse notas altas para acabar antes es lo peor que se puede hacer: el usuario
   prefiere que se tarde más a que se entregue algo mediocre.

### Comprobación final de cada apartado (escribirla siempre)
- ¿Se ha desglosado el apartado en TODOS sus subapartados, hasta el último nivel? (sí/no)
- ¿Se han hecho como mínimo 3 rondas con GIFs reales en todas? (sí/no)
- ¿Todos los subapartados tienen un 9 o más, y el usuario lo ha aprobado? (sí/no)
- ¿Se ha comparado cada cosa al lado del GIF de referencia del Rey Hielo? (sí/no)
- ¿Los efectos dejan ver bien a los mobs, al jugador y la interfaz? (sí/no)
- ¿Lo que se ve coincide con la zona real donde hace daño? (sí/no)
- ¿Va fluido en el caso más exigente (varios jugadores y muchos mobs a la vez) y en pantalla de móvil? (sí/no)
- ¿Sigue funcionando todo lo demás, incluida la ulti del Rey Hielo tal como estaba? (sí/no)

Si alguna respuesta es «no», el apartado **no** está terminado: hay que volver a hacer rondas.

### Paso 1 — Inventario en forma de árbol
El inventario (en `PROGRESO.md`) es un árbol: cada apartado con todos sus subapartados, hasta el último nivel.
Incluye como mínimo:
- Los sistemas compartidos (impactos, estados, reacción de mobs, partículas, proyectiles, temblor de pantalla…).
- Cada personaje jugable con todo lo que tiene (ataque normal, habilidad principal, habilidad secundaria, ulti,
  pasiva, estados y cualquier otra mecánica con efecto visual), cada cosa desglosada en sus partes.
- Todo lo demás: movimiento del personaje, recibir daño, morir, reaparecer, subir de nivel, recoger cosas, cada
  tipo de mob, la base y cada una de sus zonas, menús, ventanas, botones, barras de vida, textos en pantalla,
  transiciones entre pantallas y los sonidos de cada cosa.
- Al lado de cada subapartado, una nota del 1 al 10 de cómo está ahora, comparada con la ulti del Rey Hielo.

Los apartados se ordenan según el orden de trabajo de arriba.

### Personajes
- Cada personaje tiene su propia identidad. Usar la columna «Inspirado en» de la tabla de personajes: investigar los
  poderes y la personalidad de ese personaje y hacer que todo sea lo más fiel posible, igual que se hizo con el Rey
  Hielo y el episodio «Princess Potluck».
- **Prohibido reciclar los efectos del Rey Hielo cambiándoles el color.** Cada personaje se ve y se siente distinto.
- Las habilidades de un mismo personaje son distintas entre sí, pero con un estilo común que deje claro que son del
  mismo personaje.
- **No cambiar daños, tiempos de recarga ni el equilibrio del juego.** Si algo debería cambiar, se apunta en
  `PROGRESO.md` como propuesta y no se toca.
- El Rey Hielo también entra: revisar todos sus subapartados (ataque normal, habilidad principal, habilidad
  secundaria, pasiva…) para que estén al nivel de su ulti. **Su ulti NO se toca: es la referencia.**

**Lista de calidad de personajes** (puntuar cada subapartado por separado):
- **Ataque normal**: tiene fuerza, se nota cuándo golpea y es agradable de usar mil veces sin cansar ni saturar la
  pantalla.
- **Habilidad principal**: espectacular, con varias capas de efectos (luz, partículas, ondas, trozos, temblor de
  pantalla si toca), con inicio, desarrollo y final.
- **Habilidad secundaria**: igual de cuidada que la principal, con su propia personalidad.
- **Ulti**: el momento «wow» del personaje, igual de impresionante que la tormenta del Rey Hielo pero a su manera.
- **Pasiva**: se entiende a simple vista y tiene su efecto visual propio.
- **Impactos**: cada golpe se siente, con destello, partículas y reacción del enemigo.
- **Estados**: se ven claros, con animación de entrada, mientras duran y de salida (como el cubo que se agrieta y
  estalla).
- **Legibilidad**: por espectacular que sea, en todo momento se ve dónde están los mobs, el jugador y la interfaz,
  y se entiende dónde hace daño.
- **Personalidad**: se reconoce al personaje y tiene gracia.
- **Efecto «wow»**: ¿un jugador se quedaría impresionado viéndolo por primera vez?
- **Rendimiento**: fluido en el caso más exigente.

**Lista de calidad de sistemas compartidos y resto del juego:**
- **Fluidez**: nada aparece ni desaparece de golpe; todo entra y sale con su animación.
- **Respuesta**: cada acción del jugador tiene una reacción visual clara y satisfactoria.
- **Vida**: la base, los portales, los mobs y los menús se sienten vivos, con detalles en movimiento, pero sin
  molestar ni distraer.
- **Coherencia**: todo el juego parece hecho por el mismo equipo, con un estilo unificado.
- **Legibilidad, efecto «wow» y rendimiento**, igual que en los personajes.

### Revisión final de todo el juego
Cuando todo esté hecho, se juega una partida completa con cada personaje y repasar
el árbol entero otra vez, subapartado por subapartado. Se arregla cualquier cosa que se haya quedado por debajo del
nivel, que desentone con el resto o que se haya roto por el camino, con el mismo método.

### Reglas generales
- **Un commit separado por apartado**, para poder deshacer uno sin perder los demás.
- **Rendimiento**: como el entorno no tiene tarjeta gráfica, medir cuánto sube el tiempo por fotograma con los
  efectos respecto al juego sin ellos (método de `NOTAS-REY-HIELO.md`, punto 4). Nada puede subirlo más que la ulti
  del Rey Hielo. Probar también el peor caso: varios jugadores usando ultis a la vez con muchos mobs. Todo tiene que
  respetar el ajuste de efectos en «bajo».
- Probar cada apartado también con una ventana del tamaño de un móvil.
- `PROGRESO.md` se actualiza al terminar cada apartado: el árbol, qué está hecho, las notas finales (propias y del
  revisor), las rutas de los GIFs, las propuestas de equilibrio y qué falta.
- No bajar el nivel conforme se avanza. Si en algún momento no se puede mantener, parar y avisar al usuario en vez
  de hacerlo peor.

### Al terminar todo el juego
Enseñar al usuario el árbol completo con la nota inicial y la nota final de cada subapartado, las propuestas de
equilibrio apuntadas y lo que no se haya podido dejar en 9, explicado con sinceridad.
