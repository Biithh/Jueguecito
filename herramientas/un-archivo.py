# Monta la beta en un solo .html que se abre con doble clic (sin servidor ni descomprimir nada).
#   python3 herramientas/un-archivo.py salida.html [carpeta]      carpeta = beta (por defecto)
# Mete dentro los estilos, los scripts en su orden, las imágenes y las voces. Las imágenes y voces se sirven con RECURSO(ruta).
# Si no hay ninguna partida guardada, activa el modo developer (todos los personajes y Laboratorio): es la copia para probar.
import base64, json, pathlib, re, sys
raiz = pathlib.Path(__file__).resolve().parent.parent
salida, carpeta = pathlib.Path(sys.argv[1]), raiz / (sys.argv[2] if len(sys.argv) > 2 else 'beta')
TIPO = {'.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg'}
# sitios del código que piden un archivo: tienen que seguir existiendo, si no el montaje se para
CAMBIOS = {
    'js/01-nucleo.js': [("im.src = 'img/' + name + '.png'", "im.src = RECURSO('img/' + name + '.png')")],
    'js/19-voces.js': [('new Audio(`sonidos/${id}_${slot}.mp3`)', 'new Audio(RECURSO(`sonidos/${id}_${slot}.mp3`))')],
    'js/ciudadela.js': [("im.src = 'img/arte/' + name + '.webp'", "im.src = RECURSO('img/arte/' + name + '.webp')"), ("url = 'img/arte/ciudadela/' + k + '.webp'", "url = RECURSO('img/arte/ciudadela/' + k + '.webp')")],
}
def leer(ruta):
    t = (carpeta / ruta).read_text(encoding='utf-8-sig')
    for a, b in CAMBIOS.get(ruta, []):
        assert t.count(a) == 1, f'{ruta}: no encuentro «{a}»'
        t = t.replace(a, b)
    return t
seguro = lambda t: re.sub(r'<(/script|!--)', r'<\\\1', t, flags=re.I)
datos = {p.relative_to(carpeta).as_posix(): base64.b64encode(p.read_bytes()).decode() for p in sorted(carpeta.rglob('*')) if p.suffix in TIPO and p.parts[len(carpeta.parts)] in ('img', 'sonidos')}
arranque = '''
const RECURSO = (() => { const D = ''' + json.dumps(datos) + ''', T = ''' + json.dumps(TIPO) + ''', U = {};
  return r => { if (U[r]) return U[r]; if (!D[r]) return r; const b = atob(D[r]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); delete D[r]; return U[r] = URL.createObjectURL(new Blob([u], { type: T[r.slice(r.lastIndexOf('.'))] })); }; })();
try { if (!Object.keys(localStorage).some(k => k.startsWith('asedio_'))) { localStorage.setItem('asedio_ver', '3'); localStorage.setItem('asedio_dev', '1'); localStorage.setItem('asedio_todos', '1'); } } catch (e) {}
'''
h = (carpeta / 'index.html').read_text(encoding='utf-8-sig')
h = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>\n' + leer(m[1]) + '\n</style>', h)
n = len(re.findall(r'<script src="', h))
h = re.sub(r'<script src="([^"]+)"></script>', lambda m: '<script>\n' + seguro(leer(m[1])) + '\n</script>', h)
assert '<script src=' not in h and 'rel="stylesheet"' not in h
h = h.replace('<body>', '<body>\n<script>' + arranque + '</script>', 1)
salida.write_text(h, encoding='utf-8')
print(f'{salida} · {salida.stat().st_size / 1e6:.1f} MB · {n} scripts · {len(datos)} imágenes y voces')
