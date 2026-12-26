'use strict';
// Horda: los mobs, vistos desde arriba y orientados al objetivo (frente local +Y, unidades de radio 16).
// Cada tipo se dibuja en función de la fase del paso (ph, 0..2π): enemySprite guarda los fotogramas ya pintados,
// así que un mob animado sigue costando un solo drawImage. Los estados de combate van después (13-mapas.js).
const Horda=(()=>{
 const K='#150d20',W='#fff3dc',R='#ff4650',Y='#ffd04d',C='#6ff2ff',{sin,cos,PI,abs,max,min}=Math,T=PI*2;
 const names=Object.keys(ETYPES),FR=10;
 // luz, sombra y detalle de cada mob
 const palettes={
  zombi:['#f2453c','#7a1430'],'zombi:1':['#3f8fe8','#1a2f74'],'zombi:2':['#f2b22e','#8a4312'],corredor:['#ff8a24','#a02a1e'],'corredor:1':['#ff5a78','#7d1a4c'],tanque:['#dd7434','#5e2136'],escupidor:['#2fd9c4','#0f5870'],murcielago:['#a45cf5','#33186a'],
  babosa:['#7cf266','#0f7a54'],babosita:['#e2f94a','#5f9f22'],kamikaze:['#6a6592','#15101f'],golem:['#a9b6d2','#3f4168'],fantasma:['#dff0ff','#5964c4'],
  chaman:['#f0503f','#6b1638'],arquero:['#a8d143','#2c6638'],'arquero:1':['#e0a63c','#6e3a18'],arana:['#6a4a86','#170b24'],'arana:1':['#a83a3a','#2a0a16'],blindado:['#a4c6f2','#2a4274'],saltador:['#3fa2ff','#173a94'],
  nigromante:['#a35cff','#2a1460'],mortero:['#d99548','#5c2f22'],tambor:['#ff72a8','#8a1f5c'],jefe:['#b673ff','#3a1a6c']
 };
 const TONOS={zombi:3,corredor:2,arquero:2,arana:2};   // cuántos tonos hay de cada uno, para que una horda no sea el mismo dibujo repetido
 // cuánto más grande se dibuja que su cuerpo de choque: los pequeños se perdían entre los efectos
 const talla=(t,r)=>t==='jefe'?1:r<=11?1.42:r<=14?1.3:r<=18?1.2:1.08;;
 const mas={},swing={corredor:2,murcielago:2,arana:1,kamikaze:2,tanque:1,golem:1};   // vueltas del ciclo por cada vuelta de e.wob
 const paths=new Map(),P2=d=>{let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}return p};

 // Vocabulario de dibujo, compartido con los jefes (colosos.js). fl aclara los colores al recibir un golpe.
 function kit(g,A,B,fl=0,fino=0){
  // fino (enemigos y jefes): el trazo no es negro, sino el tono oscuro de cada bicho, y más delgado: así pertenecen al suelo en el que están
  const tz=fino?.55*fino:1,ink=fino?mixc(B,'#0c0814',.5):K,tk=c=>c===K?ink:c;
  const O=(d,f,b=K,w=1.35)=>{const p=typeof d==='string'?P2(d):d;if(f){g.fillStyle=f;g.fill(p)}if(b){g.strokeStyle=tk(b);g.lineWidth=f&&b===K?w*tz:w;g.stroke(p)}};
  const L=(d,b,w=1,a=1)=>{g.save();g.globalAlpha*=a;O(d,null,b,w);g.restore()};
  const lit=(x,y,r,a,b)=>{if(fl){a=mixc(a,'#fff6ea',fl);b=mixc(b,'#fff6ea',fl*.8)}const q=g.createRadialGradient(x,y,r*.08,x,y,r);q.addColorStop(0,mixc(a,'#ffffff',.28));q.addColorStop(.42,a);q.addColorStop(1,b);return q};
  // volumen: luz en el centro (vista cenital), borde hundido y un filo claro por dentro del contorno
  const V=(d,a=A,b=B,x=0,y=0,R=19,w=1.5)=>{const p=P2(d);g.fillStyle=lit(x,y,R,a,b);g.fill(p);g.save();g.clip(p);g.globalAlpha*=.26;g.strokeStyle='#ffffff';g.lineWidth=2.6;g.stroke(p);g.restore();g.strokeStyle=ink;g.lineWidth=w*tz;g.stroke(p)};
  const D=(x,y,r,f,b=K,w=1.2)=>{g.beginPath();g.arc(x,y,r,0,T);if(f){g.fillStyle=tk(f);g.fill()}if(b){g.strokeStyle=tk(b);g.lineWidth=b===K?w*tz:w;g.stroke()}};
  const E=(x,y,a,b,f,k=K,w=1.2,o=0)=>{g.beginPath();g.ellipse(x,y,a,b,o,0,T);if(f){g.fillStyle=tk(f);g.fill()}if(k){g.strokeStyle=tk(k);g.lineWidth=k===K?w*tz:w;g.stroke()}};
  const ball=(x,y,r,a=A,b=B,w=1.4)=>{D(x,y,r,lit(x-r*.12,y+r*.1,r*1.12,a,b),K,w)};
  const limb=(p,w,f,hi=true)=>{const d=new Path2D();d.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)d.lineTo(p[i],p[i+1]);O(d,null,K,w+2.3*tz);O(d,null,f,w);if(hi)L(d,'#ffffff',w*.28,.3)};
  const two=fn=>{fn(1);g.save();g.scale(-1,1);fn(-1);g.restore()};
  const glow=(x,y,r,f)=>{if(API.sinLuz)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,f);q.addColorStop(1,f+'00');g.save();g.globalCompositeOperation='lighter';g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore()};
  const eye=(x,y,r,f=W,p=K,dy=.32,k=.5)=>{D(x,y,r,f,K,1);D(x,y+r*dy,r*k,p,null);D(x-r*.3,y+r*dy+r*.24,r*.2,'#fff',null)};
  const fang=(x,y,w,h,f=W)=>O(`M${x-w} ${y}L${x} ${y+h}L${x+w} ${y}Z`,f,K,.8);
  const claw=(x,y,k=1,f=W)=>{for(let i=-1;i<=1;i++)O(`M${x+i*1.9*k-.9*k} ${y}L${x+i*2.5*k} ${y+4.2*k}L${x+i*1.9*k+.9*k} ${y}Z`,f,K,.7)};
  const foot=(x,y,a,f='#33233c',w=3.4,h=5)=>E(x,y+a,w,h,f,K,1.2);
  const at=(x,y,a,fn,k=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);fn();g.restore()};
  return {O,L,lit,V,D,E,ball,limb,two,glow,eye,fang,claw,foot,at}
 }
 function paint(g,type,x,y,r,col,dark,flash,ph=0){
  const [A,B]=palettes[type]||[col,dark],s=sin(ph),c=cos(ph);
  g.save();g.translate(x,y);g.scale(r/16,r/16);g.rotate(-PI/2);g.lineJoin=g.lineCap='round';
  const {O,L,lit,V,D,E,ball,limb,two,glow,eye,fang,claw,foot,at}=kit(g,A,B,0,min(1,21/r));
  switch(mas[type]?'':type.split(':')[0]){
   case 'zombi':{   // hombros rotos, un brazo tras otro hacia ti
    const skin='#b9e465',skd='#4c8a3a';
    two(k=>foot(6,-3,s*k*5.5));
    two(k=>{const q=s*k*3.2;limb([12,-2,14.4,4,12.6,9+q],5,lit(13,3,9,skin,skd));claw(12.6,11.6+q,.85,'#f4efcf')});
    V('M-16 -1Q-18.5 -10 -10 -12.5Q0 -16 10 -12.5Q18.5 -10 16 -1L13 5L10.4 1.6L7 7L3.6 3.4L0 7L-3.6 3L-7 7L-10.4 1.4L-13 5Z');
    L('M-13 -7L-7 -10M-12 -3.6L-6 -7',K,1.1,.5);L('M8 -11L13 -5M8.4 -7.4L10.6 -9.6M10.6 -5L12.8 -7',W,1);
    at(0,1.6,s*.09,()=>{
     V('M-9.6 0Q-10 -9 0 -9.4Q10 -9 9.6 0Q9.4 7 6 11Q0 14.6 -6 11Q-9.4 7 -9.6 0Z',skin,skd,0,2,13);
     O('M-9.8 -1Q-10.4 -9.8 0 -10Q10.4 -9.8 9.8 -1L7.4 -4.4L5.4 -.4L2.2 -4.8L-.6 -1.2L-3.4 -5L-6 -.6L-7.8 -4.4Z','#43202f',K,1.2);
     L('M-6.4 -7.4Q0 -10 6 -7.6','#8f4a5a',1.2,.8);
     eye(-3.9,3.4,3.5,'#fffbe6','#a11d2e');eye(4.3,3.9,2.7,Y,K);
     L('M-7.6 -.4L-1.4 1M7.4 .4L2 1.4',K,1.3);
     O('M-5.4 8.4Q0 6.8 5.4 8.4Q4.6 13 0 13Q-4.6 13 -5.4 8.4Z','#3a0f1c');fang(-2.9,7.9,1.2,2.5);fang(1,7.7,1.1,2);fang(3.6,8,.9,2.2)
    });break}
   case 'corredor':{   // bestia flaca a galope: patas cruzadas, cola de látigo
    O(`M0 -11Q${5*c} -18 ${-7*s} -24`,null,K,5.4);O(`M0 -11Q${5*c} -18 ${-7*s} -24`,null,A,3);D(-7*s,-24,2.5,Y);
    two(k=>{const q=s*k*5;limb([6,-8,11.6,-11+q*.4,10.6,-16+q],3.6,B);limb([6.6,3,12.4,6-q*.5,9.6,13-q],3.6,A);claw(9.6,14.6-q,.66)});
    V('M0 18Q7.4 15 8.2 7Q11.6 0 8.4 -8Q6 -15.4 0 -16.6Q-6 -15.4 -8.4 -8Q-11.6 0 -8.2 7Q-7.4 15 0 18Z',A,B,0,1,18);
    for(let i=0;i<3;i++)O(`M-${4.6-i*.5} ${-3-i*4}L0 ${-8.4-i*4}L${4.6-i*.5} ${-3-i*4}L0 ${-5.4-i*4}Z`,i%2?'#ffb35a':Y,K,.9);
    two(()=>{O('M3 4.6L14.6 -7L9.6 6.6Z',A);O('M5.6 4.2L11.6 -2.6L9 4.4Z','#ffd0b0',null);O('M1.6 6.6L8 4.6L6.4 9.4L3 10Z',Y,K,1.1);L('M4.8 6.2L4.6 9.2',K,1.5)});
    O('M-3.6 12.2Q0 10.6 3.6 12.2L2 17.4Q0 19 -2 17.4Z','#3a1626');D(0,17,1.5,K,null);two(()=>fang(2.6,12.4,.9,3));break}
   case 'tanque':{   // ogro: puños como mazas y hombreras con pinchos
    const st='#8f8ba4',sd='#3b3550';
    two(k=>foot(7,-6,s*k*4,'#2c1c2c',4.6,6));
    two(k=>{const q=s*k*4.4;limb([15,-4,19,4+q*.6],8,lit(17,0,11,A,B));ball(18,10+q,6,'#eba462','#7e3f38');L(`M14.4 ${12.8+q}V${15.2+q}M17 ${13.4+q}V${15.9+q}M19.6 ${13.2+q}V${15.6+q}`,K,1.1);O(`M12.2 ${5+q}L23.6 ${5+q}`,null,K,4.6);O(`M12.4 ${5+q}L23.4 ${5+q}`,null,st,2.6)});
    V('M-17 -2Q-19 -13 -8 -15.4Q0 -18 8 -15.4Q19 -13 17 -2Q15 9 7 11H-7Q-15 9 -17 -2Z',A,B,0,-2,21);
    L('M-10 -13L9 8M10 -13L-9 8',K,4.4,.9);L('M-10 -13L9 8M10 -13L-9 8','#7a4630',2.4);
    two(()=>{V('M6 -14.6Q18 -18 21 -7Q21.6 2.6 13.4 4Q6.6 -3 6 -14.6Z',st,sd,13,-6,13);O('M12 -15.4L14.6 -22L17.6 -14Z',W);O('M18.6 -11.4L25.6 -13.6L21.4 -5.4Z',W);D(12,-8.4,1.3,Y,K,.8);D(15.6,-1.4,1.3,Y,K,.8);L('M9.4 -12.4Q16 -14 18.4 -6',W,1.2,.55)});
    ball(0,6,9.4,'#e89a58','#8a4436');
    O('M-9.6 5.6Q-9.8 -3.8 0 -4.4Q9.8 -3.8 9.6 5.6L6.4 4L3 6.4H-3L-6.4 4Z',lit(0,-1,12,st,sd));L('M0 -4V6',W,1.2,.45);D(0,-1,1.8,R,K,.9);
    two(()=>{O('M1.6 8.4L7.4 6.2L6.6 10L2.6 10.6Z',Y,K,1);D(4.4,9,.9,K,null);O('M3.2 13.4Q8 13.4 8 8.8Q10.6 14.4 5.4 17.4Z',W,K,1)});
    L('M-4 13Q0 15.4 4 13',K,1.4);break}
   case 'golem':{   // rocas sueltas unidas por magma
    const lava='#ff8a2b';
    two(k=>{const q=s*k*5;glow(16,2+q*.5,8,lava);V(`M12 -9L20 -10L23 -2L18 3L11 0Z`,A,B,16,-4,11);at(18,8.6+q,.1*k,()=>{V('M-6 -5L2 -7L7 -2L6 5L-1 7L-7 3Z',A,B,0,0,9);L('M-3 -2L1 0L0 4',lava,1.2);L('M-5 -3L1 -5L5 -1',W,1.1,.5)})});
    glow(0,-3,15,lava);
    V('M-13 -11L-3 -17L9 -15L15 -7L6 -3L-5 -4Z',A,B,0,-10,16);V('M-15 -8L-6 -2L-7 7L-14 6L-17 -1Z',A,B,-11,0,11);V('M16 -5L7 -1L7 7L14 7L18 1Z',A,B,11,1,11);
    V('M-4 -2.6L5.4 -1.6L5 6L-4.6 6Z',A,B,0,1,9);
    O('M-11 -12L-5 -16L-1 -13L-7 -9Z','#7fae54',K,.9);O('M6 -14L11 -12L9 -9L4 -11Z','#5f8d4a',K,.9);
    V('M-8.4 6L-5 2.4H5L8.4 6L6.6 14L0 16.6L-6.6 14Z',mixc(A,'#ffffff',.12),B,0,8,11);
    two(()=>{O('M1.4 9.2L7 7.2L6.4 11L2.4 11.4Z',lava,K,1);O('M3 9.4L6 8.4L5.6 10.2Z','#fff2b0',null)});glow(4.4,9.4,3.2,lava);glow(-4.4,9.4,3.2,lava);L('M-3.4 14L-1 13L1 14.2L3.6 13',K,1.3);break}
   case 'blindado':{   // caballero: escudo delante, maza que cae
    O(`M-8 -9Q${-9+2*s} -20 ${-5+3*s} -22Q0 ${-19+s} ${5+3*s} -22Q${9+2*s} -20 8 -9Z`,lit(0,-14,14,'#e0485a','#6a1730'));
    two(k=>foot(6,-1,s*k*5,'#2a3148'));
    limb([13,-2,15.6,6+s*2],5,'#7486a3');at(15.6,9+s*2,-.22+s*.16,()=>{limb([0,0,0,8],2.2,'#8a5b38');ball(0,11,4.4,'#cfd8e6','#4f5c77');for(let i=0;i<6;i++)at(0,11,i*T/6,()=>O('M-1.3 4L0 7L1.3 4Z',W,K,.7))});
    limb([-13,-2,-13,5],5,'#7486a3');
    V('M-14 -1Q-16 -11 -7 -13Q0 -15 7 -13Q16 -11 14 -1Q12 7 6 9H-6Q-12 7 -14 -1Z',A,B,0,-3,18);
    two(()=>{V('M7 -12Q17 -13 17.4 -4Q17 2 12 2Q7 -3 7 -12Z',A,B,12,-6,11);D(12.4,-5,1.2,Y,K,.7)});
    V('M-8 3Q-8.6 -7 0 -7.6Q8.6 -7 8 3Q7.6 9 4 12L0 13.6L-4 12Q-7.6 9 -8 3Z',mixc(A,'#ffffff',.2),B,0,2,13);
    O(`M-2 6Q-2.6 -4 0 -7Q2.6 -4 2 6L0 8Z`,R,K,1);O('M-6.6 6L-1.2 7.6V9.6L-6 8.6ZM6.6 6L1.2 7.6V9.6L6 8.6Z','#fff0a0',K,1.1);L('M0 9.4V13',K,1.1);
    at(-12,10,.12,()=>{V('M-6.4 -6Q0 -8.4 6.4 -6L6 2Q4.6 7.4 0 9.6Q-4.6 7.4 -6 2Z','#dfe7f2','#53688c',0,0,10);O('M-5 -1.6L0 2.6L5 -1.6V1.6L0 5.8L-5 1.6Z',R,K,.9);D(0,-2.6,1.4,Y,K,.7);L('M-4.6 -4.6Q0 -6.4 4.6 -4.6',W,1.1,.8)});break}
   case 'babosa':case 'babosita':{   // gelatina que se estira al avanzar, con cosas dentro
    const big=type==='babosa',n=16,q=[];
    for(let i=0;i<n;i++){const a=i*T/n,back=max(0,-sin(a)),rr=14.6+1.1*sin(a*3+ph)+.8*sin(a*2-ph*2)+back*(3.4+2.2*s)-max(0,sin(a))*(1.2*s);q.push([cos(a)*rr*(1-.05*s),sin(a)*rr])}
    const d=new Path2D();for(let i=0;i<=n;i++){const u=q[i%n],v=q[(i+1)%n],m=[(u[0]+v[0])/2,(u[1]+v[1])/2];i?d.quadraticCurveTo(u[0],u[1],m[0],m[1]):d.moveTo(m[0],m[1])}
    D(5-2*c,-19-2*s,1.6,A,K,.9);D(-6,-20+2*s,1.1,A,K,.8);
    g.globalAlpha=.94;g.fillStyle=lit(0,2,18,A,B);g.fill(d);g.globalAlpha=1;
    g.save();g.clip(d);g.globalAlpha=.34;g.strokeStyle='#ffffff';g.lineWidth=3.4;g.stroke(d);g.globalAlpha=.32;g.fillStyle=B;g.beginPath();g.ellipse(0,-9,11,7,0,0,T);g.fill();
    if(big){g.globalAlpha=.55;at(-3+s,-5,.7+.1*c,()=>{O('M-5 -1.4Q-7.6 -4 -5 -4.6Q-3.6 -4.6 -3.4 -2.6H3.4Q3.6 -4.6 5 -4.6Q7.6 -4 5 -1.4Q7.6 1.4 5 1.8Q3.6 1.8 3.4 -.2H-3.4Q-3.6 1.8 -5 1.8Q-7.6 1.4 -5 -1.4Z',W,null)});
     g.globalAlpha=.7}
    for(let i=0;i<4;i++){const u=(i*.27+ph/T)%1;D(-6+i*4.4,-10+u*17,.8+i%3*.5,'#ffffff66','#ffffff88',.5)}
    g.restore();O(d,null,K,1.7);
    L('M-9.6 5.6Q-11.6 -1.4 -6.6 -7.6','#ffffff',2.3,.85);D(-4,-9.6,1.2,'#ffffffdd',null);
    if(big)two(k=>{limb([4.4,9,6.6+c*k*.8,14.6+s*.8],2.6,A);eye(6.6+c*k*.8,16+s*.8,3.1)});
    else two(()=>eye(4.6,7,3.4));
    O(big?'M-3.6 6.6Q0 9.6 3.6 6.6Q2 11 0 11Q-2 11 -3.6 6.6Z':'M-2 11.6Q0 13.6 2 11.6Z','#0d4038',K,1);break}
   case 'murcielago':{   // alas de verdad: la envergadura cambia con el batido
    const f=.5+.5*s,w=17+11*f,y=2-7*f;
    two(()=>{const t=`M3 -1Q${w*.5} ${7+y*.4} ${w} ${8+y}L${w*.93} ${1+y}Q${w*.74} ${-1+y*.6} ${w*.7} ${-7+y*.5}Q${w*.5} ${-5} ${w*.42} ${-11+y*.2}Q${w*.24} -7 4 -8Z`,d=new Path2D(t);
     g.fillStyle=lit(4,-1,w,'#8a4fd6','#2a1650');g.fill(d);O(d,null,K,1.5);L(`M4 0L${w*.7} ${-7+y*.5}M4 -1L${w*.42} ${-11+y*.2}M3 0Q${w*.5} ${7+y*.4} ${w} ${8+y}`,'#d8a9ff',.9,.6);O(`M${w} ${8+y}l-1 4l-2 -4Z`,W,K,.7)});
    ball(0,-1,8,A,B);L('M-4 -6L-2 -3M0 -7V-3.6M4 -6L2 -3',K,1.1,.6);
    two(()=>{O('M1.4 2Q7 1 10.6 11.4Q3.4 10.4 1.4 2Z',A);O('M4 4Q7 5 8.4 9Q5 8 4 4Z','#ff9ec4',null)});
    ball(0,4.6,6.2,A,B);two(()=>{D(2.7,6.2,1.9,R,K,1);D(2.4,6.8,.7,'#ffe9b8',null)});O('M-1.3 8.8L0 10.4L1.3 8.8Z','#ff9ec4',K,.7);two(()=>fang(1.7,10.2,.8,2.6));break}
   case 'escupidor':{   // sapo con el buche lleno
    const p=.5+.5*s;
    two(k=>{const q=s*k*2.4;V(`M7 -11Q19 -15 18.6 -5Q17 2.6 8 .4Z`,A,B,13,-6,11);limb([17,-5+q*.4,20,-11+q],3,A);claw(20,-13+q,-.6,A)});
    two(k=>{const q=s*k*3;limb([11,3,17.4,7-q],3.6,A);claw(17.6,9-q,.6,'#d9ff9d')});
    V('M-13 1Q-15 -11 0 -13.4Q15 -11 13 1Q12 11.4 0 12.6Q-12 11.4 -13 1Z');
    for(const [a,b,r] of [[-6,-7,2.6],[1,-9.6,1.8],[6.4,-5.4,2.4],[-1,-3.4,1.6],[-9,-1.4,1.4]]){D(a,b,r,'#d9ff5e',K,.9);D(a-.4,b+.4,r*.4,'#fff',null)}
    glow(0,11,9+3*p,'#c6ff3a');ball(0,11,5+1.7*p,'#e6ff86','#5fae1f');D(-1.6,12.6,1.3,'#ffffffcc',null);
    two(()=>{ball(8,6.6,4.4,'#a8fff0','#1f8a8a');D(8.4,8,2.7,Y,K,.9);L('M6.8 8.4H10',K,1.6)});L('M-7.4 9.6Q0 5.4 7.4 9.6',K,1.6);break}
   case 'kamikaze':{   // bomba con patas y muy malas pulgas
    two(k=>{foot(6,-2,s*k*8,'#ff7a3d',3,4.2);const q=c*k*1.8;limb([12,1,17,5+q],2.8,'#ff7a3d');D(17.4,6.4+q,2.6,W,K,1.1)});
    O('M0 -13Q5 -17 1.4 -20.4Q-1.6 -22.6 0 -24',null,K,3.6);O('M0 -13Q5 -17 1.4 -20.4Q-1.6 -22.6 0 -24',null,'#e8c48a',1.8);
    ball(0,0,14,A,B,1.7);O('M-5.4 -12.8Q0 -15.4 5.4 -12.8L4.4 -9.4Q0 -11.2 -4.4 -9.4Z','#a8a3b8',K,1.2);
    g.save();g.beginPath();g.arc(0,0,13.2,0,T);g.clip();O('M-16 -6.6L16 -2.4V1.4L-16 -2.8Z',R,K,1);for(let i=-3;i<4;i++)O(`M${i*5} ${-4.6+i*.66}l2.4 .4l-1.6 3.6l-2.4 -.4Z`,Y,null);g.restore();
    L('M-10.4 -1Q-10.8 -7 -6 -9.4','#ffffff',2,.75);
    two(()=>{O('M1.4 5.4L8.6 1.8Q10 7.6 4.6 8.6Q1.8 8.4 1.4 5.4Z',W,K,1.1);D(5,6.4,1.3,R,null);L('M1 4.4L9 .6',K,1.9)});
    O('M-6.6 9.4Q0 7.6 6.6 9.4Q4 13.6 0 13.6Q-4 13.6 -6.6 9.4Z',W,K,1.2);L('M-3.6 8.8V12.6M-.6 8.5V13.4M2.4 8.6V13',K,.9);break}
   case 'fantasma':{   // sudario que ondea hacia atrás
    const h=i=>sin(ph+i*1.4)*2.2;
    const d=`M-12 1Q-13 -8 -9 ${-15+h(0)}L-7 ${-22+h(1)}L-4 ${-16+h(2)}L-1 ${-25+h(3)}L2.4 ${-17+h(4)}L6 ${-23+h(5)}L8.6 ${-15+h(6)}Q13 -8 12 1Q10 12 0 14Q-10 12 -12 1Z`;
    const q=g.createLinearGradient(0,12,0,-24);q.addColorStop(0,'#ffffff');q.addColorStop(.4,A);q.addColorStop(.75,B);q.addColorStop(1,'#4a50c000');
    glow(0,0,20,'#7f8cff');g.fillStyle=q;g.fill(P2new(d));L(P2new(d),'#2a2a6b',1.3,.75);L(`M-5 -4Q-6 -12 -4 ${-17+h(2)}M1 -5Q0 -13 0 ${-20+h(3)}M6 -4Q7 -11 5 ${-17+h(5)}`,'#4c55b8',1.2,.6);
    two(k=>{const u=s*k*2;limb([10,1,14.6,8+u],3.4,A);claw(14.6,10+u,.8,'#ffffff')});
    O('M-8 5Q-8.4 -3 0 -3.4Q8.4 -3 8 5Q6 11.6 0 12.4Q-6 11.6 -8 5Z','#141338','#2a2a6b',1.2);
    two(()=>{glow(3.4,4.4,5.4,'#6ff2ff');O('M1.4 4L6.2 1.8Q6.6 6.4 3.4 7Q1.6 6.4 1.4 4Z','#c8fbff',null)});E(0,9.4,1.7,1.5+.5*c,C,null);break}
   case 'chaman':{   // máscara de madera, cuernas y bastón con brasa verde
    two(k=>foot(5.4,-3,s*k*4,'#4a3340'));
    for(let i=-3;i<=3;i++)at(0,-6,i*.36+PI,()=>{O(`M-2 3Q-3.4 11 0 ${15+abs(i%2)*2}Q3.4 11 2 3Z`,i%2?'#f2b63c':'#e0554d',K,1);L('M0 5V13',K,.8,.6)});
    V('M-13 2Q-15 -9 -5 -11.6H5Q15 -9 13 2Q11 9 5 10.6H-5Q-11 9 -13 2Z');L('M-9 -7L-4 7M9 -7L4 7',W,1.2,.5);
    two(()=>{limb([5,2,13,-1,17,5.6],2.2,'#e9d6b0',false);limb([12,-1,16.6,-4.6],1.8,'#e9d6b0',false);limb([15,2.4,19.4,1],1.6,'#e9d6b0',false)});
    limb([-11,0,-14,6],4.4,A);limb([12,0,14.6,5+s],4.4,A);
    at(15,6+s,-.05,()=>{limb([0,-12,0,9],2.5,'#8d5c38');for(let i=0;i<3;i++)L(`M-1.6 ${-8+i*5}L1.6 ${-7+i*5}`,K,1);glow(0,12,9+2*c,'#43ffa0');O('M-3.4 8Q-5 13 0 17Q5 13 3.4 8L1.6 10L0 8.6L-1.6 10Z','#2a1a24',K,1);D(0,12,2.8,'#8dffc0',K,.9);D(-.7,12.8,.9,'#fff',null)});
    V('M-7 1Q-7.6 -5.4 0 -6Q7.6 -5.4 7 1Q7 9 0 14.6Q-7 9 -7 1Z','#e0a35c','#7a4430',0,3,12);
    two(()=>{O('M1.6 3.4L6 1.2Q6.4 5.6 3 6.2Z','#43ffa0',K,1.1);L('M2 -1.6L5.6 -3',W,1.5)});L('M0 -5V-.4M-3 9.4H3M-2 11.4H2',W,1.4);O('M-1.2 5.4L0 8L1.2 5.4Z',K,null);break}
   case 'nigromante':{   // calavera encapuchada con huesos en órbita
    for(let k=0;k<3;k++)at(0,0,ph+k*T/3,()=>at(20,0,ph*2,()=>{O('M-3.6 -1Q-5.6 -2.6 -4 -3.4Q-3 -3.6 -2.6 -1H2.6Q3 -3.6 4 -3.4Q5.6 -2.6 3.6 -1Q5.6 1.4 4 2.2Q3 2.4 2.6 .6H-2.6Q-3 2.4 -4 2.2Q-5.6 1.4 -3.6 -1Z',W,K,.9)}));
    V(`M-13 2Q-15 -8 -8 -12L${-6+s} -19L-2.6 -14.6L${s} -21L2.6 -14.6L${6+s} -19L8 -12Q15 -8 13 2Q11 10 5 11H-5Q-11 10 -13 2Z`);
    two(()=>{O('M8 -10L18.6 -14.6L14.6 -3.4Z',lit(12,-9,9,A,B));O('M11.4 -9.4L16 -11.6L14 -6.6Z','#e0c2ff',null)});
    limb([-11,1,-14,7+c],4,B);D(-14,8.6+c,2.5,W,K,1);limb([11,1,14,6+s],4,B);
    at(14.6,7+s,-.06,()=>{limb([0,-13,0,8],2.3,'#5a4150');glow(0,12,9,'#c25bff');ball(0,12,4.4,'#fff3dc','#b39f8c');two(()=>D(1.6,12.6,1.2,'#8a2be2',K,.5));O('M-1.6 15.4H1.6V17.4H-1.6Z',W,K,.7)});
    O('M-9.4 3Q-10 -7.4 0 -8.4Q10 -7.4 9.4 3Q8 11.6 0 14Q-8 11.6 -9.4 3Z',lit(0,-4,14,B,'#170d2c'));
    V('M-6.4 2Q-6.6 -3.6 0 -4Q6.6 -3.6 6.4 2L4.6 6.4L3.4 11H-3.4L-4.6 6.4Z','#fff6e2','#b7a08e',0,2,9);
    two(()=>{O('M1 3Q5.6 .6 5.6 3.6Q5 6.6 2.6 6.2Q1.2 5.4 1 3Z',K,null);glow(3.4,4,4.4,'#d06bff');D(3.4,4.2,1.2,'#f1c4ff',null)});O('M-.9 7.6L0 6L.9 7.6Z',K,null);L('M-1.8 9V11M0 9V11M1.8 9V11',K,.9);break}
   case 'arquero':{   // cazador encapuchado con el arco tenso
    const q=1.6+1.6*s;
    two(k=>foot(5.4,-2,s*k*4.4,'#3a2a2c'));
    at(-6,-9,.5,()=>{V('M-3.4 -7H3.4L2.6 6H-2.6Z','#b8773f','#55302e',0,0,8);for(let i=-1;i<2;i++){limb([i*2,-6,i*2.4,-12],1,'#e8d2a0',false);O(`M${i*2.4-1.6} -11L${i*2.4} -15L${i*2.4+1.6} -11Z`,i?R:W,K,.7)}});
    V('M-12 1Q-14 -9 -5 -11.4H5Q14 -9 12 1Q10 8 5 9.4H-5Q-10 8 -12 1Z');
    limb([-11,0,-13,8,-3,13.6],3.8,A);limb([11,0,14,5,4.6,8-q],3.8,A);
    O('M-17 8Q-12.4 16.6 0 18Q12.4 16.6 17 8',null,K,4.6);O('M-17 8Q-12.4 16.6 0 18Q12.4 16.6 17 8',null,'#c98743',2.6);L('M-13 12.6Q-7 16.4 0 17',Y,1,.8);L(`M-17 8L2 ${8-q}L17 8`,W,1);
    limb([1,7-q,1,22-q],1.4,'#f0dcae',false);O(`M-1.6 ${20-q}L1 ${26-q}L3.6 ${20-q}Z`,'#e6eef8',K,1);D(3,8-q,2.3,'#e9b98a',K,1);D(-1.6,16.6,2.3,'#e9b98a',K,1);
    V('M-8.4 2Q-9.6 -7.4 0 -12Q9.6 -7.4 8.4 2Q6 9.4 0 11Q-6 9.4 -8.4 2Z',mixc(A,'#ffffff',.1),B,0,-1,14);L('M0 -11V-2',K,1.1,.5);
    O('M-6 3Q0 -2.4 6 3Q4.6 8.6 0 9.4Q-4.6 8.6 -6 3Z',K,null);two(()=>O('M1 4.4L5 3Q4.8 6.4 2.4 6.4Z',Y,null));at(5.6,-5,-.7,()=>{O('M0 0Q4.6 -4 1 -11Q-3 -5 0 0Z',R,K,1)});break}
   case 'arana':{   // ocho patas en dos tiempos
    two(k=>{for(let i=0;i<4;i++){const q=sin(ph+i*PI*.75+(k>0?0:PI))*2.6,a=[[7,9,14.6,15,17,22],[8,5,18.6,8,24,13],[8,1,18.6,-3.6,24.6,-9],[6,-3,14,-10,18,-19]][i];
      limb([a[0],a[1],a[2],a[3]+q*.6,a[4]+q*.3,a[5]+q],2.4,i%2?A:mixc(A,B,.35));D(a[4]+q*.3,a[5]+q,1.5,R,K,.8)}});
    ball(0,-8,10.6,A,B,1.6);O('M-3.8 -13.6H3.8L1 -8.6L3.8 -3.6H-3.8L-1 -8.6Z',R,K,1);L('M-7.4 -5Q-8.6 -11 -4.6 -15',W,1.5,.5);
    ball(0,5,7.4,A,B);L('M-3 0Q0 2.4 3 0',K,1,.6);
    two(()=>{O('M1.4 11Q5.6 11.4 4 18.4Q1 16 1.4 11Z',W,K,1);D(2.4,8.8,2.1,R,K,.9);D(2,9.4,.7,'#ffe9b8',null);D(5.2,6.6,1.4,R,K,.8);D(2.2,5,1,R,K,.7)});break}
   case 'saltador':{   // rana de muelles: patas plegadas y ojos a los lados
    two(k=>{const q=s*k*1.6;limb([8,-7,18,-1+q,13,-13+q],5,lit(13,-5,11,A,B));claw(13,-16+q,-.75,'#d3ffb8');limb([9,5,14.6,11-q],3.4,A);claw(14.6,12.6-q,.6,'#ffe99a')});
    V('M-10.6 0Q-11.6 -12 0 -13.6Q11.6 -12 10.6 0Q10 10 0 13.4Q-10 10 -10.6 0Z');
    O('M-3 -12Q0 -13.6 3 -12Q4.6 -3 0 6Q-4.6 -3 -3 -12Z','#ffe14a',K,1);for(const [a,b,r] of [[-7,-5,1.8],[7,-4,1.6],[-6.4,1.4,1.2],[6.6,2.2,1.4]])D(a,b,r,'#14286e',null);
    two(()=>{ball(7.4,6,4.8,'#8fd0ff','#2459b8');eye(7.8,7.6,3.3,'#fffbe6',K,.2,.42)});L('M-5.6 10.4Q0 13.6 5.6 10.4',K,1.5);D(-1,11,.5,K,null);D(1,11,.5,K,null);break}
   case 'mortero':{   // caparazón blindado con un mortero encima
    two(k=>{const q=s*k*2.6;for(const [a,b,z] of [[13,8,1],[13,-9,-1]]){limb([10,b*.7,a+3,b+q*z],4.6,'#b98a5a');claw(a+3.4,b+q*z+1.4*z,.6*z)}});
    V('M-13 -9Q0 -18 13 -9Q18 1 13 9Q0 14.6 -13 9Q-18 1 -13 -9Z',A,B,0,-2,20);
    for(let i=0;i<8;i++){const a=i*T/8+.39;D(cos(a)*13,sin(a)*11.4-.6,1.2,'#e6e0ef',K,.8)}
    g.save();g.clip(P2('M-13 -9Q0 -18 13 -9L10.6 -4.6Q0 -12 -10.6 -4.6Z'));for(let i=-4;i<5;i++)O(`M${i*5-3} -18h3l4 16h-3Z`,i%2?Y:'#2a1f30',null);g.restore();L('M-10.6 -4.6Q0 -12 10.6 -4.6',K,1.2);
    ball(0,11.6,5.6,'#d9a26a','#7a4a38');two(()=>{D(2.4,13,2.3,'#9ff3ff',K,1.2);D(2,13.7,.7,'#fff',null)});L('M-5.4 11Q0 9 5.4 11',K,1.5);
    ball(0,-1,9.4,'#7d8097','#2b2738',1.7);D(0,-1,6.4,K,'#c4c6d8',1.4);D(0,-1.4,4.4,lit(-1,0,5,'#ff7a45','#8a1c22'),K,1);L('M-2.4 .4Q-1.6 2.4 .6 2.2',W,1,.8);L('M-7.6 .6Q-7.4 -5.6 -2 -8.4',W,1.5,.6);break}
   case 'tambor':{   // marca el paso: un palillo sube y el otro baja
    two(k=>foot(6,-4,s*k*4.4,'#4c2440'));
    V('M-14 -3Q-14.6 -11.6 -6 -13H6Q14.6 -11.6 14 -3Q12 4 6 5H-6Q-12 4 -14 -3Z');
    ball(0,8,11,'#fff0d2','#d99a66',1.7);D(0,8,11,null,'#a83a5c',3.2);D(0,8,12.6,null,K,1.1);for(let i=0;i<10;i++){const a=i*T/10;D(cos(a)*11,8+sin(a)*11,1.1,Y,K,.7)}
    O('M0 3.4L1.4 6.6L5 7L2.4 9.4L3 13L0 11.2L-3 13L-2.4 9.4L-5 7L-1.4 6.6Z',R,K,.9);
    if(abs(s)>.55)D(s>0?5:-5,9,3+2*abs(c),null,'#ffffffcc',1.2);
    ball(0,-4,7.4,'#ffc09a','#a4566a');O(`M-2.6 1Q-3.6 -9 ${-2+s} -13L0 -10L${2+s} -14Q3.6 -9 2.6 1L0 2.6Z`,'#8a4dff',K,1.2);L('M0 -9V0','#d8bcff',1.1);
    two(()=>{eye(4.2,-1.4,2)});
    two(k=>{const q=(s*k+1)*.5;limb([12.6,-5,17,1,14.6,6],4,A);D(14.6,6.4,2.6,'#ffc09a',K,1.1);at(14.6,6.4,.95+q*.75,()=>{limb([0,-3,0,11],1.8,'#f0dcae');D(0,12,2.2,W,K,1)})});break}
   case 'jefe':guardianBody();break;
   default:if(mas[type]){mas[type](kit(g,A,B,0,min(1,21/r)),s,c,ph);break}ball(0,0,15);two(()=>eye(5,6,3.4))
  }
  function guardianBody(){   // El Guardián: caparazón de placas alrededor de un ojo
   for(let i=0;i<8;i++)at(0,0,i*T/8+.39,()=>{V('M-4.6 11Q-3 18 0 23.4Q3 18 4.6 11Z',i%2?'#ffd36b':'#fff0c8','#a3603a',0,13,11,1)});
   ball(0,0,15,A,B,1.4);
   for(let i=0;i<6;i++)at(0,0,i*T/6,()=>{V('M-6.4 7.4Q0 5 6.4 7.4L5.2 14Q0 16.4 -5.2 14Z',mixc(A,'#ffffff',.1),B,0,10,9,.9);D(0,12.6,.9,Y,K,.5);L('M-4.4 8.4Q0 6.6 4.4 8.4',W,.7,.6)});
   two(()=>{O('M3.4 11.4Q9.6 13 7 20Q3 17.6 3.4 11.4Z',W,K,.9)});
   D(0,.6,8.2,K,Y,.9);O('M-7.6 .6Q0 -7 7.6 .6Q0 8.4 -7.6 .6Z',lit(0,.6,8,'#fffbe6','#e7a9b2'),K,.8);
   D(0,1.4,3.5,lit(0,1.4,3.8,'#ffb03b','#c2182f'),K,.7);E(0,1.6,1,2.7,K,null);D(-1.2,2.8,.8,'#fff',null);L('M-5.6 1.2L-3.6 1.4M5.4 .4L3.8 1M-4.6 -1.4L-3 -.4','#d0405a',.4)
  }
  if(flash){   // versión clara para el destello del golpe
   g.restore();g.save();g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,250,240,.9)';g.fillRect(x-r*4,y-r*4,r*8,r*8)
  }
  g.restore()
 }
 const P2new=d=>new Path2D(d);
 const mixes=new Map();
 function mixc(a,b,k){
  const key=a+b+k;let v=mixes.get(key);if(v)return v;
  const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));if(!/^#[0-9a-f]{6}$/i.test(a))return a;
  const x=h(a),y=h(b);v='#'+x.map((n,i)=>Math.round(n+(y[i]-n)*k).toString(16).padStart(2,'0')).join('');mixes.set(key,v);return v
 }
 // Fotograma del ciclo que toca. Congelado o aturdido se queda en la última postura.
 const poses=new WeakMap();
 function frame(e){
  const old=poses.get(e);
  if(old!==undefined&&(e.frozen>0||e.stun>0))return old;
  const u=e.wob/T*(swing[e.type]||1)*(e.slow>0?.5:1),st=OPT.fx==='bajo'?2:1,f=Math.min(FR-1,Math.floor((u-Math.floor(u))*FR/st)*st);poses.set(e,f);return f
 }
 function guardian(e,x,y){
  const a=game.t*(e.hp<e.maxHp*.5?1.8:.73),r=e.r,mad=e.hp<e.maxHp*.5;
  ctx.save();ctx.translate(x,y);ctx.save();ctx.rotate(a);ctx.lineCap='round';
  for(let k=0;k<6;k++){ctx.rotate(TAU/6);ctx.strokeStyle=K;ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,r*1.42,.16,.84);ctx.stroke();ctx.strokeStyle=mad?R:Y;ctx.lineWidth=3.4;ctx.stroke();ctx.strokeStyle='#fff8dc';ctx.lineWidth=1;ctx.stroke();
   hpoly([[r*1.42-9,0],[r*1.42,-6],[r*1.42+9,0],[r*1.42,6]],mad?'#ff8a8a':'#fff0b8',K,2)}
  ctx.restore();ctx.rotate(e.look||0);
  const k=1+.02*Math.sin(game.t*3);ctx.scale(k,k);
  const sp=enemySprite('jefe',r,false),fl=Pulido.flash(e);ctx.drawImage(sp.cv,-sp.S/2,-sp.S/2,sp.S,sp.S);
  if(fl>0){ctx.globalAlpha=fl;ctx.drawImage(enemySprite('jefe',r,true).cv,-sp.S/2,-sp.S/2,sp.S,sp.S)}
  ctx.restore()
 }
 const tinta=(type,dark)=>mixc((palettes[type]||[0,dark||'#2a1a30'])[1],'#0c0814',.55);
 const API={tinta,paint,guardian,names,frame,palettes,kit,mixc,mas,swing,talla,sinLuz:false};let vez=0;
 // tono de cada uno (solo aspecto) y zarpazo: a tu lado se echa atrás y se lanza, en vez de quedarse pegado sin hacer nada
 API.tono=e=>{const n=TONOS[e.type];if(!n)return e.type;const v=e._to??(e._to=vez++%n);return v?e.type+':'+v:e.type};API.tonos=t=>TONOS[t]||1;
 API.zarpa=(e,T)=>{if(!e.t.dmg||e.t.ranged||e.stun>0||e.frozen>0||e.type==='babosa'||!T||T.dead)return 0;const d=Math.hypot(T.x-e.x,T.y-e.y)-e.r-T.r;if(d>26)return 0;const u=(e.wob/8*1.5)%1,k=Math.min(1,(26-d)/14);return e.r*k*(u<.3?-.22*sin(u/.3*PI/2):u<.42?-.22+.72*(u-.3)/.12:u<.8?.5*(1-(u-.42)/.38):0)};
 return API
})();
