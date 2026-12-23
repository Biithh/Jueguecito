/* ASEDIO / Tanda 2. Solo personajes. Canvas 2D, script clásico.
   Fichas.id(ctx, segundos, opciones). Centro (0,0), frente +Y.
   Los gestos son intensidades 0..1. lado = -1 o 1 en el eje X local.
   forma = 'referencia' para las alternativas de vestuario de la guía.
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
 function ficha(draw){return (ctx,t=0,o={})=>{
  const prev=g;g=ctx;g.save();
  try{
   g.lineCap=g.lineJoin='round';
   const paso=o.mueve&&!o.retrato?sin(8*t):0,l=o.lado===-1?-1:1;
   const p={t,l,paso,h:clamp(o.golpe)*(o.largo||1),a:clamp(o.ab),c:clamp(o.c),u:clamp(o.ulti),q:clamp(o.carga),
    ref:o.forma==='referencia',libre:o.sinArma,forma:o.forma};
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
 function estrella(x,y,k){
  at(x,y,k,0,()=>{P('M0 -7L1.7 -2L7 -2L2.8 1.2L4.4 6.1L0 3L-4.4 6.1L-2.8 1.2L-7 -2L-1.7 -2Z',ice,K,.52);brillo('M0 -7V0L-7 -2H-1.7Z')})
 }
 function garra(c,b,h){
  P('M-5 -3Q0 -7 5 -3L5 3L1 7L-4 4L-6 0Z',b);
  for(let i=-1;i<=1;i++)at(i*3.5,1,1,-i*.34,()=>{
   P('M-2 -2Q-1 -4 2 -2L2 4L-.4 9L-.5 4L-2 2Z',c,K,.85);
   T('M-1 0L-.6 3L.2 4',h,.83)
  });
  P('M-4 -1Q-10 -1 -7 7L-5 3L-2 2Z',c,K,.8)
 }
 function mjolnir(){
  bar(0,-7,0,13,3.8,'#743e2d');for(let j=0;j<5;j++)line(-1.6,j*3-3,1.6,j*3-2,ice,.87);
  T('M0 -7Q-8 -14 -6 -5Q-4 -2 0 -7','#a66847',1.45);
  P('M-11 11L-8 8H8L11 11V19L8 22H-8L-11 19Z','#596278');
  P('M-9 10H9V18H-9Z','#aebfd1',K,.64);brillo('M-8 8H8L10 10H-9L-9 18L-11 19V11Z',ice);
  T('M-7 12L-5 14L-7 16M7 12L5 14L7 16M-3 20H7',ice,.78);
  T('M0 16L-2 14L0 12L2 14Z','#7288a3',.78)
 }

 // 01 · Joe Fixit
 function thompson(){
  P('M-3 -5L-5 -14L-1 -16L2 -6Z','#8a452d');
  bar(0,7,0,28,3,'#596778');line(-.8,14,-.8,28,ice,.7);
  for(let i=0;i<5;i++)line(-2.2,12+i*1.6,2.2,12+i*1.6,K,.8);
  P('M-3 26H3V29H-3Z',steel);
  P('M-3 -6H3V11H-3Z','#333545');T('M-1 -5V8',steel,1);
  dot(0,8,6.1,'#202838');dot(0,8,4.4,'#424552','#929aaa',.72);perno(0,8,1.3);
  T('M-5 7Q-4 3 0 3',ice,.74)
 }
 F.vfixit=ficha(p=>{
  const blue='#174460',deep='#10273e',hi='#347393',skin='#a7a399';
  torso(()=>{oval(0,0,25,21,blue)});
  torso(()=>{P('M-15 2L0 21L15 2Z',ice);P('M-5 6H5L3 11L5 16L0 22L-5 16L-3 11Z','#ac372e')});
  torso(()=>{T('M-2 12L-3 15L0 18','#ef7552',1.2)});
  pair(s=>{
   let z=golpe(p,s),f=s===1?p.a:0;
   brazo(21,-5,9.6,2-z*6-f*11+4*p.c-6*p.q,21+3*s*p.paso+4*z+13*f-8*p.u,
    [blue,deep,hi],()=>{
     P('M-7 6L-8 -7L0 -10L8 -6L8 4L5 9Z',blue);
     T('M-6 -6L0 -9L6 -6',hi,1.5);
     T('M0 -7L2 5M4 -5L5 2','#2a5c7d',.8)
    },()=>{
     P('M-6 -11L6 -9L7 -2L-6 0Z',blue);
     T('M-6 -2L6 -3',W,1.7);T('M-5 -9L0 -7L-3 -6M3 -6L6 -7',deep,1.15)
    },()=>{
     if(s<0&&!p.libre&&!p.ref)at(0,0,1.02,-.26*(1-z)+.26*p.q,thompson);
     knuckles(skin,'#666363','#fbf3d9');if(s>0)dot(1.7,2,1.52,'#d7a646',K,.54)
    });
   P('M12 -12L22 -8L17 2L21 5L4 20L12 3Z',blue);
   T('M16 -6L14 3L17 5L8 14',hi,1.1);
   if(s>0)P('M12 12L14 6L15 8L18 6L17 10Z',W,K,.65)
  });
  cab('vfixit',0,-2,1,-.04,()=>{
   P('M-16 -5L-12 11L-6 16H7L13 11L16 -7Z',skin,K,1.45);
   brillo('M-12 5L-7 8L7 6L12 3L9 12L5 15H-5L-9 12Z','#d4ceba');
   sombra('M-16 -5L-11 0L-7 4L-13 3L-9 9L-4 8L-6 15L-12 11Z');
   pair(()=>{P('M1 3L12 -1L10 4L5 5Z',K);brillo('M4 3L10 1L8 3Z','#fff3b4');T('M4 5L9 6L12 4M8 7L10 9','#5c534f',.75)});
   P('M-2 3L-5 6L0 8L4 6L2 3Z','#81786d',K,.71);
   T('M-8 9Q1 13 9 7M-2 13H3',K,1.13);
   at(0,-7,1,.1+.14*p.c,()=>{
    oval(0,0,20,7.3,deep,K,1.47);
    T('M-18 1Q0 11 18 2',hi,1.07);
    P('M-13 0L-11 -12Q-10 -16 -3 -14L2 -13L9 -14Q12 -13 13 0Q2 6 -13 0Z',blue);
    brillo('M-10 -10Q-8 -15 2 -11L8 -12L2 -8Z',hi);
    brillo('M-11 -9L-6 -5L-10 -1L-12 0M11 -10L5 -6L8 1H12Z',deep);
    P('M-13 -4Q0 0 13 -4V0Q1 5 -13 0Z','#263140',K,.81);T('M-10 -2L-4 -.5','#758497',1)
   })
  })
 });
 // 02 · Gwen. Capucha forrada y gesto de ballet.
 function malla(){
  T('M-5 -9Q0 -6 5 -9M-4 -5Q0 -2 5 -5M-4 -1Q0 1 4 -1M-2 -10V0M2 -10L1 0','#62dfef',.7)
 }
 F.vgwen=ficha(p=>{
  const rose='#cc2869',plum='#6b385d',teal='#39e1ee';
  torso(()=>{oval(0,4,16,16,'#202039')});
  pair(s=>{
   const z=golpe(p,s);
   if(!z)at(8,10,1,.22,()=>{
    bar(0,0,0,6,6,'#191a32');oval(0,9,3.3,5,teal);T('M-2 7L2 10L-2 12',W,1)
   });
   brazo(15,-3,6,4-4*p.a-5*p.q+6*z+10*p.u-4*p.c,15+2*s*p.paso-6*z+12*p.a+6*p.c-9*p.u,
    [rose,plum,'#ef4e87'],()=>{
     P('M-6 2Q-8 -9 2 -7Q9 -5 6 6L2 2L0 6Z',W);
     brillo('M1 -6Q9 -3 6 6L2 2Z','#d0c8e0')
    },()=>{
     at(0,-3,.96,0,malla);P('M-5 -10L0 -6L5 -9L4 0L-4 0Z',W);T('M3 -6L2 -2','#bfb7d2',1.49)
    },()=>{
     P('M-4 -2Q1 -6 4 -2L5 2L9 6L7 7L3 5L4 8L2 9L-3 5L-5 0Z',W);
     T('M-2 3L2 6M2 3L4 5','#9d8db2',.83)
    });
   P('M4 13L15 5L11 17Z',W,K,.8)
  });
  cab('vgwen',0,-3,1,-.14*p.l*p.h,()=>{
   P('M-18 3Q-21 -10 -6 -17Q1 -20 9 -15Q20 -8 18 4L15 15L5 19H-7L-17 13Z','#d4d0e7',K,1.43);
   brillo('M-17 1Q-15 -13 0 -17Q9 -17 15 -7L5 -10L-6 -6L-16 8Z');
   pair(()=>{
    P('M1 -7Q16 -9 16 6L12 15L5 17Z',rose,plum,.8);
    T('M10 -4Q15 4 11 15M8 -2L15 10M10 10L15 6M10 4L14 1M9 13L14 12',teal,.68)
   });
   P('M-12 2Q-12 -9 0 -9Q12 -8 12 3L9 11L3 16H-3L-9 11Z',W,plum,.95);
   brillo('M0 -9Q14 -8 12 3L9 11L3 16H-3L4 12L8 7L5 -4Z','#dfd8ec');
   pair(()=>{P('M1.5 6Q4 -.3 10 -.6Q10 10 5 10Z',W,rose,1.44);brillo('M4 7L9 3L7 8L6 9Z','#f3d6e5')});
   T('M-15 0Q0 -20 15 0','#efeafa',2.4)
  });
  if(p.h>0)at(p.l*8,10,1,p.l*(.22-.96*sin(pi*p.h)-.38*p.h),()=>{
   const len=7+12*p.h;bar(0,0,0,len,6+p.h,'#26253c');line(-2,3,-2,len-2,'#55526c',1);g.translate(0,len-19);
   oval(0,19,3.3+1.2*p.h,5+3*p.h,teal);brillo('M-3 16Q0 12 3 16L0 20Z','#c2fbfc');T('M-3 21L3 17M3 21L-3 17',W,1)
  })
 });
 // 03 · Miguel O'Hara
 F.v2099=ficha(p=>{
  const navy='#102972',ink='#0b1842',cobalt='#2356c4',r='#f3162d';
  pair(s=>{
   if(!p.ref)at(8,-7,1,.22+p.a*.81+.055*sin(p.t*4),()=>{
    P('M0 4L0 -21L8 -17L15 -22L16 -11L22 -8L12 6Z','#a61a37','#fa3a3b',1.05);
    T('M4 2L8 -17M7 2L15 -20M0 -11Q6 -8 16 -13','#ff6353',.78)
   })
  });
  torso(()=>{oval(0,2,22,18,navy)});
  pair(s=>{
   const z=golpe(p,s);
   brazo(18,-4,8.2,3+13*p.a-10*z-7*p.q-8*p.c,19+3*s*p.paso+12*z-12*p.a-5*p.u,
    [navy,ink,cobalt],()=>{
     P('M-7 -4L-1 -9Q9 -7 8 6L4 2L3 5L-6 -1Z',r);
     T('M-4 -5L0 -7L5 -4','#ff7971',1.1);
     T('M-2 -4L4 -1L6 2','#a51a37',.9)
    },()=>{
     P('M3 -10L11 -17L13 -28L14 -15L7 -6L13 -10L11 -5L3 0Z',r,K,.93);
     T('M-4 -6L0 -1L6 -5',r,1.52)
    },()=>garra(navy,ink,r));
   P('M1 14L19 2L18 8L6 16L9 20L1 17Z',r,K,.58);
   T('M7 14L17 8',ink,.78)
  });
  torso(()=>{P('M-3 12H3L5 16L0 21L-5 16Z',r);pair(()=>dot(1.6,16,.85,ink,null))});
  cab('v2099',0,-4,1,0,()=>{
   P('M-14 -1Q-15 -15 0 -16Q15 -15 14 -1L12 8L6 16H-6L-12 8Z',navy,K,1.56);
   brillo('M-14 -1Q-13 -15 1 -15L-6 -11L-8 -4L-2 0L-10 0Z',cobalt);
   sombra('M2 -15L12 -10L14 -1L11 9L6 16L0 16L6 8L4 0Z');
   pair(()=>{
    P('M1 6Q3 -1 13 -10L12 -5L14 -6L11 7H8L3 14L5 4Z',r,K,.6);
    brillo('M4 4L11 -3L10 5L7 5L5 9L6 4Z',ink);
    T('M4 1L11 -6','#ff6056',.85)
   })
  })
 });
 // 04 · Traje negro de Peter
 F.vsimbionte=ficha(p=>{
  const b='#101728',m='#21324c',h='#587e9d',iv='#d6f1ff';
  torso(()=>{oval(0,2,22,21,b)});
  pair(s=>{
   const z=golpe(p,s);
   brazo(18,-5,7.8,4-12*p.c+9*p.u-6*p.q-10*z,21+3*s*p.paso+13*z+8*p.a-8*p.u,
    [b,K,m],()=>{
     oval(0,1,7.9,9,b);brillo('M-6 0Q-5 -9 3 -6L-1 -4Z',h);T('M3 -5L6 0',m,1.2)
    },()=>{
     P('M-5 0L-6 -10L-3 -13L6 -9L5 0Z',b);T('M-4 -9L-3 -5',h,1.7);
     P('M-3 -4L-3 -9L2 -8L2 -4Z',iv,K,.5)
    },()=>p.a||p.u?garra(b,K,h):knuckles(b,K,h));
   T('M3 13L14 8L21 2M5 15L16 11L21 7M5 17L15 15L20 12M4 19L13 18L16 20',iv,1.65)
  });
  torso(()=>{oval(0,17,5.7,6.8,iv,K,.72);oval(0,11,4,3,W,null)});
  cab('vsimbionte',0,-5,1.02,-.07*p.a,()=>{
   P('M-15 -2Q-15 -16 0 -16Q15 -16 15 -2L13 7L6 16L0 18L-6 16L-13 7Z','#090e1b',K,1.64);
   brillo('M-14 3Q-18 -14 0 -15L6 -12L0 -11L-5 -7L-3 -9L-9 -5Z',m);
   T('M-12 -5Q-10 -12 -3 -13',h,1.63);T('M8 -11Q14 -7 13 -2',m,1.4);
   pair(()=>{P('M1 7Q4 1 13 -4Q13 8 6 11Q2 12 1 7Z',iv,K,1.05);brillo('M3 6L11 0L7 6L4 9Z');T('M12 8L7 14',m,1.1)})
  })
 });
 // 05 · Capitán digno. Su lado anatómico izquierdo lleva el escudo.
 function escudo(entero){
  const corte='M-17 0A17 17 0 1 1 16 6L11 5L12 9L5 8L2 12L-3 9L-6 14L-9 10L-15 9Z';
  g.save();
  if(!entero){P(corte,steel,K,1.66);g.clip(cache.get(corte))}
  dot(0,0,16.9,'#932539',K,1.44);dot(0,0,13.4,'#b3c0cc',K,.71);dot(0,0,10.5,'#b62b36',K,.7);
  dot(0,0,7.3,'#284984',K,.75);estrella(0,0,.91);
  brillo('M-15 -6Q-10 -17 1 -16L-5 -11L-13 2Z','#ffffff33');
  T('M-15 -4Q-12 -13 -4 -15','#ffb3a4',.85);
  T('M6 -11L10 -6M10 -4L13 0M-14 3L-9 1',ice,.7);
  g.restore();if(!entero)T('M16 6L11 5L12 9L5 8L2 12L-3 9L-6 14L-9 10L-15 9',ice,1.2)
 }
 F.vcapidigno=ficha(p=>{
  const blue='#284775',low='#162840',trim='#6888a8';
  torso(()=>{oval(0,1,20,19,blue)});
  torso(()=>{T('M-11 15H11','#933435',4);T('M-7 14V17M7 14V17',ice,2.36)});
  pair(s=>{
   let z=golpe(p,s),shield=s>0,join=shield?9:15;
   brazo(18,-4,7.4,3+2*p.q-8*z-join*p.a-(shield?9:0)*p.c,19+3*s*p.paso+11*z+5*p.a+(shield?4:-15)*p.u,
    [blue,low,trim],()=>{
     P('M-6 3L-6 -5L-1 -8Q7 -8 8 3L4 2L5 5L-3 1Z',blue);
     T('M-4 -5L0 -7L6 -4',trim,1.63);T('M-2 -3L-1 -1L0 -4L2 -2',low,1.1);T('M-4 4L6 7','#8d2a39',2.14)
    },()=>{
     P('M-5 -9H6L5 0L-5 0Z','#743e32');T('M-5 -7L5 -6M-4 -3H3','#c27c55',1)
    },()=>{
     if(!shield&&!p.libre)at(0,0,1.03,-.52+1.6*p.a+.52*z-1.18*p.u,mjolnir);
     knuckles('#8d5342','#522932','#d39a6f')
    })
  });
  estrella(0,-14.4,.62);
  cab('vcapidigno',0,-3,1,0,()=>{
   craneo(blue,undefined,trim);
   P('M-11.6 8.4L-4.4 9.6L0 7.6L4.4 9.6L11.6 8.4Q10.6 13.6 4.8 16.2H-4.8Q-10.6 13.6 -11.6 8.4Z','#dfa07a');
   brillo('M5 9.6L11.4 8.6Q10.4 13.6 4.6 16H0Q6 13.4 5 9.6Z','#ac6352');T('M-3.8 13.3L0 12.6L4 13.3',K,1.2);
   pair(()=>{P('M1.4 7.6L11 3.6Q11.2 7.4 8 8.4L4.4 8.6Z',W,K,.9);dot(6.4,6.7,1.6,blue,K,.55);P('M13 -3L19.4 -8L17.6 -1L14.4 3Z',steel,K,.9);T('M14.4 -2L17.4 -5',W,1)});
   T('M-4 1.4L0 -11.4L4 1.4M-2.6 -2.6H2.6',ice,2.5)
  });
  if(!p.libre)at(21-8*golpe(p,1)-9*p.a-9*p.c,15+3*p.paso+11*golpe(p,1)+5*p.a+4*p.u,.94,.33-.73*p.a,()=>escudo(p.ref))
 });
 // 06 · Rey Thor
 function hacha(){
  bar(0,-15,0,23,3.8,'#6e3e32');T('M-1 -14V21','#d2995c',1);
  for(let i=0;i<5;i++)line(-2,-11+i*3,2,-10+i*3,steel,1);
  P('M-7 12L1 10Q11 10 16 4Q22 17 14 29Q11 19 1 19L-5 21Z','#52657d');
  P('M16 4Q22 16 14 29L13 24Q17 16 13 8Z',ice,K,.7);
  P('M-3 10H4V20H-3Z','#af7a41');perno(0,15,1.34);
  T('M6 12L11 16L7 17L10 11',ice,.72);T('M-6 13L-3 12',W,1.12)
 }
 function necro(){
  bar(0,-8,0,9,3,'#3c334d');
  P('M-8 1L0 5L8 0L4 9L5 25L0 42L-5 27L-4 10Z','#1d162b',K,1.5);
  T('M6 4L3 10L4 26L0 39','#967d9f',.97);T('M-3 7L0 15L2 10L0 23','#932545',1.33)
 }
 F.vreythor=ficha(p=>{
  at(0,-5,1,.093*sin(3*p.t)+.18*p.a,()=>{
   P('M-19 9L-26 -21L-10 -18L-2 -24L18 -22L29 -28L22 -8L16 8Z','#752f35');
   brillo('M-22 -19L-8 -14L3 -21L-4 -8ZM10 -5L27 -26L20 -6Z','#a04a47');
   T('M-20 -17L-8 -13M12 -19L21 -21','#cd8d69',1)
  });
  torso(()=>{oval(0,0,21,19,'#37323f')});
  pair(s=>{
   const arm=s>0,z=golpe(p,s);
   brazo(19,-4,8.35,3+6*p.a-7*z-5*p.u-4*p.q,19+3*s*p.paso+11*z-7*p.c+3*p.q,
    arm?['#756f7e','#302c3c','#b2b4c3']:['#c48a70','#76444a','#f6c39b'],()=>{
     P('M-8 3L-7 -6Q1 -12 8 -4L9 4L2 8L-4 5Z','#494455');
     T('M-6 -4Q2 -10 6 -4','#afa5a0',1.6);dot(-2,3,3.4,'#282635');perno(-3,2,1.38)
    },()=>{
     if(arm)for(let i=0;i<6;i++)at(0,-2.36*i,1,0,()=>{
      P('M-6 -3Q0 0 6 -3V0Q1 3 -6 0Z','#777887',K,.69);T('M-4 -1L0 0',ice,.72)
     });
     else{P('M-5 -8L5 -6L5 0H-5Z','#301f28');T('M-5 -6L4 -4','#b4885d',1.28)}
    },()=>{
     if(!p.libre&&(!arm||p.ref)){
      const espada=p.forma==='necroespada'||p.u>.55;
      const escala=arm||p.forma==='necroespada'?1:clamp(Math.abs(p.u-.55)*6);
      at(0,0,.91*escala,-.44+.78*z+.17*p.u,arm?mjolnir:espada?necro:hacha)
     }
     if(arm)knuckles(steel,'#434356',ice);else knuckles('#cf9576','#87493d','#ffcb9c')
    });
   dot(13,11,4,'#5d5967');perno(12,10,1.65)
  });
  cab('vreythor',0,-3,1,.04*p.c,()=>{
   pair(()=>P('M4 -16Q19 -17 18.4 -1Q17.6 8 23 15L14 12L10 18L4 6Z','#bcaea4'));
   craneo('#c68971','#8e5240');
   P('M-11.4 5.4L-1.6 8.6L-4.6 10.6L-9.4 10.2Z',ice,K,.8);dot(-6.2,8.2,1.8,'#47677f',K,.55);T('M-12 4L-1 7.4',W,2);
   T('M-13 -1L13.4 5',K,1.7);P('M1.4 6.4L11.6 3.6Q12.6 9.6 8.4 11.2Q3 11.6 1.4 6.4Z','#1f1b28');T('M4 7L9 5.6','#565263',1.2);
   P('M-15.4 6Q-11 12.4 -5 11.4L0 10L5 11.4Q11 12.4 15.4 6Q16 15 10 20L8.4 17.6L5 25L2.6 21.6L0 28L-3 21.6L-5.6 24L-8.4 17.6L-10.6 20Q-16 15 -15.4 6Z','#e7dfd1');
   T('M-10 13L-7 18M-4 14.4L-3 20M4 14.4L3 21M10 13L7.6 17','#a19396',1.2);T('M-3.4 14.4Q0 13 3.4 14.4',K,1.5);
   pair(()=>{P('M0 -9Q1 -19 9 -18Q19 -15 18 -2Q17 4 20.6 11Q13.6 9 13.4 1Q13 -6 7 -6Q2 -6 0 -9Z','#f0eadf',K,1.2);T('M3 -13Q12 -15 14 -6','#b3a8a4',1.5)})
  })
 });
 // 07 · Mark I
 F.vmark1=ficha(p=>{
  const iron='#9a9289',light='#e8dfcb',dark='#4b4546';
  pair(()=>{
   curve(8,-18,28,-27,24,2,K,5.75);curve(8,-18,28,-27,24,2,'#766d66',3.31);
   for(let j=0;j<4;j++)line(10+2*j,-20,11+2*j,-17,light,1.05)
  });
  torso(()=>{oval(0,0,23,22,iron,K,1.49)});
  torso(()=>{brillo('M-21 -2Q-22 11 -10 18L-6 10L0 19L16 11L17 2L22 -1Q22 21 0 22Q-20 21 -21 -2Z',dark)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(20,-4,9,3+6*p.u-9*z-7*p.q-2*p.a,21+3*s*p.paso+14*z+6*p.a-5*p.u,
    [iron,dark,light],()=>{
     P('M-6 7L-8 -4Q-4 -11 4 -8L8 -3L8 4L5 8Z',iron);
     brillo('M-7 -3Q-2 -10 4 -7L6 -4L1 -5L-4 0Z',light);sombra('M7 -3L8 4L5 8L0 7L4 3Z');
     T('M-6 4L6 5M-4 -4L-1 -5','#554941',.85);perno(4,2)
    },()=>{
     P('M-6 -11L6 -14L7 -2L5 1L-6 1Z',iron);T('M-4 -10L-3 -4',light,1.81);
     T('M-6 -3L6 -4M-6 -1H5',dark,.89);perno(3,-8);
     if(p.c&&s<0)at(5,-16,1,0,()=>{P('M-3 -5H3V5L0 8L-3 5Z',dark);T('M-2 2H2',red,1.23)},p.c)
    },()=>{
     if(p.a>.35){dot(0,0,5,dark);dot(0,1,2.7,'#f9d793');return}
     P('M-6 -2L-2 -5L5 -4L6 2L4 5L-4 5Z',dark);
     for(let j=-1;j<3;j++)at(-1.3+2.6*j,1.4,.91,0,()=>{
      P('M-1.6 -3L1 -4L2 2L1 4L-1 4Z',iron,K,.68);T('M-1 -2H1',light,.82)
     });oval(-4,-2,2.7,2,iron,K,.83,.5)
    });
   perno(10,14);T('M13 8L10 10M13 11L11 12',dark,.63)
  });
  torso(()=>{dot(0,15,6.45,'#676065');dot(0,15,5.35,'#ffd989',dark,.64);dot(-.3,14.7,4.35,'#fffde1',null)});
  cab('vmark1',0,-6,1,-.04,()=>{
   oval(0,0,15.2,17,'#544f50',K,1.37);
   P('M-13 0Q-14 -16 0 -16Q13 -16 13 -1L11 10L7 15H-8L-12 9Z',iron);
   brillo('M-12 2Q-14 -12 -3 -14L-5 -10L-7 9L-4 13H-7L-10 9Z',light);
   brillo('M-4 -7L1 -13L2 -2L1 8L-2 10Z','#cabfac');
   sombra('M5 -14Q15 -11 12 4L10 11L7 15L5 14L8 7Z');
   pair(()=>{P('M3 2L10 .4L9 4L3 5Z',K,K,.68);perno(9,8,.78)});
   T('M-5 10H5',K,1.46);T('M-8 -11L-6 -9L-7 -7M7 -5L4 -1M8 -3L6 -1M-6 5L-5 8',dark,.69);
   T('M-6 -12L-2 -14',W,1.17)
  })
 });
 // 08 · Strange Supremo
 function selloDedos(){
  P('M-4 -2Q0 -4 4 -2L6 6Q5 8 4 7L2 4L0 6L-1 5L-3 10Q-6 11 -5 8L-5 3L-8 5L-9 4L-6 0Z','#e7ac9f',K,.97);
  T('M-1 1L-1 5M2 1L2 4','#904751',.84);dot(1,2,1.12,gold,K,.5)
 }
 F.vstrange=ficha(p=>{
  const vino='#5a1a39',lila='#372043',bronce='#bd733c';
  at(0,-3,1,.08*sin(p.t*3),()=>{
   P('M-13 12L-28 3L-34 -14L-26 -13L-31 -28L-17 -23L-6 -28L7 -24L18 -29L31 -20L28 1L33 8L19 6L9 13Z','#1d142a',K,1.52);
   pair(()=>{
    brillo('M8 -8L13 -23L17 -19L26 -23L19 -11L21 -6L28 -4L16 2Z',lila);
    T('M8 -22L16 -19L26 -23L22 -14M18 -11L24 -6',bronce,.88);
    P('M4 -16Q10 -17 13 -23L11 -16L6 -14Z','#ce5752',K,.69)
   })
  });
  oval(0,2,19,17,lila);pair(s=>{
   const z=golpe(p,s);
   brazo(17,-2,6.71,4+10*p.u-8*p.c-9*z,15+2*s*p.paso+14*z+6*p.a-8*p.u,
    [vino,'#31172d','#a33a4b'],()=>{
     oval(0,0,7,7,vino);T('M-5 -4L-1 -6L4 -3','#d07050',1)
    },()=>{
     P('M-5 -9L5 -7L4 0H-5Z','#431e31');T('M-5 -7L4 -5M-4 -4L4 -2',bronce,1.34)
    },()=>at(0,0,1,.34-.74*p.q,selloDedos));
   P('M9 10L25 -23L20 -6L25 -2L15 -1L13 12L0 17Z',vino);
   T('M22 -17L13 6L1 16',bronce,1.34)
  });
  oval(0,16,5.2,3.54,bronce);oval(0,16,2.61,1.87,'#a8ec9a');
  cab('vstrange',0,-3,1,-.1*p.q,()=>{
   orejas('#e7b6ac','#b97f84');craneo('#e7b6ac','#b97f84');
   pair(()=>{P('M1.5 8.8L11.2 4.6Q11.6 9.6 8.6 10.8L4.2 10.9Z','#4d2638',K,.85);T('M4.4 9.2L9 7.4','#eedcf5',1.7);T('M.9 7.4L12 2.9',K,2)});
   T('M0 9.4L-.8 11.2H.8','#8d5057',1);
   P('M-16.4 8L-18 -3Q-17 -17 -3 -19Q14 -20 17.6 -5L16.4 8L13.8 2.6L11.6 -1.6L7 -4L1.6 1.4L-2 -4L-8 0L-11.6 -1.6L-13.8 2.6Z','#46162d',K,1.4);
   brillo('M-13.4 -5Q-9 -15.4 3 -15.4Q12 -14.6 14 -6Q8 -11.4 1 -10Q-7 -11.4 -13.4 -5Z','#95334a');
   pair(()=>brillo('M14 -4L17 -2.4L16.2 5.4L14.4 1.8Z','#cbb3be'));
   P('M-5.8 13Q0 11 5.8 13L3.4 13.8L3 17L0 20L-3 17L-3.4 13.8Z','#391725',K,.85);T('M-1.8 14.2H1.8','#b97f84',1)
  })
 });
 // 09 · Dios Emperador. La tela enmarca una máscara metálica independiente.
 F.vdoomdios=ficha(p=>{
  const trim=p.ref?'#b4c3ce':'#dbb052',fog='#bbc2ce',gun='#55606d';
  at(0,-6,1,.07*sin(3*p.t)+.13*p.c,()=>{
   P('M-17 11L-30 -4L-26 -21L-32 -28L-14 -24L-7 -26L8 -24L26 -29L23 -21L30 -17L24 9Z',fog,K,1.42);
   brillo('M-25 -5L-28 -26L-8 -21L-19 -13L-19 -20ZM4 -20L24 -27L15 -12L22 -17L25 -10L13 -12Z');
   T('M-28 -27L-14 -22L0 -24L11 -22L24 -27',trim,1.06)
  });
  torso(()=>{oval(0,1,20,19,fog)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(18,-3,7.6,4-11*z-5*p.a-5*p.q+12*p.u,19+3*s*p.paso+11*z+5*p.c-13*p.u,
    ['#eae9ed',fog,W],()=>{
     P('M-7 4L-6 -5L0 -9L7 -5L9 4L2 6Z',gun);
     brillo('M-6 2L-5 -4L0 -7L4 -4L0 -4L-2 2Z',ice);
     T('M-6 4L2 5L8 3',trim,1.44);perno(4,0)
    },()=>{
     P('M-5 -9L4 -13L6 -3L4 0H-5Z',gun);
     brillo('M-4 -8L1 -11L-1 -5L1 -1H-4Z',ice);T('M-5 -1L4 -2',trim,1.44);perno(3,-6)
    },()=>{
     if(z||p.a||p.u)garra(steel,gun,ice);else knuckles(steel,gun,W)
    });
   dot(16,0,4.23,trim);dot(16,0,2.85,gun);perno(15.6,-.6,1.36);
   for(let j=0;j<3;j++)at(4*j,16,1,-.24*j,()=>P('M-1 -2H2V1H-1Z',ice,gun,.54))
  });
  cab('vdoomdios',0,-5,1,0,()=>{
   P('M-17 4Q-16 -10 -4 -16Q0 -19 6 -15Q17 -7 18 7L21 11L12 12L4 17H-6L-16 12L-21 12Z',fog,K,1.45);
   brillo('M-18 10Q-13 -12 0 -16Q9 -12 14 -3Q2 -9 -6 -3Z');
   P('M-14 8Q0 -17 14 8L10 14L0 17L-10 14Z',K);
   P('M-11 2L-6 -4H7L11 3L8 13L4 16H-5L-9 13Z','#525e6b',K,1.02);
   pair(()=>{
    P('M1 3L10 1L9 6L5 7L1 6Z','#15151d',K,.54);
    T('M4 5L8 4','#f8dac0',.79);
    brillo('M3 8L9 6L7 12L5 9Z','#9aa6b2');
    T('M5 10L7 14',K,.87);perno(8,2,.75)
   });
   P('M-1 0L1 0L2 8L-2 9Z','#abb6ba',K,.77);T('M-4 12H4M-2 14H2',K,1.1);
   T('M-13 6Q0 -18 13 6',W,2.6);T('M-12 6Q0 -15 12 6',trim,.97)
  });
  T('M-14 10Q0 22 14 10',W,2)
 });
 // 10 · Reverse Flash
 F.vreverse=ficha(p=>{
  const canary='#ffcc27',light='#fff69f',amber='#be680f',scar='#b41c2a';
  torso(()=>{oval(0,0,18,19,canary)});
  pair(s=>{
   const z=golpe(p,s),run=(p.a+p.u)*s;
   brazo(16,-4,6.9,3-11*z+3*p.c-8*p.q,18+4*s*p.paso+13*z+8*run,
    [canary,amber,light],()=>{
     oval(0,0,6.95,8.05,canary);
     brillo('M-5 1Q-6 -8 3 -6L-2 -4Z',light);
     brillo('M4 -5L7 -1L5 6L3 4L0 8L3 1Z',amber);
     T('M-3 -4L0 -6',W,1.05)
    },()=>{
     P('M-6 -10L0 -6L-1 -9L6 -7L4 0H-4Z',scar);T('M-5 -9L1 -4L0 -7L5 -5','#fa4a2d',1.14)
    },()=>{
     if(z>.16||p.a||p.c)at(.65*sin(49*p.t)*z,0,1,.19,()=>{
      P('M-4 -2L3 -3L4 4L1 11L-2 10L-5 5L-7 2L-4 3Z',scar);
      T('M-1 2L0 8M2 3L1 8','#ff6b40',.94)
     });
     else knuckles(scar,'#681224','#fc5b3e')
    })
  });
  torso(()=>{dot(0,15,6.91,W,scar,1.28)});
  torso(()=>{P('M7 10L1 15L5 15L-6 21L-1 16L-5 16Z',red,'#8e1726',.72)});
  cab('vreverse',0,-6,1,.08*p.a,()=>{
   P('M-14 -1Q-14 -15 0 -15Q14 -15 14 -1L12 9L6 15H-6L-12 9Z',canary,K,1.34);
   brillo('M-12 -1Q-13 -13 1 -14L-5 -10L-6 -5L-9 -7Z',light);
   brillo('M2 -14Q15 -12 13 3L11 7L5 9L1 5L8 -1L9 -6Z',amber);
   P('M-10 7L-4 6L0 4L5 7L10 6L8 12L4 16H-4L-9 12Z','#dd8866');
   P('M-6 9Q0 13 7 8Q1 16 -6 9Z',W,K,.89);
   pair(()=>{
    dot(13,1,2.85,scar);
    P('M12 2L16 -6L17 -3L22 -7L17 2L16 0Z',red,K,.83);
    P('M1 4L7 -1L11 1L10 6L4 7Z','#411923');
    at(.32*sin(37*p.t),0,1,0,()=>{T('M4 4L9 2',red,2.27);T('M5 4L8 3','#ffbd5b',.73)});
    T('M3 0L6 -4',amber,.9)
   })
  })
 });
 // 11 · Superman del Régimen
 F.vinjustice=ficha(p=>{
  const b=p.ref?'#295071':'#1c2b43',h=p.ref?'#78acce':'#475c74',r='#902135',shade='#4e1727';
  at(0,-6,1,.065*sin(3*p.t),()=>{
   P('M-21 9L-28 -26L-20 -23L-6 -27L8 -23L25 -29L27 6L17 9Z',p.ref?'#912536':shade,K,1.39);
   brillo('M-26 -24L-18 -21L-17 -12L-15 -23L-7 -25L-14 -4L-19 -2ZM8 -19L22 -26L17 -8Z',p.ref?'#d1413c':'#802338');
   T('M-20 -18L-18 -5M21 -18L19 -7','#a83a42',1.1)
  });
  torso(()=>{oval(0,1,21,20,b)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(19,-4,7.88,3-11*z+6*p.a-7*p.q-5*p.u,20+3*s*p.paso+12*z-7*p.c+9*p.u,
    [b,'#141a29',h],()=>{
     P('M-8 -3Q-3 -12 6 -6L9 3L2 0L-5 3Z',b);
     brillo('M-6 -3Q-1 -10 6 -4L2 -5L-3 -2Z',h);
     T('M-6 -4L1 -7L5 -6',ice,.84);T('M-4 2L1 0L7 3','#a87c59',1.34)
    },()=>{
     P('M-5 -4L1 -10L6 -6L5 1L-5 0Z',r);T('M-3 -5L1 -8L5 -5','#e08a55',1.18)
    },()=>knuckles(r,shade,'#ec7568'));
   P('M2 10L17 -8L24 -6L14 12L3 16Z',r);
   T('M18 -6L12 8','#ce5d51',1.34)
  });
  at(0,14.4,.9,0,()=>{
   P('M-11 -2L-7 -6H7L11 -2L0 8Z','#c4954d','#64192b',1.69);
   T('M7 -3Q-1 -6 -6 -3Q-9 0 1 0Q8 1 1 4H-3',r,2.38)
  },.62);
  cab('vinjustice',0,-4,1,.09*p.c,()=>{
   pair(()=>P('M13 2L19 0Q18 13 9 19L5 16Z',steel,K,1));
   orejas('#d58e6b','#9a5744');craneo('#d58e6b','#9a5744');
   if(p.ref&&!p.a)ojosF(b,'#211e2c');
   else pair(()=>{P('M1.5 8.7L11.3 4.6Q11.7 9.6 8.6 10.7L4.2 10.9Z','#fa342e',K,.9);T('M4.6 9L9 7.2','#ffd0b0',1.5);T('M.9 7.4L12 3',K,2.1)});
   T('M0 10L-.9 11.6H.9','#8c4537',1);T('M-4 13.7L0 13L4.4 13.6',K,1.4);
   P('M-16.2 6L-18 -4Q-17 -15 -7 -18.6Q6 -21.6 14 -13.6Q18.8 -8 17.4 -2L16.2 6L13.6 -.6L10.4 -5.6Q4 -9 -1 -7.6Q6 -6 4.8 -1Q3.6 3.4 -1 3.6Q1.8 .6 -.4 -2Q-4 -5 -9 -4L-13.4 1Z','#211e2c',K,1.4);
   brillo('M-14 -5Q-12 -13.6 -4 -15.8Q6 -17.6 12 -11Q4 -13.6 -2 -11.4Q-9 -10 -14 -5Z','#514253');T('M-.4 -5.4Q3.4 -4 2.6 -.4','#7d6a7d',1.1)
  });
 });
 // 12 · El Batman que Ríe
 function hoz(){
  bar(0,-7,0,9,3.8,'#443347');
  T('M-2 -4L2 -3M-2 4L2 5',steel,.88);
  P('M-3 6L2 6Q14 15 1 24Q-6 28 -13 24Q4 22 -3 6Z','#626b77');
  brillo('M2 7Q15 19 -8 25Q8 25 6 12Z',ice);
  T('M-7 24Q4 21 1 13','#becbd5',.93);perno(0,8)
 }
 function eslabones(t){
  let x=0,y=0;
  for(let i=0;i<8;i++){
   const a=1.8-i*.66+.19*sin(t*4+i*.52);x+=4*sin(a);y+=4*cos(a);
   at(x,y,1,-a,()=>{
    oval(0,0,i%2?1.8:.94,3.12,null,K,2.1);
    oval(0,0,i%2?1.8:.94,3.12,null,steel,.95)
   })
  }
 }
 F.vbatmanrie=ficha(p=>{
  const leather='#272536',dark='#151421',hi='#504a5d';
  at(0,-4,1,.054*sin(3*p.t),()=>{
   P('M-13 13L-28 -18L-21 -12L-20 -24L-7 -16L5 -25L15 -19L26 -28L21 5L10 14Z',dark);
   T('M-24 -14L-13 0M-16 -19L-5 -9M23 -23L16 -7',hi,1.56)
  });
  torso(()=>{oval(0,2,20,18,leather);T('M-14 11L11 19M-16 14L7 21',hi,1.15)});
  torso(()=>{P('M-4 14L3 15L2 20L-5 18Z',dark,steel,1)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(18,-3,7.37,4-12*z+8*p.c-7*p.q,18+3*s*p.paso+12*z+7*p.a-9*p.u,
    [leather,dark,hi],()=>{
     oval(0,0,7.6,8.2,dark);T('M-5 -5Q0 -9 5 -4',hi,1.58);T('M-5 -5L-2 -6',steel,.81)
    },()=>{
     for(let i=0;i<5;i++)line(-4,-10+i*2,4,-12+i*2,hi,1);
     P('M-6 -5L5 -7L6 -3L-5 -2Z',leather);perno(3,-5,.87)
    },()=>{
     if(!p.libre)at(0,0,.94,-.36+1.01*z,p.ref?()=>eslabones(s+p.t):hoz);
     knuckles('#aaa995','#635a54','#e7e2bb');T('M-3 -1L4 -2',leather,1.44)
    });
   P('M9 -8L21 -15L16 7L11 12Z',leather);T('M13 -7L18 -11L17 -6',hi,1.31)
  });
  cab('vbatmanrie',0,-4,1,-.08-.13*p.u,()=>{
   P('M-14 6L-16 -23L-9 -12Q0 -18 9 -12L16 -23L14 8L7 16H-7Z',dark,K,1.52);
   T('M-14 -17L-12 -6M-7 -11Q2 -16 8 -10',hi,1.42);
   P('M-13 5L13 5L8 16L2 20L-6 18Z','#b3b69e',K,1.02);
   P('M-11 5Q0 10 11 5Q7 17 0 17Q-6 17 -11 5Z','#511625');
   P('M-10 6Q0 9 10 6Q1 14 -10 6ZM-6 13Q0 16 6 13Q0 19 -6 13Z','#efe2a0',K,.71);
   for(let j=-3;j<=3;j++)line(2*j,7-.16*j*j,1.87*j,10-.16*j*j,'#4e3932',.59);
   P('M-16 -4Q0 -9 16 -4L16 6Q0 4 -16 6Z','#62685d',K,1.18);
   T('M-15 -3Q0 -8 15 -3M-15 5Q0 3 15 5','#bbc4ad',.94);
   for(let j=-2;j<=2;j++)at(6.6*j,.4*j*j,1,.68*j,()=>{
    oval(0,0,3.2,2.7,'#37363b',K,.7);
    P('M-2.6 0L0 -10L2.7 0Z','#929990',K,.8);
    brillo('M-2 0L0 -8V0Z','#e7e6cb')
   });
   pair(()=>perno(10,3,.83))
  })
 });
})();