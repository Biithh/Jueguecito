"""Shibuya (3200×3200): el gran cruce de noche, recién llovido. Paso de peatones en todas direcciones, rascacielos con pantallas, vía del tren con pasos a nivel y andén, callejón de farolillos,
santuario entre edificios, máquinas expendedoras, bocas de metro y el perro de bronce que espera. Marcas y diseños propios. python shibuya.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
import ciudad as cu
from shapely import affinity
from ciudad import edif, cartel, farola, semaforo, aire, tanque, solar, caseta, claraboya, huerto, terraza, tender, antena, parabolica, helipuerto, cancha, solario, piscina, vinilo, banco, papelera, alcorque, L_, rgb, asfalto, patio, guir
mundo(3200, lambda X, Y: np.zeros(np.shape(X))); M.sol = dict(sun=1.75, elev=48, az=-128, warm=(.66, .74, 1), sky=(.4, .34, .8), skyk=.85, soft=3)
JP = '/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf'; NEO = ['#ff4fa0', '#3fe0ff', '#ffb43c', '#8f6bff', '#59ff9c', '#ff5a4a']; TW = '#e8ecf6'
# calzadas: avenida horizontal, dos verticales que rodean los edificios centrales y el cruce abierto en medio
CALLE = unary_union([sbox(-20, 1400, 3220, 1800), sbox(1060, 470, 1290, 3220), sbox(1910, 470, 2140, 3220), sbox(1060, 1240, 2140, 1960)]); CALLE = CALLE.buffer(-40).buffer(40).buffer(30).buffer(-30); VIA = sbox(-20, 318, 3220, 482)
ACERA = sbox(0, 482, 3200, 3200).difference(CALLE); GR = ['#5a5e74', '#50546a', '#666a82', '#4a4e62']
def pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
def rot_(x, y, a, u, v): return x+math.cos(a)*u-math.sin(a)*v, y+math.sin(a)*u+math.cos(a)*v
def jp(t, x, y, s, z, c, rot=0, e=5, h=3): words(t, x, y, s, z, h, c, JP, rot=rot, emit=e)
def calles():
    slab(CALLE.buffer(4), -12, -6, '#2f3344', asfalto(), .2); m = mat('pintura', .55, noise=.25, nscale=6)
    for i in range(80): x, y = RNG.uniform(0, 3200), RNG.uniform(480, 3200); r = irreg(Point(x, y).buffer(RNG.uniform(18, 54)), -8, 9, i, 14, 4).intersection(CALLE.buffer(-6)); slab(r, -7, -5.7, '#0b1020', mat('charco', .02, noise=0, ao=0, coat=1), .1) if r.area > 200 else None
    def zebra(x, y, a, L, w=78, paso=26):   # franjas perpendiculares al paso: L largo del cruce, w ancho
        n = int(L/paso)
        for i in range(n):
            u = (i-(n-1)/2)*paso; p = rot_(x, y, a, u, 0)
            if CALLE.buffer(-4).contains(Point(p)): B(m).add(tr(cbox(paso*.52, w, 1, .3), *p, -6, rot=a), jit(TW, .06))
    for x, y, a, L in ((1600, 1300, 0, 1000), (1600, 1900, 0, 1000), (1130, 1600, math.pi/2, 484), (2070, 1600, math.pi/2, 484)): zebra(x, y, a, L)
    d = math.atan2(520, 860); X_ = []
    for s in (-1, 1): L = 830; [X_.append((rot_(1600, 1600, s*d, (i-15.5)*26, 0), s*d)) for i in range(32)]
    BANDA = affinity.rotate(sbox(1600-520, 1600-60, 1600+520, 1600+60), math.degrees(-d), origin=(1600, 1600))   # las dos diagonales; en el centro manda una y la otra llega hasta su borde
    for k, (p, a) in enumerate(X_):
        if abs(p[1]-1600) > 235: continue
        q = affinity.translate(affinity.rotate(sbox(-6.75, -48, 6.75, 48), math.degrees(a), origin=(0, 0)), *p)
        if k >= 32: q = q.difference(BANDA)
        for z in getattr(q, 'geoms', [q]):
            if z.area > 160: slab(z, -6.5, -5.5, jit(TW, .06), m, .3)
    for x0, x1 in ((0, 1040), (2160, 3200)):   # avenida: doble línea central, carriles y línea de parada
        for x in np.arange(x0+20, x1, 40): [B(m).add(tr(cbox(40, 3.4, 1, .2), x, 1600+q, -6), '#e0ac3c') for q in (-4, 4)]; int(x/40) % 2 and [B(m).add(tr(cbox(32, 3.6, 1, .2), x, 1600+q, -6), TW) for q in (-100, 100)]
    for x, y, w, h in ((1030, 1700, 14, 180), (2170, 1500, 14, 180)): B(m).add(tr(cbox(w, h, 1, .3), x, y, -6), TW)
    for cx in (1175, 2025):
        for y0, y1 in ((1990, 3200),):
            for y in np.arange(y0, y1, 40): B(m).add(tr(cbox(3.6, 26, 1, .2), cx, y+20, -6), TW) if int(y/40) % 2 and abs(y+20-2440) > 62 else None
        zebra(cx, 2440, 0, 230, 64); jp('止まれ', cx+54, 2360, 40, -6, TW, 0, .15, 1)
    for x, y in ((700, 1520), (2500, 1690), (1130, 2820), (1960, 900), (1462, 1622), (1748, 1588)): B(metal(), True).add(tr(cyl(13, 1.6, 26, .4), x, y, -6), '#434a5c'); B(metal(), True).add(tr(torus(13, 1.4, 28, 6), x, y, -5), '#6d7690'); B(metal(), True).add(tr(torus(6, 1.2, 20, 6), x, y, -4.6), '#6d7690')
def paseo():   # las dos calles del norte son peatonales: adoquín en espiga con cinta de luz, arco de entrada y puestos
    for cx, c, cc, n in ((1175, '#ff5ab0', '255,100,190', 'ひかり通り'), (2025, '#3fe0ff', '80,220,255', 'ゲーム街')):
        r = sbox(cx-113, 484, cx+113, 1212); ashlar(r, 24, 46, 46, -7, 5, ['#6e5a72', '#7c6880', '#625066', '#88748c'] if cx < 1600 else ['#566a80', '#627890', '#4c5e74', '#6e849c'], gap=1.8, b=1)
        for s in (-1, 1): slab(sbox(cx+s*84-3, 500, cx+s*84+3, 1200), -2, -.4, c, glow(2.6), .3)
        for y in (560, 700, 840, 980, 1120): B(stone(), True).add(tr(cyl(30, 1.6, 40, .4), cx, y, -2), '#d8d0e0'); B(glow(1.4), True).add(tr(torus(25, 1.6, 40, 6), cx, y, -.4), c); jp('光楽夢星音'[(y-560)//140] if cx < 1600 else '遊力技勝王'[(y-560)//140], cx, y, 30, 0, '#4a3a5a', 0, 0, 1); L_(cx, y, 150, cc, .06)
        for s in (-1, 1): B(metal(), True).add(tr(cyl(6, 96, 18, 1), cx+s*118, 1206), '#e8ecf6'); sol(cx+s*118, 1206, 8)
        B(metal()).add(tr(cbox(262, 26, 12, 4), cx, 1206, 92), '#1c1e2c'); B(glow(4)).add(tr(cbox(252, 3, 3, .6), cx, 1217, 103), c); B(glow(4)).add(tr(cbox(252, 3, 3, .6), cx, 1195, 103), c); jp(n, cx, 1207, 24, 104, '#ffffff', 0, 5)
        for y in (620, 770, 910, 1050): P_ = [(cx-116+232*t, y, 104-16*math.sin(math.pi*t)) for t in np.linspace(0, 1, 13)]; B(metal(), True).add(tube(P_, .8, 4), '#20222c'); [B(glow(6), True).add(tr(ball(3.2, 8), a, b, z-3), NEO[i % 6]) for i, (a, b, z) in enumerate(P_)]
def aceras():
    slab(ACERA.buffer(-2), -14, -1, '#2c2f40', stone(), .4); curb(ACERA.buffer(-1), 11, -10, 11, ['#9096ac', '#8288a0', '#a0a6bc'], L=46, b=2.4)
    BLQ = unary_union([sbox(200, 620, 980, 1240), sbox(2220, 620, 3000, 1240), sbox(200, 1960, 980, 2600), sbox(2220, 1960, 3000, 2600), sbox(1360, 620, 1840, 980), sbox(1360, 2240, 1840, 2600), sbox(200, 2880, 980, 3120), sbox(2220, 2880, 3000, 3120)])
    ani = ACERA.buffer(-13); ashlar(ani.difference(BLQ.buffer(-10)), 30, 30, 30, -3, 4.2, GR, gap=1.8, b=1); [slab(g.intersection(ACERA.buffer(-20)), 1, 3.6, '#c8a53a', stone(), .3) for g in [ACERA.buffer(-26).difference(ACERA.buffer(-36)).difference(BLQ.buffer(20)).difference(sbox(0, 0, 3200, 500))]]   # línea guía amarilla para invidentes
def via():   # vía con balasto, traviesas y raíles; pasos a nivel en las dos calles; andén al norte
    slab(sbox(-20, 318, 3220, 482), -14, -6, '#2a2624', soil(), .3); N = 5200; X, Y = NR.uniform(0, 3200, N), NR.uniform(322, 478, N)
    for i in range(2600): B(stone(), True).add(tr(rock(RNG.uniform(3, 6), .7), X[i], Y[i], -6), pick(['#6a6460', '#575250', '#7c7570', '#4a4644'])) if not any(a < X[i] < b for a, b in ((1050, 1300), (1900, 2150))) else None
    for x in np.arange(10, 3200, 32): [B(wood()).add(tr(cbox(13, 62, 5, 1), x, y, -5), pick(['#5b4436', '#4e3a2e', '#684e3e'])) for y in (362, 438)] if not any(a < x < b for a, b in ((1050, 1300), (1900, 2150))) else None
    for y in (362, 438): [B(metal()).add(tr(cbox(3200, 3.6, 7, .8), 1600, y+q, -1), '#c4ccda') for q in (-22, 22)]
    for cx in (1175, 2025):   # paso a nivel: tablero de goma, bandas y señales
        for a, b in ((322, 338), (343, 381), (387, 413), (419, 457), (462, 478)): B(wood()).add(tr(cbox(240, b-a-1, 7, 1), cx, (a+b)/2, -5), '#4a4d5c')
        for s, y in ((-1, 312), (1, 490)): [B(mat('pintura', .55)).add(tr(cbox(12, 11, 1.2, .2), cx-114+k*12, y, 0), ['#f2c230', '#20222c'][k % 2]) for k in range(20)]
        for x, y in ((cx-134, 500), (cx+134, 300)): B(metal(), True).add(tr(cyl(3.4, 74, 14, .6), x, y), '#e0e4ee'); [B(metal()).add(tr(cbox(44, 8, 3, .8), x, y, 74, rot=q), ['#f2c230', '#f2c230'][0]) for q in (-.6, .6)]; [B(glow(4), True).add(tr(ball(5.4, 14), x+q, y+14, 60), '#ff3040') for q in (-12, 12)]; L_(x, y+10, 90, '255,60,70', .5); sol(x, y, 8); DATA['senal'].append([x, y+14])
    A = sbox(-20, 120, 3220, 312).difference(unary_union([sbox(1050, 300, 1300, 320), sbox(1900, 300, 2150, 320)])); slab(A, -14, 6, '#50556a', stone(), 1.5); ashlar(sbox(0, 122, 3200, 296), 36, 36, 36, 5, 3, ['#7a7f96', '#70758c', '#858aa2'], gap=1.4, b=.6); slab(sbox(0, 288, 3200, 299), 7, 9.4, '#f2c230', stone(), .4)
    for x in np.arange(6, 3200, 12): B(stone(), True).add(tr(ball(2, 6), x, 293.5, 9), '#ffdc6a')
    slab(sbox(0, 303, 3200, 309), 7, 8.6, '#e8ecf6', stone(), .3); wall(0, -10, 3200, 126)
    for i, x0 in enumerate(range(20, 3200, 400)):   # cubierta de la estación: chapa ondulada, claraboyas y reloj
        B(metal()).add(tr(cbox(376, 116, 56, 2), x0+188, 58), '#3d4a66'); [B(metal(), True).add(tube([(x0+6+k*13, 4, 58), (x0+6+k*13, 118, 56)], 2.8, 6), ['#5a6a8c', '#52617f'][k % 2]) for k in range(29)]; [B(glow(1.3)).add(tr(cbox(64, 34, 3, .8), x0+90+k*98, 56, 59), '#ffe2a8') for k in range(3)]; [L_(x0+90+k*98, 130, 120, '255,220,160', .03) for k in range(3)]; lamp(x0+188, 170, 70, '#ffd9a0', 22, 14)
    jp('渋谷駅', 1600, 150, 46, 10, '#ffffff', 0, 3); B(gloss()).add(tr(cbox(190, 60, 3, 1), 1600, 150, 7), '#2f8a4a')
    for x in (300, 720, 1420, 1780, 2480, 2900): banco(x, 176); B(gloss()).add(tr(cbox(110, 7, 26, 1), x, 138, 22), ['#ff4fa0', '#3fe0ff', '#ffb43c'][x % 3]); L_(x, 160, 90, '255,190,220', .08)
    for x in (520, 1120, 2100, 2700): expende(x, 146, 0)
def expende(x, y, a, c=None):   # máquina expendedora con latas iluminadas
    c = c or RNG.choice(['#e8384a', '#f4f6fb', '#2f7ad8']); B(gloss()).add(tr(cbox(44, 28, 58, 3), x, y, 0, rot=a), c); B(glow(3)).add(tr(cbox(38, 6, 40, 1), *rot_(x, y, a, 0, 13), 14, rot=a), '#eaf8ff'); [B(gloss(), True).add(tr(cyl(2.4, 6, 10, .5), *rot_(x, y, a, -14+k*5.6, 18), 40, rot=a), NEO[k % 6]) for k in range(6)]; B(gloss()).add(tr(cbox(36, 20, 1.6, .4), x, y, 58, rot=a), mix(c, '#ffffff', .25)); L_(*rot_(x, y, a, 0, 30), 105, '215,240,255', .05); lamp(*rot_(x, y, a, 0, 34), 26, '#d8f0ff', 6, 6); solcaja(x, y, 44, 28, a)
def pantalla(x, y, w, d, z, i):   # pantalla gigante inclinada en la azotea; el juego anima el anuncio encima
    B(metal()).add(tr(cbox(w+16, d+16, 12, 3), x, y, z), '#1a1c28'); B(glow(1.2)).add(tr(cbox(w, d, 2, .4), x, y, z+11), '#141a38'); [B(metal(), True).add(tube([(x+s*w*.42, y-d/2-26, z-8), (x+s*w*.42, y-d/2, z+8)], 2.4, 8), '#5a6272') for s in (-1, 1)]; DATA['pant'].append([round(x), round(y), w, d, i]); L_(x, y+d/2+60, 230, ['255,110,190', '90,220,255', '255,190,90', '170,130,255'][i % 4], .16)
def farolillo(x, y, z, c='#ff4a3a', r=10): B(glow(2.6), True).add(tr(lathe([(r*.3, 0), (r*.86, r*.4), (r, r*.95), (r*.86, r*1.5), (r*.3, r*1.9)], 18), x, y, z), c); [B(gold(), True).add(tr(cyl(r*.36, 1.8, 10, .3), x, y, z+q), '#20222c') for q in (-1.4, r*1.9)]
def bloque_no():   # moda y música: tienda redonda, discos, piscina
    patio(200, 620, 980, 1240, GR); edif(212, 632, 470, 880, 150, '#4a4f7a', franja='#ff4fa0', toldos='o:e0485a', cosas=[(cancha, .5, .52), (aire, .1, .1), (antena, .92, .9), (aire, .9, .1)]); edif(560, 632, 968, 850, 130, '#6a4a70', franja='#3fe0ff', cosas=[(tanque, .1, .24), (aire, .9, .2), (aire, .9, .5)]); pantalla(740, 735, 230, 130, 142, 0)
    edif(212, 964, 470, 1228, 110, '#7a5a4a', toldos='s:c9483b', cosas=[(terraza, .3, .26), (claraboya, .74, .26, 70, 44), (cartel, .5, .72, 'KARAOKE', '#ffb43c', 28, 0, 4)]); edif(560, 940, 968, 1228, 160, '#3f5a7a', franja='#8f6bff', toldos='e:7a4fa8', cosas=[(vinilo, .22, .4, 62), (solar, .62, .22), (solar, .86, .22), (caseta, .9, .82)]); pantalla(800, 1120, 190, 96, 172, 1)
    calleja(515, 632, 1228, 0)
def calleja(x, y0, y1, k):   # callejón de farolillos entre edificios: cables, cajas, barras con taburetes
    r = sbox(x-42, y0, x+42, y1); cobbles(r, 22, -1, 5, ['#4a4458', '#565066', '#403b4e'], 2, 1); n = int((y1-y0)/74)
    for i in range(n):
        y = y0+40+i*74; P_ = [(x-44+88*t, y, 92-10*math.sin(math.pi*t)) for t in np.linspace(0, 1, 7)]; B(metal(), True).add(tube(P_, .8, 4), '#20222c'); [farolillo(x+q, y, 62, ['#ff4a3a', '#ffb060'][(i+j) % 2]) for j, q in enumerate((-22, 6, 30))]; L_(x, y, 110, '255,130,80', .12); lamp(x, y, 50, '#ff9060', 7, 8)
        s = -1 if i % 2 else 1; B(wood()).add(tr(cbox(12, 50, 26, 2), x+s*34, y+34), '#8a5636'); B(cloth()).add(tr(cbox(3, 54, 13, 1), x+s*39, y+34, 34), ['#c9383a', '#2f4a8a'][i % 2]); [B(wood(), True).add(tr(cyl(6, 15, 14, 1), x+s*20, y+20+q*14), '#c5404a') for q in range(3)]; [B(gloss(), True).add(tr(cyl(4, 3, 14, .6), x+s*33, y+20+q*14, 26), '#f4ecd8') for q in range(3)]; wall(x+(28 if s > 0 else -42), y+8, 14, 52)
    jp('横丁', x, y0+12, 26, 98, '#fff0d0', 0, 5); B(wood()).add(tr(cbox(92, 30, 6, 2), x, y0+14, 90), '#7a2a24'); jp('横丁', x, y1-14, 26, 98, '#fff0d0', 0, 5); B(wood()).add(tr(cbox(92, 30, 6, 2), x, y1-12, 90), '#7a2a24')
def bloque_ne():   # electrónica y juegos
    patio(2220, 620, 3000, 1240, ['#5e566e', '#544c64', '#6a627a']); edif(2232, 632, 2560, 900, 170, '#33507a', franja='#3fe0ff', toldos='o:2f7a8a', cosas=[(piscina, .3, .36, 130, 84), (terraza, .78, .3), (cartel, .5, .82, 'HOTEL LUNA', '#3fe0ff', 26, 0, 4)]); edif(2650, 632, 2988, 830, 120, '#7a3f5a', franja='#ffb43c', toldos='e:c98a2e', cosas=[(aire, .1, .2), (aire, .1, .5), (parabolica, .9, .2)]); pantalla(2830, 725, 220, 112, 132, 2)
    edif(2232, 990, 2560, 1228, 130, '#5a4a8a', franja='#59ff9c', toldos='s:4a8a5a', cosas=[(cu.mando, .24, .42), (solar, .64, .24), (tanque, .9, .24), (cartel, .68, .74, 'ARCADE', '#59ff9c', 30, 0, 4)]); edif(2650, 920, 2988, 1228, 150, '#4a5a6a', toldos='s:c9483b', cosas=[(huerto, .2, .24, 90, 70), (huerto, .52, .24, 80, 70), (claraboya, .82, .24, 70, 50), (cu.rosquilla, .3, .7, 60), (caseta, .86, .76)])
    calleja(2605, 632, 1228, 1)
def bloque_so():   # santuario escondido entre edificios
    patio(200, 1960, 980, 2600, ['#6a6660', '#5e5a56', '#76726a']); edif(212, 1972, 440, 2290, 140, '#5a4a6a', franja='#8f6bff', toldos='n:7a4fa8', cosas=[(cartel, .5, .16, 'LIBROS', '#8f6bff', 26, 0, 4), (terraza, .4, .5), (tanque, .8, .82), (aire, .2, .84)]); edif(212, 2370, 440, 2588, 100, '#7a5a4a', toldos='e:c98a2e', cosas=[(huerto, .3, .3, 80, 60), (tender, .72, .3), (caseta, .3, .78), (parabolica, .8, .76)])
    x, y = 720, 2300; g = irreg(sbox(490, 2010, 968, 2588), -5, 3, 7, 30, 5); slab(g, -4, 3, '#3c4a34', soil(), 1); lawn(g.difference(sbox(690, 1980, 750, 2600)).difference(Point(x, y).buffer(120)), 5, .06, H=(4, 9)); camino(LineString([(720, 1968), (720, 2230)]), 58, ['#a8a49a', '#98948a', '#b8b4a8'], 3, z=4, Lx=30)
    for i, yy in enumerate((2000, 2050, 2100)):   # tres arcos bermellón en fila
        [B(gloss(), True).add(tr(cyl(6.4, 74, 18, 1), x+s*44, yy), '#e0402c') for s in (-1, 1)]; [B(stone(), True).add(tr(cyl(9, 9, 18, 1.4), x+s*44, yy), '#24222a') for s in (-1, 1)]; B(gloss()).add(tr(cbox(126, 13, 8, 2), x, yy, 74), '#e0402c'); B(gloss()).add(tr(cbox(136, 9, 5, 1.6), x, yy, 82), '#24222a'); [sol(x+s*44, yy, 9) for s in (-1, 1)]; L_(x, yy, 90, '255,150,90', .06)
    B(stone()).add(tr(cbox(196, 156, 14, 3), x, 2330), '#8a867c'); casa(x, 2330, 150, 116, 0, ('#3a5a5e', '#46686c', '#324e52', '#527a7c'), '#e8d8b8', 46, 32, 16, 13, '#d8a83a', False); [farolillo(x+s*62, 2250, 40, '#fff0c0', 12) for s in (-1, 1)]; L_(x, 2250, 190, '255,220,150', .1); wall(x-86, 2264, 172, 132); lamp(x, 2246, 40, '#ffd090', 12, 10)
    for px, py in ((590, 2090), (850, 2110), (600, 2480), (860, 2490), (900, 2300), (545, 2290)): copa(px, py, RNG.uniform(62, 78), 'c', RNG.randint(0, 1))
    for s in (-1, 1): B(stone()).add(tr(cbox(22, 22, 22, 2), x+s*96, 2210), '#8a867c'); B(stone(), True).add(tr(ball(10, 14), x+s*96, 2210, 32), '#b8b4a8'); sol(x+s*96, 2210, 15)
    lago(Point(840, 2400).buffer(48), 1, 'agua', z=-2, orilla=['#8a867c', '#9a968a', '#76726a'], corte=17, prof=20) if False else None
    [rocas([(px, py, RNG.uniform(10, 18))], ['#7a766e', '#8a867c']) for px, py in ((520, 2180), (930, 2200), (520, 2400), (780, 2550))]
def bloque_se():   # comida: sushi, ramen y grandes almacenes
    patio(2220, 1960, 3000, 2600, GR); edif(2232, 1972, 2530, 2230, 150, '#7a4a4a', franja='#ff5a4a', toldos='n:c9483b', cosas=[(sushi, .5, .42), (aire, .1, .86), (aire, .9, .86)]); edif(2620, 1972, 2988, 2200, 120, '#3f6a6a', franja='#59ff9c', cosas=[(tanque, .92, .8), (aire, .08, .2)]); pantalla(2790, 2080, 230, 124, 132, 3)
    edif(2232, 2320, 2530, 2588, 120, '#6a5a3a', toldos='s:c98a2e', cosas=[(ramen, .34, .42), (cartel, .74, .5, 'RAMEN', '#ffb43c', 26, math.pi/2, 4), (caseta, .3, .86)]); edif(2620, 2290, 2988, 2588, 160, '#4a4a7a', franja='#ff4fa0', toldos='e:e0485a', cosas=[(solario, .3, .4), (claraboya, .76, .26, 90, 54), (cartel, .74, .7, 'MODA', '#ff4fa0', 30, 0, 4), (antena, .94, .92)]); calleja(2575, 1972, 2588, 2)
def sushi(x, y):   # bandeja de sushi gigante
    B(wood()).add(tr(cbox(210, 118, 8, 3), x, y), '#8a5a36'); [B(wood()).add(tr(cbox(8, 104, 10, 2), x+s*70, y, -4), '#6a4228') for s in (-1, 1)]
    for i, (c, e) in enumerate([('#ff7a50', '#ffd0b0'), ('#e8404a', '#ff9aa0'), ('#ffb43c', '#fff0c0')]): px = x-68+i*52; B(cloth()).add(tr(cbox(34, 78, 20, 9), px, y, 8), '#fbf6ea'); B(gloss()).add(tr(cbox(40, 88, 12, 5), px, y, 25), c); [B(gloss()).add(tr(cbox(34, 2.6, 1, .3), px, y-30+k*13, 36.6, rot=.32), e) for k in range(5)]
    for k in range(4): px, py = x+76+(k % 2)*0, y-39+k*26; B(leaf(), True).add(tr(cyl(12.4, 20, 26, 1), px, py, 8), '#1c3a2a'); B(cloth(), True).add(tr(cyl(10, 1.4, 24, .4), px, py, 28), '#fbf6ea'); B(gloss(), True).add(tr(cyl(4.6, 1.4, 12, .4), px, py, 29), ['#ff7a50', '#6ac04a', '#ffd23f', '#e8404a'][k])
def ramen(x, y, r=62):   # cuenco gigante de fideos
    B(gloss(), True).add(tr(lathe([(r*.5, 0), (r*.96, 18), (r, 27), (r*.93, 27), (r*.88, 18)], 52), x, y), '#c8302e'); B(gloss(), True).add(tr(cyl(r*.9, 2, 48, .4), x, y, 19), '#d88a3a')
    for k in range(17): a = RNG.uniform(0, TAU); q = RNG.uniform(.2, .6)*r; B(cloth(), True).add(tube([(x-6+math.cos(a+t)*q*(1+.1*math.sin(t*3)), y+math.sin(a+t)*q*.8, 21+k*.35+math.sin(t*2)*1.6) for t in np.linspace(0, 3.4, 16)], 1.9, 6), pick(['#f4d88a', '#ffe6a4', '#e8c670']))
    for a in (2.4, 3.5): px, py = pol(x, y, a, r*.58); B(cloth(), True).add(tr((ball(1, 18)[0]*np.array([15, 11, 7]), ball(1, 18)[1]), px, py, 27), '#fff8ea'); B(gloss(), True).add(tr((ball(1, 14)[0]*np.array([7, 6, 4]), ball(1, 14)[1]), px, py, 32), '#ff9a2a')
    px, py = pol(x, y, .7, r*.56); B(cloth(), True).add(tr(cyl(14, 4, 26, 1), px, py, 26), '#fff4ec'); B(cloth(), True).add(tube([(px+math.cos(t)*t*1.7, py+math.sin(t)*t*1.7, 31) for t in np.linspace(.4, 5.6, 22)], 1.5, 6), '#ff6a9a'); [B(leaf(), True).add(tr(torus(3, 1.1, 10, 5), *pol(x, y, RNG.uniform(0, TAU), RNG.uniform(6, r*.7)), 27), '#5ab04a') for _ in range(15)]; B(leaf()).add(tr(cbox(26, 34, 2, .6), *pol(x, y, -.8, r*.72), 30, rot=.7, tilt=('X', .3)), '#17301f'); [B(wood(), True).add(tube([(x-r*1.0, y+r*.5+q, 33), (x+r*1.05, y+r*.2+q*2.4, 31)], 2, 7), '#a8332a') for q in (0, 6)]
def centrales():   # los dos edificios de proa entre las calles
    A = Polygon([(1372, 632), (1828, 632), (1828, 868), (1740, 968), (1460, 968), (1372, 868)]); C_ = Polygon([(1460, 2252), (1740, 2252), (1828, 2352), (1828, 2588), (1372, 2588), (1372, 2352)])
    for q, col, fr in ((A, '#46507a', '#ff4fa0'), (C_, '#5a4470', '#3fe0ff')):
        slab(q, 0, 170, col, stone(), 1); slab(q.buffer(5, join_style=2).difference(q.buffer(-9, join_style=2)), 165, 179, '#8b92a6', stone(), 2); slab(q.buffer(6, join_style=2).difference(q.buffer(3, join_style=2)), 176, 181, fr, glow(5), .4); ashlar(q.buffer(-9), 34, 34, 48, 169, 3, [mix(lin(col), lin('#2a2f3c'), k) for k in (.35, .45, .55)], gap=1.6, b=.8)
        x0, y0, x1, y1 = q.bounds; [wall(x0+e, yy, x1-x0-2*e, 24) for yy in np.arange(y0, y1, 24) for e in [max(0, (yy+24-868)*.88) if q is A and yy > 850 else max(0, (2352-yy)*.88) if q is C_ and yy < 2352 else 0]]; [L_(px, py, 150, rgb(fr), .08) for px, py in list(q.exterior.coords)[:-1]]
    pantalla(1600, 880, 230, 120, 182, 1); pantalla(1600, 2350, 240, 130, 182, 0); grupo(lambda: helipuerto(0, 0, 74), 1470, 740, 170); cartel(1690, 710, '109', '#ff4fa0', 54, 0, 176) if False else cartel(1690, 720, 'S-8', '#ff4fa0', 50, 0, 176); grupo(lambda: aire(0, 0), 1790, 800, 170); grupo(lambda: tanque(0, 0), 1410, 850, 170)
    grupo(lambda: gato_neon(), 1600, 2496, 172); [grupo(lambda: solar(0, 0), x, 2500, 170) for x in (1420, 1780)]
def gato_neon():   # gato de la suerte gigante dorado, tumbado de cara al cielo
    w, r, g_ = '#f6f2ea', '#e0302e', gloss(); E = lambda x, y, z, a, b, c, col, m=None: B(m or g_, True).add(tr((ball(1, 24)[0]*np.array([a, b, c]), ball(1, 24)[1]), x, y, z), col); E(0, 24, 10, 46, 44, 24, w); E(0, -26, 16, 40, 33, 26, w); [E(s*26, -54, 16, 13, 14, 12, w) for s in (-1, 1)]; [E(s*26, -53, 24, 7, 8, 7, '#ff9ab0') for s in (-1, 1)]; B(cloth(), True).add(tr(torus(34, 4.6, 40, 10), 0, 2, 20), r); E(0, 10, 34, 9, 9, 8, '#f2c040', gold()); [E(s*14, -28, 40, 5, 6.4, 3, '#17181f') for s in (-1, 1)]; E(0, -18, 42, 3.6, 2.6, 2.4, '#ff7a90'); [B(metal(), True).add(tube([(s*12, -16+k*5, 41), (s*36, -20+k*9, 33)], .8, 5), '#3a3a44') for s in (-1, 1) for k in range(3)]; E(48, -6, 26, 13, 28, 12, w); E(48, -30, 28, 14, 13, 12, w); E(0, 34, 32, 21, 27, 6, '#f2c040', gold()); [E(s*27, 62, 14, 15, 12, 12, w) for s in (-1, 1)]; [B(glow(5), True).add(tr(torus(76, 2.2, 60, 8), 0, 4, 4), '#ffb43c')]
def _aro(x, y, r, n=30): return circle(x, y, r, n)
def t_flores(*_):   # azotea de la floristería: jardineras en flor y un girasol gigante
    for k, cs in enumerate((['#ff5a8a', '#ff9ac0'], ['#ffd23f', '#fff0a0'], ['#a878ff', '#d8c0ff'], ['#ff7a4a', '#ffc0a0'])):
        y = -42+k*28; B(wood()).add(tr(cbox(112, 21, 13, 2), -46, y), '#7a5236'); B(soil()).add(tr(cbox(104, 14, 3, .5), -46, y, 11.4), '#3a2a20')
        for i in range(9): x = -92+i*11.4; bush(x, y+RNG.uniform(-2, 2), 6.4, 13, leafs=3.4, dens=.16); [flower(x+RNG.uniform(-4, 4), y+RNG.uniform(-5, 5), 20+RNG.uniform(0, 4), RNG.uniform(4, 6), RNG.choice(cs), n=5) for _ in range(2)]
    c, s = 62, 0; [B(cloth(), True).add(tr((ball(1, 14)[0]*np.array([17, 7.2, 2.4]), ball(1, 14)[1]), c+math.cos(a)*30, s+math.sin(a)*30, 11+(i % 2)*3, rot=a), pick(['#ffc52e', '#ffb01c', '#ffd84a'])) for i, a in enumerate(np.arange(18)*TAU/18)]; B(soil(), True).add(tr(lathe([(24, 0), (24, 6), (18, 10), (.4, 11)], 40), c, s, 10), '#5a3a22')
    [B(soil(), True).add(tr(ball(1.9, 7), c+math.cos(i*2.4)*2.5*math.sqrt(i), s+math.sin(i*2.4)*2.5*math.sqrt(i), 21-.012*i*i*.4), pick(['#8a5a2c', '#6a4220'])) for i in range(76)]
def t_comics(*_):   # cómic gigante abierto con sus viñetas y una onomatopeya
    for s, V in ((-1, [(-37, -27, 58, 34, '#3fb8f0'), (-56, 14, 22, 36, '#ff5a5a'), (-23, 14, 32, 36, '#ffd23f')]), (1, [(23, -27, 32, 34, '#8f6bff'), (56, -27, 22, 34, '#ff8a3c'), (38, 14, 58, 36, '#4fd08a')])):
        B(cloth()).add(tr(cbox(76, 98, 7, 2), s*38.5, 0, 0, tilt=('Y', s*.05)), '#fbf8ee'); [slab(sbox(x-w/2, y-h/2, x+w/2, y+h/2), 8.4, 9.6, '#1a1c28', b=.3) or slab(sbox(x-w/2+1.8, y-h/2+1.8, x+w/2-1.8, y+h/2-1.8), 9.7, 10.6, c, gloss(), .3) for x, y, w, h, c in V]
    [slab(_aro(-23+a, 14+b, 4, 14), 10.7, 11.2, '#ff8a2c', gloss(), .2) for a, b in ((-8, -9), (2, -9), (10, 2), (-6, 4), (4, 11))]; [slab(_aro(x, y, r, 24), 10.7, 11.6, c, gloss(), .3) for x, y, r, c in ((-44, -26, 11, '#ffe08a'), (-56, 16, 8, '#ffd9b0'), (30, 14, 12, '#2a3f8a'), (48, 16, 8, '#fff'), (23, -26, 9, '#ffd9b0'))]; B(stone()).add(tr(cbox(3, 98, 10, 1), 0, 0), '#c9c2b0')
    B(gloss()).add(prism(star(66, 34, 40, 26, 12), 16, 22, 1.6), '#ff4a3a'); B(gloss()).add(prism(star(66, 34, 32, 21, 12), 22.4, 26, 1.2), '#ffe23f'); words('¡POW!', 66, 34, 19, 26.5, 3, '#1a1c28')
def t_dulces(*_):   # caramelo gigante, rosquilla y piruletas
    B(gloss(), True).add(tr(ball(27, 34), -46, -4, 22), '#ff4f7f'); [B(gloss(), True).add(tr(tube([(math.sin(t)*27.4*math.cos(a), math.sin(t)*27.4*math.sin(a), math.cos(t)*27.4) for t in np.linspace(.1, 1.75, 14)], 3, 6), -46, -4, 22), '#fff4f8') for a in np.arange(6)*TAU/6]
    for s in (-1, 1): [B(gloss()).add((np.array([(-46+s*24, -4, 22), (-46+s*48, -4+math.tan(a)*24-5, 14+5*(i % 2)), (-46+s*49, -4+math.tan(a)*24+5, 14+5*((i+1) % 2))]), [[0, 1, 2]]), '#ff7fa6' if i % 2 else '#ffd0de') for i, a in enumerate(np.linspace(-.75, .75, 9))]
    B(cloth(), True).add(tr(torus(22, 11.5, 44, 16), 36, -18, 10), '#d8a05c'); B(gloss(), True).add(tr(torus(22, 10.4, 44, 16, .62), 36, -18, 16), '#ff9ac8'); [B(gloss(), True).add(tr(tr(cyl(1.3, 6, 7, .4), tilt=('Y', math.pi/2)), 36+math.cos(a)*r, -18+math.sin(a)*r, 23, rot=q), c) for a, r, q, c in [(RNG.uniform(0, TAU), RNG.uniform(16, 28), RNG.uniform(0, 3), RNG.choice(['#fff', '#3fe0ff', '#ffd23f', '#8f6bff', '#59ff9c'])) for _ in range(34)]]
    for x, y, r, c in ((82, 22, 20, '#3fb8f0'), (44, 34, 15, '#8f6bff'), (88, -26, 14, '#59d08a')): B(wood(), True).add(tube([(x-6, y+r, 8), (x-14, y+r+26, 4)], 2, 7), '#f4ead6'); B(gloss()).add(tr(cyl(r, 6, 36, 2.4), x, y, 8), '#fff7fb'); B(gloss(), True).add(tube([(x+math.cos(t)*r*t/11.6, y+math.sin(t)*r*t/11.6, 14.6) for t in np.linspace(.3, 11, 70)], 2.1, 6), c)
def t_cine(*_):   # bobina de película, claqueta y un cubo de palomitas
    q = _aro(-58, 0, 42, 60).difference(unary_union([_aro(-58+math.cos(a)*25, math.sin(a)*25, 10.5, 24) for a in np.arange(5)*TAU/5]+[_aro(-58, 0, 5, 16)])); slab(_aro(-58, 0, 39, 60), 0, 5, '#22242e', gloss(), 1); slab(q, 6, 11, '#c9d0de', metal(), 1.4)
    B(gloss()).add(tr(cbox(84, 5, 16, 1), -14, 47, 0, rot=.12), '#22242e'); [B(glow(2)).add(tr(cbox(7, 1, 10, .2), -50+i*12, 43.6+i*1.45, 3, rot=.12), '#ffe8b0') for i in range(7)]
    B(gloss()).add(tr(cbox(74, 52, 7, 2), 40, 14, 0), '#23252f'); [B(cloth()).add(tr(cbox(l, 2, .8, .2), 40+a, b, 7.2), '#f4f4ee') for a, b, l in ((0, 10, 62), (0, 20, 62), (-14, 30, 34), (18, 30, 24))]
    for h, z, r in ((0, 7, 0), (1, 12, -.2)): [B(gloss()).add(tr(tr(cbox(13.4, 11, 4, .6), -30+i*14.6, 0), 40, -12-h*10, z, rot=r), '#f6f4ec' if (i+h) % 2 else '#16181f') for i in range(5)]
    x, y = 92, -28; B(cloth()).add(tr(lathe([(15, 0), (21, 26)], 24), x, y), '#f6f2ea'); [B(cloth()).add(tr(cbox(6, 2, 26, .4), x+math.cos(a)*18, y+math.sin(a)*18, 0, rot=a+math.pi/2), '#e0302e') for a in np.arange(9)*TAU/9]; [B(cloth(), True).add(tr(ball(RNG.uniform(4, 6), 9), x+math.cos(a)*r, y+math.sin(a)*r, 27+(20-r)*.4), pick(['#fff6d8', '#ffe9a8', '#fffdf4'])) for a, r in [(RNG.uniform(0, TAU), 18*math.sqrt(RNG.random())) for _ in range(46)]]
def t_te(*_):   # tetera y tazas sobre una bandeja de bambú
    [B(wood()).add(tr(cbox(178, 10, 5, 1.4), 0, -46+i*11.4), pick(['#a87c48', '#97703f', '#b88a54'])) for i in range(9)]; g = gloss(); c = '#3f8f74'
    x, y = -36, 0; B(g, True).add(tr(lathe(cur([(20, 5), (34, 14), (35, 26), (26, 38), (15, 42)], 5), 44), x, y), c); B(g, True).add(tr(lathe(cur([(17, 41), (12, 47), (3, 49), (.4, 49)], 4), 34), x, y), '#4fa588'); B(gold(), True).add(tr(ball(5, 14), x, y, 52), '#e8c060'); B(gold(), True).add(tr(torus(17, 1.4, 40, 7), x, y, 42), '#e8c060')
    B(g, True).add(tube(cur([(x+28, y, 20), (x+44, y-3, 26), (x+54, y-6, 40), (x+62, y-8, 44)]), 7, 14, 4), c); B(wood(), True).add(tube(cur([(x-14, y-16, 42), (x-30, y-4, 62), (x-14, y+16, 42)] if False else [(x-28, y-12, 34), (x-52, y-10, 36), (x-52, y+10, 36), (x-28, y+12, 34)]), 4, 10), '#7a4e2a'); [flower(x+math.cos(a)*24, y+math.sin(a)*24, 39, 6, '#ffd6e4', n=5) for a in (.8, 2.3, 4.6)]
    for a, b in ((52, 24), (72, -24)): B(g, True).add(tr(lathe([(20, 5), (22, 7), (12, 8), (.4, 8)], 34), a, b), '#eef4ea'); B(g, True).add(tr(lathe([(8, 8), (14, 14), (15.4, 24), (13.6, 24), (12.6, 18)], 34), a, b), '#eef4ea'); B(g, True).add(tr(cyl(12.8, 1.2, 30, .3), a, b, 20), '#a8c24a'); B(leaf(), True).add(tr((ball(1, 10)[0]*np.array([4.6, 2, .8]), ball(1, 10)[1]), a+2, b-3, 21.8, rot=.7), '#4f8a34')
def t_juguetes(*_):   # patito de goma, cubos con letras y una peonza
    g = gloss(); y_ = '#ffd23f'; E = lambda x, y, z, a, b, c, col, r=0: B(g, True).add(tr((ball(1, 26)[0]*np.array([a, b, c]), ball(1, 26)[1]), x, y, z, rot=r), col); E(-52, 8, 16, 36, 27, 19, y_); E(-34, -6, 40, 19, 18, 17, '#ffdb5a'); E(-12, -14, 38, 9, 7.6, 3.4, '#ff8a2c', -.35); [E(-52+4, 8+s*21, 24, 17, 8, 10, '#ffc62c', s*.2) for s in (-1, 1)]; E(-86, 14, 26, 9, 8, 6, y_); [E(-24+s*3, -8+s*11, 50, 3, 3, 2.4, '#17181f') for s in (-1, 1)]
    for a, b, z, c, t, r in ((22, 28, 0, '#e8433a', 'A', .15), (58, 32, 0, '#3f7fe0', 'B', -.2), (39, 30, 28, '#3fae5a', 'C', .4)): B(wood()).add(tr(cbox(28, 28, 27, 3), a, b, z, rot=r), '#f2e2c0'); B(g).add(tr(cbox(22, 22, 1, .4), a, b, z+27, rot=r), c); words(t, a, b, 18, z+28.2, 1.6, '#fffaf0')
    x, y = 62, -26; B(g, True).add(tr(lathe([(2, 0), (22, 14), (25, 19), (19, 23), (4, 25), (3, 36), (.3, 36.5)], 44), x, y), '#e8433a'); [B(g, True).add(tr(torus(r, 1.8, 44, 7), x, y, z), c) for r, z, c in ((23, 20.4, '#ffd23f'), (15.5, 24, '#3fb8f0'), (9, 25.4, '#fff'))]; B(gold(), True).add(tr(ball(4, 12), x, y, 37), '#ffd23f')
def sur():   # franja sur: tiendas bajas, aparcabicis, y cierre del mapa
    for x0, cols in ((200, 'a'), (2220, 'b')):
        patio(x0, 2880, x0+780, 3120, GR); K = [('#7a4a5a', '#ff4fa0', 'FLORES'), ('#4a6a7a', '#3fe0ff', 'CÓMICS'), ('#7a6a3a', '#ffb43c', 'DULCES')] if cols == 'a' else [('#4a5a8a', '#8f6bff', 'CINE'), ('#5a7a5a', '#59ff9c', 'TÉ'), ('#8a4a3a', '#ff5a4a', 'JUGUETES')]
        for i, (c, f, n) in enumerate(K): a = x0+12+i*256; edif(a, 2892, a+244, 3108, 86, c, franja=f, toldos='n:'+['c9483b', '2f7a8a', 'c98a2e'][i], cosas=[(cartel, .5, .77, n, f, 25, 0, 4), (((t_flores, t_comics, t_dulces) if cols == 'a' else (t_cine, t_te, t_juguetes))[i], .5, .34)])
def plaza_musica():   # plaza de conciertos al sur: pista de luces y escenario con batería, teclado y altavoces
    x, y = 1600, 2850; slab(circle(x, y, 142, 90), -3, 5, '#2a2c3e', metal(), 2); B(glow(4), True).add(tr(torus(140, 2.4, 90, 8), x, y, 5), '#ff4fa0'); q = circle(x, y, 132, 80)
    for i in range(-5, 6):
        for j in range(-5, 6):
            b = rrect(x+i*26-12, y+j*26-12, x+i*26+12, y+j*26+12, 3).intersection(q); c_ = lin(NEO[(i*2+j*3) % 6])
            if b.area > 90: slab(b, 4, 7, mix(c_, lin('#141626'), .55), glow(1.1), .8); d_ = b.buffer(-4.5); d_.area > 40 and slab(d_, 6.6, 7.6, mix(c_, lin('#1c1e34'), .22), glow(1.2), .5); e_ = b.buffer(-8); e_.area > 14 and slab(e_, 7.4, 8, mix(c_, lin('#ffffff'), .35), glow(1.3), .3)
    L_(x, y, 260, '255,110,200', .08); X, Y = 1600, 3085; B(wood()).add(tr(cbox(340, 130, 30, 4), X, Y), '#5a3a4a'); [B(wood()).add(tr(cbox(328, 11, 3, .8), X, Y-54+k*12, 29.5), pick(['#8a5a52', '#7a4e48', '#96655a'])) for k in range(10)]; solcaja(X, Y, 340, 130); [B(glow(5)).add(tr(cbox(332, 4, 5, 1), X, Y-66, 18), '#3fe0ff')]
    grupo(lambda: (B(gloss(), True).add(tr(cyl(20, 26, 30, 2), 0, 0), '#e0302e'), B(cloth(), True).add(tr(cyl(17, 1.4, 30, .4), 0, 0, 26), '#f6f2ea'), [(B(gloss(), True).add(tr(cyl(11, 16, 24, 2), a, b, 12), '#e0302e'), B(cloth(), True).add(tr(cyl(9.4, 1.2, 24, .3), a, b, 28), '#f6f2ea')) for a, b in ((-30, -6), (30, -6), (-14, -26), (14, -26))], [B(gold(), True).add(tr(cyl(14, 1.4, 28, .5), a, b, 38), '#f2c040') for a, b in ((-42, 16), (42, 16), (-38, -30), (38, -30))], B(cloth(), True).add(tr(cyl(11, 20, 20, 3), 0, 34), '#20222c')), X, Y+8, 32)
    grupo(lambda: (B(metal()).add(tr(cbox(92, 26, 8, 3), 0, 0, 26), '#1c1e2c'), B(gloss()).add(tr(cbox(84, 13, 2, .4), 0, -5, 34), '#f6f2ea'), [B(gloss()).add(tr(cbox(3, 8, 2, .4), -37+k*6, -2, 36), '#14161f') for k in range(13) if k % 7 not in (2, 6)], [B(glow(5), True).add(tr(ball(1.8, 8), -36+k*9, 8, 35), NEO[k % 6]) for k in range(9)]), X-108, Y-14, 32, .18)
    grupo(lambda: (B(gloss()).add(prism(star(0, 0, 27, 15, 5), 18, 24, 2), '#ffb43c'), B(wood()).add(tr(cbox(7, 66, 4, 1), 0, -48, 20), '#6a4028'), B(wood()).add(tr(cbox(12, 16, 4, 1), 0, -86, 20), '#2a1a14'), [B(metal(), True).add(tube([(a, -82, 25), (a, 10, 25)], .5, 4), '#e8ecf6') for a in (-2, 0, 2)]), X+106, Y+14, 32, .7)
    for s in (-1, 1):
        px = X+s*196; B(metal()).add(tr(cbox(46, 66, 92, 4), px, Y), '#1c1e2c'); [B(cloth(), True).add(tr(cyl(13, 2, 28, .6), px, Y+k*26, 92), '#3a3e52') for k in (-.62, .62)]; [B(glow(3), True).add(tr(torus(14, 1.2, 30, 6), px, Y+k*26, 94), '#ff4fa0') for k in (-.62, .62)]; solcaja(px, Y, 46, 66); L_(px, Y-60, 120, '255,90,170', .08)
        B(metal(), True).add(tube([(X+s*172, Y-74, 0), (X+s*172, Y-74, 128)], 4, 10), '#8f9bab'); sol(X+s*172, Y-74, 7); banco(x+s*196, y, s*math.pi/2); alcorque(x+s*188, y-128, 44, 'c', 3+s); alcorque(x+s*188, y+116, 40, 'c', 5+s)
    B(metal(), True).add(tube([(X-172, Y-74, 128), (X+172, Y-74, 128)], 4, 10), '#8f9bab')
    for k in range(6): px = X-140+k*56; B(metal(), True).add(tr(cyl(8, 14, 18, 2), px, Y-74, 118), '#2a2c3a'); B(glow(6), True).add(tr(ball(5, 12), px, Y-66, 126), NEO[k]); lamp(px, Y-50, 100, NEO[k], 5, 10)
def metro_():   # bocas de metro con escalera iluminada
    for x in (500, 2700):
        y = 1600; slab(rrect(x-150, y-92, x+150, y+112, 26), -12, -1, '#4a4e62', stone(), 1); curb(rrect(x-150, y-92, x+150, y+112, 26), 10, -10, 8, ['#9096ac', '#a0a6bc'], L=40, b=2); ashlar(rrect(x-138, y-80, x+138, y+100, 20), 28, 28, 28, -2, 4, ['#7a7f96', '#70758c', '#858aa2'], gap=1.6, b=.8)
        for k in range(8): B(stone()).add(tr(cbox(96, 9, 12, .8), x, y+30-k*9, -8-k*3), mix('#b8bed0', '#2a2c3a', k/9)); B(glow(1.6)).add(tr(cbox(96, 1.6, 1, .2), x, y+34-k*9, 4-k*3), '#ffd98a')
        B(soil()).add(tr(cbox(100, 24, 1, .1), x, y-46, 2), '#07080e'); [B(metal()).add(tr(cbox(7, 92, 26, 2), x+s*54, y-8), '#2f8a4a') for s in (-1, 1)]; B(metal()).add(tr(cbox(116, 8, 30, 2), x, y-56), '#2f8a4a'); B(glass('#bfe8ff')).add(tr(cbox(112, 36, 3, 1), x, y-40, 52), '#bfe8ff'); B(glow(4), True).add(tr(cyl(17, 5, 32, 1), x+84, y-46, 40), '#2fb85a'); B(metal(), True).add(tr(cyl(2.6, 40, 10, .4), x+84, y-46), '#3a3d45'); words('M', x+84, y-46, 26, 46, 2, '#ffffff', emit=5); lamp(x, y-10, 30, '#ffe0a0', 16, 8); L_(x, y+10, 170, '255,220,150', .05); L_(x+84, y-46, 90, '90,255,140', .1); sol(x+84, y-46, 7); wall(x-58, y-62, 7, 90); wall(x+51, y-62, 7, 90); wall(x-58, y-62, 116, 22)
        alcorque(x-112, y+62, 30, 'c', 1) if False else None; banco(x-104, y-10, math.pi/2)
def calle_viva():
    for x, y, a in ((330, 1385, math.pi/2), (760, 1385, math.pi/2), (2440, 1385, math.pi/2), (2880, 1385, math.pi/2), (330, 1815, -math.pi/2), (820, 1815, -math.pi/2), (2380, 1815, -math.pi/2), (2880, 1815, -math.pi/2), (1044, 900, 0), (2156, 900, math.pi), (1044, 2300, 0), (2156, 2300, math.pi), (1044, 2780, 0), (2156, 2780, math.pi), (1306, 1100, math.pi), (1894, 1100, 0), (1306, 2120, math.pi), (1894, 2120, 0)): farola(x, y, a)
    for x, y, a in ((1036, 1216, .8), (2164, 1216, 2.3), (1036, 1984, -.8), (2164, 1984, -2.3)): semaforo(x, y, a); DATA['peat'].append([x, y])
    for i, (x, y) in enumerate(((130, 700), (130, 960), (130, 1200), (3070, 700), (3070, 960), (3070, 1200), (130, 2060), (130, 2320), (130, 2540), (3070, 2060), (3070, 2320), (3070, 2540), (420, 2740), (760, 2740), (2440, 2740), (2780, 2740), (1600, 1060), (1600, 2150))): alcorque(x, y, 58 if i < 16 else 44, 'c', i)
    for x, y, a in ((180, 1330, 0), (900, 1330, 0), (2300, 1330, 0), (2960, 1330, 0), (180, 1880, math.pi), (2960, 1880, math.pi), (1390, 1040, 0), (1810, 1040, 0), (1420, 2170, math.pi), (1780, 2170, math.pi), (600, 2820, 0), (2600, 2820, 0), (90, 2820, 0)): expende(x, y, a)
    for x, y in ((560, 1330), (2600, 1330), (560, 1880), (2560, 1880), (1600, 990), (340, 2820), (2900, 2820)): banco(x, y); papelera(x+58, y)
    # el perro de bronce que espera, sobre su pedestal, con flores
    x, y = 860, 1890; ringstones(x, y, 44, 58, 18, -1, 7, ['#9a968c', '#8a867c', '#aaa69a'], b=2); flowerbed(circle(x, y, 43, 30).difference(circle(x, y, 26, 24)), 5, [['#ff8fc0', '#fff', '#ffd84a']], dens=.03) if False else [flower(*pol(x, y, i*TAU/22, 35+(i % 2)*5), 9, 6, ['#ff8fc0', '#ffffff', '#ffd84a'][i % 3]) for i in range(22)]; B(stone()).add(tr(cbox(44, 44, 28, 4), x, y), '#7a7670'); b_ = metal(); D = lambda a, b, z, p, q, r, rot=0: B(b_, True).add(tr((ball(1, 20)[0]*np.array([p, q, r]), ball(1, 20)[1]), x+a, y+b, 28+z, rot=rot), '#c08a4a'); D(0, -4, 12, 12, 17, 14); D(0, 12, 22, 10, 10, 11); D(0, 22, 21, 5, 8, 5); [D(s*8, 8, 32, 3.4, 5, 6) for s in (-1, 1)]; [D(s*8, 12, 4, 4, 5, 8) for s in (-1, 1)]; D(11, -18, 12, 6, 6, 5); [D(s*10, -12, 5, 6, 9, 6) for s in (-1, 1)]; B(cloth(), True).add(tr(torus(10, 2.6, 24, 8), x, y+8, 42), '#d8323a'); sol(x, y, 46); lamp(x, y+50, 50, '#ffe0b0', 8, 8); L_(x, y, 130, '255,220,170', .04)
    for x, y in ((700, 1330), (2760, 1330), (2380, 1880)):   # aparcabicis
        for k in range(6): px = x-60+k*22; B(metal(), True).add(tube([(px, y-16, 0), (px, y-16, 16), (px, y+16, 16), (px, y+16, 0)], 1.6, 6), '#9aa2b4'); k % 3 != 2 and ([B(soil(), True).add(tr(torus(9, 1.3, 22, 6), px+6, y+s*16, 10, tilt=('Y', math.pi/2)), '#14161c') for s in (-1, 1)], B(metal(), True).add(tube([(px+6, y-16, 10), (px+6, y-2, 20), (px+6, y+12, 21), (px+6, y+16, 10)], 1.5, 6), NEO[k]), B(cloth(), True).add(tr(ball(3.6, 8), px+6, y-4, 24), '#20222c'), B(metal(), True).add(tube([(px-2, y+12, 25), (px+14, y+12, 25)], 1.2, 6), '#d8dce8'))
        solcaja(x-4, y, 140, 34)
    for x, y, a, c in ((640, 1880, 0, '#c9383a'), (2720, 1880, 0, '#2f4a8a')):   # carrito de takoyaki
        puesto(x, y, 88, 48, math.pi, (c, '#f5ead2')); farolillo(x-40, y+26, 44); farolillo(x+40, y+26, 44); L_(x, y+20, 130, '255,170,100', .1); lamp(x, y+40, 40, '#ffb070', 8, 8)
# ---------------------------------------------------------------- vida de barrio: rincones en las aceras, charcos que reflejan los neones y suelo con uso
def G_(fn, x, y, a=0, z=0, s=1): grupo(fn, x, y, z, a, s)
def reflejos():   # sobre cada charco, el cielo y los neones de alrededor estirados por el agua
    R = random.Random(77); dentro = CALLE.buffer(-10); M_ = glow(.62)
    L = [(1210, 2140, 74), (1120, 2745, 50), (1990, 2560, 80), (2090, 2160, 58), (1160, 3080, 70), (2030, 3060, 84), (120, 1500, 62), (960, 1700, 58), (2400, 1520, 64), (2960, 1760, 74), (3130, 1500, 60), (1240, 1420, 46), (1900, 1760, 60), (1420, 1500, 50), (1990, 1390, 48), (240, 1700, 60)]
    for i, (x, y, r) in enumerate(L):
        q = irreg(affinity.scale(Point(x, y).buffer(r), 1.25, .74), -16, 14, 900+i, 17, 9).intersection(dentro)
        if q.is_empty: continue
        q = max(getattr(q, 'geoms', [q]), key=lambda k: k.area); C = [(x+R.uniform(-1, 1)*r, R.uniform(7, 15), lin(R.choice(NEO)), R.uniform(.5, 1)) for _ in range(5)]; shapely.prepare(q); x0, y0, x1, y1 = q.bounds
        def hf(X, Y, q=q): return np.where(shapely.contains_xy(q, X, Y), -5.2, -9.)
        def cf(X, Y, Z, C=C, i=i, y=y, r=r):
            X, Y = X.ravel(), Y.ravel(); w = X+gnoise(X, Y, .05, i, 3).ravel()*16; o = np.outer(np.ones(len(X)), lin('#141c3a'))+np.outer(np.clip(.5+gnoise(X, Y, .02, 40+i, 3).ravel(), 0, 1), lin('#222b58'))*.6
            for a, an, c, k in C: o = o+np.outer(np.exp(-((w-a)/an)**2)*k*np.clip(1-np.abs(Y-y+r*.1)/(r*.86), 0, 1)**.7*np.clip(.72+1.1*gnoise(X*.35, Y*2.4, .06, 70+i, 2).ravel(), .1, 1.1), c)*.3
            return np.clip(o, 0, 1)
        terrain(x0-2, y0-2, x1+2, y1+2, 1.6, hf, cf, M_, tag=f'charco{i}'); slab(q.buffer(4).difference(q.buffer(-1)), -7, -5.9, '#1c2130', mat('mojado', .15, noise=0, ao=0, coat=1), .1)
def carpas(x, y, R=96):   # mosaico de teselas: dos carpas que giran una detrás de otra en un remolino de agua
    B(stone(), True).add(tr(cyl(R+11, 2.4, 72, .8), x, y, -1.4), '#30344a'); B(gold(), True).add(tr(torus(R+5, 1.6, 72, 6, .5), x, y, 1.2), '#d8a83a'); m = mat('tesela', .22, noise=.12, coat=.6); P7 = 7.4; n = int(R/P7)+1
    pal = [lin(c) for c in ('#1d4f9a', '#2a78c8', '#48a8e0', '#8fdcf2')]
    # peces en coordenadas propias: t de 0 (hocico) a 1 (raíz de la cola) a lo largo del círculo, d a lo ancho
    def centro(t, d, s): a = s+t*2.25; r = R*.56+math.sin(t*5)*5+d; return math.cos(a)*r, math.sin(a)*r
    def ancho(t): return 21*math.sin(math.pi*min(1, (t*.94+.05)))**.62*(1-t*.42)+1.6
    FORMA = []; piezas_ = []
    for k, s in enumerate((.2, .2+math.pi)):
        cu_ = Polygon([centro(t, ancho(t), s) for t in np.linspace(0, 1, 40)]+[centro(t, -ancho(t), s) for t in np.linspace(1, 0, 40)]).buffer(0); al = []
        for sg in (-1, 1): al += [Polygon([centro(.27, sg*14, s), centro(.3, sg*30, s), centro(.42, sg*41, s), centro(.5, sg*36, s), centro(.42, sg*14, s)]).buffer(2), Polygon([centro(.68, sg*9, s), centro(.76, sg*21, s), centro(.84, sg*23, s), centro(.8, sg*8, s)]).buffer(1.4)]
        al.append(Polygon([centro(.95, 0, s), centro(1.08, 14, s), centro(1.3, 25, s), centro(1.2, 4, s), centro(1.2, -4, s), centro(1.3, -25, s), centro(1.08, -14, s)]).buffer(1.6)); FORMA.append(unary_union([cu_, *al]).buffer(2.4)); piezas_.append((cu_, unary_union(al).difference(cu_.buffer(1)), s, k))
    pez = unary_union(FORMA)
    for i in range(-n, n+1):
        for j in range(-n, n+1):
            u, v = i*P7, j*P7; r = math.hypot(u, v); t_ = sbox(u-P7/2+.5, v-P7/2+.5, u+P7/2-.5, v+P7/2-.5).intersection(Point(0, 0).buffer(R-1)).difference(pez)
            if t_.area < 6: continue
            c = pal[int(np.clip((math.sin(r*.17-math.atan2(v, u)*2)+1)*1.6+RNG.uniform(-.4, .6), 0, 3))]; [slab(affinity.translate(g, x, y), .6, 2.8, jit(c, .05), m, .4) for g in polys(t_) if g.area > 5]
    slab(affinity.translate(pez, x, y), .2, 1.7, '#0e2a5c', stone(), .3)
    for cu_, al, s, k in piezas_:
        for q in polys(al): [slab(affinity.translate(g, x, y), 1.4, 3, jit('#ffc8a4' if k == 0 else '#dfeaf8', .05), m, .3) for w in np.arange(-R, R, 5) for g in polys(q.buffer(-.6).intersection(affinity.rotate(sbox(-R*2, w, R*2, w+4.2), math.degrees(s+1.5), origin=(0, 0)))) if g.area > 4]
        N = 26
        for i in range(N):
            t0, t1 = i/N+.004, (i+1)/N-.004; W = ancho((t0+t1)/2)
            for j in range(-4, 5):
                d0, d1 = (j-.44)*5.4, (j+.44)*5.4; q = Polygon([centro(t0, d0, s), centro(t1, d0, s), centro(t1, d1, s), centro(t0, d1, s)]).intersection(cu_)
                if q.area < 3: continue
                t = (t0+t1)/2; rojo = (.03 < t < .2 and abs(j) < 3) or (.32+.03*j < t < .56+.02*j) or (.7 < t < .88 and j > -2) if k == 0 else (.27 < t < .47 and j < 2) or (.6+.03*j < t < .8)
                [slab(affinity.translate(g, x, y), 1.4, 4, jit((['#ff6a24', '#f4541c'][(i+j) % 2] if k == 0 else ['#e02a2a', '#c81f28'][(i+j) % 2]) if rojo else '#fff8ee', .04), m, .4) for g in polys(q)]
        for sg in (-1, 1): e_ = centro(.1, sg*10.5, s); B(m, True).add(tr(cyl(2.7, 1.6, 16, .5), x+e_[0], y+e_[1], 3.6), '#11131c')
    L_(x, y, 150, '150,210,255', .03)
def mesita(x, y, k=0, n=3, c='#c9383a', alta=0):   # mesa redonda con lo que se está tomando y taburetes
    h = 34 if alta else 25; B(metal(), True).add(tr(cyl(4, h, 12, .6), x, y), '#3a3f50'); B(wood(), True).add(tr(cyl(18, 3, 30, 1), x, y, h), pick(['#b07a48', '#a06c3e'])); z = h+3; a0 = k*1.3
    for i in range(n):
        a = a0+i*TAU/n; q = pol(x, y, a, 31); B(cloth(), True).add(tr(cyl(8.4, 4, 20, 1.6), *q, 15), c); B(metal(), True).add(tr(cyl(2.4, 15, 10, .4), *q), '#3a3f50'); p = pol(x, y, a, 10.5); t = (i+k) % 4
        if t == 0: B(gloss(), True).add(tr(lathe([(2.4, 0), (6.2, 3.4), (5.4, 3.4), (2, 1)], 18), *p, z), '#e8e4f4'); B(cloth(), True).add(tr(cyl(4.8, .6, 16, .2), *p, z+2.2), '#d8903a'); [B(wood(), True).add(tube([(p[0]-7, p[1]+s, z+4), (p[0]+7, p[1]+s*.3+2, z+4.6)], .5, 5), '#7a2a24') for s in (-1.4, 1.4)]; B(gloss(), True).add(tr(ball(1.6, 8), p[0]+1.4, p[1]-1.4, z+3), '#fff4d8')
        elif t == 1: B(gloss(), True).add(tr(cyl(3.6, 8, 16, .6), *p, z), ['#ff8fc0', '#59d0a0', '#ffb43c'][k % 3]); B(gloss(), True).add(tr(cyl(2.8, .6, 14, .2), *p, z+7.8), '#fff4e4'); B(gloss(), True).add(tube([(p[0], p[1], z+7), (p[0]+3, p[1]+1.4, z+14)], .8, 6), '#ffffff')
        elif t == 2: B(gloss()).add(tr(cbox(14, 9, 1.4, .8), *p, z, rot=a), '#f4f6fb'); [B(cloth(), True).add(tr(ball(2.3, 10), p[0]+math.cos(a)*q_*4.4, p[1]+math.sin(a)*q_*4.4, z+2.6), c_) for q_, c_ in ((-1, '#ffb0c8'), (0, '#fff4e4'), (1, '#8fc860'))]
        else: B(gloss()).add(tr(cbox(6, 10, 1, .6), *p, z, rot=a+.3), '#15171f'); B(glow(1.8)).add(tr(cbox(4.8, 8.4, .3, .1), *p, z+1, rot=a+.3), '#8fe0ff')
    sol(x, y, 19)
def furgoneta(x, y, c1, c2, encima, luz_='255,200,140'):   # puesto sobre ruedas visto desde arriba: el producto, enorme, en el techo; mostrador y toldo hacia abajo
    def f():
        [B(soil(), True).add(tr(tr(cyl(9, 8, 18, 1), 0, 0, 0, tilt=('X', math.pi/2)), a, b, 9), '#14161c') for a in (-44, 44) for b in (-26, 34)]; B(gloss()).add(prism(rrect(-70, -31, 70, 31, 9), 7, 50, 4), c1); B(gloss()).add(prism(rrect(-62, -24, 62, 24, 6), 49, 53, 1.4), mix(lin(c1), lin('#ffffff'), .28)); B(gloss()).add(prism(rrect(-70.8, -31.8, 70.8, 31.8, 9), 20, 27, .8), c2)
        B(wood()).add(tr(cbox(104, 13, 3, 1), -4, 38, 27), '#b07a48'); n = 9
        for i in range(n): B(cloth()).add(tr(tr(cbox(11.6, 25, 1.6, .3), 0, 0, 0, tilt=('X', -.34)), -50+i*11.6, 41, 43), [c2, '#fff6ea'][i % 2])
        [B(glow(7), True).add(tr(ball(2.6, 10), -52+i*13, 54.5, 38), '#ffe2a0') for i in range(9)]; B(metal()).add(tr(cbox(16, 14, 5, 1.6), 50, -10, 53), '#c8ceda'); B(gloss()).add(prism(rrect(70, -24, 78, 24, 3), 10, 38, 2), '#1c2a44'); [B(glow(6), True).add(tr(ball(3.6, 10), 79, s*20, 14), '#fff0c0') for s in (-1, 1)]; encima()
    G_(f, x, y); [sol(x+q, y+2, 34) for q in (-40, 0, 40)]; L_(x, y+66, 150, luz_, .12); lamp(x-30, y+66, 34, '#ffd090', 8, 8); lamp(x+34, y+66, 34, '#ffd090', 8, 8)
def pez_dulce():   # taiyaki: el pez de masa con sus escamas en relieve
    m = mat('masa', .55, noise=.3, nscale=.12); D = lambda a, b, z, p, q, r, c, k=0: B(m, True).add(tr((ball(1, 24)[0]*np.array([p, q, r]), ball(1, 24)[1]), a, b, z, rot=k), c); D(-10, 0, 56, 32, 19, 9, '#d8903a'); B(m, True).add(prism(Polygon([(14, 0), (38, -18), (33, 0), (38, 18)]).buffer(3), 53, 60, 3), '#c97f2e'); [B(m, True).add(tube([(28+0, 0, 60.5), (35, s*12, 60.5)], 1, 6), '#a8641e') for s in (-1, 0, 1)]
    [B(m, True).add(tr(torus(6, 1.2, 14, 5), -14+i*9, -8+j*8, 64.4-abs(j-1)*2-i*.9), '#b06c22') for i in range(3) for j in range(3)]; B(m, True).add(tube(cur([(-26, -13, 61), (-21, 0, 64.6), (-26, 13, 61)]), 1.2, 6), '#a8641e'); B(gloss(), True).add(tr(ball(2.6, 12), -32, -5, 62), '#3a2010'); B(m, True).add(prism(Polygon([(-12, 14), (4, 15), (-2, 26)]).buffer(2), 53, 58, 2), '#c97f2e')
def te_perlas():   # vaso de té con perlas tumbado, con su pajita
    B(gloss(), True).add(prism(Polygon([(-38, -13), (18, -19), (18, 19), (-38, 13)]).buffer(3), 53, 72, 7), '#e8b98a'); B(gloss(), True).add(prism(rrect(18, -23, 26, 23, 3), 53, 75, 3), '#fff4ea'); [B(gloss(), True).add(tr(ball(4, 14), -33+(i % 3)*8.6+(j % 2)*4, -9+j*6.2, 71), '#2a1714') for i in range(3) for j in range(4)]; B(gloss(), True).add(tube([(22, 2, 66), (54, 9, 66)], 4, 12), '#ff5a9a'); B(gloss(), True).add(prism(star(-1, 0, 8, 4, 5), 71, 74, 1), '#fff4ea')
def capsulas():   # hilera de máquinas de cápsulas: cada una enseña sus bolas de colores bajo la cúpula
    R = random.Random(5); x0, y = 1424, 545
    B(stone()).add(tr(cbox(388, 44, 5, 1.4), 1600, y, -1), '#3a3f58'); B(glow(3)).add(tr(cbox(380, 2.4, 2, .5), 1600, y+20.6, 3.6), '#ff5ab0')
    for k in range(9):
        x = x0+k*44; c = ['#e8384a', '#ffd23f', '#3f9ae8', '#ff8fc0', '#59c878', '#f4f6fb', '#8f6bff', '#ff8a3a', '#3fc8d8'][k]
        B(gloss()).add(tr(cbox(36, 32, 34, 4), x, y, 4), c); B(gloss()).add(prism(affinity.translate(rrect(-15.5, -13, 15.5, 13, 5), x, y-1), 37, 41, 1), '#20222e'); [B(gloss(), True).add(tr(ball(4.3, 12), x-10.5+i*7+(j % 2)*3.4-1.7, y-9.4+j*5.9, 41+R.uniform(0, 1.6)), R.choice(NEO+['#ffffff', '#ffd23f'])) for i in range(4) for j in range(4)]
        [B(glass('#ffffff')).add(tr(cbox(27, 2, 1.2, .5), x, y-8, 47), '#ffffff')]; B(gloss()).add(tr(cbox(32, 5, 5, 1.2), x, y+15.5, 26), '#fff6ea'); B(metal(), True).add(tr(tr(cyl(4.4, 3, 16, .7), 0, 0, 0, tilt=('X', -math.pi/2)), x-7, y+17, 18), '#d8dce8'); B(soil()).add(tr(cbox(12, 3, 9, .6), x+7, y+16.4, 8), '#14151d'); wall(x-18, y-16, 36, 32)
    L_(1600, y+40, 230, '255,150,210', .08); [lamp(1480+q*80, y+44, 30, '#ffc0e0', 6, 8) for q in range(4)]; [B(gloss(), True).add(tr(ball(4.6, 14, half=True), *p, .4), c) for p, c in (((1496, 596), '#ff4fa0'), ((1507, 601), '#eaf6ff'), ((1690, 592), '#ffd23f'))]
def bailar(x, y, c1, c2):   # máquina de baile: tarima con cuatro flechas de luz, barra, pantalla y altavoces
    B(metal()).add(tr(cbox(78, 78, 9, 3), x, y), '#23263a'); B(glow(3.4)).add(tr(cbox(74, 2.2, 2, .4), x, y+38.4, 5), c1); [B(glow(3.4)).add(tr(cbox(2.2, 74, 2, .4), x+s*38.4, y, 5), c2) for s in (-1, 1)]
    for i in range(-1, 2):
        for j in range(-1, 2):
            px, py = x+i*23, y+j*23; lit = abs(i)+abs(j) == 1; B(gloss()).add(tr(cbox(21, 21, 2.4, .9), px, py, 8.6), '#3a3f5c' if not lit else mix(lin([c1, c2][i == 0]), lin('#10121e'), .62))
            if lit: a = math.atan2(j, i); B(glow(2.6)).add(tr(prism(Polygon([(8, 0), (0, -8), (0, -3.4), (-7, -3.4), (-7, 3.4), (0, 3.4), (0, 8)]), 11, 12.4, .5), px, py, 0, rot=a), [c1, c2][i == 0])
            elif i == 0 and j == 0: B(metal(), True).add(tr(cyl(6, 1, 24, .3), px, py, 11), '#aab2c8')
    X, Y = x, y-60; B(gloss()).add(tr(cbox(92, 34, 74, 5), X, Y), '#1b1d2e'); B(gloss()).add(tr(cbox(84, 25, 2, .8), X, Y-1, 74), '#2c3050'); B(glow(2.8)).add(tr(cbox(56, 4, 26, 1), X, Y+17, 40), '#8fe8ff'); B(glow(4)).add(tr(cbox(88, 3, 3, .8), X, Y-14.6, 75), c1); B(glow(4)).add(tr(cbox(88, 3, 3, .8), X, Y+13, 75), c2); words('DANCE', X, Y-1, 17, 76, 2, '#ffffff', emit=4)
    for s in (-1, 1): B(metal(), True).add(tr(cyl(7, 72, 18, 2), x+s*52, Y+3), '#2a2d44'); B(glow(5), True).add(tr(torus(7, 1.4, 22, 6), x+s*52, Y+3, 72), [c1, c2][s > 0]); B(cloth(), True).add(tr(cyl(4.6, 1.4, 18, .4), x+s*52, Y+3, 72), '#4a5072')
    B(metal(), True).add(tube(cur([(x-26, y-37, 9), (x-26, y-39, 40), (x+26, y-39, 40), (x+26, y-37, 9)]), 2.6, 10), '#e8ecf6'); wall(x-50, Y-17, 100, 36); L_(x, y, 120, rgb(c1), .1); lamp(x, y-34, 46, c2, 7, 10)
def fotomaton(x, y):   # cabina de fotos con cortina y una flor enorme en el techo
    B(gloss()).add(prism(affinity.translate(rrect(-46, -34, 46, 34, 9), x, y), 0, 76, 4), '#ffb0d4'); B(gloss()).add(prism(affinity.translate(rrect(-39, -27, 39, 27, 7), x, y), 75, 79, 1.4), '#ffd8ea'); [B(gloss(), True).add(tr((ball(1, 18)[0]*np.array([10, 7.4, 3.4]), ball(1, 18)[1]), *pol(x-14, y, a, 11), 80, rot=a), '#ffffff') for a in np.arange(5)*TAU/5]; B(gloss(), True).add(tr(ball(6, 16), x-14, y, 80), '#ffd23f')
    B(gloss()).add(tr(cbox(27, 20, 6, 2), x+23, y, 79), '#2a2d44'); B(metal(), True).add(tr(cyl(7, 4, 24, 1), x+22, y, 85), '#d8dce8'); B(gloss(), True).add(tr(cyl(4.8, 1.4, 20, .5), x+22, y, 88.6), '#1a2a5a'); B(glow(6), True).add(tr(ball(1.8, 8), x+32, y-6, 85), '#ffffff')
    [B(cloth(), True).add(tr(cyl(4.6, 58, 12, 1), x-26+i*7.4, y+35, 8), ['#8f6bff', '#a98aff'][i % 2]) for i in range(8)]; B(metal(), True).add(tube([(x-32, y+36, 68), (x+34, y+36, 68)], 1.5, 8), '#d8dce8'); wall(x-46, y-34, 92, 68); L_(x, y+52, 110, '255,190,225', .12); lamp(x, y+56, 40, '#ffd0ec', 7, 8)
def patinaje():   # rincón de patín: plano inclinado, cajón pintado, barandilla y pintura en el suelo
    x, y = 340, 556; m = mat('hormigon', .7, noise=.25, nscale=.08); p = mat('pintura', .55, noise=.35, nscale=.1)
    slab(irreg(affinity.scale(Point(x, y).buffer(60), 2.75, .82), -6, 8, 31, 26, 9), .6, 1.9, '#3a3560', p, .2)
    for i, (c, w) in enumerate((('#ff4fa0', 9), ('#ffb43c', 7), ('#3fe0ff', 6))): L = LineString(cur([(x-150, y+30-i*13), (x-60, y-22-i*3), (x+30, y+28-i*12), (x+140, y-20-i*4)], 3)).buffer(w/2+1.4); slab(L, 1.6, 2.6, c, p, .2)
    slab(star(x+118, y+20, 20, 9, 5), 2.2, 3.2, '#ffd23f', p, .3)
    n = 12   # cuarto de tubo a la izquierda
    for i in range(n): u = (i+.5)/n; B(m).add(tr(cbox(6.4, 92, 3+46*(1-math.sqrt(max(0, 1-(1-u)**2))), .4), x-176+i*6, y), mix(lin('#8a90aa'), lin('#6a7088'), i/n))
    B(m).add(tr(cbox(24, 92, 49, 1.4), x-190, y), '#7a8098'); B(metal(), True).add(tube([(x-178, y-46, 49), (x-178, y+46, 49)], 2.4, 10), '#e8ecf6'); wall(x-202, y-46, 40, 92); B(glow(3)).add(tr(cbox(2, 88, 2, .4), x-201, y, 48), '#ff4fa0')
    B(m).add(tr(cbox(74, 30, 17, 1.4), x+14, y-22), '#7a8098'); B(metal()).add(tr(cbox(75, 3, 3, .8), x+14, y-7.6, 15), '#e8ecf6'); words('OLLIE', x+14, y-23, 19, 17, 1, '#ff4fa0'); wall(x-23, y-37, 74, 30)
    B(metal(), True).add(tube(cur([(x+62, y+32, 0), (x+66, y+32, 19), (x+142, y+32, 19), (x+146, y+32, 0)], 2), 2.4, 10), '#ffd23f'); solcaja(x+104, y+32, 84, 8)
    def tabla(c, d): B(wood(), True).add(prism(rrect(-21, -6, 21, 6, 6), 5, 7, .8), d); [B(gloss(), True).add(tr(ball(2.3, 10), a, b, 3), c) for a in (-13, 13) for b in (-6, 6)]; B(gloss()).add(prism(star(0, 0, 5, 2.4, 5), 7, 7.6, .2), c)
    G_(lambda: tabla('#ffffff', '#ff5a4a'), x-88, y+18, .5); G_(lambda: tabla('#ffd23f', '#2a8ac8'), x+84, y-26, -.9); G_(lambda: (B(cloth()).add(tr(cbox(22, 16, 15, 6), 0, 0), '#3f8a6a'), B(cloth()).add(tr(cbox(14, 5, 10, 2), 0, 9, 1), '#4fa07c')), x+150, y-34, .4)
def terraza_():   # café: tarima de tablas, mesas, macetas y pizarra
    x, y = 790, 556; r = rrect(x-170, y-52, x+170, y+52, 6); slab(r, -1, 3, '#5a3f30', wood(), 1); [B(wood()).add(tr(cbox(11.2, 101, 2.6, .7), x-162+i*12, y, 2.4), pick(['#8a6248', '#7c563e', '#96705a', '#84604a'])) for i in range(28)]
    for i, (a, b) in enumerate(((-118, 4), (-34, -8), (50, 8), (126, -10))): mesita(x+a, y+b, i, 2 if i % 2 else 3, ['#2f8a7a', '#c9a03a'][i % 2])
    for q in (-162, -76, 8, 90, 162): pot(x+q, y-46 if q % 4 else y+46, 11, ['#ff8fc0', '#ffffff', '#ffd84a'], 3); sol(x+q, y-46 if q % 4 else y+46, 11)
    P_ = [(x-170+340*t, y-50-0*t, 74-12*abs(math.sin(math.pi*3*t))) for t in np.linspace(0, 1, 25)]; [B(metal(), True).add(tr(cyl(2.4, 78, 10, .4), x+s*170, y-50), '#3a3f50') for s in (-1, 1)]; B(metal(), True).add(tube(P_, .8, 4), '#20222c'); [B(glow(6), True).add(tr(ball(3, 8), a, b, z-3), '#ffe0a0') for a, b, z in P_[1::2]]; [sol(x+s*170, y-50, 5) for s in (-1, 1)]
    L_(x, y, 240, '255,214,150', .09); [lamp(x+q, y-30, 60, '#ffd9a0', 8, 10) for q in (-100, 0, 100)]
def pizarra(x, y, a, t, c): G_(lambda: (B(wood()).add(tr(tr(cbox(24, 30, 2.4, .6), 0, 0, 0, tilt=('X', .5)), 0, 6, 14), '#8a5636'), B(stone()).add(tr(tr(cbox(20, 25, 1, .2), 0, 0, 0, tilt=('X', .5)), 0, 6.6, 16), '#20262c'), words(t, 0, 7, 12, 18, 1.4, c, JP, emit=1.2)), x, y, a); sol(x, y+4, 11)
def farolillos_():   # patio de comidas: mesas altas bajo una malla de farolillos entre cuatro postes
    x, y = 2610, 2688; w, h = 96, 56; m = wood()
    slab(rrect(x-w-14, y-h-10, x+w+14, y+h+10, 12), -1, 1.6, '#4a3440', stone(), .5); ashlar(rrect(x-w-8, y-h-4, x+w+8, y+h+4, 8), 22, 22, 22, 1, 2.6, ['#7a4a4c', '#6c4044', '#885658', '#62393e'], gap=1.4, b=.7)
    for i, (a, b) in enumerate(((-62, -16), (4, 20), (66, -14))): mesita(x+a, y+b, i+1, 3, ['#c9383a', '#2f4a8a', '#c9383a'][i], 1)
    for sx in (-1, 1):
        for sy in (-1, 1): B(gloss(), True).add(tr(cyl(4.4, 104, 14, .8), x+sx*w, y+sy*h), '#c9383a'); B(gold(), True).add(tr(ball(5.4, 12), x+sx*w, y+sy*h, 105), '#e0b040'); sol(x+sx*w, y+sy*h, 7)
    for (a, b), (c, d) in (((-1, -1), (1, -1)), ((-1, 1), (1, 1)), ((-1, -1), (1, 1)), ((-1, 1), (1, -1))):
        P_ = [(x+w*(a+(c-a)*t), y+h*(b+(d-b)*t), 102-14*math.sin(math.pi*t)) for t in np.linspace(0, 1, 15)]; B(metal(), True).add(tube(P_, .8, 4), '#20222c'); [farolillo(p[0], p[1], p[2]-18, ['#ff4a3a', '#ffb060', '#ff7a90'][i % 3], 8) for i, p in enumerate(P_) if i % 2 and i != 7]
    L_(x, y, 190, '255,150,90', .13); [lamp(x+q, y, 74, '#ffa060', 9, 10) for q in (-56, 56)]
def quiosco(x, y):   # quiosco del andén: revistas en abanico, golosinas y prensa atada
    B(gloss()).add(tr(cbox(132, 44, 58, 4), x, y, 6), '#2f7a6a'); B(gloss()).add(tr(cbox(122, 34, 3, 1), x, y, 64), '#3f9a86'); B(glow(4)).add(tr(cbox(126, 2.6, 3, .6), x, y+20, 64), '#fff0b0'); jp('新聞・雑誌', x, y-2, 21, 67, '#fff6d8', 0, 3); B(wood()).add(tr(cbox(128, 18, 24, 2), x, y+30, 6), '#8a5636')
    for i in range(9): c = pick(['#ff5a9a', '#3fc8e0', '#ffd23f', '#f4f6fb', '#8f6bff', '#ff8a3a']); G_(lambda: (B(gloss()).add(tr(cbox(11, 14, 1.6, .3), 0, 0), c), B(gloss()).add(tr(cbox(8, 3, .5, .1), 0, -4, 1.6), '#ffffff'), B(gloss(), True).add(tr(cyl(2.8, .5, 12, .1), 0, 2, 1.6), mix(lin(c), lin('#101020'), .55))), x-54+i*13.4, y+30, RNG.uniform(-.1, .1), 30)
    [B(cloth()).add(tr(cbox(20, 15, 4, .8), x+82, y+26, 6+k*4, rot=RNG.uniform(-.1, .1)), ['#e8e4da', '#d8d4ca'][k % 2]) for k in range(4)]; B(wood()).add(tr(cbox(2, 16, 16.6, .2), x+82, y+26, 6), '#c9383a'); wall(x-66, y-22, 132, 62); sol(x+82, y+26, 12); L_(x, y+50, 140, '255,230,170', .1); lamp(x, y+58, 44, '#ffe0a8', 7, 10)
def maleta(x, y, a, c, s=1): G_(lambda: (B(gloss()).add(tr(cbox(30, 20, 34, 5), 0, 0, 3), c), [B(gloss()).add(tr(cbox(2, 17, 1, .3), q, 0, 36.6), mix(lin(c), lin('#ffffff'), .3)) for q in (-9, -3, 3, 9)], B(metal(), True).add(tube(cur([(-6, -9, 34), (-6, -13, 46), (6, -13, 46), (6, -9, 34)]), 1.3, 8), '#c8ceda'), B(gloss()).add(tr(cbox(6, 8, .8, .2), 7, 3, 37.4), '#fff4d0')), x, y, a, 6, s); sol(x, y, 14*s)
def obras():   # zanja con tuberías, vallas con baliza, conos y una mini excavadora
    x, y = 1228, 2700; q = rrect(x-32, y-58, x+32, y+58, 8); slab(q.buffer(5), -8, -4.4, '#4a4038', soil(), .4); slab(q, -5, -3.8, '#120e0c', soil(), .2)
    for s in (-14, 10): B(metal(), True).add(tube([(x+s, y-56, -4), (x+s, y+56, -4)], 6, 14), ['#c9753a', '#5a8ab0'][s > 0]); [B(metal(), True).add(tr(tr(torus(6.6, 1.4, 18, 6), 0, 0, 0, tilt=('X', math.pi/2)), x+s, y+k, -4), '#d8dce8') for k in (-30, 14, 40)]
    def valla_(): [B(gloss()).add(tr(tr(cbox(9.4, 3, 13, .4), 0, 0, 0), -28+i*9.4, 0, 14), ['#ff7a2a', '#fff6ea'][i % 2]) for i in range(7)]; [B(metal()).add(tr(cbox(3, 18, 26, .6), q_, 0), '#e8ecf6') for q_ in (-24, 24)]; B(glow(9), True).add(tr(ball(4, 12), 0, 0, 30), '#ffb030')
    for a, b, r in ((0, -76, 0), (0, 76, 0), (-48, -30, math.pi/2), (-48, 34, math.pi/2)): G_(valla_, x+a, y+b, r, -6); solcaja(x+a, y+b, 66, 16, r); L_(x+a, y+b, 70, '255,170,70', .5); DATA['balizas'].append([round(x+a), round(y+b)])
    def cono(): B(gloss()).add(tr(cbox(17, 17, 2.4, 1), 0, 0), '#20222c'); B(gloss(), True).add(tr(lathe([(7, 0), (5.2, 8), (3.6, 15), (1.8, 22), (0, 22.4)], 18), 0, 0, 2.4), '#ff6a2a'); B(gloss(), True).add(tr(lathe([(5.7, 0), (4.4, 6), (4, 6), (5, 0)], 18), 0, 0, 9), '#ffffff')
    for a, b in ((-70, -92), (-84, -8), (-78, 78), (-50, 128)): G_(cono, x+a, y+b, 0, -6); sol(x+a, y+b, 9)
    slab(irreg(Point(x-8, y+150).buffer(34), -4, 8, 3, 15, 5), -6, -1, '#5a4a3c', soil(), 2); rocas([(x-22+k*9, y+146+(k % 3)*9, 6+(k % 2)*4) for k in range(6)], ['#6a584a', '#584a3e', '#7a6858'])
    def exc():   # oruga, cabina girada y brazo doblado con cazo
        [B(soil()).add(prism(affinity.translate(rrect(-32, -8, 32, 8, 8), 0, s*21), 0, 13, 2), '#1c1e26') for s in (-1, 1)]; [B(metal()).add(tr(cbox(3, 16, 1.4, .2), -27+i*6, s*21, 12.6), '#3a3f50') for i in range(10) for s in (-1, 1)]; g = gloss(); B(g).add(prism(rrect(-30, -20, 22, 20, 8), 14, 30, 3), '#f2b820'); B(g).add(prism(rrect(-28, -18, -10, 18, 7), 30, 38, 3), '#d89c14'); B(g).add(prism(rrect(-6, -17, 20, 5, 4), 30, 54, 3), '#1c2a44'); B(g).add(prism(rrect(-5, -16, 17, 4, 4), 53, 57, 1.4), '#ffd050'); B(glow(9), True).add(tr(ball(3, 10), 0, -6, 58), '#ffb030')
        B(g).add(tr(tr(cbox(48, 9, 8, 2), 0, 0, 0, tilt=('Y', -.5)), 36, 12, 38), '#f2b820'); B(g).add(tr(tr(cbox(36, 8, 7, 2), 0, 0, 0, tilt=('Y', .9)), 64, 12, 30), '#f2b820'); B(metal(), True).add(tube([(24, 12, 44), (46, 12, 56)], 2, 8), '#d8dce8'); B(metal()).add(prism(rrect(70, 1, 88, 23, 4), 2, 16, 3), '#5a6070'); [B(metal()).add(tr(cbox(6, 3, 3, .4), 90, 4+k*5.4, 3), '#aab2c0') for k in range(4)]
    G_(exc, 1218, 2935, -math.pi/2-.24, -6); [sol(a, b, r) for a, b, r in ((1218, 2938, 34), (1212, 2905, 22), (1206, 2870, 16))]; L_(1218, 2935, 90, '255,180,80', .1)
def buzon(x, y): B(gloss(), True).add(tr(cyl(15, 44, 28, 3), x, y), '#e02c2c'); B(gloss(), True).add(tr(lathe([(17, 0), (17, 3), (9, 8), (0, 9)], 28), x, y, 43), '#f04038'); B(gold(), True).add(tr(torus(8, 1.1, 24, 6), x, y, 50), '#ffd86a'); B(soil()).add(tr(cbox(16, 2.4, 2.4, .3), x, y+15, 36), '#1a0a0a'); sol(x, y, 16)
def suelo_vivo():   # lo que deja la gente: pétalos junto al santuario, hojas, folletos, chicles y rozaduras; nada choca
    R = random.Random(41); libre = ACERA.buffer(-24).difference(unary_union([sbox(200, 620, 980, 1240), sbox(2220, 620, 3000, 1240), sbox(200, 1960, 980, 2600), sbox(2220, 1960, 3000, 2600), sbox(1360, 620, 1840, 980), sbox(1360, 2240, 1840, 2600), sbox(200, 2880, 980, 3120), sbox(2220, 2880, 3000, 3120)]).buffer(6)); shapely.prepare(libre); S_ = [(a, b, r) for a, b, r, *_ in DATA['sol']]
    ok = lambda x, y, r=6: libre.contains(Point(x, y)) and not any(math.hypot(x-a, y-b) < q+r for a, b, q in S_); m = cloth()
    def hoja_(x, y, s, c): a = R.uniform(0, TAU); B(m).add(tr(prism(Polygon([(-s, 0), (-s*.2, s*.42), (s, 0), (-s*.2, -s*.42)]), 2, 2.8, .2), x, y, 0, rot=a), c)
    for _ in range(420):
        x, y = R.gauss(720, 200), R.uniform(2590, 2700); ok(x, y) and hoja_(x, y, R.uniform(2.4, 4), R.choice(['#ffc4dc', '#ffa8cc', '#ffe0ee']))
    for tx, ty in ((130, 700), (130, 960), (130, 1200), (3070, 700), (3070, 960), (3070, 1200), (130, 2060), (130, 2320), (130, 2540), (3070, 2060), (3070, 2320), (3070, 2540), (420, 2740), (760, 2740), (2440, 2740), (2780, 2740), (1600, 1060), (1600, 2150)):
        for _ in range(16): x, y = pol(tx, ty, R.uniform(0, TAU), R.uniform(26, 96)); ok(x, y) and hoja_(x, y, R.uniform(3, 5.4), R.choice(['#5a7a4a', '#7a8a3a', '#c08a3a', '#4a6a4a']))
    k = 0
    while k < 34:   # folletos pisados y tapas de registro pintadas
        x, y = R.uniform(30, 3170), R.uniform(500, 3170)
        if not ok(x, y, 26): continue
        k += 1; a = R.uniform(0, TAU)
        if k % 4: c = R.choice(['#f4f0e4', '#ffd8e8', '#fff0b0', '#cfeaff']); B(m).add(tr(cbox(9, 12, .6, .1), x, y, 1.8, rot=a), c); B(m).add(tr(cbox(6, 4, .3, .1), *rot_(x, y, a, 0, -2), 2.4, rot=a), R.choice(NEO)); [B(m).add(tr(cbox(6, .8, .3, .1), *rot_(x, y, a, 0, 2+q*2), 2.4, rot=a), '#6a6a7a') for q in (0, 1)]
        else:   # tapa con flor de cerezo en relieve
            c = R.choice(['#c8506a', '#3a78a8', '#4a8a6a', '#c88a3a']); B(metal(), True).add(tr(cyl(17, 1.4, 32, .4), x, y, 1.2), '#3a3f50'); B(gloss(), True).add(tr(cyl(14.6, .8, 30, .2), x, y, 2.4), mix(lin(c), lin('#20222c'), .35)); [B(gloss(), True).add(tr((ball(1, 12)[0]*np.array([5, 3.4, 1]), ball(1, 12)[1]), *pol(x, y, a+q, 6.4), 3, rot=a+q), '#ffd0e0') for q in np.arange(5)*TAU/5]; B(gold(), True).add(tr(ball(2.2, 10), x, y, 3), '#ffd86a')
def barrio():
    reflejos(); patinaje(); terraza_(); capsulas(); bailar(2300, 580, '#ff4fa0', '#3fe0ff'); bailar(2424, 580, '#59ff9c', '#ffb43c'); fotomaton(2552, 552)
    furgoneta(2790, 545, '#ff8ab8', '#fff0f6', te_perlas, '255,190,220'); mesita(2920, 560, 1, 3, '#ff8fc0'); pizarra(2700, 566, .1, '茶', '#ff9ac8')
    grupo(lambda: carpas(0, 0, 90), 590, 2699, 3.4); farolillos_(); furgoneta(2905, 2664, '#d8443a', '#ffd23f', pez_dulce); pizarra(2822, 2690, -.1, '魚', '#ffd23f')
    # músico callejero: estuche abierto, altavoz y taburete (el juego pone al músico y sus notas)
    x, y = 890, 2690; slab(rrect(x-52, y-34, x+52, y+34, 10), 1, 2.4, '#8a3a4a', cloth(), .3); slab(rrect(x-47, y-29, x+47, y+29, 8).difference(rrect(x-43, y-25, x+43, y+25, 7)), 2.2, 3, '#ffd86a', cloth(), .2); B(gloss()).add(tr(cbox(30, 22, 30, 3), x+34, y-20), '#1c1e2c'); B(cloth()).add(tr(cbox(24, 4, 22, 1), x+34, y-8, 4), '#4a5070'); B(glow(6), True).add(tr(ball(1.6, 8), x+44, y-20, 31), '#ff4050'); sol(x+34, y-20, 16)
    G_(lambda: (B(soil()).add(prism(unary_union([Point(-14, 0).buffer(13), Point(6, 0).buffer(10), sbox(8, -4, 40, 4)]).buffer(2), 0, 6, 1.4), '#2a1a1c'), B(cloth()).add(prism(unary_union([Point(-14, 0).buffer(11.6), Point(6, 0).buffer(9.6), sbox(8, -2.6, 38, 2.6)]).buffer(.4), 5, 6.6, .4), '#a82a3a'), [B(gold(), True).add(tr(cyl(2, .8, 10, .2), *RND[k], 6.6), ['#ffd86a', '#d8dce8'][k % 2]) for k in range(9)]), x-22, y+48, .16)
    quiosco(930, 172); [maleta(*q) for q in ((1240, 178, .2, '#ff7a5a'), (1262, 200, -.5, '#3f8ac8', .8), (1960, 176, 0, '#8f6bff'), (2300, 190, .4, '#3fae8a'))]
    obras(); cu.aparcado(1093, 2590, math.pi/2, '#e8ecf4', 'mini'); cu.aparcado(2107, 2700, -math.pi/2, '#3a78c8', 'furgo'); cu.aparcado(1945, 2920, math.pi/2, '#ff7ab0', 'mini'); cu.aparcado(2106, 2990, -math.pi/2, '#d8303a')
    for x, y, a, c in ((1950, 2640, .2, '#59c878'), (1950, 2676, .2, '#ffb43c'), (1950, 2712, .2, '#e8ecf4')): G_(lambda: cu.moto(c), x, y, a, -6); sol(x, y, 17)
    [buzon(x, y) for x, y in ((1000, 1290), (2990, 1290), (250, 1890))]; pizarra(500, 1264, 0, '歌', '#ffb43c'); pizarra(2180, 2010, 0, '寿', '#ff8a7a'); pizarra(1000, 2380, 0, '花', '#8fe08f')
    suelo_vivo()
RND = [(-19, -5), (-9, 4), (-15, 6), (3, -3), (7, 4), (-22, 2), (-12, -7), (16, 0), (-4, 0)]
# ---------------------------------------------------------------- piezas
def piezas(out):
    import gente as g; P_ = '#e6b48c'
    def peaton(c1, c2, pelo, piel, mel, extra): g.cuerpo(c1, c2); g.cabeza(piel, pelo, mel); [g.brazo(s, [(4, s*13, 15)], c1, piel) for s in (-1, 1)]; extra()
    def mochila(c): return lambda: (B(cloth()).add(tr(cbox(11, 18, 18, 5), -11, 0, 8), c), B(cloth()).add(tr(cbox(3, 12, 9, 2), -17, 0, 9), mix(c, '#ffffff', .25)))
    def bolsas(): [B(cloth()).add(tr(cbox(12, 6, 13, 1), 5, s*17, 2), c) for s, c in ((-1, '#ff8fc0'), (1, '#3fe0ff'))]
    def cascos(): B(plas_(), True).add(tube([(0, -9, 33), (0, -6, 41), (0, 6, 41), (0, 9, 33)], 1.6, 8), '#ff4fa0'); [B(plas_(), True).add(tr(ball(3.6, 12), 0, s*9.4, 32), '#ff4fa0') for s in (-1, 1)]
    def plas_(): return gloss()
    def paraguas(c1, c2): n = 8; V = [(0, 0, 62)]+[(math.cos(i*TAU/n)*27, math.sin(i*TAU/n)*27, 48) for i in range(n)]+[(math.cos((i+.5)*TAU/n)*23, math.sin((i+.5)*TAU/n)*23, 48) for i in range(n)]; g.cuerpo('#4a4a6a', '#2f3548'); g.cabeza(); [B(cloth()).add((np.array([V[0], V[1+i], V[1+n+i], V[1+(i+1) % n]]), [[0, 1, 2], [0, 2, 3]]), c1 if i % 2 else c2) for i in range(n)]; B(metal(), True).add(tr(ball(1.8, 8), 0, 0, 63), '#f0c040')
    PE = [lambda: peaton('#2f3a5a', '#ffffff', '#1c1a22', P_, 0, lambda: B(leaf()).add(tr(cbox(18, 6, 13, 2), 4, 17, 2), '#6a4226')), lambda: peaton('#e8708a', '#fff0f4', '#5a2f22', P_, 3, bolsas), lambda: peaton('#3fa0a0', '#ffd84a', '#20202a', '#c98d63', 1, mochila('#ff8a3a')), lambda: peaton('#8f6bd8', '#1c1c28', '#ff7ab8', '#f0c8a4', 3, cascos), lambda: paraguas('#e0383a', '#f4ecd8'), lambda: paraguas('#9adcf0', '#e8f8ff'), lambda: peaton('#f0b83c', '#3a3a4a', '#3a2418', '#8a5a3c', 0, mochila('#3a5ab8')), lambda: peaton('#26304a', '#d8323a', '#1c1a22', P_, 2, mochila('#7a2f3a'))]
    for i, f in enumerate(PE): seed(700+i); grupo(f, 65+i*130, 70, 0, 0, 1.6)
    def tren(cab):   # vagón: techo plateado con aires y franja verde; la cabina lleva morro
        q = rrect(-99, -52, 99, 52, 5) if not cab else unary_union([rrect(-99, -52, 60, 52, 5), Polygon([(50, -52), (78, -49), (95, -34), (99, 0), (95, 34), (78, 49), (50, 52)])]); m = metal(); B(m).add(prism(q, 4, 44, 5), '#c4cad6'); B(gloss()).add(prism(q.buffer(.8), 14, 22, 1), '#2fae5a'); B(gloss()).add(prism(q.buffer(.6), 24, 35, 1), '#1c2a44'); B(m).add(prism(q.buffer(-7), 43, 47, 2), '#aab2c0'); [B(m).add(tr(cbox(178 if not cab else 142, 1.6, 1.6, .4), 0 if not cab else -18, v, 46), '#8d95a5') for v in (-34, -22, 22, 34)]
        for u in (-62, -4, 50) if not cab else (-62, 0): B(m).add(tr(cbox(40, 50, 9, 3), u, 0, 46), '#98a0b0'); [B(soil(), True).add(tr(cyl(9, 1, 20, .2), u+s*0, s*12, 55), '#2a2f3a') for s in (-1, 1)]; [B(m).add(tr(tr(cbox(15, 3, 1, .2), rot=k*TAU/6), u, s*12, 55.6), '#c8ceda') for s in (-1, 1) for k in range(3)]
        for u in np.linspace(-78, 78 if not cab else 40, 6 if not cab else 5): [B(glow(3)).add(tr(cbox(17, 1.6, 9, .3), u, s*52, 24), '#fff0c0') for s in (-1, 1)]
        if cab: B(gloss()).add(prism(Polygon([(66, -44), (80, -42), (90, -28), (93, 0), (90, 28), (80, 42), (66, 44)]), 40, 46, 2), '#16233c'); [B(glow(10), True).add(tr(ball(4.4, 12), 91, s*32, 18), '#fff6d8') for s in (-1, 1)]
    grupo(lambda: tren(False), 120, 230); grupo(lambda: tren(True), 340, 230)
    for i, (c, t) in enumerate((('#59c878', 'taxi'), ('#e8ecf4', 'turismo'), ('#ff7ab0', 'mini'), ('#3a78c8', 'furgo'))): grupo(lambda: cu.coche(c, t), 530+i*140, 230, 0, 0, .98)
    def gato(): c = '#f0a04a'; e = g.elip; e(0, 0, 8, 13, 7.4, 7, c, m=cloth()); e(14, 0, 12, 7, 6.6, 6, c, m=cloth()); [e(13, s*4.6, 17, 2.4, 2.2, 3, c, m=cloth()) for s in (-1, 1)]; e(3, 0, 13.4, 6, 4, 2, '#fff4e0', m=cloth()); B(cloth(), True).add(tube(cur([(-11, 0, 9), (-20, 4, 11), (-27, -2, 14)]), 2.2, 8, 1.6), c)
    grupo(gato, 65, 370, 0, 0, 1.8); shoot(out, 0, 0, 1040, 430, 1.4, 40, alpha=True)
DATA['senal'] = []; DATA['pant'] = []; DATA['peat'] = []
if __name__ == '__main__': correr('shibuya', [calles, paseo, aceras, via, bloque_no, bloque_ne, bloque_so, bloque_se, centrales, sur, plaza_musica, metro_, calle_viva, barrio], {'piezas': piezas})
