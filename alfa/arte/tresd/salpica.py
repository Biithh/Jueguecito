# Corona de salpicadura (nata del Chef, medicina del Médico): pared que se abre, brazos que se curvan y gotas que se sueltan. Blanca: el color lo pone el juego
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None)])
import random
r = random.Random(4); N = 11; L = []; G_ = []
for i in range(N):
    a = i / N * 2 * math.pi + r.uniform(-.13, .13); h = r.uniform(.62, 1.05); w = r.uniform(.8, 1.15); c, s = math.sin(a), -math.cos(a); q = r.uniform(.8, 1.08)
    L.append(curva([(c * .46, s * .46, .02), (c * .62, s * .62, .3 * h), (c * .84 * q, s * .84 * q, .62 * h), (c * 1.02 * q, s * 1.02 * q, .74 * h)], [.17 * w, .12 * w, .075 * w, .11 * w], 'raiz', n=3))
    G_.append(elip((c * 1.2 * q, s * 1.2 * q, .8 * h + r.uniform(-.1, .16)), (.085 * w, .085 * w, .1 * w), 'raiz'))
    if i % 2: G_.append(elip((c * .98 * q, s * .98 * q, 1.02 * h + r.uniform(.05, .2)), (.055, .055, .065), 'raiz'))
def pared(p):
    R = np.hypot(p[:, 0], p[:, 1]); a = np.arctan2(p[:, 0], -p[:, 1]); z = p[:, 2]; al = .27 + .07 * np.sin(a * N); return np.maximum(np.abs(R - (.44 + .5 * np.clip(z, 0, 1))) - .055, np.maximum(z - al, -z)) * .7
pieza(une(.09, G(pared, [], V(-1, -1, -.05), V(1, 1, .5)), elip((0, 0, .0), (.56, .56, .07), 'raiz'), *L), lambda p, n: mezcla(mezcla('#8f8fb4', '#d6d4de', (p[:, 2] + .05) / .5), '#eeecea', n[:, 2] * .6 + .1), .6, res=.03, tris=2400, pesos=lambda v: {'raiz': np.ones(len(v))})
pieza(une(0, *G_), '#dedce4', .6, res=.022, tris=900)
guarda()
