"""Armas de mano vistas desde arriba y mirando a la derecha, en celdas de 130 (js/153-manos.js). Diseño propio.
python manos.py salida.png piezas · python manos.py monta salida.png"""
from mapa import *
from armas import eje, hoja_, ace, vuelta
def laton(): return mat('laton', .28, metal=.3, noise=.06, ao=.6, coat=.7)
def T(p, r, c, m, n=8): B(m, True).add(tube(p, r, n), c)
AZ, AZ2, NG, CL = '#5a6675', '#7c8a9b', '#262c36', '#c3cdd8'
def cj(x0, x1, w, h, col, m=None, b=1.6, z=4, y=0): B(m or gloss()).add(tr(cbox(x1-x0, w, h, b), (x0+x1)/2, y, z), col)
def pr(P_, z0, z1, col, m=None, b=1.6): B(m or gloss()).add(prism(Polygon(P_), z0, z1, b), col)
def tubo(x0, x1, r, col, y=0, z=14, m=None, n=20): eje([(r*.86, 0), (r, 1.2), (r, x1-x0-1.2), (r*.86, x1-x0)], m or metal(), col, n, y, z, x0)
def boca(x, r, y=0, z=14): eje([(r, 0), (r*1.05, 1), (r*1.05, 5), (r*.8, 6)], metal(), '#39424e', 20, y, z, x)
def riel(x0, x1, w, z, col=NG, y=0): [cj(x, x+3, w, 2.4, col, None, .6, z, y) for x in np.arange(x0, x1, 5)]
def culata(x0, x1, w0, w1, col, m=None): pr([(x0, -w0/2), (x0+4, -w0/2-1), (x1, -w1/2), (x1, w1/2), (x0+4, w0/2+1), (x0, w0/2)], 5, 19, col, m or wood(), 3)
def fusil():   # fusil de asalto dorado: culata, cajón de mecanismos con carril, visor, cargador ladeado y bocacha
    G, G2 = '#f2b930', '#c98a18'; culata(-55, -27, 15, 10, '#7a4a24'); cj(-55, -52, 17, 15, NG); cj(-28, 14, 17, 17, G, laton(), 2.4); cj(-24, 6, 10, 4, G2, laton(), 1, 20); riel(-22, 10, 7, 23); cj(12, 36, 13, 13, '#8c5a2c', wood(), 2.4, 6); [cj(x, x+2.4, 14.4, 8, '#4d2f16', None, .6, 12) for x in (16, 22, 28)]
    tubo(34, 52, 3.2, '#8f9bab'); boca(49, 4.6); pr([(-8, 7), (6, 7), (9, 22), (-3, 24)], 4, 12, G2, laton(), 1.8); cj(-14, 2, 9, 7, NG, None, 2, 25); eje([(4.4, 0), (4.8, 2), (4.8, 17), (4.2, 19)], gloss(), '#333c49', 20, 0, 32, -16); B(glow(4), True).add(tr(ball(2.4, 10), -4, 0, 36.6), '#7fe0ff')
def escopeta():   # corredera de madera, dos tubos y cartuchos en la canana lateral
    culata(-55, -22, 17, 11, '#8a4b22'); cj(-55, -51.6, 19, 15, '#a8322a'); cj(-24, 8, 16, 16, AZ, None, 2.4); cj(-16, 2, 9, 3, AZ2, None, 1, 19.4); tubo(6, 55, 4.8, AZ2, -2.6, 15); tubo(6, 46, 3.6, '#48525f', 5.4, 11); cj(16, 36, 18, 13, '#a55f2c', wood(), 3, 6); [cj(x, x+1.8, 18.6, 8, '#5f3315', None, .5, 12) for x in (19, 23.4, 27.8, 32.2)]; boca(50, 5.4, -2.6, 15); B(laton(), True).add(tr(ball(1.8, 8), 51, -2.6, 21), '#ffd76a')
    for i in range(5): tubo(-21+i*5.6, -17+i*5.6, 2.1, '#d8382c', -10.6, 17); 
def pistola(c=AZ, c2=AZ2):   # corredera estriada, ventana de expulsión y miras
    k = 1.35; cj(-30*k, -20*k, 13, 12, NG, None, 2); cj(-24*k, 30*k, 17, 17, c, None, 3); cj(-20*k, 28*k, 10, 3.4, c2, None, 1.4, 20.4); [cj(x*k, (x+1.6)*k, 17.8, 13, NG, None, .5, 7) for x in (-20, -16.6, -13.2, -9.8)]; cj(-3*k, 9*k, 7, 1.6, '#e2c06a', laton(), .6, 23.4, 3); cj(-23*k, -20*k, 9, 4, NG, None, .8, 21); cj(26*k, 28*k, 2.6, 4, '#ff6a4a', None, .8, 22); tubo(29*k, 34*k, 4.4, '#39424e')
def subfusil():   # compacto, con luces verdes, supresor y cargador lateral
    cj(-50, -44, 15, 12, NG, None, 2); [tubo(-46, -22, 1.8, '#737f8e', s*5.4, 14) for s in (-1, 1)]; cj(-24, 20, 18, 16, '#3a4452', None, 3); cj(-20, 16, 10, 4, '#566274', None, 1.4, 19); riel(-16, 12, 6, 22.6); [cj(-14, 10, 1.6, 1.4, '#54ff9a', glow(4), .4, 17.4, s*7.6) for s in (-1, 1)]; tubo(18, 50, 6.4, '#2c343f'); [tubo(x, x+1.8, 6.9, '#4a5665') for x in (24, 31, 38, 45)]; pr([(-4, 8), (8, 8), (8, 26), (-4, 26)], 5, 13, '#2c343f', None, 2); cj(-3, 7, 2, 2, '#54ff9a', glow(3), .4, 12.4, 22)
def recortada():   # dos cañones anchos, bloque de acero con remaches y puño forrado
    culata(-55, -30, 20, 13, '#6b3a1c'); vuelta(-50, -36, 7, '#3a2214', 5, 13); cj(-32, 2, 27, 18, '#6a7686', None, 4); cj(-26, -4, 15, 4, '#8b98a8', None, 1.6, 21.4); [B(laton(), True).add(tr(ball(2, 10), x, s*10, 21.6), '#e6b64a') for x in (-27, -3) for s in (-1, 1)]; [tubo(0, 53, 7.6, '#7c8898', s*7.8, 15) for s in (-1, 1)]; [(tubo(x, x+3.4, 8.6, '#39424e', s*7.8, 15)) for s in (-1, 1) for x in (10, 48)]; cj(14, 36, 28, 11, '#4d6b2a', None, 3, 5); [cj(x, x+2, 29, 8, '#2f4419', None, .6, 9) for x in (19, 25, 31)]
def jeringa():   # pistola de jeringas: depósito transparente rojo, émbolo y aguja
    cj(-40, -14, 18, 16, '#eef2f6', None, 4); cj(-36, -18, 9, 3, '#e23d3a', None, 1, 19.4); cj(-28.6, -25.4, 9, 1.4, '#ffffff', None, .4, 22); cj(-31.5, -22.5, 3, 1.4, '#ffffff', None, .4, 22); tubo(-52, -38, 3.4, CL); eje([(8, 0), (8, 3)], gloss(), '#e23d3a', 20, 0, 14, -55); eje([(8.4, 0), (9, 2), (9, 34), (7, 38)], gloss(), '#ff5a50', 24, 0, 14, -14); [tubo(x, x+1.6, 9.5, '#ffffff', m=gloss()) for x in (-6, 2, 10, 18)]; tubo(-15, -12, 10.4, CL); tubo(21, 26, 8, '#eef2f6', m=gloss()); eje([(4, 0), (3, 5), (1.3, 7), (1.1, 28), (0, 31)], ace(), '#dfe6ee', 14, 0, 14, 25); B(glow(3), True).add(tr(cbox(24, 2, 1.4, .4), 3, -4, 22), '#ffd2cc')
def obra():   # escopeta de taller: chapa amarilla, tubería y cinta
    culata(-55, -26, 17, 11, '#a56a34'); cj(-28, 10, 18, 16, '#e8a81e', None, 3); [pr([(x, -9), (x+4, -9), (x+9, 9), (x+5, 9)], 20, 20.8, '#2b2f36', None, .2) for x in (-24, -14, -4)]; tubo(8, 54, 5.4, '#7f8a97', 0, 15); [tubo(x, x+4, 6.6, '#a8642c', 0, 15) for x in (18, 36)]; tubo(8, 44, 3.4, '#5b4632', 8, 10); boca(49, 6.2, 0, 15); [B(metal(), True).add(tr(cyl(2.4, 2, 6, .5), x, s*6, 20), '#d8dee6') for x in (-25, 6) for s in (-1, 1)]
def llave():   # llave inglesa
    cj(-40, 26, 11, 8, '#a9b5c2', None, 3, 6); cj(-34, 18, 5, 1.4, '#e23d3a', None, .4, 13.4); q = circle(38, 0, 18, 40).difference(Polygon([(36, -7), (62, -8), (62, 8), (36, 7), (32, 0)])).simplify(.2); slab(q, 5, 17, '#c4ced9', gloss(), 2); q = circle(-44, 0, 10, 30).difference(circle(-44, 0, 5, 6)); B(gloss()).add(prism(q, 5, 15, 2.4), '#c4ced9')
def altavoz():   # amplificador: caja verde, bobina y campana dorada
    cj(-48, -8, 24, 18, '#5fae2a', None, 5); cj(-42, -16, 13, 3, '#2c5a14', None, 1, 21.4); [cj(x, x+4, 3+abs(i-2)*0+[4, 8, 5, 9, 6][i], 2, '#d9ff6a', glow(3), .4, 23.6) for i, x in enumerate((-40, -35, -30, -25, -20))]; tubo(-10, 4, 8, '#39424e'); [tubo(x, x+2, 9.2, '#d9a52c', m=laton()) for x in (-7, -2, 3)]; eje([(8, 0), (10, 10), (15, 24), (24, 36), (26, 38), (26, 41), (23, 41)], laton(), '#ffc83c', 36, 0, 20, 4); eje([(22, 0), (22, 1)], gloss(), '#2c5a14', 30, 0, 20, 43); tubo(-54, -46, 4, '#39424e')
def pintura():   # lanzapintura: depósito redondo de color, cuerpo amarillo y boquilla
    cj(-46, -12, 18, 15, '#ffc52e', None, 5); cj(-40, -26, 9, 3, '#e8781e', None, 1, 18.4); B(gloss(), True).add(tr(ball(17, 28), -4, 0, 22), '#22c8e8'); B(gloss(), True).add(tr(torus(17, 2.2, 36, 10), -4, 0, 22), '#ffffff'); B(gloss(), True).add(tr(cyl(6, 5, 20, 2), -4, 0, 38), '#1b2430'); tubo(12, 32, 7.4, '#ffc52e', m=gloss()); tubo(17, 20, 8.4, '#e8781e', m=gloss()); eje([(7, 0), (11, 8), (11.6, 14), (9, 15)], gloss(), '#1b2430', 24, 0, 14, 31); eje([(8.4, 0), (8.2, 1)], glow(2.6), '#35e0ff', 24, 0, 14, 45.6)
def portales():   # pistola de laboratorio: carcasa blanca, serpentín y bombilla verde
    cj(-46, 8, 21, 16, '#e9eef3', None, 6); cj(-38, -14, 12, 3, '#59687a', None, 1.2, 19.4); [cj(x, x+3, 7, 1.6, c, glow(2.4), .4, 22) for x, c in ((-35, '#ff5a4a'), (-29, '#ffd24a'), (-23, '#5affa0'))]; [B(metal(), True).add(tr(torus(8.4, 1.8, 26, 8), x, 0, 16, rot=math.pi/2, tilt=('X', math.pi/2)), '#d68a3c') for x in (9, 14, 19, 24)]; tubo(6, 28, 5, '#59687a', z=16); B(glow(3.2), True).add(tr(ball(11.4, 26), 37, 0, 16), '#7dff3a'); B(metal(), True).add(tr(torus(11, 2.2, 30, 8), 30, 0, 16, rot=math.pi/2, tilt=('X', math.pi/2)), CL); [T([(30, s*10, 16), (40, s*14, 17), (51, s*7, 16)], 1.6, CL, metal(), n=8) for s in (-1, 1)]
def canon():   # cañón de brazo: funda redonda por capas, aletas y boca de plasma
    eje([(12, 0), (15, 4), (15, 26), (12, 32)], gloss(), '#e8542c', 32, 0, 18, -50); eje([(12.6, 0), (17, 5), (17, 34), (14, 42)], gloss(), '#f0b02e', 32, 0, 18, -20); [tubo(x, x+3, 17.6, '#a8641a', 0, 18, laton(), 32) for x in (-10, 2, 12)]; eje([(11, 0), (13, 3), (13, 18), (11, 22)], gloss(), '#2f8a5c', 28, 0, 18, 21); eje([(10, 0), (9.6, 1)], glow(4), '#7dfff0', 24, 0, 18, 43.4); [cj(-34, -16, 3, 6, '#ffd76a', laton(), 1, 31, y) for y in (-7, 7)]; cj(-14, 14, 6, 3, '#7dfff0', glow(2.4), 1, 34)
def protones():   # lanza de haz: tubo negro, bobina naranja, manguera y punta con anillos
    tubo(-52, -20, 5.4, NG, m=gloss()); cj(-44, -18, 15, 14, '#5b6675', None, 3); cj(-38, -26, 7, 3, '#ff8a2a', glow(2), .8, 18); tubo(-20, 14, 6.4, '#4a5461'); [tubo(x, x+3.4, 8, '#ff8a2a', m=gloss()) for x in (-12, -4, 4)]; cj(12, 34, 12, 12, '#7f8b99', None, 3, 8); [tubo(x, x+2, 6.4, '#d8453a', m=gloss()) for x in (36, 41, 46)]; tubo(32, 50, 3.6, CL); B(glow(5), True).add(tr(ball(3.6, 14), 52, 0, 14), '#ffb84a'); T([(-46, 8, 12), (-30, 17, 10), (-8, 14, 9), (6, 8, 11)], 2.2, '#20262f', gloss(), n=10)
def baculo():   # báculo de luz: asta blanca, casquillos de oro, alas y gema
    tubo(-55, 22, 3, '#f4f1e6', m=gloss()); [tubo(x, x+5, 4.4, '#ffc83c', m=laton()) for x in (-55, -30, -4, 18)]
    for s in (-1, 1):
        for i, (L_, a) in enumerate(((26, .55), (21, .95), (15, 1.4))): B(gloss()).add(tr(prism(Polygon([(0, -2.6), (L_*.6, -4.4), (L_, 1), (L_*.6, 3.6), (0, 2.6)]), 0, 4-i*.6, 1.4), 22, s*3, 12+i*1.6, rot=s*a), ['#fff6d8', '#ffe28a', '#ffc83c'][i])
    B(laton(), True).add(tr(torus(9, 2, 30, 8), 36, 0, 15), '#ffc83c'); B(glow(3), True).add(tr(ball(6.4, 18), 36, 0, 16), '#fff3a0')
def revolver():   # tambor, cañón largo con cinta y percutor
    culata(-46, -26, 14, 11, '#6b2f5c', gloss()); cj(-28, 8, 13, 16, '#8a95a4', None, 3); B(metal(), True).add(tr(lathe([(9, 0), (11, 2), (11, 18), (9, 20)], 12), -20, 0, 15, rot=math.pi/2, tilt=('X', math.pi/2)), '#aab6c4'); tubo(4, 46, 5, '#8a95a4', 0, 16); cj(4, 44, 4, 4, '#5a6675', None, 1, 20); boca(43, 5.6, 0, 16); cj(-33, -27, 4, 5, NG, None, 1, 20); cj(41, 44, 2.4, 4, '#6aff7a', glow(2), .6, 24)
def pluma():   # estilográfica: cuerpo negro lacado, anillo de oro y plumín
    eje([(5, 0), (7.4, 3), (8, 14), (7.8, 48), (7, 58)], gloss(), '#1c2029', 24, 0, 14, -50); tubo(-22, -18, 8.8, '#ffc83c', m=laton()); tubo(4, 8, 8, '#ffc83c', m=laton()); cj(-46, -20, 2.6, 2.6, '#ffc83c', laton(), .8, 21.6); hoja_([(48, 0), (22, 8.6), (8, 6), (8, -6), (22, -8.6)], 6, '#ffd257', 13); B(gloss(), True).add(tr(cyl(1.8, 1, 14, .3), 20, 0, 19), '#1c2029'); cj(20, 44, .9, .8, '#5a3c08', None, .2, 19)
def bfg():   # el gran cañón de Doom Slayer: cuerpo ancho gris verdoso, bobinas laterales y boca con el plasma cargado (hoja aparte: fx-bfg)
    A, D, C = '#7d8a80', '#4d5852', '#a4b0a4'
    cj(-46, 12, 40, 18, D, None, 5); cj(-40, 6, 30, 10, A, None, 4, 17); cj(-34, -8, 17, 5, C, None, 2, 26); [cj(-30+k*7, -27+k*7, 13, 1.4, '#20262b', None, .4, 31) for k in range(4)]
    eje([(17, 0), (22, 4), (22, 24), (25, 28), (25, 38), (20, 42)], metal(), A, 36, 0, 16, 8); [tubo(x, x+3.4, 24, D, 0, 16, metal(), 36) for x in (14, 22)]; eje([(25.6, 0), (25.6, 3)], gloss(), '#c98a2a', 36, 0, 16, 38); eje([(18, 0), (17, 1)], glow(5), '#7dffa0', 32, 0, 16, 50); eje([(9, 0), (8, 1)], glow(9), '#eafff0', 24, 0, 16, 51.4)
    for s in (-1, 1):
        cj(-26, 16, 9, 12, D, None, 2.4, 6, s*24); [B(glow(3.4), True).add(tr(torus(4.2, 1.5, 20, 7), -20+k*9, s*24, 19), '#6dff94') for k in range(4)]; cj(-44, -30, 7, 9, '#2c3436', None, 2, 8, s*19)
    cj(-6, 3, 9, 3, '#6dff94', glow(4), 1, 27); cj(-52, -44, 26, 10, '#2c3436', None, 3, 4)
def hojaplana(P_, z, col, filo, b=.8):   # hoja con el lomo grueso y el bisel del filo más claro
    B(ace(), False).add(prism(Polygon(P_), z, z+4.4, b), col); B(ace(), False).add(prism(Polygon(filo), z+4.2, z+5, .3), '#f8fcff')
def cebollero():   # cuchillo de cocinero: hoja ancha con vientre, virola de latón y mango de madera con tres remaches
    cu = [(-14+68*t, 13.5-1.2*t-10.6*max(0, t-.35)**2/.42) for t in np.linspace(0, 1, 15)]; lom = [(-14, -11), (20, -10.5), (38, -8), (50, -3.2), (54.5, 1)]
    hojaplana(lom+[(x, y) for x, y in cu[::-1] if x < 53], 10, '#c4d0dc', [(x, y-.6) for x, y in cu if x < 51]+[(x, y-4.4+3.4*max(0, (x-26)/25)) for x, y in cu[::-1] if x < 51]); [B(ace(), True).add(tr((ball(1, 12, True)[0]*np.array([4.4, 1.5, .7]), ball(1, 12, True)[1]), x, -4, 14.4), '#9fb0c0') for x in (-4, 6, 16, 26)]
    cj(-18.5, -13, 15, 15, '#e2b04a', laton(), 2, 5); pr([(-55, -6.4), (-50, -8.4), (-36, -6), (-18, -7), (-18, 6.6), (-34, 5.4), (-47, 8.6), (-54, 9.6)], 5, 18, '#6b3517', wood(), 4); [B(laton(), True).add(tr(cyl(2.3, 1.6, 14, .6), x, .4, 17.4), '#ffd98a') for x in (-45, -34, -24)]
def tactico():   # cuchillo de combate: punta caída, sierra en el lomo, canal de sangre, guarda y mango estriado
    hojaplana([(-10, -8.4), (30, -8.4), (43, -5), (55, 4.4), (46, 8), (32, 9), (-10, 9)], 10, '#b4c0cc', [(-8, 8.4), (32, 8.4), (46, 7.4), (54, 4.4), (45, 4.2), (31, 4.8), (-8, 4.8)]); [pr([(x, -9), (x+4.4, -9), (x+2.2, -5.6)], 9, 15.6, '#39424e', metal(), .2) for x in range(-5, 24, 5)]; pr([(-4, -2.4), (30, -2.4), (36, -.6), (30, 1), (-4, 1)], 14, 14.7, '#6f7d8b', metal(), .1)
    cj(-14.5, -9.6, 25, 14, '#39424e', metal(), 1.8, 5); pr([(-50, -7), (-46, -8), (-34, -6.6), (-14, -7.4), (-14, 7.4), (-34, 6.6), (-46, 8), (-50, 7)], 5, 18, '#20262f', None, 3); [cj(x, x+2, 15, 11, '#3d4753', None, .8, 8.4) for x in (-44, -39.4, -34.8, -30.2, -25.6, -21)]; cj(-55, -49, 13, 13, '#566274', metal(), 2, 5.4)
LISTA = [fusil, escopeta, pistola, subfusil, recortada, jeringa, obra, llave, altavoz, pintura, portales, canon, protones, baculo, revolver, pluma, cebollero, tactico]
def piezas(out):
    for i, f in enumerate(LISTA): seed(60+i); grupo(f, 65+(i % 8)*130, 65+(i//8)*130)
    shoot(out, 0, 130*int(os.environ.get('FILA', 0)), 1040, 390, float(os.environ.get('ESC', 1.4)), 40, alpha=True, expo=-.2)
def solo(out): seed(80); grupo(bfg, 65, 65); shoot(out, 0, 0, 130, 130, 2, 48, alpha=True, expo=-.2)
def monta(png):   # contorno oscuro como el de los personajes y la hoja metida en js/153-manos.js (dentro del código, para que en archivo local se pueda esculpir)
    from PIL import Image, ImageFilter; import io, base64
    i = Image.open(png).convert('RGBA'); a = i.getchannel('A').point(lambda v: 255 if v > 90 else 0).resize((i.width*2, i.height*2)).filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(1.6)).resize(i.size, Image.LANCZOS); o = Image.new('RGBA', i.size, (18, 20, 28, 0)); o.putalpha(a); o.alpha_composite(i)
    b = io.BytesIO(); o.save(b, 'WEBP', quality=88, method=6); p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../js/153-manos.js'); t = open(p, encoding='utf8').read(); k = "const MANOS_IMG = '"; j = t.index(k)+len(k); open(p, 'w', encoding='utf8').write(t[:j]+'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()+t[t.index("'", j):]); print(len(b.getvalue()), 'bytes')
if __name__ == '__main__': monta(sys.argv[2]) if sys.argv[1] == 'monta' else correr('manos', [], {'piezas': piezas, 'bfg': solo})
