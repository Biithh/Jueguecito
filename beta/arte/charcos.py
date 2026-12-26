"""Charcos de lluvia de la época medieval: forma clara, piedra mojada alrededor y el cielo reflejado en tonos planos. python charcos.py foto.png salida.png   (después de rehacer la foto, antes de empaquetar)"""
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
CH = ((764, 1178, 50, 24, 1), (1080, 1560, 34, 38, 3), (1690, 1030, 56, 24, 7), (1470, 1662, 42, 26, 8), (330, 1884, 52, 24, 9), (1420, 176, 58, 28, 11), (640, 236, 44, 24, 12), (820, 940, 30, 34, 5), (1340, 1330, 34, 24, 2))
K, Q = 1.2, 4   # escala de la foto y sobremuestreo
def mancha(R, a, b, n=44):
    f = R.uniform(0, 6.28, 4); return [(math.cos(t)*a*(1+.17*math.sin(2*t+f[0])+.12*math.sin(3*t+f[1])+.05*math.sin(5*t+f[2])), math.sin(t)*b*(1+.17*math.sin(2*t+f[0])+.12*math.sin(3*t+f[1])+.05*math.sin(5*t+f[2]))) for t in np.linspace(0, math.tau, n, endpoint=False)]
def masc(S, P, dx=0, dy=0, k=1): m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).polygon([(S/2+(x*k+dx)*K*Q, S/2+(y*k+dy)*K*Q) for x, y in P], fill=255); return m
def pinta(I):
    for x, y, a, b, sd in CH:
        R = np.random.default_rng(sd*31); s = int((max(a, b)*1.5+12)*K)*2; S = s*Q; P = mancha(R, a, b); X, Y = round(x*K)-s//2, round(y*K)-s//2; T = I.crop((X, Y, X+s, Y+s)).convert('RGB'); f = lambda m, r=0: np.asarray((m.filter(ImageFilter.GaussianBlur(r*Q)) if r else m).resize((s, s), Image.LANCZOS)).astype(float)[..., None]/255
        o = np.asarray(T).astype(float); M = masc(S, P); m = f(M); moj = f(masc(S, P, 0, 0, 1.16), 1.6); o = o*(1-moj*.3)   # piedra mojada
        fondo = o*np.array([.5, .66, .78])+np.array([26, 42, 54]); o = o*(1-m)+fondo*m; hon = f(masc(S, P, 0, 1.5, .74), .8)*m; o = o*(1-hon*.5)+np.array([96, 134, 152])*hon*.5   # agua: la piedra se adivina en la orilla y el cielo en el centro
        N = Image.new('L', (S, S), 0); g = ImageDraw.Draw(N); cx, cy = R.uniform(-.25, .1)*a, R.uniform(-.2, .15)*b
        for u, v, r in ((0, 0, .3), (.3, .06, .23), (-.3, .08, .2), (.12, -.14, .22), (.54, .1, .13)): r *= min(a, b)*1.15; q = [S/2+(cx+u*a-r*1.35)*K*Q, S/2+(cy+v*b-r*.72)*K*Q, S/2+(cx+u*a+r*1.35)*K*Q, S/2+(cy+v*b+r*.72)*K*Q]; g.ellipse(q, fill=255)
        n = f(N)*hon; o = o*(1-n*.62)+np.array([214, 232, 240])*n*.62   # nube reflejada
        d = np.clip(m-f(masc(S, P, -1.5, -1.5, .985)), 0, 1); o = o*(1-d*.75)+np.array([232, 244, 250])*d*.75; d = np.clip(m-f(masc(S, P, 1.7, 1.7, .99)), 0, 1); o = o*(1-d*.45)   # filo de luz abajo a la derecha y sombra arriba a la izquierda
        I.paste(Image.fromarray(np.clip(o, 0, 255).astype('uint8')), (X, Y))
    return I
if __name__ == '__main__': pinta(Image.open(sys.argv[1]).convert('RGB')).save(sys.argv[2])
