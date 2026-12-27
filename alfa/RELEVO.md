# RELEVO · estado del encargo de la alfa

| Campo | Contenido |
| --- | --- |
| Turno | ocupado por A · 27-12-2026 |
| Fase | Prioridad 3 · los dos personajes nuevos (en marcha). Prioridad 1 y 2 hechas; `movilidad` repasa los choques en paralelo |
| Último commit probado | El que añade `js/163-choques.js`: pasan `choques.js` (bosque, cristal, ooo, claro, barco, reino), `plantel.js` (138 personajes), `terreno.js`, `estados.js` y `red.js` |
| Hecho | Documentos 1B/1C. Frenado de Namek y Ooo, viajes, Cubos (agua y lava), 30/60/144 fotogramas. Habilidad mantenida al perder el foco, en pausa o en las cartas; teclas pulsadas al cerrar paneles; joystick; viaje y caída en mitad de un salto. Anfitrión e invitado |
| A medias | — |
| Agentes | `movilidad`: prioridad 1 comprobada, sin romper nada (solo Tron reaparecía en la moto: corregido). Reanudado para la prioridad 2 (2.º de unos 18) |
| Decisiones | `cortaMov(Q)` (`08-personajes2.js`) corta los desplazamientos en marcha al viajar o caer; las mejoras y auras se conservan. Lo que se suelta con la partida parada sale al reanudar (`P._suelta`). Un efecto con `later` que mueva al jugador compara `P._vj` |
| Para revisar | Penalización del 40 % en el agua: experimento aparte, sin hacer. Rey Hielo, candidato a mejora futura |
| Próxima acción | Escribir `umbrarca` y `reybestias` (sección 3B): reglas primero, luego modelos en Blender (`pip install bpy` en un entorno aparte) |
