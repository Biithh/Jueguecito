# Saca las fotos de los mapas a 2 píxeles por unidad y las corta en baldosas (img/arte/mapas/<mapa>/ij.webp), que el juego pide según hacen falta (js/baldosas.js).
#   python nitidez.py carpeta_modelos [mapas…]     carpeta_modelos: la de Real-ESRGAN para ncnn (realesr-animevideov3-x2.param y .bin, github.com/xinntao/Real-ESRGAN)
#       ANTES=carpeta con la foto anterior: solo rehace las baldosas que han cambiado
#   python nitidez.py carpeta_modelos hojas [hojas…]     lo mismo para las hojas de piezas, sobre el propio archivo
# Entrada: img/arte/<mapa>.webp (1,2 px por unidad). Cada baldosa cubre 640 unidades y lleva 8 px de más por cada lado para que no se vean las juntas.
import sys, os, re, glob, time
import numpy as np, ncnn
from PIL import Image, ImageFilter
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); FOTOS = os.environ.get('FOTOS', A + '/img/arte'); E, L, B = 2, 640, 8
CAJA = {'claro': 1480, 'tren': 900}   # ancho en unidades de las que no cubren todo el mapa; el resto, 3200 (y 2200 las épocas)
net = ncnn.Net(); net.opt.num_threads = int(os.environ.get('HILOS', 3)); net.load_param(sys.argv[1] + '/realesr-animevideov3-x2.param'); net.load_model(sys.argv[1] + '/realesr-animevideov3-x2.bin')
def un(a):
    m = ncnn.Mat(np.ascontiguousarray(a.transpose(2, 0, 1).astype(np.float32) / 255)).clone(); ex = net.create_extractor(); ex.input('data', m); return np.array(ex.extract('output')[1], copy=True).transpose(1, 2, 0)
def doble(im, T=320, M=12):
    a = np.asarray(im); H, W = a.shape[:2]; o = np.zeros((H * 2, W * 2, 3), np.uint8); p = np.pad(a, ((M, M), (M, M), (0, 0)), 'reflect')
    for y in range(0, H, T):
        for x in range(0, W, T):
            h, w = min(T, H - y), min(T, W - x); r = un(p[y:y + h + 2 * M, x:x + w + 2 * M])[M * 2:(M + h) * 2, M * 2:(M + w) * 2]; o[y * 2:(y + h) * 2, x * 2:(x + w) * 2] = (np.clip(r, 0, 1) * 255 + .5).astype(np.uint8)
    return Image.fromarray(o)
def mapa(n, ancho):
    t = time.time(); f = Image.open(f'{FOTOS}/{n}.webp'); W = round(ancho * E); H = round(f.height * W / f.width); alfa = f.convert('RGBA').getchannel('A'); alfa = None if alfa.getextrema()[0] > 250 else alfa.resize((W, H), Image.LANCZOS); f = f.convert('RGB')
    g = Image.blend(f.resize((W, H), Image.BICUBIC), doble(f).resize((W, H), Image.LANCZOS), .86).filter(ImageFilter.UnsharpMask(1.1, 45, 2))   # un poco de la original para no perder el grano
    if alfa: g.putalpha(alfa)
    d = f'{A}/img/arte/mapas/{n}'; os.makedirs(d, exist_ok=True); [os.remove(q) for q in glob.glob(d + '/*.webp')]; P = L * E; peso = 0; g = np.asarray(g); g = np.pad(g, ((B, B), (B, B), (0, 0)), 'edge')
    for i in range(-(-W // P)):
        for j in range(-(-H // P)):
            q = f'{d}/{i}{j}.webp'; Image.fromarray(g[j * P:min(H, j * P + P) + 2 * B, i * P:min(W, i * P + P) + 2 * B]).save(q, quality=80, method=5); peso += os.path.getsize(q)
    print(n, W, H, 'alfa' if alfa else '', f'{peso / 1e6:.1f} MB', f'{time.time() - t:.0f} s', flush=True)
def cambios(n, ancho, antes):   # solo las baldosas que han cambiado respecto a la foto anterior: un minuto en vez de cinco
    from PIL import ImageChops
    t = time.time(); f = Image.open(f'{FOTOS}/{n}.webp'); o = Image.open(f'{antes}/{n}.webp'); assert f.size == o.size, 'otro tamaño: rehacer entera'; W = round(ancho * E); H = round(f.height * W / f.width); k = f.width / W; P = L * E; alfa = f.convert('RGBA').getchannel('A'); alfa = None if alfa.getextrema()[0] > 250 else alfa; f = f.convert('RGB'); d = ImageChops.difference(f, o.convert('RGB')).convert('L').filter(ImageFilter.GaussianBlur(2)); hechas = []
    for i in range(-(-W // P)):
        for j in range(-(-H // P)):
            c = [max(0, int((i * P - B) * k)), max(0, int((j * P - B) * k)), min(f.width, int(((i + 1) * P + B) * k) + 1), min(f.height, int(((j + 1) * P + B) * k) + 1)]
            if d.crop(c).getextrema()[1] < 9: continue
            M = 24; e = [max(0, c[0] - M), max(0, c[1] - M), min(f.width, c[2] + M), min(f.height, c[3] + M)]; r = f.crop(e); w, h = round(r.width / k), round(r.height / k); g = Image.blend(r.resize((w, h), Image.BICUBIC), doble(r).resize((w, h), Image.LANCZOS), .86).filter(ImageFilter.UnsharpMask(1.1, 45, 2))
            if alfa: g.putalpha(alfa.crop(e).resize((w, h), Image.LANCZOS))
            q = f'{A}/img/arte/mapas/{n}/{i}{j}.webp'; T = Image.open(q).size; a = np.asarray(g); x0, y0 = round(i * P - B - e[0] / k), round(j * P - B - e[1] / k); a = np.pad(a, ((B * 2, B * 2), (B * 2, B * 2), (0, 0)), 'edge')[y0 + B * 2:, x0 + B * 2:][:T[1], :T[0]]; assert a.shape[:2] == (T[1], T[0]), (a.shape, T); Image.fromarray(a).save(q, quality=80, method=5); hechas.append(f'{i}{j}')
    print(n, len(hechas), 'baldosas:', *hechas, f'{time.time() - t:.0f} s', flush=True)
def suma(z, r):   # suma de la ventana de radio r alrededor de cada punto
    for e in (0, 1): z = np.moveaxis(z, e, 0); k = np.cumsum(np.concatenate([np.zeros((r + 1,) + z.shape[1:]), z, np.zeros((r,) + z.shape[1:])]), 0); z = np.moveaxis(k[2 * r + 1:] - k[:-2 * r - 1], 0, e)
    return z
def hoja(n):   # hojas de piezas (árboles, muebles, muros…): se dejan a 2 px por unidad (2080 de ancho; el juego mide siempre por el ancho). Las sueltas de un árbol, al doble de unidad
    t = time.time(); q = f'{FOTOS}/{n}.webp'; f = Image.open(q); W = 2080 if n not in SUELTA else SUELTA[n]
    if f.width >= W: return print(n, 'ya estaba')
    H = round(f.height * W / f.width); alfa = f.convert('RGBA').getchannel('A'); alfa = None if alfa.getextrema()[0] > 250 else alfa; c = np.asarray(f.convert('RGB')).astype(np.float32)
    if alfa:   # el color de los bordes se extiende por lo transparente, para que no salga un reborde oscuro
        m = (np.asarray(alfa) > 200).astype(np.float32)[..., None]; base = c * m; w = m.copy(); o = base.copy()
        for r in (2, 5, 12, 40): u, v = suma(base, r), suma(m, r); g = (w < .5) & (v > .5); o = np.where(g, u / np.maximum(v, .5), o); w = np.where(g, 1, w)
        semi = (np.asarray(alfa) > 8)[..., None] & (m < .5); c = np.where(m > .5, c, np.where(semi, c * .5 + o * .5, o))
    f = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)); g = Image.blend(f.resize((W, H), Image.BICUBIC), doble(f).resize((W, H), Image.LANCZOS), .86).filter(ImageFilter.UnsharpMask(1, 40, 2))
    if alfa: a = Image.merge('RGB', [alfa] * 3); g.putalpha(Image.blend(alfa.resize((W, H), Image.BICUBIC), doble(a).resize((W, H), Image.LANCZOS).getchannel('G'), .8))
    g.save(os.environ.get('SAL', FOTOS) + f'/{n}.webp', quality=82, method=5); print(n, W, H, f'{time.time() - t:.0f} s', flush=True)
SUELTA = {'bosque-roble': 1300, 'nieve-rojo': 1200, 'ooo-fuerte': 1400, 'pantano-mangle': 1200, 'tren-paisaje': 0, 'claro': 0}
if len(sys.argv) > 2 and sys.argv[2] == 'hojas':
    for n in sys.argv[3:] or [os.path.basename(q)[:-5] for q in sorted(glob.glob(FOTOS + '/*-piezas.webp') + glob.glob(FOTOS + '/laberinto-*.webp') + glob.glob(FOTOS + '/claro-*.webp'))] + ['camping-copas', 'jurasico-dinos', 'epocas', 'gente', 'aves', 'bosque-roble', 'nieve-rojo', 'ooo-fuerte', 'pantano-mangle']:
        if not n.endswith('-s'): hoja(n)
    sys.exit()
todos = [os.path.basename(q)[:-7] for q in sorted(glob.glob(A + '/img/arte/*-s.webp'))]; todos = [n for n in todos if os.path.exists(f'{FOTOS}/{n}.webp')]
for n in sys.argv[2:] or todos: an = CAJA.get(n) or (2200 if n.startswith('era_') else 3200); cambios(n, an, os.environ['ANTES']) if os.environ.get('ANTES') else mapa(n, an)
