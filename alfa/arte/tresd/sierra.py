# Sierra de huesos del Médico: hoja con dientes hacia -x… la empuñadura queda en el origen y la hoja sale hacia -y
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None)])
pieza(une(.03, caps((0, .0, 0), (0, .34, .0), .085, .1, 'raiz'), caps((0, .36, 0), (.14, .42, 0), .08, .06, 'raiz')), degr('#7a1428', '#ff4a5a', -.1, .1), .6, res=.014, tris=360)
pieza(caja((0, -.05, 0), (.12, .06, .07), .02, 'raiz'), degr('#c47a12', '#ffd75a', -.06, .06), .6, res=.014, tris=140)
D = [caps((-.13, -.2 - i * .135, 0), (-.27, -.235 - i * .135, 0), .062, .004, 'raiz') for i in range(9)]
pieza(une(.0, caja((.03, -.76, 0), (.16, .68, .03), .012, 'raiz'), caps((.16, -.1, 0), (.16, -1.42, 0), .055, .05, 'raiz'), *D), lambda p, n: mezcla('#8b9ac0', '#ffffff', .55 + n[:, 2] * .3 + .35 * np.sin(p[:, 1] * 5 + p[:, 0] * 6)), .6, res=.014, tris=1000)
guarda()
