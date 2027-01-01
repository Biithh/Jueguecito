# Jeringa del Médico, tumbada y apuntando hacia -y
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None)])
pieza(cil((0, -.4, 0), (0, .3, 0), .19, .19, .03, 'raiz'), lambda p, n: np.where((p[:, 1] < .05)[:, None], mezcla('#0fb0a0', '#9cfff0', .4 + n[:, 2] * .6), mezcla('#b8cbe6', '#ffffff', .4 + n[:, 2] * .6)), .3, res=.014, tris=420)
pieza(une(0, *[toro((0, y, 0), .19, .035, 'raiz', rot=(90, 0, 0)) for y in (-.4, .05, .3)]), '#eef4ff', .6, res=.012, tris=420); pieza(cil((0, -.42, 0), (0, -.58, 0), .11, .05, .02, 'raiz'), '#f0303c', res=.012, tris=130)
pieza(caps((0, -.56, 0), (0, -.98, 0), .03, .008, 'raiz'), '#ffffff', .6, res=.01, tris=90)
pieza(caps((0, .3, 0), (0, .6, 0), .05, .05, 'raiz'), '#c8d4ea', .6, res=.012, tris=90); pieza(cil((0, .58, 0), (0, .68, 0), .17, .17, .03, 'raiz'), '#f0303c', res=.014, tris=150); pieza(caja((0, .34, 0), (.3, .04, .07), .03, 'raiz'), '#f0303c', res=.014, tris=140)
guarda()
