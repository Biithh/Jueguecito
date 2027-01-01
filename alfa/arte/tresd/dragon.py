# Forma de dragón del Rey: cuerpo largo que serpentea por el aire, melena de oro y astas. Diseño propio.
from fiera import *
ESC, ES2, VIE, MEL = '#e0303a', '#8a1230', '#ffd98a', '#ffb52e'
N = 15; Y = [-.34 + i * .235 for i in range(N + 1)]; Z = .66; Rr = [.16, .18, .188, .188, .184, .178, .17, .162, .152, .14, .126, .11, .092, .07, .05, .025]
L = [('raiz', (0, 0, 0), (0, 0, .1), None)] + [(f'c{i + 1}', (0, Y[i], Z), (0, Y[i + 1], Z), 'raiz') for i in range(N)] + [('cabeza', (0, -.34, Z + .04), (0, -.7, Z + .12), 'raiz'), ('boca', (0, -.52, Z + .0), (0, -.95, Z - .06), 'cabeza')]
for k, (i, q) in enumerate(((2, 'd'), (8, 't'))):
    for s, b in ((1, 'l'), (-1, 'r')): y = Y[i] + .1; L += [(q + 'a1' + b, (s * .15, y, Z - .05), (s * .34, y + .06, Z - .14), f'c{i + 1}'), (q + 'a3' + b, (s * .34, y + .06, Z - .14), (s * .4, y - .1, Z - .28), q + 'a1' + b)]
empieza_libre(L)
dos(lambda s, b: cadena('bigo' + b, [(s * .1, -.96, Z + .1), (s * .26, -1.04, Z + .12), (s * .4, -.94, Z + .14), (s * .52, -.74, Z + .14), (s * .6, -.5, Z + .12)], 'cabeza'))
cadena('mele', [(0, -.36, Z + .24), (0, -.16, Z + .32), (0, .04, Z + .32), (0, .24, Z + .28)], 'cabeza')
def esc(p, n):
    a = np.arctan2(p[:, 2] - Z, p[:, 0]); u = p[:, 1] * 11.5; v = a * 3.6; fila = np.floor(u); x = np.abs(((v + .5 * (fila % 2)) % 1) - .5); d = (u - fila) - x * .9; c = mezcla(ES2, ESC, .25 + d * 1.0 + n[:, 2] * .25); return np.where((n[:, 2] < -.35)[:, None], mezcla('#d98a2a', VIE, (np.sin(p[:, 1] * 62) + .6)), c)
pieza(une(.05, *[caps((0, Y[i], Z), (0, Y[i + 1], Z), Rr[i], Rr[i + 1], f'c{i + 1}') for i in range(N)]), esc, res=.0125, tris=6000, blando=.045)
for i in range(1, N): pieza(une(.0, caps((0, Y[i] - .06, Z + Rr[i] - .03), (0, Y[i] + .1, Z + Rr[i] + .14 - i * .0045), .055, .006, f'c{i + 1}')), degr('#ff7a1e', MEL, Z + .12, Z + .3), res=.011, tris=90)
pieza(une(.01, *[caps((0, Y[-1] - .1, Z), (x, Y[-1] + .34 - abs(x) * .5, Z + z), .05, .005, f'c{N}') for x, z in ((0, .1), (.13, .04), (-.13, .04), (.07, .14), (-.07, .14))]), degr('#ff7a1e', MEL, Z - .02, Z + .16), tris=360)
def garra(q):
    i = 2 if q == 'd' else 8; y = Y[i] + .1
    def f(s, b):
        pieza(une(.05, caps((s * .12, y, Z - .04), (s * .34, y + .06, Z - .14), .1, .065, q + 'a1' + b), caps((s * .34, y + .06, Z - .14), (s * .39, y - .07, Z - .25), .06, .055, q + 'a3' + b)), lambda p, n: mezcla(ES2, ESC, .5 + n[:, 2] * .6), tris=300)
        pieza(une(0, *[caps((s * (.39 + d), y - .09, Z - .26), (s * (.4 + d * 1.9), y - .22, Z - .33), .032, .005, q + 'a3' + b) for d in (-.05, 0, .05)]), ORO, .6, res=.009, tris=150); pieza(toro((s * .36, y, Z - .19), .07, .022, q + 'a3' + b, rot=(50, 0, 0)), ORO, .6, tris=180)
    dos(f)
garra('d'); garra('t')
# cabeza: hocico largo, cejas de fuego, astas de ciervo y melena
pieza(une(.05, elip((0, -.5, Z + .1), (.235, .22, .19), 'cabeza'), elip((0, -.78, Z + .08), (.15, .22, .1), 'cabeza'), elip((.075, -.93, Z + .125), (.068, .07, .06), 'cabeza'), elip((-.075, -.93, Z + .125), (.068, .07, .06), 'cabeza')), lambda p, n: mezcla(ES2, ESC, .55 + n[:, 2] * .5), tris=900)
pieza(une(.04, elip((0, -.72, Z - .045), (.13, .23, .05), 'boca'), elip((0, -.5, Z - .02), (.17, .12, .08), 'boca')), VIE, tris=300); pieza(elip((0, -.74, Z + .0), (.105, .2, .03), 'boca'), '#7a1230', tris=120)
pieza(une(0, *[caps((s * (.1 + .02 * (k == 0)), -.92 + k * .09, Z + .035), (s * .105, -.925 + k * .09, Z - (.055 if k == 0 else .02)), .026 if k == 0 else .018, .004, 'cabeza') for s in (1, -1) for k in range(4)]), '#ffffff', .6, res=.007, tris=300)
dos(lambda s, b: (ojo(s, .15, -.66, Z + .195, .85, '#a01a06', fondo='#ffe680', ab=40), pieza(une(.01, caps((s * .08, -.73, Z + .24), (s * .26, -.5, Z + .36), .045, .008, 'cabeza'), caps((s * .1, -.68, Z + .25), (s * .32, -.48, Z + .28), .04, .006, 'cabeza')), degr('#ff7a1e', MEL, Z + .22, Z + .34), res=.01, tris=220)))
dos(lambda s, b: pieza(une(.02, curva([(s * .1, -.44, Z + .24), (s * .17, -.28, Z + .42), (s * .25, -.1, Z + .5), (s * .3, .06, Z + .62)], [.042, .036, .028, .008], 'cabeza', n=4), caps((s * .17, -.29, Z + .4), (s * .32, -.3, Z + .52), .028, .007, 'cabeza'), caps((s * .24, -.12, Z + .49), (s * .2, -.1, Z + .66), .024, .006, 'cabeza')), degr('#c97a12', '#fff0b0', Z + .25, Z + .6), .6, res=.01, tris=420))
M3 = ['mele1', 'mele2', 'mele3']
pieza(une(.03, curva([(0, -.36, Z + .24), (0, -.16, Z + .33), (0, .06, Z + .33), (0, .3, Z + .26)], [.1, .13, .1, .008], M3, n=3), *[curva([(s * .15, -.4, Z + .12 - d), (s * (.25 + d * .3), -.2, Z + .16 - d), (s * (.3 + d * .5), .02 - d * .4, Z + .16 - d * 1.2)], [.09, .085, .006], ['mele1', 'mele2'], n=3) for s in (1, -1) for d in (-.08, .04, .16)]), lambda p, n: mezcla('#ff7a1e', '#ffe08a', .35 + .4 * ruido(p * 30) + n[:, 2] * .4), res=.0125, tris=1100, blando=.06)
dos(lambda s, b: pieza(curva([(s * .1, -.96, Z + .1), (s * .26, -1.04, Z + .12), (s * .4, -.94, Z + .14), (s * .52, -.74, Z + .14), (s * .6, -.5, Z + .12)], [.022, .02, .018, .013, .004], [f'bigo{b}{i}' for i in (1, 2, 3, 4)], n=3), MEL, .6, res=.008, tris=200))
diadema((0, -.5, Z + .245), .165, rot=-10, ap=(1, 1, 1.1), g=.028, llama=1.0)
guarda()
