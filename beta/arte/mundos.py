"""Piezas comunes de los siete mundos propios de la beta (Olimpo, Duat, Maravillas, Atlántida, Bifröst, Nautilus y Oz).
Usa el taller 3D de la alfa (../../alfa/arte: kit.py y mapa.py) sin tocarlo. Todo es de diseño propio y se ve desde arriba.
Uso: python olimpo.py salida.png [escala] [muestras] [x0,y0,x1,y1] · SOLO_DATOS=1 para sacar solo las colisiones."""
import os, sys, json
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQ, '..', '..', 'alfa', 'arte'))
from mapa import *
import mapa, kit
import gente as ge
C = 1600; rd = math.radians; DATA['altar'] = []; M.W = M.H = 3200
def datos(name, solo=False):   # como el de la alfa, pero en beta/arte/datos
    for q in ('sol', 'agua'):
        K = []
        for a in sorted(DATA[q], key=lambda a: -a[2]):
            if not any(math.hypot(a[0]-b[0], a[1]-b[1]) < b[2]*(.62 if q == 'agua' else .35) and math.hypot(a[0]-b[0], a[1]-b[1])+a[2] < b[2]*1.75 for b in K): K.append(a)
        DATA[q] = K
    d = os.path.join(AQ, 'datos'); os.makedirs(d, exist_ok=True); json.dump(DATA, open(os.path.join(d, name+'.json'), 'w'), separators=(',', ':'))
mapa.datos = datos
mapa.pool = lambda r, z, m, d=45, step=5: kit.pool(r, z, m, d, 11 if r.area > 3e5 else step)   # ríos largos: malla más gruesa, si no tarda un minuto
def pol(r, a, x=C, y=C): return x+math.cos(rd(a))*r, y+math.sin(rd(a))*r
def el(x, y, z, a, b, c, col, m=None, rot=0): q = ball(1, 24); B(m or mat('pelo', .85), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z, rot=rot), col)
def nubemat(): return mat('nube', 1, noise=.04, nscale=2, ao=.18, trans=.35, emit=.16)
def cristal(c='#9fe8ff', k=1.2): return mat('crist%g' % k, .12, noise=.12, nscale=6, ao=.25, emit=k, coat=1)
def ondas(X, Y, s, sd): return 1-np.abs(fnoise(X, Y, s, sd, 4))*1.7   # lomos redondeados con valles finos: nubes, coral blando
# ---------------------------------------------------------------- símbolos de los santuarios (caben en un círculo de 24)
def simbolo(k):
    if k == 'rayo': return Polygon([(4, -24), (-13, 4), (-2, 4), (-6, 24), (14, -6), (3, -6), (10, -24)])
    if k == 'ankh': return unary_union([Polygon([(math.cos(a)*9, -12+math.sin(a)*11) for a in np.linspace(0, TAU, 32)]).difference(Polygon([(math.cos(a)*4, -12+math.sin(a)*6) for a in np.linspace(0, TAU, 24)])), Polygon([(-3, -4), (3, -4), (5, 24), (-5, 24)]), Polygon([(-16, -4), (16, -4), (17, 4), (-17, 4)])])
    if k == 'corazon': return Polygon([(16*math.sin(t)**3*1.35, -(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))*1.35-1) for t in np.linspace(0, TAU, 60)[:-1]])
    if k == 'tridente': return unary_union([sbox(-2.6, -8, 2.6, 25), Polygon([(0, -26), (6, -15), (2.6, -15), (2.6, -6), (-2.6, -6), (-2.6, -15), (-6, -15)]), *[Polygon([(s*2, 2), (s*12, 0), (s*14, -10), (s*10.6, -9), (s*17, -23), (s*20, -8), (s*18, 4), (s*10, 8), (s*2, 8)]) for s in (-1, 1)]])
    if k == 'runa': return unary_union([LineString([(-11, 24), (-11, -24)]).buffer(3.2, cap_style=3), LineString([(-11, -21), (10, -9), (-9, 3)]).buffer(3, join_style=2), LineString([(-6, 3), (12, 23)]).buffer(3, cap_style=3)])
    if k == 'engrane': return Polygon([(math.cos(a)*(24 if (i//3) % 2 else 18), math.sin(a)*(24 if (i//3) % 2 else 18)) for i, a in enumerate(np.linspace(0, TAU, 61)[:-1])]).difference(circle(0, 0, 9, 24))
    if k == 'casa': return unary_union([Polygon([(0, -24), (24, -3), (18, 3), (0, -13), (-18, 3), (-24, -3)]), Polygon([(-14, 2), (0, -10), (14, 2), (14, 22), (-14, 22)])]).difference(sbox(-4.5, 8, 4.5, 23))
def altar(x, y, k, col, st=('#e9e0cd', '#dbd0b8'), st2=('#cfc2a6', '#c2b496'), rgb='145,230,255', aro='#e8b84a', m=None, rot=0, dz=0):   # santuario que se pisa: losa redonda con el símbolo encendido
    z = gz(x, y)+dz; slab(circle(x, y, 82, 48), z-14, z-3, lin(st2[0])*.55, stone(), b=2); ringstones(x, y, 62, 81, 22, z-6, 9, st, b=2.4); ringstones(x, y, 34, 58, 12, z-6, 8, st2, b=2); B(m or gold(), True).add(tr(lathe([(62, -2), (62, 4), (60, 5.5), (59, 5.5), (58, 3)], 64, False), x, y, z), aro)
    B(glow(2.4), True).add(tr(torus(60.2, 1.3, 64, 6), x, y, z+5), col); slab(circle(x, y, 32, 48), z-6, z+2, lin(col)*.1+.012, gloss(), b=1); B(m or gold(), True).add(tr(torus(33, 1.8, 48, 8), x, y, z+2.4), aro)
    q = shapely.affinity.translate(shapely.affinity.rotate(simbolo(k), math.degrees(rot), origin=(0, 0)), x, y); slab(q.buffer(1.7), z+1, z+3, aro, m or gold(), b=.6); slab(q, z+2, z+4.4, col, glow(1.6), b=.6)
    for i in range(8): a = i*TAU/8+.39; B(glow(2.4), True).add(tr(ball(3, 10), x+math.cos(a)*71, y+math.sin(a)*71, z+4), col)
    DATA['altar'].append([round(x), round(y)]); luz(x, y, 130, rgb, .12); lamp(x, y, z+46, col, 5, 14)
# ---------------------------------------------------------------- arquitectura clásica
MAR = ['#efe8d8', '#e4dbc8', '#f5efe2', '#d9cfba']
def estria(r, n=16, k=.09): return Polygon([(math.cos(a)*r*(1-k*(.5-.5*math.cos(n*a))), math.sin(a)*r*(1-k*(.5-.5*math.cos(n*a)))) for a in np.linspace(0, TAU, n*5+1)[:-1]])
def columna(x, y, r=17, h=104, cols=MAR, oro=None, choca=True, z=None):
    z = gz(x, y) if z is None else z; c = pick(cols, .05); B(stone()).add(tr(cbox(r*2.9, r*2.9, 9, 2.5), x, y, z-2), pick(cols, .05)); B(stone(), True).add(tr(lathe([(r*1.3, 7), (r*1.3, 11), (r*1.05, 15)], 28), x, y, z), c); q = estria(r); B(stone()).add(tr(prism(q, 12, h, 1), x, y, z), c)
    B(stone(), True).add(tr(lathe([(r*.9, h-4), (r*1.1, h), (r*1.36, h+8)], 28), x, y, z), oro or c); B(stone()).add(tr(cbox(r*2.7, r*2.35, 7, 2), x, y, z+h+7), pick(cols, .05))
    for s in (-1, 1): B(stone(), True).add(tube([(x+s*r*1.25, y-r*1.3, z+h+7), (x+s*r*1.25, y+r*1.3, z+h+7)], r*.42, 12), pick(cols, .05)); [B(gold() if oro else stone(), True).add(tr(ball(r*.2, 10), x+s*r*1.25, y+q_*r*1.33, z+h+7), oro or c) for q_ in (-1, 1)]
    B(gold() if oro else stone(), True).add(tr(torus(r*.86, r*.13, 28, 7), x, y, z+h+14), oro or pick(cols, .05)); B(stone(), True).add(tr(lathe([(r*.7, 0), (r*.62, 3), (r*.2, 5)], 24), x, y, z+h+13), pick(cols, .05)); sol(x, y, r*1.35) if choca else None
def rota(x, y, r=17, h=40, cols=MAR, rot=0, trozos=2):   # columna partida: el muñón y los tambores caídos al lado
    z = gz(x, y); B(stone()).add(tr(cbox(r*2.9, r*2.9, 9, 2.5), x, y, z-2, rot=rot), pick(cols, .05)); c = pick(cols, .05); V = prism(estria(r), 6, h, 1.5); P_ = V[0].copy(); k = P_[:, 2] > h-3; P_[k, 2] += P_[k, 0]*.5*math.cos(rot)+P_[k, 1]*.42; B(stone()).add(tr((P_, V[1]), x, y, z), c); sol(x, y, r*1.35)
    for i in range(trozos):
        a = rot+i*.35; d = r*3.2+i*r*2.7; L = r*RNG.uniform(1.5, 2.2); cx, cy = x+math.cos(a)*d, y+math.sin(a)*d; B(stone()).add(tr(tr(tr(prism(estria(r), 0, L, 1.5), 0, 0, -L/2), tilt=('Y', math.pi/2)), cx, cy, gz(cx, cy)+r*.86, rot=a+RNG.uniform(-.3, .3)), pick(cols, .07)); sol(cx, cy, r*1.1)
def losas(reg, tam, z, h, cols, ang=0, b=1.4, gap=1.8):   # enlosado de cuadros
    cx, cy = reg.centroid.coords[0]; x0, y0, x1, y1 = reg.buffer(tam*2).bounds; cel = []
    for i, x in enumerate(np.arange(x0, x1, tam)):
        for j, y in enumerate(np.arange(y0, y1, tam)): cel.append(((i+j) % 2, shapely.affinity.rotate(sbox(x, y, x+tam, y+tam), ang, origin=(cx, cy), use_radians=True) if ang else sbox(x, y, x+tam, y+tam)))
    for q in (0, 1): stones([c for k, c in cel if k == q], reg, z, h, cols[q], gap, b, .05, .4)
def greca(x, y, r0, r1, n, z, col, m=None):   # cenefa de llaves en corro
    w = (r1-r0)/7
    for i in range(n):
        a = i*TAU/n; s = TAU/n; f = lambda u, v: (x+math.cos(a+u*s)*(r0+v*(r1-r0)), y+math.sin(a+u*s)*(r0+v*(r1-r0)))
        slab(LineString([f(0, .08), f(.82, .08), f(.82, .92), f(.3, .92), f(.3, .45), f(.56, .45)]).buffer(w*.5, cap_style=2, join_style=2), z, z+2, col, m or gold(), b=.5); slab(LineString([f(0, .08), f(0, .92)]).buffer(w*.5, cap_style=2), z, z+2, col, m or gold(), b=.5) if False else slab(LineString([f(.82, .08), f(1, .08)]).buffer(w*.5, cap_style=2), z, z+2, col, m or gold(), b=.5)
def estatua(x, y, s=2, rot=math.pi/2, col='#efe8d8', m=None, cosa='rayo', ped=('#d9cfba', '#cbbfa6'), oro='#e8b84a', barba=True):   # figura de pie sobre su pedestal, mirando hacia rot
    m = m or stone(); z = gz(x, y); R = 21*s; ringstones(x, y, R*.55, R+10, 14, z-2, 12, ped, b=2.5); slab(circle(x, y, R*.98, 40), z+4, z+26, ped[0], stone(), b=3); B(gold(), True).add(tr(torus(R*.93, 2, 48, 8), x, y, z+26), oro)
    def en():
        B(m, True).add(lathe([(13, 0), (11.6, 9), (9, 20), (7, 27)], 26), col); [B(m, True).add(tube([(math.cos(a)*12.8, math.sin(a)*12.8, .5), (math.cos(a+.2)*8.8, math.sin(a+.2)*8.8, 20)], 1, 6), col) for a in np.linspace(0, TAU, 15)[:-1]]
        el(0, 0, 25, 7.6, 12.4, 6.6, col, m); B(m, True).add(tube(cur([(-7, -10, 24), (5, -3, 31), (7, 8, 24), (1, 12, 16)]), 2.6, 9, 1.8), col); el(1.6, 0, 37, 7.4, 7, 7.4, col, m); el(-1.4, 0, 39, 7.6, 7.8, 6.2, lin(col)*.86, m); el(8, 0, 36, 1.6, 1.4, 1.5, col, m)
        if barba: el(7, 0, 32, 4.4, 4.6, 4, lin(col)*.86, m)
        B(gold(), True).add(tr(torus(8.1, 1.1, 30, 7), -.4, 0, 41), oro)
        for i in range(9): a = (i-4)*.33+math.pi; B(gold(), True).add(tr(ball(1.6, 8), -.4+math.cos(a)*8.4, math.sin(a)*8.4, 42), oro)
        def br(sg, P_): B(m, True).add(tube(cur([(0, sg*10.5, 26)]+P_), 3.5, 12, 2.8), col); el(*P_[-1], 3.3, 3.1, 3.1, col, m)
        if cosa == 'rayo': br(1, [(8, 16, 28), (18, 13, 30)]); br(-1, [(6, -16, 22), (13, -12, 20)]); q = [(4, 13), (15, 10), (14, 14), (32, 10.6), (19, 17), (20, 13), (4, 16)]; B(glow(2.2)).add(prism(Polygon(q), 30, 33.5, .6), '#ffe27a')
        elif cosa == 'tridente': br(1, [(9, 15, 26), (15, 15, 26)]); br(-1, [(6, -16, 22), (14, -12, 20)]); B(gold(), True).add(tube([(-10, 15, 26), (34, 15, 27)], 1.5, 8), oro); [B(gold(), True).add(tube(cur([(34, 15, 27), (36, 15+q*6, 27), (45, 15+q*6, 27)]), 1.3, 7, .5), oro) for q in (-1, 0, 1)]
        elif cosa == 'escudo': br(1, [(10, 14, 24), (15, 12, 24)]); br(-1, [(8, -15, 26), (10, -15, 28)]); B(gold(), True).add(tr(tr(lathe([(12, 0), (11.4, 2), (5, 5), (.4, 6)], 30), tilt=('Y', 1.2)), 14, 12, 22), oro); B(gold(), True).add(tube([(-16, -15, 28), (36, -15, 28)], 1.4, 8), oro); B(gold(), True).add(tr(tr(lathe([(3.4, 0), (.3, 11)], 4), tilt=('Y', math.pi/2)), 35, -15, 28), oro); B(gold(), True).add(tube(cur([(8, 0, 46), (-2, 0, 50), (-13, 0, 44)]), 2.6, 9, 1.4), oro)
        elif cosa == 'lira': br(1, [(9, 13, 23), (13, 8, 23)]); br(-1, [(8, -14, 24), (14, -7, 24)]); [B(gold(), True).add(tube(cur([(12, 0, 22), (15, q*8, 24), (24, q*8, 26), (27, q*5, 27)]), 1.5, 8), oro) for q in (-1, 1)]; B(gold(), True).add(tube([(26, -7, 27), (26, 7, 27)], 1.1, 7), oro); [B(gold()).add(tube([(13, q, 23), (26, q, 27)], .35, 4), oro) for q in (-3, -1, 1, 3)]
        elif cosa == 'martillo': br(1, [(9, 14, 26), (17, 12, 28)]); br(-1, [(7, -15, 20), (15, -10, 16)]); B(wood(), True).add(tube([(8, 12, 28), (28, 12, 30)], 1.6, 8), '#6b4526'); B(metal()).add(tr(cbox(8, 17, 9, 1.5), 29, 12, 26), '#8b919c')
        elif cosa == 'copa': br(1, [(9, 13, 25), (16, 9, 27)]); br(-1, [(7, -15, 21), (12, -13, 18)]); cup(18, 8.6, 5, oro, 24)
        else: br(1, [(6, 15, 20), (12, 11, 17)]); br(-1, [(6, -15, 20), (12, -11, 17)])
    grupo(en, x, y, z+26, rot, s); sol(x, y, R+9)
def templo(x, y, w, d, rot, tej, h=100, nx=6, ny=5, r=15, atrio=.55, piso=(('#e9e0cd', '#dccfb4'), ('#8fb4c4', '#7ea6b8')), oro='#e8b84a', frente=1.5, muro='#efe6d4'):   # peristilo abierto delante (se puede entrar) y nave con tejado detrás
    z = gz(x, y); a = math.cos(rot), math.sin(rot); W2 = lambda u, v: (x+u*a[0]-v*a[1], y+u*a[1]+v*a[0]); yn = -d/2+d*(1-atrio)
    def en():
        for i in range(3): slab(sbox(-w/2-40+i*13, -d/2-40+i*13, w/2+40-i*13, d/2+40-i*13), -10+i*3, -1+i*3.2, MAR[i % 2], stone(), b=2.5)
        losas(sbox(-w/2-8, yn+4, w/2+8, d/2+8), 30, 3, 5, piso); q = sbox(-w/2+34, yn+16, w/2-34, d/2-26); slab(q.difference(q.buffer(-5)), 7, 9.6, oro, gold(), b=.6)
        gable(-w/2+6, -d/2+4, w/2-6, yn, h, d*(1-atrio)*.28, cols=tej, over=15, tile=15, ridge=oro, walls=muro)
        for i in range(int(w/26)): u = -w/2+6+(i+.5)*(w-12)/int(w/26); [B(gold(), True).add(tr(lathe([(4.6, 0), (3, 5), (.4, 9)], 10), u, v, h-2), oro) for v in (yn+16, -d/2-12)]
        for s in (-1, 1): B(gold(), True).add(tr(lathe([(9, 0), (11, 5), (5, 12), (3.4, 20), (7, 26), (.4, 36)], 16), s*(w/2+4), (yn-d/2)/2, h+d*(1-atrio)*.24), oro); B(stone()).add(tr(cbox(30, 26, h+10, 3), s*(w/2-20), yn+4), muro)
        B(wood()).add(tr(cbox(66, 10, 76, 2), 0, yn+7, 4), '#7a5230'); [B(gold()).add(tr(cbox(26, 3, 60, 1), s*16, yn+13, 10), oro) for s in (-1, 1)]
    grupo(en, x, y, z, rot); pts = [(-w/2+i*w/(nx-1), d/2) for i in range(nx) if abs(-w/2+i*w/(nx-1)) > w/(nx-1)*frente*.5+1]+[(s*w/2, yn+44+(j)*(d/2-yn-44)/(ny-1)) for s in (-1, 1) for j in range(ny-1)]
    for u, v in pts: columna(*W2(u, v), r, h, z=z+7)
    cx, cy = W2(0, (yn-d/2)/2); solcaja(cx, cy, w+10, yn+d/2+16, rot, 0); M.CAM.append(shapely.affinity.rotate(sbox(x-w/2-40, y-d/2-40, x+w/2+40, y+d/2+40), rot, origin=(x, y), use_radians=True))
def cipres(x, y, r=30, h=120, cols=('#173a26', '#245236', '#3b7449', '#6fa35f')):   # columna de hojas; se ve como una punta redonda y deja una sombra larga
    z = gz(x, y); B(wood(), True).add(tr(cyl(r*.2, 16, 10, 1), x, y, z), '#6b4a30'); bush(x, y, r, z+8, cols=cols, leafs=4.6, dens=.1, squash=1, blobs=[(0, 0, h*k, r*(1-k*.86)*(1 if k else .92)) for k in (0, .22, .44, .64, .8, .93)]); sol(x, y, r*.62)
def brasero(x, y, r=20, h=34): brazier(x, y, r, gz(x, y)+h); sol(x, y, r); luz(x, y, 190, '255,150,60', .3)
def anfora(x, y, s=1, rot=None, c='#c4693c', c2='#2a1a16'):   # ánfora de barro con friso; con rot, tumbada
    z = gz(x, y); V = lathe([(5, 0), (12, 10), (15, 22), (11, 34), (5.5, 40), (5.5, 46), (8, 48), (6.5, 48.5), (4.5, 44)], 24); F_ = [(15.2, 19), (15.4, 22), (14.6, 26)]
    def en(): B(stone(), True).add(V, c); B(stone(), True).add(lathe(F_, 24, False), c2); [B(stone(), True).add(tube(cur([(0, q*5.4, 43), (0, q*13, 43), (0, q*12.6, 32)]), 1.5, 7), c) for q in (-1, 1)]
    if rot is None: grupo(en, x, y, z, RNG.uniform(0, 3), s)
    else: g0 = {k: len(b.V) for k, b in BS.items()}; en(); R_ = np.array(kit.Matrix.Rotation(math.pi/2, 3, 'Y')).T; c_, q_ = math.cos(rot), math.sin(rot); Q = np.array([[c_, q_, 0], [-q_, c_, 0], [0, 0, 1]]); [b.V.__setitem__(i, (b.V[i]*s) @ R_ @ Q+np.array([x, y, z+14*s])) for k, b in BS.items() for i in range(g0.get(k, 0), len(b.V))]
    sol(x, y, 13*s)
# ---------------------------------------------------------------- bordes del mundo
def vacio(reg, r=34):   # alrededor no hay suelo: cadena de círculos bajos (los disparos pasan)
    for p in polys(reg.buffer(-r+6)):
        for ring in (p.exterior, *p.interiors):
            for c in ring.segmentize(r*1.25).coords: DATA['agua'].append([round(c[0]), round(c[1]), r]) if -r < c[0] < M.W+r and -r < c[1] < M.H+r else None
def acantilado(isla, cols, n=6, paso=17, alto=42, sd=1, rocas_=.9, cresta=None):   # peñas escalonadas que se hunden hacia fuera
    for k in range(n):
        q = unary_union([irreg(p, 2+k*paso, 16+k*paso*1.25, sd+k*7, 44) for p in polys(isla)]); slab(q, -60-(k+1)*alto, -10-k*alto, mix(cols[k % len(cols)], '#1c2436', min(.55, k*.09)), mat('peña', .92, noise=.3, nscale=3.4, bump=.9, bscale=9, ao=.75), b=5)
    for p in polys(isla):
        for k in range(4):
            e = p.buffer(4+k*paso*1.3).exterior; m_ = int(e.length/(30+k*8)*rocas_)
            for i in range(m_): q = e.interpolate((i+RNG.random())/m_, normalized=True); s = RNG.uniform(12, 25)+k*3; B(stone()).add(tr(rock(s, .8), q.x+RNG.uniform(-6, 6), q.y+RNG.uniform(-6, 6), -8-k*alto*.9, rot=RNG.uniform(0, 6)), mix(pick(cols if not cresta or k else cresta, .1), '#1c2436', k*.1))
def nubes(x0, y0, x1, y1, z=-330, alto=95, s=.0052, sd=4, claro='#ffffff', sombra='#b4cdec', step=9, hueco=None):   # mar de nubes
    def hf(X, Y): h = ondas(X, Y, s, sd); h2 = ondas(X, Y, s*2.6, sd+3); return z+alto*(h*.72+h2*.34*np.clip(h+.3, 0, 1))+18*fnoise(X, Y, s*.4, sd+9, 2)
    terrain(x0, y0, x1, y1, step, hf, lambda X, Y, Z: ramp(np.clip((Z-z+alto*.15)/(alto*1.05), 0, 1), [(0, sombra), (.36, mix_hex(sombra, claro, .62)), (1, claro)]), nubemat(), smooth=True, tag='nubes')
def mix_hex(a, b, t): h = lambda c: [int(c[i:i+2], 16) for i in (1, 3, 5)]; return '#%02x%02x%02x' % tuple(round(p*(1-t)+q*t) for p, q in zip(h(a), h(b)))
def cascada(x, y, a, w, L=190, col='#bfeaf6'):   # caída de agua por el borde, vista desde arriba: lengua que se estira y se deshace
    n = 14; V, F, K = [], [], []; ux, uy = math.cos(a), math.sin(a)
    for i in range(n):
        t = i/(n-1)
        for j in range(9): v = (j/8-.5)*w*(1+t*.5); V.append((x+ux*L*t**.8*(1-.12*abs(j/4-1))-uy*v, y+uy*L*t**.8*(1-.12*abs(j/4-1))+ux*v, -6-300*t**2.2+3*math.cos(j*2.3+i*.4))); q = .75+.25*math.sin(j*4.1+i*.7); K.append(np.array(lin(col))*q*(1-t*.1)+t*.18)
    for i in range(n-1): F += [[i*9+j, i*9+j+1, (i+1)*9+j+1, (i+1)*9+j] for j in range(8)]
    P_ = np.array(V); c = F[0]; u, v = P_[c[1]]-P_[c[0]], P_[c[2]]-P_[c[0]]; F = F if u[0]*v[1]-u[1]*v[0] > 0 else [f[::-1] for f in F]; B(gloss(), True).add((P_, F), np.array(K)); DATA.setdefault('cae', []).append([round(x), round(y), round(a, 2), round(w), round(L)])

def hierba(X, Y, col, H=(5, 11), w=2.5, z=None, punta=1.0):   # como `briznas`, pero cada brizna toma su color de `col` (n×3): sirve para prados de dibujo
    n = len(X); z = M.hf(X, Y) if z is None else z; h = NR.uniform(*H, n)*(1+.25*wob(X, Y, .02, 1)); a = NR.uniform(0, TAU, n); lean = NR.uniform(.35, 1, n)*h; w = w*NR.uniform(.7, 1.3, n); ca, sa = np.cos(a), np.sin(a); V = np.empty((n, 3, 3)); V[:, 0] = np.c_[X-sa*w, Y+ca*w, z]; V[:, 1] = np.c_[X+sa*w, Y-ca*w, z]; V[:, 2] = np.c_[X+ca*lean, Y+sa*lean, z+h]
    C_ = col*NR.uniform(.8, 1.2, n)[:, None]; C3 = np.repeat(C_, 3, 0); C3[0::3] *= .7; C3[1::3] *= .7; C3[2::3] *= punta; nz = np.repeat(np.c_[ca*.35, sa*.35, np.ones(n)], 3, 0); nz /= np.linalg.norm(nz, axis=1, keepdims=True); B(leaf(), True).add((V.reshape(-1, 3), np.arange(3*n), np.full(n, 3)), C3, normals=nz)
def mover(g, x, y, a=0, s=1): return shapely.affinity.translate(shapely.affinity.rotate(shapely.affinity.scale(g, s, s, origin=(0, 0)), a, origin=(0, 0), use_radians=True), x, y)
