# Espuma del remolino del Barco: dos discos que giran a distinta velocidad (fuera lento, dentro deprisa).
#   python -B remolino.py salida.png → img/arte/fx-remolino.webp (calidad 86, con alfa; dos casillas de 768 px: anillo de fuera y embudo)
import sys
import numpy as np
from PIL import Image
from efectos import encaje, toma, A, B_, ss
N = 768; y, x = (np.mgrid[0:N, 0:N].astype(np.float32)+.5)/N*2-1; r = np.hypot(x, y); q = np.arctan2(y, x)
def disco(r0, r1, brazos, vuelta, giro, sd, fuerza):   # r0-r1: dónde vive la espuma; vuelta: cuánto se enrosca cada brazo; giro: cuánto se estira el encaje
    b = q+vuelta*np.log(r+.06); tw = q+giro*np.log(r+.08); X, Y = np.cos(tw)*r, np.sin(tw)*r; z = np.full_like(x, .37+sd*.11)
    m = toma(B_, X*1.1+.5, Y*1.1+.5, z); g = toma(A, X*.8+.3, Y*.8+.7, z)
    arco = .5+.5*np.sin(b*brazos+1.5*g+sd); fino = .5+.5*np.sin(b*(brazos*2+1)+2.4*m+sd*2)
    den = (.2+.95*arco**1.7+.35*fino**4)*(.72+.4*m+.2*g)*ss(r0, r0+.16, r)*(1-ss(r1-.3, r1, r+.06*g+.03*m)); den = np.clip(den*fuerza, 0, 1)
    a = encaje(den, X*300+400, Y*300+400, 700+sd, k=.8); alto = den*.8+.3*a; gx, gy = np.gradient(alto); rad = (gy*x+gx*y)/np.maximum(r, .05)
    luz = np.clip(.86+.18*den-rad*4, .74, 1); col = np.stack([luz*.9, luz*.975, luz], -1); return (np.dstack([np.clip(col, 0, 1), np.clip(a*(.35+.75*den), 0, 1)])*255+.5).astype(np.uint8)
Image.fromarray(np.concatenate([disco(.3, 1, 4, 2.2, 2.6, 1, .92), disco(.1, .98, 3, 1.7, 2.1, 4, .95)], 1), 'RGBA').save(sys.argv[1])
