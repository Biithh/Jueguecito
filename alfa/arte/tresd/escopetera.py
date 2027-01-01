from gente import *
import gente
empieza(); PEL, PE2, PIEL, NAR, TEA, CUE, MET = '#ff7a1c', '#c23c08', '#ffc79c', '#ff8a2a', '#1f8f96', '#6a3a22', '#8d97a8'; gente.PARP = '#e8956a'
C = [(0, .22, 1.34), (0, .42, 1.42), (0, .62, 1.34), (0, .74, 1.14), (0, .76, .9)]; cadena('coleta', C, 'head')
cabeza(PIEL); ojos('#1f9a7a', PE2, ang=18); nariz(PIEL); sonrisa(1.022, .075, .035, .014, '#b0453c')
dos(lambda s, b: [pieza(elip((s * x, -.279, z), .0095), '#c8643c', .75, res=.004, tris=30) for x, z in ((.045, 1.105), (.07, 1.085), (.085, 1.11))])
# melena: flequillo a un lado, sienes y coleta grande
pel = lambda p, n: mezcla(mezcla(PE2, PEL, (p[:, 2] - .95) / .25), '#ffc060', np.clip(n[:, 2] - .45, 0, 1) * .9)
pieza(une(.035, resta(elip((0, .045, 1.215), (.335, .31, .285)), elip((0, -.25, 1.09), (.25, .2, .22)), k=.03), caps((.1, -.17, 1.43), (-.27, -.2, 1.3), .1, .02), caps((.14, -.15, 1.42), (.3, -.16, 1.2), .085, .015), *[caps((s * .29, -.1, 1.2), (s * .31, -.13, .93), .065, .01) for s in (1, -1)], caps((0, .2, 1.1), (0, .26, .95), .14, .04)), pel, tris=1500)
pieza(curva(C, [.07, .13, .15, .115, .01], [f'coleta{i}' for i in (1, 2, 3, 4)], n=4, k=.02), pel, tris=620, blando=.06); pieza(toro((0, .265, 1.37), .072, .032, rot=(70, 0, 0)), TEA, tris=200)
# gafas de tiro en la frente
pieza(toro((0, .1, 1.37), .285, .024, rot=(-44, 0, 0), ap=(1.04, 1, 1.3)), '#33222c', tris=260)
dos(lambda s, b: (pieza(cil((s * .1, -.03, 1.52), (s * .106, -.08, 1.615), .088, .082, .02), MET, .6, res=.009, tris=240), pieza(cil((s * .105, -.071, 1.606), (s * .108, -.089, 1.634), .066, .058, .01), degr('#ff5a1c', '#ffd24a', 1.56, 1.66), .3, res=.008, tris=120)))
# ropa: chaleco, canana y botas
tronco('#fff0dc', '#e0b890'); pieza(resta(engorda(une(.06, elip((0, 0, .7), (.2, .155, .165), 'chest'), elip((0, 0, .55), (.155, .13, .13), 'spine')), .022), caja((0, -.2, .66), (.062, .12, .3), .02, 'chest'), k=.02), degr('#135a66', TEA, .45, .85), tris=620)
pieza(une(.02, toro((0, .01, .855), .125, .045, 'chest', ap=(1.15, 1, .9))), NAR, tris=240)
cinto(CUE)
def can(i): t = i / 7; return (-.19 + .36 * t, -.175 - .02 * math.sin(math.pi * t), .83 - .33 * t)
pieza(curva([can(0), can(2), can(4), can(7)], [.032] * 4, 'chest', n=3), CUE, tris=260)
for i in range(1, 7): x, y, z = can(i); pieza(caps((x - .018, y - .035, z - .034), (x + .018, y - .035, z + .034), .021, .021, 'chest'), lambda p, n, z=z: np.where((p[:, 2] < z - .014)[:, None], hx('#ffd060'), hx('#e0262e')), .6, res=.008, tris=70)
piernas('#3d5088', '#27335e', '#b8703a', '#7c4222'); dos(lambda s, b: pieza(caja((s * .205, .0, .33), (.035, .06, .06), .015, 'upperleg.' + b), '#2c3a68', tris=90))
brazos('#fff0dc', '#e0b890', PIEL, '#8a5230', larga=False, puno=NAR); dos(lambda s, b: pieza(elip((s * .215, 0, .83), (.11, .115, .06), 'upperarm.' + b, rot=(0, s * 20, 0)), degr('#135a66', TEA, .78, .88), tris=240))
# escopeta de dos cañones: apunta hacia +z en reposo, con el lado de arriba hacia -y
hueso('arma', (-.62, 0, .73), (-.62, -.3, .73), 'handslot.r'); n0 = len(OBJ); x, y0 = -.62, -.06; hs = 'arma'
dos(lambda s, b: (pieza(cil((x + s * .058, y0, .74), (x + s * .058, y0, 1.46), .06, .06, .01, hs), degr('#46506e', '#b4c0dc', .7, 1.45), .6, tris=190), pieza(toro((x + s * .058, y0, 1.43), .06, .022, hs), NAR, .6, tris=130), pieza(cil((x + s * .058, y0, 1.44), (x + s * .058, y0, 1.464), .042, .042, .004, hs), '#100a10', res=.008, tris=60)))
pieza(caja((x, y0 + .005, .72), (.118, .078, .13), .025, hs), degr('#4a5266', '#8a94a8', .6, .85), .6, tris=160); pieza(caja((x, y0 + .035, 1.02), (.108, .066, .16), .035, hs), degr('#8a4a20', '#c8702c', .9, 1.15), tris=180)
pieza(une(.03, caps((x, y0 + .03, .62), (x, .04, .42), .062, .076, hs), caps((x, .04, .42), (x, .05, .34), .085, .09, hs)), degr('#8a4a20', '#c8702c', .3, .62), tris=260); pieza(caps((x, .0, .7), (x, .07, .66), .04, .035, hs), '#8a4a20', tris=90)
tumba(n0); guarda()
