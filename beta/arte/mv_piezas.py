"""Piezas sueltas de la base «Cruce de multiversos»: homenajes modelados desde cero a mundos conocidos. Cada función construye algo centrado en el origen;
se coloca con `grupo(fn, x, y, z, giro, escala)` o, tumbado para que se le vea la cara, con `inclina`."""
from mundos import *
import ciudadela as cz
JP = '/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf'; MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'; SANS = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
aff = shapely.affinity
def caja_(w, d, h, x=0, y=0, z=0, c='#888888', m=None, b=2, rot=0, tilt=None): B(m or gloss()).add(tr(tr(cbox(w, d, h, b), tilt=tilt) if tilt else cbox(w, d, h, b), x, y, z, rot=rot), c)
def cil(r, h, x=0, y=0, z=0, c='#888888', m=None, n=28, b=1.5): B(m or gloss(), True).add(tr(cyl(r, h, n, b), x, y, z), c)
def luzpieza(w, d, h, x, y, z, c, k=2.5, b=.6, rot=0): B(glow(k)).add(tr(cbox(w, d, h, b), x, y, z, rot=rot), c)
def pl(P, z0, z1, c, m=None, b=1, x=0, y=0, s=1, rot=0): slab(aff.translate(aff.rotate(aff.scale(P, s, s, origin=(0, 0)), rot, origin=(0, 0), use_radians=True), x, y), z0, z1, c, m or gloss(), b=b)
def orientado(fn, x, y, z=0, rot=0, s=1, r=0, caja=None):   # coloca y apunta la colisión
    grupo(fn, x, y, z, rot, s)
    if r: sol(x, y, r)
    if caja: solcaja(x, y, caja[0], caja[1], rot)
# ---------------------------------------------------------------- emblemas (caben en un círculo de 24)
def e_trifuerza(): return unary_union([Polygon([(0, -22), (11, -2), (-11, -2)]), Polygon([(-12, 0), (-1, 20), (-23, 20)]), Polygon([(12, 0), (23, 20), (1, 20)])])
def e_murcielago():
    P = [(0, -5), (2.5, -10), (4.5, -5), (8, -6), (10, -11), (24, -7), (21, -2), (20, 5), (14, 3), (9, 6), (5, 5), (0, 13)]; return Polygon(P+[(-x, y) for x, y in P[-2:0:-1]])
def e_rayo(): return Polygon([(6, -24), (-10, 2), (-1, 2), (-8, 24), (12, -5), (3, -5), (13, -24)])
def e_arana():
    q = [el2(0, -4, 4.5, 6), el2(0, 7, 6, 9)]
    for s in (-1, 1): q += [LineString([(s*3, -5+i*3), (s*(11+i), -14+i*7), (s*(15-abs(i-1.5)), -22+i*14)]).buffer(1.3) for i in range(4)]
    return unary_union(q)
def el2(x, y, a, b): return aff.translate(aff.scale(circle(0, 0, 1, 32), a, b, origin=(0, 0)), x, y)
def e_calavera(): return unary_union([el2(0, 2, 11, 10), sbox(-6, 9, 6, 16), *[LineString([(-18, s*14+2), (18, -s*14+2)]).buffer(2.4) for s in (-1, 1)]]).difference(unary_union([el2(-4.5, 3, 3.2, 3.6), el2(4.5, 3, 3.2, 3.6)]))
def e_corazon(): t = np.linspace(0, TAU, 60, endpoint=False); return Polygon([(16*math.sin(a)**3*1.15, -(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))*1.15) for a in t])
def e_hoja(): return unary_union([LineString([(math.cos(a)*a*1.35, math.sin(a)*a*1.35) for a in np.linspace(.6, 9.6, 60)]).buffer(1.9), LineString([(9, 9), (20, 20), (4, 15)]).buffer(1.9), LineString([(8, -11), (17, -18), (13, -4)]).buffer(1.9)])
def e_iris(n=8): return unary_union([Polygon([(math.cos(a)*22, math.sin(a)*22), (math.cos(a+.68)*22, math.sin(a+.68)*22), (math.cos(a+.55)*9, math.sin(a+.55)*9)]) for a in np.linspace(0, TAU, n, endpoint=False)])
def medallon(x, y, k, R=30):   # disco con su emblema, engastado en la plaza
    B(gold(), True).add(tr(torus(R+2, 2.6, 48, 10), x, y, 6), '#d9b45a'); D = lambda c, r=R: slab(circle(x, y, r, 48), -2, 6, c, gloss(), b=.5); E = lambda P, c, s=1, z=8.4: pl(P, 5, z, c, gloss(), .6, x, y, s*R/30)
    if k == 'tri': D('#1f6b45'); pl(e_trifuerza(), 5, 9, '#ffcf3a', gold(), 1, x, y+1, R/30)
    elif k == 'bat': D('#ffcc22'); E(e_murcielago(), '#14141c', 1.05)
    elif k == 'poke': D('#f3f3f3'); slab(circle(x, y, R, 48).intersection(sbox(x-R, y-R, x+R, y-2)), 5, 7.4, '#e2332f', gloss(), b=.5); slab(sbox(x-R, y-3, x+R, y+3), 5, 8, '#17171d', gloss(), b=.3); cil(9.5, 5, x, y, 5, '#17171d'); cil(6, 7, x, y, 5, '#ffffff')
    elif k == 'bola': B(gloss(), True).add(tr(ball(R*1.02, 40, True), x, y, 3), '#ff8a1c'); [slab(star(x+a*R/30, y+b*R/30, 5.6, 2.4, 5), 26+c, 34+c, '#d3201c', gloss(), b=.3) for a, b, c in [(-8, -8, 0), (8, -8, 0), (-8, 8, 0), (8, 8, 0)]]
    elif k == 'seta': D('#2b5fd0'); E(unary_union([el2(0, -3, 21, 17)]).intersection(sbox(-30, -30, 30, 5)), '#e5322e'); E(rrect(-10, 3, 10, 18, 5), '#ffe6c4'); [E(el2(a, b, r, r), '#ffffff', 1, 9.4) for a, b, r in [(0, -10, 6), (-15, -2, 4), (15, -2, 4)]]; [E(el2(a, 10, 1.6, 3.6), '#15151b', 1, 9.4) for a in (-4, 4)]
    elif k == 'arana': D('#c9222c'); E(e_arana(), '#101018')
    elif k == 'rayo': D('#7a1220'); pl(e_rayo(), 5, 9, '#ffd23a', gold(), 1, x, y, .95*R/30)
    elif k == 'pirata': D('#15151b'); E(e_calavera(), '#f5f1e6', 1.05); E(el2(0, -7, 15, 3), '#e2b64a', 1.05, 9.6); E(unary_union([el2(0, -9, 9, 7)]), '#efc75c', 1.05, 9.8); E(sbox(-9, -10, 9, -7), '#c8262c', 1.05, 10.4)
    elif k == 'creeper': D('#2f3a2c'); [slab(sbox(x-19+i*7.6, y-19+j*7.6, x-19+i*7.6+7.4, y-19+j*7.6+7.4), 5, 7.6, jit('#58b84a', .28), gloss(), b=.3) for i in range(5) for j in range(5)]; E(unary_union([sbox(-12, -10, -4, -2), sbox(4, -10, 12, -2), sbox(-4, -2, 4, 8), sbox(-8, 2, 8, 12), sbox(-8, 10, -4, 16), sbox(4, 10, 8, 16)]), '#101410', 1, 9)
    elif k == 'alma': D('#0e0e14'); pl(e_corazon(), 5, 8.4, '#ff2a3a', glow(1.6), .6, x, y, 1.02*R/30)
    elif k == 'iris': D('#e9edf2'); E(e_iris(), '#3c4654', 1.08)
    elif k == 'hoja': D('#9aa3b0'); pl(e_hoja(), 5, 8.4, '#2c313c', metal(), .6, x, y, 1.02*R/30)
# ---------------------------------------------------------------- vehículos y máquinas
def rueda(x, y, r=11, w=8, c='#17181d'): B(mat('goma', .8), True).add(tr(tr(cyl(r, w, 20, 1.5), 0, 0, -w/2, tilt=('X', math.pi/2)), x, y, r), c)
def delorean():   # coche de acero que viaja en el tiempo (morro a la derecha)
    ac = '#c3c9d0'; [rueda(a, s*29) for a in (-38, 40) for s in (-1, 1)]; m = metal()
    B(m).add(tr(prism(Polygon([(-62, -29), (52, -29), (65, -23), (67, 0), (65, 23), (52, 29), (-62, 29)]), 0, 15, 3), 0, 0, 7), ac); slab(Polygon([(-60, -27), (50, -27), (63, -21), (63, 21), (50, 27), (-60, 27)]), 21, 23, '#9aa2ab', m, b=1)
    B(m).add(tr(cbox(50, 47, 13, 5), -8, 0, 22), '#b8bfc7'); B(mat('luna', .08, coat=1)).add((np.array([(17, -22, 34), (17, 22, 34), (36, 25, 23), (36, -25, 23)]), [[0, 1, 2, 3]]), '#16202c'); [B(mat('luna', .08, coat=1)).add(tr(cbox(34, 3, 9, 1), -6, s*24.5, 25), '#16202c') for s in (-1, 1)]
    [caja_(3, 40, 3, -36+i*5, 0, 24+(4-abs(i))*1.2, '#2a2e36', metal(), .6) for i in range(5)]; [B(metal(), True).add(tr(tr(lathe([(8, 0), (9, 12), (6, 16), (6, 6)], 16), tilt=('Y', -.7)), -54, s*13, 20), '#6b7078') for s in (-1, 1)]
    B(glow(2.2), True).add(tube([(-60, -27, 22), (20, -27, 26), (40, -26, 24), (64, -18, 21), (66, 0, 20), (64, 18, 21), (40, 26, 24), (20, 27, 26), (-60, 27, 22)], 1.5, 8), '#5fd0ff'); cil(7, 18, -50, 0, 22, '#e8ecf0'); B(gold(), True).add(tr(ball(4, 10), -50, 0, 41), '#ff9a3a')
    [luzpieza(3, 12, 5, -63, s*19, 13, '#ff2a20', 3) for s in (-1, 1)]; [luzpieza(3, 9, 4, 66, s*15, 13, '#fff3c8', 3) for s in (-1, 1)]; [B(m).add(tr(tr(cbox(34, 24, 2.4, 1), tilt=('X', s*-1.0)), -6, s*30, 40), ac) for s in (-1, 1)]   # puertas de ala abiertas
def cabina():   # cabina azul más grande por dentro
    az = '#1c4aa8'; caja_(50, 50, 6, 0, 0, 0, '#16397f', wood()); caja_(44, 44, 78, 0, 0, 5, az, wood(), 2)
    for r in range(4):
        def lado():
            caja_(38, 4, 9, 0, 22, 72, '#0f1a30', gloss(), .8); words('POLICE BOX', 0, 24.6, 6.4, 74, 1, '#ffffff', SANS, emit=1.2) if False else [luzpieza(1.6, .8, 4.4, -13+i*3, 24.2, 74.4, '#ffffff', 1.4, .2) for i in range(10) if i != 6]
            for s in (-1, 1):
                luzpieza(11, 1, 14, s*8.5, 22.4, 54, '#fff2c4', 1.5, .3); [caja_(1, 1.6, 14, s*8.5+q, 22.8, 54, az, wood(), .2) for q in (-2, 2)]; caja_(11, 1.6, 1, s*8.5, 22.8, 60.5, az, wood(), .2)
                [caja_(12, 1.6, 13, s*8.5, 22.6, z, '#173f92', wood(), 1.2) for z in (8, 24, 39)]
            caja_(1.6, 2, 66, 0, 22.8, 6, '#123273', wood(), .4)
        grupo(lado, 0, 0, 0, r*math.pi/2)
    caja_(46, 46, 4, 0, 0, 82, az, wood()); caja_(36, 36, 5, 0, 0, 85, '#2354ba', wood()); caja_(24, 24, 4, 0, 0, 89, '#2a5fcb', wood()); cil(4, 6, 0, 0, 92, '#c9d4e2', metal()); B(glow(4), True).add(tr(ball(4, 12), 0, 0, 101), '#dff4ff')
def caza():   # caza rebelde de cuatro alas en aspa (morro hacia arriba)
    bl = '#d9d6cc'; ro = '#b93326'; m = mat('chapa', .55, noise=.12, nscale=5, bump=.12)
    B(m).add(tr(prism(Polygon([(-11, 40), (-12, 0), (-7, -58), (-3.5, -96), (3.5, -96), (7, -58), (12, 0), (11, 40)]), 0, 17, 5), 0, 0, 16), bl); pl(Polygon([(-5, -95), (5, -95), (6.6, -66), (-6.6, -66)]), 32, 33.6, ro, m)
    B(mat('luna', .08, coat=1), True).add(tr((ball(1, 20)[0]*np.array([8, 17, 9]), ball(1, 20)[1]), 0, -14, 31), '#1c2430'); [caja_(1.4, 30, 2, a, -14, 38-abs(a)*.6, bl, m, .4) for a in (-3.5, 3.5)]; cil(6.4, 6, 0, 14, 30, '#e8ecf0'); B(gloss(), True).add(tr(ball(6.4, 16, True), 0, 14, 36), '#3f74c9')
    for s in (-1, 1):
        for q, z in ((-1, 8), (1, 26)):
            ang = q*.13*s; P = Polygon([(10, -4), (80, 8), (80, 30), (10, 38)]); P = aff.scale(P, s, 1, origin=(0, 0)); P = aff.translate(P, 0, q*6); G = prism(P, 0, 3.4, 1); B(m).add(tr(tr(G, tilt=('Y', -ang)), 0, 0, z), bl); G = prism(aff.translate(aff.scale(sbox(46, 5, 58, 31), s, 1, origin=(0, 0)), 0, q*6), 3, 4, .4); B(m).add(tr(tr(G, tilt=('Y', -ang)), 0, 0, z), ro)
            zz = z+q*9; B(metal(), True).add(tube([(s*80, 38+q*6, zz+2), (s*80, -44+q*6, zz+2)], 2.3, 8, 1.4), '#8d9299'); B(gloss(), True).add(tr(ball(2.8, 10), s*80, -46+q*6, zz+2), ro); B(m, True).add(tr(tr(lathe([(8, 0), (8.4, 30), (6.6, 34), (6, 28)], 20), tilt=('X', -math.pi/2)), s*20, 14+q*6, z+4+q*2), '#b8b5aa'); B(glow(3), True).add(tr(tr(cyl(5.6, 2, 18, .5), tilt=('X', -math.pi/2)), s*20, 45+q*6, z+4+q*2), '#ff8a5a')
def batmovil():   # coche negro con aletas de murciélago (morro hacia abajo)
    ne = '#16171f'; [rueda(s*25, a, 12, 11) for a in (-42, 40) for s in (-1, 1)]; m = mat('negro', .2, metal=.4, coat=1)
    P = [(0, 78), (9, 74), (22, 52), (25, 20), (20, 6), (26, -14), (28, -44), (34, -84), (20, -66), (12, -58), (0, -62)]; B(m).add(tr(prism(Polygon(P+[(-x, y) for x, y in P[-2:0:-1]]), 0, 16, 4), 0, 0, 8), ne)
    el(0, -6, 24, 15, 27, 12, '#0c1018', mat('luna', .08, coat=1)); caja_(2, 52, 3, 0, -6, 33, ne, m, .6); [B(m).add(tr((np.array([(s*20, -40, 24), (s*28, -86, 24), (s*25, -88, 48), (s*21, -52, 27)]), [[0, 1, 2, 3], [3, 2, 1, 0]])), '#22242e') for s in (-1, 1)]
    B(metal(), True).add(tr(tr(lathe([(10, 0), (12, 12), (9, 14), (8, 4)], 20), tilt=('X', math.pi/2)), 0, -58, 20), '#5a5d66'); B(glow(4), True).add(tr(tr(cyl(8, 2, 18, .4), tilt=('X', math.pi/2)), 0, -64, 20), '#ff8a2a'); [luzpieza(9, 3, 3, s*12, 70, 16, '#fff1b0', 3, .5, s*-.4) for s in (-1, 1)]; pl(e_murcielago(), 24, 26, '#ffcc22', gloss(), .4, 0, 42, .55)
def landspeeder():   # coche flotante del desierto (morro a la derecha)
    c = '#c26a45'; m = mat('chapa', .55, noise=.12, nscale=5, bump=.12); P = [(66, 0), (60, 18), (36, 30), (-46, 30), (-56, 20)]; B(m).add(tr(prism(Polygon(P+[(x, -y) for x, y in P[:0:-1]]), 0, 13, 5), 0, 0, 12), c); el(-4, 0, 24, 24, 19, 5, '#3a2a22'); [caja_(13, 14, 9, -10, s*9, 22, '#5a4030', cloth(), 3) for s in (-1, 1)]; B(glass()).add(tr(tr(cbox(3, 34, 12, 1), tilt=('Y', .5)), 16, 0, 24), '#ffffff')
    for x, y, z in [(-48, -24, 24), (-48, 24, 24), (-50, 0, 36)]: B(metal(), True).add(tr(tr(lathe([(8, 0), (10, 8), (10, 28), (7, 36), (5, 30)], 20), tilt=('Y', math.pi/2)), x-14, y, z), '#a9abb0'); B(m, True).add(tr(tr(lathe([(10.6, 12), (10.6, 20)], 20, False), tilt=('Y', math.pi/2)), x-14, y, z), c)
def coche(c='#e85fa8'):   # coche familiar de dibujos (morro a la derecha), con la antena doblada
    [rueda(a, s*27, 10) for a in (-34, 36) for s in (-1, 1)]; caja_(124, 56, 18, 0, 0, 8, c, gloss(), 7); caja_(62, 47, 15, -8, 0, 25, '#22303f', mat('luna', .08, coat=1), 6); caja_(50, 45, 4, -9, 0, 38, c, gloss(), 3); [luzpieza(3, 9, 5, 61, s*19, 15, '#fff1b0', 2) for s in (-1, 1)]; [luzpieza(3, 9, 5, -61, s*19, 15, '#ff3a2a', 2) for s in (-1, 1)]; B(metal(), True).add(tube([(34, -20, 26), (30, -22, 44), (40, -26, 58), (34, -30, 72)], .9, 6), '#c9d0d8'); [caja_(28, 3, 1.4, 40, s*8, 26, shade_(c), gloss(), .5) for s in (-1, 1)]
def shade_(c, k=.72): return lin(c)*k
def tubo_verde(r=30, h=34, c='#2fb344'): B(gloss(), True).add(lathe([(r-3, 0), (r-3, h-16), (r+4, h-15), (r+4, h-1), (r+2, h), (r-6, h), (r-7, h-2), (r-7, h-24)], 40, False), c); cil(r-7, 3, 0, 0, max(1, h-28), '#06140a'); B(gloss(), True).add(tr(torus(r+4.2, .9, 40, 6), 0, 0, h-9), '#8df09a')
def bloque(k='?', s=30):   # bloques de plataformas
    if k == '?': caja_(s, s, s, 0, 0, 0, '#ffb81f', gloss(), 2.4); [cil(1.7, 1.4, a*s*.38, b*s*.38, s-.4, '#a8620c') for a in (-1, 1) for b in (-1, 1)]; words('?', 0, 0, s*.86, s-.4, 2, '#fffbe8', SANS)
    elif k == 'l': [caja_(s/2-1, s/3-1, s, (i-.5+(.5 if j % 2 else 0)*0)*s/2, (j-1)*s/3, 0, jit('#c9622e', .1), stone(), 1.6) for i in range(2) for j in range(3)]
    elif k == 'd': caja_(s, s, s, 0, 0, 0, '#c08a5a', gloss(), 2.4); [cil(1.7, 1.4, a*s*.38, b*s*.38, s-.4, '#7a4a26') for a in (-1, 1) for b in (-1, 1)]
def setita(c='#e5322e', r=17):
    B(gloss(), True).add(lathe([(r*.55, 0), (r*.62, r*.5), (r*.5, r*.8)], 24), '#ffe6c4'); B(gloss(), True).add(tr(lathe([(r*.7, 0), (r, r*.16), (r*.98, r*.5), (r*.72, r*.9), (r*.3, r*1.08), (.5, r*1.12)], 36), 0, 0, r*.7), c)
    for a in np.linspace(.4, TAU+.4, 5)[:-1]: q = ball(r*.26, 12); B(gloss(), True).add(tr(q, math.cos(a)*r*.72, math.sin(a)*r*.72, r*1.28), '#ffffff')
    B(gloss(), True).add(tr((ball(1, 20)[0]*np.array([r*.4, r*.4, r*.2]), ball(1, 20)[1]), 0, 0, r*1.72), '#ffffff')
def cubo_corazon(s=34):   # cubo de pruebas con un corazón
    caja_(s*.86, s*.86, s*.9, 0, 0, s*.05, '#8d96a2', gloss(), 2); [caja_(s*.34, s*.34, s, a*s*.33, b*s*.33, 0, '#d5dbe2', gloss(), 3.4) for a in (-1, 1) for b in (-1, 1)]; cil(s*.27, 1.6, 0, 0, s*.94, '#eef1f4'); pl(e_corazon(), s*.94+1, s*.94+3, '#ff6fa8', gloss(), .4, 0, 0, s*.0095)
def torreta():   # huevo blanco con un ojo rojo
    [caja_(3, 3, 14, a, b, 0, '#22262e', metal(), .8) for a, b in [(-8, 7), (8, 7), (0, -9)]]; el(0, 0, 25, 11, 9, 17, '#f4f6f8', gloss()); [el(s*11, 0, 24, 4, 7, 14, '#dfe4ea', gloss()) for s in (-1, 1)]; B(glow(5), True).add(tr(ball(3, 12), 0, 7.6, 30), '#ff2a20')
def casa_pina():   # casa con forma de piña: se mira de frente, tumbada
    a, h = 44, 104; prof = [(a*.72, 0), (a*.92, 14), (a, 38), (a*.93, 62), (a*.7, 84), (a*.34, h-6), (a*.2, h)]; B(mat('pina', .6, noise=.2, nscale=5), True).add(lathe(prof, 40), '#f4a321')
    from numpy import interp; R = lambda z: float(interp(z, [p[1] for p in prof], [p[0] for p in prof]))+.6
    for s in (-1, 1):
        for i in range(12): B(mat('pina2', .7), True).add(tube([(math.cos(i*TAU/12+s*z*.017)*R(z), math.sin(i*TAU/12+s*z*.017)*R(z), z) for z in np.linspace(2, h-6, 16)], 1.5, 6), '#c46a10')
    for i in range(26): q = i*2.4; l = 18+26*(1-i/26); t = .95*(1-i/30); B(leaf(), True).add(tube(cur([(math.cos(q)*4, math.sin(q)*4, h-4), (math.cos(q)*l*.5, math.sin(q)*l*.5, h+18), (math.cos(q)*l*(1.1*t+.2), math.sin(q)*l*(1.1*t+.2), h+30*(1.3-t))]), 4.6, 6, .8), pick(['#3f9a3a', '#2f7f32', '#58b84a']))
    def frente(): B(metal(), True).add(tr(lathe([(15, 0), (15, 3), (12, 4)], 28), 0, 0, 0), '#6f7f96'); caja_(22, 13, 3, 0, 8, 0, '#6f7f96', metal(), 1); cil(10, 5, 0, 0, 0, '#4a86c8'); cil(2.4, 7, 0, 0, 0, '#8a97a8', metal())
    def ojo(r): B(metal(), True).add(torus(r, 2.6, 28, 8), '#5f86c8'); cil(r-1, 2, 0, 0, -1, '#9fe0ff', mat('luna', .08, coat=1)); [cil(1, 3, math.cos(b)*r, math.sin(b)*r, 1, '#dfe8f2') for b in np.linspace(0, TAU, 7)[:-1]]
    V = [(0, 16, frente, ()), (-.62, 44, ojo, (9,)), (.55, 68, ojo, (8,))]
    for an, z, f, k in V:
        old = {k_: len(b.V) for k_, b in BS_().items()}; f(*k); ang = math.pi/2+an; T = np.array(Matrix_(ang))
        for k_, b in BS_().items():
            for i in range(old.get(k_, 0), len(b.V)): b.V[i] = b.V[i] @ T.T+np.array([math.cos(ang)*R(z), math.sin(ang)*R(z), z]); b.Nr[i] = b.Nr[i] @ T.T
def BS_(): return kit.BS
def Matrix_(ang):   # eje z de la pieza → hacia fuera, y de la pieza → hacia abajo
    o = np.array([math.cos(ang), math.sin(ang), 0]); ab = np.array([0, 0, -1.]); x = np.cross(ab, o); return np.stack([x, ab, o], 1)
def moai():   # casa de piedra con cara
    c = '#4f7f96'; caja_(52, 44, 96, 0, 0, 0, c, stone(), 7); caja_(15, 16, 34, 0, 24, 40, '#5b8da5', stone(), 5); caja_(54, 14, 9, 0, 20, 70, '#456f84', stone(), 3); [cil(9, 3, 0, 0, 0, c) for _ in range(0)]; [luzpieza(12, 2, 12, s*14, 23, 56, '#a8ecff', .9, 4) for s in (-1, 1)]; [caja_(9, 20, 40, s*29, 0, 34, '#456f84', stone(), 4) for s in (-1, 1)]; caja_(20, 4, 26, 0, 22, 2, '#7a4b2c', wood(), 2)
def roca_estrella(): B(mat('roca2', .85, noise=.25, nscale=4), True).add(lathe([(34, 0), (33, 12), (26, 26), (13, 34), (1, 36)], 32), '#a8643a'); B(metal(), True).add(tube([(0, 0, 34), (0, 0, 54)], 1.6, 8), '#d9b45a'); B(metal(), True).add(tube([(-13, 0, 54), (13, 0, 54)], 1.4, 8), '#d9b45a'); [B(metal(), True).add(tube([(a, -5, 54), (a, 5, 54)], 1.1, 6), '#d9b45a') for a in (-11, 0, 11)]
def coral(c='#ff6f8f', n=7, R=20):
    for i in range(n): a = i*TAU/n+RNG.uniform(-.3, .3); l = R*RNG.uniform(.7, 1.2); P = [(0, 0, 0), (math.cos(a)*l*.4, math.sin(a)*l*.4, 14), (math.cos(a)*l*.8, math.sin(a)*l*.8, 30)]; B(mat('coral', .7, noise=.1), True).add(tube(cur(P), 3.6, 8, 2.4), c); [B(mat('coral', .7, noise=.1), True).add(tube([P[1], (P[1][0]+math.cos(a+s)*l*.4, P[1][1]+math.sin(a+s)*l*.4, 30)], 2.6, 7, 2), c) for s in (-.9, .9)]
def rosquilla(R=40, r=20):   # rosquilla gigante con glaseado rosa
    B(mat('masa', .7, noise=.12, nscale=4), True).add(tr(torus(R, r, 72, 20), 0, 0, r), '#d99a4e'); n, k = 120, 14; V, F = [], []
    for i in range(n):
        a = i*TAU/n; w = 1.12+.2*math.sin(a*9+1)+.1*math.sin(a*17); 
        for j in range(k): b = math.pi/2+(j/(k-1)*2-1)*w; V.append(((R+(r+1.8)*math.cos(b))*math.cos(a), (R+(r+1.8)*math.cos(b))*math.sin(a), r+(r+1.8)*math.sin(b)))
    F = [[i*k+j+1, ((i+1) % n)*k+j+1, ((i+1) % n)*k+j, i*k+j] for i in range(n) for j in range(k-1)]; B(gloss(), True).add((np.array(V), [f[::-1] for f in F]), '#ff7fb8')
    for i in range(90): a, b = RNG.uniform(0, TAU), math.pi/2+RNG.uniform(-.85, .85); x, y, z = (R+(r+2.6)*math.cos(b))*math.cos(a), (R+(r+2.6)*math.cos(b))*math.sin(a), r+(r+2.6)*math.sin(b); B(gloss()).add(tr(cbox(7, 2.4, 2, .8), x, y, z-1, rot=RNG.uniform(0, 3)), RNG.choice(['#fff36b', '#6fe0ff', '#ffffff', '#8cff8a', '#ff4f5f', '#b58cff']))
def sofa(w=92, c='#c9702f'): caja_(w, 40, 15, 0, 0, 0, c, cloth(), 5); caja_(w+4, 13, 30, 0, -17, 0, c, cloth(), 5); [caja_(13, 44, 23, s*(w/2-3), 0, 0, c, cloth(), 5) for s in (-1, 1)]; n = 3; [caja_((w-24)/n-1.5, 25, 8, (i-(n-1)/2)*(w-24)/n, 5, 13, jit(c, .06), cloth(), 4) for i in range(n)]
def tele(): caja_(46, 26, 16, 0, 0, 0, '#7a4a2c', wood()); caja_(42, 24, 34, 0, 0, 16, '#6b4fa0', gloss(), 5); luzpieza(28, 2, 22, -4, -12.4, 22, '#a8ecff', 1.4, 1); [B(metal(), True).add(tube([(0, 0, 50), (s*15, -4, 74)], .9, 6), '#c9d0d8') for s in (-1, 1)]
def bidon(c='#3aa84a'): barrel(0, 0, 14, 32, 0, '#e0c020') if False else B(gloss(), True).add(lathe([(13, 0), (14, 3), (13, 6), (13, 26), (14, 29), (13, 32), (11, 32), (11, 30)], 24), c); cil(11, 2, 0, 0, 28, '#ffd21f'); [slab(sector(0, 0, 3, 9.5, a, a+TAU/6, 8), 29, 31, '#15151b', gloss(), b=.2) for a in (0, TAU/3, 2*TAU/3)]; cil(1.9, 2, 0, 0, 29.4, '#15151b')
def casa_domo(r=42):   # vivienda de adobe del desierto
    ad = mat('adobe', .9, noise=.18, nscale=4, bump=.3); B(ad, True).add(lathe([(r+4, 0), (r+3, 12), (r, 20), (r*.86, r*.62), (r*.55, r*.88), (r*.2, r*.98), (.5, r)], 48), '#ddbf92'); B(ad).add(tr(cbox(30, 24, 34, 6), 0, r-2, 0), '#d2b286'); caja_(17, 3, 25, 0, r+10, 0, '#241a14', gloss(), 5); [cil(6, 7, a, b, r*.74, '#c4a478', ad) for a, b in [(-16, -10), (18, -4)]]; B(metal(), True).add(tube([(6, -14, r*.8), (6, -14, r+26)], 1.2, 6), '#8d8a84')
def vaporador(): m = metal(); B(m, True).add(lathe([(12, 0), (9, 5), (5, 8), (5, 44), (8, 46), (8, 58), (4, 62), (3, 76), (.6, 80)], 16), '#b9b2a6'); [caja_(26, 3, 5, 0, 0, z, '#8d867a', m, .8, a) for z, a in ((22, 0), (34, 1.57), (50, .8))]; [caja_(4, 9, 16, math.cos(a)*9, math.sin(a)*9, 12, '#a39c90', m, 1, a) for a in (.5, 2.6, 4.7)]
def droide_barril(): B(gloss(), True).add(tr(lathe([(12, 0), (13, 2), (13, 25), (12.4, 26)], 28), 0, 0, 6), '#eef1f5'); B(metal(), True).add(tr(ball(12.6, 28, True), 0, 0, 31), '#c3cad3'); [slab(sector(0, 0, 5, 10.6, a, a+.55, 6), 36, 40.5, '#2f62c4', gloss(), b=.3) for a in np.linspace(0, TAU, 7)[:-1]]; [caja_(7, 14, 30, s*15.5, 0, 2, '#e6eaef', gloss(), 2) for s in (-1, 1)]; [caja_(6, 2, 7, a, 12.6, z, '#2f62c4', gloss(), .6) for a, z in ((-5, 12), (5, 20), (4, 10))]; B(glow(4), True).add(tr(ball(2.2, 10), 2, 10, 38), '#ff4a3a')
def droide_oro():
    g = gold(); c = '#e2b23c'; [B(g, True).add(tube([(0, s*5, 0), (0, s*5, 22)], 4, 10), c) for s in (-1, 1)]; el(0, 0, 31, 8, 11, 12, c, g); [B(g, True).add(tube(cur([(0, s*12, 38), (5, s*17, 30), (15, s*13, 30)]), 3, 9), c) for s in (-1, 1)]; el(1, 0, 49, 6.6, 6, 7.4, c, g); [B(glow(3), True).add(tr(ball(1.6, 8), 6.6, s*2.6, 51), '#fff3c0') for s in (-1, 1)]
def espada_maestra(h=1):   # clavada en su pedestal, inclinada hacia quien mira
    ac = '#e4ecf6'; B(metal()).add(tr(prism(Polygon([(-6, 0), (6, 0), (6, 46), (-6, 46)]), 0, 2.4, 1), 0, 0, 0), ac)
def espada_vert():   # vertical: hoja, guarda alada morada y empuñadura
    B(mat('hoja', .15, metal=1)).add(tr(cbox(11, 3.4, 58, 1), 0, 0, 0), '#e8f1fb'); caja_(3, 4, 56, 0, 0, 0, '#a9c4e0', metal(), .6); m = gloss()
    [B(m, True).add(tube(cur([(0, 0, 58), (s*12, 0, 60), (s*20, 0, 54), (s*25, 0, 46)]), 4.4, 9, 1.4), '#4a3fb0') for s in (-1, 1)]; caja_(12, 7, 9, 0, 0, 55, '#4a3fb0', m, 2); B(gold(), True).add(tr(tr(cyl(3.4, 3, 14, 1), tilt=('X', -math.pi/2)), 0, 2, 60), '#ffcf3a'); B(cloth(), True).add(tr(cyl(2.8, 22, 12, 1), 0, 0, 63), '#2f8a5a'); caja_(9, 6, 7, 0, 0, 84, '#4a3fb0', m, 2)
def cofre(): caja_(40, 28, 17, 0, 0, 0, '#8a4b22', wood()); B(wood(), True).add(tr(tr(lathe([(14, -19), (14, 19)], 24), tilt=('Y', math.pi/2)), 0, 0, 16), '#9c5828'); [caja_(5, 30, 17.6, a, 0, 0, '#e2b64a', gold(), 1) for a in (-16, 0, 16)]; [B(gold(), True).add(tr(tr(torus(14.4, 1.8, 28, 6), tilt=('Y', math.pi/2)), a, 0, 16), '#e2b64a') for a in (-16, 0, 16)]; caja_(9, 4, 9, 0, 15, 12, '#ffd76a', gold(), 1)
def rupia(c='#35d36a', s=1): P = Polygon([(0, -15), (8, -8), (8, 8), (0, 15), (-8, 8), (-8, -8)]); B(mat('gema', .05, coat=1, emit=.35)).add(tr(prism(P, 0, 7, 5), 0, 0, 3), c); pl(aff.scale(P, .5, .6), 9, 11.4, mix(c, '#ffffff', .55), mat('gema', .05, coat=1, emit=.35), .8)
def pokebola(r=13, c='#e2332f'): B(gloss(), True).add(tr(ball(r, 28), 0, 0, r), '#f4f4f4'); q = ball(r+.5, 36); V = q[0]; B(gloss(), True).add(tr(tr(ball(r+.45, 32, True), tilt=('X', .6)), 0, 0, r), c); B(gloss(), True).add(tr(tr(torus(r+.3, 1.5, 36, 8), tilt=('X', .6)), 0, 0, r), '#17171d'); o = np.array([0, math.cos(.6), math.sin(-.6)*-1]); B(gloss(), True).add(tr(tr(cyl(4.2, 2.4, 18, .6), tilt=('X', .6-math.pi/2)), 0, r*.86, r+r*.58), '#17171d'); B(gloss(), True).add(tr(tr(cyl(2.7, 3.6, 16, .6), tilt=('X', .6-math.pi/2)), 0, r*.86, r+r*.58), '#ffffff')
def mc(k, s=30):   # cubo del mundo de bloques, con su textura de 6×6 por arriba
    T = {'hierba': '#6fb545', 'tierra': '#8a5f3c', 'piedra': '#8b8f94', 'roca': '#7d8084', 'tabla': '#b98a52', 'tronco': '#5a4128', 'hoja': '#3f8a34', 'agua': '#3a6fe0', 'arena': '#e3d39c', 'obs': '#241a38', 'diam': '#8b8f94', 'red': '#8b8f94', 'oro': '#8b8f94', 'tnt': '#d8402c', 'nieve': '#f2f6fa', 'crea': '#58b84a', 'horno': '#7d8084'}[k]
    caja_(s-.4, s-.4, s, 0, 0, 0, {'hierba': '#7a5636', 'tabla': '#a87a44'}.get(k, T), stone(), .6); n = 6; q = s/n; e = {'diam': '#5ff0ea', 'red': '#ff2a20', 'oro': '#ffd83a'}.get(k)
    for i in range(n):
        for j in range(n):
            c = jit(T, .16)
            if e and (i*7+j*5+i*j) % 5 == 0 and 0 < i < 5 and 0 < j < 5: c = lin(e)
            if k == 'tnt' and 1 <= j <= 4: c = jit('#efe6da', .06)
            if k == 'tronco' and 0 < i < 5 and 0 < j < 5: c = jit('#b8925c' if (min(i, j, 5-i, 5-j) % 2) else '#a07a48', .05)
            B(gloss() if e and (i*7+j*5+i*j) % 5 == 0 else stone()).add(tr(cbox(q-.1, q-.1, 1.2+RNG.uniform(0, .5), .2), -s/2+(i+.5)*q, -s/2+(j+.5)*q, s-.6), c)
    if k == 'tnt': words('TNT', 0, 0, s*.42, s+1, .6, '#15151b', MONO)
def mesa_crafteo(s=144):
    caja_(s, s, 26, 0, 0, 0, '#8a5a30', wood(), 2); n = 12; q = s/n
    for i in range(n):
        for j in range(n): b = min(i, j, n-1-i, n-1-j); B(wood()).add(tr(cbox(q-.3, q-.3, 2, .3), -s/2+(i+.5)*q, -s/2+(j+.5)*q, 25), jit('#5f3d1f' if b == 0 else '#c89a5e' if b > 1 else '#a87a44', .1))
def horno(): mc('horno'); caja_(20, 3, 18, 0, 14.4, 4, '#2a2c30', stone(), .5); luzpieza(14, 2, 8, 0, 15.4, 5, '#ff9a2a', 4, .5)
def creeper():
    g = lambda w, d, h, x, y, z: [B(stone()).add(tr(cbox(w/3, d/3, h, .3), x+(i-1)*w/3, y+(j-1)*d/3, z), jit('#58b84a', .2)) for i in range(3) for j in range(3)]
    [g(10, 9, 13, s*5.4, q*8, 0) for s in (-1, 1) for q in (-1, 1)]; g(19, 11, 24, 0, 0, 13); g(24, 24, 23, 0, 1, 37); [caja_(a, 1.2, b, x, 13.2, z, '#101410', stone(), .1) for a, b, x, z in [(5, 5, -5.5, 48), (5, 5, 5.5, 48), (4.4, 8, 0, 40), (4, 7, -4, 38), (4, 7, 4, 38)]]
def moneda_gigante(r=34):   # moneda de un centavo del tamaño de un coche
    co = mat('cobre', .32, metal=1, noise=.14, nscale=5); B(co, True).add(lathe([(r, 0), (r, 6), (r-1, 7.4), (r-4, 7.4), (r-5, 5.6)], 56), '#c9763a'); slab(circle(0, 0, r-4.6, 56), 4, 5.6, '#b0602c', co, b=.2); pf = Polygon([(-6, 16), (-10, 10), (-9, 4), (-12, 1), (-9, -2), (-10, -8), (-4, -16), (6, -17), (12, -9), (11, 2), (7, 8), (12, 17)]); pl(pf, 5, 9, '#c9763a', co, 2, 1, 0, r/34*1.05); [words(q, x, y, 5.4, 5.6, 1.6, '#c9763a', SANS, metal_=1, rough=.35) for q, x, y in [('1939', r*.5, r*.42)]]
def carta_gigante(w=46, h=66):   # carta de comodín
    caja_(w, h, 4, 0, 0, 0, '#f7f3e6', gloss(), 1.6); slab(rrect(-w/2+4, -h/2+4, w/2-4, h/2-4, 3).difference(rrect(-w/2+5.4, -h/2+5.4, w/2-5.4, h/2-5.4, 2)), 3.6, 4.8, '#6a2f9a', gloss(), b=.2); el(0, -2, 4, 11, 13, 3, '#f6f2ea', gloss()); [pl(Polygon([(0, -12), (-14+s*0, -25), (s*17, -19), (s*13, -5)]), 4, 7, c, gloss(), .6) for s, c in ((-1, '#3f9a3a'), (1, '#6a2f9a'))]; [cil(2.2, 3, x, y, 5, '#ffd23a', gold()) for x, y in ((-16, -19), (17, -19))]; B(gloss(), True).add(tube(cur([(-8, 1, 7.4), (0, 8, 7.6), (8, 1, 7.4)]), 1.5, 7), '#c8222c'); [el(s*4, -5, 6.8, 2, 2.6, 1, '#15151b', gloss()) for s in (-1, 1)]; [words('J', x, y, 9, 4, 1, '#6a2f9a', SANS, rot=r_) for x, y, r_ in ((-w/2+9, -h/2+11, 0), (w/2-9, h/2-11, math.pi))]
def tronco_entreno(): B(wood(), True).add(lathe([(13, 0), (13, 60), (12, 62), (.5, 63)], 20), '#a8794a'); [B(cloth(), True).add(tr(torus(13.4, 2.6, 28, 8), 0, 0, z), '#e6dcc4') for z in (26, 31, 36, 48)]; [caja_(9, 9, 1.2, 0, 0, 63, '#d8322c', gloss(), .4) for _ in range(1)]; slab(circle(0, 0, 9, 28).difference(circle(0, 0, 6, 28)), 62, 64, '#d8322c', gloss(), b=.2)
def puesto_ramen():   # barra de fideos con farolillos y cortinillas; el mostrador mira hacia abajo
    caja_(150, 74, 8, 0, 0, 0, '#6b4522', wood()); caja_(150, 12, 40, 0, -32, 6, '#8a5a30', wood()); caja_(144, 20, 32, 0, 24, 6, '#b98448', wood()); caja_(150, 26, 4, 0, 26, 37, '#d8a868', wood(), 1.5)
    for i in range(9): B(wood()).add(tr(tr(cbox(17.4, 72, 5, 1.4), tilt=('X', .13)), -72+i*18, -10, 74), jit('#2f4a6b' if i % 2 else '#385a80', .06))
    for i in range(5): B(cloth()).add(tr(tr(cbox(26, 2, 22, .6), tilt=('X', -.75)), -56+i*28, 26, 72), '#f5efe0'); words('一楽'[i % 2] if False else 'ラーメン！'[i], -56+i*28, 33, 15, 81, 1, '#c8262c', JP)
    for a in (-70, 70): B(glow(1.5), True).add(tr((ball(1, 20)[0]*np.array([11, 11, 14]), ball(1, 20)[1]), a, 40, 58), '#ff5a3a'); cil(5, 3, a, 40, 71, '#15151b')
    for a in (-42, 0, 42): B(gloss(), True).add(tr(lathe([(5, 0), (10, 7), (11, 9), (10, 9), (9, 7)], 24), a, 34, 41), '#e8e2d2'); cil(9, 1, a, 34, 48, '#e2a24a'); cil(3.4, 1.4, a-3, 33, 48.6, '#ffffff'); cil(1.4, 1.8, a-3, 33, 48.6, '#ff7fb0'); el(a+4, 36, 49.6, 3.4, 2.4, 1, '#ffd23a')
    [cz.stool(a, 58, '#c8262c') for a in (-42, 0, 42)]
# ---------------------------------------------------------------- lo que abre cada minijuego
def escenario():   # tablado de festival: pista de notas, altavoces, focos y guitarra
    slab(rrect(-104, -78, 104, 62, 10), 0, 16, '#2a1f4a', gloss(), b=3); slab(rrect(-98, -72, 98, 56, 8), 15, 18, '#3a2c66', wood(), b=.6); [luzpieza(190, 2.4, 2, 0, y, 17.4, c, 2.6, .4) for y, c in ((52, '#ff4fd0'), (-68, '#4fe0ff'))]
    ca = ['#4fe07a', '#ff4a5a', '#ffd83a', '#3fa8ff']; slab(Polygon([(-26, -50), (26, -50), (44, 58), (-44, 58)]), 17, 19.6, '#0d0d18', gloss(), b=.4)
    for i in range(4):
        u0, u1 = -19.5+i*13, -33+i*22; [B(glow(2.6)).add(tr(cbox(8+4*t, 6+3*t, 3, 1), u0+(u1-u0)*t, -46+100*t, 19.4), ca[i]) for t in [(.1, .5), (.32, .74), (.2,), (.44, .62)][i]]; cil(8.4, 3, u1*.96, 48, 19.4, '#15151f'); B(glow(2.2), True).add(tr(torus(8.6, 1.5, 28, 8), u1*.96, 48, 22), ca[i])
    for s in (-1, 1):
        caja_(34, 26, 58, s*80, -58, 16, '#17171f', gloss(), 3)
        def cono(r): B(gloss(), True).add(lathe([(r, 0), (r, 2.6), (r*.86, 2.6), (r*.4, .6), (r*.34, 2), (.4, 3)], 28), '#3c3f4c')
        for zz, r in ((30, 11), (56, 8)): inclina(lambda r=r: cono(r), s*80, -44.6, zz, math.pi/2)
        cil(12, 2, s*80, -58, 73, '#3c3f4c'); B(glow(3), True).add(tr(torus(12.6, 1.2, 28, 6), s*80, -58, 75), '#ff4fd0' if s < 0 else '#4fe0ff')
    B(metal(), True).add(tube([(-94, -76, 18), (-94, -76, 112), (94, -76, 112), (94, -76, 18)], 3.4, 8), '#8f94a8'); [B(gloss(), True).add(tr(lathe([(5, 0), (8, 12), (9, 14)], 16), -66+i*33, -72, 96), '#17171f') or B(glow(4), True).add(tr(cyl(6.4, 2, 16, .4), -66+i*33, -72, 110), ['#ff4fd0', '#ffd83a', '#4fe0ff', '#ff8a2a', '#7dff8a'][i]) for i in range(5)]
def moto_luz(c='#37e6ff'):   # moto de luz (morro a la derecha)
    m = mat('negro', .2, metal=.4, coat=1)
    for a in (-34, 34): B(m, True).add(tr(tr(lathe([(17, -7), (19, -5), (19, 5), (17, 7)], 32), tilt=('X', math.pi/2)), a, 0, 19), '#10131c'); [B(glow(3.2), True).add(tr(tr(torus(14, 1.7, 32, 6), tilt=('X', math.pi/2)), a, s*7, 19), c) for s in (-1, 1)]
    B(m, True).add(tube(cur([(-46, 0, 26), (-24, 0, 38), (6, 0, 36), (30, 0, 42), (50, 0, 26)]), 10, 14, 6), '#161b28'); [B(glow(3.2), True).add(tube(cur([(-44, s*5, 30), (-22, s*9, 40), (8, s*9, 38), (32, s*8, 44), (50, s*3, 31)]), 1.5, 7), c) for s in (-1, 1)]; el(-12, 0, 46, 15, 8, 5, '#0b0e16', cloth()); B(metal(), True).add(tube([(24, -17, 46), (30, 0, 47), (24, 17, 46)], 2.2, 8), '#5a6478')
def hamburgueseria():   # carrito con plancha y una hamburguesa enorme en el techo
    caja_(96, 58, 34, 0, 0, 0, '#d8a25a', wood(), 3); caja_(100, 16, 5, 0, 26, 33, '#c98a3f', wood()); caja_(60, 26, 3, -8, 2, 34, '#2c3038', metal(), 1); [cil(7.6, 3, -28+i*20, 2, 37, '#6b3a22') for i in range(3)]; [B(glow(1.6)).add(tr(cbox(54, 2, 1, .2), -8, y, 36.4), '#ff6a2a') for y in (-8, 12)]
    for i in range(7): B(cloth()).add(tr(tr(cbox(14.6, 40, 2, .6), tilt=('X', .3)), -44+i*14.7, -26, 74), '#e2352c' if i % 2 else '#fff6e4')
    [B(metal(), True).add(tube([(s*46, -8, 34), (s*46, -8, 74)], 1.8, 7), '#c9d0d8') for s in (-1, 1)]
    def burger(): B(gloss(), True).add(lathe([(26, 0), (28, 4), (27, 8)], 36), '#e0a04a'); B(leaf(), True).add(tr(torus(26, 4, 48, 8, .6), 0, 0, 10), '#6fcf4a'); cil(27, 7, 0, 0, 11, '#6b3a22', mat('carne2', .8, noise=.3, nscale=8)); caja_(41, 41, 2, 0, 0, 18, '#ffc83a', gloss(), .6, .4); cil(25, 3, 0, 0, 19, '#e2352c'); B(gloss(), True).add(tr(lathe([(28, 0), (28.6, 5), (25, 14), (15, 21), (.5, 24)], 40), 0, 0, 22), '#e8a84e'); [B(gloss(), True).add(tr((ball(1, 8)[0]*np.array([2.3, 1.4, 1]), ball(1, 8)[1]), math.cos(q)*d, math.sin(q)*d, 22+24*(1-(d/29)**2)**.6, rot=q), '#fff6da') for q, d in ((i*2.4, 4+i*.95) for i in range(20))]
    inclina(burger, 0, -26, 82, .3)
PIX = ["..........########.", "..........##.#####.", "..........########.", "..........########.", "..........####.....", "#........######....", "#.......######.....", "##....#########....", "###..########.#....", "############.......", "###########........", ".#########.........", "..#######..........", "...##.##...........", "...#...#...........", "...##..##.........."]
def dino_pixel(q=4.4):   # estatua de píxeles del dinosaurio que corre cuando no hay conexión
    for j, l in enumerate(PIX):
        for i, k in enumerate(l):
            if k == '#': caja_(q-.15, q-.15, 14, (i-9)*q, (j-8)*q, 0, jit('#5c6370', .05), gloss(), .5)
def cactus_pixel(q=4.4):
    for j, l in enumerate(["..#..", "#.#.#", "#.#.#", "###.#", "..###", "..#..", "..#.."]):
        for i, k in enumerate(l):
            if k == '#': caja_(q-.15, q-.15, 11, (i-2)*q, (j-3)*q, 0, jit('#4fae5a', .05), gloss(), .5)
def pantalla_quien():   # panel «¿quién es ese personaje?»
    caja_(92, 58, 7, 0, 0, 0, '#22242e', gloss(), 3); slab(rrect(-42, -25, 42, 25, 3), 6, 8, '#e2332f', gloss(), b=.3); st = Polygon([(math.cos(a)*(34 if i % 2 else 21)-9, math.sin(a)*(25 if i % 2 else 16)) for i, a in enumerate(np.linspace(0, TAU, 25)[:-1])]).intersection(sbox(-42, -25, 42, 25)); slab(st, 7, 9.2, '#fff6e0', glow(.9), b=.3); slab(unary_union([el2(-9, -3, 9, 8), el2(-9, 9, 13, 8), Polygon([(-18, -6), (-20, -18), (-11, -10)]), Polygon([(0, -6), (2, -18), (-7, -10)])]).intersection(sbox(-42, -24, 42, 15)), 8.6, 11, '#16306a', gloss(), b=.5); words('?', 27, 1, 36, 8, 2.4, '#ffd83a', SANS, emit=1)
