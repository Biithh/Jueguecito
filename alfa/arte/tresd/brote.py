# Brote de piedra del Gólem: sale del suelo roto. Uno de cristal turquesa clavado en su roca y otro de roca desnuda (variable DURO=1 → brotepiedra)
import os, sys
from taller import *
DURO = os.environ.get('DURO') == '1'
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None)])
import random; random.seed(11 if DURO else 7)
R1, R2, R3 = '#5c6fa8', '#2a3262', '#a4b8e6'
def roca(p, n): b = .5 + .5 * ruido(p * 5.0, 2); return mezcla(mezcla(R2, R1, .5 + n[:, 2] * .5 + .2 * b), R3, np.clip(n[:, 2] - .5, 0, 1) * 1.5)
def eje(b, q): d = V(*q) - V(*b); return d, np.linalg.norm(d)
def punta(b, q, r, lados, giro, tris, crist):   # prisma de caras planas entre la base `b` y la punta `q`, con la punta tallada en bisel desigual
    b, q = V(*b), V(*q); d = q - b; L = np.linalg.norm(d); d /= L; u = np.cross(d, V(0, 1, .2)); u /= np.linalg.norm(u); v = np.cross(d, u); C = [medio(tuple(-d), float(-d @ b)), medio(tuple(d), float(d @ q))]
    for i in range(lados):
        a = giro + (i + random.uniform(-.14, .14)) / lados * math.tau; m = math.cos(a) * u + math.sin(a) * v; rr = r * random.uniform(.82, 1.08); k = m + d * (.06 if crist else .2); k /= np.linalg.norm(k); C.append(medio(tuple(k), float(k @ (b + m * rr + d * L * .3))))
        t = m + d * random.uniform(.5, .95); t /= np.linalg.norm(t); C.append(medio(tuple(t), float(t @ q) + random.uniform(-.02, .03)))
    g = corta(G(lambda p: np.linalg.norm(p - (b + q) / 2, axis=1) - L, [], np.minimum(b, q) - r * 1.3, np.maximum(b, q) + r * 1.3), *C)
    def col(p, n):
        h = np.clip(((p - b) @ d) / L, 0, 1); e = np.clip(1 + g.f(p - n * r * .24) / (r * .24), 0, 1); k = np.clip((e - .4) / .4, 0, 1)[:, None]
        if crist: c = mezcla(mezcla('#1a2a72', '#1687a8', h * 1.5 - .1), '#3fe6d8', np.clip(h * 1.7 - .8, 0, 1)); l = np.clip(n @ V(-.55, -.45, .7) * .5 + .5, 0, 1)[:, None]; c = c * (.5 + .6 * l); return c * (1 - .7 * k) + hx('#e6fffb') * .7 * k
        c = roca(p, n) * (.62 + .5 * h)[:, None]; return c * (1 - .6 * k) + hx('#c6d6fa') * .6 * k
    pieza(g, col, 1.0 if crist else .8, res=.018, tris=tris, pesos=lambda v: {'raiz': np.ones(len(v))})
c = not DURO
punta((0, 0, -.25), (.1, -.04, 1.75), .34, 6, .3, 260, c); punta((-.3, -.1, -.2), (-.62, -.26, 1.02), .24, 6, 1., 200, c); punta((.33, -.08, -.2), (.74, -.3, .82), .21, 5, .5, 180, c)
if DURO: punta((.12, .25, -.2), (.3, .5, 1.2), .25, 5, 2., 180, False)
for i in range(7):   # cascotes de su misma roca alrededor del pie: el brote rompe el suelo, no está posado
    a = i / 7 * math.tau + .35; x, y = math.cos(a) * .5, math.sin(a) * .42; punta((x * .9, y * .9, -.2), (x * 1.45, y * 1.45, random.uniform(.16, .36)), random.uniform(.15, .22), 5, a, 90, False)
guarda()
