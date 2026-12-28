# RELEVO · estado del encargo de la alfa

| Campo | Contenido |
| --- | --- |
| Turno | ocupado por A · 28-12-2026 |
| Fase | Prioridad 5 · jugabilidad y sonido (secciones 4 y 5). Terminadas la 1, la 2, la 3 y la 4 |
| Último commit probado | El de la tercera pasada de mapas: `mapas.js`, `recorre.js --horda 40`, `choques.js --parte mundo`, `plantel.js`, `red.js` y `nuevos.js` |
| Hecho | Documentos 1B/1C. Frenado de Namek y Ooo, viajes, Cubos (agua y lava), 30/60/144 fotogramas. Habilidad mantenida al perder el foco, en pausa o en las cartas; teclas pulsadas al cerrar paneles; joystick; viaje y caída en mitad de un salto. Anfitrión e invitado |
| A medias | — |
| Agentes | `movilidad`: prioridad 1 comprobada, sin romper nada (solo Tron reaparecía en la moto: corregido). Reanudado para la prioridad 2 (2.º de unos 18) |
| Decisiones | `cortaMov(Q)` corta los desplazamientos al viajar o caer; `P._vj` distingue el viaje. Los dos nuevos no están en `PRICES`: abiertos y fuera del gachapón. Rareza propuesta: Legendario los dos |
| Para revisar | Penalización del 40 % en el agua: experimento aparte, sin hacer. Rey Hielo, candidato a mejora futura |
| Próxima acción | Oleadas con decisiones distintas (`pruebas/ritmo.js` mide las de ahora), cartas de mejora con la C explicada y mezcla de sonido |
