# Forma de tigre del Rey: lomo bajo, cabezón, garras de oro y pañuelo rojo. Diseño propio.
from fiera import *
NAR, NA2, BLA, NEG = '#ff8a1e', '#d8560e', '#fff3dc', '#3a160c'
COL = [(0, .42, .64), (0, .62, .6), (0, .8, .68), (0, .9, .86), (0, .86, 1.06), (0, .74, 1.18)]
cuatro(.19, -.3, .34, .58, .84, -.6, COL, extra=())
ray = lambda fr, um: lambda p: (np.sin(p[:, 1] * fr + 1.8 * np.sin(np.abs(p[:, 0]) * 11 + p[:, 2] * 4)) > um)
def pelo(p, n):
    c = mezcla(NA2, NAR, (p[:, 2] - .25) / .4); c = np.where((ray(25, .58)(p) & (p[:, 2] > .46))[:, None], hx(NEG), c); return mezcla(c, BLA, (-n[:, 2] - .25) / .3)
pieza(une(.1, elip((0, -.24, .6), (.235, .25, .225), 'pecho'), elip((0, .05, .585), (.19, .26, .18), 'pecho'), elip((0, .3, .59), (.215, .22, .205), 'grupa'), caps((0, -.34, .66), (0, -.48, .76), .17, .17, 'cuello')), pelo, res=.0115, tris=3400, blando=.06)
def pata(s, b):
    X = s * .2; rayas = lambda p, n: np.where(((np.sin(p[:, 2] * 46) > .45) & (n[:, 0] * s > -.2) & (p[:, 2] > .2))[:, None], hx(NEG), mezcla(BLA, mezcla(NA2, NAR, p[:, 2] / .5), (p[:, 2] - .1) / .12))
    pieza(une(.05, caps((X, -.3, .55), (X, -.25, .32), .13, .088, 'da1' + b), caps((X, -.25, .32), (X, -.3, .1), .085, .08, 'da2' + b), elip((X, -.36, .085), (.108, .145, .085), 'da3' + b)), rayas, res=.0115, tris=900)
    pieza(une(.05, caps((s * .19, .34, .55), (s * .21, .25, .34), .15, .1, 'ta1' + b), caps((s * .21, .25, .34), (s * .21, .4, .14), .09, .07, 'ta2' + b), elip((s * .21, .33, .075), (.1, .135, .075), 'ta3' + b)), rayas, res=.0115, tris=900)
    pieza(une(0, *[caps((X + d, -.47, .1), (X + d * 1.25, -.57, .045), .026, .006, 'da3' + b) for d in (-.062, 0, .062)]), ORO, .6, res=.008, tris=170)
    pieza(une(0, *[caps((s * .21 + d, .22, .08), (s * .21 + d * 1.2, .145, .03), .022, .005, 'ta3' + b) for d in (-.055, .055)]), ORO, .6, res=.008, tris=100)
    pieza(une(.01, toro((X, -.29, .17), .09, .03, 'da2' + b), toro((X, -.285, .225), .092, .02, 'da2' + b)), degr(OR2, ORO, .14, .24), .6, tris=300); pieza(elip((X + s * .1, -.3, .19), (.02, .035, .035), 'da2' + b), JADE, .22, res=.007, tris=70)
dos(pata)
# cabeza
cz = lambda p, n: np.where(((np.abs(np.sin(p[:, 2] * 24 + np.abs(p[:, 0]) * 5)) > .84) & (np.abs(p[:, 0]) > .17) & (p[:, 1] > -.78))[:, None] | ((np.abs(p[:, 0]) < .035 + .03 * np.sin(p[:, 2] * 60)) & (p[:, 2] > 1.0) & (p[:, 1] < -.62))[:, None] | ((np.sin(p[:, 1] * 30 + np.abs(p[:, 0]) * 9) > .62) & (p[:, 1] > -.5) & (np.abs(p[:, 0]) < .2))[:, None], hx(NEG), mezcla(NA2, NAR, (p[:, 2] - .66) / .2))
pieza(une(.05, elip((0, -.58, .88), (.31, .275, .27), 'cabeza'), *[caps((s * .24, -.56, .82 + d), (s * .42, -.48, .78 + d * 1.7), .09, .01, 'cabeza') for s in (1, -1) for d in (-.07, .03)]), cz, res=.0115, tris=2200)
pieza(une(.04, elip((.085, -.82, .8), (.11, .1, .085), 'cabeza'), elip((-.085, -.82, .8), (.11, .1, .085), 'cabeza'), elip((.12, -.77, .9), (.095, .06, .09), 'cabeza'), elip((-.12, -.77, .9), (.095, .06, .09), 'cabeza')), BLA, tris=560)
pieza(une(.03, elip((0, -.77, .71), (.13, .12, .055), 'boca')), BLA, tris=200); pieza(elip((0, -.8, .745), (.09, .09, .03), 'boca'), '#b0243a', res=.009, tris=120)
pieza(elip((0, -.91, .85), (.052, .03, .036), 'cabeza'), '#e0506a', .6, res=.008, tris=110); dos(lambda s, b: pieza(caps((s * .075, -.86, .755), (s * .075, -.885, .665), .027, .006, 'cabeza'), '#ffffff', .6, res=.007, tris=90))
dos(lambda s, b: (ojo(s, .125, -.825, .94, .95, '#0c6a50', fondo='#fff6c8'), ceja(s, .13, -.845, 1.03, 1.1, NEG)))
dos(lambda s, b: (pieza(une(.02, caps((s * .21, -.52, 1.06), (s * .31, -.5, 1.24), .105, .04, 'cabeza')), lambda p, n: np.where((p[:, 2] > 1.2)[:, None], hx(NEG), mezcla(NA2, NAR, (p[:, 2] - 1.0) / .2)), tris=300), pieza(elip((s * .262, -.585, 1.15), (.045, .03, .075), 'cabeza'), '#ffb49a', tris=90)))
diadema((0, -.56, 1.035), .262, rot=-14)
# pañuelo, faldón y cola
pieza(une(.02, toro((0, -.41, .69), .215, .058, 'cuello', rot=(58, 0, 0)), elip((0, -.3, .9), (.1, .07, .06), 'cuello')), degr(RO2, ROJO, .5, .85), tris=420)
pieza(une(.015, curva([(-.03, -.27, .92), (-.15, -.14, .91), (-.27, .06, .8)], [.05, .062, .02], 'pecho', n=4), curva([(-.02, -.25, .93), (-.06, -.06, .93), (-.15, .17, .87)], [.045, .055, .018], 'pecho', n=4)), degr(RO2, '#ff4a4a', .78, .94), tris=360)
pieza(curva(COL, [.06, .06, .062, .066, .075, .03], [f'cola{i}' for i in range(1, 6)], n=4), lambda p, n: np.where((np.sin(np.hypot(p[:, 1] - .4, p[:, 2] - .6) * 34) > .3)[:, None] | (p[:, 2] > 1.08)[:, None], hx(NEG), hx(NAR)), tris=520, blando=.05)
guarda()
