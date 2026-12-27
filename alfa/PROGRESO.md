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
