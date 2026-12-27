"""Estallido de energía visto desde arriba: no es humo teñido, sino cientos de hebras de luz que salen disparadas, se rizan en un campo de remolinos, se vacían por dentro (se ve a quien está en medio) y se apagan una a una.
Hoja fx-nova.webp de 4×4 fotogramas (celdas de N): arriba el cuerpo en gris, que el juego tiñe; abajo la luz de los hilos y del corazón. python -B nova.py salida.webp [N]"""
import sys; from efectos import *
N = int(sys.argv[2]) if len(sys.argv) > 2 else 320; F = 16; K = 2; M_ = N*K
V = [ruido(64, 4.6, s) for s in (21, 22, 23, 24)]; g = np.random.default_rng(7); TAU = 2*np.pi
g_ = np.linspace(-1, 1, N, dtype=np.float32); Y, X = np.meshgrid(g_, g_, indexing='ij'); r = np.hypot(X, Y)
HE = []   # hebras: ángulo, alcance, grosor, brillo y cuándo se apaga
lob = lambda a: .5+.5*np.sin(a*3+.7)*np.cos(a*5+2.1)
for i in range(440): a = i*TAU/440+g.normal(0, .05); L = np.clip(.76+.10*lob(a)+g.normal(0, .09)+.16*(g.random() < .1), .5, 1.04); HE.append((a, L, g.uniform(.4, 1.6), g.uniform(.25, 1)**1.5*(1.6 if g.random() < .14 else .8), g.uniform(.5, 1.08)))
P = 1100; aa, LL, GG, BB, VV = [np.repeat(np.array(v, np.float32), P) for v in zip(*HE)]; q = g.beta(2.1, 1.15, len(aa)).astype(np.float32); ja = g.normal(0, 1, len(aa)).astype(np.float32); W0 = BB*(.35+.65*q**2)
def campo(x, y, z):   # hacia dónde empuja el remolino en cada punto
    c = lambda k, f: toma(V[k], x*f+.31*k, y*f+.17*k, np.full_like(x, z)); return c(0, .62)+.5*c(2, 1.6), c(1, .62)+.5*c(3, 1.6)
def suaviza(D, s):   # desenfoque gaussiano por Fourier
    n = D.shape[0]; f = np.fft.fftfreq(n); k = np.exp(-2*(np.pi*s)**2*(f[:, None]**2+np.fft.rfftfreq(n)[None]**2)); return np.fft.irfft2(np.fft.rfft2(D)*k, s=D.shape)
def reduce(D): return D.reshape(N, K, N, K).mean((1, 3))
CU, LU = [], []
for f in range(F):
    u = (f+.55)/F; o = 1-(1-u)**2.7; Rf = .13+.76*o; D = np.zeros(M_*M_, np.float64)
    vac = np.clip((u-.08)/.7, 0, 1)**.95*.60; s = vac+(1-vac)*q   # según avanza, la hebra se despega del centro
    vida = np.clip((VV-u)/.22, 0, 1)*np.clip(1.15-u*.35, 0, 1)
    rr = LL*Rf*s*1.12; an = aa+ja*GG*.045*(1.15-q)*(1+.5*u)+.5*np.sin(aa*2+1)*rr*.14; x, y = np.cos(an)*rr, np.sin(an)*rr
    for _ in range(2): dx, dy = campo(x, y, .1+u*.22); am = (.012+.042*u)*np.clip(rr*2.4, 0, 1); x, y = x+dx*am, y+dy*am
    w = W0*vida/(rr+.10); i, j = ((x+1)*M_/2).astype(int), ((y+1)*M_/2).astype(int); k = (i >= 0) & (i < M_) & (j >= 0) & (j < M_); np.add.at(D, j[k]*M_+i[k], w[k]); D = D.reshape(M_, M_)
    fino, medio, gordo = [np.maximum(reduce(suaviza(D, z*K*N/320)), 0) for z in (.75, 2.4, 9)]
    e = N*N/len(aa)*.62*(.55+2.2*u); masa = 1-np.exp(-gordo*e*2.3); hebra = 1-np.exp(-medio*e*.95); hilo = 1-np.exp(-np.maximum(fino-.55*medio, 0)*e*1.25)
    nuc = np.exp(-(r/(.05+.34*o*(1-u)))**2*1.3)*(1-ss(.10, .42, u)); borr = 1-ss(.95, 1., r)
    al = np.clip(.78*masa**1.2*(1-.5*u)+.70*hebra**1.15+nuc, 0, 1)*borr; luz = np.clip(hilo**1.5*1.15*(1-ss(.5, 1, u)*.6)+.35*hebra**3*(1-u)+nuc*1.3, 0, 1)*borr; gr = np.clip(.30+.55*hebra+.35*hilo-.15*(1-masa), 0, 1)
    CU.append(np.dstack([gr, gr, gr, al])); LU.append(np.dstack([np.ones_like(al)]*3+[luz]))
def monta(L): return np.concatenate([np.concatenate(L[i*4:i*4+4], 1) for i in range(4)], 0)
A_ = np.concatenate([monta(CU), monta(LU)], 0); im = Image.fromarray((np.clip(A_, 0, 1)*255+.5).astype(np.uint8), 'RGBA'); im.save(sys.argv[1], quality=82, method=6); print(im.size)
