# CLAUDE.md — normas antiguas de calidad (movidas desde la raíz el 27-12-2026)

> Estaban en el `CLAUDE.md` de la raíz. Se guardan aquí para quien trabaje en la beta. **En `alfa/` no se aplican**: allí mandan
> `alfa/CLAUDE.md` y, mientras dure, `alfa/ENCARGO.md`.

## Reglas de calidad visual del juego

> Pedido por el usuario el 17-11-2026. La ulti del Rey Hielo («Tormenta de Rabia Helada») es el **LISTÓN DE
> REFERENCIA**: el nivel mínimo de calidad para TODO el juego (personajes, mobs, base, interfaz, menús, sonidos…).
> Referencia: `NOTAS-REY-HIELO.md` y `referencia/ulti_rey_hielo.gif` (78 fotogramas a 150 ms) y
> `referencia/ulti_rey_hielo_momentos.png`. El avance se lleva en `PROGRESO.md`.

### Cómo vamos a trabajar (modo ahorro, cambiado por el usuario el 18-11-2026)
El modo con muchos subagentes en paralelo y revisor automático **gastaba el límite de 5 horas del plan Pro en una
hora**. Se sustituye por este modo, con la **misma exigencia de calidad**:

1. **Sin subagentes.** Se trabaja en la sesión principal, **una cosa cada vez** (un personaje o un sistema), con
   **Opus**.
2. **El usuario elige** qué toca. Antes de empezar, se le dice qué se va a mejorar y un coste aproximado (un personaje
   completo ≈ 20-30 % de la ventana de 5 h).
3. **El usuario es el revisor.** Al terminar se le enseñan los GIFs y las hojas de momentos clave, y él aprueba o
   pide cambios. Ya no hay subagente revisor.
4. Para gastar poco: leer solo el código del personaje o sistema en cuestión; juzgar con **hojas de contacto
   pequeñas y recortes con zoom** (las imágenes grandes son lo más caro); no rehacer el inventario completo
   (`progreso/inventario/` queda como referencia parcial).
5. Al terminar cada cosa: actualizar `PROGRESO.md`, **un commit solo de eso**, subirlo y avisar al usuario para que
   haga **/clear** antes de la siguiente (una conversación larga encarece cada mensaje).
6. Todo tiene que poder retomarse leyendo `CLAUDE.md`, `NOTAS-REY-HIELO.md` y `PROGRESO.md`.

### Principio básico: desglose completo
Cada apartado tiene subapartados, y cada subapartado puede tener los suyos. Bajar siempre hasta el último nivel y
hacer que **cada** subapartado llegue al nivel, no solo el apartado en general. Ejemplos:
- Un personaje → ataque normal, habilidad principal, habilidad secundaria, ulti, pasiva y estados que aplica.
  - Cada habilidad → inicio (cómo se lanza), el proyectil o efecto en sí, el impacto, la reacción del enemigo y el
    final (cómo desaparece).
- Los mobs → cada tipo de mob → aparecer, moverse, atacar, recibir daño, morir y cada estado (congelado,
  quemado…).
- La base → cada zona → en reposo, al acercarte, al usarla y la transición al salir.
- La interfaz → cada menú, ventana, botón, barra y texto → aparecer, reaccionar al ratón o al toque, pulsarlo y
  desaparecer.

Son solo ejemplos: se aplica a cualquier cosa del juego que tenga partes. Si un apartado está muy bien pero uno de
sus subapartados está flojo, el apartado **no** está terminado.

### Orden de trabajo (138 personajes)
1. Primero, los **sistemas compartidos** que usan muchos personajes: impactos, estados (congelar, quemar,
   ralentizar…), reacción de los mobs al recibir daño, partículas, proyectiles y temblor de pantalla. Cada sistema
   compartido cuenta como un apartado.
2. Después, los **personajes uno a uno**: los de rareza más alta primero y, dentro de cada rareza, los que tengan
   peor nota en el inventario.
3. Al final, **el resto del juego** (base, mobs, interfaz, menús…). Las cosas pequeñas y parecidas entre sí (por
   ejemplo, todos los botones de un mismo menú) pueden ir juntas en un apartado, pero tienen que llegar igualmente
   al nivel.

Cada personaje es un apartado completo, con todas sus habilidades al nivel. **No juntar varios personajes en un
mismo apartado** para ir más rápido.

### La regla de calidad
No se puede dar un apartado por terminado hasta que todos sus subapartados lleguen al nivel:
1. **Mínimo 3 rondas de mejora.** En cada ronda: ejecutar el juego, usar todo lo que se esté mejorando y grabar
   GIFs o secuencias de fotogramas seguidos (una captura suelta no enseña el movimiento). No juzgar mirando el
   código: mirar cómo se ve de verdad.
2. Poner el GIF de lo que se mejora **al lado del GIF de referencia del Rey Hielo** y compararlos con sinceridad.
3. Puntuar cada subapartado del 1 al 10. Para cada nota, escribir:
   - por qué se le da esa nota;
   - **como mínimo 2 puntos débiles** que todavía tenga, AUNQUE la nota sea un 9 o un 10. Si no se encuentra
     ninguno, es que no se ha mirado bien.
4. Qué significa cada nota:
   - **9-10**: al nivel de la ulti del Rey Hielo o por encima. Varias capas de efectos, movimiento fluido, se siente
     potente y un jugador lo grabaría para enseñarlo.
   - **7-8**: bien hecho, pero un jugador lo vería «normal». **NO vale.**
   - **6 o menos**: plano, cutre, de prototipo, o tapa la acción.
5. Mejorar todo lo que esté por debajo de 9. Si después de 3 rondas algo sigue por debajo, seguir haciendo rondas.
   Hacer las 3 rondas no da permiso para terminar: lo que da permiso es que **todo** tenga un 9 o más.
6. El revisor es el usuario: se le enseñan los GIFs al terminar.
7. Ser muy crítico con uno mismo. Ponerse notas altas para acabar antes es lo peor que se puede hacer: el usuario
   prefiere que se tarde más a que se entregue algo mediocre.

### Comprobación final de cada apartado (escribirla siempre)
- ¿Se ha desglosado el apartado en TODOS sus subapartados, hasta el último nivel? (sí/no)
- ¿Se han hecho como mínimo 3 rondas con GIFs reales en todas? (sí/no)
- ¿Todos los subapartados tienen un 9 o más, y el usuario lo ha aprobado? (sí/no)
- ¿Se ha comparado cada cosa al lado del GIF de referencia del Rey Hielo? (sí/no)
- ¿Los efectos dejan ver bien a los mobs, al jugador y la interfaz? (sí/no)
- ¿Lo que se ve coincide con la zona real donde hace daño? (sí/no)
- ¿Va fluido en el caso más exigente (varios jugadores y muchos mobs a la vez) y en pantalla de móvil? (sí/no)
- ¿Sigue funcionando todo lo demás, incluida la ulti del Rey Hielo tal como estaba? (sí/no)

Si alguna respuesta es «no», el apartado **no** está terminado: hay que volver a hacer rondas.

### Paso 1 — Inventario en forma de árbol
El inventario (en `PROGRESO.md`) es un árbol: cada apartado con todos sus subapartados, hasta el último nivel.
Incluye como mínimo:
- Los sistemas compartidos (impactos, estados, reacción de mobs, partículas, proyectiles, temblor de pantalla…).
- Cada personaje jugable con todo lo que tiene (ataque normal, habilidad principal, habilidad secundaria, ulti,
  pasiva, estados y cualquier otra mecánica con efecto visual), cada cosa desglosada en sus partes.
- Todo lo demás: movimiento del personaje, recibir daño, morir, reaparecer, subir de nivel, recoger cosas, cada
  tipo de mob, la base y cada una de sus zonas, menús, ventanas, botones, barras de vida, textos en pantalla,
  transiciones entre pantallas y los sonidos de cada cosa.
- Al lado de cada subapartado, una nota del 1 al 10 de cómo está ahora, comparada con la ulti del Rey Hielo.

Los apartados se ordenan según el orden de trabajo de arriba.

### Personajes
- Cada personaje tiene su propia identidad. Usar la columna «Inspirado en» de la tabla de personajes: investigar los
  poderes y la personalidad de ese personaje y hacer que todo sea lo más fiel posible, igual que se hizo con el Rey
  Hielo y el episodio «Princess Potluck».
- **Prohibido reciclar los efectos del Rey Hielo cambiándoles el color.** Cada personaje se ve y se siente distinto.
- Las habilidades de un mismo personaje son distintas entre sí, pero con un estilo común que deje claro que son del
  mismo personaje.
- **No cambiar daños, tiempos de recarga ni el equilibrio del juego.** Si algo debería cambiar, se apunta en
  `PROGRESO.md` como propuesta y no se toca.
- El Rey Hielo también entra: revisar todos sus subapartados (ataque normal, habilidad principal, habilidad
  secundaria, pasiva…) para que estén al nivel de su ulti. **Su ulti NO se toca: es la referencia.**

**Lista de calidad de personajes** (puntuar cada subapartado por separado):
- **Ataque normal**: tiene fuerza, se nota cuándo golpea y es agradable de usar mil veces sin cansar ni saturar la
  pantalla.
- **Habilidad principal**: espectacular, con varias capas de efectos (luz, partículas, ondas, trozos, temblor de
  pantalla si toca), con inicio, desarrollo y final.
- **Habilidad secundaria**: igual de cuidada que la principal, con su propia personalidad.
- **Ulti**: el momento «wow» del personaje, igual de impresionante que la tormenta del Rey Hielo pero a su manera.
- **Pasiva**: se entiende a simple vista y tiene su efecto visual propio.
- **Impactos**: cada golpe se siente, con destello, partículas y reacción del enemigo.
- **Estados**: se ven claros, con animación de entrada, mientras duran y de salida (como el cubo que se agrieta y
  estalla).
- **Legibilidad**: por espectacular que sea, en todo momento se ve dónde están los mobs, el jugador y la interfaz,
  y se entiende dónde hace daño.
- **Personalidad**: se reconoce al personaje y tiene gracia.
- **Efecto «wow»**: ¿un jugador se quedaría impresionado viéndolo por primera vez?
- **Rendimiento**: fluido en el caso más exigente.

**Lista de calidad de sistemas compartidos y resto del juego:**
- **Fluidez**: nada aparece ni desaparece de golpe; todo entra y sale con su animación.
- **Respuesta**: cada acción del jugador tiene una reacción visual clara y satisfactoria.
- **Vida**: la base, los portales, los mobs y los menús se sienten vivos, con detalles en movimiento, pero sin
  molestar ni distraer.
- **Coherencia**: todo el juego parece hecho por el mismo equipo, con un estilo unificado.
- **Legibilidad, efecto «wow» y rendimiento**, igual que en los personajes.

### Revisión final de todo el juego
Cuando todo esté hecho, se juega una partida completa con cada personaje y repasar
el árbol entero otra vez, subapartado por subapartado. Se arregla cualquier cosa que se haya quedado por debajo del
nivel, que desentone con el resto o que se haya roto por el camino, con el mismo método.

### Reglas generales
- **Un commit separado por apartado**, para poder deshacer uno sin perder los demás.
- **Rendimiento**: como el entorno no tiene tarjeta gráfica, medir cuánto sube el tiempo por fotograma con los
  efectos respecto al juego sin ellos (método de `NOTAS-REY-HIELO.md`, punto 4). Nada puede subirlo más que la ulti
  del Rey Hielo. Probar también el peor caso: varios jugadores usando ultis a la vez con muchos mobs. Todo tiene que
  respetar el ajuste de efectos en «bajo».
- Probar cada apartado también con una ventana del tamaño de un móvil.
- `PROGRESO.md` se actualiza al terminar cada apartado: el árbol, qué está hecho, las notas finales (propias y del
  revisor), las rutas de los GIFs, las propuestas de equilibrio y qué falta.
- No bajar el nivel conforme se avanza. Si en algún momento no se puede mantener, parar y avisar al usuario en vez
  de hacerlo peor.

### Al terminar todo el juego
Enseñar al usuario el árbol completo con la nota inicial y la nota final de cada subapartado, las propuestas de
equilibrio apuntadas y lo que no se haya podido dejar en 9, explicado con sinceridad.
