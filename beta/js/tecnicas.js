'use strict';
// Todos los dibujos se expresan en el espacio del lanzamiento. No crean colisiones.
const Tecnicas=(()=>{
 const W='#faffff',Y='#ffcf53',D='#17182b',aqua='#57fff9',pink='#ff65bc';
 const gz={mv:'#49c6ff',m1:'#77aaff',shin:'#de75ff',sg:'#ff4d7b',ult:'#ff454d',earth:'#58efeb'};
 function active(){return !Taller.original&&OPT.fx!=='bajo'&&!Pulsos.reduce.matches}
 function brush(g){
  function line(a,c,w=1,o=1,fill=false){
   const b=g.globalAlpha;g.globalAlpha*=o;g.beginPath();g.moveTo(a[0],a[1]);
   for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1]);
   if(fill){g.closePath();g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=w;g.stroke()}g.globalAlpha=b
  }
  function poly(a,c,o=1){line(a,c,0,o,true)}
  function oval(x,y,r,h,col,thick=0,lo=0,hi=TAU){
   g.beginPath();g.ellipse(x,y,r,h,0,lo,hi);
   if(thick){g.strokeStyle=col;g.lineWidth=thick;g.stroke()}else{g.fillStyle=col;g.fill()}
  }
  function star(x,y,h,c){poly([x-h,y,x-1,y-1,x,y-h*1.6,x+1,y-1,x+h,y,x+1,y+1,x,y+h*1.6,x-1,y+1],c)}
  function note(x,y,k,col){g.save();g.translate(x,y);g.scale(k,k);g.rotate(-.16);
   oval(-4,7,5.4,3.8,col);line([0,7,0,-9,7,-5,9,0],col,2.7);g.restore()}
  function smile(x,y,r,c){oval(x,y,r,r,D);oval(x,y,r*.89,r*.89,c);
   for(let s of [-1,1])oval(x+s*r*.32,y-r*.27,r*.1,r*.2,D);
   oval(x,y,r*.55,r*.57,D,r*.15,.22,2.92)}
  return {line,poly,oval,star,note,smile}
 }
 function fx(g,c,s,t,x,y,R,k,i,col,ang,style,mark,preview){
  const u=s===1,n=s===2?5:u?12:8,id=c.id,ph=1-(1-t)**3,dist=39+ph*44;
  const {line,poly,oval,star,note,smile}=brush(g);
  if(id==='kaiju'){col=gz[style]||aqua;k=s===2?'claw':u?'atomic':'ray'}
  if(id==='miku')col=aqua;
  if(id==='escarcha'){col='#74dfff';k='ice'}
  if(c.skin)col=c.color;
  const accent=c.color===col?W:c.color;
  g.save();g.translate(x,y);g.scale(R/100,R/100);
  if(!preview){g.beginPath();g.rect(-145,-145,290,290);g.moveTo(24,0);g.arc(0,0,24,0,TAU);g.clip('evenodd')}g.lineJoin=g.lineCap='round';
  g.globalAlpha*=Math.min(1,t*12,(1-t)*2.65);
  const a=g.createRadialGradient(0,0,14,0,0,104);a.addColorStop(0,'transparent');a.addColorStop(.58,col);a.addColorStop(1,'transparent');
  g.save();g.globalAlpha*=u?.27:.16;g.fillStyle=a;g.fillRect(-104,-104,208,208);g.restore();
  function radial(count,rot,f){
   for(let j=0;j<count;j++){g.save();g.rotate(rot+j*TAU/count);f(j);g.restore()}
  }
  function bolt(r,m){
   const a=[23,0,43,5*m,52,-6*m,60,8*m,72,-m,r,3*m];
   line(a,col,8,.35);line(a,col,4);line(a,W,1.3);line([60,8*m,74,16*m,78,13*m,94,23*m],col,1.4)
  }
  if(id==='miku'&&s===0){
   g.rotate(ang+TAU*2*t);g.lineCap='round';
   for(let j=0;j<4;j++){oval(0,0,90-j*6,90-j*6,j%2?aqua:'#aaff98',3-j*.6,-2.62,-.13);note(84*Math.cos(1+j),84*Math.sin(1+j),1,j%2?pink:W)}
   if(preview)muLeek(g,102,12);star(98,0,8,W)
  }else if(id==='miku'&&s===2){
   radial(12,t*1.7,j=>{g.translate(dist,0);g.rotate(-t*1.7-j*TAU/12);note(0,0,1.12,j%3?col:pink);star(14,-8,4,W)})
  }else if(id==='psiquico'&&s===2){
   radial(6,t*.6,j=>{line([76,-44,76,44],aqua,4);line([71,-41,71,41],pink,2);poly([76,-44,76,44,51,29,51,-29],col,.25);star(76,-44,7,W)})
  }else if(id==='psiquico'){
   for(let j=0;j<(u?5:3);j++){
    g.save();g.rotate(t*2+j*1.15);const r=dist+j*4;
    oval(0,0,r,29+j*5,[aqua,pink,'#cf9aff'][j%3],2,.35,5.2);
    oval(0,0,r-3,26+j*5,W,.65,2,4.7);g.restore()
   }
   radial(n,t*1.6,j=>{
    g.translate(dist+Math.sin(j*8+t*4)*16,0);g.rotate(j+t*5);
    const h=3+(j%4)*1.6;g.scale(h/7,h/7);
    poly([-11,-5,-2,-10,8,-6,9,6,-6,10],j%2?aqua:pink);
    poly([-9,-4,-1,-8,6,-5,7,5,-5,8],D);
    poly([-9,-4,-1,-8,6,-5,0,0],'#9c8dd3');star(13,-6,3,W)
   })
  }else if(id==='miku'||k==='note'||k==='sound'){
   g.rotate(-.21);
   for(const d of [-1,1]){
    for(let j=0;j<(u?5:3);j++){
     const a=[];for(let p=-100;p<=100;p+=4)a.push(p,d*(dist*.73+j*5+13*Math.sin(p*.045+t*7+d)));
     line(a,j===0?W:j%2?col:pink,1.4,.88)
    }
    for(let j=0;j<5;j++){
     let p=((j*43+t*81+47*d+210)%210)-105;
     note(p,d*(dist*.73+8+13*Math.sin(p*.045+t*7+d)),j%2?.82:1.28,j%2?pink:col);star(p+11,d*86,4,W)
    }
    for(let j=0;j<9;j++){let v=d*(52+6*j),h=7+22*Math.sin(1+j*.68+t*7)**2;line([v,-h,v,h],j%3?col:pink,3.2,.86)}
   }
  }else if(id==='sonrisa'){
   radial(n,t*2,j=>{
    g.translate(dist+Math.cos(j*2.7)*11,0);g.rotate(-t*2-j*TAU/n);
    if(u){poly([-9,-13,11,-12,1,16],W);poly([-9,-13,1,16,-2,-9],'#d45977')}
    else smile(0,0,10+j%3,Y);
    star(13,17,5,Y);line([5,-15,2,-23],j%2?'#ff808c':Y,3)
   });if(u){oval(0,0,77,74,'#ff577d',4,.3,2.83);oval(0,-6,78,76,W,2,.3,2.83)}
  }else if(id==='aura'){
   radial(u?7:4,ang+t*.53,j=>{
    bolt(dist+19,j%2?-1:1);g.translate(dist,0);
    oval(0,0,11,9,D,7,-2.14,2.14);oval(0,0,11,9,Y,4,-2.14,2.14);
    star(12,1,6,W)
   })
  }else if(k==='ice'||k==='gem'||k==='atomic'){
   const count=u?14:k==='atomic'?12:s===2?6:8;
   radial(count,ang,j=>{
    const d=dist+(j%2?18:-6),h=j%2?11:7;
    poly([28,0,d-23,-h,d+7,0,d-22,h],col,.67);
    poly([d-22,-h,d+7,0,d-29,2],W,.93);
    poly([d-29,2,d-22,h,37,0],accent,.85);
    line([29,0,d-23,-h,d+7,0,d-22,h,29,0],col,1.2);star(d+13,6,3,W);
    if(k==='ice'){line([d-28,15,d-17,15,d-12,9],W,1);star(d-15,16,3,col)}
   })
  }else if(k==='ray'||k==='speed'||k==='pin'){
   g.rotate(ang);for(const d of [-1,1])for(let j=0;j<4;j++){
    const a=d*(21+j*11),r=dist+24-j*10,h=k==='speed'?-95:-40;
    poly([h,a,r-25,a-5*d,r,a,r-30,a+5*d],j===2?accent:col,.79);
    line([h+18,a,r-10,a],W,1.5);star(r,a,5,col)
   }
   if(k==='ray'){for(let j=0;j<3;j++)oval(34+j*21,0,6,48-j*9,j===1?W:col,1.8)}
  }else if(k==='blade'||k==='claw'||k==='moon'||k==='fist'){
   g.rotate(ang-1.6+ph*1.9);radial(u?3:1,0,j=>{
    for(let l=0;l<(k==='claw'?3:2);l++){
     const d=dist+17-l*15;
     g.beginPath();g.arc(0,0,d,-1.62,1.05);g.quadraticCurveTo(d*1.19,-14,-6,-d);g.fillStyle=l%2?accent:col;g.fill();
     oval(0,0,d,d,W,1.9,-1.5,.9);star(d*.55,d*.83,6,W)
    }
   })
  }else if(k==='bolt'||k==='quake'||k==='bomb'||k==='fire'||k==='sun'){
   radial(n,ang,j=>{
    const m=Math.sin(j*45+Math.floor(t*13)),r=dist+18*m;
    if(k==='bolt'||k==='quake')bolt(r,m);
    else{
     poly([29,0,59,-11,r,-3,r+18,7,64,3,68,13],col,.91);
     poly([39,0,59,-6,r,2,64,0,62,7],Y);line([43,0,68,-1],W,2)
    }
    star(r+14,12,4,accent)
   })
  }else if(['void','wave','orbit','web','link','clock','wall','guard'].includes(k)){
   const rigid=['web','wall','guard','link'].includes(k),m=k==='clock'?12:rigid?6:n;
   radial(m,t*(rigid?.49:1.68),j=>{
    const r=dist+7,h=Math.tan(Math.PI/m)*r;
    if(rigid){
     poly([r,-h,r,h,r-14,h*.78,r-14,-h*.78],col,.32);
     line([r-14,-h*.78,r,-h,r,h,r-14,h*.78],col,2.7);
     line([r-4,-h*.79,r-4,h*.3],W,1.4);
     if(k==='web')line([23,0,r,0],W,1.3)
    }else if(k==='clock'){line([r-12,0,r,0],Y,3);if(!(j%3))star(r+6,0,5,W)}
    else{g.beginPath();g.moveTo(20,0);g.bezierCurveTo(55,30,93,0,r,-47);g.quadraticCurveTo(r,11,20,0);g.fillStyle=j%2?col:accent;g.fill();star(r,-47,4,W)}
   });
   if(k==='clock'){oval(0,0,dist+14,dist+14,col,1.4);g.rotate(t*6);line([0,-65,0,0,42,19],Y,3)}
  }else{
   radial(n,i*.2+t*.9,j=>{
    g.translate(dist+j%2*13,0);g.rotate(-i*.2-t*.9-j*TAU/n);
    const a=j%2?accent:col;g.lineWidth=2.3;g.strokeStyle=a;g.stroke(mark);
    star(-13,10,4,W);line([9,14,14,23],a,2)
   })
  }
  g.restore()
 }
 function shot(b,x,y,a){
  if(!active()||b.frost)return false;
  const style=b.style,c=b.color||b.o?.c?.color||aqua;
  if(!['psy','smile','note','ki','tracer','orb','ice'].includes(style))return false;
  const g=ctx,k=Math.min(2.4,Math.max(.69,(b.r||5)/6)),t=game.t;
  const {poly,line,oval,star,smile,note}=brush(g);
  g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);
  poly([-37,0,-2,-6,5,0,-2,6],c,.4);
  line([-25,0,-6,0],W,1.6,.88);
  if(style==='psy'){
   for(let i=0;i<2;i++){g.rotate((i?1.6:t*6));oval(0,0,12,4,i?pink:aqua,1.65)}
   poly([-5,-2,2,-6,6,1,0,5,-5,2],D);star(0,0,4,W)
  }else if(style==='smile'){g.rotate(-a);smile(0,0,8,Y);star(-8,-5,3,W)}
  else if(style==='note'){g.rotate(-a);note(0,0,.94,c);star(7,4,4,W)}
  else if(style==='ice'){poly([-8,0,-2,6,12,0,-2,-6],aqua);poly([-6,0,-2,-5,11,0],W)}
  else if(style==='tracer'){poly([-19,0,2,-2.7,9,0,2,2.7],W)}
  else{oval(0,0,8,7,c);oval(1,0,5,4,W);oval(0,0,10,9,c,1.2,t*9,t*9+4)}
  g.restore();return true
 }
 function slash(s,x,y,t){
  if(!active()||!s.arc||!s.range||!['sword','claw','punch','katana','blade','hammer','fist'].includes(s.style))return;
  const q=s.o||P,col=q?.c?.id==='kaiju'?gz[gzOf(q)]:q?.c?.color||W;
  const d=s.flip||1,r=s.range,edge=s.ang+d*s.arc*(Math.min(1,t*3)-.5);
  ctx.save();ctx.translate(x,y);ctx.rotate(edge);ctx.scale(1,d);ctx.globalAlpha*=Math.max(0,1-t*t);
  const {poly,line,star}=brush(ctx);
  poly([r-26,-8,r-7,-3,r+4,0,r-8,3,r-31,4],col);line([r-19,0,r+2,0],W,2);
  star(r,0,5,W);
  for(let j=0;j<3;j++){ctx.rotate(-.125);line([r-5,0,r-4,-7],j===1?W:col,2.3)}
  ctx.restore()
 }
 function beam(x,y,a,l,w,intensity,col){
  if(!active()||l<30||w<3)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(a);
  const {poly}=brush(ctx);ctx.globalAlpha*=Math.min(.83,intensity);
  for(let j=0;j<8;j++){
   const k=(game.t*1.6+j/8)%1,d=l*k,h=(j%2?1:-1)*w*.8;
   poly([Math.max(0,d-46),h,d,h*.46,Math.max(0,d-11),h*1.42],j%3?col:W)
  }
  ctx.restore()
 }
 return {fx,shot,slash,beam}
})();
