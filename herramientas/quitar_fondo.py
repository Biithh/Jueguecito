# Quita el fondo liso de una imagen (el color de las esquinas), recorta lo que sobra y la deja en img/<nombre>.png.
# uso: python3 herramientas/quitar_fondo.py entrada.png nombre [tolerancia=60] [lado_max=512]
import sys
from collections import deque
from PIL import Image
src, name = sys.argv[1], sys.argv[2]
tol = int(sys.argv[3]) if len(sys.argv) > 3 else 60
side = int(sys.argv[4]) if len(sys.argv) > 4 else 512
im = Image.open(src).convert('RGBA'); w, h = im.size; px = im.load()
bg = [sum(px[c][i] for c in [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]) // 4 for i in range(3)]
near = lambda p: sum(abs(p[i] - bg[i]) for i in range(3)) < tol
# relleno desde los bordes: solo se borra el fondo conectado con el borde (no los huecos del dibujo de ese color)
seen = bytearray(w * h); q = deque((x, y) for x in range(w) for y in (0, h - 1)); q.extend((x, y) for y in range(h) for x in (0, w - 1))
while q:
    x, y = q.popleft()
    if x < 0 or y < 0 or x >= w or y >= h or seen[y * w + x] or not near(px[x, y]): continue
    seen[y * w + x] = 1; px[x, y] = (0, 0, 0, 0); q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
# borde: los píxeles medio mezclados con el fondo (brillos, antialias) se separan en dibujo + transparencia
for y in range(h):
    for x in range(w):
        r, g, b, a = px[x, y]
        if not a: continue
        d = abs(r - bg[0]) + abs(g - bg[1]) + abs(b - bg[2])
        if d >= tol * 4: continue
        if not (r - g > 40 and b - g > 40): continue   # solo lo que tira al color del fondo (rosa); el blanco del dibujo no se toca
        al = max(0.0, (d - tol) / (tol * 3))
        if al <= 0.02: px[x, y] = (0, 0, 0, 0); continue
        un = lambda c, k: max(0, min(255, int((c - (1 - al) * bg[k]) / al)))
        px[x, y] = (un(r, 0), un(g, 1), un(b, 2), int(255 * al))
im = im.crop(im.getbbox()); im.thumbnail((side, side))
assert im.getbbox(), 'la imagen ha quedado vacía: sube la tolerancia o revisa el fondo'
im.save(f'img/{name}.png'); print('img/%s.png' % name, im.size, 'fondo', bg)
