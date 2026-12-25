'use strict';
// Colosos: los jefes, vistos desde arriba y con las piezas que se mueven (frente local +Y, radio 16).
// Se dibujan en vivo porque solo hay uno o dos. Leen el estado que ya usa su IA (st, lz, air, spin, breath, wst…); no lo cambian.
const Colosos=(()=>{
 const K='#150d20',W='#fff3dc',R='#ff4650',Y='#ffd04d',{sin,cos,PI,abs,max,min}=Math,T=PI*2;
 const fr=x=>x-Math.floor(x),sd=n=>fr(sin(n*12.9898+4.137)*43758.5453);
 // Prepara el lienzo: sombra, giro hacia donde mira, escala y destello
 function stage(e,x,y,A,B,fn,o={}){
  const fl=Pulido.flash(e)*.8,r=e.r,t=game.t;
  if(!o.flat){ctx.fillStyle='rgba(6,3,14,.42)';ctx.beginPath();ctx.ellipse(x+r*.16,y+r*.42,r*(o.sh||1.35),r*(o.sh||1.35)*.72,0,0,T);ctx.fill()}
  ctx.save();ctx.translate(x,y-(o.lift||0));ctx.rotate((o.ang??e.look??0)-PI/2);
  const k=r/16*(o.k||1)*(1+.014*sin(t*2.6));ctx.scale(k,k);ctx.lineJoin=ctx.lineCap='round';
  fn(Horda.kit(ctx,A,B,fl,1),t,e.hp<e.maxHp*.5);ctx.restore()
 }
 const lighter=fn=>{ctx.save();ctx.globalCompositeOperation='lighter';fn();ctx.restore()};
 // Tentáculo o cola: cuentas que se estrechan sobre una curva f(u) -> [x,y]
 function tail(f,n,r0,r1,a,b,H,spots){
  for(const pass of [0,1]){for(let i=n;i>=0;i--){const u=i/n,[x,y]=f(u),r=r0+(r1-r0)*u;ctx.fillStyle=pass?i%2?a:b:K;ctx.beginPath();ctx.arc(x,y,r+(pass?0:1.1),0,T);ctx.fill()}}
  if(spots)for(let i=1;i<n;i+=2){const u=i/n,[x,y]=f(u);H.D(x,y,(r0+(r1-r0)*u)*.36,spots,null)}
 }

 const art={
  bestia(e,x,y){
   const run=e.st==='charge',aim=e.st==='aim',t=game.t;
   if(aim){   // carril de la embestida: se enciende hacia delante
    ctx.save();ctx.translate(x,y);ctx.rotate(e.aim);const r=e.r,g=ctx.createLinearGradient(0,0,950,0);g.addColorStop(0,'rgba(255,60,60,.42)');g.addColorStop(1,'rgba(255,60,60,.05)');
    ctx.fillStyle=g;ctx.fillRect(0,-r,950,r*2);ctx.strokeStyle='#ff7a6b';ctx.lineWidth=3;ctx.globalAlpha=.6+.3*sin(t*20);ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(950,-r);ctx.moveTo(0,r);ctx.lineTo(950,r);ctx.stroke();
    for(let i=0;i<9;i++){const u=fr(i/9+t*1.1),q=u*950;ctx.globalAlpha=.75*sin(PI*u);ctx.lineWidth=7;ctx.strokeStyle='#ff9a7a';ctx.beginPath();ctx.moveTo(q,-r*.55);ctx.lineTo(q+r*.5,0);ctx.lineTo(q,r*.55);ctx.stroke()}ctx.restore()
   }
   stage(e,x,y,'#b8562c','#4c1522',(H,t,mad)=>{
    const {V,O,L,D,E,ball,limb,two,glow,at,lit}=H,ph=t*(run?24:6),s=sin(ph),hot=aim||run||mad;
    tail(u=>[sin(t*4+u*3)*4*u,-15-u*13],8,2.4,1,'#8f3b24','#6d2a22',H);at(sin(t*4+3)*4,-29,sin(t*4+3)*.4,()=>O('M-2.6 1Q-5 -6 0 -9Q5 -6 2.6 1Z','#3a1420',K,1));
    two(k=>{const q=s*k*3.4;limb([9,-10,14.6,-12+q],6,'#8f3b24');V(`M11.6 ${-15+q}H18V${-10.6+q}H11.6Z`,'#6a6078','#2a2035',15,-13+q,5);limb([10,4,16,8-q],6.4,'#a94c2a');V(`M12.4 ${9-q}H19.8V${14-q}H12.4Z`,'#6a6078','#2a2035',16,11-q,6)});
    V('M-14 4Q-18.6 -11 -9 -17Q0 -21 9 -17Q18.6 -11 14 4Q10 11.6 0 12.4Q-10 11.6 -14 4Z',undefined,undefined,0,-4,21);
    L('M-12 -9Q-14.6 -3 -12 3M12 -9Q14.6 -3 12 3M-7.6 -13Q-10 -9 -9.6 -5M7.6 -13Q10 -9 9.6 -5',K,1,.45);
    for(let j=0;j<4;j++)for(let i=-3;i<=3;i++){const a=i*.34,R0=13-j*3.2,px=sin(a)*R0,py=7-cos(a)*R0*1.25;at(px,py,a+PI+.1*sin(t*5+i+j),()=>O('M-2.5 0Q-1.4 4.4 0 6.4Q1.4 4.4 2.5 0Z',j%2?'#3a1420':'#5b1f27',K,.8))}
    at(-7,-8,-.7,()=>{limb([0,0,0,-15],1.5,'#9a6a3c');O('M-1 -15L-4 -20M0 -15L0 -21M1 -15L4 -20',null,R,1.6);D(0,0,2,'#2a0c14',null)});
    if(aim)two(()=>{for(let i=0;i<3;i++){const u=fr(t*2.3+i/3);ctx.globalAlpha=(1-u)*.7;D(3+u*9,21+u*7,1.4+u*3.4,'#fff3e2',null)}ctx.globalAlpha=1});
    two(()=>{V('M4.4 6Q15 6 19.4 14Q22 22 15.4 29Q16.6 20 11.6 16Q8 13 4 12.6Z','#fff0cf','#b58b5a',13,14,14);L('M9 8.6L8 12.6M12.6 10L11 14.4M16 13L13.6 17M18.4 18L16 20.4',K,1,.5)});
    V('M-7.6 8Q-8.6 -.6 0 -1.6Q8.6 -.6 7.6 8Q6.6 15 4 17.6H-4Q-6.6 15 -7.6 8Z','#a94c2a','#52202a',0,8,11);
    V('M-4.8 14Q0 11.4 4.8 14Q5.8 19.6 0 20.4Q-5.8 19.6 -4.8 14Z','#e9c9a8','#a3705c',0,16,7);two(()=>E(2,17,1,1.4,K,null));O('M-2.6 19.4Q0 24.4 2.6 19.4',null,K,2.6);O('M-2.6 19.4Q0 24.4 2.6 19.4',null,Y,1.3);
    two(()=>{if(hot)glow(4.4,8.6,6,'#ff3b30');O('M1.8 9.8L7 6.6L6.4 10.4L3 11.6Z',hot?'#ff4a3d':Y,K,1);D(4.8,9.2,.8,K,null);L('M1.4 7.8L7.6 4.6',K,2)});
    O('M-2 1L0 4L2 1L0 -1Z',Y,K,.8)
   })
  },
  ojo(e,x,y){
   const t=game.t,z=e.lz,fire=z&&z.phase==='fire';y+=sin(t*2)*5;
   if(z)for(const ba of z.two?[z.ang,z.ang+PI]:[z.ang]){
    ctx.save();ctx.translate(x,y);ctx.rotate(ba);
    if(!fire){const g=ctx.createLinearGradient(0,0,950,0);g.addColorStop(0,'rgba(255,70,110,.34)');g.addColorStop(1,'rgba(255,70,110,.04)');ctx.fillStyle=g;ctx.fillRect(0,-27,950,54);
     ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#ff6f91';ctx.lineWidth=2.4+1.4*sin(t*34);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(950,0);ctx.stroke();
     for(let i=0;i<14;i++){const u=1-fr(t*1.8+sd(i)),a=(sd(i+7)-.5)*2.6,d=e.r*.7+u*90;Pulido.stamp('glow','#ff89a8',cos(a)*d,sin(a)*d,7*(1-u)+3,1-u)}}
    else{   // rayo: halo suave, cuerpo con bordes que hierven, núcleo blanco y anillos que viajan
     ctx.globalCompositeOperation='lighter';const g=ctx.createLinearGradient(0,-62,0,62);for(const [q,c] of [[0,'rgba(225,29,72,0)'],[.3,'rgba(225,29,72,.28)'],[.5,'rgba(255,90,130,.75)'],[.7,'rgba(225,29,72,.28)'],[1,'rgba(225,29,72,0)']])g.addColorStop(q,c);ctx.fillStyle=g;ctx.fillRect(0,-62,950,124);
     ctx.globalCompositeOperation='source-over';
     const band=(w,c,v,f)=>{ctx.fillStyle=c;ctx.beginPath();for(const k of [-1,1])for(let j=0;j<=76;j++){const i=k<0?j:76-j,X=i*12.5,h=w*min(1,.3+X/70)*(1+.16*sin(X*f-t*v+k)+.1*sin(X*f*2.3-t*v*1.5));ctx.lineTo(X,k*h)}ctx.fill()};
     band(26,'#a80f3c',38,.045);band(21,'#ff3565',46,.06);band(13,'#ff9db4',54,.05);band(7.5,'#ffffff',60,.08);
     ctx.strokeStyle='#ffe3ea';ctx.lineWidth=2.4;for(let i=0;i<7;i++){const u=fr(i/7+t*1.5),X=40+u*900;ctx.globalAlpha=.8*(1-u*.5);ctx.beginPath();ctx.ellipse(X,0,9,30+5*sin(t*30+i),0,-1.25,1.25);ctx.stroke()}ctx.globalAlpha=1;ctx.globalCompositeOperation='lighter';
     Pulido.stamp('glow','#ff7a9c',e.r*.6,0,e.r*1.5,.9)}
    ctx.restore();ctx.globalAlpha=1
   }
   stage(e,x,y,'#c23a63','#4a0f36',(H,t,mad)=>{
    const {V,O,L,D,E,two,glow,at,lit}=H;
    for(let k=0;k<8;k++){const a=k*T/8+.39+sin(t*.7)*.12;tail(u=>{const w=a+sin(t*2.4+k*1.7-u*3.4)*.5*u,d=12+u*15.5;return [cos(w)*d,sin(w)*d]},15,3.5,1,'#a32c58','#8a2350',H,'#ffb0c4')}
    ctx.beginPath();for(let i=0;i<=44;i++){const a=i*T/44,r=15.6+.7*sin(a*9+t*2)+.4*sin(a*5-t*3);ctx.lineTo(cos(a)*r,sin(a)*r)}ctx.fillStyle=lit(0,0,17,'#c23a63','#4a0f36');ctx.fill();ctx.strokeStyle=K;ctx.lineWidth=1.6;ctx.stroke();
    for(let i=0;i<14;i++){const a=i*T/14+.2;D(cos(a)*13.7,sin(a)*13.7,.6+.5*sd(i),'#ff8fb0',null)}
    const bl=fr(t*.23)>.965?1-abs(fr(t*.23)-.9825)/.0175:0,open=(z?fire?1.08:.62:mad?.86:.98)*(1-bl*.95),my=3.2;
    D(0,0,12,lit(0,1,12.6,'#fffaf0','#f0a3b0'),K,1.2);
    ctx.save();ctx.beginPath();ctx.arc(0,0,11.6,0,T);ctx.clip();
    for(let i=0;i<13;i++){const a=i*T/13+.3,q=a+.2*(sd(i)-.5);L(`M${cos(a)*12} ${sin(a)*12}Q${cos(q)*10} ${sin(q)*10} ${cos(q+.14)*(6.6+2*sd(i+3))} ${sin(q+.14)*(6.6+2*sd(i+3))}`,'#d63a58',.55,.75)}
    D(0,my,6.4,lit(0,my,6.6,fire?'#fff2b8':mad?'#ff7a3d':'#ffc24a',mad?'#7a0d22':'#b3202e'),K,1);
    for(let i=0;i<22;i++){const a=i*T/22;L(`M${cos(a)*2.6} ${my+sin(a)*2.6}L${cos(a)*5.6} ${my+sin(a)*5.6}`,i%2?'#fff0b0':'#7a1022',.5,.55)}
    E(0,my,fire?.8:z?1.1:1.9+.3*sin(t*3),fire?3:4.4,K,null);D(-2.2,my+2.6,1.4,'#ffffffee',null);D(1.8,my-2.4,.6,'#ffffffaa',null);if(z)glow(0,my,9,'#ff6f91');
    // párpados
    const q=12.4*open;for(const k of [-1,1]){ctx.beginPath();ctx.moveTo(-14,k*14);ctx.lineTo(-14,0);ctx.quadraticCurveTo(0,k*(q*1.7-(q<6?3:0)),14,0);ctx.lineTo(14,k*14);ctx.closePath();ctx.fillStyle=lit(0,0,17,'#d64a72','#6a1840');ctx.fill();ctx.strokeStyle=K;ctx.lineWidth=1.3;ctx.stroke()}
    ctx.restore();
    for(let i=0;i<7;i++){const a=PI+.42+i*.38;at(cos(a)*14.4,sin(a)*14.4,a-PI/2,()=>O('M-1.5 0L0 5.4L1.5 0Z',W,K,.8))}
   },{ang:z?z.ang:e.look,sh:1.1})
  },
  reina(e,x,y){
   stage(e,x,y,'#86b532','#2b4512',(H,t,mad)=>{
    const {V,O,L,D,E,ball,limb,two,glow,at,lit}=H,fl=sin(t*42),p=.5+.5*sin(t*3);
    two(k=>{for(let i=0;i<3;i++){const q=sin(t*7+i*2.1+(k>0?0:PI))*1.6,a=[[6,3,14,8,16,16],[7,-1,17,-1,23,5],[6,-5,15,-11,20,-19]][i];limb([a[0],a[1],a[2],a[3]+q,a[4],a[5]+q],2,'#4c6b1b')}});
    V('M-6 -6Q-14 -13 -11.6 -23Q-7 -33 0 -35Q7 -33 11.6 -23Q14 -13 6 -6Z','#e8c23a','#7a4a12',0,-19,17);
    ctx.save();ctx.beginPath();ctx.moveTo(-6,-6);ctx.quadraticCurveTo(-14,-13,-11.6,-23);ctx.quadraticCurveTo(-7,-33,0,-35);ctx.quadraticCurveTo(7,-33,11.6,-23);ctx.quadraticCurveTo(14,-13,6,-6);ctx.clip();
    for(let i=0;i<4;i++)O(`M-15 ${-11-i*6.4}Q0 ${-7-i*6.4} 15 ${-11-i*6.4}V${-14-i*6.4}Q0 ${-10-i*6.4} -15 ${-14-i*6.4}Z`,'#33230c',null);ctx.restore();
    two(()=>{for(let i=0;i<3;i++){const X=6.4-i*.7,Y0=-13-i*6;glow(X,Y0,3.6+1.4*p,'#c6ff3a');D(X,Y0,1.5+.3*p,'#e9ff9a',K,.7)}});O('M-1.6 -34L0 -40L1.6 -34Z','#33230c',K,1);
    two(k=>{for(const [a,l,w] of [[-.5,20,6],[-1.15,15,4.6]])at(3,-1,a-PI/2+.16*fl+.1,()=>{ctx.globalAlpha=.62;E(0,l*.95,w,l*.95,lit(0,l,l,'#f3ffd2','#9fd46a'),'#2b4512',1);ctx.globalAlpha=1;L(`M0 1V${l*1.7}M0 ${l*.6}L${w*.7} ${l*1.2}M0 ${l*.6}L${-w*.7} ${l*1.2}`,'#4c6b1b',.6,.7)})});
    ball(0,-1,8.4);for(let i=0;i<16;i++){const a=i*T/16;at(cos(a)*7,-1+sin(a)*7,a-PI/2,()=>O('M-1.2 0L0 3.4L1.2 0Z','#e3d06a',K,.5))}ball(0,-1,5.6);
    two(k=>{O(`M2 13Q${8+sin(t*3+k)} 20 ${13+sin(t*3+k)*1.4} 21`,null,K,2.2);O(`M2 13Q${8+sin(t*3+k)} 20 ${13+sin(t*3+k)*1.4} 21`,null,'#86b532',1);D(13+sin(t*3+k)*1.4,21,1.3,Y,K,.7);at(2.4,14.6,-.14-.24*(.5+.5*sin(t*6)),()=>O('M-1 0Q4.6 2 2.4 8.6Q1.4 4.6 -1.4 3.4Z','#d9c68c',K,.9))});
    V('M-8 9Q-8.4 2 0 1.4Q8.4 2 8 9Q5 15.6 0 16.6Q-5 15.6 -8 9Z',undefined,undefined,0,8,11);
    two(()=>{at(5,10,-.5,()=>{E(0,0,2.9,4.6,lit(-.6,1,5,mad?'#ff5a5a':'#ff8a4a','#6a0f22'),K,1);for(let i=0;i<5;i++)D(-1+i%2*1.9,-2.6+i*1.3,.5,'#ffd9b0aa',null);D(-1,2,.8,'#fff',null)})});
    V('M-7 7L-8.6 -1.6L-4 2.2L-2.4 -3.6L0 1.4L2.4 -3.6L4 2.2L8.6 -1.6L7 7Q0 3.6 -7 7Z','#ffe28a','#b8741a',0,2,9,1.1);D(0,3.4,1.2,'#ff4f7b',K,.6);D(-4.2,4.4,.8,'#6ff2ff',K,.5);D(4.2,4.4,.8,'#6ff2ff',K,.5)
   },{k:.94})
  },
  coloso(e,x,y){
   const air=e.air||0;
   if(air>.05){ctx.fillStyle=`rgba(0,0,0,${.26+.24*(1-air)})`;ctx.beginPath();ctx.ellipse(x,y+10,e.r*(1.15-air*.35),e.r*.6*(1.15-air*.35),0,0,T);ctx.fill()}
   stage(e,x,y,'#c79a5c','#5a3a2f',(H,t,mad)=>{
    const {V,O,L,D,E,ball,limb,two,glow,at,lit}=H,lava=mad?'#ff6a1f':'#5fe8d2',pu=.6+.4*sin(t*4),s=sin(t*3),up=air>.05?1:0;
    two(k=>V(`M3 ${-9+up*-3}H10.6V${-17-up*6}Q6.8 ${-20-up*6} 3 ${-17-up*6}Z`,'#8c6644','#3f2a2a',7,-14,8));
    two(k=>{const q=up?6:s*k*2.6,X=up?17:19;limb([14,-3,X+1,3+q],8.4,lit(17,0,11,'#b0854f','#5a3a2f'));for(let i=0;i<2;i++)L(`M${X-3.4} ${-.6+q*.6+i*2.6}L${X+4.6} ${-1.6+q*.6+i*2.6}`,Y,1.4);at(X+.6,8+q,0,()=>{V('M-6 -4H6L6.8 3Q5 7.6 0 8Q-5 7.6 -6.8 3Z','#c79a5c','#5a3a2f',0,1,9);L('M-3.6 3.4V7M0 3.6V7.6M3.6 3.4V7',K,1.2);O('M-3 -1.6L0 -3.6L3 -1.6L0 .6Z',lava,K,.8);glow(0,-1.4,5,lava)})});
    V('M-15 -4Q-17 -13 -7 -15.6Q0 -17 7 -15.6Q17 -13 15 -4Q13 8 7 10.4H-7Q-13 8 -15 -4Z',undefined,undefined,0,-3,20);
    two(()=>{V('M7 -14.6Q19 -17 20.6 -6Q20.4 3 12.6 3Q7 -3.6 7 -14.6Z','#dcb473','#6a4534',13,-6,13);L('M9.8 -12.4Q17.6 -13.6 18.2 -5.4',W,1.2,.55);D(14,-6,2.2,lava,K,1);glow(14,-6,4.6,lava)});
    ctx.globalAlpha=pu;L('M-9 -10L-5.6 -5L-8.4 -1L-4.4 5M8 -11L5 -6.4L8.6 -2L5.4 5M-2 -14L0 -9.6L-1.6 -6',lava,1.6);ctx.globalAlpha=1;
    O('M-1.4 -16.6L0 -21L1.4 -16.6L2 -6H-2Z','#d9503f',K,1.1);
    V('M-7.6 5Q-8.4 -4.4 0 -5.4Q8.4 -4.4 7.6 5L5.4 12Q0 15 -5.4 12Z','#e3bd80','#6a4534',0,4,12);
    O('M-1.4 -5.4H1.4L2.2 5L0 12.6L-2.2 5Z','#f0d6a2',K,.9);two(()=>{O('M2.6 5.4L7 3.6L6.4 7.4L2.8 7.6Z',K,null);glow(4.6,5.8,4.4,lava);O('M3.2 5.8L6.2 4.8L5.8 6.6L3.4 6.9Z',lava,null)});L('M3.4 10.6L4.8 8.8M-3.4 10.6L-4.8 8.8',K,1)
   },{lift:air*140,k:1+air*.35,flat:air>.05})
  },
  torre(e,x,y){
   const t=game.t,mad=e.hp<e.maxHp*.5;
   stage(e,x,y,'#a59fb4','#453d57',(H)=>{
    const {V,O,L,D,E,ball,limb,two,glow,at,lit}=H,m=mad?'#ff5ce0':'#8fb4ff',m2=mad?'#7a1d8a':'#3b3fa8';
    for(let i=0;i<4;i++)at(0,0,i*PI/2+PI/4,()=>{V('M-4 12H4L5.4 21Q0 24 -5.4 21Z','#8d86a0','#3a334b',0,17,8);O('M-1.4 17.4H1.4V21H-1.4Z',m,K,.7)});
    D(0,0,16.4,lit(0,0,17,'#8d86a0','#453d57'),K,1.7);
    for(let i=0;i<16;i++)at(0,0,i*T/16,()=>{if(i%2)V('M-2.6 13.4H2.6L3 18.2H-3Z','#c9c4d6','#6a627c',0,16,5,1.1);else L('M0 12.6V16',K,.8,.5)});
    D(0,0,12.6,lit(0,0,13,'#6d6683','#332c44'),K,1.2);for(let j=0;j<2;j++)for(let i=0;i<12;i++){const a=i*T/12+j*.26,r0=j?6.4:9.6;L(`M${cos(a)*r0} ${sin(a)*r0}L${cos(a)*(r0+3)} ${sin(a)*(r0+3)}`,K,.7,.5)}D(0,0,9.6,null,K,.7);
    lighter(()=>{for(let i=0;i<8;i++){const a=i*T/8-t*.5,o=.45+.45*sin(t*3+i*1.6);ctx.globalAlpha=o;at(cos(a)*11,sin(a)*11,a,()=>O(['M-1 -1L1 0L-1 1','M-1 0L0 -1.2L1 0L0 1.2Z','M-1 -1H1M0 -1V1.2','M-1 1L0 -1L1 1'][i%4],null,m,.8))}})
   },{ang:PI/2,sh:1.25});
   stage(e,x,y,'#8f93b8','#2e2b4c',(H)=>{
    const {V,O,L,D,E,ball,glow,at,lit}=H,m=mad?'#ff5ce0':'#8fb4ff',m2=mad?'#8a1f9a':'#3b3fc0',n=mad?4:3;
    for(let k=0;k<n;k++)at(0,0,k*T/n,()=>{ctx.fillStyle='rgba(5,3,12,.4)';ctx.fillRect(-2,3,6.6,15);V('M-3.4 3H3.4L2.8 14.4H-2.8Z','#9a9ec4','#35315a',0,9,8);O('M-3.6 6H3.6V7.8H-3.6ZM-3.3 10.4H3.3V12H-3.3Z',Y,K,.7);V('M-3.8 14H3.8V17.6H-3.8Z','#c9c4d6','#4a4468',0,16,5);O('M-2.2 16H2.2V17.6H-2.2Z',K,null);glow(0,18,5.4,m)});
    D(0,0,7,lit(0,0,7.4,'#b9bde0','#35315a'),K,1.3)
   },{ang:(e.spin||0)+PI/2,flat:true});
   stage(e,x,y,'#ffffff','#8fb4ff',(H)=>{
    const {O,L,D,E,glow,lit}=H,m=mad?'#ff5ce0':'#8fb4ff',m2=mad?'#a01fb0':'#3b56d8',s=.9+.1*sin(t*8);
    ctx.scale(s,s);glow(0,0,13,m);
    O('M0 7L-5 3.4L-5 -3.4L0 -7L5 -3.4L5 3.4Z',lit(0,1,7.4,m,m2),K,1.2);O('M0 7L-5 3.4L0 0ZM0 0L5 3.4L5 -3.4Z','#ffffff55',null);O('M0 0L-5 -3.4L0 -7Z','#00000022',null);L('M0 7V-7M-5 3.4L5 -3.4M5 3.4L-5 -3.4','#ffffff',.6,.6);
    O('M-3.6 1.4Q0 -2 3.6 1.4Q0 5 -3.6 1.4Z','#fff',K,.7);E(0,1.8,.8,1.8,K,null)
   },{flat:true})
  },
  dragon(e,x,y){
   stage(e,x,y,'#e84f32','#6d1226',(H,t,mad)=>{
    const {V,O,L,D,E,ball,limb,two,glow,at,lit}=H,f=.5+.5*sin(t*6),br=e.breath>0,w=26+9*f,u0=9-13*f;
    tail(u=>[sin(t*2.6+u*3.4)*7*u,-13-u*25],13,5,1.2,'#d8432c','#b52e28',H);{const X=sin(t*2.6+3.4)*7;at(X,-39,sin(t*2.6+3.4)*.5,()=>V('M-1.4 2L-5.4 -3L0 -9L5.4 -3L1.4 2Z','#ffb03b','#b52e28',0,-3,7,1))}
    two(()=>{const d=`M4 5Q${w*.45} ${15+u0*.5} ${w} ${13+u0}Q${w*.98} ${4+u0*.7} ${w*.84} ${-4+u0*.5}Q${w*.7} ${1+u0*.3} ${w*.62} ${-12+u0*.2}Q${w*.44} -3 ${w*.34} -14Q${w*.2} -6 4 -9Z`,p=new Path2D(d);
     ctx.fillStyle=lit(4,0,w,'#ff9a4a','#6d1226');ctx.fill(p);ctx.strokeStyle=K;ctx.lineWidth=1.6;ctx.stroke(p);
     const bone=`M4 4Q${w*.45} ${15+u0*.5} ${w} ${13+u0}M${w*.3} ${8.4+u0*.3}Q${w*.62} ${6+u0*.4} ${w*.84} ${-4+u0*.5}M${w*.26} ${6+u0*.2}Q${w*.5} 0 ${w*.62} ${-12+u0*.2}M${w*.2} ${5}Q${w*.32} -4 ${w*.34} -14`;L(bone,K,3.4);L(bone,'#d8432c',1.9);at(w,13+u0,-.7,()=>O('M-1.4 0L0 5L1.4 0Z',W,K,.8))});
    two(k=>{limb([7,-7,12.6,-11],4.4,'#c93a2a');O(`M10.6 -12L11 -16L12.6 -12.6L14 -16L14.6 -12Z`,W,K,.7)});
    V('M-8.6 4Q-11 -8 0 -15Q11 -8 8.6 4Q6 11 0 12Q-6 11 -8.6 4Z',undefined,undefined,0,-2,16);
    ctx.save();ctx.globalAlpha=.4;for(let j=0;j<4;j++)for(let i=-2;i<=2;i++)O(`M${i*3.2+j%2*1.6-1.4} ${4-j*4}q1.4 -2 2.8 0`,null,'#4a0c1c',.9);ctx.restore();
    for(let k=0;k<6;k++)O(`M-1.9 ${7-k*4}L0 ${1.6-k*4}L1.9 ${7-k*4}Z`,mad?'#ff7a2a':Y,K,.9);
    V('M-4.6 8H4.6L4 16H-4Z','#d8432c','#7a1826',0,11,8);
    two(()=>{V('M3.4 14Q9.6 11 9.4 2.4Q4 6 1.6 11.6Z','#ffe9bd','#b5803f',7,8,8,1.1);O('M6 17L10.6 14.6L7 20Z','#b52e28',K,.9)});
    if(br)glow(0,31,17+3*sin(t*40),'#ff9a2a');
    V('M-6.4 15.6Q-6 10.4 0 10Q6 10.4 6.4 15.6Q5 23 3.4 27.4Q0 29 -3.4 27.4Q-5 23 -6.4 15.6Z',undefined,undefined,0,18,11);
    if(br){O('M-3 24Q0 21 3 24L3 28Q0 30 -3 28Z','#fff0a0',K,1);two(()=>fang(H,2.4,26.4))}
    two(()=>{E(1.6,26-(br?2.6:0),.7,1.1,K,null);O('M1.6 19.4L5.4 16.4L5.2 20L2.6 21Z',Y,K,.9);E(3.8,18.8,.5,1.2,K,null,1,.4);L('M1.2 17.8L6 14.4',K,1.5)});L('M0 11V22','#ffb03b',1.1,.7)
   },{k:.86})
  },
  rey(e,x,y){
   const ap=e.appear>0?e.appear/1.2:0,t=game.t;
   if(ap>0){ctx.save();ctx.globalCompositeOperation='lighter';Pulido.stamp('glow','#a855f7',x,y,e.r*(2.4-ap*.6),ap*.9);ctx.globalAlpha=ap;ctx.strokeStyle='#d8b4fe';ctx.lineWidth=4;ctx.beginPath();for(let i=0;i<=12;i++){const a=i*T*5/12+t*2;ctx.lineTo(x+cos(a)*e.r*1.7,y+sin(a)*e.r*1.7)}ctx.stroke();ctx.restore()}
   stage(e,x,y,'#7b46c9','#1f1040',(H,t,mad)=>{
    const {V,O,L,D,E,ball,limb,two,glow,at,lit}=H,h=i=>sin(t*3+i*1.3)*1.6;
    for(let k=0;k<6;k++){const a=t*1.3+k*T/6;for(let j=4;j>=0;j--)lighter(()=>Pulido.stamp('glow',mad?'#ff5c8a':'#a855f7',cos(a-j*.13)*22,sin(a-j*.13)*22,(3.8-j*.6),.8-j*.15));at(cos(a)*22,sin(a)*22,a,()=>{D(0,0,2,W,K,.7);D(-.7,.5,.6,K,null);D(.8,.5,.6,K,null)})}
    const c=`M-13 4Q-18 -8 -14 ${-18+h(0)}L-10 ${-14+h(1)}L-7 ${-24+h(2)}L-3 ${-17+h(3)}L0 ${-27+h(4)}L3 ${-17+h(5)}L7 ${-24+h(6)}L10 ${-14+h(7)}L14 ${-18+h(8)}Q18 -8 13 4Z`,p=new Path2D(c);ctx.fillStyle=lit(0,-6,22,'#a3264f','#3a0a2c');ctx.fill(p);ctx.strokeStyle=K;ctx.lineWidth=1.6;ctx.stroke(p);L(`M-7 -2Q-9 -11 -7 ${-20+h(2)}M0 -3V${-22+h(4)}M7 -2Q9 -11 7 ${-20+h(6)}`,'#5c1238',1.4,.8);
    V('M-13 1Q-15 -8 -6 -10H6Q15 -8 13 1Q11 8 5 9.4H-5Q-11 8 -13 1Z',undefined,undefined,0,-2,17);
    for(let i=0;i<13;i++){const a=PI*(-.12+i*1.24/12);D(cos(a)*11.4,1-sin(a)*8.6,2.9,'#fff6e8',K,.8);if(i%2)D(cos(a)*11.4,1-sin(a)*8.6,.8,K,null)}
    two(k=>{limb([11,1,15,8+sin(t*3+k)],3,'#e8d9bd');D(15,9+sin(t*3+k),2.4,'#f4ead4',K,1)});
    at(15,9+sin(t*3+1),-.1,()=>{limb([0,-10,0,9],2,'#e8b43a');for(let i=0;i<3;i++)at(0,12,i*T/3,()=>O('M-1.4 1Q-3.6 4 0 6Q3.6 4 1.4 1Z','#e8b43a',K,.8));glow(0,12,8,'#c25bff');D(0,12,2.6,'#e0a8ff',K,.9)});
    V('M-7.4 4Q-8 -4 0 -5Q8 -4 7.4 4L5.4 8.6L4 14H-4L-5.4 8.6Z','#fff8ea','#b9a894',0,3,11);
    two(()=>{O('M1.2 5Q6.6 1.6 6.6 5.6Q5.8 9 3 8.4Q1.4 7.4 1.2 5Z',K,null);glow(3.9,6,5.4,mad?'#ff3b5c':'#c25bff');D(3.9,6.2,1.3,mad?'#ffc0c8':'#f1d0ff',null)});O('M-1.1 10L0 8L1.1 10Z',K,null);L('M-2.6 11.4V14M-.9 11.4V14M.9 11.4V14M2.6 11.4V14',K,.8);L('M5 -1L3.4 1.6L5 3',K,.7,.7);
    O('M-7.4 1Q-9.6 -5 -7 -9.4L-4.4 -5.6L-2.8 -11.4L0 -6.6L2.8 -11.4L4.4 -5.6L7 -9.4Q9.6 -5 7.4 1Q0 -3.4 -7.4 1Z',lit(0,-4,10,'#ffd95a','#a8641a'),K,1.2);D(0,-3.4,1.5,'#ff3b6b',K,.7);two(()=>D(4.6,-2,1,'#6ff2ff',K,.6))
   })
  },
  gusano(e,x,y){
   const t=game.t,r=e.r;
   if(e.wst==='under'||e.wst==='warn'){   // tierra que se levanta y se agrieta por donde pasa
    const H=Horda.kit(ctx,'#a86a34','#4a2715',0,1),look=e.look||0;ctx.save();ctx.translate(x,y);ctx.lineJoin='round';
    ctx.fillStyle='rgba(8,4,8,.4)';ctx.beginPath();ctx.ellipse(4,r*.34,r*1.15,r*.72,0,0,T);ctx.fill();
    ctx.rotate(look);for(let j=5;j>=1;j--){const w=r*(.62-.07*j);ctx.fillStyle='#3c2013';ctx.globalAlpha=.75-.11*j;ctx.beginPath();ctx.ellipse(-j*r*.5,sin(t*5+j)*4,r*.42,w,0,0,T);ctx.fill()}ctx.globalAlpha=1;
    for(let k=0;k<13;k++){const a=k*T/13+.2,q=r*(.68+.09*sin(t*11+k*1.9)),z=r*(.24+.1*sd(k));H.at(cos(a)*q,sin(a)*q*.92,a+k,()=>H.V(`M${-z} ${-z*.4}L${-z*.2} ${-z}L${z*.9} ${-z*.5}L${z} ${z*.5}L${z*.1} ${z}L${-z*.8} ${z*.6}Z`,k%2?'#b57a42':'#8f5a30','#43230f',0,0,z*1.4,2))}
    H.ball(0,0,r*.5,'#c2884e','#5a3218',2.4);for(let i=0;i<5;i++)H.at(0,0,i*T/5+.4,()=>H.O(`M0 ${r*.06}L${r*.05} ${r*.2}L${-r*.03} ${r*.3}L${r*.04} ${r*.46}`,null,'#2c140a',2.6));ctx.restore();return
   }
   for(let k=6;k>=1;k--){
    const a=(e.look||0)+PI,b=sin(t*4-k*.9)*k*2.2,sx=x+cos(a)*r*.72*k-sin(a)*b,sy=y+sin(a)*r*.72*k+cos(a)*b,q=r*(1-k*.09);
    ctx.fillStyle='rgba(6,3,14,.34)';ctx.beginPath();ctx.ellipse(sx+6,sy+q*.45,q*1.1,q*.75,0,0,T);ctx.fill();
    ctx.save();ctx.translate(sx,sy);ctx.rotate((e.look||0)-PI/2+sin(t*4-k*.9)*.16);ctx.scale(q/16,q/16);ctx.lineJoin='round';const H=Horda.kit(ctx,k%2?'#dca45c':'#c48645','#5c2f1c',Pulido.flash(e),1*.8);
    H.two(()=>H.O('M12 -5L22 -11L15 4Z','#ffe9bd',K,1.4));H.ball(0,0,15.4,undefined,undefined,1.6);H.V('M-12 -6Q0 -14 12 -6Q13 3 9 8Q0 3 -9 8Q-13 3 -12 -6Z','#8f5a3a','#4a2420',0,-3,14,1.2);H.O('M-2.4 2L0 -9L2.4 2Z','#ffe9bd',K,1);H.L('M-8 -6Q0 -11 8 -6',W,1.2,.4);ctx.restore()
   }
   stage(e,x,y,'#e0a860','#6a3520',(H,t,mad)=>{
    const {V,O,L,D,E,two,glow,at,lit}=H,o=.5+.5*sin(t*3.4);
    H.ball(0,0,15.6);
    for(let k=0;k<6;k++)at(0,0,k*T/6+PI/6,()=>at(0,10.4,.0,()=>{ctx.scale(1,.86+.3*o);V('M-6.4 -1Q-5 7 0 13Q5 7 6.4 -1Q0 2.6 -6.4 -1Z','#c4623c','#5c1f22',0,4,9);O('M-1.2 6L0 13.6L1.2 6Z',W,K,.8);L('M-3.4 1.6Q0 3.4 3.4 1.6','#ffb98a',.9,.7)}));
    D(0,0,11.6,lit(0,0,12,'#7a1626','#2a0710'),K,1.4);
    for(let j=0;j<3;j++){const R0=11-j*3.1,n=15-j*3;for(let k=0;k<n;k++)at(0,0,k*T/n+t*(j%2?-.7:.5),()=>O(`M-1.2 ${R0}L0 ${R0-3.4-.6*o}L1.2 ${R0}Z`,j?'#ffe2ad':W,K,.55))}
    D(0,0,3,K,null);glow(0,0,8,mad?'#ff4a2a':'#ff8a3a')
   },{flat:true})
  },
  glaciar(e,x,y){
   stage(e,x,y,'#bdeeff','#1d5a94',(H,t,mad)=>{
    const {V,O,L,D,E,ball,limb,two,glow,at,lit}=H,s=sin(t*2.6),core=mad?'#ff7ad0':'#49f0ff',q=.6+.4*sin(t*4);
    glow(0,0,27,'#3fb9ff');
    const sh=(x,y,a,l,w)=>at(x,y,a,()=>{V(`M${-w} 0L${-w*.5} ${l*.6}L0 ${l}L${w*.6} ${l*.62}L${w} 0Z`,'#e9fbff','#3f9be0',0,l*.3,l*.8,1.1);O(`M0 0L0 ${l}L${w*.6} ${l*.62}L${w} 0Z`,'#1d5a9455',null)});
    for(let i=0;i<7;i++){const a=PI+(i-3)*.42;sh(-sin(a)*9,cos(a)*9,a,14+3*(3-abs(i-3)),3.4)}
    two(k=>{const z=s*k*2.2;limb([13,-2,18.6,4+z],7.4,lit(16,0,10,'#a8e3ff','#1d5a94'));at(19,9+z,.1*k,()=>{V('M-6.4 -5L1 -7.4L7 -3.4L7.4 3.4L2 7.6L-5.4 6Z',undefined,undefined,0,0,10);O('M1 -7.4L2.4 0L7.4 3.4L7 -3.4ZM2.4 0L-5.4 6L2 7.6Z','#ffffff44',null);sh(3.6,5.4,-.2,6.4,1.8);sh(-1.6,6,.1,6.8,1.8)})});
    V('M-14.6 -3L-10 -13.4L0 -16L10 -13.4L14.6 -3L10.6 8L0 11.6L-10.6 8Z',undefined,undefined,0,-2,19);
    O('M-14.6 -3L-10 -13.4L-5 -5ZM0 -16L5 -5L10 -13.4ZM10.6 8L5 -5L14.6 -3Z','#ffffff55',null);O('M-10.6 8L-5 -5L0 11.6Z','#1d5a9440',null);L('M-14.6 -3L-5 -5L-10 -13.4M-5 -5L0 -16L5 -5L10 -13.4M5 -5L14.6 -3M10.6 8L5 -5M-10.6 8L-5 -5','#ffffff',.8,.65);
    two(()=>{V('M8 -12L19 -13.4L21 -3L14 2.4L8.6 -3Z','#dff7ff','#3f8fd0',14,-6,11);O('M19 -13.4L14 -6L21 -3Z','#ffffff66',null);sh(16.4,-11,-2.5,9,2.4)});
    ctx.globalAlpha=q;glow(0,-4,9,core);ctx.globalAlpha=1;O('M0 -8.4L3.4 -4L0 .6L-3.4 -4Z',core,K,1);O('M0 -8.4L0 .6L-3.4 -4Z','#ffffffaa',null);
    V('M-6.6 3L-3.4 -1H3.4L6.6 3L5.4 10L0 14L-5.4 10Z','#e4f9ff','#3f8fd0',0,5,10);O('M0 -1L0 14L5.4 10L6.6 3L3.4 -1Z','#1d5a9430',null);
    two(()=>{O('M1.4 6.4L5.8 4L5.2 7.8L2 8.4Z','#06233f',null);glow(3.8,6.6,4.4,core);O('M2.2 6.8L5 5.4L4.6 7.2Z',core,null)});L('M-2.4 11L0 10L2.4 11','#06233f',1);
    for(let i=0;i<9;i++){const u=fr(t*.35+sd(i)),a=sd(i+4)*T;ctx.globalAlpha=sin(PI*u)*.6;Pulido.stamp('glow','#e4f9ff',cos(a)*(10+u*17),sin(a)*(10+u*17),2.4+u*4.4,sin(PI*u)*.35)}ctx.globalAlpha=1
   })
  }
 };
 const fang=(H,x,y)=>H.O(`M${x-1} ${y}L${x} ${y+3}L${x+1} ${y}Z`,W,K,.7);
 for(const k in art)NEW_BOSS_DRAW[k]=(e,x,y)=>{
  ctx.save();art[k](e,x,y);ctx.restore();
  if(e.dot){ctx.save();ctx.globalAlpha=.3;ctx.strokeStyle=e.dot.color;ctx.lineWidth=6;ctx.beginPath();ctx.arc(x,y,e.r+10,0,T);ctx.stroke();ctx.restore()}
 };
 return {art}
})();
