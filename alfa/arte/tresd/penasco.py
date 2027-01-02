# Peñasco que arranca el Gólem: su misma piedra, más clara, con vetas turquesa y tierra pegada por debajo
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None)])
import random; random.seed(5)
W = lambda v: {'raiz': np.ones(len(v))}
def tallada(c, m, cor, tris, col, res=.03):
    c0, m0 = V(*c), V(*m); L = []
    for i in range(cor):
        z = 1 - 2 * (i + .5) / cor; a = i * 2.39996 + random.uniform(-.3, .3); d = V(math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z); L.append(medio(tuple(d), float(d @ c0) + np.linalg.norm(d * m0) * random.uniform(.84, 1.02)))
    g = corta(elip(c, tuple(m0 * 1.25), 'raiz'), *L); H = min(m) * .22
    def f(p, n): C = col(p, n); e = np.clip(1 + g.f(p - n * H) / H, 0, 1); k = np.clip((e - .45) / .4, 0, 1)[:, None]; return C * (1 - .6 * k) + (C * .4 + hx('#f0f5ff') * .6) * .6 * k
    pieza(g, f, .8, res=res, tris=tris, pesos=W)
def piedra(p, n):
    C = mezcla(mezcla('#3d4a80', '#8294c8', .55 + n[:, 2] * .5 + .15 * ruido(p * 5, 2)), '#c8d6f6', np.clip(n[:, 2] - .5, 0, 1) * 1.4); v = np.abs(ruido(p * 2.3, 9)); C = np.where((v < .11)[:, None], hx('#173a66'), C); C = np.where((v < .065)[:, None], mezcla('#1fc9bd', '#9dfff2', n[:, 2] * .5 + .4), C)
    t = p[:, 2] + .16 * ruido(p * 6, 4); return np.where((t < .42)[:, None], mezcla('#4a2f20', '#a5764a', .5 + n[:, 2] * .6 + .25 * ruido(p * 8, 1)), C)
tallada((0, 0, 1.0), (1.0, .92, .86), 22, 900, piedra)
for i in range(6): a = i / 6 * math.tau + .4; tallada((math.cos(a) * .55, math.sin(a) * .5, .22 + .1 * (i % 2)), (.26, .24, .24), 10, 110, lambda p, n: mezcla('#4a2f20', '#a5764a', .5 + n[:, 2] * .6))
guarda()
