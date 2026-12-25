"""Hoja fx-brasa.webp: estallido de energía sin color, para teñirlo en el juego. Volutas con volumen que se hinchan, se enfrían de fuera adentro y se deshacen a jirones.
Dos siluetas (izquierda y derecha) de 4×4 fotogramas, en tres pisos: cuerpo en gris, brasa (tono claro) y corazón (blanco).
python brasa.py ../img/arte/fx-brasa.webp [celda]"""
import sys, numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G, map_coordinates
C = int(sys.argv[2]) if len(sys.argv) > 2 else 192; Q = 2; N = C*Q
ss = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1)); salida = lambda t: 1-(1-t)**3
YY, XX = (np.mgrid[0:N, 0:N]+.5)/N*2-1   # la celda va de -1 a 1; el estallido llena hasta ~0,86
def ruido3(sd, n=32):   # ruido de volumen que se repite, a tres escalas
    r = np.random.default_rng(sd); o = 0
    for s, p in ((3.2, 1), (1.6, .55), (.85, .3)): z = G(r.normal(size=(n,)*3), s, mode='wrap'); o = o+z/z.std()*p
    return o/o.std()
def variante(sd):
    r = np.random.default_rng(sd); R3 = ruido3(sd+9); M = 96; g = np.arange(M)*2.399963+r.uniform(0, 6)
    q = np.sqrt((np.arange(M)+.5)/M); lob = 1+.07*np.sin(g*3+r.uniform(0, 6))+.10*np.sin(g*5+r.uniform(0, 6))+.07*np.sin(g*8+r.uniform(0, 6)); alt = np.sqrt(np.clip(1.02-q*q, 0, 1))*r.uniform(.45, 1, M)
    rad = (.10+.17*r.uniform(0, 1, M)**1.6)*(1.16-.42*q); vida = r.uniform(0, 1, M); suel = q > .86; rad[suel] *= r.uniform(.42, .8, suel.sum()); fr = []; onda = lambda s, a: (lambda z: z/z.std()*a)(G(r.normal(size=(N, N)), N*s)); WX, WY = onda(.06, .020)+onda(.02, .006), onda(.06, .020)+onda(.02, .006)
    for f in range(16):
        t = (f+.6)/16; e = salida(min(1, t*1.9)); R = .11+.55*e+.07*t; Z = np.full((N, N), -9.); nx = np.zeros((N, N)); ny = nx.copy(); nz = nx.copy(); cual = np.zeros((N, N)); dif = nx.copy()
        X0, Y0 = XX+WX*(.4+.8*e), YY+WY*(.4+.8*e)   # todo un poco retorcido: si no, parecen pelotas
        for i in range(M):
            d = R*q[i]*lob[i]*(1+.16*t*(vida[i]-.3)); x, y, z = np.cos(g[i])*d, np.sin(g[i])*d-.10*t*t, alt[i]*R*.8; a = rad[i]*(.42+.72*e)*(1-.62*ss(.5+.35*vida[i], 1.05, t))
            m = (np.abs(X0-x) < a*1.7) & (np.abs(Y0-y) < a*1.7); 
            if not m.any(): continue
            X, Y = (X0[m]-x)/a, (Y0[m]-y)/a; k = np.stack([(X*a*7.5+i*3.7+sd)*2.2, (Y*a*7.5+i*1.9+t*2.6)*2.2, np.full(X.shape, i*5.3+t*4)]); n = map_coordinates(R3, k, order=1, mode='grid-wrap'); k2 = k*2.7+7; n2 = map_coordinates(R3, k2, order=1, mode='grid-wrap')
            b = 1+.15*n+.045*n2; h = b*b-X*X-Y*Y; ok = h > 0; zz = z+np.sqrt(np.maximum(h, 0))*a*.95; v = ok & (zz > Z[m]); I = np.where(m); I = (I[0][v], I[1][v]); s = np.sqrt(h[v])
            Z[I] = zz[v]; nx[I] = X[v]; ny[I] = Y[v]; nz[I] = s; cual[I] = vida[i]; dif[I] = n[v]*.6+n2[v]*.4
        al = (Z > -8).astype(float); Zs = np.where(al > 0, Z, 0); gy, gx = np.gradient(G(Zs, 1.5)*N/2); gz = 1.0; L = np.sqrt(gx*gx+gy*gy+gz); lz = (gx*.42+gy*.62+.66)/L   # luz de arriba a la izquierda
        ao = np.clip((G(Zs, N*.022)-Zs)*9, 0, 1)*.75+np.clip((G(Zs, N*.06)-Zs)*3.2, 0, 1)*.4
        D = np.hypot(XX, YY+.10*t*t)/(R*1.04); frio = ss(.12, .95, t)
        cal = 1.28-1.0*D-1.25*frio+.13*dif+.75*ao*(1-.45*frio)+.22*(cual-.5)   # calor: el centro y las grietas entre volutas
        V = np.clip(.30+.62*np.clip(lz, 0, 1)-.34*np.clip(ao, 0, 1), .08, 1)*(1-.30*ss(.45, 1, t))*(1-.34*ss(.72, 1.05, D))
        br = ss(.12, .62, cal)*(.55+.45*np.clip(lz, 0, 1)); co = ss(.62, 1.02, cal)
        jir = ss(.42, 1.0, t); n = map_coordinates(R3, np.stack([(YY*4.2+sd)*3, (XX*4.2+1)*3, np.full(XX.shape, 5+t*3)]), order=1, mode='grid-wrap')*.5+dif*.5
        al = al*ss(-.6, .45, n*1.15+2.0-3.2*jir-.7*(1-D)*jir)*(1-.45*jir)
        rs = lambda a: a.reshape(C, Q, C, Q).mean((1, 3)); A = rs(al); W = lambda a: rs(a*al)/np.maximum(A, 1e-4); fr.append((np.minimum(W(V)*1.22, 1), A, W(br), W(co)))
    return fr
out = np.zeros((C*12, C*8, 4))
for v, sd in enumerate((4, 23)):
    for f, (V, A, br, co) in enumerate(variante(sd)):
        for p, (g, a) in enumerate(((V, A), (np.ones_like(V), A*br), (np.ones_like(V), A*co))): y, x = (p*4+f//4)*C, (v*4+f%4)*C; out[y:y+C, x:x+C] = np.dstack([g]*3+[a])
Image.fromarray((np.clip(out, 0, 1)*255).round().astype(np.uint8)).save(sys.argv[1], quality=82, method=6)
