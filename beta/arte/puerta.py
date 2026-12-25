"""La puerta temporal de la Agencia: un bloque de cristal ámbar puesto de pie. python puerta.py → img/arte/puerta-tva.webp
Hoja de 720×520 (4 px por unidad): a la izquierda la cara (se pone encima de lo que se ve al otro lado) y a la derecha el canto y el brillo, que suma luz."""
import numpy as np, os
from PIL import Image, ImageFilter
W, H = 360, 520; K = 4; R = np.random.default_rng(5); yy, xx = np.mgrid[0:H, 0:W].astype(float); w, h = 66*K, 108*K; cx, cy = W/2+6, H/2+14
def ruido(nx, ny, sd): a = np.random.default_rng(sd).random((ny, nx)); return np.asarray(Image.fromarray((a*255).astype('uint8')).resize((W, H), Image.BICUBIC), float)/255
def sm(t): t = np.clip(t, 0, 1); return t*t*(3-2*t)
def caja(x0, y0, x1, y1, r): q = np.hypot(np.maximum(np.abs(xx-(x0+x1)/2)-(x1-x0)/2+r, 0), np.maximum(np.abs(yy-(y0+y1)/2)-(y1-y0)/2+r, 0))-r+np.minimum(np.maximum(np.abs(xx-(x0+x1)/2)-(x1-x0)/2+r, np.abs(yy-(y0+y1)/2)-(y1-y0)/2+r), 0); return q
d = caja(cx-w/2, cy-h/2, cx+w/2, cy+h/2, 10); den = np.clip(.5-d, 0, 1); u, v = (xx-cx)/w+.5, (yy-cy)/h+.5
veta = .5+(.35*ruido(70, 4, 1)+.35*ruido(170, 6, 2)+.3*ruido(12, 20, 3)-.5)*.75; nube = ruido(5, 7, 4); grano = R.random((H, W))
def pon(C, A, col, al): al = np.clip(al, 0, 1)[..., None]; col = np.array(col, float); return C*(1-al)+col*al, A+(1-A)*al[..., 0]
C = np.zeros((H, W, 3)); C[:] = (244, 132, 52); C += (sm(1.15-np.hypot((u-.45)*1.5, (v-.78)*.9)*1.5))[..., None]*np.array([12, 66, 70]); A = den*(.34+.12*veta+.12*nube+.16*sm(v*1.3-.2))
C += (veta-.5)[..., None]*np.array([40, 80, 80])+(grano-.5)[..., None]*18
b = sm(1+d/26)*den; C, A = pon(C, A, (255, 176, 96), b*.55); C, A = pon(C, A, (120, 44, 10), sm(1-np.abs(d+17)/9)*den*.4)   # el grosor del cristal, visto a través: banda clara, línea honda
C, A = pon(C, A, (255, 226, 178), sm(1-np.abs(d+4)/5)*den*.95)
def reflejo(px, py, a, L, g, col, al):
    global C, A; X, Y = (u-px)*w, (v-py)*h; p, q = X*np.cos(a)+Y*np.sin(a), -X*np.sin(a)+Y*np.cos(a); C, A = pon(C, A, col, np.exp(-(p/L)**2-(q/g)**2)*den*al*(.75+.5*veta))
reflejo(.3, .075, -.06, 70, 13, (190, 214, 255), .85); reflejo(.18, .07, -.06, 34, 10, (255, 236, 214), .7); reflejo(.55, .09, -.06, 34, 9, (120, 180, 255), .45); reflejo(.86, .27, -.05, 34, 9, (255, 208, 150), .7); reflejo(.2, .62, 1.5, 150, 8, (255, 190, 120), .3); reflejo(.72, .55, 1.62, 190, 12, (255, 170, 92), .28)
cara = np.dstack([np.clip(C, 0, 255), np.clip(A, 0, 1)*255])
# canto de arriba y de la izquierda: el bloque tiene fondo y se ve desde lo alto
def poli(P):
    m = np.ones((H, W)); n = len(P)
    for i in range(n): (x0, y0), (x1, y1) = P[i], P[(i+1) % n]; L = np.hypot(x1-x0, y1-y0); m = np.minimum(m, np.clip(((x1-x0)*(yy-y0)-(y1-y0)*(xx-x0))/L+.5, 0, 1))
    return m
dx, dy = -17, -27; x0, y0, x1, y1 = cx-w/2+3, cy-h/2+3, cx+w/2-3, cy+h/2-3
arr = poli([(x0, y0), (x0+dx, y0+dy), (x1+dx, y0+dy), (x1, y0)]); izq = poli([(x0, y0), (x0, y1), (x0+dx, y1+dy), (x0+dx, y0+dy)]); C2 = np.zeros((H, W, 3)); A2 = np.zeros((H, W))
f = np.clip((yy-y0-dy)/-dy, 0, 1); C2, A2 = pon(C2, A2, (255, 214, 156), arr*.97); C2, A2 = pon(C2, A2, (255, 246, 226), arr*sm(1-np.abs(f-.12)/.14)); C2, A2 = pon(C2, A2, (232, 128, 52), arr*sm((f-.45)/.5)*.65); C2, A2 = pon(C2, A2, (170, 206, 255), arr*np.exp(-((u-.28)*4.4)**2)*.55)
g = np.clip((xx-x0-dx)/-dx, 0, 1); C2, A2 = pon(C2, A2, (214, 104, 34), izq*.97); C2, A2 = pon(C2, A2, (255, 186, 110), izq*sm(1-np.abs(g-.1)/.16)); C2, A2 = pon(C2, A2, (255, 200, 130), izq*(.55*veta*sm(v))); 
canto = np.dstack([np.clip(C2, 0, 255), np.clip(A2, 0, 1)*255])
im = Image.fromarray(np.hstack([cara, canto]).astype('uint8'), 'RGBA'); im.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'arte', 'puerta-tva.webp'), quality=92, method=6)
t = Image.new('RGB', (720, 520), '#4a4a44'); t.paste(im.crop((360, 0, 720, 520)), (0, 0), im.crop((360, 0, 720, 520))); t.paste(im.crop((0, 0, 360, 520)), (0, 0), im.crop((0, 0, 360, 520))); t.save('/tmp/claude-0/s/266065842510/scratchpad/act/puerta.png')
