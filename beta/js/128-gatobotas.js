'use strict';
// El gato del cuento de Perrault. Todas las funciones quedan dentro del módulo.
(()=>{
 const gold='#ffd371', jade='#67edd3';
 HEROES.gatobotas={head:'#f89942',suit:'#15505a',line:'#362039',fist:'#ffedce',
  top(g){ctx.save();ctx.rotate(-Math.PI/2);Figuras.qbCara(g.o,g.t);ctx.restore()},face:false};
 function onda(x,y,r,color){
  rings.push({x,y,r:2,max:r,t:0,life:.32,color});burst(x,y,color,10,165,3);
  game.shake=Math.max(game.shake,3);
 }
 function estocada(){
  if(P.fireCd>0)return false;
  P.fireCd=1/(P.c.fireRate*P.rateMult);P.recoil=1;stats.shots++;
  P.qbPaso=((P.qbPaso||0)+1)%3;P.qbT=.17;P.qbA=P.angle;
  const fin=P.qbPaso===0,dx=Math.cos(P.angle),dy=Math.sin(P.angle);
  const reach=P.qbL=(P.c.reach+(fin?22:0)+(P.qbPunta||0))*P.reachMult;
  for(const e of enemies)if(!e.dead){
   const x=e.x-P.x,y=e.y-P.y,d=x*dx+y*dy;
   if(d<0||d>reach+e.r||Math.abs(x*dy-y*dx)>e.r+(fin?24:11))continue;
   onHit(e,(fin?26+(P.qbFinta||0):14)*P.wDmg,dx,dy,fin?15:3);
  }
  sfx('sword');return true
 }
 function saco(){
  P.qbX=P.x+128*Math.cos(P.angle);P.qbY=P.y+128*Math.sin(P.angle);
  P.qbS=1.2;P.qbR=108+(P.qbBoca||0);
  onda(P.qbX,P.qbY,P.qbR,jade);sfx('magic')
 }
 function cierre(){
  let n=0;
  for(const e of enemies)if(!e.dead&&d2(P.qbX,P.qbY,e.x,e.y)<(P.qbR+e.r)**2){
   n++;onHit(e,(P.evoAb?124:96)*P.wDmg,0,0,0);stun(e,P.evoAb?1.25:.75)
  }
  if(P.qbTitulo&&n>=4){P.abCd=Math.max(0,P.abCd-3);H.shield(1);addText(P.x,P.y-40,'¡Marqués!',gold,15,true,.7)}
  onda(P.qbX,P.qbY,P.qbR,gold);sfx('punch')
 }
 AIB.qbPluma={
  draw(b,x,y){
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(b.vy,b.vx));
   ctx.fillStyle=jade;ctx.strokeStyle='#07394b';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(-14,0);ctx.quadraticCurveTo(-2,-11,8,0);ctx.quadraticCurveTo(-2,10,-14,0);ctx.fill();ctx.stroke();
   ctx.strokeStyle='#fff9ce';ctx.beginPath();ctx.moveTo(-19,0);ctx.lineTo(6,0);ctx.stroke();ctx.restore()
  },hit(b,e){stun(e,.35);burst(e.x,e.y,jade,4,125,2)}
 };
 function plumas(){
  H.shield(.65);const n=5+(P.qbExtra||0);
  for(let j=0;j<n;j++)bulletOut(P.x,P.y,P.angle+(j/(n-1)-.5)*1.8,590,25*P.wDmg,
   {style:'qbPluma',life:.57,r:5,color:jade,knock:10,hitsLeft:2});
  sfx('magic')
 }
 function truco(){
  const target=aiNearest(P.x,P.y,64,320).sort((a,b)=>b.hp-a.hp)[0];
  P.qbU=1.1;P._qbObjetivo=target||null;
  P.qbUX=target?target.x:P.x;P.qbUY=target?target.y:P.y;
  P.qbUR=P.evoUlt?205:175;
  if(target)stun(target,1.1);
  cutin('El engaño del ogro','El marqués de Carabás');sfx('magic')
 }
 function tick(dt){
  if(P.qbT>0)P.qbT-=dt;
  if(P.qbS>0){
   P.qbS-=dt;
   for(const e of enemies)if(!e.dead&&e.type!=='jefe'&&e.type!=='golem'){
    const x=P.qbX-e.x,y=P.qbY-e.y,d=Math.hypot(x,y);
    if(d>12&&d<P.qbR+e.r){const a=Math.min(dt*4,145*dt/d);e.x+=x*a;e.y+=y*a}
   }
   if(P.qbS<=0)cierre()
  }
  if(!(P.qbU>0))return;
  P.qbU-=dt;const mark=P._qbObjetivo;
  if(mark&&!mark.dead){P.qbUX=mark.x;P.qbUY=mark.y}
  if(P.qbU<=0){
   const x=P.qbUX,y=P.qbUY;
   for(const e of enemies)if(!e.dead&&d2(x,y,e.x,e.y)<(P.qbUR+e.r)**2){
    const a=Math.atan2(e.y-y,e.x-x);
    onHit(e,((e===mark?265:165)+(P.evoUlt?40:0))*P.wDmg,Math.cos(a),Math.sin(a),40)
   }
   onda(x,y,P.qbUR,gold);game.shake=Math.max(game.shake,7);sfx('boom');P._qbObjetivo=null
  }
 }
 function ground(q,cx,cy){
  ctx.save();ctx.translate(-cx,-cy);ctx.lineWidth=2;
  if(q.qbS>0){
   ctx.fillStyle='#56e9c924';ctx.strokeStyle=jade;circle(q.qbX,q.qbY,q.qbR);ctx.fill();ctx.stroke();
   ctx.setLineDash([6,5]);ctx.lineDashOffset=-q.qbS*42;circle(q.qbX,q.qbY,q.qbR*q.qbS/1.2);ctx.stroke();ctx.setLineDash([])
  }
  if(q.qbU>0){ctx.strokeStyle=gold;ctx.fillStyle='#ffd37121';circle(q.qbUX,q.qbUY,q.qbUR);ctx.fill();ctx.stroke()}
  ctx.restore()
 }
 function air(q,cx,cy){
  if(q.qbT>0){
   ctx.save();ctx.translate(q.x-cx,q.y-cy);ctx.rotate(q.qbA);
   ctx.globalAlpha=Math.min(1,q.qbT*10);ctx.lineCap='round';
   for(const w of [6,2]){ctx.strokeStyle=w===6?'#f59246':'#fffad9';ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(q.qbL,0);ctx.stroke()}
   ctx.restore()
  }
  if(q.qbU>0){
   const x=q.qbUX-cx,y=q.qbUY-cy-28;
   ctx.save();ctx.translate(x,y);ctx.scale(.7+q.qbU,.7+q.qbU);
   for(const s of [-1,1])hcirc(5*s,-4,4,'#ffb1b1','#372335',1);
   hcirc(0,0,6,'#ddd3c5','#372335',1);hcirc(0,4,2,'#432238');ctx.restore()
  }
 }
 AIX.gatobotas={shoot:estocada,ab:saco,sec:plumas,ult:truco,tick,ground,air,
  abEvo(){P.evoAb=true},ultEvo(){P.evoUlt=true},
  bar(){return [(P.qbPaso||0)/2,gold,P.qbPaso===2?'Remate listo':'Estocadas']}
 };
})();
