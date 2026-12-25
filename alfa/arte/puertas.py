"""Los marcos de las puertas temporales de la Agencia: uno por época, hecho con lo que había a mano. Hueco de 84x124 en el centro de cada celda de 190x230.
python puertas.py salida.png [escala] [muestras] → img/arte/fx-puertas.webp (5x2 celdas, en el orden de PUERTAS; lo pinta lgPuerta en js/160-llegadas.js)"""
import sys; from kit import *; import kit
from enseres import E, T, P, tubx, remache, acero
from shapely import affinity
A, Bh = 42, 62   # medio hueco
RUNA = '/usr/share/fonts/truetype/freefont/FreeMono.ttf'
hueco = lambda m=0: sbox(-A-m, -Bh-m, A+m, Bh+m)
def aro(m0, m1, r=0): f = rrect(-A-m1, -Bh-m1, A+m1, Bh+m1, r) if r else hueco(m1); return f.difference(hueco(m0))
def oficina():   # nogal y latón con bombillas y su propio reloj
    slab(aro(0, 24, 8), 0, 9, '#6a3a1c', wood(), 2); slab(aro(0, 5), 0, 13, '#e0a93e', gold(), 1.5); slab(aro(19, 22, 6), 8, 11.5, '#e0a93e', gold(), 1)
    for sx in (-1, 1):
        for sy in (-1, 1): P([(sx*(A+a), sy*(Bh+b)) for a, b in ((3, 24), (24, 24), (24, 3), (15, 10), (10, 15))], 8, 14, '#c98f2c', gold(), 1.5); E(sx*(A+18), sy*(Bh+18), 14, 3.4, 3.4, 2.6, '#8a2f14', gloss())
        for k in range(5): y = -44+k*22; B(gold(), True).add(tr(cyl(5, 4, 20), sx*(A+12), y, 9), '#d79b34'); E(sx*(A+12), y, 14, 3.6, 3.6, 3.6, '#ffcf7a', glow(3.2))
    for k in range(3): B(gold(), True).add(tr(cyl(5, 4, 20), (k-1)*22, Bh+12, 9), '#d79b34'); E((k-1)*22, Bh+12, 14, 3.6, 3.6, 3.6, '#ffcf7a', glow(3.2))
    B(gold(), True).add(tr(cyl(20, 15, 40, 2.5), 0, -Bh-13, 6), '#d79b34'); B(gloss(), True).add(tr(cyl(16, 2, 40, .6), 0, -Bh-13, 20.4), '#fff3da')
    for i in range(12): a = i*TAU/12; B(mat('neg', .6)).add(tr(cbox(3.2, 1.3, .8, .2), math.cos(a)*13, -Bh-13+math.sin(a)*13, 22.6, a), '#3a2413')
    for a, l in ((-2.2, 8), (-.6, 11)): B(mat('neg', .6)).add(tr(cbox(l, 1.8, .9, .3), math.cos(a)*l/2, -Bh-13+math.sin(a)*l/2, 23.4, a), '#2a180c')
    E(0, -Bh-13, 24, 2, 2, 1.4, '#e8472a', gloss())
def prehistoria():   # troncos atados, colmillos y una calavera
    for s in (-1, 1): T([(s*(A+10)+2*math.sin(y*.05+s), y, 9) for y in np.linspace(-Bh-27, Bh+26, 12)], 9.5, '#7a5230', wood(), 8.6); T([(x, s*(Bh+10)+1.6*math.sin(x*.06+s), 17) for x in np.linspace(-A-28, A+28, 12)], 9, '#8a5e36', wood(), 8)
    for sx in (-1, 1):
        for sy in (-1, 1):
            for q in range(4): a = math.pi/4*(1 if sx == sy else -1); d = (q-1.5)*4.2; T([(sx*(A+10)+math.cos(a)*u-math.sin(a)*d, sy*(Bh+10)+math.sin(a)*u+math.cos(a)*d, 27.5-abs(u)*.55) for u in np.linspace(-15, 15, 9)], 2, ('#d8bd84', '#c4a468')[q % 2], cloth())
        T([(sx*(A+14+34*math.sin(u*2.5)), 44-112*u, 22+12*math.sin(u*3)) for u in np.linspace(0, 1, 18)], 7, '#efe2c2', gloss(), .8)
        for k in range(3): T([(sx*(A+10)+(k-1)*3, -20+k*26, 19), (sx*(A+10)+3, -14+k*26, 19.5)], 1.2, '#4a2f1a', wood())
    E(0, -Bh-12, 30, 15, 12, 10, '#efe4c8', gloss()); E(0, -Bh+1, 28, 8.5, 9, 7, '#e6d8b6', gloss()); [E(s*6.4, -Bh-9, 37, 4, 4.6, 3, '#2a1a10') for s in (-1, 1)]; [E(s*2.2, -Bh+6, 34, 1.3, 2, 1.4, '#2a1a10') for s in (-1, 1)]; [T([(s*11, -Bh-19, 32), (s*24, -Bh-27, 32), (s*30, -Bh-20, 36)], 4, '#e0d0a8', gloss(), .6) for s in (-1, 1)]
    for px, py in ((-A-24, Bh+14), (A+25, Bh+8), (A+4, Bh+25)): fronda(px, py, 13)
def fronda(x, y, r):
    import mapa; mapa.M.hf = lambda X, Y: np.zeros(np.shape(X)); mapa.helecho(x, y, r)
def vikinga():   # tablones tallados con cabezas de dragón, escudos y runas encendidas
    for m0, m1, z, c in ((0, 7, 13, '#8a5a2e'), (7.8, 15, 11, '#6e431f'), (15.8, 22, 9, '#7c4e26')): slab(aro(m0, m1), 0, z, c, wood(), 1.6)
    for s in (-1, 1):
        for i in range(6): y = -46+i*18.5; X = s*(A+11.5); g = [((-3, -5), (-3, 5)), ((-3, -4), (3, 0)), ((-3, 5), (3, 1))] if i % 3 == 0 else [((0, -5), (0, 5)), ((0, -4), (4, -1)), ((0, 0), (4, 3))] if i % 3 == 1 else [((-3, -5), (3, 5)), ((3, -5), (-3, 5))]; [T([(X+a[0], y+a[1], 13.4), (X+b[0], y+b[1], 13.4)], .9, '#7fe0ff', glow(3)) for a, b in g]
        T([(s*(A+4), -Bh-9, 16), (s*(A+20), -Bh-17, 21), (s*(A+33), -Bh-11, 26), (s*(A+37), -Bh+5, 27)], 8, '#8f5a2a', wood(), 5); E(s*(A+37), -Bh+9, 28, 7.4, 11, 7, '#9c6630', wood()); T([(s*(A+37), -Bh+14, 30), (s*(A+38), -Bh+25, 28)], 4.6, '#8f5a2a', wood(), 2.4); [E(s*(A+37)+q*3.8, -Bh+7, 33.4, 1.9, 2.2, 1.6, '#ffb63c', glow(2.5)) for q in (-1, 1)]; [T([(s*(A+37)+q*5, -Bh+2, 31), (s*(A+37)+q*11, -Bh-7, 31)], 2.4, '#e8d8b0', gloss(), .5) for q in (-1, 1)]
        for q in range(4): u = q/3; T([(s*(A+12+20*u), -Bh-15-1*u, 24+3*u), (s*(A+10+20*u), -Bh-25+2*u, 27)], 2, '#c23b2c', cloth(), .6)
        cx, cy = s*(A+14), Bh+12
        for k in range(8): a = k*TAU/8; P([(cx, cy)]+[(cx+math.cos(a+u)*17, cy+math.sin(a+u)*17) for u in np.linspace(0, TAU/8, 5)], 12, 18, ('#c8402e', '#f0e2c0')[k % 2] if s < 0 else ('#2f6fa0', '#f0e2c0')[k % 2], wood(), .8)
        B(metal(), True).add(tr(torus(17, 1.8, 36, 8), cx, cy, 18), '#9aa3ad'); E(cx, cy, 18, 5.4, 5.4, 5, '#c9a24a', gold())
def medieval():   # sillares con clave, herrajes, blasón y dos antorchas
    slab(aro(1, 23), 0, 5, '#5a5a60'); 
    for r in (sbox(-A-24, -Bh, -A, Bh), sbox(A, -Bh, A+24, Bh)): ashlar(r, 20.7, 60, 70, 3, 13, ['#a8a49c', '#969288', '#b6b2a6'], gap=2, b=2.6)
    for s in (-1, 1): ashlar(sbox(-A-24, s*(Bh+12)-12, A+24, s*(Bh+12)+12), 26, 20, 27, 3, 14, ['#a8a49c', '#969288', '#b6b2a6'], gap=2, b=2.6)
    P([(-10, -Bh+2), (10, -Bh+2), (15, -Bh-28), (-15, -Bh-28)], 4, 21, '#c6c0b0', stone(), 3)
    esc = Polygon([(-9, -Bh-24), (9, -Bh-24), (9, -Bh-12), (0, -Bh-1), (-9, -Bh-12)]).buffer(1); slab(esc, 20, 24, '#d9a83a', gold(), 1); slab(esc.buffer(-1.8), 23, 25, '#a8252c', gloss(), .8); slab(affinity.translate(star(0, 0, 5.4, 2.3, 5), 0, -Bh-14.5), 24.5, 26.2, '#ffd65a', gold(), .6)
    for sx in (-1, 1):
        for sy in (-1, 1): P([(sx*(A-1), sy*(Bh+20)), (sx*(A+20), sy*(Bh+20)), (sx*(A+20), sy*(Bh-1)), (sx*(A+14), sy*(Bh-1)), (sx*(A+14), sy*(Bh+14)), (sx*(A-1), sy*(Bh+14))], 16, 19.5, '#3b3d44', metal(), 1); [remache(sx*(A+a), sy*(Bh+b), 19.4, 1.8, '#8d929c') for a, b in ((3, 17), (17, 17), (17, 3))]
        X = sx*(A+13); B(metal(), True).add(tr(cyl(8, 9, 24), X, -4, 14), '#33353c'); B(metal(), True).add(tr(torus(8, 1.6, 26, 8), X, -4, 23), '#5b5f69'); [E(X+math.cos(i*1.3)*3.4, -4+math.sin(i*1.3)*3.4, 24, 2.8, 2.8, 5+i % 3, ('#ff7a1e', '#ffc04a', '#ff9a2e')[i % 3], glow(3.4)) for i in range(6)]
    for i in range(16): t = RNG.choice([(-A-20, RNG.uniform(-Bh, Bh)), (A+19, RNG.uniform(-Bh, Bh)), (RNG.uniform(-A, A), Bh+18)]); E(t[0]+RNG.uniform(-3, 3), t[1], 15, RNG.uniform(3, 6), RNG.uniform(3, 6), 2.6, pick(['#5d7f3a', '#7a9a48']), soil())
def hielo():   # bloques de glaciar, agujas y ventisca pegada
    ic = mat('hielo', .1, noise=.08, nscale=5, ao=.45, coat=1, trans=.3); sn = mat('nieve', .7, noise=.05, ao=.3, bump=.25, bscale=40); slab(aro(0, 20), 0, 4, '#3d83b8', gloss())
    for s in (-1, 1):
        for k in range(5): B(ic).add(tr(cbox(20+RNG.uniform(-2, 4), 24, RNG.uniform(12, 20), 3.4), s*(A+11.5+RNG.uniform(0, 1.5)), -50+k*25, 1, RNG.uniform(-.06, .06)), pick(['#7cc4ea', '#a4dcf6', '#5fa9da']))
        for k in range(4): B(ic).add(tr(cbox(26, 20+RNG.uniform(-2, 4), RNG.uniform(12, 20), 3.4), -41+k*27.3, s*(Bh+11.5+RNG.uniform(0, 1.5)), 1, RNG.uniform(-.06, .06)), pick(['#7cc4ea', '#a4dcf6', '#5fa9da']))
        for sy in (-1, 1):
            for j in range(6): a = math.atan2(sy, s)+(j-2.5)*.42; l = (34, 22, 40, 26, 36, 20)[j]; x0, y0 = s*(A+11), sy*(Bh+11); n = (-math.sin(a), math.cos(a)); w = (6, 4.4)[j % 2]; V = np.array([(x0+n[0]*w, y0+n[1]*w, 12), (x0+math.cos(a)*l*.62+n[0]*w*.95, y0+math.sin(a)*l*.62+n[1]*w*.95, 20), (x0+math.cos(a)*l, y0+math.sin(a)*l, 22), (x0+math.cos(a)*l*.62-n[0]*w*.95, y0+math.sin(a)*l*.62-n[1]*w*.95, 20), (x0-n[0]*w, y0-n[1]*w, 12), (x0, y0, 24+j), (x0+math.cos(a)*l*.6, y0+math.sin(a)*l*.6, 28+j)]); B(ic).add((V, [[0, 5, 6, 1], [1, 6, 2], [2, 6, 3], [3, 6, 5, 4]]), ('#4f9ad2', '#8fd0f2', '#6ab4e4')[j % 3]); B(ic).add((V, [[1, 6, 5, 0], [2, 6, 1], [3, 6, 2], [4, 5, 6, 3]]), ('#4f9ad2', '#8fd0f2', '#6ab4e4')[j % 3])
    for i in range(26):
        s = RNG.choice((-1, 1)); q = (s*(A+RNG.uniform(9, 20)), RNG.uniform(-Bh, Bh)) if i % 2 else (RNG.uniform(-A, A), s*(Bh+RNG.uniform(9, 20))); E(q[0], q[1], 17, RNG.uniform(5, 10), RNG.uniform(4, 8), 4, '#e8f1fb', sn)
def egipto():   # arenisca, franjas de lapislázuli y sol alado
    for s in (-1, 1): ashlar(sbox(-A-24, s*(Bh+12)-12, A+24, s*(Bh+12)+12), 26, 30, 40, 0, 14, ['#dcb878', '#cfa865', '#e6c78c'], gap=1.6, b=2)
    for s in (-1, 1):
        for k in range(8): y = -Bh+k*15.5+7.75; B(gloss()).add(tr(cbox(21, 14.6, 13, 2), s*(A+11.5), y, 0), ('#1f5f9e', '#e2b04a', '#c8502e', '#e2b04a')[k % 4])
        for sy in (-1, 1): X, Y = s*(A+12), sy*(Bh+12); B(stone(), True).add(tr(cyl(15, 20, 36, 2), X, Y, 2), '#e6c78c'); [B(gloss()).add(tr(cbox(12, 5, 4, 1.6), X+math.cos(a)*10, Y+math.sin(a)*10, 21, a), ('#2a7a8c', '#d9a43a')[j % 2]) for j, a in enumerate(np.linspace(0, TAU, 12, endpoint=False))]; E(X, Y, 22, 5.4, 5.4, 4.6, '#f0b83c', gold())
    slab(aro(0, 3.6), 0, 16.5, '#e8b440', gold(), 1.2)
    for s in (-1, 1):
        for f, (c, l) in enumerate((('#1f5f9e', 46), ('#c8502e', 39), ('#2a8c86', 31))): P([(s*7, -Bh-12+f*3.2)]+[(s*(7+l*u), -Bh-12+f*3.2-7*math.sin(u*2.6)+(0 if q else 5.4)) for q in (1, 0) for u in (np.linspace(.1, 1, 9) if q else np.linspace(1, .1, 9))], 17-f*.4, 21-f*.7, c, gloss(), .8)
        T([(s*(8+40*u), -Bh-13-7*math.sin(u*2.6), 21.4) for u in np.linspace(0, 1, 10)], 1.5, '#f0b83c', gold())
    E(0, -Bh-12, 22, 10, 10, 7, '#e8402a', gloss()); B(gold(), True).add(tr(torus(10.6, 2, 32, 8), 0, -Bh-12, 22), '#f0b83c')
    P([(-9, Bh+16), (9, Bh+16), (0, Bh+4)], 13, 16, '#2a7a8c', gloss(), 1); E(0, Bh+12, 16, 4.4, 2.4, 1.6, '#fff4dc', gloss()); E(0, Bh+12, 17, 1.7, 1.9, 1.4, '#20140a')
def oeste():   # vigas de mina, herradura y faroles
    for s in (-1, 1): B(wood()).add(tr(cbox(20, 2*Bh+44, 14, 2.4), s*(A+11), 0, 0), ('#8a5b34', '#7d5230')[s > 0]); B(wood()).add(tr(cbox(2*A+62, 20, 15, 2.4), 0, s*(Bh+11), 7, .012*s), ('#96653a', '#86582f')[s > 0])
    for sx in (-1, 1):
        for sy in (-1, 1): B(metal()).add(tr(cbox(18, 16, 2, .7), sx*(A+11), sy*(Bh+11), 22), '#4a4d55'); [remache(sx*(A+11)+a, sy*(Bh+11)+b, 24, 1.7, '#a8adb6') for a in (-6, 6) for b in (-5, 5)]
        B(wood()).add(tr(cbox(9, 52, 8, 1.6), sx*(A+3), -Bh+14, 13, sx*.62), '#a87142')
        X = sx*(A+13); T([(X, 18, 14), (X, 18, 22)], 2, '#33353c', metal()); B(metal(), True).add(tr(cyl(8.4, 5, 24), X, 18, 15), '#4a4d55'); E(X, 18, 23, 6.4, 6.4, 6, '#ffc35a', glow(3.6)); B(metal(), True).add(tr(torus(8, 1.4, 26, 8), X, 18, 25), '#6a6e78'); [T([(X+math.cos(a)*8, 18+math.sin(a)*8, 24), (X+math.cos(a)*2, 18+math.sin(a)*2, 31)], .9, '#6a6e78', metal()) for a in (.4, 2, 3.5, 5.1)]
    T([(math.cos(a)*12, -Bh-11-math.sin(a)*13, 24.5) for a in np.linspace(-.9, math.pi+.9, 26)], 3.4, '#8d929c', metal()); [remache(math.cos(a)*12, -Bh-11-math.sin(a)*13, 27.4, 1.1, '#2a2c33') for a in np.linspace(-.6, math.pi+.6, 7)]
    for k in range(5): T([(26+math.cos(a)*(13-k*.7)+RNG.uniform(-1, 1), Bh+13+math.sin(a)*(9-k*.6)+RNG.uniform(-1, 1), 23+k*1.7) for a in np.linspace(0, TAU*1.05, 26)], 1.5, ('#c8a262', '#b48c4c')[k % 2], cloth())
    for i in range(14): s = RNG.choice((-1, 1)); T([(s*(A+11)+RNG.uniform(-6, 6), y0 := RNG.uniform(-50, 50), 14.2), (s*(A+11)+RNG.uniform(-6, 6), y0+RNG.uniform(6, 14), 14.2)], .6, '#4a2c16', wood())
def futuro():   # aleación oscura con conductos de luz y pistones
    slab(aro(0, 24, 14), 0, 9, '#39415a', gloss(), 2.4); slab(aro(8, 20, 9), 8, 13, '#aeb8cc', gloss(), 1.6); slab(aro(1, 4.4), 6, 12, '#46e6ff', glow(3.4), .6); slab(aro(12.6, 15, 6), 12.8, 14, '#46e6ff', glow(2.6), .4)
    for sx in (-1, 1):
        for sy in (-1, 1): h = [(sx*(A+14)+math.cos(i*TAU/6+.5236)*15, sy*(Bh+14)+math.sin(i*TAU/6+.5236)*15) for i in range(6)]; P(h, 10, 19, '#262c40', gloss(), 2.4); P([(sx*(A+14)+(a-sx*(A+14))*.66, sy*(Bh+14)+(b-sy*(Bh+14))*.66) for a, b in h], 18.6, 21, '#e4ebf6', gloss(), 1); E(sx*(A+14), sy*(Bh+14), 21, 4, 4, 2.6, '#ff5ac8', glow(3.2))
        tubx_y(sx*(A+27), -30, 30, 11, 4.6, '#c8d2e2'); tubx_y(sx*(A+27), -34, -20, 11, 6, '#39415a'); tubx_y(sx*(A+27), 20, 34, 11, 6, '#39415a'); [E(sx*(A+27), y, 16, 2, 5, 1.6, '#ffc24a', glow(2.6)) for y in (-27, 27)]
        for k in range(5): B(gloss()).add(tr(cbox(7, 2.4, 2, .6), sx*(A+14), -22+k*11, 13.6), '#39415a')
    P([(-22, -Bh-9), (22, -Bh-9), (16, -Bh-25), (-16, -Bh-25)], 10, 18, '#262c40', gloss(), 2); [B(glow(3)).add(tr(cbox(5.6, 9, 1.6, .5), -13.5+k*9, -Bh-17, 17.8), ('#46e6ff', '#46e6ff', '#7dffb4', '#ffc24a')[k]) for k in range(4)]
def tubx_y(x, y0, y1, z, r, col): T([(x, y0, z), (x, (y0+y1)/2, z), (x, y1, z)], r, col, acero(), n=16)
def destruccion():   # hormigón reventado, ferralla, cinta de obra y brasas
    slab(aro(1, 20), 0, 3, '#3c3a3e', soil())
    for i in range(30):
        L = 2*(A+Bh)*2; d = i*L/30; x, y = (-A+d, -Bh-11) if d < 2*A else (A+11, -Bh+d-2*A) if d < 2*A+2*Bh else (A-(d-2*A-2*Bh), Bh+11) if d < 4*A+2*Bh else (-A-11, Bh-(d-4*A-2*Bh)); r = RNG.uniform(9, 14); q = Polygon([(x+math.cos(a)*r*RNG.uniform(.8, 1.25), y+math.sin(a)*r*RNG.uniform(.8, 1.25)) for a in np.linspace(0, TAU, 7, endpoint=False)]).difference(hueco(1)); slab(q, 1, RNG.uniform(9, 19), pick(['#8b8a8e', '#77767c', '#9c9a98']), stone(), 2.4)
    for sx, sy in ((-1, -1), (1, -1), (-1, 1), (1, 1)): B(stone()).add(tr(rock(17, .8), sx*(A+12), sy*(Bh+12), 9), pick(['#7f7e84', '#929094'])); [T([(sx*(A+8), sy*(Bh+8), 14+j*2), (sx*(A+22+j*4), sy*(Bh+14+j*3), 22+j*3), (sx*(A+30+j*5), sy*(Bh+9+j*8), 24)], 1.5, '#a2542c', metal()) for j in range(3)]
    B(metal()).add(tr(cbox(66, 13, 4, 1), -4, -Bh-13, 21, -.1), '#e8b22e'); [P([(-31+k*13+a-4, -Bh-13+b-(-31+k*13)*.1) for a, b in ((0, 6), (6, 6), (12, -6), (6, -6))], 24.6, 25.4, '#1c1b20', gloss(), .2) for k in range(5)]
    for i in range(12): a = RNG.uniform(0, TAU); s = RNG.choice((-1, 1)); q = (s*(A+RNG.uniform(5, 18)), RNG.uniform(-Bh, Bh)) if i % 2 else (RNG.uniform(-A, A), s*(Bh+RNG.uniform(5, 18))); T([(q[0], q[1], 17), (q[0]+math.cos(a)*7, q[1]+math.sin(a)*7, 17.5), (q[0]+math.cos(a+1)*11, q[1]+math.sin(a+1)*11, 17)], .8, '#ff6a24', glow(3), .2)
    for px, py in ((-A-16, 20), (A+14, -28)): E(px, py, 17, 7, 5, 3, '#5a7a34', soil()); E(px+5, py+6, 16, 5, 5, 3, '#6f8f40', soil())
PUERTAS = [oficina, prehistoria, vikinga, medieval, hielo, egipto, oeste, futuro, destruccion]
if __name__ == '__main__':
    esc = float(sys.argv[2]) if len(sys.argv) > 2 else 1; mu = int(sys.argv[3]) if len(sys.argv) > 3 else 16; start(sun=3.5, elev=48, az=-128, warm=(1, .93, .82), sky=(.5, .62, .9), skyk=.55, soft=4)
    for i, f in enumerate(PUERTAS): seed(300+i); grupo(f, 95+(i % 5)*190, 115+(i//5)*230)
    shoot(sys.argv[1], 0, 0, 950, 460, esc, mu, alpha=True, expo=.05, look='Medium High Contrast')
