# El festín del Gran banquete: bandeja con pavo, torre de tarta, uvas, queso, pan y velas
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None)] + [(f'll{i}', (x, y, z), (x, y, z + .1), 'raiz') for i, (x, y, z) in enumerate(((-.78, .3, .72), (.8, .34, .72), (0, .74, .9)))])
ORO, MAD = '#ffc23a', '#8a4a22'
pieza(cil((0, 0, 0), (0, 0, .09), .98, 1.04, .03, 'raiz'), degr('#8b96b8', '#f2f6ff', 0, .1), .6, res=.03, tris=700); pieza(toro((0, 0, .1), 1.0, .05, 'raiz'), degr('#c47a12', ORO, .05, .15), .6, res=.022, tris=520)
# pavo asado
P = lambda p, n: mezcla('#a84a12', '#ffb04a', .45 + n[:, 2] * .5 + .25 * ruido(p * 9))
pieza(une(.09, elip((-.05, -.1, .38), (.44, .34, .3), 'raiz'), elip((-.05, -.3, .36), (.3, .2, .22), 'raiz'), *[caps((s * .34 - .05, .0, .36), (s * .5 - .05, -.3, .3), .17, .09, 'raiz') for s in (1, -1)], *[caps((s * .36 - .05, .12, .46), (s * .5 - .05, .26, .34), .09, .06, 'raiz') for s in (1, -1)]), P, .6, res=.022, tris=1500)
pieza(une(.02, *[caps((s * .5 - .05, -.3, .3), (s * .56 - .05, -.5, .32), .05, .045, 'raiz') for s in (1, -1)], *[elip((s * .56 - .05 + d, -.53, .32), (.055, .05, .05), 'raiz') for s in (1, -1) for d in (-.04, .04)]), '#fffaf0', res=.015, tris=420)
for a in np.arange(9) * math.tau / 9: pieza(elip((-.05 + .6 * math.cos(a), -.08 + .5 * math.sin(a), .13), (.16, .11, .05), 'raiz', rot=(0, 0, math.degrees(a))), degr('#1f8a3a', '#8be04a', .08, .18), res=.02, tris=90)
# torre de tarta
for k, (z, r) in enumerate(((.12, .3), (.34, .22), (.53, .14))): pieza(cil((.52, .42, z), (.52, .42, z + .18), r, r * .97, .03, 'raiz'), degr('#ff8ab4', '#ffd6e6', z, z + .2), res=.018, tris=300); pieza(une(.02, *[elip((.52 + r * .9 * math.cos(a), .42 + r * .9 * math.sin(a), z + .18), (.06, .06, .05), 'raiz') for a in np.arange(9 - 2 * k) * math.tau / (9 - 2 * k)]), '#fffaf0', res=.015, tris=420)
pieza(elip((.52, .42, .8), (.085, .085, .085), 'raiz'), degr('#b0102c', '#ff5464', .72, .88), .6, res=.014, tris=140)
# uvas, queso y pan
pieza(une(0, *[elip((-.58 + .09 * (i % 3) + .045 * (j % 2), .44 + .085 * j - .03 * i % .05, .18 + .075 * (2 - abs(i - 1)) * .7), (.062, .062, .062), 'raiz') for i in range(3) for j in range(4)]), lambda p, n: mezcla('#4a1a8a', '#c07aff', .4 + n[:, 2] * .6), .6, res=.014, tris=900)
pieza(caja((.66, -.34, .22), (.17, .2, .11), .02, 'raiz', rot=(0, 0, 30)), degr('#e08a12', '#ffe06a', .1, .34), res=.02, tris=140)
pieza(une(.05, *[elip((.1 + .1 * i, -.66 - .02 * i, .18), (.1, .13, .1), 'raiz', rot=(0, 0, 20)) for i in range(5)]), lambda p, n: mezcla('#a85a1a', '#ffd08a', .4 + n[:, 2] * .5 + .2 * np.sin(p[:, 0] * 30)), res=.02, tris=420)
# velas
for i, (x, y, z) in enumerate(((-.78, .3, .72), (.8, .34, .72), (0, .74, .9))): pieza(une(.01, cil((x, y, .08), (x, y, z - .28), .035, .035, .01, 'raiz'), elip((x, y, z - .27), (.09, .09, .03), 'raiz')), ORO, .6, res=.014, tris=200); pieza(cil((x, y, z - .26), (x, y, z - .02), .045, .04, .01, 'raiz'), '#fff6e0', res=.013, tris=110); pieza(caps((x, y, z + .03), (x, y, z + .2), .055, .006, f'll{i}'), degr('#ff8a1a', '#fff6a0', z, z + .16), .2, res=.011, tris=130)
guarda()
