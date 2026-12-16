'use strict';
// Vocabulario de trazos compartido por la galería, la barra y el mundo.
// Una terna por ficha: técnica, definitiva, secundaria. No determina impactos.
const Pulsos=(()=>{
 const marks={
 wall:'M-10 -8H10V8H-10ZM-10 0H10M0 -8V0M-5 0V8M5 0V8',
 void:'M-9 5C-21 -12 13 -15 10 0C9 10 -7 12 -6 2C-6 -4 3 -6 3 0L1 2',
 bomb:'M0 -6A7 7 0 1 0 7 1L4 -4 7 -8M-5 -2L-3 -3M7 -10L8 -12M10 -6L12 -7',
 speed:'M-10 5L0 -5 10 5M-7 10L0 3 7 10M-5 -6L0 -11 5 -6',
 fire:'M-3 10Q-12 6 -6 -5L-4 0Q1 -5 -1 -12Q17 5 3 10Q5 6 1 3Q-3 6 -3 10Z',
 star:'M0 -11L3 -4 11 -3 5 2 7 10 0 6 -7 10 -5 2 -11 -3 -3 -4Z',
 ray:'M-3 10L0 -8 3 10M-6 7L-10 -4M6 7L10 -4M-4 -9L-8 -11M4 -9L8 -11',
 note:'M-6 5V-7L7 -10V3M-6 -3L7 -6M-6 5a4 3 -20 1 0 0 .1M7 3a4 3 -20 1 0 0 .1',
 sound:'M-10 -2V2M-5 -6V6M0 -10V10M5 -4V4M10 -7V7',
 blade:'M-8 9L5 -8 10 -10 9 -5 -2 6M-9 -1L1 9',
 sun:'M-5 0A5 5 0 1 0 5 0 5 5 0 1 0 -5 0M-10 0H-8M8 0H10M0 -10V-8M0 8V10M-7 -7L-6 -6M7 7L6 6M7 -7L6 -6M-7 7L-6 6',
 fist:'M-9 3V-5H-5V-8H0V-10H5V-7H9V3L4 9H-4ZM-5 -5V0M0 -8V-1M5 -7V-2M-8 1H1L-2 5',
 moon:'M5 -10A10 10 0 1 0 10 5Q-4 4 5 -10Z',
 orbit:'M-6 0A6 6 0 1 0 6 0 6 6 0 1 0 -6 0M-8 0C-22 15 24 -2 8 -4',
 leaf:'M-7 8Q-14 -7 9 -10Q11 12 -7 8L4 -4M-1 2V-3',
 bolt:'M1 -11L-8 2H-1L-4 11 8 -3H2L6 -11Z',
 pin:'M0 11V-10M-5 -4L0 -10 5 -4M-6 8L-11 -5M6 8L11 -5',
 heal:'M-3 -9H3V-3H9V3H3V9H-3V3H-9V-3H-3Z',
 guard:'M0 -10L9 -6Q9 6 0 11Q-9 6 -9 -6ZM-4 0L-1 3 4 -3',
 web:'M-10 0L-5 -8H5L10 0 5 8H-5ZM-10 0H10M-5 -8L5 8M-5 8L5 -8M-5 0L-3 -4H3L5 0 3 4H-3Z',
 acid:'M0 -11Q-15 7 0 10Q15 7 0 -11ZM-4 2L-2 5',
 claw:'M-10 5Q-7 -7 1 -11M-6 9Q-3 -3 6 -9M0 11Q4 1 11 -5',
 quake:'M-10 -6L-4 -2 -5 4 0 -1 4 5 10 -6M-8 9L-3 6M3 9L6 7M0 -7V-11',
 link:'M-6 0Q-3 -5 1 -1M-8 3Q-10 11 -3 9L2 4 1 2M0 -5L4 -9Q13 -10 8 -2L4 2M-3 3L4 -4',
 ice:'M0 -11V11M-4 -8L0 -5 4 -8M-4 8L0 5 4 8M-10 -6L10 6M-10 6L10 -6M-9 -1L-5 -3 -5 -7M9 1L5 3 5 7M-9 1L-5 3 -5 7M9 -1L5 -3 5 -7',
 gem:'M0 -12L7 -3 0 11 -7 -3ZM0 -12V11M-7 -3L0 1 7 -3',
 clock:'M-9 0A9 9 0 1 0 9 0 9 9 0 1 0 -9 0M0 -6V0L4 3M0 -9V-11',
 wave:'M-11 5Q-7 9 -4 5Q0 9 4 5L10 6M-10 1Q1 1 0 -6Q6 -12 10 -4Q3 -7 5 1',
 card:'M-8 -9H6V10H-8ZM-1 -5L3 0 -1 5 -5 0ZM10 -5V7',
 heart:'M0 -5C-8 -16 -18 -2 0 10C18 -2 8 -16 0 -5Z',
 pixel:'M-10 -10H-2V-2H-10ZM2 -6H8V0H2ZM-7 2H-1V8H-7ZM4 5H9V10H4Z',
 bone:'M-8 3Q-12 1 -10 -3Q-8 -6 -5 -5L4 -5Q8 -8 10 -4L9 0Q12 6 6 5H-5Q-10 9 -8 3Z',
 bloom:'M0 -3C-6 -14 6 -14 0 -3C13 -9 13 3 3 1C13 10 0 14 0 3C0 14 -13 10 -3 1C-13 3 -13 -9 0 -3Z',
 eye:'M-11 0Q0 -13 11 0Q0 13 -11 0ZM-3 0A3 3 0 1 0 3 0 3 3 0 1 0 -3 0',
 wing:'M-1 10Q-12 5 -10 -10L-2 -4V4L-6 0M1 10Q12 5 10 -10L2 -4V4L6 0'
 };
 for(const k in marks)marks[k]=new Path2D(marks[k]);
 const table={
  recluta: 'wall void bomb',
  escopetera: 'speed fire fire',
  mago: 'star fire fire',
  kaiju: 'ray bomb claw',
  rockera: 'note sound sound',
  mono: 'pin sun leaf',
  sombra: 'fist moon link',
  tinta: 'orbit ray guard',
  centella: 'speed void speed',
  caballerito: 'orbit blade moon',
  espina: 'pin blade web',
  chef: 'quake heart bloom',
  forjadora: 'guard quake wall',
  titan: 'speed fist fist',
  jardinero: 'sound leaf acid',
  cazador: 'web eye orbit',
  acechador: 'moon acid pin',
  guerrero: 'ray orbit speed',
  prodigio: 'fist quake wave',
  boxeador: 'bolt eye fist',
  explorador: 'blade pin bomb',
  shinobi: 'pixel void orbit',
  tronador: 'bolt sun bolt',
  armadura: 'pin ray ray',
  elastico: 'speed fist fist',
  motosierra: 'void claw blade',
  cadena: 'link fire void',
  escarcha: 'ice gem wall',
  hechicero: 'void clock link',
  mercenario: 'blade heal bomb',
  velocista: 'speed clock bomb',
  paladin: 'guard quake speed',
  tahur: 'orbit sun star',
  pilota: 'speed bomb guard',
  mancha: 'acid wave acid',
  tirano: 'blade void wave',
  lobo: 'sound moon claw',
  demonio: 'fire sun bomb',
  topo: 'void quake wall',
  paragon: 'ray speed ice',
  aracnido: 'link web web',
  psiquico: 'orbit quake guard',
  embaucador: 'sound fist speed',
  cibernetico: 'speed bolt pixel',
  visor: 'ray sun ray',
  triplet: 'sound sun fist',
  cientifico: 'void orbit pin',
  voltio: 'blade ray speed',
  giro: 'orbit void bomb',
  saltarin: 'quake star leaf',
  gloton: 'void star blade',
  cazadora: 'orbit pin bomb',
  segador: 'blade bone claw',
  anima: 'fist clock fist',
  infinito: 'void orbit sun',
  respiro: 'wave void fire',
  capitan: 'link fist bolt',
  verdugo: 'blade fire orbit',
  huesos: 'bone eye ray',
  karateka: 'fist ray fire',
  minero: 'wall bomb pin',
  taladro: 'void pin void',
  caos: 'clock bomb clock',
  come: 'speed star heart',
  remolino: 'bomb void bomb',
  espartano: 'ice fire blade',
  hermano: 'sound heart void',
  cazaespectros: 'web ray guard',
  coloso: 'quake ray ray',
  conejo: 'void quake heart',
  aventurero: 'speed leaf guard',
  perrito: 'fist quake fist',
  gema: 'guard heart heal',
  arrendajo: 'speed sound orbit',
  mapache: 'fist bolt fist',
  omni: 'clock star gem',
  garras: 'speed claw blade',
  rayo: 'speed bolt void',
  esponja: 'fist orbit acid',
  verde: 'quake sound wall',
  furia: 'wing moon ray',
  sonrisa: 'eye moon sun',
  aura: 'star bolt ray',
  tusk: 'pin void blade',
  gyro: 'wave orbit eye',
  blaster: 'bolt speed ray',
  proyector: 'pixel wall clock',
  impostor: 'void bomb moon',
  isaac: 'bomb fist acid',
  thanos: 'gem star orbit',
  angel: 'wing heal sun',
  medico: 'blade heal heal',
  ingeniero: 'wall pin quake',
  ritmo: 'note sound guard',
  escudera: 'guard fist link',
  bola: 'orbit bomb link',
  estrella: 'orbit star sound',
  golem: 'quake gem wall',
  mechakaiju: 'guard ray claw',
  glacial: 'gem ice pin',
  subaru: 'clock moon fist',
  enten: 'wave blade wave',
  claude: 'pixel sun wall',
  chatgpt: 'void sound pixel',
  grok: 'speed bolt sound',
  gemini: 'star orbit leaf',
  copilot: 'pin wing link',
  perplexity: 'eye web star',
  metaai: 'heart void eye',
  duo: 'sound fire bolt',
  vegeta: 'bomb ray ray',
  mecamaru: 'pixel fist ray',
  broly: 'speed fire ray',
  balatro: 'card star card',
  madeline: 'speed moon wing',
  miku: 'void note note',
  peacemaker: 'sound wing sound',
  kai: 'fire void fire',
  cole: 'quake void wall',
  jay: 'bolt void bolt',
  zane: 'pin void ice',
  reyhielo: 'wall ice gem',
  gunter: 'orbit void speed',
  lich: 'fire bomb eye',
  tron: 'pixel speed orbit',
  dio: 'blade clock sound',
  josuke: 'fist heart heal',
  doraemon: 'void star pixel',
  aang: 'wave void speed',
  frieren: 'guard bloom ray',
  gambito: 'bolt card card',
  shangchi: 'link orbit guard',
  genji: 'guard blade speed',
  joker: 'moon claw blade',
  doom: 'guard eye pin',
  mrbeast: 'orbit card heart',
  bakugo: 'ray bomb bomb',
  gatobotas: 'void star blade',
  deepseek: 'pin void wall',
  siri: 'note sound star',
  alexa: 'wall ray speed',
  piccolo: 'void pin fist',
  medusa: 'eye wall leaf',
  anubis: 'guard moon blade',
  alicia: 'heart card clock',
  wukong: 'speed pixel pin',
  zeus: 'bolt sun guard',
  orfeo: 'note sound sound',
  atlas_0: 'guard pin wall',
  atlas_1: 'wave void wave',
  atlas_2: 'fire void eye',
  atlas_3: 'moon pin star',
  atlas_4: 'sun fire bomb',
  atlas_5: 'claw heart speed',
  atlas_6: 'wing eye star',
  atlas_7: 'gem bloom guard',
 };
 const spec=new Map();
 Object.entries(table).forEach(([id,line],i)=>{
   const seq=line.split(' ');
   if(seq.length!==3||seq.some(k=>!marks[k]))throw Error('Revisar trazos de '+id);
   spec.set(id,{seq,i})
 });
 const tones={ice:'#74eaff',bolt:'#ffcd46',fire:'#ff793f',heal:'#67ffbd',heart:'#ff83bc',acid:'#73f684',wave:'#42d9ff',moon:'#beaeff',sun:'#ffce53',leaf:'#84f193',bloom:'#fea5da',note:'#fb90ed',bone:'#fff1d2',clock:'#ffd875',card:'#ff7b99'};
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const frostHits=new WeakMap();
 const live=new WeakMap(),turn=Math.PI*2;
 function kit(c){
  let s=SKD[c.skin]?.evo?.sec||EVO[c.id]?.sec;
  if(c.id==='paragon')s=['Aliento helado',8,'Congela con una ráfaga de aliento helado.'];
  if(c.id==='thanos')s=['Cambiar gema',0,'Pasa a la siguiente gema del guantelete.'];
  if(c.id==='espina')s=['Herramienta de seda',0,'Usa la herramienta de seda seleccionada.'];
  return [c.ability,c.ult,s&&{name:s[0],cd:s[1],desc:s[2]}];
 }
 function glyph(g,c,s,x,y,r,icon){
  const k=icon||spec.get(c.id)?.seq[s]||'star';
  g.save();g.translate(x,y);g.scale(r/11,r/11);g.lineJoin=g.lineCap='round';g.lineWidth=2;g.strokeStyle=pulsoPal(c)[0];g.stroke(marks[k]);g.restore()
 }
 function paint(g,c,s,t,x,y,R,preview=false,ang=Math.PI/2,style){
  const f=spec.get(c.id);if(!f||t>=1||t<0)return;
  const k=f.seq[s];
  Tecnicas.fx(g,c,s,t,x,y,R,k,f.i,pulsoPal(c)[0],ang,style||(c.id==='kaiju'?gzStyle():null),marks[k],preview)
 }
 function cast(q,s){
  if(q?.c&&{"recluta": "001", "escopetera": "112", "mago": "212", "kaiju": "012", "rockera": "122", "mono": "000", "sombra": "011", "tinta": "001", "centella": "001", "caballerito": "111", "espina": "010", "chef": "001", "forjadora": "011", "titan": "001", "jardinero": "001", "cazador": "000", "acechador": "001", "guerrero": "001", "prodigio": "010", "boxeador": "100", "explorador": "101", "shinobi": "011", "tronador": "000", "armadura": "001", "elastico": "000", "motosierra": "101", "cadena": "001", "escarcha": "112", "hechicero": "112", "mercenario": "001", "velocista": "000", "paladin": "000", "tahur": "012", "pilota": "002", "mancha": "001", "tirano": "011", "lobo": "100", "demonio": "212", "topo": "001", "paragon": "000", "aracnido": "001", "psiquico": "112", "embaucador": "001", "cibernetico": "101", "visor": "000", "triplet": "000", "cientifico": "101", "voltio": "000", "giro": "101", "saltarin": "001", "gloton": "000", "cazadora": "000", "segador": "101", "anima": "001", "infinito": "000", "respiro": "111", "capitan": "000", "verdugo": "001", "huesos": "001", "karateka": "001", "minero": "000", "taladro": "102", "caos": "112", "come": "001", "remolino": "001", "espartano": "000", "hermano": "000", "cazaespectros": "000", "coloso": "100", "conejo": "000", "aventurero": "001", "perrito": "000", "gema": "112", "arrendajo": "001", "mapache": "001", "omni": "000", "garras": "001", "rayo": "000", "esponja": "001", "verde": "001", "furia": "001", "sonrisa": "010", "aura": "222", "tusk": "011", "gyro": "112", "blaster": "001", "proyector": "001", "impostor": "001", "isaac": "000", "thanos": "001", "angel": "011", "medico": "001", "ingeniero": "000", "ritmo": "011", "escudera": "001", "bola": "000", "estrella": "001", "golem": "001", "mechakaiju": "100", "glacial": "112", "subaru": "101", "enten": "112", "claude": "112", "chatgpt": "112", "grok": "111", "gemini": "112", "copilot": "111", "perplexity": "111", "metaai": "112", "duo": "011", "vegeta": "100", "mecamaru": "000", "broly": "000", "balatro": "001", "madeline": "000", "miku": "112", "peacemaker": "110", "kai": "110", "cole": "110", "jay": "110", "zane": "000", "reyhielo": "102", "gunter": "000", "lich": "101", "tron": "000", "dio": "001", "josuke": "001", "doraemon": "101", "aang": "000", "frieren": "101", "gambito": "001", "shangchi": "000", "genji": "001", "joker": "101", "doom": "112", "mrbeast": "000", "bakugo": "101", "piccolo": "001", "deepseek": "112", "siri": "111", "alexa": "111", "gatobotas": "001", "medusa": "101", "anubis": "112", "alicia": "001", "wukong": "001", "zeus": "112", "orfeo": "112", "atlas_0": "101", "atlas_1": "112", "atlas_2": "112", "atlas_3": "011", "atlas_4": "112", "atlas_5": "001", "atlas_6": "001", "atlas_7": "111", "gohan": "000", "freezer": "011", "cell": "112", "trunks": "101", "buu": "001", "sasuke": "010", "kakashi": "011", "itachi": "001", "madara": "011", "zoro": "222", "sanji": "000", "ace": "112", "megumi": "001", "nobara": "001", "yuta": "110", "toji": "000", "maki": "000", "zenitsu": "000", "rengoku": "101", "inosuke": "101", "nezuko": "100", "todoroki": "011", "allmight": "000", "ichigo": "001", "levi": "000", "mikasa": "000", "saitama": "000", "genos": "001", "gon": "000", "killua": "100", "giorno": "010", "joseph": "010", "power": "001", "jinwoo": "001", "yor": "011", "fern": "010", "pantera": "100", "bruja": "112", "loki": "001", "venom": "000", "rocket": "000", "tormenta": "111", "magneto": "111", "ghostrider": "001", "moonknight": "001", "omniman": "000", "wonder": "001", "flash": "000", "aquaman": "111", "jokerdc": "101", "harley": "011", "cyborg": "101", "hanzo": "000", "widow": "000", "winston": "000", "kiriko": "101", "junkrat": "000", "jinx": "000", "vi": "000", "luigi": "000", "bowser": "000", "dk": "000", "pikachu": "101", "lucario": "000", "mewtwo": "101", "knuckles": "001", "tails": "000", "spyro": "001", "ratchet": "000", "jefemaestro": "000", "lara": "000", "geralt": "101", "dante": "000", "cloud": "101", "sefirot": "011", "chunli": "101", "raiden": "101", "ezio": "000", "yorha": "001", "jett": "001", "leon": "000", "freddy": "001", "papyrus": "001", "zagreus": "001", "marceline": "000", "patricio": "000", "homer": "001", "shrek": "001", "po": "000", "stitch": "001", "buzz": "000", "zuko": "101", "toph": "001", "korra": "100", "jack": "001", "bill": "012", "perry": "000", "gumball": "001", "yoda": "101", "mando": "000", "harry": "001", "gandalf": "101", "wick": "000", "terminator": "000", "neo": "101", "eleven": "001", "ghostface": "000", "kong": "000", "ghidorah": "000", "mothra": "112", "skibidi": "001", "nyan": "001"}[q.c.id]?.[[0,2,1][s]]==='0')return;
  if(q?.c&&Escena.quiet(q.c.id,[0,2,1][s]))return;
  if(q?.c?.id==='infinito'||q?.c?.id==='kaiju'&&s===0||q?.c?.id==='sasuke'&&s===1)return;
  if(!q||!game||!spec.has(q.c.id)||reduce.matches||OPT.fx==='bajo')return;
  const arr=live.get(q)||[];arr.push({s,c:q.c,t:game.t,x:q.x,y:q.y,ang:q.angle,style:q.gz});live.set(q,arr.slice(-3))
 }
 function visible(q){
  const list=live.get(q);
  return !!list&&list.some(o=>game.t-o.t<[.77,1.13,.62][o.s])
 }
 function draw(cx,cy){
  if(Taller.original||OPT.fx==='bajo'||reduce.matches)return;
  if(game.t<iceUntil&&iceRound===game){
   for(const e of enemies){
    if(e.dead||!e.stun||!(frostHits.get(e)>game.t))continue;
    const r=e.r+4;
    ctx.save();ctx.translate(e.x-cx,e.y-cy);ctx.scale(r/20,r/20);
    ctx.globalAlpha=Math.min(.87,e.stun*2);ctx.beginPath();
    for(let k=0;k<6;k++)ctx.lineTo(21*Math.sin(k*turn/6),24*Math.cos(k*turn/6));
    ctx.closePath();ctx.fillStyle='#22bcfe52';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#a5efff';ctx.stroke();
    ctx.beginPath();ctx.moveTo(-18,10);ctx.lineTo(-8,-17);ctx.lineTo(-18,-10);ctx.fillStyle='#e3ffffb0';ctx.fill();
    ctx.restore()
   }
  }
  if(Fulgor.enabled())return; // El nuevo dibujo del lanzamiento ya está en la capa de suelo.
  for(const q of players){
   const list=live.get(q);if(!list)continue;
   for(const a of list){
    const t=(game.t-a.t)/[.77,1.13,.62][a.s];
    if(t>=0&&t<1)paint(ctx,a.c,a.s,t,a.x-cx,a.y-cy,[74,112,62][a.s],false,a.ang,a.style)
   }
  }
 }
 function floor(cx,cy){
  if(Taller.original||OPT.fx==='bajo')return;
  for(const z of zones)if(z.type==='ice'){
   ctx.save();ctx.translate(z.x-cx,z.y-cy);ctx.rotate(reduce.matches?0:z.t*.12);
   ctx.strokeStyle='#cdf6ff';ctx.globalAlpha=.52*Math.min(1,(z.life-z.t)*3);ctx.lineWidth=1.5;
   ctx.beginPath();ctx.arc(0,0,z.r,0,turn);ctx.stroke();ctx.scale(z.r/12,z.r/12);ctx.lineWidth=.25;ctx.stroke(marks.ice);ctx.restore()
  }
 }
 let iceUntil=0,iceRound=null;
 function freeze(e){iceRound=game;iceUntil=game.t+4;frostHits.set(e,iceUntil)}
 return {visible,kit,glyph,paint,cast,draw,floor,reduce,freeze}
})();
