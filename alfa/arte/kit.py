"""Taller 3D de Asedio (alfa). Todo se escribe en píxeles del juego: x a la derecha, y hacia abajo, z = altura.
Se modela con Blender (módulo bpy de PyPI) y se fotografía justo desde arriba: así cada mapa tiene luz, sombras y materiales de verdad.
Uso: ver los guiones de esta carpeta (ciudadela.py…)."""
import bpy, math, random, sys, os, time
import numpy as np
from mathutils import Matrix
from scipy.spatial import Voronoi
import shapely
from shapely.geometry import Polygon, Point, box as sbox, LineString, MultiPolygon
from shapely.ops import unary_union
TAU = math.tau
RNG = random.Random(7); NR = np.random.default_rng(7)
def seed(n):
    global NR
    RNG.seed(n); NR = np.random.default_rng(n)
def lin(c):
    if isinstance(c, str): c = c if len(c) == 7 else '#'+''.join(q*2 for q in c[1:]); c = [int(c[i:i+2], 16)/255 for i in (1, 3, 5)]
    return np.array([x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c[:3]])
def mix(a, b, t): a, b = (lin(c) if isinstance(c, str) else c for c in (a, b)); return a*(1-t)+b*t
def jit(c, k=.08):
    c = lin(c) if isinstance(c, str) else np.array(c); f = 1+RNG.uniform(-k, k); return np.clip(c*f*np.array([1+RNG.uniform(-k, k)*.35 for _ in range(3)]), 0, 1)
def pick(cs, k=.08): return jit(RNG.choice(cs), k)

# ---------------------------------------------------------------- materiales
MATS = {}
def mat(name, rough=.8, metal=0, noise=.18, nscale=2.2, bump=.0, bscale=30, ao=.55, emit=0, trans=0, spec=.35, streak=None, coat=0):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']
    at = n.new('ShaderNodeAttribute'); at.attribute_name = 'Col'; col = at.outputs['Color']
    geo = n.new('ShaderNodeNewGeometry')
    if noise:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = nscale; t.inputs['Detail'].default_value = 5; t.inputs['Roughness'].default_value = .62
        if streak:
            mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = streak; L.new(geo.outputs['Position'], mp.inputs[0]); L.new(mp.outputs[0], t.inputs['Vector'])
        else: L.new(geo.outputs['Position'], t.inputs['Vector'])
        r = n.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = 1-noise; r.inputs[4].default_value = 1+noise; L.new(t.outputs['Fac'], r.inputs[0])
        mu = n.new('ShaderNodeVectorMath'); mu.operation = 'SCALE'; L.new(col, mu.inputs[0]); L.new(r.outputs[0], mu.inputs['Scale']); col = mu.outputs[0]
    if ao:
        a = n.new('ShaderNodeAmbientOcclusion'); a.inputs['Distance'].default_value = .22; a.samples = 6
        r2 = n.new('ShaderNodeMapRange'); r2.inputs[1].default_value = .25; r2.inputs[2].default_value = .95; r2.inputs[3].default_value = 1-ao; r2.inputs[4].default_value = 1; L.new(a.outputs['AO'], r2.inputs[0])
        mu = n.new('ShaderNodeVectorMath'); mu.operation = 'SCALE'; L.new(col, mu.inputs[0]); L.new(r2.outputs[0], mu.inputs['Scale']); col = mu.outputs[0]
    L.new(col, b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Specular IOR Level'].default_value = spec
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    if emit:   # ilumina con toda su fuerza, pero a la cámara llega con su color (sin quemarse en blanco)
        L.new(at.outputs['Color'], b.inputs['Emission Color']); lp = n.new('ShaderNodeLightPath'); r3 = n.new('ShaderNodeMapRange'); r3.inputs[3].default_value = emit; r3.inputs[4].default_value = min(emit, .8); L.new(lp.outputs['Is Camera Ray'], r3.inputs[0]); L.new(r3.outputs[0], b.inputs['Emission Strength'])
    if trans:
        b.inputs['Subsurface Weight'].default_value = 0; tr = n.new('ShaderNodeBsdfTranslucent'); L.new(col, tr.inputs['Color']); ms = n.new('ShaderNodeMixShader'); ms.inputs[0].default_value = trans; L.new(b.outputs[0], ms.inputs[1]); L.new(tr.outputs[0], ms.inputs[2]); L.new(ms.outputs[0], n['Material Output'].inputs['Surface'])
    if bump:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = bscale; t.inputs['Detail'].default_value = 6; L.new(geo.outputs['Position'], t.inputs['Vector']); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02; L.new(t.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    MATS[name] = m; return m
def stone(): return mat('stone', .82, noise=.16, nscale=3, bump=.45, bscale=22)
def wood(): return mat('wood', .62, noise=.25, nscale=2.2, streak=(1.2, 9, 1), bump=.2, bscale=26)
def cloth(): return mat('cloth', .92, noise=.1, nscale=5, bump=.15, bscale=60, trans=.25)
def gold(): return mat('gold', .26, metal=1, noise=.08, nscale=6, ao=.6)
def metal(): return mat('metal', .38, metal=.9, noise=.14, nscale=7, ao=.6)
def leaf(): return mat('leaf', .6, noise=.0, ao=.35, trans=.3)
def gloss(): return mat('gloss', .22, noise=.05, ao=.4, coat=.6)
def glow(k=6): return mat('glow%g' % k, .5, noise=0, ao=0, emit=k)
def soil(): return mat('soil', .95, noise=.3, nscale=4, bump=.8, bscale=16)
def water(name='agua', deep='#0c5a78', shallow='#3fb7c4', foam='#d8fbff', scale=2.4, wave=.35, rough=.06, red=0):
    # Col.r = orilla (1) → fondo (0). Hondo oscuro a manchas, orilla clara, hebras de luz suaves (ruido plegado, no celdas) y espuma rota pegada a la piedra. red>0: red de celdas (hielo agrietado, chocolate)
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']; geo = n.new('ShaderNodeNewGeometry').outputs['Position']; at = n.new('ShaderNodeAttribute'); at.attribute_name = 'Col'; sep = n.new('ShaderNodeSeparateColor'); L.new(at.outputs['Color'], sep.inputs[0]); orl = sep.outputs[0]
    def ns(sc, det=3, vec=None, dist=0):
        q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = sc; q.inputs['Detail'].default_value = det; q.inputs['Distortion'].default_value = dist; L.new(vec or geo, q.inputs['Vector']); return q
    def ma(op, a, c=None, d=None):
        q = n.new('ShaderNodeMath'); q.operation = op
        for k, v in enumerate((a, c, d)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[k].default_value = v
            else: L.new(v, q.inputs[k])
        return q.outputs[0]
    def mr(v, a, c, d=0, e=1):
        q = n.new('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHSTEP'
        for k, x in ((1, a), (2, c), (3, d), (4, e)): q.inputs[k].default_value = x
        L.new(v, q.inputs[0]); return q.outputs[0]
    def mx(f, a, c):
        q = n.new('ShaderNodeMix'); q.data_type = 'RGBA'; L.new(f, q.inputs[0])
        for k, v in ((6, a), (7, c)):
            if isinstance(v, str): q.inputs[k].default_value = (*lin(v), 1)
            else: L.new(v, q.inputs[k])
        return q.outputs[2]
    wp = n.new('ShaderNodeVectorMath'); wp.operation = 'MULTIPLY_ADD'; wp.inputs[1].default_value = (.45, .45, .45); L.new(ns(1.1, 1).outputs['Color'], wp.inputs[0]); L.new(geo, wp.inputs[2]); W = wp.outputs[0]
    man = ns(.8, 4, W).outputs['Fac']; dep = ma('ADD', orl, ma('MULTIPLY', ma('SUBTRACT', man, .5), ma('MULTIPLY_ADD', orl, -.5, 1.0)))   # manchas de fondo
    dk = tuple(v*.62 for v in lin(deep)); c0 = n.new('ShaderNodeMix'); c0.data_type = 'RGBA'; c0.inputs[6].default_value = (*dk, 1); c0.inputs[7].default_value = (*lin(deep), 1); L.new(mr(dep, -.12, .28), c0.inputs[0])
    col = mx(mr(dep, .02, .92), c0.outputs[2], shallow)
    # cantos del lecho: se adivinan donde cubre poco
    ca = n.new('ShaderNodeTexVoronoi'); ca.inputs['Scale'].default_value = 7; L.new(W, ca.inputs['Vector']); sc_ = n.new('ShaderNodeSeparateColor'); L.new(ca.outputs['Color'], sc_.inputs[0]); lec = ma('MULTIPLY', ma('MULTIPLY', mr(orl, .3, .95), mr(ca.outputs['Distance'], .55, .2)), ma('MULTIPLY_ADD', sc_.outputs[0], .3, .02)); col = mx(lec, col, '#'+''.join('%02x' % int(255*(v*.45 if v < .0031308*2 else v**(1/2.2)*.8)) for v in dk))
    # rizos de brisa: crestas cortas y tumbadas, a rachas; y un velo muy tenue de luz en lo hondo
    mp = n.new('ShaderNodeMapping'); mp.vector_type = 'POINT'; mp.inputs['Rotation'].default_value = (0, 0, .35); mp.inputs['Scale'].default_value = (1, 3.1, 1); L.new(W, mp.inputs['Vector']); zo = mr(ns(.75, 2).outputs['Fac'], .44, .64)
    r1 = mr(ns(scale*1.15, 2, mp.outputs[0]).outputs['Fac'], .585, .70); r2 = mr(ns(scale*2.6, 2, mp.outputs[0]).outputs['Fac'], .60, .70); h1 = ma('ABSOLUTE', ma('SUBTRACT', ns(scale*.5, 1, W).outputs['Fac'], .5))
    lz = ma('ADD', ma('ADD', ma('MULTIPLY', r1, .15), ma('MULTIPLY', r2, .13)), ma('MULTIPLY', mr(h1, .05, 0), .035)); lz = ma('MULTIPLY', lz, ma('MULTIPLY_ADD', zo, .82, .18))
    if red:
        v = n.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = scale; L.new(W, v.inputs['Vector']); lz = ma('MULTIPLY', mr(v.outputs['Distance'], .09, 0), ma('MULTIPLY', zo, red))
    es = ma('MULTIPLY', mr(ma('ADD', orl, ma('MULTIPLY', ma('SUBTRACT', ns(5.5, 4, W).outputs['Fac'], .5), .55)), .84, 1.02), .55)   # espuma rota de la orilla
    L.new(mx(ma('MINIMUM', ma('ADD', lz, es), .8), col, foam), b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough; w = ns(5, 2); w2 = ns(1.7, 2, W); bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = wave; bp.inputs['Distance'].default_value = .05; L.new(ma('ADD', ma('MULTIPLY', w.outputs['Fac'], .55), w2.outputs['Fac']), bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    m['agua'] = 1; MATS[name] = m; return m
def hielo_lago(name='hielolago', hondo='#0d3d5e', claro='#5fb2d8', nieve='#e9f4fd'):   # placa de lago helado: agua honda que se adivina, fracturas finas con su lámina de luz hacia dentro, burbujas atrapadas y nieve barrida por el viento
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']; geo = n.new('ShaderNodeNewGeometry').outputs['Position']
    def sal(q, *e):
        for k, v in enumerate(e):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[k].default_value = v
            else: L.new(v, q.inputs[k])
        return q.outputs[0]
    def ma(op, *e): q = n.new('ShaderNodeMath'); q.operation = op; return sal(q, *e)
    def mr(v, a, c, d=0, e=1): q = n.new('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHSTEP'; return sal(q, v, a, c, d, e)
    def ns(sc, det=3, vec=None): q = n.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = sc; q.inputs['Detail'].default_value = det; L.new(vec or geo, q.inputs['Vector']); return q
    def mueve(vec, d): q = n.new('ShaderNodeVectorMath'); q.operation = 'ADD'; L.new(vec, q.inputs[0]); q.inputs[1].default_value = d; return q.outputs[0]
    def tuerce(sc, k, vec=None): q = n.new('ShaderNodeVectorMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = (k, k, k); L.new(ns(sc, 4).outputs['Color'], q.inputs[0]); L.new(vec or geo, q.inputs[2]); return q.outputs[0]
    def borde(sc, vec): q = n.new('ShaderNodeTexVoronoi'); q.feature = 'DISTANCE_TO_EDGE'; q.inputs['Scale'].default_value = sc; L.new(vec, q.inputs['Vector']); return q.outputs['Distance']
    def mx(f_, a, c):
        q = n.new('ShaderNodeMix'); q.data_type = 'RGBA'; L.new(f_, q.inputs[0])
        for k, v in ((6, a), (7, c)):
            if isinstance(v, str): q.inputs[k].default_value = (*lin(v), 1)
            else: L.new(v, q.inputs[k])
        return q.outputs[2]
    W = tuerce(1.6, .55); W2 = tuerce(3.5, .22, mueve(geo, (7.3, 2.1, 0)))
    col = mx(mr(ns(.75, 5, W).outputs['Fac'], .36, .66), hondo, claro)
    v1 = borde(.62, W); v2 = borde(1.9, W2); z1 = mr(ns(.9, 2).outputs['Fac'], .40, .60); z2 = mr(ns(1.3, 2, mueve(geo, (3, 9, 0))).outputs['Fac'], .50, .66)
    lam = ma('MULTIPLY', mr(borde(.62, mueve(W, (.05, -.06, 0))), .13, 0), ma('MULTIPLY', z1, .42)); lam2 = ma('MULTIPLY', mr(borde(1.9, mueve(W2, (.02, -.025, 0))), .12, 0), ma('MULTIPLY', z2, .22)); col = mx(ma('MAXIMUM', lam, lam2), col, '#a9dcf2')   # láminas: la fractura baja inclinada
    f1 = ma('MULTIPLY', mr(v1, .011, .002), ma('MULTIPLY_ADD', z1, .75, .12)); f2 = ma('MULTIPLY', mr(v2, .016, .003), ma('MULTIPLY', z2, .6)); col = mx(ma('MAXIMUM', f1, f2), col, '#eefaff')
    bu = n.new('ShaderNodeTexVoronoi'); bu.inputs['Scale'].default_value = 9; L.new(geo, bu.inputs['Vector']); sc_ = n.new('ShaderNodeSeparateColor'); L.new(bu.outputs['Color'], sc_.inputs[0]); r_ = ma('MULTIPLY_ADD', sc_.outputs[1], .20, .05); bb = ma('MULTIPLY', mr(ma('DIVIDE', bu.outputs['Distance'], r_), 1, .72), ma('MULTIPLY', mr(ns(1.7, 2, mueve(geo, (1, 5, 0))).outputs['Fac'], .56, .66), mr(sc_.outputs[0], .45, .55))); col = mx(ma('MULTIPLY', bb, .5), col, '#d9f2fc')   # burbujas en racimos
    mp = n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, -.5); mp.inputs['Scale'].default_value = (.55, 2.0, 1); L.new(tuerce(1.2, .35), mp.inputs['Vector']); nv = ma('MULTIPLY', mr(ma('ADD', ns(1.0, 6, mp.outputs[0]).outputs['Fac'], ma('MULTIPLY', ma('SUBTRACT', ns(22, 3).outputs['Fac'], .5), .16)), .57, .68), .82); col = mx(nv, col, nieve)
    L.new(col, b.inputs['Base Color']); L.new(ma('MULTIPLY_ADD', nv, .75, .07), b.inputs['Roughness']); b.inputs['Coat Weight'].default_value = .6; b.inputs['Coat Roughness'].default_value = .1
    bp = n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .02; L.new(ma('ADD', ma('MULTIPLY', nv, 1.4), ma('SUBTRACT', ma('MULTIPLY', ns(3, 3).outputs['Fac'], .5), f1)), bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    MATS[name] = m; return m
def glass(tint='#dff4ff', rough=.02):
    k = 'glass' + tint
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new(k); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin(tint), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Alpha'].default_value = .22; b.inputs['Coat Weight'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 1; MATS[k] = m; return m

# ---------------------------------------------------------------- mallas por lotes: miles de piezas en un solo objeto
class Batch:
    n = 0
    def __init__(s, name, material, smooth=False, coll=None): s.name, s.m, s.smooth, s.coll = name, material, smooth, coll; s.V, s.I, s.N, s.C, s.S, s.Nr, s.nv = [], [], [], [], [], [], 0
    def add(s, geo, col, smooth=None, normals=None):   # geo = (V n×3, F lista de caras) o (V, I plano, tamaños)
        Batch.n += 1; V, F = geo[0], geo[1]; V = np.asarray(V, float)+np.array([0, 0, (Batch.n*7 % 11)*.006])   # cada pieza, una pizca más arriba que la anterior: dos caras a la misma altura salían negras donde se pisan
        if len(geo) == 3: I, N = np.asarray(geo[1]), np.asarray(geo[2])
        else: I = np.concatenate([np.asarray(f) for f in F]); N = np.array([len(f) for f in F])
        c = lin(col) if isinstance(col, str) else np.asarray(col, float)
        if c.ndim == 1: c = np.tile(c, (len(V), 1))
        s.V.append(V); s.I.append(I+s.nv); s.N.append(N); s.C.append(c); s.S.append(np.full(len(N), s.smooth if smooth is None else smooth)); s.nv += len(V)
        s.Nr.append(normals if normals is not None else np.zeros((len(V), 3))); return s
    def commit(s):
        if not s.V: return None
        V = np.concatenate(s.V)*np.array([.01, -.01, .01]); I = np.concatenate(s.I); N = np.concatenate(s.N); st = np.concatenate([[0], np.cumsum(N)[:-1]])
        # se invierte y: hay que dar la vuelta a cada cara
        idx = np.arange(len(I)); end = np.repeat(st+N-1, N); beg = np.repeat(st, N); I = I[beg+end-idx]
        me = bpy.data.meshes.new(s.name); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(len(I)); me.loops.foreach_set('vertex_index', I.astype(np.int32)); me.polygons.add(len(N)); me.polygons.foreach_set('loop_start', st.astype(np.int32)); me.polygons.foreach_set('use_smooth', np.concatenate(s.S))
        me.update(calc_edges=True); C = np.concatenate(s.C); C = np.concatenate([C, np.ones((len(C), 1))], 1); a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', C.ravel().astype(np.float32))
        Nr = np.concatenate(s.Nr)
        if np.abs(Nr).sum() > 0: me.normals_split_custom_set_from_vertices((Nr*np.array([1, -1, 1])).tolist())
        me.materials.append(s.m); o = bpy.data.objects.new(s.name, me); (s.coll or bpy.context.scene.collection).objects.link(o); return o
BS = {}
COLL = None
def B(material, smooth=False, tag=''):   # lote actual de un material (y de la capa activa)
    k = (material.name, smooth, tag, COLL.name if COLL else '')
    if k not in BS: BS[k] = Batch('_'.join(map(str, k)), material, smooth, COLL)
    return BS[k]
def flush():
    for b in BS.values(): b.commit()
    BS.clear()
def layer(name):   # capa: 'suelo' (por defecto) o capas que se fotografían aparte
    global COLL
    if name is None: COLL = None; return
    c = bpy.data.collections.get(name)
    if not c: c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c)
    COLL = c

# ---------------------------------------------------------------- transformaciones y piezas
def tr(geo, x=0, y=0, z=0, rot=0, s=1, tilt=None):
    V = np.asarray(geo[0], float)*s
    if tilt: ax, an = tilt; V = V @ np.array(Matrix.Rotation(an, 3, ax)).T
    if rot: c, q = math.cos(rot), math.sin(rot); V = np.stack([V[:, 0]*c-V[:, 1]*q, V[:, 0]*q+V[:, 1]*c, V[:, 2]], 1)
    return (V+np.array([x, y, z]), *geo[1:])
def cbox(w, d, h, b=2):   # caja con las aristas de arriba achaflanadas (centro en x,y; base en z=0)
    b = min(b, w*.45, d*.45, h*.9); x, y = w/2, d/2; c = b*.6
    def ring(X, Y, z, k): return [(-X+k, -Y, z), (X-k, -Y, z), (X, -Y+k, z), (X, Y-k, z), (X-k, Y, z), (-X+k, Y, z), (-X, Y-k, z), (-X, -Y+k, z)]
    V = ring(x, y, 0, c)+ring(x, y, h-b, c)+ring(x-b, y-b, h, c*.6); F = [[i, (i+1) % 8, 8+(i+1) % 8, 8+i] for i in range(8)]+[[8+i, 8+(i+1) % 8, 16+(i+1) % 8, 16+i] for i in range(8)]+[list(range(16, 24))]; return np.array(V), F
def lathe(prof, n=32, cap=True):   # perfil [(r, z)…] de abajo arriba
    V = []; F = []
    for r, z in prof: V += [(math.cos(i*TAU/n)*r, math.sin(i*TAU/n)*r, z) for i in range(n)]
    for k in range(len(prof)-1): F += [[k*n+i, k*n+(i+1) % n, (k+1)*n+(i+1) % n, (k+1)*n+i] for i in range(n)]
    if cap: F.append([(len(prof)-1)*n+i for i in range(n)])
    return np.array(V), F
def cyl(r, h, n=24, b=1.5): return lathe([(r, 0), (r, h-b), (r-b*.3, h-b*.3), (r-b, h)], n)
def ball(r, n=16, half=False): m = 8; return lathe([(r*math.cos(a), r*math.sin(a)) for a in np.linspace(0 if half else -1.45, 1.45, m)], n)
def prism(poly, z0, z1, b=2):   # polígono (shapely o lista) extruido con el canto superior achaflanado
    if getattr(poly, 'interiors', None) and len(poly.interiors):   # con agujeros: tapa triangulada y un canto por cada contorno
        V, F, k = [], [], 0
        for t in shapely.constrained_delaunay_triangles(poly).geoms: c = np.array(t.exterior.coords[:-1]); u, w = c[1]-c[0], c[2]-c[0]; c = c if u[0]*w[1]-u[1]*w[0] > 0 else c[::-1]; V.append(np.c_[c, np.full(3, z1)]); F.append([k, k+1, k+2]); k += 3
        for r in (shapely.geometry.polygon.orient(poly, 1).exterior, *shapely.geometry.polygon.orient(poly, 1).interiors): c = np.array(r.coords[:-1]); n = len(c); V.append(np.concatenate([np.c_[c, np.full(n, z0)], np.c_[c, np.full(n, z1)]])); F += [[k+i, k+(i+1) % n, k+n+(i+1) % n, k+n+i] for i in range(n)]; k += 2*n
        return np.concatenate(V), F
    P = np.array(poly.exterior.coords[:-1] if hasattr(poly, 'exterior') else poly, float); a = np.sum(P[:, 0]*np.roll(P[:, 1], -1)-np.roll(P[:, 0], -1)*P[:, 1])
    if a < 0: P = P[::-1]
    n = len(P); e = np.roll(P, -1, 0)-P; e /= np.maximum(np.linalg.norm(e, axis=1, keepdims=True), 1e-6); nn = np.stack([-e[:, 1], e[:, 0]], 1); m = nn+np.roll(nn, 1, 0); m /= np.maximum((m**2).sum(1, keepdims=True), .6); Q = P+m*2*b/1.0*.5*2/2
    V = np.concatenate([np.c_[P, np.full(n, z0)], np.c_[P, np.full(n, z1-b*.8)], np.c_[Q, np.full(n, z1)]]); F = [[i, (i+1) % n, n+(i+1) % n, n+i] for i in range(n)]+[[n+i, n+(i+1) % n, 2*n+(i+1) % n, 2*n+i] for i in range(n)]+[list(range(2*n, 3*n))]; return V, F
def slab(region, z0, z1, col, m=None, b=2, tag=''):   # losa de una región entera (con agujeros: solo tapa plana + cantos)
    m = m or stone()
    for p in polys(region):
        if not p.interiors and (p.area > .7*p.convex_hull.area or len(p.exterior.coords) < 14): B(m, tag=tag).add(prism(p, z0, z1, b), col); continue   # lo muy cóncavo se triangula: como una sola cara, el hueco se rellenaba
        tri = [t for t in shapely.constrained_delaunay_triangles(p).geoms]
        for t in tri: c = np.array(t.exterior.coords[:-1]); u, w = c[1]-c[0], c[2]-c[0]; a = u[0]*w[1]-u[1]*w[0]; c = c if a > 0 else c[::-1]; B(m, tag=tag).add((np.c_[c, np.full(3, z1)], [[0, 1, 2]]), col)
        for r in [p.exterior, *p.interiors]: c = np.array(r.coords[:-1]); n = len(c); B(m, tag=tag).add((np.concatenate([np.c_[c, np.full(n, z0)], np.c_[c, np.full(n, z1)]]), [[i, (i+1) % n, n+(i+1) % n, n+i] for i in range(n)]), col)
def polys(g):
    if g.is_empty: return []
    return [g] if g.geom_type == 'Polygon' else [p for p in getattr(g, 'geoms', []) if p.geom_type == 'Polygon' and p.area > 4]
def circle(x, y, r, n=64): return Polygon([(x+math.cos(i*TAU/n)*r, y+math.sin(i*TAU/n)*r) for i in range(n)])
def rrect(x0, y0, x1, y1, r): return sbox(x0+r, y0+r, x1-r, y1-r).buffer(r, quad_segs=8)
def star(x, y, R, r, n, a0=-math.pi/2): return Polygon([(x+math.cos(a0+i*math.pi/n)*(R if i % 2 == 0 else r), y+math.sin(a0+i*math.pi/n)*(R if i % 2 == 0 else r)) for i in range(2*n)])
def stones(cells, region, z, h, cols, gap, b, k=.09, uneven=1.2, m=None, minA=60):   # coloca cada losa recortada a la región
    m = m or stone(); shapely.prepare(region); inner = region
    for c in cells:
        if not c.intersects(inner): continue
        q = c if inner.contains(c) else c.intersection(inner)
        for p in polys(q):
            p = p.buffer(-gap/2-1.5, join_style=2).buffer(1.5, quad_segs=1).simplify(.4)
            for r in polys(p):
                if r.area > minA: B(m).add(prism(Polygon(r.exterior), z, z+h+RNG.uniform(-uneven, uneven), b), pick(cols, k))
def cobbles(region, size, z, h, cols, gap=3, b=2.2, **k):   # losas irregulares
    x0, y0, x1, y1 = region.bounds; P = []; j = 0
    for y in np.arange(y0-size, y1+size, size*.87):
        P += [(x+(j % 2)*size/2+RNG.uniform(-.27, .27)*size, y+RNG.uniform(-.27, .27)*size) for x in np.arange(x0-size, x1+size, size)]; j += 1
    v = Voronoi(P); cells = [Polygon(v.vertices[r]) for r in v.regions if r and -1 not in r]; stones([c for c in cells if c.area < size*size*4], region, z, h, cols, gap, b, **k)
def ashlar(region, rowh, L0, L1, z, h, cols, ang=0, gap=2.5, b=2, **k):   # hiladas de sillares
    c = region.centroid; r0 = shapely.affinity.rotate(region, -ang, origin=c, use_radians=True) if ang else region; x0, y0, x1, y1 = r0.bounds; cells = []; y = y0
    while y < y1:
        x = x0-RNG.uniform(0, L1); 
        while x < x1: w = RNG.uniform(L0, L1); cells.append(sbox(x, y, x+w, y+rowh)); x += w
        y += rowh
    if ang: cells = [shapely.affinity.rotate(q, ang, origin=c, use_radians=True) for q in cells]
    stones(cells, region, z, h, cols, gap, b, **k)
def ringstones(x, y, r0, r1, n, z, h, cols, off=0, gap=2.5, b=2, a0=0, a1=TAU, k=.08, m=None, uneven=.6):
    m = m or stone(); s = (a1-a0)/n
    for i in range(n):
        g = gap/2; A = a0+(i+off)*s; q = 5; o = [(x+math.cos(A+g/r1+(s-2*g/r1)*t)*(r1-g), y+math.sin(A+g/r1+(s-2*g/r1)*t)*(r1-g)) for t in np.linspace(0, 1, q)]; I = [(x+math.cos(A+g/r0+(s-2*g/r0)*t)*(r0+g), y+math.sin(A+g/r0+(s-2*g/r0)*t)*(r0+g)) for t in np.linspace(1, 0, q)] if r0 > 2 else [(x, y)]
        B(m).add(prism(o+I, z, z+h+RNG.uniform(-uneven, uneven), b), pick(cols, k))
def curb(region, w, z, h, cols, L=34, b=2.5, m=None, gap=2):   # bordillo de piezas siguiendo el contorno de una región (hacia dentro)
    m = m or stone()
    for p in polys(region):
        for r in [p.exterior, *p.interiors]:
            ln = LineString(r.coords); n = max(3, round(ln.length/L)); st = ln.length/n
            for i in range(n):
                a, bb, c = ln.interpolate(i*st+gap/2), ln.interpolate((i+.5)*st), ln.interpolate((i+1)*st-gap/2); q = LineString([a, bb, c]).buffer(w/2, cap_style=2, join_style=2); q = polys(q)
                if q: B(m).add(prism(Polygon(q[0].exterior), z, z+h+RNG.uniform(-.8, .8), b), pick(cols, .08))
def tube(path, r, n=8, r1=None):
    P = np.array(path, float); V = []; F = []; m = len(P); T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-6)
    for i in range(m):
        u = np.cross(T[i], [0, 0, 1.0]); u = u if np.linalg.norm(u) > .05 else np.array([1.0, 0, 0]); u /= np.linalg.norm(u); w = np.cross(T[i], u); R = r if r1 is None else r+(r1-r)*i/(m-1); V += [P[i]+(u*math.cos(a)+w*math.sin(a))*R for a in np.linspace(0, TAU, n, endpoint=False)]
    for k in range(m-1): F += [[k*n+i, (k+1)*n+i, (k+1)*n+(i+1) % n, k*n+(i+1) % n] for i in range(n)]
    return np.array(V), F+[[i for i in range(n)], [(m-1)*n+n-1-i for i in range(n)]]
ICO = None
def rock(r, sq=.7, rough=.25):
    global ICO
    if ICO is None:
        import bmesh; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1); bm.verts.ensure_lookup_table(); ICO = (np.array([v.co[:] for v in bm.verts]), [[v.index for v in f.verts] for f in bm.faces]); bm.free()
    V = ICO[0].copy()
    for _ in range(9):   # se «corta» con planos: quedan caras planas de roca
        d = NR.normal(size=3); d /= np.linalg.norm(d); h = RNG.uniform(.62, .92); p = V @ d; V -= np.outer(np.maximum(p-h, 0), d)
    V *= np.array([RNG.uniform(.85, 1.2), RNG.uniform(.85, 1.2), sq])*r; return V, [f[::-1] for f in ICO[1]]

# ---------------------------------------------------------------- vegetación
def pts_in(region, n):
    x0, y0, x1, y1 = region.bounds; k = int(n*(x1-x0)*(y1-y0)/max(region.area, 1)); X, Y = NR.uniform(x0, x1, k), NR.uniform(y0, y1, k); m = shapely.contains_xy(region, X, Y); return X[m], Y[m]
def wob(X, Y, s, sd=0): return np.sin(X*s+1.3*sd+np.sin(Y*s*.7+sd)*1.6)*np.cos(Y*s*1.13-sd*.7+np.sin(X*s*.6)*1.3)
def lawn(region, z=0, dens=.09, cols=('#4c8f38', '#6fb547', '#3a7a34'), H=(5, 11), W=2.6, stripes=0, base='#3c6f2f', sd=1):   # césped: suelo de tierra verde y miles de briznas
    slab(region, z-6, z, base, soil(), b=1); X, Y = pts_in(region, int(region.area*dens)); n = len(X)
    if not n: return
    h = NR.uniform(*H, n)*(1+.25*wob(X, Y, .02, sd)); a = NR.uniform(0, TAU, n); lean = NR.uniform(.35, 1.0, n)*h; w = W*NR.uniform(.7, 1.3, n); ca, sa = np.cos(a), np.sin(a)
    if stripes: a2 = np.where(np.floor((X*.97+Y*.26)/stripes) % 2 == 0, -.5, 2.6)+NR.normal(0, .6, n); ca, sa = np.cos(a2), np.sin(a2)
    V = np.empty((n, 3, 3)); V[:, 0] = np.c_[X-sa*w, Y+ca*w, np.full(n, z)]; V[:, 1] = np.c_[X+sa*w, Y-ca*w, np.full(n, z)]; V[:, 2] = np.c_[X+ca*lean, Y+sa*lean, z+h]
    c = [lin(q) for q in cols]; t = np.clip(.5+.5*wob(X, Y, .012, sd)+NR.normal(0, .22, n), 0, 1)[:, None]; C = c[0]*(1-t)+c[1]*t; dk = (NR.random(n) < .22)[:, None]; C = np.where(dk, c[2], C)*NR.uniform(.85, 1.15, n)[:, None]
    if stripes: C *= np.where(np.floor((X*.97+Y*.26)/stripes) % 2 == 0, 1.1, .9)[:, None]
    C3 = np.repeat(C, 3, 0); C3[0::3] *= .7; C3[1::3] *= .7; nz = np.repeat(np.c_[ca*.35, sa*.35, np.ones(n)], 3, 0); nz /= np.linalg.norm(nz, axis=1, keepdims=True)
    B(leaf(), True).add((V.reshape(-1, 3), np.arange(3*n), np.full(n, 3)), C3, normals=nz)
def leaves(P, N, size, cols, asp=.55, jitn=.35, hi=None):   # nube de hojas: P posiciones, N normales, color de la paleta según hacia dónde miran
    n = len(P); N = N+NR.normal(0, jitn, (n, 3)); N /= np.linalg.norm(N, axis=1, keepdims=True); u = np.cross(N, NR.normal(size=(n, 3))); u /= np.linalg.norm(u, axis=1, keepdims=True); w = np.cross(N, u); s = (size*NR.uniform(.7, 1.3, n))[:, None]
    V = np.stack([P-u*s, P-w*s*asp+N*s*.12, P+u*s, P+w*s*asp+N*s*.12], 1).reshape(-1, 3); c = np.array([lin(q) for q in cols]); t = np.clip((hi if hi is not None else N[:, 2]*.5+.5)+NR.normal(0, .16, n), 0, .999)*(len(c)-1); i = t.astype(int); f = (t-i)[:, None]; C = (c[i]*(1-f)+c[np.minimum(i+1, len(c)-1)]*f)*NR.uniform(.86, 1.14, n)[:, None]
    return V, np.arange(4*n), np.full(n, 4), np.repeat(C, 4, 0), np.repeat(N, 4, 0)
def bush(x, y, r, z=0, cols=('#1f4d2b', '#2f7a3a', '#58a845', '#9fd564'), leafs=5.5, dens=.075, squash=.8, blobs=None, flowers=None):   # mata o copa hecha de bolas de hojas
    blobs = blobs or [(0, 0, 0, r)]; PP, NN, HH = [], [], []; top = max(b[2]+b[3] for b in blobs); low = min(b[2] for b in blobs)
    for bx, by, bz, br in blobs:
        n = int(br*br*TAU*dens); d = NR.normal(size=(n, 3)); d[:, 2] = np.abs(d[:, 2])*.9-.12; d /= np.linalg.norm(d, axis=1, keepdims=True); p = d*br*NR.uniform(.86, 1.04, n)[:, None]*np.array([1, 1, squash])+np.array([bx, by, bz]); PP.append(p); NN.append(d); HH.append(np.clip((p[:, 2]-low)/max(top-low, 1)*.75+d[:, 2]*.3-.05, 0, 1))
        nb = tr(ball(br*.8, 14), x+bx, y+by, z+bz*1); nb[0][:, 2] = z+bz+(nb[0][:, 2]-z-bz)*squash*.92; B(leaf(), True, 'nucleo').add(nb, mix(lin(cols[0]), lin(cols[1]), .4)*.8)
    P = np.concatenate(PP)+np.array([x, y, z]); V, I, S, C, N = leaves(P, np.concatenate(NN), leafs, cols, hi=np.concatenate(HH)); B(leaf(), True).add((V, I, S), C, normals=N)
    if flowers:
        k = NR.random(len(P)) < flowers[1]; N0 = np.concatenate(NN)[k]; V, I, S, C, N = leaves(P[k]+N0*2.5, N0, leafs*.8, flowers[0], asp=.9, jitn=.2, hi=NR.random(k.sum())); B(leaf(), True).add((V, I, S), C, normals=N)
def crown(r, sd, lob=9):   # bolas que forman la copa de un árbol
    R = random.Random(sd); L = [(0, 0, r*.5, r*.62)]
    for i in range(lob): a = i*TAU/lob+R.uniform(-.25, .25); d = r*R.uniform(.5, .62); L.append((math.cos(a)*d, math.sin(a)*d, r*R.uniform(.1, .38), r*R.uniform(.36, .46)))
    for i in range(4): a = i*TAU/4+R.uniform(0, 1.5); L.append((math.cos(a)*r*.28, math.sin(a)*r*.28, r*R.uniform(.55, .8), r*R.uniform(.3, .4)))
    return L
def hedge(line, w, h, z=0, cols=('#1d4a27', '#2c6b33', '#4c9440', '#86c05a'), leafs=4.2, dens=.12):   # seto recortado siguiendo una línea
    P = LineString(line) if not hasattr(line, 'geom_type') else line; reg = P.buffer(w/2, cap_style=1, quad_segs=5, join_style=1); reg2 = reg.buffer(-3)
    for p in polys(reg2): B(soil(), tag='seto').add(prism(Polygon(p.exterior), z, z+h-3, 4) if not p.interiors else (np.zeros((3, 3)), [[0, 1, 2]]), lin(cols[0])*.6)
    if any(p.interiors for p in polys(reg2)): slab(reg2, z, z+h-3, lin(cols[0])*.6, soil())
    X, Y = pts_in(reg, int(reg.area*dens)); d = np.array([reg.boundary.distance(Point(a, b)) for a, b in zip(X, Y)]) if len(X) < 60000 else shapely.distance(reg.boundary, shapely.points(X, Y)); e = np.clip(d/7, 0, 1); n = len(X); Z = z+h-7*(1-np.sqrt(1-(1-e)**2))+NR.normal(0, 1.2, n)
    cx = NR.normal(0, .35, (n, 3)); N = np.c_[cx[:, 0], cx[:, 1], np.ones(n)]; V, I, S, C, Nn = leaves(np.c_[X, Y, Z], N, leafs, cols, hi=.35+.5*e+.12*wob(X, Y, .05)); B(leaf(), True).add((V, I, S), C, normals=Nn)
    b = reg.boundary; m = int(b.length*h*.1); q = [b.interpolate(t) for t in NR.uniform(0, b.length, m)]; Pp = np.array([[p.x, p.y, z+RNG.uniform(0, h-4)] for p in q]); V, I, S, C, Nn = leaves(Pp, np.c_[NR.normal(size=(m, 2)), np.full(m, .3)], leafs, cols, hi=np.full(m, .15)); B(leaf(), True).add((V, I, S), C, normals=Nn)
def flowerbed(region, z, cols, dens=.012, size=4.2, green=('#28592c', '#3f8038', '#69a848')):   # macizo: follaje bajo y flores de cinco pétalos
    X, Y = pts_in(region, int(region.area*dens*5)); n = len(X); V, I, S, C, N = leaves(np.c_[X, Y, z+NR.uniform(1, 7, n)], np.c_[NR.normal(0, .5, (n, 2)), np.ones(n)], 5, green, hi=NR.random(n)); B(leaf(), True).add((V, I, S), C, normals=N)
    X, Y = pts_in(region, int(region.area*dens))
    for x, y in zip(X, Y): flower(x, y, z+RNG.uniform(7, 12), size*RNG.uniform(.8, 1.25), cols[int((wob(np.array(x), np.array(y), .03, 2)*.5+.5+RNG.uniform(-.25, .25))*len(cols)) % len(cols)])
def flower(x, y, z, s, col, mid='#ffd84a', n=5):
    a0 = RNG.uniform(0, TAU); c = jit(col, .1); V = []; F = []
    for i in range(n): a = a0+i*TAU/n; q = len(V); V += [(0, 0, 0), (math.cos(a-.5)*s*.75, math.sin(a-.5)*s*.75, 1), (math.cos(a)*s*1.15, math.sin(a)*s*1.15, .6), (math.cos(a+.5)*s*.75, math.sin(a+.5)*s*.75, 1)]; F.append([q, q+1, q+2, q+3])
    B(leaf(), tag='flor').add(tr((np.array(V), F), x, y, z), c); B(leaf(), tag='flor').add(tr(cyl(s*.34, 2.4, 6, .6), x, y, z), mid)
def tree(x, y, r, sd=1, trunk='#6b4a30', shadow_only=True, h=None, **k):   # tronco en el suelo; la copa va a una capa aparte (se dibuja por encima del jugador) y aquí solo deja su sombra
    h = h or r*.9; B(wood(), True).add(tr(lathe([(r*.2, 0), (r*.13, 8), (r*.1, h)], 10), x, y), trunk)
    for i in range(5): a = i*TAU/5+sd; B(wood(), True).add(tube([(x+math.cos(a)*r*.08, y+math.sin(a)*r*.08, 9), (x+math.cos(a)*r*.22, y+math.sin(a)*r*.22, 3), (x+math.cos(a)*r*.34, y+math.sin(a)*r*.34, -2)], r*.05, 6, r*.02), trunk)
    for q, c in [(.098, '#c79a63'), (.07, '#a87a46'), (.045, '#cfa56c'), (.02, '#9a6c3c')]: B(glow(.32)).add(tr(cyl(r*q, .8, 14, .2), x, y, h+(.1-q)*8), c)   # la copa le quita toda la luz: el corte lleva una pizca propia
    if shadow_only:
        for bx, by, bz, br in crown(r, sd): B(leaf(), True, 'sombra').add(tr(ball(br*.93, 12), x+bx, y+by, h+bz), '#305020')

# ---------------------------------------------------------------- arquitectura
def gable(x0, y0, x1, y1, z, h, cols=('#c8553d', '#b84a36', '#d66a4a', '#a84032'), over=8, tile=13, ridge='#8f3527', walls='#e6d6b4'):   # tejado a dos aguas con tejas
    B(stone()).add(tr(cbox(x1-x0, y1-y0, z, 2), (x0+x1)/2, (y0+y1)/2), walls); X0, Y0, X1, Y1 = x0-over, y0-over, x1+over, y1+over; lar = X1-X0 >= Y1-Y0; Lg, W2 = (X1-X0, (Y1-Y0)/2) if lar else (Y1-Y0, (X1-X0)/2); an = math.atan2(h, W2); sl = math.hypot(h, W2); nr = max(2, round(sl/(tile*.95))); nc = max(2, round(Lg/tile)); cx, cy = (X0+X1)/2, (Y0+Y1)/2; rt = 0 if lar else math.pi/2
    for sd in (-1, 1):
        for r in range(nr):
            t = (r+.5)/nr; off = W2*(1-t); zz = z+h*t
            for c in range(nc):
                u = -Lg/2+(c+.5)*Lg/nc; g = tr(cbox(Lg/nc-1, sl/nr+5, 4, 2), 0, 0, 0, tilt=('X', -sd*an+(.09*-sd))); p = pick(cols, .13); B(stone()).add(tr(tr(g, u, sd*off, zz), cx, cy, 0, rot=rt), p)
    n = max(2, round(Lg/18))
    for c in range(n): B(stone()).add(tr(tr(cbox(Lg/n-1, 11, 7, 3), -Lg/2+(c+.5)*Lg/n, 0, z+h-1), cx, cy, 0, rot=rt), jit(ridge, .1))
def coneroof(x, y, r, z, h, cols, tile=12, tip='#f2c14e', ball_r=7):
    an = math.atan2(h, r); sl = math.hypot(h, r); nr = round(sl/tile)
    for k in range(nr):
        t = (k+.5)/nr; q = r*(1-t); n = max(5, round(TAU*(q+4)/tile)); of = (k % 2)*.5
        for i in range(n): a = (i+of)*TAU/n; g = tr(cbox(sl/nr+5, TAU*(q+5)/n-.8, 4, 1.8), 0, 0, 0, tilt=('Y', an+.09)); B(stone()).add(tr(tr(g, q, 0, z+h*t), x, y, 0, rot=a), pick(cols, .12))
    B(stone()).add(tr(lathe([(r*.96, z), (2, z+h-2)], 24), x, y), lin(cols[0])*.4)
    if tip: B(gold(), True).add(tr(ball(ball_r, 14), x, y, z+h+3), tip)
def tower(x, y, r, h, roof, rh=70, st=('#cbbd9f', '#bdae90', '#d8cbb0', '#ac9d82'), wide=1.0):
    B(stone(), True).add(tr(lathe([(r*1.06, -20), (r, 14), (r, h)], 40), x, y), st[1]); ringstones(x, y, r*.8, r*1.1, round(r/3.2), h-4, 12, st, b=3)
    if roof: coneroof(x, y, r*1.0*wide, h+8, rh, roof)
    else:
        ringstones(x, y, 0, r*.8, 8, h-10, 6, st); 
        for i in range(round(r/7)): a = i*TAU/round(r/7); B(stone()).add(tr(cbox(12, 17, 18, 3), x+math.cos(a)*r*1.0, y+math.sin(a)*r*1.0, h+6, rot=a), pick(st))
def rampart(pts, w, h, st=('#cbbd9f', '#bdae90', '#d8cbb0', '#ac9d82')):   # muralla con adarve y almenas
    for (xa, ya), (xb, yb) in zip(pts[:-1], pts[1:]):
        L = math.hypot(xb-xa, yb-ya); a = math.atan2(yb-ya, xb-xa); m = ((xa+xb)/2, (ya+yb)/2); B(stone()).add(tr(cbox(L, w, h-6, 2), *m, -30, rot=a), st[1]); B(stone()).add(tr(cbox(L, w, h-6, 2), *m, 0, rot=a), st[1])
        reg = shapely.affinity.translate(shapely.affinity.rotate(sbox(-L/2, -w/2+10, L/2, w/2-10), a, origin=(0, 0), use_radians=True), *m); ashlar(reg, 17, 20, 38, h-8, 6, st, ang=a, gap=2, b=1.6)
        n = round(L/30)
        for sd in (-1, 1):
            for i in range(n):
                g = cbox(20 if i % 2 == 0 else 10, 13, 24 if i % 2 == 0 else 9, 3); B(stone()).add(tr(tr(g, -L/2+(i+.5)*L/n, sd*(w/2-5), h-4), *m, 0, rot=a), pick(st))
                if i % 2: B(stone()).add(tr(tr(cbox(L/n+2, 12, 8, 2), -L/2+(i+.5)*L/n, sd*(w/2-5), h-6), *m, 0, rot=a), pick(st))
def crate(x, y, s=34, rot=0, z=0, col='#a8733f'):
    B(wood()).add(tr(cbox(s-4, s-4, s-3, 1), x, y, z, rot=rot), jit(mix(lin(col), lin('#5a3a1c'), .35)))
    for i in range(4): B(wood()).add(tr(tr(cbox((s-10)/4-1, s-8, 2.4, .8), -(s-10)/2+(i+.5)*(s-10)/4, 0, s-4), x, y, z, rot=rot), jit(col, .12))
    for a in range(4): B(wood()).add(tr(tr(cbox(s, 5, s, 1.4), 0, s/2-2.5), x, y, z, rot=rot+a*math.pi/2), jit(col, .08))
def barrel(x, y, r=15, h=34, z=0, col='#9a6535', lid=True):
    B(wood(), True).add(tr(lathe([(r*.82, 0), (r, h*.5), (r*.86, h), (r*.78, h), (r*.76, h-3)], 20), x, y, z), jit(col)); 
    for k in (-1, 0, 1): B(wood()).add(tr(tr(cbox(r*.48, 2*r*.74*math.sqrt(1-(k*.5)**2)*.96, 2, .6), k*r*.5, 0, h-4), x, y, z, rot=RNG.uniform(0, 3)*0+.5), jit(col, .15))
    for q in (.16, .84): B(metal(), True).add(tr(lathe([(r*(.84+.16*math.sin(q*3.14))+1, h*q-2), (r*(.84+.16*math.sin(q*3.14))+1, h*q+2)], 20, False), x, y, z), '#6b7078')
def pot(x, y, r, cols=None, z=0, clay='#b8623c', green=None):
    B(stone(), True).add(tr(lathe([(r*.7, 0), (r, r*.9), (r*1.12, r*.95), (r*1.12, r*1.15), (r*.9, r*1.15), (r*.88, r*.9)], 24), x, y, z), clay); bush(x, y, r*.98, z+r*.75, cols=green or ('#28592c', '#3f8038', '#69a848', '#a6d66c'), leafs=4, dens=.12, flowers=(cols, .3) if cols else None)
def lantern(x, y, h=62, col='#ffc46b', e=7):   # farola de hierro: base, poste y farolillo de luz
    B(stone()).add(tr(cyl(10, 9, 8, 2.5), x, y), '#8d8577'); B(metal(), True).add(tr(cyl(3, h, 10, 1), x, y), '#3a3d45'); B(metal()).add(tr(cyl(11, 3, 8, 1), x, y, h), '#3a3d45'); B(glow(5), True).add(tr(lathe([(8.5, 0), (10.5, 9), (9.5, 11)], 8), x, y, h+3), col)
    for i in range(6): a = i*TAU/6; B(metal()).add(tr(cbox(1.8, 1.8, 14), x+math.cos(a)*10.4, y+math.sin(a)*10.4, h+2), '#2b2d33')
    B(metal()).add(tr(lathe([(12.4, 0), (11.6, 2.4), (5, 8), (3.6, 10)], 8), x, y, h+14), '#4b5160'); B(gold(), True).add(tr(lathe([(3.8, 0), (3.4, 2.5), (1.4, 5), (2.2, 7), (.3, 9)], 12), x, y, h+24), '#d9a441'); lamp(x, y, h+26, col, e)
def brazier(x, y, r=17, h=30, col='#ff8a2a', e=16):
    B(stone()).add(tr(lathe([(r*.9, 0), (r*.55, h*.4), (r*.6, h*.6), (r, h), (r*1.05, h+3), (r*.84, h+3), (r*.78, h-3)], 8), x, y), '#4b4a55'); B(glow(5)).add(tr(cyl(r*.8, 2, 16, .5), x, y, h-4), '#ff5a14')
    for i in range(9): a = i*2.4; d = r*.62*math.sqrt(i/9); B(glow(3) if i % 3 else glow(1)).add(tr(rock(r*.26), x+math.cos(a)*d, y+math.sin(a)*d, h-2), ['#8a2a10', '#ff7a1c', '#ffa23a'][i % 3])
    lamp(x, y, h+34, col, e*.55, 10); DATA['fuego'].append([round(x), round(y), round(r)])
def letters(txt, x, y, r, a0, size, z, h, m, col, font=None, step=None, flip=False, emit=0):   # letras de bulto en corro
    f = bpy.data.fonts.load(font) if font else None
    for i, ch in enumerate(txt):
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = ch; cu.size = size/100; cu.extrude = h/200; cu.bevel_depth = .006; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
        if f: cu.font = f
        o = bpy.data.objects.new('t', cu); s = (i-(len(txt)-1)/2)*step*(-1 if flip else 1); a = a0+s; px, py = x+math.cos(a)*r, y+math.sin(a)*r; o.location = (px/100, -py/100, (z+h/2)/100); o.rotation_euler = (0, 0, -(a+math.pi/2)+(math.pi if flip else 0)); bpy.context.scene.collection.objects.link(o)
        mm = bpy.data.materials.new('tx'); mm.use_nodes = True; b = mm.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin(col), 1); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = .25
        if emit: b.inputs['Emission Color'].default_value = (*lin(col), 1); b.inputs['Emission Strength'].default_value = emit; b.inputs['Metallic'].default_value = 0
        cu.materials.append(mm)
def rug(region, z, col, trim, w=6, in_=5):   # alfombra con cenefa
    slab(region, z, z+2, col, cloth(), b=1); a = region.buffer(-in_); slab(a.difference(a.buffer(-w)), z+1, z+3, trim, cloth(), b=.5)
AGUAS = []   # (región, material) de cada agua: con AGUA=carpeta, shoot solo fotografía esas zonas y guarda sus orillas (arte/pega_agua.py las pega)
def pool(region, z, m, depth=45, step=5):   # agua: malla fina recortada a la región; Col.r = cercanía a la orilla
    if m.get('agua'): AGUAS.append((region, m.name))
    shapely.prepare(region); x0, y0, x1, y1 = region.bounds; step = max(1.5, min(step, (x1-x0)/14, (y1-y0)/14)); cells = [sbox(x, y, x+step, y+step) for x in np.arange(x0, x1, step) for y in np.arange(y0, y1, step)]; V, F, D = [], [], []; bd = region.boundary
    for c in cells:
        q = c if region.contains(c) else c.intersection(region)
        for p in polys(q) if not q.is_empty else []:
            P = np.array(p.exterior.coords[:-1]); s = np.sum(P[:, 0]*np.roll(P[:, 1], -1)-np.roll(P[:, 0], -1)*P[:, 1]); P = P if s > 0 else P[::-1]; F.append([len(V)+i for i in range(len(P))]); V += [(*q_, z) for q_ in P]
    V = np.array(V); d = shapely.distance(bd, shapely.points(V[:, :2])); c = np.clip(1-d/depth, 0, 1)**1.6; B(m, True).add((V, F), np.c_[c, c, c])
def words(txt, x, y, size, z, h, col, font=None, rot=0, emit=0, metal_=0, rough=.8, sp=1):   # texto plano pintado o en relieve
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = txt; cu.size = size/100; cu.extrude = h/200; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.space_character = sp
    if font: cu.font = bpy.data.fonts.load(font)
    o = bpy.data.objects.new('t', cu); o.location = (x/100, -y/100, (z+h/2)/100); o.rotation_euler = (0, 0, -rot); (COLL or bpy.context.scene.collection).objects.link(o); mm = bpy.data.materials.new('tx'); mm.use_nodes = True; b = mm.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin(col), 1); b.inputs['Metallic'].default_value = metal_; b.inputs['Roughness'].default_value = rough
    if emit: b.inputs['Emission Color'].default_value = (*lin(col), 1); b.inputs['Emission Strength'].default_value = emit
    cu.materials.append(mm); return o
def gear(x, y, r, n, col, h=12, z=0, m=None):
    P = []
    for i in range(n):
        a = i*TAU/n; w = TAU/n; P += [(math.cos(a+w*f)*d, math.sin(a+w*f)*d) for d, f in [(r*.82, 0), (r*.82, .24), (r, .34), (r, .62), (r*.82, .74)]]
    m = m or metal(); pl = Polygon(P); holes = [circle(math.cos(i*TAU/5)*r*.5, math.sin(i*TAU/5)*r*.5, r*.16, 20) for i in range(5)] if r > 24 else []; slab(shapely.affinity.translate(pl.difference(unary_union(holes)) if holes else pl, x, y), z, z+h, col, m, b=2.5); B(m, True).add(tr(lathe([(r*.7, h), (r*.7, h+2.5), (r*.66, h+3.5), (r*.62, h+2.5), (r*.62, h)], 48, False), x, y, z), col); B(m, True).add(tr(cyl(r*.24, 8, 24, 2), x, y, z+h), col); B(m).add(tr(cyl(r*.1, 5, 6, 1), x, y, z+h+7), '#3a3d45')
def cup(x, y, r, col, z=0, m=None):   # copa vista desde arriba, con dos asas
    m = m or gold(); B(m, True).add(tr(lathe([(r*.55, 0), (r*.5, r*.18), (r*.2, r*.35), (r*.18, r*.6), (r*.5, r*.8), (r*.86, r*1.3), (r, r*1.75), (r*1.04, r*1.8), (r*.95, r*1.83), (r*.86, r*1.7), (r*.6, r*1.15), (r*.1, r*1.0)], 40), x, y, z), col)
    for s in (-1, 1): B(m, True).add(tube([(x+s*r*.9, y, z+r*1.6), (x+s*r*1.35, y, z+r*1.65), (x+s*r*1.55, y, z+r*1.35), (x+s*r*1.3, y, z+r*1.0), (x+s*r*.7, y, z+r*.95)], r*.1, 10), col)

# ---------------------------------------------------------------- luz y foto
def start(sun=4.2, elev=50, az=-135, sky=(.42, .55, .8), skyk=.75, warm=(1, .86, .68), soft=2.5):
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); BS.clear(); s = bpy.context.scene
    l = bpy.data.lights.new('sol', 'SUN'); l.energy = sun; l.color = warm; l.angle = math.radians(soft); o = bpy.data.objects.new('sol', l); s.collection.objects.link(o)
    e = math.radians(elev); a = math.radians(az); d = np.array([math.cos(e)*math.cos(a), -math.cos(e)*math.sin(a), math.sin(e)]); from mathutils import Vector; o.rotation_euler = Vector(d).to_track_quat('Z', 'Y').to_euler()   # az en grados de pantalla: -135 = arriba a la izquierda
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*sky, 1); w.node_tree.nodes['Background'].inputs[1].default_value = skyk; return s
def lamp(x, y, z, col='#ffb45e', e=6, r=6):
    l = bpy.data.lights.new('l', 'POINT'); l.energy = e; l.color = lin(col); l.shadow_soft_size = r/100; o = bpy.data.objects.new('l', l); o.location = (x/100, -y/100, z/100); bpy.context.scene.collection.objects.link(o)
def shoot(out, x0, y0, x1, y1, k=1, samples=48, alpha=False, expo=0, look='Medium Contrast', only=None, hide=()):
    if os.environ.get('AGUA'):
        import json; d = os.environ.pop('AGUA'); os.makedirs(d, exist_ok=True); no = os.environ.get('NO', 'hielo2').split(','); full = sbox(x0, y0, x1, y1); R = [(g.intersection(full), n) for g, n in AGUAS if n not in no]; R = [(g, n) for g, n in R if g.area > 400]; C = []
        for g in polys(unary_union([g.buffer(14) for g, _ in R])):
            a, b, e, f = g.bounds; nx, ny = max(1, round((e-a)/620)), max(1, round((f-b)/620)); C += [q for i in range(nx) for j in range(ny) for q in [sbox(a+(e-a)*i/nx, b+(f-b)*j/ny, a+(e-a)*(i+1)/nx, b+(f-b)*(j+1)/ny)] if q.intersects(g)] if g.area < .55*(e-a)*(f-b) else [sbox(a, b, e, f)]
        cj = [[max(x0, int(q.bounds[0])), max(y0, int(q.bounds[1])), min(x1, int(q.bounds[2])+1), min(y1, int(q.bounds[3])+1)] for q in C]; json.dump({'k': k, 'x0': x0, 'y0': y0, 'cajas': cj, 'aguas': [[n, [[[[round(x, 1), round(y, 1)] for x, y, *_ in an.coords] for an in (p.exterior, *p.interiors)] for p in polys(g)]] for g, n in R]}, open(d+'/aguas.json', 'w')); print('AGUAS', len(R), 'cajas', cj, flush=True)
        for i, q in enumerate(cj): shoot('%s/%d.png' % (d, i), *q, k, samples, alpha, expo, look, only, hide)
        return
    flush(); s = bpy.context.scene; w, h = x1-x0, y1-y0; c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = max(w, h)/100; c.clip_end = 200; o = bpy.data.objects.new('c', c); o.location = ((x0+x1)/200, -(y0+y1)/200, 60); s.collection.objects.link(o); s.camera = o
    for cl in bpy.data.collections:   # capas: «only» se ve sola (lo demás sigue dando luz y sombra); el resto oculta sus capas aparte
        vis = cl.name == only if only else cl.name not in hide
        for q in cl.objects: q.visible_camera = vis
    for q in s.collection.objects:
        if q.type == 'MESH':
            q.visible_camera = not only and '_sombra_' not in q.name
            if '_sombra_' in q.name: q.visible_diffuse = False   # la copa que luego dibuja el juego tapa el sol, pero deja pasar la luz del cielo: debajo queda sombra, no un agujero negro
    if s.world: s.world.cycles.sampling_method = 'NONE'
    r = s.render; r.engine = 'CYCLES'; cy = s.cycles; cy.samples = samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 5; cy.diffuse_bounces = 3; cy.glossy_bounces = 2; cy.transparent_max_bounces = 6; cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 4
    r.resolution_x, r.resolution_y, r.resolution_percentage = round(w*k), round(h*k), 100; r.film_transparent = alpha or bool(only); r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if r.film_transparent else 'RGB'; r.filter_size = 1.3
    s.view_settings.view_transform = 'Standard'; s.view_settings.exposure = expo
    try: s.view_settings.look = look
    except Exception as e: pass
    r.filepath = os.path.abspath(out); t = time.time(); bpy.ops.render.render(write_still=True); print('FOTO', out, r.resolution_x, r.resolution_y, round(time.time()-t, 1), 's', flush=True)
# ---------------------------------------------------------------- terreno y datos para el juego
def terrain(x0, y0, x1, y1, step, hf, cf, m=None, smooth=True, mask=None, tag='terreno', jitter=0):   # malla de alturas: hf(X,Y)→Z, cf(X,Y,Z)→colores lineales n×3
    nx, ny = int((x1-x0)/step)+1, int((y1-y0)/step)+1; X, Y = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny))
    if jitter: X = X+NR.uniform(-jitter, jitter, X.shape)*step; Y = Y+NR.uniform(-jitter, jitter, Y.shape)*step
    Z = hf(X, Y); C = cf(X, Y, Z).reshape(-1, 3); i = np.arange((ny-1)*nx).reshape(ny-1, nx)[:, :-1].ravel()
    if mask is not None: M = mask(X, Y).ravel(); i = i[M[i] & M[i+1] & M[i+nx] & M[i+nx+1]]
    if smooth: I = np.stack([i, i+1, i+nx+1, i+nx], 1).ravel(); N = np.full(len(i), 4)
    else: I = np.concatenate([np.stack([i, i+1, i+nx+1], 1), np.stack([i, i+nx+1, i+nx], 1)]).ravel(); N = np.full(len(i)*2, 3)
    B(m or soil(), smooth, tag).add((np.c_[X.ravel(), Y.ravel(), Z.ravel()], I, N), C)
def drape(poly, hf, off, col, m=None, step=6):   # parche que se pega al relieve
    x0, y0, x1, y1 = poly.bounds; xs = np.arange(x0, x1+step, step); ys = np.arange(y0, y1+step, step); V, F = [], []
    for x in xs[:-1]:
        for y in ys[:-1]:
            q = sbox(x, y, x+step, y+step).intersection(poly)
            for p in polys(q) if not q.is_empty else []:
                P = np.array(p.exterior.coords[:-1]); s = np.sum(P[:, 0]*np.roll(P[:, 1], -1)-np.roll(P[:, 0], -1)*P[:, 1]); P = P if s > 0 else P[::-1]; F.append([len(V)+i for i in range(len(P))]); z = hf(P[:, 0], P[:, 1]); V += [(a, b, c+off) for (a, b), c in zip(P, z)]
    if V: B(m or stone(), True).add((np.array(V), F), col)
def ramp(t, stops):   # t n → colores n×3 según [(pos, '#color')…]
    p = [s[0] for s in stops]; c = np.array([lin(s[1]) for s in stops]); return np.stack([np.interp(t, p, c[:, k]) for k in range(3)], -1)
def fnoise(X, Y, s, sd=0, o=4):   # ruido suave −1…1 a varias escalas
    r = np.random.default_rng(1000+sd); G = r.uniform(-1, 1, (256, 256)); T = 0; a = 1; tot = 0
    for k in range(o):
        x, y = np.asarray(X)*s*2**k+17.3*k+sd, np.asarray(Y)*s*2**k+9.1*k-sd; i, j = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x-i, y-j; u, v = u*u*(3-2*u), v*v*(3-2*v); g = lambda a_, b_: G[a_ & 255, b_ & 255]
        T = T+a*(g(i, j)*(1-u)*(1-v)+g(i+1, j)*u*(1-v)+g(i, j+1)*(1-u)*v+g(i+1, j+1)*u*v); tot += a; a *= .5
    return T/tot*1.6
def gnoise(X, Y, s, sd=0, o=4):   # como fnoise pero de gradiente y con cada octava girada: para recortar manchas por umbral sin que salgan escalones ni bordes rectos
    r = np.random.default_rng(5000+sd); A = r.uniform(0, 2*math.pi, (256, 256)); GX, GY = np.cos(A), np.sin(A); T = 0; a = 1; tot = 0; X, Y = np.asarray(X, float), np.asarray(Y, float)
    for k in range(o):
        c, d = math.cos(.6+k*1.1), math.sin(.6+k*1.1); x, y = (X*c-Y*d)*s*2**k+17.3*k+sd, (X*d+Y*c)*s*2**k+9.1*k-sd; i, j = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x-i, y-j; p, q = u*u*u*(u*(u*6-15)+10), v*v*v*(v*(v*6-15)+10)
        g = lambda a_, b_: GX[(i+a_) & 255, (j+b_) & 255]*(u-a_)+GY[(i+a_) & 255, (j+b_) & 255]*(v-b_)
        T = T+a*(g(0, 0)*(1-p)*(1-q)+g(1, 0)*p*(1-q)+g(0, 1)*(1-p)*q+g(1, 1)*p*q); tot += a; a *= .5
    return T/tot*2.3
def lava(name='lava', scale=1.6, k=7, crust='#2a0c08', hot='#ff7a18', core='#ffe08a', mid='#a8240c'):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']; geo = n.new('ShaderNodeNewGeometry'); warp = n.new('ShaderNodeTexNoise'); warp.inputs['Scale'].default_value = .9; warp.inputs['Detail'].default_value = 4; L.new(geo.outputs['Position'], warp.inputs['Vector']); ad = n.new('ShaderNodeVectorMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = (1.3, 1.3, .5); L.new(warp.outputs['Color'], ad.inputs[0]); L.new(geo.outputs['Position'], ad.inputs[2])
    v = n.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = scale; L.new(ad.outputs[0], v.inputs['Vector']); r = n.new('ShaderNodeValToRGB'); L.new(v.outputs['Distance'], r.inputs[0]); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (*lin(core), 1); e[1].position = .5; e[1].color = (*lin(crust), 1); q = e.new(.09); q.color = (*lin(hot), 1); q = e.new(.26); q.color = (*lin(mid), 1)
    L.new(r.outputs[0], b.inputs['Base Color']); L.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = k; b.inputs['Roughness'].default_value = .5; MATS[name] = m; return m
DATA = dict(sol=[], wall=[], copa=[], luz=[], agua=[], fuego=[], poza=[])   # lo que el juego necesita saber: [x,y,r] que chocan, cajas [x,y,w,h], copas [x,y,r,tipo,variante], luces [x,y,r,'rgb',parpadeo]
def sol(x, y, r): DATA['sol'].append([round(x), round(y), round(r)])
def wall(x, y, w, h): DATA['wall'].append([round(x), round(y), round(w), round(h)])
def luz(x, y, r, rgb, fl=.2): DATA['luz'].append([round(x), round(y), round(r), rgb, fl])
def poza(region, k, tol=2.5):   # superficie de agua, chocolate o lava: el juego mueve encima sus reflejos. Anillos orientados (los huecos al revés)
    from shapely.geometry.polygon import orient
    for p in polys(region.simplify(tol)):
        if p.area > 700: q = orient(p); DATA['poza'].append([k]+[[round(v) for c in r.coords[:-1] for v in c[:2]] for r in (q.exterior, *q.interiors)])
def arbol(x, y, r, kind='v', sd=1, **k): tree(x, y, r, sd); DATA['copa'].append([round(x), round(y), round(r), kind, sd % 3]); sol(x, y, max(9, r*.17))
def solpath(P, r, paso=None):   # cadena de círculos a lo largo de una línea
    l = LineString(P); n = max(1, round(l.length/(paso or r*1.3)))
    for i in range(n+1): p = l.interpolate(i/n, normalized=True); sol(p.x, p.y, r)
def datos(name, solo=False):
    import json
    for q in ('sol', 'agua'):   # fuera los círculos que ya tapa otro
        K = []
        for a in sorted(DATA[q], key=lambda a: -a[2]):
            if not any(math.hypot(a[0]-b[0], a[1]-b[1]) < b[2]*(.62 if q == 'agua' else .35) and math.hypot(a[0]-b[0], a[1]-b[1])+a[2] < b[2]*1.75 for b in K): K.append(a)
        DATA[q] = K
    d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datos'); os.makedirs(d, exist_ok=True); json.dump(DATA, open(os.path.join(d, name+'.json'), 'w'), separators=(',', ':'))
def swirl(r, h, lobes=7, twist=1.1, n=56, m=18, p=.75, amp=.13):   # merengue de manga pastelera
    V, F = [], []
    for j in range(m):
        t = j/(m-1); R = r*(1-t)**p+.4
        for i in range(n): a = i*TAU/n; q = R*(1+amp*math.cos(lobes*(a+t*twist*TAU/2))*(1-t*.6)); V.append((math.cos(a)*q, math.sin(a)*q, h*t))
    for j in range(m-1): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n)]
    return np.array(V), F
def torus(R, r, n=40, k=14, sq=1):
    V = [((R+r*math.cos(b))*math.cos(a), (R+r*math.cos(b))*math.sin(a), r*sq*math.sin(b)) for a in np.linspace(0, TAU, n, endpoint=False) for b in np.linspace(0, TAU, k, endpoint=False)]
    return np.array(V), [[i*k+j, ((i+1) % n)*k+j, ((i+1) % n)*k+(j+1) % k, i*k+(j+1) % k] for i in range(n) for j in range(k)]
def striped(path, r, c1, c2, turns=.06, n=14):   # barra de caramelo a rayas en espiral
    L = LineString(path); m = max(8, int(L.length/3)); P = [L.interpolate(i/(m-1), normalized=True) for i in range(m)]; P = [(p.x, p.y, p.z) for p in P]; g = tube(P, r, n); V = g[0]; i = np.repeat(np.arange(m), n); a = np.tile(np.arange(n)/n, m); s = ((i*3*turns/2+a) % 1) < .5; C = np.where(s[:, None], lin(c1), lin(c2)); B(gloss(), True, 'raya').add(g, C)
def cur(P, k=2):   # redondea una línea quebrada (codos, colas)
    P = [np.array(p, float) for p in P]
    for _ in range(k): P = [P[0]]+[q for a, b in zip(P[:-1], P[1:]) for q in (a*.75+b*.25, a*.25+b*.75)]+[P[-1]]
    return [tuple(p) for p in P]
def tubo(P, *a, **k): return tube(cur(P), *a, **k)
def _letras(antes, x, y, z, eje, a, s):   # los textos de dentro de un grupo se mueven y giran con él
    from mathutils import Matrix
    for o in bpy.data.objects:
        if o.type == 'FONT' and o.name not in antes: o.matrix_basis = Matrix.Translation((x/100, -y/100, z/100)) @ Matrix.Rotation(a, 4, eje) @ Matrix.Scale(s, 4) @ o.matrix_basis
def inclina(fn, x, y, z, a, s=1):   # como `grupo`, pero tumba la pieza: con a > 0 lo de arriba se vence hacia abajo de la pantalla
    old = {k: (len(b.V)) for k, b in BS.items()}; T_ = {o.name for o in bpy.data.objects if o.type == 'FONT'}; fn(); _letras(T_, x, y, z, 'X', a, s); c, q = math.cos(a), math.sin(a); R = np.array([[1, 0, 0], [0, c, -q], [0, q, c]])
    for k, b in BS.items():
        for i in range(old.get(k, 0), len(b.V)): b.V[i] = (b.V[i]*s) @ R+np.array([x, y, z]); b.Nr[i] = b.Nr[i] @ R
def grupo(fn, x=0, y=0, z=0, rot=0, s=1):   # construye algo en el origen y lo coloca girado: sirve para casas y muebles en ángulo
    old = {k: (len(b.V)) for k, b in BS.items()}; T_ = {o.name for o in bpy.data.objects if o.type == 'FONT'}; fn(); _letras(T_, x, y, z, 'Z', -rot, s); c, q = math.cos(rot), math.sin(rot); R = np.array([[c, q, 0], [-q, c, 0], [0, 0, 1]])
    for k, b in BS.items():
        for i in range(old.get(k, 0), len(b.V)): b.V[i] = (b.V[i]*s) @ R+np.array([x, y, z]); b.Nr[i] = b.Nr[i] @ R
