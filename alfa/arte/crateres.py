# Suelos rotos de los golpes: MU=48 python -B crateres.py salida.png piezas → fx-crateres.webp (2 celdas de 300 unidades: 0 hundido por anillos, 1 rotura fina en telaraña) y python -B crateres.py luz.png luz → fx-crateres-luz.webp (alfa de por dónde asoma la luz, blanca: el juego la tiñe del color de cada personaje)
from mapa import *
PI = ['#a89f92', '#988f83', '#b8afa2', '#8b8277', '#c2b9ab']
def quiebro(a, r0, r1, n, amp, rg):   # línea radial a quiebros
    return [(math.cos(a+rg.gauss(0, amp)*(i > 0))*r, math.sin(a+rg.gauss(0, amp)*(i > 0))*r) for i, r in enumerate(np.linspace(r0, r1, n))]
def cuna(P_, w): return unary_union([LineString(P_[i:i+2]).buffer(max(.35, w*(1-(i+.5)/(len(P_)-1))**.8), cap_style=1) for i in range(len(P_)-1)])
def hundido():   # aros de losas que bajan hacia el centro, labio levantado y grietas cortas alrededor
    rg = random.Random(7); R = [15, 33, 53, 74, 95]; N = [6, 9, 13, 17]; piezas_ = []; rad = lambda r, a: r*(1+.055*math.sin(3*a+1)+.04*math.sin(5*a+r))
    for i, n in enumerate(N):
        cor = sorted((k+rg.uniform(-.22, .22))*TAU/n+i*.37 for k in range(n)); cor.append(cor[0]+TAU)
        for k in range(n):
            a0, a1 = cor[k], cor[k+1]; q = np.linspace(a0, a1, 5); P_ = [(math.cos(a)*rad(R[i+1], a), math.sin(a)*rad(R[i+1], a)) for a in q]+[(math.cos(a)*rad(R[i], a), math.sin(a)*rad(R[i], a)) for a in q[::-1]]; g = Polygon(P_).buffer(-1.5-(.5 if rg.random() < .3 else 0))
            if not g.is_empty and rg.random() > .05: piezas_.append((i, (a0+a1)/2, max(polys(g), key=lambda h: h.area)))
    return piezas_, unary_union([Polygon([(math.cos(a)*rad(97, a), math.sin(a)*rad(97, a)) for a in np.linspace(0, TAU, 90)[:-1]])]+[cuna(quiebro(k*TAU/15+rg.uniform(-.12, .12), 90, rg.uniform(108, 142), 5, .05, rg), 2.6) for k in range(15)])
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
    z, F = hundido(); tr_ = shapely.affinity.translate; slab(F, -60, -34, '#1c1512', soil(), 0); al = [-27, -17, -8, 1]
    for i, a, g in z:
        t = [.32, .27, .2, -.1][i]+RNG.uniform(-.05, .05); c = g.centroid; h = shapely.affinity.rotate(shapely.affinity.translate(g, -c.x, -c.y), -math.degrees(a), origin=(0, 0)); V = prism(h, -9, 0, 2)
        B(stone()).add(tr(tr(V, 0, 0, 0, tilt=('Y', t)), c.x, c.y, al[i]+RNG.uniform(-1.5, 1.5), rot=a), pick(PI, .05))
    for k in range(46): a = RNG.uniform(0, TAU); d = RNG.choice((RNG.uniform(0, 24), RNG.uniform(98, 138))); B(stone()).add(tr(rock(RNG.uniform(1.6, 5.4) if d > 90 else RNG.uniform(3, 8), .7), math.cos(a)*d, math.sin(a)*d, 0 if d > 90 else -28), pick(PI, .08))
def pinta1():
    F = fina(); slab(F, -30, -14, '#15100e', soil(), 0); disco = Point(0, 0).buffer(84); cor = disco.difference(F.buffer(.7))   # el centro, levantado en lascas planas
    for g in polys(cor):
        if g.area < 14 or g.distance(disco.exterior) < 1: continue   # solo las lascas cerradas entre grietas
        c = g.centroid; d = math.hypot(c.x, c.y); a = math.atan2(c.y, c.x); h = shapely.affinity.rotate(shapely.affinity.translate(g, -c.x, -c.y), -math.degrees(a), origin=(0, 0)); B(stone()).add(tr(tr(prism(h, -7, 0, 1.1), 0, 0, 0, tilt=('Y', RNG.uniform(.02, .16))), c.x, c.y, RNG.uniform(-3.5, -.5), rot=a), pick(PI, .05))
    bor = F.buffer(.9).difference(F).difference(Point(0, 0).buffer(60)); slab(bor, -3, .6, '#9a9184', stone(), .2)
    for k in range(40): a = RNG.uniform(0, TAU); d = RNG.uniform(20, 135); B(stone()).add(tr(rock(RNG.uniform(1.2, 3.6), .7), math.cos(a)*d, math.sin(a)*d, .5), pick(PI, .08))
def piezas(out):
    seed(31); celda(150, pinta0); seed(32); celda(450, pinta1); shoot(out, 0, 0, 600, 300, 2, int(os.environ.get('MU', 40)), alpha=True)
def luz(out):
    from PIL import Image, ImageDraw, ImageFilter; k = 4; m = Image.new('L', (600*k, 300*k), 0); z, F = hundido(); L0 = Point(0, 0).buffer(80).difference(unary_union([g.buffer(.8) for _, _, g in z])); L1 = fina().buffer(-.25)
    for cx, L in ((150, L0), (450, L1)):
        for g in polys(L):
            t = Image.new('L', m.size, 0); d = ImageDraw.Draw(t); d.polygon([((x+cx)*k, (y+150)*k) for x, y in g.exterior.coords], fill=255); [d.polygon([((x+cx)*k, (y+150)*k) for x, y in r.coords], fill=0) for r in g.interiors]; m.paste(255, (0, 0), t)
    a = np.asarray(m, float)/255; h = np.asarray(m.filter(ImageFilter.GaussianBlur(14)), float)/255; Y, X = np.mgrid[0:300*k, 0:600*k]/k; r = np.hypot((X % 300)-150, Y-150)/150; a = np.clip(a*np.clip(1.25-r*1.15, 0, 1)+h*.5*np.clip(1-r, 0, 1), 0, 1); o = np.dstack([np.full((*a.shape, 3), 255.), a*255]).astype('uint8'); Image.fromarray(o).resize((600, 300), Image.LANCZOS).save(out); print(out)
if __name__ == '__main__': correr('crateres', [], {'piezas': piezas, 'luz': luz})
