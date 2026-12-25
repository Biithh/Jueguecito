# Cortina de agua que cae: hebras que se trenzan, casan por los lados (512 px) y llevan 64 px repetidos para poder cortar sin saltos.
#   python -B salto.py salida.png          → img/arte/fx-salto.webp (calidad 88, con alfa)
#   python -B salto.py salida.png hervor   → img/arte/fx-hervor.webp: espuma que hierve al pie de un salto. 4×3 fotogramas de 256×192 en bucle; el agua cae por arriba y la espuma se va hacia abajo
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
im = np.dstack([rgb, al]); im = np.concatenate([im, im[:, :64]], 1)
if len(sys.argv) < 3: Image.fromarray((im*255+.5).astype(np.uint8), 'RGBA').save(sys.argv[1])

def hervor():
    from efectos import encaje, toma, A, B_, ss as S
    n, w, h = 12, 256, 192; hoja = Image.new('RGBA', (w*4, h*3)); y, x = np.mgrid[0:h, 0:w].astype(np.float32); u = (x-w/2)/(w/2)
    for k in range(n):
        f = k/n; an = 2*np.pi*f; z = np.full_like(x, .5+.09*np.cos(an)); z2 = np.full_like(x, .5+.09*np.sin(an)); capas = []
        for fase, peso in ((f, np.sin(np.pi*f)**2), ((f+.5) % 1, np.cos(np.pi*f)**2)):   # dos copias que avanzan y se relevan: bucle sin salto
            yy = y-fase*70; m = toma(B_, x/w*1.5+.2, yy/w*1.5, z); g = toma(A, x/w*.9+.6, yy/w*.9, z2)
            den = np.clip((1-S(26, 178, y+15*g))*1.06+.2*m*S(8, 60, y), 0, 1)*(1-S(.62, .97, np.abs(u)+.07*g+.05*m-.12*S(40, 170, y)))*S(-3, 9, y+4*m)*(1-S(.9, .99, np.abs(u)))*(1-S(165, 188, y)); capas.append((encaje(den, x+6*g+40, yy+90+6*m, 900+int(fase*0), k=.72), den, m, peso))
        a = sum(c[0]*c[3] for c in capas); den = sum(c[1]*c[3] for c in capas); m = sum(c[2]*c[3] for c in capas); luz = np.clip(.86+.16*den+.09*m-.12*(1-a), .55, 1); col = np.stack([luz*.92, luz*.985, luz], -1)
        hoja.paste(Image.fromarray((np.dstack([np.clip(col, 0, 1), np.clip(a*(.5+.5*den), 0, 1)])*255+.5).astype(np.uint8), 'RGBA'), (k % 4*w, k//4*h))
    return hoja
if sys.argv[2:] == ['hervor']: hervor().save(sys.argv[1])
