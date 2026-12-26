'use strict';
// Pulido: acabado común del combate (22-12-2026). Solo aspecto: no toca daños, recargas, posiciones ni el azar de la partida.
//  · pose / flash: el mob se aplasta hacia donde lo golpean y destella un instante (antes se quedaba blanco)
//  · die: al morir se parte en trozos de su propio dibujo, con una nube de su color
//  · booms: explosiones con volumen (bolas de fuego con contorno, humo, ascuas, cascotes, luz y quemadura en el suelo)
//  · particles / rings / bolts / ebullet: chispas con estela, ondas con cuerpo, rayos con ramas y balas enemigas legibles
//  · num / texts: los golpes seguidos sobre un mob se suman en un solo número
//  · shake: temblor suave · body / steps: inercia, zancada y polvo de los personajes
// Se dibuja leyendo rings (r.boom) y e.flash, así que el invitado del online lo ve igual.
const Pulido=(()=>{
 const {sin,cos,PI,abs,min,max,hypot,exp,floor,round,atan2}=Math,T=PI*2,INK='#140c1c';
 const sat=x=>x<0?0:x>1?1:x,fr=x=>x-floor(x),sd=n=>fr(sin(n*12.9898+4.137)*43758.5453);
 const calm=matchMedia('(prefers-reduced-motion: reduce)');
 let world=null,few=false,low=false,booms=[],shards=[],puffs=[],glints=[],zaps=[],seen=new WeakSet(),mobs=new WeakMap(),bodies=new WeakMap(),alive=new Map(),lane=0;
 const now=()=>game.t;

 // ------------------------------------------------------------------ color y sprites teñidos
 const rgbs=new Map(),ramps=new Map(),sprites=new Map();
 function rgb(c){
  let v=rgbs.get(c);if(v)return v;
  const g=rgb.g||(rgb.g=document.createElement('canvas').getContext('2d'));
  g.fillStyle='#fb923c';try{g.fillStyle=c}catch(_){}
  const s=g.fillStyle;
  v=s[0]==='#'?[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)):s.match(/[\d.]+/g).slice(0,3).map(Number);
  if(rgbs.size>400)rgbs.clear();rgbs.set(c,v);return v
 }
 function mix(a,b,k){const x=rgb(a),y=rgb(b);return 'rgb('+x.map((n,i)=>round(n+(y[i]-n)*k)).join(',')+')'}
 function ramp(c){
  let r=ramps.get(c);if(r)return r;
  const [R,G,B]=rgb(c),l=(R*.3+G*.59+B*.11)/255,warm=R>G&&G>B*1.1&&R>170,m=l>.86?mix(c,'#7d86a8',.3):c;
  r={mid:m,light:mix(m,warm?'#ffe89a':'#ffffff',.55),deep:mix(m,warm?'#7a1022':'#1a1140',.5),smoke:mix('#4a4355',m,.16),smokeL:mix('#8b8496',m,.2),hot:warm?'#fff6cf':'#ffffff',warm};
  if(ramps.size>200)ramps.clear();ramps.set(c,r);return r
 }
 const shapes={
  glow(g){const a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'rgba(0,0,0,1)');a.addColorStop(.22,'rgba(0,0,0,.62)');a.addColorStop(.55,'rgba(0,0,0,.2)');a.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=a;g.fillRect(0,0,128,128)},
  // onda: frente fino y brillante con un cuerpo que se apaga hacia dentro
  wave(g){const a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'rgba(0,0,0,0)');a.addColorStop(.52,'rgba(0,0,0,0)');a.addColorStop(.8,'rgba(0,0,0,.16)');a.addColorStop(.915,'rgba(0,0,0,.6)');a.addColorStop(.945,'rgba(0,0,0,1)');a.addColorStop(.97,'rgba(0,0,0,.35)');a.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=a;g.fillRect(0,0,128,128)},
  // quemadura: mancha con dedos irregulares
  burn(g){g.translate(64,64);
   for(let i=0;i<26;i++){const a=i*T/26+sd(i)*.2,l=30+sd(i+40)*32,w=3+sd(i+9)*5;g.globalAlpha=.34;g.beginPath();g.moveTo(cos(a+1.57)*w,sin(a+1.57)*w);g.lineTo(cos(a)*l,sin(a)*l);g.lineTo(cos(a-1.57)*w,sin(a-1.57)*w);g.fill()}
   const a=g.createRadialGradient(0,0,0,0,0,46);a.addColorStop(0,'rgba(0,0,0,.9)');a.addColorStop(.5,'rgba(0,0,0,.55)');a.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=1;g.fillStyle=a;g.beginPath();g.arc(0,0,46,0,T);g.fill()}
 };
 function sprite(kind,c){
  const k=kind+c;let s=sprites.get(k);
  if(s)return s;
  s=document.createElement('canvas');s.width=s.height=128;
  const g=s.getContext('2d');g.save();shapes[kind](g);g.restore();
  g.globalAlpha=1;g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,128,128);
  if(sprites.size>=150)sprites.delete(sprites.keys().next().value);
  if(kind==='glow')s._luz=c;   // de grande lleva cuerpo de color (luces.js)
  sprites.set(k,s);return s
 }
 function stamp(kind,c,x,y,rx,o,ry=rx){if(o<.01||rx<=0)return;ctx.globalAlpha=sat(o);ctx.drawImage(sprite(kind,c),x-rx,y-ry,rx*2,ry*2)}
 const inside=(x,y,p)=>x>-p&&y>-p&&x<VW+p&&y<VH+p;

 // ------------------------------------------------------------------ comienzo del fotograma
 function begin(){
  Estallidos.nuevo();Posturas.visto();
  if(world!==game){world=game;booms=[];shards=[];puffs=[];glints=[];zaps=[];alive=new Map();mobs=new WeakMap();bodies=new WeakMap()}
  low=OPT.fx==='bajo';few=low||!!autoFew||OPT.fx!=='alto'||MOBILE;
  for(const r of rings)if(r.boom&&!seen.has(r)){seen.add(r);boom(r.x,r.y,r.max,r.color,r.boom-1)}
  if(!low)for(const b of bolts)if(!seen.has(b)){seen.add(b);const p=b.pts&&b.pts[b.pts.length-1];if(p&&!b.needle&&zaps.length<12)zaps.push({x:p.x,y:p.y,t:now(),life:.46,c:b.gold?'#ffb305':b.red||b.dark?'#ef4444':Rayos.Z[b.w]?.c||'#6db4ff',n:Rayos.Z[b.w]?.n,s:floor(p.x*3+p.y)%991})}
  if(state==='netguest'&&!low){   // el invitado no ejecuta killEnemy: ve morir a los que desaparecen con poca vida
   const live=new Set(enemies);
   for(const [e,p] of alive)if(!live.has(e)&&p<.45)die(e);
   alive=new Map();for(const e of enemies)if(!e.dead&&!e.vsQ)alive.set(e,e.hp/(e.maxHp||1))
  }
 }
 function shake(sh){
  if(!(sh>0))return [0,0];
  const t=performance.now()/1000,k=(calm.matches?.25:.82)*min(sh,22);
  return [k*(sin(t*83)+.55*sin(t*137+1.7))/1.4,k*(sin(t*97+.8)+.55*sin(t*151+2.9))/1.4]
 }

 // ------------------------------------------------------------------ mobs: reacción al golpe, destello y muerte
 function mob(e){
  let m=mobs.get(e);
  if(!m){m={hit:-9,on:false,a:0,born:now()};mobs.set(e,m)}
  if(e.flash>0){
   if(!m.on&&now()-m.hit>.1){const q=nearestPlayer(e.x,e.y)||P;m.hit=now();m.a=atan2(e.y-q.y,e.x-q.x)}
   m.on=true
  }else m.on=false;
  return m
 }
 // Deja el lienzo transformado alrededor del mob. Quien la llama hace el restore si devuelve true.
 function pose(e,x,y){
  if(low||e.frozen>0)return false;
  const m=mob(e),u=now()-m.hit,b=now()-m.born,boss=e.type==='jefe',grow=!boss&&!e.dummy&&b<.34&&b>=0;
  if(!(u<.34)&&!grow)return false;
  ctx.save();ctx.translate(x,y);
  if(u<.34&&u>=0){
   const w=boss?.3:e.type==='tanque'||e.type==='golem'?.6:1,k=exp(-u*11)*cos(u*27)*w,d=exp(-u*15)*4.5*w;
   ctx.translate(cos(m.a)*d,sin(m.a)*d);ctx.rotate(m.a);ctx.scale(1-.2*k,1+.17*k);ctx.rotate(-m.a)
  }
  if(grow){const f=b/.34,s=max(.05,1+2.2*(f-1)**3+1.2*(f-1)**2);ctx.scale(s,s)}
  ctx.translate(-x,-y);return true
 }
 function flash(e){
  if(low)return e.flash>0?.6:0;
  const u=now()-mob(e).hit;
  return u>=0&&u<.12?.82*(1-u/.12):e.flash>0?.12:0
 }
 // Barra de vida: la parte que acabas de quitar se queda clara un instante y luego cae.
 function bar(e,x,y){
  const m=mob(e),p=max(0,e.hp/e.maxHp),w=max(22,e.r*2),h=4,bx=x-w/2,by=y-e.r-12,t=now();
  if(m.hp===undefined||p>m.hp)m.hp=p;
  if(t-m.hit>.16)m.hp=max(p,m.hp-min(.1,t-(m.bt||t))*1.9);m.bt=t;
  ctx.fillStyle=INK;ctx.globalAlpha=.85;ctx.beginPath();ctx.roundRect(bx-1.8,by-1.8,w+3.6,h+3.6,3.6);ctx.fill();ctx.globalAlpha=1;
  if(m.hp>p+.01){ctx.fillStyle='#fff0c9';ctx.beginPath();ctx.roundRect(bx,by,w*m.hp,h,2);ctx.fill()}
  if(p>0){ctx.fillStyle=e.elite?'#f5a81c':'#d92f45';ctx.beginPath();ctx.roundRect(bx,by,max(2.5,w*p),h,2);ctx.fill();ctx.fillStyle=e.elite?'#ffe07a':'#ff7f82';ctx.fillRect(bx+1,by+.6,max(0,w*p-2),1.3)}
 }
 const cuts=new Map();
 function pieces(type,r){
  const k=type+'|'+round(r);let L=cuts.get(k);if(L)return L;
  const sp=enemySprite(type,r,false),W=sp.cv.width,n=r>24?7:5;L=[];
  for(let i=0;i<n;i++){
   // cada trozo se recorta a su caja, con el centro de giro en su mitad: pintar muchos sale barato
   const a=i*T/n+.3,b=a+T/n,h=W/2,R=r*1.55*W/sp.S,P=[[cos(a*3)*W*.03,sin(a*5)*W*.03],[cos(a)*R,sin(a)*R],[cos((a+b)/2)*R*1.12,sin((a+b)/2)*R*1.12],[cos(b)*R,sin(b)*R]];
   const x0=min(...P.map(q=>q[0])),x1=max(...P.map(q=>q[0])),y0=min(...P.map(q=>q[1])),y1=max(...P.map(q=>q[1])),c=document.createElement('canvas');
   c.width=Math.ceil(x1-x0);c.height=Math.ceil(y1-y0);const g=c.getContext('2d');g.translate(-x0,-y0);
   g.beginPath();P.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.clip();g.drawImage(sp.cv,-h,-h);
   const k=sp.S/W;L.push({cv:c,w:c.width*k,h:c.height*k,S:sp.S,ox:(x0+x1)/2*k,oy:(y0+y1)/2*k,a:(a+b)/2})
  }
  if(cuts.size>90)cuts.clear();cuts.set(k,L);return L
 }
 function die(e){
  if(low||!e.t||e.dhc!==undefined||e.dhBoss)return;
  const q=nearestPlayer(e.x,e.y)||P,a=q?atan2(e.y-q.y,e.x-q.x):0,boss=e.type==='jefe';
  if(boss){
   const R=e.r*2.1;
   for(let i=0;i<7;i++)booms.push({x:e.x+cos(i*2.4)*e.r*(i?.9:0),y:e.y+sin(i*2.4)*e.r*(i?.9:0),R:i?R*.62:R,c:i%2?e.t.color:'#ffb547',t:now()+(i?.1*i:.62),life:.85,s:i*7+1});
   glints.push({x:e.x,y:e.y,t:now(),life:1.25,c:e.t.color,r:e.r*5.2});return
  }
  if(!inside(e.x-cam.x,e.y-cam.y,80))return;
  if(puffs.length<70)puffs.push({x:e.x,y:e.y,r:e.r*1.18,c:e.t.color,t:now(),life:.36,s:floor(e.x*3+e.y)});
  if(shards.length>(few?60:150))return;
  const L=pieces(Horda.tono(e),e.r),look=q?atan2(q.y-e.y,q.x-e.x):0,ghost=false;
  for(let i=0;i<L.length;i++){
   if(few&&i%2)continue;
   const p=L[i],s=sd(e.x+e.y+i*17),d=(ghost?PI/2:look)+p.a;
   shards.push({p,x:e.x,y:e.y,a:ghost?PI/2:look,vx:cos(d)*(90+90*s)+cos(a)*190,vy:sin(d)*(90+90*s)+sin(a)*190,w:(s-.5)*17,h:10+s*20,t:now(),life:.46+s*.26})
  }
 }
 function drawShards(cx,cy){
  for(let i=shards.length-1;i>=0;i--){
   const s=shards[i],u=now()-s.t,f=u/s.life;
   if(f>=1||f<0){shards[i]=shards[shards.length-1];shards.pop();continue}
   const k=(1-exp(-4.2*u))/4.2,x=s.x+s.vx*k-cx,y=s.y+s.vy*k-cy,z=abs(sin(PI*min(1,f*1.35)))*s.h,q=1-sat((f-.62)/.38);
   const p=s.p,ca=cos(s.a),sa=sin(s.a),px=x+(p.ox*ca-p.oy*sa)*q,py=y+(p.ox*sa+p.oy*ca)*q;
   ctx.globalAlpha=.32*q;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(px,py+7,p.S*.15*q,p.S*.075*q,0,0,T);ctx.fill();
   ctx.globalAlpha=1;ctx.save();ctx.translate(px,py-z);ctx.rotate(s.a+s.w*u);ctx.drawImage(p.cv,-p.w*q/2,-p.h*q/2,p.w*q,p.h*q);ctx.restore()
  }
  ctx.globalAlpha=1
 }

 // ------------------------------------------------------------------ nubes y explosiones con volumen
 // Cuatro pasadas sobre las mismas bolas (contorno, cuerpo, luz, corazón): se funden en una sola nube con borde.
 function cloud(B,ink,body,light,hot,o){
  const pass=(c,g,k,dx,dy)=>{ctx.fillStyle=c;ctx.beginPath();for(const b of B){const r=b[2]*k+g;if(r>.4){ctx.moveTo(b[0]+b[2]*dx+r,b[1]+b[2]*dy);ctx.arc(b[0]+b[2]*dx,b[1]+b[2]*dy,r,0,T)}}ctx.fill()};
  ctx.globalAlpha=o;
  pass(ink,2.3,1,0,0);pass(body,0,1,0,0);if(light)pass(light,0,.66,-.17,-.2);if(hot)pass(hot,0,.36,-.1,-.12)
 }
 function lobes(B,x,y,r,a,s){
  if(r<.5)return;
  B.push([x,y,r],[x+cos(a)*r*.8,y+sin(a)*r*.8,r*(.55+.2*s)],[x+cos(a+2.2)*r*.75,y+sin(a+2.2)*r*.75,r*(.7-.22*s)])
 }
 function boom(x,y,R,c,m){
  if(low||!(R>=22))return;
  if(booms.length>=(few?9:18)){const i=booms.findIndex(b=>now()-b.t>b.life);if(i<0)return;booms.splice(i,1)}
  R=min(R,420);booms.push({x,y,R,c:c||'#fb923c',m:(m||0)%40,q:floor((m||0)/40),t:now(),life:(m%40?.6:.52)+min(.4,R/520),s:floor(x*1.7+y*.9)%997})
 }
 function boomFloor(cx,cy){
  for(let i=booms.length-1;i>=0;i--){
   const b=booms[i],u=now()-b.t;
   if(u>b.life+1.7||u<-3){booms.splice(i,1);continue}
   if(u<0)continue;
   const x=b.x-cx,y=b.y-cy;if(!inside(x,y,b.R+60))continue;
   if(b.m){ctx.save();ctx.translate(x,y);Estallidos.suelo(b,u);ctx.restore();continue}
   stamp('burn','#0b0710',x,y,b.R*.78,.6*sat(u*14)*(1-sat((u-b.life*.6)/(1.7))),b.R*.7);
   const f=u/b.life;
   if(f<1){ctx.globalCompositeOperation='lighter';stamp('glow',ramp(b.c).mid,x,y,b.R*(1.7+.5*f),.62*(1-f)**2);ctx.globalCompositeOperation='source-over'}
  }
  for(const z of zaps){
   const f=(now()-z.t)/z.life;if(f<0||f>=1)continue;const x=z.x-cx,y=z.y-cy;if(!inside(x,y,90))continue;
   stamp('burn','#0b0710',x,y,34,.6*(1-f*f),28);ctx.save();ctx.globalCompositeOperation='lighter';stamp('glow',z.c,x,y,86*(1-f*.4),.75*(1-f)**1.5,62);ctx.lineCap=ctx.lineJoin='round';
   const k=floor(f*11);ctx.beginPath();
   for(let i=0;i<(few?3:6);i++){const a=i*T/6+sd(z.s+i)+k*.21,l=(24+40*sd(z.s+i*3))*(.4+f);ctx.moveTo(x+cos(a)*8,y+sin(a)*6);for(let j=1;j<=4;j++){const d=8+l*j/4,w=(sd(z.s+i*9+j+k*5)-.5)*.6;ctx.lineTo(x+cos(a+w)*d,y+sin(a+w)*d*.8)}}
   ctx.globalAlpha=1-f*.8;ctx.strokeStyle=z.c;ctx.lineWidth=5;ctx.stroke();ctx.globalAlpha=1-f;ctx.strokeStyle=z.n||'#fff';ctx.lineWidth=1.3;ctx.stroke();ctx.restore()
  }
  zaps=zaps.filter(z=>now()-z.t<z.life);ctx.globalAlpha=1
 }
 function boomAir(cx,cy){
  for(const p of puffs){
   const f=(now()-p.t)/p.life;if(f<0||f>=1)continue;
   const x=p.x-cx,y=p.y-cy,m=ramp(p.c);
   stamp('glow',m.smokeL,x,y-f*8,p.r*(1.1+f),.4*sin(PI*f));
   Volumen.pon('polvo',Volumen.humo(m.smoke,mix(m.smoke,m.smokeL,.6),mix(m.smokeL,m.light,.35),m),.12+f*.84,x,y-f*5,p.r*1.05,p.s,1)
  }
  puffs=puffs.filter(p=>now()-p.t<p.life);
  for(const b of booms){
   const u=now()-b.t,f=u/b.life;if(f<0||f>=1)continue;
   const x=b.x-cx,y=b.y-cy,R=b.R;if(!inside(x,y,R+60))continue;
   if(b.m){ctx.save();ctx.translate(x,y);Estallidos.aire(b,u,f);ctx.restore();continue}   // cada materia con su dibujo (estallidos.js)
   // Las enormes (ultis) llevan además un anillo de humo y brasas que corre por el suelo: la bola no crece con ellas, así se ve lo que hay debajo.
   const g=sat((R-120)/150),rb=R*(1-.42*g),m=ramp(b.c),to=Volumen.fuego(m);
   if(g>0)Volumen.pon('polvo',to,f*.94,x,y,R*1.12,b.s,.95*g);
   Volumen.pon('bola',to,.04+f*.94,x,y-f*rb*.1,rb*1.12,b.s*1.7,1);
   // cascotes con sombra
   if(!few&&R>50)for(let i=0;i<6;i++){
    const s=sd(b.s+i*11.3),a=i*T/6+s*2,d=R*(.3+1.05*(1-exp(-3.4*f)))*(.65+.5*s),z=sin(PI*sat(f*1.15))*R*.36*(.5+s),w=2.6+s*3.6,q=1-sat((f-.75)*4),px=x+cos(a)*d,py=y+sin(a)*d;
    ctx.globalAlpha=.35*q;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(px,py+4,w*1.2,w*.6,0,0,T);ctx.fill();
    ctx.globalAlpha=q;ctx.save();ctx.translate(px,py-z);ctx.rotate(a+f*13*(s-.5));ctx.fillStyle=m.smoke;ctx.beginPath();ctx.moveTo(-w-.6,w*.6);ctx.lineTo(-w*.3,-w-.6);ctx.lineTo(w+.6,-w*.2);ctx.lineTo(w*.5,w+.6);ctx.closePath();ctx.fill();
    ctx.fillStyle=m.smokeL;ctx.beginPath();ctx.moveTo(-w*.7,w*.3);ctx.lineTo(-w*.2,-w*.8);ctx.lineTo(w*.6,-w*.2);ctx.closePath();ctx.fill();ctx.restore()
   }
   ctx.globalCompositeOperation='lighter';
   if(f<.22){const k=1-f/.22;stamp('glow',m.light,x,y,R*(.75+f*2)*(1-.25*g),k*(.95-.4*g));spikes(x,y,R*(.8+f*2.4),few?5:9,b.s,m.hot,k)}
   ctx.lineCap='round';
   for(let i=0;i<(few?6:min(22,8+R/14));i++){   // ascuas que frenan
    const s=sd(b.s+i*2.9+3),a=sd(b.s+i*8.1)*T,v=1-exp(-4*f),d=R*(.2+1.25*v)*(.45+.75*s),l=R*.34*(1-f)**2*(.4+s),q=sat((1-f)*1.6);
    ctx.globalAlpha=q;ctx.strokeStyle=i%3?m.light:m.hot;ctx.lineWidth=(1+1.8*s)*(1-f*.6);ctx.beginPath();ctx.moveTo(x+cos(a)*d,y+sin(a)*d);ctx.lineTo(x+cos(a)*max(0,d-l),y+sin(a)*max(0,d-l));ctx.stroke()
   }
   ctx.globalCompositeOperation='source-over'
  }
  for(const b of booms){const f=(now()-b.t)/b.life;if(!b.q||f<0||f>=1||!inside(b.x-cx,b.y-cy,b.R+60))continue;ctx.save();ctx.globalCompositeOperation='source-over';ctx.translate(b.x-cx,b.y-cy);Estallidos.sello(b,f);ctx.restore()}   // lo que salta de la explosión de cada personaje (sellos.js)
  for(const g of glints){   // jefe derrotado: haces de luz que giran
   const f=(now()-g.t)/g.life;if(f<0||f>=1)continue;
   const x=g.x-cx,y=g.y-cy,o=sin(PI*f);ctx.globalCompositeOperation='lighter';
   for(let i=0;i<14;i++){const a=i*T/14+f*(i%2?.9:-.5),w=.05+.06*sd(i),l=g.r*(.55+.45*sd(i+4))*sat(f*4);
    ctx.globalAlpha=o*.5;ctx.fillStyle=i%3?ramp(g.c).light:'#fff3c4';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+cos(a-w)*l,y+sin(a-w)*l);ctx.lineTo(x+cos(a+w)*l,y+sin(a+w)*l);ctx.fill()}
   stamp('glow','#ffffff',x,y,g.r*.34,o);ctx.globalCompositeOperation='source-over'
  }
  glints=glints.filter(g=>now()-g.t<g.life);ctx.globalAlpha=1
 }
 function spikes(x,y,r,n,s,c,o){
  ctx.globalAlpha=sat(o);ctx.fillStyle=c;ctx.beginPath();
  for(let i=0;i<n;i++){const a=i*T/n+sd(s+i),l=r*(.55+.45*sd(s+i*4)),w=r*.045;ctx.moveTo(x-sin(a)*w,y+cos(a)*w);ctx.lineTo(x+cos(a)*l,y+sin(a)*l);ctx.lineTo(x+sin(a)*w,y-cos(a)*w)}
  ctx.fill()
 }
 // Estrella de impacto con contorno: se lee sobre cualquier fondo sin tapar al mob.
 function pow(x,y,r,a,c,h,o,s){
  const star=(k,col)=>{ctx.fillStyle=col;ctx.beginPath();for(let i=0;i<14;i++){const b=a+i*PI/7,l=r*k*(i%2?.4:.78+.34*sd(s+i));ctx.lineTo(x+cos(b)*l,y+sin(b)*l)}ctx.closePath();ctx.fill()};
  ctx.globalAlpha=sat(o);ctx.globalAlpha=sat(o)*.8;star(1.14,mix(c,'#3a1220',.5));ctx.globalAlpha=sat(o);star(1,c);star(.62,h)
 }

 // ------------------------------------------------------------------ luz en el suelo
 function floorLight(cx,cy){
  if(low)return;
  boomFloor(cx,cy);
  ctx.save();ctx.globalCompositeOperation='lighter';
  let n=few?18:55;
  for(const b of ebullets){const x=b.x-cx,y=b.y-cy;if(n<=0)break;if(!inside(x,y,20))continue;n--;stamp('glow',b.color||'#fb7185',x,y+4,30+b.r*2.4,.24)}
  for(const b of bullets){const x=b.x-cx,y=b.y-cy;if(n<=0)break;if(b.invis||!inside(x,y,20))continue;n--;stamp('glow',b.color||'#ffffff',x,y+5,26+min(40,(b.r||4)*4),.22)}
  ctx.restore()
 }

 // ------------------------------------------------------------------ chispas, ondas, rayos y balas enemigas
 function particlesDraw(cx,cy){
  ctx.lineCap='round';
  for(const p of particles){
   const x=p.x-cx,y=p.y-cy;if(x<-30||y<-30||x>VW+30||y>VH+30)continue;
   const f=max(0,1-p.t/p.life),v=hypot(p.vx||0,p.vy||0),s=p.size*(.5+.5*f);
   if(p.size>5.5||v<26){stamp('glow',p.color,x,y,s*(p.size>5.5?1.25:1.7),f);if(s>1.6){ctx.globalAlpha=f*.8;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,s*.24,0,T);ctx.fill()}continue}
   const k=min(26,3+v*.06)*(.35+.65*f)/v;
   ctx.globalAlpha=f;ctx.strokeStyle=p.color;ctx.lineWidth=s*.72;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-p.vx*k,y-p.vy*k);ctx.stroke();
   if(!few&&s>2){ctx.globalAlpha=f*.85;ctx.strokeStyle='#fff';ctx.lineWidth=s*.26;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-p.vx*k*.45,y-p.vy*k*.45);ctx.stroke()}
  }
 }
 function ringsDraw(cx,cy){
  for(const r of rings){
   const f=max(0,1-r.t/r.life),x=r.x-cx,y=r.y-cy;if(r.r<1||!inside(x,y,r.r+20)||r.boom>1&&!low)continue;
   if(r.r>900){ctx.globalAlpha=f*.8;ctx.strokeStyle=r.color;ctx.lineWidth=3+7*f;ctx.beginPath();ctx.arc(x,y,r.r,0,T);ctx.stroke();continue}
   if(r.r>30)Luces.onda(x,y,r.r,r.life<1.2?12:6,r.color,f*.95,r.x%6);
   else{stamp('wave',r.color,x,y,r.r/.945,f*.95);if(r.r>16){ctx.globalAlpha=f*.7;ctx.strokeStyle='#fff';ctx.lineWidth=.6+2*f;ctx.beginPath();ctx.arc(x,y,r.r,0,T);ctx.stroke()}}
  }
 }
 function boltsDraw(cx,cy){
  ctx.save();ctx.lineJoin=ctx.lineCap='round';
  for(const b of bolts){
   if(Rayos.bolt(b,cx,cy))continue;
   const o=max(0,1-b.t/b.life)*(floor(b.t*42)%3===1?.6:1),A=b.pts;if(!A||A.length<2)continue;
   const col=b.gold?'#ffb305':b.red?'#ef4444':b.needle?'#f04b5b':b.dark?'#dc2626':'#6db4ff',e=A[A.length-1];
   const line=()=>{ctx.beginPath();A.forEach((p,i)=>i?ctx.lineTo(p.x-cx,p.y-cy):ctx.moveTo(p.x-cx,p.y-cy))};
   ctx.globalCompositeOperation='lighter';ctx.strokeStyle=col;
   ctx.globalAlpha=o*.2;ctx.lineWidth=b.needle?9:20;line();ctx.stroke();ctx.globalAlpha=o*.6;ctx.lineWidth=b.needle?4:8;ctx.stroke();
   if(!few&&!b.needle){   // ramas
    ctx.globalAlpha=o*.75;ctx.lineWidth=2;ctx.beginPath();
    for(let i=1;i<A.length-1;i+=2){const p=A[i],s=sd(p.x+p.y),n=A[i+1],a=atan2(n.y-p.y,n.x-p.x)+(s>.5?1:-1)*(.5+s*.5),l=16+s*30;
     ctx.moveTo(p.x-cx,p.y-cy);ctx.lineTo(p.x-cx+cos(a)*l*.5+4*s,p.y-cy+sin(a)*l*.5);ctx.lineTo(p.x-cx+cos(a+.4)*l,p.y-cy+sin(a+.4)*l)}
    ctx.stroke()
   }
   if(b.dark)ctx.globalCompositeOperation='source-over';
   ctx.globalAlpha=o;ctx.strokeStyle=b.dark?'#05010a':'#fff';ctx.lineWidth=b.needle?1.8:3;line();ctx.stroke();
   ctx.globalCompositeOperation='lighter';stamp('glow',col,e.x-cx,e.y-cy,b.needle?14:34,o);if(!b.needle)spikes(e.x-cx,e.y-cy,24,6,floor(e.x),'#fff',o)
  }
  ctx.restore();ctx.globalAlpha=1
 }
 // Formas propias de los disparos enemigos: color|radio dice quién dispara (y ya viaja en el online). Punta hacia +X, radio 1 = 16 px.
 const forms={
  hielo(H){H.O('M22 0L4 -9L-15 -5L-9 0L-15 5L4 9Z','#7dd3fc','#150d20',2.6);H.O('M22 0L4 -9L-15 -5L-9 0Z','#d9f6ff',null);H.O('M22 0L4 -9L2 0Z','#ffffff',null);H.L('M-9 0H20','#ffffff',1.2,.7)},
  roca(H){H.V('M14 -4L7 -14L-6 -13L-14 -4L-12 8L-2 14L10 11L15 3Z','#d2ccd6','#5d5468',0,0,16,2.6);H.L('M-6 -13L-1 -3L-12 8M-1 -3L10 11M-1 -3L14 -4','#3a3344',1.5,.55);H.O('M7 -14L-1 -3L-6 -13Z','#ffffff66',null)},
  terron(H){H.V('M13 -5L6 -14L-7 -12L-15 -2L-10 10L2 14L12 9L15 2Z','#d68a3a','#5a2c18',0,0,16,2.6);H.D(-4,-3,2.6,'#7a3f1e',null);H.D(5,4,2,'#7a3f1e',null);H.D(4,-7,1.6,'#ffd08a',null);H.L('M-9 4L-3 7','#ffd08a',1.6,.6)},
  acido(H){H.O('M15 0Q14 13 0 14Q-8 13 -13 6Q-22 5 -25 0Q-20 -3 -14 -5Q-9 -13 0 -14Q14 -13 15 0Z','#8fd62f','#150d20',2.6);H.D(2,0,10.5,H.lit(3,-2,11,'#e6ff8a','#8fd62f'),null);H.D(6,-5,3,'#ffffff',null);H.D(-3,5,2.4,'#5c9c1a',null);H.D(5,6,1.5,'#5c9c1a',null)},
  // La gema del Guardián, el pedrusco al rojo de la Bestia, los ojos del Ojo, el cuarzo de la Torre y las púas del erizo de fuego
  gema(H){H.O('M-34 0Q-18 -8 -8 -7L-8 7Q-18 8 -34 0Z','#f7b5ff',null);H.O('M19 0L8 -12H-6L-15 0L-6 12H8Z','#c026d3','#26062e',2.6);H.O('M8 -12H-6L-3 -5H5Z','#f5a8ff',null);H.O('M-6 -12L-15 0H-6L-3 -5Z','#fbd3ff',null);H.O('M8 -12L19 0H9L5 -5Z','#e45cf2',null);H.O('M-3 -5H5L9 0L5 5H-3L-6 0Z','#ea7cf6',null);H.O('M19 0H9L5 5L8 12Z','#8d15a0',null);H.O('M-6 12H8L5 5H-3Z','#6f0f80',null);H.L('M-3 -5H5L9 0L5 5H-3L-6 0ZM-3 -5L-6 -12M5 -5L8 -12M9 0H19M-6 0H-15M5 5L8 12M-3 5L-6 12','#ffe3ff',.9,.6);H.O('M-5 -9L1 -10L-2 -6Z','#ffffff',null)},
  esquirla(H){H.O('M-30 0Q-16 -6 -6 -5L-6 5Q-16 6 -30 0Z','#f7b5ff',null);H.O('M21 0L4 -8L-14 -5L-9 0L-14 5L4 8Z','#c93fdc','#26062e',2.6);H.O('M21 0L4 -8L-14 -5L-9 0Z','#f7b0ff',null);H.O('M21 0L4 -8L1 0Z','#ffe6ff',null);H.L('M-9 0H20','#ffffff',1.1,.7)},
  ascua(H){H.V('M14 -5L6 -14L-7 -12L-15 -3L-11 9L1 14L12 9L16 2Z','#7a5a4c','#33201f',0,0,16,2.6);H.O('M6 -14L-7 -12L-3 -5Z','#a98772',null);H.L('M-15 -3L-5 -1L-1 5L1 14M-5 -1L-3 -8L-7 -12M-1 5L8 2L16 2M8 2L6 -6L14 -5','#c2320a',4);H.L('M-15 -3L-5 -1L-1 5L1 14M-5 -1L-3 -8L-7 -12M-1 5L8 2L16 2M8 2L6 -6L14 -5','#ffb02e',2);H.D(-1,2,1.8,'#fff3b8',null)},
  ojo(H){H.L('M-11 0Q-19 -6 -24 -1T-36 -3','#26060d',6.4);H.L('M-10 -4Q-17 -11 -26 -9M-10 5Q-18 12 -28 8','#26060d',4.6);H.L('M-11 0Q-19 -6 -24 -1T-36 -3','#d9405a',3.8);H.L('M-10 -4Q-17 -11 -26 -9M-10 5Q-18 12 -28 8','#b32b46',2.2);H.D(0,0,14,H.lit(3,-3,15,'#fffdf4','#e8c4b8'),'#26060d',2.6);H.L('M-12 -5Q-6 -6 -3 -10M-13 2Q-8 1 -5 4M-9 10Q-6 6 -1 9M-2 -13Q-3 -9 0 -8','#d9405a',1.3,.85);H.D(6,0,7.6,'#7a1626',null);H.D(6.4,0,6.4,H.lit(5,-2,7,'#ffb52e','#e0461f'),null);H.O('M10.6 0Q7.4 -5 4.2 0Q7.4 5 10.6 0Z','#180308',null);H.D(3,-4.6,2.3,'#ffffff',null)},
  cuarzo(H){H.O('M-32 0Q-16 -8 -6 -6L-6 6Q-16 8 -32 0Z','#d9c6ff',null);H.O('M-4 -5L-12 -14L-15 -7L-10 -1Z','#8f6af0','#1b0f38',2.4);H.O('M-4 5L-10 13L-15 9L-11 2Z','#6d45d6','#1b0f38',2.4);H.O('M22 -1L11 -8L-12 -6L-16 0L-12 6L11 7Z','#8b63f2','#1b0f38',2.6);H.O('M22 -1L11 -8L-12 -6L-16 0L10 -1Z','#cdb9ff',null);H.O('M22 -1L11 -8L10 -1Z','#f3ecff',null);H.L('M-15 0L10 -1L11 7','#efe6ff',1,.6)},
  pua(H){H.O('M24 0L-2 -6.5Q-13 -8 -18 -3L-20 0L-18 3Q-13 8 -2 6.5Z','#efd9ad','#2a160f',2.6);H.O('M24 0L-2 -6.5Q-13 -8 -18 -3L-20 0Z','#fff8e6',null);H.O('M-8 -7.4Q-14 -7 -18 -3L-20 0L-18 3Q-14 7 -8 7.4Q-11 0 -8 -7.4Z','#b4552b',null);H.L('M-4 0H22','#ffffff',1.1,.7)},
  craneo(H){H.O('M-30 0Q-16 -15 -2 -12L-2 12Q-16 15 -30 0Z','#8b5cf6',null);H.O('M-22 0Q-12 -9 -2 -7L-2 7Q-12 9 -22 0Z','#e0ccff',null);H.at(0,0,-Math.PI/2,()=>{H.V('M-12 0Q-12.6 -11 0 -12Q12.6 -11 12 0L8.6 6.6L6.6 14H-6.6L-8.6 6.6Z','#fff8ea','#b3a0a8',0,-1,16,2.6);H.two(()=>{H.O('M1.6 1Q9.6 -4 9.4 2Q8 7 4 6Q1.8 4.6 1.6 1Z','#150d20',null);H.D(5.4,2.4,1.7,'#d08bff',null)});H.L('M-3 9.6V14M0 9.6V14M3 9.6V14','#150d20',1.5)})}
 },who={'#7dd3fc9':'hielo','#d6d3d19':'roca','#d6d3d110':'roca','#d977069':'terron','#bef2646':'acido','#c4b5fd8':'craneo','#e9d5ff10':'craneo','#fb923c9':'fuego','#f973169':'fuego','#e879f98':'gema','#f0abfc7':'esquirla','#fdba748':'ascua','#fb71859':'ojo','#c4b5fd7':'cuarzo','#fff3dc6':'pua'},shots=new Map();
 function shot(form){
  let c=shots.get(form);if(c)return c;
  c=document.createElement('canvas');c.width=c.height=144;const g=c.getContext('2d');g.translate(80,72);g.scale(2,2);g.lineJoin=g.lineCap='round';forms[form](Horda.kit(g,'#fff','#888'));shots.set(form,c);return c
 }
 function ebullet(b,x,y){
  const form=who[(b.color||'')+Math.round(b.r)];
  if(form==='fuego'){   // lengua de fuego: crece según se aleja y siempre conserva el núcleo claro
   const a=atan2(b.vy,b.vx),t=now()*17+(b._id||0)*2.3,r=b.r*(1+.1*sin(t)),L=r*(2.6+.5*sin(t*1.3));
   ctx.save();ctx.translate(x,y);ctx.rotate(a);
   for(const [k,c,z] of [[1.5,'#7a1022',1],[1.24,'#ff5a1f',.92],[.86,'#ffb02e',.72],[.5,'#fff3b8',.5]]){const w=r*k;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(w,0);ctx.bezierCurveTo(w,-w*1.05,-w*.5,-w*1.1,-L*z*.55,-w*(.5+.3*sin(t+z*4)));ctx.quadraticCurveTo(-L*z*.6,-w*.1,-L*z,w*.25*sin(t*.8));ctx.quadraticCurveTo(-L*z*.6,w*.2,-L*z*.5,w*(.55-.3*sin(t+z*4)));ctx.bezierCurveTo(-w*.5,w*1.1,w,w*1.05,w,0);ctx.fill()}
   ctx.restore();return
  }
  if(form&&!low){
   const k=b.r/16*1.12,spin=form==='roca'||form==='terron'||form==='ascua',a=spin?now()*7+(b._id||0):atan2(b.vy,b.vx);
   ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x+3,y+b.r+6,b.r*.95,b.r*.5,0,0,T);ctx.fill();
   if(!spin){stamp('glow',b.color,x,y,b.r*2.3,.5);ctx.globalAlpha=1}
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,k*(form==='ojo'?1-.8*max(0,sin(now()*3.1+(b._id||0)*1.7)-.93)/.07:1));ctx.drawImage(shot(form),-40,-36,72,72);ctx.restore();return
  }
  const a=atan2(b.vy,b.vx),v=hypot(b.vx,b.vy),t=now();
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x+3,y+b.r+6,b.r*.95,b.r*.5,0,0,T);ctx.fill();
  if(b.arrow){
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineCap='round';
   ctx.globalAlpha=.4;ctx.strokeStyle='#ffd9a0';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-40,0);ctx.lineTo(-14,0);ctx.stroke();ctx.globalAlpha=1;
   ctx.strokeStyle=INK;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(6,0);ctx.stroke();ctx.strokeStyle='#c98435';ctx.lineWidth=2.2;ctx.stroke();
   hpoly([[13,0],[3,-5],[5,0],[3,5]],'#f1f5fb',INK,1.6);hpoly([[-18,-5],[-9,0],[-18,5],[-14,0]],'#ff6b6b',INK,1.3);ctx.restore();return
  }
  if(b.color==='#fff3dc'){   // púa del pez globo
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha=.45;ctx.fillStyle='#ffcf8a';ctx.beginPath();ctx.moveTo(-34,0);ctx.lineTo(-8,-3);ctx.lineTo(-8,3);ctx.fill();ctx.globalAlpha=1;
   hpoly([[15,0],[-8,-5.4],[-5,0],[-8,5.4]],'#fff3dc',INK,1.7);hpoly([[-8,-5.4],[-5,0],[-8,5.4],[-1,0]],'#ff9a4a',INK,1.1);ctx.restore();return
  }
  const c=b.color||'#fb7185',m=ramp(c),r=b.r*(1+.07*sin(t*22+b.x*.05));
  ctx.save();ctx.translate(x,y);ctx.rotate(a);
  if(v>20&&!low){   // cola de cometa
   const L=min(46,8+v*.11);ctx.fillStyle=m.deep;ctx.globalAlpha=.5;ctx.beginPath();ctx.moveTo(0,-r*.9);ctx.quadraticCurveTo(-L*.5,-r*.6,-L,sin(t*26+b.y)*2);ctx.quadraticCurveTo(-L*.5,r*.6,0,r*.9);ctx.fill();
   ctx.fillStyle=c;ctx.globalAlpha=.8;ctx.beginPath();ctx.moveTo(0,-r*.55);ctx.quadraticCurveTo(-L*.3,-r*.3,-L*.68,0);ctx.quadraticCurveTo(-L*.3,r*.3,0,r*.55);ctx.fill();ctx.globalAlpha=1
  }
  ctx.fillStyle=INK;ctx.beginPath();ctx.arc(0,0,r+2.2,0,T);ctx.fill();
  ctx.fillStyle=m.mid;ctx.beginPath();ctx.arc(0,0,r,0,T);ctx.fill();ctx.rotate(-a);
  ctx.fillStyle=m.light;ctx.beginPath();ctx.arc(-r*.14,-r*.18,r*.66,0,T);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-r*.2,-r*.26,r*.32,0,T);ctx.fill();ctx.restore()
 }

 // ------------------------------------------------------------------ fogonazo de pantalla
 // Suma luz desde el centro de la acción (sobreexposición) y se apaga en curva: los colores aguantan debajo.
 function flare(cx,cy){
  const v=min(1,game.flash*1.3),k=calm.matches?.3:1;
  if(low){ctx.globalAlpha=v*.6*k;ctx.fillStyle='#fffbeb';ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=1;return}
  const x=P.x-cx,y=P.y-cy,R=max(VW,VH);
  ctx.save();ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=min(1,v*1.25)*k;ctx.fillStyle='#fff3d6';ctx.fillRect(0,0,VW,VH);
  ctx.globalCompositeOperation='lighter';stamp('glow','#ffe9c2',x,y,R*(.55+.35*v),v*v*.62*k);
  ctx.restore();ctx.globalAlpha=1
 }

 // ------------------------------------------------------------------ números de daño
 function num(e,d,crit){
  const m=mob(e),t=m.n;
  if(OPT.numj!=='no'){   // juntos: un solo número por enemigo, pegado a él, que va sumando mientras no paren los golpes
   if(t&&t.j&&t.t-t.u0<.55&&t.t<4.5&&texts.includes(t)){t.v+=d;t.txt=miles(t.v);t.crit=t.crit||crit;if(crit||t.t-t.pop>.08)t.pop=t.t;t.u0=t.t;t.life=t.t+.9;t.size=grande(t.v,t.crit);return}
   addText(e.x,e.y,miles(d),'#fff',grande(d,crit),crit,.9);const n=texts[texts.length-1];Object.assign(n,{num:1,j:1,e,v:d,crit,pop:0,u0:0,side:(lane=(lane+1)%4)<2?1:-1,w:4+lane*4,ax:e.x,ay:e.y-e.r,_s:1});m.n=n;return
  }
  if(t&&!t.j&&t.t<.3&&now()-m.nt<.26&&texts.includes(t)){
   t.v+=d;t.txt=String(round(t.v));t.crit=t.crit||crit;if(crit||now()-m.np>.09){t.pop=t.t;m.np=now()}
   t.size=size(t.v,t.crit);if(t.crit)t.color='#facc15';m.nt=now();return
  }
  // hueco libre: si ya hay otro número recién nacido ahí, este sube un renglón
  let nx=e.x,ny=e.y-e.r-6;
  for(let g=0;g<5;g++){let hit=false;for(let i=texts.length-1,k=0;i>=0&&k<26;i--,k++){const q=texts[i];if(q.num&&q.t<.4&&abs(q.x+q.side*q.w*.5-nx)<q.size*1.35&&abs(q.y-ny)<q.size*.82){ny=q.y-q.size*.95;nx+=(g%2?7:-7);hit=true;break}}if(!hit)break}
  addText(nx,ny,String(round(d)),crit?'#facc15':'#ffffff',size(d,crit),crit,.72);
  const n=texts[texts.length-1];n.num=1;n.v=d;n.crit=crit;n.pop=0;n.side=(lane=(lane+1)%4)<2?1:-1;n.w=8+lane*7;n._s=1;m.n=n;m.nt=m.np=now()
 }
 // a mano: toLocaleString llegaba a costar 9 ms en un solo fotograma
 const miles=v=>{v=round(v);const s=String(v);return v<1e4||v>1e15||v!==v?s:s.replace(/\B(?=(\d{3})+$)/g,'.')},grande=(v,crit)=>min(21,10.5+1.6*Math.log2(1+v/26))*(crit?1.22:1);
 const size=(d,crit)=>min(23,11.5+2*Math.log2(1+d/26))*(crit?1.25:1);
 const NF={13:'900 13px Segoe UI, sans-serif',20:'900 20px Segoe UI, sans-serif',30:'900 30px Segoe UI, sans-serif'};
 function textsDraw(cx,cy){
  ctx.textAlign='center';ctx.lineJoin='round';const cajas=[];
  for(const t of texts){if(t.discoveries&&game.cj)continue;
   if(t.j&&t.e&&!t.e.dead&&(state!=='netguest'||enemies.includes(t.e))){t.ax=t.e.x;t.ay=t.e.y-t.e.r}
   const u=t.t;let x=(t.j?t.ax:t.x)-cx,y=(t.j?t.ay:t.y)-cy;if(!inside(x,y,160))continue;
   const o=sat((t.life-u)/(t.num?.24:t.life));
   if(!t.num){
    ctx.globalAlpha=max(0,1-u/t.life);const k=1+.55*max(0,1-u/.12);
    ctx.font=`${t.bold?'900':'800'} ${round(t.size*1.2*k)}px Segoe UI, sans-serif`;ctx.lineWidth=4.5;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.strokeText(t.txt,x,y);ctx.fillStyle=t.color;ctx.fillText(t.txt,x,y);continue
   }
   const w=1-exp(-6*u),p=max(0,u-t.pop),s=t.size*1.16*(1+(t.crit?.75:.5)*exp(-p*17))*(.8+.2*o);
   if(t.j){const q=sat((u-t.u0-.3)/.6);x+=t.side*t.w;y-=16+t.size*.2+26*q*(2-q);const h=t.size*1.02,a=t.size*.36*t.txt.length;let o=0;   // si pisa a otro, sube un renglón
    for(let k=0;k<7&&cajas.some(c=>abs(c[0]-x)<c[2]+a&&abs(c[1]-(y-o))<(c[3]+h)*.5);k++)o+=h*.55;cajas.push([x,y-o,a,h]);t.oy=t.oy===undefined?o:t.oy+(o-t.oy)*.25;y-=t.oy}else{x+=t.side*t.w*w;y+=40*u-24*w+26*u*u}
   if(t.crit&&p<.2&&!low){pow(x,y-s*.34,min(24,s*.95)*(1+p*1.6),.3,'#ff7a1c','#ffd84a',(1-p/.2)*.8,t.w)}
   // la letra se pide siempre a tres tamaños fijos y se escala: así las cifras ya hechas sirven para todos los números (antes cada tamaño nuevo se dibujaba y se subía a la gráfica)
   const B=s<15?13:s<23?20:30,k=s/B;ctx.save();ctx.translate(x,y);ctx.scale(k,k);
   ctx.globalAlpha=o;ctx.font=NF[B];ctx.lineWidth=max(3.4,B*.24);ctx.strokeStyle=INK;ctx.strokeText(t.txt,0,0);
   if(!few||t.crit){ctx.fillStyle=t.crit?'#ff8a1f':'#a9b6d6';ctx.fillText(t.txt,0,max(1,s*.07)/k)}ctx.fillStyle=t.crit?'#ffe45c':'#ffffff';ctx.fillText(t.txt,0,0);ctx.restore()
  }
  ctx.globalAlpha=1
 }

 // ------------------------------------------------------------------ personajes: inercia, zancada y polvo
 // Cuánto está andando un jugador (0..1), suavizado: las piernas arrancan y paran sin saltos.
 const gait=q=>Andares.marcha(q);
 // una pisada (la pide andares.js): a = rumbo, k = pie, S = estilo de andar
 function pisa(q,a,k,S,v){
  if(low||calm.matches||dust.length>=(few?14:40))return;
  const w=S.hop&&S.juntos?0:k*q.r*.42,n=S.polvo,t=now();
  dust.push({x:q.x-cos(a)*q.r*.5-sin(a)*w,y:q.y-sin(a)*q.r*.5+cos(a)*w+q.r*.45,vx:-cos(a)*v*.09,vy:-sin(a)*v*.09-7,t,life:.42*(.8+.2*n),s:k+q.x,n})
 }
 const dust=[];
 function steps(cx,cy){
  for(let i=dust.length-1;i>=0;i--){
   const d=dust[i],u=now()-d.t,f=u/d.life;if(f>=1||f<0){dust.splice(i,1);continue}
   const x=d.x+d.vx*u-cx,y=d.y+d.vy*u-cy;ctx.fillStyle='#d9cdb8';ctx.globalAlpha=.34*(1-f);ctx.beginPath();
   for(let k=0;k<3;k++){const a=k*2.1+sd(d.s+k),r=(2.4+2.2*sd(d.s+k*3))*(.6+f*1.3)*(.6+.4*d.n),w=f*(2+2*d.n);ctx.moveTo(x+cos(a)*w+r,y+sin(a)*w*.75);ctx.arc(x+cos(a)*w,y+sin(a)*w*.75,r,0,T)}
   ctx.fill()
  }
  ctx.globalAlpha=1
 }
 return {trozos:pieces,gait,bar,begin,shake,pose,flash,die,boom,floorLight,drawShards,boomAir,particles:particlesDraw,rings:ringsDraw,bolts:boltsDraw,ebullet,flare,num,texts:textsDraw,pisa,steps,pow,ramp,stamp,spikes,cloud,lobes,mix,
  get quieto(){return low},get cuantos(){let n=0;for(const b of booms)if(now()-b.t<b.life)n++;return n}}
})();
