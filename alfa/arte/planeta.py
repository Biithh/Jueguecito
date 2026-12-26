# planeta.py : python -B planeta.py carpeta → planeta.png (superficie vista desde el polo, sin luz: el juego la hace girar),
# sombra.png (luz fija: noche, atmósfera y brillo del mar) y luna.png (luna con cráteres). Todo calculado con numpy.
import sys, numpy as np
from PIL import Image
D = sys.argv[1]; R0 = np.random.default_rng(7)
def ruido(P, f, sd):   # ruido de valor en 3D, suave
    r = np.random.default_rng(sd); T = r.random((64, 64, 64)); Q = P*f+r.random(3)*50; I = np.floor(Q).astype(int); F = Q-I; F = F*F*F*(F*(F*6-15)+10); I &= 63; o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): o = o+T[(I[..., 0]+a) & 63, (I[..., 1]+b) & 63, (I[..., 2]+c) & 63]*np.abs(1-a-F[..., 0])*np.abs(1-b-F[..., 1])*np.abs(1-c-F[..., 2])
    return o*2-1
def fbm(P, f, sd, n=6, g=.52): return sum(ruido(P, f*2.03**k, sd+k)*g**k for k in range(n))/sum(g**k for k in range(n))
def ss(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def ramp(x, S):
    xs = [s[0] for s in S]; C = np.array([[int(s[1][i:i+2], 16) for i in (1, 3, 5)] for s in S], float); return np.stack([np.interp(x, xs, C[:, k]) for k in range(3)], -1)
def esfera(N, m=1.01):
    v = (np.arange(N)+.5)/N*2*m-m; X, Y = np.meshgrid(v, v); r = np.hypot(X, Y); Z = np.sqrt(np.clip(1-r*r, 0, 1)); return np.stack([X, Y, Z], -1), r, np.clip((1-r)*N/2/m+.5, 0, 1)
def planeta(N):
    P, r, al = esfera(N); W = np.stack([fbm(P, 1.7, 100+k*9, 4) for k in range(3)], -1); Q = P+W*.55
    h = fbm(Q, 1.9, 11, 9, .55)+.25*fbm(P, .9, 40, 2)-.02; cr = 1-np.abs(fbm(Q, 4.2, 60, 6)); hum = fbm(P+W*.3, 2.4, 80, 5); lat = np.degrees(np.arcsin(np.clip(P[..., 2], 0, 1)))
    tierra = ss(-.004, .008, h); alt = np.clip(h*3.2, 0, 1)*.6+np.clip((cr-.78)*3.4, 0, 1)*.6*ss(.02, .12, h)
    mar = ramp(np.clip(-h*4.2, 0, 1), [(0, '#3fb8c4'), (.1, '#1f8db4'), (.32, '#12609c'), (1, '#0a3570')])
    sec = ramp(alt, [(0, '#c4ab7c'), (.35, '#a9855c'), (.7, '#7f604a'), (1, '#e8dccc')]); ver = ramp(alt, [(0, '#6c9258'), (.3, '#47713f'), (.62, '#646c4c'), (.85, '#8a8272'), (1, '#f4f6f8')])
    k = ss(-.08, .16, hum+.1*fbm(Q, 9, 90, 4))[..., None]; suelo = sec*(1-k)+ver*k
    gy, gx = np.gradient(alt+.35*fbm(Q, 16, 120, 5)*.3); luz = np.clip(1+(gx+gy)*N*.0065, .74, 1.26)[..., None]; suelo = suelo*luz
    C = mar*(1-tierra[..., None])+suelo*tierra[..., None]; hielo = ss(72, 79, lat+fbm(Q, 6, 140, 5)*13)[..., None]; C = C*(1-hielo)+np.array([236, 244, 250.])*np.clip(luz, .85, 1.08)*hielo
    # nubes: el ruido se enrosca alrededor de seis borrascas
    U = P.copy()
    for i, (a, d, w) in enumerate(((.5, .42, .26), (2.3, .6, .3), (3.6, .35, .2), (4.7, .66, .28), (5.6, .5, .16), (1.4, .76, .2))):
        x, y = np.cos(a)*d, np.sin(a)*d; dx, dy = U[..., 0]-x, U[..., 1]-y; q = np.hypot(dx, dy)/w; g = 5.2*np.exp(-q*q*2.1)*(-1)**i; U[..., 0] = x+dx*np.cos(g)-dy*np.sin(g); U[..., 1] = y+dx*np.sin(g)+dy*np.cos(g)
    n = fbm(U*np.array([1, 1, 1.3])+W*.16, 3.1, 200, 9, .58)+.32*fbm(P, 1.4, 230, 3); nub = ss(.05, .5, n); s = max(2, N//170); som = np.roll(np.roll(nub, s, 0), s, 1)
    C = C*(1-.42*som[..., None]*(1-nub[..., None])); gy, gx = np.gradient(n); C = C*(1-nub[..., None]*.94)+np.clip(np.array([246, 249, 253.])*np.clip(1+(gx+gy)*N*.0075, .84, 1.04)[..., None], 0, 255)*nub[..., None]*.94
    # el aire: cuanto más al canto, más azul
    a = (np.clip(r, 0, 1)**5*.62)[..., None]; C = C*(1-a)+np.array([96, 176, 240.])*a
    return Image.fromarray(np.dstack([np.clip(C, 0, 255), al*255]).astype(np.uint8))
def sombra(N):   # radio del planeta = N/2/1.12: queda sitio para el halo de aire
    P, r, _ = esfera(N, 1.12); L = np.array([-.62, -.6, .5]); L /= np.linalg.norm(L); nl = (P*L).sum(-1); d = np.hypot(P[..., 0]+.707*r*0, 0); den = r <= 1
    noche = (1-ss(-.16, .5, nl))*.94*ss(1.004, .996, r); oca = ss(.0, .22, nl)*ss(.34, .1, nl)*.3*den
    H = L+np.array([0, 0, 1.]); H /= np.linalg.norm(H); br = np.clip((P*H).sum(-1), 0, 1)**60*.4*den; cara = (P[..., 0]*L[0]+P[..., 1]*L[1])/np.maximum(r, 1e-3)/.863
    aire = np.where(den, np.clip((r-.86)/.14, 0, 1)**3*.7, np.exp(-np.clip(r-1, 0, 1)*34)*.85*ss(1.12, 1.06, r))*ss(-.35, .75, cara)
    capas = [(noche, (3, 6, 22)), (oca, (255, 120, 60)), (br, (255, 246, 224)), (aire, (120, 206, 255))]; A = np.zeros((N, N)); C = np.zeros((N, N, 3))
    for a, c in capas: C = (C*(A*(1-a))[..., None]+np.array(c, float)*a[..., None]); A2 = A*(1-a)+a; C = C/np.maximum(A2, 1e-4)[..., None]; A = A2
    return Image.fromarray(np.dstack([np.clip(C, 0, 255), A*255]).astype(np.uint8))
def luna(N):
    P, r, al = esfera(N); h = fbm(P, 2.2, 300, 8, .55)*.045; alb = .62+.5*fbm(P, 1.5, 320, 4); ray = np.zeros((N, N))
    for i in range(420):
        a = R0.uniform(0, 2*np.pi); z = R0.uniform(0, 1); q = np.sqrt(1-z*z); c = np.array([q*np.cos(a), q*np.sin(a), z]); w = .012+.15*R0.random()**5; d = np.sqrt(((P-c)**2).sum(-1))/w; h += w*(np.where(d < 1, (d*d-1)*.24, 0)+.09*np.exp(-((d-1)/.2)**2))
        if i % 47 == 0 and w > .013: th = np.arctan2(P[..., 1]-c[1], P[..., 0]-c[0]); ray += np.exp(-d*.32)*ss(.35, .9, np.sin(th*9+i)*np.sin(th*5.3))*(d > 1)
    gy, gx = np.gradient(h); n = P-np.dstack([gx, gy, np.zeros_like(gx)])*N*.5; n /= np.linalg.norm(n, axis=-1, keepdims=True); L = np.array([-.62, -.6, .5]); L /= np.linalg.norm(L); l = np.clip((n*L).sum(-1), 0, 1)**.8
    C = ramp(np.clip(alb+ray*.25, 0, 1), [(0, '#5c5a68'), (.5, '#a09a9c'), (1, '#e6e0da')])*(l*1.25+.035)[..., None]+np.array([4, 7, 20.]); return Image.fromarray(np.dstack([np.clip(C, 0, 255), al*255]).astype(np.uint8))
k = float(sys.argv[2]) if len(sys.argv) > 2 else 1
planeta(int(2000*k)).save(D+'/planeta.png'); sombra(int(1100*k)).save(D+'/sombra.png'); luna(int(640*k)).save(D+'/luna.png')
