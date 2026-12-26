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
    R = random.Random(9100+N*7919+int(i)); P_ = Polygon(p).buffer(-.9, join_style=2)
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
def tinte(K, t): r = [lin(q) for q in K['r']]; return r[0]*(1-t*2)+r[1]*t*2 if t < .5 else r[1]*(2-t*2)+r[2]*(t*2-1)
def zonas(C, RK):   # qué es cada bloque: 0 suelto y tallado, 1 parte de una placa, 2 bajo la nieve. Zonas amplias, no salpicado: así el glaciar tiene paisaje
    a = wob(C[:, 0], C[:, 1], .0042, 3+N)+.55*wob(C[:, 0], C[:, 1], .011, 8+N); b = wob(C[:, 0], C[:, 1], .0047, 21+N)+.5*wob(C[:, 0], C[:, 1], .012, 5+N)
    nie = (.42, .5, .78, .74, .36)[N]; return np.where(a > nie+.55*np.clip(RK-.55, 0, 1), 2, np.where(b > -.12, 1, 0))
def grupos(C, zona, sep, sd):   # junta los bloques de una zona alrededor de semillas repartidas
    from scipy.spatial import cKDTree
    S_ = np.array(dispersa(sbox(0, 0, W, H), 4000, sep, sd)); _, k = cKDTree(S_).query(C+np.random.default_rng(sd).normal(0, sep*.09, C.shape)); G_ = {}
    [G_.setdefault(int(q), []).append(o) for o, q in zip(np.flatnonzero(zona), k[zona])]; return list(G_.values())
def nevado(PS, K, ESP):   # nieve (o azúcar, o ceniza) posada: un manto con dunas de viento que rebosa por encima del hielo de al lado con un borde redondo e irregular; las juntas de debajo se adivinan
    from PIL import Image, ImageDraw; from scipy.ndimage import distance_transform_edt as DT, gaussian_filter as GF
    e = 2.; w, h = int(W/e)+1, int(H/e)+1; im, ju, es = Image.new('L', (w, h)), Image.new('L', (w, h)), Image.new('L', (w, h)); d, dj, de = [ImageDraw.Draw(q) for q in (im, ju, es)]
    for q in PS: l = [(x/e, y/e) for x, y in q]; d.polygon(l, fill=1); dj.line([*l, l[0]], fill=1, width=1)
    for q in ESP: de.polygon([(x/e, y/e) for x, y in q], fill=1)
    m = np.pad(np.asarray(im) > 0, 40, mode='edge'); D_ = (DT(m)-DT(~m))[40:-40, 40:-40]*e; D_ = np.minimum(D_, (DT(np.asarray(es) == 0)*e-3) if ESP else 1e9); Y, X = np.mgrid[0:h, 0:w]*e; u, v = X*.86+Y*.5, -X*.5+Y*.86
    D_ = GF(D_, 1.6)+9+9*fnoise(X, Y, .03, 14+N, 3)+4*fnoise(X, Y, .09, 5, 2); D_ = np.where(np.asarray(es) > 0, -9, D_); m = D_ > 0; J_ = GF(np.asarray(ju).astype(float), 1.8)*np.clip(D_/20, 0, 1)
    lom = fnoise(u*.45, v, .017, 9+N, 3); on = np.sin(v*.16+6*fnoise(X, Y, .010, 3, 2)); Z = 17+14*np.sqrt(np.clip(1-(1-np.clip(D_/17, 0, 1))**2, 0, 1))+15*lom*np.clip(D_/40, .15, 1)+2.1*on*np.clip(.3+1.5*fnoise(X, Y, .008, 12, 2), 0, 1)-np.clip(J_, 0, .4)*5+.8*fnoise(X, Y, .12, 4, 2)
    k = np.clip(.10+.42*np.clip(J_, 0, .5)+.30*np.clip(-lom, 0, 1), 0, 1)[..., None]; C = lin('#8a6cc4' if N == 3 else K['v'])*.84*(1-k)+tinte(K, .30)*k; ok = m[:-1, :-1] & m[1:, :-1] & m[:-1, 1:] & m[1:, 1:]; I = np.arange(h*w).reshape(h, w); F = np.stack([I[:-1, :-1][ok], I[:-1, 1:][ok], I[1:, 1:][ok], I[1:, :-1][ok]], 1)
    us = np.unique(F); inv = np.full(h*w, -1); inv[us] = np.arange(len(us)); B(mat('manto%d' % N, .85, noise=.05, bump=.3, bscale=30, ao=.35), True).add((np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1)[us], inv[F]), C.reshape(-1, 3)[us])
def placa_(ids, PS, RK, K, i):   # placa: varios bloques que forman una sola pieza; las roturas de dentro son hilos claros. Una de cada tres es hielo limpio y hondo, con flores de grietas
    R = random.Random(5200+N*131+i); U = unary_union([Polygon(PS[o]).buffer(.35) for o in ids]).buffer(-1.3, join_style=2); rk = float(np.mean(RK[ids])); h = 15+rk*19+R.uniform(-4, 5); hondo = R.random() < .36; c = tinte(K, min(1, rk+(.30 if hondo else 0)))*R.uniform(.93, 1.08)
    if U.is_empty: return
    for g in polys(U): B(mhielo()).add(prism(g.simplify(.6), -9, h, R.uniform(3.2, 5)), c)
    ve = lin(K['ve'])*.62+c*.38 if N != 2 else lin('#c24a14')*.55; vm = mat('hilo%d' % N, .5, noise=.1, ao=0, emit=.15 if N != 2 else .8)
    for a, o in enumerate(ids):
        for q in ids[a+1:]:
            L = Polygon(PS[o]).buffer(.4).intersection(Polygon(PS[q]).buffer(.4)); 
            if L.is_empty or L.area < 1: continue
            r = L.minimum_rotated_rectangle
            if r.geom_type != 'Polygon': continue
            p = np.array(r.exterior.coords[:4]); l1, l2 = np.hypot(*(p[1]-p[0])), np.hypot(*(p[2]-p[1])); A_, B_ = ((p[0]+p[3])/2, (p[1]+p[2])/2) if l1 > l2 else ((p[0]+p[1])/2, (p[2]+p[3])/2); m_ = (A_+B_)/2+np.array([R.gauss(0, 1), R.gauss(0, 1)])*1.6
            B(vm, True).add(tube([(*A_, h-.1), (*m_, h+.1), (*B_, h-.1)], R.uniform(.55, 1.0)*(.75 if N == 2 else 1), 5), ve)
    if hondo and U.area > 5000:   # flor de grietas: un golpe viejo con radios que se bifurcan, y burbujas atrapadas
        p = U.representative_point()
        for a in np.linspace(0, TAU, R.randint(6, 9))[:-1]:
            a += R.uniform(-.3, .3); q = [(p.x, p.y)]
            for _ in range(R.randint(3, 6)): a += R.uniform(-.4, .4); q.append((q[-1][0]+math.cos(a)*R.uniform(8, 16), q[-1][1]+math.sin(a)*R.uniform(8, 16)))
            g = LineString(q).intersection(U.buffer(-5)); g = max(g.geoms, key=lambda z: z.length) if g.geom_type != 'LineString' and not g.is_empty else g
            if not g.is_empty and g.length > 6: B(vm, True).add(tube([(x, y, h+.1) for x, y in g.coords], 1.1, 5, .2), lin(K['ve']))
        for _ in range(R.randint(5, 14)): x, y = p.x+R.gauss(0, 26), p.y+R.gauss(0, 26); U.buffer(-6).contains(Point(x, y)) and el(x, y, h, *[R.uniform(.9, 2.6)]*2, .5, ve, vm, n=9)
def agujas(p, rk, K, R):   # corona de agujas que ha empujado el glaciar
    c = np.array(Polygon(p).centroid.coords[0]); q = min(1, rk+.12)
    for k in range(R.randint(4, 6)): a = R.uniform(0, TAU); r = 0 if not k else R.uniform(4, 9); L = R.uniform(24, 40)*(1.25 if not k else .8); B(mhielo()).add(tr(aguja(L, L*.24, 6, .35), c[0]+math.cos(a)*r, c[1]+math.sin(a)*r, 14+rk*16, rot=a+1.57, tilt=('X', 0 if not k else R.uniform(.25, .6))), tinte(K, R.choice((max(0, q-.4), q, max(0, q-.2))))*1.12)
def hielo():
    K = HIE[N]; slab(sbox(-20, -20, W+20, H+20), -14, 3 if N != 2 else -9, tinte(K, .5) if N != 2 else '#ffffff', lava('juntas', 2.2, .9, crust='#240804', mid='#a82a08', core='#ffb04a') if N == 2 else mat('junta', .6, noise=.3, ao=.1, emit=.35), 0)
    PS = [np.array(q).reshape(-1, 2) for _, _, q in D['c']]; RK = np.array([q[0] for q in D['c']]); SP = np.array([q[1] for q in D['c']]); C = np.array([Polygon(p).centroid.coords[0] for p in PS]); z = zonas(C, RK); z[(SP == 1) | (SP == 2)] = 0
    nieve = z == 2
    if nieve.any(): nevado([PS[o] for o in np.flatnonzero(nieve)], K, [PS[o] for o in np.flatnonzero((SP == 1) | (SP == 2))])
    for i, ids in enumerate(grupos(C, z == 1, 128, 40+N)): placa_(np.array(ids), PS, RK, K, i) if len(ids) > 1 else bloque(PS[ids[0]], RK[ids[0]], 0, int(ids[0]), K)
    R = random.Random(77+N); su = (z == 0) & (SP != 1) & (SP != 2); picos = set()
    for i, ids in enumerate(grupos(C, su, 58, 90+N)):   # los sueltos: de tamaños distintos, algunos de dos o tres piezas
        ids = np.array(ids)
        if len(ids) in (2, 3) and R.random() < .6: placa_(ids, PS, RK, K, 7000+i)
        else:
            for o in ids: bloque(PS[o], RK[o], 0, int(o), K); R.random() < .045+.05*RK[o] and not (z[np.hypot(*(C-C[o]).T) < 62] == 2).any() and picos.add(int(o))
    for o in np.flatnonzero((SP == 1) | (SP == 2)): bloque(PS[o], RK[o], int(SP[o]), int(o), K)
    for o in picos: agujas(PS[o], RK[o], K, R)
# ---------------------------------------------------------------- los suelos de debajo
CASR = sbox(CX-190, CY-135, CX+190, CY+135); TODO = sbox(-10, -10, W+10, H+10); HX = lambda n, sd: np.random.default_rng(sd)
RIOS, SITIOS = [], []
def charcos(n, m, tipo, orilla, r=(26, 62), sd=5, lago_=(178, 26), sur=0):   # lago donde estaba el castillo, tres arroyos que nacen de él con remansos y un par de pozas sueltas; devuelve la región de agua
    L_ = [irreg(Point(CX, CY).buffer(lago_[0]), -lago_[1], 16, 9+N, 40, 12)]; ai = math.atan2(IY-CY, IX-CX)
    for k, da in enumerate((1.25, 2.75, -1.55)):
        for s in range(60):   # tuerce el cauce hasta que no pase por donde empieza el jugador ni pise otro
            q = random.Random(int(sd*1000+k*100+s)); a = ai+da+q.uniform(-.3, .3); ds = (a-math.pi/2+math.pi) % TAU-math.pi; a += (math.copysign(sur+abs(q.uniform(0, .25)), ds)-ds) if abs(ds) < sur else 0; R = min(abs((W*.5+90+(W*.5-CX)*np.sign(math.cos(a)))/(math.cos(a) or 1e-6)), abs((H*.5+90+(H*.5-CY)*np.sign(math.sin(a)))/(math.sin(a) or 1e-6))); m_ = max(3, int(R/210)); d0 = q.choice((-1, 1))
            Pt = [(CX+math.cos(a)*R*i/m_-math.sin(a)*d0*(-1)**i*q.uniform(40, 105)*(0 < i < m_), CY+math.sin(a)*R*i/m_+math.cos(a)*d0*(-1)**i*q.uniform(40, 105)*(0 < i < m_)) for i in range(m_+1)]; l = suave(LineString(Pt))
            if l.distance(Point(IX, IY)) > 190 and all(l.difference(Point(CX, CY).buffer(330)).distance(o.difference(Point(CX, CY).buffer(330))) > 170 for o in RIOS): break
        RIOS.append(l); f = q.uniform(0, 6); rem = [q.uniform(.4, .55)*l.length, q.uniform(.74, .86)*l.length]
        L_.append(unary_union([Point(l.interpolate(d)).buffer(19+7*math.sin(d*.013+f)+4*math.sin(d*.041+f)+sum(q_*math.exp(-((d-c)/62)**2) for c, q_ in zip(rem, (40, 30))), 10) for d in np.arange(0, l.length, 9)]).simplify(1.2))
    rio = unary_union(L_); L_ = [rio]+[irreg(Point(x, y).buffer(RNG.uniform(*r)), -10, 10, 30+i, 18, 5) for i, (x, y) in enumerate(dispersa(TODO.buffer(-90).difference(rio.buffer(110)).difference(Point(IX, IY).buffer(190)), max(2, n//4), 420, sd))]
    [lago(q, m, tipo, orilla=orilla, corte=0, prof=22, s=(5, 11)) for u in L_ for q in polys(u)]; ag = unary_union(L_); SITIOS[:] = dispersa(TODO.buffer(-150).difference(ag.buffer(118)).difference(Point(IX, IY).buffer(260)), 5, 430, sd+3); return ag
def hueco(k=118): return unary_union([Point(p).buffer(k) for p in SITIOS]) if SITIOS else Point(-999, -999).buffer(1)
def manchas(n, sd, lib, r=(110, 220)):   # zonas amplias de otro terreno, de contorno natural
    q = random.Random(sd); G = [Point(x, y).buffer(q.uniform(*r)).union(Point(x+q.gauss(0, 130), y+q.gauss(0, 100)).buffer(q.uniform(*r)*.7)) for x, y in dispersa(TODO.buffer(60), n, 430, sd)]; return unary_union([irreg(g, -34, 34, sd*7+i, 60, 26) for i, g in enumerate([h for g in G for h in polys(g)])]).buffer(6).intersection(lib)
def cruces(fn):   # una pasarela en cada arroyo: fn(largo) la monta a lo largo de x
    for k, l in enumerate(RIOS):
        d = l.length*(.62+.05*k); a, b = l.interpolate(d-12), l.interpolate(d+12); p = l.interpolate(d); grupo(lambda: fn(104), p.x, p.y, 0, math.atan2(b.y-a.y, b.x-a.x)+math.pi/2)
# ---- lo que el hielo guardaba
def costillar(col, z=0, dragon=False):   # esqueleto enorme medio enterrado
    m = cloth(); c2 = mix(col, '#6a5a48', .35)
    for i in range(17): x = 96-i*13.5; k = 1-max(0, i-9)*.1; y = 0 if i < 10 else (i-9)**2*1.05; el(x, y, z+9*k, 8*k, 9*k, 9*k, col, m, n=12); B(m, True).add(tube([(x, y, z+12*k), (x-5, y, z+23*k)], 3.4*k, 8, 1.2), col); [el(x, y+s*9*k, z+8*k, 4*k, 6*k, 4*k, c2, m, n=9) for s in (-1, 1)]
    for i in range(8):
        x = 80-i*13.5; k = (.72, .92, 1.04, 1.1, 1.08, .98, .82, .62)[i]
        for s in (-1, 1): q = RNG.uniform(.92, 1.06)*k; roto = RNG.random() < .16; P_ = [(x, s*6, z+12), (x-4, s*26*q, z+27*q), (x-9, s*48*q, z+24*q), (x-15, s*62*q, z+11), (x-20, s*66*q, z-3)]; B(m, True).add(tube(cur(P_[:3] if roto else P_, 2), 4.7*k+.6, 9, 2.6*k), pick([col, c2], .04))
    el(134, 0, z+13, 30, 20, 15, col, m, n=22); el(160, 0, z+9, 20, 12, 9, col, m, n=18); [(el(140, s*12, z+22, 8, 6, 5, '#1c1512', m, n=12), el(174, s*4, z+14, 3.4, 2.2, 3, '#1c1512', m, n=8)) for s in (-1, 1)]
    for s in (-1, 1): B(m, True).add(tube(cur([(118, s*15, z+19), (102, s*32, z+24), (80, s*38, z+22)] if dragon else [(160, s*10, z+8), (182, s*26, z+9), (208, s*26, z+15), (222, s*10, z+22)], 2), 6.4, 11, 1), mix(col, '#ffffff', .35))
def alas(col, z=0):   # huesos de las alas de un dragón, medio desplegadas sobre el suelo
    m = cloth(); T_ = lambda P_, r0, r1: B(m, True).add(tube(cur(P_, 2), r0, 9, r1), pick([col], .05)); nu = lambda x, y, h, r: el(x, y, h, r, r, r*.8, col, m, n=10)
    for s in (-1, 1):
        co, mu = (18, s*92, z+18), (74, s*128, z+13); T_([(74, s*12, z+14), (48, s*54, z+24), co], 7.5, 5); T_([co, (42, s*118, z+17), mu], 5.4, 4); nu(*co, 8.5); nu(*mu, 6.5); T_([mu, (90, s*134, z+10), (101, s*127, z+4)], 3.4, .8)
        for x, y in ((44, 172), (2, 168), (-36, 146), (-58, 116)): T_([mu, ((mu[0]+x)/2-6, s*((128+y)/2+9), z+12), (x, s*y, z-2)], 3.6, 1.1)
def mano(col, luz_):   # mano de un gigante que quiso salir de su tumba: huesos de los dedos arqueados, garras y un anillo que aún brilla
    m = cloth(); c2 = mix(col, '#5a5068', .35); slab(irreg(Point(-40, 0).buffer(62), -10, 12, 3, 22, 8), -4, 5, '#2a2440', soil(), 4); rocas([(-40+math.cos(a)*64, math.sin(a)*62, RNG.uniform(7, 15)) for a in np.linspace(0, TAU, 15)], ['#4a4660', '#383450', '#5a5674'])
    hueso = lambda a, b, r: (B(m, True).add(tube(cur([a, tuple((p+q)/2+(0, 0, 2)[i] for i, (p, q) in enumerate(zip(a, b))), b], 3), r*.72, 10, r*.62), pick([col], .05)), [el(*p, r*1.08, r*1.02, r*.95, col, m, n=12) for p in (a, b)])
    [B(m, True).add(tube([(-112, y, -2), (-46, y*.8, 14)], 8, 12, 9), c2) for y in (-13, 13)]; [el(x, y, 16, 9, 8, 7, pick([col, c2], .05), m, n=11) for x, y in ((-40, -18), (-40, 0), (-40, 18), (-26, -24), (-26, -8), (-26, 9), (-26, 25))]
    for k, (y0, a, L) in enumerate(((-26, -.34, (44, 34, 24, 19)), (-9, -.1, (48, 39, 28, 21)), (9, .1, (46, 37, 27, 20)), (25, .36, (40, 28, 21, 17)), (-30, -1.05, (30, 27, 22, 0)))):
        x, y, z_ = -16 if k < 4 else -34, y0, 16; r_ = 7.4-.5*(k == 3); H_ = (29, 36, 24, 3)
        for j, l in enumerate(L):
            if not l: continue
            u, v = pol(x, y, a, l); h = H_[j]-(6 if k == 4 else 0); hueso((x, y, z_), (u, v, max(2, h)), r_-j*.9)
            if k == 2 and j == 1: B(gold(), True).add(tr(torus(8.6, 2.6, 30, 9), (x+u)/2, (y+v)/2, (z_+h)/2+2, tilt=('Y', 1.35), rot=a), '#d8b054'); el((x+u)/2, (y+v)/2, (z_+h)/2+11, 5, 5, 4, luz_, glow(2.4), n=12)
            x, y, z_ = u, v, max(2, h); a += .05 if k > 1 else -.05
        B(m, True).add(tube(cur([(x, y, z_), (*pol(x, y, a, 9), z_+1), (*pol(x, y, a, 17), -3)], 3), 4.4, 9, .7), mix(col, '#3a3048', .55))
def ballena(col, manto):   # una ballena que el hielo atrapó: cráneo largo con la mandíbula abierta, aletas de huesos y la cola
    m = cloth(); c2 = mix(col, '#7a8898', .35)
    for i in range(24): x = 62-i*9.6; k = 1.05-.034*i; y = 0 if i < 9 else -(i-9)**2*.24; el(x, y, 8*k, 5.6, 9*k, 8*k, pick([col], .04), m, n=12); [el(x-1, y+q*11*k, 7*k, 3, 8*k, 2.6, c2, m, n=9) for q in (-1, 1)]; ult = (x, y)
    [slab(irreg(tr2_(ult, q), -2, 2, 5, 9, 4), 0, 6, col, m, 2.4) for q in (-1, 1)]
    for i in range(9):
        x = 50-i*10.4; k = (.8, 1, 1.1, 1.12, 1.06, .95, .8, .62, .45)[i]
        for q in (-1, 1): B(m, True).add(tube(cur([(x, q*7, 9), (x-6, q*26*k, 19*k), (x-17, q*43*k, 13*k), (x-29, q*49*k, -2)], 3), 3.7*k+.6, 9, 1.8), pick([col, c2], .04))
    el(84, 0, 12, 26, 28, 15, col, m, n=22); cr = Polygon([(84, -25), (120, -20), (170, -8), (206, 0), (170, 8), (120, 20), (84, 25)]); slab(cr, 2, 15, col, m, 5); B(m, True).add(tube([(98, 0, 17), (150, 0, 17.5), (198, 0, 13)], 5, 10, 2.4), mix(col, '#ffffff', .3)); [el(90, q*17, 21, 9, 6, 5, '#26323e', m, n=12) for q in (-1, 1)]; [el(112, q*5, 18.5, 6, 2.2, 2, '#4a5868', m, n=9) for q in (-1, 1)]
    for q in (-1, 1):   # mandíbula en dos arcos y aletas con sus dedos
        B(m, True).add(tube(cur([(74, q*31, 5), (112, q*46, 9), (166, q*33, 8), (212, q*9, 4)], 3), 6.4, 11, 3), mix(col, '#ffffff', .18)); B(m, True).add(tube([(42, q*42, 5), (28, q*68, 7)], 6, 10, 5), col); el(28, q*68, 7, 8, 8, 6, col, m, n=12)
        for j in range(5): a = q*(1.75+j*.17); P_ = [(*pol(28, q*68, a, d), 6.5-d*.08) for d in (6, 24, 41, 56-6*abs(j-2))]; [B(m, True).add(tube([P_[n], P_[n+1]], 3.1-n*.6, 8, 2.8-n*.6), pick([col], .05)) for n in range(3)]
    [el(x, y, 1, a, b, 6, '#f2f8ff', manto, g_, 16) for x, y, a, b, g_ in ((-28, 36, 44, 17, .3), (24, -48, 34, 13, -.2), (126, 40, 30, 11, .1), (-110, -28, 38, 15, .5))]
def tr2_(p, q): return Polygon([(p[0]+6, p[1]), (p[0]-14, p[1]+q*20), (p[0]-34, p[1]+q*44), (p[0]-30, p[1]+q*20), (p[0]-16, p[1])])
def espadon(luz_):   # la espada de un gigante, medio comida por el suelo, con las runas aún al rojo
    mt = mat('hierro', .45, .7, noise=.2, bump=.15, bscale=20); hoja = Polygon([(-20, -19), (120, -15), (150, 0), (120, 15), (-20, 19)]); slab(hoja, 0, 9, '#5c565e', mt, 3.4); slab(hoja.buffer(-7.5), 5, 13, '#46404a', mt, 2.6); B(mt).add(tr(cbox(16, 108, 18, 5), -28, 0, 0), '#3c363c'); [B(gold(), True).add(tr(ball(10, 18), -28, q*56, 9), '#a8743a') for q in (-1, 1)]
    B(wood(), True).add(tube([(-36, 0, 10), (-104, 0, 8)], 8.5, 16), '#4a2a20'); [B(gold(), True).add(tr(torus(8.8, 1.7, 22, 7), -44-i*13, 0, 9.6-i*.35, tilt=('Y', 1.5708)), '#a8743a') for i in range(5)]; B(gold(), True).add(tr(ball(14, 22), -113, 0, 8), '#a8743a'); el(-113, 0, 20, 6, 6, 4, luz_, glow(3), n=12)
    for i, F in enumerate((((-6, -5), (0, 5), (6, -5)), ((-5, -5), (-5, 5), (5, 0), (-5, -1)), ((-6, 0), (0, -6), (6, 0), (0, 6), (-6, 0)), ((-6, 5), (0, -5), (0, 5), (6, -5)), ((-4, -5), (4, -1), (-4, 2), (4, 6)))): B(glow(3), True).add(tube([(8+i*24+u, v, 13.6) for u, v in F], 1.3, 6), luz_)
    rocas([(RNG.uniform(120, 160), RNG.gauss(0, 14), RNG.uniform(8, 15)) for _ in range(7)]+[(RNG.uniform(-30, 100), q*RNG.uniform(22, 30), RNG.uniform(4, 8)) for q in (-1, 1) for _ in range(5)], ['#3a302e', '#4a3e3a', '#2c2422'])
def barca(casco, dentro, relleno):   # barca varada, con lo que le ha crecido dentro
    f = lambda k, c=1: Polygon([(math.cos(a)*86*k, math.sin(a)*30*k*(abs(math.sin(a))**.25 if c else 1)) for a in np.linspace(0, TAU, 60, endpoint=False)]); w = wood(); slab(f(1).difference(f(.86)), -6, 17, casco, w, 2.4); slab(f(.88), -6, 3, dentro, w, 0); [B(w).add(tr(cbox(9.4, 52*(1-(x/90)**2)**.5, 3, 1), x, 0, 2), pick([dentro], .12)) for x in range(-66, 72, 11)]
    [B(w).add(tr(cbox(13, 50*(1-(x/90)**2)**.5, 5, 1.6), x, 0, 11), casco) for x in (-42, 0, 42)]; B(w, True).add(tube([(-70, 44, 3), (58, 52, 4)], 2.8, 8), '#a88450'); B(w, True).add(tr(prism(LineString([(0, 0), (26, 0)]).buffer(7), 0, 3, 1.4), 56, 52, 3), '#b8925c'); relleno()
def columnas(col, luz_=None):   # templo que se vino abajo: basas en fila, una columna en pie y otra rota en tambores
    m = stone(); [(B(m).add(tr(cbox(46, 46, 7, 2), x, -48, -2), pick([col], .08)), B(m, True).add(tr(cyl(17, RNG.uniform(8, 22), 28, 3), x, -48, 5), pick([col], .08))) for x in (-88, -30, 28, 86)]
    B(m, True).add(tr(cyl(17, 74, 28, 2), -30, -48, 5), col); B(m).add(tr(cbox(48, 48, 9, 2.4), -30, -48, 78), pick([col], .05))
    for k, (x, y, g) in enumerate(((-58, 16, .1), (-10, 24, -.06), (40, 18, .25), (84, 40, .9))):
        L = (44, 42, 40, 26)[k]
        def tambor():
            B(m, True).add(tr(cyl(17, L, 28, 2.4), -L/2, 0, 15, tilt=('Y', 1.5708)), pick([col], .07)); [B(m, True).add(tube([(-L/2+3, math.cos(q)*16.6, 15+math.sin(q)*16.6), (L/2-3, math.cos(q)*16.6, 15+math.sin(q)*16.6)], 1.5, 6), mix(col, '#202030', .3)) for q in np.linspace(.2, 2.94, 9)]
        grupo(tambor, x, y, 0, g)
    rocas([(RNG.uniform(-100, 110), RNG.uniform(-16, 70), RNG.uniform(5, 11)) for _ in range(14)], [col, mix(col, '#303040', .25)])
    if luz_: B(glow(1.6), True).add(tr(torus(11, 1.2, 30, 6), -30, -48, 88), luz_)
def expedicion():   # el campamento de quien llegó antes: iglú de lona, trineo cargado, bandera, hoguera y la perforadora con sus testigos de hielo
    seed(431); cl, wd, st, gl, me, nv = cloth(), wood(), stone(), gloss(), metal(), nieve_()
    # iglú de lona: ocho gajos naranja y crema tensados entre varillas, túnel de entrada, vientos y nieve arrimada
    X, Y, R = -62, -22, 50; n = 8
    for k in range(n):
        m, q = 9, 10; V, F_ = [], []
        for i in range(m+1):
            for j in range(q+1):
                a = (k+j/q)*TAU/n+.2; p = i/m*1.5708; pan = 1-.055*math.sin(math.pi*j/q)*math.cos(p); V.append((X+math.cos(a)*R*math.cos(p)*pan, Y+math.sin(a)*R*math.cos(p)*pan, 42*math.sin(p)*(1-.03*math.sin(math.pi*j/q))))
        F_ = [[i*(q+1)+j, i*(q+1)+j+1, (i+1)*(q+1)+j+1, (i+1)*(q+1)+j] for i in range(m) for j in range(q)]; B(cl, True).add((np.array(V), F_), pick([('#e8602a', '#f0e4cc')[k % 2]], .04))
    for k in range(n): a = k*TAU/n+.2; B(gl, True).add(tube([(X+math.cos(a)*(R+.8)*math.cos(p), Y+math.sin(a)*(R+.8)*math.cos(p), 42.8*math.sin(p)) for p in np.linspace(0, 1.5, 14)], 1.3, 8), '#3a4454'); B(cl, True).add(tube([(X+math.cos(a)*R*.94, Y+math.sin(a)*R*.94, 14), (X+math.cos(a)*(R+21), Y+math.sin(a)*(R+21), 0)], .7, 6), '#f4ead0'); B(wd, True).add(tr(cyl(1.8, 8, 8, .5), X+math.cos(a)*(R+21), Y+math.sin(a)*(R+21), -2), '#6a4a2c')
    B(cl, True).add(tr(cyl(9, 3, 24, 1.4), X, Y, 41.4), '#3a4454'); B(gl, True).add(tr(cyl(5, 1.6, 24, .5), X, Y, 44), '#9adcee')
    for i in range(5): B(cl, True).add(tr(tr(torus(15-i*.4, 3.6, 20, 8), tilt=('Y', 1.5708)), X+R-5+i*7, Y+6, 5), ('#e8602a', '#f0e4cc')[i % 2])   # túnel de aros
    slab(irreg(Point(X+R+34, Y+6).buffer(9), -2, 2, 4, 9, 3), 0, 1.6, '#33241c', cl, .3)
    [B(nv, True).add(tr((ball(1, 20, True)[0]*np.array([15, 25+w, h]), ball(1, 20, True)[1]), X+math.cos(a)*(R+3), Y+math.sin(a)*(R+3), -3, rot=a), '#dfe9f7') for a, w, h in ((3.1, 10, 12), (4.75, 0, 10), (1.4, 3, 9), (3.8, -4, 8))]
    # trineo: patines curvos, travesaños y carga atada bajo una lona
    def trineo():
        for s_ in (-1, 1): B(wd, True).add(tube(cur([(-46, s_*17, 2), (0, s_*17, 2), (36, s_*17, 2), (50, s_*15, 9), (54, s_*9, 17)]), 2.3, 10), '#8a5a34'); B(wd, True).add(tube([(-42, s_*14, 10), (38, s_*14, 10)], 1.8, 8), '#a8764a')
        B(wd, True).add(tube([(54, -9, 17), (54, 9, 17)], 2, 8), '#8a5a34'); [B(wd).add(tr(cbox(6, 34, 2.4, .8), q, 0, 10), pick(['#a8764a', '#94643c'], .06)) for q in range(-40, 38, 9)]
        B(wd).add(tr(cbox(24, 26, 17, 2), -27, 0, 12), '#b88a54'); [B(wd).add(tr(cbox(25, 2.4, 18, .6), -27, q, 12), '#8a5f36') for q in (-9, 0, 9)]; B(cl, True).add(tr((ball(1, 22, True)[0]*np.array([19, 15, 19]), ball(1, 22, True)[1]), 5, 0, 11), '#3f6f9c'); B(cl, True).add(tr(tr(cyl(6.4, 30, 18, 2), -15, 0, 0, tilt=('Y', 1.5708)), 26, 0, 17, rot=1.5708), '#c8482e'); [B(cl, True).add(tr(torus(6.6, 1, 18, 6), 0, 0, 0, tilt=('Y', 1.5708)) if False else tr(cbox(14.4, 2.2, 7, .8), 26, q, 17.6), '#f0e4cc') for q in (-8, 8)]
        for q in (-3, 12): B(cl, True).add(tube([(q, -17, 11), (q, -11, 27), (q, 0, 31), (q, 11, 27), (q, 17, 11)], 1, 8), '#f0e4cc')
        B(cl, True).add(tube(cur([(54, 0, 16), (72, 6, 3), (90, -4, 1.6), (108, 3, 1.4)]), 1.2, 8), '#d8c8a0')
    grupo(trineo, 34, 48, 0, .2)
    # hoguera apagada a medias, con olla y troncos para sentarse
    def lumbre():
        ringstones(0, 0, 11, 17, 9, 0, 7, ['#8494a8', '#6a7a90', '#a0b0c4']); slab(circle(0, 0, 11), 0, 1.6, '#2a2430', soil(), .3); [B(wd, True).add(tr(tr(cyl(2.6, 19, 10, 1), 0, 0, -9), math.cos(a)*3, math.sin(a)*3, 5, rot=a, tilt=('Y', 1.35)), '#3c2a22') for a in (.3, 1.5, 2.6)]; [B(glow(3), True).add(tr(ball(RNG.uniform(1.4, 2.6), 8), RNG.gauss(0, 4), RNG.gauss(0, 4), 3.4), RNG.choice(['#ff8a2a', '#ffb84a'])) for _ in range(10)]
    grupo(lumbre, 34, -30, 6)
    [grupo(lambda: (B(wd, True).add(tr(cyl(7, 32, 16, 1.4), -16, 0, 6, tilt=('Y', 1.5708)), '#7a5438'), slab(irreg(sbox(-13, -4.5, 13, 3.5), -1.4, 1.2, 9, 8, 3), 11, 14, '#f2f8ff', nv, 1.4)), x, y, 0, r) for x, y, r in ((32, -57, .1), (66, -34, 1.5))]
    # bandera al viento en un hito de piedras
    x, y = 84, -72; rocas([(x+math.cos(a)*9, y+math.sin(a)*9, 8) for a in np.linspace(0, TAU, 6)[:-1]], ['#8494a8', '#6a7a90']); B(wd, True).add(tube([(x, y, 0), (x, y, 96)], 2, 8), '#8a5a34')
    V = []; F_ = []; nu, nv_ = 18, 6
    for i in range(nu+1):
        for j in range(nv_+1): u, v = i/nu, j/nv_; V.append((x+2+u*46, y+3+(v-.5)*26*(1-u*.12)+5*math.sin(u*6.5)*u+u*8, 92-u*6+4*math.sin(u*7+v*1.4)))
    F_ = [[i*(nv_+1)+j, (i+1)*(nv_+1)+j, (i+1)*(nv_+1)+j+1, i*(nv_+1)+j+1] for i in range(nu) for j in range(nv_)]; F_ = [f[::-1] for f in F_]; [B(cl, True).add((np.array(V), [F_[k] for k in range(len(F_)) if (k // nv_ < 6) == t]), c) for t, c in ((True, '#2f4a6a'), (False, '#eeb02e'))]
    # perforadora de trípode y testigos de hielo ordenados en su caja
    x, y = 104, 4
    for a in (.5, 2.6, 4.7): B(me, True).add(tube([(x+math.cos(a)*22, y+math.sin(a)*22, 0), (x, y, 58)], 2, 8), '#d8a02a')
    slab(circle(x, y, 8), -1, .8, '#1c4a66', gl, .2); B(me, True).add(tube([(x, y, -2), (x, y, 64)], 2.6, 10), '#8a929c'); B(gl, True).add(tr(cyl(8, 10, 20, 2), x, y, 54), '#e8602a'); B(me, True).add(tube([(x-12, y+4, 60), (x+12, y-4, 60)], 1.5, 8), '#3a4454'); B(wd).add(tr(cbox(46, 27, 6, 1.4), -62, 62, 5, rot=-.12), '#8a5f36')
    hi = mat('hielot', .1, noise=.16, coat=.8, ao=.35); [B(hi, True).add(tr(tr(cyl(3.4, 38-(k == 2)*13, 14, .8), -19, 0, 0, tilt=('Y', 1.5708)), -62+(k-1.5)*.7, 62+(k-1.5)*6.2, 13.4, rot=-.12), pick(['#8fd4ec', '#c8eefa', '#6abede'], .04)) for k in range(4)]
    for k, a, b in ((0, 6, 14), (1, 10, 20), (0, 13, 27), (1, 17, 34), (0, 22, 41), (1, 28, 47)): slab(shapely.affinity.rotate(shapely.affinity.scale(circle(a+34+(k*2-1)*3, b-26+(k*2-1)*3, 3.4, 12), 1.5, .8), 50), 0, .4, '#a8c0da', nv, .1)   # huellas
def menhires(col, luz_):   # corro de piedras hincadas con una losa grabada en medio
    B(stone(), True).add(tr(cyl(40, 9, 40, 3), 0, 0, -1), col); B(glow(1.3), True).add(tube([(math.cos(a)*(3+a*3.1), math.sin(a)*(3+a*3.1), 8.6) for a in np.linspace(0, 9.6, 60)], 1.5, 6), luz_)
    for k in range(9):
        a = k*TAU/9; h = RNG.uniform(26, 46); x, y = math.cos(a)*88, math.sin(a)*88
        if k == 5: B(stone()).add(tr(cbox(48, 22, 15, 5), x*1.12, y*1.12, -1, rot=a+.4), pick([col], .1)); continue
        B(stone()).add(tr(cbox(17+RNG.uniform(0, 6), 28+RNG.uniform(0, 8), h, 5), x, y, -4, rot=a, tilt=('X', RNG.uniform(-.12, .12))), pick([col], .1)); [el(x+RNG.gauss(0, 5), y+RNG.gauss(0, 7), h-4, 7, 6, 2, '#5f8a3c', cloth(), n=9) for _ in range(2)] if N in (0, 4) else None
def pasos(A, B_, cols, sd, w=26, m=None):   # sendero de losas sueltas entre dos puntos, un poco torcido
    q = random.Random(sd); n = max(3, int(math.hypot(B_[0]-A[0], B_[1]-A[1])/46)); L = suave(LineString([(A[0]+(B_[0]-A[0])*i/n+q.gauss(0, 26)*(0 < i < n), A[1]+(B_[1]-A[1])*i/n+q.gauss(0, 26)*(0 < i < n)) for i in range(n+1)]))
    for i in range(int(L.length/50)):
        p = L.interpolate(i*50); s = q.choice((-1, 1))*9; a = q.uniform(0, 6); B(m or stone()).add(tr(prism(irreg(Point(0, 0).buffer(w*q.uniform(.5, .66)), -3, 3, i+sd, 14, 3).simplify(.7), -4, 7, 2.2), p.x+q.gauss(0, 4), p.y+s, gz(p.x, p.y), rot=a), pick(cols))
    return L
def prado():
    PIED = ['#a9a294', '#918a7c', '#c0baac', '#7f796c']; ag = charcos(13, water('charco', '#1c6a94', '#6cc4de', '#eafaff', scale=2.2), 'agua', PIED); seco = TODO.difference(ag.buffer(6)); L_ = pasos((IX, IY), (CX, CY+205), ['#c8bfa8', '#b4aa92', '#d8d0ba'], 4); sit = hueco(112); cam = L_.buffer(9); shapely.prepare(L_)
    # neveros: lo último que queda por deshelar, con la tierra mojada alrededor
    NVL, HUE = [], []; qn = random.Random(77)
    for i, (x, y) in enumerate(dispersa(TODO.difference(ag.buffer(60)).difference(L_.buffer(90)).difference(sit), 11, 330, 21)):   # manchas redondeadas que se deshacen: corro grande, lóbulos, restos sueltos y calvas por las que ya asoma la hierba
        r0 = qn.uniform(58, 104); a0 = qn.uniform(0, 6.28); est = qn.uniform(1.1, 1.7); pt = lambda d, a: (x+math.cos(a0)*math.cos(a)*d*est-math.sin(a0)*math.sin(a)*d, y+math.sin(a0)*math.cos(a)*d*est+math.cos(a0)*math.sin(a)*d)
        NVL += [Point(x, y).buffer(r0*.8)]+[Point(*pt(r0*qn.uniform(.5, .95), qn.uniform(0, 6.28))).buffer(r0*qn.uniform(.26, .55)) for _ in range(6)]+[Point(*pt(r0*qn.uniform(1.35, 1.9), qn.uniform(0, 6.28))).buffer(qn.uniform(7, 19)) for _ in range(5)]; HUE += [Point(*pt(r0*qn.uniform(.2, 1), qn.uniform(0, 6.28))).buffer(qn.uniform(7, 17)) for _ in range(3)]
    NVR = unary_union([irreg(g, -11, 9, 400+i, 15, 6) for i, g in enumerate(polys(unary_union(NVL)))]).difference(unary_union([irreg(g, -4, 5, 500+i, 10, 3) for i, g in enumerate(HUE)])).buffer(-3).buffer(3).difference(ag.buffer(14)); shapely.prepare(NVR)
    dn = lambda X, Y: shapely.distance(NVR, shapely.points(X, Y)); dentro = lambda X, Y: np.where(shapely.contains_xy(NVR, X, Y), shapely.distance(NVR.boundary, shapely.points(X, Y)), 0); hf0 = M.hf; M.hf = lambda X, Y: hf0(X, Y)+9*np.sqrt(np.clip(dentro(X, Y)/20, 0, 1))+3*fnoise(X, Y, .03, 4, 2)*np.clip(dentro(X, Y)/20, 0, 1)
    def tierra(X, Y): return np.clip((27+10*wob(X, Y, .05, 7)-shapely.distance(L_, shapely.points(X, Y)))/11, 0, 1)
    PRA = lambda X, Y: .5+.62*fnoise(X, Y, .0028, 31, 3)   # 0 vaguada verde oscura … 1 loma soleada
    def cs(X, Y, Z):
        h = ramp(PRA(X, Y)+NR.normal(0, .05, np.shape(X)), [(0, '#2c6436'), (.35, '#44863a'), (.65, '#74a544'), (1, '#a9b558')]); k = tierra(X, Y)[..., None]; h = h*(1-k)+ramp(.5+.4*wob(X, Y, .03, 9)+NR.normal(0, .12, np.shape(X)), [(0, '#54402a'), (.5, '#6e5638'), (1, '#8a6f4c')])*k
        d = dn(X, Y); w = np.clip(1-d/26, 0, 1)[..., None]*.8; h = h*(1-w)+lin('#4c4a30')*w; s = np.clip((dentro(X, Y)-2-4*fnoise(X, Y, .09, 17, 3))/7, 0, 1)[..., None]; e = np.clip(dentro(X, Y)/30+.3*fnoise(X, Y, .03, 23, 3), 0, 1)[..., None]; return h*(1-s)+(lin('#a9c2d6')*(1-e)+lin('#dfe9f1')*e)*s
    suelo(cs, 3); lib = seco.difference(NVR.buffer(3)); shapely.prepare(lib)
    bor = irreg(L_.buffer(24), -7, 7, 77, 16, 4); hierba = seco.difference(NVR.buffer(-4)).difference(bor); shapely.prepare(hierba)
    for q0, q1, c, dens in ((-9, .38, ('#2f6e38', '#4f9442', '#245a30'), .1), (.38, .66, ('#437f34', '#79b04a', '#2f6a2c'), .1), (.66, 9, ('#7c9a3c', '#c0c463', '#5c8434'), .085)):   # tres hierbas según el sitio
        n = int(W*H*dens*(.45)); X, Y = NR.uniform(0, W, n), NR.uniform(0, H, n); v = PRA(X, Y)+NR.normal(0, .06, n); o = (v > q0) & (v <= q1) & shapely.contains_xy(hierba, X, Y); briz_en(X[o], Y[o], c, (6, 14))
    briznas(bor.difference(L_.buffer(8)).difference(NVR.buffer(2)), .035, ('#3c7a32', '#7fb653', '#2a5f28'), (5, 10))
    HO = ['#2f7a34', '#4fa045', '#8fce5c']
    for sd, um, n, pet, s in ((5, .74, 17000, ['#d9604a', '#e58a62', '#c44a40'], (5, 9)), (23, .72, 18000, ['#8f7cc8', '#b3a0dc', '#7462b0'], (5, 9)), (47, .74, 15000, ['#ecd264', '#e0b84c', '#f4e8b4'], (4, 8)), (61, .62, 13000, ['#ffffff', '#fbe4f0', '#fff6d8'], (4, 8))):   # corros sueltos de amapolas, lavanda, botones de oro y margaritas: entre medias, hierba limpia para que se lea al personaje
        X, Y = NR.uniform(0, W, n), NR.uniform(0, H, n); o = shapely.contains_xy(hierba, X, Y) & (fnoise(X, Y, .0052, sd, 2)+NR.normal(0, .06, n) > um); matas(X[o], Y[o], NR.uniform(*s, o.sum()), HO, pet, k=5, kp=6, alto=1.25)
    X, Y = pts_in(NVR.buffer(22).difference(NVR.buffer(1)).intersection(lib), 520); matas(X, Y, 8, HO, ['#a78bfa', '#ffffff', '#c4b5fd'], k=4, kp=6, alto=1.3)   # azafranes al borde de la nieve
    for x, y in dispersa(lib.buffer(-30).difference(cam.buffer(16)).difference(sit), 84, 104, 6): k = RNG.random(); (rocas([(x+RNG.gauss(0, 13), y+RNG.gauss(0, 13), RNG.uniform(8, 24)) for _ in range(3)], PIED) if k < .42 else bush(x, y, RNG.uniform(18, 34), -4, cols=('#1f5a2a', '#2f7a34', '#5fae48', '#b8e878'), leafs=4.6, flowers=(['#fff', '#ffd84a', '#ff9ac8'], .06)) if k < .84 else [(B(stone(), True).add(tr(cyl(r*.36, r*.9, 12, 1), x+a, y+b, 0), '#f4e6c8'), B(gloss(), True).add(tr(ball(r, 18, True), x+a, y+b, r*.8), '#e0483f'), [el(x+a+math.cos(q)*r*.55, y+b+math.sin(q)*r*.55, r*1.52, r*.17, r*.17, r*.12, '#fff6ea', n=8) for q in range(5)]) for a, b, r in ((0, 0, 13), (20, 9, 8), (-13, 15, 7))])
    for g in polys(ag):   # charcas sueltas: nenúfares con su flor, juncos en la orilla y barro húmedo
        if g.area > 16000: continue
        gx, gy = g.centroid.x, g.centroid.y; R_ = math.sqrt(g.area/math.pi)
        for a, d, q in ((.6, .42, .3), (1.3, .62, .2), (3.7, .5, .26), (4.6, .66, .17)):
            px, py = pol(gx, gy, a+R_, R_*d); B(leaf(), True).add(tr(prism(Polygon([(0, 0)]+[(math.cos(t)*R_*q, math.sin(t)*R_*q) for t in np.linspace(.25, TAU-.25, 22)]), 0, 1.4, .5), px, py, -8.4, rot=a*3), pick(['#4f9a4a', '#6db257', '#3f8444']))
            if q > .25: [B(cloth(), True).add(tr((ball(1, 9)[0]*np.array([R_*.11, R_*.05, 1.6]), ball(1, 9)[1]), px+math.cos(t)*R_*.09, py+math.sin(t)*R_*.09, -5.6, rot=t), '#ffd3e4') for t in np.arange(7)*TAU/7]; el(px, py, -4.4, R_*.05, R_*.05, 2, '#ffe07a', n=8)
        for k in range(9): t = R_+.35*k; px, py = pol(gx, gy, t, R_*1.02); [B(leaf(), True).add(tube([(px+e, py+f, -8), (px+e*1.8+math.cos(t)*5, py+f*1.8+math.sin(t)*5, 20+6*RNG.random())], 1.5, 6, .4), pick(['#5c8f3c', '#7fae4c'])) for e, f in ((-3, 1), (0, -3), (3, 2))]; k % 2 == 0 and B(cloth(), True).add(tube([(px+math.cos(t)*4, py+math.sin(t)*4, 20), (px+math.cos(t)*7, py+math.sin(t)*7, 29)], 2.3, 8), '#6e4527')
    def pasarela(L):
        for s in (-1, 1): B(wood(), True).add(tube([(-L/2-6, s*17, 3), (L/2+6, s*17, 3)], 5, 8), '#6a4626')
        for i in range(int(L/12)): B(wood()).add(tr(cbox(10.6, RNG.uniform(46, 54), 5, 1.6), -L/2+6+i*12, RNG.gauss(0, 1.6), 6, rot=RNG.gauss(0, .03)), pick(['#b98a55', '#a5763f', '#c99c68', '#8f6a44'], .08))
    cruces(pasarela); FIG = [lambda: costillar('#e4d9c0'), lambda: barca('#8a4a3a', '#a87c4e', lambda: (matas(NR.uniform(-62, 62, 60), NR.uniform(-17, 17, 60), 9, HO, ['#ffffff', '#ff9ac8', '#ffe14a'], k=5, kp=6))), lambda: menhires('#8f8a80', '#8ff0d8'), lambda: tronco(HO), lambda: costillar('#d8ccb0')]
    for (x, y), f in zip(SITIOS, FIG[:4]): grupo(f, x, y, gz(x, y), RNG.uniform(-.7, .7))
def tronco(HO):   # árbol caído, hueco y con setas
    w = mat('corteza', .95, noise=.25, nscale=3, bump=.6, bscale=16, streak=None); B(w, True).add(tr(tube(cur([(-110, 0, 16), (-20, 6, 17), (90, -4, 14)], 3), 21, 18, 15), 0, 0, 0), '#6a4a30'); [B(w, True).add(tube(cur([(-108, s*6, 16), (-132, s*26, 18), (-150, s*(30+8*k), 4)], 2), 7-k, 9, 2), '#5c3f28') for k, s in enumerate((-1, 1, -.4, .5))]
    B(wood(), True).add(tr(cyl(14, 2, 24, .5), 92, -4, 14, tilt=('Y', 1.5708)), '#d8b078'); [B(w, True).add(tube(cur([(x, 0, 20), (x+16, s*40, 26), (x+34, s*72, 18)], 2), 7, 9, 2), '#6a4a30') for x, s in ((-20, 1), (34, -1))]
    [B(gloss(), True).add(tr(lathe([(1, 0), (r, 1), (r*.8, r*.4), (.4, r*.6)], 18), x, y, 30+r*.1), c) for x, y, r, c in ((-60, 8, 9, '#e8943a'), (-48, -4, 7, '#f0a84a'), (-72, -7, 6, '#e8943a'), (10, 6, 8, '#f0b45a'), (22, -5, 6, '#e8943a'))]; bola = 26; [el(-90+i*7+RNG.gauss(0, 3), RNG.gauss(0, 12), 31+RNG.gauss(0, 2), 8, 6, 3, pick(['#5f9a3c', '#7ab648', '#4a8234']), cloth(), n=9) for i in range(bola)]
def briz_en(X, Y, c, Hh, w=2.5):   # briznas en puntos dados
    n = len(X); z = M.hf(X, Y); h = NR.uniform(*Hh, n); a = NR.uniform(0, TAU, n); lean = NR.uniform(.35, 1, n)*h; w = w*NR.uniform(.7, 1.3, n); ca, sa = np.cos(a), np.sin(a); V = np.empty((n, 3, 3)); V[:, 0] = np.c_[X-sa*w, Y+ca*w, z]; V[:, 1] = np.c_[X+sa*w, Y-ca*w, z]; V[:, 2] = np.c_[X+ca*lean, Y+sa*lean, z+h]
    c = [lin(q) for q in c]; k = np.clip(.5+NR.normal(0, .28, n), 0, 1)[:, None]; C = c[0]*(1-k)+c[1]*k; C = np.where((NR.random(n) < .2)[:, None], c[2], C)*NR.uniform(.85, 1.15, n)[:, None]; C3 = np.repeat(C, 3, 0); C3[0::3] *= .7; C3[1::3] *= .7; nz = np.repeat(np.c_[ca*.35, sa*.35, np.ones(n)], 3, 0); nz /= np.linalg.norm(nz, axis=1, keepdims=True); B(leaf(), True).add((V.reshape(-1, 3), np.arange(3*n), np.full(n, 3)), C3, normals=nz)
def dulce():
    COLS = ['#f472b6', '#fde047', '#60a5fa', '#4ade80', '#ffffff', '#fb923c']; ag = charcos(12, water('sirope', '#8c0f34', '#f0587e', '#ffd8e4', scale=1.5, wave=.2), 'agua', ['#f8c0d8', '#fff0f6', '#f490b8'], sd=8); choc = lambda: mat('choco', .34, noise=.14, nscale=2, bump=.1, bscale=14, coat=.35, ao=.6)
    slab(TODO.difference(ag), -14, -6, '#5a2e16', choc(), 0); shapely.prepare(ag); fu = ag.buffer(4); shapely.prepare(fu)
    # glaseado que rebosa de cada charco y cae sobre las onzas: anillo de goterones con el canto redondo
    gl = mat('glasa', .22, noise=.05, nscale=3, coat=.9, ao=.5, trans=.15)
    for n_, u in enumerate(polys(ag)):
        ex = u.exterior if u.exterior.is_ccw else u.exterior.reverse(); K_ = max(90, int(ex.length/9)); bo = [ex.interpolate(k/K_, normalized=True) for k in range(K_)]; V, Fq = [], []; m_ = 12; vu = max(3, round(ex.length/70))
        for k, p_ in enumerate(bo):
            a_, b_ = bo[(k+3) % K_], bo[k-3]; dx, dy = a_.y-b_.y, b_.x-a_.x; l = math.hypot(dx, dy) or 1; q_ = k*TAU/K_; g_ = 13+8*max(0, math.sin(q_*vu+n_+1.4*math.sin(q_*3)))**1.6*(1+.5*math.sin(q_*5+n_*3))+2.5*math.sin(q_*vu*.62+n_*2)
            for j_ in range(m_): e = j_/(m_-1); d_ = -9+(g_+13)*e; V.append((p_.x+dx/l*d_, p_.y+dy/l*d_, -8+17*math.sin(math.pi*min(1, e*1.02))**.55))
        for k in range(K_): Fq += [[k*m_+j_, k*m_+j_+1, ((k+1) % K_)*m_+j_+1, ((k+1) % K_)*m_+j_] for j_ in range(m_-1)]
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
    lib = TODO.buffer(-50).difference(fu.buffer(26)).difference(hueco(104))
    for i, (x, y) in enumerate(dispersa(lib, 150, 96, 3)):
        k = i % 6; c = RNG.choice(COLS[:4]+COLS[5:]); a = RNG.uniform(0, TAU)
        if k == 0: B(gloss(), True).add(tr(tube([(0, 0, 3), (58, 0, 3)], 2.6, 9), x, y, 3, rot=a), '#fff6ee'); grupo(lambda: (B(gloss(), True).add(tr(cyl(19, 9, 34, 3), 0, 0), c), B(gloss(), True).add(tube([(math.cos(q*.42)*q*.62, math.sin(q*.42)*q*.62, 9.4) for q in range(3, 27)], 1.7, 7), '#ffffff')), x, y, 3)   # piruleta
        elif k == 1: grupo(lambda: (el(0, 0, 8, 12, 9, 8, c), [B(cloth(), True).add(prism([(s*11, -2), (s*24, -9), (s*22, 0), (s*24, 9), (s*11, 2)], 5, 8, 1), mix(c, '#ffffff', .35)) for s in (-1, 1)], [B(gloss(), True).add(tr(torus(9.2, 1.1, 24, 6), q, 0, 8, tilt=('Y', 1.57), s=(1-abs(q)*.03)), '#ffffff') for q in (-5, 0, 5)]), x, y, 3, a)   # caramelo envuelto
        elif k == 2: B(mat('goma', .3, noise=.06, coat=.3, ao=.4, trans=.3), True).add(tr(lathe([(15, 0), (15, 4), (12, 14), (8, 19), (3, 21)], 26), x, y, 3), c); [el(*pol(x, y, RNG.uniform(0, 6), RNG.uniform(3, 14)), RNG.uniform(10, 19), .9, .9, .9, '#fff', n=6) for _ in range(22)]   # gominola azucarada
        elif k == 3: grupo(lambda: [B(gloss(), True).add(g_, q_) for g_, q_ in striped([(math.cos(q)*14-14, math.sin(q)*14-24, 6) for q in np.linspace(3.1, 0, 12)]+[(0, q, 6) for q in range(-18, 36, 6)], 4.6, '#ffffff', '#e23b4e')] if 0 else (B(gloss(), True).add(tube([(math.cos(q)*13-13, -math.sin(q)*13-20, 6) for q in np.linspace(3.1, 0, 12)]+[(0, q, 6) for q in range(-14, 36, 6)], 4.8, 10), '#ffffff'), [B(gloss(), True).add(tr(torus(4.7, 1.3, 16, 6), 0, q, 6, tilt=('X', 1.57), rot=.25), '#e23b4e') for q in range(-16, 36, 7)], [B(gloss(), True).add(tr(torus(4.7, 1.3, 16, 6), math.cos(q)*13-13, -math.sin(q)*13-20, 6, tilt=('X', 1.57), rot=-q), '#e23b4e') for q in (.5, 1.1, 1.7, 2.3, 2.9)]), x, y, 3, a)   # bastón
        elif k == 4: [(B(cloth(), True).add(tr(cyl(9, 11, 22, 3), x+u, y+v, 3), pick(['#ffffff', '#ffd6e6', '#fff4d0'], .02))) for u, v in ((0, 0), (17, 7), (4, 18))]   # nubes de azúcar
        else: B(mat('galleta', .85, noise=.16, bump=.4, bscale=26), True).add(tr(cyl(21, 7, 30, 3), x, y, 3), '#d09a5a'); [el(x+RNG.gauss(0, 8), y+RNG.gauss(0, 8), 10, 2.7, 2.7, 2, '#3a1c0c', n=8) for _ in range(9)]   # galleta con pepitas
    gof = mat('barquillo', .75, noise=.14, bump=.3, bscale=20, ao=.5)
    def oblea(L): B(gof).add(tr(cbox(L+18, 52, 5, 1.5), 0, 0, 2), '#d99a52'); B(gloss(), True).add(tr(cbox(L+14, 48, 5, 1), 0, 0, 7), '#ffe0ec'); B(gof).add(tr(cbox(L+18, 52, 5, 1.5), 0, 0, 12), '#e6ac62'); [B(gof).add(tr(cbox(2.6, 52, 2.4, .8), x, 0, 16.6), '#c4823e') for x in np.arange(-L/2, L/2+1, 13)]; [B(gof).add(tr(cbox(L+18, 2.6, 2.4, .8), 0, y, 16.6), '#c4823e') for y in (-19, -6.5, 6.5, 19)]
    cruces(oblea)
    def donut():
        B(gof, True).add(tr(torus(62, 32, 70, 22, .8), 0, 0, 22), '#d8a05a'); A = np.linspace(0, TAU, 90, endpoint=False); V = []; F_ = []; m_ = 14
        for k, a in enumerate(A):
            o = 1+.13*math.sin(a*7)+.08*math.sin(a*11+1)
            for j_ in range(m_): e = -1.25*o+2.5*o*j_/(m_-1); rr_ = 62+math.sin(e)*34; V.append((math.cos(a)*rr_, math.sin(a)*rr_, 22+math.cos(e)*28.5))
        for k in range(90): F_ += [[k*m_+q, ((k+1) % 90)*m_+q, ((k+1) % 90)*m_+q+1, k*m_+q+1] for q in range(m_-1)]
        B(gl, True).add((np.array(V), np.array(F_)), '#ff7ab4')
        for _ in range(170): a, e = RNG.uniform(0, TAU), RNG.uniform(-.8, .8); rr_ = 62+math.sin(e)*34; B(gloss(), True).add(tr(tube([(-5, 0, 0), (5, 0, 0)], 1.9, 7), math.cos(a)*rr_, math.sin(a)*rr_, 23+math.cos(e)*29, rot=RNG.uniform(0, 3)), RNG.choice(COLS))
    def helado_caido():
        slab(irreg(Point(-66, 4).buffer(52), -12, 14, 3, 14, 5), -2, 5, '#fff0f6', gl, 2.5); grupo(lambda: (B(gof, True).add(tr(lathe([(38, 0), (36, 6), (3, 118), (.5, 122)], 34), 0, 0, 0, tilt=('Y', 1.42)), '#dc9c54'), [B(gof, True).add(tube([(4+118*u, math.cos(q+s*u*2.2)*(39-36*u), 6+math.sin(q+s*u*2.2)*(39-36*u)) for u in np.linspace(0, .95, 14)], 1.7, 6), '#b87434') for q in np.linspace(0, TAU, 9)[:-1] for s in (-1, 1)]), -30, 0, 26)
        [B(gl, True).add(tr(ball(r_, 30), x, y, z), c) for x, y, z, r_, c in ((-52, 0, 24, 42, '#fff4dc'), (-92, 10, 16, 36, '#ff9cc4'))]; el(-104, -2, 44, 10, 10, 10, '#d8203c'); B(wood(), True).add(tube([(-104, -2, 52), (-112, -14, 66)], 1.3, 6), '#4a7a2a')
    def tarta():
        s_ = lambda r0, k=0: Polygon([(0, 0)]+[(math.cos(a)*r0, math.sin(a)*r0) for a in np.linspace(-.36, .36, 16)]).buffer(-k); biz = mat('bizcocho', .95, noise=.2, bump=.5, bscale=20)
        def en(): [B(biz).add(prism(s_(170), z, z+15, 1.5), c) for z, c in ((0, '#f0c878'), (21, '#f0c878'))]; [B(gloss(), True).add(prism(s_(171, -1), z, z+6, 1.5), c) for z, c in ((15, '#d8324e'), (36, '#fff2f6'))]; [B(gl, True).add(tr(lathe([(11, 0), (12, 5), (8, 11), (4, 15), (.6, 19)], 20), math.cos(a)*r0, math.sin(a)*r0, 42), '#fff6fa') for r0, a in ((154, -.24), (156, 0), (154, .24), (112, 0))]; el(112, 0, 66, 12, 12, 11, '#d8203c'); [B(gloss(), True).add(tr(tube([(-4, 0, 0), (4, 0, 0)], 1.6, 6), *pol(0, 0, RNG.uniform(-.26, .26), RNG.uniform(50, 140)), 43, rot=RNG.uniform(0, 3)), RNG.choice(COLS)) for _ in range(46)]
        B(gloss(), True).add(tr(cyl(104, 4, 60, 2), 0, 0, 0), '#f4f8ff'); B(gloss(), True).add(tr(torus(84, 1.4, 60, 6), 0, 0, 4), '#7ac0f0'); grupo(en, -92, 0, 4)
    for (x, y), f in zip(SITIOS, (donut, tarta, helado_caido, lambda: grupo(donut, 0, 0, 0, 1, .8))): grupo(f, x, y, 3, RNG.uniform(-.8, .8))
def brasas():
    from shapely import STRtree
    PO = ['#3a302e', '#2c2422', '#4a3e3a', '#221a1a']; mz = lava('lavas', 1.5, 1.1, mid='#c4360c'); ag = charcos(12, mz, 'lava', PO, r=(30, 74), sd=6, sur=.95); fu = ag.buffer(8); shapely.prepare(fu); lib = TODO.difference(fu); f1 = lambda g, s_, sd: float(fnoise(np.array([g.centroid.x]), np.array([g.centroid.y]), s_, sd)[0])
    slab(TODO.difference(ag), -20, -9, '#ffffff', lava('grietas', .55, .8, crust='#1c0a06', mid='#6a1a06', core='#ffa040'), 0); BA = manchas(8, 5, lib)
    # placas de tamaño y color según el sitio: junto a la lava, chicas y tostadas; lejos, grandes y frías, con la junta apagada
    R_ = random.Random(44); Q_ = []; ks = {}
    for _ in range(16000):
        x, y = R_.uniform(-80, W+80), R_.uniform(-80, H+80); s_ = 74+46*float(fnoise(np.array([x]), np.array([y]), .0031, 21)[0]); s_ = min(max(s_, 40), 132); c_ = (int(x//140), int(y//140))
        if all((x-u)**2+(y-v)**2 > (min(s_, t)*.9)**2 for a in (-1, 0, 1) for b in (-1, 0, 1) for u, v, t in ks.get((c_[0]+a, c_[1]+b), ())): ks.setdefault(c_, []).append((x, y, s_)); Q_.append((x, y))
    from scipy.spatial import Voronoi
    v = Voronoi(Q_); CE = [q for q in (Polygon(v.vertices[r]) for r in v.regions if r and -1 not in r) if q.area < 40000 and q.intersects(TODO)]; T_ = [[] for _ in range(4)]; FR = []
    for q in CE:
        d = q.centroid.distance(ag); n = f1(q, .0042, 31)+.25*R_.gauss(0, 1); T_[0 if d < 46 else 1 if n > .28 else 2 if n > -.3 else 3].append(q)
        if d > 70 and f1(q, .0036, 52) > .02: FR.append(q)
    slab(unary_union([q.buffer(2.5) for q in FR]).difference(ag.buffer(40)), -10, -7.6, '#38221c', soil(), 0); li = lib.difference(BA).simplify(3.5)
    def orilla_(q, z1, C_):   # placa que da a la lava: su canto es cóncavo, así que se triangula (como una sola cara salía negra)
        for p in polys(q.intersection(li).buffer(-4, join_style=2).buffer(1.5, quad_segs=1).simplify(.6)):
            if p.area < 60: continue
            co = pick(C_, .09); m = stone()
            for t in shapely.constrained_delaunay_triangles(p).geoms: c = np.array(t.exterior.coords[:-1]); u, w_ = c[1]-c[0], c[2]-c[0]; c = c if u[0]*w_[1]-u[1]*w_[0] > 0 else c[::-1]; B(m).add((np.c_[c, np.full(3, z1)], [[0, 1, 2]]), co)
            c = np.array(shapely.geometry.polygon.orient(p, 1).exterior.coords[:-1]); n = len(c); B(m).add((np.concatenate([np.c_[c, np.full(n, -3)], np.c_[c, np.full(n, z1)]]), [[i, (i+1) % n, n+(i+1) % n, n+i] for i in range(n)]), co)
    bo_ = li.boundary; shapely.prepare(bo_)
    for k_, C_ in enumerate((['#5a342a', '#6a3c2e', '#4a2a24', '#7a4430'], ['#a86844', '#94583c', '#b4764e', '#865036'], ['#8a5038', '#7a4430', '#965a40', '#704032'], ['#5c3c38', '#6a4640', '#4e3432', '#755048'])):
        [orilla_(q, 8+R_.uniform(-2, 2), C_) for q in T_[k_] if bo_.intersects(q)]; T_[k_] = [q for q in T_[k_] if not bo_.intersects(q)]
    for cs_, C_ in zip(T_, (['#5a342a', '#6a3c2e', '#4a2a24', '#7a4430'], ['#a86844', '#94583c', '#b4764e', '#865036'], ['#8a5038', '#7a4430', '#965a40', '#704032'], ['#5c3c38', '#6a4640', '#4e3432', '#755048'])): stones(cs_, li, -1, 9, C_, 5, 3.4, uneven=3.4)
    slab(BA.buffer(-2), -9, -2, '#1c1514', soil(), 0); cobbles(BA.buffer(-2), 46, -3, 13, ['#4e413f', '#3e3331', '#5c4c48', '#352b2a'], gap=2.6, b=4, uneven=6)   # coladas de basalto ya frías
    # ceniza que el viento ha posado: lomos largos que tapan las placas
    shapely.prepare(BA); mas = lambda X, Y: np.clip((shapely.distance(ag, shapely.points(X, Y))-34)/60, 0, 1)*np.clip((np.hypot(X-CX, Y-CY)-250)/90, 0, 1)
    def ceniza(X, Y): u, w_ = X*.9+Y*.42, -X*.42+Y*.9; k = fnoise(u*.55, w_, .0062, 63, 4)*mas(X, Y)-.3+.11*fnoise(u*.32, w_, .045, 71, 3)+.07*fnoise(u*.4, w_, .13, 73, 2)+NR.normal(0, .012, np.shape(X)); k = np.where(mas(X, Y) <= 0, -1, k); return -14+26*sm(np.clip((k+.05)/.1, 0, 1))+np.clip(k, 0, 1)*(10+9*fnoise(u*.4, w_, .02, 9, 3))+.9*np.sin(w_*.15+4*fnoise(X, Y, .009, 5, 2))*np.clip(k*6, 0, 1)
    terrain(-20, -20, W+20, H+20, 3, ceniza, lambda X, Y, Z: ramp(np.clip((Z-4)/18, 0, 1)+NR.normal(0, .03, np.shape(X)), [(0, '#5a4640'), (.3, '#766058'), (.65, '#94807a'), (1, '#b4a298')]), mat('ceniza', .95, noise=.16, nscale=4, bump=.3, bscale=22, ao=.3)); ob = mat('obsidiana', .5, noise=.15, ao=.4)
    zz = lambda x, y: max(9 if BA.contains(Point(x, y)) else 6.5, float(ceniza(np.array([x]), np.array([y]))[0])-1.5)
    def resto(x, y):   # agujas, piedras, respiradero, árbol abrasado, vidrio volcánico o huesos
        k = RNG.random(); Z = 0
        if k < .26: [B(stone()).add(tr(aguja(RNG.uniform(16, 40), RNG.uniform(6, 13), 6, .5), x+RNG.gauss(0, 11), y+RNG.gauss(0, 11), -4, tilt=('X', RNG.uniform(-.3, .3)), rot=RNG.uniform(0, 6)), pick(PO)) for _ in range(5)]
        elif k < .46: rocas([(x+RNG.gauss(0, 12), y+RNG.gauss(0, 12), RNG.uniform(7, 19)) for _ in range(3)], PO)
        elif k < .60: B(stone(), True).add(tr(lathe([(26, -4), (17, 9), (12, 15), (9, 15), (7, 9)], 18), x, y, 0), '#3a2c28'); B(glow(5), True).add(tr(cyl(8, 2, 18, .4), x, y, 8), '#ff8a2a'); [el(x+math.cos(a)*22, y+math.sin(a)*22, 1, 4, 3, 2, '#e8b84a', cloth(), n=8) for a in (RNG.uniform(0, 6) for _ in range(7))]   # respiradero con costras de azufre
        elif k < .76:   # árbol abrasado y caído, con ascuas en las grietas
            a = RNG.uniform(0, TAU); L = RNG.uniform(58, 84); w0 = '#2a2020'; w1 = '#3a2c2a'; q = a; T0 = [(x, y, 6)]
            for i in range(5): q += RNG.uniform(-.22, .22); u, v_, _ = T0[-1]; T0.append((*pol(u, v_, q, L/5), 7+2*math.sin(i)))
            B(wood(), True).add(tube(cur(T0, 3), 7.4, 11, 1.6), w0); s_ = RNG.choice((-1, 1))
            for i in (1, 2, 3, 4):   # ramas a un lado y a otro, cada vez más cortas y con su horquilla
                u, v_, _ = T0[i]; s_ = -s_; b = a+s_*RNG.uniform(.55, .95); l = L*(.46-.07*i)*RNG.uniform(.8, 1.2); m1 = pol(u, v_, b, l*.55); e1, e2 = pol(*m1, b-s_*.3, l*.5), pol(*m1, b+s_*.45, l*.36)
                B(wood(), True).add(tube(cur([(u, v_, 8), (*m1, 10), (*e1, 6)], 3), 3.4-.4*i, 8, .5), w0); B(wood(), True).add(tube([(*m1, 10), (*e2, 7)], 1.8-.2*i, 7, .4), w1)
            [B(wood(), True).add(tube([(x, y, 5), (*pol(x, y, a+math.pi+e, RNG.uniform(11, 18)), 0)], 4, 8, .8), w0) for e in (-.9, -.3, .35, 1)]
            for t in (.22, .5): i = int(t*5); (u, v_, _), (u2, v2, _) = T0[i], T0[i+1]; B(glow(1.6), True).add(tube(cur([(u, v_, 13), ((u+u2)/2+RNG.gauss(0, 1.6), (v_+v2)/2+RNG.gauss(0, 1.6), 13.4), (u2, v2, 12)], 3), .7, 5, .2), '#ff6a1a')
        elif k < .88: [B(ob).add(tr(aguja(RNG.uniform(20, 46), RNG.uniform(6, 12), 5, .6), x+RNG.gauss(0, 10), y+RNG.gauss(0, 10), -4, tilt=('X', RNG.uniform(-.7, .7)), rot=RNG.uniform(0, 6)), pick(['#241a2c', '#1c1620', '#38243a'])) for _ in range(7)]
        else:
            for _ in range(4): u, v_ = x+RNG.gauss(0, 14), y+RNG.gauss(0, 14); q = RNG.uniform(0, 6); L = RNG.uniform(7, 12); B(cloth(), True).add(tube([(u-math.cos(q)*L, v_-math.sin(q)*L, 2.4), (u+math.cos(q)*L, v_+math.sin(q)*L, 2.4)], 1.9, 8), '#d8c4a4'); [el(u+e*math.cos(q)*L+f*math.sin(q)*2, v_+e*math.sin(q)*L-f*math.cos(q)*2, 2.8, 2.7, 2.7, 2.3, '#e4d2b2', cloth(), n=9) for e in (-1, 1) for f in (-1, 1)]
    for x, y in dispersa(TODO.buffer(-30).difference(fu.buffer(18)).difference(hueco(128)).difference(BA.boundary.buffer(30)), 120, 96, 4): grupo(lambda: resto(x, y), 0, 0, zz(x, y), 0)
    [el(x, y, zz(x, y)+RNG.uniform(1, 9), 1.5, 1.5, 1.5, RNG.choice(['#ff9a3a', '#ffd86a']), glow(5), n=6) for x, y in ((RNG.uniform(0, W), RNG.uniform(0, H)) for _ in range(700))]
    def lajas(L):   # paso de columnas de basalto, prietas y a distinta altura, con el canto encendido por debajo
        a = 11.6; h_ = a*math.sqrt(3)
        for i in range(-6, 7):
            for k in range(-2, 3):
                x, y = i*a*1.5, k*h_+(i % 2)*h_/2
                if abs(y) > 31+4*math.sin(i*1.7) or abs(x) > L/2+6*math.cos(k*2.1): continue
                z = 19+RNG.uniform(-3, 3)-(abs(y) > 20)*RNG.uniform(2, 6); B(stone()).add(tr(cyl(a*.97, z+16, 6, 1.6), x, y, -16, rot=0), pick(['#4e4340', '#5a4e4a', '#433936', '#665853']))
    cruces(lajas)
    def yunque():   # la fragua de los gigantes: yunque y martillo olvidados
        mt = mat('hierro', .45, .7, noise=.2, bump=.15, bscale=20); B(mt).add(tr(cbox(92, 50, 26, 6), 0, 0, -2), '#4a4448'); B(mt).add(tr(cbox(60, 36, 22, 4), 0, 0, 24), '#3c363c'); B(mt).add(tr(cbox(124, 54, 20, 6), 6, 0, 44), '#5c565e'); B(mt, True).add(tr(lathe([(25, 0), (22, 16), (13, 42), (2, 62)], 26), -54, 0, 54, tilt=('Y', -1.5708)), '#5c565e'); B(glow(2.4)).add(tr(cbox(58, 9, 4, 1), 14, 2, 64, rot=.2), '#ff9a3a')
        B(wood(), True).add(tube([(-60, 78, 8), (70, 92, 10)], 6.5, 12), '#5a3a26'); B(mt).add(tr(cbox(34, 66, 32, 6), 80, 93, -2, rot=.11), '#6a646c')
    SITIOS.sort(key=lambda p: -Point(p).distance(ag))   # el dragón, donde más sitio hay para sus alas
    for (x, y), f in zip(SITIOS, (lambda: (costillar('#e0c49a', 2, True), alas('#d8bc90', 2)), lambda: columnas('#5a4a48', '#ff8a2a'), yunque, lambda: menhires('#4a3c3a', '#ff7a1a'), lambda: espadon('#ff8a2a'))): grupo(f, x, y, max(6, zz(x, y)+1), RNG.uniform(-.7, .7))
def sombras():
    PN = ['#3a3550', '#2c293e', '#474062', '#332d4a', '#3d3a4e', '#28243a']; ag = charcos(9, water('nocturna', '#3410a8', '#a06cff', '#ecdcff', scale=1.9), 'agua', ['#34363f', '#2a2c36', '#3e404c', '#24252e'], sd=9); fu = ag.buffer(8); shapely.prepare(fu); slab(TODO.difference(ag), -20, -8, '#0c0716', soil(), 0); Z = 9
    # plazoletas con un sello grabado: disco de losas en cuña, aro de latón oscuro y trazos de luz violeta hundidos en la piedra
    SE = [p for p in dispersa(TODO.buffer(-150).difference(fu.buffer(125)).difference(Point(IX, IY).buffer(160)).difference(hueco(230)), 3, 640, 3)]; plz = unary_union([Point(p).buffer(112) for p in SE]) if SE else Point(-999, -999).buffer(1)
    MU = manchas(8, 9, TODO.difference(fu).difference(plz.buffer(10))); shapely.prepare(MU); slab(TODO.difference(ag), -8, 3.4, '#2a2148', soil(), 0); slab(MU, 2, Z+1, '#1c3440', soil(), 0); X, Y = NR.uniform(0, W, 26000), NR.uniform(0, H, 26000); o = shapely.contains_xy(MU.buffer(4), X, Y); matas(X[o], Y[o], NR.uniform(8, 15, o.sum()), ['#1c4a4c', '#23605a', '#2f7a6a', '#34407a'], k=6); X, Y = pts_in(MU.buffer(-8), 620); matas(X, Y, 9, ['#2f7a6a'], ['#7df0d0', '#a8c8ff', '#d8a8ff'], k=3, kp=5, alto=1.4)
    cobbles(TODO.difference(fu).difference(plz.buffer(3)).difference(MU), 88, 0, Z, PN, gap=5, b=3); lib = TODO.buffer(-40).difference(fu.buffer(22)).difference(plz.buffer(26)).difference(hueco(118)); luz = glow(1.5)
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
    def losas_(L): [B(stone()).add(tr(cbox(27, 54, 8, 2.4), x, 0, 3, rot=RNG.gauss(0, .04)), pick(PN[2:3]+['#544c70'])) for x in np.arange(-L/2, L/2+1, 29)]; [(B(cloth(), True).add(tr(cyl(4.4, 15, 14, 1.2), x, y, 9), '#e6dcc8'), el(x, y, 29, 2, 2, 4.4, '#8affc0', glow(2.4), n=8)) for x in (-L/2-4, L/2+4) for y in (-32, 32)]
    cruces(losas_)
    def libro():   # grimorio enorme abierto, con los renglones encendidos
        cu = mat('cuero', .6, noise=.2, bump=.3, bscale=30); [B(cu).add(tr(cbox(96, 128, 7, 2), s*50, 0, 0), '#4a1e4a') for s in (-1, 1)]; [B(gold(), True).add(tr(ball(6, 14, True), s*90, y, 6), '#d8b054') for s in (-1, 1) for y in (-56, 56)]
        for s in (-1, 1):
            X_ = np.linspace(0, 90, 16); zf = lambda x: 9+13*math.sin(min(1, x/90)*math.pi*.92)**.8; V = [(s*(x+2), y, zf(x)) for x in X_ for y in (-58, 58)]; F_ = [[2*k, 2*k+1, 2*k+3, 2*k+2] if s < 0 else [2*k, 2*k+2, 2*k+3, 2*k+1] for k in range(15)]; B(cloth(), True).add((np.array(V), np.array(F_)), '#e8dcc0')
            for r_ in range(8): L = RNG.uniform(.6, .95); y = -44+r_*12.5; x0 = 14; B(glow(1.3), True).add(tube([(s*(x+2), y, zf(x)+1) for x in np.linspace(x0, x0+66*L, 9)], 1.5, 5), '#9a6af4' if r_ else '#5fe0a8')
        [B(luz, True).add(tube([(*pol(-46, 0, k*TAU/5*2+.3, 24), 24), (*pol(-46, 0, (k+1)*TAU/5*2+.3, 24), 24)], 1.4, 6), '#c8a8ff') for k in range(5)]; B(cloth(), True).add(tube(cur([(2, 50, 16), (6, 74, 12), (-4, 92, 5)], 2), 3, 7), '#d8324e')
    def tumbas():
        for x, y, g in ((-72, -34, 0), (0, -42, 1), (72, -34, 2), (-52, 48, 2), (40, 46, 0)):
            slab(sbox(x-19, y-6, x+19, y+50), -3, 6, '#241f38', soil(), 3); matas(x+NR.uniform(-16, 16, 10), y+NR.uniform(4, 46, 10), 8, ['#2a5a4a', '#3a7a5a'], ['#b8f0ff', '#e0c8ff'], k=5, kp=5); q = Point(0, 0).buffer(17).union(sbox(-17, 0, 17, 16)); B(stone()).add(tr(prism(q, 0, 11, 3), x, y-22, 4, rot=RNG.gauss(0, .07)), pick(['#6a6484', '#5a5474'])); B(luz, True).add(tr(torus(7, 1.1, 20, 5), x, y-24, 16) if g == 0 else tube([(x-7, y-24, 16), (x+7, y-24, 16)], 1.2, 5) if g == 1 else tube([(x, y-32, 16), (x-6, y-18, 16), (x+6, y-18, 16), (x, y-32, 16)], 1.2, 5), '#a884f4')
    for (x, y), f in zip(SITIOS, (libro, tumbas, lambda: columnas('#6a6488', '#b48cff'), lambda: mano('#d8d0e0', '#b48cff'), lambda: menhires('#5a5474', '#b48cff'))): grupo(f, x, y, Z, RNG.uniform(-.5, .5))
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
        C = ramp(nv(X, Y)+NR.normal(0, .02, np.shape(X)), [(0, '#4a6246'), (.4, '#6a7f58'), (.66, '#8c9a98'), (.72, '#c6d6e4'), (1, '#d8e5ef')]); p_ = np.clip(pisada(X, Y), 0, 1)[..., None]*.6; h_ = np.clip((8-ventisca(X, Y))/12, 0, 1)[..., None]*sm((nv(X, Y)-.7)/.08)[..., None]*.42; b_ = lin('#7fa6cc'); C = C.reshape(*np.shape(X), 3); C = C*(1-h_)+b_*h_; return C*(1-p_)+b_*.8*p_
    def hf_(X, Y):
        h = hs(X, Y)
        for r in M.hoyos: h = np.where(shapely.contains_xy(r, X, Y), -M.hondo, h)
        return h
    terrain(-20, -20, W+20, H+20, 1.7, hf_, tono, mat('suelo', .85, noise=.12, nscale=3, bump=.35, bscale=18, ao=.35), smooth=True); hie = TODO.difference(fu).difference(cam).difference(hueco(100)); shapely.prepare(hie)
    n = 15000; X, Y = NR.uniform(0, W, n), NR.uniform(0, H, n); o = shapely.contains_xy(hie, X, Y) & (nv(X, Y) < .64); matas(X[o], Y[o], NR.uniform(5, 10, o.sum()), ['#5a8248', '#7ca854', '#a8b868'], ['#d8e8ff', '#ffffff', '#ffd8ec'], k=6, kp=5, alto=1.3)
    for i, (x, y) in enumerate(dispersa(hie.buffer(-34), 120, 104, 7)):
        k = i % 4; g0 = gz(x, y)
        if k == 0: rocas([(x+RNG.gauss(0, 14), y+RNG.gauss(0, 14), RNG.uniform(9, 24)) for _ in range(3)], PT); el(x, y, g0+12, 15, 12, 7, '#ffffff', mat('nieve', .95, noise=.04, bump=.4, bscale=40, ao=.2))
        elif k == 1: [B(mat('hielot', .1, noise=.16, coat=.8, ao=.35)).add(tr(aguja(RNG.uniform(20, 44), RNG.uniform(5, 10)), x+RNG.gauss(0, 10), y+RNG.gauss(0, 10), g0-4, rot=RNG.uniform(0, 6), tilt=('X', RNG.uniform(.1, .7))), pick(['#bfeefa', '#7cd0e4', '#e8fbff'])) for _ in range(7)]
        elif k == 2: bush(x, y, RNG.uniform(16, 26), g0-4, cols=('#2a5a4a', '#3a7a5e', '#6aa888', '#f2fbff'), leafs=4.4)
        else: B(stone(), True).add(tr(cyl(24, 7+g0+1, 32, 2), x, y, 0), pick(PT)); B(stone(), True).add(tr(torus(17, 2, 36, 7), x, y, g0+8), '#b4c2d2'); B(glow(1.5)).add(prism(star(x, y, 12, 4.6, 6), g0+7.6, g0+9.4, .6), '#6ae0f4')   # losa del templo con copo
    def tempanos(L): [(B(mat('hielot', .1, noise=.16, coat=.8, ao=.35)).add(tr(prism(irreg(Point(0, 0).buffer(22), -4, 4, int(x+700), 13, 3).simplify(1), -8, 6, 3), x, RNG.gauss(0, 4), 0), pick(['#9adcee', '#c4eefa'])), slab(irreg(Point(x+2, 0).buffer(15), -4, 3, int(x+900), 10, 3), 5, 10, '#f2f8ff', mat('nieve', .95, noise=.04, bump=.4, bscale=40, ao=.2), 2)) for x in np.linspace(-L/2, L/2, 4)]
    cruces(tempanos)
    for (x, y), f in zip(SITIOS, (None, lambda: ballena('#e8dcc4', mat('nieve', .95, noise=.04, bump=.4, bscale=40, ao=.2)), lambda: barca('#4a6a8a', '#9a7c5a', lambda: slab(irreg(Point(0, 0).buffer(24), -6, 8, 3, 10, 4), 3, 12, '#f2f8ff', mat('nieve', .95, noise=.04, bump=.4, bscale=40, ao=.2), 3)), lambda: menhires('#8494a8', '#6ae0f4'), lambda: columnas('#c4d2e2', '#6ae0f4'))):
        if f is None: grupo(lambda: columnas('#c4d2e2', '#6ae0f4'), 9e4, 9e4, -4e3, RNG.uniform(-.6, .6)); st, sn = RNG.getstate(), NR.bit_generator.state; grupo(expedicion, x, y, gz(x, y), -.12); RNG.setstate(st); NR.bit_generator.state = sn; continue   # las ruinas de antes se levantan fuera de la foto: así el azar de lo demás no cambia
        grupo(f, x, y, gz(x, y), RNG.uniform(-.6, .6))
# ---------------------------------------------------------------- los castillos (460×400, centro en 230,180). Cada uno con su planta: corona de cristal, tarta de tres pisos, volcán, luna con alas y copo
CW, CH, KX, KY = 460, 400, 230, 180
def ov(a, b=None, n=64): b = b or a; return Polygon([(KX+math.cos(q)*a, KY+math.sin(q)*b) for q in np.linspace(0, TAU, n, endpoint=False)])
def nieve_(): return mat('nievec', .95, noise=.04, bump=.4, bscale=40, ao=.2)
def chapitel(x, y, r, h, muro, tejado, borde, m, cola=2.2, luz_=None, caras=8, mt=None, alm=True, giro=0):   # torre redonda con corona de almenas y tejado en aguja de lados curvos
    B(m, True).add(tr(lathe([(r*1.12, 0), (r, 7), (r*.94, h-10), (r*1.18, h-1), (r*1.18, h+5)], 28), x, y), muro)
    if alm: [B(m).add(tr(cbox(r*.34, r*.26, 7, 1), *pol(x, y, a, r*1.06), h+5, rot=a+1.57), borde) for a in np.linspace(0, TAU, 13)[:-1]]
    P_ = [(r*.98, 0), (r*.7, r*.34*cola), (r*.42, r*.9*cola), (r*.18, r*1.6*cola), (.6, r*2.1*cola)]; B(mt or m).add(tr(lathe(P_, caras), x, y, h+4, rot=giro), tejado); [B(m, True).add(tube([(*pol(x, y, a+giro, q*1.01), h+4.6+z) for q, z in P_], 1.2, 6), borde) for a in np.linspace(0, TAU, caras+1)[:-1]]
    if luz_: el(x, y, h+6+r*2.1*cola, 3.4, 3.4, 3.4, luz_, glow(4))
def lienzo(P_, z0, h, g, m, cols, borde, cerrado=True, paso=15):   # muralla que sigue una línea quebrada, de sillares y con almenas
    n = len(P_)
    for k in range(n if cerrado else n-1):
        a, b = P_[k], P_[(k+1) % n]; L = math.hypot(b[0]-a[0], b[1]-a[1]); an = math.atan2(b[1]-a[1], b[0]-a[0]); q = max(1, round(L/paso))
        for i in range(q):
            t_ = (i+.5)/q; u, v = a[0]+(b[0]-a[0])*t_, a[1]+(b[1]-a[1])*t_; B(m).add(tr(cbox(L/q-.8, g, h, 1.6), u, v, z0, rot=an), pick(cols, .05)); s = -1 if (u-KX)*-math.sin(an)+(v-KY)*math.cos(an) < 0 else 1
            if i % 2 == 0: B(m).add(tr(cbox(L/q*.8, 5, 7, 1.2), u-math.sin(an)*s*(g/2-3), v+math.cos(an)*s*(g/2-3), z0+h, rot=an), borde)
def porton(y, w, h, m, muro, luz_):   # puerta al sur
    B(m).add(tr(cbox(w+22, 24, h, 4), KX, y), muro); B(glow(2.6)).add(tr(cbox(w, 5, h*.62, 1), KX, y+13, 2), luz_); [B(m).add(tr(cbox(8, 8, 8, 1.4), KX+x, y+q, h), mix(muro, '#ffffff', .3)) for x in np.linspace(-w/2-6, w/2+6, 4) for q in (-7, 8)]
def puente_f(ob):   # puente del castillo de Fuego: losas de basalto partidas con brasa viva en las grietas, bordillo de sillares y cadenas entre postes con ascua
    r0 = RNG.getstate(); seed(911); x0, y0, L = KX, KY+92, 112; br = glow(3); slab(sbox(x0-25, y0-4, x0+25, y0+L-3), .4, 2.4, '#5a1a0c', soil(), 1); [slab(irreg(circle(x0+RNG.uniform(-22, 22), y0+RNG.uniform(4, L-12), RNG.uniform(5, 11), 14), -2.5, 3, i+3, 8, 3).intersection(sbox(x0-25, y0-3, x0+25, y0+L-4)), 2.2, 3.2+i*.02, *c, .2) for i in range(26) for c in [RNG.choice([('#e8480e', glow(1.6)), ('#c2340a', glow(1.2)), ('#ff8420', br)])]]; mb = mat('basalto_p', .8, noise=.42, nscale=9, bump=.9, bscale=26, ao=.6); y = y0-2; k = 0
    while y < y0+L-6:   # cada hilada, dos o tres piedras de ancho distinto partidas en trozos
        h = RNG.uniform(17, 24); c = sorted([RNG.uniform(-9, 9)] if k % 2 else [RNG.uniform(-14, -6), RNG.uniform(6, 14)]); X = [-26, *c, 26]
        for a, b in zip(X, X[1:]):
            q = sbox(x0+a+.45, y+.45, x0+b-.45, y+h-.45); px, py = RNG.uniform(a+4, b-4), RNG.uniform(3, h-3); t = RNG.uniform(.5, 2.6); g = LineString([(x0+px+math.cos(t)*40, y+py+math.sin(t)*40), (x0+px+RNG.uniform(-2, 2), y+py), (x0+px-math.cos(t+.5)*40, y+py-math.sin(t+.5)*40)]).buffer(.45)
            for p in polys((q.difference(g) if RNG.random() < .7 else q).buffer(-1).buffer(.8, 2)): p.area > 14 and B(mb).add(prism(p.simplify(.3), 0, 7.4+RNG.uniform(-1, 1.6), 1.6), pick(['#5a474a', '#463639', '#6a5452', '#3c3034'], .07))
        y += h; k += 1
    for s in (-1, 1):
        y = y0-2
        while y < y0+L-6: h = RNG.uniform(10, 15); B(mb).add(tr(cbox(7.4, h-1, 13+RNG.uniform(-1.4, 1.6), 1.7), x0+s*28.5, y+h/2, 0, rot=RNG.gauss(0, .05)), pick(['#6e585a', '#54424a', '#7c6460'], .06)); y += h
        P = [y0+6, y0+L/2, y0+L-8]
        for y in P: B(ob).add(tr(cbox(10, 10, 24, 2.4), x0+s*29, y, 0), '#3a2c30'); B(gold(), True).add(tr(cyl(4.6, 3, 12, .8), x0+s*29, y, 23), '#c8863a'); B(glow(4), True).add(tr(ball(3.5, 12), x0+s*29, y, 27), '#ffb040')
        for ya, yb in zip(P, P[1:]):
            for i in range(9): u = (i+.5)/9; B(metal(), True).add(tr(torus(2.3, .75, 10, 6), x0+s*(29+math.sin(math.pi*u)*2.6), ya+5+(yb-ya-10)*u, 20-math.sin(math.pi*u)*5, rot=math.pi/2, tilt=('X', 1.2 if i % 2 else .1)), '#a89a94')
    RNG.setstate(r0)
def castillo():
    if N == 0:   # corona de hielo: el glaciar ha brotado en agujas alrededor de una ciudadela de cristal
        m = mat('hieloc', .14, noise=.2, nscale=2, bump=.12, bscale=9, coat=.7, ao=.5); nv = nieve_(); IC = ['#6ab4e4', '#c8ecfb', '#3f8ed0', '#9ad4f2']
        slab(irreg(ov(166, 112), -8, 8, 5, 26, 7), -6, 6, '#7fbde4', m, 4); slab(irreg(ov(150, 98), -8, 7, 9, 22, 7), 6, 11, '#f4faff', nv, 4)
        for k in range(30):   # la corona: agujas grandes que se abren hacia fuera, más altas al norte
            a = k*TAU/30+RNG.uniform(-.07, .07); s_ = .5-.5*math.sin(a); x, y = KX+math.cos(a)*(148+6*(k % 2)), KY+math.sin(a)*(96+5*(k % 2))
            if abs(x-KX) < 44 and y > KY: continue
            for q in range(2): B(m).add(tr(aguja(RNG.uniform(26, 38)+44*s_*(1-.45*q), RNG.uniform(7, 10)+6*s_, 6, .42), x+RNG.gauss(0, 7), y+RNG.gauss(0, 5), 0, rot=a+1.5708+RNG.gauss(0, .16), tilt=('X', RNG.uniform(.34, .8))), pick(IC, .06))
        HE = [(KX+math.cos(a)*112, KY+math.sin(a)*74) for a in np.arange(6)*TAU/6]; lienzo(HE, 8, 32, 16, m, ['#9fd2ee', '#b9e2f6', '#86c2e6'], '#ffffff'); porton(KY+68, 30, 48, m, '#b4def4', '#7ae4ff')
        [chapitel(x, y, 19 if y > KY-5 else 22, 52, '#a8d8f2', '#3a86cc', '#f2fbff', m, 2.3, '#aef0ff') for x, y in HE]
        for a, r_, h_ in ((-2.5, 17, 66), (-1.57, 21, 84), (-.64, 17, 66), (.7, 14, 54), (2.44, 14, 54)): x, y = KX+math.cos(a)*50, KY-4+math.sin(a)*36; chapitel(x, y, r_, h_, '#b4def4', '#4a9cdc', '#f2fbff', m, 2.5, '#aef0ff')
        chapitel(KX, KY-6, 34, 96, '#c0e6f8', '#2f74bc', '#f6fdff', m, 2.1, '#e6fbff', 6); el(KX, KY-6, 96+154, 7, 7, 9, '#bff4ff', glow(3))
        [el(KX+math.cos(a)*r1, KY+math.sin(a)*r1*.66, 12, RNG.uniform(9, 20), RNG.uniform(7, 12), 5, '#ffffff', nv, a, 14) for a in np.linspace(0, TAU, 17)[:-1] for r1 in (RNG.uniform(78, 92),)]
        [B(m).add(tr(cbox(48, 13, 7, 2), KX+RNG.gauss(0, 1.4), KY+92+k*13.4, 4-k*.5, rot=RNG.gauss(0, .03)), pick(['#c8e8f8', '#a8d4ee'])) for k in range(8)]; [B(m).add(tr(aguja(20, 5), KX+s*27, KY+100+k*30, 4), '#d8f4ff') for s in (-1, 1) for k in range(3)]
    if N == 1:   # tarta de tres pisos con torres de cucurucho
        bz = mat('bizcocho', .62, noise=.12, bump=.34, bscale=28, ao=.5); gl = mat('glasa', .22, noise=.05, nscale=3, coat=.9, ao=.5, trans=.15); gf = mat('barquillo', .75, noise=.14, bump=.3, bscale=20, ao=.5); COL = ['#60a5fa', '#fde047', '#4ade80', '#fb7ab0', '#fb923c']
        B(gloss(), True).add(tr(lathe([(.96, 0), (1, 3), (.98, 5)], 70)[:1]+lathe([(.96, 0), (1, 3), (.98, 5)], 70)[1:], 0, 0), '#ffffff') if 0 else slab(ov(168, 114), -3, 4, '#f4f8ff', gloss(), 3); slab(ov(162, 108).difference(ov(158, 104)), 4, 5.2, '#f48ab8', gloss(), .5)
        for a, b, z0, z1, c, cg in ((146, 94, 4, 34, '#f6b0cc', '#fff4f8'), (102, 63, 34, 64, '#a8643c', '#ff9cc6'), (58, 38, 64, 92, '#f6d49a', '#fff4f8')):
            slab(ov(a, b), z0, z1, c, bz, 3); slab(ov(a+1.4, b+1.4).difference(ov(a-6, b-6)), (z0+z1)/2-3, (z0+z1)/2+3, '#fff0dc', gl, 1.4); n = 90; K_ = [(KX+math.cos(q)*(a+3+5*max(0, math.sin(q*13+a))**2), KY+math.sin(q)*(b+3+5*max(0, math.sin(q*13+a))**2)) for q in np.linspace(0, TAU, 260, endpoint=False)]; slab(Polygon(K_), z1-3, z1+4, cg, gl, 3.4)
            for q in np.arange(0, round((a+b)*3.14/15)): w = q*TAU/round((a+b)*3.14/15); x, y = KX+math.cos(w)*(a-7), KY+math.sin(w)*(b-7); B(gl, True).add(tr(swirl(7.6, 11, 5), x, y, z1+3), '#ffffff' if q % 2 else '#ffd0e4'); q % 4 == 0 and el(x, y, z1+16, 4.4, 4.4, 4.4, '#d81f3c')
        def cucurucho(x, y, r, z, c):   # torre redonda con un cucurucho por tejado y su bola
            B(bz, True).add(tr(cyl(r, z, 30, 3), x, y), '#fbe0c0'); [B(gloss(), True).add(tube([(*pol(x, y, a+k*.5, r*1.02), z*(.2+.75*k)) for k in np.linspace(0, 1, 8)], 2, 6), '#e23b4e') for a in np.linspace(0, TAU, 7)[:-1]]; B(gl, True).add(tr(lathe([(r*1.3, 0), (r*1.36, 5), (r*1.1, 12), (r*.5, 17)], 30), x, y, z-3), c)
            B(gf, True).add(tr(lathe([(r*1.02, 0), (r*.96, 4), (r*.1, r*2.9), (.4, r*3)], 26), x, y, z+9), '#dc9c54'); [B(gf, True).add(tube([(*pol(x, y, q+s*u*2.2, r*(1.02-.94*u)), z+11+r*2.8*u) for u in np.linspace(0, .96, 12)], 1.2, 5), '#b87434') for q in np.linspace(0, TAU, 8)[:-1] for s in (-1, 1)]; el(x, y, z+12+r*3, 4, 4, 4, '#d81f3c')
        for x, y, r, z, c in ((-112, -46, 21, 56, '#8ad8f0'), (112, -46, 21, 56, '#c4a0f0'), (-112, 48, 19, 50, '#ffe07a'), (112, 48, 19, 50, '#9ae8a8'), (-66, -4, 15, 82, '#ff9cc6'), (66, -4, 15, 82, '#ff9cc6')): cucurucho(KX+x, KY+y, r, z, c)
        B(gl, True).add(tr(swirl(33, 46, 7), KX, KY-2, 94), '#ffd0e4'); el(KX, KY-2, 146, 10, 10, 10, '#d81f3c'); B(wood(), True).add(tube([(KX, KY-2, 154), (KX+5, KY-10, 166), (KX+13, KY-15, 170)], 1.3, 6), '#4a7a2a')
        for k in range(7): a = math.pi*(1.1+.8*k/6); x, y = KX+math.cos(a)*82, KY+math.sin(a)*48; B(gloss(), True).add(tr(cyl(3, 20, 14, .8), x, y, 66), COL[k % 5]); el(x, y, 91, 2.6, 2.6, 5, '#ffd86a', glow(4), n=9)   # velas
        [B(gloss(), True).add(tr(tube([(-3.4, 0, 0), (3.4, 0, 0)], 1.3, 6), *(lambda a, s: (KX+math.cos(a)*s*1.5, KY+math.sin(a)*s))(RNG.uniform(0, TAU), RNG.uniform(68, 84)), 39, rot=RNG.uniform(0, 3)), RNG.choice(COL)) for _ in range(110)]
        B(gf).add(tr(cbox(50, 30, 44, 5), KX, KY+88), '#c4783e'); B(gf).add(tr(cbox(24, 6, 30, 3), KX, KY+103, 2), '#6a3a1c'); B(gl, True).add(tube([(KX-25, KY+103, 6), (KX-25, KY+103, 40), (KX, KY+103, 54), (KX+25, KY+103, 40), (KX+25, KY+103, 6)], 3, 8), '#ffffff'); [el(KX+q*9, KY+88, 46, 5, 5, 4, COL[(q+2) % 5]) for q in (-2, -1, 0, 1, 2)]
        for s in (-1, 1):
            for z in range(0, 5): B(gloss(), True).add(tr(torus(0.1, 5, 16, 8), KX+s*36, KY+108, 6+z*9), '#ffffff' if z % 2 else '#e23b4e')
            B(gloss(), True).add(tube(cur([(KX+s*36, KY+108, 46), (KX+s*36, KY+112, 60), (KX+s*24, KY+116, 60)], 2), 5, 10), '#e23b4e')
        B(gf).add(tr(cbox(46, 92, 6, 1.6), KX, KY+155, 1), '#d99a52'); [B(gf).add(tr(cbox(46, 2.6, 2.6, .8), KX, KY+114+k*11.6, 6.6), '#b87434') for k in range(8)]; [B(gf).add(tr(cbox(2.6, 92, 2.6, .8), KX+q, KY+155, 6.6), '#b87434') for q in (-21, -7, 7, 21)]
    if N == 2:   # fortaleza en la boca de un volcán: la lava baja por las laderas
        ob = mat('obsid', .28, noise=.24, bump=.24, bscale=12, coat=.5, ao=.45); lv = lava('patio', 2.2, 1.6, crust='#3a0c04', mid='#c23a0a'); na, nr = 180, 46; CR, HC = .36, 62; CAU = [(1.02, .11), (2.15, .1), (3.7, .12), (5.25, .1), (4.55, .07)]
        def alt(a, r_):   # 0 centro … 1 falda
            cr = np.abs(np.sin(a*5.5+.7*np.sin(a*3)))*.5+np.abs(np.sin(a*11+1.3))*.22; h = np.where(r_ < CR, HC-16-10*(1-r_/CR), HC*np.clip((1-r_)/(1-CR), 0, 1)**1.25+9*cr*np.clip(1-abs(r_-.62)/.42, 0, 1)); h += np.where((r_ > CR-.04) & (r_ < CR+.07), 9+5*cr, 0)
            for c, w in CAU: d = np.abs((a-c+.18*np.sin(r_*9+c)+math.pi) % TAU-math.pi); h -= np.where(r_ > CR-.1, 15*np.clip(1-d/(w*1.7), 0, 1)**.7*np.clip((r_-CR+.1)/.12, 0, 1)*np.clip((1.02-r_)/.2, .25, 1), 0)
            return h
        A_ = np.arange(na)*TAU/na; R_ = np.linspace(0, 1, nr); AA, RR = np.meshgrid(A_, R_); bor = 1+.05*np.sin(AA*7+1)+.035*np.sin(AA*13); X, Y, Z = KX+np.cos(AA)*RR*160*bor, KY+np.sin(AA)*RR*106*bor, alt(AA, RR)+NR.normal(0, .7, AA.shape); V = np.stack([X, Y, Z], -1).reshape(-1, 3); F_ = [[i*na+k, i*na+(k+1) % na, (i+1)*na+(k+1) % na, (i+1)*na+k] for i in range(nr-1) for k in range(na)]
        q = np.clip(Z/HC, 0, 1); C_ = ramp(q.ravel()*.8+.2*NR.random(q.size), [(0, '#2a1c1a'), (.45, '#4a332e'), (.8, '#6a463c'), (1, '#7c5446')]).reshape(-1, 3); B(mat('ladera', .9, noise=.3, nscale=4, bump=.7, bscale=16, ao=.6)).add((V, F_), C_)
        slab(ov(160*CR*1.03, 106*CR*1.03), 40, 51, '#ffffff', lv, 0)   # el lago de la caldera
        for c, w in CAU:   # coladas
            r1 = np.linspace(CR-.03, 1.0, 30); an = c-.18*np.sin(r1*9+c); V = []; F_ = []
            for i, (a, rr_) in enumerate(zip(an, r1)):
                for k, s in enumerate((-1, -.35, .35, 1)): b_ = a+s*w*.8/(.55+rr_*.6); V.append((KX+math.cos(b_)*rr_*160, KY+math.sin(b_)*rr_*106, float(alt(np.array([a]), np.array([rr_]))[0])+(10 if abs(s) < .5 else 6)))
            F_ = [[i*4+k, i*4+k+1, i*4+k+5, i*4+k+4] for i in range(29) for k in range(3)]; F_ = [f[::-1] for f in F_]; B(lv, True).add((np.array(V), F_), '#ffffff')
        def cuerno(x, y, r, z, a, L=1): B(ob, True).add(tube(cur([(*pol(x, y, a, r*.9), z), (*pol(x, y, a, r*1.5*L), z+5), (*pol(x, y, a+.25, r*1.95*L), z+24*L)]), r*.24, 10, .5), '#ecd8bc')
        TO = [(-104, -44, 20), (-34, -84, 17), (52, -80, 18), (112, -34, 20), (100, 50, 18), (-98, 52, 18)]
        P_ = [(KX+x, KY+y) for x, y, _ in TO]; lienzo([P_[4], P_[3], P_[2], P_[1], P_[0], P_[5]], 8, 36, 13, ob, ['#4a3a42', '#3c2f38', '#5a4850'], '#7a6068', cerrado=False, paso=13)
        for x, y, r in TO: chapitel(KX+x, KY+y, r, 58, '#4a3a42', '#a82c10', '#ff9a4a', ob, 1.7, '#ffd04a', 6); [cuerno(KX+x, KY+y, r, 54, math.atan2(y, x)+s) for s in (-.8, .8)]
        rocas_ = [B(ob).add(tr(rock(RNG.uniform(6, 13), .8), *(lambda a: (KX+math.cos(a)*158, KY+math.sin(a)*104))(a+RNG.gauss(0, .05)), 2, rot=RNG.uniform(0, 6)), pick(['#2c2422', '#3a302e', '#1e1616'])) for a in np.linspace(0, TAU, 44)[:-1] if not (1.3 < a < 1.85)]
        B(ob).add(tr(prism(irreg(Point(0, 0).buffer(27), -4, 4, 3, 13, 4).simplify(1), 30, 60, 5), KX, KY-2), '#3a2c30'); chapitel(KX, KY-2, 21, 96, '#54424a', '#c23a14', '#ffb45a', ob, 2, '#ffe07a', 6); [cuerno(KX, KY-2, 22, 92, a, 1.15) for a in (0, 1.05, 2.1, 3.14, 4.2, 5.24)]
        [B(ob, True).add(tr(torus(3.4, 1.1, 12, 6), KX+s*(27+k*6), KY-2, 64+abs(k-3)*1.6, tilt=('X', 1.57*(k % 2))), '#8a7a80') for s in (-1, 1) for k in range(6)]
        porton(KY+80, 32, 50, ob, '#54424a', '#ff8a2a'); puente_f(ob); [cuerno(KX+s*22, KY+106, 11, 4, .8 if s > 0 else 2.0, 1.2) for s in (-1, 1)]
    if N == 3:   # bastión de la luna: muralla en creciente, alas de murciélago y un gran rosetón que mira
        m = mat('piedran', .5, noise=.24, bump=.4, bscale=18, coat=.2, ao=.5); mb = mat('membrana', .55, noise=.2, nscale=3, bump=.2, bscale=14, coat=.2, trans=.15); VE = '#4ade80'; slab(irreg(ov(160, 106), -7, 7, 5, 24, 7), -5, 6, '#2a1f4a', m, 4); cobbles(irreg(ov(152, 99), -5, 5, 5, 24, 6), 17, 6, 3, ['#4a3a78', '#5a488c', '#3c2f66'], gap=1.8, b=1)
        lun = ov(150, 97).difference(Polygon([(KX+math.cos(q)*112, KY+30+math.sin(q)*82) for q in np.linspace(0, TAU, 64, endpoint=False)])); slab(lun, 8, 44, '#4c3a80', m, 3); [slab(g, 44, 50, '#7a62bc', m, 1.6) for g in polys(lun.buffer(-3).difference(lun.buffer(-10)))]; cobbles(lun.buffer(-12), 13, 42, 5, ['#5c4a94', '#6a58a4', '#4c3c80'], gap=1.4, b=1)
        for k in range(15): a = math.pi*(1-.06)+k*(math.pi*1.12)/14; x, y = KX+math.cos(a)*150, KY+math.sin(a)*97; B(m, True).add(tube(cur([(x-math.cos(a)*6, y-math.sin(a)*6, 34), (x+math.cos(a)*13, y+math.sin(a)*13, 42), (x+math.cos(a+.2)*24, y+math.sin(a+.2)*24, 74)], 2), 7, 10, .6), pick(['#2c1c58', '#3a2670']))   # púas
        for s in (-1, 1):   # alas desplegadas desde el torreón
            hb = np.array([KX+s*30, KY-6, 78.]); D_ = [np.array([KX+s*138, KY-66, 92.]), np.array([KX+s*150, KY-14, 78.]), np.array([KX+s*122, KY+34, 66.]), np.array([KX+s*76, KY+56, 60.])]; V = []; F_ = []; nn = 9
            for j in range(3):
                b0 = len(V)
                for u in range(nn):
                    for w in range(nn):
                        p, q = u/(nn-1), w/(nn-1); e = D_[j]*(1-q)+D_[j+1]*q; L_ = 1-.24*math.sin(math.pi*q); v_ = hb*(1-p*L_)+e*p*L_; v_ = v_-np.array([0, 0, 13*math.sin(math.pi*q)*p]); V.append(v_)
                F_ += [[b0+u*nn+w, b0+u*nn+w+1, b0+(u+1)*nn+w+1, b0+(u+1)*nn+w] for u in range(nn-1) for w in range(nn-1)]
            B(mb, True).add((np.array(V), F_ if s < 0 else [f[::-1] for f in F_]), '#5a2c9a'); [B(m, True).add(tube([tuple(hb+[0, 0, 2]), tuple((hb+e)/2+[0, 0, 7]), tuple(e+[0, 0, 1])], 4.4, 9, 1.4), '#8f78d0') for e in D_]; e = D_[0]; B(m, True).add(tube(cur([tuple(e), (e[0]+s*8, e[1]-10, 100), (e[0]+s*4, e[1]-22, 106)], 2), 3.6, 8, .5), '#e4dcf4')
        for x, y, r, h in ((-128, 40, 17, 66), (128, 40, 17, 66), (-84, -66, 16, 74), (84, -66, 16, 74), (0, -84, 20, 88)): chapitel(KX+x, KY+y, r, h, '#543a8c', '#341670', '#9a7ae0', m, 3, VE, 6); [B(glow(3)).add(tr(cbox(4.4, 3, 12, .8), *pol(KX+x, KY+y, a, r*1.0), h*.55, rot=a+1.57), '#6aff9a') for a in np.linspace(.3, TAU+.3, 6)[:-1]]
        B(m, True).add(tr(lathe([(50, 0), (46, 8), (43, 74), (50, 82), (50, 90)], 40), KX, KY), '#4a3580'); [B(m).add(tr(cbox(11, 8, 9, 1.4), *pol(KX, KY, a, 46), 89, rot=a+1.57), '#9a80dc') for a in np.linspace(0, TAU, 17)[:-1]]
        B(glow(1.5), True).add(tr(cyl(38, 2, 48, .4), KX, KY, 88), '#1f7a4a'); [B(m).add(tr(prism(Point(0, 0).buffer(q1, 40).difference(Point(0, 0).buffer(q0, 40)), 88, 94, 1), KX, KY), '#6a52ac') for q0, q1 in ((36, 40), (23, 25.6), (11, 13))]
        for k in range(12): a = k*TAU/12; B(m).add(tr(cbox(12.6, 2.4, 6, .6), *pol(KX, KY, a, 30.6), 88, rot=a), '#6a52ac'); k % 2 == 0 and B(m).add(tr(cbox(11, 2.4, 6, .6), *pol(KX, KY, a, 18), 88, rot=a), '#6a52ac'); el(*pol(KX, KY, a+TAU/24, 30.6), 90, 5, 4, 2, '#8affb4', glow(3), a+TAU/24, 12)
        el(KX, KY, 90, 11, 11, 7, '#c8ffd8', glow(3)); el(KX, KY, 96, 3.6, 8.6, 3, '#12041f', gloss()); porton(KY+72, 30, 52, m, '#5c4696', VE)
        [B(m).add(tr(cbox(48, 21, 7, 2), KX, KY+96+k*22, 0, rot=RNG.gauss(0, .02)), pick(['#54448a', '#483a78'])) for k in range(5)]; [(B(m, True).add(tr(cyl(4, 24, 12, 1), KX+s*27, KY+100+k*40, 2), '#2c1c58'), el(KX+s*27, KY+100+k*40, 30, 4.4, 4.4, 5.4, '#8affb4', glow(3.4), n=12)) for s in (-1, 1) for k in range(3)]
    if N == 4:   # templo del copo: seis naves alrededor de una cúpula de hielo encendido
        m = mat('hieloc', .14, noise=.2, nscale=2, bump=.12, bscale=9, coat=.7, ao=.5); tj = mat('teja', .4, noise=.14, bump=.2, bscale=20, coat=.3); nv = nieve_(); CI = '#6af0ff'
        for a, b, z in ((168, 113, 0), (156, 103, 5), (144, 93, 10)): slab(ov(a, b), z-3, z+5, '#8c9cb0' if z != 5 else '#a4b2c4', stone(), 2)
        cobbles(ov(140, 90), 19, 13, 3.4, ['#a4b2c4', '#93a2b6', '#b8c4d4'], gap=1.8, b=1)
        def nave(L, w, h):   # nave con tejado a dos aguas curvo, cumbrera de oro y frontón con columnas; crece hacia +x
            B(stone()).add(tr(cbox(L, w*1.5, h, 2), L/2+14, 0, 14), '#6a86a0'); X0, X1 = 8, L+22; n = 8; pr = [(w*(1-q)**1.0, h+14+24*q**.72) for q in np.linspace(0, 1, n)]
            for s in (-1, 1):
                V = np.array([(x, s*y, z) for y, z in pr for x in (X0, X1)]); F_ = [[2*k, 2*k+1, 2*k+3, 2*k+2] for k in range(n-1)]; B(tj).add((V, F_ if s > 0 else [f[::-1] for f in F_]), '#2a7c9c'); [B(tj, True).add(tube([(x, s*y, z+.8) for y, z in pr], 1.7, 6), pick(['#1f6484', '#276e8e'])) for x in np.arange(X0+3, X1, 6.4)]
                [el(RNG.uniform(X0+20, X1-6), s*(w-RNG.uniform(1, 4)), h+16, RNG.uniform(7, 14), 3.6, 2.6, '#ffffff', nv, 0, 12) for _ in range(4)]; [B(m, True).add(tr(aguja(9, 2.2, 6, .2), x, s*(w+.6), h+14, tilt=('X', math.pi)), '#d8f6ff') for x in np.arange(X0+16, X1, 11)]
            B(gold(), True).add(tube([(X0, 0, h+39), (X1-4, 0, h+39), (X1+3, 0, h+44)], 2.8, 9), '#e8c05a'); el(X1+3, 0, h+46, 4, 4, 4, CI, glow(3)); [B(m, True).add(tr(cyl(4.6, h+6, 16, 1.4), X1-2, y, 12), '#d0f2fc') for y in (-w*.72, -w*.26, w*.26, w*.72)]
        for k in range(6):
            a = k*TAU/6+(TAU/12 if 0 else 0); L = (104, 66, 66, 104, 66, 66)[k]; a = (0, .92, math.pi-.92, math.pi, math.pi+.92, -.92)[k]; grupo(lambda: nave(L, 24, 32), KX, KY, 0, a)
        B(stone()).add(tr(lathe([(56, 0), (54, 58), (60, 64), (60, 70)], 12), KX, KY), '#7a94ac'); [(B(gold(), True).add(tr(ball(4, 14), *pol(KX, KY, a, 56), 73), '#e8c05a')) for a in np.linspace(0, TAU, 13)[:-1]]
        B(m, True).add(tr(lathe([(50, 0), (48, 14), (40, 30), (26, 43), (10, 50), (.5, 52)], 48), KX, KY, 68), '#7cd2ee'); [B(gold(), True).add(tube([(*pol(KX, KY, a, q*1.01), 68.6+z) for q, z in ((50, 0), (48, 14), (40, 30), (26, 43), (10, 50))], 1.6, 7), '#e8c05a') for a in np.linspace(0, TAU, 13)[:-1]]
        for k in range(6):   # el copo que corona la cúpula
            a = k*TAU/6+TAU/12; B(glow(2.2), True).add(tube([(KX, KY, 128), (*pol(KX, KY, a, 40), 124)], 2.6, 8), '#c8fbff'); [B(glow(2.2), True).add(tube([(*pol(KX, KY, a, q), 126), (*pol(*pol(KX, KY, a, q), a+s*1.0, L), 125)], 1.9, 7), '#c8fbff') for q, L in ((17, 10), (28, 9)) for s in (-1, 1)]
        el(KX, KY, 130, 6, 6, 5, '#ffffff', glow(3))
        for k in range(9): B(stone()).add(tr(cbox(58-k*.6, 11.5, 13-k*1.3, 1.6), KX, KY+93+k*11.2, 0), pick(['#a8b6c8', '#96a6ba'], .04))   # escalinata
        for s in (-1, 1):
            for y in (102, 158): B(stone()).add(tr(cbox(17, 17, 16, 3), KX+s*40, KY+y, 0), '#8c9cb0'); B(m).add(tr(aguja(34, 7), KX+s*40, KY+y, 15), '#c8f2fc'); el(KX+s*40, KY+y, 20, 8, 8, 3, '#ffffff', nv)
        [el(KX+math.cos(a)*158, KY+math.sin(a)*105, 6, RNG.uniform(7, 30), RNG.uniform(4, 10), 4, '#ffffff', nv, a+1.57, 14) for a in sorted(RNG.uniform(0, TAU) for _ in range(24)) if not 1.2 < a < 1.95]
if __name__ == '__main__':
    out = sys.argv[1]; k = float(sys.argv[4]) if len(sys.argv) > 4 else 1.25; sp = int(sys.argv[5]) if len(sys.argv) > 5 else 16; box = [int(q) for q in sys.argv[6].split(',')] if len(sys.argv) > 6 else [0, 0, W, H]; mundo(W, lambda X, Y: 0*X+(9 if N == 3 and QUE == 'suelo' else 0), H)
    if QUE == 'hielo': start(sun=2.7, elev=40, az=-128, warm=(1, .95, .88), sky=(.55, .7, .95), skyk=.85, soft=2.2); seed(N+1); hielo(); shoot(out, *box, k, sp, expo=(-.1, -.05, .3, .15, -.15)[N], look='Medium High Contrast')
    if QUE == 'suelo': luzsol(**[dict(), dict(sun=3.1, warm=(1, .93, .88)), dict(sun=2.4, warm=(1, .8, .62), sky=(.7, .4, .4), skyk=.8), dict(sun=2.3, warm=(.86, .82, 1), sky=(.5, .42, .95), skyk=.9), dict(sun=3, warm=(.95, .97, 1))][N]); seed(60+N); [prado, dulce, brasas, sombras, deshielo][N](); shoot(out, *box, k, sp, expo=(0, .1, .1, .1, -.1)[N])
    if QUE == 'castillo': start(sun=3.2, elev=46, az=-128, warm=(1, .95, .88), sky=(.55, .65, .95), skyk=.8, soft=2.2); seed(80+N); castillo(); shoot(out, 0, 0, CW, CH, k, sp, alpha=True, expo=(-.1, -.05, .35, .3, -.05)[N], look='Medium High Contrast')
