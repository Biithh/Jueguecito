'use strict';
// Atlas. El orden de registro también determina la casilla de la ilustración.
const Atlas=(()=>{
const pages=['Tradición griega','Tradición griega','Tradición griega','Tradición griega','Tradición egipcia','Tradición egipcia','Eddas nórdicas','Eddas nórdicas'];
const source=n=>pages[n];
const data=[
// Nombre, rol, color, ataque, patrón, habilidad, efecto, definitiva, efecto, técnica C
['Atenea',0,'ffd384','Lanza de bronce',0,'Égida','Protege al grupo durante 2 s.','Falange','Tres anillos de doce proyectiles y escudo de 5 s.',0],
['Poseidón',0,'54e6e9','Tridente',1,'Resaca','Atrae y daña enemigos cercanos.','Maremoto','Tres olas expansivas empujan y aturden.',1],
['Hades',1,'c297ff','Ascuas',2,'Pacto del inframundo','Absorbe vida de hasta seis enemigos.','Puertas del Érebo','Durante 7 s, arrastra a los enemigos a tu círculo.',2],
['Artemisa',1,'c1faad','Arco lunar',3,'Media luna','Abanico de once flechas.','Caza de luna llena','Durante 8 s, dispara contra los tres más cercanos.',3],
['Ra',1,'ffaf58','Disco del sol',4,'Mediodía','Incendia una zona donde apuntas.','Amanecer','Un sol sigue tus pasos y quema durante 8 s.',4],
['Bastet',1,'64ffd0','Garras de ónice',5,'Paso de gata','Acelera 5 s y evita daño 1 s.','Nueve vidas','Nueve pulsos de daño que te curan.',5],
['Odín',2,'b7dafa','Gungnir',0,'Los dos cuervos','Dos salvas buscan enemigos.','Padre de todos','Mejora daño y velocidad del equipo y revela nueve rayos.',3],
['Freyja',2,'ffce77','Lágrimas de oro',2,'Brísingamen','Restaura 24 de vida en grupo.','Campo de los caídos','Concede escudos y cura en pulsos durante 8 s.',0],
];
const patterns=['Estocada perforante de largo alcance','Tres impactos en abanico','Disparo doble que oscila al apuntar','Impacto preciso de largo alcance','Ocho proyectiles radiales','Barrido frontal de corto alcance'];
const secondary=[['Baluarte','Escudo de 2 s y despeja proyectiles'],['Vendaval','Repele y daña alrededor'],['Sello','Inmoviliza la zona apuntada'],['Estrella','Busca cuatro objetivos'],['Erupción','Explosión bajo el cursor'],['Impulso','Velocidad y curación de grupo']];
const inRange=(r,p=P)=>enemies.filter(e=>!e.dead&&d2(e.x,e.y,p.x,p.y)<(r+e.r)**2);
const team=fn=>players.filter(q=>!q.dead&&d2(P.x,P.y,q.x,q.y)<500**2).forEach(fn);
const ward=(s,all=false)=>{const f=q=>q.shield=Math.max(q.shield||0,s);if(all)team(f);else f(P)};
const speed=s=>team(q=>q.bSpd=Math.max(q.bSpd||0,s));
const buff=s=>team(q=>q.bDmg=Math.max(q.bDmg||0,s));
const cure=n=>healAround(P.x,P.y,500,n,P.c.color);
const hit=(e,n)=>damageEnemy(e,n*P.wDmg);
function shock(r,d,s=0,p=P,push=0){
 rings.push({x:p.x,y:p.y,r:4,max:r,t:0,life:.46,color:P.c.color});
 burst(p.x,p.y,P.c.color,14,170,4);
 for(const e of inRange(r,p)){
   if(s)stun(e,s);
   if(push&&!e.dummy&&e.type!=='jefe'&&e.dhc===undefined){
    const a=Math.atan2(e.y-p.y,e.x-p.x);
    e.x=clamp(e.x+push*Math.cos(a),30,WORLD.w-30);e.y=clamp(e.y+push*Math.sin(a),30,WORLD.h-30)
   }
   hit(e,d)
 }
}
function dart(a,d,h=1,v=680){bulletOut(P.x,P.y,a,v,d*P.wDmg,{color:P.c.color,r:5,hitsLeft:h+P.pierce,life:1.04,knock:6})}
function volley(n,d,spread=TAU,angle=P.angle){for(let j=0;j<n;j++)dart(angle+(j-(n-1)/2)*spread/n,d,2)}
function seek(count,d,strong=false){
 const list=inRange(630).sort((a,b)=>strong?b.hp-a.hp:d2(a.x,a.y,P.x,P.y)-d2(b.x,b.y,P.x,P.y));
 for(const e of list.slice(0,count)){
  bolts.push({w: P?.c?.id, pts:[{x:P.x,y:P.y},{x:(e.x+P.x)/2+rand(-32,32),y:(e.y+P.y)/2+rand(-32,32)},{x:e.x,y:e.y}],t:0,life:.24});
  hit(e,d)
 }
}
function clear(){ebullets=ebullets.filter(b=>d2(b.x,b.y,P.x,P.y)>310**2)}
function drain(){heal(Math.min(30,inRange(240).length*5));shock(240,48)}
function repeat(n,interval,fn){
 const q=P;
 for(let j=0;j<n;j++)if(!j)fn(j);else later(j*interval,()=>{if(!q.dead)fn(j)})
}
function shoot(k){
 if(P.fireCd>0)return false;
 const a=P.angle,d=P.c.dmg;
 P.fireCd=1/(P.c.fireRate*P.rateMult);P.recoil=1;stats.shots++;
 if(k===0)dart(a,d,5,860);
 if(k===1)volley(3,d,.56);
 if(k===2)for(const dir of [-1,1])dart(a+dir*(.12+.09*Math.sin(game.t*9)),d,2);
 if(k===3)dart(a,d,3,1110);
 if(k===4)volley(8,d,TAU,a+game.t);
 if(k===5){
   P.atSwing=game.t;
   for(const e of inRange(157*P.reachMult))if(Math.cos(Math.atan2(e.y-P.y,e.x-P.x)-a)>.28)hit(e,d)
 }
 for(let j=0;j<Math.min(5,P.extraProj);j++)dart(a+rand(-.24,.24),d*.65);
 sfx(k===5?'claw':'magic');return true
}
function cast(n,slot){
 const target=H.aim(400);
 const aim=(r,d,s=0)=>shock(r,d,s,H.aim(400));
 const ab=[
 ()=>ward(2,true),()=>shock(275,45,.4,P,-75),drain,()=>volley(11,24,1.7),
 ()=>{aim(146,52);for(const e of inRange(146,target))applyDot(e,16,3,P.c.color)},
 ()=>{P.bSpd=5;ward(1)},()=>repeat(2,.4,()=>seek(4,32)),()=>cure(24),
 ];
 const ult=[
 ()=>{ward(5);repeat(3,.45,j=>volley(12,46,TAU,j*.19))},
 ()=>repeat(3,.62,j=>shock(250+j*110,105,1,P,60)),
 ()=>repeat(14,.5,()=>shock(325,28,.15,P,-26)),
 ()=>repeat(20,.4,()=>seek(3,29)),
 ()=>repeat(16,.5,()=>shock(218,32)),
 ()=>repeat(9,.4,()=>{shock(167,44);heal(5)}),
 ()=>{buff(8);speed(8);seek(9,115)},
 ()=>{ward(3,true);repeat(8,1,()=>{cure(11);shock(195,30)})},
 ];
 const sec=[()=>{clear();ward(2)},()=>shock(198,55,.35,P,60),()=>aim(150,39,2),()=>seek(4,49),()=>aim(158,90),()=>{cure(12);speed(4)}];
 const fx=slot===0?ab[n]:slot===1?ult[n]:sec[data[n][9]];
 if(slot===1)P.atNova=game.t;
 fx();burst(P.x,P.y,P.c.color,22,190,4)
}
data.forEach(([name,role,col,weapon,k,an,ad,un,ud,sc],n)=>{
 const id='atlas_'+n,color='#'+col,sec=secondary[sc];
 const c={id,name,atlas:n,color,body:color,bullet:color,kind:'gun',weapon,desc:patterns[k]+'.',hp:[162,99,115][role],speed:[196,234,222][role],r:17,mag:0,fireRate:[2.6,3,3.8,1.8,1.65,2.45][k],dmg:[31,11,13,56,19,49][k],bulletSize:5,bulletSpeed:680,sound:'magic',knock:5,pellets:1,pierce:0,range:k===5?157:710,spread:0,ability:{name:an,desc:ad,cd:[10,8,11][role]},ult:{name:un,desc:ud}};
 c.bars=[c.hp/195,c.speed/265,c.dmg*c.fireRate/130,c.range/820];
 CHARS.push(c);ROLE_OF[id]=['tanque','dano','apoyo'][role];
 const d={id:id+'_base',name:'Clásico',desc:source(n),c:{},ab:()=>cast(n,0),ult:()=>cast(n,1),shoot:()=>shoot(k),
 perks:[{id:'poder',name:weapon+' +',max:4,desc:'+15 % de potencia básica.',apply(){P.wDmg*=1.15}},{id:'legado',name:'Legado',max:3,desc:'+15 de vida máxima y recuperas 15.',apply(){P.maxHp+=15;heal(15)}}],
 evo:{ab:['Pulso de '+an,'Añade una onda que aturde.',()=>shock(182,46,1)],ult:['Apoteosis','Ganas 30 de vida y aceleración.',()=>{heal(30);speed(6)}],sec:[sec[0],9,sec[1]+'.',()=>cast(n,2)]},
 leg:{id:'leg',name:'Leyenda de '+name,desc:'Aumenta tu daño un 40 % y tu carga de ulti un 30 %.',apply(){P.dmgMult*=1.4;P.ultMult*=1.3}}};
 skAdd(id,d);EVO[id]={...d.evo};PERKS[id]=skPerks(c,d);LEGENDARY[id]=d.leg;
});
function paint(g,n,x,y,size){
 PixelAtlas(g,n,'#'+data[n][2],x,y,size)
}
function folio(n,el=document.createElement('canvas')){
 el.classList.add('folio');el.width=el.height=56;
 el.style.setProperty('--tone','#'+data[n][2]);
 paint(el.getContext('2d'),n,0,0,56);return el
}
function avatar(c,x,y,a,o){
 const n=c.atlas,q=o.pl,s=o.scale||1,r=c.r;
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle=c.color;ctx.lineWidth=1.6;
 const col=c.color;
 ctx.save();ctx.rotate(a);
 if(q&&game.t-q.atSwing<.17){ctx.fillStyle=col+'59';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,157*q.reachMult/s,-1.28,1.28);ctx.closePath();ctx.fill();ctx.stroke()}
 if(q&&game.t-q.atNova<2){ctx.save();ctx.rotate(game.t*1.6);ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(0,0,r+8,0,TAU);ctx.stroke();ctx.restore()}
 ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(19,-4);ctx.lineTo(27,0);ctx.lineTo(19,4);ctx.fill();
 ctx.restore();
 ctx.shadowColor=col;ctx.shadowBlur=6;
 ctx.beginPath();ctx.ellipse(0,15,14,4,0,0,TAU);ctx.fillStyle=col+'77';ctx.fill();ctx.shadowBlur=0;
 const hop=o.moving?Math.abs(Math.sin((o.t||0)*11))*3:0;
 if(Taller.original)paint(ctx,n,-24,-27-hop,48);
 if(o.hurtFlash>0){ctx.fillStyle='#ffffff77';ctx.fillRect(-r,-r,r*2,r*2)}
 ctx.restore()
}
return {data,avatar,source,paint,patterns,folio}
})();
