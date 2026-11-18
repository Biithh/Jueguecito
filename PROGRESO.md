# PROGRESO — Llevar todo el juego al nivel de la ulti del Rey Hielo

Reglas y método: `CLAUDE.md` → «Reglas de calidad visual del juego». Referencia: `NOTAS-REY-HIELO.md` y
`referencia/ulti_rey_hielo.gif`. Herramienta de grabación: `herramientas/LEEME.md`.

## Estado actual
- [x] Reglas de calidad añadidas a CLAUDE.md.
- [x] GIF de referencia comprobado (`referencia/ulti_rey_hielo.gif`, 78 fotogramas a 150 ms).
- [x] Herramienta común de grabación y medición (`herramientas/`).
- [~] Inventario en árbol: **aparcado** (gastaba demasiado). Partes a medias en `progreso/inventario/`, solo como
      referencia.
- **Modo de trabajo nuevo (18-11-2026)**: sin subagentes, una cosa cada vez elegida por el usuario, él revisa los GIFs
  (ver CLAUDE.md).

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
_(ninguna todavía)_
