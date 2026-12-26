# python -B pega_agua.py foto.png carpeta salida.png : pega en la foto grande de un mapa las aguas que ha fotografiado «AGUA=carpeta python -B <mapa>.py x.png <escala> <muestras>»; la máscara es la orilla de cada agua, un pelo metida hacia dentro
import sys, json
from PIL import Image, ImageDraw, ImageFilter
Image.MAX_IMAGE_PIXELS = None
f, d, out = sys.argv[1:4]; J = json.load(open(d+'/aguas.json')); k = J['k']; X0, Y0 = J['x0'], J['y0']; a = Image.open(f); m = Image.new('L', a.size, 0)
for n, ps in J['aguas']:
    for p in ps:
        t = Image.new('L', a.size, 0); g = ImageDraw.Draw(t)
        for i, an in enumerate(p): g.polygon([((x-X0)*k, (y-Y0)*k) for x, y in an], fill=0 if i else 255)
        m.paste(255, (0, 0), t)
m = m.filter(ImageFilter.GaussianBlur(1.2)); capa = a.convert('RGB').copy()
for i, (x0, y0, x1, y1) in enumerate(J['cajas']): capa.paste(Image.open('%s/%d.png' % (d, i)).convert('RGB'), (round((x0-X0)*k), round((y0-Y0)*k)))
r = Image.composite(capa, a.convert('RGB'), m)
if a.mode == 'RGBA': r.putalpha(a.getchannel('A'))
r.save(out); print(out, r.size)
