'use strict';
(()=>{
 const home=document.createElement('dialog');home.id='atlasHome';
 document.body.append(home);
 const chapters=['Anime y series','Videojuegos','Héroes'];
 let current=20;
 const origen=new Map();   // personaje → de dónde sale
 ['Dragon Ball','Dragon Ball','Jujutsu Kaisen','Jujutsu Kaisen','Naruto','One Piece','Dragon Ball','Hora de Aventuras','Hollow Knight','Hollow Knight · Silksong','Sonic','Sonic','Celeste','Undertale','Cuphead','Metroid','Fortnite','Asedio','Asedio','Asedio','Asedio','DC','Marvel','Marvel'].forEach((s,i)=>{const c=CHARS.find(c=>c.id===Taller.ids[i]);c&&origen.set(c,s)});
 const heroes=[...origen.keys()];
 function art(n){
   
   const cv=Taller.icon(heroes[n]);cv.className='folio ink';return cv
 }
 function btn(el,fn){el.onclick=fn;return el}
 const top='guerrero miku psiquico verde capitan sonrisa aura kaiju cadena glacial prodigio tronador explorador aracnido karateka genji mancha espartano verdugo balatro frieren gloton medico respiro'.split(' ');
 const todos=[...new Set([...Firma.ids.map(id=>CHARS.find(c=>c.id===id)),...top.map(id=>CHARS.find(c=>c.id===id)),...CHARS])].filter(Boolean),roster=()=>[...new Set([...todos,...CHARS])].filter(c=>!prestado(c.id));
 const base=c=>skMake(c,SKINS[c.id]?.[0].id);
 const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
 function exhibits(tab,back,list=roster(),page=0){
  const enemy=tab==='Horda',styles=tab==='Estilos',aim=tab==='Puntería',auras=tab==='Auras';
  const big=CHARS.find(c=>c.id==='kaiju'),gods=GZ_STYLES.map(([id,n])=>[big,n,{gzView:id,gzPhase:3},'GODZILLA']);
  const looks=[...gods,...[1,2,3,4].map(f=>[big,'Shin · Fase '+f,{gzView:'shin',gzPhase:f},'EVOLUCIÓN']),
    ...CHARS.flatMap(c=>(SKINS[c.id]||[]).map(d=>[skMake(c,d.id),d.name,{},c.name]))];
  const aurasList=list.map((c,i)=>[base(c),c.name,{auraLevel:1+i%3},['Órbita · Nv. 2','Corona solar · Nv. 5','Aurora · Nv. 10'][i%3]]);
  const arr=auras?aurasList:enemy?Horda.names:styles?looks:list;
  const max=Math.ceil(arr.length/6);page=(page+max)%max;
  home.innerHTML=`<main class="review exhibits"><header><strong>✦　ASEDIO</strong><small>GALERÍA　 /　 ORIGEN</small><button>← Volver</button></header>
   <div class="reviewNav"><h2>${tab}</h2><small>${aim?'Mueve el cursor o arrastra la mira':enemy?'Enemigos de oleada y Guardián':'Vista previa · No cambia el estilo equipado'}</small><button aria-label="Anterior">←</button><b>${page+1}　/　${max}</b><button aria-label="Siguiente">→</button></div><section></section></main>`;
  btn(home.querySelector('header button'),back);
  home.querySelectorAll('.reviewNav button').forEach((el,j)=>btn(el,()=>exhibits(tab,back,list,page+(j?1:-1))));
  const field=home.querySelector('section'),items=[];
  arr.slice(page*6,page*6+6).forEach((m,j)=>{
   const [c,name,o,sub]=enemy?[ETYPES[m],m==='jefe'?'Guardián':ETYPES[m].name,{},m==='jefe'?'JEFE':'HORDA']:(styles||auras)?m:[base(m),m.name,{},''];
   const tile=document.createElement('article');
   tile.innerHTML='<canvas width="620" height="382"></canvas><div><b></b><small></small></div>';
   tile.querySelector('b').textContent=name;tile.querySelector('small').textContent=sub;
   field.append(tile);const cv=tile.firstChild,g=cv.getContext('2d');
   items.push({cv,g,c,m,o,tile});
   if(!aim){
    if(enemy){g.translate(310,191);g.rotate(Math.PI/2);Horda.paint(g,m,0,0,108,c.color,c.dark,false)}
    else if(!auras)withCtx(g,()=>drawAvatar(c,310,c===big?218:192,Math.PI/2,{...o,noShadow:true,t:1,scale:(c===big?67:82)/c.r}))
   }
  });
  if(auras){
   home.querySelector('.reviewNav small').textContent='Pulsa un personaje para cambiar su aura de prueba';
   for(const {o,tile} of items){
    tile.setAttribute('role','button');tile.tabIndex=0;tile.style.cursor='pointer';
    tile.onclick=()=>{
     o.auraLevel=o.auraLevel%3+1;
     tile.querySelector('small').textContent=['Órbita · Nv. 2','Corona solar · Nv. 5','Aurora · Nv. 10'][o.auraLevel-1];
     if(Pulsos.reduce.matches)show(0)
    };
    tile.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tile.click()}}
   }
   function show(ms){
    if(!field.isConnected||!home.open)return;
    for(const {g,c,o} of items){
     g.clearRect(0,0,620,382);
     Laureles.paint(g,o.auraLevel,310,191,139,ms*.001,c.color);
     withCtx(g,()=>drawAvatar(c,310,191,Math.PI/2,{t:ms*.001,noShadow:true,scale:(c.id==='kaiju'?48:66)/c.r}))
    }
    if(!Pulsos.reduce.matches)requestAnimationFrame(show)
   }
   show(0)
  }
  if(aim){
   field.style.touchAction='pan-y';field.style.cursor='crosshair';
   const ret=document.createElement('i');field.append(ret);
   function point(e){
    const box=field.getBoundingClientRect(),x=e?e.clientX:box.left+box.width*.5,y=e?e.clientY:box.top+box.height*.47;
    ret.style.left=x-box.left+'px';ret.style.top=y-box.top+'px';
    for(const {cv,g,c,tile} of items){
     const b=cv.getBoundingClientRect(),a=Math.atan2(y-b.top-b.height*.5,x-b.left-b.width*.5);
     g.clearRect(0,0,620,382);g.save();g.translate(310,191);g.rotate(a);
     g.lineWidth=2;g.strokeStyle='#7bf4da8c';g.setLineDash([9,9]);g.beginPath();g.moveTo(92,0);g.lineTo(380,0);g.stroke();
     g.fillStyle='#98ffe6';g.beginPath();g.moveTo(167,-10);g.lineTo(187,0);g.lineTo(167,10);g.lineTo(173,0);g.fill();g.restore();
     withCtx(g,()=>drawAvatar(c,310,191,a,{t:1,scale:(c.id==='kaiju'?52:76)/c.r,noShadow:true}));
     tile.querySelector('small').textContent=((Math.round(a/Math.PI*180)+360)%360)+'°'
    }
   }
   field.onpointermove=field.onpointerdown=point;
   const ro=new ResizeObserver(()=>{if(field.isConnected)point();else ro.disconnect()});ro.observe(field);point()
  }
  home.scrollTop=0;home.focus({preventScroll:true})
 }
 function compare(page=0,term=''){
  home.style.setProperty('--tone','#6be7dc');
  home.innerHTML=`<main class="review"><header><strong>✦　ASEDIO</strong><small>GALERÍA　 /　 ${aLaVista().length} PERSONAJES</small><button>← Volver</button></header>
  <div class="reviewNav"><h2>Antes y ahora</h2><input placeholder="Buscar personaje o técnica" aria-label="Buscar en la galería"><button aria-label="Anterior">←</button><b></b><button aria-label="Siguiente">→</button></div><section></section></main>`;
  btn(home.querySelector('header button'),()=>book(current));
  const [prev,next]=home.querySelectorAll('.reviewNav button'),input=home.querySelector('input'),grid=home.querySelector('section');
  let matches=roster();
  for(let mode of ['Puntería','Estilos','Horda','Auras']){
   const b=btn(document.createElement('button'),()=>exhibits(mode,()=>compare(page,term),matches.length?matches:roster(),['Puntería','Auras'].includes(mode)?page:0));
   b.textContent=mode;home.querySelector('header').append(b)
  }
  input.value=term;
  function refresh(n){
   term=input.value;
   const list=roster().filter(c=>fold([c.name,c.weapon,...Pulsos.kit(c).map(q=>q?.name)].join(' ')).includes(fold(term)));
   matches=list;
   const max=Math.max(1,Math.ceil(list.length/6)),num=k=>String(k).padStart(2,'0');
   page=(n+max)%max;
   home.querySelector('.reviewNav b').textContent=num(page+1)+'　/　'+num(max);
   prev.disabled=next.disabled=max===1;grid.replaceChildren();
   if(!list.length)grid.textContent='Sin resultados. Prueba otro nombre.';
   for(const hero of list.slice(page*6,page*6+6)){
    const c=base(hero),tile=btn(document.createElement('button'),()=>skills(hero,()=>compare(page,term)));
    tile.style.setProperty('--tone',c.color);
    tile.innerHTML='<span>ALPHA 6</span><span>ACTUAL</span><b>'+c.name+'<em>Habilidades　↗</em></b>';
    tile.append(Taller.icon(c,'a6'),Taller.icon(c));grid.append(tile)
   }
  }
  input.oninput=()=>refresh(0);btn(prev,()=>refresh(page-1));btn(next,()=>refresh(page+1));refresh(page);
  if(home.open)home.focus({preventScroll:true});home.scrollTop=0
 }
 function skills(hero,back,selected=0,equipped=false,style=gzStyle(),phase=gzTestForm()||3){
  const c=equipped?skView(hero):base(hero),slots=c.id==='kaiju'?Firma.kit(c,style,phase):Pulsos.kit(c),index=CHARS.indexOf(hero);
  home.style.setProperty('--tone',c.color);
  home.innerHTML=`<main class="tech"><header><strong>✦　ASEDIO</strong><small>8.2　 /　 HABILIDADES</small><button>← Volver</button></header>
    <div class="lab"><div class="stage"><canvas width="920" height="920"></canvas><div><small>EFECTO DE ACTIVACIÓN</small><h2></h2></div></div>
    <article><small>FICHA　${String(index+1).padStart(3,'0')}　 /　 ${aLaVista().length}</small><h1>${c.name}</h1><p>${c.weapon}　 ·　 ${c.hp} PV</p><section></section>
    <div class="aRow"><button class="bright">Vestuario　→</button><button>Ver galería</button></div></article></div></main>`;
  const select=q=>home.querySelector(q);
  btn(select('header button'),back);
  const elenco=NV.defs.some(d=>d.id===c.id);
  if(elenco){
    select('.tech').classList.add('elenco');
    slots.push({name:c.weapon})
  }
  if(!slots[selected])selected=0;
  const featured=elenco||Firma.ids.includes(c.id);
  if(featured){
   const picker=document.createElement('select');picker.className='pick81';picker.setAttribute('aria-label','Personaje');
   for(const id of Firma.ids)picker.add(new Option(CHARS.find(v=>v.id===id).name,id));
   const grupo=document.createElement('optgroup');grupo.label='Elenco · '+NV.defs.length;
   for(const d of [...NV.defs].sort((a,b)=>a.name.localeCompare(b.name,'es')))grupo.append(new Option(d.name,d.id));
   picker.append(grupo);
   picker.value=c.id;
   picker.onchange=()=>skills(CHARS.find(v=>v.id===picker.value),back,slot);
   const toggle=btn(document.createElement('button'),()=>{
    Firma.setMotion(!Firma.enabled());skills(hero,back,slot,equipped,style,phase)
   });
   toggle.className='motion81';
   toggle.textContent=Firma.enabled()?'Pausar efectos':'▶ Activar animaciones';
   select('header button').before(picker,toggle);
   select('.stage small').textContent=Firma.enabled()?(elenco?'INICIO DE LA TÉCNICA · A ESCALA':'EFECTOS ACTIVOS · DEMOSTRACIÓN A ESCALA'):'EFECTOS EN PAUSA · PULSA ACTIVAR ANIMACIONES';
  }
  if(c.id==='kaiju'){
    const panel=document.createElement('div');panel.className='variants';select('.lab article p').replaceWith(panel);
    function options(label,arr,val,change){
     const el=document.createElement('select');el.setAttribute('aria-label',label);
     for(const [id,n] of arr)el.add(new Option(n,id));
     el.value=val;el.onchange=()=>change(el.value);panel.append(el)
    }
    options('Estilo',GZ_STYLES,style,v=>skills(hero,back,slot,equipped,v,phase));
    if(style==='shin')options('Fase',[1,2,3,4].map(f=>[f,'Fase '+f]),phase,v=>skills(hero,back,slot,equipped,style,+v))
  }
  btn(select('.aRow button'),()=>openWardrobe(hero));
  btn(select('.aRow button:last-child'),()=>compare(Math.floor(roster().indexOf(hero)/6)));
  const cv=select('canvas'),g=cv.getContext('2d'),art=Taller.icon(c,false,520,Math.PI/2,{gzView:style,gzPhase:phase});
  const form=['psiquico','sonrisa','kaiju'].includes(c.id)?Taller.icon(c,false,520,Math.PI/2,{pl:{overflow:1},trueForm:true,lit:1,gzView:style,gzPhase:phase}):null;
  let start=performance.now(),slot=selected;
  function set(i){
    slot=i;start=performance.now();select('.stage h2').textContent=slots[i].name;
    home.querySelectorAll('.lab section button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i));draw(start+430)
  }
  slots.forEach((v,i)=>{
   if(!v)return;
   const b=btn(document.createElement('button'),()=>set(i));
   const hint=i===3?'Ataque básico':i===1?'Definitiva':i===2&&!['paragon','thanos','espina'].includes(c.id)?'Evolución':'Técnica';
   b.innerHTML=`<canvas width="96" height="96"></canvas><div><small>${['ESPACIO','Q','C','CLIC IZQ.'][i]}　 /　 ${hint}${v.cd?'　·　'+v.cd+' s':''}</small><strong>${v.name}</strong><p>${v.desc||''}</p></div>`;
   Pulsos.glyph(b.firstChild.getContext('2d'),c,i,48,48,33,elenco?['bolt','sun','gem',c.kind==='melee'?'fist':'ray'][i]:null);select('.lab section').append(b)
  });
  function draw(now){
   const t=(featured?!Firma.enabled():Pulsos.reduce.matches)?.52:(Math.max(0,now-start)%1980)/1630;
   g.clearRect(0,0,920,920);
   if(elenco){
     withCtx(g,()=>KitVistas.muestra(c,[1,3,2,0][slot],Math.min(t,1)));
     return
   }
   Pulsos.paint(g,c,slot,t,460,460,[293,314,271][slot],true,Math.PI/2,style);
   const size=slot===1?335:307;
   const sprite=slot===1&&form?form:art;
   g.drawImage(sprite,460-size/2,460-size*.53,size,size)
  }
  function frame(t){
   if(!cv.isConnected||!home.open)return;
   draw(t);if(featured?Firma.enabled():!Pulsos.reduce.matches)requestAnimationFrame(frame)
  }
  set(selected);requestAnimationFrame(frame);if(home.open)home.focus({preventScroll:true});home.scrollTop=0
 }
 function openWardrobe(c){
  home.close();openPanel('menu');$('nxSearch').firstChild.value='';$('nxSearch').querySelector('[data-r="0"]').click();showDetail(CHARS.indexOf(c));$('tiles').querySelector('.sel')?.scrollIntoView({block:'nearest'})
 }
 window.verPulso=i=>{skills(CHARS[i],()=>home.close(),0,true);if(!home.open)home.showModal()};
 function book(n){
   current=(n+heroes.length)%heroes.length;
   const c=heroes[current],open=isUnlocked(c.id);
   home.style.setProperty('--tone',c.color);
   home.innerHTML=`<main class="aCover"><header><strong>✦　ASEDIO</strong><small>ALPHA　8.2　 /　 ORIGEN</small><button data-a="fx81">Animaciones</button><button data-a="compare">Antes y ahora</button><button data-a="skills">Habilidades</button><button data-a="base">Ir al Nexo　↗</button></header>
   <div class="aHero"><div class="aArt"></div><article><small>COLECCIÓN　0${1+(current>>3)}　 /　 ${chapters[current>>3]}</small>
   <h1>${c.name}</h1><p class="aOrigin">${origen.get(c)}</p>
   <div class="aTags"><b>${ROLES.find(q=>q[0]===roleOf(c.id))[1]}</b><span>${c.weapon}</span><span>${c.hp} PV</span></div>
   <p class="aDesc"><b>${c.ult.name}</b>　${c.ult.desc}</p>
   <div class="aRow"><button class="bright" data-a="trial">${open?'Jugar retos':'Probar en la base'}　→</button><button data-a="menu">Vestuario · ${aLaVista().length}</button><button data-a="map">Mapas</button></div></article></div>
   <footer><div class="chapters"></div><div class="aList"></div><div class="aBottom"><span></span><span>←　→　 Cambiar personaje　 ·　 Esc　Nexo</span></div></footer></main>`;
   const find=k=>home.querySelector('[data-a='+k+']');
   btn(find('base'),()=>home.close());
   btn(find('fx81'),show81);
   btn(find('compare'),()=>compare());
   btn(find('menu'),()=>openWardrobe(c));
   btn(find('skills'),()=>skills(c,()=>book(current)));
   btn(find('map'),()=>{home.close();openPanel('mapsPanel')});
   btn(find('trial'),()=>{if(open)return challenges(CHARS.indexOf(c),true);find('menu').click();queueMicrotask(()=>$('detail').querySelector('.tryHero')?.click())});
   home.querySelector('.aArt').append(art(current));
   chapters.forEach((s,i)=>{const b=btn(document.createElement('button'),()=>book(i*8));b.textContent='0'+(i+1)+'　'+s;b.classList.toggle('on',i===(current>>3));home.querySelector('.chapters').append(b)});
   for(let i=current-current%8,n=Math.min(i+8,heroes.length);i<n;i++){
    const b=btn(document.createElement('button'),()=>book(i));b.classList.toggle('on',i===current);b.style.setProperty('--tone',heroes[i].color);b.append(art(i));
    const label=document.createElement('span');label.textContent=heroes[i].name;b.title=label.textContent;b.append(label);home.querySelector('.aList').append(b)
   }
 }
 function challenges(index,fromBook){
   const c=CHARS[index];home.style.setProperty('--tone',c.color);
   home.innerHTML=`<main class="challenge"><header><strong>✦　ASEDIO</strong><small>ATLAS　/　RETOS EN SOLITARIO</small><button>← Volver</button></header>
   <h2>Elige tu reto</h2><p>Juegas con <b>${c.name}</b> en la Cámara del Atlas. Completa el objetivo para ganar 150 monedas extra.</p>
   <section></section><p>${net.role?'Desconecta tu sala online para jugar.':'Puedes usar cualquier personaje equipado desde el vestuario.'}</p></main>`;
   btn(home.querySelector('button'),()=>fromBook?book(current):home.close());
   Retos.defs.forEach(([name,desc,col],i)=>{
    const b=btn(document.createElement('button'),()=>{home.close();if(fromBook)lobbyPick(index);Retos.launch(i)});
    b.disabled=!!net.role;b.style.setProperty('--accent',col);
    b.innerHTML=`<small>0${i+1}　 /　 ${['90 s','100 s','80 s','18 s +'][i]}</small><i>${['♜','◎','⚑','◷'][i]}</i><h3>${name}</h3><p>${desc}</p><small>Récord　${store(Retos.key(i))||0} pts</small><strong>Jugar　→</strong>`;home.querySelector('section').append(b)
   });
   if(!home.open)home.showModal()
 }
 window.addEventListener('keydown',e=>{if(!home.open)return;e.stopPropagation();if(['INPUT','SELECT'].includes(e.target.tagName))return;
 if(home.querySelector('.review')&&['ArrowRight','ArrowLeft'].includes(e.code)){e.preventDefault();home.querySelectorAll('.reviewNav button')[+(e.code==='ArrowRight')].click()}
 if(home.querySelector('.tech')&&['Space','KeyQ','KeyC'].includes(e.code)){e.preventDefault();home.querySelectorAll('.lab section button')[['Space','KeyQ','KeyC'].indexOf(e.code)]?.click()}
 if(home.querySelector('.aCover')&&['ArrowRight','ArrowLeft'].includes(e.code)){e.preventDefault();book(current+(e.code==='ArrowRight'?1:-1))}},true);
 function display(){book(current);home.showModal()}
 const quick=$('quick');
 for(const [text,fn] of [['✦ Galería',display],['Retos',()=>challenges(lastCharIdx,false)]]){
 const b=btn(document.createElement('button'),fn);b.textContent=text;quick.append(b)
 }
 const b=btn(document.createElement('button'),()=>challenges(lastCharIdx,false));b.className='btn';b.id='newTrials';b.textContent='Retos del Atlas';$('olympus').after(b);
 function show81(){
  if(!home.open)home.showModal();
  skills(CHARS.find(v=>v.id==='kaiju'),()=>book(current),0,false,gzStyle(),gzTestForm()||3)
 }
 if(location.hash==='#animaciones')show81();
})();
