"""Lobo espectral a la carrera visto desde arriba, seis posturas de galope (fx-manada.webp: 6 celdas de 234 × 138 px, mira a +x).
ESC=1.5 python -B manada.py salida.png piezas"""
import sys, os, math, numpy as np
from vehiculos import *
def pelo(): return mat('pelo', .8, noise=.35, nscale=.09, ao=.95)
def R(a, b): return RNG.uniform(a, b)
def huso(P, col, n=26, m=None):   # cuerpo por anillos: (x, y, z, medio ancho, medio alto)
    P = np.array(P, float); u = np.linspace(0, 1, len(P)); q = np.linspace(0, 1, 34); c = [np.interp(q, u, P[:, k]) for k in range(5)]
    for k in range(5): c[k] = np.convolve(np.pad(c[k], 2, 'edge'), [.1, .22, .36, .22, .1], 'valid')
    V, F = [], []
    for i in range(34):
        for j in range(n): a = j*TAU/n; V.append((c[0][i], c[1][i]+math.cos(a)*c[3][i], c[2][i]+math.sin(a)*c[4][i]))
    for i in range(33):
        for j in range(n): F.append((i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j))
    F += [tuple(range(n))[::-1], tuple(33*n+j for j in range(n))]; B(m or pelo(), True).add((V, F), col)
def mecha(x, y, z, a, l, w, col, sube=.12): B(pelo(), True).add(tube([(x, y, z), (x+math.cos(a)*l*.5, y+math.sin(a)*l*.5, z+l*sube), (x+math.cos(a)*l, y+math.sin(a)*l, z-l*.1)], w, 6, r1=.2), col)
def lobo(f):
    seed(31); p = f*TAU/6; e = math.cos(p); co = ['#9893d6', '#5f58ae', '#c6c2f4', '#f5f3ff']   # e = 1 estirado, −1 recogido
    k = 1+.12*e; ond = lambda x: 2.2*math.sin(p+x*.05)
    huso([(-34*k, 0, 17, 4, 3), (-29*k, 0, 18, 11, 8), (-17*k, ond(-17), 20+2*e, 13, 10), (-2, ond(0), 21, 12.4, 10), (12*k, 0, 22, 15.6, 12), (22*k, 0, 23, 14.6, 11), (29*k, 0, 24, 9, 8)], co[0])
    hx = 33*k
    huso([(hx-6, 0, 26, 10, 7), (hx+1, 0, 28, 14.5, 8.4), (hx+7, 0, 27.5, 12.6, 7.4), (hx+12, 0, 25, 7.4, 5), (hx+15, 0, 24, 4.4, 3)], co[2]); huso([(hx+5, 0, 27, 3, 6), (hx+10, 0, 27, 6, 6), (hx+16, 0, 25.4, 5.2, 5), (hx+21, 0, 24.6, 4.4, 4.4), (hx+24, 0, 24, 2.6, 3)], co[3]); huso([(hx-7, 0, 31, 3, 3.6), (hx+2, 0, 33, 3.6, 4), (hx+10, 0, 30.6, 2, 3), (hx+15, 0, 28.4, .8, 2)], co[1])
    B(gloss(), True).add(tr(ball(2.6, 14), hx+23.4, 0, 26.2), '#2a2450')
    for s in (-1, 1):
        B(pelo(), True).add(tube([(hx, s*7.6, 32), (hx-5, s*13, 39), (hx-13, s*19.5, 42)], 6.6, 10, r1=.3), co[1]); B(pelo(), True).add(tube([(hx+.6, s*8.6, 36), (hx-9, s*16.4, 45)], 3.4, 8, r1=.3), '#f0c9f4')
        B(mat('ojos', .3, emit=2.4, noise=0), True).add(tr(ball(2.5, 12), hx+7.6, s*6.8, 33), '#fff3a8')
        for (x0, w0, fa, al) in ((17*k, 11, p, 25), (-24*k, 10.4, p+2.5, 27)):   # patas: delanteras y traseras, un poco desfasadas entre lados
            t = math.cos(fa+s*.35); x1 = x0+al*.62*t; x2 = x0+al*(1.12*t+(.12 if x0 > 0 else -.1)); B(pelo(), True).add(tube([(x0, s*w0*.8, 17), (x1, s*(w0+6.4), 12), (x2, s*(w0+7.4), 5)], 5.4, 12, r1=3.4), co[0]); B(pelo(), True).add(tr(ball(4.8, 14), x2+2, s*(w0+7.4), 4.6), co[3])
    c = 9*math.sin(p+.8); huso([(-31*k, 0, 19, 3, 3), (-41*k, c*.25, 21, 7.4, 5.8), (-51*k, c*.7, 21, 8.4, 6.6), (-61*k, c*1.2, 19, 5, 4), (-68*k, c*1.5, 18, .8, .8)], co[1]); huso([(-57*k, c*1.0, 21.5, 5, 4.6), (-63*k, c*1.24, 20.6, 4, 3.6), (-71*k, c*1.6, 18, .5, .5)], co[3])
    for i in range(46):   # pelaje: mechas hacia atrás, más largas en el cuello
        x = R(-31, 32); g = x > 10; y = R(-1, 1); w = 14 if g else 12; z = 20+11*math.sqrt(max(0, 1-y*y*.95)); mecha(x*k, y*w, z, math.pi+R(-.35, .35)+y*-.5, R(8, 13) if g else R(6, 10), R(2.6, 3.8), co[0] if abs(y) > .45 else co[1])
    for s in (-1, 1):
        for i in range(9): x = 30-i*2.6; mecha(x*k, s*(11+i*.5), 24, math.pi-s*(.75-.05*i), R(9, 14), 3, co[2 if i % 3 == 1 else 0])
        for i in range(7): x = -40-i*4.2; mecha(x*k, c*(i+1)*.17+s*6.4, 21, math.pi-s*.45, R(7, 10), 2.6, co[0 if i % 2 else 1])
def piezas(out):
    for f in range(6): grupo(lambda f=f: lobo(f), 88+f*156, 46)
    shoot(out, 0, 0, 936, 92, float(os.environ.get('ESC', 1.5)), int(os.environ.get('MU', 32)), alpha=True, expo=.1)
if __name__ == '__main__': correr('manada', [], {'piezas': piezas})
