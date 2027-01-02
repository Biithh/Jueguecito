# Rey de las Bestias: guerrero mono de la leyenda del Viaje al Oeste. Diseño propio.
from taller import *
empieza()
PEL, PE2, CARA, ORO, OR2, ROJO, RO2, JADE, HIE = '#b8632a', '#6a3216', '#ffe2b8', '#ffc23a', '#c97a12', '#d6283a', '#8a1428', '#2fe0a0', '#3a2a3c'
hueso('vara', (-.62, 0, .73), (-.62, -.3, .73), 'handslot.r')
agranda((0, 0, .9), 1.24); PL = lambda s: [(s * .2, -.1, 1.4), (s * .3, .1, 1.62), (s * .42, .42, 1.72), (s * .5, .8, 1.58), (s * .54, 1.12, 1.26)]
dos(lambda s, b: cadena('pluma' + b, PL(s), 'head')); agranda()
dos(lambda s, b: cadena('faja' + b, [(s * .06, .2, .84), (s * .12, .42, .82), (s * .18, .68, .76), (s * .24, .96, .66)], 'chest'))
cadena('cola', [(0, .16, .42), (0, .36, .36), (0, .56, .44), (0, .7, .62), (0, .72, .84), (0, .62, 1.0)], 'hips')
# ---- cabeza: cabezota de mono con la cara clara en forma de corazón, patillas crema y diadema bien visible
agranda((0, 0, .9), 1.24)
def pelo(p, n):   # mechones: hueco oscuro entre uno y otro, punta clara y raíz castaña
    hue = np.clip(1 - cab.f(p + n * .07) / .07, 0, 1); C = mezcla(mezcla('#4a1e10', '#a8501f', (p[:, 2] - .9) / .3), '#d9782e', np.clip(n[:, 2], 0, 1) ** 2 * .5); C = mezcla(C, '#f6b45c', np.clip((p[:, 1] - .36) / .16, 0, 1) * .8); return mezcla(C, '#34120c', np.clip(hue * 2.6, 0, .85))
mel = [caps((x, y, z), (x * 1.7, y + .24, z + d), r, .01) for x, y, z, r, d in [(0, .1, 1.36, .13, .1), (.13, .12, 1.3, .12, .06), (-.13, .12, 1.3, .12, .06), (0, .2, 1.2, .15, -.02), (.14, .16, 1.1, .13, -.06), (-.14, .16, 1.1, .13, -.06)]] + [caps((0, -.12, 1.42), (.02, .02, 1.6), .1, .01), caps((.07, -.06, 1.42), (.13, .1, 1.54), .08, .01), caps((-.07, -.06, 1.42), (-.13, .1, 1.54), .08, .01)]
cab = une(.035, elip((0, .01, 1.17), (.32, .29, .3)), *mel); pieza(cab, pelo, tris=2200, res=.012)
pat = [caps((s * .22, -.12, z), (s * x, -.06, z2), r, .01) for s in (1, -1) for z, x, z2, r in ((1.0, .42, .9, .09), (1.1, .46, 1.07, .09))]
pieza(une(.03, *pat), degr('#f2bd74', '#fff0cc', .9, 1.1), tris=560)
pieza(une(.03, elip((.115, -.2, 1.2), (.145, .1, .15)), elip((-.115, -.2, 1.2), (.145, .1, .15)), elip((0, -.25, 1.035), (.19, .135, .115)), elip((0, -.19, .96), (.12, .08, .07))), degr('#f4b987', CARA, .94, 1.12), tris=760)
dos(lambda s, b: (pieza(elip((s * .35, .02, 1.2), (.05, .12, .135), rot=(0, s * 12, 0)), PEL, tris=180), pieza(elip((s * .378, -.02, 1.195), (.03, .08, .095), rot=(0, s * 12, s * -14)), '#ff9f78', tris=110)))
dos(lambda s, b: (pieza(elip((s * .112, -.285, 1.215), (.084, .04, .1), rot=(0, 0, s * 14)), '#ffffff', .75, res=.008, tris=200), pieza(elip((s * .097, -.32, 1.207), (.046, .018, .068), rot=(0, 0, s * 14)), degr('#2a1006', '#b8480c', 1.25, 1.15), .75, res=.006, tris=110), pieza(elip((s * .112, -.337, 1.238), .017), '#ffffff', .75, res=.004, tris=50), pieza(caps((s * .03, -.33, 1.275), (s * .215, -.275, 1.37), .034, .02), '#4a200c', tris=110)))
pieza(une(.01, elip((0, -.377, 1.085), (.046, .022, .028)), elip((.022, -.38, 1.073), .018), elip((-.022, -.38, 1.073), .018)), '#8a3c24', .75, res=.006, tris=100)
pieza(curva([(-.13, -.345, 1.03), (-.05, -.382, .985), (.04, -.384, .98), (.145, -.335, 1.045)], [.01, .017, .017, .01], 'head', n=3), '#6a1c14', .75, res=.006, tris=150)
pieza(caps((.075, -.378, .992), (.085, -.376, .955), .016, .003), '#ffffff', .75, res=.005, tris=60)
# diadema ancha con llama central y jade
pieza(toro((0, -.01, 1.345), .285, .042, rot=(-9, 0, 0), ap=(1, .98, 1.25)), degr(OR2, ORO, 1.29, 1.39), .6, res=.009, tris=460)
pieza(une(.015, caps((0, -.28, 1.38), (0, -.34, 1.6), .066, .008), caps((.04, -.275, 1.38), (.16, -.28, 1.52), .05, .006), caps((-.04, -.275, 1.38), (-.16, -.28, 1.52), .05, .006)), ORO, .6, res=.009, tris=320)
pieza(elip((0, -.345, 1.41), (.045, .026, .056)), JADE, .25, res=.007, tris=110)
def pluma(s, b):
    g = curva(PL(s), [.03, .05, .05, .05, .006], [f'pluma{b}{i}' for i in (1, 2, 3, 4)], n=5)
    pieza(g, lambda p, n: mezcla(mezcla('#b3122e', '#ff3a3a', (p[:, 1] + .1) / .5), ORO, (p[:, 1] - .78) / .12), res=.012, tris=340, blando=.05)
    pieza(elip((s * .2, -.1, 1.39), (.06, .05, .06)), ORO, .6, res=.009, tris=110)
dos(pluma); agranda()
# ---- cuerpo
esc = lambda p, n: np.where(((np.sin(p[:, 2] * 88 + 1.57 * np.sign(np.sin(np.arctan2(p[:, 0], -p[:, 1]) * 13))) > .1) & (np.abs(p[:, 0]) < .3))[:, None], mezcla(OR2, ORO, (p[:, 2] - .45) / .3), hx('#e39a1e'))
pieza(une(.06, elip((0, 0, .7), (.215, .165, .17), 'chest'), elip((0, 0, .54), (.165, .135, .14), 'spine')), degr('#6a1020', '#b31c34', .45, .8), res=.011, tris=500)
pieza(une(.03, elip((.085, -.1, .715), (.115, .085, .105), 'chest'), elip((-.085, -.1, .715), (.115, .085, .105), 'chest'), elip((0, .1, .72), (.16, .085, .11), 'chest')), degr(OR2, ORO, .62, .78), .6, res=.01, tris=560)
pieza(elip((0, -.185, .705), (.04, .025, .05), 'chest'), JADE, .3, res=.007, tris=90)
pieza(toro((0, 0, .475), .15, .042, 'hips', ap=(1.08, .95, 1.2)), degr('#0f7a72', '#35d6b4', .42, .5), tris=260)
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
    pieza(corta(g, pl), lambda p, n: np.where((p[:, 1] > .87)[:, None], hx(ORO), mezcla('#0f7a72', '#3fe0bc', (p[:, 1] - .2) / .8)), res=.011, tris=420, blando=.05)
dos(faja)
C = [(0, .16, .42), (0, .36, .36), (0, .56, .44), (0, .7, .62), (0, .72, .84), (0, .62, 1.0)]
pieza(curva(C, [.05, .05, .052, .056, .066, .03], [f'cola{i}' for i in (1, 2, 3, 4, 5)], n=4), lambda p, n: mezcla(PEL, '#ffe2a8', (p[:, 2] - .82) / .12), tris=560, blando=.05)
# pañuelo de jade: el color frío que separa el oro del rojo
nud = lambda p, n: mezcla('#0f7a72', '#35d6b4', .45 + n[:, 2] * .7)
pieza(une(.03, toro((0, -.0, .815), .175, .062, 'chest', rot=(6, 0, 0), ap=(1.12, .98, .95)), elip((0, -.19, .775), (.1, .05, .09), 'chest')), nud, tris=520); pieza(elip((0, -.235, .79), (.04, .03, .045), 'chest'), ORO, .6, res=.008, tris=90)
# ---- bastón de los mares: hierro oscuro, remates de oro y jade
pieza(cil((-.62, -.98, .73), (-.62, .82, .73), .034, h='vara', red=.008), degr('#2a1a2e', '#6a3a4c', .69, .77), .6, res=.011, tris=260)
for y0, y1 in ((-1.06, -.78), (.62, .9)):
    pieza(une(.006, cil((-.62, y0, .73), (-.62, y1, .73), .056, red=.018, h='vara'), toro((-.62, y0 + .05, .73), .056, .014, 'vara', rot=(90, 0, 0)), toro((-.62, y1 - .05, .73), .056, .014, 'vara', rot=(90, 0, 0))), degr(OR2, ORO, .68, .77), .6, res=.009, tris=420); pieza(toro((-.62, (y0 + y1) / 2, .73), .056, .018, 'vara', rot=(90, 0, 0)), JADE, .25, res=.009, tris=160)
guarda()
