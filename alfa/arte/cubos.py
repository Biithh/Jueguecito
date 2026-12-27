"""Mundo de cubos (3200×3200): un valle entero hecho de bloques de 40 px con su textura de 8×8 píxeles modelada tesela a tesela. Aldea con huerta y faro en el centro, río con cascadas, montaña nevada con mina,
volcán, desierto con templo escalonado, bosque de otoño y de cerezos. Diseño propio. python cubos.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
N, U, T8 = 80, 40, 8; ZH = 20   # celdas, lado, teselas por lado y alto de medio escalón
I_, J_ = np.meshgrid(np.arange(N), np.arange(N), indexing='ij'); XC, YC = I_*U+20., J_*U+20.
mundo(3200, lambda X, Y: np.zeros(np.shape(X))); M.sol = dict(sun=3.1, elev=43, az=-130, warm=(1, .9, .72), sky=(.5, .66, 1), skyk=.85, soft=1.2)
PAL = {'hierba': ['#5f9e3a', '#6cae44', '#558f33', '#7dbd4f'], 'prado': ['#7fb23f', '#8fc24c', '#70a236', '#a2cf58'], 'otono': ['#a3943a', '#b5a445', '#918232', '#c8b254'], 'rosa': ['#8fbf6a', '#a0cd7a', '#7fae5c', '#e8b4c8'], 'arena': ['#e2cb8c', '#ead69c', '#d6bd7c', '#f2e2b0'], 'arena2': ['#cf9a5c', '#dba96a', '#c08a4e', '#e6ba7e'], 'roca': ['#83878d', '#92969c', '#73777e', '#a2a6ab'], 'roca2': ['#6c7078', '#7a7e86', '#5e626a', '#888c94'], 'nieve': ['#eef4fa', '#f8fbff', '#dfe9f4', '#ffffff'], 'basalto': ['#3a363e', '#46414a', '#2e2a32', '#544e58'], 'ceniza': ['#5a5052', '#665b5c', '#4c4345', '#74686a'],
       'tierra': ['#8a623e', '#966d47', '#7b5534', '#a57b52'], 'senda': ['#c0a06c', '#cdae7a', '#b0905e', '#d8bc8a'], 'huerta': ['#6a4528', '#5a3a20', '#77502f', '#4e311a'], 'adoquin': ['#a9a59c', '#b8b4aa', '#96928a', '#c6c2b8'], 'tabla': ['#b98a52', '#c69860', '#a97b45', '#d2a66e'], 'tronco': ['#6a4a2c', '#765434', '#5c3f25', '#825e3c'], 'ladrillo': ['#b4553c', '#c06248', '#a34a33', '#cc7257'], 'yeso': ['#efe6d2', '#f6efde', '#e4dac2', '#fdf8ea'], 'teja': ['#c94f3a', '#d65f48', '#b84431', '#e27058'], 'tejaz': ['#3f6fa8', '#4c7fba', '#356196', '#6090c8'], 'tejav': ['#4a8a5a', '#58996a', '#3f7a4e', '#6cab7c'], 'tejam': ['#8a5aa8', '#9869b6', '#7a4c96', '#aa80c6'],
       'hv': ['#3f7d33', '#4c8f3d', '#336a2a', '#65aa4c'], 'hp': ['#2f5f45', '#3a7052', '#26503a', '#4c8664'], 'hn': ['#e08a2c', '#ec9c3a', '#cc7622', '#f6b858'], 'hr': ['#c84a32', '#d65c40', '#b43c28', '#e87a58'], 'hc': ['#f0a0c0', '#f8b4d0', '#e28cb0', '#ffd0e2'], 'ha': ['#e8c040', '#f2ce54', '#d8ae30', '#fbe07c'], 'cactus': ['#4f9a4a', '#5dab56', '#428a3e', '#7ac070'], 'oro': ['#f2c23a', '#ffd95a', '#dda828', '#fff09a'], 'lana': ['#f4f1ea', '#ffffff', '#e4e0d6', '#fbf8f2']}
PL = {k: np.array([lin(c) for c in v]) for k, v in PAL.items()}
def vox(): return mat('voxel', .78, noise=.02, ao=.7)
def teselas(p, n, orden=None):   # n teselas de una paleta, con manchas y motas
    i = NR.choice(4, n, p=[.42, .27, .23, .08]); return PL[p][i]*NR.uniform(.96, 1.04, n)[:, None]
def cara(P0, U_, V_, col, nu=T8, nv=T8, m=None):   # rectángulo dividido en teselas de color
    a, b = np.meshgrid(np.arange(nu), np.arange(nv), indexing='ij'); a, b = a.ravel(), b.ravel(); P0, U_, V_ = (np.array(q, float) for q in (P0, U_, V_)); q = lambda i, j: P0+U_*(i/nu)[:, None]+V_*(j/nv)[:, None]; V = np.stack([q(a, b), q(a+1, b), q(a+1, b+1), q(a, b+1)], 1).reshape(-1, 3); B(m or vox()).add((V, np.arange(len(V)), np.full(len(a), 4)), np.repeat(col, 4, 0))
def bloque(x, y, z, w, d, h, p, top=None, m=None, t=5, franja=None):   # caja con textura; `franja` pinta las teselas de arriba (hierba que cae por el lado)
    if isinstance(p, str) and p[0] == '#': F = lambda n: np.tile(lin(p), (n, 1))*NR.uniform(.95, 1.05, n)[:, None]
    else: F = lambda n: teselas(p, n)
    G = F if top is None else ((lambda n: np.tile(lin(top), (n, 1))*NR.uniform(.95, 1.05, n)[:, None]) if top[0] == '#' else (lambda n: teselas(top, n))); a, b, c = max(1, round(w/t)), max(1, round(d/t)), max(1, round(h/t)); x0, y0, x1, y1 = x-w/2, y-d/2, x+w/2, y+d/2
    cara((x0, y0, z+h), (w, 0, 0), (0, d, 0), G(a*b), a, b, m)
    for P0, U_, n in (((x0, y1, z), (w, 0, 0), a), ((x1, y0, z), (0, -0+d, 0), b), ((x1, y0, z), (-w, 0, 0), a), ((x0, y1, z), (0, -d, 0), b)):
        C = F(n*c)
        if franja: k = np.tile(np.arange(c), n); lim = np.repeat(NR.integers(1, 3, n), c); C = np.where((k >= c-lim)[:, None], teselas(franja, n*c), C)
        cara(P0, U_, (0, 0, h), C, n, c, m)
# ---------------------------------------------------------------- relieve y zonas
def dist(x, y): return np.hypot(XC-x, YC-y)
def rio_(y): return 1010+150*np.sin(y*.0021+.6)+60*np.sin(y*.0057)
ru = fnoise(XC, YC, .0035, 3); ru2 = fnoise(XC, YC, .012, 8); NIV = np.zeros((N, N), int); TIP = np.full((N, N), 'hierba', object)
TIP[fnoise(XC, YC, .005, 12) > .22] = 'prado'
Z_ = lambda q, k: TIP.__setitem__(q, k)
DES = (dist(2700, 2560)+ru2*120 < 760); Z_(DES, 'arena'); OTO = (dist(420, 2640)+ru2*110 < 640) & ~DES; Z_(OTO, 'otono'); ROS = (dist(400, 1420)+ru2*90 < 430); Z_(ROS, 'rosa')
mo = np.clip(1-dist(2650, 480)/900, 0, 1)*13+ru*2.6+ru2*1.6-1.6; MON = (mo > 1.2) & (YC < 1180) & (XC > 1640); NIV[MON] = np.minimum(mo[MON].astype(int), 11); Z_(MON, 'roca'); Z_(MON & (NIV >= 6), 'nieve'); Z_(MON & (NIV < 3), 'hierba')
VOL = (520, 470); vo = np.clip(1-dist(*VOL)/520, 0, 1)*13+ru2*1.6; VO = (vo > 1.3) & (dist(*VOL) < 640); NIV[VO] = np.minimum(vo[VO].astype(int), 9); Z_(VO, 'basalto'); Z_((dist(*VOL)+ru2*80 < 620) & ~VO, 'ceniza')
LAV = dist(*VOL) < 118; NIV[LAV] = 6
for x, y in ((300, 1000), (1300, 260), (1900, 2300), (1250, 2850), (2200, 1500), (560, 2050), (2960, 1560), (1720, 2960)):   # lomas pisables, de un escalón
    q = (dist(x, y)+ru2*60 < 210) & (NIV == 0); NIV[q] = 1; q = (dist(x+10, y-10)+ru2*50 < 105) & (NIV == 1); NIV[q] = 2
CAU = lambda y: [(520, 640), (640, 640)]
COL = (dist(600, 740) < 44) | ((np.abs(XC-(600+(YC-740)*.42)) < 44) & (YC > 560) & (YC < 1060)); COL &= dist(*VOL) > 118   # colada que baja hasta la poza
LPO = dist(700, 1090)+ru2*30 < 108; RIO = (np.abs(XC-rio_(YC)) < 62) & (YC > 1230); LAG = dist(1130, 1230)+ru2*60 < 210; OAS = dist(2640, 2210)+ru2*40 < 150; CASC = (np.abs(XC-2000-(YC-600)*-.35) < 44) & (YC > 330) & (YC < 1010); LA2 = dist(1840, 1060)+ru2*40 < 150
ARR = (np.abs(YC-(1130+40*np.sin(XC*.006))) < 42) & (XC > 1200) & (XC < 1800)
LAVA = LAV | COL | LPO; CASITA = (np.abs(XC-1230) < 130) & (np.abs(YC-1450) < 100); AGUA = (RIO | LAG | OAS | LA2 | ARR | CASC) & ~LAVA & ~CASITA; Z_(((dist(1130, 1230)+ru2*60 < 270) | (np.abs(XC-rio_(YC)) < 104) & (YC > 1230) | (dist(1840, 1060)+ru2*40 < 205)) & (NIV < 3) & (TIP != 'arena'), 'arena')
NIV[(AGUA & ~CASC)] = -1; NIV[LPO] = -1; NIV[COL & ~LPO] = np.maximum(NIV[COL & ~LPO]-1, 0)
def ruta(P_, w, k):
    q = shapely.distance(LineString(P_), shapely.points(XC, YC)) < w; q &= ~LAVA & (NIV < 3); Z_(q & ~AGUA, k); NIV[q & ~AGUA] = np.minimum(NIV[q & ~AGUA], 0); return q & AGUA
PUE = ruta([(1600, 1600), (1000, 1660), (420, 1620)], 34, 'senda') | ruta([(1600, 1600), (1640, 2200), (1560, 3190)], 34, 'senda') | ruta([(1600, 1600), (2300, 1660), (2660, 2000), (2690, 2560)], 34, 'senda') | ruta([(1600, 1600), (1570, 900), (1500, 20)], 34, 'senda') | ruta([(420, 1620), (380, 2200), (430, 2700), (1560, 2750)], 34, 'senda') | ruta([(1570, 900), (1980, 1230), (2380, 1150)], 34, 'senda')
q = np.maximum(abs(XC-1600), abs(YC-1600)) < 280; NIV[q] = 0; Z_(q, 'adoquin'); PLZ = q
TEM = (np.abs(XC-2720) < 260) & (np.abs(YC-2620) < 260); NIV[TEM] = 0; Z_(TEM, 'arena')
CLARO_ = [(1600, 1600, 330), (2720, 2620, 300), (1215, 2020, 190), (1980, 1900, 160), (1970, 1360, 140), (1230, 1440, 130), (1370, 2560, 140), (2040, 2160, 200)]; CORR = (np.abs(XC-2040) < 180) & (np.abs(YC-2160) < 130); NIV[CORR] = 0; Z_(CORR, 'prado'); NIV[CASITA] = 0; Z_(CASITA, 'prado'); q = (dist(1215, 2020) < 190) & ~AGUA; NIV[q] = 0
for x, y, r in CLARO_[2:]: NIV[(dist(x, y) < r) & (NIV > 0) & (NIV < 3)] = 0
SITIOS = [(640, 1935, 130), (560, 2520, 150), (330, 2910, 140), (1290, 2960, 160), (1830, 3000, 150), (1310, 310, 165), (1760, 520, 130), (2865, 1565, 210), (2205, 2930, 172), (300, 1420, 140), (1040, 520, 120), (2230, 2520, 110)]   # rincones(): suelo llano y sin árboles
NIVL = NIV.copy()   # el bosque se siembra con el relieve de antes: así los demás árboles no se mueven
for x, y, r in SITIOS: NIV[(dist(x, y) < r+15) & (NIV > 0) & (NIV < 3)] = 0
enS = lambda x, y, m=0: any(math.hypot(x-a, y-b) < r+m for a, b, r in SITIOS)
ZT = NIV*ZH*1.
def hc(x, y): i, j = int(np.clip(x//U, 0, N-1)), int(np.clip(y//U, 0, N-1)); return ZT[i, j]
def terreno_():
    seed(1); n = N*N; t = np.arange(N*N); a, b = np.meshgrid(np.arange(T8), np.arange(T8), indexing='ij'); a, b = a.ravel(), b.ravel(); s = U/T8; LIQ = AGUA | LAVA
    for k in sorted(set(TIP.ravel())):   # caras de arriba, por tipos
        q = (TIP == k) & ~LIQ; xs, ys, zs = I_[q]*U, J_[q]*U, ZT[q]
        if not len(xs): continue
        X = (xs[:, None]+a*s).ravel(); Y = (ys[:, None]+b*s).ravel(); Z = np.repeat(zs, 64); C = teselas(k, len(X))*np.repeat(NR.uniform(.95, 1.05, len(xs)), 64)[:, None]
        if k == 'adoquin': g = (((X//s).astype(int)+((Y//s//4).astype(int) % 2)*4) % 8 == 0) | ((Y//s).astype(int) % 4 == 0); C = np.where(g[:, None], C*.62, C)
        if k == 'huerta': C = np.where(((Y//s).astype(int) % 4 < 2)[:, None], C*.7, C)
        V = np.stack([np.c_[X, Y, Z], np.c_[X+s, Y, Z], np.c_[X+s, Y+s, Z], np.c_[X, Y+s, Z]], 1).reshape(-1, 3); B(vox()).add((V, np.arange(len(V)), np.full(len(X), 4)), np.repeat(C, 4, 0))
    BAJO = {'nieve': 'roca2', 'roca': 'roca2', 'basalto': 'basalto', 'ceniza': 'basalto', 'arena': 'arena2', 'adoquin': 'roca2', 'huerta': 'tierra'}
    for i in range(N):   # paredes de cada escalón: tierra, piedra o arenisca, con la hierba asomando arriba
        for j in range(N):
            z, k = ZT[i, j], TIP[i, j]; x, y = i*U, j*U
            for di, dj, P0, U_ in ((0, 1, (x, y+U), (U, 0)), (1, 0, (x+U, y), (0, U)), (0, -1, (x+U, y), (-U, 0)), (-1, 0, (x, y+U), (0, -U))):
                a_, b_ = i+di, j+dj
                if not (0 <= a_ < N and 0 <= b_ < N): continue
                z2 = ZT[a_, b_]-(26 if LIQ[a_, b_] else 0)
                if z2 >= z: continue
                h = z-z2; nv = max(1, round(h/5)); C = teselas(BAJO.get(k, 'tierra') if h < 100 or k in ('arena',) else 'roca2', 8*nv)
                if k in ('hierba', 'prado', 'otono', 'rosa', 'nieve'): kk = np.tile(np.arange(nv), 8); lim = np.repeat(NR.integers(1, 3, 8), nv); C = np.where((kk >= nv-lim)[:, None], teselas(k, 8*nv), C)
                cara((P0[0], P0[1], z2), (U_[0], U_[1], 0), (0, 0, h), C, 8, nv)
    G = lambda q: unary_union([sbox(i*U, j*U, i*U+U, j*U+U) for i, j in np.argwhere(q)])
    ag = mat('aguab', .05, noise=.02, ao=.25, coat=1); PA = np.array([lin(c) for c in ('#2f86c4', '#3c96d2', '#2a78b4', '#58aee0')]); PH = np.array([lin(c) for c in ('#5fc0d8', '#74cfe2', '#50b0ca', '#a8e8f2')])
    orilla = np.zeros((N, N), bool)
    for d in ((0, 1), (1, 0), (0, -1), (-1, 0)): orilla |= ~np.roll(AGUA, d, (0, 1))
    for i, j in np.argwhere(AGUA):   # agua por teselas: turquesa en la orilla, azul en el centro; las cascadas llevan espuma
        z = ZT[i, j]+9; c = (PH if orilla[i, j] else PA)[NR.choice(4, 64, p=[.45, .28, .2, .07])]; c = np.where((NR.random(64) < .3)[:, None], lin('#eafcff'), c) if CASC[i, j] else c; cara((i*U, j*U, z), (U, 0, 0), (0, U, 0), c, m=ag)
        if CASC[i, j] and j+1 < N and ZT[i, j+1] < ZT[i, j]: h = ZT[i, j]-ZT[i, j+1]; cara((i*U, j*U+U, z-h), (U, 0, 0), (0, 0, h), np.where((NR.random(8*max(1, round(h/5))) < .55)[:, None], lin('#f4feff'), lin('#8fdcf0')), 8, max(1, round(h/5)), ag)
    PV = ['#3a1512', '#8e2412', '#dc4a16', '#ff8a22', '#ffd45a']; lv = [mat('lavab%d' % k, .7, noise=0, ao=0, emit=e) for k, e in enumerate((.3, .8, 1.35, 1.9, 2.5))]
    def campo(paso, sal):   # ruido suave por teselas
        q = np.random.default_rng(sal).random((N*8//paso+3,)*2); g = np.arange(N*8)/paso; i0 = g.astype(int); f_ = g-i0; f_ = f_*f_*(3-2*f_); A, C = f_[:, None], f_[None, :]; p = lambda a, b: q[np.ix_(i0+a, i0+b)]; return (p(0, 0)*(1-A)+p(1, 0)*A)*(1-C)+(p(0, 1)*(1-A)+p(1, 1)*A)*C
    LG = np.kron(LAVA, np.ones((8, 8), bool)); prof = np.zeros(LG.shape); q = LG.copy()
    for _ in range(12):   # profundidad desde la orilla: ahí la lava ya hace costra
        prof += q; q = q & np.roll(q, 1, 0) & np.roll(q, -1, 0) & np.roll(q, 1, 1) & np.roll(q, -1, 1)
    vena = np.abs(campo(9, 5)*.65+campo(4, 6)*.35-.5)*2; LK = np.digitize(vena*1.5-np.clip(prof/9, 0, 1)*.2+(prof < 2)*.35+np.random.default_rng(7).random(LG.shape)*.1, [.02, .17, .42, .72]); LK = 4-LK
    for i, j in np.argwhere(LAVA):
        z = ZT[i, j]+8; k = LK[i*8:i*8+8, j*8:j*8+8].ravel(); a_, b_ = np.meshgrid(np.arange(8), np.arange(8), indexing='ij'); a_, b_ = a_.ravel(), b_.ravel()
        for e in range(5):
            m_ = k == e
            if m_.any(): X, Y = i*U+a_[m_]*5., j*U+b_[m_]*5.; o = np.full(len(X), z+(2.5 if e == 0 else 0)); V = np.stack([np.c_[X, Y, o], np.c_[X+5, Y, o], np.c_[X+5, Y+5, o], np.c_[X, Y+5, o]], 1).reshape(-1, 3); B(lv[e]).add((V, np.arange(len(V)), np.full(len(X), 4)), PV[e])
    for q, k in ((AGUA & ~PUE & ~CASC, 0), (LPO, 1)):   # líquidos que se pisan: el agua frena y la lava quema (liquidsUpdate)
        ya = np.zeros((N, N), bool)
        for i, j in np.argwhere(q):
            if ya[i, j]: continue
            g = 2 if q[i:i+2, j:j+2].sum() == 4 and not ya[i:i+2, j:j+2].any() and i < N-1 and j < N-1 else 1; ya[i:i+g, j:j+g] = True; DATA.setdefault('liq', []).append([int(i*U+g*20), int(j*U+g*20), 24*g+(4 if g == 2 else 0), k])
    luz(700, 1090, 330, '255,120,40', .3); luz(*VOL, 380, '255,110,40', .3); luz(620, 800, 240, '255,120,40', .3); lamp(700, 1090, 70, '#ff7a2a', 50, 40); lamp(*VOL, 250, '#ff7a2a', 70, 40); poza(G(LAVA), 'lava', 1); poza(G(AGUA & ~PUE & ~CASC), 'agua', 1)
    q = (NIV >= 3) & ~LAVA   # lo alto no se pisa: una pared por tramo de fila
    q |= COL | LAV | CASC
    for j in range(N):
        i = 0
        while i < N:
            if q[i, j]:
                a_ = i
                while i < N and q[i, j]: i += 1
                wall(a_*U, j*U, (i-a_)*U, U)
            else: i += 1
    for i, j in np.argwhere(PUE):   # puentes de tablas con barandilla
        x, y = i*U+20, j*U+20; [bloque(x-15+k*10, y, 0, 9, 40, 5, 'tabla') for k in range(4)]
        for dj in (-1, 1):
            if 0 <= j+dj < N and not PUE[i, j+dj] and AGUA[i, j+dj]: bloque(x, y+dj*17, 16, 40, 5, 5, 'tronco'); bloque(x, y+dj*17, 4, 6, 6, 14, 'tronco')
# ---------------------------------------------------------------- vegetación y construcciones
def libre_(x, y, r=0): i, j = int(x//U), int(y//U); return 1 <= i < N-1 and 1 <= j < N-1 and not (AGUA | LAVA | PUE)[i-1:i+2, j-1:j+2].any() and abs(NIVL[i-1:i+2, j-1:j+2]-NIVL[i, j]).max() == 0 and NIVL[i, j] < 3 and TIP[i, j] not in ('senda', 'adoquin', 'huerta') and all(math.hypot(x-a, y-b) > c+r for a, b, c in CLARO_)
def tronco_(x, y, h=70): z = hc(x, y); bloque(x, y, z, 30, 30, h, 'tronco'); [B(glow(e)).add(tr(cbox(w, w, .6+k*.3, .1), x, y, z+h), c) for k, (w, e, c) in enumerate(((30, .16, '#6a4a2c'), (22, .4, '#c49a62'), (12, .3, '#a8804c'), (6, .4, '#d8b078')))]; sol(x, y, 19)   # la copa le quita la luz: el corte lleva un poco propia
def copab(x, y, z, k, R, sd, tag=None):   # copa de cubos: capas recortadas en diamante con bloques sueltos
    seed(sd); q = 26
    for lv, (r, zz) in enumerate(((R, 0), (R, 1), (R-1, 2), (R-2, 3))):
        if r < 0: continue
        for a in range(-r, r+1):
            for b in range(-r, r+1):
                if abs(a) == r and abs(b) == r and r > 0 and RNG.random() < .72: continue
                if lv < 2 and abs(a) < r-1 and abs(b) < r-1: continue
                if lv == 0 and RNG.random() < .22: continue
                bloque(x+a*q, y+b*q, z+zz*q, q, q, q, k, t=5.2)
def mudo(fn):   # gasta el mismo azar sin poner nada: lo que venga después no se mueve
    global cara, B; c0, b0, D0 = cara, B, {k: len(v) for k, v in DATA.items() if isinstance(v, list)}
    class Nada: add = lambda *a, **k: None
    cara, B = (lambda *a, **k: None), (lambda *a, **k: Nada); fn(); cara, B = c0, b0
    for k, n in D0.items(): del DATA[k][n:]
def bosque():
    seed(7); PT = []; ESP = {'hierba': 'v', 'prado': 'v', 'otono': 'o', 'rosa': 'c', 'nieve': 'p'}
    for _ in range(5200):
        x, y = RNG.randrange(1, N-1)*U+20, RNG.randrange(1, N-1)*U+20; k = TIP[x//U, y//U]
        if k not in ESP or not libre_(x, y, 60): continue
        d = {'otono': .85, 'rosa': .62}.get(k, .5 if fnoise(np.array([x*1.]), np.array([y*1.]), .004, 21)[0] > .05 else .05)
        if RNG.random() > d or any(math.hypot(x-a, y-b) < 128 for a, b in PT): continue
        PT.append((x, y)); e = ESP[k]; e = 'p' if e == 'v' and y < 1000 and x > 1500 else e; e = RNG.choice('nra') if e == 'o' else e; 
        def arbol_(): tronco_(x, y); DATA['copa'].append([x, y, 92, e, RNG.randrange(3) if e in 'vp' else 0]); layer('sombra_copa'); copab(x, y, hc(x, y)+62, {'v': 'hv', 'p': 'hp', 'n': 'hn', 'r': 'hr', 'a': 'ha', 'c': 'hc'}[e], 2, len(PT)); layer(None)
        mudo(arbol_) if enS(x, y, 45) else arbol_()
        if len(PT) > 118: break
    seed(9)
    for _ in range(2600):   # flores, matas, setas y calabazas: también de cubitos
        x, y = RNG.randrange(6, 3194), RNG.randrange(6, 3194); i, j = x//U, y//U; k = TIP[i, j]; x, y = x//5*5+2.5, y//5*5+2.5
        if (AGUA | LAVA)[i, j] or k in ('senda', 'adoquin', 'huerta', 'roca', 'nieve', 'basalto', 'ceniza'): continue
        z = ZT[i, j]
        if not (6 < x-i*U < 34 and 6 < y-j*U < 34) or fnoise(np.array([x]), np.array([y]), .009, 31)[0] < -.05: continue
        if k == 'arena': RNG.random() < .1 and [bloque(x+a, y+b, z, 5, 5, h, '#b89a5a') for a, b, h in ((0, 0, 14), (6, 4, 9), (-5, 5, 11), (4, -6, 8))]; continue
        def mata_():
            c = RNG.choice({'otono': ['#e8602c', '#f2c040', '#d8d0c0'], 'rosa': ['#ff9ac4', '#ffffff', '#c89af0']}.get(k, ['#e8383a', '#ffd83a', '#ffffff', '#5a8af0', '#ff8ac0', '#b06af0']))
            if RNG.random() < .4: [bloque(x+RNG.choice((-10, -5, 0, 5, 10)), y+RNG.choice((-10, -5, 0, 5, 10)), z, 5, 5, RNG.choice((10, 15, 20)), k, t=5) for _ in range(6)]
            else: bloque(x, y, z, 4, 4, 14, '#3f7a30'); [bloque(x+a*5, y+b*5, z+13, 5, 5, 5, c) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]; bloque(x, y, z+14, 5, 5, 6, '#ffe27a')
        mudo(mata_) if enS(x, y, -20) else mata_()
    for x, y in ((300, 2460), (540, 2560), (700, 2820), (240, 2900), (610, 2380)): libre_(x, y) and not enS(x, y) and calabaza(x, y)
def calabaza(x, y, luzz=False, s=30): z = hc(x, y); bloque(x, y, z, s, s, s*.8, '#e8842a'); [bloque(x+q*s*.25, y, z+s*.8-1, 2.4, s, 2, '#c86a1c') for q in (-1, 0, 1)]; bloque(x, y, z+s*.8, 6, 6, 8, '#4f7a30'); sol(x, y, s*.55)
def farolb(x, y, h=74): z = hc(x, y); bloque(x, y, z, 16, 16, 10, 'roca2'); bloque(x, y, z+10, 8, 8, h-10, 'tronco'); bloque(x, y, z+h, 20, 20, 5, "#565c68"); B(glow(5)).add(tr(cbox(16, 16, 14, 1), x, y, z+h+5), '#ffc864'); bloque(x, y, z+h+19, 9, 9, 3, "#8a909c", m=glow(.3)); [bloque(x+a*8, y+b*8, z+h+5, 3, 3, 15, "#565c68", m=glow(.3)) for a in (-1, 1) for b in (-1, 1)]; sol(x, y, 11); luz(x, y+6, 150, '255,205,120', .16); lamp(x+14, y+14, z+h+4, '#ffc870', 7, 7)
def casab(x, y, nx, ny, tj, muro='yeso', puerta=1, chim=True):   # casa de bloques: zócalo de piedra, vigas, tejado escalonado a dos aguas y chimenea
    w, d = nx*U, ny*U; z = 0; bloque(x, y, z, w, d, 18, 'roca'); bloque(x, y, 18, w-4, d-4, 66, muro); [bloque(x+a*(w/2-7), y+b*(d/2-7), 18, 14, 14, 68, 'tronco') for a in (-1, 1) for b in (-1, 1)]
    eje = nx >= ny; k = int(((d if eje else w)/2+20)//20)
    for q in range(k):   # peldaños del tejado
        s = 84+q*18; a = (d if eje else w)+36-q*40
        if a <= 0: break
        bloque(x, y, s, w+28 if eje else a, a if eje else d+28, 18, tj)
    cx, cy = (x+w*.27, y-d*.2) if eje else (x+w*.2, y-d*.27); chim and (bloque(cx, cy, 90, 26, 26, k*18+26, 'ladrillo'), bloque(cx, cy, 116+k*18, 32, 32, 7, 'roca2'), bloque(cx, cy, 123+k*18, 14, 14, 1, '#1c1512'), DATA.setdefault('humo', []).append([round(cx), round(cy)]))
    s = puerta; bloque(x, y+s*(d/2+8), 0, 34, 16, 8, 'adoquin'); bloque(x, y+s*(d/2+16), 58, 46, 22, 5, tj); [B(glow(2.6)).add(tr(cbox(22, 10, 2, .4), x+a*w*.3, y+s*(d/2+13), 1), '#ffd488') for a in ()]; luz(x, y+s*(d/2+26), 110, '255,205,130', .1); [(bloque(x+a*w*.32, y+s*(d/2+7), 20, 30, 10, 9, 'tronco'), [bloque(x+a*w*.32-10+e*5, y+s*(d/2+7), 29, 5, 6, 6, RNG.choice(['#e8383a', '#ffd83a', '#ff8ac0', '#4f8a3a'])) for e in range(5)]) for a in (-1, 1)]
    wall(x-w/2-2, y-d/2-2, w+4, d+4)
def mercado():   # tres oficios con la mercancía a la vista y el mosaico de la fuente
    seed(77); L = lambda k: ['#d8403a', '#e8a82a', '#3f7fd0'][k]
    for q in range(-6, 7):   # mosaico: dos vueltas de losa vidriada alrededor del pilón
        for a in (-1, 1):
            for r, cs in ((100, ('#46708f', '#b9b4a4')), (120, ('#b9b4a4', '#a5804a'))):
                if abs(q)*20 > r: continue
                c = cs[abs(q) % 2]
                for X, Y in ((1600+q*20, 1600+a*r), (1600+a*r, 1600+q*20)):
                    if (X, Y) in VIS: continue
                    VIS.add((X, Y)); bloque(X, Y, 0, 19.4, 19.4, 1.6, c, t=4.8); bloque(X, Y, 1.6, 8, 8, .5, cs[1-abs(q) % 2], t=4)
    def toldo(x, y, w, d, z, cs, n):   # paño escalonado con la caída de festones por delante
        for e in range(n):
            q = w/n; X = x-w/2+(e+.5)*q; [bloque(X, y-d/2+(k+.5)*d/3, z-k*4, q, d/3, 5, cs[e % len(cs)]) for k in range(3)]; bloque(X, y+d/2+1.5, z-14, q, 3, 7 if e % 2 else 10, cs[e % len(cs)])
    def palos(x, y, w, d, h): [bloque(x+a*w/2, y+b*d/2, 0, 5, 5, h, 'tronco') for a in (-1, 1) for b in (-1, 1)]
    # frutería: cajas inclinadas de fruta por colores, sandía abierta y una balanza de oro
    x, y = 1420, 1560; palos(x, y-12, 76, 26, 64); toldo(x, y-15, 88, 27, 66, ('#d8403a', '#f4f1ea'), 8)
    for e, cs in enumerate((('#e8383a', '#c82a34'), ('#f29a2a', '#ffb23a'), ('#7ac04a', '#5aa838'), ('#ffd83a', '#f0c020'), ('#8a4ac8', '#6a34a8'))):
        X = x-33+e*16.5; bloque(X, y+12, 0, 15.5, 24, 16, 'tabla'); bloque(X, y+12, 16, 15.5, 24, 6, '#7a5230'); bloque(X, y+12, 21, 12.5, 21, 2, '#4a3220'); [bloque(X+a*4.4, y+4.5+b*4.6+RNG.uniform(-.4, .4), 22+RNG.uniform(0, 2), 4, 4, 4+RNG.uniform(0, 2), RNG.choice(cs), t=4) for a in (-1, 0, 1) for b in range(4)]
    bloque(x-55, y+16, 0, 20, 20, 15, '#3f8a3a'); [bloque(x-55+q*7, y+16, 14.6, 3, 20, .8, '#2f6a2c') for q in (-1, 1)]; bloque(x-55, y-6, 0, 18, 15, 8, '#3f8a3a', '#e8403a'); [bloque(x-55+a*4, y-6+b*4, 8, 1.8, 1.8, .6, '#2a1a18') for a, b in ((-1, 0), (0, 1), (1, -1), (1, 1), (-1, -1))]
    # floristería: toldo a cuadros, cubos de flores y un rosal que trepa por el palo
    x, y = 1420, 1690; palos(x, y-12, 76, 26, 64); toldo(x, y-15, 88, 27, 66, ('#3f7fd0', '#8fc0f0', '#f4f1ea', '#8fc0f0'), 8); bloque(x, y+4, 0, 82, 16, 18, 'tabla'); bloque(x, y+20, 0, 82, 16, 9, 'tabla')
    for r, (Y, z) in enumerate(((y+4, 18), (y+20, 9))):
        for e in range(6):
            X = x-34+e*13.6; c = [['#ff5a8a', '#ffb0d0'], ['#ffd83a', '#fff2a0'], ['#a06af0', '#d0b0ff'], ['#ff7a3a', '#ffc08a'], ['#ffffff', '#ffe89a'], ['#e8383a', '#ff9a8a']][(e*(r+1)+r*2) % 6]; bloque(X, Y, z, 10, 10, 7, '#b8623c'); bloque(X, Y, z+7, 9, 9, 2.4, 'hv')
            for a, b in ((-3, -3), (3, -3), (0, 0), (-3, 3), (3, 3)): bloque(X+a, Y+b, z+8, 3.6, 3.6, 5+RNG.uniform(0, 4), c[(a+b != 0)*1], t=3.6)
    [bloque(x+38+RNG.uniform(-5, 5), y-24+k*6, 58-k*5, 7, 7, 7, 'hv') or bloque(x+38+RNG.uniform(-5, 5), y-24+k*6, 66-k*5, 3.6, 3.6, 3, '#ff5a8a', t=3.6) for k in range(6)]; bloque(x-55, y+14, 0, 16, 16, 12, '#8a929c', '#58aee0'); bloque(x-55, y-6, 0, 14, 14, 8, '#b8623c'); [bloque(x-55+a*4, y-6+b*4, 8, 5, 5, 5+RNG.uniform(0, 5), RNG.choice(['#a06af0', '#ffffff', '#ff5a8a'])) for a in (-1, 0, 1) for b in (-1, 0, 1)]
    wall(1354, 1545, 24, 42); wall(1354, 1675, 24, 42); wall(1828, 1474, 16, 50)
    # herrería: medio tejado de pizarra con chimenea, horno encendido, yunque, temple y herramientas al sol
    x, y = 1780, 1500; palos(x, y-12, 76, 26, 64); [bloque(x, y-27+k*9, 70-k*5, 90, 9, 6, 'roca2' if k % 2 else '#4a505c') for k in range(4)]; bloque(x-28, y-20, 60, 20, 20, 32, 'ladrillo'); bloque(x-28, y-20, 91, 12, 12, 1.6, '#1a1412')
    bloque(x-28, y+13, 0, 26, 24, 26, 'roca2'); B(glow(5)).add(tr(cbox(15, 13, 2, .2), x-28, y+14, 25.6), '#ff7a1a'); [B(glow(7)).add(tr(cbox(3.4, 3.4, 2, .2), x-28+a, y+14+b, 27.4), '#ffd25a') for a, b in ((-4, 2), (3, -3), (1, 3), (-2, -3))]; [bloque(x-28+a*10.5, y+13, 26, 5, 24, 4, '#5a626c') for a in (-1, 1)]; luz(x-28, y+16, 120, '255,140,60', .24)
    bloque(x+5, y+16, 0, 16, 14, 13, 'tronco'); bloque(x+5, y+16, 13, 11, 8, 5, '#3f4650'); bloque(x+5, y+16, 18, 27, 10, 6, '#7a828e'); bloque(x+20, y+16, 19.5, 6, 5, 4, '#7a828e', t=3); bloque(x+2, y+16, 24, 15, 3, 1.6, '#ffb04a', t=3)
    bloque(x+34, y+14, 0, 20, 20, 18, 'tabla', '#4a9ac8'); [bloque(x+34+a*9.4, y+14, 18, 2.6, 21, 2, 'tronco') for a in (-1, 1)]; [bloque(x+34, y+14+b*9.4, 18, 21, 2.6, 2, 'tronco') for b in (-1, 1)]
    bloque(x+56, y-2, 0, 14, 46, 9, 'tabla')
    for k, c in enumerate(('#58d8d0', '#d8dce2', '#ffd24a')): Y = y-17+k*15; bloque(x+56, Y, 9, 3, 11, 2, '#8a5a34', t=3); bloque(x+56, Y-5, 9.4, [12, 3.4, 9][k], [3, 9, 6][k], 2.4, c, t=3)
VIS = set()
def aldea():
    global cara; seed(5); casab(1220, 1440, 4, 3, 'teja'); casab(2010, 1340, 4, 4, 'tejaz', 'ladrillo'); casab(2030, 1900, 5, 3, 'tejam'); casab(1960, 1610, 2, 2, 'tejav', 'tabla', chim=False) if False else None
    # fuente: pilón de adoquín con columna y agua que rebosa
    x, y = 1600, 1600; ag = mat('aguab', .05, noise=.02, ao=.25, coat=1); PH = np.array([lin(c) for c in ('#5fc0d8', '#74cfe2', '#50b0ca', '#e8fcff')]); [bloque(x+a*70, y, 0, 20, 160, 26, 'roca', 'adoquin') or bloque(x, y+a*70, 0, 120, 20, 26, 'roca', 'adoquin') for a in (-1, 1)]; cara((x-60, y-60, 18), (120, 0, 0), (0, 120, 0), PH[NR.choice(4, 576, p=[.4, .3, .2, .1])], 24, 24, ag); bloque(x, y, 0, 40, 40, 56, 'roca', 'roca'); cara((x-15, y-15, 58), (30, 0, 0), (0, 30, 0), PH[NR.choice(4, 36, p=[.3, .3, .1, .3])], 6, 6, ag); [bloque(x+a*18, y+b*18, 56, 10, 10, 10, 'oro') for a in (-1, 1) for b in (-1, 1)]; wall(x-82, y-82, 164, 164)
    for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)): farolb(1600+a*230, 1600+b*230); [bloque(1600+a*230+q*a*-44, 1600+b*262, 0, 40, 26, 16, 'roca2', '#5a3a20') for q in (0, 1)]; [bloque(1600+a*230+q*a*-44+e*10-12, 1600+b*262+f*9, 16, 8, 8, RNG.choice((8, 12)), RNG.choice(['#e8383a', '#ffd83a', '#ff8ac0', '#ffffff', '#4f8a3a'])) for q in (0, 1) for e in range(4) for f in (-1, 0, 1)]
    c0 = cara; cara = lambda *a, **k: None   # el azar de los puestos de antes se gasta igual: así el resto del mapa no se mueve
    for x, y, c in ((1420, 1560, '#d8403a'), (1420, 1690, '#3f7fd0'), (1780, 1500, '#e8a82a')):   # puestos con toldo de lana a rayas
        bloque(x, y, 0, 80, 46, 24, 'tabla'); [bloque(x-32+e*13, y+16, 24, 11, 11, 9, RNG.choice(['#e8383a', '#f29a2a', '#7ac04a', '#ffd83a', '#a05ac8'])) for e in range(6)]; [bloque(x-36+e*12, y-6, 72, 12, 48, 5, [c, 'lana'][e % 2]) for e in range(7)]; [bloque(x+a*38, y+b*22-4, 0, 6, 6, 72, 'tronco') for a in (-1, 1) for b in (-1, 1)]; wall(x-42, y-30, 84, 56)
    cara = c0; st, sn = RNG.getstate(), NR.bit_generator.state; mercado(); RNG.setstate(st); NR.bit_generator.state = sn
    # huerta con surcos, acequia y espantapájaros
    X, Y = 1215, 2020
    for r in range(4):
        for c in range(6):
            x, y = X-140+c*44+20, Y-120+r*56+20; bloque(x, y, 0, 44, 40, 7, 'huerta'); k = (r+c//3) % 4
            for a in (-12, 0, 12):
                for b in (-10, 8): k == 0 and bloque(x+a, y+b, 7, 5, 5, RNG.choice((18, 22, 26)), 'oro'); k == 1 and (bloque(x+a, y+b, 7, 9, 9, 7, 'hv'), RNG.random() < .5 and bloque(x+a, y+b, 14, 4, 4, 3, '#e86a2a')); k == 2 and b < 0 and a == 0 and calab(x, y+2); k == 3 and (bloque(x+a, y+b, 7, 6, 6, 12, 'hv'), bloque(x+a, y+b, 19, 5, 5, 4, '#e03a3a'))
    [bloque(X+a*150-8, Y-10, 0, 8, 250, 14, 'tronco') for a in (-1, 1)]; [bloque(X-8, Y+b*126-10, 0, 300, 8, 14, 'tronco') for b in (-1,)]
    bloque(X+110, Y+140, 0, 8, 8, 60, 'tronco'); bloque(X+110, Y+140, 40, 70, 8, 8, 'tronco'); bloque(X+110, Y+140, 26, 26, 18, 30, '#3f6fa8'); bloque(X+110, Y+140, 58, 24, 24, 22, '#e8c070'); bloque(X+110, Y+140, 78, 44, 44, 5, '#b8803a'); bloque(X+110, Y+140, 83, 24, 24, 12, '#c89048'); sol(X+110, Y+140, 14)
    # corral
    for a in range(9): x = 1900+a*36; [bloque(x, y, 0, 8, 8, 28, 'tronco') for y in (2060, 2260)]
    [bloque(2044, y, z, 288, 6, 5, 'tabla') for y in (2060, 2260) for z in (12, 21)]; [bloque(1900, 2160, z, 6, 200, 5, 'tabla') for z in (12, 21)]; [bloque(1900, 2060+q*50, 0, 8, 8, 28, 'tronco') for q in range(5)]; wall(1896, 2054, 296, 10); wall(1896, 2256, 296, 10); wall(1894, 2060, 10, 200)
    bloque(1960, 2100, 0, 44, 44, 34, 'oro'); sol(1960, 2100, 27); bloque(1940, 2220, 0, 70, 26, 14, 'tronco', '#58aee0'); solcaja(1940, 2220, 70, 26)
    for p in ((1500, 1130), (1650, 1130+0), (1540, 2060), (1720, 2380), (1480, 2620), (2180, 1590), (2470, 1880), (840, 1590), (560, 1690), (420, 2050), (1490, 560), (1590, 330), (1000, 2690), (2560, 2260)): NIV[p[0]//U, p[1]//U] < 3 and not (AGUA | LAVA)[p[0]//U, p[1]//U] and farolb(*p)
def calab(x, y): bloque(x, y, 7, 26, 26, 20, '#e8842a'); [bloque(x+q*6, y, 26.4, 2, 26, 1.4, '#c86a1c') for q in (-1, 0, 1)]; bloque(x, y, 27, 5, 5, 6, '#4f7a30')
def templo():   # zigurat del desierto: gradas con friso de color, escalinata y santuario con un sol de oro
    x, y = 2720, 2620; H = 34; TQ, GR, OR = '#2f9aa8', '#b8432f', '#e8b83a'
    for k in range(5):   # cinco gradas: canto claro, huella más oscura y friso solo en la segunda y la cuarta
        w = 420-k*76; z = k*H; bloque(x, y, z, w, w, H, 'arena2', 'arena2'); q = w/2-6
        for s in (-1, 1): bloque(x, y+s*q, z+H-2, w, 12, 5, 'arena'); bloque(x+s*q, y, z+H-2, 12, w-24, 5, 'arena')
        if k in (1, 3):
            q = w/2-20
            for s in (-1, 1):
                bloque(x, y+s*q, z+H-1, 2*q+10, 10, 3, TQ); bloque(x+s*q, y, z+H-1, 10, 2*q-10, 3, TQ); n = int(q//20)
                for a in range(-n, n+1):
                    if abs(a)*20 > 40: [bloque(X, Y, z+H+2, 8, 8, 3, OR if a % 2 else GR) for X, Y in ((x+a*20, y+s*q), (x+s*q, y+a*20))]
        if k in (0, 2):
            for a in (-1, 1):
                for b in (-1, 1): X, Y = x+a*(w/2-17), y+b*(w/2-17); bloque(X, Y, z+H, 26, 26, 14, 'arena'); bloque(X, Y, z+H+14, 16, 16, 6, '#4a4046'); B(glow(4)).add(tr(cbox(10, 10, 10, 1), X, Y, z+H+18), '#ff9a30'); luz(X, Y, 80, '255,150,60', .22) if k == 0 else None
    for dx, dy in ((0, 1), (0, -1), (1, 0), (-1, 0)):   # una escalinata por lado, con su barandilla
        for k in range(15):
            d = 216-k*11; h = 10+k*11; an = (62, 11) if dy else (11, 62); bloque(x+dx*d, y+dy*d, 0, *an, h, 'arena' if k % 2 else 'arena2', 'arena')
            for s in (-1, 1): bloque(x+dx*d+(s*38 if dy else 0), y+dy*d+(s*38 if dx else 0), 0, *((14, 11) if dy else (11, 14)), h+11, 'ladrillo', 'arena')
        for s in (-1, 1): X, Y = x+dx*214+(s*38 if dy else 0), y+dy*214+(s*38 if dx else 0); bloque(X, Y, 0, 22, 22, 30, 'arena2', 'arena'); bloque(X, Y, 30, 12, 12, 6, 'oro')
    z = 5*H; bloque(x, y, z, 84, 84, 6, 'arena'); bloque(x, y, z+6, 70, 70, 4, TQ)   # santuario: cuatro columnas y el sol de oro
    for a in (-1, 1):
        for b in (-1, 1): bloque(x+a*32, y+b*32, z+6, 16, 16, 34, 'arena2', 'oro'); bloque(x+a*32, y+b*32, z+40, 8, 8, 6, GR)
    [bloque(x+a*8, y+b*8, z+10, 8, 8, 8+(6 if a*a+b*b < 3 else 0), 'oro') for a in range(-3, 4) for b in range(-3, 4) if a*a+b*b < 6 or ((a == 0 or b == 0) and abs(a+b) < 4) or abs(a) == abs(b) == 2]; luz(x, y, 200, '255,200,90', .12); wall(x-212, y-212, 424, 436)
    seed(31)
    ya_ = []
    for _ in range(60):   # el tiempo: arena amontonada en las gradas, sillares caídos y matas
        k = RNG.randrange(0, 4); w = 420-k*76; s = RNG.choice((-1, 1)); a = RNG.uniform(60, w/2-34)*RNG.choice((-1, 1)); e = s*(w/2-RNG.uniform(18, 30)); X, Y = (x+a, y+e) if RNG.random() < .5 else (x+e, y+a); r = RNG.random()
        if any(abs(X-p)+abs(Y-q_) < 46 for p, q_ in ya_): continue
        ya_.append((X, Y))
        if r < .5: [bloque(X+a_*8, Y+b_*8, (k+1)*H, 8, 8, 2.4 if a_ or b_ else 4, 'arena') for a_, b_ in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1), (1, 1)) if RNG.random() < .8]
        elif r < .8: bloque(X, Y, (k+1)*H+.4, 14, 10, 7+RNG.random(), 'tierra', '#6f5238')
        else: [bloque(X+RNG.randrange(-2, 3)*4, Y+RNG.randrange(-2, 3)*4, (k+1)*H+.3, 3.8, 3.8, 4+_q*1.7, 'cactus') for _q in range(5)]
    for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1)): X, Y = x+a*300, y+b*290; bloque(X, Y, 0, 52, 52, 20, 'arena2'); bloque(X, Y, 20, 34, 34, 70, 'arena'); bloque(X, Y, 90, 42, 42, 8, '#2f9aa8'); bloque(X, Y, 98, 20, 20, 16, 'oro'); sol(X, Y, 31)
    seed(12)
    for _ in range(400):   # cactus y palmeras del oasis
        X, Y = RNG.randrange(1, N-1)*U+20, RNG.randrange(1, N-1)*U+20
        if TIP[X//U, Y//U] != 'arena' or not libre_(X, Y, 30) or not DES[X//U, Y//U] or any(math.hypot(X-a, Y-b) < 170 for a, b, _r in DATA['sol'][-60:]): continue
        o = math.hypot(X-2640, Y-2210) < 300
        if o: bloque(X, Y, 0, 20, 20, 96, 'tronco'); [bloque(X+c*22*k, Y+d*22*k, 104-k*k*4, 22, 22, 7, 'hv') for c, d in ((1, 0), (-1, 0), (0, 1), (0, -1), (.8, .8), (-.8, .8), (.8, -.8), (-.8, -.8)) for k in (1, 2, 3)]; bloque(X, Y, 98, 30, 30, 10, 'hv'); [bloque(X+c*12, Y+d*12, 94, 10, 10, 10, '#7a4a26') for c, d in ((1, 1), (-1, 1), (1, -1))]; sol(X, Y, 14)
        elif RNG.random() < .5:
            def cac(): h = RNG.choice((50, 80, 100)); bloque(X, Y, 0, 30, 30, h, 'cactus'); bloque(X+28, Y, 30, 26, 18, 16, 'cactus'); bloque(X+36, Y, 44, 16, 18, 24, 'cactus'); bloque(X, Y, h, 10, 10, 6, '#ff7ab0'); sol(X, Y, 21)
            mudo(cac) if enS(X, Y, 10) else cac()
def mina():   # boca de la mina con vías, vagonetas, vetas de mineral y cristales
    x, y = 2380, 1080; i, j = x//U, y//U
    bloque(x, y-30, 0, 130, 60, 6, 'tierra', '#1c1a20'); [bloque(x+s*60, y-10, 0, 18, 22, 84, 'tronco') for s in (-1, 1)]; bloque(x, y-10, 84, 150, 24, 18, 'tronco'); [farolb(x+s*96, y+24, 54) for s in (-1, 1)]
    for k in range(10): bloque(x, y+10+k*20, 0, 56, 9, 4, 'tronco'); [bloque(x+s*19, y+100, 4, 5, 200, 5, '#b8c0ca') for s in (-1, 1)] if k == 0 else None
    seed(13); n = 0; CR = [('#4ae0f0', 3), ('#ff5a6a', 2.4), ('#ffd23a', 2.4), ('#6af08a', 2.6), ('#b07aff', 2.8)]
    for _ in range(900):   # vetas en las paredes de la montaña
        a, b = RNG.randrange(N), RNG.randrange(N-1)
        if not MON[a, b] or NIV[a, b] < 2 or ZT[a, b]-ZT[a, b+1] < 20 or CASC[a, b] or CASC[a, b+1]: continue
        pon = (lambda *q: None) if TIP[a, b] == 'nieve' else (lambda m_, g_, c_: B(m_).add(g_, c_))   # en la nieve parecían confeti: solo asoman en la roca
        c, e = RNG.choice(CR); z = ZT[a, b+1]; h = ZT[a, b]-z; [pon(glow(e), tr(cbox(5, 2, 5, .3), a*U+RNG.randrange(1, 8)*5, b*U+U+1, z+RNG.randrange(1, max(2, int(h/5)-1))*5), c) for _ in range(5)]; [pon(glow(e*.6), tr(cbox(5, 5, 1.4, .3), a*U+RNG.randrange(1, 7)*5+2.5, b*U+RNG.randrange(4, 7)*5+2.5, ZT[a, b]), c) for _ in range(4)]; n += 1
        if n > 70: break
    for x, y, c in ((2240, 1180, 0), (2520, 1210, 4), (2790, 1130, 3), (3010, 1210, 1), (2110, 1120, 2)):   # racimos de cristal cúbico
        if NIV[x//U, y//U] > 2 or AGUA[x//U, y//U]: continue
        z = hc(x, y); [B(glow(CR[c][1]*.5)).add(tr(cbox(a, a, h, 2), x+u, y+v, z), CR[c][0]) for u, v, a, h in ((0, 0, 20, 58), (18, 8, 14, 36), (-16, 10, 14, 42), (6, -16, 12, 30), (-10, -12, 10, 24))]; sol(x, y, 25); luz(x, y, 130, '%d,%d,%d' % tuple(int(CR[c][0][q:q+2], 16) for q in (1, 3, 5)), .1)
    DATA['via'] = [[2380, 1090, 1290]]
    _let = {'hierba': 'h', 'prado': 'h', 'rosa': 'h', 'otono': 'o', 'arena': 'a', 'ceniza': 'r', 'roca': 'r', 'basalto': 'r'}   # dónde puede haber bloques sueltos y de qué material (una letra por casilla, por columnas; «.» = no)
    DATA['suelo'] = [''.join('.' if (AGUA | LAVA | PUE)[i, j] or NIV[i, j] > 1 or NIV[i, j] < 0 or any(math.hypot(i*U+20-x, j*U+20-y) < r+10 for x, y, r in CLARO_+SITIOS) else _let.get(TIP[i, j], '.') for j in range(N)) for i in range(N)]
def detalles():
    seed(15)
    for x, y in ((840, 360), (900, 620), (230, 760), (380, 860), (860, 900), (180, 560)):   # rocas de basalto con brasas
        i, j = x//U, y//U
        if NIV[i, j] > 2 or LAVA[i, j]: continue
        z = hc(x, y); bloque(x, y, z, 40, 40, 34, 'basalto'); bloque(x+26, y+14, z, 26, 26, 20, 'basalto'); [B(glow(3)).add(tr(cbox(5, 5, 1.4, .3), x-17+RNG.randrange(7)*5, y-17+RNG.randrange(7)*5, z+34), '#ff7a1e') for _ in range(5)]; sol(x+6, y+4, 30)
    for x, y, r in ((1360, 700, 40), (2040, 2520, 46), (1380, 2380, 40), (2280, 2060, 40), (740, 2230, 40), (200, 1840, 40), (3080, 1840, 44), (1820, 2780, 40), (1180, 560, 44), (2300, 3080, 40), (1080, 3100, 40)):   # peñas con musgo
        if not libre_(x, y) or enS(x, y, 20): continue
        z = hc(x, y); bloque(x, y, z, r, r, r*.9, 'roca', 'hierba', franja='hierba'); bloque(x+r*.7, y+r*.3, z, r*.6, r*.6, r*.5, 'roca'); bloque(x-r*.5, y+r*.6, z, r*.4, r*.4, r*.35, 'roca2'); sol(x+4, y+4, r*.72)
    # campamento: tienda de lana, hoguera y banderines; barca en el lago; cofre junto al templo
    x, y = 1330, 2560; [bloque(x, y+s*(34-k*10), 0+k*13+(s < 0)*.4, 90, 20, 14, ['#d8403a', 'lana'][k % 2]) for k in range(4) for s in (-1, 1)]; solcaja(x, y, 92, 88); X = x+110; [bloque(X+a*14, y+b*14, 0, 24 if b == 0 else 8, 8 if b == 0 else 24, 8, 'tronco') for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]; DATA['fuego'].append([X, y, 11]); sol(X, y, 18); luz(X, y, 190, '255,160,70', .3); lamp(X, y, 30, '#ff9a40', 10, 8)
    x, y = 1090, 1210; bloque(x, y, -14, 100, 44, 12, 'tabla'); bloque(x, y, -2, 84, 30, 1, 'tronco'); [bloque(x, y+s*20, -2, 100, 6, 9, '#c8443a') for s in (-1, 1)]; [bloque(x+s*48, y, -2, 6, 44, 9, '#c8443a') for s in (-1, 1)]; [bloque(x+q, y, -1, 9, 32, 5, 'tabla') for q in (-18, 16)]
    for x, y in ((2560, 2960), (1130, 2300), (2960, 1400)): z = hc(x, y); libre_(x, y) and not enS(x, y) and (bloque(x, y, z, 38, 28, 20, 'tabla', 'tabla'), [bloque(x+q, y, z, 5, 29, 21, '#3a3d45') for q in (-12, 12)], bloque(x, y+14, z+10, 8, 4, 9, 'oro'), sol(x, y, 21))
def cumbre():   # lo alto de la montaña (no se pisa): abetos nevados, campamento de escaladores, charca helada con pesca y escalera de tablas hasta la mina
    st, ns = RNG.getstate(), NR.bit_generator.state; seed(191); D0 = {k: len(v) for k, v in DATA.items() if isinstance(v, list)}; plano = lambda x, y, r=1: len({ZT[a, b] for a in range(int(x)//U-r, int(x)//U+r+1) for b in range(int(y)//U-r, int(y)//U+r+1) if 0 <= a < N and 0 <= b < N}) == 1
    hielo = mat('hielob', .12, noise=.03, ao=.3, coat=1); ocup = [(2600, 520, 170), (2740, 70, 150), (2600, 640, 66), (2590, 720, 66), (2570, 800, 66), (2530, 880, 66), (2480, 960, 66)]
    def abeto(x, y, k):   # tres pisos de ramas cuadradas con la nieve encima de cada uno
        z = hc(x, y); bloque(x, y, z, 12, 12, 30, 'tronco'); q = 14
        for lv, r in enumerate((3, 2, 2, 1, 0)[2-k if k < 2 else 0:]):
            for a in range(-r, r+1):
                for b in range(-r, r+1):
                    if abs(a)+abs(b) > r+(r > 1) or (abs(a)+abs(b) == r+1 and RNG.random() < .35): continue
                    bloque(x+a*q, y+b*q, z+22+lv*17, q, q, 14, 'hp', 'nieve' if RNG.random() < .42+.12*lv else 'hp', t=4.7)
    P = []
    for _ in range(3000):
        i, j = RNG.randrange(48, N-2), RNG.randrange(1, 27); x, y = i*U+20, j*U+20
        if TIP[i, j] != 'nieve' or any(math.hypot(x-a, y-b) < r+34 for a, b, r in ocup) or any(math.hypot(x-a, y-b) < 92 for a, b in P) or fnoise(np.array([x*1.]), np.array([y*1.]), .006, 44)[0] < -.12: continue
        P.append((x, y)); abeto(x+RNG.choice((-5, 0, 5)), y+RNG.choice((-5, 0, 5)), RNG.choice((0, 1, 2, 2)))
        if len(P) > 25: break
    for _ in range(500):   # peñas que asoman entre la nieve y agujas de hielo
        i, j = RNG.randrange(48, N-2), RNG.randrange(1, 27); x, y = i*U+20, j*U+20
        if TIP[i, j] != 'nieve' or any(math.hypot(x-a, y-b) < r for a, b, r in ocup) or any(math.hypot(x-a, y-b) < 70 for a, b in P): continue
        P.append((x, y)); z = hc(x, y)
        if RNG.random() < .6: [bloque(x+a, y+b, z, w, w, h, 'roca2', 'nieve' if RNG.random() < .5 else 'roca') for a, b, w, h in ((0, 0, 25, 22), (15, 10, 15, 12), (-15, 5, 10, 8))]
        else: [bloque(x+a, y+b, z, w, w, h, '#a4dcf4', '#d4f3ff', hielo) for a, b, w, h in ((0, 0, 15, 52), (12, 6, 10, 30), (-10, 8, 10, 36), (4, -11, 10, 22))]
        if len(P) > 46: break
    x, y = 2740, 70; z = hc(x, y)   # charca helada: placas de hielo con grietas, agujero para pescar, caña y cubo
    for a in range(-6, 7):
        for b in range(-3, 4):
            if (a/6.4)**2+(b/3.6)**2 > 1+RNG.uniform(-.12, .06) or hc(x+a*20, y+b*20) != z: continue
            bloque(x+a*20, y+b*20, z, 20, 20, 1, RNG.choice(['#7cc4e8', '#8fd0ee', '#6db8e0', '#9ddaf4']), m=hielo)
    for a, b, n_ in ((-70, -20, 9), (20, 25, 8), (60, -25, 6)):
        X, Y = x+a, y+b
        for _ in range(n_): bloque(X, Y, z+1, 5, 5, .5, '#e8f8ff'); X += RNG.choice((5, 5, 0)); Y += RNG.choice((-5, 5, 0))
    bloque(x-10, y+5, z+1, 25, 25, .6, '#173a5c', m=hielo); [bloque(x-10+a*15, y+5+b*15, z+1, 10, 10, 5, 'nieve') for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]; [bloque(x+10+k*7, y+16+k*3, z+8+k*2, 8, 4, 3, 'tronco') for k in range(7)]; bloque(x+70, y+36, z+1, 16, 16, 14, '#8a929c', '#3f86b8'); bloque(x+44, y+44, z+1, 22, 22, 14, 'tabla')
    x, y = 2600, 520   # campamento
    for X, Y, c in ((x-75, y-25, '#e8782a'), (x+75, y-15, '#3f7fd0')):
        z = hc(X, Y); [bloque(X, Y+s*(32-k*8), z+k*11+(s < 0)*.4, 80, 16, 12, c if k % 3 else 'lana') for k in range(5) for s in (-1, 1)]; [bloque(X+RNG.randrange(-7, 8)*5, Y+s*RNG.choice((8, 16)), z+46+s*.3+_*.7, 10, 8, 2, 'nieve') for s in (-1, 1) for _ in range(3)]
        [bloque(X+a*52, Y+b*40, z, 5, 5, 8, 'tronco') for a in (-1, 1) for b in (-1, 1)]
    X, Y = x, y+30; z = hc(X, Y); [bloque(X+a*14, Y+b*14, z, 24 if b == 0 else 8, 8 if b == 0 else 24, 8, 'tronco') for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]; B(glow(3)).add(tr(cbox(16, 16, 6, 1), X, Y, z), '#ff8a2a'); [bloque(X+a, Y+b, z, w, d, 12, 'tronco', 'tabla') for a, b, w, d in ((0, 45, 50, 12), (-48, 10, 12, 40))]; DATA['fuego'].append([X, Y, 10]); luz(X, Y, 170, '255,160,70', .24); lamp(X, Y, z+30, '#ff9a40', 1.6, 8)
    X, Y = x+5, y-95; z = hc(X, Y); bloque(X, Y, z, 24, 24, 10, 'roca2', 'nieve'); bloque(X, Y, z+10, 7, 7, 130, 'tronco'); bloque(X, Y, z+140, 10, 10, 6, 'oro'); [bloque(X+8+k*10, Y+round(math.sin(k*.9)*3)*2, z+96+k*.3, 10, 26, 4, '#d8403a' if (k//2) % 2 == 0 else 'lana') for k in range(7)]   # bandera de la cumbre
    X, Y = x+110, y+70; z = hc(X, Y); bloque(X, Y, z, 32, 32, 22, 'nieve'); bloque(X, Y, z+22, 22, 22, 18, 'nieve'); bloque(X, Y+1, z+20, 26, 26, 5, '#d8403a'); bloque(X+4, Y+17, z+18, 7, 14, 4, '#d8403a'); bloque(X, Y+14, z+32, 5, 12, 4, '#f08a2a'); [bloque(X+a, Y+8, z+40, 4, 4, 1.5, '#1a1518') for a in (-5, 5)]; bloque(X, Y-3, z+40, 18, 18, 9, '#3a3d45'); bloque(X, Y-3, z+40, 26, 26, 2, '#3a3d45'); [bloque(X+s*(20+k*6), Y+k*2, z+20+k*2, 6, 4, 4, 'tronco') for s in (-1, 1) for k in range(3)]   # muñeco de nieve
    X, Y = x-130, y+60; z = hc(X, Y); [bloque(X, Y+s*11, z+2, 70, 5, 4, '#c8443a') for s in (-1, 1)]; [bloque(X+k*14, Y, z+6, 9, 30, 3, 'tabla') for k in range(-2, 3)]; bloque(X-10, Y, z+9, 26, 20, 15, '#3f8a5a'); bloque(X+16, Y+2, z+9, 16, 16, 11, '#e8a82a'); [bloque(X+40+k*8, Y+(k % 2)*3, z+2, 8, 3, 2, '#d8b888') for k in range(5)]   # trineo cargado
    X = 2600; Y0 = 600   # escalera de tablas con pasamanos hasta la boca de la mina
    for k in range(0, 44):
        Y = Y0+k*10; xq = X-5*round(k*k*.0215)+5*round(math.sin(k*.2)*2); z = max(hc(xq+a, Y+b) for a in (-22, 0, 22) for b in (-3, 3)); bloque(xq, Y, z+.5, 44, 7, 4, 'tabla'); k % 6 == 0 and [bloque(xq+s*25, Y, z, 6, 6, 24, 'tronco', 'nieve' if TIP[int(xq)//U, int(Y)//U] == 'nieve' else 'tronco') for s in (-1, 1)]; [bloque(xq+s*25, Y, z+18, 2.5, 10, 2.5, '#d8b888') for s in (-1, 1)]
    for P_ in (((2600, 435), (2650, 300), (2720, 200), (2735, 130)), ((2540, 590), (2470, 640), (2400, 660), (2330, 600))):   # huellas en la nieve
        L = LineString(P_); n_ = int(L.length/15)
        for k in range(n_):
            p, q = L.interpolate(k*15), L.interpolate(k*15+2); a = math.atan2(q.y-p.y, q.x-p.x); u, v = p.x-math.sin(a)*(6 if k % 2 else -6), p.y+math.cos(a)*(6 if k % 2 else -6); TIP[int(u)//U, int(v)//U] == 'nieve' and bloque(u//5*5+2.5, v//5*5+2.5, hc(u, v), 5, 5, .5, '#a9bed8')
    for k, n_ in D0.items():   # solo adorno: ni choca ni cambia los datos, salvo la hoguera y su luz
        if k in ('sol', 'wall'): del DATA[k][n_:]
    RNG.setstate(st); NR.bit_generator.state = ns
# ---------------------------------------------------------------- rincones: una escena de bloques en cada hueco del bosque
def disco(x, y, z, R, h, p, q=10, top=None, m=None):   # rodaja redonda de bloques, por filas
    n = int(R//q)
    for b in range(-n, n+1):
        w = int(math.sqrt(max(0, R*R-(b*q)**2))//q); bloque(x, y+b*q, z, (2*w+1)*q, q, h, p, top, m)
def dibujo(x, y, z, F, C, q=13, h=3):   # dibujo de píxeles en el suelo: filas de letras y su color
    for j, f in enumerate(F):
        for i, c in enumerate(f): c in C and bloque(x+(i-(len(f)-1)/2)*q, y+(j-(len(F)-1)/2)*q, z, q-.6, q-.6, h, C[c], t=4.4)
def farolillo(x, y, z, c='#e8483a'): bloque(x, y, z, 12, 12, 13, c, t=4); bloque(x, y, z+13, 8, 8, 2, '#2a1c16', t=4); bloque(x, y, z+15, 4, 4, 2, 'oro', t=4); luz(x, y, 80, '255,150,90', .16)
def cajon(x, y, z=0, s=24, p='tabla'): bloque(x, y, z, s, s, s*.8, p); [bloque(x+a*(s/2-2), y, z+.2, 4, s+.6, s*.8+.8, 'tronco', t=4) for a in (-1, 1)]; sol(x, y, s*.62) if z == 0 else None
def rincones():
    ag = mat('aguab', .05, noise=.02, ao=.25, coat=1); PH = np.array([lin(c) for c in ('#5fc0d8', '#74cfe2', '#50b0ca', '#e8fcff')])
    def charco(x, y, w, d, z=1): cara((x-w/2, y-d/2, z), (w, 0, 0), (0, d, 0), PH[NR.choice(4, round(w/5)*round(d/5), p=[.45, .3, .2, .05])], round(w/5), round(d/5), ag)
    # molino de agua: casa de tablas con tejado de pizarra; la rueda va en su foso y el juego le mueve las palas
    seed(301); x, y = 662, 1930; casab(x, y, 4, 3, 'tejaz', 'tabla'); [bloque(x+112+s*0, y+s*62, -20, 40, 12, 60, 'roca2', 'adoquin') for s in (-1, 1)]; bloque(x+92, y, 0, 24, 16, 34, 'tronco'); bloque(x+118, y, 34, 60, 9, 9, 'tronco')
    [bloque(x+118+s*17, y, 30, 5, 112, 8, 'tronco', '#8a5c34') for s in (-1, 1)]; bloque(x+118, y, 41, 14, 14, 4, 'oro'); wall(x+82, y-66, 60, 132)
    for a, b in ((-70, 86), (-44, 92), (-60, 108)): bloque(x+a, y+b, 0, 24, 18, 14, 'lana', '#e8dcbc'); bloque(x+a, y+b, 14, 8, 6, 5, '#c8a868'); sol(x+a, y+b, 13)
    bloque(x+20, y+100, 0, 50, 30, 10, 'tabla'); [bloque(x+20+a*30, y+100, 0, 6, 26, 22, 'tronco') for a in (-1, 1)]; [bloque(x+8+k*12, y+100, 10, 10, 22, 6, 'oro') for k in range(3)]; solcaja(x+20, y+100, 64, 30)
    # calabaza-casa: gajos de naranja, rabo con zarcillo, porche con farol, y su calabazar alrededor
    seed(302); x, y = 560, 2500
    for lv, (R_, z) in enumerate(((66, 0), (80, 14), (86, 28), (86, 46), (80, 64), (68, 80), (48, 92))):
        n = int(R_//10)
        for a in range(-n, n+1):
            for b in range(-n, n+1):
                r = math.hypot(a*10, b*9.4); gj = abs(math.sin(math.atan2(b, a)*5))**.5
                if r > R_*(.86+.14*gj) or r < R_-40 and lv < 6: continue
                h_ = 18 if lv < 5 else 14; su = gj < .62 and r > 18; bloque(x+a*10, y+b*10, z, 10, 10, h_-(6 if su else 0), '#b4541a' if su else '#e27a26' if gj < .86 else '#f0963a', t=5)
    [bloque(x+k*4, y-k*3, 104+k*9, 20-k*2, 20-k*2, 10, 'hv') for k in range(4)]; [bloque(x+24+k*9, y-16-round(6*math.sin(k*1.1)), 106-k*3, 9, 7, 5, 'cactus') for k in range(6)]; [bloque(x-34+a*9, y+18+b*9, 104, 9, 9, 4, 'hv') for a, b in ((0, 0), (1, 0), (0, 1), (-1, 0), (0, -1), (-2, 0), (1, -1))]
    bloque(x, y+92, 0, 54, 26, 8, 'tabla'); bloque(x, y+88, 50, 66, 34, 6, 'tejam'); [bloque(x+s*28, y+102, 8, 6, 6, 42, 'tronco') for s in (-1, 1)]; B(glow(3)).add(tr(cbox(20, 8, 1, .2), x, y+108, 8), '#ffd078'); luz(x, y+110, 130, '255,190,100', .16); solmasa(shapely.Point(x, y).buffer(92), 30); solcaja(x, y+92, 60, 26)
    for a, b, c in ((-118, 40, 26), (-96, 74, 20), (-130, -20, 22), (112, 60, 28), (128, 18, 18), (88, 92, 20), (-110, -70, 24), (104, -78, 26), (134, -40, 16)): X, Y = x+a, y+b; [bloque(X+RNG.choice((-15, -10, 10, 15)), Y+RNG.choice((-15, -10, 10, 15)), 0, 10, 10, 5, 'hv') for _ in range(5)]; calabaza(X, Y, s=c)
    bloque(x-60, y+116, 0, 5, 5, 40, 'tronco'); bloque(x-60, y+116, 40, 40, 14, 5, 'tabla'); bloque(x-60, y+116, 45, 10, 8, 1, '#e8842a', t=4)
    # corro de setas gigantes, con sus setitas y un banco de tronco
    seed(303); x, y = 330, 2910
    for X, Y, R_, H, c, p in ((x-62, y-40, 74, 90, '#d8382e', '#fff4e4'), (x+72, y-58, 56, 64, '#b07a42', '#d8a870'), (x+48, y+62, 66, 78, '#8a4ac8', '#e8d0ff'), (x-74, y+78, 46, 50, '#e88a2a', '#fff0c8')):
        bloque(X, Y, 0, 28, 28, H, 'lana'); [disco(X, Y, H+k*9, R_*q_, 9, c) for k, q_ in enumerate((1, .94, .8, .58))]; L_ = []
        for _ in range(60):
            a, r = RNG.uniform(0, TAU), RNG.uniform(.15, .86)*R_; u, v = round(math.cos(a)*r/10)*10, round(math.sin(a)*r/10)*10; k = sum(math.hypot(u, v) < R_*q_-4 for q_ in (1, .94, .8, .58))
            if k and all(math.hypot(u-a_, v-b_) > 27 for a_, b_ in L_): L_.append((u, v)); w = RNG.choice((10, 20)); bloque(X+u, Y+v, H+k*9, w, w, 2, p)
        solmasa(shapely.Point(X, Y).buffer(R_*.92), 26); luz(X, Y, R_*1.5, {'#8a4ac8': '190,120,255', '#d8382e': '255,120,90'}.get(c, '255,190,110'), .1)
    for _ in range(26):
        a, r = RNG.uniform(0, TAU), RNG.uniform(108, 150); X, Y = x+math.cos(a)*r, y+math.sin(a)*r; c = RNG.choice(['#d8382e', '#b07a42', '#8a4ac8', '#e88a2a', '#f4ead8']); h = RNG.choice((10, 15, 20)); bloque(X, Y, 0, 5, 5, h, 'lana'); bloque(X, Y, h, 15, 15, 5, c); bloque(X, Y, h+5, 5, 5, 3, '#fff4e4')
    bloque(x+4, y+8, 0, 44, 16, 14, 'tronco', 'tabla'); solcaja(x+4, y+8, 44, 16)
    # casa en obras: cimiento, muros a medias, andamio, palés de bloques por colores, planos y una grúa de madera
    seed(304); x, y = 1285, 2950; bloque(x, y, 0, 200, 160, 8, 'roca', 'tabla'); W = []
    for a in range(-4, 5):
        for s in (-1, 1): W += [(x+a*22, y+s*72, 1 if s > 0 else 5-abs(a+2)//2, a, s)]
    for b in range(-2, 3):
        for s in (-1, 1): W += [(x+s*88, y+b*24, 3+(b < 0)*1-(b > 1)*2 if s < 0 else 1+(b < 0)*2, b, s*3)]
    for X, Y, n, a, s in W:
        if s == 1 and abs(a) < 2: continue
        for k in range(max(1, n)): bloque(X, Y, 8+k*20, 22, 24 if abs(s) == 3 else 20, 20, 'ladrillo' if (a+k) % 5 else 'yeso')
    [bloque(x+a*88, y+b*72, 8, 14, 14, 112 if b < 0 else 60, 'tronco') for a in (-1, 1) for b in (-1, 1)]; bloque(x, y-72, 108, 196, 10, 10, 'tronco'); bloque(x-20, y, 20, 8, 140, 8, 'tronco')
    [bloque(x-70+k*13, y-46, 8, 13, 34, 8+k*8, 'tabla') for k in range(4)]; bloque(x+44, y-34, 8, 50, 30, 18, 'tronco', 'tabla'); bloque(x+36, y-36, 26, 14, 10, 7, '#d8403a', t=4); bloque(x+54, y-30, 26, 10, 14, 1, '#f4ead8', t=4); [bloque(x-60+a, y+b, 8, 24, 16, 12, '#d8d0c0', '#eee8da') for a, b in ((0, 22), (6, 40), (26, 28))]; bloque(x+40, y+30, 8, 40, 26, 12, '#5a626c', '#a8a49c')
    [bloque(x+a*50, y-104, 0, 7, 7, 96, 'tronco') for a in (-2, -1, 0, 1, 2)]; bloque(x, y-100, 60, 210, 26, 5, 'tabla'); bloque(x-40, y-100, 65, 20, 16, 12, 'ladrillo'); bloque(x+30, y-100, 65, 14, 14, 10, '#8a929c'); [bloque(x+90+k*6, y-86+k*9, 60-k*10, 16, 5, 4, 'tabla') for k in range(6)]
    for i, (a, b, p) in enumerate(((-140, 40, 'ladrillo'), (-140, 90, 'yeso'), (-94, 118, 'tejaz'), (130, 96, 'tabla'), (142, 40, 'roca'))):   # palés
        X, Y = x+a, y+b; bloque(X, Y, 0, 44, 44, 6, 'tronco', 'tabla'); [bloque(X+u*20-10+.0, Y+v*20-10, 6+k*19, 19, 19, 19, p) for u in (0, 1) for v in (0, 1) for k in range(1+(u+v+i) % 2)]; solcaja(X, Y, 44, 44)
    bloque(x+20, y+122, 0, 60, 36, 22, 'tronco', 'tabla'); bloque(x+20, y+122, 22, 46, 28, 1, '#2f6fb0'); [bloque(x+20+a, y+122+b, 23, w, d, .6, '#e8f4ff', t=3) for a, b, w, d in ((0, -8, 30, 1.6), (0, 8, 30, 1.6), (-15, 0, 1.6, 17), (15, 0, 1.6, 17), (0, 2, 1.6, 12))]; solcaja(x+20, y+122, 60, 36)
    X, Y = x+140, y-60; bloque(X, Y, 0, 40, 40, 12, 'roca2'); bloque(X, Y, 12, 16, 16, 128, 'tronco'); [bloque(X-52, Y+a, 140, 160, 5, 6, '#e8a82a') for a in (-8, 8)]; [bloque(X-124+k*16, Y, 141, 4, 14, 4, '#e8a82a') for k in range(10)]; bloque(X+36, Y, 134, 24, 24, 20, 'roca'); solcaja(X, Y, 40, 40)
    wall(x-102, y-84, 204, 20); wall(x-102, y-84, 24, 166); wall(x+78, y-84, 24, 166); wall(x-102, y+62, 74, 22); wall(x+28, y+62, 74, 22); wall(x-108, y-116, 216, 32)
    # casa del árbol: tronco enorme, plataforma a su alrededor, cabaña con tejado, matas de hojas en las esquinas y escala de cuerda
    seed(305); x, y = 1830, 2990; bloque(x, y, 0, 90, 90, 78, 'tronco'); [bloque(x+a*52, y+b*52, 0, 24, 24, 20+10*(a*b > 0), 'tronco') for a in (-1, 1) for b in (-1, 1)]
    [bloque(x-105+k*15, y, 78, 14.4, 200-(20 if k in (0, 14) else 0), 6, 'tabla') for k in range(15)]; bloque(x+36, y-30, 84, 76, 76, 66, 'tronco'); [B(glow(.4)).add(tr(cbox(w, w, .6+k*.3, .1), x+36, y-30, 150), c) for k, (w, c) in enumerate(((76, '#5c3f25'), (62, '#c49a62'), (48, '#a8804c'), (34, '#c49a62'), (20, '#a8804c'), (8, '#d8b078')))]
    X, Y = x-50, y-36; bloque(X, Y, 84, 84, 90, 46, 'tabla'); [bloque(X, Y+s*(48-k*12), 124+k*11+(s < 0)*.4, 104, 24, 11, 'tejav') for k in range(5) for s in (-1, 1)]; bloque(X, Y, 178, 104, 12, 6, 'tejav'); bloque(X+20, Y+60, 84, 24, 6, 34, '#5a3a20'); luz(X+20, Y+70, 90, '255,200,120', .14)
    for a, b, R_ in ((104, -96, 2), (112, 74, 2), (-112, 92, 1), (0, -112, 1), (-120, -100, 1)): copab(x+a, y+b, 92, 'hv', R_, 400+a)
    [bloque(x+q*103, y+20, 84, 4, 150, 14, '#d8b888', t=4) for q in (-1, 1)]; [bloque(x+s*62, y+98, 84, 80, 4, 14, '#d8b888', t=4) for s in (-1, 1)]
    [bloque(x, y+104+k*7, 74-k*13, 34, 5, 4, 'tabla') for k in range(6)]; [bloque(x+s*16, y+122, 0, 3, 40, 30, '#d8b888', t=4) for s in (-1, 1)]; bloque(x+40, y+56, 84, 34, 24, 14, 'tronco', 'tabla'); bloque(x+40, y+56, 98, 10, 10, 6, '#e8383a'); bloque(x+66, y+30, 84, 18, 18, 14, 'tabla'); [farolillo(x+a, y+b, 98, '#ffd070') for a, b in ((-96, 94), (96, 94))]; wall(x-108, y-104, 216, 208)
    # observatorio: torre blanca y redonda, cúpula azul abierta por una ranura y catalejo de latón; al lado, la rosa de estrellas
    seed(306); x, y = 1270, 290; disco(x, y, 0, 84, 12, 'roca', top='adoquin'); disco(x, y, 12, 74, 60, 'yeso')
    for k, R_ in enumerate((74, 70, 62, 50, 34, 14)):
        n = int(R_//10)
        for b in range(-n, n+1):
            w = int(math.sqrt(max(0, R_*R_-(b*10)**2))//10)
            for a in range(-w, w+1):
                if abs(a-b*-1) < 2 and a-b > 1: bloque(x+a*10, y+b*10, 70, 10, 10, 3, '#1c2238'); continue
                bloque(x+a*10, y+b*10, 72+k*11, 10, 10, 11, 'oro' if k == 0 and (a+b) % 4 == 0 else 'tejaz')
    [bloque(x+k*7, y-k*7, 88+k*7, 17+(k > 7)*5, 17+(k > 7)*5, 13, 'oro' if k % 4 else '#8a5a2a') for k in range(2, 13)]; bloque(x+13*7, y-13*7, 182, 18, 18, 8, '#8fdcf8'); solmasa(shapely.Point(x, y).buffer(88), 30); bloque(x, y+84, 12, 30, 8, 36, 'tronco'); luz(x, y+100, 110, '255,205,130', .13)
    disco(x+132, y+76, 0, 76, 3, 'roca2', 12, 'adoquin'); disco(x+132, y+76, 3, 64, 2, '#26305c', 12); dibujo(x+132, y+76, 5, ('.....d.....', '.....o.....', '..a..o..a..', '...a.o.a...', '....ooo....', 'dooooWooood', '....ooo....', '...a.o.a...', '..a..o..a..', '.....o.....', '.....d.....'), {'o': '#f2c23a', 'W': '#ffffff', 'a': '#8fd0ff', 'd': '#e8483a'}, 12); bloque(x-104, y+80, 0, 50, 14, 12, 'tronco', 'tabla'); solcaja(x-104, y+80, 50, 14)
    # serrería: cobertizo a medio techar, banco con sierra (el disco lo gira el juego), troncos apilados, tablas y serrín
    seed(307); x, y = 1755, 520; bloque(x, y, 0, 180, 130, 4, 'tierra', '#c8a878'); [bloque(x+a*84, y+b*58, 0, 9, 9, 84, 'tronco') for a in (-1, 0, 1) for b in (-1, 1)]; [bloque(x-88+q*10+4, y-46+b*13, 86+b*5, 9.4, 14, 5, 'tabla') for q in range(18) for b in range(4)]
    bloque(x+4, y+34, 4, 120, 34, 24, 'tronco', 'tabla'); bloque(x+44, y+34, 28, 44, 20, 14, 'tronco', '#c49a62'); bloque(x+4, y+34, 28, 5, 30, .6, '#1c1a20', t=4); [bloque(x+a, y+b, 4, 5, 5, 1, '#f0d8a0') for a, b in [(RNG.randrange(-14, 14)*5, RNG.randrange(3, 13)*5) for _ in range(60)]]; solcaja(x+4, y+34, 120, 34)
    for k in range(4): bloque(x-118, y-20+k*22, 0, 90, 20, 18, 'tronco'); [bloque(x-118+s*45, y-20+k*22, 3, 2, 14, 12, '#c49a62') for s in (-1, 1)]
    for k in range(3): bloque(x-118, y-9+k*22, 18, 86, 20, 18, 'tronco'); [bloque(x-118+s*43, y-9+k*22, 21, 2, 14, 12, '#c49a62') for s in (-1, 1)]
    solcaja(x-118, y+13, 92, 88); [bloque(x+124+(k % 2)*3, y-10+a*13, k*7, 60, 12, 6, 'tabla') for k in range(5) for a in range(-2, 3)]; solcaja(x+125, y-10, 62, 64); bloque(x+112, y+66, 0, 28, 28, 22, 'tronco', '#c49a62'); bloque(x+116, y+62, 22, 5, 30, 5, 'tabla', t=4); bloque(x+116, y+50, 22, 20, 8, 9, '#c0c8d2', t=4); sol(x+112, y+66, 17); wall(x-90, y-64, 180, 12)
    # galería de mosaicos: cuatro dibujos de píxeles en el suelo, con marco y farolas; en el último faltan piezas
    seed(308); x, y = 2865, 1565; C = {'r': '#d8382e', 'p': '#ff8a8a', 'k': '#2a2430', 'a': '#ffd23a', 'n': '#f08a2a', 'b': '#58b8f0', 'w': '#fbf8f2', 'c': '#8fd8f8', 'm': '#8a5a34', 'g': '#5aa838', 'h': '#8a929c', 'f': '#2f6a9c', 'v': '#7a4ac0'}
    for a, b, F in ((-84, -78, ('fffffffff', 'ffrrfrrff', 'frprrrrrf', 'frrrrrrrf', 'frrrrrrrf', 'ffrrrrrff', 'fffrrrfff', 'ffffrffff', 'fffffffff')), (84, -78, ('vvvvvvvvv', 'vvvvvvcwv', 'vvvvvcwcv', 'vvvvcwcvv', 'vavcwcvvv', 'vvaacvvvv', 'vvmaavvvv', 'vmvvvavvv', 'vvvvvvvvv')), (-84, 84, ('ccccccccc', 'cccaaaccc', 'cccakancc', 'cccaaaccc', 'cacaaaaac', 'caaaaaaac', 'ccaaaaacc', 'bbbbbbbbb', 'bfbbfbbfb')), (84, 84, ('kkkkkkkkk', 'kkkkakkkk', 'kkkaaakkk', 'kaaaaaaak', 'kkaaaaakk', 'kkkaaa...', 'kkaak....', 'kaakk....', 'kkkk.....'))):
        X, Y = x+a, y+b; bloque(X, Y, 0, 138, 138, 3, 'roca2', 'adoquin'); dibujo(X, Y, 3, F, C)
    [bloque(x+84+a, y+84+b, 3+k, 12, 12, 4, c, t=4) for a, b, k, c in ((34, 34, 0, '#ffd23a'), (36, 36, 4, '#ffd23a'), (18, 48, 0, '#2a2430'), (46, 14, 0, '#2a2430'), (48, 16, 4, '#2a2430'), (45, 15, 8, '#ffd23a'))]; bloque(x, y, 0, 26, 26, 14, 'roca', 'adoquin'); farolb(x, y, 60)
    for s in (-1, 1): bloque(x+s*176, y, 0, 14, 60, 12, 'tronco', 'tabla'); solcaja(x+s*176, y, 14, 60)
    # excavación: la zanja con cuerdas, el esqueleto de bloques a medio salir, criba, herramientas y toldo
    seed(309); x, y = 2220, 2930
    for a in range(-6, 7):
        for b in range(-4, 5): (abs(a) < 6 or abs(b) < 4) and bloque(x+a*20, y+b*20, 0, 20, 20, 1.2, 'arena2' if RNG.random() < .7 else 'tierra')
    [bloque(x+a*128, y+b*90, 0, 6, 6, 22, 'tronco') for a in (-1, 0, 1) for b in (-1, 1)]; [bloque(x, y+s*90, 16, 256, 1.6, 1.6, '#f4ead8', t=6) for s in (-1, 1)]; [bloque(x+s*128, y, 16, 1.6, 180, 1.6, '#f4ead8', t=6) for s in (-1, 1)]; HU = '#f2ead4'
    for k in range(20): u = k/19; X, Y = x-92+u*170, y+14*math.sin(u*5.2)-6; w = 12-abs(u-.55)*8; bloque(round(X/2)*2, round(Y/2)*2, 1, 7.4, w, 8+w*.4, HU, t=3)   # espinazo
    for k in range(6): X = x-22+k*16; L_ = (34, 42, 46, 44, 36, 26)[k]; Y0 = y+14*math.sin((X-x+92)/170*5.2)-6; [bloque(X+q_*1.6, Y0+s*(8+q_*L_/5), 1, 5, L_/5+1, 9-q_*1.2, HU, t=3) for s in (-1, 1) for q_ in range(5)]
    X, Y = x+96, y-22; bloque(X, Y, 1, 44, 36, 18, HU); bloque(X+30, Y+2, 1, 26, 26, 13, HU); bloque(X+4, Y-8, 19, 10, 9, .8, '#4a3a2c', t=4); [bloque(X+20+q_*8, Y+s*14+2, 1, 5, 5, 6, '#ffffff', t=4) for q_ in range(3) for s in (-1, 1)]; [bloque(X-20, Y+s*20, 6, 14, 7, 12, HU, t=4) for s in (-1, 1)]
    for a, b, s in ((-34, 44, 1), (44, 50, 1), (-34, -52, -1), (42, -52, -1)): [bloque(x+a+q_*5, y+b+s*q_*5, 1, 7, 12, 7, HU, t=4) for q_ in range(4)]
    X, Y = x-150, y-40; [bloque(X+a*26, Y+b*34, 0, 5, 5, 60, 'tronco') for a in (-1, 1) for b in (-1, 1)]; [bloque(X-24+k*12, Y, 62+(k % 2)*2, 12, 78, 4, ['#e8a82a', 'lana'][k % 2]) for k in range(5)]; cajon(X+4, Y+66, s=26); bloque(x-60, y+112, 0, 40, 30, 16, 'tabla', '#d8c08a'); solcaja(x-60, y+112, 40, 30); bloque(x+20, y+108, 0, 5, 40, 4, 'tronco'); bloque(x+20, y+88, 0, 22, 7, 7, '#8a929c', t=4); cajon(x+80, y+112, s=22); solmasa(sbox(X-30, Y-38, X+30, Y+38), 24)
    # casa de té entre cerezos: tejado verde de dos alturas, estanque con puente rojo, linternas de papel y jardín de arena rastrillada
    seed(310); x, y = 255, 1380; bloque(x, y, 0, 150, 120, 14, 'roca2', 'tabla'); bloque(x, y-6, 14, 116, 84, 52, 'yeso'); [bloque(x+a*68, y+b*52, 14, 8, 8, 54, '#a8342c') for a in (-1, 0, 1) for b in (-1, 1)]
    for k, (w, d) in enumerate(((172, 142), (156, 124), (136, 104), (112, 82))): bloque(x, y, 66+k*9, w, d, 9, 'tejav')
    bloque(x, y, 102, 80, 50, 16, 'yeso'); [bloque(x, y, 118+k*9, w, d, 9, 'tejav') for k, (w, d) in enumerate(((110, 80), (92, 60), (70, 38), (44, 14)))]; bloque(x, y, 154, 60, 8, 7, '#a8342c'); [bloque(x+a*84, y+b*69, 75, 14, 14, 9, 'oro') for a in (-1, 1) for b in (-1, 1)]; [farolillo(x+a*62, y+76, 30) for a in (-1, 1)]; wall(x-76, y-61, 152, 122)
    X, Y = x+124, y+90; R_ = [(a, b) for a in range(-4, 5) for b in range(-2, 3) if (a/4.4)**2+(b/2.5)**2 <= 1]; [charco(X+a*20, Y+b*20, 20, 20, 1.5) for a, b in R_]
    for a in range(-5, 6):
        for b in range(-3, 4): (a, b) not in R_ and any((a+c, b+d) in R_ for c, d in ((1, 0), (-1, 0), (0, 1), (0, -1))) and RNG.random() < .8 and bloque(X+a*20, Y+b*20, 0, 20, 20, RNG.choice((5, 8, 10)), 'roca')
    [bloque(X-10+a*9, Y, 6+10-abs(a)*1.6, 9, 34, 5, '#c8382e') for a in range(-6, 7)]; [bloque(X-10+a*9, Y+s*18, 14+10-abs(a)*1.6, 9, 4, 7, '#a8281e') for a in range(-6, 7) for s in (-1, 1)]; [bloque(X+a, Y+b, 2, 10, 10, 1.6, 'cactus') for a, b in ((52, 14), (60, -12), (-62, 22), (40, -26))]; bloque(X+52, Y+14, 3.6, 5, 5, 4, '#ff9ac4')
    X, Y = x-20, y+132; bloque(X, Y, 0, 110, 60, 3, 'roca2', 'arena'); [bloque(X, Y-22+k*9, 3, 102, 3, 1.2, '#d6bd7c', t=5) for k in range(6)]; [bloque(X+a, Y+b, 3, w, w, h, 'roca', 'hierba') for a, b, w, h in ((-26, -6, 20, 14), (30, 8, 14, 9), (-6, 14, 10, 6))]
    # estación del volcán: tienda blanca, antena con plato, sonda perforadora, sismógrafo y cables hasta los sensores
    seed(311); x, y = 1032, 510; [bloque(x-30, y-34+s*(34-k*9), k*12+(s < 0)*.4, 96, 18, 13, '#f0f2f4' if k % 2 else '#d8dde2') for k in range(5) for s in (-1, 1)]; bloque(x-30, y-34, 60, 96, 8, 3, '#e8602c'); solcaja(x-30, y-34, 98, 84)
    X, Y = x+66, y-46; bloque(X, Y, 0, 30, 30, 10, 'roca2'); bloque(X, Y, 10, 7, 7, 80, '#b8c0ca'); disco(X, Y, 90, 27, 5, '#e8ecf0', 6); disco(X, Y, 95, 20, 1, '#b8c4d0', 6); bloque(X, Y, 95, 5, 5, 20, '#e8483a', t=4); sol(X, Y, 20)
    X, Y = x+40, y+56; [bloque(X+a*22, Y+b*22, 0, 8, 8, 84, '#e8a82a') for a in (-1, 1) for b in (-1, 1)]; [bloque(X, Y+s*22, 80, 52, 6, 6, '#e8a82a') for s in (-1, 1)]; [bloque(X+s*22, Y, 80, 6, 52, 6, '#e8a82a') for s in (-1, 1)]; bloque(X, Y, 2, 14, 14, 86, '#7a828c'); bloque(X, Y, 88, 24, 24, 12, '#3a3d45'); bloque(X, Y, 0, 40, 40, 2, '#1c1a20'); B(glow(2.4)).add(tr(cbox(12, 12, 1, .2), X+12, Y+12, 2), '#ff7a2a'); solcaja(X, Y, 56, 56)
    X, Y = x-50, y+56; bloque(X, Y, 0, 54, 28, 20, '#7a828c', '#5a626c'); bloque(X-10, Y, 20, 24, 18, 3, '#f4f0e0'); [bloque(X-20+k*4, Y+(3 if k % 3 else -4)*(-1)**k, 23, 3, 3, .8, '#d8382e', t=3) for k in range(6)]; bloque(X+16, Y, 20, 14, 18, 12, '#3a3d45'); B(glow(2)).add(tr(cbox(10, 10, 1, .2), X+16, Y, 32), '#5af08a'); solcaja(X, Y, 54, 28)
    for a, b in ((-104, 20), (-90, 96), (104, 10), (0, 112)): bloque(x+a, y+b, 0, 14, 14, 10, '#e8602c'); B(glow(4)).add(tr(cbox(5, 5, 3, .3), x+a, y+b, 10), '#ff4a3a'); [bloque(x+a+(x-50-x-a)*u_, y+b+(y+56-y-b)*u_, 0, 4, 4, 2, '#1a1a20', t=4) for u_ in np.linspace(.08, .9, 24)]
    cajon(x-104, y-60, s=26); cajon(x-104, y-32, s=20)
    # caravana: jaima a rayas, alfombras, cojines, tetera y un camello de bloques echado
    seed(312); x, y = 2230, 2520; [bloque(x-40, y-40+k*12-24, 40+(18-abs(k-2)*8), 110, 12, 5, ['#d8403a', 'lana', '#e8a82a', 'lana', '#d8403a'][k]) for k in range(5)]; [bloque(x-40+a*50, y-40+b*30, 0, 5, 5, 40, 'tronco') for a in (-1, 1) for b in (-1, 1)]; solcaja(x-40, y-40, 110, 62)
    bloque(x-30, y+36, 0, 100, 62, 1.6, '#a8342c'); bloque(x-30, y+36, 1.6, 84, 46, .8, '#e8b83a'); bloque(x-30, y+36, 2.4, 72, 34, .8, '#2f6a9c'); [bloque(x-30+a*18, y+36, 3.2, 12, 12, .8, c, t=4) for a, c in ((-1, '#f4ead8'), (0, '#d8403a'), (1, '#f4ead8'))]; [bloque(x-30+a, y+36+b, 2, 18, 18, 7, c) for a, b, c in ((-60, 0, '#8a4ac8'), (58, -12, '#e8782a'), (4, 40, '#3f9a8a'))]; bloque(x-12, y+30, 4, 9, 9, 10, 'oro', t=4)
    X, Y = x+70, y-14; bloque(X, Y, 0, 64, 34, 26, '#c89a5a'); bloque(X-6, Y, 26, 28, 24, 16, '#b88a4c'); bloque(X-6, Y, 24, 34, 38, 6, '#d8403a'); bloque(X+38, Y, 8, 16, 14, 34, '#c89a5a'); bloque(X+50, Y, 38, 26, 16, 14, '#c89a5a'); [bloque(X+44, Y+s*8, 52, 5, 5, 4, '#a87a40', t=4) for s in (-1, 1)]; [bloque(X+54, Y+s*6, 52, 3, 3, .8, '#1a1518', t=3) for s in (-1, 1)]; solcaja(X+10, Y, 88, 36); [cajon(x+a, y+b, s=c) for a, b, c in ((62, 48, 24), (88, 54, 18))]
# ---------------------------------------------------------------- piezas: copas, animales y aldeanos de cubos (miran a +x)
def bicho(c, L, W, H, pata='#3a2c24', cab=None, hoc='#f0c0b0'):
    [bloque(a*(L/2-6), b*(W/2-5), 0, 9, 9, 14, pata, t=4.5) for a in (-1, 1) for b in (-1, 1)]; bloque(0, 0, 13, L, W, H, c, t=4.5); bloque(L/2+8, 0, 18+H*.3, 22, W*.68, 19, cab or c, t=4.4); bloque(L/2+20, 0, 20+H*.3, 5, W*.36, 8, hoc); [bloque(L/2+15, s*W*.24, 36.6+H*.3-19+19, 4, 4, 1.2, '#1a1518') for s in (-1, 1)]; [bloque(L/2+2, s*W*.4, 30+H*.3, 7, 6, 5, cab or c) for s in (-1, 1)]
def aldeano(ropa, piel, pelo, gorro=None, s=1):
    [bloque(0, b*8, 0, 13, 13, 16, '#4a3a4e', t=4.4) for b in (-1, 1)]; bloque(0, 0, 14, 18, 32, 22, ropa, t=4.5); [bloque(8, b*20, 22, 26, 9, 10, ropa, t=4.5) for b in (-1, 1)]; [bloque(22, b*20, 22, 7, 9, 10, piel) for b in (-1, 1)]; bloque(0, 0, 36, 27, 27, 24, piel, t=4.5); bloque(-3, 0, 60, 22, 28, 3, pelo, t=4.6); bloque(-13, 0, 40, 4, 28, 21, pelo, t=4.6); [bloque(11, b*6, 59.6, 4, 4, 1, '#1a1518') for b in (-1, 1)]; bloque(15, 0, 44, 5, 6, 8, piel)
    gorro and (bloque(-1, 0, 62, 44, 44, 4, gorro, t=5), bloque(-1, 0, 66, 25, 25, 10, gorro, t=5), bloque(-1, 0, 66, 26, 26, 4, '#8a3a2a'))
def piezas(out):
    for i, k in enumerate(('hv', 'hv', 'hv', 'hp', 'hp', 'hp', 'hn', 'hr', 'ha', 'hc')): copab(130+(i % 4)*260, 130+(i//4)*260, 30, k, 3 if k != 'hp' else 3, 40+i)
    A = [lambda: bicho('lana', 46, 36, 24, '#3a3434', '#3a3434', '#4a4242'), lambda: bicho('#f0a0b0', 44, 30, 18, '#e08a9c', None, '#e07a90'), lambda: (bicho('#f4f0ea', 52, 34, 22, '#4a3a34', '#5a4438', '#f0c8b8'), [bloque(a, b, 35, c, d, 1, '#5a4438') for a, b, c, d in ((-12, 6, 16, 14), (10, -8, 14, 12), (-16, -12, 10, 8))], [bloque(30, s*14, 44, 4, 5, 6, '#e8e0d0') for s in (-1, 1)]), lambda: (bloque(0, 0, 8, 26, 20, 15, '#ffffff', t=4.4), bloque(13, 0, 20, 12, 13, 13, '#ffffff', t=4.4), bloque(21, 0, 24, 7, 8, 5, '#f0a030'), bloque(14, 0, 33, 8, 4, 5, '#e03a3a'), [bloque(-2, s*11, 11, 18, 4, 9, '#eee8dc') for s in (-1, 1)], [bloque(15, s*6, 33, 3, 3, 1, '#1a1518') for s in (-1, 1)]), lambda: (bicho('#e8843a', 40, 22, 15, '#3a2a24', None, '#ffffff'), bloque(-32, 0, 17, 26, 13, 12, '#e8843a', t=4.4), bloque(-47, 0, 18, 8, 11, 10, '#ffffff'))]
    for i, f in enumerate(A): seed(60+i); grupo(f, 65+i*130, 850)
    for i, a in enumerate((('#a8563a', '#d8a078', '#4a2f1c', '#d8b060'), ('#4a7ab0', '#c08a60', '#2a1c16'), ('#6a4a8a', '#e8b890', '#c8c0b8'), ('#4f8a4a', '#8a5a3c', '#1c1410', '#c8a050'))): seed(70+i); grupo(lambda: aldeano(*a), 65+i*130, 980)
    def vagon(o): bloque(0, 0, 6, 62, 42, 8, '#5a626c'); [bloque(0, s*20, 12, 62, 5, 22, '#7a828c') for s in (-1, 1)]; [bloque(s*30, 0, 12, 5, 42, 22, '#7a828c') for s in (-1, 1)]; [bloque(a, b, 14, 12, 12, RNG.choice((16, 20, 24)), RNG.choice(o)) for a in (-20, -7, 7, 20) for b in (-11, 1, 12)]
    for i, o in enumerate((['#4ae0f0', 'roca', 'roca2'], ['oro', 'roca'])): grupo(lambda: vagon(o), 600+i*130, 980)
    def nube(): [bloque(a*20, b*20, 0, 20, 20, 14, '#ffffff', t=20) for a in range(-7, 8) for b in range(-3, 4) if (abs(a) < 6-abs(b)*1.2 or RNG.random() < .3) and abs(a)+abs(b)*1.6 < 8.4]
    seed(91); grupo(nube, 850, 870) ; shoot(out, 0, 0, 1040, 1050, 1.4, 40, alpha=True)
def bloques(out):   # bloques sueltos del combate (12-dibujo.js), 5 celdas de 60: hierba, roca, arenisca, otoño y minerales; cada tesela con su altura para que la luz les dé relieve
    def uno(p, q, alt, hue=0, vena=None):
        bloque(0, 0, 0, 40, 40, 30, p, q); H = NR.integers(0, alt+1, (8, 8))*1.5; borde = np.ones((8, 8), bool); borde[1:-1, 1:-1] = False
        for i in range(8):
            for j in range(8):
                h = H[i, j]+(2.4 if borde[i, j] and hue else 0)
                if h > 0: bloque(-17.5+i*5, -17.5+j*5, 30, 5, 5, h, vena if vena and not borde[i, j] and RNG.random() < .3 else q)
    for i, a in enumerate((('tierra', 'hierba', 2), ('roca', 'roca', 2, 1), ('arena2', 'arena', 1, 1), ('tierra', 'otono', 2), ('roca', 'roca2', 2, 1, 'oro'))): seed(140+i); grupo(lambda: uno(*a), 30+i*60, 30)
    shoot(out, 0, 0, 300, 60, 3, 48, alpha=True)
if __name__ == '__main__': correr('cubos', [terreno_, bosque, aldea, templo, mina, detalles, cumbre, rincones], {'piezas': piezas, 'bloques': bloques}, hide=('sombra_copa',))
