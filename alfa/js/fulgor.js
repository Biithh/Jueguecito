'use strict';
// ASEDIO · Fulgor. Sólo lectura sobre la simulación. Todo el estado vive aquí.
// La dirección artística se expresa por personaje, con tres partituras (derecho, C, Q).
const Fulgor=(()=>{
 const art=new Map(`recluta K K OP
escopetera K B BK
mago GS B G
kaiju UA IE BEW
rockera MU MW MUV
mono K F EI
sombra Y NO OY
tinta P D XU
centella N K NW
caballerito Y OE IX
espina J U JI
chef W U FD
forjadora G S VE
titan E K KE
jardinero M F FV
cazador J I KY
acechador N X YW
guerrero U P SUW
prodigio AK K AKW
boxeador AX W OY
explorador I K I
shinobi N U NU
tronador A AV AWV
armadura K U AU
elastico K W KW
motosierra I N BI
cadena X BO B
escarcha C CH CW
hechicero OG G TG
mercenario X K DW
velocista P A TP
paladin S K EV
tahur Z D ZG
pilota K B KW
mancha R W RU
tirano I W OY
lobo W X D
demonio GB B B
topo E K EW
paragon U C KL
aracnido J JW JN
psiquico N O AVN
embaucador M K SV
cibernetico P A PA
visor X U UX
triplet W K DW
cientifico ON K NP
voltio I K AU
giro N K UN
saltarin E F DS
gloton N I DF
cazadora W BK KV
segador I Y YO
anima K X TO
infinito N W OS
respiro RU BI NR
capitan X A VB
verdugo IX U BE
huesos C U OP
karateka K BV UK
minero P K PE
taladro N I NU
caos O T AO
come W D PD
remolino F B NE
espartano C IB BE
hermano W P SW
cazaespectros A O AU
coloso E U EV
conejo O F EV
aventurero K D IF
perrito U E EW
gema F F RW
arrendajo K U MW
mapache AX K MA
omni S C SO
garras I K IX
rayo K K KU
esponja X R RN
verde E K WE
furia L U LK
sonrisa Y D O
aura V U VU
tusk Q N QN
gyro N Q UN
blaster K A KP
proyector P Z ZT
impostor O Y PA
isaac D R YE
thanos W D DSP
angel L D LV
medico I X SW
ingeniero K W KP
ritmo M U MW
escudera S K LW
bola N K KE
estrella I W DS
golem E K EV
mechakaiju A I UA
glacial C I CN
subaru T O OY
enten R U RX
claude D S SI
chatgpt N P MU
grok P X PS
gemini D F SD
copilot P A SU
perplexity H M HS
metaai D K OP
duo F P BV
vegeta W U AU
mecamaru A X VA
broly K U AVE
balatro Z D ZS
madeline K L PX
miku N M MP
peacemaker W X LK
kai B U NB
cole E K NE
jay A X NA
zane C I NC
reyhielo C D CVN
gunter D C SO
lich YO V BEY
tron P I PK
dio I V TO
josuke K U EW
doraemon O P OD
aang U N RUN
frieren F U FS
gambito I Z ZX
shangchi O Y YU
genji I X IU
joker Y X XI
doom G K AV
mrbeast P D ZD
bakugo B W NBE
piccolo U K SV
deepseek R W NR
siri T G MS
alexa W D OG
gatobotas J I OY
medusa C N CE
anubis G Y VG
alicia D T ZT
wukong N V KD
zeus A H AV
orfeo M U MS
atlas_0 H G HW
atlas_1 R N RW
atlas_2 Y G OY
atlas_3 I S OS
atlas_4 D B BV
atlas_5 X K DS
atlas_6 Y S LS
atlas_7 D H FL
gohan U A UA
freezer I N OB
cell Y H VW
trunks B I IL
buu D U VW
sasuke AK Y AV
kakashi A X ON
itachi B L OT
madara BK H BE
zoro I N IX
sanji B K BA
ace B S BO
megumi Y D YN
nobara K I AX
yuta W F YO
toji X N IK
maki I X VE
zenitsu AK W AI
rengoku BI B BIK
inosuke X S IN
nezuko B P BF
todoroki C B CB
allmight K V NK
ichigo I Y YX
levi X N IN
mikasa A U AI
saitama K E KW
genos BU K BK
gon D J AV
killua A I AN
giorno K F TG
joseph A J KX
power E I BR
jinwoo O N YV
yor X F FI
fern U H SV
pantera W K AX
bruja G N OP
loki N O GS
venom Y J YW
rocket O F PH
tormenta R N AR
magneto I H EV
ghostrider J B OB
moonknight X N OS
omniman K E KW
wonder X J VA
flash AK N AT
aquaman R I NR
jokerdc N X YZ
harley E D ZD
cyborg U O HP
hanzo W I NU
widow G J HX
winston E H AE
kiriko F P LG
junkrat E G NB
jinx P A BK
vi K W KE
luigi E N OY
bowser E B VB
dk K N EW
pikachu A K AVW
lucario U G UV
mewtwo N P ON
knuckles E L CG
tails U N LK
spyro K D BU
ratchet H P SK
jefemaestro U E HU
lara B I OG
geralt G X IN
dante X K BL
cloud X E IX
sefirot I Y OBS
chunli K N RU
raiden AK P AV
ezio N L YI
yorha U P HG
jett K N SI
leon N X BK
freddy Y M TP
papyrus G J PD
zagreus C K GS
marceline Y L YB
patricio N E VW
homer W D JL
shrek E K FR
po W N GW
stitch X N SD
buzz L I SK
zuko B A BN
toph E H IE
korra R J RUN
jack I K TI
bill G N ZOP
perry I K PV
gumball D R AW
yoda W N SG
mando B D SI
harry X J LS
gandalf V I VE
wick K X HX
terminator E K BV
neo T L PV
eleven N D YX
ghostface M Y IX
kong W I KE
ghidorah A N AVN
mothra F L LF
skibidi N M OW
nyan U D SP`.trim().split(/\s*\n\s*/).map(row=>{
   const [id,d,c,q]=row.split(' ');return [id,[d,c,q]]
 }));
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
   power:'d3082b ff713d',jinwoo:'541eea 74abff',rockera:'f339af 75ffff',lich:'55d313 e2fe78',espartano:'259dfa 8dffff',cole:'ff7a1f ffd98a'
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
   if(id==='aventurero'){if(s===2||q.grass>0&&s!==0)return ['#22b84a','#c6ff9e'];if(q.demonSword&&s!==0)return ['#e01c24','#ffab6e']}
   if(id==='respiro'&&s===1)return ['#ff5a14','#ffd04a'];   // danza de fuego: ni rastro del azul del agua
   if(id==='tusk'&&s===2)return ['#f2ac18','#ffe58a'];   // la rotación infinita es de oro
   if(id==='subaru'&&s>0)return ['#6a2bb8','#c79bff'];   // Shamak y la mano invisible son sombra, no fuego
   if(id==='caos'&&s===2)return ['#f0241c','#ffb04a'];   // el Estallido del caos es rojo
   if(id==='madeline'&&s===2)return ['#7a2ff0','#c79aff'];   // la ulti es de Badeline: violeta
   if(id==='madeline'&&s===1)return ['#ff8a2c','#ffd9a0'];   // la C es la pluma dorada
   if(id==='hechicero')return s===2?['#1fb35a','#b6ffcf']:['#f47a16','#ffd98a'];   // sus sellos son naranjas; el tiempo, verde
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
   if(r>46&&a>.12&&ctx.globalCompositeOperation==='screen'){const H=hondo(c);if(H){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=sat(a*.62);ctx.drawImage(rkCuerpo(H),x-r*.9,y-ry*.9,r*1.8,ry*1.8);ctx.globalCompositeOperation='lighter';a*=.75}}   // color debajo de la luz
   ctx.globalAlpha=sat(a);ctx.drawImage(b,x-r,y-ry,r*2,ry*2)
 }
 const hondo=c=>valid(c)?rkHondo([1,3,5].map(i=>parseInt(c.slice(i,i+2),16)).join(',')):null;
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
   // trazo de pincel: si está abierto se afila en las puntas; si es un aro entero, engorda por un lado y casi se pierde por el otro
   r=abs(r);h=abs(h);const full=abs(end-start)>=T-.01,n=clamp(Math.round((r+h)*abs(end-start)/(few?34:18)),few?20:28,few?30:52),C=cos(rot),S=sin(rot),W=i=>{const u=i/n;return w*(full?.12+1.05*sin(PI*u)**2:1.25*sin(PI*u)**.7)};
   ctx.beginPath();
   for(const s of [1,-1])for(let k=0;k<=n;k++){const i=s>0?k:n-k,b=start+(end-start)*i/n+(full?-2.2:0),z=s*W(i)/2,X=cos(b)*(r+z),Y=sin(b)*(h+z);ctx[s>0&&!k?'moveTo':'lineTo'](x+X*C-Y*S,y+X*S+Y*C)}
   ctx.closePath();fill(c,o)
 }
 // Rayo por octavas: una curva amplia, quiebros medianos y nervio fino. Con un único sorteo por punto salía un zigzag de sierra.
 function bolt(x,y,u,v,k,c,o,m=10,b=0){
   const dx=u-x,dy=v-y,L=hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,P=[x,y],n=clamp(Math.round(L/(few?20:11)),4,few?16:42),A=min(b||L*.12,L*.42);
   const oct=(f,z,s)=>{const q=f*z,i=Math.floor(q),w=q-i;return (seed(i+s)*(1-w)+seed(i+1+s)*w-.5)};
   for(let i=1;i<=n;i++){
     const f=i/n,e=i===n?0:sin(PI*f)**.55*A,j=e*(oct(f,3,k+3)*.95+oct(f,8,k*3+17)*.42+oct(f,n*.72,k*7+41)*.24);
     P.push(x+dx*f+nx*j,y+dy*f+ny*j)
   }
   ctx.save();ctx.lineJoin=ctx.lineCap='round';
   path(P);pen(c,15,o*.09);pen(c,7.5,o*.2);pen(c,3.6,o*.75);
   const mid=(n>>1)*2;path(P.slice(0,mid+2));pen(white,2,o);path(P.slice(mid));pen(white,1.3,o);
   for(let i=0,N=few?1:min(7,2+(n>>3));i<N;i++){
     const s=1+Math.floor(seed(k+i*13)*(n-2));let X=P[s*2],Y=P[s*2+1],h=Math.atan2(dy,dx)+(i%2?1:-1)*(.45+seed(k+i)*.7),l=L*(.05+.1*seed(k+i+5));const Q=[X,Y];
     for(let q=0;q<5;q++){h+=(seed(k*3+i*11+q)-.5)*1.3;X+=cos(h)*l*.4;Y+=sin(h)*l*.4;l*=.86;Q.push(X,Y)}
     path(Q);pen(c,4,o*.16);pen(c,1.7,o*.6);pen(white,.7,o*.85)
   }
   ctx.restore()
 }
 // Trazos de grosor variable, con filo de luz retirándose por la cola.
 function fan(a,span,c){   // color que nace transparente en la cola y se enciende hacia el filo
   if(!ctx.createConicGradient||abs(span)>6.2)return null;
   const g=ctx.createConicGradient(span>0?a:a+span,0,0),q=abs(span)/T,C=valid(c)&&c.length===7?c:null;
   if(!C)return null;
   const S=span>0?[[0,'00'],[.35,'48'],[.8,'d0'],[1,'ff']]:[[0,'ff'],[.2,'d0'],[.65,'48'],[1,'00']];
   for(const [k,h] of S)g.addColorStop(k*q,C+h);
   g.addColorStop(min(1,q+.002),C+(span>0?'ff':'00'));if(q<.95)g.addColorStop(min(1,q+.04),C+'00');
   return g
 }
 function ribbon(a,r,span,w,c,o,spin=0){
   const g=fan(a,span,c),hw=fan(a,span,white),N=26,W=w*1.35;
   const edge=(k,lo)=>{const f=k/N,h=a+span*f,l=r+f*spin-(lo?sin(PI*f**1.7)*W*lo:0);ctx.lineTo(l*cos(h),l*sin(h))};
   ctx.beginPath();for(let i=0;i<=N;i++)edge(i,0);
   pen(g||c,w*1.6,o*.13);pen(g||c,w*.65,o*.22);
   for(let i=N;i>=0;i--)edge(i,1);fill(g||c,.8*o);
   ctx.beginPath();for(let i=6;i<=N;i++)edge(i,0);for(let i=N;i>=6;i--)edge(i,.3);fill(hw||white,.85*o)
 }
 function piece(k,x,y,L,rot,o,i=0){   // hielo y piedra modelados en Blender (img/arte/fx-trozos.webp)
   if(k==='drusa'){   // penacho de cristales (arte/enseres.py, hoja hielo): cuatro celdas de 260x160
     const H=artGet('fx-hielo');if(H){const q=H.naturalWidth/520,z=L/200,was=ctx.globalCompositeOperation;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=sat(o);if(i%2)ctx.scale(1,-1);ctx.drawImage(H,(i&1)*260*q,(i>>1&1)*160*q,260*q,160*q,-130*z,-80*z,260*z,160*z);ctx.restore();ctx.globalCompositeOperation=was;return true}k='hielo'}
   const im=artGet('fx-trozos');if(!im)return false;
   const q=im.naturalWidth/1040,[sx,sy,s,b]=k==='roca'?[[200,60],[270,50],[340,46],[410,36],[480,60]].map(v=>[v[0],320,v[1],v[1]*.8])[i%5]:k==='corona'?[395,130,230,190]:[[685,320,66,54],[745,320,60,46],[805,320,54,42]][i%3],z=L/b;
   const was=ctx.globalCompositeOperation;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalCompositeOperation='source-over';if(k==='roca'){o=sat(o*2.6);ctx.save();ctx.rotate(-rot);ctx.globalAlpha=o*.5;ctx.drawImage(cdSoft('0,0,0'),-L*.62+L*.12,-L*.5+L*.2,L*1.3,L*1.1);ctx.restore()}ctx.globalAlpha=sat(o);
   ctx.drawImage(im,(sx-s/2)*q,(sy-s/2)*q,s*q,s*q,-s*z/2,-s*z/2,s*z,s*z);ctx.restore();ctx.globalCompositeOperation=was;return true
 }
 let round=null,events=[],impacts=[],last=new WeakMap(),tracks=new WeakMap(),remotes=new WeakMap(),few=false,quota=0,light=0;
 let pasa=false;const BAJA_UL=new Set('rayo come madeline cibernetico remolino esponja saltarin mercenario velocista cazadora shinobi explorador mago espina mapache segador aventurero bola'.split(' '));   // ultis que sin su motivo casi no se ven: en baja lo conservan en versión ligera
 const enBaja=id=>EF_FRENTE[id]||BAJA_UL.has(id);
 function enabled(){return (pasa||OPT.fx!=='bajo')&&!reduce.matches&&!!game&&!(typeof Taller!=='undefined'&&Taller.original)}
 function baja(){return OPT.fx==='bajo'&&!reduce.matches&&!!game&&!(typeof Taller!=='undefined'&&Taller.original)}   // calidad baja: de todo Fulgor solo queda el frente de fuego de las ultis, que cuesta 15 estampas
 function sync(){
   if(game!==round){
     round=game;events=[];impacts=[];last=new WeakMap();tracks=new WeakMap();remotes=new WeakMap()
   }
 }
 const SOLO=new Set(['umbrarca','reybestias']);   // todos sus efectos son propios (164 y 165)
 const PROPIA_C=new Set(['escopetera','mago','medico']);   // su C ya enseña lo que lanza y de dónde sale (169-piezas.js): las llamas genéricas parecían otro disparo que nacía del cuerpo
 const PROPIA=new Set(['lobo','cibernetico','psiquico','come','rockera','medico','escopetera','chef','garras','thanos','remolino','embaucador']);   // su primera habilidad ya tiene escena propia (162-alardes.js): el motivo genérico la ensuciaba
 const id2=q=>q.c.id==='mago'||q.c.id==='medico';   // su sello se abre donde cae el meteorito (efSelloCae), no a sus pies
 function cast(q,s){
   if(s===2&&q?.c&&!q.dead)ftClaro(q);   // las copas de los árboles se apartan de la definitiva
   if(!q?.c||q.dead||SOLO.has(q.c.id)||t3Mio(q)||s===3&&q.c.id==='rockera'||(s===0&&PROPIA.has(q.c.id)||s===1&&PROPIA_C.has(q.c.id)||s===2&&id2(q))&&!q.c.skin||!enabled()&&!(baja()&&s===2&&enBaja(q.c.id)))return;
   sync();
   const id=q.c.id,a=q.angle||0,t=game.t,k=id==='explorador'&&s===2&&!q.skin?'':art.get(id)?.[s]||'';
   const p=palette(q,s); if(s===1)q._fcC=game.t;
   let score=k;
   if(id==='kaiju'&&s===2&&q.gz==='mv')score='EW';
   if(id==='kaiju'&&s===2&&q.gz==='shin')score='YAV';
   if(id==='kaiju'&&s===2&&q.gz==='m1')score='FNU';
   if(s===2&&q.evoUlt&&q.ultAlt===1)score='GS';
   const salt=(id.charCodeAt(0)*13+id.length*7+id.charCodeAt(id.length-1)+s*8)%113;
   const life=id==="zoro"&&s===2?2.16:[.76,.68,1.43,.235][s];
   const r=[98,84,188,32][s]*(.94+seed(salt)*.16);
   if(!score)return;
   if(events.length>=36)events.splice(max(0,events.findIndex(e=>e.s===3)),1);
   events.push({q,x:q.x,y:q.y,a,t,s,id,score,p,salt,life,r})
 }
 const MOJA={tinta:'#28408f',mancha:'#19c3e0'};   // quien pega con líquido no saca chispas: salpica
 const t0=q=>q._fcC!==undefined&&game.t>=q._fcC&&game.t-q._fcC<1.6;   // tajos de la C aún en vuelo: el impacto lleva su color
 function hit(q,e,d,crit){
   if(!enabled()||!q?.c||t3Mio(q)||!(d>0)||abs(e.x-cam.x-VW/2)>VW/2+60||abs(e.y-cam.y-VH/2)>VH/2+60)return;
   sync();
   if(last.get(e)>game.t)return;
   last.set(e,game.t+(few?.16:.085));
   let n=0;for(const i of impacts)if(game.t-i.t<.24&&game.t>=i.t&&(i.x-e.x)**2+(i.y-e.y)**2<72*72)n++;   // varios golpes juntos en el mismo sitio son un estallido, no diez: los demás se hacen pequeños o ni salen
   if(n>=4&&!crit||n>=7)return;const am=(1/(1+.24*n))*((q.x-e.x)**2+(q.y-e.y)**2<(q.r+e.r+34)**2?.74:1);   // y pegado a quien pega, más pequeño: que no lo tape
   if(impacts.length>=(few?18:48))impacts.shift();
   impacts.push({t:game.t,x:e.x,y:e.y,a:Math.atan2(e.y-q.y,e.x-q.x),r:min(56,15+sqrt(d)*1.8)*(crit?1.32:1)*am,p:palette(q,q.c.id==='respiro'&&t0(q)?1:undefined),crit,mo:MOJA[q.c.id],life:crit||MOJA[q.c.id]?.43:.31})
 }
 function begin(){
   quota=0;light=0;sync();
   few=!!autoFew||OPT.fx!=='alto'||MOBILE;
   if(!enabled()){impacts.length=0;if(!baja()){events.length=0;return}events=events.filter(e=>e.s===2&&enBaja(e.id))}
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
 function shock(r,f,c,o){
   if(f<=0||f>=1)return;
   const d=(1-(1-f)**2.8)*r;
   oval(0,0,d,d,0,c,(1-f)*13,o*.23);
   oval(0,0,d,d,0,white,(1-f)*2,o*.65);
   for(let i=0;i<4;i++)ribbon(i*PI/2+f,d*.975,1.16,7*(1-f),c,o*.71,-d*.06)
 }
 // Motivos en coordenadas de mundo. f es el tiempo local normalizado de la capa.
 const tonos=new Map(),TONO_UL={todoroki:'fuego',capitan:'fuego',espartano:'fuego'};
 function tonoLL(col){   // qué llama le toca a un color (los tonos de EF_LL)
   let v=tonos.get(col);if(v)return v;const [r,g,b]=efRGB(col).split(',').map(Number),M=max(r,g,b),m=min(r,g,b),d=M-m;
   if(d<46)v='fantasma';else{const H=(M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4)*60;v=H<14||H>348?'sangre':H<66?'fuego':H<165?'verde':H<252?'azul':H<298?'morado':'rosa'}
   tonos.set(col,v);return v
 }
 const LUZ_DE=new Map(),luzDe=c=>{let v=LUZ_DE.get(c);if(!v){const m=efRGB(c).split(',').map(n=>Math.round(+n+(255-n)*.72));LUZ_DE.set(c,v=`rgb(${m})`)}return v};   // el mismo color, casi blanco: plumas iluminadas
 function motif(kind,e,f,o){
   if(f<=0||f>=1)return;
   const {id,s,a,salt:k}=e,ult=s===2,[c,h]=e.p,r=e.r,d=1-(1-f)**3,v=r*(.22+.78*d),n=ult?9:6;
   const theta=k*.17+f*1.35;
   const frost=id==='todoroki'?'#65d6ff':c,fire=id==='todoroki'?'#ff3b0d':c;
   let j,x,y,z,b,l,w,t;
   switch(kind){
   case 'A': // descargas bifurcadas
     for(let i=0;i<(ult?6:3);i++){
       b=a+(i===0?0:(i%2?1:-1)*Math.ceil(i/2)*(ult?1.06:.68));
       l=v*(.75+.42*seed(i+k));x=cos(b)*l;y=sin(b)*l;
       j=Math.floor(f*15)+i*71;
       bolt(17*cos(b),17*sin(b),x,y,j,c,o,12,l*.24);
       if(!few)bolt(x*.51,y*.51,x*.72-y*.29,y*.72+x*.29,j+21,h,o*.65,5,l*.11);
       star(x,y,r*.084,h,o,b)
     }
     if(ult||id==='tronador'||id==='killua')bolt(30,-r*2.35,0,0,Math.floor(15*f),h,o*(1-f),19,r*.5);
     break;
   case 'B': // lenguas de plasma con corazón caliente
     if(efLengua(ctx,'fuego',0,0,1,0,0,0)){   // llamas de verdad (fx-llama) en el tono del personaje, que salen lamiendo hacia fuera, y ascuas que se les escapan
       const tono=TONO_UL[id]||tonoLL(c),aro=ult&&efFrente(ctx,tono,0,0,r*1.12,sat(f*1.25),e.t+k*.1,min(1,o*2.6),id,Math.floor(k),few,a),N=aro?0:ult?(few?12:24):few?5:9;ctx.save();ctx.globalCompositeOperation='source-over';
       for(let i=0;i<N;i++){
         b=ult?i*T/N+seed(k+i)*.16:a+(i-(N-1)/2)*1.7/N+(seed(i+k)-.5)*.1;t=sat(f*1.7-seed(k+i)*.16);if(t<=0||t>=1)continue;
         w=16+r*(ult?.5:.62)*(1-(1-t)**2.4)*(.9+.2*seed(i+k+9));const L=r*(ult?.4:.62)*(.72+.5*seed(i+k+5))*sin(PI*(.18+.82*t))**.7;
         efLengua(ctx,tono,cos(b)*w,sin(b)*w,L,b+sin(t*6+i*2)*.16,e.t+f*1.6+i*.31,min(1,o*2.4)*(1-t)**.6,i&1)
       }
       ctx.globalCompositeOperation='lighter';
       if(!few)for(let i=0;i<(ult?26:14);i++){const u=sat(f*1.35-seed(i+k)*.3);if(u<=0||u>=1)continue;b=ult?i*2.4:a+(seed(i*3+k)-.5)*1.9;w=24+r*(.5+.9*seed(i+3))*(1-(1-u)**2);z=(1.6+2.6*seed(i+8))*(1-u);ctx.globalAlpha=min(1,o*2.4);const X=cos(b)*w,Y=sin(b)*w-u*10,D=b+(seed(i+5)-.5)*.9,l=z*(3.4+4*(1-u)),dx=cos(D),dy=sin(D);for(const[q,c]of[[1,i%3?h:'#ffb340'],[.5,'#fff3c4']]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(X+dx*z*1.5*q,Y+dy*z*1.5*q);ctx.quadraticCurveTo(X-dy*z*q*.9,Y+dx*z*q*.9,X-dx*l*q,Y-dy*l*q);ctx.quadraticCurveTo(X+dy*z*q*.9,Y-dx*z*q*.9,X+dx*z*1.5*q,Y+dy*z*1.5*q);ctx.fill()}}
       ctx.restore();break
     }
     for(let i=0;i<(ult?17:10);i++){
       b=ult?i*T/17+f*.42:a+(i-4.5)*.24;
       if(id==='todoroki')b=PI*(i/17-.5);
       t=frac(f*1.35+seed(k+i)*.44);l=r*(.62+seed(i+k)*.6);w=l*(1-t)*.15;
       at(0,0,b);ctx.translate(14+t*l*.71,0);
       for(let m=0;m<2;m++){
         const L=l*(.51-t*.41)*(m?.64:1),u=w*(m?.45:1),g=sin(theta+i*2+f*6)*L*.5;
         ctx.beginPath();ctx.moveTo(-u,0);ctx.bezierCurveTo(0,-2*u,L*.56,g+u,L,g-u);
         ctx.bezierCurveTo(L*.62,g+u*1.8,L*.45,u*2,-u,0);fill(m?'#ffda56':fire,o*(1-t)*.93)
       }
       glow(0,0,w*2.9,fire,o*.54);ctx.restore()
     }break;
   case 'C': // hielo facetado con reflejo y ramificación de escarcha
     if(id==='huesos'){for(let i=0;i<(ult?16:9);i++){b=i*T/(ult?16:9)+k;t=sat(f*3.2-seed(i+k)*.6)*sat((1-f)*4);l=r*(.26+seed(i+8)*.22)*t;if(l<26)continue;at(0,0,b);ctx.translate(v*(.4+.14*seed(i)),0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=sat(o*2.4);snBone(0,0,l,5+2*seed(i+3),'#f8fafc','#0b1424');ctx.restore()}break}   // Sans: huesos que brotan, no cristales
     for(let i=0;i<(ult?16:9);i++){
       b=(id==='todoroki'?PI*(i/16+.5):i*T/(ult?16:9)+k);
       t=sat(f*2.6-seed(i+k)*.75);l=r*(.24+seed(i+8)*.31)*t;
       w=l*.21;at(0,0,b);ctx.translate(v*(.42+.17*seed(i)),0);
       if(piece(i%6?(id==='reyhielo'?'hielo':'drusa'):'corona',l*(i%6?.42:.2),0,l*(i%6?1.25:1),0,o*(id==='reyhielo'?1.7:2.6),i)){if(i%2===0)star(l,0,8,frost,o*t,-b);ctx.restore();continue}
       path([-w,0,l*.22,-w,l,0,l*.38,w]);fill(frost,.83*o);ctx.closePath();pen('#c2ffff',1,o);
       path([-w,0,l*.22,-w,l,0]);fill(white,.72*o);
       path([0,0,l*.34,w*.43,l,0]);fill('#195bea',.54*o);
       if(i%2===0)star(l,0,10,frost,o*t,-b);ctx.restore()
     }break;
   case 'D': // polvo de estrellas
   case 'S':
     ctx.beginPath();
     for(let i=0;i<14;i++){
       b=i*T/14+theta*.4;l=v*(.4+seed(k+i)*.74);x=cos(b)*l;y=sin(b)*l;
       if(kind==='S'&&i){ctx.beginPath();ctx.moveTo(j,z);ctx.lineTo(x,y);pen(h,1,o*.54)}
       star(x,y,(5+seed(k+30+i)*13)*(.65+.35*sin(f*16+i)),i%2?h:c,o,b*.4);
       j=x;z=y
     }break;
   case 'E': // fisuras ramificadas y fragmentos expulsados
     ctx.globalCompositeOperation='source-over';ctx.save();efSinMuros(ctx,0,0,v*1.12);
     for(let i=0;i<n;i++){
       if(n>9&&i%2)continue;   // con tantas se tapaban unas a otras
       at(0,0,i*T/n+k);l=v*(.72+seed(i+k)*.4);
       const m=l*(seed(i+9)-.5)*.36;
       efFisura(ctx,efQuiebra([[14,0],[l*.36,m*.5],[l*.54,-m*.38],[l*.77,m*.32],[l,m]],i*9+k),r*(n>9?.04:.075),sat(o*1.25),i*9+k,efRGB(efTono(c)),sat(1.3-f*1.9));
       ctx.translate(l*.83,-m);ctx.rotate(i+f*5);w=r*.055*(1-f*.65);
       if(artGet('fx-cantos'))cantos.push([ctx.getTransform(),w*(1.1+.7*seed(i+k+4))*sat(o*3.2),i+k,i*2.1+f*4]);else{path([-w,w,-w*.5,-w,w*1.3,-w*.35,w*.7,w]);fill('#201824',o);pen(c,1.5,o)}ctx.restore()
     }
     ctx.restore();ctx.globalCompositeOperation='lighter';break;
   case 'F': // pétalos girando y flores de cinco hojas
     for(let i=0;i<(few?12:26);i++){
       b=i*2.4+theta*.57;l=v*(.28+seed(i+k));x=cos(b)*l;y=sin(b)*l-f*f*45;
       at(x,y,b+f*4);w=4+seed(i)*6;
       for(let u=0;u<(i%4?1:5);u++){
         ctx.rotate(T/5);ctx.beginPath();ctx.moveTo(0,0);
         ctx.bezierCurveTo(w,-w,w*1.9,w*.25,w*1.4,0);ctx.quadraticCurveTo(w,w,0,0);fill(i%3?'#ff9bce':h,o*.86)
       }
       if(!(i%4))star(0,0,6,h,o);ctx.restore()
     }break;
   case 'G': // sello geométrico de doble giro
     if(v>1){efMandala(ctx,0,0,v*1.02,theta,o,efRGB(c),'corona');efMandala(ctx,0,0,v*.8,-theta*1.4,o,efRGB(c),r%2<1?'estrella':'cuadros')}break;
   case 'Q': // giro áureo: la espiral se traza cuarto a cuarto dentro de sus cuadrados y gira
     {const F=(1+Math.sqrt(5))/2,L=v*1.5,u=sat(f*1.7),A=sat(o*1.2),n=few?6:9;ctx.save();ctx.rotate(-theta*.9);ctx.lineCap='round';
     for(const s of few?[1]:[1,-1]){ctx.save();ctx.scale(s,s);let q=L,x0=-L*.7236,y0=-L*.4472;
       for(let i=0;i<n;i++){const k=sat(u*n-i);if(k<=0)break;   // cada cuadrado quita el suyo al rectángulo que queda
         const w=q/F,d=i&3,X=d===2?x0+q-w:x0,Y=d===3?y0+q-w:y0,cxx=d===0||d===3?X+w:X,cyy=d===0||d===1?Y+w:Y,a0=PI+d*PI/2;
         // cinta de oro con bulto: sombra debajo, canto oscuro, cuerpo y filo de luz por fuera
         for(const [m,lw,co,al,dr] of [['source-over',w*.12+4,'#3a1f04',.34,w*.05+3],['lighter',w*.2+5,c,.2,0],['source-over',w*.085+3,'#8a4d08',.95,0],['source-over',w*.06+2,c,1,w*-.008],['source-over',w*.022+.9,'#fff6cf',1,w*-.026-.6]]){ctx.globalCompositeOperation=m;ctx.globalAlpha=A*al*(s>0?1:.62);ctx.lineWidth=lw;ctx.strokeStyle=co;ctx.beginPath();ctx.arc(cxx,cyy,Math.max(.5,w-dr),a0,a0+PI/2*k);ctx.stroke()}ctx.globalCompositeOperation='lighter';
         if(!few&&s>0&&i<5){const e=a0+PI/2*k*((d+i*.37)%1*.6+.2);star(cxx+cos(e)*w,cyy+sin(e)*w,w*.05+4,'#fff6cf',A*.9)}
         if(d===0)x0+=w;else if(d===1)y0+=w;q=w}
       ctx.restore()}ctx.restore()}break;
   case 'T': // esfera de reloj: el aro y los números quedan quietos, las manecillas corren hacia atrás
     if(v>1){const q=efRGB(c),w=efRGB(h);efMandala(ctx,0,0,v,theta*.25,o,q,'esfera');efAguja(ctx,0,0,v*.46,v*.05,-d*4-PI/2,q,o);efAguja(ctx,0,0,v*.7,v*.036,-d*13-PI/2,w,o)}break;
   case 'H':
     // la onda enciende las celdas de una rejilla de vidrio al pasar y las va apagando por detrás
     w=r*.155;l=few?3:5;
     for(let q=-l;q<=l;q++)for(let m=max(-l,-q-l);m<=min(l,-q+l);m++){
       x=w*1.5*1.06*q;y=w*1.732*1.06*(m+q/2);t=hypot(x,y);if(t<w*1.2)continue;
       z=(v*1.02-t)/(r*.42);const g=(z<0?max(0,1+z*4):max(0,1-z))*(.55+.45*seed(q*7+m*13+k+40));if(g<.04)continue;
       at(x,y,0);const u=w*(.7+.3*g);ctx.beginPath();for(let n=0;n<6;n++)ctx.lineTo(u*cos(n*T/6),u*sin(n*T/6));ctx.closePath();
       const G=ctx.createLinearGradient(-u,-u,u,u);G.addColorStop(0,h);G.addColorStop(.45,c);G.addColorStop(1,'rgba(0,0,0,0)');
       fill(G,o*g*.62);pen(h,2.4*g,o*g*.8);path([-u,0,-u*.5,-u*.866,u*.5,-u*.866]);pen(white,1.5*g,o*g*.75);ctx.restore()
     }break;
   case 'I':
   case 'X': // cortes sucesivos con línea blanca y sombra de tinta
     at(0,0,a);
     for(let i=0;i<(ult?5:3);i++){
       t=sat((f-i*.068)*2);if(t===0||t===1)continue;
       if(artGet('fx-tajo')){   // tajos de plasma que barren de un lado a otro, cada uno a su distancia y con otra inclinación
         const dir=i%2?-1:1,u=1-(1-min(1,t*1.7))**3,R=r*(.74+.1*i),gi=(kind==='X'?dir*.55:dir*.16*i);
         ctx.save();ctx.globalCompositeOperation='source-over';ctx.translate(-r*.12,0);efTajo(ctx,0,0,R,gi+dir*(-1.15+2.3*u),.5+1.7*u,dir,t,id==='ichigo'?c:i%3===1?h:c,min(1,o*1.15)*(1-t)**.4);ctx.restore();continue
       }
       b=(i%2?1:-1)*(.46+.12*i);l=r*(.12+1.09*(1-(1-t)**3));w=r*.089*(1-t);z=o*sin(PI*sqrt(t));
       at(r*(kind==='X'?.12:.49),r*(i-1)*.105,kind==='X'?b:b+PI*.5);
       ctx.globalCompositeOperation='source-over';
       ctx.beginPath();ctx.moveTo(-l,0);ctx.quadraticCurveTo(-l*.1,-w*2.7,l,0);ctx.quadraticCurveTo(0,w*1.7,-l,0);
       fill(id==='ichigo'&&c!=='#226eff'?ink:c,z*.87);pen(c,2,z);ctx.globalCompositeOperation='lighter';
       ray(-l*.67,-w*.44,0,1.71*l,w*.35,h,z);star(l,0,w*1.4,c,z);ctx.restore()
     }
     ctx.restore();break;
   case 'J':
     for(let i=0;i<10;i++){
       at(0,0,i*T/10+k);ray(0,0,0,v*1.2,1.6,h,o);
       for(let m=1;m<=3;m++){
         l=v*m*.32;ctx.beginPath();ctx.moveTo(l,0);ctx.quadraticCurveTo(l*.62,l*.21,l*cos(T/10),l*sin(T/10));pen(c,1.3,o)
       }ctx.restore()
     }break;
   case 'K':
     at(0,0,a);sparks(r*1.35,f,c,h,o,few?11:25,k,1.5);
     for(let i=0;i<3;i++){
       t=sat(f*2.2-i*.36);l=r*(.42+t)*.62;
       if(t>.02&&t<1)efZarpa(ctx,r*t-l*.62,0,l*.9,-1.15,1.15,2+l*.085,h,o*sin(t*PI)*.75,'#ffffff',.6)   // frente de aire: media luna que se afila en las puntas
     }ctx.restore();break;
   case 'L': // abanico de plumas
     if((id==='angel'||id==='peacemaker')&&ult)break;   // la Valquiria abre las suyas y Eagly trae las de verdad
     if(id==='furia'){   // el dragón no tiene plumas: alas de membrana, con dedos y borde festoneado, que se abren de golpe
       const ab=min(1,d*1.5)-.18*max(0,sin(f*9)),L=o*min(1,(1-f)*2.4),R=v*1.02;ctx.save();ctx.rotate(a);ctx.globalCompositeOperation='source-over';
       for(const q of [-1,1]){const D=[],O=[-10,q*R*.1];for(let i=0;i<5;i++){const b=q*(PI/2-.62+i*.46)*(.35+.65*ab),l=R*[.98,1.06,.94,.78,.56][i];D.push([O[0]+cos(b)*l*.72,O[1]+sin(b)*l])}
         const mu=[O[0]+R*.22*ab,q*R*.42*(.4+.6*ab)],G=ctx.createRadialGradient(O[0],O[1],R*.1,O[0],O[1],R*1.05);G.addColorStop(0,'rgba(38,24,78,.92)');G.addColorStop(.6,'rgba(94,58,190,.72)');G.addColorStop(1,'rgba(190,160,255,.5)');
         ctx.beginPath();ctx.moveTo(O[0],O[1]);ctx.quadraticCurveTo(mu[0],O[1]+(mu[1]-O[1])*.3,mu[0],mu[1]);ctx.lineTo(D[0][0],D[0][1]);
         for(let i=1;i<5;i++){const A=D[i-1],B=D[i],m=[(A[0]+B[0])/2,(A[1]+B[1])/2];ctx.quadraticCurveTo(m[0]+(mu[0]-m[0])*.3,m[1]+(mu[1]-m[1])*.3,B[0],B[1])}
         ctx.quadraticCurveTo(O[0]-R*.2,O[1]+q*R*.14,O[0]-R*.08,O[1]);ctx.closePath();ctx.globalAlpha=min(1,L*1.5);ctx.fillStyle=G;ctx.fill();ctx.lineJoin=ctx.lineCap='round';
         ctx.strokeStyle='#1b1038';ctx.lineWidth=max(2,R*.022);ctx.stroke();
         for(const[w,z]of[[R*.034,'#1b1038'],[R*.014,'#d9c6ff']]){ctx.strokeStyle=z;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(O[0],O[1]);ctx.quadraticCurveTo(mu[0],O[1]+(mu[1]-O[1])*.3,mu[0],mu[1]);for(const B of D){ctx.moveTo(mu[0],mu[1]);ctx.quadraticCurveTo((mu[0]+B[0])/2+R*.05,(mu[1]+B[1])/2,B[0],B[1])}ctx.stroke()}
       }
       ctx.restore();break
     }
     if(v>1&&artGet('fx-alas')){   // un par de alas de luz que se abren a los lados de quien lanza (fx-alas), y plumas que se sueltan
       const k=v/165,ab=min(1,d*1.5)-.25*max(0,sin(f*9)),L=o*min(1,(1-f)*2.4);ctx.save();ctx.rotate(a);
       ctx.globalCompositeOperation='source-over';for(const q of [-1,1])efAla(ctx,-6,q*8,q,k,ab,luzDe(c),min(1,L*1.7),c)
       ctx.restore();break
     }
     for(const side of [-1,1]){
       ctx.save();ctx.scale(side,1);
       for(let i=0;i<11;i++){
         at(12+i*3,-6,-.93+i*.16-f*.35);
         l=v*(1-i*.061);w=l*.13;
         ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(.47*l,w*1.8,l,-w*.75);ctx.quadraticCurveTo(.53*l,-w*.3,0,0);
         fill(i%2?c:h,o*.46);pen(white,1,o*.72);ctx.restore()
       }ctx.restore()
     }break;
   case 'M':
     for(let i=0;i<56;i++){
       b=T*i/56;l=v*(.72+.24*abs(sin(b*4+10*f))+.18*seed(k+i));
       ray(cos(b)*v*.65,sin(b)*v*.65,b,l-v*.65,2.3,i%4?c:h,o)
     }
     for(let i=0;i<6;i++){
       b=theta+i*T/6;at(cos(b)*v,sin(b)*v,-.25);
       ctx.globalCompositeOperation='source-over';ctx.globalAlpha=o;efNota(ctx,0,0,11,i%2?c:h,i%2===1,sin(f*7+i)*.3);ctx.restore()   // la nota modelada, no un garabato
     }break;
   case 'N':case 'U':case 'R':case 'Y':
     if(id==='shinobi'){   // el viento del Rasenshuriken: hebras finas de aire cortado que giran a distinta altura, no una hélice pintada
       const n=few?12:34;ctx.globalCompositeOperation='source-over';for(let i=0;i<n;i++){const q=srnd(i,772),D=v*(.2+.8*Math.sqrt(srnd(i,771))),sp=.5+.9*q,a0=theta*(2.8-1.6*D/v)+i*2.399,w=1.6+D*.03*(.4+q),m=9;
         ctx.globalAlpha=min(1,o*(.5+.6*q));ctx.fillStyle=i%3===0?'#ffffff':i%3===1?'#cfdcff':'#8fa6ff';ctx.beginPath();
         for(let u=0;u<=m;u++){const e=a0+sp*u/m,R=D*(1+.07*u/m);ctx.lineTo(cos(e)*R,sin(e)*R)}for(let u=m;u>=0;u--){const e=a0+sp*u/m,R=D*(1+.07*u/m)-w*sin(PI*Math.pow(u/m,.6));ctx.lineTo(cos(e)*R,sin(e)*R)}ctx.fill()}ctx.globalCompositeOperation='lighter';
       break}
     for(let i=0;i<(kind==='Y'?8:4);i++){
       b=i*T/(kind==='Y'?8:4)+theta*(kind==='Y'?1:2.1);
       if(kind==='Y')ctx.globalCompositeOperation='source-over';
       if(id==='aang'||id==='korra')j=['#6edbff','#ff541b','#ffd067','#a3fff2'][i];
       else j=kind==='Y'?ink:i%2?h:c;
       const spin=kind==='N'?-v*.85:kind==='R'?v*.35:v*.68;
       l=kind==='N'?v:v*.46;
       ribbon(b,l,kind==='N'?3.85:2.24,kind==='U'?8:16,j,o,spin);
       ctx.globalCompositeOperation='lighter';
       if(kind==='Y')ribbon(b,l,2.22,2,c,o,spin);
       if(kind==='R')for(let m=0;m<9;m++){
         t=b+2.21-m*.066;l=v*(.82+seed(i*13+m)*.14);
         if(m%3===2)continue;ctx.lineWidth=1+seed(m+i*5)*1.6;ctx.strokeStyle=m%2?h:white;ctx.globalAlpha=o*(1-m*.08);const e=t-.1-seed(m*3+i)*.22;efPua(ctx,l*1.06*cos(e),l*1.06*sin(e),l*1.02*cos(t+.03),l*1.02*sin(t+.03))   // gotas de luz que se sueltan del filo, siguiendo la curva
       }
     }break;
   case 'O':
     {const R=v*(ult?.95:.82),A=sat(o*1.25),C1=efRGB(c),C2=efRGB(h),q=(im,s,g,al)=>{ctx.save();ctx.rotate(g);ctx.globalAlpha=al;ctx.drawImage(im,-s,-s,s*2,s*2);ctx.restore()};   // vórtice: fondo hondo, brazos de energía que se enroscan a dos velocidades y un frente que lo cierra
     ctx.save();ctx.globalCompositeOperation='source-over';q(cdSoft('7,5,36'),R*1.05,0,A*.8);q(efEspiral(C1,5),R,-theta*2.6,A*.85);
     ctx.globalCompositeOperation='lighter';q(efEspiral(C2,5),R*.74,-theta*4.1,A*.8);if(!few)q(efEspiral(C1,5),R*1.16,-theta*1.6+2,A*.35);
     efOnda(ctx,0,0,R*1.04,f*.8,c,A*.55,true,id);ctx.restore();star(0,0,R*.3*(1-f),h,o)}break;
   case 'P':case 'Z':
     for(let i=0;i<(kind==='P'?22:8);i++){
       b=i*2.4+theta;l=v*(.46+.68*seed(k+i));
       at(cos(b)*l,sin(b)*l,kind==='Z'?b+f*4:0);w=4+8*seed(k+i+3);
       if(kind==='P'){
         if(id==='neo'){ctx.globalAlpha=o*.68;ctx.fillStyle=i%2?c:h;ctx.fillRect(-w,0,w*.45,w*3)}else{const q=cdSoft(efRGB(i%2?c:h));ctx.globalAlpha=Math.min(1,o*1.1);ctx.drawImage(q,-w*2.6,-w*.5,w*5.2,w);ctx.drawImage(q,-w*1.2,-w*.16,w*2.4,w*.32)}   // vetas de luz afiladas
       }else{
         ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;if(id==='mrbeast'){ctx.globalAlpha=Math.min(1,o*1.3);mbBill(ctx,0,0,.72+.3*seed(k+i),b*1.3,cos(b*2+f*8));ctx.restore();continue}if(id!=='proyector'&&efNaipe(ctx,i%3?5:i%5,0,0,34,0,Math.cos(b*2+f*7),Math.min(1,o*1.2),7)){ctx.restore();continue}   // naipes modelados que voltean
         path([-8,-13,8,-13,8,13,-8,13,-8,-13]);fill(ink,o*.87);pen(c,2,o);
         path([0,-8,5,0,0,8,-5,0]);fill(h,o)
       }ctx.restore()
     }break;
   case 'V':
     for(let i=-4;i<=4;i++){
       x=i*v*.21;l=r*(1.9-abs(i)*.28)*(.52+.55*seed(k+i));
       ray(x,0,-PI/2,l*d,r*(i?.044:.13),i%2?c:h,o*.66);
       ray(x,0,-PI/2,l*d,r*.011,white,o);glow(x,-l*.36,22,c,o*.38,l*.62)
     }break;
   case 'W':
     shock(r,f,c,o);shock(r*.87,(f-.15)*1.25,h,o);break;
   }
 }
 // Detalles ligados a la geometría y a la identidad de la técnica.
 function signature(e,f,o){
   const {id,r,s,a,p:[c,h]}=e,u=1-(1-f)**3,t=game.t;
   if(s!==2)return;
   if(id==='infinito'||id==='sefirot'||id==='freezer'){
     const R=r*(.44+u*.88);
     at(0,0,-.37);
     for(let i=0;i<(few?28:82);i++){
       const k=i*2.4+f*3.1,d=R*(.56+.86*seed(i)),x=d*cos(k),y=d*sin(k)*.47;
       ray(x,y,Math.atan2(.47*cos(k),-sin(k)),(6+seed(i+11)*31)*(1-f),1.2,i%3?c:h,o);
       if(i%7===0)star(x,y,8,h,o)
     }
     for(let j=0;j<5;j++)oval(0,0,R*(.88+.04*j),R*(.18+.03*j),.02*j,j%2?h:c,2,o*.56,j+t,j+t+3.9);
     ctx.restore()
   }else if(id==='reyhielo'||id==='glacial'||id==='zane'){
     for(let j=0;j<6;j++){
       at(0,0,j*T/6+f*.42);
       const L=r*1.14*u;
       path([22,0,L,0]);pen(c,8,o*.35);pen('#b8ffff',1.8,o);
       for(let i=0;i<3;i++){
         const l=L*(.5+i*.15),p=L*(.18-.035*i);
         path([l+p,-p,l,0,l+p,p]);pen(c,6,o*.38);pen(white,1.45,o)
       }
       star(L,0,13,c,o);ctx.restore()
     }
   }else if(id==='tronador'||id==='zeus'||id==='ghidorah'){
     for(let j=0;j<5;j++){
       const phase=f*2.3-j*.295;if(phase<=0||phase>=1)continue;
       const an=2.4*j,x=cos(an)*r*.95,y=sin(an)*r*.63,b=Math.floor(phase*9);
       bolt(x+76,-370,x,y,b+16*j,c,o*(1-phase),22,64);
       oval(x,y,56*sqrt(phase),18*sqrt(phase),0,c,5,o*(1-phase));star(x,y,32*(1-phase),h,o)
     }
   }else if(id==='aang'||id==='korra'){
     for(let j=0;j<4;j++){
       const b=T*j/4+f*5.2,l=u*r*.92,C=['#2fbeff','#ff5416','#ffac54','#caffff'][j];
       const x=cos(b)*l,y=sin(b)*l;
       glow(x,y,47,C,o);star(x,y,19,C,o,b);ribbon(b-1.6,l*.78,1.6,15,C,o,l*.22)
     }
   }else if(id==='shangchi'){
     for(let i=0;i<10;i++){
       const b=i*T/10+t*3,l=r*(.35+.51*sin(f*PI)),x=cos(b)*l,y=sin(b)*l;
       for(let m=1;m<6;m++)glow(cos(b-m*.075)*l,sin(b-m*.075)*l,15-m*2,i%2?c:h,o*(.6-m*.1))
     }
   }else if(id==='nyan'||id==='caos'){
     const colors=id==='caos'?['#7a0a18','#e3202f','#ff6a3c','#ffc83a','#fff0b0','#e3202f']:['#ff2954','#ff853f','#ffe92e','#71ff21','#23dfff','#bd67ff'];
     for(let i=0;i<6;i++)ribbon(f*5+i*.066,u*(r+6*i),4.8,6,colors[i],o)
   }else if(id==='dio'||id==='hechicero'||id==='anima'){
     for(let j=0;j<12;j++){
       const b=T*j/12-PI*.5,l=u*r*1.15,x=l*cos(b),y=l*sin(b);
       at(x,y,b);path([-19,0,0,-5,9,0,0,5,-19,0]);pen(h,1.6,o);ctx.restore()
     }
     oval(0,0,r*u*1.15,r*u*1.15,0,h,1,o)
   }else if(id==='miku'||id==='rockera'||id==='ritmo'||id==='orfeo'){
     for(let j=0;j<5;j++){
       ctx.beginPath();
       for(let m=-32;m<=32;m++){
         const v=m/32,xx=v*r*1.38,yy=(j-2)*6+sin(v*4+t*6)*27+42*cos(v*3);
         ctx.lineTo(xx,yy)
       }pen(j%2?c:h,1.4,o*.62)
     }
   }else if(id==='gandalf'||id==='allmight'||id==='saitama'){
     at(0,0,a);
     for(let i=-1;i<=1;i++){
       const v=sat(f*1.7-i*.2),l=r*(.4+v*.78);
       oval(r*.51*v,0,l*.44,l,0,h,6,(1-v)*o,-1.7,1.7);
       oval(r*.51*v,0,l*.43,l-6,0,white,2,(1-v)*o,-1.7,1.7)
     }ctx.restore()
   }
 }
 // Frente termal de la explosión. Al pulsar Q otra vez la onda recorre R en 0,9 s.
 function corona(x,y,R,t,opacity,blue){
   if(!enabled()||R<=1||opacity<=0)return;
   at(x,y,0);
   const c=blue?'#257bff':'#ff4506',h=blue?'#8cffff':'#ffd051',o=sat(opacity);
   const hoja=typeof efOnda==='function'&&efHoja('fx-onda',c,768,384);
   if(hoja){   // tres frentes de fuego girados: el borde son lenguas, no líneas
     for(let j=0;j<3;j++){ctx.save();ctx.rotate(j*2.1+t*(j%2?-.3:.3));ctx.globalCompositeOperation=j?'lighter':'source-over';efOnda(ctx,0,0,R*(1-j*.035),.06+.16*j+.05*sin(t*9+j*2),j===1?h:c,o*(j?.75:1),true);ctx.restore()}
     if(!blue){ctx.globalCompositeOperation='source-over';efAro(ctx,0,0,R*.93,o,t+9)}
     ctx.globalCompositeOperation='lighter'
   }else for(let j=0;j<3;j++){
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
 const boca=new Map();
 const scripts=new Map();
 for(const row of `recluta =1y2552835485z >1e314181878839z/345484/374787/515458/7377 %1o442647786884636253z/42413120 :1a501232047637295867895642z/5023341556/566378
escopetera ~5o26439556z =1o21726394745636z #2f13556482955736z +1f591733042242507374z/17433452|~5y1562927486
mago @3u2551715595z $5p50428476351657z >2f36q2094q9858396516z %1o084960728867896639z/742184|*7r256392748697
kaiju /3i19q902775q6438z =1a2352346193847536z/647394 @2b15q8091q95875928z *9o246192738653z|&6r35c81953958q7834z
rockera >1h1534355257768495 =1m1343486383738494/276596 %1p3182882841z/4374773433z/5654 $6h445437384746658476/645474|:1a391643507224
mono >1e245445955636z ~3j134455935637z ^1y217386q4934q4921z *8s2533426183947658673734z
sombra >1v17835245728437z @3k273352314085645675z ^1s133162849589/6282698995 :1y55133421504472045635z/14335256
tinta >2a15449356z <4r227493765264z !2h514373775968755234z +1a554323011343316084z|*5w2753829547
centella =1b147293544685z @3b17q4193q98463617z &3y253162849653z @5b13c73941739q9728z|:1w1826353244
caballerito /1w09q812698q7528z =1i156172837294663856z !1z201943506781645949z/125665 +1w59284912213352z|@7l353260829475z
espina >1s256495655623z *6r2580925479z =2w13c778136q4135 &8r257084955563z|<5w2942866791
chef ~2s267284753536z /1o0926375865778795925342z #1h224276848875482826z/2574 $5y328349867928z/16337695|:1h29465180
forjadora >1e16629486516736z !1j566433216773889635z !1a16226947787333z %1e122184925465581683z/155526|*6j45408463
titan =1r1441947765z %1r134184956616z/3373 ~5y2653627385865543z >2r126180936352358872z|=1w1562937467
jardinero >1j23q7356q2695q6534z >3y315284776558z ^1p50321216466778438453z/354559 $7e588717165521536242847653z
cazador /2j07q72923876z =1e21468367574894/34557237 #1s2543619384664736z/34547674 *3e1422779483845367z|:1r135463
acechador /2e1952367192q5429z <5k2395633155z >1j1885167594z &6j15q629679287655z
guerrero >1a247293876637z =1a1541635293827667z !3i1241297466833998 $6a5034152778757241z|<8w12659283
prodigio >1c25702462938537 =1e1442337051944866z #3c158277457294z *6c255173629194768566z|=1w1462835487
boxeador =1r1462855466z ~4z1570328293653882 #2b154293735687z :1r594928361224425054z|@4z257173849736z
explorador /1y19q812794q8336z @3e166382966357z %1k35265878748253514033z/4182 *9y1553729484755275z
shinobi >1s254383955664z $3o282346517483875829z/33436684 @4a153062846429c53739028z &5i12q628285865338z
tronador >1a1442527294818373754756z %1a7071245466386829 %3i614254737528 *6a1570427393718568|+1i58172512042340
armadura =1a2542927355z ~4o1342728454562765z =1i126183958346z ^1r515174858659381233z|*5y352173849637z
elastico >1r15735686567437 =2r164364738693557545z ~5r146482956656z >1r16705181939587664628z/526654/6377
motosierra /2s2745416252746493939588z @4s155272638294857866z #1r1524325351849286685946z @7r16543153819474865836z
cadena >1g155443736285365497 >1g135675826283955638z/33566634 :1o501132143735592963 +1f561525034344621373z/53153334
escarcha >1i154182955647z !1i512747297784933262z/1656813387 >1a38212350618094786246z *6i257495/526481/537483/314262|$6w4123885276
hechicero @3o155373984327z :1o5315246114355875z/12484650 >1o14c7325844273q674992 *8g143074832736z|@3y2583189285
mercenario =1r2463834665 @2s286194655745z %1e334277884636z/416252 $5r5351123548577585675135z
velocista =1a2563754492 >3a218474536875z ^1a5124348784736241z/315685 :1a185567441552z|<6o1861936486
paladin /1g38516493968547z =1a119371872716z/31467347 =1y138293563745z *7o255163716383959776z|%1y1235778264
tahur >1y135172847641z !1g314183882835z/34647337/5865 $3y50331848878241z/265883 $7g5132267784674129z|:1h2647335042
pilota =1h1443819537z =2h17418374935984z =1e18629375315887z/346675 %1h5124165983667313z|*6r257181568376z
mancha >1m137462958747z <3p158382497457z #1h1524728596783546z %4m5322172857847658z|~5p2554628485
tirano /1r18q6183925478z @2r15419384756486z #3r228174924867z <5z259442752965z|:1r1956144374
lobo /3w09q7294251759z >3i188423626394z =1w1343627682746623z ^1w5121134859879373q4642z|*5b4561927543
demonio ~3f16314362946778z *5r149256792376z #1f1751627386954537z +1r591625041243316181z|%3f5122443692
topo /3d296493746738z <5d185473658594z !1d522734188878725541z *8d135163749383976457z|%2o3163745597
paragon =1r154172936753z =1r245493757496z ~5i157184926448z =1r291463839568z|=1a154361727184

aracnido >1w174452936557 =1i1563927364/326357 @5w146482765263z *8s1595/426253/637583/768693
psiquico @2l27q60729436z <7p155192846875 !2a503617297983516326z $7l501265978649z|&4p145272965831
embaucador ~4w246473846735z >3y247384665847z /1e396087q7965z <8v1382864528|^1w53415483865937z
cibernetico =1c155363849465z >3c145463868446/3372 !2e1273738647553826/23656559 *5c1944447493936386|$4y1954477383
visor =1r144263958465 >1r157220819655 =1r126274958773 #3r145182756297z|=1w1742636194
triplet /1o092855817594z %3y543437687542z/535754 >1y145282977349z +1g5623360305425350z|$5y125272872959z
cientifico >1j154294673746z !2j533326488898724122z ~3o174474825557z &5j1651628378475933z
voltio >1a155182956435z /2s285193875437z >1r362044717383665267z =1a147293517874z|*5y256330848674
giro >1o24478293685323z @2o1595q70241376 @3y166382946451z &4g147393845827604575
saltarin >1f164193784956z %1r21537282755937z ^1r5122124477587755/4464 $5y51243718665888857573z
gloton >2i1643829674z <5w274283947465 /1e1927358295645146z $6h5233172867738253z|!1g2958476187
cazadora >1i154272868537z @2r274072857562z #1o1560739285735944z %4g113473847664z|*5o1584637293
segador /1p19q607398q6436z /2v097182845537z @2l165184735627z +1k5519151230435162z|&5p136292765436z
anima >1p154262846467z ~4l174283756564z ~6p145263836564z :1y511043267458z|<7a1852437481
infinito >1v355294786658z <5b2783926158633974 #1r32629275475631z :1u5510254284446758z|&5a148292557848
respiro /1a19q7089276578z @3a166280975445z &4f18517285655534z >1a16c23974282769354z|@4i195493815575
capitan /2s184180946634z =1s16427493758532 #1o153381735627z +1r5529172451336250z|%2d533524826778
verdugo ~4r155174826634z /3o196382547253z #2j253372966537z *8r14518263759456z|+1f571703364472
huesos >1i13437562418467357627z %4w341334767379694858z >1i154162839687547428z ^1i50302618494869786542z|*6a164291657438
karateka >1r126372947855z /2b177482964526z +1f5917332160513431z #2a146182957528z|=1i164272849563
minero /1a18362271835427z !1d226668281828524122z #1d156293734684 >1d118181884847782818z|*5f1747866153
taladro >1g1441638275649336z @3g176292866548z #2g1374856271836597z &6j1553849669572643z|=1g1852729374
caos >1r265082957457z !1e51321857758463z ^1g5332257254813959z *7r156392327638z|$7y5233567473z
come >1y1385479587752723z <6y246281544792 ^1r51252647665574836548z @5b2381748577752743z
remolino @3o1462828439z %1r324275774837z/33774373 %1j2272772722z/33766534 &6o28426192855325z
espartano /1i183351729574653618z @2a1643738483523285z /2f194273956835z *5f136490756352z|:1r511925361344
hermano >1h153261859647z =1y25527283545547z !2p1036631285875243 $2h5113175659678321z|=1y1754928347
cazaespectros >1o154362857384597595 >1y2361835145891916z !1r217178295237z/33773873 =1o15466372869371|=1b147792567594
coloso =1s136182847358z *6o144263729675z =1r246482957656 +1r5927180315463361z|*4o176492736439
conejo >1o135174965636z <3k267397633729z ^1d502244305855746081z %5s1664827323764817z|*4o1852839447
aventurero /1y182542719556z >1e16418295836735z ^1a5123362878837452z /3j1751638096773846z
perrito >1g135384758655z #2y1632749484765728z /1g1752618396773646z :1y5517183143235061z|*5g1753839575
gema >1h154382755327z !2h50242869778541z $4h512434465678716326z *7h17328195667532z|!1w552628748222
arrendajo >1a153172846635z =1a27416193849575z #1w154392853747z +1a5520341243665938z|+1p5510254163
mapache >1d146283754856z >1r17346273918547z ~4o165283846757z :1p50233856654274z|@4a164453718794
omni @2j145482854472z !1j1242758283467726z %5c523366857753z *4e173782952562z|<7w156373815468
garras /3s092543729456z =1s195291846528z ~3s164172937549 @6r187194652639z
rayo >1r145283967265z =1r157492536417 /2y173083984638z =2r184272837466z|#2y1762938473
esponja >2a154384756626z /2y175362818668z !2i5032153969886252z $8a5022355678837251z
verde >1j154382647657z %1e12233589487545z #1d15537293855637z =1j154263837695z|*6e134262908457
furia >1v135294785635z +1v5526331224653442z ~4p175382965428z %1l20425592754238z|=1p153162939685
sonrisa >1y236695725466z $4g23177885547632z/3653 >1y176994734658z +1k5926120344201531z|:1g1127598547
aura /1y184162915758z ^1y512137799633z ~5g146392865528z *8g136281745647z|@4w134783927448
tusk >1h15719286634732 @3h153382965548z #1y164394775236z &5y1671937459482334z|@3h1744638675q6543
gyro >1j15529384763845z @3g167382475624 !2c5026267984654251z &4j16718496552837z|:1y552744316550
blaster >1o155182644785z >3o154273935617 #2a174192736485z =1a184263917456z|*5o135364748295
proyector >1d243173874734z ~3y166282872827z #1g216386682636z $8d2163882712z|<4o166188923756
impostor /1r154172956754z !1s2282782822z/336437742452 <4z148275316497 *5r163461827467z|:1r1553628374
isaac >1a156384754327z %1k5121365868758421z #1i155482966846z %1r5224295775844351z/414452
thanos =1p154371845546z *6p154293745668z $6g51262758788342z !1g194355827461z|<8p137284534658
angel =1y153462747564z +1y5513310125263554z !2w502584655823z +1y551403112633284451z|+1i543124023648
medico >1y2574957444z /1r195272956752 #1r1565839475z :1a51243415632758z|$5i2252216227367467
ingeniero ~3o1441935767z !1y2272772734z/2354488472 /1o3761428395846358z $3o4312233778825233z
ritmo >2e144372835265 =1j133261377294 =3j418273738569 @6j135282944735z|*4c145362968433
escudera >1d154362938655z =1y31418184756633z >1s155372856294/84948678 +1g5818211344135054z|$4y5122246835558783z
bola =2o143173825746z @4o154080975642z >1a154472958464/5264648272 $8o5231264779847452z
estrella /1b193682925867z @2r165291987648z :1i501843372552z *5w144192735428z|@3b154362958677
golem =1d185162958666z *6d15642173459275 #1d1834638198886546z %4d5022163668877343z|*5o266292556448
mechakaiju =1r144383725536z !1r51223768788322z @3r165382945638z =1r146093767357z|#3o226483947624
glacial ~3i164372958436z $2i5022321977785232z >1i154272958657z &7i184072947358z|%5w4252257862
subaru >1p154391847635z <5u164485729539 :1z5346371335447043z @7k166182987241z|:1v501731226348
enten /1a195371967538z @3r145782944634z =2i18q71468497 :1r512343345643734588z|@3r164392764521
claude >1o244282965448z !1d222881713267z/135589 ^1o2175782832z/33733777 *9o2464927346z|@4d136372849647
chatgpt >1e164381758667z $4c5321153769767452z !1c2172792921z/2617486477 =2e2332274465828295|*5c154372844726
grok >1s144283975238z @4s137184669758z >2r215362446394 :1s55261347506472z|$6w1262662612z
gemini ~2a174472957545z *4l177295644637z ^1y2272775928453484z $6l5117274678846446z|:1a1843276150
copilot >1a157392676327z #2p153644769384 !1s3373734867775146 @4a247281946633z|&3h1341728538
perplexity >1c256274875473z <4t147382926745z ^1c52315878837536z/5787 $5t5116385979857333z|*6a146384965857
metaai >1a154162834765z %5a51152466587437z =1b144181875342z &4b135193974463z|@3a153682897456
duo >1j175182956746z !1j51352776744323z ^2r51132587697523z/5777 +1r5719220542255130z|*6j184493816458
vegeta >1l155183947564z >1a134384955637z =1p174282937536z =1y14437281937457z|#3w144292857634
mecamaru >1o144381955636z %1d51223673788866z =1r1464948651 :1o501222437758z|*6r135492746635
broly /1j194372847536z =1j194482744396z =2e153162927456z +1j5715142033124060z|*7e254273938547z
balatro >1r254372856634z ~5r1462954762z ^2w3183882831z/43666743 $5r3172763731z/55346654|$5w5445376456
madeline >1i144272956437z >2r12427384545628z +1y5835150326445256z $2p5216345887766234z|=1v1553827464
miku >1c1442446463837556 @3j185471937442z >2h17615173849675 +1c591725031122542252z|$5h33532748777272
peacemaker >1r156392745357z #3a143162946547 >3i154193864365 +1w5518320114334053z|+1r572335134531
kai /1f185472946538z =2f195274819648z >1o176283967642z &6f135381975846z|@4y194492774526
cole /1d185263827495z *7o136481637298 #1d165392875524z @5d194281937547z|%3g521336688783z
jay /2a193462917536z =1a146324738295 =2i134652739186 &5a136492758147z|*6w1372486386
zane @4i1733927456z ~4i146283965375z @4a166092547628z &6i184471965337z|$5w5223776448
reyhielo >1i154292837557z *6i347091746426z %1w522334454436286879848561z *6i155161937475/526371/547483|&3a135483966448
gunter >1e244472938556z %1w5124466987766232z >2i174392785466z :1g5012242859635372z|*5e173582976355
lich >1j156183927567z <7j146283574456z %2e5115244767668251z +1j5713021034345211z|@5z145392715648
tron >1c146282934557z *5c157381936754z ~3c154182946659z =1c114372918669z|#2o146182947465
dio >1y164173846557z ~5s175362956654z +1y59123512354061z *6y144391645826z|:1w502748745659
josuke >1h153272846637z ~5h144181927653z #1a144383955476z <8h153286736645z|$4c511347877521z
doraemon >1w145282955536z !1h3373783833z/7476 $4y51234668773544z !1b1231485878678261z|$6h124562846447z
aang /1a197282966426z $4a5123274878645123z @3i155192856238z @4c146291957426z|&4o183472948536z
frieren >1a156182948553z *6a385263946475z =1i31618197686344z $7h5424173835796752z|&4e157182986347z
gambito >1h165172956425z /1m194372918467z ~5h175284735646z $6h3183882831z/4354673553z|&4p146182957554
shangchi >1g144282975435z >1g15326276639386 !2a51232759787263z @5g174292786546z|&5a145372938665z
genji ~3j165192856437z /2j186172849825z >2e174282917539z &3j166193775842z|/3e185192765428
joker /1r185192736548z <5v137483968523z /2r194392745566z :1r50133518445657z|*5z143462819476z
doom >1e154182935467z !2e5115386778867251z ~4g176383957326z *7e144362837554z|@4g155483927539
mrbeast >1e2472855836z !2y217771232867z #1h143372965734z %5e2373772632z|$6g513256347887z
bakugo ~3o174383925637z #2o153382957667z *7y144273916626z &7o153484927369z|*6f154372915348
piccolo >1y144272937557z &3y143681926537z >2e134372928677z $8y51222767787233z|<7p144291864736
deepseek >2b154293857547z #3a163172967249 <4i154382936527 &4b165174957428z|$5i225552778761z
siri ~2h153261476594 >3l177383915746 !2b53211347798661z $5a54334638657462z|=2h1543656286
alexa >1c153382946575/527864 !1a1181881811z/3373773733z ^1c54223477586741z *4a236385367428z|@4c144682976726
gatobotas /1s1552938456z <4d166292734564z +1r571922104552 !1j11264567759342z|$3g215367883229z
medusa =1e145283965726z ~4e137273758954z @3j173582954237z %3s5121364877877423z|*5e144592736428z
anubis >1g175192843375z :1y5114341535255753 $2d4023365778877425z +1g5614220225263345z|:1e502727344623
alicia >1h226493865332z !2h53262134777543z $2w571322343861817553z $6h4134264779796433z|:1g501227383466
wukong /1g175292735637z @3y164393857724z %1g314168782858z $8g52243568897241z|~5r166393725628
zeus >1y1362417493 %2y611534743629 !1i51237758618322z +1y5813220215274053z|%4i705223734538
orfeo >1y144346658592 >3b153344725572 $4d41433758536564 *7d164392755628z|$5a43423858637564
atlas_0 >1d154492753565z :1d51162517482658z =1y133262937758z =3d115272948657z|#3g125283946547
atlas_1 =1a154382926436z @3a165271945837z &4i157193846822z =1a196173816446z|~4c135284957449
atlas_2 >1r143272857458z <4r166491734859z *5r134382927456z :1r58211231454250z|&5z187492653143
atlas_3 >1i144283947542z /2i197192774539z $3w51164532878364z ^1i522326688972q5642z|@4b1833749575z
atlas_4 >1y145372965726z !2y51234579788251z *7o137342948435z *9g175283946653z|+1y571123143642
atlas_5 /2g197384962357z >2g145392826743z =1y174483926754z $9y52253876667482z
atlas_6 >1s153472945537z $2z5535132446558423z ^1a5124341464886574z :1a50211236194354z|$2k531335877524z
atlas_7 >1g153391854536z @4g165282946435z !2i5131275867857633z +1g58262301153441z|$6o51233548677441z
gohan >1l157284956436z ^1y51223868787435z|=1y146294756457 =2a154272819466z &3p165382946425z|#2y1563839465
freezer >1m1544946534z @2h196391946725z <5p174282947685 ^1o5015364978846221z|*7f165381957326z
cell >1j145192837644z >1j1623496234919447 !2e50322778835421z *9y153184957624z|&5j145392863548z
trunks /1s196182956438z =1f145291756347z /4s175394725628z +1b58221604254052z|%1y405053594846
buu >1h154392857643z #1h143681649574z @3h136694835675z %6h412725766874z|*6m155281936847z
sasuke /1p1842919475z =1a154364337594|#1i1261428393 <3z134573429754z +1p5817120421350241z|:1u195634437250
kakashi >1s145273955646z =1i154383529167 @3r165382927745z <7b144291866726z|&4z175392754368z
itachi @4s136294652654z >2f153283967547z $5z3521125537177683z ^1r51223768797643z|@3z165282975326z
madara /1r19518394856327z ~5f173462918574z +1b5813220516425161z %2d5224133778846373z|*8f136291746357z
zoro /3e185192846457z =1e1892q6583z|>1j1595 @4e197293846436z /3e195391845326z|@3j155192864737
sanji /1f185282947653z /2o197292755638z %3i132344756657z /3b194392866754z|@4o145382956537
ace >1f165282947367z #1o15426391745634z $6j53241648857321z ^1f51243769897241z|@6o185392745756z
megumi =1k154291865339z $2k53133312427587z @4v165493847267z &6k184192857439z|:1l502322073455
nobara >1d157492854458z !2r51374782725733z *4r155273948566z *5z135192426485z|/2r1728647194
yuta /1l195382946356z >3u134282947548z <6e164392735546z +1l5914130222344056z|:1p502426176548
toji >1s174381954728z /2s194272857326z @2p14516382759458z ~4z183482947354z|/2i196192845827
maki /1j196382956527z /1e195172846326z ~2s174282955547z *6e165293746538z|/3j184281957426
zenitsu >1y174293756435z >1y154364429175|=1w1853729486 <5y162461937748 /2y195281964738z|=1o163482745295
rengoku /1o195383947628z /1f191342947556z @3o186392846538z =2f195182637495z|~4y174292856638
inosuke /2a19347254928547z =1i184392756427z !2s51372558778432z @4a165382947546z|&3w174273649185
nezuko /1h194372865546z *5m153381926546z <4h154292857631z +1h58231205344062z|@4r153382967452
todoroki ~2i134192855737z *5a146280947455z ~4f174382958654z /1a195182974527z|/1f114982967537z
allmight >1y164382956675z =2a146282947536z ^1y2113105257838122z &5a175292868537z|=1r174281935649
ichigo /1b193382957438z /1a196192835628z <5z165393847356z /1z192352907458z|/2r183291856547
levi /2s195182945537z =1s164572937484 @3s175183965648z &5s184393857462z|/3i183291865457
mikasa /2s194382956457z #1y146382957454z @2r155193857467z %5i214683736594z|*6r154382917538
saitama >1r164381927657z ~6r163572927547z %1y512342841944z >1r135281917456z|=2w167283945637
genos >1o143462958556z =1o185182937467z =2a184392756638 ~6o155173926645z|#3y1663829546
gon >1j144376928537 >1g165292836547z >1e15546173927864 +1j5713013320445261z|*7g165381924657z
killua /2i196382957534z %2a705222724517 /3s184293857664z &4i153383925467z|*6a164372529186
giorno >1g164372947655z ~6y165382957624z $4h5122364675826234z :1g50123406543862z|<7p135382946527
joseph =1p154272866354z >2y164291735467z =1p15427339728695 >3y144383926527z|=1p1742648394
power /1r195372937564z %1r413177826553z *8r174390745536z +1r59111434124250z|@5h164282946534
jinwoo /2v185391847642z %3v533344218897z <6u144372946537z +1v58113406254152z|$7k52133728778843z
yor /2g174593856552z /1r195281934664z $6r5215340647568333z +1z58112303314452z|@4r145392854736z
fern >1u1563926556z ~5i164275938462z :1i50122759453212z $6u5224677424z|%7i3059625138z
pantera /3v182281935637z *6p145391725666z >2v17411253849556z :1v511224074954z|*5p1862839352
bruja >1r164173958337z !1r21317917659341z <5h155472936327 :1r501229591611z|&6m174282967439z
loki >2j1453927554z $3e512275882853z :1j5822142230124252z +1g580411325260z|#1a1664937543
venom =1z165281937464z =1z1741803252638391 &6k155182946837 +1z59020322014252z|:1w521217342352z
rocket >1g164292854357z <6u144275967445 ^3d4726145123617973z *4g145173948745z|~5o1742916547z
tormenta >1a154334826495 %7i61394672z @4i154391855328 &7b153282934638z|%4i715133623547
magneto =1r1443936338 >3s165282957441z @2p1742539287683816 %1r0732231751365971/233036/727979
ghostrider >1o1533465274659485 >3f1633645364927563z #2o15213341958766z :1f5504221534315224z|<7o164391835528
moonknight >1s164281954844z >1w174081937546z $3s512227498787614262z !1k52c049989c218961z|@3w155191855368z
omniman >1r174262938677z #1r17514271839556z =1s16423181946442z %2r216142875855z|*8w164291745635
wonder /1g183372956568z =1y16245281356392 >1g1643919866432583 +1g5813012421335251z|*6a164392726546z
flash >2y154233836494 #3y16427345918364z &5r14528165529386 @6y175243936495|#3r1531759346
aquaman =1g1652635283927554 =2a174271926353829566 $3b58243331687863z +1t570320133416243552z|&5a155291834729
jokerdc *4j144352936557z &4j155282976836 :1w1217253644565153z :1r17184755342712z|$5j521238488884z
harley /1r184292856536z %1r1735144672617465z ~7h164332827593z @4r144282955674z|$6b5115589555z
cyborg >1r145273958564z =2r164282947435z !1a51233658663452z +1r59161434304252z|*6s154333837496
hanzo >1i154383729566z #1a144252859364z ~5i134383957455z =2a174272826351347289|#2b153112729766z
widow >1m143282957465z *3p184391835627z >1s15649281307382 :1r55141653273252z|$6m512355895623z
winston >1i154376447292 #2a143291755428z :1i501228594621z +1r59251102245341z|*6o174372917467z
kiriko >1e164383937453z *5c154282934347z /1a18422166849285 +1r590112222050z|$6c511547835344z
junkrat >1o145283956567z *7o143263429176z =1s1642326172518294 @8k144172946547z|&4o144283967627
jinx >2h144262937664z /2a175291755426z #1m164291845462z #1h135291758564z|=2a174163829664
vi >1m174282936567z =1m165282946442z >3a145183957664z >1h125293856638z|*5a174373926637z
luigi <3e164284976435 %1e415219785935z :1j511413385932z +1e58172322123051z|<6j154372964719z
bowser /3o164382956637z %1o5132211468459484z ~5f1742236271958655z +1k590314213250z|*7f165181937657z
dk >1o164273948564z >1g134282957764z #1d153372859276z =2g1423523162937537z|*5r144283957554
pikachu >1y154364527493 %2y613426734539 #2y15437354918464 *6y153374529168|%3w512225744849
lucario >1a163382958452z #1a164392856727z =1b155392726152z +1a591622113250z|&4i174391854626z
mewtwo >1v164193765527z @3h145282956437z <4p154372917567z !1p52c022988c917353z|@6v154391857645z
knuckles =1r1641627282928564z %2r233728587355z =1r175182914634z !1e213274855926z|*7c153391754536z
tails >1a154182946664z #1o155282947537z @2o164171937667z =1r156321719864z|#3o144392855337z
spyro >1o16427142918564z =1p174161917557z $3y51123248768563z ~6o1541814371937646z|=1v1552317184
ratchet /1g1752928563723354z >2g154393756537z @4s155373829566z ~7g164281936637z|#2a1741938567
jefemaestro >1g164292854652z #1b153383947556z %1p21624417865375z =1r155282934263z|#2y1443927657
lara >2g143273958465z #1f165173948566z /1s19528392437274z +1g561403223450z|$5y512155897551z
geralt /2w195272937566z !1o221736885121z /2s174391855436z @5s185192845636z|/2r184292856638z
dante /1r184392865437z #1r154172937546z ~4s165373947557z +1r5903141232214052z|&5k154382947538
cloud /1s195182938546z /1a153293547234/451681 %1a315279984544z /6s184192866348z|*5a143281946437
sefirot /1w193283954638z @8s175192835627z <4k154281957657z !1f51c028998c804651z|*9g153392865345z
chunli /2b184292835527z ~7b154173948566z @3a165282947436z ~9a164191845536z|/2g195392735427z
raiden >2a154373529584 #1a1542328173948554z %2i314522763859 %5a612236634739|@4w164173936456
ezio >1s155293755237z &5s144282946638 +1w581401243353z +1r59061431224152z|$4s511629598124z
yorha /2s194381946527z #1r164283947551z <3s184293857336z +1s590321132450z|$5k512245887663z
jett >2i165392856544z #2i174282935637z &3i154281966728z @5i164383957455z|~5a174293756437z
leon >1s154392865447z /2b195381935627z /1s175292836547z #1g154282967543z|*5f164371937556z
freddy >1d164172948657z :1k52132414365752z $4d51122438887263z ^1y512227597382z/525566|*6g153281957546z
papyrus >1w143324628291836597766535z !1b53512112245886938161z @4g153164439672 &6w1541819234659478z|$3b512237488673z
zagreus /1r195182936657z #1r154382956535z =1r174152839456z +1g590311341352z|%5r612433753846
marceline /1r18539172418234z <5r154291856437z +1v55011206263245z +1k5902130123331151z|&4r164291754537
patricio >1h164281947356z @3h154282957537z ^1d173221738968z !1j112753738381695427|*5h154291765527z
homer >1h155281947728354683z >1y164281977637z ^1r233372764927z :1h52120515324751z|*8w154362817495
shrek >1j145373958766z %1j113143875842z $2d5212112427596253z &5e174182947627z|^3j5913312152
po /1w194292836556z =1g164272946438z $4d51132858876243z ^1g52212334513573z|*8y154281947756z
stitch >2b154293754634z ~4r174391856537z @3b154281937637z *5c155183957435z|$5h512226587863z
buzz >1r154382947652z +1s55021219264351z /2j185291836637z #2a174391854537z|=1j164131729665
zuko /2f195281935647z /3o174291847536z =1a154373519465 ~5f1742237184937645z|@3g145182946638
toph >1d145272938566z ^3d271222346379z :1e51211127485941z <6s164291835736z|@4d164132628495
korra @4a165272937547z &4o155273968536z =2r164283957345 @4i154382947557z|&4b174192856437z
jack /1w193283965537z /2a184191856527z ^2w582411335273z <5i154281936547z|$5g5113577454z
bill >1y164281957643z !1g511889z/263754736527z <3u155173968624z !1y501898z/3752725537z|&6r154362719486
perry >1t164372958556z #1d1751427364849668z ^2o41592743z ~5c144392856527z|*4o164272935647z
gumball >1a154192765537z ^1y51132247578371z $2o512327388663z +1a59022214312551z|*6h174372926536z
yoda /1j194392856627z =2j144281937546z <6e164382955736z &5j174181936628z|/2w193181955638z
mando >1r164391856537z ~5o1642236171948546z :1j55021325434252z ~7g164281937557|#3s174392865527z
harry >1y164382935476 >1r164271938466z <5g164182956437 +1i5814123122034151z|&4a144381966738z
gandalf >1w154392765427z ^1w591423123251z /2i194281936537z :1w5011132415285941z|*7g154391825437
wick >1g164291835467z /1s195291846357z #1d155382947554z $7r512216587663z|*4k164372917567z
terminator >3o154382957654z #1s174282936446z ~5g164392835547z %2r315263259845z|@4s164291855637z
neo /1e184291835437z <7j154292865536 ^2e5813113251z %8e215334652759|@3j154191856437z
eleven >1r154391825527z >2r164192856447z $3g22177278z/253575/4247 :1z502211465923z|<7r154391835627z
ghostface /1s195381936547z ^1w132226374558768663z <3k154281965637z :1w5012263959443251z|/3r194292865537z
kong >1d154281937556z *4d164291845627z /1a19518243719465z %1d513215278955z|*6o145371937647z
ghidorah ~3y164273449285 ~3y15426351937496 &4g174281967528z +1g5902120334224151z|%7y613325734648
mothra >1c153382947655z $6i512315377683z :1c5502140827573646z +1o580113052735244351z|@6i154391865537z
skibidi >1j154373629485 <5t155182946837z ^2j522437766184z $7w21232758857343z|&4j154281936728
nyan >1h153282946457z =1a164281956437z !1h2132768818z/335375/4546 @5m144392856637z|&5a154191866437z`.trim().split(/\s*\n\s*/)){
   const [id,...slots]=row.split(/\s+/);
   scripts.set(id,slots.map(instruction=>instruction.split('|').map(code=>{
     const mode=code[0],n=Number(code[1]),col=tinta[code[2]],text=code.slice(3);
     const central='+:^%!$'.includes(mode),paths=text.split('/').map(str=>{
       const closed=str.endsWith('z'),points=str.match(/\d\d|[qc]/g);
       const line=new Path2D(),dots=[];let x,y,len=0,px,py;
       function pt(){
         const num=points.shift();
         const pair=[(Number(num[0])-(central?5:0))*.2,(Number(num[1])-5)*.2];
         if(px!==undefined)len+=hypot(pair[0]-px,pair[1]-py);
         [px,py]=pair;dots.push(pair);return pair
       }
       // la misma línea partida en puntos, para poder engordarla y afilarla
       const poli=[];let cx,cy;const anda=(...K)=>{const n=K.length>1?9:3;for(let i=1;i<=n;i++){const u=i/n,v=1-u,A=[[cx,cy],...K],B=K.length===1?[v,u]:K.length===2?[v*v,2*u*v,u*u]:[v**3,3*u*v*v,3*u*u*v,u**3];poli.push([0,1].map(d=>A.reduce((s,q,j)=>s+q[d]*B[j],0)))}[cx,cy]=K[K.length-1]};
       [x,y]=pt();line.moveTo(x,y);cx=x;cy=y;poli.push([x,y]);
       while(points.length){
         if(points[0]==='q'){points.shift();const p=pt();[x,y]=pt();line.quadraticCurveTo(...p,x,y);anda(p,[x,y])}
         else if(points[0]==='c'){points.shift();const p=pt(),u=pt();[x,y]=pt();line.bezierCurveTo(...p,...u,x,y);anda(p,u,[x,y])}
         else{
           const [u,v]=pt();
           if(points.length&&!isNaN(+points[0])&&(!closed||'@~&/><$'.includes(mode))){
             const xx=(Number(points[0][0])-(central?5:0))*.2,yy=(Number(points[0][1])-5)*.2;
             line.quadraticCurveTo(u,v,(u+xx)*.5,(v+yy)*.5);anda([u,v],[(u+xx)*.5,(v+yy)*.5])
           }else{line.lineTo(u,v);anda([u,v])}
           x=u;y=v
         }
       }
       if(closed)line.closePath();
       let L=0;const lar=poli.map((q,i)=>i?L+=hypot(q[0]-poli[i-1][0],q[1]-poli[i-1][1]):0);
       let giro=0;for(let i=2;i<poli.length;i++){const [p,q,s]=[poli[i-2],poli[i-1],poli[i]],d=Math.atan2(s[1]-q[1],s[0]-q[0])-Math.atan2(q[1]-p[1],q[0]-p[0]);giro+=abs(Math.atan2(sin(d),cos(d)))}
       return {line,closed,len,x,y,poli,lar,total:L,clip:giro>2.9,env:closed?bulto(dots):null}
     });
     return {mode,n,col,paths}
   })))
 }
 const inks=new Map();
 function ink2(central,c){   // degradado en las unidades del dibujo: la raíz se funde con el centro y la punta arde
   const k=(central?'c':'l')+c;let g=inks.get(k);if(g)return g;
   if(!(c&&c[0]==='#'&&c.length===7))return c;
   if(central){g=ctx.createRadialGradient(0,0,.1,0,0,1.05);g.addColorStop(0,c+'30');g.addColorStop(.55,c+'a0');g.addColorStop(1,c)}
   else{g=ctx.createLinearGradient(0,0,1.75,0);g.addColorStop(0,c+'00');g.addColorStop(.28,c+'50');g.addColorStop(.7,c+'d8');g.addColorStop(1,c)}
   if(inks.size>160)inks.clear();inks.set(k,g);return g
 }
 function palido(c){   // los colores casi blancos se quedan sin volumen: acero azulado o el mismo tono más hondo
   if(!valid(c))return efTono(c);const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),m=min(...v),M=max(...v);if(m<150)return c;if(M-m<45)return '#8fa8dc';
   return '#'+v.map(q=>Math.round(M-(M-q)*Math.min(3,130/(M-m))).toString(16).padStart(2,'0')).join('')
 }
 function bulto(P){   // caja de la forma en sus unidades
   const X=P.map(q=>q[0]),Y=P.map(q=>q[1]);return [min(...X),min(...Y),max(...X),max(...Y)]
 }
 // Forma cerrada pintada una sola vez con plasma liso (cuerpo teñido y corazón blanco, bordes que se deshacen) y guardada: tres variantes que se alternan al ritmo del fuego.
 function lengua(S,col,white,central,v){
   const k=col+v,M=S.tile||(S.tile=new Map());let q=M.get(k);if(q)return q;
   const T0=efHoja('fx-plasma',col,512,256),hot=artGet('fx-plasma');if(!T0||!hot)return null;
   const D=MOBILE?96:150,pad=.16,[x0,y0,x1,y1]=S.env,bw=x1-x0+pad*2,bh=y1-y0+pad*2,W=Math.ceil(bw*D),H=Math.ceil(bh*D),nw=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingQuality='high';return [c,g]};
   const [m,mg]=nw(W,H);mg.setTransform(D,0,0,D,(pad-x0)*D,(pad-y0)*D);mg.fillStyle='#fff';mg.fill(S.line);
   const suave=(d)=>{let [a,ag]=nw(Math.ceil(W/2),Math.ceil(H/2));ag.drawImage(m,0,0,a.width,a.height);for(let f=4;f<=d;f*=2){const [b,bg]=nw(Math.ceil(W/f),Math.ceil(H/f));bg.drawImage(a,0,0,b.width,b.height);a=b}while(a.width<W/2){const [b,bg]=nw(a.width*2,a.height*2);bg.drawImage(a,0,0,b.width,b.height);a=b}return a};
   const redondo=(b)=>{const [r,rg]=nw(W,H);rg.drawImage(b,0,0,W,H);rg.drawImage(b,0,0,W,H);   // al desenfocar, las esquinas pierden más que los lados: quedan redondas
     rg.globalCompositeOperation='destination-out';for(let i=0;i<26;i++){const a=srnd(i+v*40+S.x*9,3301)*T,d=.55+.5*srnd(i,3302+v),X=(pad-x0+(x0+x1)/2+Math.cos(a)*(x1-x0)/2*d)*D,Y=(pad-y0+(y0+y1)/2+Math.sin(a)*(y1-y0)/2*d)*D,s=(.05+.1*srnd(i,3303+v))*D;rg.globalAlpha=.5;rg.drawImage(cdSoft('0,0,0'),X-s*2,Y-s*.8,s*4,s*1.6)}return r};
   const B2=suave(16),B1=redondo(B2),[c,g]=nw(W,H),n=hot.naturalWidth/512,x=(v*170+S.x*90+400)%200;
   const capa=(im,sx,sy,sw,sh,al,masks)=>{const [l,lg]=nw(W,H);lg.drawImage(im,sx,sy,sw,sh,0,0,W,H);lg.globalAlpha=.55;lg.drawImage(im,sx+60*n*(im===hot?1:1/n),sy,sw,sh,0,H*-.35,W,H*1.6);lg.globalAlpha=1;lg.globalCompositeOperation='destination-in';for(const b of masks)lg.drawImage(b,0,0,W,H);
     const G=central?lg.createRadialGradient((pad-x0)*D,(pad-y0)*D,.06*D,(pad-x0)*D,(pad-y0)*D,1.1*D):lg.createLinearGradient(pad*D,0,W-pad*D,0);G.addColorStop(0,'rgba(0,0,0,.05)');G.addColorStop(.4,'rgba(0,0,0,.75)');G.addColorStop(.78,'#000');G.addColorStop(1,'rgba(0,0,0,.25)');lg.fillStyle=G;lg.fillRect(0,0,W,H);g.globalAlpha=al;g.drawImage(l,0,0)};
   capa(T0,x,26,250,76,.85,[B1]);g.globalCompositeOperation='lighter';capa(T0,(x+90)%200,34,250,60,.35,[B1,B2]);if(white)capa(hot,x*n,(128+34)*n,250*n,60*n,.34,[B2,B2,B2,B1]);
   q=[c,x0-pad,y0-pad,bw,bh];if(M.size>12)M.clear();M.set(k,q);return q
 }
 function enLinea(S,d){   // punto y rumbo a una distancia del arranque
   const {poli:P,lar:K}=S;let i=1;while(i<P.length-1&&K[i]<d)i++;const a=P[i-1],b=P[i],l=K[i]-K[i-1]||1,u=sat((d-K[i-1])/l);return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,(b[0]-a[0])/l,(b[1]-a[1])/l]
 }
 function cometa(S,d0,d1,w){   // tramo de la línea entre d0 y d1: nace en nada, engorda hacia la cabeza y acaba redondo
   d0=max(0,d0);ctx.beginPath();if(d1-d0<.01)return;const N=few?9:15,A=[];for(let i=0;i<=N;i++){const u=i/N,q=enLinea(S,d0+(d1-d0)*u);A.push([q,w*u**1.25*(u>.86?Math.sqrt(max(0,1-((u-.86)/.14)**2)):1)])}
   for(const [q,h] of A)ctx.lineTo(q[0]-q[3]*h,q[1]+q[2]*h);for(let i=N;i>=0;i--){const [q,h]=A[i];ctx.lineTo(q[0]+q[3]*h,q[1]-q[2]*h)}ctx.closePath()
 }
 function drawInk(e,f,opacity){
   const parts=scripts.get(e.id)?.[e.s===3?0:e.s+1];
   if(!parts)return;
   const basic=e.s===3,ult=e.s===2,r=basic?23:ult?142:e.s===1?73:81;
   const scale=basic?.83:ult?1.45:1.04;
   for(let layer=0;layer<parts.length;layer++){
     const {mode,n,col,paths}=parts[layer],sym='+=:'.includes(mode),wheel='*@<&'.includes(mode);
     const count=n*(sym?2:1),spin=mode==='@'||mode==='&',axial='>=#~/'.includes(mode);
     const c=col||e.p[0],dark=c===tinta.z||c===tinta.k,edge=dark?e.p[1]:c;
     for(let i=0;i<count;i++){
       const j=sym?i>>1:i,side=i%2?-1:1;
       const delay=(wheel?(mode==='&'?.31*j/n:0):j*.35/n)+layer*.1;
       const t=(f-delay)/(1-delay);
       if(t<=0||t>=1)continue;
       const up=1-(1-t)**3,shrink=1-t,fade=sat((1-t)*2.1)*sat(t*13)*opacity;
       let angle=0,x=0,y=0,w=.32+.68*up,b=w;
       if(wheel){
         angle=e.a+j*T/n+(spin?(mode==='&'?-3.8:2.7)*up:0);
         if(mode==='<'){x=(1-up)*r*.9;w=b=.2+shrink*.9}
         else{x=r*(.16+.28*t);b*=.93}
       }else if(axial){
         angle=e.a;
         x=basic?17+9*t:15+up*r*.22;
         if(mode==='~'){angle+=(j-(n-1)/2)*.34+(.52-t)*.45;x+=j*.04*r}
         if(mode==='/'){angle+=side*(up-1)*1.12+j*.12;x+=r*.13}
         if(mode==='#'){x+=up*r*.98;b*=.66+.3*cos(t*PI);w*=.78}
       }else if(mode==='$'){
         const a=j*T/n+2.6*t;x=r*cos(a)*(.32+.78*up);y=r*sin(a)*(.3+.59*up);w=b=.25+up*.21;angle=sin(a)*.5
       }else if(mode==='%'){
         x=r*(j-(n-1)*.5)*.54;y=r*(-1.92+1.93*up);w=b=n>1?.49:.97
       }else if(mode==='+'){y=-r*(up*.44+.26);w*=1.24;b*=.87}
       else if(mode==='!'){y=-r*t*.2;angle=sin(t*PI)*.18*(j%2?1:-1)}
       else if(mode==='^'){y=-r*(.39+.34*up);w*=.82;b*=.82}
       ctx.save();ctx.rotate(angle);ctx.translate(x,y);
       if(spin||mode==='/'||mode==='~')ctx.rotate(t*.24*side);
       if(mode==='@'||mode==='&')ctx.transform(1,shrink*.33,.1,1,0,0);
       if(sym&&i%2)ctx.scale(mode==='='?1:-1,mode==='='?-1:1);
       ctx.scale(w*r,b*r);ctx.lineJoin='round';ctx.lineCap='round';
       const lw=scale/(r*max(.31,w)),central='+:^%!$'.includes(mode);
       for(let p=0;p<paths.length;p++){
         const {line,closed,len,x:xx,y:yy}=paths[p],alpha=fade*(p?.81:1);
         if((closed||paths[p].clip)&&!basic)continue;   // las siluetas rellenas eran manchas de color ajenas al ataque (titan, espina, estrella…): cada técnica ya tiene su efecto propio
         const drift=1-(1-sat(t*2.85))**2;
         if(drift<1)ctx.setLineDash([max(.001,drift*len),20]);
         const g=ink2(central,c),gd=dark?ink2(central,edge):g,gw=ink2(central,white);
         ctx.globalCompositeOperation='source-over';
         const TX=closed&&!basic?lengua(paths[p],dark?'#3a2560':palido(c),!dark&&palido(c)===c,central,few?0:Math.floor(game.t*11+i*1.7+p)%3):null;
         if(closed&&!TX){ctx.globalAlpha=alpha*(dark?.7:.55);ctx.fillStyle=g;ctx.fill(line)}
         ctx.globalCompositeOperation='lighter';
         if(TX){   // lengua de plasma con la silueta de la técnica: respira y no tiene bordes duros
           const [im,X,Y,Q,R]=TX,z=1+.05*sin(game.t*13+i*2);ctx.globalAlpha=alpha*.86;ctx.globalCompositeOperation='source-over';ctx.drawImage(im,X*z,Y*z,Q*z,R*z);   // cuerpo con su color: sumando luz se quemaba a blanco sobre suelo claro
           ctx.globalCompositeOperation='lighter';if(!dark){ctx.globalAlpha=alpha*(palido(c)===c?.3:.08);ctx.drawImage(im,X*z,Y*z,Q*z,R*z)}ctx.globalAlpha=alpha*.12;ctx.drawImage(im,X*1.12*z,Y*1.12*z,Q*1.12*z,R*1.12*z);
           star(xx,yy,.05/w,edge,alpha*.6,angle+t*2);continue
         }
         if(!closed&&!basic){   // trazos abiertos: un cometa de luz que recorre el camino y se apaga, no un garabato quieto
           const S=paths[p],L=S.total,cab=L*(drift*.55+.6*t),cola=min(1.25,L*.62);ctx.setLineDash([]);
           for(const [g0,k,al] of few?[[gd,1.7,.6],[gw,.7,.8]]:[[gd,5.2,.12],[gd,3,.24],[gd,1.6,.75],[gw,.72,.95]]){cometa(S,cab-cola*(k<1?.7:1),min(cab,L),lw*k);ctx.globalAlpha=alpha*al;ctx.fillStyle=g0;ctx.fill()}
           if(cab<L&&!few){const q=enLinea(S,cab);star(q[0],q[1],.07/w,edge,alpha*.8,t*5)}
           ctx.setLineDash([]);ctx.lineDashOffset=0;continue
         }
         if(!few){ctx.globalAlpha=alpha*.10;ctx.lineWidth=lw*(basic?8:15);ctx.strokeStyle=gd;ctx.stroke(line)}
         ctx.globalAlpha=alpha*.24;ctx.lineWidth=lw*(basic?4:7);ctx.strokeStyle=gd;ctx.stroke(line);
         ctx.globalAlpha=alpha*.8;ctx.lineWidth=lw*(basic?1.7:closed?2:3);ctx.stroke(line);
         ctx.globalAlpha=alpha*(dark?.35:.75);ctx.lineWidth=lw*(closed?.75:1.1);ctx.strokeStyle=gw;ctx.stroke(line);
         ctx.setLineDash([]);
         if(!dark){
           ctx.strokeStyle=white;ctx.globalAlpha=alpha*.92;ctx.lineWidth=lw*1.5;
           ctx.setLineDash([.1+len*.09,len+4]);ctx.lineDashOffset=-len*(drift*.51+.49*t)+.12;ctx.stroke(line);ctx.setLineDash([]);ctx.lineDashOffset=0
         }
         if(!p&&!few&&count<9&&!basic&&drift>.96)star(xx,yy,.056/w,edge,alpha*.85,angle+t*2)
       }
       ctx.restore()
     }
   }
 }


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
   }else if(id==='sasuke'&&s===1){
     const u=sin(PI*f);
     at(0,-53-13*u,t*3);glow(0,0,52,tinta.r,u);
     oval(0,0,24,24,0,tinta.r,4,u);
     for(let j=0;j<3;j++){
       ctx.rotate(T/3);ctx.globalCompositeOperation='source-over';
       ctx.beginPath();ctx.moveTo(2,0);ctx.bezierCurveTo(10,-6,9,-25,22,-17);ctx.quadraticCurveTo(14,-16,16,-7);ctx.closePath();
       fill(ink,u);pen(tinta.r,1.8,u)
     }
     ctx.restore()
   }else if((id==='kaiju'&&(s===3||s===1))||(id==='zoro'&&s===3)||(id==='sasuke'&&s===3)){
     at(0,0,a);
     const c=s===1?tinta.i:e.p[0],R=s===1?138:64,arc=s===1?4.7:1.75;
     for(let k=0;k<3;k++){
       const u=sat((f-k*.075)*1.19),v=arc*sat(u*2.45),b=-arc*.5+arc*.52*u;
       ribbon(b,R-k*7,v,6,c,o*(1-u),13);
       if(id==='sasuke')bolt(18,0,cos(b+v)*74,sin(b+v)*74,k+Math.floor(t*22),tinta.a,o,7,19)
     }
     ctx.restore()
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
   if(b.phase==='charge'){
     const v=sat(1-b.t/(b.total||1));
     for(let j=0;j<(few?4:9);j++){
       const k=frac(t*1.56+j*.27),R=21+(1-k)*88;
       ribbon(j*2.4+t*3,R,1.17,4,c,v*sin(PI*k),-27);
       oval(36*(1-k),0,R*.42,R,t*.54,c,2.2,v*k)
     }
     glow(0,0,44+v*52,c,.93);star(0,0,14+v*33,h,.98,-t*2)
   }else if(b.len>1){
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
 function armor(q,t){
   const o=sat((q.ktFM-q.ktFT)*3)*sat(q.ktFT*3),c=tinta.u;
   at(q.x,q.y+4*sin(3*t),0);ctx.scale(.8+o*.2,.36+o*.64);
   glow(0,-76,143,tinta.v,.6*o,203);
   for(const side of [-1,1]){
     ctx.save();ctx.scale(side,1);
     function plate(points,alpha){
       ctx.globalCompositeOperation='source-over';path(points);ctx.closePath();fill('#1d094d',o*alpha);
       ctx.globalCompositeOperation='lighter';pen(c,6,.37*o);pen('#c99aff',1.45,.89*o)
     }
     plate([0,-156,26,-137,34,-112,30,-84,14,-73,0,-64,6,-89,0,-97],.84);
     plate([0,-125,24,-132,60,-177,43,-122,10,-109],.77);
     plate([8,-73,69,-115,124,-77,91,-78,119,-47,81,-55,74,-31,51,-70],.67);
     plate([5,-103,26,-111,17,-100,8,-97],.97);glow(16,-104,21,tinta.m,o,8);ray(9,-101,-.34,19,3,white,o);
     for(let j=0;j<4;j++){
       const y=j*21-56,x=70-j*4+sin(t*3)*4;
       ctx.beginPath();ctx.moveTo(13,y+15);ctx.quadraticCurveTo(x,y+21,x,y-13);ctx.quadraticCurveTo(x+15,y+20,17,y+25);ctx.closePath();
       fill(c,.29*o);pen(tinta.p,5,.65*o);pen('#dec0ff',1.6,o)
     }
     for(let j=0;j<9;j++){
       const k=frac(seed(j)+t*.71),x=54+j*7+sin(t*4+j)*6;
       ray(x,32-140*k,-1.47,20+35*k,3,tinta.p,sin(k*PI)*o)
     }
     ctx.restore()
   }
   if(q.ktFT<1.45){
     const v=sat((1.45-q.ktFT)*1.5);
     ctx.rotate(q.angle);oval(24,0,97,145,0,c,8,v,-1.44,1.44);
     path([37,-144,17-v*81,0,37,144]);pen(tinta.l,2.5,v);
     ray(-64,0,0,229,9,tinta.p,v);ray(-64,0,0,229,2,white,v);star(165,0,43,tinta.l,v,0)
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
       ctx.globalCompositeOperation='source-over';ctx.globalAlpha=o*.5;ctx.drawImage(cdSoft('70,130,255'),-15,-15,30,30);efPiedra(ctx,0,0,(3.6+seed(k+3)*5.4)*(.45+.55*sin(min(1,(1-v)*2.2)*PI/2)),k,t*(k%2?5:-4)+k,o*min(1,v*6));
       ctx.restore();ribbon(a,R,-.84,2.4,tinta.b,o*sin(v*PI),r*.57)
     }
   }
   const lens=r*(domain?.18:.44);
   ctx.rotate(-.27+.11*sin(t*2));
   glow(0,0,lens*2.86,tinta.b,o);
   ctx.globalCompositeOperation='source-over';if(domain){ctx.beginPath();ctx.arc(0,0,lens,0,T);fill('#01011a',.91*o);
   ctx.globalCompositeOperation='lighter';pen(tinta.a,4,o);pen(white,1.7,o)}else{efBola(ctx,0,0,lens*1.25,'#1f5cff',o,t*4,7);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=o*.85;ctx.drawImage(cdSoft('2,4,40'),-lens*.8,-lens*.8,lens*1.6,lens*1.6)}
   ctx.globalCompositeOperation='lighter';
   for(let j=0;j<4;j++)oval(0,0,lens*(1.9+j*.24),lens*(.26+j*.05),0,j%2?tinta.a:tinta.u,2,o,t*4+j*1.57,t*4+j*1.57+2.6);
   glow(0,0,lens*3.1,tinta.i,.86*o,lens*.18)
 }
 function specials(cx,cy){
   const t=game.t;
   let flames=false;
   for(const q of players) {
     if(q.dead||!q.c)continue;
     if(q.c.id==='kaiju'&&q.breath&&Number.isFinite(q.breath.ang))titanBreath(q,q.breath,t);
     if(q.c.id==='sasuke'){
       if(q.ktF==='susanoo'&&q.ktFT>0)armor(q,t);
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


 const cantos=[];   // las piedras que saltan se pintan al final: debajo de la luz salían lechosas
 function sueltaCantos(){for(const[m,w,s,a]of cantos){ctx.save();ctx.setTransform(m);efPiedra(ctx,0,0,w,s,a,1);ctx.restore()}cantos.length=0}
 function stage(cx,cy){
   cantos.length=0;
   const ligera=!enabled();if(ligera){
     let resto=false;for(let i=events.length-1;i>=0;i--){const e=events[i],f=(game.t-e.t)/e.life;if(f>=1||f<-.03){events.splice(i,1);continue}
       if(!EF_FRENTE[e.id]){resto=true;continue}
       if(f>0&&cdSee(e.x,e.y,320))efFrente(ctx,TONO_UL[e.id]||tonoLL(e.p[0]),e.x-cx,e.y-cy,e.r*1.12,sat(f*1.25),e.t+e.salt*.1,min(1,(1-f)*4.5),e.id,Math.floor(e.salt),true,e.a)}
     if(!resto)return;pasa=true}
   ctx.save();ctx.translate(-cx,-cy);ctx.globalCompositeOperation='lighter';ctx.lineJoin='round';
   for(let i=events.length-1;i>=0;i--){
     const e=events[i],f=(game.t-e.t)/e.life;
     if(f>=1||f<-.03){events.splice(i,1);continue}
     if(ligera&&EF_FRENTE[e.id])continue;
     if(f<0||abs(e.x-cx-VW/2)>VW/2+310||abs(e.y-cy-VH/2)>VH/2+420)continue;
     const [c,h]=e.p,o=sat((1-f)*1.75),r=e.r;
     at(e.x,e.y,0);
     if(e.s===3){
       ctx.save();ctx.rotate(e.a);if(e._l===undefined){e._l=vdLado(e.q);e._x=24;const s=salidaDe(e.q);if(s){const dx=s.x-e.x,dy=s.y-e.y;e._x=dx*Math.cos(e.a)+dy*Math.sin(e.a);e._l=dy*Math.cos(e.a)-dx*Math.sin(e.a);e._p=!!FP[e.id].aire}}if(e._p){ctx.restore();ctx.restore();continue}ctx.translate(e._x,e._l);
       const tiro=boca.has(e.id)?boca.get(e.id):(boca.set(e.id,(CHARS.find(q=>q.id===e.id)||{}).kind!=='melee'),boca.get(e.id)),hoja=artGet('fx-boca');
       if(!hoja)star(0,0,r*(1-f)*.56,c,.58*o,e.salt);else if(tiro)efBoca(ctx,-3,0,0,c,Math.min(1,f*1.25),60);   // fogonazo con cuerpo; los de cuerpo a cuerpo ya llevan su tajo
       sparks(44,f,c,h,.6*o,few?2:4,e.salt,1.9);ctx.restore()
     }else{
       const big=e.s===2;
       // Pequeña caída local de luminosidad para recortar las siluetas contra el terreno.
       if(big){
         ctx.globalCompositeOperation='source-over';glow(0,0,r*1.65,ink,.68*o);ctx.globalCompositeOperation='lighter';
         if(!few)for(let j=0;j<20;j++){
           const a=j*2.4+e.salt,l=r*(1.46+seed(j)*.58),d=l*(.27+.66*sqrt(f));
           ray(cos(a)*d,sin(a)*d,a+PI,r*.49*(1-f),1.85,j%2?c:h,o*.54)
         }
       }
       glow(0,0,r*(.58+f),c,o*.56);
       glow(0,0,r*1.12,h,o*max(0,.6-f*1.45),r*.096);
       for(let j=0;j<e.score.length;j++){
         const start=j*.078,t=(f-start)/(1-start);
         if(t>0)motif(e.score[j],e,t,o*min(1,t*18)*(.52-j*.105))
       }
       signature(e,f,o*.78);
       sparks(r*1.08,f,c,h,o*.87,few?8:big?34:15,e.salt)
     }
     if(e.s!==3||!artGet('fx-boca'))drawInk(e,f,o);specialCast(e,f,o);   // en el básico el dibujo a línea medía 20 px y parecía un garabato
     ctx.restore()
   }
   if(ligera){ctx.restore();if(cantos.length)sueltaCantos();pasa=false;return}
   specials(cx,cy);
   for(const q of players){
     if(q.dead||!q.c)continue;
     const b=q.breath,wind=q.anim&&(game.t-q.anim.s)/q.anim.d;
     if(SOLO.has(q.c.id))continue;
     const power=q.kiCharge?sat(q.kiCharge.t/3):q.spinCharge?sat(q.spinCharge.t/4):b&&b.phase!=='fire'?sat(1-b.t/(b.total||1)):q.chargeT>0?q.chargeT:q.anim&&wind>=0&&wind<q.anim.h?wind/q.anim.h:0;
     if(!(power>0))continue;
     const [c,h]=palette(q),t=game.t,rad=12+16*power;
     at(q.x,q.y,b?.ang??q.angle);ctx.translate(q.r+9,0);
     for(let j=0;j<(few?6:14);j++){
       const u=frac(seed(j)-t*1.84),a=j*2.4+t*2,d=rad*.43+u*63;
       ray(cos(a)*d,sin(a)*d,a,u*16,1.7,j%2?c:h,(1-u)*.9)
     }
     glow(0,0,rad*2.35,c,.86);star(0,0,rad*.85,h,.92,t*2);
     oval(0,0,rad*.56,rad,0,h,1.5,power);ctx.restore()
   }
   ctx.restore();if(cantos.length)sueltaCantos()
 }
 function over(cx,cy){
   if(!enabled())return;
   ctx.save();ctx.globalCompositeOperation='lighter';const lleno=impacts.length>12;   // un golpe a una multitud: el destello de cada uno basta, sin tantas chispas que se tapan entre sí
   for(let i=impacts.length-1;i>=0;i--){
     const e=impacts[i],f=(game.t-e.t)/e.life;
     if(f>=1||f<0){impacts.splice(i,1);continue}
     const [c,h]=e.p,o=(1-f)**1.35,r=e.r;
     at(e.x-cx,e.y-cy,e.a);
     if(e.mo&&efHoja('fx-mancha',e.mo,384,384)){
       const g0=1-(1-Math.min(1,f*3.2))**3,s=e.x+e.t*50;ctx.globalCompositeOperation='source-over';efSalpicon(ctx,r*.16,0,r*(.26+.44*g0)*(e.crit?1.2:1),e.mo,Math.min(1,(1-f)*2.2),s);
       for(let j=0;j<(few?3:6);j++){const w=(frac(seed(j+Math.floor(s)))-.5)*2.6,d=r*(.5+1.5*g0*(.6+.4*frac(seed(j+7))));ctx.save();ctx.translate(cos(w)*d,sin(w)*d);ctx.rotate(w-PI*.5);ctx.globalAlpha=Math.min(1,(1-f)*2);efGoton(ctx,0,0,(2.6+2*frac(seed(j+3)))*(1-f*.5),e.mo);ctx.restore()}
       ctx.restore();ctx.globalCompositeOperation='lighter';continue
     }
     if(efImpacto(ctx,0,0,0,e.crit?'#ffb32e':c,f,r*(e.crit?1.75:1.4),Math.floor(e.x*3+e.y+e.t*50),e.crit)){
       ctx.globalCompositeOperation='lighter';if(!lleno||i%3===0)glow(0,0,r*1.5,c,.3*o);if(!lleno||e.crit||i%2)sparks(r*1.85,f,c,h,o*.8,few?3:e.crit?(lleno?4:9):lleno?2:4,Math.floor(e.x),1.5);ctx.restore();continue
     }
     if(!few||e.crit)oval(0,0,r*(.4+f)*.7,r*(.4+f),0,h,2,o*.76);
     sparks(r*1.85,f,c,h,o,few?5:e.crit?18:10,Math.floor(e.x),4.8);
     star(0,0,r*1.21*o,e.crit?'#ffad17':c,o,.61);
     if(e.crit)ray(-r*1.5*o,0,0,r*3.4*o,3,h,o);
     ctx.restore()
   }
   ctx.restore()
 }
 function slash(s,x,y,f){
   if(!enabled()||!P?.c||P.c.id==='rockera'||!(s.range>0&&s.arc>0&&Number.isFinite(s.ang))||f>=1||f<0||++light>32)return;
   const [c,h]=palette(P),r=min(s.range,320),dir=s.flip===-1?-1:1,span=min(T,s.arc)*dir,u=sat(f*2.85),v=sat((f-.25)/.75);
   const a=s.ang-span*.5+span*v,l=span*(u-v),o=sat(1.42-f*1.56);
   if(s.style==='punch'||s.style==='kick'||s.style==='stretch'){   // un puñetazo no barre un arco: empuja el aire hacia delante
     at(x,y,s.ang);ctx.globalCompositeOperation='lighter';const q=r*(.2+.5*u)*(s.style==='stretch'?1-v:1),z=1-f;
     ray(q,0,PI,r*.55*z,min(9,r*.09),c,.36*o);ray(q,0,PI,r*.42*z,r*.045,h,.8*o);
     if(!few)for(const k of [-1,1]){ray(q*.86,k*min(16,r*.17),PI,r*.34*z,1.8,h,.5*o)}
     ctx.restore();return
   }
   at(x,y,0);ctx.globalCompositeOperation='lighter';
   ribbon(a,r*.96,l,min(14,r*.13),c,o);
   if(!few)ribbon(a,r*.84,l,3,h,.61*o);
   star(cos(a+l)*r*.96,sin(a+l)*r*.96,min(22,r*.21),h,o,a+l);
   ctx.restore()
 }
 function shot(b,x,y,a){
   if(!enabled()||!P?.c||!Number.isFinite(a)||quota++>(few?58:145))return;
   const [main,h]=palette(P),c=valid(b.color)&&!/^#f{6}$/i.test(b.color)?b.color:main,r=min(25,max(3,b.r||4)),speed=hypot(b.vx,b.vy);
   if(!(speed>20))return;
   let tr=tracks.get(b);
   if(!tr){tr=[];tracks.set(b,tr)}
   const p=tr[0],time=game.t,X=b.x+(b._fox||0),Y=b.y+(b._foy||0);   // mientras sale del arma, la estela nace en la punta que se ve
   if(p&&hypot(p.x-X,p.y-Y)>135)tr.length=0;
   if(!tr.length||time-p.t>.012)tr.unshift({x:X,y:Y,t:time});
   if(tr.length>10)tr.pop();
   at(x,y,0);ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
   if(!few&&b._ef3!==3&&(b.boomer||b.homing||r>=6)&&tr.length>2){
     for(let i=1;i<tr.length;i++){
       const u=tr[i-1],v=tr[i],k=sat(1-(time-v.t)*6.8);
       path([u.x-X,u.y-Y,v.x-X,v.y-Y]);pen(c,r*1.41*k,k*.45);pen(h,r*.42*k,k*.84)
     }
   }
   ctx.rotate(a);
   const l=min(100,max(18,speed*.053+r*2));
   if(b._ef3){if(b._ef3===1)ray(0,0,PI,l*.9,r*.16,h,.6)}else{
   ray(0,0,PI,l,r*.91,c,.53);ray(0,0,PI,l*.84,r*.34,h,.88);
   glow(0,0,r*3.9,c,.74)}
   if(!few&&b._ef3!==3&&r>4)for(let j=0;j<4;j++){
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
   star(L,0,r*2.22,c,o,-t);
   if(!few)for(let i=0;i<12;i++){
     const f=frac(seed(i)+t*3),b=i*2.4,d=r*(.33+f*2.1);
     ray(L+cos(b)*d,sin(b)*d,b+PI,r*.9,1.8,c,(1-f)*o)
   }
   ctx.restore()
 }
 function zone(z,x,y,f){
   if(!enabled()||z.fx!=='nv'||!Number.isFinite(f)||f>=1)return;
   const pad=(z.r||0)+abs(z.len||0)+180;
   if(x < -pad||y < -pad||x>VW+pad||y>VH+pad)return;
   const id=z.nvId,t=z.t,r=z.r,o=sat((1-f)*3.2),c=valid(z.col)?z.col:'#82baff';
   if(z.k==='beam'){beam(x,y,z.a,z.len,r,o,c,id);return}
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
 const iconos=new Map(),IC_TONO={mago1:['#ff6a1a','#ffd257'],mago2:['#ff4a12','#ffc23c']};   // técnicas de fuego en manos de alguien vestido de morado
 function emblema(g,i,R,p){   // la silueta de la técnica en relieve: blanca arriba y del color del personaje abajo
   const im=artGet('fx-emblemas'),n=Math.ceil(R*1.36),c=document.createElement('canvas');c.width=c.height=n;const h=c.getContext('2d');h.imageSmoothingQuality='high';h.drawImage(im,i%20*96,(i/20|0)*96,96,96,0,0,n,n);
   const G=h.createLinearGradient(0,n*.2,n*.12,n*.95);G.addColorStop(0,'rgba(255,255,255,0)');G.addColorStop(1,shade(p[0],.62));h.globalCompositeOperation='multiply';h.fillStyle=G;h.fillRect(0,0,n,n);h.globalCompositeOperation='destination-in';h.drawImage(im,i%20*96,(i/20|0)*96,96,96,0,0,n,n);
   g.globalAlpha=.5;g.drawImage(cdSoft('4,5,14'),R-n*.62,R-n*.62,n*1.24,n*1.24);g.globalAlpha=1;g.imageSmoothingQuality='high';g.drawImage(c,R-n/2,R-n/2)
 }
 function tecnica(q){   // quien cambia de técnica lleva en el botón la que toca ahora: elemento de Aang, disparo de Cuphead, golpe de Ryu según hacia dónde ande
   const id=q.c.id;if(id==='aang'&&q.aaEl!==undefined){const n=aaElOf(q);return[n,AA_EL[n].d]}
   if(id==='tinta'&&INK_SHOTS[q.shotIdx])return[q.shotIdx,INK_SHOTS[q.shotIdx].color];
   if(id==='karateka'&&q===P&&game&&!game.over){const m=rawMove(),d=m.on?m.x*Math.cos(P.angle)+m.y*Math.sin(P.angle):0;return d>.45?[1,'#fbbf24']:d<-.45?[2,'#fb923c']:[0,'#60a5fa']}
   return null
 }
 function icono(q,s,N=132){   // botón redondo con la foto del efecto de esa habilidad a medio vuelo: cada personaje tiene el suyo (0 habilidad, 1 C, 2 ulti)
   const id=q.c.id,te=s?null:tecnica(q),p=te?[te[1],...palette(q,s).slice(1)]:IC_TONO[id+s]||palette(q,s),em=artGet('fx-emblemas')&&typeof EMB!=='undefined'?((te&&EMB[id+'@'+te[0]])||EMB[q.c.skin]||EMB[id]||[])[s]:undefined,key=id+(q.c.skin||'')+s+p[0]+N+(artGet('fx-boca')?'':'?')+(em===undefined?'?':em);let c=iconos.get(key);if(c)return c;
   c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),old=ctx,oldFew=few,R=N/2,k=art.get(id)?.[s]||'',salt=(id.charCodeAt(0)*13+id.length*7+id.charCodeAt(id.length-1)+s*8)%113,r=[98,84,188][s]*(.94+seed(salt)*.16);
   try{
     ctx=g;few=false;g.save();g.beginPath();g.arc(R,R,R*.9,0,T);g.clip();
     const G=g.createRadialGradient(R*.72,R*.6,R*.08,R,R,R);G.addColorStop(0,shade(p[0],-.42));G.addColorStop(.62,shade(p[0],-.76));G.addColorStop(1,'#04050c');g.fillStyle=G;g.fillRect(0,0,N,N);
     g.translate(R,R);const z=R*.86/([88,82,172][s]);g.scale(z,z);g.globalCompositeOperation='lighter';g.lineJoin='round';
     const e={q:{...q,x:0,y:0,angle:-.55},x:0,y:0,a:-.55,t:0,s,id,score:k,p,salt,life:1,r},f=.36;
     glow(0,0,r*.9,p[0],.55);for(let v=0;v<2;v++)for(let j=0;j<k.length;j++){const u=(f-j*.078)/(1-j*.078);if(u>0)motif(k[j],e,u,1-j*.12)}
     signature(e,f,.8);drawInk(e,f,1);sparks(r*1.05,f,p[0],p[1],.9,16,salt);g.restore();
     g.globalCompositeOperation='source-over';const B=g.createRadialGradient(R,R,R*.55,R,R,R*.9);B.addColorStop(0,'rgba(0,0,0,0)');B.addColorStop(1,'rgba(2,3,10,.72)');g.fillStyle=B;g.beginPath();g.arc(R,R,R*.9,0,T);g.fill();
     const L=g.createLinearGradient(0,R*.1,0,R*.95);L.addColorStop(0,'rgba(255,255,255,.34)');L.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=L;g.beginPath();g.ellipse(R,R*.55,R*.66,R*.4,0,0,T);g.fill();
     if(em>=0)emblema(g,em,R,p);
     const M=g.createLinearGradient(0,0,N*.4,N);M.addColorStop(0,'#f4f7ff');M.addColorStop(.35,'#8b95a8');M.addColorStop(.55,'#4b5366');M.addColorStop(.8,'#a9b3c6');M.addColorStop(1,'#2a3040');g.lineWidth=R*.1;g.strokeStyle='#05060c';g.beginPath();g.arc(R,R,R*.91,0,T);g.stroke();g.lineWidth=R*.075;g.strokeStyle=M;g.beginPath();g.arc(R,R,R*.925,0,T);g.stroke();g.lineWidth=R*.03;g.strokeStyle=p[0];g.beginPath();g.arc(R,R,R*.865,0,T);g.stroke();
   }catch(err){console.warn('icono',id,err)}finally{ctx=old;few=oldFew}
   if(iconos.size>60)iconos.clear();iconos.set(key,c);return c
 }
 return {begin,cast,hit,stage,over,shot,slash,beam,zone,corona,enabled,icono}
})();

