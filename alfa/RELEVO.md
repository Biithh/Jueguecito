# RELEVO · estado del encargo de la alfa

| Campo | Contenido |
| --- | --- |
| Turno | ocupado por A · 27-12-2026 |
| Fase | Prioridad 1 · control: arreglado y probado; el agente `movilidad` intenta romperlo. A la vez, prioridad 2 (colisiones comunes) |
| Último commit probado | El que añade `alfa/pruebas/estados.js` y `red.js`: pasan `terreno.js`, `estados.js` (también `--movil`) y `red.js` |
| Hecho | Documentos 1B/1C. Frenado de Namek y Ooo, viajes, Cubos (agua y lava), 30/60/144 fotogramas. Habilidad mantenida al perder el foco, en pausa o en las cartas; teclas pulsadas al cerrar paneles; joystick; viaje y caída en mitad de un salto. Anfitrión e invitado |
| A medias | — |
| Agentes | `movilidad` lanzado para la prioridad 1 (1.º del presupuesto de unos 18) |
| Decisiones | `cortaMov(Q)` (`08-personajes2.js`) corta los desplazamientos en marcha al viajar o caer; las mejoras y auras se conservan. Lo que se suelta con la partida parada sale al reanudar (`P._suelta`). Un efecto con `later` que mueva al jugador compara `P._vj` |
| Para revisar | Penalización del 40 % en el agua: experimento aparte, sin hacer. Rey Hielo, candidato a mejora futura |
| Próxima acción | Escribir `alfa/pruebas/choques.js` (Cristal, Ooo y mapa de control, radios 16, 24 y 26) y corregir `pushOutWalls`/`pushOutSolids` |
