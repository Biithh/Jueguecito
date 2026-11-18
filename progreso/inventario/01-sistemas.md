# Inventario · Sistemas compartidos

Grabaciones en `progreso/inventario/rondas/sistemas/` (hojas `*-hoja.png`). Listón: ulti del Rey Hielo = 9.

### Impactos de golpe (`impactos`)
Nota media: 3,5 · Nota mínima: 2
- **[4]** Destello del golpe (`e.flash` 0,08 s) — todo el sprite se pinta blanco plano; brusco, sin brillo aditivo ni halo.
- **[3]** Chispas de `damageEnemy` (3 partículas) — cuadraditos de 3 px casi invisibles; sin dirección del golpe.
- **[3]** Chispas de la bala al tocar (`burst` 2 partículas) — imperceptibles a escala normal.
- **[2]** Estrella/onda en el punto de impacto — no existe en el golpe genérico; solo algunas animaciones (`impactStar`/`impactBurst`).
- **[5]** Estrella de impacto de animaciones (`impactBurst`, puños y patadas) — se lee, pero es una estrella plana amarilla y breve.
- **[4]** Golpe crítico — solo cambia el número a amarillo; no hay destello, sonido ni sacudida propios.

### Reacción de los mobs al recibir daño (`reaccion`)
Nota media: 3,6 · Nota mínima: 2
- **[4]** Parpadeo blanco del cuerpo — plano y sin degradado; en los jefes ni siquiera conserva el volumen.
- **[5]** Luz de contorno blanca al ser golpeado — buena idea, pero 3 px durante 0,08 s apenas se ve.
- **[2]** Deformación / aplastamiento al recibir el golpe — no existe; el sprite no se encoge ni rebota.
- **[3]** Retroceso (`onHit` knock) — teletransporte instantáneo de unos px, sin deslizamiento ni polvo.
- **[4]** Vuelta a su sitio de los mobs anclados (muñecos/laboratorio) — camina de vuelta, correcto pero sin gracia.
- **[4]** Barra de vida al recibir daño — barra roja plana; baja de golpe, sin «daño fantasma» ni brillo.
- **[3]** Tanques, golems, élites y jefes (retroceso reducido o nulo) — no hay ningún gesto que compense la falta de empujón.

### Números de daño y textos flotantes (`textos`)
Nota media: 4,9 · Nota mínima: 3
- **[6]** Número normal (`addText` blanco) — salta al aparecer y tiene contorno; legible pero genérico.
- **[6]** Número crítico (amarillo, «!», más grande) — se distingue, pero sin brillo, giro ni sacudida.
- **[3]** Acumulación de números — se apilan en el mismo sitio y tapan la barra de vida y al mob.
- **[5]** Textos de estado («¡Congelado!», «Bloqueado», «¡Ejecutado!») — claros, pero todos con el mismo estilo plano.
- **[5]** Cura «+N» verde — se lee; sube y se desvanece sin más vida.
- **[5]** Avisos de personaje (`H.say`, `H.buff`: «¡Furia!»…) — grandes y legibles, sin entrada ni salida con estilo.
- **[4]** Salida de los textos — se desvanecen en el sitio, casi sin subir; desaparición sosa.

### Muerte del mob (efecto común de `killEnemy`) (`muerte`)
Nota media: 3,8 · Nota mínima: 2
- **[2]** Animación de morir — el mob desaparece de golpe en un fotograma; ni aplastamiento ni caída.
- **[4]** Estallido de partículas del color del mob — cuadraditos planos que se ven a ráfaga, sin trozos ni volumen.
- **[4]** Onda blanca de 0,22 s — fina y corta, apenas suma.
- **[4]** Mancha en el suelo (`decals`) — elipse plana del color oscuro; se lee, pero parece una pegatina.
- **[5]** Racha «×5 / ×10…» y tono que sube — buena idea; texto simple sin efecto de racha.
- **[4]** Gema de experiencia que suelta — rombo plano sin brillo ni rebote al salir.

### Temblor y destello de pantalla (`pantalla`)
Nota media: 4,7 · Nota mínima: 4
- **[5]** Temblor (`game.shake`) — desplazamiento aleatorio por fotograma: vibra, no tiene dirección ni amortiguación con rebote.
- **[4]** Destello de pantalla (`game.flash`) — velo crema uniforme que lava la imagen; sin viñeta ni color del efecto.
- **[5]** Daño al jugador (viñeta roja `hurtFlash`) — correcta y legible; plana, sin pulso.

### Anillos y ondas (`rings`, `H.nova`) (`ondas`)
Nota media: 3,8 · Nota mínima: 3
- **[4]** Onda genérica (`rings.push`) — círculo de trazo que crece lineal; sin *ease-out*, sin brillo interior ni distorsión.
- **[4]** Nova de evolución (`H.nova`: dos anillos + `burst`) — la usan decenas de evoluciones; legible pero de prototipo.
- **[3]** Relleno del anillo (16 % del color) — disco translúcido plano que ensucia el suelo.
- **[4]** Onda inversa (`H.pull`, aro que se cierra) — se entiende, pero es el mismo trazo plano.

### Motor de partículas (`burst`, `particles`) (`particulas`)
Nota media: 3,8 · Nota mínima: 3
- **[3]** Forma de las partículas — cuadrados de color sólido (círculos si >5 px); sin sprite suave ni estela.
- **[4]** Movimiento — línea recta sin gravedad, rozamiento ni altura falsa; todas iguales.
- **[4]** Mezcla aditiva global — brilla, pero sobre suelos claros el color se lava a blanco.
- **[4]** Límite y modo «bajo» (900 / 350, `autoFew`) — cumple rendimiento; al llenarse se cortan de golpe.
