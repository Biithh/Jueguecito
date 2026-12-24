"""Los inventos que salen del bolsillo mágico, vistos desde arriba y mirando a +x, en una fila de 8 celdas: linterna amarilla, cañón de aire, pastelito de dos tapas, abanico de hoja, linterna azul, pañuelo a cuadros, ratón y hélice de gorro. python inventos.py salida.png piezas → img/arte/fx-inventos.webp (js/60-doraemon.js)"""
from brote import *
def plast(n='plast'): return mat(n, .3, noise=.05, ao=.85, coat=.7)
def eje(r, h, x, col, m=None, b=2, z=26): B(m or plast(), True).add(tr(cyl(r, h, 44, b), x, 0, z, 0, 1, ('Y', math.pi/2)), col)   # cilindro tumbado a lo largo de x
def linterna(c, o, luz):
    eje(17, 74, -54, c); eje(18.6, 7, -58, o, acero()); [eje(18, 3.4, -44+i*8, o) for i in range(5)]; eje(19.5, 6, 16, o, acero())
    B(plast(), True).add(tr(lathe([(17, 0), (31, 22), (32, 36), (30, 39)], 48), 20, 0, 26, 0, 1, ('Y', math.pi/2)), c); B(acero(), True).add(tr(torus(31, 3.4, 48, 12), 57, 0, 26, 0, 1, ('Y', math.pi/2)), '#e8eef6')
    B(glow(3), True).add(tr(ball(25, 28), 56, 0, 26, 0, (.42, 1, 1)), luz); B(plast(), True).add(tr(cbox(20, 10, 6, 3), -4, 0, 42), '#e8412f'); B(plast(), True).add(tr(cbox(8, 6, 4, 2), 0, 0, 47), '#ff8d74')
def canon():
    m = plast(); eje(27, 92, -58, '#93a5ba', m, 3, 32); eje(29.5, 8, -60, '#5d6d84', acero(), 3, 32); eje(30, 7, -18, '#5d6d84', acero(), 2, 32); eje(34, 16, 30, '#6d7f97', acero(), 4, 32)
    B(mat('hueco', .9, noise=0), True).add(tr(cyl(25, 3, 44, 1), 45.4, 0, 32, 0, 1, ('Y', math.pi/2)), '#141a26'); B(m, True).add(tr(cbox(34, 13, 10, 4), -34, 0, 54), '#3b4a60'); B(m, True).add(tr(ball(6, 18), -34, 0, 65), '#ffcb3a')
    [B(m, True).add(tr(cbox(26, 3, 3, 1.2), 8, s*9, 57.5), '#dbe6f2') for s in (-1, 1)]
def pastel():   # de medio lado, para que se vea el relleno entre las dos tapas
    m = mat('bizc', .55, noise=.12, nscale=.35, bump=.12, bscale=5, ao=.95, coat=.25); q = .82; pon = lambda g, h, mm, c: B(mm, True).add(tr(g, 0, h*math.sin(q), 34+h*math.cos(q), 0, 1, ('X', -q)), c)
    pon(lathe([(0, -21), (30, -19), (52, -12), (62, -2), (60, 6), (30, 8), (0, 8)], 72), -8, m, '#e2a455'); pon(lathe([(0, -26), (24, -24.6), (45, -19)], 72), -8, m, '#a4531d')
    pon(torus(49, 9, 72, 16), 3, mat('judia', .4, noise=.3, nscale=.2, bump=.5, bscale=2.5, ao=.95, coat=.4), '#5a1d17')
    pon(lathe([(0, -4), (58, -4), (63, 3), (55, 13), (34, 21), (0, 25)], 80), 11, m, '#eab25f'); pon(lathe([(51, 14.4), (46, 18), (30, 24), (0, 27.4)], 80), 11, m, '#a4531d')
def abanico():
    an = lambda x: 46*math.sin(math.pi*max(0, min(1, (x+16)/100))**.72)**.8; slab(Polygon([(x, an(x)) for x in np.linspace(-16, 84, 50)]+[(x, -an(x)) for x in np.linspace(84, -16, 50)]), 10, 18, '#36a248', mat('hojab', .5, noise=.16, nscale=.5, coat=.35, ao=.9), 5)
    for s in (-1, 1):
        for i in range(6): x = -6+i*12; dx = 22-i*2; y = min(an(x+dx), an(x))*.86; B(tallo(), True).add(tube([(x, 0, 19), (x+dx*.45, s*y*.55, 19), (x+dx, s*y, 18)], 1.7, 8, r1=.6), '#9be07a')
    B(tallo(), True).add(tube([(-22, 0, 20), (78, 0, 19)], 2.8, 10, r1=1), '#b4ec8c'); B(wood(), True).add(tube([(-82, 0, 16), (-14, 0, 18)], 6, 14), '#a8712f'); [B(tela_(), True).add(tr(torus(6.6, 1.6, 20, 8), -74+i*5, 0, 16, 0, 1, ('Y', math.pi/2)), '#d8392c') for i in range(5)]
def panuelo():
    def cf(X, Y, Z): X, Y = X.ravel(), Y.ravel(); q = (np.floor((X+60)/24)+np.floor((Y+60)/24)) % 2; c = np.where(q[:, None] > 0, lin('#d42f34'), lin('#3f6fd8')); e = np.minimum(60-np.abs(X), 60-np.abs(Y)); return np.where((e < 4)[:, None], lin('#f7f0de'), c)
    terrain(-60, -60, 60, 60, 1.5, lambda X, Y: 16+5*np.sin(X*.09+Y*.05)+3.4*np.sin(Y*.13-X*.04+1)+7*np.clip((np.abs(X)+np.abs(Y)-80)/40, 0, 1), cf, mat('panu', .75, noise=.08, nscale=.6, bump=.15, bscale=50, ao=.9), True, None, 'panu')
def raton():
    p = mat('pelito', .75, noise=.16, nscale=.3, bump=.3, bscale=9, ao=.95); B(p, True).add(tr(ball(34, 40), -14, 0, 20, 0, (1.35, .95, .8)), '#8b93a3'); B(p, True).add(tr(ball(23, 36), 30, 0, 21, 0, (1.35, .92, .85)), '#9aa2b1')
    for s in (-1, 1):
        B(p, True).add(tr(cyl(15, 5, 36, 2.4), 18, s*22, 30, 0, 1, ('Y', -.35)), '#8b93a3'); B(p, True).add(tr(cyl(10.5, 2, 32, 1), 19, s*22, 35, 0, 1, ('Y', -.35)), '#f2a6b4'); B(mat('ojito', .1, noise=0, coat=1), True).add(tr(ball(4.4, 18), 44, s*9.5, 34), '#0d0f16')
        for q in (-.35, .05, .45): B(acero()).add(tube([(54, s*5, 24), (58+8*math.cos(q), s*24, 24+q*8)], .7, 5, r1=.3), '#e6eaf0')
        B(p, True).add(tr(ball(6, 14), 14, s*27, 6, 0, (1.4, .8, .6)), '#f2a6b4'); B(p, True).add(tr(ball(7, 14), -36, s*28, 6, 0, (1.6, .8, .6)), '#f2a6b4')
    B(plast(), True).add(tr(ball(5.4, 18), 61, 0, 24), '#f0808f'); B(p, True).add(tube([(-54, 0, 14), (-68, 8, 9), (-76, 24, 8), (-68, 40, 8), (-54, 46, 8)], 3.4, 10, r1=1.2), '#e59aa8')
def helice():
    o = plast(); B(o, True).add(tr(lathe([(17, 0), (17, 4), (11, 12), (4, 15)], 40), 0, 0, 4), '#f0b41e'); B(o, True).add(cyl(4, 30, 20, 1), '#ffd75a')
    for s in (-1, 1): slab(Polygon([(s*3, -5)]+[(s*x, -5-9*math.sin(math.pi*min(1, x/84)**.7)) for x in np.linspace(6, 82, 18)]+[(s*x, 5+5*math.sin(math.pi*min(1, x/84)**.7)) for x in np.linspace(82, 6, 18)]+[(s*3, 5)]), 28, 32, '#ffcf3d' if s > 0 else '#f7c02a', o, 1.6)
    B(o, True).add(tr(ball(9, 24), 0, 0, 34), '#e8412f')
def inventos(out):
    seed(41)
    for i, f in enumerate((lambda: linterna('#f3bd2f', '#4d5a70', '#fff3b0'), canon, pastel, abanico, lambda: linterna('#2f9be8', '#1f4e86', '#d6f3ff'), panuelo, raton, helice)): grupo(f, 100+i*200, 100)
    shoot(out, 0, 0, 1600, 200, float(os.environ.get('ESC', 1)), int(os.environ.get('MU', 40)), alpha=True, expo=-.2)
if __name__ == '__main__': correr('inventos', [], {'piezas': inventos})
