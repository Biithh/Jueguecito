from gente import *
import gente
empieza(); BLA, BL2, ROJ, PIEL, PELO, AMA, MET = '#fffaf0', '#c9bfe0', '#e8303a', '#ffbf94', '#5a3016', '#ffc23a', '#c4cede'; gente.PARP = '#e39a72'
G0 = [(0, .03, 1.42), (0, .08, 1.62), (.03, .16, 1.84)]; cadena('gorro', G0, 'head')
cabeza(PIEL, r=(.315, .29, .28), ment=.12); ojos('#2a1a10', PELO, ang=-6, z=1.2, tam=.92); nariz('#ff9a7a', 1.105, .062)
# bigote enorme de puntas rizadas y perilla
dos(lambda s, b: pieza(curva([(s * .01, -.315, 1.055), (s * .1, -.325, 1.03), (s * .2, -.29, 1.02), (s * .3, -.24, 1.07), (s * .315, -.22, 1.15), (s * .27, -.23, 1.17)], [.045, .06, .05, .034, .02, .008], 'head', n=3), degr('#3a1c0c', '#7a4420', .98, 1.1), tris=340))
pieza(caps((0, -.24, .95), (0, -.25, .86), .05, .01), PELO, tris=100); pieza(une(.035, elip((0, .075, 1.2), (.33, .272, .2)), elip((0, .11, 1.04), (.27, .215, .12)), *[caps((math.sin(a) * .2, .07 + math.cos(a) * .17, 1.08), (math.sin(a) * .29, .1 + math.cos(a) * .27, .87 + .03 * (i % 2)), .085, .012) for i, a in enumerate(np.linspace(-1.25, 1.25, 6))], *[caps((s * .3, -.03, 1.2), (s * .305, -.1, 1.03), .05, .012) for s in (1, -1)]), lambda p, n: mezcla(mezcla('#3a1c0c', PELO, np.clip((p[:, 2] - .88) / .3, 0, 1)), '#8a4f26', np.clip(np.sin(np.arctan2(p[:, 0], p[:, 1] - .05) * 11) * 1.4 - .3, 0, 1) * .55), .95, res=.012, tris=760)   # melena corta con mechones, hasta la cinta del gorro
# gorro alto de chef, hinchado y con pliegues
inf = une(.07, *[elip((.17 * math.cos(a), .06 + .16 * math.sin(a), 1.72), (.15, .15, .15), 'gorro1') for a in np.arange(6) * math.tau / 6], elip((.02, .1, 1.82), (.2, .2, .14), 'gorro2'))
blk = lambda p, n: mezcla(BL2, BLA, .55 + n[:, 2] * .6)
pieza(cil((0, .03, 1.34), (0, .05, 1.6), .285, .265, .03, 'head'), lambda p, n: mezcla(BL2, BLA, .55 + .45 * np.sin(np.arctan2(p[:, 0], p[:, 1]) * 16)), tris=600); pieza(cil((0, .03, 1.325), (0, .034, 1.43), .298, .295, .025, 'head'), ROJ, tris=260); pieza(inf, blk, tris=900, blando=.06)
# barrigón con chaquetilla cruzada, pañuelo y mandil
pieza(une(.07, elip((0, 0, .72), (.215, .17, .15), 'chest'), elip((0, -.045, .54), (.25, .235, .2), 'spine'), elip((0, 0, .42), (.2, .17, .1), 'hips')), blk, tris=900)
dos(lambda s, b: [pieza(elip((s * .075, -.2 - .06 * (1 - abs(z - .58) * 4), z), .021, 'spine' if z < .66 else 'chest'), AMA, .6, res=.007, tris=60) for z in (.7, .62, .54)])
pieza(une(.03, toro((0, -.01, .865), .14, .05, 'chest', ap=(1.15, 1, .9)), caps((-.02, -.18, .85), (-.07, -.24, .74), .045, .012, 'chest'), caps((.02, -.18, .85), (.05, -.25, .75), .045, .012, 'chest')), ROJ, tris=380)
man = lambda p: np.maximum(np.abs(np.linalg.norm((p - V(0, -.03, .42)) / V(.275, .265, .3), axis=1) - 1) * .26 - .014, np.maximum(p[:, 2] - .48, np.maximum(.16 - p[:, 2], p[:, 1] + .02)))
pieza(G(man, [], V(-.32, -.34, .12), V(.32, .05, .5)), lambda p, n: np.where(((p[:, 2] > .2) & (p[:, 2] < .235))[:, None], hx(ROJ), mezcla(BL2, BLA, .7 + n[:, 2])), res=.011, tris=500, pesos=lambda v: {'hips': np.clip((v[:, 2] - .15) / .25, .3, 1), 'upperleg.l': np.clip(v[:, 0] * 4, 0, 1) * np.clip((.42 - v[:, 2]) * 3, 0, 1), 'upperleg.r': np.clip(-v[:, 0] * 4, 0, 1) * np.clip((.42 - v[:, 2]) * 3, 0, 1)})
pieza(toro((0, -.02, .47), .232, .03, 'hips', ap=(1.06, 1, 1)), ROJ, tris=300)
piernas('#3f4a6a', '#262c46', '#2a2230', '#15101c', an=.105, x=.125)
brazos(BLA, BL2, PIEL, PIEL, gr=.09, puno=ROJ, mg=1.1)
# cuchillo de cocinero (derecha) y sartén (izquierda)
x = -.62; hs = 'handslot.r'
pieza(caps((x, .2, .73), (x, -.1, .73), .05, .042, hs), ROJ, tris=170); pieza(cil((x, -.1, .73), (x, -.15, .73), .062, .062, .014, hs), AMA, .6, tris=110)
pieza(corta(caja((x - .02, -.38, .73), (.115, .26, .02), .012, hs), medio((-.55, -1, 0), .9)), lambda p, n: np.where((p[:, 0] > -.575)[:, None], hx('#5d6b88'), mezcla('#ffffff', '#b9c8e0', (p[:, 0] + .76) / .18)), .6, res=.009, tris=260)
x = .62; hs = 'handslot.l'
pieza(caps((x, .14, .73), (x, -.22, .73), .032, .028, hs), '#4a2418', tris=130); pieza(caps((x, -.2, .73), (x, -.33, .73), .026, .03, hs), MET, .6, tris=80)
pieza(resta(cil((x - .045, -.53, .73), (x + .055, -.53, .73), .2, .225, .02, hs), cil((x - .01, -.53, .73), (x + .09, -.53, .73), .175, .2, .01, hs), k=.01), degr('#2c2a36', '#5d5a6e', .55, .95), .6, tris=620)
guarda()
