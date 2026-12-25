"""Hoja fx-brasa.webp: estallido de energía sin color, para teñirlo en el juego. Es la misma explosión calculada en volumen que fx-fuego (efectos.py), separada por capas.
Dos siluetas (izquierda y derecha) de 4×4 fotogramas, en tres pisos: humo neutro con toda la silueta, energía en gris (el juego la multiplica por el color) y corazón (blanco).
python -B brasa.py ../img/arte/fx-brasa.webp [celda]"""
import sys, numpy as np; from PIL import Image; from concurrent.futures import ProcessPoolExecutor
from efectos import estallido, malla, luces, funde, ss
C = int(sys.argv[2]) if len(sys.argv) > 2 else 192; M = 60; F = 16
def cuadro(a):
    sd, i = a; Y, X, Z = malla(C, M); u = (i+.35)/F; D, f, n1, n2, r, R = estallido(u, X, Y, Z, sd); k = 26/M*2.2
    T = np.clip(1.42-u*1.45+.30*n1+.24*n2+(.42-r/R)*.75, 0, 1.25); cie, so = luces(D, 15/M*2.2); bri = ss(.05, .34, T)   # T: temperatura; bri: cuánto arde (lo demás es humo)
    cuerpo = np.interp(T, [0, .2, .4, .6, .85], [.02, .075, .28, .66, 1.1])*(.55+.75*so); nuc = ss(.5, 1.18, T)**1.25
    fu = lambda v: funde(D, np.repeat(v[..., None], 1, 3), k); q = 1-ss(.7, 1, u)
    h, al = fu((.05*cie+.34*so)*(1-bri)); h = h[..., 0]; e, _ = fu(bri); e = e[..., 0]; v = fu(cuerpo*bri)[0][..., 0]; n = fu(nuc*bri*1.9)[0][..., 0]
    s = np.maximum(al, 1e-4); E = np.clip(e/s, 0, 1); g = lambda x: np.clip(x, 0, 1)**(1/2.2)
    return i, sd, ((g(1-np.exp(-1.35*h/np.maximum(al-e, 1e-3)*np.clip((al-e)/s*4, 0, 1))), al*q*(.62+.38*E)), (g(1.05*(1-np.exp(-2.1*v/np.maximum(e, 1e-3)))), E*ss(0, .06, al)), (np.ones_like(al), np.clip(1-np.exp(-1.5*n/s), 0, 1)*E*ss(0, .06, al)))
if __name__ == '__main__':
    out = np.zeros((C*12, C*8, 4)); SD = (5, 9)
    with ProcessPoolExecutor(3) as ex:
        for i, sd, pisos in ex.map(cuadro, [(s, i) for s in SD for i in range(F)]):
            for p, (g, a) in enumerate(pisos): y, x = (p*4+i//4)*C, (SD.index(sd)*4+i % 4)*C; out[y:y+C, x:x+C] = np.dstack([g]*3+[a])
    Image.fromarray((np.clip(out, 0, 1)*255).round().astype(np.uint8)).save(sys.argv[1], quality=76, alpha_quality=72, method=6)
