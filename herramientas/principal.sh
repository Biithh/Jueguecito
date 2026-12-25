#!/bin/bash
# La página principal (index.html de la raíz) ES el juego de beta/: el mismo HTML, cargando los archivos desde beta/ (<base>). Repetirlo cada vez que cambie beta/index.html
cd "$(dirname "$0")/.." && python3 - <<'P'
s = open('beta/index.html', encoding='utf8').read(); import re
assert s.count('<head>') == 1; s = s.replace('<head>', '<head>\n<!-- generado con herramientas/principal.sh a partir de beta/index.html: no editar a mano -->\n<base href="beta/">'); s = re.sub('<title>.*?</title>', '<title>Asedio</title>', s, count=1); open('index.html', 'w', encoding='utf8').write(s)
P
