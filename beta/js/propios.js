'use strict';
// Propios: fichas y efectos de los personajes originales del juego (Lobo, Topo, Giro, Chef…).
// Solo dibujo. Fichas: frente +Y, 16 unidades = radio del personaje.
const Propios=(()=>{
 const K='#150d20',W='#fff3dc',{sin,cos,PI,abs,min,max,atan2,hypot}=Math,T=PI*2;
 const fr=x=>x-Math.floor(x),sd=n=>fr(sin(n*12.9898+4.137)*43758.5453),low=()=>OPT.fx==='bajo';
 const gait=o=>Andares.dame(o,o.t||0).g;

 // ------------------------------------------------------------------ Lobo
 function lobo(o,t,rc){
  const H=Horda.kit(ctx,'#8ea6c4','#2f3d5c'),{V,O,L,D,E,limb,two,glow,at,ball}=H,moon=o.pl?.moon>0||o.moon,g=gait(o),s=Andares.mano(o,t)*.7,sw=o.swing===-1?-1:1,eyeC=moon?'#e8c6ff':'#ffd04d';
  // cola
  {const w=sin(t*(3+g*5))*.35;at(0,-11,w,()=>{V('M-3 1Q-8.6 -7 -5.6 -15Q-3 -20 1.6 -23Q7 -15 4.4 -6L3 1Z','#7d95b5','#33415f',0,-9,13);O('M-3.4 -17.6Q-2 -20.6 1.6 -23Q5 -18 5 -13.4L2 -16L.6 -12.6L-1.4 -16.4Z','#e6eef8',K,.8);L('M-2.6 -3Q-4.6 -8 -3 -13','#ffffff',1.2,.35)})}
  two(k=>{const q=s*k*5;limb([6.4,-7,10.4,-9.6+q*.5,9.4,-14+q],5.4,'#6f86a6');E(9.4,-15+q,3.2,2.6,'#56698a')});
  two(k=>{   // zarpas: la que golpea se estira
   const hit=k===sw?rc:-rc*.25,q=-s*k*4+hit*8;limb([10,-1,16-hit*3,4+q*.4,14-hit*5,9.6+q],6.6,'#8ea6c4');at(14-hit*5,11.4+q,-.1*k,()=>{ball(0,0,4.5,'#a7bdd8','#4a5c7e');for(let i=-1;i<=1;i++)O(`M${i*2.7-1.05} 2.4L${i*3.2} 9L${i*2.7+1.05} 2.4Z`,W,K,.8)})});
  V('M-12 1Q-15 -9 -7 -13.4Q0 -16 7 -13.4Q15 -9 12 1Q8 8 0 8Q-8 8 -12 1Z',undefined,undefined,0,-4,17);
  // melena
  for(const [n,R,c,z] of [[11,15.4,'#5c7294',.2],[10,12,'#b9cbe2',.5]])for(let i=0;i<n;i++){const a=PI+(-.5+(i+.5)/n)*3.7;at(sin(-a)*R*.62,1+cos(a)*R*.62,a+.06*sin(t*4+i*1.3),()=>O('M-3.4 -1Q-2 5 .4 8Q2.4 4 3.4 -1Z',c,K,.9))}
  // orejas
  two(k=>at(7.4,-3,-.5+.05*sin(t*2.6+k),()=>{V('M-4 3Q-4 -6 1.4 -11.4Q5 -4 4 3Z','#8ea6c4','#3a4a6b',0,-1,9,1.3);O('M-1.8 2Q-1.6 -4 1 -7.6Q2.6 -3 2.2 2Z','#e59aa6',null)}));
  if(o.pl||true){O('M-7.6 -7.6L-9.6 -5',null,K,1.1)}   // muesca en la oreja
  V('M-9.4 1Q-10 -7 0 -8Q10 -7 9.4 1Q9 7 5.6 9.4L4 15.4Q0 19 -4 15.4L-5.6 9.4Q-9 7 -9.4 1Z','#a3b9d6','#3f5072',0,2,14);
  O('M-3 -7.4Q0 -9 3 -7.4Q2 1 0 5Q-2 1 -3 -7.4Z','#5c7294',null);
  two(()=>O('M1 10Q6 8.6 8.6 3Q9.6 7 5.6 9.4L4.4 14.6Q3 17 1 17.4Z','#eef4fb',null));
  O('M-3.4 9.6Q0 6.4 3.4 9.6Q4.2 15 0 17.6Q-4.2 15 -3.4 9.6Z','#eef4fb',K,.8);
  two(()=>{glow(4.8,4,moon?8:3.6,eyeC);O('M1.8 4.6L7.2 1.4L6.8 4.8L3.4 6.4Z',eyeC,K,1.1);E(4.9,4,.7,1.5,K,null,1,.2);L('M1.2 3L7.6 -.4',K,1.7)});
  O('M-2.6 14.2Q0 12.4 2.6 14.2Q2 17 0 17.6Q-2 17 -2.6 14.2Z',K,null);D(-.8,14.8,.6,'#ffffffcc',null);two(()=>O('M1.7 16.8L2.5 19.6L3.3 16Z',W,K,.6));
  L('M-6.6 .6L-3 7.4','#c9566a',1.1,.9);   // cicatriz
  if(moon&&!low()){for(let i=0;i<9;i++){const u=fr(t*.9+sd(i)),a=PI*(.15+.7*sd(i+5)+(i%2));Pulido.stamp('glow',i%2?'#c79bff':'#9fd0ff',cos(a)*(12+u*7),sin(a)*(12+u*7)-u*9,5*(1-u)+2,(1-u)*.75)}}
 }
 // ------------------------------------------------------------------ Topo
 function topo(o,t,rc){
  const H=Horda.kit(ctx,'#8a5a3e','#36201b'),{V,O,L,D,E,limb,two,glow,at,ball}=H,g=gait(o),s=Andares.mano(o,t)*.7,sw=o.swing===-1?-1:1;
  {const w=sin(t*4)*3;O(`M0 -13Q${w} -19 ${w*1.4} -23`,null,K,4);O(`M0 -13Q${w} -19 ${w*1.4} -23`,null,'#f3a0b4',2.2)}
  two(k=>{const q=s*k*4;E(7,-12.6+q,3.8,5,'#f3a0b4',K,1.2);L(`M5.4 ${-15.4+q}V${-17.4+q}M7 ${-16+q}V${-18+q}M8.6 ${-15.4+q}V${-17.4+q}`,K,1)});
  two(k=>{   // palas: manos enormes con uñas de excavar
   const hit=k===sw?rc:-rc*.2,q=-s*k*3+hit*6;limb([11,-1,16.6,3+q*.5],7,'#7a4d36');at(17.4-hit*3,6.6+q,-.32+hit*.5,()=>{for(let i=-1;i<=1;i++)at(i*3.4,4.2-abs(i)*.6,-i*.16,()=>{O('M-1.9 -1L-1.1 7Q0 8.8 1.1 7L1.9 -1Z','#f4ecdc',K,.9);L('M-.5 0V6','#ffffff',.5,.9)});Estilo.puno('#ffb6c6',7.4)})});
  V('M-15 0Q-16.6 -12 -6 -15.4Q0 -17 6 -15.4Q16.6 -12 15 0Q13 11 0 12.4Q-13 11 -15 0Z',undefined,undefined,0,-3,19);
  for(let i=0;i<9;i++){const a=PI*(1.08+i*.105);L(`M${cos(a)*10.4} ${sin(a)*10.4-1}L${cos(a)*13.2} ${sin(a)*13.2-1.4}`,K,1,.4)}
  V('M-10.6 3Q-11 -6 0 -7Q11 -6 10.6 3Q9.6 9.4 4.6 11.6L3 16Q0 18 -3 16L-4.6 11.6Q-9.6 9.4 -10.6 3Z','#9d6a4a','#43271f',0,3,14);
  O('M-5.4 9Q0 5.4 5.4 9Q5 14 0 16.4Q-5 14 -5.4 9Z','#c99572',null);
  two(k=>{const w=sin(t*7+k)*.6;L(`M4 11.4L11.4 ${10+w}M4 12.6L11 ${13+w}M3.8 13.6L9.4 ${16.4+w}`,'#f6e9d8',.7,.9)});
  two(()=>{D(5.4,6.4,2,K,null);D(4.9,7,.7,'#fff',null)});
  E(0,16.4,3.6,2.9,'#ff8aa6',K,1.2);D(-1.1,17,.8,'#fff',null);two(()=>D(1.2,15.7,.6,'#9d3350',null));O('M-1.7 12.4H1.7V15H-1.7Z','#ffffff',K,.7);L('M0 12.4V15',K,.6);
  // casco de minero con linterna
  V('M-10.4 1.6Q-11.6 -10.6 0 -12Q11.6 -10.6 10.4 1.6Q0 -2.6 -10.4 1.6Z','#ffcf3f','#a8641a',0,-5,12,1.4);O('M-11.8 2.6Q0 -3.6 11.8 2.6Q12 5 10 5Q0 -.4 -10 5Q-12 5 -11.8 2.6Z','#f0b02c',K,1.2);
  O('M-1.9 -11.6H1.9L2.4 -.8H-2.4Z','#ffe58a',K,.8);two(()=>L('M5.4 -9.4Q8 -5.4 7.6 -1.6','#a8641a',1.1,.8));L('M-7.4 -7.4Q-5 -10 -2.8 -10.4','#ffffff',1.4,.7);
  O('M-3.4 -.6H3.4V3.6H-3.4Z','#4a4f66',K,1.1);glow(0,3.4,8+.5*sin(t*13),'#fff2a8');D(0,2.6,2.5,'#fffbe0',K,.9);
  if(!o.frontal&&o.big&&!low()){ctx.save();ctx.globalCompositeOperation='lighter';const q=ctx.createLinearGradient(0,4,0,60);q.addColorStop(0,'rgba(255,240,170,.32)');q.addColorStop(1,'rgba(255,240,170,0)');ctx.fillStyle=q;ctx.beginPath();ctx.moveTo(-2,4);ctx.lineTo(-19,60);ctx.lineTo(19,60);ctx.lineTo(2,4);ctx.fill();ctx.restore()}
 }
 Figuras.add('lobo','beast claw 778da2 ffc051',{body:lobo});
 Figuras.add('topo','beast claw 63341d f9c853',{body:topo});

 // ------------------------------------------------------------------ Topo bajo tierra: lomo de tierra con uñas y hocico, y surco detrás
 const trails=new WeakMap();
 function mound(q,x,y){
  const t=game.t;let tr=trails.get(q);if(!tr)trails.set(q,tr={p:[],a:q.angle});
  const l=tr.p[tr.p.length-1];if(!l||hypot(l.x-q.x,l.y-q.y)>9){if(l&&hypot(l.x-q.x,l.y-q.y)<90)tr.a+=atan2(sin(atan2(q.y-l.y,q.x-l.x)-tr.a),cos(atan2(q.y-l.y,q.x-l.x)-tr.a))*.6;else tr.p.length=0;tr.p.push({x:q.x,y:q.y,t,a:tr.a});if(tr.p.length>16)tr.p.shift()}
  const cx=q.x-x,cy=q.y-y;ctx.save();ctx.lineJoin=ctx.lineCap='round';
  for(const p of tr.p){const u=(t-p.t)/1.5;if(u>1)continue;const px=p.x-cx,py=p.y-cy,w=13*(1-u*.5);ctx.save();ctx.translate(px,py);ctx.rotate(p.a);ctx.globalAlpha=(1-u)*.85;for(const s of [-1,1]){ctx.fillStyle='#2a160e';ctx.beginPath();ctx.ellipse(0,s*w*.55,8,5.4,0,0,T);ctx.fill();ctx.fillStyle=s>0?'#7a4a2c':'#96603a';ctx.beginPath();ctx.ellipse(0,s*w*.58,6.6,4.1,0,0,T);ctx.fill()}ctx.fillStyle='#2a160e';ctx.beginPath();ctx.ellipse(0,0,8,w*.3,0,0,T);ctx.fill();ctx.restore()}
  ctx.globalAlpha=1;ctx.fillStyle='rgba(6,3,10,.4)';ctx.beginPath();ctx.ellipse(x+3,y+8,27,16,0,0,T);ctx.fill();
  ctx.translate(x,y);ctx.rotate(tr.a-PI/2);const H=Horda.kit(ctx,'#a86a3c','#46240f'),dig=sin(t*(q.moving?17:4)),amp=q.moving?1:.35;
  H.two(k=>H.at(9.6,15+dig*k*3.4*amp,-.24,()=>{for(let i=-1;i<=1;i++)H.at(i*2.9,2,-i*.14,()=>H.O('M-1.5 -1L-.8 6.6Q0 8 .8 6.6L1.5 -1Z','#f4ecdc',K,1));H.V('M-5 -4Q-5.6 2.4 0 4Q5.6 2.4 5 -4Z','#ffb6c6','#b8586f',0,0,7,1.3)}));
  for(let i=0;i<14;i++){const a=i*T/14+.2,j=sin(t*(q.moving?15:3)+i*1.9)*1.6*amp,R=17+j,z=6.4+3*sd(i+2);H.at(cos(a)*R,sin(a)*R*.95-1,a*2+i,()=>H.V(`M${-z} ${-z*.3}L${-z*.2} ${-z}L${z*.9} ${-z*.5}L${z} ${z*.5}L${z*.1} ${z}L${-z*.8} ${z*.6}Z`,i%2?'#b87a48':'#8f5a34','#43230f',0,0,z*1.4,1.5))}
  H.ball(0,-1,15.4,'#c08450','#5a3018',1.6);for(let i=0;i<4;i++)H.at(0,-1,i*T/4+.5+.1*dig*amp,()=>H.O('M0 2L1.4 6.4L-.8 9.6L1 14',null,'#3a1c0c',1.9));
  H.D(0,15.6,3.4,'#ff8aa6',K,1.3);H.D(-1,16.4,.9,'#fff',null);
  for(const [a,b] of [[-6,-6],[5,-8],[7,3],[-8,4]])H.D(a,b,1.3,'#e0a870',null);ctx.restore()
 }

 // ------------------------------------------------------------------ Giro: yoyó de acero
 let yo=null;
 function yoSprite(){
  if(yo)return yo;yo=document.createElement('canvas');yo.width=yo.height=96;const g=yo.getContext('2d');g.translate(48,48);g.scale(2.6,2.6);g.lineJoin='round';const H=Horda.kit(g,'#e4ecf8','#4a5a7e');
  H.D(0,0,15,H.lit(-3,-4,17,'#e4ecf8','#4a5a7e'),K,1.8);H.D(0,0,11.4,null,'#8fa3c6',1);H.D(0,0,9.4,H.lit(-1,-2,10,'#3f7bff','#12256b'),K,1.2);
  for(let i=0;i<4;i++)H.at(0,0,i*PI/2,()=>H.O('M-2 -3.4L0 -8.6L2 -3.4Z','#8fdcff',null));H.D(0,0,3.2,H.lit(-.6,-.8,3.4,'#ffffff','#8494b4'),K,1);
  H.two(()=>{});H.L('M-11.6 -5Q-9 -10.6 -4 -12.4','#ffffff',2.2,.95);H.L('M11.6 5.4Q9.4 10 5 12','#ffffff',1.2,.5);return yo
 }
 function cord(x0,y0,x1,y1,bend,a=1){   // hilo con comba y brillo
  const mx=(x0+x1)/2-(y1-y0)*bend,my=(y0+y1)/2+(x1-x0)*bend;ctx.save();ctx.globalAlpha*=a;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(mx,my,x1,y1);ctx.strokeStyle='rgba(12,16,34,.7)';ctx.lineWidth=2.6;ctx.stroke();ctx.strokeStyle='#dff1ff';ctx.lineWidth=1.1;ctx.stroke();ctx.restore()
 }
 function yoyo(x,y,r,spin){
  ctx.save();ctx.fillStyle='rgba(6,3,14,.34)';ctx.beginPath();ctx.ellipse(x+3,y+r*.8,r*1.05,r*.55,0,0,T);ctx.fill();if(!low())Pulido.stamp('glow','#7fc4ff',x,y,r*2.1,.5);
  ctx.translate(x,y);ctx.save();ctx.rotate(spin);const s=r*2*96/78;ctx.drawImage(yoSprite(),-s/2,-s/2,s,s);ctx.restore();
  ctx.strokeStyle='#ffffff';ctx.lineCap='round';ctx.lineWidth=1.5;ctx.globalAlpha*=.75;for(const k of [0,PI]){ctx.beginPath();ctx.arc(0,0,r*1.22,spin*.7+k,spin*.7+k+.9);ctx.stroke()}ctx.restore()
 }
 // estela de giro: media luna que se afila hacia atrás
 function wake(x,y,R,a,len,w,c,al){
  ctx.save();ctx.globalAlpha*=al;ctx.fillStyle=c;ctx.beginPath();const n=14;for(let i=0;i<=n;i++){const u=i/n,q=a-len*u;ctx.lineTo(x+cos(q)*(R+w*(1-u)),y+sin(q)*(R+w*(1-u)))}for(let i=n;i>=0;i--){const u=i/n,q=a-len*u;ctx.lineTo(x+cos(q)*(R-w*(1-u)),y+sin(q)*(R-w*(1-u)))}ctx.fill();ctx.restore()
 }
 function orbit(q,cx,cy){
  const x=q.x-cx,y=q.y-cy,o=q.orbitYo,f=o.t<.5?o.t/.5:1;
  for(let k=0;k<2;k++){const a=o.ang+k*PI,X=x+cos(a)*85,Y=y+sin(a)*85;if(!low()){wake(x,y,85,a,1.9,10,'#2f6bff',.28*f);wake(x,y,85,a,1.3,5.4,'#8fdcff',.55*f);wake(x,y,85,a,.7,2.2,'#ffffff',.85*f)}cord(x+cos(a-.5)*13,y+sin(a-.5)*13,X,Y,.16,f);ctx.save();ctx.globalAlpha=f;yoyo(X,Y,11.5,game.t*26);ctx.restore()}
 }
 function yoShot(b,x,y){
  if(P){const s=b.side||1,hx=P.x-(b.x-x)+cos(P.angle+s*1.2)*12,hy=P.y-(b.y-y)+sin(P.angle+s*1.2)*12;cord(hx,hy,x,y,.1*s*sin(game.t*20+(b._id||0)))}
  const v=hypot(b.vx||0,b.vy||0);if(v>40&&!low()){const a=atan2(b.vy,b.vx),L=min(34,v*.055);ctx.save();ctx.translate(x,y);ctx.rotate(a);for(const [w,c,l,al] of [[b.r,'#2f6bff',1,.35],[b.r*.6,'#8fdcff',.75,.6]]){ctx.globalAlpha=al;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,-w);ctx.quadraticCurveTo(-L*l*.5,-w*.7,-L*l,0);ctx.quadraticCurveTo(-L*l*.5,w*.7,0,w);ctx.fill()}ctx.restore()}
  yoyo(x,y,b.r*1.12,game.t*30*(b.side||1))
 }
 function yoSlash(x,y,R,cur,f,fl){
  const ext=sin(min(1,f*1.4)*PI),al=min(1,(1-f)*2.5);ctx.globalAlpha=al;
  for(const off of [-.2,.2]){const a=cur+off,r=R*(.35+.65*ext),X=x+cos(a)*r,Y=y+sin(a)*r;if(!low()){wake(x,y,r,a,.8*(fl||1),7,'#2f6bff',.35);wake(x,y,r,a,.5*(fl||1),3.4,'#c9ecff',.7)}cord(x+cos(a)*10,y+sin(a)*10,X,Y,.12*(off>0?1:-1));yoyo(X,Y,8.6,f*46)}
 }

 // ------------------------------------------------------------------ Chef: sartén de hierro (mango hacia -X, centro del plato en 0,0; R = radio)
 function pan(R,hot=0){
  ctx.save();ctx.scale(R/16,R/16);ctx.lineJoin=ctx.lineCap='round';const H=Horda.kit(ctx,'#6d7690','#1c1f30');
  H.O('M-14 -2.6L-34 -3.4Q-39 0 -34 3.4L-14 2.6Z','#8f5636',K,1.8);H.L('M-17 -1L-33 -1.6','#ffffff',1.3,.4);H.D(-34,0,1.3,K,null);H.O('M-13 -3.6L-20 -2.8V2.8L-13 3.6Z','#4a5168',K,1.4);
  H.D(0,0,16,H.lit(-3,-4,19,'#7a84a0','#252a3e'),K,1.9);H.D(0,0,12.6,H.lit(2,3,15,'#4b5269','#171a29'),K,1.2);H.O('M9.6 -13L15 -13.4L13.4 -8.4Z','#5d667f',K,1.2);
  if(hot>0){H.glow(0,0,17,'#ff7a2a');H.D(0,0,8,`rgba(255,120,40,${.5*hot})`,null)}
  H.L('M-13.4 -5Q-10 -12.4 -2.6 -14','#ffffff',1.7,.85);H.L('M-8.6 6.4Q-3 11 4.6 9','#ffffff',1.2,.3);ctx.restore()
 }

 // ------------------------------------------------------------------ suelo: la luna del Lobo
 let lunaS=null;
 function lunaSprite(){
  if(lunaS)return lunaS;const c=lunaS=document.createElement('canvas');c.width=c.height=320;const g=c.getContext('2d');g.translate(160,160);
  const h=g.createRadialGradient(0,0,70,0,0,158);h.addColorStop(0,'rgba(190,160,255,.55)');h.addColorStop(.45,'rgba(150,130,255,.2)');h.addColorStop(1,'rgba(120,110,255,0)');g.fillStyle=h;g.fillRect(-160,-160,320,320);
  const m=g.createRadialGradient(-22,-26,8,0,0,100);m.addColorStop(0,'#fffef4');m.addColorStop(.6,'#dcd8ff');m.addColorStop(1,'#8f86dd');g.fillStyle=m;g.beginPath();g.arc(0,0,98,0,T);g.fill();
  g.save();g.clip();for(let i=0;i<19;i++){const a=sd(i)*T,d=sqrt(sd(i+30))*86,r=5+sd(i+60)*17,x=cos(a)*d,y=sin(a)*d;g.fillStyle='rgba(110,98,190,.34)';g.beginPath();g.arc(x,y,r,0,T);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.arc(x+r*.16,y+r*.2,r*.8,0,T);g.fill();g.strokeStyle='rgba(84,72,160,.34)';g.lineWidth=1.6;g.beginPath();g.arc(x,y,r,2.6,5);g.stroke()}g.restore();return c
 }
 const sqrt=Math.sqrt;
 function floor(cx,cy){
  for(const q of players)if(q.moon>0&&!q.dead&&q.skin&&!q.c.de){
   const left=q.moon,age=12-left,a=min(1,age*3)*min(1,left/.9),k=1-Math.pow(1-min(1,max(0,age)/.6),3),R=(58+3*sin(game.t*2.2))*k*1.63,x=q.x-cx,y=q.y-cy;
   ctx.save();ctx.translate(x,y);ctx.rotate(game.t*.1);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.5;ctx.drawImage(lunaSprite(),-R,-R,R*2,R*2);ctx.restore();
   if(low())continue;ctx.save();ctx.globalCompositeOperation='lighter';
   for(let i=0;i<12;i++){const u=fr(game.t*.32+sd(i)),b=sd(i+9)*T+game.t*.12,d=20+sd(i+3)*46;Pulido.stamp('glow',i%3?'#bfa4ff':'#f4f0ff',x+cos(b)*d,y+sin(b)*d-u*30,2.6+sd(i)*2,sin(PI*u)*a*.9)}
   ctx.restore()
  }
 }
 // ------------------------------------------------------------------ Medusa: el mob convertido en estatua de piedra
 const statues=new Map();
 const otra=[];   // fn(e) → true si ese enemigo es de mármol blanco y no de la piedra de Medusa
 const blanca=e=>otra.some(f=>f(e));
 function statue(sp,key,bl){   // el mismo dibujo del mob, en piedra veteada
  let c=statues.get(key);if(c)return c;const n=sp.cv.width;c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.drawImage(sp.cv,0,0);
  g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(0,0,n,n);g.globalCompositeOperation='screen';g.fillStyle='#23271f';g.fillRect(0,0,n,n);g.globalCompositeOperation='color-dodge';g.fillStyle='#4a5046';g.fillRect(0,0,n,n);g.globalCompositeOperation='multiply';g.fillStyle=bl?'#e6dccb':'#dfe6d2';g.fillRect(0,0,n,n);
  g.globalCompositeOperation='source-over';for(let i=0;i<70;i++){g.globalAlpha=.12+.2*sd(i+7);g.fillStyle=bl?(i%3?'#ffffff':'#b9b2a6'):i%4===0?'#6fae7c':i%2?'#eef2e2':'#4a5048';g.beginPath();g.arc(sd(i)*n,sd(i+90)*n,n*(.004+.013*sd(i+40)),0,T);g.fill()}
  g.globalAlpha=.3;g.strokeStyle=bl?'#8f8a86':'#39403a';g.lineWidth=n*.008;for(let i=0;i<7;i++){let x=sd(i+3)*n,y=sd(i+17)*n;g.beginPath();g.moveTo(x,y);for(let j=0;j<4;j++){x+=(sd(i*7+j)-.5)*n*.2;y+=(sd(i*9+j+4)-.5)*n*.2;g.lineTo(x,y)}g.stroke()}
  g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(sp.cv,0,0);if(statues.size>160)statues.clear();statues.set(key,c);return c
 }
 const isStone=e=>e.stoneT>game.t&&(!e.stoneF||e.frozen>0);
 function stoneBody(e,sp,r,key){   // va dentro del dibujo del mob (ya girado): la piedra avanza desde el lado de Medusa
  if(!isStone(e))return;const F=e._st||(e._st={t0:game.t,dur:e.stoneF?min(3,e.stoneT-game.t):e.stoneT-game.t,seed:(e.seed||1)*7+(e._id||0),n:0}),f=min(1,(game.t-F.t0)/.28),S=sp.S,bl=F.b??(F.b=blanca(e)),c=statue(sp,bl?key+'b':key,bl);
  if(f>=1){ctx.drawImage(c,-S/2,-S/2,S,S);return}
  const X=S/2-f*S;ctx.save();ctx.beginPath();ctx.moveTo(S/2,-S/2);for(let i=0;i<=8;i++)ctx.lineTo(X+(i%2?3:-3),-S/2+S*i/8);ctx.lineTo(S/2,S/2);ctx.clip();ctx.drawImage(c,-S/2,-S/2,S,S);ctx.restore();
  Pulido.stamp('glow',bl?'#ffe9a8':'#7dffb0',X,0,r*1.1,.8*(1-f))
 }
 function stone(e,x,y,r){   // encima: base de roca, brillo de piedra pulida, grietas y, al acabar, se hace pedazos. Devuelve true si se encarga del mob
  const F=e._st;if(!isStone(e)){if(!F)return false;e._st=null;e.stoneT=0;stoneBreak(e.x,e.y,r,F.b);return true}
  if(!F)return true;const u=game.t-F.t0,q=min(1,u/F.dur),left=F.dur-u;
  if(!F.n&&u>.26){F.n=1;if(!low())icePuff(e.x,e.y,r*2,.5,3,20,'190,205,180')}
  ctx.save();ctx.translate(x+(left<.3?sin(game.t*85)*1.6:0),y);ctx.lineCap=ctx.lineJoin='round';
  for(let i=0;i<6;i++){const a=PI*(.08+i*.168)+.12*sd(F.seed+i),z=r*(.13+.1*sd(F.seed+i))*min(1,u*5),d=r*1.16;ctx.fillStyle=K;ctx.beginPath();ctx.arc(cos(a)*d,sin(a)*d*.95+r*.12,z+1.3,0,T);ctx.fill();ctx.fillStyle=F.b?(i%3?'#d9d2c4':'#f3eee2'):i%3?'#8d9789':'#a9b3a2';ctx.beginPath();ctx.arc(cos(a)*d-z*.12,sin(a)*d*.95+r*.12-z*.14,z*.88,0,T);ctx.fill()}
  const cr=min(1,max(0,(q-.45)/.5));if(cr>0)for(const [w,c] of [[2.8,'#20261f'],[1,F.b?'#ffd76a':'#8dffb8']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.globalAlpha=w>2?.85:.55+.4*sin(game.t*14);ctx.beginPath();for(let i=0;i<5;i++){const a=sd(F.seed+i*3)*T,L=r*(1+.3*sd(i))*min(1,max(0,cr*1.5-i*.12));if(L<=0)continue;const b=a+(sd(F.seed+i)-.5)*.9;ctx.moveTo(0,0);ctx.lineTo(cos(b)*L*.5,sin(b)*L*.5);ctx.lineTo(cos(a)*L,sin(a)*L)}ctx.stroke()}
  ctx.restore();return true
 }
 const ROCK=[['#aeb8a6','#4c554b'],['#8d9789','#363d36'],['#c7d0bd','#5e685c']],MARM=[['#f6f1e6','#a79f92'],['#e2dbce','#857d72'],['#ffffff','#bdb5a8']];
 function stoneBreak(x,y,r,bl){const ROC=bl?MARM:ROCK;
  const n=IFX.length;iceShards(x,y,8,{sp0:90,sp1:250,vz0:160,vz1:360,s0:r*.2,s1:r*.42,r0:r*.6});iceShards(x,y,8,{sp0:110,sp1:300,vz0:120,vz1:280,s0:2.2,s1:4.4});
  for(let i=max(0,n-1);i<IFX.length;i++){const o=IFX[i];if(o.t===0&&o.k==='shard'){o.c1=ROC[i%3][0];o.c2=ROC[i%3][1]}}
  burst(x,y,bl?'#efe8da':'#b9c4ae',7,150,4);if(game.t-(stoneBreak.t||0)>.08){stoneBreak.t=game.t;sfx('slam')}
 }
 return {lobo,topo,mound,yoyo,yoShot,yoSlash,orbit,cord,wake,pan,floor,isStone,stoneBody,stone,otra}
})();
