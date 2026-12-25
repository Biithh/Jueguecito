"""Charcos de lluvia sobre el empedrado del patio medieval: se ven los adoquines mojados por debajo y el cielo reflejado encima. Se componen sobre la foto ya hecha.
python charcos.py foto.png salida.png [escala]"""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as DT, zoom, map_coordinates
CH = ((420, 1010, 50, 26, 1), (196, 1348, 37, 19, 2), (1141, 262, 42, 21, 3), (1284, 676, 38, 17, 4), (596, 1474, 44, 20, 5), (1019, 600, 36, 18, 8))
def ruido(R, h, w, c): g = R.normal(size=(h//c+5, w//c+5)); z = zoom(g, c, order=3)[c:c+h, c:c+w]; return z/z.std()
def esc(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def pinta(I, k):
    for x, y, a, b, sd in CH:
        R = np.random.default_rng(sd*17); m = 26; x0, y0, x1, y1 = [round(v*k) for v in (x-a-m, y-b-m, x+a+m, y+b+m)]; P = I[y0:y1, x0:x1]; h, w = P.shape[:2]; Y, X = np.mgrid[0:h, 0:w]/k; X += x0/k-x; Y += y0/k-y
        lum = P.mean(2); junta = np.clip((G(lum, 9*k)-G(lum, 1))/70, -.4, 1)   # el agua se mete antes por las juntas
        d = np.hypot(X/a, Y/b)+.13*ruido(R, h, w, int(22*k))+.025*ruido(R, h, w, int(9*k))-.075*junta; q = min(a, b); D = (1-d)*q   # distancia (en unidades) hacia dentro
        halo = esc(-13, -1, D+1.5*ruido(R, h, w, int(6*k))); den = esc(-.7, .7, D); hon = esc(0, q*.75, D)
        P *= (1-.36*halo)[..., None]*np.array([1.0, .985, .97])   # alrededor, piedra mojada
        gy, gx = np.gradient(G(D, 1.2*k)); n = np.hypot(gx, gy)+1e-6; ref = map_coordinates(ruido(R, h, w, int(15*k)), np.broadcast_arrays(np.arange(h)[:, None]*1.5 % h, np.arange(w)[None]), order=1, mode='reflect'); nube = esc(-.25, 1.15, G(ref, 1.2*k)+.25*ruido(R, h, w, int(30*k)))
        piedra = np.stack([map_coordinates(P[..., c], [np.arange(h)[:, None]+1.2*k*np.sin(X/5+Y/9), np.arange(w)[None]+1.2*k*np.sin(Y/6)], order=1, mode='nearest') for c in range(3)], 2)*(.86-.34*hon)[..., None]*np.array([.86, .96, 1.06])
        cielo = np.array([96, 128, 158.])*(1-nube[..., None])+np.array([206, 220, 232.])*nube[..., None]; kr = (.12+.22*hon+.42*nube*esc(0, q*.4, D))[..., None]; agua = piedra*(1-kr)+cielo*kr
        for cx, cy, r in ((R.uniform(-.4, .4), R.uniform(-.35, .35), R.uniform(.24, .34)*q*1.6), (R.uniform(-.5, .5), R.uniform(-.3, .3), R.uniform(.12, .2)*q*1.6)):   # gotas que caen: dos ondas finas
            t = np.hypot(X-cx*a, (Y-cy*b)); agua += (15*np.exp(-((t-r)/.8)**2)-11*np.exp(-((t-r+1.8)/.9)**2)+9*np.exp(-((t-r*.5)/.7)**2))[..., None]*hon[..., None]
        borde = np.exp(-((D-.9)/.8)**2); lad = (gx+gy)/n   # filo: oscuro donde lo tapa la piedra, encendido enfrente
        agua += (borde*(np.clip(-lad, 0, 1)*50-np.clip(lad, 0, 1)*40))[..., None]; I[y0:y1, x0:x1] = P*(1-den[..., None])+agua*den[..., None]
    return I
if __name__ == '__main__':
    k = float(sys.argv[3]) if len(sys.argv) > 3 else 1.2; I = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float).copy(); Image.fromarray(np.clip(pinta(I, k), 0, 255).round().astype('uint8')).save(sys.argv[2])
