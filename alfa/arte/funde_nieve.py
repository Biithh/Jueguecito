# funde_nieve.py llena.png nada.png nieve_m.npz x0 y0 escala salida.png : une las dos fotos del patio helado (ciudadela.py con NIEVE=llena y NIEVE=nada).
# Donde la nieve se acaba queda en polvo: se agarra antes a lo hondo y a lo oscuro (juntas) que a la cara de las losas.
import sys, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
a, b, m, x0, y0, k, sal = sys.argv[1:8]; x0, y0, k = float(x0), float(y0), float(k)
A = np.asarray(Image.open(a).convert('RGB')).astype(float); B = np.asarray(Image.open(b).convert('RGB')).astype(float); M = np.load(m); h, w = A.shape[:2]
Y, X = np.mgrid[0:h, 0:w]; f = map_coordinates(M['fz'].astype(float), [((Y/k+y0)-M['y0'])/M['n'], ((X/k+x0)-M['x0'])/M['n']], order=1, mode='constant', cval=0)
lb = B.mean(2); junta = np.clip((gaussian_filter(lb, 14)-gaussian_filter(lb, 1))/60, -.5, 1)
g = np.random.default_rng(5); gr = gaussian_filter(g.normal(size=(h, w)), .7); gr /= gr.std()
f = np.where(f >= .985, 1, np.clip(f*1.5-.25+(junta*.55+gr*.09)*4*f*(1-f), 0, 1)); f = f*f*(3-2*f)
Image.fromarray(np.clip(B+(A-B)*f[..., None], 0, 255).round().astype('uint8')).save(sal)
