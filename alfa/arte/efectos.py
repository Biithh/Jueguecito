"""Efectos de combate calculados en volumen (humo y fuego de verdad, vistos desde arriba): cada fotograma es un cubo de densidad y temperatura que se atraviesa con la luz del juego (arriba a la izquierda).
python efectos.py carpeta → fx-fuego.webp (4×4 de 192, a color) · fx-energia.webp (arriba el cuerpo en gris, abajo el núcleo blanco: el juego lo tiñe) · fx-humo.webp (4×2 de 256) · fx-onda.webp (4×2 de 256) · fx-plasma (chorro), fx-bola, fx-tajo (cuerpo arriba y corazón debajo) · fx-halo, fx-quemado (suelo chamuscado) y fx-mancha (2×2 de 192, charcos salpicados)
Solo numpy y Pillow; js/150-efectos.js los usa."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
def ruido(N, beta, sd):   # ruido fractal en 3D que casa por los bordes
    r = np.random.default_rng(sd); f = [np.fft.fftfreq(N)*N]*2+[np.fft.rfftfreq(N)*N]; k = np.sqrt(sum(a**2 for a in np.meshgrid(*f, indexing='ij'))); k[0, 0, 0] = 1; q = np.fft.irfftn(np.fft.rfftn(r.normal(size=(N, N, N)))*k**(-beta/2)*(k < N*.2)*(k > 2.2), s=(N, N, N)); q -= q.mean(); return (q/q.std()).astype(np.float32)
def toma(V, x, y, z):   # lectura suave del cubo de ruido
    N = V.shape[0]; o = 0; c = [np.asarray(a)*N % N for a in (x, y, z)]; i = [np.floor(a).astype(np.int32) for a in c]; f = [(a-b).astype(np.float32) for a, b in zip(c, i)]
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1): o = o+V[(i[0]+dx) % N, (i[1]+dy) % N, (i[2]+dz) % N]*(f[0] if dx else 1-f[0])*(f[1] if dy else 1-f[1])*(f[2] if dz else 1-f[2])
    return o
def ss(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def lin(h): return (np.array([int(h[i:i+2], 16) for i in (1, 3, 5)])/255)**2.2
RAMPA = [(0, '#1a0604'), (.25, '#8a1c06'), (.45, '#f2560c'), (.65, '#ffa526'), (.85, '#ffe58a'), (1, '#fffdf0')]
def calor(t): return np.stack([np.interp(t, [a for a, _ in RAMPA], [lin(c)[k] for _, c in RAMPA]) for k in range(3)], -1)
A, B_ = ruido(96, 4.4, 5), ruido(96, 3.6, 9)
def malla(n, m): g = np.linspace(-1, 1, n, dtype=np.float32); z = np.linspace(.62, -.3, m, dtype=np.float32); return np.meshgrid(g, g, z, indexing='ij')   # filas = y, columnas = x, z de arriba abajo
def luces(D, k):   # cuánta luz llega a cada punto: del cielo (desde arriba) y del sol (desde arriba a la izquierda)
    dz = np.cumsum(D, 2)-D; s = np.zeros_like(D); q = np.zeros_like(D[:, :, 0])
    for j in range(D.shape[2]): q = np.roll(np.roll(q, 1, 0), 1, 1); q[0] = 0; q[:, 0] = 0; s[:, :, j] = q; q = q+D[:, :, j]
    return np.exp(-dz*k*.5), np.exp(-s*k*1.15)
def funde(D, C, k):   # mezcla de delante atrás: color ya multiplicado por su opacidad
    a = 1-np.exp(-D*k); T = np.cumprod(1-a, 2); T = np.concatenate([np.ones_like(T[:, :, :1]), T[:, :, :-1]], 2); w = a*T; return (w[..., None]*C).sum(2), w.sum(2)
def foto(rgb, al): al = np.clip(al, 0, 1); c = np.clip(rgb/np.maximum(al, 1e-4)[..., None], 0, 1)**(1/2.2); return Image.fromarray((np.dstack([c, al])*255+.5).astype(np.uint8), 'RGBA')
def estallido(u, X, Y, Z, sd):   # bola que se abre, se deshace en volutas y se vacía por dentro
    R = .15+.53*(1-(1-u)**2.8); r = np.sqrt(X*X+Y*Y+(Z*1.25)**2); e = 1/(.55+.75*R)*.42; n1 = toma(A, X*e+sd*.13, Y*e+sd*.29, Z*e-u*.12); n2 = toma(B_, X*e*2.3+.4, Y*e*2.3+sd*.11, Z*e*2.3-u*.2); f = R*(1+.17*n1+.075*n2)-r
    D = ss(0, .09+.16*u, f)*(1-ss(.1, .75, u)*ss(.28*R, .02, r)*.8)*np.clip(1+.5*n2-ss(.45, 1, u)*(1.1+.8*n1), 0, 1.6); return D, f, n1, n2, r, R
def fuego(n=192, m=60, F=16):
    X, Y = None, None; hoja = Image.new('RGBA', (n*4, n*4)); Yg, Xg, Z = malla(n, m)
    for i in range(F):
        u = (i+.35)/F; D, f, n1, n2, r, R = estallido(u, Xg, Yg, Z, 1); T = np.clip(1.42-u*1.75+.26*n1+.2*n2+(.42-r/R)*.8, 0, 1); cie, so = luces(D, 15/m*2.2); hum = lin('#3a302a')*.5*cie[..., None]+lin('#8c7a68')*1.05*so[..., None]; bri = ss(.05, .4, T)[..., None]
        C = hum*(1-bri)*(1-.35*(1-u))+calor(T)*(1.15+1.6*T[..., None])*bri; rgb, al = funde(D, C, 26/m*2.2); al = al*(1-ss(.72, 1, u)); rgb = rgb*(1-ss(.72, 1, u)); hoja.paste(foto(1-np.exp(-1.35*rgb), al), ((i % 4)*n, (i//4)*n))
    return hoja
def energia(n=128, m=56, F=16):   # arriba 4×4 del cuerpo en gris, con sombra de verdad y comido por hebras; abajo 4×4 del núcleo
    hoja = Image.new('RGBA', (n*4, n*8)); Yg, Xg, Z = malla(n, m)
    for i in range(F):
        u = (i+.35)/F; D, f, n1, n2, r, R = estallido(u, Xg, Yg, Z, 4); hilo = np.exp(-(n2/.3)**2)*.6+np.exp(-(n1/.16)**2)*.6; n3 = toma(A, Xg*2.1+.7, Yg*2.1+.2, Z*2.1-u*.25)
        roe = .55*n1+.45*n2+.55*n3+.5*hilo-(1-r/R)*.25; cor = -1.5+2.8*ss(.0, .7, u); D = D*(.12+1.6*hilo)*ss(cor-.3, cor+.3, roe)   # el hueco avanza por donde hay menos hebra: se rompe en jirones, no se apaga de golpe
        cie, so = luces(D, 13/m*2.2); L = (.02+.10*cie+1.05*so**1.5+.25*hilo*(1-u))[..., None]*np.ones(3); q = 1-ss(.7, 1, u); rgb, al = funde(D, L, 11/m*2.2); hoja.paste(foto(rgb*q, al*q), ((i % 4)*n, (i//4)*n))
        c = np.clip(1.3-u*2.1+.3*n1-(r/R)*.95, 0, 1)*D+hilo*D*np.clip(.9-u*1.1, 0, 1)*.7; a = 1-np.exp(-c.sum(2)*7/m*2.2); hoja.paste(foto(np.ones((n, n, 3))*a[..., None], a), ((i % 4)*n, n*4+(i//4)*n))
    return hoja
def humo(n=256, m=56, F=8):   # bocanada clara: racimo de volutas redondas que se separan, con el canto translúcido, y acaba en jirones; el juego la tiñe multiplicando
    hoja = Image.new('RGBA', (n*4, n*2)); X, Y, Z = np.meshgrid(np.linspace(-1, 1, n, dtype=np.float32), np.linspace(-1, 1, n, dtype=np.float32), np.linspace(.62, -.42, m, dtype=np.float32), indexing='ij'); X, Y = Y, X; R = np.random.default_rng(12); K = []
    for k in range(24): a = k*2.39996; d = np.sqrt((k+.4)/24); K.append((a+R.uniform(-.25, .25), d, R.uniform(-.3, .28)*(1-d*.6), R.uniform(.72, 1.25)))
    for i in range(F):
        u = (i+.3)/F; ab = .30+.27*u**.7; w = .025+.055*u; nx, ny, nz = (toma(A, X*.42+s+.03*i, Y*.42+s*1.7, Z*.42+s*.6-.03*i) for s in (.1, .37, .71)); D = np.zeros_like(X)
        for a, d, z, s in K: rr = .225*s*(.85+.5*u); q = np.sqrt((X+nx*w*2-np.cos(a)*d*ab)**2+(Y+ny*w*2-np.sin(a)*d*ab)**2+(Z+nz*w*1.5-z*.8)**2)/rr; D = np.maximum(D, np.clip(1.28-q, 0, 1))
        f = toma(B_, X*.9+.2, Y*.9+.5, Z*.9+.03*i)*.6+toma(B_, X*1.9+.6, Y*1.9, Z*1.9)*.25; D = ss(.0, .7, D+f*np.minimum(1, D*2.4)*(.10+.12*u)-.03-ss(.35, 1, u)*(.30+.22*f)); r = np.hypot(X, Y); D *= 1-ss(.8, .97, r)
        cie, so = luces(D, 17/m*2.2); C = np.minimum(1, .46*cie+1.25*so+.05)[..., None]*np.ones(3); rgb, al = funde(D**1.35*.8, C, (9-4.5*u)/m*2.2); q = 1-ss(.5, 1.02, u); hoja.paste(foto(rgb*q, al*q), ((i % 4)*n, (i//4)*n))
    return hoja
def hojas(n=64, q=5):   # hojas y pétalos que lleva el viento: ocho formas (haya, arce, roble, sauce, pétalo de rosa, de cerezo, ginkgo, helecho); arriba el haz, abajo el envés, más pálido. Punta hacia +x; el juego las tiñe
    N = n*q; g = np.linspace(-1, 1, N); X, Y = np.meshgrid(g, g); hoja = Image.new('RGBA', (n*8, n*2)); th = np.linspace(0, 2*np.pi, 400, endpoint=False); R = np.random.default_rng(5)
    def pinta(P): im = Image.new('L', (N, N)); ImageDraw.Draw(im).polygon([((x+1)*N/2, (y+1)*N/2) for x, y in P], fill=255); return im
    def husillo(L, W, p, dx=0, dien=0): u = np.linspace(0, 1, 90); w = W*np.sin(np.pi*u**p)**.9*(1+dien*(np.arange(90) % 9)/9); x = -L+2*L*u+dx; return np.r_[np.c_[x, w], np.c_[x, -w][::-1]]
    def lobulos(V): r = np.interp(np.abs((th+np.pi) % (2*np.pi)-np.pi), [a for a, _ in V], [b for _, b in V]); return np.c_[np.cos(th)*r-.12, np.sin(th)*r]
    F = [husillo(.82, .46, .8, .04, .10), lobulos([(0, .98), (.12, .62), (.2, .66), (.38, .40), (.62, .66), (.80, .86), (.94, .60), (1.1, .62), (1.32, .36), (1.75, .62), (1.98, .60), (2.25, .30), (2.8, .24), (3.15, .10)]), None, husillo(.92, .19, .9), None, None, None, None]
    u = np.linspace(0, 1, 160); w = (.12+.36*np.sin(np.pi*u**.75))*(.74+.26*np.cos(u*2*np.pi*4.5)); x = -.82+1.68*u; F[2] = np.r_[np.c_[x, w*np.clip((1-u)*9, 0, 1)**.5], np.c_[x, -w*np.clip((1-u)*9, 0, 1)**.5][::-1]]
    r = .30+.52*np.abs(np.cos(th/2))**.8; F[4] = np.c_[np.cos(th)*r-.12, np.sin(th)*r*1.12]; r = np.where(np.abs((th+np.pi) % (2*np.pi)-np.pi) < .16, .70+1.0*np.abs((th+np.pi) % (2*np.pi)-np.pi), .28+.58*np.abs(np.cos(th/2))**1.1); F[5] = np.c_[np.cos(th)*r-.06, np.sin(th)*r*.92]
    a = np.linspace(-1.15, 1.15, 120); r = 1.22*(1-.05*np.cos(a*22))*(1-.22*np.exp(-(a/.07)**2)); F[6] = np.r_[[[-.62, 0]], np.c_[-.62+np.cos(a)*r, np.sin(a)*r*.86]]
    for k in range(8):
        im = pinta(F[k]) if F[k] is not None else Image.new('L', (N, N))
        if k == 7:
            for i in range(9): x0 = -.7+i*.17; L = .42*np.sin(np.pi*(.18+.8*(i+.5)/10)); [im.paste(255, (0, 0), pinta(np.c_[x0+c*np.cos(s*1.05)-d*np.sin(s*1.05), c*np.sin(s*1.05)+d*np.cos(s*1.05)])) for s in (-1, 1) for c, d in [(lambda v: ((v[:, 0]+1)*L*.6, v[:, 1]*.6))(husillo(1, .15, .9))]]
        dr = ImageDraw.Draw(im)
        if k not in (4, 5): dr.line([((-.98+1)*N/2, N/2+N*.012), ({1: -.2, 7: .82}.get(k, -.55)*N/2+N/2, N/2)], fill=255, width=int(N*(.024 if k != 7 else .018)))
        A = np.asarray(im)/255.; D = np.asarray(im.filter(ImageFilter.GaussianBlur(N*.035)))/255.; borde = ss(.45, 1, D)
        nerv = np.exp(-(Y/.028)**2); f = {1: 5, 6: 0}.get(k, 9); lat = np.zeros_like(X)
        if k in (0, 2, 3): lat = np.exp(-((np.mod(X*4.2-np.abs(Y)*3.4, 1)-.5)/.10)**2)*.6
        if k == 1: lat = sum(np.exp(-((X+.12)*np.sin(b)-Y*np.cos(b))**2/.0011)*((X+.12)*np.cos(b)+Y*np.sin(b) > 0) for b in (.8, -.8, 1.75, -1.75))*.8
        if k == 6: q_ = np.arctan2(Y, X+.62); nerv = 0*X; lat = (.5+.5*np.cos(q_*46))*.35
        if k in (4, 5): q_ = np.arctan2(Y, X+.95); nerv = 0*X; lat = (.5+.5*np.cos(q_*40))*.16*ss(1.2, .2, np.hypot(X+.8, Y))
        if k == 7: lat = 0*X
        for cara in (0, 1):
            H = (.20*Y**2+.10*np.sin(X*2.6+k)+.07*np.sin(Y*5+X*3+k*2))*(-1 if cara else 1)+(.05*borde)+(nerv*.035+lat*.018)*(1 if cara else -1); gy, gx = np.gradient(H, 2/N); nz = 1/np.sqrt(1+gx**2+gy**2); luz = np.clip((gx*.52+gy*.52+.68)*nz, 0, 1.3)
            c = np.clip(.30+.62*luz-.20*(1-borde)+(nerv*.16+lat*.10)*(.6 if cara else 1)+.05*(X*.5+.5), 0, 1); C = np.repeat(c[..., None], 3, 2); C = C*.72+.27 if cara else C
            I = Image.fromarray((np.dstack([np.clip(C, 0, 1), A])*255+.5).astype(np.uint8), 'RGBA'); P = np.asarray(I).astype(np.float32); al = P[..., 3:]/255; P = P[..., :3]*al; s = lambda M: M.reshape(n, q, n, q, -1).mean((1, 3)); al2 = s(al); hoja.paste(Image.fromarray(np.dstack([s(P)/np.maximum(al2, 1e-3), al2*255]).clip(0, 255).astype(np.uint8), 'RGBA'), (k*n, cara*n))
    return hoja
def onda(n=256, F=8):   # frente de choque: canto vivo por fuera, volutas arrastradas por dentro y vetas radiales. Radio del frente = 0,9 de la celda
    hoja = Image.new('RGBA', (n*4, n*2)); g = np.linspace(-1, 1, n, dtype=np.float32); Y, X = np.meshgrid(g, g, indexing='ij'); r = np.hypot(X, Y)/.9; a = np.arctan2(Y, X); ca, sa = np.cos(a), np.sin(a)
    for i in range(F):
        u = (i+.5)/F; borde = 1+.016*toma(A, ca*.5+.2, sa*.5+.6, np.full_like(X, .1+u*.05)); g_ = .34*(1-u)+.10; d = (borde-r)/g_; vet = toma(B_, ca*1.3+.1, sa*1.3+.3, r*.22-u*.2); vol = toma(A, ca*.8+r*.35, sa*.8+.5, r*.6-u*.4); cola = np.clip(1-d, 0, 1)**2*(d > 0); q = cola*np.clip(.62+.38*vet+.3*vol-u*.35, 0, 1.2)+np.exp(-((r-borde+.012)/(.014+.008*(1-u)))**2)*(.95-.45*u)*np.clip(.8+.35*vet, .2, 1.2); al = np.clip(q*(1-ss(.55, 1, u)*.6), 0, 1)
        hoja.paste(foto(np.ones((n, n, 3))*al[..., None], al), ((i % 4)*n, (i//4)*n))
    return hoja
def halo(n=128): g = np.linspace(-1, 1, n); r = np.hypot(*np.meshgrid(g, g)); a = np.clip(1-r, 0, 1)**2*(1+.6*r); return foto(np.ones((n, n, 3))*a[..., None], a)
def plano(n, z, e, sd): g = np.linspace(-1, 1, n, dtype=np.float32); Y, X = np.meshgrid(g, g, indexing='ij'); return X, Y, toma(A, X*e+sd, Y*e+sd*.7, np.full_like(X, z)), toma(B_, X*e*2+sd*.3, Y*e*2+sd, np.full_like(X, z))
def quemado(n=320):   # tierra chamuscada: mancha de borde roto que se deshace en polvo, centro con ceniza y salpicaduras de hollín alrededor
    X, Y, a, b = plano(n, .3, .5, .2); _, _, a2, b2 = plano(n, .71, 1.15, 1.7); _, _, c1, c2 = plano(n, .52, 3.1, .9); r = np.hypot(X, Y); t = np.arctan2(Y, X); rg = np.random.default_rng(77)
    lob = toma(A, np.cos(t)*.42+.5, np.sin(t)*.42+.5, r*.05); vet = toma(B_, np.cos(t)*.62+.3, np.sin(t)*.62+.6, r*.35); R = r*(1+.07*lob)+.055*a+.05*b2-.035*vet*ss(.2, .8, r)
    ha = 1-ss(.30, .74, R+.05*c1); pol = (1-ss(.42, .96, R))*ss(-.9, 1.1, c1+.7*b2)*.5   # cuerpo y polvo que se aclara hacia fuera
    al = np.clip(ha*(.80+.05*b)+pol*(1-ha), 0, .9)
    for _ in range(46):   # motas lanzadas: alargadas hacia fuera, más pequeñas cuanto más lejos
        an, d = rg.uniform(0, 6.283), rg.uniform(.5, .93); q = rg.uniform(.008, .028)*(1.35-d*.7); u, v = X*np.cos(an)+Y*np.sin(an)-d, -X*np.sin(an)+Y*np.cos(an); al = np.maximum(al, (1-ss(.5, 1.25, np.hypot(u/(q*rg.uniform(1.1, 2.4)), v/q)))*rg.uniform(.35, .75))
    al = al*(1-ss(.9, .99, r)); cen = (1-ss(.05, .5, R))*ss(-.2, 1.2, c1*.6+a2*.6); col = lin('#0d0907')+(lin('#33241a')-lin('#0d0907'))*ss(-.8, 1.4, b+.5*c2)[..., None]; col = col+(lin('#7a6f66')-col)*(cen*.42)[..., None]; br = np.exp(-((R-.5)/.08)**2)*ss(.2, 1.4, c2+b); col = col+(lin('#5a3016')-col)*(br*.45)[..., None]
    return foto(col*al[..., None], al)
def mancha(n=256):   # cuatro charcos salpicados: gotas que se funden entre sí (campo de metabolas), canto redondeado y brillo; el juego los tiñe
    hoja = Image.new('RGBA', (n*2, n*2))
    for i in range(4):
        X, Y, a, b = plano(n, .1+i*.21, .42, i*.37); rg = np.random.default_rng(140+i); x0, y0 = X, Y; X = x0+.03*np.sin(y0*5+i*2)+.015*np.sin(y0*11+i); Y = y0+.03*np.sin(x0*5.5+i)+.015*np.sin(x0*10+i*3); F = (.43/np.maximum(np.hypot(X, Y), .02))**3.2
        for k in range(9+i):   # brazos: rosario de gotas que mengua hacia fuera y acaba en gota gorda
            an = (k+rg.uniform(-.3, .3))*6.283/(9+i); L = rg.uniform(.56, .84); g0 = rg.uniform(.075, .13)
            for u in np.linspace(.35, 1, 7): d = L*u; q = g0*(1.15-u*.75) if u < 1 else g0*rg.uniform(.6, .95); F = F+(q/np.maximum(np.hypot(X-np.cos(an)*d, Y-np.sin(an)*d), .01))**3.2
        for _ in range(9): an, d, q = rg.uniform(0, 6.28), rg.uniform(.7, .92), rg.uniform(.012, .035); F = F+(q/np.maximum(np.hypot(X-np.cos(an)*d, Y-np.sin(an)*d), .004))**3.2
        f = 1-np.maximum(F, 1e-6)**(-1/3.2); al = ss(0, .035, f)*(1-ss(.93, .99, np.hypot(X, Y))); h = np.sqrt(1-(1-np.clip(f/.34, 0, 1))**2)*(1+.05*np.sin(X*7+Y*4+i)*np.sin(Y*6-X*3)); gy, gx = np.gradient(h, 2/n); q = np.sqrt(1+(gx*gx+gy*gy)*.10); lz = np.clip(((gx+gy)*.17+.62)/q, 0, 1.3)
        esp = ss(.93, 1.0, lz)*al; c = .20+.62*lz+esp*.55; c = np.where(f < .05, c*.72, c); hoja.paste(foto(np.clip(c, 0, 1)[..., None]*np.ones(3)*al[..., None], al*.96), ((i % 2)*n, (i//2)*n))
    return hoja.resize((384, 384), Image.LANCZOS)
def dos(n_, m_, cuerpo, nucleo, cols):   # hoja con el cuerpo en gris (lo tiñe el juego) y, debajo, el corazón blanco
    F = len(cuerpo); fil = (F+cols-1)//cols; hoja = Image.new('RGBA', (n_*cols, m_*fil*2))
    for i in range(F):
        c, a = cuerpo[i]; hoja.paste(foto(np.clip(c, 0, 1.2)[..., None]*np.ones(3)*a[..., None], a), ((i % cols)*n_, (i//cols)*m_)); b = np.clip(nucleo[i], 0, 1); hoja.paste(foto(np.ones(b.shape+(3,))*b[..., None], b), ((i % cols)*n_, (fil+i//cols)*m_))
    return hoja
def plasma(n=512, m=128):   # chorro de energía que casa por los lados: hebras estiradas y borde deshilachado
    x = np.arange(n, dtype=np.float32)/n; y = np.linspace(-1, 1, m, dtype=np.float32); Y, X = np.meshgrid(y, x, indexing='ij'); z = np.zeros_like(X); a = toma(A, X, Y*.35+.3, z+.2); b = toma(B_, X*2, Y*.9+.1, z+.6); c = toma(B_, X, Y*1.7+.45, z+.35)
    w = .60+.17*a+.07*b; r = np.abs(Y+.05*a)/w; al = (1-ss(.55, 1.12, r))*np.clip(.62+.5*np.exp(-(c/.32)**2)+.16*b, 0, 1); h = .55+.65*np.exp(-(c/.30)**2)+.25*(1-r); w2 = .27+.085*a+.05*b; nu = (1-ss(.5, 1.25, np.abs(Y+.09*c+.03*a)/w2))+.55*np.exp(-(c/.13)**2)*(1-ss(.5, .95, r)); return dos(n, m, [(h, al)], [nu], 1)
def bola(n=128, F=8):   # esfera de energía que hierve; en bucle
    g = np.linspace(-1.12, 1.12, n, dtype=np.float32); Y, X = np.meshgrid(g, g, indexing='ij'); r = np.hypot(X, Y); C_, N_ = [], []
    for i in range(F):
        t = i/F*2*np.pi; Z = np.sqrt(np.clip(1-r*r, 0, 1)); ca, sa = np.cos(t)*.07, np.sin(t)*.07; e = .24; n1 = toma(A, X*e+ca, Y*e+sa, Z*e+.2); n2 = toma(A, X*e*1.7+n1*.05-sa, Y*e*1.7+ca, Z*e*1.7+.5); R = 1+.05*n1; al = 1-ss(.80, 1.02, r/R); hilo = .55*np.exp(-(n2/.55)**2)+.9*np.exp(-(n1/.20)**2); bor = ss(.45, .95, r)*(1-ss(.93, 1.04, r/R))
        C_.append((.42+.45*hilo+.55*bor+.18*(-X-Y), al*np.clip(.72+.3*hilo+.3*bor, 0, 1))); N_.append((np.clip(1.25-r*1.75+.25*n1, 0, 1)**1.4+hilo*.55*(1-ss(.5, .98, r))+bor*.35)*al)
    return dos(n, n, C_, N_, 4)
ARCOS = [40, 80, 120, 165, 215, 280, 350]
def afilar(im, n=192):   # la cabeza del tajo acaba en punta por fuera, no en un corte recto
    a = np.asarray(im.convert('RGBA')).astype(np.float32).copy(); q = np.arange(n)-(n-1)/2; X, Y = np.meshgrid(q, q); r = np.hypot(X, Y)/(n/2*.955); th = np.mod(-np.arctan2(Y, X)+.06, 2*np.pi)
    for f in range(a.shape[0]//n):
        an = [.42, .75, .95, 1.05, 1.1, 1.1, 1.1][f % 7]; u = np.clip(th/an, 0, 1); dentro = 1.02-.62*u**1.0; m = ss(dentro-.05, dentro+.03, r); m = np.where(th > an, 1, m); m *= ss(0, .10, th)
        for c in range(a.shape[1]//n): a[f*n:f*n+n, c*n:c*n+n, 3] *= m
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
def tajo(n=192):   # medias lunas de siete anchos (filas) y cuatro momentos (columnas); el filo está en el ángulo 0 y la cola queda atrás
    g = np.linspace(-1, 1, n, dtype=np.float32); Y, X = np.meshgrid(g, g, indexing='ij'); r = np.hypot(X, Y); an = np.degrees(np.arctan2(Y, X)); C_, N_ = [], []
    for arco in ARCOS:
        th = np.where(an > 6, an-360, an); s = 1+th/arco; q = np.clip(s, 0, 1)
        for j in range(4):
            u = j/4; ca, sa = np.cos(np.radians(an)), np.sin(np.radians(an)); fib = toma(B_, ca*.22+.4, sa*.22+.4, r*2.1+.1); gro = toma(A, ca*.5+.1, sa*.5+.2, r*.5); fue = .955+.008*gro; ta = .06+.56*q**.8*(1-.62*np.clip((q-.74)/.26, 0, 1)**2); d = (fue-r)/ta
            dentro = ss(0, .05, d)*(1-ss(.25, 1.0, d+.22*fib))*ss(.0, .03, s)*(1-ss(.97, 1.012, s+np.minimum(34, arco*.42)*np.clip(d+.10*fib, 0, 1.2)**1.25/arco)); bor = np.exp(-np.clip(d, 0, 9)*4.2); com = np.clip(1.15-ss(0, .55, u*1.25-.95*q+.45+.30*fib+.18*gro)*1.0, 0, 1) if j else 1
            C_.append((.5+.5*bor+.3*np.exp(-(fib/.3)**2), dentro*com*np.clip(.35+.75*q+.35*bor, 0, 1)*(1-.12*j))); N_.append(dentro*com*(bor*1.1*q**.8+.5*np.exp(-(fib/.16)**2)*q**1.6*(1-ss(.3, .8, d)))*(1-.2*j))
    return afilar(dos(n, n, C_, N_, 4), n)
def llama(w=128, h=160, F=12):   # lengua de fuego en bucle, base abajo en el centro (0,5 · 0,88) y punta arriba: tres hojas apiladas (cuerpo, interior y corazón) que el juego tiñe por separado
    hoja = Image.new('RGBA', (w*4, h*9)); k = 2; X, H = np.meshgrid(np.linspace(-1, 1, w*k, dtype=np.float32), 1-np.linspace(0, 1, h*k, dtype=np.float32), indexing='xy'); H = (H-.12)/.84; hs = np.clip(H, 0, 1)
    for i in range(F):
        u = i/F; n1 = toma(A, X*.16+.3, H*.34-u, np.full_like(X, .2+.0*u)); n2 = toma(B_, X*.42+.1, H*.62-u*2, np.full_like(X, .55)); n3 = toma(B_, X*.8+.6, H*.8-u*2, np.full_like(X, .8))
        x = X+hs**1.15*(.30*n1+.13*np.sin(6.283*(H*.9-u)))+.075*hs*n2; an = .60*np.sqrt(np.clip((H+.13)/.25, 0, 1))*np.clip(1-hs, 0, 1)**.78+.012; f = 1-np.abs(x)/an; q = f-ss(.18, 1.0, H)*(.42+.5*n2+.24*n3)-.16*np.abs(n3)*hs
        q = np.where((H < -.13) | (H > 1.0), -1, q)*(1-ss(.92, 1.0, H)*.7)
        for j, (a, b, e) in enumerate(((.0, .20, .42), (.26, .60, .75), (.58, .98, 1.0))):
            al = ss(a, b, q)*(1-ss(.72, 1.02, H*(1+.5*j)))*(1 if j else .96); L = np.clip((.74+.30*ss(.0, .5, q)-.10*hs+.06*n2) if j == 0 else 1+0*n2, 0, 1)**2.2; im = foto((L*al)[..., None]*np.ones(3), al).resize((w, h), Image.LANCZOS); hoja.paste(im, ((i % 4)*w, (i//4+j*3)*h))
    return hoja
def agua(n=640):   # anillo de agua que gira: lomo redondeado con hebras de corriente, cresta de espuma por fuera, salpicaduras y brillos. Radio medio = 0,76 de la mitad
    X, Y, _, _ = plano(n, .3, .5, .2); r = np.hypot(X, Y); th = np.arctan2(Y, X); C, S = np.cos(th), np.sin(th); T = lambda e, z, k=0: toma(A, C*e+k, S*e+k*.6, np.full_like(X, z)+(r-.76)*z*4)
    tw = th+ (r-.76)*2.2; C2, S2 = np.cos(tw), np.sin(tw); H = toma(B_, C2*1.1+(r-.76)*3.2, S2*1.1+(r-.76)*3.2, np.full_like(X, .37)); G = toma(A, C2*1.7+3+(r-.76)*6, S2*1.7+1, (r-.76)*7.)
    c = .76+.018*np.sin(th*3+1)+.012*np.sin(th*7+2); w = .105+.022*T(.8, .2)+.012*np.sin(th*5); d = (r-c)/w; fr = d+.42*T(1.6, .5, 2)*(d > 0)+.20*H*np.abs(d); al = 1-ss(.80, 1.0, np.abs(fr)); h = np.sqrt(np.clip(1-np.clip(np.abs(fr), 0, 1)**2, 0, 1))*(1+.10*H)+.10*G*al
    rg = np.random.default_rng(9)
    for k in range(120): an = rg.uniform(0, 6.283); rr = .76+rg.choice([-1, 1, 1])*rg.uniform(.11, .20); q = rg.uniform(.004, .012); D = np.hypot(X-np.cos(an)*rr, Y-np.sin(an)*rr)/q; m = D < 1; h = np.where(m, np.sqrt(np.clip(1-D*D, 0, 1))*.5, h); al = np.maximum(al, (1-ss(.75, 1, D))*.95)
    gy, gx = np.gradient(h, 2/n); q = np.sqrt(1+(gx*gx+gy*gy)*.012); lz = np.clip(((gx+gy)*.055+.70)/q, 0, 1.25); base = np.interp(lz, [.1, .45, .75, 1.0, 1.2], [0, 1, 2, 3, 4]); pal = [lin(c_) for c_ in ('#04395e', '#0b6fae', '#27a5e0', '#86dcfb', '#ffffff')]; col = np.stack([np.interp(base, range(5), [p_[k] for p_ in pal]) for k in range(3)], -1)
    esp = np.clip(ss(.30, .95, fr)*ss(-.35, .55, H+.55*T(2.2, .8, 5)), 0, 1)*.95+ss(.62, .95, G)*.35*al+ss(1.02, 1.16, lz)*.8; esp = np.clip(esp, 0, 1)[..., None]; col = col*(1-esp)+lin('#f4fcff')*esp
    a_ = al*np.clip(.72+.28*np.abs(fr)+esp[..., 0]*.3, 0, 1); return foto(col*a_[..., None], a_).resize((512, 512), Image.LANCZOS)
def aro(n=560, F=4):   # aro de fuego: base encendida y lenguas peinadas hacia fuera y en el sentido del giro (cuatro momentos, 2×2). Radio de la base = 0,68 de la mitad
    hoja = Image.new('RGBA', (768, 768)); X, Y, _, _ = plano(n, .3, .5, .2); r = np.hypot(X, Y); th = np.arctan2(Y, X)
    for i in range(F):
        z = i*.23; u = (r-.68)/.27; tw = th-np.clip(u, -.4, 1.2)*.42+z*.35; C, S = np.cos(tw), np.sin(tw); N1 = toma(A, C*1.25+3, S*1.25+u*.10, np.full_like(X, z)); N2 = toma(B_, C*2.1+1, S*2.1, u*.55-z*2); N3 = toma(B_, C*4.2+2, S*4.2+5, u*.9-z*3)
        alto = np.clip(.56+.30*N1+.10*N2, .16, 1.0); q = np.where(u > 0, u/alto, -u/.30); den = 1-q+.34*N2*np.clip(q, 0, 1)+.20*N3*np.clip(q*1.3, 0, 1); den = np.clip(den, 0, 1.2)*(1-ss(.93, .995, r)); T = np.clip(den*(.92+.14*N3), 0, 1.1)
        al = ss(.05, .42, den); col = calor(np.clip(.16+.86*T**1.05, 0, 1)); hoja.paste(foto(col*al[..., None], al*np.clip(.35+T, 0, 1)).resize((384, 384), Image.LANCZOS), ((i % 2)*384, (i//2)*384))
    return hoja
def portal(n=640):   # remolino espeso: brazos en relieve que caen hacia un centro de luz y labio de gotas gruesas. Radio del labio = 0,82 de la mitad
    X, Y, _, _ = plano(n, .3, .5, .2); r = np.hypot(X, Y)+1e-4; th = np.arctan2(Y, X); lr = np.log(r+.07); tw = th+lr*2.6; C, S = np.cos(tw), np.sin(tw); w1 = toma(A, C*.22+lr*.10, S*.22+.3, lr*.16+.4); w2 = toma(B_, C*.40+.7, S*.40+lr*.2, lr*.3)
    brazo = np.sin(tw*4+w1*1.1)*.5+.5; h = brazo**1.4*.95+.20*w1+.09*w2; h = h*np.clip(r/.32, .15, 1)-.55*(1-ss(0, .75, r))
    e = .82+.030*np.sin(th*5+1)+.022*np.sin(th*9+2)+.016*np.sin(th*14+4)+.012*w1; d = (r-e)/.085; lab = np.sqrt(np.clip(1-d*d, 0, 1)); al = 1-ss(.88, 1.0, d); h = np.where(np.abs(d) < 1, np.maximum(h*.6, lab*1.15), h)
    gy, gx = np.gradient(np.clip(h, -1.5, 2.2), 2/n); lz = np.clip(.52+(gx+gy)*.05, 0, 1.25); v = np.clip(.14+.46*h+.42*(lz-.5)+.62*(1-ss(.0, .42, r)), 0, 1); pal = [lin(c_) for c_ in ('#0d2a08', '#256414', '#4fae1c', '#9fe834', '#e9ffa0', '#ffffff')]; col = np.stack([np.interp(v*5, range(6), [p_[k] for p_ in pal]) for k in range(3)], -1)
    bri = (ss(.93, 1.12, lz)*.8)[..., None]; col = col*(1-bri)+lin('#fbffe0')*bri; return foto(col*al[..., None], al).resize((512, 512), Image.LANCZOS)
def celdas(x, y, paso, sd, W=None):   # paredes entre pompas: 1 en la pared, 0 en el centro de cada celda (W: ancho con el que casa por los lados)
    from scipy.spatial import cKDTree
    rg = np.random.default_rng(sd); w, h = W or float(x.max()+paso*2), float(y.max()+paso*2); P = np.stack([rg.uniform(0, w, int(w*(h+paso*2)/paso**2)), rg.uniform(-paso, h, int(w*(h+paso*2)/paso**2))], 1)
    Q = np.concatenate([P, P+[w, 0], P-[w, 0]]) if W else P; d, _ = cKDTree(Q).query(np.stack([x.ravel(), y.ravel()], 1), k=2); return np.exp(-((d[:, 1]-d[:, 0])/paso/.16)).reshape(x.shape)
def encaje(den, x, y, sd, W=None, k=1):   # espuma de mar: maciza donde den vale 1 y calada en pompas cada vez más finas según baja
    g, f = celdas(x, y, 30*k, sd, W), celdas(x, y, 12*k, sd+1, W); a = np.clip(den*1.5-.62, 0, 1)+np.clip(den*1.7, 0, 1)*g**(1.9-1.3*den)+np.clip(den*1.4-.18, 0, 1)*.7*f**(1.7-den); return np.clip(a, 0, 1)*ss(0, .16, den)
def espuma():   # arriba, cuatro crestas de ola (256×160, rompen hacia arriba); abajo, franja de 1024×96 que casa por los lados: borde pegado al casco en y=0
    hoja = Image.new('RGBA', (1024, 256))
    for i in range(4):   # borreguillo de temporal: un frente que rompe a trozos y detrás un encaje de espuma que se estira, se abre en pompas y se deshace en islas sueltas, sin contorno
        y, x = np.mgrid[0:160, 0:256].astype(np.float32); u = (x-128)/124; o = np.zeros_like(x); f = lambda V, a, b, c, e=0: toma(V, x/256*a+b+i*.31, y/256*e+.2, o+c+i*.17); n0, n1, n2 = f(A, .42, 0, .2), f(A, 1.2, .4, .7), f(A, 1.5, .1, .4, 1.1); n3 = f(B_, 2.4, .6, .3, 1.7)
        yc = 40+15*n0+9*np.sin(u*2.1+i*1.7)+18*u*u*(.4+.25*i)+6*n1+2.4*f(B_, 2.6, .3, .5); an = np.clip(1-np.abs(u+.12*n2)**2.2, 0, 1)*ss(0, .3, 1-np.abs(u)); d = y-yc+4*n3*(y > yc); rot = ss(-.5, .42, n1+.5*n0)
        den = np.where(d < 0, np.exp(-(d/2.4)**2), 1)*np.clip((.62*np.exp(-np.clip(d, 0, None)/(5+9*rot))+(.34+.36*rot)*np.exp(-np.clip(d, 0, None)/(26+30*rot)))*(.72+.75*n2+.35*n3), 0, .95)*an**.8*(1-ss(110, 150, y+10*n2)); a = encaje(den, x*1.05+9*n2+300*i, y*.72+9*n1+60, 700+i*5, k=.62)
        filo = np.exp(-(np.where(d < 0, d/1.6, d/3.4))**2)*(.2+.8*rot)*an; a = np.clip(a*.92+.75*filo, 0, 1); c = .82+.18*np.clip(den+filo, 0, 1); hoja.paste(foto(np.stack([c*.89, c*.975, c], -1)*a[..., None], a), (i*256, 0))
    y, x = np.mgrid[0:96, 0:1024].astype(np.float32); q = x/1024*2*np.pi; n = toma(A, np.cos(q)*.42+.5, np.sin(q)*.42+.5, y/256); m = toma(B_, np.cos(q)*1.3+.5, np.sin(q)*1.3+.5, y/200); an = 46+22*n+13*m; den = np.clip(1-y/np.clip(an+14, 26, 94), 0, 1)**.7*(1-ss(70, 95, y))*np.clip(.60+.10*n+.09*m, .38, .86)*ss(-1, 5, y)
    a = encaje(den, x+3*np.sin(q*5), y+5*n+8, 790, 1024); c = .84+.16*den; hoja.paste(foto(np.stack([c*.9, c*.98, c], -1)*a[..., None], a*(.6+.4*den)), (0, 160)); return hoja
def boca(w=192, h=128, F=6):   # fogonazo de boca hacia +x (sale de 0,1 · 0,5): chorro central, dos lenguas a los lados y gas que se abre. Fila de arriba el cuerpo en gris, la de abajo el corazón blanco
    C_, N_ = [], []; y, x = np.mgrid[0:h, 0:w].astype(np.float32); X, Y = (x-w*.1)/(w*.9), (y-h/2)/(h/2)
    for j in range(F):
        u = j/(F-1); av = .5+.5*min(1, u*2.2); n = toma(A, X*.7-u*.35, Y*.55+.4, np.full_like(X, .2+u*.25)); m = toma(B_, X*1.6-u*.8, Y*1.1+.2, np.full_like(X, .6+u*.3)); d = np.zeros_like(X); co = np.zeros_like(X)
        for an, L, g in ((0, .98, .17), (.62, .58, .11), (-.62, .58, .11), (.27, .80, .085), (-.30, .74, .085)):
            c, s = np.cos(an), np.sin(an); p, q = (X*c+Y*s*.62)/(L*av), (-X*s+Y*c*.62)+.05*n*X*2; an_ = g*np.clip(p*5, 0, 1)**.7*np.clip(1-p, 0, 1)**.62*(1+.30*n+.10*m); d = np.maximum(d, np.where((p > 0) & (p < 1), 1-ss(.35, 1.05, np.abs(q)/np.maximum(an_, 1e-3)), 0)*(1-.35*p)); co = np.maximum(co, np.where((p > 0) & (p < 1), np.exp(-(q/np.maximum(an_*.42, 1e-3))**2)*np.clip(1-p*1.15, 0, 1), 0))
        gas = np.exp(-(((X-.12-.2*u)/(.14+.26*u))**2+(Y/(.34+.5*u))**2))*np.clip(.62+.8*n+.3*m, 0, 1)*(1-u)**.5*(.5+.5*u); com = np.clip(1.3-u*.95+(.12+.42*u)*m+.3*n*u-.2*X*u, 0, 1)*(1 if u < .3 else np.clip(1.5-u*1.35, 0, 1)); al = np.clip(np.maximum(d, gas*.75), 0, 1)*com; C_.append((.62+.30*d+.22*np.clip(m, -1, 1), al)); N_.append(co*com*(1-u*.7))
    hoja = Image.new('RGBA', (w*F, h*2))
    for j in range(F): c, a = C_[j]; c = np.clip(c, 0, 1); hoja.paste(foto(np.repeat((c**1.6*a)[..., None], 3, -1), a), (j*w, 0)); a = np.clip(N_[j], 0, 1); hoja.paste(foto(np.repeat(a[..., None], 3, -1), a), (j*w, h))
    return hoja
def impacto(n=128, F=6):   # golpe recibido, empuja hacia +x: estallido de lenguas gruesas y afiladas, de largo desigual, que se abre, se vacía por dentro y se suelta en gajos. Tres variantes: cada una, fila de cuerpo gris y fila de corazón blanco
    g = np.linspace(-1, 1, n, dtype=np.float32); Y, X = np.meshgrid(g, g, indexing='ij'); r, an = np.hypot(X, Y), np.arctan2(Y, X); hoja = Image.new('RGBA', (n*F, n*6))
    for v in range(3):
        rg = np.random.default_rng(910+v); N = 7+v; L = [(a+rg.uniform(-.22, .22), rg.uniform(.55, .98)*(1 if np.cos(a) > .3 else .8), rg.uniform(.30, .46)) for a in np.arange(N)*2*np.pi/N]
        for j in range(F):
            u = j/(F-1); ab = .55+.45*(1-(1-u)**2.4); m = toma(B_, X*1.1+v*.3, Y*1.1+.3, np.full_like(X, .3+u*.3)); e = toma(A, X*.5+.2+v*.4, Y*.5+.6, np.full_like(X, .5+u*.2)); borde = np.zeros_like(X)
            for a, l, w in L:
                q = np.abs(np.arctan2(np.sin(an-a+.22*e*r), np.cos(an-a+.22*e*r))); borde = np.maximum(borde, l*ab*np.clip(1-q/w, 0, 1)**1.1)
            borde = np.maximum(borde, .32*ab); hue = max(0, u-.24)*.86*ab; s = r/(borde+1e-3); d = 1-ss(.86, 1.04, s+.10*m); hh = ss(hue-.05, hue+.07, r+.09*m+.05*e) if j else 1; al = np.clip(d*hh*(1-ss(.86, 1.3, u+.22*m)), 0, 1); c = np.clip(.98-.42*s+.10*m, 0, 1)*(1-.35*u)
            hoja.paste(foto(np.repeat((c**1.5*al)[..., None], 3, -1), al), (j*n, v*2*n)); k = np.clip(al*np.clip(1.25-1.15*s-.55*u, 0, 1)*1.5, 0, 1); hoja.paste(foto(np.repeat(k[..., None], 3, -1), k), (j*n, (v*2+1)*n))
    return hoja
def luna(n=512):   # luna llena de frente: mares, cráteres con su anillo y luz de arriba a la izquierda
    g = np.linspace(-1.04, 1.04, n*2, dtype=np.float32); Y, X = np.meshgrid(g, g, indexing='ij'); r = np.hypot(X, Y); Z = np.sqrt(np.clip(1-r*r, 0, 1)); rg = np.random.default_rng(77)
    mar = ss(-.05, .55, toma(A, X*.34+.31, Y*.34+.62, Z*.34+.2)+.35*toma(B_, X*.5+.1, Y*.5+.4, Z*.5)); h = .0035*toma(B_, X*1.1+.3, Y*1.1+.1, Z*1.1)+.012*toma(A, X*.8, Y*.8, Z*.8)-.02*mar; claro = np.zeros_like(X)
    for i in range(170):
        q = .017+.15*rg.random()**4.2; a, d = rg.uniform(0, 2*np.pi), rg.random()**.5*.97; cx, cy = np.cos(a)*d, np.sin(a)*d; cz = np.sqrt(max(0, 1-d*d)); s = np.sqrt((X-cx)**2+(Y-cy)**2+(Z-cz)**2)/q; s = s*(1+.10*toma(B_, X*3+i*.1, Y*3, Z))
        h += q*(-.42*(1-ss(.15, .95, s))+.30*np.exp(-((s-1)/.17)**2)+.10*np.exp(-(s/.17)**2)*(q > .06)); claro += (np.exp(-((s-1)/.5)**2)*.18+(np.exp(-s*.55)*np.clip(np.cos(np.arctan2(Y-cy, X-cx)*(9+i % 5)+i), 0, 1)**3*.55 if q > .07 else 0))
    gy, gx = np.gradient(h, 2.08/(n*2)); nx, ny = X-gx*.5, Y-gy*.5; lu = np.clip((-.42*nx-.46*ny+.80*Z)/np.sqrt(nx*nx+ny*ny+Z*Z+1e-4)*1.18, 0, 1.2)
    v = (.20+.88*lu)*(1-.55*mar+.35*np.clip(claro, 0, .8)); v = v*(.80+.20*Z**.5); al = 1-ss(.985, 1.002, r); col = np.stack([v**1.05*.93, v*.93, np.clip(v*.90+.09, 0, 2)], -1); return foto(np.clip(col*.86, 0, 1)*al[..., None], al).resize((n, n), Image.LANCZOS)
def magma(n=512):   # baldosa que casa por los cuatro lados: corteza de basalto en placas y lava que asoma por las juntas. Al lado, solo la lava (para encenderla y apagarla)
    from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter as gf
    N = n*2; rg = np.random.default_rng(612); q = np.arange(N, dtype=np.float32)*(512/N); X, Y = np.meshgrid(q, q); c, s = np.cos, np.sin; w = 2*np.pi/512
    def ru(V, f, z): u = lambda a, k: toma(V, .5+c(a*w)*f, .5+s(a*w)*f, np.full_like(a, z+k)); return .7*(u(X, 0)*c(Y*w)+u(Y, .3)*c(X*w)+.35*u(X+Y, .6))
    n1, n2 = ru(A, .5, .1), ru(B_, 1.4, .4); X1, Y1 = X+8*n1+1.1*n2, Y+8*ru(A, .5, .7)+1.1*ru(B_, 1.4, .8); P = np.stack([X1.ravel() % 512, Y1.ravel() % 512], 1)
    def cel(k): t = cKDTree(rg.uniform(0, 512, (k, 2)), boxsize=512); d, i = t.query(P, k=2); return (d[:, 1]-d[:, 0]).reshape(N, N), i[:, 0].reshape(N, N)
    g1, i1 = cel(58); g2, _ = cel(300); anc = 5+5*np.clip(.5+.5*n1, 0, 1); junta = 1-ss(anc*.35, anc, g1); fina = (1-ss(.6, 2.6, g2))*ss(-.1, .9, n1+.4*n2)*.75; lava = np.clip(junta+fina, 0, 1)
    alto = ss(0, 26, g1)*(.75+.25*rg.random(58)[i1])*5+ss(0, 9, g2)*1.3+.7*n2+.35*rg.normal(size=(N, N)); alto = gf(alto, .8, mode='wrap'); gx, gy = np.roll(alto, -1, 1)-np.roll(alto, 1, 1), np.roll(alto, -1, 0)-np.roll(alto, 1, 0)
    lz = np.clip(.5+(gx+gy)*.42, 0, 1.4); rosa = lin('#4a302b')*(.35+.9*lz)[..., None]*(.8+.25*rg.random(58)[i1])[..., None]; hal = gf(lava, 9, mode='wrap')*1.5; rosa = rosa+lin('#ff4a12')*np.clip(hal, 0, 1)[..., None]*.42
    t = np.clip(.34+.36*lava*(.8+.3*n1)+.05*n2, .3, .9); L = calor(t); col = rosa*(1-lava)[..., None]+L*lava[..., None]; uno = np.ones((N, N)); a2 = np.clip(lava+hal*.55, 0, 1); L2 = calor(np.clip(.36+.36*lava, 0, 1))
    hoja = Image.new('RGBA', (n*2, n)); hoja.paste(foto(col, uno).resize((n, n), Image.LANCZOS), (0, 0)); hoja.paste(foto(L2*a2[..., None], a2).resize((n, n), Image.LANCZOS), (n, 0)); return hoja
if __name__ == '__main__':
    d = sys.argv[1]; cual = sys.argv[2:] or ['fuego', 'energia', 'humo', 'onda', 'halo', 'quemado', 'mancha']
    for k in cual: h = globals()[k](); h.save('%s/fx-%s.webp' % (d, k), quality=84, method=6, alpha_quality=88); print(k, h.size)
