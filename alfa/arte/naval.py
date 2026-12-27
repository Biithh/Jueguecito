"""Piezas comunes de la Estación y del Albatros: chapa gastada, puestos de control de verdad (pantallas con dibujo, teclado, palancas), registros abiertos con sus cables, rejas con tuberías debajo y enseres de taller.
Todo lleva azar propio (random.Random) para no mover lo que ya hay en cada mapa."""
from mapa import *
import random
CI_, NA_, RO_, VE_ = '#5ae6ff', '#ff9a3a', '#ff4a4a', '#6aff8a'
def _p(): return mat('pintura', .38, noise=.08, nscale=5, ao=.55, coat=.4)
def _a(): return mat('acero', .42, metal=.55, noise=.16, nscale=6, bump=.08, bscale=40, ao=.6, coat=.2)
def chapa():   # plancha de suelo vivida: mugre a manchas, roces peinados en dos sentidos, suciedad que se junta en los rincones y brillo desigual
    if 'chapa' in MATS: return MATS['chapa']
    m = bpy.data.materials.new('chapa'); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']; geo = n.new('ShaderNodeNewGeometry').outputs['Position']; at = n.new('ShaderNodeAttribute'); at.attribute_name = 'Col'
    def ns(sc, det=5, esc=None, rot=0, dist=0):
        q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = sc; q.inputs['Detail'].default_value = det; q.inputs['Distortion'].default_value = dist; v = geo
        if esc: mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, rot); L.new(geo, mp.inputs[0]); m2 = n.new('ShaderNodeMapping'); m2.inputs['Scale'].default_value = esc; L.new(mp.outputs[0], m2.inputs[0]); v = m2.outputs[0]
        L.new(v, q.inputs['Vector']); return q.outputs['Fac']
    def ran(a, i0, i1, o0, o1): r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = i0, i1, o0, o1; L.new(a, r.inputs[0]); return r.outputs[0]
    def ma(op, a, c): q = n.new('ShaderNodeMath'); q.operation = op; [L.new(v, q.inputs[k]) if hasattr(v, 'links') else setattr(q.inputs[k], 'default_value', v) for k, v in enumerate((a, c))]; return q.outputs[0]
    gr = ns(.85, 7, dist=.6); fi = ns(7, 6); r1 = ran(ns(9, 3, (1, .035, 1), .5), .6, .72, 0, 1); r2 = ran(ns(11, 3, (1, .03, 1), -1.1), .62, .73, 0, 1); ro = ma('MULTIPLY', ma('MAXIMUM', r1, r2), ran(ns(1.7, 3), .42, .62, 0, 1))
    ao = n.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .55; ao.samples = 8; rin = ran(ma('ADD', ao.outputs['AO'], ma('MULTIPLY', ma('SUBTRACT', fi, .5), .5)), .45, 1, .42, 1)
    k = ma('MULTIPLY', ma('MULTIPLY', ma('MULTIPLY', ran(gr, .34, .66, .74, 1.13), ran(fi, .3, .7, .9, 1.08)), rin), ma('ADD', 1, ma('MULTIPLY', ro, .2)))
    mu = n.new('ShaderNodeVectorMath'); mu.operation = 'SCALE'; L.new(at.outputs['Color'], mu.inputs[0]); L.new(k, mu.inputs['Scale'])
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[7].default_value = (.62, .47, .34, 1); L.new(ma('MULTIPLY', ran(ns(1.15, 6, dist=1), .6, .72, 0, .55), 1), mx.inputs[0]); L.new(mu.outputs[0], mx.inputs[6]); L.new(mx.outputs[2], b.inputs['Base Color'])   # óxido y grasa vieja
    L.new(ran(ma('ADD', gr, ma('MULTIPLY', ro, -.12)), .32, .68, .62, .3), b.inputs['Roughness']); b.inputs['Metallic'].default_value = .5; b.inputs['Coat Weight'].default_value = .12; b.inputs['Coat Roughness'].default_value = .2
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .1; L.new(ma('ADD', ns(42, 4), ma('MULTIPLY', ro, -.6)), bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); MATS['chapa'] = m; return m
# ---------------------------------------------------------------- pantallas: x = hacia quien mira, y = a lo ancho
def _ray(P_, z, c, w=.9, e=4): B(glow(e)).add(prism(LineString(P_).buffer(w/2, cap_style=2), z, z+.35, .05), c)
def lcd(x, y, d, w, z, c, tipo, R):   # d de fondo y w de ancho; tipo: onda, radar, barras, texto, plano, orbita
    B(_p()).add(tr(cbox(d+5, w+5, 4, 1.4), x, y, z-2.6), '#262d38'); B(gloss()).add(tr(cbox(d, w, .8, .2), x, y, z+1.2), mix(c, '#030a14', .84)); z += 2.1   # u 0 al fondo…1 al frente, v 0…1 a lo ancho
    f = lambda u, v: (x+d*(u-.5), y+w*(v-.5)); c2 = mix(c, '#ffffff', .35); flojo = mix(c, '#030a14', .62)
    if tipo in ('onda', 'barras'): [_ray([f(q, .06), f(q, .94)], z, flojo, .5, 1) for q in (.25, .5, .75)]; [_ray([f(.1, q), f(.9, q)], z, flojo, .5, 1) for q in np.arange(.12, .95, max(.09, 7/w))]
    if tipo == 'onda': V = np.linspace(.07, .93, max(12, int(w/3))); s = R.uniform(0, 6); _ray([f(.55+.26*math.sin(v*17+s)*math.sin(v*3.1), v) for v in V], z+.4, c2, 1.3); _ray([f(.62-.13*math.sin(v*9+s*2), v) for v in V], z+.3, NA_, .9)
    elif tipo == 'barras':
        n = max(4, int(w/6))
        for k in range(n): h = .18+.62*abs(math.sin(k*1.7+R.random()*.8)); a, b = f(.9, (k+.7)/(n+.4)); B(glow(3.4)).add(tr(cbox(d*h, w/n*.55, .5, .1), a-d*h/2, b, z), RO_ if h > .74 else c)
    elif tipo == 'radar' or tipo == 'orbita':
        a, b = f(.5, .5); r = min(d, w)*.42; B(glow(1)).add(tr(cyl(r, .3, 36, .05), a, b, z-.2), mix(c, '#030a14', .74))
        [_ray([pol_(a, b, u, q) for u in np.linspace(0, TAU, 36)], z+.2, mix(c, '#030a14', .3), .8, 2) for q in (r, r*.62, r*.28)]; s = R.uniform(0, 6); _ray([(a, b), pol_(a, b, s, r)], z+.4, c2, 1.2); [B(glow(5)).add(tr(cyl(1.1, .5, 8, .1), *pol_(a, b, R.uniform(0, 6), r*R.uniform(.3, .85)), z+.3), R.choice([NA_, '#ffffff', RO_])) for _ in range(4)]
        if w > d*1.7: [_ray([f(.2+i*.15, .8+0*i), f(.2+i*.15, .8+R.uniform(.05, .15))], z, c, 1.2, 3) for i in range(5)]; [_ray([f(.2+i*.15, .05), f(.2+i*.15, .05+R.uniform(.04, .13))], z, c, 1.2, 3) for i in range(5)]
    elif tipo == 'texto':
        for i in range(max(3, int(d/4))):
            v = .07; u = (i+.8)/(max(3, int(d/4))+.6)
            while v < .9: e = min(.94, v+R.uniform(.05, .2)); _ray([f(u, v), f(u, e)], z, c2 if i == 0 else R.choice([c, c, c, NA_, flojo]), 1.3, 3); v = e+.04; v += .5*(R.random() < .12)
    elif tipo == 'plano':   # la propia estación, en planta
        a, b = f(.5, .5); r = min(d, w)*.42; o8 = [pol_(a, b, TAU/16+k*TAU/8, r) for k in range(9)]; _ray(o8, z+.2, c2, 1); [_ray([pol_(a, b, k*TAU/8+TAU/16, r*.34), pol_(a, b, k*TAU/8+TAU/16, r)], z, c, .7, 2) for k in range(8)]; _ray([pol_(a, b, u, r*.34) for u in np.linspace(0, TAU, 24)], z+.2, NA_, 1); w > d*1.7 and [_ray([f(.16+i*.17, q), f(.16+i*.17, q+.12)], z, R.choice([c, VE_]), 1.2, 3) for i in range(5) for q in (.05, .82)]
def pol_(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
TECLA = ['#e6ebf1', '#d3dae3', '#e6ebf1', '#aeb9c6']
def teclado(x, y, w, z, R):
    B(_p()).add(tr(cbox(12.5, w, 2, .8), x, y, z), '#2b323d'); nx = max(5, int(w/3.5))
    for i in range(3):
        for j in range(nx): (i == 2 and nx*.3 < j < nx*.7) or B(_p()).add(tr(cbox(2.8, w/nx*.74, 1.3, .4), x-3.7+i*3.7, y+((j+.5)/nx-.5)*(w-3), z+1.8), NA_ if R.random() < .05 else R.choice(TECLA))
    B(_p()).add(tr(cbox(2.8, w*.36, 1.3, .4), x+3.7, y, z+1.8), '#e6ebf1')
def puesto_(w, c, R, casco='#c4ccd8', temas=None):   # pupitre completo, mirando a +x: pantallas al fondo, mandos delante, faldón con luz, ventilación y cables por detrás
    B(_p()).add(tr(cbox(50, w, 24, 4), -8, 0), casco); B(_p()).add(tr(cbox(30, w-6, 9, 3.4), -15, 0, 22), '#39424f'); B(_p()).add(tr(cbox(16, w-8, 2.4, 1), 7.5, 0, 23), mix(casco, '#1a2230', .42)); B(_a()).add(tr(cbox(6, w+4, 30, 2.4), -33, 0), '#5a6678')
    [B(_p()).add(tr(cbox(48, 5, 29, 2), -8, s*(w/2)), mix(c, '#2b323d', .5)) for s in (-1, 1)]; B(glow(3)).add(tr(cbox(1.6, w-10, 1.6, .4), 17.6, 0, 20), c)   # costados de color y tira de luz bajo el canto
    n = 1 if w < 86 else 2 if w < 125 else 3; an = [1] if n == 1 else [.62, .38] if n == 2 else [.27, .46, .27]; T_ = temas or R.sample(['onda', 'radar', 'barras', 'texto', 'plano'], n); y = -(w-14)/2; R.random() < .5 and n == 2 and an.reverse()
    for q, t in zip(an, T_): L_ = (w-14)*q; lcd(-15, y+L_/2, 21, L_-8, 31, c if t != 'texto' else R.choice([c, VE_]), t, R); y += L_
    kw = min(46, w*.42); yk = R.choice([-1, 1])*w*.1 if n > 1 else 0; teclado(8, yk, kw, 25.4, R); L0, L1 = -w/2+9, w/2-9
    for a, b in ((L0, yk-kw/2-4), (yk+kw/2+4, L1)):   # lo que cabe a cada lado del teclado: palanca de mando, deslizadores, ruedas o botonera
        if b-a < 12: continue
        t = R.choice(['palanca', 'desliza', 'ruedas', 'botones']); ym = (a+b)/2
        if t == 'palanca': B(cloth(), True).add(tr(lathe([(6.4, 0), (5, 2.4), (2.4, 4)], 18), 8, ym, 25.4), '#1c2028'); B(metal(), True).add(tube([(8, ym, 28), (9.6, ym+1.4, 38)], 1.5, 8), '#8f9bab'); B(gloss(), True).add(tr(ball(3.6, 14), 9.9, ym+1.7, 40), RO_)
        elif t == 'desliza':
            for k in range(int((b-a)/5)): q = a+3+k*5; B(soil()).add(tr(cbox(12, 1.3, .5, .1), 8, q, 25.6), '#0e1218'); B(_p()).add(tr(cbox(2.6, 3.8, 3, .8), 8+R.uniform(-4, 4), q, 25.8), R.choice(['#f0f3f7', NA_, '#f0f3f7']))
        elif t == 'ruedas': [(B(metal(), True).add(tr(cyl(3.6, 3.4, 18, .9), 8, a+5+k*9.5, 25.4), '#20262f'), B(glow(3)).add(tr(cbox(3.2, .9, .4, .1), 9.4, a+5+k*9.5, 28.9), c)) for k in range(int((b-a)/9.5))]
        else: [B(glow(2.6), True).add(tr(cyl(1.7, 1.3, 10, .4), 3.6+i*4.4, a+3.4+k*5, 25.4), R.choice([RO_, NA_, VE_, c, '#dfe6ee', '#dfe6ee'])) for i in range(3) for k in range(int((b-a)/5))]
    [B(soil()).add(tr(cbox(3, w*.3, .6, .1), -30+0*k, s*w*.26, 30.2), '#12161c') for k, s in enumerate((-1, 1))]
    if R.random() < .6: s = R.choice([-1, 1]); q = s*(w/2-3); (B(_p(), True).add(tr(lathe([(3.4, 0), (3.6, 6), (3, 6), (2.8, 2)], 16, False), -4, q*.98, 29.4), R.choice(['#f0f0ea', '#e07a4a', '#5a9ac0'])), B(gloss(), True).add(tr(cyl(2.9, .4, 14, .1), -4, q*.98, 33.4), '#3a2010')) if w > 100 else B(cloth()).add(tr(cbox(6, 6, .5, .1), -4, q*.94, 29.6, rot=.2), '#ffe27a')
# ---------------------------------------------------------------- suelo con historia (no choca)
def arqueta(x, y, a, R, w=74, d=46):   # registro abierto: fosa con haces de cables, placa con luces, la tapa apoyada al lado y una linterna
    def en():
        B(_a()).add(prism(rrect(-w/2-6, -d/2-6, w/2+6, d/2+6, 5).difference(sbox(-w/2, -d/2, w/2, d/2)), 0, 3, 1), '#6c788a'); B(soil()).add(tr(cbox(w, d, .4, .1), 0, 0, .7), '#0b0e13'); [B(metal(), True).add(tr(cyl(1.8, 1.4, 8, .4), p*(w/2+3), q*(d/2+3), 2.6), '#d0d8e2') for p in (-1, 1) for q in (-1, 1)]
        for k, c in enumerate(['#c8482a', '#e8b83a', '#2f6ac8', '#4a8a5a', '#c87a3a', '#8f9bab']): q = -d/2+6+k*(d-20)/5; B(cloth(), True).add(tube(cur([(-w/2, q, 2.6), (-w*.2, q+R.uniform(-3, 3), 3.4), (w*.12, q+R.uniform(-4, 4), 3.2), (w/2, q+R.uniform(-2, 2), 2.6)]), 1.7, 8), c)
        B(_p()).add(tr(cbox(24, 13, 2.4, .5), w*.22, d/2-8, 1.4), '#1f6a4a'); [B(glow(5)).add(tr(cbox(1.8, 1.8, .8, .1), w*.22-8+k*4, d/2-10+(k % 2)*5, 3.8), R.choice([VE_, NA_, CI_])) for k in range(5)]
        t = R.uniform(-.25, .25); s = R.choice([-1, 1])
        def tapa(): B(_a()).add(tr(cbox(w, d*.92, 3, 1), 0, 0), '#8e9aaa'); B(_p()).add(tr(cbox(w-14, d*.92-14, .8, .2), 0, 0, 3), '#7d899a'); [B(soil()).add(tr(cbox(14, 4.4, .5, .1), q*w*.26, 0, 3.8), '#12161c') for q in (-1, 1)]
        grupo(tapa, w*.16, s*(d+10), 0, t); B(metal(), True).add(tube([(-w*.34, s*(d/2+16), 4), (-w*.34+20, s*(d/2+22), 4)], 3, 12, 4.4), '#e8b83a')
    grupo(en, x, y, 0, a)
def reja(x, y, a, R, w=96, d=52, c='#ff9a4a'):   # rejilla del suelo que deja ver las tuberías y la luz del piso de abajo
    def en():
        B(soil()).add(tr(cbox(w, d, .3, .1), 0, 0, .7), '#0a0d12'); [B(metal(), True).add(tube([(-w/2, q, 1.4), (w/2, q, 1.4)], r, 10), cc) for q, r, cc in ((-d*.27, 5, '#a8643a'), (d*.02, 3.4, '#4a7a9a'), (d*.27, 4.4, '#7a8696'))]; B(glow(2.4)).add(tr(cbox(w*.9, 2, .6, .1), 0, d*.4, 1), c)
        [B(_a()).add(tr(cbox(2, d, 2.2, .5), -w/2+4+k*8, 0, 5), '#7a8696') for k in range(int(w/8))]; [B(_a()).add(tr(cbox(w, 1.6, 1.6, .4), 0, q, 4.8), '#66727f') for q in np.arange(-d/2+8, d/2, 12)]; B(_a()).add(prism(rrect(-w/2-5, -d/2-5, w/2+5, d/2+5, 4).difference(sbox(-w/2, -d/2, w/2, d/2)), 0, 7.4, 1.4), '#5a6678')
    grupo(en, x, y, 0, a)
def escotilla(x, y, a, R, r=36):   # tapa redonda con volante y bisagra
    def en():
        B(_a(), True).add(lathe([(r+7, 0), (r+7, 3), (r+3, 5), (r, 5), (r-1, 3), (r-1, 1)], 44, False), '#5a6678'); B(_a(), True).add(lathe([(r-3, 0), (r-3, 4), (r-6, 6), (.4, 7)], 44), '#8f9bab'); B(metal(), True).add(tr(torus(r*.45, 2, 34, 8), 0, 0, 13), '#e8a83a'); [B(metal(), True).add(tube([(0, 0, 12), (*pol_(0, 0, k*TAU/3, r*.45), 13)], 1.6, 8), '#e8a83a') for k in range(3)]; B(metal(), True).add(cyl(4, 14, 16, 1.4), '#c8d0da'); B(_a()).add(tr(cbox(12, 26, 8, 2), r+3, 0), '#39424f')
        [B(metal(), True).add(tr(cyl(2, 2, 8, .5), *pol_(0, 0, k*TAU/8+.2, r+4), 4), '#c8d0da') for k in range(8)]; words('E-%02d' % R.randint(1, 40), 0, r*.72, 9, 6.6, .5, '#2b323d', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
    grupo(en, x, y, 0, a)
def goteo(x, y, r, R, c='#171b22'):   # charco de aceite con gotas sueltas y el rastro de una pisada
    m = mat('aceite', .12, noise=.05, coat=.8); sd = R.randint(0, 9999); slab(irreg(circle(x, y, r, 26), -r*.32, r*.3, sd, r*.42), 0, .55, c, m, .1); a = R.uniform(0, 6)
    for k in range(9): q = R.uniform(1.05, 2.1); slab(circle(*pol_(x, y, a+R.uniform(-.9, .9), r*q), r*.17*(2.4-q)*R.uniform(.5, 1), 12), 0, .5, c, m, .05)
def roce(x, y, a, L, R, c='#2b323d', k=2):   # derrape de ruedas: dos trazos curvos que se abren
    b = R.uniform(-.7, .7); P_ = [pol_(x, y, a+b*t, L*t) for t in np.linspace(0, 1, 14)]
    for q in range(k):
        n = [(p[0]-math.sin(a)*q*15, p[1]+math.cos(a)*q*15) for p in P_]
        for i in range(13): R.random() < .82 and slab(LineString([n[i], n[i+1]]).buffer(1+2*math.sin(math.pi*(i+.5)/13), cap_style=2), 0, .4+i*.01, c, mat('goma', .7, noise=.4, nscale=12, ao=0), .05)
def bandeja(P_, R, w=26):   # canaleta de cables fijada al suelo: riel, cinco mangueras y bridas
    l = LineString(P_); B(_a()).add(prism(l.buffer(w/2, cap_style=2, join_style=2), 0, 1.6, .4), '#39424f'); [B(_a()).add(prism(polys(l.parallel_offset(s*(w/2-1.4), 'left', join_style=2).buffer(1.6, cap_style=2))[0], 0, 6, .6), '#6c788a') for s in (-1, 1)]
    for k, c in enumerate(['#c8482a', '#2f6ac8', '#e8b83a', '#4a5464', '#4a8a5a']): q = l.parallel_offset((k-2)*(w-9)/5, 'left', join_style=2); C_ = list(q.coords); B(cloth(), True).add(tube([(p[0], p[1], 3.4) for p in C_], 1.9, 8), c)
    for t in np.arange(20, l.length-6, 44): p, q = l.interpolate(t), l.interpolate(t+1); B(_p()).add(tr(cbox(5, w+2, 7, 1), p.x, p.y, rot=math.atan2(q.y-p.y, q.x-p.x)), '#8f9bab')
# ---------------------------------------------------------------- enseres medianos (chocan)
def carrito(x, y, a, R, c='#c8482a'):   # carro de herramientas con la bandeja de arriba llena
    def en():
        B(_p()).add(tr(cbox(74, 44, 34, 4), 0, 0, 6), c); B(_p()).add(tr(cbox(66, 36, 1.2, .3), 0, 0, 40), '#22282f'); [B(soil(), True).add(tr(cyl(5, 7, 14, 1.4), p*30, q*17), '#14171c') for p in (-1, 1) for q in (-1, 1)]; B(metal(), True).add(tube([(38, -17, 38), (46, -17, 42), (46, 17, 42), (38, 17, 38)], 2, 8), '#c8d0da')
        [B(metal(), True).add(tube([(-28+q*7.5, -13, 42.4), (-28+q*7.5+R.uniform(-2, 2), 3+R.uniform(0, 5), 42.4)], 1.4, 8, 2.4), ['#c8d0da', '#e8b83a', '#c8d0da'][q % 3]) for q in range(5)]; B(_p(), True).add(tr(cyl(7, 9, 20, 1.4), 20, -8, 41), '#3a7ac0'); B(gloss(), True).add(tr(cyl(5, .6, 16, .1), 20, -8, 50), '#12161c'); B(cloth()).add(tr(cbox(18, 14, 2.4, 1.2), 18, 9, 41, rot=.5), '#d9563a'); B(metal(), True).add(tr(torus(4.4, 1.4, 16, 6), -2, 12, 42.4), '#8f9bab')
    grupo(en, x, y, 0, a); solcaja(x, y, 74, 44, a)
def bobina(x, y, R, c='#2f6ac8', r=30):   # carrete de cable tumbado
    B(wood(), True).add(tr(cyl(r, 5, 36, 1.4), x, y), '#b9803f'); [B(cloth(), True).add(tr(torus(r*.74, 3, 36, 8), x, y, 8+k*5.4), jit(c, .08)) for k in range(4)]; B(wood(), True).add(tr(cyl(r*.98, 5, 36, 1.4), x, y, 28), '#a8703a'); B(soil(), True).add(tr(cyl(r*.24, .6, 18, .1), x, y, 33), '#14100c'); [B(metal(), True).add(tr(cyl(2.2, 1.6, 8, .4), *pol_(x, y, k*TAU/5+.3, r*.62), 33), '#c8d0da') for k in range(5)]
    a = R.uniform(0, 6); B(cloth(), True).add(tube(cur([(*pol_(x, y, a, r*.8), 20), (*pol_(x, y, a+.4, r*1.35), 5), (*pol_(x, y, a+.2, r*1.9), 3), (*pol_(x, y, a-.2, r*2.2), 3)]), 2.6, 8), c); sol(x, y, r)
def generador(x, y, a, R, c='#e8a83a'):   # grupo electrógeno: motor de aletas, cuadro con relojes y escape
    def en():
        B(_a()).add(tr(cbox(128, 66, 8, 2), 0, 0), '#39424f'); B(_p()).add(tr(cbox(58, 56, 34, 6), -30, 0, 8), c); [B(_a()).add(tr(cbox(3.4, 50, 36, 1), 8+k*6.6, 0, 8), '#8f9bab') for k in range(7)]; B(_a(), True).add(tube([(4, 0, 27), (50, 0, 27)], 14, 20), '#6c788a'); B(_p()).add(tr(cbox(11, 50, 30, 3), 56, 0, 8), '#c4ccd8')
        [(B(metal(), True).add(tr(cyl(7, 2, 22, .6), -44, -14+k*14, 42), '#20262f'), B(_p(), True).add(tr(cyl(5.4, .6, 20, .1), -44, -14+k*14, 44), '#f0f3f7'), B(glow(2)).add(tr(cbox(4.4, .9, .5, .1), -43, -14+k*14, 44.8, rot=k*1.1), RO_)) for k in range(3)]; [B(glow(4), True).add(tr(cyl(2, 1.4, 10, .3), -18, -16+k*8, 42), [VE_, VE_, NA_, RO_][k]) for k in range(4)]; B(metal(), True).add(tube(cur([(30, -24, 38), (38, -33, 44), (56, -40, 40), (70, -40, 30)]), 5, 12), '#a8703a')
    grupo(en, x, y, 0, a); solcaja(x, y, 128, 66, a)
def robot(x, y, a, R, c='#e8ecf2'):   # barrendero: disco con ojo, cepillos y banderín
    def en(): B(_p(), True).add(tr(lathe([(25, 0), (27, 5), (25, 12), (18, 16), (.4, 17)], 40), 0, 0, 3), c); B(_p(), True).add(tr(torus(24, 1.6, 40, 6), 0, 0, 12), NA_); B(gloss(), True).add(tr(cyl(8, 3, 24, 1), 7, 0, 18.6), '#12202c'); B(glow(5), True).add(tr(cyl(3, 1, 14, .3), 9, 0, 21.4), CI_); [[B(cloth(), True).add(tube([(16, s*17, 5), (*pol_(16, s*17, k*TAU/9, 13), 1.6)], .8, 5), '#e8b83a') for k in range(9)] for s in (-1, 1)]; B(metal(), True).add(tube([(-14, 0, 18), (-17, 0, 44)], .9, 6), '#8f9bab'); B(cloth()).add(tr(prism([(0, 0), (-14, 5), (0, 10)], 0, 1, .2), -16, -2, 42), '#ff7a2a')
    grupo(en, x, y, 0, a); sol(x, y, 26)
def armario(x, y, a, R, n=2, c='#39424f'):   # bastidores de ordenador vistos desde arriba: ventiladores con aspas, ranuras y luces
    def en():
        for k in range(n):
            q = (k-(n-1)/2)*60; B(_p()).add(tr(cbox(57, 46, 72, 3), q, 0), c); B(_p()).add(tr(cbox(51, 40, 1.4, .4), q, 0, 72), mix(c, '#ffffff', .1))
            for s in (-1, 1): B(soil(), True).add(tr(cyl(9.5, .6, 26, .1), q+s*12, -6, 73.4), '#0a0d12'); [B(_a()).add(tr(prism([(1.6, -1), (8.8, -2.8), (8.8, 1.8), (1.6, 1.2)], 0, .9, .2), q+s*12, -6, 74, rot=u*TAU/5+k), '#8f9bab') for u in range(5)]; B(metal(), True).add(tr(torus(9.8, .9, 26, 6), q+s*12, -6, 74.4), '#8f9bab')
            [B(glow(4)).add(tr(cbox(2, 1.8, .7, .1), q-20+u*4.4, 14, 73.4), R.choice([CI_, VE_, VE_, NA_, mix(CI_, '#000000', .7)])) for u in range(10)]
    grupo(en, x, y, 0, a); solcaja(x, y, 60*n, 46, a)
def depositoagua(x, y, r, R, c='#c4ccd8'):   # aljibe abierto: agua honda con ondas, escalerilla por dentro, tubo que vierte y nivel de colores
    B(_p(), True).add(tr(lathe([(r, 0), (r, 56), (r-1.6, 60), (r-6, 60), (r-7, 57), (r-7, 30)], 56, False), x, y), c); [B(_a(), True).add(tr(torus(r+.6, 2, 56, 7), x, y, z), '#5a6678') for z in (14, 44)]; w = water('aljibe', '#083a56', '#3aa6c8', '#e6fbff', scale=3.2); pool(circle(x, y, r-6.5, 60), 47, w, r*.5, 3)
    a = R.uniform(0, 6); B(metal(), True).add(tube(cur([(*pol_(x, y, a, r+26), 8), (*pol_(x, y, a, r+22), 60), (*pol_(x, y, a, r+4), 70), (*pol_(x, y, a, r-14), 66), (*pol_(x, y, a, r-17), 54)]), 5, 12), '#c87a3a'); B(cloth(), True).add(tr(lathe([(9, 0), (6, 1.4), (3, 1.8)], 20), *pol_(x, y, a, r-17), 47.4), '#e6fbff'); [_onda(*pol_(x, y, a, r-17), q, 48, r, x, y) for q in (13, 20)]
    b = a+2.2; [B(metal(), True).add(tube([(*pol_(x, y, b+s*.1, r-3), 63), (*pol_(x, y, b+s*.1, r-11), 63), (*pol_(x, y, b+s*.1, r-12), 48)], 1.3, 8), '#d6dce4') for s in (-1, 1)]; [slab(circle(*pol_(x, y, b+1.2+k*.16, r-3.4), 2.4, 12), 60, 61.4, q, glow(2), .2) for k, q in enumerate((VE_, NA_, RO_))]
    for k in range(3): px, py = pol_(x, y, a+2.6+k*1.1, r*.42); B(leaf(), True).add(tr(prism(Polygon([(0, 0)]+[(math.cos(u)*5.6, math.sin(u)*5.6) for u in np.linspace(.3, TAU-.3, 18)]), 0, .8, .2), px, py, 47.8+k*.2, rot=k*2), '#5ab04a')
    sol(x, y, r)
def _onda(px, py, q, z, r, x, y): p = circle(px, py, q, 40).difference(circle(px, py, q-1, 40)).intersection(circle(x, y, r-7.5, 50)); [B(gloss()).add(prism(s, z, z+.3, .05), '#a8e4f4') for s in polys(p) if s.geom_type == 'Polygon' and not s.interiors]
def suelovivo(reg, n, sd, pares=None, lib=54, c='#ff9a4a'):   # reparte registros, rejas, tapas, aceite y roces por una zona, sin pisar nada que choque ni lo ya puesto
    R = random.Random(sd); shapely.prepare(reg); x0, y0, x1, y1 = reg.bounds; ya = []; S_ = [(a, b, r) for a, b, r, *_ in DATA['sol']]; k = 0
    for _ in range(900):
        if k >= n: break
        x, y = R.uniform(x0, x1), R.uniform(y0, y1); t = (pares or ['reja', 'aceite', 'roce', 'arqueta', 'aceite', 'escotilla', 'roce'])[k % len(pares or range(7))]; l = lib if t in ('reja', 'arqueta', 'escotilla') else lib*.55
        if not reg.contains(Point(x, y).buffer(l)) or any(math.hypot(x-a, y-b) < r+l for a, b, r in S_) or any(math.hypot(x-a, y-b) < 150 for a, b in ya): continue
        a = R.choice([0, math.pi/2]); ya.append((x, y)); k += 1; arqueta(x, y, a, R) if t == 'arqueta' else reja(x, y, a, R, c=c) if t == 'reja' else escotilla(x, y, a, R) if t == 'escotilla' else goteo(x, y, R.uniform(13, 24), R) if t == 'aceite' else roce(x, y, R.uniform(0, 6), R.uniform(70, 130), R)
    return ya
def butaca(c, R, jefe=False):   # asiento de mando, mirando a +x: pie de cinco patas, cojín con costura, respaldo envolvente y brazos con mandos
    k = 1.35 if jefe else 1; osc = mix(c, '#000000', .28); cla = mix(c, '#ffffff', .16)
    [(B(metal(), True).add(tube([(0, 0, 5), (*pol_(0, 0, q*TAU/5+.3, 17*k), 3)], 2.2, 8, 1.6), '#8f9bab'), B(soil(), True).add(tr(cyl(2.6, 3, 10, .6), *pol_(0, 0, q*TAU/5+.3, 17*k)), '#14171c')) for q in range(5)]; B(metal(), True).add(cyl(5, 14, 14, 1), '#6c788a')
    B(_p()).add(prism(rrect(-15*k, -14.5*k, 14*k, 14.5*k, 6*k), 13, 17, 1.4), '#2b323d'); B(cloth(), True).add(prism(rrect(-13*k, -13*k, 12.6*k, 13*k, 5.5*k), 16, 22, 2.6), c)
    [B(cloth(), True).add(tube([(-9*k, q*k, 21.8), (10*k, q*k, 21.8)], .7, 6), osc) for q in (-5.5, 5.5)]; B(cloth(), True).add(prism(rrect(-3*k, -4*k, 9*k, 4*k, 2.4*k), 21, 22.6, .8), cla)
    A = np.linspace(math.pi-.95, math.pi+.95, 15); L_ = [pol_(4*k, 0, u, 20.5*k) for u in A]; B(cloth(), True).add(prism(LineString(L_).buffer(4.2*k, cap_style=1), 15, 46 if jefe else 40, 3), osc); B(cloth(), True).add(prism(LineString(L_[2:-2]).buffer(1.7*k, cap_style=1), 38, 47.6 if jefe else 41.6, 1), c); B(cloth()).add(tr(cbox(7*k, 15*k, 9, 3), -15*k, 0, 38 if jefe else 33), cla)
    for s in (-1, 1): B(_p()).add(tr(cbox(19*k, 5.4*k, 4, 1.6), 2*k, s*16.6*k, 24), '#39424f'); B(metal(), True).add(tube([(-3*k, s*16.6*k, 14), (-1*k, s*16.6*k, 25)], 1.4, 7), '#8f9bab'); [B(glow(4)).add(tr(cbox(1.8, 1.8, .6, .1), (4+q*3)*k, s*16.6*k, 28), [CI_, NA_, VE_][q]) for q in range(3)]
def cabe(x, y, r, reg=None): return (reg is None or reg.contains(Point(x, y).buffer(r))) and all(math.hypot(x-a, y-b) > r+q+4 for a, b, q, *_ in DATA['sol'])
def brida(x, y, a, r=8, c='#5a6678'): grupo(lambda: (B(_a()).add(tr(cbox(7, r*2+8, r*2+5, 2), 0, 0), c), [B(metal(), True).add(tr(cyl(1.4, 1, 8, .3), 0, s*(r+1), r*2+5), '#c8d0da') for s in (-1, 1)]), x, y, 0, a)
def ventanal(x, y, w, d, z, R, c='#1f6a9a'):   # paño de cristal con el espacio detrás: cielo hondo, nebulosa, estrellas y un filo de luz
    terrain(x-w/2, y-d/2, x+w/2, y+d/2, 1.5, lambda X, Y: np.full(np.shape(X), z), lambda X, Y, Z: ramp(np.clip(.5+gnoise(X, Y, .017, 5, 4).ravel()*.9+(Y.ravel()-y)/d*.25, 0, 1), [(0, '#050a1c'), (.45, '#10245a'), (.72, '#2f6ac0'), (1, '#8ac8f0')]), glow(1.1), tag='vent')
    [B(glow(5)).add(tr(cyl(R.choice([.5, .5, .8, 1.2]), .3, 6, .05), x+R.uniform(-w/2+2, w/2-2), y+R.uniform(-d/2+2, d/2-2), z+.3), R.choice(['#ffffff', '#ffffff', '#ffe2b0', '#b0e4ff'])) for _ in range(int(w*d/42))]; B(glow(1.6)).add(tr(prism([(-w*.34, -d/2+1), (-w*.24, -d/2+1), (-w*.32, d/2-1), (-w*.42, d/2-1)], 0, .3, .05), x, y, z+.5), '#5a9ad0')
