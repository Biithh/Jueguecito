# piel.py foto.png hoja.webp : aclara y entibia las hojas blancas que se tiñen de piel o de tela (puno, palma, brazo) para que el color salga igual de vivo que en la cara
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(float); L = np.clip(a[..., :3].mean(-1, keepdims=True)/233, 0, 1)
v = 252*L**.78; T = np.array([1.0, .955, .93])*(1-L)+np.array([1, 1, 1])*L   # las sombras tiran a cálido, no a azul
Image.fromarray(np.dstack([np.clip(v*T, 0, 255), a[..., 3:]]).round().astype('uint8'), 'RGBA').save(sys.argv[2], quality=93, method=6)
