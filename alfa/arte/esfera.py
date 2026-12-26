"""Bola blindada de Wrecking Ball rodando hacia +x (fx-esfera.webp: 6 × 2 celdas de 160 px, 12 fases que cubren 120° de vuelta y se repiten).
La luz viene de arriba, sin lado: el brillo y la sombra los pone el juego, que gira la hoja según el rumbo.   python -B esfera.py salida.png"""
import sys, math, numpy as np
from PIL import Image
N, SS = 160, 3; M = N*SS; C = M/2; R = M*.47
yy, xx = np.mgrid[0:M, 0:M]; X = (xx+.5-C)/R; Y = (yy+.5-C)/R; r2 = X*X+Y*Y; Z = np.sqrt(np.clip(1-r2, 0, 1))
sm = lambda a, b, v: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a), 0, 1))
RG = np.random.default_rng(5); NOI = RG.random((64, 128))
def noise(u, v, s):
    a, b = (u*s) % 128, (v*s) % 64; i, j = a.astype(int), b.astype(int); fa, fb = a-i, b-j; g = lambda p, q: NOI[q % 64, p % 128]
    return (g(i, j)*(1-fa)+g(i+1, j)*fa)*(1-fb)+(g(i, j+1)*(1-fa)+g(i+1, j+1)*fa)*fb
P = 2*math.pi/3
def dise(th, y):   # altura, color y emisión en el punto de ángulo th alrededor del eje y altura y (−1..1) a lo largo de él
    lat = np.arcsin(np.clip(y, -1, 1)); al = np.abs(lat); q = th % P; c = np.cos(lat)
    seam = lambda d, w: 1-sm(w*.4, w, np.abs(d))
    h = np.zeros_like(y); col = np.ones(y.shape+(3,))*np.array([.70, .75, .81]); em = np.zeros_like(y)
    def pon(m, k): col[:] = col*(1-m[..., None])+np.array(k)*m[..., None]
    # banda de rodadura: caucho con tacos en espiga
    b = 1-sm(.20, .225, al); taco = sm(-.15, .25, np.sin(th*18+al*14)); pon(b, (.17, .19, .23)); h += b*(-.05+.045*taco); pon(b*(1-taco)*.7, (.06, .07, .09))
    bor = np.exp(-((al-.245)/.022)**2); h += bor*.03; pon(np.clip(bor*1.3, 0, 1)*.85, (.95, .55, .13))
    # placas: dos por periodo, con junta, canto biselado y remaches
    pl = sm(.27, .285, al)*(1-sm(.93, .945, al)); d2 = ((q+.15) % (P/2))-P/4; j = P/4-np.abs(d2); js = seam(j*c, .035); jm = seam(al-.61, .03)*pl; ju = np.clip(js*pl+jm, 0, 1); h += .035*pl*(1-ju); pon(ju*.9, (.10, .13, .19))
    alt = ((np.floor(((q+.15) % P)/(P/2))+(al > .61)) % 2)*pl; pon(alt*.55, (.52, .58, .67)); pon(pl*sm(.6, .9, noise(th*8+3, y*20+9, 5))*.25, (.42, .46, .54))
    for la in (.36, .53, .70, .86):
        for s in (-1, 1): dd = np.hypot((d2-s*(P/4-.13/np.cos(la)))*c, al-la); m = 1-sm(.022, .034, dd); h += .03*m*pl; pon(m*pl*.8, (.88, .92, .97)); pon((1-sm(.034, .05, dd))*(1-m)*pl*.5, (.2, .24, .3))
    # faros: uno por lado y periodo
    dd = np.hypot((((q-.30+P/2) % P)-P/2)*c, al-.45); a = 1-sm(.115, .13, dd); f = 1-sm(.075, .09, dd); h += .05*a-.02*f; pon(a, (.16, .19, .26)); pon(f, (1, .82, .32)); em += f
    # franja de aviso en una de cada dos placas de fuera
    dk = np.abs(d2) < P/4-.2; w = pl*(alt < .5)*sm(.68, .69, al)*(1-sm(.80, .81, al))*sm(0, .02, P/4-.22-np.abs(d2)); pon(w, (.96, .60, .14)); pon(w*(np.sin(th*26+al*26) > .15), (.13, .14, .18))
    # bujes de los lados
    e = np.hypot(np.cos(th), np.sin(th)); rr = c; hub = sm(.945, .955, al); h += hub*.05; pon(hub, (.95, .55, .13)); m = sm(1.19, 1.21, al); pon(m, (.2, .23, .3)); h -= m*.02; m = 1-sm(.045, .06, np.abs(c-.47)); pon(m*hub, (.6, .32, .07))
    for k in range(6): a0 = k*math.pi/3; dd = np.hypot(c*np.cos(th)-.27*math.cos(a0), c*np.sin(th)-.27*math.sin(a0)); m = (1-sm(.05, .065, dd))*(al > .9); pon(m, (.93, .95, 1)); h += .03*m
    return h, col, em
def foto(fase):
    ph = fase*P/12; H = lambda x, y, z: dise(np.arctan2(x, z)-ph, y)
    h, col, em = H(X, Y, Z); e = .006
    def des(ax, ay): x, y = X+ax, Y+ay; q = x*x+y*y; z = np.sqrt(np.clip(1-q, 0, 1)); return H(x, y, z)[0]
    gx = (des(e, 0)-des(-e, 0))/(2*e); gy = (des(0, e)-des(0, -e))/(2*e); f = np.clip(Z*2.2, 0, 1); nx, ny, nz = X-gx*f*.9, Y-gy*f*.9, Z+.03; l = np.sqrt(nx*nx+ny*ny+nz*nz); nx, ny, nz = nx/l, ny/l, nz/l
    dif = .26+.86*np.clip(nz, 0, 1)**.9; esp = np.clip(nz, 0, 1)**26*.20; reb = np.exp(-((1-Z)/.12)**2)*0
    out = col*dif[..., None]+esp[..., None]+em[..., None]*np.array([.35, .2, .02]); ri = sm(.955, .985, np.sqrt(r2)); out = out*(1-ri[..., None])+np.array([.05, .07, .13])*ri[..., None]
    a = 1-sm(1.0, 1.012, np.sqrt(r2)); im = np.dstack([np.clip(out, 0, 1)**(1/1.12)*255, a*255]).astype('uint8'); return Image.fromarray(im, 'RGBA').resize((N, N), Image.LANCZOS)
o = Image.new('RGBA', (N*6, N*2))
for i in range(12): o.paste(foto(i), (i % 6*N, i//6*N))
o.save(sys.argv[1])
