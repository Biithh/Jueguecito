#!/bin/sh
# Avisa de los dibujos y sonidos de la beta que se pisan: dos archivos que definen la misma zona (V.nombre), estado (J.nombre) o sonido (suena('nombre'))
# dejan sin efecto al primero, sin ningún error. Tiene que salir vacío. Pasarlo antes de subir.
cd "$(dirname "$0")/../beta/js" || exit 1
cat *.js | grep -oE "(^|[^A-Za-z_.])[VJ]\.[A-Za-z0-9_]+ *= *[^=]" | sed -E 's/^[^VJ]*//; s/ *=.*//' | sort | uniq -d
cat *.js | grep -oE "\bsuena\('[A-Za-z0-9_]+'" | sort | uniq -d
# y las técnicas F.nombre
cat *.js | grep -oE "(^|[^A-Za-z_.]|Nuevas\.)F\.[A-Za-z0-9_]+ *= *[^=]" | sed -E "s/^[^F]*//; s/ *=.*//" | grep -v innerHTML | sort | uniq -d
