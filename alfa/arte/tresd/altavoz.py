# Altavoz de la Rockera: mueble negro con cantoneras de metal, cuatro conos y una cresta rosa. Mira hacia -y. Los conos laten (huesos c1-c4).
from taller import *
empieza_libre([('raiz', (0, 0, 0), (0, 0, .1), None)] + [(f'c{i + 1}', (x, -.3, z), (x, -.4, z), 'raiz') for i, (x, z) in enumerate(((-.27, .36), (.27, .36), (-.27, .88), (.27, .88)))])
NEG, NE2, MET, ROS, AMA, CIA = '#3a3052', '#1d1730', '#dfe6ff', '#ff3f9c', '#ffd23a', '#3fe0ff'
pieza(resta(caja((0, 0, .64), (.6, .3, .6), .07, 'raiz'), caja((0, -.36, .62), (.52, .1, .52), .03, 'raiz'), k=.02), lambda p, n: mezcla(NE2, NEG, .4 + n[:, 2] * .8), .6, res=.02, tris=900)
pieza(caja((0, -.27, .62), (.53, .03, .53), .02, 'raiz'), '#15101f', res=.02, tris=120)
pieza(une(.0, *[caja((s * .55, y, z), (.085, .085, .085), .035, 'raiz') for s in (1, -1) for y in (-.25, .25) for z in (.1, 1.18)]), degr('#8b96b8', MET, 0, 1.2), .6, res=.015, tris=900)
pieza(casca(caja((0, -.3, .62), (.5, .02, .5), .02, 'raiz'), .0) if False else une(0, *[caps((a, -.315, b), (c, -.315, d), .022, .022, 'raiz') for a, b, c, d in ((-.5, .12, .5, .12), (.5, .12, .5, 1.12), (.5, 1.12, -.5, 1.12), (-.5, 1.12, -.5, .12))]), ROS, .2, res=.012, tris=420)
for i, (x, z) in enumerate(((-.27, .36), (.27, .36), (-.27, .88), (.27, .88))):
    h = f'c{i + 1}'; pieza(toro((x, -.32, z), .19, .04, h, rot=(90, 0, 0)), MET, .6, res=.012, tris=260); pieza(resta(cil((x, -.28, z), (x, -.34, z), .18, .18, .01, h), elip((x, -.42, z), (.16, .11, .16), h), k=.01), '#4a3a66', res=.012, tris=200); pieza(elip((x, -.33, z), (.075, .06, .075), h), (ROS, CIA, AMA, ROS)[i], .2, res=.01, tris=120)
# cabezal con mandos y la cresta de pinchos
pieza(caja((0, .0, 1.36), (.5, .24, .13), .05, 'raiz'), lambda p, n: mezcla('#b0126a', ROS, .5 + n[:, 2] * .6), .6, res=.016, tris=360)
pieza(une(0, *[cil((x, -.22, 1.36), (x, -.29, 1.36), .045, .04, .01, 'raiz') for x in (-.33, -.16, .01, .18)]), AMA, .6, res=.01, tris=320); pieza(elip((.36, -.24, 1.36), (.05, .04, .05), 'raiz'), CIA, .2, res=.01, tris=80)
pieza(une(.01, *[caps((x, .0, 1.46), (x * 1.15, .08, 1.68 - abs(x) * .25), .06, .008, 'raiz') for x in (-.32, -.16, 0, .16, .32)]), degr(MET, '#ffffff', 1.45, 1.7), .6, res=.014, tris=360)
guarda()
