"""Logotipo del menú principal: las seis letras de ASEDIO, cada una en su celda de 220×240 (la O es un portal hueco: su remolino lo pinta el juego).
python titulo.py salida.png [muestras] → img/arte/titulo.webp"""
from mundos import *
W, H = 220, 240; P = Polygon
def tira(p, w, cap=2): return LineString(p).buffer(w/2, cap_style=cap, join_style=2, mitre_limit=3)
def letra(k):   # contornos de trazo grueso y puntas cortadas, centrados en (0, 0), de unos 150 de alto
    if k == 'A': return P([(-20, -78), (20, -78), (70, 76), (31, 76), (22, 46), (-22, 46), (-31, 76), (-70, 76)]).difference(P([(0, -34), (13, 16), (-13, 16)]))
    if k == 'S': return P([(-36, -78), (60, -78), (48, -44), (-14, -44), (-22, -35), (-22, -24), (-14, -17), (36, -17), (60, 6), (60, 52), (36, 76), (-60, 76), (-48, 42), (14, 42), (22, 34), (22, 24), (14, 17), (-36, 17), (-60, -6), (-60, -53)])
    if k == 'E': return P([(-54, -78), (56, -78), (45, -44), (-15, -44), (-15, -18), (36, -18), (26, 16), (-15, 16), (-15, 42), (56, 42), (45, 76), (-54, 76)])
    if k == 'D': return P([(-58, -78), (24, -78), (62, -40), (62, 38), (24, 76), (-58, 76)]).difference(P([(-19, -44), (9, -44), (23, -29), (23, 27), (9, 42), (-19, 42)]))
    if k == 'I': return P([(-20, -78), (20, -78), (20, 76), (-20, 76)])
RAJA = {'A': [(-44, 88), (-38, 60), (-46, 40), (-30, 12), (-37, -14), (-19, -40), (-22, -62), (-6, -90)], 'S': [(74, -90), (46, -62), (40, -66), (20, -30), (6, -16), (12, -2), (-6, 14), (4, 30), (-22, 62), (-30, 90)], 'E': [(-70, -24), (-46, -10), (-40, 4), (-24, 2), (-8, 14), (6, -2), (22, 6), (48, -4)], 'D': [(72, 8), (54, 2), (46, 14), (34, 26), (38, 44), (18, 56), (12, 74), (0, 90)], 'I': [(-30, -52), (-8, -44), (2, -20), (-6, -6), (8, 12), (2, 34), (14, 48), (30, 60)]}
VI = '#a45cff'
def esquirlas(x, y, L, n, sd):   # cristales que brotan de la raja
    r = np.random.default_rng(sd); q = LineString(L)
    for i in range(n):
        p = q.interpolate((i+.5+r.uniform(-.3, .3))/n, normalized=True); s = r.uniform(3.6, 7.5); h = r.uniform(20, 38); a = r.uniform(0, TAU); V = lathe([(s*.8, 0), (s, h*.45), (.3, h)], 5, False)
        B(mat('cris', .08, noise=.1, nscale=6, ao=.2, emit=.35, coat=1)).add(tr(tr(V, tilt=('Y', r.uniform(.35, 1.05)), rot=a), x+p.x, y+p.y, 30), ['#7a2cff', '#a55cff', '#3f63ff', '#c98aff'][i % 4])
def talla(g, x, y, paso=.7, tope=13.5, z0=21, cols=('#fdf6ff', '#8f7fe6'), m=None):   # letra tallada a bisel: la altura crece con la distancia al canto, así cada cara coge su luz
    x0, y0, x1, y1 = g.bounds; X, Y = np.meshgrid(np.arange(x0-2, x1+2, paso), np.arange(y0-2, y1+2, paso)); p = shapely.points(X, Y); shapely.prepare(g); d = shapely.distance(p, g.boundary); d = np.where(shapely.contains(g, p), d, -d)
    Z = np.where(d > 0, z0+np.minimum(d, tope)*1.12, z0+d*9); n, w = X.shape; V = np.stack([X+x, Y+y, Z], -1).reshape(-1, 3); i = np.arange(n*w).reshape(n, w); a, b, c, e = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel(); F = np.stack([a, b, c, e], 1)
    F = F[np.max(d.ravel()[F], 1) > -1.2]; u = np.clip((Y.ravel()+78)/156, 0, 1)[:, None]; C = lin(cols[0])*(1-u)+lin(cols[1])*u; vivo = np.unique(F); idx = np.full(n*w, -1); idx[vivo] = np.arange(len(vivo)); B(m or CARA(), False).add((V[vivo], idx[F].tolist()), C[vivo])
CARA = lambda: mat('cara', .3, metal=.15, noise=.05, nscale=5, ao=.5, coat=.5)
ORO = lambda: mat('oroclaro', .28, metal=.45, noise=.04, nscale=5, ao=.35, coat=.6, emit=.12)
def filo(g, x, y): talla(g, x, y, .6, 3.2, 14, ('#ffd772', '#f08a1c'), ORO())
def pieza(k, x, y, sd):
    q = letra(k); m = lambda g: shapely.affinity.translate(g, x, y); j = dict(join_style=2, mitre_limit=2.5)
    slab(m(q.buffer(15, **j)), 0, 13, '#141a35', gloss(), b=3); filo(q.buffer(13, **j).difference(q.buffer(6, **j)), x, y); slab(m(q.buffer(7, **j)), 6, 15, '#0d1126', gloss(), b=1)
    raja = LineString(RAJA[k]); c = raja.buffer(3.2, join_style=2, cap_style=2); cara = q.difference(c)
    talla(cara, x, y)
    slab(m(q.intersection(raja.buffer(4.4, join_style=2))), 12, 17, VI, glow(7), b=.5); esquirlas(x, y, LineString(RAJA[k]).intersection(q.buffer(4)).coords if LineString(RAJA[k]).intersection(q.buffer(4)).geom_type == 'LineString' else RAJA[k], 11, sd)
def portal(x, y):
    R = 82; an = lambda a, b, z0, z1, col, m, k=2.4: slab(circle(x, y, a, 120).difference(circle(x, y, b, 120)), z0, z1, col, m, b=k)
    an(R+7, 40, 0, 13, '#141a35', gloss(), 3); an2 = lambda a, b: filo(circle(0, 0, a, 120).difference(circle(0, 0, b, 120)), x, y); an2(R+5, R-2); an2(49.6, 42.6)
    n = 12
    for i in range(n): a0, a1 = i*TAU/n-math.pi/2+.035, (i+1)*TAU/n-math.pi/2-.035; talla(sector(0, 0, 51.5, R-3.5, a0, a1, 8), x, y)
    for i in range(n): a = i*TAU/n-math.pi/2; B(glow(7)).add(tr(cbox(27, 3, 3, .6), x+math.cos(a)*65, y+math.sin(a)*65, 13, rot=a), VI)
    for i in range(4): a = i*TAU/4-math.pi/4+.26; B(gold(), True).add(tr(ball(5, 16), x+math.cos(a)*(R+2), y+math.sin(a)*(R+2), 20), '#f6c451')
    an(43.4, 41.4, 10, 15, '#c79bff', glow(5), .4)
if __name__ == '__main__':
    luzsol(sun=4.3, elev=36, skyk=.6)
    for i, k in enumerate('ASEDIO'): (portal(i*W+W/2, H/2) if k == 'O' else pieza(k, i*W+W/2, H/2, 40+i))
    shoot(sys.argv[1], 0, 0, W*6, H, 2, int(sys.argv[2]) if len(sys.argv) > 2 else 40, alpha=True)
