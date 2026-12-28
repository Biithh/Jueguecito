"""Pasa las fotos al juego: python empaquetar.py mapa foto.png [calidad]  →  img/arte/mapa.webp (entera), -m (móvil), -s (carga y miniatura) y js/145-mapas-datos.js con las colisiones y luces."""
import sys, json, os, glob
from concurrent.futures import ThreadPoolExecutor
A = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(A, '..', 'img', 'arte')
def foto(name, png, q=84, techo=0):   # techo: comprime los blancos (p. ej. 0.88) para que las luces del juego no los quemen
    from PIL import Image; Image.MAX_IMAGE_PIXELS = None; im = Image.open(png); im = im if im.mode == 'RGBA' and im.getextrema()[3][0] < 255 else im.convert('RGB')
    if techo:   # se baja el píxel entero según su canal más alto: canal a canal, la arena y la piedra clara se volvían verdosas
        import numpy as np; px = np.asarray(im); m = np.arange(256)/255; k = np.where(m < .66, 1, (.66+(m-.66)/.34*(techo-.66))/np.maximum(m, .01)).astype(np.float32)[px[..., :3].max(-1)]; r = px.copy()
        for c in range(3): r[..., c] = np.clip(px[..., c]*k+.5, 0, 255).astype(np.uint8)
        im = Image.fromarray(r, im.mode)
    def go(a): s, w, c = a; (im if w >= im.width else im.resize((w, round(im.height*w/im.width)), Image.LANCZOS)).save(os.path.join(OUT, name+s+'.webp'), 'WEBP', quality=c, method=5)
    with ThreadPoolExecutor(3) as e: list(e.map(go, [('', 99999, q), ('-m', 2048, 82), ('-s', 480, 72)]))
RINCON = {'jurasico': [[1316, 1130, 22]]}   # esquinas entre un muro y un poste donde se quedaban clavados los enemigos: se redondean
AFINA = {'ooo': [(490, 2970, 500, 2984, 0)], 'estrella': [(2150, 2900, 2260, 3200, 10)], 'cristal': [(172, 1332, 186, 1346, 6)], 'hogwarts': [(1180, 1270, 1200, 1420, 44), (2000, 1270, 2020, 1420, 44)]}   # [caja, radio máximo]: choques más gordos que su dibujo en un paso obligado (0 = se pisa: la punta de la cola del esqueleto). En el Colegio, los bancos de las dos mesas de fuera; en Cristal, una piedra en la boca del puente
def rincon(D, n): 
    for x0, y0, x1, y1, r in AFINA.get(n, []): D['sol'] = [[x, y, min(q, r)] if x0 < x < x1 and y0 < y < y1 else [x, y, q] for x, y, q in D['sol']]; D['sol'] = [s for s in D['sol'] if s[2] > 0]
    D['sol'] = D['sol']+[q for q in RINCON.get(n, []) if q not in D['sol']]; return D
def tapar(D, W=0, c=8, R=17, nom='', vez=0):   # huecos cerrados a los que no se llega andando: se rellenan para que no aparezca nada dentro
    W = W or D.get('W', 3200); F = []; [F.append(f) for f in D.get('fuego', []) if all(abs(f[0]-g[0])+abs(f[1]-g[1]) > 6 for g in F)]; D['fuego'] = F   # un fuego por brasero
    if D.get('abierto'): return D   # mapas cuyo exterior no es suelo (el tren)
    import numpy as np; from scipy.ndimage import label
    n = W//c; Y, X = np.mgrid[0:n, 0:n]*c+c/2; lib = np.ones((n, n), bool)
    for x, y, r in D['sol']+D['agua']: q = r+R; i0, i1, j0, j1 = [int(max(0, min(n, v))) for v in ((y-q)//c, (y+q)//c+1, (x-q)//c, (x+q)//c+1)]; lib[i0:i1, j0:j1] &= np.hypot(X[i0:i1, j0:j1]-x, Y[i0:i1, j0:j1]-y) > q
    for x, y, w, h in D['wall']: lib &= ~((X > x-R) & (X < x+w+R) & (Y > y-R) & (Y < y+h+R))
    L, k = label(lib); t = np.bincount(L.ravel()); t[0] = 0; C = L[Y.shape[0]//2-40:Y.shape[0]//2+40, X.shape[1]//2-40:X.shape[1]//2+40]; u = np.bincount(C[C > 0].ravel(), minlength=len(t)); ok = u.argmax() if u.max() else t.argmax(); m = (L > 0) & (L != ok); D['tapa'] = []   # la zona buena es la del centro, donde se empieza: en el Coliseo la mayor es el campo de fuera
    from scipy.ndimage import binary_dilation as dil
    for i in np.unique(L[m]):   # un claro grande no se tapa por culpa de un estorbo pequeño: se afina el que menos cuesta y queda paso
        if t[i] < 120 or vez > 5: continue
        fuera, dentro = [dil(L == q, iterations=int((2*R+30)/c)) for q in (ok, i)]; can = [s for s in D['sol'] if s[2] <= 34 and (lambda b, a: 0 <= a < n and 0 <= b < n and fuera[b, a] and dentro[b, a])(int(s[1]//c), int(s[0]//c))]
        for s in sorted(can, key=lambda s: s[2]):
            r0 = s[2]; s[2] = 2; l2 = np.ones((n, n), bool); x0, y0 = s[0], s[1]; W2 = 150; i0, i1, j0, j1 = [int(max(0, min(n, v))) for v in ((y0-W2)//c, (y0+W2)//c+1, (x0-W2)//c, (x0+W2)//c+1)]; sub = np.ones((i1-i0, j1-j0), bool); xs, ys = X[i0:i1, j0:j1], Y[i0:i1, j0:j1]
            for x, y, r in D['sol']+D['agua']:
                if abs(x-x0) < W2+r+R and abs(y-y0) < W2+r+R: sub &= np.hypot(xs-x, ys-y) > r+R
            for x, y, w, h in D['wall']: sub &= ~((xs > x-R) & (xs < x+w+R) & (ys > y-R) & (ys < y+h+R))
            l3, _ = label(sub); A_ = set(np.unique(l3[(L[i0:i1, j0:j1] == ok) & sub])); B_ = set(np.unique(l3[(L[i0:i1, j0:j1] == i) & sub]))
            if (A_ & B_)-{0}: print('  paso abierto en', nom, x0, y0, 'r', r0); return tapar(D, W, c, R, nom, vez+1)
            s[2] = r0
    from scipy.ndimage import distance_transform_edt as edt; hol = edt(L != ok)*c   # distancia a la zona buena: cada relleno es lo más grande que cabe sin invadirla
    while m.any(): q = np.where(m, hol, 0); i, j = np.unravel_index(q.argmax(), q.shape); r = int(max(12, min(400, q[i, j]-R-c))); x, y = int(X[i, j]), int(Y[i, j]); D['tapa'].append([x, y, r]); m &= np.hypot(X-x, Y-y) > r+R-3
    D['agua'] = D['agua']+D.pop('tapa'); return D
MUROS = {'claro': [[0, 0, 1810, 4800], [2990, 0, 1810, 4800], [0, 0, 4800, 1810], [0, 2990, 4800, 1810]]}   # setos del borde del Claro: los levanta el juego (149-muros.js), aquí solo cuentan para medir los pasos
CHICO, GRANDE = 16, 26   # radios del jugador más pequeño y del más grande al andar
def hueco(D, W, c, tope=60):   # distancia libre desde cada casilla hasta lo que choca
    import numpy as np; n = W//c; Y, X = np.mgrid[0:n, 0:n]*c+c/2; H = np.minimum(np.minimum(X, Y), np.minimum(W-X, W-Y)); H = np.minimum(H, tope)
    def cerca(x0, y0, x1, y1): return tuple(int(max(0, min(n, v))) for v in ((y0-tope)//c, (y1+tope)//c+1, (x0-tope)//c, (x1+tope)//c+1))
    for x, y, r in D['sol']+D['agua']: i0, i1, j0, j1 = cerca(x-r, y-r, x+r, y+r); H[i0:i1, j0:j1] = np.minimum(H[i0:i1, j0:j1], np.hypot(X[i0:i1, j0:j1]-x, Y[i0:i1, j0:j1]-y)-r)
    for x, y, w, h in D['wall']: i0, i1, j0, j1 = cerca(x, y, x+w, y+h); a, b = X[i0:i1, j0:j1], Y[i0:i1, j0:j1]; H[i0:i1, j0:j1] = np.minimum(H[i0:i1, j0:j1], np.hypot(a-np.clip(a, x, x+w), b-np.clip(b, y, y+h)))
    return H
def ensancha(D, nom='', W=0, c=4, R=GRANDE+2, area=2600, lima=13):   # donde el pequeño pasa y el grande no, se lima el choque de lo que estorba (nunca más de `lima`); el dibujo no cambia. Con R y area mayores: ensancha la mejor entrada de una zona grande que solo las tenía justas
    import numpy as np, heapq; from scipy.ndimage import label
    W = W or D.get('W', 4800 if nom == 'claro' else 3200)
    if D.get('abierto') and nom != 'claro': return D
    lim = {}; dejo = []; n = W//c; muros = D['wall']; D['wall'] = muros+MUROS.get(nom, [])
    for vez in range(60):
        H = hueco(D, W, c); L, k = label(H >= R); t = np.bincount(L.ravel()); t[0] = 0; ok = t.argmax(); G, _ = label(H >= CHICO); g = np.bincount(G[L == ok]).argmax()
        can = [i for i in np.argsort(-t) if i != ok and t[i]*c*c >= area and not any(L[y, x] == i for y, x in dejo)]; can = [i for i in can if G[L == i][0] == g]
        if not can: break
        z = can[0]; ys, xs = np.nonzero(L == z); d = np.full((n, n), 1e9); ant = {}; q = []   # camino que menos hay que limar desde la bolsa hasta la zona buena
        for y, x in zip(ys, xs): d[y, x] = 0
        borde = (L == z); borde &= ~(np.roll(borde, 1, 0) & np.roll(borde, -1, 0) & np.roll(borde, 1, 1) & np.roll(borde, -1, 1)); q = [(0, int(y), int(x)) for y, x in zip(*np.nonzero(borde))]; heapq.heapify(q); fin = None
        while q:
            v, y, x = heapq.heappop(q)
            if v > d[y, x]: continue
            if L[y, x] == ok: fin = (y, x); break
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):   # sin diagonales, como cuenta `label`
                i, j = y+a, x+b
                if 0 <= i < n and 0 <= j < n and H[i, j] >= CHICO: e = v+1+max(0, R-H[i, j])**2; d[i, j] > e+1e-6 and (d.__setitem__((i, j), e), ant.__setitem__((i, j), (y, x)), heapq.heappush(q, (e, i, j)))
        if not fin: dejo.append((int(ys[0]), int(xs[0]))); continue
        cam = [fin]
        while cam[-1] in ant and L[cam[-1]] != z: cam.append(ant[cam[-1]])
        ant0 = len(lim); hizo = 0
        for y, x in cam:
            if H[y, x] >= R: continue
            px, py = x*c+c/2, y*c+c/2
            for K in ('sol', 'agua'):
                for s in D[K]:
                    m = np.hypot(px-s[0], py-s[1])-R-1
                    tope = max(2, lim.get((K, s[0], s[1]), s[2])-lima)
                    if s[2] > max(tope, m): lim.setdefault((K, s[0], s[1]), s[2]); s[2] = max(tope, int(m)); hizo = 1
        if not hizo: dejo.append((int(ys[0]), int(xs[0])))   # lo que estorba es un muro recto: se mira a mano
    D['wall'] = muros
    for y, x in dejo: print('  sin arreglar en', nom, x*c, y*c, 'para', R)
    if lim: print('  ', nom, 'para', R, len(lim), 'choques limados; el que más,', round(max(v-next(s[2] for s in D[K] if (s[0], s[1]) == (x, y)) for (K, x, y), v in lim.items()), 1))
    return D
def uno(k): return k, ensancha(ensancha(tapar(rincon(json.load(open(os.path.join(A, 'datos', k+'.json'))), k), nom=k), k), k, R=38, area=36000, lima=9)
def datos():
    from concurrent.futures import ProcessPoolExecutor; N = [k for k in (os.path.basename(f)[:-5] for f in sorted(glob.glob(os.path.join(A, 'datos', '*.json')))) if os.path.exists(os.path.join(OUT, k+'.webp'))]   # solo los mapas que ya tienen foto
    with ProcessPoolExecutor(4) as e: D = dict(e.map(uno, N))
    open(os.path.join(A, '..', 'js', '145-mapas-datos.js'), 'w').write("'use strict';\n// Generado por arte/empaquetar.py: qué choca (sol, wall), qué corta el paso pero deja pasar los disparos (agua), copas, luces y fuegos de cada mapa-foto.\nconst FT_DATA = {\n"+',\n'.join('  '+k+': '+json.dumps(v, separators=(',', ':'), ensure_ascii=False) for k, v in D.items())+'\n};\n')
if __name__ == '__main__':
    if len(sys.argv) > 2: foto(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 84, float(sys.argv[4]) if len(sys.argv) > 4 else 0)
    datos()
