"""El filo roto de cada época de la Agencia: fuera del mapa el suelo se parte en placas que se van separando, con su canto de tierra, y detrás flotan islotes arrancados de la propia época.
python bordes.py [épocas…]   lee img/arte/era_<época>.webp y escribe img/arte/borde-<época>.webp (repetirlo si cambia la foto)
Hoja: filas arriba, abajo, izquierda y derecha (estas dos, tumbadas) y una quinta con diez islotes. Dentro del juego lo coloca js/147-epocas.js."""
import sys, os
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import zoom, gaussian_filter as G
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'arte'); W, D, K, KF, C, N = 2200, 98, 1.5, 1.2, 210, 10   # lado, hondo del borde, px por unidad de la hoja y de la foto, celda y número de islotes
CANTO = {'oficina': ('#a8733f', '#7a4d2a', '#4a2c1c'), 'futuro': ('#5f7f9c', '#3a5270', '#1f2c46'), 'hielo': ('#a9cbe2', '#6f97ba', '#3d5c82'), 'destruccion': ('#7c5a4c', '#543a34', '#2e2022'), 'medieval': ('#8a6a48', '#63482f', '#3b2a20'), 'egipto': ('#c39458', '#94693c', '#5c3f28')}
hexa = lambda s: np.array([int(s[i:i+2], 16) for i in (1, 3, 5)], float)
def ruido(R, h, w, c): return zoom(R.normal(size=(h//c+5, w//c+5)), c, order=3)[c:c+h, c:c+w]
def toma(F, X, Y):   # la foto, en espejo por fuera
    X = np.where(X < 0, -X, np.where(X > W, 2*W-X, X)); Y = np.where(Y < 0, -Y, np.where(Y > W, 2*W-Y, Y)); n = F.shape[0]-1; x, y = np.clip(X*KF-.5, 0, n-.01), np.clip(Y*KF-.5, 0, n-.01); i, j = x.astype(int), y.astype(int); u, v = (x-i)[..., None], (y-j)[..., None]
    return (F[j, i]*(1-u)+F[j, i+1]*u)*(1-v)+(F[j+1, i]*(1-u)+F[j+1, i+1]*u)*v
def alza(col, m, tonos, alto, eje=0):   # placa con volumen: la cara de arriba, un filo de luz y el canto en tres tonos por debajo
    h, w = m.shape; o = np.zeros((h, w, 4)); o[..., :3] = hexa(tonos[2])*.5; ab = np.zeros_like(m)
    for n in range(alto, 0, -1): q = np.zeros_like(m); q[n:, n//3:] = m[:h-n, :w-n//3] if n//3 else m[:h-n]; c = hexa(tonos[0 if n <= alto*.38 else 1 if n <= alto*.75 else 2]); o[..., :3] = o[..., :3]*(1-q[..., None])+c*q[..., None]; ab = np.maximum(ab, q)
    s = G(m, 1.1); gy, gx = np.gradient(s); luz = np.clip(-(gx+gy)*-1.6, -1, 1)[..., None]; cara = np.clip(col*(1+.1*0)+np.where(luz > 0, luz*70, luz*60), 0, 255)
    o[..., :3] = o[..., :3]*(1-m[..., None])+cara*m[..., None]; o[..., 3] = 255*np.maximum(m, ab); return o
def hace(e):
    f = Image.open(f'{A}/era_{e}.webp').convert('RGB'); F = np.asarray(f).astype(float); R = np.random.default_rng(sum(map(ord, e))); T = CANTO.get(e, ('#9a6f48', '#6e4b30', '#432d22'))
    paso = 30; g = np.arange(-D-40, W+D+41, paso); S = np.array([(x+R.uniform(-13, 13), y+R.uniform(-13, 13)) for x in g for y in g if not (50 < x < W-50 and 50 < y < W-50)]); t = cKDTree(S); fuera = lambda X, Y: np.maximum(np.maximum(-X, X-W), np.maximum(-Y, Y-W))
    ds = fuera(S[:, 0], S[:, 1]); az = R.random(len(S)); hun = np.clip(ds/D, 0, 1); queda = (ds < 8) | (az > hun**1.15*1.12)
    tira = lambda X, Y: banda(F, X, Y, S, t, queda, hun, fuera, T, R)
    L, H = round((W+2*D)*K), round(D*K); a = (np.arange(L)+.5)/K-D; b = (np.arange(H)+.5)/K; hoja = np.zeros((4*H+C, L, 4), np.uint8); X, Y = np.meshgrid(a, b-D); hoja[:H] = tira(X, Y); X, Y = np.meshgrid(a, W+b); hoja[H:2*H] = tira(X, Y)
    X, Y = np.meshgrid(b-D, a); hoja[2*H:3*H] = tira(X, Y).transpose(1, 0, 2); X, Y = np.meshgrid(W+b, a); hoja[3*H:4*H] = tira(X, Y).transpose(1, 0, 2)
    for n in range(N):   # islotes
        r = [62, 50, 44, 38, 34, 30, 27, 24, 21, 18][n]; q = (np.arange(C)-C/2+.5)/K; X, Y = np.meshgrid(q, q); Y = Y+5; an = np.arctan2(Y, X); m = 7+n % 4; fa = R.uniform(0, 6.28, 3); k = 1+.1*np.sin(an*2+fa[0])+.08*np.sin(an*3+fa[1]); pi = np.abs(((an*m/6.283+fa[2]) % 1)-.5); k *= .9+.16*pi*2*.6
        d = np.hypot(X, Y)-r*k*.92+ruido(R, C, C, 14)*1.6; x, y = R.uniform(120, W-120, 2)
        for _ in range(40):   # nada de trozos de agua
            c = toma(F, X+x, Y+y)[C//4:-C//4, C//4:-C//4].mean((0, 1))
            if e in ('hielo', 'futuro') or c[2] < c[0]+12: break
            x, y = R.uniform(120, W-120, 2)
        hoja[4*H:, n*C:(n+1)*C] = np.clip(alza(toma(F, X+x, Y+y), np.clip(.5-d*K*.9, 0, 1), T, int(10+r*.22)), 0, 255)
    s = f'{A}/borde-{e}.webp'; Image.fromarray(hoja).save(s, quality=82, method=5); print(e, hoja.shape, os.path.getsize(s)//1024, 'KB', flush=True)
def banda(F, X, Y, S, t, queda, hun, fuera, T, R):
    h, w = X.shape; d0, i0 = t.query(np.stack([X, Y], -1).reshape(-1, 2), k=2); p, q = i0[:, 0], i0[:, 1]; e = ((d0[:, 1]**2-d0[:, 0]**2)/(2*np.linalg.norm(S[p]-S[q], axis=1)+1e-6)).reshape(h, w); p = p.reshape(h, w); q = q.reshape(h, w); u = np.clip(fuera(X, Y)/D, 0, 1)
    e = e+np.sin(X*.31+Y*.17)*.9+np.sin(Y*.43-X*.21)*.7; hueco = np.where(queda[q] & (hun[p] < .12) & (hun[q] < .12), -9, 1+u*7.5); m = np.where(queda[p], np.clip((e-hueco)*K*.8+.5, 0, 1), 0); m = np.where(hun[p] <= 0, np.where(queda[q] & (hun[q] < .12), 1, m), m)
    return np.clip(alza(toma(F, X, Y)*(1-.2*hun[p])[..., None], m, T, 13), 0, 255)
if __name__ == '__main__': [hace(e) for e in sys.argv[1:] or 'oficina prehistoria egipto vikinga medieval oeste futuro hielo destruccion'.split()]
