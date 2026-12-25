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
def octo(r, g=math.pi/8): return [(math.cos(g+i*math.pi/4)*r, math.sin(g+i*math.pi/4)*r) for i in range(8)]
def torre():   # torre de cómputo: chasis octogonal clavado al suelo con cuatro patas, corona de tarjetas, ventiladores y refrigerante encendido
    AZ = '#4f9dff'; pol_ = lambda a, r, z=0: (math.cos(a)*r, math.sin(a)*r, z)
    for i in range(4):   # patas hidráulicas con zapata
        a = math.pi/4+i*math.pi/2; B(metal(), True).add(tr(cyl(15, 7, 28, 2), *pol_(a, 92)), '#39445a'); B(metal(), True).add(tr(torus(11, 1.6, 28, 8), *pol_(a, 92, 7)), '#8a97ab'); B(metal(), True).add(tube([pol_(a, 92, 10), pol_(a, 76, 26), pol_(a, 60, 30)], 6.4, 12), '#aab6c8'); B(gloss(), True).add(tube([pol_(a, 84, 20), pol_(a, 70, 30)], 8.4, 14), '#1d2636')
    pr(octo(82), 8, 26, '#2a3342', metal(), 4); pr(octo(76), 25, 48, '#151b27', gloss(), 5); pr(octo(79), 30, 35, '#4a566b', metal(), 1.4)
    B(glow(4), True).add(tr(torus(63, 2.3, 96, 10), 0, 0, 49.5), AZ); [B(metal(), True).add(tr(cbox(9, 9, 7, 1.4), *pol_(i*math.pi/4+math.pi/8, 63, 46), rot=i*math.pi/4+math.pi/8), '#7d8aa0') for i in range(8)]
    for i in range(8):
        a = i*math.pi/4
        if i % 2:   # ventilador
            x, y, z = pol_(a, 51, 47); B(metal(), True).add(tr(torus(14.4, 2.1, 36, 10), x, y, z+2), '#5a6679'); B(cloth()).add(tr(cyl(13.6, 2, 36, .3), x, y, z), '#070a10'); [B(metal()).add(tr(prism([(2, -2), (12, -5), (13, 1), (2, 2)], 0, 1.4, .4), x, y, z+2, rot=k*math.tau/6), '#46536b') for k in range(6)]; B(metal(), True).add(tr(ball(1, 14), x, y, z+3, s=(4, 4, 2.6)), '#9aa7bb')
        else:   # tres tarjetas de pie, con sus aletas y el canto encendido
            for k in (-1, 0, 1):
                b = a+k*.2; x, y, z = pol_(b, 50, 46); B(gloss()).add(tr(cbox(25, 6.2, 12, 1), x, y, z, rot=b), '#2c3547'); B(metal()).add(tr(cbox(23, 3.6, 1.6, .4), x, y, z+11.6, rot=b), '#77859c'); [B(metal()).add(tr(cbox(1.3, 5.2, 2.6, .2), *pol_(b, 40+j*4, z+11.4), rot=b), '#b8c3d4') for j in range(6)]; B(glow(4)).add(tr(cbox(3, 5, 2.4, .3), *pol_(b, 62.5, z+8), rot=b), ('#4aff8a', '#5aa2ff', '#ffffff')[(k+i) % 3])
    B(metal(), True).add(tr(lathe([(36, 0), (36, 8), (31, 11), (28, 8), (27, 3), (0, 3)], 64), 0, 0, 46), '#39445a'); B(glow(3), True).add(tr(torus(29, 1.3, 64, 8), 0, 0, 55), '#9cc8ff'); [B(metal(), True).add(tr(cyl(1.9, 2, 10, .4), *pol_(k*math.pi/6, 33.4, 55.4)), '#a9b5c7') for k in range(12)]
def torreta():   # cañón de luz: dos raíles, bobinas y lente
    B(metal(), True).add(tr(lathe([(25, 0), (26, 7), (21, 15), (12, 20), (0, 21)], 48), 0, 0, 0), '#e6ebf3'); B(gloss(), True).add(tr(torus(23, 2, 48, 8), 0, 0, 6), '#1a2130'); pr([(-30, -9), (-16, -13), (-16, 13), (-30, 9)], 4, 16, '#39445a', metal(), 2.4)
    for s in (-1, 1): pr([(2, s*7), (54, s*6), (66, s*8.4), (66, s*13), (20, s*17), (0, s*16)], 9, 20, '#232c3c', gloss(), 2.4); B(metal(), True).add(tube([(4, s*11.4, 21), (62, s*10, 20.4)], 1.7, 10), '#c3cddb'); B(glow(4)).add(tr(cbox(34, 1.6, 1.4, .3), 36, s*6, 19), '#5aa2ff')
    for x in (20, 32, 44): B(metal(), True).add(tr(torus(9.4, 2, 28, 8), x, 0, 14, tilt=('Y', math.pi/2)), '#d6a04a')
    B(glow(5), True).add(tr(ball(1, 18), 55, 0, 14, s=(6.4, 5, 5)), '#d4e8ff'); B(gloss(), True).add(tr(ball(1, 26), -2, 0, 17, s=(12, 12, 7)), '#10151f'); B(glow(4), True).add(tr(torus(8.4, 1.1, 34, 8), -2, 0, 23), '#8fc2ff')
def torres(out):
    seed(21); grupo(torre, 110, 110); seed(22); grupo(torreta, 330, 110); shoot(out, 0, 0, 440, 220, float(os.environ.get('ESC', 2)), 40, alpha=True, expo=-.05)
def piezas(out):
    for i, f in enumerate((moto, armario)): seed(17+i); grupo(f, 110+i*220, 110)
    shoot(out, 0, 0, 440, 220, float(os.environ.get('ESC', 2)), 40, alpha=True, expo=-.1)
if __name__ == '__main__': correr('maquinas', [], {'piezas': piezas, 'torres': torres})   # torres → fx-torre.webp
