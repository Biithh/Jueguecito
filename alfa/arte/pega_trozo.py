"""Pega en la foto de un mapa solo lo que ha cambiado en un trozo renderizado aparte (misma escala, 1.2).
python -B pega_trozo.py cristal salida.png 1840,1350=trozo.png [520,1100=otro.png …]   ·   después: python empaquetar.py cristal salida.png 88
En los bordes del recuadro la foto no cambia. Conserva la transparencia. Umbral: UMBRAL=20 (diferencia de color que cuenta como cambio)."""
import sys, os, numpy as np
from PIL import Image, ImageFilter
A = os.path.dirname(os.path.abspath(__file__)); K = float(os.environ.get('K', 1.2)); U = int(os.environ.get('UMBRAL', 20))
F = Image.open(os.path.join(A, '..', 'img', 'arte', sys.argv[1]+'.webp')); modo = F.mode; F = F.convert('RGBA')
for q in sys.argv[3:]:
    c, f = q.split('='); x, y = [round(float(v)*K) for v in c.split(',')]; T = Image.open(f).convert('RGBA'); V = F.crop((x, y, x+T.width, y+T.height)); T.putalpha(V.getchannel('A')) if modo == 'RGB' else None
    d = np.abs(np.asarray(T.filter(ImageFilter.GaussianBlur(1.6)), int)-np.asarray(V.filter(ImageFilter.GaussianBlur(1.6)), int)).max(2) > U
    m = Image.fromarray((d*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(4)); a = np.asarray(m, float); h, w = a.shape
    b = np.minimum(np.minimum(np.arange(w), np.arange(w)[::-1])[None], np.minimum(np.arange(h), np.arange(h)[::-1])[:, None]); m = Image.fromarray((a*np.clip(b/10, 0, 1)).astype('uint8'))
    F.paste(T, (x, y), m); print(f, 'cambia', round(float((a > 128).mean())*100, 1), '%')
F.convert(modo).save(sys.argv[2])
