# Texturas del portal entre mapas (js/umbral.js): cuatro celdas de 512 en blanco con transparencia, que el juego tiñe del color del destino.
#   0 y 1  corrientes de energía que giran alrededor del hueco (radio del hueco = 0,5 de la celda), cada una hacia un lado
#   2      suelo rajado: las grietas nacen en el centro y se afinan hacia fuera
#   3      mancha: por dónde se cuela el suelo del otro mundo
# Uso: python3 beta/arte/portal.py   → beta/img/arte/portal.webp
import os, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
from scipy.spatial import cKDTree
S = 512; y, x = np.mgrid[0:S, 0:S]; X = (x + .5) / S * 2 - 1; Y = (y + .5) / S * 2 - 1; D = np.hypot(X, Y); A = np.arctan2(Y, X) / (2 * np.pi)
es = lambda a, b, v: (lambda u: u * u * (3 - 2 * u))(np.clip((v - a) / (b - a), 0, 1))
def ruido(u, v, nu, nv, s):   # ruido que cierra al dar la vuelta (u periódico)
    g = np.random.default_rng(s).random((nv, nu)); return map_coordinates(g, [np.mod(v * nv, nv), np.mod(u * nu, nu)], order=3, mode='grid-wrap')
def fbm(u, v, nu, nv, s, o=3): return sum(ruido(u, v, nu * 2 ** i, nv * 2 ** i, s + i) * .5 ** i for i in range(o)) / sum(.5 ** i for i in range(o))
def corriente(tw, s, nu, nv, fino):
    L = np.log(np.maximum(D, .05)); w = fbm(A, L * .5, 4, 5, s + 50) - .5; u = A + tw * L + w * .09; v = L * .55 + w * .22
    r = 1 - np.abs(2 * fbm(u, v, nu, nv, s) - 1); r2 = 1 - np.abs(2 * fbm(u + .3, v, nu * 2, nv * 2, s + 9) - 1)
    f = np.clip((r - .72) / .28, 0, 1) ** fino + .45 * np.clip((r2 - .8) / .2, 0, 1) ** 1.6
    largo = .60 + .38 * es(.32, .68, ruido(A + tw * L, D * 0 + .5, 11, 3, s + 20))   # unas lenguas llegan más lejos que otras
    env = es(.40, .49, D) * (1 - es(.50, 1, (D - .46) / np.maximum(largo - .46, .02) * .5 + .5)); borde = np.exp(-((D - .5) / .028) ** 2) * .8 * (.6 + .6 * r)
    return np.clip(f * env * 1.15 + borde + .16 * env, 0, 1)
def grietas(s):
    R = np.random.default_rng(s); P = []
    for a, b, n in [(.05, .3, 7), (.3, .52, 12), (.52, .78, 17), (.78, 1.12, 24)]:
        t = (np.arange(n) + R.random(n) * .8) / n * 2 * np.pi; r = a + (b - a) * R.random(n); P += list(zip(np.cos(t) * r, np.sin(t) * r))
    n1 = fbm(A, D, 9, 6, s + 3) - .5; n2 = fbm(A + .4, D, 9, 6, s + 5) - .5; q = np.stack([X + n1 * .05, Y + n2 * .05], -1).reshape(-1, 2); d, i = cKDTree(P).query(q, k=2); P = np.array(P)
    e = ((d[:, 1] ** 2 - d[:, 0] ** 2) / (2 * np.linalg.norm(P[i[:, 0]] - P[i[:, 1]], axis=1) + 1e-6)).reshape(S, S)
    par = np.sort(i, 1); viva = np.random.default_rng(s + 1).random((len(P), len(P)))[par[:, 0], par[:, 1]].reshape(S, S)   # fuera, muchas juntas no llegan a romperse
    an = .017 * np.clip(1.02 - D, 0, 1) ** .8 * (viva > np.clip(D * 1.25 - .42, 0, .8)); l = np.clip((an - e) / .006 + .3, 0, 1) * (an > .001)
    return np.clip(l + .55 * gaussian_filter(l, 5) + .5 * gaussian_filter(l, 14), 0, 1) * (1 - es(.86, 1, D))
def mancha(s):
    n = fbm(A, D * .8, 7, 4, s, 4); lim = np.clip(.60 + (n - .5) * 1.1, .4, .95); return (1 - es(-.09, .05, D - lim)) * (1 - es(.86, .99, D))
C = [corriente(.42, 3, 9, 7, 1.5), corriente(-.3, 31, 13, 9, 1.8), grietas(12), mancha(77)]
O = np.zeros((S, S * 4, 4), np.uint8); O[..., :3] = 255
for i, c in enumerate(C): O[:, i * S:(i + 1) * S, 3] = np.clip(c * 255, 0, 255)
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../img/arte/portal.webp'); Image.fromarray(O).save(f, quality=86, alpha_quality=92, method=6); print(os.path.getsize(f) // 1024, 'KB')
