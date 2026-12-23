/* ASEDIO / Tanda 7. Solo personajes. Canvas 2D, script clásico.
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

 // Zero. La hoja y la guarda se mueven en los ejes de la muñeca.
 function sableZ(){
  bar(0,-10,0,9,3.8,'#ce963a');raya(0,-8,6,steel,2.4);joya(0,-11,.7,red);
  P('M-3 7Q-8 26 4 46Q2 31 4 7Z','#35ede4',K,1.05);
  brillo('M-1 8Q-4 24 3 43L1 30L2 8Z','#e7ffff');
  oval(0,7,5.6,2.82,gold);raya(0,9,6,'#acffff',1.45)
 }
 F.zero=ficha(p=>{
  const rojo=['#e01633','#7d1b32','#ff7270'],menta=['#adf5ed','#589eaa',W];
  at(0,-10,1,.14*sin(3*p.t)+.17*p.paso-.28*p.h,()=>{
   P('M-6 2Q-22 -13 -14 -32L-12 -22Q-10 -40 -3 -48L-4 -36Q17 -58 38 -34L31 -35Q46 -23 42 -5L39 -12Q37 11 25 15Q37 -6 22 -21L24 -14Q8 -30 6 2Z','#db8526');
   brillo('M-6 0Q-18 -14 -15 -26L-11 -18L-6 -36L-7 -26Q4 -50 31 -37Q20 -39 17 -36Q36 -32 38 -20L31 -27Q39 -13 34 1Q36 -17 22 -25L25 -19Q9 -31 5 -19L4 0Z','#ffdf32');
   T('M-7 -18Q-1 -39 18 -38M23 -34L28 -31','#fff6a6',2)
  });
  torso(()=>{oval(0,0,17,19,'#233c4d');P('M-13 9L0 19L13 9L7 18H-8Z',menta[0])});
  pair(s=>{
   let z=golpe(p,s);
   brazo(16,-4,7.14,5-9*z+4*p.c-8*p.u,19+3*s*p.paso+9*z+6*p.a+5*p.u,['#364055','#212131','#8599a5'],()=>{
    P('M-10 -3L-2 -10L7 -7L10 3L4 9L-6 6Z',rojo[1]);
    P('M-8 -4L-1 -9L6 -6L8 0L1 1L-3 4L-7 1Z',rojo[0]);
    P('M-5 -3L-1 -7L5 -5L6 0L0 1Z',menta[0]);T('M-4 -4L-1 -6L3 -5',W,1.2)
   },()=>{
    P('M-6 0L-8 -10L-5 -13L6 -10L7 -3L5 0Z',rojo[1]);brillo('M-6 -9L-4 -12L5 -9L4 -6L-5 -3Z',rojo[0]);
    P('M-6 -5L6 -4L5 0H-5Z',steel)
   },()=>{
    if(s===p.l&&!p.libre)at(0,0,1,-.38+1.25*z-.69*p.a+.56*p.u,sableZ);
    puno(menta,s!==p.l&&p.c>.21)
   })
  });
  cab('zero',0,-4,1,-.06*p.a,()=>{
   dot(0,-1,15.77,rojo[0]);cara('#ffc59c','#ce785c');mirada('#36aacc');T('M-3 11H3',K,1);
   pair(()=>{
    P('M0 5L-1 -11L8 -14L18 -20L16 -1L11 12L9 1Z',rojo[1]);
    brillo('M4 0L16 -17L12 -3L10 -4Z',rojo[0]);oval(15,-1,3.7,6,menta[0]);oval(15,-1,1.9,3.89,'#387179')
   });
   P('M-13 -6Q-10 -19 0 -18Q12 -18 13 -6L0 5Z',menta[0]);
   brillo('M2 -17Q12 -14 12 -6L1 3Z',menta[1]);T('M-10 -9Q-6 -16 0 -16',W,1.42);
   P('M-7 -7L7 -7L0 3Z','#0486c8');brillo('M-5 -6H4L-1 -3Z','#58faff')
  })
 },-1);

 function mandoble(){
  bar(0,-9,0,9,3.54,'#703f32');dot(0,-9,2.51,gold);
  P('M-5 5L-6 27L-3 37L1 45L5 32L5 6Z','#9398a7');
  brillo('M-4 8L-5 26L0 41L-1 29L-1 9Z',W);T('M1 12L1 30L3 25','#464456',1.18);
  P('M-10 3L-4 5L0 3L4 5L10 3L6 10L0 8L-7 10Z',gold);
  joya(0,7,1,'#da481c')
 }
 F.ganondorf=ficha(p=>{
  const pielG=['#a69b64','#645434','#e2cd8a'],pal=['#413b42','#241f2b','#756d75'];
  capa(p,34+4*p.u,34,'#ac3540','#70202d','#ffa966');
  torso(()=>{oval(0,0,22,22,'#674d39')});
  pair(s=>{
   let z=golpe(p,s),esp=!p.libre&&!p.ref&&p.a+p.c+p.u<.21;
   P('M3 16L13 12L15 0L21 -4L15 17L4 21Z','#eae3cb');
   brazo(19,-4,8.48,5-9*z+8*p.u,20+3*p.paso*s+10*z+6*p.a-5*p.c,pal,()=>{
    P('M-10 3L-7 -10L4 -9L12 0L9 6L0 7Z',pal[1],steel,1.46);
    P('M-11 0L-6 -11L2 -8L1 3Z','#b53440');
    joya(5,-1,.91,gold);joya(-2,-3,.58,gold)
   },()=>{
    P('M-6 -2L-8 -10L7 -12L6 -2Z','#f0dfc0');T('M-6 -7H-3V-4H0V-8H4V-5H6','#318782',1.36);
    T('M-6 -9H0V-11M2 -10H6','#b43139',1.1);raya(0,-2,11,pal[1],3);joya(0,-2,.6,gold)
   },()=>{
    if(esp)at(0,0,.92,-.27+.94*z,mandoble);
    puno(pielG,!esp&&p.a<.42)
   })
  });
  cab('ganondorf',0,-3,1,.06*p.c,()=>{
   pair(()=>P('M13.6 4L21.6 .6L17 9L13.6 11Z',pielG[0]));craneo(pielG[0],pielG[1]);
   pair(()=>{
    P('M1.5 9.2L12 5.4L10.4 10.4L4.4 11Z',K);oval(6.6,8.6,2,1.8,'#ff942c',null);dot(6.6,8.6,.8,K,null);T('M1.2 8.2L12.6 4','#9b281c',2.6);
    P('M16 4Q18 12 11 17L3.4 21L0 18.4V15.4Q8.6 15.6 12.8 9.6Z','#a92f1f',K,1.1)
   });
   P('M0 8L-2.8 12L0 13L2.8 12Z','#79623d',K,.75);T('M-4.4 14.8L0 14L4.4 14.8',K,1.3);
   P('M-16.4 1L-24 -7L-18 -8.6L-23 -19L-14.4 -17L-15.4 -26.6L-8 -21.6L-5 -31.4L1 -22.4L7 -29.6L9.2 -21.4L17.4 -25.6L15.4 -17.4L23.6 -18.6L18.4 -10.4L24 -7L16.4 1Q8 -5.6 0 -5Q-8 -5.6 -16.4 1Z','#b73624',K,1.45);
   T('M-19 -13L-13 -9M-12 -20L-8.6 -12.6M-4.4 -25L-3 -14.6M6 -23.6L4 -14.6M14.4 -19.6L10 -12.6M20 -14L14 -9','#fa7543',2);
   // La diadema rodea la frente y mira al frente, con la piedra entre las cejas
   P('M-16.9 -1.6Q-10 -6.4 -5.4 -4.6L0 -1.6L5.4 -4.6Q10 -6.4 16.9 -1.6L16.5 2.6Q10.6 -1.6 6.8 .2L0 6.4L-6.8 .2Q-10.6 -1.6 -16.5 2.6Z',gold,K,1.2);
   brillo('M-15.4 -1.2Q-9.6 -5 -5.6 -3.4L-2 -1.4L-6.6 -1.4Q-10.6 -3 -15.4 -1.2Z','#fff0ae');
   P('M0 -4.2L3.4 .6L0 5L-3.4 .6Z','#ef5c29',K,.9);brillo('M0 -3L-2.2 .4L0 1Z','#ffc79b');pair(()=>{dot(10,-2.4,1.7,'#ef5c29',K,.7);dot(9.5,-2.9,.55,W,null)})
  })
 });

 function pistolaAzul(c){
  P('M-4 -4L3 -6L6 -1L4 5L4 18L-4 18L-4 6L-7 1Z','#234596');
  P('M-2 5L2 5V17H-2Z','#4474d3',null);T('M-3 9V16M-4 13H4M-4 16H4',gold,.89);
  oval(0,18,3.6,1.57,K,gold,.67);dot(0,2,4.2,gold);dot(0,2,2.7,c);dot(-1,1,.8,W,null)
 }
 F.bayonetta=ficha(p=>{
  const negro=['#211f2d','#11101c','#4f4e69'],lila='#514f67';
  pair(s=>{
   at(10,-6,1+.11*p.u,.15*sin(3*p.t+s)+.25*p.a,()=>{
    P('M-5 0Q4 -42 29 -30Q15 -30 14 -20Q27 -32 40 -16Q30 -21 27 -17Q38 -15 43 -2Q34 -9 27 -4L18 3Z',negro[1]);
    T('M7 -16Q15 -30 22 -29M14 -10Q23 -21 32 -20M22 -7Q29 -12 35 -9',lila,1.35);
    joya(21,-17,.94,gold);joya(21,-17,.57,'#3274e6')
   });
   // Los tacones llevan un segundo par de pistolas.
   at(12,-5,1,.19+.37*p.c+.42*golpe(p,s),()=>{
    bar(0,0,0,-13,7.2,lila);P('M-4 -11L-5 -23L-1 -26L5 -16L4 -11Z',negro[1]);
    if(!p.libre)at(0,-20,.8,pi,()=>pistolaAzul(s>0?'#62d866':'#df59ac'))
   })
  });
  torso(()=>{oval(0,2,16,19,negro[0])});pair(s=>{
   let z=golpe(p,s);
   T('M0 17L10 8L7 13L15 6',steel,1.33);
   brazo(15,-3,6.45,7-8*z+9*p.a,21+3*s*p.paso+9*z-7*p.u,nieve,()=>{
    P('M-7 4L-7 -7L3 -8L8 -2L4 2Z',lila);T('M-6 -4L1 -6L4 -2',ice,1.2)
   },()=>raya(0,-4,10,gold,2),()=>{
    knuckles(...nieve);
    if(!p.libre)at(0,1,1.08,-.18+.32*z-.88*p.c,()=>pistolaAzul(s>0?'#ff466e':'#f9d24f'))
   })
  });
  torso(()=>{dot(0,16,3.12,gold);dot(0,16,1.55,'#8e4439')});
  cab('bayonetta',0,-3,1,-.09*p.a,()=>{
   craneo('#ffdbbf','#d09083');
   pair(()=>{
    P('M1.4 6L13 3.8L11 10.4L4 10.8Z','#8fa4b8',K,1.7);T('M4 8.8L9.6 7',ice,1.7);dot(6.8,8.4,1.1,'#213845',null);
    joya(16.4,11.6,1,gold);joya(16.4,11.6,.62,'#2862d9')
   });
   T('M-1.4 7H1.4',K,1.4);T('M-3.4 13.6Q1 15.6 5 12.8','#b01f3a',1.9);dot(7.6,12.6,.75,K,null);
   P('M-16 9Q-21 -6 -13.6 -14.4Q-4 -22.6 8.6 -19Q20 -13 16 9L13.4 -1Q8 -2 5 -7Q0 .4 -7.4 1Q-4.8 -1.6 -5.2 -5Q-10 .4 -13.6 1.6Z',negro[1],K,1.4);
   T('M-14 -6Q-9 -17 3 -15.6M6 -14Q13 -11 14.4 -4',lila,1.7)
  })
 });

 // Snake
 function silenciador(){
  P('M-3 -4H3L4 6L3 15H-3L-4 3Z','#333a4a');
  T('M-2 2L-2 12M-2 5H3M-2 7H3','#8291a3',.95);
  bar(0,14,0,25,4.92,'#242631');line(-1.11,15,-1.11,24,steel,.8);
  raya(0,25,4.26,K,1.34)
 }
 F.snake=ficha(p=>{
  const pal=['#72869a','#3e5164','#bbcedf'],guante=['#32343c','#151a23','#6d7987'];
  if(p.ref||p.forma==='caja'||p.a>.53){
   at(0,0,1,.04*p.paso,()=>{
    P('M-21 -18H21V18H-21Z','#88532e',K,1.62);P('M-21 -19H21V11H-21Z','#dbac68');
    P('M-4 -19H4V17H-4Z','#efd295','#997246',.84);T('M0 -19V11','#88592c',.75);
    T('M-16 -7V-14L-19 -11M-16 -14L-13 -11M-19 -5H-13','#795335',1.18);
    P('M7 0H18V8H7Z','#f1e0b2',K,.71);for(let i=8;i<18;i+=2)line(i,2,i,6,K,i%4?.94:1.55);
    raya(0,14,16,K,2.1)
   });return
  }
  at(-9,-7,1,.18*sin(4*p.t),()=>{
   P('M0 -2Q-8 -21 -30 -12Q-15 -13 -10 -3Q-23 -7 -35 2Q-20 -2 -5 5L4 2Z','#424f59');
   T('M-3 -3Q-8 -12 -18 -12M-6 2Q-16 -3 -24 0','#798592',1.07)
  });
  torso(()=>{oval(0,1,18,19,pal[0])});pair(s=>{
   let z=golpe(p,s),arma=s===p.l;
   bar(10,-6,9,16,4.2,guante[0]);P('M5 8L13 7L14 17L6 18Z','#323d48');raya(9,11,7,steel,.9);
   brazo(16,-4,6.98,5-9*z-7*p.c+7*p.u,19+7*z+4*p.paso*s-7*p.u,pal,()=>{
    oval(0,0,7.44,7.3,pal[0]);T('M-5 -3Q-1 -8 5 -4',pal[2],1.53);perno(4,2)
   },()=>{
    P('M-6 -2L-6 -9L0 -12L5 -8L6 -2Z',pal[1]);T('M-4 -6L4 -5M-4 -8L3 -7',pal[2],.93)
   },()=>{
    if(arma&&!p.libre&&p.c<.33)at(0,1,1,-.12+.18*z,silenciador);
    knuckles(...guante);
    if(!arma&&p.c>.25&&!p.libre){
     P('M-5 2H5V9H-5Z','#757443');T('M-3 7L-1 4L3 6',red,1.04);dot(2,5,1.03,K)
    }
   })
  });
  cab('snake',0,-3,1,-.1*p.u,()=>{
   orejas('#d4a080','#996549',6);craneo('#d4a080','#996549');
   P('M-14.6 8Q-11 11.6 -6 11.6H6Q11 11.6 14.6 8Q13 14 8 15.8Q0 17.6 -8 15.8Q-13 14 -14.6 8Z','#7c5847',null);
   ojosF('#58768d','#49302a');T('M0 10.4L-.9 11.8H.9','#8a5a40',1);T('M-4 13.9L0 13.3L4 13.9',K,1.4);
   
   P('M-16.8 -3L-20.4 -9L-16 -10L-17.6 -17.4L-10.6 -16L-8.6 -22.4L-2 -18.6L4 -23.4L7.4 -17.6L15.6 -19L14.6 -12L20.4 -10L16.8 -4.6Q0 .6 -16.8 -4.6Z','#49302a',K,1.4);P('M-16.9 -6.4Q0 -1.2 16.9 -6.4L16.6 -.8Q0 4.4 -16.6 -.8Z','#445360',K,1.3);T('M-14.6 -4Q0 .6 14.6 -4','#8c9baa',1.4);
   P('M-8 -7L-2 -6L-6 4.4ZM3 -6L9 -7L8 4Z','#49302a',K,1);T('M-12 -9L-9 -14M-3 -10L-1 -16M7 -10L8 -15M13 -8L16 -11','#7d5a4c',1.5)
  })
 });

 // La pistola de Chell y ambas manos comparten el mismo desplazamiento.
 function portales(naranja){
  const c=naranja?'#ff8b38':'#4de2ff';
  P('M-4 -4H4L5 29H-5Z','#182131');
  P('M-5 -3Q-11 5 -6 15L6 15Q11 4 5 -3Z','#ded9d3');
  brillo('M-4 -2Q-9 4 -5 11H-2L-1 -2Z');raya(0,14,13,K,2.23);
  P('M-2 15H2V25H-2Z',c,K,.71);
  pair(()=>{
   P('M4 20L9 23L6 31L3 33L3 25Z',ice);
   T('M6 28L11 32L9 40L6 41',K,1.83);
   T('M10 33L9 38',steel,.7);T('M5 11Q12 17 7 24',K,1.45)
  });
  oval(0,31,5.1,3.8,'#19202d');oval(0,32,3.1,1.88,c,null);dot(0,6,2.34,'#3b434f');dot(0,6,1.4,c,null)
 }
 F.chell=ficha(p=>{
  const pielC=['#d49167','#9e5e46','#ffd3a0'],X=6*p.l*(1-p.h),Y=16+5*p.h-4*p.a+4*p.u;
  at(-4,-9,1,-.56+.21*sin(p.t*4)+.17*p.paso,()=>{
   P('M-4 1Q-13 -12 -4 -26L0 -34L2 -27L8 -32L6 -22L11 -25Q12 -11 4 1Z','#261d26');
   T('M-3 -4Q-7 -14 0 -24M3 -9L6 -19','#65463b',1.42);raya(0,-3,10,'#a95035',2.92)
  });
  torso(()=>{P('M-16 -10H16L14 14L20 31L3 25L-17 29L-14 11Z','#dd672b')});
  torso(()=>{oval(0,-1,15,17,'#f1e7de');T('M-13 12L-2 16L13 12','#5e514a',3.65)});
  pair(s=>{
   let rear=s===p.l,grip=p.libre?18+4*p.a:X*s+(rear?7:7.7),y=p.libre?Y+4*s*p.paso:Y+(rear?0:8);
   let ex=21-4*p.h+3*p.c,ey=11+4*p.paso*s;
   bar(13,-3,ex,ey,8,pielC[0]);bar(ex,ey,grip,y,7.55,pielC[0]);
   line(ex-2,ey-2,grip,y-2,pielC[2],1.32);
   T('M12 -8L15 -4L13 2',W,3.08);
   at(grip,y,1,0,()=>{puno(pielC,p.libre&&p.u>.2);raya(1,-3,7.22,ice,2)})
  });
  cab('chell',0,-3,1,.1*p.c,()=>{
   orejas('#e7a477','#b56e4d');craneo('#e7a477','#b56e4d');ojosF('#8b9aa6','#281c25');T('M0 10.4L-.8 11.8H.8','#a05c3f',1);T('M-3.4 13.7Q0 12.8 3.6 13.6','#74352e',1.4);
   P('M-15.8 9Q-20.6 -8 -11 -16.4Q0 -22 11 -16.4Q19.6 -9 15.8 9L13.8 -1L9.8 -6L4 .6L5 -6L-2.4 3.4L-1.2 -6Q-6 3 -11.6 6L-10.4 -.6L-13.8 3Z','#281c25',K,1.4);
   T('M-14.6 -6Q-10.6 -14.6 -3 -16.4M4 -15.6Q11.6 -14 14.6 -6M-7 -1L-3 -8M3.6 -4L7 -9','#65493f',1.6)
  });
  if(!p.libre)at(X,Y,.93,0,()=>portales(p.ref||p.a>.31))
 },-1);

 // Akuma
 F.akuma=ficha(p=>{
  const pal=['#b76547','#723728','#e8a377'],gi='#212751';
  torso(()=>{oval(0,1,21,21,gi);P('M-10 -12H13L0 20Z',pal[0])});
  pair(s=>{
   let z=golpe(p,s);
   brazo(20,-3,9.24,4-15*z-16*p.a+6*p.c,18+14*z+6*p.a+3*p.paso*s-6*p.u,pal,()=>{
    oval(0,1,8.94,9.46,pal[0]);T('M-6 -3Q-4 -8 4 -6',pal[2],1.43);
    P('M-7 7L-11 -3L-7 -11L2 -9L5 -6L-1 -6L0 -1L-4 -3L-3 5Z',gi)
   },()=>{
    oval(0,-7,7.25,8.12,pal[0],'#803e2c',.81);
    for(let i=0;i<4;i++){let y=-4-i*2.08;bar(-5,y+1,5,y-1,1.81,'#b1854d');line(-3,y,2,y-1,'#eed899',.68)}
   },()=>{
    at(0,0,1.23+.24*z,.14,()=>{puno(pal,p.a>.33||p.c>.2);T('M-4 -2L3 -3M-4 0L4 -1','#896336',1.87)})
   })
  });
  for(let i=-4;i<=4;i++){
   let x=17*sin(i*.36),y=18*cos(i*.36);
   dot(x,y,4.7,'#4e302b');dot(x-1.42,y-1.43,1.45,'#9b6752',null)
  }
  cab('akuma',0,-3,1,-.12*p.u,()=>{
   P('M-4 -17Q-13 -22 -6 -32L-4 -28L1 -37L3 -30L8 -33L7 -26L11 -28Q10 -19 4 -17Z','#a5142b');
   raya(0,-19,9,'#43212a',4.19);raya(0,-20,8,'#b38e61',1.3);
   craneo(pal[0],pal[1]);
   pair(()=>{P('M1.2 9L11.8 4.8L9.4 10.8L4 11.2Z',K);dot(6.4,8.6,2,'#ff3427',null);dot(6.4,8.6,.85,gold,null);T('M1 7.6L12.2 2.6','#8e1626',2.7);T('M12 11L8.6 13.4','#713729',1.3)});
   T('M-5.4 14.4L0 13L5.4 14.4',K,1.6);
   P('M-16 4L-23.6 -5L-18 -6.4L-23.6 -16.4L-15 -14.4L-15.4 -23.6L-7.6 -18L-2 -25.6L3 -18L11.4 -24.6L12.4 -16.4L20.6 -18.4L17.4 -10.4L23.6 -11.4L16 4L13.4 -4L8.4 -5.4L4.4 .4L0 -6L-4.4 .4L-8.4 -5.4L-13.4 -4Z','#b61b2e',K,1.45);
   T('M-19 -11.6L-12.6 -7.4M-12 -18L-7.6 -10.4M-2 -19.6L-1 -9.4M9.4 -19L6 -10.4M16.6 -14L11.4 -8','#fb5753',1.8)
  })
 });

 // Filo único y lomo curvo. El guardamano comparte el giro del mango.
 function nihonto(viento){
  P('M-1 5Q-1 33 -8 48Q1 39 2.4 6Z',viento?'#6298dc':steel);
  T('M1.3 7Q.9 32 -6 45',W,1.08);bar(0,-8,0,6,3,'#47242b');
  for(let i=-6;i<6;i+=2.75)line(-1,i,1,i+1.25,'#d79961',1);
  oval(0,6,5.3,1.7,'#c58139');raya(-1,5.6,6,gold);
  if(viento){
   P('M-2 5Q-8 6 -8 2L-5 3Q-6 -1 -12 -3Q-4 -4 -1 3L2 4Q6 1 11 2L7 5L8 9L3 7L0 10Z',steel);
   T('M-9 -2L-5 0L-3 4M2 5L7 3',ice,1.4);acero(0,6,2.2)
  }
 }
 F.sekiro=ficha(p=>{
  const skin=['#d99a70','#854735','#ffd5a1'],madera=['#c39665','#644332','#f6ddac'];
  at(-6,-8,1,.26*sin(4*p.t)+.25*p.paso,()=>{
   P('M0 10Q-28 1 -29 -14Q-31 -25 -44 -20Q-32 -36 -21 -20Q-13 -6 2 -8Z','#bf8860');
   T('M-36 -23Q-29 -27 -22 -16T-6 -3','#fadbaf',2.2)
  });
  torso(()=>{oval(0,1,23,17,'#bf5727');T('M-15 12Q-1 18 15 11','#8c1517',3.3)});
  pair(s=>{
   let z=golpe(p,s),esp=s===p.l;
   brazo(18,-3,6.65,4-7*p.a+4*(esp?0:p.c),18+12*z-3*p.a+3*s*p.paso+4*p.u,esp?['#a34e32','#61291d','#f09255']:madera,()=>{
    P('M-7 4L-6 -6L1 -10L7 -7L9 4L5 9L-6 7Z','#c86937');
    T('M-3 -7L1 -7L5 -4','#f69957',2);
    if(!esp)for(let i=0;i<3;i++)at(0,i*3,1,0,()=>{P('M-6 -5L6 -6L8 -2L-6 0Z','#434247');perno(-3,-3,.8)})
   },()=>{
    if(esp){for(let i=4;i<=10;i+=2.25)raya(0,-i,10,'#c3a993',1.8)}
    else{
     for(let i of [-3,2])bar(i,-10,i,-2,2.2,'#e5d6b8');
     for(let i of [-9,-4])raya(0,i,10,'#6c5347',2);
     acero(1,-6,2.5)
    }
   },()=>{
    if(esp){
     at(0,0,1,-.54+1.52*z+1.72*p.a+1.1*p.u,()=>{if(!p.libre)nihonto(false);knuckles(...skin)})
    }else{
     if(p.c>.25&&!p.libre)at(0,0,p.c,-.5,()=>{bar(0,0,0,20,3,'#9b602e');P('M-3 12L4 13L11 9Q17 16 11 25L4 20H-3Z',steel);T('M11 11Q15 16 11 23',W,2)});
     puno(madera,p.a>.35);perno(0,0,1.6);if(p.a<=.35)for(let i=-2;i<=3;i+=2.4)line(i,2,i,4,'#ffecbb',1.5)
    }
   })
  });
  cab('sekiro',0,-14,1,.09*p.paso,()=>{bar(0,0,0,-6,8,'#743729');P('M-4 -4Q-13 -10 -5 -16L-5 -12L-1 -18L1 -12L6 -16Q11 -10 3 -4Z','#322c32');T('M-4 -12L-2 -7M1 -7L5 -12','#afabb2',1.2)});
  orejas(skin[0],skin[1]);craneo(skin[0],skin[1]);ojosF('#8a5a34','#322d32');
  T('M-11 1L-9.4 4M-8.6 11L-8 13','#993e32',1.3);
  P('M-15.8 7Q-21.6 -8 -10.6 -16.8Q2 -22 12.4 -15.4Q20.6 -8 15.8 7L13.6 -1.6L9.4 2L7 -4.4L2.4 3.4L1 -4L-4 3.6L-6.4 -3L-10 2.4L-13.4 -1.4Z','#322d32',K,1.4);
  T('M-14.6 -5Q-12 -13 -4 -16M-7 -7L-2 -12M9 -14L14 -7M3 -1L3.6 -7','#998988',1.6);
  P('M-17.4 9Q-9 13.6 0 13.4Q9 13.6 17.4 9L14.6 16.4Q6 22 -4 21Q-13 18.6 -17.4 9Z','#a67b60',K,1.3);T('M-14.6 11.8Q-6 16 6 14.8','#efd5b3',2);T('M-9 17Q-2 19.4 6 18','#6e4740',1.6)
 },-1);

 F.charizard=ficha(p=>{
  let Y=p.forma==='megay',X=!Y&&(p.ref||p.forma==='megax'||p.u>.55);
  const c=X?'#364359':'#f18a35',hi=X?'#788eae':'#ffb964',lo=X?'#17233b':'#b95122',
   panza=X?'#3edaf9':'#ffe6a4',ala=X?'#187bbe':'#237e90',luz=X?'#5dfaff':'#3bbbbd';
  at(-4,-6,1,.25*sin(3*p.t)+.15*p.paso,()=>{
   P('M12 9Q-21 7 -21 -17Q-20 -32 -3 -33Q-28 -21 3 -12Z',c);
   T('M-15 -10Q-23 -24 -8 -31',panza,2);
   at(-4,-32,1,.14*cos(8*p.t),()=>{
    P('M-5 0Q-10 -10 -1 -13L-3 -9L6 -20L5 -10L10 -12Q11 -1 1 3Z',X?'#2495fa':'#ff6428');
    brillo('M-3 0L-4 -6L-1 -4L4 -12L3 -5L7 -7L3 0Z',X?'#64fdff':'#ffdf38');brillo('M-1 0L2 -6L3 0Z','#fffbe1')
   })
  });
  pair(s=>{
   at(10,-6,1+.12*p.c,.115*sin(p.t*4)+.32*p.c,()=>{
    P('M-4 3L17 -26L18 -34L23 -29Q43 -24 45 14Q38 -3 25 8Q18 -6 4 5Z',c);
    P('M4 0L20 -24Q39 -22 43 8Q34 -6 25 7Q19 -7 4 2Z',ala);
    brillo('M6 -2L19 -21L23 2L16 -2ZM23 -22L32 -16L39 -4L28 -9Z',luz);
    T('M20 -23L25 6',K,1.1);T('M0 -7L16 -27M23 -27L30 -22',hi,2.3);
    if(Y)P('M23 -27L31 -34L29 -25L36 -28L33 -20Z',c)
   },1-.19*sin(4*p.t)-.3*p.c);
   at(14,7+p.paso*s*3,.93,-.33,()=>{
    oval(0,0,8,11,c);oval(0,3,7,7,lo,null);
    for(let i=-1;i<=1;i++)at(i*4.3,7,.82,-i*.29,()=>P('M-2 0Q0 -3 2 0L1 6Z',W))
   })
  });
  oval(0,0,18,19,c);oval(0,5,13,14,panza);
  pair(s=>{
   let z=golpe(p,s);
   brazo(14,-2,5.4,10+6*p.c-4*z,10+13*z+4*p.u-4*p.c,[c,lo,hi],vacio,vacio,()=>{
    oval(0,0,6,5,c);
    for(let i=-1;i<=1;i++)at(i*4.3,3,1,-i*.27,()=>P('M-2 0Q0 -3 2 0L0 6Z',W))
   })
  });
  cab('charizard',0,3+6*p.a,1,.08*p.paso,()=>{
   P('M-13 6L-12 -4L-17 -21L-6 -12L0 -13L6 -12L17 -21L12 -4L13 6L9 12L7 18H-7L-9 12Z',c);
   if(Y)P('M-5 -11L0 -25L6 -11Z',c);
   brillo('M-14 -17L-8 -11L1 -12L-8 -9L-11 -4Z',hi);sombra('M14 -17L11 -5L12 6L7 11L9 -4Z');
   pair(()=>{P('M3 5L10 -2Q11 7 5 8Z',W);iris(6.7,4.4,1.55,2.5,X?red:'#398ab4')});
   oval(0,14,9,4+4*p.a,'#75192b');oval(0,16+3*p.a,4,1+2*p.a,'#fa6d76',null);
   pair(()=>P('M4 13L8 13L5 18Z',W,K,.7));
   P('M-8 9Q0 5 8 9L10 14Q0 17 -10 14Z',c);pair(()=>line(4,11,5,12,K,1.4))
  })
 });

 F.gengar=ficha(p=>{
  let big=p.ref||p.forma==='gigamax'?1:p.u;
  cab('gengar',0,1,1+.15*big+.18*p.a,.08*sin(4*p.t),()=>{
   pair(s=>{
    at(12,15+2*s*p.paso,1,-.44,()=>{oval(0,0,7,10,'#796496');T('M-4 7L-2 4L0 7L2 4L4 6',K,.86)});
    at(14,-1,1+golpe(p,s)*.5,-.4+.98*golpe(p,s)-.6*p.c,()=>{
     P('M-4 -8L14 -5L20 1L16 2L19 6L14 6L14 10L0 8Z','#826da2');
     brillo('M4 -5L14 -4L17 -1L10 -2Z','#ad99d0')
    })
   });
   P('M-20 1L-19 -6L-26 -24L-10 -16L-7 -20L-4 -17L-1 -22L3 -17L9 -20L10 -16L25 -24L19 -6Q24 20 0 21Q-19 20 -20 1Z','#8671aa');
   brillo('M-23 -21L-12 -15L-16 -12ZM-15 -8Q-4 -21 12 -11Q-6 -13 -15 -3Z','#af9ed2');
   sombra('M22 -21L18 -6Q22 21 0 20L-12 16Q12 17 14 -6Z');
   at(0,-3*big,1,0,()=>{
    pair(()=>{
     P('M2 -1L13 -9Q15 4 2 -1Z','#ff857d');oval(8,-3.6,.86,2.42,K,null);dot(11,-4.7,.85,'#ffdad1',null)
    });
    at(0,3,1+.13*big,0,()=>{
     P('M-16 -3Q0 5 16 -3Q13 11 0 11Q-13 11 -16 -3Z',W);
     T('M-11 -.4L-9 8M-5 1L-4 10M3 1L3 10M10 0L9 8',K,.82);
     if(big>.18)at(0,2,1,0,()=>{P('M-15 -3Q0 2 15 -3Q13 8 0 9Q-13 8 -15 -3Z','#39102f');brillo('M-10 5Q1 1 9 6Q0 11 -10 5Z','#e55080')},big)
    },1+.65*big)
   })
  },1-.54*p.a+.13*big)
 });

 function galaxia(){
  bar(0,-6,0,9,3,'#772424');dot(0,-7,2.4,gold);
  P('M-3 7L-4 14L-8 12L-4 20L-5 24L-8 22L-4 28L0 44L4 28L8 22L5 24L4 20L8 12L4 14L3 7Z','#e7a61e');
  brillo('M0 10L0 41L-3 26L-6 24L-3 25L-2 18L-6 15L-3 16Z','#fff89a');
  T('M0 11V39','#996027',.83);
  P('M-4 5L-11 0L-9 7L-3 10H3L9 7L11 0L4 5Z',gold);
  joya(0,7,1.05,'#e72420')
 }
 F.metaknight=ficha(p=>{
  const ext=.16*sin(p.t*3)+.66*p.c+.46*p.u;
  pair(s=>{
   at(10,-2,1+ext*.24,ext*.55+.21*p.a,()=>{
    P('M-4 2Q7 -18 19 -23L17 -17Q27 -17 34 8Q28 2 24 11Q16 3 12 13L3 13Z','#1d1b73');
    brillo('M1 -4Q14 -20 17 -16L11 3L17 -13L23 4L20 -12L31 4Q26 2 24 9Q17 2 12 10Z','#583091');
    T('M6 -11L17 -20M19 -16Q28 -13 33 5','#ac98eb',1.45)
   });
   at(12,12+p.paso*s*3,1,-.5,()=>{oval(0,0,9,11,'#541976');oval(-1,4,7,5,'#9133b4',null);raya(-3,4,4,'#e881fa',1.4)})
  });
  cab('metaknight',0,-12,1,.12*sin(p.t*3),()=>{
   P('M-15 3Q-23 -10 -12 -10Q-9 -16 -4 -13Q2 -19 6 -13Q15 -16 16 -8Q23 -5 16 6Z',ice);
   for(let j=-2;j<3;j++)at(5*j,-11+Math.abs(j)*1.8,1,j*.22,()=>{T('M-2 0L-1 6',steel,2.6);T('M0 0L0 6',W,2.5)})
  });
  dot(0,-1,19,'#231478');
  pair(s=>{
   let z=golpe(p,s),esp=s===p.l;
   brazo(18,-2,7,6-4*p.a,12+9*z+4*p.u+3*s*p.paso,['#454593','#281e53','#a19de1'],()=>{
    P('M-6 5Q-10 -7 2 -10L11 -5L8 6Z','#5249a9');T('M-6 3Q1 8 11 1',gold,2.3);
    P('M-3 -5L0 -3L3 -6L5 0L0 -1L-2 0Z',ice,null)
   },vacio,()=>{
    at(0,0,1,-.4+1.23*z+1.5*p.a+.5*p.u,()=>{
     if(esp&&!p.libre)galaxia();
     oval(0,0,6,6,W);oval(-4,1,2.3,4,ice,K,.82,.62);T('M1 0L3 4',steel,1.1)
    })
   })
  });
  dot(0,1,17.5,'#a5a4ba');
  brillo('M0 -16Q13 -16 16 0L0 12Z',W);brillo('M-15 7L0 12L14 7Q0 28 -15 7Z','#777489');
  pair(()=>{P('M4 -7L9 -16L12 -13ZM8 -5L16 -11L17 -8Z',ice,K,.66)});
  P('M-13 -2L0 3L13 -2L12 5L0 11L-12 5Z','#0a0712');
  pair(()=>{oval(5.6,4.7,2.32,3.8,'#ffec19',null,1,.2);T('M2 12L11 8',ice,1)});
  T('M-13 -2L0 3L13 -2',K,1.3)
 },-1);

 F.yasuo=ficha(p=>{
  const skin=['#d79469','#894731','#f2bf91'];
  at(-6,-11,1,.36*sin(3*p.t)+.25*p.paso,()=>{
   P('M1 5Q-26 -1 -26 -20L-21 -15Q-22 -35 1 -40L-5 -33Q9 -40 16 -36L8 -31L24 -32Q11 -23 10 -16L16 -21Q11 0 1 5Z','#251d29');
   brillo('M-20 -17Q-17 -33 -5 -36L-11 -27L11 -35Q-5 -24 -8 -9L-6 -23Z','#54404a');
   T('M-16 -14Q-14 -22 -10 -26M4 -12L14 -27','#776574',1.35);
   oval(2,0,6,4,'#a9754d');raya(0,-1,7,gold,1.6)
  });
  at(-13,-3,1,-.25+.13*sin(p.t*3),()=>{
   P('M9 10Q-20 12 -22 -9L-30 -17L-23 -16L-25 -24Q-12 -20 -10 -12L8 -6Z','#286794');
   T('M-23 -18Q-19 -5 -10 -4','#6fc6de',2.45)
  });
  torso(()=>{oval(0,1,22,17,skin[0])});
  pair(s=>{
   let z=golpe(p,s),esp=s===p.l;
   brazo(18,-3,7,5-9*p.a+5*p.c,17+12*z+9*p.a+3*p.paso*s+4*p.u,skin,()=>{
    if(esp){
     oval(0,0,8,7,skin[0]);T('M-3 -5Q4 -6 6 0',skin[2],1.6)
    }else{
     for(let i=0;i<3;i++)at(i*4-5,-i*2,1,.28*i,()=>{
      P('M-3 9Q-11 2 -3 -12L0 -21Q7 -7 5 1L0 10Z','#566279');
      brillo('M-3 6L-5 -1L0 -18L-1 -2Z',ice);T('M0 6L4 -1','#a8c9dc',1.6)
     })
    }
   },()=>{
    if(esp)for(let y of [-10,-7,-4])at(0,y,1,0,()=>{P('M-6 3Q-7 -6 0 -7L7 -2L6 3Z',steel);T('M-4 0L-2 -4L2 -4',ice,1.4)});
    else{bar(0,-10,0,-4,9,'#422a30');raya(0,-6,9,'#986342',1.7)}
   },()=>{
    at(0,0,1,-.57+1.43*z+.6*p.a-.33*p.c+.97*p.u,()=>{
     if(esp&&!p.libre)cab('yasuo',0,0,1.34,0,()=>nihonto(true),1.04);puno(skin,!esp&&p.c>.32)
    })
   })
  });
  torso(()=>{P('M-19 -9Q-11 5 16 5L13 14L1 21L-15 16L-23 4Z','#246495');T('M-19 -2Q-17 13 3 16M-19 9L-11 15','#70b8d5',2)});
  orejas(skin[0],skin[1]);craneo(skin[0],skin[1]);ojosF('#8a5a3a','#271c28');
  P('M-15 7.4Q-10 12.4 -5 12.2L-3 11.6H3L5 12.2Q10 12.4 15 7.4Q13 15 5.6 17.4H-5.6Q-13 15 -15 7.4Z','#432934',K,1);T('M-3 14.4H3',skin[2],1.2);
  T('M-9 9.6L0 10.8L8 9','#8e443b',1.2);
  P('M-15.8 8Q-21.6 -7 -11.4 -16.2Q1 -22.4 12.4 -15.4L20 -8L15.8 8L13 -1.6L8.6 3.6L6 -4L0 4L-1.8 -4L-6.8 3.4L-9.4 -3L-13.4 3Z','#271c28',K,1.4);
  T('M-14.6 -5Q-11 -14 -3 -16.6M-7.6 -2L-3 -9M8.4 -2L8 -9M9 -15L14.6 -8','#674d52',1.7)
 },-1);

 function mudra(col,hi){
  oval(0,0,5,4,col);
  for(let i=0;i<3;i++)at(3.35*i-1,2,1,-i*.34,()=>{
   bar(0,0,0,8,2.2,col);raya(0,4,2,K,.77);raya(0,7,1.55,hi)
  },1-.16*i);
  oval(-4,3,3.2,3.7,null,K,3.6);oval(-4,3,3.2,3.7,null,col,1.96);perno(0,0,1.35)
 }
 F.zenyatta=ficha(p=>{
  let luz=p.ref?1:p.u,oro=luz>.4, m=oro?'#e89f31':'#808bb1',hi=oro?'#fff5b4':ice,lo=oro?'#a95f20':'#464d6a';
  cab('zenyatta',0,1.55*sin(3*p.t),1,0,()=>{
   pair(()=>{
    at(7,22,1,.5,()=>{oval(0,0,5,9,m);for(let i=-1;i<2;i++)raya(0,4*i,8,lo,1.45)});
    at(12,13,1,-.96,()=>{oval(0,0,9,17,'#ce892a');brillo('M-7 6Q-10 -19 4 -14Q-1 -11 -7 6Z',gold);T('M0 -8Q-4 4 1 12','#8f5429',1.6)})
   });
   P('M-6 12L6 12L5 30L-6 32Z','#a02631');T('M-4 18V29','#ee5a41',1.5);
   oval(0,0,17,18,m);raya(0,15,20,'#bf8238',3);
   pair(s=>{
    let z=golpe(p,s);
    function arm(ang,k){
     at(12,0,k,ang,()=>{
      bar(0,0,10,6,5.1,m);dot(10,6,3.9,lo);
      bar(10,7,16,15,5.4,m);line(9,8,14,15,hi,1.5);perno(10,6,1.76);
      at(16,16,1,-.49,()=>mudra(m,hi))
     })
    }
    if(luz>.06){arm(-1.85,luz);arm(-1.07,luz)}
    arm(-.51+.7*z-.3*p.c+.59*p.a+.06*sin(p.t*2),1+.22*z)
   });
   P('M-12 -9Q-9 -19 0 -18Q13 -18 13 -5L10 9L4 14H-4L-10 9Z',m);
   brillo('M-11 -9Q-8 -16 0 -17L-5 -12L-9 2Z',hi);sombra('M8 -12L12 -6L9 9L4 12Z');
   pair(()=>{oval(11,2,2.4,4,lo);line(3,3,8,2,K,1.85);raya(6,7,4,lo,1)});
   P('M-2 6H2L4 12L0 14L-4 12Z',gold);
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)dot(i*4,-5+j*4,1.27,oro?W:'#abeaff',lo,.8);
   if(!p.libre)for(let i=-4;i<=4;i++){
    let u=i*.49+.049*sin(p.t*2),r=22.4+1.05*sin(3*p.t+i)+4*p.c+4*p.a+6*luz;
    at(r*sin(u),-r*cos(u),1,0,()=>{
     dot(0,0,5.14,'#b67a36');dot(-.43,-.65,4.32,'#f3d16f',null);dot(0,0,2.7,p.a>.35?'#ae79eb':p.c>.35?'#f9f0b0':'#91b5cd','#65584d',.73);dot(-1.3,-1.7,1.15,W,null)
    })
   }
  })
 });

 // Heavy. El asa y el apoyo de Sasha comparten las coordenadas de las dos manos.
 function sasha(p){
  bar(-16,6,16,0,5,'#26222a');bar(0,0,0,20,16,'#282733');
  oval(-8,12,10,12,'#9b9686');oval(-9,10,9,10,'#ece4d3');
  T('M-16 12Q-15 2 -7 2',W,1.6);acero(-9,10,3);raya(-9,15,12,'#74675a',1.8);
  P('M-6 -3H9L13 3L12 21H-4Z','#39363b');
  T('M-3 -1H7L9 2M0 5H7M0 9H7M0 13H7','#817b74',1.6);
  at(5,16,1,0,()=>{
   bar(0,0,0,21,15,'#15141c');
   let ang=p.t*(1+9*p.h+16*p.u);
   for(let i=0;i<6;i++){
    let a=ang+i*pi/3;if(sin(a)<0)continue;
    let x=6*cos(a);bar(x,1,x,22,3.8,'#393b41');line(x-1,2,x-1,20,'#77777a',.91)
   }
   for(let j of [2,17,21]){bar(-8,j,8,j,3.5,'#323039');raya(-2,j-.9,11,'#817d81',.8)}
   oval(0,24,10.1,5.4,'#36323b');oval(0,24,8.5,4,'#131019',null);
   for(let i=0;i<6;i++){let a=ang+i*pi/3;oval(5.5*cos(a),24+2.25*sin(a),1.65,1.04,K,'#767680',.61)}
  });
  bar(10,4,16,0,3,'#696670')
 }
 function bocata(){
  P('M-9 -4L10 1L0 12L-9 5Z','#c38648');
  for(let [y,col] of [[3,'#7aaf39'],[1,'#e24b36'],[-1,'#ffb430'],[-3,'#ffdfa2']])at(0,y,1,0,()=>P('M-9 -2L10 3L-2 9Z',col,K,.74));
  line(-1,2,1,-7,'#ad7438',1.35);dot(1,-6,2.1,'#96b648');dot(1,-6,.8,red,null)
 }
 F.heavy=ficha(p=>{
  const skin=['#ed996b','#a84d37','#ffd29d'],glove=['#302326','#191317','#745246'];
  let pan=p.a>.39||p.ref,arma=!p.libre&&!pan&&p.c<.19,X=3+p.paso*1.6,Y=18-3*p.h+3*p.u;
  torso(()=>{oval(0,-1,30,22,'#ac302d')});
  torso(()=>{P('M-28 6L-23 -17L-8 -19L0 1L11 -19L26 -13L26 12L10 22H-9L-25 16Z','#37282c')});
  const agarre=s=>{let rear=s===p.l;
   return [arma?X+16:pan&&rear?10:24-8*golpe(p,s),arma?Y+(rear?0:6):pan&&rear?17:14+14*golpe(p,s)+6*p.c+3*p.paso*s]
  };
  pair(s=>{
   let [x,y]=agarre(s);
   let dx=x-35,dy=y-6;
   bar(27,-4,35,6,15,skin[0]);bar(35,6,x,y,14,skin[0]);line(34,5,x,y-2,skin[2],3.7);
   at(26,-6,1,-.54,()=>{
    P('M-9 -11Q8 -13 10 -3L11 7H-9Z','#c93437');T('M-6 -8Q5 -11 8 -2','#f4674c',2);
    dot(3,0,4.6,'#eb884b','#962b28',.8);P('M1 -2L3 -3L6 -1L4 2L1 2Z','#ad302c',null)
   });
   at(x,y,1,Math.atan2(-dx,dy),()=>{bar(0,-5,0,-1,13,glove[0]);raya(0,-4,6,skin[0],3.1)})
  });
  for(let i=0;i<10;i++)at(-23+1*i+.145*i*i,-14+5*i-.15*i*i,1,-1.23+.082*i,()=>{
   P('M-1.6 -6H1.6V3L0 6L-1.6 3Z','#66504a',K,.81);P('M-1.6 1H1.6V4L0 6L-1.6 4Z','#e79446',K,.54);raya(0,-4,2.6,ice,1.1)
  });
  cab('heavy',0,-5,1.12,-.07*p.h,()=>{
   orejas(skin[0],'#a55a44');craneo(skin[0],'#c8785c',skin[2]);
   P('M-15.4 6Q-9 11.6 0 10.8Q9 11.6 15.4 6Q14.8 13 9.4 15.8Q0 18.6 -9.4 15.8Q-14.8 13 -15.4 6Z','#9a5747',null);
   ojosF('#337ea5','#67372c');
   P('M-6.6 12.8Q0 14.2 6.6 12.8Q5 17 0 17Q-5 17 -6.6 12.8Z',W,K,1);
   P('M-2.2 8.4L-3.6 11.4Q0 13 3.6 11.4L2.2 8.4Z',skin[0],'#8c4634',.9)
  });
  if(arma)at(X*p.l,Y,p.l,0,()=>sasha(p),1);
  pair(s=>{
   let rear=s===p.l;
   at(...agarre(s),1.34,0,()=>{
    knuckles(...glove);for(let i=-1;i<=1;i++)oval(i*2.7,3,1.48,1.96,skin[0],K,.65);
    if(pan&&rear&&!p.libre)bocata()
   })
  })
 });

 function revolver(){
  bar(0,7,0,22,3.9,'#92909a');line(-1,13,-1,21,ice,1.04);raya(0,21,5,K,1.14);
  P('M-4 0L4 -1L5 10H-4Z','#686674');bar(0,5,0,11,7,'#514f57');
  T('M-2 6V12M1 6V12','#a9a7b2',1.29);P('M3 18L6 21H3Z',steel)
 }
 function mariposa(){
  bar(0,-8,0,6,3.6,'#5e3b2e');raya(0,-7,4,gold,1);
  P('M-2 5L2 5L2 18L-1 27Z',steel);T('M1 7V17L-.5 23',W,.94);
  perno(0,6,1.45)
 }
 F.spy=ficha(p=>{
  const gris=['#282029','#100b12','#655564'],tela=['#885953','#4f3030','#c68673'];
  let cuchillo=p.ref||p.a>.27;
  at(0,0,1,.1*p.c,()=>{
   oval(0,0,20,21,tela[0]);P('M-10 6H10L1 21Z',W);
   P('M-3 9H4L2 12L4 19L0 22L-3 19L-1 12Z','#6d1116');
   pair(()=>P('M4 20L13 11L10 8L15 7L8 -2Z','#ae7969',K,.81))
  });
  pair(s=>{
   let z=golpe(p,s),arma=s===p.l;
   brazo(16,-4,6.69,5-5*z-(arma?0:9*p.c),20+3*s*p.paso+(arma?(cuchillo?13:-4)*z+8*p.a:2*p.c)-5*p.u,tela,()=>{
    oval(0,1,7.44,9,tela[0]);T('M-3 -5V6M0 -7V8M3 -6V7',tela[2],.64)
   },()=>{
    T('M-3 -18V-6M0 -15V-6M3 -17V-6',tela[2],.64);
    P('M-6 -6H6L5 0H-5Z',W);raya(0,-5,10,steel,1)
   },()=>{
    if(arma&&!p.libre)at(0,0,1,-.26+z*(cuchillo?.86:.22)+.4*p.a,cuchillo?mariposa:revolver);
    knuckles(...gris);
    if(!arma&&!p.libre)at(0,3,1,.25+p.c*.4,()=>{
     P('M-6 -4L4 -5L7 3L-4 5Z','#ae9d95');P('M-4 5L7 3L6 10L-5 11Z',steel);
     P('M-3 6L5 5L4 9H-3Z',K,null);
     for(let i=-1;i<=3;i+=2)line(i,6,i,8,W,1.31);raya(0,0,5,gold,1.5)
    })
   })
  });
  cab('spy',0,-3,1,-.12*p.c,()=>{
   craneo('#532b30','#130d2566','#85505a');T('M0 -15V2','#3a1c22',1.2);
   P('M-13 5Q-7 2.4 0 4.4Q7 2.4 13 5Q12.6 11.4 6.4 11.4L0 8.8L-6.4 11.4Q-12.6 11.4 -13 5Z','#dc936c',K,1.1);
   ojosF('#49839c','#532b30',1,-.2);
   P('M-5.6 13.4Q0 11.8 5.6 13.4Q4 16.6 0 16.6Q-4 16.6 -5.6 13.4Z','#dc936c',K,1);T('M-3 14.6Q.6 15.4 3.4 14',K,1);
   bar(3.4,14.4,13,18,1.7,W);line(12.4,17.8,14.4,18.6,'#f0683c',2)
  })
 });

})();
