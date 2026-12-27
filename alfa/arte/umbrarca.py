"""El Maestro de las Sombras por piezas, mirando a la derecha. Celdas de 4 radios. Diseño propio.
0 tronco con jirones, 1 cabeza con corona de humo, 2 brazo en reposo, 3 brazo afilado del ataque, 4 garras que brotan (abiertas), 5 garras cerradas, 6 espectro, 7 espectro que ataca.
python umbrarca.py salida.png [muestras] → img/arte/fx-umbrarca.webp (js/164-umbrarca.js)"""
from bichos import *
def sombra(k=2.6, c='#0c0a14', filo='#b9c2ff'):   # negro opaco con un canto de luz fría muy fino en cada volumen
    n = 'sombra%g%s' % (k, c)
    if n in MATS: return MATS[n]
    m = mat(n, .5, noise=.1, nscale=4, bump=.25, bscale=9, ao=.3, spec=.12); t = m.node_tree; b = next(q for q in t.nodes if q.type == 'BSDF_PRINCIPLED'); w = t.nodes.new('ShaderNodeLayerWeight'); w.inputs['Blend'].default_value = .2
    p = t.nodes.new('ShaderNodeMath'); p.operation = 'POWER'; p.inputs[1].default_value = 2.6; s = t.nodes.new('ShaderNodeMath'); s.operation = 'MULTIPLY'; s.inputs[1].default_value = k; t.links.new(w.outputs['Facing'], p.inputs[0]); t.links.new(p.outputs[0], s.inputs[0])
    b.inputs['Emission Color'].default_value = (*lin(filo), 1); t.links.new(s.outputs[0], b.inputs['Emission Strength']); return m
N = '#040308'; N2 = '#08060e'
def jiron(x, y, z, a, L, r, cur_=.3, sube=0, m=None, n=7):   # lengua de sombra que se afila y se curva
    P = [(x+math.cos(a+cur_*t)*L*t, y+math.sin(a+cur_*t)*L*t, z+sube*t-.05*t*t) for t in np.linspace(0, 1, n)]; T(P, r, pick([N, N2], .02), m or sombra(), r1=.01, n=10)
def tronco():
    s = sombra(); E(-.12, 0, .5, .62, .86, .42, N, s); E(-.42, 0, .44, .5, .62, .36, N, s); E(.12, 0, .56, .4, .56, .36, N2, s)
    for d in (-1, 1):
        E(-.02, d*.84, .62, .4, .4, .36, N2, s, rot=d*.2); E(-.3, d*.62, .7, .34, .26, .22, N, s, rot=d*.5)   # hombro y omóplato
        for i in range(3): jiron(-.3-i*.09, d*(.9-i*.12), .5, d*(2.2+i*.24), R(.3, .5), R(.09, .14), d*.7)
    for i in range(7): a = math.pi+(i-3)*.26; jiron(-.62+abs(i-3)*.07, (3-i)*.19, .42, a, R(.45, .8)*(1 if i % 2 else .7), R(.15, .2), R(-.5, .5), R(-.1, .12))
    for i in range(6): d = 1 if i % 2 else -1; T([(-.55+i*.12, d*.1, .84), (-.5+i*.12, d*.35, .88), (-.4+i*.12, d*.62, .82)], .05, N2, s, r1=.02)   # músculos del lomo
def cabeza():
    s = sombra(); E(0, 0, .8, .56, .52, .42, N, s); E(.3, 0, .74, .36, .4, .32, N2, s); E(.5, 0, .64, .2, .24, .2, N, s)
    for i, (a, L, w, c) in enumerate([(-2.5, .62, .17, 1.1), (-2.0, .4, .14, -1.2), (2.55, .55, .16, -1.3), (2.05, .42, .15, 1.0), (3.05, .74, .19, .9), (-1.5, .3, .11, .9), (1.55, .32, .11, -.8), (-2.85, .5, .14, -1.4)]):   # corona de humo sólido: pocas lenguas gordas, cada una con su rizo
        jiron(-.08+math.cos(a)*.26, math.sin(a)*.32, .96+.05*(i % 3), a, L, w, c, .16, n=10)
    for i in range(4): a = math.pi+(i-1.5)*.7; jiron(-.02+math.cos(a)*.08, math.sin(a)*.14, 1.16, a, R(.3, .46), .12, (-1)**i*1.2, .16, n=10)
    for d in (-1, 1): E(.4, d*.21, 1.12, .2, .1, .05, '#ffffff', glow(9), rot=d*.5); T([(.16, d*.34, 1.12), (.36, d*.34, 1.2), (.6, d*.13, 1.12)], .06, N, s, r1=.03)   # ojos y ceño
def dedos(x, y, z, a, L, ab, n=4, cierre=.5, r=.1, m=None):
    for i in range(n): q = a+(i-(n-1)/2)*ab; k = L*(1-.12*abs(i-(n-1)/2)); o = (i-(n-1)/2)*r*.95; ox, oy = -math.sin(a)*o, math.cos(a)*o; T([(x+ox, y+oy, z), (x+ox+math.cos(q)*k*.45, y+oy+math.sin(q)*k*.45, z+.1), (x+ox+math.cos(q-(i-(n-1)/2)*cierre*.4)*k*.8, y+oy+math.sin(q-(i-(n-1)/2)*cierre*.4)*k*.8, z+.05), (x+ox+math.cos(q-(i-(n-1)/2)*cierre*.7)*k*1.1, y+oy+math.sin(q-(i-(n-1)/2)*cierre*.7)*k*1.1, z-.1)], r, N2, m or sombra(), r1=.008, n=9)
def brazo():   # nace en -1.5 y la mano queda hacia 0,3
    s = sombra(); E(-1.5, 0, .6, .24, .24, .24, N, s); T([(-1.5, 0, .6), (-1.05, .1, .58), (-.6, .1, .54), (-.1, 0, .5)], .24, N, s, r1=.12); E(0, 0, .5, .24, .23, .15, N2, s); dedos(.08, 0, .54, 0, .72, .3, 4, .35); T([(-.05, .16, .52), (.1, .42, .5), (.34, .46, .44)], .09, N2, s, r1=.01)
    for i in range(4): jiron(-1.1+i*.3, .16, .5, 1.9+i*.2, R(.2, .4), .07, .5)
def filo():   # el mismo brazo, alargado y afilado
    s = sombra(); E(-1.7, 0, .6, .24, .24, .24, N, s); T([(-1.7, 0, .6), (-1.1, .12, .6), (-.4, .1, .58), (.2, 0, .54)], .24, N, s, r1=.1); E(.18, 0, .54, .24, .2, .14, N2, s); dedos(.2, 0, .56, 0, 1.3, .13, 4, .12, .12)
    for i in range(6): jiron(-1.3+i*.28, .14, .5, 2.3+i*.12, R(.3, .55), .075, .3)
def brota(c):   # garras que salen del suelo alrededor de un rival
    s = sombra(3)
    for i in range(6):
        a = i*TAU/6+.25*(i % 2); u, v = math.cos(a), math.sin(a); g = lambda ra, la, z: (u*ra-v*la, v*ra+u*la, z)
        if c: T([g(1.45, -.1, 0), g(1.38, 0, .7), g(.95, .1, 1.25), g(.42, .1, 1.3), g(.12, .02, .9)], .27, N2, s, r1=.012, n=14)
        else: T([g(1.3, -.1, 0), g(1.42, 0, .6), g(1.5, .12, 1.1), g(1.3, .3, 1.6), g(.95, .42, 1.7)], .25, N2, s, r1=.012, n=14)
        E(*g(1.42, -.06, .3), .3, .3, .42, N, sombra()); T([g(1.42, -.06, .5), g(1.4 if c else 1.46, .02, .75), g(1.1 if c else 1.52, .1, 1.1)], .29, N2, sombra(), r1=.2, n=14)
        for k in (-1, 1): jiron(*g(1.5, k*.12, .06), a+k*.7, .42, .11, .6*k)
def espectro(at):
    s = sombra(1.3, '#1a1630', '#a99cff'); C = '#191530'; E(0, 0, .5, .42, .46, .36, C, s); E(.2, 0, .66, .34, .33, .3, C, s)
    for i in range(7): a = math.pi+(i-3)*.17; jiron(-.2, (3-i)*.09, .42, a, 1.15-.12*abs(i-3)+R(-.1, .1), .15, R(-.35, .35), 0, s)
    for d in (-1, 1):
        E(.38, d*.13, .9, .075, .06, .04, '#ffffff', glow(7))
        if at: T([(0, d*.42, .5), (.45, d*.62, .5), (.95, d*.3, .5)], .12, C, s, r1=.07); dedos(.9, d*.3, .5, -d*.35, .6, .3, 3, .3, .07, s)
        else: T([(0, d*.4, .5), (.2, d*.6, .48), (.48, d*.56, .46)], .11, C, s, r1=.07); dedos(.46, d*.55, .46, -d*.1, .34, .4, 3, .3, .06, s)
def R(a, b): return RNG.uniform(a, b)
if __name__ == '__main__':
    out = sys.argv[1]; sp = int(sys.argv[2]) if len(sys.argv) > 2 else 40; L = 4*U; start(sun=2.6, elev=46, az=-128, warm=(.85, .9, 1), sky=(.45, .5, .8), skyk=.35, soft=3)
    P_ = (tronco, cabeza, brazo, filo, lambda: brota(0), lambda: brota(1), lambda: espectro(0), lambda: espectro(1))
    for i, f in enumerate(P_): seed(701+i); grupo(f, L*(i % 4+.5), L*(i//4+.5))
    shoot(out, 0, 0, L*4, L*2, 320/L, sp, alpha=True, expo=0, look='Medium High Contrast')
