# Tarima redonda del concierto: damero de baldosas, canto de focos de colores y cable de luz. Se pisa: es muy baja
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None)])
def suelo(p, n):
    a, r = np.arctan2(p[:, 1], p[:, 0]), np.hypot(p[:, 0], p[:, 1]); k = (np.floor((a + math.pi) / math.tau * 16) + np.floor(r / .235)) % 2
    c = np.where(k[:, None] > 0, mezcla('#33235c', '#4d3a86', r), mezcla('#5f4aa4', '#7f68cc', r)); e = np.hypot(p[:, 0], p[:, 1])
    return np.where((n[:, 2] < .5)[:, None], mezcla('#1a1230', '#3a2c66', p[:, 2] / .12), c)
pieza(cil((0, 0, 0), (0, 0, .12), 1.0, .96, .015, 'raiz'), suelo, .6, res=.014, tris=5200)
pieza(toro((0, 0, .115), .955, .022, 'raiz'), '#ff4fb0', .2, res=.012, tris=700)
for i in range(16):
    a = (i + .5) * math.tau / 16; c = ('#ff5cc0', '#5ce1ff', '#ffd75c', '#b48cff')[i % 4]
    pieza(elip((math.cos(a) * .99, math.sin(a) * .99, .06), (.045, .045, .04), 'raiz'), c, .2, res=.01, tris=70)
guarda()
