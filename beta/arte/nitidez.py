# Saca las fotos de los mapas a 2 píxeles por unidad y las corta en baldosas (img/arte/mapas/<mapa>/ij.webp), que el juego pide según hacen falta (js/baldosas.js).
#   python nitidez.py carpeta_modelos [mapas…]     carpeta_modelos: la de Real-ESRGAN para ncnn (realesr-animevideov3-x2.param y .bin, github.com/xinntao/Real-ESRGAN)
# Entrada: img/arte/<mapa>.webp (1,2 px por unidad). Cada baldosa cubre 640 unidades y lleva 8 px de más por cada lado para que no se vean las juntas.
import sys, os, re, glob, time
import numpy as np, ncnn
from PIL import Image, ImageFilter
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); FOTOS = os.environ.get('FOTOS', A + '/img/arte'); E, L, B = 2, 640, 8
CAJA = {'claro': 1480, 'tren': 900}   # ancho en unidades de las que no cubren todo el mapa; el resto, 3200 (y 1600 las épocas)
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
todos = [os.path.basename(q)[:-7] for q in sorted(glob.glob(A + '/img/arte/*-s.webp'))]; todos = [n for n in todos if os.path.exists(f'{FOTOS}/{n}.webp')]
for n in sys.argv[2:] or todos: mapa(n, CAJA.get(n) or (1600 if n.startswith('era_') else 3200))
