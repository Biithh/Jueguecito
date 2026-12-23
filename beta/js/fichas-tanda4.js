/* ASEDIO / Tanda 4. Solo personajes. Canvas 2D, script clásico.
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
    escudo:o.sinEscudo,ref:o.forma==='alternativa',libre:o.sinArma,forma:o.forma};
   g.translate(.66*paso,o.retrato?0:.46*sin(3*t)+.85*paso*paso);
   g.rotate(.056*paso-.087*l*p.h);
   g.translate(0,-2*p.q);
   g.scale(1+.045*p.q,1-.055*p.q);
   draw(p);
  }finally{g.restore();g=prev}
 }}
 // Cada brazo va desde el hombro al puño. El equipo se dibuja en la matriz de la mano.
 function brazo(x,y,w,dx,dy,pal,hombro,antebrazo,mano){
  const [m,b,h]=pal,A=Math.atan2(-dx,dy),l=Math.hypot(dx,dy);w*=Estilo.grueso();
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
 // Todas las manos son el mismo puño; las garras, si las tiene, asoman por delante.
 function palma(c,tono,luz,claws=false){
  knuckles(c,tono,luz);
  if(claws)for(let i=-1;i<2;i++)P(`M${i*2.7-1.1} 4L${i*2.9} 9.4L${i*2.7+1.1} 4Z`,luz,K,.7)
 }
 const piel=['#ffcb94','#bc7353','#fff0cb'],nieve=[W,'#aea8bd','#ffffff'];
 function puno(pal,abierta){if(abierta)palma(...pal);else knuckles(...pal)}

 const vacio=()=>{};
 function iris(x,y,w,h,c){
  oval(x,y,w,h,c,K,.56);oval(x+.05,y+.27,w*.52,h*.72,K,null);
  dot(x-.26*w,y-.35*h,.31*w,W,null)
 }
 function guante(){
  oval(0,-5,6.1,3.8,ice);T('M-4 -6Q0 -8 3 -6',W,1.3)
 }
 function mango(){
  bar(0,-7,0,9,3.7,'#523438');
  for(let i=0;i<4;i++)line(-1.6,i*3-5,1.6,i*3-4,'#cc8542',.92)
 }
 function acero(x,y,r){dot(x,y,r,'#615760');dot(x-.15*r,y-.25*r,.7*r,steel,null);dot(x-.35*r,y-.44*r,.23*r,W,null)}

 // 01 · Super Sonic
 F.vsupersonic=ficha(p=>{
  const sol='#ffdc27',miel='#ee9213',luz='#fff58e';
  oval(0,0,13,16,sol);oval(0,8,7.3,9,piel[0]);
  pair(s=>{
   let z=golpe(p,s);
   at(11,-8,1,.49+.16*s*p.paso,()=>{
    oval(0,-9,5,8,'#e82831');T('M-4 -9H4',W,2.7);P('M1 -11H5V-7H1Z',gold,K,.62);oval(0,-3,6,3,W)
   });
   brazo(12,1,4.2,6-10*z+8*p.c-3*p.q,14+4*s*p.paso+14*z-14*p.a-9*p.u,piel,vacio,vacio,()=>{
    at(0,0,1.86+.25*z,.17-.55*z,()=>{guante();puno(nieve,p.c>.43)})
   })
  });
  cab('vsupersonic',0,-3,1,.045*sin(3*p.t)+.09*p.a,()=>{
   P('M-13 9Q-22 4 -27 -12L-16 -9Q-25 -18 -21 -30L-8 -16L-5 -23L0 -37Q8 -30 9 -17L22 -29Q24 -17 16 -9L27 -13Q23 3 14 9Z',sol,K,1.45);
   brillo('M-24 -10L-12 -6L-19 -19L-5 -10L-4 -20L4 -11L17 -20L12 -7L23 -10L14 5H-11Z',miel);
   T('M-19 -25L-12 -16M-4 -18L0 -33L2 -27M12 -16L20 -25',luz,1.68);
   dot(0,1,15.8,sol,K,1.12);
   pair(()=>{
    P('M7 -10L15 -18L15 -5Z',sol,K,1.01);
    brillo('M10 -10L14 -15L14 -7Z','#f4ac5b')
   });
   brillo('M-14 -2Q-10 -14 2 -12L-7 -8L-11 -2Z',luz);
   P('M0 5C-3 5 -8 -3 -12 -3C-18 17 -2 14 0 14C8 14 17 10 12 -3C6 -2 3 5 0 5Z',W,K,.89);
   pair(()=>{iris(5.2,7,1.98,3.8,'#dc1824');T('M1 4L10 -3',miel,1.04)});
   P('M-13 9Q-8 12 0 10Q7 12 13 9Q11 17 0 18Q-12 17 -13 9Z','#ffcb86',K,.89);
   oval(0,10.8,2.61,1.86,K);dot(-.8,10.2,.72,ice,null);T('M3 15Q6 13 8 14',K,.85)
  })
 });
 // 02 · Mario Odyssey. La misma gorra cambia de la cabeza a la mano.
 function cappy(){
  P('M-16 0Q-20 -13 0 -15Q19 -14 16 1L12 5H-12Z','#dd1f2c',K,1.47);
  brillo('M-14 -3Q-14 -11 -3 -12L-8 -9L-10 -4Z','#ff6860');
  pair(()=>{oval(5,-5,5.3,7.48,'#292231',K,1,-.17);
   oval(5,-4,4.12,6.16,W,null,1,-.17);iris(4.52,-2.61,2.49,3.83,'#d12431')});
  P('M-14 1Q0 -3 14 1L16 4Q13 7 0 5Q-16 7 -16 3Z','#f63737',K,.9);
  T('M-12 2Q-6 0 3 1','#ff8270',1.11)
 }
 F.vodyssey=ficha(p=>{
  const suelta=p.libre||p.ref||p.forma==='mano',pasa=p.forma==='mano'||p.h>.04;
  torso(()=>{oval(0,2,18,18,'#225eba')});
  pair(s=>{
   const z=golpe(p,s),lleva=!p.libre&&!p.ref&&pasa&&s===p.l;
   brazo(16,-1,6.7,3+6*p.a-4*z-5*p.q+8*p.u,16+3*s*p.paso+14*z-15*p.c-6*p.u,
    ['#e43133','#a3112f','#ff6f54'],()=>{
     oval(0,1,7,7,'#e72e31');P('M-7 -5L-3 -7L0 8L-6 7Z','#2979d6')
    },guante,()=>{
     puno(nieve,p.c>.3||z>.1||p.u>.2);
     if(lleva)at(0,8,.78,.28-.71*p.h,cappy)
    });
   dot(9,15,2.5,gold,K,.85);dot(8.43,14.18,.86,W,null)
  });
  cab('vodyssey',0,-3,1,.08*p.c,()=>{
   pair(()=>{oval(14,4,3.99,5,'#f1a06e');T('M14 4L15 2L16 5','#9d4c37',.94)});
   dot(0,1,15.64,'#ffb779',K,1.23);
   P('M-15 6L-17 -6Q-15 -15 -10 -13Q-7 -22 5 -16Q17 -16 16 -5L14 7L11 4L10 -4Q5 -1 0 -5L-10 -3L-11 5Z','#79321f');
   T('M-13 -6L-10 -10M-7 -11Q-2 -17 4 -12L8 -10','#c36432',1.6);
   pair(()=>{oval(5.75,4.4,3.49,4.91,W,K,.56);iris(5.23,5,2.31,3.67,'#278be0');
    T('M2 .2Q5 -5 10 -2','#3b2024',1.67)});
   oval(0,12,5.1,3.66,'#531e2d');oval(0,14,2.9,1.26,'#ed6561',null);
   pair(()=>P('M0 8Q6 11 13 7Q13 12 10 12Q10 15 7 14Q4 16 0 12Z','#39202a',K,.84));
   oval(0,8,5.77,4.61,'#ffa770','#a34e32',.73);oval(-1.47,6.8,2.45,1.21,'#ffd3a0',null);
   if(!suelta&&!pasa)at(0,-8.4,1,.04*sin(p.t*3),cappy)
  })
 });
 // 03 · X. Un cañón en el lado elegido, guante en el otro.
 function buster(q){
  P('M-6 -9L6 -9Q12 -3 7 10L4 13H-4L-8 8Q-12 -4 -6 -9Z','#164f99');
  brillo('M-6 -8H2Q8 -3 5 6L-5 9Q-11 1 -6 -8Z','#008cdb');
  oval(-4,-3,2,4,'#45c8ff',null,1,.37);
  T('M6 -3L6 3M5 5L4 7',ice,1.25);
  P('M-6 8H6L5 14H-5Z','#414158');oval(0,14,5.18,2.32,'#1a1b29');
  oval(0,14,2.98,1.24,q>.5?'#ffcd52':red,null)
 }
 F.vmegax=ficha(p=>{
  const blue='#057ed3',night='#143e80',sky='#78e5ff';
  torso(()=>{oval(0,2,20,18,night);P('M-16 8L0 2L16 8L10 17L0 21L-10 17Z',sky)});
  pair(s=>{
   const gun=s===p.l,z=golpe(p,s),c=p.c;
   brazo(17,-4,7.86,3-7*z-6*p.q+5*p.a,19+3*s*p.paso+7*z-9*p.a+8*p.u,
    [sky,night,'#b7fcff'],()=>{
     oval(0,0,7.8,8.5,night);oval(-1,-1,6.84,7.43,blue,K,.73);oval(-3,-4,2,1.2,sky,null,1,-.5);
     if(c>.1)at(0,0,c,0,()=>P('M-9 0L-6 -9L5 -10L10 -2L5 3L1 -3Z',W))
    },()=>{if(!gun){oval(0,-4,6.31,7.2,blue);T('M-4 -6L-2 -9',sky,1.57)}},()=>{
     if(gun)at(0,0,1,.035-.035*z,()=>buster(p.q));
     else knuckles(...nieve)
    })
  });
  at(0,-5,1,.07*p.a,()=>{
   dot(0,0,15.8,blue,K,1.56);
   P('M-12 1L0 -2L12 0Q11 17 0 17Q-12 15 -12 1Z','#ffc7a6');
   pair(()=>{
    oval(15,1,3.6,6.72,'#393e53');oval(16,2,1.7,4.11,'#cc2d27');
    P('M1 7L10 1Q9 12 3 9Z',W,K,.68);iris(5,6.64,1.25,2.26,'#128e70');
    P('M0 6L8 -7L15 -4L13 3L11 0Z',sky,K,.84)
   });
   P('M-4 -16Q0 -18 4 -16L3 -5L0 2L-3 -5Z',sky);
   P('M-3 -6L0 -8L3 -6L0 2Z','#db312e',K,.7);
   T('M-1 -5L0 -6M-3 -14L-2 -9M-12 -8L-8 -12',ice,1.11);T('M-3 13Q0 12 3 13',K,.92)
  })
 });
 // 04 · Slayer. Escudo sierra, trituradora y mayal encadenado.
 function sierraEscudo(t){
  cab('vmegax',0,0,1.04,t,()=>{
   for(let j=0;j<12;j++)at(0,0,1,j*tau/12,()=>{
    P('M-4 -14L-1 -19L4 -16L3 -12Z','#aaa390',K,.84);T('M-2 -16L-1 -18L2 -16',ice,.7)
   })
  });
  dot(0,0,15.7,'#6a5441');dot(0,0,13.43,'#818845');dot(0,0,11.86,'#a4aa5e','#514f37',.65);
  for(let i=0;i<8;i++)at(0,0,1,i*pi/4,()=>{
   P('M-2 -15L0 -9L2 -15Z','#928570',K,.74);perno(0,-14,.85)
  });
  P('M-6 -4L-2 -2L-3 -8L0 -5L1 -1L6 -3L5 0L2 1L0 8L-1 4L-5 7L-3 2L-1 1L-2 0L-6 -1Z','#74252a',null);
  T('M-9 -6L-7 -8M5 8L8 4','#d1d896',.79)
 }
 function mayal(p){
  mango();let x=0,y=8;
  for(let j=0;j<7;j++){
   const a=.46*sin(j*.46+p.t*3)*(1-p.c);
   x+=3*sin(a);y+=3*cos(a);
   at(x,y,1,-a,()=>{oval(0,0,j%2?1.8:1,2.4,null,K,2.08);oval(0,0,j%2?1.8:1,2.4,null,steel,.94)})
  }
  at(x,y+5,1,p.t,()=>{
   for(let j=0;j<7;j++)at(0,0,1,tau*j/7,()=>P('M-2 4L0 10L2 4Z','#a99e8e',K,.75));
   dot(0,0,6,'#47433b');acero(0,0,3.54)
  })
 }
 function trituradora(){
  P('M-6 -8H6L8 4L6 19H-6L-8 4Z','#4a443d');
  P('M-6 7L-4 16H4L6 7L3 3H-3Z','#24232a');T('M-4 9H4M-4 12H4M-4 15H4','#c27d46',1.23);
  pair(()=>{T('M6 2L5 12','#a69782',1.5);perno(5,5,.88)});
  P('M-6 16H6V21H-6Z','#847b68');T('M-4 19H4',K,2.44);
  P('M-5 -3L0 -6L5 -3L4 2L2 3L1 6H-2L-2 3L-4 2Z','#dbcc99');pair(()=>dot(2,0,1.25,K,null))
 }
 F.vdarkages=ficha(p=>{
  const verde='#717d48',laton='#ada56e',hierro='#393d36';
  at(0,-5,1,.095*sin(p.t*3),()=>{
   P('M-20 10L-31 -14L-25 -12L-31 -24L-24 -20L-22 -30L-11 -24L-8 -29L6 -26L13 -31L18 -24L29 -30L26 -19L33 -24L25 -7L32 -9L22 9Z','#282228');
   pair(()=>{brillo('M4 3L8 -21L11 -17L17 -23L16 -14L23 -22L20 -11L27 -16L20 2Z','#4d3e37');T('M12 -12L15 -18M17 -8L21 -15','#78614a',1.18)})
  });
  torso(()=>{oval(0,0,23,20,verde);P('M-14 11H14L8 19L-5 21Z',hierro)});
  torso(()=>{T('M-11 13L-3 17H5L10 12',laton,1.39)});
  pair(s=>{
   const esc=s!==p.l,z=esc?p.a:p.h;
   brazo(21,-5,8.48,2-9*z+5*p.u-4*p.q,18+3*s*p.paso+11*z+5*p.c-9*p.u,
    [hierro,'#1d2024','#676551'],()=>{
     P('M-6 4L-7 -4L-1 -10L7 -7L9 3L6 7Z',verde);
     T('M-4 -4L0 -8L6 -5',laton,1.54);
     for(let j=0;j<3;j++)at(7,-4+j*3,1,.15*j,()=>P('M0 2L5 -3L0 -1Z',steel,K,.78));perno(4,2)
    },()=>{for(let j=0;j<3;j++)at(0,-3-3*j,1,0,()=>P('M-6 -2L0 0L6 -3V1L0 3L-6 1Z','#565039',K,.84))},
    ()=>{
     const flail=p.ref||p.c>.32;
     if(!esc&&!p.libre)at(0,0,.91,-.25+.49*z,()=>flail?mayal(p):trituradora());
     if(esc||p.libre||flail)knuckles('#514934','#29262a',laton);
     if(esc&&!p.escudo)at(0,1,.86,.27-.5*z,()=>sierraEscudo(p.t*5*p.a))
    })
  });
  cab('vdarkages',0,-4,1,.08*p.u,()=>{
   P('M-15 -4L-11 -13L-4 -16H5L12 -12L16 -3L13 9L6 16H-6L-14 10Z',hierro,K,1.45);
   P('M-14 -4L-10 -12L-3 -15L6 -14L12 -9L14 -4L9 0L1 4L-8 0Z',verde);
   P('M-12 -3L-4 1H4L12 -3L10 4L5 9H-6L-11 4Z','#ee791e',K,1.15);
   T('M-10 0L-4 4L5 4L9 1','#ffdc67',2.08);
   P('M-8 11L-5 7H5L8 11L4 15H-4Z','#29272a');
   T('M-5 10H5M-4 12H4M-2 14H2','#90846b',.86);
   P('M-4 -15H4L3 -6L0 -3L-3 -6Z','#4c573b');T('M-12 -6L-9 -11L-6 -12M-2 -13V-8',laton,1.1);
   pair(()=>{perno(11,7);T('M8 -8L6 -5','#50543a')})
  })
 },-1);
 // 05 · Herobrine. Colores por celdas, también en el mango y la cabeza del pico.
 function cubo(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function pico(){
  const m=['XXXXX       ','XoggoXX     ',' XXoggoX    ','   XXgroX   ','    XbrgoX  ','   XbXXgoX  ','  XbX  XgoX ',' XbX   XgoX ','XbX     XoX ','XX      XX  '];
  const pal={X:K,g:'#ffe581',o:'#ed8425',r:'#bd3b2b',b:'#9e5e37'};
  m.forEach((row,i)=>[...row].forEach((ch,j)=>{if(ch!==' ')cubo((j-1)*2.35,(i-8)*2.35,2.46,2.46,pal[ch])}))
 }
 F.vherobrine=ficha(p=>{
  const azul='#04adb0',carne='#9b664f';
  cubo(-15,-17,30,36,K);cubo(-14,-16,28,34,'#483581');cubo(-13,-12,26,34,K);cubo(-12,-12,24,33,azul);
  cubo(-8,15,12,6,'#037d85');
  pair(s=>{
   const z=golpe(p,s),y=14+13*z+4*p.paso*s-7*p.a+4*p.c;
   at(18,-4,1,.46*z-.55*p.u+.24*p.q,()=>{
    cubo(-7,-6,15,10+y,K);cubo(-6,-5,13,9+y,carne);cubo(3,-4,4,y+7,'#724636');
    cubo(-6,-5,13,12,azul);cubo(3,-5,4,12,'#077e85');cubo(-6,-5,9,3,'#25d1c9');
    cubo(-5,y-3,4,4,'#b07b60');cubo(-1,y-6,3,3,'#845242');
    if(s===p.l&&!p.libre&&!p.ref)at(0,y,1,1.98,pico,1)
   })
  });
  cab('vherobrine',0,-3,1,0,()=>{
   cubo(-15,-16,30,34,K);cubo(-14,-15,28,32,carne);cubo(-14,-15,28,13,'#362117');
   cubo(-14,-3,28,4,'#392218');cubo(7,-12,7,5,'#291810');cubo(-10,-13,4,4,'#4e3021');
   cubo(-7,-8,8,4,'#43291d');cubo(-14,0,4,5,'#43281c');cubo(10,-1,4,6,'#2c1913');
   cubo(-10,1,7,4,'#ad755e');cubo(3,1,4,4,'#855640');cubo(-14,9,28,8,'#80513e');
   cubo(-11,5,8,4,W);cubo(3,5,8,4,W);cubo(-4,9,8,4,'#664031');cubo(-8,12,16,5,'#462218');cubo(-4,12,8,3,'#87513e')
  })
 });
 // 06 · Señorita Cáliz
 // La misma construcción que Cuphead: vestido y hombros por detrás, dos brazos con guante y la copa mirando al frente.
 F.vcaliz=ficha(p=>{
  const oro='#ffcf3f',cobre='#c87a1c',claro='#fff0a6',tela=['#38b8b0','#167075','#a8f2e2'];
  at(0,-9,1,.07*sin(3*p.t)+.06*p.paso,()=>{   // vuelo del vestido, por detrás
   P('M-11 5L-18 -6Q-14 -8 -12 -6Q-9 -12 -5 -9Q0 -14 5 -9Q9 -12 12 -6Q14 -8 18 -6L11 5Z',tela[0]);T('M-7 3L-9 -5M0 3V-8M7 3L9 -5',tela[1],1.2)
  });
  torso(()=>{oval(0,-3,16.6,15,tela[0]);T('M-11 -10Q-5 -16 2 -16.4',tela[2],1.4)});
  pair(s=>{
   const z=golpe(p,s);
   brazo(15.4,-3,6.2,5.4-10*z+5*p.a-3*p.q,16.6+3.4*p.paso*s+11*z-10*p.a+5*p.u,['#ffe9b0','#d9a45a',W],()=>{
    oval(-.4,-.6,6.8,7,tela[0]);T('M-4 -3.6Q-1 -6 2.4 -5',tela[2],1.3);T('M-5 4.4Q0 7.4 5 4',tela[1],1.4)
   },()=>line(-4,-5.4,4,-5.4,W,2.6),()=>at(0,0,1.16,-.3+.44*z,()=>knuckles(...nieve)))
  });
  cab('vcaliz',0,-1.4,1,.06*sin(3*p.t),()=>{
   at(5,-13,1,.34,()=>{bar(0,3,0,-13,3.7,W);for(let y=-11;y<3;y+=4.6)line(-1.9,y+1.3,1.9,y-.6,'#ff8a2a',2)});   // pajita
   pair(()=>{T('M14 -5.4Q21.6 -7 20.4 1Q19 7.6 13 8',K,5.2);T('M14 -5.4Q21.6 -7 20.4 1Q19 7.6 13 8',cobre,3);T('M15.4 -5.9Q21 -6.4 19.9 .4',claro,1)});
   P('M-16.4 -11Q-18.4 15 0 16Q18.4 15 16.4 -11Z',oro,K,1.5);
   sombra('M9 -9Q12 10 -3 15.6Q16.6 14 16 -9Z');brillo('M-14.6 -6Q-15 5 -11.6 9.6Q-12.6 1 -11.8 -6Z',claro);
   oval(0,-11,16.8,4.7,claro,K,1.4);oval(0,-11,13.6,3,'#b4691c',null);oval(0,-10.2,12.4,2,'#e9a236',null);
   pair(()=>{
    oval(5.4,.6,3.9,6.1,W,K,.9);oval(4.9,1.8,2.2,4,K,null);dot(4.2,-.4,.95,W,null);
    T('M7.6 -4L10.6 -6.8M8.8 -2.2L12.2 -4M2.4 -7.6Q5.4 -10 8.6 -7.6',K,1.15);
    oval(10.4,7.4,2.7,1.7,'#ff8d5c',null)
   });
   oval(0,6.9,2.5,1.8,'#ff5348',K,.8);T('M-5.4 10.4Q0 13.8 5.4 10.4M-6.2 9.8L-5 11M6.2 9.8L5 11',K,1.2)
  })
 });




 // 07 · Springtrap. Las piezas de la mandíbula y las orejas tienen bisagras independientes.
 function hacha(){
  bar(0,-8,0,24,3.8,'#894425');line(-1,-6,-1,22,'#d79661',.85);
  P('M-5 18L4 18Q10 19 14 15Q17 22 13 30Q8 25 3 24L-5 23Z','#863632');
  P('M11 17L14 15Q18 22 13 30L10 27Q13 23 11 17Z',steel,K,.76);
  T('M14 18Q15 23 13 27',W,1);perno(0,21,1.45)
 }
 F.vspringtrap=ficha(p=>{
  const pal=['#87883c','#484b22','#c2bd63'],[m,b,h]=pal,rust='#933d30';
  torso(()=>{oval(0,0,17,19,b);P('M-11 5L-4 3L-2 9L5 6L10 15L5 19H-7Z',K)});
  torso(()=>{T('M-7 12Q-5 20 -1 13L4 18M6 11L4 14',rust,1.25)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(16,-4,7.2,6-12*z+7*p.a,18+3.3*p.paso*s+11*z-12*p.c-7*p.u,['#393741',K,steel],()=>{
    P('M-7 2L-6 -6L-2 -8L1 -5L4 -7L8 -2L7 5L2 7L0 4L-3 6Z',m);
    T('M0 -3L3 1L4 -2',K,2.1);perno(5,2)
   },()=>{
    P('M-5 -2L-6 -9L-3 -12L4 -11L6 -6L4 -1Z',m);T('M-4 -9L0 -6L-3 -6',K,1.75);
    curve(4,-13,10,-8,3,-4,rust,1.2)
   },()=>{
    if(s===p.l&&!p.libre)at(0,0,1,-.28+z*.87,hacha);
    puno(pal,s!==p.l&&p.a>.3);T('M-2 -2L0 0L3 -2',K,1.3)
   })
  });
  cab('vspringtrap',0,-1,1,-.11+.17*p.a+.04*sin(p.t*3),()=>{
   pair(s=>at(8,-12,1,.28+.075*s*sin(4*p.t),()=>{
    bar(0,0,0,-13,3,steel);
    P('M-4 0L-5 -9L-1 -13L2 -12L3 -8L5 -10L4 -1Z',m);
    T('M-1 -3L-2 -9',b,3);
    if(s===1){
     P('M-4 -14L-4 -22L0 -26L4 -25L5 -21L2 -18L5 -17L3 -14Z',m);
     T('M0 -16L-1 -22',b,3);T('M-3 -22L0 -25L2 -24',h,1);
    }else{
     T('M0 -10L-1 -17L4 -18L2 -21',K,2.7);T('M0 -10L-1 -17L4 -18L2 -21',rust,1);
     T('M2 -11L6 -15L8 -14',steel,1)
    }
   }));
   at(0,1.5+1.4*sin(3*p.t)*(1-p.u)-2*p.u,1,0,()=>{
    P('M-14 3L-11 14Q0 21 11 14L14 3Z',m);
    P('M-12 5Q-11 16 1 15Q11 15 12 5Z',K);
    for(let i=-3;i<=3;i++)if(i!==2)oval(i*2.7,13.8-i*i*.27,1.25,1.55,'#c7b78a',K,.54)
   });
   P('M-14 9L-16 3L-14 -3L-16 -5Q-15 -15 -5 -16L-1 -13L1 -16Q12 -16 15 -7L13 -3L16 -2L15 7L11 10L0 12Z',m);
   brillo('M-15 -6Q-12 -16 -4 -15L-6 -12L-11 -10Z',h);
   P('M4 -13L10 -10L8 -6L5 -8L3 -7Z',K);T('M5 -12L7 -9L9 -10',rust,.9);
   pair(()=>{
    oval(7,.5,6.1,5.6,b);oval(7,1,5,4.6,K,null);
    acero(6.7,1.4,2.85);dot(6.7,1.6,1.55,K,null);dot(6.6,1.7,.7,W,null);
    P('M2 -2Q7 -7 12 -3L11 -1L3 .5Z',b,K,.86);
    T('M12 5L14 8L10 10',rust,1.1)
   });
   for(let i=-3;i<=3;i++)if(i!==-2)oval(2.6*i,10.6-i*i*.24,1.18,1.83,'#e1cc99',K,.5);
   oval(0,6.5,9.3,4.3,'#a19754');oval(0,5,4.6,2.5,'#342621');
   T('M-3 4L0 3.6','#87654b',.86);dot(6,7,.6,K,null);dot(-7,6,.6,K,null)
  })
 });

 // 08 · Fionna y Cake, con controles de pose independientes.
 function cake(p){
  let a=.36*sin(p.t*3)+1.4*p.c;
  at(-6,-4,1,a,()=>{
   P('M2 4Q-9 5 -10 -6C-11 -19 -20 -10 -24 -20Q-21 -18 -19 -23C-11 -29 -4 -23 -4 -13Q-5 -4 3 -4Z','#fffbea');
   brillo('M-21 -20Q-18 -26 -12 -23Q-18 -20 -12 -17Q-10 -15 -14 -15Q-18 -15 -21 -20Z','#edb951')
  });
  oval(0,-1,11,13,'#fffbea');oval(5,-6,5,6,'#edb951',null);
  pair(s=>{oval(7,10+2*s*p.paso,3.5,4,s===1?'#edb951':W)});
  P('M-11 3L-12 -7L-6 -4Q0 -7 6 -4L10 -9L11 2Q14 13 0 14Q-14 13 -11 3Z','#fffbed');
  brillo('M-11 1L-11 -6L-6 -3L-1 -4Q-1 6 -11 6Z','#edb951');
  pair(()=>{oval(5,3,4.5,5,'#e2f6ff',K,.89);oval(4,3.8,.98,2.61,K,null,-.12)});
  oval(0,8.5,4.6,3.45,'#ad6632',K,.84);oval(0,9,3.6,2.36,K,null);
  P('M-3 8L-1 8L-2 10M1 8L3 8L2 10',W,null);oval(0,6.64,1.8,1,K,null);oval(0,10.65,1.8,.62,'#fe828f',null)
 }
 function cristal(){
  mango();P('M-4 7L-6 28L0 37L6 28L4 7Z','#63dacb');
  brillo('M-4 8L-5 28L0 36V9Z','#cefff3');T('M-5 28L0 23L5 28M0 23V10','#349caa',.91);
  P('M-8 4L-4 6L0 4L4 6L8 4L6 9L0 11L-6 9Z',gold);dot(0,7.5,2.18,'#ff738c')
 }
 F.vfionna=ficha(p=>{
  if(p.forma==='cake'||p.forma==='gigante')return at(0,0,p.forma==='cake'?1+.75*p.a:1.75,0,()=>cake(p));
  if(!p.ref)at(-33-10*p.a,-9-5*p.a+2*sin(4*p.t),.92+.84*p.a,-.22,()=>cake(p));
  oval(0,-11,15,12,'#529632');oval(0,-14,13,9,'#94df3d');
  oval(0,4,16,16,'#14bde8');
  pair(s=>{
   const z=golpe(p,s);
   brazo(15,0,5.35,5-9*z+5*p.a,15+4*s*p.paso+13*z-8*p.u+3*p.c,piel,()=>{
    oval(0,1,8,10,'#19ade8');T('M-4 -7Q-8 -2 -5 7','#79c835',3.2)
   },vacio,()=>{
    if(s===p.l&&!p.libre)at(0,0,1.16,-.31+.93*z,cristal);
    puno(piel,s!==p.l&&p.a>.25)
   })
  });
  cab('vfionna',0,0,1,.05*p.paso,()=>{
   pair(s=>at(8,-12,1,.11+.07*s*sin(p.t*4),()=>{
    P('M-3 3Q-5 -20 0 -19Q5 -20 3 3Z','#fffef4');
    brillo('M1 -18Q4 -14 2 0L.6 0Z','#dfd8cf')
   }));
   oval(0,0,17,16,'#fffef4');oval(0,3.4,14,11,'#ffd3b8',K,.88);
   dot(-5.4,4,1.16,K,null);dot(5.4,4,1.16,K,null);
   P('M-3 8Q0 10 5 7Q5 12 0 12Q-3 11 -3 8Z','#792d2c',K,.76);
   oval(1.7,10.7,2.06,.81,'#ff96a2',null);
   at(-11,-7,1,.08*sin(4*p.t),()=>{
    P('M12 0Q9 -9 0 -5Q-4 -4 -9 2Q-13 6 -16 2Q-15 9 -7 6Q-13 12 -6 18Q-1 22 -6 27Q4 24 0 15Q-5 6 6 4Q13 4 12 0Z','#ffcf59');
    T('M-7 6Q-5 2 1 1L-3 5Q-6 10 -3 15','#c37535',1.14);
    T('M-3 -1Q3 -6 8 -3','#fff098',1.86)
   })
  })
 });

 // 09 · Steven Rosa
 function broquel(){
  dot(0,0,10.8,'#c74177');dot(0,0,9.1,'#ff94b3','#691941',.85);
  T('M-7 3Q-10 -3 -3 -4Q1 -10 6 -5Q10 -1 5 2Q4 9 -2 6Q-8 5 -4 0Q-2 -4 2 -2Q6 1 1 3L-1 2','#942852',1.35);
  T('M-8 -5Q-5 -10 2 -9','#fff1ed',1.55)
 }
 F.vstevenrosa=ficha(p=>{
  const pal=['#ffadeb','#d252a4','#ffe5f8'],f='#f52ab6',shade='#a81478';
  torso(()=>{oval(0,1,18,21,'#181521')});
  pair(s=>{
   const z=golpe(p,s),y=14+s*3*p.paso+14*z+6*p.a-5*p.c;
   brazo(16,-3,8.7,5-11*z+5*p.u,y,pal,()=>{
    oval(0,1,8,9,p.ref?'#ff638c':'#17141f');
    if(s===1)P('M2 6L6 1L6 4Z',pal[0],null);
    if(p.ref)T('M-5 -5L-2 7',W,2)
   },vacio,()=>{
    at(0,2,1.2+.22*p.u,0,()=>puno(pal,p.c>.3));
    if(!p.libre&&(z||p.a))at(0,5,Math.max(z,p.a),-.2,broquel)
   })
  });
  torso(()=>{P('M0 9L2.7 13L8 14L4 17L5 22L0 20L-5 22L-4 17L-8 14L-2.7 13Z','#ffe351',K,.93)});
  cab('vstevenrosa',0,-4,1+.11*p.u,.052*p.paso,()=>{
   orejas(pal[0],shade);craneo(pal[0],'#d055ac');
   pair(()=>{
    oval(6.1,7.2,4.9,4.2,W,shade,.8);oval(4.7,7.8,1.6,2.4,shade,null);dot(4.2,6.9,.7,W,null);
    T('M1 4.6Q7 3.4 11.6 -.4',shade,3.1)
   });
   T('M-2 11L0 10L2 11M-4.4 14Q-1 12.2 4.4 13.4',shade,1.15);
   P('M-15.4 6Q-24 4 -21 -4Q-32 -10 -22 -20Q-16 -28 -8 -24Q0 -32 9 -23Q18 -26 21 -17Q29 -12 21 -4Q23 4 15.4 6Q15 -2 10 -4Q5 .6 .6 -4Q-5 1 -10 -4Q-15 -2 -15.4 6Z',f,K,1.5);
   T('M-22 -13Q-21 -19 -13 -19M-8 -21Q-3 -26 3 -22M12 -20Q17 -20 18 -16','#ff84d6',2.1);
   T('M-17 -9Q-14 -5 -10 -8M-4 -10Q0 -6 5 -10M12 -10Q16 -6 19 -10',shade,1.1)
  })
 });

 // 10 · Jack, 50 años después.
 function arsenalJack(p){
  if(p.u>.42||p.ref){
   mango();P('M-2 8H2Q3 33 -3 45L-2 39Q0 24 -2 8Z',ice);
   T('M1 10Q2 30 -2 41',W,1.13);oval(0,7,6,1.9,gold);return
  }
  if(p.c>.3){
   P('M-4 -1H3L5 9L3 15H-3L-5 8Z','#283644');
   P('M-3 5L-2 17H2L3 5Z',steel);T('M-2 13H2M-2 10H2',K,1.1);return
  }
  bar(0,-29,0,26,3.55,'#263448');line(-.86,-28,-.86,23,steel,.8);
  P('M-4 23L-6 28L0 44L6 28L4 23L0 20Z','#3e89bd');
  brillo('M-5 28L0 42V24Z','#9aeefa');T('M-4 28L0 24L3 28',ice,.97);
  P('M-3 17H3V22H-3Z',gold);T('M-2 19H2',K,.8)
 }
 F.vjackviejo=ficha(p=>{
  const pal=['#253f49','#0d2029','#4f7277'];
  torso(()=>{P('M-15 -13H15L20 16L0 21L-20 16Z',pal[0])});
  torso(()=>{T('M-16 8L0 11L16 8M-18 15L0 18L18 15',K,2.1)});
  torso(()=>{bar(14,-6,-12,16,5.7,'#704233');T('M12 -5L-13 15','#a57550',1.22)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(18,-4,6.7,4-9*z+4*p.a,19+3*p.paso*s+13*z+4*p.c-4*p.u,pal,()=>{
    P('M-7 -8L12 -7L9 4L-6 6Z',pal[0]);T('M-6 -7L10 -6',pal[2],1.3);
    T('M4 -7V4M-2 -7V5M2 -4L6 -3M1 1L6 2M-4 -3L0 -2',K,.86);
    P('M8 -7L12 -12L12 -7Z',steel)
   },()=>{
    P('M-5 -3L-7 -10L6 -11L5 -2Z',pal[1]);T('M3 -9L2 -4M-1 -9V-4',pal[2],1.03)
   },()=>{
    if(s===p.l&&!p.libre)at(0,0,1,-.28+.58*z,()=>arsenalJack(p));
    puno(pal,p.u>.3&&p.l!==s)
   })
  });
  cab('vjackviejo',0,-2,1,.08*sin(4*p.t),()=>{
   craneo('#f1be9d','#b97a63');ojosF('#2a2230','#090916',0,-1.8);T('M-10 10.4Q-6 11.4 -3 10M10 10.4Q6 11.4 3 10','#b97a63',1);
   P('M-15.4 5Q-12 11.4 -6 11Q0 9 6 11Q12 11.4 15.4 5Q16 15 10.6 21L9 17.6L4.4 25L2.8 21L0 28L-4 20.6L-5.4 24.4L-9 17.6L-11.4 21Q-16 15 -15.4 5Z','#090911');
   T('M-3 13.6Q0 12 3 13.6','#ebb599',1.2);T('M-7 15L-5 19M7 14.6L5 19M0 16V21','#31303b',1.3);
   P('M-15.6 9L-24 15L-20 5.6L-25 7.6Q-18.6 0 -18 -6Q-16.4 -19 0 -19.6Q16.4 -19 18 -6Q18.6 0 25 7.6L20 5.6L24 15L15.6 9L14.4 1Q12 -6 3 -7.4L0 -2L-3 -7.4Q-12 -6 -14.4 1Z','#090916',K,1.3);
   T('M-13 -6Q-10 -14 -2 -15.4M13.4 -5Q11 -13 4 -15M-19 2Q-18 7 -21 10','#34333f',1.6)
  })
 });

 function rostro(color,sombraPiel,ojo,metal,agente=false){
  P('M-13 -6L13 -6L12 6L6 14L1 16L-6 14L-12 6Z',color);
  brillo('M8 -4L13 -6L11 6L6 13L0 15L5 9L8 9Z',sombraPiel);
  pair(()=>{
   if(agente){P('M1 3L10 2L8 5L4 5Z',ice,K,.7);iris(5.4,3.56,1.49,1.35,ojo)}
   else{P('M1 3L10 1L8 5L4 6L2 5Z',W,K,.67);iris(5.3,3.78,1.74,1.82,ojo)}
   T('M1 2L8 -.45L10 0',metal?'#3b4e60':'#3e2524',1.5)
  });
  P('M-1 5L-2 9L2 9Z',sombraPiel,null);T('M-3 12L2 11.6L4 12',K,.8)
 }
 // 11 · Anakin
 function sable(rojo){
  const c=rojo?'#ff3039':'#139afa';
  bar(0,11,0,46,5.4,c);line(0,11,0,46,'#fffefe',2.45);
  P('M-3 -8H3V7L4 11L-3 9Z',steel);
  T('M-2 -6H2M-2 5H2M-2 7H2',K,1.22);dot(2,2,1.2,red)
 }
 F.vanakin=ficha(p=>{
  const dark=p.ref||p.u>.43,pal=['#34242b','#161321','#634443'],cuero=['#211921','#0f0d18','#705446'];
  at(0,-6,1,.1*sin(4*p.t)+.2*p.a,()=>{
   P('M-16 10L-25 -22L-17 -20L-18 -26L-9 -24Q-2 -30 11 -23L20 -25L23 -21L21 8Z',pal[0]);
   T('M-19 -19L-11 3L-14 -22M16 -20L12 -9L20 -19',pal[1],2.42)
  });
  torso(()=>{oval(0,2,18,18,'#37262b');P('M-14 -4L6 17L1 20L-18 5Z',cuero[0]);P('M15 -7L-6 19L3 20L18 4Z',cuero[0])});
  torso(()=>{T('M15 -5L-4 18','#8a6c58',1.42)});
  pair(s=>{
   const z=golpe(p,s);
   brazo(16,-3,7.15,5-9*z+7*p.c,17+12*z+4*s*p.paso+6*p.a-5*p.u,pal,()=>{
    oval(0,0,8,7.5,cuero[0]);T('M-6 -3Q0 -10 6 -3',cuero[2],1.3)
   },()=>{
    P('M-6 -2L-8 -10L0 -7L7 -9L6 -1Z',s===p.l?cuero[0]:pal[0]);
    T('M-5 -5L-1 -3L6 -5',cuero[2],1.2)
   },()=>{
    if(s===p.l&&!p.libre)at(0,0,1,-.26+.93*z,()=>sable(dark));
    puno(s===p.l?cuero:piel,s!==p.l&&(p.c>.2||p.u>.35))
   })
  });
  cab('vanakin',0,-2,1,.09*p.a,()=>{
   craneo('#fac08a','#bd7650');ojosF(dark?'#ffc510':'#549bc5','#613523');
   T('M8.4 1.6L9 4M9.8 11L10.2 13.4','#a34439',1.2);T('M0 10.4L-.8 11.8H.8','#a5623f',1);T('M-4 13.8L0 13.2L4 13.8',K,1.3);
   P('M-15.6 10L-21.4 8.6L-18.8 3Q-22 -8 -15 -13Q-9 -21 1 -19Q12 -22 16.8 -12Q22 -8 18.8 2L21.4 8.6L15.6 10L14.4 1.4Q11.6 -1.4 11 -6.4Q8 .6 .6 .4Q4 -2 3 -6.4Q-3 1.6 -10 1.4Q-8 -1 -8.6 -4.4Q-12 0 -14.4 2Z','#74402a',K,1.4);
   brillo('M-14 -7Q-9 -17 1 -15.6Q12 -17.6 15 -9Q9 -13 3 -11Q-6 -12 -14 -7Z','#ac6b38');
   T('M-16 -1Q-16.6 4 -18 6.4M16 -1Q16.4 4 18 6.4M3 -11Q5 -8 3.6 -5','#4f2a1d',1.3)
  })
 });

 // 12 · T-1000. El filo prolonga el antebrazo sin empuñadura.
 function hojaLiquida(z){
  at(0,-6,1,0,()=>{
   P('M-6 -5L6 -5L5 6L0 39L-4 9Z',steel);
   brillo('M-5 -4L-2 -3L0 35L-4 8Z',W);
   brillo('M-1 6L4 3L0 37Z','#53637e');
   T('M-5 1Q1 4 5 0M-4 5Q0 8 4 4',ice,1.56)
  },.94+.28*z)
 }
 F.vt1000=ficha(p=>{
  let metal=p.ref||p.u>.38||p.c>.56;
  const pal=metal?[steel,'#506275',W]:['#344765','#172339','#7185a3'];
  at(0,0,1+.12*p.c,0,()=>{
   P('M-19 -8L-10 -14L10 -14L19 -8L17 14L4 20H-5L-17 14Z',pal[0]);
   pair(s=>{
    let z=golpe(p,s),blade=!p.libre&&(s===p.l||p.u>.6);
    brazo(18,-4,6.93,2-12*z+5*p.a+5*p.c,19+3*p.paso*s+12*z-9*p.c,pal,()=>{
     oval(0,1,7.8,8.4,pal[0]);P('M-6 -5L6 -4L5 0H-6Z',pal[1]);perno(-3,-2);
     P('M3 4L6 2L7 6L5 8L3 7Z',gold,K,.68)
    },()=>T('M-5 -5L5 -6',pal[1],2),()=>{
     if(blade)at(0,0,1,-.18+.82*z,()=>hojaLiquida(z));
     else puno(metal?pal:piel,p.a>.2||p.c>.25)
    });
    P('M0 13L13 6L9 18Z',pal[1]);T('M11 8L8 17',pal[2],.91)
   });
   P('M11 7L16 8L16 14L12 17L8 13L8 9Z',gold);
   perno(12,11,2);T('M-13 12L-9 13',gold,1.4);perno(0,17);
   at(0,-4,1,-.04,()=>{
    pair(()=>oval(12,2,2.9,4,metal?steel:'#be785b'));
    rostro(metal?'#c5d6e2':'#dfaa87',metal?'#63748a':'#a86956','#92dde9',metal,true);
    P('M-13 2L-15 -9Q-14 -19 0 -18Q15 -19 15 -9L13 2L10 -6Q0 -1 -10 -6Z',metal?steel:'#342324');
    T('M-12 -8Q-13 -15 -3 -15L7 -15',metal?W:'#80564a',1.48);
    for(let i=-2;i<=2;i++)line(4*i,-13,3.55*i,-7,metal?'#697994':'#59403b',1.14);
    if(metal){brillo('M-10 -5L-6 -4L-9 1L-10 0ZM-9 6L-7 6L-4 13Z',W);T('M4 13L10 6',W,1.13)}
   })
  },1-.32*p.c)
 });

 // 13 · Mecha-King Ghidorah. Las nervaduras giran con el panel de cada ala.
 function ala(){
  P('M-3 -5L52 -37L47 -13L56 1L48 7L42 26L21 18L1 11Z','#b18a50',K,1.7);
  brillo('M1 -4L50 -35L45 -14L10 -1Z','#ecd697');
  brillo('M7 3L52 1L46 7L42 24Z','#81613e');
  for(let i=1;i<8;i++){
   let x=6*i;
   line(x,-3-x*.55,x,10+x*.29,'#573820',.56)
  }
  for(const [x,y] of [[52,-37],[47,-13],[56,1],[48,7],[42,26]]){
   bar(1,1,x,y,1.83,'#adb9ca');line(2,0,x,y-.5,W,.56);
   dot(x*.66,y*.66,1.46,red,K,.86);
   PernoPunta(x,y)
  }
  function PernoPunta(x,y){at(x,y,1,Math.atan2(y,x),()=>P('M-4 -1L4 0L-3 2Z',ice,K,.84))}
  oval(2,2,7,12,steel);perno(2,2,3.8)
 }
 function draco(robot,mordida){
  const c=robot?'#acb8ca':'#d99e46',luz=robot?W:'#fff2a1',low=robot?'#475269':'#80512f';
  pair(()=>{
   P('M3 -3L10 -18L9 -7L14 -9L10 0L14 -1L7 6Z',c);
   brillo('M5 -4L9 -15L8 -5Z',luz);
   P('M5 0L12 -3L8 6L5 7Z',low,K,.88)
  });
  cab('vt1000',0,1+3*mordida,1,0,()=>{
   P('M-7 4L-6 13L-3 16H3L6 13L7 4Z',low);
   P('M-6 6L-4 14H4L6 6Z','#501727',K,.71);
   oval(0,12,2.4,1.7,'#fc6961',null);
   pair(()=>P('M3 14L5 10L6 13Z',W,null))
  });
  P('M-9 1L-8 -5L-3 -8L0 -13L3 -8L8 -5L9 1L6 5L6 11L2 13H-2L-6 11L-6 5Z',c);
  brillo('M0 -10L3 -5L8 -4V0L4 3L3 10L0 12Z',low);
  pair(()=>{
   P('M1 4L3 0L9 -2L8 3L4 5Z',K,K,.68);
   P('M3 3L7 .6L6 3.2L4 4Z',robot?'#68ffbc':'#ff6234',null);
   T('M2 -1L8 -4',luz,1.25);
   oval(2.9,9,1.1,.94,K,null);
   P('M3 12L5 11L4 15Z',W,K,.56)
  });
  if(robot){
   P('M-2 -8H2L3 -3L0 5L-3 -3Z',ice,K,.87);T('M-2 -5H2M-2 -3H2',steel,.93);
   T('M-5 7L0 6L5 7',W,1.23)
  }else{
   T('M0 -8L-1 -5L0 -3M-4 7L-1 6',luz,1.22)
  }
 }
 F.vmechaghi=ficha(p=>{
  const wave=sin(p.t*3),bend=p.ref?1:p.c;
  pair(s=>{
   at(5,-11,1,.26+.16*s*wave,()=>{
    P('M-5 5Q-4 -14 14 -24L18 -35L20 -26L25 -29Q11 -15 5 5Z','#ad793a');
    T('M-1 -4Q2 -14 15 -22','#ffda7c',2.2);
    T('M-2 -9L7 -5M1 -14L9 -10M5 -18L11 -14','#684729',.86);
    P('M13 -22L16 -33L20 -28L26 -30L18 -20Z',steel);dot(18,-25,1.5,red)
   });
   at(15,-3,1,.074*wave+.28*p.a-.13*p.u,ala,.92-.26*bend);
   oval(13,9,7,10,'#8e5e37');
   P('M6 4L19 2L22 11L17 16L7 14Z',steel);T('M9 6L18 5',ice,1.4);
   for(let j=0;j<3;j++)at(9+4*j,14+2*s*p.paso,.94,-.1*j,()=>P('M-2 0L2 -1L0 7Z',gold,K,.75))
  });
  P('M-16 -14L-9 -19H9L16 -14L21 0L16 11L5 17H-5L-16 11L-21 0Z','#66748c',K,1.8);
  pair(()=>{
   P('M0 -15L11 -17L18 -9L13 1L7 5L0 2Z',steel);
   brillo('M2 -14L10 -16L13 -12L7 -5Z',ice);
   P('M4 3L16 -1L14 9L6 12Z','#465169');
   T('M6 6L14 3M7 9L13 7',ice,1);
   perno(15,-5,1.4)
  });
  P('M-6 -15L0 -19L6 -15L4 -6L0 1L-4 -6Z',ice);
  T('M-3 -13H3M-3 -10H3M-2 -7H2','#535e75',1.33);
  pair(s=>{
   let x=29+3*s*wave-6*bend+6*p.u,y=14+6*golpe(p,s)+3*p.a+2*s*p.paso;
   for(const [c,w] of [[K,12],['#92633b',9.4],['#e3b257',6.6]])curve(11,-8,x+4,-13,x,y,c,w);
   for(let i=1;i<7;i++){
    let f=i/8,r=1-f,cx=r*r*11+2*r*f*(x+4)+f*f*x,cy=-8*r*r-26*r*f+y*f*f;
    at(cx,cy,1,Math.atan2(-((x-7)*r-4*f),-5*r+(y+13)*f),()=>{
     T('M-4 -2L0 0L4 -2','#764322',1);T('M-3 -1L0 1','#fff397',1.03)
    })
   }
   at(x,y,1,.17-.28*p.h+.08*s*wave,()=>draco(false,p.h))
  });
  const y=20+8*p.h+4*p.u;
  bar(0,0,0,y,11,'#3c465d');
  for(let j=0;j<5;j++)at(0,1+j*y/5,1,0,()=>P('M-6 -2L0 0L6 -2V2L0 4L-6 2Z',steel,K,.86));
  at(0,y,1.19,.084*wave,()=>draco(true,Math.max(p.h,p.u)))
 });

})();
