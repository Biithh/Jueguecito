# Forma de gorila del Rey: anda sobre los nudillos, espalda de plata y brazales de oro. Diseño propio.
from fiera import *
PEL, PE2, PLA, CUE, CU2 = '#4a3a86', '#281c4c', '#c9d2ee', '#b3a0d6', '#75609e'
L = [('raiz', (0, 0, 0), (0, 0, .1), None), ('grupa', (0, .2, .66), (0, .34, .5), 'raiz'), ('pecho', (0, .16, .7), (0, -.16, 1.02), 'raiz'), ('cuello', (0, -.18, 1.08), (0, -.32, 1.2), 'pecho'), ('cabeza', (0, -.3, 1.16), (0, -.5, 1.26), 'cuello'), ('boca', (0, -.5, 1.1), (0, -.68, 1.04), 'cabeza')]
for s, b in ((1, 'l'), (-1, 'r')): L += [('da1' + b, (s * .36, -.12, 1.06), (s * .5, -.16, .62), 'pecho'), ('da2' + b, (s * .5, -.16, .62), (s * .46, -.34, .2), 'da1' + b), ('da3' + b, (s * .46, -.34, .2), (s * .45, -.44, .05), 'da2' + b), ('ta1' + b, (s * .17, .28, .56), (s * .25, .16, .32), 'grupa'), ('ta2' + b, (s * .25, .16, .32), (s * .25, .3, .1), 'ta1' + b), ('ta3' + b, (s * .25, .3, .1), (s * .26, .12, .04), 'ta2' + b)]
empieza_libre(L)
def pel(p, n):   # lomo de plata: una silla de montar de borde dentado, limpia, no manchas de brillo
    b = mezcla(PE2, PEL, .35 + n[:, 2] * .75 + .25 * ruido(p * 20)); d = np.abs(p[:, 0]) - (.27 - .5 * np.clip(.8 - p[:, 2], 0, 1) + .035 * np.abs(((p[:, 2] * 9) % 1) - .5) * 2)
    d = np.abs(p[:, 2] - .8 - .25 * np.abs(p[:, 0])) - .13 - .03 * np.abs(((p[:, 0] * 8) % 1) - .5) * 2   # franja a lo ancho de los riñones: un óvalo vertical parecía la barriga
    return np.where(((d < 0) & (p[:, 1] > -.06) & (n[:, 2] > -.35))[:, None], mezcla('#5a50a0', '#8f8ad6', .2 + n[:, 2] * .8), b)
pieza(rugoso(une(.14, elip((0, -.08, .98), (.4, .3, .3), 'pecho'), elip((0, .14, .78), (.31, .28, .27), 'pecho'), elip((0, .28, .58), (.25, .23, .2), 'grupa'), elip((.27, -.1, 1.1), .2, 'pecho'), elip((-.27, -.1, 1.1), .2, 'pecho')), .008, 46), pel, res=.016, tris=1500, blando=.07)
pieza(une(.05, elip((.13, -.33, .98), (.16, .09, .14), 'pecho'), elip((-.13, -.33, .98), (.16, .09, .14), 'pecho')), degr(CU2, CUE, .85, 1.05), tris=420)
def brazo(s, b):
    pieza(rugoso(une(.07, caps((s * .36, -.12, 1.04), (s * .5, -.16, .64), .185, .145, 'da1' + b), caps((s * .5, -.16, .62), (s * .465, -.33, .26), .15, .17, 'da2' + b)), .006, 46), lambda p, n: mezcla(PE2, PEL, .4 + n[:, 2] * .6 + .25 * ruido(p * 20)), res=.015, tris=760, blando=.05)
    pieza(une(.014, elip((s * .455, -.385, .14), (.16, .14, .13), 'da3' + b), *[caps((s * (.455 + d), -.47, .17), (s * (.455 + d), -.53, .07), .05, .042, 'da3' + b) for d in (-.117, -.039, .039, .117)], caps((s * .34, -.38, .15), (s * .33, -.48, .1), .045, .035, 'da3' + b)), degr(CU2, CUE, .04, .24), tris=620)
    pieza(une(.012, cil((s * .49, -.215, .5), (s * .468, -.315, .29), .182, .2, .02, 'da2' + b), toro((s * .49, -.21, .51), .17, .03, 'da2' + b, rot=(25, 0, 0)), toro((s * .466, -.325, .275), .19, .03, 'da2' + b, rot=(25, 0, 0))), degr(OR2, ORO, .26, .46), .6, tris=620); pieza(elip((s * .665, -.27, .4), (.03, .065, .065), 'da2' + b), JADE, .22, res=.008, tris=100)
    pieza(rugoso(une(.06, caps((s * .18, .27, .54), (s * .25, .17, .32), .17, .125, 'ta1' + b), caps((s * .25, .17, .32), (s * .25, .28, .13), .115, .1, 'ta2' + b)), .005, 46), lambda p, n: mezcla(PE2, PEL, .4 + n[:, 2] * .6), tris=460)
    pieza(une(.03, elip((s * .26, .17, .06), (.115, .17, .065), 'ta3' + b), elip((s * .26, .03, .055), (.1, .06, .05), 'ta3' + b)), degr(CU2, CUE, .0, .12), tris=260)
dos(brazo)
# cabeza: cresta alta, cara ancha y ceño
pieza(rugoso(une(.07, elip((0, -.42, 1.26), (.25, .25, .25), 'cabeza'), elip((0, -.33, 1.47), (.13, .2, .13), 'cabeza'), elip((0, -.3, 1.2), (.24, .2, .2), 'cuello')), .006, 46), lambda p, n: mezcla(mezcla(PE2, PEL, .45 + n[:, 2] * .6), '#8a4a5a', np.clip((p[:, 2] - 1.46) / .14, 0, .6)), res=.013, tris=820)
# cresta de mechones que cae hacia la nuca: de espaldas la cabeza era una bola lisa
pieza(une(.012, *[caps((x * .8, y, z), (x * 1.5, y + .2, z + .07), .062, .008, 'cabeza') for x, y, z in ((0, -.5, 1.53), (.07, -.42, 1.53), (-.07, -.42, 1.53), (0, -.34, 1.56), (.11, -.3, 1.47), (-.11, -.3, 1.47))]), degr('#b8401e', '#ffa04a', 1.44, 1.64), .9, res=.01, tris=700)
pieza(une(.05, elip((0, -.6, 1.31), (.2, .085, .07), 'cabeza'), elip((.1, -.58, 1.235), (.11, .085, .09), 'cabeza'), elip((-.1, -.58, 1.235), (.11, .085, .09), 'cabeza'), elip((0, -.63, 1.13), (.19, .13, .105), 'cabeza')), degr(CU2, CUE, 1.05, 1.3), tris=720)
pieza(elip((0, -.6, 1.03), (.165, .125, .06), 'boca'), CU2, tris=220); pieza(elip((0, -.65, 1.065), (.125, .09, .028), 'boca'), '#7a1c34', res=.009, tris=120)
dos(lambda s, b: (pieza(elip((s * .05, -.755, 1.175), (.032, .02, .022), 'cabeza'), PE2, res=.007, tris=70), ojo(s, .1, -.66, 1.27, .78, '#7a3a08', fondo='#ffe9a0'), pieza(caps((s * .02, -.69, 1.315), (s * .2, -.635, 1.37), .042, .03, 'cabeza'), PE2, tris=140), pieza(caps((s * .09, -.72, 1.06), (s * .1, -.745, 1.14), .026, .008, 'boca'), '#fff8e6', .6, res=.007, tris=80), pieza(elip((s * .26, -.4, 1.25), (.04, .065, .075), 'cabeza'), CUE, tris=110)))
diadema((0, -.42, 1.39), .222, rot=-16, ap=(1, 1.05, 1.1), g=.034, llama=1.1)
# crin por el espinazo, del mismo fuego que la cresta: dice sin duda que eso es la espalda
pieza(une(.018, *[caps((x * .5, y, z), (x * 1.9, y + .15, z - .17), r, .006, 'pecho' if k < 7 else 'grupa') for k, (x, y, z, r) in enumerate(((0, .0, 1.3, .1), (.09, .08, 1.24, .085), (-.09, .08, 1.24, .085), (0, .15, 1.16, .095), (.07, .22, 1.06, .075), (-.07, .22, 1.06, .075), (0, .28, .98, .085), (.05, .35, .86, .06), (-.05, .35, .86, .06), (0, .41, .78, .06)))]), degr('#a8321a', '#ff9a3c', .6, 1.3), .9, res=.011, tris=620)
# cinturón de oro
pieza(une(.02, toro((0, .2, .62), .27, .05, 'grupa', rot=(-28, 0, 0), ap=(1.05, .95, 1))), degr(OR2, ORO, .5, .7), .6, tris=380)
# arnés: una correa en bandolera con su broche de jade en la paletilla; simétrica y con el medallón en medio parecía el pecho
pieza(une(.012, curva([(.33, -.2, 1.16), (.27, .02, 1.24), (.06, .2, 1.12), (-.16, .3, .92), (-.28, .22, .7)], [.045, .055, .055, .055, .045], 'pecho', n=5)), degr('#8e1a24', '#e8402f', .7, 1.3), tris=520)
pieza(une(.01, toro((.2, .1, 1.21), .085, .032, 'pecho', rot=(-30, 22, 0))), degr(OR2, ORO, 1.0, 1.2), .6, tris=300); pieza(elip((.2, .105, 1.215), (.075, .05, .075), 'pecho'), JADE, .22, res=.009, tris=180)
guarda()
