"""Adornos de Navidad de la base (del 8 de diciembre al 6 de enero). python navidad.py salida.png [escala] → img/arte/navidad.webp (640 × 320 u.: el árbol en 160,160; regalos en celdas de 110 desde 320,0; corona en 375,265 y campanas en 485,265)"""
import bichos; bichos.U = 1
from bichos import *
import camping
oro = lambda: gold()
def arbol():
    camping.pino(0, 0, 124, 77, ('#174a2c', '#1f5c36', '#113a22', '#5fa552')); R = 124; seed(5)
    alt = lambda k, t: k*21+14-30*t*t
    for k in range(0, 8):   # guirnalda dorada: una vuelta caída por piso, y bolas en la punta de las ramas
        r = R*(1-k/9.4)*.8; n = max(5, 13-k); z = alt(k, .8)+17; o = k*.55
        pts = [(math.cos(a)*(r-5*abs(math.sin((a-o)*n/2))), math.sin(a)*(r-5*abs(math.sin((a-o)*n/2))), z+3*abs(math.cos((a-o)*n/2))) for a in np.linspace(0, TAU, 90)]
        T(pts, 2.1, '#e8b23c', oro(), n=90)
        for i in range(n):
            a = o+i*TAU/n; c = ['#d42436', '#f0c04a', '#2f6fd8', '#d42436', '#8fa9c9'][(i*2+k*3) % 5]; s = 8-.4*k; q = r*1.06
            E(math.cos(a)*q, math.sin(a)*q, z+4, s, s, s, c, oro() if c in ('#f0c04a', '#8fa9c9') else gloss(), n=26); E(math.cos(a)*q, math.sin(a)*q, z+4+s*.92, 2, 2, 2, '#d8a83a' if c != '#8fa9c9' else '#a9bdd6', oro(), n=10)
    zt = 9*21+16; [B(oro(), True).add(tr(cyl(4, 14, 14, 1), 0, 0, zt-12), '#c8932c')]
    P5 = [(math.cos(-math.pi/2+i*TAU/10)*(27 if i % 2 == 0 else 11.5), math.sin(-math.pi/2+i*TAU/10)*(27 if i % 2 == 0 else 11.5)) for i in range(10)]; V = [(x, y, zt) for x, y in P5]+[(0, 0, zt+13), (0, 0, zt-6)]
    F = [[i, (i+1) % 10, 10] for i in range(10)]+[[(i+1) % 10, i, 11] for i in range(10)]; B(glow(.55)).add((np.array(V, float), F), '#ffd35a'); B(oro()).add((np.array([(x*1.1, y*1.1, z-1.5) for x, y, z in V], float), F), '#f2b63a')
def regalo(w, d, h, c, l, rot):
    def f():
        B(gloss()).add(tr(cbox(w, d, h, 1.6), 0, 0, 0), c); B(gloss()).add(tr(cbox(w+2.4, d+2.4, h*.26, 1.4), 0, 0, h*.8), mix(c, '#ffffff', .1))
        for q, (a, b) in enumerate(((w+3.4, 9), (9, d+3.4))): B(cloth()).add(tr(cbox(a, b, h*1.075+q*.5, 1), 0, 0, 0), l)
        z = h*1.09
        for s in (-1, 1):
            for v in (-1, 1): T([(0, 0, z+3), (s*8, v*3.4, z+8.5), (s*16, v*7, z+9), (s*19, v*1.5, z+6), (s*11, 0, z+4.5), (0, 0, z+3)], 2.5, l, cloth(), n=22)
            T([(0, 0, z+2), (s*9, 9, z+2.4), (s*12, 17, z+.8)], 2.2, l, cloth(), 1.6, 10)
        E(0, 0, z+4, 4.6, 4.6, 3.6, l, cloth(), n=18)
        for i in range(int(w*d/190)): x, y = RNG.uniform(-w*.42, w*.42), RNG.uniform(-d*.42, d*.42); E(x, y, h*1.065, 1.6, 1.6, .8, mix(l, '#ffffff', .35), gloss(), n=9)
    grupo(f, 0, 0, 0, rot)
def corona():
    seed(9); n = 230
    for i in range(n):
        a = i*TAU/n; r = 34+RNG.uniform(-7, 7); q = a+RNG.choice((-1, 1))*RNG.uniform(.5, 1.5); l = RNG.uniform(10, 16); x, y = math.cos(a)*r, math.sin(a)*r; T([(x, y, 6+RNG.uniform(0, 6)), (x+math.cos(q)*l*.6, y+math.sin(q)*l*.6, 13), (x+math.cos(q)*l, y+math.sin(q)*l, 8)], 1.9, jit(RNG.choice(['#1f5c36', '#2c7443', '#174a2c', '#4b9350']), .1), leaf(), .5, 6)
    for i in range(9): a = i*TAU/9+.2; E(math.cos(a)*34, math.sin(a)*34, 15, 4.6, 4.6, 4.6, ['#d42436', '#f0c04a', '#d42436'][i % 3], gloss(), n=18)
    for s in (-1, 1): T([(0, 34, 17), (s*9, 27, 22), (s*19, 30, 21), (s*17, 39, 18), (s*7, 37, 17), (0, 34, 17)], 3.4, '#d42436', cloth(), n=20); T([(0, 35, 16), (s*7, 45, 15), (s*11, 56, 9)], 3, '#b81c2e', cloth(), 2.4, 10)
    E(0, 34, 19, 5.4, 5.4, 4.4, '#e23044', cloth(), n=18)
def campanas():
    for s in (-1, 1): grupo(lambda s=s: (B(oro(), True).add(tr(lathe([(22, 0), (20.5, 5), (15, 14), (13, 24), (9, 31), (.3, 34)], 36), 0, 0, 6, tilt=('X', -1.05)), '#f0be4a'), E(0, 13, 13, 5, 5, 5, '#c8902c', oro(), n=18)), s*17, 6, 0, -s*.5)
    for s in (-1, 1): T([(0, -14, 24), (s*12, -22, 30), (s*26, -20, 28), (s*24, -10, 25), (s*10, -12, 24), (0, -14, 24)], 3.6, '#d42436', cloth(), n=20)
    E(0, -14, 27, 6, 6, 5, '#e23044', cloth(), n=18)
if __name__ == '__main__':
    esc = float(sys.argv[2]) if len(sys.argv) > 2 else 1.6; start(sun=3.5, elev=50, az=-128, warm=(1, .93, .82), sky=(.55, .64, .9), skyk=.6, soft=4)
    grupo(arbol, 160, 160); RG = [(58, 50, 40, '#9c0f1e', '#f0dca8', .3), (46, 46, 52, '#123a8c', '#e8a820', -.25), (70, 40, 26, '#0f5a2c', '#c81828', .12), (40, 40, 34, '#e6dcc4', '#b01424', .6)]
    for i, q in enumerate(RG): seed(30+i); grupo(lambda q=q: regalo(*q), 375+(i % 2)*110, 55+(i//2)*110)
    grupo(corona, 375, 262, 0, 0, .84); grupo(campanas, 485, 266); shoot(sys.argv[1], 0, 0, 640, 320, esc, int(sys.argv[3]) if len(sys.argv) > 3 else 40, alpha=True, expo=.02, look='Medium High Contrast')
