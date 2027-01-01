from gente import *
import gente
empieza(); MOR, MO2, CLA, ORO, BAR, PIEL = '#6a3ce0', '#35188a', '#a07cff', '#ffc83a', '#f4f2ff', '#ffc9a0'; gente.PARP = '#e09a78'
agranda((0, 0, .9), 1.14); H = [(0, .12, 1.42), (0, .24, 1.62), (.05, .44, 1.76), (.1, .68, 1.74)]; cadena('gorro', H, 'head'); B = [(0, -.24, 1.0), (0, -.3, .82), (0, -.31, .64), (0, -.27, .46)]; cadena('barba', B, 'head')
cabeza(PIEL); ojos('#4a2ad0', '#ffffff', ang=-4, z=1.2, tam=.95, parp=.045); nariz(PIEL, 1.1, .05)
bb = lambda p, n: mezcla('#b9b4e8', BAR, .5 + n[:, 2] * .5 + .25 * np.sin(p[:, 0] * 70 + p[:, 2] * 9))
pieza(une(.03, curva(B, [.15, .16, .12, .01], ['barba1', 'barba2', 'barba3'], n=4, k=.02), *[caps((s * .1, -.2, 1.02), (s * .27, -.08, 1.06), .085, .05) for s in (1, -1)]), bb, tris=900, blando=.05)
dos(lambda s, b: pieza(curva([(s * .02, -.3, 1.055), (s * .12, -.3, 1.04), (s * .22, -.25, 1.0), (s * .28, -.22, 1.06)], [.035, .048, .03, .004], 'head', n=3), BAR, tris=200))
pieza(une(.05, elip((0, .1, 1.1), (.33, .25, .2)), *[caps((s * .27, .02, 1.16), (s * .33, .02, .92), .1, .02) for s in (1, -1)], caps((0, .26, 1.05), (0, .33, .84), .15, .03)), bb, tris=420)   # melena blanca por los lados y la nuca
# sombrero picudo doblado, ala ancha, cinta con luna y estrellas
som = lambda p, n: mezcla(MO2, MOR, .35 + n[:, 2] * .8)
pieza(elip((0, .1, 1.4), (.47, .43, .045), rot=(-24, 0, 0)), som, tris=800); pieza(toro((0, .1, 1.397), .445, .026, rot=(-24, 0, 0), ap=(1, .92, 1)), ORO, .6, tris=420)
pieza(curva(H, [.285, .2, .11, .012], ['gorro1', 'gorro2', 'gorro3'], n=5, k=.02), som, tris=900, blando=.07); pieza(toro((0, .1, 1.44), .262, .04, rot=(-24, 0, 0)), ORO, .6, tris=300); pieza(elip((0, -.17, 1.58), (.062, .035, .07)), '#59e0ff', .25, res=.008, tris=110)
def estrella(c, r, h, n=(0, -1, 0)):
    a = V(*n); u = np.cross(a, V(0, 0, 1)); u /= np.linalg.norm(u); w = np.cross(u, a); pieza(une(.004, *[caps(c, tuple(V(*c) + (u * math.sin(k * TAU5) + w * math.cos(k * TAU5)) * r), r * .34, .004, h) for k in range(5)]), '#ffe680', .25, res=.007, tris=110)
TAU5 = math.tau / 5
estrella((-.19, -.0, 1.62), .06, 'gorro1', (-.7, -.9, .3)); estrella((.21, .1, 1.6), .05, 'gorro1', (.9, -.5, .3)); estrella((.14, .42, 1.65), .05, 'gorro2', (.3, .9, .2))
agranda()
# túnica acampanada con mangas anchas
tun = lambda p, n: np.where((p[:, 2] < .1)[:, None], hx(ORO), np.where(((np.abs(p[:, 0]) < .045) & (p[:, 1] < 0))[:, None], hx(CLA), mezcla(MO2, MOR, .3 + (p[:, 2] - .1) * .9 + n[:, 2] * .3)))
pieza(une(.05, elip((0, 0, .7), (.2, .16, .17), 'chest'), cil((0, 0, .05), (0, 0, .6), .36, .17, .03, 'hips')), tun, tris=1100, pesos=lambda v: {'chest': np.clip((v[:, 2] - .55) * 6, 0, 1), 'hips': np.clip((v[:, 2] - .05) / .4, .25, 1) * (v[:, 2] < .72), 'lowerleg.l': np.clip(v[:, 0] * 4, 0, .7) * np.clip((.4 - v[:, 2]) * 3, 0, 1), 'lowerleg.r': np.clip(-v[:, 0] * 4, 0, .7) * np.clip((.4 - v[:, 2]) * 3, 0, 1)})
pieza(toro((0, 0, .5), .19, .035, 'spine', ap=(1.05, .95, 1)), ORO, .6, tris=260); pieza(toro((0, .0, .86), .16, .055, 'chest', ap=(1.15, 1, .8)), CLA, tris=300)
dos(lambda s, b: pieza(une(.03, elip((s * .12, -.1, .05), (.09, .15, .055), 'foot.' + b), caps((s * .125, -.2, .07), (s * .13, -.29, .14), .05, .02, 'toes.' + b)), '#3a2160', tris=260))
dos(lambda s, b: (pieza(une(.03, caps((s * .17, 0, .78), (s * .34, 0, .77), .085, .08, 'upperarm.' + b), cil((s * .32, 0, .765), (s * .54, 0, .75), .075, .15, .02, 'lowerarm.' + b)), som, tris=460), pieza(toro((s * .535, 0, .75), .138, .022, 'lowerarm.' + b, rot=(0, 90, 0)), ORO, .6, tris=260)))
m = lambda s, b: pieza(une(.025, elip((s * .61, 0, .755), (.09, .098, .076), 'hand.' + b), *[caps((s * .61, y, .78), (s * .695, y, .71), .043, .036, 'hand.' + b) for y in (-.064, 0, .064)], caps((s * .58, -.07, .745), (s * .65, -.11, .69), .038, .032, 'hand.' + b)), PIEL, tris=420)
dos(m)
# bastón: madera retorcida que abraza un cristal
x = -.62; hs = 'handslot.r'; ma = degr('#4a2a1c', '#9a6434', .68, .8)
pieza(curva([(x, .62, .73), (x + .02, .2, .74), (x - .015, -.2, .725), (x, -.55, .73)], [.038, .046, .048, .06], hs, n=4), ma, tris=300)
pieza(une(.015, *[curva([(x, -.52, .73), (x + .19 * math.cos(a), -.68, .73 + .19 * math.sin(a)), (x + .2 * math.cos(a + .5), -.88, .73 + .2 * math.sin(a + .5)), (x + .08 * math.cos(a + .9), -1.06, .73 + .08 * math.sin(a + .9))], [.055, .045, .036, .01], hs, n=3) for a in (0, 2.09, 4.19)]), ma, tris=620)
pieza(une(.004, caps((x, -.79, .73), (x, -1.0, .73), .145, .02, hs), caps((x, -.79, .73), (x, -.6, .73), .145, .03, hs)), lambda p, n: mezcla('#2aa8ff', '#d8fbff', .5 + n[:, 2] * .5), .2, res=.011, tris=220)
guarda()
