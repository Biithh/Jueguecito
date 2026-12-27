"""Frentes de choque con carácter: el aro que se abre alrededor de un golpe, dibujado según de qué está hecho. Todos caben en el mismo hueco que fx-onda (el frente queda a 0,9 del radio de la celda), así que el juego cambia uno por otro sin tocar tamaños ni tiempos.
pluma (corona de plumas) · sello (aro de conjuro) · alma (zarcillos) · risa (dentadura).
Hojas fx-onda-<clase>.webp de 4×2 fotogramas de 256, en gris con transparencia: las tiñe efHoja. python -B ondas.py carpeta [clase…]
luz (pétalos de resplandor) · hielo (corona de esquirlas) · tierra (polvareda con terrones) · son (cuerda que vibra) · dato (casillas que se apagan) · tinta (anillo líquido que salpica) · aire (pinceladas en espiral) · rayo (arcos eléctricos)"""
import sys; from efectos import *
N, K, F, TAU = 256, 2, 8, 2*np.pi; M_ = N*K; V = [ruido(64, b, s) for b, s in ((4.6, 31), (3.6, 32), (4.6, 33))]
q_ = (np.arange(M_, dtype=np.float32)+.5)/M_*2-1; Y, X = np.meshgrid(q_, q_, indexing='ij'); r = np.hypot(X, Y); a = np.arctan2(Y, X)
def reduce(D): return D.reshape(N, K, N, K).mean((1, 3))
def nz(k, x, y, z): return toma(V[k], x, y, np.full_like(x, z))
def aro(k, f, z=0, d=0): return nz(k, np.cos(a+d)*f, np.sin(a+d)*f, z)   # ruido que solo cambia con el ángulo
def linea(d, w): return np.exp(-(d/w)**2)
def luz(u, g):
    n = 26; o = np.zeros_like(r); c = np.zeros_like(r); vida = 1-ss(.55, 1, u)
    for i in range(n):   # pétalo: nace en el frente, crece hacia dentro y se afila; unos largos y otros cortos
        s = i*TAU/n+g.normal(0, .05); L = (.24+.26*g.random()**1.4)*(1-.5*u)*(1.3 if i % 3 == 0 else 1); w = .135*(1.2-.45*u)*g.uniform(.8, 1.25); d = (a-s+np.pi) % TAU-np.pi; t = np.clip((.9-r)/L, 0, 1); b = w*np.sin(np.pi*np.clip(t*.93+.07, 0, 1)**.55)+1e-4
        m = np.exp(-(d*.85/b)**2*1.6)*(r < .9)*(1-t)**.7; o = np.maximum(o, m*g.uniform(.55, 1)); c = np.maximum(c, linea(d*.85, .006)*(1-t)**1.2*(r < .9))
    borde = linea(r-.895+.012*aro(0, 1.1, u*.3), .007+.008*(1-u))*np.clip(.55+.9*aro(1, .8, u*.4), .08, 1); puntas = linea(r-.93, .022)*np.clip(np.cos(a*n/2)**2, 0, 1)**3; halo = np.exp(-np.maximum(.9-r, 0)/.12)*(r < .9)*.28
    return .72+.28*np.clip(c+borde, 0, 1), np.clip(o*.9+borde+puntas*.55+halo+c*.5, 0, 1)*vida
def hielo(u, g):
    al = np.zeros_like(r); gr = np.full_like(r, .6); vida = 1-ss(.6, 1, u); e = min(1, .45+u*2.4)
    for i in range(78):   # esquirla: rombo alargado con una cara a la luz y otra en sombra
        s = i*TAU/78+g.normal(0, .035); inc = g.normal(0, .34); L = g.uniform(.13, .30)*e*(1.3 if i % 5 == 0 else 1)*(1-.35*u); w = L*g.uniform(.16, .27); R0 = .885-L*.42+g.normal(0, .012); dx, dy = X-np.cos(s)*R0, Y-np.sin(s)*R0; ca, sa = np.cos(s+inc), np.sin(s+inc); p, h = dx*ca+dy*sa, -dx*sa+dy*ca
        t = p/L; an = np.where(t < 0, 1+t/.45, 1-t/.62)*w; m = np.clip((an-np.abs(h))*M_/3, 0, 1)*(t > -.45); luzc = .95 if np.cos(s+inc+np.pi/2+2.3) > 0 else .5; cara = np.where(h > 0, luzc, 1.42-luzc); cara = np.where(np.abs(h) < w*.09, 1, cara); gr = gr*(1-m)+cara*m; al = np.maximum(al, m)
    esc = np.exp(-np.maximum(.86-r, 0)/.10)*(r < .88)*(.35+.4*np.clip(aro(1, 1.6), -1, 1))*(1-u); return gr*(al > .02)+(al <= .02)*.95, np.clip(al*.96+np.clip(esc, 0, 1)*.6, 0, 1)*vida
def tierra(u, g):   # rosco de polvo en volumen, con la luz del juego, y terrones por delante
    n, m = N, 34; x, y, z = malla(n, m); R = np.hypot(x, y); an = .115+.075*u; e = 1.35; n1 = toma(V[0], x*e+.2, y*e, z*e-u*.18); n2 = toma(V[1], x*2.9, y*2.9+.4, z*2.9-u*.3); d = np.sqrt((R-.80+.02*n1)**2+(z*.62)**2)/an
    D = ss(0, .5, 1+.42*n1+.26*n2-d-ss(.25, 1, u)*(.75+.55*n2))*(R < .985); ci, so = luces(D, .55); f = .30+.42*ci+.62*so; c, al = funde(D, np.repeat(f[..., None], 3, -1), .30*(1-.45*u)); al = np.clip(al, 0, 1); gr = np.clip(c[..., 0]/np.maximum(al, 1e-3), 0, 1); gr, al = [np.kron(q, np.ones((K, K), np.float32)) for q in (gr, al)]
    for i in range(46):
        t = g.random()*TAU; R0 = .86+.11*g.random()*min(1, u*2+.3); w = g.uniform(.008, .019)*(1-.4*u); dx, dy = X-np.cos(t)*R0, Y-np.sin(t)*R0; b = np.arctan2(dy, dx); q = np.clip((w*(1+.22*np.sin(b*3+i))-np.hypot(dx, dy))*M_/3, 0, 1)*(1-ss(.7, .95, u)); c = np.clip(.5-(dx+dy)/w*.28, .15, 1); gr = gr*(1-q)+c*q; al = np.maximum(al, q)
    return gr, al
def son(u, g):
    al = np.zeros_like(r); gr = np.full_like(r, .8); vida = 1-ss(.5, 1, u)
    for j, (R0, n, am, w, k) in enumerate([(.88, 36, .034, .0115, 1), (.78, 30, .042, .0090, .85), (.68, 24, .036, .0072, .62), (.58, 18, .026, .0058, .42)]):   # cuerdas pulsadas: vibran más por unos lados que por otros
        env = .35+.65*np.sin(a*(3+j)+j*1.7+u*3)**2; f = np.sin(a*n+j*2+u*9); d = r-(R0+am*env*f*(1-.5*u)); L = linea(d, w); ve = np.clip(1-np.abs(r-R0)/(am*env+.004), 0, 1)**.4*.26*(np.abs(r-R0) < am*env+.004); al = np.maximum(al, (L+ve*(1-L))*k); gr = np.maximum(gr*(1-L), L+(1-L)*.62)
    return gr, np.clip(al, 0, 1)*vida
def dato(u, g):
    n = 34; c = 2/n; i, j = np.floor(X/c), np.floor(Y/c); x0, y0 = (i+.5)*c, (j+.5)*c; R0 = np.hypot(x0, y0); h = (np.sin(i*127.1+j*311.7)*43758.5453) % 1; h2 = (np.sin(i*269.5+j*183.3)*43758.5453) % 1
    t = (.9-R0)/(.30-.12*u); on = (R0 < .9) & (t < 1) & (h > np.clip(t, 0, 1)**.7*.95+ss(.25, 1, u)*.85*h2); s = c*.5*np.where(t < .28, .90, .80-.35*h2)*(1-.35*u); d = np.maximum(np.abs(X-x0), np.abs(Y-y0)); m = np.clip((s-d)*M_/3, 0, 1)*on
    marco = np.clip((d-s+c*.10)*M_/3, 0, 1); k = np.where(t < .28, 1, .75-.45*np.clip(t, 0, 1)); hueco = h2 > .62; return np.where(marco > .5, 1, .55+.4*h), m*k*np.where(hueco & (marco < .5), .28, 1)*(1-ss(.72, 1, u))
def tinta(u, g):
    e = .066*(1-u)**.8+.011; b = .868+.020*aro(0, .16, u*.1); d = np.abs(r-b+e*.6)-e*np.maximum(.85+.34*aro(0, .30, u*.15+.4), .5); al = np.clip(-d*M_/4, 0, 1); alt = np.clip(-d/e, 0, 1)
    for i in range(34):   # lenguas que se estiran hacia fuera y su gota
        t = i*TAU/34+g.normal(0, .07); L = g.uniform(.02, .115)*min(1, .3+u*1.8); w = g.uniform(.011, .024)*(1-.45*u); R0 = .855; ca, sa = np.cos(t), np.sin(t); p, h = X*ca+Y*sa-R0, -X*sa+Y*ca; q = np.clip(p/L, 0, 1); m = (w*(1-.72*q)-np.hypot(np.maximum(p-L, 0)+np.minimum(p, 0), h)); G = w*.85-np.hypot(p-L-.012*(u > .3), h); m = np.maximum(m, G); al = np.maximum(al, np.clip(m*M_/4, 0, 1)); alt = np.maximum(alt, np.clip(m/w, 0, 1))
    alt = np.sqrt(np.clip(alt*(2-alt), 0, 1)); gy, gx = np.gradient(alt); s = np.clip(.50-(gx+gy)*M_*.010, .22, .8)+.5*np.clip(-(gx+gy)*M_*.022-.30, 0, 1); return np.clip(s, 0, 1), al*(1-ss(.62, 1, u))
def aire(u, g):
    al = np.zeros_like(r); gr = np.full_like(r, .75); vida = 1-ss(.55, 1, u)
    for i in range(64):   # pincelada: arco que entra en espiral, gordo en medio y con cerdas
        s = g.random()*TAU; L = g.uniform(.5, 1.25); R0 = .895-.17*g.random()**1.5; k = g.uniform(.03, .13); w = g.uniform(.010, .040)*(1-.5*u); t = ((s-a) % TAU)/L; ok = t < 1; d = r-(R0-k*t); b = w*np.sin(np.pi*np.clip(t, 0, 1)**.6)+1e-4; pelo = .62+.38*np.sin(d/w*7+i)*np.sin(t*9+i); m = np.exp(-(d/b)**2*1.3)*ok*(.55+.45*pelo); al = np.maximum(al, m*g.uniform(.5, 1)); gr = np.maximum(gr, .6+.4*m*pelo)
    return gr, np.clip(al*1.1, 0, 1)*vida*(r < .985)
def rayo(u, g):
    al = np.zeros_like(r); nuc = np.zeros_like(r); vida = 1-ss(.6, 1, u); s = 0
    for j in range(5):   # arcos quebrados que recorren el frente; cada fotograma, otros
        n = int(g.integers(34, 60)); P = g.normal(0, .034, n); P = np.append(P, P[0]); d = r-(.862-.012*j+np.interp((a+g.random()*TAU) % TAU, np.linspace(0, TAU, n+1), P)); hu = np.clip(aro(1, .9, g.random())*1.4+.75-.5*u, 0, 1); w = .0078 if j < 3 else .0050; L = linea(d, w)*hu; nuc = np.maximum(nuc, L); al = np.maximum(al, np.maximum(L, linea(d, .045)*hu*.45))
    for j in range(20):   # ramas hacia fuera y hacia dentro
        t = g.random()*TAU; sg = 1 if g.random() < .4 else -1; L_ = g.uniform(.05, .20)*(1 if sg < 0 else .45); p = (r-.86)*sg; q = np.clip(p/L_, 0, 1); d = ((a-t+np.pi) % TAU-np.pi)*r-np.interp(q, np.linspace(0, 1, 6), np.append(0, np.cumsum(g.normal(0, .026, 5)))); m = linea(d, .0048*(1.1-q))*(p > 0)*(q < 1)*(1-q*.6); nuc = np.maximum(nuc, m); al = np.maximum(al, np.maximum(m, linea(d, .022)*(p > 0)*(q < 1)*.25))
    return .62+.38*nuc, np.clip(al, 0, 1)*vida*(r < .985)
def pluma(u, g):   # corona de plumas tumbadas en el sentido del giro, con su raquis y las barbas abiertas
    al = np.zeros_like(r); gr = np.full_like(r, .7); vida = 1-ss(.6, 1, u); e = min(1, .5+u*2.2)
    for i in range(30):
        s = i*TAU/30+g.normal(0, .03); inc = .95+g.normal(0, .10)+u*.25; L = g.uniform(.26, .37)*e*(1-.3*u)*(1.2 if i % 3 == 0 else 1); w = L*.17; R0 = .80; dx, dy = X-np.cos(s)*R0, Y-np.sin(s)*R0; c, n = np.cos(s+inc), np.sin(s+inc)
        p = (dx*c+dy*n)/L; h = -dx*n+dy*c+.10*L*(p*2)**2; t = np.clip(p+.5, 0, 1); an = w*np.sin(np.pi*np.clip(t, 0, 1)**.62)**.75*(1-.35*t)+.002; corte = np.clip(np.sin(p*L*150+np.abs(h)*95), -1, 1)*.0035; m = np.clip((an+corte-np.abs(h))*M_/3, 0, 1)*(np.abs(p) < .5)
        raq = linea(h, .0042)*(np.abs(p) < .5); luzp = np.clip(np.where(h > 0, .98, .66)-.18*np.abs(h)/w+.08*np.sin(p*L*150+np.abs(h)*95), 0, 1); k = m > al*.6; gr = np.where(k & (m > .05), np.clip(luzp+raq*.5, 0, 1), gr); al = np.maximum(al*(1-m*.35), m)
    halo = np.exp(-np.maximum(.86-r, 0)/.10)*(r < .92)*.22; return gr*(al > .02)+(al <= .02)*.95, np.clip(al*.95+halo*(1-u), 0, 1)*vida*(r < .985)
def sello(u, g):   # aro de conjuro: dos círculos finos con cortes, triángulos girados y glifos entre medias
    al = np.zeros_like(r); vida = 1-ss(.55, 1, u); gi = u*.9
    def L_(d, w, k=1): return np.maximum(al, linea(d, w)*k)
    cor = (np.sin(a*3-gi*4)>-.86); al = L_(r-.89, .0085, 1)*np.where(cor, 1, .05); al = np.maximum(al, linea(r-.71, .0055)*.85*(np.sin(a*5+gi*5) > -.8))
    for k in range(2):   # estrella de ocho puntas que gira con el conjuro
        n = 8; b = (a-gi*.6+k*np.pi/n) % (TAU/n)-np.pi/n; d = r*np.cos(b)-.885*np.cos(np.pi/n); al = np.maximum(al, linea(d, .0065)*.8*(r < .885))
    for i in range(28):   # glifos: palotes, puntos y arquitos
        t = i*TAU/28+gi*.6; dx, dy = X*np.cos(t)+Y*np.sin(t)-.80, -X*np.sin(t)+Y*np.cos(t); q = i*7 % 4
        m = linea(np.hypot(dx, dy)-.020, .0055) if q == 0 else np.maximum(linea(dy, .0052)*(np.abs(dx) < .034), linea(dx-.016*(1 if i % 2 else -1), .0052)*(np.abs(dy) < .018)) if q == 1 else np.clip((.0125-np.hypot(dx, dy))*M_/3, 0, 1) if q == 2 else linea(np.abs(dy)-.011, .0048)*(np.abs(dx) < .03); al = np.maximum(al, m*.95)
    halo = np.exp(-np.abs(r-.80)/.09)*.26*(r < .97); return np.full_like(r, .72)+.28*np.clip(al, 0, 1), np.clip(al+halo, 0, 1)*vida
def alma(u, g):   # zarcillos de sombra: salen de un borde roto, se enroscan y se afilan
    al = np.zeros_like(r); gr = np.full_like(r, .55); vida = 1-ss(.62, 1, u); e = min(1, .35+u*2.4)
    for i in range(34):
        s = i*TAU/34+g.normal(0, .05); L = g.uniform(.24, .46)*e; rizo = -g.uniform(1.5, 3.4); w0 = g.uniform(.030, .052)*(1-.45*u); x, y, h = np.cos(s)*.70, np.sin(s)*.70, s+1.25
        for k in range(34):
            t = k/33; w = w0*(1-t)**.8+.0018; d = np.hypot(X-x, Y-y); m = np.clip((w-d)*M_/2.5, 0, 1); q = m > .05; gr = np.where(q & (m >= al*.5), .42+.50*np.clip(((-(X-x)-(Y-y))/w+1)/2, 0, 1), gr); al = np.maximum(al, m); x += np.cos(h)*L/33; y += np.sin(h)*L/33; h += (rizo*t*(1+t)+.9*(1-t))/33*1.6
    vel = np.exp(-np.maximum(.80-r, 0)/.13)*(r < .80+.03*aro(1, 1.4, u))*np.clip(.5+.8*aro(0, .8, u*.5), 0, 1)*.42; return gr, np.clip(al+vel*(1-al)*(1-u), 0, 1)*vida*(r < .985)
def risa(u, g):   # dentadura: colmillos apretados que se cierran hacia dentro y muelas romas entre ellos
    al = np.zeros_like(r); gr = np.full_like(r, .8); vida = 1-ss(.62, 1, u); n = 36; e = min(1, .4+u*2.4)*(1-.35*u)
    for i in range(n):
        s = i*TAU/n; c = i % 4 == 0; L = (.27 if c else .135 if i % 2 else .16)*e*g.uniform(.9, 1.1); w = .0735*(1 if c else .93); p = (.90-r)/L; h = ((a-s+np.pi) % TAU-np.pi)*r; an = w*(np.clip(1-p, 0, 1)**(.85 if c else .32)); m = np.clip((an-np.abs(h))*M_/3, 0, 1)*(p > 0)*(p < 1)
        lz = np.clip(.97-.42*np.clip(h/np.maximum(an, .004), -1, 1)*.9-.20*np.clip(1-p*3, 0, 1), .3, 1); q = m > al; gr = np.where(q, lz, gr); al = np.maximum(al, m)
    enc = np.clip((.010-np.abs(r-.903))*M_/3, 0, 1); gr = np.where(enc > .5, .38, gr); return gr, np.clip(np.maximum(al, enc), 0, 1)*vida
C = dict(luz=luz, hielo=hielo, tierra=tierra, son=son, dato=dato, tinta=tinta, aire=aire, rayo=rayo, pluma=pluma, sello=sello, alma=alma, risa=risa)
for n in sys.argv[2:] or C:
    L = []
    for f in range(F):
        G, A_ = C[n]((f+.5)/F, np.random.default_rng(500+(f if n == 'rayo' else 0)+(sorted('luz hielo tierra son dato tinta aire rayo'.split()).index(n) if n in 'luz hielo tierra son dato tinta aire rayo'.split() else 8+'pluma sello alma risa'.split().index(n))*20)); A_ = np.clip(A_, 0, 1)*(1-ss(.97, 1, r)); w = reduce(A_); g_ = reduce(np.clip(G, 0, 1)*A_)/np.maximum(w, 1e-4); L.append(np.dstack([np.clip(g_, 0, 1)]*3+[w]))
    im = np.concatenate([np.concatenate(L[i*4:i*4+4], 1) for i in (0, 1)], 0); Image.fromarray((im*255+.5).astype(np.uint8), 'RGBA').save(f'{sys.argv[1]}/fx-onda-{n}.webp', quality=84, method=6)
