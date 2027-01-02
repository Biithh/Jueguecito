# Eclipse del Maestro: sol negro con fisuras, corona de púas de luz violeta alrededor (en el plano xz, mirando a -y)
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None), ('corona', (0, .1, 0), (0, .2, 0), 'raiz')]); rng = np.random.default_rng(8)
def piel(p, n): a = np.abs(ruido(p * 4.2)); k = np.clip(1 - a * 7, 0, 1) * (p[:, 2] * .3 + .8); return np.where((k > .35)[:, None], mezcla('#5a2ad0', '#e8d8ff', (k - .35) * 1.8), mezcla('#0a0418', '#33195e', .15 + n[:, 2] * .55))
pieza(elip((0, 0, 0), (1, 1, 1), 'raiz'), piel, .6, res=.03, tris=2600)
pieza(toro((0, .12, 0), 1.06, .07, 'corona', rot=(90, 0, 0)), '#f4eaff', .2, res=.022, tris=700)
L = []
for i in range(22): a = i * math.tau / 22; l = (.34, .7, .42, .95)[i % 4] * (.85 + .3 * rng.random()); c, s, w = math.cos(a), math.sin(a), .16; L.append(curva([(c * 1.02, .14, s * 1.02), (c * (1.05 + l * .5) - s * w * l, .14, s * (1.05 + l * .5) + c * w * l), (c * (1.05 + l) - s * .42 * l, .14, s * (1.05 + l) + c * .42 * l)], [.12, .075, .004], 'corona', n=3))
for g in L: pieza(une(.01, g), lambda p, n: mezcla('#d8c4ff', '#5a26e0', (np.hypot(p[:, 0], p[:, 2]) - 1.05) * 1.5), .2, res=.022, tris=120)
guarda()
