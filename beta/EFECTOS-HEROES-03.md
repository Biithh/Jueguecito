# Asedio · Tanda 03 · Héroes

Incluye el bloque de anime completo, 16 héroes de Marvel y DC y la variante de Loki. Extrae el ZIP y abre beta/index.html. Las notas de las dos primeras tandas siguen dentro de beta.

## Técnicas revisadas

Los nombres españoles son adaptaciones para el juego. Conservan los huecos, las recargas, las cifras y las mecánicas de la tanda 02.

| Personaje | Hueco | Antes | Ahora | Motivo |
|---|---|---|---|---|
| Black Panther | Q | Rey de Wakanda | Sobrecarga de vibranio | La energía acumulada recorre el collar y se descarga al final. El traje suma 3 de armadura durante 8 s y el pulso final inflige 180 en un radio de 230. |
| Magneto | Q | Puente de metal | Puente del Golden Gate | La estructura suspendida identifica el puente que levanta Magneto. Gira tres veces en 3 s. Cada pulso causa 90 en un radio de 300. |
| Wonder Woman | C | Brazaletes | Brazaletes de sumisión | La defensa muestra el cruce de los brazaletes. Despeja proyectiles en un radio de 200, da escudo 1,5 s y libera 70 de daño en un radio de 160. |
| Aquaman | Clic derecho | Ola | Tridente de Atlan | El tridente dibuja el frente que empuja y ralentiza. Se conserva el golpe de 70 con alcance de 300. |
| Cyborg | C | Hackeo | Torreta de apoyo | El nombre explica la invocación que ejecuta la habilidad. Despliega una torreta durante 8 s con 20 de daño por proyectil. |

Se actualizaron también las descripciones de No más mutantes, ¡Somos Venom!, ¡Soy Groot!, Rastro de fuego, ¡BANG! y Caja Madre para indicar los efectos reales del código.

## Guía visual

| Personaje | Ataque | Clic derecho | C | Q |
|---|---|---|---|---|
| Black Panther | Tres surcos de vibranio | Descarga facetada según la carga | Zarpazo sobre el objetivo | Collar de energía y pulso |
| Bruja Escarlata | Hilos de caos | Sellos convergentes | Corona sobre los hechizados | Onda de reescritura escarlata |
| Loki | Dagas verdes | Copia con cuenta atrás | Portales en origen y destino | Cinco variantes con tonos propios |
| Loki, Dios de las Historias | Ramas temporales | Enredaderas | Poda cruzada | Ramas radiales y Telar |
| Venom | Dientes sobre el arco | Cinco zarcillos curvos | Mandíbula y lengua | Simbionte pulsante |
| Rocket y Groot | Trazadora naranja | Muro de raíces | Núcleo gravitatorio | Refugio de ramas y hojas |
| Tormenta | Descarga ramificada | Ciclón con relámpagos | Granizo facetado | Nubes en rotación |
| Magneto | Chatarra giratoria | Líneas de campo y proyectiles devueltos | Polos convergentes | Puente giratorio |
| Ghost Rider | Cadena de eslabones | Calavera de fuego | Rodadas ardientes | Moto con ruedas incandescentes |
| Moon Knight | Puño lunar, media luna o filo | Cambio de fase | Impacto lunar | Eclipse y seis marcas |
| Omni-Man | Puño y estela roja | Agarre y caída | Ondas de presión | Cráter con grietas |
| Wonder Woman | Hoja con estrella | Lazo dorado | Escudo y brazaletes | Emblema expansivo |
| Flash | Rayo en el puño | Corredor eléctrico | Tornado bicolor | Campo de velocidad |
| Aquaman | Tridente | Cresta de espuma | Estela de tiburón | Ojo del Kraken y remolino |
| Joker | Naipes de rombos | Sonrisa de gas | Bandera | Regalos con cuenta atrás |
| Harley Quinn | Rombos azules y rosas | Bate y estela del enemigo | Mazo de dos colores | Bombas de arlequín |
| Cyborg | Discos sónicos | Frentes de onda | Torreta con indicador de alcance del proyectil | Circuitos y enlaces al objetivo |

## Motor, comprobaciones y limitaciones

El motor admite muros propios y permite sustituir el dibujo circular de una zona por una animación específica. El giro de Magneto depende del tiempo transcurrido de la zona. Se eliminó la función de giro que se guardaba dentro de ella. Los valores que necesita el invitado son datos planos.

La torreta de Cyborg ya utilizaba sr = 420 como radio de cada proyectil. Se conserva para evitar alterar las colisiones. El dibujo muestra el límite con un contorno tenue y prescinde del halo enorme que resultaría de multiplicar ese radio. Conviene revisar esta cifra en una futura pasada de equilibrio.

Las pruebas se realizaron en Node con Canvas y DOM simulado. Se cargaron los 157 scripts del índice y se comprobaron los 158 archivos JS del proyecto con node --check. Se probaron las 64 acciones principales en dos calidades y cuatro momentos. La comparación con la tanda 02 incluyó 71 casos por calidad, con Loki alternativo, intercambio con clon y las otras dos personalidades de Moon Knight. Se dibujaron también zonas y proyectiles con los datos que conserva el empaquetador de red. Quedan pendientes una partida en navegador y la conexión real de dos equipos.

Siguiente bloque por orden de registro — videojuegos, desde Hanzo.
