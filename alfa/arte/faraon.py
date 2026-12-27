"""El coloso caído del Desierto, tallado como un relieve continuo: cada parte del cuerpo es un bulto suave y todos se funden entre sí; el color va pintado por zonas."""
from kit import *
sm = lambda t: (lambda u: u*u*(3-2*u))(np.clip(t, 0, 1))
def faraon_talla(st):
    x0, x1, y0, y1, dx = -215, 215, -226, 318, 1.0; nx, ny = int((x1-x0)/dx)+1, int((y1-y0)/dx)+1; X, Y = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny)); FON = -60.
    n1, n2 = fnoise(X, Y, .03, 5, 3), fnoise(X, Y, .16, 6, 2)
    def ell(u, v, a, b, z0, h, rot=0, p=2.):   # bulto redondo (p alto: más plano por arriba)
        c, s = math.cos(rot), math.sin(rot); U, V = (X-u)*c+(Y-v)*s, -(X-u)*s+(Y-v)*c; d = (np.abs(U/a)**p+np.abs(V/b)**p); return np.where(d < 1, z0+h*np.clip(1-d, 0, 1)**(1/p), FON)
    def tubo(P, r, k=1.):   # miembro: P puntos (u, v, z del eje), r radio en cada uno
        out = np.full(X.shape, FON)
        for (a, b, za), (c, d, zb), ra, rb in zip(P[:-1], P[1:], r[:-1], r[1:]):
            L2 = (c-a)**2+(d-b)**2; t = np.clip(((X-a)*(c-a)+(Y-b)*(d-b))/L2, 0, 1); q = np.hypot(X-a-(c-a)*t, Y-b-(d-b)*t); R = ra+(rb-ra)*t; out = np.maximum(out, np.where(q < R, za+(zb-za)*t+k*np.sqrt(np.clip(R*R-q*q, 0, None)), FON))
        return out
    def losa(P, z, bis, red=.05):   # masa plana de canto redondeado con el contorno P
        g = P if hasattr(P, 'area') else Polygon(P); k = math.sqrt(g.area)*red; g = g.buffer(k).buffer(-2*k).buffer(k); shapely.prepare(g); d = shapely.distance(shapely.points(X, Y), g.exterior); return np.where(shapely.contains_xy(g, X, Y), z-bis*np.exp(-d/bis*1.6), FON), g, d
    def une(L, k=5.):   # máximo suave
        A = np.stack(L); m = A.max(0); return np.where(m > FON+.5, m+k*np.log(np.exp((A-m)/k).sum(0)), FON)
    G = {}   # capas: nombre → (altura, color)
    cp = lambda c: np.broadcast_to(lin(c), X.shape+(3,)); mezcla = lambda c, d, t: cp(c)*(1-t[..., None])+cp(d)*t[..., None]
    piedra = lambda base, osc: mezcla(base, osc, np.clip(.35+.5*n1+.25*n2, 0, 1)*.7)
    # torso, brazos y cuello: una sola masa
    T, _, dT = losa([(-172, -20), (-146, -50), (-60, -58), (60, -58), (146, -50), (172, -20), (166, 60), (112, 100), (90, 190), (100, 240), (-100, 240), (-90, 190), (-112, 100), (-166, 60)], 34, 26)
    cu = [T, ell(-46, 66, 66, 46, 16, 34, .12), ell(46, 66, 66, 46, 16, 34, -.12), ell(0, 150, 74, 74, 8, 32), ell(0, -20, 48, 66, 14, 44), ell(-150, -8, 48, 50, 0, 46), ell(150, -8, 48, 50, 0, 46)]
    for q in (-1, 1): cu += [ell(q*27, 128, 25, 17, 22, 21), ell(q*25, 160, 23, 17, 20, 20)]
    cu += [tubo([(q*154, -4, 10), (q*161, 50, 8), (q*150, 96, 12)], [38, 35, 29]) for q in (-1, 1)]; TOR = une(cu, 4.5); TOR = TOR-7*np.exp(-((X)/2.6)**2)*sm((Y-46)/14)*(1-sm((Y-190)/14))-9*np.exp(-(X**2+(Y-172)**2)/22)
    G['cuerpo'] = (TOR, piedra('#dcb27a', '#b98750'))
    # faldellín plisado y cinturón
    an = np.arctan2(X, Y-60); F, gF, dF = losa([(-104, 214), (104, 214), (140, 330), (-140, 330)], 46, 12); pl = np.sin(an*74); F = np.where(F > FON, F+3.6*pl-abs(X)*.09, FON); G['falda'] = (F, mezcla('#e8c590', '#b07f4a', np.clip(.5-.5*pl, 0, 1)*.75))
    D_, _, _ = losa([(-24, 216), (24, 216), (34, 326), (-34, 326)], 58, 5); fr = np.floor((Y-216)/11).astype(int) % 4; G['delantal'] = (np.where(D_ > FON, D_+1.4*np.cos((Y-216)/11*TAU), FON), np.where((np.abs(X) < 15+.09*(Y-216))[..., None], np.stack([lin(c) for c in ('#2f86a6', '#e8c590', '#c4513a', '#e8c590')])[fr], cp('#e8b84a')))
    C_, _, dC = losa([(-104, 196), (104, 196), (106, 222), (-106, 222)], 62, 6); u = (X/21) % 1; tes = (np.abs(u-.5) < .38) & (np.abs(Y-209) < 8); G['cinto'] = (np.where(C_ > FON, C_+np.where(tes, 2.6, 0), FON), np.where(tes[..., None], np.stack([lin('#c4513a'), lin('#e8b84a'), lin('#3f9ab8')])[np.floor(X/21).astype(int) % 3], cp('#23657f')))
    # tocado de franjas: casco redondo y dos caídas sobre los hombros
    N, gN, dN = losa([(-52, -194), (0, -210), (52, -194), (90, -124), (104, -62), (97, 24), (50, 32), (45, -40), (-45, -40), (-50, 32), (-97, 24), (-104, -62), (-90, -124)], 62, 26, .1); N = np.where(N > FON, np.maximum(N, N+10*np.exp(-((np.abs(X)-72)/26)**2)*sm((Y+110)/40)), FON); s_ = np.where(Y < -60, np.hypot(X*.62, Y+40)*.98+1.4, 60-(Y+40)*1.0+np.abs(X)*.12); f = (s_/16.5) % 1; az = sm((np.abs(f-.5)-.2)/.045); G['tocado'] = (np.where(N > FON, N+2.6*az-1.2, FON), mezcla('#dba943', '#2b7391', az))
    # collar ancho en arcos de cuentas
    r = np.hypot(X, (Y+42)/.92); t = np.arctan2((Y+42)/.92, X); col = np.zeros(X.shape+(3,)); zc = np.full(X.shape, FON); arco = (t > .3) & (t < math.pi-.3)
    for k, (r0, r1, c) in enumerate(((58, 70, '#2f86a6'), (71, 77, '#e8b84a'), (78, 92, '#c4513a'), (93, 99, '#e8b84a'), (100, 115, '#2f86a6'), (116, 123, '#e8b84a'))): n = 12+k*4; m = (r > r0) & (r < r1) & arco; b = np.abs(((t-.3)/(math.pi-.6)*n) % 1-.5)*2; q = np.clip(1-((r-(r0+r1)/2)/((r1-r0)/2))**2, 0, 1)**.5*np.clip(1-b**4, 0, 1)**.5; zc = np.where(m, np.maximum(TOR, 34)+2+5*q, zc); col = np.where(m[..., None], cp(c)*(.45+.55*q[..., None]), col)
    G['collar'] = (zc, col)
    # cara: cráneo, pómulos, cejas, nariz, labios, mentón y orejas
    ca = [ell(0, -112, 45, 56, 44, 46, p=2.4), ell(0, -84, 35, 36, 46, 42), ell(-23, -92, 17, 17, 62, 25), ell(23, -92, 17, 17, 62, 25), ell(0, -62, 14, 12, 66, 23), tubo([(0, -122, 80), (0, -100, 88), (0, -90, 92)], [5, 6.4, 7.6]), ell(-7, -88, 6, 5, 82, 9), ell(7, -88, 6, 5, 82, 9)]
    ca += [tubo([(q*8, -121, 80), (q*24, -127, 80), (q*40, -118, 70)], [4.5, 5, 3.4]) for q in (-1, 1)]+[tubo([(-13, -73.4, 80), (-4, -76.4, 84), (0, -75.4, 84.5), (4, -76.4, 84), (13, -73.4, 80)], [2, 3.6, 3.4, 3.6, 2]), tubo([(-10, -70, 81), (0, -68.6, 84), (10, -70, 81)], [2.2, 4, 2.2])]; CA = une(ca, 2.6)
    ojo = lambda q: ((X-q*22)/15.5)**2+((Y+107.6+.0135*(X-q*22)**2*(Y < -107.6)-.004*(X-q*22)**2)/6.2)**2; b_ = lambda v, a, w=.9: 1-sm((v-a)/w+.5)   # b_: máscara de borde suave
    for q in (-1, 1): o = ojo(q); CA = CA-np.where(CA > FON, 6.5*np.exp(-o*1.1), 0)+np.where(o < 1, 5.5*np.clip(1-o, 0, 1)**.5, 0)+np.where(CA > FON, 2.6*np.exp(-((Y+116.5+.0135*(X-q*22)**2)/2.4)**2)*np.exp(-((X-q*22)/14)**4), 0)
    cc = piedra('#edc994', '#cda068'); pin = lambda c, m: cc*(1-m[..., None])+lin(c)*m[..., None]
    for q in (-1, 1):
        d = np.abs(Y+122+7*np.exp(-((X-q*24)/13)**2)-.13*(q*X-24)); cc = pin('#2c5a70', b_(d, 2.6-.045*(q*X-10))*sm((q*X-7)/3)*(1-sm((q*X-40)/4))*.92)
        o = ojo(q)**.5; ray = b_(np.abs(Y+103.5-.3*(q*X-34)), np.clip(3.2-.17*(q*X-33), .3, 3.2))*sm((q*X-33)/3)*(1-sm((q*X-47)/4)); cc = pin('#2f7f9c', b_(((X-q*22)/17.5)**2+((Y+115.5+.0135*(X-q*22)**2)/5.2)**2, 1, .3)*.75); cc = pin('#2a4c58', np.maximum(b_(o, 1.13, .1)*sm((-109.5-Y)/2.4), ray)); cc = pin('#d3bf98', b_(o, .93, .12)); cc = pin('#46606a', b_(np.hypot(X-q*21.4, Y+109.2), 5.4)*b_(o, .93, .12)); cc = pin('#161d26', b_(np.hypot(X-q*21.4, Y+109.2), 2.9)*b_(o, .93, .12))
    cc = pin('#b8745a', b_(np.abs(Y+72.4), 5.2-.018*X**2)*.8); G['cara'] = (CA, cc)
    for q in (-1, 1): G['oreja%d' % q] = (ell(q*50, -103, 9, 19, 58, 16, q*.12)-5*np.exp(-(((X-q*50)/3.6)**2+((Y+103)/11)**2)), piedra('#e6c08a', '#c4965c'))
    # diadema con cobra
    b = np.abs(Y+148-.0062*X**2*1.6); G['diadema'] = (np.where((b < 6.5) & (np.abs(X) < 49), 84-.011*X**2+5*np.clip(1-(b/6.5)**2, 0, 1)**.5, FON), mezcla('#ffd46a', '#b8862a', np.clip(.5+.5*np.sin(X*.8), 0, 1)*.5))
    G['cobra'] = (np.maximum(ell(0, -166, 13, 17, 80, 20), tubo([(0, -178, 92), (0, -158, 98), (0, -148, 94)], [5, 6, 5])), np.where((ell(0, -166, 8, 11, 80, 21) > FON)[..., None], cp('#c4513a'), cp('#f0c04a')))
    # barba trenzada
    v = (Y+50)/56; an_ = np.where(v < .86, 10.5+4.5*np.clip(v, 0, 1)**1.3, 14.8*np.sqrt(np.clip(1-((v-.86)/.14)**2, 0, 1))); G['barba'] = (np.where((v > 0) & (v < 1) & (np.abs(X) < an_), 74+22*np.clip(v, 0, 1)**1.6+11*np.sqrt(np.clip(1-(X/np.maximum(an_, .1))**2, 0, 1))+2.6*np.cos(v*TAU*7+np.abs(np.sin(X*.42))*2.6), FON), mezcla('#b89a6c', '#8a6f4a', sm(.5+.9*np.cos(v*TAU*7+np.abs(np.sin(X*.42))*2.6))))   # barba postiza trenzada en la misma piedra: ancha, redonda por abajo y curvada hacia fuera (de colores parecía una corbata)
    # antebrazos cruzados con brazaletes y puños que agarran los cetros
    for q, z in ((1, 44), (-1, 60)):
        P = [(q*152, 98, z-22), (q*66, 76, z), (-q*22, 48, z+4)]; A = tubo(P, [28, 23, 17]); u = np.array([-q*88., -28.]); u /= np.linalg.norm(u); w = (X-(-q*8))*u[0]+(Y-52)*u[1]; br = (w > -26) & (w < 2) & (A > FON); fr = np.abs(w+12) < 6; G['brazo%d' % q] = (np.where(br, A+3.5-1.2*(np.abs(w+12) > 11), A), np.where(br[..., None], np.where(fr[..., None], cp('#2f86a6'), cp('#e8b84a')), piedra('#dfb67f', '#bd8b54')))
        ba = (Y > 20) & (Y < 40) & (np.abs(X-q*157) < 40) & (TOR > FON+1); G['aro%d' % q] = (np.where(ba, TOR+3+1.2*np.cos((Y-30)*.6), FON), np.where((np.abs(Y-30) < 4)[..., None], cp('#c4513a'), cp('#e8b84a')))
        c0 = np.array([-q*8., 52.])+u*32; pe = np.array([-u[1], u[0]]); m = [ell(c0[0], c0[1], 23, 22, z+2, 20, math.atan2(u[1], u[0]), 2.6)]
        for k in range(4): a = c0+pe*(k*9.6-14.4); m.append(tubo([(*(a-u*8), z+17), (*(a+u*8), z+19), (*(a+u*17), z+8)], [5.2, 5.4, 4.8]))
        G['puno%d' % q] = (une(m, 1.6), piedra('#ecc892', '#c99c64'))
    # quién manda en cada punto, desgaste, grietas y juntas de sillería
    K = list(G); H = np.stack([G[k][0] for k in K]); i = H.argmax(0); Z = np.take_along_axis(H, i[None], 0)[0]; C = np.take_along_axis(np.stack([G[k][1] for k in K]), i[None, ..., None], 0)[0].copy(); dentro = Z > 13+16*fnoise(X, Y, .025, 21, 3)   # la duna se come el borde
    NIT = np.isin(i, [K.index(k) for k in K if k in ('cara', 'cobra', 'diadema')]); jun = np.zeros(X.shape)
    for k, h in enumerate((-20, 26, 74, 122, 170, 262)): jun = np.maximum(jun, np.exp(-((Y-h-1.5*np.sin(X*.05+k))/1.3)**2)); jun = np.maximum(jun, np.exp(-(((X+(k % 2)*37) % 74-37)/1.3)**2)*((Y > h) & (Y < h+48)))
    jun = np.where(NIT, 0, jun); gr = np.full(X.shape, 99.)
    for a, b, an_, L in ((-118, 0, 1.2, 130), (74, 140, 2.4, 110), (-60, 200, -1., 80), (32, -160, 1.9, 74), (-80, -120, 1.2, 130), (86, -70, 1.6, 110), (150, 60, 2.6, 90)):
        q = [(a, b)]
        for _ in range(int(L/7)): e_ = an_+RNG.uniform(-1, 1); an_ += RNG.uniform(-.25, .25); q.append((q[-1][0]+math.cos(e_)*7, q[-1][1]+math.sin(e_)*7))
        gr = np.minimum(gr, shapely.distance(shapely.points(X, Y), LineString(q))+.5+1.3*np.clip(np.hypot(X-a, Y-b)/L, 0, 1.4))
    gg = np.exp(-(np.clip(gr, 0, None)/1.25)**2); mel = np.clip((fnoise(X, Y, .045, 9, 3)-.42)*5, 0, 1); mel = np.where(NIT, mel*.2, mel)   # desconchones: se pierde el esmalte y asoma la piedra
    Z = Z-1.4*jun-5*gg-3.2*mel+.9*n2; C = C*(1-.62*mel[..., None])+piedra('#d8ab72', '#b07f4a')*.62*mel[..., None]; C = C*(1-.42*jun[..., None])*(1-.6*gg[..., None]); are = np.clip((fnoise(X, Y, .02, 14, 3)+.1)*1.5+(Y-150)/170+(np.abs(X)-140)/90, 0, 1)*np.clip((56-Z)/26, 0, 1); C = C*(1-.75*are[..., None])+cp('#dd9a52')*.75*are[..., None]   # arena posada en lo hondo
    idx = lambda A, B_: np.clip(np.round((np.asarray(B_)-y0)/dx).astype(int), 0, ny-1)*nx+np.clip(np.round((np.asarray(A)-x0)/dx).astype(int), 0, nx-1)
    terrain(x0, y0, x1, y1, dx, lambda A, B_: Z.ravel()[idx(A, B_)], lambda A, B_, Q: C.reshape(-1, 3)[idx(A, B_).ravel()], st, mask=lambda A, B_: dentro.ravel()[idx(A, B_)], tag='talla')
