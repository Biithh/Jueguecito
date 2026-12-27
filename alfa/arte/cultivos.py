"""Piezas de campo que comparten varios mapas: briznas de paja, coles, calabazas y surcos de huerta."""
from mapa import *
import mapa
def pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
def el(x, y, z, a, b, c, col, m=None, rot=0): B(m or cloth(), True).add(tr((ball(1, 20)[0]*np.array([a, b, c]), ball(1, 20)[1]), x, y, z, rot=rot), col)
def briznal(x, y, ra, rb, za, zb, n, cols, w=1.15, des=.05):   # corona de briznas de paja que caen de ra (arriba) a rb (abajo)
    A = NR.uniform(0, TAU, n); A2 = A+NR.normal(0, des, n); R1 = rb*NR.uniform(.9, 1.05, n); R0 = ra*NR.uniform(.8, 1.15, n); W = w*NR.uniform(.7, 1.4, n); lift = NR.uniform(0, 2.2, n); V = np.empty((n, 4, 3)); s = zb+(R1-rb)*(zb-za)/max(rb-ra, 1)
    for i, (an, R, z, q) in enumerate(((A, R0, za+lift, -.6), (A2, R1, s+lift, -1), (A2, R1, s+lift, 1), (A, R0, za+lift, .6))): V[:, i] = np.c_[x+np.cos(an)*R-np.sin(an)*W*q, y+np.sin(an)*R+np.cos(an)*W*q, z]
    pal = np.array([lin(c) for c in cols]); K = pal[NR.integers(0, len(pal), n)]*NR.uniform(.72, 1.2, n)[:, None]; K4 = np.repeat(K, 4, 0); K4[1::4] *= 1.12; K4[2::4] *= 1.12; K4[0::4] *= .8; K4[3::4] *= .8; T = NR.normal(0, .3, n); N = np.repeat(np.c_[np.cos(A)*.5-np.sin(A)*T, np.sin(A)*.5+np.cos(A)*T, np.ones(n)], 4, 0); N /= np.linalg.norm(N, axis=1, keepdims=True); I = np.arange(4*n).reshape(-1, 4).ravel(); B(cloth(), True).add((V.reshape(-1, 3), I, np.full(n, 4)), K4, normals=N)
PAJ = ['#d8b45c', '#c89c48', '#e8cc80', '#b08436', '#dcbc6c', '#a88a50']
def repollo(x, y, s, cs):   # col vista desde arriba: hojas que se abrazan
    for v, (n, d, a, b, z) in enumerate(((7, .66, .46, .38, 0), (6, .42, .4, .32, 2.4), (5, .22, .3, .25, 4.6))): [B(leaf(), True).add(tr(tr((ball(1, 12)[0]*np.array([s*a, s*b, 1.6]), ball(1, 12)[1]), tilt=('Y', -.35)), *pol(x, y, u, s*d), 11+z, rot=u), jit(mix(cs[1], cs[0], .25+v*.3), .06)) for u in np.arange(n)*TAU/n+v*.5]
    el(x, y, 15, s*.27, s*.25, 4, mix(cs[0], '#ffffff', .25), leaf()); [B(leaf(), True).add(tube([(*pol(x, y, u, s*.25), 14), (*pol(x, y, u, s*.95), 13)], .45, 5), mix(cs[0], '#ffffff', .45)) for u in np.arange(7)*TAU/7]
def calabaza(x, y, s):
    c = pick(['#e8791e', '#f08e2a', '#d8661a'], .04); [B(gloss(), True).add(tr((ball(1, 14)[0]*np.array([s*.52, s*.3, s*.62]), ball(1, 14)[1]), *pol(x, y, u, s*.5), 9+s*.45, rot=u), jit(c, .05)) for u in np.arange(9)*TAU/9]; B(wood(), True).add(tube(cur([(x, y, 9+s*.8), (x+1, y+1, 13+s*.9), (x+5, y+3, 15+s)]), 1.9, 7), '#5a7a34')
def girasol(a, b, s, z=0):   # girasol suelto mirando al cielo: dos coronas de pétalos, corazón y pipas en espiral
    t = RNG.uniform(0, TAU); [B(leaf(), True).add(tr(tr((ball(1, 10)[0]*np.array([s*.42, s*.17, .7]), ball(1, 10)[1]), tilt=('Y', .12)), *pol(a, b, u, s*(.8 if v else .72)), z+24+v, rot=u), jit('#f6bc26' if v else '#e89a1c', .07)) for v, n in ((0, 14), (1, 13)) for u in t+np.arange(n)*TAU/n+v*.24]; el(a, b, z+25, s*.44, s*.44, 3, '#5a3418', soil()); [B(soil(), True).add(tr(ball(.7, 6), *pol(a, b, q*2.4, s*.1*math.sqrt(q)), z+27.8), pick(['#8a5a2a', '#3a2010'])) for q in range(14)]
def hebras(X, Y, Z, A, L, w, cols):   # tiras sueltas de paja tumbadas
    n = len(X); L = L*NR.uniform(.6, 1.2, n); ca, sa = np.cos(A), np.sin(A); W = w*NR.uniform(.7, 1.3, n); V = np.empty((n, 4, 3))
    for i, (u, v) in enumerate(((-.5, -1), (.5, -1), (.5, 1), (-.5, 1))): V[:, i] = np.c_[X+ca*L*u-sa*W*v, Y+sa*L*u+ca*W*v, Z+NR.uniform(0, 1.2, n)]
    pal = np.array([lin(c) for c in cols]); K = np.repeat(pal[NR.integers(0, len(pal), n)]*NR.uniform(.75, 1.2, n)[:, None], 4, 0); T = NR.normal(0, .35, (n, 2)); N = np.repeat(np.c_[T, np.ones(n)], 4, 0); N /= np.linalg.norm(N, axis=1, keepdims=True); B(cloth(), True).add((V.reshape(-1, 3), np.arange(4*n), np.full(n, 4)), K, normals=N)
def espigas(X, Y, Z, A, L, cols=('#e2b24a', '#f3d47c', '#cf9836', '#f9e6a4')):   # espigas maduras que se doblan: granos en dos filas y barbas finas en la punta
    n = len(X); L = L*NR.uniform(.8, 1.2, n); ca, sa = np.cos(A), np.sin(A); m = 6; tono = NR.integers(0, len(cols), n)
    for c in range(len(cols)):
        e = tono == c; k = int(e.sum())
        if not k: continue
        for q in range(m):
            u = (q/(m-1)-.5)*L[e]; g = 1-.35*abs(q/(m-1)-.45)*2
            for s in (-1, 1): hebras(X[e]+ca[e]*u-sa[e]*s*1.25*g, Y[e]+sa[e]*u+ca[e]*s*1.25*g, Z[e]+.3*q, A[e]+s*.42, np.full(k, 4.6*g), 1.15*g, [cols[c], cols[(c+1) % len(cols)]])
        for s in (-.3, -.1, .12, .32): hebras(X[e]+ca[e]*L[e]*.62+np.cos(A[e]+s)*3, Y[e]+sa[e]*L[e]*.62+np.sin(A[e]+s)*3, Z[e]+1, A[e]+s, np.full(k, 10.), .32, ['#fbeec0', '#e8c870'])
def surco(i, cx, y0, L):   # un surco de largo L: 0 coles, 1 zanahorias, 2 tomateras, 3 calabazas, 4 lombardas, 5 girasoles
    h0 = M.hf; M.hf = lambda a, b: np.full(np.shape(a), 9.)
    if i in (0, 4):   # coles y lombardas
        for k in range(round(L/28.8)): repollo(cx+RNG.uniform(-2, 2), y0+18+k*28, RNG.uniform(11.5, 14.5), ('#8cc45a', '#5a9a40') if i == 0 else ('#a86ab0', '#5a7a68'))
    elif i == 1:   # zanahorias: penacho fino y el hombro naranja asomando
        n = round(L/20.9); X = np.tile([cx-8, cx+8], n)+NR.normal(0, 1, n*2); Y = np.repeat(np.linspace(y0+13, y0+L-15, n), 2)+NR.normal(0, 1.5, n*2); matas(np.repeat(X, 3), np.repeat(Y-3, 3), 5.6, ['#4a9a3a', '#6ab84a', '#8acc5a'], None, 13); [el(a, b+4.6, 10.5, 4, 4, 4, '#f07c1e', gloss()) for a, b in zip(X, Y)]
    elif i == 2:   # tomateras con sus cañas
        for k in range(round(L/38.3)):
            b = y0+20+k*38; [B(wood(), True).add(tube([(cx+c*11, b+d*9, 8), (cx-c*2, b-d*2, 38)], 1.1, 6), '#c8a468') for c in (-1, 1) for d in (-1, 1)]; X = NR.normal(cx, 6.5, 26); Y = NR.normal(b, 7, 26); M.hf = lambda a, d, b=b: 9+18*np.exp(-((a-cx)**2+(d-b)**2)/130); matas(X, Y, 7.5, ['#3a7a34', '#4e9440', '#6aac4c'], None, 6); [el(cx+RNG.uniform(-11, 11), b+RNG.uniform(-11, 11), 27, 4, 4, 3.8, pick(['#e23a24', '#e8502a', '#f08a2a'], .04), gloss()) for _ in range(5)]
    elif i == 3:   # calabazas entre hojas grandes
        matas(NR.uniform(cx-13, cx+13, round(L*.148)), NR.uniform(y0+8, y0+L-8, round(L*.148)), 13, ['#3f8038', '#569a44', '#74b456'], None, 5); B(leaf(), True).add(tube(cur([(cx+8*math.sin(k*1.3), y0+10+k*30, 11) for k in range(int(L/29))]), 1.4, 6), '#4a8a3a'); [calabaza(cx+RNG.uniform(-6, 6), y0+26+k*45, RNG.uniform(11, 14.5)) for k in range(round(L/46))]
    else:   # girasoles mirando al sol
        for k in range(round(L/28.8)):
            a, b, s = cx+(-1)**k*5.5, y0+18+k*28, RNG.uniform(10, 12.5); matas(NR.normal(a, 5, 4), NR.normal(b, 5, 4), 10, ['#3f8038', '#569a44'], None, 5); [B(leaf(), True).add(tr(tr((ball(1, 10)[0]*np.array([s*.42, s*.17, .7]), ball(1, 10)[1]), tilt=('Y', .12)), *pol(a, b, u, s*(.8 if v else .72)), 33+v, rot=u), jit('#f6bc26' if v else '#e89a1c', .07)) for v, n in ((0, 14), (1, 13)) for u in np.arange(n)*TAU/n+v*.24]; el(a, b, 34, s*.44, s*.44, 3, '#5a3418', soil()); [B(soil(), True).add(tr(ball(.7, 6), *pol(a, b, q*2.4, s*.1*math.sqrt(q)), 36.8), pick(['#8a5a2a', '#3a2010'])) for q in range(14)]
    M.hf = h0
