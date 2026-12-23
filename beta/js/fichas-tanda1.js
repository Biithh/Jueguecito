/* ASEDIO · Taller de personajes · Tanda 1
   Solo dibujo. Cargar como script clásico, sin dependencias.
   Coordenadas locales, +Y delante. Los gestos son intensidades 0..1.
   Los efectos usan progreso f, no dt. Medidas en unidades del mundo.
   Para la integración, ver la guía incluida dentro de visor.html. */
;(() => {
 'use strict';
 const F=typeof Fichas!=='undefined'?Fichas:(globalThis.Fichas={});
 const C=typeof Cosas!=='undefined'?Cosas:(globalThis.Cosas={});
 const E=typeof Efectos!=='undefined'?Efectos:(globalThis.Efectos={});
 const K='#110e1b',W='#fcfcff',steel='#94a4bd',ice='#dceaff',gold='#ffd263',red='#f23936',
       sin=Math.sin,cos=Math.cos,pi=Math.PI,tau=pi*2,cache=new Map();
 let g;
 const clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>clamp(x)**2*(3-2*clamp(x)),
   step=(x,a,b)=>smooth((x-a)/(b-a)), arc=(x,a=0,b=1)=>sin(pi*clamp((x-a)/(b-a))),
   env=(x,a=.12,b=.74)=>step(x,0,a)*step(x,1,b), side=o=>o.lado===-1?-1:1,
   R=o=>Math.max(1,o.r??80),L=o=>Math.max(1,o.largo??135);
 function seed(i){let a=Math.imul(i+37,0x45d9f3b);a=Math.imul(a^(a>>>16),0x45d9f3b);return ((a^(a>>>16))>>>0)/4294967296}
 function scope(ctx,fn){
  const prev=g;g=ctx;g.save();
  try{g.lineCap=g.lineJoin='round';fn()}finally{g.restore();g=prev}
 }
 const item=fn=>(ctx,t=0,o={})=>scope(ctx,()=>fn(t,o));
 const effect=fn=>(ctx,f,t=0,o={})=>{if(f>0&&f<1)scope(ctx,()=>{g.globalAlpha*=env(f,.055,.92);fn(f,t,o)})};
 const cab=(id,x,y,k,a,fn,ky)=>at(x,y,k,a,()=>Giro.cabeza(id,fn),ky);
 function at(x,y,k,a,fn,ky=k){
  if(Giro.on)return Giro.pieza(g,x,y,k,a,fn,ky);
  g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(k,ky);fn();g.restore()
 }
 function alpha(v,fn){if(v<=0)return;const old=g.globalAlpha;g.globalAlpha*=clamp(v);fn();g.globalAlpha=old}
 function pair(fn){for(let s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore()}}
 function paint(d,c,b,w){
  if(c){g.fillStyle=c;g.fill(d)}
  if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke(d)}
 }
 function P(d,c,b=K,w=1.16){
  let p=Giro.on?Giro.path(d):cache.get(d);if(!p){p=new Path2D(d);cache.set(d,p)}paint(p,c,b,w)
 }
 const T=(d,c,w=1)=>P(d,null,c,w);
 function oval(x,y,u,v,c,b=K,w=1,a=0){
  if(Giro.on)return Giro.oval(g,x,y,u,v,c,b,w,a);
  g.beginPath();g.ellipse(x,y,Math.max(.001,u),Math.max(.001,v),a,0,tau);
  if(c){g.fillStyle=c;g.fill()}if(b){g.lineWidth=w;g.strokeStyle=b;g.stroke()}
 }
 const dot=(x,y,r,c,b=K,w=1)=>oval(x,y,r,r,c,b,w);
 function line(x,y,u,v,c,w){if(Giro.on)return Giro.linea(g,x,y,u,v,c,w);g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function curve(x,y,u,v,h,k,c,w){
  if(Giro.on)return Giro.curva(g,x,y,u,v,h,k,c,w);
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(u,v,h,k);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function bar(x,y,u,v,w,c,b=K){
  line(x,y,u,v,b,w+2.25);line(x,y,u,v,c,w)
 }
 // El golpe se articula desde el hombro. La mano, su arma y el puño comparten matriz.
 function knuckles(base,low,hi){
  P('M-5 -2Q-4 -6 0 -5L4 -4Q6 -2 5 3L3 5L-2 5L-5 2Z',base);
  P('M4 -3L5 2L3 4H-3L1 2Z',low,null);
  T('M-1 4V2M2 4V2',K,.71);oval(-3.9,-1,2.1,2.8,base,K,.81,.45);
  T('M-2 -3Q0 -5 3 -3',hi,1.08)
 }
 function eyes(x,y,c,wrath=0){
  pair(()=>at(x,y,1,-.08*wrath,()=>{
   P('M-5 -1L4 -3L3 1Q0 5 -4 2Z',W,K,.84);
   oval(-.6,.18,2,2.35,c,K,.56);oval(-.64,.52,1,1.44,K,null);dot(-1.27,-.55,.65,W,null);
   T('M-5 -.4L2 -3L5 -3',K,1.46)
  }))
 }
 function rest(t,o,k=1){
  if(o.retrato)return;
  if(o.mueve){g.translate(1.42*sin(t*7)*k,1.08*sin(t*14)*k);g.rotate(.052*k*sin(t*7))}
  else g.translate(0,sin(t*3)*.36*k)
 }
 function hit(o,s){return side(o)===s?(o.golpe||0):0}
 function bits(x,y,n,r,f,colors,scale=1){
  for(let i=0;i<n;i++){
   const a=seed(i)*tau,d=r*(.4+.6*seed(i+77))*(1-(1-f)**2);
   at(x+cos(a)*d,y+sin(a)*d,scale*(.52+seed(i+14))*env(f,.09,.55),a+f*5,()=>{
    P('M-3 -1L0 -4L4 0L1 3L-2 2Z',colors[i%colors.length],K,.65);
    P('M-3 -1L0 -4L4 0L0 -1Z','#ffffff61',null)
   })
  }
 }
 // Barridos afinados por ambos extremos, con bisel y una cara de sombra.
 function sweep(x,y,r,a,b,width,c,light){
  if(width<.01)return;
  g.beginPath();
  for(let i=0;i<=22;i++){
   const f=i/22,ang=a+(b-a)*f;g.lineTo(x+r*cos(ang),y+r*sin(ang))
  }
  for(let i=22;i>=0;i--){
   const f=i/22,ang=a+(b-a)*f,d=r-width*sin(pi*f);g.lineTo(x+d*cos(ang),y+d*sin(ang))
  }
  g.closePath();g.fillStyle=c;g.fill();g.strokeStyle=light;g.lineWidth=Math.min(1.6,width*.26);g.stroke()
 }
 function clouds(x,y,r,f,n,base,shade,rim){
  for(let i=0;i<n;i++){
   const a=i*2.4,d=r*seed(i+9)*f;
   at(x+d*cos(a),y+d*sin(a),r*.035*arc(f)*(.55+seed(i)),a+f,()=>{
    P('M-10 2Q-14 -5 -7 -6Q-4 -13 3 -8Q11 -10 10 -3Q17 5 7 6Q1 14 -5 8Q-12 9 -10 2Z',shade,null);
    P('M-10 3Q-10 -5 -5 -4Q-4 -12 3 -7Q9 -9 9 -2Q14 5 4 5L0 3Q-7 9 -10 3Z',base,null);
    T('M-7 0Q-7 -4 -3 -3Q-2 -8 3 -6',rim,1)
   })
  }
 }

 // MARCELINE · Solo la forma monstruosa. La silueta inicial reproduce la ficha del elenco.
 function vampire(){
  P('M-18 20Q-25 -5 -12 -15Q1 -24 14 -14Q22 -8 21 21L13 14L12 18L5 11L-10 14L-14 19Z','#141325');
  pair(()=>P('M12 1L21 -3L15 6Z','#a0acc8'));
  dot(0,0,15.7,'#adbedb');pair(()=>{oval(7,4,1.55,2.36,K);T('M4 0L10 -1',K,1.04)});
  P('M-15 13Q-23 -6 -11 -15Q9 -23 17 -8L17 12L12 0L9 -6Q2 -1 -10 0L-7 -4L-13 1Z','#131326');
  T('M-14 -5Q-8 -14 2 -14M-6 -5L4 -10M11 -10L14 -5','#64728d');
  P('M-7 9Q0 11 7 8Q2 16 -5 12Z','#6e2644');pair(()=>P('M2 10L3 14L5 9Z',W,K,.56))
 }
 function wing(t,o,s,u){
  const beat=sin(t*(o.mueve?8.8:5.6)),z=hit(o,s),fold=1-step(u,.29,.88);
  at(8,-6,1-.28*fold-.08*beat,.075*beat+.73*z-1.1*fold,()=>{
   P('M-2 7Q5 24 28 17Q50 11 58 -19Q38 -10 37 -31Q24 -17 22 -33Q12 -17 2 -22Z','#311f42',K,1.6);
   P('M4 4Q15 6 24 13Q14 2 4 -14Q13 -12 21 -27L27 10L28 5L37 -25Q38 -8 52 -14Q39 9 29 13L15 15Z','#533863',null);
   P('M30 12Q38 2 50 -11Q42 -8 38 -16Q37 0 30 12M25 10Q18 2 15 -13L20 -20Z','#75517d',null);
   P('M1 3Q13 18 26 12Q19 -4 3 -18Q18 -8 26 6L22 -33L29 6L37 -31L31 9Q49 -4 58 -19Q50 7 31 16Q12 26 -2 9Z','#4a4668',K,.84);
   T('M4 10Q17 22 29 14L39 7M26 2L23 -22M32 2L36 -19','#9b9dbe',.88);
   at(24,16,.91,.26-z*.91,()=>{
    bar(-1,-2,0,4,7,'#757ca1');
    oval(0,4,6,4.7,'#8591ac');
    for(let i=-1;i<=1;i++)at(i*4,5,1,-i*.21,()=>{
     P('M-2 -1Q-3 5 1 11Q1 6 3 2L2 -1Z','#f0e2d9',K,.87);
     P('M1 0L1 7L2 2Z','#a993b8',null)
    })
   })
  },1+.15*beat)
 }
 function bat(t,o,u){
  const bite=o.mordisco??o.ab??0,cry=o.grito??o.c??0,m=Math.max(bite,cry);
  at(0,-5,1,.08*sin(t*3),()=>{
   P('M-12 9L-19 -22L-13 -19L-15 -36L-8 -30L-6 -45L0 -39L4 -48L9 -27L15 -38L14 -19L21 -27L15 6Z','#101020');
   T('M-11 -7L-12 -26L-8 -22L-6 -36M1 -32L4 -41L6 -23M10 -15L13 -28','#373753',1.3)
  });
  pair(s=>wing(t,o,s,u));
  pair(s=>at(13,-6,1,.1*sin(t*5+s),()=>{
   P('M-3 -1L-10 -18L-6 -23L-6 -29L-2 -25L-1 -29L1 -24L4 -27L2 -20L-2 -17L6 -6Z','#647994');
   T('M-4 -21L-7 -18L-2 -8','#b2d8e1',1.22)
  }));
  P('M-14 -10L-7 -17L-8 -21L-1 -18L5 -25L8 -18L14 -20L13 -15L19 -15L16 -9L21 -6L16 -4L19 4L14 4L10 15H-11L-18 7L-15 2L-21 1L-16 -5L-20 -9Z','#5d698c');
  at(0,-11,1,0,()=>{
   P('M-17 1L-14 -12L-11 -9L-8 -16L-4 -12L0 -16L4 -11L11 -14L10 -9L16 -11L17 4L11 1L13 7L5 4L0 9L-5 5L-9 7L-12 3Z','#434964',K,1.1);
   P('M-12 -4L-6 -8L-5 -3L1 -11L3 -5L8 -8L5 0L-1 3L-2 -2L-7 1Z','#7f90ad',null);
   T('M-15 -4L11 4','#7b1d32',2.4);dot(6,2,2.4,'#c71d3b',K,.67);dot(5.4,1.5,.9,'#ffb48c',null)
  });
  at(0,9+7*bite,1,0,()=>{
   pair(()=>{P('M6 -8Q11 -21 27 -26Q27 -4 12 3Z','#8594b1');P('M10 -5Q14 -16 24 -22Q22 -10 13 -2L17 -10Z','#593456',K,.77);T('M13 -10L23 -20','#db8292',.85)});
   P('M-15 4Q-19 -9 -8 -14L-10 -18L0 -15L6 -19L8 -14Q19 -11 15 3L19 1L15 9L18 8L10 15H-11L-18 8L-14 8L-19 2Z','#798cab');
   P('M-15 0Q-16 -11 -6 -13L-8 -15L-1 -12L5 -15L-1 -9L-10 -7Z','#daecfa',null);
   P('M-7 -14Q-3 -10 -2 -3L1 -8L6 -4L5 -9L13 -6L9 -13L2 -16Z','#171629',K,.7);
   pair(()=>{
    P('M1 2L13 -4Q12 5 5 6Z','#250f2a');
    P('M3 2L11 -1Q10 5 5 4Z','#ff273d',null);oval(6.6,2.1,1.1,1.7,'#ffb485',null);
    T('M10 6L15 4L13 7','#626b92',.9)
   });
   at(0,9,1,0,()=>{
    P('M-10 -2Q0 1 10 -2L8 4Q0 12 -8 4Z','#311224',K,.8);
    P('M-6 4Q0 1 6 4Q0 10 -6 4Z','#bc3d57',null);
    pair(()=>P('M4 6L5 2L7 5Z','#ffe8d9',K,.48))
   },.73+1.25*m);
   pair(()=>{oval(4,7.3,6,2.8,'#becde1',K,.62);P('M4 9L9 8Q9 13 5 16Z',W,K,.72);P('M.5 10H3L2 12Z',W,K,.52)});
   P('M-5 5Q0 2 5 5L3 8L0 9L-3 8Z','#55435c');pair(()=>oval(2,6,.86,1.13,K,null))
  });
 }
 function scream(f,t,o){
  const base=o.boca??55,d=Math.max(2,L(o)-base);
  for(let i=0;i<4;i++){
   const k=clamp((f-i*.145)/.56);
   alpha(env(k,.14,.62)*.86,()=>{
    const r=5+d*k,w=Math.min(R(o),r*.63);
    at(0,base+r,.01+w/24,0,()=>{
     P('M-24 -9Q-14 0 -7 -3L-2 0L1 -4L4 -1Q14 1 24 -9Q15 6 5 4L2 7L-3 4Q-14 6 -24 -9Z','#dd5777a6','#ffc6d4',.85);
     T('M-19 -5L-10 0L-7 -1L0 3L5 0L9 1L19 -5','#fff4eb',1.35)
    },.68+.46*k)
   })
  }
 }
 function monster(t,o){
  const u=clamp(o.transformacion??(o.forma?1:o.ulti??1)),grow=step(u,.22,.91);
  if(u<.5)alpha(1-step(u,.09,.43),()=>at(0,0,1-.8*step(u,0,.4),0,vampire));
  if(grow>0)at(0,0,2.8*grow,0,()=>bat(t,o,u));
  if(u<1)alpha(1-step(u,.49,.93),()=>clouds(0,0,118,u,24,'#832437','#451629','#b34451'));
  if((o.grito??o.c)>0&&!o.sinOndas)alpha(o.grito??o.c,()=>scream((t*1.35)%1,t,o))
 }
 C.marceline_monstruo=item(monster);
 // La ulti es autocontenida. Sustituye a la ficha durante el cambio, no se superpone.
 E.marceline={...E.marceline,ulti:(ctx,f,t=0,o={})=>scope(ctx,()=>monster(t,{...o,transformacion:f})),
  grito:effect(scream)};

 // MAESTRO · Los trofeos se pueden pedir como piezas individuales.
 function shield(){
  g.save();const edge=cache.get('shield')||new Path2D('M-10 -2A10 10 0 1 1 8 6L5 2L4 5L0 3L2 8L-2 7L-4 9Q-10 6 -10 -2Z');
  cache.set('shield',edge);paint(edge,'#bc2d3f',K,1.3);g.clip(edge);
  dot(0,0,8,'#e1e6f4',null);dot(0,0,6,'#d33a43',null);dot(0,0,4.7,'#21528c',null);
  P('M0 -4L1 -1L4 -1L2 1L3 3L0 2L-3 3L-2 0L-4 -1H-1Z',W,null);
  T('M-8 0Q-8 -7 -1 -8',W,.69);T('M4 5L3 1L6 0L4 -4',K,.84);g.restore()
 }
 function hammer(){
  bar(0,2,0,10,3,'#915639');T('M-1 5L1 4M-1 8L1 7',gold,.8);
  P('M-10 -7L-7 -10H7L10 -7V1L7 3H-7L-10 0Z',steel);
  P('M-10 -7L-7 -10H7L10 -7L6 -6H-7V0L-10 0Z',W,null);
  P('M7 -6L10 -7V1L7 3Z','#495976',null);
  T('M-3 -9L0 -5L-2 -3L3 2M0 -5L4 -4',K,1)
 }
 function visor(){
  P('M-9 -6L-5 -10H6L10 -5L8 4L4 9H-6L-9 5Z','#a12430');
  P('M-6 -7L-2 -4L5 -6L7 1L4 6H-4L-7 1Z',gold);
  T('M-5 0L-1 1M2 1L6 0',K,2.4);T('M-5 0L-1 1','#94f9ff',.92);T('M4 -9L2 -3L5 2L3 6M-3 5H1',K,1)
 }
 function cowl(){
  P('M-9 -4L-5 -9H6L10 -4L8 4L3 2L4 7L-5 9L-10 4Z','#29549a');
  pair(()=>{P('M7 -1L14 -9L12 0L9 3Z',W,K,.86);T('M1 3L6 2',K,2)});
  T('M-3 -1L0 -7L3 -1M-1 -3H1',W,1.2);T('M-7 -6L-5 -3L-7 1',K,.95)
 }
 const awards=[shield,hammer,visor,cowl];
 for(const [i,n] of ['escudo','martillo','casco','yelmo'].entries())C['vmaestro_'+n]=item(awards[i]);
 function throne(t,o){
  const k=o.roto?1:0;
  pair(()=>{
   at(k*7,0,1,k*.3,()=>{
    P('M0 -30L10 -26L20 -31L20 -21L25 -16V22L17 26H0Z','#454057');
    P('M1 -26L10 -22L16 -26V19H0Z','#7e3041',K,.9);
    P('M0 -22L12 -18L14 -19V13L0 17Z','#a74246',null);
    P('M16 -15L25 -20L28 21L21 26L16 20Z','#a56a2a');T('M18 18V-14L24 -17M0 -29L10 -25L19 -29',gold,1.9);
    oval(21,14,5,7,gold);T('M19 11L23 14L21 17M3 -15L10 -11V11','#703e2d',1.2)
   })
  });
  if(!k)at(0,-22,.97,0,cowl);
  if(k)T('M0 -30L-7 -12L2 -8L-6 2L5 7L-3 23',K,3)
 }
 C.vmaestro_trono=item(throne);
 function maestro(t,o){
  const green='#99be53',dark='#537334',light='#e7fa9d',rage=o.c||0,u=o.ulti||0;
  rest(t,o,.75);
  at(0,0,1,sin(t*2)*.048,()=>{
   P('M-19 6L-26 -21L-18 -16L-20 -29L-8 -23L0 -30L11 -22L24 -28L21 -19L27 -23L18 9Z','#642842');
   T('M-21 -18L-12 -6L-16 -23M9 -9L20 -22','#b64042',2.4);
   at(-15,-19,.72,-.43,visor);at(13,-19,.74,.36,cowl)
  });
  oval(0,1,24,18,dark);pair(s=>{
   const z=(o.doble||o.combo===3?o.golpe:hit(o,s))||0,a=s===side(o)?o.ab||0:0;
   at(19,-4,1,-.38*rage+.46*z+.25*u,()=>{
    bar(0,2,3,14+z*13+a*6+u*12,12,green);oval(2,7,8,9,green);T('M6 3L5 8L8 6','#d0e07b',1.1);
    P('M-7 -9Q8 -16 13 -4L10 3L4 7L-6 2Z','#63557c');
    P('M-6 -9Q7 -14 12 -5L7 -7L3 -5L-6 -3Z',steel,null);
    T('M-5 0L5 4L10 0',gold,1.65);dot(6,-3,1.55,gold);
    at(3,18+z*13+6*a+u*14,1.55+.18*z,.6*z,()=>{
     P('M-5 -9H5L6 -4L-5 -3Z','#6f4624');T('M-5 -8H5M-4 -4H5',gold,1);
     if(a>0&&!o.sinArma)at(0,3,1.24,-.58,o.trofeo==='martillo'?hammer:shield);
     knuckles(green,dark,light)
    })
   });
   at(10,0,1,sin(t*2+s)*.06,()=>{
    P('M-5 -11Q2 -21 12 -14L8 -13L13 -10L8 -8Q14 -4 9 10L7 6L6 14L-4 11Z','#b7b2b6');
    T('M3 -12Q10 -7 7 3M5 -14L10 -13M5 -6L6 9',W,1.55)
   })
  });
  Giro.cabeza('vmaestro',()=>{
  oval(0,0,15.7,16.3,green,K,1.56);
  P('M-14 -5Q-10 -16 2 -15L9 -11Q-8 -13 -14 1Z',light,null);
  P('M-14 3Q-7 9 0 6L12 0L15 -4L12 10L3 13L-11 11Z',dark,null);
  P('M-15 -6L-16 -17L-8 -12L0 -19L8 -12L16 -17L14 -6Q0 -11 -15 -6Z','#626780');
  T('M-14 -10L-8 -10L0 -16L8 -10L14 -12M-13 -7Q-2 -11 13 -7',ice,1.35);
  P('M-3 -12L0 -16L3 -12L0 -9Z',gold,K,.72);
  pair(()=>{T('M2 -1L5 -4L9 -5M5 -1L11 -3','#547130',.93);T('M3 2L11 -1',K,3.8);T('M4 2L9 .4','#f3ffb2',1.94);dot(6.6,1.2,1.2,'#208338',null);dot(6.45,.9,.57,W,null)});
  T('M-10 -5L-7 5M-12 0L-7 -2M-10 4L-6 2','#e6ce93',1);
  pair(()=>{for(let i=0;i<3;i++)dot(5+i*4,17-i*1.65,2.7,'#d6a959')});
  P('M-14 4L-9 7L-3 5H4L11 7L15 3L14 12L11 11L9 17L6 15L1 21L-3 17L-6 19L-10 14L-14 15Z','#bfbfc8');
  T('M-11 8L-9 11L-8 9L-6 14M8 8L9 12M-3 14L0 18L4 14',W,1.58);
  at(0,10,1,0,()=>{
   P('M-7 1Q0 -6 7 1L4 3H-4Z',K);P('M-5 0Q0 -3 5 0V1H-5Z','#fff2c7',null);
   T('M-2 -1V1M1 -1V1',K,.5);if(rage>.4)oval(0,2,3.8,.82,'#a32a41',null)
  },1+rage*.93);
  P('M-3 3L0 2L4 5L2 7H-3Z',dark,K,.62);
  pair(()=>P('M0 7Q6 4 11 10L7 9L8 11L1 8Z',W,'#625b65',.6))
  })
 }
 F.vmaestro=item(maestro);
 E.vmaestro={
  basico:effect((f,t,o)=>{
   const d=step(f,.08,.8),r=L(o);
   pair(s=>{if(s!==side(o)&&!o.doble&&o.combo!==3)return;
    const a=.25+1.82*d,b=Math.max(.23,a-.17-1.42*arc(f));
    alpha(arc(f),()=>{sweep(0,0,r,b,a,13,'#c7ce6966','#fff0ad');bits(r*.28*cos(a),r*.73,6,23,step(f,.28,.92),[gold,'#847557'])})
   })
  }),
  ab:effect((f,t,o)=>{
   if(f<.135)return;
   const k=step(f,.135,.92),h=o.trofeo==='martillo',x=side(o)*(20*(1-k)+21*arc(k));
   for(let j=3;j>=0;j--)alpha(j?.16*arc(k):1,()=>at(x,16+(L(o)-16)*k-j*8*arc(k),1.2+.65*arc(k),k*tau*2-j*.27,h?hammer:shield));
   bits(0,L(o),10,32,step(f,.72,1),['#a38b73',gold])
  }),
  c:effect((f,t,o)=>{
   const r=R(o);
   for(let i=0;i<7;i++)at(0,0,1,i*tau/7,()=>{
    const k=clamp((f-i%2*.08)/.91);
    at(0,r*step(k,0,.92),r/95*arc(k),0,()=>{
     P('M-34 -12L-16 -6L-12 -13L0 -4L11 -12L16 -6L34 -12L19 0L0 5L-19 0Z','#ffcb586b','#ffe398',1.35);
     P('M-11 -7L-13 6L-5 3L0 13L6 3L13 6L11 -7L0 -3Z','#ffbf48bf','#784221')
    })
   })
  }),
  ulti:effect((f,t,o)=>{
   const fall=step(f,.03,.32),b=step(f,.39,.61),y=Math.min(54,R(o)*.53);
   alpha(step(f,0,.22)*step(f,.82,.59),()=>at(0,y,1.65-.67*fall,0,()=>throne(t,{roto:b>.25})));
   bits(0,y,21,R(o)*.64,step(f,.33,.79),['#b97e46','#685774',gold]);
   for(let i=0;i<12;i++){
    const a=i*tau/12,d=step(f,.4+(i%3)*.035,.95),x=R(o)*cos(a)*d,v=y*(1-d)+R(o)*sin(a)*d;
    if(d>0)at(x,v,arc(d)*1.24,a+d*8,awards[i%4])
   }
  })
 };

 // ULTRÓN · La palma y el nacimiento del rayo comparten coordenadas.
 const metal='#67748b',chrome='#c5d0df',carbon='#262d40',ruby='#fb2c25';
 function mask(broken=false){
  P('M-14 -7L-9 -14L0 -16L9 -14L14 -7L13 5L8 13L4 16H-4L-9 12L-14 3Z',metal,K,1.56);
  P('M-13 -6L-8 -13L2 -15L10 -12L12 -7L5 -2L0 4L-7 -1Z',chrome,null);
  P('M-12 -7L-8 -12L-2 -14L-5 -9L-6 -3L-9 -7Z',W,null);
  P('M-6 -14L0 -16L5 -14L1 -5L0 -3Z',carbon,K,.83);
  dot(0,-12,1.35,steel,K,.65);T('M-2 -10L0 -8L2 -10',W,.62);
  pair(s=>{
   P('M10 6Q16 1 17 -16Q21 -1 11 10L8 11Z',metal);
   T('M17 -12L16 0L13 5',ice,1.22);
   P('M2 5L11 -3L10 4Z',K,K,.68);
   P('M3 4L9 -1L8 3Z',broken?carbon:'#ff481d',null);
   if(!broken)T('M5 3L8 1','#ffbc47',.8);
   P('M3 14L7 9L11 5L8 12Z',W,K,.6);
   T('M10 -6L13 -4L13 1',s<0?W:steel,1)
  });
  P('M-11 3L-7 6L-5 9H5L7 6L11 3L7 13L0 15L-7 13Z','#1b1929');
  if(!broken){
   P('M-9 6L-5 10H5L9 6L6 12H1L0 15L-1 12H-6Z',ruby,null);
   T('M-6 10L-3 11H5L7 9','#ffae72',1)
  }else T('M-10 -13L-4 -5L-7 -3L0 4L-3 10',K,1.4);
  T('M-4 14H-2M2 14H4',chrome,.95)
 }
 const palm=(s,z)=>[s*(19-7*z),13+12*z];
 function ultron(t,o){
  const u=o.ulti||0,c=o.c||0,a=o.ab||0;
  rest(t,o,.58);
  oval(0,0,20,19,carbon);
  P('M-10 8L0 11L10 8L8 16L0 20L-8 16Z',metal);
  T('M-7 14L0 17L7 14',ruby,1.9);
  pair(s=>{
   const z=hit(o,s),[x,y]=palm(1,z);
   at(16,-4,1,-.38*u,()=>{
    P('M-5 -6L6 -11L13 -1L11 6L1 3L-4 6Z',metal);
    P('M-4 -6L6 -10L11 -3L4 -6L-3 -1Z',chrome,null);T('M-2 -6L6 -9',W,1.16);
    T('M4 0L9 3',K,2.1);T('M4 0L8 2',ruby,1)
   });
   const h=x+8*u+4*c,v=y-9*u-6*a+4*c;
   bar(19,1,h,v,7,carbon);
   at(h,v,1,Math.atan2(19-h,v),()=>{
    P('M-5 -2L-4 -10L2 -14L6 -5L4 0Z',metal);P('M-4 -3L-3 -9L2 -12L-1 -2Z',chrome,null);T('M2 -9L4 -5L3 -1',W,.78);
    at(0,0,1+z*.24,0,()=>{
     oval(0,1,4.7,4.3,carbon);
     for(let j=-1;j<3;j++)at(-1.3+2*j,2.8,1,(.35-j*.34)*(.38+z+a+c),()=>{
      P('M-1 0L-1 3L0 5L1 3L1 0Z',chrome,K,.59);T('M-1 2H1',metal,.5)
     });
     P('M-3 -1L-7 1L-7 4L-4 3Z',steel);
     dot(0,1,2.95,metal);dot(0,1,2.1,ruby,null);dot(0,1,.91+z*.69,'#fff6b8',null)
    })
   })
  });
  cab('ultron',0,-1+u*1.6,1,0,mask)
 }
 F.ultron=item(ultron);
 function drone(t,o){
  const broken=o.roto||o.forma==='roto';
  if(!broken)g.translate(0,1.64*sin(t*5));
  pair(s=>{
   at(12,1,1,broken?s*1.6:.16*sin(t*5),()=>{
    if(!broken)at(5,-9,.85+.15*sin(t*20),pi,()=>{
     P('M-4 0Q-3 7 0 14L4 0Z','#f82533a3',null);P('M-2 0L0 8L2 0Z','#ffba7d',null)
    });
    P('M0 -10L9 -9L12 3L6 10L1 4Z',metal);T('M2 -8H8L10 1',W,1.5);
    oval(5,6,3.8,4,carbon);dot(5,6,2.2,broken?K:ruby,null);
    if(broken)T('M1 3L-3 7L-5 5M7 -6L4 -3L7 2',K,1)
   })
  });
  at(0,0,.79,broken?.44:0,()=>mask(broken));
  if(broken)T('M-8 8L-5 13L0 10L5 16M-14 -1L-22 -8L-26 -4',ruby,1.2)
 }
 C.ultron_dron=item(drone);C.ultron_dron_roto=item((t,o)=>drone(t,{...o,roto:true}));
 function ray(x,y,tx,ty,f,w){
  const k=step(f,.08,.28),end=step(f,.72,1);
  if(!k)return;
  const x1=x+(tx-x)*end,y1=y+(ty-y)*end,x2=x+(tx-x)*k,y2=y+(ty-y)*k;
  for(const [a,c] of [[2.3,'#ff111831'],[1.16,'#e82225'],[.64,'#ff7651'],[.27,'#fff6d5']])line(x1,y1,x2,y2,c,w*a*env(f,.17,.77));
  oval(x2,y2,w*1.12*env(f),w*.82*env(f),'#fff4cf','#ff4335',1.5)
 }
 function scrap(i){
  if(i%2){P('M-6 -5L2 -6L5 0L2 2L5 5L-4 3Z',metal);T('M-4 -4H1L3 -1',ice,1.1);dot(-2,0,1,K)}
  else{P('M-6 -1L-3 -5H3L6 1L3 5H-3Z',steel);dot(0,0,2.5,K,ice,.8)}
 }
 E.ultron={
  basico:effect((f,t,o)=>{
   const s=side(o),[x,y]=palm(s,o.golpe??env(f,.18,.72));
   ray(x,y,0,L(o),f,Math.min(11,R(o)*.15));
   bits(0,L(o),6,20,step(f,.25,.96),[ruby,'#ff8b47',chrome],.59)
  }),
  ab:effect((f,t,o)=>{
   if(o.revivir){
    // Para la reaparición se dibuja en coordenadas del dron, sin duplicar la ficha.
    const build=step(f,.17,.77);
    alpha(1-step(f,.31,.66),()=>at(0,0,.96,0,()=>drone(t,{})));
    for(let i=0;i<10;i++){
     const a=i*tau/10,k=step(f,.03+.024*i,.49+.028*i),r=18+(1-k)*Math.min(42,R(o));
     alpha(arc(k),()=>at(r*cos(a),r*sin(a),.84+k*.24,a+.6*k,()=>{
      scrap(i);T('M-3 -3L0 0L-3 3',ruby,1.3)
     }))
    }
    alpha(build,()=>at(0,0,.58+build*.42,0,()=>ultron(t,{})));
    const scan=-23+48*step(f,.23,.8);
    alpha(arc(f,.23,.8),()=>{line(-24,scan,24,scan,'#ee1c2a61',6);line(-23,scan,23,scan,'#ffc6b3',1.8)});
    return
   }
   const k=step(f,0,.51),x=side(o)*Math.min(R(o)*.85,59);
   for(let j=0;j<7;j++){
    const a=j*tau/7;
    at(x*k+cos(a)*(1-k)*22,sin(a)*(1-k)*26,1-k,a+f*6,()=>scrap(j))
   }
   if(k>.01)at(x*k,0,.89*k,-.23*(1-k),()=>drone(t,{}))
  }),
  c:effect((f,t,o)=>{
   for(let j=0;j<13;j++){
    const a=tau*j/13,k=step(f,j*.013,.45),launch=step(f,.44+j*.014,.87+j*.007);
    const x=cos(a+k*3)*(R(o)*(.64+.36*seed(j))*(1-k)+26*k)*(1-launch)+sin(j)*launch*11;
    const y=(sin(a+k*3)*R(o)*(1-k)+25*k)*(1-launch)+L(o)*launch;
    if(launch<.95)alpha(arc(k)*.6,()=>curve(0,12,x*.3,y*.8,x,y,'#ff584a',1.2));
    at(x,y,(.6+seed(j))*env(f,.2,.79),a+f*7,()=>scrap(j))
   }
   bits(0,L(o),14,34,step(f,.79,1),[metal,ruby,chrome])
  }),
  ulti:effect((f,t,o)=>{
   const r=R(o);
   for(let j=0;j<8;j++){
    const a=tau*j/8+.15*step(f,.1,.79),arrive=step(f,j%3*.037,.34),leave=step(f,.84,1),
          d=r*(.84+.86*(1-arrive)+.61*leave),x=cos(a)*d,y=sin(a)*d;
    alpha(arrive*(1-leave),()=>at(x,y,Math.min(.67,r/142),a+pi/2,()=>drone(t,{})));
    const k=clamp((f-.32)/.54);if(k>0&&k<1)ray(x*.93,y*.93,0,0,k,4.8)
   }
   bits(0,0,16,r*.55,step(f,.54,.99),[red,'#ffbe80',ice])
  })
 };

 // VIEJO LOGAN · Sombrero independiente para la pasada de SNIKT.
 function hat(){
  oval(0,0,20,10.6,'#623825',K,1.3,-.08);
  P('M-19 0Q-12 10 5 7L18 2Q14 10 -2 10Q-16 10 -19 0Z','#3b2420',null);
  T('M-18 2Q-22 -5 -5 -9Q8 -13 17 -6','#d6965f',1.25);
  P('M-13 0L-11 -9Q-9 -16 -2 -13L2 -12Q11 -17 12 -7L13 0Q2 8 -13 0Z','#995d35');
  P('M-12 -4Q-4 -1 0 -7L7 -10L10 -9L12 0Q1 8 -12 0Z','#73412a',null);
  P('M-7 -9Q-3 -13 0 -10L7 -11Q2 -6 -7 -9Z','#4a2920',null);
  T('M-10 -5Q-10 -14 -3 -12L2 -11L7 -13','#e0a268',1.23);
  P('M-13 -2Q1 4 13 -3V1Q0 8 -13 1Z','#352029',K,.71);
  P('M5 0L9 -1V2L5 3Z',gold,K,.62)
 }
 C.vviejologan_sombrero=item(hat);
 function logan(t,o){
  const u=o.ulti||0,c=o.c||0,a=o.ab||0,claws=o.forma==='garras'||o.garras||u>.2;
  rest(t,o);g.scale(1-.12*c,1-.23*c);
  at(0,0,1,.095*sin(t*3),()=>{
   P('M-17 4L-23 -19L-19 -22L-7 -20L-1 -13L4 -20L14 -24L20 -21L17 4Z','#693720');
   T('M-15 -19L-9 -10M13 -21L8 -9','#ac6440',1.26)
  });
  oval(0,1,16,17,'#e1ccac');
  pair(s=>{
   const z=hit(o,s)+u*.59,bend=9*a+10*c;
   P('M8 16L15 0L14 -13L22 -8L21 6L14 17Z','#7e4427');
   T('M15 -8L19 -6L13 10L10 11','#d18d52',1.65);
   at(17,-2,1,.33*z,()=>{
    bar(1,1,1-bend,14+z*13,9,'#744326');
    T('M-3 -2L-2 2L1 4L-3 6','#c58047',1.36);
    at(1-bend,14+z*13,1.02,.08+.45*c+.27*a,()=>{
     P('M-5 -7H5L6 -3H-5Z','#b57949');knuckles('#eca673','#af5b3b','#ffe3aa');
     if(claws&&(!o.sinArma||u>.05||o.sinSombrero))for(let j=-1;j<=1;j++)at(3*j,3,1,-j*.115,()=>{
      P('M-1.1 -1L1 -1L1 14L-.9 19Z',ice,K,.66);T('M0 1L0 14',W,.8)
     })
    })
   })
  });
  if(a>.3)at(0,15,.9,0,()=>{oval(0,0,9,4,null,K,2.1);T('M-7 0H7M0 0V4',steel,1)});
  cab('vviejologan',0,1+3*c,1,.095*side(o)*(o.golpe||0),()=>{
   P('M-14 -7Q0 -22 14 -6L12 9L6 15H-7L-13 8Z','#bf744c');
   P('M-12 4L-8 7L0 9L11 4L9 12L4 14H-7Z','#f0b37c',null);
   P('M-15 0L-11 3L-9 10L-6 7L-1 9L5 7L10 9L14 2L12 11L7 15L5 14L0 18L-4 15L-7 16L-13 10Z','#aaa5a2');
   T('M-12 6L-11 10L-8 12M-6 11L-3 15M2 14L4 12L6 13L10 9',W,1.7);
   eyes(6,4,'#7596ab',1);T('M-9 0L-5 8M-10 2L-7 7','#934531',.74);
   P('M-2 5L-3 8L1 9L3 7Z','#ba6b42',K,.55);T('M-5 11Q-2 9 5 11',K,1.35);
   if(u>.08||o.sinArma||o.sinSombrero){
    P('M-13 3L-16 -2L-14 -16L-8 -10Q0 -16 8 -10L14 -16L16 -2L13 3L10 -4L2 -1L-7 -4Z','#9a979a');
    T('M-12 -4L-12 -10L-9 -7M-6 -8Q-1 -11 4 -9M9 -7L12 -10L12 -5',W,1.26)
   }
   if(!o.sinArma&&!o.sinSombrero)alpha(1-step(u,.09,.38),()=>at(0,-8-u*16,1,.09+u*.36,hat))
  })
 }
 F.vviejologan=item(logan);
 function buggy(t,o){
  pair(()=>{
   for(const y of [-18,17])at(19,y,1,0,()=>{
    P('M-5 -9Q0 -11 5 -9V9Q0 11 -5 9Z','#212535');
    for(let i=0;i<5;i++)line(-4,i*3.2-7,4,i*3.2-6,'#515661',1.45)
   });
   P('M0 -26H16L20 -12L14 -7L14 8L21 11L18 26L0 31Z','#ba1e35');
   P('M1 -20L15 -21L19 -13L10 -10L12 12L19 13L16 25L0 29Z','#ff4146',null);
   T('M12 -21L17 -14M16 13L15 21','#ffab88',1.3)
  });
  P('M-12 -16H12V10H-12Z','#1b273d');
  pair(()=>{P('M2 -9H9V5H2Z','#2267bd');T('M4 -7H8V3','#76d6ff',1.15)});
  if(!o.vacio)at(-6,-3,.29,0,hat);
  for(let i=0;i<3;i++)bar(-9,-25+i*3,9,-25+i*3,1.56,steel);
  P('M-13 4H13L16 12H-16Z','#3478ac');P('M-10 5H-3L-8 10H-14Z','#b3f2ff',null);
  T('M-15 27L0 12L15 27M0 12V28M-10 21Q0 17 10 21M-13 25Q0 20 13 25',K,.9);
  pair(()=>dot(13,25,3.8,'#fff5b6',steel,1.5));
  bar(-12,30,12,30,2,chrome)
 }
 C.vviejologan_spidermovil=item(buggy);
 E.vviejologan={
  basico:effect((f,t,o)=>{
   const s=side(o),d=step(f,.07,.82);
   if(o.forma==='garras'||o.garras){
    for(let j=0;j<3;j++)at(s*(j-1)*7,0,1,0,()=>sweep(0,0,L(o)-3,s===1?.4:pi-.4,(s===1?.4:pi-.4)+s*2.15*d,6*arc(f),'#7fb0db99',W))
   }else{
    const x=s*8,y=L(o)*.79;
    at(x,y-15*(1-d),arc(f),-.2*s,()=>{
     P('M-16 -17Q0 -1 15 -18L9 -1L2 6L-7 2Z','#e7c7a263','#efd4b3',1)
    });bits(x,y,7,23,d,['#c4915a','#ffe8d1'],.72)
   }
  }),
  ab:effect((f,t,o)=>{
   const d=step(f,.07,.89),y=L(o)*d;
   pair(()=>{line(19,0,19,y,'#090c2066',8);
    for(let j=0;j<16;j++)if(j/16<d)line(16,L(o)*j/16,22,L(o)*j/16+1,'#11101c91',1.5)
   });
   clouds(0,y-18,32,arc(f)*.84,8,'#b484608a','#84533c8c','#ffc492ad');
   at(0,y,env(f,.16,.85),.054*sin(t*14),()=>buggy(t,o))
  }),
  c:effect((f,t,o)=>{
   pair(s=>{
    for(let i=0;i<3;i++){
     const d=clamp((f-i*.09-(s<0?.06:0))/.69);
     at(16+i*2,-9+i*2.7,.97,.27,()=>{
      const k=step(d,.15,.86);
      alpha(env(d,.12,.87),()=>{
       curve(-2,-4+12*k,0,2+6*k,-1,8,'#712029',2.4);
       curve(-2,-4,0,-4+5*k,-1,-4+12*k,'#86f596',1.45);
       dot(-1,-4+12*k,1.9*arc(d),'#efffb7',null)
      })
     })
    }
    alpha(arc(f)*.84,()=>at(16,-12+28*step(f,.12,.85),1,0,()=>{
     P('M-3 -1L4 -2L8 -6Q9 1 4 2L-2 2Z','#80ec9d91',null);
     T('M-3 -1L4 -2L8 -6','#e4ffb1',1.16)
    }))
   })
  }),
  ulti:effect((f,t,o)=>{
   const r=R(o),d=step(f,.26,.7);
   alpha(env(f,.18,.77)*.71,()=>{
    const w=o.ancho??r*2,h=o.alto??r*2;
    g.fillStyle='#060414';g.fillRect(-w/2,-h/2,w,h)
   });
   alpha(1-step(f,.29,.63),()=>at(49*step(f,0,.49),-10-47*step(f,0,.51),.94,5*f,hat));
   for(let j=-1;j<=1;j++)at(j*7,0,1,-.36,()=>{
    const k=step(f,.63,.94);
    if(d>0)alpha(env(f,.37,.64),()=>{
     const lo=-r+2*r*k,hi=-r+2*r*d;
     curve(0,lo,9,0,0,hi,'#66b8ff88',7);curve(0,lo,9,0,0,hi,W,2.6)
    })
   })
  })
 };

 // CARNAGE · Tendones y cuchillas crecen desde el mismo antebrazo.
 const blood='#b51327',scarlet='#ed2b32',tar='#4b0d1e';
 function vein(t,x,y,k=1){
  at(x,y,k,.13*sin(t*4+x),()=>{
   P('M-3 -8Q3 -6 0 -2L5 -5L1 -1L0 3L4 8L-2 4L-4 5L-1 1L-5 -3L-2 -2Z',K,null);
   T('M-1 -5Q2 -7 4 -8M-2 2L-5 1',K,.71)
  })
 }
 function axe(){
  P('M-3 -4Q-4 9 -12 7Q-12 16 0 19Q12 16 12 7Q4 10 3 -4Z',blood);
  P('M-11 9Q-6 14 0 13Q7 14 11 8Q10 16 0 18Q-9 16 -11 9Z',scarlet,null);
  T('M-11 10Q-8 16 0 18Q8 16 11 10','#ff9991',.93);
  T('M1 -3L-2 4L2 8L-3 10L-7 14M2 8L6 10L7 13',K,1.52)
 }
 function tendons(t){
  for(let i=0;i<3;i++)at(12,-5+i*4,.85+.16*sin(t*4+i),.29+.6*i+.25*sin(t*4+i),()=>{
   P('M0 5C16 -8 -9 -12 12 -23Q14 -27 13 -30Q18 -25 12 -22C-6 -11 19 -8 3 6Z',blood,K,.8);
   T('M11 -21C-3 -10 14 -9 5 1','#ff5159',.65)
  })
 }
 function carnage(t,o){
  const u=o.ulti||0,c=o.c||0,a=o.ab||0;
  rest(t,o,.8);g.scale(1+.25*u,1-.56*u);
  oval(0,0,18,17,blood);
  pair(s=>{
   tendons(t+s);const z=hit(o,s);
   at(16,-4,1,-.25-.45*c+.47*z,()=>{
    oval(0,0,7,9,scarlet);
    bar(0,1,1,16+z*13+a*6,9,blood);vein(t+s,0,0);vein(-t,1,11,.73);
    at(1,17+z*13+a*6,1,.13+z*.76,()=>{
     oval(0,0,5.6,6,blood);
     if(!o.sinArma&&z>.01)at(0,0,step(z,0,.62),0,axe);
     for(let j=-1;j<=1;j++)P(`M${j*2.9-1.4} 2L${j*3.5} ${11-8*z}L${j*2.9+1.4} 2Z`,tar,K,.8);
     at(0,0,1.15,0,()=>knuckles(blood,tar,'#ff5b5b'))
    })
   })
  });
  Giro.cabeza('vcarnage',()=>{
  P('M-15 -4Q-15 -16 -2 -17Q12 -18 15 -7L13 5L9 13L1 18L-8 14L-14 6Z',blood,K,1.5);
  P('M-13 -6Q-8 -20 6 -14L13 -8L2 -10L-8 -5Z',scarlet,null);
  pair(s=>{
   vein(t+s*2,7,-10,.76);
   P('M1 6L1 -2L5 -10L7 -7L14 -11L13 -6L16 -7L13 3L8 9Z',K);
   P('M2 4L5 -4L7 -3L13 -8Q13 3 7 6L6 4L4 6Z',W,null);
   P('M4 5L9 1L13 -6L10 3L7 6Z','#bdc6d8',null)
  });
  P('M-12 4L-6 8L1 7L6 8L13 3L8 13L1 16L-6 13Z',K);
  for(let j=-4;j<=4;j++)at(2.24*j,8.4-.2*j*j,1,-j*.09,()=>{
   P('M-1 0L0 3L1 0M-1 5L0 3L1 5','#ffe6cc',null)
  });
  T('M-1 -16L1 -11L-2 -8L0 -3L-1 3M0 -7L3 -10',K,1.38)
  })
 }
 F.vcarnage=item(carnage);
 function pool(t,o){
  const r=R(o);
  at(0,0,r/50,0,()=>{
   P('M-42 -8C-59 -25 -21 -16 -29 -36Q-25 -45 -12 -38Q2 -31 17 -44Q31 -48 32 -30Q28 -18 45 -14C57 0 36 6 46 21Q43 30 23 30Q16 46 -1 40C-21 49 -20 28 -38 31Q-52 27 -41 10Z','#480d20ae','#8e1627',1.1);
   for(let j=0;j<9;j++)at(0,0,.92+.09*sin(t*5+j),j*tau/9,()=>{
    P('M-3 0Q-16 20 -8 26Q3 32 -1 42Q8 31 -4 23Q-6 16 4 5Z','#b3192f99',null);
    T('M-6 24Q4 28 1 36','#fb4051ab',.96)
   })
  })
 }
 C.vcarnage_charco=item(pool);
 function spike(x,y,k,a){
  if(k<=0)return;
  at(x,y,k,a,()=>{
   P('M-6 4Q5 -8 -3 -28Q12 -18 6 4Z',blood,K,1.19);
   P('M-1 -25Q9 -12 3 1L0 2Z','#ff5253',null);T('M1 -20L4 -11L4 -6','#ffccba',1.08);
   P('M-8 4L-5 -2L0 1L5 -3L9 4Z',tar,K,.7)
  })
 }
 E.vcarnage={
  basico:effect((f,t,o)=>{
   const a=step(f,.035,.61)*1.89;
   at(0,0,side(o),0,()=>{
    const start=.17+1.64*step(f,.54,.99);
    sweep(0,0,L(o),start,.18+a,16*arc(f),'#7a0b23a8',scarlet);
    for(let i=0;i<5;i++){const q=start+(.18+a-start)*i/5;dot(cos(q)*L(o),sin(q)*L(o),arc(f)*2.1,blood,null)}
   },1)
  }),
  ab:effect((f,t,o)=>{
   for(let j=0;j<9;j++){
    const u=clamp((f-j*.065)/.46),x=sin(j*4)*R(o)*.23,y=15+(L(o)-25)*j/8;
    spike(x,y,env(u,.34,.54)*(1.08+.22*sin(j)),pi+sin(j*4)*.36)
   }
  }),
  c:effect((f,t,o)=>{
   const y=L(o)*step(f,.03,.43),r=Math.min(R(o),24);
   for(let j=-1;j<=1;j++)alpha(1-step(f,.4,.58),()=>curve(0,16,j*27*sin(t*5+j),y*.56,0,y,blood,3.8));
   const k=step(f,.32,.72);
   at(o.objetivoX??0,L(o),r/16*k,.18*sin(14*t),()=>{
    oval(0,0,16,16,'#e91a30a6','#ec4354',.9);
    pair(()=>{vein(t,10,-3,.72);P('M1 4L9 -2L6 6Z',W);T('M9 10Q19 4 19 22',blood,2.1)})
   })
  }),
  ulti:effect((f,t,o)=>{
   const r=R(o),k=env(f,.29,.8);pool(t,{...o,r:r*k});
   for(let j=0;j<32;j++){
    const a=2.4*j,d=r*(.19+.57*seed(9+j)),u=clamp((f-.09-.29*seed(j))/.56);
    spike(cos(a)*d,sin(a)*d,arc(u)*r/93,a+pi*.43)
   }
  })
 };

 // KRATOS · Cada cadena se articula a partir de la muñeca, también durante el tirón.
 function chaosBlade(){
  P('M-3 -8H3V5H-3Z','#592e27');T('M-2 -5H2M-2 -2H2',gold,.8);
  P('M-4 0L-8 -3L-6 4L-9 7L-4 7Q-5 15 7 24Q4 17 10 5L5 6L6 2Z','#a54428',K,1.08);
  P('M-5 6L1 3L6 5L3 10L6 9L4 18L0 12L-3 13Z','#631e23','#ff8233',.78);
  P('M9 6Q4 19 7 24L3 17L4 13Z','#ffba49',null);
  T('M-6 4L-1 6L1 10L3 9L3 16M5 18L7 9','#fff49a',.91);
  P('M-7 0L-4 1L0 -1L4 1L7 -1L5 4L2 4L0 7L-3 4L-6 5Z','#e7a54a',K,.71);
  T('M-3 2L0 3L3 2',K,1)
 }
 function hook(){
  P('M-5 0L0 -5L5 0L3 6L-3 6Z','#9252bc');dot(0,1,1.8,'#e1c4ff');
  for(let i=-1;i<=1;i++)at(4*i,4,1,-.28*i,()=>{
   P('M-2 0L2 -1Q6 9 -3 15Q1 8 -2 0Z','#5d3d8d');T('M1 1L2 7L-1 12','#efb3ff',1.22)
  })
 }
 function medusa(t){
  for(let j=0;j<7;j++)at(0,0,.98,1.32+j*.58+.16*sin(t*4+j),()=>{
   T('M0 5Q-4 10 2 11Q6 12 3 16',K,3.8);T('M0 5Q-4 10 2 11Q6 12 3 16','#469557',2);
   oval(2,16,2.1,2.6,'#a4d75f',K,.65);dot(2,17,.62,red,null)
  });
  P('M-8 -4L0 -8L8 -4L6 6L0 10L-6 6Z','#8baa72');pair(()=>{T('M1 2L6 0',K,3.5);T('M2 2L5 1','#f5ff7c',1.8)});
  oval(0,6,2.2,1.45,K)
 }
 C.vkratosgr_espada=item(chaosBlade);C.vkratosgr_garra=item(hook);C.vkratosgr_medusa=item(medusa);
 function chainWeapon(len,a,hades){
  const n=Math.max(1,Math.min(48,Math.ceil(len/4.2))),nail=hades?'#be75ff':'#ff611e';
  at(0,0,1,a,()=>{
   if(len>1){
    line(0,0,0,len,nail+'42',6.9);
    for(let i=0;i<n;i++){
     const d=len/n;oval(0,(i+.5)*d,i%2?1.67:.87,d*.72,K,nail,1.34);
     line(-.58,i*d,0,i*d+1.6,'#fff0a8',.8)
    }
   }
   at(0,len,1,0,hades?hook:chaosBlade)
  })
 }
 // Una sola trayectoria para punta, eslabones y estela. Cálculo en el lado positivo.
 function slashAngle(z){return .37+1.41*step(z,.31,1)}
 function wield(o,z,a){
  const turn=.13+.37*z+.22*a,hades=a>.015,k=hades?a:z;
  if(k<=.01){chainWeapon(0,-.43,false);return}
  const angle=slashAngle(z),len=Math.max(42,o.largo??62);
  const x=17+cos(turn)-sin(turn)*(15+6*z),y=-2+sin(turn)+cos(turn)*(15+6*z);
  const vx=(hades?7:len*cos(angle))-x,vy=(hades?len:len*sin(angle))-y;
  const offset=hades?0:7,rad=Math.sqrt(Math.max(0,vx*vx+vy*vy-offset*offset));
  const deploy=hades?k:step(k,0,.62),dir=Math.atan2(-vx,vy)+Math.atan2(offset,rad)-turn;
  chainWeapon(Math.max(0,rad-(hades?19:24))*deploy,-.43+(dir+.43)*deploy,hades)
 }
 function spartan(t,o){
  const ash='#e5ded4',u=o.ulti||0,c=o.c||0,a=o.ab||0;
  rest(t,o);oval(0,0,17,18,'#ada79f');
  for(let j=-3;j<=3;j++)at(0,0,1,j*.23,()=>{
   P('M-2 -10L-3 -21L2 -21L2 -10Z',j%2?'#822632':'#b33830',K,.7);
   T('M-1 -20L0 -15','#da7350',.85)
  });
  T('M-12 -14Q0 -18 13 -14','#432730',4);T('M-12 -15Q0 -19 13 -15',gold,1.13);
  pair(s=>{
   const z=hit(o,s),h=s===side(o)?c:0,r=h*7;
   at(17,-2,1,.13+.37*z+.22*a,()=>{
    bar(1,0,1,16+z*6+r,8,ash);oval(1,0,6,7,ash);
    if(s<0){P('M-6 -4L0 -9L8 -4L6 4L0 7L-4 5Z','#9f502c');T('M-3 -4L1 -6L6 -3L5 2L1 5',gold,1.23);T('M-1 -2L3 -2L2 2',K,.95)}
    else P('M-3 -4L4 -6L1 1L4 6L-1 7L-3 2Z','#be152b',null);
    if(u)alpha(u,()=>T('M3 -4L0 4L3 5L-1 12','#ff7424',1.8));
    at(1,15+z*6+r,1,0,()=>{
     P('M-4 -9H6L5 -2H-4Z','#673b2a');for(let i=0;i<3;i++)line(-4,-8+i*2,5,-7+i*2,'#ffb95a',1.1);
     if(!o.sinArma){
      if(h>.1)at(0,10,.87,0,()=>medusa(t));
      else if(c<.1)wield(o,z,a)
     }
     knuckles(ash,'#99857c',W)
    })
   })
  });
  Giro.cabeza('vkratosgr',()=>{
  P('M-15 -1Q-15 -15 0 -15Q15 -15 15 -1L13 8L7 15H-7L-13 8Z',ash,K,1.4);
  P('M-14 -1Q-13 -13 1 -14Q-9 -11 -10 -4Z',W,null);
  P('M-13 5L-8 9L-4 13L4 12L13 4L9 12L6 14H-6Z','#a89997',null);
  P('M1 -14L9 -11L5 -3L10 2L8 9L4 12L5 4L0 -1Z','#bb1f30',null);
  T('M-8 -5L-5 6M-9 -3L-5 -4','#915c55',.81);eyes(6,4,'#c67530',1);
  P('M0 4L-2 8L2 8Z','#926965',null);T('M-4 11Q0 9 4 11',K,1.15);
  if(u)alpha(u,()=>{T('M-12 1L-8 -4L-4 -6L-7 -11M8 -8L10 -5L9 -3L13 3','#ef4411',2.24);
   T('M-12 1L-8 -4L-4 -6L-7 -11M8 -8L10 -5L9 -3L13 3','#ffda57',.92)})
  })
 }
 F.vkratosgr=item(spartan);
 E.vkratosgr={
  basico:effect((f,t,o)=>{
   const z=o.golpe??env(f,.47,.59),end=slashAngle(z),s=side(o);
   if(z<.32)return;
   at(0,0,s,0,()=>{
    const k=step(z,.31,.71)*arc(f),start=.37+.87*step(f,.52,.9);
    if(start>=end)return;
    sweep(0,0,L(o),start,end,18*k,'#ed331b8f','#ffca54');
    sweep(0,0,L(o)*.88,start+.03,end,8*k,'#ffb3298f','#fffdda')
   },1)
  }),
  ab:effect((f,t,o)=>{
   const k=o.ab??step(f,.12,.43)*step(f,.96,.58);
   pair(()=>{const x=13-6*k,y=24+(L(o)-24)*k;
    alpha(k*.72,()=>curve(13,13,11,y*.58,x,y,'#b84afe66',9));
    if(f>.4)at(x,y,arc(f,.4,.91),0,()=>P('M-8 -9L0 -2L8 -9L4 4L0 8L-5 5Z','#d4adff99',null))
   })
  }),
  c:effect((f,t,o)=>{
   const l=L(o),k=step(f,.07,.49),w=R(o);
   const origin=side(o)*14,base=29;
   at(origin,base,w/60*k,0,()=>{
    g.transform(1,0,-origin*60/(106*w),1,0,0);
    P('M0 0L60 100Q0 116 -60 100Z','#a9fb5a38','#caff7288',.9);
    pair(()=>P('M1 0L9 100L2 106Z','#f1ffad99',null))
   },Math.max(.01,l-base)/106*k);
   const v=step(f,.3,.76);
   for(let j=0;j<14;j++){
    const a=seed(j)*tau;at(cos(a)*16,l+sin(a)*14,step(v,j*.04,j*.04+.36),a,()=>P('M-4 -6L6 -4L8 2L2 7L-6 4Z','#929991bf','#e3eedb',.75))
   }
  }),
  ulti:effect((f,t,o)=>{
   const r=R(o);
   for(let i=0;i<10;i++)at(0,0,r/100*step(f,.16+i%3*.045,.6),i*2.4,()=>{
    const d='M0 8L-7 28L2 48L-6 66L-2 74L-12 98M2 48L12 56L18 76M-7 28L-20 38';
    T(d,'#230f20bd',9);T(d,'#e4420b',5.5);T(d,'#ffdc4a',2);
    P('M-8 31L-20 45L-16 60L-4 48Z','#56312a','#ff7941',.84)
   });bits(0,8,14,r*.89,step(f,.17,.91),['#693124','#ff8c35','#b23819'])
  })
 };

 // ULTRA INSTINTO · El rastro conserva el contorno del pelo, sin dibujar puños adicionales.
 const crest='M-14 3L-23 -2L-15 -4L-26 -11Q-19 -14 -12 -12L-17 -23L-7 -16Q-11 -24 -4 -30L0 -19L11 -29L9 -16Q18 -21 19 -24L17 -10L24 -12L16 -4L20 0L12 3L0 -6Z';
 function ghost(){
  P(crest,'#98dcff28','#cde9ff',.91);
  P('M-16 -5Q-24 -3 -20 11L-13 9L-8 16L0 19L10 15L14 10L21 11Q26 -1 16 -5L10 3L0 -1L-14 3Z','#88aaff29','#d6faff',.87)
 }
 C.vgokuui_silueta=item(ghost);
 function heat(t,k){
  for(let i=0;i<13;i++){
   const a=tau*i/13,d=sin(t*5+i*2.7),v=(.88+.22*d)*k;
   alpha(.58+.23*d,()=>at(cos(a)*20,sin(a)*18,v,.28*d,()=>{
    P('M-4 8Q-12 0 -7 -12Q-2 -18 -6 -27Q4 -21 1 -11L6 -16Q12 1 4 9Z','#2584f84d',null);
    P('M-3 5Q-7 -3 -4 -10L-2 -5Q2 -13 -1 -20Q8 -13 3 2Z','#80e6ff80',null);
    P('M-1 6Q-5 -3 2 -12Q-1 -5 3 1Z','#f3ffffbb',null)
   }))
  }
 }
 function instinct(t,o){
  const c=o.c||0,a=o.ab||0,u=o.ulti||0,charge=o.carga||0;
  if(c)alpha(c*.64,()=>at(-18*c,-16*c,1,.13,ghost));
  rest(t,o);heat(t,.91+.38*charge+.35*u);
  oval(0,0,16,19,'#ea6a26');
  P('M-14 -10L-10 -17L1 -15L11 -18L14 -9L3 -5Z','#1b3686');
  oval(0,6,16,13,'#ea995e');
  pair(s=>{
   const z=Math.max(hit(o,s),s===side(o)?u:0),b=Math.max(a,charge);
   P('M0 5L11 1L16 11L10 17L1 18Z','#e5975c');
   T('M2 14L9 15L12 12','#8d452f',1.24);
   oval(17,2,7.3,8.7,'#e18a59');T('M12 0Q15 -7 21 -3','#fff1c2',2);
   P('M16 3L20 6L23 1L21 9L17 11Z','#a25738',null);
   const x=18-13*b-8*z,y=13+17*z+9*b;
   bar(19,5,x,y,8.5,'#ffc586');
   at(x,y,1+.12*z,.43*b,()=>{
    P('M-4 -9L5 -8L6 -2L-5 0Z','#193792');T('M-4 -7L4 -6','#7795e6',1.18);
    knuckles('#f4ac6a','#ae5835','#ffefc2')
   })
  });
  Giro.cabeza('vgokuui',()=>{
  P('M-14 -7L14 -7L13 6L7 12L0 15L-7 12L-14 5Z','#ffd39c');
  P('M-12 -6L11 -6L8 3L1 0L-7 2L-10 8L-13 6Z','#b16946',null);
  pair(()=>{P('M1 6L11 1L9 7L4 8Z',W,K,.81);oval(5.5,5.63,1.3,1.64,steel,K,.57);dot(5.54,5.65,.63,K,null);
   T('M1 5L9 0',K,2.4);T('M1 5L9 0',ice,1.15);T('M6 9L9 8','#9f412c',.66)});
  T('M-2 11L2 11M0 8L-1 9',K,.8);
  at(0,0,1,.027*sin(t*4),()=>{
   P(crest,ice,K,1.25);
   P('M-24 -10L-12 -8L-16 -12L-5 -7L-10 -15L-4 -11L-5 -24L0 -12L8 -24L4 -9L17 -20L11 -6L18 -9L9 -1L0 -7L-12 1Z','#9398b6',null);
   T('M-18 -9L-11 -8M-5 -25L-5 -19M1 -17L8 -25M10 -12L16 -18',W,1.34);
   P('M-13 5Q-20 -6 -8 -9Q-3 -14 5 -11Q16 -9 14 6Q8 -3 2 -3L5 2L-2 -1L-1 5L-9 0L-8 4L-13 0Z','#f0f3ff',K,.95);
   P('M-15 -3L-11 -6L-12 -1L-6 2L-8 -4L-2 3L-3 -4L0 -7L5 -6L11 0Q5 -10 -3 -9Q-10 -10 -15 -3Z','#abb3ca',null);
   T('M-11 -5L-8 -7M-3 -6Q0 -11 8 -6',W,1.16)
  });
  });   // fin de la cabeza
  if(charge)at(0,23,charge,0,()=>{dot(0,0,7,'#42a6ff','#b4edff');dot(-1,-1,4.7,W,null)})
 }
 F.vgokuui=item(instinct);
 function after(f,t,o){
  for(let j=0;j<4;j++){
   const k=clamp((f-.11*j)/.63);
   alpha(arc(k)*.69,()=>at((o.dx??-24)*k,(o.dy??-L(o)*.52)*k,1-.16*k,0,ghost))
  }
 }
 E.vgokuui={
  pasiva:effect(after),
  basico:effect((f,t,o)=>{
   const y=L(o)*step(f,.02,.36);
   at(side(o)*9,y,arc(f),0,()=>{
    pair(()=>{P('M1 0L24 -29L9 -1L14 -6L7 9L0 15Z','#68c9ff80',null);T('M2 5Q13 -6 15 -14',W,1.9)})
   })
  }),
  ab:effect((f,t,o)=>{
   const k=step(f,.21,.42),w=Math.min(34,R(o)),y=22+Math.max(0,L(o)-22)*k;
   const amp=env(f,.37,.79);
   at(0,22,w/20*amp,0,()=>{
    if(k>0)at(0,0,1,0,()=>{
     P('M-9 0Q-25 16 -12 54L-18 96Q0 106 18 96L14 41L20 10L8 0Z','#258bff8c',null);
     P('M-8 0L-13 96L0 100L12 96L7 0Z','#78eaff',null);
     P('M-5 0L-9 96L0 100L7 95L5 0Z',W,null)
    },(y-22)/100);
   },1);
   at(0,23,Math.min(.86,w/20)*amp,0,()=>{
    dot(0,0,16,'#55ccff','#c6faff',1.8);dot(-1,1,11,W,null)
   });
   for(let j=0;j<3;j++){
    const p=(j/3+t*2)%1,h=22+(y-22)*p;
    if(k>.12)at(0,h,arc(p)*w/20*amp,0,()=>T('M-16 -8Q-14 9 2 7Q17 5 15 -5','#bdfaff',2.4))
   }
  }),
  c:effect((f,t,o)=>{
   const d=step(f,.15,.65);
   for(let i=0;i<5;i++)alpha(arc(clamp((f-i*.11)/.45))*.72,()=>at(14*sin(pi*i/4),L(o)*i/4,.96,0,ghost));
   at(0,d*L(o),arc(f),0,()=>heat(t,1.18))
  }),
  ulti:effect((f,t,o)=>{
   const l=L(o),r=R(o);
   if(f<.34)alpha(.82*arc(f,.11,.34),()=>{g.fillStyle=W;g.fillRect(-(o.ancho??r*4)/2,-(o.alto??r*4)/2,o.ancho??r*4,o.alto??r*4)});
   at(0,l,arc(f,.28,.54),0,()=>{oval(0,0,3,7,W,'#bcf6ff');T('M-16 0H16',W,.8)});
   const k=step(f,.54,.91);
   if(k>0)for(let j=0;j<7;j++)at(0,l,1,j*tau/7+.24*(1-k),()=>{
    const p=step(f,.54+.026*seed(2+j),.89+.05*seed(j)),d=r*p;
    alpha(env(f,.59,.78),()=>at(0,d*(.94+.06*seed(j)),d/68,.18*(seed(j+1)-.5),()=>{
     P('M-29 -6Q-1 6 29 -6C21 -6 15 -7 10 -16Q12 -11 8 -8Q-4 -10 -9 -28Q-7 -16 -12 -12Q-15 -9 -29 -6Z','#97d8fa87',null);
     T('M-30 -6Q-8 5 26 -5','#f5ffff',2.34);
     T('M-19 -9Q-5 -4 5 -6','#c3f1ff',1.3)
    }))
   })
  })
 };
})();
