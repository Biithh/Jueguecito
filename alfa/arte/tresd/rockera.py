from gente import *
import gente
empieza(); ROS, RO2, VIO, NEG, NE2, PIEL, CIA, AMA = '#ff3f9c', '#b0126a', '#7a3cff', '#2c2438', '#171020', '#ffc8a6', '#3fe0ff', '#ffd23a'; gente.PARP = '#7a3cff'
C = [(0, .0, 1.5), (0, .22, 1.66), (0, .46, 1.56), (0, .62, 1.3), (0, .66, 1.02)]; cadena('cresta', C, 'head')
hueso('guitarra', (-.1, -.3, .6), (.3, -.32, .78), 'chest')
cabeza(PIEL); ojos('#2a8fd0', RO2, ang=14, parp=.05); nariz(PIEL, r=.03); sonrisa(1.03, .075, .022, -.014, '#b0126a')
# media cabeza rapada y cresta enorme que cae por detrás
pel = lambda p, n: mezcla(mezcla(VIO, ROS, (p[:, 2] - 1.0) / .35), '#ffa0d0', np.clip(n[:, 2] - .4, 0, 1) * .8 * (.6 + .4 * np.sin(p[:, 0] * 60)))
pieza(resta(elip((0, .03, 1.185), (.312, .295, .285)), elip((0, -.24, 1.08), (.25, .17, .25)), k=.03), degr('#3a1c40', '#5a2c5e', 1, 1.4), tris=420)
K4 = [f'cresta{i}' for i in (1, 2, 3, 4)]; mec = lambda dx, dz, r: curva([(x + dx * (1 + .5 * i), y, z + dz * (1 - .1 * i)) for i, (x, y, z) in enumerate(C)], [r * .95, r * 1.15, r * 1.05, r * .75, .01], K4, n=4, k=.02)
pel2 = lambda p, n: mezcla(mezcla(RO2, ROS, (p[:, 2] - 1.15) / .3 + n[:, 2] * .4), '#ffb4dc', np.clip(n[:, 2] - .5, 0, 1) * 1.1)
pieza(mec(0, .05, .125), pel, tris=620, blando=.05); dos(lambda s, b: pieza(mec(s * .115, -.06, .1), pel2, tris=480, blando=.05))
pieza(caps((.06, -.1, 1.52), (.02, -.4, 1.6), .115, .012), pel, tris=180); pieza(caps((.0, -.15, 1.46), (-.25, -.35, 1.42), .105, .012), pel2, tris=170); pieza(caps((.1, -.13, 1.45), (.25, -.33, 1.44), .095, .012), pel2, tris=170); pieza(caps((-.1, -.12, 1.4), (-.32, -.18, 1.14), .09, .012), pel, tris=160)
# estrella en el ojo, aros y cascos al cuello
S5 = math.tau / 5; pieza(une(.003, *[caps((.19, -.232, 1.19), (.19 + .07 * math.cos(k * S5 + .3), -.232 + .035 * math.cos(k * S5 + .3), 1.19 + .1 * math.sin(k * S5 + .3)), .03, .004) for k in range(5)]), CIA, res=.007, tris=180)
dos(lambda s, b: pieza(toro((s * .325, -.02, 1.06), .04, .011, rot=(90, 0, 70)), AMA, .6, res=.006, tris=110))
# cazadora de cuero abierta con tachuelas, camiseta, vaqueros rotos
tronco('#ff5fae', '#b0126a', pecho=(.185, .15, .16), cin=(.14, .12, .13))
pieza(une(.02, caps((-.03, -.158, .74), (.05, -.158, .66), .014, .01, 'chest'), caps((.05, -.158, .69), (-.03, -.155, .6), .014, .008, 'chest')), AMA, .3, res=.007, tris=90)
pieza(resta(engorda(une(.06, elip((0, .01, .7), (.19, .155, .17), 'chest'), elip((0, .01, .57), (.155, .13, .1), 'spine')), .03), caja((0, -.22, .66), (.085, .14, .32), .02, 'chest'), k=.02), lambda p, n: mezcla(NE2, '#54406a', .25 + n[:, 2] * .7), .6, tris=620)
dos(lambda s, b: pieza(une(.02, caps((s * .1, -.16, .8), (s * .2, -.06, .93), .05, .02, 'chest'), caps((s * .12, .1, .87), (s * .2, -.04, .92), .05, .03, 'chest')), '#3a2e4c', .6, tris=200))
for s in (1, -1):
    for i in range(4): pieza(caps((s * (.17 + .045 * i), -.03, .865 - .012 * i), (s * (.18 + .05 * i), -.03, .925 - .014 * i), .024, .004, 'upperarm.' + ('l' if s > 0 else 'r')), '#e8ecff', .6, res=.007, tris=50)
cinto('#171020', '#e8ecff'); pieza(toro((.06, -.06, .42), .13, .012, 'hips', rot=(20, 14, 0), ap=(1.1, .9, 1)), '#dfe6ff', .6, tris=200)
piernas('#4a68b8', '#2a3a78', '#2c2030', '#120c18', an=.088); dos(lambda s, b: [pieza(toro((s * .115, .005, z), .1, .014, 'lowerleg.' + b), ROS, tris=130) for z in (.1, .17)])
brazos('#3a2e4c', NE2, PIEL, PIEL, gr=.074, puno='#e8ecff')
# guitarra eléctrica en estrella, cruzada sobre el cuerpo
gu = 'guitarra'; A, B = V(-.2, -.36, .56), V(.62, -.4, .9); u = (B - A) / np.linalg.norm(B - A); w = np.cross(V(0, -.88, .48), u); w /= np.linalg.norm(w); nn = np.cross(u, w)
pt = lambda a, b, c=0: tuple(A + u * a + w * b + nn * c)
def placa(P, r0, g): return corta(une(.03, *[caps(pt(0, 0), pt(*p), r0, r, gu) for p, r in P]), *[medio(tuple(s * nn), float(s * nn @ A) + g) for s in (1, -1)])
pieza(placa([((-.38, .28), .04), ((-.38, -.28), .04), ((.26, .27), .03), ((.22, -.25), .03)], .15, .05), lambda p, n: mezcla('#e07a00', AMA, .55 + n[:, 2] * .8), .6, res=.01, tris=700)
pieza(placa([((-.25, .17), .03), ((-.25, -.17), .03), ((.15, .14), .02), ((.13, -.13), .02)], .1, .06), '#fff4fa', res=.01, tris=260)
pieza(caps(pt(.1, 0, 0), pt(.74, 0, 0), .044, .038, gu), '#5a2c1c', tris=130); pieza(placa([((.72, 0), .03)], .001, .05) if False else une(.01, caps(pt(.74, 0), pt(.88, .07), .055, .04, gu), caps(pt(.74, 0), pt(.9, -.04), .055, .03, gu)), AMA, tris=200)
for k in (-.012, .0, .012): pieza(caps(pt(-.14, k * 1.5, .066), pt(.74, k * 1.5, .045), .006, .006, gu), '#fff8d0', .3, res=.005, tris=50)
for a in (-.05, .03): pieza(caja(pt(a * 1.5, 0, .06), (.028, .014, .065), .006, gu, rot=(0, -22, 0)), NE2, res=.008, tris=60)
guarda()
