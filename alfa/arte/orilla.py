"""Orilla mojada de Namek: arena húmeda junto al agua, encaje de espuma roto y una segunda línea ya deshecha, sobre la foto ya hecha (no toca rocas ni plantas).
python orilla.py foto.png salida.png"""
import sys, importlib, numpy as np, shapely; from PIL import Image, ImageFilter
import namek as N; from kit import fnoise
I = Image.open(sys.argv[1]).convert('RGB'); A = np.asarray(I, float); H, W = A.shape[:2]; k = W/3200; q = (np.arange(W)+.5)/k; X, Y = np.meshgrid(q, (np.arange(H)+.5)/k); d = np.full(X.shape, -999.)
for i, (x, y, r) in enumerate(N.ISL):
    m = (abs(X-x) < r+70) & (abs(Y-y) < r+70); a = np.arctan2(Y[m]-y, X[m]-x); d[m] = np.maximum(d[m], N.borde(r, a, i*1.7)-np.hypot(X[m]-x, Y[m]-y))
B = (d > -30) & (d < 34); x, y, e = X[B], Y[B], d[B]-2.4; P = A[B]; s = lambda t: np.clip(t, 0, 1)**2*(3-2*np.clip(t, 0, 1)); n1, n2, n3 = fnoise(x, y, .018, 71, 2), fnoise(x, y, .06, 72, 2), fnoise(x, y, .16, 73, 2)
mx, mn = P.max(1), P.min(1); sat = (mx-mn)/np.maximum(mx, 1); arena = s((P[:, 0]-P[:, 2]-14)/26)*s((mx-120)/60)*(P[:, 1] > P[:, 2]-6); agua = s((P[:, 2]-P[:, 0]-40)/40)*s((sat-.3)/.15); ok = np.zeros(A.shape[:2]); ok[B] = np.maximum(arena, agua); ok = np.asarray(Image.fromarray((ok*255).astype('u1')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1)), float)[B]/255
w = 9+5*n1+2.5*n2; moj = s(e/2)*(1-s((e-w)/3.2))*arena; P = P*(1-moj[:, None]*(1-np.array([.80, .76, .70])*(1+.05*n3[:, None]))); borde = np.exp(-((e-w-.6)/1.1)**2)*arena*.3; P = P*(1-borde[:, None])+np.array([255, 250, 232])*borde[:, None]   # hasta donde llegó la última ola: un filo de sal
c = -1.5+3.2*n1+2*n2; g = 1.5+1.1*np.clip(n2+.3, 0, 1); f = np.exp(-((e-c)/g)**2)*(.62+.38*s((n3+.35)/.5)); h = np.exp(-((e-c+7+3*n2)/1.5)**2)*s((n3+n1*.6-.02)/.3)*.62; t = np.clip(f*.92+h, 0, 1)*ok; P = P*(1-t[:, None])+np.array([244, 255, 250])*t[:, None]
A[B] = P; Image.fromarray(A.clip(0, 255).astype('u1')).save(sys.argv[2])
