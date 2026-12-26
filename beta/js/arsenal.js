'use strict';
// Arsenal: armas en la mano y cuerpo en movimiento, comunes a todas las fichas (figuras.js).
// La mano está en (0,0) y el arma apunta a +Y. Solo dibujo: el alcance y el daño no salen de aquí.
const Arsenal=(()=>{
 const {tr,ln,ball,el,pair,ink,cream,gold,red,white}=Figuras.kit,{sin,cos,PI,min,max}=Math;
 const mix=Horda.mixc,hex=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#8899aa';
 const wood='#a8683a',woodD='#5e3322';
 // superficie con volumen: luz en el centro y borde hundido
 const lit=(a,b,x,y,r)=>{const g=ctx.createRadialGradient(x,y,r*.08,x,y,r);g.addColorStop(0,mix(hex(a),'#ffffff',.26));g.addColorStop(.45,a);g.addColorStop(1,b);return g};
 // vara con canto iluminado
 const rod=(y0,y1,w,c)=>{ln(`M0 ${y0}V${y1}`,ink,w+2.2);ln(`M0 ${y0}V${y1}`,c,w);ln(`M${-w*.22} ${y0+.6}V${y1-.6}`,'#ffffff66',w*.3)};
 const wrap=(y0,y1,c)=>{for(let y=y0;y<y1;y+=2.4)ln(`M-1.5 ${y}L1.5 ${y+1.5}`,c,.9)};
 const halo=(x,y,r,c,a=.55)=>{ctx.save();ctx.globalCompositeOperation='lighter';Pulido.stamp('glow',hex(c),x,y,r,a);ctx.restore()};
 // hoja: cuerpo oscuro, mitad del filo clara y reflejo
 const blade=(body,edge,shine,a='#8193b4',b='#eef5ff')=>{tr(body,a,ink,1.3);tr(edge,b,null);ln(shine,white,.8);tr(body,null,ink,1.1)};

 // tipo de hoja de cada personaje; el resto lleva la espada recta
 const kind={
  enten:'katana',respiro:'katana',yuta:'katana',zenitsu:'katana',rengoku:'katana',zoro:'katana',toji:'katana',yorha:'katana',jack:'katana',sefirot:'nodachi',
  cloud:'mandoble',ichigo:'mandoble',dante:'mandoble',capitan:'cuter',levi:'cuter',mikasa:'cuter',inosuke:'sierra',yoda:'luz',
  chef:'cocina',impostor:'cocina',ghostface:'cocina',shinobi:'kunai',jett:'kunai',kiriko:'kunai',
  espina:'aguja',yor:'aguja',gatobotas:'florete',wonder:'gladio',caballerito:'clavo'
 };
 const swords={
  recta(A,B){blade('M-2.7 4.6L-2.1 22.4L0 27.6L2.1 22.4L2.7 4.6Z','M-2.7 4.6L-2.1 22.4L0 27.6L-.1 4.6Z','M-1.5 7V21');ln('M.7 7V19','#5b6b8c',.9);grip(B);tr('M-6.6 1.8Q0 4.4 6.6 1.8L5.4 5.2Q0 7.2 -5.4 5.2Z',lit(gold,'#a4641e',0,3,6),ink,1);ball(0,4,1.2,B,ink,.6)},
  katana(A,B){blade('M-1.7 4Q-2.9 17 1.4 29.4Q3 17 1.7 4Z','M-1.7 4Q-2.9 17 1.4 29.4Q-.5 17 .1 4Z','M-1.2 6.4Q-1.6 16 .5 25');ln('M.2 5Q-.3 9 .3 11Q-.3 14 .5 16Q.1 19 1 22','#ffffff',.6);grip(B,true);el(0,3.2,3.9,1.5,gold,ink,1);el(0,3.2,1.6,.6,'#8a5a1e',null)},
  nodachi(A,B){ctx.save();ctx.scale(1,1.12);swords.katana(A,B);ctx.restore()},
  mandoble(A,B){blade('M-4.4 5L-4.9 25.4L1.4 31.4L4.7 26.4L4.2 5Z','M-4.4 5L-4.9 25.4L1.4 31.4L-1.6 25L-1.4 5Z','M-3.4 8L-3.7 23');ln('M1.6 8V24','#53648a',1.1);ball(1.6,8.4,.9,'#53648a',ink,.5);grip(B);tr('M-5.6 1.6H5.6L5 5.4H-5Z',lit('#aab6cc','#3f4a66',0,3,6),ink,1)},
  cuter(A,B){blade('M-2.2 4L-2.2 31L2 36V4Z','M-2.2 4L-2.2 31L-.3 33.2V4Z','M-1.4 6V28');for(let y=8;y<31;y+=3.8){ln(`M-2 ${y}L1.8 ${y+2}`,'#3f4d6e',1);ln(`M-1.9 ${y+.9}L1.7 ${y+2.8}`,'#ffffff99',.5)}tr('M-2.8 -4.6H2.8V4H-2.8Z',lit('#6d7280','#2c2f40',0,0,5),ink,1);ln('M-1.4 -2.4H1.4M-1.4 0H1.4',gold,.8)},
  sierra(A,B){blade('M-2 4L-3.4 8L-2 9.6L-3.6 13L-2.1 15L-3.4 19L-1.8 21L0 26L2.6 19L1.6 16L2.8 12L1.6 10L2.6 4Z','M-2 4L-3.4 8L-2 9.6L-3.6 13L-2.1 15L-3.4 19L-1.8 21L0 26V4Z','M-1 6V20','#7c86a0','#d6deec');grip(B)},
  gladio(A,B){blade('M-2.8 4.6Q-1.6 11 -3.2 16L0 23.4L3.2 16Q1.6 11 2.8 4.6Z','M-2.8 4.6Q-1.6 11 -3.2 16L0 23.4V4.6Z','M-1.6 7Q-1 12 -1.8 16');grip(B);tr('M-5 2H5V5H-5Z',gold,ink,1)},
  florete(A,B){blade('M-1 4L0 29L1 4Z','M-1 4L0 29V4Z','M-.3 6V20');grip(B);ln('M-5 3Q-5 -5 0 -6M5 3Q5 -5 0 -6',ink,2.4);ln('M-5 3Q-5 -5 0 -6M5 3Q5 -5 0 -6',gold,1.2);el(0,3.2,5,1.8,gold,ink,1)},
  clavo(A,B){blade('M-2.9 3Q-3.6 9 -2.2 14L0 28L2.2 14Q3.6 9 2.9 3Z','M-2.9 3Q-3.6 9 -2.2 14L0 28V3Z','M-1.6 6L-.6 18','#8f9bb3','#f4f8ff');rod(-7,2,2.6,'#5a6076');tr('M-4.4 1.4Q0 -.6 4.4 1.4L3.4 4.4Q0 3 -3.4 4.4Z','#aab4c8',ink,1);ball(0,-7.6,1.5,'#aab4c8',ink,.8)},
  aguja(A,B){blade('M-1.2 4L0 29.4L1.2 4Z','M-1.2 4L0 29.4V4Z','M-.3 6V21');ball(0,-4,2.4,null,ink,2.6);ball(0,-4,2.4,null,gold,1.3);tr('M-2.4 2.4H2.4L1.6 5H-1.6Z',gold,ink,.9)},
  cocina(A,B){blade('M-1.6 4L-1.6 21.4Q4.4 15.6 4.4 4Z','M-1.6 4L-1.6 21.4Q1 18 1 4Z','M-.8 6V17');rod(-6,3,2.6,'#6b3b28');ball(0,-3.6,.6,gold,null);ball(0,-.4,.6,gold,null);tr('M-2 2.4H4.2V4.4H-2Z','#c9d2e2',ink,.8)},
  kunai(A,B){blade('M0 3L-3.6 8L0 21L3.6 8Z','M0 3L-3.6 8L0 21Z','M-1.8 8.4L-.4 16','#3d4a66','#b9c6da');rod(-4,3,1.8,'#4a3040');wrap(-4,2,'#e8ddc8');ball(0,-6,2.1,null,ink,2.4);ball(0,-6,2.1,null,'#c4cede',1.1)},
  daga(A,B){blade('M-2.2 4Q-2.8 11 0 18.6Q2.8 11 2.2 4Z','M-2.2 4Q-2.8 11 0 18.6V4Z','M-1.2 6V13');grip(B);tr('M-4.6 2.2H4.6L3.6 4.8H-3.6Z',gold,ink,.9)},
  luz(A,B){const c=hex(B),q=.9+.1*sin(T0()*40);halo(0,16,13*q,c,.7);halo(0,24,9*q,c,.6);ln('M0 5V27',c,4.4);ln('M0 5V27','#ffffff',2);rod(-6,4,2.6,'#9aa6b8');ln('M-1.4 -3H1.4M-1.4 -1H1.4',ink,.8);ball(1.2,1.6,.7,red,null)}
 };
 const grip=(B,tsuka)=>{rod(-7,3,2.4,tsuka?'#1d2036':'#6b3b28');if(tsuka){for(let y=-6;y<2;y+=2.4)tr(`M0 ${y-1}L1 ${y}L0 ${y+1}L-1 ${y}Z`,B,null)}else wrap(-6,2,'#e6c79a');ball(0,-7.6,1.7,tsuka?gold:B,ink,.9)};

 const five=(r,c)=>{ctx.beginPath();for(let i=0;i<10;i++){const a=PI/2+i*PI/5,q=i%2?r*.42:r;ctx.lineTo(cos(a)*q,sin(a)*q)}ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.6;ctx.stroke()};
 const metal=(a='#c6d1e2',b='#46526e',x=0,y=0,r=9)=>lit(a,b,x,y,r);
 const gem=(x,y,r,c)=>{halo(x,y,r*3.1,c,.6);ball(x,y,r,lit(c,mix(hex(c),'#1a1140',.45),x-r*.2,y+r*.2,r*1.1),ink,1);ball(x-r*.32,y+r*.34,r*.3,'#ffffffdd',null)};

 const arms={
  staff(id,A,B){
   if(id==='gandalf'){rod(-15,16,2.6,'#8c7358');for(const s of [-1,1])ln(`M0 14Q${s*5} 17 ${s*2.4} 22Q${s*.6} 19 ${s*1.6} 17`,ink,3);for(const s of [-1,1])ln(`M0 14Q${s*5} 17 ${s*2.4} 22`,'#8c7358',1.6);gem(0,18.4,2,'#dff4ff');return}
   const rich=id==='angel',c=id==='frieren'?'#ff3b52':id==='fern'?'#b06bff':B;
   rod(-15,15,2.5,rich?'#f0c14a':'#8a4f30');if(!rich)for(let y=-12;y<12;y+=6)ln(`M-1.4 ${y}Q1.6 ${y+1.6} -1.2 ${y+3.4}`,'#5e3322',.8);
   tr('M-1.8 12H1.8L2.6 15H-2.6Z',gold,ink,.9);ball(0,-15.6,1.8,gold,ink,.9);
   if(rich)pair(()=>tr('M1.6 15Q8 11 11 15.6Q8 15.6 8.4 18Q5.6 17 5.4 19.4Q2.8 18.4 1.6 20Z','#fffdf2',ink,1));
   else pair(()=>tr('M1.4 14.4Q8.4 16 5.8 24.4Q5.4 19.6 1.6 17.8Z',lit(gold,'#a4641e',4,18,7),ink,1));
   gem(0,19.6,3.3,c)},
  spear(id,A,B){
   rod(-17,14,2.3,id==='maki'||id==='toji'?'#3a2f3d':wood);wrap(-3,4,B);
   tr('M-2.6 14L-4.4 17.6L-2.4 17.4L-3.4 21L0 17L3.4 21L2.4 17.4L4.4 17.6L2.6 14Z',red,ink,.8);
   blade('M-1.6 15L-3.4 19L0 30L3.4 19L1.6 15Z','M-1.6 15L-3.4 19L0 30V15Z','M-1.8 19L-.4 25');ball(0,-17.4,1.5,gold,ink,.8)},
  trident(id,A,B){
   rod(-17,14,2.5,'#e0b040');wrap(-3,4,'#8a5a1e');const m=lit('#ffe08a','#b8741a',0,20,10);
   tr('M-6.6 14.6Q-7 18 -5.4 20L-7.6 27.6L-3.4 22.4L-3 17.8H-1.3L-2 23L0 30.4L2 23L1.3 17.8H3L3.4 22.4L7.6 27.6L5.4 20Q7 18 6.6 14.6Q0 12 -6.6 14.6Z',m,ink,1.1);ln('M-.4 18V27M-5.4 21L-6.4 25','#fff6cf',.7);gem(0,15.4,1.5,B)},
  hammer(id,A,B){
   const big=id!=='nobara',c=id==='cole'?'#b99a5a':'#aab6ca';rod(-12,16,2.6,'#7a4630');wrap(-10,1,'#e6c79a');ball(0,-12.8,1.8,gold,ink,.9);
   ctx.save();ctx.translate(0,15);if(!big)ctx.scale(.66,.7);
   tr('M-9.4 -4.6L-7.6 -6H7.6L9.4 -4.6V4.6L7.6 6H-7.6L-9.4 4.6Z',metal(c,'#3d4763',-1,1,12),ink,1.3);tr('M-9.4 -4.6L-7.6 -6H7.6L9.4 -4.6L7 -3.2H-7Z','#ffffff4d',null);tr('M-9.4 4.6L-7 3.2V-3.2L-9.4 -4.6ZM9.4 4.6L7 3.2V-3.2L9.4 -4.6Z','#0b102133',null);
   ln('M-7 -3.2H7V3.2H-7Z','#ffffff66',.7);tr('M-2.6 -6H2.6V6H-2.6Z',lit(gold,'#a4641e',0,0,7),ink,.9);ln('M-1.2 -2.6L1.2 0L-1.2 2.6',ink,.9);ctx.restore()},
  maul(id,A,B){arms.hammer(id,A,B)},
  axe(id,A,B){
   if(id==='marceline'){arms.guitar(id,'#b0232f','#ff5a5a');return}
   rod(-13,19,2.6,'#6b3b28');wrap(-10,0,'#e6c79a');const m=metal('#c3d2e6','#3f4c69',5,14,11);
   tr('M1 9.6Q6 10 9.6 4.8Q13.6 13 9.6 22Q6 16.6 1 17Z',m,ink,1.2);tr('M9.6 4.8Q13.6 13 9.6 22Q11 13 9.6 4.8Z','#ffffff',null);ln('M8 8Q10.4 13 8 18.6',white,.8);
   tr('M-1 10.4L-6.4 13.4L-1 16.4Z',m,ink,1);tr('M-2.2 9H2.2V17.8H-2.2Z',lit(gold,'#a4641e',0,13,6),ink,.9);ball(0,13.4,1,B,ink,.5)},
  scythe(id,A,B){
   rod(-15,18,2.5,'#4a3040');wrap(-8,2,'#c9b9a0');
   blade('M-2 14.6Q9 11 17.6 20.4Q22 26 20.4 31Q13 20.4 -2.4 19.4Z','M17.6 20.4Q22 26 20.4 31Q13 20.4 -2.4 19.4L-2.2 17.4Q11 17 17.6 20.4Z','M0 18Q12 18.4 18.6 26','#5b6786','#e9f2ff');tr('M-3 13.6H2.6V20H-3Z',gold,ink,.9);ball(0,16.8,1.2,B,ink,.5)},
  pick(){
   rod(-13,16,2.8,'#8a5a34');for(const [x,y,w,h,c] of [[-9,13,4,4,'#2a9d96'],[-6,15,4,4,'#4fe0d2'],[-3,16,6,4,'#7ff3e6'],[2,15,4,4,'#4fe0d2'],[5,13,4,4,'#2a9d96']])hrect(x,y,w,h,ink,ink,1.8,0);
   for(const [x,y,w,h,c] of [[-9,13,4,4,'#2a9d96'],[-6,15,4,4,'#4fe0d2'],[-3,16,6,4,'#8ff8ec'],[2,15,4,4,'#4fe0d2'],[5,13,4,4,'#2a9d96']])hrect(x,y,w,h,c,null,0,0)},
  bat(id,A,B){
   tr('M-1.5 -8L-1.3 2L-3.2 17Q-3 21.4 0 21.8Q3 21.4 3.2 17L1.3 2L1.5 -8Z',lit(id==='harley'?'#f1dcc0':'#cf8a4a','#6e3f24',-.6,12,14),ink,1.2);ln('M-1 6L-1.7 17M1 9L1.4 16','#6e3f2466',.7);ln('M-.6 4L-1.4 17','#ffffff88',.8);wrap(-7,0,id==='harley'?'#ff4f7b':'#e6c79a');ball(0,-8.4,2,'#8a4f30',ink,.9);
   if(id==='harley'){tr('M-2.6 11.4H2.6L2.8 13.6H-2.8Z','#3f7fe0',null);tr('M-2.9 15H2.9V17H-2.9Z','#ff4f7b',null)}},
  wrench(id,A,B){rod(-10,13,3,'#c5455a');tr('M-2 11L-5.4 14.4L-5 20L-1.8 21.6V17L0 15.8L1.8 17V21.6L5 20L5.4 14.4L2 11Z',metal('#c3cede','#48546f',0,16,8),ink,1.2);ln('M-4 15L-3.8 19',white,.8)},
  cane(){rod(-13,14,2.3,'#3a2430');tr('M-2 10H2V13H-2Z',gold,ink,.8);halo(0,16,9,gold,.5);ball(0,16,4.8,lit('#ffe15c','#d48a1c',-1,17,5.4),ink,1.2);ball(-1.7,15.2,.75,ink,null);ball(1.7,15.2,.75,ink,null);ln('M-2.4 17Q0 19.6 2.4 17',ink,1)},
  rod(id,A,B){rod(-13,16,2.4,gold);gem(0,18.4,2.8,B)},
  bow(id,A,B){
   const p=o_.recoil||0,s=-3.4*(1-p);ln('M-13 0Q-13.6 6 -7 9.4Q-3 11 0 9.6Q3 11 7 9.4Q13.6 6 13 0',ink,4.6);ln('M-13 0Q-13.6 6 -7 9.4Q-3 11 0 9.6Q3 11 7 9.4Q13.6 6 13 0',id==='hanzo'?'#4b5a86':'#b5703a',2.6);ln('M-12.4 1Q-12.6 5.4 -7 8.4M12.4 1Q12.6 5.4 7 8.4','#ffffff66',.8);
   tr('M-2 7.6H2V11.4H-2Z',B,ink,.8);ln(`M-13 0L0 ${s}L13 0`,cream,.8);if(p<.35){rod(s,17,1.1,'#e8d2a0');tr('M-2 16L0 22L2 16Z','#dfe9f6',ink,.8)}},
  shield(id,A,B){
   ctx.translate(1,2);const cap=id==='estrella';
   if(cap){for(const [r,c] of [[10,'#d8313f'],[7.8,'#eef3fb'],[5.7,'#d8313f'],[3.9,'#2a5fc0']])ball(0,0,r,c,r===10?ink:null,1.3);five(3.5,white)}
   else{ball(0,0,10,lit(A,mix(hex(A),'#0b1021',.5),0,0,11),ink,1.4);ball(0,0,7.8,null,B,1.5);for(let i=0;i<8;i++)ball(cos(i*PI/4)*8.9,sin(i*PI/4)*8.9,.7,gold,ink,.4);tr('M0 -5.6L4.6 -1.8L2.8 4.6H-2.8L-4.6 -1.8Z',B,ink,.9);ball(0,0,2,gold,ink,.8)}
   ctx.save();ctx.beginPath();ctx.arc(0,0,9.4,0,PI*2);ctx.clip();tr('M-12 2L-5 -12L-1 -12L-9 7Z','#ffffff3d',null);tr('M4 12L12 -4L12 1L7 12Z','#ffffff26',null);ctx.restore()},
  card(id,A,B){
   for(let i=0;i<3;i++){ctx.save();ctx.rotate(-.34+i*.34);hrect(-4,1,8,11.6,white,ink,1,1.4);const c=i%2?ink:red;if(i===2||i===1){ctx.save();ctx.translate(0,7);if(i===2)tr('M0 -2.8L2.3 0L0 2.8L-2.3 0Z',red,null);else tr('M0 2.8Q-3.4 0 -1.8 -1.6Q-.6 -2.4 0 -.8Q.6 -2.4 1.8 -1.6Q3.4 0 0 2.8Z',c,null);ctx.restore()}ball(-2.6,2.9,.6,c,null);ball(2.6,10.8,.6,c,null);ctx.restore()}},
  guitar(id,A,B){
   ctx.rotate(.22);const c=id==='rockera'?'#ff3f8c':A;
   rod(4,24,2.2,'#d9a566');for(let y=8;y<23;y+=2.6)ln(`M-1.1 ${y}H1.1`,'#8a5a34',.6);tr('M-2 23L-3.4 28.4L1 30L2.4 23.4Z',c,ink,1);for(const y of [24.6,26.6])ball(-3,y,.6,'#e6edf7',ink,.4);
   tr('M-2 5L-7.6 9.4Q-8 4 -5.4 1Q-8.6 -3 -6 -8.4Q0 -13 6 -8.4Q8.6 -3 5.4 1Q8.4 5 9 10.4L2 5Z',lit(c,mix(hex(c),'#1a1030',.55),0,-3,13),ink,1.3);
   tr('M-1 3L-5 3.6Q-4 -1 -5 -5Q-1 -8 1 -7Z','#fff4e6',ink,.7);hrect(-2.6,-1,5.2,1.7,ink,null,0,.4);hrect(-2.6,-4.6,5.2,1.7,ink,null,0,.4);ball(3.8,-6,.8,gold,ink,.4);ln('M-.6 -6.4V23M.5 -6.4V23','#f6fbff',.35);ln('M-6 -6Q-7 -4 -5.4 -1','#ffffffaa',.9)},
  mic(id,A,B){ctx.rotate(.2);tr('M-1.5 -8L-2.3 8H2.3L1.5 -8Z',lit('#4a5068','#191c2c',0,0,9),ink,1.1);ln('M-2 6H2',B,1.3);ball(0,11,4,metal('#d6dfec','#596580',-1,12,5),ink,1.2);ln('M-3.4 9.6Q0 12 3.4 9.6M-3.6 12Q0 14.4 3.6 12M-1.6 7.8V14.4M1.6 7.8V14.4','#4a5570',.55)},
  chain(id,A,B){
   const w=sin(T0()*5)*1.6;for(let i=0;i<6;i++){const u=i/5,x=sin(u*3)*5+w*u,y=2+u*13;ctx.save();ctx.translate(x,y);ctx.rotate(i%2?.5:-.6);el(0,0,1.6,2.5,null,ink,2.4);el(0,0,1.6,2.5,null,'#e5b84a',1.2);ctx.restore()}
   ctx.save();ctx.translate(sin(3)*5+w,16);ctx.rotate(-.1+w*.08);blade('M0 -1L-3.6 4L-1.4 4.4L0 12L1.4 4.4L3.6 4Z','M0 -1L-3.6 4L-1.4 4.4L0 12Z','M-.4 3V8');ctx.restore()},
  frame(id,A,B){   // un fotograma de su técnica: cristal con los agujeros de la película
   ctx.translate(1.5,2);ctx.rotate(-.2);halo(0,6,13,'#ffe49a',.35);tr('M-7 -1H7V13H-7Z','#1a1d2b',ink,1.3);tr('M-4.6 .8H4.6V11.2H-4.6Z',lit('#fff1c4','#c79a48',-1,8,9),'#f4e2ae',.6);for(let i=0;i<4;i++)for(const x of [-6.4,5])tr(`M${x} ${i*3.4+.4}h1.4v1.8h-1.4Z`,'#fdf6dd',null);tr('M0 3.2A1.7 1.7 0 1 1 0 6.6A1.7 1.7 0 1 1 0 3.2ZM-2.8 11.2Q-2.4 7.4 0 7.4Q2.4 7.4 2.8 11.2Z','#3a2a1c',null);ln('M-3.6 2.6L-1.6 1.6','#ffffff',1)},
  nunchaku(id,A,B){   // dos varas de acero azul unidas por una cadena: una en la mano, la otra cuelga
   const w=sin(T0()*4)*.16+(o_.recoil||0)*1.5;rod(-9,8,3,'#8fa3c4');for(const y of [-6.4,-1,4.6])ln(`M-1.5 ${y}H1.5`,B,1.3);
   ctx.save();ctx.translate(0,8.4);for(let i=0;i<4;i++){const u=i/3;ctx.save();ctx.translate(u*4.6,sin(u*PI)*2.2+1);ctx.rotate(i%2?.9:-.7);el(0,0,1.1,1.8,null,ink,2.1);el(0,0,1.1,1.8,null,'#e2ebf7',1);ctx.restore()}
   ctx.translate(5.2,1.4);ctx.rotate(-.35-w);rod(0,17,3,'#8fa3c4');for(const y of [2.4,8,13.6])ln(`M-1.5 ${y}H1.5`,B,1.3);halo(0,16,8,B,.55);ctx.restore()},
  boomerang(id,A,B){
   ctx.translate(2,3);ctx.rotate(-1.15);tr('M-2.4 -8Q-5.6 -6.6 -4 -3.4Q-.6 1.6 -.2 8.6Q.6 12.4 4 11.4Q6.4 10 5.4 6Q3.6 -3.6 -2.4 -8Z',lit('#e0973f','#8a4a18',0,2,12),ink,1.3);ln('M-2.2 -5.4Q2.6 0 3 8.6','#ffd89a',1.2);ln('M-4 -3.8L-1 -6.4M.6 9.4L5 8',red,1.5)},
  bolt(id,A,B){   // el rayo maestro: agarrado por el centro
   halo(0,6,17,'#ffe066',.6);tr('M-1 -15L-5.4 -2.4H-1.2L-4.6 9.4H-.6L-2.4 24L6.4 5.4H2L5.6 -4.4H1.4L4.4 -15Z',lit('#fff3a8','#f0a818',0,4,17),ink,1.3);ln('M.6 -12.6L-2.6 -4.4M.2 7.4L-.8 17','#ffffff',1.1)},
  book(id,A,B){for(let i=0;i<2;i++)hrect(-5.4+i*.8,1+i*.8,10,13,i?A:'#fff4dc',ink,1.1,1.6);ln('M-2.8 3V14','#ffffff66',1);tr('M1 5L2.2 7.6L5 8L3 10L3.4 12.8L1 11.4L-1.4 12.8L-1 10L-3 8L-.2 7.6Z',gold,null)},
  yo(id,A,B){arms.disc(id,A,B)},coin(id,A,B){ctx.translate(1,2);const k=Math.abs(cos(T0()*3))*.8+.2;ctx.scale(k,1);ball(0,0,7.4,lit('#ffd84d','#b8741a',-1,1,8),ink,1.3);ball(0,0,5.2,null,'#fff2b0',.9);ln('M0 -3V3','#8a5a1e',1.6)},
  disc(id,A,B){
   ctx.translate(1,3);halo(0,0,13,B,.45);ball(0,0,8.4,lit(A,mix(hex(A),'#0b1021',.55),0,0,9),ink,1.4);ball(0,0,6.2,null,B,1.7);ball(0,0,3,ink,'#ffffff99',.7);ctx.save();ctx.rotate(T0()*7);ln('M4.2 -4.2L6 -6M-4.2 4.2L-6 6','#ffffff',1.1);ball(0,0,1.3,B,null);ctx.restore()},
  star(id,A,B){ctx.translate(0,2);ctx.rotate(T0());for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*PI/2);tr('M-2.2 -1L0 -9.6L2.2 -1Z','#8193b4',ink,.9);tr('M-2.2 -1L0 -9.6V-1Z','#eef5ff',null);ctx.restore()}ball(0,0,2.5,metal('#dfe8f6','#54617d',0,0,3),ink,.8);ball(0,0,.9,B,null)},
  saw(id,A,B){
   tr('M-4 -2L-3.4 18Q0 23 3.4 18L4 -2Z',metal('#aeb9cc','#3b4662',0,8,13),ink,1.2);const t=(T0()*9)%1*3.2;for(let y=0;y<19;y+=3.2)pair(()=>tr(`M3.6 ${y+t*.98-1}L6.4 ${y+t+.8}L3.5 ${y+t+1.6}Z`,'#eef5ff',ink,.5));ln('M0 1V17','#54617d',1.6);tr('M-5 -4H5V2H-5Z',lit(B,mix(hex(B),'#0b1021',.5),0,-1,6),ink,1.2)},
  drill(id,A,B){const t=(T0()*2)%1;tr('M-6 0L0 23L6 0Z',metal('#cdd8ea','#3c4865',-1,6,14),ink,1.3);for(let i=0;i<5;i++){const u=(i+t)/5,w=6*(1-u),y=23*u;if(u<.92)ln(`M${-w} ${y}Q0 ${y+4} ${w} ${y-1.4}`,i%2?B:'#3c4865',1.3)}ln('M-3.6 3L-.6 17','#ffffff',.9);tr('M-7 -3H7L6 1.6H-6Z',gold,ink,1.1)},
  dart(id,A,B){rod(-1,11,1.8,'#e3a354');tr('M-2.2 10L0 17L2.2 10Z',metal('#dfe8f6','#54617d',0,12,5),ink,.9);tr('M-3.4 -4L0 -.6L3.4 -4L2.4 2H-2.4Z',red,ink,.9)},
  spike(){hrect(-4.2,-7.4,8.4,3,gold,ink,1,1.2);halo(0,2,8,'#ff3b30',.35)},
  bone(){ctx.rotate(.1);rod(-7,15,3.4,'#fff6e2');for(const y of [-7.6,15.6])for(const x of [-2.3,2.3]){ball(x,y,2.7,'#fff6e2',ink,1);}rod(-6,14,3.2,'#fff6e2');ln('M1 -4V12','#cbb9a4',.8)},
  pen(id){if(id==='tinta'){tr('M-1.7 1L-1.5 8.4Q0 10.4 1.5 8.4L1.7 1Z',white,ink,1);halo(0,10,6,'#6ff2ff',.45);return}rod(-4,2,2.2,'#4a2a1c');tr('M-1.2 1L-.6 19L.6 19L1.2 1Z','#9c6238',ink,1);ln('M-.4 3L-.2 16','#ffffff77',.6);halo(0,19.6,6+sin(T0()*7),'#ffe9a0',.7)}
 };
 // armas de fuego sin dibujo propio en bocas.js; la boca queda donde estaba
 const guns={
  rifle(A,B){tr('M-2.8 -9L-2.2 -2H2.2L2.8 -9Q0 -10.6 -2.8 -9Z','#3a4258',ink,1);hrect(-3.4,-3,6.8,13,'#2b3247',ink,1.3,1.4);hrect(-2.4,-1,4.8,8,A,null,0,1);hrect(-1.6,9,3.2,11,'#1b2032',ink,1.1,.6);ln('M-.6 10V19','#77839d',.8);hrect(-2.3,15.6,4.6,4.4,'#59657f',ink,.9,.8);hrect(-1.2,0,2.4,6.4,'#aeb9cc',ink,.7,.8);ball(0,4.6,.8,B,null);tr('M3.2 1L6 2.4V6.6L3.2 5.6Z','#3a4258',ink,.9);ln('M-2.7 -1V6','#ffffff55',.7)},
  gun(A,B){tr('M-3 -9L-2.6 -2H2.6L3 -9Q0 -10.8 -3 -9Z',wood,ink,1);hrect(-3.6,-3,7.2,10,'#343c54',ink,1.3,1.4);hrect(-2.6,-1.6,5.2,5,A,null,0,1);pair(()=>{hrect(.1,6,2.7,14,'#4a556f',ink,1,.7);ln('M1 7.4V18.6','#a9b6cc',.7)});hrect(-3.4,9,6.8,5,lit('#a8683a','#5e3322',0,11,5),ink,1,1.2);for(const y of [10.4,12.2])ln(`M-2.6 ${y}H2.6`,'#4a2a1c',.7);hrect(-3.2,17.6,6.4,2.4,'#7d89a4',ink,.9,.6)},
  pistol(A,B){tr('M-2 -7L-1.8 0H1.8L2 -7Z','#3b2a30',ink,1);hrect(-3,-2.6,6,16,'#2b3247',ink,1.3,1.3);hrect(-2,-1.4,4,12.6,metal('#a9b6cc','#4b5872',-1,5,11),null,0,.8);hrect(-1,2,2,4,'#1b2032',null,0,.5);ln('M-1.4 9.4H1.4M-1.4 7.8H1.4',ink,.7);hrect(-2,11.4,4,1.8,B,null,0,.4)},
  cannon(A,B){tr('M-6.6 -4Q0 -6.6 6.6 -4L6 11Q0 13.6 -6 11Z',lit(A,mix(hex(A),'#0b1021',.55),0,3,12),ink,1.4);ln('M-5.6 -.6Q0 -2.6 5.6 -.6M-5.6 6.4Q0 8.4 5.6 6.4',ink,2.6);ln('M-5.6 -.6Q0 -2.6 5.6 -.6M-5.6 6.4Q0 8.4 5.6 6.4',B,1.3);ln('M-4.4 1.4V5','#ffffff88',1.2);ball(0,11,3.9,ink,ink,1);halo(0,11,7,B,.6);ball(0,11,2.6,B,null);ball(0,11,1.2,white,null)},
  missile(A,B){hrect(-6,-4,12,15,lit(A,mix(hex(A),'#0b1021',.5),0,3,11),ink,1.4,2);for(const x of [-3,3])for(const y of [1,7]){ball(x,y,2.1,ink,'#8a97b2',.8);ball(x,y,1.1,red,null)}ln('M-4.6 -2H4.6',B,1.4)}
 };
 guns.twin=guns.pistol;guns.sound=guns.paint=guns.cannon;
 let o_={};
 const T0=()=>o_.t||0;   // el reloj de la ficha: también hay fichas en la portada y el vestuario, sin partida
 // devuelve true si ha dibujado el arma (si no, figuras.js usa su dibujo de siempre)
 function hold(item,id,A,B,o,swing){
  o_=o;
  if(['blade','sword','knife','needle','twinblade','nail'].includes(item)){
   ctx.rotate(.27+swing*.5);const k=kind[id]||(item==='knife'?'daga':item==='needle'?'aguja':'recta');if(k==='cocina'||k==='daga'||k==='kunai')ctx.scale(.92,.92);swords[k](A,B);return true}
  if(guns[item]){ctx.translate(0,-swing*3);if(item==='pistol'||item==='twin')ctx.scale(.86,.84);guns[item](A,B);return true}
  if(arms[item]){if(item==='pen'||item==='scythe')ctx.rotate(.2+swing*.5);arms[item](id,A,B);return true}
  return false
 }

 // ------------------------------------------------------------------ cuerpo
 // Piernas: dos zancadas opuestas que asoman por delante y por detrás al andar; paradas quedan bajo el cuerpo.
 function legs(id,A,B,o,t,ang){
  const p=Andares.pies(o,t,ang||0),u=p.vuelo*Math.max(0,p.ad);if(p.g<.04&&u<.04)return;   // zancadas hacia donde va; si vuela, estiradas detrás
  const c=mix(hex(A),'#14122a',.45),boot=mix(mix(hex(A),'#6b4a3a',.45),'#0d0b1c',.3);
  const pie=(k,s,al,lift)=>{const X=6.6+p.la*k*s*9*p.g,y=-3+(p.juntos?-2:0)+p.ad*s*16*p.g-u*17;
   ctx.lineCap='round';ctx.globalAlpha*=al;ctx.strokeStyle=ink;ctx.lineWidth=7.4;ctx.beginPath();ctx.moveTo(6.2,-4);ctx.lineTo(X,y);ctx.stroke();ctx.strokeStyle=c;ctx.lineWidth=5.2;ctx.stroke();
   const w=3.8+lift*.5,h=5.6+lift*.6;el(X+.2,y+1.6,w,h,lit(boot,'#0a0816',6,y+3,7),ink,1.2);ctx.strokeStyle='#ffffff40';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(X-1.6,y+4.4);ctx.quadraticCurveTo(X+.2,y+6.2,X+2,y+4.4);ctx.stroke()};
  const s0=k=>p.juntos?p.s:p.s*k;
  if(p.borron>.5)for(const d of [.9,.45])pair(k=>pie(k,p.juntos?sin(p.f-d):sin(p.f-d)*k,d>.6?.22:.42,0));   // los que corren muchísimo: las piernas dejan rastro
  pair(k=>pie(k,s0(k),1,max(0,p.c*k)*p.g))
 }
 // Tela: el dobladillo ondea y la capa se alarga al correr. Pliegues en cuña, de los hombros al borde.
 function cape(kindName,fabric,o,t,trim){
  const g=Andares.dame(o,t).g,vi=Andares.viento(o,t),bat=kindName==='bat',N=bat?6:10,W=(bat?25:17.5)*(1-g*.07),L=(bat?28:25.5)+g*4,amp=.7+g*1.5;
  const hem=[];for(let i=0;i<=N;i++){const u=i/N*2-1,wv=sin(vi-i*.95)*amp;hem.push([u*W+wv*.5,-L+(bat?(i%2?8:0)-Math.abs(u)*2:Math.pow(Math.abs(u),2.6)*9)+wv*(1-Math.abs(u)*.5)])}
  const a=hem[0],z=hem[N];
  const path=()=>{ctx.beginPath();ctx.moveTo(-13,4);ctx.bezierCurveTo(-18,-4,-15.5,-10,a[0],a[1]);
   for(let i=1;i<=N;i++){const p=hem[i-1],q=hem[i];if(bat)ctx.quadraticCurveTo((p[0]+q[0])/2,(p[1]+q[1])/2+2,q[0],q[1]);else{const n=hem[min(N,i+1)];ctx.quadraticCurveTo(q[0],q[1],i<N?(q[0]+n[0])/2:q[0],i<N?(q[1]+n[1])/2:q[1])}}
   ctx.bezierCurveTo(15.5,-10,18,-4,13,4);ctx.closePath()};
  const f=hex(fabric),gr=ctx.createLinearGradient(0,0,0,-L-2);gr.addColorStop(0,mix(f,'#0b0920',.5));gr.addColorStop(.5,f);gr.addColorStop(.86,mix(f,'#ffffff',.12));gr.addColorStop(1,mix(f,'#0b0920',.1));
  path();ctx.fillStyle=gr;ctx.fill();ctx.save();ctx.clip();
  for(let i=1;i<N;i+=bat?1:2){const h=hem[i],n=hem[min(N,i+1)],x=h[0]*.38,d=1.1+.5*sin(i*2.1);   // cuña de sombra y, a su lado, el lomo iluminado
   ctx.fillStyle='#0b09203d';ctx.beginPath();ctx.moveTo(x,-3);ctx.quadraticCurveTo(h[0]*.7,-L*.5,h[0]-d,h[1]-3);ctx.lineTo(n[0]*.96,n[1]-3);ctx.quadraticCurveTo(h[0]*.74,-L*.5,x,-3);ctx.fill();
   ctx.strokeStyle='#ffffff24';ctx.lineWidth=1.1;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(h[0]*.55,-L*.42);ctx.quadraticCurveTo(h[0]*.76,-L*.7,h[0]-d,h[1]+2.6);ctx.stroke()}
  if(trim){path();ctx.strokeStyle=mix(trim,'#5a2e10',.25);ctx.lineWidth=5.4;ctx.stroke();path();ctx.strokeStyle=trim;ctx.lineWidth=3.8;ctx.stroke()}
  ctx.restore();path();ctx.strokeStyle=ink;ctx.lineWidth=1.4;ctx.stroke()
 }
 return {hold,legs,cape,lit,mix,hex,kind,swords,arms,guns}
})();
