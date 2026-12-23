/* ASEDIO / Tanda 5. Solo personajes. Canvas 2D, script clásico.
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

 // Visión. El punto de mira es la gema de la frente.
 F.vision=ficha(p=>{
  const pielV=['#ac3b63','#58213f','#f38a9a'],traje=['#365e66','#243644','#7fa1a0'];
  capa(p,27+7*p.u,31+3*p.a,'#e1b458','#926435','#fff0ad');
  torso(()=>{oval(0,0,18,20,traje[0])});
  pair(s=>{
   let z=golpe(p,s);
   T('M0 19L10 10L18 9','#892d48',2);
   brazo(16,-4,6.6,6+8*p.a-10*p.c+5*p.u,18+3*p.paso*s+10*p.c-7*p.u-4*z,traje,()=>{
    oval(0,0,7,7,traje[0]);P('M-8 -3Q0 -11 8 -4L6 -1L0 -3L-6 2Z',gold)
   },()=>{
    P('M-5 0L-6 -9L0 -12L6 -10L5 -2Z',pielV[1]);T('M-4 -9L0 -7L4 -9',gold,1.33);T('M3 -6L3 -3',pielV[2],1.3)
   },()=>at(0,1,1.13,.14-.47*p.a,()=>puno(pielV,p.a<.62)))
  });
  torso(()=>{joya(0,16,1.24,gold)});
  at(0,-4+4*p.h,1,-.07*cos(3*p.t),()=>{
   oval(0,-1,15,16,traje[1]);cara(pielV[0],pielV[1]);
   pair(()=>{
    oval(14,0,2.4,4.7,traje[2]);T('M11 7L9 5L8 9L4 13',pielV[1],1.24);
    P('M2 4L10 1L8 5L4 6Z','#e7fbff',K,.85);
    P('M1 -4Q5 -15 12 -9L15 -1L16 -7Q13 -16 0 -17L-1 -5Z',traje[0]);
    T('M1 -3L5 -12L10 -12','#95b3b0',1.25)
   });
   T('M-2 8L1 9L2 8M-4 12L3 12','#4e1731',1.08);
   joya(0,-2,1.1+.25*p.h,'#ffc32b')
  })
 });

 function deslizador(p){
  cab('vision',0,3,1,.13*sin(p.t*3),()=>{
   pair(()=>{
    at(0,0,1,.2*p.a,()=>{
     P('M0 -7L16 -16L34 -14L47 0L52 17L45 13L46 25L36 12L21 6L9 19L0 21Z','#55556d',K,1.51);
     P('M12 -5L33 -11L44 0L47 10L34 4L23 3Z','#46365c');
     T('M8 -8L32 -13L43 -3M21 5L34 9L44 19',steel,1.95);
     T('M30 -11L29 5M36 -6L33 5',K,1.4);
     P('M33 -13L39 -21L39 -7L35 -4Z',steel);
     perno(33,5);oval(13,1,8,7,'#162535');raya(13,3,9,'#35ea90',2.2)
    })
   });
   P('M-14 6L0 12L14 6L11 19L0 28L-11 19Z',steel);
   P('M-10 14L0 17L10 14L7 21L0 24L-7 21Z','#101724');
   for(let j=-2;j<3;j++)line(3*j,18-Math.abs(j),3*j,21-Math.abs(j),'#33e986',1.8)
  })
 }
 F.duende=ficha(p=>{
  const pal=['#26745b','#143a34','#85cda0'];
  if(!p.ref)deslizador(p);
  torso(()=>{oval(0,0,16,18,pal[1])});
  pair(s=>{
   let z=golpe(p,s);
   brazo(14,-5,6.9,10-12*z+9*p.c,17+12*z-12*p.a+3*s*p.paso+5*p.u,pal,()=>{
    oval(0,0,8,8,pal[0]);T('M-6 -3Q-2 -9 5 -4',pal[2],1.72);T('M-5 3L1 6L6 3',pal[1],1.5)
   },()=>{for(let j=1;j<=4;j++)raya(0,-j*2.16,9,pal[1],1)},()=>{
    if(s===p.l&&!p.libre){
     palma(...pal);dot(0,5,6.5,'#ee7419');oval(-1,5,2.9,6.2,'#ffb631','#a8431d',.92);
     P('M-5 3L-1 5L-4 6ZM5 3L4 6L1 5ZM-4 7L0 8L4 7L1 10L-2 9Z',K,null);
     T('M0 0L-1 -3','#588744',1.87)
    }else palma(...pal,true)
   })
  });
  at(0,-3+3*p.a,1,.06*p.paso,()=>{
   P('M0 -17Q13 -16 15 -7L13 5L9 9L6 17L0 19L-6 17L-9 9L-13 5L-15 -7Q-12 -17 0 -17Z',pal[0]);
   pair(()=>{
    P('M9 -4L15 -17L16 0L11 7L7 5Z',pal[1]);
    T('M11 -4L14 -11L14 -4L12 2',pal[2],1);
    P('M1 3L5 -1L12 -4L10 3L4 6Z',K);
    P('M2 3L10 -2Q10 4 4 4Z','#ffd574',null);
    T('M1 0L5 -5L10 -6',pal[2],1.2)
   });
   P('M-8 6L0 8L8 6L5 15H-5Z','#491828');
   for(let i=-2;i<=2;i++)at(i*2.55,7.9-Math.abs(i)*.45,1,0,()=>P('M-1 0H1L0 3ZM-1 6H1L0 4Z',W,null));
   T('M-9 -10Q-6 -15 -1 -14M-5 -9L0 -4L3 -9M-3 16H3',pal[2],1.4)
  })
 });

 // Cada brazo de Octopus sigue su propia curva. La pinza se orienta hacia el frente.
 function pinza(apertura){
  for(let i=-1;i<=1;i++)at(0,0,1,i*(.52+.71*apertura),()=>{
   P('M-2 2L-2 10L0 16L2 9L2 1Z','#7f819b');
   T('M-1 4L-1 9L0 13',ice,1.15)
  });
  dot(0,0,5.75,steel);dot(0,0,3.54,'#582445');dot(0,0,2.36,'#ff4169',null);dot(-.55,-.55,1.07,W,null)
 }
 function tentaculo(p,s,alto){
  let h=golpe(p,s),fase=sin(p.t*3+s*1.6+alto*2)+s*p.paso;
  let x=alto?36+4*fase-14*p.a:39-26*h-17*p.c+3*fase,
      y=alto?-23+3*fase+46*p.a+16*p.u:23+22*h+2*fase+10*p.c,
      cx=alto?45:50,cy=alto?-46:-10;
  if(p.ref){x*=.81;y*=.76;cx*=.7;cy*=.67}
  let px=8,py=-8,a=0,m=octo.tent&&octo.tent[(alto?2:0)+(s>0?0:1)],k=m?m.k:0,c1x=alto?17:47,c1y=alto?-45:-18,c2x=cx,c2y=alto?cy:25;
  const v=(d,h)=>d+(h-d)*k;
  if(k>0){x=v(x,s*m.x);y=v(y,m.y);c1x=v(c1x,m.cx!==undefined?s*m.cx:24);c1y=v(c1y,m.cy??(alto?-26:-14));c2x=v(c2x,s*m.x*.74+15);c2y=v(c2y,m.y*.74)}
  const n=Math.max(13,Math.min(34,Math.round(Math.hypot(x,y)/5.4)));
  g.save();if(octo.tg)g.rotate(s*octo.tg);
  for(let j=1;j<=n;j++){
   let f=j/n,r=1-f,
    nx=8*r*r*r+3*c1x*r*r*f+3*c2x*r*f*f+x*f*f*f,
    ny=-8*r*r*r+3*c1y*r*r*f+3*c2y*r*f*f+y*f*f*f;
   a=Math.atan2(px-nx,ny-py);
   bar(px,py,nx,ny,6.2,'#686981');
   line(px-.95,py-1,nx-.95,ny-1,'#c7c9e0',3.65);
   at(nx,ny,1,a,()=>{raya(0,0,6.7,'#38384e',1.57);raya(-1,-1,2.6,W,.85)});
   px=nx;py=ny
  }
  const giro=alto?.82-.65*p.a:.28+.25*h;
  at(x,y,.95+.2*k,giro+Math.atan2(Math.sin(a-giro),Math.cos(a-giro))*Math.min(1,k*1.6),()=>pinza(v(alto?.65+p.c*.32:1-h*.9,m?m.ab??.1:0)));
  g.restore()
 }
 F.octopus=(ctx,t,o={})=>{octo=o;octopus(ctx,t,o)};
 let octo={};
 const octopus=ficha(p=>{
  const guantes=['#f5c13a','#ac631b','#fff5a2'];
  pair(s=>tentaculo(p,s,1));
  capa(p,25,22,'#89502f','#492827','#d38b4e');oval(0,2,20,20,'#4ba74b');
  pair(s=>{
   P('M5 19L10 1L5 -12L17 -8L21 14L12 10L16 16Z','#906038');
   T('M7 16L16 5L11 3L17 -5','#d28a55',1.41);
   brazo(17,-4,7.5,4-7*p.u,18+5*p.a+2*s*p.paso-8*p.c,['#855032','#512d27','#d99851'],vacio,()=>{
    P('M-6 -2L-7 -8L5 -9L6 -3Z','#5d3328');perno(2,-6)
   },()=>puno(guantes,p.u>.35||s<0));
   tentaculo(p,s,0)
  });
  cab('duende',0,-3,1,.07*p.u,()=>{
   oval(0,1,15.6,16,'#f4b588');T('M-9 9Q0 17 10 8','#af593c',1);
   P('M-7 8Q0 10 8 7Q2 14 -7 8Z',W,K,.84);
   P('M-15 4L-17 -5Q-16 -17 0 -17Q15 -16 17 -5L15 4L10 -3L5 -2L3 -6L2 -2H-7L-9 -5L-10 -2H-14Z','#542f2a');
   T('M-12 -7Q-8 -13 0 -14M-6 -6L-2 -11M6 -11L9 -7','#a66743',1.55);
   raya(0,2,29,K,3.16);
   pair(()=>{oval(7,2,6.56,4.76,K,K,1,.16);oval(7,2,4.48,3,'#ce1f38',null);T('M5 2L7 0L9 1','#ff8994',1.1)})
  })
 });

 // Daredevil. Dos bastones independientes con el agarre en el centro.
 F.daredevil=ficha(p=>{
  const pal=['#bb2c39','#621329','#fd6350'];
  torso(()=>{oval(0,0,18,21,pal[1])});
  pair(s=>{
   let z=golpe(p,s);
   brazo(16,-4,7.36,5-9*z+5*p.c,18+3*s*p.paso+12*z+6*p.a-5*p.u,pal,()=>{
    oval(0,1,7.8,7.96,pal[0]);T('M-6 -3Q-4 -7 2 -6',pal[2],1.2)
   },()=>{
    for(let i=0;i<3;i++)line(-5,-4-i*2.7,5,-2-i*2.7,pal[1],1.3)
   },()=>{
    if(!p.libre)at(0,0,1,-.38+1.16*z+.5*p.a-.7*p.u,()=>{
     bar(0,-11,0,21,3.8,'#961e2b');line(-.86,2,-.86,20,pal[2],1.07);
     raya(0,20,3.8,steel,1.3);raya(0,-10,3.5,steel,1.15)
    });
    puno(pal,p.libre&&p.a>.3)
   })
  });
  at(-1.2,-13,.86,0,()=>T('M-3 -4V2Q3 3 2 -1Q2 -4 -3 -4M0 -2V4Q6 5 6 1Q6 -2 0 -2',pal[2],1.3));   // las dos D, en el traje por detrás de la cabeza
  cab('daredevil',0,-3,1,-.2*p.c,()=>{
   pair(()=>{P('M5 -11L12 -25L14.4 -7Q9 -6 5 -11Z',pal[1]);brillo('M6.8 -11L11.4 -21L10.6 -9Z',pal[2])});
   craneo(pal[0],pal[1]);T('M-12.6 -4Q-10 -11.6 -3 -13.4',pal[2],1.9);T('M0 -15V3',pal[1],1.3);
   P('M-11.6 9L-4.4 10.4L0 8.4L4.4 10.4L11.6 9Q10.6 13.8 4.8 16.2H-4.8Q-10.6 13.8 -11.6 9Z','#dfa180');
   brillo('M5 10.4L11.4 9.2Q10.4 13.8 4.6 16H0Q6 13.6 5 10.4Z','#a06154');T('M-4 13.6L0 12.9L4 13.6',K,1.2);
   pair(()=>{P('M.8 8.4L4 4.6L13.4 1.8L11.4 7.8L5 9.6Z',K);P('M3.6 7.8L11.4 4L9.4 7.2L5.4 8.4Z','#ff5142',null)})
  })
 });

 // Silver Surfer. Reflejos recortados directamente en la silueta.
 F.surfer=ficha(p=>{
  const pal=['#9caec1','#40516a','#fafefe'];
  if(!p.libre)at(0,0,1,-.34+.23*sin(p.t*2)+1.62*p.c,()=>{
   P('M0 -46C-17 -41 -19 36 0 49C19 36 17 -41 0 -46Z','#596d86');
   P('M0 -45C-14 -39 -18 33 0 46C16 26 15 -38 0 -45Z','#c6d9e8',K,.78);
   brillo('M-10 -25Q-8 -42 0 -44L6 -36L-9 -21ZM-10 25L10 19L6 29L-6 34Z',W);
   T('M0 -43V44','#8399b6',.81)
  });
  torso(()=>{oval(0,-1,18,20,pal[1])});pair(s=>{
   let z=golpe(p,s);
   oval(7,8,9,8,pal[0]);T('M2 12Q8 16 15 9',ice,1.42);
   brazo(15,-3,7,6+9*p.a+3*p.u-10*z,18+3*s*p.paso+10*z-11*p.a+6*p.c*s,pal,()=>{
    oval(0,0,7.51,7.7,pal[0]);brillo('M-7 0Q-5 -8 3 -6L-1 -3L4 -1L-3 -1Z');
    sombra('M-1 5L6 0L5 4L0 7Z')
   },()=>{
    P('M-5 -1L-6 -9L-1 -12L5 -8L4 -2Z',pal[0],null);
    brillo('M-4 -2L-5 -8L0 -11L-2 -3Z');T('M4 -7L3 -3',pal[1],1.43)
   },()=>at(0,1,1.1,.2*p.a,()=>puno(pal,z>.24||p.a>.48||p.u>.33)))
  });
  cab('surfer',0,-3,1,.18*p.a,()=>{
   craneo(pal[0],pal[1]);
   brillo('M-14.4 3Q-16 -11 -3 -14.8Q-10 -8.6 -8.4 -1L-11.4 5Z');
   brillo('M3 -14.8Q12 -12 14 -3L8.6 -8.6L6 -2.4L.6 -9Z',ice);
   brillo('M-13 9L-9 11.6L-4 10.6L0 12L4 10.6L10 11.4L7 14.6Q0 17 -7 14.6Z',pal[1]);
   pair(()=>{P('M1.3 8.6L12 4.2L9.4 10L4.4 11Z',K);brillo('M3.6 9L10 6.2L8.2 9.2L5 10Z');T('M12.4 9L9 11.6',ice,1.3)});
   T('M0 6.6L-1 11H1M-4 13.8H4',W,1.3);T('M-2.4 15.2H2.4',K,.9)
  })
 });

 // Homelander
 function aguila(){
  P('M-9 -5L-3 -9L10 -6L8 -1L5 -2L5 2L2 1L0 5L-6 0Z','#b88845');
  T('M-4 -7L7 -5M-4 -4L4 -2M-4 -2L0 1','#ffe69e',1.24);
  P('M-7 -5L-2 -4L0 2L-4 6L-4 3L-7 2Z',ice);dot(-4,0,.92,K,null)
 }
 F.homelander=ficha(p=>{
  const pal=['#ad2634','#66182a','#f95b51'],blue=['#144081','#0c244e','#407bbe'];
  at(0,-3,1,.09*sin(p.t*4)+.14*p.paso,()=>{
   P('M-17 8L-31 -32Q-17 -36 -3 -32Q9 -28 30 -34L17 8Z','#aa2339');
   brillo('M-22 -33L-16 -33L-9 -1L-14 -1ZM-7 -32L0 -31L1 -3L-4 -2ZM7 -30L14 -31L8 -1L4 -2ZM21 -31L29 -33L16 2L13 0Z','#fff7e2');
   sombra('M-25 -33L-11 0L-16 0ZM-10 -33L-4 -31L0 0ZM6 -31L13 -31L7 -4Z')
  });
  oval(0,-4,19,14,blue[0]);
  pair(s=>{
   let z=golpe(p,s),foto=s===p.l?(p.ref?1:p.c):0;
   brazo(16,-4,7.33,5-9*z+5*p.u+6*foto,18+3*s*p.paso+14*z-8*p.a+6*foto-9*p.u,blue,aguila,()=>{
    P('M-6 -1L-6 -11L6 -10L5 -2Z','#a75b3b');T('M-5 -9L4 -5M-5 -5L4 -9M-5 -3H5',gold,1.1)
   },()=>{
    if(foto>.38){bar(-2,2,-5,11,2.77,pal[0]);bar(0,2,3,11,2.77,pal[0])}
    knuckles(...pal)
   })
  });
  // CABEZA vista desde arriba: peinado hacia atrás de y=-18 a y=+2; frente corta, ojos en y=+8, boca en y=+13
  cab('homelander',0,-2,1,-.13*p.c,()=>{
   pair(()=>oval(14.4,6,2.5,3.6,piel[0]));
   P('M-14 -1H14L13.8 7Q12 13.4 5 16.4H-5Q-12 13.4 -13.8 7Z',piel[0]);
   brillo('M9 0H13.6L13.4 7Q11.6 13 5 16L9 10Z','#e09a68');
   pair(()=>{
    oval(6,8.4,4.1,2.7,W,K,.75);iris(6,8.5,1.75,2.3,p.a+p.u>.25?red:'#2977be');
    T('M1.6 5.8Q6 2.8 11.4 4.8','#91552d',2.1)
   });
   T('M-.8 10.2Q0 11 1 10.2','#b5714a',1);
   P('M-5.8 12.4Q.6 14.4 6.4 12Q3 16.8 -5.8 12.4Z',W,K,.85);
   P('M-14.8 6L-16.4 -5Q-14.6 -17.6 -1 -18.6Q13.6 -18.4 16.4 -5L14.8 6L12.6 1.4Q7 3.4 2 1.6Q-4 -.6 -9 2.6L-12.6 1.6Z','#df9e4c');
   brillo('M-14.4 -4Q-12.6 -16 -1 -17.4Q9 -17 12.6 -9Q4 -12 -2 -4L-3.6 -.6Q-8 -.8 -11.6 .4Z','#ffdf89');
   brillo('M10.4 -11Q15.4 -6 14 3L12.4 .4Q12.4 -6 10.4 -11Z','#b8752f');
   T('M-9.6 -1.6Q-9 -10 -2 -14.6M-5.4 -1.6Q-3.6 -8 3 -12.4M0 .2Q2 -5.4 8.6 -8.6','#fff2bc',1.3);
   T('M4 1Q6 -4 11.6 -6','#a8662c',1.1)
  })
 });

 // Darkseid
 F.darkseid=ficha(p=>{
  const rock=['#697a86','#3a4351','#b0bec1'],blue='#245377';
  torso(()=>{oval(0,1,23,22,blue);T('M-18 2L-9 17L0 21L9 17L18 2','#102639',2.4)});
  pair(s=>{
   let z=golpe(p,s),back=(p.ref?1:p.a)*(1-z);
   brazo(20,-3,10.36,5-14*z-9*back+6*p.c,18+15*z+2*s*p.paso-32*back+3*p.u,rock,()=>{
    oval(0,0,8.52,8.69,rock[0]);T('M-6 -4L-5 -6L-2 -6M3 1L4 5L2 7',rock[1],.86);
    T('M-7 -1Q-6 -7 -2 -7',rock[2],1.37)
   },()=>{
    P('M-6 -1L-7 -9L0 -7L7 -9L6 -1Z',blue);
    T('M-6 -6L0 -4L6 -6','#6592b0',1.1)
   },()=>at(0,1,1.24+.19*z,0,()=>{
    puno(rock,p.u>.33||p.c>.52);T('M-2 -3L0 -1L-1 1L1 3',rock[1],.92)
   }))
  });
  cab('darkseid',0,-3,1.1,.06*p.c,()=>{
   craneo(blue,undefined,'#4a7fae');
   P('M-13.4 4Q-13 -5 -8 -6L0 -3.6L8 -6Q13 -5 13.4 4L12 11.6L7 16.6H-7L-12 11.6Z',rock[0]);
   brillo('M8 -5.6Q12.6 -4 13 4L11.6 11.4L7 16H1L8 10Z',rock[1]);
   pair(()=>{P('M.4 7L5 4.4L13.4 4L10.4 9.6L5 10Z',K);T('M3.4 7.7L11.4 6.4','#ff352c',2.4);line(5,7.4,9.4,6.7,'#ffb34a',1);T('M1 3.4L6 1L11.6 1.6M12 10.6L8.6 12',rock[1],1.4)});
   T('M-2.6 11L0 12L2.6 11M-6.4 15L-2 13.4L6 14.4',K,1.4);T('M-11 -1L-6 -3L-2 .4M-11.4 10L-9 12',rock[2],1.3)
  })
 });

 // Raven
 F.raven=ficha(p=>{
  const vio=['#351283','#140948','#6840bd'],pielR=['#c4c4ca','#77778c',W],trigon=p.u>.44||p.ref;
  at(0,0,1,.12*sin(p.t*3),()=>{
   P('M-16 7Q-22 -8 -34 -19L-24 -20L-31 -32L-11 -28L2 -37L16 -29L36 -30L28 -16L33 -12L16 12Z',vio[1]);
   brillo('M-30 -19L-23 -19L-27 -30L-11 -27L-1 -33L-10 -25L-5 -9L-17 -21L-15 -4Z',vio[0])
  });
  torso(()=>{oval(0,1,16,19,K)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(15,-3,6.12,6-11*z+7*p.u-4*p.c,17+12*z+2*s*p.paso-12*p.a+4*p.c,[K,'#09061a','#31205b'],()=>{
    oval(0,1,7,7,vio[0])
   },()=>{oval(0,-4,7,4,vio[0]);raya(0,-5,9,vio[2],1.2)},()=>at(0,1,1.14,-.25+.41*p.a,()=>puno(pielR,s===p.l||p.a>.3||p.u>.3)))
  });
  cab('raven',0,-4,1,-.11*p.c,()=>{
   P('M-17 9L-18 -6Q-16 -18 1 -21L12 -16L19 2L15 12L4 18H-6Z',vio[0]);
   P('M-14 3L-9 -7L0 0L10 -7L14 3L11 12L0 17L-12 11Z','#080818');
   P('M-11 7L-6 10L0 7L8 10L11 7L9 12L0 16L-9 12Z',pielR[0],null);
   pair(()=>{
    P('M2 5L11 1Q9 9 2 5Z',trigon?red:W,null);
    if(trigon)P('M4 1L11 -4Q9 1 4 1Z',red,null);
    else iris(6,4.52,1.38,1.45,'#6135cb')
   });
   T('M-3 12L2 12',K,.88);joya(0,.1,.61,'#ec3144');
   T('M-15 -5Q-11 -15 1 -18L7 -15',vio[2],1.82)
  });
  dot(0,15,4.12,gold);dot(0,15,2.95,'#ad1328');dot(-1,14,.91,W,null)
 });

 // Spawn. Los eslabones alternan de plano a lo largo de la cadena.
 function calavera(){
  P('M-5 0Q-6 -6 0 -6Q6 -6 5 0L3 2L2 6H-2L-3 2Z','#dbd5bb');
  pair(()=>{oval(2.4,-.14,1.55,1,K,null,1,-.42);line(1,3,1,5,K,.68)});
  dot(0,1.8,.72,K,null)
 }
 function cadena(n,x0,y0,x1,y1,h){
  let x=x0,y=y0;
  for(let i=1;i<=n;i++){
   let f=i/n,u=x0+(x1-x0)*f,v=y0+(y1-y0)*f+4*h*f*(1-f);
   at((x+u)/2,(y+v)/2,1,Math.atan2(v-y,u-x),()=>{
    let l=Math.hypot(u-x,v-y)*.77;
    oval(0,0,l,i%2?1.84:1.04,'#343441',K,1.55);oval(0,0,l-.25,i%2?1.56:.76,null,ice,.87)
   });x=u;y=v
  }
 }
 F.spawn=ficha(p=>{
  const negro=['#322d49','#0d0e18','#736d9b'],rojo='#ca2238';
  pair(s=>{
   at(4,-4,1+.19*p.u,-.13*sin(3*p.t+s)+.23*p.a,()=>{
    P('M-6 13L-8 -21L11 -32L4 -21L30 -42L26 -27L50 -32L40 -16L48 -18Q38 5 24 11L31 -4L14 8Z','#73182c');
    brillo('M-4 -1L22 -31L10 -13L47 -30Q24 -7 33 -13L20 6Z',rojo);
    T('M11 -9L21 -15L39 -24','#f7604b',1.45)
   });
   P('M8 -2L20 -36L33 -40L17 -2Z',rojo);
   T('M11 -7L21 -34L29 -38','#fa5849',1.49)
  });
  torso(()=>{oval(0,3,19,18,negro[1])});
  pair(s=>{
   let z=golpe(p,s);
   P('M2 19L6 5L16 1L8 17Z',ice);
   brazo(18,-2,7.53,6-10*z+8*p.a,18+3*s*p.paso+14*z+6*p.c-9*p.u,negro,()=>{
    oval(0,0,8.5,8,negro[0]);T('M-5 -5L-2 -7L5 -5',negro[2],1.33)
   },()=>{
    P('M-7 -10L6 -11L7 -3L-6 -1Z',rojo);
    for(let i=-1;i<=1;i++)at(i*5,-6,1,-i*.86,()=>P('M-2 0L0 6L2 0Z',ice,K,.8))
   },()=>{
    if(!p.libre)cadena(8,0,1,18+6*p.u,7+14*z,9+1.6*sin(s+3*p.t));
    puno(negro,p.c>.25||p.libre)
   });
   at(16,3,.8,.2,calavera)
  });
  cab('spawn',0,-4,1,.09*p.u,()=>{
   oval(0,0,15,17,'#0a0a13');pair(()=>{
    P('M2 -16L3 -10L7 -12L5 -7L1 -3L2 4Q9 6 6 14L12 9L15 1L13 -10L9 -13L8 -8L6 -15Z',ice,K,.81);
    T('M2 1L11 -1L8 4L4 4Z',K,1.3);
    P('M3 2L12 -1L8 4L5 4Z','#a3ff36',K,.63)
   })
  });
  cadena(9,-13,7,13,7,9);at(0,17,.75,0,calavera)
 });

})();
