/* ASEDIO / Tanda 6. Solo personajes. Canvas 2D, script clásico.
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
  P('M-4 -4L4 -4L5 2L1 6L-4 4Z',tono);
  for(let n=0;n<4;n++)at((n-1.5)*2.65,1.3,1,-(n-1.2)*.25,()=>{
   P('M-1.5 -1L1 -2L1.7 3L.6 6L-.7 6L-1.5 3Z',c,K,.71);
   T('M-.7 0L-.4 3',luz,.68);
   if(claws)P('M-1 5L1 4L-1 10Z',luz,K,.76)
  },.94-.115*Math.abs(n-1));
  P('M-3 -2Q-8 -3 -8 3L-6 4L-4 2L-1 2Z',c,K,.76)
 }
 const piel=['#ffcb94','#bc7353','#fff0cb'],nieve=[W,'#aea8bd','#ffffff'];
 function puno(pal,abierta){if(abierta)palma(...pal);else knuckles(...pal)}

 const vacio=()=>{};
 function iris(x,y,w,h,c){
  oval(x,y,w,h,c,K,.56);oval(x+.05,y+.27,w*.52,h*.72,K,null);
  dot(x-.26*w,y-.35*h,.31*w,W,null)
 }
 function acero(x,y,r){dot(x,y,r,'#615760');dot(x-.15*r,y-.25*r,.7*r,steel,null);dot(x-.35*r,y-.44*r,.23*r,W,null)}


 function dedo(pal){
  bar(-2,1,-2,11,2.7,pal[0]);knuckles(...pal);line(-2,2,-2,10,pal[0],2.65);
  line(-2.5,6,-2.5,10,pal[2],.59)
 }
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

 // Vegetto
 F.vegetto=ficha(p=>{
  const blue='#103ea6',naranja='#ff8b29';
  torso(()=>{oval(0,-4,18,15,blue)});
  pair(s=>{
   let z=golpe(p,s);
   P('M4 -17L16 -9L18 2L11 5L6 -6Z',naranja);T('M8 -13L14 -4','#ffc46b',1.3);
   brazo(15,-3,7.36,5-14*p.a-9*z+5*p.c,18+3*s*p.paso+14*z+6*p.a-6*p.u,piel,()=>{
    oval(0,0,8.48,8.1,naranja);P('M-8 7L-10 -4L-3 -9L8 -6L4 -1Z',blue);
    T('M-6 2L0 -4L4 -5','#539bff',1.22)
   },()=>{P('M-6 -1L-7 -9L6 -8L5 -2Z',ice);T('M-6 -7L0 -5L4 -6',W,1.3)},()=>{
    if(s===p.l&&(z>.25||p.u>.3))dedo(nieve);else puno(nieve,p.a>.27||p.c>.3)
   })
  });
  // CABEZA vista desde arriba: el pelo ocupa de atrás (y=-18) hasta y=+3 y la cara solo el tercio de delante, con la barbilla en el borde
  cab('vegetto',0,-2,1,-.07*p.a,()=>{
   P('M-14 2L-25 -7L-18 -8L-28 -21L-15 -18L-19 -35L-6 -26L1 -43L9 -27L20 -34L17 -19L28 -20L19 -8L25 -6L14 2Z','#1b111b');
   brillo('M-23 -18L-10 -9L-12 -17L-5 -13L-15 -30L-13 -19ZM2 -38L3 -17L8 -27ZM16 -18L17 -29L11 -17L9 -8L23 -17L13 -12Z','#65303b');
   pair(()=>{oval(14.2,6.4,2.7,3.6,piel[0]);line(15,9,15,11.6,K,1.6);dot(15,13,2.3,gold);dot(14.4,12.3,.74,W,null)});
   P('M-14 0H14L13.6 7Q11.6 13.6 4 16.6H-4Q-11.6 13.6 -13.6 7Z',piel[0]);
   brillo('M9 1H13.4L13 7Q11 13 4 16L8 11Z','#e2936a');
   pair(()=>{
    P('M1.4 9.2L10.8 5.6Q11.4 9.4 9.4 11L4.4 11.4Z',W,K,.75);oval(5.9,9,1.7,2.1,'#2b1a22',null);dot(5.3,8.2,.6,W,null);
    T('M1 8.2L11.6 4.2',K,2)
   });
   P('M-4.6 13.4L.4 14.2L6 12.4Q3.4 16.6 -4.6 13.4Z',W,K,.8);
   P('M-14.6 6.6L-16.8 -6Q-14 -18 0 -18.6Q14 -18 16.8 -6L14.6 6.6L11.8 1.2L9.8 4.4L6.6 -.4L3.6 2.4L1 -1L-6.6 .4L-10 4.8L-12 1.2Z','#20131d');
   brillo('M-14.6 -6Q-12 -15 -2 -16.6Q-8 -11 -9.4 -2L-11.4 1Q-12.4 -4 -14.6 -6ZM5 -16.4Q12 -14 14.4 -7L10.6 -1.6Q10.6 -10 5 -16.4Z','#43222d');
   P('M-7.6 -7Q3 -12 6 -3Q7 4 .4 9.6Q2.4 2.4 -1.4 -.6Q-4 -2.6 -8 -1.6Z','#30171f',K,.9);
   T('M-4.6 -5.6Q2.6 -7.6 3.6 -.4M-12.6 -7Q-9.6 -13.4 -4.4 -14.6','#9a5059',1.35)
  })
 });

 // Beerus
 F.beerus=ficha(p=>{
  const pal=['#a17cbc','#684677','#d2afe0'],azul='#1ba9f1',siesta=p.ref||p.c>.5;
  at(-8,-8,1,.14*sin(3*p.t),()=>{
   T('M0 0Q-31 -2 -22 -21Q-19 -28 -13 -24Q-10 -20 -15 -19',K,5.1);
   T('M0 0Q-31 -2 -22 -21Q-19 -28 -13 -24Q-10 -20 -15 -19',pal[0],3.05)
  });
  torso(()=>{oval(0,5,14,17,azul);P('M-15 -6L-10 15L0 22L10 15L15 -6Z','#272635')});
  pair(s=>{
   let z=golpe(p,s);
   T('M14 2L9 16L1 20',W,1.42);T('M12 0L7 14L3 15',azul,2);
   brazo(13,1,5.06,5-10*p.c-9*z+6*p.u,14+4*s*p.paso+15*z+6*p.a-12*p.u,pal,()=>{
    oval(0,2,6,6,pal[0]);raya(0,6,11,gold,2.33)
   },()=>P('M-5 -2L-6 -8L5 -9L6 -2Z',gold),()=>{
    at(0,0,1.27,0,()=>s===p.l&&!siesta&&p.a<.2?dedo(pal):puno(pal,p.a>.2||p.u>.25))
   })
  });
  torso(()=>{joya(0,17,.92,'#ff912a')});
  cab('beerus',0,-3+(siesta?3:0),1,siesta?.3:.06*sin(p.t*3),()=>{
   pair(s=>at(9,-9,1,.29+.04*s*sin(4*p.t)-.3*p.c,()=>{
    P('M-5 5Q-10 -5 1 -31Q9 -9 5 1L1 6Z',pal[0]);
    brillo('M-3 -1Q-5 -6 1 -22L3 -4L0 1Z',pal[1]);
    T('M-5 -7L-1 -22',pal[2],.97);
    if(s>0)P('M1 -16L5 -17L6 -14L2 -13Z',gold,K,.77)
   }));
   P('M-11 -8Q0 -17 11 -8L14 -1L10 10L4 15H-3L-10 10L-14 -1Z',pal[0]);
   pair(()=>{
    if(siesta)T('M3 4Q6 6 10 2',K,1.12);
    else{P('M2 4L11 0Q9 7 3 6Z','#ffdf36',K,.89);oval(6.6,3.56,.74,1.55,K,null)}
    T('M4 1L8 -2M8 7L10 6',pal[1],1.11)
   });
   P('M-3 8L0 7L3 8L0 10Z',pal[1],K,.84);T('M-5 11Q-2 14 0 11Q3 13 6 9',K,.78)
  })
 });

 // Meruem. Cola articulada de placas alternas, desde la pelvis hasta el aguijón.
 function colaRey(p){
  let x=-6,y=-8,z=p.h;
  for(let i=1;i<=17;i++){
   let f=i/17,b=f*3.86;
   let nx=-20+17*cos(b)+3*sin(3*p.t+b)*f+17*z*f*f,
       ny=-8-28*sin(b)+25*z*f*f;
   let a=Math.atan2(x-nx,ny-y);
   bar(x,y,nx,ny,8.93,i%2?'#23434b':'#739c8c');
   at(nx,ny,1,a,()=>{raya(0,-1,8.85,K,1);raya(-2,-3,2.44,ice,1)});
   x=nx;y=ny;
   if(i===17)at(x,y,1,a,()=>{
    P('M-6 -4L-6 4L-2 9L0 20L2 9L6 4L6 -4Z','#b9dfcd');brillo('M0 -3L5 -3L4 4L1 8Z','#638584');raya(0,5,7,K)
   })
  }
 }
 F.meruem=ficha(p=>{
  const pal=['#cde9ab','#8fa579','#f2ffc5'],mora=['#534078','#291f48','#a486c8'];
  if(p.u>.11||p.ref)pair(()=>at(12,-5,p.ref?1:p.u,.18,()=>{
   P('M0 3Q1 -27 39 -42Q49 -21 19 -3Q34 -9 37 2Q28 12 0 3Z','#92c5bb');
   T('M3 1L37 -39L30 -17L12 -3M10 1L33 1','#305466',1.36)
  }));
  at(0,0,p.l,0,()=>colaRey(p),1);
  torso(()=>{oval(0,0,17,21,'#142733');oval(0,9,10,12,pal[0]);T('M0 12V20M-7 16Q0 14 7 16',pal[1],1.15)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(16,-2,6.34,4+4*z-7*p.c+4*p.u,17+4*p.paso*s+9*p.a-6*z,mora,()=>{
    oval(0,0,7,8,pal[0]);T('M-5 1L-1 -6L4 -4',pal[2],1.35)
   },()=>{oval(0,-5,6.5,8,mora[0]);T('M-4 -5L-3 -10',mora[2],1.34)},()=>{
    s===p.l?dedo(pal):puno(pal,p.a>.3);raya(0,-2,9,'#36534e',2.93)
   })
  });
  cab('meruem',0,-3,1,.08*p.a,()=>{
   cara(pal[0],pal[1]);mirada('#c82a63');T('M-3 11H2',K,1.14);
   pair(()=>{bar(13,2,13,16,1.98,pal[0]);dot(13,16,1.53,'#344442')});
   P('M-17 1Q-15 -15 0 -18Q15 -15 17 1Z','#39655a');
   pair(()=>{
    P('M7 -6L9 -15L13 -12L11 -4Z',mora[0]);T('M9 -11L10 -13',mora[2],1.23);
    T('M4 -9L7 -1',K,1)
   });
   P('M-4 -15Q0 -21 4 -15L3 -4L0 -1L-3 -5Z','#30404c');
   T('M-2 -12H2M-2 -8H2',steel,.92);
   P('M-19 -3L0 0L19 -3L15 2L0 4L-15 2Z','#314b4f');T('M-16 -2L0 1L14 -1','#7ba8a2',1.13)
  })
 });

 // Hisoka
 function corazon(){P('M0 4C-9 -2 -3 -7 0 -3C4 -7 8 -2 0 4Z','#d6284b',null)}
 F.hisoka=ficha(p=>{
  const pal=['#fff0ec','#cdafbe',W],rosa='#d96885',azul='#b2e6fb';
  torso(()=>{oval(0,3,17,19,azul);T('M-10 18Q0 24 11 18','#ffe57b',3.3)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(15,-3,6.6,6-9*z+6*p.a-5*p.c,18+3*s*p.paso+11*z+5*p.a-11*p.u,pal,()=>{
    oval(0,1,9.3,9.1,azul);T('M-6 -4L-3 -6L1 -6',W,1.52);raya(0,7,13,rosa,3)
   },()=>{for(let i=0;i<3;i++)oval(0,-4-i*2.08,5.63,1.95,rosa,K,.66)},()=>{
    if(!p.libre&&s===p.l){
     at(0,6,1.06,-.32+.52*z,()=>{
      P('M-5 -7H5V9H-5Z',W);at(0,1,.87,0,corazon);at(-3,-4,.32,0,corazon);at(3,6,.34,pi,corazon)
     });
     P('M-5 -3Q2 -6 4 -3L5 2L1 3L-2 2L-4 5L-6 4Z',pal[0])
    }else palma(...pal)
   });
   at(7,15,.8,0,()=>{dot(0,-2,2.4,'#402055',null);dot(-2,1,2.4,'#402055',null);dot(2,1,2.4,'#402055',null);raya(0,4,2.45,'#402055',2.24)})
  });
  cab('hisoka',0,-3,1,.17*p.a,()=>{
   craneo(pal[0],pal[1]);
   pair(()=>{P('M1.8 9L11.4 5Q11.4 9.6 8.4 10L4.6 10.2Z',W,K,.8);oval(6.7,8,1.3,1.8,'#ffb024',K,.5);dot(6.7,8.1,.7,K,null);T('M1.2 8L12 3.6',K,1.5);T('M3 3L8 .2L11.6 1.2','#a02a4a',1.4)});
   P('M-9 10.6L-8 12.6H-5.8L-7.4 14L-6.8 16.2L-9 15L-11 16L-10.6 13.8L-12.4 12.4H-10Z','#e43389','#642049',.5);
   P('M9.4 10.6Q12.6 15 9.4 15.6Q6.4 15 9.4 10.6Z','#38c8ce',K,.6);T('M-4 13.2Q1 15.6 6 11.8',K,1.3);
   P('M-16 5L-20 -5L-19 -18L-14 -14Q-19 -27 -8 -30L-8 -23Q-4 -25 -5 -37Q7 -31 8 -22L12 -29Q17 -23 16.4 -15L20 -19Q23.6 -2 16 5L14 -4L-14 -4Z','#483064');
   P('M-15.4 0Q-15 -9 -14 -20L-8.6 -15Q-10 -25 -4 -30L0 -22L0 -32Q8 -26 10 -16L14 -21L15 -11L18.4 -13Q19.4 -4 15.4 0Q13 -5.4 8 -5Q3 -4 0 -.6Q-3.4 -5.4 -9 -5Q-13.4 -4.6 -15.4 0Z','#dc3459',K,1.35);
   T('M-10 -7Q-10 -14 -11.4 -16M-3 -6Q-5 -16 -4 -22M4 -7Q5 -16 2.6 -23M10 -8Q12 -13 13 -16','#ff8a93',1.5)
  })
 });

 function nube(x,y,k){
  at(x,y,k,0,()=>{
   P('M-8 3Q-11 0 -7 -2Q-8 -6 -3 -5Q0 -10 3 -5Q10 -6 8 0L9 3Z','#bb243e',W,1.16);
   T('M-1 -5Q-4 0 0 0L1 -2',W,.94)
  })
 }
 F.pain=ficha(p=>{
  const pal=['#2d2c3c','#161622','#56596a'],skin=['#efc1a0','#b77e67','#ffe4c7'];
  capa(p,21,19,pal[0],pal[1],pal[2]);oval(0,1,19,20,pal[0]);
  pair(s=>{
   let z=golpe(p,s);
   brazo(16,-4,7.53,5-9*z+8*p.u+3*p.c,18+14*z+6*p.a+2*p.paso*s-7*p.u,pal,()=>{
    oval(0,2,8,9,pal[0]);nube(2,0,.62)
   },()=>{
    P('M-6 -12L-9 -2Q0 3 9 -2L6 -11Z',pal[0]);oval(0,-2,8.48,3.79,'#781b31');
   },()=>{
    let arma=s===p.l&&!p.libre&&p.a+p.u<.3;
    if(arma)at(0,0,1,-.19+.57*z,()=>{
     P('M-2 -10H2V21L0 27L-2 21Z','#20212b');line(-1,4,-1,20,'#727587',.81)
    });
    puno(skin,!arma);
    for(let i=0;i<3;i++)dot(i*2-2,-1,.71,K,null)
   })
  });
  torso(()=>{P('M-15 -1L-14 14L0 21L14 12L16 -1Z',pal[1])});
  cab('pain',0,-3,1,-.065*p.a,()=>{
   orejas(skin[0],skin[1],6);craneo(skin[0],skin[1]);
   pair(()=>{
    P('M1.3 8Q5.8 3.6 11.6 6Q12 10.4 7.6 11.4Q2.8 11.6 1.3 8Z',W,K,.9);
    dot(6.6,7.9,3.1,'#b795d8',K,.7);dot(6.6,7.9,1.95,null,K,.6);dot(6.6,7.9,.9,K,null);dot(5.3,6.6,.7,W,null);
    T('M1 7.4Q5.8 2.8 12 5.4',K,1.5);
    for(let j=0;j<3;j++){dot(1.3+.25*j,9.8+j*1.35,.72,K,null);dot(17,3.2+j*2.6,1.05,K,null)}
    dot(2.6,15.4,.72,K,null)
   });
   T('M-3 14H3',K,1.15);
   P('M-16.8 -3L-22.6 -2.4L-18.4 -7.6L-24.6 -12L-17.4 -13L-20.4 -20.4L-12.8 -17.8L-12 -25.4L-6 -20.4L-2 -27.6L1.8 -20.8L8 -26.4L9.2 -19.4L16.6 -22.4L15.4 -15.2L23.6 -15L18.4 -8.6L23.4 -3.4L16.9 -4.4Q0 .8 -16.9 -4.4Z','#e76f21',K,1.45);
   brillo('M-17.6 -6L-10.6 -10.4L-17 -15.4L-8 -13L-9.4 -20L-2 -14.6L.4 -21L4 -13.6L9.6 -18L10 -11.4L17.4 -12L12.6 -7Q0 -3.6 -17.6 -6Z','#ffa943');
   P('M-16.9 -6.6Q0 -1.4 16.9 -6.6L16.6 -.6Q0 4.6 -16.6 -.6Z','#252431');
   P('M-10.6 -4.6Q0 -2.6 10.6 -4.6V.8Q0 2.8 -10.6 .8Z',steel,K,.95);brillo('M-9.6 -3.6Q-5 -2.8 0 -2.6V-1.2Q-5 -1.4 -9.6 -2.2Z');
   for(let j=-1;j<3;j++)line(3.2*j-1.6,-2.2,3.2*j-1.6,.8,K,1.1);T('M-9 .2Q0 -1.6 9 -2.4',K,1.3)
  });
  P('M-16 8Q-9 14.8 0 14.4Q9 14.8 16 8L14 14.6Q0 20 -14 14.6Z',pal[0]);T('M-13.6 10.8Q-6 15.6 0 15.4Q6 15.6 13.6 10.8','#a12338',1.3);
 });

 // Alucard de Castlevania, con la espada fina de la referencia.
 function florete(){
  bar(0,-8,0,7,3.1,'#563c28');P('M-2 7H2L0 46Z',ice,K,.86);
  line(-.58,8,0,39,W,.95);oval(0,6,7,1.86,gold);dot(0,-7,2.57,gold);
  T('M-5 6Q-10 -4 -1 -5',gold,1.66)
 }
 F.alucard=ficha(p=>{
  const pal=['#26232b','#100f1b','#736562'],rubio='#f5dfb3';
  capa(p,29+7*p.u,37,pal[0],'#151421','#dfa54f');
  pair(s=>{
   at(7,-7,1,.1*sin(3*p.t+s)+.21*p.a,()=>{
    P('M-4 7Q-8 -21 5 -32L3 -28Q14 -32 18 -25Q11 -27 19 -19Q28 -10 23 3Q20 -13 17 -13Q26 -4 15 9L15 -1L9 9Z',rubio);
    T('M8 -8Q17 -22 14 -24M13 1Q20 -9 16 -16','#c19762',1.73);T('M6 -11Q8 -20 13 -24M18 -17L21 -13',W,1.64)
   })
  });
  torso(()=>{P('M-16 -5Q-27 -25 -13 -30L-11 -27Q-7 -38 6 -34L4 -30Q15 -37 18 -25L16 -4Z',rubio,null)});
  torso(()=>{T('M-9 -24Q-7 -32 0 -32L-3 -28M-4 -21L-2 -26M4 -24L9 -28',W,1.7)});
  torso(()=>{oval(0,2,18,19,pal[1]);P('M-6 7H6L0 23Z',W)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(17,-4,6.87,4-11*z+8*p.c,18+3*p.paso*s+15*z+5*p.a-9*p.u,pal,()=>{
    P('M-8 0L-3 -11L7 -4L8 4L0 8Z',pal[0]);T('M-4 -9L6 -3L1 -2',ice,1.25)
   },()=>{
    P('M-6 -3L-7 -10L6 -11L6 -3Z',pal[1]);for(let j=-1;j<=1;j++)line(j*4,-9,j*3,-4,gold,1)
   },()=>{
    if(s===p.l&&!p.libre)at(0,0,1,-.43+.75*z,florete);
    puno(pal,s!==p.l&&p.c>.21)
   });
   P('M5 19L10 3L17 -5L13 14Z',pal[0],gold,.88);
   for(let j=0;j<3;j++)dot(9+j,15-3*j,1.08,gold,null)
  });
  cab('alucard',0,-3,1,.08*sin(4*p.t),()=>{
   craneo('#fff0d9','#d8b29c');ojosF('#cca042','#9a7242');T('M0 10.4L-.8 11.9H.8','#a87c68',1);T('M-3 13.8Q0 13 3.4 13.6','#68413c',1.2);
   pair(()=>{
    P('M-.4 -5Q1 -20 11 -19Q22 -14 18.4 1Q17 9 23.6 15Q13 15.4 13.6 6Q14.4 -2 8.6 -3.4Q3 -3 -.4 -5Z',rubio,K,1.4);
    T('M3 -9Q8 -17 14 -13Q18 -8 16.4 -2',W,1.8);T('M8 -7Q16 -6 15.6 4Q15 10 18 13','#bc985e',1.3)
   });
   P('M-3.4 -7Q-9 -4 -7 1.4L-9.6 5.4Q-13 1.6 -11 -4Z',rubio,K,1)
  })
 },-1);

 // Guts. El brazo libre conserva las placas incluso al retirar el espadón.
 function matadragones(){
  bar(0,-14,0,9,4.2,'#947866');
  T('M-2 -13L2 -12M-2 -9L2 -8M-2 -5L2 -4',ice,1.03);
  P('M-3 -16H3V-12H-3Z',steel);
  P('M-10 7L10 7L9 52L0 62L-9 52Z','#81848e',K,1.58);
  P('M-7 9H8L7 51L0 58L-6 51Z','#282732',K,.71);
  brillo('M-9 9L-7 8L-6 51L0 60L-8 52Z',ice);
  P('M-7 6H7L5 12L1 15L-5 13Z','#515565');perno(0,10,1.72)
 }
 function coraza(){
  P('M-9 -5L4 -10L10 -3L8 4L0 8L-8 6Z','#545966');
  P('M-7 -3L5 -8L9 -2L0 2Z','#828a96');T('M-5 -3L5 -7M-6 1L0 5L7 1',ice,1.06)
 }
 F.guts=ficha(p=>{
  const hierro=['#626574','#262733','#bdc8ce'],lobo=p.ref||p.u>.43;
  capa(p,27,34,'#34303a','#1d1b25','#66616a');oval(0,1,20,20,'#33313a');
  torso(()=>{bar(16,0,-8,17,5,'#8e5c3c')});
  for(let i=0;i<4;i++)line(-8+4*i,15-3*i,-5+4*i,19-3*i,gold,1.12);
  pair(s=>{
   let z=golpe(p,s),esp=s===p.l;
   brazo(18,-3,8.2,5-10*z-7*p.a,18+3*p.paso*s+12*z+(esp?-6:11)*p.a+5*p.c,esp&&!lobo?piel:hierro,()=>{
    if(!esp||lobo)coraza();else{oval(0,2,7,8,piel[0]);raya(0,5,12,'#603828',2.26);perno(1,5)}
   },()=>{
    if(esp&&!lobo){for(let j=1;j<=4;j++)line(-5,-j*2,5,1-j*2,'#dcc5a4',2.13)}
    else{for(let i=0;i<3;i++)at(0,-10+i*3,.74,0,coraza)}
   },()=>{
    if(esp&&!p.libre)at(0,0,.91,-.44+1.12*z,matadragones);
    if(!esp&&p.a>.3){acero(0,3,6.45);dot(0,3,4,K);return}
    if(!esp&&p.c>.32&&!p.libre){bar(0,-8,0,17,5.2,'#64452c');T('M-14 3Q0 15 14 3',K,3.8);T('M-14 3Q0 15 14 3',steel,1.8);T('M-14 3L0 -6L14 3',ice,.74)}
    knuckles(...(esp&&!lobo?['#cfbda3','#836756','#ffefcc']:hierro))
   })
  });
  cab('guts',0,-3,1,.04*p.paso,()=>{
   if(lobo){
    P('M-12 10L-16 -2L-15 -19L-7 -12L0 -16L7 -12L16 -20L15 0L9 12L0 19Z','#242432');
    pair(()=>{
     P('M2 5L13 -4L10 5L6 8Z',red);
     T('M1 2L8 -6L12 -8M2 10L7 7L5 14','#777689',1.22);
     for(let i=1;i<=3;i++)at(2*i,14-i,.8,0,()=>P('M-1 0H1L0 4Z',ice,null))
    });return
   }
   orejas('#e7a97b','#a15c41');craneo('#e7a97b','#a15c41');
   P('M-11.3 4.6L-1.5 8.7Q-2.3 10.5 -4.4 10.9L-8.8 10.7Q-11.9 9.4 -11.3 4.6Z',W,K,.85);oval(-6.1,8,1.9,2.4,'#5a3b2c',K,.5);dot(-6.1,8.3,1,K,null);dot(-6.8,7.1,.65,W,null);
   T('M-12 3L-.9 7.5M12 3L.9 7.5','#1b1922',2.3);T('M3 9.4Q7.4 11 11.4 8',K,1.7);T('M6 1L9.4 14','#894935',1.4);
   T('M-5 11.6L5 10.6','#b5674c',1.5);T('M-4 14L4.4 13.4',K,1.5);
   P('M-16 6L-21.6 -7L-16.6 -6.4L-19.6 -17.4L-11.4 -15L-10 -22.6L-3 -18L2 -24.6L5 -18L13.4 -22.6L12.8 -15.4L21.6 -16.4L17.4 -9.6L22.6 -8.4L16 6L13.6 -1.8L9.8 2L7.4 -5L2.4 4L-1 -4L-6.4 2.6L-9.8 -4L-13 1Z','#1b1922',K,1.4);
   T('M-15.6 -11L-10.6 -8M-8 -17.6L-6 -11M2.4 -19L2 -11.6M11.4 -17.6L8.6 -11.4M17 -12.4L12.6 -8M-6.4 -1L-7 -6M2.6 0L2 -6','#555764',1.5)
  })
 },-1);

 function trenza(p,c,low,hi,l){
  at(0,-10,1,.14*sin(p.t*3)+.19*p.paso,()=>{
   for(let i=0;i<l;i++){
    let u=i/(l-1),x=9*u*sin(2+p.t*2+u),y=-5*i;
    at(x,y,1-.42*u,i%2?.54:-.54,()=>{
     oval(0,0,5,6,c);T('M-4 0Q-1 4 3 3',low,1.22);T('M-3 -2L0 -4',hi,1.18)
    })
   }
   at(9*sin(3+p.t*2),-5*l+2,1,0,()=>{P('M-2 1L-4 -7L1 -5L3 -8L2 1Z',c);raya(0,0,5,K,2.2)})
  })
 }
 F.edward=ficha(p=>{
  const rojo=['#bd3540','#6c202c','#fa7668'],metal=['#8594a6','#414758','#dde5ed'];
  capa(p,24,28,...rojo);trenza(p,'#f3bf4b','#b5722d','#ffec99',7);
  torso(()=>{oval(0,3,17,17,'#171922')});
  pair(s=>{
   let z=golpe(p,s),auto=s===p.l;
   brazo(16,-3,6.91,5-9*z-15*p.a,18+3*p.paso*s+13*z+6*p.a-5*p.u,auto?metal:rojo,()=>{
    if(auto){coraza();perno(3,3,1.44)}
    else {oval(0,1,8,7.7,rojo[0]);T('M-5 -4L2 -5L-3 2',rojo[2],1.21)}
   },()=>{
    if(auto){
     P('M-6 -2L-7 -13L3 -15L7 -9L6 -1Z',metal[0]);T('M-4 -11L-2 -3M1 -13L4 -6',ice,1.31);perno(3,-9)
    }else raya(0,-4,12,rojo[1],3)
   },()=>{
    if(auto&&!p.libre&&p.a<.42&&!p.ref){
     at(0,0,1,-.28+.67*z,()=>{
      P('M3 -12L8 -10L7 3L1 33L-3 27L-2 4Z',steel);
      brillo('M6 -8L6 2L1 31L1 20Z',W);T('M-1 24L3 5','#4f5c70',1.54)
     })
    }
    puno(auto?metal:nieve,p.c>.22||p.u>.21);
    if(auto)for(let j=-1;j<2;j++)perno(j*2.88,1,.96)
   })
  });
  cab('edward',0,-2,1,.05*p.paso,()=>{
   craneo('#ffd0a6','#d88758');ojosF('#d7971b','#a8761f');T('M0 10.4L-.8 11.8H.8','#b9693f',1);T('M-3.4 13.8L3.6 13.3',K,1.3);
   T('M0 -16Q-1 -28 -12 -25',K,3.8);T('M0 -16Q-1 -28 -12 -25','#f3be3e',1.9);
   P('M-15.8 13L-18.2 -4Q-16 -18.6 -1 -18.6Q14 -19.6 18.2 -5L15.8 13L13 2L9 -5.6L5.6 3.4L1.6 -8L-1 -8.6L-6.6 2.6L-8.6 -4.6L-13 3Z','#f3c14d',K,1.4);
   brillo('M6 -3L9.6 -13L15.6 -5L15 5L10 -8ZM-7 -3L-3 -12L-1.6 -10Z','#c98a2c');T('M-14.4 -4Q-12 -14 -3 -15.4M3 -15.6Q11 -14.6 14 -8','#fff3b1',2)
  })
 },-1);

 F.makima=ficha(p=>{
  const pelo='#cf5446',pal=['#f8f3e8','#adaeb0',W],pielM=['#ffe0d2','#d49c90',W];
  trenza(p,pelo,'#872f32','#f88564',7);
  torso(()=>{oval(0,2,16,19,pal[0]);P('M-4 9H4L2 14L4 20L0 23L-4 20L-2 14Z','#273339')});
  pair(s=>{
   const z=golpe(p,s);
   brazo(14,-2,6.2,6-12*z-15*p.u+6*p.c,17+12*z+4*p.a+6*p.u+3*s*p.paso,pal,()=>{
    oval(0,0,7.4,8,pal[0]);T('M4 5L-3 -2L3 0',pal[1],.97)
   },()=>{P('M-6 0L-7 -6H6L5 0Z',pal[0]);perno(3,-3)},()=>{
    if(s===p.l&&p.u<.25&&p.a<.56){
     at(0,2,1.14,-.16+.26*z,()=>{bar(-2,1,-8,2,2.95,pielM[0]);dedo(pielM)})
    }else at(0,1,1,.94*p.u,()=>puno(pielM,p.a>.2||p.u>.22))
   })
  });
  cab('makima',0,-3,1,-.12*p.a,()=>{
   craneo(pielM[0],pielM[1]);
   pair(()=>{
    P('M1.7 8Q5.6 3.8 11 6.2Q11.7 10.3 7.4 11.1Q2.7 11.3 1.7 8Z',W,K,.8);
    dot(6.5,7.8,2.95,'#ffcb57',K,.55);dot(6.5,7.8,1.8,null,'#a54519',.75);dot(6.5,7.8,.8,'#a54519',null);dot(5.4,6.8,.6,W,null);T('M1.5 7.4Q5.6 3 11.6 5.7',K,1.4)
   });
   T('M-3.4 13.2Q.6 15 5 12.4','#9c4a49',1.2);
   P('M-15.6 15Q-20.6 -2 -15.4 -12Q-8 -20.4 0 -19.4Q12 -20.4 16.8 -10Q19.4 0 15.6 15Q15 6 12.6 .4L9 3L7 -2L3 4.4L-1 -1L-5 3.6L-8 -2L-12.4 3Q-15 7 -15.6 15Z',pelo,K,1.4);
   T('M-14 -5Q-11 -14 -3 -15.6M-5 -1L-3.4 -7M3 0L2.6 -6M9 -.6L7.6 -6M12 -11Q15 -7 15.4 -2','#fa8b6a',1.5)
  })
 });

 // Escanor. La forma nocturna también admite las poses de ataque.
 function rhitta(){
  bar(0,-11,0,29,3.54,'#ce8726');
  P('M-3 -8Q-15 0 -4 9L-8 9L-13 3L-16 0L-13 -2L-10 -9Z',gold);
  P('M-3 21L-9 24L-7 27L-3 26L0 39L4 29L15 34L16 21L4 25L3 14Z',gold);
  P('M8 9Q32 25 7 45Q17 27 8 9Z','#acb4c3',K,1.34);
  brillo('M10 12Q30 25 10 41L18 26Z',W);
  T('M0 19L4 27L13 28M0 35L1 29','#9b5725',1.22);joya(1,26,1,'#ffb532')
 }
 F.escanor=ficha(p=>{
  const noche=p.forma==='noche'||p.ref,camisa=['#fffcf3','#b2acac',W],pelo='#b86628';
  at(0,0,noche?.86:1+.08*p.u,0,()=>{
   if(noche){
    oval(0,2,16,19,'#38482a');P('M-9 4L9 4L0 20Z',W);
    P('M0 14L-7 11L-6 18L0 16L7 18L7 11Z','#b63036');dot(0,15,2,'#9b2131')
   }else{
    oval(0,2,21,21,piel[0]);
    pair(()=>{
     oval(8,7,10,9,piel[0],'#9c6245',.9);
     T('M1 17L6 16L10 17','#a4674e',.86)
    });
    T('M-12 17Q0 24 12 17','#49332a',3.24);dot(0,20,2.1,gold)
   }
   pair(s=>{
    let z=golpe(p,s),conHacha=s===p.l&&!p.libre&&p.u<.52;
    brazo(noche?14:21,-3,noche?6:9.96,5-9*z+(s===p.l?4:-6)*p.c,18+3*s*p.paso+11*z+5*p.a-5*p.c,noche?camisa:piel,()=>{
     if(noche)oval(0,0,7,7,W);
     else{oval(0,0,9,9,piel[0]);T('M-7 -3L-4 -6L1 -7',piel[2],1.46);T('M0 8L4 6L6 2',piel[1],1)}
    },()=>{
     if(noche)raya(0,-4,12,ice,3.42);
     else{oval(0,-6,6.86,7.85,piel[0],'#995d42',.91);T('M4 -9L3 -4',piel[1],1)}
    },()=>{
     if(conHacha)at(0,0,noche?1.12:.9,-.31+.93*z,rhitta);
     puno(piel,!conHacha&&(p.u>.3||p.a>.2))
    })
   });
   cab('escanor',0,-6,1,.12*p.c,()=>{
    orejas(piel[0],'#a4674e');craneo(piel[0],'#d99060');
    pair(()=>{
     if(noche){P('M1.7 8Q5.6 3.6 11 6.2Q11.7 10.3 7.4 11.1Q2.7 11.3 1.7 8Z',W,K,.8);dot(6.4,8,1.8,'#5295ae',K,.5);dot(6.4,8.2,.9,K,null);T('M2 3.4Q6 0 10.6 3.4',pelo,1.9);dot(6.4,7.8,5.6,null,'#513833',1.4)}
     P('M0 10.8Q4 8.6 8.6 11.6Q13 14 16.4 8.6Q17.6 18.4 7.4 16.6L0 13.6Z',pelo,K,1);T('M1.4 12Q5 11 9 13.6Q12.6 15 14.6 13','#ffad54',1.1)
    });
    if(!noche)ojosF('#5295ae',pelo);else raya(0,7.6,1.8,'#513833',1.3);
    P('M-16 4L-18 -5Q-17 -16 -7 -18.8L-9 -21.6Q8 -23 15 -13.6Q19.6 -6 16 4L13.6 -3Q11 -7 4 -6.4Q-2 -9.4 -8 -6.4Q-12.4 -5 -13.6 -1Z',pelo,K,1.4);
    T('M-14.4 -6Q-11 -14.4 -3 -15.6Q6 -17 12.6 -10M-4 -10.6Q3 -12 9 -9','#f2a64e',1.7);raya(0,16.4,4,'#82432e',1)
   })
  })
 },-1);

 F.akaza=ficha(p=>{
  const tinta='#29476e',pal=['#f5eace','#b7a89d','#fff8e6'],rosa='#e05a7a';
  torso(()=>{oval(0,1,18,20,pal[0]);T('M0 6V20',tinta,3)});
  pair(s=>{
   let z=golpe(p,s);
   P('M8 18L12 -8L21 -6L16 7L19 15Z','#ab395c');
   T('M10 15L12 -4','#ff83a0',1.75);
   for(let j=0;j<2;j++)raya(6,14+4*j,5,tinta,1.54);
   brazo(18,-3,8.75,4-13*z+7*p.a-4*p.c,18+3*s*p.paso+14*z+6*p.u-8*p.a,pal,()=>{
    oval(0,0,8,8,pal[0]);T('M-5 -4L4 -1L6 3M-5 2L3 6',tinta,2.17)
   },()=>{
    T('M-5 -5L5 -7M-5 -9L4 -11M0 -9V0',tinta,2.3)
   },()=>{
    at(0,1,1.2+.22*z,.2*p.a,()=>{
     knuckles(...pal);P('M-5 0L-4 -4L3 -5L5 -2L5 1L0 0Z',tinta,K,.7);
     T('M-1 -4V0M2 -4V0',K,.71);dot(-4,-2,1.11,'#ff7258',null)
    })
   })
  });
  cab('akaza',0,-3,1,.17*p.c,()=>{
   craneo(pal[0],pal[1]);T('M0 -4V6',tinta,2.5);
   pair(()=>{
    T('M4.6 -6Q3 -1 2.8 3M9 -6Q8 0 13.4 2M2.6 11.4Q7 13.8 12.6 9.4M6.4 15Q10 14.4 12.6 12',tinta,2.4);
    P('M1.5 9L4.8 5.4L11.8 4.4Q11.8 10.8 5.4 11Q2.4 10.8 1.5 9Z','#ffba41','#af2e52',1);oval(6.6,7.9,1.8,2.1,'#ffd43b',K,.5);dot(6.6,8.1,.85,K,null);T('M1.2 7.6L11.6 3','#d92b61',1.7)
   });
   P('M-6 12.6Q0 15 6 12.6Q0 18 -6 12.6Z',W,K,.85);
   P('M-16 2L-21.6 -4L-18 -5.4L-22.6 -13.4L-16.4 -12.4L-18 -18.8L-11 -16.6L-11 -22.6L-5 -19L-2.6 -24.6L2 -20L7.8 -24.6L8.8 -18.6L16.4 -20.6L15.2 -15L21.8 -13.4L18 -8.4L21.6 -4L16 2L12.4 -5.6L7 -8L2 -5L-3 -8.6L-8 -5L-12.4 -7Z',rosa,K,1.4);
   pair(()=>{T('M2 -11L6 -18M8 -10.6L14 -15M13 -7L18 -9','#a72e56',1.5);T('M3.4 -16L3.4 -20M10 -15.6L13.6 -18','#ffadb3',1.5)})
  })
 });

 function katana(){
  bar(0,-14,0,42,3.8,'#29212c');raya(0,40,4,gold,2.4);raya(0,-13,4,gold,2.4);
  line(-1,4,-1,37,'#765945',.9);
  for(let i=0;i<4;i++)line(-1,-12+i*2,1,-11+i*2,'#ac7f6d',1);
  oval(0,-3,6,1.81,gold);T('M1 -10Q9 -5 5 5L8 9','#723643',1.33);dot(8,10,1.71,'#91d5f8')
 }
 F.rimuru=ficha(p=>{
  const pal=['#2e3241','#141727','#54586a'],azul='#aaddf6',osc='#568db4';
  if(p.ref||p.forma==='slime'||p.c>.48){
   at(0,1,1+.11*p.h,.14*p.paso,()=>{
    P('M-21 7Q-20 -17 -2 -17Q17 -19 22 5Q22 17 2 17Q-20 18 -21 7Z','#63cbee');
    brillo('M-19 9Q-5 15 11 7Q18 2 17 -4Q30 16 1 16Q-15 17 -19 9Z',osc);
    oval(-9,-7,6.43,3.32,'#d7faff',null,1,-.64);dot(0,-11,2.2,W,null);
    pair(()=>T('M3 4L12 1','#184b75',1.86))
   },1-.1*p.h+.08*sin(4*p.t));return
  }
  capa(p,19,24,...pal);
  at(0,-6,1,.13*sin(p.t*3)+.19*p.u,()=>{
   P('M-16 7Q-12 -6 -21 -16Q-24 -21 -21 -28Q-20 -19 -12 -18Q-19 -34 0 -41Q-4 -35 -2 -32Q4 -42 22 -41Q11 -37 11 -29Q16 -34 30 -32Q18 -29 18 -19Q22 -24 29 -21Q17 -16 15 8Z',azul);
   T('M-11 -9Q-19 -22 -8 -31M0 -16Q-4 -27 6 -34M8 -14L10 -22Q13 -29 18 -30M13 -10L17 -19',osc,1.31);
   T('M-8 -17Q-13 -26 -6 -33M3 -21Q3 -29 11 -35','#dbf8ff',1.68)
  });
  torso(()=>{oval(0,1,16,19,pal[0]);raya(0,16,17,pal[1],4);raya(0,16,6,steel,2.55)});
  pair(s=>{
   let z=golpe(p,s),porta=s===p.l&&!p.libre;
   brazo(15,-3,6.27,5-7*p.a+4*p.u,18+3*s*p.paso+6*z-7*p.u,pal,()=>{
    P('M-6 7L-8 -7H4L8 3L4 7Z',pal[0]);T('M-6 -6L3 -4L6 2',ice,2.43)
   },()=>P('M-6 -1L-7 -8L6 -10L6 -2Z',pal[1]),()=>{
    if(porta)at(0,0,1,-.64+.96*z,katana);
    puno(porta?piel:pal,!porta);
    if(!porta)for(let j=0;j<4;j++)dot(-3+j*2.7,6-Math.abs(j-1),1.08,piel[0],null)
   })
  });
  torso(()=>{P('M-15 3L-10 15L-6 13L-3 19L1 16L7 19L9 14L15 15L13 2Z','#211e2c')});
  cab('rimuru',0,-2,1,.1*p.a,()=>{
   craneo('#ffe0c4','#e0a98a');ojosF('#efbb40',osc,0);T('M-3 13.2Q0 15 3.4 13','#8a5142',1.1);
   P('M-15.6 15Q-23.6 2 -16.6 -12Q-7 -21.4 6 -19Q20.6 -14 18.4 0Q18.4 8 15.6 15L13.6 2.6L9.8 5L6.6 -3L3.4 5.6L-1 -4L-4 4.6L-8 -3L-12.4 5Z',azul,K,1.4);
   T('M-14.6 -6Q-11 -14.6 -3 -16M2 -16Q11 -15 14.6 -7',W,1.9);T('M-4 1L-4.6 -5M3.4 2L2.6 -5M9.8 1.6L8.4 -4M-13.6 1L-13.6 -4',osc,1.2)
  })
 });

 function cetro(){
  bar(0,-7,0,17,3.25,'#d5246a');dot(0,-7,2.32,gold);
  dot(0,16,3.94,gold);dot(0,16,2.32,'#bc1641');
  P('M7 21C-1 12 -13 22 -7 32Q-1 40 7 32Q-5 35 -4 26Q-4 19 7 21Z',gold,K,.98);
  T('M-6 22Q-10 26 -6 31','#fffdc3',1.46);dot(1,26,3.4,ice);dot(0,25,1.34,W,null)
 }
 F.sailormoon=ficha(p=>{
  const yellow='#ffda47',low='#d69727',rosa='#cc1042',blue='#17488d';
  pair(s=>{
   at(12,-10,1,.14*sin(3*p.t+s)+.24*p.a,()=>{
    P('M-3 2Q1 -18 13 -25Q29 -38 16 -50Q37 -39 24 -24L30 -27Q27 -22 18 -19Q5 -13 3 2Z',yellow);
    T('M2 -7C9 -26 39 -25 22 -45',low,1.51);T('M3 -13Q7 -18 12 -22M20 -28Q27 -35 24 -41','#fff6c1',1.9)
   })
  });
  torso(()=>{oval(0,0,16,19,W);P('M-18 -3L0 17L18 -3Z',blue)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(14,0,5.13,6-8*z-12*p.u+6*p.c,15+4*s*p.paso+10*z+6*p.u,piel,()=>{
    oval(0,0,7,7,W);T('M-4 -5L4 1L2 4',steel,1.16)
   },()=>{
    P('M-5 1L-6 -13L5 -12L5 1Z',W);raya(0,-10,13,rosa,3);raya(0,-13,13,rosa,2.45)
   },()=>{
    let arma=s===p.l&&!p.libre;
    if(arma)at(0,0,1.28,-.35+z*.87+.34*p.a,cetro);
    at(0,0,1.11,0,()=>puno(nieve,!arma))
   });
   P('M0 16L9 10L11 20L3 18L6 24L0 22Z',rosa)
  });
  torso(()=>{dot(0,16.5,4.2,gold);dot(0,16.5,2.31,rosa);dot(-.7,16,1.1,W,null)});
  cab('sailormoon',0,-4,1,.08*sin(3*p.t),()=>{
   dot(0,-2,16,yellow);
   cara('#ffe2c8','#f4ac91');
   pair(()=>{
    oval(6,4.56,3.6,4.36,W,K,.9);iris(5.58,4.71,2.65,3.63,blue);
    T('M8 1L11 -1M9 2L12 1',K,.83);dot(6.52,6,.63,W,null);
    dot(13,9,1.68,gold);T('M8 9L10 8','#f6938b',1.13)
   });
   P('M-3 9Q0 10 3 9Q0 17 -3 9Z','#dc4463',K,.63);
   P('M-13 -6L0 -3L13 -6L0 2Z',gold,K,.81);joya(0,-1,.61,rosa);
   pair(()=>{
    dot(13,-13,7.24,yellow);dot(13,-13,5.12,W);dot(13,-13,4.04,rosa);dot(12,-14,1.69,W,null);
    P('M0 -6Q-2 -16 8 -15Q20 -12 12 4Q13 -6 9 -4Q5 -5 6 -9Q2 -9 0 -6Z',yellow);
    T('M2 -10Q7 -15 12 -10','#fffadc',1.71);T('M8 -8Q9 -5 11 -7',low,1.16)
   })
  })
 });

})();
