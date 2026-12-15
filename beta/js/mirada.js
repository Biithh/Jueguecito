'use strict';
// Proyección en unidades de la cabeza (radio 16). Tras el giro local el
// eje +Y apunta al cursor. Se conserva el contorno de la coronilla y se
// adelantan la cara y el borde de los accesorios sobre la frente.
const Mirada=(()=>{
 const cache=new Map();
 const suave=new Set('guerrero vegeta broly madeline rockera boxeador shinobi mago escopetera recluta elastico'.split(' '));
 const profunda=new Set('esponja sonic centella caos glacial escarcha cadena kai cole jay zane segador tirano gloton impostor kaiju mechakaiju coloso taladro cazadora genji tron armadura huesos furia caballerito espina aventurero cazador pilota acechador'.split(' '));
 function perfil(id){return suave.has(id)?4.5:profunda.has(id)?6.65:5.45}
 function plano(id){
  const k=perfil(id);
  function point(x,y){
   const f=Math.max(0,1-(x/18)**2);
   const v=y>=0?Math.max(0,1-y/17):Math.max(0,1-(y/16)**2);
   const dy=k*v;
   return [x*(1-.045*Math.min(1,Math.max(0,(y+4)/9))*f),y+dy*(.22+.78*f)]
  }
  // Los bordes largos (viseras, cintas, contornos) se arquean al envolver
  // la cabeza. Se compilan una vez, fuera de las siguientes pasadas de dibujo.
  function path(d){
   const key=k+'|'+d;
   if(cache.has(key))return cache.get(key);
   const t=d.match(/[MLHVQCZ]|-?(?:\d*\.)?\d+/g),p=new Path2D();
   let i=0,x=0,y=0,sx=0,sy=0,cmd;
   const num=()=>Number(t[i++]);
   function segment(X,Y,a,b,u,v){
    const steps=Math.max(2,Math.ceil((Math.hypot(X-x,Y-y)+(a===undefined?0:Math.hypot(a-x,b-y)))/1.65));
    for(let n=1;n<=steps;n++){
     const r=n/steps,l=1-r;
     if(a===undefined)p.lineTo(...point(l*x+r*X,l*y+r*Y));
     else if(u===undefined)p.lineTo(...point(l*l*x+2*l*r*a+r*r*X,l*l*y+2*l*r*b+r*r*Y));
     else p.lineTo(...point(l*l*l*x+3*l*l*r*a+3*l*r*r*u+r*r*r*X,l*l*l*y+3*l*l*r*b+3*l*r*r*v+r*r*r*Y))
    }
    x=X;y=Y
   }
   while(i<t.length){
    if(/[A-Z]/.test(t[i]))cmd=t[i++];
    switch(cmd){
     case 'M':sx=x=num();sy=y=num();p.moveTo(...point(x,y));cmd='L';break;
     case 'L':segment(num(),num());break;
     case 'H':segment(num(),y);break;
     case 'V':segment(x,num());break;
     case 'Q':{const a=num(),b=num();segment(num(),num(),a,b);break}
     case 'C':{const a=num(),b=num(),u=num(),v=num();segment(num(),num(),a,b,u,v);break}
     case 'Z':segment(sx,sy);p.closePath();cmd=null;break;
     default:throw Error('Trazo desconocido '+d)
    }
   }
   cache.set(key,p);return p
  }
  function oval(g,x,y,w,h,ang){
   if(x===0&&y===0&&w>=14&&h>=14||Math.abs(x)>14.5||y<=-15){g.ellipse(x,y,w,h,ang,0,Math.PI*2);return}
   if(w>7||h>8){
    const key=[k,x,y,w,h,ang].join(',');
    let o=cache.get(key);
    if(!o){
     o=new Path2D();
     for(let j=0;j<64;j++){
      const a=j*Math.PI/32,u=w*Math.cos(a),v=h*Math.sin(a);
      o.lineTo(...point(x+u*Math.cos(ang)-v*Math.sin(ang),y+u*Math.sin(ang)+v*Math.cos(ang)))
     }
     o.closePath();cache.set(key,o)
    }
    return o
   }
   const [X,Y]=point(x,y),fy=y>=0?.78:y>-5?.89:1;
   g.ellipse(X,Y,w*.96,h*fy,ang-(y>-6?.018*x:0),0,Math.PI*2)
  }
  return {point,path,oval}
 }
 const profiles=new Map();
 function get(c,o){
  if(o.frontal||Taller.original)return null;
  const n=perfil(c.id);
  if(!profiles.has(n))profiles.set(n,plano(c.id));
  return profiles.get(n)
 }
 return {get}
})();
