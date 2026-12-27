# Trampa de túnel del Topo: pozo hondo de tierra con bocas de galería, raíces cortadas y un corro de terrones. ESC=1.8 MU=48 python -B madriguera.py salida.png piezas → fx-madriguera.webp (una celda de 300 unidades; el borde del pozo queda a 84 del centro)
from mapa import *
TIE = ['#7a4e2c', '#5f3b20', '#93613a', '#6d4527', '#a37146']
GAL = [(-2.2, 50, 19), (.35, 54, 17), (2.0, 49, 21)]   # ángulo, distancia y tamaño de cada galería
def pozo_():
    lob = lambda a: 1+.055*np.sin(a*3+.8)+.045*np.sin(a*5+2)+.03*np.sin(a*9+1); nu, nv = 300, 110
    A, R = np.meshgrid(np.linspace(0, TAU, nu+1), np.linspace(0, 1, nv+1)*114, indexing='ij'); R = R*(1+(.17*gnoise(np.cos(A)*2.6, np.sin(A)*2.6, 1, 17, 3)+.02*np.sin(A*23+2*np.sin(A*5)))*np.clip((R-84)/28, 0, 1)); X, Y = np.cos(A)*R, np.sin(A)*R; r = R/lob(A)
    muro = np.clip((r-68)/17, 0, 1); muro = muro*muro*(3-2*muro); Z = -66*(1-muro)+14*np.exp(-((r-92)/8)**2)-16*np.clip((r-100)/12, 0, 1)
    Z += gnoise(X, Y, .07, 8, 3)*6*np.clip(r/30, .4, 1)+gnoise(X, Y, .22, 9, 2)*2.4; Z -= 7*(np.sin(r*.62+3*gnoise(X, Y, .03, 3, 2)) > .35)*muro*(1-muro)*4*.35   # estratos de la pared
    os_ = np.zeros_like(X)
    for a, d, w in GAL:
        gx, gy = math.cos(a)*d, math.sin(a)*d; q = np.hypot((X-gx)*math.cos(a)+(Y-gy)*math.sin(a), ((Y-gy)*math.cos(a)-(X-gx)*math.sin(a))*.82)/w; h = np.clip(1.25-q, 0, 1); h = h*h*(3-2*h); Z -= 46*h; os_ = np.maximum(os_, h); Z += 9*np.exp(-((q-1.2)/.2)**2)*(r < 64)
    k = np.clip((Z+70)/84, 0, 1)[..., None]; n = np.clip(gnoise(X, Y, .1, 21, 3)*.5+.5, 0, 1)[..., None]
    C = (lin('#5a3720')*(1-k)+lin('#a06c40')*k)*(.7+.55*n)*(1-.85*os_[..., None]); I = np.arange((nu+1)*(nv+1)).reshape(nu+1, nv+1); F = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); V = np.stack([X, Y, Z], -1).reshape(-1, 3)
    q = np.cross(V[F[9000][1]]-V[F[9000][0]], V[F[9000][2]]-V[F[9000][0]]); F = F if q[2] > 0 else F[:, ::-1]; B(soil(), True).add((V, F), C.reshape(-1, 3))
    for i in range(400):   # terrones: corona, talud y sueltos alrededor
        a = RNG.uniform(0, TAU); u = RNG.random(); L = float(lob(a)); d = (RNG.gauss(93, 5) if u < .52 else 100+38*RNG.random()**1.7 if u < .74 else RNG.uniform(8, 66))*L; e = (RNG.uniform(4, 10.5) if u < .52 else 1.6+RNG.random()**2*7 if u < .74 else 1.2+RNG.random()**2*4.5); z = 9 if u < .52 else 0 if u < .74 else -62
        if u >= .74 and any(math.dist((math.cos(a)*d, math.sin(a)*d), (math.cos(b)*g, math.sin(b)*g)) < w*1.1 for b, g, w in GAL): continue
        B(soil()).add(tr(rock(e, .8), math.cos(a)*d, math.sin(a)*d, z), pick(TIE, .1)*(1 if u < .74 else .5))
    for i in range(15):   # raíces cortadas que cuelgan de la pared
        a = i*TAU/15+RNG.uniform(-.15, .15); l = RNG.uniform(16, 34); b = a+RNG.uniform(-.35, .35); P_ = [(math.cos(a)*88, math.sin(a)*88, 2), (math.cos(a)*78, math.sin(a)*78, 1), (math.cos(b)*(84-l*.7), math.sin(b)*(84-l*.7), -9), (math.cos(b+.12)*(84-l), math.sin(b+.12)*(84-l), -22)]
        B(wood(), True).add(tube(cur(P_, 3), RNG.uniform(1.6, 3), 8, .4), pick(['#96693f', '#7d5531', '#a5764a'], .08))
    for a, d, s in ((1.1, 34, 1), (-1.1, 28, -1)):   # lombrices
        x, y = math.cos(a)*d, math.sin(a)*d; P_ = [(x+t*3.6, y+s*3*math.sin(t*1.3), -57+2*math.sin(t)) for t in range(-3, 4)]; B(gloss(), True).add(tube(cur(P_, 3), 1.7, 10, .9), '#c87a74')
def piezas(out):
    seed(77); grupo(pozo_, 150, 150); shoot(out, 0, 0, 300, 300, float(os.environ.get('ESC', 1.8)), int(os.environ.get('MU', 48)), alpha=True, expo=.05, look='Medium High Contrast')
if __name__ == '__main__': correr('madriguera', [], {'piezas': piezas})
