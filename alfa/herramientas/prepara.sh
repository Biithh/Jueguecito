#!/bin/bash
# Prepara las herramientas de la alfa en una carpeta temporal (no se sube nada). Una vez por sesión:
#   bash alfa/herramientas/prepara.sh            capturas (segundos)
#   bash alfa/herramientas/prepara.sh modelos    además Blender (bpy) y el horno de modelos: lanzarlo en segundo plano, son varios minutos y ~1,5 GB
T=${TALLER:-/tmp/asedio-taller}; mkdir -p $T/glb/propios $T/npm; cd $T || exit 1
python3 -c 'import PIL' 2>/dev/null || [ -x $T/py/bin/python ] || { python3 -m venv $T/py && $T/py/bin/pip -q install pillow; }
[ "$1" = modelos ] || { echo "listo: $T"; exit 0; }
[ -d npm/node_modules/three ] || (cd npm && npm init -y >/dev/null && npm i --silent @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 @gltf-transform/functions@4.5.1 meshoptimizer@1.3.0 sharp@0.35.6 three@0.188.0 three-mesh-bvh@0.10.1 esbuild@0.28.2)
[ -d rig/package ] || { mkdir -p rig && cd rig && npm pack --silent @nice2dev/assets-3d-games@1.1.0 >/dev/null && tar xzf *.tgz && cd ..; }   # esqueletos KayKit (CC0) que usan los modelos con piernas
command -v uv >/dev/null || python3 -m pip -q install uv --break-system-packages
[ -x bl/bin/python ] || { uv venv -q --python 3.13 bl && uv pip install -q --python bl/bin/python bpy==5.3.1 numpy pillow scipy shapely scikit-image; }
bl/bin/python -c 'import bpy, skimage, scipy; print("bpy", bpy.app.version_string)' && ls npm/node_modules/three/package.json rig/package/files >/dev/null && echo "listo con modelos: $T"
