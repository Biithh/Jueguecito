"""Lindes: la franja que cierra por fuera los mapas abiertos, para que se vea dónde acaban. python lindes.py salida.png selva|pinar|arrecife|cubos → img/arte/linde-<nombre>.webp
Baldosa de 800 × 150 que se repite a lo largo de cada borde del mundo: y = 0 es el borde; de -90 a 0 queda fuera del mapa y de 0 a 60 asoma por dentro. La luz cae casi a plomo porque el juego la gira para los cuatro lados."""
import sys; ARG = sys.argv[:]; sys.argv = sys.argv[:1]
from kit import *
W, MG = 800, 130
def rep(n, i, fn, x):   # el mismo objeto (mismo azar) a los dos lados de la costura
    for d in (-W, 0, W):
        if -MG < x+d < W+MG: seed(n*1000+i); fn(x+d)
def fila(n, cuantos, fn, sep=.25):
    seed(n); P = [(i+.5+RNG.uniform(-sep, sep))*W/cuantos for i in range(cuantos)]
    for i, x in enumerate(P): rep(n, i, fn, x)
def suelo(y1, col, m=None, amp=9):   # fondo macizo con el canto ondulado, que casa en la costura
    xs = np.arange(-MG, W+MG+1, 8.); ys = y1+amp*np.sin(xs*TAU/W*5)+amp*.6*np.sin(xs*TAU/W*11+1)+amp*.4*np.sin(xs*TAU/W*23+2); slab(Polygon([(-MG, -140), *zip(xs, ys), (W+MG, -140)]), -12, 2, col, m or soil(), b=2)
def selva():
    import jurasico as J; matas = J.matas; J.gz = lambda x, y: 0.; suelo(40, '#1f4426', leaf(), 5)
    fila(1, 9, lambda x: J.fronda(x, RNG.uniform(-74, -50), 46, RNG.uniform(62, 78), [(10, 1, .22), (7, .66, .42)], '#1d5230', '#58a046', .2, 40, 13, 5))
    fila(2, 11, lambda x: bush(x, RNG.uniform(-34, -16), RNG.uniform(30, 40), 0, leafs=7, dens=.06, flowers=(['#ff7a4a', '#ffb03c'], .05) if RNG.random() < .4 else None))
    fila(3, 13, lambda x: J.fronda(x, RNG.uniform(4, 20), 8, RNG.uniform(30, 40), [(9, 1, .22), (6, .62, .4)], pick(['#1f5a30', '#2a6a34']), pick(['#5fae4a', '#7cc452']), .2, 40, 11, 5))
    fila(5, 26, lambda x: matas(x+NR.normal(0, 9, 5), 34+NR.normal(0, 6, 5), 17, ['#24603a', '#3f8f42', '#6fb84e'], k=10, alto=1.1))
    fila(4, 7, lambda x: J.hojota(x, RNG.uniform(16, 32), RNG.uniform(22, 30)))
def pinar():
    import camping as Cp; matas = Cp.matas; H = [('#143d26', '#1a4a2c', '#103322', '#5f9a48'), ('#174333', '#1d523c', '#123629', '#62a077'), ('#26501f', '#305f28', '#1e431c', '#93b84e')]; suelo(40, '#1c3d22', leaf(), 5)
    def p(x, y0, y1, r0, r1): s = RNG.randint(1, 9999); y = RNG.uniform(y0, y1); r = RNG.uniform(r0, r1); h = H[RNG.choice((0, 0, 1, 1, 2))]; grupo(lambda: Cp.pino(0, 0, r, s, h), x, y)
    fila(1, 8, lambda x: p(x, -70, -52, 58, 70)); fila(2, 9, lambda x: p(x, -24, -6, 44, 54)); fila(3, 12, lambda x: bush(x, RNG.uniform(12, 26), RNG.uniform(15, 23), 0, leafs=5.5, dens=.08, flowers=(RNG.choice([['#d8433f', '#ff8a7a'], ['#fff', '#ffe08a']]), .08) if RNG.random() < .5 else None))
    fila(5, 30, lambda x: matas(x+NR.normal(0, 9, 6), 34+NR.normal(0, 6, 6), 13, ['#2f6a34', '#4f8f42', '#6aa54c'], k=10, alto=1.1))
    fila(4, 7, lambda x: B(stone()).add(tr(rock(RNG.uniform(12, 20), .75), x, RNG.uniform(22, 34), 3), pick(['#7f8a92', '#6a757c', '#96a1a8'])))
def arrecife():
    suelo(40, '#2f6c78', stone(), 5); P = ['#6f8388', '#81969a', '#5f7378', '#93a5a6']
    def roca(x, y0, y1, r0, r1): r = RNG.uniform(r0, r1); y = RNG.uniform(y0, y1); B(stone()).add(tr(rock(r, .8, .3), x, y, r*.15, rot=RNG.uniform(0, 6)), pick(P)); [B(stone()).add(tr(rock(r*RNG.uniform(.3, .5), .8, .3), x+math.cos(a)*r*.8, y+math.sin(a)*r*.8, r*.1, rot=a), pick(P)) for a in (RNG.uniform(0, 6), RNG.uniform(0, 6))]
    fila(1, 13, lambda x: roca(x, -82, -62, 32, 44)); fila(2, 15, lambda x: roca(x, -42, -22, 25, 36)); fila(3, 17, lambda x: roca(x, 2, 24, 13, 24)); fila(5, 30, lambda x: roca(x, 32, 40, 5, 11))
    def ramas(x):   # coral en abanico
        y = RNG.uniform(-46, 20); c = pick(['#e8748c', '#e8965c', '#b07fe0', '#e0bc62']); g = RNG.randint(1, 3)
        for q in range(g):
            u, v = x+q*17+RNG.uniform(-4, 4), y+RNG.uniform(-8, 8)
            for i in range(9): a = i*TAU/9+RNG.uniform(-.2, .2); L = RNG.uniform(9, 15); B(gloss(), True).add(tube(cur([(u, v, 26), (u+math.cos(a)*L*.6, v+math.sin(a)*L*.6, 40), (u+math.cos(a+.3)*L, v+math.sin(a+.3)*L, 43)]), 2.7, 8, 1.4), c)
    fila(4, 8, ramas)
def cubos():   # farallón de bloques de 40, más alto hacia fuera, con hierba asomando por los cantos
    import cubos as Q; n = 20; seed(5); A = [[b+20*RNG.randint(0, 2) for _ in range(n)] for b in (170, 110, 40)]; hay = [True]*n
    for f in range(3):
        for i in range(-3, n+3):
            j = i % n
            if f == 2 and not hay[j]: continue
            seed(6000+f*100+j); p = RNG.choice(('roca', 'roca', 'roca2', 'roca')) if RNG.random() < .86 else 'tierra'; Q.bloque(i*40+20, -80+f*40+20, 0, 40, 40, A[f][j], p, 'hierba' if p == 'tierra' else p, t=5, franja='hierba' if p == 'tierra' else None)
if __name__ == '__main__':
    out, k = ARG[1:3]; start(sun=2.6, elev=80, az=-90, warm=(1, .94, .84), sky=(.6, .74, .95), skyk=.95, soft=14); globals()[k](); shoot(out, 0, -90, W, 60, 1.5, int(ARG[3]) if len(ARG) > 3 else 32, alpha=True)
