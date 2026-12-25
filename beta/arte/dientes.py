# python dientes.py foto.png salida.png  → rellena los huecos negros en sierra que quedan entre el suelo y el borde del barranco del oeste (no toca la mina ni el tren)
import sys, numpy as np
from PIL import Image
A = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32).copy(); H, W, _ = A.shape
R = np.zeros((H, W), bool); R[790:, :1080] = True; R[1790:2160, :470] = False; m = (A.max(2) < 44) & R
for _ in range(2):
    d = m.copy()
    for a in (0, 1):
        for s in (1, -1): d |= np.roll(m, s, a)
    m = d & R
k = ~m
while not k.all():
    S = np.zeros_like(A); N = np.zeros((H, W), np.float32)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): kk = np.roll(k, (dy, dx), (0, 1)); S += np.roll(A, (dy, dx), (0, 1)) * kk[..., None]; N += kk
    n = ~k & (N > 0); A[n] = S[n] / N[n][:, None]; k |= n
A[m] += np.random.default_rng(1).normal(0, 3, (int(m.sum()), 1)); Image.fromarray(A.clip(0, 255).astype(np.uint8)).save(sys.argv[2])
