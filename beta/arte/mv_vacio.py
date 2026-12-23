"""Hoja de cosas que flotan en el vacío alrededor de la base (img/arte/vacio-piezas.webp): 4×3 celdas de 260 unidades, fondo transparente.
python mv_vacio.py salida.png [escala] [muestras]"""
from mv_piezas import *
C = 260; cel = lambda i: ((i % 4+.5)*C, (i//4+.5)*C)
def trozo(r=80, c='#6f55a4', top='#7fce4a', sd=1, lx=1., tp=None):   # cascote de mundo con hierba (u otra cosa) encima
    seed(sd); P = Polygon([(math.cos(a)*r*RNG.uniform(.86, 1.08)*lx, math.sin(a)*r*RNG.uniform(.86, 1.08)*.9) for a in np.linspace(0, TAU, 17)[:-1]]).buffer(4)
    for i, (d, z0, z1) in enumerate(((-34, -120, -84), (-20, -92, -50), (-8, -58, -14))): slab(P.buffer(d), z0, z1, mix(c, '#1a1030', .16*(2-i)), stone(), b=8)
    for i in range(20): q = P.exterior.interpolate(i/20, normalized=True); B(stone()).add(tr(rock(RNG.uniform(9, 17), .9), q.x*.9, q.y*.9, -30-RNG.uniform(0, 26)), jit(c, .1))
    slab(P, -16, 0, top, tp or mat('cesped2', .8, noise=.12, nscale=5), b=4); return P
def globos():   # casa que vuela con globos
    grupo(lambda: trozo(50, '#8a6a4a', '#7fb84a', 3), 0, 40, 0); y = 44; caja_(56, 46, 34, 0, y, 0, '#f2dc9a', wood(), 2); caja_(24, 20, 30, -8, y+26, 0, '#8fc8d8', wood(), 2); [B(wood()).add(tr(tr(cbox(66, 33, 3, 1), tilt=('X', s*.62)), 0, y+s*13, 42), pick(['#5f7a9a', '#54708f'])) for s in (-1, 1)]; [caja_(12, 2, 14, a, y+24, 10, '#cfeeff', mat('luna', .08, coat=1), .4) for a in (-22, 18)]; caja_(10, 10, 26, 16, y-4, 44, '#b85a3a', stone(), 1)
    seed(5)
    for i in range(62): a = i*2.4; d = 50*math.sqrt(i/62); z = 150+44*math.sqrt(max(0, 1-(d/52)**2)); q = ball(1, 16); B(gloss(), True).add(tr((q[0]*np.array([11, 11, 13]), q[1]), math.cos(a)*d, -50+math.sin(a)*d*.92, z), RNG.choice(['#ff4a5a', '#ffb02a', '#ffe14d', '#5fd06a', '#3fa8ff', '#b56bff', '#ff7fc8', '#ff8a3a']))
    [B(cloth(), True).add(tube([(16, y-4, 68), (math.cos(i)*30, -50+math.sin(i)*30, 150)], .5, 4), '#f4f0e4') for i in range(7)]
def estacion():   # esfera de combate a medio construir
    m = mat('casco', .55, metal=.4, noise=.1, nscale=4); B(m, True).add(ball(96, 72, True), '#8d949e'); seed(9)
    for i in range(9): r = 12+i*10; z = math.sqrt(max(0, 96**2-r*r)); B(m, True).add(tr(torus(r, .8, 90, 5), 0, 0, z), '#5a616b')
    for i in range(210): a, d = RNG.uniform(0, TAU), 92*math.sqrt(RNG.random()); z = math.sqrt(96**2-d*d); (B(m).add(tr(cbox(RNG.uniform(4, 13), RNG.uniform(3, 8), 3, .4), math.cos(a)*d, math.sin(a)*d, z-1, rot=a), jit('#7f8792', .14)) if d < 80 else None); (B(glow(2)).add(tr(cbox(1.2, 1.2, 2, .1), math.cos(a+1)*d, math.sin(a+1)*d, z+.4), '#ffe9b0') if i % 3 == 0 and d < 82 else None)
    inclina(lambda: (B(m, True).add(lathe([(29, 0), (29, 3), (25, 3), (12, -7), (.5, -9)], 48), '#6b727c'), B(glow(3), True).add(tr(ball(4.6, 14), 0, 0, -4), '#7dff6a')), -30, -36, 84, .46); B(m, True).add(tr(tr(torus(96.6, 1.8, 100, 6), tilt=('X', math.pi/2)), 0, 0, 0), '#3f454e')
def platillo():
    m = metal(); B(m, True).add(lathe([(20, 0), (70, 16), (82, 22), (82, 25), (60, 33), (34, 38)], 64), '#b9c0cc'); B(glass(), True).add(tr((ball(1, 32, True)[0]*np.array([34, 34, 28]), ball(1, 32, True)[1]), 0, 0, 36), '#ffffff'); el(0, 0, 46, 11, 12, 13, '#8fe05a', gloss()); [B(glow(4), True).add(tr(ball(5, 14), math.cos(a)*66, math.sin(a)*66, 31), ['#7dff6a', '#ffe14d'][i % 2]) for i, a in enumerate(np.linspace(0, TAU, 13)[:-1])]; [el(s*4.4, 3, 57, 2.6, 3.4, 2, '#101418', gloss()) for s in (-1, 1)]
def isla_bloques():
    s = 28; seed(11)
    for i in range(-3, 4):
        for j in range(-2, 3):
            if abs(i)+abs(j) > 4: continue
            grupo(lambda: mc('hierba', s), i*s, j*s, -s); (grupo(lambda: mc('tierra', s), i*s, j*s, -2*s) if abs(i)+abs(j) < 4 else None); (grupo(lambda: mc('piedra', s), i*s, j*s, -3*s) if abs(i)+abs(j) < 3 else None)
    [grupo(lambda: mc('tronco', s), -s, -s, k*s) for k in range(3)]; [grupo(lambda: mc('hoja', s), -s+i*s, -s+j*s, (3 if abs(i)+abs(j) else 4)*s) for i in (-1, 0, 1) for j in (-1, 0, 1)]
    def abeja(): caja_(26, 18, 17, 0, 0, 0, '#ffc93a', stone(), .6); [caja_(5, 18.4, 17.4, a, 0, 0, '#4a3420', stone(), .4) for a in (-6, 5)]; [B(glass()).add(tr(cbox(12, 14, 1.4, .2), 0, q*12, 18), '#ffffff') for q in (-1, 1)]; [caja_(2, 3, 4, 13, q*6, 8, '#101418', stone(), .1) for q in (-1, 1)]
    grupo(abeja, 2*s-4, s, 30, .5)
def planetita():   # planeta diminuto con su tubería
    B(mat('cesped2', .8, noise=.12, nscale=5), True).add(ball(74, 56, True), '#7fce4a'); seed(13); [B(mat('cesped2', .8, noise=.12, nscale=5), True).add(tr((ball(1, 20)[0]*np.array([r, r, 7]), ball(1, 20)[1]), math.cos(a)*d, math.sin(a)*d, math.sqrt(74**2-d*d)-3), '#a4e25a') for a, d, r in ((.6, 46, 17), (2.6, 50, 14), (4.2, 44, 19), (5.4, 56, 12))]
    grupo(lambda: tubo_verde(20, 26), 0, 4, 68); [inclina(lambda c=c: setita(c, 11), math.cos(a)*62, math.sin(a)*62, 34, .7*math.sin(a)) for a, c in ((-.5, '#e5322e'), (2.3, '#f2b51f'), (3.8, '#e5322e'))]; B(gold()).add(tr(tr(prism(star(0, 0, 16, 8, 5), 0, 7, 3)), 34, -44, 60, rot=.3), '#ffd23a')
def camino_amarillo():
    P = trozo(74, '#7a6a9a', '#6fae44', 17, 1.35); seed(19); sp = LineString([(math.cos(a)*(8+a*7), math.sin(a)*(8+a*7)*.72) for a in np.linspace(0, 12.6, 90)]).buffer(11).intersection(P.buffer(-4)); cells = [sbox(x+(j % 2)*7, y, x+14+(j % 2)*7, y+8) for j, y in enumerate(range(-80, 80, 8)) for x in range(-120, 120, 14)]; stones(cells, sp, 0, 4, ['#f3c332', '#e8b528', '#ffd24a'], 1.2, .8, m=stone()); def_ = [el(s*7, -4, 9, 9, 4.6, 5, '#e2262c', gloss(), .2) for s in (-1, 1)]
def cuarteto():   # cascote con una portería de aros de escoba y una snitch
    trozo(66, '#7d7a8a', '#5a9a4a', 23); 
    for x, h in ((-34, 70), (0, 96), (34, 78)): B(gold(), True).add(tube([(x, 6, 0), (x, 6, h)], 2.4, 8), '#d9a93a')
    for x, h in ((-34, 70), (0, 96), (34, 78)): inclina(lambda: B(gold(), True).add(torus(13, 2.2, 36, 8), '#f0c24a'), x, 6-12, h+4, .5)
    B(gold(), True).add(tr(ball(6, 16), 50, 40, 60), '#ffd23a'); [B(cloth()).add(tr(prism(Polygon([(0, 0), (14, -4), (26, 2), (13, 5)]), 0, 1, .2), 50+s*5, 40, 62, rot=0 if s > 0 else math.pi), '#fff8e0') for s in (-1, 1)]
def cohetito():   # cápsula tripulada a la deriva, con su estela de luces
    m = gloss(); inclina(lambda: (B(m, True).add(lathe([(26, 0), (34, 20), (34, 70), (26, 100), (10, 122), (.5, 126)], 40), '#f4f2ea'), B(m, True).add(tr(lathe([(34.6, 40), (34.6, 52)], 40, False)), '#e2352c'), [B(m).add(tr(prism(Polygon([(30, -3), (58, -4), (62, 0), (58, 4), (30, 3)]), -14, 34, 2), 0, 0, 0, rot=a), '#e2352c') for a in np.linspace(.5, TAU+.5, 4)[:-1]], [B(metal(), True).add(tr(tr(torus(12, 2.6, 28, 8), tilt=('X', math.pi/2)), 0, 33, 78), '#8d96a2')], [el(0, 32, 78, 10, 4, 10, '#6fd6ff', mat('luna', .08, coat=1))]), 0, 60, 0, -1.15)
def cristales():
    seed(29); cr = mat('cristal_v', .1, noise=.1, nscale=6, ao=.3, emit=.55, coat=1); [B(stone()).add(tr(rock(RNG.uniform(16, 32), .9), math.cos(i*2.4)*i*4.4, math.sin(i*2.4)*i*4, -24), jit('#5c4590', .12)) for i in range(15)]
    for i in range(13): a = i*2.4; r = RNG.uniform(8, 16); l = r*RNG.uniform(3, 5); B(cr).add(tr(tr(tr(lathe([(r*.7, 0), (r, l*.25), (r*.85, l*.7), (.4, l)], 6), tilt=('Y', RNG.uniform(.5, 1.1))), rot=a), math.cos(a)*i*2.6, math.sin(a)*i*2.6, 0), RNG.choice(['#ff6fe0', '#8f7bff', '#5fe6ff', '#c58bff']))
def anillas():   # anillos dorados sobre un cascote a cuadros
    P = trozo(64, '#a8683a', '#c98a4a', 31, 1.1, stone()); q = 16; [slab(g, 0, 4, ['#8fd84a', '#6fbe36'][(i+j) % 2], mat('cesped2', .8, noise=.12, nscale=5), b=.4) for i in range(-7, 7) for j in range(-7, 7) for g in polys(sbox(i*q, j*q, i*q+q, j*q+q).intersection(P.buffer(-3)))]; [B(gold(), True).add(tr(tr(torus(10.5, 2.8, 32, 10), tilt=('X', .5)), a, b, 16), '#ffd23a') for a, b in ((-40, 10), (-14, -8), (14, -12), (42, 4))]
    caja_(8, 8, 46, 34, -34, 0, '#8d96a2', metal()); inclina(lambda: (cil(13, 3, 0, 0, 0, '#e2352c'), slab(star(0, 0, 9, 4, 5), 2, 4, '#ffd23a', gloss(), b=.2)), 34, -30, 46, .4)
def cubo_():   # bloque extraño que gira: cubo cósmico azul
    B(mat('cubo', .05, coat=1, emit=1.3, noise=.3, nscale=4)).add(tr(tr(cbox(70, 70, 70, 6), 0, 0, -35, tilt=('X', .6)), rot=.6), '#3fb6ff')
if __name__ == '__main__':
    a = sys.argv[1:]; k = float(a[1]) if len(a) > 1 else .5; mundo(1100, lambda X, Y: X*0, 1100); start(sun=3.2, elev=52, az=-128, warm=(1, .9, .8), sky=(.55, .5, .95), skyk=1.05, soft=2.4)
    for i, f in enumerate([globos, estacion, platillo, isla_bloques, planetita, camino_amarillo, cuarteto, cohetito, cristales, anillas, cabina, cubo_]): seed(700+i); x, y = cel(i); (grupo(f, x, y, 0) if f is not cabina else inclina(cabina, x, y+52, 0, -.8, 1.7))
    shoot(a[0], 0, 0, 1040, 780, k, int(a[2]) if len(a) > 2 else 6, alpha=True)
