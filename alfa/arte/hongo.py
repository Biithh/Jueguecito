"""Hoja fx-hongo.webp: la nube de la Bomba del Champiñón vista desde arriba, calculada en volumen como fx-fuego (efectos.py). Una rosca de humo que se enrolla hacia fuera y, en el centro, una calavera hundida en la propia nube, con el fuego verde asomando por las grietas.
python -B hongo.py salida.png [celda] [fotogramas sueltos i,j…] → 4×4 fotogramas (0-1 de la vida); guardar en webp con quality=88, method=6"""
import sys, numpy as np; from PIL import Image; from concurrent.futures import ProcessPoolExecutor
from efectos import A, B_, toma, ss, lin, luces, funde, foto
VERDE = [(0, '#03150b'), (.25, '#0b5a2a'), (.5, '#1fc45a'), (.72, '#86f7a4'), (.9, '#dcffe2'), (1, '#ffffff')]
def brasa(t): return np.stack([np.interp(t, [a for a, _ in VERDE], [lin(c)[k] for _, c in VERDE]) for k in range(3)], -1)
RS = np.random.default_rng(21); BO = []   # bolas de humo que forman la rosca: ángulo, giro alrededor del tubo, radio y prisa
for k in range(15): BO.append((k/15*2*np.pi+RS.uniform(-.12, .12), RS.uniform(-.2, .5), RS.uniform(.19, .235), 0))
for k in range(34): BO.append((k*2.39996, RS.uniform(-1.3, 1.5), RS.uniform(.10, .165), 1))
for k in range(60): BO.append((k*2.39996+1, RS.uniform(-1.5, 1.7), RS.uniform(.05, .095), 2))
def cuadro(a):
    i, n, m = a; u = (i+.4)/16; g = np.linspace(-1, 1, n, dtype=np.float32); zz = np.linspace(.60, -.30, m, dtype=np.float32); Y, X, Z = np.meshgrid(g, g, zz, indexing='ij')
    R = .16+.68*(1-(1-u)**2.6); r = np.hypot(X, Y); e = .44/(.4+R); n1 = toma(A, X*e+.31, Y*e+.62, Z*e+u*.10); n2 = toma(B_, X*e*2.2+.4, Y*e*2.2+.1, Z*e*2.2+u*.22); n3 = toma(B_, X*e*5+.7, Y*e*5+.3, Z*e*5+u*.3)
    f = np.full_like(X, -1.); wx, wy, wz = (X+n1*.022*R+n2*.014*R, Y+n2*.022*R-n1*.014*R, Z+n1*.02*R)
    def bola(x, y, z, q, ex=1, ey=1, ez=1):
        ix, iy = (slice(*np.searchsorted(g, (c-q*1.9*k, c+q*1.9*k))) for c, k in ((x, ex), (y, ey))); w = (iy, ix)
        if ix.stop > ix.start and iy.stop > iy.start: d = q-np.sqrt(((wx[w]-x)/ex)**2+((wy[w]-y)/ey)**2+((wz[w]-z)/ez)**2); o = f[w]; h = np.clip(.5+.5*(d-o)/(.05*R), 0, 1); f[w] = o+(d-o)*h+.05*R*h*(1-h)*.6
    sube = .10*R; ab = 1+.10*ss(.4, 1, u)
    for an, po, q, cl in BO:   # la rosca se enrolla: cada bola sube por dentro y cae por fuera
        p = po-u*1.5+(3.1 if po-u*1.5 < -1.6 else 0); rt = (0, .15, .23)[cl]; rr = R*ab*(.72+rt*np.sin(-p)); bola(np.cos(an+u*.12)*rr, np.sin(an+u*.12)*rr, sube-.06*R+R*rt*np.cos(p)*(1 if cl else .1), R*q*(1+.05*np.sin(an*3+u*9)))
    q = ss(.10, .26, u)*(1-ss(.64, .9, u)); c = f.copy(); f[:] = -1; cr = R*(.9+.1*q)   # la calavera, en la copa del centro
    bola(0, -.12*cr, .06*cr, .37*cr, 1, .96, 1)
    for L in (-1, 1): bola(L*.21*cr, .10*cr, .12*cr, .17*cr); bola(L*.13*cr, -.20*cr, .26*cr, .15*cr, 1.1, .7); bola(L*.15*cr, .34*cr, .02*cr, .13*cr, .9, 1.3)
    bola(0, .20*cr, .10*cr, .19*cr, 1.1, .9); bola(0, .53*cr, .03*cr, .18*cr, 1.2, .75); cal = f+R*(.010*n2+.004*n3); K = m//4; x, y = wx[:, :, K:K+1]/cr, wy[:, :, K:K+1]/cr; alto = ss(-.10*R, .08*R, Z)
    def cueva(cx, cy, a, b, t=0): c0, s0 = np.cos(t), np.sin(t); dx, dy = x-cx, y-cy; return 1-np.sqrt(((dx*c0+dy*s0)/a)**2+((dy*c0-dx*s0)/b)**2)
    hue = np.maximum(cueva(-.165, -.045, .118, .094, .42), cueva(.165, -.045, .118, .094, -.42)); hue = np.maximum(hue, np.maximum(cueva(-.034, .11, .030, .062, .4), cueva(.034, .11, .030, .062, -.4))); bo = cueva(0, .375, .19, .165); arco = .165*np.sqrt(np.clip(1-(x/.19)**2, 0, 1))
    di = np.abs(((x*11+.5) % 1)-.5)*2; die = np.clip((.74-di)*5, 0, 1)*np.clip(1.15-(x/.20)**2, 0, 1); tapa = np.maximum(np.clip((.375-arco+.095-y)*60, 0, 1), np.clip((y-.375-arco+.075)*60, 0, 1))*die; bo = bo*(1-tapa)-.5*tapa; hue = np.maximum(hue, bo)   # boca abierta con dientes arriba y abajo
    hond = ss(0, .22, hue)*q*alto; cal = cal-hond*cr*.5; sue = np.minimum(R*(.10+.05*n2)-np.abs(Z+.16*R), R*.60-r); f = np.maximum(np.maximum(c+R*(.014*n2+.004*n3), cal), sue)   # bajo todo, un lecho de humo ardiendo
    gy, gx, gz = np.gradient(f, g[1]-g[0], g[1]-g[0], zz[1]-zz[0]); lam = np.clip((gx*.52+gy*.52-gz*.68)/np.sqrt(gx*gx+gy*gy+gz*gz+1e-6), 0, 1)
    com = ss(.5, 1, u); D = ss(0, .03+.10*u, f)*np.clip(1-com*(1.2+.9*n1+.5*n2), 0, 1)*(1-ss(.5, .95, u)*ss(.6*R, .05*R, r)*.9)*(1-ss(.93, .995, r))
    cie, so = luces(D, 24/m*2.2); ao = ss(-.12*R, .30*R, Z); hum = lin('#12382e')*(.10+.95*ao)[..., None]*cie[..., None]+lin('#a8d08e')*1.12*(so*(.05+.95*lam**1.35)*(.25+.75*ao)*(1+.16*n1))[..., None]
    valle = ss(.70*R, .52*R, r)*ss(.10*R, -.06*R, Z)*(1-ss(.45, .85, u))*ss(.05, .2, u)   # lumbre en el foso entre la calavera y la rosca
    gri = np.clip(1-f/(.035*R), 0, 1)*np.clip(-n2*.5-n1*.3, 0, 1)*ss(.22*R, -.1*R, Z)*(1-ss(.35, .75, u)); T = np.clip(1.2-u*4+.22*n1+.18*n2-(r/R)*.3, 0, 1)*ss(.30, .08, u)+valle*(1-hond)*(.44+.24*n2+.10*n3)+gri*.6+0; T = np.clip(T, 0, 1)
    bri = ss(.06, .42, T)[..., None]; C = hum*(1-bri)+brasa(T)*(1.0+1.5*T[..., None])*bri; rgb, al = funde(D, C, 46/m*2.2)
    glo = (hond*np.clip(hue, 0, 1)).max(2)*(1-ss(.6, .9, u)); fon = brasa(np.clip(.02+.80*ss(.22, .95, glo)+.05*n2[:, :, m//2]*glo, 0, 1))*(1+ss(.5, 1, glo))[..., None]; w = ss(.02, .16, glo)*.94; rgb = rgb*(1-w[..., None]); al = al*(1-w); rgb = rgb+fon*w[..., None]; al = al+w   # y el fondo de los huecos arde aunque ahí falte humo
    na = (np.maximum(cueva(-.034, .11, .030, .062, .4), cueva(.034, .11, .030, .062, -.4))*alto).max(2); rgb = rgb*(1-.93*ss(0, .25, na)*q)[..., None]   # la nariz, negra: que ardan solo ojos y boca
    v = 1-ss(.78, 1, u); return i, np.asarray(foto((1-np.exp(-1.35*rgb))*v, al*v))
if __name__ == '__main__':
    n = int(sys.argv[2]) if len(sys.argv) > 2 else 320; I = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else range(16); hoja = Image.new('RGBA', (n*4, n*4))
    with ProcessPoolExecutor(3) as ex:
        for i, im in ex.map(cuadro, [(i, n, max(40, n*72//320)) for i in I]): hoja.paste(Image.fromarray(im, 'RGBA'), ((i % 4)*n, (i//4)*n))
    hoja.save(sys.argv[1])
