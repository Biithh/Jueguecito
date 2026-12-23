'use strict';
// Capa de dibujo cenital. Solo cambia la cabeza. El motor mantiene el arma,
// los brazos, el movimiento, las transformaciones y el radio de cada ficha.
const Taller=(()=>{
 const ids='guerrero vegeta infinito boxeador shinobi elastico broly aventurero caballerito espina centella caos madeline huesos tinta cazadora recluta escopetera mago rockera escarcha sombra aracnido armadura'.split(' ');
 const paths=new Map();
 let original=false,alpha4=false;
 const k='#110e1b',w='#fffdf3',gold='#ffd145';
 function head({c,o,t,r}){
 if(original&&!alpha4||!ids.includes(c.id)||FIEL_TODO.has(c.id)||c.skin&&SKD[c.skin]?.c?.hero||o.hallu)return false;
 let view=Mirada.get(c,o);const id=c.id,g=ctx;
 g.save();g.rotate(-Math.PI/2);g.scale(r/16,r/16);g.lineJoin='round';g.lineCap='round';
 const pen=(color,line,size)=>{g.fillStyle=color||k;g.strokeStyle=line||k;g.lineWidth=size||1.1};
 function path(d,col,edge=k,l=1.1){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  const obj=view?view.path(d):paths.get(d);if(col)Estilo.llena(g,obj,col,d);pen(null,edge,l);if(edge)g.stroke(obj)
 }
 function oval(x,y,rx,ry,col,edge=k,l=1.1,angle=0){const q={ellipse(...a){this.a=a}},shape=view?view.oval(q,x,y,rx,ry,angle):null,[X,Y,U,V,A]=q.a||[x,y,rx,ry,angle];if(col){if(shape)Estilo.llena(g,shape,col);else Estilo.llenaOval(g,X,Y,U,V,A,col)}if(edge){pen(null,edge,l);if(shape)g.stroke(shape);else{g.beginPath();g.ellipse(X,Y,U,V,A,0,TAU);g.stroke()}}}
 const grad=(a,b)=>Estilo.tinta(a,b);
 const line=(d,col,l)=>path(d,null,col,l);
 function mirror(f){for(const sign of [1,-1]){g.save();g.scale(sign,1);f(sign);g.restore()}}
 const face=(a,b)=>Estilo.testa(id)===1?oval(0,0,16,16,grad(a,b),k,1.65):Estilo.cara(g,grad(a,b),id);
 const gleam=(col='#ffffff66')=>line('M-13 -6 Q-9 -14 -2 -14',col,1.25);
 const hair=(shape,a,b,light)=>{path(shape,grad(a,b),k,1.4);line('M-10 -7 L-14 -14 L-6 -10 M-5 -12 L-3 -17 L0 -10',light,.8)};
 function eyes(col,ink=k){
 if(o.soft){
  mirror(()=>{
  path('M2 6Q6 5 11 3.6Q11 10 5 9.5Q3 9 2 6Z',w,ink,.68);
  oval(6.2,7.2,1.65,2.15,col,ink,.4);oval(5.65,6.3,.62,.65,w,null);
  line(id==='recluta'?'M2 4Q7 1.6 11 3':'M2 5.2Q6 4.7 11 2.4',ink,1.28)
  });
  line('M-2 12Q0 13 2 12',k,.68);return
 }

 mirror(()=>{path('M1.7 6.5 L12 2.8 Q10 12 3.8 9.2Z',w,ink,.75);oval(5.5,view?7.5:7,1.8,2.4,col,ink,.52);oval(5,view?6.6:6.1,.56,.58,w,null);line('M1.4 6 L11.6 2.3',ink,1.3)});
 line('M-1.6 12.2 L1.6 12',k,.78)
 }
 if(['guerrero','vegeta','infinito','boxeador','shinobi','broly','rockera','madeline'].includes(id)){
 const bro=id==='broly',blue=id==='vegeta'&&(o.pl?.ssjBlue||o.pl?.breath?.pal==='blue'),ss=o.transform||o.pl?.breath?.pal==='gold',power=bro&&o.pl?.lssj>0;
 face(bro?'#ffc483':'#ffdfb6',bro?'#ba683e':'#f89867');
 if(id==='guerrero'||id==='vegeta'||bro){
 const hi=blue?'#c5fcff':ss?'#fff5b5':power?'#eeffb0':'#526185',mid=blue?'#48dfff':ss?gold:power?'#99fa43':'#25334f',lo=blue?'#2149c8':ss?'#e78212':power?'#3ea938':'#090921';
 if(id==='guerrero'){
 hair('M-14 7 L-23 4 L-15 -1 Q-21 -1 -26 -7 L-14 -9 Q-19 -15 -19 -20 Q-12 -20 -6 -15 Q-5 -23 2 -27 Q8 -23 8 -15 Q15 -19 20 -17 L15 -10 L25 -10 L17 -2 L23 2 L14 7 L11 -1 L8 3 L5 -4 Q2 3 -2 5 L-2 -3 L-10 2 L-10 -2Z',mid,lo,hi);
 path('M-3 -14 L2 -24 L2 -11 L-1 -6 M-21 -6 L-8 -7 L-12 -4 M11 -10 L18 -15 L13 -7',hi,null)
 }else if(id==='vegeta'){
 hair('M-14 7 L-19 -12 L-13 -8 L-15 -21 L-8 -15 L-7 -26 L-3 -22 L1 -30 L9 -17 L13 -23 L14 -9 L19 -14 L14 6 Q11 -8 0 3 Q-12 -8 -14 7Z',mid,lo,hi);
 path('M-1 -16 L1 -26 L4 -13 L1 -6 M9 -12 L12 -17 L11 -10',hi,null);
 }else{
 hair('M-14 8 L-23 4 L-17 0 L-26 -8 L-17 -9 L-19 -21 L-11 -15 L-8 -25 L-3 -19 L2 -28 L8 -17 L14 -21 L14 -12 L23 -14 L17 -5 L25 0 L16 3 L16 8 L9 1 L7 4 L4 -4 L-2 2 L-5 -4 L-10 3 L-11 -1Z',mid,lo,hi);
 line('M7 4 L10 12','#9d492d',1.25)
 }
 eyes(ss||blue?'#0de2ea':power?'#dcff9a':k);
 if(id==='vegeta'){path('M-13 3 L-1 6 L-3 10 L-11 11Z','#69ffaa9f','#237056',.7);line('M-10 6 H-6 M-9 8 H-7',w,.55)}
 }else if(id==='infinito'){
 hair('M-15 6 L-20 -2 L-16 -5 L-21 -12 L-13 -11 L-15 -18 L-9 -14 L-5 -23 L0 -18 L6 -24 L8 -15 L15 -18 L14 -10 L21 -12 L17 -5 L19 2 L14 6 L13 1 L7 5 L9 -2 L1 5 L1 0 L-5 5 L-4 -1 L-12 5Z','#fff','#acccf6','#fff');
 path('M-16 0 Q0 4 16 0 L14 9 Q0 12 -14 9Z',grad('#3c4461','#070a1b'));
 line('M-13 3 L2 5 L12 3 M-9 8 L0 7','#51597b',.7);
 path('M4 5 L14 3 L7 8Z','#54eaff','#1661c7',.5);oval(8,5.4,1.5,1.6,w,null);line('M-2 12 Q1 13 4 11',k,.9)
 }else if(id==='boxeador'){
 hair('M-14 7 L-18 2 L-15 -4 L-20 -10 L-13 -10 L-15 -17 L-8 -13 L-5 -20 L1 -16 L6 -21 L9 -14 L16 -16 L14 -10 L20 -7 L15 -4 L17 2 L13 7 L10 0 L6 3 L4 -2 L1 3 L-3 -2 L-7 2 L-10 0Z',o.curse?'#56324e':'#ffb9b1',o.curse?k:'#bf516a','#fff3');
 eyes(o.curse?'#ff365f':'#a25427');mirror(()=>line('M6 11 L9 10',k,.8));if(o.curse)line('M-3 1 L0 4 L3 1 M0 4 V8',k,1.1)
 }else if(id==='shinobi'){
 hair('M-15 7 L-19 -1 L-15 -5 L-22 -10 L-13 -10 L-16 -18 L-8 -14 L-5 -22 L1 -15 L6 -21 L9 -14 L18 -17 L15 -9 L22 -6 L16 -2 L16 5 L11 0 L-10 0Z','#fff376','#ef8c20','#fff4ba');
 path('M-16 -7 Q0 -10 16 -7 V2 Q0 0 -16 2Z','#212847');
 path('M-11 -6 Q0 -8 11 -6 V0 Q0 -2 -11 0Z',grad('#fff','#8999af'));
 line('M1 -3 C1 -1 -4 -2 -2 -4 Q0 -6 3 -6 M-2 -4 L-5 -2 H0',k,.84);
 eyes('#35a7ff');mirror(()=>line('M10 8 L14 7 M9 10 L13 10 M8 11 L11 13','#6e392d',.6))
 }else if(id==='rockera'){
 face('#ffdabe','#ea8c7c');path('M-16 5 Q-21 -7 -12 -13 L-14 -18 L-3 -15 L7 -20 L5 -16 Q23 -11 15 7 L10 -1 Q7 5 -4 5 L-2 -2 L-11 5Z',grad('#ff4ba2','#421642'));
 path('M-4 -12 L7 -15 L-1 -8 L4 -9 L-6 2 L-3 -6 L-8 -4Z',gold,null);
 mirror(()=>{oval(16,3,3,6,'#251935');line('M16 0 V5','#ff5ec4',1.7);path('M1 6 L13 4 L11 10 L4 11Z',grad('#933d89',k));line('M6 7 L9 6','#ff59b9')})
 }else{
 const blueHair=o.pl?.abCd>0,cl=o.bade?'#9b37dc':blueHair?'#36c1ff':'#fa4446';
 oval(-3,-16,11,8,cl,k,1.5);path('M-15 6 Q-21 -16 -3 -17 Q13 -20 16 -2 L15 7 L11 1 L6 4 L4 -3 Q-1 3 -12 4 L-14 9Z',grad(cl,o.bade?'#481392':blueHair?'#1643aa':'#a81642'));
 line('M-13 -5 Q-10 -14 -3 -13','#fffb',1.6);mirror(()=>oval(6,7,1.7,2.5,o.bade?'#ff2657':k));line('M-1 11 H2',k,.8)
 }
 }else if(id==='caballerito'||id==='espina'){
 const knight=id==='caballerito';
 face(w,'#abb8d9');
 mirror(()=>{
 path(knight?'M4 -13 Q10 -17 10 -24 L8 -29 L13 -26 Q19 -20 14 -6 L12 0 L7 -4Z':'M7 -12 Q13 -19 12 -32 Q20 -17 14 2 L8 1Z',grad(w,'#bcc8e5'),k,1.25);
 path('M6 -11 Q9 -10 13 -15 L12 -6 L7 -4Z','#d4e0ff',null);
 oval(6.7,4.7,knight?4.1:2.6,knight?5.7:6.4,k,null,0,knight?.2:-.38)
 });
 path('M-12 -6 Q0 -13 12 -6 L11 -2 Q0 -6 -10 1Z','#fff9',null);
 if(!knight)line('M-10 13 Q0 19 10 13','#ff3c4d',1.8)
 }else if(id==='centella'||id==='caos'){
 const red=id==='caos',col=red?'#222037':'#1767ff',lo=red?'#080717':'#112096';
 mirror(()=>{path('M8 -10 L16 -20 L16 -10 L23 -4 L16 -3 L20 6 L10 4Z',col);path('M10 -10 L15 -17 L15 -8Z',red?'#ff2348':'#ffc396')});
 face(col,lo);
 path('M-9 -12 L-13 -21 L-4 -17 L2 -23 L8 -15 L15 -16 L8 -10',grad(col,lo),null);
 if(red)path('M-3 -16 L1 -21 L3 -16 L1 0Z','#ff264a',null);
 oval(0,9,12,6,'#ffd198',null);mirror(()=>{path('M0 5 Q7 -7 12 -2 Q17 9 2 9Z',w,k,.8);oval(5,5,1.95,3.8,red?'#f91345':'#00a46a',k,.5);oval(5,3.7,.64,1,w,null)});
 oval(0,9,3,2,k,null);line('M2 12 Q6 13 8 10',k,.75);gleam()
 }else if(id==='aracnido'){
 face('#ff4948','#a3002b');mirror(()=>{const save=view;view=null;g.save();if(save){g.translate(0,4);g.scale(.93,.73)}for(let n=0;n<5;n++){g.save();g.rotate(n*.68);line('M0 0 L0 -16',k,.6);for(let y of [5,10,14]){g.save();g.translate(0,-y);g.scale(y/15,y/15);line('M0 0 Q4 4 9 3.5',k,.9);g.restore()}g.restore()}
 g.restore();view=save;path('M1 7 Q6 1 13 -2 Q14 14 5 12Z',grad('#fff','#b7edff'),k,1.9)});gleam()
 }else if(id==='sombra'){
 face('#384679','#080a18');mirror(()=>{path('M6 -12 L17 -24 L16 4 L13 11 L5 10Z',grad('#273758','#090c1d'));path('M2 4 L14 1 L10 7 L5 7Z',w,k,.8);line('M6 1 L13 -3','#68738e',.86)});
 path('M-9 10 L0 8 L9 10 L6 15 H-6Z','#e8af83');line('M-4 12 H4',k,.8);path('M-3 -7 L0 -12 L1 8 L-3 6Z','#4a577b',null)
 }else if(id==='escarcha'){
 face('#c9fcff','#1389cd');mirror(()=>{path('M1 -3 L5 -19 L9 -11 L19 -16 L14 -5 L21 -4 L10 2Z',grad(w,'#64cdf5'),'#1f6299');line('M5 -4 L13 -10',w,1);path('M2 6 L12 3 L9 9 H4Z','#133457');oval(6,6,1.2,2,w,null)});
 path('M-4 -7 L0 -23 L5 -7 L0 2Z','#56e4ff','#236da2');line('M0 -17 V-5',w,1.4);path('M-6 11 L0 9 L6 11 L0 16Z','#123d72')
 }else if(id==='huesos'){
 face('#fff','#c8d6ed');mirror(sign=>{oval(7,3,4.7,5.1,k,null);oval(7,3,sign===1?2.8:1.2,sign===1?3.2:1.3,sign===1?'#00ddff':w,null);if(sign===1)oval(7,3,1.3,2,w,null)});
 path('M-9 9 Q0 12 9 9 Q2 17 -9 9Z',w);line('M-4 10 V12 M0 10 V13 M4 10 V12',k,.6);gleam()
 }else if(id==='aventurero'){
 mirror(()=>oval(11,-12,4,8,w,k,1.1));face(w,'#bddff6');oval(0,3,12.5,9.5,'#ffcb9d','#ac8276',.8);mirror(()=>oval(6,2,1.25,1.6,k,null));path('M-3 5 Q0 7 3 5 Q1 12 -3 5Z','#d43554');gleam()
 }else if(id==='elastico'){
 face('#ffdaaf','#e69c5c');oval(0,-6,19,12,'#ffc038','#734125',1.5);oval(0,-10,14,10,'#ed3845','#532439',1);oval(0,-13,13,9,grad('#fff487','#ed9c1c'),'#7d4921');for(let j=-10;j<=10;j+=4){line('M'+(j-1)+' -2 L'+j+' 0','#905728',.8)}mirror(()=>oval(6,8,1.5,1.9,k,null));line('M-4 11 Q0 16 5 11 M8 10 L12 8',k,1)
 }else if(id==='recluta'||id==='escopetera'){
 const soldier=id==='recluta';face('#ffe2bb','#d78a64');
 if(soldier){
 path('M-14 6 L-17 -9 L-13 -8 L-15 -15 L-7 -13 L-2 -20 L6 -16 L14 -20 L16 -12 L13 -5 L15 5 L10 0 L6 -4 L-3 -1 L-10 -2Z',grad('#ffe779','#bb591a'));
 line('M-12 -9 L-4 -6 L5 -10 M-4 -13 L0 -10 L9 -13','#fff192',1.45);
 path('M-12 8 L-8 9 L-4 12 L4 12 L11 8 L10 14 L3 17 H-5 L-11 13Z','#905738',null);
 eyes('#47a6ed');line('M-5 12 L4 12',k,1.1)
 }else{
 path('M-14 8 Q-24 -9 -9 -16 Q14 -24 17 -5 L14 10 L10 3 L7 -4 Q4 2 -7 3 L-4 0 L-12 3Z',grad('#ff982c','#ac2b1d'));
 line('M-13 0 Q0 -11 14 -6','#75311a',3);
 mirror(()=>{oval(7,-6,6,5,'#4e2522');oval(7,-6,4.4,3.8,grad('#fff496','#ff681e'),'#ffcb61',1);line('M5 -5 L8 -8',w,1)});
 eyes('#54b68a');line('M-11 8 L-8 10 M-9 7 L-6 9','#ba5332',.7)
 }
 }else if(id==='mago'){
 face('#2c1c50',k);path('M-14 5 L-7 11 L0 9 L7 11 L14 5 L11 15 L7 14 L0 22 L-6 16 L-11 16Z',grad('#fff','#99a8db'));mirror(()=>oval(6,5,1.8,3.1,'#80fcff',null));
 path('M-20 1 L-12 -6 L-5 -22 L12 -24 L6 -17 L12 -7 L21 1 Q0 -2 -20 1Z',grad('#aa73ff','#4f239a'));
 path('M-13 -6 Q0 -10 13 -6 L16 -3 Q0 -6 -16 -3Z',gold);path('M0 -12 L4 -6 L0 -2 L-4 -6Z','#67ecfc');line('M-10 -8 L-5 -20 L6 -21','#eae4ff',1)
 }else if(id==='armadura'||id==='cazadora'){
 face('#ef4a39','#711326');
 if(id==='armadura'){
 path('M-13 -8 L-8 -14 L-5 -6 L5 -6 L8 -14 L13 -8 L11 4 L8 11 L5 14 H-5 L-8 11 L-11 4Z',grad('#fff494','#c77124'));
 mirror(()=>{path('M1 3 L12 0 L10 4 L3 6Z','#95fcff','#66271c',1.25);line('M4 4 L10 2',w,1.2);line('M4 7 L8 6 L9 10','#874226',.6)});
 line('M-8 12 L-5 10 H5 L8 12',k,1.3)
 }else{
 path('M-15 -5 Q0 0 15 -5 L13 4 L7 7 L4 14 H-4 L-7 7 L-13 4Z',grad('#acff84','#00a77b'),k,1.8);
 line('M-10 -1 L-2 2 L0 7','#d6ffb1',1.4);
 mirror(()=>{oval(15,-1,2.4,5.6,'#eb6712');line('M7 -12 L5 -6 L9 -6','#fa8150',1.2)})
 }
 gleam()
 }else if(id==='tinta'){
 oval(16,-1,7,6,w,k,1.7);oval(16,-1,4,3,'#211926');
 path('M-17 -10 Q-20 17 2 16 Q18 15 17 -10Z',grad(w,'#efd5c0'),k,1.6);
 oval(0,-10,17,6,w,k,1.4);oval(0,-10,14,4,'#532c23',null);
 line('M3 -10 L0 -21 L-11 -26',k,6);line('M3 -10 L0 -21 L-11 -26',w,4);
 line('M2 -14 L1 -16 M-1 -21 L-3 -22 M-8 -24 L-10 -25','#ee3333',4);
 mirror(()=>{oval(5,1,3.4,5.4,k,null);oval(4,-1,1,1,w,null)});oval(0,6,3,2.5,'#ff4245');path('M-6 9 Q0 12 7 8 Q2 17 -6 9Z',k)
 }
 g.restore();return true
 }
 function icon(c,old=false,size=400,ang=Math.PI/2,extras={}){
 const cv=document.createElement('canvas');cv.width=cv.height=size;
 const z=!old||old==='a6'?size/(c.r*(c.id==='kaiju'?5.15:4.85)):size/(Math.max(14,c.r)*(['broly','guerrero','espina','mago','vegeta','shinobi','tinta'].includes(c.id)?4.32:3.98)),prev=original,prev4=alpha4;
 try{original=!!old&&old!=='a5'&&old!=='a6';alpha4=old==='a4';withCtx(cv.getContext('2d'),()=>drawAvatar(c,size*.5,size*(old&&old!=='a6'?.55:c.id==='kaiju'?.56:.5),ang,{t:1,scale:z,noShadow:true,a6:old==='a6',frontal:old==='a5',...extras}))}
 finally{original=prev;alpha4=prev4}
 return cv
 }
 return {head,ids,icon,get original(){return original},set original(x){original=x}}
})();
