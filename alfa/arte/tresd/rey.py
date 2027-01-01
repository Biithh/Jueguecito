# Rey de las Bestias: guerrero mono de la leyenda del Viaje al Oeste. Diseño propio.
from taller import *
empieza()
PEL, PE2, CARA, ORO, OR2, ROJO, RO2, JADE, HIE = '#a8602a', '#5e2e14', '#ffdcae', '#ffc23a', '#c97a12', '#d6283a', '#8a1428', '#2fe0a0', '#3a2a3c'
hueso('vara', (-.62, 0, .73), (-.62, -.3, .73), 'handslot.r')
dos(lambda s, b: cadena('pluma' + b, [(s * .1, -.2, 1.42), (s * .17, -.02, 1.72), (s * .24, .3, 1.84), (s * .3, .66, 1.72), (s * .34, .96, 1.44)], 'head'))
dos(lambda s, b: cadena('faja' + b, [(s * .06, .2, .84), (s * .12, .42, .82), (s * .18, .68, .76), (s * .24, .96, .66)], 'chest'))
cadena('cola', [(0, .16, .42), (0, .36, .36), (0, .56, .44), (0, .7, .62), (0, .72, .84), (0, .62, 1.0)], 'hips')
# ---- cabeza
mech = [caps((s * .2, -.1, .98), (s * .42, .0, .9), .09, .012) for s in (1, -1)] + [caps((s * .24, -.04, 1.1), (s * .47, .1, 1.06), .1, .012) for s in (1, -1)] + [caps((s * .2, .1, 1.3), (s * .36, .3, 1.5), .11, .01) for s in (1, -1)]
mel = [caps((x, y, z), (x * 2.1, y + .26, z + d), r, .008) for x, y, z, r, d in [(0, -.06, 1.4, .13, .26), (.09, .04, 1.4, .12, .2), (-.09, .04, 1.4, .12, .2), (0, .14, 1.34, .14, .16), (.12, .18, 1.22, .13, .03), (-.12, .18, 1.22, .13, .03), (0, .2, 1.1, .14, -.08)]]
pelo = lambda p, n: mezcla(mezcla(PE2, PEL, (p[:, 2] - .85) / .3), '#f2b04e', np.clip((p[:, 2] - 1.36) / .3, 0, 1) * .9 + .12 * ruido(p * 22))
pieza(une(.05, elip((0, .01, 1.17), (.31, .29, .29)), *mech, *mel), pelo, tris=1500, res=.014)
pieza(une(.035, elip((.11, -.2, 1.2), (.125, .09, .125)), elip((-.11, -.2, 1.2), (.125, .09, .125)), elip((0, -.245, 1.045), (.17, .12, .105)), elip((0, -.19, .97), (.1, .08, .06))), degr('#f0b983', CARA, .95, 1.15), tris=700)
dos(lambda s, b: (pieza(elip((s * .335, .03, 1.19), (.045, .1, .115), rot=(0, s * 12, 0)), PEL, tris=160), pieza(elip((s * .36, -.005, 1.185), (.03, .065, .078), rot=(0, s * 12, s * -14)), '#f2a27a', tris=100)))
dos(lambda s, b: (pieza(elip((s * .106, -.276, 1.205), (.071, .035, .082), rot=(0, 0, s * 14)), '#ffffff', .6, res=.008, tris=180), pieza(elip((s * .094, -.305, 1.2), (.036, .016, .054), rot=(0, 0, s * 14)), '#241008', .6, res=.006, tris=90), pieza(elip((s * .108, -.319, 1.226), .013), '#ffffff', .2, res=.004, tris=40), pieza(caps((s * .035, -.318, 1.272), (s * .2, -.268, 1.345), .028, .018), '#5a2c10', tris=90)))
pieza(une(.01, elip((0, -.36, 1.085), (.04, .022, .026)), elip((.02, -.362, 1.075), .016), elip((-.02, -.362, 1.075), .016)), '#7a3a22', res=.006, tris=90)
pieza(curva([(-.1, -.335, 1.03), (-.04, -.366, 1.0), (.03, -.368, .998), (.115, -.325, 1.045)], [.008, .012, .012, .008], 'head', n=3), '#6a2418', res=.006, tris=130)
# diadema con llama y jade
pieza(toro((0, -.005, 1.335), .262, .032, rot=(-9, 0, 0), ap=(1, .97, 1.15)), degr(OR2, ORO, 1.28, 1.36), .6, res=.009, tris=420)
pieza(une(.015, caps((0, -.262, 1.37), (0, -.3, 1.53), .05, .008), caps((.03, -.255, 1.37), (.11, -.262, 1.47), .038, .006), caps((-.03, -.255, 1.37), (-.11, -.262, 1.47), .038, .006)), ORO, .6, res=.008, tris=260)
pieza(elip((0, -.305, 1.385), (.032, .02, .04)), JADE, .3, res=.006, tris=90)
def pluma(s, b):
    P = [(s * .1, -.2, 1.42), (s * .17, -.02, 1.72), (s * .24, .3, 1.84), (s * .3, .66, 1.72), (s * .34, .96, 1.44)]; g = curva(P, [.03, .05, .062, .05, .006], [f'pluma{b}{i}' for i in (1, 2, 3, 4)], n=5)
    pieza(g, lambda p, n: np.where((np.sin(np.hypot(p[:, 1] + .2, p[:, 2] - 1.2) * 34) > .55)[:, None], hx('#5a1220'), mezcla('#ff5a30', '#ffc23a', (p[:, 1] + .1) / .9)), res=.012, tris=420, blando=.05)
dos(pluma)
# ---- cuerpo
esc = lambda p, n: np.where(((np.sin(p[:, 2] * 88 + 1.57 * np.sign(np.sin(np.arctan2(p[:, 0], -p[:, 1]) * 13))) > .1) & (np.abs(p[:, 0]) < .3))[:, None], mezcla(OR2, ORO, (p[:, 2] - .45) / .3), hx('#e39a1e'))
pieza(une(.06, elip((0, 0, .7), (.215, .165, .17), 'chest'), elip((0, 0, .54), (.165, .135, .14), 'spine')), degr('#6a1020', '#b31c34', .45, .8), res=.011, tris=500)
pieza(une(.03, elip((.085, -.1, .715), (.115, .085, .105), 'chest'), elip((-.085, -.1, .715), (.115, .085, .105), 'chest'), elip((0, .1, .72), (.16, .085, .11), 'chest')), degr(OR2, ORO, .62, .78), .6, res=.01, tris=560)
pieza(elip((0, -.185, .705), (.04, .025, .05), 'chest'), JADE, .3, res=.007, tris=90)
pieza(une(.02, toro((0, 0, .85), .13, .05, 'chest', ap=(1.1, 1, 1)), elip((.0, .16, .85), (.08, .06, .06), 'chest')), degr(RO2, ROJO, .78, .88), tris=300)
pieza(toro((0, 0, .475), .15, .042, 'hips', ap=(1.08, .95, 1.2)), degr(RO2, ROJO, .42, .5), tris=260)
pieza(une(.012, cil((0, -.17, .475), (0, -.205, .475), .068, red=.012, h='hips')), ORO, .6, res=.008, tris=160); pieza(elip((0, -.205, .475), (.034, .016, .034), 'hips'), JADE, .3, res=.006, tris=70)
tig = lambda p, n: np.where((np.sin(np.arctan2(p[:, 0], p[:, 1]) * 9 + 2.2 * np.sin(p[:, 2] * 21)) > .62)[:, None], hx('#3a1c10'), mezcla('#fff0c8', '#ff9a2c', (p[:, 2] - .235) / .06))
pieza(corta(casca(cil((0, 0, .2), (0, 0, .47), .285, .16, .01, 'hips'), .02), caja((0, 0, .36), (.5, .5, .105), .01, 'hips')), tig, res=.011, tris=800, pesos=lambda v: {'hips': np.clip((v[:, 2] - .2) / .2, .25, 1), 'upperleg.l': np.clip(v[:, 0] * 5, 0, 1) * np.clip((.45 - v[:, 2]) * 4, 0, 1), 'upperleg.r': np.clip(-v[:, 0] * 5, 0, 1) * np.clip((.45 - v[:, 2]) * 4, 0, 1)})
def pierna(s, b):
    pieza(une(.05, caps((s * .11, 0, .38), (s * .125, 0, .21), .105, .1, 'upperleg.' + b), caps((s * .125, 0, .2), (s * .125, 0, .14), .1, .07, 'lowerleg.' + b)), degr('#1e1430', '#3c2a5c', .12, .36), tris=320)
    pieza(une(.03, caps((s * .125, .01, .15), (s * .125, .02, .07), .088, .085, 'foot.' + b), elip((s * .13, -.07, .065), (.1, .15, .07), 'foot.' + b), elip((s * .135, -.2, .085), (.07, .07, .065), 'toes.' + b)), degr('#2a1830', '#4a2c52', .0, .14), tris=380)
    pieza(une(.01, toro((s * .125, .012, .155), .083, .026, 'lowerleg.' + b), elip((s * .137, -.262, .11), (.034, .034, .04), 'toes.' + b)), ORO, .6, tris=260)
dos(pierna)
def brazo(s, b):
    pieza(une(.04, caps((s * .17, 0, .775), (s * .34, 0, .77), .085, .068, 'upperarm.' + b), caps((s * .34, 0, .77), (s * .5, 0, .765), .068, .07, 'lowerarm.' + b)), lambda p, n: mezcla(PE2, PEL, .5 + n[:, 2] * .6), tris=360)
    pieza(une(.02, elip((s * .215, 0, .835), (.135, .135, .075), 'upperarm.' + b, rot=(0, s * 20, 0)), caps((s * .2, 0, .9), (s * .33, 0, .96), .05, .01, 'upperarm.' + b)), degr(OR2, ORO, .78, .9), .6, tris=360)
    pieza(toro((s * .255, 0, .79), .125, .024, 'upperarm.' + b, rot=(0, s * 20, 0)), ROJO, tris=240)
    pieza(une(.01, cil((s * .395, 0, .765), (s * .52, 0, .765), .078, .092, .015, 'lowerarm.' + b)), degr(OR2, ORO, .7, .83), .6, tris=240); pieza(une(0, cil((s * .44, 0, .765), (s * .475, 0, .765), .091, .094, .01, 'lowerarm.' + b)), ROJO, tris=180)
    m = [caps((s * .6, y, .78), (s * .7, y, .715), .05, .042, 'hand.' + b) for y in (-.072, 0, .072)] + [caps((s * .58, -.07, .74), (s * .66, -.1, .69), .036, .03, 'hand.' + b)]
    pieza(une(.025, elip((s * .6, 0, .755), (.105, .118, .085), 'hand.' + b), *m), lambda p, n: mezcla(CARA, PEL, (p[:, 2] - .735) / .05), tris=460)
dos(brazo)
def faja(s, b):
    P = [(s * .06, .2, .84), (s * .12, .42, .82), (s * .18, .68, .76), (s * .24, .96, .66)]; g = curva(P, [.03, .06, .07, .05], [f'faja{b}{i}' for i in (1, 2, 3)], n=5); pl = G(lambda p: np.abs(p[:, 2] - np.interp(p[:, 1], [.2, .42, .68, .96], [.84, .82, .76, .66])) - .014, [], g.lo, g.hi)
    pieza(corta(g, pl), lambda p, n: np.where((p[:, 1] > .87)[:, None], hx(ORO), mezcla(ROJO, '#ff5a4a', (p[:, 1] - .2) / .8)), res=.011, tris=420, blando=.05)
dos(faja)
C = [(0, .16, .42), (0, .36, .36), (0, .56, .44), (0, .7, .62), (0, .72, .84), (0, .62, 1.0)]
pieza(curva(C, [.05, .05, .052, .056, .066, .03], [f'cola{i}' for i in (1, 2, 3, 4, 5)], n=4), lambda p, n: mezcla(PEL, '#ffe2a8', (p[:, 2] - .82) / .12), tris=560, blando=.05)
# ---- bastón de los mares: hierro oscuro, remates de oro y jade
pieza(cil((-.62, -.98, .73), (-.62, .82, .73), .034, h='vara', red=.008), degr('#2a1a2e', '#6a3a4c', .69, .77), .6, res=.011, tris=260)
for y0, y1 in ((-1.06, -.78), (.62, .9)):
    pieza(une(.006, cil((-.62, y0, .73), (-.62, y1, .73), .056, red=.018, h='vara'), toro((-.62, y0 + .05, .73), .056, .014, 'vara', rot=(90, 0, 0)), toro((-.62, y1 - .05, .73), .056, .014, 'vara', rot=(90, 0, 0))), degr(OR2, ORO, .68, .77), .6, res=.009, tris=420); pieza(toro((-.62, (y0 + y1) / 2, .73), .056, .018, 'vara', rot=(90, 0, 0)), JADE, .25, res=.009, tris=160)
guarda()
