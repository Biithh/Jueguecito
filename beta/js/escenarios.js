'use strict';
// Capa del suelo de los tres escenarios, compartida con las miniaturas.
function sueloAtlas(g,i,t,left,top,width,height){
 const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 const dot=(color,x,y,r)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
 const arc=(color,x,y,r,w)=>{g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()};
 const visible=(x,y,r)=>x+r>left&&y+r>top&&x-r<left+width&&y-r<top+height;
 g.save();const fijo=sueloParte===1,vivo=sueloParte===2;
 if(i===4){
  const bands=['#6c63ff','#458cef','#3bddcc','#fddc66','#ff8297','#d579ed'];
  if(!fijo)for(let x=0;x<3200;x+=80)for(let y=0;y<3200;y+=80){
   if(!visible(x,y,105))continue;
   const r=Math.sin(7*x+y*1.2);dot('#cdeaffaa',x+35+25*r,y+36*Math.cos(y+x),1.6+Math.cos(r*6+t));
  }
  g.translate(1600,1600);g.rotate(-.53);
  for(let row=0;row<6;row++){
   const h=row*57-171,col=bands[row];
   if(!vivo){rect(col+'50',-2200,h,4400,56);rect(col+'cc',-2200,h,4400,2)}
   for(let x=-2200;x<2200;x+=90){if(!vivo)rect('#13133766',x,h,4,56);if(!fijo)rect(col+'66',x+(t*60)%90,h+24,22,3)}
  }
  if(!vivo)for(const sign of [-1,1]){
   rect('#fce9bba8',-2100,sign*181,4200,4);
   for(let j=-11;j<=11;j++){
    const x=185*j,y=sign*204;g.save();g.translate(x,y);g.rotate(Math.PI/4);rect('#614487',-15,-15,30,30);rect('#9bfbf5',-9,-9,18,18);rect('#fff',-5,-5,10,10);g.restore()
   }
  }
 }else if(i===5){
  if(!vivo)for(let x=0;x<3200;x+=160)for(let y=0;y<3200;y+=160){
   if(!visible(x,y,190))continue;
   rect('#10182155',x,y,158,158);rect('#aa906b55',x,y,157,2);
   for(const z of [8,148])dot('#a7a78e77',x+z,y+10,3);
  }
  for(let y=0;y<=3200;y+=640){
   if(!vivo)for(const d of [-185,175]){rect('#051921',0,y+d-5,3200,20);rect('#9c6132',0,y+d,3200,11);rect('#edb679',0,y+d+2,3200,2);
    for(let x=0;x<3200;x+=80)rect('#604535',x,y+d-3,6,16)}
   for(let x=0;x<=3200;x+=640){
    if(!visible(x,y,156))continue;
    g.save();g.translate(x,y);
    if(!vivo){arc('#081824',0,0,132,34);arc('#9b613a',0,0,131,24);arc('#fbd088',0,0,142,3);arc('#c7935e',0,0,119,4);
    for(let j=0;j<20;j++){g.rotate(TAU/20);dot('#533621',0,132,6);dot('#ffe7ad',0,131,3)}}
    g.beginPath();g.arc(0,0,116,0,TAU);g.clip();
    if(!vivo){const l=g.createLinearGradient(0,-120,0,120);l.addColorStop(0,'#1dbecf');l.addColorStop(1,'#031330');rect(l,-120,-120,240,240)}
    if(!fijo)for(let j=0;j<13;j++){
     let xx=((j*77+t*26)%330)-170,yy=68*Math.sin(j*23)+12*Math.cos(j+t);
     rect('#0a334e',xx,yy,22,9);rect('#0a334e',xx-5,yy-3,6,15);rect('#92feff',xx+17,yy+2,3,2);
     arc('#b5efff88',98*Math.sin(j*9),120-(j*41+t*34)%250,3+j%5,1.3);
    }
    g.restore()
   }
  }
 }else if(i===6&&!vivo){
  for(let y=0;y<3200;y+=24){
   const x=1600+230*Math.sin((y-1600)/244);
   if(!visible(x,y,220))continue;
   rect('#69482d',x-133,y,266,25);
   for(let j=-3;j<=2;j++){
    const xx=x+j*40+(y%48?9:-9);rect((j+y/24)%3?'#d29937':'#eab445',xx,y,38,22);rect('#ffdb79',xx,y,37,3)
   }
  }
  for(let x=100;x<3200;x+=400)for(let y=100;y<3200;y+=360){
   if(!visible(x,y,100)||Math.abs(x-1600-230*Math.sin((y-1600)/244))<230)continue;
   for(let j=0;j<18;j++){
    const xx=x+68*Math.cos(j*2.7),yy=y+49*Math.sin(j*8);dot('#186f53',xx+4,yy+6,10);dot(j%2?'#e6535f':'#ffc469',xx,yy,6);dot('#581a34',xx,yy,2)
   }
   for(let j=-1;j<2;j++){const h=j?54:95,xx=x+j*25;
    rect('#062c33',xx-12,y-h,25,h+4);rect('#199b77',xx-10,y-h,20,h);rect('#63dfae',xx-10,y-h,5,h);
    g.fillStyle='#8ff8cd';g.beginPath();g.moveTo(xx-12,y-h);g.lineTo(xx,y-h-23);g.lineTo(xx+12,y-h);g.fill();
    for(let n=10;n<h;n+=15)rect('#ffec91',xx,y-h+n,5,8)
   }
  }
 }
 g.restore()
}
