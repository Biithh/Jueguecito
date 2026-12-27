"""Borregos de mar abierto vistos desde arriba: cinco olas que rompen (columnas) en cuatro momentos (filas: asoma, rompe, se extiende, se deshace en encaje). La ola avanza hacia arriba.
python -B olas.py salida.webp  → fx-olas.webp, 1280×640 (celdas de 256×160)"""
import sys, numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
W, H, K = 256, 160, 2
def ruido(sh, s, sd):
    r = np.random.default_rng(sd); q = np.zeros(sh); Y, X = np.mgrid[0:sh[0], 0:sh[1]]
    for c, a in ((s, 1), (s/2, .5), (s/4, .25)): q += map_coordinates(r.normal(0, 1, (int(sh[0]/c)+4, int(sh[1]/c)+4)), [Y/c+1, X/c+1], order=3)*a
    return q
A = np.zeros((H*4, W*5)); w, h = W*K, H*K
for v in range(5):
    G = np.random.default_rng(40+v); Y, X = np.mgrid[0:h, 0:w]/K; sh = (h, w); x = (X-W/2)/(W/2); c0, c1 = G.uniform(-14, 14), G.uniform(8, 20)
    frente = 40+c0*x+c1*x*x+5*ruido(sh, 74*K, v*9+1)[0][None]+1.7*ruido(sh, 20*K, v*9+2)[0][None]   # línea por la que rompe
    trozo = np.clip(1.15-np.abs(x)*1.25+.42*ruido(sh, 46*K, v*9+3)[0][None], 0, 1)   # la ola no rompe a la vez en todo su largo
    wx, wy = 5*ruido(sh, 24*K, v*9+4), 5*ruido(sh, 24*K, v*9+5); C = G.uniform(0, 1, (int(W*H/62), 2))*[H+20, W+20]-10; q, _ = cKDTree(C).query(np.stack([Y+wy, X+wx], -1), k=2); borde = q[..., 1]-q[..., 0]
    n1 = np.clip(.5+.42*ruido(sh, 40*K, v*9+6), 0, 1); n2 = np.clip(.5+.45*ruido(sh, 15*K, v*9+7), 0, 1)
    for f, (lomo, cola, ancho, fz) in enumerate(((3.5, 9, 1.5, .8), (9, 34, 1.7, 1), (6, 66, 1.35, .8), (0, 92, .95, .5))):
        d = Y-frente+(4 if f == 3 else 0)*n2; dentro = np.clip((d+.8)/1.3, 0, 1); den = np.clip(1-d/(cola*(.3+.9*n1)*(.35+.65*trozo)+1), 0, 1); red = np.clip(1-borde/(ancho*(.35+den)), 0, 1)*den**.7*(.3+.7*n2)
        macizo = np.clip(1-d/(lomo*(.25+1.3*n1*trozo)+.01), 0, 1)**.6 if lomo else 0*d; filo = np.exp(-(d/1.5)**2)*(.75 if f < 3 else 0)*n2**.5
        a = dentro*np.maximum(macizo*(.5+.5*n2), red)*np.clip(trozo*2.4, 0, 1)*fz; a = np.maximum(a, filo*np.clip(trozo*1.8, 0, 1)*fz)*np.clip((1-np.abs(x))*7, 0, 1)*np.clip((H-Y)/14, 0, 1); a = gaussian_filter(np.clip(a, 0, 1), .5)
        A[f*H:(f+1)*H, v*W:(v+1)*W] = a.reshape(H, K, W, K).mean((1, 3))
im = np.zeros((*A.shape, 4), np.uint8); im[..., :3] = (226, 243, 248); im[..., 3] = np.clip(A*255, 0, 255); Image.fromarray(im).save(sys.argv[1], quality=84, method=6)
