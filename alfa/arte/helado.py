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
       dict(r=['#5c5066', '#352a3c', '#1a121e'], f='', v='#8a7078', nv=0, ve='#ff7a2a', vk=.5, k=dict(rough=.24, noise=.3, nscale=1.6, bump=.14, bscale=6, coat=.55, ao=.3)),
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
    L.new(col, b.inputs['Base Color']); b.inputs['Emission Strength'].default_value = .12 if N != 2 else .3; L.new(col, b.inputs['Emission Color']) if N != 2 else None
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
    if sp == 2:   # veta de oro: filones que asoman y pepitas
        for u in range(3): a = R.uniform(0, TAU); q = [c+np.array([math.cos(a), math.sin(a)])*s_*rin*.85+np.array([R.uniform(-4, 4), R.uniform(-4, 4)]) for s_ in (-1, -.4, .2, 1)]; B(gold(), True).add(tube(cur([(*v, h+.6+R.uniform(0, 1.4)) for v in q]), R.uniform(1.2, 2.2), 7), '#ffc23a')
        for _ in range(7): q = pol(*c, R.uniform(0, TAU), R.uniform(0, .75)*rin); B(gold()).add(tr(rock(R.uniform(2.4, 4.6), .9, .3), *q, h+1), '#ffd05a')
def hielo():
    K = HIE[N]; slab(sbox(-20, -20, W+20, H+20), -14, -9, K['f'] or '#ffffff', lava('juntas', 5, 5, crust='#1a0604', mid='#8a1c06') if N == 2 else mat('junta', .6, noise=.3, ao=.2, emit=.35), 0)
    for i, (rk, sp, q) in enumerate(D['c']): bloque(np.array(q).reshape(-1, 2), rk, 0 if sp == 9 else sp, i, K)
if __name__ == '__main__':
    out = sys.argv[1]; k = float(sys.argv[4]) if len(sys.argv) > 4 else 1.25; sp = int(sys.argv[5]) if len(sys.argv) > 5 else 16; box = [int(q) for q in sys.argv[6].split(',')] if len(sys.argv) > 6 else [0, 0, W, H]; mundo(W, lambda X, Y: 0*X, H)
    if QUE == 'hielo': start(sun=2.7, elev=40, az=-128, warm=(1, .95, .88), sky=(.55, .7, .95), skyk=.85, soft=2.2); seed(N+1); hielo(); shoot(out, *box, k, sp, expo=(-.1, -.05, .3, .15, -.15)[N], look='Medium High Contrast')
