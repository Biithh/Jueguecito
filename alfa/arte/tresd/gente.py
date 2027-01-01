# Piezas comunes de los personajes humanos: cabeza con cara, piernas, brazos y manos. Cada uno las combina con las suyas.
from taller import *
def cabeza(piel, r=(.295, .28, .285), c=(0, .01, 1.165), ment=.09):
    osc = mezcla(hx(piel)[None], '#b04a3a', np.array([.3]))[0]
    pieza(une(.05, elip(c, r), elip((0, -.1, .99), (.17, .14, ment))), lambda p, n: mezcla(mezcla(osc, piel, (p[:, 2] - .9) / .16), '#ff8a70', np.exp(-(((np.abs(p[:, 0]) - .165) / .06) ** 2 + ((p[:, 2] - 1.085) / .04) ** 2)) * (p[:, 1] < 0) * .5), tris=900)
    dos(lambda s, b: pieza(elip((s * .295, .02, 1.15), (.045, .06, .075)), piel, tris=120))
def ojos(iris='#3a2414', ceja='#5a2c10', y=-.262, z=1.19, x=.108, ang=10, tam=1.0, parp=None):
    def f(s, b):
        pieza(elip((s * x, y, z), (.066 * tam, .034, .085 * tam), rot=(0, 0, s * 15)), '#ffffff', .75, res=.008, tris=170); pieza(elip((s * (x - .01), y - .026, z - .004), (.042 * tam, .016, .06 * tam), rot=(0, 0, s * 15)), degr('#0c0610', iris, z + .03, z - .05), .75, res=.006, tris=110)
        pieza(elip((s * x + .012, y - .041, z + .03), .015 * tam), '#ffffff', .75, res=.004, tris=40)
        if parp: pieza(corta(elip((s * x, y + .004, z), (.074 * tam, .04, .093 * tam), rot=(0, 0, s * 15)), medio((0, 0, -1), -(z + parp))), ceja if isinstance(parp, bool) else PARP, .75, res=.007, tris=110)
        if ceja: pieza(caps((s * (x - .062), y - .022, z + .1 - ang * .0022), (s * (x + .07), y + .022, z + .1 + ang * .0022), .024, .014), ceja, tris=90)
    dos(f)
PARP = '#d08a6a'
def nariz(piel, z=1.1, r=.034): pieza(elip((0, -.298, z), (r, r * .9, r * .8)), mezcla(hx(piel)[None], '#ff7a5c', np.array([.35])).__getitem__(0).tolist() and (lambda p, n, c=mezcla(hx(piel)[None], '#ff7a5c', np.array([.35]))[0]: np.tile(c, (len(p), 1))), .75, res=.007, tris=90)
def boca(P, col='#7a2420', g=.011): pieza(curva(P, [g * .5] + [g] * (len(P) - 2) + [g * .5], 'head', n=3), col, .75, res=.006, tris=130)
def sonrisa(z=1.03, a=.08, k=.03, lado=0, col='#7a2420'): boca([(-a, -.262, z + k - lado), (-a * .4, -.283, z + .004), (a * .4, -.283, z + .004), (a, -.262, z + k + lado)], col)
def piernas(pant, pa2, bota, bo2, an=.1, x=.115, suela='#1c1420'):
    def f(s, b):
        pieza(une(.05, caps((s * .1, 0, .39), (s * x, 0, .22), an, an * .92, 'upperleg.' + b), caps((s * x, 0, .22), (s * x, 0, .14), an * .92, an * .8, 'lowerleg.' + b)), degr(pa2, pant, .12, .38), tris=320)
        pieza(une(.03, cil((s * x, .01, .05), (s * x, .005, .2), .092, .1, .02, 'lowerleg.' + b), elip((s * (x + .005), -.06, .07), (.1, .145, .075), 'foot.' + b), elip((s * (x + .01), -.15, .07), (.088, .08, .062), 'toes.' + b)), degr(bo2, bota, .0, .2), tris=420)
        pieza(une(.01, corta(elip((s * (x + .005), -.07, .03), (.112, .172, .05), 'foot.' + b), medio((0, 0, 1), .034))), suela, tris=160)
    dos(f)
def brazos(manga, ma2, ante, mano, gr=.078, larga=True, mg=1.0, puno=None):
    def f(s, b):
        pieza(une(.04, caps((s * .17, 0, .775), (s * .34, 0, .77), gr * 1.1, gr, 'upperarm.' + b), *([caps((s * .34, 0, .77), (s * .5, 0, .765), gr, gr * 1.05, 'lowerarm.' + b)] if larga else [])), lambda p, n: mezcla(ma2, manga, .55 + n[:, 2] * .6), tris=360)
        if not larga: pieza(caps((s * .34, 0, .77), (s * .52, 0, .765), .058, .062, 'lowerarm.' + b), ante, tris=200)
        if puno: pieza(cil((s * .47, 0, .765), (s * .545, 0, .765), gr * 1.25, gr * 1.35, .018, 'lowerarm.' + b), puno, tris=200)
        m = [caps((s * .6, y * mg, .78), (s * .695, y * mg, .71), .046 * mg, .038 * mg, 'hand.' + b) for y in (-.068, 0, .068)] + [caps((s * .575, -.075 * mg, .745), (s * .65, -.115 * mg, .69), .04 * mg, .034 * mg, 'hand.' + b)]
        pieza(une(.025, elip((s * .6, 0, .755), (.096 * mg, .108 * mg, .08 * mg), 'hand.' + b), *m), mano if not isinstance(mano, str) else (lambda p, n: mezcla(mezcla(hx(mano)[None], '#40202a', np.array([.3]))[0], mano, .6 + n[:, 2] * .6)), tris=460)
    dos(f)
def tronco(col, co2, pecho=(.2, .155, .165), cin=(.155, .13, .14)): pieza(une(.06, elip((0, 0, .7), pecho, 'chest'), elip((0, 0, .54), cin, 'spine'), elip((0, 0, .43), (cin[0] * .98, cin[1], .08), 'hips')), degr(co2, col, .42, .8), tris=620)
def cinto(col, heb='#ffc23a', z=.465, R=.15): pieza(toro((0, 0, z), R, .036, 'hips', ap=(1.08, .95, 1.1)), col, tris=240); pieza(caja((0, -.17, z), (.05, .022, .04), .012, 'hips'), heb, .6, res=.008, tris=90)
