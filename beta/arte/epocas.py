"""Las nueve épocas de la Agencia en la beta: 2200×2200 cada una y con un plano distinto (el gran reloj sigue en el centro, 1100, 1100). Usa las piezas sueltas de alfa/arte/agencia.py; las composiciones,
los suelos y las piezas grandes son propias. python epocas.py salida.png <época> [escala] [muestras] [x0,y0,x1,y1]"""
import sys, os
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [AQ, os.path.join(AQ, '..', '..', 'alfa', 'arte')]; sys.dont_write_bytecode = True
from mundos import *
import mundos as MU, agencia as A
from agencia import doce, rot2, pintar, claros, menos, libre_, piedraplana, fronda_, plas, silla
W = 2200; C = 1100; A.C = C; A.pol.__defaults__ = (C, C); pol = A.pol; SB = sbox(0, 0, W, W); NEG = A.NEG
def cj(x, y, w, d, h, col, m=None, z=None, b=2, r=0): B(m or wood()).add(tr(cbox(w, d, h, b), x, y, gz(x, y) if z is None else z, rot=r), col)
def ci(x, y, r, h, col, m=None, z=None, n=28, b=1.5): B(m or wood(), True).add(tr(cyl(r, h, n, b), x, y, gz(x, y) if z is None else z), col)
def pal(P_, r, col, m=None, r1=None, n=8): B(m or wood(), True).add(tube(P_, r, n, r if r1 is None else r1), col)
def bajo(p, m=0): return p.buffer(m) if m else p
def losetas(reg, t, cols, z=0, gap=1.4, pat=None, m=None, h=6, b=1):   # baldosas cuadradas recortadas a la región
    x0, y0, x1, y1 = reg.bounds; shapely.prepare(reg)
    for i in range(int(x0//t), int(x1//t)+1):
        for j in range(int(y0//t), int(y1//t)+1):
            q = sbox(i*t+gap/2, j*t+gap/2, (i+1)*t-gap/2, (j+1)*t-gap/2)
            if reg.intersects(q): c = cols[pat(i, j) % len(cols)] if pat else RNG.choice(cols); [B(m or gloss()).add(prism(Polygon(g.exterior), z-h, z, b), jit(c, .04)) for g in polys(q if reg.contains(q) else q.intersection(reg)) if g.area > 25]
# ================================================================ 0 · oficina: vestíbulo redondo y cuatro salas en las esquinas (juicios, archivo, cine y cafetería)
R0 = 720; HALL = circle(C, C, 470, 110); SALAS = [sbox(60, 60, R0, R0), sbox(W-R0, 60, W-60, R0), sbox(60, W-R0, R0, W-60), sbox(W-R0, W-R0, W-60, W-60)]
def of_plano():
    slab(sbox(-20, -20, W+20, W+20), -14, -7, '#2c1a10', wood()); S_ = unary_union(SALAS); pas = SB.difference(S_).difference(HALL)
    losetas(pas, 55, ['#c98a4e', '#b8743c'], pat=lambda i, j: i+j); [slab(circle((i+.5)*55, (j+.5)*55, 15, 24).difference(circle((i+.5)*55, (j+.5)*55, 10.5, 24)), -1, .7, '#7a3a1c', cloth(), .1) for i in range(40) for j in range(40) if (i+j) % 2 == 0 and pas.contains(circle((i+.5)*55, (j+.5)*55, 20, 8))]
    # vestíbulo: moqueta en anillos, cada uno con su dibujo
    for r0, r1, c in ((240, 292, '#8f3818'), (292, 380, '#c8642c'), (380, 470, '#8f3818')): slab(circle(C, C, r1, 110).difference(circle(C, C, r0, 110)), -7, .4, c, cloth(), .3)
    for r in (292, 380, 466): slab(circle(C, C, r+2.5, 110).difference(circle(C, C, r-2.5, 110)), 0, 1.4, '#f0b45a', cloth(), .2)
    for k in range(36): a = k*TAU/36; x, y = pol(a, 336); q = math.degrees(a); slab(shapely.affinity.rotate(Polygon([(x-30, y-16), (x-30, y+16), (x+30, y)]) if k % 2 else Polygon([(x+30, y-16), (x+30, y+16), (x-30, y)]), q, origin=(x, y)), .2, 1.1, ['#f3cf86', '#7c2a12'][k % 2], cloth(), .1)
    for k in range(48): x, y = pol((k+.5)*TAU/48, 424); slab(circle(x, y, 17, 24), .2, 1, ['#d8793a', '#c8642c'][k % 2], cloth(), .1); slab(circle(x, y, 8, 18), .8, 1.5, '#f0b45a', cloth(), .1)
    losetas(SALAS[3], 44, ['#ece0c4', '#3a4a44'], pat=lambda i, j: i+j); slab(SALAS[0], -7, 0, '#2f5a4c', cloth(), .3); slab(SALAS[2], -7, 0, '#6e2230', cloth(), .3); losetas(SALAS[1], 88, ['#8e9284', '#9a9e90', '#84887a'], m=stone())
def of_muros():
    for x0, y0, w, h in ((-20, -20, W+40, 62), (-20, W-42, W+40, 62), (-20, 42, 62, W-84), (W-42, 42, 62, W-84)): cj(x0+w/2, y0+h/2, w, h, 100, '#5e3a20', b=3); cj(x0+w/2, y0+h/2, w-10, h-16, 5, '#7d5030', z=100); wall(x0, y0, w, h)
    def tab(x0, y0, x1, y1):   # tabique bajo de madera con zócalo y remate de cristal ámbar
        w, h = max(20, x1-x0), max(20, y1-y0); x, y = (x0+x1)/2, (y0+y1)/2; cj(x, y, w, h, 62, '#7a4a28', b=2); cj(x, y, w+6, h+6, 7, '#4a2a16', z=0); cj(x, y, w-2, h-2, 5, '#c99638', gold(), 62, 1); cj(x, y, w-7, h-7, 3, '#ffbf6a', glow(.5), 67, .5); wall(x-w/2, y-h/2, w, h)
    for sx in (0, 1):
        for sy in (0, 1):
            X = lambda v: W-v if sx else v; Y = lambda v: W-v if sy else v
            for a, b in ((52, 300), (440, R0)): p, q = sorted((X(R0), X(R0))); u, v = sorted((Y(a), Y(b))); tab(p-10, u, p+10, v)
            for a, b in ((52, 300), (440, R0)): u, v = sorted((X(a), X(b))); tab(u, Y(R0)-10, v, Y(R0)+10)
            for a, b in ((R0, 300), (R0, 440), (300, R0), (440, R0)): cj(X(a), Y(b), 30, 30, 84, '#8f5a30', b=4); lamp(X(a), Y(b), 92, '#ffc27a', 8, 11); sol(X(a), Y(b), 17)
def of_juicios():   # estrado del juez, banquillo, mesas de las partes y bancos del público
    slab(rrect(120, 110, 660, 270, 20), 0, 12, '#8a4f2a', wood(), 2); solcaja(390, 170, 330, 60); q = sector(390, 330, 190, 236, -2.35, -.79, 24); slab(q, 8, 58, '#6e3c1e', wood(), 3); slab(sector(390, 330, 184, 242, -2.37, -.77, 24), 58, 63, '#c08a50', wood(), 2); solpath([pol(a, 212, 390, 330) for a in np.linspace(-2.3, -.84, 12)], 26, 26)
    slab(circle(390, 330, 96, 60).difference(circle(390, 330, 91, 60)), 0, 1.4, '#e8b84a', cloth(), .2); slab(circle(390, 330, 70, 60), 0, 1, '#24483c', cloth(), .1); ringstones(390, 330, 34, 52, 20, 0, 26, ['#a8683a', '#96592f'], m=wood(), a0=.5, a1=TAU-1.6); sol(390, 330, 46); words('EL TIEMPO JUZGA', 390, 134, 24, 12.2, .9, '#f0c86a', NEG)
    [silla(390+s*62, 104+20, math.pi/2, '#c8551e') for s in (0,)]; B(gold(), True).add(tr(cyl(20, 3, 30, 1), 390, 119, 63), '#e8b84a')
    for s in (-1, 1): cj(390+s*190, 400, 120, 40, 34, '#8a4f2a'); solcaja(390+s*190, 400, 120, 40); [silla(390+s*190+q*30, 440, -math.pi/2, '#2f6a62') for q in (-1, 1)]; [cj(390+s*190+q*24, 398, 22, 28, 3, '#f0e6cc', cloth(), 34, .3, q*.2) for q in (-1, 0, 1)]
    for j in range(3):
        for s in (-1, 1): x, y = 390+s*150, 516+j*62; cj(x, y, 210, 24, 16, '#a8683a'); cj(x, y+14, 214, 7, 36, '#8a4f2a'); solcaja(x, y+4, 208, 30)
def of_archivo2():   # estanterías en fila con cajas y rollos de película, y una escalera con ruedas
    x0 = W-R0
    for i in range(5):
        y = 150+i*112
        for a, b in ((x0+80, x0+330), (x0+400, W-110)):
            w = b-a; x = (a+b)/2; cj(x, y, w, 46, 74, '#55665c', metal()); wall(a, y-23, w, 46)
            for k in range(int(w//26)):
                u = a+15+k*26
                for s in (-1, 1):
                    if RNG.random() < .16: ci(u, y+s*11, 10.5, 5+RNG.randint(0, 2)*4, '#c8ccc4', metal(), 74); ci(u, y+s*11, 3, 2, '#3a4038', metal(), 88)
                    else: cj(u, y+s*11, 22, 18, RNG.uniform(9, 19), pick(['#d8b27a', '#c99a5e', '#e2c898', '#b8643a', '#5a8a80'], .05), cloth(), 74, 1, RNG.uniform(-.06, .06)); cj(u, y+s*11, 9, 5, 1, '#f4ecd8', cloth(), 93.6, .1) if RNG.random() < .5 else None
    for x, y in ((x0+365, 205), (x0+365, 430)): cj(x, y, 26, 44, 60, '#a8683a'); [cj(x, y-20+q*11, 30, 5, 4, '#d8a24a', wood(), 14+q*13) for q in range(4)]; sol(x, y, 20)
    cj(x0+70, 650, 0+90, 46, 36, '#8a4f2a'); solcaja(x0+70, 650, 90, 46); cj(x0+70, 648, 30, 22, 24, '#c8551e', metal(), 36, 4); cj(x0+70, 660, 18, 1.6, 4, '#8affa0', glow(3), 54, .3); A.papeles(x0+240, 650, 14, 60, 5)
def of_cine():   # el teatro del tiempo: pantalla encendida, foco del proyector y butacas en arco
    y0 = W-R0; X = 390; cj(X, W-74, 440, 22, 92, '#3a1c14'); inclina(lambda: (cj(0, 0, 400, 150, 5, '#1a1410', z=0), slab(sbox(-190, -66, 190, 66), 4.5, 6, '#ff9a3a', glow(1.1), .1), slab(LineString([(-170, 20), (-90, 14), (-40, 24), (30, -6), (90, 4), (170, -30)]).buffer(3), 6, 7, '#fff4d0', glow(3), .1), [slab(LineString([(a, b), (a+c, b+d)]).buffer(1.8), 6, 7, '#ffe0a0', glow(2.6), .1) for a, b, c, d in ((-90, 14, 40, 36), (30, -6, 50, -40), (90, 4, 60, 34), (-40, 24, 50, 26))]), X, W-150, 10, .12); wall(X-222, W-90, 444, 36); solcaja(X, W-150, 400, 130); luz(X, W-170, 260, '255,170,80', .2)
    for j in range(4):
        r = 250+j*70
        for a in np.linspace(-2.2+j*.05, -.94-j*.05, 7+j):
            if abs(a+math.pi/2) < .13: continue
            x, y = pol(a, r, X, W-110)
            if not (100 < x < R0-40 and y > y0+40): continue
            def but(): cj(0, 0, 34, 30, 14, '#b83a3a', cloth(), 0, 6); cj(-15, 0, 9, 34, 32, '#8f2430', cloth(), 0, 4); [cj(0, s*17, 28, 5, 20, '#5e3a20', z=0) for s in (-1, 1)]
            grupo(but, x, y, 0, a+math.pi); sol(x, y, 16)
    cj(X, y0+70, 60, 60, 40, '#5a4a40', metal(), b=5); ci(X-14, y0+62, 15, 6, '#c8ccc4', metal(), 40); ci(X+16, y0+62, 15, 6, '#c8ccc4', metal(), 40); pal([(X, y0+74, 50), (X, y0+106, 50)], 9, '#2a2420', metal()); lamp(X, y0+108, 50, '#ffd9a0', 9, 7); sol(X, y0+72, 34)
def of_cafe():   # barra con tartas, mesas redondas, sofás corridos y máquinas de refrescos
    x0 = W-R0; cj(W-150, x0+330, 60, 430, 42, '#8a4f2a', b=5); cj(W-150, x0+330, 70, 440, 6, '#efe4cc', gloss(), 42, 2); wall(W-185, x0+110, 70, 440)
    for k in range(6):
        y = x0+150+k*72; ci(W-150, y, 20, 3, '#f4ecd8', gloss(), 48); ci(W-150, y, 16, 9, ['#4a9a5a', '#d8602a', '#7a3a2a', '#e8c04a', '#c8372c', '#4a9a5a'][k], cloth(), 51, 30, 4); [ci(*pol(q*TAU/8, 12, W-150, y), 2.6, 5, '#fff6e4', cloth(), 60, 10) for q in range(8)]; ci(W-212, y, 15, 24, '#c8551e', cloth(), 0, 24, 5); ci(W-212, y, 6, 3, '#d8a24a', gold(), 24); sol(W-212, y, 13)
    for x, y in ((x0+130, x0+150), (x0+300, x0+130), (x0+190, x0+330), (x0+370, x0+300), (x0+130, x0+500), (x0+330, x0+480)):
        B(wood(), True).add(tr(lathe([(14, 0), (9, 6), (7, 26), (44, 30), (46, 33), (44, 36)], 44), x, y), '#e8dcc0'); sol(x, y, 44); a0 = RNG.uniform(0, 2)
        for q in range(3): a = a0+q*TAU/3; silla(*pol(a, 66, x, y), a+math.pi, ['#2f6a62', '#c8551e'][q % 2]); sol(*pol(a, 66, x, y), 12); ci(*pol(a, 26, x, y), 9, 2, '#f8f0e0', gloss(), 36); ci(*pol(a+.6, 28, x, y), 5, 8, ['#c8372c', '#e8b43a', '#3f8a9a'][q], gloss(), 36)
    for k, c in enumerate(('#d8602a', '#3f8a5a', '#c8372c')): x = x0+150+k*96; cj(x, W-86, 80, 56, 96, c, plas(), b=4); cj(x, W-86, 70, 46, 4, mix(c, '#ffffff', .3), plas(), 96); cj(x, W-57, 60, 3, 60, '#ffd9a0', glow(1.6), 26, .5); wall(x-40, W-114, 80, 58)
def of_pasillos():   # ascensores al norte, sala de salidas al sur, puestos de trabajo a los lados
    for s in (-1, 0, 1): x = C+s*170; cj(x, 52, 130, 30, 108, '#4a2a16', b=3); [cj(x+q*28, 69, 52, 5, 92, '#c99638', gold(), b=1) for q in (-1, 1)]; cj(x, 72, 60, 4, 10, '#ffb050', glow(3), 96, 1); wall(x-65, 40, 130, 34); slab(rrect(x-50, 84, x+50, 150, 10), 0, 1.4, '#c8642c', cloth(), .2)
    q = sector(C, W+110, 330, 372, -2.2, -.94, 30); slab(q, 0, 42, '#8a4f2a', wood(), 3); slab(sector(C, W+110, 322, 380, -2.22, -.92, 30), 42, 47, '#e2c595', wood(), 2); solpath([pol(a, 351, C, W+110) for a in np.linspace(-2.17, -.97, 20)], 27, 26); words('AGENCIA DEL TIEMPO', C, W-232, 25, 47.4, .9, '#5a2c12', NEG); [silla(*pol(a, 290, C, W+110), a, '#2f6a62') for a in (-1.95, -1.57, -1.2)]
    for sx in (-1, 1):
        for j in (-1, 1):
            for k in range(2):
                x = C+sx*(610+k*200+(30 if k else 0)); y = C+j*210; A.of_mesa(x, y+32, 0, k); A.of_mesa(x, y-32, math.pi, k+1); cj(x, y, 116, 5, 58, '#c9793a', cloth())
        x = C+sx*760; slab(circle(x, C, 104, 60), 0, 1.4, '#2f5a52', cloth(), .3); slab(circle(x, C, 98, 60).difference(circle(x, C, 93, 60)), 1, 2, '#e8b45a', cloth(), .2); B(gloss(), True).add(tr(lathe([(46, 0), (50, 10), (50, 20), (44, 24), (40, 18)], 40), x, C), '#e8d8b8'); A.monstera(x, C, 22, 66); sol(x, C, 50)
        for q in range(5): a = q*TAU/5+.3; sofa = pol(a, 82, x, C); cj(*sofa, 24, 44, 18, '#d8702a', cloth(), b=6, r=a); sol(*sofa, 18)
    for a in np.linspace(0, TAU, 9)[:-1]+TAU/16: x, y = pol(a, 440); grupo(lambda: (cj(0, 0, 40, 52, 110, '#7a4426', b=5), cj(0, 0, 48, 60, 8, '#94582f', z=108, b=3), B(gold(), True).add(tr(torus(19, 2.6, 36, 8), 0, 0, 117), '#d8a23a'), ci(0, 0, 18, 2, '#f4e6c4', gloss(), 116), cj(5, 0, 12, 2.4, 1, '#2a1810', z=118.2, b=.2), cj(0, -4, 2.4, 9, 1, '#2a1810', z=118.8, b=.2)), x, y, 0, a+math.pi); solcaja(x, y, 40, 52, a)
    for y0, y1 in ((168, 610), (1590, 1880)):   # alfombra de paso con relojes de arena tejidos
        slab(sbox(C-62, y0, C+62, y1), 0, 1.6, '#8f3818', cloth(), .4); [slab(sbox(C+s*52-3, y0+4, C+s*52+3, y1-4), 1.2, 2.4, '#f0b45a', cloth(), .1) for s in (-1, 1)]
        for k in range(int((y1-y0)//58)): y = y0+34+k*58; [slab(Polygon([(C-22, y+s*22), (C+22, y+s*22), (C, y)]), 1.4, 2.3, '#f3cf86', cloth(), .1) for s in (-1, 1)]; [slab(sbox(C-27, y+s*24-3, C+27, y+s*24+3), 1.4, 2.6, '#e0762e', cloth(), .1) for s in (-1, 1)]
    for x, y, r in ((860, 330, 0), (1340, 330, math.pi), (860, 520, 0), (1340, 520, math.pi), (840, 1700, 0), (1360, 1700, math.pi)):   # bancos de espera con maletas
        def ban(): cj(0, 0, 40, 130, 16, '#d8702a', cloth(), 0, 6); cj(-18, 0, 12, 134, 32, '#b85418', cloth(), 0, 5); [cj(4, q*42, 26, 36, 5, '#e8873c', cloth(), 16, 4) for q in (-1, 0, 1)]
        grupo(ban, x, y, 0, r); solcaja(x, y, 40, 130, r)
    for x, y in ((918, 420), (1290, 610), (900, 1790)): cj(x, y, 34, 22, 20, '#7a4a28', cloth(), 0, 3, .3); cj(x, y, 6, 23, 21, '#d8a24a', gold(), 0, 1, .3); sol(x, y, 15)
    for x, y in ((760, 120), (1440, 120), (760, 2080), (1440, 2080), (120, 760), (120, 1440), (2080, 760), (2080, 1440), (100, 100), (650, 480) , (2090, 660), (670, 1560)): B(gloss(), True).add(tr(lathe([(15, 0), (20, 22), (21, 28), (17, 28), (15, 22)], 24), x, y), RNG.choice(['#e8d8b8', '#c8551e', '#2f6a62'])); A.monstera(x, y, 28, 44); sol(x, y, 21)
    for x, y in [(C+a*330, C+b*330) for a in (-1, 1) for b in (-1, 1)]+[(390, 390), (W-390, 390), (390, W-390), (W-390, W-390), (C, 260), (C, W-330), (300, C), (W-300, C)]: luz(x, y, 220, '255,196,120', .03); lamp(x, y, 220, '#ffc27a', 20, 34)
# ================================================================ 1 · prehistoria: un río que serpentea con tres pasos, pozos de brea, un nido de huevos gigantes y el poblado bajo el cortado
RIO = suave(LineString([(2300, 260), (1980, 330), (1760, 520), (1560, 560), (1380, 420), (1080, 480), (780, 560), (560, 760), (590, 1020), (560, 1300), (740, 1560), (1040, 1640), (1300, 1760), (1420, 2000), (1380, 2300)])); PCL = [(C, C, 270), (1720, 1560, 210), (330, 420, 190), (1700, 900, 130), (330, 1760, 180), (1240, 230, 90)]
PSE = [([(1330, 1210), (1480, 1370), (1600, 1470)], 30), ([(1340, 1010), (1500, 940), (1620, 900)], 28), ([(1100, 830), (1090, 640), (1110, 480), (1180, 330), (1240, 230)], 28), ([(840, 1130), (700, 1150), (560, 1160), (420, 1260), (340, 1420), (330, 1600)], 28), ([(420, 1260), (300, 1000), (290, 760), (330, 560)], 24), ([(1700, 1770), (1560, 1900), (1420, 1940), (1200, 1960), (900, 1900), (520, 1800)], 26), ([(1880, 1480), (2040, 1200), (1980, 960), (1820, 900)], 24)]
BREA = [irreg(circle(300, 1880, 104), -22, 20, 21), irreg(circle(480, 1660, 62), -14, 12, 22), irreg(circle(150, 1680, 50), -8, 10, 23)]
def pr_agua():
    L = irreg(RIO.buffer(66), -14, 16, 5, 60).intersection(sbox(-60, -60, W+60, W+60)); M.RIO = L; T_ = sbox(1040, 380, 1150, 600); V_ = shapely.affinity.rotate(sbox(480, 1100, 680, 1220), 0); K_ = sbox(1340, 1880, 1500, 2010)
    lago(L, water('rio', '#0f5a5c', '#5fb8a0', '#e4fbf0', scale=2), 'rio', orilla=['#cdb586', '#b89a68', '#e0cda0'], prof=30, puentes=unary_union([T_, V_, K_]))
    # paso 1: dos troncos caídos · paso 2: piedras planas · paso 3: costillar de gigante hecho puente
    for q, (r, c) in enumerate(((24, '#7a5534'), (22, '#6b4a2e'), (23, '#84603c'))): x = 1066+q*30; pal([(x, 378, 4), (x+3, 490, 9), (x-2, 606, 4)], r*.72, c, n=14); [pal([(x+RNG.uniform(-9, 9), y, 20), (x+RNG.uniform(-9, 9), y+RNG.uniform(16, 40), 21)], 2.4, '#5f8a3a', leaf(), 1) for y in range(390, 590, 22)]; [ci(x, y, r*.6, 3, '#c8a070', z=2) for y in ()]
    for x, y, r in ((482, 1168, 27), (528, 1144, 31), (560, 1188, 29), (604, 1150, 32), (640, 1186, 28), (676, 1150, 26)): slab(irreg(circle(x, y, r), -3, 4, int(x), 14, 4), -20, 3+RNG.uniform(-1, 1), pick(['#9a9486', '#8a8474', '#a8a292'], .04), stone(), 5)
    H = '#eadfc4'; m = mat('hueso', .5, noise=.12, nscale=4, bump=.2, ao=.6); pal([(1320, 1946, 8), (1420, 1940, 15), (1524, 1946, 8)], 15, H, m, n=14)
    for q in range(9): x = 1342+q*20; pal(cur([(x, 1946, 14), (x-3, 1916, 14), (x-8, 1886, 4)]), 7.4, H, m, 4); pal(cur([(x, 1946, 14), (x-3, 1976, 14), (x-8, 2008, 4)]), 7.4, H, m, 4)
def pr_brea():
    for i, L in enumerate(BREA):
        slab(L.buffer(16), -3, 1.5, '#3a3024', soil(), 1.2); slab(L, -2, 2.2, '#0c0a0c', mat('brea', .1, noise=.05, nscale=3, bump=.25, bscale=5, ao=.1, coat=1), 1.4); solmasa(L.buffer(-4), 30); x0, y0, x1, y1 = L.bounds
        for x, y in dispersa(L.buffer(-14), 9-i*2, 24, 31+i): r = RNG.uniform(5, 13); B(mat('brea', .1, noise=.05, nscale=3, bump=.25, bscale=5, ao=.1, coat=1), True).add(tr((ball(1, 18, True)[0]*np.array([r, r, r*.5]), ball(1, 18, True)[1]), x, y, 2), '#17131a')
    A.pr_huesos(300, 1880, -.5, .82); 
def pr_nido():   # nido de ramas con cuatro huevos moteados y uno abierto
    x, y = 1700, 900; z = gz(x, y)
    for k in range(150): a = RNG.uniform(0, TAU); q = RNG.uniform(74, 104); b = a+math.pi/2+RNG.uniform(-.5, .5); L = RNG.uniform(24, 46); u, v = x+math.cos(a)*q, y+math.sin(a)*q; h = z+4+(104-q)*.5+RNG.uniform(0, 12); pal([(u-math.cos(b)*L, v-math.sin(b)*L, h-3), (u, v, h+3), (u+math.cos(b)*L, v+math.sin(b)*L, h-2)], RNG.uniform(2.4, 4.6), pick(['#8a6238', '#6e4c2a', '#a07a4a']), n=6)
    slab(circle(x, y, 78), z-1, z+3, '#c8a468', soil(), 1); X, Y = pts_in(circle(x, y, 74), 260); [cj(a, b, RNG.uniform(14, 28), 2, 1.4, pick(['#e0c078', '#c8a050']), leaf(), z+3, .2, RNG.uniform(0, 3)) for a, b in zip(X[:120], Y[:120])]
    for u, v, r, c in ((-28, -22, .4, '#e8dcc0'), (30, -26, 1.2, '#d8e0c8'), (-24, 30, 2.1, '#ecd8c0')): G = ball(1, 24); B(gloss(), True).add(tr((G[0]*np.array([32, 23, 24]), G[1]), x+u, y+v, z+20, rot=r), c); [B(gloss(), True).add(tr((ball(1, 10)[0]*np.array([3.4, 3, 1]), ball(1, 10)[1]), x+u+math.cos(r)*p*24-math.sin(r)*q*14, y+v+math.sin(r)*p*24+math.cos(r)*q*14, z+20+24*math.sqrt(max(0, 1-(p*24/32)**2-(q*14/23)**2))), '#7a8a5a') for p, q in ((0, 0), (.5, .4), (-.5, .3), (.2, -.6), (-.3, -.5), (.7, -.2))]
    ringstones(x+30, y+30, 12, 22, 9, z+2, 20, ['#ecd8c0', '#e0ccb0'], m=gloss(), uneven=9); [cj(x+30+q*13, y+58+q*3, 11, 8, 2, '#ecd8c0', gloss(), z+4, .4, q) for q in (-1, 0, 1)]; solcaja(x, y, 0, 0) if False else [sol(*pol(a, 88, x, y), 20) for a in np.linspace(.9, TAU-.5, 15)]; sol(x, y, 52)
def pr_poblado():   # chozas en media luna, fuego grande, pieles, y el tótem de cráneos
    x, y = 1720, 1560; fogata(x, y, 26); [A.pr_choza(*pol(a, 205, x, y), r, a+math.pi) for a, r in ((-1.5, 74), (-.75, 66), (0, 78), (.75, 68), (1.5, 72))]
    for a in (2.4, 3.1, 3.8): u, v = pol(a, 78, x, y); b = a+math.pi/2; pal([(u-math.cos(b)*30, v-math.sin(b)*30, 9), (u+math.cos(b)*30, v+math.sin(b)*30, 9)], 10, '#6d4726', n=12); sol(u, v, 17)
    for p in ((1900, 1790, -.3, 70), (1560, 1330, .6, 74, '#8f6238'), (1990, 1390, 1.3, 70)): A.tenderete(*p)
    H = '#eadfc4'; m = mat('hueso', .5, noise=.12, nscale=4, bump=.2, ao=.6); u, v = 1500, 1580; pal([(u, v, 0), (u, v, 100)], 8, '#6d4726', n=10); [(B(m, True).add(tr((ball(1, 16)[0]*np.array([20-k*2, 15-k, 13]), ball(1, 16)[1]), u, v, 34+k*30), H), [pal(cur([(u, v+s*10, 36+k*30), (u-4, v+s*34, 44+k*30), (u+14, v+s*46, 58+k*30)]), 4.4, H, m, 1) for s in (-1, 1)]) for k in range(3)]; sol(u, v, 18)
def pr_cortado():   # el cortado de roca del noroeste, con pinturas, y losas pintadas en el camino
    Q = irreg(Polygon([(-80, -80), (900, -80), (760, 90), (560, 170), (440, 150), (250, 220), (160, 330), (120, 560), (60, 820), (-80, 900)]), -18, 24, 9)
    [B(stone()).add(tr(rock(RNG.uniform(50, 86), .85, .3), x, y, gz(x, y)+18+.13*max(0, 420-.55*x-.55*y), rot=RNG.uniform(0, 6)), pick(['#a08464', '#8c7458', '#b4946e', '#7d684e'], .06)) for x, y in dispersa(Q, 130, 50, 4)]; solmasa(Q, 26); M.CUE = Q.buffer(-8); fogata(330, 420, 18)
    G = ball(1, 22); B(soil(), True).add(tr(tr((G[0]*np.array([60, 44, 14]), G[1]), tilt=('X', .5)), 296, 252, 40, rot=-.6), '#120c08'); lamp(312, 290, 40, '#ff9a48', 6, 14)
    M.PIN = [(470, 330, 46, .4, 'bisonte'), (230, 520, 44, -.5, 'manos'), (470, 480, 40, -.2, 'caza'), (1330, 850, 42, .3, 'sol'), (900, 1370, 42, -.3, 'bisonte')]; [A.pintura(*p) for p in M.PIN]
    for s_ in (-1, 1): pal(cur([(300+s_*46, 340-s_*30, 6), (336+s_*62, 330-s_*20, 26), (372+s_*46, 380-s_*46, 40), (384+s_*16, 400-s_*16, 46)]), 8, '#f4ecd4', mat('hueso', .5, noise=.12, nscale=4, bump=.2, ao=.6), 2, 12)
def pr_geiser():   # terrazas de sal con géiser al norte
    x, y = 1240, 230
    for k, (r, h, c) in enumerate(((104, 3, '#c89a5a'), (84, 7, '#dcb87a'), (64, 11, '#ecd8a4'), (44, 15, '#f4e8c8'))): g = irreg(circle(x, y, r), -7, 9, 60+k, 24, 5); slab(g, -4, h, c, mat('costra', .8, noise=.22, nscale=7, bump=.5, bscale=24, ao=.6), 3); slab(g.buffer(-5).difference(irreg(circle(x, y, r-17), -5, 5, 70+k, 24, 5)), h-1, h+.5, ['#d8904a', '#a8bc68', '#5cb8a0', '#3f9ab0'][k], mat('termal', .1, noise=.06, nscale=3, bump=.12, bscale=9, ao=0, coat=.6), .1)
    slab(circle(x, y, 20), 10, 16, '#123a4a', water('geiser', '#0b3a50', '#3f9ab0'), .5); sol(x, y, 40)
def pr_campo():
    TR = unary_union([suave(LineString(q)).buffer(w) for q, w in PSE]); shapely.prepare(TR); AG = M.RIO.buffer(4); base = claros(pintar('#6a7f38', (.003, 41, -.1, .5, '#94984a'), (.004, 42, .1, .35, '#b8a458'), (.006, 43, .25, .3, '#4f6e30')), PCL, '#94704a', '#b08d62'); BR = unary_union(BREA)
    def cf(X, Y, Z):
        c = base(X, Y, Z); P_ = shapely.points(X, Y); n, n2 = fnoise(X, Y, .03, 51, 3), fnoise(X, Y, .09, 52, 2); q = sm((1.05-shapely.distance(TR, P_)/16+n*.8+n2*.3)/.8)[..., None]*.9; c = c*(1-q)+lin('#a5825a')*(1+.22*n2[..., None])*q
        d = shapely.distance(M.RIO, P_); q = sm((26-d-n*16)/18)[..., None]*.9; c = c*(1-q)+lin('#cdb586')*(1+.14*n2[..., None])*q; d = shapely.distance(BR, P_); q = sm((58-d-n*30)/40)[..., None]*.92; return c*(1-q)+lin('#3a3226')*q
    suelo(cf, 6); R = menos(SB.difference(unary_union([AG.buffer(14), TR.buffer(4), M.CUE, BR.buffer(30), circle(1240, 230, 108)]+[circle(x, y, r*1.25) for x, y, r, *_ in M.PIN])), PCL)
    briznas(R, .024, ('#5a7a30', '#a0a84e', '#b0aa58'), (6, 13), 2.7); X, Y = pts_in(R, 7000); k = fnoise(X, Y, .005, 53, 2) > .1; briznas(unary_union([Point(a, b).buffer(12, 5) for a, b in zip(X[k], Y[k])]), .06, ('#9a8a40', '#d0b85a', '#e4cc80'), (14, 28), 2.5)   # sabana
    X, Y = pts_in(R, 5000); k = fnoise(X, Y, .009, 54, 2) > .26; matas(X[k], Y[k], 10, ['#3f7a34', '#5a9a40'], ['#f2a03c', '#f4e8c8', '#e86a5a'], 7, 5); juncos(M.RIO.buffer(12).difference(M.RIO.buffer(-2)).difference(TR.buffer(26)), 420)
    zona = sbox(50, 50, W-50, W-50).difference(unary_union([AG.buffer(56), TR.buffer(40), M.CUE.buffer(90), BR.buffer(80)]+[circle(x, y, r+80) for x, y, r in PCL]+[circle(1720, 1560, 330)]))
    [copa(x, y, RNG.uniform(66, 104), 'j', i % 4, trunk='#7a5a3a') for i, (x, y) in enumerate(dispersa(zona, 34, 128, 12))]; [helecho(x, y, RNG.uniform(30, 56), nv=13) for x, y in dispersa(zona, 80, 60, 13) if libre_(x, y, 14)]; rocas([(x, y, RNG.uniform(9, 26)) for x, y in dispersa(zona, 30, 100, 14) if libre_(x, y, 30)], ['#a08464', '#8c7458', '#b4946e'])
def juncos(reg, n):
    X, Y = pts_in(reg, n)
    for x, y in zip(X[:n], Y[:n]):
        if not SB.contains(Point(x, y)): continue
        for q in range(3): a = RNG.uniform(0, 6); B(leaf(), True).add(tube([(x+q*3, y, gz(x, y)-3), (x+q*3+math.cos(a)*7, y+math.sin(a)*7, gz(x, y)+RNG.uniform(16, 34))], 1.5, 5, .4), pick(['#6a9440', '#8fb050', '#4f7a34']))
# ================================================================ 2 · vikinga: fortaleza redonda de cuatro puertas, casas largas en los cuadrantes y el fiordo al este
RF = 890; PUE = (0, math.pi/2, math.pi, -math.pi/2); VORI = LineString([(1980, -80), (1930, 260), (2050, 560), (2090, 860), (2080, 1340), (2030, 1640), (1900, 1930), (1960, 2300)])
VCA2 = unary_union([LineString([(C+s*230, C), (C+s*1000, C)]).buffer(48) for s in (-1, 1)]+[LineString([(C, C+s*230), (C, C+s*1100)]).buffer(48) for s in (-1, 1)]); shapely.prepare(VCA2); VCL = [(C, C, 268)]
def vnieve(X, Y):   # nieve: fuera casi todo, dentro solo a rodales
    X, Y = np.asarray(X, float), np.asarray(Y, float); d = np.hypot(X-C, Y-C); n = sm((fnoise(X+50*fnoise(X, Y, .01, 58, 2), Y, .006, 53, 3)+.1*fnoise(X, Y, .03, 56, 3)-.22+.62*sm((d-RF+10)/90))/.16); n = n*sm(shapely.distance(VCA2, shapely.points(X, Y))/30)*sm((d-250)/40); return n*sm((shapely.distance(M.FIO, shapely.points(X, Y))-20)/34)
M.FIO = Polygon(list(suave(VORI).coords)+[(2400, 2400), (2400, -200)]); shapely.prepare(M.FIO)
def vhf(X, Y): d = np.hypot(X-C, Y-C); return fnoise(X, Y, .005, 54, 3)*7*A.llano(X, Y)*sm(np.abs(d-RF)/120)+8*vnieve(X, Y)+26*np.exp(-((d-RF)/34)**2)*np.clip(1-sum(np.exp(-((np.arctan2(np.sin(np.arctan2(Y-C, X-C)-a), np.cos(np.arctan2(Y-C, X-C)-a)))*RF/86)**6) for a in PUE), 0, 1)
def vi_empalizada():   # terraplén con estacas afiladas, adarve y cuatro puertas con torre
    n = int(TAU*RF/17)
    for k in range(n):
        a = k*TAU/n
        if min(abs(math.atan2(math.sin(a-b), math.cos(a-b))) for b in PUE)*RF < 92: continue
        x, y = pol(a, RF); z = gz(x, y)-6; h = 62+RNG.uniform(-5, 6); B(wood(), True).add(tr(lathe([(9.4, 0), (9, h), (1, h+16)], 9), x, y, z), pick(['#8a6040', '#76502f', '#9a7048', '#6a4629'], .05))
        if k % 2 == 0: u, v = pol(a, RF-24); cj(u, v, 24, 36, 4, pick(['#a87c4a', '#96683a']), z=z+34, b=1, r=a)
        if k % 7 == 3: u, v = pol(a, RF-40); pal([(u, v, 0), (*pol(a, RF-4), z+48)], 4, '#6a4629')
        if k % 26 == 12: grupo(lambda: A.vi_escudo(0, 0, 17, *[('#b8322a', '#f0e6cc'), ('#2f5a8a', '#e8c04a')][k % 4 // 2]), x, y, z+76)
    solpath([pol(a, RF) for a in np.linspace(.1, math.pi/2-.1, 60)], 22, 26); [solpath([pol(a+q*math.pi/2, RF) for a in np.linspace(.1, math.pi/2-.1, 60)], 22, 26) for q in (1, 2, 3)]
    for a in PUE:
        for s in (-1, 1): x, y = rot2(*pol(a, RF), a, 0, s*84); z = gz(x, y)-3; cj(x, y, 78, 46, 96, '#7a5432', z=z, b=2, r=a); [cj(*rot2(x, y, a, q*13, 0), 11, 52, 5, pick(['#9a7048', '#8a6040']), z=z+96, b=1, r=a) for q in range(-3, 4)]; [cj(*rot2(x, y, a, q*36, w*20), 9, 9, 24, '#6a4629', z=z+98, b=1, r=a) for q in (-1, 1) for w in (-1, 1)]; solcaja(x, y, 78, 46, a); u = rot2(x, y, a, -52, 0); brazier(*u, 13, gz(*u)+26); sol(*u, 14); luz(*u, 120, '255,150,70', .35); DATA['fuego'].append([round(u[0]), round(u[1]), 9])
        x, y = pol(a, RF); pal([(*rot2(x, y, a, 0, -84), 118), (*rot2(x, y, a, 0, 84), 118)], 9, '#6a4629', n=10); [B(cloth(), True).add(tr(cbox(3, 34, 46, 1), *rot2(x, y, a, 4, q*44), 72, rot=a), ['#b8322a', '#2f5a8a'][q > 0]) for q in (-1, 1)]
def vi_casas():
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = C+sx*390, C+sy*390; A.vi_salon(x+sx*30, y+sy*150, 300, 104, 0); A.vi_salon(x+sx*150, y-sy*98, 236, 96, math.pi/2) if (sx, sy) != (1, 1) else None
    x, y = 1540, 1330   # la forja y el establo, en el cuadrante que queda libre
    [pal([(x+a*70, y+b*50, 0), (x+a*70, y+b*50, 58)], 5, '#6a4629') for a in (-1, 1) for b in (-1, 1)]; cj(x+30, y, 60, 48, 30, '#6f6a64', stone(), b=5); slab(rrect(x+10, y-14, x+50, y+14, 6), 28, 32, '#ff7a2a', glow(3.4), 1); cj(x-26, y+6, 30, 13, 9, '#5a626c', metal(), 16); ci(x-26, y+6, 13, 16, '#6b4526'); solcaja(x+30, y, 60, 48); sol(x-26, y+6, 16); luz(x+30, y, 150, '255,130,50', .4); DATA['fuego'].append([x+30, y, 14]); [cj(x-52, y-30+q*11, 6, 40, 3, '#c8d0d8', metal(), 3, .6, .1*q) for q in range(4)]
    for q in range(3): u, v = 1450+q*74, 1530+0; [pal([(u, v+s*46, 0), (u, v, 62)], 3, '#7a5c3c') for s in (-1, 1)]; sol(u, v+40, 9); sol(u, v-40, 9)
    pal([(1440, 1530, 61), (1608, 1530, 61)], 3, '#8a6a48'); [B(gloss(), True).add(tr((ball(1, 10)[0]*np.array([3, 5, 15]), ball(1, 10)[1]), 1452+i*12.6, 1530+(i % 2)*8-4, 42), pick(['#a8b4bc', '#c8a48a', '#8a98a4'])) for i in range(12)]
    for x, y in ((1330, 700), (1350, 722), (820, 700), (700, 1480), (720, 1500), (1290, 1500)): barril(x, y)
    for x, y in ((870, 690), (720, 1280), (1490, 1000), (1500, 1040)): caja(x, y, 32, RNG.uniform(0, 1))
    for x0, y0 in ((600, 1240) if False else (690, 900), (1440, 900), (900, 1760)): [pal([(x0+j*6, y0+i*12, 7+j*11), (x0+70+j*2, y0+i*12, 7+j*11)], 6, pick(['#a9753f', '#94642f', '#b98448']), n=9) for j in range(3) for i in range(6-j*2)]; solcaja(x0+36, y0+32, 76, 74)
def vi_piedras():   # el árbol de los juramentos y las runas, fuera de la puerta oeste y sur
    for (x0, y0), n in (((150, 150), 3), ((150, 2050), 5), ((1640, 2060), 0)):
        for i in range(n):
            a = i*TAU/max(1, n)+.3; x, y = pol(a, 84, x0, y0); z = gz(x, y)
            def runa(k=i): P_ = Polygon([(-23, 34), (-25, -20), (-17, -37), (2, -43), (18, -35), (25, -16), (22, 34)]); B(stone()).add(prism(P_, -9, 7, 3), ['#7f868f', '#8d949c', '#727982'][k % 3]); g = P_.buffer(-5); slab(g.difference(g.buffer(-2.2)), 6.5, 7.8, '#b8463a', cloth(), .1); [slab(unary_union([LineString([(-10+(q % 2)*20+a*.86, -15+(q//2)*25+b*.95) for a, b in L]).buffer(1.5, cap_style=2, join_style=2) for L in A.FUTHARK[(k*4+q)*5 % 24]]), 6.6, 8, '#8fdcff', glow(1.6), .1) for q in range(4)]
            inclina(runa, x, y, z+26, .85); solcaja(x, y, 46, 26); luz(x, y, 52, '120,210,255', .3)
def vi_puerto():
    lago(M.FIO.intersection(sbox(-60, -60, W+60, W+60)), water('fiordo', '#0b3450', '#2f7a96', '#e4f6fb', scale=1.7), 'mar', orilla=['#6f7680', '#5f6670', '#8a9098'], prof=60, puentes=None)
    A.vi_barco(2120, 330, math.pi/2+.1); A.vi_barco(2110, 1780, math.pi/2-.25)
def vi_campo():
    b0 = claros(pintar('#5c7a3c', (.004, 51, 0, .4, '#7a9048'), (.0052, 52, .12, .3, '#94804c')), VCL+[(x, y, 180) for x, y in ((720, 720), (1480, 720), (720, 1480), (1480, 1480))], '#7a6448', '#927c5a'); VCI = LineString([pol(a, 560) for a in np.linspace(0, TAU, 90)]).buffer(20); shapely.prepare(VCI)
    def cf(X, Y, Z): n = vnieve(X, Y); c = b0(X, Y, Z); t = sm(.6+fnoise(X, Y, .02, 59, 3)-shapely.distance(VCI, shapely.points(X, Y))/22)[..., None]*.8; c = c*(1-t)+lin('#8a7050')*t; n = sm((n-.2)/.35)[..., None]; k = (.5+.5*fnoise(X, Y, .012, 57, 3))[..., None]; return c*(1-n)+(lin('#c4d2e4')*(1-k)+lin('#eef3f8')*k)*n
    suelo(cf, 6)
    for P_ in ([(C, -10), (C, 868)], [(C, 1332), (C, 2210)], [(-10, C), (868, C)], [(1332, C), (2230, C)]):   # calles de tablones
        (x0, y0), (x1, y1) = P_; v = x0 == x1; n = int((abs(x1-x0)+abs(y1-y0))/15); [cj(x0+(x1-x0)*(k+.5)/n+(RNG.uniform(-3, 3) if v else 0), y0+(y1-y0)*(k+.5)/n+(0 if v else RNG.uniform(-3, 3)), 84 if v else 13.4, 13.4 if v else 84, 7, pick(['#9a7a54', '#8a6a46', '#aa8a60'], .06), z=-3+RNG.uniform(-.6, .6), b=1.2) for k in range(n)]
    for x in range(1990, 2200, 70): [(ci(x, C+s*50, 7, 50, '#5c4028', z=-16), sol(x, C+s*50, 9)) for s in (-1, 1)]
    q = np.arange(0, W, 10.); X, Y = np.meshgrid(q+5, q+5); m = vnieve(X, Y) < .3; HI = shapely.union_all(sbox(X[m]-5, Y[m]-5, X[m]+5, Y[m]+5)) if False else shapely.union_all(shapely.box(X[m]-5, Y[m]-5, X[m]+5, Y[m]+5)); R = SB.difference(unary_union([VCA2, circle(C, C, 270), M.FIO.buffer(24), VCI.buffer(-6)])).intersection(HI); briznas(R, .026, ('#4a6a34', '#8aa04c', '#93a052'), (5, 11), 2.6)
    X, Y = pts_in(R, 4200); k = fnoise(X, Y, .011, 58, 2) > .28; matas(X[k], Y[k], 9, ['#3f6a34', '#5a8a44'], ['#c89ae0', '#f0f0f4', '#a8b8f0'], 7, 5)
    fu = sbox(30, 30, W-30, W-30).difference(unary_union([circle(C, C, RF+90), VCA2.buffer(50), M.FIO.buffer(60), circle(150, 150, 150), circle(150, 2050, 150)])); [copa(x, y, RNG.uniform(60, 92), 'n', i % 3) for i, (x, y) in enumerate(dispersa(fu, 26, 100, 22))]
    de = circle(C, C, RF-80).difference(unary_union([circle(C, C, 330), VCA2.buffer(60)])); [copa(x, y, RNG.uniform(56, 74), 'n', i % 3) for i, (x, y) in enumerate(dispersa(de, 14, 150, 24)) if libre_(x, y, 74)]; rocas([(x, y, RNG.uniform(9, 20)) for x, y in dispersa(fu.union(de), 30, 90, 23) if libre_(x, y, 30)], ['#6f7680', '#7f868f', '#5f6670'])
# ================================================================ 3 · medieval: castillo con foso al norte, campo de justas al oeste, mercado y casas de entramado al sur
FOSO = shapely.LineString([(-60, 520), (820, 520), (1380, 520), (2260, 520)]).buffer(62, cap_style=2, join_style=2); LIZA = rrect(170, 760, 640, 1760, 60); CEN = ('#f4e8cc', '#ecdcb8')
def me_castillo():
    puent = sbox(C-70, 420, C+70, 620); pool(FOSO.difference(puent.buffer(-20)).intersection(sbox(-20, 0, W+20, W)), -10, water('foso', '#0f3f4a', '#3f8a86', '#d8f0e4'), 26); poza(FOSO, 'agua'); hoyo(FOSO.difference(puent)); [curb(p, 14, -6, 12, ['#a8a294', '#948e80', '#b8b2a2']) for p in polys(FOSO.intersection(sbox(-20, 0, W+20, W)))]; wall(-20, 452, C-70+20, 136); wall(C+70, 452, W-C-50, 136)
    for i in range(13): cj(C, 434+i*14.6, 116, 13.4, 9, pick(['#8f6036', '#7a4f2c', '#a07044']), z=0, b=1.4)
    for s in (-1, 1): pal([(C+s*60, 420, 90), (C+s*58, 620, 12)], 3.4, '#4a5058', metal()); pal([(C+s*66, 424, 8), (C+s*66, 616, 8)], 5, '#5c3a20')
    for P_ in ([(40, 370), (C-90, 370)], [(C+90, 370), (W-40, 370)], [(46, 40), (46, 370)], [(W-46, 40), (W-46, 370)]): rampart(P_, 60, 92)
    for x0, y0, w, h in ((0, 336, C-80, 68), (C+80, 336, W-C-80, 68), (14, 0, 64, 340), (W-78, 0, 64, 340)): wall(x0, y0, w, h)
    for x, y, r, h in ((60, 366, 80, 132), (W-60, 366, 80, 132), (560, 372, 62, 120), (W-560, 372, 62, 120)): tower(x, y, r, h, ('#3f5a86', '#4a6796', '#35507a', '#5a78a6'), r+18); sol(x, y, r+8)
    for s in (-1, 1): tower(C+s*112, 380, 56, 128, ('#a8382f', '#b84a3c', '#962f28', '#c25a48'), 78); sol(C+s*112, 380, 60); u = (C+s*112, 640); brazier(*u, 15, 30); sol(*u, 15); luz(*u, 130, '255,150,70', .35); DATA['fuego'].append([*u, 9])
    # torre del homenaje y patio de dentro: capilla, jardín en cruz y armería
    cj(C, 120, 340, 200, 120, '#b8ae98', stone(), b=4); wall(C-170, 14, 340, 206); A.B(stone()) if False else None; gable(C-150, 34, C+150, 206, 120, 76, cols=('#3f5a86', '#4a6796', '#35507a', '#5a78a6'), over=10, tile=13, ridge='#d8a83e', walls='#c8bfa6'); [(tower(C+a*176, y, 38, 150, ('#a8382f', '#b84a3c', '#962f28', '#c25a48'), 60), sol(C+a*176, y, 42)) for a in (-1, 1) for y in (30, 212)]
    J = rrect(230, 100, 560, 290, 20); lawn(J, 0, .07, ('#4c7f38', '#6f9f47', '#3a6a34'), (5, 9)); curb(J, 9, -3, 9, A.ST); [flowerbed(rrect(250+a*160, 116+b*92, 380+a*160, 182+b*92, 10), 3, c, .02, 5) for (a, b), c in zip(((0, 0), (1, 0), (0, 1), (1, 1)), (['#c8372c', '#f0b0a0'], ['#e8c45a', '#f4e8a0'], ['#8a5ac0', '#c8a0e8'], ['#f0f0f0', '#e8b0c8']))]; cup(395, 195, 26, '#d8cfb8', 2, stone()); sol(395, 195, 26)
    gable(1660, 90, 1940, 230, 50, 44, cols=('#a8683a', '#96592f', '#b87a48', '#874f2a'), over=12, tile=13, ridge='#5c3a20', walls='#c8b088'); wall(1652, 82, 296, 156); [me_maniqui(x, 286) for x in (1700, 1790, 1880)]
def me_maniqui(x, y): B(wood(), True).add(tr(cyl(5, 34, 10, 1), x, y), '#7a4d24'); B(cloth(), True).add(tr(lathe([(11, 0), (15, 12), (13, 26), (5, 30)], 18), x, y, 18), '#c8a05a'); pal([(x-30, y+3, 40), (x+30, y-3, 40)], 5, '#b88c4a', cloth()); B(metal(), True).add(tr(ball(10, 16), x, y, 56), '#9aa2ac'); sol(x, y, 17)
def me_justa():   # la liza: arena rastrillada, valla central a rayas, tiendas de los caballeros y la tribuna
    x0, y0, x1, y1 = LIZA.bounds; L_ = LIZA.buffer(8).simplify(6).exterior.difference(unary_union([sbox(x1-20, 1130, x1+40, 1250), sbox(x0-40, 1190, x0+20, 1320)])); [valla(list(g.coords)) for g in (__import__('shapely.ops', fromlist=['x']).linemerge(L_).geoms)]; X = (x0+x1)/2
    for k in range(24): y = y0+130+k*31; cj(X, y, 9, 30, 36, ['#b8322a', '#f0e6cc'][k % 2], z=0, b=1.5); k % 4 == 0 and cj(X, y, 15, 15, 46, '#6b4526', z=0)
    wall(X-6, y0+115, 12, 24*31)
    for s, y in ((-1, y0+230), (1, y1-250)):   # dos caballos de madera con lanza, listos para la carga
        x = X+s*78
        def cab(c=('#2f5a8a', '#b8322a')[s > 0]): G = ball(1, 20); B(cloth(), True).add(tr((G[0]*np.array([46, 19, 15]), G[1]), 0, 0, 30), c); B(cloth(), True).add(tr((G[0]*np.array([20, 10, 11]), G[1]), 54, 0, 42), '#6b4526'); B(cloth(), True).add(tr((G[0]*np.array([14, 7, 7]), G[1]), 74, 0, 38), '#5c3a20'); [slab(sbox(-34+q*18, -19, -26+q*18, 19), 43, 45, '#f0e6cc', cloth(), .2) for q in range(4)]; B(metal(), True).add(tr((G[0]*np.array([11, 16, 12]), G[1]), -4, 0, 56), '#9aa2ac'); B(metal(), True).add(tr(ball(9, 14), -2, 0, 72), '#c2c8d0'); [pal([(-14+q*30, 13, 52), (4+q*30, 14, 51)], 3 if q else 4, ['#b8322a', '#f0e6cc'][q % 2]) for q in range(5)]; pal([(-46, 0, 34), (-70, 3, 18)], 6, '#2a1c14', cloth(), 2)
        grupo(cab, x, y, 0, math.pi/2*-s); solcaja(x, y, 110, 40, math.pi/2)
    for x, y, r, c in ((90, 760, 62, '#b8322a'), (96, 960, 58, '#2f5a8a'), (90, 1560, 62, '#4a7a44'), (96, 1760, 58, '#c98a2a')):   # pabellones redondos a gajos
        for k in range(16): a = k*TAU/16; g = [(0, 0, 104), (math.cos(a)*r, math.sin(a)*r, 46), (math.cos(a+TAU/16)*r, math.sin(a+TAU/16)*r, 46), (math.cos(a)*r*.92, math.sin(a)*r*.92, 0), (math.cos(a+TAU/16)*r*.92, math.sin(a+TAU/16)*r*.92, 0)]; B(cloth()).add(tr((np.array(g), [[0, 1, 2], [1, 3, 4, 2]]), x, y), c if k % 2 else '#f0e6cc')
        B(gold(), True).add(tr(ball(6, 12), x, y, 106), '#e8b84a'); sol(x, y, r-2)
    for j in range(4): cj(720+j*24-24, 1100-230, 24, 330, 14+j*13, pick(['#a8683a', '#96592f']), b=1.4)
    wall(684, 705, 96, 330); [pal([(790, y, 0), (790, y, 118)], 4.4, '#6b4526') for y in (712, 870, 1028)]; [cj(748, 712+k*22.6+11, 96, 22, 4, ['#2f5a8a', '#f0e6cc'][k % 2], cloth(), 110+math.sin(k*1.7)*1.2, .8) for k in range(14)]
def me_casa(x, y, w, d, rot, c): casa(x, y, w, d, rot, tejado=[('#c8553d', '#b84a36', '#d66a4a', '#a84032'), ('#7a5a48', '#6a4c3c', '#8c6a56', '#5c4032'), ('#a8683a', '#96592f', '#b87a48', '#874f2a')][c], muro='#ecdcb8', ridge='#6a2a1e')
def me_pueblo():
    for q in ((1950, 760, 210, 140, 0, 0), (1990, 1250, 190, 130, 0, 1), (1960, 1500, 200, 140, 0, 2), (1700, 2040, 220, 140, 0, 0), (1400, 2060, 180, 130, 0, 1), (820, 2060, 210, 140, 0, 2), (500, 2030, 190, 140, 0, 0), (200, 2020, 190, 140, 0, 1), (1960, 1770, 180, 130, 0, 0)): me_casa(*q)
    pozo(1420, 1500); gs = [('#c8372c', '#d8a22a', '#7aa83a', '#8a5ac0'), ('#e8c45a', '#d89a4a', '#c8743a', '#f0dca0'), ('#d8d0c0', '#a8b8c8', '#c8a07a', '#8aa8b8'), ('#b85ac0', '#5a8ad8', '#e86a8a', '#7ad0a0')]
    for i, (x, y, r) in enumerate(((1500, 760, 0), (1660, 760, 0), (1500, 900, math.pi), (1660, 900, math.pi), (1580, 1260, .1), (1760, 1280, -.1), (980, 1620, math.pi/2), (980, 1780, math.pi/2))): puesto(x, y, 108, 56, r, [('#a8382f', '#f0e6cc'), ('#3f5a86', '#f0e6cc'), ('#4a7a44', '#f0e6cc'), ('#c98a2a', '#f0e6cc')][i % 4], gs[i % 4])
    A.me_carro(1700, 1560, .3); A.me_carro(830, 1420, 2.5, 'fruta'); A.heno(1660, 1690, 66, 50, 0, 26); solcaja(1660, 1690, 66, 50); A.heno(760, 1880, 60, 48, 0, 24); solcaja(760, 1880, 60, 48)
    # iglesia románica con torre y camposanto
    cj(1330, 1800, 0+2, 2, 1, '#888', stone()) if False else None; gable(1130, 1800, 1330, 1930, 70, 58, cols=('#6a7078', '#7a8088', '#5c6068', '#888e96'), over=9, tile=12, ridge='#4a4e56', walls='#cfc6b0'); wall(1122, 1792, 216, 146); tower(1130, 1866, 48, 130, ('#6a7078', '#7a8088', '#5c6068', '#888e96'), 74); sol(1130, 1866, 50); slab(circle(1284, 1865, 24, 30), 120, 121, '#3a3f48', gloss(), .1) if False else None
    for x, y in ((1460, 1830), (1520, 1820), (1470, 1900), (1530, 1890)): grupo(lambda: (cj(0, 0, 24, 9, 34, '#9a958a', stone(), 0, 4), cj(0, 24, 26, 42, 4, '#6f7a44', soil(), -1, 2)), x, y, 0, RNG.uniform(-.1, .1)); sol(x, y, 12)
    for x, y in ((840, 700), (1330, 700), (870, 1300), (1340, 1330), (1800, 1140), (1180, 1660)): poste(x, y, 70)
    for x, y in ((666+230, 860), (1300, 860), (890, 1340), (1310, 1340)): A.me_bandera(x, y, *(('#a8382f', '#e8b84a') if (x < C) == (y < C) else ('#3f5a86', '#e8e0cc')))
    for x, y in ((1840, 700), (1860, 730), (1590, 1130), (900, 1960), (700, 1950), (1800, 1960)): barril(x, y)
    for x, y in ((1810, 900), (1840, 1420), (930, 1930), (620, 1940)): caja(x, y, 34, RNG.uniform(0, .6))
def me_campo():
    CA = unary_union([suave(LineString(q)).buffer(w) for q, w in (([(C, 600), (C, 860)], 62), ([(1330, 1110), (1560, 1080), (1800, 1040), (2230, 1080)], 50), ([(C, 1330), (1090, 1500), (1060, 1740), (1080, 2000), (1090, 2230)], 50), ([(870, 1130), (760, 1160), (660, 1190)], 44), ([(1200, 1330), (1420, 1640), (1700, 1840), (2230, 1900)], 40), ([(1060, 1900), (760, 1920), (400, 1900), (-30, 1890)], 40))]); pla = unary_union([irreg(circle(C, C, 330), -12, 16, 6, 60), rrect(1420, 690, 1780, 960, 40), CA]); shapely.prepare(pla); LZ = LIZA; shapely.prepare(LZ); bas = claros(pintar('#5f7f3c', (.004, 311, 0, .4, '#7a9648'), (.006, 312, .16, .3, '#8a8850')), [(1730, 1620, 130), (800, 1420, 90), (780, 1890, 100), (760, 870, 130)], '#8a6c48', '#a4865c')
    def cf(X, Y, Z): c = bas(X, Y, Z); P_ = shapely.points(X, Y); n = fnoise(X, Y, .03, 314, 3); t = sm((18-shapely.distance(pla, P_)+n*16)/20)[..., None]; c = c*(1-t)+lin('#8f7a58')*t; t = sm((10-shapely.distance(LZ, P_)+n*8+16*shapely.contains_xy(LZ, X, Y))/12)[..., None]; k = (.5+.5*np.sin(X*.42+2.5*fnoise(X, Y, .02, 315, 2)))[..., None]; c = c*(1-t)+(lin('#cdab74')*(1-k*.3)+lin('#a88650')*k*.3)*(1+.12*n[..., None])*t; t = (sm((640-Y)/14)*sm((Y-400)/1))[..., None]*0+sm((410-Y)/8)[..., None]; return c*(1-t)+lin('#8a8068')*t
    suelo(cf, 6); R0_ = sbox(80, 60, W-80, 338).difference(unary_union([rrect(222, 92, 568, 298, 20), sbox(C-176, 0, C+176, 224), sbox(1652, 82, 1948, 238)])); ashlar(R0_, 40, 48, 88, -5, 6, ['#a89c84', '#988c74', '#b8ac94', '#8c8069'])
    cobbles(pla.difference(circle(C, C, 238)).difference(sbox(0, 0, W, 622)), 33, -4, 6, ['#a09684', '#8f8674', '#b0a690', '#847a68'], gap=3.4)
    R = sbox(0, 600, W, W).difference(unary_union([pla.buffer(8), LIZA.buffer(14)]+[sbox(x, y, x+w, y+h) for x, y, w, h in DATA['wall']])); briznas(R, .034, ('#456f30', '#84a648', '#94b050'), (5, 11), 2.6); X, Y = pts_in(R, 5200); k = fnoise(X, Y, .011, 58, 2) > .24; matas(X[k], Y[k], 9, ['#3f6a34', '#5a8a44'], ['#f4f0e0', '#f0c84a', '#e07a6a', '#a8a0f0'], 7, 5)
    zona = R.intersection(sbox(40, 660, W-40, W-40)); [copa(x, y, RNG.uniform(58, 86), 'v', i % 3) for i, (x, y) in enumerate(dispersa(zona.buffer(-46), 22, 130, 32)) if libre_(x, y, 60)]; rocas([(x, y, RNG.uniform(8, 17)) for x, y in dispersa(zona, 18, 120, 33) if libre_(x, y, 26)], ['#9a958a', '#8b867b', '#aaa598'])
# ================================================================ 4 · futuro: seis barrios alrededor de un canal en anillo, con seis puentes de luz
RC = 560; SEC = [(k+.5)*TAU/6 for k in range(6)]; PTF = [k*TAU/6 for k in range(6)]; FP = lambda: A.fu_panel()
def fu_plano():
    slab(sbox(-20, -20, W+20, W+20), -18, -9, '#0a1018', FP()); can = circle(C, C, RC+44, 140).difference(circle(C, C, RC-44, 140)); pu = unary_union([shapely.affinity.rotate(sbox(C+RC-64, C-58, C+RC+64, C+58), math.degrees(a), origin=(C, C)) for a in PTF]); M.CAN = can; cer = mat('ceramica', .16, metal=.05, noise=.05, nscale=3, coat=.6, ao=.5)
    pool(can, -6, water('canal', '#04334f', '#1b8fb4', '#a8f4ff', 3.4, .3), 26); poza(can.buffer(-4), 'gaseosa'); [slab(circle(C, C, r+2, 140).difference(circle(C, C, r-2, 140)), -6, .8, '#7af0ff', glow(2), .1) for r in (RC-38, RC+38)]
    for a in np.linspace(0, TAU, 150)[:-1]:
        if min(abs(math.atan2(math.sin(a-b), math.cos(a-b))) for b in PTF)*RC > 56: DATA['agua'].append([round(q) for q in pol(a, RC)]+[34])
    for a in PTF:
        x, y = pol(a, RC); grupo(lambda: (cj(0, 0, 124, 104, 7, '#8a98ac', FP(), 0), [cj(q*20, 0, 15, 90, 1.4, '#4a5a70', FP(), 7, .4) for q in range(-2, 3)], [(cj(0, s*50, 124, 5, 16, '#c8d4e2', FP(), 0), cj(0, s*50, 118, 2.4, 1.6, '#28e0f0', glow(3.4), 16, .4)) for s in (-1, 1)]), x, y, 0, a)
    for r0, r1, n, cs in ((252, 300, 36, ['#a7b6c8', '#b6c3d2']), (303, 372, 36, ['#7f90a8', '#8c9cb2']), (375, 440, 54, ['#a7b6c8', '#b6c3d2']), (443, RC-46, 54, ['#5b6b82', '#66778e'])):
        for k in range(n): g = sector(C, C, r0, r1-2, k*TAU/n+1.2/r0, (k+1)*TAU/n-1.2/r0, 8); B(cer).add(prism(g, -8, .4, 1.4), jit(cs[k % 2], .035))
    fuera = sbox(-20, -20, W+20, W+20).difference(circle(C, C, RC+46, 140)); cols = [('#2f4e58', '#3a5c66', '#466a74'), ('#2f4a56', '#3a5864', '#466874'), ('#4a4468', '#574f78', '#645c88'), ('#3f4d62', '#4b5a70', '#59697f'), ('#54465e', '#62526e', '#70607c'), ('#5a3f62', '#684c70', '#745a7e')]; M.BAR = []
    for k in range(6):
        g = sector(C, C, RC+40, 1800, k*TAU/6, (k+1)*TAU/6, 30).intersection(fuera); vias = unary_union([LineString([pol(a, RC), pol(a, 1800)]).buffer(62) for a in (k*TAU/6, (k+1)*TAU/6)]); g = g.difference(vias); M.BAR.append(g); h = 46; x0, y0, x1, y1 = g.bounds; shapely.prepare(g)
        if k in (1, 4): continue
        for a in range(int((x1-x0)/(h*math.sqrt(3)))+3):
            for b in range(int((y1-y0)/(h*1.5))+3):
                x, y = x0+(a+.5*(b % 2))*h*math.sqrt(3), y0+b*h*1.5; H = Polygon([pol(q*TAU/6+TAU/12, h-1.6, x, y) for q in range(6)])
                if g.intersects(H): [B(FP()).add(prism(Polygon(q.exterior), -8, 0, 1.8), jit(RNG.choice(cols[k]), .04)) for q in polys(H if g.contains(H) else H.intersection(g)) if q.area > 60]
    for a in PTF:   # avenidas en radio, con flechas de luz
        L = LineString([pol(a, RC+64), pol(a, 1800)]).buffer(60, cap_style=2).intersection(sbox(-20, -20, W+20, W+20)); [B(mat('asfalto', .22, metal=.2, noise=.1, nscale=3, coat=.55, ao=.4)).add(prism(Polygon(p.exterior), -8, -.6, 1), '#26303f') for p in polys(L)]
        for r in range(int(RC)+100, 1500, 110):
            x, y = pol(a, r)
            if -20 < x < W+20 and -20 < y < W+20: [slab(Polygon([rot2(x, y, a, u, v) for u, v in ((-12, s*30-13), (2, s*30-13), (16, s*30), (2, s*30+13), (-12, s*30+13), (2, s*30))]), -.6, .6, '#4adcf0', glow(1.5), .1) for s in (-1, 1)]; slab(Polygon([rot2(x, y, a, u, v) for u, v in ((-20, -2), (20, -2), (20, 2), (-20, 2))]), -.6, .6, '#ffd24a', glow(1.8), .1)
        for s in (-1, 1): q = [rot2(C, C, a, u, s*60) for u in (RC+66, 1800)]; g = LineString(q).buffer(2).intersection(SB); slab(g, -4, 1, '#ff4ab8', glow(2.6), .1)
def fu_jardin(k):   # barrio de cúpulas: hierba luminosa y senderos
    g = M.BAR[k].intersection(SB); slab(g, -8, -1, '#16302f', soil(), .6); [curb(p, 9, -6, 8, ['#b6c3d2', '#a7b6c8'], L=54, m=FP()) for p in polys(g)]; cs = [pol(SEC[k]+q, r) for q, r in ((-.2, 900), (.22, 860), (0, 1180 if k % 3 else 720))]; cs = [c for c in cs if g.buffer(-130).contains(Point(c))]; [A.fu_cupula(x, y, 116-i*12, i) for i, (x, y) in enumerate(cs)]
    R = g.buffer(-8).difference(unary_union([circle(x, y, 132) for x, y in cs])); briznas(R, .045, ('#1f6a6c', '#3aa890', '#7ae8c0'), (6, 14), 2.6); X, Y = pts_in(R, 900); q = fnoise(X, Y, .014, 151, 2) > .05; matas(X[q], Y[q], 10, ['#2a5a8a', '#5a3a9a'], ['#ff9ae8', '#c8a8ff', '#a8fff0'], 7, 5)
    for x, y in dispersa(R.buffer(-16), 40, 52, 152+k): pal([(x, y, 0), (x+3, y+2, 18)], 1.4, '#3aa890', leaf(), .8); B(glow(2.6), True).add(tr(ball(4.6, 12), x+3, y+2, 20), RNG.choice(['#ff7ad8', '#7affea', '#ffe07a']))
def fu_barrios():
    # 0 (sureste): pista de aterrizaje con nave · 1 (sur): jardín · 2 (suroeste): reactor · 3 (noroeste): servidores · 4 (norte): jardín · 5 (noreste): plaza de neón
    x, y = 1850, 1560; [ringstones(x, y, r0, r1, n, -4, 7, c, m=FP(), gap=3) for r0, r1, n, c in ((150, 210, 24, ['#5c6a7c', '#667588']), (90, 146, 18, ['#8a98ac', '#98a6ba']), (0.1, 88, 12, ['#5c6a7c', '#667588']))]; [slab(sector(x, y, 212, 220, a, a+.36, 10), -2, 4, '#ffc83a', glow(2.4), .3) for a in np.linspace(0, TAU, 9)[:-1]]
    def nave():
        G = ball(1, 32); E = lambda X, Y, Z, a, b, c, col, m=None: B(m or gloss(), True).add(tr((G[0]*np.array([a, b, c]), G[1]), X, Y, Z), col); [B(gloss()).add(prism(Polygon([(-20, s*24), (34, s*30), (-50, s*128), (-92, s*132), (-84, s*30)]) , 34, 44, 3), '#c8d2de') for s in (-1, 1)]; [slab(Polygon([(-70, s*116), (-46, s*116), (-56, s*128), (-88, s*131)]), 43, 46, '#ff5a3a', gloss(), .4) for s in (-1, 1)]
        E(0, 0, 44, 128, 34, 24, '#eef3f8'); E(44, 0, 58, 40, 17, 15, '#1c3a58', glass('#5ac8ff', .03)); [(pal([(-120, s*20, 44), (-60, s*22, 46)], 15, '#5c6a7c', metal(), 18, 18), ci(-122, s*20, 1, 1, '#fff')) for s in (-1, 1)]; [B(glow(4), True).add(tr(tr(cyl(11, 4, 22, .5), tilt=('Y', math.pi/2)), -128, s*20, 44), '#6af0ff') for s in (-1, 1)]; [slab(rrect(-70, s*7-2, 20, s*7+2, 1), 66, 69, '#2f7fd8', gloss(), .3) for s in (-1, 1)]; B(gloss()).add(prism(Polygon([(-112, -3), (-60, -3), (-60, 3), (-112, 3)]), 60, 96, 2), '#2f7fd8')
    grupo(nave, x, y, 4, -2.5); solcaja(x, y, 230, 80, -2.5); solcaja(*rot2(x, y, -2.5, -50, 0), 60, 230, -2.5)
    x, y = 370, 1700; [ringstones(x, y, r0, r1, n, 0, h, c, m=FP(), gap=3) for r0, r1, n, h, c in ((130, 176, 24, 5, ['#7a889c', '#8a98ac']), (92, 128, 16, 14, ['#5c6a7c', '#667588']), (60, 88, 12, 26, ['#7a889c', '#8a98ac']))]; B(glow(3), True).add(tr(lathe([(30, 0), (42, 24), (32, 50), (12, 68), (.4, 72)], 36), x, y, 16), '#ff8a3a'); [B(metal(), True).add(tr(tr(torus(54, 4, 50, 8), tilt=('XY'[k], .5)), x, y, 50), '#c8d2e0') for k in (0, 1)]; sol(x, y, 128); luz(x, y, 280, '255,160,80', .3); DATA['nucleo'] = [x, y]
    [cj(*pol(a, 230, x, y), 60, 60, 44, '#4a4468', FP(), 0, 6, a) for a in (.2, 1.9, 3.4, 5.1)]; [(ci(*pol(a, 230, x, y), 20, 8, '#ffb06a', glow(2.4), 44), sol(*pol(a, 230, x, y), 36), A.linea([pol(a, 178, x, y), pol(a, 200, x, y)], 8, '#ff9a4a', 3, 2)) for a in (.2, 1.9, 3.4, 5.1)]
    for i in range(5):
        for j in range(3):
            x, y = 106+i*100, 150+j*170
            if math.hypot(x-C, y-C) < RC+120 or i+j > 5 or i > 3: continue
            cj(x, y, 56, 112, 64, '#26323f', FP(), 0, 4); [cj(x-18+RNG.randint(0, 9)*4, y-46+k*7.4, 4, 5, 1.4, RNG.choice(['#28e0f0', '#58ff9a', '#ff5ac8', '#ffd24a']), glow(4), 64, .3) for k in range(13) for _ in range(2)]; [cj(x, y-49.7+k*7.4, 46, 2, 1.6, '#5c6a7c', FP(), 64, .4) for k in range(14)]; wall(x-28, y-56, 56, 112); luz(x, y, 80, '90,230,255', .2)
    for x, y, c, t in ((1810, 190, '#ff5ac8', 'FIDEOS'), (2030, 190, '#28e0f0', 'ARCADE'), (2060, 420, '#ffd24a', 'CAFE')):   # puestos de neón
        cj(x, y, 150, 84, 60, '#2a2440', FP(), 0, 6); cj(x, y, 130, 64, 4, '#3a3258', FP(), 60, 2); [slab(rrect(x-75+q, y-42+q, x+75-q, y+42-q, 6).difference(rrect(x-72+q, y-39+q, x+72-q, y+39-q, 6)), 60, 63+q*.1, c, glow(3.4), .3) for q in (0,)]; words(t, x, y+2, 32, 64.4, 2, c, NEG, emit=2.6); wall(x-75, y-42, 150, 84); [(ci(x+q*36, y+64, 11, 18, '#c8d4e2', FP(), 0), sol(x+q*36, y+64, 11)) for q in (-1, 0, 1)]; luz(x, y+50, 130, '255,120,220', .2)
    slab(circle(1810, 440, 88, 60), -2, 3, '#1a2030', gloss(), 1); [slab(circle(1810, 440, r+2, 60).difference(circle(1810, 440, r-2, 60)), 2, 4, c, glow(3), .2) for r, c in ((82, '#ff5ac8'), (58, '#28e0f0'), (34, '#ffd24a'))]
    for x, y, a in ((150, 820, 0), (150, 940, 0), (330, 820, 0), (330, 940, 0), (2050, 1240, 0), (2050, 1340, 0)):   # cápsulas de descanso
        def cap(): cj(0, 0, 112, 54, 20, '#d8e2ee', FP(), 0, 10); cj(0, 0, 88, 36, 5, '#3a5a8a', cloth(), 19, 4); cj(34, 0, 20, 30, 6, '#e8f0f8', cloth(), 23, 4); G = ball(1, 26, True); B(glass('#a8ecff', .01), True).add(tr((G[0]*np.array([50, 23, 26]), G[1]), 0, 0, 20), '#a8ecff'); cj(-51, 0, 3, 36, 2, '#28e0f0', glow(4), 20, .4)
        grupo(cap, x, y, 0, a); solcaja(x, y, 112, 54)
    for x, y, c, h in ((1960, 720, '#ff8ad8', 46), (1800, 860, '#8affe8', 40), (2090, 900, '#ffd27a', 38), (1930, 960, '#ff8ad8', 34), (440, 2090, '#8affe8', 40), (180, 1360, '#ffb06a', 42), (330, 1250, '#c89aff', 38), (230, 2060, '#ff8ad8', 40), (1850, 2080, '#8affe8', 40), (2080, 2060, '#ffd27a', 44)):   # árboles de luz: tronco de metal y corona de láminas
        ci(x, y, 26, 8, '#8a98ac', FP(), 0); pal([(x, y, 6), (x, y, 60)], 6, '#c8d4e2', metal(), 4); sol(x, y, 22); luz(x, y, 110, '200,200,255', .12)
        for ring, (n, q, z) in enumerate(((9, h*1.3, 52), (7, h*.9, 62), (5, h*.5, 70))): [slab(Polygon([rot2(x, y, k*TAU/n+ring*.4, u, v) for u, v in ((q*.2, 0), (q*.6, -q*.2), (q, 0), (q*.6, q*.2))]), z, z+2, mix(c, '#ffffff', .12*ring), glow(.9+.3*ring), .3) for k in range(n)]
    for x, y in ((1700, 560), (2080, 620), (1700, 330), (560, 620), (90, 700), (100, 1480), (1800, 1960)): cj(x, y, 60, 60, 20, '#8a98ac', FP(), 0, 7); bush(x, y, 26, 18, cols=('#1f5d5b', '#2f8a7a', '#58c8a0', '#a8f4d0'), leafs=5, flowers=(['#ff7ad0', '#ffd24a'], .04)); solcaja(x, y, 60, 60)
    for a, r in [(SEC[k], 640) for k in range(6)]+[(PTF[k]+.13, 470) for k in range(6)]: x, y = pol(a, r); A.fu_torre(x, y, *(('#28e0f0', '90,230,255') if r > 600 else ('#ff5ac8', '255,110,210')))
    A.fu_coche(*pol(0, 960), 0, '#dfe6ee', '#2f7fd8'); A.fu_coche(*pol(math.pi, 900), math.pi, '#ff7a2a'); x, y = pol(TAU/6, 960); A.fu_coche(x, y, TAU/6, '#2f56e0'); x, y = pol(4*TAU/6, 900); A.fu_coche(x, y, 4*TAU/6+math.pi, '#e8c83a')
    for a in np.linspace(0, TAU, 13)[:-1]+TAU/24: x, y = pol(a, 338); grupo(lambda: (cj(0, 0, 26, 60, 18, '#c8d4e2', FP(), 0, 7), cj(0, 0, 20, 52, 3, '#3a5a8a', cloth(), 18, 2)), x, y, 0, a); solcaja(x, y, 26, 60, a)
# ================================================================ 5 · oeste: el ferrocarril cruza por el norte, calle mayor al este, barranco con puentes al oeste y la mina
BAR = suave(LineString([(-60, 760), (240, 800), (470, 960), (560, 1200), (470, 1450), (560, 1700), (760, 1900), (800, 2260)])); VIA = 330; CALLE = 1660
def oe_plano(): L = irreg(BAR.buffer(74), -18, 20, 5, 60).intersection(sbox(-60, -60, W+60, W+60)); M.BR = L; shapely.prepare(L); hoyo(L); M.hondo = 84
def ohf(X, Y): return 7*fnoise(X, Y, .005, 64, 3)*A.llano(X, Y)*sm((np.abs(Y-VIA)-70)/90)*sm((np.abs(X-CALLE)-60)/60)
def oe_barranco():   # barranco seco: paredes a franjas, arroyo de polvo al fondo y tres puentes de tablas
    L = M.BR
    for k, c in enumerate(('#c8804e', '#b06a3e', '#d09a64', '#9a5834', '#b87848')): g = L.buffer(2-k*8); [B(stone()).add(prism(Polygon(p.exterior, [q for q in [list(irreg(p.buffer(-9), -3, 3, 40+k, 40, 5).exterior.coords)]]) if False else p.difference(irreg(g.buffer(-10), -3, 4, 40+k, 40, 5)), -60, -6-k*11, 2), c) for p in polys(g) if p.area > 100] if False else slab(g.difference(irreg(g.buffer(-10), -3, 4, 40+k, 40, 5)), -62, -5-k*11, c, stone(), 2)
    slab(L.buffer(-30), -80, -58, '#a06a42', soil(), 1); [B(stone()).add(tr(rock(RNG.uniform(5, 13), .6), x, y, -57), pick(['#a86a40', '#c08a5a'])) for x, y in dispersa(L.buffer(-34), 60, 24, 41)]
    pts = [(BAR.interpolate(d), BAR.interpolate(d+4)) for d in (560, 940, 1420)]; M.PT = []
    for p, q in pts:
        a = math.atan2(q.y-p.y, q.x-p.x)+math.pi/2; n = 17
        for k in range(n): u = (k-(n-1)/2)*13.4; x, y = rot2(p.x, p.y, a, u, 0); cj(x, y, 12, 88+RNG.uniform(-5, 5), 6, pick(['#a07a4c', '#8a6640', '#b48c5c']), z=-1+RNG.uniform(-.6, .6), b=1.2, r=a)
        for s in (-1, 1): pal([(*rot2(p.x, p.y, a, -116, s*42), 8), (*rot2(p.x, p.y, a, 116, s*42), 8)], 4, '#6d4b2c'); [pal([(*rot2(p.x, p.y, a, u, s*42), -40), (*rot2(p.x, p.y, a, u, s*42), 26)], 4.4, '#5c3c22') for u in (-108, -36, 36, 108)]; pal([(*rot2(p.x, p.y, a, -110, s*42), 26), (*rot2(p.x, p.y, a, 110, s*42), 26)], 2, '#c8a878', cloth())
        M.PT.append(Polygon([rot2(p.x, p.y, a, u, v) for u, v in ((-130, -50), (130, -50), (130, 50), (-130, 50))]))
    PT = unary_union(M.PT); L_ = BAR.length
    for d in np.arange(0, L_, 30): p = BAR.interpolate(d); PT.buffer(26).contains(p) or DATA['agua'].append([round(p.x), round(p.y), 58])
def oe_tren():   # vía, locomotora de vapor, ténder y tres vagones; estación con andén y depósito de agua
    ter = sbox(-20, VIA-42, W+20, VIA+42); slab(irreg(ter, -5, 6, 8, 40, 4), -3, 2.4, '#9a8468', stone(), 2); X, Y = pts_in(ter, 1700); [B(stone()).add(tr(rock(RNG.uniform(3, 6), .6), x, y, 2), pick(['#8a7a66', '#a89478', '#766856'])) for x, y in zip(X[:1700], Y[:1700])]
    for k in range(int(W/26)+1): cj(k*26, VIA, 12, 92, 6, pick(['#6a4a30', '#5c3e28', '#7a583a']), z=1, b=1.2, r=RNG.uniform(-.03, .03))
    for s in (-1, 1): cj(C, VIA+s*28, W+60, 5, 9, '#8a8e94', metal(), 4, 1)
    def ruedas(L): [B(metal(), True).add(tr(tr(cyl(15, 5, 26, 1), tilt=('X', math.pi/2)), x, s*30+2, 16), '#3a3430') for x in L for s in (-1, 1)]
    def loco():
        ruedas((-60, -24, 12, 60)); cj(0, 0, 190, 52, 10, '#2a2624', metal(), 20); pal([(-18, 0, 48), (92, 0, 48)], 23, '#2c3a34', metal(), 23, 30); pal([(90, 0, 48), (97, 0, 48)], 24, '#c99638', gold(), 24, 30); [B(gold(), True).add(tr(tr(torus(23.6, 1.7, 36, 8), tilt=('Y', math.pi/2)), x, 0, 48), '#d8a848') for x in (8, 40, 70)]
        ci(74, 0, 9, 34, '#1c1a1a', metal(), 62); B(metal(), True).add(tr(lathe([(9, 0), (20, 16), (20, 21), (13, 21), (10, 12)], 28), 74, 0, 92), '#2a2624'); ci(42, 0, 11, 14, '#c99638', gold(), 66, 24, 5); ci(12, 0, 9, 12, '#c99638', gold(), 66, 24, 4); cj(-52, 0, 60, 66, 66, '#a8322a', gloss(), 28, 3); cj(-52, 0, 74, 80, 6, '#7a221c', gloss(), 94, 3); cj(-52, 0, 40, 46, 3, '#8f2a22', gloss(), 100, 1)
        slab(Polygon([(96, -28), (134, 0), (96, 28)]), 4, 16, '#b8322a', metal(), 2); [pal([(98, s*q*9, 20), (130-q*5, s*q*1.5, 6)], 1.8, '#d8a848', gold()) for s in (-1, 1) for q in range(3)]; ci(98, 0, 9, 8, '#ffe6a8', glow(3), 70, 20)
    def tender(): ruedas((-34, 34)); cj(0, 0, 112, 60, 38, '#7a221c', gloss(), 20, 3); cj(0, 0, 100, 48, 3, '#1c1816', soil(), 58, 1); [B(stone()).add(tr(rock(RNG.uniform(6, 11), .7), RNG.uniform(-42, 42), RNG.uniform(-18, 18), 60), '#1c1a1c') for _ in range(44)]
    def vagon(c, c2): ruedas((-66, 66)); cj(0, 0, 196, 68, 62, c, gloss(), 20, 3); cj(0, 0, 208, 78, 7, c2, gloss(), 82, 4); cj(0, 0, 200, 34, 9, mix(c2, '#ffffff', .12), gloss(), 88, 4); [cj(-78+q*26, 0, 10, 20, 7, '#ffcf7a', glow(.8), 96, 1) for q in range(7)]; [cj(s*104, 0, 12, 50, 4, '#8a6038', z=26) for s in (-1, 1)]
    def plano(): ruedas((-66, 66)); cj(0, 0, 196, 68, 12, '#8a6038', z=20); [pal([(-84, -20+q*13, 40+j*12), (84, -20+q*13+j*6, 40+j*12)], 6.6, pick(['#a07044', '#8a5c34']), n=10) for j in range(2) for q in range(4-j)]
    for fn, x, L in ((loco, 1020, 250), (tender, 836, 120), (lambda: vagon('#3f6a5a', '#33564a'), 664, 210), (lambda: vagon('#b87a3a', '#8f5a28'), 440, 210), (plano, 216, 210)): grupo(fn, x, VIA, 2); wall(x-L/2+(10 if fn is loco else 0), VIA-38, L, 76)
    cj(1500, 210, 420, 110, 12, '#a87c4a', z=0); [cj(1300+q*14.2, 210, 13, 108, 4, pick(['#b08852', '#9a7444', '#c09860']), z=12, b=1) for q in range(29)]; casa(1500, 140, 300, 96, 0, tejado=('#6a7a5a', '#5c6c4e', '#788a66', '#526044'), muro='#e4cfa0', ridge='#3a4a34'); cj(1500, 226, 300, 14, 8, '#6a2a1c', z=70); words('ESTACION', 1500, 227, 13, 78.6, .8, '#f4e0b0', NEG)
    [(pal([(1330+q*85, 252, 12), (1330+q*85, 252, 70)], 4, '#e8d8b8'), sol(1330+q*85, 252, 8)) for q in range(5)]; [(cj(x, 236, 40, 30, 22, '#8a5a34', z=16, b=3, r=.2), sol(x, 236, 20)) for x in (1380, 1640)]
    x, y = 1180, 180; [pal([(x+a*36, y+b*36, 0), (x+a*28, y+b*28, 76)], 5, '#6d4b2c') for a in (-1, 1) for b in (-1, 1)]; B(wood(), True).add(tr(lathe([(52, 76), (55, 80), (55, 132), (52, 136)], 26), x, y), '#9a6a3e'); [B(metal(), True).add(tr(torus(55.6, 1.8, 40, 6), x, y, z), '#4a4038') for z in (90, 122)]; B(wood(), True).add(tr(lathe([(60, 134), (30, 156), (1, 170)], 18), x, y), '#7a4a2a'); pal([(x, y+50, 96), (x, y+104, 86)], 7, '#4a4038', metal()); sol(x, y, 50)
def oe_pueblo():
    T = [('#7a5a40', '#8a6a4c', '#6a4c36', '#96765a'), ('#8a4a34', '#9a5840', '#7a3e2a', '#a8664a'), ('#6a6258', '#7a7266', '#5c544a', '#888074')]
    for i, (s, y, d, t, c) in enumerate(((1, 640, 200, 'SALOON', '#b8433a'), (1, 880, 150, 'BANCO', '#8a8f6a'), (1, 1420, 180, 'HOTEL', '#5a86a0'), (1, 1660, 160, 'SHERIFF', '#a8743f'), (1, 1880, 150, 'ESTABLO', '#8f5a34'), (-1, 660, 160, 'CORREOS', '#6a8a5a'), (-1, 860, 150, 'DOCTOR', '#d8c8a0'), (-1, 1100, 180, 'TEATRO', '#8a4a78'), (-1, 1340, 160, 'TIENDA', '#c8903a'), (-1, 1570, 170, 'HERRERO', '#6a5a50'), (-1, 1820, 190, 'BARBERO', '#c86a5a'))): A.oe_casa(CALLE-s*280, y, 170, d, s, t, c, T[i % 3])
    for x, y in ((1560, 980), (1770, 1220), (1550, 1760)): cj(x, y, 90, 30, 20, '#7a5534', z=gz(x, y), b=3); cj(x, y, 80, 20, 2, '#5aa0b0', gloss(), gz(x, y)+18.6, .3); solcaja(x, y, 90, 30)
    pozo(1660, 1120); [barril(x, y) for x, y in ((1550, 700), (1770, 760), (1552, 1500), (1768, 1660), (1210, 270))]; [caja(x, y, 32, RNG.uniform(0, 1)) for x, y in ((1548, 1340), (1772, 1480), (1250, 262), (1770, 960))]
    def dili(): cj(0, 0, 84, 52, 44, '#a8322a', gloss(), 20, 6); cj(0, 0, 92, 58, 5, '#7a221c', gloss(), 64, 2); [cj(-18+q*30, 0, 24, 34, 16, pick(['#8a5a34', '#5c3a22', '#a8763f']), cloth(), 69, 3, RNG.uniform(-.2, .2)) for q in range(2)]; cj(54, 0, 22, 46, 30, '#7a4a28', z=20); [B(wood(), True).add(tr(tr(torus(r, 3, 26, 6), tilt=('X', math.pi/2)), x, s*34, r), '#d8a24a') for x, r in ((-28, 24), (40, 18)) for s in (-1, 1)]; pal([(60, 0, 16), (130, 0, 12)], 3, '#7a4a28')
    grupo(dili, 1660, 1980, 0, -1.4); solcaja(1660, 1980, 110, 62, -1.4)
def oe_mina():   # la mina, al pie del cerro del suroeste, con vía estrecha y vagonetas; corral y cementerio
    Q = irreg(Polygon([(-80, 1600), (110, 1580), (260, 1700), (300, 1900), (420, 2060), (430, 2300), (-80, 2300)]), -16, 20, 9); [B(stone()).add(tr(rock(RNG.uniform(46, 76), .85, .3), x, y, gz(x, y)+16+.12*max(0, 260-x), rot=RNG.uniform(0, 6)), pick(['#b87048', '#a05c38', '#c8845a', '#8f5232'], .06)) for x, y in dispersa(Q, 70, 46, 4)]; solmasa(Q, 24); M.CERRO = Q.buffer(-8)
    x, y, a = 292, 1728, -.5
    def boca(): cj(-14, 0, 40, 76, 56, '#120c0a', soil(), 0, 2); [cj(10, s*40, 16, 14, 70, '#6d4b2c') for s in (-1, 1)]; cj(10, 0, 20, 108, 14, '#7a5534', z=66, b=2); words('MINA', 10, 0, 20, 80.6, .8, '#f0d8a0', NEG, rot=math.pi/2)
    grupo(boca, x, y, gz(x, y), a); LV = suave(LineString([(312, 1716), (380, 1650), (400, 1560), (330, 1460), (330, 1330)])); n = int(LV.length/17)
    for k in range(n): p, q = LV.interpolate(k*17), LV.interpolate(k*17+2); cj(p.x, p.y, 8, 46, 4, '#6a4a30', b=1, r=math.atan2(q.y-p.y, q.x-p.x))
    for s in (-1, 1): g = LV.parallel_offset(14, 'left' if s > 0 else 'right'); pal([(a_, b_, gz(a_, b_)+6) for a_, b_ in g.coords], 2, '#8a8e94', metal())
    for d, c in ((60, 'oro'), (330, 'piedra')):
        p, q = LV.interpolate(d), LV.interpolate(d+3); a = math.atan2(q.y-p.y, q.x-p.x)
        def vag(): cj(0, 0, 60, 42, 30, '#5c544c', metal(), 8, 4); cj(0, 0, 50, 32, 2, '#2a2420', soil(), 37, .4); [B(gloss() if c == 'oro' else stone()).add(tr(rock(RNG.uniform(6, 10), .8), RNG.uniform(-18, 18), RNG.uniform(-9, 9), 40), '#f0b83a' if c == 'oro' else '#9a6a4a') for _ in range(16)]; [B(metal(), True).add(tr(tr(cyl(9, 4, 18, 1), tilt=('X', math.pi/2)), u, v*20+2, 9), '#3a3430') for u in (-18, 18) for v in (-1, 1)]
        grupo(vag, p.x, p.y, gz(p.x, p.y)+2, a); solcaja(p.x, p.y, 60, 42, a)
    valla([(700, 560), (1010, 560), (1010, 770), (700, 770), (700, 560)], (1010, 665, 44)); A.heno(760, 610, 56, 44, gz(760, 610), 22); solcaja(760, 610, 56, 44); cj(860, 740, 96, 26, 18, '#7a5534', b=3); cj(860, 740, 86, 17, 2, '#5aa0b0', gloss(), gz(860, 740)+16.6, .3); solcaja(860, 740, 96, 26)
    X0, Y0 = 1010, 1800   # iglesia y cementerio
    casa(X0, Y0, 200, 116, 0, tejado=('#6a6258', '#7a7266', '#5c544a', '#888074'), muro='#f0e8d8', ridge='#4a4238'); tower(X0+116, Y0, 34, 96, ('#6a6258', '#7a7266', '#5c544a', '#888074'), 66, st=('#f0e8d8', '#e4dac6', '#f8f2e6', '#d8ccb4')); sol(X0+116, Y0, 38)
    valla([(900, 1910), (1190, 1910), (1190, 2110), (900, 2110), (900, 1910)], (1045, 1910, 44))
    for i in range(8): x, y = 946+(i % 4)*66, 1972+(i//4)*78; (cj(x, y, 6, 6, 34, '#8a6a4c'), inclina(lambda: (cj(0, 0, 5, 34, 5, '#a88a64', z=0), cj(0, -5, 22, 5, 5, '#a88a64', z=1)), x, y, gz(x, y)+16, .7), slab(irreg(rrect(x-13, y+8, x+13, y+46, 9), -2, 3, i, 12, 3), gz(x, y)-2, gz(x, y)+5, '#9a6440', soil(), 3)); sol(x, y, 9)
def oe_campo():
    cal = unary_union([sbox(CALLE-105, 440, CALLE+105, W+20), sbox(1180, 1040, CALLE, 1210), LineString([(1660, 440), (1340, 400), (900, 430), (300, 440), (-30, 420)]).buffer(44), suave(LineString([(1330, 1130), (1500, 1120), (1660, 1120)])).buffer(60), suave(LineString([(C, 860), (1120, 640), (1160, 440)])).buffer(48), suave(LineString([(870, 1130), (720, 1180), (560, 1190), (400, 1240), (330, 1330)])).buffer(38), suave(LineString([(1020, 1330), (1000, 1560), (1040, 1700), (1240, 1840), (1560, 1860)])).buffer(42), suave(LineString([(1000, 1560), (760, 1680), (560, 1700), (430, 1640)])).buffer(34), suave(LineString([(330, 1330), (200, 1100), (180, 900), (210, 780), (260, 560), (300, 440)])).buffer(34)]); shapely.prepare(cal)
    def cf(X, Y, Z):
        n = (.5+.5*fnoise(X, Y, .005, 172, 3))[..., None]; k = sm(.5+1.2*fnoise(X, Y, .03, 173, 3))[..., None]; c = lin('#b06c42')*(1-n)+lin('#cc9058')*n; c = c*(1-k*.3)+lin('#96583a')*k*.3; P_ = shapely.points(X, Y); m = fnoise(X, Y, .02, 175, 3)
        t = sm((34-shapely.distance(cal, P_)+m*24)/26)[..., None]; r = sm(.5+1.5*fnoise(X*1.6, Y*.5, .02, 174, 3))[..., None]; b = lin('#c89a6c')*(1-r)+lin('#d8b488')*r; return c*(1-t)+b*t
    suelo(cf, 6); R = SB.difference(unary_union([cal.buffer(8), M.BR.buffer(14), M.CERRO, sbox(0, VIA-56, W, VIA+56), circle(C, C, 250)]+[sbox(x-4, y-4, x+w+4, y+h+4) for x, y, w, h in DATA['wall']]))
    X, Y = pts_in(R, 2600); k = fnoise(X, Y, .009, 58, 2) > .12; briznas(unary_union([Point(a, b).buffer(11, 5) for a, b in zip(X[k], Y[k])]), .05, ('#9a7a3a', '#d0a858', '#dcbc70'), (9, 20), 2.3); X, Y = pts_in(R, 900); matas(X, Y, 10, ['#6a7a4a', '#8a8a54'], ['#e8c060', '#d87a4a'], 8, 3)
    zona = R.buffer(-40).intersection(sbox(40, 40, W-40, W-40)); [A.oe_cactus(x, y, RNG.uniform(50, 78)) for x, y in dispersa(zona, 20, 150, 32) if libre_(x, y, 40)]; rocas([(x, y, RNG.uniform(9, 26)) for x, y in dispersa(zona, 34, 90, 33) if libre_(x, y, 30)], ['#b87048', '#a05c38', '#c8845a'])
# ================================================================ 6 · egipto: el Nilo al oeste con su embarcadero, avenida de esfinges, templo de columnas al este y la pirámide a medio construir
NIL = suave(LineString([(300, -80), (250, 300), (330, 640), (270, 1000), (310, 1400), (240, 1760), (320, 2280)])); AR = A.AR
def eg_nilo():
    F = Polygon(list(NIL.coords)+[(-100, 2300), (-100, -100)]); L = irreg(F, -8, 8, 3, 46, 6).intersection(sbox(-60, -60, W+60, W+60)); M.NI = L; mu = sbox(120, 1046, 420, 1154); lago(L, water('nilo', '#0f4a5c', '#4aa39a', '#e4fbf0', scale=1.9), 'rio', orilla=['#d8bc88', '#c8a870', '#e8d0a0'], prof=46, puentes=mu.buffer(4))
    for k in range(21): cj(130+k*14, C, 13.2, 104, 6, pick(['#b08c5c', '#9c7a4c', '#c49e6c']), z=0, b=1.2)
    for x in range(140, 420, 66):
        for s in (-1, 1): ci(x, C+s*54, 6, 46, '#7a5a38', z=-16); sol(x, C+s*54, 9)
    [DATA['agua'].append([112, y, 14]) for y in range(1050, 1160, 18)]; [DATA['agua'].append([x, C+s*68, 12]) for x in range(130, 280, 18) for s in (-1, 1)]
    for x, y, r, c in ((130, 860, 1.45, '#f4ead2'), (120, 1420, 1.75, '#e8b060')):   # falucas: casco estrecho y vela latina
        def fal():
            hu = Polygon([(-112, 0), (-80, -20), (-20, -28), (50, -24), (120, 0), (50, 24), (-20, 28), (-80, 20)]).buffer(6); slab(hu, 0, 16, '#8a5c34', wood(), 4); slab(hu.buffer(-7), 14, 17, '#c09058', wood(), .5); [cj(q*34, 0, 9, 42, 5, '#a87444', z=16) for q in range(-2, 3)]; pal([(20, 0, 10), (14, 0, 120)], 4, '#6d4b2c'); pal([(96, -40, 60), (-70, 60, 130)], 3, '#7a5534')
            V = [(96-166*u, -40+100*u+ (16*math.sin(u*3.1)+40*u)*v, 60+70*u-44*v) for u in np.linspace(0, 1, 13) for v in np.linspace(0, 1, 5)]; B(cloth(), True).add((np.array(V), [[i*5+j, i*5+j+1, i*5+j+6, i*5+j+5] for i in range(12) for j in range(4)]), c)
        grupo(fal, x, y, -4, r)
    juncos(L.buffer(10).difference(L.buffer(-26)).difference(mu.buffer(20)), 620); [slab(circle(x, y, r, 16).difference(Polygon([(x, y), (x+r*1.3, y-3), (x+r*1.3, y+5)])), -7, -5.4, pick(['#3f8a4a', '#58a050']), leaf(), .3) for x, y, r in [(a, b, RNG.uniform(7, 14)) for a, b in dispersa(L.buffer(-34).intersection(sbox(150, 0, 400, W)), 26, 40, 8)]]
def eg_avenida():
    for a, b in (((430, C), (862, C)), ((1338, C), (1540, C))): ashlar(sbox(a[0], C-70, b[0], C+70), 46, 50, 92, -5, 8, AR); [cj((a[0]+b[0])/2, C+s*78, b[0]-a[0], 12, 9, '#2f6f8a', gloss(), -1, 2) for s in (-1, 1)]
    for i in range(3): [A.eg_esfinge(500+i*140, C+s*128, -s*math.pi/2) for s in (-1, 1)]
    [A.eg_obelisco(1400, C+s*150) for s in (-1, 1)]
    for v0, v1, y in ((700, 862, 0), (1338, 1500, 0)): ashlar(sbox(C-56, v0, C+56, v1), 46, 50, 90, -5, 7, AR)
def eg_templo():   # pilonos, patio y sala de columnas sin techo, con el santuario al fondo
    x0, x1, y0, y1 = 1560, 2150, 760, 1440; ashlar(sbox(x0, y0, x1, y1), 52, 60, 110, -6, 8, ['#d8b880', '#c8a66c', '#e4c890'])
    for s in (-1, 1):
        y = C+s*210; cj(x0+20, y, 84, 270, 118, '#d8b27a', stone(), 0, 14); cj(x0+20, y, 62, 246, 9, '#c89a5c', stone(), 118, 3); cj(x0-23, y, 4, 220, 66, '#2f6f8a', gloss(), 34, 1); wall(x0-22, y-135, 84, 270); B(cloth(), True).add(tr(cbox(4, 26, 60, 1), x0-28, y-s*60, 60), '#c8482e'); pal([(x0-34, y-s*60, 0), (x0-34, y-s*60, 168)], 4, '#8a5c34'); ci(x0-34, y-s*60, 6, 7, '#e8b84a', gold(), 168)
        cj((x0+x1)/2+40, y0-10 if s < 0 else y1+10, x1-x0, 34, 76, '#cfa66c', stone(), 0, 4); wall(x0+40, (y0-27 if s < 0 else y1-7), x1-x0-10, 34)
    cj(x1+6, C, 34, y1-y0+48, 82, '#cfa66c', stone(), 0, 4); wall(x1-11, y0-20, 40, y1-y0+40)
    for i in range(4):
        for j in (-3, -2, -1, 1, 2, 3): A.eg_col(1690+i*100, C+j*88+(8 if j > 0 else -8), 96, ['#e0c08a', '#d8b27a'][(i+j) % 2])
    slab(rrect(2020, C-70, 2125, C+70, 6), 0, 14, '#c89a5c', stone(), 3); cj(2080, C, 56, 80, 26, '#2f6f8a', gloss(), 14, 4); B(gold(), True).add(tr(ball(24, 28), 2080, C, 60), '#ffd166'); B(gold(), True).add(tr(torus(34, 4, 40, 8), 2080, C, 58), '#d8a23a'); solcaja(2072, C, 105, 140); luz(2080, C, 150, '255,210,120', .15); [(brazier(1990, C+s*100, 15, 28), sol(1990, C+s*100, 15), luz(1990, C+s*100, 120, '255,150,70', .35), DATA['fuego'].append([1990, C+s*100, 9])) for s in (-1, 1)]
    [slab(LineString([(1660+q*24, C-8), (1672+q*24, C+8)]).buffer(2), 2.6, 3.6, '#2f6f8a', gloss(), .1) for q in range(14)]
def eg_piramide():   # hiladas escalonadas; faltan las de arriba, hay rampa de tierra, trineos y bloques por colocar
    x, y = 1560, 360; n = 7
    for k in range(n):
        h = 270-k*32; g = sbox(x-h, y-h, x+h, y+h); g = g if k < 5 else (sbox(x-h, y-h, x+h*.35, y+h) if k == 5 else sbox(x-h, y-h, x-h*.05, y+h*.3)); b = sbox(x-h+40, y-h+40, x+h-40, y+h-40) if k < 4 else None; ashlar(g.difference(b) if b else g, 32, 34, 58, k*19-4, 21, ['#dcb880', '#cba468', '#e6c896', '#bd9658'], b=2.4)
    for (u, v, w, d) in ((x-270, y-270, 540, 540),): wall(u, v, w, d)
    V = [(x+270+s*340, y+60+t*46, (1-s)*118*(1 if abs(t) < 1 else .96)-3) for s in np.linspace(0, 1, 9) for t in (-1, 1)]; B(soil(), True).add((np.array(V), [[i*2, i*2+2, i*2+3, i*2+1] for i in range(8)]), '#c09058'); [B(soil(), True).add((np.array([(x+270+s*340, y+60+t*46+t*q*44*(1-s), (1-s)*118*(1-q)-3) for s in np.linspace(0, 1, 9) for q in (0, 1)]), [[i*2, i*2+1, i*2+3, i*2+2] if t < 0 else [i*2, i*2+2, i*2+3, i*2+1] for i in range(8)]), '#b08048') for t in (-1, 1)]
    [cj(x+300+k*24, y+60, 8, 84, 4, '#8a6038', z=(1-(30+k*24)/340)*118-2, b=1) for k in range(12)]; solcaja(x+370, y+60, 200, 150); solcaja(x+500, y+60, 100, 100)
    for a, b, r in ((1230, 260, .1), (1220, 480, -.2), (1900, 640, .4), (1980, 560, .1)): z = gz(a, b); cj(a, b, 62, 44, 34, pick(['#dcb880', '#cba468']), stone(), z, 2.4, r); solcaja(a, b, 62, 44, r)
    for a, b, r in ((1990, 360, 0), (1300, 690, .5)): grupo(lambda: ([cj(0, s*18, 120, 8, 9, '#8a5c34') for s in (-1, 1)], [cj(q*34, 0, 8, 50, 5, '#a87444', z=8) for q in (-1, 0, 1)], cj(0, 0, 60, 42, 32, '#dcb880', stone(), 12, 2.4), [pal([(50, s*18, 8), (128, s*10, 3)], 2, '#d8c090', cloth()) for s in (-1, 1)]), a, b, gz(a, b), r); solcaja(a, b, 110, 48, r)
def eg_aldea():   # casas de adobe con terrados, toldos y palomar; huertos regados junto al río y el cementerio de mastabas
    for x, y, w, d, c in ((620, 1560, 170, 130, 0), (820, 1500, 140, 120, 1), (600, 1780, 150, 150, 2), (820, 1760, 180, 130, 0), (720, 1990, 170, 130, 1), (980, 1960, 150, 140, 2)):
        m = ['#cfa270', '#c09260', '#d8b080'][c]; cj(x, y, w, d, 48, m, soil(), gz(x, y)-2, 5); g = rrect(x-w/2, y-d/2, x+w/2, y+d/2, 7); slab(g.difference(g.buffer(-11)), 40, gz(x, y)+56, mix(m, '#ffffff', .12), soil(), 3); wall(x-w/2, y-d/2, w, d); cj(x+w*.2, y-d*.12, w*.34, d*.34, 18, mix(m, '#ffffff', .06), soil(), gz(x, y)+46, 4)
        [cj(x-w*.28, y-d*.3+q*13, w*.3, 12, 2, [['#c8482e', '#2f6f8a', '#c98a2a'][(x//10+y//10) % 3], '#f0e6cc'][q % 2], cloth(), gz(x, y)+62+math.sin(q)*1.2, .3) for q in range(int(d*.6/13))]; [pot(x+w*.18+q*16, y+d*.3, 7, clay='#b8623c', z=gz(x, y)+47) for q in range(3)]; cj(x, y+d/2+4, 30, 6, 32, '#5c3a20', z=gz(x, y))
    for i in range(4):   # huertos a cuadros con sus acequias
        for j in range(2): x, y = 440+j*150, 130+i*120; slab(rrect(x, y, x+130, y+98, 6), -3, 2.4, '#6e4c30', soil(), 2); X = [x+12+q*13 for q in range(9)]; [matas(np.full(9, a+0.), np.linspace(y+12, y+86, 9), 9, [['#4f8a3a', '#7ab050'], ['#8a9a40', '#d0b850'], ['#3f7a4a', '#6aa85a']][(i+j) % 3], [['#e86a4a', '#f0c84a'], ['#e8c860'], ['#c86ab0', '#f4f0e0']][(i+j) % 3], 8, 4) for a in X]
        cj(578, 130+i*120+49, 9, 120, 3, '#4aa3b0', gloss(), -1, .5)
    for x, y in ((1420, 1720), (1680, 1700), (1940, 1720), (1540, 1960), (1820, 1960)):   # mastabas
        for k in range(3): cj(x, y, 170-k*26, 104-k*22, 15, ['#d8b27a', '#cda468', '#e0c08c'][k], stone(), gz(x, y)-2+k*14, 4)
        cj(x-88, y, 10, 30, 34, '#2a1a12', soil(), gz(x, y)); slab(sbox(x-30, y-5, x+30, y+5), 30, gz(x, y)+44.6, '#2f6f8a', gloss(), .3); solcaja(x, y, 170, 104)
    for x, y in ((1300, 1560), (1448, 1846), (2090, 1560)): anfora(x, y, 1.1); sol(x, y, 14)
    eg_tumba()
TUMBA = (1150, 1838, 1392, 2054)
def eg_tumba():   # sepultura a medio excavar: brocal de sillares, escalera al sur y, dentro, la barca del sol sobre un cielo de estrellas pintado en el suelo
    r0, n0 = RNG.getstate(), NR.bit_generator.state; seed(2323); st, gl, go, wd, so, cl = stone(), gloss(), gold(), wood(), soil(), cloth(); x0, y0, x1, y1 = TUMBA; H = sbox(*TUMBA); cx, cy = (x0+x1)/2, (y0+y1)/2-22; Z = -M.hondo+7; hoyo(H)
    slab(H.buffer(3), Z-6, Z, '#1f4a72', gl, .3); FO = sbox(x0+17, y0+17, x1-17, y1-74)   # el cielo: azul de noche con estrellas de cinco puntas y una cenefa de lotos
    def astro(x, y, r, c='#ffd977', q=0): B(go).add(prism(Polygon([(x+math.cos(q+k*TAU/10)*r*(1 if k % 2 == 0 else .42), y+math.sin(q+k*TAU/10)*r*(1 if k % 2 == 0 else .42)) for k in range(10)]), Z, Z+1.6, .3), c)
    for r, c, z in ((FO.difference(FO.buffer(-5)), '#e0a83a', 2), (FO.buffer(-5).difference(FO.buffer(-14)), '#b8452f', 1.6), (FO.buffer(-14).difference(FO.buffer(-17)), '#f0e2bc', 2)): slab(r, Z, Z+z, c, gl, .3)
    for i in range(9):
        for j in range(6): x, y = x0+45+i*19+(j % 2)*9, y0+45+j*20; FO.buffer(-22).contains(Point(x, y)) and astro(x, y, 5.2, q=.3*(i+j))
    for q in range(3):   # muros: tres hiladas vistas desde arriba, cada una un poco más metida, y jeroglíficos pintados en la de arriba
        for hor, s in ((1, -1), (1, 1), (0, -1), (0, 1)):
            L = (x1-x0) if hor else (y1-y0); u = 0
            while u < L-4:
                w = min(RNG.uniform(27, 42), L-u); w = L-u if L-u-w < 14 else w; p = u+w/2; u += w
                if hor and s > 0 and abs(x0+p-cx) < 40: continue
                e = 9-q*4; X, Y = (x0+p, (y1 if s > 0 else y0)-s*e) if hor else ((x1 if s > 0 else x0)-s*e, y0+p); B(st).add(tr(cbox(w-1.3 if hor else 13, 13 if hor else w-1.3, 15, 2.2), X, Y, Z+q*15.4+RNG.uniform(-.5, .5)), jit(['#c89c62', '#d6ae74', '#e2c08c'][q], .06))
    for u in range(int((x1-x0)/36)+1):   # brocal de losas grandes alrededor del hueco
        for s in (-1, 1):
            x = x0-6+u*36; (s > 0 and abs(x-cx) < 52) or B(st).add(tr(cbox(34, 21, 9, 2.6), x, (y1+11 if s > 0 else y0-11), -1+RNG.uniform(-.7, .7), rot=RNG.gauss(0, .025)), jit('#e6c894', .06))
    for u in range(int((y1-y0)/36)+1):
        for s in (-1, 1): B(st).add(tr(cbox(21, 34, 9, 2.6), (x1+11 if s > 0 else x0-11), y0+14+u*36, -1+RNG.uniform(-.7, .7), rot=RNG.gauss(0, .025)), jit('#e6c894', .06))
    for k in range(6): B(st).add(tr(cbox(66, 13.4, 7.6*(k+1), 1.6), cx, y1-70+k*13.6, Z), jit(['#d8b27a', '#e6c894'][k % 2], .04))   # escalera
    for s in (-1, 1):   # dos chacales que guardan la bajada
        B(st).add(tr(cbox(22, 40, 14, 2.4), cx+s*56, y1+26, -1), '#c89c62'); B(gl, True).add(tube(cur([(cx+s*56, y1+40, 17), (cx+s*56, y1+26, 20), (cx+s*56, y1+15, 20), (cx+s*56, y1+8, 22)]), 6.4, 12), '#23262e'); B(gl, True).add(tube([(cx+s*56, y1+10, 24), (cx+s*56, y1+1, 23)], 4, 10, 1.8), '#23262e')
        for e in (-1, 1): B(gl, True).add(tube([(cx+s*56+e*3, y1+14, 26), (cx+s*56+e*4.6, y1+18, 32)], 2.2, 8, .6), '#2e323c'); B(go, True).add(tube([(cx+s*56-5, y1+20, 25), (cx+s*56+5, y1+20, 25)], 1.6, 8), '#ffd060')
    def barca():   # casco de papiro con las puntas alzadas, cabina con toldo, el disco del sol y los remos
        P = cur([(-88, 0), (-70, -9), (-34, -20), (0, -23), (34, -20), (70, -9), (88, 0), (70, 9), (34, 20), (0, 23), (-34, 20), (-70, 9)], 3); B(wd).add(prism(Polygon(P), 4, 20, 4), '#b8823f'); B(wd).add(prism(Polygon(P).buffer(-4.5), 18, 21.5, .6), '#dcb06a')
        for k in range(-6, 7): w = 21*math.sqrt(max(0, 1-(k*12/90)**2)); B(wd).add(tr(cbox(1.3, w*1.7, 1, .2), k*12, 0, 21.4), '#a87434')
        for s in (-1, 1):
            B(go, True).add(tube(cur([(s*62, 0, 20), (s*84, 0, 25), (s*95, 0, 36), (s*90, 0, 46)]), 5, 12, 3), '#e8b84a'); B(gl, True).add(tr(cyl(4.6, 4, 14, 1), s*90, 0, 45), '#3f9a8a')
            for k in range(4): B(wd, True).add(tube([(-34+k*22, s*17, 24), (-46+k*22, s*42, 9)], 1.5, 8), '#7a4f28'); B(gl).add(prism(shapely.affinity.rotate(shapely.affinity.scale(circle(-48+k*22, s*45, 6, 16), .6, 1.25), -s*22), 6, 8.4, .6), ['#c8482e', '#2f7fa0'][k % 2])
        B(wd).add(tr(cbox(46, 30, 17, 2), -14, 0, 21), '#8a5a30'); [B(cl).add(tr(cbox(7.4, 34, 2.4, .5), -36+k*7.4, 0, 39+.5*math.sin(k*1.3)), ['#f4ead0', '#c8482e'][k % 2]) for k in range(7)]
        B(go, True).add(tr(cyl(15, 5, 40, 1.8), 37, 0, 24), '#ffc83a'); B(gl, True).add(tr(cyl(11.6, 1.4, 36, .5), 37, 0, 28.6), '#d8472a'); B(go, True).add(tr(cyl(5, 1.6, 24, .6), 37, 0, 29.8), '#ffe28a')
    grupo(barca, cx, cy, Z+2, -.12)
    def vaso(x, y, c, t, s=1): B(gl, True).add(tr(lathe([(6*s, 0), (9.4*s, 9*s), (9*s, 15*s), (6*s, 20*s), (5.4*s, 22*s)], 24), x, y, Z), c); B(gl, True).add(tr((ball(1, 16, True)[0]*np.array([5.6*s, 5.6*s, 5*s]), ball(1, 16, True)[1]), x, y, Z+24*s), t)
    for k, t in enumerate(('#c8482e', '#2f7fa0', '#3f9a8a', '#e0a83a')): vaso(x0+33+k*0, y1-66+0*k, '#e8d8b4', t) if k == 0 else vaso(x0+33+(k % 2)*21, y1-66+(k//2)*21, '#e8d8b4', t)
    for x, y in ((x0+30, y0+30), (x1-30, y0+30)): B(gl, True).add(tr(lathe([(4, 0), (6, 3), (3, 8), (9, 15), (8, 16)], 18), x, y, Z), '#a5532f'); B(glow(4), True).add(tr((ball(1, 12)[0]*np.array([3.6, 3.6, 7]), ball(1, 12)[1]), x, y, Z+21), '#ffb84a')
    B(wd).add(tr(cbox(36, 23, 16, 2), x1-44, y1-46, Z, rot=.3), '#7a4a28'); [B(go, True).add(tr(cyl(3, 1.2, 12, .3), x1-44+RNG.gauss(0, 12), y1-46+RNG.gauss(0, 9), Z+16+RNG.uniform(0, 3)), '#ffd95a') for _ in range(22)]
    for a, b, r, h in ((x1-8, y0+92, 40, 34), (x0+70, y0+4, 34, 28)):   # arena que vuelve a colarse por los cantos
        n, m = 40, 12; T_ = np.linspace(0, TAU, n, endpoint=False); f = 1+.14*np.sin(T_*3+a)+.07*np.sin(T_*5+b); V = [(math.cos(t)*r*(1-i/m)*g, math.sin(t)*r*.8*(1-i/m)*g, h*(1-(1-i/m)**2)**1.3-(4 if i == 0 else 0)) for i in range(m) for t, g in zip(T_, f)]+[(0, 0, h)]
        B(so, True).add(tr((np.array(V), [[i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k] for i in range(m-1) for k in range(n)]+[[(m-1)*n+k, (m-1)*n+(k+1) % n, m*n] for k in range(n)]), a, b, Z), '#dcb27a')
    DATA['agua'] += [[a, b, 19] for a in range(x0+13, x1, 27) for b in range(y0+13, y1+4, 27)]+[[cx+q*56, y1+24, 15] for q in (-1, 1)]
    luz(cx, cy, 170, '255,190,90', .16); lamp(cx, cy, 60, '#ffb866', 26, 40); RNG.setstate(r0); NR.bit_generator.state = n0
def eg_campo():
    TR = unary_union([suave(LineString(q)).buffer(w) for q, w in (([(C, 1500), (1080, 1640), (900, 1640), (700, 1660)], 30), ([(1120, 1500), (1240, 1640), (1420, 1820), (1700, 1840), (2050, 1850)], 32), ([(C, 700), (1120, 560), (1180, 380), (1240, 100)], 30), ([(900, 960), (800, 800), (760, 600), (730, 300)], 26), ([(710, 1660), (710, 1900), (850, 1880), (900, 2100)], 26))]); shapely.prepare(TR)
    def cf(X, Y, Z):
        u = X*.8+Y*.6+26*fnoise(X, Y, .008, 181, 3); on = (.5+.5*np.sin(u*.21))[..., None]; n = (.5+.5*fnoise(X, Y, .004, 182, 3))[..., None]; c = (lin('#d0a468')*(1-n)+lin('#e2bf88')*n)*(.93+.1*on); P_ = shapely.points(X, Y); t = sm((14-shapely.distance(TR, P_)+fnoise(X, Y, .03, 183, 2)*14)/20)[..., None]*.8; c = c*(1-t)+lin('#b98a56')*t
        v = sm((150-shapely.distance(M.NI, P_)+fnoise(X, Y, .012, 184, 3)*90)/90)[..., None]*.9; return c*(1-v)+(lin('#7a7a3c')*n+lin('#8f8246')*(1-n))*v
    suelo(cf, 6); RV = M.NI.buffer(150).difference(M.NI.buffer(8)).difference(unary_union([sbox(420, 1010, 900, 1190), sbox(430, 110, 730, 620)]+[sbox(x, y, x+w, y+h) for x, y, w, h in DATA['wall']])).intersection(SB); X, Y = pts_in(RV, 5200); k = fnoise(X, Y, .012, 184, 3) > -.3; briznas(unary_union([Point(a, b).buffer(10, 4) for a, b in zip(X[k], Y[k])]), .05, ('#5a7a30', '#a0b050', '#b0b858'), (7, 16), 2.6)
    zp = RV.buffer(-20); [copa(x, y, RNG.uniform(56, 78), 'p', i % 2, trunk='#8a6440') for i, (x, y) in enumerate(dispersa(zp, 13, 120, 41)) if libre_(x, y, 26)]
    zona = SB.buffer(-50).difference(unary_union([M.NI.buffer(180), TR.buffer(30), circle(C, C, 330), sbox(400, 960, 1560, 1240)])); [copa(x, y, RNG.uniform(52, 70), 'p', i % 2, trunk='#8a6440') for i, (x, y) in enumerate(dispersa(zona, 9, 260, 42)) if libre_(x, y, 50)]; rocas([q for q in [(x, y, RNG.uniform(8, 20)) for x, y in dispersa(zona, 26, 110, 43) if libre_(x, y, 30)] if not sbox(*TUMBA).buffer(34).contains(Point(q[0], q[1]))], ['#c8a066', '#b48c54', '#d8b47c'])
    X, Y = pts_in(zona, 420); k = ~((X > TUMBA[0]-34) & (X < TUMBA[2]+34) & (Y > TUMBA[1]-34) & (Y < TUMBA[3]+48)); X, Y = X[k], Y[k]; matas(X, Y, 9, ['#8a8a4a', '#a89a58'], ['#e8c860'], 8, 2)
# ================================================================ 7 · hielo: un galeón atrapado en el lago helado, dos grietas con puentes de hielo, iglús y un bosque de cristales
LAGO = irreg(shapely.affinity.scale(circle(1610, 520, 400, 60), 1.15, .9), -26, 30, 6, 110); GRI = [suave(LineString([(300, -80), (380, 240), (560, 480), (600, 760), (420, 1000), (380, 1240), (180, 1420), (-80, 1500)])), suave(LineString([(2280, 1160), (2000, 1240), (1780, 1240), (1640, 1420), (1660, 1660), (1500, 1880), (1520, 2280)]))]; shapely.prepare(LAGO); NV = A.NV
def ghf(X, Y): return (12*fnoise(X, Y, .006, 71, 3)+2.2*np.sin((X*.5+Y*.85)*.09+3*fnoise(X, Y, .012, 72, 2)))*A.llano(X, Y)*sm((shapely.distance(LAGO, shapely.points(X, Y)))/110)
def hi_grietas():
    M.hondo = 70; M.GR = []; mu = []
    for i, G in enumerate(GRI):
        L = irreg(G.buffer(52), -18, 22, 5+i, 56).intersection(sbox(-60, -60, W+60, W+60)); hoyo(L); M.GR.append(L)
        for k, c in enumerate(('#d8ecfa', '#a8d4f0', '#74b4e0', '#4a90c8', '#2c68a4')): g = L.buffer(4-k*7); slab(g.difference(irreg(g.buffer(-9), -3, 3, 50+k, 40, 5)), -72, -1-k*13, c, A.hielo_(), 3)
        slab(L.buffer(-26), -80, -66, '#123a6a', A.hielo_(), 1)
        for d in ((560, 1180) if i == 0 else (480, 1010)):   # puente natural de hielo
            p, q = G.interpolate(d), G.interpolate(d+4); a = math.atan2(q.y-p.y, q.x-p.x)+math.pi/2; b = shapely.affinity.rotate(irreg(rrect(p.x-104, p.y-46, p.x+104, p.y+46, 20), -7, 9, int(d), 30, 6), math.degrees(a), origin=(p.x, p.y)); slab(b, -40, 3, '#c4e4f8', A.hielo_(), 6); slab(irreg(b.buffer(-8), -4, 4, 9, 24, 5), 2, 5, '#eef5fd', NV(), 2); mu.append(b)
            [pal([(*rot2(p.x, p.y, a, u, s*40), 0), (*rot2(p.x, p.y, a, u, s*40), 26)], 3, '#8a5a34') for u in (-84, 0, 84) for s in (-1, 1)]; [pal([(*rot2(p.x, p.y, a, u, s*40), 24-6*math.sin((u+84)/168*TAU)**2) for u in np.linspace(-84, 84, 13)], 1.4, '#c8a878', cloth()) for s in (-1, 1)]
        for d in np.arange(0, G.length, 26): p = G.interpolate(d); unary_union(mu).buffer(18).contains(p) or DATA['agua'].append([round(p.x), round(p.y), 46])
def hi_lago():   # hielo transparente con grietas blancas, claros de nieve y el galeón escorado
    q = np.arange(1080, 2180, 4.); X, Y = np.meshgrid(q, q-1060); m = shapely.contains_xy(LAGO.buffer(5), X+2, Y+2); x, y = X[m], Y[m]; V = np.stack([np.c_[x+a, y+b] for a, b in ((0, 0), (4, 0), (4, 4), (0, 4))], 1).reshape(-1, 2); d = shapely.distance(LAGO.boundary, shapely.points(V[:, 0], V[:, 1])); n = fnoise(V[:, 0], V[:, 1], .008, 73, 3); t = np.clip(d/220+n*.35, 0, 1); c = ramp(t, [(0, '#d4ebf8'), (.18, '#a4d0ec'), (.5, '#6aa8d4'), (1, '#3f7fb4')]); B(A.hielo_(), True).add((np.c_[V, np.full(len(V), -3.)], np.arange(len(V)).reshape(-1, 4)), c)
    seed(77)
    for x, y, n in ((1560, 560, 11), (1840, 420, 7), (1350, 380, 6)):
        for k in range(n):
            a = k*TAU/n+RNG.uniform(-.2, .2); P_ = [(x, y)]; L = RNG.uniform(140, 330)
            for s in range(9): a += RNG.uniform(-.38, .38); P_.append((P_[-1][0]+math.cos(a)*L/9, P_[-1][1]+math.sin(a)*L/9))
            g = unary_union([LineString(P_[s:s+2]).buffer(3.4*(1-s/10)) for s in range(9)]).intersection(LAGO.buffer(-6)); slab(g, -3.4, -2.2, '#eaf7ff', NV(), .1); s = RNG.randint(2, 6); b = a+RNG.choice((-1, 1)); slab(LineString([P_[s], (P_[s][0]+math.cos(b)*70, P_[s][1]+math.sin(b)*70)]).buffer(1.5).intersection(LAGO), -3.4, -2.3, '#dff2ff', NV(), .1)
    [slab(irreg(circle(x, y, r), -r*.3, r*.35, int(x), 24, 6), -4, 1.6, '#e6f0fa', NV(), 1.6) for x, y, r in ((1300, 640, 46), (1960, 640, 60), (1760, 260, 40), (1480, 800, 40), (2010, 380, 34))]
    def gal():
        Lh, n = 260, 44; W_ = lambda t: 74*(1-max(0, t)**2.4)*(1-.32*max(0, -t)**3)+1; Z = lambda t: 44+26*max(0, -t)**2+16*max(0, t)**2; hu = Polygon([(t*Lh, W_(t)) for t in np.linspace(-1, 1, 50)]+[(t*Lh, -W_(t)) for t in np.linspace(1, -1, 50)]).buffer(0)
        V, F, c = [], [], []
        for i in range(n+1):
            t = -1+2*i/n
            for j in range(9): s = -1+j/4; k = abs(s); V.append((t*Lh, s*W_(t)*(1 if k == 1 else .9+.1*k), Z(t) if k == 1 else -20)); c.append(lin(['#5c3e28', '#6d4b30'][j % 2]))
        B(wood()).add((np.array(V), [[i*9+j, i*9+9+j, i*9+10+j, i*9+1+j] for i in range(n) for j in (0, 7)]), np.array(c))
        x = -Lh
        while x < Lh: L = RNG.uniform(50, 90); [[B(wood()).add(prism(Polygon(g.exterior), 24, 28, .8), pick(['#9a7850', '#8a6a44', '#ab885c'], .06)) for g in polys(sbox(x+.6, y+.6, x+L-.6, y+9.6).intersection(hu.buffer(-7))) if g.area > 20 and RNG.random() > .05] for y in range(-80, 80, 10)]; x += L
        [pal([(t*Lh, s*W_(t), Z(t)) for t in np.linspace(-1, .985, 40)], 5, '#7a5636', n=9) for s in (-1, 1)]; slab(hu.intersection(sbox(-Lh-5, -90, -150, 90)).buffer(-5), 28, 62, '#8a6440', wood(), 3); slab(hu.intersection(sbox(-Lh-5, -90, -204, 90)).buffer(-8), 62, 84, '#9a7450', wood(), 3); slab(hu.intersection(sbox(150, -90, Lh, 90)).buffer(-5), 28, 46, '#8a6440', wood(), 3); [cj(-Lh-3, q*22, 5, 14, 16, '#ffcf7a', glow(1), 56, 1) for q in (-1, 0, 1)]
        cj(-20, 0, 64, 44, 5, '#4a3222', z=28); [cj(-20, -16+q*8, 62, 2.4, 2, '#a88458', z=33, b=.4) for q in range(5)]; cj(70, 0, 40, 34, 5, '#1c130c', z=28); pal([(Lh-10, 0, 60), (Lh+92, 0, 96)], 6, '#7a5636', None, 3)
        for x, h, w, d in ((110, 190, 96, .1), (-20, 230, 120, -.06), (-140, 160, 78, .16)):
            pal([(x, 0, 24), (x+8, 0, h)], 8, '#7a5636', None, 4, 10); ci(x+5, 0, 15, 8, '#6d4b30', z=h*.62)
            for z, q in ((h*.55, 1), (h*.82, .7)):
                a, b = (x+4-d*w*q, -w*q, z), (x+4+d*w*q, w*q, z+6); pal([a, b], 4, '#8a6440')
                for k in range(9):   # velas hechas jirones, con escarcha
                    if (k*7+int(x)) % 5 == 0: continue
                    u0, u1 = k/9, (k+.86)/9; p, r = [np.array(a)*(1-u)+np.array(b)*u for u in (u0, u1)]; H = RNG.uniform(.35, 1)*44*q; V = [tuple(p), tuple(r), (r[0]+H*.75, r[1]+RNG.uniform(-3, 3), r[2]-H*.5), (p[0]+H*.6, p[1]+RNG.uniform(-3, 3), p[2]-H*.55)]; B(cloth()).add((np.array(V), [[0, 1, 2, 3]]), pick(['#d8dce0', '#c4ccd6', '#e6e8ea'], .04))
        X, Y = NR.uniform(-250, 230, 60), NR.uniform(-66, 66, 60); [slab(irreg(circle(a, b, RNG.uniform(7, 19)), -4, 5, int(a), 10, 3).intersection(hu.buffer(-8)), 26, (64 if a < -150 else 30)+2.5, '#eef5fd', NV(), 1.6) for a, b in zip(X, Y) if hu.buffer(-12).contains(Point(a, b)) and a > -140]
    inclina(lambda: grupo(gal, 0, 0, 0, .42), 1640, 520, 8, .1); solcaja(1640, 520, 470, 140, .42); [B(A.hielo_()).add(tr(rock(RNG.uniform(14, 30), .8), *rot2(1640, 520, .42, u, s*(92+RNG.uniform(-8, 12))), 0), pick(['#d8eefb', '#b8dcf4', '#e8f6ff'])) for u in range(-240, 250, 34) for s in (-1, 1)]
def hi_poblado():   # iglús en corro, trineo, pescado y hoguera; mamut en su bloque; cementerio de ballena; cristales
    x, y = 1980, 1800; fogata(x, y, 22); [A.iglu(*pol(a, 190, x, y), r, a+math.pi) for a, r in ((-2.2, 74), (-1.1, 66), (0, 78), (1.1, 70), (2.2, 66))]; [(cj(*pol(a, 74, x, y), 44, 30, 12, '#8a5a3a', cloth(), None, 6, a+1.5), sol(*pol(a, 74, x, y), 16)) for a in (2.6, 3.6)]
    A.hi_mamut(820, 420, .5); H = '#e8eef0'; m = mat('hueso', .5, noise=.12, nscale=4, bump=.2, ao=.6); x, y, a = 760, 1760, -.3   # esqueleto de ballena
    def bal():
        [B(m, True).add(tr(cbox(17, 22-abs(q-6)*.8, 15, 5), -150+q*24, 0, 4), H) for q in range(13)]
        for q in range(2, 11):
            L = 78*math.sin((q-1)*.3); [pal(cur([(-150+q*24, s*8, 16), (-156+q*24, s*L*.6, 58), (-166+q*24, s*L, 42), (-172+q*24, s*L*.94, 0)]), 5.4, H, m, 2.2) for s in (-1, 1)]
        g = Polygon([(150, -26), (190, -44), (290, -14), (310, 0), (290, 14), (190, 44), (150, 26)]); slab(g, 0, 22, H, m, 8); [pal(cur([(160, s*40, 6), (230, s*62, 8), (322, s*10, 6)]), 7, H, m, 4) for s in (-1, 1)]; [slab(circle(196, s*22, 9, 18), 20, 24, '#24343f', soil(), .5) for s in (-1, 1)]
    grupo(bal, x, y, gz(x, y), a); [sol(*rot2(x, y, a, u, 0), r) for u, r in ((-140, 16), (-90, 20), (-40, 24), (10, 24), (60, 24), (110, 22), (170, 38), (225, 38), (280, 24))]
    for cx, cy, n in ((230, 420, 9), (300, 1800, 10), (1300, 2010, 7), (2060, 1010, 6)):
        for x, y in dispersa(circle(cx, cy, 150), n, 72, int(cx)): r = RNG.uniform(16, 27); A.cristal(x, y, r, r*3.6); sol(x, y, r*1.25); luz(x, y, 90, '140,210,255', .15)
    for x, y in ((1400, 1560), (1440, 1590), (960, 1500), (820, 960), (1380, 860)): caja(x, y, 32, RNG.uniform(0, 1))
    for q in range(3): u, v = 1780+q*0, 0
    for x, y, r in ((1440, 1290, .4), (740, 1370, -.5)):   # tiendas de la expedición
        tienda(x, y, 130, 96, r, '#d8602a', '#f0e6d0')
def hi_campo():
    TR = unary_union([suave(LineString(q)).buffer(w) for q, w in (([(860, C), (700, 1010), (600, 860), (440, 820), (250, 700), (200, 520)], 30), ([(1340, 1180), (1560, 1300), (1740, 1340), (1880, 1560), (1960, 1660)], 30), ([(1180, 860), (1280, 760), (1400, 700)], 28), ([(1000, 1330), (900, 1520), (760, 1620), (500, 1680), (330, 1740)], 28), ([(1100, 1340), (1160, 1620), (1280, 1860)], 24))]); shapely.prepare(TR); gr = unary_union(M.GR)
    def cf(X, Y, Z):
        n = (.5+.5*fnoise(X, Y, .009, 57, 3))[..., None]; P_ = shapely.points(X, Y); s = (.5+.5*np.sin((X*.5+Y*.85)*.09+3*fnoise(X, Y, .012, 72, 2)))[..., None]; c = (lin('#bccfe6')*(1-n)+lin('#e8f0f8')*n)*(.95+.06*s); t = sm((10-shapely.distance(TR, P_)+fnoise(X, Y, .04, 58, 2)*12)/18)[..., None]*.55; c = c*(1-t)+lin('#9ab4d2')*t
        xx, yy = X+46*fnoise(X, Y, .013, 61, 3), Y+46*fnoise(X, Y, .012, 62, 3); r = sm((fnoise(xx, yy, .0055, 59, 3)+.12*fnoise(X, Y, .035, 63, 3)-.33)/.16)[..., None]*sm(shapely.distance(LAGO, P_)/60)[..., None]*sm(shapely.distance(gr, P_)/40)[..., None]*sm((np.hypot(X-C, Y-C)-300)/60)[..., None]; return c*(1-r)+lin('#7a6e58')*(1+.3*fnoise(X, Y, .05, 60, 2)[..., None])*r
    h0 = M.hf
    def h2(X, Y): return np.where(shapely.contains_xy(LAGO, X, Y), -14, h0(X, Y))
    M.hf = h2; suelo(cf, 6); M.hf = h0; [slab(g, -6, 5, '#e8f1fa', NV(), 4) for g in polys(irreg(LAGO.buffer(12), -5, 7, 9, 44, 6).difference(irreg(LAGO.buffer(-5), -4, 4, 10, 44, 6)))]
    zona = SB.buffer(-50).difference(unary_union([LAGO.buffer(60), gr.buffer(60), TR.buffer(40), circle(C, C, 330), circle(1980, 1800, 290), sbox(560, 1600, 1100, 1900), circle(820, 420, 150)])); [copa(x, y, RNG.uniform(58, 88), 'n', i % 3) for i, (x, y) in enumerate(dispersa(zona, 26, 130, 42)) if libre_(x, y, 40)]; rocas([(x, y, RNG.uniform(9, 24)) for x, y in dispersa(zona, 40, 90, 43) if libre_(x, y, 30)], ['#7f8ea4', '#9aaac0', '#6a788e'])
    R = SB.difference(unary_union([LAGO.buffer(20), gr.buffer(20)])); X, Y = pts_in(R, 2600); k = fnoise(X, Y, .0055, 59, 3) > .33; k &= np.hypot(X-C, Y-C) > 270; matas(X[k], Y[k], 9, ['#7a7a4a', '#9a8a54'], ['#c86a5a', '#e8d8c0'], 8, 3)
# ================================================================ 8 · fin del mundo: la noria caída, un avión partido, el paso elevado hundido y un río de lava que sale del reloj
RL = [suave(LineString([(1310, 1200), (1460, 1330), (1500, 1540), (1700, 1660), (1740, 1900), (1900, 2050), (1960, 2300)])), suave(LineString([(880, 1010), (720, 960), (600, 760), (420, 700), (330, 520), (120, 440), (-80, 420)]))]; CRD = [(1840, 420, 150), (420, 1780, 130), (1960, 1180, 96)]
def dhf(X, Y):
    h = 9*fnoise(X, Y, .006, 95, 3)*A.llano(X, Y)
    for x, y, r in CRD: d = np.hypot(X-x, Y-y)/r; h = h-34*np.exp(-(d*1.5)**2)+20*np.exp(-((d-1.02)/.2)**2)
    return h
def de_lava():
    M.LV = []; mu = []
    for i, G in enumerate(RL):
        L = irreg(G.buffer(40), -13, 17, 5+i, 46).intersection(sbox(-60, -60, W+60, W+60)); hoyo(L); M.LV.append(L); pool(L.buffer(5), -22, lava('lavario', 2.6, 1.5), 10, 6); poza(L.buffer(-6), 'lava'); curb(L.buffer(6), 13, -14, 17, ['#3a322e', '#4a413b', '#2c2623'], L=30, m=stone())
        for d in ((330, 800) if i == 0 else (330, 700)):   # losas de asfalto caídas que hacen de puente
            p, q = G.interpolate(d), G.interpolate(d+4); a = math.atan2(q.y-p.y, q.x-p.x)+math.pi/2; b = shapely.affinity.rotate(irreg(sbox(p.x-90, p.y-52, p.x+90, p.y+52), -8, 6, int(d), 26, 3), math.degrees(a), origin=(p.x, p.y)); slab(b, -10, 5, '#4a4644', stone(), 3); slab(LineString([rot2(p.x, p.y, a, u, 0) for u in (-70, 60)]).buffer(3).intersection(b), 4.6, 6, '#c8a040', cloth(), .2); mu.append(b)
        for d in np.arange(0, G.length, 24): p = G.interpolate(d); unary_union(mu).buffer(16).contains(p) or DATA['agua'].append([round(p.x), round(p.y), 36]); luz(p.x, p.y, 150, '255,110,40', .2) if int(d) % 144 == 0 else None
    [A.de_crater(*c, c[2] > 140) for c in CRD]
def de_noria():   # la noria, tumbada sobre la plaza: aro doble, radios torcidos y cabinas por el suelo
    x, y, R = 580, 1370, 210; z = gz(x, y); a0 = .9; hueco = lambda a: abs(math.atan2(math.sin(a-a0), math.cos(a-a0))) < .3
    for r, h in ((R, 12), (R-26, 15)): A_ = np.linspace(a0+.3, a0+TAU-.3, 70); pal([(x+math.cos(a)*r, y+math.sin(a)*r, z+h+5*math.sin(a*3)) for a in A_], 6, '#b8463a' if r == R else '#8a3a32', metal(), n=9)
    for k in range(16):
        a = k*TAU/16+.1; e = 1 if not hueco(a) else .55; pal([(x, y, z+20), (x+math.cos(a+.03)*R*.5*e, y+math.sin(a+.03)*R*.5*e, z+15), (x+math.cos(a)*R*e, y+math.sin(a)*R*e, z+12)], 3.6, '#a8a49c', metal()); pal([(x+math.cos(a)*(R-26)*e, y+math.sin(a)*(R-26)*e, z+15), (x+math.cos(a+TAU/32)*R*e, y+math.sin(a+TAU/32)*R*e, z+12)], 2.4, '#8a3a32', metal())
        if k % 2 == 0 and not hueco(a):
            u, v = x+math.cos(a)*(R+14), y+math.sin(a)*(R+14); c = ['#d8a23a', '#3f8a9a', '#c8482e', '#5a8a4a'][k//2 % 4]
            def cab(): cj(0, 0, 50, 44, 24, mix(c, '#4a3a30', .3), gloss(), 0, 9); cj(0, 0, 36, 30, 2, '#241c18', soil(), 23, .4); [cj(0, s*8, 30, 7, 4, '#8a6a4a', z=24) for s in (-1, 1)]; ci(RNG.uniform(-6, 6), 0, 4, 10, '#8a8a88', metal(), 24)
            inclina(lambda: grupo(cab, 0, 0, 0, a+RNG.uniform(-.5, .5)), u, v, gz(u, v)+4, RNG.uniform(-.16, .16)); sol(u, v, 26)
    B(metal(), True).add(tr(lathe([(30, 0), (34, 10), (26, 24), (10, 28)], 26), x, y, z), '#8a8680'); sol(x, y, 32); [sol(x+math.cos(a)*R, y+math.sin(a)*R, 13) for k in range(16) for a in (k*TAU/16+.3,) if k % 4 == 0]
def de_avion():   # avión partido en dos, con un ala clavada y los asientos esparcidos
    def tubo(a, b, r0, r1, c='#c4c8c8'): pal([(u, 0, 34) for u in np.linspace(a, b, 9)], r0, c, gloss(), r1, 30)
    def del_(): G = ball(1, 26); tubo(-70, 110, 44, 44); B(gloss(), True).add(tr((G[0]*np.array([66, 44, 42]), G[1]), 108, 0, 34), '#c4c8c8'); [slab(sector(118, 0, 26, 40, s*.75-.32, s*.75+.32, 8), 66, 70, '#1c2830', gloss(), .5) for s in (-1, 0, 1)]; slab(sbox(-70, -5, 90, 5), 76, 79, '#b8463a', gloss(), .3); B(gloss()).add(prism(Polygon([(-20, 34), (40, 34), (-40, 210), (-84, 210)]), 22, 34, 4), '#a8b0b0'); ci(-6, 110, 17, 20, '#5c6264', metal(), 4); [pal([(-70+RNG.uniform(-14, 4), math.cos(q)*42, 34+math.sin(q)*42), (-94, math.cos(q)*RNG.uniform(36, 50), 34+math.sin(q)*46)], 2.4, '#5c5854', metal()) for q in np.linspace(0, math.pi, 8)]
    def tra(): tubo(-120, 60, 18, 43); B(gloss()).add(prism(Polygon([(-122, -5), (-52, -5), (-52, 5), (-122, 5)]), 40, 120, 4), '#b8463a'); [B(gloss()).add(prism(Polygon([(-110, s*14), (-74, s*20), (-104, s*82), (-128, s*82)]), 36, 43, 2), '#a8b0b0') for s in (-1, 1)]; slab(sbox(-60, -5, 60, 5), 74, 77, '#b8463a', gloss(), .3)
    for fn, x, y, r, L, w in ((del_, 1500, 800-60, -.35, 230, 80), (tra, 1240, 640-70, .35, 180, 70)): grupo(fn, x, y, gz(x, y)-9, r); solcaja(x, y, L, w, r); 
    solcaja(*rot2(1500, 740, -.35, -28, 124), 70, 170, -.35-.4); [(cj(x, y, 20, 18, 9, c, cloth(), None, 3, a), cj(x-8*math.cos(a), y-8*math.sin(a), 6, 18, 24, c, cloth(), None, 3, a)) for x, y, a, c in ((1370, 700, .4, '#4a6a8a'), (1396, 640, 2, '#4a6a8a'), (1350, 800, 4, '#3f5a78'), (1290, 760, 1, '#4a6a8a'))]
def de_puente():   # paso elevado roto: tramos caídos en fila, pilares sueltos y coches
    P0, P1 = (1020, 2120), (2160, 1420); a = math.atan2(P1[1]-P0[1], P1[0]-P0[0])
    for u, v, w, t in ((90, 0, 190, .1), (520, 14, 150, -.1), (1180, -8, 200, .12)):
        x, y = rot2(*P0, a, u, v)
        def tramo(): g = irreg(sbox(-w/2, -70, w/2, 70), -9, 5, int(u), 24, 3); slab(g, 0, 26, '#7a746c', stone(), 3); slab(g.buffer(-8), 25, 29, '#3f3c3c', stone(), 1); [cj(q, 0, 26, 4, 1, '#d8d0b8', cloth(), 28.6, .2) for q in range(int(-w/2+30), int(w/2-20), 52)]; [cj(0, s*64, w-22, 9, 14, '#8f887e', stone(), 26, 2) for s in (-1, 1)]; [pal([(s*w/2-s*8, q*20, 14), (s*(w/2+RNG.uniform(10, 26)), q*20+RNG.uniform(-6, 6), RNG.uniform(6, 26))], 1.8, '#8a5236', metal()) for s in (-1, 1) for q in range(-3, 4)]
        inclina(lambda: grupo(tramo, 0, 0, 0, a+t), x, y, gz(x, y)+2, t*.5); solcaja(x, y, w, 132, a+t)
    for u, v in ((300, 0), (790, -20), (960, 30)): x, y = rot2(*P0, a, u, v); ci(x, y, 26, 66, '#8f887e', stone(), gz(x, y)-4, 26, 4); [pal([(x+math.cos(q)*15, y+math.sin(q)*15, 50), (x+math.cos(q)*19, y+math.sin(q)*19, 84)], 1.8, '#8a5236', metal()) for q in np.linspace(0, TAU, 8)[:-1]]; sol(x, y, 28)
def de_ciudad():
    for q in ((260, 1090, 190, 160, .1, 11, 'tienda'), (240, 240-60, 200, 170, 0, 12, 'casa'), (680, 330, 200, 160, -.08, 13, 'aula'), (1130, 220, 190, 160, .05, 14, 'cafe'), (2020, 760, 190, 170, 0, 15, 'casa'), (760, 1960, 200, 160, .06, 16, 'aula'), (1310, 1640, 170, 150, -.1, 17, 'cafe'), (170, 2060, 180, 160, 0, 18, 'tienda'), (1520, 180, 170, 150, .1, 19, 'tienda'), (2060, 1700, 170, 150, 0, 20, 'casa')): A.de_edificio(*q)
    for q in ((960, 620, .3, '#c8482e'), (900, 1560, 2.2, '#d8a23a'), (1120, 1480, 1.2, '#3f6a8a'), (1720, 1060, .1, '#8a8a80'), (1640, 1200, 1.9, '#5a7a4a'), (460, 960, 2.6, '#3f6a8a'), (1000, 1860, .8, '#c8482e'), (2000, 1000, 1.4, '#d8a23a'), (520, 560-90, 1.1, '#8a5a78')): A.de_coche(*q)
    for x, y in ((830, 700), (1390, 1330), (350, 1420), (1740, 760), (1180, 1960), (560, 1980), (1840, 1500), (920, 380)): ci(x, y, 17, 34, pick(['#8a4a2e', '#5c6a5a', '#7a5a34']), metal(), None, 22, 2); lamp(x, y, gz(x, y)+36, '#ff8a3a', 14, 10); sol(x, y, 17); luz(x, y, 130, '255,140,60', .35); DATA['fuego'].append([x, y, 11])
def de_campo():
    vias = unary_union([suave(LineString([(-40, 1250), (380, 1240), (700, 1080), (C, C), (1500, 1000), (1840, 960), (2260, 900)])).buffer(72), suave(LineString([(960, -40), (930, 360), (1000, 700), (C, C), (1040, 1500), (900, 1800), (930, 2260)])).buffer(66)]); shapely.prepare(vias); lv = unary_union(M.LV)
    def cf(X, Y, Z):
        n = (.5+.5*fnoise(X, Y, .005, 191, 3))[..., None]; k = sm(.5+1.3*fnoise(X, Y, .025, 192, 3))[..., None]; c = lin('#5a4a3e')*(1-n)+lin('#7a6552')*n; c = c*(1-k*.35)+lin('#443832')*k*.35; P_ = shapely.points(X, Y); m = fnoise(X, Y, .03, 193, 3); t = sm((6-shapely.distance(vias, P_)+m*12)/12)[..., None]*sm((.62+m*1.1)/.3)[..., None]; c = c*(1-t)+lin('#3e3b3c')*(1+.2*fnoise(X, Y, .09, 194, 2)[..., None])*t
        q = sm((54-shapely.distance(lv, P_)+m*34)/50)[..., None]*.8; c = c*(1-q)+lin('#241c1a')*q
        for x, y, r in CRD: q = sm((1.5-np.hypot(X-x, Y-y)/r+m*.35)/.5)[..., None]*.75; c = c*(1-q)+lin('#2a211e')*q
        return c
    suelo(cf, 6); seed(7)
    for L in (suave(LineString([(-40, 1250), (380, 1240), (700, 1080), (C, C), (1500, 1000), (1840, 960), (2260, 900)])), suave(LineString([(960, -40), (930, 360), (1000, 700), (C, C), (1040, 1500), (900, 1800), (930, 2260)]))):
        for d in range(20, int(L.length), 58):
            p, q = L.interpolate(d), L.interpolate(d+3); a = math.atan2(q.y-p.y, q.x-p.x)
            if RNG.random() < .75 and math.hypot(p.x-C, p.y-C) > 270 and lv.distance(p) > 30: cj(p.x, p.y, 30, 4.4, 1.6, pick(['#c8a040', '#a88838']), cloth(), gz(p.x, p.y)-.4, .3, a)
            if d % 3 == 0 and lv.distance(p) > 60: g = [(p.x, p.y)]; b = RNG.uniform(0, 6); [g.append((g[-1][0]+math.cos(b+RNG.uniform(-.7, .7))*22, g[-1][1]+math.sin(b+RNG.uniform(-.7, .7))*22)) for _ in range(5)]; drape(LineString(g).buffer(2), M.hf, .7, '#1c1918', None, 5)
    R = SB.difference(unary_union([lv.buffer(20), circle(C, C, 260)]+[circle(x, y, r) for x, y, r in CRD])); [B(stone()).add(tr(rock(RNG.uniform(3, 10), .7), x, y, gz(x, y)), pick(['#6a5c50', '#4a413b', '#8a7a6a'])) for x, y in dispersa(R, 620, 14, 194)]
    X, Y = pts_in(R.difference(vias), 1500); k = fnoise(X, Y, .008, 195, 2) > .05; matas(X[k], Y[k], 11, ['#6a5c34', '#8a7440'], None, 9, 0); zona = R.difference(vias.buffer(30)).buffer(-40)
    for x, y in dispersa(zona, 16, 170, 196):
        if not libre_(x, y, 40): continue
        z = gz(x, y); pal([(x, y, z), (x+5, y-8, z+44)], 9, '#3a2c24', None, 6); [pal(cur([(x+5, y-8, z+40), (x+math.cos(a)*30, y+math.sin(a)*30, z+62), (x+math.cos(a+.3)*66, y+math.sin(a+.3)*66, z+74)]), 4.4, '#3a2c24', None, .8) for a in np.linspace(0, TAU, 7)[:-1]+RNG.uniform(0, 1)]; sol(x, y, 14)
    rocas([(x, y, RNG.uniform(11, 26)) for x, y in dispersa(zona, 28, 110, 197) if libre_(x, y, 30)], ['#6a5c50', '#7a6a5c', '#4a413b'])
CERO = lambda X, Y: np.zeros(np.shape(X)); SOL = A.SOL
EP = {'oficina': (None, dict(sun=2.1, elev=60, warm=(1, .88, .7), sky=(.95, .82, .68), skyk=.72, soft=7), [A.of_reloj, of_plano, of_muros, of_juicios, of_archivo2, of_cine, of_cafe, of_pasillos]),
      'prehistoria': (lambda X, Y: 13*fnoise(X, Y, .004, 44, 3)*A.llano(X, Y)*sm((np.hypot(X-310, Y-1780)-240)/120), dict(warm=(1, .86, .66)), [A.pr_reloj, pr_agua, pr_cortado, pr_brea, pr_nido, pr_poblado, pr_geiser, pr_campo]),
      'vikinga': (vhf, dict(sun=2.7, elev=40, warm=(1, .86, .72), sky=(.52, .64, .9)), [A.vi_reloj, vi_puerto, vi_empalizada, vi_casas, vi_piedras, vi_campo]),
      'medieval': (None, dict(), [A.me_reloj, me_castillo, me_justa, me_pueblo, me_campo]),
      'futuro': (None, dict(sun=1.15, elev=56, warm=(.8, .86, 1), sky=(.4, .5, .9), skyk=.55, soft=6), [A.fu_reloj, fu_plano, lambda: fu_jardin(1), lambda: fu_jardin(4), fu_barrios]),
      'oeste': (ohf, dict(sun=3.3, elev=42, warm=(1, .82, .6)), [A.oe_reloj, oe_plano, oe_barranco, oe_tren, oe_pueblo, oe_mina, oe_campo]),
      'egipto': (lambda X, Y: 8*fnoise(X, Y, .005, 74, 3)*A.llano(X, Y)*sm((np.abs(Y-C)-160)/90), dict(sun=3.2, elev=46, warm=(1, .86, .66)), [A.eg_reloj, eg_nilo, eg_avenida, eg_templo, eg_piramide, eg_aldea, eg_campo]),
      'hielo': (ghf, dict(sun=2.2, elev=36, warm=(1, .84, .68), sky=(.46, .6, .95), skyk=.72), [A.hi_reloj, hi_grietas, hi_lago, hi_poblado, hi_campo]),
      'destruccion': (dhf, dict(sun=2.9, elev=36, warm=(1, .72, .5), sky=(.62, .5, .54), skyk=.85, soft=4), [A.de_reloj, de_lava, de_noria, de_avion, de_puente, de_ciudad, de_campo, A.de_brocal])}
def lanza():
    if len(sys.argv) < 3: return
    k = sys.argv.pop(2); h, s, P_ = EP[k]; mundo(W, h or CERO); M.sol = {**SOL, **s}; DATA['W'] = W; correr('era_'+k, P_)
if __name__ == '__main__': lanza()
