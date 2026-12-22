"""Lo que flota alrededor de la base: dirigible, islotes y globo. python aire.py salida.png [escala] → hoja de 1040×780 con transparencia.
Celdas: dirigible (180,390) de 360×780 mirando arriba · islote del molino (570,200) y de la cabaña (850,200) de 340×400 · globo (470,590) · hélice (640,560)."""
import sys
from kit import *
import mapa
mapa.mundo(3200, lambda x, y: 0*x)
def dirigible(x, y):   # proa hacia arriba: globo de gajos crema y coral, costillas de latón, góndola de madera y alerones
    n, m = 48, 60; L = 330; pr = lambda t: 92*(max(0, 1-(2*t-.88)**2/1.26 if t > .44 else 1-((.44-t)/.44)**2.3))**.5
    for g in range(12):
        V, F = [], []; k = 6
        for j in range(m):
            t = j/(m-1); R = max(.4, pr(t))
            for i in range(k+1): a = (g+i/k)*TAU/12; bul = 1+.035*math.sin(i/k*math.pi); V.append((x+math.cos(a)*R*bul, y-L+t*2*L, 150+math.sin(a)*R*.94*bul))
        F = [[j*(k+1)+i, j*(k+1)+i+1, (j+1)*(k+1)+i+1, (j+1)*(k+1)+i][::-1] for j in range(m-1) for i in range(k)]; B(cloth(), True).add((np.array(V), F), ['#fff0d6', '#ef6a4a'][g % 2])
    for t in (.12, .3, .5, .7, .87): R = pr(t)*1.03; B(gold(), True).add(tube([(x+math.cos(a)*R, y-L+t*2*L, 150+math.sin(a)*R*.94) for a in np.linspace(0, TAU, 40)], 2.4, 7), '#e0a83a')
    B(gold(), True).add(tr(tr(lathe([(13, 0), (9, 12), (.5, 26)], 20), 0, 0, 0, tilt=('X', math.pi/2)), x, y-L+6, 150), '#ffd166')
    for q in (-1, 1): P = Polygon([(q*34, 205), (q*118, 262), (q*124, 330), (q*70, 322), (q*20, 312)]).buffer(-3).buffer(3); B(cloth()).add(tr(prism(P, 0, 6, 2), x, y, 148), '#3a78b8'); B(cloth()).add(tr(prism(P.buffer(-14), 5, 7.4, .6), x, y, 148), '#fff0d6')
    B(cloth()).add(tr(prism(Polygon([(-5, 190), (5, 190), (5, 336), (-5, 336)]), 0, 70, 2), x, y, 200), '#3a78b8')
    B(cloth()).add(tr(prism(star(0, 0, 44, 20, 8), 0, 3, 1), x, y-20, 236), '#f0b63a'); B(cloth()).add(tr(prism(star(0, 0, 26, 12, 8), 0, 5, 1), x, y-20, 236), '#3a78b8')
    for q in (-1, 1):   # góndolas de motor a los lados
        B(metal(), True).add(tube([(x+q*70, y+70, 120), (x+q*116, y+76, 112)], 4, 8), '#8a6a3a'); B(metal(), True).add(tr(tr(lathe([(3, 0), (13, 8), (15, 26), (12, 46), (4, 56)], 20), 0, 0, 0, tilt=('X', math.pi/2)), x+q*124, y+102, 112), '#b5793a')
def base(x, y, R, sd, c, sin=None):   # islote: hierba arriba y roca colgando
    seed(sd); g = irreg_(Point(x, y).buffer(R), sd); slab(g.buffer(-4), -60, -10, '#7a6450', soil(), b=8)
    for i in range(46): a = i*TAU/46; d = R*RNG.uniform(.9, 1.06); B(stone()).add(tr(rock(RNG.uniform(11, 23), .9), x+math.cos(a)*d, y+math.sin(a)*d, -26-RNG.uniform(0, 40)), pick(['#94836f', '#8a8694', '#7c86a6']))
    lawn(g.difference(sin) if sin else g, -8, dens=.12, cols=c, base='#4a8234')
    for i in range(12): a, d = RNG.uniform(0, TAU), R*RNG.uniform(.62, .86); bush(x+math.cos(a)*d, y+math.sin(a)*d, RNG.uniform(8, 14), -6, leafs=5, dens=.09, flowers=(['#ff9cc0', '#fff'], .12) if i % 2 else None)
def irreg_(p, sd): return mapa.irreg(p, -10, 12, sd, 40)
def copa_(x, y, r, i): bush(x, y, r, 40, cols=[('#1f5a24', '#37862f', '#5fb53c', '#a9e05c'), ('#8a2f66', '#c9558f', '#f590bd', '#ffe0ee')][i % 2], blobs=crown(r, i+2), leafs=6, dens=.09)
def main():
    out = sys.argv[1]; k = float(sys.argv[2]) if len(sys.argv) > 2 else 1.4; start(sun=3.7, elev=47, az=-128, warm=(1, .87, .7), sky=(.52, .63, .86), skyk=1.05, soft=2.2)
    dirigible(180, 390)
    G = ('#6db246', '#98d45e', '#58a040'); x, y = 560, 200; base(x, y, 128, 5, G)   # islote del molino
    B(stone(), True).add(tr(lathe([(40, -4), (36, 40), (30, 78)], 28), x-14, y-12), '#efe2c8'); coneroof(x-14, y-12, 38, 78, 46, ('#c8553d', '#b84a36', '#d66a4a', '#a84032'), 9, ball_r=4); B(wood()).add(tr(cbox(16, 5, 26, 1.5), x-14, y+27, -4), '#7a4d24'); [B(stone()).add(tr(cyl(9, 4, 9, 1.4), x-12+i*5, y+44+i*17, -7), '#cfc3ab') for i in range(4)]; copa_(x+66, y-46, 34, 1); copa_(x-76, y+58, 28, 0); [crate(x+38+i*22, y+50-i*9, 18, .3*i, -6) for i in range(2)]
    x, y = 860, 200; base(x, y, 116, 9, G, Point(x-6, y+62).buffer(27)); gable(x-46, y-46, x+38, y+14, 34, 32, cols=('#4f74b8', '#4568a8', '#5f84c6', '#3b5a96'), over=8, tile=11, ridge='#2f4a80', walls='#efe2c8'); B(stone()).add(tr(cbox(15, 15, 40, 2), x+18, y-30, 34), '#a35c44'); copa_(x-66, y+56, 32, 0); copa_(x+66, y+46, 38, 0); copa_(x+70, y-46, 26, 1)
    pool(Point(x-6, y+62).buffer(24), -6, water(), 14, 3); [B(stone()).add(tr(rock(6, .7), x-6+math.cos(a)*27, y+62+math.sin(a)*27, -7), pick(['#9a9aa2', '#aaa79f'])) for a in np.linspace(0, TAU, 15)[:-1]]
    x, y, n = 470, 590, 16; pr = [(14, 0), (34, 20), (62, 54), (72, 88), (66, 118), (44, 142), (12, 154), (.5, 155)]
    B(mat('mimbre', .9, noise=.3, nscale=9, bump=.8, bscale=60)).add(tr(cbox(34, 34, 24, 4), x+22, y+66, -50), '#c98f45'); [B(wood(), True).add(tube([(x+22+a*14, y+66+b*14, -28), (x+a*12, y+b*12, 34)], 1.2, 5), '#7a4d24') for a in (-1, 1) for b in (-1, 1)]
    for g in range(n):
        Q = [(r_*math.cos(a), r_*math.sin(a), h) for r_, h in pr for a in np.linspace(g*TAU/n, (g+1)*TAU/n, 5)]; B(cloth(), True).add(tr((np.array(Q), [[i*5+j, i*5+j+1, (i+1)*5+j+1, (i+1)*5+j] for i in range(len(pr)-1) for j in range(4)]), x, y, 30), ['#5a3fa8', '#ffd35c', '#7f5fd0', '#fff3dc'][g % 4])
    x, y = 640, 560
    for i in range(3): a = i*TAU/3; B(wood()).add(tr(tr(cbox(30, 9, 3, 1.4), 19, 0, 0), x, y, 0, rot=a), '#7a4d24')
    B(gold(), True).add(tr(ball(6, 14), x, y, 2), '#ffd166')
    shoot(out, 0, 0, 1040, 780, k, int(sys.argv[3]) if len(sys.argv) > 3 else 40, alpha=True)
main()
