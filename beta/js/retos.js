'use strict';
const Retos=(()=>{
 const defs=[
 ['Bastión','Defiende el núcleo durante 90 s. Cada invasor que lo alcance resta un punto de sus 12 cargas.','#62e8e2','Integridad'],
 ['La lista negra','Elimina a los cinco objetivos marcados antes de que acaben los 100 s. Cada uno resiste más que el anterior.','#ff8d74','Objetivos'],
 ['Conquista','Ocupa 7 círculos en 80 s. Mantente dentro 3 s para sellarlos. Salir reduce la captura actual.','#baacff','Sellos'],
 ['Último segundo','Empiezas con 18 s. Cada baja añade 0,7 s hasta un máximo de 25 s. Alcanza 85 bajas.','#ffd174','Bajas']
 ];
 const key=i=>'asedio_reto_'+i;
 BIOMES.camara={...BIOMES.bosque,name:'Cámara del Atlas',size:2400,base:'#0a1727',grade:'#1f416d44',patches:['9,19,30','18,34,52'],dark:.18,props:{},noBoulders:true,grass:['#112536','#122838']};
 function launch(i){
  if(net.role){alert('Los retos se juegan en solitario. Sal de la sala para empezar.');return}
  const map=OPT.map,mode=curMode;
  try{
   closePanel();OPT.map='camara';curMode='normal';newGame(lastCharIdx);
   const r=game.trial={i,left:[90,100,80,18][i],score:0,total:[12,5,7,85][i],charge:0,next:0,x:1200,y:1200};
   game.phase='trial';game.phaseT=r.left;me.ult=.5;if(!i){me.y+=105;updateCam()}
   banner(defs[i][0],['Protege las 12 cargas','Derrota a los 5 marcados','Ocupa cada círculo durante 3 s','85 bajas · +0,7 s por baja'][i]);
   if(i===2)move(r)
  }finally{OPT.map=map;curMode=mode}
 }
 function move(r){let a=r.score*2.39+.42;r.x=1200+455*Math.cos(a);r.y=1200+455*Math.sin(a)}
 function tick(dt){
  if(game.rewarded)return true;
  const r=game.trial,i=r.i;
  r.left-=dt;game.wave=1+Math.floor(game.t/19);game.phaseT=r.left;
  const dir=game.t*1.41;
  const point=(d,a)=>({x:clamp(me.x+d*Math.cos(a),45,2355),y:clamp(me.y+d*Math.sin(a),45,2355)});
  if(game.t>=r.next&&enemies.length<145){
   r.next=game.t+Math.max(.32,[1.32,1.08,.88,.61][i]-.09*game.wave);
   if(i===0){
    const e=spawnEnemy(game.t>30&&Math.random()<.28?'corredor':'zombi',{x:1200+530*Math.cos(dir),y:1200+530*Math.sin(dir)});
    e.raider=true;e.speed=48+game.wave*7;e.hp=e.maxHp=18+game.wave*6
   }else for(let k=0;k<(i===3?3:2);k++)spawnEnemy(pickType(Math.min(5,game.wave+1)),point(465,dir+2.6*k));
  }
  if(i===0){
   if(game.t>(r.hunt||4)){spawnEnemy('corredor',point(425,dir+.9));r.hunt=game.t+3.4}
   for(const e of enemies)if(e.raider&&!e.dead&&d2(e.x,e.y,1200,1200)<54**2){
    e.dead=true;r.score++;burst(e.x,e.y,'#ff746d',24,145,5);game.shake=6
   }
  }else if(i===1){
   if(r.mark?.dead){r.mark=null;r.score++;heal(12);sfx('level')}
   if(!r.mark&&r.score<5){
    const e=spawnEnemy(['zombi','corredor','arana','tanque','golem'][r.score],point(390,dir));
    e.r=30;e.elite=true;e.hp=e.maxHp=190+135*r.score;r.mark=e
   }
  }else if(i===2){
    const inside=d2(me.x,me.y,r.x,r.y)<104**2;
    r.charge=Math.max(0,r.charge+(inside?dt:-dt*.55));
    if(r.charge>=3&&r.score<7){r.charge=0;r.score++;heal(10);sfx('level');burst(r.x,r.y,defs[i][2],40,290,5);move(r)}
  }else{
    r.left=Math.min(25,r.left+Math.max(0,stats.kills-r.score)*.7);r.score=stats.kills
  }
  if(r.left<=0||r.score>=r.total){
   const win=i===0?r.score<12:r.score>=r.total;
   r.won=win;
   showGameOver(false);
   $('overTitle').textContent=win?'¡Reto superado!':i===0?'Núcleo destruido':'Tiempo agotado';
   return true
  }
 }
 function record(){
  const r=game.trial;if(!r)return;
  const val=Math.max(0,Math.floor(r.i===0?Math.min(game.t,90)*10+12-r.score:r.score*100+Math.max(0,r.left)));
  const prev=Number(store(key(r.i))||0);if(val>prev)store(key(r.i),String(val));
  $('recordText').textContent=defs[r.i][0]+'　·　'+val+' pts　·　'+(val>prev?'¡Récord!':'Mejor '+prev)
 }
 function ground(cx,cy){
  if(!game.trial)return;
  const r=game.trial,col=defs[r.i][2],t=game.t;
  ctx.save();ctx.translate(-cx,-cy);ctx.beginPath();ctx.rect(0,0,2400,2400);ctx.clip();
  ctx.strokeStyle=col+'16';ctx.lineWidth=1.5;
  for(let x=0;x<2400;x+=120)for(let y=0;y<2400;y+=120){
   if(x<cx-130||x>cx+VW||y<cy-130||y>cy+VH)continue;
   ctx.strokeRect(x+4,y+4,112,112);ctx.fillStyle=col+'55';ctx.fillRect(x-2,y-2,4,4)
  }
  ctx.translate(1200,1200);
  for(let k=0;k<12;k++){
   ctx.rotate(TAU/12);ctx.beginPath();ctx.arc(0,0,362,.02,.49);ctx.stroke();ctx.fillStyle=col+'48';
   ctx.font='bold 14px serif';ctx.textAlign='center';ctx.fillText('✦',0,-344);
   ctx.beginPath();ctx.moveTo(0,-370);ctx.lineTo(0,-1200);ctx.stroke()
  }
  ctx.restore()
 }
 function marker(cx,cy){
  const r=game.trial;if(!r||r.i===3)return;
  const col=defs[r.i][2],p=r.mark||r,x=p.x-cx,y=p.y-cy,rad=[52,44,104][r.i];
  ctx.save();ctx.translate(x,y);
  const g=ctx.createRadialGradient(0,0,0,0,0,rad*1.6);g.addColorStop(0,col+'44');g.addColorStop(1,col+'00');ctx.fillStyle=g;ctx.fillRect(-rad*2,-rad*2,4*rad,4*rad);
  ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,rad,0,TAU);ctx.stroke();
  ctx.save();ctx.rotate(game.t*.55);ctx.setLineDash([12,6]);ctx.beginPath();ctx.arc(0,0,rad+8,0,TAU);ctx.stroke();ctx.restore();
  if(!r.i){ctx.save();ctx.rotate(game.t*.68);ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=15;ctx.fillRect(-14,-14,28,28);ctx.strokeRect(-21,-21,42,42);ctx.restore()}
  if(r.i===2){ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,rad,-Math.PI/2,TAU*r.charge/3-Math.PI/2);ctx.stroke()}
  if(r.i===1&&r.mark)bar(-40,-63,80,8,r.mark.hp/r.mark.maxHp,col);
  ctx.restore();
  if(x<40||x>VW-40||y<95||y>VH-100){
   ctx.save();ctx.translate(clamp(x,40,VW-40),clamp(y,116,VH-112));ctx.rotate(Math.atan2(y-VH/2,x-VW/2));ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-8,-10);ctx.lineTo(-4,0);ctx.lineTo(-8,10);ctx.fill();ctx.restore()
  }
 }
 function label(r){return defs[r.i][3]+'  '+(r.i===0?12-r.score:r.score)+' / '+r.total}
 return {defs,key,launch,tick,record,ground,marker,label}
})();
