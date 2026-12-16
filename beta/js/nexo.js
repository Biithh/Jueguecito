'use strict';
window.nexo=(()=>{
 const search=document.createElement('div');
 search.id='nxSearch';
 $('tiles').before(search);
 search.innerHTML='<input aria-label="Buscar personaje" placeholder="Buscar personaje…">'+['Todos','Tanque','Daño','Apoyo','★ Favoritos','En propiedad','Dioses','Mitos','Con estilos'].map((s,i)=>'<button data-r="'+i+'">'+s+'</button>').join('')+'<span></span>';
 const input=search.firstChild, fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 let tab=0;
 const fav=c=>store('asedio_fav_'+c.id)==='1', xp=c=>Number(store('asedio_mx_'+c.id))||0;
 function filter(){
   let count=0;
   search.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',tab===i));
   for(const el of $('tiles').querySelectorAll('button')){
     const c=CHARS[+el.dataset.i];
     if(!el.classList.contains('reworked')){
       el.classList.add('reworked');el.style.setProperty('--tone',c.color);
       el.querySelector('canvas').replaceWith(Taller.icon(skView(c),false,192))
     }
     if(c.mito){el.classList.add('fresh');el.style.setProperty('--tone',c.color)}
     el.hidden=!(fold(c.name+' '+c.weapon).includes(fold(input.value.trim())) &&
       (!tab||tab===8&&(c.id==='kaiju'||SKINS[c.id]?.length>1)||tab===6&&c.atlas!=null||tab===7&&c.mito||tab===4&&fav(c)||tab===5&&isUnlocked(c.id)||roleOf(c.id)===['','tanque','dano','apoyo'][tab]));
     if(!el.hidden) count++;
   }
   showcase();
   search.lastChild.textContent=count?count+' / '+CHARS.length:'Sin resultados';
 }
 input.oninput=filter;
 input.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){input.value='';filter();input.blur()}};
 search.onclick=e=>{if(e.target.dataset.r){tab=+e.target.dataset.r;filter()}};
 function showcase(){
   $('tiles').querySelector('.showcase')?.remove();
   if(tab!==7)return;
   const tile=$('tiles').querySelector('.tile.sel:not([hidden])')||$('tiles').querySelector('.tile:not([hidden])');
   if(!tile)return;
   const c=skView(CHARS[+tile.dataset.i]),sk=SKD[c.skin];
   const box=document.createElement('section');box.className='showcase';box.style.setProperty('--tone',c.color);
   box.innerHTML='<small>MITOS　/　'+sk.name.toUpperCase()+'</small><strong>'+c.name+'</strong><p>'+c.desc+'</p><small>Q　'+c.ult.name+'</small><canvas width="380" height="380"></canvas>';
   $('tiles').append(box);withCtx(box.querySelector('canvas').getContext('2d'),()=>drawAvatar(c,190,190,-.65,{scale:6.3,t:1}))
 }
 function detail(i){
   if(menuSel!==i||$('detail').firstChild?.id==='btnPlay')return;
   const c=CHARS[i],x=xp(c), row=document.createElement('div');
   row.className='nxrow';
   row.innerHTML='<button></button> Maestría '+(1+Math.floor(x/100))+' · '+x%100+'/100 XP<progress max="100" value="'+x%100+'"></progress>';
   const b=row.firstChild, refresh=()=>b.textContent=fav(c)?'★ Favorito':'☆ Favorito';
   b.onclick=()=>{store('asedio_fav_'+c.id,fav(c)?'0':'1');refresh();filter()};refresh();
   $('detail').querySelector('.nxrow')?.remove();
   $('detail').firstElementChild.after(row);
   if(!net.role&&game.lobby){
    const test=document.createElement('button');test.className='tryHero';test.textContent='Probar';
    test.onclick=()=>{
      const prev=lastCharIdx;
      lobbyPick(i);lastCharIdx=prev;store('asedio_pj',String(prev));
      game.preview=true;me.x=ARENA.x+120;me.y=ARENA.y+275;giveLobbyUlt(me);updateCam();
      banner('Prueba · '+c.name,'E para cargar la ulti · Esc para volver')
    };
    row.append(test);
   }
   const details=document.createElement('button');details.textContent='Habilidades';details.onclick=()=>verPulso(i);row.append(details);
   Laureles.menu(row,c,x);showcase();
   $('detail').querySelector('h3').prepend(Taller.icon(skView(c)));
   if(c.atlas!=null){
     const n=c.atlas;
     const card=document.createElement('div');card.className='artBanner';
     card.innerHTML='<div class="folio"></div><div><small>'+Atlas.source(n)+'</small><strong>'+c.name+'</strong><span>'+c.weapon+' · '+c.hp+' PV</span></div>';
     const portrait=Taller.icon(c);portrait.className='folio ink';card.firstChild.replaceWith(portrait);
     $('detail').querySelector('h3').replaceWith(card);
   }
   $('detail').prepend($('btnPlay'));
   $('detail').scrollTop=0;
 }
 function reward(){
   if(game.rewarded||game.lobby||game.inspect||game.mode==='lab'||game.mode==='hielo')return;
   const c=me.c;store('asedio_mx_'+c.id,String(xp(c)+stats.kills+stats.bosses*50));
 }
 const quick=document.createElement('div');quick.id='quick';quick.hidden=true;
 quick.innerHTML='<button>V　Vestuario</button><button>B　Mapas</button>';
 document.body.append(quick);
 const end=document.createElement('button');end.className='btn primary';end.textContent='Salir de prueba';end.style='position:fixed;top:15%;left:45%;z-index:9';end.hidden=true;
 document.body.append(end);
 end.onclick=()=>{end.hidden=true;goMenu();openPanel('menu')};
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
 function portal(){
   ctx.save();ctx.translate(800,800);
   for(let j=0;j<6;j++){
     const a=game.t*.22+j*TAU/6;
     const c=CHARS.find(q=>q.id===Taller.ids[j*4])||CHARS[0];
     ctx.save();ctx.translate(211*Math.cos(a),154*Math.sin(a));
     ctx.fillStyle='#0a1429';ctx.strokeStyle=c.color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,22,0,TAU);ctx.fill();ctx.stroke();
     drawAvatar(c,0,0,Math.PI/2,{scale:13/c.r,t:game.t});ctx.restore()
   }ctx.scale(1,.7);
   ctx.strokeStyle='#75edff';ctx.lineWidth=2;ctx.setLineDash([12,10]);
   for(let j=0;j<2;j++){ctx.lineDashOffset=game.t*(j?25:-25);ctx.beginPath();ctx.arc(0,0,124+j*33,0,TAU);ctx.stroke()}
   ctx.restore();
   for(const k of ['chars','maps','net','gacha']){
    const s=LOBBY[k],a=Math.atan2(s.y-800,s.x-800);
    ctx.save();ctx.translate(800,800);
ctx.rotate(a);ctx.lineWidth=4;ctx.strokeStyle=s.col;
    for(let i=0;i<3;i++){const x=210+((i*53+game.t*60)%159);ctx.beginPath();ctx.moveTo(x,-9);ctx.lineTo(x+10,0);ctx.lineTo(x,9);ctx.stroke()}
    ctx.restore()
   }
 }
 function hud(){
   if(!me||game.lobby||game.inspect||dhOn()||state!=='playing'||VW<780||VH<490)return;
   ctx.save();ctx.translate(VW-83,158+Math.min(3,players.length-1)*52);
   ctx.fillStyle='#061320c9';ctx.strokeStyle='#86d8e888';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.arc(0,0,58,0,TAU);ctx.fill();ctx.stroke();
   for(const e of enemies){
     if(e.dead)continue;
     const x=(e.x-me.x)*.075,y=(e.y-me.y)*.075;
     if(x*x+y*y>2950)continue;
     ctx.fillStyle=e===game.boss?'#ffd166':'#ff565f';ctx.beginPath();ctx.arc(x,y,e===game.boss?5:2,0,TAU);ctx.fill()
   }
   if(game.trial&&game.trial.i!==3){
    const r=game.trial,obj=r.mark||r,u=(obj.x-me.x)*.075,v=(obj.y-me.y)*.075,h=49/Math.max(49,Math.hypot(u,v));
    ctx.strokeStyle=Retos.defs[r.i][2];ctx.lineWidth=2;ctx.strokeRect(u*h-4,v*h-4,8,8)
   }
   ctx.fillStyle='#67e8f9';ctx.beginPath();ctx.arc(0,0,4,0,TAU);ctx.fill();ctx.restore();
   if(MOBILE||VW<950)return;
   const m=BIOMES[curBiome]?.mi;
   if((m!=null||game.ruta)&&game.phase!=="boss"){
    ctx.save();ctx.fillStyle='#b8d7f0';ctx.font='bold 12px system-ui';ctx.textAlign='center';
    panel(VW/2-160,84,320,26);ctx.fillStyle='#b8d7f0';
    const msg=m!=null?(game.phase==='boss'?'Glifos inactivos':Mitos.worlds[m][4]+(me.nextGlyph>game.t?' · '+Math.ceil(me.nextGlyph-game.t)+' s':' · Disponible')):'Expedición';
    ctx.fillText(BIOMES[curBiome].name+'   /   '+msg,VW/2,101);ctx.restore()
   }
   ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
   const cd=t=>t>0?Math.ceil(t)+' s':'Lista';
   const w=Math.min(151,Math.floor((VW-614)/3)),h=VH-45;
   const form=Escena.mode(me),secLeft=form?Escena.cd(me):me.secCd,data=Pulsos.kit(me.c),sec=form||me.evoSec||['paragon','thanos','espina'].includes(me.c.id);
   if(form)data[2]=form;
   [['ESPACIO',cd(me.abCd)],['Q',Math.min(100,Math.floor(me.ult*100))+'%'],['C',sec?cd(secLeft):'Evolución']].forEach(([key,val],i)=>{
     const x=VW/2+(i-1)*w, left=x-w/2+4, a=data[i];
     if(!a)return;
     panel(left,h-30,w-8,58);
     Pulsos.glyph(ctx,me.c,i,left+19,h-9,10);
     ctx.textAlign='left';ctx.fillStyle='#b9eaff';ctx.font='800 10px system-ui';ctx.fillText(key,left+36,h-9,42);
     ctx.textAlign='right';ctx.fillStyle='white';ctx.font='bold 11px system-ui';ctx.fillText(val,left+w-20,h-9,w-84);
     ctx.textAlign='center';ctx.font='bold 12px system-ui';ctx.fillText(a.name,x,h+10,w-21);
     const f=i===1?me.ult:i===2&&!sec?0:1-(i===2?secLeft:me.abCd)/((a.cd||1)*(me.cdMult||1));
     ctx.fillStyle=i===1?'#ffd776':me.c.color;ctx.fillRect(left+8,h+24,(w-24)*Math.min(1,Math.max(0,f||0)),2);
   });ctx.restore()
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
       closePanel();curMode='normal';OPT.map=myth?'maravillas':'bosque';
       try{newGame(lastCharIdx);game.ruta=true;banner('Expedición · 1/5',BIOMES[curBiome].name)}
       finally{curMode=prev;OPT.map=m}
     });
     option(net.role?'Desconecta el online para jugar · Volver':'Volver',()=>{})
   }
   route.showModal()
 }
 start.onclick=()=>{myth=false;choose(false)};
 function advance(k){
   keys.clear();tappedKeys.clear();mouse.down=false;
   curBiome=k;setWorldSize();travelTo(k);nextWave();banner(BIOMES[k].name,'Expedición · '+game.wave+'/5')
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
 return {retry,portal,hud,step,detail,filter,reward}
})();
