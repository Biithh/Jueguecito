# Gólem: bloques de roca con musgo, runas y corazón turquesa. Esqueleto grande de KayKit.
from taller import *
empieza('kaykit-skeletons/skeleton-golem.glb'); R1, R2, R3, TUR, MUS = '#6f6a7c', '#3c3748', '#a9a2b4', '#35ffe0', '#5f9a3a'
import random; random.seed(4)
def roca(p, n): b = .5 + .5 * ruido(p * 5.0, 2); return mezcla(mezcla(R2, R1, .55 + n[:, 2] * .55 + .2 * b), R3, np.clip(n[:, 2] - .55, 0, 1) * 1.5)
def musgo(p, n): k = (n[:, 2] > .45) & (ruido(p * 4.0, 5) > .0); return np.where(k[:, None], mezcla('#3f7a2c', '#8fc84a', .4 + n[:, 2] * .5 + .25 * ruido(p * 30)), roca(p, n))
def bloque(c, m, h, rot=(0, 0, 0), cor=7, col=roca, tris=420, red=.05, res=.03):   # roca tallada: caja con esquinas cortadas al azar
    c0, L = V(*c), []; M = rotm(rot)
    for _ in range(cor): d = V(random.choice((-1, 1)) * random.uniform(.5, 1), random.choice((-1, 1)) * random.uniform(.5, 1), random.choice((-1, 1)) * random.uniform(.4, 1)); d /= np.linalg.norm(d); e = (np.abs(d) * V(*m)).sum() * random.uniform(.74, .86); dw = M @ d; L.append(medio(tuple(dw), float(dw @ c0) + e))
    g = corta(caja(c, m, red, h, rot), *L); pieza(engorda(g, .004), col, res=res, tris=tris)
Lu = lambda p, n: mezcla('#0fae9c', '#b8fff2', .5 + n[:, 1] * -.5)
bloque((0, .02, 1.95), (.66, .42, .42), 'chest', col=musgo, tris=900, cor=10, res=.035); bloque((0, .0, 1.42), (.42, .32, .26), 'spine', tris=420); bloque((0, 0, 1.02), (.46, .34, .2), 'hips', tris=420)
pieza(elip((0, -.36, 1.92), (.19, .14, .19), 'chest'), Lu, .2, res=.02, tris=260); pieza(rugoso(toro((0, -.39, 1.92), .215, .065, 'chest', rot=(90, 0, 0)), .012, 14), roca, res=.02, tris=420)
for a in np.arange(5) * math.tau / 5 + .3: pieza(curva([(.27 * math.cos(a), -.43, 1.92 + .27 * math.sin(a)), (.38 * math.cos(a + .2), -.425, 1.92 + .34 * math.sin(a + .2)), (.5 * math.cos(a), -.4, 1.92 + .42 * math.sin(a))], [.024, .02, .006], 'chest'), Lu, .2, res=.015, tris=90)
# cabeza baja entre los hombros, ceja de piedra y dos ojos
bloque((0, -.2, 2.52), (.34, .32, .27), 'head', col=musgo, tris=620); bloque((0, -.47, 2.62), (.33, .11, .085), 'head', rot=(12, 0, 0), tris=300, cor=5); bloque((0, -.4, 2.35), (.27, .16, .1), 'head', tris=300, cor=5)
dos(lambda s, b: pieza(caja((s * .145, -.505, 2.5), (.085, .04, .052), .02, 'head', rot=(0, s * 14, 0)), Lu, .2, res=.014, tris=110))
dos(lambda s, b: bloque((s * .2, -.05, 2.86), (.085, .09, .17), 'head', rot=(10, s * 20, 0), tris=240, cor=5))
def brazo(s, b):
    bloque((s * .78, .02, 2.0), (.36, .36, .33), 'upperarm.' + b, rot=(0, s * 14, 0), col=musgo, tris=620, cor=9); bloque((s * 1.12, 0, 1.87), (.17, .17, .17), 'upperarm.' + b, tris=260, cor=5)
    bloque((s * 1.44, 0, 1.87), (.27, .27, .26), 'lowerarm.' + b, tris=520, cor=8); pieza(toro((s * 1.27, 0, 1.87), .19, .045, 'lowerarm.' + b, rot=(0, 90, 0)), Lu, .2, res=.02, tris=260)
    bloque((s * 1.84, 0, 1.8), (.28, .33, .29), 'hand.' + b, tris=620, cor=9)
    for y in (-.24, -.08, .08, .24): bloque((s * 2.1, y, 1.76), (.13, .085, .17), 'hand.' + b, tris=200, cor=4, red=.03, res=.025)
    pieza(curva([(s * .62, -.3, 2.2), (s * .72, -.12, 2.33), (s * .84, .04, 2.34), (s * .92, .2, 2.24)], [.01, .032, .028, .01], 'upperarm.' + b), Lu, .2, res=.016, tris=160)
    pieza(curva([(s * 1.28, -.12, 2.1), (s * 1.42, .02, 2.14), (s * 1.6, -.1, 2.1)], [.01, .03, .01], 'lowerarm.' + b), Lu, .2, res=.016, tris=120)
dos(brazo)
def pierna(s, b): bloque((s * .25, 0, .72), (.2, .2, .2), 'upperleg.' + b, tris=320); bloque((s * .27, .01, .38), (.2, .21, .2), 'lowerleg.' + b, tris=360); bloque((s * .28, -.1, .12), (.24, .34, .13), 'foot.' + b, tris=420, cor=8)
dos(pierna)
for c, r in (((.3, .25, 2.36), .1), ((-.36, .18, 2.36), .085), ((0, .3, 2.33), .075)): pieza(caps((c[0], c[1], c[2] - .08), (c[0] * 1.25, c[1] * 1.3, c[2] + .28), r, .01, 'chest'), lambda p, n: mezcla('#0f9c8c', '#a8fff0', (p[:, 2] - 2.3) / .3), .25, res=.018, tris=130)   # cristales de la espalda
guarda()
