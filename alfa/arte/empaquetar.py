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
def rincon(D, n): D['sol'] = D['sol']+[q for q in RINCON.get(n, []) if q not in D['sol']]; return D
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
def datos():
    D = {os.path.basename(f)[:-5]: tapar(rincon(json.load(open(f)), os.path.basename(f)[:-5]), nom=os.path.basename(f)[:-5]) for f in sorted(glob.glob(os.path.join(A, 'datos', '*.json'))) if os.path.exists(os.path.join(OUT, os.path.basename(f)[:-5]+'.webp'))}   # solo los mapas que ya tienen foto
    open(os.path.join(A, '..', 'js', '145-mapas-datos.js'), 'w').write("'use strict';\n// Generado por arte/empaquetar.py: qué choca (sol, wall), qué corta el paso pero deja pasar los disparos (agua), copas, luces y fuegos de cada mapa-foto.\nconst FT_DATA = {\n"+',\n'.join('  '+k+': '+json.dumps(v, separators=(',', ':'), ensure_ascii=False) for k, v in D.items())+'\n};\n')
if __name__ == '__main__':
    if len(sys.argv) > 2: foto(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 84, float(sys.argv[4]) if len(sys.argv) > 4 else 0)
    datos()
