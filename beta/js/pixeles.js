'use strict';
// Sprites en una cuadrícula de 56 × 56. Los colores y formas se almacenan en código.
const PixelAtlas=(()=>{
 const cache=[];
 function build(n,tint){
 const c=document.createElement('canvas');c.width=c.height=56;
 const g=c.getContext('2d'),grid=Array.from({length:56},()=>[]);
 const k='#100e22',w='#fff9e3',a='#ffca55',b='#b16628',s='#a1bedb',e='#456181',u='#ffe795',red='#ee3b52',v='#462144',d='#233353',f='#78f5fa';
 const rect=(col,x,y,l,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+l;i++)if(grid[j]&&i>=0&&i<56)grid[j][i]=col};
 const oval=(col,x,y,r,h=r)=>{for(let j=-h;j<=h;j++){const l=Math.round(r*Math.sqrt(1-j*j/(h*h)));rect(col,x-l,y+j,l*2+1,1)}};
 function shape(col,...p){for(let j=0;j<56;j++){let xs=[];for(let i=0;i<p.length;i+=2){const m=(i+2)%p.length;if((p[i+1]>j)!=(p[m+1]>j))xs.push(Math.round(p[i]+(j-p[i+1])*(p[m]-p[i])/(p[m+1]-p[i+1])))}
 xs.sort((a,b)=>a-b);for(let i=0;i<xs.length;i+=2)rect(col,xs[i],j,xs[i+1]-xs[i]+1,1)}}
 const gem=(col,x,y,r)=>{shape(col,x,y-r,x+r,y,x,y+r+1,x-r,y);rect(w,x-1,y-1,2,2)};
 const hair=['#703229','#268899','#483279','#76503d',d,k,s,'#ea8228','#b5582c',s,'#7b3920',e,k,k,'#663331',d,w,'#88229b','#da562c','#9b1734','#914334',e,b,'#af4c20'][n];
 const coat=['#deeaf0','#119aa1','#59298a','#418262',d,'#17506e',e,'#944341','#254c9c','#5b3eaf','#287645',s,'#971b39','#4c5646','#986037','#184674',red,'#ad3bb3','#256f62',red,'#5d9cdb',s,'#40878a','#e47a23'][n];
 const skin=({1:'#acdcd3',2:'#b3a5ea',4:'#694735',5:'#263149',12:'#efe4f7',13:'#bed289',15:'#b47148',16:w,17:'#dc7ae6',21:'#c7e0ef',22:'#f5c070',23:'#ffb547'})[n]||'#ffcb97';
 const crown=(col=a)=>{shape(b,12,10,20,16,27,6,36,16,44,10,41,23,15,23);shape(col,12,9,20,15,27,5,36,15,44,9,40,20,16,20);rect(u,16,18,24,2);gem(red,27,15,3)};
 const beard=(col,len)=>{shape(col,15,29,21,34,27,32,34,34,41,29,39,39,34,39,29,len,23,42,18,40);shape(w,21,34,26,32,32,34,36,35,28,35,24,37,18,36);rect(k,26,36,5,1)};
 const heart=(x,y)=>{oval(red,x-2,y,2);oval(red,x+2,y,2);shape(red,x-4,y,x+4,y,x,y+6);rect(w,x-3,y-1,2,1)};
 // Silueta, botas, capa y túnica.
 if([0,1,2,3,6,7,8,9,12,19].includes(n))shape(n===0||n===8||n===12?'#992040':coat,17,30,39,30,49,50,40,48,36,51,14,49,6,51);
 if(n===23)oval(hair,28,27,21,19);
 if(n===0){oval('#af1436',26,13,16,11);oval(red,23,12,13,9);rect('#ff8c56',16,5,8,2);rect('#b82043',9,11,8,11)}
 if(n===12)shape(red,6,26,28,32,50,26,39,42,16,42);
 for(const x of [18,31]){rect(k,x,45,8,8);rect(n===20?s:hair,x,49,7,3);rect(n===20?w:coat,x,49,4,1)}
 rect(k,16,32,24,16);rect(coat,17,33,22,14);rect(d,18,44,20,3);rect(a,26,44,5,3);
 shape(tint,18,34,27,39,38,34,28,43);gem(a,28,40,3);
 for(const x of [13,42]){oval(k,x,39,5,6);oval(coat,x,38,4,5);oval(tint,x-1,36,3,2);oval(skin,x,42,3)}
 if([0,3,7,19,20].includes(n)){oval(hair,27,27,16,14);for(const x of [13,41]){rect(hair,x,25,4,15);rect(b,x,35,4,2)}}
 oval(hair,27,23,15,14);rect(hair,13,20,29,11);oval(skin,27,26,12,10);rect(skin,16,21,23,10);
 for(const x of [19,31]){
 rect(k,x,24,5,6);rect([2,4,5,17].includes(n)?tint:w,x,24,3,2);
 rect([1,2,3,5,6,8,9,12,13,15,17].includes(n)?tint:'#925344',x+1,28,3,2);
 rect(n===16||n===17?red:hair,x-1,22,7,2);
 }
 rect(k,25,32,5,1);
 switch(n){
 case 0:
 oval(a,28,18,15,9);rect(b,13,19,30,4);rect(u,16,17,24,3);rect(w,18,14,8,2);gem('#1199b2',27,18,4);
 for(const x of [13,38])shape(a,x,21,x+4,21,x+4,36,x,32);
 rect(b,47,14,2,37);shape(u,48,4,52,15,48,18,44,15);rect(w,47,10,1,6);
 oval(b,11,39,9);oval(a,11,38,9);oval('#994638',11,38,7);gem(u,11,38,5);break;
 case 1:beard('#50c7c7',47);crown();rect(a,47,16,2,36);rect(a,43,17,10,3);for(let x=43;x<=53;x+=5){rect(a,x,9,2,10);gem(w,x,9,2)}break;
 case 2:beard(hair,44);for(let x=13;x<44;x+=6){shape('#9655fe',x,20,x+1,7+x%5,x+6,19);shape('#dab4ff',x,19,x+1,13,x+4,19)}rect(k,12,19,31,3);gem(tint,27,20,3);oval('#9655fe',45,37,6);gem(w,45,36,4);break;
 case 3:oval('#499464',26,16,16,7);rect('#bff297',15,18,24,3);oval(w,27,13,6);oval('#499464',29,11,5);oval(b,45,32,8,18);oval(k,43,32,7,16);rect(u,44,16,1,32);rect(w,38,32,14,1);break;
 case 4:oval(b,28,11,10);oval(a,28,10,9);oval('#ff7333',28,10,6);gem(u,28,10,4);oval(s,27,26,13,9);rect(k,15,23,25,6);for(const x of [18,31])rect(u,x,24,6,3);shape(a,22,28,32,28,27,38);for(const x of [10,40])for(let y=18;y<39;y+=4)rect(a,x,y,5,2);break;
 case 5:
 for(const x of [12,35]){shape(hair,x,23,x,6,x+10,16,x+9,21);shape(n===5?a:'#ffaddd',x+2,18,x+2,11,x+7,17)}
 for(const x of [18,30]){rect(k,x,23,8,6);rect(n===5?f:u,x+1,24,6,4);rect(k,x+3,24,2,4)}
 rect(k,26,29,3,2);
 if(n===5){rect(a,15,18,26,2);gem(a,27,19,4);rect(a,19,37,17,3);gem(f,27,39,3)}
 else{shape(k,16,30,27,32,39,30,34,36,22,36);rect(w,21,32,13,3);for(let x=22;x<34;x+=3)rect(v,x,32,1,3);for(let y=35;y<48;y+=5)rect('#7428aa',44,y,7,3)}
 break;
 case 6:beard(s,49);oval(e,27,16,15,8);rect(s,13,17,29,4);gem(u,27,16,4);for(let j=0;j<4;j++){rect(w,5+j*2,7+j*3,3+j*2,6);rect(w,48-j*4,7+j*3,3+j*2,6)}rect(k,30,23,8,7);shape(k,33,24,41,20,41,23,33,27);break;
 case 7:crown();for(const x of [12,39])for(let y=23;y<41;y+=4)oval(a,x+(y%3),y,3);gem('#ff8743',28,40,5);break;
 }
 // Borde y dos valores de luz por cada superficie de color.
 for(let y=0;y<56;y++)for(let x=0;x<56;x++){
  const col=grid[y][x],top=grid[y-1]?.[x],left=grid[y][x-1],right=grid[y][x+1],bottom=grid[y+1]?.[x];
  if(!col&&!top&&!left&&!right&&!bottom)continue;
  g.fillStyle=col||k;g.fillRect(x,y,1,1);
  if(!col||col===k)continue;
  if(bottom!==col||right!==col||x>36&&y>16)g.fillStyle='#160d3b45';
  else if(top!==col||left!==col)g.fillStyle='#fff9d44f';else continue;
  g.fillRect(x,y,1,1)
 }
 return c
 }
 function paint(g,n,col,x,y,size){const c=cache[n]||=build(n,col);g.save();g.imageSmoothingEnabled=false;g.drawImage(c,x,y,size,size);g.restore()}
 return paint
})();
