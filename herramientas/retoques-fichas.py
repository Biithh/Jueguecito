#!/usr/bin/env python3
"""Retoques mínimos que el juego necesita en las fichas de ChatGPT (beta/js/fichas-tanda*.js).
Los dibujos NO se cambian: son los suyos. Solo se hace esto:
  1) el puño se puede estirar hasta el golpe (o.largo)
  2) los tentáculos de Doctor Octopus pueden apuntar (o.tent)
  3) la cabeza se inclina hacia delante para que la cara mire al frente (js/giro.js); CABEZAS dice qué bloque es la cabeza de cada uno
  4) manos cerradas: puños en vez de dedos sueltos
  5) los hermanos Pines son dos personajes
  6) el paso lo pone js/andares.js (o.paso): cada uno a su manera y sin estirar el cuerpo
Volver a pasarlo cada vez que ChatGPT mande archivos nuevos:  python3 herramientas/retoques-fichas.py
Se puede repetir: lo que ya está puesto se deja como está."""
import glob, os, re, sys
R = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'beta', 'js')
def lee(f): return open(os.path.join(R, f), encoding='utf-8').read()
def pon(f, s, n):
    if n != s: open(os.path.join(R, f), 'w', encoding='utf-8').write(n); print('retocado', f)
def cambia(f, pares, trozo=None):
    s = n = lee(f)
    for a, b in pares:
        if b in n: continue
        if a not in n: print('  no encuentro en', f, '→', a[:70]); continue
        n = n.replace(a, b, 1)
    pon(f, s, n)
def en(f, ident, pares):
    """cambios dentro de la ficha F.<ident>"""
    s = lee(f); m = re.search(r'(?m)^ F\.%s=' % ident, s)
    if not m: print('  no está la ficha', ident, 'en', f); return
    q = re.compile(r'(?m)^ F\.\w+=').search(s, m.end()); i, j = m.start(), q.start() if q else len(s); t = s[i:j]
    for a, b in pares:
        if b in t: continue
        if a not in t: print('  no encuentro en', ident, '→', a[:70]); continue
        t = t.replace(a, b, 1)
    pon(f, s, s[:i] + t + s[j:])
FICHAS = sorted(os.path.basename(x) for x in glob.glob(os.path.join(R, 'fichas-tanda*.js')))
# 1) o.largo: el puño se puede estirar hasta el golpe
for f in FICHAS:
    if 'h:clamp(o.golpe)' in lee(f): cambia(f, [('h:clamp(o.golpe),', 'h:clamp(o.golpe)*(o.largo||1),')])
# 2) Doctor Octopus: o.tent = [objetivo de cada tentáculo {x, y, k, ab}] y o.tg = giro del molino. Son sus propios brazos los que pegan
cambia('fichas-tanda5.js', [
    ('F.octopus=ficha(p=>{', 'F.octopus=(ctx,t,o={})=>{octo=o;octopus(ctx,t,o)};\n let octo={};\n const octopus=ficha(p=>{'),
    ('  let px=8,py=-8,a=0;\n  for(let j=1;j<=13;j++){\n   let f=j/13,r=1-f,bx=alto?17:47,by=alto?-45:25,\n    nx=8*r*r*r+3*bx*r*r*f+3*cx*r*f*f+x*f*f*f,\n    ny=-8*r*r*r+3*(alto?by:-18)*r*r*f+3*(alto?cy:by)*r*f*f+y*f*f*f;',
     '  let px=8,py=-8,a=0,m=octo.tent&&octo.tent[(alto?2:0)+(s>0?0:1)],k=m?m.k:0,c1x=alto?17:47,c1y=alto?-45:-18,c2x=cx,c2y=alto?cy:25;\n  const v=(d,h)=>d+(h-d)*k;\n  if(k>0){x=v(x,s*m.x);y=v(y,m.y);c1x=v(c1x,m.cx!==undefined?s*m.cx:24);c1y=v(c1y,m.cy??(alto?-26:-14));c2x=v(c2x,s*m.x*.74+15);c2y=v(c2y,m.y*.74)}\n  const n=Math.max(13,Math.min(34,Math.round(Math.hypot(x,y)/5.4)));\n  g.save();if(octo.tg)g.rotate(s*octo.tg);\n  for(let j=1;j<=n;j++){\n   let f=j/n,r=1-f,\n    nx=8*r*r*r+3*c1x*r*r*f+3*c2x*r*f*f+x*f*f*f,\n    ny=-8*r*r*r+3*c1y*r*r*f+3*c2y*r*f*f+y*f*f*f;'),
    ('  at(x,y,.95,alto?.82-.65*p.a:.28+.25*h,()=>pinza(alto?.65+p.c*.32:1-h*.9))\n }', '  const giro=alto?.82-.65*p.a:.28+.25*h;\n  at(x,y,.95+.2*k,giro+Math.atan2(Math.sin(a-giro),Math.cos(a-giro))*Math.min(1,k*1.6),()=>pinza(v(alto?.65+p.c*.32:1-h*.9,m?m.ab??.1:0)));\n  g.restore()\n }'),
])
# 3) la cabeza mira al frente: los pinceles preguntan a Giro mientras se dibuja la cabeza
for f in FICHAS:
    cambia(f, [
        (' function at(x,y,k,a,fn,ky=k){\n', ' const cab=(id,x,y,k,a,fn,ky)=>at(x,y,k,a,()=>Giro.cabeza(id,fn),ky);\n function at(x,y,k,a,fn,ky=k){\n  if(Giro.on)return Giro.pieza(g,x,y,k,a,fn,ky);\n'),
        ('  let p=cache.get(d);if(!p){p=new Path2D(d);cache.set(d,p)}paint(p,c,b,w)', '  let p=Giro.on?Giro.path(d):cache.get(d);if(!p){p=new Path2D(d);cache.set(d,p)}paint(p,c,b,w)'),
        (' function oval(x,y,u,v,c,b=K,w=1,a=0){\n', ' function oval(x,y,u,v,c,b=K,w=1,a=0){\n  if(Giro.on)return Giro.oval(g,x,y,u,v,c,b,w,a);\n'),
        (' function line(x,y,u,v,c,w){', ' function line(x,y,u,v,c,w){if(Giro.on)return Giro.linea(g,x,y,u,v,c,w);'),
        (' function curve(x,y,u,v,h,k,c,w){\n', ' function curve(x,y,u,v,h,k,c,w){\n  if(Giro.on)return Giro.curva(g,x,y,u,v,h,k,c,w);\n'),
    ])
# ficha → principio de la línea «at(…» que dibuja su cabeza
CABEZAS = {
    2: dict(vfixit='0,-2,1,-.04', vgwen='0,-3,1,-.14*p.l*p.h', v2099='0,-4,1,0', vsimbionte='0,-5,1.02', vcapidigno='0,-5,1,0', vreythor='0,-4,1,.04*p.c', vmark1='0,-6,1,-.04', vstrange='0,-4,1,-.1*p.q', vdoomdios='0,-5,1,0', vreverse='0,-6,1,.08*p.a', vinjustice='0,-7,1,.09*p.c', vbatmanrie='0,-4,1,-.08-.13*p.u'),
    3: dict(vblack='0,-3,1,-.08-.14*p.c', vultraego='0,-3,1,-.06*p.c', vbaryon='0,-3,1,.055*p.l*p.h', vmadara6='0,-4,1,.07*p.c', vvasto='0,-5,1,.04*p.h', vdekuoscuro='0,-4,1,-.08*p.c', vdiocielo='0,-3,1,-.08-.105*p.a', vheroe='0,-4,1,.09*p.c'),
    4: dict(vsupersonic='0,-3,1,.045', vodyssey='0,-3,1,.08*p.c', vmegax='0,-5,1,.07*p.a', vdarkages='0,-4,1,.08*p.u', vherobrine='0,-3,1,0', vcaliz='0,-3,1,.072', vspringtrap='0,-1,1,-.11', vfionna='0,0,1,.05*p.paso', vstevenrosa='0,-5,1+.11*p.u', vjackviejo='0,-3,1,.08', vanakin='0,-3,1,.09*p.a', vt1000='0,1+3*mordida'),
    5: dict(vision='0,-4+4*p.h', duende='0,-3+3*p.a', octopus='0,-3,1,.07*p.u', daredevil='0,-6,1,-.2*p.c', surfer='0,-4,1,.18*p.a', homelander='0,-4,1,-.13*p.c', darkseid='0,-4,1,.06*p.c', raven='0,-4,1,-.11*p.c', spawn='0,-4,1,.09*p.u'),
    6: dict(vegetto='0,-4,1,-.07*p.a', beerus='0,-3+(siesta', meruem='0,-3,1,.08*p.a', hisoka='0,-4,1,-.12+.17*p.a', pain='0,-5,1,-.065*p.a', alucard='0,-4,1,.08', guts='0,-5,1,.04*p.paso', edward='0,-3,1,.05*p.paso', makima='0,-4,1,-.08-.12*p.a', escanor='0,-6,1,.12*p.c', akaza='0,-5,1,.17*p.c', rimuru='0,-3,1,.1*p.a', sailormoon='0,-4,1,.08'),
    7: dict(zero='0,-4,1,-.06*p.a', ganondorf='0,-4,1,.06*p.c', bayonetta='0,-4,1,-.09*p.a', snake='0,-5,1,-.1*p.u', chell='0,-5,1,.1*p.c', akuma='0,-5,1,-.12*p.u', charizard='0,3+6*p.a', heavy='0,-6,1.12', spy='0,-4,1,-.12*p.c'),
    8: dict(morty='0,-3,1,.11', chicle='0,-2,1,-.15*p.a', aku='0,1,1+.08*p.c', maul='0,-4,1,.1*p.l*p.h', skellington='0,-8,1,.16'),
    10: dict(rogue='0,-2,1,.1*p.l*p.h', profesorx='0,-6,1,-.1*p.l*p.h', nightcrawler='0,-4,1,.15*p.a', antman='0,(gigante?0:-5)', stan='0,-3,1,.26*p.c', kyle='0,-3-2*p.a', cartman='0,-3,1+.09*p.c', kenny='0,-4,1,.11*p.paso', butters='0,-3+5*p.c'),
}
for n, d in CABEZAS.items():
    for ident, a in d.items(): en('fichas-tanda%d.js' % n, ident, [('at(' + a, "cab('%s',%s" % (ident, a))])
en('fichas-tanda7.js', 'sekiro', [("  cara(...skin);mirada('#70351d');", "  Giro.cabeza('sekiro',()=>{cara(...skin);mirada('#70351d');"), ("T('M-9 13Q-3 16 4 15','#6e4740',1.6)\n", "T('M-9 13Q-3 16 4 15','#6e4740',1.6)})\n")])
en('fichas-tanda10.js', 'eva01', [('at(0,-4+3*p.u,1,.1*p.l*p.h,()=>cascoEva(false))', "cab('eva01',0,-4+3*p.u,1,.1*p.l*p.h,()=>cascoEva(false))")])
en('fichas-tanda7.js', 'zenyatta', [("   P('M-12 -9Q-9 -19 0 -18Q13 -18 13 -5L10 9L4 14H-4L-10 9Z',m);", "   Giro.cabeza('zenyatta',()=>{\n   P('M-12 -9Q-9 -19 0 -18Q13 -18 13 -5L10 9L4 14H-4L-10 9Z',m);"), ("oro?W:'#abeaff',lo,.8);\n", "oro?W:'#abeaff',lo,.8)});\n")])
# 4) manos cerradas: el mismo puño que ya usan sus fichas; si el personaje tiene garras, asoman por delante
def cuerpo(f, cab, nuevo):
    """cambia el cuerpo de una función «cab{ … }» (acaba en la primera línea « }»)"""
    s = lee(f); i = s.find(cab)
    if i < 0:
        if nuevo not in s: print('  no encuentro la función en', f, '→', cab)
        return
    j = s.index('\n }', i) + 3; pon(f, s, s[:i] + nuevo + s[j:])
GARRAS = "if(claws)for(let i=-1;i<2;i++)P(`M${i*2.7-1.1} 4L${i*2.9} 9.4L${i*2.7+1.1} 4Z`,luz,K,.7)"
for f in FICHAS:
    if 'function palma(c,tono,luz,claws=false){\n  P(' in lee(f): cuerpo(f, 'function palma(c,tono,luz,claws=false){\n  P(', 'function palma(c,tono,luz,claws=false){\n  knuckles(c,tono,luz);' + GARRAS + '\n }')
    if ' function dedo(pal){\n  bar(' in lee(f): cuerpo(f, 'function dedo(pal){\n  bar(', 'const dedo=pal=>knuckles(...pal);')
if 'function garra(c,b,h){\n  P(' in lee('fichas-tanda2.js'): cuerpo('fichas-tanda2.js', 'function garra(c,b,h){\n  P(', 'function garra(c,b,h){\n  for(let i=-1;i<2;i++)P(`M${i*2.7-1.2} 3L${i*3} 9.6L${i*2.7+1.2} 3Z`,h,K,.7);\n  knuckles(c,b,h)\n }')
cuerpo('fichas-tanda2.js', 'function selloDedos(){', "const selloDedos=()=>at(0,0,.92,-.2,()=>{knuckles('#e7ac9f','#b97f84','#ffe0d6');T('M-4.6 -4.4L4 -3.2',gold,1.5)});")
en('fichas-tanda4.js', 'vcaliz', [("     guante();\n     if(z>.15)P('M-4 -3L4 -3Q9 3 4 5L-1 5L-1 12Q-3 15 -5 12L-6 4Q-12 2 -7 -1Z',W);\n     else palma(...nieve);\n     T('M-2 0L-1 2M0 0L1 2','#716368',.8)", '     knuckles(...nieve)')])
cuerpo('fichas-tanda7.js', 'function mudra(col,hi){', "const mudra=(col,hi)=>{knuckles(col,'#00000059',hi);perno(.4,-.6,1.35)};")
cuerpo('fichas-tanda8.js', 'function garraAku(){', "const garraAku=()=>at(0,0,1.25,0,()=>palma('#15101f','#07050c','#6b4058',true));")
cuerpo('fichas-tanda8.js', 'function falanges(ancho){', "const falanges=()=>at(0,1,1.05,0,()=>knuckles('#f1ecd8','#b7ae93',W));")
en('fichas-tanda8.js', 'agallas', [('     bar(0,-2,0,5,2.6,pink);bar(-3,1,3,1,2.1,pink);line(0,-1,0,4,pink,2.29)\n', "     at(0,0,.8,0,()=>knuckles(pink,'#b8657f',lg))\n")])
cuerpo('fichas-tanda10.js', 'function tresDedos(abre){', "const tresDedos=()=>at(0,0,1.05,0,()=>knuckles(W,'#aeb3c6',W));")
en('fichas-tanda10.js', 'profesorx', [('if(gesto>.28)sien();else puno(', 'puno(')])
cambia('fichas-tanda1.js', [("     for(let j=-1;j<=1;j++)at(j*3.6,2,1,-j*.24,()=>{\n      P('M-2 0L1 -1Q4 7 -1 13L-1 6Z',tar,K,.85);T('M0 1L1 5L0 9','#ff444b',1.25)\n     },1-.8*z)\n", "     for(let j=-1;j<=1;j++)P(`M${j*2.9-1.4} 2L${j*3.5} ${11-8*z}L${j*2.9+1.4} 2Z`,tar,K,.8);\n     at(0,0,1.15,0,()=>knuckles(blood,tar,'#ff5b5b'))\n")])
# la tanda 1 dibuja las cabezas sin bloque propio: aquí empieza y acaba cada una
cambia('fichas-tanda1.js', [
    ('  oval(0,0,15.7,16.3,green,K,1.56);', "  Giro.cabeza('vmaestro',()=>{\n  oval(0,0,15.7,16.3,green,K,1.56);"),
    ("  pair(()=>P('M0 7Q6 4 11 10L7 9L8 11L1 8Z',W,'#625b65',.6))\n }", "  pair(()=>P('M0 7Q6 4 11 10L7 9L8 11L1 8Z',W,'#625b65',.6))\n  })\n }"),
    ('  at(0,-1+u*1.6,1,0,mask)', "  cab('ultron',0,-1+u*1.6,1,0,mask)"),
    ('  at(0,1+3*c,1,.095*side(o)*(o.golpe||0),()=>{', "  cab('vviejologan',0,1+3*c,1,.095*side(o)*(o.golpe||0),()=>{"),
    ("  P('M-15 -4Q-15 -16 -2 -17Q12 -18 15 -7L13 5L9 13L1 18L-8 14L-14 6Z',blood,K,1.5);", "  Giro.cabeza('vcarnage',()=>{\n  P('M-15 -4Q-15 -16 -2 -17Q12 -18 15 -7L13 5L9 13L1 18L-8 14L-14 6Z',blood,K,1.5);"),
    ("  T('M-1 -16L1 -11L-2 -8L0 -3L-1 3M0 -7L3 -10',K,1.38)\n }", "  T('M-1 -16L1 -11L-2 -8L0 -3L-1 3M0 -7L3 -10',K,1.38)\n  })\n }"),
    ("  P('M-15 -1Q-15 -15 0 -15Q15 -15 15 -1L13 8L7 15H-7L-13 8Z',ash,K,1.4);", "  Giro.cabeza('vkratosgr',()=>{\n  P('M-15 -1Q-15 -15 0 -15Q15 -15 15 -1L13 8L7 15H-7L-13 8Z',ash,K,1.4);"),
    ("   T('M-12 1L-8 -4L-4 -6L-7 -11M8 -8L10 -5L9 -3L13 3','#ffda57',.92)})\n }", "   T('M-12 1L-8 -4L-4 -6L-7 -11M8 -8L10 -5L9 -3L13 3','#ffda57',.92)})\n  })\n }"),
    ("  P('M-14 -7L14 -7L13 6L7 12L0 15L-7 12L-14 5Z','#ffd39c');", "  Giro.cabeza('vgokuui',()=>{\n  P('M-14 -7L14 -7L13 6L7 12L0 15L-7 12L-14 5Z','#ffd39c');"),
    ("  if(charge)at(0,23,charge,0,()=>{dot(0,0,7,'#42a6ff'", "  });   // fin de la cabeza\n  if(charge)at(0,23,charge,0,()=>{dot(0,0,7,'#42a6ff'"),
])
# 5) los hermanos Pines, uno a uno: el mismo dibujo, cada uno en su sitio
s = lee('fichas-tanda8.js')
if ' F.pines=' in s:
    i = s.index(' // En los Pines, lado selecciona') if ' // En los Pines, lado selecciona' in s else s.index(' F.pines='); j = s.index('\n },-1);', i) + len('\n },-1);')
    pon('fichas-tanda8.js', s, s[:i] + ''' function gemelo(p,m){
  const skin=['#ffceb2','#cb845d','#fff0d9'];
  if(m)cab('mabelpelo',0,-3,1,.094*sin(p.t*3)+.12*p.paso,()=>{
   P('M-15 12Q-26 8 -22 -12Q-29 -31 -16 -29Q-17 -41 -4 -36Q5 -45 11 -35Q26 -38 22 -21Q27 3 16 13Z','#74371f');
   T('M-19 -22Q-23 -28 -14 -25Q-16 -34 -8 -32M13 -30Q19 -31 18 -24','#ad6034',1.94)
  });
  oval(0,6,18,20,m?'#f34369':'#233147');
  if(!m)P('M-8 11L8 11L6 24H-6Z','#f17d54');
  else{
   for(let i=0;i<3;i++)curve(-3,19+i*2,4,18+i*2,10,15+i*2,['#7c7dea','#57cdc2',gold][i],1.9);
   P('M-5 15L-3 19L2 19L-2 22L0 26L-5 24L-9 26L-8 22L-12 19L-7 19Z',gold,K,.51)
  }
  pair(s=>{
   const con=s===p.l,z=golpe(p,s),x=22-6*z+4*p.u+3*p.c,y=17+13*z+3*s*p.paso+(con?6:-4)*p.a-5*p.u;
   bar(14,0,x,y,m?9:5,m?'#f34369':skin[0]);
   if(!m)oval(17,4,5.7,6.5,'#ee7655');
   else{line(15,1,x-2,y-3,'#ff738a',2.25);raya(x,y-3,10,'#b32c53',2.2)}
   at(x,y,1,con?-.28+.5*z:-.2,()=>{
    if(con&&!p.libre&&(m||p.a<=.32))(m?gancho:linterna)();
    knuckles(...skin);
    if(!con&&!m&&!p.libre&&p.a>.32)at(0,6,1,.23,diario)
   })
  });
  cab(m?'mabel':'dipper',0,-3,1,.05*p.paso,()=>cabezaPines(m))
 }
 F.dipper=ficha(p=>gemelo(p,false));
 F.mabel=ficha(p=>gemelo(p,true));''' + s[j:])
# 6) Yasuo no tenía la cabeza en un bloque propio
en('fichas-tanda7.js', 'yasuo', [("  cara(...skin);mirada('#734431');", "  Giro.cabeza('yasuo',()=>{\n  cara(...skin);mirada('#734431');"), ("  T('M-9 1L-4 4L-8 10','#8e443b',.85)\n", "  T('M-9 1L-4 4L-8 10','#8e443b',.85)});\n")])
# 7) lo que se dibujaba encima de la cabeza (estrella, S, cuello, colgantes) va antes que ella y a la medida del pecho: si no, tapa la cara
def antes(f, ident, viejo, nuevo):
    """quita `viejo` (iba después de la cabeza) y dibuja `nuevo` justo antes de ella"""
    s = lee(f); m = re.search(r'(?m)^ F\.%s=' % ident, s); q = re.compile(r'(?m)^ F\.\w+=').search(s, m.end()); i, j = m.start(), q.start() if q else len(s); t = s[i:j]
    if nuevo in t: return
    if viejo not in t: print('  no encuentro en', ident, '→', viejo[:70]); return
    pon(f, s, s[:i] + t.replace(viejo, '', 1).replace("  cab('%s'," % ident, nuevo + "\n  cab('%s'," % ident, 1) + s[j:])
antes('fichas-tanda2.js', 'vcapidigno', '\n  estrella(0,15,.78);', '  Giro.insignia(0,15.2,.5,()=>estrella(0,0,1));')
antes('fichas-tanda2.js', 'vdoomdios', "\n  T('M-14 10Q0 22 14 10',W,2)", "  T('M-14 10Q0 22 14 10',W,2);")
S = "()=>{\n   P('M-11 -2L-7 -6H7L11 -2L0 8Z','#c4954d','#64192b',1.69);\n   T('M7 -3Q-1 -6 -6 -3Q-9 0 1 0Q8 1 1 4H-3',r,2.38)\n  })"
antes('fichas-tanda2.js', 'vinjustice', "\n  at(0,16,1.09,0," + S, "  Giro.insignia(0,15.6,.68," + S + ";")
antes('fichas-tanda5.js', 'raven', "\n  dot(0,15,4.12,gold);dot(0,15,2.95,'#ad1328');dot(-1,14,.91,W,null)", "  Giro.insignia(0,15.4,.78,()=>{dot(0,0,4.12,gold);dot(0,0,2.95,'#ad1328');dot(-1,-1,.91,W,null)});")
antes('fichas-tanda5.js', 'spawn', '\n  cadena(9,-13,7,13,7,9);at(0,17,.75,0,calavera)', '  cadena(9,-13,7,13,7,9);Giro.insignia(0,15.6,.55,calavera);')
antes('fichas-tanda6.js', 'pain', "\n  P('M-15 4L0 9L15 7L12 17L0 22L-13 17Z',pal[0]);\n  nube(1,17,.83);T('M0 9V21','#791729',1.36)", "  P('M-15 4L0 9L15 7L12 17L0 22L-13 17Z',pal[0]);\n  Giro.insignia(0,15.4,.62,()=>nube(0,0,1));T('M0 9V21','#791729',1.1);")
antes('fichas-tanda2.js', 'vreverse', "  dot(0,15,6.91,W,scar,1.28);\n  P('M7 10L1 15L5 15L-6 21L-1 16L-5 16Z',red,'#8e1726',.72);\n", "  Giro.insignia(0,13.6,.62,()=>{dot(0,0,6.91,W,scar,1.5);P('M7 -5L1 0L5 0L-6 6L-1 1L-5 1Z',red,'#8e1726',.72)});")
# 8) los zapatos de Gwen asomaban sueltos por debajo de la cabeza: solo se ven al dar la patada
en('fichas-tanda2.js', 'vgwen', [("   if(!z)at(8,10,1,.22,()=>{\n    bar(0,0,0,6,6,'#191a32');oval(0,9,3.3,5,teal);T('M-2 7L2 10L-2 12',W,1)\n   });\n", "   // en reposo los pies no se ven desde arriba\n")])
en('fichas-tanda2.js', 'vgwen', [("     P('M-4 -2Q1 -6 4 -2L5 2L9 6L7 7L3 5L4 8L2 9L-3 5L-5 0Z',W);\n     T('M-2 3L2 6M2 3L4 5','#9d8db2',.83)\n", "     at(0,1,.86,0,()=>knuckles('#f6f3ff','#b9aecb',W))\n")])
# 6) o.paso: vaivén de pies y manos según el estilo de cada personaje
for f in FICHAS:
    if 'const paso=o.' in lee(f): cambia(f, [('const paso=o.mueve&&!o.retrato?sin(8*t):0', 'const paso=o.paso??(o.mueve&&!o.retrato?sin(8*t):0)'), ('+.85*paso*paso);', ');')])
cambia('fichas-tanda1.js', [('if(o.mueve){g.translate(1.42*sin(t*7)*k,1.08*sin(t*14)*k);g.rotate(.052*k*sin(t*7))}', 'if(o.mueve){const n=o.paso??sin(t*7);g.translate(1.42*n*k,0);g.rotate(.052*k*n)}')])
cambia('fichas-tanda10.js', [('  },1-.08*Math.abs(p.paso))', '  })')])
