'use strict';
(()=>{
 const ice='92,236,255';
 HEROES.alexa={head:'#17294a',suit:'#283c5e',line:'#51eaff',fist:'#b4faff'};
 AIB.aeKey={
  draw(b,x,y){
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(b.vy,b.vx));
   ctx.strokeStyle='#4fefff';ctx.lineWidth=2;ctx.strokeRect(-8,-4,12,8);ctx.fillStyle='#fff';ctx.fillRect(-4,-2,9,4);ctx.restore()
  },hit(b,e){rkGlow(e.x,e.y,20,.14,ice)}
 };
 function zap(x,y,damage,cap){
  const targets=aiNearest(x,y,cap,205);
  for(const e of targets){
   const a=Math.atan2(e.y-y,e.x-x);onHit(e,damage*P.wDmg,Math.cos(a),Math.sin(a),14);
   rkRing(e.x,e.y,2,25,.22,2,ice,0);burst(e.x,e.y,'#67faff',5,145,3)
  }
  if(targets.length){sfx('magic');game.shake=Math.max(game.shake,3)}
 }
 AIX.alexa={
  shoot(){
   if(P.fireCd>0)return false;P.fireCd=1/(3*P.rateMult);P.recoil=1;stats.shots++;
   const n=2+P.extraProj+(P.tripleT>0?2:0);
   for(let j=0;j<n;j++){
    const side=2*j-(n-1);
    const a=P.angle;
    bulletOut(P.x-side*8*Math.sin(a),P.y+side*8*Math.cos(a),a-side*.04,720,9*P.wDmg,
     {style:'aeKey',color:'#66eaff',life:.71*P.rangeMult,r:5,hitsLeft:1+P.pierce+(P.aeThrough||0)})
   }sfx('magic');return true
  },
  ab(){
   P.aeX=P.x+115*Math.cos(P.angle);P.aeY=P.y+115*Math.sin(P.angle);
   P.aeT=3;P.aeN=0;P.aePulse=0;P.aeCharge=0;P.aeR=130+(P.aeSize||0);
   rkRing(P.aeX,P.aeY,0,P.aeR,.33,3,ice,0);sfx('magic')
  },
  sec(){
   // Cambia la cerradura: el perímetro pasa al jugador y se descarga al instante.
   const active=P.aeT>0;
   if(active){P.aeX=P.x;P.aeY=P.y}
   zap(P.x,P.y,active?68:48,6);H.shield(active?1.4:.85);
   rkRing(P.x,P.y,205,5,.38,4,ice,0);sfx('magic')
  },
  ult(){P.aeU=3.6;P.aeUX=P.x;P.aeUY=P.y;P.aeA=P.angle;P._aePass=new Map();sfx('boom')},
  tick(dt){
   if(P.aeT>0){
    P.aeT-=dt;P.aePulse-=dt;
    for(const b of ebullets)if(!b.dead&&d2(b.x,b.y,P.aeX,P.aeY)<P.aeR**2){
     b.dead=true;P.aeCharge=Math.min(5,P.aeCharge+1);rkGlow(b.x,b.y,27,.16,ice)
    }
    if(P.aePulse<=0&&P.aeN<3){
     P.aePulse+=1;P.aeN++;
     zap(P.aeX,P.aeY,(P.evoAb?40:32)+P.aeCharge*5,4);P.aeCharge=0;
     rkRing(P.aeX,P.aeY,P.aeR,205,.27,2,ice,0)
    }
   }
   if(!(P.aeU>0))return;
   P.aeU=Math.max(0,P.aeU-dt);const a=P.aeA+TAU*(1-P.aeU/3.6);
   // Dos puertas opuestas. Cada enemigo recibe como máximo dos impactos.
   for(const e of enemies){
    const x=e.x-P.aeUX,y=e.y-P.aeUY,rec=P._aePass.get(e);
    if(e.dead||x*x+y*y>(245+e.r)**2||Math.abs(x*Math.sin(a)-y*Math.cos(a))>16+e.r)continue;
    if(rec&&(rec.n>=2||rec.time-P.aeU<1.38))continue;
    P._aePass.set(e,{time:P.aeU,n:rec?2:1});
    onHit(e,(P.evoUlt?120:95)*P.wDmg,0,0,0);stun(e,.55);rkGlow(e.x,e.y,38,.22,ice)
   }
   if(!P.aeU){P._aePass=null;game.shake=Math.max(game.shake,6);rkRing(P.aeUX,P.aeUY,245,0,.4,4,ice,0)}
  },
  ground(q,cx,cy){
   ctx.save();ctx.translate(-cx,-cy);ctx.strokeStyle='#68f3ff';ctx.lineWidth=2;
   if(q.aeT>0){
    {const g=ctx,t=game.t,R=q.aeR,x=q.aeX,y=q.aeY;Trazos.mancha(x,y,R,R,0,[16,60,120],.5);
     for(let k=0;k<3;k++){const u=(t*.8+k/3)%1;g.globalAlpha=.75*(1-u);g.strokeStyle=k%2?'#9ff4ff':'#2fa8ff';g.lineWidth=7*(1-u)+1;g.beginPath();for(let i=0;i<=48;i++){const a=TAU*i/48,d=R*u*(1+.035*Math.sin(a*9+t*10));g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}g.stroke()}
     g.globalAlpha=1;g.lineCap='butt';g.strokeStyle='#071a33';g.lineWidth=11;aro(g,x,y,R);const n=36;for(let i=0;i<n;i++){const a=TAU*i/n,b=((i/n-t*.55)%1+1)%1;g.strokeStyle=b>.72?'#e8ffff':b>.45?'#5fe9ff':'#1767c8';g.lineWidth=6;g.beginPath();g.arc(x,y,R,a,a+TAU/n*.72);g.stroke()}g.lineCap='round';g.strokeStyle='#68f3ff';g.lineWidth=2;}
    for(let i=0;i<5;i++)hcirc(q.aeX+(i-2)*11,q.aeY,4,i<q.aeCharge?'#fff':'#165181','#58edff',1)
   }
   if(q.aeU>0){
    ctx.translate(q.aeUX,q.aeUY);aro(ctx, 0,0,245);ctx.rotate(q.aeA+TAU*(1-q.aeU/3.6));
    ctx.fillStyle='#49d9ff42';ctx.fillRect(-245,-16,490,32);ctx.strokeRect(-245,-16,490,32)
   }ctx.restore()
  },
  air(q,cx,cy){
   if(!(q.aeU>0))return;ctx.save();ctx.translate(q.aeUX-cx,q.aeUY-cy);ctx.rotate(q.aeA+TAU*(1-q.aeU/3.6));
   ctx.fillStyle='#cfffff';for(let i=-240;i<=240;i+=20)ctx.fillRect(i,-1,12,2);
   for(const s of [-1,1])hcirc(241*s,0,7,'#0655d0','#cbffff',2);ctx.restore()
  },
  abEvo(){P.evoAb=true},ultEvo(){P.evoUlt=true},
  bar(){return P.aeT>0?[P.aeCharge/5,P.c.color,'Carga interceptada']:[1-Math.max(0,P.abCd)/10,P.c.color,'Perímetro']}
 };
})();
