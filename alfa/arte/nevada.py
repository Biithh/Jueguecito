"""La base nevada (Navidad): parte de la foto de la ciudadela y posa la nieve donde cuajaría.
   python nevada.py   → ../img/arte/ciudadela-nieve{,-m,-s}.webp y navidad-copas.webp (`python nevada.py islotes` → navidad-islotes.webp)
Césped, setos y flores quedan cubiertos con briznas asomando; los caminos están barridos, con montones en los bordes y nieve en las juntas; tejados, almenas, bancos y rocas, espolvoreados.
En los jardines, huellas, ángeles, rodadas y lo que ha modelado nieve_juegos.py (JUEGOS=nieve_juegos.png)."""
import os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as DT, zoom, map_coordinates
R = np.random.default_rng(12); D = '../img/arte/'
def ruido(h, w, oct):   # ruido suave por octavas (tamaño de la celda, peso)
    o = np.zeros((h, w), np.float32); s = 0
    for c, p in oct:
        g = R.random((h // c + 4, w // c + 4)).astype(np.float32); z = zoom(g, c, order=3 if c > 6 else 1)[:h, :w]; o += p * z; s += p
    return o / s
def esc(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def hsv(a):
    M = a.max(2); m = a.min(2); d = M - m + 1e-6; r, g, b = a[..., 0], a[..., 1], a[..., 2]
    H = np.where(M == r, ((g - b) / d) % 6, np.where(M == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return H, d / (M + 1e-6), M
def posa(rgb, al, som, rel):   # nieve de cantidad `al` (0-1) con la sombra `som` de la foto y el relieve `rel`
    luz = np.clip(som, .3, 1.12)[..., None]; fria = np.array([.80, .93, 1.14], np.float32); cal = np.array([1.0, .995, .985], np.float32)
    t = np.clip((luz - .45) / .5, 0, 1); col = (fria * (1 - t) + cal * t) * (.30 + .66 * luz) * (1 + rel[..., None])
    a = al[..., None]; return rgb * (1 - a) + np.clip(col, 0, 1) * a
JUEGOS = [(0, 1424, 1262, 0), (1, 1496, 1292, .25), (2, 1955, 118, .22), (3, 703, 1262, 0), (4, 2140, 430, 0), (5, 1326, 1306, -.1)]   # pieza de nieve_juegos.py, x, y (mundo) y giro
def pisadas(h, w, k):   # lo hundido (0-1) y lo levantado en la nieve de los jardines: huellas, ángeles, rodada de la bola, patines y bolazos. En coordenadas del mundo
    from PIL import ImageDraw; q = w / 3200; a = Image.new('L', (w, h)); b = Image.new('L', (w, h)); A, B = ImageDraw.Draw(a), ImageDraw.Draw(b); r = np.random.default_rng(5); px = lambda P: [((x + 300) * q, (y + 300) * q) for x, y in P]
    giro = lambda P, x, y, g, s=1: [(x + s * (u * np.cos(g) - v * np.sin(g)), y + s * (u * np.sin(g) + v * np.cos(g))) for u, v in P]; elip = lambda a_, b_, n=22: [(a_ * np.cos(i * 2 * np.pi / n), b_ * np.sin(i * 2 * np.pi / n)) for i in range(n)]
    def curva(P, paso):
        P = np.array(P, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; u = np.arange(0, d[-1], 2.); from scipy.interpolate import make_interp_spline; c = make_interp_spline(d, P, k=min(3, len(P) - 1))(u); e = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]; v = np.arange(0, e[-1], paso); C = np.c_[np.interp(v, e, c[:, 0]), np.interp(v, e, c[:, 1])]; T = np.gradient(C, axis=0); return C, np.arctan2(T[:, 1], T[:, 0])
    def pasos(P, s=1, paso=15):
        C, G_ = curva(P, paso * s)
        for i, ((x, y), g) in enumerate(zip(C, G_)):
            m = 1 if i % 2 else -1; x += -np.sin(g) * 5 * m * s; y += np.cos(g) * 5 * m * s; g += .12 * m + r.normal(0, .07); A.polygon(px(giro(elip(5.4, 3.1), x + 1.6 * np.cos(g), y + 1.6 * np.sin(g), g, s)), 235); A.polygon(px(giro(elip(3, 2.5), x - 5.4 * s * np.cos(g), y - 5.4 * s * np.sin(g), g, s)), 215)
    def angel(x, y, g, s):   # alguien se tumbó y movió brazos y piernas
        B.polygon(px(giro(elip(37, 41), x, y, g, s)), 170)
        for m in (-1, 1): A.polygon(px(giro([(0, -9)] + [((31 - 3 * (i % 3 == 0)) * np.cos(t), -9 + 31 * np.sin(t)) for i, t in enumerate(np.linspace(-.95, .75, 13) if m > 0 else np.pi - np.linspace(-.95, .75, 13))], x, y, g, s)), 215)
        A.polygon(px(giro([(-7, 6), (7, 6)] + [(36 * np.sin(t), 2 + 34 * np.cos(t)) for t in np.linspace(.62, -.62, 13)], x, y, g, s)), 215); A.polygon(px(giro([(u, v - 1) for u, v in elip(9, 16)], x, y, g, s)), 235); A.polygon(px(giro([(u, v - 24) for u, v in elip(7.4, 8)], x, y, g, s)), 235)
    angel(612, 448, -.14, .98); angel(690, 452, .2, .72); pasos([(540, 392), (556, 420), (580, 470)]); pasos([(640, 486), (668, 498), (700, 492)], .8); pasos([(720, 470), (735, 440), (728, 398)], .8)
    C, G_ = curva([(2392, 400), (2340, 470), (2270, 488), (2215, 440), (2140, 432)], 1.5); n = len(C)   # la bola engorda mientras rueda: la rodada se ensancha
    for i, ((x, y), g) in enumerate(zip(C, G_)): R_ = 6 + 19 * i / n; B.ellipse(px([(x - R_ - 4.5, y - R_ - 4.5), (x + R_ + 4.5, y + R_ + 4.5)])[0] + px([(x + R_ + 4.5, y + R_ + 4.5)])[0], 150)
    for i, ((x, y), g) in enumerate(zip(C, G_)): R_ = 6 + 19 * i / n; A.ellipse(px([(x - R_, y - R_)])[0] + px([(x + R_, y + R_)])[0], int(150 + 40 * np.sin(i * .5)))
    pasos([(2424, 410), (2368, 492), (2272, 520), (2206, 474), (2182, 470)])
    for o in (-17, 17):   # patines del trineo, desde la loma
        C, G_ = curva([(2290, 96), (2180, 132), (2080, 128), (1990, 124)], 3); A.line(px([(x - np.sin(g) * o, y + np.cos(g) * o) for (x, y), g in zip(C, G_)]), 205, max(2, int(4.2 * q)))
    pasos([(2010, 160), (2090, 172), (2190, 176), (2300, 140)]); pasos([(1905, 92), (1860, 104), (1822, 150)])
    pasos([(1360, 1225), (1384, 1262), (1410, 1300), (1456, 1312), (1490, 1326)]); pasos([(1540, 1222), (1512, 1240), (1462, 1236)], .8); pasos([(600, 1330), (634, 1312), (688, 1300), (716, 1304)]); pasos([(872, 1240), (850, 1262), (858, 1300)], .85)
    for x, y in ((800, 1296), (826, 1318), (854, 1282), (776, 1324), (872, 1306), (846, 1330)): s = r.uniform(.8, 1.2); A.polygon(px(giro(elip(6, 5), x, y, 0, s)), 210); [A.polygon(px(giro(elip(3.4, 1.3), x + 10 * s * np.cos(t), y + 10 * s * np.sin(t), t)), 120) for t in r.uniform(-1.1, 1.1, 4)]   # bolazos del fuerte
    for x, y, d in ((1424, 1262, 40), (1496, 1292, 30), (703, 1268, 62), (1326, 1306, 26)): [A.polygon(px(giro(elip(5.2, 3), x + np.cos(t) * d * z, y + np.sin(t) * d * z * .8, r.uniform(0, 6)))   , 150) for t, z in zip(r.uniform(0, 6.3, 12), r.uniform(.72, 1.15, 12))]   # nieve pisoteada alrededor
    f = lambda i, s: G(np.asarray(i, np.float32) / 255, s * k); hu = f(a, .34); return hu, np.clip(f(b, .9) - hu, 0, 1)
def posa_juegos(o, k):   # las piezas modeladas, con su sombra en la nieve (el sol viene de arriba a la izquierda)
    p = Image.open(os.environ.get('JUEGOS') or 'nieve_juegos.png').convert('RGBA'); c = p.height; q = o.width / 3200; m = round(150 * q)
    for i, x, y, g in JUEGOS:
        e = p.crop((i * c, 0, i * c + c, c)).rotate(-np.degrees(g), 3).resize((m, m), 1); X, Y = int((x + 300) * q - m / 2), int((y + 300) * q - m / 2); A = np.asarray(e.getchannel('A'), np.float32) / 255; pad = 40; A = np.pad(A, pad); alto = {2: 9, 3: 11, 5: 6}.get(i, 24); s = np.zeros_like(A)
        for j in range(1, 7): d = round(alto * q * j / 6); s = np.maximum(s, np.roll(A, (int(d * .75), d), (0, 1)) * (1 - .07 * j))
        s = np.maximum(G(s, 2.4) * .5, G(A, 4) * .42); som = Image.new('RGBA', (m + 2 * pad,) * 2, (38, 66, 118, 0)); som.putalpha(Image.fromarray((np.clip(s, 0, 1) * 255).astype(np.uint8))); o.alpha_composite(som, (X - pad, Y - pad)); o.alpha_composite(e, (X, Y))
def funde_patio(o):   # la nieve azulada del Reino Helado se derrama hacia el paseo con un borde irregular (antes acababa en una línea recta)
    q = o.shape[1] / 3200; x0, x1, y0, y1 = [round((v + 300) * q) for v in (1770, 1858, 1176, 1637)]; R = o[y0:y1, x0:x1].copy()
    Y, X = np.mgrid[y0:y1, x0:x1] / q - 300; H, W = X.shape; r = np.random.default_rng(12); azar = lambda s: (lambda z: z / z.std())(G(r.normal(size=(H, W)).astype(np.float32), s * q))
    f0 = round((1857 + 300) * q); fila = np.median(o[y0:y1, f0:f0 + round(9 * q)], 1); fila = np.stack([G(np.repeat(fila[:, c:c + 1], 9, 1), 5 * q)[:, 4] for c in range(3)], 1); luz = np.percentile(fila, 70, 0)
    L = R.mean(2); tosta = esc(.05, .16, R[..., 0] - R[..., 2]); umbra = np.maximum(esc(.45, .80, G(L, 4 * q)), G(tosta, 3 * q)); d = np.exp(-np.clip(1856 - X, 0, 99) / 16)[..., None]
    lej = np.array([.55, .64, .80]) * (1 - umbra[..., None]) + luz * umbra[..., None]; E = fila[:, None] * d + lej * (1 - d); det = (L - G(L, 5 * q)) * (1 - tosta)
    E += (det * .8 + .012 * azar(7) + .008 * azar(1.2))[..., None]
    borde = 1824 + 12 * azar(26) + 6 * azar(9) + 3 * azar(3) - 22 * np.exp(-((Y - 1420) / 70) ** 2) - 12 * np.exp(-((Y - 1250) / 40) ** 2); m = esc(-9, 10, X - borde + 50 * det) * esc(1770, 1784, X) * esc(1186, 1206, Y) * esc(1637, 1633, Y) * esc(1857.5, 1853, X)
    o[y0:y1, x0:x1] = np.clip(R * (1 - m[..., None]) + E * m[..., None], 0, 1)
def ciudadela():
    im = Image.open(os.environ.get('BASE') or D + 'ciudadela.webp'); alfa = im.getchannel('A'); a = np.asarray(im.convert('RGB'), np.float32) / 255; h, w = a.shape[:2]; k = w / 1500
    H, S, V = hsv(a); L = a @ np.array([.3, .55, .15], np.float32); Y, X = np.mgrid[0:h, 0:w].astype(np.float32); Y /= k; X /= k
    def caja(x0, y0, x1, y1, f=2): return esc(x0 - f, x0, X) * esc(x1 + f, x1, X) * esc(y0 - f, y0, Y) * esc(y1 + f, y1, Y)
    def disco(x, y, r, f=1.5): return esc(r + f, r - f, np.hypot(X - x, Y - y))
    n1 = ruido(h, w, [(90, 1), (40, .8), (16, .5)]); n2 = ruido(h, w, [(14, 1), (6, .8), (3, .5)]); n1 = (n1 - n1.mean()) / n1.std(); n2 = (n2 - n2.mean()) / n2.std()
    fuera = np.clip(caja(985, 684, 1331, 908, 1) + caja(1056, 400, 1331, 684, 1), 0, 1)   ; fuera *= 1 - caja(975, 862, 1004, 910)   # patio helado (ya tiene nieve) y arena
    verde = ((H > 62) & (H < 165) & (S > .3)).astype(np.float32) * (1 - fuera); zona = G(verde, 5 * k)   # césped y setos
    parque = esc(.34, .6, zona); parque *= (1 - disco(430, 440, 31)) * (1 - caja(186, 776, 334, 896)); agua = ((H > 172) & (H < 225) & (S > .34) & (V > .3)).astype(np.float32); parque *= 1 - G(agua, 2)
    flor = ((S > .28) & (V > .5) & ((H < 60) | (H > 235))).astype(np.float32) * (G(verde, 9 * k) > .2) * (1 - fuera)
    for q in [(401, 614, 469, 681), (792, 622, 865, 672), (172, 470, 312, 615), (356, 165, 600, 340), (715, 165, 990, 310), (1080, 200, 1335, 350)]: flor *= 1 - caja(*q)
    piedra = (1 - parque) * (1 - fuera); fondo = G(L, 9 * k); det = (L - G(L, 3 * k)) / (G(L, 3 * k) + .06)
    # césped, setos y flores: casi todo cubierto; en las hojas más iluminadas la nieve aguanta y en los huecos asoma el verde
    Lm = G(L, 1.6 * k); seto = esc(.395, .45, Lm) * esc(20, 13, DT(G(flor, 2 * k) < .3) / k) * parque; dn = ruido(h, w, [(120, 1), (56, .55), (26, .2)]); dn = (dn - dn.mean()) / dn.std()
    al = parque * esc(-1.35, .25, 1.0 + .5 * n1 + .22 * n2 + 2.3 * det - .95 * seto) * .97
    al = np.maximum(al, np.clip(G(flor, 1.2) * 1.3, 0, 1) * esc(-.9, .5, .35 + .7 * n2 + 1.6 * det) * .82)
    # montones en los bordes de los caminos y nieve fina en las juntas
    d = DT(parque < .5) / k; borde = piedra * esc(9.5, .5, d + 2.6 * n2 + 2.2 * n1); al = np.maximum(al, borde * .95 * (1 - G(agua, 2)))
    # montones de pala: cada tantos metros la nieve apartada invade el paseo; por el medio, un velo fino que arrastra el viento y losas mojadas donde ya se ha derretido
    m1 = ruido(h, w, [(46, 1), (22, .6)]); m1 = (m1 - m1.mean()) / m1.std(); m2 = ruido(h, w, [(210, 1), (90, .7)]); m2 = (m2 - m2.mean()) / m2.std(); limpio = 1 - np.clip(sum(disco(*q) for q in ((628, 543, 80), (232, 260, 72), (628, 250, 84), (470, 266, 38), (938, 262, 48), (232, 540, 66), (447, 833, 52), (832, 838, 72), (628, 826, 70), (436, 440, 36))) + caja(596, 325, 660, 422) + caja(790, 218, 992, 306) + caja(186, 776, 334, 896) + caja(792, 622, 865, 672), 0, 1)
    an = 3 + 15 * esc(.1, 1.7, m1); mont = piedra * esc(0, 2.4, an - d - 1.1 * n2) * esc(.2, .9, d + .4) * limpio * (1 - G(agua, 3)); al = np.maximum(al, mont * .97)
    velo = piedra * limpio * (1 - G(agua, 3)) * (1 - fuera); al = np.maximum(al, velo * esc(.95, 2.3, m2 * .8 + .7 * n2 + .5 * m1 - 2.6 * det) * .5)
    moja = (velo * esc(-.2, 1.2, -m2 + .25 * n2) * (1 - al))[..., None]; frio = (velo * .7)[..., None]; a = a * (1 - frio) + a * np.array([.965, .995, 1.05], np.float32) * frio; a = a * (1 - moja * .13) + np.array([.10, .13, .19], np.float32) * moja * .03
    plaza = disco(628, 543, 76); junta = piedra * esc(-.05, -.28, det) * esc(-1.1, .7, n1) * .62 * (1 - plaza) * (1 - G(agua, 3)); al = np.maximum(al, junta)
    # tejados, torres, toldo, bancos, almenas y rocas
    t = np.zeros_like(L)
    for q in [(358, 168, 472, 213), (758, 168, 802, 214), (811, 168, 970, 212), (381, 880, 520, 909), (558, 880, 699, 910), (177, 474, 206, 612)]: t = np.maximum(t, caja(*q, 1))
    for q in [(150, 150, 38), (1350, 150, 38), (150, 928, 38), (1350, 928, 38), (543, 145, 26), (712, 145, 26)]: t = np.maximum(t, disco(*q))
    al = np.maximum(al, t * esc(-.75, .35, .1 + .95 * n1 + .3 * n2 + 1.5 * det) * .95)
    b = np.zeros_like(L)
    for x in (362, 429, 795, 861):
        for y in (502, 575): b = np.maximum(b, caja(x, y, x + 35, y + 12, 1))
    for y in (433, 621): b = np.maximum(b, caja(1043, y, 1055, y + 35, 1))
    al = np.maximum(al, b * esc(-.5, .4, .5 * n1 + .6 * n2 + .8 * det) * .92)
    muro = np.maximum.reduce([caja(130, 131, 1370, 168, 1), caja(130, 910, 1370, 946, 1), caja(131, 150, 169, 930, 1), caja(1331, 150, 1369, 930, 1)]) * (1 - t); muro *= (S < .42)
    al = np.maximum(al, G(muro, 1) * esc(.05, 1.05, .35 * n1 + .5 * n2 + .55 + 1.2 * det) * .9)
    roca = (np.asarray(alfa, np.float32) / 255) * (1 - caja(98, 100, 1402, 975, 6)); al = np.maximum(al, roca * esc(.1, 1.0, .5 * n1 + .35 * n2 + .2 + 2.4 * (L - fondo) / (fondo + .1)) * .92)
    # campo de pruebas: ventisqueros contra la empalizada, sobre todo en la umbría de arriba, y una espolvoreada en la arena que respeta letreros y dianas
    pa = caja(1058, 402, 1329, 682, 1); bo = np.minimum(np.minimum(X - 1060, 1328 - X) * 1.0, np.minimum((Y - 408) * .62, (676 - Y) * 1.25)); ar = ((H > 28) & (H < 52) & (S > .3)).astype(np.float32)
    al = np.maximum(al, pa * esc(17, 4, bo + 4.5 * n1 + 2 * n2) * esc(.2, .6, G(ar, 1.2 * k) + .35) * .95); libre = 1 - np.clip(caja(1150, 468, 1245, 492, 8) + caja(1130, 526, 1262, 552, 8) + caja(1140, 588, 1272, 656, 8), 0, 1)
    al = np.maximum(al, pa * libre * G(ar, 1 * k) * esc(.75, 1.7, n1 + .55 * n2 + 1.4 * det) * .86); al = np.maximum(al, pa * (1 - G(ar, .7 * k)) * esc(26, 8, bo) * esc(-.2, 1, .45 * n1 + .5 * n2 + 1.3 * det) * .8)
    # el patio helado no acaba en un corte: su nieve se derrama por las losas
    he = caja(978, 678, 1331, 908, 1) * ((L > .5) & ((H > 180) & (H < 250) | (S < .12))); he = G(he.astype(np.float32), 2 * k) > .55; dh = DT(~he) / k; al = np.maximum(al, (1 - pa) * esc(1012, 1002, X) * esc(19, 1, dh + 5 * n1 + 2.5 * n2) * caja(930, 672, 1331, 912, 14) * .96)
    hu, lev = pisadas(h, w, k); hu *= parque; lev *= parque; al = np.maximum(al, np.clip(hu * 1.3 + lev * 1.2 + G(hu, 5 * k) * .8, 0, 1) * .93)
    # colmenas, tocón, hamaca y mesita (prados() de ciudadela.py): nieve a parches de borde nítido, con el color del objeto a la vista
    for x, y, u, v, g, q in ((92, 474, 23, 23, 0, 2), (88, 524, 23, 20, -.08, 9), (137, 505, 23, 20, .16, 9), (186, 527, 16, 16, 0, 2), (116, 1244, 50, 20, 1.02, 2), (176, 1277, 18, 18, 0, 2)):
        A_, B_ = X / .46875 - 300 - x, Y / .46875 - 300 - y; a_, b_ = (A_ * np.cos(g) + B_ * np.sin(g)) / u, (B_ * np.cos(g) - A_ * np.sin(g)) / v; r_ = (np.abs(a_) ** q + np.abs(b_) ** q) ** (1 / q); m_ = esc(1.06, .97, r_)
        al = al * (1 - m_) + m_ * esc(-.16, .16, .62 * n1 + .42 * n2 - .55 * (a_ + b_) + .5 * det - .12) * .96
    if os.environ.get('SILUETA'):   # lo de fuera de la muralla (extramuros.py … mascara): parches nítidos que dejan ver qué es cada cosa
        m_ = np.asarray(Image.open(os.environ['SILUETA']).convert('RGBA').getchannel('A').resize((w, h), 1), np.float32) / 255; m_ = esc(.3, .75, m_); tab = caja(80, 720, 141, 780, 0) + caja(410, 948, 545, 1000, 0) + caja(684, 948, 713, 1000, 0)   # en las tarimas, barridas, menos
        al = al * (1 - m_) + m_ * esc(-.1, .1, .5 * n2 + .55 * n1 + .5 * det - .42 - .35 * tab) * .97
    al = G(al, .8); sv = np.clip(.55 + (Lm - .235) * 2.6, .36, 1.0) * .6 + np.clip(.55 + (G(L, 4 * k) - .235) * 2.6, .36, .99) * .4; sp = np.clip(G(L, 2.2 * k) / .72 * .6 + G(L, 7 * k) / .7 * .4, .34, .98); pq = G(parque, 2); som = (sv * pq + sp * (1 - pq)) * (1 - .34 * hu) + .05 * lev
    alt = G(al, 2.4) * .8 + .35 * G(al, 7) + 1.5 * G(mont, 3.2 * k) * (1 + .25 * G(n2, 2)) + .9 * G(dn, 3) * al + .05 * G(n2, 1.5) * al - .55 * hu + .34 * lev; gy, gx = np.gradient(alt); rel = np.clip((gx + gy) * 2.0, -.17, .12)
    sombra = np.clip(np.roll(np.roll(G(al, 1.6), 4, 0), 4, 1) - al, 0, 1)   # el grosor de la nieve da sombra hacia abajo a la derecha
    a = a * (1 - .3 * sombra[..., None]); o = posa(a, al, som, rel); o = np.clip(o * np.array([.985, 1.0, 1.02], np.float32), 0, 1)
    funde_patio(o); f = Image.fromarray((o * 255).astype(np.uint8)); f.putalpha(alfa); posa_juegos(f, k); return f
def copas():   # las copas de la hoja de piezas (tres verdes y tres cerezos), nevadas
    p = Image.open(D + 'ciudadela-piezas.webp').convert('RGBA'); K = p.width / 1040; p = p.crop((0, 0, int(780 * K), int(520 * K))); a = np.asarray(p, np.float32) / 255; rgb, A = a[..., :3], a[..., 3]; h, w = A.shape
    L = rgb @ np.array([.3, .55, .15], np.float32); n = ruido(h, w, [(46, 1), (18, .8), (6, .5)]); n = (n - n.mean()) / n.std(); lb = G(L * A, 9) / (G(A, 9) + .02); det = (L - lb) / (lb + .08)
    al = A * esc(-.55, .55, .3 + .75 * n + 1.5 * det); al = G(al, .7); som = np.clip(L / (lb + .02) * .5 + .45, .3, 1.1) * np.clip(lb / np.percentile(lb[A > .9], 80), .5, 1.1); gy, gx = np.gradient(G(al, 1.6)); o = posa(rgb, al * .97, som, np.clip((gx + gy) * 1.6, -.2, .15))
    f = Image.fromarray((np.clip(o, 0, 1) * 255).astype(np.uint8)); f.putalpha(p.getchannel('A')); return f
def islotes():   # los dos islotes que flotan alrededor de la ciudadela: hierba y copas nevadas; tejados y rocas, espolvoreados
    p = Image.open(D + 'aire.webp').convert('RGBA'); k = p.width / 1040; a = np.asarray(p, np.float32) / 255; rgb, A = a[..., :3], a[..., 3]; h, w = A.shape; H, SS, V = hsv(rgb); L = rgb @ np.array([.3, .55, .15], np.float32)
    X = np.arange(w)[None, :] / k; Y = np.arange(h)[:, None] / k; zona = ((X > 395) & (Y < 372)).astype(np.float32); ver = G(((H > 65) & (H < 165) & (SS > .25)).astype(np.float32), 1.6); agua = G(((H > 178) & (H < 200) & (SS > .35)).astype(np.float32), 1.5)
    n = ruido(h, w, [(64, 1), (22, .8), (7, .5)]); n = (n - n.mean()) / n.std(); lb = G(L * A, 12) / (G(A, 12) + .02); det = (L - lb) / (lb + .08); suelo = esc(-.9, .3, .45 + .75 * n + .5 * det) * .97; duro = esc(-.2, .8, .05 + .7 * n + 1.3 * det) * .92
    al = G(A * zona * (ver * suelo + (1 - ver) * duro) * (1 - np.clip(G(agua, 3) * 3, 0, 1)), .8); lz = G(L, 5) / (G(A, 5) + .02); som = np.clip(.86 + (lz - np.percentile(lz[(ver > .8) & (zona > 0)], 60)) * 2.6, .46, 1.05); alt = G(al, 2) * .8 + .16 * G(n, 5) * al; gy, gx = np.gradient(alt); o = posa(rgb, al, som, np.clip((gx + gy) * 1.8, -.18, .13))
    f = Image.fromarray((np.clip(o, 0, 1) * 255).astype(np.uint8)); f.putalpha(p.getchannel('A')); return f.crop((int(395 * k), 0, int(1006 * k), int(400 * k)))
def dirigible():   # nieve posada en el lomo del dirigible: gruesa arriba, resbalada a los lados, retenida por los aros y barrida alrededor del emblema
    p = Image.open(D + 'aire.webp').convert('RGBA'); k = p.width / 1040; p = p.crop((0, 0, int(360 * k), int(780 * k))); a = np.asarray(p, np.float32) / 255; rgb, A = a[..., :3], a[..., 3]; h, w = A.shape
    X = np.arange(w)[None, :] / k - 180; Y = np.arange(h)[:, None] / k; an = 93 * np.clip(1 - np.abs((Y - 392) / 332) ** 2.6, 0, 1) ** .62 + .01; u = np.abs(X) / an   # 0 en el lomo, 1 en el costado
    n = ruido(h, w, [(70, 1), (26, .8), (9, .45)]); n = (n - n.mean()) / n.std(); n2 = ruido(h, w, [(12, 1), (5, .7)]); n2 = (n2 - n2.mean()) / n2.std()
    aro = sum(np.exp(-((Y - y) / 9) ** 2) * (Y < y + 3) for y in (138, 257, 389, 521, 633)); al = esc(.16, -.16, u - .43 - .15 * n - .07 * n2 - .2 * aro) * (u < 1) * esc(58, 78, Y) * esc(716, 690, Y)
    est = np.hypot(X, (Y - 370)); al *= esc(40, 52, est + 5 * n2); lomo = esc(7, 4.2, np.abs(X)) * esc(572, 580, Y); al = al * (1 - lomo) + lomo * esc(-.9, .1, n + .4)
    ale = (np.abs(X) > 40) * (Y > 600) * (u > 1); al = np.maximum(al, ale * esc(-.1, .5, .35 + n * .7 + .3 * n2)); mot = (np.abs(X) > 108) * (Y < 600); al = np.maximum(al, mot * esc(-6, 10, 455 - Y + 5 * n2) * .95)
    al = G(al * A, .7); alt = G(al, 3) * 1.4 + .10 * G(n, 3) * al; gy, gx = np.gradient(alt); som = np.clip(.97 - .34 * np.clip(X / an, -1, 1) - .06 * n, .45, 1.06); borde = np.clip(G(al, 4) - al, 0, 1); base = rgb * (1 - .5 * np.roll(borde, (2, 2), (0, 1))[..., None])
    o = posa(base, al, som, np.clip((gx + gy) * 2.6, -.4, .22)); f = Image.fromarray((np.clip(o, 0, 1) * 255).astype(np.uint8)); f.putalpha(p.getchannel('A')); return f
def arbol(png):   # el árbol de Navidad (arte/navidad.py): nieve solo en las ramas, sin tapar bolas, guirnaldas ni regalos
    p = Image.open(png).convert('RGBA'); w = p.height; a = np.asarray(p.crop((0, 0, w, w)), np.float32) / 255; rgb, A = a[..., :3], a[..., 3]; H, S, V = hsv(rgb); ver = G(((H > 75) & (H < 175) & (S > .2)).astype(np.float32), .8)
    L = rgb @ np.array([.3, .55, .15], np.float32); n = ruido(w, w, [(40, 1), (14, .8), (5, .5)]); n = (n - n.mean()) / n.std(); lb = G(L * A, 7) / (G(A, 7) + .02); det = (L - lb) / (lb + .08)
    al = G(A * ver * esc(.1, 1.0, .25 + .7 * n + 1.3 * det), .7); som = np.clip(.5 + L * 1.3, .4, 1.05); p.paste(Image.fromarray((np.dstack([np.clip(posa(rgb, al * .95, som, np.zeros_like(al)), 0, 1), A]) * 255).astype(np.uint8)), (0, 0)); return p
if __name__ == '__main__':
    import sys
    if sys.argv[1:] == ['dirigible']: dirigible().save(D + 'navidad-dirigible.webp', quality=86, method=6); sys.exit()
    if sys.argv[1:] == ['islotes']: islotes().save(D + 'navidad-islotes.webp', quality=86, method=6); sys.exit()
    if len(sys.argv) > 1 and sys.argv[1] != 'prueba': arbol(sys.argv[1]).save(D + 'navidad.webp', quality=88, method=6); sys.exit()   # python nevada.py navidad.png → ../img/arte/navidad.webp
    if sys.argv[1:] == ['prueba']: ciudadela().save(os.environ['SAL']); sys.exit()
    f = ciudadela(); f.save(D + 'ciudadela-nieve.webp', quality=80, method=5); f.resize((2240, 1610), 1).save(D + 'ciudadela-nieve-m.webp', quality=82, method=5); f.resize((560, 402), 1).save(D + 'ciudadela-nieve-s.webp', quality=78, method=5); copas().save(D + 'navidad-copas.webp', quality=86, method=5)
