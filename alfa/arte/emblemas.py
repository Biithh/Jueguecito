# Emblemas de las técnicas: silueta -> pieza de metal esmaltado con canto redondo, brillo, contorno y sombra.
# node emblemas.js carpeta && python emblemas.py carpeta  ->  img/arte/fx-emblemas.webp (celdas de 96, 20 por fila) y js/157-emblemas.js
# Siluetas: game-icons.net (Lorc, Delapouite y colaboradores), licencia CC BY 3.0; las que empiezan por @ son propias.
import sys, json, glob, os, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gau, shift
AQUI = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(AQUI+'/datos-emblemas.json')); K = sorted(D['formas']); S, C, N, F = 384, 20, 96, 60
H = [np.asarray(Image.open(f).convert('L'), np.float32)/255 for f in sorted(glob.glob(sys.argv[1]+'/hoja*.png'))]
def relieve(m):
    b = m > .5; W = 10.; d = np.minimum(edt(b)/W, 1); h = np.sqrt(np.maximum(1-(1-d)**2, 0))*W*.75+gau(m, 24)*13; h = gau(h, 1.3)
    gy, gx = np.gradient(h); n = np.stack([-gx, -gy, np.full_like(h, .85)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    L = np.array([-.5, -.62, .6]); L /= np.linalg.norm(L); V = L+[0, 0, 1]; V /= np.linalg.norm(V); y = np.linspace(0, 1, S)[:, None]
    dif = np.clip(n@L, 0, 1); esp = np.clip(n@V, 0, 1)**38; hueco = np.clip(h-gau(h, 9), -6, 6)/6
    c = np.clip((.46+.62*dif+.05*hueco)*(1.06-.12*y)+.3*esp, 0, 1)*m
    fuera = edt(~b); borde = np.clip((15-fuera)/3+.5, 0, 1); som = gau(shift(np.clip((13-fuera)/3, 0, 1), (13, 5), order=1), 8)*.6
    a = borde+som*(1-borde); rgb = np.where(borde > 0, c, 0)
    return np.dstack([rgb*a, a])
O = Image.new('RGBA', (C*N, -(-len(K)//C)*N))
for i, k in enumerate(K):
    M = H[i//F]; j = i % F; x, y = j % 10*S, j//10*S; r = relieve(M[y:y+S, x:x+S]); r = r.reshape(N, S//N, N, S//N, 2).mean((1, 3)); a = r[..., 1:]
    g = np.clip(r[..., :1]/np.maximum(a, 1e-4), 0, 1); O.paste(Image.fromarray((np.dstack([g, g, g, a])*255+.5).astype(np.uint8), 'RGBA'), (i % C*N, i//C*N))
O.save(AQUI+'/../img/arte/fx-emblemas.webp', quality=70, method=6, alpha_quality=75)
I = {k: i for i, k in enumerate(K)}; T = ' '.join(id+':'+','.join(str(I[n]) if n else '' for n in r) for id, r in D['mapa'].items())
open(AQUI+'/../js/157-emblemas.js', 'w').write("""// Emblemas de las técnicas (hoja fx-emblemas, 20 por fila). Lo escribe arte/emblemas.py: cambiar arte/datos-emblemas.json, no este archivo.
// Siluetas de game-icons.net (Lorc, Delapouite y colaboradores), licencia CC BY 3.0.
const EMB = {}; for (const q of ('"""+T+"""').split(' ')) { const [id, v] = q.split(':'); EMB[id] = v.split(',').map(n => n === '' ? -1 : +n); }   // id de personaje o de variante -> [habilidad, C, ulti]
""")
print(len(K), O.size)
