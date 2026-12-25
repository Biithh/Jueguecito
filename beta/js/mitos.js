'use strict';
// Referencias del dominio público. Los índices anteriores permanecen estables.
const Mitos=(()=>{
const roster=[
 ['medusa','Medusa','dano',105,226,'Colmillos','Tres colmillos en abanico. Acércate para acertar los tres.','Mirada de piedra','Petrifica y daña un cono frontal.','Jardín de estatuas','Inmoviliza a los enemigos cercanos y rompe la piedra en una segunda onda.','Muda','Ralentiza a los perseguidores y acelera tu huida.', ['Gorgona','Jade imperial','Coral maldito'],['#48efab','#ffd479','#fc739c']],
 ['anubis','Anubis','tanque',172,184,'Sello funerario','Proyectiles pesados que atraviesan filas.','Balanza','Sacrifica la fuerza de los enemigos cercanos para recuperar hasta 32 de vida.','Juicio de Osiris','Sentencia a rivales heridos y te protege durante 5 s.','Guardia del Duat','Otorga un escudo temporal a los aliados cercanos.', ['Duat','Faraón solar','Obsidiana'],['#f7be50','#fff4ba','#c58cff']],
 null,   // aquí estaba Alicia (borrada el 22-12-2026); el hueco se queda para no mover a los demás
 ['wukong','Sun Wukong','tanque',148,218,'Bastón de oro','Golpea a todos los rivales dentro de un arco corto.','Nube voladora','Impulso protegido y golpe circular.','Los cien monos','Dos copias orbitan a tu alrededor y disparan durante 7 s.','Pilar celeste','Aplasta una zona en la dirección del cursor.', ['Rey Mono','Ópera de Pekín','Rey de jade'],['#ff993e','#ff435c','#64f4d2']],
 ['zeus','Zeus','dano',91,222,'Relámpago','El rayo salta entre tres enemigos próximos al objetivo.','Trueno','Descarga concentrada en la posición apuntada.','Olimpo','Durante 6 s caen rayos automáticos sobre enemigos diferentes.','Égida','Borra disparos cercanos y obtén protección breve.', ['Olímpico','Tempestad','Sol poniente'],['#ffdf67','#6acaff','#ff885d']],
 ['orfeo','Orfeo','apoyo',113,232,'Lira','Ondas circulares de corto alcance. Cada cuarto acorde restaura vida al equipo.','Canción de cuna','Duerme a los rivales cercanos.','Eco de Eurídice','Un concierto de 8 s alterna ondas de daño con curaciones.','Crescendo','Aumenta el daño del grupo durante 5 s.', ['Tracia','Constelación','Inframundo'],['#ef98ff','#65e8ff','#ff7759']]
];
function near(x,y,r){return enemies.filter(e=>!e.dead&&d2(x,y,e.x,e.y)<(r+e.r)**2)}
function team(action){for(const q of players)if(!q.dead&&d2(P.x,P.y,q.x,q.y)<420**2)action(q)}
function pulse(x,y,r,d,stop=0){
 rings.push({x,y,r:2,max:r,t:0,life:.45,color:P.c.color});
 burst(x,y,P.c.color,14,190,4);
 for(const e of near(x,y,r)){if(stop)stun(e,e.type==='jefe'?stop*.2:stop);damageEnemy(e,d*P.wDmg)}
}
function shot(x,y,a,d,h=1){bulletOut(x,y,a,625,d*P.wDmg,{color:P.c.color,r:6,hitsLeft:h,knock:7,life:1.04})}
function arc(e){return Math.cos(Math.atan2(e.y-P.y,e.x-P.x)-P.angle)>.34}
function lightning(x,y,e,d){
 const pts=[{x,y}];for(let j=1;j<6;j++)pts.push({x:x+(e.x-x)*j/6+rand(-12,12),y:y+(e.y-y)*j/6+rand(-12,12)});
 pts.push({x:e.x,y:e.y});bolts.push({w: P?.c?.id, pts,t:0,life:.22});damageEnemy(e,d*P.wDmg)
}
function shoot(i){
 if(P.fireCd>0)return false;
 const {x,y,angle:a,c}=P;
 P.fireCd=1/(c.fireRate*P.rateMult);P.recoil=1;stats.shots++;P.chord=(P.chord||0)+1;
 const d=c.dmg, fourth=P.chord%4===0;
 if(i===0)for(let k=-1;k<=1;k++)shot(x,y,a+k*.2,d);
 if(i===1)shot(x,y,a,d,4);
 if(i===2){for(const k of [-1,1])shot(x,y,a+k*.075,d);if(fourth)for(let j=0;j<8;j++)shot(x,y,a+j*TAU/8,9)}
 if(i===3){
   P.sweep=game.t;for(const e of near(x,y,147).filter(arc))damageEnemy(e,d*P.wDmg)
 }
 if(i===4){
  const t=H.aim(480),pool=near(x,y,510).sort((a,b)=>d2(t.x,t.y,a.x,a.y)-d2(t.x,t.y,b.x,b.y));
  let origin=P;
  for(let k=0;k<3&&pool.length;k++){
   const e=pool.shift();if(k&&d2(origin.x,origin.y,e.x,e.y)>235**2)break;
   lightning(origin.x,origin.y,e,d*(1-k*.22));origin=e;
   pool.sort((u,v)=>d2(u.x,u.y,e.x,e.y)-d2(v.x,v.y,e.x,e.y))
  }
  if(origin===P)shot(x,y,a,d)
 }
 if(i===5){pulse(x,y,186,d);if(fourth)healAround(x,y,390,4,null)}
 sfx(i===3?'claw':'magic');return true
}
function ability(i){
 const {x,y}=P,t=H.aim(400);
 if(i===0){for(const e of near(x,y,385).filter(arc)){e.frozen=e.type==='jefe'?.65:3;e.stoneF=true;e.stoneT=game.t+3.2;stun(e,e.frozen);damageEnemy(e,65*P.wDmg)}P.gaze=game.t}
 if(i===1){heal(Math.min(32,near(x,y,225).length*4));pulse(x,y,225,47)}
 if(i===2){P.shield=2;P.bSpd=4}
 if(i===3){P.shield=1.6;P.bSpd=2;pulse(x,y,195,80,.7)}
 if(i===4){pulse(t.x,t.y,149,100,.9);for(const e of near(t.x,t.y,145).slice(0,6))lightning(e.x-60,e.y-260,e,8)}
 if(i===5)pulse(x,y,330,20,3);
 burst(x,y,P.c.color,18,140,4)
}
function second(i){
 const {x,y}=P,t=H.aim(390);
 if(!i){P.bSpd=3;for(const e of near(x,y,260))e.slow=4}
 if(i===1)team(q=>q.shield=Math.max(q.shield||0,2));
 if(i===2||i===3)pulse(t.x,t.y,135,i===2?40:95,i===2?2:.4);
 if(i===4){P.shield=1.5;ebullets=ebullets.filter(b=>d2(x,y,b.x,b.y)>270**2)}
 if(i===5)team(q=>q.bDmg=5);
 burst(x,y,P.c.color,20,160,6)
}
function ult(i){
 const {x,y}=P;P.mythTimer=[2,5,2,7,6,8][i];P.mythBeat=0;P.mythN=0;
 if(!i){for(const e of near(x,y,455)){e.stoneF=false;e.stoneT=game.t+1.3}pulse(x,y,455,110,3);later(1.3,()=>pulse(x,y,455,130))}
 if(i===1){P.shield=5;for(const e of near(x,y,430))damageEnemy(e,(e.hp<e.maxHp*.45?360:155)*P.wDmg);pulse(x,y,430,10)}
 if(i===2){healAround(x,y,600,45,null);ebullets.length=0}
}
function tick(i,dt){
 if(!(P.mythTimer>0))return;
 P.mythTimer-=dt;P.mythBeat-=dt;if(P.mythBeat>0)return;
 const {x,y}=P,n=P.mythN++;
 P.mythBeat=[1,1,.51,.28,.21,.65][i];
 if(i===2)for(let j=0;j<24;j++)shot(x,y,n*.16+j*TAU/24,21,3);
 if(i===3)for(const k of [0,Math.PI]){
   const a=game.t*3+k,X=x+95*Math.cos(a),Y=y+95*Math.sin(a),e=near(X,Y,450)[0];
   shot(X,Y,e?Math.atan2(e.y-Y,e.x-X):a,25,2)
 }
 if(i===4){const pool=near(x,y,550);if(pool.length){const e=pool[n%pool.length];lightning(e.x-40,e.y-370,e,57);pulse(e.x,e.y,75,25)}}
 if(i===5){if(n%2)healAround(x,y,395,9,null);else pulse(x,y,350,55,.3)}
}
roster.forEach((fila,i)=>{
 if(!fila)return;
 const [id,name,role,hp,speed,weapon,desc,ab,ad,u,ud,sec,sd,styles,cols]=fila;
 const c={id,name,mito:true,mi:i,weapon,desc,color:cols[0],body:cols[0],bullet:cols[0],sound:'magic',kind:'gun',r:17,hp,speed,mag:0,knock:6,bulletSize:6,range:[620,620,620,147,510,186][i],bulletSpeed:625,pellets:1,spread:0,pierce:0,dmg:[10,32,12,43,33,26][i],fireRate:[3,2.4,3.8,2.6,2.5,2.3][i],ability:{name:ab,desc:ad,cd:[10,12,11,7,9,13][i]},ult:{name:u,desc:ud}};
 c.bars=[hp/190,speed/280,c.dmg*c.fireRate/120,c.range/700];CHARS.push(c);ROLE_OF[id]=role;
 styles.forEach((s,j)=>{
 const d={id:id+'_forma'+j,name:s,desc:['Forma clásica','Aspecto alternativo · corona solar','Aspecto alternativo · halo estelar'][j],c:{color:cols[j],variant:j},shoot:()=>shoot(i),ab:()=>ability(i),ult:()=>ult(i),tick:dt=>tick(i,dt),
 perks:[{id:'mrit',name:'Ritmo antiguo',max:3,desc:'+12 % de cadencia.',apply(){P.rateMult*=1.12}},{id:'mvit',name:'Ambrosía',max:3,desc:'+20 de vida máxima y recuperas 20.',apply(){P.maxHp+=20;heal(20)}}],
 evo:{ab:['Resonancia','Al activarla también emites una onda.',()=>pulse(P.x,P.y,164,50)],ult:['Apoteosis','Al activarla recuperas 35 de vida y ganas 3 s de escudo.',()=>{heal(35);P.shield=3}],sec:[sec,10,sd,()=>second(i)]},
 leg:{id:'leg',name:'Edad de oro',desc:'+40 % de daño y +20 % de cadencia.',apply(){P.dmgMult*=1.4;P.rateMult*=1.2}},
 air(Q,cx,cy){
 ctx.save();ctx.translate(Q.x-cx,Q.y-cy);ctx.strokeStyle=Q.c.color;ctx.lineWidth=3;
 if((i===0&&game.t-Q.gaze<.45)||(i===3&&game.t-Q.sweep<.16)){
 ctx.save();ctx.rotate(Q.angle);const R=i===0?385:147,f=i===0?(game.t-Q.gaze)/.45:(game.t-Q.sweep)/.16;ctx.globalAlpha=1-Math.max(0,f)**2;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R,-1.22,1.22);ctx.closePath();ctx.fillStyle=Q.c.color+'4a';ctx.fill();
 // la mirada: dos haces que salen de los ojos y una onda de piedra que avanza deshaciéndose en lascas
 if(i===0&&f>=0){const w=[235,255,240],e=1-(1-Math.min(1,f*1.5))**3;for(const k of [-1,1])Trazos.cono(4,k*5,k*.04,.3,R,w,.5*(1-f),ctx);for(let j=0;j<22;j++){const a=-1.16+2.32*(j+.5)/22,q=Math.abs(Math.sin(j*37.1)*91)%1,d=R*e*(.86+.16*q);ctx.globalAlpha=(1-f)*.95;Crater.roca(j,Math.cos(a)*d,Math.sin(a)*d,5+7*q,a+f*3*(q-.5))}}
 ctx.restore()}
 if(Q.mythTimer>0){ctx.rotate(game.t*3);if(i===3)for(const k of [-95,95])avatar(Q.c,k,0,-game.t*3+Q.angle,{scale:.9});ctx.setLineDash([12,8]);ctx.beginPath();ctx.arc(0,0,45+5*Math.sin(game.t*7),0,TAU);ctx.stroke()}
 ctx.restore()
 }};
 skAdd(id,d);if(!j){PERKS[id]=skPerks(c,d);LEGENDARY[id]=d.leg;EVO[id]={...d.evo}}
 });skHookEvo(id)
});
function avatar(c,x,y,a,o){
 const i=c.mi,j=c.variant||0,col=c.color,ink='#101429',gold='#ffd77c',skin=['#82c4a0','#273048','#ffcdac','#dc935c','#f5bf9d','#c8815e'][i];
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(o.scale||1,o.scale||1);
 ctx.lineWidth=1.35;ctx.lineJoin='round';ctx.strokeStyle=ink;
 function dot(x,y,r,f){ctx.fillStyle=f;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.stroke()}
 function poly(f,...p){ctx.fillStyle=f;ctx.beginPath();for(let k=0;k<p.length;k+=2)ctx.lineTo(p[k],p[k+1]);ctx.closePath();ctx.fill();ctx.stroke()}
 if(j===2){ctx.strokeStyle=col;ctx.setLineDash([5,3]);ctx.beginPath();ctx.arc(0,0,22,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle=ink}
 dot(-2,1,18,'#11152c');dot(-2,0,16,col);
 if(i===3){poly('#a92a32',11,-28,15,-28,15,28,11,28);for(const n of [-26,26])dot(13,n,3,gold)}
 for(const s of [-1,1]){
 dot(8,s*13,5,j===1?gold:col);dot(12,s*12,3,skin);
 if(i===1||i===3)poly(i===1?ink:gold,-12,0,-19,s*19,-3,s*12);
 if(i===0)for(let k=0;k<4;k++){dot(-11+k*5,s*(12+k%2*4),4,col);dot(-9+k*5,s*(12+k%2*4),1,gold)}
 if(i===4)for(let k=0;k<4;k++)dot(9-k*5,s*10,5,'#eef5ff');
 if(i===5)for(let k=0;k<4;k++)poly(gold,5-k*5,s*10,-3-k*5,s*11,-5-k*5,s*16)
 }
 dot(0,0,13,skin);
 const hair=[col,ink,j===1?'#491e28':'#f6c668','#763c25','#f7f8ff','#512439'][i];
 poly(hair,-14,-8,-6,-14,8,-11,3,-4,7,0,3,5,8,11,-7,14,-15,6);
 for(const s of [-1,1]){dot(9,s*5,2,i===1?gold:ink);dot(10,s*5,.45,'white')}
 if(i===1)poly(ink,10,-4,20,-3,20,3,10,4);
 if(i===2){poly(col,-10,0,-16,-10,-6,-11,-10,0,-6,11,-16,10);dot(-10,0,3,'white')}
 if(i===4)poly(gold,13,12,23,-2,20,6,28,4,16,19,19,11);
 if(i===5){poly(gold,13,-13,22,-9,16,-7,16,7,22,9,13,13);dot(16,0,3,col)}
 if(i===3||j===1)poly(gold,-7,-13,-4,-7,-9,0,-4,7,-7,13,1,10,2,-10);
 if(j===2)poly(col,-16,0,-7,-5,-3,0,-7,5);
 dot(-4,0,3,j?col:gold);ctx.restore()
}
const worlds=[
 ['olimpo','Monte Olimpo','#243656','#91e6ff','Velocidad', {pillar:32,ruin:25,flowers:60}],
 ['duat','Duat','#342134','#ffc777','Escudo',{runestone:38,rock:25,deadtree:14}],
 ['maravillas','País de las Maravillas','#281b42','#ff87c6','Curación',{bigmush:56,tree:26,flowers:120}],
 ['atlantida','Atlántida','#072e40','#41f5ce','Carga de ulti',{crystal:46,ruin:35,bush:34}],
 ['bifrost','Bifröst','#171439','#abedff','Furia',{crystal:44,runestone:25,pine:18}],
 ['nautilus','Nautilus','#193444','#6cffff','Recarga',{console:18,crate:28,barrel:35}],
 ['oz','Camino de Oz','#135342','#ffdc78','Refugio',{tree:61,flowers:110,bush:45}]
];
worlds.forEach(([key,name,base,col,bonus,props],i)=>{
 const rgb=[1,3,5].map(k=>parseInt(base.slice(k,k+2),16));
 BIOMES[key]={...BIOMES.bosque,name,base,props,grade:col+'24',dark:.31,patches:[rgb.map(n=>n+9).join(','),rgb.join(',')],noBoulders:true,mi:i,grass:[col+'24',col+'16']};
 MAP_KEYS.push(key);BIOME_KEYS.splice(-1,0,key)
});
function floor(cx,cy){
 const i=BIOMES[curBiome]?.mi;if(i==null)return;
 if(FT[curBiome]){if(sueloParte===2){ctx.save();ctx.translate(-cx,-cy);mpAltares(ctx,game.t);ctx.restore()}return}   // mapa modelado: solo la luz de los santuarios
 const [,name,base,col,bonus]=worlds[i],t=game.t;
 ctx.save();ctx.translate(-cx,-cy);ctx.beginPath();ctx.rect(0,0,WORLD.w,WORLD.h);ctx.clip();
 ctx.lineWidth=2;ctx.strokeStyle=col+'26';
 const disk=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke()};
 const fijo=sueloParte===1,vivo=sueloParte===2;
 if(i>=4)sueloAtlas(ctx,i,t,cx,cy,VW,VH);
 else if(vivo&&i===3){   // ondas y burbujas del agua, cada color en un solo trazo
 const a=new Path2D(),b=new Path2D();
 for(let x=Math.floor(cx/160)*160;x<cx+VW+160;x+=160)for(let y=Math.floor(cy/160)*160;y<cy+VH+160;y+=160){
  for(let k=0;k<3;k++){const px=x+80+Math.sin(k+x+t)*8,r=40+k*18;a.moveTo(px+r,y+80);a.arc(px,y+80,r,0,TAU)}
  const px=x+63+12*Math.sin(t+y),py=y+140-(t*19+Math.abs(x+y))%140;b.moveTo(px+5,py);b.arc(px,py,5,0,TAU)
 }
 ctx.stroke(a);ctx.strokeStyle=col+'62';ctx.stroke(b)
 }
 else if(!vivo&&!(fijo&&i===3))for(let x=Math.floor(cx/160)*160;x<cx+VW+160;x+=160)
 for(let y=Math.floor(cy/160)*160;y<cy+VH+160;y+=160){
 ctx.save();ctx.translate(x,y);
 if(i===0){ctx.strokeRect(4,4,152,152);ctx.strokeRect(13,13,134,134);disk(0,0,14);ctx.fillStyle='#bcd9ff14';ctx.fillRect(22,22,116,116)}
 if(i===1){ctx.rotate(Math.PI/4);ctx.strokeRect(-54,-54,108,108);ctx.strokeRect(-48,-48,96,96);ctx.rotate(-Math.PI/4);ctx.fillStyle=col+'55';ctx.font='34px serif';ctx.fillText('☥',-14,12)}
 if(i===2){ctx.fillStyle=(x+y)%320?'#f689e722':'#09052444';ctx.fillRect(0,0,160,160);ctx.font='64px serif';ctx.fillStyle=col+'38';ctx.fillText(['♣','♥','♠','♦'][Math.abs((x+2*y)/160)%4],55,103)}
 if(i===3){for(let k=0;k<3;k++)disk(80+Math.sin(k+x+t)*8,80,40+k*18);ctx.strokeStyle=col+'62';disk(63+12*Math.sin(t+y),140-(t*19+Math.abs(x+y))%140,5)}
 ctx.restore()
 }
 if(!fijo)for(let x=320;x<3200;x+=640)for(let y=320;y<3200;y+=640){
 if(x<cx-120||x>cx+VW+120||y<cy-120||y>cy+VH+120)continue;
 ctx.save();ctx.translate(x,y);const gr=ctx.createRadialGradient(0,0,1,0,0,110);gr.addColorStop(0,col+'66');gr.addColorStop(1,col+'00');ctx.fillStyle=gr;ctx.fillRect(-110,-110,220,220);
 ctx.strokeStyle=col;disk(0,0,69);ctx.setLineDash([12,8]);ctx.lineDashOffset=-t*22;disk(0,0,78);
 ctx.fillStyle=col;ctx.textAlign='center';ctx.font='bold 34px serif';ctx.fillText(['ϟ','☥','♥','◇','ᚱ','↻','✚'][i],0,9);ctx.font='bold 12px system-ui';ctx.fillText(bonus,0,32);ctx.restore()
 }
 ctx.restore()
}
function mapTick(){
 const i=BIOMES[curBiome]?.mi;if(i==null||game.inspect||game.phase==='boss')return;
 for(const q of players){
 if(q.dead||q.nextGlyph>game.t||(FT_DATA[curBiome]?.altar?!FT_DATA[curBiome].altar.some(a=>Math.hypot(q.x-a[0],q.y-a[1])<69):Math.hypot(q.x%640-320,q.y%640-320)>69))continue;
 q.nextGlyph=game.t+14;
 if(i===4)q.bDmg=Math.max(q.bDmg||0,5);
 if(i===5){q.abCd=0;q.secCd=0}
 if(i===6){q.hp=Math.min(q.maxHp,q.hp+12);q.shield=Math.max(q.shield||0,1.5)}
 if(i===0)q.bSpd=5;
 if(i===1)q.shield=2.5;
 if(i===2)q.hp=Math.min(q.maxHp,q.hp+18);
 if(i===3)q.ult=Math.min(1,q.ult+.18);
 addText(q.x,q.y-42,worlds[i][4]+' · 14 s',worlds[i][3],15,true,1.3);
 burst(q.x,q.y,worlds[i][3],20,180,4)
 }
}
if(OPT.map&&!BIOME_KEYS.includes(OPT.map))OPT.map="bosque";
return {avatar,floor,mapTick,worlds}
})();

// Efectos cosméticos locales. Se guardan por personaje, sin cambiar sus habilidades.
const Laureles=(()=>{
 const list=['Sin aura','Órbita · Nv. 2','Corona solar · Nv. 5','Aurora · Nv. 10'], levels=[1,2,5,10];
 const chosen={};
 function menu(row,c,x){
  const select=document.createElement('select');select.setAttribute('aria-label','Aura de maestría');
  list.forEach((s,i)=>{const o=new Option(s,i);o.disabled=x<100*(levels[i]-1);select.add(o)});
  select.value=String(read(c.id));select.onchange=()=>{chosen[c.id]=+select.value;store('asedio_aura_'+c.id,select.value)};
  select.onkeydown=e=>e.stopPropagation();row.append(select)
 }
 function read(id){return chosen[id]??(chosen[id]=Number(store('asedio_aura_'+id))||0)}
 function paint(g,n,x,y,r,t,color){
  if(!n)return;
  g.save();g.translate(x,y);g.lineCap='round';g.lineJoin='round';
  const arc=(r,lo,hi,c,w)=>{g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.arc(0,0,r,lo,hi);g.stroke()};
  const gem=(d,k,c)=>{
   g.beginPath();g.moveTo(d-k,0);g.lineTo(d,-k*.68);g.lineTo(d+k,0);g.lineTo(d,k*.68);g.closePath();g.fillStyle=c;g.fill();
   g.beginPath();g.moveTo(d-k*.6,0);g.lineTo(d,-k*.48);g.lineTo(d+k,0);g.fillStyle='#fffc';g.fill()
  };
  if(n===1){
   g.rotate(t*1.6);
   for(let j=0;j<3;j++){g.rotate(TAU/3);arc(r,-1.44,-.17,color,1.8);arc(r+3,-.67,-.23,'#9bfeff',1);gem(r,5,'#39d6ff')}
  }else if(n===2){
   g.rotate(t*.43);
   for(let j=0;j<12;j++){g.rotate(TAU/12);arc(r-4,.03,.44,'#ffd966',1.4);
    if(!(j%3)){gem(r+2,9,'#ffb039');arc(r+6,.16,.32,'#fff2b6',1)}
    else gem(r,4,'#ffcb8c')}
  }else if(n===3){
   g.rotate(t*.73);
   for(let j=0;j<3;j++){g.rotate(TAU/3);const c=[color,'#e1a3ff','#71ffdb'][j];
    g.beginPath();g.arc(0,0,r+4,.02,1.68);g.quadraticCurveTo(r, r*.82,r+4,0);g.fillStyle=c;g.globalAlpha*=.58;g.fill();g.globalAlpha/=.58;
    arc(r+5,.04,1.32,c,1.4);gem(r+5+Math.sin(j+t*4)*2,4,c)}
  }
  g.restore()
 }
 function draw(cx,cy){
  if(!me||me.dead)return;
  paint(ctx,read(me.c.de||me.c.id),me.x-cx,me.y-cy,me.r+17,Pulsos.reduce.matches?0:game.t,me.c.color)
 }
 return {menu,draw,paint}
})();
