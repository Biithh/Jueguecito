/* ASEDIO / Tanda 10. Solo personajes. Canvas 2D, script clásico.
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
    color:o.color||o.colorPoder||'#69f8ff',libre:o.sinArma,forma:o.forma};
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

 // EVA-01. En Berserk se apoya en cuatro extremidades y pierde el umbilical.
 const vio='#7440ac',lima='#78eb4c',evaPal=[vio,'#352954','#bc99fb'];
 function cascoEva(bruto){
  P('M-14 -6L-7 -15L0 -18L7 -15L14 -6L12 6L0 14L-12 6Z',vio);
  pair(()=>{
   P('M7 -9L16 -19L14 -5L18 6L11 10L8 4Z','#4a287b');
   T('M9 -8L14 -15M8 -11L3 -14','#b58add',1.55);
   T('M13 1L16 4M12 4L14 6',lima,1.56);
   P('M1 4L11 -5L9 5L3 9Z','#211631');
   P('M4 4L9 -2L8 4L5 6Z',bruto?'#aaff60':'#ffb33a','#ba4727',.66);
   T('M5 4L8 1','#fffac5',.91)
  });
  P('M-3 -2L0 -32L3 -2L0 4Z','#5a329a');
  T('M0 -27L-1 -8','#c9a1f2',.95);raya(0,-11,3.8,lima,1.81);raya(0,-7,4.4,lima,1.82);
  if(bruto){
   P('M-11 6L0 10L11 6L10 19L0 26L-10 19Z','#b32743');
   P('M-9 8L0 11L9 8L7 18L0 23L-7 18Z','#330d27');
   P('M-9 8L-6 15L-4 10L-2 14L0 11L3 14L4 10L6 15L9 8L0 10Z',W,K,.58);
   P('M-8 16L-5 19L-4 16L0 20L4 16L5 19L8 16L5 22L0 24L-6 21Z',ice,K,.64)
  }else{
   P('M-9 6L-6 15L0 20L6 15L9 6L0 11Z',steel);
   T('M-7 8L-5 12L-3 11L0 14L3 11L5 12L7 8','#912138',1.35);
   P('M-2 15H2L0 22Z',lima)
  }
 }
 function pilon(){
  P('M-8 6L-6 -23L-2 -34L7 -36L8 -10L6 5L2 10Z','#363452');
  P('M-3 -19L-1 -32L6 -34L5 -12L2 -7Z',lima);
  T('M0 -30L4 -31M3 -28V-19','#c2ff96',1.42);
  P('M-6 -10L1 -8L4 -5L3 9L-4 7Z',vio);
  T('M-4 -6L0 -4V5',lima,2.1);perno(-2,6)
 }
 function cuchilloEva(){
  bar(0,-6,0,9,3.56,'#444259');raya(0,-5,4,'#ffb52e',1.65);
  P('M-3 7H4L3 29L-3 38Z',steel);brillo('M3 9L2 28L-2 35L1 26Z',W);
  T('M-1 11V25','#4c5165',1.1);bar(-4,7,5,7,1.79,'#924428');raya(0,7,5,gold,1.2)
 }
 function fusilEva(){
  P('M-6 -9H6V10L9 14V27L4 32H-5L-9 26V9L-6 7Z','#35354a');
  P('M-4 -5H4V18H-4Z','#817494');T('M-2 -3V16M-6 13V22',ice,1.25);
  for(let i=0;i<4;i++)raya(2,2+i*3,5,K,1.25);
  P('M-4 24H4V55H-4Z','#464459');
  pair(()=>{bar(6,23,6,43,2.71,steel);line(6,24,6,41,'#ffe899',.93)});
  for(let y of [23,29,39,45,54])bar(-4,y,4,y,2.36,'#86899a');
  line(-1.6,32,-1.6,51,ice,1.21);oval(0,56,5.46,2.52,K);raya(0,56,5,lima,1.55)
 }
 function brazoEva(x,y,u,v,mano){
  brazo(x,y,6.69,u-x,v-y,['#36354f','#211c39','#8065a2'],()=>{
   P('M-10 -6L-1 -9L6 -5L8 5L-4 8L-10 2Z',vio);
   T('M-7 -5L-1 -7L3 -5','#b184e1',1.35);dot(-2,-2,2.04,'#ba344e')
  },()=>{
   P('M-6 -13L2 -17L6 -13L4 0H-5Z','#393956');
   P('M-6 -12L-1 -15L-3 -3L-5 -2Z',lima,null);
   T('M2 -13L3 -5','#978ebd',1.4);raya(0,-2,9,steel,1.51)
  },mano)
 }
 function berserk(p){
  pair(s=>{
   at(11,-15+5*s*p.paso,1,.52+s*.08*p.paso,()=>{
    bar(0,0,7,-11,10,vio);bar(7,-11,1,-21,7,'#393253');
    P('M-3 -25L3 -27L11 -23L7 -17L-3 -18Z',vio);
    P('M-3 -23L5 -24L7 -20L2 -17L-4 -18Z',lima);
    raya(6,-12,8,lima,2)
   })
  });
  P('M-13 -23L13 -23L10 -7L20 6L0 22L-20 6L-10 -7Z','#262031');
  for(let y of [-20,-13,-6])at(0,y,1,0,()=>P('M-12 -2L0 2L12 -2L9 3L0 7L-10 3Z',y===-13?lima:vio));
  pair(s=>{
   let z=golpe(p,s);
   at(20,1,1,.49+.23*p.u,pilon);
   brazoEva(19,5,29+8*p.a-10*z,25+13*z+6*s*p.paso-10*p.c,()=>palma(...evaPal,true))
  });
  at(0,10+6*p.u-4*p.c,1.05,-.13*p.h*p.l,()=>cascoEva(true))
 }
 F.eva01=ficha(p=>{
  if(p.forma==='berserk'){berserk(p);return}
  let rifle=p.c>.2&&!p.libre,cruz=p.a;
  at(-2,-15,1,.08*sin(4*p.t),()=>{
   for(let [c,w] of [[K,5.6],['#393852',3.3],['#8088a4',.8]])T('M0 4C-3 -38 -45 2 -46 -31',c,w);
   bar(0,2,0,-6,7,'#755c99');raya(0,-6,6,lima,2)
  });
  P('M-24 -8L0 -16L24 -8L18 17L0 22L-18 17Z','#222136');
  pair(s=>{
   P('M3 12L10 -8L20 4L15 17L6 20Z','#e7a02b');
   P('M9 10L21 5L17 17L6 21Z',steel);dot(13,13,1.96,'#c32549');line(15,18,19,12,lima,2.37);
   let con=s===p.l,z=golpe(p,s);
   let x=rifle?(con?14:-2):26-42*cruz-8*z+9*p.u,y=rifle?(con?19:31):19+11*z+4*p.paso*s+cruz*(con?9:-6)-13*p.u;
   brazoEva(19,-4,x,y,()=>{
    if(con&&!p.libre&&!rifle&&cruz<.15&&p.u<.28)at(0,0,1,-.38+1.49*z,cuchilloEva);
    puno(evaPal,p.u>.27);raya(1,0,5,ice,1.87)
   });
   at(26,-5,1,.07+.11*p.u,pilon)
  });
  at(0,-4+3*p.u,1,.1*p.l*p.h,()=>Estilo.cabeza('eva01',()=>cascoEva(false),'y'));
  if(rifle)at(9*p.l,18,1,0,fusilEva)
 },-1);

 // EVA. Aletas articuladas en el lateral de la carcasa.
 F.eva=ficha(p=>{
  let vuelo=p.a,abre=p.c;
  cab('eva',0,1.25*sin(2.4*p.t)-5*vuelo,1,-.19*p.u,()=>{
   P('M-17 1Q-19 -16 -12 -22Q0 -33 12 -22Q19 -15 17 1Q17 18 0 23Q-17 18 -17 1Z','#d4e0ea');
   brillo('M-14 -7Q-12 -32 7 -23Q15 -16 15 0L7 11L-13 9Z',W);
   pair(s=>{
    let z=p.libre?0:golpe(p,s),retro=vuelo*.68+.07*sin(p.t*3+s);
    at(18-4*vuelo,-2+2*s*p.paso,1,-.32+retro-.97*p.u+.36*abre+.21*z,()=>{
     P('M-2 -5Q6 -8 6 6Q6 21 1 24Q-4 21 -4 5Z','#c6d6e5');
     brillo('M-3 3Q-2 -7 2 -3Q7 -1 2 17L1 20Z',W);
     T('M-1 -2L0 5','#e7f2ff',1.2)
    },1-.19*vuelo-.48*z)
   });
   if(abre>.04)at(0,13,1,0,()=>{
    P('M-11 -7H11L9 9L0 13L-9 9Z','#314356');
    P('M-9 8L0 11L9 8L6 16L-6 16Z',ice);
    P('M-5 4H5L4 9H-4Z','#936445');T('M0 5L0 -1','#7ed74c',1.42);
    P('M0 1Q-7 1 -7 -5Q0 -5 0 1Q1 -6 8 -6Q7 0 0 1Z','#8de745',K,.71)
   },abre);
   at(0,-1-8*abre+4*vuelo,1+.06*p.u,.15*sin(p.t*2)*p.u,()=>{
    P('M-20 2Q-19 -17 -2 -19Q16 -20 20 1Q20 14 0 14Q-21 13 -20 2Z','#e1eaf2');
    brillo('M-18 2Q-14 -22 5 -17Q13 -16 17 -4Q-4 -14 -18 2Z');
    P('M-15 3Q-15 -9 0 -9Q15 -9 15 3Q15 11 0 11Q-16 11 -15 3Z','#070e1b');
    oval(-7,-6,3.34,.9,'#354658',null,1,-.3);
    pair(()=>at(6.26,1.78,1,-.22+.51*p.h,()=>{
     oval(0,0,4.41,3.81,'#008add',null);oval(-.48,-.64,3.46,2.81,'#23cdff',null);
     if(p.u>.3)oval(0,2,4.02,2.27,'#070e1b',null)
    },1-.62*vuelo))
   });
   if(p.h>.04&&!p.libre)at(p.l*19,5,p.l,-.12*p.l,()=>{
    P('M-4 -6Q-10 -2 -7 16Q0 24 7 16Q9 -5 4 -6Z',ice);
    brillo('M-5 -2Q-8 5 -5 13L-2 11L-1 -2Z');
    oval(0,15,7,5,'#243348');oval(0,15,4.8,3.1,'#08a5df');raya(0,15,4,W,1.69);
    T('M-6 7L-2 9H3L7 7','#718698',1.3)
   },p.h)
  })
 });

 const piel=['#ffc59c','#b96548','#ffe5c1'];
 function cara(base,sombra){
  P('M-14 -5Q-4 -21 12 -9L14 -2L12 8L4 15H-4L-12 8Z',base);
  brillo('M11 -6L13 0L11 8L3 14L7 7Z',sombra)
 }
 function mirada(color,pelo){
  pair(()=>{
   P('M2 4L10 1Q10 7 4 7Z',W,K,.73);oval(5.8,4.27,1.88,2.1,color,K,.6);
   dot(5.76,4.5,.9,K,null);dot(5.29,3.54,.6,W,null);
   T('M2 2L8 -1L10 0',pelo,1.23)
  })
 }
 function insignia(x,y,r,c=red){
  dot(x,y,r,c,K,.73);let d=r*.56;line(x-d,y-d,x+d,y+d,K,r*.42);line(x+d,y-d,x-d,y+d,K,r*.42)
 }
 function sien(){
  bar(-1,-2,-9,-5,2.06,piel[0]);bar(-1,1,-9,-2,2.17,piel[0]);
  P('M-3 -4Q3 -7 5 -2L4 4L-3 6L-5 3L-2 0Z',piel[0]);
  T('M-3 -2L-1 -3L1 -3M-3 3L1 2','#b97657',.84)
 }
 F.profesorx=ficha(p=>{
  const blanco=p.forma==='blanco',traje=blanco?[ice,'#969aac',W]:['#313a50','#172336','#677797'];
  at(0,1.13*sin(3*p.t)-.85*p.paso,1,.058*p.paso+.045*sin(p.t*2),()=>{
   P('M-26 21L-30 -6L-21 -23Q0 -32 21 -23L30 -6L26 21L18 37H-18Z','#82512e');
   P('M-24 8L-20 -21Q0 -29 20 -21L24 8Z','#202431',gold,1.59);
   for(let i=-3;i<=3;i++)line(i*5,-19,i*5,-9,'#494c59',1.62);
   pair(()=>{
    P('M17 -14L26 -16L32 -8L31 12L25 22H17Z','#efa138');
    P('M21 0L31 -5L29 13L22 23Z','#874627');
    T('M19 -12L25 -13L29 -8M28 0L26 13','#ffe49a',1.9);
    T('M23 3L30 0M22 7L30 4M20 11L29 8',K,1.4);
    P('M5 6L18 -8L19 19L6 19Z',traje[0])
   });
   P('M-13 0L0 -5L13 0L6 23H-6Z','#6698c6');
   P('M0 5L4 10L2 12L4 20H-4L-2 12L-4 10Z','#9a303a');
   pair(()=>P('M13 -7L9 4L4 20L16 9L12 6L19 5L20 -6Z',traje[0],traje[2],.87));
   P('M-25 16L-17 13H17L25 16L22 34L17 39H-17L-22 34Z','#dfa04c');
   P('M-21 17L-13 15L19 16L21 23L16 34L-18 33Z','#ffcb62');
   brillo('M-20 18L15 17L-17 29L-8 23L-19 25Z','#fff2bc');
   T('M-21 33L-16 36L14 37L21 32','#934925',1.7);
   insignia(0,25,7.36,'#ed9236');
   cab('profesorx',0,-6,1,-.1*p.l*p.h,()=>{
    orejas(piel[0],piel[1]);craneo(piel[0],piel[1],piel[2]);ojosF('#54809e','#8a5a44');
    T('M0 9.6L-1.2 11.8H1.2','#a86a50',1);T('M-4 14L0 13.2L4 14',K,1.3);T('M-5 .6H5','#c98a6c',1);
    if(p.u>.27){
     P('M-17.4 5L-17.4 -8L-11 -17L0 -21L11 -17L17.4 -8V5L10 4L0 1L-10 4Z','#7883a2');
     P('M-12 0L-10 -13L-4 -16L-5 -3L0 1L4 -16L12 -11L13 -1Z',ice);
     P('M-3 -21H3L5 -4L0 3L-5 -4Z','#4a5077');
     pair(()=>{bar(14,-6,14,-19,1.94,steel);acero(15,0,4.52);dot(15,0,2.17,'#41dfff');line(6,-6,10,-8,W,1.3)});
     dot(0,-5,3.31,'#63ddff');dot(-.8,-6,1.3,W,null)
    }
   });
   pair(s=>{
    let gesto=Math.max(golpe(p,s),p.a),x=22-2*gesto-6*p.c,y=11-15*gesto+9*p.c-9*p.u;
    let ex=25+6*gesto+6*p.u;
    bar(18,2,ex,5,8,traje[0]);bar(ex,4,x,y,8.17,traje[0]);
    line(18,0,ex,2,traje[2],1.5);line(ex,4,x,y,traje[0],7);
    at(x,y,.91,0,()=>{if(gesto>.28)sien();else puno(piel,p.c+p.u>.2)})
   })
  },1-.08*Math.abs(p.paso))
 });

 F.rogue=ficha(p=>{
  const pelo='#471d1c',gamuza='#8e4025',amarillo=['#ffcf36','#df7020','#fff69c'],power=p.forma==='robado';
  at(-3,-8,1+.11*p.c,.17*sin(p.t*3)+.21*p.paso-.23*p.h*p.l,()=>{
   P('M-15 17Q-36 11 -28 -1Q-41 -11 -28 -17Q-38 -34 -20 -34Q-18 -49 -2 -43Q11 -52 17 -38Q38 -40 30 -22Q42 -16 29 -6Q35 8 15 16Z',pelo);
   for(let [x,y,a] of [[-21,-4,-1],[-24,-18,-.9],[-14,-28,-.48],[0,-30,.31],[12,-24,.66],[21,-16,1.3],[23,-2,1.58]])at(x,y,1,a,()=>{
    P('M-5 5Q-13 -6 -2 -12Q6 -15 10 -6Q6 -10 1 -7Q-5 -1 4 7Q10 15 -5 19Q3 14 -5 5Z','#69291d','#291423',.86);
    T('M-8 -3Q-7 -10 -1 -10M-4 4Q3 10 0 13','#bb5832',1.38)
   })
  });
  torso(()=>{oval(0,3,18,18,'#275e2d');P('M-7 5H8L5 21H-4Z','#ffcf36');insignia(0,17,3.53,gold)});
  pair(s=>{
   let z=golpe(p,s),toca=p.l===s?p.a:0,pow=power&&p.l===s;
   P('M9 -9L18 -14L14 -3L20 3L9 18L11 6L7 7Z',gamuza);T('M16 -9L12 -3L14 2','#e6814a',1.38);
   brazo(18,-3,6.43,4-9*z+9*p.c+4*p.u,19+16*z+12*toca-12*p.c+4*p.paso*s+6*p.u,['#327234','#19462f','#8eb944'],()=>{
    P('M-6 10L-8 -5L0 -11Q11 -10 9 6L6 10Z',gamuza);
    T('M-7 6L7 4M-6 9L7 7','#cb713c',1.6);insignia(1,-2,4.99)
   },()=>{
    if(toca<.16){P('M-5 -1L-7 -9Q0 -7 7 -9L5 -1Z',amarillo[0]);raya(0,-7,11,amarillo[2],1.37)}
   },()=>{
    at(0,0,1.18+.36*z,-.26+.54*z,()=>{
     if(toca>.16)palma(...piel);
     else{knuckles(...(pow?[p.color,'#392756',W]:amarillo));if(pow)T('M-3 -2L0 0L3 -2',W,1.35)}
    })
   })
  });
  cab('rogue',0,-2,1,.1*p.l*p.h,()=>{
   craneo('#ffc3a0','#cd6d5f');ojosF(power?p.color:'#3b9656','#54232a');
   if(power)pair(()=>{P('M3 8.6L10.6 5.6Q9.6 11 4.4 10.6Z',p.color,null);T('M4.6 9L9 7.4',W,1.3)});
   T('M-3.6 13.2Q1 15 5 12.2','#b32946',2);
   P('M-16.9 -5.6Q0 -.4 16.9 -5.6L16.6 -.6Q0 4.6 -16.6 -.6Z','#3f9639',K,1.2);T('M-14.4 -3Q-6 -.4 0 0','#8bd67f',1.3);
   P('M-16.8 -3Q-21.6 -12 -13 -17.6Q-7 -28 5 -22.6Q19.6 -22 20 -9.6Q19.6 -6.4 16.8 -5Q0 .2 -16.8 -5Z','#e7dce0',K,1.4);
   P('M-7 -13Q-14.6 -7 -13.4 2Q-13 8 -17 12Q-22.6 0 -16 -11ZM9 -14Q16.6 -8 15 2Q14.6 7 18.6 11Q23 -3 16.6 -13Z','#e7dce0',K,1.2);
   brillo('M-14 -8Q-13 -16 -6 -18Q-2 -24 6 -20Q0 -18 -1 -13Q-8 -13 -14 -8Z',W);T('M4 -8Q5 -14 9 -17M12 -9Q12 -13 15 -15M-6 -8Q-5 -12 -2 -13','#b6a2b3',1.3)
  })
 });

 function estoque(){
  bar(0,-8,0,6,2.77,'#552921');dot(0,-9,2.45,gold);
  P('M-2 6H2L.5 46Z','#aebfd8');
  T('M-.4 9L.4 41',W,1.3);
  T('M-4 6H7Q13 -7 0 -7',K,3.8);T('M-4 6H7Q13 -7 0 -7',gold,1.82);
  bar(-6,6,7,6,2.53,'#edae45');dot(0,6,2.18,gold)
 }
 function tresDedos(abre){
  oval(0,0,5.1,4.2,ice);
  for(let i of [-1,1])at(2.2*i,1,1,-i*.29*abre,()=>{
   bar(0,.1,0,2+5*abre,3.52,W)
  });
  bar(-4,-2,-4-3*abre,1,3.32,ice)
 }
 F.nightcrawler=ficha(p=>{
  const azul='#2d87d0',marino='#16478c',r='#ec492d',cola=!p.libre&&(p.c>.21||p.u>.26),dos=p.u>.26;
  // La punta y el tercer sable usan la misma transformación que el extremo de la cola.
  at(1,-8,cola?1.2:1,.11*sin(3*p.t)+.09*p.paso+.28*p.a,()=>{
   let d='M-5 0C-17 -2 -39 -16 -32 -27C-26 -38 -11 -28 6 -34C31 -44 51 -17 36 -4';
   T(d,K,6.45);T(d,marino,4.32);T(d,azul,2.88);
   at(36,-4,1,-.73+.15*sin(5*p.t)-.52*p.u,()=>{
    if(cola){estoque();bar(-4,1,4,0,3.1,azul);raya(0,-3,8,azul,2.61);P('M-3 -2L-10 4L-8 -3L-9 -6Z',azul)}
    else P('M-2 -3L-10 -5L-2 15L9 -4L2 -1Z',azul)
   })
  });
  torso(()=>{oval(0,0,22,18,'#171926');insignia(0,16,3.84,gold)});
  pair(s=>{
   let z=golpe(p,s),con=!p.libre&&(p.l===s||dos);
   brazo(18,-2,6.63,6-11*z-13*p.a+5*p.u,18+14*z+6*p.a-5*p.c+4*s*p.paso,['#262938','#101523','#637181'],()=>{
    P('M-8 -9L-1 -11L10 -15L8 -2L-2 8L-11 12Z',r);T('M-4 -9L7 -12L5 -6','#ff9c5d',1.8)
   },()=>{
    P('M-6 0L-7 -10L0 -14L7 -9L5 0Z',ice);T('M-6 -11L0 -14L6 -11',r,3)
   },()=>{
    at(0,0,1,-.35+.46*z+.64*p.a+.08*p.u,()=>{if(con)estoque();tresDedos(con?0:.88)})
   });
   P('M0 12L17 -10L20 -3L7 16L0 19Z',r);T('M4 13L12 4','#ff8960',1.34)
  });
  cab('nightcrawler',0,-3,1,.15*p.a,()=>{
   pair(()=>P('M13 3L24 -5L18.6 7L13.4 10Z',azul));
   craneo(azul,marino);
   pair(()=>{P('M1.4 8.8L11.4 4.4L9 10.6L4.4 11Z',K);P('M3.6 8.8L10 6Q8 11 3.6 8.8Z','#fff54d',null);T('M1 7.4L12 2.9',K,1.8)});
   P('M-6.6 12.4Q0 14.4 6.6 12.4Q0 19 -6.6 12.4Z',W,K,.95);T('M-4.4 13.2L-3.6 15.4L-2.4 13.6M4.4 13.2L3.6 15.4L2.4 13.6','#505373',1);
   P('M-16 4Q-21 -11 -16 -19L-12.6 -14.6Q-10.6 -21 -15 -27Q-6 -26 -3 -19.6L-3 -28Q8.6 -24 9.4 -16.6L14.6 -23Q22 -10 16 4L13.4 -4.6L9.4 1.4L6.4 -6Q5 1.4 0 2Q2.4 -3 -2 -7L-7 .4L-10.4 -6L-13.6 0Z','#161420',K,1.4);
   T('M-14.6 -7L-15.6 -14M-8 -12L-11 -20M0 -13L-.6 -21M6 -14L5 -19M12.6 -8L15.6 -15','#555069',1.6)
  })
 });

 function cascoPym(giga){
  oval(0,-2,15,16.9,'#5d6270');
  P('M-12 -5L-9 -16L-4 -19H4L9 -16L12 -5L10 9L0 15L-10 9Z','#adb4c3');
  brillo('M-9 -12Q-5 -19 4 -18L-1 -13L-4 -4L-8 -1Z',ice);
  pair(()=>{
   T('M7 -15L9 -4',red,2.26);T('M11 -9L10 -15M3 -15L0 -15','#626772',1);
   P('M1 0Q15 -7 12 2Q10 10 1 4Z','#900e1c',K,1.51);
   P('M2 1L9 -1L6 4L2 3Z','#ff2d28',null);raya(6,1,3,'#ffb4a1',.84);
   bar(13,0,18,-16,1.74,steel);acero(14,0,3.87);dot(14,0,1.79,'#930e22');
   bar(14,5,9,10,3.11,'#6d6c75');perno(9,10,1.99);bar(7,11,0,12,2.67,ice)
  });
  P('M-6 9L-3 6H3L6 9L5 15H-5Z','#636371');
  acero(0,13,4.41);dot(0,13,2.61,'#2f222e');dot(-.8,13,1.04,red,null);
  if(giga)T('M-9 -12Q-2 -16 8 -12M-6 -10Q0 -13 6 -10','#efeff5',1.05)
 }
 F.antman=ficha(p=>{
  const gigante=p.forma==='gigante',pal=['#393743','#161521','#7d747e'],crimson='#c52439';
  let ag=p.a,base=gigante?25:17;
  pair(s=>{
   if(gigante||ag>.08)at(12+4*ag,-8+4*s*p.paso,1,0,()=>{
    P('M-6 -8H6L10 11L4 16L-7 11Z','#302c3a');
    T('M-4 -4L4 -2L7 9',steel,1.6);raya(1,-4,9,red,2.51)
   })
  });
  if(gigante){
   P('M-30 -8L-23 -17L-4 -19L0 -12L4 -19L23 -17L30 -8L24 15L0 24L-24 15Z','#262335');
   pair(()=>{P('M8 -14L23 -17L27 5L21 16L4 14Z',crimson,steel,1.29);T('M17 -13L20 2L16 8',K,2.5)});
  }else{
   oval(0,2,20,19,'#282936');P('M-18 2L-8 -4L0 4L8 -4L18 2L9 10L5 18H-5L-9 10Z',crimson,steel,1.11)
  }
  bar(-11,16,11,16,3.81,steel);acero(0,16,3.37);dot(0,16,2.11,red);
  pair(s=>{
   let z=golpe(p,s),disc=s===p.l?p.c:0;
   let dx=5+3*sin(pi*z)-15*z-5*ag+9*p.u,dy=20+10*sin(z*2)+11*disc-2*ag+4*p.paso*s;
   brazo(base,-3,gigante?9:6.42,dx,dy,pal,()=>{
    P('M-7 5L-9 -4Q-4 -12 4 -9L8 -4L6 6L1 3Z',crimson);
    T('M-5 -6L-1 -8L4 -7M-6 5L-2 2L5 4',steel,1.26);dot(5,2,1.41,red)
   },()=>{
    P('M-6 -10H6L5 -2L-5 -1Z','#525362');raya(0,-7,11,steel,2.36);
    pair(()=>bar(2,-9,2,-3,1.19,red))
   },()=>{
    at(0,0,1+.31*z,.73*z,()=>{
     knuckles(...pal);dot(1,0,1.92,steel);dot(1,0,1.09,red,null);
     if(!p.libre&&disc>.12){oval(0,6,6,3,steel);oval(0,5,4.15,2.37,crimson);raya(0,4.8,3,W,1.2)}
    })
   })
  });
  at(0,(gigante?0:-5)+5*ag-3*p.u,gigante?1.18:1,.16*p.l*p.h,()=>cascoPym(gigante),gigante?1.16:1-.23*ag)
 });

 // Las proporciones de los abrigos siguen el volumen de cada cabeza.
 const tez='#ffdbb0',azulSP='#415da1',rojoSP='#d81e3c',turquesa='#32b4cb',naranja='#ff761b',verde='#70d823',limon='#ffe331';
 function ojosSP(k=1,malo=false){
  pair(()=>at(0,5.6,k,0,()=>{
   oval(5.16,1,5.28,5.93,W,'#513139',.37,-.29);
   dot(3.21,1.48,.93,K,null);
   if(malo)T('M1 -2L8 -5',K,1.45)
  }))
 }
 function bocaSP(habla){
  if(habla>.28){oval(0,13.6,3.8,1.15+1.5*habla,'#501827');raya(0,12.6,4.6,W,1.13)}
  else T('M-3 14Q0 13.2 3 14.3',K,1)
 }
 function manopla(col){
  oval(.4,0,5.16,4.74,col);
  sombra('M-3 3Q4 4 5 -1Q6 5 -1 4Z');
  dot(-3.23,-1.34,2.18,col,K,.71)
 }
 function abrigo(p,c,m,ancho=17){
  pair(s=>{
   at(7,-4+4*p.paso*s,1,.29,()=>{bar(0,1,0,-6,7,m);oval(0,-7,5.5,2.81,'#232132')})
  });
  at(0,2,ancho/17,0,()=>{
   P('M-16 -7Q-12 -17 0 -17Q17 -17 17 -2L18 15Q0 20 -18 15Z',c);
   sombra('M-17 11Q-2 17 17 10V14Q0 19 -17 14Z');
   T('M0 5V17',K,.92);
   for(let j=0;j<3;j++)dot(-2,8+3.46*j,.7,K,null)
  },.78)
 }
 function manga(x,y,u,v,c,w=8){
  bar(x,y,u,v,w,c);line(x-1,y-2,u-1,v-2,'#ffffff2e',w*.32)
 }
 function capaSP(p,c,b){
  cab('antman',0,-7,1+.11*p.u,.15*sin(3*p.t)+.08*p.paso,()=>{
   P('M-17 9L-28 -25L-16 -21L-10 -29L1 -24L15 -30L28 -25L17 11Z',c);
   brillo('M-24 -21L-16 -17L-8 -4L-10 -25L0 -20L-2 0L13 -26L9 -8L24 -23L16 4L-13 9Z',b)
  })
 }
 function taladro(){
  P('M-6 2H6V14H-6Z','#ffb627');raya(0,6,9,'#ffec7c',2.4);
  bar(-4,14,4,14,3.7,'#414450');P('M-3 16H3L0 28Z',ice);
  for(let i=0;i<3;i++)line(-2+.48*i,17+i*2.7,2-.48*i,19+i*2.7,'#4e5565',1)
 }
 F.stan=ficha(p=>{
  const h=p.forma==='heroe',chaq=h?'#34517f':'#9e5948';
  abrigo(p,chaq,azulSP);
  if(h){
   bar(-15,16,15,16,5.42,'#8a5125');raya(0,16,6,gold,4.65);
   pair(()=>{bar(9,12,9,21,2.04,'#b57644');bar(6,20,12,20,2.38,steel);raya(10,16,6,'#db9245',2.63)})
  }else T('M-14 8Q0 19 14 8',rojoSP,4.3);
  pair(s=>{
   let z=golpe(p,s);
   let x=19-10*p.a-8*z+9*p.u,y=14+3*p.paso*s+12*z+9*p.a-8*p.c+4*s*p.u;
   manga(13,0,x,y,chaq);
   at(x,y,1,-.28+.47*z-.48*p.u,()=>{
    if(h&&!p.libre)taladro();
    manopla(h?'#cc7132':rojoSP);
    if(!h&&z>.1&&!p.libre){dot(0,5,5.77,ice);dot(-1,4,4.03,W,null)}
   })
  });
  cab('stan',0,-3,1,.26*p.c-.12*p.h*p.l,()=>{
   dot(0,0,17,tez);ojosSP(.99,h);bocaSP(p.c);
   if(h){
    P('M-18 1Q-19 -15 -5 -18L6 -18Q17 -15 18 1Z','#8c4533');
    T('M-14 -7Q-11 -14 -3 -14M7 -13L13 -9','#da9161',1.45);
    at(0,5,1,0,()=>{P('M-18 -6L-5 -9L0 -7L6 -9L18 -6L15 6L5 8L0 5L-5 8L-15 6Z','#33465a');
    pair(()=>{P('M2 -4L14 -4L12 3L6 5L2 3Z','#52d1e5');T('M4 1L8 -3M8 3L12 -2',W,1.31);perno(16,-1,.85)});
    T('M-2 -2H2',gold,1.95)})
   }else{
    P('M-17.4 -1Q-18 -18.4 0 -18.6Q18 -18.4 17.4 -1Q0 5 -17.4 -1Z',azulSP);
    T('M-13 -9Q-9 -15 -2 -15','#6e88cb',1.81);
    P('M-18 -4.4Q0 2.4 18 -4.4L17.8 .4Q0 7.4 -17.8 .4Z',rojoSP);
    at(0,-18,1,.22*p.paso,()=>{
     dot(0,0,4.36,rojoSP);
     for(let i=0;i<6;i++)at(0,0,1,i*pi/6,()=>line(-5,0,5,0,['#f83849','#b51a36'][i%2],1.29))
    })
   }
  });
  if(p.a>.2&&!p.libre&&!h)at(0,22,1,0,()=>{
   dot(0,0,8.82,W);P('M-4 -1L0 -4L4 -1L2 4H-2Z',K);
   for(let i=0;i<5;i++)at(0,0,1,tau*i/5,()=>{T('M0 -3V-7',K,.7);raya(0,-7,4,K,1.91)})
  })
 });
 function hockey(){
  bar(0,-9,0,31,2.89,'#a76631');raya(0,-7,3.44,ice,2.13);
  P('M-2 26L2 28L1 34L-13 39L-15 36L-14 33L-3 30Z','#282d43');
  T('M-12 34L-11 38M-9 33L-8 37M-6 32L-5 36',ice,1.11)
 }
 F.kyle=ficha(p=>{
  let h=p.forma==='heroe',col=h?'#579baf':naranja,oreja=h?'#85d5d9':verde;
  if(h)at(0,-8,1,.08*sin(4*p.t),()=>{
   T('M0 -35Q7 -50 24 -41T35 -36',K,2.38);T('M0 -35Q7 -50 24 -41T35 -36',red,1.09);
   P('M0 -43L33 -21L0 19L-33 -21Z','#f33d37');
   P('M0 -43L0 -21H-33ZM0 19L0 -21H33Z','#46bad6');
   T('M-32 -21H32M0 16V-42',gold,1.73);P('M-4 -32L0 -39L4 -32L0 -26Z',gold)
  });
  abrigo(p,col,'#355757');
  pair(s=>{
   let z=golpe(p,s),x=21-9*z+6*p.a-7*p.c+10*p.u,y=15+11*z+4*p.paso*s+4*p.c-9*p.a-8*p.u;
   manga(12,1,x,y,col);at(x,y,1,-.37+1.11*z,()=>{
    if(s===p.l&&!p.libre&&!h&&p.a+p.c+p.u<.2)hockey();
    manopla(oreja)
   })
  });
  if(p.a>.06)at(5*p.l,12,1,-p.l*.25,()=>{
   bar(0,0,0,17*p.a,8.16,'#29544e');oval(0,17*p.a,6.17,5.34,'#252633');raya(0,17*p.a+2,9,steel,1.11)
  });
  cab('kyle',0,-3-2*p.a,1,.14*p.l*p.h,()=>{
   dot(0,0,16.92,tez);ojosSP(1,h);bocaSP(p.c);
   if(!h){
    P('M-17.4 .4V-14.4Q-17 -20 -12 -20H12Q17 -20 17.4 -14.4V.4Q0 7 -17.4 .4Z',verde);
    pair(()=>at(15.6,-.6,1,-.36-.19*p.a+.13*sin(p.t*3),()=>oval(0,6,4.3,10.45,verde)));
    P('M-14.4 -11.4Q0 -8 14.4 -11.4V.2Q0 5.6 -14.4 .2Z','#159c42','#0d6e30',1);
    T('M-13 -16.8H9','#b3f05c',1.6)
   }else{
    P('M-16 7Q-22 -13 0 -19Q21 -12 16 7L11 -5L0 -1L-11 -5Z','#88e0eb');
    P('M-13 -10L0 -18L13 -10L0 -3Z','#f54439');P('M-8 -10L0 -15L8 -10L0 -6Z',gold,null);
    pair(()=>P('M13 1L19 -2L18 9L13 12Z','#309cad'))
   }
  })
 },-1);

 function triciclo(){
  pair(()=>{
   bar(20,-12,20,8,7,'#23252f');raya(20,-6,6,steel,2.64);
   bar(18,1,0,26,4,'#e42b2e')
  });
  bar(0,17,0,38,10,'#202235');
  for(let i=0;i<3;i++)raya(0,33+4*i,9,'#545468',1.58);
  bar(-15,19,15,19,3.46,ice);bar(0,19,0,31,3.18,'#d23c37');dot(0,19,3.5,'#ffdf31');
  pair(()=>bar(12,19,20,19,4.63,'#3b3948'));perno(0,29,1.65)
 }
 F.cartman=ficha(p=>{
  let h=p.forma==='heroe',bici=p.a>.3,col=h?'#672325':rojoSP;
  if(h){
   capaSP(p,'#9b1f33','#57172b');
   at(14,-6,1,.34*sin(p.t*4),()=>{
    for(let i=0;i<6;i++)dot(5+i*4,-5-i*4,7-i*.41,i%2?K:'#85818a')
   })
  }
  abrigo(p,col,'#693f31',23+4*p.c);
  if(bici)triciclo();
  pair(s=>{
   let z=golpe(p,s),x=bici?16:24-8*z+8*p.u-14*p.c,y=bici?19:13+4*p.paso*s+12*z+6*p.c-6*p.u;
   manga(18,1,x,y,col,10);
   at(x,y,1.15,-.33+1.04*z,()=>{
    if(!p.libre&&!h&&s===p.l&&!bici&&p.c<.15){
     bar(0,-6,0,23,3.82,'#27222d');line(-.71,7,-.71,22,'#726474',.86);
     bar(0,5,6,5,2.44,'#4e4143');raya(0,-5,4,steel,1.12)
    }
    manopla(h?'#372f36':limon);
    if(h&&!p.libre)for(let i=-1;i<=1;i++)at(i*3.4,3,1,-.23*i,()=>P('M-1.6 0H1.5L-1 9Z',ice,K,.8))
   })
  });
  cab('cartman',0,-3,1+.09*p.c,.14*p.l*p.h,()=>{
   oval(0,0,20,17.6,tez);ojosSP(1.09,h);bocaSP(p.c);
   T('M-13.6 11Q0 21.6 13.6 11','#946447',.9);
   if(!h){
    P('M-20.2 -.6Q-18 -18.4 0 -18.4Q18 -18.4 20.2 -.6Q0 8.4 -20.2 -.6Z',turquesa);T('M-14 -8Q-9 -14.4 -1 -14.8','#7fdcef',1.7);
    T('M-20 -.4Q0 8.6 20 -.4',K,4.6);T('M-20 -.4Q0 8.6 20 -.4',limon,2.7);
    P('M-7 -16Q-7 -21 -3 -20Q1 -24 4 -20Q7 -20 7 -16L3 -17L-1 -16L-3 -18Z',limon)
   }else{
    at(0,3.4,1,0,()=>{P('M-19 0L-21 -20L-11 -13Q0 -19 11 -13L21 -20L19 0L14 9L0 4L-14 9Z','#71626a');
    pair(()=>{
     P('M11 -11L18 -16L17 -7Z','#e7b5a2');
     P('M0 -2L18 -7L16 5L8 8L0 4Z','#201825');
     oval(6,1,4.32,3.47,W,null,1,-.25);dot(4.5,1.42,.97,K,null)
    });
    P('M-4 4L0 1L4 4L0 8Z',K)})
   }
  });
  if(p.c>.25&&!h&&!bici&&!p.libre)at(0,19,1,0,()=>{
   P('M-8 -5H8L7 7H-7Z','#e84620');raya(0,5,12,limon,1.48);
   for(let i=-2;i<=2;i++)at(3*i,-4,1,i*.16,()=>P('M-2 1L0 -6L3 0Z',gold,K,.69))
  })
 });

 function alasKenny(p){
  pair(()=>at(12,-5,1,.21*sin(p.t*4)+.43*p.u,()=>{
   P('M-3 -4Q14 -4 31 -24Q32 -15 29 -10Q35 -14 37 -17Q37 -6 30 -1Q35 -2 39 -5Q35 6 22 8Q28 9 30 9Q13 18 2 9Z',W);
   P('M0 -1Q11 2 25 -11Q24 -5 19 -2L29 -5L18 3L24 4L9 10L0 6Z',ice,'#8095ba',.87);
   T('M7 3L14 0M12 6L18 3','#bacceb',1.64)
  }))
 }
 function tirachinas(tira){
  bar(0,-6,0,9,3.54,'#96542e');
  pair(()=>{bar(0,8,7,17,3.56,'#ac6033');raya(7,16,5.51,gold,2);line(7,17,0,15-tira*12,K,1.63)});
  dot(0,15-tira*12,2.38,'#805f59')
 }
 F.kenny=ficha(p=>{
  const h=p.forma==='heroe',angel=p.forma==='angel',col=h?'#31264e':naranja,guante=h?'#689843':'#874628';
  if(h)capaSP(p,'#9b69bf','#573879');
  if(angel)alasKenny(p);
  abrigo(p,col,'#7c422f',16);
  if(h){
   P('M-14 11H14L0 23Z','#81b448');bar(-12,14,12,14,2.65,'#996130');raya(0,14,5,gold,3.8)
  }
  pair(s=>{
   let z=golpe(p,s),x=19+6*p.a-9*p.c+9*p.u-4*z,y=15+11*z+4*p.paso*s-11*p.a+4*p.c-7*p.u;
   manga(13,0,x,y,col,8);
   at(x,y,1,-.28+.32*z,()=>{
    if(!h&&!p.libre&&s===p.l&&p.c+p.a+p.u<.2)tirachinas(1-z);
    manopla(guante)
   })
  });
  cab('kenny',0,-4,1,.11*p.paso-.14*p.a,()=>{
   if(!h){
    dot(0,0,19.65,col);T('M-16 -7Q-12 -17 0 -18','#ffa237',1.6);
    oval(0,5,14.6,12.4,'#ff912e','#753110',1.1);
    oval(0,5.2,13.2,11,'#75361e');
    P('M0 -5.4Q-14.6 5 0 16Q14.6 5 0 -5.4Z',tez,'#7e492a',.7);
    at(0,1,.82,0,()=>ojosSP(1));
    T('M0 17.6L-2 21M0 17.6L2 22',K,1.1)
   }else{
    P('M-20 1Q-20 -17 -7 -19Q4 -24 15 -14L22 -17L18 -8Q23 3 17 14L0 17L-17 13Z','#865294');
    P('M-16 0L-8 -7H8L16 0Q15 13 0 15Q-14 14 -16 0Z','#433248');
    P('M-13.6 5Q0 -2 13.6 5Q10 15 0 15.6Q-10 15 -13.6 5Z',tez);
    ojosSP(.86,true);T('M-3 13.4H3',K,1.1);
    bar(0,-17,0,-24,1.81,'#78bb5e');
    for(let [c,w] of [[K,5],['#99e372',3.3]])T('M-5 -29Q-5 -36 2 -35Q10 -33 4 -28L0 -25',c,w);
    dot(0,-20,2.48,'#98eb77')
   }
   if(angel){
    oval(0,-24,14,4.35,null,K,4.28);oval(0,-24,14,4.35,null,'#ffc01d',2.93);
    T('M-12 -25Q-8 -28 4 -27','#fff5a4',1.33)
   }
   if(!h&&p.c>.25){
    P('M-10 -9L-13 -21L-4 -16L0 -24L5 -16L13 -21L10 -9Z',gold);dot(0,-14,2.7,'#ee61af');
    pair(()=>{oval(14,6,3,7,limon);dot(15,10,2.16,'#e15491')})
   }
  })
 });
 function martillo(){
  bar(0,-6,0,16,3.3,'#b57237');raya(0,-4,4,limon,2.97);
  P('M-8 9H8V21H-8Z',red);
  pair(()=>{bar(8,10,8,20,4.71,'#3379cb');raya(8,12,3,ice,1.34)});
  dot(0,15,3.34,gold);T('M-4 10H4','#ff9c6e',1.64)
 }
 function estrella(){
  for(let i=0;i<4;i++)at(0,0,1,i*pi/2,()=>P('M-3 -1L0 -9L3 -1Z',steel));
  dot(0,0,3.36,ice);dot(0,0,1.28,K)
 }
 F.butters=ficha(p=>{
  const h=p.forma==='heroe',col=h?'#617487':'#53cbb1',m=h?'#99b1bc':tez;
  const act=Math.max(p.h,p.a,p.c,p.u),roce=(1-act)*sin(p.t*8);
  if(h)capaSP(p,'#56a05c','#246143');
  abrigo(p,col,'#24593f',15);
  if(h){raya(0,16,23,steel,4.32);dot(0,16,3.56,'#4e9055');raya(0,16,4,W)}
  cab('butters',0,-3+5*p.c,1,-.14*p.l*p.h+.055*roce,()=>{
   dot(0,0,16.87,tez);ojosSP(1,h);bocaSP(p.c);
   if(!h){
    P('M-18.6 -5L-11 -12L-16.6 -19L-3 -16L9 -21.6L7.6 -15L19 -7L10.6 -7.6L13.6 0L1.4 -8L-11.4 0L-9.4 -7Z','#ffe92e',K,1.3);
    T('M-13 -8L-7 -12L-9.6 -15M5 -16L3 -11L10 -9','#fffaa2',1.6)
   }else{
    P('M-18 10L-20 -9L-12 -20L-5 -18L0 -23L6 -18L13 -19L20 -8L17 11L12 12L10 -2L0 -4L-11 -2L-13 11Z','#acb9ca');
    P('M-18 -6L-13 -18L-6 -15L0 -21L6 -16L13 -17L17 -8L5 -9L2 -6L-12 -6Z',ice,'#64667d',.87);
    brillo('M-17 4L-17 -9L-13 -16L-13 -8L-11 -14L0 -18L-5 -10L-15 -5ZM2 -19L10 -14L15 -10L5 -12Z');
    T('M-10 -16L-6 -9L-1 -13L2 -8L6 -14L10 -10M14 -6V7','#76849a',1.07);
    P('M0 -16L4 -11L0 -6L-4 -11Z','#40a560')
   }
  });
  pair(s=>{
   let z=golpe(p,s),x=5+14*act+10*p.u-6*p.c+.42*roce*s,y=17+1.69*roce*s+9*z+4*s*p.paso-12*p.c-12*p.u;
   let codo=18+3*p.u;
   manga(16,6,codo,12-4*p.c,col,6.53);bar(codo,12-4*p.c,x,y,6.89,col);line(codo,12-4*p.c,x,y,col,6.1);
   at(x,y,1,-.29+1.12*z,()=>{
    if(!p.libre&&p.a>.1&&p.l===s)at(0,6,1,p.a,estrella);
    if(!p.libre&&z>.07)martillo();
    manopla(m);if(!h)T('M-3 2L-2 3M-1 2L0 3','#b87959',.72);else raya(0,1,6,ice,1.63)
   })
  })
 });

})();
