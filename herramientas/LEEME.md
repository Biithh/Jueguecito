# Herramientas de grabación y medición

Sirven para **ver de verdad** cómo queda cada cosa del juego (fotogramas, GIF, hoja de contacto, comparativa con la
referencia del Rey Hielo) y **medir el rendimiento**, siempre igual para todos los apartados. No tocan el juego.

| Archivo | Para qué |
|---|---|
| `grabar.js` | Abre el juego en Chromium (Playwright) con el reloj controlado y ejecuta un **guion** |
| `montar.py` | GIF, hoja de contacto, comparativa con la referencia y zoom (PIL) |
| `ejemplos/personaje.js` | Graba ataque, habilidad, 2.ª habilidad (C) y ulti de cualquier personaje |
| `ejemplos/reyhielo-ulti.js` | La ulti del Rey Hielo con 16 mobs (como la referencia) + medidas con 16 y 80 mobs |
| `ejemplos/exigente.js` | Caso exigente: 2 jugadores + 80 mobs + las dos ultis a la vez |

## Comandos

```bash
# un personaje entero (4 GIF + 4 hojas); --comparar añade la ulti al lado de la referencia
node herramientas/grabar.js herramientas/ejemplos/personaje.js --pj guerrero --salida progreso/guerrero/rondas/r1 --comparar
#   --partes ulti   --ulti-ms 9000   --mantener 2000   --recorte 800 (0 = pantalla entera)   --medir   --mapa bosque

# la ulti del Rey Hielo (referencia) + rendimiento
node herramientas/grabar.js herramientas/ejemplos/reyhielo-ulti.js --salida progreso/pruebas/rondas/reyhielo

# caso exigente (añade --movil, --fx bajo o --grabar)
node herramientas/grabar.js herramientas/ejemplos/exigente.js --pj reyhielo --pj2 guerrero --salida progreso/X/rondas/exigente

# montaje a mano de una carpeta de fotogramas
python3 herramientas/montar.py gif      progreso/X/rondas/r1/ulti --salida progreso/X/ulti.gif        # 480 px, < 2,5 MB
python3 herramientas/montar.py hoja     progreso/X/rondas/r1/ulti --salida progreso/X/rondas/r1/hoja.png   # 12 momentos
python3 herramientas/montar.py comparar progreso/X/rondas/r1/ulti --salida progreso/X/rondas/r1/vs-ref.gif # + vs-ref-hoja.png
python3 herramientas/montar.py zoom     progreso/X/rondas/r1/ulti --rect 150,120,200,160 --escala 3 --salida zoom.gif
```

Opciones de `grabar.js`: `--salida DIR`, `--movil` (844x390 táctil), `--ancho N --alto N` (1280x720),
`--dpr N` (1), `--dev` (modo developer), `--fx bajo`, `--semilla N` (1; 0 = azar real), `--permitir-errores`,
`--con-carteles`, `--ver`. Cualquier otra `--clave valor` llega al guion en `g.args`.

## Dónde salen las cosas

- `progreso/<apartado>/rondas/` → material de trabajo (fotogramas, hojas, comparativas). **No se sube** (`.gitignore`).
- `progreso/<apartado>/` → solo los GIF finales (≤ 2,5 MB cada uno). Esos **sí** se suben.
- En la carpeta de salida: una subcarpeta por secuencia (`f000.png`… + `meta.json`), su `.gif`, su `-hoja.png` e
  `informe.json` (medidas, avisos, errores, archivos).
- Al terminar se imprime el informe. **Sale con error (código 1) si hubo errores en la consola** o el guion falló.

## Cómo es un guion

```js
module.exports = async (g) => {
  await g.empezar('escarcha', { mapa: 'ciudad' });   // modo Laboratorio: sin oleadas
  await g.inmortal();
  await g.anillo('zombi', 12, 200, { vida: 3000 });
  await g.apuntarMob();                                 // al más cercano, y lo sigue
  const dir = await g.grabar('ulti', { cada: 150, durante: 6000, recorte: { ancho: 640, alto: 548 },
                                       acciones: { 0: () => g.ulti() }, medirEn: [3000] });
  await g.gif(dir); await g.hoja(dir); await g.comparar(dir);
};
```

### Funciones de `g` (todas con `await`; `j` = 0 jugador local, 1 = segundo jugador)

| Función | Qué hace |
|---|---|
| `empezar(id, {mapa, modo})` | Partida con ese personaje (id de la tabla de CLAUDE.md). `modo` por defecto `'lab'` (sin oleadas); `'normal'`, `'horda'`… también valen. Quita el cartel inicial y los mobs |
| `jugador2(id, {dx, dy})` | Mete un 2.º jugador simulado en local (como el anfitrión del online). Devuelve su `j` |
| `inmortal(on, j)` | Se cura en cada fotograma (y en el Laboratorio, inmortal de verdad) |
| `sinEsperas(on, j)` | Sin tiempos de recarga de habilidad y C |
| `evolucionar(['ab','sec','ult','leg'], j)` | Fuerza evoluciones (la C es `'sec'`) |
| `subirNivel(n)`, `conXp(on)` | Por defecto matar mobs **no da experiencia** (si no, salen mejoras y la pantalla de elegir) |
| `mob(tipo, dx, dy, {vida, quieto, j})` | Un mob relativo al jugador. Devuelve su índice. Tipos: zombi, corredor, tanque, escupidor, murcielago, babosa, kamikaze, golem, fantasma, chaman, arquero, arana, blindado, saltador, nigromante, mortero, tambor, jefe |
| `anillo(tipo, n, radio, {irregular, vida, quieto, angulo})` | N mobs en corro |
| `quietos(on)` | Mobs anclados (se ven los empujones y vuelven a su sitio) |
| `borrarMobs()` | Quita todos |
| `apuntar(x, y, j)` / `apuntarRel(dx, dy, j)` / `apuntarMob(i \| 'cercano', j)` | Fija el ratón en un punto del mundo, relativo al jugador o siguiendo a un mob |
| `disparar(on, j)` | Mantener / soltar el ataque. **No bloquea** (úsalo dentro de `acciones`) |
| `atacar(ms, j)` | Ataca `ms` y suelta (bloquea: fuera de `grabar`) |
| `habilidad({mantener, j})` | Clic derecho. Si es de cargar o mantener (Guerrero, Centella, Glotón…), se suelta sola a los `mantener` ms (1200) |
| `segunda({j})` | Tecla C; fuerza la evolución si hace falta |
| `ulti({j})` | Llena la ulti y pulsa Q |
| `esperar(ms)` | Avanza el reloj del juego exactamente `ms` |
| `foto(nombre, {recorte, pantalla})` | Un PNG del lienzo (`pantalla: true` = captura con el HTML encima) |
| `grabar(nombre, {cada, durante, recorte, acciones, medirEn})` | Secuencia de PNG. `acciones = {ms: fn}` se ejecutan en ese ms; `medirEn = [ms…]` mide el rendimiento ahí |
| `medir(nombre)` | Rendimiento: mediana de 21 `render()` + `getImageData` (NOTAS-REY-HIELO.md, punto 4) |
| `contadores(j)`, `info()` | Habilidades/ultis lanzadas, daño, recargas; estado de la partida |
| `eval(fn, arg)` | Código cualquiera en la página (ve todas las globales: `P`, `me`, `enemies`, `zones`, `game`…) |
| `gif`, `hoja`, `comparar`, `zoom` | Llaman a `montar.py` (opciones como objeto: `{ ancho: 400, 'max-mb': 2.5, paso: 2 }`) |
| `g.page`, `g.clock`, `g.args`, `g.salida`, `g.ruta(…)`, `g.aviso(texto)` | Para lo avanzado |

**Recorte**: `{ ancho, alto }` alrededor del jugador (sigue a la cámara), `{ radio }`, `{ cx, cy, ancho, alto }` o
`{ x, y, ancho, alto }` en coordenadas del mundo. Sin recorte = pantalla entera con HUD.

## Trucos

- **Reloj**: el tiempo está parado y solo avanza con `esperar`/`grabar` (`page.clock` en pausa + `runFor`). Con la
  misma `--semilla`, `Math.random` da lo mismo: **cada ronda graba la misma escena** y se puede comparar.
- **Momento del golpe**: habilidad, ulti y C lanzan el efecto cuando llega el golpe del gesto (`withAnim`). Para
  saber cuándo: `await g.eval(id => { const k = animSpec(id, 1); return k && KIND[k.replace('!','')]; }, 'paladin')`
  → `[duración, segundo del golpe]` (slot 0 habilidad, 1 ulti, 2 C). Graba con `cada: 50` alrededor de ese momento.
- **Quitar esperas**: `sinEsperas()`; en el Laboratorio también `g.eval(() => LAB.nocd = true)` (llena la ulti).
- **Mobs que no mueren**: `vida: 1e5`. Para ver muertes, vida normal (sin `vida`).
- **Rendimiento**: el contenedor no tiene GPU y las medianas bailan ±10 ms entre ejecuciones. Compara siempre
  «sin efecto» y «con efecto» **en la misma ejecución** y con la misma semilla; mira la subida, no el valor suelto.
  Tope: no subir más que la ulti del Rey Hielo (ver su ejemplo). Prueba también `--fx bajo` y `--movil`.
- **Móvil** (`--movil`): el juego activa autoapuntado y autodisparo; la herramienta los anula mientras el guion
  apunte o dispare, para que la escena sea la misma que en el ordenador.
- **Mirar las imágenes**: el lector de imágenes solo enseña un fotograma del GIF. Para juzgar el movimiento mira la
  `-hoja.png` (12 momentos) o los PNG de la carpeta; los GIF son para el usuario y el revisor.
- **Peso del GIF**: `montar.py gif` baja colores, añade una pérdida suave y, si hace falta, reduce el ancho hasta que
  pese < 2,5 MB. Una ulti larga y cargada (12 s, nube, temblor) queda a ~370 px; si se quiere a 480 px, usa
  `paso: 2` (la mitad de fotogramas, a 300 ms) o recorta la duración (`desde`/`hasta`). `'max-mb': 0` = sin límite.
- **Segundo jugador**: `jugador2` lo simula el propio navegador (el online real necesita internet para PeerJS y en
  el entorno de pruebas no hay salida). Comparte enemigos, zonas y efectos como en el online; solo se ve desde la
  cámara del jugador local.
- **Errores**: cualquier `console.error` (el bucle del juego atrapa las excepciones y las escribe ahí), error de
  página o archivo 404 sale en el informe y hace fallar la ejecución. `--permitir-errores` para seguir igualmente.
