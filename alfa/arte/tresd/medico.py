from gente import *
import gente
empieza(); BLA, BL2, ROJ, GUA, PIEL, PELO, MET = '#fbfdff', '#b9c4e4', '#f0303c', '#1fc4b0', '#ffcfae', '#5d6a86', '#9aa6bc'
FA = [(0, .15, .5), (0, .2, .36), (0, .24, .25), (0, .29, .17)]; dos(lambda s, b: cadena('bata' + b, [(s * .1 + x, y, z) for x, y, z in FA], 'hips'))
cabeza(PIEL, r=(.28, .28, .29)); nariz(PIEL, 1.1, .038); SO = [(-.12, -.262, 1.05), (-.05, -.292, 1.012), (.04, -.294, 1.008), (.12, -.268, 1.04), (.155, -.245, 1.075)]; pieza(curva(SO, [.02, .036, .038, .032, .014], 'head', n=3), '#5a1a24', .75, res=.006, tris=220)   # sonrisa de doctor loco, con los dientes a la vista
pieza(curva([(x, y - .014, z + .006) for x, y, z in SO[:4]], [.01, .024, .025, .016], 'head', n=3), lambda p, n: np.where((np.abs(((p[:, 0] + .2) * 22) % 1 - .5) > .44)[:, None], hx('#b8c4d8'), hx('#ffffff')), .75, res=.005, tris=260)
# pelo engominado, perilla en punta, gafas redondas que brillan y espejo de frente
pel = lambda p, n: mezcla(mezcla('#333c52', PELO, .4 + n[:, 2] * .6), '#aab8d6', np.clip(np.sin(p[:, 0] * 58) - .4, 0, 1) * np.clip(n[:, 2], 0, 1))
pieza(une(.03, resta(elip((0, .045, 1.215), (.308, .295, .285)), elip((0, -.25, 1.07), (.27, .2, .26)), k=.03), caps((.13, -.17, 1.42), (-.2, -.2, 1.47), .1, .04), caps((.13, -.1, 1.45), (-.22, -.02, 1.5), .1, .05), caps((.12, .08, 1.45), (-.2, .16, 1.46), .1, .05)), pel, tris=900)
pieza(caps((0, -.25, .945), (0, -.29, .875), .045, .006), pel, tris=110)
for a, L, w in ((-150, .2, .075), (-115, .17, .07), (-65, .17, .07), (-30, .2, .075)): r_ = math.radians(a); pieza(caps((.2 * math.cos(r_), .17, 1.3 + .05 * abs(math.cos(r_))), (.34 * math.cos(r_), .33 + L * .4, 1.4), w, .008), pel, tris=120)   # mechones disparados hacia atrás
# cinta y espejo de frente
pieza(toro((0, .03, 1.37), .268, .022, rot=(-14, 0, 0), ap=(1, 1, 1.5)), '#2a3048', tris=260); pieza(cil((-.07, -.27, 1.43), (-.085, -.335, 1.455), .118, .125, .012, 'head'), MET, .6, res=.008, tris=220); pieza(elip((-.086, -.338, 1.456), (.1, .018, .1), rot=(-20, 0, -12)), lambda p, n: np.where((np.abs(p[:, 2] - 1.456 + (p[:, 0] + .086) * .8 - .01) < .026)[:, None], hx('#ffffff'), mezcla('#6fb8e8', '#dff6ff', (p[:, 2] - 1.37) / .16)), .4, res=.007, tris=170)
dos(lambda s, b: (pieza(toro((s * .112, -.3, 1.19), .098, .02, rot=(82, 0, s * 15)), '#ffc23a', .6, res=.008, tris=260), pieza(elip((s * .112, -.29, 1.19), (.093, .028, .093), rot=(-8, 0, s * 15)), lambda p, n: np.where((np.abs(p[:, 2] - 1.215 + (p[:, 0] * s - .112) * -.7) < .026)[:, None], hx('#ffffff'), mezcla('#0f8f9c', '#7ff2ea', (p[:, 2] - 1.1) / .18)), .4, res=.008, tris=200), pieza(caps((s * .04, -.29, 1.315), (s * .21, -.24, 1.375), .032, .014), '#333c52', tris=70)))
pieza(caps((-.03, -.315, 1.2), (.03, -.315, 1.2), .012, .012), '#ffc23a', .6, res=.006, tris=50)

# bata blanca con cruz, guantes de goma, botas
tronco('#8fd8ff', '#4a8ac0'); pieza(toro((0, -.0, .865), .125, .045, 'chest', ap=(1.15, 1, .9)), BLA, tris=260)
pieza(resta(engorda(une(.06, elip((0, 0, .7), (.2, .16, .17), 'chest'), cil((0, .01, .27), (0, 0, .62), .235, .165, .03, 'hips')), .018), caja((0, -.25, .5), (.045, .2, .42), .02, 'chest'), k=.02), lambda p, n: mezcla(BL2, BLA, .6 + n[:, 2] * .5), tris=1000, pesos=lambda v: {'chest': np.clip((v[:, 2] - .5) * 6, 0, 1), 'hips': np.clip((.75 - v[:, 2]) * 5, 0, 1) * np.clip((v[:, 2] - .1) / .3, .3, 1), 'upperleg.l': np.clip(v[:, 0] * 4, 0, .45) * np.clip((.48 - v[:, 2]) * 4, 0, 1), 'upperleg.r': np.clip(-v[:, 0] * 4, 0, .45) * np.clip((.48 - v[:, 2]) * 4, 0, 1)})
def faldon(s, b): P = [(s * .1 + x, y, z) for x, y, z in FA]; pieza(curva(P, [.11, .115, .11, .085], [f'bata{b}{i}' for i in (1, 2, 3)], n=4, k=.02), lambda p, n: mezcla(BL2, BLA, .55 + (p[:, 2] - .15) * 1.2), tris=300, blando=.06)
dos(faldon)
def cruz(c, r, h, rot=(0, 0, 0)): pieza(une(0, caja(c, (r, .014, r * .36), .006, h, rot), caja(c, (r * .36, .014, r), .006, h, rot)), ROJ, res=.007, tris=140)
cruz((.1, -.178, .74), .05, 'chest', (-10, 0, 30)); dos(lambda s, b: (pieza(toro((s * .28, 0, .77), .098, .04, 'upperarm.' + b, rot=(0, 90, 0), ap=(1, 1, 1)), ROJ, tris=240), pieza(une(0, caja((s * .28, 0, .905), (.045, .016, .01), .004, 'upperarm.' + b), caja((s * .28, 0, .905), (.016, .045, .01), .004, 'upperarm.' + b)), '#ffffff', res=.007, tris=120)))
piernas('#4a5676', '#2c3450', '#1c2030', '#0e111c'); brazos(BLA, BL2, GUA, GUA, puno='#12907e')
# mochila con depósito de sangre que brilla y tubo
pieza(caja((0, .27, .68), (.17, .1, .2), .04, 'chest'), degr('#6a7690', '#c2cce0', .5, .88), .6, tris=300)
dos(lambda s, b: (pieza(cil((s * .09, .36, .52), (s * .09, .36, .93), .078, .078, .03, 'chest'), degr('#0a9c94', '#7ff5e4', .5, .95), .25, tris=300), [pieza(toro((s * .09, .36, z), .076, .018, 'chest'), MET, .6, res=.009, tris=150) for z in (.54, .92)]))
pieza(curva([(-.1, .36, .95), (-.3, .34, 1.02), (-.4, .12, .9), (-.46, 0, .84)], [.032] * 4, ['chest', 'upperarm.r', 'lowerarm.r'], n=4), '#25d6c4', .6, tris=260)
# pistola de jeringas
hueso('arma', (-.62, 0, .73), (-.62, -.3, .73), 'handslot.r'); n0 = len(OBJ); x, y0 = -.62, -.08; hs = 'arma'
pieza(caja((x, y0, .72), (.1, .1, .17), .035, hs), degr('#7c88a4', '#d4dcec', .56, .86), .6, tris=200); pieza(caps((x, -.02, .68), (x, .11, .63), .045, .038, hs), '#3c445c', tris=110)
pieza(cil((x, y0, .86), (x, y0, 1.22), .12, .12, .03, hs), degr('#12b8a8', '#a8fff0', .86, 1.22), .3, tris=260); pieza(une(0, *[toro((x, y0, z), .118, .024, hs) for z in (.87, 1.21)]), MET, .6, tris=420)
pieza(cil((x, y0, 1.21), (x, y0, 1.32), .075, .04, .01, hs), MET, .6, tris=120); pieza(caps((x, y0, 1.3), (x, y0, 1.58), .024, .004, hs), '#f4f8ff', .6, res=.007, tris=80)
pieza(cil((x, y0, .5), (x, y0, .57), .1, .1, .015, hs), ROJ, tris=130); pieza(caps((x, y0, .4), (x, y0, .58), .032, .032, hs), MET, .6, tris=70); pieza(cil((x, y0, .37), (x, y0, .41), .085, .085, .015, hs), ROJ, tris=110)
tumba(n0); guarda()
