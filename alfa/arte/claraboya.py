"""Luz de la claraboya de la oficina: la vidriera redonda del techo se proyecta sobre el suelo, con sus radios y sus cristales de color.
Se compone sobre la foto ya hecha: python claraboya.py foto.png salida.png (hay que pasarlo cada vez que se rehaga la oficina)."""
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
F = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)/255; H, W = F.shape[:2]; k = W/1600
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)/k; x, y = X-838, Y-846   # el sol entra ladeado: la mancha cae algo desplazada y estirada
u, v = x*.94+y*.18, y*.88-x*.1; r = np.hypot(u, v); a = np.arctan2(v, u) % (2*np.pi)
def banda(r0, r1, n, giro, plomo):   # anillo de cristales separados por plomos
    s = 2*np.pi/n; d = np.abs((a+giro) % s-s/2)*r; return ((r > r0) & (r < r1) & (d < s/2*r-plomo)).astype(np.float32), (((a+giro)//s) % n).astype(int)
cr = np.array([[1, .86, .58], [1, .8, .5], [.98, .9, .66]], np.float32); L = np.zeros_like(F)
for r0, r1, n, g, p, cols in ((0, 74, 6, .1, 4, cr), (86, 190, 12, .1, 5, cr), (202, 262, 24, .1, 4.5, np.array([[1, .72, .4], [.66, .92, .84], [1, .86, .56], [1, .66, .5]], np.float32)), (274, 330, 12, .1, 5, cr)):
    m, i = banda(r0, r1, n, g, p); L += m[..., None]*cols[i % len(cols)]
L = np.stack([gaussian_filter(L[..., c], 3.2*k) for c in range(3)], -1)
lum = F.mean(-1, keepdims=True); L *= np.clip((lum-.05)/.25, 0, 1)   # las sombras profundas no se encienden
o = F*(.9+.72*L*(1-np.clip(lum*1.15, 0, .82)))+.03*L*(1-lum); o = np.where(o > .86, .86+.14*np.tanh((o-.86)/.14), o)   # las tablas claras reciben menos: no se queman
Image.fromarray((np.clip(o, 0, 1)*255).astype(np.uint8)).save(sys.argv[2])
