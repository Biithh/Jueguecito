# RELEVO · estado del encargo de la alfa

| Campo | Contenido |
| --- | --- |
| Turno | ocupado por A · 28-12-2026 |
| Fase | Prioridad 6 · presentación. Terminadas de la 1 a la 5. Las cuatro parejas subidas; menús y entrada a la partida (sección 6), hechos y probados |
| Último commit probado | `a4a20e4`: `plantel.js` entero, `red-ocho.js` (seis antiguos), `red-nuevos.js 1-3` (Maestro y Rey), `bocas.js` (los ocho), `entrada.js`, `menus.js` |
| Hecho | Fichas por piezas (`js/169-piezas.js`, `arte/ocho.py`), un sonido propio por ulti, caída propia, paneles con salida, llegada por el portal, retratos por tandas |
| A medias | Rechequeo de la pareja 4 por `arte`; tabla final de los ocho |
| Agentes | `arte` critica la pareja 4 sobre una copia fija. Faltan `interfaz` y `sonido` (a la vez) y después `evaluador` |
| Decisiones | `cortaMov(Q)` corta los desplazamientos al viajar o caer; `P._vj` distingue el viaje. Los dos nuevos no están en `PRICES`: abiertos y fuera del gachapón. Rareza propuesta: Legendario los dos |
| Para revisar | Penalización del 40 % en el agua: experimento aparte, sin hacer. Rey Hielo, candidato a mejora futura |
| Próxima acción | Lanzar `interfaz` y `sonido` a la vez, corregir, `evaluador` de la fase 6 y después la sección 10 |
