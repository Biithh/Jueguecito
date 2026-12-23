/* ASEDIO / Tanda 3. Solo personajes. Canvas 2D, script clásico.
   Fichas.id(ctx, segundos, opciones). Centro (0,0), frente +Y.
   Los gestos son intensidades 0..1. lado = -1 o 1 en el eje X local.
   Ver visor.html para las opciones de equipo y del Stand.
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
 function rostroDB(ego){
  pair(()=>{oval(13,3,2.7,4.7,piel[0],K,.89,-.28);
   T('M14 4L13 2L14 0','#a15942',.97)});
  P('M-13 -6L-3 -12L12 -7L13 3L11 10L4 16L0 17L-4 16L-11 10L-13 3Z',piel[0],K,1.38);
  brillo('M-12 -4L-5 -3L-9 2L-6 10L-1 15L-9 10L-11 6Z',piel[2]);
  brillo('M1 -4L10 -6L13 0L10 9L5 13L7 9L3 7L6 4Z',piel[1]);
  pair(()=>{
   P('M1 6L10 .4L9 6L5 7Z',W,K,.9);
   oval(5.1,4.9,1.18,1.53,ego?'#cc72ed':'#adb0bf',K,.55);
   dot(5.1,5,.52,K,null);
   T('M6 8L9 7M3 9L5 8','#a85a40',.58);
   if(!ego)P('M1 5L8 -1L12 -1L3 5Z','#f78a9e',K,.71);
   else T('M2 3L8 -1M1 2L2 0','#98533e',.76)
  });
  P('M0 5L-1.4 9L1 10Z','#a6573f',null);
  if(ego){P('M-6 10Q-1 13 6 10L2 13H-1Z',W,K,.72);T('M-10 5L-8 9M-10 8L-9 9','#903442',.8)}
  else T('M-3 12Q0 14 5 10',K,1.11)
 }

 // 01 · Goku Black Rosé. La hoja y la guadaña forman parte del equipo.
 function rosaArma(guadana){
  if(guadana){
   bar(0,-12,0,24,2.9,'#a2285a');line(-.52,-11,-.52,21,'#ffd2ea',.87);
   P('M-5 18L4 18L9 22L2 24Q-18 25 -31 10Q-18 32 7 28L1 30L-4 27Z','#e74691',K,1);
   P('M-31 10Q-13 26 5 23Q-18 27 -31 10Z','#ffdeeb',null);
   dot(0,23,2.7,'#ffc1ec')
  }else{
   P('M-4 2L-5 15L-1 30L3 19L5 8L3 1Z','#ec4999',K,.98);
   brillo('M-3 3L-3 15L-1 28L.3 14L3 5Z','#ffd1ed');T('M-2 7L-1 18',W,.94)
  }
 }
 F.vblack=ficha(p=>{
  const gris='#6c6872',rosa='#ffabba',sombraR='#c35676',blanco='#ffe4e4';
  torso(()=>{oval(0,0,20,19,'#242433')});
  torso(()=>{P('M-18 2L-10 -6L18 4L12 18L0 20L-12 17Z',gris)});
  torso(()=>{T('M-14 3L6 16L16 2','#353441',2.4)});
  torso(()=>{P('M-14 13Q0 20 14 13L13 19Q0 25 -13 19Z','#a81227');T('M-12 16Q0 21 12 16','#fe4340',1.31)});
  pair(s=>{
   const z=golpe(p,s),active=p.l===s,blade=active&&(p.ref||p.h>.02||p.u>.03||p.forma==='guadana');
   brazo(17,-2,7.23,3-10*z-14*p.a-5*p.q+4*p.c,18+s*p.paso*3+12*z+9*p.a-6*p.c+4*p.u,
    ['#343342','#1c1c2a','#5a5664'],()=>{
     P('M-7 2L-5 -8L2 -10L9 -4L7 6L2 1L0 6Z',gris);
     brillo('M-5 -6L1 -9L6 -6L1 -6L-3 2Z','#a19da5');T('M2 1L4 -3L5 2','#3b3944',1.23)
    },()=>{T('M-4 -8L1 -6L-1 -5L4 -4M-5 -1H5','#1f1b28',1.4)},()=>{
     if(blade&&!p.libre)at(0,0,p.ref||p.forma==='guadana'?1:clamp(2*Math.max(p.h,p.u)),.22*z-.35*p.u,()=>rosaArma(p.u>.03||p.forma==='guadana'));
     puno(piel,p.a>.35||p.c>.52)
    })
  });
  cab('vblack',0,-2,1,-.14*p.c,()=>{
   orejas(piel[0],'#a15942');craneo(piel[0],'#cf7f5a');ojosF('#8b8796','#8c3f5c');
   T('M0 10.4L-.8 11.8H.8','#a15942',1);T('M-3.4 13.2Q2 15 6 11.8',K,1.4);
   P('M-16 4L-20.6 -1L-17.4 -2L-27 -9L-18 -10L-24 -23L-11 -18Q-13 -27 -5 -34L-4 -25L5 -31L5 -21Q15 -25 18 -35Q22 -23 17 -14L27 -19L21 -8L27 -8L16 4L13.4 -2L10.6 2.6L7 -3L3.6 3.4L.4 -3L-4.4 4.6L-7.4 -1.6L-11 3.4L-13.4 -1.4Z',rosa,K,1.44);
   brillo('M-20 -18.6L-9.6 -12.6L-15 -5.6L-6.4 -9L-3 -2.6L.4 -11.4L5 -4L8 -11.6L14 -5L13 -13L18 -27L10.6 -17L2.6 -15L-5 -26L-5.6 -15Z',sombraR);
   T('M-21 -10L-15 -8.6M-19 -18L-13 -14M-5 -28L-6.6 -21M3 -24L3.6 -17M11 -21Q16 -24 17 -29M18 -11L23 -15M-9 -4L-7.6 -8M2 -4L3 -9M10.6 -2.6L11.6 -7',blanco,1.5);
   line(16.4,8.6,16.4,11,gold,1.4);dot(16.4,8.4,1.3,gold,K,.55);dot(16.4,13,2.7,'#38bc59',K,.9);dot(15.7,12.2,1,W,null)
  })
 });
 // 02 · Ultra Ego. Pico de viuda y cuencas sin cejas.
 F.vultraego=ficha(p=>{
  const azul='#363787',night='#201d55',violeta='#59145c',lila='#aa43a9';
  torso(()=>{oval(0,2,20,19,azul)});
  torso(()=>{P('M-15 5H15L12 17L5 20H-4L-13 17Z',W)});
  torso(()=>{P('M-8 12H8L6 21H-6Z','#e19835');T('M-7 16H7M-6 19H6','#9d5629',1.18)});
  torso(()=>{T('M-12 8L-10 13L-8 11L-9 16',K,.89)});
  pair(s=>{
   const z=golpe(p,s);
   brazo(18,-2,8.35,2-11*z-8*p.a+10*p.u+4*p.c-7*p.q,19+3*p.paso*s+12*z+8*p.a-9*p.u-4*p.c,
    [azul,night,'#736bc3'],()=>{
     oval(0,0,7.32,8.3,azul);brillo('M-5 -2Q-3 -9 3 -6L-1 -4Z','#837cca');
     P('M-9 2L-8 -9L-3 -9L-4 5Z','#ffb43a',K,.85);
     T('M-8 -6L-4 -5M-8 -2L-5 -1','#ad5d27',.97);
     T('M3 2L6 -1L4 5','#1d1b51',1.15)
    },()=>{
     P('M-6 -11L5 -12L7 -8L4 1L-5 0Z',ice);
     brillo('M-5 -10L4 -11L0 -5L-4 -3Z');T('M-5 -8L1 -6L5 -8M-5 -4L1 -3','#968ca3',.94)
    },()=>puno(nieve,p.a>.28||p.c>.25||p.u>.41))
  });
  cab('vultraego',0,-2,1,-.06*p.c,()=>{
   orejas(piel[0],'#a15942');craneo(piel[0],'#cf7f5a');ojosF('#c13ad8',K);
   P('M-5.6 12.4Q1 13.8 6.6 11.6Q3 16.6 -5.6 12.4Z',W,K,.95);
   P('M-16 5L-19 -3L-25 -9L-20 -9L-25 -20L-16 -15L-19 -29L-9 -21L-9 -32L-5 -29L0 -40L4 -27L11 -34L10 -20L19 -27L17 -15L25 -20L20 -9L25 -10L16 5L14 -2.6Q9 -8.6 4.4 -3.6L0 2.4L-4.4 -3.6Q-9 -8.6 -14 -2.6Z',violeta,K,1.52);
   brillo('M-21 -16L-11 -8L-15 -23L-7 -14L-5 -26L0 -17L6 -26L5 -14L14 -22L10 -10L20 -15L15 -3Q9 -11 4 -6L0 -1.4L-4 -6Q-9 -11 -15 -3L-16 -8Z','#360d41');
   brillo('M0 -37L-2 -22L0 -12L-5 -26ZM-16 -25L-12 -14L-8 -10ZM8 -28L2 -12L7 -17ZM15 -14L13 -6L20 -16Z',lila);
   T('M-21 -16L-17 -12M-8 -28L-7 -24M0 -34L-1 -26M12 -18L16 -22','#e27ace',1.1);
   dot(16.4,9.6,1.6,gold,K,.7)
  })
 });
 // 03 · Nueve colas unidas al manto, con un desfase distinto en cada punta.
 function cola(i,p){
  const k=Math.abs(i),a=i*(.516+.043*p.c)+.047*sin(3*p.t+i*.81);
  at(0,-2,(i<0?-1:1)*.94,a,()=>{
   P('M-3 -5C-2 -18 -16 -22 4 -43C-2 -27 13 -25 5 -13L2 -3Z','#e12c2c','#68192b',1.29);
   brillo('M4 -43C-12 -22 1 -21 -2 -5L-4 -5C-5 -19 -16 -22 4 -43Z','#ff9156');
   brillo('M-1 -5Q9 -19 3 -28L2 -22L0 -25Q3 -15 -3 -12Z','#af1832');
   T('M4 -41Q-5 -31 -6 -25','#ffe4a0',1.09)
  },1.03-.068*(k%2)+.09*p.u)
 }
 function patada(p,deku){
  if(p.h<=.025)return;
  at(8*p.l,12,1,p.l*(-.68*sin(pi*p.h)+.2*p.h),()=>{
   const reach=2+20*p.h;
   bar(0,0,0,reach,8.35,deku?'#183232':'#322431');
   line(-2,1,-2,reach,'#544759',1.27);
   at(0,reach,p.h,0,()=>{
    P('M-5 -3H5L7 6L5 12L0 14L-5 12L-7 6Z','#171623');
    if(deku){
     P('M-6 -4L6 -4L5 4H-5Z','#903338');T('M-3 -3L3 3M3 -3L-3 3','#d69b76',1);
     T('M-6 7L-4 12H4L6 7','#675463',1.6)
    }else{
     T('M-4 -2L4 2L-5 4','#ae99a2',1.3);
     oval(0,9,4.96,2.93,piel[0]);T('M-2 9V11M1 9V11','#8a4c38',.7)
    }
   })
  })
 }
 F.vbaryon=ficha(p=>{
  const naranja='#ee762b',carmesi='#ca2534';
  if(!p.ref)for(let k=4;k>=0;k--){cola(k,p);if(k)cola(-k,p)}
  torso(()=>{oval(0,1,18,19,naranja)});
  torso(()=>{T('M-12 15Q0 21 12 15M0 10V20','#372134',1.76)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(16,-2,6.65,4+4*z+8*p.c-9*p.u-4*p.q,18+3*s*p.paso-10*z-11*p.a+7*p.u,
    [naranja,'#aa4125','#ffbd5b'],()=>{
     oval(0,0,7,7,carmesi);
     T('M-4 -4L2 -6L5 -4','#ff8968',1.46)
    },()=>{
     T('M-5 -7H5M-5 -4H5','#301d2b',1.86)
    },()=>{
     if(s>0)knuckles(...piel);
     else{knuckles(...nieve);T('M-4 -2L3 1M-4 1L0 3','#968b8a',.89)}
    });
   P('M0 16L-2 12L11 -11L24 -14L18 -2L23 10L11 7Z',carmesi);
   T('M1 14L11 4L19 6M16 -6L21 -11','#ff7960',1.06)
  });
  torso(()=>{dot(0,14,2.8,'#93202e');dot(-.8,13.3,1.14,'#ff7461',null)});
  cab('vbaryon',0,-2,1,.055*p.l*p.h,()=>{
   craneo('#ffd3a0','#d9905f');
   pair(()=>{
    P('M.8 9.6L2 6L12.4 1L14.6 -5L15.6 3L11.4 10L5.6 11.6L3 14Z','#261625',K,.8);
    P('M3 9L11 4.4L8.6 9.4L5.4 10Z','#ff4226',null);T('M7 6V9.6M5.2 8L9 7',K,.85);
    T('M9.6 12L15 10M9 14L13 13','#4c2423',1.1)
   });
   T('M-3 13.8H3M0 10V11.8','#88392f',1.1);
   P('M-16 3L-18.6 -6L-16 -7L-21.4 -22L-11 -16L-10 -20.6L-6 -17L-3 -22L0 -17.6L3 -22L6 -17L10 -20.6L11 -16L21.4 -22L16 -7L18.6 -6L16 3L13 -4L9.6 .6L7 -5L3.4 1.4L0 -5L-3.4 1.4L-7 -5L-9.6 .6L-13 -4Z','#ffce46',K,1.35);
   brillo('M-18 -18L-9 -12.6L-5 -14.6L-2 -10L4 -14.6L8 -12L17.6 -17.6L12 -8L4 -10L2 -7L-7 -10L-13 -7Z','#fff098');
   pair(()=>{brillo('M12 -9.4L18.6 -18.6L14.6 -6L12.4 -3.4Z','#e39023');T('M3.4 -9L3.4 -4M8 -10L9.6 -5','#d38127',1)})
  });
  patada(p,false)
 });
 // 04 · Madara de los Seis Caminos
 function cetro(){
  line(0,-24,0,25,'#868395',5.51);bar(0,-24,0,25,2.4,'#211f2b');T('M-.7 -22L-.7 23','#656373',.63);
  const a='M-6 21C-16 30 -1 42 7 32Q12 25 6 20';
  T(a,'#929199',5.38);T(a,K,4.23);T(a,'#302f3c',2.45);T('M-7 24Q-10 30 -4 33','#777381',.82)
 }
 F.vmadara6=ficha(p=>{
  const porcelana='#e1e6d9',gris='#999fa0',cabello='#faf9e3';
  if(!p.ref)for(let i=0;i<10;i++){
   const a=(i-4.5)*.49+.026*sin(p.t*2),r=38+2*sin(2*p.t+i)+4*p.a;
   at(r*sin(a),-r*cos(a),1,0,()=>{
    dot(0,0,4.6,'#12111a','#737581',.82);
    brillo('M-3 0Q-3 -4 2 -3L0 -2Z','#424351')
   })
  }
  at(0,-4,1,.066*sin(p.t*3),()=>{
   P('M-17 12L-25 16L-22 -1L-30 6L-25 -9L-29 -6L-22 -19L-26 -21L-15 -21L-19 -27L-8 -25L-5 -30L0 -27L10 -31L7 -26L20 -27L17 -22L27 -17L24 -14L33 -1L26 -4L31 8L23 6L27 17L10 7Z',cabello);
   pair(()=>{brillo('M7 -13L13 -20L11 -14L20 -17L17 -9L26 0L17 -4L20 9L5 1Z','#bdc8be');T('M15 -15L21 -9L18 -9L24 0',W,1.1)})
  });
  torso(()=>{oval(0,2,20,19,porcelana);T('M-8 20L13 9',gris,1)});
  pair(s=>{
   const z=golpe(p,s),staff=s===p.l;
   brazo(17,-2,7.77,5-9*z+8*p.a-5*p.q,18+3*s*p.paso+9*z-7*p.c+4*p.u,
    [porcelana,gris,W],()=>{
     P('M-7 -5L2 -7L7 -3L6 7L-6 6Z',porcelana);
     T('M-5 -3L1 -5L4 -3',W,1.73)
    },()=>{
     P('M-6 -11L6 -13L10 -1L-9 0Z',porcelana);
     brillo('M-7 -10L0 -3L7 -2L-8 0Z',gris);oval(0,-1,9,2.8,K)
    },()=>{
     if(staff&&!p.libre)at(0,0,.92,-.27+.68*z+.23*p.u,cetro);
     if(!staff&&p.a>.21)palma('#393442',K,steel);
     else knuckles('#2c2936','#12101c','#646275')
    });
   P('M2 14L14 -13L22 -8L16 -5Z','#221f2e');
   for(let j=0;j<3;j++)at(5+j*4,17-j*2,1,0,()=>{
    dot(0,0,1.58,K,null);brillo('M1 0Q2 2 -1 3L0 0Z',K)
   })
  });
  cab('vmadara6',0,-4,1,.07*p.c,()=>{
   P('M-13 0L-10 -9H11L13 2L10 10L4 17H-4L-11 10Z','#ced5c6');
   sombra('M-12 0L10 0L3 6L2 10L-1 8L-5 6L-10 9Z');
   P('M-15 -4L-20 -13L-13 -10L-12 -17L-8 -14L-5 -22L-4 -15L3 -21L3 -16L13 -20L10 -13L20 -14L14 -5Z',cabello);
   T('M-9 -11L-6 -6M-3 -12L-2 -6M3 -13L1 -5M8 -12L5 -5',gris,.87);
   P('M-12 0Q-18 -9 -12 -15L-9 -7Q0 -4 9 -7L12 -15Q18 -8 12 0Q0 5 -12 0Z',porcelana);
   T('M-12 -9L-11 -5M-7 -4L-5 -2M9 -4L11 -7',W,1.24);
   pair(()=>{dot(9,-2,.64,gris,null);dot(7,-3,.58,gris,null)});
   P('M-10 3L-1 6L-6 8L-10 6Z',W);dot(-6,5.6,2.37,'#ba97d1',K,.55);dot(-6,5.6,1.21,'#c7ade0',K,.5);dot(-6,5.6,.6,K,null);
   T('M2 6L7 6L10 4M-3 12H3',K,1.06);T('M0 7L-1 9H1M-2 14H1','#77817e',.78)
  })
 });
 // 05 · Vasto Lorde. Las bandas de la máscara siguen la curva del cráneo.
 function zangetsu(){
  bar(0,-7,0,10,2.7,'#262632');
  for(let i=0;i<5;i++)oval(.7*sin(i),-8-i*2.7,1.08,1.92,null,'#3b3948',1.26);
  P('M-2 7H2L1.7 38L-2 46Z','#15121c','#535263',.9);
  T('M-1 8L-1 42','#a2acbf',.71);T('M-6 7H5V4H3M-5 7V10H-3',K,2.3)
 }
 F.vvasto=ficha(p=>{
  const bone='#ede8e4',dark='#292530',rojo='#be2235';
  // Mechones largos desde la nuca
  for(let j=-4;j<=4;j++){
   const k=Math.abs(j);
   at(j*3,-8,1,j*.232+.074*sin(p.t*3+j),()=>{
    P('M-4 7C-4 -6 -13 -14 -4 -28Q3 -36 -1 -48Q9 -37 5 -28C-1 -10 15 -7 5 5Z','#f5892a','#672332',1);
    brillo('M-4 4Q-9 -6 -4 -24L-1 -29L-2 -17Q1 -10 4 -9L2 4Z','#c34923');
    brillo('M0 -43Q4 -35 -3 -23Q-6 -15 -3 -10L0 -23Q6 -31 0 -43Z','#ffcb5b');
    T('M-5 -21L-3 -26M2 -32L3 -36','#ffe4a0',.79)
   },1-.112*k+.07*p.c)
  }
  torso(()=>{oval(0,1,18,21,bone)});
  pair(s=>{
   let z=golpe(p,s),black=s<0;
   brazo(17,-2,6.6,4-9*z+6*p.c-8*p.q,19+3*s*p.paso+14*z-9*p.a+4*p.u,black?[dark,K,'#4b485b']:[bone,'#ab9fa5',W],()=>{
    P('M-6 3L-9 -11L-6 -9L-4 -13L0 -9L4 -11L6 -6L2 4Z',rojo);
    T('M-5 -7L0 0L2 -6','#f5553c',1.4);
    if(black)T('M1 4L5 1L4 7','#51496b',1.2)
   },()=>{
    if(!black)P('M-5 -7L-3 -11L0 -6L4 -10L6 -3L4 0H-5Z',rojo);
    else T('M-5 -4L-1 -2L2 -6L3 -4L6 -8',K,1.99)
   },()=>{
    if(black&&!p.libre&&!p.ref){
     at(0,0,.92,-.31+.52*z+.3*p.q,zangetsu);knuckles(bone,'#a296a0',W)
    }else palma(bone,'#a296a0',W,true)
   });
   T('M1 18L11 14L15 10M5 19L13 17',K,1.95)
  });
  torso(()=>{dot(0,17,4.73,'#080710',K,1.08)});
  at(0,-5,1,.04*p.h,()=>{
   pair(()=>{
    P('M10 -6L18 -17L29 -12L21 -4L27 12L15 -4L21 -11L18 -12L13 -3Z',bone,K,1.26);
    T('M13 -7L18 -14L25 -11L18 -4L24 6','#9c9293',.76);
    T('M16 -13L18 -15L25 -12',W,1.15)
   });
   P('M-13 0Q-12 -17 0 -17Q13 -16 13 0L11 7L7 9L6 16L0 19L-7 16L-8 9L-12 6Z',bone,K,1.28);
   sombra('M0 -17L8 -13L12 3L6 9L7 14L0 18L-3 15L2 9Z');
   pair(()=>{
    P('M2 -16L7 -14L8 -6L6 2L12 -2L9 6L5 8L4 12L3 6L1 3L4 1Z',K,K,.53);
    T('M4 5L8 3','#ffbd25',1.16);
    T('M9 -9L10 -5',W,.99);
    P('M1 7L3 10H.4Z',K,K,.51)
   });
   T('M0 -14V-3',W,1.23);
   P('M-7 11Q0 14 7 11L5 16L0 17L-5 16Z',K);
   for(let j=-2;j<=2;j++)at(2.26*j,13-.29*Math.abs(j),1,-.12*j,()=>brillo('M-1 0L0 2L1 0ZM-1 3L0 2L1 3Z',W))
  })
 });
 // 06 · Deku vigilante
 function jiron(t){
  cab('vvasto',0,-4,1,.095*sin(t*3),()=>{
   P('M-2 4Q7 -18 23 -19L20 -17L29 -16L27 -14L35 -11L32 -10L39 -1L31 -5L30 -3L23 -9L18 -7L9 5Z','#ce9338');
   brillo('M1 -1L13 -14L20 -16L17 -13L25 -14L31 -9L23 -11L19 -9L14 -10Z','#f7ce6b');
   T('M10 -4L19 -10L27 -9M31 -7L34 -5','#915728',.9)
  })
 }
 F.vdekuoscuro=ficha(p=>{
  const pine='#255856',dark='#162d33',cobre='#914239',luz='#5c8c79';
  if(!p.ref)pair(s=>at(0,-3,s>0?1.12:.9,s>0?.05:.18,()=>jiron(p.t+s)));
  torso(()=>{oval(0,1,20,20,pine)});
  torso(()=>{T('M-11 13L0 18L11 13M0 13V20',dark,2.2);T('M-12 18Q0 22 12 18',cobre,2.54)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(17,-2,7.35,4+4*z-10*p.a-5*p.q,19+3*s*p.paso-9*z+12*p.a+6*p.u-4*p.c,
    [cobre,'#4f2331','#b35641'],()=>{
     P('M-6 -5L1 -8L7 -3L6 5L2 3L1 6L-6 3Z',pine);
     P('M-4 -7L0 -7L-2 5L-6 4Z','#70482b');P('M-6 -3L0 -2L-1 2L-6 1Z','#ce9753',K,.71)
    },()=>{
     T('M-4 -13L4 -14M-5 -10L5 -11','#502434',1.04);
     P('M-6 -8L-1 -7L0 -9H6V-2H-6Z','#d4caba');
     T('M-5 -6H1L2 -7H5','#363044',1.09)
    },()=>{
     const guante=['#e3dbca','#837567','#fff8d8'];
     if(z||p.a>.32||p.q>.55)knuckles(...guante);
     else palma(...guante)
    })
  });
  torso(()=>{P('M-18 5L-22 -1L-14 -8L15 -6L21 1L17 4L19 9L13 15L14 17L6 16L1 20L-8 17L-15 17L-14 14L-20 11Z','#ddac47')});
  torso(()=>{T('M-17 2Q-8 23 17 9M-14 7L-6 12','#84512b',1.39)});
  torso(()=>{T('M-17 8L-12 13L-8 14M10 15L15 11','#ffdf85',1.37)});
  cab('vdekuoscuro',0,-4,1,-.08*p.c,()=>{
   P('M-12 8L-18 1L-15 -1L-18 -5L-15 -6L-20 -17L-17 -16L-19 -25L-12 -32L-9 -30L-11 -24L-8 -24L-7 -16L-4 -17L-5 -11L1 -15L1 -12L7 -17L7 -22L11 -22L10 -26L16 -32L16 -28L20 -30L17 -19L19 -20L15 -8L18 -8L15 -2L18 0L13 7L6 15H-8Z',pine,K,1.41);
   brillo('M-18 -22L-12 -31L-10 -29L-12 -23L-9 -23L-11 -17L-12 -20L-16 -17ZM8 -19L14 -30L15 -26L18 -27L15 -19L16 -20L14 -15L10 -17Z',K);
   brillo('M-15 -15L-7 -8L-5 -3L-11 -6ZM-3 -7L0 -11L-1 -2L-2 2Z',luz);
   sombra('M1 -1L8 -13L10 -12L14 -15L12 -4L7 -2L3 6Z');
   pair(()=>{
    P('M1 6L11 -3L13 -6L12 2L9 8L4 10Z','#08161c',K,.72);
    oval(6,4.1,2.03,1.42,'#4af8b0',null,1,-.49);dot(6,4,.78,W,null)
   });
   P('M-12 5L-6 9L0 6L6 9L12 5L9 12L3 16H-4L-10 12Z','#929695');
   T('M-10 8L-5 11L0 9L6 11L10 8','#ded9cf',.96);
   for(let j=-3;j<=3;j++)line(2.46*j,11-.22*Math.abs(j),2.3*j,14-.68*Math.abs(j),dark,1.07)
  });
  patada(p,true)
 });
 // 07 · DIO y The World Over Heaven comparten ficha y orientación.
 function oro(x,y,r){
  dot(x,y,r,'#c28734',K,.71);dot(x-.16*r,y-.26*r,.73*r,'#ffe184',null);dot(x-.34*r,y-.45*r,.28*r,W,null)
 }
 function theWorld(p){
  const plata='#dbd6dd',morado='#69567c',sol='#f5d875';
  oval(0,0,21,19,morado);
  pair(s=>{
   let z=golpe(p,s);
   brazo(21,-3,9.3,9+4*p.c-2*z,24+24*z+9*p.a+6*p.u,
    [morado,'#362f52','#9785a9'],()=>{
     oval(0,0,8.7,9.46,'#b4954a');
     brillo('M-7 1Q-6 -11 4 -7L6 -3L1 -3L3 3L-2 6Z',sol);
     T('M-5 -3Q-3 -7 2 -6','#fff9d9',1.33)
    },()=>{
     P('M-6 0L-8 -10L-6 -13L2 -14L7 -9L6 -2Z',plata);
     brillo('M-6 -5L-6 -11L0 -13L4 -11L-2 -10L-2 -4Z');
     P('M0 -9L4 -8L4 -5L1 -4Z',morado,K,.61)
    },()=>{
     knuckles('#8d7b9f','#413757','#bdaac5');
     P('M-5 -4L0 -6L5 -4L4 2L-4 2Z',W,K,.67);oro(0,-2,2);
     for(let i=-1;i<=1;i++)oro(i*3.1,2.1,1.04)
    });
   at(14,-4,1,-.38,()=>{
    for(let i=0;i<5;i++)at(0,i*4-7,1,.03*i,()=>{
     P('M-6 -2Q1 -6 6 -2V3L-5 4Z','#d4b562',K,.8);
     T('M-4 -1L0 -2L3 -1','#fff6b8',1.59)
    })
   })
  });
  P('M-11 -7H11L9 8L4 14H-5L-10 8Z',plata);
  pair(()=>{
   oro(11,2,2.5);
   P('M1 4L9 0L8 5L4 7Z',K);T('M4 4L7 3','#fffbd3',1.55)
  });
  T('M0 5L-1 8H1M-4 10H4',K,.94);oro(0,13,1.92);
  P('M-13 -21Q0 -18 13 -21L11 -5L0 3L-11 -5Z',plata,K,1.31);
  brillo('M-11 -19L-5 -18L-5 -8L0 1L-9 -6Z');sombra('M10 -18L10 -5L0 1L7 -7Z');
  T('M-7 -16Q0 -14 7 -16M0 -14V-5','#afa4a8',.8)
 }
 F.vdiocielo=ficha(p=>{
  const purpura='#a391bb',tiza='#ebe3ed',miel='#e5a436',marron='#7e431d';
  if(p.forma==='stand'){theWorld(p);return}
  if(!p.ref)at(0,-37+1.25*sin(2*p.t),.95+.08*p.u,0,()=>theWorld(p));
  pair(s=>{
   at(0,-4,1,.056*sin(p.t*3+s),()=>{
    P('M6 -12L16 -11L15 -7L27 -2L22 -2L34 7L24 5L32 10L18 9L25 14L6 10Z',miel);
    brillo('M10 -9L21 -3L16 -4L27 6L20 3L17 4L22 7L8 8Z',marron);
    T('M15 -7Q19 -1 28 3M17 7L25 9','#ffee94',1.3)
   })
  });
  torso(()=>{oval(0,4,19,17,tiza)});
  pair(s=>{
   let z=golpe(p,s);
   brazo(17,1,7.3,3+9*p.c-7*z-5*p.q,16+3*p.paso*s+11*z+5*p.a-6*p.c+4*p.u,
    [tiza,purpura,W],()=>{
     oval(0,1,7.1,8.39,tiza);brillo('M-5 0Q-4 -9 4 -5L-1 -3Z');
     P('M-7 2Q2 5 7 2L6 7Q0 10 -6 7Z',miel,K,.83);oro(3,5,1.58)
    },()=>{
     for(let i=0;i<3;i++)at(0,-3-i*2.7,1,0,()=>{
      P('M-6 -2Q0 0 6 -2V1Q0 4 -6 1Z',miel,K,.72);T('M-5 0L0 1','#fff1ac',.92)
     })
    },()=>puno([tiza,purpura,W],z<.4))
  });
  torso(()=>{P('M-20 1Q0 10 20 1L18 11Q0 26 -18 11Z',miel,K,1.15)});
  for(let i=-4;i<=4;i++)line(4*i,9,4*i,17-.44*i*i,marron,1);
  torso(()=>{T('M-16 11Q0 24 16 11','#fff1ab',1.29)});
  torso(()=>{P('M-3 15H1Q8 19 1 22H-3Z',gold,K,.86)});
  torso(()=>{T('M0 17V20L2 19Z',marron,1.26)});
  cab('vdiocielo',0,-2,1,-.105*p.a,()=>{
   craneo(tiza,purpura);
   P('M-13.6 4L-4 3L-1.4 8L-3 12L-8 10L-11 13Q-15 9.6 -13.6 4Z',purpura,null);
   pair(()=>{
    P('M1.5 8.7L11.3 4.6Q11.9 9.4 8.8 10.7L4.4 10.9Z',W,K,.85);dot(6.2,8,1.9,gold,K,.55);dot(6.2,8.2,.8,K,null);T('M.9 7.5L12 3',marron,2.1);
    T('M12 9L9 12L11 14.4',miel,1.2)
   });
   P('M-6 12.4Q1 13.8 7 11.4Q3 17.4 -6 12.4Z','#961b41',K,.9);T('M-4 13.3L4.4 12.9',W,1.1);
   P('M-16.2 8L-19 -2L-22.6 -8L-16.8 -9L-18 -17.4L-10.4 -15.6L-8.4 -22.6L-1.4 -18L6 -23.6L8.8 -16.6L18.4 -16.6L16.4 -9.6L22.6 -7.6L18.6 -1L16.2 8L13.6 1.4L11.4 -4L8 2L4.8 -4L1 3.4L-3 -4L-7 2L-11 -4L-13.6 1.4Z',miel,K,1.4);
   brillo('M-16 -6L-9 -11.6L-13 -3L-7 -8.6L-3.6 -4.8L-1 -12L1 -2L4.4 -9.6L9 -5L8 -12L16 -8L13 -3L18 -5L10 -14L5.6 -18L-1 -14L-8 -18L-9.4 -13Z',marron);
   T('M-15.6 -14.6L-10 -12.6M-7.4 -19L-5.4 -14M5 -19.6L3 -14.6M16 -14.4L11 -12.6M-7 -1L-7 -5M1 .4L.4 -6M8.4 -1L8.6 -5','#ffee9d',1.4)
  })
 });
 // 08 · Héroe del Infierno. Espada guía de punta redonda y dientes en ambos lados.
 function sierra(t,k){
  P('M-4 -2H4V23C4 30 -4 30 -4 23Z','#757883',K,1.45);
  brillo('M-3 0H-1V26L-3 24Z','#d2d3d0');
  T('M1 0V22','#353543',1.48);
  for(let s of [-1,1])for(let i=0;i<7;i++){
   const fase=(t*(2+5*k))%1;
   at(3.54*s,1.17+3.46*i+s*(fase-.5)*3.46,s,0,()=>{
    P('M0 -1L2.6 .1L0 2Z','#d1d0ca',K,.65)
   },1)
  }
  perno(0,24,1.22);perno(0,3,1.07);
  P('M-6 4L-6 -4L-1 -7L6 -4L6 3L3 6H-3Z','#242432',K,1.04);
  T('M-4 1V-2L0 -4L4 -2','#6e6c79',1.1);perno(1,1,1.52)
 }
 function motor(p,s,out){
  const z=golpe(p,s),ang=out?-.87+.33*z-.32*p.u:-.24+.12*z+.13*p.c;
  const dx=out?13+5*p.u:1-3*p.q,dy=(out?10:17)+z*(out?12:9)+s*2*p.paso+4*p.a-4*p.c;
  brazo(out?20:15,out?-9:0,out?7.4:6.62,dx,dy,['#292735','#100f1a','#535160'],()=>{
   P('M-6 6L-7 -3L-3 -6L-3 -13L3 -7L8 -9L7 -3L10 -2L5 5Z','#272632');
   T('M-4 -3L-1 -5L1 -4L4 -5M5 0L3 3','#666578',1.11);
   T('M-1 -10L0 -7','#a5a1a0',.83)
  },()=>{
   for(let j=0;j<3;j++)at(0,-3-3*j,1,0,()=>{
    P('M-5 -3L0 -1L6 -3L5 1L1 3L-5 1Z','#353241',K,.73);
    T('M-4 -1L-1 0','#797487',.74)
   })
  },()=>at(0,0,out?1:.95,ang,()=>{
   knuckles('#332f3b',K,'#706c77');
   if(!p.libre)sierra(p.t,Math.max(p.h,p.u))
  }))
 }
 F.vheroe=ficha(p=>{
  const carbon='#22222e',sangre=p.ref?'#b4a9a0':'#a32a39',rojo=p.ref?'#f0e2d4':'#f06855';
  at(0,-9,1,.11*sin(4*p.t),()=>{
   const cordon='M-11 5C-21 -10 -4 -19 6 -15C21 -9 22 -28 38 -21Q44 -17 50 -24';
   T(cordon,K,8);T(cordon,sangre,5.48);
   T('M-12 -5Q-10 -14 -1 -15M8 -14Q15 -12 23 -20M30 -23Q36 -24 40 -21',rojo,1.35);
   T('M-6 -16L-4 -12M0 -17L1 -13M12 -16L13 -13M25 -24L27 -19M36 -24L35 -20','#511e2b',.87)
  });
  pair(s=>motor(p,s,true));
  oval(0,2,18,18,carbon);
  pair(s=>{motor(p,s,false);T('M5 16L13 12M6 19L13 15','#686477',1.29)});
  oval(0,7,17,11,sangre,K,1.61);
  T('M-15 9Q-11 17 2 15M7 15L13 12',rojo,1.7);
  cab('vheroe',0,-4,1,.09*p.c,()=>{
   P('M-15 1L-21 -12L-14 -9L-15 -24L-7 -16L-2 -23L3 -16L10 -25L12 -13L19 -15L15 -5L20 -3L12 8L9 14L3 17H-6L-13 10Z',carbon,K,1.52);
   pair(()=>{
    brillo('M5 -10L10 -19L9 -10L16 -13L9 -2L14 -3L7 5L9 -4Z','#494855');
    P('M4 4L15 -2L10 9L6 12Z',K);
    P('M4 4L12 1L8 5Z','#df502e',null);
    T('M7 -6L13 -13M11 1L16 -4','#908b94',.87);
    P('M5 7L13 5L8 15H4Z',K);
    for(let j=0;j<3;j++)at(5.55+2.35*j,8-j,1,.23,()=>P('M-1 -1L1 -1L0 4ZM-1 6L1 6L0 3Z','#eee5cb',K,.52))
   });
   P('M-8 -9L0 -17L7 -9L5 4L0 8L-5 3Z','#393a47');
   T('M-6 -7L0 -13L4 -9M-4 -3L1 -7','#797784',1.22);
   if(!p.libre)at(0,6,1.08,0,()=>sierra(p.t,Math.max(p.h,p.u)),1.12+.32*p.u)
  })
 });
})();