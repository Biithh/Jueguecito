"""La Tierra de Ooo (3200×3200): Reino Helado, Dulce Reino, praderas con el fuerte del árbol, cementerio con la cueva de Marceline y Reino de Fuego.
python ooo.py salida.png [escala] [muestras] [x0,y0,x1,y1]   ·   python ooo.py salida.png piezas   ·   python ooo.py salida.png fuerte"""
from kit import *
W = 3200
CX, CY = 1600, 930   # castillo de chicle
FORT = (775, 1700); FIRE = (1600, 2905); CAVE = (2150, 2050, 900, 490, 2220, 2360)
def P2(): return NR.uniform
def zb(X, b, n, a=34, s=.006): return b + fnoise(X, np.full_like(np.asarray(X, float), b), s, n, 3)*a
def sm(t): t = np.clip(t, 0, 1); return t*t*(3-2*t)
def goteo(X, n): return 13*np.maximum(0, np.sin(np.asarray(X)*.052+3*fnoise(X, np.zeros_like(np.asarray(X, float)), .004, n, 2)))**.7   # el glaseado y la nieve caen en goterones
def B1(X): return zb(X, 640, 11)+goteo(X, 1)*1.6
def B2(X): return zb(X, 1335, 12)+goteo(X, 2)*2.2
def B3(X): return zb(X, 2045, 13, 55)
def B4(X): return zb(X, 2560, 14, 55)
def base_h(X, Y):
    X, Y = np.asarray(X, float), np.asarray(Y, float); lab = lambda b, w: sm((b-Y)/w)
    h = 10*lab(B1(X), 13)+11*lab(B2(X), 15)*1.0; h += fnoise(X, Y, .012, 5, 3)*2.2*(Y > 1330)
    ice = lab(B1(X), 60); h += ice*(4*fnoise(X*.6, Y*1.8, .012, 21, 4)+3)
    fuego = sm((Y-B4(X))/40); h -= fuego*3; return h
def gz(x, y): return float(base_h(np.array([x]), np.array([y]))[0])
def P(x, y): return x, y, gz(x, y)
SPR = ['#ff4d74', '#ffd23f', '#39c5e8', '#a767f0', '#6bdc6e', '#ffffff', '#ff8f3a']
ROAD = LineString([(1600, 1285), (1610, 1360), (1650, 1440), (1640, 1540), (1560, 1650), (1420, 1760), (1290, 1880), (1225, 2010), (1235, 2150), (1320, 2290), (1450, 2400), (1555, 2500), (1600, 2600), (1600, 2700)]).simplify(1)
def suave(L, n=140):   # curva suave por los puntos (Catmull-Rom)
    p = np.array(L.coords); p = np.vstack([2*p[0]-p[1], p, 2*p[-1]-p[-2]]); o = []
    for i in range(1, len(p)-2):
        for t in np.linspace(0, 1, 14, endpoint=False): o.append(.5*((2*p[i])+(-p[i-1]+p[i+1])*t+(2*p[i-1]-5*p[i]+4*p[i+1]-p[i+2])*t*t+(-p[i-1]+3*p[i]-3*p[i+1]+p[i+2])*t**3))
    return LineString(o+[p[-2]])
ROAD = suave(ROAD); ROADN = suave(LineString([(1230, 560), (1300, 610), (1330, 700), (1320, 800), (1300, 900)])); ROADW = suave(LineString([(1560, 1650), (1380, 1640), (1200, 1690), (1040, 1770), (935, 1790)])); ROADE = suave(LineString([(1640, 1540), (1800, 1590), (1980, 1720), (2060, 1900), (2050, 2100), (2060, 2290), (2230, 2290)]))
def ladrillos(L, w, cols, rows=5, z=3, kk=.1, off=0, Lx=26, borde=None):   # calzada de ladrillo que sigue la curva
    n = int(L.length/Lx); wr = w/rows
    for r in range(rows):
        d = -w/2+wr*(r+.5)
        for i in range(n):
            if RNG.random() < .025: continue
            a, b = (i+(r % 2)*.5)*Lx+1.2, (i+1+(r % 2)*.5)*Lx-1.2
            if b > L.length: continue
            q = []
            for t in (a, b):
                p, p2 = L.interpolate(t), L.interpolate(min(t+1, L.length)); p2 = p2 if t+1 <= L.length else p; ux, uy = p2.x-p.x, p2.y-p.y; l = math.hypot(ux, uy) or 1; q.append((p.x, p.y, -uy/l, ux/l))
            k = wr/2-1.1; pts = [(q[0][0]+q[0][2]*(d-k), q[0][1]+q[0][3]*(d-k)), (q[1][0]+q[1][2]*(d-k), q[1][1]+q[1][3]*(d-k)), (q[1][0]+q[1][2]*(d+k), q[1][1]+q[1][3]*(d+k)), (q[0][0]+q[0][2]*(d+k), q[0][1]+q[0][3]*(d+k))]
            m = Polygon(pts); zz = gz(m.centroid.x, m.centroid.y)+z+RNG.uniform(-.8, .8); B(stone()).add(prism(m, zz-7, zz, 1.6), pick(cols, kk))
    if borde:
        for sd in (-1, 1):
            e = L.parallel_offset(w/2+5, 'left' if sd > 0 else 'right'); e = e if e.geom_type == 'LineString' else max(e.geoms, key=lambda g: g.length)
            for i in range(int(e.length/21)):
                p = e.interpolate((i+.5)*21+RNG.uniform(-2, 2)); g = rock(RNG.uniform(6, 9), .6); B(stone()).add(tr(g, p.x, p.y, gz(p.x, p.y)+1), pick(borde, .1))
# ---------------------------------------------------------------- dulces
def virutas(x, y, z, s=1, n=1, R=0):
    for _ in range(n):
        a = RNG.uniform(0, TAU); d = math.sqrt(RNG.random())*R; b = RNG.uniform(0, TAU); L = 4.4*s; px, py = x+math.cos(a)*d, y+math.sin(a)*d; zz = z(px, py) if callable(z) else z
        B(gloss(), True, 'vir').add(tube([(px-math.cos(b)*L, py-math.sin(b)*L, zz+1.2), (px+math.cos(b)*L, py+math.sin(b)*L, zz+1.2)], 1.7*s, 6), pick(SPR, .04))
def cereza(x, y, z, r=9): B(gloss(), True).add(tr(ball(r, 18), x, y, z+r*.7), '#c8102e'); B(leaf(), True).add(tube([(x, y, z+r*1.5), (x+r*.7, y-r*.4, z+r*2.1), (x+r*1.7, y-r*.7, z+r*2.3)], 1.1, 5), '#5b7a2a')
def gominola(x, y, z, r, c): B(gloss(), True).add(tr(lathe([(r, 0), (r*1.03, r*.2), (r*.9, r*.62), (r*.55, r*.95), (r*.1, r*1.08)], 22), x, y, z), jit(c, .05))
def baston(x, y, z, s=1, flip=1, c='#e01f3d'):
    f = flip; striped([(x, y, z), (x, y-14*s, z+30*s), (x+2*f*s, y-25*s, z+44*s), (x+9*f*s, y-32*s, z+50*s), (x+18*f*s, y-30*s, z+50*s), (x+22*f*s, y-21*s, z+46*s)], 4.6*s, c, '#fff6f2', turns=.12)
def piruleta(x, y, z, r, c1, c2, an=.62):   # disco en espiral inclinado hacia la cámara
    n, m = 60, 16; V, F, C = [], [], []
    for j in range(m):
        q = j/(m-1); R = r*math.sin(q*math.pi/2+1e-3); h = r*.2*math.cos(q*math.pi/2)
        for i in range(n): a = i*TAU/n; V.append((math.cos(a)*R, math.sin(a)*R, h)); C.append(lin(c1) if ((a/TAU+R/r*1.35)*2 % 1) < .5 else lin(c2))
    for j in range(m-1): F += [[(j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n, j*n+i] for i in range(n)]
    H = r*1.1; cy = y-r*.9; g = tr((np.array(V), [f for f in F]), x, cy, z+H, tilt=('X', an)); B(gloss(), True).add(g, np.array(C)); B(gloss(), True).add(tr(torus(r, r*.1, 40, 8), x, cy, z+H, tilt=('X', an)), c2); B(gloss(), True).add(tube([(x, y+r*.55, z), (x, cy+r*.75, z+H*.72)], 3, 8), '#fff6ee')
def oso(x, y, z, r, c, a=0):   # osito de gominola tumbado boca arriba
    g = [(0, 0, 0, 1, 1.15, .8), (0, -1.45, .1, .78, .72, .72), (-.6, -2.02, .15, .3, .3, .35), (.6, -2.02, .15, .3, .3, .35), (-.95, -.45, .3, .36, .5, .4), (.95, -.45, .3, .36, .5, .4), (-.62, 1.15, .2, .44, .6, .5), (.62, 1.15, .2, .44, .6, .5), (0, -1.3, .75, .32, .24, .22)]
    c = jit(c, .05)
    for X, Y, Z, a1, a2, a3 in g: b = ball(r, 16); V = b[0]*np.array([a1, a2, a3])+np.array([X, Y, Z+.5])*r; B(gloss(), True, 'oso').add(tr((V, b[1]), x, y, z, rot=a), c)
def donut(x, y, z, R, ic='#ff7fb5'):
    B(cloth(), True).add(tr(torus(R, R*.5, 48, 16, .8), x, y, z+R*.36), '#d99a55'); n, k = 56, 10; V, F = [], []
    for j in range(k):
        for i in range(n): a = i*TAU/n; w = .82+.16*math.sin(a*7)+.08*math.sin(a*11+1); b = math.pi/2+(j/(k-1)-.5)*2*w*1.25; V.append(((R+R*.535*math.cos(b))*math.cos(a), (R+R*.535*math.cos(b))*math.sin(a), R*.44*math.sin(b)))
    for j in range(k-1): F += [[j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n][::-1] for i in range(n)]
    B(gloss(), True).add(tr((np.array(V), F), x, y, z+R*.38), ic)
    for i in range(int(R*1.3)): a = RNG.uniform(0, TAU); d = R*RNG.uniform(.72, 1.28); virutas(x+math.cos(a)*d, y+math.sin(a)*d, z+R*.38+R*.43*math.sqrt(max(0, 1-((d-R)/(R*.54))**2)), s=max(.7, R/44))
def helado(x, y, z, r, c, salsa=None):   # bola de helado con faldón y sirope
    n = 60; prof = [(1.16, 0), (1.2, .1), (1.08, .2), (1.0, .28)]+[(math.cos(a), .28+.86*math.sin(a)) for a in np.linspace(.12, 1.5, 12)]; V, F = [], []; ph = RNG.uniform(0, 9)
    for j, (R, h) in enumerate(prof):
        for i in range(n): a = i*TAU/n; q = 1+(.05*math.sin(a*9+ph)+.04*math.sin(a*5+ph*2) if j < 3 else .012*math.sin(a*13+j*2)); V.append((math.cos(a)*R*q*r, math.sin(a)*R*q*r, h*r))
    for j in range(len(prof)-1): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n)]
    F.append([(len(prof)-1)*n+i for i in range(n)]); B(mat('helado', .5, noise=.12, nscale=9, bump=.5, bscale=20, ao=.4), True).add(tr((np.array(V), F), x, y, z), c)
    if salsa:
        V, F = [], []; k = 12
        for j in range(k):
            for i in range(n): a = i*TAU/n; lim = .78+.16*math.sin(a*5+ph)+.13*math.sin(a*8+ph*3); b = (j/(k-1))*lim; V.append((math.cos(a)*math.sin(b)*r*1.04, math.sin(a)*math.sin(b)*r*1.04, .28*r+.87*r*math.cos(b)+1.5-(3 if j == k-1 else 0)))
        for j in range(k-1): F += [[(j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n, j*n+i] for i in range(n)]
        B(gloss(), True).add(tr((np.array(V), F), x, y, z), salsa); virutas(x, y, lambda X, Y: z+.28*r+.9*math.sqrt(max(1, r*r-(X-x)**2-(Y-y)**2)), 1.1, int(r*.5), r*.6)
def glaseado(x, y, r, z, h, c, lob=0, sd=0):   # capa de glaseado con goterones en el borde
    n = 120; R = [r+4.5+3.4*math.sin(i*TAU/n*11+sd)+2.6*math.sin(i*TAU/n*17+sd*2)+(lob*abs(math.sin(i*TAU/n*4)) if lob else 0) for i in range(n)]; B(gloss(), True).add(prism([(x+math.cos(i*TAU/n)*R[i], y+math.sin(i*TAU/n)*R[i]) for i in range(n)], z-9, z+h, 5), c)
def conorayas(x, y, r, z, h, c1, c2, vueltas=1.1, k=5):   # tejado de cono con rayas en espiral
    n, m = 60, 22; V, F, C = [], [], []
    for j in range(m):
        t = j/(m-1); R = r*(1-t)**.92+.6
        for i in range(n): a = i*TAU/n; q = ((a/TAU+t*vueltas/k*2)*k) % 1; rr = R*(1+.05*math.sin(q*TAU)); V.append((math.cos(a)*rr, math.sin(a)*rr, h*t)); C.append(lin(c1) if q < .5 else lin(c2))
    for j in range(m-1): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n)]
    B(gloss(), True).add(tr((np.array(V), F), x, y, z), np.array(C)); B(gloss(), True).add(tr(torus(r*.98, 3.6, 40, 8), x, y, z+2), '#fff4ee')
def torre_dulce(x, y, r, z, h, c1, c2, rh, col='#fbe3c0', bola='#ffd23f'):
    B(cloth(), True).add(tr(lathe([(r*1.08, 0), (r, 8), (r*.96, h)], 32), x, y, z), col); conorayas(x, y, r*1.28, z+h, rh, c1, c2); B(gloss(), True).add(tr(ball(r*.23, 14), x, y, z+h+rh+r*.1), bola)
def barquillo(x, y, r, z, h):   # cucurucho del revés: rejilla en relieve
    n, m = 96, 40; V, F, C = [], [], []
    for j in range(m):
        t = j/(m-1); R = r*(1-t)+.5
        for i in range(n): a = i/n; q = abs(((a*14+t*5) % 1)-.5), abs(((a*14-t*5) % 1)-.5); g = min(q) < .12; V.append((math.cos(a*TAU)*(R+(1.8 if g else 0)*(1-t*.7)), math.sin(a*TAU)*(R+(1.8 if g else 0)*(1-t*.7)), h*t)); C.append(lin('#e8ab58') if g else lin('#b97732'))
    for j in range(m-1): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n)]
    B(cloth(), True).add(tr((np.array(V), F), x, y, z), np.array(C))
def corona(x, y, R, n, z, r, cs, dol=True, a0=0):
    for i in range(n):
        a = a0+i*TAU/n; px, py = x+math.cos(a)*R, y+math.sin(a)*R
        if i % 2 == 0 and dol: B(gloss(), True).add(tr(swirl(r, r*1.5, 6), px, py, z, rot=a), '#fff3f6'); cereza(px, py, z+r*1.1, r*.42) if i % 4 == 0 else None
        else: gominola(px, py, z, r*.72, cs[(i//2) % len(cs)])
def guardian(x, y, z):   # Guardián de Chicle: máquina gigante de bolas
    B(metal(), True).add(tr(lathe([(40, 0), (42, 8), (33, 16), (30, 26), (36, 40)], 40), x, y, z), '#d02038'); R = 45
    for i in range(210):
        d = NR.normal(size=3); d /= np.linalg.norm(d); d[2] = abs(d[2]); q = R*.84*RNG.uniform(.72, 1); B(gloss(), True, 'bola').add(tr(ball(6.4, 10), x+d[0]*q, y+d[1]*q, z+58+d[2]*q*.95), pick(SPR, .06))
    g = ball(R, 40); B(glass('#eaf8ff'), True).add(tr(g, x, y, z+62), '#ffffff'); B(metal(), True).add(tr(lathe([(21, 0), (22, 5), (15, 11), (6, 13), (5, 19)], 32), x, y, z+62+R-6), '#d02038'); B(gold(), True).add(tr(torus(21, 2.4), x, y, z+62+R-4), '#ffd166'); B(gloss(), True).add(tr(ball(6, 14), x, y, z+62+R+14), '#ffe14d')
    for sx in (-1, 1): B(metal(), True).add(tube([(x+sx*34, y+10, z+34), (x+sx*52, y+26, z+30), (x+sx*47, y+46, z+16)], 7.5, 12), '#d02038'); B(gloss(), True).add(tr(ball(10, 14), x+sx*47, y+49, z+16), '#fff0f4')
    sol(x, y, 46)
def casita(x, y, w, d, c=0):   # casa de galleta de jengibre
    z = gz(x, y); pal = [('#7a3f22', '#6b361c', '#8a4a2a', '#5e2f18'), ('#ff8fbd', '#ff7bb0', '#ffa6ca', '#f56ba4'), ('#7fd6d0', '#6cc9c4', '#95e2da', '#5dbab6'), ('#ffd166', '#ffc648', '#ffdc85', '#f5b93a')][c]
    x0, y0, x1, y1 = x-w/2, y-d/2, x+w/2, y+d/2; gable(x0, y0, x1, y1, z+38, 40, cols=pal, over=9, tile=12, ridge='#fff1ea', walls='#c98144'); lar = w >= d
    for i in range(int((w if lar else d)/15)+2):   # cordón de nata en la cumbrera y gominolas
        q = -((w if lar else d)/2+6)+i*15; px, py = (x+q, y) if lar else (x, y+q)
        if abs(q) < (w if lar else d)/2+12: B(gloss(), True).add(tr(ball(6.5, 12), px, py, z+78), '#fff7f3') if i % 2 else gominola(px, py, z+77, 7, SPR[(i//2+c) % 5])
    e = LineString([(x0-9, y0-9), (x1+9, y0-9), (x1+9, y1+9), (x0-9, y1+9), (x0-9, y0-9)])
    for i in range(int(e.length/11)): p = e.interpolate(i*11); on = (abs(p.y-y0+9) < 2 or abs(p.y-y1-9) < 2) if lar else (abs(p.x-x0+9) < 2 or abs(p.x-x1-9) < 2); B(gloss(), True).add(tr(ball(5, 10), p.x, p.y, z+(40 if on else 40+40*(1-min(1, (abs(p.y-y) if lar else abs(p.x-x))/((d if lar else w)/2+9))))), '#fff7f3')
    striped([(x+w*.28, y-d*.22, z+50), (x+w*.28, y-d*.22, z+88)], 7, '#e01f3d', '#fff6f2', .14); r = min(w, d)/2+3
    [sol(x+(q if lar else 0), y+(0 if lar else q), r) for q in np.linspace(-(abs(w-d)/2), abs(w-d)/2, max(1, int(abs(w-d)/30)+1))]
def magdalena(x, y, r, papel='#ff6fa3', nata='#fff0f5', top='cereza'):
    z = gz(x, y); n = 72; V, F, C = [], [], []
    for j, (R, h) in enumerate([(.72, 0), (.98, .72), (1.02, .76)]):
        for i in range(n): a = i*TAU/n; q = 1+(.05 if i % 4 < 2 else -.02); V.append((math.cos(a)*R*q*r, math.sin(a)*R*q*r, h*r)); C.append(lin(papel) if i % 8 < 4 else lin('#ffffff'))
    for j in range(2): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n)]
    B(cloth()).add(tr((np.array(V), F), x, y, z), np.array(C)); B(gloss(), True).add(tr(swirl(r*1.06, r*1.25, 8, 1.3, amp=.1), x, y, z+r*.72), nata); virutas(x, y, lambda X, Y: z+r*.72+r*1.25*(1-(math.hypot(X-x, Y-y)/(r*1.06))**1.33), 1.1, int(r*.7), r*.9)
    cereza(x, y, z+r*1.85, r*.24) if top == 'cereza' else gominola(x, y, z+r*1.85, r*.22, '#ffd23f'); sol(x, y, r*.98)
def castillo(x, y):   # el castillo de la Princesa Chicle: una tarta de tres pisos con torres de cucurucho
    z = gz(x, y); C1 = '#ffe9c9'
    for (r, z0, h, ic) in [(168, 0, 58, '#ff86b8'), (118, 58, 56, '#fff1f5'), (72, 114, 52, '#ff9cc6')]:
        g = lathe([(r+3, 0), (r+3, 6), (r-1, 9), (r-1, h*.45), (r+1.5, h*.47), (r+1.5, h*.55), (r-1, h*.57), (r-1, h)], 96); B(cloth(), True).add(tr(g, x, y, z+z0), C1); glaseado(x, y, r, z+z0+h, 6, ic, sd=r)
    corona(x, y, 156, 40, z+63, 9.5, ['#ffd23f', '#39c5e8', '#6bdc6e', '#a767f0']); corona(x, y, 108, 28, z+119, 8.5, ['#ff4d74', '#ffd23f', '#39c5e8'], a0=.1); corona(x, y, 64, 16, z+171, 7, ['#39c5e8', '#ffd23f'])
    for r0, r1, zz, n in [(128, 146, z+64.5, 90), (80, 98, z+120.5, 60)]:
        for _ in range(n): a = RNG.uniform(0, TAU); d = RNG.uniform(r0, r1); virutas(x+math.cos(a)*d, y+math.sin(a)*d, zz, 1.05)
    CO = [('#ff5f97', '#fff3f0'), ('#4cc7e6', '#fff3f0'), ('#ffc73a', '#fff3f0'), ('#9d6cf0', '#fff3f0')]
    for i in range(8):   # ocho torres abajo, cuatro en medio y la aguja de barquillo
        a = math.pi/2+math.pi/8+i*TAU/8; big = i in (0, 7); torre_dulce(x+math.cos(a)*172, y+math.sin(a)*172, 27 if big else 24, z, 92 if big else 80, *CO[(min(i, 7-i)) % 4], 66)
    for i in range(4): a = math.pi/4+i*math.pi/2; torre_dulce(x+math.cos(a)*102, y+math.sin(a)*102, 18, z+58, 86, *CO[(i+1) % 2], 52)
    B(cloth(), True).add(tr(lathe([(40, 0), (38, 46)], 48), x, y, z+166), C1); B(gloss(), True).add(tr(torus(45, 10, 48, 12), x, y, z+214), '#fff3f6'); barquillo(x, y, 46, z+214, 78); cereza(x, y, z+288, 13)
    # puerta: arco de caramelo, escalinata de chocolate y alfombra de regaliz
    for i in range(6): q = rrect(x-46-i*4, y+166+i*9, x+46+i*4, y+180+i*9, 4); B(gloss()).add(prism(q, z, z+34-i*5.4, 2), jit('#7a4326' if i % 2 else '#8f5230', .03)); B(cloth()).add(prism(sbox(x-17, y+166+i*9, x+17, y+180.5+i*9), z, z+35.4-i*5.4, 1), '#e2264b')
    striped([(x-40, y+158, z+20), (x-40, y+160, z+66), (x-28, y+162, z+88), (x, y+164, z+98), (x+28, y+162, z+88), (x+40, y+160, z+66), (x+40, y+158, z+20)], 8, '#e01f3d', '#fff6f2', .1); B(gloss(), True).add(tr(ball(12, 20), x, y+166, z+106), '#ffd23f')
    for sx in (-1, 1): banderin(x+sx*70, y+176, z+60, sx)
    solpath([(x+math.cos(a)*160, y+math.sin(a)*160) for a in np.linspace(0, TAU, 40)], 30, 34); sol(x, y, 150)
def banderin(x, y, z, sx): B(gold(), True).add(tube([(x, y, z), (x, y+20, z+30)], 2, 6), '#ffd166'); B(cloth()).add(([(x, y+20, z+30), (x+sx*34, y+26, z+28), (x+sx*25, y+34, z+26), (x+sx*32, y+43, z+24), (x, y+36, z+22)], [[0, 1, 2, 3, 4] if sx < 0 else [4, 3, 2, 1, 0]]), '#ff4d86')
def dulce():
    foso = circle(CX, CY, 262, 120).difference(circle(CX, CY, 214, 120)); zc = gz(CX, CY); puente = sbox(CX-40, CY+200, CX+40, CY+280); ch = water('choco', '#3a1a0b', '#8b4e28', '#d59a62', scale=1.3, wave=.25, rough=.12); ro = water('batido', '#ff5d9c', '#ffb0cf', '#ffffff', scale=1.5, wave=.25, rough=.12)
    global AGUJEROS; pool(foso.buffer(5), zc-9, ro, 26)
    ringstones(CX, CY, 206, 217, 62, zc-12, 16, ['#fff3ea', '#ffd9e6', '#ffe9c9'], b=3, m=gloss()); ringstones(CX, CY, 259, 272, 74, zc-12, 16, ['#fff3ea', '#ffd9e6', '#ffe9c9'], b=3, m=gloss())
    G = ['#e9b878', '#dfaa66', '#f0c58c', '#d79d58']; [ringstones(CX, CY, r, r+15, max(20, int(r*.21)), zc-3, 5.5, G if k % 3 else ['#ffb3cf', '#ffa3c4'], off=(k % 2)*.5, m=cloth()) for k, r in enumerate(range(176, 206, 15))]
    for k, r in enumerate(range(273, 336, 16)): ringstones(CX, CY, r, r+15.5, int(r*.2), gz(CX, CY+r)-3, 5.5, G if k != 3 else ['#ff9fc4', '#ffb3cf', '#fff1f5'], off=(k % 2)*.5, m=cloth())
    for i in range(9): B(cloth()).add(tr(cbox(86, 9.4, 9, 2.4), CX, CY+206+i*9.6, zc-3+6*math.sin((i+.5)/9*math.pi)), pick(['#c98144', '#b8713a', '#d99455']))   # puente de galleta
    for sx in (-1, 1): striped([(CX+sx*44, CY+202, zc+4), (CX+sx*44, CY+225, zc+18), (CX+sx*44, CY+262, zc+18), (CX+sx*44, CY+286, zc+4)], 4.6, '#e01f3d', '#fff6f2', .1); [gominola(CX+sx*44, CY+q, zc-2, 11, c) for q, c in ((199, '#ffd23f'), (289, '#39c5e8'))]
    n = 0
    for i in range(110):   # foso cerrado (menos el puente): no se cruza pero los disparos pasan
        a = i*TAU/110; px, py = CX+math.cos(a)*238, CY+math.sin(a)*238
        if not (abs(px-CX) < 62 and py > CY): DATA['agua'].append([round(px), round(py), 21])
    castillo(CX, CY)
    for sx in (-1, 1): guardian(CX+sx*128, CY+345, gz(CX, CY+345))
    for i in range(16):   # faroles de piruleta alrededor de la plaza
        a = math.pi/2+(i+.5)*TAU/16
        if abs(math.cos(a)) < .3 and math.sin(a) > 0: continue
        x, y = CX+math.cos(a)*352, CY+math.sin(a)*352; c = [('#ff4d86', '#fff3f0'), ('#39c5e8', '#fff3f0'), ('#ffc73a', '#fff3f0')][i % 3]; piruleta(x, y, gz(x, y), 17, *c); sol(x, y, 7)
    # la villa
    for x, y, w, d, c in [(1130, 760, 130, 86, 0), (1085, 960, 84, 122, 1), (1140, 1165, 124, 84, 3), (930, 850, 116, 82, 2), (905, 1075, 86, 118, 0), (2075, 770, 128, 86, 2), (2120, 965, 86, 124, 0), (2070, 1170, 126, 84, 1), (2275, 860, 118, 84, 3), (2300, 1085, 88, 120, 0)]: casita(x, y, w, d, c)
    for x, y, r, p, q in [(1010, 1210, 40, '#39c5e8', '#fff0f5'), (1235, 1060, 36, '#ff6fa3', '#8a4a2a'), (1010, 730, 42, '#ffc73a', '#ff9cc6'), (2195, 1230, 42, '#ff6fa3', '#bff0ea'), (1968, 1060, 36, '#9d6cf0', '#fff0f5'), (2190, 700, 38, '#39c5e8', '#ff9cc6')]: magdalena(x, y, r, p, q, 'cereza' if r % 4 else 'gomi')
    # río y lago de chocolate al oeste, heladería de montaña al este
    lago = unary_union([Point(430, 1010).buffer(118), Point(520, 940).buffer(84), Point(345, 940).buffer(80)]).buffer(-20).buffer(34); rio = suave(LineString([(520, 660), (560, 730), (530, 800), (500, 880)])).buffer(27); agua = lago.union(rio).buffer(-10).buffer(10); hoyo(agua); pool(agua.buffer(6), 2, ch, 44)
    ln = agua.exterior
    for i in range(int(ln.length/23)):
        p = ln.interpolate(i*23+RNG.uniform(-3, 3)); r = RNG.uniform(9, 14); B(gloss(), True).add(tr(lathe([(r, 0), (r, r*.75), (r*.86, r*.98), (r*.3, r*1.04)], 20), p.x, p.y, gz(p.x, p.y)-3, rot=RNG.random()), pick(['#fff4f0', '#ffd6e4', '#fdf0d8'], .03))   # nubes de azúcar en la orilla
    for x, y in [(400, 990), (470, 1050), (440, 920), (520, 955)]: donut(x, y, 5, RNG.uniform(15, 21), RNG.choice(['#ff7fb5', '#fff0f5', '#7a4326', '#8fe0d8']))
    for q in agua.buffer(-16).simplify(3).exterior.segmentize(36).coords: DATA['agua'].append([round(q[0]), round(q[1]), 20])
    [DATA['agua'].append([a, b, c]) for a, b, c in [(430, 1000, 80), (510, 945, 50), (355, 945, 50)]]
    for x, y, r, c, s in [(2760, 800, 92, '#ffb7d2', '#6b3519'), (2905, 890, 74, '#fff3d9', '#e2264b'), (2790, 965, 80, '#b7ecd8', '#6b3519'), (2950, 1050, 60, '#e9c9ff', None), (3060, 760, 84, '#fff3d9', '#ff5f97'), (3090, 1180, 78, '#ffb7d2', '#6b3519'), (120, 760, 86, '#b7ecd8', '#6b3519'), (90, 1200, 80, '#fff3d9', '#e2264b'), (215, 1255, 52, '#ffb7d2', None)]:
        helado(x, y, gz(x, y)-r*.12, r, c, s); sol(x, y, r*1.08)
        if s: cereza(x, y, gz(x, y)+r*1.02, r*.16); a = RNG.uniform(-2.4, -.7); striped([(x+math.cos(a)*r*.5, y+math.sin(a)*r*.5, r*.8), (x+math.cos(a)*r*1.35, y+math.sin(a)*r*1.35, r*1.6)], r*.1, '#c98144', '#8a5225', .03)
    for x, y, R, c in [(700, 1190, 44, '#ff7fb5'), (2600, 1200, 48, '#8a4a2a'), (2520, 720, 40, '#8fe0d8'), (260, 660+60, 36, '#fff0f5')]: donut(x, y, gz(x, y), R, c); sol(x, y, R*1.45)
    for x, y, r, c, a in [(690, 860, 21, '#e83a4f', .3), (745, 905, 18, '#ffb020', -.4), (650, 930, 19, '#3cc46a', .9), (2460, 1000, 22, '#a35bea', -.3), (2520, 960, 18, '#ffb020', .5), (2540, 1040, 19, '#e83a4f', 2.6)]: oso(x, y, gz(x, y), r, c, a); sol(x, y, r*1.3)
    k = 0
    for x, y, r in ARB_D: arbol(x, y, r, 'dulce', k, trunk='#fff1ec'); k += 1
    BL = unary_union([circle(CX, CY, 380), agua.buffer(40), ROAD.buffer(60), ROADN.buffer(60), *[Point(a, b).buffer(r+26) for a, b, r in DATA['sol'] if 620 < b < 1360]]); shapely.prepare(BL)
    for _ in range(240):   # detalles sueltos agrupados: virutas, gominolas y bastones
        x, y = RNG.uniform(40, 3160), RNG.uniform(690, 1300)
        if BL.contains(Point(x, y)): continue
        t = RNG.random()
        if t < .2: c = RNG.choice(SPR[:5]); [gominola(x+RNG.uniform(-20, 20), y+RNG.uniform(-14, 14), gz(x, y), RNG.uniform(6, 11), c) for _ in range(3)]
        elif t < .3: f = RNG.choice([-1, 1]); baston(x, y, gz(x, y), 1.05, f); baston(x-14*f, y+9, gz(x, y), .75, -f, '#2fb56b')
        elif t < .36: piruleta(x, y, gz(x, y), RNG.uniform(14, 20), RNG.choice(['#ff4d86', '#a767f0', '#39c5e8', '#6bdc6e']), '#fff3f0'); sol(x, y, 7)
        else: virutas(x, y, gz, .85, 9, 46)
HOYOS = []
def hoyo(r): HOYOS.append(r); shapely.prepare(r)
ARB_D = [(1270, 1235, 58), (820, 730, 62), (775, 1010, 66), (600, 1110, 58), (300, 860, 64), (190, 1040, 60), (640, 720, 56), (1190, 860, 50), (2420, 760, 62), (2430, 1170, 66), (2010, 890, 50), (1935, 1245, 56), (2690, 1090, 60), (2640, 900, 54), (3080, 960, 58), (2870, 1230, 62), (520, 1240, 60), (830, 1235, 54)]
# ---------------------------------------------------------------- reino helado
PK = [(1600, 175, 300, 330), (1330, 120, 220, 220), (1880, 110, 235, 240), (1130, 60, 190, 160), (2090, 50, 200, 165), (1455, 330, 120, 95), (1770, 335, 125, 100), (120, 60, 210, 170), (360, 20, 170, 120), (3090, 70, 220, 180), (2830, 15, 170, 125)]
def mont(X, Y):
    H = np.full(np.shape(X), -30.)
    for i, (x, y, r, h) in enumerate(PK):
        dx, dy = X-x, Y-y; d = np.hypot(dx, dy); a = np.arctan2(dy, dx); q = r*(1+.13*np.sin(a*5+i*2)+.08*np.sin(a*9+i)); t = np.clip(1-d/q, -.2, 1); H = np.maximum(H, h*np.sign(t)*np.abs(t)**1.15*(1+.12*np.sin(a*11+d*.02+i)*(1-t)))
    return H+10
def cara(X, Y):   # la cueva del Rey Hielo mira al sur: dos ojos y una boca
    o = np.minimum(((X-1558)/17)**2+((Y-262)/25)**2, ((X-1642)/17)**2+((Y-262)/25)**2) < 1; b = (Y > 312) & (Y < 372) & (np.abs(X-1600) < 50*(1-((Y-312)/62)**2)); return o | b
def helado_():
    def cf(X, Y, Z):
        gy, gx = np.gradient(Z); sl = np.hypot(gx, gy); t = np.clip(.5+fnoise(X, Y, .02, 31, 3)*.5, 0, 1); c = ramp(t, [(0, '#5f97d8'), (.5, '#86b9ec'), (1, '#aed6f7')]); n = np.clip((Z-120+fnoise(X, Y, .03, 33)*46)/40, 0, 1)[..., None]*.96; n = np.maximum(n, (fnoise(X, Y, .035, 35, 3) > .28)[..., None]*.8); c = c*(1-n)+lin('#f4f9ff')*n; m = cara(X, Y)[..., None]; return np.where(m, lin('#0a1c3f'), c)
    terrain(940, -90, 2300, 560, 11, mont, cf, mat('hielo', .42, noise=.06, nscale=3, bump=.25, bscale=9, ao=.5, coat=.35), smooth=False, jitter=.32, mask=lambda X, Y: mont(X, Y) > -6)
    for a, b in ((-90, 620), (2600, 3300)): terrain(a, -90, b, 300, 11, mont, cf, MATS['hielo'], smooth=False, jitter=.32, mask=lambda X, Y: mont(X, Y) > -6)
    lamp(1558, 266, 300, '#59d3ff', 9); lamp(1642, 266, 300, '#59d3ff', 9); lamp(1600, 350, 250, '#59d3ff', 14)
    for x, y, rx, ry in [(1558, 266, 9, 13), (1642, 266, 9, 13), (1600, 334, 26, 12)]: B(glow(3)).add(tr((np.array([(math.cos(i*TAU/20)*rx, math.sin(i*TAU/20)*ry, 0) for i in range(20)]), [list(range(20))]), x, y, float(mont(np.array([x]), np.array([y+ry]))[0])+7), '#2f9fe8')
    # colmillos de la boca, escalinata y lago helado
    for q in (-30, -12, 12, 30): B(gloss(), True).add(tr(lathe([(6, 0), (.6, -20)], 8), 1600+q, 316, 232), '#f4fbff')
    for x, y, r, h in PK:
        solpath([(x+math.cos(a)*r*.8, y+math.sin(a)*r*.8) for a in np.linspace(0, TAU, 24)], r*.17, r*.25); sol(x, y, r*.72)
    for reg in LAGOS:
        hoyo(reg); pool(reg.buffer(5), 9, water('hielo2', '#4f9ed6', '#a9dcf5', '#f2fbff', scale=.9, wave=.05, rough=.05), 34); ln = reg.exterior
        for i in range(int(ln.length/26)): p = ln.interpolate(i*26+RNG.uniform(-6, 6)); B(mat('nieve', .7, noise=.04, ao=.3), True).add(tr(ball(RNG.uniform(9, 16), 14), p.x, p.y, gz(p.x, p.y)-4, s=1), '#f2f8ff')
    for x, y, s in CRIS:
        for i in range(6): a = RNG.uniform(0, TAU); L = s*RNG.uniform(.6, 1.2); k = RNG.uniform(.25, .7); b = (x+math.cos(a)*s*.2, y+math.sin(a)*s*.2); n = 6; R = s*.2; T = (b[0]+math.cos(a)*L*k, b[1]+math.sin(a)*L*k, L); V = [(b[0]+math.cos(j*TAU/n)*R, b[1]+math.sin(j*TAU/n)*R, 0) for j in range(n)]+[(b[0]+(T[0]-b[0])*.75+math.cos(j*TAU/n)*R*.8, b[1]+(T[1]-b[1])*.75+math.sin(j*TAU/n)*R*.8, L*.75) for j in range(n)]+[T]; B(gloss()).add((np.array(V)+np.array([0, 0, gz(x, y)-3]), [[j, (j+1) % n, n+(j+1) % n, n+j] for j in range(n)]+[[n+j, n+(j+1) % n, 2*n] for j in range(n)]), pick(['#7cc8f5', '#a6e0ff', '#5aa9e6', '#c8efff']))
        sol(x, y, s*.42); luz(x, y, s*2, '120,200,255', .1)
    for i, (x, y, r) in enumerate(PINOS): arbol(x, y, r, 'n', i)
    for x, y in [(900, 420), (1010, 520), (2350, 520), (640, 330), (2500, 300), (280, 480), (2820, 470)]:   # bloques e iglús
        igloo(x, y) if x in (640, 2500) else [B(gloss()).add(tr(cbox(RNG.uniform(16, 26), RNG.uniform(16, 26), RNG.uniform(12, 24), 3), x+RNG.uniform(-22, 22), y+RNG.uniform(-16, 16), gz(x, y), rot=RNG.uniform(0, 1.5)), pick(['#bfe6fb', '#a6d8f7', '#dff4ff'])) for _ in range(4)]
def igloo(x, y):
    z = gz(x, y); k = mat('nieve', .7, noise=.04, ao=.3)
    for j in range(5):
        a0 = j*.29; r = 50*math.cos(a0); r2 = 50*math.cos(a0+.29); n = max(5, int(r/4.6))
        for i in range(n): A = (i+(j % 2)*.5)*TAU/n; q = [((r if e else r2)*math.cos(A+(TAU/n)*(d-.5)*.93), (r if e else r2)*math.sin(A+(TAU/n)*(d-.5)*.93)) for e, d in ((1, 0), (1, 1), (0, 1), (0, 0))]; z0, z1 = 50*math.sin(a0)*.8, 50*math.sin(a0+.27)*.8; B(k).add((np.array([(x+q[0][0], y+q[0][1], z+z0), (x+q[1][0], y+q[1][1], z+z0), (x+q[2][0], y+q[2][1], z+z1), (x+q[3][0], y+q[3][1], z+z1)]), [[0, 1, 2, 3]]), pick(['#eef6ff', '#dcebfa', '#e6f1fd'], .03))
    B(k, True).add(tr(ball(46, 24), x, y, z-6), '#b9d3ea'); B(k, True).add(tr(tube([(0, 40, 6), (0, 72, 6)], 20, 16), x, y, z), '#e6f1fd'); B(soil()).add(tr(cbox(24, 3, 18, 1), x, y+71.5, z), '#12263f'); sol(x, y, 48); sol(x, y+58, 18)
LAGOS = [unary_union([Point(760, 480).buffer(74), Point(850, 520).buffer(56), Point(690, 520).buffer(50)]).buffer(-14).buffer(14), unary_union([Point(2620, 430).buffer(84), Point(2730, 400).buffer(62), Point(2560, 500).buffer(46)]).buffer(-14).buffer(14)]
CRIS = [(560, 450, 46), (430, 330, 58), (980, 380, 50), (2230, 380, 54), (2420, 440, 44), (2900, 330, 60), (3040, 520, 46), (170, 560, 44), (1230, 480, 40), (1985, 470, 42), (720, 180, 60), (2480, 120, 62)]
PINOS = [(520, 560, 46), (600, 210, 52), (330, 560, 50), (90, 380, 54), (820, 240, 56), (900, 130, 50), (770, 90, 54), (2360, 230, 54), (2560, 200, 50), (2660, 110, 56), (2300, 560, 44), (2960, 590, 48), (3130, 400, 54), (2420, 40, 48), (650, 60, 46), (480, 180, 48), (1120, 420, 44), (2110, 400, 46), (3010, 260, 46), (210, 300, 46)]
# ---------------------------------------------------------------- praderas y fuerte del árbol
def fuerte(x, y):   # tronco gigante hueco con raíces, puertas y casas de tablones; la copa va en su propia lámina
    col = ['#a9824a', '#94703c', '#b89158']; n = 84; V, F = [], []
    for j in range(12):
        t = j/11; r = 104*(1-t)**2.1+58+10*t
        for i in range(n): a = i*TAU/n; q = r*(1+.09*math.sin(a*7+t*1.4)+.05*math.sin(a*13)+(.26*(1-t)**3*max(0, math.sin(a*4+.6))**2)); V.append((x+math.cos(a)*q, y+math.sin(a)*q, t*170-3))
    for j in range(11): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n)]
    B(wood(), True).add((np.array(V), F), '#9a7440')
    for i in range(9):
        a = i*TAU/9+.3
        if abs(math.sin(a)-1) < .25: continue
        L = RNG.uniform(150, 205); w = RNG.uniform(-.35, .35); B(wood(), True).add(tube([(x+math.cos(a)*88, y+math.sin(a)*88, 34), (x+math.cos(a+w*.4)*125, y+math.sin(a+w*.4)*125, 15), (x+math.cos(a+w*.8)*165, y+math.sin(a+w*.8)*165, 5), (x+math.cos(a+w)*L, y+math.sin(a+w)*L, -5)], 21, 14, 5), pick(col)); sol(x+math.cos(a+w*.4)*122, y+math.sin(a+w*.4)*122, 17)
    # porche y casa de la base (al sur)
    for i in range(12): B(wood()).add(tr(cbox(12, 62, 9, 1.6), x-68+i*12.4, y+128, 2), pick(['#c08a4e', '#ad7a42', '#cf9a5c']))
    gable(x-52, y+62, x+52, y+118, 48, 40, cols=('#6d7a8c', '#5f6b7c', '#7b899c', '#566172'), over=9, tile=12, ridge='#454f5e', walls='#b5794a'); B(wood()).add(tr(cbox(26, 5, 34, 2), x, y+119, 9), '#6b3317'); lantern(x+76, y+156, 50); lantern(x-76, y+156, 50); luz(x+76, y+156, 90, '255,190,100'); luz(x-76, y+156, 90, '255,190,100')
    for i in range(4): B(stone()).add(tr(cyl(17-i, 5, 12, 1.5), x+(-1)**i*6, y+178+i*30, gz(x, y+178+i*30)-1), pick(['#c9c0a8', '#b7ae96']))
    solpath([(x+math.cos(a)*78, y+math.sin(a)*78) for a in np.linspace(0, TAU, 20)], 26, 26); sol(x, y, 70); wall(x-60, y+60, 120, 64)
def copafuerte(x, y):   # la copa: racimos de hojas, tres cabañas, la barca, el telescopio y los puentes
    BL = [(0, -30, 200, 96), (-105, -50, 170, 84), (108, -62, 175, 86), (-60, -135, 190, 80), (66, -142, 185, 78), (-150, 40, 140, 62), (152, 30, 145, 64), (-92, 60, 165, 60), (90, 58, 160, 62), (0, 62, 150, 50), (-172, -84, 130, 50), (178, -90, 132, 52), (0, -196, 150, 58)]
    bush(x, y, 100, 0, cols=('#1f5a24', '#37862f', '#5fb53c', '#a9e05c'), leafs=9.5, dens=.05, blobs=BL)
    for hx, hy, hz, w, d, c in [(-108, -52, 262, 78, 62, ('#6d7a8c', '#5f6b7c', '#7b899c', '#566172')), (112, -66, 268, 70, 60, ('#c8553d', '#b84a36', '#d66a4a', '#a84032')), (4, -34, 288, 86, 70, ('#6d7a8c', '#5f6b7c', '#7b899c', '#566172'))]:
        for i in range(int((w+36)/11)): B(wood()).add(tr(cbox(10, d+34, 5, 1.4), x+hx-(w+30)/2+i*11, y+hy, hz-26), pick(['#c08a4e', '#ad7a42', '#cf9a5c']))
        gable(x+hx-w/2, y+hy-d/2, x+hx+w/2, y+hy+d/2, 0, 0.1, cols=c, over=0) if False else tejadillo(x+hx, y+hy, hz-20, w, d, c)
        L = LineString([(x+hx-w/2-15, y+hy-d/2-13), (x+hx+w/2+15, y+hy-d/2-13), (x+hx+w/2+15, y+hy+d/2+13), (x+hx-w/2-15, y+hy+d/2+13), (x+hx-w/2-15, y+hy-d/2-13)])
        for i in range(int(L.length/17)): p = L.interpolate(i*17); B(wood()).add(tr(cbox(4, 4, 15, 1), p.x, p.y, hz-22), '#8a5a2b')
        B(wood(), True).add(tube([(p[0], p[1], hz-8) for p in L.coords], 2.4, 6), '#a9713a')
    for a, b in [((-66, -48, 238), (-42, -40, 256)), ((52, -42, 258), (74, -58, 244))]:
        for i in range(5): t = (i+.5)/5; B(wood()).add(tr(cbox(7, 22, 4, 1), x+a[0]+(b[0]-a[0])*t, y+a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t), '#c08a4e')
    bx, by, bz = x+176, y+36, 208; hull = Polygon([(bx-50, by-16), (bx+26, by-19), (bx+56, by), (bx+26, by+19), (bx-50, by+16)]).buffer(4)   # la barca varada en la rama
    B(wood()).add(prism(hull, bz-14, bz+10, 4), '#f1e6d0'); B(wood()).add(prism(hull.buffer(-6), bz+8, bz+11, 1), '#b07840'); B(wood()).add(prism(hull.difference(hull.buffer(-4)).buffer(0) if False else hull.buffer(-9), bz+10, bz+12.5, 1), '#9c6631'); [B(wood()).add(tr(cbox(6, 27, 4, 1), bx+q, by, bz+12), '#d8b07a') for q in (-28, 0)]
    n = 10; V = [(bx-14, by, bz+72)]+[(bx-14+math.cos(i*TAU/n)*30, by+math.sin(i*TAU/n)*30, bz+58) for i in range(n)]; [B(cloth()).add((np.array([V[0], V[1+i], V[1+(i+1) % n]]), [[0, 1, 2]]), '#ff8a2b' if i % 2 else '#ffe08a') for i in range(n)]
    B(metal(), True).add(tube([(bx+20, by, bz+24), (bx+46, by-18, bz+40)], 6, 12, 8), '#39465a'); B(gold(), True).add(tr(torus(8, 2), bx+46, by-18, bz+40), '#ffd166')
    B(wood(), True).add(tube([(x+4, y-34, 300), (x+4, y-60, 380)], 2.4, 8), '#d8c8a8'); B(cloth()).add((np.array([(x+4, y-60, 380), (x+44, y-52, 378), (x+36, y-40, 374), (x+46, y-30, 370), (x+4, y-40, 340)]), [[4, 3, 2, 1, 0]]), '#e63946')
    B(stone(), True).add(tube([(x-30, y-50, 300), (x-30, y-62, 340)], 8, 12), '#8c96a5')
def tejadillo(x, y, z, w, d, c):
    a = len(BS); gable_z(x-w/2, y-d/2, x+w/2, y+d/2, z, 30, 26, c)
def gable_z(x0, y0, x1, y1, z0, z, h, c):   # como gable, pero levantado del suelo
    old = {k: b.nv for k, b in BS.items()}; gable(x0, y0, x1, y1, z, h, cols=c, over=8, tile=11, ridge='#454f5e', walls='#c98b56')
    for k, b in BS.items():
        nv = old.get(k, 0); s = 0
        for i, V in enumerate(b.V):
            if s >= nv: b.V[i] = V+np.array([0, 0, z0])
            s += len(V)
ARB_P = [(430, 1520, 74), (330, 1600, 62), (520, 1440, 66), (160, 1470, 78), (120, 1820, 80), (210, 1920, 70), (400, 1960, 66), (560, 1980, 60), (1010, 1480, 66), (1110, 1420, 58), (1330, 1500, 62), (1830, 1420, 60), (1930, 1480, 72), (2060, 1430, 64), (2330, 1470, 78), (2430, 1540, 66), (2700, 1450, 80), (2800, 1530, 64), (3040, 1480, 78), (3110, 1640, 70), (2900, 1960, 74), (3070, 1880, 66), (2480, 1960, 60), (1780, 1920, 70), (1880, 1970, 58), (1520, 1980, 60), (1040, 1950, 66), (2250, 1840, 62), (2660, 1740, 56), (90, 1640, 60)]
def pradera():
    est = unary_union([Point(1090, 1600).buffer(44), Point(1150, 1625).buffer(34)]).buffer(-8).buffer(8); arroyo = suave(LineString([(2560, 1300), (2600, 1420), (2560, 1540), (2470, 1660), (2540, 1790), (2700, 1880), (2760, 2030), (2740, 2100)])).buffer(26); est2 = unary_union([Point(2540, 1640).buffer(80), Point(2460, 1690).buffer(56)]).buffer(-14).buffer(14); ag = arroyo.intersection(sbox(0, 1362, 3200, 2032)).union(est2).buffer(-6).buffer(6); wm = water('rio', '#0f6c86', '#58c6cf', '#e9fcff')
    for r in [*polys(ag), est]:
        hoyo(r); pool(r.buffer(5), -9, wm, 26); ln = r.exterior
        for i in range(int(ln.length/20)):
            p = ln.interpolate(i*20+RNG.uniform(-5, 5)); g = rock(RNG.uniform(6, 13), .6); B(stone()).add(tr(g, p.x, p.y, -2), pick(['#a9b39f', '#97a190', '#bcc4b0', '#8b957f'], .08))
        for q in r.buffer(-15).segmentize(34).exterior.coords if not r.buffer(-15).is_empty and r.buffer(-15).geom_type == 'Polygon' else []: DATA['agua'].append([round(q[0]), round(q[1]), 17])
    DATA['agua'].append([2530, 1640, 52]); DATA['agua'][:] = [q for q in DATA['agua'] if not (2380 < q[0] < 2720 and 1748 < q[1] < 1822) and not (2560 < q[0] < 2660 and 1395 < q[1] < 1462)]
    puente(2505, 1785, 2620, 1785, 58); puente(2548, 1428, 2652, 1428, 56)
    for x, y, r in [(2520, 1615, 11), (2560, 1660, 13), (2500, 1650, 9), (2470, 1700, 11), (1095, 1595, 9), (1135, 1620, 10)]: n = 18; B(leaf(), True).add((np.array([(x, y, -6)]+[(x+math.cos(.4+i*(TAU-.7)/n)*r, y+math.sin(.4+i*(TAU-.7)/n)*r, -5.4) for i in range(n+1)]), [[0, i+1, i+2] for i in range(n)]), pick(['#4aa24a', '#5cb653'])); flower(x+3, y-2, -4, 5, '#ff9ec7') if r > 10 else None
    fuerte(*FORT)
    # huerto, vallas y pozo del fuerte
    for j in range(4):
        B(soil(), True).add(tube([(470, 1720+j*24, gz(470, 1720)-1), (600, 1720+j*24, gz(600, 1720)-1)], 9, 10), '#5a3b24')
        for i in range(8): x, y = 478+i*17, 1720+j*24; B(gloss(), True).add(tr(ball(7, 14), x, y, 6), '#ff8a1f') if j == 0 else bush(x, y, 7, 4, leafs=3, dens=.4, cols=[('#2b6b2e', '#46963a', '#7cc354', '#b5e57a'), ('#6b2b4a', '#96365f', '#c3547c', '#e57aa0'), ('#3a6b2b', '#5f963a', '#a2c354', '#d8e57a')][j-1])
    valla([(450, 1695), (620, 1695), (620, 1815), (450, 1815), (450, 1695)], hueco=(535, 1815)); pozo(985, 1870); valla([(1130, 1520), (1250, 1505), (1370, 1530)]); valla([(2130, 1560), (2250, 1530), (2380, 1560)]); valla([(1730, 1700), (1840, 1760), (1900, 1860)])
    for i, (x, y, r) in enumerate(ARB_P): arbol(x, y, r, 'v', i)
    for x, y, s in [(700, 1430, 24), (725, 1455, 15), (1450, 1880, 26), (1480, 1905, 16), (2180, 1660, 25), (2150, 1685, 15), (2980, 1740, 32), (3015, 1770, 20), (280, 1760, 28), (310, 1790, 16), (2860, 1640, 22), (1700, 2000, 22)]: B(stone()).add(tr(rock(s, .75), x, y, gz(x, y)+s*.25), pick(['#a3ab99', '#929b89', '#b4bba8'])); sol(x, y, s*.95)
    for x, y in [(640, 1500), (1240, 1760), (2010, 1590), (2780, 1660), (2960, 1560), (260, 1680), (1720, 1560), (2380, 1880), (900, 1980), (1370, 1390), (3130, 1780), (1960, 1800)]:
        for _ in range(3): bush(x+RNG.uniform(-34, 34), y+RNG.uniform(-24, 24), RNG.uniform(14, 24), gz(x, y), leafs=5, flowers=((RNG.choice(['#ff8fbf', '#fff1a8', '#c9a0ff']), '#ffffff'), .12))
    BL = unary_union([ROAD.buffer(46), ROADW.buffer(46), ROADE.buffer(46), Point(*FORT).buffer(200), ag, est, sbox(445, 1690, 625, 1820)]); shapely.prepare(BL); COL = [('#fff6c9', '#ffd84a'), ('#ff8fbf', '#ffc3dc'), ('#a78bfa', '#d6c7ff'), ('#ff7d5c', '#ffb59c'), ('#ffffff', '#ffe9f3'), ('#6cc4ff', '#bfe4ff')]
    for _ in range(95):   # manchas de flores del mismo color, como en un prado de verdad
        cx, cy = RNG.uniform(40, 3160), RNG.uniform(1400, 2020); c = RNG.choice(COL)
        for _ in range(RNG.randint(9, 20)):
            x, y = cx+RNG.gauss(0, 34), cy+RNG.gauss(0, 24)
            if not BL.contains(Point(x, y)) and B2(np.array([x]))[0]+30 < y < B3(np.array([x]))[0]: flower(x, y, gz(x, y)+7, RNG.uniform(4, 6), RNG.choice(c))
def puente(xa, ya, xb, yb, w):
    n = int((xb-xa)/11)
    for i in range(n): t = (i+.5)/n; B(wood()).add(tr(cbox(10, w, 6, 1.6), xa+(xb-xa)*t, ya, 1+9*math.sin(t*math.pi)), pick(['#c08a4e', '#ad7a42', '#cf9a5c']))
    for s in (-1, 1):
        B(wood(), True).add(tube([(xa+(xb-xa)*t, ya+s*(w/2-2), 18+10*math.sin(t*math.pi)) for t in np.linspace(0, 1, 9)], 3.4, 8), '#8a5a2b'); [B(wood()).add(tr(cbox(6, 6, 24, 1.5), xa+(xb-xa)*t, ya+s*(w/2-2), 3), '#7a4d24') for t in (0, .33, .67, 1)]
        for q in np.linspace(xa, xb, 6): DATA['agua'].append([round(q), round(ya+s*(w/2+3)), 9])
def valla(P, hueco=None):
    L = LineString(P); n = int(L.length/30)
    for i in range(n+1):
        p = L.interpolate(min(i*30, L.length)); z = gz(p.x, p.y)
        if hueco and math.hypot(p.x-hueco[0], p.y-hueco[1]) < 26: continue
        B(wood()).add(tr(cbox(6.5, 6.5, 24, 1.6), p.x, p.y, z), pick(['#a9753f', '#94642f'])); sol(p.x, p.y, 9)
        if i < n:
            q = L.interpolate(min((i+1)*30, L.length))
            if hueco and math.hypot(q.x-hueco[0], q.y-hueco[1]) < 26: continue
            for h in (10, 19): B(wood(), True).add(tube([(p.x, p.y, z+h+RNG.uniform(-1, 1)), (q.x, q.y, z+h+RNG.uniform(-1, 1))], 2.4, 6), pick(['#b98448', '#a6733a'])); sol((p.x+q.x)/2, (p.y+q.y)/2, 9)
def pozo(x, y):
    z = gz(x, y); ringstones(x, y, 17, 29, 12, z-2, 20, ['#b3b0a4', '#9f9c90', '#c4c1b4'], b=3); B(water('pozo', '#0b3a4c', '#1f6f86', '#9fe0ea')).add(tr((np.array([(math.cos(i*TAU/20)*18, math.sin(i*TAU/20)*18, 6) for i in range(20)]), [list(range(20))]), x, y, z), '#333333'); [B(wood()).add(tr(cbox(5, 5, 46, 1), x+s*25, y, z), '#7a4d24') for s in (-1, 1)]; B(wood(), True).add(tube([(x-27, y, z+40), (x+27, y, z+40)], 3.4, 8), '#a9753f'); B(wood()).add(tr(cyl(7, 11, 12), x+3, y, z+20), '#a9753f'); sol(x, y, 31)
# ---------------------------------------------------------------- cementerio y cueva de Marceline
def seco(x, y, s, sd):   # árbol muerto retorcido
    R = random.Random(sd); z = gz(x, y); c = '#4a3b4f'
    def rama(p, a, L, r, k):
        P_ = [p]; q = p
        for i in range(4): a += R.uniform(-.45, .45); q = (q[0]+math.cos(a)*L/4, q[1]+math.sin(a)*L/4, q[2]+L*(.16 if k else .2)); P_.append(q)
        B(wood(), True).add(tube(P_, r, 8, r*.42), pick([c, '#574560']))
        if k < 3: [rama(P_[R.choice([2, 3, 4])], a+R.choice([-1, 1])*R.uniform(.5, 1.1), L*.66, r*.5, k+1) for _ in range(2 if k else 3)]
    B(wood(), True).add(tr(lathe([(s*.24, -2), (s*.15, 10), (s*.12, 34)], 10), x, y, z), c); [rama((x, y, z+30), i*TAU/5+R.uniform(-.3, .3), s*.8, s*.1, 0) for i in range(5)]; sol(x, y, max(10, s*.2))
def tumba(x, y, k, a=0):
    z = gz(x, y); S = pick(['#8f8aa0', '#7d788f', '#a19cb0']); B(soil(), True).add(tr((ball(1, 16)[0]*np.array([14, 25, 6]), ball(1, 16)[1]), x, y+22, z), '#4a3a3f'); w, h = 27, 34
    q = Polygon([(-w/2, 0), (w/2, 0), (w/2, h*.6), (w*.35, h*.88), (0, h), (-w*.35, h*.88), (-w/2, h*.6)]) if k % 3 else unary_union([sbox(-4.5, 0, 4.5, 38), sbox(-14, 20, 14, 29)])
    g = prism(q, 0, 9, 2); V = np.c_[g[0][:, 0], -g[0][:, 1]*math.cos(1.0), g[0][:, 1]*math.sin(1.0)+g[0][:, 2]*.55]; V[:, 1] += g[0][:, 2]*.8; B(stone()).add(tr((V, [f[::-1] for f in g[1]]), x, y, z, rot=a), S); B(stone()).add(tr(cbox(33, 13, 6, 2), x, y+2, z, rot=a), S*.85); sol(x, y, 15)
    if k % 4 == 1: [flower(x+q_, y+36, z+7, 4, c) for q_, c in ((-6, '#c9a0ff'), (0, '#ffffff'), (6, '#ff8fbf'))]
def cementerio():
    for gx, gy, nx, ny in [(330, 2170, 5, 2), (700, 2330, 4, 2), (330, 2395, 3, 2), (1560, 2150, 4, 1), (1710, 2300, 3, 2)]:
        for i in range(nx):
            for j in range(ny):
                if RNG.random() < .9: tumba(gx+i*66+RNG.uniform(-5, 5), gy+j*96+RNG.uniform(-6, 6), RNG.randint(0, 11), RNG.uniform(-.1, .1))
    mausoleo(960, 2170); verja([(255, 2110), (640, 2110)]); verja([(255, 2110), (255, 2500), (560, 2520)]); verja([(1500, 2110), (1800, 2105)]); verja([(1880, 2130), (1890, 2400)])
    for i, (x, y, s) in enumerate([(160, 2160, 74), (130, 2420, 80), (640, 2230, 62), (1080, 2380, 78), (1400, 2120, 66), (1920, 2470, 76), (1960, 2200, 60), (1640, 2470, 58), (860, 2480, 70), (3120, 2200, 72), (3130, 2480, 66), (2400, 2600-20, 50)]): seco(x, y, s, 50+i)
    for x, y in [(700, 2150), (1120, 2230), (1480, 2300), (1850, 2450), (420, 2340), (90, 2300), (1000, 2470), (3110, 2350)]: calabaza(x, y, RNG.uniform(13, 18)); calabaza(x+24, y+12, RNG.uniform(9, 12))
    for x, y in [(1150, 2110), (1330, 2210), (1370, 2400), (1510, 2540-20), (2010, 2230), (2000, 2360)]: farol(x, y)
def calabaza(x, y, r):
    z = gz(x, y); n = 48; g = ball(r, n); a = np.arctan2(g[0][:, 1], g[0][:, 0]); V = g[0]*np.c_[1+.1*np.abs(np.sin(a*5)), 1+.1*np.abs(np.sin(a*5)), np.full(len(a), .78)]; B(gloss(), True).add(tr((V, g[1]), x, y, z+r*.6), '#e8761c'); B(wood(), True).add(tube([(x, y, z+r*1.2), (x+3, y-2, z+r*1.6)], 2.6, 6, 1.6), '#5b6b2a'); sol(x, y, r)
def farol(x, y): z = gz(x, y); B(metal(), True).add(tr(cyl(3, 52, 8, 1), x, y, z), '#2a2434'); B(stone()).add(tr(cyl(9, 7, 8, 2), x, y, z), '#5b5570'); B(glow(9), True).add(tr(ball(7, 14), x, y, z+58), '#8dffb8'); [B(metal(), True).add(tube([(x+math.cos(a)*8, y+math.sin(a)*8, z+50), (x+math.cos(a)*9, y+math.sin(a)*9, z+60), (x, y, z+69)], 1.2, 5), '#2a2434') for a in (.5, 2.1, 3.6, 5.2)]; lamp(x, y, z+66, '#7dffb0', 5); sol(x, y, 8); luz(x, y, 95, '125,255,176', .3)
def verja(P):
    L = LineString(P); n = int(L.length/13)
    for i in range(n+1):
        p = L.interpolate(min(i*13, L.length)); z = gz(p.x, p.y)
        if i % 8 == 0: B(stone()).add(tr(cbox(15, 15, 34, 2.5), p.x, p.y, z), '#7d788f'); B(stone(), True).add(tr(ball(6.5, 12), p.x, p.y, z+38), '#a19cb0')
        else: B(metal(), True).add(tr(lathe([(1.7, 0), (1.7, 26), (3, 28), (.4, 35)], 6), p.x, p.y, z), '#2c2738')
        if i % 2 == 0: sol(p.x, p.y, 9)
    for h in (9, 23): B(metal(), True).add(tube([(*L.interpolate(min(i*26, L.length)).coords[0], gz(*L.interpolate(min(i*26, L.length)).coords[0])+h) for i in range(int(L.length/26)+2)], 1.6, 6), '#2c2738')
def mausoleo(x, y):
    z = gz(x, y); S = ['#8f8aa0', '#7d788f', '#a19cb0', '#868199']
    for i in range(3): B(stone()).add(tr(cbox(168-i*16, 134-i*16, 7, 2), x, y, z+i*6), pick(S, .04))
    gable(x-56, y-44, x+56, y+34, z+62, 30, cols=('#6f6a86', '#625d78', '#7d7894', '#575270'), over=10, tile=16, ridge='#4b4663', walls='#a19cb0'); [B(stone(), True).add(tr(lathe([(9, 0), (9, 5), (6.4, 8), (6, 46), (9, 50), (9, 54)], 14), x+q, y+50, z+18), '#b3aec4') for q in (-48, -18, 18, 48)]; B(stone()).add(tr(cbox(122, 20, 9, 2.4), x, y+50, z+72), '#a19cb0'); B(glow(4)).add(tr(cbox(22, 3, 30, 1), x, y+36, z+18), '#5effa0'); lamp(x, y+52, z+30, '#5effa0', 9); [sol(x+q, y-4, 48) for q in (-24, 24)]; [sol(x+q, y+46, 14) for q in (-48, -24, 0, 24, 48)]; luz(x, y+60, 120, '94,255,160', .25)
def cueva():   # paredón de roca con la casa de Marceline dentro, agua turquesa, setas y cristales
    x, y, w, h, d0, d1 = CAVE; T = 70; ext = sbox(x, y, x+w, y+h); ins = rrect(x+T-6, y+T-6, x+w-T+6, y+h-T+6, 60); boca = sbox(x-60, d0+6, x+T+20, d1-6); pared = ext.buffer(26, quad_segs=3).difference(ins).difference(boca); shapely.prepare(pared)
    def hf(X, Y):
        e = shapely.distance(shapely.boundary(pared), shapely.points(X, Y)); inn = shapely.contains_xy(pared, X, Y); return np.where(inn, 4+118*np.clip(e/34, 0, 1)**.55*(1+.2*fnoise(X, Y, .02, 61)), -25)
    def cf(X, Y, Z): t = np.clip(Z/140+fnoise(X, Y, .03, 62)*.25, 0, 1); c = ramp(t, [(0, '#2c2440'), (.45, '#54476e'), (.8, '#7a6b94'), (1, '#93849f')]); m = np.clip((fnoise(X, Y, .017, 63)-.12)*4, 0, .8)[..., None]*(Z > 95)[..., None]; return c*(1-m)+lin('#4c7a4e')*m
    terrain(x-46, y-46, x+w+46, y+h+46, 13, hf, cf, stone(), smooth=False, jitter=.3, mask=lambda X, Y: hf(X, Y) > -10)
    cobbles(ins.union(boca), 46, -4, 7, ['#4a4260', '#544b6c', '#413a56', '#5c5376'], 5, 3); slab(ins.union(boca).buffer(6), -8, -3, '#231c33', soil())
    ag = unary_union([Point(2870, 2400).buffer(70), Point(2760, 2430).buffer(48), Point(2940, 2340).buffer(46)]).buffer(-10).buffer(10); slab(ag.buffer(10).difference(ag), -4, 6, '#6d6288', stone(), 3); pool(ag, 4.6, mat('turq', .05, noise=.0, ao=0, emit=1.1, coat=1), 40); recolor('turq', lambda c: c[:, :1]*lin('#46e0d2')+(1-c[:, :1])*lin('#0a5b7d')); lamp(2860, 2390, 60, '#3ff0e0', 26); luz(2860, 2400, 210, '70,230,220', .15)
    for q in ag.buffer(-14).segmentize(34).exterior.coords: DATA['agua'].append([round(q[0]), round(q[1]), 18])
    # la casa: tejado granate, porche, lámpara y el bajo-hacha apoyado
    hx, hy = 2710, 2215
    for i in range(20): B(wood()).add(tr(cbox(11, 152, 8, 1.6), hx-114+i*12, hy+8, 1), pick(['#9b86a8', '#8a7699', '#ab96b6']))
    gable(hx-86, hy-52, hx+58, hy+42, 60, 46, cols=('#8e2f4f', '#7d2745', '#a03a5b', '#6e213c'), over=10, tile=13, ridge='#561830', walls='#c9b3d6'); gable(hx+44, hy-22, hx+106, hy+44, 44, 30, cols=('#8e2f4f', '#7d2745', '#a03a5b', '#6e213c'), over=8, tile=12, ridge='#561830', walls='#c9b3d6'); B(stone()).add(tr(cbox(20, 20, 116, 3), hx-50, hy-26), '#6a5f86')
    B(glow(5)).add(tr(cbox(24, 3, 24, 1), hx-40, hy+43, 16), '#ffcf70'); B(wood()).add(tr(cbox(24, 4, 40, 1), hx+4, hy+43, 8), '#5b1f2f'); lamp(hx-40, hy+70, 40, '#ffc070', 16); luz(hx-30, hy+70, 170, '255,190,110', .2); hacha(hx+52, hy+70); [B(cloth(), True).add(tr(lathe([(14, 0), (16, 8), (13, 15)], 18), hx-92, hy+64, 9), '#c03050')]
    for i in range(4): B(wood()).add(tr(cbox(52, 10, 9-i*2, 1.5), hx+4, hy+90+i*10, 0), '#8a7699')
    [sol(hx+q, hy-4, 50) for q in (-44, 0, 26)]; [sol(hx+q, hy+12, 36) for q in (74, )]
    for cx, cy, n in [(2300, 2150, 5), (2960, 2160, 6), (2560, 2430, 5), (2360, 2440, 4), (2470, 2160, 4), (2930, 2470-10, 3)]:   # setas de luz y cristales
        for i in range(n):
            px, py = cx+RNG.uniform(-34, 34), cy+RNG.uniform(-22, 22); r = RNG.uniform(6, 14); c = RNG.choice(['#7ef7ff', '#c08bff', '#ff8bd6']); B(cloth(), True).add(tr(lathe([(r*.35, 0), (r*.25, r*1.4)], 10), px, py, 2), '#e6dcf2'); B(glow(1.6), True).add(tr(lathe([(r, r*1.2), (r*.96, r*1.5), (r*.6, r*1.95), (r*.1, r*2.1)], 18), px, py, 2), c); lamp(px, py, r*3.4, c, 1.4); 
        luz(cx, cy, 110, '170,140,255', .2); sol(cx, cy, 20)
    # las paredes de siempre (colisión)
    wall(x, y, w, T); wall(x, y+h-T, w, T); wall(x+w-T, y, T, h); wall(x, y, T, d0-y); wall(x, d1, T, y+h-d1)
def recolor(name, f):
    for k, b in BS.items():
        if k[0] == name: b.C = [f(c) for c in b.C]
def hacha(x, y):   # el bajo con forma de hacha
    q = Polygon([(-20, -5), (-31, -23), (-9, -15), (1, -5), (1, 5), (-9, 15), (-31, 23), (-20, 5)]); B(gloss()).add(tr(prism(q, 0, 6, 1.6), x, y, 11, rot=-.5), '#c3172f'); B(metal()).add(tr(prism(q.buffer(-4), 5, 7, .8), x, y, 11, rot=-.5), '#e8edf5'); B(wood()).add(tr(cbox(52, 5, 4, 1), x+22, y-12, 14, rot=-.5), '#2a1a20'); B(metal()).add(tr(cbox(12, 9, 4, 1), x+48, y-26, 14, rot=-.5), '#c3172f')
# ---------------------------------------------------------------- reino de fuego
def fuego():
    fx, fy = FIRE; lv = lava(); isla = circle(fx, fy, 186, 80); lago = Polygon([(fx+math.cos(a)*(292+16*math.sin(a*5)+11*math.sin(a*9+1)), fy+math.sin(a)*(250+14*math.sin(a*6+2))) for a in np.linspace(0, TAU, 120, endpoint=False)]); canal = [suave(LineString(P_)).buffer(r) for P_, r in [([(1330, 2860), (1180, 2790), (1050, 2830), (900, 2760), (760, 2800), (620, 2920), (430, 2900), (260, 2990), (-20, 2960)], 34), ([(1870, 2880), (2020, 2800), (2180, 2830), (2330, 2740), (2520, 2780), (2700, 2900), (2900, 2860), (3220, 2950)], 34)]]
    lagos = [Point(560, 2700).buffer(46), Point(2740, 3080).buffer(78).union(Point(2830, 3050).buffer(54)), Point(980, 3060).buffer(76).union(Point(900, 3100).buffer(56)), Point(2420, 3010).buffer(48), Point(240, 2720).buffer(52)]; R = unary_union([lago, *canal, *lagos]).buffer(-8).buffer(8); hoyo(R)
    for p in polys(R): B(lv).add(tapa(p.buffer(8), -14), '#ff7a18')
    for p in polys(R):
        ln = p.exterior
        for i in range(int(ln.length/24)): q = ln.interpolate(i*24+RNG.uniform(-6, 6)); s = RNG.uniform(9, 19); B(stone()).add(tr(rock(s, .8), q.x, q.y, -4), pick(['#3a201c', '#4a2820', '#2c1815', '#5a3026']))
    for cx, cy, r, e in [(fx-240, fy, 6, 60), (fx+240, fy, 6, 60), (fx, fy+215, 6, 60), (560, 2700, 6, 26), (2770, 3070, 6, 40), (950, 3075, 6, 40), (2420, 3010, 6, 26), (1050, 2830, 6, 26), (640, 2900, 6, 26), (300, 2980, 6, 26), (2200, 2820, 6, 26), (2620, 2840, 6, 26), (3000, 2880, 6, 26), (240, 2720, 6, 26)]: lamp(cx, cy, 46, '#ff6a1c', e, 24); luz(cx, cy, 200 if e < 50 else 300, '255,110,30', .25)
    # islote con el palacio de fuego
    slab(isla, -14, 4, '#3a1f1b', stone(), 5); [ringstones(fx, fy, r, r+22, int(r*.2), 3, 5, ['#4b2a24', '#5a322a', '#40231e', '#663a2f'], off=(k % 2)*.5) for k, r in enumerate(range(118, 184, 22))]
    palacio(fx, fy)
    B(stone()).add(prism(sbox(fx-42, fy-272, fx+42, fy-160), -12, 5, 3), '#4b2a24'); ashlar(sbox(fx-40, fy-276, fx+40, fy-172), 17, 20, 34, 4, 5, ['#6a3a30', '#5a322a', '#7a463a'])
    for sx in (-1, 1): [B(stone()).add(tr(cbox(13, 24, 22, 3), fx+sx*46, fy-268+i*31, 0), pick(['#4b2a24', '#5a322a'])) for i in range(4)]; brazier(fx+sx*52, fy-292, 17, 34); sol(fx+sx*52, fy-292, 18); luz(fx+sx*52, fy-292, 130, '255,150,50', .5)
    for q in isla.buffer(24).segmentize(30).exterior.coords:
        if not (abs(q[0]-fx) < 60 and q[1] < fy): DATA['agua'].append([round(q[0]), round(q[1]), 20])
    for g in polys(R):
        for off in (22, 60):
            b = g.buffer(-off)
            for bb in polys(b):
                for q in bb.exterior.segmentize(38).coords:
                    if math.hypot(q[0]-fx, q[1]-fy) > 205 and not (abs(q[0]-fx) < 66 and q[1] < fy): DATA['agua'].append([round(q[0]), round(q[1]), 24])
    for x0, y0, a in PUENTES_F:
        for i in range(7): t = i/6-.5; B(stone()).add(tr(cbox(17, 62, 9, 3), x0+math.cos(a)*t*108, y0+math.sin(a)*t*108, 2+5*math.cos(t*math.pi), rot=a), pick(['#6a3a30', '#5a322a', '#7a463a']))
        for t in (-.55, .55):
            for s in (-1, 1): px, py = x0+math.cos(a)*t*108-math.sin(a)*s*36, y0+math.sin(a)*t*108+math.cos(a)*s*36; B(stone()).add(tr(lathe([(10, 0), (8, 26), (11, 30), (3, 40)], 6), px, py, 0), '#4b2a24'); sol(px, py, 11)
    DATA['agua'][:] = [q for q in DATA['agua'] if not any(abs((q[0]-x0)*math.cos(a)+(q[1]-y0)*math.sin(a)) < 74 and abs(-(q[0]-x0)*math.sin(a)+(q[1]-y0)*math.cos(a)) < 46 for x0, y0, a in PUENTES_F)]
    for x, y, s in [(200, 2620, 40), (420, 2660, 30), (720, 2660, 46), (840, 2900, 36), (520, 3080, 54), (330, 3120, 42), (130, 3120, 50), (1160, 2960, 40), (1230, 3120, 50), (1010, 2680, 34), (1960, 3060, 48), (2090, 2960, 34), (2200, 3120, 52), (2570, 2640, 40), (2380, 2900, 34), (2920, 2700, 46), (3080, 2780, 50), (3100, 3090, 56), (2560, 3140, 44), (1330, 2650, 32), (1860, 2660, 34), (2110, 2660, 40), (720, 3140, 38)]: columnas(x, y, s)
    for x, y, s in [(380, 2790, 60), (800, 3020, 60), (2280, 2920, 58), (2960, 3010, 62), (1980, 2720, 48), (1130, 2700, 44)]: seco(x, y, s, 900+x)
    for x, y in [(1440, 2640), (1760, 2640), (1300, 2760), (1905, 2760), (480, 2990), (2640, 2990)]: brazier(x, y, 15, 32); sol(x, y, 16); luz(x, y, 130, '255,150,50', .5)
PUENTES_F = [(1050, 2830, 1.57), (520, 2912, 1.4), (2180, 2826, 1.57), (2620, 2838, 2.1)]
def tapa(p, z): t = [q for q in shapely.constrained_delaunay_triangles(p).geoms]; V, F = [], []; [(F.append([len(V), len(V)+1, len(V)+2]), V.extend([(a, b, z) for a, b in (lambda c: c if (c[1][0]-c[0][0])*(c[2][1]-c[0][1])-(c[1][1]-c[0][1])*(c[2][0]-c[0][0]) > 0 else c[::-1])(list(q.exterior.coords)[:3])])) for q in t]; return np.array(V), F
def columnas(x, y, s):   # columnas de basalto
    R = s; r = s*.27
    for i in range(-3, 4):
        for j in range(-3, 4):
            px, py = x+(i+(j % 2)*.5)*r*1.74, y+j*r*1.5; d = math.hypot(px-x, py-y)
            if d < R: B(stone()).add(tr(lathe([(r*.98, 0), (r*.98, h_ := (R-d)*.9+RNG.uniform(6, 26)), (r*.86, h_+3)], 6), px, py, -3, rot=math.pi/6), pick(['#4a2b28', '#3b211f', '#5c3730', '#6b433a'], .1))
    sol(x, y, s*.95)
def palacio(x, y):   # palacio de la Princesa Llama: corona de obsidiana con lava por dentro
    O = ['#5b2a22', '#6e342a', '#4a211b', '#7d3e31']; g5 = glow(7)
    for r0, r1, z0, h, n in [(84, 108, 0, 60, 26), (50, 70, 0, 100, 18)]:
        for k in range(int(h/15)): ringstones(x, y, r0, r1, n, z0+k*15, 14, O, off=(k % 2)*.5, b=3)
    B(g5).add(tapa(circle(x, y, 84).difference(circle(x, y, 70)), 30), '#ff5a14'); B(lava('lava2', 3.2, 9)).add(tapa(circle(x, y, 51), 74), '#ff7a18'); lamp(x, y, 130, '#ff7a28', 60, 20)
    for i in range(10):   # púas de la corona exterior
        a = i*TAU/10+math.pi/10; px, py = x+math.cos(a)*100, y+math.sin(a)*100
        V = [(px+math.cos(a+j*TAU/4+.78)*17, py+math.sin(a+j*TAU/4+.78)*17, 56) for j in range(4)]+[(px+math.cos(a+j*TAU/4+.78)*11+math.cos(a)*7, py+math.sin(a+j*TAU/4+.78)*11+math.sin(a)*7, 100) for j in range(4)]+[(px-math.cos(a)*14, py-math.sin(a)*14, 160)]; B(gloss()).add((np.array(V), [[j, (j+1) % 4, 4+(j+1) % 4, 4+j] for j in range(4)]+[[4+j, 4+(j+1) % 4, 8] for j in range(4)]), pick(['#8a2f1e', '#a63a22', '#74251a']))
    for i in range(6): a = i*TAU/6+math.pi/6; px, py = x+math.cos(a)*60, y+math.sin(a)*60; B(gold(), True).add(tr(lathe([(9, 0), (11, 8), (6, 16), (8, 22), (.6, 54)], 12), px, py, 100), '#ffb23a')
    for i in range(6):   # torres en las esquinas con llama
        a = i*TAU/6; px, py = x+math.cos(a)*146, y+math.sin(a)*146; [ringstones(px, py, 4, 23, 8, k*13, 12, O, off=(k % 2)*.5, b=2.5) for k in range(6)]; B(stone()).add(tr(lathe([(27, 0), (29, 6), (22, 7), (20, 2)], 10), px, py, 76), '#7d3e31'); B(g5, True).add(tr(cyl(20, 3, 18), px, py, 76), '#ff7a1c'); lamp(px, py, 112, '#ff7a28', 16); luz(px, py, 120, '255,150,50', .5); sol(px, py, 26)
    B(stone()).add(prism(sbox(x-24, y-122, x+24, y-96), 0, 72, 4), '#7d3e31'); B(glow(5)).add(tr(cbox(28, 4, 42, 2), x, y-123, 6), '#ffb23a'); lamp(x, y-150, 40, '#ff9a3a', 18); sol(x, y, 112)
# ---------------------------------------------------------------- suelo
def suelo():
    def hf(X, Y):
        h = base_h(X, Y)
        for r in HOYOS: d = shapely.contains_xy(r, X, Y); h = np.where(d, -44, h)
        return h
    CAM = unary_union([ROAD.buffer(36), ROADW.buffer(30), ROADE.buffer(30)]); shapely.prepare(CAM)
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .006, 1), fnoise(X, Y, .02, 2), fnoise(X, Y, .07, 3, 2); t = np.clip(.5+.4*n1+.3*n2, 0, 1)
        ice = ramp(np.clip(.55+.35*fnoise(X*.5, Y*1.6, .014, 4)+.15*n3, 0, 1), [(0, '#a9cdec'), (.45, '#d3e7f8'), (1, '#f7fbff')])
        dul = ramp(np.clip(t+.12*n3, 0, 1), [(0, '#f58fbb'), (.45, '#fbb0cf'), (.8, '#fecfe0'), (1, '#fff0ec')]); r = np.sin((np.hypot((X % 260)-130, (Y % 230)-115)*.0+n1*9+n2*3)*3.1); dul = np.where((np.abs(r) < .13)[..., None], dul*.4+lin('#fff6f5')*.6, dul)
        pra = ramp(t, [(0, '#2f6b2c'), (1, '#4a8a36')]); tum = ramp(np.clip(t+.15*n3, 0, 1), [(0, '#2b2542'), (.5, '#3f3759'), (1, '#54506b')]); fue = ramp(np.clip(t+.2*n3, 0, 1), [(0, '#2a1310'), (.5, '#45211a'), (1, '#66342a')])
        y1, y2, y3, y4 = B1(X), B2(X), B3(X), B4(X); s = lambda b, w: sm((Y-b)/w+.5)[..., None]
        c = ice; k = s(y1, 5); c = c*(1-k)+dul*k; k = s(y2, 6); c = c*(1-k)+pra*k; k = s(y3+n2*30, 70); c = c*(1-k)+tum*k; k = s(y4+n2*30, 60); c = c*(1-k)+fue*k
        m = np.clip(1-shapely.distance(CAM, shapely.points(X, Y))/16, 0, 1)[..., None]*(Y > y2)[..., None]*.75; c = c*(1-m)+np.where((Y > y3)[..., None], lin('#4b4058'), lin('#8a6a3e'))*m; return c
    terrain(-20, -20, W+20, W+20, 5, hf, cf, mat('suelo', .85, noise=.12, nscale=3, bump=.35, bscale=18, ao=.35), smooth=True)
    X0 = np.arange(-20, W+21, 20); a, b = B2(X0)+22, B3(X0)+6; pr = Polygon(list(zip(X0, a))+list(zip(X0[::-1], b[::-1]))); Q = unary_union([r.buffer(8) for r in HOYOS]+[ROAD.buffer(33), ROADW.buffer(27), ROADE.buffer(27), Point(*FORT).buffer(70)]); briznas(pr.difference(Q), .075, [('#4f9a3a', '#79c24a', '#3c8036')], (5, 11))
    c, d = B3(X0)-10, B4(X0)-10; q2 = Polygon(list(zip(X0, c))+list(zip(X0[::-1], d[::-1]))).difference(Q).difference(sbox(CAVE[0]-30, CAVE[1]-30, CAVE[0]+CAVE[2]+30, CAVE[1]+CAVE[3]+30)).difference(ROADE.buffer(30)); briznas(q2, .03, [('#5b5488', '#7d6fae', '#3f3a63')], (5, 12))
    for _ in range(700):   # guijarros y placas de basalto
        x, y = RNG.uniform(0, W), RNG.uniform(2600, W)
        if any(r.contains(Point(x, y)) for r in HOYOS): continue
        s = RNG.uniform(3, 9); B(stone()).add(tr(rock(s, .5), x, y, gz(x, y)), pick(['#5a322a', '#40231e', '#6f4236', '#2c1815']))
def briznas(reg, dens, pal, H):
    X, Y = pts_in(reg, int(reg.area*dens)); n = len(X); z = base_h(X, Y); h = NR.uniform(*H, n)*(1+.25*wob(X, Y, .02, 1)); a = NR.uniform(0, TAU, n); lean = NR.uniform(.35, 1, n)*h; w = 2.5*NR.uniform(.7, 1.3, n); ca, sa = np.cos(a), np.sin(a); V = np.empty((n, 3, 3)); V[:, 0] = np.c_[X-sa*w, Y+ca*w, z]; V[:, 1] = np.c_[X+sa*w, Y-ca*w, z]; V[:, 2] = np.c_[X+ca*lean, Y+sa*lean, z+h]
    c = [lin(q) for q in pal[0]]; t = np.clip(.5+.55*fnoise(X, Y, .005, 71)*1.4+NR.normal(0, .2, n), 0, 1)[:, None]; C = c[0]*(1-t)+c[1]*t; C = np.where((NR.random(n) < .22)[:, None], c[2], C)*NR.uniform(.85, 1.15, n)[:, None]; C3 = np.repeat(C, 3, 0); C3[0::3] *= .7; C3[1::3] *= .7; nz = np.repeat(np.c_[ca*.35, sa*.35, np.ones(n)], 3, 0); nz /= np.linalg.norm(nz, axis=1, keepdims=True); B(leaf(), True).add((V.reshape(-1, 3), np.arange(3*n), np.full(n, 3)), C3, normals=nz)
def sol_(): start(sun=3.9, elev=48, az=-128, warm=(1, .89, .74), sky=(.5, .62, .88), skyk=.95, soft=2.4)
def piezas(out):   # copas: algodón de azúcar (rosa, menta, lila) y pino nevado; pingüino
    sol_()
    for i, c in enumerate([('#d9538f', '#f585b6', '#ffb1d3', '#ffe3ef'), ('#4fae9f', '#7fd6c4', '#b0efdf', '#eafff8'), ('#8d63c9', '#b18be6', '#d2b6f7', '#f4eaff')]): seed(300+i); nube(130+i*260, 130, 100, c, i)
    shoot(out, 0, 0, 1040, 260, 1.4, 40, alpha=True)
def nube(x, y, r, c, sd):
    m = mat('algodon', .9, noise=.12, nscale=6, bump=.8, bscale=16, ao=.45, trans=.35); L = crown(r, sd+3, 8)
    for bx, by, bz, br in L:
        n = 40; g = ball(br*1.02, n); V = g[0]; d = V/np.linalg.norm(V, axis=1, keepdims=True); f = fnoise(d[:, 0]*3+bx, d[:, 1]*3+by+d[:, 2]*2, 1.1, sd, 3); V = V*(1+.09*f)[:, None]; t = np.clip((V[:, 2]+bz)/(r*1.15)+.1*f, 0, 1); C = ramp(t, [(0, c[0]), (.35, c[1]), (.7, c[2]), (1, c[3])]); B(m, True).add(tr((V, g[1]), x+bx, y+by, bz), C)
def main():
    a = sys.argv[1:]; out = a[0]
    if len(a) > 1 and a[1] == 'piezas': return piezas(out)
    if len(a) > 1 and a[1] == 'fuerte': sol_(); seed(77); copafuerte(300, 300); return shoot(out, 0, 0, 600, 600, float(a[2]) if len(a) > 2 else 1.25, 48, alpha=True)
    k = float(a[1]) if len(a) > 1 else .3; sp = int(a[2]) if len(a) > 2 else 12; box = [int(q) for q in a[3].split(',')] if len(a) > 3 else [0, 0, W, W]
    t = time.time(); sol_()
    for i, f in enumerate([helado_, dulce, pradera, cementerio, cueva, fuego]): seed(400+i); f(); print(f.__name__, round(time.time()-t), flush=True)
    seed(500); ladrillos(ROAD, 60, ['#f2c23e', '#e8b22e', '#f8d05c', '#dca428'], 5, borde=['#c9b07a', '#b39a66', '#d8c28e']); ladrillos(ROADN, 48, ['#ffb3cf', '#ffd6e4', '#fff1ec', '#ff9fc4'], 4); ladrillos(ROADW, 46, ['#cbb58a', '#b9a274', '#d8c59c'], 4, kk=.12); ladrillos(ROADE, 46, ['#a79db8', '#948aa6', '#b8aec8'], 4, kk=.12); suelo()
    layer('fuerte'); 
    for bx, by, bz, br in [(0, -30, 200, 96), (-105, -50, 170, 84), (108, -62, 175, 86), (-60, -135, 190, 80), (66, -142, 185, 78), (-150, 40, 140, 62), (152, 30, 145, 64), (0, 62, 150, 50)]: B(leaf(), True, 'sombra').add(tr(ball(br, 14), FORT[0]+bx, FORT[1]+by, bz), '#305020')
    layer(None); print('modelo', round(time.time()-t), 's', flush=True)
    if box == [0, 0, W, W]: datos('ooo')
    shoot(out, *box, k, sp, hide=('fuerte',))
if __name__ == '__main__': main()
