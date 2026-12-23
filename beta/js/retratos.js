'use strict';
// Capa de retrato de las fichas del proyecto. La geometría está orientada
// hacia abajo, en un radio de 16. El contexto ya incluye la rotación del arma.
const Retratos=(()=>{
 const antiguos=new Set(Taller.ids.filter(id=>id!=='escarcha'));
 const ids=CHARS.filter(c=>!antiguos.has(c.id)).map(c=>c.id);
 const special=new Set(['kaiju','tahur','pilota','mancha','minero','come','omni','rayo','esponja']);
 const extraHeads={};
 const paths=new Map(),K='#110e1b',W='#fffbec',Au='#ffcd4c',H='#fadaac',R='#ff424e',B='#54ddff',G='#62ffb5',V='#b192fc';
 const metal='#879bb9';
 function head({c,o,t,r}){
 if(Taller.original||antiguos.has(c.id)||FIEL_TODO.has(c.id)||o.hallu||c.skin&&SKD[c.skin]?.c?.hero&&c.skin!=='mz74')return false;
 let view=Mirada.get(c,o);const id=c.id,g=ctx,C=c.color,q=o.pl||{},t0=t||0;
 if(id==='omni'&&(o.alien>=0||o.alienX)||id==='kaiju'&&gzOf(o.pl)!=='mv'||id==='bola'&&o.sawOn||id==='capitan'&&o.titan||id==='gunter'&&o.orga||id==='sonrisa'&&o.trueForm||id==='mecamaru'&&o.mech||id==='gloton'&&o.inhale)return false;
 g.save();g.rotate(-Math.PI/2);g.scale(r/16,r/16);g.lineCap='round';g.lineJoin='round';
 const grad=(a,b)=>Estilo.tinta(a,b);
 function p(d,f,e=K,l=1.15){let a=paths.get(d);if(!a){a=new Path2D(d);paths.set(d,a)}if(view)a=view.path(d);if(f)Estilo.llena(g,a,f,d);if(e){g.lineWidth=l;g.strokeStyle=e;g.stroke(a)}}
 const line=(d,e=K,l=1)=>p(d,null,e,l);
 function oval(x,y,rx,ry,f,e=K,l=1.15,rot=0){g.beginPath();const shape=view?view.oval(g,x,y,rx,ry,rot):g.ellipse(x,y,rx,ry,rot,0,TAU);if(f){if(shape)Estilo.llena(g,shape,f);else if(Estilo.es(f))ovalo(x,y,rx,ry,rot,f);else{g.fillStyle=f;g.fill()}}if(e){g.lineWidth=l;g.strokeStyle=e;shape?g.stroke(shape):g.stroke()}}
 // óvalo por facetas: el de Mirada también (ya desplazado)
 function ovalo(x,y,rx,ry,rot,f){const q=view?{ellipse(...a){this.a=a}}:null;if(q)view.oval(q,x,y,rx,ry,rot);const [X,Y,U,V,A]=q?.a||[x,y,rx,ry,rot];Estilo.llenaOval(g,X,Y,U,V,A,f);g.beginPath();g.ellipse(X,Y,U,V,A,0,TAU)}
 const dot=(x,y,n,f,e=null,l)=>oval(x,y,n,n,f,e,l);
 const rect=(x,y,a,b,f)=>{g.fillStyle=Estilo.color(f);if(view&&id!=='minero')g.fill(view.path('M'+x+' '+y+'H'+(x+a)+'V'+(y+b)+'H'+x+'Z'));else g.fillRect(x,y,a,b)};
 function mirror(fn){g.save();fn(1);g.restore();g.save();g.scale(-1,1);fn(-1);g.restore()}
 function polar(n,fn,a=0){const prev=view;view=null;g.save();g.rotate(a);for(let i=0;i<n;i++){fn(i);g.rotate(TAU/n)}g.restore();view=prev}
 function face(a='#ffdeae',b='#e69868'){if(Estilo.testa(id)===1)dot(0,0,16.3,grad(a,b),K,1.48);else Estilo.cara(g,grad(a,b),id)}
 function shine(){line('M-13 -6 Q-9 -14 -2 -14','#ffffff78',1.38)}
 function gem(x,y,f,n=1){const save=view;if(view){[x,y]=view.point(x,y);view=null}g.save();g.translate(x,y);g.scale(n,n);p('M0 -5 L4 0 L0 5 L-4 0Z',f);p('M0 -4 L0 2 L-3 0Z',W,null);g.restore();view=save}
 function eyes(f=K,style=0){
 mirror(()=>{
 if(o.soft&&!style){
 const calm=['miku','frieren','angel','embaucador','subaru','orfeo','respiro','explorador'].includes(id);
 if(calm)oval(6.5,4.2,3.8,3.4,W,K,.67);
 else p('M2 4Q7 3 11 1.5Q11 8 6 8Q3 8 2 4Z',W,K,.72);
 oval(6.2,4.95,calm?2.12:1.75,calm?2.88:2.32,f,K,.45);dot(6.1,5.2,1.13,K);
 dot(5.4,3.4,.89,W);line(calm?'M2.7 1Q6 -1 10.5 .6':'M2 3.6Q7 2 11 .8',K,1.18)
 }else if(style===1){oval(6.6,5,2.1,3.3,f,K,.7);dot(6,4,.72,W)}
 else if(style===2){p('M2 5 L13 1 L10 7 L4 8Z',f,K,1.2);line('M5 5 L10 3',W,.94)}
 else{p('M2 5 L12 1.8 Q11 9 4 8Z',W,K,.84);oval(6.3,view?6.2:5.6,1.8,2.35,f,K,.52);dot(6,view?5.3:4.7,.58,W);line('M1.7 4.7 L11.6 1.2',K,1.5)}
 });
 if(!style&&(!o.soft||['capitan','explorador','frieren','respiro','enten','prodigio'].includes(id)))line('M-2 11.6 L2 11.2',K,.84)
 }
 const grin=()=>p('M-6 10 Q0 12 6 9 Q1 17 -6 10Z',W,K,.9);
 function cut(a,b=K,form=0){
 const shapes=[
 'M-14 8 L-19 -5 L-15 -4 L-19 -13 L-12 -11 L-11 -18 L-5 -15 L0 -22 L4 -16 L12 -20 L11 -13 L18 -15 L15 -7 L21 -5 L14 6 L11 0 L5 3 L4 -3 L-2 3 L-4 -1 L-12 3 L-11 -1Z',
 'M-14 9 Q-20 -2 -14 -11 Q-6 -21 7 -17 Q18 -12 16 6 L11 -1 L4 2 L6 -5 Q-2 3 -13 3Z',
 'M-15 8 Q-22 -8 -9 -16 L-12 -20 L-4 -18 Q4 -23 12 -16 Q20 -7 14 8 L10 -1 L6 1 L4 -5 L0 2 L-5 -5 L-9 1 L-11 -3Z',
 'M-15 11 Q-24 -6 -11 -15 Q2 -22 13 -13 Q19 -7 16 12 L20 19 L12 16 L9 6 L12 -3 Q5 1 -3 -5 L-6 1 L-8 -4 L-12 3 L-10 14 L-19 18Z',
 'M-15 7 L-18 -9 L-14 -7 Q-18 -18 1 -20 L12 -23 L9 -18 Q19 -18 16 -8 L14 6 L10 -4 L0 -1 L4 -6 L-11 -4Z',
 'M-15 7 Q-22 -15 -3 -18 Q14 -20 17 -6 L14 9 L11 -3 L8 0 L6 -4 L2 2 L1 -2 L-2 1 L-4 -4 L-6 1 L-12 -2Z'];
 if(o.soft&&form===2){p('M-15 7Q-21 -10 -10 -15Q-3 -20 2 -17Q18 -17 16 6Q10 1 10 -4Q10 1 5 2Q5 -3 1 -5Q1 0 -6 2L-5 -4Q-9 0 -11 0L-11 -3Z',grad(a,b),K,1.25)}
 else p(shapes[form],grad(a,b),K,1.4);
 line(form===0?'M-12 -8 L-11 -13 L-6 -10 M-5 -12 L-1 -16 L1 -11 M6 -10 L11 -13':'M-12 -7 Q-7 -14 2 -14 M6 -13 L9 -11','#ffffff55',1.1)
 }
 function visor(a,b=K){p('M-16 -2 L-11 -4 L0 -1 L11 -4 L16 -2 L13 7 L5 9 L0 6 L-5 9 L-13 7Z',grad(a,b));mirror(()=>{p('M2 3 L12 0 L10 5 L4 6Z',W,K,.76);line('M5 4 L9 3',a,.95)})}
 function mask(a,b){p('M-14 4 L-7 6 L0 2 L7 6 L14 4 L12 11 L5 16 L-5 16 L-12 11Z',grad(a,b));mirror(()=>{line('M1 7 L8 9 L5 14',b,1.8);line('M2 7 L8 9',W,.68)})}
 function ninja(a,b,ice=false){
 if(o.soft){
 face(a,b);p('M-14 0Q0 -6 14 0L12 8Q0 12 -12 8Z','#ebb17d');
 mirror(()=>{oval(6,4,3.7,2.45,W,K,.69);dot(5.7,4,1.65,ice?'#4fb8d5':K);line('M2 2L11 0',K,1.5)});
 p('M-13 6Q-6 8 0 5Q6 8 13 6Q13 16 0 17Q-13 16 -13 6Z',grad(a,b));
 line('M-10 9Q-2 13 9 9M-7 12Q0 15 7 12','#ffffff66',1);
 line('M-13 -3Q0 -9 13 -3',a,1.2);return
 }
 face(a,b);p('M-16 -2 Q0 -11 16 -2 L14 8 Q0 12 -14 8Z',K);
 p('M-13 -1 L0 -3 L13 -1 L11 5 L0 4 L-11 5Z',ice?'#7fb4d5':'#e29658');
 mirror(()=>{p('M1 2 L11 -1 L8 4 L3 4Z',ice?'#bcffff':W,K,.72);line('M2 2 L10 0',W,.72)});
 mask(a,b);mirror(()=>{line('M-13 -4 L-10 -9 L-4 -12',a,1.8);line('M-9 7 L-3 12 M-11 8 L-5 14',K,1)});
 if(ice)gem(0,8,'#00ceff',.65);
 }
 function helmet(a,b,glow){
 face(a,b);mirror(()=>{p('M4 -15 L12 -11 L17 0 L14 11 L6 14 L10 3 L5 -3Z',grad(a,b));line('M14 4 L13 8',glow,1.45)});
 p('M-5 -15 L5 -15 L3 -5 L0 -2 L-3 -5Z',b);eyes(glow,2);line('M-5 11 H5',K,1.8);shine()
 }
 function tuft(n,a,b){polar(n,i=>{p('M-5 -12 L0 -22 L6 -12',i%2?a:b,K,.9)})}
 function crown(a=Au){p('M-15 0 L-18 -16 L-9 -11 L-5 -18 L0 -12 L7 -21 L10 -12 L17 -17 L15 -1 Q0 -5 -15 0Z',grad(a,'#b26a26'));line('M-12 -4 Q0 -7 12 -4','#fff4c2',1.2);gem(0,-7,R,.85)}
 function ears(col,inset){mirror(()=>{p('M4 -12 Q9 -21 17 -22 L14 -3Z',col);p('M9 -12 L15 -19 L13 -9Z',inset,null)})}
 function beard(a=W,b=metal){p('M-15 6 L-10 8 L-4 7 L0 9 L4 7 L10 8 L15 6 L12 16 L8 14 L3 21 L1 17 L-3 22 L-9 14 L-11 16Z',grad(a,b));line('M-3 11 H3',K,1)}
 function smile(){line('M-3 10 Q0 14 4 10',K,1)}
 function glasses(col){line('M-16 2 H16',K,2);mirror(()=>{oval(7,4,6,5,grad(W,col),K,1.36);line('M4 5 L7 1',W,1.8)})}
 function beardBand(f){p('M-15 -9 Q0 -12 15 -9 L16 -1 Q0 -5 -16 -1Z',f)}
 switch(id){
 case 'escarcha':case 'glacial':{
 const frost=id==='escarcha';ninja(frost?'#3dacff':'#2763c2',frost?'#103863':'#090e32',true);
 if(frost){p('M-10 -13 L0 -18 L10 -13 L6 -6 L0 -4 L-6 -6Z','#102543');line('M-8 -12 L0 -7 L8 -12',B,1.4);gem(0,-11,B,.74)}
 else{line('M-13 -6 Q0 -13 13 -6',B,1.4);line('M6 -1 L8 6',R,1.1)}
 break}
 case 'cadena':ninja('#ffc02e','#48200b');line('M-9 -8 Q0 -14 9 -8','#ffd674',1.5);gem(0,8,'#ea5216',.72);break;
 case 'kai':case 'cole':case 'jay':case 'zane':{
 const j=['kai','cole','jay','zane'].indexOf(id),a=['#ff3e1d','#70695d','#428aff','#f8fbff'][j],b=['#6c1326','#141723','#11338b','#6284a5'][j];
 ninja(a,b);beardBand(b);line('M-14 -7 L-1 -5 L13 -8',a,1.55);
 line(['M-2 -5 L-1 -11 L2 -8 L3 -13','M-4 -6 L0 -11 L4 -6Z','M2 -12 L-3 -8 H1 L-1 -4','M0 -12 V-4 M-3 -10 L3 -6 M-3 -6 L3 -10'][j],Au,1.28);break}
 case 'chef':face();eyes('#54241b');p('M-14 0 L-15 -8 C-27 -12 -15 -24 -8 -19 C-7 -27 8 -27 8 -19 C19 -24 24 -11 14 -8 L14 0Z',grad(W,'#afbfd3'));line('M-13 -6 H13 M-6 -7 L-8 -14 M5 -7 L8 -14','#8b98b3',1);mirror(()=>oval(4,10,5,2.5,'#43221a',K,.65,-.3));break;
 case 'forjadora':face();cut('#78432c','#311b23',4);visor('#3eca76','#004e45');gem(0,-3,G,.72);smile();break;
 case 'titan':face();cut('#364979',K,4);visor('#ffd33b','#d77c21');mirror(()=>oval(7,3,4.3,3.6,'#efffff','#18467c',1.5,-.35));line('M-3 11 L3 12');break;
 case 'jardinero':face('#fff7c0','#ef9160');cut('#ae472e','#863722',1);mirror(()=>line('M4 2 Q7 4 10 2',K,1.7));oval(0,7,6,4.5,'#ff815e');dot(0,0,18,'#8fe7ff36','#d2f7ff',1.4);line('M12 -13 L17 -20',W,1.6);dot(17,-20,3,R,K);shine();break;
 case 'prodigio':tuft(12,'#117968','#173f4e');face();cut('#19a186','#042536');eyes('#0bbb90');mirror(()=>{dot(10,9,.8,K);dot(12,7,.6,K);dot(8,10,.5,K)});line('M-9 -8 L-5 -11 L-6 -7 L-2 -10',G);break;
 case 'explorador':face();mirror(()=>{p('M10 1 L23 -6 Q22 6 10 8Z',H);dot(17,4,1.8,B,K)});cut('#ffe46a','#bb6023',3);eyes('#197acd');line('M-5 -12 L-4 -5 L3 -12','#fff1a0',1.8);break;
 case 'tronador':face();eyes('#72eafe');beard('#bc712f','#68301c');p('M-16 -1 Q0 -29 16 -1 L0 2Z',grad(W,metal));mirror(()=>{p('M10 -4 L22 -19 L19 -7 L14 -1Z',W);line('M14 -6 L19 -12',metal)});gem(0,-4,B);break;
 case 'hechicero':face();cut('#52455b',K,4);mirror(()=>{p('M11 -9 L15 -7 L12 2 L10 -3Z',W,null)});eyes('#2077a0');p('M-6 10 L0 8 L6 10 L2 10 L0 15 L-2 10Z',K);break;
 case 'mercenario':face('#fb3954','#83152c');mirror(()=>{p('M2 7 L4 -4 L13 -9 L15 2 L10 11 L4 10Z',K);p('M4 4 L12 1 L9 6 L5 7Z',W,null)});line('M0 -15 V-1','#71172d');shine();break;
 case 'velocista':face();cut('#b86437','#562428');visor('#ffb325','#ff5523');grin();mirror(()=>line('M16 -1 L19 -4 L16 6',B,2));break;
 case 'paladin':helmet('#cedbee','#414e65','#faeb6b');p('M-7 -12 L0 -23 L7 -12 L0 10Z',grad('#ffe7a8','#737785'));mirror(()=>line('M4 9 L7 12',Au,1.55));break;
 case 'tahur':face('#ecb587','#a75e47');cut('#91d886','#286250',4);eyes('#63225b');grin();mirror(()=>dot(15,6,1.95,Au,K));break;
 case 'mancha':face();cut(o.pink?'#ff3e9b':'#ff8b20','#b23032',3);visor(K);mirror(()=>{dot(7,3,2.2,'#4561d9');dot(6,2,.75,W);dot(14,13,1.55,W)});grin();break;
 case 'paragon':face();cut('#364978',K,4);eyes(o.lit?R:'#397bea');line('M4 -8 Q-5 -7 0 2 Q5 3 3 -1',K,2.3);smile();break;
 case 'psiquico':face();cut('#4d476a',K,5);eyes(q.mob>=1?R:K,1);line('M-2 11 H2',K);break;
 case 'embaucador':face();cut('#ffbe59','#ae652b',1);mirror(()=>line('M4 4 L10 3 M4 0 L11 1',K,1.55));line('M-4 11 L3 10');p('M13 1 Q18 6 13 7 Q10 6 13 1Z',B);break;
 case 'cibernetico':face('#efc691','#b56947');cut('#613a33','#160f26',4);eyes('#ffd136');line('M-14 -6 L-10 -2 L-15 1 M11 -8 L15 -5 L10 -1',G,1.4);line('M6 9 L11 6 L14 6','#553325');break;
 case 'visor':face('#fee3c5','#cb7d4a');cut('#965a33','#5b252a',4);p('M-16 -2 H16 V7 L0 9 L-16 7Z',Au);line('M-14 3 H14','#8d1327',4.9);line('M-13 3 H13','#ff3d38',2.4);line('M-8 3 H8',W,.68);line('M-3 12 H3');break;
 case 'cientifico':tuft(11,'#99eeff','#83bcff');face('#fff1cd','#dab894');mirror(()=>{dot(6.5,4,5.5,W,K);dot(6,4,1.25,K)});line('M-11 -2 Q0 -6 11 -2','#70afdc',2.55);line('M-6 12 Q0 8 6 12');line('M4 11 L5 15',G,1.4);break;
 case 'giro':face();cut('#b1ffff','#117ca1',1);eyes('#315ddb');beardBand('#0f2441');gem(0,-6,Au);break;
 case 'saltarin':face();eyes('#247aea',1);p('M-16 0 Q-17 -20 0 -18 Q18 -19 16 0 Q0 3 -16 0Z','#f32a3a');dot(0,-9,6,W,K,.9);line('M-4 -7 L-3 -11 L0 -8 L3 -11 L4 -7',R,1.7);mirror(()=>oval(5,10,5,2.6,K));oval(0,7,5.2,4.5,'#ffb479');break;
 case 'anima':face();eyes('#3c83a5');p('M-15 4 L-19 -11 L-8 -16 L1 -15 L17 -13 L14 4 L9 0 H-9Z','#27283f');line('M-15 -3 H14',Au,2.5);p('M-13 -2 L17 -3 L12 1 L-7 1Z',K);gem(-6,-9,Au,.85);dot(8,-8,2,Au);break;
 case 'respiro':face();cut('#a93438','#271327');eyes('#b43144');p('M5 -4 L11 -6 L9 -1 L12 0 L6 2Z','#a73733',null);mirror(()=>{rect(14,5,3,10,W);dot(15.5,8,1.35,R);line('M14 11 H17')});break;
 case 'capitan':face();cut('#694534',K,3);eyes('#32c7bb');mirror(()=>line('M6 9 L8 11 M9 8 L11 10','#834732',.75));break;
 case 'karateka':face('#ffe0a2','#ca7142');cut('#683329',K);beardBand('#e62939');eyes('#482532');line('M-16 -5 L-23 -7 L-19 -11',R,3);break;
 case 'espartano':face('#fff4e2','#b9acaa');p('M1 -16 L10 -12 L6 -4 L9 2 L5 11 L2 9 L3 1 L0 -5Z','#b82539',null);eyes('#ab5527');beard('#58362b','#211526');break;
 case 'hermano':dot(0,-15,8,K,K);face('#eab67d','#aa5533');cut('#453443',K,1);eyes('#513521');line('M9 -3 L6 1 L10 5 L7 10','#7e3c28',1.4);grin();break;
 case 'cazaespectros':face();cut('#6d4934',K,5);beardBand('#504e43');mirror(()=>{dot(7,-7,4,'#586671',K);dot(7,-7,2,G)});eyes('#683f26');break;
 case 'gema':tuft(9,'#301c34','#2a1e35');face('#ffdea6','#f19878');cut('#462236','#231331',2);eyes(K,1);grin();dot(11,8,1.8,'#ed9682');break;
 case 'omni':face();cut('#a56934','#472525',4);eyes('#28b754');grin();break;
 case 'verde':face('#a8ec66','#3d872f');cut('#354535','#0e201f',2);eyes('#adff53');p('M-8 12 Q0 6 8 12 V14 H-8Z',W);line('M-4 11 V13 M0 10 V13 M4 11 V13',K,.7);break;
 case 'aura':face('#e8ac81','#ad6544');cut('#373342',K,4);mirror(()=>{dot(15,3,4,'#ee9628',K);line('M15 1 V5',Au,1.5)});visor('#805de3');smile();break;
 case 'tusk':face();cut('#ffe594','#c67847',3);p('M-16 1 Q-16 -21 0 -17 Q19 -16 15 1Z','#8bdcfc');beardBand('#4b5785');gem(0,-7,Au,1.24);eyes('#539bec');break;
 case 'gyro':face();cut('#f8df83','#ba743e',3);p('M-14 -3 L-13 -17 H11 L14 -3Z','#694057');line('M-20 -2 H20','#40233c',4);mirror(()=>dot(7,-9,4,'#82ed9c',K));eyes('#5e8639');grin();line('M-2 11 V13 M2 11 V13','#a98036');break;
 case 'blaster':helmet('#f64a63','#4e1744','#a8f4ff');visor('#82c7ee');mirror(()=>line('M10 -6 L17 -14 L13 -4',Au,2));break;
 case 'proyector':face();cut('#ffde81','#835123',1);eyes('#ae712c');line('M-5 11 Q0 14 6 9');for(let j=0;j<3;j++)dot(-15,j*3+1,1.12,Au);break;
 case 'angel':face();cut('#ffe99c','#c68e4a',3);eyes('#60a1ed');oval(0,-14,19,5,null,Au,2.5);oval(0,-14,19,5,null,W,.8);smile();break;
 case 'medico':face();cut('#605b64',K,4);glasses('#a9c5e1');grin();line('M-3 -13 V-6 M-6.5 -9.5 H.5',R,2);break;
 case 'ingeniero':face('#ffc081','#bc6441');visor('#45454f');p('M-18 0 Q-16 -18 0 -18 Q16 -18 18 0Z',grad('#fff496','#ff921a'));line('M-18 0 H18','#da6826',2.8);line('M-3 -15 L-4 -3 M3 -15 L4 -3','#d5741a',1.3);smile();break;
 case 'ritmo':tuft(10,'#20233a','#363449');face('#aa643b','#6c331d');cut('#493736',K,4);visor('#8cef39');mirror(()=>dot(15,3,4,'#70ed47',K));grin();break;
 case 'escudera':dot(-3,-16,7,'#ad4426',K);face();cut('#f38c3e','#783020',3);eyes('#934521');line('M-2 8 H2',W,2);mirror(()=>{dot(10,9,.5,K);dot(8,9,.45,K)});break;
 case 'subaru':face();cut('#514659',K,2);eyes('#a36828');line('M-12 -2 L-5 -5 L-10 0','#e3bfa7',1.3);line('M-4 11 H4',K);break;
 case 'enten':face();cut('#37445d',K,0);eyes('#bd1036');line('M-11 -2 L-7 3 L-10 5 L-6 10','#a73f47',1.1);break;
 case 'miku':if(o.frontal)mirror(()=>{p('M10 -6 Q25 -24 21 9 L24 18 Q13 14 14 0Z',grad('#71fff5','#087399'));rect(12,-10,5,7,'#ff408d')});face();cut('#61fff3','#048998',2);eyes('#119a9a');smile();line('M13 5 L9 10 H5',K,1.3);break;
 case 'peacemaker':face();p('M-16 9 V-6 Q-7 -22 9 -15 L16 -8 V9 L10 3 L0 6 L-11 3Z',grad(W,'#637995'));line('M-13 -4 H13 M-8 -11 H8','#536585',1.4);gem(0,-7,'#edf6ff');eyes('#43678a');break;
 case 'dio':face();cut('#ffea70','#d78723');beardBand('#2ec573');eyes('#cd300f');grin();gem(0,-7,G);break;
 case 'josuke':face();cut('#4f4078',K,4);oval(-3,-10,16,10,grad('#61538a',K),K,1.45,-.22);line('M-13 -11 L-9 -6 M-8 -14 L-4 -7 M-3 -16 L1 -9 M2 -17 L6 -10','#8673b6',1.1);eyes('#7663ae');mirror(()=>dot(14,6,1.9,Au,K));break;
 case 'aang':face();p('M-4 -16 H4 V-7 H8 L0 1 L-8 -7 H-4Z',o.ultimate?W:'#53c3f6',null);eyes(o.ultimate?W:'#513327',1);smile();break;
 case 'frieren':mirror(()=>{p('M10 -1 L24 -7 L13 7Z',H);gem(17,6,R,.89)});face('#fff3dc','#f4bd99');cut('#fff','#b3bdd2',3);eyes('#48c18d');break;
 case 'gambito':face();cut('#b44c41','#532236',0);mirror(()=>{p('M11 -4 L16 0 L12 11 L4 15 L8 10Z','#372945');oval(6,4,4,2,K);dot(6,4,1.5,R)});smile();break;
 case 'shangchi':face();cut('#3d3849',K,1);eyes('#834526');break;
 case 'joker':face();cut('#303150',K);visor(W);mirror(()=>{p('M0 5 L14 -2 L11 7 L5 8Z',W);line('M5 5 L10 2',K,1.8)});smile();break;
 case 'bakugo':tuft(13,'#ffe193','#ffb35e');face();cut('#fff0ad','#ec9540');visor(K);mirror(()=>{p('M10 3 L22 -13 L19 -3 L23 0 L11 6Z','#f75024');dot(7,3,1.7,R)});grin();break;
 case 'piccolo':face('#9ed85b','#368e55');mirror(()=>{p('M11 1 L23 -5 L14 9Z','#7fc851');line('M16 3 L20 -1','#315c36',1.25)});p('M-16 1 Q-21 -18 0 -17 Q16 -18 17 2 L0 -2Z',grad(W,'#b8c5dc'));line('M-14 -9 Q-6 -6 12 -5 M12 -12 Q4 -8 -14 -3','#8597b2',1.25);eyes(K);break;
 case 'kaiju':case 'mechakaiju':{
 const bot=id==='mechakaiju',hi=bot?'#e7edf5':o.red?'#ff8b31':'#49ccff',lo=bot?'#435369':'#132336';
 face(bot?'#acbbd4':'#3e5b72',lo);
 mirror(()=>{p('M1 -10 L6 -19 L8 -14 L13 -18 L14 -9 L19 -10 L15 4 L11 10 L5 3Z',grad(hi,lo));p('M2 -1 L13 -4 L10 3 L4 4Z',bot?R:hi);p('M4 1 L11 -1 L7 2Z',W,null)});
 p('M-8 0 L0 -5 L8 0 L12 10 L8 17 L-8 17 L-12 10Z',grad(bot?'#b8c5da':'#516174',lo));line('M-9 10 H9',K,3.8);mirror(()=>{p('M2 9 L4 12 L6 9 L8 12 L9 9Z',W,null);dot(4,5,1.3,K)});gem(0,-10,hi);break}
 case 'mono':mirror(()=>dot(15,1,6,'#dd905a',K,1.5));face('#ae673c','#69351f');p('M-11 8 C-18 -1 -11 -14 0 -7 C11 -14 18 -1 11 8 Q0 20 -11 8Z','#ffcb86');eyes('#381b13',1);smile();line('M-8 -11 L-5 -18 L-2 -13 L3 -18 L6 -12','#65312a',2.4);break;
 case 'cazador':helmet('#afc6c1','#3d5253','#ff4f32');p('M-11 6 L-4 3 H4 L11 6 L5 15 H-5Z','#728187');line('M-5 8 L-3 13 M0 7 V14 M5 8 L3 13',K,1.3);for(let n=0;n<3;n++)dot(7+Math.sin(2.1*n)*2,-8+Math.cos(2.1*n)*2,1.25,R,K,.4);break;
 case 'acechador':oval(0,-4,14,22,grad('#64738a','#080d1a'),K,1.6);oval(-3,-8,8,14,'#121831',null,0,.2);line('M-11 -7 Q-9 -21 0 -22','#b7d5eb',1.45);p('M-9 6 L0 9 L9 6 L6 16 L0 19 L-6 16Z',K);for(let x=-6;x<=6;x+=3){g.save();g.translate(x,10);p('M-1 0 L0 5 L1 0Z',W,null);g.restore()}break;
 case 'motosierra':helmet('#ff8c17','#a6270e','#ffde57');p('M-12 4 L0 8 L12 4 L8 14 L0 16 L-8 14Z',K);for(let x=-8;x<10;x+=3){const y=8-Math.abs(x)*.25;p('M'+(x-2)+' '+y+' L'+x+' '+(y+5)+' L'+(x+2)+' '+y+'Z',W,null)}line('M0 -12 V17',K,4);line('M0 -10 V15',metal,1.8);break;
 case 'pilota':if(o.mech===false){face();cut('#895046',K,3);eyes('#c04381');mirror(()=>line('M9 10 L13 7 M10 12 L13 9','#ff488a',1.5))}else{
 helmet('#ff80bf','#972063','#74ffdb');p('M-11 1 L-9 -9 L0 -12 L9 -9 L11 1 L5 8 H-5Z',grad('#3c7886','#122639'));mirror(()=>oval(3,-4,1.6,4,'#ffb4db',null,0,.32));dot(0,1,3.5,'#ffb4db');mirror(()=>dot(1.3,1,.6,K))
 }break;
 case 'tirano':face('#43435e','#030613');p('M-19 10 L-15 -8 Q0 -27 15 -8 L19 10 L10 6 L0 -1 L-10 6Z',grad('#505770','#060916'));eyes('#652443',2);p('M0 5 L9 15 H-9Z',K);line('M0 8 V14 M-3 11 V14 M3 11 V14 M0 -14 V-4','#a6b0bd',1.25);shine();break;
 case 'lobo':case 'furia':case 'remolino':case 'mapache':case 'topo':{
 const dr=id==='furia',band=id==='mapache',mole=id==='topo',fox=id==='remolino';
 const tone=dr?'#36325d':fox?'#ff912a':band?'#b4835a':mole?'#844631':'#95b3cd';
 if(!mole)ears(tone,dr?'#272340':'#efbc9a');face(tone,dr?'#08091a':fox?'#b23715':'#412738');
 if(fox)cut('#e35b21','#91211c',0);
 if(band)visor(K);
 if(mole){glasses('#ffe3a2');line('M-12 -4 Q0 -16 12 -4',Au,4)}
 else mirror(()=>{oval(7,2,4.6,5.3,dr?'#bbf551':fox?W:Au,K,.92,-.22);oval(6,2,dr?1.2:2,3.2,K,null);dot(5.5,.4,.75,W)});
 if(!dr)oval(0,10,9,5.5,'#ffe0b5');oval(0,8,mole?5:3.5,mole?4:2.2,mole?'#ff9595':K);smile();break}
 case 'demonio':face('#fe6742','#802238');mirror(()=>p('M6 -11 Q15 -10 19 -23 Q23 -9 12 -4Z',grad('#ffe1a2','#992a28')));eyes(Au,2);grin();gem(0,-7,'#ff9819');break;
 case 'triplet':p('M-13 9 V-13 Q0 -21 13 -13 V9 Q0 21 -13 9Z',grad('#e89b54','#71341f'));oval(0,-12,13,5,'#fbbe74');oval(0,-12,9,2.4,null,'#8e4a28',.94);mirror(()=>{dot(6,2,5,W,K);dot(6,2,2,K)});grin();break;
 case 'voltio':face();eyes('#297dff',1);p('M-15 6 Q-21 -15 0 -17 Q21 -15 15 6 L11 -1 L0 -4 L-11 -1Z',grad('#5dcfff','#1650de'));rect(-3,-16,6,9,B);mirror(()=>{dot(15,1,4.5,'#258dee',K);dot(15,1,2.5,R)});smile();break;
 case 'gloton':face('#ffe4f9','#ff73a3');mirror(()=>{oval(6,0,2.5,5,K);oval(6,-2,1.35,1.9,W,null);oval(6,2.4,1.4,1,'#519cff',null);oval(11,5,3,1.65,'#ef4e82',null)});p('M-3 6 Q0 8 3 6 Q1 14 -3 6Z','#e12e5d');break;
 case 'segador':case 'lich':case 'sonrisa':{
 const lich=id==='lich',horror=id==='sonrisa';
 face(lich?'#8be387':'#423651',K);p('M-12 -2 Q0 -18 12 -2 L10 8 L4 15 H-4 L-10 8Z',horror?K:grad(W,metal));mirror(()=>{oval(5,2,4,4.8,K,null,0,-.4);dot(5,2,1.35,horror?W:lich?G:R)});
 if(lich)crown('#b5bd97');
 if(horror)p('M-12 4 Q0 12 12 4 Q0 23 -12 4Z',W);else line('M-3 9 V13 M0 8 V14 M3 9 V13',K,1.2);break}
 case 'verdugo':helmet('#7c9b57','#183022',Au);p('M-13 0 L-8 -7 H8 L13 0 L7 6 H-7Z',grad('#ffed64','#fa4920'));line('M-9 -2 L4 -4',W,1.3);mask('#6d8656','#283634');break;
 case 'minero':rect(-16,-16,32,32,'#321f1a');if(view){
 rect(-14,-14,9,4,'#43281b');rect(3,-11,11,4,'#43281b');rect(-4,-8,7,5,'#4c2b1d');
 g.save();g.translate(0,6);g.scale(1,.63)}rect(-14,-7,28,21,'#bb7f54');rect(-14,-8,7,5,'#462923');rect(4,-9,10,5,'#482b21');rect(-9,6,18,9,'#693827');rect(-4,7,8,4,'#cc805f');rect(-4,3,8,4,'#ad593e');mirror(()=>{rect(3,-2,9,5,W);rect(3,-2,4.5,5,'#6556ae');rect(7,-14,5,3,'#4e3122')});if(view)g.restore();break;
 case 'taladro':helmet('#fb714a','#81233c','#1fe6a6');mirror(()=>{p('M0 3 L25 -10 L11 9 L7 6 L3 8Z',K);line('M4 3 L14 -1',G,1.6)});gem(0,-9,Au);break;
 case 'come':{
 const d=.12+(o.chomp?.5:.25)*Math.abs(Math.sin(t0*(o.chomp?40:9)));
 g.fillStyle=grad('#fff977','#ffad0a');g.beginPath();g.moveTo(0,0);g.arc(0,0,16.9,Math.PI/2+d,Math.PI*2.5-d);g.closePath();g.fill();g.strokeStyle=K;g.lineWidth=1.6;g.stroke();oval(8,-2,2,3.4,K,null,0,.4);dot(8,-3,.72,W);shine();break}
 case 'coloso':helmet('#bdcfe1','#4a5160',W);mirror(()=>{dot(6,1,4.4,'#151d37',K);dot(6,1,3,o.angryDuo?R:'#f4fced')});rect(-9,7,18,6,'#54586b');line('M-6 10 H6',K,1.4);break;
 case 'conejo':case 'perrito':case 'doraemon':case 'gunter':{
 const bunny=id==='conejo',dog=id==='perrito',cat=id==='doraemon';
 if(bunny)mirror(()=>{oval(7,-15,5,13,'#b4c6d9',K,1.4,.31);oval(7,-15,2.3,11,'#ffb7bb',null,0,.31)});
 face(bunny?'#d8dee8':cat?'#50d5ff':dog?Au:'#38415c',bunny?'#737589':cat?'#046fd3':dog?'#f78314':K);
 if(!dog)oval(0,5,12,10,W);
 mirror(()=>{dot(5.5,1,cat||dog?5.5:4.5,W,K,1.35);oval(5,1,1.5,2.6,K,null);if(cat||bunny)line('M6 8 L15 5 M6 10 L15 10',K,.82)});
 if(dog)oval(0,9,7,5,Au);
 if(id==='gunter')p('M-5 5 L0 3 L5 5 L0 10Z',Au);
 else{oval(0,6,3,2.6,bunny?'#ff9992':cat?R:K);smile()}
 if(bunny)rect(-2,10,4,4,W);
 break}
 case 'arrendajo':face('#66c5ff','#1e57af');p('M-14 -7 L-3 -23 L-3 -17 L8 -22 L12 -8Z','#399ffc');mirror(()=>{dot(5,1,5,W,K);dot(4,1,1.8,K)});p('M-7 6 L0 3 L7 6 L0 17Z',K);line('M-4 7 H4','#616e88');break;
 case 'garras':face();p('M-16 7 Q-18 -17 0 -17 Q18 -17 16 7 L0 11Z',Au);mirror(()=>{p('M1 7 L6 -2 L21 -16 L14 5 L12 12 L9 8 L1 10Z',K);p('M3 5 L11 2 L8 6 L4 7Z',W,null)});line('M-5 12 H5');break;
 case 'rayo':p('M-12 -11 H12 L13 6 L10 16 H-10 L-13 6Z',grad('#f94136','#a4122a'));p('M-11 -1 Q0 -4 11 -1 L10 7 H-10Z',W);mirror(()=>{dot(5,3,3,'#2eaaff',K);dot(5,3,1.7,K);dot(4,2,.75,W);line('M7 10 L11 9',Au,1.8)});grin();g.fillStyle=Au;g.font='italic 900 9px sans-serif';g.textAlign='center';g.fillText('95',0,-4);break;
 case 'esponja':p('M-17 -15 L-7 -16 L0 -14 L14 -16 L16 -4 L14 5 L16 14 L-14 15 L-16 9 L-14 2Z',grad('#fff887','#fbcd27'));mirror(()=>{dot(6,-2,6,W,K);dot(5,-2,3,B,K,.74);dot(5,-2,1.65,K);line('M3 -8 L2 -10 M6 -9 V-11 M9 -8 L10 -10');dot(12,6,2.4,'#ff9369');rect(1,9,3,4,W)});line('M-11 5 Q0 13 11 5',K,1.3);break;
 case 'impostor':face('#ff565d','#961326');p('M-12 5 Q-17 -7 -8 -9 Q8 -13 13 -5 Q18 6 8 8 Q-9 11 -12 5Z',grad('#d6ffff','#489acc'),K,2.5);line('M-7 -5 Q0 -8 6 -5',W,2.55);break;
 case 'isaac':face('#ffedd2','#f8b28e');mirror(()=>{rect(5,3,5,10,'#81cdff');dot(7,2,4.4,K);dot(6,.5,1.35,W)});line('M-4 11 Q0 7 4 11',K,1.6);break;
 case 'thanos':face('#c293e6','#69308e');p('M-15 5 L-16 -9 L-7 -16 H7 L16 -9 L15 5 L9 -4 L0 1 L-9 -4Z',grad('#ffe48a','#ae6522'));gem(0,-7,Au);eyes('#717cff');line('M-6 10 V13 M-3 10 V14 M0 10 V15 M3 10 V14 M6 10 V13','#53244d',.87);break;
 case 'bola':helmet('#fead48','#4d3c28',B);mirror(()=>dot(8,-8,4,'#ef9972',K));oval(0,1,10,9,'#de944d');mirror(()=>dot(5,0,2.1,K));oval(0,5,6,4,W);dot(0,3,1.9,'#f77d85');break;
 case 'estrella':face();p('M-15 9 Q-23 -15 0 -17 Q20 -16 15 8 L0 6Z',grad('#488ae6','#132d72'));visor('#174491');line('M-4 -5 L0 -14 L4 -5 M-2 -8 H2',W,1.85);smile();break;
 case 'golem':face('#aeb6d2','#50456d');p('M-14 -4 L-8 -15 L0 -12 L9 -16 L15 -5 L6 2 H-6Z','#8c8db6');gem(0,-6,V,1.5);eyes('#ec9fff',2);line('M-9 5 L-12 8 L-8 11 M8 -1 L10 -8 M-4 11 H5','#331f49',1.32);break;
 case 'gatobotas':g.save();g.scale(.86,.86);Figuras.qbCara(o,t0);g.restore();break;
 case 'deepseek':g.save();g.scale(.86,.86);Figuras.dsAvatar(o,t0,0);g.restore();break;
 case 'siri':g.save();g.scale(.86,.86);Figuras.siAvatar(o,t0,0);g.restore();break;
 case 'alexa':g.save();g.scale(.86,.86);Figuras.aeAvatar(o,t0,0);g.restore();break;
 case 'claude':case 'chatgpt':case 'grok':case 'gemini':case 'copilot':case 'perplexity':case 'metaai':{
 const h=HEROES[id],n=['claude','chatgpt','grok','gemini','copilot','perplexity','metaai'].indexOf(id);
 face(h.head,h.head);polar(6+n,j=>{rect(-1.25,-19,2.5,3+j%2,h.line)},t0*.43);dot(0,0,15,null,h.line,1.55);
 if(view){
  p('M-10 8 Q0 16 10 8 L7 14 Q0 19 -7 14Z',K);
  line('M-6 12 Q0 16 6 12',h.line,1.5)
 }
 g.save();if(view){g.translate(0,-1);g.scale(.74,.67)}else g.scale(.79,.79);g.rotate(Math.PI/2);h.top?.({r:16,t:t0,c,o,rc:0});g.restore();shine();break}
 case 'duo':ears('#84da22','#387315');face('#aeed2c','#359621');mirror(()=>{oval(6,1,6.6,7.6,W,'#5aa31c');oval(5.3,1,2.8,4,o.angryDuo?R:K);dot(4.5,0,1,W)});p('M-4 6 L0 3 L4 6 L0 11Z',Au);break;
 case 'mecamaru':helmet('#c4ac75','#574437',R);mirror(()=>{line('M8 -6 L13 0 M13 4 L8 12','#322820',1.55);dot(8,-6,1,W)});gem(0,-6,'#83fedb');break;
 case 'balatro':face();mirror((s)=>{p('M-1 -5 Q3 -24 20 -9 Q11 -8 9 -3Z',s===1?R:'#3b89ed');dot(19,-9,2.5,Au,K);p('M7 -2 L10 3 L7 8 L4 3Z',s===1?'#2872ee':R);dot(7,3,1.1,K)});dot(0,6,2.25,R,K);grin();break;
 case 'reyhielo':face('#bbfaff','#549ee6');beard();eyes(K,1);crown();p('M-2 2 L3 2 L-2 11Z','#69cafa');break;
 case 'tron':helmet('#193551','#040618',B);visor('#157697');line('M-13 1 H13 M0 -15 V-4','#87ffff',1.5);break;
 case 'genji':helmet('#f1fff5','#708498',G);p('M-15 -2 L0 1 L15 -2 L11 5 L0 8 L-12 5Z',K);line('M-12 1 L0 4 L12 1','#94ff29',2);gem(0,10,G,.6);break;
 case 'doom':face('#277f63','#0a332a');p('M-10 -9 L0 -12 L10 -9 L13 2 L6 14 H-6 L-13 2Z',grad('#e1e9ed','#737992'));eyes('#81ffcb',2);line('M-4 10 V12 M-2 9 V13 M0 9 V13 M2 9 V13 M4 10 V12',K,1.1);break;
 case 'mrbeast':face();cut('#905f44','#45241e',1);eyes('#51b0de',1);beard('#8a5534','#57311b');grin();break;
 case 'medusa':face('#c9f8c5','#56b68c');polar(9,i=>{line('M-3 -12 Q-8 -19 0 -20 L3 -18',K,6);line('M-3 -12 Q-8 -19 0 -20 L3 -18',C,4);dot(3,-18,2.6,C,K,.8);dot(3,-18,1,Au)},0);eyes(Au);gem(0,-8,Au);break;
 case 'anubis':case 'atlas_5':ears('#22274d',Au);face('#354666','#090d25');eyes(id==='anubis'?Au:G,2);beardBand(Au);gem(0,-7,C);if(id==='anubis')p('M-4 5 L4 5 L6 17 L0 20 L-6 17Z',K);else{dot(0,8,1.8,Au);mirror(()=>line('M5 10 L15 7 M5 11 L16 12',Au,.85))}break;
 case 'wukong':mirror(()=>dot(16,3,5,'#e18a4a',K));face('#bf6942','#843723');p('M-11 8 Q-18 -8 0 -2 Q17 -8 11 8 Q0 20 -11 8Z',H);eyes('#b62112');line('M-15 -6 Q0 -9 15 -6',Au,3);gem(0,-7,R);break;
 case 'zeus':case 'atlas_1':case 'atlas_6':{
 const sea=id==='atlas_1',odin=id==='atlas_6';face();eyes(B);cut(sea?'#66fff4':W,sea?'#148097':metal,2);beard(sea?'#83ddff':W,sea?'#287e94':'#c3d6ec');
 if(odin){dot(7,4,4.4,K);line('M-6 -5 L12 8',K,1.4);mirror(()=>p('M10 -8 L22 -18 L16 -4Z',W))}
 else if(sea)crown();else line('M2 -16 L-5 -6 L1 -7 L-1 -1 L6 -11 H1Z',Au,2.1);break}
 case 'orfeo':face();cut('#683448','#281528',3);eyes('#7c3281',1);mirror(()=>{for(let j=0;j<4;j++)oval(13-j*2,-4-j*3,2.3,4,Au,K,.6,1)});smile();break;
 case 'atlas_0':face();eyes('#2295a5');p('M-13 -10 Q-20 -26 0 -23 Q12 -23 12 -10Z',R);p('M-14 10 L-16 -6 Q0 -26 16 -6 L14 10 L11 -2 L0 1 L-11 -2Z',grad('#fff5b4','#bf6928'));gem(0,-7,B);break;
 case 'atlas_2':face('#cabce5','#8267c8');eyes('#c165ff');beard('#603785',K);mirror(()=>p('M4 -2 L9 -20 L12 -13 L17 -18 L14 -1Z',grad('#de8aff','#482597')));gem(0,-6,V);break;
 case 'atlas_3':face();cut('#ab6643','#523034',3);eyes('#229a5a');beardBand('#0e633f');dot(0,-9,5,W);dot(2,-11,4.5,'#287b52');break;
 case 'atlas_4':face('#dfaa62','#603a22');visor('#202452');dot(0,-14,9,Au,K);dot(0,-14,6,'#f15f23');gem(0,-14,Au);p('M-5 5 L5 5 L0 16Z',Au);mirror(()=>{for(let j=0;j<5;j++)rect(13,j*4-7,5,3,j%2?'#075297':Au)});break;
 case 'atlas_7':face();cut('#ffcc68','#c75928',3);eyes('#299ec6');crown();mirror(()=>{for(let j=0;j<4;j++)dot(15-j%2,j*4,2.3,Au,K,.59)});break;
 default:
 if(extraHeads[id]){extraHeads[id]({g,o,t:t0,q,c,C,id,face,cut,eyes,mirror,oval,dot,p,line,gem,visor,mask,helmet,crown,ears,tuft,grin,smile,beard,beardBand,glasses,shine,rect,polar,ninja,grad,K,W,Au,H,R,B,G,V,metal});break}
 g.restore();return false
 }
 if(o.hurtFlash>0)dot(0,0,16,'#ffffff51');
 g.restore();return true
 }
 function finish(c,x,y,a,o){
 if(Taller.original||!c.mito&&c.atlas==null&&!special.has(c.id))return;
 const s=o.scale||1;ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(a);
 if(c.atlas!=null){for(const j of [-1,1])hcirc(8,j*13,5,c.color,'#11142e',1.5)}
 head({c,o,t:o.t||0,r:c.r});ctx.restore()
 }
 function add(id,fn){extraHeads[id]=fn}
 return {head,finish,ids,add}
})();
