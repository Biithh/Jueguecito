# PROGRESO de la alfa

Historial del encargo de `alfa/ENCARGO.md` (27-12-2026). El estado del momento está en `alfa/RELEVO.md`. Lo anterior, en el
`PROGRESO.md` de la raíz (entradas «Alfa»).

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
