'use strict';
(()=>{
 const blue='68,140,255',foam='127,246,255';
 HEROES.deepseek={head:'#488efa',suit:'#183770',line:'#a8ffff',fist:'#dadfff'};
 AIB.dsPing={
  draw(b,x,y,a){ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(b.vy,b.vx));
   for(let j=0;j<3;j++){ctx.strokeStyle=['#ffffff','#7ceaff','#4c7bff'][j];ctx.lineWidth=2;ctx.beginPath();ctx.arc(-j*6,0,5+j*2,-1.15,1.15);ctx.stroke()}ctx.restore()},
  hit(b,e){rkRing(e.x,e.y,2,23,.19,2,foam,0)}
 };
 function sonar(x,y,r,d,stop){
  for(const e of enemies)if(!e.dead&&d2(x,y,e.x,e.y)<(r+e.r)**2){
   const a=Math.atan2(e.y-y,e.x-x);
   onHit(e,d*P.wDmg,Math.cos(a),Math.sin(a),stop?4:25);
   if(stop)stun(e,stop);
  }
  rkRing(x,y,r,0,.32,4,blue,0);rkGlow(x,y,65,.25,foam);burst(x,y,'#76e4ff',14,210,4);
  game.shake=Math.max(game.shake,5);sfx('boom')
 }
 AIX.deepseek={
  shoot(){
   if(P.fireCd>0)return false;
   P.fireCd=1/(5*P.rateMult);P.recoil=1;stats.shots++;
   const n=1+P.extraProj+(P.tripleT>0?2:0);
   for(let j=0;j<n;j++)bulletOut(P.x,P.y,P.angle+(j-(n-1)/2)*.12,890,12*P.wDmg,{style:'dsPing',color:P.c.color,hitsLeft:2+P.pierce+(P.dsPierce||0),r:6,life:.66*P.rangeMult});sfx('magic');return true
  },
  ab(){
   // Busca la agrupación más densa entre los doce blancos próximos al cursor.
   const x=P.x+230*Math.cos(P.angle),y=P.y+230*Math.sin(P.angle);
   let best=0;P.dsX=x;P.dsY=y;
   for(const e of aiNearest(x,y,12,175)){
    let n=0;for(const f of enemies)if(!f.dead&&d2(f.x,f.y,e.x,e.y)<105**2)n++;
    if(n>best){best=n;P.dsX=e.x;P.dsY=e.y}
   }
   P.dsScan=.55;P.dsR=106+(P.dsRange||0);
   rkRing(P.dsX,P.dsY,0,P.dsR,.5,2,foam,0);sfx('magic')
  },
  sec(){
   // Descomprime el agua: desplaza a los cercanos y rompe los disparos del anillo.
   for(const b of ebullets)if(d2(P.x,P.y,b.x,b.y)<155**2)b.dead=true;
   sonar(P.x,P.y,155,60,0);rkRing(P.x,P.y,8,155,.35,5,foam,0);H.shield(.45)
  },
  ult(){P.dsU=1.65;P.dsUX=P.x;P.dsUY=P.y;P.dsA=P.angle;P._dsHit=new Set();sfx('boom')},
  tick(dt){
   if(P.dsScan>0&&(P.dsScan-=dt)<=0)sonar(P.dsX,P.dsY,P.dsR,P.evoAb?147:115,P.evoAb?1:.45);
   if(!(P.dsU>0))return;
   P.dsU=Math.max(0,P.dsU-dt);
   const v=1-P.dsU/1.65,s=570*v,dx=Math.cos(P.dsA),dy=Math.sin(P.dsA);
   const x=P.dsUX+s*dx,y=P.dsUY+s*dy,r=P.evoUlt?124:91;
   for(const e of enemies)if(!e.dead&&!P._dsHit.has(e)&&d2(x,y,e.x,e.y)<(r+e.r)**2){
    P._dsHit.add(e);onHit(e,(P.evoUlt?235:205)*P.wDmg,dx,dy,55);stun(e,.6)
   }
   if(!P.dsU){P._dsHit=null;rkRing(x,y,0,r,.36,5,foam,0);game.shake=Math.max(game.shake,7)}
  },
  ground(q,cx,cy){
   ctx.save();ctx.translate(-cx,-cy);ctx.strokeStyle='#75edff';ctx.fillStyle='#387aff33';ctx.lineWidth=2;
   if(q.dsScan>0){
    circle(q.dsX,q.dsY,q.dsR);ctx.fill();ctx.stroke();
    ctx.setLineDash([6,6]);circle(q.dsX,q.dsY,q.dsR*q.dsScan/.55);ctx.stroke();ctx.setLineDash([])
   }
   if(q.dsU>0){ctx.translate(q.dsUX,q.dsUY);ctx.rotate(q.dsA);
    const r=q.evoUlt?124:91,x=570*(1-q.dsU/1.65);
    ctx.setLineDash([9,8]);for(const k of [-1,1]){ctx.beginPath();ctx.moveTo(x,k*r);ctx.lineTo(570,k*r);ctx.stroke()}
    ctx.setLineDash([]);circle(x,0,r);ctx.fill();ctx.stroke()
   }ctx.restore()
  },
  air(q,cx,cy){
   if(!(q.dsU>0))return;
   ctx.save();ctx.translate(q.dsUX-cx,q.dsUY-cy);ctx.rotate(q.dsA);
   ctx.translate(570*(1-q.dsU/1.65),0);ctx.globalAlpha=.6;
   for(let i=0;i<4;i++){ctx.strokeStyle=i%2?'#e7feff':'#55b6ff';ctx.lineWidth=5-i;
    ctx.beginPath();ctx.arc(-i*13,0,q.evoUlt?124:91,-1.56,1.56);ctx.stroke()}
   ctx.rotate(-Math.PI/2);ctx.scale(2.4,2.4);Figuras.dsAvatar({},game.t,0);ctx.restore()
  },
  abEvo(){P.evoAb=true},ultEvo(){P.evoUlt=true},
  bar(){return P.dsU>0?[P.dsU/1.65,P.c.color,'Migración']:[1-Math.max(0,P.abCd)/8,P.c.color,'Batimetría']}
 };
})();
