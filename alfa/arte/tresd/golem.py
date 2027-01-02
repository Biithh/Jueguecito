# Gólem: bloques de roca con musgo, runas y corazón turquesa. Esqueleto grande de KayKit.
from taller import *
empieza('kaykit-skeletons/skeleton-golem.glb'); R1, R2, R3, TUR, MUS = '#5c6fa8', '#2a3262', '#a4b8e6', '#35ffe0', '#5f9a3a'
import random; random.seed(4)
def roca(p, n): b = .5 + .5 * ruido(p * 5.0, 2); return mezcla(mezcla(R2, R1, .55 + n[:, 2] * .55 + .2 * b), R3, np.clip(n[:, 2] - .55, 0, 1) * 1.5)
def musgo(p, n): q = np.minimum((n[:, 2] - .45) * 2.2, ruido(p * 4.0, 5) + .15); C = mezcla('#2c6b3c', '#86b84e', .25 + n[:, 2] * .45 + .35 * ruido(p * 9, 3)); C = np.where((q < .16)[:, None], hx('#1b4636'), C); return np.where((q > 0)[:, None], C, roca(p, n))   # mancha con borde oscuro, no un velo verde
def tono(a, b, c): return lambda p, n: mezcla(mezcla(a, b, .55 + n[:, 2] * .55 + .2 * (.5 + .5 * ruido(p * 5.0, 2))), c, np.clip(n[:, 2] - .55, 0, 1) * 1.5)
oscura, clara = tono('#20264a', '#4a5684', '#7c8cba'), tono('#4c5a90', '#8394c8', '#bccdf2')
def bloque(c, m, h, rot=(0, 0, 0), cor=7, col=roca, tris=420, red=.05, res=.03):   # roca tallada: caja con esquinas cortadas al azar
    c0, L = V(*c), []; M = rotm(rot)
    for _ in range(cor): d = V(random.choice((-1, 1)) * random.uniform(.5, 1), random.choice((-1, 1)) * random.uniform(.5, 1), random.choice((-1, 1)) * random.uniform(.4, 1)); d /= np.linalg.norm(d); e = (np.abs(d) * V(*m)).sum() * random.uniform(.74, .86); dw = M @ d; L.append(medio(tuple(dw), float(dw @ c0) + e))
    g = corta(caja(c, m, red, h, rot), *L); H = min(m) * .3; s0 = random.randrange(99)
    def pinta(p, n):   # arista gastada y clara, plano liso con alguna grieta y base en sombra
        C = col(p, n); e = np.clip(1 + g.f(p - n * H) / H, 0, 1); k = np.clip((e - .42) / .4, 0, 1)[:, None] * (.5 + .5 * np.clip(n[:, 2] + .5, 0, 1))[:, None]; r = np.abs(ruido(p * 3.1, s0)) < .045; C = C * (1 - .34 * (r & (e < .5)))[:, None]
        return C * (1 - .62 * k) + (C * .45 + hx('#d3e2ff') * .6) * .62 * k
    pieza(engorda(g, .004), pinta, res=res, tris=int(tris * 2.1))
Lu = lambda p, n: mezcla('#0c9a90', '#6dffe6', .45 + n[:, 1] * -.5)
bloque((0, .06, 1.95), (.68, .58, .44), 'chest', col=musgo, tris=900, cor=10, res=.035); bloque((0, .02, 1.42), (.46, .42, .28), 'spine', tris=420, col=oscura); bloque((0, 0, 1.02), (.5, .42, .22), 'hips', tris=420, col=oscura)
pieza(elip((0, -.5, 1.92), (.25, .17, .25), 'chest'), Lu, .2, res=.02, tris=260); pieza(rugoso(toro((0, -.52, 1.92), .28, .07, 'chest', rot=(90, 0, 0)), .012, 14), roca, res=.02, tris=420)
for a in np.arange(5) * math.tau / 5 + .3: pieza(curva([(.33 * math.cos(a), -.55, 1.92 + .33 * math.sin(a)), (.44 * math.cos(a + .2), -.545, 1.92 + .38 * math.sin(a + .2)), (.6 * math.cos(a), -.5, 1.92 + .44 * math.sin(a))], [.038, .034, .008], 'chest'), Lu, .2, res=.015, tris=90)
agranda((0, -.1, 2.3), 1.35)
# cabeza baja entre los hombros, ceja de piedra y dos ojos
bloque((0, -.2, 2.52), (.34, .32, .27), 'head', col=musgo, tris=620); dos(lambda s, b: bloque((s * .17, -.5, 2.655), (.2, .12, .075), 'head', rot=(10, -s * 20, 0), tris=260, cor=5, col=clara)); bloque((0, -.44, 2.3), (.3, .19, .1), 'head', tris=340, cor=6, col=clara)
pieza(caja((0, -.5, 2.49), (.305, .05, .15), .03, 'head'), '#0b0e22', .2, res=.018, tris=160)
dos(lambda s, b: pieza(une(.02, caps((s * .085, -.545, 2.455), (s * .235, -.53, 2.525), .046, .072, 'head')), lambda p, n: mezcla('#14e0cf', '#f2fffc', 1.3 - np.hypot((np.abs(p[:, 0]) - .2) / .13, (p[:, 2] - 2.55) / .1)), .2, res=.01, tris=170))
# mandíbula que asoma con dos colmillos de piedra
dos(lambda s, b: pieza(caps((s * .17, -.6, 2.36), (s * .19, -.62, 2.47), .05, .012, 'head'), clara, tris=90))
bloque((.27, -.04, 2.74), (.12, .13, .13), 'head', rot=(12, 48, 20), tris=240, cor=5); bloque((-.3, -.02, 2.68), (.1, .12, .09), 'head', rot=(-8, -62, -15), tris=200, cor=5, col=musgo)   # dos salientes bajos y desiguales: altos e iguales parecían orejas de conejo
agranda()
def brazo(s, b):
    bloque((s * .78, .02, 2.0), (.36, .36, .33), 'upperarm.' + b, rot=(0, s * 14, 0), col=musgo, tris=620, cor=9); bloque((s * 1.12, 0, 1.87), (.17, .17, .17), 'upperarm.' + b, tris=260, cor=5)
    bloque((s * 1.44, 0, 1.87), (.27, .27, .26), 'lowerarm.' + b, tris=520, cor=8); pieza(toro((s * 1.27, 0, 1.87), .19, .045, 'lowerarm.' + b, rot=(0, 90, 0)), Lu, .2, res=.02, tris=260)
    bloque((s * 1.8, 0, 1.82), (.3, .41, .33), 'hand.' + b, tris=620, cor=9)
    for i, y in enumerate((-.33, -.11, .11, .33)):   # cuatro dedos de piedra separados, con nudillo, y el pulgar por delante
        bloque((s * 2.12, y, 1.9), (.13, .088, .15), 'hand.' + b, rot=(0, s * 12, 0), tris=150, col=clara, cor=3, red=.03, res=.025); bloque((s * 2.2, y, 1.66), (.12, .082, .16), 'hand.' + b, rot=(0, s * -16, 0), tris=150, col=clara, cor=3, red=.03, res=.025)
    bloque((s * 1.95, -.46, 1.68), (.19, .1, .11), 'hand.' + b, rot=(0, s * 24, s * 18), tris=160, col=clara, cor=3, red=.03, res=.025)
    pieza(curva([(s * .62, -.3, 2.2), (s * .72, -.12, 2.33), (s * .84, .04, 2.34), (s * .92, .2, 2.24)], [.014, .05, .044, .014], 'upperarm.' + b), Lu, .2, res=.016, tris=160)
    pieza(curva([(s * 1.28, -.12, 2.1), (s * 1.42, .02, 2.14), (s * 1.6, -.1, 2.1)], [.014, .048, .014], 'lowerarm.' + b), Lu, .2, res=.016, tris=120)
def puno(s, b):   # el puño se ve enorme al golpear: por fuera lleva placa, cristales y una runa en cada cara; liso parecía un bloque de cristal
    B = 'hand.' + b; bloque((s * 1.83, .02, 2.13), (.2, .27, .07), B, rot=(0, s * 4, 0), tris=200, cor=5, col=clara, red=.03); bloque((s * 1.8, .4, 1.84), (.2, .07, .22), B, rot=(0, 0, s * -4), tris=200, cor=5, col=clara, red=.03); bloque((s * 1.8, .02, 1.5), (.18, .24, .06), B, tris=180, cor=5, col=clara, red=.03)
    for x, y, z, dx, dy, dz in ((1.66, .1, 2.18, -.16, .06, .3), (1.84, .2, 2.18, -.06, .12, .26), (1.72, .46, 1.94, -.12, .26, .1), (1.9, .46, 1.8, -.02, .24, -.04)): pieza(caps((s * x, y, z), (s * (x + dx), y + dy, z + dz), .09, .008, B), lambda p, n: mezcla('#0f9c8c', '#c8fff6', .5 + .5 * n[:, 2]), .25, res=.02, tris=110)
    for P in ([(-.12, -.16, 2.205), (.0, -.02, 2.215), (-.06, .1, 2.215)], [(-.14, .475, 1.72), (.02, .48, 1.86), (.1, .475, 1.7)], [(-.12, -.14, 1.435), (.02, .02, 1.43), (-.08, .16, 1.435)]): pieza(curva([(s * 1.84 + s * x, y, z) for x, y, z in P], [.02, .036, .012], B), Lu, .2, res=.014, tris=100)
dos(brazo); dos(puno)
def pierna(s, b): bloque((s * .25, 0, .72), (.2, .2, .2), 'upperleg.' + b, tris=320, col=oscura); bloque((s * .27, .01, .38), (.2, .21, .2), 'lowerleg.' + b, tris=360, col=oscura); bloque((s * .28, -.1, .12), (.24, .34, .13), 'foot.' + b, tris=420, cor=8)
dos(pierna)
for c, r in (((.34, .4, 2.3), .15), ((-.4, .34, 2.28), .13), ((0, .5, 2.2), .17), ((.14, .62, 1.9), .11), ((-.2, .62, 1.95), .1)): pieza(caps((c[0], c[1] - .05, c[2] - .1), (c[0] * 1.35, c[1] * 1.5, c[2] + .46), r, .01, 'chest'), lambda p, n, z=c[2]: mezcla('#0f9c8c', '#c8fff6', (p[:, 2] - z) / .42), .25, res=.022, tris=140)   # cristales de la espalda
guarda()
