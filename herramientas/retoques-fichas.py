#!/usr/bin/env python3
"""Retoques mínimos que el juego necesita en las fichas de ChatGPT (beta/js/fichas-tanda*.js).
Volver a pasarlo cada vez que ChatGPT mande archivos nuevos:  python3 herramientas/retoques-fichas.py
Se puede repetir: lo que ya está puesto se deja como está."""
import glob, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'beta', 'js')
def cambia(f, pares):
    p = os.path.join(R, f); s = n = open(p, encoding='utf-8').read()
    for a, b in pares:
        if b in n: continue
        if a not in n: print('  no encuentro en', f, '→', a[:70]); continue
        n = n.replace(a, b, 1)
    if n != s: open(p, 'w', encoding='utf-8').write(n); print('retocado', f)
# 1) o.largo: el puño se puede estirar hasta el golpe
for f in sorted(glob.glob(os.path.join(R, 'fichas-tanda*.js'))):
    s = open(f, encoding='utf-8').read()
    if 'h:clamp(o.golpe),' in s: cambia(os.path.basename(f), [('h:clamp(o.golpe),', 'h:clamp(o.golpe)*(o.largo||1),')])
# 2) Doctor Octopus: o.tent = [objetivo de cada tentáculo {x, y, k, ab}] y o.tg = giro del molino. Son sus propios brazos los que pegan
cambia('fichas-tanda5.js', [
    ('F.octopus=ficha(p=>{', 'F.octopus=(ctx,t,o={})=>{octo=o;octopus(ctx,t,o)};\n let octo={};\n const octopus=ficha(p=>{'),
    ('  let px=8,py=-8,a=0;\n  for(let j=1;j<=13;j++){\n   let f=j/13,r=1-f,bx=alto?17:47,by=alto?-45:25,\n    nx=8*r*r*r+3*bx*r*r*f+3*cx*r*f*f+x*f*f*f,\n    ny=-8*r*r*r+3*(alto?by:-18)*r*r*f+3*(alto?cy:by)*r*f*f+y*f*f*f;',
     '  let px=8,py=-8,a=0,m=octo.tent&&octo.tent[(alto?2:0)+(s>0?0:1)],k=m?m.k:0,c1x=alto?17:47,c1y=alto?-45:-18,c2x=cx,c2y=alto?cy:25;\n  const v=(d,h)=>d+(h-d)*k;\n  if(k>0){x=v(x,s*m.x);y=v(y,m.y);c1x=v(c1x,m.cx!==undefined?s*m.cx:24);c1y=v(c1y,m.cy??(alto?-26:-14));c2x=v(c2x,s*m.x*.74+15);c2y=v(c2y,m.y*.74)}\n  const n=Math.max(13,Math.min(34,Math.round(Math.hypot(x,y)/5.4)));\n  g.save();if(octo.tg)g.rotate(s*octo.tg);\n  for(let j=1;j<=n;j++){\n   let f=j/n,r=1-f,\n    nx=8*r*r*r+3*c1x*r*r*f+3*c2x*r*f*f+x*f*f*f,\n    ny=-8*r*r*r+3*c1y*r*r*f+3*c2y*r*f*f+y*f*f*f;'),
    ('  at(x,y,.95,alto?.82-.65*p.a:.28+.25*h,()=>pinza(alto?.65+p.c*.32:1-h*.9))\n }', '  const giro=alto?.82-.65*p.a:.28+.25*h;\n  at(x,y,.95+.2*k,giro+Math.atan2(Math.sin(a-giro),Math.cos(a-giro))*Math.min(1,k*1.6),()=>pinza(v(alto?.65+p.c*.32:1-h*.9,m?m.ab??.1:0)));\n  g.restore()\n }'),
])
