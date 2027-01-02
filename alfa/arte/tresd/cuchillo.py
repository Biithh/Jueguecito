# Cuchillo de cocina del Chef, tumbado y apuntando hacia -y
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None)])
hoja = corta(caja((0, -.42, 0), (.2, .52, .035), .012, 'raiz'), medio((.8, -.62, 0), .62), medio((1, 0, 0), .2), medio((0, 0, 1), .04))
pieza(hoja, lambda p, n: np.where((p[:, 0] > .075)[:, None], mezcla('#dfe9fb', '#ffffff', (p[:, 0] - .075) * 8), np.where((np.abs(p[:, 0] + p[:, 1] * .45 + .2) < .035)[:, None], mezcla('#e8f0ff', '#e8f0ff', p[:, 0]), mezcla('#5f76a6', '#93a8d0', .5 + (p[:, 0] + .2) * 1.8))), .6, res=.01, tris=1400)   # dos tonos: cuerpo de acero azulado, filo claro y un brillo cruzado
pieza(caja((0, .13, 0), (.13, .05, .075), .03, 'raiz'), '#ffc23a', .6, res=.012, tris=160); pieza(une(.03, caja((-.03, .42, 0), (.085, .27, .065), .05, 'raiz'), elip((-.05, .68, 0), (.1, .07, .075), 'raiz')), degr('#8a1420', '#f03c44', -.08, .08), .6, res=.014, tris=300)
pieza(une(0, *[elip((-.03, y, .066), (.026, .026, .014), 'raiz') for y in (.28, .42, .56)]), '#ffe9a0', .6, res=.008, tris=150)
guarda()
