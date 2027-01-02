#!/bin/bash
# Rehace un modelo y lo fotografía: bash alfa/herramientas/modelo.sh <guion de arte/tresd sin .py> <nombre en heroes.mjs> <foto.jpg> [vista]
# Ejemplos: gorila rbgorila · tigre rbtigre · golem golemHeroe · dragonfuego dragonfuego. Antes, prepara.sh modelos.
# Si el guion de Python falla, NO se cuece nada. El aviso «Mesh … is not valid» al exportar no importa si la foto sale bien.
T=${TALLER:-/tmp/asedio-taller}; A=$(cd "$(dirname "$0")/.." && pwd); O=$(realpath -m "${3:-modelo.jpg}"); export RIG=$T/rig/package/files/
cd $A/arte/tresd && timeout 300 $T/bl/bin/python -B $1.py $T/glb/propios/$1.glb > $T/modelo.log 2>&1 || { tail -5 $T/modelo.log; exit 1; }
cd $A && timeout 110 node arte/tresd/cuece.mjs arte/tresd/heroes.mjs $T/npm/node_modules $T/glb $2 | grep -v prune
NODE_PATH=$(npm root -g) timeout 60 node herramientas/ver.js "m=$2&${4:-v=0}" "$O"
