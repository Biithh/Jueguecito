"""Postes de las guirnaldas de Navidad: un bastón de caramelo clavado en su pedestal con nieve y lazo; de su gancho cuelga el cable (js/161-navidad.js).
python bastones.py salida.png [muestras] → img/arte/navidad-poste.webp (160×160 de mundo ×2, con el pie en el centro)"""
import bichos; bichos.U = 1
from bichos import *
def gira(P, r, n=26, paso=17.0, c=('#d42a35', '#fff8f2')):   # tubo con raya en espiral, como el caramelo de verdad
    P = np.array(P, float); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; V, C, F = [], [], []; u = np.cross(d[0], [0, 1, 0.3]); a_, b_ = lin(c[0]), lin(c[1])
    for i in range(len(P)):
        u = u-d[i]*np.dot(u, d[i]); u /= np.linalg.norm(u); w = np.cross(d[i], u); k = r*(1 if 2 < i < len(P)-3 else .93)
        for j in range(n): t = j*TAU/n; V.append(P[i]+(u*math.cos(t)+w*math.sin(t))*k); s = (L[i]/paso+j/n) % 1; C.append(a_ if s < .4 else (a_*.9 if .52 < s < .6 else b_))
    for i in range(len(P)-1): F += [[i*n+j, (i+1)*n+j, (i+1)*n+(j+1) % n, i*n+(j+1) % n] for j in range(n)]
    B(gloss(), True).add((np.array(V), F), np.array(C)); [B(gloss(), True).add(tr(ball(r*.94, 16), *P[i]), '#d42a35') for i in (0, -1)]
def poste():
    seed(24); B(stone(), True).add(lathe([(17, 0), (17, 5), (14, 7), (13, 13), (.3, 13)], 8), '#b9a98c'); B(stone(), True).add(tr(lathe([(20, 0), (20, 3), (.3, 3)], 8), 0, 0, 0), '#9a8b72')
    ni = mat('nieve', .9, noise=.1, nscale=3, bump=.3, bscale=12, ao=.5); q = ball(1, 22); [B(ni, True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z, rot=r), '#f4f8ff') for x, y, z, a, b, c, r in ((-5, 6, 12, 9, 6, 3.4, .4), (7, 3, 12.4, 6, 7, 3, .2), (-15, -8, 1, 9, 6, 4, .9), (14, 11, 1, 8, 5, 3.6, 2.4), (-2, 17, 1, 11, 5, 3.4, .1))]
    A = [(0, 0, 8), (1, -9, 26), (2, -18, 44), (3, -27, 60)]; H = [(3+11-11*math.cos(t), -27-15*math.sin(t), 60+7*math.sin(t)) for t in np.linspace(.15, 3.5, 14)]; gira(cur(A+H, 5), 4.7)
    lazo = cloth(); [B(lazo, True).add(tr((q[0]*np.array([8.6, 5, 3]), q[1]), 1+s*7.6, -9, 30, rot=s*.35), '#1f8a4a') for s in (-1, 1)]; [B(lazo).add(tr(cbox(4.6, 14, 1.6, .5), 1+s*4.4, -1, 27, rot=-s*.32), '#19733d') for s in (-1, 1)]; B(gold(), True).add(tr(ball(3.6, 14), 1, -9.4, 32), '#ffcf4a')
if __name__ == '__main__': start(sun=3.5, elev=50, az=-128, warm=(1, .93, .82), sky=(.55, .64, .9), skyk=.6, soft=4); poste(); shoot(sys.argv[1], -40, -60, 40, 20, 4, int((sys.argv[2:] or [64])[0]), alpha=True, expo=.02, look='Medium High Contrast')
