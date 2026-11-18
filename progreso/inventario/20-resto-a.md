# Inventario — resto del juego (A): jugador, mobs, jefes, partida y mapas

<!-- Grabaciones en progreso/inventario/rondas/restoA/ (no se suben). Notas comparadas con la ulti del Rey Hielo (= 9). -->

## Mapas

Notas sacadas de capturas a pantalla entera (2 momentos + otra zona del mapa) con 8 mobs distintos encima
(zombi, corredor, tanque, escupidor, murciélago, espectro, araña, gólem). «Vida» se midió también comparando dos
fotogramas a 0,7 s: en casi todos los mapas cambia ≈1 % de la imagen (solo motas, lluvia o brillos).

### Mapas naturales oscuros (bosque, pantano, cristal, volcán, campamento)
Nota media: 6,3 · Nota mínima: 4

- **[7]** Bosque perdido (`bosque`)
  - **[7]** Suelo — hierba, flores, hojas y claros de luz; rico pero algo uniforme
  - **[8]** Decoración — copas de árbol con volumen, setas, flores y piedras luminosas
  - **[5]** Vida/animación — solo motas y luciérnagas; los árboles no se mueven
  - **[7]** Obstáculos — copas y rocas se leen bien, con sombra
  - **[5]** Legibilidad de mobs — corredor y araña oscuros se pierden entre la hierba
- **[6]** Pantano (`pantano`)
  - **[6]** Suelo — verde oscuro con charcas y nenúfares; bastante plano
  - **[6]** Decoración — juncos, troncos, hogueras; escasa y repetida
  - **[5]** Vida/animación — motas; el agua no ondula de forma visible
  - **[6]** Obstáculos — charcas poco marcadas, no se sabe si frenan
  - **[4]** Legibilidad de mobs — el espectro casi desaparece; araña y corredor se pierden
- **[6]** Cueva de cristal (`cristal`)
  - **[7]** Suelo — morado con grietas brillantes; buen ambiente
  - **[7]** Decoración — cristales cian y rosa con brillo
  - **[5]** Vida/animación — brillos casi estáticos
  - **[6]** Obstáculos — rocas pocas y poco destacadas
  - **[4]** Legibilidad de mobs — murciélago morado y espectro se funden con el suelo
- **[7]** Volcán (`volcan`)
  - **[8]** Suelo — roca oscura con grietas de lava naranja; muy buen contraste
  - **[7]** Decoración — charcos de lava con brillo, rocas
  - **[6]** Vida/animación — lava con algo de pulso, sin humo ni chispas fuertes
  - **[6]** Obstáculos — rocas negras poco visibles sobre negro
  - **[6]** Legibilidad de mobs — buena salvo espectro y araña sobre negro
- **[6]** Campamento Cristal (`camping`)
  - **[6]** Suelo — hierba verde con claros de luz; liso
  - **[6]** Decoración — tiendas, hogueras, árboles; poca variedad
  - **[7]** Vida/animación — hogueras y luciérnagas: el mapa con más movimiento (≈7 %)
  - **[6]** Obstáculos — cajas y troncos se leen, pero simples
  - **[6]** Legibilidad de mobs — correcta; araña oscura algo perdida

### Mapas claros o de colores planos (desierto, El Muro, laberinto, reino, Namek, mundo de cubos)
Nota media: 5,5 · Nota mínima: 3

- **[7]** Planeta de arena (`desierto`)
  - **[7]** Suelo — dunas con ondas y luz; bonito
  - **[7]** Decoración — esqueleto, rocas, tanque oxidado, brasas brillantes
  - **[5]** Vida/animación — brasas que brillan; sin arena volando
  - **[6]** Obstáculos — rocas se leen
  - **[7]** Legibilidad de mobs — buena; el espectro blanco destaca
- **[5]** El Muro (`nieve`)
  - **[5]** Suelo — blanco-azulado muy claro: deslumbra y contradice «suelos oscuros»
  - **[6]** Decoración — pinos nevados, montones de nieve, hielo
  - **[5]** Vida/animación — nieve cayendo suave
  - **[5]** Obstáculos — el muro de hielo no se aprecia en las capturas
  - **[3]** Legibilidad de mobs — el espectro es invisible; todo lo claro se pierde
- **[5]** Laberinto amarillo (`laberinto`)
  - **[5]** Suelo — moqueta amarilla plana con manchas
  - **[5]** Decoración — paredes amarillas simples, sin detalle
  - **[4]** Vida/animación — casi nada (luz fija)
  - **[6]** Obstáculos — paredes claras y con sombra
  - **[4]** Legibilidad de mobs — el espectro casi invisible sobre amarillo
- **[6]** Reino Champiñón (`reino`)
  - **[5]** Suelo — verde chillón y plano
  - **[7]** Decoración — setas rojas, bloques «?», ladrillos y tuberías con gracia
  - **[4]** Vida/animación — nada se mueve (monedas sin girar visible)
  - **[6]** Obstáculos — setas y tuberías claras
  - **[6]** Legibilidad de mobs — bien salvo espectro blanco sobre verde claro
- **[5]** Planeta Namek (`namek`)
  - **[5]** Suelo — islas verdes lisas sobre agua; muy plano
  - **[5]** Decoración — burbujas azules gigantes y casas-cúpula; poca
  - **[5]** Vida/animación — agua con ondas suaves
  - **[6]** Obstáculos — islas y agua claras
  - **[6]** Legibilidad de mobs — buena, fondo uniforme
- **[6]** Mundo de cubos (`cubos`)
  - **[6]** Suelo — bloques de hierba pixelados; fiel a la idea
  - **[6]** Decoración — árboles cúbicos, piedra, lava, flores
  - **[4]** Vida/animación — casi estático
  - **[6]** Obstáculos — se leen bien
  - **[6]** Legibilidad de mobs — buena salvo espectro con aura

### Mapas urbanos e interiores (ciudad, Shibuya, supermercado, nave, estación, Colegio de magia)
Nota media: 6,4 · Nota mínima: 4

- **[7]** Ciudad (`ciudad`)
  - **[7]** Suelo — asfalto con lluvia, pasos de cebra, líneas; buen ambiente
  - **[7]** Decoración — coches, edificios, farolas con luz
  - **[6]** Vida/animación — lluvia fina; los coches no circulan
  - **[7]** Obstáculos — edificios claros con volumen
  - **[7]** Legibilidad de mobs — buena en asfalto oscuro
- **[7]** Shibuya (`shibuya`)
  - **[8]** Suelo — el gran cruce de cebras en X es reconocible
  - **[6]** Decoración — escaparates y neones poco visibles fuera del cruce
  - **[5]** Vida/animación — lluvia ligera; sin pantallas ni neón animado
  - **[6]** Obstáculos — edificios oscuros que casi no se ven
  - **[7]** Legibilidad de mobs — buena sobre asfalto; peor sobre las cebras blancas
- **[6]** Supermercado (`super`)
  - **[6]** Suelo — baldosas blancas brillantes: rompe la regla de suelos oscuros
  - **[7]** Decoración — estanterías de colores, carros, números de pasillo
  - **[4]** Vida/animación — estático
  - **[7]** Obstáculos — estanterías claras
  - **[6]** Legibilidad de mobs — buena, pero el espectro blanco se pierde
- **[7]** Nave de carga (`nave`)
  - **[7]** Suelo — placas metálicas con remaches y franjas
  - **[7]** Decoración — cajas, contenedores, ojos de buey con luz
  - **[5]** Vida/animación — luces fijas
  - **[6]** Obstáculos — paredes finas y poco destacadas
  - **[7]** Legibilidad de mobs — buena
- **[6]** Estación de combate (`estrella`)
  - **[7]** Suelo — placas oscuras con luces rojas de vigilancia
  - **[6]** Decoración — torretas, consolas cian; repetidas
  - **[5]** Vida/animación — conos rojos de vigilancia, poco más
  - **[6]** Obstáculos — se leen
  - **[6]** Legibilidad de mobs — buena; el texto de la torreta tapa al jugador
- **[6]** Colegio de magia (`hogwarts`)
  - **[6]** Suelo — piedra marrón con poca textura
  - **[7]** Decoración — mesas largas con platos, velas flotantes, bancos
  - **[5]** Vida/animación — velas con brillo leve
  - **[6]** Obstáculos — mesas claras
  - **[6]** Legibilidad de mobs — correcta; mesas blancas distraen

### Mapas especiales (tren, barco, Ooo, Sanctum, El Laberinto, Parque jurásico, Coliseo)
Nota media: 6,2 · Nota mínima: 4

- **[7]** Tren en marcha (`tren`)
  - **[7]** Suelo — vagones con asientos azules, vías y campo a los lados
  - **[7]** Decoración — asientos, techo, puertas entre vagones
  - **[6]** Vida/animación — el campo pasa con lluvia; el tren no traquetea
  - **[7]** Obstáculos — asientos y paredes del vagón claros
  - **[6]** Legibilidad de mobs — los asientos azules compiten con los mobs
- **[7]** Barco en la tormenta (`barco`)
  - **[7]** Suelo — cubierta de tablas con lluvia y mar oscuro
  - **[7]** Decoración — cañones, mástil, cuerdas, bandera
  - **[8]** Vida/animación — el barco se balancea de verdad (toda la imagen se mueve)
  - **[6]** Obstáculos — cañones pequeños y poco destacados
  - **[7]** Legibilidad de mobs — buena sobre madera
- **[6]** La Tierra de Ooo (`ooo`)
  - **[6]** Suelo — zonas de hierba, dulce, hielo y fuego; verde muy plano
  - **[7]** Decoración — árboles, caminos amarillos, piruletas, arcoíris
  - **[5]** Vida/animación — géiseres en la zona de fuego; resto quieto
  - **[6]** Obstáculos — árboles y vallas legibles
  - **[4]** Legibilidad de mobs — el espectro es invisible sobre la hierba clara
  - **[7]** Monumentos (castillo de dulce, de hielo, de fuego, casa del árbol) — muy vistosos pero en vista frontal, no cenital
  - **[6]** Semitransparencia de monumentos — funciona, pero el jugador detrás apenas se distingue
  - **[7]** Cueva de Marceline (entrar, casa, lago) — bonita; muros de roca algo repetitivos
- **[5]** Sanctum (Los 100) (`sanctum`)
  - **[5]** Suelo — plaza blanca con círculos y parcelas de color planas
  - **[6]** Decoración — templo con columnas y banderas, árboles
  - **[4]** Vida/animación — estático
  - **[6]** Obstáculos — se leen
  - **[6]** Legibilidad de mobs — buena sobre blanco salvo el espectro
- **[5]** El Laberinto (El Claro) (`claro`)
  - **[5]** Suelo — hierba lisa con caminos de tierra en cruz
  - **[5]** Decoración — cajas y troncos simples
  - **[6]** Vida/animación — muros oscuros del laberinto con sombra; poco movimiento
  - **[6]** Obstáculos — muros grises enormes, poco detalle
  - **[4]** Legibilidad de mobs — el espectro casi invisible sobre verde claro
- **[6]** Parque jurásico (`jurasico`)
  - **[6]** Suelo — hierba oscura y caminos de tierra
  - **[7]** Decoración — puerta del parque, vallas eléctricas, letreros, árboles
  - **[5]** Vida/animación — nada destacable
  - **[6]** Obstáculos — vallas y árboles claros
  - **[7]** Legibilidad de mobs — buena
- **[5]** Coliseo romano (`coliseo`)
  - **[5]** Suelo — arena lisa con círculos concéntricos: plano
  - **[5]** Decoración — gradas solo en el borde, rejas, plataformas
  - **[4]** Vida/animación — estático, sin público
  - **[6]** Obstáculos — plataformas de madera claras
  - **[7]** Legibilidad de mobs — buena sobre arena

### Agencia del tiempo y sus 9 salas (`agencia` + eras)
Nota media: 5,0 · Nota mínima: 3

- **[6]** Oficina central (`agencia`)
  - **[6]** Suelo — baldosa marrón con algo de textura
  - **[6]** Decoración — mesas redondas, plantas, archivadores, relojes
  - **[5]** Vida/animación — puertas temporales con partículas
  - **[6]** Obstáculos — mesas claras
  - **[6]** Legibilidad de mobs — correcta
- **[5]** Prehistoria (`era-prehistoria`)
  - **[5]** Suelo — damero verde genérico
  - **[6]** Decoración — huesos, rocas, helechos, árboles
  - **[4]** Vida/animación — estático
  - **[5]** Obstáculos — pocos
  - **[6]** Legibilidad de mobs — correcta
- **[5]** Era vikinga (`era-vikinga`)
  - **[5]** Suelo — damero marrón genérico
  - **[6]** Decoración — escudos, runas, barriles con fuego
  - **[5]** Vida/animación — fuegos con brillo
  - **[5]** Obstáculos — pequeños
  - **[6]** Legibilidad de mobs — correcta
- **[5]** Edad Media (`era-medieval`)
  - **[4]** Suelo — damero gris plano
  - **[5]** Decoración — estandartes y cajas pequeñas
  - **[4]** Vida/animación — estático
  - **[5]** Obstáculos — columnas pequeñas
  - **[6]** Legibilidad de mobs — correcta
- **[4]** Futuro (`era-futuro`)
  - **[5]** Suelo — rejilla cian sobre azul oscuro
  - **[5]** Decoración — hologramas y cristales
  - **[5]** Vida/animación — resplandor que respira
  - **[5]** Obstáculos — se leen
  - **[3]** Legibilidad de mobs — el resplandor blanquecino lava a los mobs y al jugador
- **[5]** Lejano Oeste (`era-oeste`)
  - **[5]** Suelo — tierra con damero
  - **[6]** Decoración — saloon, banco, sheriff, carretas, cactus
  - **[4]** Vida/animación — estático
  - **[5]** Obstáculos — edificios planos
  - **[6]** Legibilidad de mobs — correcta
- **[4]** Antiguo Egipto (`era-egipto`)
  - **[4]** Suelo — damero arena plano
  - **[4]** Decoración — columnas grises sueltas
  - **[4]** Vida/animación — estático
  - **[5]** Obstáculos — columnas
  - **[3]** Legibilidad de mobs — espectro invisible sobre arena
- **[5]** Era glacial (`era-hielo`)
  - **[5]** Suelo — damero azul claro, muy luminoso
  - **[6]** Decoración — pinos, iglús, cristales brillantes
  - **[5]** Vida/animación — brillos rosas
  - **[5]** Obstáculos — iglús
  - **[5]** Legibilidad de mobs — mobs claros se pierden
- **[5]** Fin del mundo (`era-destruccion`)
  - **[5]** Suelo — damero gris con cráteres
  - **[5]** Decoración — chatarra, escombros, barriles ardiendo
  - **[5]** Vida/animación — fuegos con brillo
  - **[5]** Obstáculos — escombros pequeños
  - **[5]** Legibilidad de mobs — espectro casi invisible en gris
