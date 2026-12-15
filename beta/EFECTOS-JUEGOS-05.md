# Asedio · Efectos 05 · Videojuegos II

Beta acumulativa sobre Juegos 04. Extrae la carpeta completa y abre beta/index.html. Se mantienen los identificadores, las partidas, las recargas y el equilibrio. 84 de 112 personajes revisados.

## Motor

NV.attach asocia una zona con un objetivo mediante un WeakMap local. La granada de plasma conserva su última posición si el objetivo muere. La red recibe la marca numérica nvAnchor y las coordenadas actualizadas. Los adornos temporales usan el reloj de la zona y no consumen el generador aleatorio del combate. Las partículas secundarias se reducen en calidad baja.

## Personajes y efectos

| Personaje | Ataque | Derecho | C | Q |
|---|---|---|---|---|
| Ratchet y Clank | Llave | Plasma, bombas y lana | Hélice | Pista de baile |
| Jefe Maestro | Trazadora | Plasma adherido | Golpe frontal | Paneles hexagonales |
| Lara Croft | Destello ámbar | Flecha ardiente | Giro | Ráfagas en cruz |
| Geralt | Acero | Glifos de Igni, Aard y Quen | Corte plateado | Plata orbital |
| Dante | Rebellion | Trazos blancos y negros | Estocada | Alas rojas |
| Cloud | Hoja ancha | Onda de energía | Cruz con variante de límite | Cortes y remate radial |
| Sefirot | Masamune | Ocho cortes alternos | Plumas | Estrella en expansión |
| Chun-Li | Bota | Patadas orientadas por golpe | Kikoken | Remate de fénix |
| Raiden | Relámpago | Estela eléctrica | Dos portales | Descargas individuales |
| Ezio | Hoja oculta | Águila | Humo | Asesinos |
| 2B | Filo doble | Láser del Pod | Fragmentos | Pod y circuitos rojos |
| Jett | Cuchillo | Corrientes | Nube giratoria | Cuchillos orbitales |
| Leon Kennedy | Trazo corto | Abanico | Barrido circular | Cohete |
| Freddy Fazbear | Micrófono | Susto | Apagón | Animatrónicos |
| Papyrus | Hueso giratorio | Barrera | Baldosas con símbolos | Oleada de huesos |
| Zagreus | Stygia | Gema según bendición | Estela roja | Rayo, ola, escudo, cuchillas o corazones |

## Cambios de nombre y motivo

Se conserva la mecánica de cada hueco. Los nombres reflejan las técnicas adaptadas al combate de Asedio.

| Personaje | Antes | Ahora | Motivo |
|---|---|---|---|
| Jefe Maestro | Spartan | Sobrescudo | Destaca la protección temporal y el refuerzo de armadura. |
| Geralt | Señal | Señales de brujo | El derecho alterna tres señales. |
| Cloud | Romper filo | Haz espada | La onda avanza en línea y acompaña al impacto cercano. |
| Chun-Li | Patada de las cien piernas | Hyakuretsukyaku | Identifica la serie de patadas rápidas. |
| Ezio | Salto de fe | Asesinato aéreo | El salto acaba en una ejecución sobre un objetivo. |
| 2B | Autodestrucción... no: Modo berserker | Modo berserker | Describe la variante de Asedio que potencia al personaje y reduce su regeneración. |
| Jett | Corriente ascendente | Viento de cola | El impulso es horizontal. |
| Leon Kennedy | Agente especial | Lanzacohetes especial | Identifica el proyectil y distingue impacto y explosión. |

También se precisan las 18 ráfagas de Lara, las diez descargas de 22 de Raiden y el intervalo de 0,45 s de los cuchillos de Jett.

## Verificación

Node y Canvas con DOM simulado. 154 casos comparados con Juegos 04 en alto y bajo, incluidas variantes. Coinciden los valores medidos de posición, vida, escudo, disparos, estados y zonas de combate. 512 muestras de dibujo. Se probó el seguimiento de la granada y la representación de datos serializados. Queda sin probar una partida real de navegador entre dos equipos.
