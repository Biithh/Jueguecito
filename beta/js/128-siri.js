'use strict';
(()=>{
 const pal=['#68edff','#ed89ff','#ff9aa7'];
 HEROES.siri={head:'#6331aa',suit:'#2c2066',line:'#ffd1ff',fist:'#51ffff'};
 AIB.siNota={
  draw(b,x,y){
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(b.vy,b.vx));ctx.lineCap='round';
   for(let j=0;j<2;j++){ctx.strokeStyle=j?'#fff':b.color;ctx.lineWidth=j?1.6:5;
    ctx.beginPath();ctx.moveTo(-17,0);ctx.bezierCurveTo(-11,-15,-5,15,2,0);ctx.stroke()}
   hcirc(2,0,3,b.color,'#fff',1);ctx.restore()
  },hit(b,e){burst(e.x,e.y,b.color,4,125,2)}
 };
 function voice(a,d,bright){
  bulletOut(P.x,P.y,a,805,d*P.wDmg,{style:'siNota',life:.73*P.rangeMult,r:bright?8:5,color:pal[P.siBeat||0],hitsLeft:(bright?4:1)+P.pierce})
 }
 function echo(x,y,damage,k){
  for(const e of enemies)if(!e.dead&&d2(x,y,e.x,e.y)<(96+e.r)**2){
   const a=Math.atan2(e.y-y,e.x-x);onHit(e,damage*P.wDmg,Math.cos(a),Math.sin(a),6)
  }
  healAround(x,y,96,4+(P.siHeal||0),pal[k],0);burst(x,y,pal[k],10,190,3);
  rkRing(x,y,96,5,.31,3,'248,147,255',0);game.shake=Math.max(game.shake,3);sfx('magic')
 }
 AIX.siri={
  shoot(){
   if(P.fireCd>0)return false;P.fireCd=1/(4*P.rateMult);P.recoil=1;stats.shots++;
   P.siBeat=((P.siBeat||0)+1)%3;const last=P.siBeat===0;
   const n=1+P.extraProj+(P.tripleT>0?2:0);
   for(let j=0;j<n;j++)voice(P.angle+(j-(n-1)/2)*.13,last?21+(P.siAccent||0):10,last);sfx('magic');return true
  },
  ab(){
   // Toma tres muestras al moverse y las reproduce en orden inverso.
   P.siTime=1.8;P.siCount=0;P.siNext=0;P.siPlay=0
  },
  sec(){
   let n=0;
   for(const e of enemies)if(!e.dead&&d2(P.x,P.y,e.x,e.y)<180**2){
    stun(e,1.25);n++;onHit(e,35*P.wDmg,0,0,0)
   }
   P.abCd=Math.max(0,P.abCd-Math.min(3,n*.35));rkRing(P.x,P.y,2,180,.33,5,'127,234,255',0);
   burst(P.x,P.y,'#fa93ff',20,245,3);sfx('frost')
  },
  ult(){P.siU=4;P.siPulse=0;P.siIndex=0;sfx('magic')},
  tick(dt){
   if(P.siTime>0){
    P.siTime-=dt;P.siNext-=dt;
    if(P.siNext<=0){
     P.siNext+=.28;
     if(P.siCount<3){
      const k=P.siCount++;P['siX'+k]=P.x;P['siY'+k]=P.y;
      rkGlow(P.x,P.y,40,.18,'150,226,255')
     }else{
      const k=2-P.siPlay++;
      echo(P['siX'+k],P['siY'+k],P.evoAb?48:37,k);
      if(!k)P.siTime=0
     }
    }
   }
   if(!(P.siU>0))return;
   P.siU-=dt;P.siPulse-=dt;
   if(P.siPulse<=0&&P.siIndex<8){
    P.siPulse+=.5;
    const k=P.siIndex++,healBeat=k%2===0;
    if(healBeat)healAround(P.x,P.y,230,7+(P.siHeal||0),pal[0],0);
    else for(const e of enemies)if(!e.dead&&d2(P.x,P.y,e.x,e.y)<(230+e.r)**2){
     const a=Math.atan2(e.y-P.y,e.x-P.x);onHit(e,(P.evoUlt?57:45)*P.wDmg,Math.cos(a),Math.sin(a),12)
    }
    rkRing(P.x,P.y,healBeat?230:1,healBeat?1:230,.42,4,healBeat?'80,231,255':'255,115,208',0);
    if(!healBeat)game.shake=Math.max(game.shake,4);sfx('magic')
   }
  },
  ground(q,cx,cy){
   ctx.save();ctx.translate(-cx,-cy);ctx.lineWidth=2;
   if(q.siTime>0)for(let k=0;k<q.siCount;k++){
    if(k>2-q.siPlay)continue;
    ctx.strokeStyle=pal[k];ctx.fillStyle=pal[k]+'14';circle(q['siX'+k],q['siY'+k],96);ctx.fill();ctx.stroke()
   }
   if(q.siU>0){ctx.strokeStyle=pal[q.siIndex%2];ctx.setLineDash([12,6]);ctx.lineDashOffset=q.siU*55;circle(q.x,q.y,230);ctx.stroke()}
   ctx.restore()
  },
  air(q,cx,cy){
   if(!(q.siU>0))return;
   ctx.save();ctx.translate(q.x-cx,q.y-cy);
   for(let i=0;i<48;i++){
    ctx.rotate(TAU/48);ctx.fillStyle=pal[i%3];ctx.fillRect(-1.5,220,3,10+8*Math.sin(i*.65+q.siU*15))
   }ctx.restore()
  },
  abEvo(){P.evoAb=true},ultEvo(){P.evoUlt=true},
  bar(){return [(P.siBeat||0)/2,pal[P.siBeat||0],P.siBeat===2?'Acento listo':'Compás']}
 };
})();
