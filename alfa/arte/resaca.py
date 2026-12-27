"""La resaca de los escollos del Barco: un cordón de espuma por roca, con su frente nítido hacia la piedra y la red de burbujas que deja detrás.
Lee la orilla de datos/barco.json (la escribe barco.py) y saca una hoja a media escala del mundo; js/146-fotos.js la acerca y la aleja de cada roca.
python -B resaca.py salida.webp"""
import json, os, sys, numpy as np, shapely
from shapely.geometry import Polygon
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
W, K = 1600, .5; O = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datos', 'barco.json')))['orilla']; A = np.zeros((W, W), np.float32); G = np.random.default_rng(7)
def ruido(n, s, sd): r = np.random.default_rng(sd); q = np.zeros((n[0], n[1])); [q.__iadd__(map_coordinates(r.normal(0, 1, (int(n[0]/c)+4, int(n[1]/c)+4)), np.mgrid[0:n[0], 0:n[1]]/c+1, order=3)*a) for c, a in ((s, 1), (s/2, .5), (s/4, .25))]; return q
for i, L in enumerate(O):
    P = Polygon(L).buffer(0); x0, y0, x1, y1 = [int(v*K) for v in P.buffer(70).bounds]; x0, y0, x1, y1 = max(0, x0), max(0, y0), min(W, x1), min(W, y1); Y, X = np.mgrid[y0:y1, x0:x1]; S = X.shape
    b = P.boundary; pt = shapely.points((X+.5)/K, (Y+.5)/K); d = shapely.distance(b, pt); d = np.where(shapely.contains_xy(P, (X+.5)/K, (Y+.5)/K), -d, d); d = d+7*ruido(S, 26, i)+2.5*ruido(S, 8, i+50)   # distancia al borde, mar adentro en positivo
    wx, wy = 5*ruido(S, 20, i+100), 5*ruido(S, 20, i+150); C = G.uniform(0, 1, (int(S[0]*S[1]/42), 2))*[S[0]+20, S[1]+20]-10; q, _ = cKDTree(C).query(np.stack([Y-y0+wy, X-x0+wx], -1), k=2); red = np.clip(1-(q[..., 1]-q[..., 0])/1.7, 0, 1)   # red de espuma: bordes de las burbujas
    n = np.clip(.55+.42*ruido(S, 34, i+200), 0, 1); fr = np.clip((d+1.6)/1.8, 0, 1); lleno = fr*np.clip(1-d/(3+13*n), 0, 1)**.7; cola = fr*red*np.clip(1-d/(16+30*n), 0, 1)**1.1*(.35+.65*n); A[y0:y1, x0:x1] = np.maximum(A[y0:y1, x0:x1], np.clip(np.maximum(lleno*(.35+.65*n), cola*.85), 0, 1))
im = np.zeros((W, W, 4), np.uint8); im[..., :3] = (232, 246, 250); im[..., 3] = np.clip(A*255, 0, 255); Image.fromarray(im).save(sys.argv[1], quality=82, method=6)
