'use strict';
window.nexo=(()=>{
 const search=document.createElement('div');
 search.id='nxSearch';
 $('tiles').before(search);
 search.innerHTML='<input aria-label="Buscar personaje" placeholder="Buscar personaje…">'+['Todos','Tanque','Daño','Apoyo','★ Favoritos','En propiedad','Dioses','Mitos','Con estilos'].map((s,i)=>'<button data-r="'+i+'"'+(i===6&&!CHARS.some(c=>c.atlas!=null)||i===7&&!CHARS.some(c=>c.mito)?' hidden':'')+'>'+s+'</button>').join('')+'<span></span>';
 const input=search.firstChild, fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 let tab=0;
 const fav=c=>store('asedio_fav_'+c.id)==='1', xp=c=>Number(store('asedio_mx_'+c.id))||0;
 function filter(){
   let count=0;
   search.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',tab===i));
   for(const el of $('tiles').querySelectorAll('button')){
     const c=CHARS[+el.dataset.i];
     el.hidden=!(fold(c.name+' '+c.weapon).includes(fold(input.value.trim())) &&
       (!tab||tab===8&&(c.id==='kaiju'||SKINS[c.id]?.length>1)||tab===6&&c.atlas!=null||tab===7&&c.mito||tab===4&&fav(c)||tab===5&&isUnlocked(c.id)||roleOf(c.id)===['','tanque','dano','apoyo'][tab]));
     if(!el.hidden) count++;
   }
   search.lastChild.textContent=count?count+' / '+aLaVista().length:'Sin resultados';
 }
 input.oninput=filter;
 input.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){input.value='';filter();input.blur()}};
 search.onclick=e=>{if(e.target.dataset.r){tab=+e.target.dataset.r;filter()}};
 function prueba(i){
   const c=CHARS[i],prev=lastCharIdx;
   lobbyPick(i,Armario.vista);lastCharIdx=prev;store('asedio_pj',String(prev));
   game.preview=true;me.x=ARENA.x+120;me.y=ARENA.y+275;giveLobbyUlt(me);updateCam();
   banner('Prueba · '+c.name,'E para cargar la ulti · Esc para volver')
 }
 function reward(){
   if(game.rewarded||game.lobby||game.inspect||game.mode==='lab'||game.mode==='hielo')return;
   const c=CHARS.find(q=>q.id===(me.c.de||me.c.id))||me.c;store('asedio_mx_'+c.id,String(xp(c)+stats.kills+stats.bosses*50));
 }
 const quick=document.createElement('div');quick.id='quick';quick.hidden=true;
 quick.innerHTML='<button>V　Vestuario</button><button>B　Mapas</button>';
 document.body.append(quick);
 const end=document.createElement('button');end.className='btn primary';end.textContent='Salir de prueba';end.style='position:fixed;top:15%;left:45%;z-index:9';end.hidden=true;
 document.body.append(end);
 end.onclick=()=>{end.hidden=true;Armario.prueba=null;goMenu();openPanel('menu')};
 setInterval(()=>{end.hidden=!(game.preview&&state==='playing'&&!lobbyPanel)},120);
 const ready=()=>state==='playing'&&game.lobby&&!game.preview&&!lobbyPanel&&!game.inspect&&!MOBILE;
 setInterval(()=>{quick.hidden=!ready()||VW<850},120);
 quick.firstChild.onclick=()=>openPanel('menu');quick.lastChild.onclick=()=>openPanel('mapsPanel');
 window.addEventListener('keydown',e=>{
   if(game.preview&&state==="playing"&&e.code==="Escape"){e.stopImmediatePropagation();end.click();return}
   if($('atlasHome')?.open)return;
   if(route.open){e.stopImmediatePropagation();return}
   if(ready()&&['KeyV','KeyB'].includes(e.code)&&!e.ctrlKey&&!e.metaKey){
     e.stopImmediatePropagation();openPanel(e.code==='KeyV'?'menu':'mapsPanel')
   }
 },true);
 function hud(){
   if(!me||game.lobby||game.inspect||dhOn()||(state!=='playing'&&(state!=='netguest'||game.waiting))||VW<780||VH<490)return;
   ctx.save();ctx.translate(VW-83,158+Math.min(3,players.length-1)*52+(players.length>1?14:0));
   ctx.fillStyle='#061320c9';ctx.strokeStyle='#86d8e888';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.arc(0,0,58,0,TAU);ctx.fill();ctx.stroke();
   for(const J of [false,true]){   // todos los puntos de un color, de una vez
     let hay=false;ctx.beginPath();
     for(const e of enemies){
       if(e.dead||e.vsQ&&e.vsQ.stealth>0||(e.type==='jefe'||e.pk==='copia')!==J)continue;
       const x=(e.x-me.x)*.075,y=(e.y-me.y)*.075;
       if(x*x+y*y>2950)continue;
       const r=J?5:2;ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,TAU);hay=true
     }
     if(hay){ctx.fillStyle=J?'#ffd166':'#ff565f';ctx.fill()}
   }
   for(const o of [game.inv,game.res,...items.filter(i=>i.key==='cofre')])if(o&&!o.f){const u=(o.x-me.x)*.075,v=(o.y-me.y)*.075,h=49/Math.max(49,Math.hypot(u,v));ctx.fillStyle=o===game.inv?'#ff4a55':o===game.res?'#7fe3ff':'#ffc83a';ctx.strokeStyle='#08101c';ctx.lineWidth=1.5;ctx.beginPath();for(const [a,b] of [[0,-6],[5,0],[0,6],[-5,0]])ctx.lineTo(u*h+a,v*h+b);ctx.closePath();ctx.fill();ctx.stroke()}
   if(game.trial&&game.trial.i!==3){
    const r=game.trial,obj=r.mark||r,u=(obj.x-me.x)*.075,v=(obj.y-me.y)*.075,h=49/Math.max(49,Math.hypot(u,v));
    ctx.strokeStyle=Retos.defs[r.i][2];ctx.lineWidth=2;ctx.strokeRect(u*h-4,v*h-4,8,8)
   }
   ctx.fillStyle='#67e8f9';ctx.beginPath();ctx.arc(0,0,4,0,TAU);ctx.fill();ctx.restore();
   if(MOBILE||VW<950)return;
   const m=BIOMES[curBiome]?.mi;
   if((m!=null||game.ruta)&&game.phase!=="boss"&&!(game.banner>0)){
    ctx.save();ctx.fillStyle='#b8d7f0';ctx.font='bold 12px system-ui';ctx.textAlign='center';
    panel(VW/2-160,84,320,26);ctx.fillStyle='#b8d7f0';
    const msg=m!=null?(game.phase==='boss'?'Glifos inactivos':Mitos.worlds[m][4]+(me.nextGlyph>game.t?' · '+Math.ceil(me.nextGlyph-game.t)+' s':' · Disponible')):'Expedición';
    ctx.fillText(BIOMES[curBiome].name+'   /   '+msg,VW/2,101);ctx.restore()
   }
 }
 const route=document.createElement('dialog');route.id='route';document.body.append(route);
 const start=document.createElement('button');start.className='btn';start.textContent='✦ Expedición multiversal · Solo';$('mapButtons').before(start);
 let myth=false;
 const olympus=start.cloneNode();olympus.id='olympus';olympus.textContent='✦ La senda del Olimpo';
 const actions=document.createElement('div');actions.className='nxrow';start.before(actions);actions.append(start,olympus);
 olympus.onclick=()=>{myth=true;choose(false)};
 const node=(k,t)=>'<div class="node"><img alt="" src="'+mapThumb(k).toDataURL()+'">'+t+'</div>';
 function retry(){choose(false)}
 function choose(mid){
   route.innerHTML='<h2>Expedición multiversal</h2><p>5 oleadas　·　Conserva tus mejoras　·　Derrota al jefe</p><div class="path">'+node('bosque','Bosque perdido')+' → <div>'+node('shibuya','Shibuya')+'<div class="node">+ Refugio</div></div> → '+node('nieve','El Muro')+' → <div class="node">☠ Jefe</div></div><p>'+(mid?'Elige la ruta para las oleadas 2 y 3':'Tras la primera oleada podrás elegir entre fuerza y protección.')+'</p>';
   if(myth){
    route.querySelector('h2').textContent='La senda del Olimpo';
    route.querySelector('.path').innerHTML=node('maravillas','Maravillas')+' → <div>'+node('duat','Duat')+node('atlantida','Atlántida')+'</div> → '+node('olimpo','Monte Olimpo')+' → <div class="node">☠ Jefe</div>';
   }
   function option(t,fn){const b=document.createElement('button');b.textContent=t;b.className='go';b.onclick=()=>{route.close();fn()};route.append(b)}
   route.oncancel=e=>{if(mid)e.preventDefault()};
   if(mid){
     option((myth?'Duat':'Shibuya')+' · +25 % daño',()=>{me.dmgMult*=1.25;advance(myth?'duat':'shibuya')});
     option((myth?'Atlántida':'Refugio')+' · Curación y +40 vida máxima',()=>{me.maxHp+=40;me.hp=me.maxHp;advance(myth?'atlantida':'bosque')})
   }else{
     if(!net.role)option('Iniciar con '+CHARS[lastCharIdx].name,()=>{
       const prev=curMode,m=OPT.map;
       if(state!=='gameover')closePanel();
       const ida=()=>{try{curMode='normal';OPT.map=myth?'maravillas':'bosque';newGame(lastCharIdx);if(!nave)Capsula.cae();game.ruta=true;banner('Expedición · 1/5',BIOMES[curBiome].name)}
       finally{curMode=prev;OPT.map=m}},nave=state==='gameover';
       if(nave)Rescate.va(ida);else{mapaSig=myth?'maravillas':'bosque';Precarga.va(ida)}
     });
     option(net.role?'Desconecta el online para jugar · Volver':'Volver',()=>{})
   }
   route.showModal()
 }
 start.onclick=()=>{myth=false;choose(false)};
 function advance(k){
   keys.clear();tappedKeys.clear();mouse.down=false;
   Umbral.carga(k);game.phaseT=Math.max(game.phaseT,4);
   game.portal={x:me.x,y:me.y,t:0,life:1e3,to:k,auto:1,fn(){travelTo(k);nextWave();banner(BIOMES[k].name,'Expedición · '+game.wave+'/5')}}
 }
 function step(){
   if($('atlasHome')?.open)return;
   if(route.open)return true;
   if(game.phase!=='rest')return false;
   if(game.wave===5&&stats.bosses){showGameOver(false);$('overTitle').textContent='¡Expedición completada!';return true}
   if(game.phaseT>.2)return false;
   if(game.wave===1){choose(true);return true}
   if(game.wave===3){advance(myth?'olimpo':'nieve');return true}
   return false
 }
 filter();
 return {retry,hud,step,prueba,filter,reward}
})();
