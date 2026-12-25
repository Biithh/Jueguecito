# Cortina de agua que cae: hebras que se trenzan, casan por los lados (512 px) y llevan 64 px repetidos para poder cortar sin saltos.
#   python -B salto.py salida.png      → guardar como img/arte/fx-salto.webp (calidad 88, con alfa)
import sys
import numpy as np
from PIL import Image
W, H = 512, 160; R = np.random.default_rng(41)
fx, fy = np.fft.fftfreq(W)[None, :], np.fft.fftfreq(H)[:, None]
def ruido(lx, ly):   # ruido que casa por los bordes, con manchas de lx × ly
    q = np.fft.ifft2(np.fft.fft2(R.normal(size=(H, W)))*np.exp(-2*np.pi**2*((fx*lx)**2+(fy*ly)**2))).real; return (q-q.mean())/q.std()
def ss(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
Y, X = np.mgrid[0:H, 0:W].astype(float); v = (Y+.5)/H*2-1
def lee(q, dy): y = (Y+dy) % H; a = np.floor(y).astype(int); f = y-a; x = X.astype(int); return q[a % H, x]*(1-f)+q[(a+1) % H, x]*f
def hebra(q, w): return np.exp(-(q/w)**2)   # línea fina donde el ruido cruza por cero
tuerce = 7*ruido(70, 16)+2.2*ruido(24, 7)
grandes, medias, finas = lee(ruido(66, 6.5), tuerce), lee(ruido(46, 3), tuerce*1.2), lee(ruido(30, 1.5), tuerce*1.3)
nudos = ss(-.2, 1.5, ruido(22, 6))
blanco = np.clip(.72*ss(.35, 1.7, grandes)+.5*ss(.7, 1.9, medias)+.5*hebra(medias, .16)*(.35+.65*nudos)+.34*ss(1, 2.2, finas)+.18*nudos, 0, 1)
hondo = ss(.4, 1.8, -grandes)*(1-blanco)
borde = 1-ss(.7, .99, np.abs(v)+.1*ruido(26, 9)+.05*ruido(9, 4))
# relieve: la luz llega de arriba a la izquierda
alto = 5*blanco+1.6*grandes; luz = np.clip(.5+.32*(np.roll(alto, -1, 0)-np.roll(alto, 1, 0))*-.5+.05*(np.roll(alto, -2, 1)-np.roll(alto, 2, 1)), 0, 1)
c = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)])/255.
m = lambda a, b, t: a*(1-t[..., None])+b*t[..., None]
rgb = m(m(np.broadcast_to(c('#5fbfe0'), (H, W, 3)), c('#1f7fae'), hondo), c('#f6fdff'), blanco); rgb = np.clip(rgb*(.76+.48*luz[..., None]), 0, 1)
al = np.clip(borde*(.62+.38*np.maximum(blanco, hondo)), 0, 1)
im = np.dstack([rgb, al]); im = np.concatenate([im, im[:, :64]], 1); Image.fromarray((im*255+.5).astype(np.uint8), 'RGBA').save(sys.argv[1])
