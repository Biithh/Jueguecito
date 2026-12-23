"""Hoja de piezas del Olimpo (img/arte/olimpo-piezas.webp): 4×2 celdas de 260, fondo transparente, todo mirando a la derecha.
0 pegaso (cuerpo) · 1 ala del pegaso (raíz a la izquierda) · 2 sátiro flautista · 3 filósofo · 4-5 copas de olivo plateado · 6 ninfa con ánfora · 7 paloma (dos alas abiertas)
python olimpo_piezas.py salida.png [escala] [muestras]"""
from mundos import *
C_ = 260; cel = lambda i: ((i % 4+.5)*C_, (i//4+.5)*C_); BL = '#f4f1ea'
def pluma(x, y, z, l, w, a, c, m=None): P_ = [(0, -w*.3), (l*.45, -w*.5), (l*.86, -w*.36), (l, 0), (l*.8, w*.4), (l*.4, w*.5), (0, w*.3)]; B(m or cloth()).add(tr(prism(Polygon(P_).buffer(1), 0, 1.6, .5), x, y, z, rot=a), jit(c, .03))
def pegaso():
    el(-8, 0, 40, 46, 19, 18, BL); el(26, 0, 44, 20, 17, 17, BL); el(-40, 0, 42, 20, 19, 17, BL); B(cloth(), True).add(tube(cur([(34, 0, 50), (52, 0, 66), (66, 0, 76)]), 11, 14, 8), BL); el(76, 0, 76, 15, 7.6, 7.5, BL); el(88, 0, 73, 8, 6.2, 5.6, '#e6ddd2'); [el(92, s*3, 75, 1.4, 1, 1, '#6a5a58') for s in (-1, 1)]; [el(75, s*6.6, 80, 2, 1.4, 1.6, '#23283a', gloss()) for s in (-1, 1)]; [B(cloth(), True).add(tr(tr(lathe([(3, 0), (.4, 9)], 8), tilt=('Y', -.5)), 64, s*5, 81), BL) for s in (-1, 1)]
    seed(3)
    for i in range(26): f = i/25; x = 72-f*52; z = 86-f*30; s = RNG.uniform(-1, 1); B(cloth(), True).add(tube(cur([(x, 0, z), (x-7, s*8, z+2), (x-20, s*11, z-5)]), 2.8, 7, .5), pick(['#e8c25a', '#d9a93a', '#f4d98a']))
    for i in range(22): s = RNG.uniform(-1, 1); B(cloth(), True).add(tube(cur([(-56, s*2, 48), (-74, s*6, 44), (-98-RNG.uniform(0, 14), s*13, 30)]), 3.2, 7, .6), pick(['#e8c25a', '#d9a93a', '#f4d98a']))
    for x, s, dx in ((24, -1, 20), (28, 1, 26), (-42, -1, -24), (-38, 1, -20)): B(cloth(), True).add(tube(cur([(x, s*11, 34), (x+dx*.6, s*17, 24), (x+dx*(1.5 if dx > 0 else 1.5), s*16, 14)]), 5.6, 10, 3.6), BL); el(x+dx*1.62, s*16, 13, 5, 4, 4, '#c9a24a', gold())
    B(gold(), True).add(tr(tr(torus(10.6, 1.6, 26, 7), tilt=('Y', -.9)), 45, 0, 61), '#e8b84a')
def ala():   # raíz en (-84, 0), extendida hacia la derecha; el juego la gira y la aplasta para batir
    x0 = -84
    for f, L, w, c, z in ((0, 11, 15, '#dfe6f2', 0), (1, 10, 15, '#eef2f8', 3), (2, 8, 15, '#ffffff', 6)):
        for i in range(L): t = i/(L-1); pluma(x0+t*(108-f*26), 6-f*3, 14+z+i*.12, (86-f*24)*(1-.28*abs(t-.6)), w, 1.45-t*1.12, c)
    B(cloth(), True).add(tube(cur([(x0-6, 6, 22), (x0+44, -10, 27), (x0+112, 0, 23)]), 11, 16, 5), BL)
def paloma():
    el(0, 0, 14, 20, 8, 7, '#ffffff'); el(19, 0, 17, 7, 6, 6, '#ffffff'); B(gloss()).add(tr(tr(lathe([(2, 0), (.3, 7)], 8), tilt=('Y', math.pi/2)), 24, 0, 16), '#f0a04a'); [el(21, s*4.6, 19, 1.3, 1, 1.2, '#2a2030', gloss()) for s in (-1, 1)]; [pluma(-16, q*2.6, 13+q*.5, 24, 9, math.pi+q*.14, '#eef2f8') for q in (-2, -1, 0, 1, 2)]
    for s in (-1, 1):
        for i in range(8): t = i/7; pluma(8-t*4, s*(8+t*30), 17+i*.1, 40-10*abs(t-.4), 10, s*(2.7-t*.9), ['#ffffff', '#eef2f8'][i % 2])
        B(cloth(), True).add(tube(cur([(6, s*5, 18), (12, s*24, 20), (4, s*44, 18)]), 4, 10, 2), '#ffffff')
def olivo(sd): R = 100; seed(sd); bush(0, 0, R, 0, cols=('#3a4f3a', '#6f8a5f', '#a3b98a', '#dbe6c2'), leafs=8.5, dens=.034, squash=.62, blobs=crown(R, sd, 10)); [el(math.cos(a)*d, math.sin(a)*d, 64+RNG.uniform(-6, 8), 3.4, 2.8, 2.8, '#4a3a5a', gloss()) for a, d in ((RNG.uniform(0, TAU), RNG.uniform(20, 78)) for _ in range(26))]
def corona(z=33): [B(gold()).add(tr(tr(prism(Polygon([(0, 0), (4, -1.7), (8, 0), (4, 1.7)]), 0, 1, .2), tilt=('Y', -.4)), 1.4+math.cos(a)*7.4, math.sin(a)*7.6, z, rot=a+1.9), '#f0c24a') for a in np.linspace(.35, TAU-.35, 16)]
def satiro():
    [el(-1, s*5, 6, 6, 5, 8, '#7a4f30') for s in (-1, 1)]; [el(4, s*5.4, 1.8, 5, 3, 2, '#2e1f18') for s in (-1, 1)]; el(-1, 0, 13, 8, 9, 7, '#7a4f30'); el(0, 0, 20, 7, 11, 6, '#dca27a'); ge.cabeza('#dca27a', '#6b3f24', 1); el(6, 0, 27, 4, 5, 4, '#6b3f24'); [B(stone(), True).add(tube(cur([(3, s*5, 36), (0, s*10, 41), (-6, s*11, 41)]), 2, 8, .6), '#e6d8bc') for s in (-1, 1)]; corona(34)
    ge.brazo(-1, [(9, -11, 20), (14, -5, 26)], '#dca27a', '#dca27a'); ge.brazo(1, [(9, 11, 20), (14, 5, 26)], '#dca27a', '#dca27a'); [B(wood(), True).add(tube([(12, i*2-6, 28), (21+(3-abs(i-3))*1.3, i*2-6, 26)], 1.1, 7), '#d9b26a') for i in range(7)]
def filosofo():
    ge.cuerpo('#f4efe2', '#4a78c0', 1.06); B(cloth(), True).add(tube(cur([(-8, -9, 22), (4, -2, 27), (9, 9, 16)]), 4.2, 10, 3.4), '#4a78c0'); ge.cabeza('#e6b48c', '#efeae0', 1); el(7, 0, 25, 6, 6, 5, '#efeae0'); corona(34); ge.brazo(-1, [(9, -12, 17), (16, -7, 19)], '#f4efe2'); ge.brazo(1, [(9, 12, 17), (16, 7, 19)], '#f4efe2'); B(cloth()).add(tr(cbox(11, 17, 1.6, .5), 19, 0, 20), '#f0dfb4'); [B(wood(), True).add(tr(tr(cyl(2.4, 13, 10, .6), 0, 0, 0, tilt=('Y', math.pi/2)), 13, q*9.5, 22), '#b0813f') for q in (-1, 1)]
def ninfa():
    ge.cuerpo('#9fd8c8', '#f2e4b0', .96); ge.cabeza('#efc09a', '#b5552e', 4); seed(4); [flower(1+math.cos(a)*7, math.sin(a)*7.6, 35, 2.8, RNG.choice(['#ff9cc0', '#ffffff', '#ffe066']), '#ffd84a', 5) for a in np.linspace(.5, TAU-.5, 9)]; ge.brazo(-1, [(9, -11, 18), (15, -4, 18)], '#efc09a', '#efc09a'); ge.brazo(1, [(9, 11, 18), (15, 4, 18)], '#efc09a', '#efc09a'); B(stone(), True).add(tr(lathe([(4, 0), (8, 7), (8.6, 12), (5, 18), (4, 20), (5.6, 23), (4, 23), (3.4, 20)], 26), 18, 0, 8), '#c4693c'); B(stone(), True).add(tr(torus(8.7, .8, 28, 6), 18, 0, 20), '#2a1a16')
if __name__ == '__main__':
    a = sys.argv[1:]; k = float(a[1]) if len(a) > 1 else .5; mundo(1100, lambda X, Y: X*0, 600); start(sun=3.4, elev=50, az=-128, warm=(1, .92, .8), sky=(.55, .66, .9), skyk=1.05, soft=2.2)
    for i, (f, s) in enumerate([(pegaso, 1.12), (ala, 1.12), (satiro, 2.5), (filosofo, 2.5), (lambda: olivo(5), 1), (lambda: olivo(8), 1), (ninfa, 2.5), (paloma, 1.7)]): seed(300+i); grupo(f, *cel(i), 0, 0, s)
    shoot(a[0], 0, 0, 1040, 520, k, int(a[2]) if len(a) > 2 else 6, alpha=True)
