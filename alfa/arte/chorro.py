"""Hoja fx-chorro.webp: chorro de tinta que casa por los lados (1024×160 cada piso, corre hacia +x). Hebras de líquido trenzadas, con relieve y brillo de verdad.
Pisos: 0 el caudal, 1 hebras sueltas y espuma que corren más deprisa por encima, 2 goterones despedidos.
python -B chorro.py ../img/arte/fx-chorro.webp"""
import sys, numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G
Q = 2; W, H = 1024*Q, 160*Q; Y, X = np.mgrid[0:H, 0:W].astype(np.float32); X = X/W*2*np.pi; Y = (Y+.5)/H*2-1
def onda(r, n0, n1, k=5): return sum(r.uniform(.4, 1)/j**.6*np.sin(int(r.integers(n0, n1))*X[0]+r.uniform(0, 7)) for j in range(1, k+1))/k**.5   # curva que casa en x
def hebra(r, y0, a, w0): c = y0+a*onda(r, 1, 7)+a*.25*onda(r, 9, 22); w = w0*np.clip(1+.55*onda(r, 2, 11), .12, 2.2); return c, w
def gota(h, x, y, L, w):   # goterón con cola hacia atrás
    d = (X-x+np.pi) % (2*np.pi)-np.pi; d = d*W/(2*np.pi)/(H/2); u = np.where(d > 0, d/w, d/L); ww = w*np.where(d > 0, 1, np.clip(1+d/L, 0, 1)**.8); q = 1-np.where(d > 0, u, 0)**2-((Y-y)/np.maximum(ww, 1e-3))**2; q = np.where(np.abs(u) < 1, q, 0); return np.maximum(h, np.sqrt(np.clip(q, 0, 1))*w)
def pinta(h, hondo, medio, luz):   # líquido lustroso: borde oscuro, cuerpo, reflejo del cielo y brillo
    h = G(h, 1.6*Q, mode=('nearest', 'wrap')); al = np.clip((h-.012)*H/2/Q*.55, 0, 1); gx = (np.roll(h, -1, 1)-np.roll(h, 1, 1))*H/4; gy = np.gradient(h, axis=0)*H/2; n = np.sqrt(gx*gx+gy*gy+.55); nx, ny, nz = -gx/n, -gy/n, .74/n
    dif = np.clip(-nx*.35-ny*.62+nz*.7, 0, 1); esp = np.clip(-nx*.42-ny*.60+nz*.68, 0, 1)**26; cie = np.clip(-ny*.9+nz*.25, 0, 1)**3; can = 1-np.clip(nz*1.35, 0, 1)
    c = np.array(hondo)+(np.array(medio)-np.array(hondo))*(dif**1.6)[..., None]; c = c*(1-.55*can[..., None])+np.array(luz)*(cie*.42)[..., None]; c = c+(1-c)*np.clip(esp*1.15, 0, 1)[..., None]
    return np.dstack([c, al])
r = np.random.default_rng(6); h = np.zeros((H, W), np.float32)
for i in range(13): c, w = hebra(r, r.uniform(-.40, .40), .13, r.uniform(.09, .20)); q = 1-((Y-c)/w)**2; h = np.maximum(h, np.sqrt(np.clip(q, 0, 1))*w*r.uniform(.8, 1.15)) if i else np.sqrt(np.clip(q, 0, 1))*w
c, w = hebra(r, 0, .05, .44); cu = np.sqrt(np.clip(1-((Y-c)/np.maximum(w, .32))**2, 0, 1))*.13; A = np.maximum(h, cu)+.35*cu
for _ in range(64): s = r.choice([-1, 1]); A = gota(A, r.uniform(0, 6.28), s*r.uniform(.36, .66), r.uniform(.12, .55), r.uniform(.04, .13))
A = A*(1+.16*onda(r, 14, 40))+.012*G(r.normal(size=(H, W)), (3*Q, 7*Q), mode='wrap')*12*(A > .02)
h = np.zeros((H, W), np.float32)
for i in range(8): c, w = hebra(r, r.uniform(-.42, .42), .16, r.uniform(.03, .07)); w = w*np.clip(onda(r, 2, 9)*2.2+.2, 0, 1.2); h = np.maximum(h, np.sqrt(np.clip(1-((Y-c)/np.maximum(w, 1e-3))**2, 0, 1))*w)
B = h
for _ in range(16): B = gota(B, r.uniform(0, 6.28), r.uniform(-.4, .4), r.uniform(.1, .35), r.uniform(.025, .06))
D = np.zeros((H, W), np.float32)
for _ in range(46): s = r.choice([-1, 1]); D = gota(D, r.uniform(0, 6.28), s*(.48+.46*r.uniform()**1.5), r.uniform(.12, .42), r.uniform(.025, .085))
hon, med, luz = (.022, .020, .07), (.13, .14, .44), (.45, .55, 1.); o = np.vstack([pinta(A, hon, med, luz), pinta(B, (.10, .11, .34), (.34, .40, .92), (.7, .8, 1.)), pinta(D, hon, med, luz)])
p = np.dstack([o[..., :3]*o[..., 3:], o[..., 3]]).reshape(480, Q, 1024, Q, 4).mean((1, 3)); p[..., :3] /= np.maximum(p[..., 3:], 1e-3); im = Image.fromarray((np.clip(p, 0, 1)*255).astype(np.uint8)); im.save(sys.argv[1], quality=86, method=6); print(im.size)
