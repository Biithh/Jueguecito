'use strict';
// ASEDIO · Fulgor. Sólo lectura sobre la simulación. Todo el estado vive aquí.
// Impactos, tajos, balas, rayos y zonas. El lanzamiento solo deja un brillo breve.
const Fulgor=(()=>{
 const {sin,cos,PI,abs,sqrt,min,max,hypot}=Math,T=2*PI,white='#fffceb',ink='#08071b';
 const hue={
   kaiju:'38a5ff 94ffff',guerrero:'138aff 73ffff',reyhielo:'438cff 93ffff',mechakaiju:'ff183b ffab79',
   sombra:'5466ca fdc94a',caballerito:'8779fd c8fbff',espina:'fd234c fffbdb',infinito:'4c48ff 5bfbff',tronador:'288afa a6faff',
   prodigio:'00e993 65fcf9',armadura:'ff5d13 ffe879',piccolo:'ffc021 ab86ff',vegeta:'9251ff 82cdff',broly:'42ef16 dcff51',
   aang:'5eedff ffe499',frieren:'5ddfb4 fff4ad',gambito:'fa178d ff9ffa',chatgpt:'01c991 8effd7',miku:'09dbce fe7fea',
   dio:'ffb300 c8ff28',zenitsu:'ffa000 fff255',todoroki:'4999ff 9affff',gohan:'b02fff ffe994',zoro:'15de83 b9ff48',
   itachi:'e90032 ff6417',sasuke:'2b74fc 5dfdff',ichigo:'cc002e ff3835',nyan:'ed47fa 7cffff',rengoku:'ff3510 ffce23',
   flash:'ff4f0e fff02a',pikachu:'ffac04 fff75c',ghidorah:'ff9a08 ffe449',gandalf:'ffbf61 fffbcc',harry:'48bafa d3ffff',
   killua:'7270ff 61efff',shangchi:'ff920c 60d6ff',genji:'83f730 ceff66',mothra:'25cffa ffd785',
   cloud:'298bff 81fff6',sefirot:'8551ff a8ecff',bill:'ffac18 ff5262',tusk:'ff78bd ffe779',neo:'19d56a cbffcf',
   power:'d3082b ff713d',jinwoo:'541eea 74abff',rockera:'f339af 75ffff',lich:'55d313 e2fe78',espartano:'259dfa 8dffff'
 };
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),sat=x=>min(1,max(0,x)),frac=x=>x-Math.floor(x);
 const seed=n=>frac(sin(n*51.235+12.743)*43568.75);
 const valid=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s);
 const base=new WeakMap(),cache=new Map();
 function palette(q,s){
   const c=q.c,id=c.id;
   if(id==='ichigo'&&!(q.nvHollow>0)&&s!==2)return ['#226eff','#9ce9ff'];
   if(id==='kaiju'){
     if(q.gz==='shin')return ['#9535ff','#ff85f6'];
     if(q.redMode>0||s===2&&(!q.gz||q.gz==='mv'))return ['#ff370d','#ffba24'];
     if(q.pinkMode)return ['#ff288d','#ffbaff']
   }
   if(id==='infinito'&&s>0)return s===1?['#ff183d','#ff8d8a']:['#7936fd','#54bfff'];
   if(id==='vegeta'&&s===2||id==='gohan'&&s===0)return ['#ffa408','#fffc7e'];
   if(id==='todoroki'&&s===1||id==='espartano'&&s>0)return ['#ff4a17','#ffd344'];
   if(id==='sasuke'&&s>0)return ['#691bea','#f279fa'];
   if(id==='harry'&&s===0)return ['#ff3018','#ffb54d'];
   if(base.has(c))return base.get(c);
   const p=hue[id]?hue[id].split(' ').map(h=>'#'+h):[valid(c.color)?c.color:'#4cacff',valid(c.bullet)&&c.bullet!==c.color?c.bullet:'#ffefbc'];
   base.set(c,p);return p
 }
 // No se consume el generador aleatorio de la partida. Caché acotada de halos suaves.
 function glow(x,y,r,c,a,ry=r){
   if(r<=0||ry<=0||a<.005)return;
   let b=cache.get(c);
   if(!b){
     b=document.createElement('canvas');b.width=b.height=96;
     const h=b.getContext('2d'),g=h.createRadialGradient(48,48,0,48,48,48);
     g.addColorStop(0,c);g.addColorStop(.19,c+'ac');g.addColorStop(.54,c+'39');g.addColorStop(1,c+'00');
     h.fillStyle=g;h.fillRect(0,0,96,96);
     if(cache.size>=80)cache.delete(cache.keys().next().value);cache.set(c,b)
   }
   ctx.globalAlpha=sat(a);ctx.drawImage(b,x-r,y-ry,r*2,ry*2)
 }
 function at(x,y,a){ctx.save();ctx.translate(x,y);ctx.rotate(a)}
 function fill(c,a){ctx.fillStyle=c;ctx.globalAlpha=sat(a);ctx.fill()}
 function pen(c,w,a){ctx.lineWidth=max(.2,w);ctx.strokeStyle=c;ctx.globalAlpha=sat(a);ctx.stroke()}
 function path(p){ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])}
 function ray(x,y,a,r,w,c,o){
   const dx=cos(a),dy=sin(a);
   path([x-dy*w,y+dx*w,x+r*dx,y+r*dy,x+dy*w,y-dx*w,x-dx*r*.12,y-dy*r*.12]);fill(c,o)
 }
 function star(x,y,r,c,o,a=0){
   glow(x,y,r*1.6,c,o*.65);
   for(let i=0;i<4;i++)ray(x,y,a+i*PI/2,r*(i%2?.65:1),r*.105,white,o)
 }
 function oval(x,y,r,h,rot,c,w,o,start=0,end=T){
   ctx.beginPath();ctx.ellipse(x,y,abs(r),abs(h),rot,start,end);pen(c,w,o)
 }
 function bolt(x,y,u,v,k,c,o,m=10,b=0){
   const dx=u-x,dy=v-y,L=hypot(dx,dy)||1;
   ctx.beginPath();ctx.moveTo(x,y);
   for(let i=1;i<=m;i++){
     const f=i/m,j=i===m?0:(seed(i+k)-.5)*b;
     ctx.lineTo(x+dx*f-dy*j/L,y+dy*f+dx*j/L)
   }
   pen(c,7,o*.18);pen(c,3,o*.7);pen(white,1.05,o)
 }
 // Trazos de grosor variable, con filo de luz retirándose por la cola.
 function ribbon(a,r,span,w,c,o,spin=0){
   ctx.beginPath();
   for(let i=0;i<=24;i++){
     const f=i/24,h=a+span*f,l=r+f*spin;
     if(!i)ctx.moveTo(l*cos(h),l*sin(h));else ctx.lineTo(l*cos(h),l*sin(h))
   }
   pen(c,w*.65,o*.19);pen(white,1.25,o*.9);
   for(let i=24;i>=0;i--){
     const f=i/24,h=a+span*f,l=r+f*spin-sin(f*PI)*w;
     ctx.lineTo(l*cos(h),l*sin(h))
   }
   fill(c,.73*o)
 }
 let round=null,events=[],impacts=[],last=new WeakMap(),tracks=new WeakMap(),remotes=new WeakMap(),few=false,quota=0,light=0;
 function enabled(){return OPT.fx!=='bajo'&&!reduce.matches&&!!game&&!(typeof Taller!=='undefined'&&Taller.original)}
 function sync(){
   if(game!==round){
     round=game;events=[];impacts=[];last=new WeakMap();tracks=new WeakMap();remotes=new WeakMap()
   }
 }
 // Al lanzar solo queda un brillo breve con chispas: las siluetas, cintas y garabatos que salían
 // del personaje se quitaron a petición del usuario. Cada técnica se dibuja con sus propios efectos.
 function cast(q,s){
   if(s===3||!q?.c||!enabled()||q.dead)return;
   const id=q.c.id;
   if(id==='infinito'||(id==='kaiju'&&s===0)||(id==='sasuke'&&s===2))return;
   sync();
   if(Escena.quiet(id,s))return;
   const salt=(id.charCodeAt(0)*13+id.length*7+id.charCodeAt(id.length-1)+s*8)%113;
   if(events.length>=36)events.shift();
   events.push({q,x:q.x,y:q.y,t:game.t,s,id,p:palette(q,s),salt,life:id==='zoro'&&s===2?2.16:s===2?1.43:.5,r:[70,64,110][s]})
 }
 function hit(q,e,d,crit){
   if(!enabled()||!q?.c||!(d>0)||abs(e.x-cam.x-VW/2)>VW/2+60||abs(e.y-cam.y-VH/2)>VH/2+60)return;
   sync();
   if(last.get(e)>game.t)return;
   last.set(e,game.t+(few?.16:.085));
   if(impacts.length>=(few?18:48))impacts.shift();
   const A=Math.atan2(e.y-q.y,e.x-q.x);
   impacts.push({t:game.t,x:e.x-cos(A)*e.r*.62,y:e.y-sin(A)*e.r*.62,a:A,R:e.r,r:min(56,15+sqrt(d)*1.8)*(crit?1.32:1),p:palette(q),crit,life:crit?.43:.31})
 }
 const floorSeed=x=>Math.floor(x)%97;
 function begin(){
   quota=0;light=0;sync();
   few=!!autoFew||OPT.fx!=='alto'||MOBILE;
   if(!enabled()){events.length=impacts.length=0;return}
   // Los invitados leen los cambios que ya viajan en la instantánea del anfitrión.
   if(state==='netguest')for(const q of players){
     const old=remotes.get(q);
     if(old&&old.id===q.c.id){
       if(q.abCd>old.d+.18)cast(q,0);
       if(q.secCd>old.c+.18)cast(q,1);
       if(q.ults>old.u||old.v>=1&&q.ult<.1)cast(q,2);
       if(q.fireCd>old.b+.03)cast(q,3)
     }
     remotes.set(q,{id:q.c.id,d:q.abCd||0,c:q.secCd||0,u:q.ults,v:q.ult,b:q.fireCd||0})
   }
 }
 function sparks(r,f,c,h,o,n,k,spread=T){
   const v=1-(1-f)**2;
   for(let i=0;i<n;i++){
     const a=(seed(k+i)-.5)*spread,l=r*(.26+seed(k+i+70)*.98),d=l*v;
     const x=cos(a)*d,y=sin(a)*d+f*f*r*.12;
     ray(x,y,a+PI,l*(.035+.31*(1-f)),(.6+seed(i+4)*1.6)*(1-f*.65),i%3?c:h,o);
     if(!few&&!(i%4))glow(x,y,r*.084,h,o*.72)
   }
 }

 // Frente termal de la explosión. Al pulsar Q otra vez la onda recorre R en 0,9 s.
 function corona(x,y,R,t,opacity,blue){
   if(!enabled()||R<=1||opacity<=0)return;
   at(x,y,0);
   const c=blue?'#257bff':'#ff4506',h=blue?'#8cffff':'#ffd051',o=sat(opacity);
   for(let j=0;j<3;j++){
     ctx.beginPath();
     const steps=few?80:150;
     for(let i=0;i<=steps;i++){
       const b=i*T/steps,d=R*(1+.039*sin(b*9+t*6)+.026*sin(23*b-t*9)+.016*sin(b*37+j+t*8))-j*6;
       ctx.lineTo(d*cos(b),d*sin(b))
     }
     ctx.globalCompositeOperation='source-over';pen(c,16-j*4,o*(j?.24:.56));
     ctx.globalCompositeOperation='lighter';pen(h,3-j*.7,o*.9);pen(white,1,o)
   }
   for(let i=0;i<(few?24:60);i++){
     const a=i*2.4+t*.16,l=R*(.96+.06*sin(i+t*6)),f=frac(t*1.7+seed(i));
     at(l*cos(a),l*sin(a),a);
     const v=sin(f*PI),w=12+seed(i)*33;
     glow(0,0,w*1.7,c,o*v*.75,w*.81);
     ray(f*w*2,0,PI,f*w*2.04+12,1.1+v*3,h,o*v);
     if(i%4===0)star(w*f*2,0,9,h,o*v,a);
     ctx.restore()
   }
   ctx.restore()
 }

 // Trazo propio de cada acción. Orden: básico, derecho, C y Q.
 // Coordenadas XY de una cuadrícula de 10x10. q = curva cuadrática, c = cúbica,
 // / separa trazos. Los motivos radiales parten de (0,5), los frontales de (5,5).
 // > ataque, = reflejo, @ rotación, * roseta, + ascenso simétrico, ^ frontal,
 // < contracción, % caída, ~ barrido, & hélice, : espejo plano, ! expansión,
 // / corte, $ órbita, # eje de disparo. Los números indican copias o fases.
 const tinta={
   a:'#41cfff',b:'#3765ff',c:'#6dffea',d:'#eece8f',e:'#21e272',f:'#ff4f0e',
   g:'#ffb00a',h:'#ff70c9',i:'#9deeff',j:'#8dff13',k:'#322643',l:'#a79aff',
   m:'#ef1799',n:'#1344ae',o:'#ff822e',p:'#ab41ff',r:'#ff143e',s:'#c4d2ec',
   t:'#38cbcc',u:'#945bff',v:'#6137d6',w:'#fffbea',y:'#ffde36',z:'#080727'
 };
 // Coreografías que continúan después del primer golpe.
 function specialCast(e,f,o){
   const {id,s,a,q}=e,t=f*e.life;
   if(id==='zoro'&&s===2){
     at(q.x-e.x,q.y-e.y,q.angle||0);
     for(let k=0;k<9;k++){
       const u=(t-.18*k)/.49;
       if(u<0||u>=1)continue;
       const spin=k*T/9,side=k%2?-1:1,edge=spin-.6*side,arc=side*1.2*sat(u*3.1),op=(1-u)**.75;
       const radius=164+36*sat(4*u);
       ctx.globalCompositeOperation='source-over';ribbon(edge,radius,arc,27,ink,op);
       ctx.globalCompositeOperation='lighter';
       ribbon(edge,radius,arc,14,tinta.e,op);
       ribbon(edge,radius-17,arc,4,tinta.j,op);
       const h=edge+arc,x=cos(h)*radius,y=sin(h)*radius;
       star(x,y,34,tinta.c,op,h);
       ray(x,y,h+PI,160,6,tinta.e,op);
       for(let j=0;j<7;j++)ray(x,y,h+j*.91,12+seed(k+j)*u*97,2,tinta.j,op)
     }
     if(t>1.47&&t<1.8)for(let k=0;k<9;k++){
       const a=T*k/9,r=(1.8-t)*510;
       ray(cos(a)*r,sin(a)*r,a,r*.61,4,tinta.c,.85)
     }
     ctx.restore()
   }else if(id==='kaiju'&&s===2){
     if(q.gz==='shin')return;
     const c=q.gz==='m1'?tinta.a:tinta.f;
     for(let j=0;j<(few?14:46);j++){
       const v=sat((f-seed(j)*.19)*1.25),a=j*2.4,r=(1-(1-v)**3)*(120+140*seed(j+45));
       if(v<=0||v===1)continue;
       const x=cos(a)*r,y=sin(a)*r*.71-sin(PI*v)*103*seed(j+4);
       at(x,y,a+t*4);const l=(1-v)*17*(.4+seed(j+2));
       ctx.globalCompositeOperation='source-over';
       path([-l,0,0,-.8*l,.7*l,-.3*l,l,.46*l,-.3*l,.6*l,-l,0]);fill('#1d0d24',o);pen(c,1.8,o);
       ctx.globalCompositeOperation='lighter';glow(0,0,l*2,c,.65*o);ctx.restore()
     }
   }
 }
 function specialShot(q,b,r){
   const t=game.t;
   if(q.c.id==='infinito'){
     const red=b.style==='redorb',c=red?tinta.r:tinta.p,L=r*2.3;
     for(let k=0;k<3;k++){
       const a=t*7+k*T/3;
       ribbon(a,L,1.37,3,c,.88,-r*.54);
       if(r>=10)bolt(L*cos(a),L*sin(a),-L*2,L*sin(a+t*3),k+Math.floor(30*t),red?'#ff3462':tinta.a,.53,10,L*.44)
     }
   }else if(q.c.id==='nyan'){
     const colors=[tinta.m,tinta.o,tinta.y,tinta.e,tinta.a,tinta.p];
     for(let i=0;i<6;i++)ray(0,(i-2.5)*2,PI,29+sin(t*12+i)*6,2.1,colors[i],.8)
   }
 }
 function titanBreath(q,b,t){
   const c=b.shin?tinta.p:tinta.a,h=b.shin?tinta.h:tinta.i;
   at(q.x,q.y,b.ang);ctx.translate(b.eye||14,0);
   if(b.phase==='fire'&&b.len>1){
     const L=b.len,w=b.shin?13:33,o=sat(b.t*4);
     for(let j=0;j<(few?3:6);j++){
       const k=frac(t*1.8+j/6),x=L*k,r=w*(.6+sin(PI*k)*1.25);
       oval(x,0,r*.3,r,0,c,6,o*.72,-2.36,2.36);
       oval(x,0,r*.3,r,0,white,1.6,o*.87,-2.36,2.36);
       if(j<3)bolt(x,r*.94,min(L,x+116),-r,j+Math.floor(t*28),h,.64*o,13,39)
     }
     for(const side of [-1,1]){
       ctx.beginPath();ctx.moveTo(0,0);
       for(let i=0;i<=62;i++){
         const k=i/62;ctx.lineTo(L*k,side*w*(.78+.48*sin(k*27-t*17)+.25*sin(k*62-t*35))*sat(k*17))
       }
       pen(c,9,.32*o);pen(h,2,.81*o)
     }
     for(let j=0;j<(few?10:29);j++){
       const k=frac(j*.38+t*seed(j+1)*2.3),x=k*L;
       ray(x,(j%2?1:-1)*w*(.96+seed(j*2)*1.5),PI,min(x,18+92*seed(j)),1.9,c,o*(1-k))
     }
     star(L,0,88,h,o,t*2);glow(L,0,132,c,o)
   }
   ctx.restore()
 }
 function gravityWell(z,t,o){
   const domain=z.kind==='void',r=z.r;
   if(r<5)return;
   if(domain){
     ctx.beginPath();ctx.arc(0,0,r,0,T);ctx.clip();
     for(let j=0;j<(few?45:145);j++){
       const k=frac(t*.5+seed(j)),a=j*2.4+t*.16,R=r*(.16+.89*k*k);
       ray(cos(a)*R,sin(a)*R,a,r*(.019+k*k*.25),.8+seed(j+1)*1.8,j%3?tinta.i:tinta.p,o*sin(k*PI))
     }
     for(let j=0;j<6;j++){
       const k=frac(j/6+t*.36);
       oval(0,0,r*k,r*k*.55,t*.2+j*.24,tinta.b,1.5,o*sin(k*PI)*.65)
     }
   }else{
     for(let k=0;k<(few?6:14);k++){
       const v=frac(k*.257+t*.92),a=k*2.4+v*2.58,R=r*(2.45-v*2.24);
       at(R*cos(a),R*sin(a),a+v*2);
       ctx.globalCompositeOperation='source-over';path([-5,0,-1,-5,7,-1,3,6,-5,0]);fill(ink,o);pen(tinta.a,1.4,o);
       ctx.restore();ribbon(a,R,-.84,2.4,tinta.b,o*sin(v*PI),r*.57)
     }
   }
   const lens=r*(domain?.18:.44);
   ctx.rotate(-.27+.11*sin(t*2));
   glow(0,0,lens*2.86,tinta.b,o);
   ctx.globalCompositeOperation='source-over';ctx.beginPath();ctx.arc(0,0,lens,0,T);fill('#01011a',.91*o);
   ctx.globalCompositeOperation='lighter';pen(tinta.a,4,o);pen(white,1.7,o);
   for(let j=0;j<4;j++)oval(0,0,lens*(1.9+j*.24),lens*(.26+j*.05),0,j%2?tinta.a:tinta.u,2,o,t*4+j*1.57,t*4+j*1.57+2.6);
   glow(0,0,lens*3.1,tinta.i,.86*o,lens*.18)
 }
 function specials(cx,cy){
   const t=game.t;
   let flames=false;
   for(const q of players) {
     if(q.dead||!q.c)continue;
     if(q.c.id==='kaiju'&&gzOf(q)==='mv'&&q.breath&&!q.breath.blocked&&Number.isFinite(q.breath.ang))titanBreath(q,q.breath,t);
     if(q.c.id==='sasuke'){

       flames=true
     }
   }
   if(flames){
     let n=0;
     for(const e of enemies)if(!e.dead&&e.dot?.color==='#111827'&&++n<15){
       at(e.x,e.y,0);ctx.globalCompositeOperation='source-over';
       for(let j=-2;j<=2;j++){
         const h=e.r+20+sin(11*t+j*4)*10,x=e.r*.58*j;
         ctx.beginPath();ctx.moveTo(x-7,1);ctx.bezierCurveTo(x-22,-21,x+13,-h*.6,x-5,-h);
         ctx.quadraticCurveTo(x+20,-h*.47,x+7,2);fill('#090219',.89);pen(tinta.p,1.4,.74)
       }
       ctx.restore()
     }
   }
   for(const z of zones){
     const isBlue=z.type==='blue'||z.type==='domain'&&z.kind==='void';
     if(!isBlue&&z.nvId!=='sasuke'&&z.nvId!=='zoro')continue;
     if(!(z.t>=0&&z.t<z.life))continue;
     const o=sat((z.life-z.t)*6),f=z.t/z.life;
     at(z.x,z.y,0);
     if(isBlue)gravityWell(z,t,min(o,z.t*5));
     else if(z.k==='vortex'&&z.nvId==='zoro'){
       for(let j=0;j<9;j++){
         const k=frac(t*1.49+j/9),r=z.r*(.28+.72*k),a=t*13+j*1.62;
         const x=sin(k*4)*12,y=27-157*k;
         oval(x,y,r,r*.3,-.17,tinta.e,7,o*(1-k)*.67,a,a+3.9);
         oval(x,y,r,r*.3,-.17,tinta.j,1.9,o*(1-k),a,a+3.9);
         ray(x+r*cos(a),y+r*.3*sin(a),a-1.6,22,3,tinta.c,o)
       }
     }else if(z.k==='trail'&&z.len>5&&Number.isFinite(z.a)){
       ctx.rotate(z.a);
       const L=z.len;
       if(z.nvId==='sasuke'){
         for(let j=0;j<(few?6:14);j++){
           const x=L*seed(j+1),y=(j%2?1:-1)*(29+65*seed(j+3)),k=j*31+Math.floor(25*t);
           bolt(x,0,x+28,y,k,tinta.b,o,8,26);
           bolt(x+19,.64*y,x+61,y*.74,k+21,tinta.i,.69*o,6,13)
         }
         const v=sat(f*4);
         star(L*v,0,64,tinta.a,o,t*7);glow(L*v,0,93,tinta.i,o)
       }else{
         for(let j=0;j<3;j++){
           const k=(j-1)*53,p=sat((f-j*.07)*3.2);
           ctx.beginPath();ctx.moveTo(0,k);
           ctx.quadraticCurveTo(L*.55*p,(j%2?-1:1)*44,L*p,k*(1-2*p));
           ctx.globalCompositeOperation='source-over';pen(ink,10,o*.85);
           ctx.globalCompositeOperation='lighter';pen(tinta.e,6,o);pen(white,1.65,o)
         }
         for(let j=0;j<13;j++){
           const a=j*2.4,x=L*seed(j),y=sin(a)*f*105;
           ray(x,y,a+t*5,16,5,tinta.j,o)
         }
       }
     }
     ctx.restore()
   }
 }


 function stage(cx,cy){
   if(!enabled())return;
   ctx.save();ctx.translate(-cx,-cy);ctx.globalCompositeOperation='lighter';ctx.lineJoin='round';
   for(let i=events.length-1;i>=0;i--){
     const e=events[i],f=(game.t-e.t)/e.life;
     if(f>=1||f<-.03){events.splice(i,1);continue}
     if(f<0||abs(e.x-cx-VW/2)>VW/2+310||abs(e.y-cy-VH/2)>VH/2+420)continue;
     const [c,h]=e.p,u=min(1,(game.t-e.t)/.5);
     at(e.x,e.y,0);
     if(u<1){glow(0,0,e.r*(.7+.5*u),c,(1-u)*.42);sparks(e.r,u,c,h,(1-u)*.8,few?5:e.s===2?16:9,e.salt)}
     specialCast(e,f,sat((1-f)*1.75));
     ctx.restore()
   }
   specials(cx,cy);
   ctx.restore()
 }
 function over(cx,cy){
   if(!enabled())return;
   ctx.save();ctx.globalCompositeOperation='lighter';
   for(let i=impacts.length-1;i>=0;i--){
     const e=impacts[i],f=(game.t-e.t)/e.life;
     if(f>=1||f<0){impacts.splice(i,1);continue}
     const [c,h]=e.p,o=(1-f)**1.35,r=e.r;
     at(e.x-cx,e.y-cy,e.a);
     // chispas que atraviesan al mob en la dirección del golpe y media luna de choque
     sparks(r*2.1,f,c,h,o,few?4:e.crit?16:8,Math.floor(e.x),1.5);
     if(!few||e.crit)oval(r*f*.5,0,r*(.35+f*.7),r*(.5+f),0,h,2.4*(1-f)+.6,o*.7,-1.1,1.1);
     glow(0,0,r*.95,c,o*.42);
     if(f<.5){ctx.globalCompositeOperation='source-over';Pulido.pow(0,0,min(17,r*.5)*(.65+f*1.1),e.t*9,e.crit?'#ffa21a':c,h,1-f*2,floorSeed(e.x));ctx.globalCompositeOperation='lighter'}
     if(e.crit)ray(-r*1.5*o,0,0,r*3.4*o,3,h,o);
     ctx.restore()
   }
   ctx.restore()
 }
 function slash(s,x,y,f){
   if(!enabled()||!P?.c||!(s.range>0&&s.arc>0&&Number.isFinite(s.ang))||f>=1||f<0||++light>32)return;
   const [c,h]=palette(P),r=min(s.range,320),dir=s.flip===-1?-1:1,span=min(T,s.arc)*dir,u=sat(f*2.85),v=sat((f-.25)/.75);
   const a=s.ang-span*.5+span*v,l=span*(u-v),o=sat(1.42-f*1.56);
   at(x,y,0);ctx.globalCompositeOperation='lighter';
   ribbon(a,r*.96,l,min(14,r*.13),c,o);
   if(!few)ribbon(a,r*.84,l,3,h,.61*o);
   star(cos(a+l)*r*.96,sin(a+l)*r*.96,min(22,r*.21),h,o,a+l);
   ctx.restore()
 }
 function shot(b,x,y,a){
   if(['shangchi','madeline','tronador','ghidorah'].includes(b.o?.c?.id||P?.c?.id))return;
   if(!enabled()||!P?.c||!Number.isFinite(a)||quota++>(few?58:145))return;
   const [main,h]=palette(P),c=valid(b.color)&&!/^#f{6}$/i.test(b.color)?b.color:main,r=min(25,max(3,b.r||4)),speed=hypot(b.vx,b.vy);
   if(!(speed>20))return;
   let tr=tracks.get(b);
   if(!tr){tr=[];tracks.set(b,tr)}
   const p=tr[0],time=game.t;
   if(p&&hypot(p.x-b.x,p.y-b.y)>135)tr.length=0;
   if(!tr.length||time-p.t>.012)tr.unshift({x:b.x,y:b.y,t:time});
   if(tr.length>10)tr.pop();
   at(x,y,0);ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
   if(!few&&(b.boomer||b.homing||r>=6)&&tr.length>2){
     for(let i=1;i<tr.length;i++){
       const u=tr[i-1],v=tr[i],k=sat(1-(time-v.t)*6.8);
       path([u.x-b.x,u.y-b.y,v.x-b.x,v.y-b.y]);pen(c,r*1.41*k,k*.45);pen(h,r*.42*k,k*.84)
     }
   }
   ctx.rotate(a);
   const l=min(100,max(18,speed*.053+r*2));
   ray(0,0,PI,l,r*.91,c,.53);ray(0,0,PI,l*.84,r*.34,h,.88);
   glow(0,0,r*3.9,c,.74);
   if(!few&&r>4)for(let j=0;j<4;j++){
     const v=frac(time*4+.26*j);
     ray(-l*v,(j%2?1:-1)*r*(.73+v),PI,9,r*.13,h,.76*(1-v))
   }
   specialShot(P,b,r);
   if(P.c.id==='ichigo'&&r>=12){
     const dark=P.nvHollow>0||b.color==='#111827';
     ctx.globalCompositeOperation='source-over';ribbon(-1.4,r*3.1,2.8,r*1.6,dark?ink:'#1666ff',1);
     ctx.globalCompositeOperation='lighter';ribbon(-1.4,r*3.1,2.8,4,dark?'#ff082f':'#65cfff',1)
   }
   ctx.restore()
 }
 const beams={red:'#ff2432',ink:'#5364ff',purple:'#aa45ff',pink:'#ff359b',gold:'#ffb719',yellow:'#ffce1d',blue:'#237aff',green:'#56f71c'};
 function beam(x,y,a,L,w,o,pal,id){
   if(id==='kaiju'&&gzOf(P)!=='mv')return;
   if(!enabled()||!(L>5&&w>0&&o>0)||!Number.isFinite(a)||++light>(few?12:30))return;
   const c=beams[pal]||(valid(pal)?pal:'#339bff'),t=game.t,r=min(62,w)*.65+3,m=few?1:2;
   at(x,y,a);ctx.globalCompositeOperation='lighter';
   glow(L*.5,0,L*.72,c,.41*o,r*3.4);
   if(id==='nyan'){
     ctx.globalCompositeOperation='source-over';
     ['#ff4366','#ff822d','#ffee42','#2dfe8f','#2bceff','#a125ff'].forEach((col,i)=>{
       ctx.beginPath();
       for(let j=0;j<=42;j++)ctx.lineTo(j*L/42,(i-2.5)*6+sin(j*.45-t*10)*6);
       pen(col,6.4,o*.88)
     });
     ctx.globalCompositeOperation='lighter'
   }else if(['ghidorah','killua','pikachu','tronador','jay','sasuke','kakashi','raiden'].includes(id)){
     for(let i=0;i<3;i++)bolt(0,0,L,0,Math.floor(t*22)+31*i,c,o,24,3.8*r)
   }else{
     for(let i=0;i<=m;i++){
       ctx.beginPath();
       for(let j=0;j<=36;j++){
         const f=j/36,z=sin(f*16-t*15+i*T/(m+1))*r*(.4+.87*sin(PI*f));
         ctx.lineTo(f*L,z)
       }
       pen(c,5,o*.48);pen(i?c:white,1.38,o*.95)
     }
   }
   for(let j=0;j<(few?3:6);j++){
     const f=frac(t*1.63+j/6),z=r*(1+sin(f*PI)*.91);
     oval(f*L,0,z*.31,z,0,c,4,o*.5,-1.96,1.96);
     oval(f*L,0,z*.31,z,0,white,1.4,o*.77,-1.96,1.96)
   }
   if(!few)for(let i=0;i<13;i++){
     const f=frac(i*.279+t*(1.5+seed(i)));
     ray(f*L,(i%2?1:-1)*r*(1.03+seed(i)),PI,min(L*f,17+seed(i+8)*48),1.3,c,o)
   }
   star(0,0,r*1.82,c,o,t);star(L,0,r*2.22,c,o,-t);
   if(!few)for(let i=0;i<12;i++){
     const f=frac(seed(i)+t*3),b=i*2.4,d=r*(.33+f*2.1);
     ray(L+cos(b)*d,sin(b)*d,b+PI,r*.9,1.8,c,(1-f)*o)
   }
   ctx.restore()
 }
 function zone(z,x,y,f){
   if(['ghidorah','buzz'].includes(z.nvId)||z.art==='dragons')return;
   if(!enabled()||z.fx!=='nv'||!Number.isFinite(f)||f>=1)return;
   const pad=(z.r||0)+abs(z.len||0)+180;
   if(x < -pad||y < -pad||x>VW+pad||y>VH+pad)return;
   const id=z.nvId,t=z.t,r=z.r,o=sat((1-f)*3.2),c=valid(z.col)?z.col:'#82baff';
   if(z.k==='beam'){if(!Rayos.has(z))beam(x,y,z.a,z.len,r,o,c,id);return}
   if(z.k==='trail'&&z.len>8&&Number.isFinite(z.a)){
     const L=z.len;
     at(x,y,z.a);ctx.globalCompositeOperation='lighter';
     if(['sasuke','kakashi','zenitsu','flash','killua','raiden'].includes(id)){
       for(let i=0;i<3;i++)bolt(0,0,L,0,Math.floor(f*10)+71*i,c,o,17,r*1.44);
       star(L,0,44,c,o,t*4)
     }else if(id==='zoro'||id==='levi'||id==='cloud'||id==='genji'){
       for(let i=-1;i<=1;i++){
         const v=sat((f-.08*(i+1))*3.8),w=i*r*1.41;
         path([0,-w,L*v,w*(2*v-1)]);pen('#0cf88d',11,o*.42);pen(c,4,o);pen(white,1.6,o);star(L*v,w*(2*v-1),22,c,o)
       }
     }else if(z.art!=='rainbow')for(let i=-1;i<=1;i++)ray(L,i*r*.31,PI,L,r*.2,c,o*.62);
     ctx.restore();return
   }
   if(z.art==='stag'){
     at(x,y,z.a||0);ctx.globalCompositeOperation='lighter';
     glow(0,0,84,'#69caff',o*.94);
     for(let i=0;i<5;i++){
       ctx.beginPath();
       for(let j=0;j<26;j++)ctx.lineTo(-j*min(6,t*16),sin(j*.25-9*t+i)*(.68*j+13));
       pen(i%2?white:'#4fbaff',2,o*.6)
     }
     ctx.restore()
   }
   if(!['field','vortex','mine','aura','storm'].includes(z.k)||!(r>=54&&r<550)||++light>18)return;
   at(x,y,0);ctx.globalCompositeOperation='lighter';
   for(let i=0;i<4;i++)ribbon(i*PI/2+t*.94,r,1.06,5+sin(i+5*t)*2,c,.67*o,-3);
   for(let j=0;j<(few?6:15);j++){
     const a=j*2.4+t*.19,l=r*(.72+seed(j)*.26),u=frac(t*.91+seed(j));
     star(l*cos(a),l*sin(a)-u*21,5+4*u,c,o*sin(u*PI),a)
   }
   if(z.art==='weird'){
     for(let i=0;i<6;i++){
       const a=T*i/6+t*.36;
       at(cos(a)*r*.7,sin(a)*r*.7,sin(t+i)*.41);ctx.globalCompositeOperation='source-over';
       path([-21,15,0,-23,21,15,-21,15]);fill(ink,o*.89);pen('#ffcc21',2,o);
       ctx.beginPath();ctx.ellipse(0,2,12,6,0,0,T);fill(white,o);ctx.beginPath();ctx.ellipse(5*sin(i+t*2),2,3,6,0,0,T);fill(ink,o);ctx.restore()
     }
   }
   ctx.restore()
 }
 return {begin,cast,hit,stage,over,shot,slash,beam,zone,corona,enabled}
})();

