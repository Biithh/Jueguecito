# Piezas comunes de las formas del Rey de las Bestias: esqueleto de cuatro patas, diadema de oro con jade y adornos.
from taller import *
ORO, OR2, ROJO, RO2, JADE = '#ffc23a', '#c97a12', '#d6283a', '#8a1428', '#2fe0a0'
def cuatro(ax, yd, yt, z, zc, yc, cola, extra=(), dz=None):   # ax medio ancho; yd/yt dónde van las patas de delante y de detrás; z altura del lomo; (yc, zc) cabeza
    dz = dz or z; L = [('raiz', (0, 0, 0), (0, 0, .1), None), ('grupa', (0, .02, z), (0, yt, z), 'raiz'), ('pecho', (0, .02, z), (0, yd, z), 'raiz'), ('cuello', (0, yd, z + .02), (0, (yd + yc) / 2 - .02, (z + zc) / 2 + .04), 'pecho'), ('cabeza', (0, yc + .16, zc - .06), (0, yc - .1, zc), 'cuello'), ('boca', (0, yc - .02, zc - .1), (0, yc - .26, zc - .16), 'cabeza')]
    for s, b in ((1, 'l'), (-1, 'r')):
        L += [('da1' + b, (s * ax, yd, dz), (s * ax * 1.05, yd + .05, dz * .52), 'pecho'), ('da2' + b, (s * ax * 1.05, yd + .05, dz * .52), (s * ax * 1.05, yd, dz * .13), 'da1' + b), ('da3' + b, (s * ax * 1.05, yd, dz * .13), (s * ax * 1.05, yd - .14, .03), 'da2' + b),
              ('ta1' + b, (s * ax, yt, z), (s * ax * 1.1, yt - .1, z * .55), 'grupa'), ('ta2' + b, (s * ax * 1.1, yt - .1, z * .55), (s * ax * 1.1, yt + .07, z * .2), 'ta1' + b), ('ta3' + b, (s * ax * 1.1, yt + .07, z * .2), (s * ax * 1.1, yt - .07, .03), 'ta2' + b)]
    L += list(extra); empieza_libre(L)
    if cola: cadena('cola', cola, 'grupa')
def diadema(c, R, h='cabeza', rot=-9, ap=(1, .97, 1.15), g=.032, llama=1.0):
    pieza(toro(c, R, g, h, rot=(rot, 0, 0), ap=ap), degr(OR2, ORO, c[2] - .04, c[2] + .05), .6, res=.009, tris=420); y = c[1] - R * ap[1]; z = c[2] + math.sin(math.radians(-rot)) * R + .02; k = llama
    pieza(une(.015, caps((0, y, z), (0, y - .05 * k, z + .17 * k), .052 * k, .008, h), caps((.03, y, z), (.12 * k, y - .005, z + .11 * k), .04 * k, .006, h), caps((-.03, y, z), (-.12 * k, y - .005, z + .11 * k), .04 * k, .006, h)), ORO, .6, res=.008, tris=260)
    pieza(elip((0, y - .05, z + .01), (.036 * k, .024, .046 * k), h), JADE, .22, res=.006, tris=110)
def ojo(s, x, y, z, e=1.0, iris='#241008', h='cabeza', fondo='#ffffff', ab=14):
    pieza(elip((s * x, y, z), (.075 * e, .038 * e, .08 * e), h, rot=(0, 0, s * ab)), fondo, .6, res=.008, tris=170); pieza(elip((s * (x - .012 * e), y - .03 * e, z - .004), (.038 * e, .018 * e, .056 * e), h, rot=(0, 0, s * ab)), iris, .6, res=.006, tris=90); pieza(elip((s * (x - .012 * e) + .014 * e, y - .05 * e, z + .022 * e), .013 * e, h), '#ffffff', .22, res=.005, tris=40)
def ceja(s, x, y, z, e, col, h='cabeza', cae=.05): pieza(caps((s * (x - .07 * e), y - .01, z - cae * e), (s * (x + .08 * e), y + .01, z + .02 * e), .027 * e, .014 * e, h), col, res=.008, tris=110)
