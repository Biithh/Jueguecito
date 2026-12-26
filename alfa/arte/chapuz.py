# Chapuzón visto desde arriba: ESC=2 python -B chapuz.py salida.png piezas → fx-chapuz.webp (8 momentos en 4×2, celdas de 160 unidades). La corona de agua se levanta, se abre en lenguas, suelta gotas y cae hecha espuma
from vehiculos import *
C = 160
def momento(k):
    f = k/7; q = random.Random(41); es = mat('espuma', .5, noise=.05, trans=0, ao=.5); ag = mat('gota', .06, noise=.05, ao=.35, coat=1, spec=.8)
    r0 = 15+50*(1-(1-f)**2.1); alto = 34*math.sin(math.pi*min(1, f*1.25+.12)) if f < .7 else 0; L = [(i+q.uniform(-.3, .3))/11*math.tau for i in range(11)]; W = [q.uniform(.6, 1.25) for _ in L]
    def lengua(a): return sum(w*math.exp(-(((a-l+math.pi) % math.tau-math.pi)/.1)**2) for l, w in zip(L, W))
    if alto > 3:   # pared de la corona: lámina fina que se abre hacia fuera y se deshilacha en lenguas
        def lam(u, v):
            a = u*math.tau; e = lengua(a); h = alto*(.22+.95*e)*v; r = r0*(.76+.05*math.sin(a*3+1))+h*(.3+.5*f)*v+1.2*math.sin(a*9+k)*v; return (math.cos(a)*r, math.sin(a)*r, 1+h)
        nu, nv = 176, 9; V = [lam(i/nu, j/(nv-1)) for i in range(nu) for j in range(nv)]; F = [(i*nv+j, (i+1) % nu*nv+j, (i+1) % nu*nv+j+1, i*nv+j+1) for i in range(nu) for j in range(nv-1)]
        Q = np.array([[(j/(nv-1))] for i in range(nu) for j in range(nv)])**1.7; B(ag, True).add((np.array(V), F), lin('#2f7396')*(1-Q)+lin('#eaf8ff')*Q)
    n = int(900+1500*math.sin(math.pi*min(1, f*.9+.1))); cs = ['#f4fbff', '#ffffff', '#dcedf8', '#c4dff0']
    for i in range(n):   # anillo de espuma: burbujas de todos los tamaños, apretadas en el labio y sueltas hacia dentro
        a = q.uniform(0, math.tau); u = q.random(); onda = 1+.07*math.sin(a*4+.6)+.05*math.sin(a*9+2)
        if q.random() < f*.55*(.5+.5*math.sin(a*5+1.7)): continue
        d = r0*onda*(1.02-abs(q.gauss(0, .1+.17*f))) if u < .8 else r0*onda*q.uniform(.2, 1.12); s = (q.random()**3.4*3.1+.6)*(1.1-.4*f)*(1 if u < .8 else .5)
        B(es, True).add(tr(ball(s, 7 if s < 1.4 else 11, True), math.cos(a)*d, math.sin(a)*d, q.uniform(0, 1.4)), q.choice(cs))
    if f < .9:
        for i in range(150):   # gotas que saltan de las lenguas
            j = q.randrange(11); a = L[j]+q.gauss(0, .13); v = q.uniform(.55, 1.5)*W[j]; d = r0*.8+v*46*f+4; z = max(2, alto*(.6+.8*v)-30*f*f); s = (.5+q.random()**2*1.9)*(1-.4*f)
            if d < 77: B(ag if i % 3 else es, True).add(tr(ball(s, 11), math.cos(a)*d, math.sin(a)*d, z), '#e8f6ff' if i % 3 else '#ffffff')
    if .25 < f < .8:   # chorro que rebota en el centro
        h = math.sin(math.pi*(f-.25)/.55); B(ag, True).add(tr(lathe([(7*h+1, 0), (4*h+1, 6*h), (3.4*h+.6, 20*h), (4.6*h+.5, 27*h), (.2, 32*h+1)], 24), 0, 0, 0), '#bfe2f2')
def piezas(out):
    for k in range(8): seed(60+k); grupo(lambda: momento(k), C/2+k % 4*C, C/2+k//4*C)
    shoot(out, 0, 0, C*4, C*2, float(os.environ.get('ESC', 2)), int(os.environ.get('MU', 40)), alpha=True, expo=.05)
if __name__ == '__main__': correr('chapuz', [], {'piezas': piezas})
