"""Mapas propios de la beta → juego: python empaqueta.py [mapa foto.png [calidad [techo]]]  Usa las herramientas de alfa/arte/empaquetar.py pero escribe en beta/ y en js/mapas-propios-datos.js."""
import sys, os, json, glob
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(A, '..', '..', 'alfa', 'arte')); sys.dont_write_bytecode = True
import empaquetar as e
e.OUT = os.path.join(A, '..', 'img', 'arte'); MAPAS = ['olimpo', 'duat', 'maravillas', 'atlantida', 'bifrost', 'nautilus', 'oz']+['era_'+k for k in ('oficina', 'prehistoria', 'vikinga', 'medieval', 'futuro', 'oeste', 'egipto', 'hielo', 'destruccion')]; a = sys.argv[1:]
if len(a) > 1: e.foto(a[0], a[1], int(a[2]) if len(a) > 2 else 84, float(a[3]) if len(a) > 3 else 0)
D = {m: e.tapar(json.load(open(os.path.join(A, 'datos', m+'.json'))), nom=m) for m in MAPAS if os.path.exists(os.path.join(e.OUT, m+'.webp')) and os.path.exists(os.path.join(A, 'datos', m+'.json'))}
open(os.path.join(A, '..', 'js', 'mapas-propios-datos.js'), 'w', encoding='utf8').write("'use strict';\n// Generado por arte/empaqueta.py: colisiones, luces, fuegos y santuarios (altar) de los mapas propios de la beta.\nObject.assign(FT_DATA, {\n"+',\n'.join('  '+k+': '+json.dumps(v, separators=(',', ':'), ensure_ascii=False) for k, v in D.items())+'\n});\n')
print({k: (len(v['sol']), len(v['agua']), len(v.get('altar', []))) for k, v in D.items()})
