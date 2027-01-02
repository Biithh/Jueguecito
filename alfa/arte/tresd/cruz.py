# Cruz de oro de la Supercarga del Médico
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None)])
def mas(r, g, red, y=0): return une(.0, caja((0, y, 0), (r, g, r * .36), red, 'raiz'), caja((0, y, 0), (r * .36, g, r), red, 'raiz'))
pieza(mas(1, .24, .09), lambda p, n: mezcla('#c4680a', '#ffe27a', .45 + n[:, 2] * .4 - n[:, 1] * .25), .6, res=.03, tris=900)
pieza(une(0, mas(.78, .03, .03, -.23), mas(.78, .03, .03, .23)), '#ffffff', .2, res=.02, tris=420); pieza(une(0, mas(.62, .03, .03, -.26), mas(.62, .03, .03, .26)), degr('#d61a30', '#ff5a6a', -.6, .6), .6, res=.02, tris=420)
guarda()
