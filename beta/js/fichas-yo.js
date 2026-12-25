/* El usuario del juego, dibujado a partir de su foto (25-12-2026, beta). Mismas piezas que las fichas de las tandas: centro (0,0), frente +Y.
   o.arma: 0 guitarra RiffMaster, 1 anillo de Linterna Verde, 2 garras de mini Godzilla, 3 puños de Broly (o.agarra: ángulo del que tiene agarrado, o.alza: altura, o.ss: 0..1 Súper Saiyan, o.ruge, o.tensa, o.furia) · o.smint: 0..1, abre la boca · o.aire: 0..1, coge aire · o.alien: 0..1, suelta el aliento atómico · o.brillo: 0..1 */
;(() => {
 'use strict';
 const F=typeof Fichas==='undefined'?(globalThis.Fichas={}):Fichas;
 const K='#110e1b',W='#fcfcff',steel='#94a4bd',ice='#dceaff',gold='#ffd263',red='#f23936',
       sin=Math.sin,cos=Math.cos,pi=Math.PI,cache=new Map(),tau=pi*2;
 let g;
 const max=Math.max,clamp=x=>Math.min(1,Math.max(0,+x||0));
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
   const paso=o.paso??(o.mueve&&!o.retrato?sin(8*t):0),l=o.lado===-1?-1:o.lado===1?1:ladoBase;
   const p={t,l,paso,o,marcha:o.mueve&&!o.retrato,h:clamp(o.golpe)*(o.largo||1),a:clamp(o.ab),c:clamp(o.c),u:clamp(o.ulti),q:clamp(o.carga),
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

 const piel=['#f3c3a0','#c98764','#ffe4cc'],tela='#23232c',tela2='#15151c',tela3='#3b3b49',PELO='#38241c',PELO2='#5d3d2c',FR=['#35c84a','#f0433a','#ffd23a','#3a8dff','#ff8a2a'];

 // La RiffMaster de la foto: negra brillante, dos cuernos, púa, palanca, cruceta y los cinco colores en el mástil. El mástil va hacia -Y
 function riff(brillo=0){
  // mástil y pala
  P('M-3.1 -10L-2.7 -43H2.7L3.1 -10Z','#2b2b33');
  for(let i=0;i<8;i++)line(-2.6,-14-i*3.7,2.6,-14-i*3.7,'#4a4a57',.5);
  FR.forEach((c,i)=>{line(-2.8,-41.2+i*3.1,2.8,-41.2+i*3.1,c,2.1+brillo*.9);line(1.2,-24.5+i*2.2,2.8,-24.5+i*2.2,c,1.5)});
  P('M-3 -43Q-6 -46 -4.6 -51L-1.6 -58Q3 -60 4.4 -56Q2.4 -54 4 -50L3 -43Z','#1b1b22');
  for(let i=0;i<4;i++)dot(-4.3+i*.75,-46.2-i*2.8,1.05,'#dfe4ee',K,.4);
  // cuerpo con dos cuernos y la curva de abajo
  P('M-3.4 -11Q-7 -11 -8.6 -16.4Q-12.6 -14.8 -12.6 -9Q-12.8 -3.4 -10 .6Q-14.4 5 -14.6 12Q-14.6 20.6 -5 21.6L-2.4 19.4L1 21.8Q12.6 22.6 14.8 13.4Q16 6.4 10.4 1Q12.8 -3 13 -9.4Q12.6 -14.4 8 -17.4Q8 -11 3.4 -11Z','#17171d',K,1.5);
  T('M-11.6 -8Q-11.6 -3 -8.6 .8Q-13 5.4 -13 12','#8b8ba0',1.6);T('M10.8 -11.6Q11.6 -7 9 -1.6M13.2 11Q12.8 18 5 20','#6f6f84',1.2);
  P('M-4.4 -8.4L5.6 -8Q8 -1 6.6 3.6Q12 8 10.4 14Q8 19 1 18.4Q-7.8 18.6 -9.4 12Q-9 6 -5.4 2.6Q-6.4 -4 -4.4 -8.4Z','#3a3a46',K,.7);
  P('M-3.4 -4.6H3.6V-1.8H-3.4Z','#0b0b10',K,.6);line(-2.6,-3.6,2.9,-3.6,'#8c8ca0',.7);       // la barra de rasgueo
  dot(5.4,9.4,3,'#0e0e14',K,.6);line(3.6,9.4,7.2,9.4,'#4c4c5a',1.2);line(5.4,7.6,5.4,11.2,'#4c4c5a',1.2);    // cruceta
  dot(-5,11.4,1.1,'#ffd23a',K,.4);line(-6.6,14.4,-1.4,15.4,'#0b0b10',1.6);
  line(-6.4,5.4,2,.8,'#d9dee9',1.25);line(2,.8,5,-.6,'#55555f',2)                                               // la palanca
 }
 function smint(x,y,k,a){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);P('M0 -4.4Q1.6 -4.4 4.4 2Q4.2 3.8 2.8 3.8H-2.8Q-4.2 3.8 -4.4 2Q-1.6 -4.4 0 -4.4Z','#e0405a',K,.9);g.translate(-.3,-.8);P('M0 -3.8Q1.4 -3.8 3.6 1.6Q3.4 2.8 2.4 2.8H-2.4Q-3.4 2.8 -3.6 1.6Q-1.4 -3.8 0 -3.8Z','#fdfdff',null);T('M0 -1.6Q1 -.4 1.5 1H-1.5Q-1 -.4 0 -1.6Z','#c9cede',.5);g.restore()}
 F.smint=(c,x,y,k,a)=>{const p=g;g=c;try{smint(x,y,k,a)}finally{g=p}};
 F.riffmaster=(c,k,b)=>{const p=g;g=c;g.save();g.lineCap=g.lineJoin='round';g.scale(k,k);try{riff(b||0)}finally{g.restore();g=p}};

 // garra de mini Godzilla: guantelete de escamas con sus placas y tres uñas
 function garra(s,b,t){
  P('M-7.6 -11Q-9.4 -3 -7.6 3Q-5 8.4 0 8.4Q5 8.4 7.6 3Q9.4 -3 7.6 -11Q0 -14 -7.6 -11Z','#3d4550');
  P('M3 -11.8Q8 -4 4.4 7Q9.6 3.4 7.6 -11Z','#272d36',null);
  T('M-5.4 -7Q-3.6 -5.4 -1.8 -7M1.4 -7.4Q3 -5.8 4.8 -7.4M-4 -2.4Q-2.2 -.8 -.4 -2.4M2 -2.8Q3.8 -1.2 5.4 -2.8M-5.6 1.6Q-4 3 -2.4 1.6','#667383',.95);
  // placas dorsales sobre la muñeca
  for(const [y,k]of [[-10.4,.72],[-5.4,1],[-.6,.66]]){g.save();g.translate(-s*.4,y);g.scale(k,k);P('M-3.6 3.4L-4.2 -1.4L-1.8 -.6L0 -6.4L2 -.8L4.3 -1.6L3.6 3.4Z',b>.03?'#b9f2ff':'#c3ccd6',K,.95);if(b>.03){g.globalAlpha*=b;P('M-2.6 2.6L-2.8 -.2L-1 .2L0 -4.4L1.2 0L2.9 -.4L2.6 2.6Z','#39c8ff',null)}else T('M0 -3.6V2','#8d99a6',.8);g.restore()}
  for(const i of [-1,0,1])P(`M${i*4.6-2.1} 5.6Q${i*5.2-2} 12 ${i*4.4+s*1.2} 17.4Q${i*5+3} 11.4 ${i*4.6+2.2} 5.4Z`,'#fbf6e6',K,1);
  for(const i of [-1,0,1])T(`M${i*4.6-.6} 7.4L${i*4.6} 12`,'#fff',.7)
 }
 function cabezaYo(p,m,aire,al,ss=0,ru=0){
  const pelo=ss>.5?'#5fd62a':PELO,pelo2=ss>.5?'#c9ff7a':PELO2;
  if(ss>.02){   // Súper Saiyan legendario: el pelo se le pone de punta, verde
   const e=1+.05*sin(p.t*31),k=.55+.45*ss;g.save();g.translate(0,-9);g.scale(k*e,k*(2-e));g.translate(0,9);
   P('M-15.4 4Q-22 2 -25.6 -3.4Q-20.6 -3.4 -19.4 -5.4Q-25 -9.6 -26.4 -17Q-20.6 -13.4 -17.4 -13.8Q-20.6 -21 -18.6 -28.4Q-14.6 -22 -10.4 -21.4Q-11 -29.6 -5.6 -36.4Q-3.6 -28.4 -.6 -25.4Q3.6 -31.4 10.4 -34.4Q8.6 -27 10.2 -22.6Q15.4 -25 21.4 -24.4Q17.2 -18.6 17.4 -13.6Q22 -13.4 26.8 -10.4Q21 -7.6 19.6 -4.4Q22.4 -3.2 24.6 .4Q19.4 1.6 15.4 4Z','#5fd62a',K,1.6);
   P('M-14.4 1Q-17.6 -8 -14.4 -17Q-12.4 -19 -10.4 -18Q-9.4 -24 -5.4 -29Q-3.4 -22 0 -20.4Q3.4 -25 8.2 -28Q7.4 -21 9.4 -17.6Q13 -19 16.4 -18.8Q14 -14 14.8 -10Q17 -5 14.4 1Z','#a4f24e',null);
   T('M-20 -11.4L-14 -8M-15 -21.4L-11.4 -14M-5.6 -29L-4.6 -19M7 -28L4.6 -18.6M17 -21L11.4 -14.4M21 -10L15.4 -8','#e8ffb0',1.5);g.restore()
  }
  // pelo de detrás: corto y revuelto
  P('M-14.6 3.4Q-17.4 1 -17.4 -4Q-18 -9 -16.4 -12.4L-18.6 -15.4Q-15 -15.6 -13.4 -17.2L-13.4 -21.6Q-9.6 -19.2 -7.4 -20.6L-5.8 -25Q-3.2 -21.6 -.8 -21.8L3.2 -26Q4.4 -22.2 6.8 -21L11.6 -23Q11.4 -19 13 -17.2L17.8 -17Q15.8 -13.8 16.8 -11Q18 -8 17.4 -4Q17.4 1 14.6 3.4Z',pelo,K,1.5);
  pair(()=>{oval(15.4,4.6,3.1,4.4,piel[0]);T('M15.6 3Q17 4.6 15.4 6.4',piel[1],.8)});
  P('M-14.6 2Q-15.4 -11 0 -11.6Q15.4 -11 14.6 2Q14.4 10.6 8 15Q3 18.2 0 18.2Q-3 18.2 -8 15Q-14.4 10.6 -14.6 2Z',piel[0]);
  brillo('M9.4 14Q14.4 10 14.4 1Q14.4 -4 13 -7Q12.4 6 5.4 16.6Z','#e0a883');
  T('M-1.2 7.4Q-1.8 9.4 .4 9.6','#b87a5a',1.1);                                              // nariz
  if(ru>.1){const q=Math.ceil(ru*5)/5,X=(x,y)=>(x*q).toFixed(1)+' '+(12.6+y*q).toFixed(1);   // boca abierta del todo (en cinco pasos: los trazos se guardan)
   P(`M${X(-7,-3.4)}Q${X(0,-4.6)} ${X(7,-3.4)}Q${X(7.4,4.6)} ${X(0,5.4)}Q${X(-7.4,4.6)} ${X(-7,-3.4)}Z`,'#4a0c14',K,1.15);P(`M${X(-4,3.2)}Q${X(0,.6)} ${X(4,3.2)}Q${X(2.4,4.7)} ${X(0,4.7)}Q${X(-2.4,4.7)} ${X(-4,3.2)}Z`,'#e0596a',null);P(`M${X(-6.2,-3)}Q${X(0,-4)} ${X(6.2,-3)}L${X(5.8,-.8)}Q${X(0,-1.8)} ${X(-5.8,-.8)}Z`,'#fff',null)}
  else if(al>.1){oval(0,12.6,6*al,5.2*al,'#0b2f8f',K,1.1);oval(0,13.1,4.7*al,4*al,'#39c8ff',null);oval(0,13.8,3*al,2.6*al,'#fff',null)}
  else if(aire>.1){oval(0,13,3,3,'#0b2f8f',K,1);oval(0,13.3,2*aire,2*aire,'#bdf4ff',null);pair(()=>T('M7.6 10.6Q9.4 11.6 9.2 13.4','#6fd6ff',1.2))}
  else if(m>.2){oval(0,13,4*m,3.6*m,'#7a2a34',K,.9);oval(0,14.6*m,2.4*m,1.3*m,'#ff8f9a',null)}
  else T('M-4 13.2Q0 15.4 4.6 12.8','#a34c4a',1.35);
  // cejas pobladas y ojos detrás de las gafas
  pair(()=>{oval(6.7,3.4,5,4.1,'#f3f8ff',null);if(ss>.5){oval(6.7,3.4,4.6,3.6,'#f4ffe4',null);return}dot(6.1,3.7,2.5,'#7a4e30',null);dot(6.1,3.7,1.25,'#17100e',null);dot(5.4,2.7,.75,W,null)});
  const fu=Math.max(aire,al,ss,ru);pair(()=>T(fu>.3?'M1.8 -1.9Q6.4 -4.4 12 -5.4':'M2.6 -4.2Q7 -6.4 11.8 -4',ss>.5?'#3f9a14':'#38241c',2));
  // flequillo: mechones cortos hacia todos lados
  const fle='L14.2 -2.4Q14 -5.4 12.4 -7.4Q12.2 -5.4 10.4 -4.2Q10.6 -7.4 7.8 -9.4Q7 -6.6 3.8 -5.6Q5 -8.2 2.8 -10.2Q.6 -7 -3.4 -6.6Q-2 -8.4 -3 -10.4Q-5.4 -6 -9.4 -4.6Q-8.6 -6.8 -9.6 -8.6Q-12.4 -6 -12.8 -2.8Q-14 -2.4 -14.8 .8';
  P('M-14.8 .8Q-17.6 -8 -13 -14Q-6 -20.2 4 -18.4Q13.6 -16.6 15.8 -6Q16 -2 15 .8'+fle+'Z',pelo,null);T('M15 .8'+fle,K,1.15);
  T('M-12.8 -11Q-9.6 -16.6 -4.6 -17.4M-2.4 -12.8Q-1.4 -18 3.6 -19.4M4.4 -12.4Q7.4 -16.8 12.4 -16.6M10.6 -10.4Q12.8 -11.6 14.4 -9.4M-14.6 -5.4Q-15 -8.6 -13.4 -10.8',pelo2,1.7);
  T('M-7.8 -13Q-7.2 -17 -4 -19.6M1.4 -13.6Q3 -17.4 6.4 -18.8M8.4 -12.4Q10.6 -14.2 13 -13.6',K,1);
  // gafas negras cuadradas
  pair(()=>{P('M1.9 -1.4Q2 -2.4 3 -2.5L12 -2.8Q13.4 -2.7 13.2 -1.2L12.5 6.2Q12.2 8 10.4 8H5Q3 8 2.5 6Z',fu>.1?(ss||ru?'#c8ffb0':'#7fe4ff')+Math.round(90+90*fu).toString(16):'#cfe6ff2e','#17171d',1.95);T('M4.4 .4L6.4 -.9','#ffffffcc',1);line(13.1,-1,15.8,.6,'#17171d',1.9)});
  T('M-2 .2Q0 -1.3 2 .2','#17171d',1.9)
 }
 F.yo=ficha(p=>{
  const o=p.o||{},w=o.arma|0,b=clamp(o.brillo),m=clamp(o.smint),ai=clamp(o.aire),al=clamp(o.alien),v=o.saca===undefined?1:clamp(o.saca),S=v<1?.35+.65*v+.35*sin(pi*v):1;
  // capucha caída y cuerpo
  P('M-13 -6Q-18 -16 -8 -19Q0 -21.6 8 -19Q18 -16 13 -6Z',tela2);
  P('M-19 -3Q-21 7 -14 16Q-7 22 0 22Q7 22 14 16Q21 7 19 -3Q10 -11 0 -11Q-10 -11 -19 -3Z',tela);
  T('M-16.6 0Q-17.6 7 -12.6 13.4',tela3,1.6);
  P('M-9 12Q0 17.6 9 12L7.6 19.6Q0 22.4 -7.6 19.6Z','#101016',null);
  pair(s=>{line(3.6,13.4,4+.3*p.paso*s,21.6,'#d9dde8',1.15);dot(4+.3*p.paso*s,22,.85,'#aeb6c6',K,.35)});
  const manga=(s,x,y,dentro)=>{bar(14.6,1,x,y,9.4,tela);line(13.4,1.4,x-1.6,y-1.4,tela3,1.4);at(x,y,1,dentro||0,()=>{oval(0,-3.4,5.6,2.6,tela2,K,.9)})};
  if(w===0){
   // como en la foto de referencia: codo hacia fuera y antebrazo por encima de la cola hasta las cuerdas; la otra mano, casi al final del mástil, lo coge por detrás y los dedos asoman por delante
   const r=p.h,ab=p.a,ga=1.36-.2*ab+.04*r+.02*sin(p.t*3),gx=-8-1.5*ab,gy=23+1.2*ab-.8*r,c=cos(ga),q=sin(ga),enG=(x,y)=>[gx+(x*c-y*q)*.98,gy+(x*q+y*c)*.98];
   const tr=-35.4+2*Math.round(1.6*sin(p.t*2.1))+3*ab,[bx,by]=enG(-3,tr),[ax,ay]=enG(1.6+6.4*sin(r*pi)+3.4*ab*sin(p.t*34),-1.4),ex=-27.5+1.2*sin(r*pi),ey=14+1.6*ab;
   manga(1,bx-1.4,by-2.6);at(bx,by,.98,ga+pi/2,()=>knuckles(...piel));
   g.save();g.translate(gx,gy);g.rotate(ga);g.scale(.98*S,.98*S);riff(max(b,ab));
   if(S===1){P(`M1.4 ${tr-4.2}Q4.6 ${tr-5} 4.9 ${tr-2.4}Q5.3 ${tr} 4.9 ${tr+2.4}Q4.6 ${tr+5} 1.4 ${tr+4.2}Q.4 ${tr+2} .7 ${tr}Q.4 ${tr-2} 1.4 ${tr-4.2}Z`,piel[0],K,1);line(1.6,tr-1.4,4.7,tr-1.5,'#8a5138',.75);line(1.6,tr+1.4,4.7,tr+1.5,'#8a5138',.75)}g.restore();
   bar(-14.2,0,ex,ey,9.2,tela);bar(ex,ey,ax-5,ay-1.6,8.4,tela);oval(ex+.3,ey-.2,3.9,3.9,tela,null);line(-14.6,1.6,ex-1,ey-2,tela3,1.4);line(ex+1,ey-2,ax-6.5,ay-3.6,tela3,1.2);
   at(ax-4.6,ay-1.4,1,-1.2,()=>oval(0,0,5,2.4,tela2,K,.9));at(ax,ay,.96,-1.05,()=>knuckles(...piel))
  }else if(w===1){
   pair(s=>{
    const con=s===1,z=golpe(p,s),x=21-7*z-(con?6*p.a:0),y=15+14*z+3*s*p.paso+(con?12*p.a:0);
    manga(s,x,y);
    at(x,y,1,0,()=>{knuckles(...piel);if(con){
     line(-4.7,1.2,4.7,1.2,'#0c6b34',3.3);line(-4.5,1,4.5,1,'#39e06c',2.1);dot(0,1.4,3,'#0f8f45',K,.9);dot(0,1.4,1.9,'#d6ffe2',null);line(-1.8,-.2,1.8,-.2,'#d6ffe2',.8);line(-1.8,3,1.8,3,'#d6ffe2',.8)}})
   })
  }else if(w===3){
   // puños de Broly: mangas remangadas, antebrazo al aire y muñequeras oscuras con su luz verde
   const ag=o.agarra||0,co=o.coge?1:0,al2=clamp(o.alza),te=clamp(o.tensa),ar=clamp(o.arma2),la=o.lanza?1:0,fk=clamp(o.furia||o.ss);
   pair(s=>{
    const z=golpe(p,s),tm=te*.8*sin(p.t*60+s);let x=21.5-9.5*z-3*la,y=11+16*z+3*s*p.paso+10*la+tm,k=1.16+.16*z;
    if(co){const d=27-7*al2,q=ag;x=s*(-sin(q)*d)+3.6;y=cos(q)*d;k=1.2+.2*al2}   // las dos manos juntas, hacia donde lo lleva
    else if(te){x+=(25-x)*te;y+=(9-y)*te}
    else if(ar&&s===1){x+=(24-x)*ar;y+=(-9-y)*ar;k+=.3*ar}
    const hx=14.6,hy=1,mx=hx+(x-hx)*.5+2.6*(1-Math.min(1,z)),my=hy+(y-hy)*.5,an=Math.atan2(x-mx,y-my);
    bar(mx,my,x,y-1.4,7.4,piel[0]);line(mx+1.6,my,x+1.6,y-2,piel[1],1.6);bar(hx,hy,mx,my,9.8,tela);line(hx-1.2,hy+.4,mx-1.6,my-1,tela3,1.4);oval(mx,my,5.7,3,tela2,K,.9,-an);
    at(x,y,k,co?-ag*s*.9:-.12*z,()=>{P('M-4.9 -8.4Q0 -10 4.9 -8.4L5.2 -3.4Q0 -4.8 -5.2 -3.4Z','#2a303c',K,1);line(-3,-6.6,3,-6.6,fk>.2?'#c8ff8a':'#4fae3e',1.5);knuckles(...piel)})
   })
  }else{
   pair(s=>{
    const z=golpe(p,s),A=Math.max(p.a*(1-Math.max(ai,al)),0),f=Math.max(ai,al),x=23-9*z-13*A+3.4*al-1.5*ai,y=16+15*z+3*s*p.paso+8*A-7*f+.7*al*sin(p.t*50+s);
    manga(s,x,y-6);at(x,y,.92*S,.1*(1-A)-.35*z-.5*f,()=>garra(s,max(b,p.a),p.t))
   })
  }
  cab('yo',0,-3-2.4*ai+1.6*al,1,.05*p.paso+(w===0?.05*sin(p.t*4.2):0),()=>cabezaYo(p,m,ai,al,clamp(o.ss),clamp(o.ruge)))
 });
})();
