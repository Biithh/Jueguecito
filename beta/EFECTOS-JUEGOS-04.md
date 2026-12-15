# Asedio · Tanda 04 · Videojuegos I

La beta acumula las cuatro tandas de efectos. Descomprime la carpeta y abre beta/index.html. Las notas de las tres tandas anteriores se conservan.

## Técnicas revisadas

| Personaje | Hueco | Antes | Ahora | Motivo |
|---|---|---|---|---|
| Hanzo | Q | ¡Ryū ga waga teki wo kurau! | Ataque del dragón | Se identifica la técnica en español y se mantiene el grito al lanzarla. Dos dragones entrelazados recorren una franja de 900 × 92 durante 2,4 s, con 150 de daño por segundo. |
| Kiriko | Q | Kitsune Rush | Marcha del kitsune | Las puertas y el zorro hacen visible el camino. Cada zona cura 8 por segundo durante 7 s y el zorro golpea por 40. |
| Jinx | Clic derecho | Cambiar de arma | ¡Cambiazo! | El icono animado muestra si se activa Pow-Pow o Fishbones. Se conserva la recarga de 1 s. |
| Vi | Clic derecho | Rompebóvedas | Rompemuros | El guantelete cargado encabeza el avance de 260 tras 0,35 s. Inflige 110, empuja y aturde 0,5 s. |
| Vi | Q | Golpe asombroso | Cese y desistimiento | El objetivo queda señalado durante la cadena de tres golpes de 100. Cada uno genera una onda de 30. |
| Luigi | Q | Luigi Gooigi | Gooigi | Se destaca al doble de gel, que atrae y golpea hasta a tres enemigos por 40 durante 12 s. |

También se precisaron los textos de Suzu protector, Mascafuegos, Barril y El Tornado. Las cifras de combate conservan los valores del juego.

## Corrección de Luigi

La C lanzaba un error al pasar un enemigo a una función que espera un conjunto de exclusión. Ahora el golpe de 90 excluye al primer objetivo del segundo tramo, de 60. Se comprobó con tres objetivos sin críticos. El principal perdió 90 de vida, el segundo en línea perdió 60 y el situado fuera del recorrido no recibió daño.

## Efectos por personaje

| Personaje | Ataque | Clic derecho | C | Q |
|---|---|---|---|---|
| Hanzo | Flecha emplumada | Astillas luminosas | Pulsos de rastreo | Dragones entrelazados |
| Widowmaker | Estela violeta | Mina arácnida y gas | Cable con garfio | Barrido infrarrojo |
| Winston | Arcos Tesla | Propulsores y aterrizaje | Cúpula de hexágonos | Puños de furia |
| Kiriko | Kunáis con anilla | Ofuda y curación | Campanas | Seis puertas y zorro |
| Junkrat | Granada de chatarra | Mina con sonrisa | Trampa dentada | Rueda con cuenta atrás |
| Jinx | Pow-Pow y Fishbones | Selector animado | Mascafuegos rosados | Cohete con mandíbula |
| Vi | Guantelete mecánico | Embestida Hextech | Escudo facetado | Tres impactos dirigidos |
| Luigi | Espirales de succión | Haz de linterna | Ventosa y cable | Doble de gel |
| Bowser | Garras | Lenguas de fuego | Caparazón de pinchos | Lluvia de roca volcánica |
| Donkey Kong | Puño | Barril con aros | Onda de dos palmas | Puño gigante en cono |
| Pikachu | Chispa eléctrica | Estela quebrada | Cola metálica | Descargas de tormenta |
| Lucario | Golpe de aura | Esfera de órbitas | Guardia luminosa | Púas de energía |
| Mewtwo | Orbe psíquico | Compresión radial | Portales gemelos | Ojo de energía |
| Knuckles | Nudillos de púas | Tierra y escombros | Estelas de planeo | Esmeraldas facetadas |
| Tails | Doble estela | Torreta | Hélice de dos colas | Tres pasadas de avión |
| Spyro | Aliento ígneo | Cuernos dorados | Alas de Sparx | Alas y estela de fuego |

## Motor y validación

Las zonas de flecha sónica, mina venenosa, trampa de acero, rueda y mascafuegos identifican su comportamiento mediante texto. Las funciones quedan registradas en NV.steps. La torreta de Tails conserva su dibujo y selecciona por separado el de su proyectil. Su radio de proyectil heredado es 440. Se mantiene la colisión y se dibuja un contorno tenue para evitar que el halo cubra la pantalla. Conviene revisar esa cifra al equilibrar el juego.

Pruebas con Node, Canvas y DOM simulado. Se comprobaron los 158 archivos JavaScript y la carga de los 157 scripts del índice. Las 64 acciones se dibujaron en dos calidades y cuatro momentos. Se compararon 130 casos con la tanda 03, incluidos los dos modos de Jinx y la variación de Lucario con poca vida. La C de Luigi se verificó aparte por el error previo. Se dibujaron también los datos que conserva el empaquetador de red. Queda pendiente comprobar una partida real en navegador y la conexión entre dos equipos.

Siguiente tanda de videojuegos — desde Ratchet y Clank hasta Zagreus.
