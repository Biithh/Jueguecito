"""El Gólem que lleva el jugador, por piezas y mirando a la derecha: 0 cuerpo con la espalda y los hombros, 1 cabeza, 2 puño. Celdas de 4 radios. Diseño propio.
python coloso.py salida.png [muestras] → img/arte/fx-golem.webp (js/73-golem.js)"""
from bichos import *
G = ['#8b857c', '#746e67', '#a09a90', '#66625e']; TQ = '#2fe0c8'
def peña(x, y, z, r, sq=.8, ro=.2, c=None, rot=0, m=None): B(m or roca()).add(tr(rock(r*U, sq, ro), x*U, y*U, z*U, rot=rot), pick(G, .05) if c is None else c)
def musgo(x, y, z, r, n=30):
    for _ in range(n):
        a, d = RNG.uniform(0, TAU), math.sqrt(RNG.random())*r; E(x+math.cos(a)*d, y+math.sin(a)*d, z+.08*(1-d/r), RNG.uniform(.05, .095), RNG.uniform(.05, .09), .05, pick(['#4f7d2c', '#6f9f3c', '#3f6722', '#89b94c'], .06), pelo_(), n=8)
def aguja(x, y, z, L, r, a, inc): B(mat('cristalq', .08, noise=.1, nscale=3, coat=1)).add(tr(lathe([(r*U, 0), (r*1.1*U, L*.62*U), (.01*U, L*U)], 6), x*U, y*U, z*U, rot=a+math.pi/2, tilt=('X', inc)), pick(['#29c9b6', '#58e6d2', '#1ba596'], .05))
def cuerpo():
    E(-.2, 0, .46, .66, .9, .3, '#17a893', glow(.9))   # lo que arde por dentro y asoma en las juntas
    for x, y, z, r in ((-.72, 0, .62, .46), (-.56, -.5, .64, .44), (-.56, .5, .64, .44), (-.12, -.42, .74, .44), (-.12, .42, .74, .44), (.32, -.34, .58, .4), (.32, .34, .58, .4), (.42, 0, .56, .4), (-.2, 0, .8, .5)): peña(x, y, z, r, rot=RNG.uniform(0, 6))
    for d in (-1, 1): peña(-.1, d*1.0, .78, .5, .86, rot=d*.6); peña(-.3, d*1.2, .62, .28, .8, rot=d); peña(.2, d*1.16, .6, .26, .8, rot=d*2); musgo(-.2, d*1.02, 1.16, .2, 18)
    for x, y, L, r, a, i in ((-.82, -.22, .62, .12, math.pi+.3, .95), (-.8, .24, .5, .10, math.pi-.35, 1.0), (-.95, .02, .42, .09, math.pi, 1.15), (-.62, .5, .36, .08, 2.3, .8), (-.6, -.52, .34, .08, -2.3, .8)): aguja(x, y, .86, L, r, a, i)
def cabeza():
    E(0, 0, .74, .5, .5, .3, '#17a893', glow(.9)); peña(.12, -.3, .84, .36, .8, .16, '#8a847b', 5); peña(.12, .3, .84, .36, .8, .16, '#827c74', 6)
    peña(-.3, -.27, .92, .46, .8, .16, '#938d84', .4); peña(-.3, .27, .92, .46, .8, .16, '#857f77', 2.1); peña(.16, 0, .98, .46, .74, .14, '#a19b91', 1.1); peña(-.02, -.46, .8, .32, .8, .2, '#7d776f', 3); peña(-.02, .46, .8, .32, .8, .2, '#78726b', 4)
    PZ([(.46, -.5), (.74, -.42), (.86, -.2), (.88, .2), (.74, .42), (.46, .5)], .62, .84, '#2a2624', roca(), .04)   # hueco de la cara
    for d in (-1, 1): E(.72, d*.22, .9, .085, .13, .07, '#c8fff4', glow(6), rot=-d*.25)
    PZ([(.34, -.56), (.6, -.5), (.66, -.12), (.6, 0), (.66, .12), (.6, .5), (.34, .56), (.26, 0)], 1.0, 1.24, '#aaa49a', roca(), .06)   # ceño tallado de una pieza
    PZ([(.78, -.36), (.98, -.3), (1.06, 0), (.98, .3), (.78, .36), (.84, 0)], .5, .8, '#8f897f', roca(), .06)   # mandíbula
    T([(-.62, -.02, 1.2), (-.34, .05, 1.31), (-.16, -.08, 1.35), (.1, .03, 1.36)], .034, TQ, glow(4), n=7); T([(-.16, -.08, 1.35), (-.2, -.3, 1.27), (-.36, -.42, 1.18)], .026, TQ, glow(4), n=7); T([(-.34, .05, 1.31), (-.4, .3, 1.24)], .024, TQ, glow(4), n=7)
    musgo(-.5, -.38, 1.2, .2, 26); musgo(-.46, .46, 1.14, .15, 18)
def puno():
    E(0, 0, .46, .3, .3, .2, '#17a893', glow(.9)); peña(.12, .05, .58, .34, .8, .16, '#7d776f', 2); peña(-.1, 0, .6, .42, .84, .16, '#8b857c', .6)
    for y, r in ((-.28, .2), (-.09, .22), (.11, .22), (.29, .19)): peña(.3, y, .6, r, .9, .16, pick(['#a09a90', '#948e84'], .04), rot=y*9)
    peña(.02, .38, .56, .2, .8, .2, '#7d776f', 1); T([(-.3, -.1, .92), (-.12, .04, 1.0), (.04, -.08, .98)], .026, TQ, glow(4), n=7)
if __name__ == '__main__':
    out = sys.argv[1]; sp = int(sys.argv[2]) if len(sys.argv) > 2 else 40; L = 4*U; start(sun=3.6, elev=46, az=-128, warm=(1, .93, .82), sky=(.5, .62, .9), skyk=.5, soft=3)
    for i, f in enumerate((cuerpo, cabeza, puno)): seed(601+i); grupo(f, L*(i+.5), L*.5)
    shoot(out, 0, 0, L*3, L, 256/L, sp, alpha=True, expo=-.5, look='High Contrast')
