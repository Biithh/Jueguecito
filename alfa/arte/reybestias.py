"""El Rey de las Bestias y sus cinco formas por piezas, mirando a la derecha. Celdas de 4 radios, 7 por fila. Diseño propio a partir de la leyenda china.
0 tronco, 1 cabeza, 2 brazo, 3 faldón de tigre, 4 bota, 5 pluma de faisán, 6 vara (tramo recto) | 7 remate de la vara, 8 tigre, 9 su cabeza, 10 su pata, 11 gorila, 12 su cabeza, 13 su brazo
14 águila, 15 su cabeza, 16 su ala, 17 pluma, 18 cabeza de dragón, 19 mandíbula, 20 tramo de dragón | 21 pata de dragón, 22 quilin, 23 su cabeza, 24 su pata, 25 crin de jade, 26 cola de mono, 27 cola de tigre
python reybestias.py salida.png [muestras] [celdas] → img/arte/fx-reybestias.webp (js/165-reybestias.js)"""
from bichos import *
def R(a, b): return RNG.uniform(a, b)
def oro(): return mat('ororb', .3, metal=.92, noise=.12, nscale=5, bump=.12, bscale=26, ao=.7)
def hierro(): return mat('hierrorb', .42, metal=.85, noise=.2, nscale=6, bump=.4, bscale=30, ao=.6)
def jade(): return mat('jaderb', .16, noise=.12, nscale=4, ao=.4, coat=1, trans=.2)
def telar(): return mat('telarb', .85, noise=.14, nscale=6, bump=.35, bscale=50, ao=.7)
def lana(): return mat('lanarb', .92, noise=.2, nscale=8, bump=.5, bscale=40, ao=.7)
OR, OR2, JA, HI = '#e2a92e', '#f7d15a', '#2fbf8b', '#2b2d38'
MO = ['#8a5a2e', '#a87340', '#6f4522', '#c08c52']   # castaño: el oro queda para la diadema y los ribetes, y así no se funde con la arena
def laca(): return mat('lacarb', .28, noise=.1, nscale=5, ao=.6, coat=.7)
def pelo(x, y, z, a, b, c, cols, n, L=.26, r=.045, ang=math.pi, ab=.7, sube=.12, rot=0, arr=.12):   # mechones tumbados sobre una bola, siguiendo la dirección del pelo
    for _ in range(n):
        u, h = R(0, TAU), math.sqrt(R(arr, 1)); k = math.sqrt(1-h*h) if h < 1 else 0; k = R(0, 1)**.5; px, py, pz = math.cos(u)*k*a, math.sin(u)*k*b, math.sqrt(max(0, 1-k*k))*c; q = math.cos(rot), math.sin(rot); X, Y = x+px*q[0]-py*q[1], y+px*q[1]+py*q[0]
        g = ang+R(-.3, .3)+ab*math.sin(u-rot)*(-1 if math.cos(ang) < 0 else 1)*k; l = L*R(.7, 1.25); T([(X, Y, z+pz-.03), (X+math.cos(g)*l*.5, Y+math.sin(g)*l*.5, z+pz+sube*.6), (X+math.cos(g)*l, Y+math.sin(g)*l, z+pz-.02-.1*k)], r*R(.8, 1.2), pick(cols, .05), lana(), r1=.006, n=6)
def bola(x, y, z, a, b, c, cols, n=60, L=.24, rot=0, **k): E(x, y, z, a, b, c, cols[0], lana(), rot=rot); pelo(x, y, z, a, b, c, cols, n, L, rot=rot, **k)
def rayas(P, r=.05, col='#2a1710'): [T(p, r, col, lana(), r1=.01, n=7) for p in P]
def diadema(x, y, z, a, b, w=.07, gema=True, rot=0):
    B(oro(), True).add(tr((torus(1, .1, 40, 10)[0]*np.array([a, b, 1])*U, torus(1, .1, 40, 10)[1]), x*U, y*U, z*U), OR2)
    if gema: E(x+a, y, z+.04, .1, .13, .09, OR, oro()); E(x+a+.04, y, z+.08, .07, .09, .07, JA, jade())
# ---- el guerrero mono
def tronco():
    bola(-.1, 0, .42, .5, .62, .36, MO, 30); E(-.02, 0, .52, .5, .64, .36, '#1c2136', laca())
    for i in range(-5, 6):   # cota ligera de escamas
        for j in range(-6, 7):
            x, y = -.02+i*.095, j*.1+(i % 2)*.05; k = (x+.02)**2/.25+y*y/.41
            if k < .9: E(x, y, .52+.36*math.sqrt(1-k), .075, .06, .03, pick(['#2b3556', '#354168', '#222a47'], .06), laca(), n=8)
    for d in (-1, 1):
        bola(-.1, d*.86, .56, .4, .34, .34, MO, 46, .24); E(-.08, d*.78, .72, .37, .3, .18, OR, oro(), rot=d*.2); E(-.08, d*.78, .77, .32, .25, .2, '#a8241c', laca(), rot=d*.2); E(-.08, d*.78, .97, .11, .11, .05, OR2, oro()); E(-.08, d*.78, 1.0, .08, .08, .06, JA, jade())
        T([(-.5, d*.55, .7), (-.1, d*.42, .93), (.36, d*.5, .72)], .07, '#d23a2a', telar()); T([(.3, d*.5, .74), (.44, d*.2, .8), (.46, 0, .82)], .05, OR2, oro())   # correas y ribete del peto
    T([(-.52, -.2, .74), (-.3, 0, .9), (-.52, .2, .74)], .07, '#c9402f', telar()); pelo(-.3, 0, .62, .4, .5, .3, MO, 24, .3)
def cabeza():
    for d in (-1, 1): E(.02, d*.62, .74, .16, .18, .1, '#e8bd95', piel(), rot=d*.5); E(.03, d*.64, .8, .09, .1, .06, '#c98a6a', piel(), rot=d*.5)   # orejas
    bola(-.24, 0, .8, .52, .56, .44, MO, 100, .27); bola(-.26, 0, .96, .34, .4, .3, MO, 40, .25, sube=.14)
    E(.26, 0, .87, .47, .5, .4, '#ffe6c8', piel()); E(.62, 0, .78, .26, .29, .24, '#fff3e0', piel())   # cara clara y hocico
    E(.35, 0, 1.19, .24, .14, .14, '#c8301f', piel()); T([(.38, 0, 1.28), (.6, 0, 1.12), (.76, 0, .98)], .085, '#c23a26', piel(), r1=.03)   # marca roja de la ópera china: un corazón entre los ojos
    for d in (-1, 1):
        E(.4, d*.23, 1.14, .25, .2, .14, '#c8301f', piel(), rot=d*.35); E(.42, d*.205, 1.2, .15, .115, .08, '#fffdf4', glow(.9), rot=-d*.3); E(.46, d*.195, 1.255, .09, .08, .045, '#ff9a1e', glow(1.6)); E(.49, d*.185, 1.29, .036, .04, .03, '#140a04', gloss())
        T([(.2, d*.38, 1.15), (.32, d*.27, 1.28), (.47, d*.08, 1.26)], .06, '#4a2a12', lana(), r1=.03); E(.8, d*.06, .94, .035, .03, .02, '#5a3422', piel())
        for i in range(9): a = d*(.75+i*.16); T([(.16+.1*math.cos(a), d*.38, .86), (.12+.3*math.cos(a)*1, d*.52+.05*math.sin(a), .8), (.0-.1*i*.4, d*(.66+.02*i), .7)], .06, pick(MO[1:], .05), lana(), r1=.01, n=7)   # patillas
    T([(.66, -.2, .92), (.82, 0, .84), (.68, .22, .95)], .028, '#6a2a1e', piel()); T([(-.3, -.5, 1.04), (-.04, -.43, 1.2), (.13, -.2, 1.3), (.17, 0, 1.33), (.13, .2, 1.3), (-.04, .43, 1.2), (-.3, .5, 1.04)], .075, OR2, oro()); E(.18, 0, 1.38, .11, .14, .09, OR, oro()); E(.19, 0, 1.45, .07, .09, .06, JA, jade())
    for d in (-1, 1): E(-.2, d*.36, 1.24, .12, .1, .09, OR2, oro()); E(-.2, d*.36, 1.32, .06, .06, .05, JA, jade())   # de aquí salen las plumas
def brazo():   # hombro en -1.45, mano hacia 0,3
    T([(-1.45, 0, .6), (-1.0, .1, .6), (-.55, .08, .56)], .23, MO[0], lana(), r1=.19); pelo(-1.0, .06, .6, .5, .2, .2, MO, 60, .22, ang=0, ab=.2); B(oro(), True).add(tr(lathe([(.2*U, 0), (.25*U, .06*U), (.23*U, .3*U), (.26*U, .56*U), (.2*U, .62*U)], 24), -.72*U, .08*U, .56*U, rot=0, tilt=('Y', math.pi/2)), OR)
    E(-.4, .05, .78, .1, .1, .07, JA, jade()); E(.0, 0, .54, .27, .27, .2, MO[1], lana())
    for i in range(4): y = -.2+i*.13; T([(.1, y, .6), (.3, y*1.1, .66), (.38, y*1.05, .5)], .085, '#e6bd92', piel(), r1=.06)
    T([(-.04, .22, .56), (.12, .34, .6), (.26, .26, .6)], .08, '#e6bd92', piel(), r1=.055); pelo(-.05, 0, .54, .24, .24, .2, MO, 26, .16, ang=0)
def faldon():   # piel de tigre a la cintura, con sus puntas y el fajín
    P = [(.3, -.56), (.36, 0), (.3, .56), (-.2, .74), (-.62, .8), (-.5, .56), (-.86, .5), (-.7, .28), (-1.02, .16), (-.84, 0), (-1.0, -.2), (-.7, -.3), (-.84, -.56), (-.5, -.58), (-.6, -.84), (-.2, -.72)]
    PZ(P, .2, .34, '#e2862c', lana(), .08); pelo(-.3, 0, .24, .56, .7, .14, ['#e2862c', '#f0a24a', '#cf7220'], 90, .2, sube=.03)
    rayas([[(-.1, d*.7, .38), (-.24, d*.5, .42), (-.2, d*.3, .42)] for d in (-1, 1)]+[[(-.5, d*.72, .36), (-.46, d*.5, .4), (-.54, d*.28, .4)] for d in (-1, 1)]+[[(-.76, d*.42, .36), (-.66, d*.24, .4), (-.74, d*.06, .4)] for d in (-1, 1)], .05)
    T([(.16, -.6, .4), (.24, 0, .46), (.16, .6, .4)], .11, '#b8352b', telar()); T([(.1, .5, .44), (-.24, .82, .4), (-.62, 1.0, .3)], .09, '#c9402f', telar(), r1=.05); E(.24, .4, .56, .12, .12, .07, JA, jade())
def bota():   # bota de nube
    E(0, 0, .24, .42, .26, .22, '#28324f', cuero()); E(.24, 0, .22, .24, .26, .18, '#f3f0e6', telar()); T([(.42, 0, .3), (.56, 0, .42), (.42, 0, .5)], .08, '#f3f0e6', telar(), r1=.04)
    for d in (-1, 1): T([(-.3, d*.2, .36), (-.05, d*.3, .36), (.1, d*.16, .42), (-.02, d*.1, .44)], .045, '#f3f0e6', telar())
    T([(-.3, -.2, .42), (-.36, 0, .48), (-.3, .2, .42)], .06, OR, oro())
def faisan():   # pluma larga: raquis de -1.9 a 1.9
    T([(-1.9, 0, .3), (0, 0, .34), (1.9, 0, .3)], .045, '#6b3a18', cuero(), r1=.015)
    for i in range(120):
        u = i/119; x = -1.7+u*3.5; w = .34*math.sin(math.pi*min(1, .1+u*.93))**.7+.03; c = '#f3dcae' if int(u*17) % 4 == 3 else ('#8f1f1c' if int(u*17) % 4 != 2 else '#2a0f12')
        for d in (-1, 1): T([(x, 0, .33), (x+.14, d*w*.6, .33), (x+.24, d*w, .28)], .032, pick([c], .06), lana(), r1=.008, n=5)
def vara(): B(hierro(), True).add(tr(tr(cyl(.15*U, 4.4*U, 28, .01), tilt=('Y', math.pi/2)), -2.2*U, 0, .5*U), HI)
def remate():   # la vara llega desde la izquierda; anillos de oro, nubes grabadas y jade en la punta
    B(hierro(), True).add(tr(tr(cyl(.15*U, 2.6*U, 28, .01), tilt=('Y', math.pi/2)), -2.2*U, 0, .5*U), HI)
    pr = [(.17, 0), (.23, .04), (.21, .12), (.21, .5), (.25, .56), (.25, .66), (.21, .72), (.21, 1.1), (.27, 1.18), (.27, 1.34), (.2, 1.44), (.1, 1.5)]
    B(oro(), True).add(tr(lathe([(a*U, b*U) for a, b in pr], 32), 0, 0, .5*U, tilt=('Y', math.pi/2)), OR)
    for x in (.3, .92):
        for a in range(-2, 3): E(x, .19*math.sin(a*.55), .5+.21*math.cos(a*.55), .1, .035, .03, '#8a5a12', oro(), n=8)
    B(jade(), True).add(tr(tr(torus(.24*U, .055*U, 32, 10), tilt=('Y', math.pi/2)), .61*U, 0, .5*U), JA); E(1.48, 0, .5, .14, .15, .15, JA, jade())
# ---- tigre
TI = ['#e8842a', '#f39a42', '#d36f1c', '#f7b064']; BL = ['#fff0dc', '#ffe3c2']
def tigre():
    for x, b, c, n in ((-.95, .4, .42, 60), (-.55, .46, .48, 60), (-.1, .46, .5, 60), (.38, .52, .52, 70)): bola(x, 0, .5, .46, b, c, TI, n, .2)
    for d in (-1, 1): bola(.42, d*.36, .56, .34, .26, .34, TI, 26, .18); bola(-.98, d*.3, .52, .36, .24, .34, TI, 26, .18)
    rayas([[(x, d*.5, .72), (x-.05+.03*i % .07, d*.3, .94), (x+.06, d*.06, 1.04)] for i, x in enumerate((-1.12, -.86, -.6, -.34, -.08, .18, .46)) for d in (-1, 1)], .06); rayas([[(x+.13, d*.48, .74), (x+.1, d*.34, .9)] for x in (-.98, -.46, .06, .32) for d in (-1, 1)], .045)
    T([(.62, -.46, .74), (.72, 0, 1.0), (.62, .46, .74)], .07, OR, oro()); E(.74, 0, 1.08, .11, .13, .08, JA, jade())
def cab_tigre():
    for d in (-1, 1): E(-.22, d*.42, .96, .17, .19, .13, TI[0], lana(), rot=d*.6); E(-.16, d*.42, 1.03, .09, .11, .07, '#3a2018', lana(), rot=d*.6); bola(-.02, d*.42, .62, .24, .2, .24, BL, 26, .22, ab=.2, ang=math.pi-d*.9)
    bola(0, 0, .76, .48, .46, .4, TI, 80, .18); E(.42, 0, .66, .28, .28, .22, BL[0], lana()); E(.68, 0, .76, .09, .13, .08, '#b0483c', gloss())
    for d in (-1, 1):
        E(.3, d*.2, 1.02, .13, .09, .06, '#ffe14a', glow(1.6), rot=-d*.4); E(.33, d*.195, 1.065, .055, .035, .03, '#140a04', gloss()); T([(.14, d*.34, 1.06), (.32, d*.27, 1.13), (.44, d*.1, 1.02)], .045, '#2a1710', lana(), r1=.02)
        punta(.66, d*.13, .58, .05, .2, 0, 1.5, '#fff6e4')
        for k in range(3): T([(.5, d*.16, .74), (.62, d*(.36+k*.05), .76), (.6-k*.12, d*(.6+k*.03), .7)], .014, '#fffaf0', lana(), r1=.004, n=5)
    rayas([[(-.3, d*.12, 1.14), (-.1, d*.14, 1.17), (.06, d*.08, 1.12)] for d in (-1, 1)]+[[(-.24, d*.32, 1.06), (-.08, d*.3, 1.08)] for d in (-1, 1)]+[[(-.02, 0, 1.17), (.16, 0, 1.13)]], .04); diadema(-.12, 0, 1.02, .42, .42, gema=False); E(.29, 0, 1.12, .08, .1, .07, JA, jade())
def pata_tigre():   # hombro en -1.3, garra a 0,4
    T([(-1.3, 0, .5), (-.8, .06, .46), (-.2, 0, .34)], .24, TI[0], lana(), r1=.17); pelo(-.8, .03, .46, .55, .2, .2, TI, 50, .18, ang=0, ab=.2); E(.02, 0, .3, .3, .28, .2, TI[1], lana()); rayas([[(x, -.2, .56), (x+.04, 0, .7), (x, .2, .56)] for x in (-1.05, -.78, -.5, -.24)], .045)
    for i in range(4): y = -.21+i*.14; E(.22, y, .3, .13, .085, .12, BL[0], lana()); punta(.32, y, .34, .045, .3, 0, 1.45, '#fffaf0')
# ---- gorila
GO = ['#3f4047', '#54565f', '#2e2f35', '#666973']; PL = ['#b9bcc4', '#d3d5da', '#9a9da6']
def gorila():
    bola(-.55, 0, .5, .62, .72, .5, GO, 90, .26); bola(-.05, 0, .72, .62, .98, .6, GO, 110, .28); bola(-.38, 0, .92, .5, .62, .38, PL, 80, .28)   # espalda plateada
    for d in (-1, 1): bola(.12, d*.86, .66, .46, .42, .46, GO, 56, .26); T([(-.3, d*.98, .86), (.12, d*1.12, .92), (.5, d*.98, .78)], .07, OR, oro()); E(.14, d*1.1, 1.02, .1, .1, .07, JA, jade()); bola(-.86, d*.5, .3, .34, .28, .26, GO, 24, .2)
def cab_gorila():
    bola(-.12, 0, .86, .46, .44, .46, GO, 70, .24); E(-.2, 0, 1.2, .3, .2, .2, GO[2], lana()); pelo(-.2, 0, 1.2, .3, .2, .2, GO, 30, .24); E(.26, 0, .82, .27, .33, .32, '#1f1d22', cuero()); E(.44, 0, .68, .24, .28, .22, '#2a262b', cuero())
    PZ([(.12, -.36), (.34, -.34), (.44, 0), (.34, .34), (.12, .36)], 1.02, 1.16, '#2a272d', cuero(), .06)
    for d in (-1, 1): E(.43, d*.155, 1.04, .075, .07, .05, '#ffb43a', glow(1.8)); E(.62, d*.08, .8, .05, .05, .03, '#0c0a0c', gloss()); E(-.1, d*.46, .84, .1, .1, .1, '#1f1d22', cuero()); punta(.62, d*.14, .54, .05, .16, 0, .6, '#fff2dc')
    diadema(-.1, 0, 1.12, .4, .4, gema=False); E(.29, 0, 1.2, .08, .1, .07, JA, jade())
def brazo_gorila():   # hombro en -1.5, nudillos en 0,5
    T([(-1.5, 0, .6), (-1.0, .16, .6), (-.4, .1, .5)], .34, GO[0], lana(), r1=.3); pelo(-.95, .1, .6, .7, .32, .3, GO, 90, .26, ang=0, ab=.2); B(oro(), True).add(tr(tr(torus(.31*U, .06*U, 30, 9), tilt=('Y', math.pi/2)), -.3*U, .07*U, .5*U), OR)
    E(.06, 0, .46, .42, .42, .32, '#26242a', cuero()); [E(.36, -.27+i*.18, .5, .17, .11, .16, '#322f36', cuero()) for i in range(4)]; T([(-.1, .36, .5), (.16, .5, .5), (.38, .4, .5)], .12, '#322f36', cuero(), r1=.1)
# ---- águila
AG = ['#7a4e2a', '#93633a', '#5f3a1d', '#a87a4c']; AB = ['#fff7e6', '#f3e3c2']
def penna(x, y, z, a, L, w, c1, c2, m=None):   # pluma suelta: hoja con raquis
    u, v = math.cos(a), math.sin(a); P = [(0, .0), (.12, .55), (.5, 1), (.85, .7), (1, 0), (.85, -.6), (.5, -.8), (.12, -.45)]; PZ([(x+u*p*L-v*q*w, y+v*p*L+u*q*w) for p, q in P], z, z+.035, c1, m or telar(), .012)
    PZ([(x+u*p*L-v*q*w, y+v*p*L+u*q*w) for p, q in ((.72, .75), (.9, .55), (1, 0), (.9, -.5), (.72, -.66))], z+.01, z+.05, c2, m or telar(), .01); T([(x, y, z+.05), (x+u*L*.95, y+v*L*.95, z+.05)], .014, '#f7e4bd', telar(), r1=.005, n=5)
def aguila():
    for i in range(9): a = math.pi+(i-4)*.13; penna(-.55, (4-i)*.05, .3-abs(i-4)*.02, a, 1.2-.04*abs(i-4), .15, pick(AG, .05), '#3a2212')
    bola(-.25, 0, .5, .66, .4, .38, AG, 40, .2)
    for i in range(70): x = R(-.8, .4); w = .4*math.sqrt(max(.05, 1-((x+.25)/.72)**2)); y = R(-w, w); E(x, y, .54+.34*math.sqrt(max(0, 1-(y/.42)**2))*max(.4, 1-abs(x+.25)), .11, .07, .03, pick(AG, .06), telar(), n=8)
    T([(.34, -.34, .66), (.42, 0, .88), (.34, .34, .66)], .065, OR, oro()); E(.44, 0, .96, .1, .12, .07, JA, jade())
def cab_aguila():
    bola(-.06, 0, .8, .4, .36, .36, AB, 80, .26, sube=.08); E(.22, 0, .8, .2, .2, .2, AB[0], lana())
    B(gloss(), True).add(tube(cur(V3([(.26, 0, .86), (.5, 0, .84), (.7, 0, .66), (.72, 0, .46)])), .15*U, 14, .02*U), '#f4a81e'); E(.34, 0, .92, .12, .11, .07, '#ffd24a', gloss())
    for d in (-1, 1): E(.16, d*.21, .98, .085, .075, .05, '#ffcf2e', glow(1.7)); E(.18, d*.21, 1.02, .04, .04, .03, '#140a04', gloss()); T([(.02, d*.3, 1.0), (.2, d*.24, 1.06), (.34, d*.11, .97)], .05, '#caa668', lana(), r1=.02); T([(-.3, d*.14, 1.02), (-.62, d*.26, 1.0), (-.86, d*.22, .9)], .06, AB[1], lana(), r1=.01)
    diadema(-.08, 0, 1.0, .33, .33, gema=False)
def ala():   # raíz en (-1.7, -.5); se abre hacia +x y las plumas cuelgan hacia +y
    n = 13
    for i in range(n): u = i/(n-1); x, y = -1.6+3.0*u, -.5-.5*math.sin(u*2.6)*.9+.25*u; a = 1.75-1.25*u**1.6; L = 1.15+.75*math.sin(math.pi*(.2+u*.62)); penna(x, y, .18+.016*i, a, L, .17, pick(AG[:2], .05), '#33200f')
    for i in range(12): u = i/11; x, y = -1.6+2.8*u, -.5-.5*math.sin(u*2.6)*.9+.25*u; penna(x, y, .44+.01*i, 1.7-1.1*u**1.6, .72, .15, pick([AG[3], AG[1]], .05), '#7a4e2a')
    for i in range(13): u = i/12; x, y = -1.65+2.8*u, -.52-.5*math.sin(u*2.6)*.9+.25*u; penna(x, y, .58+.008*i, 1.6-1.0*u**1.6, .42, .13, pick(['#d8b27a', '#c79a5e'], .05), '#a87a4c')
    T([(-1.75, -.45, .6), (-.9, -.86, .66), (.2, -.9, .62), (1.35, -.4, .5)], .15, AG[1], lana(), r1=.06); T([(-.95, -.96, .74), (-.88, -.74, .82)], .07, OR, oro())
def plumilla(): penna(-1.2, 0, .3, 0, 2.4, .3, '#a87a4c', '#fff0cf'); T([(-1.2, 0, .37), (-1.55, 0, .37)], .03, '#f7e4bd', telar())
# ---- dragón chino
DR = ['#c9311f', '#e04a2a', '#a3231a', '#ef6a35']; VI = '#ffcf5a'
def cab_dragon():
    for i in range(22): u = (i-10.5)/10.5; a = math.pi+u*1.5; T([(-.2+math.cos(a)*.3, math.sin(a)*.42, .8), (-.2+math.cos(a)*.8, math.sin(a)*.72, .9), (-.35+math.cos(a+u*.3)*(1.15+R(-.15, .2)), math.sin(a)*1.0, .7)], .1, pick(['#ffb02e', '#ff8a24', '#ffd566'], .06), lana(), r1=.012, n=8)   # melena
    E(-.05, 0, .74, .5, .46, .4, DR[0], piel()); E(.42, 0, .76, .42, .32, .24, DR[1], piel()); E(.82, 0, .78, .2, .24, .17, DR[1], piel())
    for d in (-1, 1):
        T([(-.2, d*.28, 1.02), (-.55, d*.5, 1.3), (-1.0, d*.5, 1.4), (-1.3, d*.72, 1.3)], .085, '#fff0cf', hueso_(), r1=.02); T([(-.7, d*.5, 1.36), (-.8, d*.8, 1.4)], .055, '#fff0cf', hueso_(), r1=.012)
        E(.3, d*.25, 1.0, .15, .11, .08, '#fff36b', glow(2.4), rot=-d*.4); E(.34, d*.245, 1.06, .05, .045, .03, '#1a0604', gloss()); T([(.08, d*.4, 1.06), (.3, d*.36, 1.18), (.52, d*.16, 1.02)], .07, VI, piel(), r1=.03)
        E(.9, d*.12, .92, .075, .07, .05, '#4a0f0a', gloss()); T([(.88, d*.2, .8), (1.15, d*.5, .84), (.9, d*.85, .8), (.5, d*1.05, .7)], .035, VI, gloss(), r1=.006, n=8)   # bigotes
        [punta(.5+k*.15, d*(.3-.03*k), .6, .045, .15, d*.6, 1.7, '#fffaf0') for k in range(3)]
    for k in range(26): x, y = R(-.42, .2), R(-.32, .32); E(x, y, .74+.4*math.sqrt(max(0, 1-((x+.05)/.5)**2-(y/.46)**2)), .1, .075, .035, pick(DR, .06), piel(), n=8)   # escamas de la frente
    [T([(.12-k*.16, 0, 1.12), (-.04-k*.16, 0, 1.3), (-.24-k*.16, R(-.05, .05), 1.26)], .1, pick(['#ffb02e', '#ffd566'], .05), lana(), r1=.012, n=8) for k in range(3)]
    [E(.16+k*.16, 0, 1.0-.04*k, .1, .09, .06, VI, piel()) for k in range(4)]; diadema(-.1, 0, 1.06, .36, .36, gema=False); E(.23, 0, 1.13, .08, .1, .07, JA, jade())
def mandibula():
    E(-.1, 0, .4, .3, .34, .16, DR[2], piel()); E(.3, 0, .38, .42, .28, .13, VI, piel()); E(.3, 0, .48, .32, .16, .07, '#d8456a', gloss()); [punta(.3+k*.16, d*(.24-.04*k), .46, .04, .14, d*.8, .5, '#fffaf0') for k in range(3) for d in (-1, 1)]
def tramo():   # tramo de cuerpo: escamas arriba y cresta de llamas; encaja consigo mismo
    E(0, 0, .5, .92, .5, .44, DR[0], piel())
    for i in range(-7, 8):
        for j in range(-4, 5):
            x, y = i*.12, j*.115+(i % 2)*.057; k = x*x/.84+y*y/.25
            if k < .92: E(x, y, .5+.44*math.sqrt(1-k), .1, .075, .035, pick(DR, .06), piel(), n=8)
    for d in (-1, 1): [E(i*.16, d*.44, .46, .09, .07, .06, VI, piel(), n=8) for i in range(-3, 4)]
    [T([(x, 0, .92), (x-.14, 0, 1.12), (x-.36, R(-.06, .06), 1.1)], .1, pick(['#ffb02e', '#ff8a24'], .06), lana(), r1=.012, n=8) for x in (.5, .28, .06, -.16, -.38)]
def pata_dragon():
    T([(-1.2, 0, .5), (-.7, .14, .46), (-.15, 0, .34)], .2, DR[0], piel(), r1=.13); E(0, 0, .32, .2, .2, .14, DR[1], piel()); [E(-1.0+i*.17, .1, .62-.03*i, .1, .13, .05, pick(DR, .06), piel(), n=8) for i in range(5)]
    for i in range(4): a = (i-1.5)*.42; T([(.06, 0, .34), (.06+math.cos(a)*.3, math.sin(a)*.3, .42), (.06+math.cos(a)*.48, math.sin(a)*.48, .34)], .07, DR[1], piel(), r1=.05); punta(.06+math.cos(a)*.46, math.sin(a)*.46, .36, .05, .22, a, 1.6, '#fff6de')
    T([(-.8, .22, .6), (-1.0, .5, .6), (-1.25, .6, .5)], .09, '#ffb02e', lana(), r1=.01)
# ---- quilin
QI = ['#1f8f74', '#2fae8b', '#17705c', '#55cfa8']; MA = ['#fff3c4', '#ffe08a', '#ffffff']
def quilin():
    for x, a, b, c in ((-.9, .5, .46, .44), (-.45, .5, .44, .46), (0, .5, .46, .48), (.45, .46, .5, .52)): E(x, 0, .56, a, b, c, QI[0], piel())
    for i in range(-12, 8):
        for j in range(-4, 5):
            x, y = i*.105, j*.11+(i % 2)*.055; k = (y/.5)**2
            if k < .85: E(x, y, .56+.5*math.sqrt(1-k)*(.93 if x < 0 else 1), .09, .07, .03, pick(QI, .07), piel(), n=8)
    for d in (-1, 1): E(.45, d*.4, .56, .32, .24, .36, QI[1], piel()); E(-.95, d*.34, .56, .34, .24, .36, QI[1], piel()); [T([(x, d*.48, .7), (x-.14, d*.68, .74), (x-.36, d*.7, .64)], .07, pick(MA, .03), lana(), r1=.01) for x in (.5, .36, -.86, -1.0)]
    [T([(x, 0, 1.0), (x-.15, 0, 1.24), (x-.4, R(-.1, .1), 1.2)], .11, pick(MA, .03), lana(), r1=.012, n=8) for x in np.linspace(.75, -1.2, 12)]; T([(.66, -.48, .8), (.76, 0, 1.08), (.66, .48, .8)], .07, OR, oro()); E(.8, 0, 1.18, .12, .14, .09, JA, glow(1.4))
def cab_quilin():
    for i in range(16): u = (i-7.5)/7.5; a = math.pi+u*1.2; T([(-.1, math.sin(a)*.3, .86), (-.1+math.cos(a)*.5, math.sin(a)*.5, 1.0), (-.15+math.cos(a)*(.95+R(-.1, .15)), math.sin(a)*.72, .84)], .09, pick(MA, .04), lana(), r1=.012, n=8)
    E(0, 0, .8, .42, .36, .36, QI[0], piel()); E(.4, 0, .74, .36, .24, .24, QI[1], piel()); E(.68, 0, .72, .16, .19, .15, '#e9d9a4', piel())
    for d in (-1, 1):   # astas de ciervo encendidas
        T([(.02, d*.18, 1.1), (-.2, d*.46, 1.4), (-.1, d*.86, 1.55), (.25, d*1.12, 1.6)], .075, '#c8fff0', glow(1.5), r1=.03); T([(-.18, d*.5, 1.42), (-.55, d*.72, 1.5), (-.78, d*.66, 1.52)], .055, '#c8fff0', glow(1.5), r1=.015); T([(-.08, d*.9, 1.56), (-.35, d*1.16, 1.6)], .05, '#c8fff0', glow(1.5), r1=.015); T([(.0, d*.74, 1.5), (.3, d*.72, 1.56)], .045, '#c8fff0', glow(1.5), r1=.015)
        E(.24, d*.21, 1.0, .12, .09, .06, '#ffffff', glow(2.6), rot=-d*.35); E(.72, d*.09, .84, .05, .045, .03, '#123b30', gloss()); E(-.12, d*.4, .9, .2, .08, .08, QI[1], piel(), rot=d*2.3); T([(.6, d*.18, .72), (.72, d*.5, .74), (.5, d*.8, .66)], .03, MA[0], gloss(), r1=.006)
    for k in range(20): x, y = R(-.32, .24), R(-.26, .26); E(x, y, .8+.36*math.sqrt(max(0, 1-(x/.42)**2-(y/.36)**2)), .085, .065, .03, pick(QI, .07), piel(), n=8)
    [T([(.08-k*.16, 0, 1.14), (-.08-k*.16, 0, 1.28), (-.26-k*.16, R(-.05, .05), 1.24)], .08, pick(MA, .03), lana(), r1=.012, n=8) for k in range(3)]
    diadema(-.04, 0, 1.06, .32, .32, gema=False); E(.27, 0, 1.12, .08, .1, .07, JA, jade())
def pata_quilin():   # hombro -1.2, pezuña 0,2
    T([(-1.2, 0, .5), (-.75, .08, .46), (-.2, 0, .3)], .2, QI[0], piel(), r1=.11); [T([(-.3, d*.08, .4), (-.5, d*.26, .5), (-.78, d*.28, .4)], .07, pick(MA, .03), lana(), r1=.01) for d in (-1, 0, 1)]; E(.0, 0, .22, .22, .17, .18, '#3a2c1a', gloss()); T([(-.16, -.12, .36), (-.12, 0, .42), (-.16, .12, .36)], .05, OR, oro())
def crin():
    for i in range(16): u = (i-7.5)/7.5; T([(1.4, u*.1, .5), (.5, u*.45, .6), (-.6, u*.6+R(-.1, .1), .55), (-1.75+abs(u)*.7, u*.4+R(-.2, .2), .4)], .15, pick(MA+['#bdf5df'], .03), lana(), r1=.012, n=10)
def cola_mono(): T([(-2.2, 0, .4), (2.2, 0, .4)], .2, MO[0], lana()); [pelo(x, 0, .4, .4, .2, .2, MO, 34, .2, ab=.2) for x in np.linspace(-1.9, 1.9, 8)]
def cola_tigre(): T([(-2.2, 0, .4), (2.2, 0, .4)], .19, TI[0], lana()); [pelo(x, 0, .4, .4, .19, .19, TI, 30, .18, ab=.2) for x in np.linspace(-1.9, 1.9, 8)]; rayas([[(x, -.2, .44), (x+.05, 0, .64), (x, .2, .44)] for x in np.arange(-2, 2.01, .4)], .07)
L_ = [tronco, cabeza, brazo, faldon, bota, faisan, vara, remate, tigre, cab_tigre, pata_tigre, gorila, cab_gorila, brazo_gorila, aguila, cab_aguila, ala, plumilla, cab_dragon, mandibula, tramo, pata_dragon, quilin, cab_quilin, pata_quilin, crin, cola_mono, cola_tigre]
def filo(f, d):   # filo oscuro del tono de cada pieza, casilla a casilla: `python reybestias.py filo foto.png salida.webp` (una sola vez, sobre la foto recién hecha)
    import numpy as np
    from PIL import Image, ImageFilter
    im = Image.open(f).convert('RGBA'); n = im.size[0]//7; out = Image.new('RGBA', im.size)
    for i in range(28):
        c = im.crop((i % 7*n, i//7*n, i % 7*n+n, i//7*n+n)); a = np.asarray(c).astype(float); A = a[..., 3]/255; C = a[..., :3]*A[..., None]; k = n/288
        bl = lambda z, r: np.asarray(Image.fromarray(np.clip(z, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)
        W = bl(A*255, 5*k)/255+1e-3; hon = np.stack([bl(C[..., j], 5*k) for j in range(3)], 2)/W[..., None]*.17
        D = np.asarray(c.getchannel('A').filter(ImageFilter.MaxFilter(2*round(3*k)+1)).filter(ImageFilter.GaussianBlur(.9*k))).astype(float)/255
        O = np.maximum(A, D); rgb = (C+hon*(O-A)[..., None])/np.maximum(O, 1e-3)[..., None]
        out.paste(Image.fromarray(np.dstack([np.clip(rgb, 0, 255), O*255]).round().astype('uint8')), (i % 7*n, i//7*n))
    out.save(d, quality=88, method=6, alpha_quality=92)
if __name__ == '__main__':
    if sys.argv[1] == 'filo': filo(*sys.argv[2:4]); sys.exit()
    out = sys.argv[1]; sp = int(sys.argv[2]) if len(sys.argv) > 2 else 40; L = 4*U; start(sun=3.8, elev=48, az=-128, warm=(1, .94, .84), sky=(.55, .65, .9), skyk=.62, soft=3); q = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else range(len(L_))
    for i in q: seed(801+i); grupo(L_[i], L*(i % 7+.5), L*(i//7+.5))
    shoot(out, 0, 0, L*7, L*4, 288/L, sp, alpha=True, expo=0, look='Medium High Contrast')
