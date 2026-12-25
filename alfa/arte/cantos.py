"""Cascotes que saltan en las habilidades: ocho pedazos de roca angulosos, con la costra oscura por fuera, la fractura fresca más clara y tierra pegada (img/arte/fx-cantos.webp). Diseño propio.
python cantos.py salida.png piezas"""
from mapa import *
import bmesh
mundo(784, lambda X, Y: np.zeros(np.shape(X))); M.sol = dict(sun=5.2, elev=34, az=-128, warm=(1, .9, .74), sky=(.5, .62, .86), skyk=.42, soft=2)
def roca(sd, r, cortes, estira):
    seed(sd); R = np.random.default_rng(sd); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=5, radius=1); V = np.array([v.co[:] for v in bm.verts]); F = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free()
    cual = np.full(len(V), -1); N = []
    for i in range(cortes):   # cada corte es una cara plana de la roca; se guarda cuál para darle su color
        while True:
            d = R.normal(size=3); d /= np.linalg.norm(d)
            if all(d @ n < .8 for n in N): break
        N.append(d); h = R.uniform(.5, .8); p = V @ d; m = p > h; V[m] -= np.outer(p[m]-h, d); cual[m] = i
    V *= np.array([estira, 1/estira, .95])*r; V += (np.sin(V[:, [1, 2, 0]]*.55+sd)*np.sin(V[:, [2, 0, 1]]*.34+sd*2))*r*.022
    fresca = {int(np.argmax([n @ np.array([-.5, .45, .75]) for n in N])), int(np.argmax([n @ np.array([.75, .35, .4]) for n in N]))}; q = cual[F]; fr = np.all(np.isin(q, list(fresca)), 1); ti = np.all(q == int(np.argmin([n @ np.array([-.3, .7, .5]) for n in N])), 1)
    return V, F, fr, ti
def m_costra(): return mat('costra', .95, noise=.42, nscale=9, bump=1.1, bscale=7, ao=.85)
def m_fresca(): return mat('fresca', .8, noise=.22, nscale=5, bump=.8, bscale=11, ao=.8)
def piezas(out):
    for i, (r, c, e) in enumerate([(33, 13, 1.12), (32, 11, 1.0), (31, 15, 1.2), (30, 9, 1.28), (34, 12, .94), (30, 14, 1.34), (33, 10, 1.08), (29, 12, 1.16)]):
        V, F, fr, ti = roca(300+i*7, r, c, e); x = 49+i*98
        co, fc = [('#5b4c40', '#b09a80'), ('#4e4844', '#9c9288'), ('#64503c', '#bba27c'), ('#544a42', '#a8968a')][i % 4]
        for m, mt, col in ((~fr & ~ti, m_costra(), co), (fr, m_fresca(), fc), (ti, soil(), '#3e2a1c')):
            if m.any(): B(mt).add(tr((V, F[m].tolist()), x, 49, 40), col)
    shoot(out, 0, 0, 784, 98, 1.5, 48, alpha=True, expo=.12); from PIL import Image
    A = Image.open(out).convert('RGBA'); H = Image.new('RGBA', (8*96, 96))   # cada piedra, centrada y llenando su celda de 96 px
    for i in range(8): c = A.crop((i*147, 0, i*147+147, 147)); c = c.crop(c.getchannel('A').point(lambda v: 255*(v > 40)).getbbox()); k = 90/max(c.size); c = c.resize((round(c.width*k), round(c.height*k)), 1); H.paste(c, (i*96+48-c.width//2, 48-c.height//2))
    H.save(out)
if __name__ == '__main__': correr('cantos', [], {'piezas': piezas})
