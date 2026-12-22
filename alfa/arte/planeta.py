"""El planeta que se ve bajo el bastión: esfera con ruido 3D de verdad (mares, tierras, nubes en espiral, noche con ciudades y atmósfera). python planeta.py salida.png → img/arte/estrella-planeta.webp"""
import numpy as np, sys
from scipy.ndimage import map_coordinates
from PIL import Image
N = 1500; R = N/2*.955; y, x = np.mgrid[0:N, 0:N].astype(np.float32); u, v = (x-N/2+.5)/R, (y-N/2+.5)/R; d = np.hypot(u, v); w = np.sqrt(np.clip(1-d*d, 0, 1)); P = np.stack([u, v, w]); rng = np.random.default_rng(11)
RED = rng.uniform(-1, 1, (48, 48, 48)).astype(np.float32)
def ruido(P, f, o=7, g=.52, s=0): a, r, t = 1, 0, 0; return sum((g**k)*map_coordinates(RED, (P*f*2.03**k+s*7.3+k*5.1) % 48, order=3 if k < 4 else 1, mode='grid-wrap') for k in range(o))/sum(g**k for k in range(o))
sm = lambda t: np.clip(t, 0, 1)**2*(3-2*np.clip(t, 0, 1)); hx = lambda c: np.array([int(c[i:i+2], 16)/255 for i in (1, 3, 5)])**2.2
def rampa(t, L): out = np.zeros(t.shape+(3,)); xs = [a for a, _ in L]; cs = np.array([hx(c) for _, c in L]); return np.stack([np.interp(t, xs, cs[:, i]) for i in range(3)], -1)
Q = P+.16*np.stack([ruido(P, 2, 4, s=k) for k in (1, 2, 3)]); h = ruido(Q, 1.7, 9, .56)+.12; hum = ruido(P, 2.6, 5, s=5); lat = np.abs(P[1]*.94+P[0]*.2)
tierra = sm((h-.0)/.012); mar = rampa(np.clip(h*3.2+1, 0, 1), [(0, '#04163a'), (.55, '#0a3268'), (.86, '#13609a'), (1, '#39b0c0')]); t2 = np.clip(h*2.3, 0, 1); seco = sm((.32-lat)/.2+hum*1.6)
verde = rampa(t2, [(0, '#7f9a4e'), (.1, '#3f7a3c'), (.45, '#2c5c34'), (.7, '#6a6650'), (.88, '#8f8878'), (1, '#f0f4f8')]); arena = rampa(t2, [(0, '#e0c890'), (.3, '#c89a5c'), (.7, '#96683f'), (1, '#e8e0d4')]); suelo = verde*(1-seco[..., None])+arena*seco[..., None]
hl = sm((lat+.16*ruido(P, 5, 5, s=8)-.84)/.05)[..., None]; col = mar*(1-tierra[..., None])+suelo*tierra[..., None]; col = col*(1-hl)+hx('#e8f2fa')*hl
L = np.array([-.52, -.5, .69]); L /= np.linalg.norm(L); e = 1.6/R; gx, gy = np.gradient(h*tierra, axis=1)/e, np.gradient(h*tierra, axis=0)/e; rel = np.clip(1-(gx*L[0]+gy*L[1])*.05, .55, 1.5)
def nubes(P):   # frentes arrastrados por el viento y tres borrascas en espiral
    Z = P.copy()
    for cx, cy, r, k in ((.36, -.3, .34, 3.4), (-.42, .34, .3, -3.6), (.2, .55, .22, 3.2)):
        a = np.exp(-((P[0]-cx)**2+(P[1]-cy)**2)/r**2*2.2)*k; c, s = np.cos(a), np.sin(a); X, Y = Z[0]-cx, Z[1]-cy; Z = np.stack([cx+X*c-Y*s, cy+X*s+Y*c, Z[2]])
    Z = Z+.2*np.stack([ruido(Z, 2.4, 4, s=k) for k in (11, 12, 13)]); return sm((ruido(Z*np.array([1, 1.9, 1])[:, None, None], 1.9, 8, .58, 14)-.05)/.3)
nb = nubes(P); sh = np.roll(nb, (9, 9), (0, 1)); dif = np.clip(np.tensordot(L, P, 1), -1, 1); dia = sm((dif+.1)/.42); H = np.array([L[0], L[1], L[2]+1]); H /= np.linalg.norm(H); esp = np.clip(np.tensordot(H, P, 1), 0, 1)**60*(1-tierra)*(1-nb)
c = col*rel[..., None]*(1-.5*sh*(1-nb))[..., None]*(.02+1.25*dia*np.clip(dif*.8+.35, 0, 1.2))[..., None]+esp[..., None]*hx('#fff0d0')*.9
c = c*(1-.93*nb[..., None])+np.stack([nb*.93]*3, -1)*(hx('#f6faff')*(.03+1.15*dia*np.clip(dif*.75+.4, 0, 1.2))[..., None]*(1-.22*sh)[..., None])
cu = sm((ruido(P, 16, 3, s=20)-.24)/.2)*sm((ruido(P, 90, 2, s=21)-.05)/.3)*tierra*(1-hl[..., 0])*(1-dia)*(1-.8*nb); c += cu[..., None]*hx('#ffc266')*1.5
fr = (1-w)**2.6; c += (fr*(.08+dia))[..., None]*hx('#5ab4ff')*1.3; out = np.clip(d*R-R, 0, None); al = np.where(d < 1, 1., 0); bor = np.clip((R-d*R)+.5, 0, 1); halo = np.exp(-out/(N*.009))*.75*sm((-(u*.52+v*.5)+.9)/1.2)
rgb = np.clip(c, 0, None); rgb = rgb/(1+.18*rgb); rgb = rgb*bor[..., None]+(1-bor[..., None])*hx('#6abaff'); A = bor+(1-bor)*halo; im = np.dstack([np.clip(rgb, 0, 1)**(1/2.2), A]); Image.fromarray((im*255).astype(np.uint8), 'RGBA').save(sys.argv[1])
