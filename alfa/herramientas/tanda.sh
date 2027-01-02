#!/bin/bash
# Varias pruebas de alfa/pruebas en serie: nohup bash alfa/herramientas/tanda.sh /ruta/absoluta/salida.txt "plantel.js --de 0 --a 50" "choques.js --rapido" … &   (acaba en FIN)
O=$1; shift; cd "$(dirname "$0")/.." || exit 1; export NODE_PATH=$(npm root -g); : > $O
for c in "$@"; do echo "== $c" >> $O; timeout 400 node pruebas/$c 2>&1 | tail -6 | cut -c1-400 >> $O; done; echo FIN >> $O
