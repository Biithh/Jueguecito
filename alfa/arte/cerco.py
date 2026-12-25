# Muro de energía que encierra el combate con un jefe: cortinas de luz como una aurora, plegadas sobre el borde y con rayos que se escapan hacia fuera.
#   python -B cerco.py salida.png   → img/arte/fx-cerco.webp (calidad 88, con alfa)
# Gajo de 60° (radio del borde = 470, de 430 a 640) que casa consigo mismo al repetirlo seis veces. Arriba, dos cuerpos en gris (los tiñe el juego); abajo, el corazón blanco de cada uno.
import sys
import numpy as np
from PIL import Image
E, R0, R1, B, ARC = 1.5, 430, 640, 470, np.pi/3
W, H = int(660*E), int(276*E)
yy, xx = np.mgrid[0:H, 0:W]+.5; X = xx/E-330; Y = -642+yy/E
r = np.hypot(X, Y); u = np.arctan2(X, -Y)/ARC+.5   # u: 0-1 dentro del gajo (se sale un poco para fundir con el vecino)
sol = .02; peso = np.clip((u+sol)/(2*sol), 0, 1)*np.clip((1+sol-u)/(2*sol), 0, 1)
def ss(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def onda(rg, k0, k1, beta):   # curva suave que casa cada gajo
    k = np.arange(k0, k1); a = rg.normal(size=(2, len(k)))*k**-beta; f = lambda v: sum(a[0, i]*np.cos(2*np.pi*q*v)+a[1, i]*np.sin(2*np.pi*q*v) for i, q in enumerate(k)); s = np.std(f(np.linspace(0, 1, 900))); return lambda v: f(v)/s
def aurora(sd, capas):
    rg = np.random.default_rng(sd); cuerpo = np.zeros((H, W)); nucleo = np.zeros((H, W))
    for amp, largo, al in capas:
        pl, ra, rf, le = onda(rg, 1, 7, .9), onda(rg, 6, 60, .55), onda(rg, 40, 190, .3), onda(rg, 2, 14, .7)
        v = u+(r-B)*.00016*np.sin(2*np.pi*u*2+sd)   # los rayos se abren un poco al alejarse
        base = B+2+amp*(1+np.clip(pl(u)/2, -1, 1)); d = r-base; pend = np.abs(np.gradient(base, axis=1))*E   # en los pliegues la cortina se ve de canto: más luz
        L = largo*(1+.42*np.clip(le(v), -1.6, 2)); rayo = np.clip(.62+.24*ra(v)+.13*rf(v), .12, 1.5)
        q = np.where(d < 0, np.exp(-(d/2.2)**2), np.exp(-np.clip(d, 0, None)/L)*(.55+.45*np.exp(-np.clip(d, 0, None)/9)))*rayo*al*(1+1.1*np.clip(pend, 0, .5))
        cuerpo = 1-(1-cuerpo)*(1-np.clip(q, 0, .97)); nucleo += np.exp(-(d/(1.7+1.5*np.clip(rayo, 0, 1)))**2)*(.45+.55*rayo)*al+np.where(d > 0, np.exp(-np.clip(d, 0, None)/(L*.33)), 0)*np.clip(rayo-.72, 0, 1)*al
    pie = np.exp(-((r-B)/9)**2)*.30+np.exp(-np.clip(B-r, 0, None)/10)*(r < B)*.20   # luz que deja en el suelo
    fin = ss(R1, R1-45, r)*ss(R0, R0+12, r); return (1-(1-cuerpo)*(1-pie))*fin*peso, np.clip(nucleo, 0, 1)*fin*peso
hoja = np.zeros((H*2, W*2, 4))
for i, (sd, c) in enumerate(((11, ((3, 42, .85), (15, 58, .55), (30, 46, .34))), (29, ((6, 30, .75), (22, 66, .5))))):
    a, n = aurora(sd, c); gris = np.clip(.60+.42*a, 0, 1); hoja[:H, i*W:(i+1)*W] = np.dstack([gris]*3+[np.clip(a, 0, 1)]); hoja[H:, i*W:(i+1)*W] = np.dstack([np.ones((H, W))]*3+[n])
Image.fromarray((hoja*255+.5).astype(np.uint8), 'RGBA').save(sys.argv[1])
