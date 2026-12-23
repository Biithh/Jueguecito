/* ASEDIO / Tanda 8. Solo personajes. Canvas 2D, script clásico.
   Fichas.id(ctx, segundos, opciones). Centro (0,0), frente +Y.
   Los gestos son intensidades 0..1. lado = -1 o 1 en el eje X local.
   Ver visor.html para las opciones de cada ficha.
   Sin estado de partida. El llamante decide posición, escala y rumbo. */
;(() => {
 'use strict';
 const F=typeof Fichas==='undefined'?(globalThis.Fichas={}):Fichas;
 const K='#110e1b',W='#fcfcff',steel='#94a4bd',ice='#dceaff',gold='#ffd263',red='#f23936',
       sin=Math.sin,cos=Math.cos,pi=Math.PI,cache=new Map(),tau=pi*2;
 let g;
 const clamp=x=>Math.min(1,Math.max(0,+x||0));
 const cab=(id,x,y,k,a,fn,ky)=>at(x,y,k,a,()=>Estilo.cabeza(id,fn,'y'),ky);
 function at(x,y,k,a,fn,ky=k){
  g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(k,ky);fn();g.restore()
 }
 function pair(fn){for(let s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore()}}
 function paint(d,c,b,w){
  if(c){g.fillStyle=c;g.fill(d)}
  if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke(d)}
 }
 function P(d,c,b=K,w=1.16){
  let p=cache.get(d);if(!p){p=new Path2D(d);cache.set(d,p)}paint(p,c,b,w)
 }
 const T=(d,c,w=1)=>P(d,null,c,w);
 function oval(x,y,u,v,c,b=K,w=1,a=0){
  g.beginPath();g.ellipse(x,y,Math.max(.001,u),Math.max(.001,v),a,0,tau);
  if(c){g.fillStyle=c;g.fill()}if(b){g.lineWidth=w;g.strokeStyle=b;g.stroke()}
 }
 const dot=(x,y,r,c,b=K,w=1)=>oval(x,y,r,r,c,b,w);
 function line(x,y,u,v,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function curve(x,y,u,v,h,k,c,w){
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(u,v,h,k);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function bar(x,y,u,v,w,c,b=K){
  line(x,y,u,v,b,w+2.25);line(x,y,u,v,c,w)
 }
 // El pecho se ve en escorzo desde arriba: no asoma por delante de la barbilla
 function torso(fn){at(0,-1,1,0,fn,.8)}
 const {craneo,orejas,ojosF}=Cabezas.piezas({P,T,oval,dot,pair,at,K,W});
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
   const p={t,l,paso,marcha:o.mueve&&!o.retrato,h:clamp(o.golpe)*(o.largo||1),a:clamp(o.ab),c:clamp(o.c),u:clamp(o.ulti),q:clamp(o.carga),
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
  P('M-4 -4L4 -4L5 2L1 6L-4 4Z',tono);
  for(let n=0;n<4;n++)at((n-1.5)*2.65,1.3,1,-(n-1.2)*.25,()=>{
   P('M-1.5 -1L1 -2L1.7 3L.6 6L-.7 6L-1.5 3Z',c,K,.71);
   T('M-.7 0L-.4 3',luz,.68);
   if(claws)P('M-1 5L1 4L-1 10Z',luz,K,.76)
  },.94-.115*Math.abs(n-1));
  P('M-3 -2Q-8 -3 -8 3L-6 4L-4 2L-1 2Z',c,K,.76)
 }
 const nieve=[W,'#aea8bd','#ffffff'];
 function puno(pal,abierta){if(abierta)palma(...pal);else knuckles(...pal)}

 const vacio=()=>{};
 function acero(x,y,r){dot(x,y,r,'#615760');dot(x-.15*r,y-.25*r,.7*r,steel,null);dot(x-.35*r,y-.44*r,.23*r,W,null)}


 function raya(x,y,l,c,w=1){line(x-l/2,y,x+l/2,y,c,w)}

 // Morty. El depósito queda por encima de la culata, pero detrás de la mano.
 function portal(){
  P('M-3 -7L4 -6L5 10H-4Z','#535f6f');
  P('M-4 -1H5L7 5V17L4 20H-5L-7 14L-7 3Z','#afb7bc');
  brillo('M-5 4H-3V15L-5 13Z',W);raya(0,15,12,'#434657',2.21);
  P('M-3 -7V-11A4 4 0 0 1 5 -11V-6Z','#78ef28');
  T('M-1 -9V-12L1 -13','#e3ffbc',1.45);bar(-4,-6,5,-6,2.4,'#586570');
  P('M-4 5H5V12H-4Z','#384335',K,.86);
  for(let i=0;i<3;i++)raya(i*2.7-2,8.5,1.35,'#caff49',3.3);
  P('M-4 18H4L5 23H-5Z','#494e55');
  oval(0,23,5,2.4,'#adff2e');raya(-1,23,4,'#efffcb',1.2)
 }
 F.morty=ficha(p=>{
  const pal=['#ffd1a4','#d18f6d','#fff3c8'],y='#ffe54b',night=p.ref||p.forma==='parche'||p.u>.53;
  pair(s=>{at(7,-8+s*p.paso*3,1,.22,()=>{bar(0,3,0,-8,6,'#283859');oval(0,-9,4,3,W)})});
  torso(()=>{oval(0,3,18.3,18.5,y);T('M-14 14Q-2 23 14 14','#e6ac2b',2.1)});
  pair(s=>{
   let z=golpe(p,s),con=s===p.l&&!p.libre,temblor=.59*sin(24*p.t)*(p.c+p.q)+sin(4*pi*z)*1.44;
   let x=22-4*z+8*p.c+4*p.a,y1=16-4*z+temblor+s*p.paso*3-11*p.c+3*p.u;
   let atras=p.libre&&s===-1&&p.h+p.a+p.c+p.u<.1;
   if(atras){bar(15,1,25,-5,4.4,pal[0]);bar(25,-5,12,-16,4.4,pal[0]);oval(11,-16,4,4,pal[0])}
   else{bar(15,0,22,6,4.8,pal[0]);bar(22,6,x,y1,4.5,pal[0]);line(21,6,x-1,y1-1,pal[2],.97)}
   at(16,2,1,atras?-1.17:0,()=>{P('M-6 4L-4 -7Q7 -9 9 4L3 9Z','#ffdf36');T('M2 -5Q6 -4 7 1','#fff496',1.69)});
   if(!atras)at(x,y1,.87,-.16+.19*z-.38*p.c,()=>{
    if(con)portal();puno(pal,!con&&(p.a+p.c>.24))
   })
  });
  cab('morty',0,-3,1,.11*sin(12*p.t)*p.c+.12*p.a,()=>{
   dot(0,-3,18.33,'#71391b');T('M-16 -8Q-12 -20 1 -19','#aa6733',1.89);
   pair(()=>{dot(15,4,3.54,pal[0]);T('M16 3L17 4','#b17557',.8)});
   oval(0,2,15.92,16.3,pal[0]);
   sombra('M13 -6Q21 10 5 17Q15 10 13 -6Z');
   pair(s=>{
    oval(7.23,1,7.23,7.52,W,K,.9);
    dot(6.6+.5*sin(p.t*3),1.6+p.a,1.11,K,null);
    if(night)T('M1 -4L12 -8',K,1.22);
    else T('M3 -10Q6 -7 11 -8','#83492c',1.05)
   });
   T('M-1 6Q-2 9 1 8Q3 7 1 6','#ae6446',.81);
   if(night){T('M-15 -6L-7 1L4 -14',K,1.34);oval(-7,1,7.6,7.32,'#252531');T('M-12 0Q-11 -4 -7 -4','#616278',1.37);T('M-4 11Q-1 14 4 11',K,1.06)}
   else if(p.libre&&p.h+p.a+p.c<.2)T('M-4 11Q0 14 5 11',K,1.04);
   else at(0,12,1,0,()=>{P('M-5 1Q-3 -4 3 -2Q7 0 4 2Q1 1 -3 2Z','#4f1c32',K,.86);brillo('M-3 1Q0 -1 3 1Z','#fa8790')},1+.91*p.c+.42*p.a)
  })
 });

 function linterna(){
  bar(0,-6,0,10,5.6,'#505160');raya(0,6,5,gold,1.8);
  P('M-3 8H3L6 13V18H-6V13Z','#323549');
  T('M-3 11L-4 14V17',steel,1.34);oval(0,18,6,3,'#f9d464');oval(-.33,18,4,2,'#fffada',null)
 }
 function gancho(){
  bar(0,-5,0,11,4,'#715052');
  P('M-5 0L6 -3L5 11H-5Z','#888690');P('M-4 2L5 1V7H-4Z','#d45243');dot(1,4,1.76,gold);
  bar(0,10,0,17,2,ice);
  pair(()=>{P('M1 18L9 12L8 9L5 7L13 6L11 14L0 21Z',steel);T('M9 12L11 8',W,1.03)})
 }
 function diario(){
  P('M-8 -9L8 -10L9 9L-8 10Z','#ffda91');
  P('M-9 -11L8 -12V7L-9 8Z','#8a2832');raya(0,6,15,'#c05237',.91);
  T('M-6 -10V6M5 -11L7 -9M5 6L7 4',gold,1.36);
  dot(0,-1,4.35,gold,null);
  for(let i=-2;i<=3;i++)line((i-.5)*1.3,-1,(i-.5)*1.91,-8+.5*Math.abs(i),gold,1.34);
  T('M-1 -3Q3 -4 0 -1Q3 1 -1 1',K,1.1)
 }
 // Dipper: gorra blanca y azul con el pino, pelo castaño que asoma, chaleco azul y camiseta naranja
 function cabezaDipper(p){
  const pelo='#7d3f22',piel='#ffd1b4';
  P('M-15 9L-20 10L-17.4 6L-21.4 4L-17 1L-18 -8H18L17 1L21.4 4L17.4 6L20 10L15 9Z',pelo);
  pair(()=>{dot(15.4,5.4,3.9,piel);T('M15.6 4Q17.4 5 16 7','#d98f6c',1)});
  P('M-15.6 2Q-16 -12 0 -12Q16 -12 15.6 2Q15.6 16.4 0 16.6Q-15.6 16.4 -15.6 2Z',piel);
  sombra('M-14.6 7Q-10 15 0 15.4Q10 15 14.6 7Q12 16.6 0 16.6Q-12 16.6 -14.6 7Z');
  pair(()=>P('M9 -2L16 -2L15.6 5L13.4 2.4L12.6 6L10.6 1.4Z',pelo,K,1));
  pair(()=>{dot(5.5,6.4,5.1,W);dot(4.3,7,1.5,K,null)});
  T('M-10 .2L-3 1.2M10 .2L3 1.2',K,1.5);
  oval(0,11,2.5,1.8,'#f59671',K,.8);
  if(p.h+p.a+p.c+p.u>.3){P('M-5 13.2Q0 14 5 13.2Q3.6 16.4 0 16.4Q-3.6 16.4 -5 13.2Z','#60273a',K,.9);raya(0,13.9,7,W,1.1)}
  else T('M-4 13.8Q0 15.2 4 13.4',K,1.2);
  P('M-18 -3Q-19.4 -20 0 -20.4Q19.4 -20 18 -3Q0 3 -18 -3Z','#3b79a7');
  P('M-10.6 -18Q0 -22 10.6 -18Q13 -9 11.6 -1.4Q0 1.4 -11.6 -1.4Q-13 -9 -10.6 -18Z',W,'#c4d2de',.8);
  P('M0 -17.6L-4.4 -11.8H-2.4L-6 -7H-1.3V-3.4H1.3V-7H6L2.4 -11.8H4.4Z','#2b72a3',null);
  P('M-18.6 -4.4Q0 1.4 18.6 -4.4Q19.6 .4 13.6 2Q0 5.6 -13.6 2Q-19.6 .4 -18.6 -4.4Z','#35668f');
  T('M-15.6 -1.4Q0 2.6 15.6 -1.4','#77b0ce',1.4);dot(0,-20.2,2,'#32699c')
 }
 F.dipper=ficha(p=>{
  const piel=['#ffceb2','#cb845d','#fff0d9'];
  torso(()=>{P('M-16 -8Q0 -13 16 -8L18.6 13Q0 21 -18.6 13Z','#26405a');P('M-7 0H7L8.6 17Q0 19 -8.6 17Z','#f17d3a');T('M-7 0L-8.6 16.6M7 0L8.6 16.6',K,1);brillo('M-15 -4L-10 -6L-12 12L-16 10Z','#3b6187')});
  pair(s=>{
   const z=golpe(p,s),con=s===p.l,x=(con?21.6:20)-7*z+4*p.u,y=15.6+12*z+3*s*p.paso-(con?6*p.a:9*p.a)-6*p.u;
   bar(14.6,0,20.4,8,6.4,'#f17d3a');bar(20.4,8,x,y,5,piel[0]);oval(15,1.4,6.4,7.4,'#26405a',K,1.3,.2);
   at(x,y,.84,con?-.16+.3*z:-.3,()=>{
    if(con&&!p.libre&&p.a<=.32)linterna();
    if(!con&&!p.libre&&p.a>.32)at(0,5,1,.23,diario);
    knuckles(...piel)
   })
  });
  at(0,-1+.7*p.u,1,.05*p.paso,()=>cabezaDipper(p))
 },-1);

 // Mabel: melena larga, diadema rosa, brackets y su jersey de la estrella fugaz
 function cabezaMabel(p){
  const pelo='#74371f',luz='#ad6034',piel='#ffd1b4';
  pair(()=>dot(15.2,6,3.6,piel));
  P('M-15.6 2Q-16 -12 0 -12Q16 -12 15.6 2Q15.6 16.4 0 16.6Q-15.6 16.4 -15.6 2Z',piel);
  sombra('M-14.6 7Q-10 15 0 15.4Q10 15 14.6 7Q12 16.6 0 16.6Q-12 16.6 -14.6 7Z');
  P('M-17.6 12Q-21 -4 -18 -10Q-14 -19.6 0 -19.6Q14 -19.6 18 -10Q21 -4 17.6 12Q14.6 9 14.2 2Q12 -2 3 -4.6Q-4 -1 -14.2 2Q-14.6 9 -17.6 12Z',pelo);
  T('M3 -4.6Q-1 -8 0 -12',luz,1.4);T('M-14 -4Q-13 -10 -8 -13M13 -5Q12 -9 9 -11',luz,1.8);
  T('M-17.6 -7.6Q0 -17.6 17.6 -7.6',K,5.4);T('M-17.6 -7.6Q0 -17.6 17.6 -7.6','#ff5f9a',3.3);T('M-12 -11.4Q-4 -14.4 3 -13.9','#ffb4d2',1.1);
  pair(()=>{dot(5.7,5.4,5.5,W);dot(4.6,6,1.6,K,null);T('M8.8 1L11.4 -1.2M10.6 3L13.2 1.6M6.6 0L7.6 -2.4',K,1.1);oval(11,11,2.6,1.7,'#ff9fa6',null)});
  oval(0,10,2.3,1.6,'#f59671',K,.8);
  P('M-7.6 12Q0 13.6 7.6 12Q7 16.8 0 16.8Q-7 16.8 -7.6 12Z',W,K,1);
  T('M-6.4 14.3Q0 15.2 6.4 14.3','#7c9ea8',.8);for(let i=-1;i<=1;i++)raya(i*3.6,14.6,1.9,'#86b6c4',1.8)
 }
 F.mabel=ficha(p=>{
  const piel=['#ffceb2','#cb845d','#fff0d9'];
  cab('mabel',0,-7,1+.08*p.u,.09*sin(p.t*3)+.12*p.paso,()=>{
   P('M-17 16Q-26 10 -23 -2Q-26 -14 -15 -17Q-10 -23 0 -20.6Q10 -23 15 -17Q26 -14 23 -2Q26 10 17 16Z','#74371f');
   T('M-20 9Q-22 0 -19 -8M20 9Q22 0 19 -8','#ad6034',2)
  });
  torso(()=>{P('M-16 -8Q0 -13 16 -8L18.6 13Q0 21 -18.6 13Z','#f34369');
   for(let i=0;i<3;i++)T(`M-13 ${13+i*1.9}Q-4 ${14.6+i*1.9} 5 ${11+i*1.9}`,['#ff9a3a','#57cdc2','#7c7dea'][i],1.9);
   P('M8 5L10 9.6L15 10L11.4 13.4L12.6 18L8.4 15.6L4.6 18L5.6 13.4L2.4 10L7 9.6Z',gold,K,.9)});
  pair(s=>{
   const z=golpe(p,s),con=s===p.l,x=(con?21.6:20)-7*z+6*p.u,y=15.6+12*z+3*s*p.paso-(con?-5*p.a:7*p.a)-9*p.u;
   bar(14.6,0,20.6,8,8.4,'#f34369');bar(20.6,8,x,y-1,8,'#f34369');line(16,1,x-2,y-4,'#ff738a',2.2);raya(x,y-3.4,8,'#b32c53',2.2);
   at(x,y,.84,con?-.16+.3*z:-.3,()=>{if(con&&!p.libre)gancho();knuckles(...piel)})
  });
  at(0,-1+.7*p.u,1,.05*p.paso+.05*sin(p.t*2.4),()=>cabezaMabel(p))
 },1);

 // Princesa Chicle
 function matraz(){
  P('M-3 -5H3V5L10 15Q11 19 6 20H-6Q-11 19 -10 15L-3 5Z','#b7edfb');
  P('M-6 12Q-1 9 2 11L5 10L9 16Q9 19 4 19H-4Q-9 19 -9 16Z','#22bda7',null);
  T('M-2 2V6L-7 15',W,1.3);dot(2,14,1.61,'#94ffbc',null);dot(-1,17,1,W,null);bar(-4,-5,4,-5,2.1,ice)
 }
 F.chicle=ficha(p=>{
  const rosa='#ff69be',claro='#ffaad7',guante=['#ffc9ef','#dc85c1','#fff6fe'],lab=p.ref||p.forma==='bata'||p.c>.32;
  at(0,-6,1+.12*p.u,.15*sin(2.5*p.t)+.09*p.paso,()=>{
   P('M-19 10Q-28 -18 -27 -36Q-25 -50 -15 -44Q-8 -55 0 -45Q12 -53 16 -45Q26 -49 27 -38L19 9Z',rosa);
   brillo('M-18 5L-25 -35Q-20 -21 -16 -22L-14 -39L-10 -25Q-5 -23 2 -35Q16 -18 23 -38L18 7Z','#e03392');
   T('M-24 -36Q-22 -44 -14 -40M-9 -44Q-5 -47 -3 -43M9 -44Q13 -46 15 -41',claro,2.25)
  });
  torso(()=>{P('M-17 -9H17L13 12Q0 24 -13 12Z','#fa009f')});
  torso(()=>{T('M-12 12Q0 17 12 12','#8d0885',2.32)});
  pair(s=>{
   let z=golpe(p,s),con=s===p.l,medita=p.libre&&p.h+p.a+p.c+p.u<.08;
   let x=medita?5:21-6*z+11*p.u+4*p.a,y=medita?17:16+11*z+4*p.paso*s-7*p.a-10*p.u;
   if(lab)P('M14 -8L18 17L4 20L11 7L6 3L13 -3Z',W);
   bar(16,0,22,10,lab?7:4,lab?ice:guante[0]);bar(22,10,x,y,lab?6.7:4,lab?W:guante[0]);
   oval(17,1,6.32,7.77,lab?W:'#fa009f');T('M16 -4Q20 -3 20 1',lab?ice:rosa,1.59);
   at(x,y,.77,-.27+.54*z,()=>{
    if(con&&!p.libre&&lab)matraz();
    puno(guante,!medita&&(!con||!lab)&&p.u+p.a>.3);
    if(con&&!p.libre&&!lab){
     dot(0,6,6,'#ec3d9d');dot(-.6,4.7,4.5,'#ff92d2',null);oval(-2.2,3.8,1.9,1.17,W,null,1,-.7)
    }
   })
  });
  cab('chicle',0,-2,1,-.15*p.a+.09*p.c,()=>{
   craneo(guante[0],guante[1]||'#e58bbd');
   pair(()=>{dot(6.4,7.6,1.7,K,null);dot(5.9,7,.55,W,null);oval(10,10.6,2.4,1.2,'#ff7fca',null)});
   T('M-3.4 11.4Q0 14.6 3.4 11.4',K,1.3);
   P('M-15.6 16Q-20.6 -2 -15 -12.6Q-7 -20.6 3 -19.4Q17 -18 18.4 -3Q19 8 15.6 16Q11.6 15 12.6 8Q13.6 .4 7 -.4Q0 2.6 -7 -.4Q-13.6 .4 -12.6 8Q-11.6 15 -15.6 16Z',rosa,K,1.4);
   T('M-15.4 -4Q-13 -13.6 -4 -16.4M-15.4 4V11M15.6 4V11',claro,1.9);
   // La corona es un aro que rodea la cabeza, con la piedra azul delante
   P('M-17.6 -8Q-9 -4 -4.4 -3.6H4.4Q9 -4 17.6 -8L17.4 -4Q9 .2 4.4 .4H-4.4Q-9 .2 -17.4 -4Z','#ffcf32',K,1.2);T('M-15.6 -5.8Q-9 -2.8 -5 -2.4','#fff5a0',1.3);
   dot(0,-2.4,5,'#ffcf32',K,1.2);dot(0,-2.4,3.2,'#49bdfa',K,.7);dot(-1,-3.5,1.1,W,null)
  })
 });

 function garraAku(){
  P('M-6 -5L5 -4L7 3L1 8L-5 5Z','#080610');
  for(let i=0;i<4;i++)at((i-1.42)*3.34,2,1,(1.6-i)*.32,()=>{
   P('M-2 -2Q-4 5 0 10L5 12Q0 8 2 2L2 -2Z','#080610','#412231',.68);
   T('M-1 1L-1 5','#5f3346',.72)
  },1.15-.12*Math.abs(i-1));
  P('M-4 -2Q-15 -1 -11 8Q-9 2 -4 5Z','#090713')
 }
 F.aku=ficha(p=>{
  const negro='#070510',r='#ec1c28',verde='#70c66d';
  at(0,-1,1+.14*p.a,.08*sin(4*p.t),()=>{
   P('M-15 14L-33 0Q-16 -12 -32 -23Q-18 -14 -10 -22L-16 -30L0 -21L17 -33Q9 -12 32 -22Q18 -8 34 3L16 15Z',negro);
   T('M-22 -17Q-14 -13 -10 -18M12 -18L14 -15L22 -17','#55314b',1.32)
  });
  pair(s=>{
   let z=golpe(p,s),x=31+4*p.a-12*z+9*p.u,y=14+14*z+3*s*p.paso-14*p.c-13*p.u;
   bar(17,-4,30,1,7,negro);bar(30,1,x,y,4.38,negro);
   P('M10 6L23 -13L23 -5L35 -7L30 6L20 4Z',negro);
   at(x,y,1+.32*p.a,-.29+z*.66+.31*p.c,garraAku);
   at(10,-6,1,.12*p.a+.14*p.u,()=>{
    P('M-2 0L16 -9L9 -21H15L23 -7L1 4Z',negro);
    P('M-5 -2L6 -11L0 -22H6L13 -10L-1 1Z',negro);
    T('M1 -3L10 -11L6 -18M6 0L20 -8L16 -15','#653749',1.13)
   })
  });
  cab('aku',0,1,1+.08*p.c,.03*sin(5*p.t),()=>{
   P('M-3 10Q-5 18 -11 20L-6 20Q-11 28 1 36Q-4 26 5 25L3 29Q11 26 6 14Z',r);
   brillo('M1 17L2 22L-5 27L-2 20Z','#ff692d');
   P('M-11 2L-18 6L-30 6L-13 0ZM11 2L18 6L30 6L13 0Z',negro);
   P('M-16 0L-11 -7L0 -2L11 -7L16 0Q13 12 0 18Q-13 12 -16 0Z',verde);
   P('M-12 4Q0 9 12 4Q6 16 0 16Q-6 16 -12 4Z','#4a071d');
   P('M-10 6L-5 11L-6 7L-3 8L0 10L3 8L6 7L5 11L10 6L0 7Z',W,null);
   P('M-6 11L-3 14L-2 12L0 14L2 12L3 14L6 11Q1 20 -6 11Z',W,null);
   pair(s=>{
    at(0,0,1,0,()=>{
     P('M0 0L-1 -8L4 -6Q10 -15 5 -22Q18 -13 10 -6L15 -9L11 -4Z',r,K,.85);
     brillo('M4 -4L9 -13L9 -9L8 -6Z','#ff8d24')
    },1+.15*sin(9*p.t+s)+.23*p.h);
    at(0,0,1,0,()=>{P('M0 0L11 -5Q12 4 4 4Z',W);dot(4.5,.9,1.32+p.h*.8,p.h>.26?red:K,null)},1+.36*golpe(p,s))
   });
   T('M-1 4L0 3L1 4',K,.71)
  })
 });
 
 // Agallas. La boca se alarga por debajo del hocico al gritar.
 F.agallas=ficha(p=>{
  const pink='#eea4b9',lg='#ffccda',cafe='#aa5a2a',susto=Math.max(p.a,p.ref||p.forma==='grito'?1:0),pelo=p.c>.47;
  cab('agallas',0,0,1,.058*susto*sin(27*p.t),()=>{
   at(9,-10,1,.37*sin(6*p.t),()=>P('M-5 0L0 -10L-2 -16L4 -15L8 -21L8 -14L13 -12L7 -10L6 -5L2 -6Z',pink));
   oval(0,-6,16.9,17,pink);
   oval(10,-14,4.1,5.3,K,null);dot(-5,-19,2.8,K,null);
   pair(s=>{
    let z=golpe(p,s);
    at(12,-10+4*p.paso*s,1,.51,()=>{bar(0,0,0,-12,2.84,pink);bar(-3,-10,3,-10,2.32,pink);line(0,-7,0,-12,pink,2.45)});
    let x=19+10*susto+3*p.u-4*z,y=13+10*z-11*susto+3*p.paso*s;
    bar(11,0,18,3,2.61,pink);bar(18,3,x,y,2.61,pink);
    at(x,y,1,-.42+.2*p.u,()=>{
     bar(0,-2,0,5,2.6,pink);bar(-3,1,3,1,2.1,pink);line(0,-1,0,4,pink,2.29)
    });
    at(10,-7,1,.13*sin(6*p.t+s)+.4*susto+.26*p.u,()=>{
     P('M-2 3Q7 -10 11 -24Q16 -35 19 -27Q21 -19 11 -13L2 5Z',K);
     P('M10 -19Q13 -28 18 -28Q17 -22 10 -19Z',cafe,null)
    })
   });
   at(0,1+6*p.h,1,-.15*p.l*p.h+.08*p.paso,()=>{
    P('M-15 2Q-17 -14 -1 -15Q15 -16 16 -2Q20 11 8 15H-11Q-19 10 -15 2Z',pink);
    let apertura=Math.max(susto,p.h*.33,p.u*.45);
    if(apertura>.02)at(0,11,1,0,()=>{
     P('M-13 0H13Q15 33 0 34Q-15 33 -13 0Z',pink);
     P('M-11 1H11Q12 31 0 31Q-12 31 -11 1Z','#440d26');
     P('M-8 22Q-3 15 0 20Q5 15 8 22Q0 38 -8 22Z','#ff5e7d');
     P('M-10 5L-7 12L-4 6L4 6L7 12L10 5Z',W,K,.69);
     T('M-3 26L0 23L3 24','#ad254d',1.15)
    },.15+.85*apertura);
    pair(s=>{
     let malo=s<0;
     oval(6.6,-2,malo?5.84:6.62,malo?8.21:10,W,K,1.09,.076);
     oval(5.2,-1,1.64,2.56,K,null);dot(5.6,-2,.68,W,null);
     T('M2 -12Q6 -8 13 -9',K,1.68);
     oval(7,10,8.48,5.86,pink);
     for(let [x,y] of [[6,13],[9,9],[11,12]])dot(x,y,.62,K,null);
     T('M13 10L19 8M13 12L19 14',K,.81)
    });
    P('M-9 6Q-3 3 9 6Q7 11 0 14Q-7 11 -9 6Z',K);
    brillo('M-7 6Q-3 4 7 6Q3 10 -7 6Z',cafe);
    if(apertura<.12)T('M0 14Q4 19 13 13',K,1.04);
    if(pelo){
     P('M-18 -10Q-22 -18 -14 -19L-5 -20L-2 -25L5 -24L15 -18Q22 -16 18 -9L10 -13Q2 -9 -6 -14Z','#85533a');
     pair(()=>{oval(7,-2,7.2,6.9,null,K,1.57)});raya(0,-2,2,K,1.5);
     pair(()=>P('M0 13Q5 9 10 14L15 12Q13 21 0 17Z','#703b22'))
    }
   })
  })
 });

 // Jerry se coloca en la palma libre. Con el clic derecho salta delante de Tom.
 function jerry(t){
  let marron='#cf7727',crema='#ffe2a9';
  at(0,5,1,.2*sin(t*6),()=>T('M-3 -2Q-10 6 -16 -2L-18 -7',marron,1.51));
  oval(0,3,6,9,marron);oval(0,4,3.8,6,crema,null);
  pair(()=>{
   oval(4,10,3.6,2.1,marron);bar(4,1,7,5,2.13,marron);dot(6,5,1.82,marron);
   dot(8,-7,6.53,marron);dot(8,-7,4.68,'#ffb4a1',K,.71)
  });
  P('M-8 -3Q-7 -9 -2 -10L-5 -13L2 -10L4 -11L4 -9Q8 -8 8 -1Q6 5 -1 4Q-9 4 -8 -3Z',marron);
  pair(()=>{
   oval(2.84,-4,2.17,4.05,W,K,.75,.22);oval(2.14,-3,1.18,2.08,K,null);
   oval(3,1,4,2.93,crema,K,.65);
   T('M6 1L11 0M6 2L10 3',K,.62)
  });
  oval(0,-.6,2.13,1.55,K,null);T('M-2 2Q1 4 4 1',K,.76)
 }
 function sarten(){
  bar(0,-6,0,16,3.58,'#925033');perno(0,-5,1.33);
  bar(0,10,0,17,3.7,steel);dot(0,26,12.41,'#494c59');dot(0,26,10.22,'#20202d');
  T('M-10 22Q-7 14 2 15M-7 24Q-6 19 -1 19','#9aa8bb',1.3);
  pair(()=>perno(2,17,.83))
 }
 function dinamita(){
  P('M-3 -8H3V10L0 12L-3 10Z','#ea3e28');T('M-1 -5V9','#ff9d59',1.32);
  oval(0,10,3,1.6,'#a81a2b');T('M0 10Q-3 14 2 18',K,1.51)
 }
 function tom(){
  let gris='#88959f';
  pair(()=>{
   P('M7 -9Q18 -27 29 -24Q23 -22 22 -6Q21 2 13 3Z',gris);
   P('M13 -8Q16 -18 25 -22L21 -15Q23 1 15 -1Z','#ffa5b7',K,.89)
  });
  P('M-17 1Q-19 -14 -5 -15L-9 -19L0 -16L-2 -21L7 -15Q19 -14 17 2L23 1L19 5L25 11L16 9L18 13L5 14Q0 21 -7 14L-19 13L-16 10L-24 11L-18 5L-22 1Z',gris);
  brillo('M-12 -7Q-8 -13 -3 -12L-5 -9L1 -12L-4 -5Z','#b0c1c9');
  P('M-11 6Q-8 17 0 17Q9 16 11 6Z',W);
  P('M-8 7Q-5 17 3 14Q8 12 9 6Z',K);brillo('M-3 13Q0 10 5 11Q2 16 -3 13Z','#ff607b');
  P('M-5 5Q-4 -8 -2 -6L0 -9L1 -5L4 -7L6 6Z','#d4d7de',null);
  pair(()=>{
   oval(6.65,-2,4.8,8.35,'#fff5b2',K,1.04,.28);
   oval(5.35,1,2.97,5,'#88bd45',K,.73,.23);oval(4.68,1.7,1.67,3.81,K,null,1,.23);
   P('M3 -10Q10 -17 14 -6Q10 -12 3 -10Z',K);
   oval(5,6,6.7,4.1,W,K,.9,-.08);
   T('M9 5L21 2M10 6L23 7M9 7L20 11',K,.78)
  });
  P('M-4 4Q0 2 4 4Q4 6 0 8Q-4 6 -4 4Z',K);oval(-1,4.5,1.86,.68,W,null)
 }
 F.tomjerry=ficha(p=>{
  const gris='#8e99a5',carrera=p.a,salto=sin(pi*carrera),plano=p.ref||p.forma==='plano';
  let jx,jy;
  const entrega=sin(pi*Math.min(1,p.u/.99));
  cab('tomjerry',0,-carrera*4,plano?1.14:1,0,()=>{
   at(0,-6,1,.25*sin(5*p.t)+.18*p.paso,()=>{
    P('M5 0Q15 -32 -11 -31L-30 -27L-34 -32Q-35 -19 -20 -21Q11 -30 -5 0Z',gris);
    P('M-20 -21Q-35 -19 -34 -32L-30 -27L-18 -30L-22 -26L-18 -25Z',W)
   });
   oval(0,0,17,19,gris);oval(0,7,12,12,ice);
   pair(s=>{
    let arm=s===p.l,z=golpe(p,s),run=(p.paso+.8*sin(10*carrera)*carrera)*s;
    let x=arm?28-7*z-32*entrega:31+4*carrera-17*entrega,y=14+12*z+4*run+4*p.c+10*entrega+7*p.u;
    bar(14,0,23,4,8.83,gris);bar(23,4,x,y,8.21,gris);line(22,4,x-2,y-2,'#ced2d8',1.52);
    at(x,y,1,arm?-.26+1.65*z+.19*p.u:0,()=>{
     if(arm){
      if(!p.libre&&p.u<.18&&p.c<.24)sarten();
      if(!p.libre&&p.u>=.18&&p.u<.5)at(-1,4,1,0,dinamita);
      at(0,0,1.21,0,()=>knuckles(...nieve));
      if(!p.libre&&p.c>.24){
       P('M-8 2L9 4L6 17L-10 15Z','#c27d40');
       P('M-6 4L6 6L5 14L-7 12Z',null,ice,1.32);
       P('M-5 5L4 10L-5 12Z',gold);dot(-3,9,.9,'#b36013',null)
      }
     }else{
      oval(0,0,9,6.18,W);
      for(let i=0;i<3;i++)oval((i-1)*5,3+i%2,3.21,4,W,K,.89);
      jx=s*x;jy=y
     }
    })
   });
   at(0,-2,1,-.12*p.l*(1-carrera),tom)
  },plano?.44:1);
  let escala=plano?.44:1;
  at(jx*(plano?1.14:1)*(1-carrera)+8*p.l*carrera,jy*escala*(1-carrera)-5+39*carrera+6*salto,.81+.13*carrera,p.l*(.21-.21*carrera)+.17*salto,()=>{jerry(p.t);
   if(!p.libre&&p.u>=.5)at(10*p.l,9,.93,-p.l*.1,dinamita)
  })
 });

 // Optimus. El camión ocupa la misma ficha y comparte la orientación.
 function camion(p){
  pair(()=>{
   for(let y of [-20,-8,17])at(17,y,1,0,()=>{
    P('M-4 -6H4V6H-4Z','#202431');for(let i=-1;i<=1;i++)raya(0,i*3,6,'#545a63',1)
   });
   P('M1 -32H14L16 -9H1Z','#244688');T('M6 -30V-13M11 -30V-14','#488dd5',1.45);
   bar(16,-11,16,0,4,steel);raya(16,-10,5,ice,2)
  });
  P('M-13 -21H13V-5H-13Z','#313645');acero(0,-16,5.37);
  P('M-18 -7H18L19 20L16 26H-16L-19 20Z','#bf252d');
  P('M-15 -4H15V8H-15Z','#e8423c');T('M-12 -2V6H11','#ff7760',1.68);
  pair(()=>{
   P('M1 9L16 8V16L1 17Z','#223851');brillo('M6 10L14 10L10 14H3Z','#82b2d8');
   P('M10 18H17V23H10Z',W);raya(14,21,4,'#ffe273',1.8);
   bar(20,-3,20,10,2.5,ice)
  });
  P('M-9 18H9V25H-9Z','#3d4753');
  for(let i=0;i<3;i++)raya(0,19+i*2,16,steel,1);
  bar(-18,26,18,26,3.2,ice)
 }
 function ion(){
  P('M-6 -9H6L7 12L5 16H-5L-7 10Z','#343950');
  T('M-4 -6V11L-2 14M4 1V9','#8d99a7',1.3);
  P('M-4 10H4V27H-4Z','#262938');
  for(let i=0;i<4;i++)raya(0,10+i*2.7,11,steel,1.49);
  line(-1.5,21,-1.5,26,steel,1.13);
  bar(-4,27,4,27,3.5,'#474e5f');oval(0,29,5.48,2.4,K);oval(0,29,3.51,1.31,'#70e1fd',null)
 }
 function hacha(){
  bar(0,0,0,21,3.83,'#8e4727');bar(0,8,0,16,2.36,'#ffb037');
  P('M-4 16L4 16Q12 16 16 7Q24 21 13 32Q7 24 0 23L-6 25L-10 20Z','#ff7918');
  brillo('M16 11Q23 21 13 30L8 24L14 24Z','#ffd961');T('M-4 20H7L12 17','#ffde89',1.93)
 }
 F.optimus=ficha(p=>{
  if(p.ref||p.forma==='camion'||p.a>.48){camion(p);return}
  let rojo='#bd202c',navy='#18346c',metal='#51596a',zinc='#c7d0d5';
  P('M-21 -12H21V11L12 19H-12L-21 11Z',metal);
  pair(s=>{
   let z=golpe(p,s),arma=s===p.l&&!p.libre;
   bar(29,-8,29,-23,3.1,steel);line(28,-22,28,-11,ice,.9);
   bar(29,-18,29,-6,5.9,steel);for(let i=0;i<4;i++)raya(29,-16+2*i,5,metal,.91);
   P('M1 -11L21 -10L20 11L16 15L1 16Z',rojo);
   P('M2 -6H19L18 9H2Z','#18273b',steel,.97);brillo('M11 -4H17L12 7H5Z','#6495b4');
   T('M3 9L16 6M3 12H16',K,.91);raya(9,14,12,'#fa5655',1.51);
   brazo(24,-6,8.1,4-7*z-18*p.u,23-3*z+5*p.paso*s+6*p.c+4*p.u,[metal,'#272b38',steel],()=>{
    P('M-7 -10L5 -12L10 -6L8 7H-8Z',rojo);T('M-5 -7L4 -9L6 -6','#ff7365',1.54);
    raya(0,3,15,ice,2.37);perno(4,3);
    P('M-4 -5L0 -3L4 -5L3 -1L0 1L-3 -1Z',null,'#fee2c7',.81);line(0,-3,0,0,W,.76)
   },()=>{
    P('M-6 -12L5 -14L8 -10L6 -3L4 0H-6Z',rojo);
    T('M-4 -9V-5H1','#ff6252',1.6);dot(6,-11,3.62,'#191725');perno(6,-11,2);raya(1,-3,6,gold,1.43)
   },()=>{
    if(arma&&p.u<.16)at(0,0,1,p.c>.25?-.4+p.c:-.12+.15*z,p.c>.25?hacha:ion);
    knuckles(navy,'#121932','#5171a9');raya(0,1,6,'#4779ba',1.31)
   })
  });
  cab('optimus',0,-10,.98,.045*p.paso,()=>{
   P('M-12 -8L-6 -14H6L12 -8V6L7 13L0 15L-7 13L-12 6Z',navy);
   P('M-4 -15H4L5 -3L0 1L-5 -3Z','#254683');T('M-2 -13V-3M2 -13V-3',steel,1.23);
   pair(()=>{
    P('M9 -3L13 -20L15 -5L16 6L11 8Z','#1b3877');T('M13 -13V-3',ice,.97);
    P('M1 2L10 -1L8 5L3 5Z',K);line(3,3,8,1.8,'#49e8ff',1.81);
    T('M5 -5L10 -7L10 -4','#527fbc',1.54);acero(13,3,2.6)
   });
   P('M-8 6L0 3L8 6L6 13L0 16L-6 13Z',zinc);
   brillo('M0 4L7 6L5 13L0 15Z','#717889');T('M-6 7L-4 12L-2 13',W,1.33)
  });
  if(p.u>.24)at(0,21,p.u,0,()=>{
   pair(()=>{P('M4 -5L14 -4L14 3L4 5Z',steel);raya(10,0,4,K,3.1)});
   dot(0,0,7,gold);dot(0,0,4.7,'#29dfea');dot(-1,-1,2.19,W,null)
  })
 });

 // Un único eje para el mango y las dos hojas.
 function sableDoble(){
  bar(0,-13,0,13,4.52,'#9095a2');
  for(let s of [-1,1])at(0,0,1,s<0?pi:0,()=>{
   for(let i=0;i<3;i++)raya(0,6+i*2,4.5,K,.87);
   bar(0,13,0,49,4.62,'#ae1027');line(0,12,0,49,'#ff3345',3.76);
   line(0,13,0,49,'#fff4e8',1.45);
   P('M-3 10H3L4 14H-4Z',steel);raya(0,12,6,W,.79);dot(0,6,.86,red,null)
  })
 }
 F.maul=ficha(p=>{
  const negro=['#211f2b','#100f18','#494452'],gris=['#35313d','#17131c','#656071'];
  at(0,-6,1,.14*sin(p.t*4)+.18*p.paso,()=>{
   P('M-16 7L-27 -20L-18 -16L-22 -30L0 -23L19 -32L17 -14L26 -21L17 11Z','#1b1924');
   T('M-17 -23L-12 -6M-2 -18L-6 -8M14 -25L11 -11','#3a3341',1.79)
  });
  torso(()=>{oval(0,0,21,19,'#26222c');T('M-13 8L1 17L13 5M-6 10L0 14L11 7','#514451',1.5)});
  pair(s=>{
   let z=golpe(p,s),con=s===p.l;
   brazo(18,-3,7,5-31*z+6*p.a-5*p.c+(con?0:5*p.h),19+3*p.paso*s+13*sin(2.29*z)+(con?1:12)*p.c+5*p.u-4*p.a,negro,()=>{
    P('M-8 3L-6 -7L0 -9Q8 -9 10 5L6 10L-7 9Z','#24232e');
    T('M-4 -5L-1 -7L5 -5L8 3M5 6L1 -2','#464355',1.61)
   },()=>{
    P('M-6 -1L-7 -10L6 -11L6 -2Z','#32313b');
    T('M-5 -8H6M-4 -5H5','#5f5a66',1.16)
   },()=>{
    if(con&&!p.libre)at(0,0,1,.29+1.88*z+.54*p.a-.15*p.c+.89*p.u,sableDoble);
    if(!con&&p.c>.12)at(0,0,1.22,0,()=>palma(...gris));else knuckles(...gris)
   })
  });
  cab('maul',0,-3,1,.1*p.l*p.h,()=>{
   craneo('#d3232b','#8e1420');
   P('M0 -16.2Q-2 -8 -3.4 -4L0 2L3.4 -4Q2 -8 0 -16.2Z','#17121a',null);
   pair(()=>{
    brillo('M5 -15.2Q5.4 -9 7 -4.6L4.4 2.4L9.4 .4L12 -3.6Q10.4 -8 10 -12.6Z','#17121a');
    brillo('M16 -1L12.6 2.4L13 7.6L15 7Z','#17121a');brillo('M1 8.6L3.4 11.4L10 11L13.4 8.4L10.6 13L6 13.4L4.4 15.8L2 12Z','#17121a');
    P('M1.5 8.7L11.4 4.4L9.4 10L4.4 10.6Z',K);P('M3.4 8.4L10 5.6L8.4 9L5 9.6Z','#ffd449',null);dot(6.7,7.6,1,K,null);T('M1 7.3L12 2.8','#5a0c14',1.6)
   });
   T('M-4 14L0 13.2L4 14',K,1.3);
   for(let [x,y,a,k] of [[0,-16,0,1],[-6.8,-15,-.42,1],[6.8,-15,.42,1],[-12.6,-10.6,-.9,.95],[12.6,-10.6,.9,.95],[-15.6,-4,-1.3,.85],[15.6,-4,1.3,.85]])at(x,y,k,a,()=>{P('M-3 2.4L-.4 -7L3 2.4Q0 4 -3 2.4Z','#cdb89a',K,1);brillo('M-.4 -4.6L-1.9 2L0 2.4Z','#fff2c9')})
  })
 },-1);

 function falanges(ancho){
  P('M-4 -4L4 -4L5 2L1 5L-4 3Z','#eae4cd');
  for(let i=0;i<4;i++)at((i-1.5)*2.65,2,.95,(1.5-i)*(.15+.3*ancho),()=>{
   bar(0,0,0,5,1.85,'#e7e5d7');bar(0,5,.9,9,1.63,'#eae6d6');bar(.9,9,2,11,1.39,'#ebe7d6')
  },1.07-.13*Math.abs(i-1));
  bar(-4,0,-8,3,2.1,'#e4dfd1');bar(-8,3,-7,7,1.76,W)
 }
 function calabaza(){
  P('M-1 -5L-3 -12L2 -13L1 -5Z','#817431');
  for(let j of [-1,1,0])oval(j*4,0,5.44,7.53,j?'#ee701e':'#ff9b27','#672419',.81);
  pair(()=>P('M1 -1L5 -4L7 -1L4 0Z',K,null));P('M-7 1L-2 3L0 2L3 3L7 1L4 5H-3Z',K,null)
 }
 F.skellington=ficha(p=>{
  const hueso='#f5f2d9',traje='#201e2b';
  at(0,-6,.8,.18*sin(3*p.t)+.15*p.paso,()=>{
   pair(()=>{P('M2 -1L5 -19L9 -16L13 -16L12 -11L17 -12L14 -1Z',traje);T('M7 -8L7 -15M9 -7L12 -13','#777487',.88)})
  });
  oval(0,4,14,20,traje);P('M-7 8H7L1 23Z',hueso);
  pair(s=>{
   let z=golpe(p,s),con=p.l===s,ext=p.c+p.a*.42;
   let ex=26+6*p.c,ey=3-6*ext,wx=28+10*ext-7*z,wy=19+13*z+3*s*p.paso-9*ext+5*p.u;
   bar(10,0,ex,ey,5.6,traje);bar(ex,ey,wx,wy,5.6,traje);
   for(let j of [-1.46,1.46]){
    line(12,j,ex,ey+j,'#aaa5b0',.7);line(ex+j,ey,wx+j,wy,'#bdb4bb',.7)
   }
   at(wx,wy,.88,-.41+.38*z-.35*ext,()=>{
    P('M-4 -3H4L5 1L-4 2Z',hueso);
    if(!p.libre&&con&&(p.h>.04||p.ref||p.forma==='calabaza')){
     at(0,0,1,-.38,()=>falanges(.85));at(0,5,1.1,0,calabaza)
    }else falanges(.33+.61*ext)
   });
   P('M0 13L18 3L14 10L26 9L16 15L23 22L3 17Z','#12111b','#625872',.8);
   T('M4 14L19 12M4 15L15 17','#666373',.86)
  });
  // Pajarita con cabeza de murciélago.
  P('M-5 10L-2 13H2L5 10L4 17L0 19L-5 17Z',K);
  pair(()=>line(1,16,3,15,W,.92));
  cab('skellington',0,-8,1,.16*sin(2*p.t)+.21*p.a-.21*p.c,()=>{
   P('M-17 1Q-18 -16 -2 -17Q16 -18 17 -2Q19 11 8 15Q-7 21 -15 10Z',hueso);
   brillo('M-14 -5Q-10 -17 4 -14L-5 -11Z',W);sombra('M11 -10Q23 9 2 16L10 10Q16 3 11 -10Z');
   pair(()=>{
    at(7.5,-1,1,-.56,()=>{oval(0,0,5.28,7.27,K);oval(-1,-1.8,3.54,4.25,'#232332',null)},1+.14*p.c);
    oval(1.3,4.4,.74,1.6,K,null,1,-.45)
   });
   let abre=p.c+.43*p.u;
   if(abre>.02)at(0,9,1,0,()=>{P('M-14 -4Q-4 4 14 -4Q6 10 -3 7Q-9 5 -14 -4Z','#191621');T('M-5 5Q0 7 6 4',hueso,1.24)},abre);
   T('M-15 4Q0 17 15 4',K,1.37);
   for(let i=-5;i<=5;i++){let x=i*2.52,y=10.4-.029*x*x;line(x-.18*i,y-1.58,x+.18*i,y+1.4,K,.88)}
  })
 });

 function pinza(x,y,ap){
  at(x,y,1,0,()=>{
   P('M-5 -7H5L6 1L4 4H-4L-6 1Z','#87735d');raya(0,-4,9,'#eeddbe',3.53);
   pair(()=>at(2.9,0,1,-.16*ap,()=>{
    P('M-2 -1L2 -1L3 5L2 9H-2L-3 4Z','#cbb9a0');T('M-1 0L0 3L2 3','#fff5d5',1.15);raya(0,5,4,'#7c6a5a',.91)
   }))
  })
 }
 F.walle=ficha(p=>{
  let rueda=p.marcha?((p.t*28)%5):0,ext=p.ref||p.forma==='extintor'||p.c>.25;
  pair(s=>{
   at(21,s*p.paso,1,0,()=>{
    P('M-6 -18L5 -18L8 -14L8 13L6 18H-6Z','#3b3637');
    for(let i=-3;i<=3;i++){
     let y=i*5+rueda;if(y>16)y-=35;
     raya(1,y,12,'#8e7962',3.24);raya(-1,y-.43,8,'#c6af8a',1.28);raya(4,y+.6,3,'#554741',1.43)
    }
   })
  });
  P('M-17 -20H17L19 12L16 19H-16L-19 12Z','#c78337');
  P('M-15 -18H15V16H-15Z','#f3b642');T('M-14 -16H11M-14 3V13H-7','#ffdb72',1.71);
  P('M-12 9L-10 5L-6 6L-7 11L-11 13ZM9 13L11 10L15 11L12 16Z','#a35627',null);
  P('M-16 -5H16V5H-16Z','#78685a');P('M-6 -4H6V4H-6Z','#262125');
  for(let i=0;i<4;i++)raya(2,2-i*1.52,5,'#ffec62',.79);
  dot(-3,1,1.4,red,null);raya(0,15,12,'#79431c',1.19);perno(13,13);
  pair(s=>{
   let z=golpe(p,s),con=ext&&s===p.l&&!p.libre;
   let x=19-13*p.a+4*p.c+4*p.u,y=14+6*p.a+8*p.u+3*s*p.paso+4*z;
   bar(14,0,x,y,6,'#86644c');line(13,0,x-1,y,'#bbaa95',2.93);
   P('M9 -4H19V3H9Z','#e0cfac');
   T('M9 -3L12 2M14 -3L17 2','#493931',1.88);
   if(con)at(x,y,1,-.34,()=>{
    bar(0,-9,0,11,10.56,'#bc3230');raya(0,10,9,ice,3);T('M0 15Q11 20 9 4',K,2.61);
    P('M7 5L5 -5L13 -5L11 5Z','#37353b')
   });
   pinza(x,y,p.u+p.a+z)
  });
  bar(0,-13,0,-2,6,'#805541');acero(0,-3,3.32);
  cab('walle',0,-9+9*p.h,1+.1*p.h,.095*sin(p.t*2)+.18*p.a-.2*p.u,()=>{
   pair(()=>{
    at(1,0,1,.13+.07*sin(p.t*3)-.22*p.h,()=>{
     P('M-1 -7L4 -15L15 -13L20 -6L19 4L13 7L3 6Z','#79533a');raya(11,-10,11,'#bc885f',2.61);
     P('M0 -10Q3 -13 14 -7Q22 -2 17 7Q8 14 0 2Z','#ede1ba');
     P('M3 -6Q10 -10 15 -2Q17 5 10 7Q1 8 3 -6Z','#5d493a');
     dot(9,0,6.1,'#383342');dot(9,0,4.87,'#141726',steel,.72);
     oval(7,-2,2.07,1.49,'#f8f2d9',null,1,-.41);dot(11,2,1.03,'#88acd4',null);perno(15,6,.83);perno(2,-8,.81)
    })
   })
  })
 });

})();
