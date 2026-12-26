# Proyectiles de los jefes: ESC=2 python -B balas.py salida.png piezas → fx-balas.webp (celdas de 64 unidades: 0 calavera del Rey, 1 esquirla de la Torre, 2 gema del Guardián, 3 ojo de El Ojo del Asedio). La esquirla y el ojo miran hacia +x
from vehiculos import *
def hueso(c='h'): return mat('hueso'+c, .5, noise=.3, nscale=.5, bump=.35, bscale=.6, ao=.95, coat=.15)
def cri(c): return mat('cri'+c, .1, noise=.25, nscale=.3, ao=.6, coat=.9, emit=.06)
def ov(x, y, a, b, n=30): return shapely.affinity.scale(Point(x, y).buffer(1, n), a, b, origin=(x, y))
def calavera():   # de cara, con cuencas encendidas y la mandíbula abierta
    H = hueso(); B(H, True).add(tr(lathe([(19, 0), (21, 6), (19, 13), (13, 18), (5, 20.4), (.3, 20.8)], 40), 0, -5, 0), '#efe4c8')
    B(H, True).add(prism(unary_union([ov(0, 6, 15, 10), ov(-11, 5, 6, 6), ov(11, 5, 6, 6)]), 0, 16, 4), '#e6d8b6'); B(H, True).add(prism(shapely.geometry.box(-8.6, 9, 8.6, 17).buffer(1.5), 0, 13.5, 2.4), '#e2d3ae')
    B(H, True).add(prism(ov(0, 22, 10.5, 5.6).difference(ov(0, 16.4, 8.6, 4.6)), 0, 10, 2.4), '#d9c79e')
    for s in (-1, 1): B(mat('hueco', .8), True).add(prism(shapely.affinity.rotate(ov(s*8, 2, 6.2, 7), s*-14), 14, 20.6, .8), '#1a0a2c'); B(glow(5), True).add(tr(ball(2.9, 16), s*7.6, 2.6, 20), '#c79aff')
    B(mat('hueco', .8)).add(prism(Polygon([(0, 7), (-3, 12.4), (3, 12.4)]), 12, 17.4, .5), '#1a0a2c')
    for k in range(5): B(H).add(tr(cbox(2.9, 4.6, 5, .9), (k-2)*3.5, 16.6, 10), '#fbf3dc')
    for k in range(4): B(H).add(tr(cbox(2.7, 3.6, 4, .9), (k-1.5)*3.5, 20.4, 8), '#f3e8c8')
    B(mat('hueco', .8), True).add(tube([(4, -20, 14), (6, -15, 18.6), (3, -11, 20.4), (6, -7, 21)], .8, 6), '#5a452c')
def esquirla():   # cuarzo largo tallado
    m = cri('r'); n = 6
    def aguja(L0, L1, r, x, y, z, c, rot=0): B(m).add(tr(lathe([(.2, 0), (r, L0), (r*.9, L0+(L1-L0)*.45), (.2, L1)], n), x, y, z, rot=math.pi/2+rot, tilt=('X', math.pi/2)), c)
    aguja(13, 56, 10.5, -28, 0, 14, '#e0409a'); aguja(8, 30, 5.6, -25, 6, 10, '#b81f78', -.42); aguja(8, 28, 5.2, -25, -6, 10, '#ff7cc0', .46); B(glow(4), True).add(tr(ball(2.2, 14), -12, 0, 24), '#fff0fa')
def gema():   # rombo de amatista en engaste de oro
    m = cri('v'); B(m).add(tr(lathe([(17, 8), (17.6, 10), (11, 19), (.2, 20)], 8), 0, 0, 0), '#c22fe8'); B(m).add(tr(lathe([(9, 0), (17, 8)], 8, False), 0, 0, 0), '#6a1080'); B(gold(), True).add(tr(torus(18.4, 2.3, 40, 8), 0, 0, 8), '#ffce54'); [B(gold(), True).add(tr(ball(3.1, 12), math.cos(a)*18.4, math.sin(a)*18.4, 9.6), '#ffe08a') for a in np.linspace(0, TAU, 5)[:-1]]; B(glow(3), True).add(tr(cyl(2.6, 1, 8, .3), 0, 0, 19.8), '#ffe9ff')
def globo():   # ojo suelto de El Ojo del Asedio: mira hacia +x y arrastra el nervio
    m = mat('ojo', .16, noise=.12, nscale=.4, ao=.7, coat=1); B(m, True).add(tr(ball(17, 40), 4, 0, 17), '#f4ead8'); B(m, True).add(tr(ball(9.8, 30), 10.4, 0, 25.6), '#d11f3c'); B(m, True).add(tr(ball(7.2, 30), 12.2, 0, 29.2), '#ff8a3a'); B(gloss(), True).add(tr(ball(4.6, 24), 13.4, 0, 32.6), '#170308'); B(glow(4), True).add(tr(ball(1.5, 12), 11, -3, 36.6), '#ffffff')
    for k in range(9): a = 1.3+k*.45; B(gloss(), True).add(tube([(4+math.cos(a+q*.25*(-1)**k)*17.2*math.cos(q*.9), math.sin(a+q*.25*(-1)**k)*17.2*math.cos(q*.9), 17+17.2*math.sin(q*.9)) for q in np.linspace(.12, .95, 7)], .75, 6, r1=.25), '#c8283c')
    for k, (y, c) in enumerate(((-5, '#a01c34'), (0, '#c8324a'), (5, '#8a1430'))): B(gloss(), True).add(tube([(-11, y*.7, 14), (-17, y*1.1+1.5, 13), (-23, y*1.2-2, 11), (-29, y*1.6+1, 9)], 3, 9, r1=.5), c)
def piezas(out):
    for i, f in enumerate((calavera, esquirla, gema, globo)): seed(20+i); grupo(f, 32+i*64, 32)
    shoot(out, 0, 0, 256, 64, float(os.environ.get('ESC', 2)), int(os.environ.get('MU', 48)), alpha=True, expo=.05)
if __name__ == '__main__': correr('balas', [], {'piezas': piezas})
