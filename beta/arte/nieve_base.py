"""Nieve sobre los prados de la base (solo en Navidad). Sale de las propias baldosas de la foto: allí donde hay hierba pone un manto con relieve, más hondo
en medio y roto en los bordes, y conserva las sombras. Hojas transparentes a 1 px por unidad: img/arte/ciudadela/n<ij>.webp y nieve-isla.webp (menú).
python nieve_base.py  (repetir si cambia la foto de la base)"""
import os, numpy as np
from PIL import Image, ImageFilter
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'arte'); W, H = 3200, 2300
F = np.zeros((H, W, 4), np.uint8)
for i in range(5):
    for j in range(4): F[j*575:j*575+575, i*640:i*640+640] = np.asarray(Image.open(f'{D}/ciudadela/{i}{j}.webp').convert('RGBA').resize((640, 575), Image.LANCZOS))
f = F[..., :3].astype(np.float32)/255; r, g, b = f[..., 0], f[..., 1], f[..., 2]
des = lambda a, s: np.asarray(Image.fromarray(np.clip(a*255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s))).astype(np.float32)/255
def ruido(paso, sd):
    q = np.random.default_rng(sd).random((H//paso+3, W//paso+3)).astype(np.float32); return np.asarray(Image.fromarray(q).resize((W, H), Image.BICUBIC))
hierba = ((g > r*1.12) & (g > b*1.35) & (g < .74) & (F[..., 3] > 200)).astype(np.float32)   # verde de hierba (no el verde liso de los juegos)
X, Y = np.meshgrid(np.arange(W)-300, np.arange(H)-300)
for x0, y0, x1, y1 in ((380, 420, 1000, 830), (1230, 1320, 1650, 1660), (480, 1330, 860, 1660), (820, 1200, 900, 1300)): hierba[(X > x0) & (X < x1) & (Y > y0) & (Y < y1)] = 0   # suelos de videojuego: se quedan como son
m = des(hierba, 5); m = np.clip((m-.42)/.3, 0, 1); m = des(m, 3)
n = ruido(150, 3)*.55+ruido(61, 4)*.3+ruido(23, 5)*.15+ruido(9, 6)*.05; borde = des(m, 16)
h = np.clip((borde*1.05+n*.95-.94)/.2, 0, 1)*m   # altura del manto: claros de hierba donde el ruido baja
al = np.clip(h*2.2, 0, 1); al = al*al*(3-2*al)
R = des(np.clip(h, 0, 1), 5)*7+des(n, 3)*9+ruido(5, 8)*.12; gy, gx = np.gradient(R); luz = np.clip(.5-(gx+gy)*2.1, 0, 1)   # luz de arriba a la izquierda
lum = des((f.mean(2)), 14); base = des(np.where(hierba > 0, f.mean(2), .27), 30); som = np.clip(lum/np.maximum(base, .12), .5, 1.06)
sh, cl = np.array([.60, .72, .92]), np.array([.985, .99, 1.])
c = (sh+(cl-sh)*np.clip(luz*.95+.18, 0, 1)[..., None])*np.clip(som, .62, 1.02)[..., None]
bri = np.random.default_rng(9).random((H, W)) > .9988; c[bri] = 1
O = np.dstack([np.clip(c, 0, 1), al*(F[..., 3]/255.)]); O = (O*255).astype(np.uint8); O[..., :3][O[..., 3] == 0] = 235; I = Image.fromarray(O, 'RGBA'); t = 0
for i in range(5):
    for j in range(4): p = f'{D}/ciudadela/n{i}{j}.webp'; I.crop((i*640, j*575, i*640+640, j*575+575)).save(p, quality=74, method=6, alpha_quality=80); t += os.path.getsize(p)
I.resize((1600, 1150), Image.LANCZOS).save(f'{D}/nieve-isla.webp', quality=72, method=6, alpha_quality=70); print(t//1024, 'KB +', os.path.getsize(f'{D}/nieve-isla.webp')//1024)
