'use strict';
// Coordenadas de la ficha en unidades de dibujo (+Y hacia el blanco).
// El disparo, el destello y el metal del arma usan el mismo punto final.
// El cálculo es independiente de la cámara, la resolución y el último render.
const Bocas=(()=>{
 const {sin,cos,hypot,min,max,abs,atan2,PI}=Math;
 const ports=Object.create(null);
 function add(ids,x,y,mode='single',type='hand'){
   for(const id of ids.split(' '))ports[id]={x,y,mode,type}
 }
 // Armas del plantel inicial
 add('recluta',15,35,'single','scar');
 add('escopetera ingeniero',15,32,'single','shotgun');
 add('verdugo',15,32,'double','super');
 add('cibernetico',15,30,'single','smg');
 add('peacemaker',16,23,'single','pistol');
 add('velocista',16,23,'pair','pulse');
 add('mercenario',16,22,'alternate','twin');
 add('leon',16.6,23,'pair','leon');
 add('cazadora',16,30,'single','plasma');
 add('visor',0,12,'single','eye');
 add('mancha cientifico ritmo medico cazaespectros',16,24,'single','device');
 add('doraemon',15,22,'single','air');
 add('mago frieren angel',22,34);
 add('miku',18,30);
 add('jardinero',21,26);
 add('embaucador balatro gambito mrbeast',18,19);
 add('conejo chef mono tinta shinobi zane gunter madeline',17,22);
 add('tusk armadura guerrero vegeta aracnido prodigio escarcha',16,14,'alternate');
 add('psiquico hechicero saltarin reyhielo forjadora',16,14);
 add('lich',-19,19);
 add('gema',17,12);
 add('huesos',19,22);
 add('esponja',20,21);
 add('rockera',18,19);
 add('sombra espina tron gyro shangchi tronador',16,13);
 add('demonio furia gloton sonrisa duo glacial',0,16);
 add('mecamaru',16,13,'alternate');
 add('bola',14,17,'alternate');
 add('tahur',15,14,'alternate');
 add('caos',18,30);
 add('infinito',16,13,'alternate');
 add('deepseek siri',0,17);
 add('alexa',8,17,'alternate');
 add('kakashi',17,20,'single','kunai');
 add('genji kiriko jett itachi',16,15);
 add('gohan freezer cell buu ace joseph yor bruja loki magneto tormenta raiden toph eleven',16,14);
 add('genos todoroki',18,12,'alternate');
 add('megumi',5,18);
 add('nobara',18,21);
 add('fern',17,29);
 add('rocket jinx',17,32,'single','barrel');
 add('jokerdc',17,30,'single','barrel');
 add('cyborg winston junkrat',18,26,'single','barrel');
 add('hanzo',16,26,'single','bow');
 add('widow',17,37,'single','barrel');
 add('luigi',17,25,'single','barrel');
 add('tails',16,17,'alternate');
 add('pikachu mewtwo spyro bill gumball skibidi nyan mothra',0,16);
 add('jefemaestro',16.6,29,'single','barrel');
 add('lara',16.6,21,'alternate','barrel');
 add('stitch',16.6,22,'alternate','barrel');
 add('buzz',17,7,'single','wrist');
 add('papyrus homer',17,17);
 add('mando',16.6,25,'single','barrel');
 add('harry',17,31,'single','wand');
 add('gandalf',17,30,'single','wand');
 add('wick',17,21,'single','barrel');
 add('terminator',19,33,'single','barrel');
 add('medusa atlas_2 atlas_3 atlas_7',16,16);
 add('zeus anubis atlas_0 atlas_1 atlas_4 atlas_6',22,35);
 add('orfeo wukong',17,20);
 add('tirano',17,12,'single','saber');
 // Los emisores que ya tienen coordenadas específicas (MEKA, plasma de
 // Mechagodzilla, cabezas de Ghidorah, etc.) conservan su propio cálculo.
 const rocket={x:18,y:41,mode:'single',type:'launcher'};
 const fish={x:17,y:32,mode:'single',type:'barrel'};
 const fixed=new Set('recluta escopetera ingeniero verdugo cibernetico peacemaker velocista mercenario cazadora visor mancha cientifico ritmo medico cazaespectros doraemon tirano'.split(' '));
 const held=new Set('rocket jinx jokerdc cyborg winston junkrat hanzo widow luigi jefemaestro lara stitch buzz mando harry gandalf wick terminator leon kakashi genos fern'.split(' '));
 const custom=new Set('kakashi leon velocista recluta cazadora verdugo visor'.split(' '));
 const muzzle=new Set('barrel scar launcher pulse plasma pistol twin smg shotgun super leon device air'.split(' '));
 const launching=q=>q&&q.leTube>game?.t;
 function profile(q){
   const id=q.c.id;
   if(id==='leon'&&launching(q))return rocket;
   if(q.c.skin&&!id.startsWith('atlas_')&&!['medusa','anubis','zeus','wukong','orfeo'].includes(id)||q.fusKind||q.dead||id==='mercenario'&&q.mode==='katanas'||id==='mecamaru'&&q.megaMech>0||id==='gunter'&&q.orga>0||id==='winston'&&q.nvRage>0||id==='rocket'&&q.ktF==='plan'&&q.ktFT>0)return;
   return id==='jinx'&&q.nvFish?fish:ports[id]
 }
 function pose(q,id,s){
   if(!held.has(id)||!q?.c||q.c.id!==id)return;
   const p=profile(q);
   if(!p||s<0&&p.mode==='single'&&id!=='leon')return;
   if(id==='kakashi'&&q.kvGesto!==0&&q.kvHasta>game.t)return;
   if(id==='leon'&&(q.leParry>game?.t||launching(q)))return {x:s>0?18:14,y:s>0?9:5,a:0};
   return {x:p.x,y:id==='buzz'?10:id==='hanzo'?8:9,a:id==='hanzo'?1.16:0}
 }
 function scale(q){
   return q.c.r/16*VIS_SCALE*Estilo.esc(q.c)*Escena.size(q.c,q)*Andares.respira(q,game.t)
 }
 function local(q,p,side){
   return {x:p.x*side,y:p.y}
 }
 function point(q,p,side=1){
   const {x,y}=local(q,p,side),s=scale(q),a=Posturas.ang(q);
   return {x:q.x+(y*cos(a)+x*sin(a))*s,y:q.y+(y*sin(a)-x*cos(a))*s}
 }
 function emit(q,b,p,side){
   const pos=point(q,p,p.mode==='double'?1:side);
   if(p.mode==='double'){
     const d=side*2.6*scale(q);
     pos.x+=sin(q.angle)*d;pos.y-=cos(q.angle)*d
   }
   let x=pos.x,y=pos.y;
   const dx=x-q.x,dy=y-q.y;
   const n=Math.ceil(hypot(dx,dy)/3);
   // No dejar que un cañón largo dispare a través de una pared o de un enemigo pegado.
   for(let j=1;j<=n;j++){
     const px=q.x+dx*j/n,py=q.y+dy*j/n;
     if((mapWalls.length&&wallHit(px,py,b.r*.4))||solidAt(px,py)){
       x=px;y=py;b.muzzleStop=true;break
     }
   }
   const a=atan2(b.vy,b.vx),dist=hypot(q.aimX-q.x,q.aimY-q.y);
   const range=Number.isFinite(dist)&&dist>18?max(60,dist):310;
   const theta=a+atan2((x-q.x)*sin(q.angle)-(y-q.y)*cos(q.angle),max(20,range-((x-q.x)*cos(q.angle)+(y-q.y)*sin(q.angle))));
   b.x=x;b.y=y;b.vx=cos(theta)*b.sp;b.vy=sin(theta)*b.sp;b.rot+=theta-a;
   b.srcX=x;b.srcY=y;b.firstShot=true;
   if(p.type==='launcher')b.leRocket=1;
   if(p.type==='kunai')q.knifeBack=game.t+.17;
   if(muzzle.has(p.type)){
     if(side<0)q.portL=game.t;else q.portR=game.t;
   }
 }
 function bind(b){
   const q=P,p=q?.c&&profile(q);if(!p)return;
   const id=q.c.id,d=hypot(b.x-q.x,b.y-q.y);
   if(d>44||b.boomer&&id==='tirano'&&b.style!=='saberthrow')return;
   const extra=(id==='genji'&&b.style==='geshur'&&d<=19)||(id==='visor'&&['laser','optic'].includes(b.style))||(id==='cazadora'&&b.style==='missile')||
     (id==='tirano'&&b.style==='saberthrow')||(id==='leon'&&b.style==='nvfire')||
     (id==='verdugo'&&b.style==='plasma')||(b.kv&&['barrel','wand','bow'].includes(p.type)&&abs(angDiff(atan2(b.vy,b.vx),q.angle))<.8);
   if(!q._basicPort&&!extra&&!(id==='hechicero'&&b.style==='rune'))return;
   let side=1;
   if(p.mode==='alternate'||p.mode==='double'){
     q.portSide=-(q.portSide||-1);side=q.portSide
   }
   if(p.mode==='pair'){
     b.dmg*=.5;b.knock*=.5;
     // Mantener una sola tirada de aturdimiento por blanco y pulsación.
     if(id==='leon'&&b.nvz){
       const onHit=b.nvz,targets=new Set();
       b.nvz=(shot,e)=>{if(!targets.has(e)){targets.add(e);onHit(shot,e)}}
     }
     const other={...b,hit:[]};
     emit(q,other,p,-1);bullets.push(other)
   }
   emit(q,b,p,side)
 }
 function ray(q,lock=false){
   const p=profile(q)||ports[q.c.id],z=point(q,p);
   const target=lock&&q.pLockE&&!q.pLockE.dead?q.pLockE:null;
   const d=max(65,hypot(q.aimX-q.x,q.aimY-q.y)||300);
   const x=target?target.x:q.x+cos(q.angle)*d,y=target?target.y:q.y+sin(q.angle)*d;
   return {...z,a:atan2(y-z.y,x-z.x)}
 }
 function beam(a){
   const p=profile(P);if(!p||!P._basicPort)return;
   const z=point(P,p);
   return {...z,a:a+atan2(p.x*scale(P),max(30,(hypot(P.aimX-P.x,P.aimY-P.y)||300)-p.y*scale(P)))}
 }
 function stop(b){
   if(!b.leRocket||b.detonated)return;
   b.detonated=true;
   NV.blast(b.x,b.y,200,300,{kb:80},'#ff7221');game.shake=max(game.shake,18)
 }
 // El primer fotograma incluye el tramo inmediato del arma en el test de contacto.
 function touch(b,e,r){
   if(!b.firstShot)return false;
   const dx=b.x-b.o.x,dy=b.y-b.o.y;
   const f=max(0,min(1,((e.x-b.o.x)*dx+(e.y-b.o.y)*dy)/(dx*dx+dy*dy||1)));
   return (e.x-b.o.x-f*dx)**2+(e.y-b.o.y-f*dy)**2<r*r
 }
 const K='#0a0d19',W='#fcfcff',steel='#95a2b3',cache=new Map();
 function path(d,c,b=K,w=1){
   if(!cache.has(d))cache.set(d,new Path2D(d));
   const z=cache.get(d);
   if(c){ctx.fillStyle=c;ctx.fill(z)}
   if(b){ctx.strokeStyle=b;ctx.lineWidth=w;ctx.stroke(z)}
 }
 function line(d,c,w=1){path(d,null,c,w)}
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function spot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill()}
 function glow(x,y,r,c){
   const f=ctx.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c+'00');box(x-r,y-r,2*r,2*r,f)
 }
 function tube(x,y,w,h,c){
   const f=ctx.createLinearGradient(x,0,x+w,0);f.addColorStop(0,K);f.addColorStop(.21,c);f.addColorStop(.42,steel);f.addColorStop(.64,c);f.addColorStop(1,K);
   box(x,y,w,h,f)
 }
 function saber(){
   tube(-1.95,-7,3.9,14,'#5d616b');
   for(let j=0;j<4;j++)box(-2,-6+j*1.6,4,.86,K);
   box(-2.6,2,5.2,2,K);box(-2.6,2,1.3,1.4,'#ff4538');box(-2.3,6,4.6,1.4,steel);
   ctx.save();ctx.globalCompositeOperation='lighter';
   for(const [w,c] of [[14,'#eb001525'],[8,'#ff001d77'],[4.4,'#ff142d'],[2.2,'#fff6ee']])line('M0 8V47',c,w);
   ctx.restore()
 }
 function vader(o){
   const q=o.pl,sw=q&&typeof slashes!=='undefined'&&slashes.find(z=>z.o===q&&z.style==='saber');
   // Manto negro, respirador, cúpula estriada y lentes de la máscara.
   path('M-16 7Q-26 -1 -26 -30L-11 -26L0 -32L12 -28L26 -32Q27 0 16 7Z','#070810','#050610',2);
   line('M-20 1L-24 -25M-12 0L-14 -24M13 0L16 -23M20 2L24 -29','#292637',1.8);
   for(const j of [-1,1]){
     ctx.save();ctx.scale(j,1);
     path('M9 -11Q24 -10 23 0L20 9L12 12L9 0Z','#171925');
     line('M13 -8Q20 -8 21 -3M14 -5L18 -3','#86899a',2);
     spot(17,10,5.3,K);line('M14 8L19 9M15 12H18','#485368',1.3);
     ctx.restore()
   }
   path('M-18 7L-15 -6Q-14 -17 0 -18Q14 -17 15 -6L18 7L9 4L0 9L-9 4Z','#161925','#05060b',1.9);
   path('M-16 4L-13 -6Q-10 -15 -3 -15L-6 -12L-11 -4Z','#59627a',null);
   line('M0 -16V1','#05060d',4);line('M-1 -16V-2','#798192',1.2);
   path('M-13 0L0 -3L13 0L10 10L5 15H-5L-10 10Z','#353947');
   for(const j of [-1,1]){
     ctx.save();ctx.scale(j,1);
     path('M1 4Q6 -1 11 2L10 6Q6 9 1 4Z','#270f16');
     line('M4 3L9 2','#af4744',1.05);line('M3 8L9 11','#737583',1.2);spot(7,13,1.4,steel);ctx.restore()
   }
   path('M0 5L-6 14H6Z','#050712','#888b96',1);line('M0 8V13M-2 11V13M2 11V13',steel,.72);
   box(-5,15,10,3,K);box(-4,15,2,2,'#e94938');box(0,15,1,2,W);box(2,15,2,2,'#83bdff');
   if(!o.thrown&&!q?.armaFuera){
     ctx.save();
     if(sw){
       const f=sw.t/sw.life,k=min(1,(1-f)*3);
       const turn=(swingCur(sw)-q.angle)*k;
       ctx.rotate(turn);ctx.translate(17-14*k,11+5*k);
       ctx.rotate(-.27*(1-k));ctx.scale(1,1+.43*k)
     }else{ctx.translate(17,11);ctx.rotate(-.27)}
     saber();ctx.restore()
   }
 }
 function weapon(t,y,A,B){
   // La boca termina en y=0. Todas las piezas crecen hacia atrás.
   if(t==='scar'||t==='smg'){
     const sand=t==='scar'?'#d4ab66':'#5a6c76';
     path('M-3 -34H3V-26L4 -23V-11H-4V-22L-2 -26Z',K);
     box(-2,-33,4,8,sand);box(-4,-24,8,15,sand);box(-4,-21,2,11,'#846640');
     box(-1,-30,2,19,'#fff3bb');box(-2,-25,4,6,K);box(-1,-23,2,2,'#71e0fb');
     for(let j=0;j<4;j++)box(1,-17+2*j,2.4,.85,'#604339');
     tube(-1.6,-10,3.2,10,'#444a55');box(-2.5,-4,5,4,K);box(-1,-4,1,3,steel)
   }else if(t==='super'||t==='shotgun'){
     path('M-4 -29H4L6 -16L5 -6H-5L-6 -16Z','#37272a');
     box(-4,-26,8,7,'#8e4a31');box(-4,-23,8,2,'#cb874b');
     for(const j of [-1,1]){tube(j*2.6-2.6,-19,5.2,19,'#414857');box(j*2.6-2.5,-2,5,2,K);box(j*2.6-1.6,-1.7,3.2,.9,'#fe9552')}
     box(-6,-18,12,3,steel);box(-6,-14,12,2,K);box(-1,-5,2,3,'#ec4429')
   }else if(t==='plasma'){
     path('M-5 -24L5 -24L8 -18L7 -5L5 -1H-5L-7 -5L-8 -18Z','#0b695a',K,1.4);
     path('M-5 -21H-1V-5H-5Z','#27b8a4',null);box(2,-20,3,14,'#0c413d');
     box(-7,-17,14,2,'#284334');box(-7,-15,14,1,'#bada68');box(-6,-7,12,2,'#86fa82');
     box(-6,-5,12,5,K);box(-4,-3,8,3,'#39de96');box(-2,-2,4,2,'#fefbd5')
   }else if(t==='launcher'){
     tube(-5.4,-61,10.8,61,'#455c30');
     path('M-6 -52L-8 -63H8L6 -52Z','#293024');
     box(-8,-63,16,2,'#aa8c53');box(-6,-48,12,4,K);box(-6,-43,12,2,'#f2b749');
     box(-7,-14,14,5,K);box(-6,-11,12,1,steel);box(-7,-6,14,6,'#283128');box(-6,-5,12,2,'#97a575');
     box(-9,-32,7,11,K);box(-10,-30,3,7,'#585f68');box(-10,-23,3,2,'#b8e4ef');
     for(let i=0;i<4;i++)box(0,-37+2*i,4,1,'#232c1d')
   }else if(t==='device'||t==='air'){
     tube(-5,-19,10,19,A);box(-5,-16,10,8,A);box(-4,-11,8,2,B);box(-5,-5,10,5,K);box(-3,-3,6,3,B)
   }else{
     const pulse=t==='pulse';
     path('M-3 -17L3 -17L4 -12L3 0H-3L-4 -12Z',pulse?'#fbf8e9':'#343847',K,1.2);
     box(-2.2,-16,4.4,6,K);box(-1.45,-13,2.9,11,pulse?'#1887a8':steel);
     box(-3.2,-4,6.4,4,K);box(-1.75,-2,3.5,2,pulse?'#72faff':'#f9c484');
     if(pulse){line('M-3 -11L-3 -6M3 -11V-6','#ffab36',1.8);box(-1,-10,2,5,'#a5feff')}
     else line('M-3 -10H-1M-3 -8H-1','#8997a8',.8)
   }
 }
 const brazoCanon=new Set(['cazadora']);   // el arma ES el antebrazo: la dibuja figuras.js
 // distancia de la boca al puño que agarra el arma
 const mango={scar:21,shotgun:21,super:21,smg:17,pistol:14,pulse:14,twin:14,device:16,air:16,leon:14,launcher:20};
 const lados=p=>p.mode==='single'||p.mode==='double'?[1]:[-1,1];
 const perfil=(c,q)=>q?.c?profile(q):ports[c.id];
 // dónde va la mano que lleva el arma (null: esa mano está libre)
 function agarre(id,s,q){
   const p=q?.c?profile(q):ports[id];if(!p||!fixed.has(id)||brazoCanon.has(id)||p.type==='saber'||p.type==='eye'||!lados(p).includes(s))return null;
   const r=q&&typeof game!=='undefined'&&game?max(0,1-(game.t-((s>0?q.portR:q.portL)??-9))/.09)*2.4:0;   // retroceso
   return {x:p.x,y:p.y-(mango[p.type]||12)-r,a:0}
 }
 // el arma, antes que el brazo y el puño (Figuras.draw)
 function arma(c,o,A,B){
  if(Caida.suelta(()=>arma(c,o,A,B)))return;
   if(c.id==='verdugo'&&o.pl&&typeof game!=='undefined'&&game&&game.t-(o.pl.bfgT??-9)<1.1&&game.t>=o.pl.bfgT&&!(o.pl.berserk>0)){const q=(game.t-o.pl.bfgT)/1.1,h=agarre('verdugo',1,o.pl);ctx.save();ctx.translate((h?h.x:14)*.72,(h?h.y:20)-1-9*Math.max(0,1-q*4)-10*Math.max(0,q-.85)/.15);ctx.rotate(Math.PI);Nuevas.F.bfg();ctx.restore();return}   // la C: BFG en vez de la escopeta (nuevas-18.js)
   const q=o.pl,p=perfil(c,q);if(!p||c.skin||p.type==='saber'||p.type==='eye'||!fixed.has(c.id)||brazoCanon.has(c.id))return;
   for(const side of lados(p)){const h=agarre(c.id,side,q);ctx.save();ctx.translate(p.x*side,p.y+(h?h.y-p.y+(mango[p.type]||12):0));weapon(p.type,p.y,A,B);ctx.restore()}
 }
 function paint(c,o,A,B){
   const q=o.pl,p=perfil(c,q);
   if(!p||c.skin||p.type==='saber'||p.type==='eye')return;
   if(!fixed.has(c.id)&&c.id!=='leon'&&!muzzle.has(p.type))return;
   for(const side of lados(p)){
     ctx.save();ctx.translate(p.x*side,p.y);
     if(c.id==='leon'){
       if(q&&game&&q.leParry>game.t&&side<0){
         path('M-2 -17H2L2 -2L0 5L-2 -1Z',steel);line('M-4 -9H4',K,2)
       }else{weapon(p.type,p.y,A,B);ctx.translate(0,-(mango[p.type]||14));Estilo.puno('#2a2430',5);ctx.translate(0,mango[p.type]||14)}
     }
     if(q&&game&&o.big){
       const age=game.t-(p.mode==='double'?max(q.portL??-1,q.portR??-1):side>0?q.portR:q.portL);
       if(age>=0&&age<.078){
         const fc=p.type==='pulse'?'#35eaff':p.type==='plasma'?'#76ffad':'#ffb040';
         ctx.globalAlpha*=1-age/.078;ctx.globalCompositeOperation='lighter';
         const k=p.type==='launcher'?1.7:p.mode==='double'?1.3:.85;
         ctx.scale(k,k);glow(0,3,11,fc);
         path('M-2 0L-5 8L-1 6L0 16L2 6L5 8L2 0Z','#fff2c4',null);
         if(p.type==='launcher'){glow(0,-40,9,'#ff9944');path('M-3 -37L0 -54L3 -37Z','#ffb54d',null)}
       }
     }
     ctx.restore()
   }
 }
 function projectile(b,x,y,a){
   const id=b.o?.c?.id;
   if(id==='kakashi'&&b.style==='nvkunai'){
     ctx.save();ctx.translate(x,y);ctx.rotate(a-PI/2);ctx.lineJoin='round';
     spot(0,-12,4,K);spot(0,-12,2.6,'#d7e1e9');spot(0,-12,1.55,K);
     line('M0 -10V2',K,4);line('M0 -10V1','#8d665a',2);
     line('M-2 -8L2 -6M-2 -5L2 -3M-2 -2L2 0',W,.85);
     path('M0 -1L-6 4L0 19L6 4Z','#273441',K,1.5);
     path('M0 -1L0 17L-5 4Z','#bec9d5',null);line('M-5 4L0 18',W,1.45);ctx.restore();return true
   }
   if(b.leRocket){
     ctx.save();ctx.translate(x,y);ctx.rotate(a-PI/2);ctx.lineJoin='round';
     const reach=min(64,hypot(b.x-b.srcX,b.y-b.srcY));
     for(let i=1;i<8;i++){const u=i/8;spot(sin(12*u+game.t*9)*u*3,-12-reach*u,3+6*u,'#d4cdb338')}
     glow(0,-13,11,'#ff9426');path('M-3 -8L0 -25L3 -8Z','#ffce63',null);
     path('M-3 0L-7 -9H7L3 0Z',steel);tube(-4,-10,8,16,'#606d39');
     path('M-5 3L-5 8L0 18L5 8L5 3Z','#899556');line('M-4 6H4','#f2bf57',2);line('M-3 8L0 15','#dae2a4',1);ctx.restore();return true
   }
   if(b.srcX===undefined||!['tracer','optic','nvbullet'].includes(b.style))return false;
   return Proyectiles.traza(b,x,y,a,hypot(b.x-b.srcX,b.y-b.srcY),id)
 }
 // punto cualquiera de la ficha (lado, delante) en coordenadas del mundo
 const en=(q,x,y)=>point(q,{x,y},1);
 return {scale,profile,ports,custom,fixed,brazoCanon,agarre,arma,pose,point,en,bind,beam,ray,touch,stop,paint,vader,projectile,launching}
})();
