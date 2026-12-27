"""Humo en volumen: una nube de densidad en 3D alumbrada desde arriba a la izquierda (la luz se va perdiendo al atravesarla) y vista en vertical.
Ocho momentos (4×2): nace apretada y redonda, se hincha en coliflor, se abre en volutas y se deshace.
python -B humo.py salida.webp [celda] → fx-humo.webp (gris claro: el juego la tiñe)"""
import sys, numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter, zoom
from PIL import Image
C = int(sys.argv[2]) if len(sys.argv) > 2 else 256; N = C//2; Z = N*3//4
def ruido(P, s, sd):   # ruido suave en 3D
    r = np.random.default_rng(sd); T = r.normal(0, 1, (24, 24, 24)).astype(np.float32); A = np.linalg.qr(np.random.default_rng(sd+500).normal(0, 1, (3, 3)))[0]; Q = []   # cada octava, girada: así no se le nota la rejilla
    for i in range(3): p = (sum(float(A[i, j])*P[j] for j in range(3))/s) % 24.0; f = np.floor(p); w = p-f; Q.append(f+w*w*(3-2*w))
    return map_coordinates(T, Q, order=1, mode='grid-wrap')
def fbm(P, s, sd, n): return sum(ruido(P, s/2.03**i, sd+i)*.55**i for i in range(n))
z, y, x = np.mgrid[0:Z, 0:N, 0:N].astype(np.float32); x = (x-N/2+.5)/(N/2); y = (y-N/2+.5)/(N/2); z = (z-Z*.42)/(N/2)
rg = np.random.default_rng(5); L = np.array([-.52, -.58, .62]); L /= np.linalg.norm(L); hoja = np.zeros((512, 1024, 4), np.uint8)
BO = [(0, 0, 0, .4)]
for i in range(26): a = i*2.399+rg.uniform(-.25, .25); d = .12+.42*((i+.5)/26)**.6; BO.append((np.cos(a)*d, np.sin(a)*d, rg.uniform(-.05, .34)*(1.1-1.3*d), rg.uniform(.15, .25)))
for f in range(8):
    u = f/7; e = 1-(1-u)**2; k = .62+.5*e; q = 1+.9*e
    wx, wy, wz = [(.03+.12*e)*fbm((x*q+9, y*q+9, z*q+9-u*.8), .62, 70+j*9, 2) for j in range(3)]   # el aire la retuerce cada vez más
    X, Y, W = (x+wx)/k, (y+wy)/k, (z+wz)/k; s = np.full(x.shape, -9., np.float32)
    for a, b, c, r in BO: s = np.maximum(s, 1-np.sqrt((X-a*(1+.25*e))**2+(Y-b*(1+.25*e))**2+(W-c)**2)/r)
    PD = (x*1.1+5, y*1.1+5, z*1.1+5-u*.5); det = sum((.62-1.5*np.abs(ruido(PD, .3/2.1**i, 30+i)))*.6**i for i in range(4))*.8; d = np.clip((s+(.2+.3*e)*det-.02-.12*e)*(5-3.3*e), 0, 1)*(1-.8*max(0, u-.35)/.65)**1.3*1.0
    borde = np.clip((1-np.sqrt(x*x+y*y))/.12, 0, 1); d = (d*borde).astype(np.float32); d = gaussian_filter(d, .6)
    # luz: se marcha hacia el foco sumando lo que hay por medio
    T = np.zeros_like(d); pas = .055; gz, gy, gx = np.mgrid[0:Z, 0:N, 0:N].astype(np.float32); ds = zoom(d, .5, order=1); g = [v[::2, ::2, ::2] for v in (gz, gy, gx)]; To = np.zeros(g[0].shape, np.float32)
    ds = d[::2, ::2, ::2]
    for j in range(1, 17): t = pas*j*N/2/2; To += map_coordinates(ds, [g[0]/2+L[2]*t, g[1]/2+L[1]*t, g[2]/2+L[0]*t], order=1, mode='constant')*pas
    lz = np.exp(-To*7)*.62+np.exp(-To*1.7)*.26; lz = map_coordinates(lz, [np.minimum(gz/2, lz.shape[0]-1), np.minimum(gy/2, lz.shape[1]-1), np.minimum(gx/2, lz.shape[2]-1)], order=1)
    amb = .1+.26*np.clip(z+.35, 0, 1); col = lz+amb; dz = 1/(N/2); al = 1-np.exp(-d*dz*13); tr = np.ones((N, N), np.float32); C_ = np.zeros((N, N), np.float32)
    for j in range(Z-1, -1, -1): C_ += tr*al[j]*col[j]; tr *= 1-al[j]
    A = 1-tr; v = C_/np.maximum(A, 1e-3); im = np.stack([v, A], -1); im = zoom(im, (2, 2, 1), order=1); v, A = im[..., 0], np.clip(im[..., 1], 0, 1); v = np.clip((v-.16)/.86, 0, 1); q_ = 256/C; v, A = [zoom(gaussian_filter(m, .45/q_ if q_ < 1 else 0), q_, order=1) if q_ != 1 else m for m in (v, A)]; C0 = 256; oy, ox = (f//4)*C0, (f % 4)*C0
    hoja[oy:oy+C0, ox:ox+C0, :3] = (np.clip(.4+.6*v, 0, 1)*255)[..., None]; hoja[oy:oy+C0, ox:ox+C0, 3] = A*255; print(f, round(float(A.max()), 2), round(float(v[A > .3].min() if (A > .3).any() else 0), 2), round(float(v.max()), 2), flush=True)
Image.fromarray(hoja).save(sys.argv[1], quality=86, method=6)
