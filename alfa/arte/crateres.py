# Suelos rotos de los golpes: MU=48 python -B crateres.py salida.png piezas → fx-crateres.webp (2 celdas de 300 unidades: 0 hundido por anillos, 1 rotura fina en telaraña) y python -B crateres.py luz.png luz → fx-crateres-luz.webp (alfa de por dónde asoma la luz, blanca: el juego la tiñe del color de cada personaje)
from mapa import *
PI = ['#a89f92', '#988f83', '#b8afa2', '#8b8277', '#c2b9ab']
def quiebro(a, r0, r1, n, amp, rg):   # línea radial a quiebros
    return [(math.cos(a+rg.gauss(0, amp)*(i > 0))*r, math.sin(a+rg.gauss(0, amp)*(i > 0))*r) for i, r in enumerate(np.linspace(r0, r1, n))]
def cuna(P_, w): return unary_union([LineString(P_[i:i+2]).buffer(max(.35, w*(1-(i+.5)/(len(P_)-1))**.8), cap_style=1) for i in range(len(P_)-1)])
def hundido():   # losas reventadas sin orden, menudas en el centro y grandes hacia fuera; labio desigual y grietas alrededor
    rg = random.Random(19); rad = lambda a: 88*(1+.09*math.sin(2*a+.7)+.07*math.sin(3*a+1)+.05*math.sin(7*a+2)); P_ = []; n = 0
    while len(P_) < 62 and n < 6000:
        n += 1; a = rg.uniform(0, TAU); d = 112*rg.random()**.62; p = (math.cos(a)*d, math.sin(a)*d)
        if all(math.dist(p, q) > 7+d*.15 for q in P_): P_.append(p)
    boca = Polygon([(math.cos(a)*rad(a), math.sin(a)*rad(a)) for a in np.linspace(0, TAU, 120)[:-1]]); fuera = boca.buffer(9, join_style=2); piezas_ = []
    for c in shapely.ops.voronoi_diagram(shapely.geometry.MultiPoint(P_), envelope=Point(0, 0).buffer(150)).geoms:
        g = c.intersection(boca); d = math.hypot(c.centroid.x, c.centroid.y)
        if g.is_empty or g.area < 26 or (d > 30 and rg.random() < .15): continue
        g = max(polys(g.buffer(-1.1-(1.1 if rg.random() < .35 else 0), join_style=2)) or [None], key=lambda h: h.area if h else 0)
        if g is not None and g.area > 14: q = g.centroid; piezas_.append((math.hypot(q.x, q.y), math.atan2(q.y, q.x), g))
    return piezas_, unary_union([boca.buffer(3)]+[cuna(quiebro(k*TAU/14+rg.uniform(-.17, .17), 78, rg.uniform(104, 144), 6, .055, rg), rg.uniform(2.2, 4.2)) for k in range(14)])
def fina():   # telaraña de grietas: radios largos con ramas y tramos de aro que los unen
    rg = random.Random(11); L = []; n = 13; ang = [k*TAU/n+rg.uniform(-.13, .13) for k in range(n)]; RD = [quiebro(a, 5, rg.uniform(100, 143), 9, .055, rg) for a in ang]
    for P_ in RD:
        L.append(cuna(P_, 3.3))
        for i in (3, 5, 6):
            if rg.random() < .75: x, y = P_[i]; b = math.atan2(y, x)+rg.choice((-1, 1))*rg.uniform(.5, .95); l = rg.uniform(16, 34); L.append(cuna([(x, y), (x+math.cos(b)*l*.5, y+math.sin(b)*l*.5), (x+math.cos(b+.25)*l, y+math.sin(b+.25)*l)], 1.7))
    for j, i in ((0, 1), (1, 2), (2, 4), (3, 5)):
        for k in range(n):
            if rg.random() < (.95, .85, .62, .4)[j]: p, q = RD[k][i], RD[(k+1) % n][i]; m = ((p[0]+q[0])/2*rg.uniform(.9, 1.0), (p[1]+q[1])/2*rg.uniform(.9, 1.0)); L.append(LineString([p, m, q]).buffer((1.5, 1.4, 1.15, .9)[j]))
    return unary_union(L+[irreg(Point(0, 0).buffer(9), -1, 2, 3, 12)])
def celda(cx, f): grupo(f, cx, 150)
def pinta0():
    z, F = hundido(); tr_ = shapely.affinity.translate; slab(F, -60, -34, '#1c1512', soil(), 0)
    for d, a, g in z:   # cuanto más cerca del golpe, más hondas y más revueltas; las del labio saltan hacia arriba
        k = min(1, d/84); alto = -36*(1-k**1.5)+RNG.uniform(-5, 4)*(1.2-k*.5)+(7 if k > .84 else 0); t = .5*(1-k*.7)+RNG.uniform(-.2, .2)-(.5 if k > .84 else 0); c = g.centroid; h = shapely.affinity.rotate(shapely.affinity.translate(g, -c.x, -c.y), -math.degrees(a), origin=(0, 0))
        B(stone()).add(tr(tr(tr(prism(h, -12, 0, 1.2), 0, 0, 0, tilt=('X', RNG.uniform(-.26, .26))), 0, 0, 0, tilt=('Y', t)), c.x, c.y, alto, rot=a+RNG.uniform(-.16, .16)), pick(PI, .07)*(.5+.5*k))
    for k in range(74):
        a = RNG.uniform(0, TAU); d = RNG.choice((abs(RNG.gauss(0, 15)), abs(RNG.gauss(0, 15)), RNG.uniform(84, 104), RNG.uniform(90, 140))); B(stone()).add(tr(rock(RNG.uniform(1.4, 4.6) if d > 60 else RNG.uniform(2.6, 7.5), .7), math.cos(a)*d, math.sin(a)*d, 0 if d > 60 else -27+d*.3), pick(PI, .1))
def pinta1():
    F = fina(); slab(F, -30, -14, '#15100e', soil(), 0); disco = Point(0, 0).buffer(84); cor = disco.difference(F.buffer(.7))   # el centro, levantado en lascas planas
    for g in polys(cor):
        if g.area < 14 or g.distance(disco.exterior) < 1: continue   # solo las lascas cerradas entre grietas
        c = g.centroid; d = math.hypot(c.x, c.y); a = math.atan2(c.y, c.x); h = shapely.affinity.rotate(shapely.affinity.translate(g, -c.x, -c.y), -math.degrees(a), origin=(0, 0)); B(stone()).add(tr(tr(prism(h, -7, 0, 1.1), 0, 0, 0, tilt=('Y', RNG.uniform(.02, .16))), c.x, c.y, RNG.uniform(-3.5, -.5), rot=a), pick(PI, .05))
    bor = F.buffer(.9).difference(F).difference(Point(0, 0).buffer(60)); slab(bor, -3, .6, '#9a9184', stone(), .2)
    for k in range(40): a = RNG.uniform(0, TAU); d = RNG.uniform(20, 135); B(stone()).add(tr(rock(RNG.uniform(1.2, 3.6), .7), math.cos(a)*d, math.sin(a)*d, .5), pick(PI, .08))
# --- suelos que no son de losa: cada uno en su hoja de 2 celdas (color y, a la derecha, por dónde asoma la luz): python -B crateres.py salida.png tierra|nieve|tabla|chapa → fx-crater-<nombre>.webp
def tierra(nev=False):   # hierba, arena o nieve: hoyo hondo con las paredes en capas, el labio levantado a terrones y rayos de lo que ha saltado
    lob = lambda a: 1+.08*np.sin(a*2+.8)+.06*np.sin(a*3+2)+.035*np.sin(a*7+1); nu, nv = 420, 150; A, R = np.meshgrid(np.linspace(0, TAU, nu+1), np.linspace(0, 1, nv+1)**.9*140, indexing='ij'); X, Y = np.cos(A)*R, np.sin(A)*R
    r = R/lob(A)+gnoise(X, Y, 1/24, 91)*5+gnoise(X, Y, 1/9, 92)*2; ray = np.clip(.5+gnoise(np.cos(A)*3, np.sin(A)*3, .5, 93)*.75, 0, 1)
    P_ = [(0, -66), (20, -63), (30, -54), (35, -46), (47, -43), (52, -31), (55, -24), (64, -20), (68, -7), (71, 6), (78, 15), (86, 12), (98, 5), (114, 1), (140, -4)]   # perfil: fondo, dos repisas, labio y falda
    Z = np.interp(np.clip(r, 0, 139), [p[0] for p in P_], [p[1] for p in P_]); fuera = np.clip((r-72)/10, 0, 1); Z = Z*np.where(r > 71, .45+.95*ray, 1)+gnoise(X, Y, 1/6.5, 94)*1.5+gnoise(X, Y, 1/3, 95)*.7+fuera*np.clip((120-r)/40, 0, 1)*np.maximum(0, gnoise(X, Y, 1/8, 96))*5
    h = np.clip(.5+.4*gnoise(X, Y, 1/7, 97), 0, 1)[..., None]; T_ = ((0, '#2c241c'), (.24, '#3b3026'), (.36, '#5c4a38'), (.47, '#7f6a52'), (.53, '#6a5642'), (.64, '#94806a'), (.69, '#54463a'), (.73, '#3f342a'), (.76, '#998369'), (1, '#a89478')) if not nev else ((0, '#1d1a1c'), (.24, '#2c2626'), (.36, '#4a3d38'), (.47, '#6a5a50'), (.53, '#54463f'), (.64, '#7c8796'), (.69, '#a9bdd4'), (.73, '#d3e2f2'), (.76, '#f4f9ff'), (1, '#ffffff'))
    C = np.asarray(ramp(np.clip((r+gnoise(X, Y, 1/12, 98)*2.5)/96, 0, 1), T_)); C = C[..., :3]*((.8+.34*h) if not nev else (.94+.08*h)); I = np.arange((nu+1)*(nv+1)).reshape(nu+1, nv+1); F = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4); V = np.stack([X, Y, Z], -1).reshape(-1, 3); q = np.cross(V[F[900][1]]-V[F[900][0]], V[F[900][2]]-V[F[900][1]])[2]; F = F if q > 0 else F[:, ::-1]
    B(soil(), True).add((V, F), C.reshape(-1, 3)); alto = lambda d: float(np.interp(d, [p[0] for p in P_], [p[1] for p in P_]))
    tie, cla = ['#5a4836', '#6d5943', '#46382b', '#7e6a54'], (['#a08d74', '#8a7861', '#b5a48b', '#66543f'] if not nev else ['#f2f8ff', '#dfeaf6', '#ffffff', '#5a4a42'])
    for i in range(250):   # terrones: menudos dentro, gordos en el labio y cada vez más sueltos hacia fuera
        a = RNG.uniform(0, TAU); t = RNG.random(); d = RNG.uniform(4, 62) if t < .3 else abs(RNG.gauss(79, 5)) if t < .66 else 88+RNG.random()**1.7*52; L = float(lob(a)); e = (1.5+RNG.random()**2*4.5) if t < .3 else (2.5+RNG.random()**1.6*8.5) if t < .66 else (1.2+RNG.random()**2*4)*(1.15-(d-88)/80)
        B(soil()).add(tr(rock(e, .78), math.cos(a)*d*L, math.sin(a)*d*L, alto(d)*(1 if d < 70 else .9)+e*.12), pick(tie if d < 70 else cla, .07))
def tabla_():   # cubierta: tablones partidos a astillas alrededor del boquete; las tablas van en vertical, como las del barco
    rg = random.Random(5); an = 21; rad = lambda a: 62*(1+.1*math.sin(3*a+1)+.08*math.sin(5*a)); hoyo_ = Polygon([(math.cos(a)*rad(a), math.sin(a)*rad(a)) for a in np.linspace(0, TAU, 90)[:-1]]); cols = ['#7a5236', '#6e4930', '#855c3e', '#74503a', '#8c6344']
    slab(hoyo_.buffer(26), -70, -58, '#0d0806', soil(), 0); slab(sbox(-94, -14, 94, 14).difference(hoyo_), -9, -7, '#120b08', soil(), 0)
    for y in (-46, 4, 52): B(wood()).add(tr(cbox(190, 11, 14, 2), 0, y, -30), '#4a2f1a')   # baos de debajo
    for i in range(-4, 5):
        x0, x1 = i*an-an/2+.7, i*an+an/2-.7; xm = i*an; h = 62**2-xm**2; m = math.sqrt(h) if h > 0 else 0
        for s in (-1, 1):
            L = rg.uniform(100, 134)*(1-.004*abs(xm)); y0 = m*rg.uniform(.72, 1.08) if m else rg.uniform(-7, 3)
            if L-y0 < 14: continue
            n = 6; pun = [(x0+(x1-x0)*k/n, y0+(rg.uniform(0, 26) if k % 2 else rg.uniform(-16, 4))) for k in range(n+1)]; fin = [(x1, L), (x0, L)]; g = Polygon([(x, y*s) for x, y in pun+fin]).buffer(0)
            t = rg.uniform(.1, .42)*(1 if rg.random() < .62 else -.7)*(1 if m else .1); c = pick(cols, .06)
            for p in polys(g):   # la punta rota se levanta o se hunde girando sobre el extremo clavado
                V, F = prism(shapely.affinity.translate(p, -xm, -s*L), -6, 0, .7); V = np.array(V, float); yy = V[:, 1].copy(); V[:, 1] = yy*math.cos(t); V[:, 2] += np.abs(yy)*math.sin(t); V[:, 0] += xm; V[:, 1] += s*L; B(wood()).add((V, F), c)
            B(gold()).add(tr(cyl(1.5, 1, 8, .2), xm, s*(L-7), 0), '#8a7a5a')
            for k in range(3 if m else 1): x = rg.uniform(x0+2, x1-2); y = s*(y0+rg.uniform(-6, 12)); B(wood()).add(tr(lathe([(rg.uniform(.7, 1.6), 0), (1, 7), (.1, rg.uniform(14, 26))], 5), x, y, 2+rg.uniform(-3, 8), rot=(math.pi/2 if s < 0 else -math.pi/2)+rg.uniform(-.5, .5), tilt=('Y', rg.uniform(1.1, 1.5))), '#e0b27c')
    for k in range(70): a = rg.uniform(0, TAU); d = rg.uniform(50, 142); B(wood()).add(tr(cbox(rg.uniform(5, 20)*(1.3-d/170), rg.uniform(1.4, 4), 1.8, .4), math.cos(a)*d, math.sin(a)*d, 5 if d < 95 else 1.5, rot=rg.uniform(0, 3.14), tilt=('Y', rg.uniform(-.2, .2))), rg.choice(['#d8a870', '#a06c42', '#6e4526', '#e6bd88']))
def chapa_():   # suelo metálico: abolladura con la plancha desgarrada en pétalos y las costuras saltadas
    rg = random.Random(9); m = mat('plancha', .42, metal=.75, noise=.12, nscale=5, ao=.7); lob = lambda a: 1+.05*np.sin(a*3+1)+.04*np.sin(a*7); slab(Point(0, 0).buffer(60), -64, -54, '#0a0c12', soil(), 0)
    for k, (y, c) in enumerate(((-34, '#8a8f9a'), (-20, '#b0552e'), (26, '#3f6f8e'))): B(m, True).add(tube([(-66, y-8, -44), (-10, y+2, -42), (66, y+9, -44)], (6, 3.6, 5)[k], 12), c); B(m, True).add(tr(torus((6, 3.6, 5)[k]+.8, 1.5, 16, 7), -14+k*16, y+3, -43, rot=.15, tilt=('Y', math.pi/2)), '#c8ccd6')
    for k in range(4): y = -8+k*7; B(gloss(), True).add(tube(cur([(-62, y-12*(k-1.5), -40), (-24, y+7*(-1)**k, -34), (12, y-8*(-1)**k, -36), (62, y+13*(k-1.5), -40)], 3), 1.5, 7), ['#e0b43a', '#c8343c', '#2f86c8', '#3aa860'][k])
    slab(unary_union([cuna(quiebro(k*TAU/12+rg.uniform(-.16, .16), 74, rg.uniform(100, 140), 5, .05, rg), rg.uniform(1.8, 3.2)) for k in range(12)]), -20, -6, '#10131a', soil(), 0)
    nu, nv = 300, 46; A, T = np.meshgrid(np.linspace(0, TAU, nu+1), np.linspace(0, 1, nv+1), indexing='ij'); R = (50+T*(38+6*np.sin(A*2+1)+5*np.sin(A*5)))*lob(A); X, Y = np.cos(A)*R, np.sin(A)*R; Z = -30*np.clip(1-T, 0, 1)**1.5+3.4*np.abs(np.sin(A*5.5+.6*np.sin(A*3)))**.6*(1-T)*np.clip(T*3, 0, 1)*2-3*(1-T)+fnoise(X, Y, .05, 3, 3)*3*(1-T)+2.5*np.exp(-((T-.93)/.07)**2)
    C = lin('#8d929c')*(.82+.3*np.clip(fnoise(X, Y, .06, 12, 3)*.5+.5, 0, 1))[..., None]*(.55+.45*np.clip(T*3, 0, 1))[..., None]; I = np.arange((nu+1)*(nv+1)).reshape(nu+1, nv+1); F = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); V = np.stack([X, Y, Z], -1).reshape(-1, 3); q = np.cross(V[F[90][1]]-V[F[90][0]], V[F[90][2]]-V[F[90][1]])[2]; B(m, True).add((V, F if q > 0 else F[:, ::-1]), C.reshape(-1, 3))
    for k in range(11):   # pétalos: triángulos de plancha doblados hacia dentro o hacia fuera
        a = k*TAU/11+rg.uniform(-.12, .12); w = .27*rg.uniform(.75, 1.15); L = rg.uniform(20, 40); sube = rg.random() < .55
        def pet(u, v): e = (u-.5)*2*w*(1-v)**.9; r = 54+(L*.55*v if sube else -L*v); return (math.cos(a+e)*r, math.sin(a+e)*r, -24+(34*v**.8 if sube else -14*v*v-3*v)+2)
        malla(pet, 8, 9, lin(rg.choice(['#a4a9b4', '#8f949f', '#b8bdc8'])), m)
    for k in range(9):   # tornillos y virutas
        a = rg.uniform(0, TAU); d = rg.uniform(70, 138); B(metal(), True).add(tr(cyl(3.2, 3, 6, .5), math.cos(a)*d, math.sin(a)*d, 0), '#c8ccd6')
    for k in range(34): a = rg.uniform(0, TAU); d = rg.uniform(48, 140); B(m).add(tr(prism(Polygon([(0, 0), (rg.uniform(4, 11), rg.uniform(-3, 3)), (rg.uniform(1, 6), rg.uniform(3, 8))]), 0, 1.6, .3), math.cos(a)*d, math.sin(a)*d, 1 if d > 90 else -6, rot=rg.uniform(0, 6)), rg.choice(['#a4a9b4', '#7c818c', '#ccd0da']))
def hoja(f, sd, rmax, luzf):   # foto + borde que se deshace + máscara de luz
    def g(out):
        from PIL import Image, ImageFilter; seed(sd); grupo(f, 150, 150); shoot(out, 0, 0, 300, 300, 2, int(os.environ.get('MU', 40)), alpha=True); a = np.asarray(Image.open(out).convert('RGBA')).astype(float); Y, X = np.mgrid[0:600, 0:600]/2-150; r = np.hypot(X, Y); an = np.arctan2(Y, X)
        if rmax: n = fnoise(X, Y, .05, 33, 4); a[..., 3] *= np.clip((rmax+15*n+8*np.sin(an*7+1)+6*np.sin(an*12)-r)/9, 0, 1)
        l = np.clip(luzf(X, Y, r, an), 0, 1); L = np.dstack([np.full((600, 600, 3), 255.), l*255]); Image.fromarray(np.hstack([a, L]).clip(0, 255).astype('uint8')).save(out); print(out)
    return g
l_tierra = lambda X, Y, r, a: np.clip(1-np.abs(fnoise(X, Y, .035, 71, 3))*9, 0, 1)*np.clip(1.15-r/88, 0, 1)+.55*np.clip(1-r/62, 0, 1)**1.4
l_tabla = lambda X, Y, r, a: .9*np.clip(1.25-r/58, 0, 1)**.8+np.clip(1-np.abs(((X+10.5) % 21)-10.5)*-1/1.6-6.2, 0, 1)*np.clip(1-r/110, 0, 1)
l_chapa = lambda X, Y, r, a: .95*np.clip(1.5-r/44, 0, 1)**.8+.35*np.clip(1-r/88, 0, 1)
def piezas(out):
    seed(31); celda(150, pinta0); seed(32); celda(450, pinta1); shoot(out, 0, 0, 600, 300, 2, int(os.environ.get('MU', 40)), alpha=True)
def luz(out):
    from PIL import Image, ImageDraw, ImageFilter; k = 4; m = Image.new('L', (600*k, 300*k), 0); z, F = hundido(); L0 = Point(0, 0).buffer(80).difference(unary_union([g.buffer(.8) for _, _, g in z])); L1 = fina().buffer(-.25)
    for cx, L in ((150, L0), (450, L1)):
        for g in polys(L):
            t = Image.new('L', m.size, 0); d = ImageDraw.Draw(t); d.polygon([((x+cx)*k, (y+150)*k) for x, y in g.exterior.coords], fill=255); [d.polygon([((x+cx)*k, (y+150)*k) for x, y in r.coords], fill=0) for r in g.interiors]; m.paste(255, (0, 0), t)
    a = np.asarray(m, float)/255; h = np.asarray(m.filter(ImageFilter.GaussianBlur(14)), float)/255; Y, X = np.mgrid[0:300*k, 0:600*k]/k; r = np.hypot((X % 300)-150, Y-150)/150; a = np.clip(a*np.clip(1.25-r*1.15, 0, 1)+h*.5*np.clip(1-r, 0, 1), 0, 1); o = np.dstack([np.full((*a.shape, 3), 255.), a*255]).astype('uint8'); Image.fromarray(o).resize((600, 300), Image.LANCZOS).save(out); print(out)
if __name__ == '__main__': correr('crateres', [], {'piezas': piezas, 'luz': luz, 'tierra': hoja(tierra, 33, 118, l_tierra), 'nieve': hoja(lambda: tierra(True), 33, 118, l_tierra), 'tabla': hoja(tabla_, 34, 0, l_tabla), 'chapa': hoja(chapa_, 35, 0, l_chapa)})
