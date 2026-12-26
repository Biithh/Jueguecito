"""Estilos de la base: Halloween, primavera y verano (la Navidad tiene los suyos en navidad.py). Fondo transparente.
python estilos.py salida.png halloween|primavera|verano|menudo [escala] [muestras] [celda]
halloween | primavera | verano → 4×3 celdas de 260 (estilo-<cual>.webp): tres copas de árbol (radio 100) y nueve piezas
menudo → 16×4 celdas de 65 (estilo-menudo.webp): hojas, flores, conchas, farolillos y la pelota de playa rodando"""
from mv_piezas import *
G = np.random.default_rng(7)
liso = lambda: mat('liso_e', .55, noise=.04, nscale=4, trans=.1, bump=.05, bscale=30)
tela = lambda: mat('tela_e', .9, noise=.05, nscale=5, bump=.12, bscale=60, trans=.2)
arena = lambda: mat('arena_e', .95, noise=.12, nscale=5, bump=.7, bscale=55)
sab = lambda: mat('sabana', .9, noise=.03, nscale=4, trans=.3, emit=.22)
mx = lambda a, b, t: lin(a)*(1-t)+lin(b)*t
def gira(perfil, n, col, m=None, gajo=None, **k):   # cuerpo de revolución pintado punto a punto: col(ángulo, altura 0-1) → color; gajo(ángulo) → radio
    V, F = lathe(perfil, n); a = np.tile(np.arange(n)*TAU/n, len(perfil)); t = np.repeat(np.linspace(0, 1, len(perfil)), n)
    if gajo: f = gajo(a, t); V[:, 0] *= f; V[:, 1] *= f
    C = np.array([col(p, q) for p, q in zip(a, t)]) if callable(col) else col; B(m or liso(), True).add(tr((V, F), **k), C)
# ================================================================ Halloween
def costilla(a, n=9): return 1-.13*np.abs(np.cos(a*n/2))**3
def calabaza(r=60, c='#e8791c', cara=None, alto=.74, luz_=True):
    H = r*alto; ph = np.linspace(-1.3, 1.5, 22); P = [(max(.5, r*math.cos(p)**.8), H*(1+math.sin(p)) - (H*.34*max(0, (p-.75)/.75)**1.6)) for p in ph]
    def cc(a, t): g = abs(math.cos(a*4.5)); return mx('#a8430c', c, min(1, 1.25-g**6*.75))*(0.8+.28*t)
    gira(P, 108, cc, gajo=lambda a, t: costilla(a))
    B(wood(), True).add(tubo([(0, 0, H*1.55), (2, -1, H*1.95), (r*.16, r*.05, H*2.25), (r*.3, r*.12, H*2.3)], r*.13, 9, r*.08), '#5f7a34'); B(wood(), True).add(tr(lathe([(r*.27, 0), (r*.14, r*.08), (r*.1, r*.16)], 9), 0, 0, H*1.6), '#6b8a3a')
    if cara is not None:
        def sup(x, z):   # superficie de la calabaza por delante
            q = np.clip((z-H)/H, -.98, .98); R = r*np.maximum(np.cos(np.arcsin(q)), .05)**.8; y = np.sqrt(np.maximum(R*R-x*x, 1.))
            for _ in range(3): R2 = R*costilla(np.arctan2(y, x)); y = np.sqrt(np.maximum(R2*R2-x*x, 1.))
            return y
        def capa(P, off, col, m):
            x0, y0, x1, y1 = P.bounds; s = .85; X, Z = np.meshgrid(np.arange(x0, x1, s), np.arange(y0, y1, s)); X, Z = X.ravel(), Z.ravel(); k = shapely.contains_xy(P, X+s/2, Z+s/2); X, Z = X[k], Z[k]; n = len(X); Q = np.stack([np.stack([X+a, Z+b], 1) for a, b in ((0, 0), (0, s), (s, s), (s, 0))], 1).reshape(-1, 2)
            zz = H-Q[:, 1]; V = np.c_[Q[:, 0], sup(Q[:, 0], zz)+off, zz]; B(m, True).add((V, np.arange(4*n), np.full(n, 4)), col)
        cara = aff.scale(cara, r/60, r/60, origin=(0, 0)); capa(cara.buffer(r*.035), 1.0, '#6b2606', liso()); capa(cara, 2.0, '#ffd24a', glow(2.6))
def boca_jack(d=1):
    P = [(-34, 6), (-20, 14), (-14, 8), (-7, 17), (0, 10), (7, 17), (14, 8), (20, 14), (34, 6), (26, 26), (17, 32), (12, 25), (5, 34), (-5, 34), (-12, 25), (-17, 32), (-26, 26)]; return Polygon([(x, y*d) for x, y in P])
def jack(): return unary_union([Polygon([(-30, -8), (-19, -28), (-8, -8)]), Polygon([(30, -8), (19, -28), (8, -8)]), Polygon([(-4, 3), (0, -5), (4, 3)]), boca_jack()])
def jack2(): return unary_union([Polygon([(-33, -24), (-7, -12), (-12, -3), (-26, -6)]), Polygon([(33, -24), (7, -12), (12, -3), (26, -6)]), Polygon([(-34, 8), (-24, 12), (-19, 20), (-12, 13), (-5, 21), (3, 14), (10, 21), (17, 13), (24, 18), (34, 8), (28, 24), (14, 33), (-14, 33), (-28, 24)])])
def cara_cubo(): q = 8.4; return unary_union([sbox(x*q, y*q, x*q+q+.01, y*q+q+.01) for x, y in ((-3, -3), (-2, -3), (-3, -2), (-2, -2), (1, -3), (2, -3), (1, -2), (2, -2), (-1, -1), (0, -1), (-2, 0), (-1, 0), (0, 0), (1, 0), (-2, 1), (-1, 1), (0, 1), (1, 1), (-2, 2), (1, 2))])
def murci(): return aff.scale(e_murcielago(), 1.75, 1.75, origin=(0, 0))
def corro_calabazas():
    grupo(lambda: calabaza(40, '#e8791c', cara_cubo()), -44, -14, 0, .12); grupo(lambda: calabaza(33, '#f0a02c', murci()), 40, -22, 0, -.12); grupo(lambda: calabaza(25, '#e9e2cf', jack2()), 14, 36, 0, .08); grupo(lambda: calabaza(17, '#d8601a'), -32, 48, 0); grupo(lambda: calabaza(13, '#f0a02c'), 60, 32, 0)
def caldero():
    m = mat('hierro_n', .42, metal=.7, noise=.2, nscale=5, bump=.25, bscale=20)
    for i in range(7): a = i*TAU/7; B(wood(), True).add(tube([(math.cos(a)*30, math.sin(a)*30, 7), (math.cos(a)*86, math.sin(a)*86, 9)], 8, 9), jit('#5a3a26', .15)); B(glow(3), True).add(tr(ball(6, 8), math.cos(a+.4)*48, math.sin(a+.4)*48, 8), '#ff7a24')
    B(m, True).add(lathe([(34, 14), (58, 24), (70, 48), (66, 74), (58, 84), (66, 90), (69, 94), (66, 98), (56, 97), (53, 88), (54, 80)], 56, False), '#2c2f3a'); cil(55, 2, 0, 0, 82, '#3fae2c', n=48); B(glow(1.5), True).add(tr(lathe([(54, 0), (46, 1.6), (22, .6), (.5, 1.8)], 48), 0, 0, 84), '#74f03c')
    for i in range(13): a = G.uniform(0, TAU); d = G.uniform(6, 46); B(glow(2.2), True).add(tr(ball(G.uniform(3, 8), 14, True), math.cos(a)*d, math.sin(a)*d, 84), '#b6ff6a')
    for s in (-1, 1): B(m, True).add(tr(tr(torus(14, 3.4, 26, 8), tilt=('Y', math.pi/2-.5*s)), s*74, 0, 74), '#3a3e4c')
    B(wood(), True).add(tube([(20, -8, 84), (52, -62, 122)], 4, 9), '#8a5a34'); B(wood(), True).add(tr(ball(6, 12), 53, -64, 123), '#a87242')
def lapida(w, h, t, c, tapa='r', txt=None, emb=None):
    P = unary_union([sbox(-w/2, -h+w/2, w/2, 0), circle(0, -h+w/2, w/2, 40)]) if tapa == 'r' else unary_union([sbox(-w*.16, -h, w*.16, 0), sbox(-w/2, -h*.78, w/2, -h*.56)]) if tapa == 'x' else Polygon([(-w/2, 0), (-w/2, -h*.8), (-w*.25, -h), (w*.25, -h), (w/2, -h*.8), (w/2, 0)])
    m = stone(); slab(P, 0, t, c, m, 3); 
    if tapa != 'x': slab(P.buffer(-6), t-.5, t+.8, mix(c, '#000000', .16), m, .4)
    if txt: words(txt, 0, -h*.62, w*.3, t+.6, 1.2, '#2c2a38', SANS)
    if emb is not None: pl(emb, t, t+1.4, '#2c2a38', m, .3, 0, -h*.34, .62)
def tumbas():
    def una(w, h, c, tapa, txt, emb): inclina(lambda: lapida(w, h, 15, c, tapa, txt, emb), 0, 0, 6, .38)
    for x, y, r in ((-62, 38, .08), (8, 52, -.05), (76, 34, .1)): B(soil(), True).add(tr((ball(1, 26, True)[0]*np.array([32, 40, 11]), ball(1, 26, True)[1]), x, y+22, 0, rot=r), '#4a3527')
    grupo(lambda: una(54, 78, '#8d90a4', 'r', 'R.I.P.', e_calavera()), -62, 24, 0, .07); grupo(lambda: una(60, 96, '#a3a5b4', 'p', 'GAME\nOVER', None), 8, 34, 0, -.04); grupo(lambda: una(52, 82, '#83869c', 'x', None, None), 76, 22, 0, .13)
    for x, y in ((-84, 70), (-40, 78), (30, 88), (96, 66)): grupo(lambda: setita('#8a4bd0', 8), x, y, 0)
    bush(-100, 34, 15, 0, ('#24361f', '#3c5a2a', '#5d7a34', '#8a9a44'), 5, .12); bush(44, 26, 12, 0, ('#24361f', '#3c5a2a', '#5d7a34', '#8a9a44'), 5, .12)
def espantapajaros(som):
    B(wood(), True).add(tube([(0, 0, 0), (0, 0, 118)], 5, 9), '#6b4a2e'); B(wood(), True).add(tube([(-74, 0, 92), (74, 0, 96)], 4.4, 9), '#6b4a2e')
    def cuadros(a, t): u = (int(a/TAU*12) % 2)+(int(t*7) % 2); return lin(('#7a2f8a', '#a24bb0', '#d0762a')[u])
    gira([(33, 36), (34, 44), (30, 70), (28, 92), (18, 104), (9, 108)], 72, cuadros, tela(), x=0, y=0)
    for s in (-1, 1): V = tr(lathe([(17, 0), (14, 20), (13, 48), (15, 54)], 40, False), tilt=('Y', s*math.pi/2)); C = np.array([cuadros(a, t) for t in np.linspace(0, 1, 4) for a in np.arange(40)*TAU/40]); B(tela(), True).add(tr(V, s*16, 0, 93), C); [B(mat('paja', .85, noise=.3, nscale=9, bump=.5, bscale=40), True).add(tube([(s*66, 0, 94), (s*G.uniform(84, 98), G.uniform(-12, 12), G.uniform(78, 104))], 1.7, 5, .6), '#e8bf55') for _ in range(15)]
    [B(mat('paja', .85, noise=.3, nscale=9, bump=.5, bscale=40), True).add(tube([(math.cos(a)*25, math.sin(a)*25, 44), (math.cos(a)*36, math.sin(a)*36, 20)], 1.8, 5, .6), '#e8bf55') for a in np.linspace(0, TAU, 28)]
    caja_(12, 3, 12, -12, 31, 54, '#3f9a5c', tela(), .8); caja_(10, 3, 10, 13, 29, 74, '#e8c040', tela(), .8)
    grupo(lambda: calabaza(32, '#e8791c', jack()), 0, 0, 102); sombrero(158, 1.0); som()
def sombrero(z, k=1):   # sombrero de bruja
    m = tela(); B(m, True).add(tr(lathe([(50*k, 0), (51*k, 2), (28*k, 6), (27*k, 6)], 44), 0, 0, z-8), '#2c2148'); g = tubo([(0, 0, z-6), (0, 0, z+22*k), (8*k, -2, z+44*k), (24*k, -4, z+56*k)], 27*k, 28, 2); B(m, True).add(g, '#38295c'); B(m, True).add(tr(lathe([(28.6*k, 0), (27.4*k, 9*k)], 40, False), 0, 0, z-4), '#e8791c'); caja_(13*k, 3, 11*k, 0, 27.6*k, z-5, '#ffd35a', gold(), .8)
def ataud():
    P = Polygon([(-24, -98), (24, -98), (44, -48), (26, 96), (-26, 96), (-44, -48)]); w = wood(); slab(P, 0, 24, '#4a2c20', w, 3); slab(P.buffer(-6), 23.5, 24.4, '#1a0f26', tela(), .2); slab(P.buffer(-7), 24, 25.6, '#6a2f9a', tela(), .6)
    for i in range(7):
        for j in (-1, 0, 1): B(gold(), True).add(tr(ball(1.9, 10, True), j*17+(i % 2)*8-4, -78+i*26, 25.6), '#e2ae3c')
    B(tela(), True).add(tr((ball(1, 26, True)[0]*np.array([21, 15, 9]), ball(1, 26, True)[1]), 0, -70, 25), '#8d4fc4')
    def tapa(): slab(P, 0, 13, '#6b3f2a', w, 4); slab(P.buffer(-7), 12.5, 15, '#7d4c33', w, 1.6); pl(e_murcielago(), 14.5, 17.5, '#e2ae3c', gold(), .8, 0, -34, 1.35); [B(gold(), True).add(tr(ball(2.6, 10, True), x, y, 13), '#e2ae3c') for x, y in ((-20, -92), (20, -92), (-39, -48), (39, -48), (-23, 90), (23, 90))]
    inclina(lambda: grupo(tapa, 0, 0, 0, .36), 58, 14, 26, -.12); [B(glow(3), True).add(tr(ball(4.6, 14), x, y, 27), '#c07aff') for x, y in ((-26, -40), (-14, 20), (-12, 62))]
def arana():
    m = mat('pelo_n', .7, noise=.2, nscale=6, bump=.6, bscale=60); el(-26, 0, 34, 46, 38, 30, '#2a2036', m); el(24, 0, 28, 25, 22, 20, '#392c4a', m); pl(aff.rotate(e_calavera(), 90, origin=(0, 0)), 62, 65.4, '#ff8a2a', liso(), .6, -30, 0, 1.15)
    for s in (-1, 1):
        for i, a in enumerate((.32, .95, 1.75, 2.45)): d = (math.cos(a), math.sin(a)*s); B(m, True).add(tubo([(16+d[0]*12, d[1]*14, 30), (12+d[0]*50, d[1]*50, 66), (8+d[0]*86, d[1]*84, 34), (8+d[0]*106, d[1]*104, 0)], 5.6, 9, 1.6), '#2a2036'); B(m, True).add(tr(ball(6.4, 12), 11+d[0]*55, d[1]*55, 56), '#ff8a2a')
        [B(glow(2.4), True).add(tr(ball(r, 12), x, s*y, z), '#ff4a3a') for x, y, z, r in ((43, 6, 38, 4.6), (38, 14, 40, 3.2), (32, 6, 46, 2.8))]; B(m, True).add(tube([(46, s*6, 26), (62, s*9, 18), (66, s*4, 12)], 3.6, 8, 1), '#5a4470')
def fantasma(som, tapa=False):   # sábana redondeada con bajos ondulados, bracitos y lengua; el segundo se tapa los ojos
    P = [(56, 0), (55, 14), (52, 34), (49, 56), (45, 74), (37, 90), (24, 102), (10, 107), (1, 108)]; gira(P, 96, lambda a, t: mx('#b9c4f0', '#ffffff', min(1, .25+t*1.3)), sab(), gajo=lambda a, t: 1+.1*np.cos(a*8)*(1-t)**2)
    for s in (-1, 1):
        if tapa: B(sab(), True).add(tubo([(s*42, 14, 52), (s*50, 38, 58), (s*30, 54, 66), (s*13, 54, 72)], 11, 14, 9.5), '#ffffff'); B(sab(), True).add(tr(ball(11.6, 20), s*13, 54, 72), '#ffffff'); el(s*32, 41, 54, 8, 3, 5, '#ff9ab8', liso())
        else: B(sab(), True).add(tubo([(s*44, 8, 56), (s*62, 18, 62), (s*72, 24, 78)], 11, 14, 8), '#ffffff'); el(s*15, 43, 70, 6.6, 4, 10.5, '#1a1430', gloss()); el(s*15-2, 47, 75, 2.2, 1.6, 3, '#ffffff', gloss())
    if tapa: el(0, 51, 46, 5, 3, 3.6, '#1a1430', gloss())
    else: el(0, 48, 45, 15, 5, 13, '#3a1030', gloss()); el(0, 53, 38, 9, 5, 8, '#ff5d7e', gloss())
    som()
def pelado(sd):   # árbol sin hojas, retorcido, con dos farolillos y una telaraña
    R = random.Random(sd); w = mat('corteza', .85, noise=.35, nscale=5, bump=.8, bscale=24); c = '#4a3a40'
    def rama(p, a, L, r, n, z):
        Q = [p]; b = a
        for i in range(5): b += R.uniform(-.38, .38); q = Q[-1]; Q.append((q[0]+math.cos(b)*L/5, q[1]+math.sin(b)*L/5, q[2]+z*L/5))
        B(w, True).add(tubo(Q, r, 8, r*.45), jit(c, .1))
        if n:
            for k in range(2+(n > 1)): e = Q[2+k % 4]; rama(e, b+R.choice([-1, 1])*R.uniform(.4, 1.1), L*R.uniform(.5, .72), r*.5, n-1, z*.8)
        else: pts.append(Q[-1])
    pts = []; B(w, True).add(lathe([(20, 0), (14, 20), (12, 60), (9, 74), (1, 78)], 14), c)
    for i in range(6): rama((0, 0, 52+i*3), i*TAU/6+R.uniform(-.25, .25), R.uniform(74, 92), 8.5, 2, .42)
    P = np.array([pts[R.randrange(len(pts))] for _ in range(120)])+G.normal(0, 4, (120, 3)); V, I, S, C, N = leaves(P, np.tile([0, 0, 1.], (120, 1)), 6, ('#7c2a18', '#c4581c', '#ffae3a'), hi=G.random(120)); B(leaf(), True).add((V, I, S), C, normals=N)
    for a in (.6, 3.3, 5.0): grupo(lambda: calabaza(10, '#e8791c'), math.cos(a)*62, math.sin(a)*62, 84); B(glow(5), True).add(tr(ball(6, 12), math.cos(a)*62, math.sin(a)*62+9, 90), '#ffd24a')
def copa_(cols, sd, flores=None, hoja=6): bush(0, 0, 0, 40, cols, hoja, .085, blobs=crown(100, sd), flowers=flores)
# ================================================================ primavera
def huevo(r, col, m=None, **k): t = np.linspace(0, math.pi, 34); gira([(max(.4, r*math.sin(q)*(1+.12*math.cos(q))), r*1.28*(1-math.cos(q))) for q in t], 84, col, m or gloss(), **k)
def lunares(c, c2, sem, n=16, R=.36):
    H = random.Random(sem); P = [(H.uniform(0, TAU), H.uniform(.12, .9)) for _ in range(n)]
    def f(a, t): return lin(c2) if any(math.hypot(math.atan2(math.sin(a-p), math.cos(a-p))*math.sin(t*math.pi), (t-q)*2.6) < R*(.7+.5*((i*7) % 5)/5) for i, (p, q) in enumerate(P)) else lin(c)
    return f
def zigzag(*C):
    def f(a, t): v = t*7+.55*abs(((a/TAU*9) % 1)-.5)*2; return lin(C[int(v) % len(C)])
    return f
def escamas(c, c2):
    def f(a, t): j = int(t*15); u = (a/TAU*15+(j % 2)*.5) % 1; v = t*15-j; return mx(c, c2, max(0, min(1, 1.2-math.hypot((u-.5)*1.9, v)*1.0)))
    return f
def bola_capt(a, t): return lin('#1c1c24') if abs(t-.52) < .035 or (abs(math.atan2(math.sin(a-1.57), math.cos(a-1.57))) < .3 and abs(t-.52) < .12 and not (abs(math.atan2(math.sin(a-1.57), math.cos(a-1.57))) < .19 and abs(t-.52) < .075)) else lin('#e8342e') if t > .52 and not (abs(math.atan2(math.sin(a-1.57), math.cos(a-1.57))) < .19 and abs(t-.52) < .075) else lin('#f6f6f4')
def nido():
    p = mat('paja', .85, noise=.3, nscale=9, bump=.5, bscale=40)
    for i in range(330): a = G.uniform(0, TAU); d = G.uniform(66, 98); b = a+math.pi/2+G.normal(0, .28); L = G.uniform(20, 38); z = 6+24*(1-abs(d-84)/20)+G.uniform(-4, 7); x, y = math.cos(a)*d, math.sin(a)*d; B(p, True).add(tube([(x-math.cos(b)*L, y-math.sin(b)*L, z-3), (x, y, z), (x+math.cos(b)*L, y+math.sin(b)*L, z-3)], 1.6, 5, .8), pick(('#c89a52', '#e0bb70', '#a87a3c', '#8f6a38'), .12))
    B(p, True).add(tr(lathe([(76, 0), (70, 8), (.5, 5)], 40), 0, 0, 0), '#8a6433')
    for (x, y, r, c, m), z in zip(((-34, -26, 25, lunares('#fbf7ea', '#3fb84a', 3), None), (24, -32, 26, escamas('#7a1420', '#ff5a3a'), None), (-2, 18, 27, bola_capt, None), (-48, 24, 19, zigzag('#ffd84a', '#ff7ab0', '#ffffff', '#58b8f0'), None), (46, 16, 21, '#ffcf3a', gold())), (8, 8, 14, 10, 10)): inclina(lambda: huevo(r, c if callable(c) else (lambda a, t, c=c: lin(c)), m), x, y+r*.8, z+4, -.78)
    [flower(math.cos(a)*96, math.sin(a)*96, 24, 9, c, n=6) for a, c in ((.5, '#ff8fc0'), (2.2, '#ffffff'), (3.6, '#ffd84a'), (5.2, '#b48aff'))]
def huevos():
    inclina(lambda: huevo(48, zigzag('#ff7ab0', '#fff4d0', '#6fd0ff', '#fff4d0', '#ffd84a', '#fff4d0', '#8ee06a')), -26, 46, 4, -.7); inclina(lambda: huevo(35, lunares('#8a6bff', '#ffe27a', 8, 26, .2)), 46, 54, 4, -.7); inclina(lambda: huevo(23, lunares('#6fe0c0', '#ffffff', 5, 18, .24)), 8, 84, 3, -.62)
    bush(-78, 40, 18, 0, ('#24602a', '#3f8f38', '#6fc04a', '#b6ea74'), 5, .13, flowers=(('#ff8fc0', '#ffffff'), .12)); bush(84, 20, 20, 0, ('#24602a', '#3f8f38', '#6fc04a', '#b6ea74'), 5, .13, flowers=(('#ffd84a', '#ffffff'), .12)); [flower(x, y, 6, 9, c, n=6) for x, y, c in ((-52, 88, '#ffd84a'), (56, 90, '#ff8fc0'), (92, 66, '#ffffff'), (-88, 72, '#b48aff'))]
def tulipan(x, y, z, c, s=1): [B(leaf(), True).add(tr(tr((ball(1, 12, True)[0]*np.array([3.6, 6.4, 13])*s, ball(1, 12, True)[1]), tilt=('X', -.24)), x+math.sin(a)*3.4*s, y+math.cos(a)*3.4*s, z, rot=-a), jit(c, .08)) for a in np.linspace(0, TAU, 6, endpoint=False)]; B(leaf(), True).add(tr(ball(3*s, 8), x, y, z+4), '#ffe680')
def carretilla():   # carretilla de madera rebosante de tulipanes
    w = wood(); pl(rrect(-58, -40, 50, 40, 8), 22, 28, '#a8683a', w, 1); [caja_(112, 6, 28, -4, s*38, 24, '#c07f48', w, 1.6) for s in (-1, 1)]; [caja_(6, 78, 28, x, 0, 24, '#b57340', w, 1.6) for x in (-58, 50)]
    [B(w, True).add(tube([(-60, s*30, 24), (-112, s*36, 34)], 4.2, 9), '#8a5630') for s in (-1, 1)]; [caja_(7, 7, 24, -40, s*32, 0, '#8a5630', w, 1) for s in (-1, 1)]; B(w, True).add(tr(tr(cyl(24, 9, 30, 2), 0, 0, -4.5, tilt=('X', math.pi/2)), 74, 0, 24), '#7a4a2a'); B(metal(), True).add(tr(tr(torus(24, 2.4, 34, 8), tilt=('X', math.pi/2)), 74, 0, 24), '#8d96a2'); [B(w, True).add(tube([(48, s*14, 26), (76, s*10, 24)], 3.6, 8), '#8a5630') for s in (-1, 1)]
    X, Y = pts_in(rrect(-54, -36, 46, 36, 4), 150); V, I, S, C, N = leaves(np.c_[X, Y, 46+G.uniform(-4, 8, len(X))], np.c_[G.normal(0, .6, (len(X), 2)), np.ones(len(X))], 9, ('#2c6b2c', '#4f9a3c', '#8acb5a'), hi=G.random(len(X))); B(leaf(), True).add((V, I, S), C, normals=N)
    for i in range(6):
        for j in range(5): tulipan(-48+i*18+G.uniform(-3, 3), -30+j*15+G.uniform(-3, 3), 54+G.uniform(-3, 5), ('#ff5a78', '#ffb42e', '#ff8fd0', '#ffffff', '#a45cff')[(i+j*2) % 5], 1)
def regadera(): 
    c = '#4fb0e8'; m = gloss(); B(m, True).add(tr(lathe([(36, 0), (38, 4), (34, 50), (30, 56), (24, 58), (23, 54)], 40, False), -14, 0), c); cil(30, 2, -14, 0, 48, '#2f86c0', n=36); cil(29, 1, -14, 0, 50, '#8fe0ff', mat('agua_r', .06, coat=1)); B(m, True).add(tubo([(16, 0, 18), (50, 0, 36), (76, 0, 64)], 8, 16, 5), c); B(m, True).add(tr(tr(lathe([(5, 0), (17, 9), (17, 12), (1, 14)], 28), tilt=('Y', .85)), 76, 0, 62), '#ffd84a'); B(m, True).add(tubo([(-44, 0, 14), (-80, 0, 30), (-74, 0, 62), (-34, 0, 64)], 5, 12), '#ffd84a'); [flower(-14+math.cos(a)*37, 30+math.sin(a)*4, 22+i*6, 9, '#ffffff', n=6) for i, a in enumerate((1.2, 1.9))]
    for x, y, r, col in ((38, -56, 20, '#ff7ab0'), (76, -34, 16, '#ffd84a'), (30, 58, 18, '#a45cff')): B(liso(), True).add(tr(lathe([(r*.7, 0), (r, r*1.1), (r*1.12, r*1.15), (r*1.12, r*1.4), (r*.95, r*1.42)], 30), x, y), '#d0713f'); bush(x, y, r*.95, r*1.2, ('#24602a', '#3f8f38', '#6fc04a', '#b6ea74'), 5, .14, flowers=((col, '#ffffff'), .2))
def molinillo():   # aspas de papel (giran en el juego)
    for i in range(6):
        a = i*TAU/6; c, c2 = (('#ff5a78', '#ffc0cc'), ('#ffb42e', '#ffe6a8'), ('#ffe34a', '#fff8c0'), ('#5fd06a', '#c4f4bc'), ('#4fb0e8', '#c0e8ff'), ('#a45cff', '#dcc4ff'))[i]
        slab(aff.rotate(Polygon([(0, 0), (96, -10), (104, 30), (60, 44)]), a, origin=(0, 0), use_radians=True), 6, 9, c, tela(), .4); slab(aff.rotate(Polygon([(0, 0), (60, 44), (40, 14)]), a, origin=(0, 0), use_radians=True), 9, 16, c2, tela(), .4); slab(aff.rotate(Polygon([(0, 0), (104, 30), (60, 44), (34, 22)]), a, origin=(0, 0), use_radians=True), 9, 12, c2, tela(), .4)
    B(gold(), True).add(tr(ball(12, 22), 0, 0, 16), '#ffd35a')
def pie_molinillo(som): B(wood(), True).add(tube([(0, 0, 0), (0, 0, 150)], 4.4, 10), '#f4f0e4'); striped([(0, 0, i*10) for i in range(16)], 5.4, '#ffffff', '#ff5a94', .1, 12); [flower(math.cos(a)*18, math.sin(a)*14, 6, 9, c, n=6) for a, c in ((.3, '#ffd84a'), (1.4, '#ff8fc0'), (2.6, '#ffffff'), (4, '#b48aff'))]; bush(0, 0, 15, 0, ('#24602a', '#3f8f38', '#6fc04a', '#b6ea74'), 5, .16); som()
def conejo(salta=False):   # conejo blanco visto desde arriba, morro a la derecha
    m = mat('pelo_c', .9, noise=.08, nscale=6, bump=.4, bscale=70, trans=.2); c, c2 = '#f6efe6', '#d8c4b0'; k = 1.22 if salta else 1
    el(-20*k, 0, 27, 36*k, 28/k**.5, 25, c, m); el(20*k, 0, 27, 25, 20, 20, c, m); el(50*k, 0, 36, 22, 18.5, 17, c, m); el(-58*k, 0, 30, 12, 12, 12, '#ffffff', m); el(71*k, 0, 34, 4, 4.4, 3.4, '#ff9ab0', liso())
    for s in (-1, 1):
        B(m, True).add(tubo([(46*k, s*8, 48), (24*k, s*(12 if salta else 17), 60), (-4*k, s*(13 if salta else 25), 54)], 8, 14, 5), c); B(liso(), True).add(tubo([(42*k, s*8.6, 54), (24*k, s*(12.4 if salta else 17.4), 65.6), (2*k, s*(13 if salta else 24), 59.4)], 3.6, 10, 2), '#ffb8c4'); el(58*k, s*13.6, 40, 4, 3.4, 4.6, '#2a1a24', gloss()); el(59.4*k, s*14.4, 43, 1.2, 1.2, 1.2, '#ffffff', gloss()); el(61*k, s*10, 30, 5, 4, 3, '#ffc8cc', liso())
        el((-52 if salta else -30)*k, s*24, 10, 20, 9, 8, c2, m); el((56 if salta else 32)*k, s*13, 8, 12, 6, 6, c2, m)
def madriguera():
    B(soil(), True).add(tr(lathe([(84, 0), (70, 12), (52, 22), (42, 20), (36, 4), (30, -2)], 48, False), 0, 0), '#6b4a30'); cil(38, 1, 0, 0, 0, '#120a10', mat('negro', 1, noise=0)); X, Y = pts_in(circle(0, 0, 92, 40).difference(circle(0, 0, 50, 40)), 900); V, I, S, C, N = leaves(np.c_[X, Y, np.clip(23-np.abs(np.hypot(X, Y)-54)*.6, 1, 24)], np.c_[G.normal(0, .6, (len(X), 2)), np.ones(len(X))], 8, ('#2c6b2c', '#4f9a3c', '#8acb5a'), asp=.3, hi=G.random(len(X))); B(leaf(), True).add((V, I, S), C, normals=N)
    [flower(math.cos(a)*72, math.sin(a)*72, 17, 10, c, n=6) for a, c in ((.4, '#ffffff'), (1.5, '#ffd84a'), (2.7, '#ff8fc0'), (3.9, '#ffffff'), (5.2, '#b48aff'))]; B(wood(), True).add(tube([(50, 62, 0), (50, 62, 26)], 3, 8), '#8a5630'); inclina(lambda: (pl(rrect(-20, -10, 20, 10, 3), 0, 5, '#c89058', wood(), 1), [pl(P, 5, 6.4, '#ff8a2a', liso(), .3) for P in (Polygon([(-12, -4), (-12, 4), (10, 0)]),)]), 50, 58, 26, -.5)
# ================================================================ verano
def palmera(sd):   # corona de once palmas vista desde arriba, con sus cocos
    R = np.random.default_rng(sd); n = 11
    for i in range(n):
        a = i*TAU/n+R.uniform(-.16, .16); L = R.uniform(98, 118); lado = R.uniform(-.22, .22); s = np.linspace(.02, 1, 30); z = 96+44*s-104*s**2.1; b = a+lado*s**1.6; X, Y = np.cos(b)*L*s, np.sin(b)*L*s; B(wood(), True).add(tube(np.c_[X, Y, z], 2.6, 7, .7), '#9aa84a'); ex = np.gradient(X), np.gradient(Y); q = np.hypot(*ex); T = np.c_[ex[0]/q, ex[1]/q]
        for lad in (-1, 1):
            m = 34; u = np.linspace(.07, .985, m); px, py, pz = np.interp(u, s, X), np.interp(u, s, Y), np.interp(u, s, z); tx, ty = np.interp(u, s, T[:, 0]), np.interp(u, s, T[:, 1]); W = 30*np.sin(np.pi*np.clip(u*.9+.06, 0, 1))**.6+5; ab = 1.02-.42*u; dx = tx*np.cos(ab)-lad*ty*np.sin(ab); dy = ty*np.cos(ab)+lad*tx*np.sin(ab); e = 1.7
            V = np.stack([np.c_[px-tx*e, py-ty*e, pz], np.c_[px+dx*W*.55-tx*e*1.1, py+dy*W*.55-ty*e*1.1, pz-2-W*.08], np.c_[px+dx*W, py+dy*W, pz-5-W*.3], np.c_[px+dx*W*.55+tx*e*1.1, py+dy*W*.55+ty*e*1.1, pz-2-W*.08]], 1)
            if lad > 0: V = V[:, ::-1]
            c = np.array([mx('#3f9a3a', '#c4ec62', min(1, max(0, .22+.6*q+R.normal(0, .15)))) for q in u]); C = np.repeat(c, 4, 0); C[2::4] *= 1.25; B(leaf(), True).add((V.reshape(-1, 3), np.arange(4*m), np.full(m, 4)), C)
    B(wood(), True).add(tr(lathe([(13, 0), (11, 92), (8, 100), (1, 104)], 14), 0, 0), '#9a7448')
    for a in (.4, 2.3, 4.6): B(liso(), True).add(tr(ball(11, 20), math.cos(a)*15, math.sin(a)*15, 104), '#7a4a26'); 
def sombrilla(col, borde='#ffffff', punta='#ffd35a', n=8):   # col(ángulo, radio 0-1)
    R = 92; m = 26; k = 160; P = [(R*(1-t)+.5, 100+34*(1-(1-t)**1.7)) for t in np.linspace(0, 1, m)]
    V, F = lathe(P, k); a = np.tile(np.arange(k)*TAU/k, m); t = np.repeat(np.linspace(0, 1, m), k); f = 1-.055*np.abs(np.cos(a*n/2))**.7*0-.05*(1-np.abs(np.sin(a*n/2)))**2*1; h = 1-.09*(1-t)*np.abs(np.sin(a*n/2)); V[:, 0] *= f; V[:, 1] *= f; V[:, 2] = V[:, 2]*h+0; C = np.array([col(p, 1-q) for p, q in zip(a, t)]); C[t < .05] = lin(borde); B(tela(), True).add((V, F), C)
    B(wood(), True).add(tube([(0, 0, 0), (0, 0, 104)], 4, 10), '#f4f0e4'); B(gold(), True).add(tr(ball(6, 16), 0, 0, 136), punta)
def toalla(c1, c2, emb=None, w=66, h=124):
    [slab(rrect(-w/2, -h/2+i*h/8, w/2, -h/2+(i+1)*h/8+.01, .4), 0, 3+(i % 2)*.02, c1 if i % 2 else c2, tela(), .4) for i in range(8)]
    if emb is not None: pl(circle(0, 0, 21, 40), 2.6, 3.8, '#ffffff', tela(), .3); pl(emb[0], 3.6, 4.8, emb[1], tela(), .3, 0, 0, emb[2] if len(emb) > 2 else .72)
    [B(tela(), True).add(tube([(x, s*h/2, 1.5), (x+G.uniform(-1, 1), s*(h/2+7), 1)], .9, 4), c1) for x in np.linspace(-w/2+3, w/2-3, 15) for s in (-1, 1)]
def poke_s(a, r):
    y = math.sin(a)*r; d = r
    return lin('#1c1c24') if d < .2 and d > .13 or (d >= .2 and abs(y) < .05) else lin('#ffffff') if d <= .13 else lin('#e8342e' if y < 0 else '#f8f8f4')
def escudo_s(a, r):
    x, y = math.cos(a)*r, math.sin(a)*r; b = (math.atan2(x, -y) % (TAU/5))/(TAU/5); s = .27*(.42+.58*abs(b*2-1)**1.3) if r < .3 else 0
    return lin('#ffffff') if r < s else lin('#2456c4') if r < .3 else lin('#d8283a') if r < .53 else lin('#f4f4f4') if r < .76 else lin('#d8283a')
def playa(cs, t, chismes):
    grupo(t, 48, 34, 0, -.22); grupo(lambda: sombrilla(cs), -26, -20, 0, .1); chismes()
def chismes1(): caja_(30, 22, 18, 88, -44, 0, '#3fa8e0', gloss(), 3); caja_(32, 24, 6, 88, -44, 18, '#f4f6fa', gloss(), 2); [pl(el2(x, 0, 5.4, 11), 0, 3, '#ffd84a', gloss(), .8, 4, 102+0*x, 1, .2) for x in (-7, 7)]
def chismes2(): cil(13, 20, 92, -30, 0, '#ff7a3c', gloss()); cil(11.6, 1, 92, -30, 19.6, '#e8c98a', arena()); B(gloss(), True).add(tr(tr(torus(13, 1.4, 26, 6), tilt=('X', 1.2)), 92, -34, 22), '#ffffff'); B(gloss(), True).add(tube([(84, -4, 4), (108, 10, 8)], 2.4, 7), '#ffd84a'); pl(rrect(-9, -7, 9, 7, 5), 4, 8, '#ffd84a', gloss(), 1, 78, -8, 1, .5)
def castillo():   # castillo de arena con almenas, foso, banderines y cubo
    m = arena(); c = '#e6c584'; B(m, True).add(lathe([(112, 0), (104, 6), (92, 9), (86, 5), (82, 4), (.5, 5)], 60), '#d9b672')
    def torre(x, y, r, h, pic=0):
        B(m, True).add(tr(lathe([(r*1.1, 0), (r, 6), (r*.93, h), (r*1.06, h+3), (r*1.06, h+9), (r*.8, h+9), (r*.78, h+5), (.5, h+5)], 36), x, y, 4), c)
        for i in range(7): a = i*TAU/7; caja_(r*.34, r*.4, 7, x+math.cos(a)*r*.92, y+math.sin(a)*r*.92, h+12, c, m, 1.4, a)
        if pic: B(m, True).add(tr(lathe([(r*.86, 0), (r*.4, r*1.1), (1, r*1.9)], 30), x, y, h+8), '#dcb872'); B(wood(), True).add(tube([(x, y, h+r*1.6), (x, y, h+r*1.9+24)], 1.4, 6), '#8a5630'); slab(Polygon([(x+1, y-9), (x+22, y-2), (x+1, y+5)]), h+r*1.9+18, h+r*1.9+20, pic, tela(), .3)
    [torre(sx*52, sy*42, 21, 34, col) for sx, sy, col in ((-1, -1, '#e8342e'), (1, -1, '#3fa8e0'), (-1, 1, 0), (1, 1, 0))]; torre(0, -8, 30, 54, '#ffd84a')
    [caja_(66, 15, 26, 0, s*42, 4, c, m, 3) for s in (-1, 1)]; [caja_(15, 50, 26, s*52, 0, 4, c, m, 3) for s in (-1, 1)]; [caja_(9, 16, 7, -24+i*16, s*42, 29, c, m, 1.4) for i in range(4) for s in (-1, 1)]; pl(unary_union([circle(0, 0, 9, 24), sbox(-9, 0, 9, 14)]), 30, 31.4, '#8a6432', m, .2, 0, 42, .8); [B(liso(), True).add(tr(ball(4.4, 12, True), math.cos(a)*96, math.sin(a)*96, 8), q) for a, q in ((.3, '#ff9ab0'), (1.2, '#fff0d8'), (2.4, '#ffb46a'), (3.7, '#fff0d8'), (5.2, '#b8a0ff'))]
def pato():   # flotador de pato
    m = gloss(); B(m, True).add(tr(torus(62, 27, 64, 24), 0, 0, 22), '#ffd22e'); B(m, True).add(tubo([(56, 0, 36), (70, 0, 62), (66, 0, 88)], 19, 22, 17), '#ffd22e'); B(m, True).add(tr(ball(27, 34), 66, 0, 98), '#ffd93e'); el(98, 0, 94, 17, 14, 6, '#ff8a2a', m); [el(80, s*17, 108, 5.6, 5.6, 6.4, '#1a1426', m) for s in (-1, 1)]; [el(82, s*19, 111, 1.8, 1.8, 2, '#ffffff', m) for s in (-1, 1)]
    [B(m, True).add(tr((ball(1, 24)[0]*np.array([30, 9, 15]), ball(1, 24)[1]), -12, s*80, 34, rot=s*.18), '#ffc21a') for s in (-1, 1)]; el(-88, 0, 38, 15, 12, 12, '#ffc21a', m)
def rosco():   # flotador de rosquilla mordida con glaseado
    m = gloss(); B(m, True).add(tr(torus(60, 31, 72, 24), 0, 0, 22), '#e0a050'); n = 90; k = 14; V = [((60+(32.4)*math.cos(b))*math.cos(a), (60+(32.4)*math.cos(b))*math.sin(a), 22+32.4*math.sin(b)) for a in np.linspace(0, TAU, n, endpoint=False) for b in np.linspace(.14+.17*math.sin(a*7), math.pi-.14-.17*math.sin(a*6+1), k)]; B(m, True).add((np.array(V), [[i*k+j, ((i+1) % n)*k+j, ((i+1) % n)*k+j+1, i*k+j+1] for i in range(n) for j in range(k-1)]), '#ff7ac0')
    for i in range(46): a = G.uniform(0, TAU); b = G.uniform(.55, 2.6); r = 33; caja_(9, 3, 3, (60+r*math.cos(b))*math.cos(a), (60+r*math.cos(b))*math.sin(a), 21+r*math.sin(b), ('#ffffff', '#ffe34a', '#58c8f0', '#8ee06a', '#a45cff')[i % 5], m, 1.2, G.uniform(0, 3))
def tablas(som):   # tres tablas de surf clavadas
    def tabla(c, dib):
        P = Polygon([(-math.sin(t*math.pi)**.7*21, -74+t*148) for t in np.linspace(0, 1, 30)]+[(math.sin(t*math.pi)**.7*21, -74+t*148) for t in np.linspace(1, 0, 30)]).buffer(1); slab(P, 0, 7, c, gloss(), 2); dib(P)
    def d1(P): [slab(P.buffer(-2).intersection(aff.rotate(sbox(-60, y, 60, y+14), 24, origin=(0, y))), 6.6, 7.8, q, gloss(), .2) for y, q in ((-46, '#ff5a78'), (-28, '#ffb42e'), (-10, '#ffe34a'), (8, '#5fd06a'))]
    def d2(P): slab(P.buffer(-2).intersection(sbox(-3.4, -80, 3.4, 80)), 6.6, 7.6, '#ffffff', gloss(), .2); pl(circle(0, 0, 17, 40), 7, 8, '#ff9a1f', gloss(), .3, 0, -14); [pl(star(0, 0, 4.6, 2, 5), 8, 8.8, '#d8281a', gloss(), .1, x, -14+y) for x, y in ((-6, -6), (6, -6), (-6, 6), (6, 6))]
    def d3(P): slab(P.buffer(-2).intersection(Polygon([(-30, 16), (-12, 6), (4, 18), (30, 4), (30, 90), (-30, 90)])), 6.6, 7.8, '#2f8fe0', gloss(), .2); slab(P.buffer(-2).intersection(Polygon([(-30, 34), (-10, 26), (8, 38), (30, 26), (30, 90), (-30, 90)])), 7.4, 8.4, '#7ad8ff', gloss(), .2); pl(e_rayo(), 7, 8, '#ffd84a', gloss(), .3, 0, -26, .9)
    grupo(lambda: tabla('#fff6e6', d1), -50, 0, 14, -.16); grupo(lambda: tabla('#38b8d8', d2), 2, -8, 17, .03); grupo(lambda: tabla('#f4f4f4', d3), 54, 0, 14, .18)
    B(arena(), True).add(tr((ball(1, 40, True)[0]*np.array([96, 24, 15]), ball(1, 40, True)[1]), 2, 70, 0), '#e6c584'); som()
def helados(som):   # carrito de helados con toldo y tres cucuruchos
    m = gloss(); caja_(124, 58, 50, 0, 0, 20, '#fff4e0', m, 6); caja_(126, 60, 14, 0, 0, 38, '#ff7ab0', m, 2); caja_(114, 50, 5, 0, 0, 68, '#d8eef8', m, 2); [cil(15, 4, x, -4, 72, q, liso()) for x, q in ((-36, '#ffc0d8'), (0, '#fff0c0'), (36, '#a8e8c0'))]; [B(liso(), True).add(tr(ball(13, 22, True), x, -4, 74), q) for x, q in ((-36, '#ff8fb8'), (0, '#ffe08a'), (36, '#7fd8a8'))]
    [(B(m, True).add(tr(tr(cyl(19, 7, 32, 1.4), 0, 0, -3.5, tilt=('X', math.pi/2)), x, 33, 19), '#3a3f4a'), B(gold(), True).add(tr(tr(cyl(8, 9, 20, 1), 0, 0, -4.5, tilt=('X', math.pi/2)), x, 33, 19), '#ffd35a')) for x in (-38, 38)]
    for x in (-54, 54): B(metal(), True).add(tube([(x, -22, 66), (x, -22, 132)], 2.6, 9), '#d8dde6')
    for i in range(10): pl(rrect(-70+i*14, -46, -56+i*14, 20, .6), 132, 136, '#ff7ab0' if i % 2 else '#ffffff', tela(), .5); pl(circle(-63+i*14, 20, 7, 20), 131, 135, '#ff7ab0' if i % 2 else '#ffffff', tela(), .4)
    def cucu(c): B(liso(), True).add(tr(lathe([(2, 0), (13, 32), (13.6, 35)], 24), 0, 0), '#e0a050'); B(liso(), True).add(tr(swirl(16, 32, 6, 1.4), 0, 0, 33), c)
    [grupo(lambda: cucu(c), x, 32, 74, 0, .8) for x, c in ((-22, '#ffffff'), (22, '#7a4a2c'))]; words('HELADOS', 0, 31.2, 1, 40, .5, '#ffffff', SANS); som()
def lena():   # hoguera de San Juan sin encender (las llamas las pone el juego)
    for i in range(13): a = i*TAU/13; B(stone()).add(tr(rock(13, .7), math.cos(a)*76, math.sin(a)*76, 7, rot=a), pick(('#8d8f9c', '#a3a5b0', '#74768a'), .08))
    cil(66, 3, 0, 0, 0, '#2a2024', soil(), 40)
    for i in range(9): a = i*TAU/9+.2; B(wood(), True).add(tube([(math.cos(a)*60, math.sin(a)*60, 8), (math.cos(a+2.8)*16, math.sin(a+2.8)*16, 58)], 8.6, 10, 7), pick(('#7a4a2a', '#8f5a34', '#5e3820'), .1)); B(glow(3), True).add(tr(ball(6, 9), math.cos(a+.3)*30, math.sin(a+.3)*30, 9), '#ff7a24')
def tumbona():
    w = wood(); [B(w, True).add(tube([(-98, s*30, 18), (94, s*30, 18)], 4, 9), '#c89058') for s in (-1, 1)]; [caja_(9, 64, 4, -44+i*13, 0, 18, '#d8a468', w, 1) for i in range(11)]; [caja_(6, 6, 18, x, s*28, 0, '#a8743f', w, 1) for x in (-80, 80) for s in (-1, 1)]
    def resp(): [caja_(9, 64, 4, -i*12, 0, 0, '#d8a468', w, 1) for i in range(5)]; pl(rrect(-52, -26, 0, 26, 8), 4, 9, '#38b8d8', tela(), 2); el(-40, 0, 12, 12, 21, 6, '#ffffff', tela())
    b = {k: len(q.V) for k, q in BS.items()}; resp(); R = np.array(Matrix.Rotation(.45, 3, 'Y')).T
    for k, q in BS.items():
        for i in range(b.get(k, 0), len(q.V)): q.V[i] = q.V[i] @ R+np.array([-46, 0, 20])
    pl(rrect(-46, -26, 92, 26, 7), 22, 28, '#38b8d8', tela(), 2); [pl(sbox(x, -26, x+9, 26), 27.4, 28.6, '#ffffff', tela(), .2) for x in (-28, 6, 40, 74)]
    cil(17, 26, 40, 66, 0, '#c89058', wood()); cil(23, 4, 40, 66, 26, '#e0b070', wood()); B(liso(), True).add(tr(lathe([(7, 0), (12, 6), (13, 14), (11, 18), (8, 18)], 26), 40, 66, 30), '#7a4a26'); cil(9.6, 1, 40, 66, 47, '#fff8ec', liso()); B(gloss(), True).add(tube([(42, 64, 44), (52, 54, 66)], 1.5, 7), '#ff5a78'); B(tela(), True).add(tr(lathe([(12, 0), (.5, 6)], 16), 33, 70, 54), '#ffd84a')
# ================================================================ cosas menudas (celda de 65)
def hoja_o(P, c, c2):
    P = P.buffer(1.6).buffer(-1.2); slab(P, 0, 2.2, c, leaf(), .8); [slab(LineString(l).buffer(.8, cap_style=1), 2, 3.1, c2, leaf(), .2) for l in (((0, 26), (0, -18)), ((0, 8), (-13, -4)), ((0, 8), (13, -4)))]
def arce(): return Polygon([(0, -27), (5, -14), (12, -20), (11, -9), (25, -12), (18, -1), (26, 6), (12, 8), (13, 16), (2, 12), (1.4, 27), (-1.4, 27), (-2, 12), (-13, 16), (-12, 8), (-26, 6), (-18, -1), (-25, -12), (-11, -9), (-12, -20), (-5, -14)])
def roble(): return Polygon([(math.copysign(1, s)*(11+4*math.sin(t*16))*math.sin(t*math.pi)**.5, -26+t*46) for s, T in ((1, np.linspace(.01, .99, 40)), (-1, np.linspace(.99, .01, 40))) for t in T]).buffer(.1).union(LineString([(0, 16), (0, 27)]).buffer(1.2))
def lanza(): return Polygon([(s*10*math.sin(t*math.pi)**1.1, -27+t*50) for s, T in ((1, np.linspace(0, 1, 30)), (-1, np.linspace(1, 0, 30))) for t in T]).buffer(.6).union(LineString([(0, 18), (0, 27)]).buffer(1))
def margarita(c, mid='#ffd23a', n=9, r=26, w=.5):
    for i in range(n): a = i*TAU/n; B(leaf(), True).add(tr(tr((ball(1, 14, True)[0]*np.array([r*.5, r*w*.42, 3.4]), ball(1, 14, True)[1]), r*.52, 0, 2), rot=a), jit(c, .05))
    B(leaf(), True).add(tr((ball(1, 18, True)[0]*np.array([r*.27, r*.27, 5]), ball(1, 18, True)[1]), 0, 0, 3), mid)
def amapola(c): [B(leaf(), True).add(tr(tr((ball(1, 18, True)[0]*np.array([15, 17, 5]), ball(1, 18, True)[1]), 11, 0, 2+i % 2), rot=i*TAU/4+.3), jit(c, .06)) for i in range(4)]; B(leaf(), True).add(tr(ball(6, 14, True), 0, 0, 7), '#2a1a2e'); [B(leaf(), True).add(tr(ball(1.4, 6), math.cos(a)*9, math.sin(a)*9, 9), '#ffd84a') for a in np.linspace(0, TAU, 9)]
def farol_cal(): inclina(lambda: calabaza(21, '#ff8a24', jack()), 0, 17, 0, -1.25)
def farol_fan(): inclina(lambda: grupo(lambda: fantasma(lambda: 0), 0, 0, 0, 0, .44), 0, 24, 0, -1.2)
def pelota(f):   # pelota de playa rodando hacia la derecha
    V, F = lathe([(26*math.sin(q), -26*math.cos(q)) for q in np.linspace(.001, math.pi-.001, 30)], 60); a = np.tile(np.arange(60)/60, 30); t = np.repeat(np.linspace(0, 1, 30), 60); C = np.array([lin('#ffffff') if q < .06 or q > .94 else lin(('#ff4a5e', '#ffffff', '#ffc42e', '#ffffff', '#2f9ae8', '#ffffff')[int(p*6) % 6]) for p, q in zip(a, t)]); g = tr((V, F), tilt=('X', .55)); B(gloss(), True).add(tr(tr(g, tilt=('Y', f*TAU/16)), 0, 0, 27), C)
def cangrejo(p):
    m = gloss(); el(0, 0, 11, 17, 12.5, 8, '#f0522e', m); [B(m, True).add(tubo([(s*11, -4+i*4.4, 9), (s*22, -7+i*6+p*(1 if i % 2 else -1)*2.4, 11), (s*28, -7+i*8+p*(1 if i % 2 else -1)*3.4, 0)], 1.7, 7, .9), '#d8401f') for s in (-1, 1) for i in range(4)]; [B(m, True).add(tubo([(s*12, 7, 10), (s*20, 14, 12), (s*17, 20, 12)], 2.6, 8), '#d8401f') for s in (-1, 1)]; [el(s*14, 23, 13, 6, 6.6, 4.4, '#ff6a3e', m) for s in (-1, 1)]; [el(s*5.4, 11, 20, 3, 3, 3, '#ffffff', m) for s in (-1, 1)]; [el(s*5.4, 12.4, 22, 1.5, 1.5, 1.5, '#1a1426', m) for s in (-1, 1)]
def caracola(): striped([(math.cos(a)*(3+a*1.5)*.9, math.sin(a)*(3+a*1.5)*.9, 11-a*.55) for a in np.linspace(0, 13, 80)], 5.6, '#ffe6c8', '#f0a878', .2, 12)
def concha(c): 
    P = [(0, 20)]+[(math.sin(a)*24*(1+.05*math.cos(a*22)), -math.cos(a)*24*(1+.05*math.cos(a*22))+4) for a in np.linspace(-1.75, 1.75, 60)]; slab(Polygon(P), 0, 6, c, liso(), 2.4); [slab(LineString([(0, 18), (math.sin(a)*21, -math.cos(a)*21+4)]).buffer(1), 5, 7.4, mix(c, '#ffffff', .55), liso(), .5) for a in np.linspace(-1.5, 1.5, 8)]
def mata(c, n=34): 
    for i in range(n): a = G.uniform(0, TAU); L = G.uniform(14, 29); q = tube([(math.cos(a)*2, math.sin(a)*2, 0), (math.cos(a)*L*.5, math.sin(a)*L*.5, 13), (math.cos(a+.2)*L, math.sin(a+.2)*L, 8)], 1.9, 5, .5); B(leaf(), True).add(q, pick(c, .1))
def farolillo(c): B(mat('papel', .8, noise=.03, trans=.4, emit=.7), True).add(tr(lathe([(7, 0), (18, 6), (24, 15), (25, 22), (23, 30), (16, 38), (7, 42)], 40), 0, 0), c); [B(mat('papel2', .8, emit=.4), True).add(tr(torus(r, .9, 40, 6), 0, 0, z), mix(c, '#7a1a10', .4)) for r, z in ((18.2, 6), (24.2, 15), (23.2, 30), (16.2, 38))]; cil(7.6, 4, 0, 0, 41, '#3a2a30', n=22)
def bandera_m(): inclina(lambda: slab(aff.scale(e_murcielago(), 1.18, 1.18, origin=(0, 0)), 0, 3, '#3b2a5e', tela(), .8), 0, 0, 2, 0)
def caramelo(c): B(gloss(), True).add(tr((ball(1, 26)[0]*np.array([13, 11, 10]), ball(1, 26)[1]), 0, 0, 10), c); [slab(Polygon([(s*11, 0), (s*27, -11), (s*24, 0), (s*27, 11)]), 6, 11, mix(c, '#ffffff', .35), gloss(), 1.4) for s in (-1, 1)]; B(gloss(), True).add(tr(tr(torus(11, 1.7, 30, 8), tilt=('Y', math.pi/2)), 0, 0, 10), '#ffffff')
def maiz(): [slab(Polygon([(-15, 20), (15, 20), (4, -20), (-4, -20)]).buffer(4).intersection(sbox(-30, a, 30, b)), 0, 9, c, gloss(), 1.4) for a, b, c in ((-30, -9, '#ffffff'), (-9, 7, '#ff9a24'), (7, 30, '#ffd83a'))]
def hueso(): [B(liso(), True).add(tr((ball(1, 14)[0]*np.array([6.4, 6.4, 4.6]), ball(1, 14)[1]), s*19, q*5, 4.6), '#f0ead8') for s in (-1, 1) for q in (-1, 1)]; B(liso(), True).add(tube([(-18, 0, 4.4), (18, 0, 4.4)], 3.6, 10), '#f0ead8')
def mariquita(): B(gloss(), True).add(tr((ball(1, 28, True)[0]*np.array([17, 15, 13]), ball(1, 28, True)[1]), -3, 0, 1), '#e8342e'); el(14, 0, 6, 7, 8, 6, '#1a1426', gloss()); slab(sbox(-19, -.8, 13, .8), 9, 14.6, '#1a1426', gloss(), .2); [B(gloss(), True).add(tr(ball(3.2, 12), x, y, z), '#1a1426') for x, y, z in ((-8, 7, 10), (-8, -7, 10), (4, 6.6, 10.6), (4, -6.6, 10.6), (-14, 4, 7), (-14, -4, 7))]
def ramita(): B(leaf(), True).add(tube([(0, 26, 1), (1, 0, 3), (0, -20, 2)], 1.2, 6), '#5a8a3a'); [B(leaf(), True).add(tr((ball(1, 12, True)[0]*np.array([9, 4.4, 2]), ball(1, 12, True)[1]), s*8, y, 3, rot=-s*.5), pick(('#6fbf4a', '#8ad45e'), .06)) for y in (14, 3, -8) for s in (-1, 1)]; B(leaf(), True).add(tr((ball(1, 12, True)[0]*np.array([4, 9, 2]), ball(1, 12, True)[1]), 0, -22, 3), '#8ad45e')
def lavanda(): [B(leaf(), True).add(tr(ball(G.uniform(2.6, 4.2), 8), x+G.normal(0, 2.4), -24+i*2.4, 3+G.uniform(0, 5)), pick(('#8a5ce8', '#a884ff', '#6a3fc4'), .08)) for x in (-10, 0, 11) for i in range(13)]; [B(leaf(), True).add(tube([(x*.3, 28, 1), (x, 6, 3)], 1, 5), '#5a8a3a') for x in (-10, 0, 11)]
def flor_c(c, c2): [B(leaf(), True).add(tr(tr((ball(1, 14, True)[0]*np.array([11, 8.6, 3.4]), ball(1, 14, True)[1]), 12, 0, 2), rot=i*TAU/5-math.pi/2), jit(c, .04)) for i in range(5)]; B(leaf(), True).add(tr(ball(4.4, 12, True), 0, 0, 4), c2); [B(leaf(), True).add(tube([(0, 0, 6), (math.cos(a)*8, math.sin(a)*8, 8)], .6, 4), c2) for a in np.linspace(0, TAU, 8)]
def estrella_m(c): slab(star(0, 0, 27, 12, 5).buffer(3).buffer(-1), 0, 7, c, liso(), 3); [B(liso(), True).add(tr(ball(1.7, 8), math.cos(a)*d, math.sin(a)*d, 7), mix(c, '#ffffff', .6)) for a in np.linspace(0, TAU, 5, endpoint=False)-math.pi/2 for d in (5, 11, 17)]
def dolar(): B(liso(), True).add(tr((ball(1, 40, True)[0]*np.array([23, 23, 7]), ball(1, 40, True)[1]), 0, 0, 0), '#efe2cc'); [pl(el2(0, -11, 2.6, 7), 6, 7.6, '#c4a884', liso(), .4, 0, 0, 1, i*TAU/5) for i in range(5)]
def guijarros(): [B(liso(), True).add(tr((ball(1, 16, True)[0]*np.array([a, b, 5]), ball(1, 16, True)[1]), x, y, 0, rot=r), c) for x, y, a, b, r, c in ((-10, -6, 13, 9, .4, '#b8b4b0'), (12, 4, 10, 8, -.5, '#d8cfc4'), (-4, 14, 8, 6, .2, '#8f94a0'))]
def alga(): [B(leaf(), True).add(tubo([(x*.3, 24, 1), (x-6, 8, 4), (x+7, -8, 4), (x, -26, 2)], 2.4, 6, 1), pick(('#3f7a4a', '#5a9a58'), .1)) for x in (-12, -3, 7, 15)]
MENUDO = [
    lambda: hoja_o(arce(), '#d8481c', '#ffb060'), lambda: hoja_o(arce(), '#f09a24', '#ffe08a'), lambda: hoja_o(roble(), '#b8621c', '#f0b060'), lambda: hoja_o(roble(), '#8a3a1a', '#d08040'), lambda: hoja_o(lanza(), '#f0c030', '#fff0a0'), lambda: hoja_o(lanza(), '#c4341c', '#ff9a6a'), lambda: caramelo('#a24be0'), lambda: caramelo('#ff8a24'), maiz, hueso, farol_cal, farol_fan, bandera_m, lambda: calabaza(22, '#e8791c'), lambda: calabaza(20, '#e9e2cf'), lambda: setita('#8a4bd0', 20),
    lambda: margarita('#ffffff'), lambda: margarita('#ff8fc4', '#ffe27a', 8, 25, .62), lambda: amapola('#ff4a3e'), lambda: margarita('#8f74ff', '#fff0a0', 6, 22, .8), lambda: margarita('#ffd83a', '#c4701a', 12, 24, .42), lambda: flor_c('#ffc4dc', '#e85a94'), lambda: flor_c('#fff4fa', '#f08ab0'), lavanda, ramita, lambda: margarita('#6ac0ff', '#fff4c0', 5, 20, .9), mariquita, *[(lambda c=c: inclina(lambda: huevo(17, c), 0, 18, 0, -1.1)) for c in (zigzag('#ff7ab0', '#ffffff', '#6fd0ff'), lunares('#8ee06a', '#ffffff', 4, 14, .4), zigzag('#ffd84a', '#ff9a3c', '#fff6d0'))], lambda: amapola('#ffb42e'), lambda: tulipan(0, 0, 4, '#ff5a94', 2.1),
    lambda: concha('#ff9ab0'), lambda: concha('#ffd0a0'), caracola, lambda: estrella_m('#ff7a3c'), lambda: estrella_m('#e8508a'), dolar, guijarros, lambda: mata(('#a8b45a', '#c8c470', '#7f9a48')), lambda: mata(('#8fae52', '#b8c060', '#e0cf88'), 24), alga, lambda: farolillo('#ff6a4a'), lambda: farolillo('#ffc83a'), lambda: farolillo('#4ac0e8'), lambda: farolillo('#8ee06a'), lambda: cangrejo(1), lambda: cangrejo(-1)] + [(lambda f=f: pelota(f)) for f in range(16)]
HOJAS = {
    'halloween': [lambda: copa_(('#5a2408', '#a8480f', '#e8821f', '#ffc64e'), 3), lambda: copa_(('#3f0f14', '#8a1f1c', '#d0442a', '#ff9a4a'), 8), lambda: pelado(5), lambda: inclina(lambda: calabaza(86, '#ee7f1e', jack()), 0, 70, 0, -1.12), lambda: inclina(corro_calabazas, 0, 34, 0, -1.02, 1.3), lambda: inclina(caldero, 0, 30, 0, -.42), tumbas, lambda: inclina(lambda: espantapajaros(lambda: 0), 0, 94, 0, -1.0, 1.12), ataud, lambda: grupo(arana, 0, 0, 0, 0, 1.05), lambda: inclina(lambda: fantasma(lambda: 0), 0, 52, 0, -.98, 1.1), lambda: inclina(lambda: fantasma(lambda: 0, True), 0, 52, 0, -.98, 1.1)],
    'primavera': [lambda: copa_(('#c04a86', '#f07ab0', '#ffa8cf', '#ffd2e6'), 3, (('#ffffff', '#ffe4f0'), .1), 6.6), lambda: copa_(('#c99aa8', '#f6dcd8', '#fff6ec', '#ffffff'), 8, (('#ff9ac4', '#ffc0d8'), .09), 6.6), lambda: copa_(('#7a4ac0', '#a574ea', '#c8a0ff', '#e8d4ff'), 5, (('#ffffff', '#f4d8ff'), .08), 6.6), nido, huevos, carretilla, lambda: grupo(regadera, 0, 0, 0, .1), molinillo, lambda: inclina(lambda: pie_molinillo(lambda: 0), 0, 86, 0, -1.0), conejo, lambda: conejo(True), madriguera],
    'verano': [lambda: palmera(3), lambda: palmera(11), lambda: palmera(24), lambda: playa(poke_s, lambda: toalla('#ffd84a', '#3fa8e0', (e_rayo(), '#ffb400', .66)), chismes1), lambda: playa(escudo_s, lambda: toalla('#d8283a', '#f4f4f4', (star(0, 0, 24, 10, 5), '#2456c4', .8)), chismes2), lambda: grupo(castillo, 0, 6, 0, 0, 1.0), lambda: grupo(pato, -4, 0, 0, 0, 1.05), lambda: grupo(rosco, 0, 0, 0, 0, 1.12), lambda: inclina(lambda: tablas(lambda: 0), 0, 24, 0, .22, 1.12), lambda: inclina(lambda: helados(lambda: 0), 0, 52, 0, -.8, 1.02), lambda: grupo(lena, 0, 0, 0, 0, 1.1), lambda: grupo(tumbona, 0, -14, 0, 0, 1.05)]}
if __name__ == '__main__':
    a = sys.argv[1:]; k = float(a[2]) if len(a) > 2 else .6; s = int(a[3]) if len(a) > 3 else 6; una = int(a[4]) if len(a) > 4 else None; mundo(1100, lambda X, Y: X*0, 1100); start(sun=3.3, elev=50, az=-135, warm=(1, .94, .86), sky=(.62, .72, 1), skyk=1., soft=2.6)
    L, C, n = (MENUDO, 65, 16) if a[1] == 'menudo' else (HOJAS[a[1]], 260, 4)
    for i, f in enumerate(L):
        if una is None or una == i: seed(900+i); G = np.random.default_rng(900+i); grupo(f, (i % n+.5)*C, (i//n+.5)*C, 0)
    if una is None: shoot(a[0], 0, 0, C*n, C*math.ceil(len(L)/n), k, s, alpha=True)
    else: shoot(a[0], una % n*C, una//n*C, una % n*C+C, una//n*C+C, k, s, alpha=True)
