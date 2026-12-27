"""Caballos ensillados del Oeste vistos desde arriba, atados al poste (monturas.webp: 8 posturas × 3 capas, celdas de 192 × 104, miran a +x).
Posturas: la cabeza barre de un lado (0) al otro (7) y la cola la sigue a su aire. Capas: 0 alazán, 1 pinto, 2 negro.
ESC=1.5 python -B monturas.py salida.png piezas
ESC=1.25 python -B monturas.py salida.png galope   -> los de Johnny y Gyro (galope.webp, celdas de 208 × 112): filas 0 y 1 al galope en 8 posturas, 2 y 3 parados"""
import sys, os, math, numpy as np
from manada import *
def crin_(): return mat('crin', .7, noise=.4, nscale=.07, ao=.9)
def caballo(capa, f, gal=None):   # gal: fase del galope (0…7)
    seed(70+capa*5); on = gal is not None; p = (gal or 0)*TAU/8; e = math.cos(p) if on else 0; bz = 3*math.sin(p+.6) if on else 0; c, os_, cr, cl = [('#a4582c', '#7c3d1c', '#e2bd7e', '#f6ead6'), ('#ead9bf', '#c9b08c', '#3a2618', '#fff8ec'), ('#3b302c', '#241c1a', '#15100f', '#e9e4de'), ('#c69c6d', '#9a7246', '#54341a', '#fff6e4'), ('#4a3122', '#30201a', '#1a1412', '#fff6e4')][capa]
    pl = mat('manto', .66, noise=.2, nscale=.06, ao=.95); g = .07*math.sin(p) if on else (-.42+f*.12)*(.5 if capa > 2 else 1); baja = 0
    T = [(-49, 0, 46, 4, 6), (-45, 0, 47, 11, 11), (-36, 0, 49, 16.4, 15), (-24, 0, 49, 17, 16), (-8, 0, 47, 15.4, 16), (8, 0, 47, 15.6, 16), (20, 0, 48, 15.4, 16), (29, 0, 49, 12.4, 15), (36, 0, 50, 8.4, 12)]; huso(T, c, m=pl, n=32)
    [huso([(-44, s*6, 50, 4, 6), (-36, s*9, 53, 8, 9.4), (-26, s*9, 52, 8, 9), (-16, s*8, 48, 4, 6)], c, m=pl) for s in (-1, 1)]; huso([(-46, 0, 53, 1.4, 3), (-34, 0, 60, 2, 4), (-20, 0, 62, 2, 3.4)], os_, m=pl)   # ancas con su surco
    zc = 74-26*baja-(9 if on else 0)+bz; L_ = 1+.09*e+(.06 if on else 0); px = lambda d: 28+math.cos(g*min(1, d/30))*d*L_; py = lambda d: math.sin(g*min(1, d/26))*d; zz = lambda d: 52+(zc-52)*min(1, d/30)
    N = [(px(d), py(d), zz(d), w, h) for d, w, h in ((-4, 10.4, 13), (6, 9.4, 13), (15, 8, 11), (24, 6.8, 9), (30, 6.2, 8))]; huso(N, c, m=pl)
    hx, hy = px(29), py(29); a = g*1.35; u, v = math.cos(a), math.sin(a); H = lambda d, s, z: (hx+u*d-v*s, hy+v*d+u*s, zc+z); K = lambda *q: huso([(*H(d, s, z), w, h) for d, s, z, w, h in q], c, m=pl)
    K((-7, 0, 1, 5, 6), (-1, 0, 3, 7.6, 7.6), (6, 0, 2, 8, 7.4), (14, 0, -2, 6.2, 6.2), (22, 0, -7, 5, 5), (28, 0, -10, 5.4, 5), (31, 0, -11.4, 3.4, 3.6)); huso([(*H(d, 0, z), w, h) for d, z, w, h in ((25, -7.2, 3.4, 4), (29, -8.6, 5, 4.6), (32.4, -11, 3, 3))], '#5a4038' if capa < 2 else '#2a2220', m=pl)   # morro
    huso([(*H(d, 0, z), w, h) for d, z, w, h in ((3, 8.6, .6, 1.4), (8, 7.4, 2.6, 2.6), (15, 2.8, 1.9, 2.4), (23, -3.2, 1.5, 2))], cl, m=pl)   # lucero
    for s in (-1, 1):
        B(gloss(), True).add(tr(ball(1.9, 14), *H(8.4, s*7, 3.6)), '#120c0a'); B(gloss(), True).add(tr(ball(1.2, 8), *H(28.6, s*2.5, -5.9)), '#1c1210')
        B(pl, True).add(tube([H(-1, s*4.6, 8), H(-1.6, s*6.4, 13), H(-.6, s*6.6, 18)], 3.1, 10, r1=.5), c); B(pl, True).add(tube([H(-.2, s*5.2, 10), H(-.6, s*6.4, 15)], 1.5, 8, r1=.3), '#6a4438')
    cu = cloth(); br = '#5a3018'; [B(cu, True).add(tube([H(d, s*w, z0) for s, w, z0 in ((-1, w_, z-3), (-.8, w_, z+1), (0, w_, z+h), (.8, w_, z+1), (1, w_, z-3))], 1.15, 7), br) for d, w_, z, h in ((-3, 8, 5, 6), (17.5, 6.4, -2.6, 5.4))]; [B(cu, True).add(tube([H(-3, s*8, 3), H(8, s*8.3, 0), H(17.5, s*6.6, -4)], 1.05, 7), br) for s in (-1, 1)]; [B(gold(), True).add(tr(ball(1.7, 10), *H(17.5, s*6.6, -2.4)), '#e8c060') for s in (-1, 1)]   # cabezada
    crm = crin_()
    for i in range(74):   # crin: cae a un lado del cuello, con el flequillo entre las orejas
        d = -3+i*.44; s = R(-.6, 1); w = 9.6-d*.13; x, y, z = px(d), py(d), zz(d)+12.4-d*.13; n_ = (-math.sin(g*min(1, d/26)), math.cos(g*min(1, d/26))); l = R(7, 14)
        B(crm, True).add(tube(cur([(x, y, z), (x-2+n_[0]*l*.5, y+n_[1]*l*.5, z-.6), (x-3-R(0, 5)+n_[0]*l, y+n_[1]*l, z-7)]), R(1.1, 1.8), 6, r1=.25), pick([cr, os_] if capa == 2 else [cr, cr, os_], .08))
    [B(crm, True).add(tube([H(-1, s, 9.4), H(4, s*1.3, 10), H(9, s*1.5, 7)], 1.8, 6, r1=.3), cr) for s in (-1.6, 0, 1.6)]
    co = .16*math.sin(p) if on else .5*math.cos(f*.9+.4)
    for i in range(44): o = R(-1, 1); q = o*.24+co; l = R(26, 38); B(crm, True).add(tube(cur([(-45, o*2.6, 53), (-54, o*4+math.sin(co)*3, 48), (-50-l*.62*math.cos(q), o*5+math.sin(q)*l*.6, 38), (-49-l*math.cos(q), o*3+math.sin(q)*l*1.05, 24)]), R(1.1, 1.9), 6, r1=.25), pick([cr, os_] if capa == 2 else [cr, cr, os_], .08))   # cola
    if on:
        for x0, s, fa in ((24, 1, p), (24, -1, p+.75), (-34, 1, p+2.4), (-34, -1, p+3.1)):   # galope: las delanteras se tiran adelante cuando las traseras recogen
            t = math.cos(fa); q = math.sin(fa); x1 = x0+17*t+(6 if x0 > 0 else -5); x2 = x0+(37 if x0 > 0 else 34)*t+(8 if x0 > 0 else -8); z2 = 6+13*max(0, q); B(pl, True).add(tube(cur([(x0, s*10, 40), (x1, s*14.6, 25+4*q), (x2, s*15.4, z2)]), 6.6, 12, r1=3.6), c); B(pl, True).add(tube([(x2-1, s*15.4, z2+2), (x2+5, s*15.6, z2-4)], 4.2, 12, r1=5.2), '#2a1c16')
    else:
        for x, s, dx in ((26, 1, 4), (26, -1, -2), (-38, 1, -4), (-38, -1, 3)): B(pl, True).add(tube([(x, s*11, 38), (x+dx, s*13.6, 20), (x+dx+1, s*14, 6)], 6, 12, r1=3.8), c); B(pl, True).add(tube([(x+dx+1, s*14, 9), (x+dx+4, s*14, 0)], 4.4, 12, r1=5.4), '#2a1c16')
    if capa == 1:   # manchas del pinto, pegadas al lomo
        for x0, y0, r in ((-37, 8, 9), (-31, -10, 7), (24, 9, 7), (21, -8, 8)):
            V, F = [], []; nr, na = 7, 30; fx = lambda k: np.interp(x_, [t[0] for t in T], [t[k] for t in T])
            for i in range(nr+1):
                for j in range(na): q = j*TAU/na; r_ = r*1.25*i/nr*(1+.22*math.sin(q*3+x0)+.13*math.sin(q*5+y0)); x_ = x0+math.cos(q)*r_*1.15; w = fx(3)+1.1; y_ = max(-w*.985, min(w*.985, y0+math.sin(q)*r_)); V.append((x_, y_, fx(2)+(fx(4)+1.1)*math.sqrt(1-(y_/w)**2)))
            for i in range(nr):
                for j in range(na): F.append((i*na+j, (i+1)*na+j, (i+1)*na+(j+1) % na, i*na+(j+1) % na))
            B(pl, True).add((V, F), '#7c4a2a')
    lona = [('#b8353f', '#f2d9a0'), ('#2f6f8a', '#f4ead2'), ('#c8862a', '#5a2a1c'), ('#9c2f2a', '#f0c766'), ('#2f5f4a', '#f0c766')][capa]   # manta con cenefa, silla de cuero con pomo, estribos y petate
    def arco(x0, x1, dz, w, m, col, n=22):
        V, F = [], []
        for k, x in enumerate((x0, x1)):
            for i in range(n+1): t = -1.32+2.64*i/n; r = np.interp(x, [t_[0] for t_ in T], [t_[3] for t_ in T])+dz; V.append((x, math.sin(t)*(r+w), 47+math.cos(t)*(16.6+dz)))
        F = [(i, i+1, n+2+i, n+1+i) for i in range(n)]; B(m, True).add((V, F), col)
    arco(-20, 15, 1.2, .6, cu, lona[0]); [arco(x, x+2.4, 1.7, .6, cu, lona[1]) for x in (-19, -14.6, 8.6, 12.2)]
    si = mat('cuero', .38, noise=.12, nscale=.1, ao=.9, coat=.4); arco(-11, 7, 2.6, .5, si, '#7a4322'); huso([(-13, 0, 65, 7, 2.6), (-9, 0, 67.4, 9.6, 3.6), (-2, 0, 66.4, 7.6, 2.6), (5, 0, 67, 6, 3), (8, 0, 68, 3.4, 3)], '#8f5228', m=si); B(si, True).add(tube(cur([(-10, -9.6, 67), (-15, -5, 71), (-16, 0, 72), (-15, 5, 71), (-10, 9.6, 67)]), 2, 9), '#5f3218'); B(si, True).add(tr(cyl(1.9, 6, 12, .8), 6.6, 0, 69), '#5f3218'); B(gold(), True).add(tr(cyl(2.9, 1.4, 16, .5), 6.6, 0, 75), '#e8c060')
    for s in (-1, 1): B(si, True).add(tube([(-2, s*16, 57), (-1, s*19.6, 44), (0, s*20, 32)], 2.3, 8), '#5f3218'); B(si, True).add(tr((ball(1, 14)[0]*np.array([5, 3.4, 3]), ball(1, 14)[1]), 0, s*20.6, 29), '#4a2612')
    B(cu, True).add(tr(tr(cyl(5, 27, 18, 1.8), tilt=('X', math.pi/2)), -22.5, 13.5, 66), lona[1]); [B(si, True).add(tr(tr(torus(5.2, .9, 20, 6), tilt=('X', math.pi/2)), -22.5, y, 66), '#5a3018') for y in (-8, 8)]
def piezas(out):
    for k in range(3):
        for f in range(8): grupo(lambda k=k, f=f: caballo(k, f), 94+f*192, 52+k*104)
    shoot(out, 0, 0, 1536, 312, float(os.environ.get('ESC', 1.5)), int(os.environ.get('MU', 32)), alpha=True, expo=.1)
def galope(out):
    for k in range(4):
        for f in range(8): grupo(lambda k=k, f=f: caballo(3+k % 2, f, f if k < 2 else None), 100+f*208, 56+k*112)
    shoot(out, 0, 0, 1664, 448, float(os.environ.get('ESC', 1.25)), int(os.environ.get('MU', 32)), alpha=True, expo=.1)
if __name__ == '__main__': correr('monturas', [], {'piezas': piezas, 'galope': galope})
