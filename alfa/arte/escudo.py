"""El escudo del «¡Vengadores, unidos!» (js/74-estrella.js): disco combado de metal cepillado visto desde arriba, con sus aros
biselados y la estrella en relieve.   python -B escudo.py salida.png [muestras]"""
import sys
from kit import *
import kit
def disco(q): return 34*(1-q*q)   # comba del escudo; q va de 0 (centro) a 1 (canto)
def banda(q0, q1, col, sd, n=420, m=26, bis=.012):   # corona combada con bisel en los dos cantos y cepillado concéntrico
    G = np.random.default_rng(sd); q = np.linspace(q0, q1, m); a = np.linspace(0, TAU, n, endpoint=False); A, Q = np.meshgrid(a, q); e = np.minimum(Q-q0 if q0 else Q*0+1, q1-Q); Z = disco(Q)*R0/300+np.clip(e/bis, 0, 1)**.6*4.2-4.2
    ray = np.repeat(np.cumsum(G.normal(0, 1, m*1))[:, None], n, 1); ray = (ray-ray.mean())/max(1e-6, np.abs(ray).max()); br = .5+.5*np.cos(A*2-1.1); br2 = .5+.5*np.cos(A*6+Q*3); C = lin(col)*(.74+.42*br[..., None]**2+.08*br2[..., None]+.1*ray[..., None]+G.normal(0, .035, (m, n))[..., None])
    V = np.c_[(np.cos(A)*Q*R0).ravel(), (np.sin(A)*Q*R0).ravel(), Z.ravel()]; F = [[i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k][::-1] for i in range(m-1) for k in range(n)]
    B(mat('chapa', .3, metal=.62, noise=.05, nscale=.02, coat=.5), True).add((V, F), np.clip(C, 0, 1).reshape(-1, 3))
R0 = 300
def escudo():
    B(mat('fondo', .5, metal=.5)).add(tr(cyl(R0*.985, 6, 120, 2), 0, 0, -9), '#20242e')
    for i, (a, b, c) in enumerate(((.835, 1, '#c0202f'), (.665, .822, '#e4e9f2'), (.49, .652, '#c0202f'), (.001, .477, '#1f55bd'))): banda(a, b, c, i+3)
    n = 26; P = [(math.cos(-math.pi/2+k*TAU/10)*(R0*.455 if k % 2 == 0 else R0*.174), math.sin(-math.pi/2+k*TAU/10)*(R0*.455 if k % 2 == 0 else R0*.174)) for k in range(10)]; z0 = disco(.2)*1
    m = mat('estrella', .24, metal=.6, coat=.6)
    for k in range(10):   # estrella de diez facetas, con la cumbre en el centro
        a, b = P[k], P[(k+1) % 10]; z = lambda p: disco(math.hypot(*p)/R0)+1.6; B(m).add((np.array([(0, 0, disco(0)+17), (*a, z(a)), (*b, z(b))]), [[0, 1, 2]]), '#ffffff' if k % 2 else '#cfd9ea'); B(m).add((np.array([(*a, z(a)), (*a, z(a)-8), (*b, z(b)-8), (*b, z(b))]), [[0, 1, 2, 3]]), '#9fb0cc')
    for q in (.829, .659, .4835): B(mat('junta', .3, metal=.8), True).add(tr(torus(R0*q, 2.2, 160, 8), 0, 0, disco(q)-1.5), '#8d97a8')
    G = random.Random(5)
    for _ in range(26): a, q = G.uniform(0, TAU), G.uniform(.2, .97); L = G.uniform(5, 22); b = G.uniform(0, TAU); x, y = math.cos(a)*q*R0, math.sin(a)*q*R0; B(mat('ara', .3, metal=.9)).add(tube([(x, y, disco(q)+.2), (x+math.cos(b)*L, y+math.sin(b)*L, disco(min(1, math.hypot(x+math.cos(b)*L, y+math.sin(b)*L)/R0))+.2)], .5, 5, .1), '#f4f7ff')
if __name__ == '__main__':
    start(sun=3.2, elev=48, soft=5, warm=(1, .97, .92), sky=(.7, .8, 1), skyk=1.0); escudo(); shoot(sys.argv[1], -312, -312, 312, 312, 768/624, int(sys.argv[2]) if len(sys.argv) > 2 else 40, alpha=True)
