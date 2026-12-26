"""El ser cósmico dorado de Gunter visto desde arriba, por piezas (fx-orga.webp, mira a +x): cuerpo de escamas, cabeza con astas, brazo, antebrazo y mano.
ESC=1.6 python -B orga.py salida.png piezas"""
import sys, os, math, numpy as np
from vehiculos import *
def oro(): return mat('oro_e', .3, .82, noise=.16, nscale=.05, ao=.95, coat=.25)
def hueso(): return mat('hueso', .42, noise=.12, nscale=.06, ao=.95, coat=.3)
def cuerno(): return mat('cuerno', .5, noise=.4, nscale=.08, bump=.3, bscale=.1, ao=.95, coat=.2)
def escama(x, y, z, a, l, w, incl, col):   # placa en punta, abombada y con un nervio
    n = 9; V, F = [], []
    for i in range(n+1):
        u = i/n; h = w*(.62+.5*u) if u < .45 else w*.845*math.sqrt(max(0, 1-((u-.45)/.55)**2)); h = max(h, .15)
        for j in range(9): v = j/4-1; V.append((l*(u-.25), h*v, 3.2*(1-v*v)*(1-.35*u)+1.3*math.exp(-(v*5)**2)-1.2*u*u))
    for i in range(n):
        for j in range(8): a0 = i*9+j; F.append((a0, a0+9, a0+10, a0+1))
    B(oro(), True).add(tr((V, F), x, y, z, a, 1, incl), col)
def cuerpo():
    seed(5); P = ['#f0b41c', '#d9930c', '#ffd24a', '#b87508']
    B(oro(), True).add(tr(ball(50, 40, True), 0, 0, 0), '#8a5606')
    aros = [(56, 6, 22, 30), (50, 16, 20, 29), (43, 29, 18, 27), (36, 37.5, 15, 25), (28.5, 43.5, 12, 22), (21, 48, 9, 19)]   # la altura sigue a la cúpula de debajo
    for k, (r, z, n, l) in enumerate(aros):
        for i in range(n): a = (i+.5*(k % 2))*TAU/n; escama(math.cos(a)*(r-5), math.sin(a)*(r-5), z, a, l, TAU*r/n*.6, 0, P[(i*3+k) % 4] if (i+k) % 3 else P[0])
    B(oro(), True).add(tr(torus(15, 3.6, 40, 12), 0, 0, 53), '#8a5606')
    for i in range(12): a = i*TAU/12; escama(math.cos(a)*13, math.sin(a)*13, 55.5, a, 13, 3.6, 0, '#a8690a' if i % 2 else '#e2a11a')
    for s in (-1, 1): B(oro(), True).add(tr(ball(11, 22), -2, s*46, 30), '#c98a10'); B(oro(), True).add(tr(torus(9, 2, 26, 8), -2, s*46, 37), '#ffe07a')   # hombros
def asta(s):
    c = [(2, s*13, 20), (-12, s*26, 27), (-20, s*44, 31), (-14, s*63, 33), (2, s*78, 34)]; B(cuerno(), True).add(tube(cur(c, 3), 5.6, 14, r1=1.6), '#4a2c14')
    for (x, y, z, a, l) in ((-17, 33, 29, 2.5, 20), (-19, 50, 32, 2.95, 24), (-12, 65, 33, 2.0, 18), (-19, 46, 32, .3, 22), (-9, 68, 33, .25, 20)):
        an = s*a; B(oro(), True).add(tube(cur([(x, s*y, z), (x+math.cos(an)*l*.55, s*y+math.sin(an)*l*.55, z+4), (x+math.cos(an+s*.35)*l, s*y+math.sin(an+s*.35)*l, z+4)], 3), 3.8, 11, r1=.7), '#5e3a1c'); B(hueso(), True).add(tr(ball(2.1, 12), x+math.cos(an+s*.35)*l*.94, s*y+math.sin(an+s*.35)*l*.94, z+4.4), '#e9d9b4')
def cabeza():
    seed(7); V = []; n, m = 34, 44
    for i in range(n+1):   # máscara: ancha por detrás y apuntada hacia delante
        t = math.pi*i/n; u = (1-math.cos(t))/2; h = 21*math.sin(t)**.72*(1.0 if u < .42 else 1-.62*((u-.42)/.58)**1.5)
        for j in range(m): a = j*TAU/m; V.append((-17+52*u, math.cos(a)*h, 14+math.sin(a)*h*.72))
    B(hueso(), True).add((V, [(i*m+j, i*m+(j+1) % m, (i+1)*m+(j+1) % m, (i+1)*m+j) for i in range(n) for j in range(m)]), '#f4f0e4')
    for (x, y, rx, ry, a) in ((7, -9.6, 7.6, 5.6, .5), (7, 9.6, 7.6, 5.6, -.5), (22, 0, 5.4, 4, 0)):   # cuencas con ojo de vidrio y un brillo verde dentro
        z = 27.6 if y else 24.4
        def el(kx, ky, dz, r=1): V2, F2 = ball(r, 22); return ([(p[0]*kx*math.cos(a)-p[1]*ky*math.sin(a)+x, p[0]*kx*math.sin(a)+p[1]*ky*math.cos(a)+y, p[2]*4+z+dz) for p in V2], F2)
        B(hueso(), True).add(el(rx+1.9, ry+1.9, -1.6), '#cfc7b2'); B(gloss(), True).add(el(rx, ry, 0), '#06090c')
        B(mat('iris', .3, emit=1.7, noise=0), True).add(tr(ball(1.9, 14), x+2.2, y*1.02, z+2.6), '#35e08a'); B(mat('chispa', .3, emit=2.6, noise=0), True).add(tr(ball(1.0, 10), x-2.4, y-1.6, z+3.4), '#ffffff')
    B(hueso(), True).add(tube([(-8, 0, 28), (-13, 0, 35), (-20, 0, 39)], 4.6, 14, r1=.4), '#fffdf4')
    for i in range(3): B(hueso(), True).add(tube(cur([(-4-i*4, -8+i, 29), (-3-i*4.4, 0, 30.4), (-4-i*4, 8-i, 29)], 3), .7, 6), '#b3a98f')
    for s in (-1, 1): asta(s); B(oro(), True).add(tr(torus(5.6, 1.9, 22, 8), 1, s*13, 20), '#ffd24a')
def brazo(l, r0, r1, col):
    B(oro(), True).add(tube([(0, 0, 14), (l*.5, 0, 15), (l, 0, 14)], r0, 24, r1=r1), col)
    for i in range(1, 6): q = i/6; r = r0+(r1-r0)*q; B(oro(), True).add(tr(torus(r*.98, 1.5, 24, 8), 0, 0, 0), '#ffe07a') if False else B(oro(), True).add(tube([(l*q-1.4, 0, 14.4), (l*q+1.4, 0, 14.4)], r*1.14, 24), '#ffd766' if i % 2 else '#8a5606')
    B(oro(), True).add(tr(ball(r0*1.34, 24), 0, 0, 14), '#b87508'); B(oro(), True).add(tr(ball(r0*.62, 18), 0, 0, 14+r0*.98), '#ffe07a')
def mano():
    B(oro(), True).add(tr(ball(8.4, 24), 0, 0, 13), '#d9930c'); B(oro(), True).add(tr(ball(4, 16), -1, 0, 20), '#ffe07a')
    for a in (-.72, 0, .72):
        c, s = math.cos(a), math.sin(a); B(oro(), True).add(tube(cur([(c*5, s*5, 14), (c*15, s*17, 17), (c*21, s*19, 14)], 3), 4, 14, r1=2.8), '#e2a11a'); B(hueso(), True).add(tube(cur([(c*20, s*18.6, 14.6), (c*28, s*20, 13), (c*34, s*17.4, 8)], 3), 2.9, 12, r1=.3), '#fff3d0')
def piezas(out):
    grupo(cuerpo, 80, 100); grupo(cabeza, 222, 100); grupo(lambda: brazo(64, 7.6, 6, '#d9930c'), 306, 40); grupo(lambda: brazo(64, 6.2, 4.4, '#e2a11a'), 306, 96); grupo(mano, 316, 156)
    shoot(out, 0, 0, 400, 200, float(os.environ.get('ESC', 1.6)), int(os.environ.get('MU', 24)), alpha=True, expo=.15)
if __name__ == '__main__': correr('orga', [], {'piezas': piezas})
