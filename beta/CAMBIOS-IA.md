# Asedio · Tres asistentes jugables

Abre index.html. Los tres se añaden al final del plantel, dentro del gachapón épico. Para usar C, desbloquea su evolución en partida.

| Personaje | Rol | Precio | Normal | Clic derecho | C | Q |
|---|---|---:|---|---|---|---|
| DeepSeek | Daño | 6600 | Pulso de sonar | Batimetría | Descompresión | Migración abisal |
| Siri | Apoyo | 6300 | Frase musical | Rebobinar | Modo concentración | Coro espacial |
| Alexa | Tanque | 6000 | Doble llave | Perímetro | Cambio de cerradura | Puertas giratorias |

- DeepSeek localiza grupos cerca del punto de mira. Usa C para despejarte y orienta la Q a lo largo de la horda.
- Siri graba tres posiciones. Quédate quieto para acumular impactos o muévete para repartir curación. La tercera nota atraviesa cuatro enemigos.
- Alexa absorbe proyectiles en el círculo interior y descarga la energía hasta la línea discontinua. C traslada el perímetro activo a tu posición.

## Archivos

- Nuevos módulos en js/128-deepseek.js, js/128-siri.js y js/128-alexa.js.
- index.html carga los módulos y conserva los índices de Mitos y Atlas.
- js/02-personajes.js, js/03-mejoras.js, js/04-estado.js y js/09-evoluciones.js registran fichas, progresión, precios y roles.
- js/16-animaciones.js, js/pulsos.js, js/figuras.js y js/retratos.js incorporan animaciones, destellos y avatares.
- Este archivo CAMBIOS-IA.md documenta la entrega.

## Verificación

Se verificaron los índices de los 152 personajes anteriores, la sintaxis de 151 archivos JS y las doce acciones con 125 enemigos por personaje en Node con Canvas simulado. Se comprobaron también mejoras, curación, absorción de disparos y presencia en el grupo épico. Quedan pendientes la prueba en navegador, la revisión visual, el multijugador y el ajuste de daño en partidas completas.
