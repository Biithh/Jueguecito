# Meteorito del Mago: losas de roca oscura sobre un corazón de lava que asoma por las juntas
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None)]); rng = np.random.default_rng(5)
pieza(rugoso(elip((0, 0, 0), (.87, .87, .87), 'raiz'), .02, 9), lambda p, n: mezcla('#f23a04', '#ffc23a', .35 + .7 * ruido(p * 7)), .2, res=.035, tris=1100)
M = 26
for i in range(M):
    z = 1 - 2 * (i + .5) / M; a = i * 2.39996; r = math.sqrt(1 - z * z); d = V(r * math.cos(a), r * math.sin(a), z); q = Vector(d.tolist()).to_track_quat('Z', 'Y').to_euler(); ro = tuple(math.degrees(x) for x in q); c = tuple(d * (.84 + .1 * rng.random())); w = .285 + .07 * rng.random(); u, v = V(*[rng.random() - .5 for _ in range(3)]), rng.random()
    pieza(rugoso(caja(c, (w, w * (.86 + .3 * v), .17 + .1 * rng.random()), .03, 'raiz', rot=(ro[0] + 14 * u[0], ro[1] + 14 * u[1], ro[2] + 50 * v), punta=.34), .02, 11, i), lambda p, n, v=v: mezcla(mezcla('#2a1626', '#4a2a34', np.full(len(p), v)), '#a8686a', (n[:, 2] * .55 + .1) * (.7 + .5 * v)), res=.026, tris=170)
guarda()
