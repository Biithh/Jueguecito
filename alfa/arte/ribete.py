"""Labio de nieve del Reino Helado: ventisquero con bulto que remata el borde del patio sobre las losas (la nieve no acaba como un papel rasgado).
python ribete.py salida.png [muestras] y python ribete.py pega foto.png ribete.png salida.png [k=1.4] (conserva el alfa; foto de ciudadela.py con margen 300)"""
import sys
X0, Y0, X1, Y1 = 1770, 1120, 1990, 1580
if sys.argv[1] == 'pega':
    import numpy as np; from PIL import Image, ImageFilter
    f, r, o = sys.argv[2:5]; k = float((sys.argv[5:] or [1.4])[0]); A = Image.open(f); assert A.mode == 'RGBA'; R = Image.open(r); al = A.getchannel('A'); px, py = round((X0+300)*k), round((Y0+300)*k)
    q = R.getchannel('A'); s = Image.new('L', R.size, 0); s.paste(q, (4, 5)); s = np.asarray(s.filter(ImageFilter.GaussianBlur(5)), float)/255*.42; C = np.asarray(A.crop((px, py, px+R.width, py+R.height)).convert('RGB'), float); C = C*(1-s[..., None]*(1-np.array([.45, .52, .75]))); c = Image.fromarray(C.clip(0, 255).astype('u1')).convert('RGBA'); c.alpha_composite(R); A.paste(c, (px, py)); A.putalpha(al); A.save(o); sys.exit()
import bichos; bichos.U = 1
from bichos import *
sm = lambda t: (lambda q: q*q*(3-2*q))(np.clip(t, 0, 1))
def labio():
    seed(41); L = LineString(cur([(1960, 1158, 0), (1912, 1158, 0), (1872, 1170, 0), (1838, 1204, 0), (1826, 1270, 0), (1834, 1340, 0), (1820, 1410, 0), (1824, 1480, 0), (1850, 1526, 0), (1862, 1580, 0)], 3)); den = Polygon([p[:2] for p in L.coords]+[(1990, 1620), (1990, 1158)]).buffer(0)
    q = np.arange(X0, X1+.1, 1.6); w = np.arange(Y0, Y1+.1, 1.6); X, Y = np.meshgrid(q, w); d = shapely.distance(den.exterior, shapely.points(X, Y))*np.where(shapely.contains_xy(den, X, Y), 1, -1); d = np.where(X > 1960, 99, d)
    lob = 15*fnoise(X, Y, .011, 57, 2)+12*fnoise(X, Y, .024, 51, 2)+7*np.abs(fnoise(X, Y, .05, 52, 2))+2*fnoise(X, Y, .12, 53, 2); e = d+lob-2; t = np.clip(e/15, 0, 1); H = 13+6*fnoise(X, Y, .016, 54, 2); fin = 1-sm((e-14-14*fnoise(X, Y, .02, 58, 2))/44)
    Z = H*np.sqrt(1-(1-t)**2)*(.15+.85*fin)+1.1*np.sin(e*.34+3*fnoise(X, Y, .02, 55, 2))*np.clip((e-10)/12, 0, 1)*fin; ex = np.clip((Y-1534-10*fnoise(X, Y, .05, 56, 2))/40, 0, 1); ex = np.maximum(ex, np.clip((X-1916)/40, 0, 1)); Z = Z*(1-ex)-3*ex; Z = np.where(e <= 0, -3, Z); m = e > -1.7
    ny, nx = X.shape; ii, jj = np.nonzero(m[:-1, :-1] & m[:-1, 1:] & m[1:, :-1] & m[1:, 1:]); c0 = ii*nx+jj; F = np.stack([c0, c0+1, c0+nx+1, c0+nx], 1); B(mat('nieve', .7, noise=.05, ao=.4, bump=.25, bscale=40), True).add((np.c_[X.ravel(), Y.ravel(), Z.ravel()], F.ravel(), np.full(len(F), 4)), '#bccfe8')
    for _ in range(60): p = L.interpolate(RNG.uniform(40, L.length-30)); a = RNG.uniform(1.8, 4.4); r = RNG.uniform(10, 34); s = RNG.uniform(1.2, 4.2)*(1-r/60); b = ball(1, 12); B(mat('nieve', .7), True).add(tr((b[0]*np.array([s, s*.85, s*.7]), b[1]), p.x+math.cos(a)*r, p.y+math.sin(a)*r*.6, 0), '#c6d7ee')   # terrones sueltos por las losas
    return X, Y, e+22*fnoise(X, Y, .03, 59, 2)*(e > 20)*np.clip((e-20)/14, 0, 1), ex, np.clip((e+.2)/1.8, 0, 1)*np.clip((np.hypot(X-1880, Y-1270)-15)/7, 0, 1)   # (el tocón del abeto, sin tapar)
if __name__ == '__main__':
    start(sun=3.7, elev=47, az=-128, warm=(1, .87, .7), sky=(.52, .63, .86), skyk=1.05, soft=2.2); X, Y, e, ex, bo = labio(); shoot(sys.argv[1], X0, Y0, X1, Y1, 1.4, int((sys.argv[2:] or [64])[0]), alpha=True, expo=.0)
    from PIL import Image; I = Image.open(sys.argv[1]).convert('RGBA'); a = np.asarray(I.getchannel('A'), float); g = sm(1-(e-24)/44)*(1-np.clip(ex*1.5, 0, 1))*bo; g = np.asarray(Image.fromarray((g*255).astype('u1')).resize(I.size, 2), float)/255; I.putalpha(Image.fromarray((a*g).astype('u1'))); I.save(sys.argv[1])
