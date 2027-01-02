# Quilin celestial: la forma definitiva del Rey. Cuerpo de ciervo con escamas de jade, cabeza de dragón, astas de luz y melena de fuego blanco. Diseño propio.
from fiera import *
ES, E2, VIE, LUZ, MEL, ME2 = '#1f9a92', '#0c4a66', '#ffe9b0', '#eafff6', '#8dffe0', '#22c8b8'
yd, yt, z = -.42, .46, 1.02
COL = [(0, .56, 1.06), (0, .8, 1.16), (0, 1.02, 1.12), (0, 1.22, 1.2), (0, 1.4, 1.4)]
ME = [(0, -.58, 1.76), (0, -.36, 1.74), (0, -.19, 1.56), (0, -.07, 1.36), (0, .06, 1.24)]; MB = lambda s: [(s * .12, -.72, 1.42), (s * .22, -.64, 1.26), (s * .23, -.56, 1.08), (s * .15, -.5, .9)]   # la crin baja pegada a la nuca y la gola cuelga por el pecho: echadas hacia atrás parecían alas
cuatro(.2, yd, yt, z, 1.56, -.82, COL, dz=1.0)
cadena('mele', ME, 'cabeza'); dos(lambda s, b: cadena('mela' + b, MB(s), 'cuello')); dos(lambda s, b: cadena('bigo' + b, [(s * .08, -1.22, 1.5), (s * .24, -1.3, 1.5), (s * .4, -1.18, 1.56), (s * .54, -.96, 1.58)], 'cabeza'))
def esc(p, n):
    a = np.arctan2(p[:, 2] - 1.0, p[:, 0]); u = p[:, 1] * 12.5; v = a * 4.2; fila = np.floor(u); x = np.abs(((v + .5 * (fila % 2)) % 1) - .5); d = (u - fila) - x * .9; c = mezcla(E2, ES, .2 + d * .95 + n[:, 2] * .3); c = np.where((d > .78)[:, None], hx('#ffd25a'), c); return mezcla(c, VIE, (-n[:, 2] - .2) / .3)
pieza(une(.13, elip((0, -.34, 1.02), (.245, .27, .27), 'pecho'), elip((0, .04, 1.0), (.205, .3, .21), 'pecho'), elip((0, .42, 1.02), (.235, .24, .235), 'grupa'), caps((0, -.5, 1.14), (0, -.7, 1.44), .2, .155, 'cuello')), esc, res=.0125, tris=4200, blando=.07)
def pata(s, b):
    c = lambda p, nn: mezcla('#ffd25a', mezcla(E2, ES, .3 + p[:, 2] * .9), (p[:, 2] - .14) / .1)
    pieza(une(.06, caps((s * .19, yd, .96), (s * .21, yd + .05, .54), .135, .07, 'da1' + b), caps((s * .21, yd + .05, .53), (s * .21, yd, .16), .066, .052, 'da2' + b)), c, tris=620)
    pieza(une(.06, caps((s * .19, yt, .98), (s * .22, yt - .1, .58), .16, .085, 'ta1' + b), caps((s * .22, yt - .1, .57), (s * .22, yt + .07, .24), .076, .056, 'ta2' + b), caps((s * .22, yt + .07, .24), (s * .22, yt + .02, .14), .054, .05, 'ta3' + b)), c, tris=680)
    for q, x, y, h in (('d', .21, yd - .01, 'da3' + b), ('t', .22, yt + .0, 'ta3' + b)):
        pieza(une(.02, cil((s * x, y - .03, .0), (s * x, y, .13), .088, .062, .02, h)), ORO, .6, tris=180); pieza(une(.02, *[caps((s * x + math.cos(a) * .05, y + .02 + math.sin(a) * .05, .16), (s * x + math.cos(a) * .12, y + .05 + math.sin(a) * .13, .27 + .05 * (k % 2)), .045, .005, h) for k, a in enumerate((.0, 1.1, 2.1, 3.14))]), degr(ME2, LUZ, .16, .3), .24, res=.011, tris=200)
    pieza(une(.02, *[caps((s * .2, yd + .02 + k * .05, .95 - k * .07), (s * .34, yd + .2 + k * .07, 1.08 - k * .1), .07, .006, 'pecho') for k in range(3)]), degr(ME2, LUZ, .8, 1.06), .24, res=.012, tris=260)
dos(pata)
# cabeza
pieza(une(.05, elip((0, -.78, 1.56), (.23, .23, .2), 'cabeza'), elip((0, -1.04, 1.5), (.145, .23, .105), 'cabeza'), elip((.07, -1.2, 1.535), (.066, .07, .058), 'cabeza'), elip((-.07, -1.2, 1.535), (.066, .07, .058), 'cabeza')), lambda p, n: mezcla(mezcla(E2, ES, .55 + n[:, 2] * .6), VIE, (-p[:, 1] - 1.06) / .16), res=.012, tris=1100)
pieza(une(.04, elip((0, -.99, 1.375), (.125, .22, .05), 'boca'), elip((0, -.78, 1.41), (.16, .12, .08), 'boca')), VIE, tris=300); pieza(elip((0, -1.0, 1.42), (.1, .19, .03), 'boca'), '#0a6a8a', tris=120)
pieza(une(0, *[caps((s * (.1 + .016 * (k == 0)), -1.18 + k * .09, 1.455), (s * .1, -1.185 + k * .09, 1.365 if k == 0 else 1.4), .025 if k == 0 else .017, .004, 'cabeza') for s in (1, -1) for k in range(4)]), '#ffffff', .6, res=.007, tris=300)
dos(lambda s, b: (pieza(elip((s * .145, -.94, 1.645), (.07, .04, .05), 'cabeza', rot=(0, s * 14, s * 40)), '#ffffff', .2, res=.007, tris=170), pieza(une(.01, caps((s * .07, -1.02, 1.67), (s * .26, -.78, 1.8), .046, .008, 'cabeza'), caps((s * .1, -.96, 1.68), (s * .34, -.76, 1.7), .04, .006, 'cabeza')), degr('#ffb52e', '#fff0b0', 1.66, 1.78), .6, res=.01, tris=220)))
# astas de luz
dos(lambda s, b: pieza(une(.022, curva([(s * .1, -.72, 1.72), (s * .2, -.6, 1.94), (s * .33, -.42, 2.1), (s * .36, -.2, 2.3)], [.05, .044, .034, .007], 'cabeza', n=4), curva([(s * .2, -.6, 1.93), (s * .36, -.66, 2.02), (s * .44, -.7, 2.18)], [.036, .03, .006], 'cabeza', n=3), curva([(s * .31, -.45, 2.08), (s * .48, -.4, 2.18), (s * .56, -.34, 2.34)], [.03, .026, .006], 'cabeza', n=3), caps((s * .3, -.48, 2.04), (s * .2, -.44, 2.26), .028, .006, 'cabeza')), degr('#ffb52e', '#f4fff0', 1.76, 1.98), .24, res=.0115, tris=900))
# melena, barba y cola de fuego
def fue(ax, L0, L1):   # mechones: raíz honda, cuerpo turquesa y punta clara, con vetas anchas a lo largo (antes, ruido fino que parecía un damero)
    def c(p, n):
        u = np.clip((p[:, 1] - L0) / (L1 - L0), 0, 1); v = .5 + .5 * np.sin(np.arctan2(p[:, 2] - ax, p[:, 0] + 1e-4) * 7 + u * 5); b = mezcla('#0f7f8c', '#2fd3bd', .15 + .55 * v + n[:, 2] * .35); return mezcla(b, LUZ, (u - .6) / .4 + (v - .5) * .35)
    return c
TU = [(-.52, 1.78, .3, .15, 1), (-.4, 1.74, .34, .1, 1), (-.27, 1.62, .34, .02, 2), (-.16, 1.49, .32, -.05, 3), (-.06, 1.35, .28, -.09, 4)]   # mechones cortos que salen de la nuca: y, z, largo, subida, hueso
pieza(une(.035, curva(ME, [.12, .14, .135, .11, .03], [f'mele{i}' for i in (1, 2, 3, 4)], n=3), *[curva([(x, y, z_), (x * 1.9, y + l * .5, z_ + d * .9), (x * 2.2, y + l, z_ + d * 1.5 - .03)], [.085, .075, .005], [f'mele{h}', f'mele{h}'], n=3) for y, z_, l, d, h in TU for x in (.05, -.05)]), fue(1.5, -.66, .32), .24, res=.0135, tris=1900, blando=.07)
def gola(p, n): u = np.clip((1.46 - p[:, 2]) / .56, 0, 1); v = .5 + .5 * np.sin(p[:, 0] * 46 + u * 4); return mezcla(mezcla('#0f7f8c', '#2fd3bd', .2 + .5 * v + n[:, 2] * .3), LUZ, (u - .55) / .4 + (v - .5) * .35)
dos(lambda s, b: pieza(une(.03, curva(MB(s), [.1, .12, .1, .006], [f'mela{b}{i}' for i in (1, 2, 3)], n=3), *[curva([(s * x, -.68, 1.34), (s * (x + .1), -.56, 1.2), (s * (x + .12), -.44, 1.02 + d)], [.08, .08, .005], [f'mela{b}1', f'mela{b}2'], n=3) for x, d in ((.15, .06), (.06, -.12))]), gola, .24, res=.0135, tris=1000, blando=.07))
pieza(une(.03, curva(COL, [.075, .13, .17, .13, .008], [f'cola{i}' for i in (1, 2, 3, 4)], n=4), *[curva([(0, .84, 1.16), (x, 1.1, 1.12 + d), (x * 1.9, 1.34, 1.24 + d * 2)], [.08, .1, .006], ['cola2', 'cola3'], n=3) for x in (.13, -.13) for d in (-.07, .06)]), fue(1.16, .5, 1.42), .24, res=.0135, tris=1300, blando=.07)
pieza(une(.01, caps((0, -1.1, 1.36), (0, -1.02, 1.16), .05, .006, 'boca'), caps((.05, -1.06, 1.36), (.07, -.98, 1.2), .035, .005, 'boca'), caps((-.05, -1.06, 1.36), (-.07, -.98, 1.2), .035, .005, 'boca')), fue(1.2, -1.12, -.96), .24, res=.01, tris=220)
dos(lambda s, b: pieza(curva([(s * .08, -1.22, 1.5), (s * .24, -1.3, 1.5), (s * .4, -1.18, 1.56), (s * .54, -.96, 1.58)], [.022, .02, .016, .004], [f'bigo{b}{i}' for i in (1, 2, 3)], n=3), '#ffd25a', .6, res=.008, tris=180))
diadema((0, -.78, 1.7), .17, rot=-10, g=.034, llama=1.35)
# arnés: collar y mantilla del Rey
pieza(une(.015, toro((0, -.5, 1.13), .235, .045, 'cuello', rot=(52, 0, 0))), degr(OR2, ORO, .95, 1.3), .6, tris=380); pieza(elip((0, -.68, .98), (.055, .04, .07), 'cuello'), JADE, .2, res=.008, tris=110)
pieza(corta(casca(une(.13, elip((0, -.3, 1.02), (.262, .3, .285), 'pecho'), elip((0, .06, 1.0), (.235, .32, .24), 'pecho')), .016), medio((0, 0, -1), -.95), medio((0, 1, 0), .24), medio((0, -1, 0), .16)), lambda p, n: np.where(((p[:, 2] < .99) | (p[:, 1] > .2) | (p[:, 1] < -.12))[:, None], hx(ORO), mezcla(RO2, ROJO, (p[:, 2] - .9) / .3)), .8, res=.0125, tris=620)
guarda()
