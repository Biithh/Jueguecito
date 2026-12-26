# nube_cubos.py entrada.webp salida.png : la nube de bloques del Mundo de cubos con volumen (tres pisos de cubos, luz arriba a la izquierda). Conserva su silueta dentro de cubos-piezas.webp
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, distance_transform_cdt as DT
im = Image.open(sys.argv[1]).convert('RGBA'); k = im.width/1040; C = 14; x0, y0, w, h = [round(v*k) for v in (690, 798, 320, 146)]; a = np.asarray(im).copy(); R = a[y0:y0+h, x0:x0+w]; m = R[..., 3] > 128
ys, xs = np.where(m); X0, Y0 = xs.min(), ys.min(); W, H = (xs.max()+1-X0+C-1)//C, (ys.max()+1-Y0+C-1)//C; g = np.zeros((H+2, W+2), bool)
for j in range(H):
    for i in range(W): q = m[Y0+j*C:Y0+j*C+C, X0+i*C:X0+i*C+C]; g[j+1, i+1] = q.mean() > .5
r = np.random.default_rng(8); d = DT(g, 'chessboard'); alt = np.where(g, 1, 0)+(d > 2+(r.random(d.shape) < .25))+(d > 4+(r.random(d.shape) < .3))+((d > 2) & (r.random(d.shape) < .1)); A = np.repeat(np.repeat(alt, C, 0), C, 1).astype(float); T = np.repeat(np.repeat(r.normal(0, 1, alt.shape), C, 0), C, 1)
base = np.array([214, 226, 246.])+(np.array([255, 255, 255.])-np.array([214, 226, 246.]))*np.clip((A-1)/2, 0, 1)[..., None]; som = np.zeros_like(A)
for s in range(1, 13): som = np.maximum(som, np.clip(np.roll(A, (s, s), (0, 1))-A-(s-1)/11, 0, 1)*(A > 0))   # el piso de arriba da sombra abajo a la derecha
dx = A-np.roll(A, 1, 1); dy = A-np.roll(A, 1, 0); luz = G(((dx > 0) | (dy > 0)).astype(float), .8); bor = G((((np.roll(A, -1, 1)-A) < 0) | ((np.roll(A, -1, 0)-A) < 0)).astype(float), 1.1)
col = base+T[..., None]*2.6; col = col*(1-.24*G(som, 1)[..., None])+np.array([120, 150, 205.])*.24*G(som, 1)[..., None]*.75; col += luz[..., None]*16; col -= bor[..., None]*np.array([34, 26, 12.]); al = (A > 0)*255.
o = np.dstack([np.clip(col, 0, 255), al]).astype(np.uint8)[C:-C, C:-C]; R[...] = 0; hh, ww = min(o.shape[0], h-Y0), min(o.shape[1], w-X0); R[Y0:Y0+hh, X0:X0+ww] = o[:hh, :ww]; Image.fromarray(a).save(sys.argv[2])
