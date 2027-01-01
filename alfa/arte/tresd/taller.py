# Taller de escultura de la alfa: personajes hechos con formas que se funden (campos de distancia) sobre el esqueleto CC0 de KayKit.
#   python -B <personaje>.py salida.glb       (pide bpy, numpy y scikit-image; RIG = carpeta de los GLB de KayKit)
# En reposo: brazos en cruz, mira hacia -Y, +X es su izquierda (.l). Cada pieza lleva su color, su acabado (1 mate, .6 brillo, .2 luz) y se reparte
# sola entre los huesos de las formas que la componen. Después, cuece.mjs la convierte en js/modelos/<nombre>.js.
import bpy, sys, os, math, numpy as np
from skimage.measure import marching_cubes
from mathutils import Vector, Euler
RIG = os.environ.get('RIG', '/tmp/claude-0/s/411185339191/scratchpad/n/npm/_nice2dev_assets-3d-games/package/files/')
V = lambda *a: np.array(a, float)
def rotm(r): return np.array(Euler([math.radians(a) for a in r]).to_matrix())
class G:   # una forma: función de distancia, hojas (para repartir huesos) y caja
    def __init__(s, f, hojas, lo, hi): s.f, s.hojas, s.lo, s.hi = f, hojas, np.array(lo, float), np.array(hi, float)
def _h(f, h, c, R): g = G(f, [], V(*c) - R, V(*c) + R); g.hojas = [(f, h)]; return g
def elip(c, r, h='head', rot=(0, 0, 0)):
    c, r = V(*c), (V(r, r, r) if np.isscalar(r) else V(*r)); M = rotm(rot)
    def f(p): q = (p - c) @ M; k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1); return np.where(k1 > 1e-9, k0 * (k0 - 1) / np.maximum(k1, 1e-9), -r.min())
    return _h(f, h, c, r.max())
def caps(a, b, ra, rb=None, h='head'):   # cápsula que adelgaza de ra a rb
    a, b = V(*a), V(*b); rb = ra if rb is None else rb; ab = b - a; L2 = ab @ ab
    def f(p): t = np.clip(((p - a) @ ab) / L2, 0, 1); return np.linalg.norm(p - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
    g = _h(f, h, a, 0); g.lo = np.minimum(a, b) - max(ra, rb); g.hi = np.maximum(a, b) + max(ra, rb); return g
def caja(c, m, red=0.02, h='chest', rot=(0, 0, 0), punta=0):   # m = medias medidas; punta adelgaza hacia +z
    c, m = V(*c), V(*m); M = rotm(rot)
    def f(p):
        q = (p - c) @ M; e = 1 - punta * np.clip((q[:, 2] / m[2] + 1) / 2, 0, 1) if punta else np.ones(len(q)); mm = np.stack([m[0] * e, m[1] * e, np.full(len(q), m[2])], 1); d = np.abs(q) - mm + red
        return np.linalg.norm(np.maximum(d, 0), axis=1) + np.minimum(d.max(1), 0) - red
    return _h(f, h, c, np.linalg.norm(m))
def cil(a, b, ra, rb=None, red=0.01, h='chest'):   # cilindro o cono truncado con canto redondo
    a, b = V(*a), V(*b); rb = ra if rb is None else rb; L = np.linalg.norm(b - a); u = (b - a) / L
    def f(p): q = p - a; t = q @ u; rr = np.linalg.norm(q - t[:, None] * u, axis=1); R = ra + (rb - ra) * np.clip(t / L, 0, 1); d = np.stack([rr - R + red, np.abs(t - L / 2) - L / 2 + red], 1); return np.linalg.norm(np.maximum(d, 0), axis=1) + np.minimum(d.max(1), 0) - red
    g = _h(f, h, a, 0); m = max(ra, rb); g.lo = np.minimum(a, b) - m; g.hi = np.maximum(a, b) + m; return g
def toro(c, R, r, h='head', rot=(0, 0, 0), ap=(1, 1, 1)):   # aro alrededor de z; ap lo aplasta
    c = V(*c); M = rotm(rot); ap = V(*ap)
    def f(p): q = ((p - c) @ M) / ap; x = np.hypot(q[:, 0], q[:, 1]) - R; return np.hypot(x, q[:, 2]) - r
    return _h(f, h, c, (R + r) * ap.max())
def une(k, *L):
    L = [g for g in L if g is not None]
    def f(p):
        d = L[0].f(p)
        for g in L[1:]:
            e = g.f(p)
            if k > 0: q = np.clip(0.5 + 0.5 * (e - d) / k, 0, 1); d = e * (1 - q) + d * q - k * q * (1 - q)
            else: d = np.minimum(d, e)
        return d
    return G(f, [h for g in L for h in g.hojas], np.min([g.lo for g in L], 0), np.max([g.hi for g in L], 0))
def resta(a, *L, k=0.01):
    def f(p):
        d = a.f(p)
        for g in L: e = -g.f(p); q = np.clip(0.5 - 0.5 * (e - d) / k, 0, 1); d = e * (1 - q) + d * q + k * q * (1 - q)
        return d
    return G(f, a.hojas, a.lo, a.hi)
def corta(a, *L):
    return G(lambda p: np.max([a.f(p)] + [g.f(p) for g in L], 0), a.hojas, a.lo, a.hi)
def casca(a, e): return G(lambda p: np.abs(a.f(p)) - e, a.hojas, a.lo - e, a.hi + e)
def engorda(a, e): return G(lambda p: a.f(p) - e, a.hojas, a.lo - e, a.hi + e)
def medio(n, d): n = V(*n); n = n / np.linalg.norm(n); return G(lambda p: p @ n - d, [], V(-9, -9, -9), V(9, 9, 9))   # lo que queda por debajo del plano
def ruido(p, s=0):   # ruido suave barato
    q = p + s * 3.17; return (np.sin(q[:, 0] * 1.7 + np.sin(q[:, 1] * 2.3)) + np.sin(q[:, 1] * 1.9 + np.sin(q[:, 2] * 2.1)) + np.sin(q[:, 2] * 2.2 + np.sin(q[:, 0] * 1.6))) / 3
def rugoso(a, amp, fr, s=0): return G(lambda p: a.f(p) + amp * ruido(p * fr, s), a.hojas, a.lo - abs(amp), a.hi + abs(amp))
def curva(P, R, h, k=0.0, n=0):   # cadena de cápsulas por los puntos P con radios R; h puede ser una lista de huesos (uno por tramo)
    P = [V(*p) for p in P]
    if n:   # suaviza con Catmull-Rom
        Q, S = [], []; H = [] if isinstance(h, list) else h
        for i in range(len(P) - 1):
            a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
            for j in range(n):
                t = j / n; Q.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)); S.append(R[i] + (R[i + 1] - R[i]) * t)
                if isinstance(h, list): H.append(h[i])
        Q.append(P[-1]); S.append(R[-1]); P, R, h = Q, S, H
    return une(k, *[caps(P[i], P[i + 1], R[i], R[i + 1], h[i] if isinstance(h, list) else h) for i in range(len(P) - 1)])
hx = lambda s: V(*[int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def mezcla(a, b, t): t = np.clip(t, 0, 1)[:, None]; return (hx(a) if isinstance(a, str) else a) * (1 - t) + (hx(b) if isinstance(b, str) else b) * t
def degr(c0, c1, z0, z1, eje=2): return lambda p, n: mezcla(c0, c1, (p[:, eje] - z0) / (z1 - z0))   # degradado a lo largo de un eje
OBJ = []; ARM = None
def empieza(rig='kaykit-adventurers/mage.glb', deja=()):
    global ARM
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=RIG + rig)
    for o in list(bpy.data.objects):
        if o.type == 'ARMATURE': ARM = o
        elif o.type == 'MESH' and o.name not in deja: bpy.data.objects.remove(o, do_unlink=True)
    for a in list(bpy.data.actions): bpy.data.actions.remove(a)
    return ARM
def empieza_libre(L):   # esqueleto propio: L = [(nombre, desde, hasta, padre)]; lo mueve el juego a mano (176-tresd-bestias.js)
    global ARM
    bpy.ops.wm.read_factory_settings(use_empty=True); ad = bpy.data.armatures.new('rig'); ARM = bpy.data.objects.new('rig', ad); bpy.context.scene.collection.objects.link(ARM); bpy.context.view_layer.objects.active = ARM; bpy.ops.object.mode_set(mode='EDIT')
    for n, a, b, p in L:
        e = ad.edit_bones.new(n); e.head = Vector(a); e.tail = Vector(b)
        if p: e.parent = ad.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT'); return ARM
AGR = [None]
def agranda(c=None, k=1): AGR[0] = (V(*c), k) if c else None   # lo que se haga a partir de aquí sale k veces más grande alrededor de c (cabezas)
def _ag(p): return p if not AGR[0] else tuple(AGR[0][0] + (V(*p) - AGR[0][0]) * AGR[0][1])
def hueso(n, a, b, padre, cola=None):   # hueso nuevo (colas, capas, plumas, varas): se mueve desde el juego
    bpy.context.view_layer.objects.active = ARM; bpy.ops.object.mode_set(mode='EDIT'); E = ARM.data.edit_bones; e = E.new(n); M = ARM.matrix_world.inverted(); a, b = _ag(a), _ag(b); e.head = M @ Vector(a); e.tail = M @ Vector(b); e.parent = E[padre]; bpy.ops.object.mode_set(mode='OBJECT')
def cadena(n, P, padre):   # n1, n2… por los puntos P
    for i in range(len(P) - 1): hueso(f'{n}{i + 1}', P[i], P[i + 1], padre if i == 0 else f'{n}{i}')
    return [f'{n}{i + 1}' for i in range(len(P) - 1)]
def pieza(g, color, acab=1.0, res=0.012, tris=500, blando=0.03, pesos=None, nom=None):
    lo, hi = g.lo - res * 2.5, g.hi + res * 2.5; n = np.maximum(4, np.ceil((hi - lo) / res).astype(int) + 1)
    while n.prod() > 2.6e6: res *= 1.15; n = np.maximum(4, np.ceil((hi - lo) / res).astype(int) + 1)
    ax = [lo[i] + np.arange(n[i]) * res for i in range(3)]; P = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3); D = np.concatenate([g.f(q) for q in np.array_split(P, max(1, len(P) // 200000))]).reshape(n)
    if D.min() >= 0: print('  pieza vacía', nom, color if isinstance(color, str) else ''); return None
    v, f, _, _ = marching_cubes(D, 0.0); v = v * res + lo
    me = bpy.data.meshes.new(nom or 'pieza'); me.from_pydata(v.tolist(), [], f[:, ::-1].tolist()); me.update(); o = bpy.data.objects.new(nom or 'pieza', me); bpy.context.scene.collection.objects.link(o)
    if len(f) > tris * 1.05:
        m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / len(f); bpy.context.view_layer.objects.active = o; dg = bpy.context.evaluated_depsgraph_get(); nm = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = nm; me = nm
    v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); e = res * 0.6
    N = np.stack([g.f(v + V(e, 0, 0)) - g.f(v - V(e, 0, 0)), g.f(v + V(0, e, 0)) - g.f(v - V(0, e, 0)), g.f(v + V(0, 0, e)) - g.f(v - V(0, 0, e))], 1); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
    # que las caras miren hacia fuera
    me.calc_loop_triangles(); p0 = me.polygons[0]; fl = sum((Vector(N[p.vertices[0]]) @ p.normal) for p in list(me.polygons)[:200]) if False else sum(float(N[p.vertices[0]] @ np.array(p.normal)) for p in list(me.polygons)[:300])
    if fl < 0: me.flip_normals()
    for p in me.polygons: p.use_smooth = True
    me.normals_split_custom_set_from_vertices(N.tolist())
    c = np.tile(hx(color), (len(v), 1)) if isinstance(color, str) else np.asarray(color(v, N)); a = np.full((len(v), 1), float(acab)) if c.shape[1] == 3 else c[:, 3:4]; c = np.clip(np.concatenate([c[:, :3], a], 1), 0, 1)
    at = me.color_attributes.new('tinta', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', c.astype(np.float32).ravel()); me.color_attributes.active_color = at
    W = {}
    if pesos: W = pesos(v)
    else:
        dd = np.stack([h[0](v) for h in g.hojas], 1); w = np.exp(-(dd - dd.min(1, keepdims=True)) / blando)
        for i, (_, b) in enumerate(g.hojas): W[b] = np.maximum(W.get(b, 0), w[:, i])
    S = sum(W.values())
    for b, w in W.items():
        vg = o.vertex_groups.new(name=b); w = w / S
        for i in np.nonzero(w > 0.03)[0]: vg.add([int(i)], float(w[i]), 'REPLACE')
    if AGR[0]: from mathutils import Matrix; c, k = AGR[0]; c = Vector(c.tolist()); o.data.transform(Matrix.Translation(c) @ Matrix.Scale(k, 4) @ Matrix.Translation(-c))
    m = o.modifiers.new('a', 'ARMATURE'); m.object = ARM; o.parent = ARM; o.matrix_parent_inverse = ARM.matrix_world.inverted(); OBJ.append(o); return o
def tumba(n0, x0=-.62, z0=.73):   # las armas de fuego se modelan de pie (cañón hacia +z) y se tumban: en la mano, apuntar es hacia -x del reposo
    from mathutils import Matrix
    for o in OBJ[n0:]: o.data.transform(Matrix(((0, 0, -1, x0 + z0), (0, 1, 0, 0), (1, 0, 0, z0 - x0), (0, 0, 0, 1))))
def dos(fn):   # lo mismo a los dos lados: fn(s, 'l' o 'r'), s = +1 izquierda
    for s, b in ((1, 'l'), (-1, 'r')): fn(s, b)
def guarda(f=None):
    f = f or sys.argv[-1]; t = sum(len(o.data.polygons) for o in OBJ); print('triángulos', t); bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', export_animations=False, export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True, export_skins=True, export_yup=True, export_apply=False)
