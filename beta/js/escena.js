'use strict';
// ASEDIO · Beta. Los efectos de contacto usan coordenadas del mundo.
// Las poses se componen en el espacio del personaje y nunca alteran su radio.
const Escena=(()=>{
 const {sin,cos,min,max,abs,PI,hypot}=Math,T=2*PI,sat=u=>max(0,min(1,u));
 const pale='#fffbec',night='#100e24',blue='#71defb',gold='#ffd230';
 const low=()=>OPT.fx==='bajo'||Pulsos.reduce.matches;
 function at(x,y,a=0){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.lineJoin='round';ctx.lineCap='round'}
 function end(){ctx.restore()}
 function ink(c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
 function points(p){ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1])}
 function line(c,w,...p){points(p);ink(c,w)}
 function poly(c,d,w,...p){points(p);ctx.closePath();ctx.fillStyle=c;ctx.fill();if(d)ink(d,w)}
 function oval(x,y,w,h,c,d,b=1,a=0){ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,T);ctx.fillStyle=c;ctx.fill();if(d)ink(d,b)}
 function grad(c,d,y,h){const g=ctx.createLinearGradient(0,y,0,h);g.addColorStop(0,c);g.addColorStop(1,d);return g}
 function glow(x,y,r,c,a=.7){ctx.save();ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);end()}
 // Variaciones creadas en Web Audio, con el volumen y silencio de la partida.
 // Las voces del aliento están afinadas al ritmo de cada carga.
 const voices={mv:[61,158,7,640],m1:[50,131,8,425],earth:[73,184,5,880],shin:[86,218,6,1040],ult:[65,196,7,740],sg:[82,207,5,980]};
 function sound(key,a,dur){
   if(!a)return false;
   if(key==='filoAstral'||key==='astro'){
     const star=key==='astro';
     tone(a,'sine',star?392:236,star?180:81,.32,.034,0,850,.024);
     noiseBurst(a,.31,star?.024:.065,'bandpass',star?830:1320,0,.027);
     if(!star)tone(a,'sine',592,444,.27,.012,.05,1100,.032);
     return true
   }
   if(key==='indra'){
     tone(a,'sine',235,61,.64,.06,.02,1200,.012);
     noiseBurst(a,.51,.093,'bandpass',820,0,.022);
     return true
   }
   if(key==='implosion'){
     tone(a,'sine',106,34,1.43,.092,0,420,.042);
     noiseBurst(a,1.65,.147,'lowpass',550,0,.052);
     noiseBurst(a,1.89,.084,'bandpass',258,.16,.13);
     return true
   }
   if(P?.c.id==='kaiju'&&P.breath&&dur>0&&(key==='charge'||key==='beam')){
     const style=gzOf(P),[base,high,steps,hz]=voices[style]||voices.mv;
     if(key==='charge'){
       for(let i=0;i<steps;i++){
         const k=(i+1)/steps,t=dur*i/steps,f=base*(high/base)**k;
         tone(a,'sine',f,f*1.14,dur*2.7/steps,.011+.022*k,t,hz,.059);
         noiseBurst(a,.45,.014+.021*k,'bandpass',hz*(.62+k*.31),t,.071);
         if(style==='m1')tone(a,'triangle',82,47,.3,.022,t,260,.026)
       }
     }else{
       const d=style==='m1'?min(dur,.41):dur;
       tone(a,'sine',132,46,.75,.064,0,320,.027);
       noiseBurst(a,1.05,.1,'lowpass',hz,.012,.054);
       for(let i=0;i<d/.28;i++){
         const t=i*.28,f=base*(1+.043*sin(i*2.93)),len=min(1.34,d-t+.42);
         tone(a,'sine',f*1.1,f*.84,len,.032,t,hz,.12);
         tone(a,'triangle',f*1.51,f*1.28,len,.012,t,hz*.61,.107);
         noiseBurst(a,len,.076,'bandpass',hz,t,.097)
       }
     }
     return true
   }
   if(!a||!['puño','smash','dragones','trueno','aleteo','cambio','acero','sword','punch','zap','dash','anillos','martillo','hielo','impacto'].includes(key))return false;
   const now=a.currentTime,last=SFX.last['esc'+key]??-5;
   if(now-last<.075)return true;
   SFX.last['esc'+key]=now;
   const note=(f,z,d,v,s=0,w='sine')=>tone(a,w,f,z,d,v,s,1850);
   const air=(f,d,v,s=0)=>noiseBurst(a,d,v,'bandpass',f,s);
   if(key==='dragones'){air(430,.95,.16);air(1380,.52,.06,.22);note(104,39,1.3,.105,0,'triangle');note(162,76,.88,.05,.17,'sawtooth');note(542,270,.78,.038,.15)}
   else if(key==='smash'||key==='impacto'){air(1880,.105,.15);note(210,33,.52,.21);air(117,.87,.28,.05);air(680,.57,.13,.09);note(73,24,.92,.09,.16)}
   else if(key==='trueno'||key==='zap'){const big=key==='trueno';for(let i=0;i<3;i++){air(3100-430*i,.085,.077,i*.043);note(1100-230*i,155,.047,.034,i*.045,'triangle')}if(big){air(170,.57,.25);note(110,42,.53,.115)}}
   else if(key==='cambio'){note(105,37,.62,.14);[220,330,440,554].forEach((f,i)=>note(f*.57,f,.47,.043,i*.056,'triangle'));air(490,.45,.09)}
   else if(key==='aleteo'||key==='dash'){air(780,.25,.085);note(280,930,.148,.023);air(1540,.14,.037,.054)}
   else if(['anillos','martillo','acero','sword','hielo'].includes(key)){
     const f=key==='martillo'?310:key==='hielo'?1330:820;
     air(1700,.16,.061);for(let i=0;i<(key==='anillos'?5:2);i++){const n=f*(1+i*.36);note(n,n*.94,.22,.031,i*.046);note(n*2.7,n*2.62,.16,.012,i*.046)}
     if(key==='martillo')note(144,48,.26,.12)
   }else{const k=.94+.085*sin(game.t*63);note(169*k,47,.19,.115);air(258,.17,.14);air(2050,.063,.078,.015)}
   return true
 }
 // Perfil del obstáculo bajo distintas secciones del haz.
 function contact(ox,oy,a,L,w,cx,cy){
   if(!(L>5&&w>0))return null;
   const dx=cos(a),dy=sin(a),hit=(u,v)=>obstacleAt(ox+u*dx-v*dy,oy+u*dy+v*dx);
   const h=min(95,max(12,w*1.3)),range=min(114,h*1.7);
   let found=false;
   for(const v of [0,-.55*h,.55*h])for(let u=-12;u<=16;u+=4)if(hit(L+u,v))found=true;
   if(!found)return null;
   const edge=[],N=low()?8:20;
   for(let j=0;j<=N;j++){
     const v=h*(j*2/N-1);let u=max(0,L-range),limit=L+range;
     for(;u<limit;u+=5)if(hit(u,v))break;
     if(u<limit){let lo=max(0,u-5);for(let k=0;k<5;k++){const m=(lo+u)/2;if(hit(m,v))u=m;else lo=m}}
     edge.push([u,v])
   }
   const x=ox-cx,y=oy-cy;
   ctx.save();ctx.beginPath();
   const pt=(u,v)=>ctx.lineTo(x+dx*u-dy*v,y+dy*u+dx*v);
   pt(-5000,-5000);pt(edge[0][0],-5000);for(const [u,v] of edge)pt(u,v);pt(edge[N][0],5000);pt(-5000,5000);ctx.closePath();ctx.clip();
   return {x,y,a,h,L,edge,N,range}
 }
 function finish(hit,c){
   if(!hit)return;
   const {x,y,a,h,L,edge,N,range}=hit;
   at(x,y,a);
   for(let j=1;j<=N;j++){
     const [u,v]=edge[j],[p,q]=edge[j-1];if(abs(u-L)>=range||abs(p-u)>h*.6)continue;
     ctx.globalAlpha=sat(1-abs(v)/h);
     if(u>L){line(c,3*h/N,L-9,v,u,v);if(abs(v)<h*.23)line(pale,3*h/N,L-9,v,u,v)}
     line(c,7,p,q,u,v);line(pale,2,p,q,u,v);
     if(j%2===0){const f=(game.t*3+j*.343)%1;line(c,1.9,u-3,v,u-5-h*.63*f,v+sin(j*3.71)*f*h)}
   }
   end();end()
 }
 function source(z){return z.o?.c?.id||z.nvId}
 function wallZone(z,cx,cy){
   if(z.k!=='beam'||!(z.len>5)||z.nvId==='ghidorah')return;
   return contact(z.x,z.y,z.a,z.len,z.r,cx,cy)
 }
 function fist(x,y,angle,size,col){
   at(x,y,angle);ctx.scale(size/18,size/18);
   const mid=shadeColor(col,-.32),light=shadeColor(col,.38);
   poly(grad(light,mid,-14,17),night,1.8,-19,-10,-10,-15,6,-16,15,-9,16,10,7,15,-12,14,-19,8);
   for(let j=0;j<4;j++){
     const v=-11.2+j*7.3,u=[9,12,11,8][j];
     oval(u,v,6.6,4.7,col,mid,1.45,-.08);
     line(light,1.4,u-1.6,v-2,u+2,v-1.5)
   }
   poly(col,mid,1.5,-11,11,-4,4,6,6,9,13,1,18,-8,17);
   line(light,1.5,-5,9,1,8,4,10);line(light,2,-13,-7,-4,-11,2,-11);end()
 }
 const brawlers=new Set('allmight omniman dk patricio shrek vi saitama flash knuckles po neo winston kong genos ace'.split(' '));
 function isPunch(s){return s.style==='titanPunch'||s.style==='nenPunch'||s.style==='nv'&&(s.look==='punch'||brawlers.has(s.nvId))&&!['chunli','sanji','nezuko'].includes(s.nvId)}
 // Un solo puño, igual que el básico de All Might. El último golpe de la serie
 // tiene mayor tamaño. Las líneas se quedan detrás de los nudillos.
 function jab(s,x,y){
   const f=sat(s.t/s.life),p=1-(1-sat(f*2.7))**3,fin=s.fin;
   const titan=s.style==='titanPunch',adult=s.style==='nenPunch';
   const glove=titan?'#d57c60':adult?'#f7b466':({vi:'#ec5790',saitama:'#ff3339',knuckles:pale,dk:'#efa355',shrek:'#99b125',patricio:'#ff9993',po:'#443839',winston:'#a99e98',genos:'#efd69b',lucario:'#274d90',korra:'#8bdcff'}[s.nvId]||'#f1b58d');
   const sz=(titan?32:adult?19:11)*(fin?1.26:1),v=(s.flip||1)*sz*.43*(1-p);
   const L=sz+(s.range-sz*(titan?2.36:2.1))*p;
   at(x,y,s.ang);
   ctx.globalAlpha*=sat((1-f)*2.1);
   if(adult&&!low())glow(L,v,sz*1.9,'#ffb329',.42);
   for(let j=-1;j<=1;j++){
     const y0=v+j*sz*.62;
     poly(j?'#fff5dfa6':adult?gold:'#fff5dd',null,0,max(8,L-sz*(j?2.8:3.7)),y0*1.23,L-sz*.72,y0-sz*.087,L-sz*.72,y0+sz*.087)
   }
   fist(L,v,-(s.flip||1)*.09,sz,glove);
   if(titan){
     // Bandas musculares y pequeñas placas de endurecimiento.
     for(let j=-1;j<=1;j++)line('#863735',2.4,L-28,v+j*13,L-15,v+j*9,L+2,v+j*11);
     for(let j=0;j<4;j++){const u=L+[15,20,19,14][j],w=v-20+j*13;poly('#ffe1ac','#913f35',1,u-6,w-3,u+1,w-6,u+8,w-3,u+5,w+2,u-5,w+3)}
   }
   if(f>.24&&f<.86){
     const u=(f-.24)/.62;ctx.globalAlpha*=1-u;
     if(titan||adult||fin)for(let j of [-1,1]){
       ctx.beginPath();ctx.moveTo(L+sz*.9,0);
       ctx.quadraticCurveTo(L+sz*(1.9+u*.85),j*sz*.55,L+sz*.48,j*sz*(1.1+u*1.38));
       ink(adult?'#ffe77b':'#fff6e3',sz*.18*(1-u)+.7)
     }
   }
   end()
 }
 // Marceline, forma bestial. Coordenadas locales con el hocico hacia +X.
 function bat(q,x,y,a){
   const t=game.t,beat=low()?0:sin(t*7.9),p=low()?1:sat((q.ktFM-q.ktFT)*3.1);
   const prog=sat((t-(q.batSwing??-10))/.31),sw=sin(PI*prog),side=q.swing||1;
   const size=.59+.41*(1-(1-p)**3);
   at(x,y,a);ctx.scale(size,size);
   oval(-7,6,47,37,'#08061163');
   const inkBat='#09071a',plum='#372042',rim='#a394c6';
   function path(d,c,stroke=inkBat,w=2){
     const z=new Path2D(d);ctx.fillStyle=c;ctx.fill(z);
     if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(z)}
   }
   for(const j of [-1,1]){
     const strike=side===j?sw:0;
     at(-9,12*j);ctx.scale(1,j*(.95+.09*beat));ctx.rotate(.1*beat-.24*strike);
     path('M7 -6 Q43 22 17 58 Q1 83 -54 97 Q-38 72 -67 69 Q-43 50 -64 42 Q-34 34 -43 13 Q-15 18 7 -6Z',grad('#22162e','#81244b',10,94),inkBat,3.8);
     path('M0 5 Q26 11 19 43 Q4 27 -40 16 Q-12 21 0 5 M16 49 Q-9 68 -51 91 Q-35 68 16 49 M10 46 Q-26 46 -54 42 Q-20 36 10 46','#b54761',null);
     path('M6 -3 Q47 23 17 60 Q-6 87 -54 97 Q10 67 11 44 Q-25 46 -64 42 Q-23 39 8 40 Q-12 25 -43 13 Q-11 20 9 32 Q8 21 -9 16Z',plum);
     path('M15 48 L-67 69 Q-13 51 9 44Z',inkBat,null);
     line(rim,1.3,17,9,24,22,25,38,19,52);
     at(22+strike*39,35-strike*16,-.48+strike*.67);
     oval(-3,-1,11,8,'#25162f',inkBat,2);
     for(let k=-1;k<=1;k++){at(1,k*5,k*.15);path('M0 -3 Q9 -4 16 2 Q7 1 4 4 L-1 3Z','#eee5ed',inkBat,1.5);end()}
     end();end()
   }
   // Melena recortada, orejas altas y mandíbula con dos filas de colmillos.
   path('M-34 -21 L-58 -29 L-48 -12 L-69 -8 L-51 0 L-65 14 L-41 13 L-51 30 Q-14 24 6 29 L25 0 L8 -26Z',grad('#111020','#39243d',-28,24),inkBat,3);
   oval(-5,0,35,32,grad('#42304b','#171123',-30,29),inkBat,3);
   for(const j of [-1,1]){
     at(0,0);ctx.scale(1,j);
     path('M-27 17 Q-48 38 -41 55 Q-26 37 2 32 L9 21Z','#26182e',inkBat,3);
     path('M-25 22 L-38 46 Q-24 34 -6 30Z','#af4967',null);
     path('M-18 17 Q-5 30 7 22 L14 10 Q-6 15 -18 17Z','#b3aac9');
     oval(2,18,6,3.2,'#ff3253',inkBat,1.2,-.55);oval(4,17,1.6,1.1,pale);
     end()
   }
   at(4+3*sw,0);ctx.scale(1+.19*sw,1);
   path('M2 -25 Q36 -33 42 0 Q36 33 2 25 Q15 0 2 -25Z','#630e32','#c8bcda',2.7);
   path('M23 -19 Q39 0 23 20 Q25 3 19 7 Q15 -10 23 -19Z','#de3459',null);
   for(let j=-3;j<=3;j++){
     const v=j*6.4,k=12-abs(j)*1.7;
     poly('#fff6de',inkBat,1,k,v-3,k+(abs(j)===2?18:8),v+1,k,v+3);
     const r=40-j*j*1.23;
     poly('#e7d8ed',inkBat,1,r,v-3,r-(abs(j)===1?10:4),v,r,v+3)
   }
   end();end()
 }
 function claw(s,x,y){
   const p=sat(s.t/s.life),u=1-(1-p)**3,side=s.flip||1;
   at(x,y,s.ang);ctx.scale(1,side);
   ctx.globalAlpha*=sat((1-p)*2.2);
   for(let j=-1;j<=1;j++){
     const r=s.range-11+j*11,b=s.arc*.5,e=b-s.arc*u,tail=b-s.arc*max(0,p*1.45-.45);
     ctx.beginPath();ctx.arc(0,0,r,tail,e,true);ctx.arc(0,0,r-(s.fin?11:7),e,tail);ctx.closePath();
     ctx.fillStyle='#be103fc2';ctx.fill();
     ctx.beginPath();ctx.arc(0,0,r-1,tail,e,true);ink('#ffe3f1',s.fin?3.6:2);
     poly(pale,null,0,r*cos(e),r*sin(e),(r-6)*cos(e),(r-6)*sin(e),r*cos(e-.14),r*sin(e-.14))
   }
   end()
 }

 // El eje del tablero es el de lineHit. La altura de caída se proyecta en pantalla.
 function bridge(z){
   const t=z.t,h=z.len*.5,a=z.a+PI/2,hit=t-1.4,u=sat(hit/.88);
   const lift=low()?0:1-sat((t-.58)/.82)**2;
   at(0,0,a);
   ctx.fillStyle='rgba(12,6,24,'+(.34+.36*(1-lift))+')';ctx.fillRect(-h,-90,h*2,180);
   for(const j of [-1,1]){
     line('#d8adf5',1.7,-h,j*78,-h,j*90,h,j*90,h,j*78);
     for(let i=-h+10;i<h;i+=39)line('#bb8af6a6',2,i,j*85,i+13,j*85)
   }
   end();
   const bounce=low()?0:sin(min(PI,u*20))*5;
   at(0,-115*lift-bounce,a+(cos(a)<0?PI:0));
   // Dos pilonos con travesaños, tablero de seis carriles y cables en catenaria.
   const b=h*.56;
   function rail(s){
     at(0,0);ctx.scale(1,s);
     const y=x=>40+40*(abs(x)<b?(x/b)**2:(h-abs(x))/(h-b));
     for(let i=-h;i<h;i+=14){
       line('#701e24',2.4,i,34,i,y(i));line('#ffc18b',.92,i+1,34,i+1,y(i));
       line('#611520',5,i,y(i),i+14,y(i+14));line('#ff6438',2.9,i,y(i),i+14,y(i+14));
     }
     for(const x of [-b,b]){
       ctx.fillStyle='#771e21';ctx.fillRect(x-9,28,18,56);
       for(const k of [-1,1]){
         line('#ff582d',5,x+k*6,29,x+k*6,84);
         line('#ffad76',1.2,x+k*6-1.8,29,x+k*6-1.8,84)
       }
       for(let i=40;i<=80;i+=10)line('#ef5832',3,x-7,i,x+7,i);
       oval(x,84,2.7,2.7,pale,'#b53528')
     }
     line('#65182a',8,-h,34,h,34);line('#eb4928',4,-h,33,h,33);line('#ffb07d',1.4,-h,32,h,32);
     end()
   }
   ctx.fillStyle='#191626';ctx.fillRect(-h,-35,z.len,77);
   ctx.fillStyle=grad('#596671','#272939',-32,32);ctx.fillRect(-h,-32,z.len,64);
   for(let j of [-1,1]){
     line('#ffcb5b',1.5,-h,j*2,h,j*2);line('#fff2d6',1,-h,j*28,h,j*28);
     for(let x=-h;x<h;x+=21)for(let y of [10,19])line('#ece7cd',1,x,y*j,x+11,y*j);
     rail(j)
   }
   if(hit>=0){
     for(let x=-h+38;x<h;x+=77){
       const d=cos(x)*10;
       line('#120f1f',2+6*u,x,-34,x+d,-11,x-7,1,x+5,16,x-4,36)
     }
   }
   end();
   if(hit<0)return;
   at(0,0,a);
   ctx.globalAlpha*=1-u;
   const f=1-(1-u)**3;
   for(const s of [-1,1]){
     at(0,0);ctx.scale(1,s);
     for(let i=0;i<17;i++){
       const x=-h+12+i*33,seed=sin(i*54+s),d=74+f*(44+seed*22);
       line('#1a1424',2.5,x,37,x+11,58,x-5,d*.79,x+seed*23,d);
       line('#ffc179',1,x+1,37,x+12,58,x-4,d*.79);
       if(!low()){
         const l=9+f*(16+seed*6);
         oval(x,d,l*1.52,l*.64,'#ac938576');
         oval(x-7,d+8,l,l*.4,'#ecdaba70');
         at(x+seed*32*f,d+30*sin(PI*u),seed+u*7);
         poly('#685960','#261e2d',1,-7,-2,-2,-7,7,-4,4,4,-4,5);line('#ffd69a',1.7,-7,-2,-2,-7,7,-4);end()
       }
     }
     if(u<.36)line('#ffe4b2',6*(1-u/.36),-h,45+50*f,h,45+50*f);
     end()
   }
   end()
 }
 // Se oscurece el terreno antes de dibujar unidades y proyectiles.
 function domain(){
   let intensity=0;
   for(const z of zones){
     if(z.nvId!=='megumi'||z.k!=='field'||z.life<=z.t)continue;
     const q=P;
     if(!q)continue;
     const d=hypot(q.x-z.x,q.y-z.y);
     const k=sat(min(z.t/.34,(z.life-z.t)/.46,(z.r+17-d)/34));
     intensity=max(intensity,k)
   }
   if(!intensity)return 0;
   at(0,0);ctx.globalAlpha*=intensity;
   const shade=ctx.createRadialGradient(VW/2,VH/2,16,VW/2,VH/2,hypot(VW,VH)*.48);
   shade.addColorStop(0,'#030316a1');shade.addColorStop(.55,'#030211cf');shade.addColorStop(1,'#01000af5');
   ctx.fillStyle=shade;ctx.fillRect(0,0,VW,VH);end();return intensity
 }
 function garden(z){
   const t=low()?0:z.t,r=z.r;
   oval(0,0,r,r,'#09051db5','#8473bb',2.3);
   for(let j=0;j<19;j++){
     const a=j*2.39996;at(0,0,a);
     const d=r*(.73+.18*sin(9*j)),s=sin(t*2+j);
     oval(d,0,39+6*s,13+2*s,'#030312','#352e60',1.5,.4);
     if(j%3===0)for(let b of [-1,1])oval(d+7*b,0,3.8,1.9,'#bfbaff',null,0,b*.37);
     end()
   }
 }

 function smash(big,dmg){
   const r=big?460:420,angle=big?1.29:.68;
   NV.cone(r,angle,dmg,big?{kb:120,stun:1}:{kb:60});
   NV.zone('visual',P.x,P.y,r,big?.67:.43,{art:'impactCone',a:P.angle,arc:angle,col:gold,heavy:big?1:0});
   game.shake=max(game.shake,big?17:5);sfx(big?'smash':'puño')
 }
 // Una corriente se dibuja entre sus dos bordes para que afile la punta.
 function ribbon(n,fn,c,edge,width=.95){
   const pts=[];
   ctx.beginPath();
   for(let i=0;i<=n;i++){
     const [x,y,w,dx=0,dy=1]=fn(i/n);
     if(!i)ctx.moveTo(x+w*dx,y+w*dy);else ctx.lineTo(x+w*dx,y+w*dy);
     pts.push([x-w*dx,y-w*dy])
   }
   for(let j=n;j>=0;j--)ctx.lineTo(...pts[j]);
   ctx.closePath();ctx.fillStyle=c;ctx.fill();if(edge)ink(edge,width)
 }
 function flare(x,y,r,c,a=0){
   at(x,y,a);poly(c,null,0,-r,0,-r*.16,-r*.09,0,-r*.56,r*.14,-r*.09,r,0,r*.14,r*.1,0,r*.56,-r*.14,r*.1);end()
 }
 function pressure(z,x,y){
   const f=sat(z.t/z.life),heavy=z.heavy,A=z.arc*.5,r=z.r,u=1-(1-f)**3;
   const d=23+(r-23)*u, alpha=sat((1-f)*2.1),n=low()?16:30;
   at(x,y,z.a);ctx.globalAlpha*=alpha;
   const wash=ctx.createRadialGradient(0,0,0,0,0,d);
   wash.addColorStop(0,'#fef5ae00');wash.addColorStop(.6,'#49bfff22');wash.addColorStop(.9,'#feec9552');wash.addColorStop(1,'#ecfaff0d');
   ctx.beginPath();ctx.moveTo(6,0);ctx.arc(0,0,d,-A,A);ctx.fillStyle=wash;ctx.fill();
   // Dos láminas de aire de diferente velocidad, separadas por un núcleo blanco.
   for(let i=0;i<3;i++){
     const q=sat((f-i*.075)*1.23);if(!q||q===1)continue;
     const R=18+(r-18)*(1-(1-q)**3),a=A*(1-i*.11);
     for(const side of [-1,1]){
       const col=i===0?'#fff5b4':i===1?'#99ecff':'#ffce42';
       ribbon(n,t=>{const h=side*a*t,m=R*(1-.037*t**5),b=(heavy?15:10)*(1-q*.5)*(1-t**2)*(.61+sin(PI*t));return [cos(h)*m,sin(h)*m,b,cos(h),sin(h)]},col,i===0?'#ffba29':'#ffffffae',1.25);
       if(i===0&&side===1){ctx.beginPath();ctx.arc(0,0,R,-a*.85,a*.85);ink('#fffce9',5)}
     }
   }
   for(const side of [-1,1]){
     ctx.save();ctx.scale(1,side);
     for(let k=0;k<4;k++){
       const L=d*(1-.036*k),b=A*(.93-k*.196),col=['#ff533d','#ffcc23','#288bff','#e9ffff'][k];
       ribbon(n,t=>{const p=t*(1-f*.46)+f*.46,h=b*p*(1+.15*sin(t*PI*2-f*3+k*.86));
         return [18+(L-18)*p*cos(h),L*p*sin(h),sin(t*PI)**.78*(heavy?10:6)*(1+.4*sin(t*6))]},col,pale,1.3);
     }
     for(let i=0;i<(low()?4:10);i++){
       const a=A*(.07+.91*((i*.3819)%1)),len=d*(.87+.115*cos(i*83)),tail=len*max(.15,.55+.25*sin(i*10+f*6));
       at(0,0,a);poly(i%3?'#fbfeffde':'#ffe267',null,0,tail,0,len-22,-1.7,len,0,len-28,1.8);end()
     }
     end()
   }
   if(f<.55){glow(41,0,85,'#ffb62f',.68);flare(42,0,40*(1-f/.55),'#ffffc8',.16)}
   end()
 }
 // Separación de la flecha en dos corrientes en un punto fijo del mundo.
 function release(z){
   const t=z.t;if(t>1.31)return;
   const open=sat(t/.33),k=sat((1.31-t)*2.8);
   at(-z.dragonSpeed*t+45,0);
   ctx.globalAlpha*=k;
   for(const side of [-1,1]){
     const c=side<0?'#3385ff':'#33ebfa';
     ctx.save();ctx.scale(1,side);
     const d=sin(sat(t/.58)*PI);
     ribbon(24,u=>{
       const a=u*PI*1.38-.63,x=30*sin(a)*open+u*u*50,y=(9+39*open)*(1-cos(a))*.63;
       return [x,y,(.4+d*8)*sin(PI*u),cos(a),sin(a)]
     },c,'#cfffff',1.2);
     for(let j=0;j<(low()?4:11);j++){
       const h=(t*1.67+j*.382)%1,D=17+44*sin(j*91),dx=121*h*h;
       ctx.globalAlpha=k*(1-h)*open;
       line(j%2?c:pale,1.9,dx,(D+9)*h,dx+18*h+1,D*h+6*sin(h*5));
     }
     end()
   }
   const v=1-sat(t/.65);glow(0,0,29+30*open,'#339cff',.8*k);flare(0,0,38*v+5,pale,-.12);
   end()
 }
 // Ataques de la forma de Susanoo. La misma orientación dirige el filo y la zona de impacto.
 function bladeAttack(q,heavy,d,on,fin){
   const duration=heavy?.43:min(.32,q.fireCd*.95),a=q.angle,sign=heavy?1:(q.swing||1);
   const r=(heavy?234:fin?201:166)*(q.reachMult||1),arc=heavy?2.16:fin?1.95:1.52;
   if(heavy)q.fireCd=max(q.fireCd||0,duration);
   const event={start:game.t,duration,a,sign,r,arc,heavy,fin:!!fin};
   q.spectralCut=event;
   sfx(heavy?'acero':'filoAstral');
   NV.after(duration*.39,()=>{
     if(q.dead||q.ktF!=='susanoo'||q.ktFT<=0)return;
     const hits=NV.cone(r,arc,d,heavy?{stun:.32,kb:38}:fin?{kb:22}:undefined,a);
     if(on)on(hits,fin);
     if(hits.length){
       for(const e of hits.slice(0,6))rkSparks(e.x,e.y,heavy?8:4,210,'203,157,255');
       game.shake=max(game.shake,heavy?6:fin?4:1.5)
     }
   });
   return true
 }
 function sword(q,x,y,a,f,dir){
   const cut=q.spectralCut,p=cut?sat((game.t-cut.start)/cut.duration):1;
   const active=p<1,r=active?cut.r:141,span=active?cut.arc:0;
   const k=sat((p-.08)/.63),sw=k*k*(3-2*k);
   const swing=active?cut.sign*span*(sw-.5)*(1-sat((p-.74)/.26)):-.16;
   const aim=active?cut.a:a,hand=cos(aim)<0?-1:1;
   const ang=aim+swing,extent=active?min(1,p*6,(1-p)*6):0;
   const hx=37*hand+cos(ang)*extent*26,hy=-11+sin(ang)*extent*40;
   const tipX=cos(ang)*r,tipY=sin(ang)*r;
   const len=hypot(tipX-hx,tipY-hy),rot=Math.atan2(tipY-hy,tipX-hx);
   const violet='#9d55fc',ice='#f9ebff',purple='#3c196c';
   at(x,y);
   if(active&&p>.1){
     const n=low()?14:31;
     ctx.save();ctx.globalAlpha*=sat((1-p)*3.2);
     for(let j=0;j<3;j++){
       const D=r*(1-j*.082),h=sw*span;
       ribbon(n,t=>{
         const b=aim+cut.sign*(h*t-span*.5),distance=D*(.82+.18*t),w=(cut.heavy?17:10)*sin(PI*t)**.68*extent;
         return [cos(b)*distance,sin(b)*distance,w,cos(b),sin(b)]
       },['#bd8bffbd','#8c39ff99','#8d54ff45'][j],j===0?ice:'#dea3ff',j===0?2:1)
     }
     end()
   }
   const jointX=hand*37,jointY=-23;
   line(night,23,jointX,jointY,hx,hy);line('#613b9d',19,jointX,jointY,hx,hy);
   at(hx,hy,rot);
   const blade=grad(ice,violet,-6,9),w=active&&cut.heavy?13:7;
   line(night,10,-16,0,25,0);line('#cfa4ff',5,-16,0,25,0);
   poly(blade,'#efcbff',2,14,-w,len-23,-w*.46,len,0,len-19,w*.66,14,w);
   poly('#6921d6',null,0,18,0,len-6,0,len-22,w*.53,18,w*.8);
   line(ice,1.8,20,-w*.66,len-18,-w*.3,len,0);
   poly('#fcc967',purple,1.8,10,-15,18,-10,21,0,18,10,10,15,13,0);
   oval(0,0,12,11,'#573487',night,2);
   for(let i=-1;i<=1;i++)line('#c89bff',1.6,-6,i*5,6,i*5);
   if(active){glow(len,0,26,'#c653ff',.85);flare(len,0,12,ice)}
   end();end()
 }
 function comet(x,y,a,c,r){
   at(x,y,a);
   const v=game.t*14,k=r/9;ctx.scale(k,k);
   glow(-4,0,31,c,.7);
   for(const side of [-1,1]){
     ribbon(11,t=>[-59+t*60,(1-t)*(sin(v+6*t+side)*6)+sin(PI*t)*side*6,3*t],side<0?'#ab69f9ba':'#ffd350bd')
   }
   flare(0,0,18,c,v*.18);flare(0,0,11,'#fffae2',v*.18);
   oval(0,0,4,4,pale);end()
 }
 function orgalorg(q,x,y,t){
   const born=sat((t-(q.orgBirth??-1))/.59),show=low()?1:min(born,sat(q.orga/.46)),deploy=1-(1-show)**3;
   const hit=sin(PI*sat((t-(q.orgShot??-1))/.34)),pull=sin(PI*sat((t-(q.orgGravity??-1))/.56));
   const throb=sin(PI*sat((q.tent?.t||0)/.3)),lift=sin(t*2.7)*5;
   const black='#1e102c',bronze='#b05a19',ivory='#fff4c4',tint='#81ffcf';
   at(x,y);oval(0,60,54*deploy,10, '#120b2c70');ctx.translate(0,lift+25*(1-deploy));ctx.scale(.28+.72*deploy,.26+.74*deploy);
   const sky=ctx.createRadialGradient(0,-6,8,0,-6,183);
   sky.addColorStop(0,'#1b1039fb');sky.addColorStop(.52,'#250b4999');sky.addColorStop(1,'#37115200');
   oval(0,-6,183,183,sky);
   for(let j=0;j<(low()?9:29);j++){
     const d=83+(j*17)%65,angle=j*2.39+t*.1,rx=d*cos(angle),ry=d*sin(angle)-12;
     flare(rx,ry,1.8+1.23*sin(j*77+t*2),j%3?'#dacfff':'#fff186',.2)
   }
   // Los filamentos señalan la llegada de las ondas de gravedad.
   if(throb>.01||pull>.01){
     const R=190*(q.orgaR||1),d=pull?200+140*(1-pull):R*(.73+.27*throb);
     ctx.save();ctx.globalAlpha*=.45*max(pull,throb);
     for(let i=0;i<8;i++){
       at(0,0,i*PI/4+sin(i)*.08);
       ribbon(13,u=>{const h=u*.54,r=d-14*sin(u*PI);return [r*cos(h),r*sin(h),3.7*sin(u*PI),cos(h),sin(h)]},i%2?tint:'#c69aff');end()
     }end()
   }
   // Los codos se doblan al atraer y los extremos se despliegan al disparar.
   for(const side of [-1,1]){
     ctx.save();ctx.scale(side,1);
     const sw=sin(t*2.2+side)*11,X=107+sw+throb*25-hit*14-48*pull,Y=17+sin(t*3+side)*17-56*hit-75*pull;
     const sx=21,sy=-36,ex=75+sw*.48+12*throb,ey=-58+sw-hit*11;
     function limb(ax,ay,bx,by,u,v){
       const l=hypot(bx-ax,by-ay);at(ax,ay,Math.atan2(by-ay,bx-ax));
       poly(grad('#fff4ab','#b86a14',-u,u),black,2.7,-2,-u,l*.62,-u*.8,l,-v,l,v,l*.54,u*.8,-2,u);
       line('#ffef91',1.8,1,-u*.6,l*.65,-u*.51,l-3,-v*.5);
       for(let j=1;j<=3;j++){const h=l*j/4,Q=u+(v-u)*j/4;line('#92521b',1.2,h-2,-Q*.87,h+1,0,h-2,Q*.87)}
       end()
     }
     limb(sx,sy,ex,ey,9,6);limb(ex,ey,X,Y,6,4);
     oval(ex,ey,8,8,bronze,black,2);oval(ex,ey,5,5,'#ffda51');oval(ex-1,ey-2,2,2,ivory);
     at(X,Y,.35-.81*pull);
     for(const j of [-1,1]){
       ctx.save();ctx.scale(j,1);paintPath('M0 -7 Q21 0 11 19 L6 24 Q11 9 -3 5Z',grad('#ffe68f','#db7c21',-6,19),black,2.2);end()
     }
     oval(0,0,8,7,'#ffcc39',black,2);glow(0,12,17+12*pull,'#9651ff',.69);
     flare(0,12,7+5*hit+7*pull,tint,t*2);end();end()
   }
   function paintPath(d,c,b,w){const o=new Path2D(d);ctx.fillStyle=c;ctx.fill(o);if(b){ctx.strokeStyle=b;ctx.lineWidth=w;ctx.stroke(o)}return o}
   // Cuerpo suspendido, con escamas solapadas en vez de un patrón plano.
   const body='M-14 -36C-39 -14 -72 48 -34 75Q0 90 34 75C72 48 39 -14 14 -36Z';
   ctx.save();ctx.clip(paintPath(body,'#9b480f'));
   for(let j=0;j<9;j++){
     const yy=69-j*12,rad=42-abs(j-3)*2.1;
     for(let i=-4;i<=4;i++){
       const xx=i*15+(j%2?7.5:0),Y=yy-xx*xx*.004,k=1-abs(xx)/100;
       at(xx,Y);ctx.scale(k,1);
       const g=grad(xx<-29||xx>25?'#cc781e':'#ffe77b',xx>28?'#733417':'#ce6817',-12,9);
       paintPath('M-11 -7L0 -16L11 -7Q9 3 0 8Q-9 4 -11 -7Z',g,'#783615',1.25);
       poly('#ffed9177',null,0,-8,-6,0,-11,0,6,-6,0);
       line(ivory,1,-7,-3,-5,1,0,5);end()
     }
   }
   glow(-16,4,49,'#ffb721',.15);end();paintPath(body,'#ffffff00',black,3);
   for(let j=0;j<2;j++){
     ctx.save();ctx.scale(j?1:-1,1);
     paintPath('M0 -30L42 -49L32 -27L42 -26L19 -15L13 -3L0 -12Z',grad('#ffe56e','#b94818',-42,-8),black,2.3);
     line(ivory,2,4,-21,23,-25,35,-39);
     // Cornamenta con ramas de sección variable.
     paintPath('M13 -64Q37 -79 33 -94L22 -109L34 -103L38 -135L43 -129L43 -95L61 -113Q56 -88 41 -82L23 -56Z',grad('#fff19e','#c77915',-128,-60),black,2.8);
     line('#fff0b0',1.9,21,-69,37,-88,39,-121);line('#fff0b0',1.3,40,-87,53,-100);
     end()
   }
   // Los tres ojos enfocan el cursor. Disparan desde la cara.
   at(3*cos(q.angle),-62+2*sin(q.angle));
   paintPath('M-30 -9Q-19 -19 -5 -18L0 -33L5 -18Q21 -19 30 -9Q29 14 0 32Q-29 14 -30 -9Z',grad('#fffefa','#a5b1bd',-15,28),black,3);
   paintPath('M-24 -9Q0 -20 24 -9L0 23Z','#f4f3e7');
   for(const [u,v,r] of [[-13,-3,9],[13,-3,9],[0,12,7.4]]){
     at(u,v);oval(0,0,r+1,r+2,'#170c28','#896839',1.15);
     const dx=2.3*cos(q.angle),dy=2.2*sin(q.angle);
     oval(dx,dy,r*.64,r*.8,'#2ea399');oval(dx,dy,r*.42,r*.67,'#091625');
     flare(dx,dy,r*(.58+.82*hit),tint,PI*.5);
     oval(-3,-4,1.9,1.9,'#fffeff');if(hit>.01)glow(0,0,20,'#65ffda',hit*.66);end()
   }
   end();end()
 }

 // Efectos locales del aliento. El eje X va de la mandíbula al punto de colisión.
 function fork(x,y,X,Y,drift,seed,c,weight=1.6){
   const n=low()?6:13,stamp=low()?1:Math.floor(game.t*18),D=hypot(X-x,Y-y);
   if(D<1)return;
   const h=(X-x)/D,v=(Y-y)/D;
   ctx.beginPath();ctx.moveTo(x,y);
   for(let j=1;j<=n;j++){
     const u=j/n,m=sin(PI*u)*drift*(.49*sin(seed+u*5)+.52*cos(seed*8.9+j*31.95+stamp*17.82));
     ctx.lineTo(x+(X-x)*u-v*m,y+(Y-y)*u+h*m)
   }
   ink(c,weight*3.1);ink('#efffff',weight*.78)
 }
 function prism(x,y,d,b,c,rot){
   at(x,y,rot);poly(c,'#f2ffff',.93,-d,0,0,-b,d,0,0,b);
   poly('#ffffffb5',null,0,-d,0,0,-b,d,0,0,-b*.23);
   poly('#7b48db9e',null,0,-d,0,d*.27,0,0,b);end()
 }
 function charge(q,s,x,y,a,p,K,eye){
   if(s==='mv'||!(p>0))return;
   const t=game.t,k=sat(p*3),m=low()?1:2;
   at(x,y,a);ctx.globalAlpha*=k;
   if(s==='shin'){
     const v=sat((p-.14)*2.1),pinch=sat((p-.6)/.36),w=35*(1-pinch)+3,L=110*v+28*pinch;
     ctx.translate(19*K,0);
     if(v>.01){
       for(let j=0;j<6*m;j++){
         const u=(j/6/m+p*2.7)%1,d=L*u,b=(1-pinch)*sin(PI*u);
         oval(d,w*(.75*sin(j*12.23)*u-.34*u),2+30*b,1+(14+16*u)*b,'#281d27a0')
       }
       for(let j=0;j<5*m;j++){
         const z=sin(47.61*j-t*8),C=pinch>.64?['#762cfcab','#db74ffca','#fff4ff']:['#f638118f','#ff9319cf','#ffec7ed0'];
         ribbon(16,u=>[u*L*(.8+z*.22),w*u*(sin(j*3.42)*.86+.25*sin(12*u-t*13+j)),(.7+sin(PI*u))*w*(1-u)*.3],C[j%3])
       }
       glow(8,0,32,pinch>.65?'#b55aff':'#ff660a',v*.91);flare(2,0,13+pinch*22,pale)
     }
   }else if(s==='earth'){
     const r=5+16*p,h=sat((p-.22)/.69);
     if(h>0){
       for(const side of [-1,1]){
         const d=19*K;
         fork(d-27,side*12*K,d,side*7*K,9,t,'#238ccb96',1.65);
         fork(d,side*7*K,eye,0,13*h,side*34,'#28bfffad',1.7);
         for(let j=0;j<m+1;j++){
           const u=(t*1.35+j/(m+1))%1;
           ctx.save();ctx.globalAlpha*=h*(1-u);
           ctx.beginPath();ctx.ellipse(eye+4*u,0,9+u*17,8+u*39,0,side>0?.38:PI+.38,side>0?PI-.38:T-.38);ink('#5bf8ff',2.1);end()
         }
       }
       glow(eye,0,r*2.9,'#28ddff',h*.65);
       flare(eye,0,r*1.65,'#d7ffff',PI*.5)
     }
   }else if(s==='m1'&&p>.48){
     const u=(p-.48)/.52,f=sin(PI*u),jaw=(17+3.4*(.55+.75*sat((p-.47)/.38)))*K;
     at(jaw,0);
     for(const side of [-1,1]){
       for(let j=0;j<3*m;j++){
         const z=(j*.618+u*1.6)%1,d=129*(1-z)**1.29,A=side*(8+40*(.55+.45*sin(j*13.4)))*(1-z);
         ctx.save();ctx.globalAlpha*=f*sin(PI*z);
         ribbon(11,v=>[d+v*45,A*(.78+v*v)+3*sin(7*v-t*9+j)*v,2.4*sin(v*PI)],'#8ad7ff','#f4faff',.6);
         prism(d,A*.78,4,1.8,'#2ba5ff',side*.35);end()
       }
     }
     glow(0,0,47*f+3,'#218bff',.61);flare(0,0,9+u*u*22,'#ffffff',PI*.5);end()
   }else if(s==='sg'){
     for(const j of [-1,1]){
       const ox=-4*K,oy=j*13*K,r=10+p*11;
       glow(ox,oy,r*2,'#ac8cff',.48);
       for(let i=0;i<3;i++){
         const v=(p*2.1+i/3)%1;
         prism(ox+2*i,oy+j*i*5,r*.86*v,2.7,'#ebc4fa',.58*j)
       }
       if(p>.25)fork(ox,oy,eye,0,9,j*53,'#ffb513a6',1.3);
       flare(ox,oy,r,'#fff7e2',j*.38)
     }
     flare(eye,0,27*p,'#ffdb54',t*.55);glow(eye,0,24,'#ff9328',p)
   }else if(s==='ult'){
     const col='#fe5150';
     for(let j=0;j<12*m;j++){
       const u=(t*.45+j*.717)%1,X=eye+u*172,Y=(10+u*34)*sin(j*24.1+t*2);
       ctx.save();ctx.globalAlpha*=sin(u*PI)*.74;
       oval(X,Y,7*u+1,2.1,col,null,0,sin(j)*.41);end()
     }
   }
   end()
 }
 function breath(q,b,cx,cy,w,fade){
   const s=gzOf(q),L=b.len,t=game.t,d=b.total-b.t,off=b.eye||14,lo=low();
   if(!(L>1)||s==='mv')return;
   const palette={
     m1:['#0059ff','#37bfff','#cceeff'],earth:['#006fbe','#17e2f5','#d1ffff'],
     shin:['#7a0bcb','#ea4aff','#ffe3ff'],ult:['#2636e8','#5daaff','#d9faff'],sg:['#f75818','#ffbd21','#fff6a1']
   }[s];if(!palette)return;
   const [deep,c,light]=palette;
   at(q.x-cx,q.y-cy,b.ang);ctx.translate(off,0);ctx.globalAlpha*=fade;
   const r=(s==='shin'?4:s==='earth'?max(5,w*.38):max(7,w*.48)),n=lo?22:64;
   const band=(x,u)=>r*(s==='m1'?(.55+.75*min(1,x/220)):s==='ult'?(.44+.58*sat((x-120)/41)):(s==='sg'?.6:1));
   // Luz continua en la superficie. La onda recorre el haz sin tapar la silueta.
   const W=r*2.9+14;
   ctx.save();ctx.globalCompositeOperation='lighter';
   const air=ctx.createLinearGradient(0,-W,0,W);
   for(const [u,col] of [[0,deep+'00'],[.25,deep+'45'],[.45,c+'b5'],[.5,c+'bf'],[.55,c+'b5'],[.75,deep+'45'],[1,deep+'00']])air.addColorStop(u,col);
   ctx.fillStyle=air;ctx.fillRect(0,-W,L,W*2);
   end();
   // Envolvente translúcida y núcleo de plasma.
   for(let j=0;j<3;j++){
     const fill=[deep+'48',c+'89',light][j];
     ribbon(n,u=>{const x=u*L,swell=1+.088*sin(x*.064-t*17)+.067*cos(x*.138-t*21);
       return [x,0,band(x,u)*[2.15,1.36,.74][j]*swell]},fill)
   }
   line('#ffffff',max(1.7,r*.48),0,0,L,0);
   glow(0,0,r*2.6+10,c,.82);
   ctx.save();ctx.globalCompositeOperation='lighter';
   for(let j=0;j<(lo?4:9);j++){
     const x=(d*810+j*131)%1179;
     if(x>L)continue;
     const h=band(x)*1.46;
     const len=min(88,x,L-x);
     if(len>1){at(x,0);ctx.scale(len/h,1);glow(0,0,h,c,.7);end()}
   }
   end();
   // Los cinco haces tienen distinto perfil, propagación y partículas.
   for(const side of [-1,1]){
     ctx.save();ctx.scale(1,side);
     if(s==='earth'){
       for(let j=0;j<(lo?2:5);j++){
         const u=(d*1.65+j*.2)%1,X=u*L;
         fork(X,3,min(L,X+123),3,18+sin(j*17.34)*6,j*12.8+side,c+'70',1.5)
       }
       for(let j=0;j<3;j++){
         const u=(d*1.38+j/3)%1,X=u*L,breadth=(.5+u)*42;
         ctx.save();ctx.globalAlpha*=sin(u*PI);
         ribbon(20,v=>[X-(v*v)*breadth,v*breadth,4*sin(v*PI),1,0],light,c,1);end()
       }
     }else if(s==='shin'){
       ribbon(n,u=>{const x=u*L;return [x,6+.85*sin(x*.08-t*28),1+sin(x*.07-t*23)*.45]},'#ff8afd');
       for(let j=0;j<(lo?6:15);j++){
         const u=(t*1.21+j*.713)%1,x=L*u,dy=7+13*(.5+.5*sin(j*712.1))*sin(u*PI);
         line(j%3?'#fb82ff':'#fff0fd',1.45,max(0,x-18),dy,x,dy*.87)
       }
     }else if(s==='sg'){
       for(let j=0;j<2;j++){
         const phase=d*12+side*.5+j*PI;
         ribbon(n,u=>{const x=u*L;return [x,15*sin(.039*x-phase)+7,2.6+1.4*cos(.039*x-phase)]},j?'#ffd43c':'#af8cff','#fff3ba',.93)
       }
       for(let j=0;j<(lo?3:7);j++){
         const u=(d*.89+j*.143)%1;
         prism(u*L,18+sin(23*u+d*5)*8,6+6*sin(PI*u),3.7,'#da9cff',u*6+side)
       }
     }else if(s==='ult'){
       for(let j=0;j<(lo?10:29);j++){
         const u=(d*(.58+.13*sin(j*6.92))+j*.392)%1,x=u*L,v=4+(j%8)*5;
         const y=band(x)*1.3+v*sat(x/200)*sin(PI*u);
         ctx.save();ctx.globalAlpha*=.25+.75*sin(PI*u);
         ribbon(6,p=>[x-p*min(x,14+j%6*4),y-p*(y-12)*.36,2.15*sin(p*PI)],j%3?'#ff6463':'#ffaea0');end()
       }
       for(const [x,h] of GZ_RINGS)if(x<L){
         const pulse=.5+.5*cos(d*14-x*.048);
         ctx.beginPath();ctx.ellipse(x,0,h*.36,h*1.21,0,0,PI);ink('#48caff',1.8+pulse*1.6);
         flare(x,h*1.21,3+6*pulse,'#e1faff')
       }
     }else{
       for(let j=0;j<4;j++){
         const u=(d*2.7+j*.25)%1,x=L*u,wave=band(x)*1.5;
         fork(x,4,min(L,x+106),wave,15,j+side*64,'#188aff90',2.1)
       }
       for(let j=0;j<11;j++){
         const u=(d*2.7+j*.218)%1,x=L*u,v=band(x)*(1.13+(j%3)*.51);
         poly('#edfaffd0',null,0,x,v,max(0,x-14),v+2,max(0,x-77),v*.64)
       }
     }
     end()
   }
   if(s==='shin'&&b.tail){
     const tip=kaijuTailTip();at(-off,0,-b.ang);at(tip.x-q.x,tip.y-q.y,b.tailAng);
     const len=rayClip(tip.x,tip.y,b.tailAng,L*.8);
     line('#a019f56b',13,0,0,len,0);line('#f872ff',5,0,0,len,0);line('#fff2ff',1.75,0,0,len,0);
     glow(0,0,22,'#f162ff',.7);end();end()
   }
   if(s==='sg')for(const j of [-1,1])fork(-off-4*gzK(q),j*13*gzK(q),0,0,9,j,'#edc3ff80',1.6);
   flare(0,0,r+11,light,PI/2);glow(L,0,20+r*2,c,.67);
   if(s==='m1'&&b.boomed){glow(L,0,72,'#15a7ff',.7);flare(L,0,57,'#ffffff',.1)}
   end()
 }
 function fallout(x,y,R,f){
   if(f>.87||f<.01)return;
   at(x,y);
   const p=sat(f*3),k=sat((.87-f)*2.5);
   for(let j=0;j<(low()?18:52);j++){
     const u=(.5+.5*sin(j*712.3)),v=sat(p*(.94+.41*u)),h=PI*2*j/(low()?18:52);
     const r=R*(.36+u*.88)*(1-(1-v)**3);
     at(0,0,h);ctx.globalAlpha=k*(1-v*.55);
     poly(j%4?'#75d7ffce':'#f3ffff',null,0,r*(.66+v*.31),0,r,-3*k,r+R*.08*k,0,r,3*k);
     if(j%5===0)flare(r,0,11*k,pale);end()
   }
   for(let j=0;j<2;j++){
     const a=sat(f*2.6-j*.18),d=R*(1-(1-a)**3);
     if(a===0||a===1)continue;
     ctx.save();ctx.globalAlpha*=1-a;
     ribbon(85,v=>{const h=T*v,w=d*(1+.04*cos(9*h+j)+.024*sin(15*h-f*7));return [cos(h)*w,sin(h)*w,2.8+1.7*sin(h*19),cos(h),sin(h)]},j?'#e1ffff':'#3298ff',pale,1.2);end()
   }
   end()
 }
 // El centro de cada corte transversal coincide con el volumen de daño.
 function launch(second=false){
   const q=P,a=q.angle;
   if(!second)NV.zone('visual',q.x,q.y,92,.88,{a,follow:true,art:'drawBow',col:blue});
   NV.after(second?1.52:.88,()=>{
     const r=second?62:71;
     NV.zone('field',P.x+cos(a)*42,P.y+sin(a)*42,r,3.35,{art:'dragons',a,col:blue,dps:second?60:80,dragonSpeed:350});
     sfx('dragones')
   })
 }
 function extent(z){return min(350,max(0,z.t*z.dragonSpeed-45),max(0,(z.life-z.t)*490))}
 function inWyrm(z,e){
   const dx=e.x-z.x,dy=e.y-z.y,u=dx*cos(z.a)+dy*sin(z.a),v=dy*cos(z.a)-dx*sin(z.a);
   return z.t>.12&&(u-clamp(u,-extent(z),0))**2+v*v<(z.r+e.r)**2
 }
 function bow(z){
   const k=sat(z.t/z.life);
   for(const side of [-1,1]){
     ctx.beginPath();ctx.moveTo(37,0);ctx.quadraticCurveTo(35,42*side,13,57*side);ink(night,7);ink('#95d4ff',3);
     line('#abeaff',1.8,13,57*side,8-42*k,0)
   }
   line(pale,3,8-42*k,0,85-38*k,0);poly(blue,night,1,93-38*k,0,76-38*k,6,76-38*k,-6);
   glow(76-38*k,0,9+25*k,blue);
   for(const side of [-1,1]){
     ctx.save();ctx.scale(1,side);ctx.globalAlpha*=k*k;
     ribbon(15,u=>[10-27*k+u*52,3+sin(u*PI)*k*(12+4*cos(game.t*16+side))+4*(1-u),2.9*sin(u*PI)],side>0?blue:'#497dff',pale,.8);end()
   }
 }
 function dragons(z){
   const len=extent(z),t=z.t;release(z);
   if(t<.13){line(blue,3,-40,0,12,0);poly(pale,blue,1,26,0,10,5,10,-5);return}
   const n=low()?20:48,h=len/n,phase=t*6.7;
   const emerge=sat((t-.12)/.32),bloom=emerge*emerge*(3-2*emerge);
   const body=(j,k)=>{const a=j*h*.027+phase+k*PI;return [-j*h,sin(a)*37*bloom*sat((len-j*h+24)/65),cos(a),a]};
   const parts=[];
   for(let j=n;j>0;j--)for(let k=0;k<2;k++)parts.push([body(j,k),body(j-1,k),j,k]);
   parts.sort((p,q)=>p[0][2]-q[0][2]);
   ctx.globalAlpha=sat((z.life-t)*3.3)*sat((t-.12)*8);
   const teal='#2ed2f7',cobalt='#3875ff';
   for(const [[x,y,d],[u,v],j,k] of parts){
     const w=((13+3*d)*(1-(j/n)**3)+2)*(.15+.85*bloom),c=k?teal:cobalt;
     line('#10246f85',w*2.6,x,y,u,v);line(c,w*2,x,y,u,v);line(k?'#baffff':'#8fcaff',w*.85,x,y-w*.28,u,v-w*.28);
     if(j%2===1){const side=k?-1:1;poly(c,'#b4f7ff',1,u,v-w*.4*side,x-w,y-w*1.86*side,x,y+.4*w*side)}
   }
   for(let k=0;k<2;k++){
     const [x,y,d]=body(0,k),c=k?teal:cobalt;
     at(x+18*d,y,-cos(phase+k*PI)*.37);
     const s=(1.05+d*.16)*(.09+.91*bloom);ctx.scale(s,s);
     glow(0,0,50,c,.6);
     for(const side of [-1,1]){
       ctx.save();ctx.scale(1,side);
       poly('#2162c1','#bdffff',1.6,-16,0,-49,29,-21,17,-28,34,-3,21,5,10);
       line(pale,3,0,10,-19,26,-32,41);line(pale,2,-19,26,-34,27);
       poly(c,'#cdfaff',1.4,-20,0,-13,15,2,18,14,9,38,10,42,3,20,2,2,1);
       poly(pale,night,1,0,11,15,8,7,5);poly(pale,null,0,25,4,28,-1,31,4);
       ctx.beginPath();ctx.moveTo(32,7);ctx.bezierCurveTo(33,39,-17,16,-56,46);ink('#d8ffff',1.75);end()
     }
     end()
   }
 }
 function thunder(L,w,t,amp=1){
   const count=max(5,min(38,Math.ceil(L/16))),seed=Math.floor(t*27);
   const ys=Array.from({length:count+1},(_,i)=>i===0||i===count?0:(sin(37.13*i+seed*3.1)+.67*sin(i*7.26-seed*.62))*w);
   points([0,0]);
   for(let j=1;j<=count;j++)ctx.lineTo(j*L/count,ys[j]);
   ink('#ffad173e',12*amp);ink('#ffc400',5*amp);ink('#ffffcf',1.9*amp);
   if(!low())for(let j=2;j<count;j+=4){
     const x=j*L/count,y=ys[j],v=(y<0?-1:1)*w;
     line('#ffed62',1.6,x,y,x+10,y+v*1.3,x+4,y+v*1.5,x+29,y+v*2.8)
   }
   glow(L,0,20*amp,gold,.75)
 }
 function zone(z,cx,cy){
   if(z.fx!=='nv')return false;
   const x=z.x-cx,y=z.y-cy;
   if(z.art==='impactCone'){pressure(z,x,y);return true}
   if(z.art==='dragons'||z.art==='drawBow'||z.k==='beam'&&source(z)==='ghidorah'){
     at(x,y,z.a);
     if(z.art==='dragons')dragons(z);
     else if(z.art==='drawBow')bow(z);
     else{ctx.globalAlpha=sat(3*(1-z.t/z.life));thunder(z.len,z.r*1.3,z.t+z.seed)}
     end();return true
   }
   return false
 }
 function flight(q,ult){
   if(q.flightBuzz)return;
   const a=q.angle,L=NV.wallLen(q.x,q.y,a,ult?300:340);
   q.flightBuzz={t:0,d:ult?1.8:.61,a,x:q.x,y:q.y,L,ult};
   q.fireCd=max(q.fireCd||0,ult?1.8:.61);
   sfx('aleteo');
   if(ult)NV.guard(2);
   else NV.lineHit(q.x,q.y,a,L,30,80,{kb:40})
 }
 function step(q,dt){
   const b=q.flightBuzz;if(!b)return;
   b.t+=dt;
   const u=sat(b.t/b.d),k=u*u*(3-2*u);
   q.x=clamp(b.x+cos(b.a)*b.L*k,q.r,WORLD.w-q.r);q.y=clamp(b.y+sin(b.a)*b.L*k,q.r,WORLD.h-q.r);
   q.angle=b.a;pushOutWalls(q);
   if(u>=1){q.flightBuzz=null;if(b.ult){NV.blast(q.x,q.y,200,180,{kb:60},'#22c55e');game.shake=12}}
 }
 function wings(q,x,y){
   const b=q.flightBuzz,f=sat(b.t/b.d),k=sat(min(f*6,(1-f)*6)),lift=(b.ult?64:19)*sin(f*PI);
   at(x,y);oval(0,5,29,15,'#0000004a');end();at(x,y-lift,b.a);
   for(const side of [-1,1]){
     ctx.save();ctx.scale(1,side);ctx.translate(-9,12);ctx.rotate((1-k)*1.25);
     const L=57*k+5;
     poly('#eeeefa','#252245',2,-10,0,9,0,4,L,-6,L);
     poly('#8c54ce',night,1,-10,0,-5,L,-12,L-4,-16,8);
     line('#8ddc36',4,7,3,3,L-1);
     for(let j=1;j<5;j++)line('#ee3547',3,-7,L*j/5-4,2,L*j/5);
     oval(-2,L,4,3,side===1?'#48f677':'#ff4246',night);
     line('#bcf7ffb0',1.8,-11,L,-12-37*k,L);end()
   }
   end();return lift
 }


 // Una C prestada dura lo que dura la forma. El reloj de la C normal sigue su curso.
 const modes={},timed={};
 function define(id,key,name,cd,color,action){
   modes[id]={name,cd,color,action,key};
   if(key[0]===':')timed[id]=key.slice(1)
 }
 const salvo=(n,spread,d,c,fx,f='orb',r=8)=>NV.fan(n,spread,{d,c,f,r,fx,sp:720,pierce:2});
 const wave=(r,arc,d,c,fx)=>{
   NV.cone(r,arc,d,fx);slashes.push({x:P.x,y:P.y,ang:P.angle,range:r,arc,life:.32,t:0,style:'nv',nvId:P.c.id,look:'cut',col:c,flip:1,follow:true})
 };
 const pulse=(r,d,fx,c)=>NV.blast(P.x,P.y,r,d,fx,c);
 define('sasuke',':susanoo','Corte celestial',2.45,'#cf94ff',()=>bladeAttack(P,true,132,null,true));
 define('gunter','orga','Cometa cautivo',3.65,gold,()=>{NV.shot(P.angle,{f:'orb',sp:540,d:122,boom:114,bd:74,c:gold,c2:'#d67cff',r:18,pierce:1,fx:{stun:.65}});sfx('trueno')});
 define('gohan',':bestia','Ráfaga bestial',2.9,'#dbbdff',()=>salvo(5,.58,41,'#cd95ff',{kb:16}));
 define('nezuko',':despierta','Sangre en llamas',3,'#ff84ae',()=>pulse(152,72,{burn:20,bt:3,bc:'#ff1866'},'#fc3c89'));
 define('gon',':adulto','Piedra colosal',3.2,gold,()=>smash(false,170));
 define('killua',':godspeed','Paso del rayo',2.8,blue,()=>{NV.dash(238,108,{stun:.52},blue,28);sfx('trueno')});
 define('dante',':dt','Filo infernal',2.8,'#ff4c61',()=>salvo(3,.66,65,'#ef3051',{burn:11,bt:2},'blade',13));
 define('ichigo',':bankai','Corte relámpago',2.7,'#ff486a',()=>NV.dash(220,115,{kb:24},'#f9305d',41));
 define('sanji',':jambe','Patada ardiente',2.8,blue,()=>wave(154,2.4,102,blue,{burn:16,bt:2,bc:'#5abbff'}));
 define('maki',':zenin','Filo del alma',2.9,'#63efa1',()=>wave(181,1.74,143,'#59f9ac',{weak:2}));
 define('giorno',':requiem','Retorno a cero',3.8,gold,()=>{NV.guard(.8);pulse(168,72,{stun:1.05},gold)});
 define('pantera',':wakanda','Garra cinética',3.1,'#c36eff',()=>NV.dash(205,105,{kb:38},'#b86dff',39));
 define('venom',':venom','Fauces voraces',3.1,'#bcb6d5',()=>wave(155,1.58,113,'#62468e',{leech:.06}));
 define('rocket',':plan','Espinas de Groot',3.2,'#90ef57',()=>salvo(6,1.45,35,'#9ccf56',{slow:1.1},'arrow'));
 define('winston',':furia','Golpe sísmico',3.4,'#ff8947',()=>pulse(147,92,{kb:90,stun:.4},'#ff9037'));
 define('bowser',':furia','Lluvia volcánica',3.5,'#ff8834',()=>salvo(5,1.3,48,'#ff5a14',{burn:13,bt:2},'fire',13));
 define('lucario',':mega','Pulso aural',3,blue,()=>NV.beam(P.angle,554,20,140,{kb:40},blue,.28));
 define('marceline',':monstruo','Grito vampírico',3,'#f35272',()=>pulse(176,82,{leech:.04,weak:2},'#f1306e'));
 define('patricio',':wumbo','Pisotón Wumbo',3.4,'#ff96c0',()=>pulse(191,110,{stun:.55,kb:61},'#ff7cb2'));
 define('korra',':avatar','Frente elemental',3.3,blue,()=>{for(const [i,c] of [blue,'#ff6528','#dcaa56',pale].entries())NV.shot(P.angle+(i-1.5)*.24,{d:49,c,r:14,pierce:3,fx:[{freeze:.42},{burn:12,bt:2},{stun:.52},{kb:72}][i]})});
 define('aang','avatar','Esfera de aire',3.2,'#d7faff',()=>{NV.guard(.65);pulse(178,88,{kb:92},'#a1f2ff')});
 define('guerrero','transform','Destello de ki',3.9,gold,()=>salvo(5,.57,37,gold,{kb:13}));
 define('broly','lssj','Aplastamiento',3.8,'#a4ff36',()=>{NV.dash(170,82,{kb:46},'#89f626',54);pulse(108,69,{kb:54},'#92e827')});
 define('centella','superForm','Cometa dorado',2.6,gold,()=>NV.dash(280,124,{kb:42},gold,38));
 define('boxeador','curse','Desmantelar',4,'#fa4562',()=>salvo(3,.39,57,'#ff4364',{kb:11},'blade',14));
 define('capitan','titan','Rugido titán',4.2,gold,()=>pulse(211,82,{stun:1.05,kb:48},'#fdcc76'));
 define('mecamaru','megaMech','Salva absoluta',4,'#fe9557',()=>salvo(6,1,39,'#ff9856',{kb:14},'fire',10));
 define('omni','alienX','Reescribir',4.4,'#e3edff',()=>pulse(238,120,{stun:.94},'#99c9ff'));
 define('sonrisa','trueForm','Pesadilla',3.2,'#ff4962',()=>pulse(180,92,{weak:2.4,slow:1.2},'#cc1233'));
 define('lobo','moon','Zarpazo lunar',3,'#d5aafa',()=>wave(169,2.1,129,'#d9baff',{leech:.04}));
 define('perrito','giant','Puño elástico',3,gold,()=>{slashes.push({o:P,x:P.x,y:P.y,ang:P.angle,range:298,arc:.32,t:0,life:.31,style:'stretch',flip:1,follow:true});NV.cone(298,.36,124,{kb:76})});
 define('triplet','giant','Golpe de madera',3.6,'#ffd392',()=>wave(204,1.33,128,'#fcd177',{stun:.49,kb:55}));
 function mode(q){
   if(!q||!q.c||q.dead||q.fusKind)return;
   const id=q.c.id,m=modes[id];
   if(!m)return;
   const active=timed[id]?q.ktF===timed[id]&&q.ktFT>0:id==='aang'?q.avatar?.t>0:q[m.key]>0;
   return active?m:null
 }
 function cd(q){return max(0,(q.formReady||0)-game.t)}
 function second(){
   const m=mode(P);if(!m)return false;
   if(cd(P)>0){addText(P.x,P.y-53,Math.ceil(cd(P))+' s','#bec6d8',13,true,.45);return true}
   P.formReady=game.t+m.cd*(P.cdMult||1);P.formCast=game.t;P.formAngle=P.angle;
   m.action();addText(P.x,P.y-66,m.name,m.color,15,true,.69);return true
 }
 function susanoo(q,x,y){
   const t=game.t,p=low()?1:sat((q.ktFM-q.ktFT)*3.3),f=sat((.83-q.ktFT)*2.6),k=.51+p*.49;
   const a=q.angle,dir=cos(a)<0?-1:1;
   at(x,y);oval(1,17,50*k,15*k,'#08061972');ctx.scale(k,k);ctx.translate(0,-14+sin(t*3)*2);
   const v=grad('#a46fff','#362073',-75,5),h='#cab1ff',edge='#230947',gem='#efe1ff';
   function plate(...pts){poly(v,edge,2.8,...pts);ink(h,1.08)}
   for(let j of [-1,1]){
     ctx.save();ctx.scale(j,1);
     for(let i=0;i<5;i++){
       at(21,-32+i*5,-.31+.21*i+sin(t*3)*.045);
       poly(grad('#8e58ee','#422875',-30,4),edge,2,0,9,21,-24,67-i*4,-38,46,-15,56,-17,18,8);
       line('#c496ff',1.8,0,9,22,-23,67-i*4,-38);end()
     }
     plate(0,0,19,-6,32,28,12,30,5,21);
     plate(9,24,28,22,32,39,7,37);
     plate(12,-34,36,-42,54,-8,47,5,32,8,18,-7);
     end()
   }
   plate(-29,-38,0,-49,29,-38,21,0,0,17,-21,0);
   for(const side of [-1,1]){
     ctx.save();ctx.scale(side,1);
     for(let j=0;j<4;j++){
       at(0,-29+9*j);plate(0,4,26,-6,24,3,2,13);line('#b9a2ff',1,5,6,20,0);end()
     }
     plate(13,-37,37,-50,58,-26,45,-29,54,-14,19,-22);
     poly('#e5d7ff',null,0,20,-32,37,-45,49,-32,38,-37);
     end()
   }
   at(3*cos(a),-44+sin(a)*3);ctx.scale(dir,1);
   plate(-26,-6,-20,-26,0,-34,23,-25,27,-4,18,17,1,29,-17,14);
   poly('#251040',night,2,-19,-10,0,-4,20,-10,14,10,1,20,-13,9);
   for(let j of [-1,1]){
     ctx.save();ctx.scale(j,1);
     plate(0,-13,25,-25,39,-47,34,-18,14,-9,4,-3);
     poly('#fcf8ff','#ec75ff',1,3,0,19,-6,13,2,7,3);
     plate(20,-3,27,9,8,22,6,13,15,7);
     poly(gem,edge,.8,4,8,10,9,8,17);end()
   }
   plate(0,-43,6,-23,1,-7,-5,-22);end();
   for(const j of [-1,1]){
     if(j===dir&&!f)continue;
     ctx.save();ctx.scale(j,1);at(38,0,-.24);plate(-12,-16,10,-16,13,3,6,15,-9,12);
     for(let u=-1;u<=1;u++)line(h,1.5,u*6,-1,u*6,10);end();end()
   }
   end();
   if(f>0){
     at(x,y,a);
     ctx.globalAlpha=f;ctx.beginPath();ctx.moveTo(15,-108);ctx.quadraticCurveTo(132,0,15,108);ink(edge,12);ink('#bc77fe',8);ink(pale,2);
     line(h,2,15,-108,-31*f,0,15,108);line(pale,4,-31*f,0,134,0);poly('#ebbaff',pale,2,143,0,111,12,120,0,111,-12);
     glow(133,0,31,'#af5fff');end()
   }
   if(f<1){ctx.save();ctx.globalAlpha*=1-f;sword(q,x,y,a,f,dir);end()}
 }


 const sizes={lfg2:1.04,lfg3:1.21,lfg4:1.86,lfg5:1.33};
 const scale={gohan:1.19,nezuko:1.21,gon:1.52,killua:1.08,dante:1.29,ichigo:1.11,sanji:1.11,maki:1.1,giorno:1.19,pantera:1.13,venom:1.48,rocket:1.12,winston:1.46,bowser:1.37,lucario:1.27,patricio:1.26,korra:1.13,aang:1.13};
 function size(c,q){
   if(!q)return 1;
   let k=sizes[c.skin]||(c.id==='bowser'?1.31:1);
   if(mode(q))k*=scale[c.id]||1;
   if(c.id==='freezer')k*=[1,1.31,1.38,1.07,1.13][q.fzF||0]||1;
   if(c.id==='allmight')k*=q.ktM>0?1.18:.91;
   return k
 }
 function shape(q,x,y,a,front){
   if(!q||!q.c)return;
   const id=q.c.id,m=mode(q),evolve=id==='freezer'&&q.fzF>0;
   if(!m&&!evolve)return;
   const h=m?.color||gold,sc=size(q.c,q),t=game.t,fur=id==='bowser'||id==='dante'||id==='venom';
   at(x,y,a);ctx.scale(sc,sc);
   const hair={guerrero:gold,broly:'#93f337',killua:'#e4ffff',gohan:'#e1daff',gon:'#18172b',centella:gold};
   if(!front){
     if(id==='dante'){
       for(const j of [-1,1]){
         ctx.save();ctx.scale(1,j);ctx.rotate(.09*sin(t*9));
         poly(grad('#2c172d','#bc1449',6,58),night,2,-4,4,-3,26,-18,47,-61,62,-41,39,-56,30,-32,23,-42,10);
         line('#ff5581',2,-13,15,-18,45,-43,38);line('#b5548c',2,-18,45,-32,23);end()
       }
     }
     if(id==='ichigo'||id==='maki'){
       const v=sin(t*6)*4;
       poly('#101628',night,2.1,3,-23,-43,-32+v,-32,-14,-56,v,-31,10,-49,24+v,6,20);
       line(pale,2,-6,-12,-29,-14,-43,-25+v)
     }
     if(id==='rocket')for(let j of [-1,1]){line('#381f19',13,-9,3,2,27*j,20,36*j,32,31*j);line('#a86932',9,-9,3,2,27*j,20,36*j,32,31*j);oval(17,34*j,10,5,'#81ce4e',night)}
     if(id==='lucario'||id==='pantera')for(let j of [-1,1])for(let i=0;i<2;i++)poly(id==='lucario'?'#243348':'#443569',night,2,-5,11*j,-39-i*10,j*(15+i*8+sin(t*6+i)*5),-14,j*4);
     if(id==='venom')for(let j of [-1,1])for(let i=0;i<2;i++){
       ctx.beginPath();ctx.moveTo(-7,0);ctx.bezierCurveTo(-55,18*j,15,j*(49+i*9),-53,j*(22+14*i+sin(t*5)*9));ink('#110c25',7);ink('#796891',1.8)
     }
     if(id==='korra'||id==='aang')for(let i=0;i<4;i++){const b=i*T/4+t*2.7;at(0,0,b);oval(30,0,6,10,[blue,pale,'#ee6320','#bd8554'][i],night,1.5);end()}
   }else{
     if(hair[id]){
       const top=hair[id],w=id==='gon'?66:id==='gohan'?44:31;
       const n=id==='centella'?3:7;
       for(let i=0;i<n;i++){
         const v=(i-(n-1)*.5)*3.9;
         poly(grad(top,shadeColor(top,-.38),v-4,v+5),night,1.45,-1,v-5,-w+abs(v)*1.25,2.02*v+sin(t*5+i)*2,-14,v+4,0,v+5);
         line('#ffffff83',1,-6,v-3,-w*.61+abs(v)*.75,v*1.6)
       }
     }
     if(fur||id==='nezuko'||id==='lucario'||id==='pantera'||id==='winston'||id==='boxeador'||id==='giorno'||id==='aang'||id==='korra'||id==='lobo'){
       for(let j of [-1,1]){
         ctx.save();ctx.scale(1,j);
         if(fur&&id!=='venom'||id==='nezuko'&&j===1)poly('#ffdeae',night,1.5,-4,10,3,18,1,29,-8,18);
         if(id==='lucario')poly('#f0e2bb',night,1,6,16,19,24,1,22);
         if(id==='pantera')line('#cf8fff',2,-14,12,1,17,7,10,-2,7);
         if(id==='boxeador'){line(night,2,-2,11,5,12,11,9);line(night,1,5,6,8,7)}
         if(id==='nezuko'||id==='maki')line('#922244',1.5,-4,11,0,15,7,12);
         if(id==='lobo')poly(pale,night,1,11,8,27,6,13,4);
         if(id==='giorno')poly('#ffcb2f','#55205d',1.5,-13,0,-13,14,2,12,-2,4);
         if(id==='winston')poly('#953223',night,1.6,-14,12,-13,23,10,25,5,17);
         if(id==='bowser')poly('#ed390b','#5b150e',1,-3,6,-18,14,-28,11,-17,9,-35,3,-4,2);
         if(id==='venom')poly(pale,night,1,13,3,0,14,-11,15,0,6);
         else{oval(9,6,4.7,1.85,id==='aang'||id==='korra'?pale:h,night,.9,-.35);glow(9,6,6,h,.64)}
         end()
       }
     }
     if(id==='ichigo')line('#eeeaff',2,-5,16,15,19,52,15);
     if(id==='maki')line('#853338',2,1,-11,4,0,-2,12);
     if(id==='aang')poly(pale,null,0,-14,-2,-4,-2,-4,-5,3,0,-4,5,-4,2,-14,2);
     if(id==='sanji')for(let j=0;j<4;j++)poly(j%2?'#b8ffff':'#1c9dff',null,0,6,13,-21-j*4,24+sin(t*12+j)*5,10,24);
     if(evolve){
       const n=q.fzF,g=n===4?'#ffcd38':'#f7f0ff';
       for(let j of [-1,1]){
         if(n===1||n===2)poly(night,'#dddaed',1.5,-10,j*9,-(n===2?54:15),j*27,1,j*15);
         poly(g,night,1.3,-10,j*13,1,j*18,13,j*10,8,j*4);
       }
       oval(n===2?-15:-5,0,n===2?22:12,10,'#8f48c8',g,3)
     }
   }
   end()
 }
 // Se prescinde del sello de lanzamiento cuando la acción ya tiene cuerpo propio.
 const simple=new Set('tronador infinito shangchi madeline buzz ghidorah allmight hanzo'.split(' '));
 const ownUlt=new Set('magneto megumi piccolo freezer armadura espina garras genji acechador cazadora papyrus jett shrek yoda levi omniman harley junkrat bakugo trunks mikasa terminator zuko buu estrella'.split(' '));
 function quiet(id,slot){
   if(id==='leon'&&slot===2||id==='visor'||id==='cazadora'&&slot===2)return true;
   if(slot===2&&ownUlt.has(id))return true;
   return simple.has(id)||slot===3||slot===2&&!!modes[id]||id==='kaiju'&&slot===0
 }
 return {bat,claw,domain,garden,bridge,charge,breath,fallout,bladeAttack,orgalorg,comet,sound,contact,finish,wallZone,zone,launch,inWyrm,smash,step,flight,wings,fist,isPunch,jab,mode,second,cd,susanoo,shape,size,quiet,thunder,modes}
})();

