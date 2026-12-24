/* ASEDIO / Fichas de las fusiones (Gogeta y el traje de Jake). Mismo sistema y mismas ayudas que fichas-tanda6.js:
   Fichas.id(ctx, segundos, opciones). Centro (0,0), frente +Y. */
;(() => {
 'use strict';
 const F=typeof Fichas==='undefined'?(globalThis.Fichas={}):Fichas;
 const K='#110e1b',W='#fcfcff',steel='#94a4bd',ice='#dceaff',gold='#ffd263',red='#f23936',
       sin=Math.sin,cos=Math.cos,pi=Math.PI,cache=new Map(),tau=pi*2;
 let g;
 const clamp=x=>Math.min(1,Math.max(0,+x||0));
 const cab=(id,x,y,k,a,fn,ky)=>at(x,y,k,a,()=>Giro.cabeza(id,fn),ky);
 function at(x,y,k,a,fn,ky=k){
  if(Giro.on)return Giro.pieza(g,x,y,k,a,fn,ky);
  g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(k,ky);fn();g.restore()
 }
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
 // Poses locales. En la marcha las dos manos se mueven en oposición.
 function ficha(draw,ladoBase=1){return (ctx,t=0,o={})=>{
  const prev=g;g=ctx;g.save();
  try{
   g.lineCap=g.lineJoin='round';
   const paso=o.mueve&&!o.retrato?sin(8*t):0,l=o.lado===-1?-1:o.lado===1?1:ladoBase;
   const p={t,l,paso,h:clamp(o.golpe)*(o.largo||1),a:clamp(o.ab),c:clamp(o.c),u:clamp(o.ulti),q:clamp(o.carga),
    ref:o.forma==='alternativa',libre:o.sinArma,forma:o.forma};
   g.translate(.66*paso,o.retrato?0:.46*sin(3*t)+.85*paso*paso);
   g.rotate(.056*paso-.087*l*p.h);
   g.translate(0,-2*p.q);
   g.scale(1+.045*p.q,1-.055*p.q);
   draw(p);
  }finally{g.restore();g=prev}
 }}
 // Cada brazo va desde el hombro al puño. El equipo se dibuja en la matriz de la mano.
 function brazo(x,y,w,dx,dy,pal,hombro,antebrazo,mano){
  const [m,b,h]=pal,A=Math.atan2(-dx,dy),l=Math.hypot(dx,dy);
  at(x,y,1,A,()=>{
   bar(0,0,0,l,w*1.4,b);
   line(-w*.1,0,-w*.1,l,w*1.14,m);
   line(-w*.44,2,-w*.44,l*.76,w*.19,h);
   at(0,0,w/7,0,hombro);
   at(0,l,w/7,0,antebrazo)
  });
  at(x+dx,y+dy,w/7,0,mano)
 }
 const golpe=(p,s)=>p.l===s?p.h:0;
 const brillo=(d,c=W)=>P(d,c,null);
 const sombra=(d)=>brillo(d,'#130d2557');
 function perno(x,y,r=1.1){dot(x,y,r,'#4e5565',K,.54);dot(x-.23,y-.27,r*.56,ice,null)}

 // La palma gira con el antebrazo. Dedos abiertos para las poses de agarre.
 function palma(c,tono,luz,claws=false){
  knuckles(c,tono,luz);if(claws)for(let i=-1;i<2;i++)P(`M${i*2.7-1.1} 4L${i*2.9} 9.4L${i*2.7+1.1} 4Z`,luz,K,.7)
 }
 const piel=['#ffcb94','#bc7353','#fff0cb'],nieve=[W,'#aea8bd','#ffffff'];
 function puno(pal,abierta){if(abierta)palma(...pal);else knuckles(...pal)}

 const vacio=()=>{};
 function iris(x,y,w,h,c){
  oval(x,y,w,h,c,K,.56);oval(x+.05,y+.27,w*.52,h*.72,K,null);
  dot(x-.26*w,y-.35*h,.31*w,W,null)
 }
 function acero(x,y,r){dot(x,y,r,'#615760');dot(x-.15*r,y-.25*r,.7*r,steel,null);dot(x-.35*r,y-.44*r,.23*r,W,null)}


 const dedo=pal=>knuckles(...pal);
 function joya(x,y,k,c){
  at(x,y,k,0,()=>{
   P('M0 -5L3.6 0L0 5L-3.6 0Z',c,K,.84);
   brillo('M0 -4L-2.7 0H0Z');sombra('M0 4L3 0H0Z')
  })
 }
 function cara(color,bajo){
  P('M-14 -6Q0 -20 14 -6L13 5Q12 11 2 16H-2Q-13 11 -13 5Z',color);
  brillo('M9 -6L13 -3L12 6L10 10L2 15L6 10L9 8Z',bajo)
 }
 function mirada(c,ceja=K){
  pair(()=>{
   P('M1.8 4L10 1Q10 7 4 7Z',W,K,.7);iris(5.47,4.59,1.76,2.08,c);
   T('M1.4 2Q5 -.5 10 -1',ceja,1.52)
  })
 }
 function raya(x,y,l,c,w=1){line(x-l/2,y,x+l/2,y,c,w)}
 function capa(p,ancho,largo,c,osc,luz){
  at(0,-2,ancho/26,.095*sin(p.t*3)+.09*p.paso,()=>{
   P('M-16 8Q-21 -10 -27 -28L-17 -25Q-5 -33 6 -29Q16 -25 26 -31L20 -6L16 10Z',c);
   brillo('M-19 -25L-12 -4L-13 -26L-8 -28L-2 -4L4 -28L11 -26L9 -8L21 -28L17 4L-14 3Z',osc);
   T('M-23 -25L-17 -9M-14 -24L-10 -25M-6 -28L1 -29',luz,1.18)
  },largo/30)
 }

 // Gogeta: chaleco metamoreano negro con hombreras doradas, brazos al aire y pelo de súper saiyan con un solo mechón
 F.gogeta=ficha(p=>{
  const negro='#191a2c',oro='#f6a623',azul='#7fc4ff';
  at(0,-12,1,.1*sin(p.t*5)+.12*p.paso,()=>{P('M-3 2L-9 -11L-4 -13L0 -5L3 -14L8 -11L4 2Z',azul);T('M-5 -9L-1 0M4 -10L2 -1','#d9f0ff',1.1)});
  oval(0,0,18,21,negro);
  pair(s=>{
   let z=golpe(p,s);
   P('M1 20L4 6L15 -4L13 4L8 15Z','#2a2c46');T('M2 20L6 8L14 -1',oro,1.9);
   brazo(15,-3,7.3,5-14*p.a-9*z+5*p.c,18+3*s*p.paso+14*z+6*p.a-6*p.u,piel,()=>{
    oval(0,-1,9.6,8.6,oro);P('M-8 2L-9 -5L-2 -10L8 -6L5 -3L-2 -6L-6 0Z','#ffd77a',null);T('M-7 3Q0 6 7 2','#9c5a0c',1.3)
   },()=>{P('M-6 0L-6.5 -7L6 -7L5.5 0Z',negro);raya(0,-6,11,oro,1.4)},()=>puno(piel,p.a>.27||p.c>.3))
  });
  cab('gogeta',0,-4,1,-.07*p.a,()=>{
   P('M-13 5L-22 -7L-17 -8L-25 -21L-15 -18L-18 -34L-7 -26L-3 -45L4 -29L14 -39L13 -24L24 -27L18 -13L25 -11L14 5Z','#ffc91f');
   brillo('M-20 -19L-10 -9L-12 -17L-7 -12L-15 -30L-9 -20ZM-2 -41L-3 -20L3 -29ZM12 -36L6 -18L11 -23ZM21 -25L12 -11L15 -12Z','#fff2a2');
   sombra('M-15 -2L-20 -7L-13 -5L-11 -12L-6 -5L-2 -14L3 -5L9 -13L11 -5L21 -10L14 2Z');
   cara('#ffc59c','#c77551');
   pair(()=>{
    oval(13,5,2.77,3.8,piel[0]);
    P('M1 6L10 1L10 6L4 7Z',W,K,.75);iris(5.2,4.9,1.6,1.7,'#1fc2a4');
    T('M1.6 4L11 -1.4','#9a5a08',2.1)
   });
   P('M-14 3L-15 -11L0 -15L14 -9L13 3L10 -6L5 -3L3 -8L-2 -6L-6 -3L-10 -5Z','#ffc91f');
   P('M-7 -10Q-2 -12 0 -4L-3 4Q-2 -4 -9 -6Z','#ffd84a',K,.8);T('M-6 -9Q-2 -9 -1 -4','#fff6c0',1.2);
   T('M-4 11Q1 12 6 9',K,1.2)
  })
 },-1);

 // Jake hecho armadura, con Finn asomando por arriba
 F.jakefinn=ficha(p=>{
  const nar=['#f6b02c','#c4760f','#ffdc7a'],bota=.05*sin(p.t*7)+.1*p.u*sin(p.t*42);
  T('M0 -16Q-6 -26 '+(4+5*sin(p.t*4)).toFixed(1)+' -31',K,6.6);T('M0 -16Q-6 -26 '+(4+5*sin(p.t*4)).toFixed(1)+' -31',nar[0],4.2);
  oval(0,1,23,21*(1+bota*.4),nar[0]);brillo('M-19 5Q-20 -14 -3 -18Q-15 -11 -15 7Z',nar[2]);sombra('M20 6Q14 20 0 21Q-10 21 -15 14Q4 20 20 6Z');
  pair(s=>{let z=golpe(p,s);brazo(18,-1,10.4,4-10*p.a-8*z,17+3*s*p.paso+17*z+7*p.a,nar,()=>oval(0,0,8,8,nar[0]),vacio,()=>at(0,0,1.18,0,()=>knuckles(...nar)))});
  pair(()=>{dot(7,9,5.7,W,K,1.3);dot(6.2,10.4,2.7,K,null);dot(5.4,9.3,.95,W,null)});
  P('M-8 14Q-9 20 -4 20Q-1 20 0 17Q1 20 4 20Q9 20 8 14Q4 10 0 13Q-4 10 -8 14Z',nar[0]);oval(0,14.2,3.2,2.3,K,null);brillo('M-1.6 13.4L.4 12.8L.2 13.9Z');
  at(0,-7,1,.06*sin(p.t*5)+.12*p.paso,()=>{
   oval(0,0,14.4,12.8,nar[1]);pair(()=>{dot(8,-9,3.9,W);brillo('M6 -10L8 -12L9 -10Z','#dbe6f5')});oval(0,-1,12.3,11.4,W);sombra('M11 2Q8 10 0 10Q-6 10 -9 7Q3 8 11 2Z');
   oval(0,3.4,8.9,6.2,'#ffd2ab');pair(()=>dot(3.6,2.6,1.15,K,null));
   if(p.u>.3)P('M-3.4 5Q0 4.2 3.4 5Q3 9 0 9Q-3 9 -3.4 5Z','#7c1f2b',K,.8);else{T('M-3 5.4Q0 7.8 3 5.4',K,1.1);P('M-1 6.5L1 6.5L.6 7.9L-.7 7.9Z',W,K,.4)}
  })
 });
 Giro.G.gogeta=Giro.G.vegetto||Giro.BASE;Giro.PECHO.jakefinn=0;
})();
