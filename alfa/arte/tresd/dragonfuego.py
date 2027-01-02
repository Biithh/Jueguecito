# Dragón de fuego de la ulti de la Escopetera: cabeza maciza con fauces y crines de llama, cuello que se enrosca (c1…c8). Mira hacia -y.
from taller import *
N = 12; Y = [.1 + i * .36 for i in range(N + 1)]; R = [.34, .36, .36, .35, .33, .31, .29, .26, .22, .17, .12, .07, .02]
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None), ('cabeza', (0, .1, 0), (0, -.5, 0), 'raiz'), ('boca', (0, -.1, -.1), (0, -.7, -.2), 'cabeza')] + [(f'c{i + 1}', (0, Y[i], 0), (0, Y[i + 1], 0), 'raiz' if i == 0 else f'c{i}') for i in range(N)])
ROJ, NAR, AMA, BLA, HON = '#8e0f0a', '#dc2c0c', '#ffb82e', '#fff2b0', '#5a0c0a'
def fue(p, n): k = .5 + .55 * n[:, 2] + .16 * ruido(p * 14); c = mezcla(ROJ, NAR, k * 1.25); return np.where((k > .98)[:, None], mezcla(NAR, AMA, (k - .98) * 2.4), c)
pieza(une(.06, *[caps((0, Y[i], 0), (0, Y[i + 1], 0), R[i], R[i + 1], f'c{i + 1}') for i in range(N)]), fue, .2, res=.02, tris=2200, blando=.09)
for i in range(N):   # lenguas de fuego por el lomo y los lados, hacia atrás
    for a, l in ((90, 1), (38, .8), (142, .8), (-10, .6), (190, .6)):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); r = R[i] * .82; L = (.5 - i * .03) * l
        pieza(une(.02, curva([(c * r, Y[i] + .02, s * r), (c * (r + L * .42), Y[i] + L * .45, s * (r + L * .42)), (c * (r + L * .5), Y[i] + L * 1.25, s * (r + L * .5))], [.13 * l + .02, .09 * l, .004], f'c{i + 1}', n=3)), lambda p, n, r=r: mezcla(ROJ, AMA, (np.hypot(p[:, 0], p[:, 2]) - r) * 3.2), .2, res=.018, tris=130)
# patas cortas con garras y la cola acabada en llama: sin ellas era medio cuerpo cortado
for i in (2, 6):
    dos(lambda s, b: (pieza(une(.04, caps((s * R[i] * .7, Y[i], -.08), (s * (R[i] + .24), Y[i] - .1, -.24), .13, .1, f'c{i + 1}'), caps((s * (R[i] + .24), Y[i] - .1, -.24), (s * (R[i] + .2), Y[i] - .34, -.34), .1, .09, f'c{i + 1}')), fue, .2, res=.02, tris=260), pieza(une(0, *[caps((s * (R[i] + .2) + d, Y[i] - .38, -.34), (s * (R[i] + .2) + d * 1.7, Y[i] - .54, -.38), .035, .005, f'c{i + 1}') for d in (-.07, 0, .07)]), '#fff2b0', .6, res=.012, tris=110)))
pieza(une(.04, *[curva([(0, Y[11], 0), (x, Y[12] + .15, z), (x * .7, Y[12] + l, z * 1.5)], [.08, .17, .006], 'c12', n=4) for x, z, l in ((0, .05, 1.0), (.2, .05, .75), (-.2, .05, .75), (.0, .22, .6), (0, -.16, .6))]), lambda p, n: mezcla(NAR, BLA, (p[:, 1] - Y[12] + .1) * 1.1), .2, res=.018, tris=620)
# cabeza
pieza(une(.07, elip((0, -.02, .04), (.4, .36, .34), 'cabeza'), elip((0, -.42, .06), (.27, .36, .2), 'cabeza'), elip((.13, -.7, .14), (.12, .12, .1), 'cabeza'), elip((-.13, -.7, .14), (.12, .12, .1), 'cabeza'), caps((.18, -.3, .22), (.3, .02, .32), .09, .05, 'cabeza'), caps((-.18, -.3, .22), (-.3, .02, .32), .09, .05, 'cabeza')), fue, .2, res=.018, tris=1500)
pieza(une(.05, elip((0, -.4, -.24), (.22, .38, .09), 'boca'), elip((0, -.06, -.16), (.3, .22, .15), 'boca')), fue, .2, res=.018, tris=600)
pieza(elip((0, -.34, -.12), (.2, .34, .07), 'boca'), HON, res=.018, tris=200); pieza(une(.03, curva([(0, -.1, -.13), (0, -.42, -.1), (.05, -.74, -.02)], [.08, .07, .01], 'boca', n=3)), BLA, .2, res=.014, tris=160)
pieza(une(0, *[caps((s * (.2 - k * .012), -.66 + k * .15, -.06), (s * (.21 - k * .01), -.69 + k * .15, -.2 + .03 * k), .05, .005, 'cabeza') for s in (1, -1) for k in range(4)], *[caps((s * .17, -.6 + k * .16, -.2), (s * .18, -.63 + k * .16, -.06), .042, .005, 'boca') for s in (1, -1) for k in range(3)]), '#fffdf0', .6, res=.011, tris=620)
dos(lambda s, b: (pieza(elip((s * .24, -.25, .24), (.07, .12, .07), 'cabeza', rot=(0, 0, s * 24)), '#ffffff', .2, res=.01, tris=150), pieza(elip((s * .25, -.3, .27), (.035, .05, .05), 'cabeza'), '#5a0a04', res=.009, tris=80), pieza(une(.02, caps((s * .1, -.42, .25), (s * .36, -.08, .4), .065, .02, 'cabeza')), HON, res=.013, tris=130)))
dos(lambda s, b: pieza(une(.03, curva([(s * .22, .02, .28), (s * .4, .3, .5), (s * .42, .72, .6), (s * .3, 1.05, .78)], [.12, .1, .07, .006], 'cabeza', n=4), curva([(s * .3, .02, .1), (s * .58, .24, .16), (s * .74, .6, .1)], [.11, .09, .005], 'cabeza', n=3), curva([(s * .28, -.02, -.1), (s * .5, .2, -.16), (s * .58, .5, -.28)], [.1, .07, .005], 'cabeza', n=3)), lambda p, n: mezcla(NAR, BLA, p[:, 1] * 1.25), .2, res=.018, tris=620))
pieza(une(.03, *[curva([(x, 0, .3), (x * 1.6, .28, .56 - abs(x) * .5), (x * 1.3, .66, .74 - abs(x) * .8)], [.12, .1, .005], 'cabeza', n=3) for x in (-.14, 0, .14)]), degr(NAR, BLA, .3, .75), .2, res=.018, tris=520)
guarda()
