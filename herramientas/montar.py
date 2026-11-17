#!/usr/bin/env python3
"""Montaje de resultados de grabar.js (necesita PIL).

  python3 herramientas/montar.py gif      CARPETA --salida X.gif [--ancho 480] [--ms 150] [--max-mb 2.5] [--desde 0 --hasta N]
  python3 herramientas/montar.py hoja     CARPETA --salida X.png [--n 12] [--cols 4] [--ancho 2000] [--indices 3,8,12]
  python3 herramientas/montar.py comparar CARPETA --salida X.gif [--ref referencia/ulti_rey_hielo.gif] [--alto 360] [--max-mb 6]  (+ X-hoja.png)
  python3 herramientas/montar.py zoom     PNG|CARPETA --rect x,y,w,h --salida X.png|X.gif [--escala 2]

CARPETA = carpeta de una secuencia (f000.png, f001.png...; meta.json opcional con «cada» en ms).
"""
import argparse
import glob
import io
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(RAIZ, 'referencia', 'ulti_rey_hielo.gif')


def fuente(tam):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf',
              '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, tam)
    try:
        return ImageFont.load_default(size=tam)
    except TypeError:
        return ImageFont.load_default()


def leer_secuencia(carpeta, desde=0, hasta=None):
    if os.path.isfile(carpeta) and carpeta.lower().endswith('.gif'):
        im = Image.open(carpeta)
        fr = []
        for i in range(im.n_frames):
            im.seek(i)
            fr.append(im.convert('RGB'))
        return fr[desde:hasta], im.info.get('duration', 150)
    archivos = sorted(glob.glob(os.path.join(carpeta, '*.png')))
    if not archivos:
        sys.exit(f'No hay PNG en {carpeta}')
    ms = 150
    meta = os.path.join(carpeta, 'meta.json')
    if os.path.exists(meta):
        try:
            ms = json.load(open(meta)).get('cada', 150)
        except Exception:
            pass
    archivos = archivos[desde:hasta]
    return [Image.open(f).convert('RGB') for f in archivos], ms


def escalar_ancho(im, ancho):
    if im.width == ancho:
        return im
    return im.resize((ancho, max(1, round(im.height * ancho / im.width))), Image.LANCZOS)


def escalar_alto(im, alto):
    if im.height == alto:
        return im
    return im.resize((max(1, round(im.width * alto / im.height)), alto), Image.LANCZOS)


def codificar_gif(frames, ms, colores, umbral):
    """GIF con paleta común y «con pérdida» suave: un píxel que casi no cambia se deja transparente (se ve el del
    fotograma anterior). El umbral compara con el original, así los errores no se acumulan ni dejan manchas."""
    muestra = frames[:: max(1, len(frames) // 12)]
    w, h = muestra[0].size
    mosaico = Image.new('RGB', (w, h * len(muestra)))
    for i, f in enumerate(muestra):
        mosaico.paste(f, (0, h * i))
    pal = mosaico.quantize(colors=colores - 1, method=Image.Quantize.MEDIANCUT)   # el índice 255 = transparente
    paleta = pal.getpalette()[: 3 * (colores - 1)]
    paleta_np = np.array(paleta, dtype=np.int16).reshape(-1, 3)
    paleta_256 = paleta + [0, 0, 0] * (256 - (colores - 1))
    salida, anterior = [], None
    for f in frames:
        idx = np.array(f.quantize(palette=pal, dither=Image.Dither.NONE))
        visto = paleta_np[idx]
        if anterior is not None and umbral > 0:
            orig = np.asarray(f, dtype=np.int16)
            igual = np.abs(anterior - orig).sum(axis=2) <= np.abs(visto - orig).sum(axis=2) + umbral
            idx = idx.copy()
            idx[igual] = 255
            visto = np.where(igual[..., None], anterior, visto)
        anterior = visto
        im = Image.fromarray(idx.astype(np.uint8), 'P')
        im.putpalette(paleta_256)
        salida.append(im)
    buf = io.BytesIO()
    salida[0].save(buf, format='GIF', save_all=True, append_images=salida[1:], duration=ms, loop=0,
                   transparency=255, disposal=1, optimize=False)
    return buf.getvalue()


# escalones para que quepa en max_mb: primero menos colores y algo de pérdida; después, menos ancho
ESCALONES = [(256, 0), (192, 8), (128, 12), (96, 16), (64, 20), (64, 24)]


def guardar_gif(frames, ms, salida, max_mb):
    """Guarda el GIF con la mejor calidad que quepa en max_mb (0 = sin límite)."""
    limite = max_mb * 1024 * 1024 if max_mb else float('inf')
    w0 = frames[0].width
    escala, datos, c, u = 1.0, None, 256, 0
    while True:
        fr = frames if escala == 1.0 else [escalar_ancho(f, int(w0 * escala)) for f in frames]
        for c, u in ESCALONES:
            datos = codificar_gif(fr, ms, c, u)
            if len(datos) <= limite:
                break
        if len(datos) <= limite or w0 * escala <= 320:
            break
        escala = max(320 / w0, escala * max(0.6, min(0.93, (limite / len(datos)) ** 0.5 * 0.97)))
    if len(datos) > limite:
        print(f'AVISO: no cabe en {max_mb} MB ni a {fr[0].width} px; usa --paso 2 (la mitad de fotogramas) o --hasta', file=sys.stderr)
    os.makedirs(os.path.dirname(os.path.abspath(salida)), exist_ok=True)
    with open(salida, 'wb') as fh:
        fh.write(datos)
    return len(datos), fr[0].size, f'{c} colores, pérdida {u}'


def cmd_gif(a):
    frames, ms = leer_secuencia(a.carpeta, a.desde, a.hasta)
    ms = (a.ms or ms) * a.paso
    frames = [escalar_ancho(f, a.ancho) for f in frames[:: a.paso]]
    peso, tam, c = guardar_gif(frames, ms, a.salida, a.max_mb)
    print(f'GIF {a.salida}: {len(frames)} fotogramas a {ms} ms, {tam[0]}x{tam[1]}, {c}, {peso / 1048576:.2f} MB')


def hacer_hoja(frames, ms, salida, n=12, cols=4, ancho=2000, indices=''):
    total = len(frames)
    if indices:
        idx = [int(x) for x in indices.split(',') if x.strip() != '']
    else:
        k = min(n, total)
        idx = [round(i * (total - 1) / max(1, k - 1)) for i in range(k)]
    idx = [i for i in idx if 0 <= i < total]
    cols = min(cols, len(idx))
    filas = (len(idx) + cols - 1) // cols
    cw = ancho // cols
    ch = round(frames[0].height * cw / frames[0].width)
    hoja = Image.new('RGB', (cw * cols, ch * filas), (0, 0, 0))
    d = ImageDraw.Draw(hoja)
    f = fuente(max(14, cw // 22))
    for j, i in enumerate(idx):
        x, y = (j % cols) * cw, (j // cols) * ch
        hoja.paste(frames[i].resize((cw, ch), Image.LANCZOS), (x, y))
        d.text((x + 6, y + ch - max(14, cw // 22) - 10), f'{i:02d} · {i * ms / 1000:.2f} s', fill=(250, 204, 21), font=f,
               stroke_width=2, stroke_fill=(0, 0, 0))
        d.rectangle([x, y, x + cw - 1, y + ch - 1], outline=(0, 0, 0), width=2)
    os.makedirs(os.path.dirname(os.path.abspath(salida)), exist_ok=True)
    hoja.save(salida, optimize=True)
    return idx, hoja.size


def cmd_hoja(a):
    frames, ms = leer_secuencia(a.carpeta)
    idx, tam = hacer_hoja(frames, ms, a.salida, a.n, a.cols, a.ancho, a.indices)
    print(f'Hoja {a.salida}: {len(idx)} momentos {idx}, {tam[0]}x{tam[1]}')


def cmd_comparar(a):
    nuevo, ms = leer_secuencia(a.carpeta)
    ref, ms_ref = leer_secuencia(a.ref)
    alto = a.alto
    nuevo = [escalar_alto(f, alto) for f in nuevo]
    ref = [escalar_alto(f, alto) for f in ref]
    f = fuente(max(12, alto // 26))
    hueco = 6
    w = nuevo[0].width + hueco + ref[0].width
    n = max(len(nuevo), len(ref)) if not a.solo_nuevo else len(nuevo)
    out = []
    for i in range(n):
        lienzo = Image.new('RGB', (w, alto), (0, 0, 0))
        lienzo.paste(nuevo[i % len(nuevo)], (0, 0))
        lienzo.paste(ref[i % len(ref)], (nuevo[0].width + hueco, 0))
        d = ImageDraw.Draw(lienzo)
        d.text((6, 4), a.titulo or 'Nuevo', fill=(250, 204, 21), font=f, stroke_width=2, stroke_fill=(0, 0, 0))
        d.text((nuevo[0].width + hueco + 6, 4), 'Referencia: Rey Hielo', fill=(125, 211, 252), font=f, stroke_width=2, stroke_fill=(0, 0, 0))
        out.append(lienzo)
    peso, tam, c = guardar_gif(out, a.ms or ms, a.salida, a.max_mb)
    hoja = os.path.splitext(a.salida)[0] + '-hoja.png'   # los mismos 12 momentos, lado a lado, para mirarlos quieto
    hacer_hoja(out, a.ms or ms, hoja, 12, 3, 2400)
    print(f'Hoja comparativa {hoja}')
    print(f'Comparativa {a.salida}: {n} fotogramas ({len(nuevo)} nuevos / {len(ref)} referencia), {tam[0]}x{tam[1]}, {c}, {peso / 1048576:.2f} MB')


def cmd_zoom(a):
    x, y, w, h = [int(float(v)) for v in a.rect.split(',')]
    if os.path.isfile(a.entrada) and a.entrada.lower().endswith('.png'):
        im = Image.open(a.entrada).convert('RGB').crop((x, y, x + w, y + h))
        im = im.resize((round(w * a.escala), round(h * a.escala)), Image.LANCZOS)
        os.makedirs(os.path.dirname(os.path.abspath(a.salida)), exist_ok=True)
        im.save(a.salida)
        print(f'Zoom {a.salida}: {im.width}x{im.height}')
        return
    frames, ms = leer_secuencia(a.entrada, a.desde, a.hasta)
    frames = [f.crop((x, y, x + w, y + h)).resize((round(w * a.escala), round(h * a.escala)), Image.LANCZOS) for f in frames]
    peso, tam, c = guardar_gif(frames, ms, a.salida, a.max_mb)
    print(f'Zoom {a.salida}: {len(frames)} fotogramas, {tam[0]}x{tam[1]}, {peso / 1048576:.2f} MB')


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    s = p.add_subparsers(dest='cmd', required=True)
    g = s.add_parser('gif'); g.add_argument('carpeta'); g.add_argument('--salida', required=True); g.add_argument('--ancho', type=int, default=480)
    g.add_argument('--ms', type=int, default=0); g.add_argument('--max-mb', type=float, default=2.5); g.add_argument('--desde', type=int, default=0); g.add_argument('--hasta', type=int, default=None)
    g.add_argument('--paso', type=int, default=1)
    h = s.add_parser('hoja'); h.add_argument('carpeta'); h.add_argument('--salida', required=True); h.add_argument('--n', type=int, default=12)
    h.add_argument('--cols', type=int, default=4); h.add_argument('--ancho', type=int, default=2000); h.add_argument('--indices', default='')
    c = s.add_parser('comparar'); c.add_argument('carpeta'); c.add_argument('--salida', required=True); c.add_argument('--ref', default=REF)
    c.add_argument('--alto', type=int, default=360); c.add_argument('--ms', type=int, default=0); c.add_argument('--max-mb', type=float, default=6)
    c.add_argument('--titulo', default=''); c.add_argument('--solo-nuevo', action='store_true')
    z = s.add_parser('zoom'); z.add_argument('entrada'); z.add_argument('--rect', required=True); z.add_argument('--salida', required=True)
    z.add_argument('--escala', type=float, default=2); z.add_argument('--max-mb', type=float, default=2.5); z.add_argument('--desde', type=int, default=0); z.add_argument('--hasta', type=int, default=None)
    a = p.parse_args()
    {'gif': cmd_gif, 'hoja': cmd_hoja, 'comparar': cmd_comparar, 'zoom': cmd_zoom}[a.cmd](a)


if __name__ == '__main__':
    main()
