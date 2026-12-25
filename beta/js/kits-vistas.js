'use strict';
// Vista de combate. Las referencias a entidades nunca se añaden a los datos de red.
const KitVistas=(()=>{
 const {visual,arc,path,oval,halo,lightning,ribbon,spark,sat,signatures}=NV.paint;
 const {PI,sin,cos}=Math,T=2*PI,W='#fff9e9',K='#110d20',R='#ff344e',Y='#ffcf36',F='#ff7125',I='#86e8ff',V='#af80ff',G='#62f995',H='#ff75ad';
 const reloj=()=>typeof game!=='undefined'&&game?game.t:performance.now()/1000;
 const objetos={atlas_6:'dggung',homer:'nvring',jett:'nvkunai',kiriko:'nvkunai',papyrus:'nvbone',loki:"nvknife",moonknight:"nvblade",tirano:'saberthrow',tronador:'hammer',estrella:'cshield',espartano:'axe',espina:'spear',sombra:'boomerang',gyro:'sball',tron:'tdisc',giro:'yoyo',gema:'pshield',motosierra:'sawblade',shangchi:'sqring',perry:'nvring',toji:'nvkunai',maki:'nvkunai',joseph:'nvorb',yor:'nvknife',itachi:'nvstar',kakashi:'nvkunai'};
 const objeto=id=>!!objetos[id];
 function vuelo(dt){
   const count=new Map();
   for(const b of bullets){
     const q=b.o,id=q?.c?.id;
     if(!b.dead&&objeto(id)&&b.style===objetos[id]&&(!['maki','toji','perry','joseph'].includes(id)||b.boomer))count.set(q,(count.get(q)||0)+1)
   }
   for(const q of players){
     const id=q.c?.id;if(!objeto(id))continue;
     let n=count.get(q)||0;
     if(id==='espartano')n=+(!!q.axeState&&q.axeState!=='hand');
     if(id==='shangchi')n=sqRingsOut(q);
     if(id==='giro'&&q.orbitYo?.t>0)n=2;
     if(q.nuK==='vuelom')n=1;
     const cap=id==='shangchi'?10:['gyro','joseph','yor','loki','moonknight'].includes(id)?2:1;
     if(Math.min(q.armaFuera||0,cap)>Math.min(n,cap)){q.armaVuelve=.22;q.armaLado=n? -1:1}
     else if(q.armaVuelve>0)q.armaVuelve=Math.max(0,q.armaVuelve-dt);
     q.armaFuera=n
   }
 }
 function at(x,y,a,fn){ctx.save();ctx.translate(x,y);ctx.rotate(a);fn();ctx.restore()}
 function wheel(n,a,fn){for(let i=0;i<n;i++)at(0,0,a+T*i/n,()=>fn(i))}
 function line(c,w,...pts){path(c,.96,w,...pts)}
 function fill(c,...pts){path(c,.94,0,...pts)}
 function dot(x,y,r,c){oval(x,y,r,r,c)}
 function ring(r,c,w=2,a=1){arc(r,0,T,c,a,w)}
 function shard(x,y,l,w,c){fill(c,x-l,y,x,y-w,x+l,y,x,y+w);line(W,1,x-l*.5,y,x+l*.82,y)}
 // El objeto viaja sin dibujar una segunda mano encima del avatar.
 function manos(q,id){}
 // Primero la postura del rayo (posturas.js), luego el agarre del arma, el gesto propio del kit y, si no tiene, el gesto común
 function pose(q,id,s){
   if(id==='kong'&&typeof DuosVista!=='undefined'&&DuosVista.carga(q))return s>0?{x:4.5,y:23,a:-.2,k:1}:{x:4.5,y:17,a:-.2,k:1};   // las dos manos en el mango
   return Posturas.rayo(q,id,s)||Posturas.salto(q,s)||Posturas.golpe(q,id,s)||poseKit(q,id,s)||(Bocas.pose(q,id,-s)?undefined:Posturas.gesto(q,id,s))
 }
 function poseKit(q,id,s){
   const grip=Bocas.pose(q,id,s);if(grip)return grip;
   if(!q||!q.kvHasta||reloj()>q.kvHasta)return;
   const k=q.kvGesto,p=sat((q.kvHasta-reloj())/q.kvDur);
   if(cineIds.has(id))return poseCine(id,s,k,p);
   if(gameIds.has(id))return mando(id,s,k,p);
    if(heroIds.has(id))return gesto(id,s,k,p);
   if(id==='gohan')return k===1?{x:5,y:-15+34*(1-p)**3}:k===3&&s===1?{x:9,y:2+17*(1-p)**4}:{x:7,y:17};
   if(id==='trunks'&&k===1)return{x:10+8*sin(p*21),y:15+s*5*cos(p*20)};
   if(['sasuke','kakashi','freezer','cell','toji'].includes(id)&&s>0)return{x:12,y:14+8*p};
   if(['yuta','itachi','megumi','madara'].includes(id))return{x:4+10*(1-p)**3,y:15}
 }
 const meters={},book={},colors={},dur={},lastHit=new WeakMap();
 let key='';
 function clave(){return key}
 function run(k,fn,args){const prev=key;key=k;try{return fn(...args)}finally{key=prev}}
 function diferir(fn){const k=key;return k?(...args)=>run(k,fn,args):fn}
 function impacto(e,k,c,d){
   if(k==='sasuke0'&&P?.ktF==='susanoo'&&P.ktFT>0)return;
   if(!k||!e)return;
   golpeHeroe(e,k,d);
    golpeJuego(e,k,d);
    if(cineIds.has(P.c.id))golpeCine(e,k,d);
   if(!NV.fxOn())return;
   const t=reloj();if(t-(lastHit.get(e)??-1)<.065)return;lastHit.set(e,t);
   const id=k.slice(0,-1);
   visual('kvHit',e.x,e.y,Math.min(42,(e.r||12)+13),.24,c||colors[id]?.[+k.slice(-1)]||W,P.angle).kv=k
 }
 NV.art.kvHit=(g,z,f)=>{
   const c=z.col,r=z.r;g.rotate(z.a);spark(0,0,r*(1-f),W,1-f,.5);
   arc(r*f,-2,2,c,1-f,3);
   wheel(6,z.seed,i=>{const x=r*f*(.65+i*.13);shard(x,0,7*(1-f),2,i%2?c:W)})
 };
 function marca(e){
   const id=players.find(q=>q.idx===e.ktMkO)?.c?.id;if(id==='gambito'){Nuevas.cinetica(e,Math.min(5,e.ktMk));return}
   const c=colors[id]?.[0]||Y;
   const n=Math.min(12,e.ktMk);for(let i=0;i<n;i++)at(0,0,-PI/2+(i-(n-1)/2)*Math.min(.38,3.6/n),()=>{
     const d=e.r+6;
     if(id==='wick'){at(d,0,0,()=>{ring(5,Y,1.3);line(W,1,-7,0,7,0);line(W,1,0,-7,0,7)})}else if(id==='skibidi'){nota(d,0,5,I)}else if(id==='raiden'){line(I,2,d-5,-2,d,1,d,-2,d+5,2)}else if(id==='ghostrider'){flame(d,0,4,F)}else if(id==='bruja'){shard(d,0,5,3,R)}else if(id==='jokerdc'){dot(d,0,4,G);arc(d,-.06,.06,K,1,1)}else if(id==='nobara'){line(K,4,d-4,0,d+8,0);line(W,2,d-4,0,d+8,0);line(R,3,d+7,-3,d+7,3)}
     else{dot(d,0,4,K);shard(d,0,4,2.5,c)}
   })
 }
 function cono(r,span,a){
   if(!key||key.endsWith('0')||P.c.id==='allmight')return;
   const z=visual('kvCono',P.x,P.y,r,.24,colors[P.c.id][+key.slice(-1)],a);
   z.span=span;z.kv=key;if(P.c.id==='geralt')z.v=((P.gtS||0)+4)%5
 }
 NV.art.kvCono=(g,z,f)=>{
   const r=z.r,a=z.span,c=z.col;g.rotate(z.a);arc(r,-a/2,a/2,c,.8*(1-f),2);
   if(cineIds.has(z.nvId)&&conoCine(z,f))return;
    if(gameIds.has(z.nvId)&&conoJuego(z,f))return;
    if(z.kv==='ichigo3'){for(let i=-6;i<=6;i++)at(0,0,i*.104,()=>shard(r*.53,0,r*.47,12,i%2?K:R));return}
   if(z.kv==='yuta1'){for(let i=0;i<4;i++)arc(r*((i+f)/4),-a/2,a/2,W,1-f,4);return}
   if(['itachi1','madara1','todoroki2'].includes(z.kv)){   // cono de fuego: llamas que salen rodando y crecen
     Trazos.cono(0,0,0,a/2,r,[255,120,30],.5*(1-f*.4),ctx);const n=NV.fxOn()?26:13;for(let i=0;i<n;i++){const q=Nuevas.sd(i*3.1+(z.seed||0)),u=(z.t*(1.5+q)+i/n)%1,b=(Nuevas.sd(i*7.7)-.5)*a*.92,d=r*(.1+.86*u);ctx.save();ctx.globalAlpha*=sat(u*7)*sat((1-u)*3.4);at(0,0,b+.06*sin(z.t*9+i),()=>Cerco.llama(d,0,r*(.05+.085*u)*(.8+.5*q),F,0,z.t,i));ctx.restore()}return}
   if(0){for(let i=-5;i<=5;i++)at(0,0,a*i/11,()=>{const d=r*(.7+.3*sin(i*8+z.t*24)**2);fill(c,22,0,d*.64,-12,d,0,d*.62,14);shard(d*.65,0,d*.25,6,Y)});return}
   ribbon(r*(.8+.2*f),-a/2,a,12,c,.84);ribbon(r*.88,-a/2,a,3,W,.9)
 };
 const heroIds=new Set(),gameIds=new Set(),cineIds=new Set();
 // técnicas que ya son un rayo con su propio dibujo (rayos.js): sin adornos encima de las manos ni de la boca
 const SOLORAYO=new Set(['genos1','mando1','korra1','ace1','harry1','itachi1','gumball3','gohan1','gohan2','cell3','bowser1','nyan1','yorha1','dk1','gon1','jinx2','trunks3']);
 function registrar(id,palette,times,...moves){
   meters[id]=NV.defs.find(d=>d.id===id)?.meter;book[id]=moves;colors[id]=palette;dur[id]=times;
   const variant=id==='nvlokit', a=variant?SKD.nvlokit:AIX[id];
   const sec=variant?a.evo.sec:EVO[id].sec;
   ['shoot','ab','sec','ult'].forEach((name,i)=>{
     const fn=variant&&i===2?sec[3]:a[name],k=id+i;
     a[name]=(...args)=>{
       if(i===0&&P.fireCd>0)return fn(...args);
       const x=P.x,y=P.y,ang=P.angle,v=id==='moonknight'?P.nvMk:id==='gon'?P.gnJ:id==='megumi'?P.mgS:id==='maki'?+!!P.mkW:id==='ichigo'?+(P.nvHollow>0):id==='kakashi'?P.kkLast:0;
       const ammo=P.ktM||0;
       const modo=gameIds.has(id)?modoJuego(id):cineIds.has(id)?modoCine(id):0;
       const start=zones.length;
       if(k==='harry2'||k==='wick1')tironCine(k);
       const result=run(k,fn,args);
       if(i===0&&P.ktFT>0&&['susanoo','adulto','monstruo'].includes(P.ktF))return result;
       if(['gon3','marceline3','freezer3','megumi3'].includes(k))return result;
       if(heroIds.has(id))inicioHeroe(k,start,x,y,ang);
       if(i===0&&result===false)return result;
       // El golpe ya se pinta en drawSlash. Evitamos dibujar un segundo puño sobre él.
       if(i===0&&slashes.length){
         const s=slashes[slashes.length-1];
         if(s.nvId===id&&s.t===0&&Escena.isPunch(s))return result
       }
       if(id==='mikasa'&&i===1&&ammo<1)return result;

       const life=times[i],gestoT=gameIds.has(id)||cineIds.has(id)?Math.min(.85,life):life;P.kvHasta=reloj()+gestoT;P.kvDur=gestoT;P.kvGesto=i;
       if(SOLORAYO.has(k)||k==='magneto3'||k==='leon3'||i===0&&(Bocas.custom.has(id)||Bocas.ports[id]?.type==='barrel'))return result;
       const z=visual('kvInicio',x,y,64,life,palette[i],ang);
       z.kv=k;if(heroIds.has(id)||gameIds.has(id)||cineIds.has(id))z.carga=ammo;z.v=id==='todoroki'?+!!P.tdS:v||0;z.dx=P.x-x;z.dy=P.y-y;
       if(!z.dx&&!z.dy)z.follow=true;
       if(gameIds.has(id)||cineIds.has(id)){
         z.v=modo;z.lado=P.nvSide||P.swing||1;z.combo=P.nvN||0;
         if(i===0&&slashes.length&&slashes[slashes.length-1].nvId===id)z.alcance=slashes[slashes.length-1].range;
         if(cineIds.has(id))lanzarCine(z,start);else prepararJuego(z,start);
       }
       if(id==='sasuke'&&i===1){const h=visual('kvChidori',P.x,P.y,36,.42,I,P.angle);h.follow=true}
       if(id==='gohan'&&i===1){const h=visual('kvMasenko',x,y,34,.34,Y,ang);h.follow=true}
       return result
     }
   });
   // La C en partida se invoca desde EVO, también cuando hay una variante.
   if(sec)sec[3]=a.sec;
   if(variant){a.melee=a.shoot;return}
   const old=a.ground;
   a.ground=(q,x,y)=>{old(q,x,y);estado(q,x,y,id)};
   signatures[id]={ray,pool,pet(z){const c=palette[3];arc(z.r+4,z.t*4,z.t*4+4,c,.7,1.6);if(z.kick)spark(z.r,0,10,W,.9)}}
 }
 NV.art.kvInicio=(g,z,f)=>{
   if(['hanzo3','allmight0','allmight1','allmight3','buzz1','buzz3','sasuke3','ghidorah0','ghidorah1','ghidorah3'].includes(z.kv))return;
   g.rotate(z.a);const t=z.t,c=z.col;g.lineCap='round';
   const k=z.kv,id=k.slice(0,-1);
   book[id][+k.slice(-1)](z,f,t,c);
   if(NV.fxOn()&&f<.45)halo(18,0,24,c,.45*(1-f))
 };
 function estado(q,x,y,id){
   if(Escena.mode(q))return;
   const m=meters[id],t=reloj(),r=q.c.r+10;
   at(q.x-x,q.y-y,q.angle,()=>{
     if(m&&q.ktM>0)arc(r,2,2+2.35*sat(q.ktM/m.max),m.c,.85,2.5);
     if(cineIds.has(id))estadoCine(q,id,t,r);
     if(gameIds.has(id))estadoJuego(q,id,t,r);
     if(heroIds.has(id))estadoHeroe(q,id,t,r);
     if(id==='freezer'){
       if(q.fzF>=4)wheel(6,t,()=>shard(r,0,7,3,Y));
       else for(let j=0;j<(q.fzF||0)+1;j++)dot(-r,6*j-7,2.4,H)
     }
     if(id==='todoroki'&&q.tdT)arc(r,PI/2,PI/2+PI*sat(Math.abs(q.tdT)/100),q.tdT>0?F:I,.92,3);
     if(id==='mikasa'&&q.mkxF>0)arc(r,2,2+T*sat(q.mkxF/5),R,.9,3);
     if(id==='zenitsu'&&q.ktM>0)for(let j=0;j<q.ktM;j++)shard(-r,7*j-8,5,2,Y);
     if(id==='megumi')for(let i=0;i<4;i++)dot(-r,(i-1.5)*6,2.3,i===(q.mgS||0)?W:V);
     if(q.ktFT>0&&q.ktF&&!cineIds.has(id)&&!gameIds.has(id)&&!heroIds.has(id)){
       const c=colors[id][3];arc(r+5,0,T*sat(q.ktFT/(q.ktFM||1)),c,.8,2);
       switch(q.ktF){
        case 'bestia':wheel(6,t,()=>lightning(r+6,5,t,R));break;
        case 'susanoo':ribs(46,V,t);break;
        case 'bankai':for(let i of [-1,1])shard(-31,12*i,23,4,K);break;
        case 'jambe':flame(-20,12,25,I);break;
        case 'godspeed':wheel(4,t*5,()=>lightning(37,6,t,I));break;
        case 'adulto':fill(K,-12,-12,-78,0,-15,12);break;
        case 'despierta':wheel(5,t,()=>petal(30,H));break;
        case 'zenin':wheel(3,t,()=>arc(32,0,1.45,G,.8,2));break;
        case 'requiem':wheel(6,t,()=>petal(30,Y));break;
        default:wheel(4,t,()=>shard(r,0,6,3,c))
       }
     }
   })
 }

 // Motivos dibujados en coordenadas del actor. El frente es +X.
 function flame(x,y,r,c){if(c!==K&&Cerco.llama(x,y,r,c,0,game?game.t:0))return;at(x,y,0,()=>{fill(c,-r*1.6,-r*.6,-r*.44,-r*.36,-r*.93,-r,r*.55,-r*.41,r,0,r*.58,r*.55,-r*1.33,r*.75,-r*.72,r*.18);shard(0,0,r*.86,r*.38,c===K?V:W)})}
 function flower(r,c,t,n=6){wheel(n,t,()=>petal(r,c))}
 function petal(r,c){oval(r*.73,0,r*.26,r*.115,c,.73,0,.4);line(W,1,r*.48,0,r*.82,0)}
 function cut(x,y,a,r,c,w=7){at(x,y,a,()=>{shard(0,0,r,w,c);spark(r*.45,0,w*1.6,W,.9,.4)})}
 function ribs(r,c,t){for(let j of [-1,1])for(let i=0;i<5;i++){const x=(i-2)*r*.35;path(c,.83,5,x-8,20*j,x-16,j*r*.85,x+8,j*r,x+19,j*r*.76);path(W,.7,1,x-16,j*r*.85,x+8,j*r)}}
 function eye(r,t,c=R){dot(0,0,r,K);dot(0,0,r*.87,c);dot(0,0,r*.21,K);wheel(3,t,()=>{dot(r*.58,0,r*.16,K);fill(K,r*.48,0,r*.81,-r*.4,r*.72,0)})}
 // Golpe de puño: el puño ya es el de la ficha (posturas.js); aquí solo va el aire que empuja, sin manos postizas
 function fist(x,y,r,c){if(r<=.05)return;const g=ctx;g.save();g.translate(x,y);const luna=(k,col,a)=>{g.beginPath();g.ellipse(-r*.45,0,r*1.35*k,r*1.25*k,0,-1.05,1.05);g.ellipse(-r*.95,0,r*1.42*k,r*1.08*k,0,.93,-.93,true);g.closePath();const o=g.globalAlpha;g.globalAlpha=o*a;g.fillStyle=col;g.fill();g.globalAlpha=o};
  luna(1.12,c,.85);luna(.94,W,.92);for(let j of [-1,0,1])line(j?W:c,Math.max(1,r*.13),-r*(j?1.7:2.1),j*r*.62,-r*(j?.55:.3),j*r*.5);g.restore()}
 function volley(n,r,c,f){for(let j=0;j<n;j++){const h=(f*3+j*.37)%1;ctx.save();ctx.globalAlpha*=sin(h*PI);fist(28+r*h,(j%2?1:-1)*(11+j*4),10+j,c);ctx.restore()}}
 function spiral(n,r,t,c){if(r>46&&Cerco.remolino(r,t<0?t:-t,c,W,.85))return;wheel(n,t,()=>{ctx.beginPath();for(let j=1;j<=24;j++){const a=j/10;ctx.lineTo(cos(a)*r*j/24,sin(a)*r*j/24)}NV.paint.ink(c,.8,3)})}
 function seal(r,t,c,n=6){ring(r,c,2);ring(.81*r,c,1);wheel(n,t,()=>{line(c,2,r,0,r*cos(T*2/n),r*sin(T*2/n));dot(r,0,3,W)})}
 function motes(n,r,t,c){wheel(NV.fxOn()?n:Math.ceil(n/2),t,i=>{const h=(t*.86+i*.618)%1;spark(r*(.35+.65*h),0,3+6*sin(h*PI),c,1-h,i)})}
 function bolts(n,r,t,c){wheel(n,t,()=>{ctx.translate(14,0);lightning(r-14,r*.15,t,c)})}
 function wings(r,c,f){for(let j of [-1,1])for(let i=0;i<5;i++)cut(-i*r*.15,j*(r*.54-i*2),j*(1.15+f*.4-i*.17),r*(.5-i*.055),c,5)}
 function orbit(n,r,t,c){wheel(n,t,()=>{ribbon(r,0,4/n,10,c,.94);spark(r,0,8,W,.9)})}
 function ball(x,y,r,c){halo(x,y,r*1.9,c,.75);dot(x,y,r,c);dot(x+1,y,r*.58,W)}
 function target(z,fn){at(z.dx*cos(z.a)+z.dy*sin(z.a),z.dy*cos(z.a)-z.dx*sin(z.a),0,fn)}
 function slash(x,r,t,c){at(x,0,0,()=>ribbon(r,-1.2+t,.98,9,c,.98))}
 function bolt(x,r,t,c){at(x,0,0,()=>lightning(r,9,t,c))}
 function nail(x,y,a,c){at(x,y,a,()=>{line(K,5,-12,0,12,0);line(c,2,-12,0,12,0);line(c,3,-10,-4,-10,4)})}
 function rose(r,t){flower(r,H,t,7);flower(r*.64,R,-t,5);dot(0,0,4,Y)}
 function chain(L,t,c){for(let j=0;j<L;j+=11)oval(j,5*sin(t*16+j*.05),6,2.4,c,.9,1.6,j%2?.4:-.4)}
 function fang(x,a,r,c){at(x,0,a,()=>{fill(c,-r,-5,r,0,-r,6);for(let i=-3;i<3;i++)fill(K,i*r/4,4,i*r/4+5,-1,i*r/4+5,4)})}
 function rays(n,r,t,c){wheel(n,t,()=>shard(r*.7,0,r*.3,3,c))}
 function boot(r,t,c){at(0,0,t,()=>{line(K,11,14,0,r,0);line(c,6,14,0,r,0,r+3,-12);spark(r,0,16,W,1)})}
 function dragon(r,t,c){for(let j=0;j<12;j++){const a=(j-6)*.31;flame(r*.65*cos(a),r*.65*sin(a),5+j*.75,c)}}
 // Básico, derecho, C y Q. Duración visual independiente de la recarga.
 registrar('gohan',[W,Y,I,R],[.15,.42,.67,1.28],
 (z,f)=>ball(21,-10,7*(1-f),R),
 (z,f,t)=>{ball(-11+32*sat(f*3),0,13,Y);rays(8,33,t,Y)},
 (z,f,t)=>{at(-27,-22,0,()=>{wings(21,I,.5);dot(0,0,12,'#447baa');line(I,6,0,0,18,8)});ball(23,5,21*sat(f*1.5),I);spiral(3,44,-t*7,I)},
 (z,f,t)=>{ball(7,-12,7+7*f,V);bolts(6,42,t,R);orbit(2,50*(1-f),-t*7,Y)});
 registrar('freezer',[H,V,V,F],[.14,.42,.74,.7],
 (z,f)=>spark(25,-12,16,H,1-f), (z,f,t)=>at(22,-12,0,()=>orbit(2,17,t*14,H)),
 (z,f)=>{for(let j of [-1,1])line(V,3,20,16*j,41,20*j,51,7*j)},(z,f,t)=>{ball(24,-11,15,F);motes(11,60,-t,Y)});
 registrar('cell',[G,G,I,Y],[.2,.4,3,1.88],
 (z,f)=>{for(let i of [-1,1])ball(25,11*i,6,G)},(z,f,t)=>{chain(44,t,G);fang(47,0,12,K)},
 (z,f,t)=>wheel(6,t,()=>shard(30,0,7,5,G)),(z,f,t)=>{bolts(7,40+30*f,t,G);ring(67*(1-f),Y,4);motes(9,65,-t,W)});
 registrar('trunks',[V,F,W,I],[.2,.39,.59,.94],
 (z,f)=>cut(48,0,1.7-f,40,V,4),(z,f,t)=>{seal(23,t*12,Y,3);ball(25,0,18*f,F)},
 (z,f)=>target(z,()=>cut(0,0,Math.floor(f*6)*2.4,91,W)),(z,f,t)=>{motes(16,87,-t,I);cut(48,0,0,64,I,17)});
 registrar('buu',[H,H,H,R],[.25,.4,.48,2.1],
 (z,f)=>oval(25,0,8+f*6,7,H),(z,f,t)=>{line(H,5,-11,0,3,-22,26,-8);spark(26,-8,17,Y,1-f)},
 (z,f)=>{for(let j=0;j<7;j++)oval(j*36,9*sin(j+f*9),26,9,H,.55)},(z,f,t)=>{ring(221*((t/.35)%1),H,5,1-(t/.35)%1);motes(11,83,t,R)});
 registrar('sasuke',[V,I,K,V],[.19,.47,.7,1.1],
 (z,f,t)=>bolt(16,65,t,V),(z,f,t)=>{ball(19,-13,15,I);at(19,-13,0,()=>bolts(8,42,t,I))},
 (z,f,t)=>at(18,-7,0,()=>eye(14,t*7)),(z,f,t)=>{ribs(66,V,t);wings(88,V,f);cut(46,0,0,46,I)});
 registrar('kakashi',[I,I,R,V],[.17,.47,.71,.9],
 (z,f)=>nail(23,-9,-.35,I),(z,f,t)=>{for(let i=-1;i<=1;i++)at(12,9*i,i*.16,()=>bolt(0,84,t,I))},
 (z,f,t)=>{at(18,9,0,()=>eye(15,-t*6));if(!z.v)wheel(4,t,()=>{dot(37,0,6,W);for(let i=-1;i<2;i++)dot(45,5*i,2,I)})},
 (z,f,t)=>{spiral(3,52*(1-f),-t*9,V);at(17,6,0,()=>eye(11,t*4))});
 registrar('itachi',[R,F,K,R],[.21,.43,.69,3],
 (z,f,t)=>at(24,0,0,()=>rays(4,16,t*16,R)),(z,f,t)=>flame(50+128*f,0,24+16*f,F),
 (z,f,t)=>wheel(6,t,i=>at(26+71*f,0,i,()=>wings(22,K,f))),(z,f,t)=>{eye(18,t*2);wheel(3,t,()=>arc(46,0,1.5,R,.93,4))});
 registrar('madara',[R,F,V,F],[.24,.6,1.44,1.4],
 (z,f)=>at(42,0,-1+f*2,()=>{oval(0,0,22,12,W,.72);dot(4,0,5,R)}),
 (z,f)=>{for(let i=-3;i<=3;i++)at(0,0,i*.16,()=>flame(62+190*f,0,24+i*2,F))},
 (z,f,t)=>{ribs(62,V,t);cut(84,0,sin(t*13),94,V,12)},(z,f,t)=>{ring(41,V,2);wheel(6,t,()=>dot(41,0,5,K));motes(14,69,-t,F)});
 registrar('zoro',[G,G,G,Y],[.22,.47,1.4,2.1],
 (z,f)=>{for(let j=-1;j<=1;j++)cut(54,0,j*.32+.74-f,32,G,2.6)},
 (z,f)=>{for(let j=-1;j<=1;j++)cut(138,0,j*.23,141,G,5);spark(138,0,29,W,1-f)},
 (z,f,t)=>spiral(3,128,t*10,G),(z,f,t)=>{wheel(3,t*2,()=>{dot(36,0,9,'#496749');for(let j=-1;j<=1;j++)cut(81,0,j*.51,41,j?G:Y,3)})});
 registrar('sanji',[Y,F,I,I],[.17,.38,.45,1.7],
 (z,f)=>boot(56,f*1.3-.6,Y),(z,f)=>target(z,()=>{boot(43,1.7-f*3,F);flame(33,0,17,F)}),
 (z,f,t)=>{for(let i=0;i<5;i++)at(i*60,i%2?14:-14,0,()=>arc(18*f,-2,2,W,.8,3))},
 (z,f,t)=>{boot(92,t*17,I);wheel(4,t*12,()=>flame(88,0,19,I))});
 registrar('ace',[F,F,G,F],[.2,.54,1.2,1.6],
 (z,f)=>flame(28,-9,10,F),(z,f)=>{flame(42,0,24,F)},
 (z,f,t)=>wheel(9,t,i=>ball(34+42*f,0,3+2*sin(t*8+i),G)),(z,f,t)=>{orbit(5,38+25*f,t*5,F);rays(13,54,t,Y)});
 registrar('megumi',[V,V,I,V],[.21,.79,.53,1.3],
 (z,f)=>{oval(25,0,19,10,K);dot(31,0,5,V)},
 (z,f,t)=>{if(z.v===0)for(let j of [-1,1])at(31,j*20,0,()=>{dot(0,0,10,j>0?K:W);fill(V,-4,-7,-12,-12,-9,0)});
 else if(z.v===1)wings(56,F,f);else if(z.v===2){dot(25,0,15,G);line(H,4,26,0,120*f,0)}else{for(let j of [-1,1])oval(29,j*19,15,12,V);line(I,9,20,0,59,0,57,14)}},
 (z,f,t)=>wheel(4,t,i=>dot(37,0,7,i===(z.v+1)%4?W:V)),(z,f,t)=>{spiral(4,150,t*2,K);motes(12,94,t,V)});
 registrar('nobara',[W,Y,F,R],[.17,.5,.5,.51],
 (z,f)=>nail(28,0,.2-f*.4,W),(z,f)=>at(42,0,0,()=>{dot(0,-12,7,Y);line(Y,7,0,-6,0,9);line(Y,4,-13,-5,13,-5);line(Y,4,-8,17,0,6,8,17);nail(0,0,1.1,W);spark(0,0,25*f,R,1)}),
 (z,f,t)=>wheel(6,t,()=>nail(32,0,.4,W)),(z,f,t)=>target(z,()=>{bolts(8,97,t,R);rays(7,79,t,K)}));
 registrar('yuta',[V,W,G,H],[.2,.56,1.19,1.6],
 (z,f)=>cut(58,0,2-f,43,V),(z,f)=>{for(let j of [-1,1])arc(24,-.6+j, .6+j,K,1,6);dot(23,0,5,W)},
 (z,f,t)=>{flower(48,G,-t);wheel(4,t,()=>{line(W,3,31,-6,31,6);line(W,3,25,0,37,0)})},
 (z,f,t)=>{ring(38,Y,5);at(-32,0,0,()=>{ribs(51,W,t);dot(0,0,10,H)})});
 registrar('toji',[W,I,R,V],[.2,.47,.66,1.15],
 ()=>{},(z,f,t)=>{chain(55,t,W);spark(14,-12,14,I,1-f)},
 (z,f,t)=>wheel(3,t*11,()=>{chain(75,t,W);line(R,9,73,0,139,0);line(W,2,80,-3,137,-3)}),
 (z,f,t)=>{rays(6,55,t,K);cut(26,0,t*12,45,W,3)});
 registrar('maki',[G,G,Y,G],[.21,.47,.46,1.1],
 (z,f)=>z.v?fang(48,.52-f,34,Y):cut(66,0,.95-f*2,49,G,4),
 (z,f,t)=>{orbit(2,154,t*13,G);at(0,0,f*T,()=>{line(R,4,0,0,117,0);fang(131,0,24,W)})},
 (z,f)=>{cut(26,0,f*PI,37,z.v?G:Y);spark(23,0,22,W,1-f)},(z,f,t)=>{wheel(8,t,()=>line(G,3,26,-5,45,0,36,9));motes(16,96,t,G)});

 registrar('zenitsu',[Y,Y,Y,Y],[.15,.42,1.1,.69],
 (z,f,t)=>{bolt(18,71,t,Y);shard(44,0,42,2,W)},(z,f,t)=>{wheel(5,t,()=>fill(Y,25,-5,42,0,25,5));bolt(12,112,t,Y)},
 (z,f,t)=>wheel(7,0,i=>at(28+8*sin(i+t*24),0,0,()=>line(Y,3,0,-6,8,0,3,4,11,8))),
 (z,f,t)=>{dragon(75,t,Y);bolts(6,79,t,Y)});
 registrar('rengoku',[F,F,Y,R],[.22,.51,.57,.84],
 (z,f)=>{slash(0,79,1.35*f,F);flame(61,44*(f-.5),12,Y)},
 (z,f,t)=>{at(0,0,f*PI,()=>arc(46,0,PI,Y,1,7));flame(200*f,0,23,F)},
 (z,f,t)=>{for(let j=-2;j<=2;j++)at(0,0,j*.22,()=>flame(91+123*f,0,18,Y))},
 (z,f,t)=>{dragon(73,t,F);at(19,0,0,()=>rays(11,49,t,Y))});
 registrar('inosuke',[I,W,I,W],[.19,.32,.82,1.28],
 (z,f)=>{for(let j of [-1,1])fang(48,j*(.68-f),37,I)},
 (z,f)=>{for(let j of [-1,1])fang(78,j*(f-.5)*1.6,61,W)},
 (z,f,t)=>{arc(400*f,-PI,PI,I,1-f,2);wheel(10,0,()=>line(I,1,22,0,47,3,70,-3,94,0))},
 (z,f,t)=>wheel(2,t*15,()=>fang(68,.18,47,W)));
 registrar('nezuko',[H,R,H,H],[.18,.52,.71,1.2],
 (z,f)=>{boot(52,.4-f,H);petal(45,R)},(z,f,t)=>{flower(126,H,t,9);wheel(7,t,()=>flame(115*f,0,21,R))},
 (z,f,t)=>{orbit(4,58-39*f,-t*8,H);shard(-22,0,9,4,G)},
 (z,f,t)=>{flower(68,R,t,8);for(let j of [-1,1])line(G,3,0,j*20,-25,j*36,-39,j*26)});
 registrar('todoroki',[I,I,F,W],[.2,.53,.49,1.5],
 (z,f)=>{if(z.v)flame(22,-12,9,F);else shard(22,12,11,5,I)},(z,f,t)=>{for(let i=-2;i<=2;i++)shard(36+f*(56-i*i*8),13*i,32,8,I)},
 (z,f)=>{for(let i=0;i<4;i++)flame(38+i*33,8*sin(f*8+i),17+i*4,F)},
 (z,f,t)=>{arc(47,-PI/2,PI/2,I,.9,6);arc(47,PI/2,3*PI/2,F,.9,6);if(f>.7)motes(16,123,t,W)});
 registrar('allmight',[Y,I,Y,R],[.19,.42,.49,1.23],
 (z,f)=>fist(29+32*f,-7,14,Y),(z,f,t)=>{fist(39,0,26,R);rays(8,62,t,Y)},
 (z,f)=>target(z,()=>{rays(13,152*f,.2,Y);ring(157*f,W,2,1-f)}),
 (z,f,t)=>{spiral(5,94*(1-f),t*11,I);fist(22+55*f,0,24,Y);orbit(3,62,t*8,R)});
 registrar('ichigo',[F,I,K,R],[.23,.38,.95,1.45],
 (z,f)=>{cut(51,0,1.13-2*f,49,K);slash(0,78,1.5*f,F)},
 (z,f)=>at(12,0,0,()=>{ribbon(46,-1.3,2.6,19,z.v?K:I,1);arc(46,-1.3,1.3,z.v?R:W,1,2)}),
 (z,f,t)=>{orbit(3,61-f*33,t*6,K);motes(12,64,-t,R)},(z,f,t)=>{wheel(9,t,()=>shard(59*(1-f)+27,0,28,6,K));bolt(0,81,t,R)});
 registrar('levi',[W,I,W,R],[.18,.29,.9,1.19],
 (z,f)=>{cut(47,-12,.8-f,33,W,2);cut(47,12,-.8+f,33,I,2)},
 (z,f)=>{for(let j of [-1,1])line(W,1,0,j*16,43,0,51,j*6)},
 (z,f,t)=>{orbit(2,104,t*22,W);orbit(2,82,t*22+1,I)},(z,f,t)=>{wheel(4,t*12,()=>cut(42,0,.4,28,W,2));arc(39,0,4,R,1,3)});
 registrar('mikasa',[R,F,R,Y],[.21,.38,1.2,1.3],
 (z,f)=>{cut(47,0,2-f,41,W,3);cut(43,0,f-2,41,R,3)},
 (z,f,t)=>{for(let j of [-1,1])flame(16,14*j,12,F)},
 (z,f,t)=>{for(let j=0;j<12;j++)line(R,8,-j*6,17+sin(t*8+j*.4)*8,-j*6-6,17+sin(t*8+j*.4+.4)*8);arc(23,1,5,H,1,4)},
 (z,f,t)=>wheel(6,t,()=>{nail(47,0,0,W);flame(26,0,8,F)}));
 registrar('saitama',[R,R,Y,W],[.17,.65,.43,.93],
 (z,f)=>{fist(37+26*f,0,13,R);arc(66,-.5,.5,W,.9,3)},
 (z,f)=>volley(5,66,R,f),(z,f)=>{ring(66*f,Y,3);target(z,()=>{ring(150*f,W,4);rays(7,140*f,0,'#deb88b')})},
 (z,f,t)=>{fist(23+24*f,0,23,R);for(let j of [-1,1])line(W,3,-58,j*41,7,j*26,47,j*17)});
 registrar('genos',[F,F,I,Y],[.15,.56,.45,1.19],
 (z,f)=>{ball(25,11,7,Y);ring(24,F,1)},(z,f,t)=>at(22,0,0,()=>{wheel(8,t*6,()=>shard(22,0,8,4,F));ball(0,0,14,Y)}),
 (z,f)=>{for(let j of [-1,1])flame(44,14*j,21,I)},(z,f)=>{volley(6,98,F,f);bolt(18,49,f,Y)});
 registrar('gon',[G,Y,I,Y],[.22,.55,.47,1.06],
 (z,f)=>{line(W,1,15,12,80,-13+26*f,112,0);dot(112,0,4,R)},
 (z,f,t)=>{if(!z.v){halo(64,0,28,Y,.36);fist(64,0,20,Y)}else if(z.v===1){seal(38,t,G,5);ball(29,0,18,Y)}else for(let j of [-1,1])cut(61,0,j*(1-f)*.5,50,I)},
 (z,f)=>{line(W,2,18,-15,49,9*sin(f*8));dot(49,9*sin(f*8),6,R)},
 (z,f,t)=>{rays(14,86,-t,Y);fill(K,-12,-14,-102,0,-12,14);fist(45,0,24,G)});
 registrar('killua',[I,I,W,I],[.15,.44,.38,1.5],
 (z,f,t)=>{for(let i=-1;i<=1;i++)cut(46,12*i,.61-f,26,I,2)},
 (z,f,t)=>{ball(26,0,13,I);for(let j of [-1,1])at(16,14*j,-j*.3,()=>bolt(0,57,t,I))},
 (z,f)=>target(z,()=>{for(let j=-2;j<=2;j++)cut(0,j*9,-.73,42,W,2)}),(z,f,t)=>{spiral(4,56,t*16,I);bolts(5,71,t,I)});
 registrar('giorno',[Y,Y,G,Y],[.16,.65,.87,1.63],
 (z,f)=>{fist(42,11,11,Y);flower(36,G,f,4)},(z,f)=>{volley(6,73,Y,f);wings(32,V,f)},
 (z,f,t)=>{flower(59*f,G,t,9);motes(13,61,t,Y)},(z,f,t)=>{wings(71,Y,f);seal(51,-t*3,Y,7);at(34,0,0,()=>eye(11,t,V))});
 registrar('joseph',[Y,Y,V,R],[.21,.43,.63,.79],
 (z,f,t)=>{orbit(2,31,t*11,Y);spark(24,7,9,W,1-f)},
 (z,f,t)=>{rays(12,69,t,Y);fist(62,0,15,Y);bolt(21,83,t,Y)},
 (z,f,t)=>wheel(7,t,()=>{line(V,4,15,0,65,21,124,-16,212,0);for(let j=0;j<4;j++)fill(V,73+j*29,12,86+j*29,-13,75+j*29,-24)}),
 (z,f,t)=>{for(let i=0;i<5;i++)oval(-20-i*18,9*(i%2?1:-1),9,4,Y,1-f);motes(8,66,t,W)});
 registrar('power',[R,R,R,H],[.23,.5,.75,1.03],
 (z,f)=>{line(R,6,11,8,65,19-38*f);cut(65,19-38*f,PI/2,21,R,12)},
 (z,f)=>{line(R,10,14,0,96,0);line(R,31,96,-33,96,33);line(H,4,106,-32,106,32)},
 (z,f,t)=>{for(let i=0;i<6;i++)if(t>i*.06)fang(27+24*i,0,18,R)},
 (z,f,t)=>{wheel(8,t,()=>fang(49+40*sat((f-.5)*3),0,23,R));motes(15,77,-t,H)});
 registrar('jinwoo',[V,V,V,I],[.16,.88,.57,1.6],
 (z,f)=>{fang(48,.92-f,36,V);fang(47,-.92+f,36,K)},
 (z,f,t)=>{wheel(4,t,()=>{oval(42,0,19,12,K);cut(45,0,0,14,V,2)});ring(66*f,V)},
 (z,f,t)=>{for(let i=-2;i<=2;i++)line(V,4,15,4*i,54-i*i*5,12*i,62-i*i*5,9*i)},
 (z,f,t)=>{wheel(9,t,()=>{shard(72,0,28,9,K);shard(74,0,13,2,V)});wings(46,I,f)});
 registrar('yor',[Y,H,R,R],[.21,.39,.61,1.66],
 (z,f)=>{for(let j of [-1,1])shard(25,j*11,14,2,Y)},(z,f)=>target(z,()=>{boot(48,2.4-4*f,R);rose(28,f)}),
 (z,f,t)=>{rose(58,t*7);orbit(6,63,t*7,Y)},(z,f,t)=>{wheel(5,t,()=>at(57,0,t,()=>rose(16,t)));cut(0,0,-.8,53,R,3)});
 registrar('fern',[V,V,I,W],[.17,.64,1.1,2.48],
 (z,f)=>at(28,-9,0,()=>seal(12,f,V)),(z,f,t)=>{seal(36,t*4,V,8);wheel(7,t,()=>ball(37,0,5,W))},
 (z,f,t)=>{wheel(6,t,()=>at(37,0,0,()=>seal(15,0,I,6)))},
 (z,f,t)=>{seal(64,-t*2,V,9);wheel(7,t,()=>at(69,0,0,()=>seal(15,t,W,5)))});

 function bala(b,k){
   const t=reloj(),r=b.r,c=b.color,id=b.o?.c?.id||b.kv?.slice(0,-1);
   if(id==='perry'&&k==='ring'){
     ctx.rotate(8*t);oval(0,0,r*1.35,r*.82,'#6e391c');oval(0,0,r*.85,r*.68,K);oval(0,-2,r*.76,r*.52,'#b36a31');line(Y,1,-7,-2,4,0);return true
   }
   if(cineIds.has(id))return balaCine(id,b,k,t);
   if(gameIds.has(id))return balaJuego(id,b,k,t);
    if(heroIds.has(id))return proyectilHeroe(id,b,k,t);
   if(!book[id])return false;
   if(id==='toji'&&b.o&&Number.isFinite(b.x)&&Number.isFinite(b.o.x)){
     const a=Math.atan2(b.vy,b.vx),dx=b.o.x-b.x,dy=b.o.y-b.y;
     at(0,0,Math.atan2(dy,dx)-a,()=>chain(Math.hypot(dx,dy)/(b.sz||1),t,'#adb5c2'))
   }
   switch(id){
    case 'gohan':Nuevas.F.kiBestia(r*1.45,t,b);break;
    case 'freezer':if(k==='blade'){ctx.rotate(t*12);ring(r,H,4);orbit(3,r+2,t*9,W);dot(0,0,3,K)}else shard(0,0,19,3,H);break;
    case 'cell':oval(0,0,r,r,G);wheel(3,t*7,()=>dot(3,0,1.5,K));break;
    case 'trunks':if(k==='blade')ribbon(r,-1.5,3,6,V,1);else{flame(0,0,r,F);orbit(3,r,t*10,Y)}break;
    case 'buu':oval(0,0,r*1.4,r,H);dot(2,-3,2,W);dot(-11,1,3,H);break;
    case 'kakashi':if(k==='bolt'){wings(16,I,.6);lightning(22,6,t,I);break}line(K,4,-13,0,0,0);ring(3,I);shard(5,0,10,5,'#67829d');break;
    case 'itachi':wheel(4,t*19,()=>fill(K,0,-3,10,1,2,4));ring(3,R);break;
    case 'ace':flame(0,0,r,F);at(-5,0,0,()=>arc(8,1,5,Y,.95,2));break;
    case 'megumi':oval(0,0,9,6,K);spiral(2,8,t*6,V);break;
    case 'nobara':nail(0,0,0,W);break;
    case 'toji':line(K,4,-13,0,1,0);fill(W,0,-3,7,-5,5,-2,15,-1,9,2,10,6,6,4,0,4);break;
    case 'maki':line(R,4,-24,0,10,0);line(Y,2,6,-4,6,4);fill(W,7,-3,19,-3,27,6,18,2,7,2);break;
    case 'inosuke':fang(0,0,11,I);break;
    case 'todoroki':if(k==='fire')flame(0,0,9,F);else{shard(0,0,14,7,I);line(W,1,-5,-5,0,0,-5,5)}break;
    case 'ichigo':ribbon(r*1.42,-1.43,2.86,16,c,1);arc(r*1.42,-1.43,1.43,c==='#111827'?R:W,1,3);break;
    case 'mikasa':line('#a1b4bf',7,-17,0,8,0);shard(8,0,9,4,Y);flame(-20,0,6,F);break;
    case 'genos':shard(-6,0,19,r,F);path(Y,1,2,-13,-4,1,-4,6,0,1,4,-13,4);break;
    case 'gon':ball(0,0,r,Y);flower(r,G,t);break;
    case 'killua':ctx.translate(-22,0);lightning(30,8,t,I);break;
    case 'joseph':ctx.rotate(16*t);line(W,2,-8,0,8,0);for(let j of [-1,1]){dot(8*j,0,5,'#566588');dot(8*j,-2,2,W)}arc(12,0,4,Y,.85,2);break;
    case 'power':fang(0,0,22,R);dot(-8,0,4,H);break;
    case 'yor':line(Y,3,-13,0,9,0);shard(5,0,12,2,Y);at(-12,0,0,()=>ring(3,Y));break;
    case 'fern':shard(0,0,24,r,V);line(W,2,-16,0,11,0);oval(-6,0,2,7,W,.92,1);break;
    default:return false
   }
   return true
 }
 function ray(z,f){
   const L=z.len||0,w=z.r,t=z.t,c=z.col,x=L*sat(f*2.7),id=z.nvId;
   switch(id){
    case 'gohan':{
     const q=z.kv==='gohan3',family=z.kv==='gohan2';
     path(c,.38,2*w,0,0,L,0);line(W,Math.max(2,w*.55),0,0,L,0);
     if(q){for(let j=0;j<L;j+=11)line(Y,3,j,w*sin(j*.07-t*24),Math.min(j+11,L),w*sin((j+11)*.07-t*24))}
     else for(let j of [-1,1]){line(c,3,0,j*w,L,j*w*.67);if(family)oval(x,0,7,w*1.2,I,1,3)}
     spark(L,0,2*w,W,1-f);break}
    case 'cell':if(w<10){line(G,10,0,0,L,0);for(let j=0;j<L;j+=10)line(K,2,j,-5,j+2,5);fang(L,0,11,Y)}else{line(G,w,0,0,L,0);lightning(L,w,t,Y)}break;
    case 'trunks':fill(I,0,-w*.44,L*.82,-w,L,0,L*.82,w,0,w*.44);line(W,6,0,0,L,0);line(Y,7,34,-w,34,w);break;
    case 'buu':if(z.k==='trail')return false;line(H,5,0,0,L,0);at(L,0,t*8,()=>{dot(0,0,12,H);for(let i of [-1,1])fill(I,i*10,0,i*21,-8,i*21,8)});break;
    case 'sasuke':lightning(L,w*.7,t,I);if(z.k==='beam'){shard(L*.5,0,L*.5,w*.54,V);fang(L-20,0,24,I)}else at(x,0,0,()=>bolts(6,45,t,I));break;
    case 'kakashi':for(let i of [-1,1])at(0,i*7,0,()=>lightning(L,12,t+i,I));cut(x,0,.76,36,W,3);break;
    case 'itachi':flame(x,0,w,F);break;
    case 'zoro':for(let j of [-1,0,1])line(j?G:W,3,0,-j*w,L,j*w);break;
    case 'ace':for(let j=-1;j<2;j++)at(0,j*15,0,()=>{path(F,.74,12,0,0,L,0);flame(x,0,16,Y)});fist(x,0,w,F);break;
    case 'yuta':line(H,w,0,0,L,0);line(W,7,0,0,L,0);for(let i=0;i<8;i++)oval(L*((i/8+t)%1),0,5,w,W,.83,2);break;
    case 'zenitsu':lightning(L,w*.86,t,Y);line(W,3,0,0,L,0);if(w>=40)at(x,0,0,()=>dragon(51,t,Y));break;
    case 'rengoku':for(let j=0;j<L;j+=33)flame(j,12*sin(j*4+t*8),w*.56,F);arc(w,0,T,Y,.6,3);break;
    case 'todoroki':for(let j=0;j<L;j+=30){const h=w*(.6+.38*sin(j*7));fill(I,j,-h,j+30,0,j,h,j-10,0);line(W,2,j,-h,j,0,j+30,0)}break;
    case 'allmight':for(let i=0;i<6;i++)oval(L*((t*2+i/6)%1),0,11,w,I,.9,3);shard(L*.5,0,L*.5,5,W);break;
    case 'ichigo':path(K,.7,24,0,0,L,0);lightning(L,29,t,R);break;
    case 'levi':for(let j of [-1,1])line(W,1.6,0,j*14,L,0,L-8,j*6);break;
    case 'saitama':for(let j of [-1,1])for(let i=0;i<15;i++)oval(L*i/15,j*(39+f*72+sin(i)*10),71,24,W,.23);shard(L/2,0,L/2,12,Y);break;
    case 'genos':for(let i=-2;i<=2;i++)line(i?F:W,7,0,i*6,L,i*16);ball(x,0,w*.68,Y);break;
    case 'gon':if(w<4){line(W,2,0,0,L,0);dot(L,0,6,R);at(L,0,0,()=>arc(12,-.5,3,W,1,2))}else{shard(L/2,0,L/2,w,G);line(W,3,0,0,L,0)}break;
    default:return false
   }return true
 }
 function pool(z,f,r,q){
   const t=z.t,c=z.col;
   switch(z.nvId){
    case 'freezer':if(z.k==='mark'){wheel(6,t,()=>{const d=r*(1-q*.85);shard(d,0,10,6,V);line(W,1,d+10,0,r,0)})}
      else{dot(0,0,r*.86,F);orbit(5,r*.88,t*4,Y);motes(12,r,t,Y);if(z.boomR)arc(z.boomR,0,T,F,.64*q,2)}break;
    case 'madara':{const d=r*(.16+.63*q);dot(0,0,d,'#593441');wheel(9,t*.3,i=>{shard(d*.65,0,d*.29,8,'#be6235');line(F,2,d,0,d*.65,9,d*.46,0)});orbit(3,d,t,F);break}
    case 'kakashi':spiral(5,r,-t*6,V);dot(0,0,24,K);orbit(3,33,-t*5,W);break;
    case 'itachi':if(r<200){wheel(6,t,()=>flame(r*.65,0,13,K));break}wheel(9,t*.18,()=>{path(R,.66,2,r*.29,0,r*.94,0);line(K,6,r*.73,-24,r*.73,24)});break;
    case 'zoro':orbit(5,r*.89,t*9,G);orbit(3,r*.61,-t*8,W);break;
    case 'ace':if(z.grow){orbit(7,r*.86,t,F);orbit(4,r*.61,-t,Y);motes(11,r,t,F);break}if(z.k==='mark'){ball(0,0,7+q*7,G);wings(14,Y,sin(t*11))}else wheel(11,t*.15,()=>flame(r*.82,0,18,F));break;
    case 'megumi':if(z.k==='field'){Escena.garden(z);break}if(z.k==='storm'){wheel(5,t,()=>arc(r*.7,0,1,I,.9,5))}else wheel(8,t*.3,i=>{oval(r*.7,0,32,14,K,.72);for(let j of [-1,1])dot(r*.7,j*5,2,V)});break;
    case 'nobara':nail(0,0,z.seed,W);bolts(3,r*q+16,t,R);break;
    case 'mikasa':nail(0,0,z.seed,Y);orbit(3,r*(1-q),t*6,F);break;
    case 'inosuke':wheel(7,t*6,()=>fang(r*.74,.91,23,I));break;
    case 'levi':orbit(2,r*.94,t*12,W);wheel(2,t*12,()=>line(I,1,0,0,r,0));break;
    case 'giorno':wheel(9,t*.18,()=>{line('#9a6936',5,0,0,32,6,65,0);at(66,0,t,()=>flower(31,G,t,5))});break;
    case 'joseph':if(z.k==='mark'){dot(0,0,16,K);arc(19,-PI/2,-PI/2+T*q,Y,1,4);spark(8,-16,9,F,1)}else spiral(4,r,t,V);break;
    case 'jinwoo':wheel(5,t,()=>line(V,4,r,0,r*(1-q),0,r*(1-q)+14,9));break;
    case 'fern':wheel(6,t*.2,()=>at(r*.62,0,0,()=>seal(r*.35,0,I,6)));break;
    case 'cell':wheel(9,t,()=>{arc(r*.91,0,.59,G,.87,4);dot(r*.86,0,5,K)});break;
    default:return false
   }return true
 }
 NV.art.kvMasenko=(g,z,f)=>{g.rotate(z.a);at(-14+39*f,0,0,()=>{ball(0,0,8+4*f,Y);rays(7,23,z.t*4,Y)})};
 NV.art.kvChidori=(g,z,f)=>{g.rotate(z.a);at(19,-13,0,()=>{ball(0,0,11,I);bolts(6,29,z.t,I)})};
 NV.art.kvAmaterasu=(g,z,f)=>{wheel(5,z.seed,i=>{const s=sin(z.t*9+i);at(z.r,0,PI+s*.25,()=>{flame(0,0,10+s*3,K);shard(3,0,7,2,V)})})};
 function quemar(e,fx){
   if(key==='sasuke2'&&fx.bc==='#111827'&&e._kvLlama!==game.t){
     e._kvLlama=game.t;NV.attach(visual('kvAmaterasu',e.x,e.y,e.r+3,fx.bt,K),e)
   }
 }
 function estallido(z,f){
   if(!z.kv)return;
   if(cineIds.has(z.nvId)){ondaCine(z,f);return}
   if(gameIds.has(z.nvId)){ondaJuego(z,f);return}
    if(heroIds.has(z.nvId)){ondaHeroe(z,f);return}
   const r=z.r;
   switch(z.kv){
    case 'fern3':at(0,0,z.seed,()=>{shard(0,0,r*(1-f),4,V);arc(r*.85,0,T,W,1-f,1)});break;
    case 'power2':fang(0,z.a,r*.9,R);break;
    case 'power1':wheel(7,z.seed,()=>shard(r*f,0,12,5,R));break;
    case 'ace3':wheel(9,z.seed,()=>flame(r*f,0,18,F));break;
    case 'todoroki3':wheel(9,z.seed,i=>shard(r*f,0,r*.18,7,i%2?I:F));break;
    case 'allmight3':break;
    case 'gon3':fist(0,0,35*(1-f),Y);break;
    case 'nezuko3':flower(r*f,H,z.t,10);break;
    case 'cell3':bolts(7,16+r*f,z.t,G);break;
   }
 }
 // Marvel y DC. Los campos kv* solo describen el dibujo.
 function heroe(id,...args){
   heroIds.add(id);registrar(id,...args);
   if(id!=='nvlokit')signatures[id]={pool:sueloHeroe,ray:trazoHeroe,pet:aliadoHeroe};
 }
 function gesto(id,s,k,p){
   const b=sin(PI*p),d=1-p;
   if((id==='pantera'&&k===3&&d<.22)||(id==='wonder'&&k===1)){
     const h=id==='wonder'?sat(10*d)*sat(10*p):sin(PI*d/.22);
     return {x:17-20*h,y:11+8*h,a:.92*h}
   }
   if(id==='bruja'||id==='tormenta'||id==='magneto')return {x:17+(k===3?8:-9)*b,y:11+10*b+s*3*cos(d*12),a:(k===3?-.8:.62)*b};
   if(id==='venom'&&k===2)return{x:17+10*b,y:10-7*b,a:-1.3*b};
   if(id==='flash'&&k===2)return{x:18+4*cos(35*d),y:11+8*s*sin(35*d),a:d*22};
   if(id==='omniman'&&k===3)return{x:13,y:14+10*s*sin(PI*d*10),a:.25};
   if(id==='loki'&&k>0)return{x:13+5*b,y:11+9*b,a:-.6*b};
   if(id==='rocket'&&k===1&&s<0)return{x:15,y:12+b*10,a:b*.5};
   if(s>0&&['aquaman','harley','ghostrider','jokerdc','cyborg','moonknight','wonder','pantera','flash','omniman'].includes(id))
     return {x:16-7*b,y:10+9*b,a:id==='ghostrider'&&k===1?T*d:id==='harley'&&k===1?-1.4+2.4*d:.52*b-.23}
 }
 function curva(c,w,a,...pts){
   ctx.beginPath();ctx.moveTo(pts[0],pts[1]);ctx.bezierCurveTo(...pts.slice(2));NV.paint.ink(c,a,w)
 }
 function poligono(n,r,a,c,w=2,alpha=1){
   ctx.beginPath();for(let i=0;i<n;i++)ctx.lineTo(r*cos(a+i*T/n),r*sin(a+i*T/n));ctx.closePath();NV.paint.ink(c,alpha,w)
 }
 function luna(r,c,a=0){ribbon(r,a-1.9,3.8,r*.53,c,.97);arc(r,a-1.87,a+1.87,W,.88,1.3)}
 function garras(r,t){
   for(let j=-1;j<=1;j++){const h=r+j*8;ribbon(h,-.86+t,1.14,6,V,.84);arc(h,-.74+t,.28+t,W,.9,1.3)}
 }
 function mandibula(r,t){
   const a=.12+.48*Math.abs(cos(t*PI));
   for(let s of [-1,1])at(0,0,s*a,()=>{
     ctx.scale(1,s);curva(K,11,1,-r*.8,0,-r*.48,r*.6,r*.5,r*.52,r*.89,0);
     curva('#ea3866',4,1,-r*.8,0,-r*.48,r*.56,r*.5,r*.49,r*.89,0);
     for(let i=-4;i<=4;i++){const x=i*r*.17,y=r*(.37-.014*i*i);fill(W,x-3.7,y,x+2,y-r*(.19+.03*(i%2)),x+4,y)}
   });
   curva('#ee3366',4,1,-r*.8,0,-r*.16,3,r*.6,14*sin(t*8),r*1.12,-6)
 }
 function raiz(r,t){
   curva('#65422d',11,1,16,0,r*.45,14,r*.75,-20,r,0);
   curva('#cea769',3,1,16,-3,r*.45,10,r*.75,-24,r,-3);
   for(let s of [-1,1]){line('#976339',4,r*.61,0,r*.77,s*14,r*.92,s*15);oval(r*.95,s*17,10,4,G,.88,0,s*(.42+.25*sin(t*7)))}
 }
 function lluvia(r,t,seed,h){
   const n=NV.fxOn()?h?50:34:11;
   for(let i=0;i<n;i++){
     const a=seed+i*2.4+(h?t*1.3:0),d=r*(.1+.77*((i*.618)%1)),x=cos(a)*d,y=sin(a)*d,p=(i*.382+t*2)%1;
     if(p<.65)path(I,.78,1.6,x-6+8*p,y-14+20*p,x+8*p,y+20*p);
     else oval(x+5,y+13,22*(p-.65),13*(p-.65),I,(1-p)*2,1.35)
   }
 }
 function serpentear(L,t,s){
   curva('#93aecd',10,.9,0,0,L*.31,52*s,L*.55,-58*s,L,0);
   curva(K,6,1,0,0,L*.31,52*s,L*.55,-58*s,L,0);
   for(let j of [-1,1])curva(K,3,1,L-27,-4*s,L-12,7*j,L,19*j,L+10,5*j)
 }
 function confeti(r,t,seed){
   wheel(NV.fxOn()?18:7,seed,i=>{
     const h=(i*.33+t)%1;
     ctx.translate(r*(.28+.67*h),0);ctx.rotate(i+t*13);ctx.fillStyle=[H,I,Y,G,V][i%5];ctx.globalAlpha*=1-h*.67;ctx.fillRect(-4,-2,8,4)
   })
 }
 function chispazo(r,t){
   path(Y,.94,0,-r,3,0,-9,-3,-1,r,-5,-6,9,0,2);line(W,1,-r,3,-4,-4,-5,4,r,-5)
 }
 function corona(r,c,t){
   for(let s of [-1,1])curva(c,4,1,0,4*s,10,13*s,22,r*s,r,10*s);
   shard(3,0,12,4,Y)
 }
 function portal(r,t){
   ring(r,I,3);orbit(6,r*.91,t*4,W);
   wheel(12,t,i=>{line(i%2?R:I,3,r*.73,-4,r*.73,4,r*.88,4);dot(r,0,2,W)})
 }
 function vis(k,x,y,r,life,c,a=0){return visual(k,x,y,r,life,c,a)}
 function inicioHeroe(k,start,x,y,a){
   let n=0;
   for(let i=start;i<zones.length;i++){
     const z=zones[i];if(z.kv!==k||z.k==='visual')continue;
     z.kvDir=a;
     if(z.art==='lokivar')z.v=[0,3,1][n++];
     if(z.art==='gift'){if(k==='jokerdc2')z.kvArte='kvDientes';else z.v=n++%3}
     if(z.art==='dogb'&&k==='harley3'){z.kvArte='kvHiena';z.v=n++}
     if(z.art==='assassin'&&k==='moonknight3'){z.kvArte='kvAvatar';z.v=(1+(P.nvMk||0)+n++)%3}
     if(z.art==='assassin'&&k==='pantera3')z.kvArte='kvDora';
     if(k==='rocket1'||k==='jokerdc1'){
       const dx=z.x-x,dy=z.y-y;
       vis('kvVuelo',x,y,9,.24,z.col,Math.atan2(dy,dx)).len=Math.hypot(dx,dy)
     }
   }
   if(k==='cyborg3')for(const e of NV.foes(x,y,700))e.kvScan=game.t+8;
   if(k==='loki3'||k==='ghostrider3'){
     const loki=k==='loki3',list=loki?NV.strong(x,y,5,600):NV.foes(x,y,700);
     for(const e of list){
       const z=vis(loki?'kvCetro':'kvOjos',e.x,e.y,e.r+6,loki?6:1.28,loki?I:F);
       z.dx=x-e.x;z.dy=y-e.y;NV.attach(z,e)
     }
   }
 }
 NV.art.kvVuelo=(g,z,f)=>{g.rotate(z.a);g.translate(z.len*f,0);g.rotate(f*10);poligono(8,8,0,K,0);poligono(8,7,0,z.col,3);line(W,2,-3,0,3,0)};
 NV.art.kvCetro=(g,z,f)=>{
   if(z.t<.26)path(I,.7,1.7,z.dx,z.dy,0,0);
   arc(z.r,0,T,I,.73,1.8);shard(0,-z.r-4,9,5,I);arc(110*((z.t*2)%1),0,T,G,.34,1.4)
 };
 NV.art.kvOjos=(g,z,f)=>{for(let j of [-1,1])at(j*7,-z.r,-j*.42,()=>{oval(0,0,7,3,F);spark(0,0,5,Y,1)});arc(z.r,-PI/2,-PI/2+f*T,F,.86,2)};
 function golpeHeroe(e,k,d){
   if(k==='omniman3'&&d===70)vis('kvGolpe',e.x,e.y,32,.14,R,P.angle);
   if(k==='venom1'&&d===140)vis('kvBoca',e.x,e.y,44,.44,W,P.angle);
   if(k==='cyborg0')e.kvScan=game.t+3;

   if(k==='wonder2'){NV.attach(vis('kvNudo',e.x,e.y,e.r+5,2,Y),e)}
   if(k==='omniman2'&&d===200)vis('kvTren',e.x,e.y,60,.55,R,P.angle);
   if(k==='pantera3'&&d===110||k==='pantera2')vis('kvGarra',e.x,e.y,43,.23,V,P.angle);
   if(k==='bruja2'&&d===150)vis('kvProyeccion',e.x,e.y,60,.38,R,P.angle);
   if(k==='flash3'&&NV.fxOn())vis('kvRapido',e.x,e.y,31,.18,Y,P.angle);
 }
 NV.art.kvGolpe=(g,z,f)=>{g.rotate(z.a);at(-32*(1-f),0,0,()=>fist(0,0,16,R));spark(0,0,28,W,1-f)};
 NV.art.kvBoca=(g,z,f)=>{g.rotate(z.a);mandibula(z.r,f)};
 function indicador(e){
   if(e.gfCall>game.t)at(0,-e.r-11,.15*sin(game.t*18),()=>telefono(7));
   if(e.ktTS>game.t){ring(e.r+3,acero,1.5,.9);for(let i of [-1,1])path(W,.86,2,i*3,-5,i*3,5)}

   if(e.kvVisto>game.t&&e.nvWeak>game.t){
     const d=e.r+5;
     if(e.kvOjo===4){arc(d,-2.8,-.4,acero,.94,2);dot(0,-d,3,R)}
     else if(e.kvOjo===5)wheel(4,0,()=>line(R,1.8,d-3,0,d+4,0));
     else if(e.kvOjo===6)at(0,-d,0,()=>flame(0,0,6,F));
     else if(e.kvOjo===7)wheel(3,.52,()=>line(V,1.8,d+5,-4,d,0,d+5,4));
     else if(e.kvOjo===8)arc(d,.44,2.7,oro,.9,2);
     else if(e.kvOjo===1){arc(d,-2.5,-.65,I,.93,2);arc(d+4,-2.3,-.84,I,.75,1.5)}
     else if(e.kvOjo===2){ring(d,H,1.3,.83);wheel(4,0,()=>line(R,2,d-4,0,d+4,0))}
     else for(let j of [-1,1])path(Y,.9,2,j*d,-4,j*(d-4),0,j*d,4)
   }
   if(e.kvScan>game.t&&e.nvWeak>game.t)wheel(4,0,()=>path(R,.93,2,e.r-3,8,e.r+6,8,e.r+6,-2));
   if(e.nvWet>game.t)at(0,e.r+7,0,()=>{fill(I,-3,0,0,-6,3,0);dot(0,1,3,I)})
 }
 NV.art.kvRapido=(g,z,f)=>{g.rotate(z.seed);chispazo(45,z.t);fist(-28+35*f,0,9,R)};
 NV.art.kvGarra=(g,z,f)=>{g.rotate(z.a);g.translate(-38,0);garras(43,f)};
 NV.art.kvProyeccion=(g,z,f)=>{g.rotate(z.a);for(let j of [-1,1])curva(R,3,.8,0,14*j,47,j*67,108,j*34,155*f,0);at(150*f,0,0,()=>poligono(6,23,f*2,R))};
 NV.art.kvNudo=(g,z,f)=>{oval(0,0,z.r,z.r*.77,Y,.96,2,z.t*2);oval(0,0,z.r,z.r*.81,W,.78,1.5,-z.t*2)};
 NV.art.kvTren=(g,z,f)=>{
   g.rotate(z.a);
   for(let s of [-1,1])path(W,.48,2,0,s*60,360,s*60);
   for(let i=0;i<4;i++){const x=520*f-i*58;if(x<0||x>360)continue;
     at(x,0,0,()=>{g.globalAlpha*=.72;fill('#63758c',-25,-32,23,-32,27,0,23,32,-25,32);line(R,5,-20,0,20,0);for(let j of [-1,1]){line(I,6,12,j*8,12,j*23);dot(21,24*j,3,Y)}})}
 };
 function estadoHeroe(q,id,t,r){
   const m=q.ktM||0;
   switch(id){
    case 'pantera':if(m>0)wheel(10,0,i=>{if(i*10<m)shard(r,0,5,2,V)});if(q.ktF==='wakanda')orbit(3,r+8,t*4,V);break;
    case 'venom':if(q.nvRage>0){const h=(10-q.nvRage)%.4;wheel(5,t*1.5,()=>{ctx.globalAlpha*=.64;serpentear(48+55*sin(h*PI/.4),t,1)});arc(130,0,T,W,.3,1.4)}break;
    case 'magneto':if(m>0)wheel(Math.min(12,m),t*1.7,i=>at(37+4*sin(i+t),0,i+t,()=>{shard(0,0,7,3,'#9ba6c8');dot(-3,0,1,K)}));break;
    case 'flash':if(q.moving&&m>0)for(let j of [-1,1])at(-22,13*j,PI,()=>lightning(22+m*.6,6,t,Y));break;
    case 'rocket':if(q.ktF==='plan')for(let j of [-1,1])at(0,0,j*(t%1)*PI,()=>raiz(139,t));break;
    case 'harley':if(q.ktCoT>t-1.4)for(let j=0;j<Math.min(12,q.ktCo);j++)shard(-r,5*j-19,4,2,j%2?H:I);break;
    case 'moonknight':for(let i=-1;i<=1;i++)dot(-r,9*i,3,i+1===(q.nvMk||0)?W:'#607187');break;
    case 'ghostrider':if(q.nvBike>0){flame(-28,0,15+4*sin(t*30),F);spark(-31,0,14,Y,1)}break
   }
 }
 function proyectilHeroe(id,b,k,t){
   const r=b.r;
   switch(id){
    case 'loki':line(Y,3,-13,0,5,0);line(Y,2,-4,-5,-4,5);shard(4,0,10,4,G);break;
    case 'rocket':if(r>50){arc(r,0,T,F,.35,1.5);wheel(10,t,()=>shard(r,0,6,4,Y))}shard(-6,0,15,4,F);line(W,2,-12,0,6,0);break;
    case 'tormenta':at(-24,0,0,()=>lightning(32,7,t,I));spark(2,0,9,W,.9);break;
    case 'magneto':at(0,0,t*12,()=>{fill('#8795ae',-9,-3,5,-5,11,2,-4,6);line(W,1.6,-9,-3,5,-5,10,2);dot(1,1,2,K);arc(10,0,4,V,.93,2)});break;
    case 'ghostrider':flame(0,0,8,F);oval(0,0,7,4,W,.9,2,t*7);break;
    case 'moonknight':luna(1.46*r,W,t*8);break;
    case 'jokerdc':at(0,0,t*10,()=>{dot(0,0,7,Y);dot(-2,-2,1.3,K);dot(2,-2,1.3,K);arc(4,.25,2.9,R,1,2)});break;
    case 'harley':at(0,0,t*11,()=>{poligono(4,8,0,H,0);poligono(4,6,0,W);poligono(4,3,0,K,0)});break;
    case 'cyborg':if(k==='fire'){flame(-9,0,7,F);shard(0,0,11,5,'#91a7bb');dot(7,0,3,R)}else for(let i=0;i<3;i++)at(-i*6,0,0,()=>arc(9,-1,1,i===1?W:R,1,2.4));break;
    default:return false
   }return true
 }


 function trazoHeroe(z,f){
   const L=z.len,w=z.r,t=z.t;
   switch(z.nvId){
    case 'bruja':for(let j of [-1,1])curva(j>0?R:H,3,.94,0,j*7,L*.42,j*18*sin(t*39),L*.7,-j*19,L,0);at(L,0,0,()=>poligono(6,12,t*8,R));break;
    case 'loki':line(G,3,0,0,L,0);for(let i=1;i<=5;i++){const x=i*L/6,h=(i%2?1:-1)*10;line(Y,1.3,x,0,x+18,h,x+37,h*.6);shard(x+34,h*.6,5,2,G)}break;
    case 'moonknight':for(let j of [-1,1])line(W,2,0,j*w,L,0);luna(34,W,f*4);break;
    case 'omniman':for(let j of [-1,1]){path(R,.76,0,0,0,L,j*w,L,j*6);line(W,2,0,j*w,L,0)}oval(L*f,0,15,40,W,.83,3);break;
    case 'wonder':if(z.kv==='wonder2'){const d=L*(1-f)+60*f;curva(Y,4,1,0,0,d*.28,42*sin(f*T),d*.69,-29,d,0);oval(d,0,14,24,Y,1,3,f*3)}
      else{path(Y,.55,w*1.6,0,0,L,0);lightning(L,w,t,W);for(let s of [-1,1])line(Y,2,0,s*w,L,0)}break;
    case 'flash':lightning(L,w,t,Y);break;
    default:return false
   }return true
 }
 function sueloHeroe(z,f,r,q){
   const t=z.t;
   switch(z.nvId){
    case 'bruja':{   // caos: hebras rojas que laten alrededor del círculo
      const d=z.k==='mark'?r*(1-.76*q):r*.94;
      if(z.k!=='mark')Cerco.pon(d,t,['#3a0614','#a3122f','#ff3d5f','#ffc2cc'],.7,.7,t*.2);
      break}
    case 'loki':if(z.art==='telar'){wheel(8,t*.1,()=>{curva(G,3,.6,19,0,78,-52,105,66,182,0);shard(102,0,12,4,Y)})}
      else if(z.k==='mark'){cut(0,0,.7,44,G);cut(0,0,-.7,44,Y)}
      else{ctx.rotate(z.kvDir);curva(G,6,.86,-44,0,0,-15,0,15,44,0);for(let j of [-1,1]){line(Y,2,-14,0,9,j*27,28,j*31);oval(23,j*26,13,6,G,.86,0,-j*.38)}}break;
    case 'venom':wheel(9,z.seed,i=>serpentear(r*(.32+.66*(1-f)),t,i%2?1:-1));break;
    case 'rocket':if(z.k==='dome'){wheel(9,0,()=>{at(r*.78,-32,PI/2,()=>raiz(66,t));oval(r*.73,0,8,4,G,.73)})}
      else{spiral(4,r*.96,-t*5,V);dot(0,0,35,K);ring(36,I,2);wheel(9,t*3,i=>{const d=39+(r-40)*(1-(t+i*.38)%1);poligonoEn(d,7,5,'#c7cdda',.92)})}break;
    case 'tormenta':if(z.k==='vortex'){spiral(4,r,t*6,W);orbit(3,r*.72,t*8,I)}
      else if(z.k==='field')wheel(12,z.seed,()=>shard((t*2%1)*r,0,6,4,W));
      else{lluvia(r,t,z.seed,z.follow);if(z.follow){orbit(5,r*.88,t*2,W);spiral(3,r*.69,t*2,I)}else wheel(7,t*.32,()=>oval(r*.69,0,28,44,'#495782',.24))}break;
    case 'magneto':if(z.k==='mark'){wheel(7,t,()=>shard(r*(1-q),0,26,6,'#bfc9df'))}
      else for(let j of [-1,1])for(let i=1;i<=3;i++)curva(i===3?R:V,2,.81,0,-85,j*i*43,-75,j*i*43,75,0,85);break;
    case 'ghostrider':ctx.rotate(z.kvDir);for(let j of [-1,1]){path('#341727',.87,9,-28,j*10,28,j*10);flame(6*sin(8*t+j),j*10,12,F)}break;
    case 'moonknight':if(z.k==='mark'){luna(r*.85,W,t*3);spark(0,0,32*q,I,.9)}
      else{at(-78,0,0,()=>{dot(0,0,39,K);ring(40,W,2);luna(44,I,t*.4)});wheel(12,t*.09,()=>spark(r*.54,0,6,W,.8))}break;
    case 'wonder':wheel(8,t*.25,()=>{ribbon(r*.94,0,.78,9,Y,1);shard(r*.85,0,7,3,W)});break;
    case 'flash':if(z.k==='vortex'){spiral(4,r,t*11,Y);orbit(3,r*.8,-t*12,R)}
      else{wheel(12,0,()=>line(Y,2,68,0,79,0));at(0,0,-PI/2+.1*sin(41*t),()=>line(W,2,28,0,62,0));wheel(6,t*.36,()=>arc(r*.89,0,.35,Y,.82,4))}break;
    case 'aquaman':wheel(6,z.seed,i=>{const d=r*(.6+.21*sin(i+t*2));oval(d,0,19,9,I,.69,1.5)});break;
    case 'jokerdc':wheel(8,z.seed,i=>{const d=r*(.57+.23*sin(t*3+i));oval(d,0,33,27,G,.16);at(d,0,-z.seed-i*T/8,()=>{arc(16,.25,2.9,G,.91,3);dot(6,-4,2,Y);dot(-6,-4,2,Y)})});break;
    case 'harley':if(z.k==='mark'){dot(0,0,15,K);poligono(4,11,0,H,0);line(W,2,3,-14,8,-21,14,-21);spark(15,-21,7+7*q,Y,.95,t*8);orbit(3,r*(1-q),t*4,I)}else confeti(r,t,z.seed);break;
    default:return false
   }return true
 }
 function poligonoEn(x,r,n,c,a){at(x,0,0,()=>poligono(n,r,.2,c,2,a))}
 function aliadoHeroe(z){
   if(z.art==='kraken'){
     const p=(z.t%.75)/.75,de=z.pr*(.38+.6*(1-p)**2);arc(z.pr,0,T,I,.58,2);
     wheel(7,z.seed,i=>{
       const y=25*sin(z.t*4+i);
       curva('#19485b',16,1,0,0,de*.35,36,de*.74,-35,de,y);
       curva('#55cdbe',10,.96,0,0,de*.35,36,de*.74,-35,de,y);
       for(let j=1;j<=6;j++){const h=j/6;dot(de*h,108*(1-h)*h*(1-2*h)+y*h*h*h,2.4,W)}
     })
   }
   if(z.art==='shark')for(let j of [-1,1])line(I,1.4,-5,9*j,-28,18*j,-38,17*j);
   if(z.boomR)arc(z.boomR,-PI/2,-PI/2+T*sat(z.t/z.boomAt),z.col,.66,1.8);
   if(z.art==='turret')wheel(4,z.t,()=>shard(20,0,4,3,F))
 }
 NV.art.kvDientes=(g,z)=>{
   const h=3+4*Math.abs(sin(z.t*17));
   line(Y,2,0,-7,0,-17);oval(0,-17,7,2+1.5*sin(16*z.t),Y,1,2);
   for(let j of [-1,1]){
     oval(0,h*j,13,6,R);for(let i=-2;i<=2;i++)oval(i*4.3,(h-3)*j,2.2,3,W)
   }
 };
 NV.art.kvHiena=(g,z)=>{
   const t=z.t;
   line('#543638',4,0,-11,6*sin(t*9),-22);
   for(let j of [-1,1]){oval(j*7,4*j*sin(t*15),3,9,'#362933');dot(7*j,6,5,'#643f39')}
   oval(0,-2,8,13,'#c58a42');for(let i=0;i<5;i++)dot(4*sin(i*8),-10+i*3,2,'#432833');
   oval(0,9,10,9,'#96603a');oval(0,15,5,6,'#302531');line(z.v?I:H,3,-7,4,7,4);
   for(let j of [-1,1])dot(4*j,11,1.7,Y)
 };
 NV.art.kvAvatar=(g,z)=>{fill('#a5b4ce',-12,-19,0,-12,12,-19,10,7,-10,7);dot(0,0,12,z.v===2?K:W);dot(0,4,8,z.v===1?W:K);for(let j of [-1,1])line(I,2,6*j,4,2*j,6);at(13,5,0,()=>luna(8,W))};
 NV.art.kvDora=(g,z)=>{oval(0,-3,13,10,R);line(Y,2,-8,0,8,0);dot(0,3,8,'#87513d');line(W,2,13,-16,13,23);shard(13,19,4,9,Y)};
 function ondaHeroe(z,f){
   const r=z.r,t=z.t;
   switch(z.kv){
    case 'pantera1':case 'pantera3':wheel(12,z.seed,()=>{poligonoEn(r*f,r*.083,6,V,.84);shard(r*f,0,r*.08,3,W)});break;
    case 'bruja1':case 'bruja2':poligono(6,r*f,t,R,3);break;
    case 'rocket3':wheel(2,t*6,()=>raiz(r*.92,t));break;
    case 'jokerdc3':case 'harley3':case 'harley1':confeti(r*f,t,z.seed);break;
    case 'magneto2':wheel(10,t,()=>shard(r*f,0,18,4,V));break;
    case 'omniman3':wheel(9,z.seed,()=>line('#d4a396',3,20,0,r*.49,9,r*.83,-7,r,2));break;
    case 'wonder3':bolts(8,r,t,Y);break;
    case 'moonknight3':luna(r*f,I,z.seed);break;
   }
 }
 // El muro usa su propio eje longitudinal. El daño empieza 30 px después de su extremo.
 heroe('pantera',[V,V,W,V],[.19,.43,.33,.98],
 (z,f)=>garras(65,f*.64),
 (z,f,t)=>{const r=(140+z.carga)*f;poligono(12,r,0,V,3);orbit(6,r*.81,t,V)},
 (z,f)=>{const d=Math.hypot(z.dx,z.dy);at(0,0,Math.atan2(z.dy,z.dx)-z.a,()=>{for(let j of [-1,1])path(V,.58,2,0,j*14,d,0);at(d*f,0,0,()=>garras(26,f))})},
 (z,f,t)=>{for(let j of [-1,1])cut(19,0,j*.82,23,V,4);wheel(10,t,()=>shard(35+16*f,0,12,4,W))});
 heroe('bruja',[R,R,H,R],[.15,.62,.42,1.2],
 (z,f,t)=>{for(let j of [-1,1])ball(20,j*11,6,R)},
 (z,f,t)=>{poligono(6,45-21*f,t,R,3);wheel(6,t,()=>dot(34,0,3,H))},
 (z,f,t)=>{for(let j of [-1,1])at(25,14*j,0,()=>spiral(2,18,-t*10,R))},
 (z,f,t)=>{poligono(6,300*sat(f*2),.52,R,3,1-f);wheel(6,.52,()=>line(H,2,22,0,39+34*f,0))});
 heroe('loki',[G,G,Y,I],[.2,.51,.73,.75],
 (z,f)=>{for(let j of [-1,1])line(G,2,15,j*16,46,j*8)},
 (z,f,t)=>{orbit(3,36,t*8,G);target(z,()=>orbit(3,40*(1-f),-t*8,Y))},
 (z,f,t)=>{for(let j=-1;j<2;j++)at(0,0,j*.9,()=>at(40,0,0,()=>{oval(0,0,10,22,G,.8,2);spark(0,0,12,Y,1-f)}))},
 (z,f,t)=>{line(Y,4,0,-13,56,-13);at(54,-13,0,()=>{corona(26,Y,t);ball(9,0,8,I)})});
 heroe('nvlokit',[G,G,Y,G],[.16,.65,.49,1.7],
 (z,f)=>shard(27,0,19,4,G),
 (z,f)=>{for(let i=0;i<5;i++)if(f>i*.15)at(80*(1+i),0,0,()=>rays(5,32,f,Y))},
 (z,f)=>{for(let j of [-1,1])cut(36,0,j*(.93-f),25,Y,3)},
 (z,f,t)=>{corona(45,Y,t);wheel(10,t*.08,()=>{curva(G,2,.75,24,0,120,88,190,-72,350*f,0);shard(350*f,0,16,5,Y)})});
 heroe('venom',[W,H,V,W],[.22,.44,.47,1.2],
 (z,f)=>at(0,0,f-.5,()=>{serpentear(82,f,1);cut(53,0,.7,26,W,2)}),
 (z,f)=>target(z,()=>{for(let j of [-1,1])at(-8,18*j,j*.6,()=>serpentear(45,f,j))}),
 (z,f)=>{for(let j of [-1,1])at(0,0,PI*j/2,()=>serpentear(71,f,j))},
 (z,f)=>wheel(3,.35,()=>at(64,0,0,()=>mandibula(34,f*3))));
 heroe('rocket',[F,V,G,Y],[.12,.41,.81,.92],
 (z,f)=>at(33,-17,0,()=>{spark(0,0,17,Y,1-f);shard(8,0,12,3,F)}),
 (z,f,t)=>at(22,12,0,()=>{poligono(8,12,t*6,V);dot(0,0,5,I)}),
 (z,f,t)=>wheel(6,0,()=>raiz(89*f,t)),
 (z,f,t)=>{wheel(5,t,()=>poligonoEn(51,7,6,Y,1));rays(8,69,t,G)});
 heroe('tormenta',[I,I,W,I],[.19,.6,.51,1.23],
 (z,f,t)=>{for(let j of [-1,1])at(17,j*13,-.34*j,()=>lightning(41,8,t,I))},
 (z,f,t)=>{for(let j of [-1,1])curva(I,2,.94,16,j*13,45,j*55,53,0,84,0);motes(11,51,t,I)},
 (z,f,t)=>{spiral(3,93*f,t*12,W);ring(67*f,I)},
 (z,f,t)=>{wings(58,W,f);bolts(6,98,t,I)});
 heroe('magneto',[W,V,V,R],[.16,.51,.47,1.47],
 (z,f)=>{for(let j=-1;j<=1;j++)shard(18+33*f,13*j,9,3,W)},
 (z,f,t)=>wheel(Math.min(12,Math.max(4,z.carga)),t*5,()=>shard(68-42*f,0,8,4,V)),
 (z,f)=>{for(let j of [-1,1])oval(0,j*44*f,178*f,119*f,j<0?R:V,.76,3)},
 (z,f,t)=>{for(let j of [-1,1])curva(V,2,.58,14,14*j,44,74*j,98,57*j,151,35*j);motes(8,57,t,W)});
 signatures.magneto.wall=z=>Escena.bridge(z);
 heroe('ghostrider',[F,F,R,Y],[.26,.39,.61,1.31],
 (z,f,t)=>at(0,0,f-.5,()=>{chain(135,t,W);flame(131,0,11,F)}),
 (z,f,t)=>at(0,0,T*f,()=>{chain(161,t,Y);flame(162,0,15,F);ribbon(164,-1.7,1.7,12,F,.8)}),
 (z,f)=>{for(let j of [-1,1])flame(-28,12*j,19,F)},
 (z,f,t)=>{for(let j of [-1,1])at(23,j*9,.38*j,()=>flame(0,0,9,F));orbit(3,74*(1-f)+21,t*6,Y)});
 heroe('moonknight',[W,W,I,W],[.2,.42,.51,.95],
 (z,f)=>{if(z.v===0)fist(42,0,12,W);else if(z.v===1)luna(29,W,f);else cut(41,0,1.7-f,30,W,3)},
 (z,f)=>{if(!z.v){fist(60,0,22,W);at(60,0,0,()=>luna(107*f,I))}else if(z.v===1){arc(69*f,-.45,.45,I,1-f,2)}else cut(113,0,0,114,W,7)},
 (z,f,t)=>wheel(3,t*3,i=>at(43,0,0,()=>luna(14,i===(z.v+1)%3?Y:W))),
 (z,f,t)=>{wheel(3,0,()=>luna(64,W,t));motes(12,98,t,I)});
 heroe('omniman',[R,R,W,R],[.18,.4,.45,1.31],
 (z,f)=>{fist(32+37*f,0,13,R);shard(33,0,22,3,W)},
 (z,f)=>target(z,()=>{for(let j=0;j<3;j++)oval(0,0,17+11*j,115*f,W,.84,2)}),
 (z,f)=>target(z,()=>{for(let j of [-1,1])fist(18,19*j,11,W)}),
 (z,f,t)=>target(z,()=>{const p=t/.12;if(p<10){fist(28*(p%1),Math.floor(p)%2?14:-14,15,R);spark(30,0,19,W,p%1)}}));
 heroe('wonder',[Y,Y,Y,I],[.23,1.98,.43,1.21],
 (z,f)=>{cut(51,0,1.6-2*f,40,Y,4);arc(77,-.7,.7,W,.72,2)},
 (z,f,t)=>{for(let j of [-1,1])cut(22,0,j*.84,23,Y,5);spark(22,0,9+4*sin(14*t),W,1)},
 (z,f,t)=>{oval(23,0,17,26,Y,1,3,t*10)},
 (z,f,t)=>target(z,()=>{if(t<.68)bolts(7,48+163*t,t,Y);else{cut(33,0,0,28,W);bolts(4,44,t,I)}}));
 heroe('flash',[Y,R,Y,Y],[.14,.42,.53,1.12],
 (z,f,t)=>{at(37,0,0,()=>chispazo(36,t));fist(35+38*f,0,9,R)},
 (z,f,t)=>target(z,()=>{orbit(2,62+z.carga*.35,14*t,Y);fist(48,0,13+z.carga*.083,R);bolt(21,83,t,Y)}),
 (z,f,t)=>{for(let j of [-1,1])at(17,18*j,0,()=>orbit(2,16,t*23,Y))},
 (z,f,t)=>{wheel(6,t*3,()=>{path(R,.56,4,29,0,79,14,126,0);at(79,0,0,()=>chispazo(32,t))})});
 heroe('aquaman',[I,I,I,G],[.23,.67,.63,.94],
 (z,f)=>{line(Y,3,17,0,95,0);for(let j=-1;j<=1;j++)line(Y,3,85,0,91,9*j,111,9*j);arc(111,-.44,.44,I,.91,3)},
 (z,f)=>{const r=260*sat(f*1.45);for(let j=0;j<3;j++)ribbon(r*(1-.12*j),-.55,1.1,38-j*9,j===1?I:'#228eda',.76);for(let i=-6;i<=6;i++)at(0,0,i*.083,()=>oval(r,0,4,9,W,.8))},
 (z,f,t)=>{for(let i=-1;i<=1;i++)at(0,0,i*.9,()=>{fill('#80a7be',36,0,79,-8,64,8);arc(71,-.31,.31,W,.78,2)})},
 (z,f,t)=>at(150,0,0,()=>{orbit(6,192*f,t*5,I);spiral(4,89,t*6,G)}));
 heroe('jokerdc',[Y,G,R,V],[.19,.54,.52,.85],
 (z,f)=>{spark(33,-14,19,Y,1-f);shard(46,-14,11,4,R)},
 (z,f,t)=>{for(let i=0;i<5;i++)oval(19+i*12,-8+sin(i+t*13)*12,5+i,6+i,G,.42)},
 (z,f,t)=>wheel(4,t,()=>{line(Y,2,21,0,40,0);oval(42,0,4,9,Y,1,2)}),
 (z,f,t)=>{arc(58,.3,2.85,G,1,5);for(let j of [-1,1])dot(j*23,-32,7,V);confeti(81,t,z.seed)});
 heroe('harley',[H,H,I,H],[.21,.41,.35,.77],
 (z,f)=>at(0,0,2*f-1,()=>{line('#e8cb9f',7,18,0,74,0);line(R,8,47,0,54,0);spark(74,0,14,H,.9)}),
 (z,f)=>{line('#d4a368',7,17,0,70,0);line(K,44,70,-31,70,31);line(H,33,70,-31,70,31);line(I,35,70,11,70,26);at(70,0,0,()=>poligono(4,11,0,W,0))},
 (z,f,t)=>{for(let i=0;i<8;i++)at(0,0,i/7-.5,()=>shard(73*f,0,9,3,i%2?I:H))},
 (z,f,t)=>{wheel(6,0,()=>poligonoEn(140*f,8,4,H,1));confeti(96,t,z.seed)});
 heroe('cyborg',[R,R,I,R],[.15,.64,.65,1.09],
 (z,f)=>at(31,-16,0,()=>{arc(13,-1,1,R,1,3);dot(0,0,6,W)}),
 (z,f,t)=>{if(t<.3){at(32,-14,0,()=>portal(22-35*t,t))}else for(let i=0;i<5;i++)arc(300*((t*2.9+i*.2)%1),-.35,.35,i%2?R:W,.83,4)},
 (z,f,t)=>{portal(58*(1-f),t);target(z,()=>{portal(57*sat(f*3),-t);arc(200*f,0,T,G,.7,2)})},
 (z,f,t)=>{wheel(4,t,()=>line(R,2,20,0,37,0,44,9,67,9));poligono(8,42,-t,I);for(let j of [-1,1])spark(6,19*j,12,R,1,t*13)});


 // Videojuegos. Se conserva el estado de cada lanzamiento, aunque cambie la selección.
 const azul='#438dff',oro='#ffa72d',jade='#0ace9a',acero='#8ca1c6',negro='#1f2137',tierra='#ae6845';
 const dioses=[Y,I,W,R,H],signos=[F,I,Y,V,G];
 function juego(id,paleta,tiempos,...acciones){
   gameIds.add(id);registrar(id,paleta,tiempos,...acciones);
   signatures[id]={ray:rayoJuego,pool:zonaJuego,pet(z){if(z.t-z.hitT<.14)spark(z.r,0,13,W,.86)},wall:muroHuesos}
 }
 function modoJuego(id){
   switch(id){
     case 'jinx':return +!!P.nvFish;
     case 'geralt':return P.gtS||0;
     case 'ratchet':return P.rcW||0;
     case 'cloud':return P.nvLimit||0;
     case 'zagreus':return P.nvBoon||0;
     case 'papyrus':return +!P.ppB;
     case 'winston':return +(P.nvRage>0);
     case 'jett':return P.jtK||0;
     default:return 0
   }
 }
 function mando(id,s,k,p){
   const b=sin(p*PI),h=s>0;
   if(id==='hanzo')return h?{x:6,y:18,a:0}:{x:3,y:12-19*p,a:.2};
   if(id==='vi'||id==='dk'||id==='knuckles'||id==='winston')return{x:16+4*p,y:9+(k===3||h?12:4)*b,a:-.6*p};
   if(id==='lucario'||id==='mewtwo'||id==='pikachu'||id==='raiden')return{x:5+9*b,y:13+6*b,a:-.5*p};
   if(id==='lara'||id==='dante'&&k===2)return{x:14,y:10+6*(h?b:1-b),a:k===2&&id==='dante'?1.5:0};
   if(id==='geralt'&&k===1||id==='kiriko'&&k===1)return{x:h?16:6,y:h?6:20,a:h?1:0};
   if(['geralt','cloud','sefirot','yorha','zagreus','dante','ratchet','ezio'].includes(id))return h?{x:11+4*p,y:12+5*b,a:1.55*p-.89}:{x:16,y:7+4*p,a:.3};
   if(['widow','jinx','junkrat','luigi','jefemaestro','leon'].includes(id))return{x:h?11:8,y:14+(h?-5:3)*p,a:-.2*p};
   return{x:14-5*b,y:9+(h?9:5)*b,a:.5*p-.33}
 }
 function visto(e,n,d){e.kvOjo=n;e.kvVisto=game.t+d}
 function prepararJuego(z,start){
   let j=0;
   for(let i=start;i<zones.length-1;i++){
     const a=zones[i];if(a.kv!==z.kv||a.k==='visual')continue;
     if(a.k==='pet'){a.kvArte='kvCompanion';a.v=j++}
     if(a.k==='mark'&&!z.dx&&!z.dy&&['widow1','kiriko1','junkrat1'].includes(a.kv)){z.dx=a.x-z.x;z.dy=a.y-z.y;z.follow=false}
     if(a.art==='dragons'||a.art==='disco')a.kvArte='kvNada';
   }
   if(z.kv==='widow3')for(const e of enemies)if(e.nvWeak===game.t+10)visto(e,2,10);
   if(z.kv==='tails3'||z.kv==='papyrus1')z.follow=false;
   if(z.kv==='knuckles1'){const p=KT.aimAt(300);z.dx=p.x-z.x;z.dy=p.y-z.y;z.follow=false}
   if(z.kv==='vi3'){const e=NV.strong(P.x,P.y,1,700)[0];if(e){const a=vis('kvBusca',e.x,e.y,e.r+18,1.22,H);NV.attach(a,e)}}
 }
 NV.art.kvNada=()=>{};
 NV.art.kvBusca=(g,z,f)=>{wheel(4,z.t*2,()=>line(H,3,z.r,-8,z.r,8,z.r-6,8));ring(z.r*(1-f),W,1)};
 function golpeJuego(e,k,d){
   if(k==='hanzo1'&&d===undefined)for(const m of enemies)if((m.x-e.x)**2+(m.y-e.y)**2<220**2)visto(m,1,6);
   if(k==='lara0'&&e.hp<e.maxHp*.4)visto(e,3,2);
   if(!NV.fxOn())return;
   if(['cloud3','geralt3','raiden3','pikachu1','zagreus3','chunli3','ezio3','luigi1','freddy3','papyrus1','geralt1'].includes(k)){
     const a=vis('kvRemate',e.x,e.y,e.r+13,.24,colors[P.c.id]?.[+k.slice(-1)]||W,P.angle);
     a.kv=k;a.v=k==='zagreus3'?P.nvBoon||0:k==='geralt1'?P.gtS||0:0
   }
 }
 NV.art.kvRemate=(g,z,f)=>{
   const t=z.t,r=z.r;g.rotate(z.a);
   switch(z.kv){
    case 'cloud3':cut(0,0,z.seed,52,I,6);cut(3,0,z.seed+1.3,25,W,3);break;
    case 'geralt3':cut(0,0,z.seed,42,W,2);flame(18*f,0,8,F);break;
    case 'ezio3':wheel(2,.61,()=>cut(36*(1-f),0,0,23,W,4));break;
    case 'chunli3':cut(0,0,z.seed,22,I,5);spark(0,0,22,Y,.9);break;
    case 'luigi1':wheel(4,.3,()=>line(G,3,r*f,-6,r*f+10,2,r*f+18,-5));break;
    case 'papyrus1':corazon(13,'#336aff');break;
    case 'freddy3':ojos(14);break;
    case 'geralt1':sello((z.v+4)%5,16);break;
    case 'zagreus3':if(z.v){emblema(z.v,19);break}
    default:wheel(z.kv==='raiden3'?5:3,z.seed,()=>lightning(r+25*f,9,t,z.kv==='raiden3'?I:Y))
   }
 };
 function estadoJuego(q,id,t,r){
   const m=q.ktM||0;
   if(q.ktFT>0)arc(r+6,0,T*sat(q.ktFT/(q.ktFM||10)),colors[id][3],.95,2);
   switch(id){
    case 'winston':if(q.nvRage>0)for(let s of [-1,1])at(-7,s*r,0,()=>lightning(27,4,t,R));break;
    case 'vi':if(q.extraHp>0)poligono(6,r+4,t*.5,I,2,.8);break;
    case 'bowser':if(q.nvFury>0)wheel(7,t,()=>flame(r+5,0,8,F));break;
    case 'dk':if(m>=10)at(17,21,0,()=>orbit(3,12,t*8,Y));break;
    case 'pikachu':if(m>=90)for(let j of [-1,1])at(9,j*13,j*.9,()=>lightning(22,4,t,Y));break;
    case 'lucario':if(q.nvMega>0)wheel(4,t*3,()=>ribbon(r+5,0,1.3,9,I,.86));else if(q.hp<q.maxHp*.5)orbit(3,r,t*4,azul);break;
    case 'spyro':if(m>=100)at(-r,0,t,()=>gema(8,G));break;
    case 'ratchet':at(-r,0,0,()=>{poligono(6,7,t,[H,I,V][q.rcW||0],3);dot(0,0,2,W)});break;
    case 'jefemaestro':if(q.extraHp>0)arc(r,1.4,1.4+3.46*sat(q.extraHp/(q.jmMax||60)),I,.82,2);break;
    case 'geralt':at(-r-3,0,-q.angle,()=>sello(q.gtS||0,7));if(q.extraHp>0)poligono(8,r,t,Y,1.5);break;
    case 'dante':if(q.ktF==='dt'&&q.ktFT>0)alasDiablo(t);break;
    case 'cloud':arc(r,1.8,1.8+2.7*(q.nvLimit||0)/100,I,.9,3);if(q.nvLimit>=100)motes(8,r+8,t,Y);break;
    case 'sefirot':if(q.sfLeg||q.hp<q.maxHp*.5)for(let i=0;i<7;i++)at(-10,-16,-2.5+.2*i+.15*sin(t*4),()=>{shard(20,-i*2,28-i*2,6,K);line(acero,1,0,0,39-i*2,-i*2)});break;
    case 'freddy':if(m<=0)at(r,0,PI/2,()=>ojos(6));break;
    case 'zagreus':at(-r-3,0,-q.angle,()=>emblema(q.nvBoon||0,9));break;
    case 'chunli':for(let i=0;i<3;i++)dot(-r,(i-1)*7,2.7,m>i+.99?Y:azul)
   }
 }
 function ojos(r){for(let j of [-1,1]){oval(j*r,0,r*.5,r*.68,K);dot(j*r,0,r*.25,W);dot(j*r,0,r*.11,R)}}
 function corazon(r,c){fill(c,0,r,-r,0,-r,-r*.53,-r*.54,-r,0,-r*.53,r*.54,-r,r,-r*.53,r,0);line(W,1,-r*.65,-2,-r*.65,-r*.48,-r*.41,-r*.48)}
 function gema(r,c){fill(c,-r,0,-r*.53,-r*.7,r*.56,-r*.7,r,0,r*.56,r*.7,-r*.53,r*.7);path(W,.86,1.4,-r,0,r,0,r*.56,-r*.7,0,0,-r*.53,r*.7,-r,0,-r*.53,-r*.7,r*.56,r*.7)}
 function sello(i,r){at(0,0,0,()=>{ctx.scale(r/12,r/12);const c=signos[i];poligono(3,12,i===1||i===2?PI/2:-PI/2,c,2.5);
   if(i===0)line(c,2,2,-7,11,-7);if(i===1)line(c,2,-12,1,7,1);if(i===2)line(c,2,0,-6,9,10);if(i===3)poligono(3,12,PI/2,c);if(i===4)line(c,2,-9,-8,0,5,9,-8)})}
 function emblema(i,r){at(0,0,0,()=>{ctx.scale(r/12,r/12);
   if(!i)fill(Y,5,-12,-9,2,0,2,-5,13,9,-3,1,-3);
   if(i===1){line(I,2,0,12,0,-12);line(I,2,-8,-8,-6,2,6,2,8,-8)}
   if(i===2){ring(11,W);poligono(4,8,0,Y,2);dot(0,0,3,Y)}
   if(i===3)wheel(3,.3,()=>ribbon(13,0,1.72,10,R,.98));
   if(i===4)corazon(11,H)
 })}
 function alasDiablo(t){for(let j of [-1,1])at(-11,14*j,j*.14*sin(t*8),()=>{fill('#731744',0,0,-10,j*26,-31,j*41,-24,j*22,-40,j*19,-34,j*9,-49,0);line(R,2,0,0,-10,j*26,-31,j*41);line(R,2,-12,j*23,-34,j*9)})}


 function hueso(r,c){
   line(c,r*.38,-r*.76,0,r*.76,0);for(let j of [-1,1])for(let s of [-1,1])dot(j*r*.79,s*r*.15,r*.22,c)
 }
 function dardo(r,c){line(negro,4,-r,0,r,0);line(c,2,-r,0,r,0);fill(c,r+5,0,r-5,-4,r-3,0,r-5,4);for(let s of [-1,1])line(c,2,-r+6,0,-r,4*s)}
 function balaJuego(id,b,k,t){
   const r=b.r,c=b.color;
   switch(id){
    case 'hanzo':dardo(16,b.kv==='hanzo2'?W:I);if(b.kv==='hanzo1'){ring(10,I);ring(6,W)}else if(b.kv==='hanzo2')at(-26,0,0,()=>lightning(22,4,t,I));break;
    case 'widow':shard(-16,0,22,2.4,V);dot(3,0,3,H);break;
    case 'winston':at(-29,0,0,()=>lightning(34,5,t,I));dot(2,0,3,W);break;
    case 'kiriko':line(R,3,-11,0,0,0);at(-11,0,0,()=>ring(3,W,1.3));shard(4,0,10,4,negro);line(I,1,1,3,14,0);break;
    case 'junkrat':at(0,0,t*12,()=>{dot(0,0,r,negro);ring(r*.8,c,2);line(Y,3,-r*.6,-3,r*.6,3);spark(r,0,6,F,1)});break;
    case 'jinx':if(k==='bullet'){shard(-6,0,10,3,H);break}
      fill(c,-r*1.4,-r*.55,r*.33,-r,r*1.5,0,r*.33,r,-r*1.4,r*.55);flame(-r*1.7,0,r*.71,F);
      for(let j of [-1,1]){fill(I,-r*.45,j*5,-r*1.53,j*r*1.25,-r*1.15,j*4);dot(r*.42,j*r*.45,r*.21,Y)}
      line(W,1.4,r*1.4,0,r,-3,r*.8,1,r*.48,-2,r*.18,1);break;
    case 'bowser':dot(0,0,r,K);wheel(6,t*4,()=>flame(r*.77,0,r*.45,F));poligono(6,r*.57,t,Y);break;
    case 'dk':at(0,0,t*8,()=>{oval(0,0,15,12,tierra);for(let j of [-1,1])line(acero,4,j*9,-9,j*9,9);line(Y,2,-4,-6,3,0,-4,6)});break;
    case 'pikachu':if(r>10){ball(0,0,r*.68,Y);bolts(6,r,t,Y);ring(r,Y)}else{line(Y,4,-17,4,-6,-3,-5,2,6,-3);dot(3,-1,3,W)}break;
    case 'lucario':ball(0,0,r*.7,azul);orbit(3,r,t*10,I);break;
    case 'mewtwo':dot(0,0,r,K);oval(0,0,r*1.4,r*.58,V,1,2,t*7);dot(0,0,3,H);break;
    case 'tails':poligono(6,r,t*7,c,2);dot(0,0,r*.6,W);if(r>6)wheel(3,t*7,()=>shard(r,0,3,2,F));break;
    case 'spyro':if(k==='ice')wheel(6,t,()=>shard(4,0,6,2,I));else if(k==='bolt')wheel(3,t*9,()=>lightning(10,4,t,Y));else{flame(0,0,r,F);flame(-8,-3,r*.5,Y)}break;
    case 'ratchet':if(k==='bolt'){shard(0,0,11,3,I);break}line(acero,8,-7,0,6,0);fill(Y,4,-5,12,0,4,5);flame(-11,0,5,F);break;
    case 'jefemaestro':if(k==='orb'&&c==='#4d7c0f'){dot(0,0,r,c);line(acero,2,-5,-5,5,-5);poligono(6,r,t,W,1)}else if(k==='orb'){ball(0,0,r,I);wheel(3,t*7,()=>arc(11,-.5,.5,azul,1,2))}else{line(Y,2,-16,0,3,0);shard(1,0,5,2,W)}break;
    case 'lara':if(k==='arrow'){dardo(15,Y);flame(11,0,7,F)}else if(k==='rock'){dot(0,0,r,'#715344');poligono(9,r,t*3,tierra,4);wheel(5,t*4,()=>path(negro,.81,3,0,0,12,6,r,0));arc(r*.85,3,4.6,'#edc68e',.9,3)}else shard(-4,0,9,2,oro);break;
    case 'dante':shard(-6,0,10,3,cos(Math.atan2(b.vy,b.vx)*5)>0?W:R);break;
    case 'sefirot':if(k==='blade'){luna(17,W);break}dot(0,0,r,K);wheel(3,t*8,()=>ribbon(r+3,0,1.8,6,V,.86));break;
    case 'chunli':ball(0,0,r*.78,I);spiral(3,r*1.1,t*9,azul);break;
    case 'raiden':for(let j of [-1,1])at(-17,j*2,0,()=>lightning(24,5,j*t,I));break;
    case 'jett':shard(3,0,13,4,I);line(W,2,-10,0,13,0);at(-10,0,0,()=>ring(3,I,1));path(W,.8,1,-29,-3,-12,-1);break;
    case 'yorha':line(W,3,-10,0,2,0);dot(1,0,2,R);break;
    case 'leon':if(k==='bullet'){shard(-4,0,9,3,Y);break}flame(-19,0,8,oro);line('#62724c',10,-13,0,6,0);fill('#a5b680',1,-8,17,0,1,8);line(Y,3,-6,-5,-6,5);break;
    case 'papyrus':at(0,0,t*10,()=>hueso(12,b.kvAzul?azul:W));break;
    case 'zagreus':gema(r*1.27,R);line(c,2,-14,-4,-6,0,-14,4);break;
    default:return false
   }return true
 }
 function conoJuego(z,f){
   const r=z.r,a=z.span,k=z.kv,c=z.col,t=z.t;
   if(k==='dante1'){shard(.56*r,0,r*.44,4,R);spark(r,0,8,W,1-f)}else if(k==='spyro1'){for(let j=-2;j<=2;j++)at(0,0,j*.15,()=>flame(r*f,0,17,F))}else if(k==='geralt1'){
     if(!z.v)for(let i=-4;i<=4;i++)at(0,0,a*i/10,()=>flame(r*(.28+f*.62),0,13+7*cos(i),F));
     else for(let i=0;i<4;i++)arc(r*((i+f)/4),-a/2,a/2,I,.9,5);
   }else if(k==='freddy1'){
     for(let j of [-1,1])for(let i=0;i<7;i++)at(0,0,j*(.49-f*.37),()=>fill(W,35+i*19,0,45+i*19,-j*17,54+i*19,0))
   }else if(k==='cloud1'||k==='sefirot1'){cut(r*.55,0,0,r*.45,k==='cloud1'?I:W,k==='cloud1'?8:2)}
   else if(k==='chunli1'||k==='chunli3'){ribbon(r,-a/2,a,8,I,.68)}
   else if(k==='mewtwo3'||k==='zagreus3'){for(let i of [-1,1])path(c,.66,2,0,0,r*cos(a/2),i*r*sin(a/2))}
   else if(k==='vi2'){for(let i=0;i<4;i++)at(r*(i+f)/4,0,0,()=>line(H,4,-i*6,-i*23,0,0,-i*6,i*23))}
   else return false;
   return true
 }
 function rayoJuego(z,f){
   const L=z.len||0,w=z.r,t=z.t,c=z.col;
   if(!L)return true;
   if(z.nvId!=='mewtwo'&&z.nvId!=='zagreus')for(let j of [-1,1])path(c,.38,1.4,0,j*w,L,j*w);
   switch(z.nvId){
    case 'kiriko':
      for(let x=50;x<L;x+=115)at(x,0,0,()=>{ctx.globalAlpha*=.35+.65*sat((t-x/260)*6);
        for(let j of [-1,1]){line('#e14a42',9,-10,j*70,9,j*70);line(W,2,-8,j*67,8,j*67);dot(0,j*70,4,Y)}
        path(I,.68,2,0,-66,0,66);path(I,.78,3,-8,-14,7,0,-8,14)
      });break;
    case 'jinx':line(H,7,0,0,L,0);lightning(L,9,t,I);for(let i=30;i<L;i+=68)shard(i,0,13,4,W);break;
    case 'vi':for(let j of [-1,1])path(H,.84,4,0,30*j,L*.7,j*17,L,0);fist(L*f,0,21,H);break;
    case 'luigi':for(let i=0;i<6;i++)oval(L*((i+1-f)/6),0,4,5+i*1.6,G,.88,2);break;
    case 'bowser':for(let i=0;i<(NV.fxOn()?17:9);i++){
      const p=(t*1.65+i*.37)%1;flame(15+(L-22)*p,sin(i*7)*w*.67,p*14+10,i%3?F:Y)
    }break;
    case 'dk':for(let i=0;i<5;i++)oval(L*(i+f)/5,0,8,w,Y,.82,4);fist(L*sat(f*2),0,24,tierra);break;
    case 'pikachu':line(Y,6,0,0,L,0);lightning(L,w*.55,t,Y);at(L,0,0,()=>emblema(0,15));break;
    case 'lucario':path(azul,.5,w,0,0,L,0);line(W,5,0,0,L,0);for(let i=0;i<9;i++)oval(L*(i+f)/9,0,8,w,I,.9,3);break;
    case 'mewtwo':case 'zagreus':{
      const a=z.nvId==='mewtwo'?.5:.7;for(let i=0;i<5;i++){const r=L*(i+f)/5;ribbon(r,-a,2*a,28,c,.85);arc(r,-a,a,W,.88,2)}
      if(a===.5)for(let i=-3;i<=3;i++)at(0,0,i*.135,()=>shard(.76*L,0,60,8,V));
      else for(let i=-5;i<=5;i++)at(0,0,i*.13,()=>oval(.88*L,0,5,21,W,.7));
      break}
    case 'knuckles':for(let j of [-1,1])curva(R,4,.9,0,j*13,L*.4,j*31,L*.8,j*31,L,0);break;
    case 'spyro':for(let j of [-1,1]){line(V,4,0,j*14,L,j*10);shard(L-20,10*j,20,5,Y)}break;
    case 'jefemaestro':if(w<10){line(R,2,0,0,L,0);spark(L*f,0,18,R,1)}else{line(R,w*1.6,0,0,L,0);line(W,6,0,0,L,0);for(let i=0;i<5;i++)oval(L*(i+f)/5,0,4,w,W,.83,2)}break;
    case 'dante':shard(L*.5,0,L*.5,12,R);line(W,2,0,0,L,0);break;
    case 'chunli':for(let i=0;i<4;i++)at(L*(i+f)/4,0,0,()=>orbit(2,38,12*t+i,I));break;
    case 'raiden':for(let j of [-1,1])at(0,16*j,0,()=>lightning(L,13,t*j,I));break;
    case 'yorha':line(K,w*1.6,0,0,L,0);line(W,6,0,0,L,0);for(let i=0;i<8;i++)at(L*(i+f)/8,0,.78,()=>poligono(4,10,0,W,1.5));break;
    case 'jett':for(let j of [-1,1])curva(I,3,.94,0,0,L*.28,42*j,L*.77,-j*24,L,0);break;
    default:return false
   }return true
 }
 function ondaJuego(z,f){
   const r=z.r*f,c=z.col;
   switch(z.nvId){
    case 'jinx':wheel(9,z.seed,i=>at(r*.8,0,0,()=>{line(i%2?H:I,3,-8,-6,8,6);line(W,2,-6,8,6,-8)}));break;
    case 'junkrat':wheel(10,z.seed,()=>{poligonoEn(r*.86,6,6,Y,f);flame(r*.57,0,9,F)});break;
    case 'knuckles':case 'dk':wheel(7,z.seed,()=>{path(tierra,.9,4,0,0,r*.48,11,r*.6,0,r,7);shard(r,6,8,4,oro)});break;
    case 'bowser':wheel(9,z.seed,()=>flame(r*.78,0,14,F));break;
    case 'jefemaestro':poligono(8,r,f,c,3);bolts(6,r,z.t,c);break;
    case 'cloud':wheel(5,z.seed,()=>cut(r*.65,0,0,r*.35,I,5));break;
    case 'papyrus':wheel(7,f,()=>at(r*.77,0,0,()=>hueso(14,W)));break;
    case 'yorha':poligono(4,r,f,W,2);poligono(4,r*.62,-f,K,4);break;
    case 'vi':poligono(6,r,.52,H,5);poligono(6,r*.8,.52,I,2);break;
    case 'pikachu':case 'raiden':bolts(8,r,z.t,c);break;
    case 'tails':wheel(5,z.seed,()=>oval(r*.75,0,7,9,Y,.9,2));break;
    case 'lara':wheel(5,z.seed,()=>dardo(Math.max(4,r*.57),Y));break;
    case 'leon':wheel(7,z.seed,()=>oval(r*.72,0,11,7,negro,.72));break;
    case 'winston':wheel(6,z.seed,()=>poligonoEn(r*.8,9,6,I,f))
   }
 }

 function muroHuesos(z,f){
   // La colisión del muro móvil solo se comprueba en el núcleo circular.
   ctx.rotate(z.a);ring(z.r,I,2);at(0,0,PI/2,()=>hueso(z.r*.94,W));
   if(NV.fxOn())for(let j of [-1,1])for(let i=1;i<=5;i++)at(j*(22+i*23),0,PI/2,()=>{ctx.globalAlpha*=.25;hueso(12+4*sin(11*z.t+i),acero)})
 }
 function dragones(z){
   ctx.rotate(z.a);const t=z.t;
   for(let j of [-1,1]){
     const c=j<0?azul:I;
     for(let i=16;i>=0;i--){
       const p=t*6-i*.32,x=49-i*7,y=42*j*sin(p),s=16-i*.68;
       oval(x,y,s,s*.8,c,.76);oval(x,y,s*.7,s*.59,negro,.64);
       if(i%2===0)shard(x-6,y-j*s,s*.78,3,W)
     }
     at(49,42*j*sin(t*6),j*.65*cos(t*6),()=>{
       for(let s of [-1,1]){line(Y,3,-7,7*s,-22,17*s,-30,14*s);curva(W,1.4,.94,16,6*s,5,21*s,-17,9*s,-32,23*s)}
       fill(c,-15,-10,-3,-16,13,-8,24,-6,25,6,13,8,-3,16,-15,10,-8,0);
       for(let s of [-1,1]){line(K,4,-3,10*s,8,6*s);dot(4,8*s,2,Y);dot(18,3*s,1.6,K)}
     })
   }
 }
 function nube(r,t,c){wheel(NV.fxOn()?8:4,t*.54,i=>oval(r*.52,0,r*(.39+.05*sin(i+4*t)),r*.3,c,.19,i));arc(r*.85,t,t+1.6,W,.57,2)}
 function zonaJuego(z,f,r,q){
   const t=z.t;
   switch(z.nvId){
    case 'hanzo':if(z.art==='dragons')dragones(z);else{for(let i=0;i<3;i++)ring(r*((f+i/3)%1),I,2,.75);line(I,2,0,0,r*cos(t*6),r*sin(t*6))}break;
    case 'widow':
      if(z.k==='mark'){wheel(6,0,i=>line(acero,2.4,6,0,12,4,19,1));dot(0,0,10,negro);poligono(3,6,t,H,2)}
      else if(z.r<200)nube(r,t,V);
      else{path(H,.24,2,0,0,r*cos(t*2),r*sin(t*2));ring(r*(t%1),H,1,.28)}
      break;
    case 'winston':poligono(12,r,0,I,2);wheel(12,0,()=>{line(I,1,r,0,.81*r,0);at(.76*r,0,0,()=>poligono(6,r*.17,0,I,1,.49))});arc(r,t*2,t*2+1,W,.84,3);break;
    case 'kiriko':wheel(6,t,()=>petal(r*f,Y));wheel(4,0,()=>{line(W,3,r*.6,-7,r*.6,7);line(W,3,r*.6-7,0,r*.6+7,0)});break;
    case 'junkrat':poligono(8,19,t,K,0);ring(13,Y,4);wheel(4,0,()=>dot(12,0,3,acero));spark(0,0,7+q*7,R,1);ring((1-q)*r,F,2);break;
    case 'luigi':spiral(4,r,-t*4,G);wheel(4,t*3,i=>at(r*(1-(t+i*.35)%1),0,0,()=>{oval(0,0,10,8,G,.74);dot(3,4,2,K);dot(3,-4,2,K)}));break;
    case 'mewtwo':ring(140,V,3);wheel(3,t*5,()=>oval(0,0,140*(1-f),38,H,.83,2));break;
    case 'knuckles':gema(26+3*sin(t*5),G);wheel(7,t*.6,()=>at(r*.81,0,-t,()=>gema(9,G)));ring(r*((2*t)%1),G,1.6,.64);break;
    case 'tails':if(z.k==='mark'){at(0,-65*(1-q),0,()=>{line(negro,8,-4,0,4,0);line(oro,6,-3,0,3,0);dot(0,0,2,R)});ring(r*(1-q),Y)}else wheel(2,t*16,()=>{ribbon(r*.91,0,2.66,35,oro,.93);ribbon(r*.91,2, .65,16,W,1)});break;
    case 'ratchet':if(z.art==='disco'){
       wheel(8,t*2,i=>path([H,I,Y,V][i%4],.26,0,0,0,r,-22,r,22));dot(0,0,24,negro);
       for(let j=-2;j<3;j++)for(let i=-2;i<3;i++)if(i*i+j*j<=6)at(8*i,8*j,0,()=>poligono(4,4.7,.785,[H,I,V,W][(i+j+8+Math.floor(t*7))%4],0))
     }else{spiral(3,r,-t*4,V);dot(0,0,26,K);oval(0,0,70,21,I,.92,3,t*.7)}break;
    case 'jefemaestro':ball(0,0,8+5*q,I);orbit(3,r*(1-q),t*6,I);break;
    case 'lara':wheel(4,.78,()=>{line(tierra,3,r,0,r*(1-q),0);shard(r*(1-q),0,8,3,Y)});break;
    case 'geralt':poligono(6,r*.92,.52,V,2);wheel(6,.52,()=>at(r*.78,0,0,()=>sello(3,14)));break;
    case 'sefirot':{
      const h=sat(t/1.5),d=t<1.5?90-56*h:34+666*(t-1.5)*2;
      if(t<1.5)wheel(4,t*2,i=>{const x=(120+95*i)*(1-h)+49;dot(x,0,12+3*i,[azul,tierra,V,oro][i]);oval(x,0,24,7,W,.69,1,.4)});
      ring(d,F,6);ring(d*.88,Y,3);wheel(12,t*1.6,()=>flame(d,0,10,F));halo(0,0,135,F,.6);break}
    case 'chunli':wheel(2,t*15,()=>boot(65,0,I));break;
    case 'ezio':nube(r,t,acero);wheel(5,-t,()=>shard(r*.73,0,13,2,W));break;
    case 'yorha':dot(0,0,25,K);wheel(8,-t*2,i=>{const d=r*(1-(t*.74+i*.38)%1);at(d,0,t,()=>poligono(4,8,.785,W,1.5));ribbon(160,0,.6,12,W,.63)});ring(39,W,2);break;
    case 'jett':nube(r,t,I);orbit(3,r*.92,t*3,W);ribbon(r*.71,-t*4,4,24,I,.61);break;
    case 'freddy':wheel(12,0,()=>line(Y,2,80,0,89,0));line(W,3,0,0,68*cos(f*T),68*sin(f*T));wheel(4,t*.26,()=>at(r*.42,0,-t*.26,()=>ojos(12)));break;
    case 'zagreus':wheel(5,t*6,()=>{ribbon(r,0,1.2,38,R,.96);arc(r,0,1,W,.8,2)});break;
    default:return false
   }return true
 }
 NV.art.kvCompanion=(g,z,f)=>{
   const t=z.t,v=z.v||0,r=z.r;g.rotate(PI/2);
   if(z.t-z.hitT<.14)g.translate(4,0);
   switch(z.art){
    case 'kitsune':
      for(let j=-1;j<=1;j++)curva(I,6,.86,-7,0,-18,j*37,-40,14*sin(t*9),-53,j*12+sin(t*12)*8);
      oval(-5,0,19,10,I);for(let j of [-1,1]){fill(W,11,0,3,17*j,22,6*j);line(azul,2,6,12*j,14,6*j)}
      fill(W,9,-9,21,-7,29,0,21,7,9,9);for(let j of [-1,1])line(R,2,15,j*6,21,j*3);dot(27,0,2,K);break;
    case 'tire':dot(0,0,r,negro);wheel(12,t*8,()=>{fill(acero,14,-3,24,0,14,3);line(K,3,9,-1,16,3)});ring(10,oro,3);poligono(6,6,t*6,R,3);spark(-20,0,9,Y,1);break;
    case 'chomper':dot(0,0,14,negro);for(let j of [-1,1]){line(H,4,-10,j*9,10,j*9);for(let x of [-7,0,7])fill(W,x-3,j*8,x,j*(4+2*sin(12*t)),x+3,j*8)}spark(0,0,4,Y,1);break;
    case 'beartrap':dot(0,0,13,negro);dot(0,0,7,R);wheel(2,0,()=>{arc(r,-1.3,1.3,acero,1,5);for(let i=-2;i<=2;i++)at(0,0,i*.53,()=>fill(W,r,-4,r*.61,0,r,4))});break;
    case 'gooigi':oval(-8,0,16,12,jade,.48);dot(0,0,15,jade);oval(8,0,7,14,G);dot(2,0,6,W);line(jade,2,5,-2,0,-2,0,3);for(let j of [-1,1])dot(8+sin(t*12)*j*4,14*j,5,G);break;
    case 'sparx':for(let j of [-1,1])oval(-3,j*9,8,3,I,.92,0,j*(.6+.5*sin(t*29)));line(oro,4,-13,0,6,0);dot(5,0,6,Y);for(let j of [-1,1])dot(8,3*j,2.4,W);break;
    case 'pod':
      if(z.nvId==='yorha'){fill(W,-9,-6,9,-6,9,6,-9,6);line(K,2,6,-6,6,6);for(let j of [-1,1])line(acero,2,-4,j*6,-4,j*11,8,j*11);dot(6,0,2,R);break}
      if(z.nvId==='tails'){dot(0,0,12,oro);line(negro,7,5,-8,5,8);for(let j of [-1,1]){dot(5,j*4,2,I);line(W,3,-8,j*7,-16,j*13)}break}
      poligono(6,13,0,acero,0);line(negro,6,6,-8,6,8);line(I,2,7,-6,7,6);for(let j of [-1,1])line(W,4,-3,j*11,12,j*11);break;
    case 'assassin':fill([W,acero,'#c7bac8','#e6dec4'][v],-22,-10,-3,-15,17,0,-3,15,-22,11);fill(negro,7,-7,13,0,7,7);line(R,3,-10,-10,-10,10);shard(14,12,11,2,W);break;
    case 'animatronic':{
      const c=[V,Y,'#cc563e'][v];for(let j of [-1,1]){
        if(v===0)oval(-12,j*8,11,4,V,1,0,-j*.3);if(v===2)fill(c,0,j*7,-13,j*16,-9,j*3);
        dot(0,j*12,5,c)
      }
      dot(0,0,13,c);line(negro,5,6,-9,6,9);for(let j of [-1,1])dot(7,j*5,2.3,v===2&&j<0?K:W);
      if(v===1)fill(oro,9,-6,20,0,9,6);if(v===2)arc(17,.2,1.15,W,.92,2);break}
    case 'dogw':if(z.nvId==='luigi'){halo(0,0,26,G,.8);oval(-6,0,14,10,W,.77);dot(6,0,10,W);line(R,3,-2,-10,-2,10);for(let j of [-1,1]){oval(0,j*9,6,4,W);dot(9,j*4,2,K)}dot(16,0,3,K);break}oval(-6,0,15,10,W);for(let j of [-1,1])oval(2,j*9,7,4,W,1,0,-j*.5);dot(7,0,10,W);dot(16,0,3,K);for(let j of [-1,1])dot(10,j*5,1.6,K);at(19,0,PI/2,()=>hueso(13,W));break;
    default:dot(0,0,r,z.col)
   }
 };

 function vueloObjeto(z,f,fn){
   const dx=z.dx*cos(z.a)+z.dy*sin(z.a),dy=z.dy*cos(z.a)-z.dx*sin(z.a);
   at(dx*f,dy*f,Math.atan2(dy,dx),fn)
 }
 function arcoTenso(f,c){for(let j of [-1,1]){curva(c,3,.94,25,0,29,18*j,12,17*j,13,31*j);line(W,1,13,j*31,7+14*f,0)}}
 function tajoMando(z,f,c,w){const r=z.alcance||90;at(0,0,(z.lado||1)*(f-.5)*1.5,()=>cut(.63*r,0,0,r*.37,c,w))}
 function avion(t){
   const a=t<1.46?t/1.46:(t-1.46)/1.07;
   at(740*sat(a)-370,t<1.46?-55:55,0,()=>{
     for(let j of [-1,1]){line(R,11,-9,0,-13,45*j);line(W,4,-12,30*j,-13,36*j);line(R,7,-33,0,-36,16*j);path(W,.48,2,-17,39*j,-91,39*j)}
     oval(-5,0,32,8,R);oval(-7,0,10,5,negro);dot(12,0,6,Y);line(acero,2,27,-24*sin(t*53),27,24*sin(t*53))
   })
 }
 juego('hanzo',[I,azul,I,azul],[.2,.39,.61,.8],
 (z,f)=>{arcoTenso(f,I);line(I,2,21,0,32+25*f,0)},
 (z,f)=>{arcoTenso(f,W);at(26,0,0,()=>ring(22*f,I))},
 (z,f,t)=>{arcoTenso(t*8%1,I);for(let i=0;i<5-Math.floor(t/.12);i++)shard(-21,i*7-14,11,2,I)},
 (z,f,t)=>{arcoTenso(f,Y);for(let j of [-1,1])curva(I,4,.86,0,15*j,40,58*j,48,-20*j,84,0);orbit(2,44,10*t,azul)});
 juego('widow',[V,V,W,H],[.27,.42,.41,.83],
 (z,f)=>{spark(37,-11,19,W,1-f);path(V,.58,1,23,-11,100,0);at(54,0,0,()=>ring(12*f,H))},
 (z,f)=>vueloObjeto(z,sat(f*1.6),()=>poligono(6,9,5*f,V,3)),
 (z,f)=>{vueloObjeto(z,1,()=>{line(acero,2,-Math.hypot(z.dx,z.dy)*(1-f),0,0,0);line(W,3,-8,-7,4,0,-8,7)})},
 (z,f)=>{ring(1200*f,H,2,.48);wheel(4,0,()=>line(H,2,27,0,45,0))});
 juego('winston',[I,I,azul,R],[.15,.42,.57,1.04],
 (z,f,t)=>{if(z.v)fist(31+60*f,0,24,R);else for(let i=-1;i<=1;i++)at(28,0,i*.32,()=>lightning(48,6,t,I))},
 (z,f)=>{for(let j of [-1,1])flame(-13,j*14,22*(1-f),I);target(z,()=>poligono(8,150*f,0,I))},
 (z,f)=>wheel(6,0,()=>poligonoEn(120*f,7,6,I,f)),
 (z,f,t)=>{for(let j of [-1,1])fist(23,36*j,19+7*sin(t*16),R);bolts(6,82,t,I)});
 juego('kiriko',[I,Y,I,I],[.2,.37,.45,.72],
 (z,f)=>{curva(I,2,.91,12,16,23,19,32,0,45,0);shard(29,9,11*(1-f),2,W)},
 (z,f)=>vueloObjeto(z,sat(3*f),()=>{dot(0,0,9,W);line(Y,3,-6,0,6,0);ring(f*31,Y)}),
 (z,f,t)=>{flower(38*(1-f),H,t*6);target(z,()=>{flower(40*f,I,-t*7);motes(8,36,t,W)})},
 (z,f,t)=>{for(let i=-2;i<=2;i++)at(0,0,.42*i,()=>{line(W,7,23+22*f,0,41+22*f,0);line(R,2,28+22*f,0,36+22*f,0)});spiral(3,55,t*8,I)});
 juego('junkrat',[Y,oro,acero,F],[.23,.38,.48,.74],
 (z,f)=>{spark(35,-13,16,F,1-f);for(let i=0;i<4;i++)dot(36+i*7,-13+3*sin(i),3*(1-f),acero)},
 (z,f)=>vueloObjeto(z,sat(f*1.6),()=>{dot(0,0,11,K);poligono(6,8,7*f,Y,3)}),
 (z,f)=>at(50,0,0,()=>wheel(2,0,()=>arc(24,-1.28*f,1.28*f,W,1,4))),
 (z,f,t)=>{wheel(8,-t*8,()=>shard(33+20*f,0,10,3,Y));spark(-22,0,24,F,.93)});
 juego('jinx',[H,I,H,H],[.12,.47,.42,.58],
 (z,f)=>{if(z.v){flame(39,-11,16,I);spark(39,-11,11,Y,1-f)}else{spark(37,-12,13,H,1-f);line(Y,2,12,14,9,15+12*f)}},
 (z,f,t)=>{if(z.v)wheel(3,t*9,()=>poligonoEn(33,7,6,H,.93));else at(38,-12,0,()=>mandibula(23,f))},
 (z,f,t)=>{wheel(3,t*11,()=>at(27,0,0,()=>lightning(17,5,t,H)))},
 (z,f,t)=>{for(let j of [-1,1])curva(j<0?I:H,3,.85,35,0,10,37*j,-21,-14*j,-76,22*j);confeti(55,t,z.seed)});
 juego('vi',[H,H,I,H],[.21,.48,.31,1.39],
 (z,f)=>{const x=(z.alcance||90)*(.45+.44*f);fist(x,z.lado*9,17,H);poligonoEn(x,14,6,I,f)},
 (z,f,t)=>{if(t<.25)for(let j of [-1,1])at(16,18*j,0,()=>poligono(6,25-33*t,t*8,I,3));else fist(49,0,23,H)},
 (z,f)=>{fist(41+47*f,0,24,H);poligonoEn(68+50*f,18,6,Y,1)},
 (z,f,t)=>{const p=sat((1.2-t)*3);for(let j of [-1,1])fist(21,(13+21*p)*j,17,H);if(t>1.17)poligono(6,153*sat((t-1.17)*5),.52,I,4)});
 juego('luigi',[G,jade,G,W],[.17,.64,.73,.68],
 (z,f)=>{at(31,-12,0,()=>oval(0,0,5,11,G,1,2));line(G,2,32,-12,52,0)},
 (z,f,t)=>{const a=(Math.floor(t/.2)%2?1:-1)*1.4;at(0,0,a,()=>{line(G,4,17,0,60,0);ring(21+z.carga,G,1);spark(60,0,17,Y,1)})},
 (z,f,t)=>{for(let i=0;i<6;i++)dot(25+f*16,13*sin(t*10+i),3+i*.55,G)},
 (z,f,t)=>{ring(700*f,W,2,.48);for(let j of [-1,1])path(G,.45,2,30,0,160,50*j);spark(30,0,45,W,1-f)});
 juego('bowser',[F,oro,F,R],[.24,.61,.5,1.28],
 (z,f)=>{for(let j of [-1,0,1])at(0,0,j*.21+f-.5,()=>{flame((z.alcance||90)*.74,0,12,F);cut(53,0,0,29,W,2)})},
 (z,f,t)=>{for(let j of [-1,1])at(24,10*j,0,()=>flame(7,0,11+4*sin(19*t),F))},
 (z,f)=>target(z,()=>wheel(8,0,()=>{const r=170*f;fill(oro,r,-8,r+13,0,r,8)})),
 (z,f,t)=>{poligono(8,63*f,t,K,8);wheel(8,t,()=>{flame(48+12*f,0,16,F);shard(40,0,17,6,K)})});
 juego('dk',[oro,Y,tierra,oro],[.23,.48,.32,2.4],
 (z,f)=>{fist(25+(z.alcance||90)*.49*f,14*z.lado,z.combo?17:24,tierra);arc(70,-.47,.47,Y,.68,2)},
 (z,f,t)=>{const r=16+1.6*z.carga;fist(38+60*f,0,r,tierra);at(42,0,0,()=>orbit(3,r+10,t*17,Y))},
 (z,f)=>{for(let j of [-1,1])fist(22,16*j,11,tierra);oval(37,0,6,16,Y,.83,2)},
 (z,f,t)=>{const p=t/.3%1;for(let j of [-1,1]){fist(32+13*p,27*j,19,tierra);at(45,28*j,0,()=>ring(35*p,Y,2,1-p))}});
 juego('pikachu',[Y,Y,W,Y],[.2,.5,.33,.79],
 (z,f,t)=>{for(let j of [-1,1]){dot(13,11*j,4,R);at(13,11*j,-.4*j,()=>lightning(24,4,t,Y))}},
 (z,f,t)=>{emblema(0,20);bolts(5,52,t,Y)},
 (z,f,t)=>{if(t<.15)emblema(0,19);else target(z,()=>{spark(0,0,23,Y,1);lightning(28,6,t,Y)})},
 (z,f,t)=>{const r=(z.carga>=100?30:20)*sat(t/.6);if(t<.6)at(27,0,0,()=>{ball(0,0,r,Y);bolts(6,42-r*.36,t,Y)});else spark(22,0,34,W,1)});
 juego('lucario',[I,azul,W,I],[.2,.31,1,1.2],
 (z,f,t)=>{fist(33+37*f,0,12,azul);at(53,0,0,()=>orbit(2,22,t*14,I))},
 (z,f,t)=>{for(let j of [-1,1])curva(I,2,.87,10,17*j,38,33*j,41,0,65,0);spark(30,0,18,W,1-f)},
 (z,f,t)=>{wheel(3,t*3,()=>arc(34,-.81,.81,I,1,4));for(let j of [-1,1])cut(24,0,.86*j,15,W,3)},
 (z,f,t)=>{for(let j of [-1,1])for(let i=0;i<12;i++){const a=i*.49+t*5;dot(31*j*cos(a),i*7-37,3,[I,H,Y,G][i%4])}ring(f*66,I)});
 juego('mewtwo',[V,H,V,V],[.2,.41,.43,.92],
 (z,f,t)=>{for(let j of [-1,1])oval(25,j*10,12,5,V,1,2,t*9*j)},
 (z,f)=>{for(let j of [-1,1])curva(H,3,.8,17,13*j,34,32*j,42,-12*j,67*f,0)},
 (z,f,t)=>{oval(0,0,33*(1-f),42,V,1,3,t*5);target(z,()=>oval(0,0,38*f,40,H,1,3,-t*6))},
 (z,f,t)=>{if(t<.5)at(24,0,0,()=>{ring(62-100*t,H);ball(0,0,10+19*t,V)});else spark(33,0,28,W,1-f)});
 juego('knuckles',[R,tierra,R,G],[.21,.99,.31,.81],
 (z,f)=>{const x=28+43*f;fist(x,0,16,W);for(let j of [-1,1])shard(x+14,j*7,10,4,acero)},
 (z,f)=>{vueloObjeto(z,sat(f*1.1),()=>wheel(7,9*f,()=>shard(17,0,8,4,tierra)));if(f>.8)target(z,()=>ring(120*(1-f)*5,oro))},
 (z,f)=>{for(let j of [-1,1])fist(26,27*j,12,W)},
 (z,f,t)=>{wheel(7,t*4,()=>at(96*(1-f),0,0,()=>gema(10,G)));spark(0,0,55,W,f)});
 juego('tails',[Y,F,oro,R],[.17,.33,.54,2.53],
 (z,f)=>{spark(30,z.lado*12,15,Y,1-f);oval(33,z.lado*12,6,10,W,.9,1)},
 (z,f,t)=>{poligonoEn(28,19*f,6,F,1);spark(24,0,14,W,1-f)},
 (z,f,t)=>wheel(2,t*15,()=>ribbon(60,0,2.4,19,W,.9)),
 (z,f,t)=>{avion(t);if(t<.5)ring(500*t*2,G,2,.7)});
 juego('spyro',[F,V,Y,oro],[.19,.41,.49,6],
 (z,f)=>{for(let j of [-1,1])flame(30,6*j,13,F)},
 (z,f)=>{for(let j of [-1,1])shard(31,j*10,23,5,Y);arc(42,-.57,.57,W,.9,3)},
 (z,f,t)=>{wheel(4,t*12,()=>oval(30,0,9,4,I,.8));spark(36,0,18,Y,.9)},
 (z,f,t)=>{const c=t<2?F:t<4?I:Y;for(let j of [-1,1])at(23,j*12,0,()=>{dot(0,0,5,c);arc(9,t*8,t*8+4,c,.9,2)})});

 juego('ratchet',[Y,H,I,oro],[.22,.47,.52,1.48],
 (z,f)=>{tajoMando(z,f,acero,6);at(0,0,(f-.5)*1.5*z.lado,()=>line(Y,4,86,-7,74,-7,74,7,86,7))},
 (z,f,t)=>{const c=[H,I,V][z.v];at(27,0,0,()=>{poligono(6,17,t*9,c,3);if(z.v===0)wheel(4,t*5,()=>dot(11,0,3,I));else if(z.v===1)line(R,2,-7,0,8,0);else spiral(2,23,t*9,V)})},
 (z,f,t)=>wheel(3,f*T/3,i=>at(37,0,0,()=>{poligono(6,12,0,[H,I,V][i],i===(z.v+1)%3?4:1);dot(0,0,3,W)})),
 (z,f,t)=>{for(let i=-2;i<=2;i++)at(28,7*i,0,()=>{line(acero,6,-6,0,9,0);if((Math.floor(t/.06)+i+5)%5===0)spark(11,0,18,Y,1)})});
 juego('jefemaestro',[Y,I,V,R],[.14,.28,.42,1.56],
 (z,f)=>{spark(39,-12,16,oro,1-f);shard(14+f*10,8+11*f,4,2,Y)},
 (z,f,t)=>at(21,11,0,()=>orbit(3,14*f,t*12,I)),
 (z,f)=>at(0,0,-1+1.4*sat(f*3),()=>{line(acero,6,12,0,78,0);line(negro,27,73,-25,73,25);line(V,9,82,-23,82,23);spark(81,0,30,I,1-f)}),
 (z,f,t)=>{if(t<1)at(42,-23,0,()=>{poligono(4,23-18*t,.78,R,2);dot(0,0,6*t,R)});else spark(44,-23,36,W,1-f)});
 juego('lara',[Y,F,acero,oro],[.15,.42,.4,.65],
 (z,f)=>{spark(32,z.lado*14,15,Y,1-f);line(oro,2,10,z.lado*17,4,z.lado*(17+12*f))},
 (z,f)=>{arcoTenso(f,tierra);flame(33,0,11,F)},
 (z,f)=>vueloObjeto(z,1,()=>{line(acero,2,-Math.hypot(z.dx,z.dy)*(1-f),0,0,0);line(tierra,4,-21,0,4,0);line(W,3,2,-9,4,6,-2,12)}),
 (z,f,t)=>{wheel(8,t,()=>shard(54*f,0,12,4,tierra));ring(60*f,oro)});
 juego('geralt',[W,oro,I,W],[.21,.56,.39,1.79],
 (z,f)=>{tajoMando(z,f,W,3);ribbon((z.alcance||90)*.85,-.76,1.52*f,6,acero,.8)},
 (z,f)=>at(34,12,-z.a,()=>{sello(z.v,17+11*f);ring(31*f,signos[z.v])}),
 (z,f)=>{vueloObjeto(z,f,()=>shard(0,0,22,4,acero));target(z,()=>ribbon(130,T*f,3.8,12,W,.87))},
 (z,f,t)=>{if(t<1.5)orbit(2,52,t*12,W);else wheel(12,t*3,()=>flame(260*sat((t-1.5)*4),0,14,F))});
 juego('dante',[R,R,W,R],[.22,.38,.59,1.13],
 (z,f)=>{tajoMando(z,f,R,7);ribbon(z.alcance||90,-.8,1.6*f,12,K,.86)},
 (z,f)=>{shard(34,0,35,7,R);spark(63,0,19,W,1-f)},
 (z,f,t)=>wheel(2,.4*Math.floor(t/.07)-z.a,i=>{line(i?W:K,6,14,0,34,0);spark(37,0,14,Y,1-t/.07%1)}),
 (z,f,t)=>{alasDiablo(t);wheel(6,t*3,()=>shard(66*f,0,26,4,R))});
 juego('cloud',[I,Y,I,azul],[.26,.55,.49,1.91],
 (z,f)=>{tajoMando(z,f,acero,11);at(0,0,(f-.5)*1.5*z.lado,()=>{dot(45,0,3,G);dot(53,0,3,V)})},
 (z,f,t)=>at(85,0,0,()=>{cut(0,0,.8,49,Y,4);if(t>.12)cut(0,0,-.8,49,z.v>=100?Y:I,4);if(t>.24)line(W,4,-39,-36,-39,36,39,36,39,-36)}),
 (z,f)=>target(z,()=>{cut(0,0,1.57,99*f,I,9);if(f>.32)wheel(6,.4,()=>shard(97*f,0,18,4,W))}),
 (z,f,t)=>{if(t<1.5){wheel(z.v>=100?5:3,8*t,()=>cut(39,0,.58,19,I,3));spark(30,0,18,W,1-(10*t%1))}else wheel(6,0,()=>cut(45,0,0,36,Y,5))});
 juego('sefirot',[W,W,V,F],[.21,.52,.45,1.91],
 (z,f)=>{tajoMando(z,f,W,2);arc(z.alcance||140,-.5,.5,I,.81,1)},
 (z,f,t)=>{for(let i=0;i<Math.min(8,1+Math.floor(t/.05));i++)at(0,0,i*PI/4,()=>shard(74,0,74,2,W))},
 (z,f,t)=>{for(let i=-2;i<=2;i++)at(0,0,i*.25,()=>{dot(36,0,7,K);poligonoEn(36,9,5,V,t*8)})},
 (z,f,t)=>{if(t<1.5)wheel(3,t,()=>oval(0,0,115,41,oro,.72,1.3));else spark(0,0,104,Y,1-f)});
 juego('chunli',[I,azul,W,Y],[.19,.63,.36,1.34],
 (z,f)=>boot((z.alcance||90)*.92,z.lado*(f-.5),I),
 (z,f,t)=>{for(let i=0;i<3;i++)boot(87+15*sin(40*t+i),.35*sin(49*t+i*2),i?I:z.carga>=1?Y:W)},
 (z,f,t)=>target(z,()=>wheel(2,t*19,()=>ribbon(67,0,2.1,14,W,.82))),
 (z,f,t)=>target(z,()=>{if(t<1.2){boot(79,.52*sin(38*t),z.carga>=3?Y:I);wings(58,I,f)}else cut(55,0,.4,46,Y,8)}));
 juego('raiden',[I,azul,W,I],[.2,.36,.44,2.5],
 (z,f,t)=>{for(let j of [-1,1])at(14,15*j,-j*.52,()=>lightning(27,4,t,I))},
 (z,f,t)=>target(z,()=>{bolts(6,140*f,t,I);fist(31,0,12,W)}),
 (z,f,t)=>{bolts(5,35,t,I);target(z,()=>{bolts(8,110*f,t,I);poligono(3,31,-t,I)})},
 (z,f,t)=>{if(t<.5)ring(700*t*2,I,2,.56);wheel(4,t*2,()=>at(23,0,0,()=>lightning(34,9,t,I)))});
 juego('ezio',[W,acero,W,R],[.2,.61,.43,.85],
 (z,f)=>{for(let j of [-1,1])cut(28+f*30,j*10,-j*.27,24,W,2)},
 (z,f,t)=>{wheel(6,t,()=>oval(86*f,0,11+14*f,17,acero,.37));ring(140*f,W,1)},
 (z,f)=>vueloObjeto(z,sat(f*3),()=>{wings(45,W,f);shard(-9,0,17,5,R)}),
 (z,f,t)=>wheel(4,t*.54,()=>{line(W,3,44,-10,28,0,44,10);shard(61,0,22,3,R)}));
 juego('yorha',[W,W,I,W],[.2,.44,.55,.57],
 (z,f)=>{tajoMando(z,f,W,4);for(let i=0;i<5;i++)poligonoEn(36+i*11,3,4,W,i+f)},
 (z,f,t)=>{poligonoEn(34,11,4,W,.78);line(W,1,21,-24,34,0);spark(34,0,17,R,1-f)},
 (z,f)=>{for(let i=0;i<5;i++)vueloObjeto(z,i/5,()=>poligono(4,17*(1-f),.78,W,1.3));target(z,()=>{ring(250*f,I,1);luna(120,W,9*f)})},
 (z,f,t)=>{wheel(6,t*4,()=>poligonoEn(70*(1-f),6,4,W,.78));spark(28,0,36,W,1-f)});
 juego('jett',[I,I,W,I],[.16,.33,.41,.69],
 (z,f)=>{curva(I,2,.86,13,-13,27,-16,34,6,58*f,0);spark(25,-9,9,W,1-f)},
 (z,f)=>target(z,()=>{for(let j of [-1,1])ribbon(36,j*PI+f*6,2.34,8,I,.88)}),
 (z,f)=>{for(let i=-1;i<=1;i++)at(0,0,i*.5,()=>{dot(160*f,0,7,W);path(I,.73,1,0,0,160*f,0)})},
 (z,f,t)=>{for(let i=-2;i<=2;i++)at(0,0,PI+i*.69,()=>{line(I,2,32,0,32+44*(1-f),0);spark(32,0,10,W,f)})});
 juego('leon',[Y,oro,W,F],[.2,.39,.45,.69],
 (z,f)=>{spark(32,-12,19,Y,1-f);at(12+12*f,16+11*f,5*f,()=>line(oro,3,-3,0,3,0))},
 (z,f)=>{boot(113,T*f,acero);ribbon(120,T*f-2,2,15,oro,.85)},
 (z,f,t)=>{if(t<.2){cut(27,4,1.26,24,W,4);spark(31,-7,16,Y,.94);ring(120*f*2,W)}else cut(68,0,1.22-2*f,40,W,4)},
 (z,f,t)=>{if(t<.4){line('#667341',13,-12,-12,41,-12);line(R,1,41,-12,149,0)}else{flame(-26,-13,15,F);spark(41,-12,31,Y,1-f)}});
 juego('freddy',[Y,W,V,Y],[.25,.44,.51,5],
 (z,f)=>at(0,0,1.35*f-.7,()=>{line(K,7,18,0,66,0);dot(68,0,13,acero);for(let j=-1;j<=1;j++)line(negro,1.5,60,j*5,76,j*5);arc(86,-.35,.35,Y,1,2)}),
 (z,f)=>at(72,0,PI/2,()=>{ojos(20+7*f);spark(0,0,26,W,1-f)}),
 (z,f)=>{for(let i=-1;i<=1;i++)at(0,0,i*.9,()=>poligonoEn(39,27*f,8,[V,Y,R][i+1],f))},
 (z,f,t)=>{at(0,0,-z.a,()=>{wheel(12,0,()=>dot(48,0,2,W));line(Y,3,0,0,29*cos(PI*f-.5),29*sin(PI*f-.5));if(f>.86)ojos(15+16*f)})});
 juego('papyrus',[W,azul,F,W],[.2,.55,.72,.69],
 (z,f)=>{arc(32,-1.2,1.2,z.v?I:W,1,2);spark(24,0,13,W,1-f)},
 (z,f)=>at(150,0,-z.a,()=>{ring(180,azul);ring(180*(1-f),I);corazon(28,azul)}),
 (z,f,t)=>{ring(240*f,G);at(57,0,0,()=>{dot(0,0,23,W);for(let i=0;i<6;i++)oval(5*cos(i),5*sin(i),14,6,oro,1,3,i+t);for(let i=0;i<3;i++)dot(9*cos(i*2),9*sin(i*2),4,R)})},
 (z,f,t)=>{wheel(5,t,()=>at(37,0,f,()=>hueso(10,W)));spark(40,0,21,Y,1-f)});
 juego('zagreus',[R,R,I,Y],[.21,.32,.32,1.85],
 (z,f)=>{tajoMando(z,f,dioses[z.v],5);ribbon(z.alcance||90,-.78,1.5*f,9,R,.86)},
 (z,f)=>at(25,11,0,()=>{gema(10*(1-f),R);ring(24*f,dioses[z.v])}),
 (z,f)=>{for(let j of [-1,1])path(dioses[z.v],.93,2,0,j*15,z.dx*cos(z.a)+z.dy*sin(z.a),j*6);target(z,()=>emblema(z.v,18))},
 (z,f,t)=>{const c=dioses[z.v];at(38,0,-z.a,()=>emblema(z.v,19));if(!z.v)bolts(5,54,t,Y);if(z.v===1)arc(90,-.7,.7,I,.8,5);if(z.v===2){ring(300*sat(f*3),W,2);poligono(8,46,t,Y,3)}if(z.v===3)orbit(4,68,t*8,R);if(z.v===4){ring(500*sat(f*3),H);wheel(8,t,()=>at(170*f,0,0,()=>corazon(12,c)))}});

 // Último bloque del Elenco. Todos los datos de las animaciones viajan como escalares.
 const lima='#ade53a',rosa='#ff94b1',plata='#dffaff',cobre='#d28a53',vino='#991e49';
 const espectro=['#ff445e','#ff962c','#ffed4a','#5af597','#48bcff','#be73ff'],elementos=[I,tierra,F,W];
 function cine(id,paleta,tiempos,...mov){
   cineIds.add(id);registrar(id,paleta,tiempos,...mov);
   signatures[id]={ray:rayoCine,pool:sueloCine,wall:puenteRoto};
   if(id==='po'){
     const prev=AIX[id].tick;AIX[id].tick=dt=>{prev(dt);P.kvPaz=+(P._poS>.5||!!P.poPeace)}
   }
   if(id==='terminator'||id==='toph'){
     const prev=AIX[id].tick;
     AIX[id].tick=dt=>{
       const check=id==='toph'?((P._tpT||0)+1)%20===0:(P._tmS||0)+dt>4;
       prev(dt);if(check)for(const e of enemies)if(e.nvWeak===game.t+(id==='toph'?.6:4))visto(e,id==='toph'?8:5,id==='toph'?.6:4)
     }
   }
 }
 function modoCine(id){
   if(id==='korra')return P.nvEl||0;
   if(id==='terminator')return P.tmHeat||0;
   if(id==='perry')return +!!P._prH;
   if(id==='neo')return P.ktCo||0;
   if(id==='patricio')return +(P.ktF==='wumbo'&&P.ktFT>0);
   return 0
 }
 function poseCine(id,s,k,p){
   const b=sin(PI*p),d=s>0;
   if(id==='gandalf')return d?{x:k===3?4:11,y:k===3?12+8*b:14,a:k===3?0:.35-p}:{x:15,y:9+8*b,a:k===2?1.6*p-.8:.2};
   if(id==='eleven'||id==='yoda'&&k||id==='neo'&&k===1||id==='toph'||id==='korra')return{x:11+6*p,y:10+b*(d?11:7),a:-.68*p};
   if(id==='po'&&k===3)return{x:4+10*p,y:17,a:-.33};
   if(id==='kong'&&k===1)return{x:8+10*sin(15*p+s)**2,y:8+4*b,a:-1.1};
   if(id==='harry')return d?{x:8,y:13+7*b,a:.32*sin(7*p)}:{x:16,y:6,a:.6};
   if(['marceline','jack','zuko','yoda','ghostface','kong'].includes(id))return{x:d?9+8*p:16,y:10+6*b,a:d?1.65*p-.8:.12};
   if(['wick','buzz','terminator','mando','stitch'].includes(id))return{x:d?10:14,y:14+(d?5:-3)*b,a:-.28*p};
   return{x:15-6*b,y:10+(d?9:4)*b,a:-.43*p}
 }
 function zonaCine(z){
   if(!cineIds.has(z.nvId))return;
   if(z.k==='pet')z.kvArte='kvAnimal';
   else if(z.art)z.kvArte='kvNada';
   if(z.kv==='korra1'||z.kv==='korra0')z.v=P.nvEl||0
 }
 // Leemos la variante ya sorteada por el kit para no consumir azar de combate.
 function avisoCine(s){
   if(key!=='perry3'||typeof s!=='string'||!s.endsWith('-inador'))return;
   const v=['Achicador','Congelador','Imantador','Explosionador'].indexOf(s.slice(0,-7));
   if(v<0)return;
   const p=KT.aimAt(260),c=[V,I,H,F][v],a=Math.atan2(p.y-P.y,p.x-P.x);
   const z=vis('kvInador',p.x,p.y,v<2?260:220,.66,c,a);z.v=v;z.len=Math.hypot(p.x-P.x,p.y-P.y)
 }
 function lineaCine(x,y,a,len,w){
   if(key==='mando1'&&len===200&&w===30){vis('kvBeskar',x,y,30,.3,I,a);return}
   if(key!=='jack1'&&key!=='harry3')return;
   const z=vis('kvLinea',x,y,w,.33,key==='jack1'?W:I,a);z.len=len;z.kv=key
 }
 NV.art.kvBeskar=(g,z,f)=>{g.rotate(z.a);shard(100,0,100,6,acero);lightning(200,13,z.t,I)};
 NV.art.kvLinea=(g,z,f)=>{
   g.rotate(z.a);const L=z.len;
   for(let j of [-1,1])path(z.col,.76,1.6,0,z.r*j,L,z.r*j);
   if(z.kv==='jack1'){shard(.5*L,0,.5*L,9*(1-f),K);line(W,2,0,0,L,0);spark(f*L,0,23,W,1-f)}
   else if(z.kv==='harry3'){for(let i=0;i<8;i++)oval((i+f)*L/8,0,10,57,plata,.6,1.5)}
   else{path(azul,.26,0,0,-z.r,L,-z.r,L,z.r,0,z.r);for(let i=0;i<6;i++)shard(L*(i+f)/6,30*sin(i*7),63,6,W)}
 };
 NV.art.kvInador=(g,z,f)=>{
   g.rotate(z.a);const r=z.r,c=z.col;path(c,.92,3,-z.len,0,0,0);
   for(let i=0;i<5;i++)oval(-z.len*(1-(i+f)/5),0,3,11,c,.83,2);
   if(z.v<2)ring(r,c,2);
   if(!z.v)wheel(8,0,()=>{const x=r*(1-f);line(V,3,x+14,-7,x,0,x+14,7)});
   if(z.v===1)wheel(6,.3,()=>{line(I,3,0,0,r*f,0);line(W,2,r*f,-32,r*f*.76,0,r*f,32)});
   if(z.v===2)wheel(2,0,()=>arc(46,0,PI,z.t<.3?H:I,1,7));
   if(z.v===3)poligono(8,35,0,F,4)
 };
 function tironCine(k){
   const e=k==='wick1'?NV.near(P.x,P.y,1,160)[0]:NV.foes(P.x,P.y,500).sort((a,b)=>Math.hypot(b.x-P.x,b.y-P.y)-Math.hypot(a.x-P.x,a.y-P.y))[0];
   if(!e||NV.big(e))return;
   const z=vis('kvTiron',e.x,e.y,22,.29,k==='wick1'?acero:Y,P.angle);
   const d=k==='wick1'?40:50;z.dx=P.x+d*cos(P.angle)-e.x;z.dy=P.y+d*sin(P.angle)-e.y
 }
 NV.art.kvTiron=(g,z,f)=>{
   const L=Math.hypot(z.dx,z.dy);g.rotate(Math.atan2(z.dy,z.dx));
   for(let j of [-1,1])curva(z.col,2,.81,0,9*j,L*.25,32*j,L*.67,-16*j,L,0);
   oval(L*f,0,8,19,z.col,.92,2)
 };
 function lanzarCine(z,start){
   const k=z.kv;
   if(k==='kong3'){const p=KT.aimAt(380);z.dx=p.x-z.x;z.dy=p.y-z.y;z.follow=false}
   if(k==='zuko3')for(const e of enemies)if(e.nvWeak===game.t+6)visto(e,6,6);
   if(k==='gumball1')for(let i=start;i<zones.length-1;i++){const a=zones[i];if(a.k==='mark')z.v=1;if(a.k==='beam')z.v=2}
   if(k==='jack1'||k==='gumball3'||k==='buzz3'||k==='nyan1'||k==='mothra2'||k==='jack3')z.follow=false;
   if(k==='gandalf3'||k==='harry3'||k==='ghidorah1'||k==='ghidorah3')z.r=140;
   if(k==='zuko2')z.v=P.zkR||1;
   if(k==='stitch1')z.life=P.nvArms||3;
   if(k==='homer3')z.carga=Math.min(10,z.carga);
   
 }
 function golpeCine(e,k,d){
   if(k==='marceline1')visto(e,4,5);
   if(k==='buzz0'||k==='buzz3')visto(e,5,3);
   if(k==='perry3'&&d===60)visto(e,7,8);
   if(k==='toph3')visto(e,8,6);
   if(!NV.fxOn()&&k!=='ghostface2'&&k!=='ghostface3'&&k!=='wick2')return;
   switch(k){
    case 'wick2':case 'wick1':case 'jack3':case 'ghostface2':case 'ghostface3':case 'ghidorah2':case 'ghidorah3':case 'neo3':case 'terminator1':case 'skibidi0':case 'gandalf3':case 'korra2':case 'eleven1':case 'po3':case 'ghostface0':case 'mando2':
     if(k==='terminator1'&&d!==120||k==='po3'&&d!==500||k==='gandalf3'&&d!==100||k==='ghostface0'&&!(e.gfCall>game.t))break;
     const z=vis('kvDiana',e.x,e.y,e.r+11,.34,colors[P.c.id][+k.slice(-1)],P.angle);
     z.kv=k;z.v=+(e.gfCall>game.t);break
   }
 }
 NV.art.kvDiana=(g,z,f)=>{
   const r=z.r,t=z.t;g.rotate(z.a);
   switch(z.kv){
    case 'ghostface0':case 'ghostface2':case 'ghostface3':cut(0,0,.79,39,W,3);if(z.v)cut(0,0,-.8,31,R,3);break;
    case 'wick1':arc(r,t*8,t*8+4,oro,1,3);spark(0,0,23,Y,1-f);break;
    case 'wick2':at(26*f-16,0,.8,()=>{line(oro,5,-18,0,12,0);fill(W,11,-3,19,0,11,3);line(H,5,-19,0,-15,0)});break;
    case 'jack3':cut(0,0,z.seed,55,K,7);cut(0,0,z.seed,53,W,2);break;
    case 'ghidorah2':case 'ghidorah3':wheel(5,z.seed,()=>lightning(r*(.8+f),8,t,Y));break;
    case 'terminator1':wheel(9,z.seed,i=>shard(r*f,0,8,i%2?2:5,I));break;
    case 'neo3':codigo(r,t,z.seed,4);break;
    case 'skibidi0':nota(0,-r*f,9,W);break;
    case 'gandalf3':alasAve(36,t,plata);break;
    case 'korra2':wheel(2,t*6,()=>ribbon(r,0,2.4,8,acero,.86));ring(r*.74,vino,2);break;
    case 'eleven1':wheel(5,z.seed,()=>fragmento(r*f,0,5,t,negro));break;
    case 'po3':tao(23,f*6);break;
    case 'mando2':oval(0,0,r,r*.75,G,.88,2,t*7)
   }
 };
 function estadoCine(q,id,t,r){
   const m=q.ktM||0;
   if(q.ktFT>0)arc(r+6,0,T*sat(q.ktFT/(q.ktFM||1)),colors[id][3],.91,2);
   switch(id){
    case 'marceline':break;
    case 'patricio':if(q.nvRock>0)arc(29,-PI/2,-PI/2+T*q.nvRock/2.5,cobre,.9,3);if(q.ktFT>0)estrellaMar(42,H,t);break;
    case 'homer':if(m>0)for(let i=0;i<Math.min(m,10);i++)at(0,0,2+i*.24,()=>donut(r,0,3.8,t));break;
    case 'shrek':for(let i=0;i<Math.ceil((q.extraHp||0)/25);i++)arc(r+i*4,1.95,4.33,lima,.91,2);break;
    case 'po':if(q.kvPaz)orbit(2,36,t*2,Y);break;
    case 'stitch':if(q.nvMad>0)for(let j of [-1,1])at(-5,r*j,0,()=>lightning(22,4,t,R));break;
    case 'buzz':case 'harry':case 'ghidorah':if(q.ktLife>0)spark(-r,0,7+2*sin(5*t),id==='ghidorah'?Y:plata,.92);break;
    case 'zuko':if(q.zkR>0)wheel(q.zkR===2?6:3,t*4,()=>lightning(34,7,t,I));if(m>=100)for(let j of [-1,1])flame(23,j*14,7,F);break;
    case 'toph':if(q.nvAuT>0)wheel(7,0,()=>fragmento(28,0,8,.35,cobre));break;
    case 'korra':if(q.ktFT>0)wheel(4,t*3,i=>elemento(i,37,0,9,t));else elemento(q.nvEl||0,-r,0,7,t);break;
    case 'jack':if(m>30)shard(-r,0,m*.18,2,W);break;
    case 'bill':if(q.blTr>0)for(let j of [-1,1])flame(3,25*j,8,I);break;
    case 'terminator':if(q.tmHeat)arc(r,1.85,1.85+2.6*q.tmHeat,q.tmHeat>.7?R:oro,.95,3);if(q.nvT800>0)wheel(4,0,()=>line(R,1.5,r,-7,r,6,r-5,6));break;
    case 'neo':if(t-q.ktCoT<1)for(let i=0;i<Math.min(20,q.ktCo||0);i++)dot(-r+(i%2)*4,i*2-18,1.5,G);break;
    case 'eleven':if(q.nvNose>0)wheel(3,t,()=>fragmento(r+4,0,4,t,vino));break;
    case 'wick':if(q.hp<q.maxHp*.35)arc(r,1.9,4.4,R,.8,2);break;
    case 'kong':if(m>=100)at(17,-19,.3,()=>lightning(25,4,t,I));break;
    case 'mothra':if(q.extraHp>0)wheel(4,t,()=>shard(r,0,5,2,Y))
   }
 }
 function nota(x,y,r,c){at(x,y,-.28,()=>{oval(-.33*r,r*.43,.46*r,r*.31,c);line(c,2,0,r*.42,0,-r*.78,r*.63,-r*.39)})}
 function telefono(r){arc(r,.44,2.69,W,1,3);for(let i of [-1,1])oval(i*r*.87,r*.4,2,4,W,1,0,i*.53);arc(r*1.5,4,5.4,I,.86,1.3)}
 function donut(x,y,r,t){at(x,y,t*6,()=>{ring(r*.68,cobre,r*.72);ring(r*.72,H,r*.47);wheel(6,0,i=>line(i%2?W:I,1.2,r*.66,-1,r*.77,1))})}
 function fragmento(x,y,r,a,c){at(x,y,a,()=>{poligono(5,r,0,c,0);path(W,.58,1,-r*.83,-r*.5,r*.2,-r*.93,r*.56,-r*.22,-r*.29,r*.3)})}
 function estrellaMar(r,c,t){wheel(5,t*.43,()=>{fill(c,.42*r,-.31*r,r,0,.42*r,.31*r);dot(r*.72,0,2,vino)})}
 function tao(r,t){at(0,0,t,()=>{dot(0,0,r,W);ctx.beginPath();ctx.arc(0,0,r,0,PI);NV.paint.ink(K,1,0);for(let j of [-1,1]){dot(j*r*.5,0,r*.5,j>0?K:W);dot(j*r*.5,0,r*.13,j>0?W:K)}ring(r,Y,1.5)})}
 function elemento(i,x,y,r,t){at(x,y,t,()=>{if(!i){luna(r,I);dot(.6*r,0,.3*r,azul)}else if(i===1)fragmento(0,0,r,0,cobre);else if(i===2)flame(0,0,r,F);else spiral(2,r,t,W)})}

 function pixel(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function estrellaPixel(r,c){pixel(-r,-r*.2,2*r,.4*r,c);pixel(-.2*r,-r,.4*r,2*r,c);pixel(-.4*r,-.4*r,.8*r,.8*r,W)}
 function iris(r,t,c){oval(0,0,r,.63*r,W);oval(0,0,.4*r,.56*r,c);oval(sin(t*4)*r*.14,0,.13*r,.49*r,K);for(let i=-1;i<=1;i++)line(K,2,i*.49*r,-r*.48,i*.72*r,-r*.85)}
 function balaCine(id,b,k,t){
   const r=b.r,c=b.color;
   switch(id){
    case 'homer':donut(0,0,r,t);break;
    case 'po':tao(r,t*8);break;
    case 'stitch':oval(0,0,r*1.7,r,I);shard(-3,0,9,2,W);oval(-9,0,2,5,azul,.8,1.3);break;
    case 'zuko':flame(0,0,r,F);curva(Y,2,.86,0,0,-12,-12,-17,9,-25,0);break;
    case 'toph':fragmento(0,0,r,t*6,tierra);for(let j of [-1,1])fragmento(-r*1.5,r*.45*j,r*.27,t,cobre);break;
    case 'korra':elemento(k==='wave'?(c==='#38bdf8'?0:3):k==='rock'?1:2,0,0,r,t*5);break;
    case 'jack':dardo(16,W);break;
    case 'bill':at(-10,0,0,()=>lightning(17,4,t,c));poligono(3,7,0,c,2);dot(0,0,2,K);break;
    case 'gumball':
     if(k==='banana')at(0,0,10*t,()=>{ribbon(10,-1.45,2.9,8,Y,1);dot(1,-10,2,tierra)});
     else if(k==='cube'){poligono(4,9,t*8,H,0);poligono(4,9,t*8,W,1.2);dot(0,0,2,W)}
     else{ring(r,I);arc(.62*r,-2.8,-1.4,W,.9,1.5);dot(2,2,1.6,H)}break;
    case 'mando':if(k==='fire'){line(acero,4,-7,0,7,0);dot(7,0,2,Y);flame(-9,0,4,F);path(W,.56,1,-9,0,-25,3,-40,-1)}else{line(R,5,-12,0,7,0);line(W,2,-9,0,6,0)}break;
    case 'harry':curva(R,3,.94,0,0,-8,8,-14,-9,-28,1);spark(0,0,11,W,.98,t*11);dot(0,0,3,R);break;
    case 'gandalf':wheel(5,t*6,()=>shard(5,0,6,1.7,plata));dot(0,0,4,W);break;
    case 'wick':shard(-7,0,11,2.1,W);line(oro,2,0,0,5,0);if(b.kv==='wick3')line(oro,1,-22,0,-12,0);break;
    case 'terminator':if(k==='blade'){shard(0,0,8,4,plata);break}line(b.kv==='terminator2'?oro:R,3,-11,0,4,0);dot(3,0,2,W);break;
    case 'neo':shard(-4,0,8,2,G);break;
    case 'eleven':for(let i=0;i<3;i++)at(-i*6,0,0,()=>arc(r+i,-1,1,i?R:W,.92,2));break;
    case 'ghidorah':at(-28,0,0,()=>lightning(32,6,t,Y));shard(0,0,9,3,Y);break;
    case 'mothra':wheel(3,t*4,()=>oval(4,0,6,3,Y,.8,0,.6));spark(0,0,8,W,.94);break;
    case 'skibidi':nota(0,0,9,W);arc(11,-.7,.7,I,.84,1.4);break;
    case 'nyan':estrellaPixel(8,b.kv==='nyan1'?Y:H);for(let i=0;i<3;i++)pixel(-13-i*5,-3+i*2,3,3,espectro[i*2]);break;
    default:return false
   }return true
 }
 function arcoiris(L,w,t,oscuro=false){
   const n=Math.max(1,Math.ceil(L/(NV.fxOn()?14:32))),u=L/n,h=w/3;
   for(let i=0;i<n;i++){
     const y=Math.floor(sin(i*.81+t*13)*2)*h*.38;
     for(let j=0;j<6;j++)pixel(i*u,(j-3)*h+y,u+.4,h+.32,oscuro?['#25223a','#403959','#665487','#9989b9','#c8bcda','#e1e1fa'][j]:espectro[j])
   }
 }
 function rayoCine(z,f){
   const L=z.len||0,w=z.r,t=z.t,c=z.col;if(!L)return true;
   switch(z.nvId){
    case 'marceline':
     curva(vino,3,.8,0,0,L*.21,-15,L*.72,12,L,0);for(let i=0;i<4;i++){const p=(f+i*.21)%1;oval(L*p,-8*sin(p*T),6,3,R,.92)}break;
    case 'patricio':for(let i=0;i<6;i++)at((i+f)*L/6,0,i+t*9,()=>estrellaMar(13+i*2,rosa,t));for(let j of [-1,1])path(H,.74,2,0,32*j,L,32*j);break;
    case 'homer':for(let i=0;i<5;i++)oval((i+f)*L/5,0,9,w*(.5+.11*i),i%2?Y:W,.85,3);break;
    case 'shrek':
     for(let j of [-1,1])curva(R,4,.83,0,0,L*.24,j*w,L*.72,j*w,L,j*w);
     for(let i=0;i<(NV.fxOn()?22:11);i++){const p=(f+i*.39)%1;flame(L*p,.7*w*sin(i*7+f),11+9*p,i%3?F:Y)}
     break;
    case 'stitch':if(z.k==='trail'){for(let i=0;i<4;i++)at(L*(i+f)/4,0,i+t*12,()=>{ribbon(28,0,4,9,azul,.98);shard(-18,10,10,3,H)})}else{line(V,19,0,0,L,0);line(W,4,0,0,L,0);lightning(L,16,t,I)}break;
    case 'buzz':if(z.k==='trail'){for(let j of [-1,1]){path(G,.91,4,0,j*w,L,j*w);path(W,.92,1,0,j*18,L,j*18);spark(L*f,j*27,12,Y,1)}}else{line(R,2*w,0,0,L,0);line(W,1.6,0,0,L,0);spark(L,0,11,R,.93)}break;
    case 'zuko':lightning(L,w,t,I);at(0,4,0,()=>lightning(L,8,-t,azul));break;
    case 'korra':if(z.kv==='korra3'){line(I,36,0,0,L,0);line(W,11,0,0,L,0);for(let i=0;i<7;i++)oval(L*(i+f)/7,0,5,w,W,.88,2)}
     else for(let j of [-1,1]){curva(j<0?I:azul,8,.91,0,0,L*.33,w*j*2,L*.66,-w*j*2,L,0);for(let i=0;i<6;i++){const p=(i+f)/6;dot(p*L,10*j*sin(p*T),3,W)}}break;
    case 'jack':line(K,6,0,0,L,0);line(W,1.5,0,0,L,0);for(let i=0;i<6;i++)path(W,.68,1,L*i/6,-11,L*(i+.54)/6,7);break;
    case 'gumball':
     if(z.k==='trail')at(L*f,0,f*9,()=>{dot(0,0,39,rosa);for(let j of [-1,1])oval(-28,11*j,18,6,H);iris(13,t,azul)});
     else if(z.kv==='gumball1'){line(oro,4,0,0,L*f,0);at(L*f,0,0,()=>{oval(0,0,19,8,W);flame(-20,0,11,F);fill(R,11,-7,25,0,11,7);dot(3,0,5,azul)})}
     else{for(let j of [-1,1]){path(I,.84,2,0,j*100,L,j*100);for(let i=0;i<7;i++){const x=L*(i+f)/7;line(azul,3,x-19,j*82,x,j*52,x-19,j*22)}}}
     break;
    case 'mando':for(let j of [-1,1]){curva(F,5,.88,0,0,L*.4,j*w*.76,L*.82,-j*w*.52,L,j*w*.86);
      for(let i=0;i<(NV.fxOn()?11:5);i++){const p=(i*.39+t*2)%1;flame(p*L,j*w*p*.8,8+9*p,i%2?F:Y)}}break;
    case 'harry':for(let j of [-1,1])curva(R,5,.86,0,0,L*.36,w*j*2,L*.65,-w*j*2,L,0);line(W,2,0,0,L,0);spark(L*f,0,22,R,1);break;
    case 'neo':for(let i=0;i<9;i++)at(i*L/9,0,0,()=>{line(G,1.5,0,-w,22,-w);line(G,1.5,0,w,22,w);pixel(6,24*sin(i),4,7,G)});shard(L*f,0,54,9,K);break;
    case 'kong':lightning(L,26,t,I);for(let i=0;i<8;i++)at((i+f)*L/8,0,0,()=>{line(I,3,-14,-w,0,0,-14,w);shard(0,0,18,5,azul)});break;
    case 'ghidorah':path(Y,.18,0,0,-w,L,-w,L,w,0,w);lightning(L,w,t,Y);at(0,3,0,()=>lightning(L,w*.71,-t,oro));
     for(let i=0;i<6;i++){const x=L*(i+f)/6;shard(x,0,19,4,W);if(NV.fxOn())spark(x,6*sin(i),13,Y,.8,i)}break;
    case 'mothra':line(Y,8,0,0,L,0);line(W,3,0,0,L,0);for(let j of [-1,1])for(let i=0;i<12;i++)oval((i+f)*L/12,j*(w-10),19,5,i%2?plata:oro,.87,0,j*.57);break;
    case 'nyan':
     if(z.kv==='nyan1'&&z.k==='trail'){ctx.globalAlpha*=.55;ring(w,H,2);arcoiris(L,9,t)}
     else{arcoiris(L,w*.86,t);if(NV.fxOn())for(let i=0;i<6;i++)at((i+f)*L/6,w*(i%2?1:-1),0,()=>estrellaPixel(6,W))}
     break;
    default:return false
   }return true
 }
 function conoCine(z,f){
   const r=z.r,a=z.span,t=z.t;
   switch(z.kv){
    case 'homer2':for(let i=0;i<4;i++)arc(r*(i+f)/4,-.5,.5,Y,.93,3);break;
    case 'buzz1':wheel(4,f*5,()=>ribbon(r,0,1.23,12,G,.9));break;
    case 'buzz2':ribbon(r,-.5,1,18,G,.94);shard(65,0,45,6,W);break;
    case 'zuko1':case 'zuko3':for(let i=-6;i<=6;i++)at(0,0,i*a/14,()=>flame(r*(.48+.38*f),0,12+7*sin(i*9+t*16),i%2?F:Y));break;
    case 'korra1':for(let i=-3;i<=3;i++)at(0,0,i*.11,()=>{curva(F,4,.85,0,0,70,25,140,-21,r*f,0);flame(r*f,0,14,F)});break;
    case 'korra2':for(let i=-3;i<=3;i++)at(0,0,i*.146,()=>{shard(r*f,0,31,4,acero);line(vino,1.5,0,0,r*f,0)});break;
    case 'yoda1':for(let i=0;i<4;i++)ribbon(r*(f+i)/4,-a/2,a,12,i%2?G:W,.84);break;
    case 'mando3':ribbon(r,f*T,4,22,K,.98);arc(r,f*T,f*T+4,W,.91,2);break;
    case 'gandalf2':luna(130,plata,0);break;
    case 'gandalf3':for(let i=-4;i<=4;i++)at(0,0,i*.135,()=>{path(K,.9,6,0,0,100,6,159,-9,246,11,r*f,0);path(W,.87,1.5,0,0,100,6,159,-9,246,11,r*f,0)});break;
    case 'terminator1':for(let i=-3;i<=3;i++)at(0,0,i*.11,()=>shard(r*.58,0,r*.42,7,I));break;
    case 'kong2':ribbon(r,-.8,1.6,24,I,.96);ribbon(r-5,-.74,1.48,12,azul,.9);break;
    default:return false
   }return true
 }
 function ondaCine(z,f){
   const r=z.r*(1-(1-f)**3),t=z.t;
   switch(z.nvId){
    case 'marceline':wheel(8,f,i=>nota(r*.86,0,10,i%2?R:V));break;
    case 'patricio':if(z.kv==='patricio2')wheel(8,z.seed,()=>fragmento(r,0,12,t*6,tierra));else wheel(5,f,()=>at(r*.79,0,0,()=>estrellaMar(13,rosa,t)));break;
    case 'homer':wheel(6,z.seed,()=>{line(rosa,2,0,0,r,0);arc(r*.57,0,1.05,rosa,.69,2)});break;
    case 'shrek':wheel(9,z.seed,i=>oval(r*.75,0,9,6,i%2?lima:tierra,.89,0,i));break;
    case 'po':wheel(2,t*7,i=>ribbon(r,0,3,21,i?W:K,.84));ring(r,Y,2);break;
    case 'buzz':wheel(6,z.seed,()=>shard(r*.74,0,19,4,G));break;
    case 'toph':if(z.kv==='toph1'){at(0,0,z.a,()=>{fragmento(0,0,31*sin(f*PI),.31,tierra);fragmento(0,-6,23*sin(f*PI),.31,cobre);wheel(5,z.seed,()=>fragmento(r*.85,0,6,f*5,tierra))})}else wheel(10,z.seed,()=>shard(r*.78,0,31,6,acero));break;
    case 'korra':wheel(9,z.seed,()=>elemento(Math.max(0,['#38bdf8','#a16207','#f97316','#e2e8f0'].indexOf(z.col)),r*.88,0,12,t));break;
    case 'gumball':wheel(9,z.seed,i=>oval(.7*r,0,11,7,i%3?W:H,.86));break;
    case 'gandalf':wheel(10,z.seed,()=>shard(r*.68,0,r*.32,3,plata));break;
    case 'kong':break;
    case 'eleven':wheel(6,z.seed,()=>line(R,2,0,0,r*.7,15,r,0));break;
    case 'skibidi':wheel(8,f,i=>nota(.8*r,0,12,i%2?I:W));break;
    case 'yoda':case 'stitch':wheel(7,z.seed,()=>fragmento(r*.83,0,8,f*9,acero))
   }
 }

 function alasBat(r,t){
   for(let j of [-1,1])at(-3,0,.24*j*sin(16*t),()=>{
     ctx.scale(r/32,j*r/32);fill(negro,-10,0,-12,13,-21,23,-8,20,-5,28,2,23,11,30,8,16,16,11,8,4);
     path(V,.9,1.3,-10,1,7,9,11,30,1,22,-5,28,-8,20,-21,23,0,9);line(vino,1,5,10,-6,25)
   })
 }
 function alasAve(r,t){
   for(let j of [-1,1])at(-5,0,j*(.15*sin(t*12)-.2),()=>{
     ctx.scale(r/35,j*r/35);
     fill('#76574e',-9,0,2,5,11,16,4,36,-9,30,-13,15);
     for(let i=0;i<5;i++)at(-6+i*3,15+i*3,.32,()=>shard(-6,0,13,2.4,i%2?acero:plata))
   })
 }
 function alasMothra(r,t){
   for(let j of [-1,1])at(0,0,.12*j*sin(9*t),()=>{
     ctx.scale(r/45,j*r/45*(.87+.12*sin(12*t)));
     oval(-11,21,10,19,negro,.95,0,.68);oval(-11,21,8,16,I,.82,0,.68);
     fill(K,0,0,11,4,24,18,29,39,23,46,3,37,-9,20);
     fill(oro,2,3,20,19,25,38,21,41,5,34,-5,18);
     path(K,.82,2,1,4,6,26,21,42);path(W,.86,1.6,4,5,20,18,23,31);
     dot(13,25,7,negro);dot(13,25,4,I);dot(14,24,1.7,W);dot(-11,23,4,azul)
   })
 }
 function ciervo(t){
   // Casco delantero y trasero en fases opuestas. El lomo oscila menos que las patas.
   const paso=t*17;halo(0,0,55,I,.55);
   for(let j of [-1,1]){
     curva(I,2,.7,-14,5*j,-45,29*j,-74,-22*j,-118,20*j*sin(t*5));
     for(let k of [-1,1]){
       const h=sin(paso+j*.57+(k<0?PI:0)),x=11*k,u=x+8*h;
       path(plata,.9,4,x,4*j,u,11*j,u+11*k+5*h,12*j);
       oval(u+11*k+5*h,12*j,3,1.8,I)
     }
   }
   at(0,0,.052*sin(paso),()=>{
     oval(-2,0,24,10,'#77c9ee',.94);oval(2,0,21,7,plata,.92);
     shard(-23,0,8,4,W);line(plata,11,7,0,24,0);oval(26,0,12,7,W);oval(37,0,3,4,azul);
     for(let j of [-1,1]){
       dot(29,4*j,1.8,azul);oval(16,8*j,6,3,I,.98,0,-.7*j);
       path(plata,1,3,22,4*j,17,14*j,4,21*j,-12,23*j,-21,29*j);
       for(let i=0;i<3;i++){const x=17-11*i,y=(15+i*3.6)*j;path(plata,.98,2.3,x,y,x+1,y+7*j,x+7,y+11*j)}
       spark(18,18*j,5,W,.9,t*8)
     }
   })
 }
 function sanitario(r,t){
   ctx.scale(r/17,r/17);fill(plata,-16,-13,-9,-13,-9,13,-16,13);oval(0,0,14,12,W);oval(2,0,11,9,azul);oval(1,0,10,8,I);
   at(5+3*sin(t*12),0,0,()=>{oval(0,0,8,7,'#ce9376');oval(-3,0,5,7,negro);for(let j of [-1,1])dot(4,j*3,1.2,K);line(W,2,6,-3,6,3)})
 }
 NV.art.kvAnimal=(g,z,f)=>{
   const t=z.t,r=z.r;g.rotate(PI/2);if(t-z.hitT<.14)g.translate(3,0);
   switch(z.art){
    case 'stag':ciervo(t);break;
    case 'bat':if(z.nvId==='kong'){oval(0,0,13,11,tierra);for(let j of [-1,1])dot(5+sin(t*12)*j*4,11*j,6,cobre);oval(5,0,8,8,negro);oval(9,0,5,6,cobre);break}
     alasBat(22,t);dot(0,0,7,K);for(let j of [-1,1])dot(4,3*j,1.5,R);break;
    case 'donkey':
     oval(-6,0,16,9,acero);line(negro,3,-23,3*sin(t*8),-17,0,-5,0);
     for(let j of [-1,1]){oval(2,j*11,12,4,acero,1,0,-j*.76);oval(1,j*11,8,2,rosa,1,0,-j*.76)}
     oval(9,0,10,9,acero);oval(16,0,6,7,plata);for(let j of [-1,1]){dot(10,4*j,2,K);dot(18,3*j,1,K)}break;
    case 'ogrito':dot(0,0,12,lima);for(let j of [-1,1]){line(lima,4,-3,9*j,-7,15*j);dot(-7,15*j,3,G);dot(6,4*j,1.5,negro)}break;
    case 'darwin':for(let j of [-1,1]){line(F,4,-5,3*j,-13,7*j);oval(-13+sin(11*t)*j,7*j,6,4,G);dot(-17,7*j,2,W)}
     dot(1,0,12,F);for(let j of [-1,1]){oval(7,4*j,6,4,W);dot(9,4*j,2,K)}line(K,1,11,-4,13,0,11,4);break;
    case 'eagle':alasAve(33,t);oval(0,0,15,7,tierra);dot(12,0,7,W);shard(18,0,5,3,Y);break;
    case 'dogb':oval(-5,0,15,10,negro);line(acero,2,-20,0,-28,6*sin(t*14));line(Y,3,1,-9,1,9);dot(9,0,10,K);oval(14,0,6,6,'#73544a');for(let j of [-1,1]){oval(4,j*9,8,4,K,1,0,-j*.65);dot(11,5*j,1.5,Y)}break;
    case 'flyfoe':alasMothra(22,t);oval(0,0,12,4,negro);dot(8,0,3,I);break;
    case 'toilet':sanitario(r,t);break;
    default:dot(0,0,r,z.col)
   }
 };
 function puenteRoto(z,f){
   ctx.rotate(z.a);const t=z.t,h=z.len/2;
   // El paso bloqueado permanece visible incluso cuando las losas se han hundido.
   for(let j of [-1,1]){path(plata,.79,1.8,j*8,-h,j*8,h);spark(0,h*j,14,W,.87,t)}
   for(let i=-7;i<=7;i++){
     const y=i*24,k=sat((t-Math.abs(i)*.068)/.78),s=i%2?1:-1;
     at(12+k*k*56,y+s*k*7,s*k*.77,()=>{
       ctx.globalAlpha*=1-k*.87;ctx.scale(1-.42*k,1-.42*k);
       fill('#6d7080',-26,-11,24,-11,31,1,24,11,-28,11);
       path(plata,.7,1.5,-25,10,-25,-10,22,-10);path(K,.9,3,-7,-11,4,-5,-3,0,8,11);
       if(k>0&&k<1)for(let a of [-1,1])fragmento(24+k*19,a*14*k,7,t*s,acero)
     })
   }
   for(let i=0;i<12;i++){const y=-h+i*30;path(Y,.84,2,0,y,5*sin(i*8+t*4),y+11,-4,y+19,0,y+30)}
 }
 function imposible(i,t){
   switch(i%4){
    case 0:
      for(let j=0;j<3;j++)at(0,0,j*T/3,()=>{path([I,H,Y][j],.98,5,-16,11,0,-17,13,5);path(K,.9,1,-12,12,0,-10,9,6)});break;
    case 1:poligono(3,24,-PI/2,Y,2);iris(11,t,H);break;
    case 2:for(let j of [-1,1]){poligono(4,18,.785+j*t*.8,j>0?I:V,2);line(H,2,18*j,0,0,-18*j,-18*j,0)}break;
    case 3:wheel(3,t,()=>{line(rosa,3,6,0,20,0);at(20,0,0,()=>iris(7,t,Y))})
   }
 }
 function codigo(r,t,seed,n){
   const N=NV.fxOn()?n:Math.ceil(n*.42);
   ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,T);ctx.clip();
   for(let i=0;i<N;i++){
     const x=r*(2*((i*.618+seed*.13)%1)-1),y=(t*(72+i%4*24)+i*74+seed)%(r*2+46)-r-5;
     for(let j=0;j<5;j++){const h=y-9*j;path(j?G:W,.83-j*.13,1.4,x,h,x,h+5);if((i+j+Math.floor(t*4))%2)path(G,.86-j*.14,1,x,h,x+3,h,x+3,h+5,x,h+5)}
   }ctx.restore()
 }
 function nave(t,q){
   ctx.rotate(.17*sin(t*6));ctx.scale(.47+q*.53,.47+q*.53);
   for(let j of [-1,1]){
     fill(acero,-29,5*j,12,5*j,-6,49*j,-24,49*j);line(R,4,-13,33*j,-17,45*j);
     line(plata,3,-32,48*j,19,48*j);line(W,8,-30,14*j,-9,14*j);dot(-32,14*j,5,H)
   }
   fill(W,-35,-10,-1,-11,61,-3,61,3,0,11,-35,10);oval(-1,0,15,6,negro);line(R,2,18,-4,47,-2)
 }
 function coche(q){
   ctx.save();ctx.scale(.53+.47*q,.53+.47*q);ctx.rotate(.8*(1-q));
   for(let j of [-1,1])for(let i of [-1,1])oval(j*23,i*19,9,4,K);
   fill(R,-34,-19,28,-19,39,-13,39,13,28,19,-34,19,-40,12,-40,-12);
   fill(negro,-28,-15,21,-15,25,-10,25,10,21,15,-28,15);
   fill('#ef635a',-19,-14,10,-14,10,14,-19,14);line(I,3,15,-13,18,12);for(let j of [-1,1])dot(34,11*j,3,Y);ctx.restore()
 }
 // la puerta al Mundo del Revés: un desgarrón de carne que late, luz roja por dentro, raíces que se agarran al suelo y esporas que caen hacia dentro
 function puertaReves(t,k,s){
   if(k<=0)return;const N=Nuevas,g=ctx,sd=N.sd,H2=186*(.55+.45*k),W2=74*k*(1+.05*sin(t*5)),q=g.globalAlpha,n=40,pocos=!NV.fxOn();
   const borde=(m,e)=>{g.beginPath();for(let i=0;i<=n;i++){const a=T*i/n,j=i%n,u=1+.1*sin(j*2.7+s)+.09*(sd(s+j*3)-.5)+.03*sin(t*6+j*1.3);g.lineTo(cos(a)*Math.abs(cos(a))**.35*(W2*m*u+e),sin(a)*(H2*(.9+.1*m)*(1+.04*(sd(s+j)-.5))+e))}g.closePath()};
   N.luz(0,0,300,'255,46,30',.55*k);
   for(let i=0;i<(pocos?8:15);i++){const l=i%2?1:-1,u=(i+.5)/(pocos?8:15)*2-1,y=u*H2*.86,x=l*W2*Math.sqrt(Math.max(0,1-u*u*.8)),L=(70+90*sd(s+i*5))*k,b=(sd(s+i*9)-.5)*70+10*sin(t*1.7+i);
     const p=N.curva(x*.8,y,x+l*L*.45,y+b*.2-14,x+l*L,y+b,9);N.cinta(p,v=>(15-3*sd(i))*(1-v)**.8+1,'#3c0a14','#14040a',2.2);N.cinta(p.map((c,j)=>j%2?c-2.4:c),v=>4*(1-v)+.3,'#8a2230')}
   g.globalAlpha=q*k;for(const [m,e,c]of[[1.16,9,'#14040a'],[1.12,6,'#4a0d18'],[1.05,3,'#9c1c22'],[.98,0,'#ff4a24'],[.9,-2,'#ffa05a'],[.84,-3,'#6e0c14']]){borde(m,e);g.fillStyle=c;g.fill()}
   g.save();borde(.8,-4);const o=g.createRadialGradient(0,0,8,0,0,H2);o.addColorStop(0,'#b01a18');o.addColorStop(.3,'#4c0a12');o.addColorStop(1,'#0a0206');g.fillStyle=o;g.fill();g.clip();
   for(let i=0;i<5;i++){const y=-H2+((sd(s+i*7)*2*H2+t*7*(1+i%2))%(2*H2)),p=N.curva(-W2*1.1,y,0,y+34*sin(i*2+t*.8),W2*1.1,y+20*sin(i*5),8);N.cinta(p,v=>7*sin(PI*v)**.5+2.5,'#0c0307')}
   for(let i=0;i<(pocos?10:22);i++){const v=(t*(.35+.3*sd(i))+sd(i*3))%1,a=T*sd(i*5+s);g.globalAlpha=q*k*sin(PI*v);g.fillStyle=i%3?'#ffd0a8':'#ff7a4a';g.beginPath();g.arc(cos(a)*W2*(1-v),sin(a)*H2*(1-v)*.9,1+1.8*sd(i),0,T);g.fill()}
   g.restore();
   for(let i=0;i<(pocos?8:18);i++){const v=(t*(.5+.3*sd(i*2))+sd(i*11))%1,a=T*sd(i*7+s),d=210*(1-v)+30;g.globalAlpha=q*k*.8*sin(PI*v);g.fillStyle='#e8dcd4';g.beginPath();g.arc(cos(a+v*.8)*d,sin(a+v*.8)*d,1.3+1.2*sd(i*13),0,T);g.fill()}
   g.globalAlpha=q;
 }
 function sueloCine(z,f,r,q){
   const t=z.t;
   switch(z.nvId){
    case 'patricio':wheel(5,z.seed,()=>oval(41,0,42,29,'#ffe9b0',.46));break;
    case 'homer':if(z.k==='mark'){
      wheel(6,0,()=>{path(W,.34,1,0,0,r,0);arc(r*.7,0,1.05,rosa,.6,1.3)});
      at(0,-45*(1-q),.4*sin(q*5),()=>{ctx.scale(.4+.68*q,.4+.68*q);oval(0,0,22,16,rosa);for(let j of [-1,1])oval(12,12*j,7,5,H);oval(18,0,9,8,H);for(let j of [-1,1]){dot(21,3*j,1.7,vino);dot(11,7*j,2,K)};arc(8,1,5,H,1,2)})
     }else{wheel(3,t,()=>ribbon(78,0,1.47,45,lima,.91));dot(0,0,12,lima)}break;
    case 'stitch':ring(r*(1-q),R,2);coche(q);break;
    case 'zuko':Cerco.pon(r*1.02,t,['#4a0c04','#e23c08','#ff9a24','#fff0b0'],1);break;
    case 'toph':spiral(4,r,-t*3,cobre);wheel(6,t,()=>fragmento(68,0,7,t,tierra));break;
    case 'korra':spiral(3,r,9*t,W);wheel(3,8*t,()=>ribbon(.87*r,0,1.83,18,plata,.9));break;
    case 'jack':wheel(12,-T*f,()=>line(W,2,r*.81,0,r*.91,0));arc(r*.84,-PI/2,-PI/2+T*(1-f),W,.72,2);break;
    case 'bill':if(z.k==='mark'){poligono(3,r*(1-f),t*3,Y,3);iris(20,t,I)}
     else{wheel(NV.fxOn()?12:7,z.seed+t*.28,i=>{const d=r*(.4+.46*(i%3)/2+.05*sin(3*t+i));at(d,0,t*(i%2?1:-1),()=>{ctx.scale(1.48,1.48);imposible(i,t)})});poligono(3,r*.94,-t*.17,H,2,.55);poligono(3,r*.88,t*.17,I,1.5,.51)}
     break;
    case 'perry':if(z.k==='mark'){poligono(8,r*(1-q),0,F,3);spark(0,0,12+19*q,Y,.9)}else{spiral(3,r,t*4,V);wheel(2,t*3,i=>arc(44,-1.44,1.44,i?I:H,1,5))}break;
    case 'gumball':oval(0,-23*(1-q),12,16,H);line(W,1,0,-23*(1-q)+15,-4,22,3,37);ring(r*(1-q),I);break;
    case 'yoda':if(z.k==='mark'){ring(r*(1-q),G);nave(t,q)}else{wheel(4,4*t,()=>ribbon(r,0,1.41,12,G,.9));ring(100,I,1,.6)}break;
    case 'mando':wheel(5,t,()=>arc(r*f,0,.91,G,.95,4));break;
    case 'harry':wheel(5,t,()=>{path(plata,.88,2,112,-6,112,6);path(plata,.88,2,106,0,118,0)});motes(12,r,t,I);break;
    case 'terminator':wheel(4,0,()=>line(R,2,r-12,0,r,0));ring(r*(1-q),R);shard(0,0,13,5,acero);break;
    case 'neo':if(z.art==='code')codigo(r,t,z.seed,z.k==='dome'?18:61);else wheel(12,0,()=>shard(r*.93,0,17,2,G));break;
    case 'eleven':if(z.k==='mark'){wheel(6,t,()=>fragmento(r*f,0,7,t,negro));ring(r*f,R,2)}
     else puertaReves(t,sat(t/.35)*(1-sat((q-.86)/.14)),z.seed||1);break;
    case 'ghidorah':wheel(z.r>300?6:3,t*2,i=>{ribbon(r*.92,0,1.37,36,oro,.6);at(r*.65,0,-.92,()=>lightning(r*.26,14,t+i,Y))});break;
    case 'mothra':wheel(NV.fxOn()?21:9,t*.62+z.seed,i=>{const d=r*(.25+.68*((i*.618+t*.29)%1));oval(d,0,8,3,z.heal?Y:F,.86,0,t+i);if(i%3===0)spark(d,-9,6,W,.9)});break;
    case 'skibidi':if(z.k==='mark'){ring(r*(1-q),I);at(0,0,t,()=>sanitario(20+33*q,t))}else{spiral(4,r,-t*5,I);wheel(4,t*5,()=>ribbon(96,0,1.4,22,W,.74));dot(0,0,18,negro)}break;
    case 'nyan':if(z.art==='rainbow'){ctx.rotate(z.a||0);ctx.translate(-23,0);arcoiris(46,15,t)}
     else{const rev=z.col==='#111827';for(let i=0;i<6;i++)arc(r-4-i*5,0,T,rev?[K,negro,acero,V,plata,W][i]:espectro[i],.88,5.3);
      wheel(8,t*1.8,i=>at(r*.74,0,0,()=>estrellaPixel(6+i%3*3,rev?V:Y)))}break;
    default:return false
   }return true
 }

 function aletasBuzz(f){for(let j of [-1,1])at(-4,12*j,j*(1-f),()=>{
   fill(W,-10,0,9,0,0,51*j,-10,51*j);line(V,4,-10,0,-10,51*j);line(G,4,-9,50*j,0,50*j);for(let i=1;i<5;i++)line(R,2,-3,10*j*i,2,10*j*i+3*j)
 })}
 function linterna(r,t){wheel(8,t,i=>{shard(r*.71,0,r*.29,i%2?2:4,plata);spark(r,0,6,W,.9)})}
 function barraRoja(f){for(let j of [-1,1])path(R,.86,3,14,14*j,26,24*j,39,12*j,51,19*j,72*f,0)}
 cine('marceline',[R,R,V,vino],[.24,.49,.5,1.14],
 (z,f)=>{tajoMando(z,f,R,9);at(0,0,(f-.5)*1.5*z.lado,()=>{nota(57,-14,10,W);nota(77,13,9,R)})},
 (z,f)=>{ring(220*(1-f),R,2,.75);for(let j of [-1,1])fill(W,21,6*j,35,5*j,21,2*j)},
 (z,f,t)=>vueloObjeto(z,f,()=>alasBat(32,t)),
 (z,f,t)=>{alasBat(36+41*f,t);wheel(6,t,()=>nota(40+44*f,0,10,R))});
 cine('patricio',[rosa,H,cobre,rosa],[.22,.55,2.5,1.1],
 (z,f,t)=>{const x=(z.alcance||90)*(.32+.49*f);at(x,8*z.lado,0,()=>estrellaMar(z.v?32:19,rosa,t))},
 (z,f,t)=>target(z,()=>wheel(5,t*4,()=>oval(34,0,5,8,plata,.92,1.4))),
 (z,f,t)=>{if(f>.68){ring(140*(1-f)/.32,cobre);wheel(7,t,()=>fragmento(28,0,5,t,tierra))}},
 (z,f,t)=>{wheel(5,t*2,()=>at(86*f,0,0,()=>estrellaMar(19,H,t)));line(lima,4,-24,-23,-13,15,0,-11,13,15,24,-23)});
 cine('homer',[H,Y,oro,rosa],[.18,.39,.79,.78],
 (z,f)=>{arc(31,-.87,.42,H,1-f,2);for(let i=-1;i<=1;i++)dot(27,11*i*f,2,i?I:W)},
 (z,f)=>target(z,()=>{arc(43,-1.39,1.39,W,.96,8);arc(47,-1,1,Y,.99,3)}),
 (z,f,t)=>at(22,-12,1.32*sin(f*PI),()=>{line(R,14,-9,0,9,0);line(W,6,0,-7,0,7);for(let i=0;i<4;i++)dot(10+i*4,-5+sin(t*12+i)*6,2.8,Y)}),
 (z,f,t)=>{if(z.carga>0)wheel(z.carga,t*4,()=>donut(71*(1-f),0,9,t));wheel(6,0,()=>line(W,1,13,0,87*f,0))});
 cine('shrek',[lima,lima,acero,lima],[.25,.55,.49,1.23],
 (z,f)=>{fist(31+41*f,z.lado*9,19,lima);for(let j of [-1,1])dot(42+31*f,18*j,4,tierra)},
 (z,f)=>target(z,()=>{for(let j of [-1,1])fist(39,j*29*(1-f),17,lima);ring(120*f,lima)}),
 (z,f,t)=>{for(let j of [-1,1])arc(29+32*f,-.21+j*.53,.21+j*.53,plata,.93,3)},
 (z,f,t)=>{if(t<.8)for(let i=0;i<4;i++)arc(300*((t*1.25+i*.25)%1),-1.6,1.6,lima,.78,3);else alasBat(57,t)});
 cine('po',[W,W,Y,Y],[.2,.46,.81,1.1],
 (z,f)=>{fist(28+43*f,9*z.lado,16,K);for(let j=-1;j<2;j++)dot(43+38*f,j*7,3,W)},
 (z,f)=>{oval(14,0,26+13*sin(PI*f),34,W,.86,6);ring(140*f,Y,3)},
 (z,f,t)=>{wheel(3,t*2,()=>at(50-19*f,0,0,()=>{oval(0,0,13,11,W);wheel(5,0,()=>line(cobre,1,0,0,8,0));curva(plata,1.4,.74,0,0,8,-11,-6,-22,4,-29)}));ring(220*f,G,1.6)},
 (z,f,t)=>target(z,()=>{if(t<.8){tao(31,6*t);for(let j of [-1,1])line(Y,4,36,13*j,44,7*j,44,0)}else linterna(240*(t-.8)/.3,t)}));
 cine('stitch',[I,I,azul,H],[.14,3,.43,1.1],
 (z,f)=>{spark(28,z.lado*14,13,I,1-f);shard(33,z.lado*12,8,2,azul)},
 (z,f,t)=>{for(let j of [-1,1])for(let i=0;i<2;i++)spark(29-i*7,j*(14+9*i),12*(1-(4*t+i*.5)%1),I,.96)},
 (z,f,t)=>target(z,()=>{orbit(3,29,t*16,azul);for(let j of [-1,1])shard(0,26*j,13,4,rosa)}),
 (z,f,t)=>{flower(42,H,t,5);wheel(5,t,()=>dot(41,0,3,Y));ring(47*f,I)});
 cine('buzz',[R,G,W,G],[.16,.39,.26,1.94],
 (z,f)=>{spark(26,-15,11,R,1-f);line(R,2,25,-15,45,0)},
 (z,f)=>target(z,()=>aletasBuzz(sat(f*4))),
 (z,f)=>{at(0,0,f-.52,()=>{line(W,11,15,0,70,0);line(G,5,53,-7,53,7);shard(83,0,15,4,W)})},
 (z,f,t)=>{aletasBuzz(sat(4*f));for(let j of [-1,1])flame(-28,12*j,12+5*sin(25*t),I);if(t>1.6)ring(200*sat((t-1.6)/.3),G)});
 cine('zuko',[F,F,I,F],[.21,.38,1.47,.85],
 (z,f)=>{for(let j of [-1,1])at(0,0,j*(1.45*f-.72),()=>{cut(51,0,0,33,W,2);flame(74,0,z.carga>=100?14:7,F)})},
 (z,f)=>{boot(105,2*f-1,negro);ribbon(172,-1,2*f,25,F,.86)},
 (z,f,t)=>{if(t<1.2)for(let j of [-1,1])at(13,16*j,0,()=>{ball(0,0,5,I);lightning(22,5,t*j,I)});else spark(24,0,29,W,1-f)},
 (z,f,t)=>{for(let j of [-1,1])at(0,0,j*f*2,()=>flame(41,0,19,F));orbit(2,38,t*6,Y)});
 cine('toph',[tierra,cobre,tierra,acero],[.24,.51,.73,1.42],
 (z,f,t)=>{for(let i=0;i<3;i++)fragmento(15+15*f,i*10-10,6-i,t*8,cobre)},
 (z,f,t)=>{for(let j=1;j<=5;j++)if(t<.06*j+.14&&t>.06*j)at(j*65,0,0,()=>poligono(5,55*(t-j*.06)/.14,0,cobre,3))},
 (z,f,t)=>wheel(7,0,()=>fragmento(87-61*f,0,9,t*8,cobre)),
 (z,f,t)=>wheel(8,t*2,()=>{const r=54+195*((t*2)%1);at(r,0,0,()=>{line(acero,7,-11,-12,11,12);line(W,2,-11,-12,11,12)})}));
 cine('korra',[I,I,acero,plata],[.23,.54,.42,1.31],
 (z,f,t)=>{fist(32+37*f,0,12,elementos[z.v]);elemento(z.v,50+33*f,0,12,t)},
 (z,f,t)=>{elemento(z.v,31,0,16,t);for(let j of [-1,1])curva(elementos[z.v],3,.86,12,15*j,34,41*j,48,0,77*f,0)},
 (z,f)=>{for(let j of [-1,1])curva(j<0?acero:vino,3,.9,12,j*14,76,j*64,137,-42*j,250*f,0)},
 (z,f,t)=>{wheel(4,4*t,i=>elemento(i,52+22*sin(f*PI),0,14,t));ring(62*f,plata)});
 cine('jack',[W,W,plata,K],[.2,.48,.41,3.2],
 (z,f)=>{tajoMando(z,f,W,2+z.carga*.048);if(z.carga>60)cut(47,0,1.1,37,K,2)},
 (z,f,t)=>{if(t<.35)path(W,.58,1,0,-40,300,-40,300,40,0,40);else spark(300,0,34,W,.95)},
 (z,f)=>{vueloObjeto(z,sat(f*2),()=>{for(let j of [-1,1])path(W,.79,2,-69,j*12,0,0)});target(z,()=>ring(120*f,W,2))},
 ()=>{});
 cine('bill',[Y,I,Y,H],[.2,.67,.48,1.23],
 (z,f,t)=>{poligono(3,29+13*f,0,Y,2);spark(24,0,15,Y,1-f)},
 (z,f,t)=>{for(let j of [-1,1]){flame(8,j*25,11+3*sin(16*t),I);line(I,2,7,j*24,23,j*6)}poligono(3,43,t*3,I,2)},
 (z,f,t)=>{for(let j of [-1,1])at(29,18*j,-z.a,()=>iris(10,t,Y))},
 (z,f,t)=>{wheel(5,t,i=>at(63+97*f,0,t,()=>imposible(i,t)));poligono(3,310*f,-t,Y,2)});
 cine('perry',[jade,cobre,F,V],[.19,.33,.41,.69],
 (z,f)=>{boot(79,1.2*f-.6,jade);if(z.v)ribbon(87,-.6,1.2,17,oro,.8)},
 (z,f)=>{arc(31,-1.52,1.52,cobre,.92,3);for(let i=-1;i<=1;i++)path(W,.6,1,10,i*9,38+25*f,i*6)},
 (z,f)=>{for(let j of [-1,1]){flame(-22,10*j,16,F);vueloObjeto(z,f,()=>path(oro,.81,2,-42,10*j,0,6*j))}},
 (z,f,t)=>at(32,-12,0,()=>{poligono(6,14,t*4,V,3);line(acero,5,0,0,16,0);spark(17,0,15,G,1-f)}));
 cine('gumball',[I,H,F,azul],[.2,.41,.62,.75],
 (z,f)=>{for(let i=0;i<3;i++)at(19,0,i*.34-.34,()=>shard(20*f,0,6,2,I))},
 (z,f,t)=>{if(!z.v){oval(39,0,11,20,W);line(H,5,35,-18,35,18);dot(49,0,4,R)}else if(z.v===1)wheel(3,t,()=>oval(33,0,7,9,H));else spark(25,0,21,F,.91)},
 (z,f,t)=>{for(let i=0;i<5;i++)at(0,0,i*1.24+t,()=>oval(48*f,0,i+3,i+3,I,.92,1.5))},
 (z,f,t)=>{for(let j of [-1,1]){line(azul,5,18,4*j,34,16*j);dot(26,9*j,3,W)}if(t<.5)orbit(3,72*(1-f),t*11,I)});

 function gofre(r){
   dot(0,0,r,cobre);ring(r,Y,2);for(let i=-2;i<=2;i++){const x=i*r*.32,y=Math.sqrt(r*r-x*x);line(oro,2,x,-y,x,y);line(oro,2,-y,x,y,x)}pixel(-4,-6,9,8,'#ffe992')
 }
 function mascara(r){
   ctx.save();ctx.scale(r/20,r/20);fill(W,-16,-7,-13,-16,0,-20,13,-16,16,-7,7,17,0,23,-7,17);oval(0,9,4,10,K);
   for(let j of [-1,1])oval(j*7,-7,4,7,K,1,0,.48*j);ctx.restore()
 }
 cine('yoda',[G,G,G,plata],[.23,.43,.52,1.43],
 (z,f)=>{tajoMando(z,f,G,6);ribbon(z.alcance||90,-1,2*f,9,G,.93)},
 (z,f)=>{for(let j of [-1,1])arc(28+36*f,-.64,.64,j===1?G:W,.83,2);spark(24,12,17,W,1-f)},
 (z,f,t)=>{for(let j of [-1,1])at(18,j*17,0,()=>spiral(2,17,-t*9,G))},
 (z,f,t)=>{ring(500*sat(f*3),G,2,1-f);wheel(6,t*3,()=>fragmento(60-27*f,0,6,t*5,acero))});
 cine('mando',[R,F,G,oro],[.17,.54,.67,.73],
 (z,f)=>{line(R,2,29,-12,56,0);spark(28,-12,12,W,1-f)},
 (z,f)=>{for(let j of [-1,1])flame(28,9*j,12,F)},
 (z,f,t)=>at(0,25,0,()=>{for(let i=0;i<3;i++){const u=(f+i/3)%1;arc(35+82*u,-.67,.67,G,1-u*.68,2.4)}motes(6,33,t,G)}),
 (z,f,t)=>{for(let i=0;i<7;i++)at(12,13,1.9*i/6-.9,()=>{line(acero,2,8,0,24,0);spark(24,0,8,Y,1-(t*12+i*.13)%1)})});
 cine('harry',[R,R,oro,plata],[.21,.39,.61,.8],
 (z,f,t)=>{curva(R,2,.97,19,-13,28,-27,34,13,57,0);spark(33,-9,12,W,1-f,t*7)},
 (z,f,t)=>at(33,-8,0,()=>{orbit(3,14+9*f,t*12,R);spark(0,0,24,W,1-f)}),
 (z,f,t)=>{curva(Y,2,.86,13,-13,42,-19,71,29,53,0);at(50,0,0,()=>orbit(2,27-17*f,-9*t,Y))},
 (z,f,t)=>{at(32,-8,0,()=>{linterna(40,t);halo(0,0,53,I,.8)});for(let j of [-1,1])curva(plata,2,.92,32,-8,54,46*j,96,-46*j,147*f,0)});
 cine('gandalf',[plata,W,I,plata],[.23,.59,.39,.98],
 (z,f,t)=>at(31,-13,0,()=>linterna(19,t*3)),
 (z,f,t)=>{ring(230*f,plata,3);linterna(196*f,t*.21);spark(25,-12,47,W,1-f)},
 (z,f)=>{cut(72,0,1.4*f-.7,56,plata,5);arc(118,-.7,.7,I,.93,2)},
 (z,f,t)=>{line(cobre,5,0,-16,31,0);spark(31,0,36,W,1-f);for(let j of [-1,1])path(plata,.9,3,31,0,63,14*j,90,177*j*sat(t*4))});
 cine('wick',[Y,oro,Y,W],[.13,.37,.45,2.64],
 (z,f)=>{spark(28,-12,14,Y,1-f);shard(6,14+9*f,4,2,oro)},
 (z,f,t)=>{ribbon(46,8*t,2.4,8,acero,.84);if(t>.15)spark(36,0,18,Y,1-f)},
 (z,f)=>{for(let j=-1;j<2;j++)at(0,0,j*.57,()=>{line(oro,3,21,0,38,0);shard(40,0,4,2,W)})},
 (z,f,t)=>{const u=t%.22;for(let i of [0,1])if(u>=i*.08&&u<i*.08+.07)spark(28,-9,16,Y,.94);arc(34,0,T*(1-f),oro,.85,1.5)});
 cine('terminator',[oro,I,Y,R],[.13,.66,.28,1.02],
 (z,f,t)=>{spark(39,-11,11+11*z.v,z.v>.72?R:Y,1-f);at(27,-11,0,()=>poligono(5,9,33*t,acero,2))},
 (z,f,t)=>{if(t<.5)for(let i=-3;i<=3;i++)at(0,0,i*.115,()=>elemento(0,130*f,0,11,t));else spark(43,0,22,W,1-f)},
 (z,f)=>{spark(31,-11,26,F,1-f);arc(68*f,-.25,.25,Y,.82,4)},
 (z,f,t)=>{wheel(8,t*2,()=>fragmento(26+59*f,0,8,4*t,acero));line(R,2,26,-32,26,32);ring(45,R,2)});
 cine('neo',[G,G,G,G],[.19,.67,.41,.83],
 (z,f,t)=>{fist(31+42*f,10*z.lado,12,negro);for(let j=0;j<4;j++)pixel(22+7*j,(j%2?7:-7)*z.lado,2,6,G);if((z.v+1)%10===0)ring(87*f,G)},
 (z,f,t)=>{ring(400*f,G,1.5);wheel(7,t*.6,()=>shard(125-65*f,0,9,3,oro))},
 (z,f,t)=>target(z,()=>{for(let j=0;j<3;j++)oval(0,0,13+7*j,52*f,G,.92,2)}),
 (z,f,t)=>{codigo(116,t,z.seed,16);ring(700*f,G,1.5,.69)});
 cine('eleven',[R,R,Y,vino],[.23,.47,.68,.86],
 (z,f)=>{for(let j=0;j<3;j++)arc(21+10*j*f,-.62,.62,R,.91,2)},
 (z,f,t)=>{for(let j of [-1,1])curva(z.carga>=25?R:acero,2,.86,13,j*12,43,j*48,62,j*9,85*f,0);if(z.carga<25)dot(23,0,4,R)},
 (z,f,t)=>{at(48-22*f,0,t*3,()=>gofre(17));wheel(6,t,()=>spark(45*f,0,7,Y,1-f))},
 (z,f,t)=>{for(let j of [-1,1])at(14,17*j,0,()=>lightning(41,6,t,R));barraRoja(f)});
 cine('ghostface',[W,W,R,W],[.19,.62,.62,1.44],
 (z,f)=>{cut(50,0,.65-f,36,plata,3);ribbon(80,-.5,f,8,K,.91)},
 (z,f,t)=>at(29,12,1.6-z.a,()=>{telefono(13);arc(20+8*f,3.8,5.6,W,.9,2)}),
 (z,f,t)=>{if(t<.4)wheel(3,.51,()=>shard(50-29*f,0,14,4,K));else ribbon(56,t*7,2.6,13,R,.86)},
 (z,f,t)=>{if(t<.46)ring(400*t/.46,plata,1.6,.64);at(-38,0,-z.a,()=>mascara(18+3*sin(24*t)))});
 cine('kong',[tierra,cobre,I,tierra],[.24,.62,.48,.96],
 (z,f)=>{fist(37+36*f,11*z.lado,20,negro);if(z.carga>=100)arc(91,-.76,.76,I,.96,4);for(let i=0;i<4;i++)line(cobre,2,32+i*4,-12,40+i*4,11)},
 (z,f,t)=>{for(let j of [-1,1]){fist(10,j*(16+14*sin(t*21+j)**2),14,tierra)}},
 (z,f,t)=>{const a=-1+2*sat(f*1.7),c=z.carga>=100?I:cobre;arc(104,-1,a,c,.75*(1-f),22);arc(112,-1,a,W,.9*(1-f),4);if(z.carga>=100)at(0,0,a,()=>lightning(118,8,t,I))},
 (z,f,t)=>{vueloObjeto(z,sat(t/.6),()=>oval(0,0,38,29,K,.5));if(t<.6)target(z,()=>{ring(240,cobre,2);ring(240*(1-t/.6),Y,2)})});
 cine('ghidorah',[Y,Y,oro,Y],[.19,.43,.89,1.13],
 (z,f,t)=>{for(let i=-1;i<=1;i++)at(14,18*i,i*.2,()=>lightning(22,4,t+i,Y))},
 (z,f,t)=>{for(let j of [-1,0,1])at(18,18*j,.3*j,()=>{ball(4,0,8,Y);lightning(48,6,t+j,Y)})},
 (z,f,t)=>{for(let j of [-1,1])at(0,0,1.5*j,()=>{ribbon(172*f,-.85,1.7,44,oro,.89);lightning(95,21,t,Y)})},
 (z,f,t)=>{wheel(3,t,()=>{ribbon(134,-.46,1.57,24,Y,.76);shard(97,0,39,4,oro)});ring(400*f,Y,2)});
 cine('mothra',[Y,Y,I,plata],[.2,.62,.84,.83],
 (z,f,t)=>{for(let j of [-1,1])curva(Y,2,.9,2,17*j,22,22*j,37,-9*j,48,0);spark(28,0,12,W,1-f)},
 (z,f,t)=>{alasMothra(53,t);motes(12,85,t,Y)},
 (z,f,t)=>{alasMothra(37+65*f,t);ring(300*f,I,2);wheel(8,t,()=>spark(274*f,0,11,W,.84))},
 (z,f,t)=>{alasMothra(72,t);linterna(163*f,t);ring(400*f,Y,2)});
 cine('skibidi',[W,I,plata,I],[.19,.38,.54,.82],
 (z,f)=>{nota(28,9,9,I);arc(40*f,-.7,.7,W,.84,2)},
 (z,f,t)=>{chain(61*f,t,acero);at(61*f,0,0,()=>ring(8,I,3))},
 (z,f,t)=>{for(let i=0;i<3;i++)ring(220*((i+f)/3),plata,2);wheel(6,t,()=>nota(114*f,0,11,I))},
 (z,f,t)=>wheel(5,t,()=>{arc(60*f,0,.76,plata,.92,4);nota(72*f,0,9,W)}));
 cine('nyan',[H,H,rosa,Y],[.21,.45,.48,.78],
 (z,f)=>{for(let i=-1;i<=1;i++)at(24+f*10,i*12,0,()=>estrellaPixel(6,i?H:W))},
 (z,f)=>{for(let i=0;i<6;i++)pixel(20+f*23,(i-3)*6,11,5,espectro[i])},
 (z,f)=>target(z,()=>wheel(8,0,i=>pixel(46*f,0,6,6,i%2?H:Y))),
 (z,f,t)=>{wheel(6,t*4,i=>at(126*f,0,0,()=>estrellaPixel(12,espectro[i])));ring(220*f,W,2)});

 // Extensión de dibujo y de envío al invitado. El radio de colisión permanece intacto.
 function margen(z){
   if(z.dragonSpeed)return z.r+350;
   if(z.fx!=='nv')return z.r;
   const tramo=z.k==='wall'?(z.len||120)/2:Math.abs(z.len||0);
   const salto=z.dx||z.dy?Math.hypot(z.dx||0,z.dy||0):0;
   const inicio=z.art==='kvInicio'?(z.kv==='tails3'?500:Math.max(z.alcance||0,145)):0;
   return Math.max(z.r,z.boomR||0,inicio)+Math.max(tramo,salto)
 }
 // El laboratorio reproduce el inicio con el mismo dibujo de partida, sin disparar
 // técnicas ni leer o alterar al jugador, sus tiempos de recarga o sus mejoras.
 function muestra(c,i,f){
   const id=c.skin==='nvlokit'?c.skin:c.id,life=dur[id][i],a=Math.PI/2;
   const z={art:'kvInicio',k:'visual',nvId:c.id,kv:id+i,r:64,x:0,y:0,a,seed:27,
     col:colors[id][i],life,t:f*life,v:id==="zuko"&&i===2?1:0,carga:75,lado:1,combo:1,dx:0,dy:54};
   const pl={c,x:0,y:0,angle:a,kvGesto:i,kvDur:life,kvHasta:reloj()+(1-f)*life};
   const escala=z.kv==='tails3'?1.09:[6.5,4.7,4.2,3.8][i];
   ctx.save();
   try{
     ctx.translate(460,408);ctx.scale(escala,escala);
     drawAvatar(c,0,0,a,{t:z.t,pl,noShadow:true});
     SKZ.nv(z,0,0,1)
   }finally{ctx.restore()}
 }
 return {margen,muestra,zonaCine,avisoCine,lineaCine,indicador,contexto:run,quemar,estallido,clave,diferir,vuelo,objeto,manos,pose,marca,cono,impacto,bala}
})();

