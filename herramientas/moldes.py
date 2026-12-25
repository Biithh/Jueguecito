"""Busca en beta/js las texturas de Remates (rafaga, anillo, corona) y escribe beta/js/remates-datos.js:
la lista de moldes que el juego calcula en un hilo aparte mientras se ve la portada. Repetir al añadir efectos: python3 herramientas/moldes.py"""
import re, glob, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'beta', 'js'); L = {}
POR = {'rafaga': ('raf', [3, 0, 0, 1]), 'raf': ('raf', [3, 0, 0, 1]), 'anillo': ('ani', [5, 1]), 'ani': ('ani', [5, 1]), 'corona': ('cor', [6, 1, 1]), 'cor': ('cor', [6, 1, 1])}
def args(s, i):   # argumentos de nivel 0 desde el paréntesis abierto
    n, a, b = 0, [], i + 1
    for j in range(i, min(len(s), i + 400)):
        c = s[j]
        if c in '([{': n += 1
        elif c in ')]}':
            n -= 1
            if n == 0: a.append(s[b:j].strip()); return a
        elif c == ',' and n == 1: a.append(s[b:j].strip()); b = j + 1
    return []
def num(x):
    try: return float(x)
    except ValueError: return None
for f in sorted(glob.glob(os.path.join(R, '*.js'))):
    s = open(f, encoding='utf8').read()
    if 'Remates' not in s and not f.endswith('remates.js'): continue
    for m in re.finditer(r'\b(rafaga|raf|anillo|ani|corona|cor)\(', s):
        a = args(s, m.end() - 1); t, d = POR[m[1]]
        if len(a) < 1 or len(a) > len(d) + 1: continue
        v = [num(x) for x in a[1:]] + d[len(a) - 1:]
        fijo = [i for i, x in enumerate(v) if x is None]
        if not fijo: L[(t, *v)] = 1
        elif fijo == [len(v) - 1] and re.fullmatch(r'\d+ \+ i', a[-1]):   # semilla «73 + i»
            for i in range(3): L[(t, *v[:-1], float(int(a[-1].split()[0]) + i))] = 1
s = '\n'.join(open(f, encoding='utf8').read() for f in sorted(glob.glob(os.path.join(R, '*.js'))) if 'Remates' in open(f, encoding='utf8').read())
for m in re.finditer(r'(?:(?<!MJ\.)\bsol\([^{};]*|SOLC = [^{};]*)\{([^}]*)\}', s):
    o = dict(re.findall(r'(\w+): ([\d.]+)', m[1])); g = float(o.get('gr', 3)); k = float(o.get('man', 0))
    L[('sol', g, k, 4.)] = 1; L[('sol', g * 1.35, k, 9.)] = 1; L[('cor', float(o.get('n', 6)), float(o.get('tw', 1)), 3.)] = 1
f = lambda x: x if isinstance(x, str) else repr(x if x % 1 else int(x))
open(os.path.join(R, 'remates-datos.js'), 'w', encoding='utf8').write("'use strict';\n// moldes de las texturas de remates.js (lo escribe herramientas/moldes.py; no editar a mano)\nconst LISTA_MOLDES = [" + ', '.join("['" + q[0] + "', " + ', '.join(f(x) for x in q[1:]) + ']' for q in L) + '];\n')
print(len(L), 'moldes')
