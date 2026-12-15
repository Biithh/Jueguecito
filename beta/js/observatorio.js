'use strict';
// Observatorio. El suelo se guarda en una textura local, las luces y los
// mecanismos se dibujan en tiempo de juego. Los puntos de uso son LOBBY.
const Observatorio=(()=>{
 const night='#070e21',ice='#89eaff',brass='#e5b969',edge='#526483',snow='#fff3c6',navy='#151e3c';
 const names={start:'Batalla',chars:'Vestuario',maps:'Cartografía',net:'Multijugador',chamber:'Transporte',opts:'Ajustes',ach:'Trofeos',syn:'Sinergias',gacha:'Gachapón',hielo:'Reino Helado',perks:'Mejoras',ult:'Carga de ulti'};
 let plate=null;
 function path(v,a,b,w=1){ctx.beginPath();for(let i=0;i<v.length;i+=2)ctx.lineTo(v[i],v[i+1]);if(a){ctx.closePath();ctx.fillStyle=a;ctx.fill()}if(b){ctx.strokeStyle=b;ctx.lineWidth=w;ctx.stroke()}}
 const ring=(r,col,w=1,f=null)=>hcirc(0,0,r,f,col,w);
 function arc(r,a,b,col,w){ctx.beginPath();ctx.arc(0,0,r,a,b);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}
 function loop(n,draw){ctx.save();for(let j=0;j<n;j++){draw(j);ctx.rotate(TAU/n)}ctx.restore()}
 function glow(x,y,r,col,a=1){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');ctx.save();ctx.globalAlpha*=a;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()}
 function flare(x,y,s,c){path([x-s,y,x-s*.14,y-s*.14,x,y-s*1.65,x+s*.14,y-s*.14,x+s,y,x+s*.14,y+s*.14,x,y+s*1.65,x-s*.14,y+s*.14],c)}
 function floorArt(){
  const o=document.createElement('canvas');o.width=2300;o.height=1600;
  withCtx(o.getContext('2d'),()=>{
   ctx.lineJoin='round';ctx.fillStyle='#080e23';ctx.fillRect(0,0,2300,1600);
   let seed=365;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let j=0;j<90;j++){const x=rand()*2300;glow(x,rand()*1600,200+rand()*400,['#5a43cb','#185291','#1f96ad'][j%3],.125)}
   for(let j=0;j<7000;j++){
    const x=rand()*2300,y=rand()*1600;
    ctx.fillStyle=j%4?'#dceaff77':'#fedf9366';ctx.fillRect(x,y,1.3,1.3);
    if(!(j%59)){glow(x,y,15,'#68caff',.5);flare(x,y,2+rand()*3,'#ecf8ff')}
   }
   for(let i=0;i<30;i++){
    const X=rand()*2150,Y=rand()*1600;let points=[];
    for(let n=0;n<6;n++){const x=X+rand()*160,y=Y+rand()*135;points.push(x,y);hcirc(x,y,2,'#90cbff95')}
    path(points,null,'#87ccff35')
   }
   ctx.save();ctx.translate(800,800);
   for(let j=0;j<6;j++){
    const r=[295,310,418,555,672,716][j];ring(r,'#b3ecfe32',1.25);
    loop(36,n=>{if(n%3===0)hcirc(0,-r,3,navy,'#90d5ff60');else arc(r-5,-.06,.06,'#fecd8839',1)})
   }
   ctx.restore();
   for(const k of [...LB_KEYS,'train']){
    const s=LOBBY[k],x=s.x-800,y=s.y-800,ang=Math.atan2(y,x),d=Math.hypot(x,y);
    ctx.save();ctx.translate(800,800);ctx.rotate(ang);
    const w=k==='start'?55:36;
    {
     ctx.fillStyle='#080d20';ctx.fillRect(0,-w-7,d,2*w+14);
     ctx.fillStyle='#2d405d';ctx.fillRect(0,-w,d,2*w)
    }
    for(let j=157;j<d;j+=32){
     const n=(j-157)/32;
     path([j+2,-w+4,j+31,-w+4,j+31,w-4,j+2,w-4],n%2?'#202f49':'#263750','#3d5267');
     path([j+6,-w+5,j+6,w-5],null,'#81aaca36',1.5);
     if(n%3===0)path([j+10,-9,j+21,0,j+10,9],null,s.col+'a1',2)
    }
    for(const side of [-1,1]){
     ctx.save();ctx.scale(1,side);
     path([152,w,d,w],null,brass,2);path([152,w-5,d,w-5],null,s.col+'a1',2);
     for(let j=222;j<d-80;j+=108){hrect(j-5,w-7,10,14,navy,brass,1,2);glow(j,w,18,s.col,.65);hcirc(j,w,3,snow)}
     ctx.restore()
    }ctx.restore()
   }
   for(const k of [...LB_KEYS,'chamber']){
    const s=LOBBY[k],r=k==='start'?125:k==='chamber'?72:102,col=s.col||'#ad9cff';
    ctx.save();ctx.translate(s.x,s.y);glow(0,0,r+100,col,.36);ring(r+4,night,5,night);ring(r,edge,2,'#1c2a43');ring(r-7,brass,1.3);
    loop(24,j=>{arc(r-14,.02,.23,j%3===1?col:edge,4);if(j%6===0)path([-6,-r,0,-r-8,6,-r,0,-r+8],brass)});
    ring(r-23,edge,2,navy);glow(0,0,r,col,.27);
    ctx.restore()
   }
   ctx.save();ctx.translate(800,800);
   glow(0,0,330,'#3ddffc',.24);
   ring(228,night,8,navy);ring(221,brass,2);ring(217,edge,1);
   loop(32,j=>{
    path([-19,-211,19,-211,15,-174,-15,-174],j%2?'#253451':'#2e425f',edge);
    path([0,-206,4,-195,0,-184,-4,-195],j%4===0?golden():edge);
    if(j%4===0)path([-9,-215,0,-235,9,-215,0,-202],navy,brass,1.5)
   });
   function golden(){return '#f6d69d'}
   ring(172,brass,2,'#152641');ring(158,edge,2);ring(149,'#7899c460');
   loop(16,j=>{
    path([0,-(j%2?175:210),12,-106,0,-66,-12,-106],j%2?'#273553':'#355177','#617795',1);
    path([0,-(j%2?165:198),7,-106,0,-81],'#98c4e035');arc(163,.03,.35,'#9ccbed',3);
   });
   ring(113,night,6,'#0e1e37');ring(107,brass,2);ring(99,edge,1);
   loop(8,()=>path([0,-94,32,-31,0,0,-32,-31],'#1b3657','#476784',1));
   ctx.restore();
   const a=ARENA;
   hrect(a.x,a.y,a.w,a.h,'#111f35','#99adcf',4,16);
   ctx.save();ctx.translate(a.x,a.y);
   for(let i=0;i<10;i++)for(let j=0;j<10;j++)hrect(9+i*57,9+j*57,55,55,(i+j)%2?'#203652':'#243b55',null,0,3);
   for(const j of [250,340]){hrect(3,j-16,584,32,'#ef486528','#ee758747',1,5);for(let n=0;n<10;n++)hrect(15+n*57,j-1,18,2,'#ffc7ad88')}
   hrect(177,401,278,100,'#3eb8ff28','#77d3ff',1.5,12);ctx.fillStyle=ice;ctx.textAlign='center';ctx.font='bold 13px system-ui';ctx.fillText('ALIADOS',315,488);
   ctx.restore()
  });return o
 }
 function floor(cx,cy){
  if(!plate)plate=floorArt();
  ctx.fillStyle=night;ctx.fillRect(0,0,VW,VH);ctx.drawImage(plate,-cx,-cy);
  ctx.save();ctx.translate(800-cx,800-cy);
  const t=game.t;ctx.save();ctx.rotate(t*.14);loop(8,()=>{arc(117,0,.61,ice,1.5);flare(115,0,5,snow)});ctx.restore();
  ctx.save();ctx.rotate(-t*.08);loop(36,j=>{arc(206,0,.064,j%3?brass:ice,2)});ctx.restore();
  for(let i=0;i<9;i++){
   const s=LOBBY[LB_KEYS[i]],d=Math.hypot(s.x-800,s.y-800);
   const p=(235+(d-338)*((t*.3+i*.3)%1))/d;
   glow((s.x-800)*p,(s.y-800)*p,17,s.col,.6)
  }
  ctx.restore()
 }
 function shard(x,y,r,a,b,tilt=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(r/32,r/32);
  path([0,-32,15,-6,9,15,0,25,-12,9,-14,-6],b,night,3);
  path([0,-31,14,-6,3,1,-14,-6],a);path([-14,-6,3,1,0,24,-12,9],b);
  path([0,-31,3,1,-14,-6],snow);path([14,-6,3,1,0,24,10,12],a);
  path([0,-31,14,-6,10,12,0,24,-12,9,-14,-6,0,-31,3,1,0,24],null,'#edffffbd',.85);
  ctx.restore()
 }
 function sculpture(k,col,t){
  const bob=4*Math.sin(t*2.35);
  ctx.save();ctx.translate(0,6);ctx.scale(1,.38);ring(56,brass,3,night);ring(48,edge,5,navy);ring(39,col,2);ctx.restore();
  ctx.save();ctx.translate(0,-24+bob);
  glow(0,0,78,col,.42);
  if(k==='chars'){
   drawAvatar(me.c,0,0,Math.PI/2+.24*Math.sin(t),{scale:34/me.c.r,noShadow:true,t});
  }else if(k==='maps'){
   ring(40,ice,2,'#0d4990');
   ctx.save();ctx.clip();ctx.rotate(-.43);
   for(let j=-1;j<2;j++)hell(0,j*15,42,8,0,null,'#bce3ff7f',1);
   for(let j=0;j<3;j++)hell(0,0,Math.abs(39*Math.sin(t*.62+j)),40,0,null,ice,1);
   path([-30,-16,-23,-26,-9,-18,6,-17,0,-6,8,6,-13,28,-14,5,-24,0],'#63f4be');path([26,-22,16,-7,11,0,30,17,40,-5],'#67dfbd');ctx.restore();
   hell(0,0,56,12,-.4,null,brass,3);flare(39,-24,6,white)
  }else if(k==='net'||k==='chamber'||k==='start'){
   const r=k==='start'?67:39;
   ctx.save();ctx.scale(.82,1);
   ring(r+10,night,6,navy);ring(r+8,brass,2);ring(r,col,4,night);
   ctx.rotate(t*.4);
   loop(12,i=>{arc(r+4,0,.26,i%2?brass:col,2);arc(r*.85,0,.4,col+'88',3)});
   for(let j=0;j<6;j++){ctx.rotate(-.52);arc(r*(.22+.1*j),t*.72,t*.72+2.35,col,1+j*.41)}
   glow(0,0,r,col,.85);flare(0,0,16,white);ctx.restore();
   for(const side of [-1,1])shard(side*r,-4,r*.61,col,'#623b82',side*.17)
  }else if(k==='ach'){
   for(const s of [-1,1])hell(24*s,-10,14,19,s*.51,null,brass,6);
   path([-28,-30,28,-30,20,3,6,15,6,26,23,30,24,36,-24,36,-23,30,-6,26,-6,15,-20,3],brass,night,2);path([-20,-23,-10,-23,-6,5,-14,0],snow);flare(5,-9,9,white)
  }else if(k==='opts'){
   ctx.rotate(t*.3);loop(10,()=>hrect(-6,-42,12,16,edge,night,2,2));ring(33,snow,2,edge);ring(19,night,4,navy);ring(11,ice,3)
  }else if(k==='gacha'){
   hrect(-34,4,68,34,'#ab2959',night,3,6);hrect(-20,17,40,12,night,brass,2,3);
   ring(38,col,3,navy);for(let j=0;j<10;j++)hcirc(Math.sin(j*2.4+t*.6)*Math.sqrt(j)*8,Math.cos(j*2.4+t*.6)*Math.sqrt(j)*8,9,[col,brass,ice,'#b996fc'][j%4],night,1.6);
   arc(31,3.55,4.81,'#ffffffe0',4);hrect(-24,-45,48,9,brass,night,1.5,5)
  }else if(k==='syn'){
   ctx.rotate(t*.22);loop(3,()=>{path([0,-31,27,15,-27,15],null,brass,2);hcirc(0,-31,11,navy,ice,3);flare(0,-31,7,white)})
  }else if(k==='hielo'){for(let i=-1;i<=1;i++)shard(i*23,8*Math.abs(i),i?33:61,ice,'#4284d3',i*.36)}
  else shard(0,0,36,col,'#563da6');
  ctx.restore()
 }
 const white='#fbfdff';
 function letters(msg,y,col,size=15){
  ctx.font='750 '+size+'px system-ui';ctx.textAlign='center';const w=ctx.measureText(msg).width+34;
  hrect(-w/2,y-17,w,29,'#080e20ec',col+'94',1,6);ctx.fillStyle=col;ctx.fillText(msg,0,y+3)
 }
 function stations(cx,cy){
  const t=game.t;ctx.save();ctx.translate(800-cx,800-cy);
  glow(0,-36,122,'#14d2ff',.4);glow(0,0,73,'#8352fd',.58);
  ctx.save();ctx.scale(1,.45);ring(65,brass,2,night);ring(57,ice,3);ring(52,'#4e5397',4);ctx.restore();
  const bob=Math.sin(t*2)*5;
  for(let i=-1;i<=1;i+=2)shard(i*46,-42-bob,33,ice,'#396be9',i*.34);
  shard(0,-54+bob,76,'#58eeff','#3945be');flare(-9,-98+bob,11,white);
  ctx.font='700 20px Georgia';ctx.letterSpacing='5px';ctx.textAlign='center';ctx.fillStyle=snow;ctx.fillText('ASEDIO',2,55);ctx.restore();
  for(const [k,v] of Object.entries(names)){
   const s=LOBBY[k],x=s.x-cx,y=s.y-cy;
   if(x<-190||x>VW+190||y<-145||y>VH+180)continue;
   const col=s.col||'#c4a4ff';ctx.save();ctx.translate(x,y);
   if(lbNear(k)>.32)glow(0,0,99,col,.36);
   sculpture(k,col,t);
   letters(k==='ach'?v+' · '+achCount()+'/'+ACH.length:k==='gacha'?v+' · '+getFrags():k==='ult'&&me.ult>=1?'Ulti lista':v,k==='start'?79:k==='perks'||k==='ult'?48:66,col);
   if(k==='start')letters(OPT.map==='aleatorio'?'Mapa al azar':BIOMES[OPT.map]?.name||'Batalla',-123,snow,13);
   if(k==='chamber'&&doorFrac()>.04){ctx.globalAlpha=doorFrac();glow(0,-15,92,'#c773ff');flare(0,-15,40,white)}
   ctx.restore()
  }
  ctx.save();ctx.translate(ARENA.x+295-cx,ARENA.y-24-cy);letters('Zona de pruebas',0,ice);ctx.restore()
 }
 return {floor,stations}
})();
