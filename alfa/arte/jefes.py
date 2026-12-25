"""Los jefes en 3D, vistos desde arriba y mirando a la derecha. Diseño propio, con la silueta y el color de js/137-jefes.js.
python jefes.py tipo salida.png [muestras] → img/arte/jefe-<tipo>.webp: 12 posturas (fila de arriba) y las mismas 12 en segunda fase (abajo).
python jefes.py piezas salida.png → img/arte/jefe-piezas.webp: lo que el juego gira por capas (guardián, torre y gusano). Medidas en radios del jefe."""
import bichos; bichos.U = 60
from bichos import *
U = 60; N = 12; S = lambda x: math.sin(x*TAU); C_ = lambda x: math.cos(x*TAU)
def R3(x, y, z, r, col, sq=.86, ro=.2, rot=0): B(roca()).add(tr(rock(r*U, sq, ro), x*U, y*U, z*U, rot=rot), col)
def cris(): return mat('cristalj', .08, noise=.08, nscale=2, bump=.12, bscale=8, ao=.3, coat=1, emit=.1)
def aro(R, r, z, col, m=None, x=0, y=0): B(m or gold(), True).add(tr(torus(R*U, r*U, 64, 10), x*U, y*U, z*U), col)
def aguja(x, y, z, r, L, a, inc, col, m=None, n=6): B(m or cris()).add(tr(lathe([(r*.8*U, 0), (r*U, L*.3*U), (.01*U, L*U)], n), x*U, y*U, z*U, rot=a+math.pi/2, tilt=('X', inc)), col)
def lisa(P, z0, z1, col, m, b=.03, rot=0): B(m).add(tr(prism([(x*U, y*U) for x, y in P], 0, (z1-z0)*U, b*U), 0, 0, z0*U, rot=rot), col)
def piel_ala(hom, mu, K, d, col, m=None): F = [[0, 1, len(K)+1]]+[[1, i+2, i+3] for i in range(len(K)-1)]; F = [f if d > 0 else f[::-1] for f in F]; B(m or mat('membj', .5, noise=.2, nscale=4, bump=.25, bscale=22, ao=.3, trans=.4), True).add((np.array([hom, mu]+K)*U-np.array([0, 0, .03*U]), F), col)
# ---------------------------------------------------------------- con doce posturas: (fase 0-1, 1 en segunda fase)
def bestia(p, a):   # toro demoníaco: joroba de pelo, cuernos enormes con anillas y pezuñas que galopan
    s = S(p); P_, O = '#8a3a18', '#3f1408'; w = .2*S(p)
    T([(-1.0, 0, .9), (-1.4, w*.7, .95), (-1.75, w*1.6, .8)], .085, P_, pelo_(), .05); [E(-1.86-.08*i, w*1.8+.05*(i-1), .78, .17, .09, .09, '#1c0a06', pelo_(), rot=(i-1)*.4) for i in range(3)]
    for d in (-1, 1):
        for x, f in ((.42, 1), (-.62, -1)): k = d*f*s*.26; T([(x, d*.5, .7), (x+.06+k*.6, d*.74, .45), (x+.05+k, d*.78, .14)], .2, P_, pelo_(), .15); E(x+.16+k, d*.78, .1, .22, .17, .12, '#17100e', gloss()); [T([(x+.12+k, d*.78+.0, .16), (x+.38+k, d*.78, .1)], .02, '#000000', gloss(), n=5)]
    E(-.32, 0, .9, .95, .72, .62, P_, pelo_()); E(.05, 0, 1.12, .62, .66, .52, '#74290f', pelo_()); seed(31)
    for j, (x0, r, L, z, c) in enumerate(((-.42, .72, .40, 1.0, O), (-.28, .60, .42, 1.28, '#571d0a'), (-.12, .46, .42, 1.5, '#742c12'), (-.06, .28, .34, 1.66, '#99441f'))):
        for i in range(18-j*3): t = .5+i/(17-j*3)*(TAU-1.0); punta(x0+math.cos(t)*r*1.02, math.sin(t)*r, z, .13, L*RNG.uniform(.85, 1.2), t*.72+math.pi*.28+RNG.uniform(-.1, .1), 1.2, jit(c, .12), pelo_())
    E(.62, 0, 1.24, .46, .44, .40, '#a24a22', pelo_()); E(1.0, 0, 1.12, .32, .27, .26, '#b85c34', pelo_()); E(1.2, 0, 1.06, .2, .26, .2, '#d9a58c'); [E(1.33, d*.11, 1.14, .05, .055, .05, '#2a0c08', gloss()) for d in (-1, 1)]; B(gold(), True).add(tr(torus(.13*U, .032*U, 24, 8), 1.38*U, 0, .98*U, tilt=('Y', .5)), '#ffd24a')
    for d in (-1, 1):
        H = [(.58, d*.34, 1.42), (.62, d*.86, 1.46), (1.0, d*1.12, 1.5), (1.45, d*1.06, 1.62), (1.72, d*.72, 1.82)]; T(H[:3], .19, '#d8c9a0', hueso_(), .165, 16); T(H[1:], .172, '#efe4c4', hueso_(), .015, 16); [B(gold(), True).add(tr(torus(q*U, .035*U, 22, 8), x*U, d*y*U, z*U, rot=d*r_, tilt=('X', math.pi/2)), '#e8b84a') for x, y, z, q, r_ in ((.60, .62, 1.44, .19, 0), (.72, .97, 1.47, .18, .7))]
        E(.72, d*.42, 1.3, .1, .24, .08, '#74290f', pelo_(), rot=d*.5); T([(.72, d*.1, 1.6), (.94, d*.3, 1.42)], .065, O, pelo_(), n=8); E(.88, d*.22, 1.42, .1, .075, .06, '#ff3a1a' if a else '#ffd23a', glow(6 if a else 3), rot=d*.5)
    if a: [T([(-.7+i*.32, -.3+.12*(i % 2), 1.62-.1*abs(i-2)), (-.55+i*.32, 0, 1.78-.1*abs(i-2)), (-.7+i*.32, .3, 1.6-.1*abs(i-2))], .03, '#ff5a1a', glow(4), n=6) for i in range(4)]
def ojo_j(p, a):   # ojo flotante: carne, venas y tentáculos que rematan en ojitos (el iris grande lo pinta el juego)
    F1, F2 = ('#c81f4c', '#7d0d2c') if not a else ('#e01a2c', '#7a0712'); seed(41)
    for i in range(8):
        t = i*TAU/8+.2; w = S(p+i*.37)*.42; w2 = S(p+i*.37+.18)*.42; Q = lambda r, q, z: (math.cos(t+q)*r, math.sin(t+q)*r, z); P = [Q(.75, 0, .6), Q(1.15, w*.35, .72), Q(1.5, w*.7, .82+.1*S(p+i*.2)), Q(1.82, w2, .95+.12*S(p+i*.2))]; T(P, .165, F1, piel(), .085, 14)
        [E(*(np.array(P[1])*(1-u)+np.array(P[2])*u+np.array([0, 0, .12])), .045, .045, .03, '#ff8aa4', baba(), n=10) for u in (0, .4, .8)]; e = np.array(P[3]); E(*e, .15, .15, .14, F2, piel()); n_ = e/np.linalg.norm(e); E(e[0]+n_[0]*.05, e[1]+n_[1]*.05, e[2]+.07, .125, .125, .12, '#fffaf0', gloss()); E(e[0]+n_[0]*.1, e[1]+n_[1]*.1, e[2]+.16, .06, .06, .045, '#d01038', gloss()); E(e[0]+n_[0]*.11, e[1]+n_[1]*.11, e[2]+.195, .028, .028, .02, '#100006', gloss())
    E(0, 0, .85, 1.0, 1.0, .72, F2, piel(), n=48)
    for i in range(26): t = i*TAU/26; q = 1+.05*math.sin(i*2.1); E(math.cos(t)*.9*q, math.sin(t)*.9*q, 1.12, .17, .15, .24+.04*S(p+i/13), F1, piel(), rot=t)
    [T([(math.cos(t)*1.0, math.sin(t)*1.0, .85), (math.cos(t+.1)*.92, math.sin(t+.1)*.92, 1.34), (math.cos(t-.05)*.8, math.sin(t-.05)*.8, 1.44)], .03, '#ff6a8a', baba(), .012, 7) for t in np.arange(13)*TAU/13]
    E(0, 0, .92, .84, .84, .74, '#ecd6cc', gloss(), n=60)
    for i in range(16): t = i*TAU/16+.2; z = lambda r: .92+.74*math.sqrt(max(0, 1-(r/.84)**2))+.004; P = [(math.cos(t+q)*r, math.sin(t+q)*r, z(r)) for r, q in ((.80, 0), (.68, .10*(-1)**i), (.56, .02), (.45, .12*(-1)**i))]; T(P, .017 if not a else .026, '#d8203c', baba(), .004, 6); T([P[1], (math.cos(t-.13)*.55, math.sin(t-.13)*.55, z(.55))], .01, '#d8203c', baba(), .003, 5)
def reina(p, a):   # avispa reina: cuatro alas con venas, abdomen a rayas con aguijón y corona
    fl = .17*S(p*3); m = mat('alaj', .12, noise=.1, nscale=3, ao=.1, trans=.6, coat=.8)
    for d in (-1, 1):
        for t0, L, w, z in ((1.72, 1.85, .40, 1.28), (2.38, 1.42, .30, 1.16)):
            t = d*(t0+fl); V = lambda u, v: (.02+math.cos(t)*u*L-math.sin(t)*v*d, d*.3+math.sin(t)*u*L+math.cos(t)*v*d, z+.35*u*abs(math.sin(p*3*TAU+1))); bor = [(0, .05), (.25, w*.55), (.55, w*.95), (.82, w*.8), (.99, w*.3), (1, -.1*w), (.8, -w*.42), (.5, -w*.38), (.2, -.10)]
            X = [V(u, v) for u, v in bor]; B(m, True).add((np.array([V(.45, .08)]+X)*U, [[0, i+1, (i+1) % len(X)+1] if d > 0 else [0, (i+1) % len(X)+1, i+1] for i in range(len(X))]), '#e2f5b0'); T(X[::-1][:5]+[X[0]], .028, '#6a8a1c', leaf(), .02, 6); [T([V(0, 0), V(.45, v*.6), V(.85, v)], .017, '#7a9a2a', leaf(), .008, 5) for v in (w*.65, w*.25, -w*.2)]
    for d in (-1, 1):
        for i in range(3): k = .09*S(p+i*.3+d*.25); T([(.22-i*.2, d*.3, .8), (.5-i*.45+k, d*.72, .98), (.62-i*.62+k*1.4, d*1.06, .3), (.72-i*.66+k*1.6, d*1.2, .08)], .068, '#8a6410', gloss(), .026, 10); E(.5-i*.45+k, d*.72, .98, .085, .085, .085, '#c89a24', gloss())
    b = .03*S(p); X = [-.32, -.55, -.8, -1.05, -1.28, -1.48, -1.62]; Rr = [.40, .56, .62, .58, .46, .32, .18]
    for i, (x, r) in enumerate(zip(X, Rr)): E(x-b*i*.4, 0, .86-.03*i, .2, r+b, (r+b)*.9, '#ffc81a' if i % 2 == 0 else '#241a0a', gloss(), n=36)
    seed(8); [E(RNG.uniform(-1.3, -.4), RNG.uniform(-.4, .4), 1.3, .012, .012, .05, '#fff0a0', pelo_(), n=6) for _ in range(20)]; punta(-1.7-b*3, 0, .7, .1, .5, math.pi, 1.45, '#f8eed0', hueso_()); a and E(-2.14, 0, .76, .11, .11, .1, '#a8ff3a', glow(6))
    E(.06, 0, .98, .45, .43, .42, '#5a9a14', gloss()); seed(9)
    for i in range(30): t = i*TAU/30; punta(.06+math.cos(t)*.34, math.sin(t)*.33, 1.12, .07, .26, t, 1.05, jit('#ffe9a0', .08), pelo_())
    E(.78, 0, 1.0, .38, .37, .32, '#6fb01c', gloss()); [(E(.94, d*.25, 1.1, .2, .145, .16, '#e8182a', gloss(), rot=d*.45), E(.90, d*.27-.05, 1.24, .05, .03, .02, '#ffffff', glow(2)), T([(1.02, d*.12, 1.18), (1.32, d*.22, 1.42), (1.58, d*(.5+.05*S(p)), 1.36)], .035, '#241a0a', gloss(), .02, 8), E(1.6, d*(.52+.05*S(p)), 1.36, .05, .05, .05, '#ffc81a', gloss()), punta(1.06, d*.1, .84, .06, .28, -d*.25, 1.5, '#3a2408', gloss())) for d in (-1, 1)]
    aro(.21, .05, 1.30, '#ffd24a', x=.60); [(punta(.60+math.cos(t)*.2, math.sin(t)*.2, 1.3, .065, .30, t, .5, '#ffd24a', gold()), E(.60+math.cos(t)*.33, math.sin(t)*.33, 1.55, .035, .035, .035, '#e8184a' if i % 2 else '#fff4d0', gloss(), n=10)) for i, t in enumerate(np.arange(7)*TAU/7)]; E(.60, 0, 1.32, .15, .15, .08, '#8a1030', tela())
def coloso(p, a):   # coloso de losas talladas: caparazón de placas con lava en las juntas, hombreras con púas, antebrazos escalonados, puños con dedos y cabeza clara de ojos encendidos
    s = S(p); hot = '#ff4a10' if a else '#ff9a1e'; k_ = 5 if a else 3.2; OS, ME, CL = '#5c5660', '#8d8374', '#cdbd9f'; seed(21)
    caja_ = lambda x, y, w, h, z0, z1, col, rot=0, c=.06, b=.035: B(roca()).add(tr(prism([((qx*w/2-(sx*c if qk else 0))*U, (qy*h/2-(0 if qk else sy*c))*U) for qx, qy, qk, sx, sy in ((1, -1, 0, 1, -1), (1, 1, 0, 1, 1), (1, 1, 1, 1, 1), (-1, 1, 1, -1, 1), (-1, 1, 0, -1, 1), (-1, -1, 0, -1, -1), (-1, -1, 1, -1, -1), (1, -1, 1, 1, -1))], 0, (z1-z0)*U, b*U), x*U, y*U, z0*U, rot=rot), col)
    def gajo(r0, r1, t0, t1, z0, z1, col): lisa([(-.18+math.cos(t)*r, math.sin(t)*r*1.04) for r, t in ((r0, t0), (r1, t0), (r1*1.04, (t0+t1)/2), (r1, t1), (r0, t1))], z0, z1, col, roca(), .045)
    E(-.18, 0, .70, .76, .84, .28, hot, glow(k_)); E(-.16, 0, 1.0, .50, .52, .22, hot, glow(k_)); T([(.2, 0, .95), (.5, 0, 1.0)], .16, hot, glow(k_), n=12)
    for d in (-1, 1): caja_(-.30+d*s*.2, d*.42, .62, .40, .05, .5, '#4a4550', c=.1)
    n = 9
    for i in range(n): t0 = .95+i*(TAU-1.9)/n; gajo(.52, .98, t0+.05, t0+(TAU-1.9)/n-.05, .62, 1.02+.05*(i % 2), jit(OS if i % 2 else '#6d6670', .05))
    for i in range(6): t0 = .55+i*(TAU-1.1)/6; gajo(.20, .50, t0+.08, t0+(TAU-1.1)/6-.08, .95, 1.30+.05*(i % 2), jit(ME if i % 2 else '#a0947f', .05))
    lisa([(-.18+math.cos(t)*.17, math.sin(t)*.17) for t in np.arange(6)*TAU/6], 1.2, 1.55, '#b9aa90', roca(), .05)
    for x, y, h, r in ((-.86, 0, .62, .13), (-.80, -.26, .48, .11), (-.80, .26, .48, .11), (-.62, .0, .78, .12)): B(roca()).add(tr(lathe([(r*U, 0), (r*.92*U, h*.55*U), (.02*U, h*U)], 6), x*U, y*U, .98*U, rot=math.pi/2+math.pi, tilt=('X', .55)), jit('#3d3942', .06))
    for d in (-1, 1):
        k = d*s*.2; T([(-.06, d*.62, 1.0), (.28+k*.4, d*1.10, .92), (.95+k, d*1.06, .66)], .17, hot, glow(k_), n=12)
        hx = lambda r, q=0: [(-.06+math.cos(t+q)*r, d*.86+math.sin(t+q)*r) for t in np.arange(6)*TAU/6]; lisa(hx(.45), 1.0, 1.34, jit(ME, .04), roca(), .07); lisa(hx(.345), 1.30, 1.40, hot, glow(k_), .01); lisa(hx(.29, .2), 1.32, 1.62, jit('#a99c86', .04), roca(), .06)
        for q in (-1, 0, 1): B(roca()).add(tr(lathe([(.105*U, 0), (.09*U, .2*U), (.01*U, (.44 if q == 0 else .34)*U)], 5), (-.06+q*.27)*U, d*(1.18-.05*abs(q))*U, 1.16*U, rot=d*(math.pi/2-q*.45)+math.pi/2, tilt=('X', 1.15)), jit('#3d3942', .06))
        ang = -d*.10; caja_(.40+k*.6, d*1.10, .27, .52, .66, 1.14, jit('#7b7266', .04), ang); caja_(.67+k*.9, d*1.08, .24, .60, .62, 1.18, jit('#978b78', .04), ang)
        caja_(1.03+k, d*1.04, .46, .72, .46, 1.18, jit(CL, .03), ang, .09, .06); caja_(1.0+k, d*1.04, .24, .40, 1.16, 1.27, jit('#b8a98c', .04), ang, .05)
        for i in range(4): caja_(1.385+k-.03*abs(i-1.5), d*1.02+(i-1.5)*.182, .26, .158, .46, .98-.03*abs(i-1.5), jit('#dccdb0', .04), ang, .03, .03)
        caja_(1.14+k, d*.62, .36, .17, .5, .92, jit('#bfb096', .04), d*.35, .04)
    for d in (-1, 1): lisa([(.08, d*.05), (.50, d*.06), (.60, d*.30), (.46, d*.56), (.20, d*.60), (.10, d*.44)][::d], .74, 1.06, jit('#837a6c', .04), roca(), .06); lisa([(.40, d*.10), (.66, d*.10), (.70, d*.26), (.56, d*.42), (.42, d*.34)][::d], .60, .90, jit('#6d6670', .04), roca(), .05)
    # cabeza: bloque claro con ceño oscuro, dos ojos separados y mandíbula con dientes
    lisa([(.34, -.36), (.62, -.46), (.94, -.40), (1.04, 0), (.94, .40), (.62, .46), (.34, .36)], 1.10, 1.56, '#dccca9', roca(), .08); lisa([(1.0, -.30), (1.26, -.19), (1.26, .19), (1.0, .30), (.86, 0)], .90, 1.16, '#a5977e', roca(), .05)
    [caja_(1.20, q*.105, .10, .07, 1.14, 1.27, '#f2e9d2', c=.02, b=.02) for q in (-1.5, -.5, .5, 1.5)]
    [E(1.05, d*.24, 1.36, .10, .12, .10, '#ffe58a' if not a else '#ff8a3a', glow(7), rot=-d*.45) for d in (-1, 1)]
    for d in (-1, 1): lisa([(.74, d*.04), (1.04, d*.045), (1.05, d*.20), (.98, d*.46), (.80, d*.52), (.66, d*.34)][::d], 1.50, 1.70, '#5c5550', roca(), .05); caja_(.52, d*.52, .30, .16, 1.12, 1.44, '#a0947f', d*.2, .04)
    lisa([(.30, -.075), (1.12, -.05), (1.12, .05), (.30, .075)], 1.52, 1.84, '#8d8374', roca(), .04); [T([(.42, d*.16, 1.57), (.54, d*.26, 1.57), (.64, d*.18, 1.57)], .03, hot, glow(k_+1), n=6) for d in (-1, 1)]
    seed(22)
    for cx_, cy_, R_, m_ in ((-.62, .46, .26, 26), (-.46, -.50, .20, 18), (-.10, .86, .16, 10)):
        for _ in range(m_): t, r = RNG.uniform(0, TAU), RNG.uniform(0, 1)**.5*R_; E(cx_+math.cos(t)*r, cy_+math.sin(t)*r, (1.10 if cy_ < .8 else 1.63)+.05*(1-r/R_), .075, .068, .04, pick(['#5a8a34', '#7aac44', '#456f2a'], .06), pelo_(), n=8)
    [E(x, y, 1.18, .042, .042, .03, c, cloth(), n=8) for x, y, c in ((-.66, .52, '#ffe27a'), (-.5, .38, '#ffffff'), (-.44, -.54, '#ffb8d8'))]
def dragon(p, a):   # dragón de lava: alas de membrana con dedos, escamas, placas y cola con púas
    R_, O, Y = '#d8261c', '#6a0c08', '#ffb42a'; b = S(p); ab = 1-.20*(.5+.5*b); q = .55*b
    TT = [(-.6-k*.21, S(p-k*.08)*.05*k, .86-.02*k) for k in range(9)]; T(TT, .30, R_, piel(), .06, 16); [punta(x-.02, y, z+.26-.026*i, .085-.005*i, .24-.012*i, math.pi, .8, Y, gloss()) for i, (x, y, z) in enumerate(TT[:8])]; x, y, z = TT[8]; [punta(x+.02, y, z, .1, L, math.pi+t, 1.5, '#3a0a06', gloss()) for t, L in ((0, .5), (.7, .32), (-.7, .32))]
    for d in (-1, 1):
        W = lambda x, y, z=0: (x, d*(.2+y*ab), .95+q*y*.35+z); hom, mu = W(.34, .15), W(.62, 1.05, .10); K = [W(.42, 2.35), W(-.02, 2.02), W(-.34, 2.2), W(-.34, 1.72), W(-.92, 1.68), W(-.62, 1.26), W(-1.04, .95), W(-.66, .7), W(-.5, .2)]
        piel_ala(hom, mu, K, d, '#e0541c' if not a else '#ff6a1c'); T([hom, W(.56, .6, .1), mu], .12, R_, piel(), .085, 12); [T([mu, tuple((np.array(mu)+np.array(f))/2+np.array([.07, 0, .08])), f], .06, '#b81c14', piel(), .014, 8) for f in (K[0], K[2], K[4], K[6])]; punta(*mu, .07, .34, d*.6, 1.2, '#fff0cf'); E(*mu, .1, .1, .1, R_)
        for i, (m1, m2) in enumerate(((K[0], K[2]), (K[2], K[4]), (K[4], K[6]))): A_ = np.array(mu)*.45+(np.array(m1)+np.array(m2))*.275; T([tuple(np.array(mu)*.8+np.array(m1)*.1+np.array(m2)*.1), tuple(A_)], .018, '#ffb04a', leaf() if not a else glow(3), .006, 5)
        for x_, f in ((.42, 1), (-.5, -1)): T([(x_, d*.36, .75), (x_+.12, d*.66, .6), (x_+.22, d*.68, .2)], .13, R_, None, .09); garra(x_+.28, d*.68, .16, 0, '#fff0cf', 3, .2, .045, .45)
    E(-.05, 0, .95, .84, .52, .48, R_, n=40); seed(33)
    for i in range(11):
        for j in range(-3, 4): x, y = -.72+i*.13+(j & 1)*.065, j*.135; h = 1-(x+.05)**2/.72-y*y/.27; h > .06 and E(x, y, .95+.47*math.sqrt(h), .095, .082, .035, jit('#c41e16' if (i+j) % 2 else '#e8402c', .06), gloss(), n=10)
    [punta(.42-i*.235, 0, 1.38-.03*abs(i-2), .13, .36-.02*abs(i-1), math.pi, .75, Y, gloss()) for i in range(6)]; T([(.55, 0, 1.0), (.82, 0, 1.12), (1.05, 0, 1.18)], .25, R_, None, .22, 16)
    E(1.12, 0, 1.2, .33, .29, .24, '#e83a28'); E(1.48, 0, 1.14, .34, .185, .16, '#e84a34'); E(1.46, 0, .98-.08*a, .32, .17, .08, O); a and E(1.62, 0, 1.03, .16, .13, .05, '#ffb03a', glow(7)); lisa([(1.0, -.07), (1.55, -.035), (1.62, 0), (1.55, .035), (1.0, .07)], 1.36, 1.44, Y, gloss(), .02)
    for d in (-1, 1): T([(.96, d*.22, 1.32), (.66, d*.42, 1.42), (.34, d*.62, 1.62), (.12, d*.86, 1.66)], .10, '#f0d090', hueso_(), .012, 14); punta(1.02, d*.27, 1.2, .08, .32, d*1.9, 1.2, '#b81c14', piel()); E(1.24, d*.2, 1.34, .10, .065, .055, '#ffe44a' if not a else '#fff2a0', glow(5), rot=-d*.3); E(1.27, d*.2, 1.385, .06, .016, .02, '#120202', gloss(), rot=-d*.3); T([(1.1, d*.27, 1.38), (1.34, d*.16, 1.42)], .04, O, n=7); E(1.74, d*.07, 1.24, .035, .03, .025, '#240303', gloss()); [punta(1.4+i*.1, d*.165, 1.06, .028, .11, d*1.5, 2.2, '#fffaf0') for i in range(4)]
    a and [E(x, y, 1.42, .05, .05, .02, '#ffb03a', glow(6), n=8) for x, y in ((-.4, .16), (-.12, -.2), (.14, .18), (-.28, -.14), (.3, -.12))]
def rey(p, a):   # rey esqueleto: manto real con armiño, corona, cetro
    s = S(p); H = '#f4ecd4'; mag = '#ff3a5e' if a else '#b06aff'; bichos.capa(.05, 1.35, .72, 1.08, '#6a1ab8', p, z0=1.12, ond=.09, n=15, h=11, cols='#e8b84a'); E(-.1, 0, .72, .62, .72, .6, '#4a0d8a', tela())
    seed(51); [E(.08+math.cos(t)*.60, math.sin(t)*.66, 1.16+.04*math.sin(i*2), .19, .17, .15, jit('#fbf6ff', .05), pelo_(), n=14) for i, t in enumerate(np.arange(20)*TAU/20)]; [E(.08+math.cos(t)*.62, math.sin(t)*.68, 1.32, .035, .025, .03, '#17101f', pelo_(), rot=t, n=8) for t in np.arange(12)*TAU/12+.2]
    T([(.1, .6, 1.08), (.62, .96+s*.04, 1.0), (.98, .74, 1.02)], .085, H, hueso_(), .06, 10); E(.62, .96+s*.04, 1.0, .1, .1, .1, H, hueso_()); T([(.45, 1.06, .8), (1.05, .74, 1.05), (1.68, .42, 1.3)], .055, '#e8b84a', gold(), n=10); [T([(1.0+q*.03, .70+q*.03, 1.12), (1.06, .78+q*.05, 1.14)], .04, H, hueso_(), n=7) for q in (-1, 0, 1)]; aro(.12, .03, 1.28, '#ffd24a', x=1.64, y=.44); [punta(1.68, .42, 1.3, .045, .3, t, 1.0, '#ffd24a', gold()) for t in np.arange(4)*TAU/4+.3]; aguja(1.72, .4, 1.36, .14, .42, -.45, .7, mag, cris(), 6); E(1.76, .38, 1.5, .1, .1, .1, mag, glow(6))
    T([(.1, -.6, 1.08), (.64, -.9-s*.05, 1.02), (1.06, -.62, 1.06)], .085, H, hueso_(), .06, 10); E(.64, -.9-s*.05, 1.02, .1, .1, .1, H, hueso_()); [T([(1.08, -.62, 1.06), (1.28, -.58+q, 1.1), (1.4, -.54+q*1.3, .98)], .034, H, hueso_(), .014, 7) for q in (-.17, -.05, .07)]; T([(1.06, -.6, 1.06), (1.12, -.42, 1.0)], .034, H, hueso_(), .014, 7)
    E(.50, 0, 1.44, .55, .50, .42, H, hueso_(), n=36); E(.94, 0, 1.2, .24, .26, .2, '#e6dcc0', hueso_()); [E(1.13, q*.075, 1.24, .035, .032, .07, '#fffaf0', hueso_(), n=8) for q in (-2.5, -1.5, -.5, .5, 1.5, 2.5)]; T([(.18, -.3, 1.78), (.34, -.24, 1.84), (.4, -.12, 1.86), (.56, -.14, 1.84)], .012, '#6a5c40', cuero(), n=5)
    for d in (-1, 1): E(.82, d*.2, 1.62, .155, .14, .12, '#0d0220', gloss(), rot=d*.3); E(.86, d*.2, 1.73, .065, .06, .04, mag, glow(8)); E(1.01, d*.04, 1.44, .045, .03, .05, '#1c0a2a', gloss()); T([(.64, d*.06, 1.84), (.92, d*.30, 1.72)], .045, '#d8cba4', hueso_(), n=8)
    x = .12; q_ = .74; B(gold(), True).add(tr(lathe([(.30*U, 0), (.32*U, .05*U), (.30*U, .1*U), (.33*U, .24*U), (.30*U, .24*U), (.26*U, .04*U)], 48, False), x*U, 0, 1.74*U), '#ffd24a'); [(punta(x+math.cos(t)*.30, math.sin(t)*.30, 1.92, .08, .26, t, .5, '#ffd24a', gold()), E(x+math.cos(t)*.41, math.sin(t)*.41, 2.15, .042, .042, .042, '#fff4d0' if i % 2 else '#e81848', gloss(), n=12), E(x+math.cos(t+.35)*.33, math.sin(t+.35)*.33, 1.88, .04, .04, .05, '#3ad0ff', gloss(), n=10)) for i, t in enumerate(np.arange(9)*TAU/9)]; E(x, 0, 1.82, .27, .27, .14, '#8a1038', tela()); [T([(x+math.cos(t)*.28, math.sin(t)*.28, 1.88), (x, 0, 2.06)], .035, '#ffd24a', gold(), n=8) for t in np.arange(4)*TAU/4+.4]; E(x, 0, 2.1, .07, .07, .07, mag, glow(4))
def glaciar(p, a):   # gólem de cristal: facetas, pinchos y un núcleo que late
    s = S(p); I = ['#a8e2fa', '#7accf2', '#d2f2ff', '#5ab4e4']; nu = '#ff4a7a' if a else '#5ae8ff'; seed(61); RC = lambda x, y, z, r, c, rot=0, sq=.9: B(cris()).add(tr(rock(r*U, sq, .16), x*U, y*U, z*U, rot=rot), jit(c, .05))
    for i in range(17): t = .7+i/16*(TAU-1.4); L = .62+.3*(i % 2)+RNG.uniform(-.05, .08); aguja(-.1+math.cos(t)*.62, math.sin(t)*.66, .9+.14*(i % 2), .15, L, t, 1.1-.15*(i % 2), I[i % 4])
    for d in (-1, 1): RC(-.35+d*s*.16, d*.48, .32, .33, I[3], d)
    RC(-.12, 0, .95, .82, I[1], .3); RC(-.42, -.32, 1.22, .36, I[0], 1); RC(-.42, .32, 1.22, .36, I[2], 2); RC(.14, -.38, 1.16, .30, I[2], 3); RC(.14, .38, 1.16, .30, I[0], 4)
    [aguja(-.14+math.cos(t)*.2, math.sin(t)*.2, 1.42, .1, .46, t, .55, I[i % 4]) for i, t in enumerate(np.arange(8)*TAU/8)]; E(-.12, 0, 1.62, .21, .21, .19, nu, glow(5+1.6*s)); E(-.12, 0, 1.78, .1, .1, .06, '#ffffff', glow(9))
    for d in (-1, 1):
        k = d*s*.18; RC(.05, d*.86, 1.2, .40, I[0], d); [aguja(.02+q*.22, d*.96, 1.36, .1, .44, d*1.5+q*.3, .6, I[2]) for q in (-1, 0, 1)]; RC(.42+k*.5, d*1.1, .98, .30, I[3], d*2); RC(.90+k, d*.98, .80, .40, I[1], d*3); [aguja(1.08+k, d*.98+q, .84, .085, .46, q*.9, 1.4, I[2]) for q in (-.26, -.09, .09, .26)]; T([(-.12, d*.2, 1.5), (.2, d*.6, 1.42), (.5+k*.5, d*1.0, 1.2)], .02, nu, glow(4), .01, 5)
    RC(.58, 0, 1.34, .40, I[2], .5, .82); lisa([(.6, -.36), (.88, -.3), (.98, 0), (.88, .3), (.6, .36), (.72, 0)], 1.58, 1.68, I[3], cris(), .04); [(aguja(.42, d*.26, 1.5, .1, .56, math.pi-d*.5, 1.0, I[2]), E(.90, d*.17, 1.52, .1, .075, .07, nu, glow(7), rot=d*.4)) for d in (-1, 1)]; [aguja(.92, q*.12, 1.16, .05, .16, 0, 2.3, '#ffffff') for q in (-1.5, -.5, .5, 1.5)]
# ---------------------------------------------------------------- piezas que el juego gira por capas: celdas de 5 radios
def cuchillas(n, r0, r1, w, col, m, alt):
    for i in range(n): lisa([(r0, -w), (r0+(r1-r0)*.35, -w*1.25), (r1, 0), (r0+(r1-r0)*.35, w*1.25), (r0, w)], alt, alt+.12, col, m, .05, i*TAU/n); lisa([(r0, -w*.22), (r1*.93, 0), (r0, w*.22)], alt+.11, alt+.17, mix(col, '#ffffff', .45), m, .03, i*TAU/n)
def g_oro(): aro(.86, .07, .34, '#e8b84a'); cuchillas(8, .84, 1.52, .17, '#f2b83a', mat('oroj', .28, metal=.75, noise=.1, nscale=5, ao=.6), .3)
def g_vio(): cuchillas(12, .72, 1.27, .15, '#8a4af0', cris(), .5)
def g_cuerpo():
    B(gloss(), True).add(lathe([(.96*U, .3*U), (.98*U, .6*U), (.9*U, .82*U), (.6*U, .98*U)], 72), '#4a1ca0'); aro(.92, .055, .78, '#f0c04a'); aro(.60, .07, .98, '#f0c04a'); [E(math.cos(t)*.92, math.sin(t)*.92, .84, .05, .05, .04, '#ff5a9a', gloss(), n=12) for t in np.arange(16)*TAU/16]
    E(0, 0, .78, .56, .56, .52, '#ecdcc4', gloss(), n=60); seed(3); [T([(math.cos(t+q)*r, math.sin(t+q)*r, .78+.52*math.sqrt(max(0, 1-(r/.56)**2))+.004) for r, q in ((.52, 0), (.44, .12*(-1)**i), (.36, .02))], .012, '#d04040', baba(), .003, 5) for i, t in enumerate(np.arange(12)*TAU/12)]
def g_runas(c): [(T([(.70, -.05, 1.0), (.83, 0, .96), (.70, .05, 1.0)], .016, c, glow(5), n=5), T([(.66, 0, 1.02), (.86, 0, .95)], .014, c, glow(5), n=5)) for _ in (0,)]
def g_runas_t(c): [grupo(lambda: g_runas(c), 0, 0, 0, i*TAU/10) for i in range(10)]
def g_gema(c): aguja(0, 0, 0, .13, .30, 0, math.pi/2, c); aguja(0, 0, 0, .13, .30, math.pi, math.pi/2, c)
def t_base():
    st = ['#a89f92', '#8f867a', '#bdb4a6', '#7d7468']; seed(71)
    for i in range(7): t = i*TAU/7+.3; T([(math.cos(t+q)*r, math.sin(t+q)*r, z) for r, q, z in ((.85, 0, .5), (1.15, .1, .5), (1.36, .02, .28), (1.55, .16, .06))], .13, '#6e6458', roca(), .03, 9); [E(math.cos(t+.1)*(1.05+j*.1), math.sin(t+.1)*(1.05+j*.1), .62-.05*j, .08, .07, .04, '#5a8a34', pelo_(), n=8) for j in range(3)]
    for j in range(5): ringstones(0, 0, .78*U, (1.10-.012*j)*U, 20, .22*j*U, .21*U, st, j*.16, 2.4, 2.4)
    ringstones(0, 0, .78*U, 1.08*U, 24, 1.10*U, .09*U, st, .1, 2, 2); [B(stone()).add(tr(tr(cbox(.24*U, .20*U, .26*U, 3), .95*U, 0, 1.18*U), rot=i*TAU/12+.13), jit(st[2], .06)) for i in range(12)]
    for j, (r0, r1, n) in enumerate(((.52, .77, 18), (.30, .515, 12), (.02, .295, 6))): ringstones(0, 0, r0*U, r1*U, n, .86*U, .09*U, ['#5c5568', '#4c4658', '#6a6276'], j*.2, 2.2, 1.6)
    [(B(stone()).add(tr(tr(cbox(.10*U, .16*U, .3*U, 2), .74*U, 0, .95*U), rot=t), '#4c4658'), E(math.cos(t)*.665, math.sin(t)*.665, 1.1, .035, .05, .07, '#a8b0ff', glow(6), rot=t)) for t in np.arange(8)*TAU/8+.2]
def t_torreta(n, c):
    B(gloss(), True).add(tr(lathe([(.42*U, 0), (.44*U, .1*U), (.38*U, .2*U), (.30*U, .22*U)], 40), 0, 0, .98*U), '#2a2660'); aro(.36, .045, 1.2, '#ffd24a')
    for i in range(n): t = i*TAU/n; f = lambda: (B(gloss(), True).add(tr(lathe([(.17*U, 0), (.15*U, .26*U), (.12*U, .40*U)], 24), .3*U, 0, 1.14*U, tilt=('Y', math.pi/2)), '#4a44c8'), [B(gold(), True).add(tr(torus(q*U, .03*U, 24, 8), x*U, 0, 1.14*U, tilt=('Y', math.pi/2)), '#ffd24a') for x, q in ((.44, .16), (.68, .135))], aguja(.66, 0, 1.14, .12, .42, 0, math.pi/2, c, cris()), E(.78, 0, 1.14, .07, .07, .07, c, glow(6))); grupo(f, 0, 0, 0, t)
    E(0, 0, 1.14, .27, .27, .24, '#f4f2ff', gloss(), n=44)
def w_seg(c1, c2):   # segmento del gusano, con su placa y dos púas
    E(0, 0, .5, .74, 1.0, .62, c1, piel(), n=44); [T([(x, -.97*w, .5), (x+.02, -.6*w, 1.0), (x+.03, 0, 1.13), (x+.02, .6*w, 1.0), (x, .97*w, .5)], .035, lin(c1)*.55, piel(), n=7) for x, w in ((-.34, .88), (-.12, .98), (.14, .98), (.36, .86))]
    [lisa([(.30-i*.24, -.44+i*.05), (-.18-i*.24, -.30+i*.04), (-.30-i*.24, 0), (-.18-i*.24, .30-i*.04), (.30-i*.24, .44-i*.05), (.14-i*.24, 0)], 1.02-.05*i, 1.2-.05*i, c2, cuero(), .05) for i in range(2)]; [(punta(-.05, d*.86, .62, .16, .52, d*1.9, 1.15, '#f6e8c0'), punta(-.2, d*.62, .96, .1, .3, d*2.1, .9, '#f6e8c0')) for d in (-1, 1)]
def w_cabeza():
    E(0, 0, .40, 1.04, 1.04, .62, '#c8863e', piel(), n=60); [E(math.cos(t)*.90, math.sin(t)*.90, .92, .15, .15, .22, jit('#d8984e', .06), piel(), rot=t) for t in np.arange(20)*TAU/20]; [punta(math.cos(t)*.98, math.sin(t)*.98, .72, .15, .5, t, 1.15, '#f6e8c0') for t in np.arange(12)*TAU/12+.26]
    B(baba(), True).add(tr(torus(.76*U, .10*U, 60, 14), 0, 0, 1.12*U), '#c8483a'); seed(5); [E(math.cos(t)*.92, math.sin(t)*.92, 1.12, .05, .05, .04, '#8a5220', piel(), n=8) for t in [RNG.uniform(0, TAU) for _ in range(26)]]; B(gloss(), True).add(tr(cyl(.74*U, .02*U, 60, .5), 0, 0, 1.13*U), '#2a0604')
def w_dientes(n, r, L, c): [punta(math.cos(t)*r, math.sin(t)*r, 1.0, .075, L, t+math.pi, 1.1, '#fff4d8') for t in np.arange(n)*TAU/n]; B(baba(), True).add(tr(torus((r+.02)*U, .055*U, 60, 10), 0, 0, 1.0*U), c)
PIEZAS = [g_oro, g_vio, g_cuerpo, lambda: g_runas_t('#ffe08a'), lambda: g_runas_t('#ff6a8a'), lambda: g_gema('#c8a8ff'), lambda: g_gema('#ff8aa4'), t_base, lambda: t_torreta(3, '#a8b0ff'), lambda: t_torreta(4, '#f08aff'), lambda: w_seg('#d8984e', '#7a4a20'), lambda: w_seg('#c07e38', '#5f3a16'), w_cabeza, lambda: w_dientes(18, .68, .26, '#8a2018'), lambda: w_dientes(14, .48, .22, '#6a1410'), lambda: w_dientes(10, .28, .17, '#4a0a08')]
MED = dict(bestia=(2.15, 288), ojo=(2.2, 288), reina=(2.35, 288), coloso=(1.75, 288), dragon=(2.85, 336), rey=(2.1, 288), glaciar=(1.9, 288))
if __name__ == '__main__':
    k, out = sys.argv[1:3]; sp = int(sys.argv[3]) if len(sys.argv) > 3 else 20; start(sun=3.5, elev=46, az=-128, warm=(1, .93, .82), sky=(.5, .62, .9), skyk=.5, soft=5)
    if k == 'piezas':
        L = 3.6*U; [(seed(700+i), grupo(f, L*(i % 8+.5), L*(i//8+.5))) for i, f in enumerate(PIEZAS)]; shoot(out, 0, 0, L*8, L*2, 256/L, sp, alpha=True, expo=-.12, look='High Contrast')
    else:
        h, px = MED[k]; L = 2*h*U; q = [int(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else None; cel = [(i, a) for a in (0, 1) for i in range(N)] if not q else [(q[0], q[1])]   # `i,a`: una sola postura, para probar
        for i, a in cel: seed(500); grupo(lambda: globals()[k if k != 'ojo' else 'ojo_j'](i/N, a), L*((i if not q else 0)+.5), L*((a if not q else 0)+.5))
        shoot(out, 0, 0, L*(1 if q else N), L*(1 if q else 2), px/L, sp, alpha=True, expo=-.12, look='High Contrast')
