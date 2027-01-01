# Tarta de nata del Chef
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None)])
pieza(cil((0, 0, -.22), (0, 0, .06), .56, .62, .05, 'raiz'), lambda p, n: mezcla('#c9782c', '#ffc873', (.5 + .5 * np.sin(np.arctan2(p[:, 0], p[:, 1]) * 22)) * .7 + .3 * (p[:, 2] + .2) * 3), res=.02, tris=900)
pieza(une(.05, elip((0, 0, .08), (.55, .55, .13), 'raiz'), *[elip((.44 * math.cos(a), .44 * math.sin(a), .13), (.15, .15, .12), 'raiz') for a in np.arange(10) * math.tau / 10]), lambda p, n: mezcla('#e8c8a8', '#fffdf4', .5 + n[:, 2] * .7), res=.018, tris=1300)
pieza(curva([(.2, 0, .2), (.05, .18, .24), (-.14, .04, .3), (0, -.1, .36), (.03, 0, .44)], [.13, .13, .11, .08, .01], 'raiz', n=3), '#fffdf4', res=.016, tris=420)
for a in np.arange(5) * math.tau / 5 + .3: pieza(une(.04, elip((.36 * math.cos(a), .36 * math.sin(a), .27), (.1, .1, .1), 'raiz')), degr('#a80f2c', '#ff4a58', .18, .36), .6, res=.012, tris=130)
pieza(elip((.02, .0, .5), (.12, .12, .115), 'raiz'), degr('#b0102c', '#ff5464', .4, .6), .6, res=.012, tris=200)
guarda()
