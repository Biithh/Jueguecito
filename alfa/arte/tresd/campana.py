# Campana de plata del Gran banquete (Chef): cae del cielo, tapa la mesa y se levanta
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None)])
PL, OS, BR = '#dfe8f5', '#7d8db0', '#ffffff'
def plata(p, n): a = np.arctan2(p[:, 1], p[:, 0]); k = .5 + .5 * np.sin(a * 2 + 2.2) * .6 + n[:, 2] * .35 + .2 * np.sin(p[:, 2] * 9 + a * 3); return np.where((k > .78)[:, None], mezcla(PL, BR, (k - .78) * 5), mezcla(OS, PL, k))
pieza(resta(elip((0, 0, .08), (1, 1, .86), 'raiz'), caja((0, 0, -.9), (2, 2, .96), .01, 'raiz'), elip((0, 0, .04), (.93, .93, .8), 'raiz'), k=.02), plata, .6, res=.03, tris=2200)
pieza(toro((0, 0, .1), 1.0, .07, 'raiz'), degr('#c47a12', '#ffd75a', .02, .17), .6, res=.022, tris=700); pieza(toro((0, 0, .46), .93, .025, 'raiz'), degr('#c47a12', '#ffd75a', .42, .5), .6, res=.02, tris=420)
pieza(une(.05, cil((0, 0, .9), (0, 0, 1.03), .13, .08, .02, 'raiz'), elip((0, 0, 1.14), (.16, .16, .14), 'raiz')), degr('#c47a12', '#ffe07a', .9, 1.26), .6, res=.018, tris=360)
guarda()
