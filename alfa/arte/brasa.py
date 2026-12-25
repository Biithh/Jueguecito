"""Hoja fx-brasa.webp: la bola de fuego de fx-fuego.webp sin color, para teñirla en el juego. Arriba 4×4 del cuerpo en gris; abajo 4×4 del corazón encendido.
python brasa.py ../img/arte/fx-fuego.webp ../img/arte/fx-brasa.webp"""
import sys, numpy as np; from PIL import Image
A = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32)/255; R, G, B, al = [A[..., i] for i in range(4)]
ss = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1)); lum = .3*R+.59*G+.11*B; f = np.maximum(ss(.28, .62, (R-B)/np.maximum(R, .02)), ss(.8, .95, G))*ss(.3, .6, R)   # f: cuánto arde; lo demás es humo
V = lum*.62*(1-f)+(.3+.8*np.clip(G*1.25, 0, 1)**.8)*f; N = ss(.3, .78, G)**.8*f*al; al = al*(.5+.5*f)   # el humo, translúcido: lo que manda es la energía
c = lambda v, a: np.dstack([v]*3+[a]); o = np.vstack([c(V, al), c(np.ones_like(N), N)]); Image.fromarray((np.clip(o, 0, 1)*255).astype(np.uint8)).save(sys.argv[2], quality=86, method=6)
