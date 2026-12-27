# Notas del Rey Hielo: ulti «Tormenta de Rabia Helada» y pasiva «Frío acumulado»

> **Aviso (27-12-2026).** Este documento solo sirve como nota técnica del código del Rey Hielo. **Ya no es el nivel de
> calidad del juego**: sus animaciones son anteriores al trabajo en Blender. El listón vigente de la alfa está en
> `alfa/CLAUDE.md`.

Explica cómo está hecho el personaje y su motor de efectos de hielo.

- Código: `js/22-reyhielo.js` (todo lo del Rey Hielo y el motor de efectos de hielo).
- Resultado final en movimiento: [`referencia/ulti_rey_hielo.gif`](referencia/ulti_rey_hielo.gif)
  y los 12 momentos clave en [`referencia/ulti_rey_hielo_momentos.png`](referencia/ulti_rey_hielo_momentos.png).
- Inspiración pedida por el usuario: el Rey Hielo de *Hora de Aventuras* en el episodio «Princess Potluck»,
  cuando se enfada porque no le invitan a la fiesta. Un viejo mago gruñón que monta una tormenta enorme porque
  está ofendido: poderoso, pero con gracia.

---

## 1. Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Todo el módulo (motor de efectos, pasiva, cubo, ulti) | `js/22-reyhielo.js` (se carga después de `20-gacha.js` en `index.html`) |
| Datos del personaje (descripción, `passive`, nombre de la ulti) | `js/02-personajes.js`, entrada `reyhielo` |
| La ulti la lanza | `js/07-ultis.js` → `if (id === 'reyhielo') { castIceRage(); return; }` |
| Cada golpe normal suma 1 carga | `js/10-enemigos.js`, `onHit()` → `if (P.c.id === 'reyhielo') addFrost(e, 1);` |
| Al morir congelado, el cubo revienta | `js/10-enemigos.js`, `killEnemy()` → `cubeShatter(...)` |
| Lógica de la tormenta cada fotograma (solo anfitrión) | `js/11-bucle.js`, bucle de zonas → `if (z.type === 'ragestorm') rageStormUpdate(z, dt);` |
| El cubo se rompe al acabar la congelación | `js/11-bucle.js`, `enemyStep()` → `if (e.frozen <= 0) iceShatter(e)` y `fcoldTick()` |
| Los mobs con cargas van más lentos | `js/11-bucle.js`, velocidad del enemigo `* fcoldSpeed(e)` |
| Dibujo de cargas y cubo sobre cada mob (también los muñecos) | `js/13-mapas.js`, `drawEnemy()` → `drawFcold()` e `iceCubeVisual()` |
| Suelo de la tormenta | `js/13-mapas.js`, `drawZone()` → `if (z.type === 'ragestorm') drawRageGround(...)` |
| Capas por encima de los personajes | `js/14-aspecto.js`, `render()` → `drawIceFxGround()` (tras las zonas) y `drawIceFxAir()` + `drawRageSky()` (al final) |
| La ficha del Rey Hielo enfadada / volando | `js/14-aspecto.js`, `drawPlayer()` → `iceRageLook()`, `drawIceKingRageUnder()`, `drawIceKingRageOver()` |
| Texto de la barra del HUD | `js/14-aspecto.js`, buscar `c.id === 'reyhielo'` en la barra de personaje |
| Sincronía online de las cargas | `js/15-online.js`, `enemyDyn()` (bit `2048` + valor de `e.fcold`) |
| Mejoras del personaje (`chillMult`, `stormLong`, Simon) | `js/03-mejoras.js` |

### Orden de capas al dibujar (de abajo arriba)
1. Suelo del mapa.
2. `drawRageGround`: oscuridad fría bajo la tormenta, escarcha acumulada y sombras del granizo.
3. `drawIceFxGround`: sombras de los trozos que vuelan, ondas en el suelo, cristales clavados, bolitas de granizo y polvo de hielo.
4. Mobs (con sus cargas y su cubo) y jugadores (con la sombra separada cuando el Rey Hielo «vuela»).
5. `drawRageSky`, en este orden: nieve con viento → la nube → relámpagos dentro de la nube → **granizo cayendo y efectos en el aire, por encima de la nube** → rayos → destello de pantalla.

Que los impactos, trozos y granizo vayan **por encima de la nube** es deliberado: si van debajo, la nube los tapa
y la ulti pierde toda la fuerza. Ese fue uno de los errores de la primera versión.

---

## 2. Cómo funciona cada parte

### 2.1 Motor de efectos de hielo (`IFX`)
- Lista `IFX` de objetos sencillos `{ k, x, y, t, life, ... }` con tope (`IFX_MAX = 380`; 160 con efectos «bajo»).
  Si se llena, se descarta el más viejo.
- **Solo es visual.** Se actualiza en `ifxTick()`, que se llama desde `drawIceFxGround()` con la diferencia de
  `game.t`, así que corre igual en el anfitrión y en los invitados del online. Nunca hace daño.
- Tipos (`k`):
  - `shard`: trozo de hielo con **altura `z`**, gravedad, giro y un rebote. Se dibuja en `(x, y - z)` y su sombra
    en el suelo `(x, y)`, que se encoge cuanto más alto está. Es la clave para que algo «salte» con cámara cenital.
  - `ring`: onda en el suelo que se expande con *ease-out*.
  - `glow`: destello aditivo (`lighter`) hecho con un sprite pre-dibujado.
  - `spark`: chispa en línea recta hacia fuera.
  - `puff`: polvo de nieve o humo (sprite suave, nunca un círculo plano).
  - `flake`: copo que cae despacio.
  - `crystal`: cristal de hielo con picos que deja cada rayo.
  - `pellet`: bolita de granizo en el suelo.
  - `decal`: polvo de hielo donde estalla un cubo.
- Lanzadores reutilizables: `iceShards`, `iceRing`, `iceGlow`, `iceSparks`, `icePuff`, `iceCrystal`, `cubeShatter`.

### 2.2 Pasiva «Frío acumulado» (cargas)
- `addFrost(e, n, O)` suma cargas (máximo `FC_MAX = 8`). Las mejoras lo multiplican (`O.chillMult`) y los jefes
  reciben la mitad. Al llegar a 8, `freezeEnemy(e, 2.5)` (1,2 s si es jefe) y las cargas vuelven a 0.
- Freno: `fcoldSpeed(e) = 1 - cargas × 0,075`.
- Si pasa `FC_WAIT = 1,5 s` sin recibir golpes, pierde una carga cada `FC_STEP = 0,5 s` (`fcoldTick`).
- Dibujo (`drawFcold`):
  - el mob se tiñe de azul según las cargas;
  - le crecen picos blancos de escarcha en el borde;
  - suelta algún copo;
  - **barrita de 8 segmentos debajo del mob**, porque encima está la barra de vida y la tapaba. Se ilumina cuando
    lleva 6 o más cargas (a punto de congelarse).
- Cada carga nueva lanza unas chispas y una onda pequeña, para que se note el golpe.
- Zane y Bajo Cero **no** usan este sistema: usan `chillEnemy` (en `09-evoluciones.js`). Son cosas distintas.

### 2.3 Cubo de hielo (`iceCubeVisual`)
Es el mismo para todo lo que congela: la pasiva, la ulti, la Prisión de hielo y cualquier `e.frozen`.

El estado visual se guarda en `e._fz`, y todo se detecta al dibujar, por eso también funciona en los invitados.
Fases:

1. **Se forma** (0,3 s): picos de hielo suben del suelo y se cierran sobre el mob. El cubo entra con
   escala 1,3 → 1 con rebote (`eBack`), después un destello y chispas.
2. **Congelado**: el cuerpo es transparente para que se vea el mob dentro, con canto superior iluminado, cantos en
   sombra, halo cian y un reflejo que recorre la cara. Todo sale de un sprite pre-dibujado (`sprCube(r)`).
3. **Se agrieta**: desde el 40 % del tiempo crecen 6 grietas desde un punto, con ramas. Cada grieta es una línea
   oscura con otra blanca encima, para que tenga relieve. En 4 momentos se caen trocitos.
4. **A punto de romperse** (últimos 0,35 s): tiembla y se ilumina.
5. **Estalla** (`cubeShatter`), al acabar o si el mob muere congelado:
   - 7 trozos grandes y 9 pequeños con altura y rebote;
   - destello, chispas, onda, polvo y una mancha de escarcha en el suelo;
   - sonido, limitado a uno cada 0,08 s.

### 2.4 Ulti «Tormenta de Rabia Helada» (zona `ragestorm`)
`castIceRage()` crea una zona `{ type: 'ragestorm', x, y, r: 300, nb, seed, cr: [] }` centrada **en el Rey Hielo**
y pone `P.iceRageT` (cronómetro del enfado y la subida) y `P.iceRageL`.

Línea de tiempo (constante `RS` y función `rsTimes`), unos 12 s en total:

| Tiempo | Fase |
|---|---|
| 0 – 0,9 s | **Enfado**: la ficha tiembla, se pone roja con halo rojo y morado, echa humo por la cabeza, aparece la venita 💢 y un **sobre de invitación tachado** que tiembla, más el texto «¡¿Y MI INVITACIÓN?!» |
| 0,7 – 1,8 s | **La nube nace en remolino** desde él (crece de 0,2 a 1 con giro extra) y el suelo se oscurece |
| 0,9 – 1,35 s | **Sube volando**: la ficha crece un 45 %, sube y su sombra queda separada en el suelo; onda y remolino de copos al despegar |
| 1,8 s + 0,3 s × n | **14 rayos** (más con la mejora «Más rabia»), uno tras otro, sobre mobs no congelados de la zona (o al azar si no hay) |
| después | **Granizo**: 210 trozos durante 2,6 s |
| final | La nube se deshace en copos, el Rey Hielo baja y durante 1,5 s más **se ve el suelo helado y agrietado**, que se derrite |

**Lógica (solo anfitrión, `rageStormUpdate`):**
- Cada rayo hace 60 de daño en el centro y 25 alrededor, con radio 70.
- Congela 3 s al objetivo y a los muy cercanos.
- Al resto le suma 3 cargas y lo empuja un poco.
- Cada granizo hace 5 de daño y suma 1 carga.

**Efectos (en todos los ordenadores, `rsEvents`):** compara la `t` anterior con la actual y lanza una vez los
sucesos con hora fija (rayos, granizos, inicio del deshacerse). Las posiciones del granizo, la escarcha, la nube y
los rayos de los invitados salen de `srnd(seed, i)`, un aleatorio repetible, así que **todos ven lo mismo sin
mandar miles de datos por la red**. En el anfitrión, los rayos usan la posición real del mob (`z.cr`). En los
invitados, `z.cr` no llega, porque `pack()` no envía arrays, y se usan puntos repetibles de la zona.

#### Nube en espiral (`cloudLayers` + `drawRageSky`)
- Es un **huracán visto desde arriba**: 4 brazos en espiral (bolas de nube a lo largo de
  `θ = brazo·90° + s·3,4`), una pared de nube en el borde y el **ojo despejado en el centro**, donde flota el
  Rey Hielo.
- Se pre-dibuja una sola vez en 2 lienzos:
  - cuerpo, con la capa oscura de abajo desplazada para dar volumen y un velo que une los brazos;
  - cimas iluminadas desde arriba a la izquierda.
- Cada fotograma las dos capas giran **a distinta velocidad** (cizalla de huracán), se componen a 1/3 de
  resolución en un lienzo propio (`z._cb`) y se pintan una vez escaladas.
- Encima:
  - un brillo cian en el ojo;
  - **relámpagos dentro de la nube** que se encienden justo antes de cada rayo, y a ratos;
  - nieve y ráfagas de viento dentro de la zona.

#### Rayos
- Fractal por desplazamiento de punto medio (5 iteraciones) desde un punto de la nube hasta el objetivo.
- 3 ramas cortas.
- 3 trazos aditivos: halo cian de 30 px, medio azul claro de 13 px y núcleo blanco de 4,5 px.
- Secuencia:
  1. una «guía» fina que se dibuja 0,07 s antes;
  2. el golpe;
  3. un parpadeo;
  4. un segundo latigazo con otra forma.

#### Impacto de cada rayo (`boltImpact`)
Se apilan muchas capas a la vez:
- 2 destellos: uno grande cian y uno pequeño blanco.
- 3 ondas: blanca rápida, cian gruesa y escarcha lenta.
- 15 trozos pequeños y 5 grandes con altura.
- 14 chispas y 2 nubes de polvo.
- Un **cristal de hielo** con 9 picos que sale con rebote, brilla, se agrieta y a los 1,25 s estalla en trozos.
- Una **mancha de escarcha con grietas y cráter** estampada en el suelo.
- **Destello de toda la pantalla** y temblor (`game.shake = 7`).

#### Granizo
Cada trozo cae en diagonal desde la nube con una estela corta. Su **sombra en el suelo se va haciendo más
pequeña y oscura** hasta que toca el suelo. Al tocarlo:
- polvo;
- algunos trocitos;
- una bolita que se queda en el suelo un momento;
- una mancha de escarcha estampada.

#### Escarcha del suelo (`frostLayer` / `frostStamp`)
- Lienzo propio de la tormenta, a media resolución, donde se «estampan» manchas suaves con vetas cristalinas
  (impactos, granizo y el borde de la zona al empezar).
- Se dibuja con una opacidad máxima de 0,8 y se derrite en los últimos 1,5 s.
- Al irse la nube queda a la vista el suelo helado y agrietado. Es el remate visual de la ulti.

---

## 3. Técnicas para que quede espectacular (reutilizables con cualquier personaje)

1. **Muchas capas a la vez, nunca un solo efecto.** Un impacto bueno es destello + onda + trozos + chispas +
   polvo + marca en el suelo + temblor + destello de pantalla, todo en el mismo instante y con duraciones
   distintas (0,15 s a 1,5 s).
2. **Altura falsa con sombra.** Con cámara cenital, lo que «sube» se dibuja desplazado hacia arriba (`y - z`) y su
   sombra se queda en el suelo, más pequeña cuanto más alto. Sirve para trozos, granizo, el personaje volando
   o cualquier salto.
3. **Anticipación.** Antes del golpe, algo avisa: la guía fina del rayo o el relámpago dentro de la nube. Hace que
   el golpe se sienta más fuerte.
4. **Ciclo de vida completo**: aparecer → mantenerse vivo → avisar del final → desaparecer con estilo. El cubo
   crece con rebote, brilla, se agrieta y estalla; la nube nace en remolino y se deshace en copos. Nada debe
   aparecer o desaparecer de golpe.
5. **Movimiento propio aunque esté quieto**: capas que giran a distinta velocidad, reflejos que recorren el
   cubo, parpadeos, copos.
6. **Escala con rebote (`eBack`) y frenada suave (`eOut3`)** en todo lo que aparece o se expande.
7. **Mezcla aditiva (`lighter`) solo para luz** (destellos, rayos, chispas). Los sólidos, en normal.
8. **Contraste de color**: escena oscura y fría alrededor, impactos blancos y cian. Si todo es claro, nada destaca.
9. **Dejar huella**: escarcha y grietas que se acumulan en el suelo y se revelan al final.
10. **La acción importante siempre visible**: nada opaco encima de los mobs. Por eso la nube tiene el ojo
    despejado y huecos entre los brazos, y los impactos van por encima.
11. **Humor y personalidad del personaje** en el arranque: aquí, el sobre de invitación tachado, el humo y la
    venita.
12. **Determinismo con semilla (`srnd`)** para todo lo masivo: fluido y sincronizado en el online.

---

## 4. Cómo se consiguió que fuera fluido

**Medición correcta.** El lienzo pinta de forma diferida, así que medir solo `render()` engaña. Hay que forzar el
final del fotograma leyendo un píxel:

```js
const c = document.querySelector('canvas').getContext('2d'), v = [];
for (let k = 0; k < 21; k++) { const s = performance.now(); render(); c.getImageData(0, 0, 1, 1); v.push(performance.now() - s); }
v.sort((a, b) => a - b); console.log(v[10]);   // mediana
```

**Qué se hizo:**
- **Nube a 1/3 de resolución**, compuesta en un lienzo intermedio del tamaño justo, y pintada una sola vez
  escalada. Al ser suave, no se nota. La nube a resolución completa costaba unos 16 ms de los ~60 ms del pico.
- **Sprites pre-dibujados** (`spr()`): el cubo entero por tamaño de mob, el brillo, el polvo, el humo y la
  oscuridad del suelo. Así no se crean degradados en cada fotograma, que en los 80 cubos era lo más caro.
- **Trozos de hielo y granizo sin `save/restore`**: se calcula la transformación a mano (`setLocal`, combinando
  la matriz base con traslación, giro y escala).
- **Tope de partículas** (380), menos trozos por impacto y sombras solo para los trozos grandes.
- **Escarcha del suelo a media resolución.**
- Sin oscurecer la pantalla entera (solo la zona).
- **Efectos «bajo»** (opción del juego): la mitad de trozos, tope de 160 partículas, sin sombras de granizo, sin
  nieve ambiente y sin copos sueltos.

**Mediciones.** Se hicieron en el contenedor de pruebas, que **no tiene tarjeta gráfica**: Chromium sin GPU, unas
5 veces más lento que un navegador normal. Son valores de mediana por fotograma.

| Escena | Antes de optimizar | Final |
|---|---|---|
| 16 mobs, sin ulti | 20 ms | 20 ms |
| 16 mobs, pico de la ulti | ~48 ms | ~40 ms |
| 80 mobs, sin ulti | 28 ms | 28 ms |
| 80 mobs, pico de la ulti | ~82 ms | ~53 ms |

**Pendiente:** no está medido en un ordenador real con GPU. Se estima que va fluido, pero hay que comprobarlo.

---

## 5. Lo que el usuario rechazó y cómo se arregló (no repetir)

| Fallo señalado | Causa | Arreglo |
|---|---|---|
| «Los cubos no se agrietan ni se rompen, aparecen y desaparecen» | Las grietas solo salían en los últimos 0,45 s y eran finas; los trozos eran partículas diminutas | Formación con picos, grietas progresivas desde el 40 %, trocitos que caen, temblor final y explosión con trozos con altura y rebote |
| «Los impactos no tienen fuerza» | Un solo destello pequeño y un cristal plano | Impacto de muchas capas (ver punto 3.1), cristal con picos en 3D, cráter, destello de pantalla y temblor |
| «Es un círculo gris con efecto de nube que tira rayos, muy cutre» | Bolas grises transparentes dentro de un círculo, sin forma de tormenta | Huracán en espiral visto desde arriba con ojo, capas que giran, relámpagos internos, viento y nieve |
| (Detectado en la autocrítica) La nube opaca tapaba toda la acción | Nube encima de todo | Ojo despejado, huecos entre brazos e impactos y granizo dibujados por encima de la nube |
| (Autocrítica) Borde de la zona en «dientes de sierra» | Picos dibujados en el perímetro | Borde de escarcha orgánica estampada |
| (Autocrítica) Polvos como discos blancos de borde duro | `circle().fill()` plano | Sprite suave (`sprSoft` / `sprSmoke`) |
| (Autocrítica) Suelo final como «harina blanca» opaca | Demasiada opacidad acumulada | Manchas más suaves, más vetas y opacidad máxima de 0,8 |
| (Autocrítica) Barrita de cargas tapada por la barra de vida | Ambas encima del mob | Barrita debajo del mob |
| (Autocrítica) Textos «¡Congelado!» amontonados en la ulti | Un texto por mob congelado | `freezeEnemy(..., quiet)` en la ulti |
| Versión anterior: rayos que caen desde «nubes que persiguen» | No se parecía a lo pedido | Sustituida por la tormenta actual |

**Reglas que salen de aquí:**
- Nunca dar por buena una primera versión.
- Nunca un efecto plano o de una sola capa.
- Nunca tapar la acción.
- Nunca cosas que aparecen o desaparecen de golpe.
- Mirar siempre capturas reales, no el código.

---

## 6. Método de trabajo que funcionó

1. **Antes de empezar**, explicar en pocas líneas el plan al usuario (lo pide) y empezar sin esperar.
2. **Rondas (mínimo 3).** En cada una:
   - Ejecutar el juego con Playwright (Chromium ya instalado), con el reloj controlado (`page.clock.install()` +
     `clock.runFor(ms)`), el jugador inmortal (`P.hp = P.maxHp = 1e7`) y mobs colocados a mano.
   - Grabar una **secuencia de capturas** cada 150 ms de toda la ulti, más otra de la pasiva y del cubo
     (formarse, agrietarse, estallar). Capturar el lienzo con `canvas.toDataURL()`.
   - Montar una **hoja de contacto** con 12 momentos clave y **recortes con zoom** de los detalles (enfado,
     impacto, cubo, barrita).
   - **Puntuar del 1 al 10** cada punto de la lista de calidad con una explicación sincera. Si es «está bien pero
     normal», la nota es baja.
   - Arreglar todo lo que esté por debajo de 9 y repetir.
3. **Medir el rendimiento** con 16 y 80 mobs y con el método del punto 4, y perfilar quitando piezas (nube,
   escarcha, efectos) para saber qué pesa.
4. Al final, enseñar el **GIF** (las capturas convertidas con PIL), la hoja de contacto y la **tabla de notas
   por ronda**, y decir claramente lo que no llega al 9 (aquí, el rendimiento sin medir en GPU real).

Evolución de las notas (de 1 a 10):

| Punto | R0 (rechazada) | R1 | R2 | R3 | Final |
|---|---|---|---|---|---|
| Nube | 3 | 4 | 7 | 8 | 9 |
| Ambiente | 3 | 6 | 7 | 7 | 9 |
| Rayos | 4 | 6 | 8 | 9 | 9 |
| Impactos | 2 | 5 | 7 | 8 | 9 |
| Granizo | 3 | 3 | 7 | 8 | 9 |
| Cubos | 3 | 4 | 8 | 9 | 9 |
| Pasiva | 6 | 5 | 7 | 9 | 9 |
| Gracia | 5 | 6 | 7 | 8 | 9 |
| Efecto «wow» | 2 | 4 | 7 | 8 | 9 |
| Rendimiento | 8 | 8 | 6 | 7 | 8 (sin medir en GPU real) |
