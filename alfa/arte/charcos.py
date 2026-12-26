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
        R = np.random.default_rng(sd*17); m = 26; x0, y0, x1, y1 = [round(v*k) for v in (x-a-m, y-b-m, x+a+m, y+b+m)]; P = I[y0:y1, x0:x1].copy(); h, w = P.shape[:2]; Y, X = np.mgrid[0:h, 0:w]/k; X += x0/k-x; Y += y0/k-y
        lum = P.mean(2); junta = np.clip((G(lum, 7*k)-G(lum, .8*k))/42, 0, 1.3); dentro = np.clip((1.75-np.hypot(X/a, Y/b))/.4, 0, 1)   # relieve del empedrado: el agua llena antes las juntas y rodea lo que asoma
        d = np.hypot(X/a, Y/b)+.17*ruido(R, h, w, int(24*k))+.05*ruido(R, h, w, int(9*k))-.42*G(junta, .7*k)*dentro; q = min(a, b); D = (1-G(d, .6*k))*q
        halo = esc(-9, -.5, D+1.2*ruido(R, h, w, int(5*k)))*dentro; den = esc(-.45, .55, D); hon = esc(.5, q*.8, D)
        gris = P.mean(2, keepdims=True); moj = np.clip(gris+(P-gris)*1.35, 0, 255); P = P*(1-.5*halo[..., None])+moj*np.array([.66, .65, .66])*.5*halo[..., None]*1.12   # piedra mojada: más oscura y más viva
        onda = lambda p, l: 1.1*k*(np.sin(X/5.3+Y/8.1+p)+.6*np.sin(Y/3.7-X/11+l)); piedra = np.stack([map_coordinates(moj[..., c], [np.arange(h)[:, None]+onda(0, 1), np.arange(w)[None]+onda(2, 4)], order=1, mode='nearest') for c in range(3)], 2)*(.74-.3*hon)[..., None]*np.array([.88, .98, 1.08])
        U = (X*.94+Y*.34)/1.0; W = (-X*.34+Y*.94)*2.1; f = ruido(R, h*2, w*2, int(26*k)); f2 = ruido(R, h*2, w*2, int(9*k)); pos = [np.clip(W*k*.5+h+.9*k*np.sin(X/3.1+Y/2), 0, h*2-1), np.clip(U*k*.6+w, 0, w*2-1)]; n = map_coordinates(f, pos, order=1)+.34*map_coordinates(f2, pos, order=1); nube = esc(.1, 1.7, n)*.6   # nubes alargadas y difusas
        cielo = np.array([92, 134, 176.])*(1-nube[..., None])+np.array([226, 236, 244.])*nube[..., None]; cla = esc(-1.1, 1.1, (X/a-Y/b)*.8+.35*n); kr = (den*(.10+.20*hon+.30*cla*esc(.4, 6, D)+.07*nube*esc(.6, 5, D)))[..., None]; agua = piedra*(1-kr)+cielo*kr   # el cielo entra por un lado y se apaga hacia el otro; las nubes, apenas: marcadas parecían humo
        for cx, cy, r in ((R.uniform(-.35, .35), R.uniform(-.3, .3), R.uniform(.22, .3)*q*1.5),):   # una gota: dos ondas finísimas
            t = np.hypot(X-cx*a, (Y-cy*b)); agua += (12*np.exp(-((t-r)/.7)**2)-9*np.exp(-((t-r+1.5)/.7)**2)+7*np.exp(-((t-r*.45)/.6)**2))[..., None]*hon[..., None]
        gy, gx = np.gradient(G(D, k)); lad = (gx+gy)/(np.hypot(gx, gy)+1e-6); agua += (np.exp(-((D-.7)/.55)**2)*np.clip(-lad, 0, 1)*46)[..., None]   # menisco: un hilo de luz enfrente del sol
        v = np.minimum.reduce([np.arange(h)[:, None]*np.ones(w), (h-1-np.arange(h))[:, None]*np.ones(w), np.arange(w)[None]*np.ones((h, 1)), (w-1-np.arange(w))[None]*np.ones((h, 1))])/(8*k); v = np.clip(v, 0, 1)[..., None]
        S_ = P*(1-den[..., None])+agua*den[..., None]; I[y0:y1, x0:x1] = I[y0:y1, x0:x1]*(1-v)+S_*v
    return I
if __name__ == '__main__':
    k = float(sys.argv[3]) if len(sys.argv) > 3 else 1.2; I = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float).copy(); Image.fromarray(np.clip(pinta(I, k), 0, 255).round().astype('uint8')).save(sys.argv[2])
