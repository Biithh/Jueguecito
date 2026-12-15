'use strict';
// Capas artísticas. No alteran colisiones, enemigos, trampillas ni portales.
const Entornos=(()=>{
 const themes={shibuya:'#f367cc',bosque:'#acd878',cristal:'#af80ff',nieve:'#bde4ff',coliseo:'#ffc067',namek:'#38f3dc',cementerio:'#ee9e48',nave:'#24c5de'};
 function floor(cx,cy,VW=window.innerWidth/ZOOM,VH=window.innerHeight/ZOOM,mini=false){
 const m=curBiome,g=ctx,t=game?.t||0,low=mini||OPT.fx==='bajo';
 if(Taller.original||!themes[m])return;
 const view=(x,y,r)=>x+r>=cx&&x-r<cx+VW&&y+r>=cy&&y-r<cy+VH;
 const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function ring(c,x,y,r,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()}
 function dot(c,x,y,r,h=r,a=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,a,0,TAU);g.fill()}
 function draw(points,fill,edge,width=1){g.beginPath();for(let j=0;j<points.length;j+=2)g.lineTo(points[j],points[j+1]);if(fill){g.closePath();g.fillStyle=fill;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}}
 function glow(c,x,y,r){if(!view(x,y,r)||low)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');rect(q,x-r,y-r,r*2,r*2)}
 function grid(d,fn){for(let i=Math.floor(cx/d)-1;i<=(cx+VW)/d+1;i++)for(let j=Math.floor(cy/d)-1;j<=(cy+VH)/d+1;j++)fn(i*d,j*d,cellRnd(i,j,109))}
 function local(x,y,a,f){g.save();g.translate(x,y);g.rotate(a);f();g.restore()}
 g.save();g.translate(-cx,-cy);g.beginPath();g.rect(0,0,WORLD.w,WORLD.h);g.clip();
 if(m==='shibuya'){
 rect('#090e27a8',cx,cy,VW,VH);
 const colors=['#27edff','#ff3f98','#ffb03b','#936aff'];
 grid(92,(x,y,r)=>{
   rect('#95c1ff0b',x,y,90,90);
   if(!low)for(let k=0;k<5;k++)rect('#a5d9ff14',x+r()*90,y+r()*90,r()*44,1);
 });
 local(1600,1600,0,()=>{
  for(let i=0;i<4;i++)local(0,0,i*Math.PI/2,()=>{
   let c=colors[i];
   glow(c+'55',0,-340,390);
   rect(c+'bd',-308,-338,616,3);
   for(let j=0;j<3;j++){
    const dx=j*137-137;
    draw([dx-20,-546,dx,-578,dx+20,-546,dx,-556],c+'9a');
    rect(c+'8f',dx-4,-558,8,35)
   }
   for(let x=-280;x<280;x+=40)rect(c+'66',x,-473,22,6);
   local(283,-273,Math.PI/4,()=>{
    rect('#05091d',-100,-27,200,54);rect(c,-98,-25,196,2);rect(c,-98,22,196,2);
    g.textAlign='center';g.fillStyle=c;g.font='900 22px system-ui';g.fillText(['SHIBUYA','NIGHT  /  04','TOKYO  109','STATION'][i],0,7);
    for(let k=0;k<6;k++)rect(c+'66',-78+k*27,30,18,3);
   });
   for(let n=0;n<11;n++)rect('#ffdb863d',-90,-92-n*57,3,33)
  })
 });
 if(!low)grid(205,(x,y,r)=>{
  const c=colors[Math.floor(r()*4)];x+=r()*170;y+=r()*150;
  glow(c+'42',x,y,190);
  for(let i=0;i<18;i++)rect(c+'30',x+Math.sin(i*8)*23,y+i*4,r()*65,2);
  const a=(t*1.4+r())%1;g.save();g.translate(x,y);g.scale(1,.4);ring('#8fdeff55',0,0,a*21);g.restore()
 })
 }else if(m==='coliseo'){
 local(1600,1600,0,()=>{
  for(let j=0;j<28;j++){
   const a=j*TAU/28;local(0,0,a,()=>{draw([-12,350,12,350,64,1250,-64,1250],j%2?'#6937150c':'#ffe6b420');rect('#85411a45',-2,348,4,894)})
  }
  for(const [r,w,c] of [[342,12,'#733619'],[331,10,'#f8da88'],[304,42,'#903a25'],[279,4,'#592d19'],[267,14,'#f7d47b'],[211,3,'#9b6325'],[154,6,'#a35926'],[145,8,'#ffe5a7'],[128,18,'#8a392b']])ring(c,0,0,r,w);
  for(let j=0;j<64;j++)local(0,0,j*TAU/64,()=>{
   draw([-13,295,0,316,13,295],null,'#fbd074',4);
   dot('#fff2c8',0,292,2.4);
   if(j%4===0)draw([-13,158,0,251,13,158,0,185],'#94461baa')
  });
  for(let sign of [-1,1])for(let n=0;n<16;n++)local(0,0,sign*(.09+n*.12),()=>{dot('#733714',0,233,6,18,sign*.59);dot('#fae59f',0,233,4,16,sign*.59)});
  for(let j=0;j<12;j++)local(0,0,j*Math.PI/6,()=>draw([-17,60,0,110,17,60,0,78],'#91481e'));
  for(const [y,txt] of [[-374,'S  P  Q  R'],[399,'A  S  E  D  I  O']]){g.fillStyle='#622d17';g.textAlign='center';g.font='900 32px Georgia';g.fillText(txt,0,y)}
 });
 grid(124,(x,y,r)=>{for(let i=0;i<18;i++)dot('#4d220e29',x+r()*124,y+r()*124,r()*4,1,r()*3)})
 }else if(m==='namek'){
 grid(124,(x,y,r)=>{
   if(onIsland(x,y,-110))return;
   const o=4*Math.sin(t+x);for(let n=0;n<4;n++)dot(n%2?'#4edec259':'#3de0bf38',x+r()*120,y+r()*120+o,8+r()*20,1+r()*3);
 });
 for(const q of NAMEK_ISL){
  if(!view(q.x,q.y,q.r+60))continue;
  const r=q.r;
  local(q.x,q.y,0,()=>{
   for(let j=0;j<3;j++)ring(['#82ffff9a','#6df2eb72','#abffe943'][j],0,0,r+6+13*j+5*Math.sin(t+j),4-j);
   ring('#ffee9a',0,0,r-4,5);ring('#2f8f45',0,0,r-21,6);
   dot('#277b5d77',0,0,r-25);
   const rnd=cellRnd(q.x,q.y,49);
   for(let j=0;j<26;j++){
    const a=TAU*j/26+(rnd()-.5)*.24,l=(r-60)*(.49+rnd()*.51);
    if(j%6&&rnd()<.63)continue;
    local(Math.cos(a)*l,Math.sin(a)*l,a,()=>{
     const size=.48+rnd()*.8;g.scale(size,size);
     dot('#19454750',8,8,26,13);
     if(j%6===0){
      for(let k=0;k<3;k++){
       const x=19*k-16,y=10*(k%2);
       dot('#245447',x+6,y+9,15,12);dot('#1a8394',x,y,16,15);dot('#21bdc9',x-3,y-3,13);dot('#a3ffff',x-6,y-9,6,3,-.6)
      }
     }else{
      draw([-17,0,-13,-10,8,-11,19,3,5,9,-14,8],'#bc8645','#815135',1.8);
      draw([-15,-2,-12,-12,9,-14,17,-2,2,3],'#eec584');
      rect('#fff1bb',-10,-12,13,3)
     }
    })
   }
   for(let j=0;j<13;j++){
    const a=rnd()*TAU,l=rnd()*(r-62),x=Math.cos(a)*l,y=Math.sin(a)*l;
    for(let n=0;n<6;n++)dot('#b4e17f7a',x+34*rnd(),y+34*rnd(),6,2,rnd()*3);
   }
   if(!low)glow('#efef8133',0,0,r)
  })
 }
 }else if(m==='nave'){
 rect('#03172680',cx,cy,VW,VH);
 grid(256,(x,y,r)=>{
  rect('#18314165',x+6,y+6,244,244);rect('#0c0d19aa',x,y,256,7);
  rect('#0b111caa',x,y,7,256);
  for(let j=0;j<4;j++)local(x+128,y+128,j*Math.PI/2,()=>{
    draw([-113,-76,-113,-111,-78,-111],null,'#7096a5a8',3);dot('#7798a2',-103,-101,3)
  });
  let col=r()>.7?'#efad46':'#34eafa';rect(col+'97',x+76,y+4,104,4);glow(col+'42',x+128,y+4,92);
  g.fillStyle='#98cbd34d';g.font='700 18px monospace';g.fillText('BAY  '+String(Math.abs((x+y)/256)).padStart(2,'0'),x+18,y+52);
  if(r()>.55)for(let j=0;j<9;j++)draw([x+42+19*j,y+210,x+54+19*j,y+232],null,'#ffc75269',8)
 })
 }else if(m==='nieve'||m==='cristal'){
  const ice=m==='nieve';
  rect(ice?'#10437d3b':'#12092e80',cx,cy,VW,VH);
  grid(246,(x,y,r)=>{
   const col=ice?'#aaefff':r()<.5?'#bc5aff':'#3cdafe',corner=[x+246,y+246];
   const xx=x+50+r()*143,yy=y+48+r()*132;
   const verts=[[x,y],[x+246,y],corner,[x,y+246],[x,y]];
   for(let j=0;j<4;j++)draw([xx,yy,...verts[j],...verts[j+1]],col+(j===2?'25':'09'),col+'38',1);
   if(ice){
    draw([x,y,xx-25,yy-7,xx,yy,xx+53,yy+58,...corner],null,'#32639966',3);
    draw([x,y-3,xx-25,yy-10,xx,yy-3,xx+53,yy+55,...corner],null,'#edffffed',2);
    draw([xx,yy,xx-43,yy+10,xx-50,yy+33,xx-94,yy+46],null,'#d7faffdf',2);
    if(!low)dot('#eefaff42',xx-28,yy+6,86,18,-.34)
   }else if(r()>.35){
    glow(col+'5c',xx,yy,136);
    for(let j=-1;j<2;j++)local(xx+j*18,yy,j*.48,()=>{
      const h=j?35:60;
      draw([-9,1,-11,-h*.67,0,-h,11,-h*.65,7,3],col+'ce',col,1.4);
      draw([0,-h,-2,3,9,-1,11,-h*.63],'#352178a0');
      draw([-10,-h*.68,0,-h,10,-h*.65,0,-h*.55],'#faf4ffad');
      draw([0,-h,-3,-h*.58,-3,-4],null,'#fff9',1.4)
    })
   }
  })
 }else if(m==='bosque'||m==='cementerio'){
 const woods=m==='bosque';
 rect(woods?'#01393748':'#1c102a4b',cx,cy,VW,VH);
 grid(276,(x,y,r)=>{
  let xx=x+r()*185,yy=y+r()*185,ph=r()*TAU;
  if(woods){
   glow('#47e18b3b',xx,yy,222);
   for(let j=0;j<8;j++){
    const vx=xx+(22+r()*105)*Math.cos(j+ph),vy=yy+(16+r()*82)*Math.sin(j+ph);
    for(let n=0;n<6;n++)dot(['#258551bb','#5db954aa','#188966b0'][n%3],vx+Math.sin(n)*8,vy+Math.cos(n)*8,3,12,n+ph);
    dot('#ffdc78',vx,vy,2)
   }
   if(!low)for(let j=0;j<14;j++){let sx=xx+r()*150,sy=yy+r()*140+Math.cos(t+ph+j)*8;dot('#fcff9566',sx,sy,4);dot('#fffebe',sx,sy,1.5)}
  }else{
   glow('#793bbb54',xx,yy,185);
   for(let j=0;j<3;j++){
    const vx=xx+Math.sin(j*2.7)*24,vy=yy+Math.cos(j*2.7)*22;
    glow('#fa730679',vx,vy,68);rect('#734b39',vx-4,vy-6,9,16);rect('#ffd989',vx-4,vy-7,8,12);dot('#ff9100',vx,vy-12,5,9+Math.sin(t*7+x),.24);dot('#fffbbe',vx,vy-9,2,5);
   }
   for(let j=0;j<16;j++)dot('#e68e3a9a',xx+r()*135,yy+r()*135,6,2,r()*3);
  }
 });
 if(!woods){
  local(1600,1600,t*.025,()=>{
   for(const r of [233,242,276])ring('#d49aff88',0,0,r,2);
   for(let j=0;j<12;j++)local(0,0,j*TAU/12,()=>{draw([-95,210,0,126,95,210],null,'#af5fff77',2);dot('#db85ff',0,258,4);draw([-10,258,0,247,10,258,0,269,-10,258],null,'#dd9bff99',1.5)})
  })
 }
 }
 g.restore()
 }
 function sky(cx,cy){
 if(Taller.original||OPT.fx==='bajo'||!themes[curBiome])return;
 const g=ctx,t=game.t,c=themes[curBiome],m=curBiome;
 g.save();
 const v=g.createRadialGradient(VW/2,VH/2,VH*.28,VW/2,VH/2,Math.hypot(VH,VW)*.56);
 v.addColorStop(0,'#00000000');v.addColorStop(1,'#0408207c');g.fillStyle=v;g.fillRect(0,0,VW,VH);
 if(m==='bosque'||m==='cristal'||m==='cementerio'){
  for(let i=-1;i<6;i++){
   const x=i*396-(cx*.26)%396+28*Math.sin(t*.3+i);
   const a=g.createLinearGradient(x,0,x-285,VH);a.addColorStop(0,c+'34');a.addColorStop(1,c+'00');g.fillStyle=a;
   g.beginPath();g.moveTo(x,0);g.lineTo(x+89,0);g.lineTo(x-200,VH);g.lineTo(x-428,VH);g.fill()
  }
 }
 if(m==='shibuya'){
  g.save();g.translate(1600-cx,1600-cy);
  for(let i=0;i<4;i++){g.rotate(Math.PI/2);const col=['#ff69bc','#ffcb59','#908aff','#4df8ff'][i];
   g.fillStyle=col;g.shadowBlur=15;g.shadowColor=col;g.globalAlpha=.88;g.fillRect(-308,-338,616,2);
   g.save();g.translate(283,-273);g.rotate(Math.PI/4);g.font='900 22px system-ui';g.textAlign='center';g.fillText(['NIGHT  /  04','TOKYO  109','STATION','SHIBUYA'][i],0,7);g.restore()
  }g.restore()
 }
 if(m==='nieve'||m==='shibuya'){
  const rain=m==='shibuya';g.strokeStyle=rain?'#a0bcff4a':'#ffffffae';g.lineWidth=rain?1:2.5;
  g.beginPath();for(let i=0;i<145;i++){
   const x=((i*187.4-t*95-cx*.7)%VW+VW)%VW,y=((i*235.7+t*(rain?575:104)-cy*.6)%VH+VH)%VH;
   g.moveTo(x,y);g.lineTo(x-(rain?4:2),y+(rain?17:2))
  }g.stroke()
 }
 g.restore()
 }
 return {floor,sky,themes}
})();
