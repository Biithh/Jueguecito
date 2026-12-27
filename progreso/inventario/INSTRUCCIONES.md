> **Documento histórico (noviembre de 2026).** Son órdenes antiguas para subagentes. No seguirlas ni pasárselas a nadie.

# Instrucciones comunes de los subagentes de inventario

Trabajas en /home/user/Jueguecito (juego «Asedio»). Responde en español. Eres un subagente de INVENTARIO (no mejoras nada, NO tocas js/, css/, index.html, CLAUDE.md ni PROGRESO.md, y no haces commit).

Lee primero CLAUDE.md (entero, sobre todo «Reglas de calidad visual del juego»), NOTAS-REY-HIELO.md y herramientas/LEEME.md, y mira referencia/ulti_rey_hielo_momentos.png (la ulti del Rey Hielo = nota 9, el listón).

OBJETIVO: hacer el inventario en ÁRBOL de tu parte del juego, con una nota inicial del 1 al 10 en CADA subapartado, comparada con la ulti del Rey Hielo (9-10 = a su nivel; 7-8 = bien pero «normal», no vale; ≤6 = plano, cutre, de prototipo o tapa la acción). Sé muy crítico y sincero: lo normal es que casi todo esté por debajo de 9.

MÉTODO:
- Mira el código para saber QUÉ existe (todas las mecánicas con efecto visual), pero la nota sale de cómo SE VE: graba con herramientas/grabar.js y mira las hojas de contacto / PNG (no puedes ver el movimiento en un GIF; usa las hojas de 12 momentos y recortes). Guarda todo lo grabado en progreso/inventario/rondas/<tu-parte>/ (no se sube a git). No hace falta comparativa lado a lado en el inventario.
- Desglosa hasta el último nivel. Para habilidades: inicio, efecto/proyectil, impacto, reacción del enemigo, final. Añade cualquier otra mecánica con efecto visual (pasivas, transformaciones, invocaciones, estados que aplica, 2.ª habilidad C de evolución, mejoras con efecto propio...).
- Otros subagentes trabajan a la vez en otras partes: usa siempre tu propia carpeta de salida.

FORMATO DEL ARCHIVO (obligatorio, Markdown):
- Un encabezado `### <Nombre> (`id`)` por apartado (o el nombre del apartado si no es personaje), con debajo una línea: `Nota media: X · Nota mínima: Y`.
- Debajo, el árbol con viñetas anidadas, una por subapartado: `- **[N]** Nombre del subapartado — por qué esa nota en ≤ 15 palabras`.
- Al final del archivo, un bloque ```resumen con una línea por apartado: `id|rareza o tipo|media|mínima|nº de subapartados` (para personajes, id del personaje y su rareza).
- Nada de introducciones largas. Puedes añadir al final una sección «Observaciones» (≤ 10 líneas) con problemas generales vistos (fallos, errores de consola, cosas rotas).

AL TERMINAR devuélveme SOLO (≤ 8 líneas): la ruta del archivo, cuántos apartados y subapartados has puntuado, la media global, los 3 peores apartados y si viste algo roto.

GUARDA SOBRE LA MARCHA (obligatorio): escribe/actualiza tu archivo de salida al terminar CADA apartado (personaje, sistema, etc.), no al final. Si la sesión se corta por el límite de uso, el trabajo hecho tiene que quedar en el archivo. Si al empezar tu archivo ya existe, léelo y continúa por el primer apartado que falte (no repitas los hechos).
