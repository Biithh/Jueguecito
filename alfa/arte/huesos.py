"""Huesos vistos desde arriba, en celdas de 260x90: entero, agrietado, partido y astilla. Caña de 26 de grueso; las cabezas ocupan 44 px por lado (el juego estira solo la caña). python huesos.py salida.png piezas"""
from vehiculos import *
def hue(): return mat('hueso', .46, metal=0, noise=.12, nscale=.09, ao=1.1, coat=.18)
C1, C2, HOY = '#b9b2a6', '#8d8272', '#3a3028'
def cana(x0, x1, r=11.5, z=15):
    n = 26; P = [(0, 0)]+[(r*(1-.2*math.sin(math.pi*k/n)+.015*math.sin(k*2.7)), (x1-x0)*k/n) for k in range(n+1)]+[(0, x1-x0)]
    B(hue(), True).add(tr(lathe(P, 40), x0, 0, z, tilt=('Y', math.pi/2)), C1)
def cabeza(x, s, z=15):
    for y, r in ((-12.5, 14.2), (12.5, 13.4)):
        B(hue(), True).add(tr(ball(r, 30), x+s*1.5, y, z), C1); B(hue(), True).add(tr(ball(r*.62, 22), x+s*6.5, y*1.06, z+3.5), '#c6c0b5')
    B(hue(), True).add(tr(ball(11.5, 26), x-s*7, 0, z), C1)
def grieta(pts, z=25.2): B(hue(), True).add(tube([(x, y, z-abs(y)*.32) for x, y in pts], .5, 6), HOY)
def poros(x0, x1, n):
    for _ in range(n): x = RNG.uniform(x0, x1); y = RNG.uniform(-6, 6); B(hue(), True).add(tr(ball(RNG.uniform(.7, 1.3), 8), x, y, 15+math.sqrt(max(0, 100-y*y))-.4), C2)
def entero(): cana(-88, 88); cabeza(-94, -1); cabeza(94, 1); poros(-70, 70, 12)
def agrietado(): entero(); grieta([(-30, -6), (-22, -1), (-24, 3), (-14, 7)]); grieta([(-22, -1), (-10, -3), (-2, 0)]); grieta([(38, 6), (44, 1), (40, -3), (48, -7)])
def punta(x0, x1, r=11):   # caña partida: acaba en picos
    P = [(x0, -r*.9), (x1-16, -r*.92), (x1-6, -r*.55), (x1-14, -r*.25), (x1+6, 0), (x1-10, r*.3), (x1-2, r*.62), (x1-18, r*.9), (x0, r*.9)]; slab(Polygon(P), 6, 24, C1, hue(), 6); B(hue(), True).add(tr(ball(4.5, 14), x1-20, 0, 20), HOY)
def partido(): punta(-60, 40); cabeza(-66, -1); poros(-50, 10, 6); grieta([(-40, 5), (-30, 0), (-34, -4)])
def astilla(): slab(Polygon([(-44, -6), (-10, -9), (18, -7), (46, 1), (14, 6), (-20, 9), (-38, 4)]), 6, 20, C1, hue(), 5); grieta([(-24, 0), (-8, 2), (8, -1)], 20.6)
def piezas(out):
    for i, f in enumerate((entero, agrietado, partido, astilla)): seed(81+i); grupo(f, 130+(i % 2)*260, 45+(i//2)*90)
    shoot(out, 0, 0, 520, 180, float(os.environ.get('ESC', 2)), int(os.environ.get('MU', 40)), alpha=True, expo=-.35)
if __name__ == '__main__': correr('huesos', [], {'piezas': piezas})
