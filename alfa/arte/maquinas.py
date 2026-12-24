"""Máquinas de habilidad vistas desde arriba, en celdas de 220: moto de luz con quien la conduce (mirando a la derecha) y armario de servidores. Diseño propio.
python maquinas.py salida.png piezas"""
from vehiculos import *
CIAN = '#2fe0ff'
def luz(): return glow(5)
def negro(): return mat('negroM', .16, metal=.25, noise=.03, ao=.7, coat=1)
def goma(): return mat('gomaM', .5, noise=.05, ao=.8, coat=.25)
def neon(P_, r=1.1, col=CIAN): B(luz(), True).add(tube(P_, r, 8), col)
def moto():
    for x, R in ((-58, 27), (58, 27)):   # ruedas anchas de una pieza, con el aro encendido a cada lado
        B(goma(), True).add(tr(lathe([(0, -10), (R-5, -10), (R-1, -7), (R, 0), (R-1, 7), (R-5, 10), (0, 10)], 48), x, 0, R, tilt=('X', math.pi/2)), '#11161f')
        for s in (-1, 1): B(luz(), True).add(tr(torus(R-3.4, 1.3, 48, 8), x, s*9.4, R, tilt=('X', math.pi/2)), CIAN)
        [B(goma()).add(tr(cbox(3.2, 16, 1.6, .5), x+math.sin(a)*R, 0, R+math.cos(a)*R), '#1d2431') for a in np.linspace(-1.1, 1.1, 9)]
    pr([(-84, 0), (-78, -13), (-40, -19), (6, -17), (44, -19), (80, -13), (92, 0), (80, 13), (44, 19), (6, 17), (-40, 19), (-78, 13)], 30, 46, '#141b28', negro(), 7)   # carenado largo que abraza las dos ruedas
    pr([(-80, 0), (-72, -8), (-46, -11), (-34, 0), (-46, 11), (-72, 8)], 45, 56, '#1d2636', negro(), 4.4); pr([(34, 0), (46, -12), (74, -9), (90, 0), (74, 9), (46, 12)], 45, 57, '#1d2636', negro(), 5)
    for s in (-1, 1):
        neon([(-80, s*6, 53), (-66, s*10.5, 51), (-40, s*15.5, 48.5), (4, s*14, 48.5), (42, s*15.5, 48.5), (72, s*10.5, 51), (88, s*3, 50)], 1.25); pr([(-30, s*16), (24, s*16), (18, s*23), (-22, s*23)], 26, 38, '#1a2230', negro(), 3); neon([(-22, s*22.4, 34), (17, s*22.4, 34)], .9)
        pr([(-88, s*5), (-76, s*12), (-92, s*15), (-98, s*9)], 38, 46, '#141b28', negro(), 1.6)
    pr([(50, -4.4), (82, -2.6), (84, 0), (82, 2.6), (50, 4.4)], 56.4, 59, '#8fd9ea', vidrio(), 1)
    # quien conduce: tumbado sobre el depósito, casco liso, manos en el manillar
    B(negro(), True).add(tr(ball(1, 26), -10, 0, 58, s=(27, 14.5, 9)), '#1b2331'); B(negro(), True).add(tr(ball(1, 22), 12, 0, 62, s=(15, 17, 8.5)), '#232d3f')
    for s in (-1, 1):
        B(negro(), True).add(tube([(-24, s*8, 57), (-44, s*13, 52), (-58, s*12, 46)], 6.2, 12), '#1b2331'); B(negro(), True).add(tube([(13, s*14, 62), (28, s*20, 58), (42, s*17, 56)], 4.7, 12), '#1b2331'); B(goma(), True).add(tr(ball(5.2, 16), 44, s*16, 56), '#2b3548')
        neon([(-34, s*9.6, 60), (-10, s*8, 67), (10, s*7.4, 70.6)], 1); neon([(17, s*17.6, 65), (28, s*21.4, 62.4), (39, s*18.6, 60.6)], .8)
    B(metal(), True).add(tube([(43, -23, 54), (48, -10, 56), (48, 10, 56), (43, 23, 54)], 2, 10), '#98a6b8')
    B(luz()).add(tr(torus(5.4, 1.2, 32, 8), -6, 0, 67.2), CIAN); B(negro(), True).add(tr(ball(1, 30), 28, 0, 69, s=(13.4, 11.4, 11.4)), '#202a3c'); B(vidrio(), True).add(tr(ball(1, 26), 33, 0, 70, s=(10.4, 9.6, 9)), '#56e6ff'); neon([(15.4, 0, 74.6), (24, 0, 80.2), (31, 0, 80.6)], 1)
def armario():
    pr([(-88, -50), (88, -50), (88, 50), (-88, 50)], 0, 10, '#232a36', metal(), 3); pr([(-82, -44), (82, -44), (82, 44), (-82, 44)], 9, 74, '#151a24', gloss(), 5)
    for x in (-57, 57):   # ventiladores del techo con rejilla
        B(metal(), True).add(tr(torus(20, 2.6, 40, 10), x, 0, 75), '#5a6679'); B(cloth()).add(tr(cyl(19, 3, 40, .3), x, 0, 72.6), '#070a10')
        for a in range(7): t = a*math.tau/7; B(metal()).add(tr(prism([(3, -2), (17, -7), (18, 1), (3, 3)], 0, 1.4, .4), x, 0, 75, rot=t), '#39445a')
        B(metal(), True).add(tr(ball(1, 16), x, 0, 76, s=(5, 5, 3)), '#8592a8'); [B(metal(), True).add(tr(torus(r, .8, 36, 6), x, 0, 79), '#7a879c') for r in (8, 14)]
    pr([(-32, -38), (32, -38), (32, 38), (-32, 38)], 73, 77, '#0b0f17', gloss(), 1.6)
    for i in range(6):   # placas de cálculo en ranuras
        y = -31+i*12.4; cj(-28, 28, 9, 7, '#2b3444', metal(), 1.4, 76, y); cj(-26, 2, 6, 1.4, '#424e63', metal(), .4, 83, y); [cj(5+k*6, 9+k*6, 3, 1, '#0b0f17', cloth(), .2, 83, y) for k in range(4)]
    for s in (-1, 1):
        B(glow(4)).add(tr(cbox(156, 1.8, 2, .4), 0, s*42.6, 74), '#5aa2ff'); [B(metal(), True).add(tr(cyl(2.4, 2.4, 12, .5), x, s*36, 74), '#8a97ab') for x in (-78, 78)]
        B(cloth(), True).add(tube([(-36, s*30, 78), (-40, s*34, 80), (-60, s*32, 79), (-78, s*24, 77), (-84, s*18, 60)], 2.4, 10), '#2d6fd6' if s < 0 else '#d6483a'); B(cloth(), True).add(tube([(36, s*28, 78), (42, s*33, 80), (62, s*31, 79), (80, s*22, 74)], 2.2, 10), '#e6a62a' if s < 0 else '#2d6fd6')
    B(gloss()).add(tr(cbox(12, 78, 2.4, .6), -40, 0, 74), '#1f2735'); [B(glow(4), True).add(tr(ball(1.5, 8), -40, y, 75.6), c) for y, c in zip(range(-32, 33, 8), ['#4aff8a', '#4aff8a', '#5aa2ff', '#4aff8a', '#ffc63a', '#4aff8a', '#5aa2ff', '#4aff8a', '#4aff8a'])]
def piezas(out):
    for i, f in enumerate((moto, armario)): seed(17+i); grupo(f, 110+i*220, 110)
    shoot(out, 0, 0, 440, 220, float(os.environ.get('ESC', 2)), 40, alpha=True, expo=-.1)
if __name__ == '__main__': correr('maquinas', [], {'piezas': piezas})
