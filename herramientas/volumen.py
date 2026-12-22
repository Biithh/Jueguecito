"""Hojas de humo, fuego, energía y líquido con volumen para las explosiones de la beta.
Se calcula una nube en 3D (densidad y calor) y se mira desde arriba con la luz arriba a la izquierda. Cada hoja guarda tres dibujos en gris,
uno al lado del otro: luz, calor y opacidad. El juego (beta/js/volumen.js) los colorea con los tonos de cada personaje.
Uso:  python3 herramientas/volumen.py [hoja…]     → beta/js/volumen-datos.js (con las imágenes dentro, para que funcione también abriendo el archivo)
"""
import sys, io, os, re, base64, json, numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.ndimage import map_coordinates, gaussian_filter, shift, zoom
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__)); SALIDA = os.path.join(AQUI, '..', 'beta', 'js', 'volumen-datos.js')
C, COLS, FILAS = 176, 5, 4; N = COLS * FILAS; Z = 84; MED = 1.36          # MED: medio lado de la celda en radios de explosión
sat = lambda v: np.clip(v, 0, 1)
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(sat((v - a) / (b - a)))

def ruido(sem, n=96, base=6, oct=4, gan=.55):                              # ruido 3D que se repite
    rng = np.random.default_rng(sem); s = np.zeros((n, n, n), np.float32); a = 1; t = 0
    for o in range(oct):
        k = base * 2 ** o
        if k > n: break
        g = rng.random((k, k, k), np.float32); c = np.arange(n) * k / n
        s += a * map_coordinates(g, np.meshgrid(c, c, c, indexing='ij'), order=1 if k * 2 > n else 3, mode='grid-wrap', prefilter=False); t += a; a *= gan
    s /= t; return (s - s.mean()) / s.std()

def mira(vol, x, y, z, esc):                                                # valor del ruido en (x, y, z)
    n = vol.shape[0] * esc; x, y, z = np.broadcast_arrays(x, y, z); return map_coordinates(vol, [x * n, y * n, z * n], order=1, mode='grid-wrap')

g = (np.arange(C) + .5) / C * 2 - 1; Y, X = np.meshgrid(g * MED, g * MED, indexing='ij'); ZZ = (np.arange(Z)[::-1] + .5) / Z * 2 - 1

def integra(dens, calor, absor=9., sombra=5.):
    """dens, calor: función(z) → capas 2D. De arriba abajo; la luz baja en diagonal (cada capa se corre un poco)."""
    T = np.ones((C, C), np.float32); L = np.ones((C, C), np.float32); lum = np.zeros_like(T); cal = np.zeros_like(T); dz = 2 * MED / Z
    for z in ZZ * MED:
        d = dens(z)
        if d is None: L = shift(L, (.75, .75), order=1, cval=1); continue
        q = d * dz; h = calor(z); a = 1 - np.exp(-q * absor); lum += T * a * (.16 + .84 * L); cal += T * a * h; T *= 1 - a
        L = shift(L * np.exp(-q * sombra), (.75, .75), order=1, cval=1)
    A = 1 - T; k = np.maximum(A, 1e-3); return sat((lum / k - .2) * 1.55), cal / k, A

def coliflor(x, y, z):                                                       # bultos redondos con surcos, en tres tamaños (≈ -1 … 1)
    a = np.abs(mira(VOL[7], x, y, z, 1)); b = np.abs(mira(VOL[8], x * 2.1 + .3, y * 2.1 + .1, z * 2.1 + .6, 1)); c = np.abs(mira(VOL[7], x * 4.3 + .7, y * 4.3 + .2, z * 4.3 + .4, 1))
    return a * 1.15 - .85, b * 1.15 - .85, c * 1.15 - .85

def bola(f, i):
    """Bola de fuego que se hincha, rueda y se vuelve humo: coliflor con surcos calientes."""
    n3 = VOL[6]; r = .30 + .60 * (1 - np.exp(-4.6 * f)); cae = sm(.42, 1.0, f); e = .80 / (r ** .55); t = f * .13; cache = {}
    def D(z):
        zz = z / .74
        if abs(zz) > r * 1.5: cache['c'] = 0; return None
        R = np.sqrt(X * X + Y * Y + zz * zz) + 1e-4; k = 1 - t / (R + .25)
        q = e * .30 * k; a, b, c = coliflor(X * q + 5.2, Y * q + 5.2, zz * q + .3 + f * .03); d3 = mira(n3, X * 1.3 * e * k, Y * 1.3 * e * k, zz * 1.3 * e * k + f * .3, 1)
        bul = .085 * a + .078 * b + .04 * c + .010 * d3; v = r * (1 + 1.25 * bul) - R                                 # bultos redondos con surcos entre ellos
        hueco = sm(.32, .95, f) * (.60 * r - R * .85 + .10 * a)
        d = sat(v * 16) * sat(1 - hueco * 5) * sat(1.3 - cae * 1.5 + (a * .3 + b * .3 + c * .25 + d3 * .12) * cae * 1.2) * (1 - cae * .45)
        cache['c'] = sat(1.22 - f * 2.2 + v * (1.4 - f) - (.36 * a + .34 * b + .26 * c) * (.45 + f) + .05 * d3); return d
    return integra(D, lambda z: cache['c'], 10 - 4 * cae, 9)

def polvo(f, i):
    """Anillo de polvo a ras de suelo que corre hacia fuera en bocanadas."""
    n3 = VOL[6]; r = .24 + .56 * (1 - np.exp(-3.9 * f)); w = .19 + .09 * f; cae = sm(.35, 1, f); t = f * .3; Q = np.sqrt(X * X + Y * Y) + 1e-4; k = 1 - t / (Q + .4); cache = {}
    def D(z):
        if z < -.16 or z > .62: cache['c'] = 0; return None
        a, b, c = coliflor(X * .34 * k + 3.1, Y * .34 * k + 3.1, z * .34 + .2 + f * .04); d3 = mira(n3, X * 1.5 * k, Y * 1.5 * k, z * 1.6, 1)
        v = w * (1.05 + .38 * a + .40 * b + .2 * c + .05 * d3) - np.sqrt((Q - r * (1 + .04 * a)) ** 2 + (z * .9) ** 2)
        cola = sat(.5 - (r - Q) * 1.0 + .3 * b - f * .6) * sat(1 - (z + .1) * 4) * (Q < r)
        cache['c'] = sat(.95 - f * 5.2 - .35 * a - .2 * b); return np.maximum(sat(v * 14), cola * .4) * sat(1.25 - cae * 1.45 + (a * .3 + b * .3 + c * .25 + d3 * .1) * cae)
    return integra(D, lambda z: cache['c'], 9 - 3.5 * cae, 9)

def energia(f, i):
    """Esfera de energía: piel de filamentos que hierve, corazón blanco y rotura en jirones."""
    n1, n2 = VOL[3], VOL[4]; r = .26 + .68 * (1 - np.exp(-6 * f)); rot = sm(.45, 1, f); t = f * .5; cache = {}; cal = np.zeros((C, C), np.float32); A = np.zeros_like(cal); lum = np.zeros_like(cal)
    for z in ZZ * MED:
        if abs(z) > r * 1.25: continue
        R = np.sqrt(X * X + Y * Y + z * z) + 1e-4; ux, uy, uz = X / R, Y / R, z / R
        a = mira(n1, ux * .27 + t * .22, uy * .27 + .5, uz * .27 + t * .1, 1); b = mira(n2, ux * .5 - t * .2, uy * .5 + t * .15, uz * .5, 1)
        rib = np.exp(-(np.abs(a + .35 * b) * 5.2) ** 2 * .5); s = r * (1 + .045 * a); piel = np.exp(-((R - s) / (.035 + .03 * rot)) ** 2)
        k = piel * (.16 + 1.5 * rib) * sat(1.1 - rot * 1.35 + (b * .5 + a * .3) * rot + .15); cor = np.exp(-(R / (r * (.62 - .45 * sat(f * 1.5)) + .02)) ** 2) * sat(1.15 - f * 1.7)
        cal += (k * .30 + cor * .34) * 2 * MED / Z * 14
    cal = 1 - np.exp(-cal * 1.05); return cal, sat(cal * 1.05), sat(cal * 1.35)

def liquido(f, i):
    """Salpicadura: chorros y gotas gordas que salen del centro, con brillo de líquido."""
    rng = np.random.default_rng(12); H = np.zeros((C, C), np.float32); n = 15; k = 1 - np.exp(-4.4 * f); cae = sm(.38, 1, f)
    def gota(x, y, r, h):
        d = 1 - ((X - x) ** 2 + (Y - y) ** 2) / (r * r); np.maximum(H, 0, out=H); return np.where(d > 0, np.sqrt(np.maximum(d, 0)) * r * h, 0)
    campo = np.zeros((C, C), np.float32); fino = np.zeros((C, C), np.float32)
    def mete(x, y, r, p=1.): nonlocal campo; campo += p * np.exp(-((X - x) ** 2 + (Y - y) ** 2) / (r * r) * 1.7)
    mete(0, 0, .40 * (.55 + .6 * k) * (1 - .5 * cae), 1.15 * (1 - cae * .8))
    for j in range(n):
        s, s2, s3 = rng.random(3); a = j * 2 * np.pi / n + (s - .5) * .34; L = (.52 + .56 * s2) * k; w = (.085 + .06 * s3) * (1 - .55 * cae); m = 7
        for q in range(m):                                                          # chorro: cadena de gotas que se afina y se corta
            u = (q + 1) / m; corte = sat((u - cae * 1.25) * 6 + .0) if cae > 0 else 1; mete(np.cos(a) * L * u, np.sin(a) * L * u, w * (1.25 - .75 * u + (.75 if q == m - 1 else 0)), .95 * corte)
        d = (.72 + .62 * s) * k + f * .12; mete(np.cos(a + .2) * d, np.sin(a + .2) * d, (.035 + .035 * s2) * (1 - .4 * cae), 1.1)
    al = sm(.42, .56, campo); h = np.sqrt(sat((campo - .42) / 1.1)); h = gaussian_filter(h, 1.1); gy, gx = np.gradient(h * C * .23)
    nz = 1 / np.sqrt(gx * gx + gy * gy + 1); nx, ny = -gx * nz, -gy * nz; dif = sat((-nx * .52 - ny * .56 + nz * .64)); esp = sat(-nx * .42 - ny * .46 + nz * .78) ** 26
    bor = sm(.42, 1.0, campo); return sat(.18 + .74 * dif * (.55 + .45 * bor)), sat(esp * 1.5) * al, al * (1 - sm(.72, 1, f) * .9)

def llamas(f, i):
    """Llamarada que lame hacia fuera: lenguas que ondulan y se sueltan del centro."""
    n1, n2, n3 = VOL[3], VOL[4], VOL[6]; Q = np.sqrt(X * X + Y * Y) + 1e-4; r = .24 + .62 * (1 - np.exp(-4.2 * f)); cae = sm(.42, 1, f); cache = {}; ang = np.arctan2(Y, X)
    def D(z):
        if z < -.1 or z > .5: cache['c'] = 0; return None
        g = ang + .35 * mira(n1, X * .5 + .1, Y * .5 + .3, z * .3 + f * .25, 1) * sat(Q * 2); ca, sa = np.cos(g), np.sin(g)
        m = sm(.12, .42, Q); a = m * mira(n1, ca * .45 + .5, sa * .45 + .5, Q * .5 - f * .75 + z * .2, 1); b = m * mira(n2, ca * .42 + .2, sa * .42 + .2, Q * .6 - f * 1.1 + z * .4, 1); d3 = mira(n3, X * 1.2, Y * 1.2, z - f * 1.2, 1)
        L = r * (1.02 + .24 * np.cos(g * 10 + 1.5 * np.sin(g * 3 + 1)) + .07 * a + .11 * b); p = L * (1 - .55 * sat(z * 2)) - Q; hue = Q - r * .98 * sm(.2, .9, f) + .06 * a + .07 * b
        d = sat(p * 10) * (sat(hue * 8) if f > .22 else 1) * sat(1.2 - cae * 1.25 + (a * .15 + b * .35 + d3 * .2) * cae)
        cache['c'] = sat(1.18 - f * .75 - Q / (r + .1) * .78 + .22 * b + .12 * d3 + p * .75); return d
    return integra(D, lambda z: cache['c'], 6.5, 1.2)

HOJAS = {'bola': bola, 'polvo': polvo, 'energia': energia, 'liquido': liquido, 'llamas': llamas}
VOL = None
def cuadro(a):
    global VOL
    if VOL is None: VOL = {3: ruido(3), 4: ruido(4, base=12, oct=3), 6: ruido(6, base=24, oct=2), 7: ruido(7, base=8, oct=1), 8: ruido(8, base=8, oct=1)}
    n, i = a; f = (i + .35) / N; return n, i, [np.nan_to_num(v).astype(np.float32) for v in HOJAS[n](f, i)]

if __name__ == '__main__':
    quiero = sys.argv[1:] or list(HOJAS); datos = {}
    if os.path.exists(SALIDA):
        m = re.search(r'VOL_DATOS = (\{.*\});', open(SALIDA).read(), re.S)
        if m: datos = json.loads(m[1])
    im = {n: np.zeros((C * FILAS, C * COLS * 3), np.uint8) for n in quiero}
    with ProcessPoolExecutor() as ex:
        for n, i, v in ex.map(cuadro, [(n, i) for n in quiero for i in range(N)]):
            for k in range(3): im[n][i // COLS * C:(i // COLS + 1) * C, (k * COLS + i % COLS) * C:(k * COLS + i % COLS + 1) * C] = np.round(sat(v[k]) * 255)
    for n in quiero:
        b = io.BytesIO(); Image.fromarray(im[n]).save(b, 'WEBP', quality=72, method=6); datos[n] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(); print(n, len(b.getvalue()) // 1024, 'KB')
        if os.environ.get('VER'): Image.fromarray(im[n]).save(os.path.join(os.environ['VER'], f'vol-{n}.png'))
    open(SALIDA, 'w').write("'use strict';\n// hecho por herramientas/volumen.py: luz, calor y opacidad de cada hoja (celdas de %d px, %d × %d)\nconst VOL_DATOS = %s;\n" % (C, COLS, FILAS, json.dumps(datos)))
