# Asedio · Efectos de anime 02

La beta incluye las dos tandas. Descomprime la carpeta y abre beta/index.html. Los 36 personajes de elenco-anime.js tienen efectos propios. Se mantienen los archivos de los 156 personajes anteriores al Elenco y los datos de guardado.

## Cambios de técnica

Se conserva la lógica de combate. Las denominaciones españolas describen la adaptación jugable.

| Personaje | Hueco | Antes | Ahora | Motivo |
|---|---|---|---|---|
| Inosuke | Q | Cuchillada loca | Décimo colmillo · Colmillos giratorios | La rotación de ambas espadas encaja con los cuatro segundos de giro a 120 de daño por segundo. |
| Todoroki | Q | Calor y frío | Onda térmica de congelación instantánea | El hielo se fractura por el cambio de temperatura. Congela 2 s y libera 240 de daño con quemadura tras 1,2 s. |
| Genos | Q | Ráfaga de máquina | Puñetazos de ametralladora | Los pistones alternan con cada golpe. Se ven las 16 acometidas de 35 en cono y sus proyectiles de 20. |
| Gon | Clic derecho | Piedra, papel, tijera | Jajanken | Identifica la técnica de Nen. Papel hace 30 y 110 en área, Tijera atraviesa por 120 y Piedra golpea por 170. |
| Joseph Joestar | Q | Pilares de Hamon | Descarga de clackers | Las bolas unidas por un cordón sustituyen a los pilares genéricos. La adaptación conserva ocho impactos de 120 y una curación de 30. |
| Fern | Clic derecho | Ráfaga | Zoltraak en ráfaga | El sello emite los 14 proyectiles dirigidos de 24 de daño. |
| Fern | Q | Bombardeo mágico | Zoltraak en barrido | El doble sello delimita la concentración de magia. Cada uno de los 60 impactos de 22 muestra su radio de 40. |

## Guía de efectos

| Personaje | Ataque | Clic derecho | C | Q |
|---|---|---|---|---|
| Toji | Lanza, eslabones o tres secciones | Maldición de inventario | Estela de cadena | Cruces sobre cada objetivo |
| Maki | Filo de jade | Guardia giratoria con contador visual | Naginata de retorno | Fragmentos verdes |
| Zenitsu | Triángulos de trueno | Descarga y huellas eléctricas | Zigzag de seis pasos | Dragón de fuego y rayo |
| Rengoku | Tajo bicolor | Barrido de brasas | Ola triple | Tigre entre estelas |
| Inosuke | Filos dentados | Colmillos convergentes | Barrido sensorial | Hojas en rotación |
| Nezuko | Patada rosa | Flor de sangre | Pétalos que se contraen | Enredaderas pulsantes |
| Todoroki | Hielo y fuego alternos | Glaciar facetado | Remolino térmico | Fractura de hielo |
| All Might | Guante azul | Onda tricolor | Impacto dorado | Estrellas y espiral |
| Ichigo | Filo negro y rojo | Media luna azul | Rastro de desplazamiento | Marcas de máscara y ondas oscuras |
| Levi | Hojas dobles | Cable y propulsión | Giro de acero | Cortes encadenados |
| Mikasa | Cinta roja | Lanza relámpago | Espiral de bufanda | Lanzas en descenso |
| Saitama | Guante rojo | Puños consecutivos | Grietas de aterrizaje | Corredor de presión |
| Genos | Núcleo al rojo | Cañón con aros de enfoque | Doble escape | Pistones alternos |
| Gon | Anzuelo | Tres formas de Nen | Sedal curvado | Aura oscura y golpe final |
| Killua | Garras | Descarga entre blancos | Yoyós con hilo | Arcos de velocidad |
| Giorno | Puño con gema | Brotes de vida | Mariquitas guiadas | Sello y puños en bucle |
| Joseph Joestar | Bolas enlazadas | Hamon en abanico | Bocadillo de predicción | Clackers orbitando |
| Power | Martillo | Punta carmesí | Gotas que regresan | Martillo y ocho brotes de sangre |
| Sung Jin-Woo | Doble daga violeta | Portales de invocación | Velo de sombra | Corona, Igris y Beru |
| Yor | Estilete dorado | Rosas en espiral | Tacón y destello | Flores en cada ejecución |
| Fern | Proyectil violeta | Sello de disparo | Sello que se pliega | Doble matriz de impacto |

## Motor y pruebas

El motor común permite aplicar firmas a los puñetazos y vincular un efecto visual al jugador. La guardia de Maki muestra el radio real de 95. El glaciar de Todoroki y el puñetazo serio de Saitama muestran semianchos de 60 y 120, respectivamente.

Se probaron 84 acciones en dos calidades y cuatro momentos de la animación con Node y Canvas. La comparación con la tanda 01 cubrió 150 casos de los 36 personajes de anime, con variantes de Toji, Gon y Todoroki. Se comprobaron los impactos, estados y valores de combate del escenario de prueba, además del dibujo de zonas después de empaquetarlas. Pendientes de prueba en navegador real y en una partida de dos equipos.
