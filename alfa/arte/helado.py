"""Los cinco reinos del modo «Derretir el Reino Helado» (2400×1720, js/130-deshielo.js). De cada uno salen tres fotos: el hielo intacto (hielo-N: el juego recorta
los bloques que siguen en pie con la misma geometría, arte/datos-helado/N.json), el suelo que aparece debajo (suelo-N) y el castillo del jefe (castillo-N). Diseño propio.
python helado.py salida.png hielo|suelo|castillo N [escala] [muestras] [x0,y0,x1,y1]"""
from mapa import *
import json
W, H = 2400, 1720; QUE, N = sys.argv[2], int(sys.argv[3]); D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datos-helado', f'{N}.json')))
CX, CY = D['cas']['x'], D['cas']['y']; IX, IY = D['ini']['x'], D['ini']['y']
def pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
def el(x, y, z, a, b, c, col, m=None, rot=0, n=18): B(m or gloss(), True).add(tr((ball(1, n)[0]*np.array([a, b, c]), ball(1, n)[1]), x, y, z, rot=rot), col)
def aguja(L, r, n=6, p=.3): return lathe([(r*.7, 0), (r, L*p*.6), (r*.86, L*p), (.4, L)], n)
# ---------------------------------------------------------------- el hielo
# r: colores de lo fino a lo gordo · f: fondo de las juntas · v: velo de encima (escarcha, azúcar, chispas) · mat: cómo brilla
HIE = [dict(r=['#b4dcf2', '#6fb2e0', '#2463ae'], f='#1d5a94', v='#f4fbff', nv=.6, ve='#ffffff', vk=.55, k=dict(rough=.16, noise=.24, nscale=1.7, bump=.18, bscale=7, coat=.55, ao=.45)),
       dict(r=['#f6bcd6', '#e678b2', '#98266f'], f='#7a1c58', v='#fff2f8', nv=.85, ve='#ffe6f2', vk=.4, k=dict(rough=.36, noise=.18, nscale=2, bump=.4, bscale=36, coat=.4, ao=.45)),
       dict(r=['#5c5066', '#352a3c', '#1a121e'], f='', v='#8a7078', nv=0, ve='#ff7a2a', vk=.5, k=dict(rough=.34, noise=.3, nscale=1.6, bump=.14, bscale=6, coat=.25, ao=.3)),
       dict(r=['#b494ee', '#7444cc', '#331070'], f='#2a0c5c', v='#e6d4ff', nv=0, ve='#e0c4ff', vk=.5, k=dict(rough=.16, noise=.3, nscale=1.8, bump=.14, bscale=6, coat=.6, ao=.45)),
       dict(r=['#c8eef8', '#7cccde', '#1c7ea6'], f='#12607e', v='#ffffff', nv=.95, ve='#ffffff', vk=.7, k=dict(rough=.1, noise=.24, nscale=1.5, bump=.24, bscale=6, coat=.7, ao=.45))]
def mhielo():   # material de los bloques: el color del bloque con vetas quebradas por dentro (dos redes de celdas a distinta escala) y un velo más claro donde el ruido sube
    nom = 'hielo%d' % N
    if nom in MATS: return MATS[nom]
    K = HIE[N]; m = mat(nom, **K['k']); n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']; col = b.inputs['Base Color'].links[0].from_socket; geo = n.new('ShaderNodeNewGeometry')
    ru = n.new('ShaderNodeTexNoise'); ru.inputs['Scale'].default_value = 5; ru.inputs['Detail'].default_value = 3; L.new(geo.outputs['Position'], ru.inputs['Vector']); av = n.new('ShaderNodeVectorMath'); av.operation = 'MULTIPLY_ADD'; av.inputs[1].default_value = (.16, .16, .16); L.new(ru.outputs['Color'], av.inputs[0]); L.new(geo.outputs['Position'], av.inputs[2])
    for esc, an, f in ((3.6, .022, 1), (8.5, .03, .55)):
        v = n.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = esc; L.new(av.outputs[0], v.inputs['Vector']); r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = 0; r.inputs[2].default_value = an; r.inputs[3].default_value = K['vk']*f; r.inputs[4].default_value = 0; L.new(v.outputs['Distance'], r.inputs[0])
        q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; u = n.new('ShaderNodeMapRange'); u.inputs[1].default_value = .42; u.inputs[2].default_value = .62; L.new(ru.outputs['Fac'], u.inputs[0]); L.new(r.outputs[0], q.inputs[0]); L.new(u.outputs[0], q.inputs[1])
        mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(q.outputs[0], mx.inputs['Factor']); L.new(col, mx.inputs[6]); mx.inputs[7].default_value = (*lin(K['ve']), 1); col = mx.outputs[2]
    L.new(col, b.inputs['Base Color']); b.inputs['Emission Strength'].default_value = .12 if N != 2 else 0; L.new(col, b.inputs['Emission Color']) if N != 2 else None
    return m
def bloque(p, rk, sp, i, K):   # un bloque tallado: canto ancho, corona en facetas desiguales y una cara de arriba partida en dos o tres planos
    R = random.Random(9100+N*7919+i); P_ = Polygon(p).buffer(-.9, join_style=2)
    if P_.is_empty or P_.geom_type != 'Polygon': return
    A = np.array(shapely.geometry.polygon.orient(P_.simplify(1.2), 1).exterior.coords[:-1]); n = len(A); c = np.array(P_.centroid.coords[0]); rin = min(P_.exterior.distance(P_.centroid), 26); h = 13+rk*20+R.uniform(-3, 4)
    ti, tj = R.uniform(-.17, .17), R.uniform(-.17, .17); cor = max(.34, 1-(5.5+R.uniform(0, 3))/max(rin, 7)); ce = c+np.array([R.uniform(-.24, .24), R.uniform(-.24, .24)])*rin
    r1 = c+(A-c)*(1-1.6/max(rin, 7)); r2 = np.array([c+(q-c)*cor*R.uniform(.9, 1.05) for q in A]); z = lambda Q, b: b+(Q[:, 0]-c[0])*ti+(Q[:, 1]-c[1])*tj
    V = np.concatenate([np.c_[A, np.full(n, -9.)], np.c_[A, np.full(n, h-7)], np.c_[r1, np.full(n, h-4.6)], np.c_[r2, z(r2, h)], [[*ce, h+R.uniform(.6, 3.4)]]])
    F = [[k*n+a, k*n+(a+1) % n, (k+1)*n+(a+1) % n, (k+1)*n+a] for k in range(3) for a in range(n)]+[[3*n+a, 3*n+(a+1) % n, 4*n] for a in range(n)]
    t = rk; r = [lin(q) for q in K['r']]; col = r[0]*(1-t*2)+r[1]*t*2 if t < .5 else r[1]*(2-t*2)+r[2]*(t*2-1); col = col*R.uniform(.88, 1.12)
    cc = np.tile(col, (len(V), 1)); cc[:n] *= .5; cc[n:2*n] *= .74; cc[2*n:3*n] = cc[2*n:3*n]*.5+lin(K['v'])*.5*(.5 if N in (2, 3) else 1); cc[4*n] = col*R.uniform(1.02, 1.2)
    B(mhielo()).add((V, F), cc)
    if R.random() < K['nv']:   # escarcha o azúcar que se ha quedado en una esquina de lo alto: montoncitos aplastados
        a = R.uniform(0, TAU); q = c+np.array([math.cos(a), math.sin(a)])*rin*R.uniform(.3, .6)
        for _ in range(R.randint(3, 7)): u = q+np.array([R.gauss(0, 1), R.gauss(0, 1)])*rin*.13; s_ = R.uniform(.05, .13)*rin+.7; el(*u, h+(u[0]-c[0])*ti+(u[1]-c[1])*tj+.3, s_*1.25, s_, s_*.42, K['v'], mat('velo%d' % N, .9, noise=.05, bump=.5, bscale=40, ao=.2), R.uniform(0, 3), 12)
    if N == 1 and R.random() < .5: [el(c[0]+R.uniform(-.6, .6)*rin, c[1]+R.uniform(-.6, .6)*rin, h+2, 1.5, 1.5, 1.5, R.choice(['#ffffff', '#ffd1e6', '#fff0b0']), n=7) for _ in range(R.randint(2, 6))]
    if sp == 1:   # núcleo explosivo: una esfera encendida medio enterrada, con esquirlas alrededor
        b = ['#ff7a3c', '#5ee6b0', '#ffd43c', '#4ade80', '#ff8a2a'][N]; q = max(7, rin*.55); el(*c, h, q, q, q*.8, b, glow(4), n=22); B(gloss(), True).add(tr(torus(q*1.12, 1.8, 26, 7), *c, h+1.6), '#2a2430'); [B(glow(3), True).add(tube(cur([(*pol(*c, a+R.uniform(-.25, .25), q*u), h+1.8+(u < 1.2)*.6) for u in (1.05, 1.4, 1.7, 2.1)]), 1, 6, .25), b) for a in np.linspace(0, TAU, 8)[:-1]]
    if sp == 2:   # veta de oro: un filón que cruza el bloque y pepitas gordas agarradas a él
        a = R.uniform(0, TAU); u = np.array([math.cos(a), math.sin(a)]); w = np.array([-u[1], u[0]]); q = [c+u*s_*rin*.92+w*R.uniform(-.22, .22)*rin for s_ in (-1, -.5, 0, .5, 1)]; B(gold(), True).add(tube(cur([(*v, h+.2) for v in q]), 2.6, 8), '#e8a41c')
        for v in q: [B(gold()).add(tr(rock(R.uniform(2.6, 5.4)*min(1.2, rin/16), .85, .3), *(v*.94+c*.06+np.array([R.gauss(0, 2.4), R.gauss(0, 2.4)])), h+1.4), R.choice(['#ffd05a', '#ffbe2e', '#ffe08a'])) for _ in range(3)]
def hielo():
    K = HIE[N]; slab(sbox(-20, -20, W+20, H+20), -14, -9, K['f'] or '#ffffff', lava('juntas', 2.2, .9, crust='#240804', mid='#a82a08', core='#ffb04a') if N == 2 else mat('junta', .6, noise=.3, ao=.2, emit=.35), 0)
    for i, (rk, sp, q) in enumerate(D['c']): bloque(np.array(q).reshape(-1, 2), rk, 0 if sp == 9 else sp, i, K)
# ---------------------------------------------------------------- los suelos de debajo
CASR = sbox(CX-190, CY-135, CX+190, CY+135); TODO = sbox(-10, -10, W+10, H+10); HX = lambda n, sd: np.random.default_rng(sd)
def charcos(n, m, tipo, orilla, r=(26, 62), sd=5, lago_=(178, 26)):   # lago donde estaba el castillo y charcos repartidos; devuelve la región de agua
    L_ = [irreg(Point(CX, CY).buffer(lago_[0]), -lago_[1], 16, 9+N, 40, 12)]; L_ += [irreg(Point(x, y).buffer(RNG.uniform(*r)), -10, 10, 30+i, 18, 5) for i, (x, y) in enumerate(dispersa(TODO.buffer(-90).difference(Point(CX, CY).buffer(330)).difference(Point(IX, IY).buffer(170)), n, 260, sd))]
    [lago(q, m, tipo, orilla=orilla, corte=0, prof=22, s=(5, 11)) for q in L_]; return unary_union(L_)
def pasos(A, B_, cols, sd, w=26, m=None):   # sendero de losas sueltas entre dos puntos, un poco torcido
    q = random.Random(sd); n = max(3, int(math.hypot(B_[0]-A[0], B_[1]-A[1])/46)); L = suave(LineString([(A[0]+(B_[0]-A[0])*i/n+q.gauss(0, 26)*(0 < i < n), A[1]+(B_[1]-A[1])*i/n+q.gauss(0, 26)*(0 < i < n)) for i in range(n+1)]))
    for i in range(int(L.length/50)):
        p = L.interpolate(i*50); s = q.choice((-1, 1))*9; a = q.uniform(0, 6); B(m or stone()).add(tr(prism(irreg(Point(0, 0).buffer(w*q.uniform(.5, .66)), -3, 3, i+sd, 14, 3).simplify(.7), -4, 7, 2.2), p.x+q.gauss(0, 4), p.y+s, gz(p.x, p.y), rot=a), pick(cols))
    return L
def prado():
    PIED = ['#a9a294', '#918a7c', '#c0baac', '#7f796c']; ag = charcos(13, water('charco', '#1c6a94', '#6cc4de', '#eafaff', scale=2.2), 'agua', PIED); seco = TODO.difference(ag.buffer(6)); L_ = pasos((IX, IY), (CX, CY+205), ['#c8bfa8', '#b4aa92', '#d8d0ba'], 4); cam = L_.buffer(9); shapely.prepare(L_)
    def tierra(X, Y): return np.clip((27+10*wob(X, Y, .05, 7)-shapely.distance(L_, shapely.points(X, Y)))/11, 0, 1)
    def cs(X, Y, Z): h = ramp(.5+.5*wob(X, Y, .006, 3)+NR.normal(0, .08, np.shape(X)), [(0, '#38702f'), (.5, '#4c8a3a'), (1, '#6aa84a')]); k = tierra(X, Y)[..., None]; return h*(1-k)+ramp(.5+.4*wob(X, Y, .03, 9)+NR.normal(0, .12, np.shape(X)), [(0, '#54402a'), (.5, '#6e5638'), (1, '#8a6f4c')])*k
    suelo(cs, 4); 
    bor = irreg(L_.buffer(24), -7, 7, 77, 16, 4); briznas(seco.difference(bor), .11, ('#3c7a32', '#6fae4a', '#2a5f28'), (6, 13)); briznas(bor.difference(L_.buffer(8)), .035, ('#3c7a32', '#7fb653', '#2a5f28'), (5, 10)); n = 12000; X, Y = NR.uniform(0, W, n), NR.uniform(0, H, n); o = shapely.contains_xy(seco.difference(bor), X, Y) & (wob(X, Y, .011, 5) > .15); matas(X[o], Y[o], NR.uniform(5, 11, o.sum()), HOJ_ := ['#2f7a34', '#4fa045', '#8fce5c'], ['#fef08a', '#fbcfe8', '#ffffff', '#c4b5fd'], k=5, kp=6, alto=1.2)
    for x, y in dispersa(seco.buffer(-30).difference(cam), 74, 120, 6): k = RNG.random(); (rocas([(x, y, RNG.uniform(8, 22))], PIED) if k < .5 else bush(x, y, RNG.uniform(16, 30), -4, cols=('#1f5a2a', '#2f7a34', '#5fae48', '#b8e878'), leafs=4.6, flowers=(['#fff', '#ffd84a', '#ff9ac8'], .06)) if k < .85 else [(B(stone(), True).add(tr(cyl(r*.36, r*.9, 12, 1), x+a, y+b, 0), '#f4e6c8'), B(gloss(), True).add(tr(ball(r, 18, True), x+a, y+b, r*.8), '#e0483f'), [el(x+a+math.cos(q)*r*.55, y+b+math.sin(q)*r*.55, r*1.52, r*.17, r*.17, r*.12, '#fff6ea', n=8) for q in range(5)]) for a, b, r in ((0, 0, 13), (20, 9, 8), (-13, 15, 7))])
    [flores(x, y, 34, 46, ['#fef08a', '#fbcfe8', '#ffffff', '#c4b5fd'], libre=seco) for x, y in dispersa(seco.buffer(-40), 40, 190, 8)]
def dulce():
    COLS = ['#f472b6', '#fde047', '#60a5fa', '#4ade80', '#ffffff', '#fb923c']; ag = charcos(10, water('sirope', '#8c0f34', '#f0587e', '#ffd8e4', scale=1.5, wave=.2), 'agua', ['#f8c0d8', '#fff0f6', '#f490b8'], sd=8); choc = lambda: mat('choco', .34, noise=.14, nscale=2, bump=.1, bscale=14, coat=.35, ao=.6)
    slab(TODO.difference(ag), -14, -6, '#5a2e16', choc(), 0); shapely.prepare(ag); fu = ag.buffer(4); shapely.prepare(fu)
    # glaseado que rebosa de cada charco y cae sobre las onzas: anillo de goterones con el canto redondo
    gl = mat('glasa', .22, noise=.05, nscale=3, coat=.9, ao=.5, trans=.15)
    for n_, u in enumerate(polys(ag)):
        cx_, cy_ = u.centroid.x, u.centroid.y; R_ = math.sqrt(u.area/math.pi); a_ = np.arange(140)*TAU/140; bo = [u.exterior.interpolate(k/140, normalized=True) for k in range(140)]; V, Fq = [], []; m_ = 12
        for k, p_ in enumerate(bo):
            dx, dy = p_.x-cx_, p_.y-cy_; l = math.hypot(dx, dy) or 1; q_ = math.atan2(dy, dx); s_ = q_+.22*math.sin(q_*3+n_); g_ = 12+R_*.05+7*max(0, math.sin(s_*6+n_))**1.6*(1+.5*math.sin(q_*2+n_*3))+2.5*math.sin(q_*4+n_*2)
            for j_ in range(m_): e = j_/(m_-1); d_ = -9+(g_+13)*e; V.append((p_.x+dx/l*d_, p_.y+dy/l*d_, -8+17*math.sin(math.pi*min(1, e*1.02))**.55))
        for k in range(140): Fq += [[k*m_+j_, k*m_+j_+1, ((k+1) % 140)*m_+j_+1, ((k+1) % 140)*m_+j_] for j_ in range(m_-1)]
        B(gl, True).add((np.array(V), np.array(Fq)), ['#f9a8c8', '#fff0f4', '#ffd0a0'][n_ % 3])
    for j in range(H//80+1):
        for i in range(W//80+1):
            q = sbox(i*80+2, j*80+2, i*80+78, j*80+78).difference(fu); zo = float(wob(np.array([i*80.]), np.array([j*80.]), .0021, 4)[0])+RNG.gauss(0, .11); c = pick(['#d9b48a', '#e6c8a0', '#cfa678'] if zo > .36 else ['#a8764a', '#b4845a'] if zo > .24 else ['#b8606c', '#c8707a', '#a85460'] if zo < -.38 else ['#8c4a48', '#96524c'] if zo < -.27 else ['#6a3a1c', '#5c3016', '#74441f', '#7d4a24'], .05); mo = RNG.random() < .035
            for g in polys(q):
                if g.area < 5700: slab(g, -10, 0, c, choc(), 0); continue   # onza mordida por un charco: cóncava, hay que triangularla
                B(choc()).add(prism(g, -10, 0, 5), c)
                if mo: slab(irreg(Point(i*80+40, j*80+40).buffer(24), -7, 7, i+j*50, 9, 3).simplify(1), 0, 1.6, c*.62, choc(), 0); [B(choc(), True).add(tr(rock(RNG.uniform(3, 7), .7), i*80+40+RNG.gauss(0, 16), j*80+40+RNG.gauss(0, 16), 2), c*1.1) for _ in range(9)]; continue   # onza rota, con las migas dentro
                B(choc()).add(prism(sbox(i*80+16, j*80+16, i*80+64, j*80+64), -1, 3.4, 3), c*1.12)
    n = 5200; X, Y = NR.uniform(0, W, n), NR.uniform(0, H, n)
    for x, y in zip(X, Y): (shapely.contains_xy(fu, x, y) or wob(np.array([x]), np.array([y]), .008, 2)[0] < -.2) or B(gloss(), True).add(tr(tube([(-3.4, 0, 0), (3.4, 0, 0)], 1.25, 6), x, y, 4, rot=RNG.uniform(0, 3)), RNG.choice(COLS))
    lib = TODO.buffer(-50).difference(fu.buffer(26))
    for i, (x, y) in enumerate(dispersa(lib, 150, 96, 3)):
        k = i % 6; c = RNG.choice(COLS[:4]+COLS[5:]); a = RNG.uniform(0, TAU)
        if k == 0: B(gloss(), True).add(tr(tube([(0, 0, 3), (58, 0, 3)], 2.6, 9), x, y, 3, rot=a), '#fff6ee'); grupo(lambda: (B(gloss(), True).add(tr(cyl(19, 9, 34, 3), 0, 0), c), B(gloss(), True).add(tube([(math.cos(q*.42)*q*.62, math.sin(q*.42)*q*.62, 9.4) for q in range(3, 27)], 1.7, 7), '#ffffff')), x, y, 3)   # piruleta
        elif k == 1: grupo(lambda: (el(0, 0, 8, 12, 9, 8, c), [B(cloth(), True).add(prism([(s*11, -2), (s*24, -9), (s*22, 0), (s*24, 9), (s*11, 2)], 5, 8, 1), mix(c, '#ffffff', .35)) for s in (-1, 1)], [B(gloss(), True).add(tr(torus(9.2, 1.1, 24, 6), q, 0, 8, tilt=('Y', 1.57), s=(1-abs(q)*.03)), '#ffffff') for q in (-5, 0, 5)]), x, y, 3, a)   # caramelo envuelto
        elif k == 2: B(mat('goma', .3, noise=.06, coat=.3, ao=.4, trans=.3), True).add(tr(lathe([(15, 0), (15, 4), (12, 14), (8, 19), (3, 21)], 26), x, y, 3), c); [el(*pol(x, y, RNG.uniform(0, 6), RNG.uniform(3, 14)), RNG.uniform(10, 19), .9, .9, .9, '#fff', n=6) for _ in range(22)]   # gominola azucarada
        elif k == 3: grupo(lambda: [B(gloss(), True).add(g_, q_) for g_, q_ in striped([(math.cos(q)*14-14, math.sin(q)*14-24, 6) for q in np.linspace(3.1, 0, 12)]+[(0, q, 6) for q in range(-18, 36, 6)], 4.6, '#ffffff', '#e23b4e')] if 0 else (B(gloss(), True).add(tube([(math.cos(q)*13-13, -math.sin(q)*13-20, 6) for q in np.linspace(3.1, 0, 12)]+[(0, q, 6) for q in range(-14, 36, 6)], 4.8, 10), '#ffffff'), [B(gloss(), True).add(tr(torus(4.7, 1.3, 16, 6), 0, q, 6, tilt=('X', 1.57), rot=.25), '#e23b4e') for q in range(-16, 36, 7)], [B(gloss(), True).add(tr(torus(4.7, 1.3, 16, 6), math.cos(q)*13-13, -math.sin(q)*13-20, 6, tilt=('X', 1.57), rot=-q), '#e23b4e') for q in (.5, 1.1, 1.7, 2.3, 2.9)]), x, y, 3, a)   # bastón
        elif k == 4: [(B(cloth(), True).add(tr(cyl(9, 11, 22, 3), x+u, y+v, 3), pick(['#ffffff', '#ffd6e6', '#fff4d0'], .02))) for u, v in ((0, 0), (17, 7), (4, 18))]   # nubes de azúcar
        else: B(mat('galleta', .85, noise=.16, bump=.4, bscale=26), True).add(tr(cyl(21, 7, 30, 3), x, y, 3), '#d09a5a'); [el(x+RNG.gauss(0, 8), y+RNG.gauss(0, 8), 10, 2.7, 2.7, 2, '#3a1c0c', n=8) for _ in range(9)]   # galleta con pepitas
def brasas():
    PB = ['#8a5038', '#7a4430', '#9a5e42', '#6c3a2a']; PO = ['#3a302e', '#2c2422', '#4a3e3a', '#221a1a']; mz = lava('lavas', 1.5, 1.1, mid='#c4360c'); ag = charcos(12, mz, 'lava', PO, r=(30, 74), sd=6); slab(TODO.difference(ag), -20, -9, '#ffffff', lava('grietas', .55, .8, crust='#1c0a06', mid='#6a1a06', core='#ffa040'), 0); fu = ag.buffer(8); shapely.prepare(fu)
    cobbles(TODO.difference(fu), 74, -1, 9, PB, gap=5, b=3.4, uneven=3)
    for x, y in dispersa(TODO.buffer(-30).difference(fu.buffer(18)), 130, 92, 4):
        k = RNG.random()
        if k < .5: [B(stone()).add(tr(aguja(RNG.uniform(16, 40), RNG.uniform(6, 13), 6, .5), x+RNG.gauss(0, 11), y+RNG.gauss(0, 11), -4, tilt=('X', RNG.uniform(-.3, .3)), rot=RNG.uniform(0, 6)), pick(PO)) for _ in range(5)]
        elif k < .8: rocas([(x+RNG.gauss(0, 12), y+RNG.gauss(0, 12), RNG.uniform(7, 19)) for _ in range(3)], PO)
        else: B(stone(), True).add(tr(lathe([(26, -4), (17, 9), (12, 15), (9, 15), (7, 9)], 18), x, y, 0), '#3a2c28'); B(glow(5), True).add(tr(cyl(8, 2, 18, .4), x, y, 8), '#ff8a2a')   # respiradero
    [el(RNG.uniform(0, W), RNG.uniform(0, H), RNG.uniform(0, 4), 1.5, 1.5, 1.5, RNG.choice(['#ff9a3a', '#ffd86a']), glow(5), n=6) for _ in range(900)]
def sombras():
    PN = ['#3a3550', '#2c293e', '#474062', '#332d4a', '#3d3a4e', '#28243a']; ag = charcos(9, water('nocturna', '#1a0540', '#6a3ad0', '#d8c4ff', scale=1.9), 'agua', ['#34363f', '#2a2c36', '#3e404c', '#24252e'], sd=9); fu = ag.buffer(8); shapely.prepare(fu); slab(TODO.difference(ag), -20, -8, '#0c0716', soil(), 0); Z = 9
    # plazoletas con un sello grabado: disco de losas en cuña, aro de latón oscuro y trazos de luz violeta hundidos en la piedra
    SE = [p for p in dispersa(TODO.buffer(-150).difference(fu.buffer(125)).difference(Point(IX, IY).buffer(160)), 6, 520, 3)]; plz = unary_union([Point(p).buffer(112) for p in SE]) if SE else Point(-999, -999).buffer(1)
    slab(TODO.difference(ag), -8, 3.4, '#2a2148', soil(), 0); cobbles(TODO.difference(fu).difference(plz.buffer(3)), 88, 0, Z, PN, gap=5, b=3); lib = TODO.buffer(-40).difference(fu.buffer(22)).difference(plz.buffer(26)); luz = glow(1.5)
    def aro(x, y, r0, r1, z0, z1, col, m, b=1): B(m).add(tr(prism(Point(0, 0).buffer(r1, 40).difference(Point(0, 0).buffer(r0, 40)), z0, z1, b), x, y), col)
    for s, (x, y) in enumerate(SE):
        a0 = s*1.1; aro(x, y, 103, 112, -6, Z+3, '#5a5270', stone(), 2); B(stone()).add(tr(prism(Point(0, 0).buffer(103, 40), -6, Z-3.6, 0), x, y), '#141020')
        for r0, r1, n, o in ((66, 101, 14, 0), (34, 63, 9, .3)):
            for k in range(n):
                q0, q1 = a0+o+k*TAU/n+.03, a0+o+(k+1)*TAU/n-.03; L_ = [pol(0, 0, q, r1) for q in np.linspace(q0, q1, 7)]+[pol(0, 0, q, r0) for q in np.linspace(q1, q0, 7)]; B(stone()).add(tr(prism(Polygon(L_), -4, Z+RNG.uniform(-.6, .8), 1.6), x, y), pick(PN))
        aro(x, y, 63.4, 65.6, -4, Z-1.5, '#b48cff', luz, .3); B(stone()).add(tr(prism(Point(0, 0).buffer(31, 30), -4, Z+1, 2), x, y), '#4a4266'); aro(x, y, 24, 26, Z, Z+1.6, '#b48cff', luz, .3)
        for k in range(3): B(luz, True).add(tube([(*pol(x, y, a0+k*TAU/3+q, r), Z+1.6) for q, r in ((0, 23), (.35, 13), (1.1, 8), (2.09, 23))], 1.1, 6), '#c8a8ff')
        for k in range(7):   # cirios alrededor, alguno caído
            q = a0+k*TAU/7+.2; u, v = pol(x, y, q, 107); h = RNG.uniform(9, 20); B(cloth(), True).add(tr(cyl(4.2, h, 14, 1.2), u, v, Z+2), '#e6dcc8'); el(u, v, Z+h+5, 1.9, 1.9, 4, '#8affc0', glow(2.2), n=8); el(u, v, Z+3, 7, 6.4, 1.6, '#d8ccb4', cloth())
    CA = mat('seta', .6, noise=.3, nscale=3, coat=.12, ao=.6, emit=.16, trans=.3)
    def seta(x, y, r, c, c2):
        h = r*RNG.uniform(.9, 1.5); dx, dy = RNG.uniform(-.3, .3)*r, RNG.uniform(-.3, .3)*r; B(cloth(), True).add(tube([(x, y, Z-1), (x+dx*.6, y+dy*.6, Z+h*.6), (x+dx, y+dy, Z+h)], r*.26, 10), '#c8d8d0')
        B(CA, True).add(tr(lathe([(r*.3, -r*.1), (r*.96, -r*.06), (r*1.04, r*.05), (r*.96, r*.2), (r*.7, r*.36), (r*.34, r*.46), (.3, r*.5)], 30), x+dx, y+dy, Z+h), c)
        B(glow(1.2), True).add(tr(torus(r*1.02, r*.05, 30, 6), x+dx, y+dy, Z+h+r*.02), c2)   # el borde del sombrero se enciende
        for k in range(6 if r > 8 else 4): q, d = k*TAU/(6 if r > 8 else 4)+RNG.uniform(-.4, .4), r*RNG.uniform(.42, .72); s = r*RNG.uniform(.1, .2); el(x+dx+math.cos(q)*d, y+dy+math.sin(q)*d, Z+h+r*(.47-.36*(d/r)**2), s, s*.8, r*.05, c2, cloth(), rot=q, n=10)
        el(x+dx, y+dy, Z+h+r*.47, r*.22, r*.2, r*.05, c2, cloth(), n=10)
    for i, (x, y) in enumerate(dispersa(lib, 150, 96, 5)):
        k = i % 7; a = RNG.uniform(0, TAU)
        if k in (0, 1):   # corro de setas de luz sobre un cojín de musgo
            c, c2 = [('#1f9a6a', '#a8ffd8'), ('#2a7ab8', '#b8f0ff'), ('#8a3ab8', '#f0c8ff')][i % 3]; matas(x+NR.uniform(-30, 34, 26), y+NR.uniform(-30, 32, 26), 13, ['#1f4a44', '#2a6a58', '#3a3a6a'], k=6)
            for u, v, r in ((0, 0, 19), (25, 11, 12), (-15, 22, 10), (12, -23, 9), (-23, -10, 7), (30, -9, 5)): seta(x+u, y+v, r, c, c2)
        elif k in (2, 3): [B(mat('amatista', .12, noise=.2, coat=.8, ao=.4)).add(tr(aguja(RNG.uniform(24, 56), RNG.uniform(6, 11)), x+RNG.gauss(0, 10), y+RNG.gauss(0, 10), Z-4, rot=RNG.uniform(0, 6), tilt=('X', RNG.uniform(.1, .7))), pick(['#8a5ae0', '#b494f4', '#5a2cb0'])) for _ in range(9)]
        elif k == 4:   # raíz seca que se abre paso entre las losas
            for s in range(3):
                q = a+s*2.1; P_ = [(x, y, Z+2)]
                for n in range(5): q += RNG.uniform(-.6, .6); u, v, _ = P_[-1]; P_.append((*pol(u, v, q, 14), Z+3-n*.9))
                B(wood(), True).add(tube(P_, 4.6, 8, 1), '#4a3a56')
        elif k == 5:   # huesos y un caldero volcado: por aquí ha pasado alguien
            for s in range(4): u, v = x+RNG.gauss(0, 15), y+RNG.gauss(0, 15); q = RNG.uniform(0, 6); L = RNG.uniform(8, 14); B(cloth(), True).add(tube([(u-math.cos(q)*L, v-math.sin(q)*L, Z+2.4), (u+math.cos(q)*L, v+math.sin(q)*L, Z+2.4)], 1.9, 8), '#e4dcd0'); [el(u+e*math.cos(q)*L+f*math.sin(q)*2, v+e*math.sin(q)*L-f*math.cos(q)*2, Z+2.8, 2.7, 2.7, 2.3, '#efe8dc', cloth(), n=9) for e in (-1, 1) for f in (-1, 1)]
        else: rocas([(x+RNG.gauss(0, 14), y+RNG.gauss(0, 14), RNG.uniform(9, 19)) for _ in range(3)], ['#4a4660', '#383450', '#5a5674']); matas(x+NR.uniform(-26, 26, 14), y+NR.uniform(-26, 26, 14), 10, ['#2a5a4a', '#3a7a5a', '#4a3a7a'], k=7)
def deshielo():
    PT = ['#8494a8', '#6c7c90', '#9caabc', '#596a80']; ag = charcos(12, water('deshielo', '#0c5f7c', '#7ad8e4', '#ffffff', scale=2.1), 'agua', ['#dcecf4', '#b8d0de', '#98b0c0'], sd=11); fu = ag.buffer(6); shapely.prepare(fu); cam = pasos((IX, IY), (CX, CY+205), ['#8c9cb0', '#a2b0c2', '#78889c'], 9, 34).buffer(30)
    nv = lambda X, Y: np.clip(.5+.9*fnoise(X, Y, .0052, 6), 0, 1); PI = []   # huellas: x, y, giro, largo, ancho
    for (x0, y0), a0, giro, n_, tipo in (((180, 330), .5, .012, 42, 0), ((1390, 250), .25, -.016, 40, 0), ((2140, 560), 1.9, .01, 44, 1), ((900, 1120), 1.2, .02, 40, 1), ((1330, 1180), .7, -.012, 38, 0), ((250, 1180), .9, .016, 40, 2), ((1700, 200), .1, .014, 46, 2), ((2060, 1480), 3.4, .01, 40, 0), ((560, 1290), 1.8, -.02, 36, 1), ((1960, 700), 2.4, .015, 44, 2)):   # 0 botas, 1 zorro (patas en hilera), 2 ave
        x, y, a_ = x0, y0, a0
        for i in range(n_):
            a_ += giro+.05*math.sin(i*.4); q = (15, 10, 8)[tipo]; x += math.cos(a_)*q; y += math.sin(a_)*q; s_ = 1 if i % 2 else -1; d_ = (5.5, 2, 3)[tipo]; X_, Y_ = x-math.sin(a_)*d_*s_, y+math.cos(a_)*d_*s_
            if float(nv(np.array([X_]), np.array([Y_]))[0]) < .73 or shapely.contains_xy(fu.buffer(10), X_, Y_): continue
            PI += [[(X_, Y_, a_, 6.6, 3.5)], [(X_, Y_, a_, 3, 2.6)], [(X_+math.cos(a_+e)*2.6, Y_+math.sin(a_+e)*2.6, a_+e, 3.2, .95) for e in (-.6, 0, .6)]][tipo]
    from scipy.spatial import cKDTree
    KT = cKDTree(np.array([q[:2] for q in PI])); PA = np.array(PI)
    def pisada(X, Y):   # 1 dentro de la huella, negativo en el reborde que levanta la nieve
        d_, j = KT.query(np.stack([np.ravel(X), np.ravel(Y)], 1), distance_upper_bound=12); ok = np.isfinite(d_); v = np.zeros(d_.shape); q = PA[j[ok]]; dx, dy = np.ravel(X)[ok]-q[:, 0], np.ravel(Y)[ok]-q[:, 1]; c_, s_ = np.cos(q[:, 2]), np.sin(q[:, 2])
        e = np.hypot((dx*c_+dy*s_)/q[:, 3], (-dx*s_+dy*c_)/q[:, 4]); v[ok] = np.clip(1.5-e*1.1, 0, 1)-.35*np.exp(-((e-1.7)/.35)**2); return v.reshape(np.shape(X))
    def ventisca(X, Y):   # la nieve posada: lomos que alarga el viento, ondas finas y las pisadas
        k = sm((nv(X, Y)-.665)/.1); u, v = X*.86+Y*.5, -X*.5+Y*.86; lomo = fnoise(u*.42, v, .017, 9, 3); on = np.sin(v*.2+5*fnoise(X, Y, .011, 3, 2))*np.clip(.5+1.4*fnoise(X, Y, .008, 12, 2), 0, 1); return k*(7+13*lomo+2.1*on)
    M.hf = ventisca; hs = lambda X, Y: ventisca(X, Y)-3.2*pisada(X, Y)
    def tono(X, Y, Z):
        C = ramp(nv(X, Y)+NR.normal(0, .02, np.shape(X)), [(0, '#4c5a48'), (.4, '#6a7560'), (.66, '#8c9a98'), (.72, '#c6d6e4'), (1, '#d8e5ef')]); p_ = np.clip(pisada(X, Y), 0, 1)[..., None]*.6; h_ = np.clip((8-ventisca(X, Y))/12, 0, 1)[..., None]*sm((nv(X, Y)-.7)/.08)[..., None]*.42; b_ = lin('#7fa6cc'); C = C.reshape(*np.shape(X), 3); C = C*(1-h_)+b_*h_; return C*(1-p_)+b_*.8*p_
    def hf_(X, Y):
        h = hs(X, Y)
        for r in M.hoyos: h = np.where(shapely.contains_xy(r, X, Y), -M.hondo, h)
        return h
    terrain(-20, -20, W+20, H+20, 1.7, hf_, tono, mat('suelo', .85, noise=.12, nscale=3, bump=.35, bscale=18, ao=.35), smooth=True); hie = TODO.difference(fu).difference(cam); shapely.prepare(hie)
    n = 15000; X, Y = NR.uniform(0, W, n), NR.uniform(0, H, n); o = shapely.contains_xy(hie, X, Y) & (nv(X, Y) < .64); matas(X[o], Y[o], NR.uniform(5, 10, o.sum()), ['#5a7a4a', '#7c9a58', '#a4b070'], ['#d8e8ff', '#ffffff', '#ffd8ec'], k=6, kp=5, alto=1.3)
    for i, (x, y) in enumerate(dispersa(hie.buffer(-34), 120, 104, 7)):
        k = i % 4; g0 = gz(x, y)
        if k == 0: rocas([(x+RNG.gauss(0, 14), y+RNG.gauss(0, 14), RNG.uniform(9, 24)) for _ in range(3)], PT); el(x, y, g0+12, 15, 12, 7, '#ffffff', mat('nieve', .95, noise=.04, bump=.4, bscale=40, ao=.2))
        elif k == 1: [B(mat('hielot', .1, noise=.16, coat=.8, ao=.35)).add(tr(aguja(RNG.uniform(20, 44), RNG.uniform(5, 10)), x+RNG.gauss(0, 10), y+RNG.gauss(0, 10), g0-4, rot=RNG.uniform(0, 6), tilt=('X', RNG.uniform(.1, .7))), pick(['#bfeefa', '#7cd0e4', '#e8fbff'])) for _ in range(7)]
        elif k == 2: bush(x, y, RNG.uniform(16, 26), g0-4, cols=('#2a5a4a', '#3a7a5e', '#6aa888', '#f2fbff'), leafs=4.4)
        else: B(stone(), True).add(tr(cyl(24, 7+g0+1, 32, 2), x, y, 0), pick(PT)); B(stone(), True).add(tr(torus(17, 2, 36, 7), x, y, g0+8), '#b4c2d2'); B(glow(1.5)).add(prism(star(x, y, 12, 4.6, 6), g0+7.6, g0+9.4, .6), '#6ae0f4')   # losa del templo con copo
# ---------------------------------------------------------------- los castillos (340×240, centro en 170,120)
def aguja_torre(x, y, r, h, muro, tejado, borde, m, nieve=None, cola=1.7, pin=None):   # torre redonda con almenas y chapitel de ocho caras
    B(m, True).add(tr(lathe([(r*1.08, 0), (r, 6), (r*.96, h-8), (r*1.16, h), (r*1.16, h+7)], 28), x, y), muro); [B(m).add(tr(cbox(r*.3, r*.22, 7, 1), *pol(x, y, a, r*1.04), h+7, rot=a+1.57), borde) for a in np.linspace(0, TAU, 13)[:-1]]
    B(m).add(tr(lathe([(r*.98, 0), (r*.62, r*.75*cola*.6), (r*.26, r*1.5*cola*.7), (.6, r*2*cola)], 8), x, y, h+6), tejado); [B(m, True).add(tube([(*pol(x, y, a, r*.98), h+6.6), (*pol(x, y, a, r*.62), h+6.6+r*.75*cola*.6), (*pol(x, y, a, r*.26), h+6.6+r*1.5*cola*.7), (x, y, h+6+r*2*cola)], 1.1, 6), borde) for a in np.linspace(0, TAU, 9)[:-1]]
    pin and el(x, y, h+8+r*2*cola, 3.6, 3.6, 3.6, pin, glow(4))
    if nieve: [el(*pol(x, y, a, r*1.05), h+13, r*.2, r*.16, 2.6, nieve, mat('nievec', .95, noise=.04, bump=.4, bscale=40, ao=.2), a+1.57, 10) for a in np.linspace(.2, TAU+.2, 9)[:-1] if RNG.random() < .7]
def palacio(m, muro, borde, tejado, suelo_, luz_, nieve=None, ladr=None, cola=1.7, patio=None, torres=True):   # muralla con cuatro torres, patio, torre del homenaje y puerta al sur
    cx, cy = 170, 120; mu = sbox(cx-122, cy-66, cx+122, cy+66); an = mu.difference(sbox(cx-88, cy-36, cx+88, cy+36)); slab(sbox(cx-126, cy-70, cx+126, cy+70), 0, 5, mix(muro, '#000000', .25), m, 2); ashlar(an, 11, 16, 30, 40, 42, ladr or [muro, mix(muro, '#ffffff', .15), mix(muro, '#000000', .1)], gap=1.2, b=1.4, m=m)
    for s, (x0, x1) in ((-1, (-112, 112)), (1, (-112, 112))): [B(m).add(tr(cbox(10, 9, 9, 1.4), cx+x, cy+s*61, 40), borde) for x in np.arange(x0, x1+1, 18) if s < 0 or abs(x) > 26]
    [B(m).add(tr(cbox(9, 10, 9, 1.4), cx+s*117, cy+y, 40), borde) for s in (-1, 1) for y in (-34, -17, 0, 17, 34)]; cobbles(sbox(cx-87, cy-35, cx+87, cy+35), 15, 6, 3, suelo_, gap=1.6, b=1, m=m if N in (0, 4) else None); patio and patio(cx, cy)
    B(m).add(tr(cbox(62, 26, 52, 4), cx, cy+66), mix(muro, '#ffffff', .1)); B(glow(2.5)).add(tr(cbox(30, 5, 26, 1), cx, cy+79, 2), luz_); [B(m).add(tr(cbox(8, 8, 9, 1.4), cx+x, cy+y, 52), borde) for x in (-26, -9, 9, 26) for y in (57, 75)]
    [aguja_torre(cx+a*122, cy+b*64, 25, 58, muro, tejado, borde, m, nieve, cola, luz_) for a in (-1, 1) for b in (-1, 1) if torres]
    if nieve: [el(cx+RNG.uniform(-112, 112), cy+RNG.choice((-1, 1))*RNG.uniform(42, 60), 41.5, RNG.uniform(6, 15), RNG.uniform(4, 8), 2.4, nieve, mat('nievec', .95, noise=.04, bump=.4, bscale=40, ao=.2), RNG.uniform(-.3, .3), 12) for _ in range(26)]
def castillo():
    cx, cy = 170, 120
    if N == 0:   # palacio de hielo: muros translúcidos, agujas de cristal y nieve en las almenas
        m = mat('hieloc', .14, noise=.2, nscale=2, bump=.12, bscale=9, coat=.7, ao=.5); palacio(m, '#9fd2ee', '#e8f8ff', '#4a94d4', ['#d8f0fb', '#b8e0f4', '#eefaff'], '#7ae4ff', '#ffffff'); aguja_torre(cx, cy-6, 34, 72, '#b4def4', '#3a7cc4', '#f2fbff', m, '#ffffff', 1.9, '#aef0ff')
        [B(m).add(tr(aguja(RNG.uniform(22, 46), RNG.uniform(5, 9)), *pol(cx, cy-6, a, 44), 4, rot=a+1.57, tilt=('X', RNG.uniform(.2, .5))), pick(['#6ab4e4', '#c8ecfb', '#3f8ed0'])) for a in np.linspace(0, TAU, 15)[:-1]]; [B(m).add(tr(aguja(RNG.uniform(24, 40), 7), cx+x, cy+y, 0, rot=math.atan2(y, x)+1.57, tilt=('X', .8)), pick(['#6ab4e4', '#c8ecfb'])) for x, y in ((-140, -20), (-140, 22), (140, -20), (140, 22), (-60, -74), (0, -76), (60, -74), (-70, 74), (70, 74))]
    if N == 1:   # castillo de dulce: muros de bizcocho rosa, torres con copete de nata y cerezas
        m = mat('bizcocho', .55, noise=.1, bump=.3, bscale=30, ao=.5, coat=.2); palacio(m, '#f4a0c4', '#fff4fa', '#d63a82', ['#fff0dc', '#ffe0ea', '#f8d0b8'], '#ffe07a', ladr=['#f7b0cc', '#ef94ba', '#fcc4da'], torres=False)
        for x, y, r, z in ((-122, -64, 27, 62), (122, -64, 27, 62), (-122, 64, 27, 62), (122, 64, 27, 62), (0, -6, 38, 74)): B(m, True).add(tr(cyl(r*1.12, z, 30, 3), cx+x, cy+y), '#f090b8'); B(gloss(), True).add(tr(swirl(r*1.24, r*1.7, 7), cx+x, cy+y, z-2), '#fffaf4' if x else '#ffd0e4'); el(cx+x, cy+y, z+r*1.72, r*.26, r*.26, r*.26, '#d81f3c'); [B(gloss(), True).add(tr(tube([(-2.6, 0, 0), (2.6, 0, 0)], 1.1, 6), *pol(cx+x, cy+y, a, r*(1.05-q*.14)), z+8+q*r*.24, rot=a*3), RNG.choice(['#60a5fa', '#fde047', '#4ade80', '#fb7ab0'])) for q in range(4) for a in np.linspace(q, q+TAU, 8)[:-1]]
        [el(cx+x, cy+s*66, 44, 8, 8, 7, ['#fde047', '#60a5fa', '#4ade80', '#fb923c'][i % 4], mat('goma', .3, noise=.06, coat=.3, ao=.4, trans=.3)) for s in (-1, 1) for i, x in enumerate(range(-90, 91, 22)) if s < 0 or abs(x) > 34]
    if N == 2:   # fortaleza de obsidiana con el patio lleno de lava y cuernos en las torres
        m = mat('obsid', .28, noise=.24, bump=.24, bscale=12, coat=.5, ao=.45); palacio(m, '#4a3a42', '#6a5458', '#8a2410', ['#2a2024', '#1c1416', '#362a2e'], '#ff8a2a', cola=1.3, patio=lambda x, y: slab(irreg(sbox(x-80, y-28, x+80, y+28), -5, 3, 3, 14, 4), 8.6, 10, '#fff', lava('patio', 2.4, .9, crust='#3a0c04', mid='#c23a0a'), .6)); aguja_torre(cx, cy-6, 33, 66, '#4a3a42', '#a82c10', '#ff9a4a', m, None, 1.4, '#ffd04a')
        [B(m, True).add(tube(cur([(*pol(cx+x, cy+y, a, r), z), (*pol(cx+x, cy+y, a, r*1.5), z+6), (*pol(cx+x, cy+y, a+.18, r*1.75), z+24)]), 6 if r > 30 else 4.6, 10, .5), '#e8d4b8') for x, y, r, z, A in ((-122, -64, 25, 54, (3.9, 2.4, 5.4)), (122, -64, 25, 54, (-.8, .7, -2.2)), (-122, 64, 25, 54, (2.4, 3.9, .9)), (122, 64, 25, 54, (.8, -.7, 2.2)), (0, -6, 33, 64, (0, 3.14))) for a in A]
    if N == 3:   # torreón de la Nocheósfera: piedra violeta, cristales y ventanas de luz verde
        m = mat('piedran', .5, noise=.24, bump=.4, bscale=18, coat=.2, ao=.5); palacio(m, '#4c3480', '#7a5cc0', '#2c1260', ['#5c4690', '#6e56a6', '#4a3678'], '#4ade80', cola=2.3, patio=lambda x, y: ([slab(circle(x+s*62, y, r, 40).difference(circle(x+s*62, y, r-2.4, 40)), 8.6, 10, '#4ade80', glow(2.6), .2) for s in (-1, 1) for r in (20, 11)], [B(glow(2.6)).add(tr(cbox(8, 2, 1.4, .3), x+s*62+math.cos(a)*15.5, y+math.sin(a)*15.5, 8.8, rot=a), '#4ade80') for s in (-1, 1) for a in np.arange(6)*TAU/6])); aguja_torre(cx, cy-6, 35, 74, '#543a8c', '#341670', '#9a7ae0', m, None, 2.2, '#4ade80'); [B(glow(3)).add(tr(cbox(5, 3, 12, .8), *pol(cx+x, cy+y, a, r), z, rot=a+1.57), '#6aff9a') for x, y, r, z in ((-122, -64, 26, 34), (122, -64, 26, 34), (-122, 64, 26, 34), (122, 64, 26, 34), (0, -6, 35.5, 50)) for a in np.linspace(.3, TAU+.3, 7)[:-1]]
        [B(mat('amatista', .12, noise=.2, coat=.8, ao=.4)).add(tr(aguja(RNG.uniform(22, 42), RNG.uniform(5, 9)), cx+x+RNG.gauss(0, 8), cy+y+RNG.gauss(0, 5), 0, rot=RNG.uniform(0, 6), tilt=('X', RNG.uniform(.1, .6))), pick(['#8a5ae0', '#b494f4', '#5a2cb0'])) for x, y in ((-148, 0), (148, 0), (-56, -78), (56, -78), (-74, 80), (74, 80), (-60, 20), (60, 20), (-60, -24), (60, -24)) for _ in range(4)]
    if N == 4:   # templo del hielo eterno: tejados a cuatro aguas en dos pisos, columnas heladas y nieve
        m = mat('hieloc', .14, noise=.2, nscale=2, bump=.12, bscale=9, coat=.7, ao=.5); t_ = mat('teja', .4, noise=.14, bump=.2, bscale=20, coat=.3); nv = mat('nievec', .95, noise=.04, bump=.4, bscale=40, ao=.2); slab(sbox(cx-150, cy-94, cx+150, cy+94), 0, 8, '#8c9cb0', stone(), 3); cobbles(sbox(cx-146, cy-90, cx+146, cy+90), 22, 11, 4, ['#9caabc', '#8494a8', '#b4c0d0'], gap=2, b=1.2)
        [(B(m, True).add(tr(cyl(8, 44, 18, 2), cx+x, cy+y, 10), '#c8f0fa'), B(stone()).add(tr(cbox(20, 20, 6, 2), cx+x, cy+y, 10), '#7a8aa0')) for x in (-130, -78, 78, 130) for y in (-76, 76)]
        def techo(w, d, z, h, c, k=9):   # tejado de cuatro aguas con las esquinas levantadas y canalones de teja
            q = [(-w, -d, z+9), (w, -d, z+9), (w, d, z+9), (-w, d, z+9), (0, -d, z), (w, 0, z), (0, d, z), (-w, 0, z)]; r = [(-w+d*.86, 0, z+h), (w-d*.86, 0, z+h)]; V = np.array(q+r, float)+np.array([cx, cy, 0]); B(t_).add((V, [[0, 4, 1, 9, 8], [1, 5, 2, 9], [2, 6, 3, 8, 9], [3, 7, 0, 8]]), c); lados = [(0, 4, 8, 8), (4, 1, 8, 9), (2, 6, 9, 9), (6, 3, 9, 8), (1, 5, 9, 9), (5, 2, 9, 9), (3, 7, 8, 8), (7, 0, 8, 8)]
            for a, b, e, f in lados: [B(t_, True).add(tube([tuple(V[a]*(1-t)+V[b]*t+[0, 0, 1]), tuple(V[e]*(1-t)+V[f]*t+[0, 0, 1])], 1.8, 6, 1.2), mix(c, '#000000', .2)) for t in np.linspace(0, 1, k)]
            [B(gold(), True).add(tube([tuple(V[a]+[0, 0, 1.6]), tuple(V[e]+[0, 0, 2])], 2.8, 8), '#e8c05a') for a, e in ((0, 8), (1, 9), (2, 9), (3, 8), (8, 9))]; [el(*(V[a]*(1-t)+V[b]*t+[0, 0, 2]), RNG.uniform(7, 15), RNG.uniform(3, 6), 2.6, '#ffffff', nv, 0 if abs(V[a][1]-V[b][1]) < 1 else 1.57, 12) for a, b, e, f in lados for t in np.linspace(.1, .9, 4) if RNG.random() < .7]
        slab(sbox(cx-104, cy-58, cx+104, cy+58), 8, 46, '#5a7a94', m, 2); techo(132, 82, 46, 30, '#2a7c9c'); slab(sbox(cx-56, cy-26, cx+56, cy+26), 60, 92, '#a8dcea', m, 2); techo(78, 46, 92, 34, '#1c6484', 7); el(cx, cy, 130, 6, 6, 8, '#7af0ff', glow(3)); B(glow(2.5)).add(tr(cbox(44, 6, 24, 1), cx, cy+86, 8), '#5ae6ff')
        [(B(stone(), True).add(tr(cbox(16, 22, 18, 3), cx+s*44, cy+92, 8), '#a8b8ca'), el(cx+s*44, cy+100, 30, 8, 9, 8, '#c8dcea', m), [B(m).add(tr(aguja(12, 3), cx+s*44+u, cy+96, 34), '#e8fbff') for u in (-5, 5)]) for s in (-1, 1)]
if __name__ == '__main__':
    out = sys.argv[1]; k = float(sys.argv[4]) if len(sys.argv) > 4 else 1.25; sp = int(sys.argv[5]) if len(sys.argv) > 5 else 16; box = [int(q) for q in sys.argv[6].split(',')] if len(sys.argv) > 6 else [0, 0, W, H]; mundo(W, lambda X, Y: 0*X+(9 if N == 3 and QUE == 'suelo' else 0), H)
    if QUE == 'hielo': start(sun=2.7, elev=40, az=-128, warm=(1, .95, .88), sky=(.55, .7, .95), skyk=.85, soft=2.2); seed(N+1); hielo(); shoot(out, *box, k, sp, expo=(-.1, -.05, .3, .15, -.15)[N], look='Medium High Contrast')
    if QUE == 'suelo': luzsol(**[dict(), dict(sun=3.1, warm=(1, .93, .88)), dict(sun=2.4, warm=(1, .8, .62), sky=(.7, .4, .4), skyk=.8), dict(sun=2.3, warm=(.86, .82, 1), sky=(.5, .42, .95), skyk=.9), dict(sun=3, warm=(.95, .97, 1))][N]); seed(60+N); [prado, dulce, brasas, sombras, deshielo][N](); shoot(out, *box, k, sp, expo=(0, .1, .1, .1, -.1)[N])
    if QUE == 'castillo': start(sun=3.2, elev=46, az=-128, warm=(1, .95, .88), sky=(.55, .65, .95), skyk=.8, soft=2.2); seed(80+N); castillo(); shoot(out, 0, 0, 340, 240, k, sp, alpha=True, expo=(-.1, -.05, .35, .3, -.05)[N], look='Medium High Contrast')
