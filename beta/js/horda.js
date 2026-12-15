'use strict';
// Siluetas orientadas al objetivo. Los estados de combate van después.
const Horda=(()=>{
 const K='#130e22',W='#ffefd7',R='#ff4c53',Y='#ffcf56',C='#76faff';
 const names=Object.keys(ETYPES);
 const palettes={
 zombi:['#e24b48','#76243a'],corredor:['#ff8842','#972340'],tanque:['#ca7034','#592543'],escupidor:['#94da5b','#36613f'],murcielago:['#9353df','#342058'],
 babosa:['#6dde71','#186762'],babosita:['#aff584','#31844f'],kamikaze:['#ff4d37','#911438'],golem:['#909bb1','#434065'],fantasma:['#c9e8ff','#525bad'],
 chaman:['#44ceb7','#323268'],arquero:['#779f51','#133d3c'],arana:['#694473','#21142d'],blindado:['#7189a7','#253450'],saltador:['#52b970','#13444c'],
 nigromante:['#a972f4','#342154'],mortero:['#85808d','#4d3448'],tambor:['#fb709c','#752f54'],jefe:['#ad63fd','#3e1a70']
 };
 function paint(g,type,x,y,r,col,dark,flash){
  withCtx(g,()=>{
   g.save();g.translate(x,y);g.scale(r/16,r/16);g.rotate(-Math.PI/2);g.lineJoin=g.lineCap='round';
   const [A,B]=palettes[type]||[col,dark],hi=flash?W:A;
   const grad=g.createLinearGradient(-7,-15,6,16);grad.addColorStop(0,hi);grad.addColorStop(1,B);
   const p=(a,f,b=K,w=1.5)=>hpoly(a,f,b,w),d=(x,y,n,f,b=K,w=1.4)=>hcirc(x,y,n,f,b,w);
   function sides(fn){g.save();fn();g.scale(-1,1);fn();g.restore()}
   const dome=()=>d(0,0,15,grad,K,2);
   function eyes(glow=Y){sides(()=>p([[1,5],[12,1],[9,8],[4,9]],glow,K,1.25))}
   function jaw(){p([[-9,9],[0,11],[9,9],[5,15],[-5,15]],K);sides(()=>p([[1,11],[4,14],[6,10]],W,null))}
   function hood(){p([[-14,8],[-17,-5],[0,-19],[16,-6],[13,10],[0,16]],grad);p([[-13,6],[0,-4],[13,6],[7,14],[-7,14]],K);eyes(C)}
   function plates(){sides(()=>{p([[6,-13],[17,-10],[21,1],[15,11],[8,6]],grad);p([[10,-9],[15,-7],[17,-2]],null,W,1.1);d(15,4,1.7,Y)})}
   switch(type){
    case 'zombi':dome();sides(()=>d(13,10,4,A));p([[-14,3],[-15,-8],[-8,-15],[0,-12],[7,-16],[14,-7],[11,1],[5,-5],[1,1],[-5,-4]],B);d(-6,5,4,W);d(-5,6,1.8,K);d(6,5,3,Y);jaw();break;
    case 'corredor':p([[-9,12],[-16,-16],[-6,-11],[0,-21],[6,-11],[16,-16],[9,12],[0,17]],grad);p([[-7,-6],[0,-12],[7,-6],[0,-1]],Y);eyes(W);jaw();break;
    case 'tanque':case 'blindado':case 'golem':
     plates();p([[-12,-11],[-4,-17],[11,-14],[14,7],[9,15],[-8,15],[-14,9]],grad);p([[-12,0],[12,0],[10,9],[-10,9]],K);
     if(type==='golem'){d(0,4,5,Y);p([[-9,-9],[-3,-4],[0,-10],[4,-15]],null,Y,1.2)}
     else{eyes(type==='tanque'?Y:R);p([[-7,-13],[7,-13],[4,-5],[0,-2],[-4,-5]],B);sides(()=>hrect(3,10,2,4,inkColor()))}
     break;
    case 'babosa':case 'babosita':p([[-15,0],[-13,-11],[-5,-16],[4,-13],[12,-7],[16,8],[11,14],[-8,15],[-16,10]],grad);sides(()=>{d(5,6,2.4,K);d(4.5,5,.9,W,null)});d(-6,-7,4,'#ffffffaa',null);d(-1,-10,1.7,W,null);break;
    case 'murcielago':dome();sides(()=>{p([[3,-9],[15,-18],[12,1]],B);p([[4,8],[7,17],[9,7]],W)});eyes(R);break;
    case 'escupidor':dome();for(let i=-1;i<=1;i++)d(i*9,-9+Math.abs(i)*2,4.6,'#ddff89');eyes(W);d(0,11,6,K);d(0,12,3,'#b4ff31',null);break;
    case 'kamikaze':dome();p([[0,-12],[-1,-19],[6,-20]],null,Y,2);d(7,-20,2,W);d(0,-1,10,B);p([[0,-10],[3,-2],[10,0],[3,3],[0,11],[-3,3],[-10,0],[-3,-2]],W);break;
    case 'fantasma':p([[-16,19],[-14,-8],[-9,-14],[0,-17],[10,-13],[15,-5],[16,18],[7,11],[0,17],[-7,11]],grad);sides(()=>d(6,0,3,K));d(0,6,2,K);break;
    case 'chaman':case 'nigromante':hood();sides(()=>{p([[7,-11],[18,-17],[13,-4]],type==='chaman'?Y:W);d(14,11,4,hi)});d(0,-8,3.8,type==='chaman'?C:R);if(type==='nigromante')p([[-4,10],[4,10],[2,17],[-2,17]],W);break;
    case 'arquero':hood();p([[-15,10],[0,19],[15,10]],null,Y,2.7);p([[0,6],[0,20]],null,W,1.3);d(-7,-9,4,R);break;
    case 'arana':dome();p([[0,-14],[6,-9],[0,-3],[-6,-9]],R);sides(()=>{d(5,6,4,R);d(11,2,2.2,W);p([[5,10],[6,19],[10,11]],W)});break;
    case 'saltador':dome();sides(()=>{d(10,0,6,W);d(10,2,3,K);p([[14,-6],[20,-13],[18,10],[12,14]],B)});p([[-9,8],[0,12],[9,8]],null,K,2.8);break;
    case 'mortero':plates();dome();d(0,0,12,'#8c96ac');d(0,0,9,K);d(0,0,5,'#e44527');d(-1,1,2.7,Y);break;
    case 'tambor':dome();d(0,0,13,Y);d(0,0,10,'#f3c7c7');d(0,0,4,R);sides(()=>{p([[15,-13],[4,2]],null,K,3);d(15,-13,3,W)});break;
    case 'jefe':
     for(let i=0;i<8;i++){g.rotate(TAU/8);p([[-5,-11],[0,-21],[5,-11]],B,Y,.75)}
     dome();sides(()=>{p([[4,-8],[16,-14],[13,-2],[8,3]],grad);p([[6,6],[10,18],[14,4]],W)});
     p([[-12,0],[0,-7],[12,0],[0,11]],W);d(0,1,5,R);d(0,1,2,K);break;
    default:dome();eyes()
   }
   function inkColor(){return K}
   if(flash)d(0,0,15,'#ffffffa6',null);
   g.restore()
  })
 }
 function guardian(e,x,y){
  ctx.save();ctx.translate(x,y);ctx.rotate(e.look||0);
  const a=game.t*(e.hp<e.maxHp*.5?1.8:.73),r=e.r;
  ctx.save();ctx.rotate(a);
  for(let k=0;k<6;k++){ctx.rotate(TAU/6);hcirc(r*1.35,0,4,'#ffe8b5',K,1);ctx.strokeStyle=e.hp<e.maxHp*.5?R:Y;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r*1.35,.13,.86);ctx.stroke()}ctx.restore();
  const sp=enemySprite('jefe',r,e.flash>0);ctx.drawImage(sp.cv,-sp.S/2,-sp.S/2,sp.S,sp.S);ctx.restore()
 }
 return {paint,guardian,names}
})();
