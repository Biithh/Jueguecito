"""Palomas de la base y las ciudades: fila de ocho celdas de 130 (cuatro plumajes posados y los mismos volando). Diseño propio. python aves.py salida.png"""
from kit import *
import sys
PL = [('#8f98ae', '#a9b1c4', '#4a5164', '#4f8f7a'), ('#efebe4', '#fbf9f4', '#cfc8bc', '#e6ded2'), ('#a06a4a', '#c08a66', '#6a4230', '#8a5a6a'), ('#4a5162', '#666f84', '#2a2f3c', '#3f7a78')]   # cuerpo, alas, remeras, cuello
def el(x, y, z, a, b, c, col, m=None, rot=0): B(m or cloth(), True).add(tr((ball(1, 26)[0]*np.array([a, b, c]), ball(1, 26)[1]), x, y, z, rot=rot), col)
def pluma(x, y, z, L, w, rot, col): B(cloth()).add(tr(prism(Polygon([(0, -w*.4), (L*.7, -w*.5), (L*.93, -w*.3), (L, 0), (L*.93, w*.3), (L*.7, w*.5), (0, w*.4)]), 0, 1, .4), x, y, z, rot=rot), jit(col, .05))
def paloma(x, y, i, vuela):
    c, al, re, cu = PL[i]
    for k in range(-3, 4): pluma(x-20, y+k*1.6, 7+.55*(k+3), 25 if vuela else 22, 6.5, math.pi+k*(.16 if vuela else .09), c if k % 2 else mix(c, re, .55))
    el(x-2, y, 13, 26, 15.5, 11, c)
    for s in (-1, 1):
        if vuela:   # ala abierta: plumas largas en abanico, cobertoras encima
            for k in range(9): a = s*(1.02+k*.115); pluma(x+4-k*1.5, y+s*(8+k*1.2), 15-k*.25, 50-abs(k-3)*3.2, 9.5, a, mix(al, re, .15+.1*k))
            for k in range(7): a = s*(1.05+k*.14); pluma(x+4-k*1.6, y+s*6, 17-k*.2, 27-abs(k-2)*1.5, 9, a, al)
        else:   # ala plegada sobre el costado, con sus dos franjas
            for k in range(7): pluma(x+9-k*2.6, y+s*(13.2-k*.5), 14+k*.45, 25+k*1.7, 8.4, math.pi-s*(.02+k*.035), al)
            for k in range(4): pluma(x-13-k*2, y+s*(12.6-k*2.1), 16.4+k*.4, 21, 5, math.pi-s*(.06+k*.05), re)
            for d in (0, 8): B(cloth()).add(tr(prism(sbox(-2, -6.4, 2, 6.4), 0, 1, .3), x-9-d, y+s*9.6, 18.4, rot=s*.25), re)
    el(x+17, y, 16, 11, 9.6, 9, cu, gloss()); el(x+20, y, 17, 6.5, 8.8, 7.6, mix(cu, '#a86aa8', .45), gloss()); el(x+27, y, 20, 9.2, 8, 7.6, mix(c, cu, .3))
    [el(x+30.5, y+s*5.6, 23.6, 1.7, 1.4, 1.5, '#ff8a3a', gloss()) for s in (-1, 1)]; [el(x+31, y+s*5.9, 24.6, .8, .8, .7, '#1a1210', gloss()) for s in (-1, 1)]
    B(gloss()).add(tr(prism([(0, -2.4), (9, -.7), (9, .7), (0, 2.4)], 0, 2.4, .8), x+34.5, y, 19), '#e8c8a0'); el(x+36, y, 21.6, 2, 2.2, 1.2, '#f4efe6')
if __name__ == '__main__':
    start(sun=3.7, elev=52, az=-130, soft=2.5)
    for i in range(4): seed(50+i); paloma(65+i*130, 65, i, False); paloma(585+i*130, 65, i, True)
    shoot(sys.argv[1], 0, 0, 1040, 130, 1.4, 64, alpha=True)
