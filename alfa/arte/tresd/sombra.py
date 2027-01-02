# Maestro de las Sombras: una sombra viva. Cabezota encapuchada con dos ojos blancos enormes, corona de llamas de humo, manto de púas,
# zarpas más grandes que su cabeza y una cola de humo en vez de piernas. Formas grandes y pocos tonos: negro, violeta vivo y lila en los filos.
from taller import *
empieza()
NEG, OSC, VIV, FIL, LUZ = '#120c24', '#25184c', '#5b2ee0', '#b48cff', '#f4f0ff'
CL = {b: [(s * .2, .06, 1.5), (s * .33, .14, 1.68), (s * .4, .28, 1.84), (s * .36, .46, 1.94)] for s, b in ((1, 'l'), (-1, 'r'))}; CC = [(0, .06, 1.56), (0, .16, 1.82), (0, .34, 2.02), (0, .58, 2.1)]
dos(lambda s, b: cadena('humo' + b, CL[b], 'head')); cadena('humoc', CC, 'head')
J = [(-.3, .14), (-.16, .22), (0, .25), (.16, .22), (.3, .14)]
for i, (x, y) in enumerate(J): cadena(f'capa{i}_', [(x, y, .86), (x * 1.18, y + .09, .69), (x * 1.32, y + .2, .52), (x * 1.42, y + .33, .36)], 'chest')
cuer = lambda p, n: mezcla(mezcla(NEG, OSC, (n[:, 2] + .3) * .8), VIV, np.clip(-n[:, 2] - .25, 0, 1) * .5)
# cabeza: capucha que acaba en picos sobre las mejillas, hueco negro y cara encendida
pieza(resta(une(.07, elip((0, .03, 1.24), (.375, .35, .37)), caps((0, .16, 1.46), (0, .44, 1.52), .2, .02), *[caps((s * .27, -.1, 1.1), (s * .42, -.1, .9), .12, .012) for s in (1, -1)], caps((0, -.2, 1.5), (0, -.37, 1.44), .12, .02)), elip((0, -.36, 1.2), (.285, .2, .265)), k=.05), lambda p, n: mezcla(mezcla(NEG, OSC, (n[:, 2] + .2) * .9), FIL, np.clip((-p[:, 1] - .2) / .1, 0, 1) * np.clip((n[:, 1] + .2) * 1.6, 0, 1) * .8), res=.014, tris=1700)
pieza(elip((0, -.08, 1.2), (.285, .22, .27)), degr('#07030f', '#1e1446', 1.24, 1.4), .2, tris=260)
def ojo(s, b):
    pieza(corta(elip((s * .14, -.262, 1.215), (.13, .07, .105), rot=(0, s * -18, s * 22)), medio((s * -.5, 0, 1), (1.268 - .0675) / 1.118)), '#ffffff', .2, res=.006, tris=320)
    pieza(caps((s * .245, -.215, 1.3), (s * .33, -.15, 1.37), .022, .002), '#c9b0ff', .2, res=.006, tris=90)
dos(ojo)
B = [(-.15, -.262, 1.06), (-.1, -.285, 1.0), (-.055, -.29, 1.045), (0, -.295, .995), (.055, -.29, 1.045), (.1, -.285, 1.0), (.15, -.262, 1.06)]
pieza(curva(B, [.006, .017, .013, .017, .013, .017, .006], 'head', n=2), '#a884ff', .2, res=.006, tris=240)
# corona de llamas: cinco lenguas gruesas que acaban en punta
llama = lambda z0, d: lambda p, n: mezcla(mezcla(NEG, VIV, (p[:, 2] - z0) / (d * .55)), FIL, (p[:, 2] - z0 - d * .55) / (d * .45))
dos(lambda s, b: pieza(curva([(s * .15, .03, 1.42)] + CL[b][1:], [.15, .125, .08, .006], [f'humo{b}{i}' for i in (1, 2, 3)], n=5), llama(1.48, .46), tris=420, blando=.07))
pieza(curva([(0, .03, 1.46)] + CC[1:], [.18, .15, .095, .006], ['humoc1', 'humoc2', 'humoc3'], n=5), llama(1.56, .54), tris=480, blando=.07)
dos(lambda s, b: pieza(curva([(s * .28, .04, 1.34), (s * .46, .08, 1.48), (s * .53, .18, 1.66)], [.11, .08, .006], 'head', n=5), llama(1.36, .3), tris=300))
# cuerpo corto y manto de púas que le cubre los hombros
pieza(une(.06, elip((0, 0, .7), (.23, .17, .17), 'chest'), elip((0, 0, .54), (.16, .13, .14), 'spine'), elip((0, .01, .43), (.15, .13, .1), 'hips')), cuer, tris=700)
M = [caps((math.sin(a) * .2, -math.cos(a) * .15, .88), (math.sin(a) * (.44 if abs(math.sin(a)) > .5 else .33), -math.cos(a) * .36, .69 - .05 * (i % 2)), .1, .008, 'chest') for i, a in enumerate(np.linspace(0, 2 * math.pi, 11)[:-1] + .31)]
pieza(une(.045, toro((0, 0, .89), .17, .085, 'chest', ap=(1.25, 1, 1)), *M), lambda p, n: mezcla(mezcla(FIL, VIV, (p[:, 2] - .66) / .1), '#3a1f9a', (p[:, 2] - .84) / .1), res=.013, tris=1100)
# brazos finos que se ensanchan y zarpas enormes de cuatro garras
def brazo(s, b):
    pieza(une(.05, elip((s * .24, 0, .8), (.13, .12, .1), 'upperarm.' + b), caps((s * .2, 0, .78), (s * .36, 0, .77), .085, .06, 'upperarm.' + b), caps((s * .36, 0, .77), (s * .54, 0, .765), .07, .135, 'lowerarm.' + b), *[caps((s * .5, y, .83 - abs(y)), (s * .34, y * 2.2, .96 - abs(y) * 1.5), .055, .005, 'lowerarm.' + b) for y in (.07, -.07)]), lambda p, n: mezcla(cuer(p, n), VIV, (np.abs(p[:, 0]) - .4) / .2), tris=560)
    D = [curva([(s * .66, y * 1.3, .77), (s * .88, y * 2.2, .83), (s * 1.06, y * 2.8, .74), (s * 1.18, y * 2.7, .54)], [.085, .075, .052, .004], 'hand.' + b, n=5) for y in (-.105, 0, .105)] + [curva([(s * .62, -.14, .76), (s * .76, -.32, .76), (s * .93, -.37, .6)], [.085, .066, .004], 'hand.' + b, n=5)]
    pieza(une(.02, elip((s * .64, 0, .77), (.165, .19, .125), 'hand.' + b), *D), lambda p, n: mezcla(mezcla(OSC, VIV, n[:, 2] * .4 + .25), '#e2d2ff', (np.abs(p[:, 0]) - .9) / .1), tris=1150, res=.012)
dos(brazo)
# cola de humo: un faldón que se abre en lenguas
def fal(p):
    a = np.arctan2(p[:, 0], p[:, 1]); z = p[:, 2]; r = np.hypot(p[:, 0], p[:, 1]); t = np.clip((.5 - z) / .5, 0, 1); R = .15 + .22 * t ** 1.2; on = R * (1 + .13 * np.sin(a * 6 + 1.2 * np.sin(z * 8)) * t); baj = .03 + .2 * (.5 + .5 * np.sin(a * 6 + .7)); return np.maximum(r - on, np.maximum(baj - z, z - .5) * .6) * .78
pieza(G(fal, [], V(-.44, -.44, 0), V(.44, .44, .52)), lambda p, n: mezcla(mezcla(FIL, VIV, p[:, 2] / .12), NEG, (p[:, 2] - .12) / .2), res=.013, tris=1100, pesos=lambda v: {'hips': np.clip((v[:, 2] - .1) / .3, .3, 1), 'lowerleg.l': np.clip(v[:, 0] * 4, 0, .6) * np.clip((.35 - v[:, 2]) * 4, 0, 1), 'lowerleg.r': np.clip(-v[:, 0] * 4, 0, .6) * np.clip((.35 - v[:, 2]) * 4, 0, 1)})
# capa de una pieza con cinco puntas articuladas
T = []
for i, (x, y) in enumerate(J):
    P = [(x, y, .88), (x * 1.22, y + .08, .69), (x * 1.5, y + .2, .5), (x * 1.85, y + .38, .26 + .05 * (i % 2))]; T.append(curva(P, [.105, .115, .085, .004], [f'capa{i}_{k}' for k in (1, 2, 3)], n=3))
def capa(p, n):   # cada lengua con su lomo violeta y el hueco entre ellas casi negro: sin esto, de espaldas era una campana morada
    k = 1 + np.clip((.88 - p[:, 2]) / .58, 0, 1) * .6; d = np.min([np.abs(p[:, 0] - x * k) for x, _ in J], 0) / (.075 * k); lom = np.clip(1.15 - d, 0, 1) ** 1.3
    return mezcla(mezcla(FIL, VIV, (p[:, 2] - .3) / .16), mezcla('#0e0820', '#3c1ca8', lom), np.clip((p[:, 2] - .44) / .2, 0, 1))
pieza(une(.022, *T), capa, res=.013, tris=1900, blando=.06)
# cresta de púas que baja de la corona a la nuca y dos púas de hombro que asoman por detrás
for z, y, l, r in ((1.5, .33, .2, .075), (1.3, .36, .2, .07), (1.1, .33, .16, .06)): pieza(curva([(0, y - .06, z), (0, y + l * .55, z + .03), (0, y + l, z - .07)], [r, r * .72, .004], 'head', n=4), lambda p, n, y=y, l=l: mezcla(mezcla(NEG, VIV, (p[:, 1] - y + .05) / (l * .5)), FIL, (p[:, 1] - y - l * .5) / (l * .5)), tris=150, res=.01)
dos(lambda s, b: pieza(curva([(s * .2, .12, .9), (s * .38, .2, .98), (s * .5, .32, 1.06)], [.08, .06, .004], 'chest', n=4), lambda p, n: mezcla(mezcla(NEG, VIV, (np.abs(p[:, 0]) - .2) / .14), FIL, (np.abs(p[:, 0]) - .36) / .12), tris=180, res=.01))
# seis fisuras: luces numeradas 0-5 (acabado .02 + .025·n). Las dos primeras, también en el pecho
def fis(i, P, h, k=1): pieza(curva(P, [r * k for r in [.008, .04, .022, .036, .008][:len(P)]], h, n=2), LUZ, .02 + .025 * i, res=.007, tris=180)
dos(lambda s, b: fis(0 if s < 0 else 1, [(s * .07, .3, .8), (s * .15, .41, .69), (s * .08, .46, .58), (s * .18, .53, .47), (s * .13, .58, .36)], 'chest'))
dos(lambda s, b: fis(0 if s < 0 else 1, [(s * .05, -.16, .72), (s * .1, -.19, .66), (s * .05, -.18, .6), (s * .1, -.165, .53), (s * .07, -.15, .47)], 'chest', .8))
dos(lambda s, b: fis(2 if s < 0 else 3, [(s * .46, -.02, .89), (s * .52, .03, .91), (s * .56, -.03, .91), (s * .62, .03, .905), (s * .7, 0, .9)], 'lowerarm.' + b))
dos(lambda s, b: fis(4 if s < 0 else 5, [(s * .14, .2, 1.58), (s * .1, .3, 1.5), (s * .17, .34, 1.4), (s * .11, .39, 1.3), (s * .15, .37, 1.18)], 'head'))
guarda()
