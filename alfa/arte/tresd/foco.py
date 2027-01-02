# Cañón de luz del concierto: cabeza móvil sobre horquilla. La cabeza (hueso) apunta; la lente mira hacia -y
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None), ('cabeza', (0, 0, .62), (0, -.2, .62), 'raiz')])
pieza(une(.02, cil((0, 0, 0), (0, 0, .16), .42, .36, .04, 'raiz'), caja((.37, 0, .42), (.05, .13, .3), .03, 'raiz'), caja((-.37, 0, .42), (.05, .13, .3), .03, 'raiz'), caja((0, 0, .17), (.4, .13, .05), .02, 'raiz')), lambda p, n: mezcla('#1d1730', '#5a4e80', .4 + n[:, 2] * .6), .6, res=.02, tris=700)
pieza(resta(cil((0, .32, .62), (0, -.4, .62), .25, .31, .04, 'cabeza'), cil((0, -.34, .62), (0, -.5, .62), .25, .26, .01, 'cabeza')), lambda p, n: mezcla('#2a2244', '#7a6cae', .4 + n[:, 2] * .6), .6, res=.018, tris=620); pieza(toro((0, -.39, .62), .28, .035, 'cabeza', rot=(90, 0, 0)), '#ff3f9c', .2, res=.014, tris=300); pieza(elip((0, -.35, .62), (.25, .07, .25), 'cabeza'), '#fffdf0', .2, res=.016, tris=200)
guarda()
