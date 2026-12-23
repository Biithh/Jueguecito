"""Hoja de piezas del Duat (img/arte/duat-piezas.webp): 4×2 celdas de 260, fondo transparente, todo mirando a la derecha.
0 sacerdote con máscara de chacal · 1 portadora de ofrendas · 2 momia · 3 ave con cara humana (alas abiertas) · 4-5 copas de palmera · 6 escarabajo con su bola · 7 ibis (alas abiertas)
python duat_piezas.py salida.png [escala] [muestras]"""
from olimpo_piezas import *
OR = '#e8b440'; AZU = '#2c6f9a'; PI = '#a8704a'
def collar(): [B(gold() if c == OR else gloss(), True).add(tr(torus(r, 1.3, 30, 7), .6, 0, z), c) for r, z, c in ((6.4, 24.6, OR), (8.4, 23.4, AZU), (10.2, 21.6, OR))]
def sacerdote():
    ge.cuerpo('#f0e8d6', OR, 1.02); collar(); m = mat('basalto', .32, noise=.08, nscale=5, coat=.5, spec=.5); K = '#22202e'
    for i in range(9): a = -1.9+i*.475; B(gloss(), True).add(tube(cur([(-1+math.cos(math.pi+a)*3, math.sin(math.pi+a)*5, 38), (-3+math.cos(math.pi+a)*8, math.sin(math.pi+a)*10, 31), (-2+math.cos(math.pi+a)*8, math.sin(math.pi+a)*11, 21)]), 2.4, 8), [AZU, OR][i % 2])
    el(3, 0, 31, 7, 6.4, 6.6, K, m); B(m, True).add(tube([(7, 0, 31), (17, 0, 28)], 3.6, 12, 1.8), K); [B(m, True).add(tr(tr(lathe([(3, 0), (2.6, 6), (.3, 16)], 10), tilt=('Y', -.4)), 0, q*4, 35), K) for q in (-1, 1)]; [el(8, q*3.6, 34, 1.3, .9, 1, '#ffd36a', glow(3)) for q in (-1, 1)]
    ge.brazo(-1, [(8, -12, 17), (12, -12, 17)], PI, PI); ge.brazo(1, [(9, 12, 17), (15, 12, 19)], PI, PI); B(gold(), True).add(tube([(-14, 12, 10), (36, 12, 22)], 1.5, 9), OR); slab_ = shapely.affinity.scale(simbolo('ankh'), .36, .36, origin=(0, 0)); B(gold()).add(tr(prism(shapely.affinity.rotate(slab_, 90, origin=(0, 0)), -1, 1.4, .3), 42, 12, 24), '#ffd98a')
def portadora():
    ge.cuerpo('#e8dcc2', '#3cb0a6', .94); collar(); ge.cabeza(PI, '#17131c', 4); [el(-6, q*6.4, 26, 5, 3.4, 9, '#17131c') for q in (-1, 1)]; B(gold(), True).add(tr(torus(7.8, 1, 28, 7), .4, 0, 34.6), OR); ge.brazo(-1, [(10, -12, 20), (17, -10, 21)], PI, PI); ge.brazo(1, [(10, 12, 20), (17, 10, 21)], PI, PI); B(wood(), True).add(tr(lathe([(15, 0), (17, 4), (16, 5), (13, 2), (.5, 2)], 30), 19, 0, 20), '#c89a52'); seed(3); [B(gloss(), True).add(tr(ball(RNG.uniform(2.6, 3.8), 10), 19+math.cos(a)*d, math.sin(a)*d, 25), pick(['#8a2f5a', '#ffb83a', '#7fc08a', '#d85a3a', '#5a3a8a'])) for a, d in ((RNG.uniform(0, 6.28), RNG.uniform(0, 11)) for _ in range(24))]
def momia():
    c = '#d8ccb0'; [el(4+q*4, q*5, 5, 6, 4, 6, c) for q in (-1, 1)]; el(0, 0, 15, 8.4, 9.6, 10, c); el(1, 0, 22, 7.4, 11.6, 6, c); el(3, 0, 31, 7.4, 7, 7.4, c); [B(cloth(), True).add(tube(cur([(1, q*10, 22), (12, q*10, 23), (22, q*(8+q), 23)]), 3.8, 12, 3), c) for q in (-1, 1)]; seed(6)
    for i in range(20): a = RNG.uniform(-.5, .5); z = 6+i*1.5; r = 9.2+.5*math.sin(z*.2) if z < 26 else 7.7; B(cloth(), True).add(tr(tr(torus(r if z < 26 else 7.5, .9, 26, 5), tilt=('Y', a*.5)), 0 if z < 26 else 3, 0, z), jit('#c4b48e', .1))
    [B(cloth(), True).add(tr(tr(torus(3.8, .8, 14, 5), tilt=('Y', math.pi/2)), u, q*10, 23), jit('#c4b48e', .1)) for q in (-1, 1) for u in (6, 10, 14, 18)]; [el(9.4, q*3, 33, 1.7, 1.5, 1.4, '#7affe0', glow(4)) for q in (-1, 1)]; B(cloth(), True).add((np.array([(-7-i*4, 5+2*math.sin(i)+(j-.5)*3, 19-i*1.4) for i in range(6) for j in range(2)]), [[i*2, i*2+1, i*2+3, i*2+2] for i in range(5)]), c)
def alas(cs, L=62, n=10, z=17):
    for s in (-1, 1):
        for f in range(3):
            for i in range(n): t = i/(n-1); pluma(6-t*6, s*(8+t*(L*.62-f*7)), z+f*2+i*.1, (L*.66-f*13)*(1-.25*abs(t-.55)), 10, s*(2.75-t*1.0), cs[f])
        B(cloth(), True).add(tube(cur([(8, s*5, z+6), (14, s*L*.4, z+8), (4, s*L*.72, z+6)]), 4.6, 12, 2), cs[2])
def ave_ba():
    c = '#3f8fa0'; el(-6, 0, 15, 24, 9, 8, c); [pluma(-24, q*3, 13+q*.4, 26, 10, math.pi+q*.16, [c, OR][q % 2]) for q in (-2, -1, 0, 1, 2)]; alas(['#24507a', '#3cb0a6', '#e8b440'], 74); el(22, 0, 20, 8.4, 7.6, 8, '#d89a6a'); el(27.6, 0, 19.4, 2, 1.6, 1.6, '#d89a6a'); el(15, 0, 23, 9, 8.8, 7, '#17131c'); [el(13, q*6, 18, 7, 3.6, 7, '#17131c') for q in (-1, 1)]; [el(25.6, q*3, 22.6, 1.4, 1.5, 1.2, '#fff8e8', gloss()) for q in (-1, 1)]; B(gold(), True).add(tube(cur([(22, -8, 26), (25, 0, 28), (22, 8, 26)]), 1.2, 8), OR)
def palma(sd):
    R = 100; seed(sd); V, F, K = [], [], []; n = 12
    for f in range(n):
        a = f*TAU/n+RNG.uniform(-.16, .16); L = R*RNG.uniform(.82, 1); bow = RNG.uniform(-.22, .22); P_ = []
        for j in range(14): t = j/13; b = a+bow*t; P_.append((math.cos(b)*L*t, math.sin(b)*L*t, 60+22*math.sin(t*2.2)-44*t*t+f*.7))
        B(leaf(), True).add(tube(P_, 2.3, 6, .5), '#9aa860'); dark = RNG.uniform(.8, 1.12)
        for j in range(2, 40):
            t = j/40; u = t*13; i = int(u); p = np.array(P_[i])*(1-u+i)+np.array(P_[min(13, i+1)])*(u-i); b = a+bow*t*2; w = L*.21*math.sin((t*.8+.16)*math.pi)**.8+2
            for s in (-1, 1): g = b+s*(.95-.45*t); e = p+np.array([math.cos(g)*w, math.sin(g)*w, -w*.42]); m_ = (p+e)/2+np.array([0, 0, 2.6]); q = np.array([-math.sin(g), math.cos(g), 0])*2.0; o = len(V); V += [p, m_+q, e, m_-q]; F.append([o, o+3, o+2, o+1]); K += [np.array(lin(['#2f7a5a', '#4f9a62', '#3f8a5a', '#7ab870'][(j+f) % 4]))*dark*(1+.25*t)]*4
    B(leaf(), True).add((np.array(V), F), np.array(K)); [el(math.cos(a)*d, math.sin(a)*d, 58, 4, 3.4, 3.6, pick(['#c8702a', '#a8501f', '#e08a3a']), gloss()) for a, d in ((RNG.uniform(0, 6.28), RNG.uniform(4, 17)) for _ in range(24))]; el(0, 0, 62, 7, 7, 6, '#8a6844')
def escarabajo():
    K = '#1f5f8a'; m = mat('esmalte', .16, noise=.05, nscale=5, coat=.9, spec=.6); [el(-12, q*7.4, 12, 19, 8.4, 9, K, m) for q in (-1, 1)]; el(9, 0, 12, 8, 13, 8, '#2f8fa8', m); el(18, 0, 10, 6, 8, 6, K, m); [B(gold(), True).add(tube(cur([(-28+i*3, q*3.4*(1+i*.9), 19-i*1.2), (-10, q*3.6*(1+i*.9), 21.6-i*1.7), (5, q*3*(1+i*.9), 19-i)]), .7, 5), OR) for i in range(3) for q in (-1, 1)]; B(gold(), True).add(tube(cur([(4, -12, 14), (2, 0, 21), (4, 12, 14)]), 1.2, 7), OR)
    for i, (x, a) in enumerate(((12, .7), (-4, 1.5), (-18, 2.2))): [B(m, True).add(tube(cur([(x, q*9, 8), (x+math.cos(a)*10, q*20, 12), (x+math.cos(a)*22, q*28, 1)]), 1.9, 8, 1), '#17324a') for q in (-1, 1)]
    seed(2); B(soil(), True).add(tr(rock(21, 1, .12), 46, 0, 20), '#c08a5c'); [B(gloss(), True).add(tr(tr(lathe([(1.4, 0), (.4, 13)], 6), tilt=('Y', 1.2)), 21, q*4, 9), '#17324a') for q in (-1, 1)]
def ibis():
    W_ = '#f4f1ea'; el(-4, 0, 15, 22, 8, 7, W_); [pluma(-20, q*2.6, 13, 20, 9, math.pi+q*.16, '#23283a') for q in (-1, 0, 1)]; alas(['#23283a', '#eef0f4', '#ffffff'], 66); B(gloss(), True).add(tube(cur([(14, 0, 17), (28, 0, 19), (38, 0, 18)]), 3.4, 10, 3), '#23283a'); el(41, 0, 18, 6, 4.6, 4.4, '#23283a'); B(gloss(), True).add(tube(cur([(45, 0, 18), (58, 0, 17), (68, 0, 11)]), 1.7, 8, .5), '#4a3f3a'); [B(gloss(), True).add(tube([(-20, q*3, 9), (-46, q*4, 7)], 1, 6), '#4a3f3a') for q in (-1, 1)]
def hoja(L):   # monta la hoja con las ocho piezas (función, escala)
    a = sys.argv[1:]; k = float(a[1]) if len(a) > 1 else .5; mundo(1100, lambda X, Y: X*0, 600); start(sun=3.4, elev=50, az=-128, warm=(1, .92, .8), sky=(.55, .66, .9), skyk=1.05, soft=2.2)
    for i, (f, s) in enumerate(L): seed(300+i); grupo(f, *cel(i), 0, 0, s)
    shoot(a[0], 0, 0, 1040, 260*math.ceil(len(L)/4), k, int(a[2]) if len(a) > 2 else 6, alpha=True)
if __name__ == '__main__': hoja([(sacerdote, 2.4), (portadora, 2.5), (momia, 2.6), (ave_ba, 1.34), (lambda: palma(5), 1.12), (lambda: palma(9), 1.12), (escarabajo, 1.7), (ibis, 1.4)])
