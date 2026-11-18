# Junta la primera fila (o la que se pida) de varias hojas de contacto en una sola imagen pequeña para revisarla.
# uso: python3 herramientas/ejemplos/hoja4.py carpeta salida.png nombre1[:fila] nombre2[:fila] ...
import sys
from PIL import Image
d, out, names = sys.argv[1], sys.argv[2], sys.argv[3:]
ims = []
for n in names:
    nm, _, row = n.partition(':'); im = Image.open(f'{d}/{nm}-hoja.png'); w, h = im.size; r = int(row or 0)
    ims.append(im.crop((0, h // 3 * r, w, h // 3 * (r + 1))))
w, h = ims[0].size; c = Image.new('RGB', (w, h * len(ims)))
for i, im in enumerate(ims): c.paste(im, (0, i * h))
c.resize((1000, int(1000 * c.height / c.width))).save(out)
