'use strict';
// Cuerpo, atuendo, accesorios, manos y cabeza se dibujan en una única pasada.
// Coordenadas locales de 16 unidades. El frente es +Y y el centro es la colisión.
const Figuras=(()=>{
 const ink='#110e1b',cream='#fff5d5',cyan='#5af1ff',gold='#ffd25d',red='#ff4259',white='#f6fbff';
 const paths=new Map();
 function tr(d,f,b=ink,w=1.15){
  let a=paths.get(d);if(!a){a=new Path2D(d);paths.set(d,a)}
  if(f)Estilo.llena(ctx,a,f,d);if(b){ctx.strokeStyle=b;ctx.lineWidth=w;ctx.stroke(a)}
 }
 const ln=(d,c,w=1)=>tr(d,null,c,w);
 const ball=(x,y,r,f,b=ink,w=1)=>hcirc(x,y,r,f,b,w);
 const el=(x,y,u,v,f,b=ink,w=1,a=0)=>hell(x,y,u,v,a,f,b,w);
 function pair(fn){for(let s of [-1,1]){ctx.save();ctx.scale(s,1);fn(s);ctx.restore()}}
 const grad=(a,b)=>Estilo.tinta(a,b);
 function star(x,y,r,col){ctx.save();ctx.translate(x,y);ctx.scale(r/6,r/6);tr('M0 -7L1 -1L6 0L1 1L0 7L-1 1L-6 0L-1 -1Z',col,null);ctx.restore()}
 // corte, equipo, tela, remate
 const gear={
  recluta: 'vest rifle 556734 c5ee63',
  escopetera: 'vest gun 793b28 ffac5c',
  mago: 'robe staff 602ba3 e1bafa',
  kaiju: 'beast claw 243748 80d9ff',
  rockera: 'coat guitar 2a203c ff408e',
  mono: 'ape dart b77536 ffe0ad',
  sombra: 'bat wing 1b263b ffda44',
  tinta: 'short pen df362d fffdee',
  centella: 'runner glove 154ddd e23430',
  caballerito: 'cloak nail 34334d 989ac1',
  espina: 'cloak needle ce283d f7e2c7',
  chef: 'coat knife f0e8d8 d0322f',
  forjadora: 'suit ring 098959 86ffb8',
  titan: 'suit fist 117dcc fadd37',
  jardinero: 'pack bud fffbe1 ff4858',
  cazador: 'plate claw 53665f ff4747',
  acechador: 'tail claw 20203d afef6f',
  guerrero: 'gi ki f0661e 155ddf',
  prodigio: 'vest power 117e71 eb3344',
  boxeador: 'coat fist 181e3b e9314a',
  explorador: 'tunic sword 629c21 ffdd61',
  shinobi: 'scarf knife ff7822 1c285d',
  tronador: 'cape hammer 9c2334 c0e6ff',
  armadura: 'metal blast b41c30 ffd04d',
  elastico: 'short fist d82831 fcea52',
  motosierra: 'coat saw f3efe6 fe610e',
  cadena: 'ninja chain d78515 ffd543',
  escarcha: 'ninja ice 0067a7 85edff',
  hechicero: 'cape runes 9a1635 ffb849',
  mercenario: 'vest twin b62142 20192b',
  velocista: 'runner twin f58020 84f4fd',
  paladin: 'plate maul 616b7e f4aa22',
  tahur: 'coat coin 2a3146 9cf082',
  pilota: 'mech cannon d62976 7affd9',
  mancha: 'pack paint 18283e ff832d',
  tirano: 'cape plasma 262534 ff2241',
  lobo: 'beast claw 778da2 ffc051',
  demonio: 'wing flame 8c172c ff8234',
  topo: 'beast claw 63341d f9c853',
  paragon: 'cape fist c01d32 207bfa',
  aracnido: 'suit web 1a52a1 ef2846',
  psiquico: 'school psi 16172d 8f9cf3',
  embaucador: 'school salt 697182 f08bb6',
  cibernetico: 'runner rifle d7dc40 7fffd5',
  visor: 'suit ray 1a46b2 fdca30',
  triplet: 'wood bat 96522b eebb65',
  cientifico: 'coat portal f9f9e9 59f53b',
  voltio: 'metal cannon 1851c2 6df2ff',
  giro: 'short yo 1e4bb9 e1e4ee',
  saltarin: 'short fire 2767cf fd3737',
  gloton: 'blob none ffaacb f3356d',
  cazadora: 'metal cannon f58d19 51e790',
  segador: 'cloak scythe 302b44 b676eb',
  anima: 'school fist 18193c ffd453',
  infinito: 'school void 1f2043 85e5ff',
  respiro: 'check sword 179965 051629',
  capitan: 'cape twinblade 315f40 eae5d8',
  verdugo: 'plate gun 566933 ff8334',
  huesos: 'coat bone 4990ff e7ffff',
  karateka: 'gi fist fbf8e7 c42d3b',
  minero: 'block pick 16adac 5f4bae',
  taladro: 'mech drill d62a2c f6de4d',
  caos: 'runner spike 191629 fb254f',
  come: 'blob none fadd12 f6ae1d',
  remolino: 'beast fist e6762f 1751bb',
  espartano: 'vest axe 70371d db4643',
  hermano: 'gi fist a3604a 543d77',
  cazaespectros: 'pack proton 96724b 69e1ff',
  coloso: 'mech fist 576173 ffd263',
  conejo: 'beast carrot abbaca f68b34',
  aventurero: 'pack sword 179cd5 79c738',
  perrito: 'blob fist efab2f ffd34a',
  gema: 'short shield c42f58 ffea55',
  arrendajo: 'wing fist 336ac8 f6f8ff',
  mapache: 'tail fist 885637 f0c482',
  omni: 'short watch 181a28 6aea58',
  garras: 'suit claw f4ca2b 284299',
  rayo: 'car none e62326 fbd046',
  esponja: 'block bubble ebd136 c02831',
  verde: 'gi fist 409c35 683b9b',
  furia: 'dragon flame 222337 9ae64a',
  sonrisa: 'show cane f9f6ec f6bb35',
  aura: 'horse hoof 1448d4 ffd036',
  tusk: 'hat spin d8eafb f883b9',
  gyro: 'hat yo 43245e 77ed6b',
  blaster: 'plate fist 1949a5 f92639',
  proyector: 'robe fist 363245 eedb7e',
  impostor: 'pack knife d72639 94eafa',
  isaac: 'blob tear f2ba98 8fcfff',
  thanos: 'plate gems 382974 f4cb52',
  angel: 'wing staff f6ecdf ffd64d',
  medico: 'coat syringe eeebd6 f43a41',
  ingeniero: 'vest wrench b0521e ffc034',
  ritmo: 'runner sound 189450 cefa43',
  escudera: 'plate shield 944323 f8cd51',
  bola: 'mech cannon 5b5e72 ffad52',
  estrella: 'suit shield 164797 ee3f4b',
  golem: 'plate fist 6f608e cc80ff',
  mechakaiju: 'mech missile 758e9e e43543',
  glacial: 'ninja ice 0f327a 85faff',
  subaru: 'runner fist 1b2537 f98824',
  enten: 'coat sword 191c26 f34b38',
  claude: 'drone spark a84f2d ffa06b',
  chatgpt: 'drone spark 176d52 5bffbf',
  grok: 'drone spark 222633 f6f6ff',
  gemini: 'drone spark 54419e e1a1ff',
  copilot: 'drone spark 2464c2 69f6ca',
  perplexity: 'drone spark 166b7a 6df8eb',
  metaai: 'drone spark 6133a2 b27aff',
  duo: 'wing book 65c524 d4fd4e',
  vegeta: 'plate ki 1b3fcd e8eeff',
  mecamaru: 'mech cannon 926135 6fffc9',
  broly: 'gi fist 663591 8bfa43',
  balatro: 'show card 277fd9 fa3352',
  madeline: 'pack gem 527fc3 ef3863',
  miku: 'idol mic 182e41 42efdc',
  peacemaker: 'vest pistol a31d28 f8dc47',
  kai: 'ninja sword c52123 ff982b',
  cole: 'ninja maul 202438 ffbb42',
  jay: 'ninja chain 2149ad 93f2ff',
  zane: 'ninja star eaeffa 86dafa',
  reyhielo: 'robe ice 164da3 fce15b',
  gunter: 'beast bottle 111527 e8f8ff',
  lich: 'cloak flame 2b493e 97ff73',
  tron: 'suit disc 121d34 3df5fe',
  dio: 'coat blade f3be25 53ee96',
  josuke: 'school fist 202451 f5ce42',
  doraemon: 'blob cannon 177bdf fa413c',
  aang: 'robe wind ef7e2b ffd146',
  frieren: 'robe staff ede8dc d59928',
  gambito: 'coat card 804330 f760c7',
  shangchi: 'suit rings a81c2c f0c04a',
  genji: 'plate star 808c93 7ffd3c',
  joker: 'cloak knife 211c32 f52a42',
  doom: 'cape blast 0d7041 c8d6e5',
  mrbeast: 'runner cash 1544b2 f966ae',
  bakugo: 'vest grenade 243638 ff6c29',
  gatobotas: 'cape sword 195564 ffb952',
  deepseek: 'drone spark 193a93 629aff',
  siri: 'drone spark 4d2683 f38fdf',
  alexa: 'drone spark 163a61 4aeaff',
  piccolo: 'cape ki f4eddb 974bd5',
  medusa: 'robe fang 23816a 89ffd7',
  anubis: 'robe seal 222144 fdd359',
  wukong: 'gi rod b92c26 f6c334',
  zeus: 'robe bolt faf7e4 ffd347',
  orfeo: 'robe harp 5c3a86 f2cb4d',
  atlas_0: 'cape spear b62837 ffd477',
  atlas_1: 'robe trident 146483 71ffff',
  atlas_2: 'cloak flame 582978 b883ff',
  atlas_3: 'cloak bow 146741 cbffd9',
  atlas_4: 'robe sun 132c57 eec544',
  atlas_5: 'suit claw 282645 57ffdd',
  atlas_6: 'cape spear 2e465d c9e8ff',
  atlas_7: 'wing gem dc8529 ffd576',
 };
 const looks={
 mqnin:'ninja star 303445 ee3243',mqsni:'vest rifle 335232 b2ce57',mqbum:'ape wing c33230 f8c52a',mqsup:'cape blast 275bd5 e83132',
 lfg2:'short fist b72036 ffc0ce',lfg3:'short fist c92b39 f7d441',lfg4:'gi power 38212f ff3459',lfg5:'gi power fbfaf4 d3a6ff',
 wswm:'metal cannon 50596c ff4a43',wshb:'mech power 94142a ffc556',lkbotw:'tunic bow 0e9aba e1dbab',lktotk:'tunic sword 28715b 68f9cf',mrmiles:'suit web 181928 f12945',skbbeyond:'bat wing 171a2f f92442',
 mz74:'mech missile 9eabbd f33b35',mzmv:'mech blast 343746 ff252d'
 };
 const designs=new Map();
 for(const [id,v] of Object.entries({...gear,...looks})){const [kind,item,a,b]=v.split(' ');designs.set(id,[kind,item,'#'+a,'#'+b])}
 // Materiales, piel y cortes del vestuario del proyecto.
 const alloy=new Set('armadura paladin cazador pilota tirano verdugo taladro coloso bola mechakaiju mecamaru voltio cazadora genji tron blaster golem escudera'.split(' '));
 const paws={lobo:'#879bb1',topo:'#814532',mapache:'#98643c',mono:'#ad602e',gunter:'#242133',conejo:'#b7bcc5',perrito:'#ffbc24',arrendajo:'#4fa2df',remolino:'#de7124',gloton:'#ffa7ce',doraemon:'#319fe2',duo:'#6bc631',furia:'#272535',acechador:'#292834',isaac:'#efb99b'};
 const tones={verde:'#81ca59',piccolo:'#83ce60',espartano:'#e5d7c6',broly:'#cb8956',hermano:'#af7148',ritmo:'#985530',thanos:'#a581c1',esponja:'#ffda30',aura:'#804127',sonrisa:'#ffdb44',medusa:'#77be8f',wukong:'#c47d3e',anubis:'#29304a',atlas_4:'#a96834'};
 const bare=new Set('verde hermano espartano broly thanos isaac'.split(' '));
 const mitts=new Set('centella caos saltarin vegeta conejo doraemon tinta sonrisa'.split(' '));
 const covered=new Set('caballerito espina sombra mercenario garras aracnido visor estrella titan forjadora cadena escarcha glacial jay kai zane cole joker sombra lich segador'.split(' '));
 const cloaks=new Set('robe cloak cape coat tunic check dress show bat'.split(' '));
 // Lo que se ve de la espalda por detrás de la cabeza: músculo a quien va sin camisa y costuras (o su emblema) a los demás.
 function lomo(id,kind,c,B){
  const os=Estilo.mix(c,'#0b0920',.38),cl=Estilo.mix(c,'#ffffff',.26);
  if(bare.has(id)){
   ln('M0 -16V-4',os,1.5);
   pair(()=>{ln('M2.2 -4.4Q3 -10.8 10.4 -11.6',os,1.4);ln('M4.4 -13.8Q7.4 -14.4 9.6 -13.4',cl,1.3)});
   return
  }
  ln('M0 -17.4V-4',os,1.1);pair(()=>ln('M2 -8.6Q8 -9.4 13.6 -12.6',os,1.1));
  if(id==='estrella'){star(0,-12.6,3.9,white);return}
  if(id==='aracnido'){pair(()=>ln('M.6 -13L4.4 -16.4M.8 -12.4L5.6 -13.4M.8 -11.6L5.4 -10M.6 -11L3.8 -7.6','#e02a3a',1));el(0,-12,1.5,2.6,'#e02a3a',ink,.6);return}
  if(kind!=='gi')pair(()=>ln('M4 -15.8Q8.6 -15.6 11.6 -13.8',B,1.3))
 }
 const coletas=wind=>pair(()=>{ctx.rotate(.052*wind);tr('M9 -7C17 -34 29 -21 26 -6Q24 6 30 12Q18 11 18 -8Q18 -15 12 -5Z',grad('#73f7e3','#12949b'));ln('M16 -14Q25 -26 23 -6Q22 1 25 6','#acfbea',1.2);tr('M12 -14L17 -10L14 -4L10 -9Z','#ff438a')});
 function cinta(kind,id,A,wind){
  if(kind==='runner'&&id!=='subaru')return;
  ctx.rotate(wind*.08);tr('M-3 -8Q-15 -28 -26 -20Q-21 -20 -19 -16Q-10 -18 0 -8Q-10 -27 -16 -29Q-5 -29 2 -12Z',id==='karateka'?'#c62238':id==='madeline'?'#f04142':id==='shinobi'?ink:A)
 }
 function cloth(kind,id,A,B,o,t){
  const wind=Math.sin(t*4)*(o.moving?3:1),fur=paws[id],f=tones[id]||fur||'#ffcb9c';
  const gi=kind==='gi',cloak=cloaks.has(kind);
  if(fur){
   if(id==='mono'||id==='mapache'){
    ctx.save();ctx.rotate(wind*.09);
    const curve='M0 -7C-2 -32 28 -33 20 -17Q16 -11 13 -17';
    ln(curve,ink,id==='mapache'?10:6);ln(curve,fur,id==='mapache'?7.6:4);
    if(id==='mapache')ln('M-1 -17L6 -14M7 -28L10 -21M19 -28L16 -21M23 -19L17 -19',ink,3);ctx.restore()
   }
   if(id==='furia'||id==='acechador'){
    ctx.save();ctx.rotate(wind*.08);ln('M0 -6Q-2 -31 -24 -20Q-34 -11 -28 -6',ink,7);ln('M0 -6Q-2 -31 -24 -20Q-34 -11 -28 -6',fur,4);
    if(id==='furia')tr('M-26 -13Q-18 -9 -24 -3L-30 -6L-36 -9L-32 -19Z','#a73b37');ctx.restore()
   }
   if(id==='furia')pair(()=>{ctx.rotate(wind*.03);tr('M9 -7Q22 -28 34 -16Q30 -9 36 4Q27 -4 23 5Q17 0 11 8Z',fur);ln('M11 1Q22 -11 30 -15M24 -10L24 0','#514868',1)});
   el(0,-5,13,13,fur);
   pair(s=>{el(8,-11+s*Math.sin(t*11)*(o.moving?2:0),6,5,id==='gloton'?'#d82c54':id==='gunter'?gold:fur,ink,1.1)});
   if(id==='doraemon'){ln('M-11 9Q0 21 11 9',red,2.4);ball(0,15,2.6,gold)}
   return
  }
  ctx.save();ctx.rotate(wind*.036);
  if(cloak){
   const long=['cloak','robe','cape','bat'].includes(kind);
   const fabric=id==='espina'?'#d51b39':id==='caballerito'?'#434660':id==='respiro'?'#299165':A;
   const trim=['frieren','hechicero','reyhielo','sonrisa','mago'].includes(id)?gold:null;
   Arsenal.cape(long||kind==='check'?kind:'faldon',fabric,o,t,trim);
   if(kind==='check')for(let j=0;j<5;j++)for(let n=0;n<3;n++)if((j+n)%2)tr(`M${-15+j*6} ${-23+n*5.4}h6v5.4h-6Z`,'#0b2a26cc',null);
  }
  if(kind==='wing')pair(()=>{ctx.rotate(wind*.05);tr('M7 0Q16 -6 33 -21Q33 -11 26 -6Q33 -10 32 -7Q26 2 14 4Z',A);ln('M13 -1Q23 -5 28 -12',B,1.4)});
  const shirt=bare.has(id)?f:A;
  if(Equipo.tiene()){   // por detrás del pecho: coletas y cintas; el pecho asoma bajo la barbilla (equipo.js)
   if(id==='miku')coletas(wind);
   if(['shinobi','ninja','runner','scarf'].includes(kind)||id==='karateka'||id==='madeline')cinta(kind,id,A,wind);
   if(id==='aura')tr('M-10 -18L-4 -21L0 -16L5 -21L11 -18L1 -10Z',red);
   Equipo.torax();ctx.restore();return
  }
  el(0,cloak?0:-5,cloak?15:16,cloak?12.6:13,Arsenal.lit(shirt,Arsenal.mix(Arsenal.hex(shirt),'#0b0920',.5),0,-7,17),ink,1.4);if(!cloak)ln('M-12 -11Q-8 -16.4 0 -17','#ffffff4d',1.3);
  if(!cloak)lomo(id,kind,shirt,B);
  if(id==='espartano'){ln('M-12 0L8 -15','#713e31',4);ln('M-14 -7L0 -16','#9d2b26',2)}
  if(gi&&!bare.has(id)){
   el(0,-12,16,8,A);
   ln('M-14 -14Q0 -20 14 -14',B,2.4);
   if(id==='guerrero'){ball(-11,-15,4,cream,ink,.82);ln('M-13 -16H-9M-11 -17V-13M-13 -14H-9',ink,.65)}
  }
  if(id==='psiquico'||id==='infinito'||id==='boxeador'||id==='subaru'){
   const col=id==='boxeador'?'#ad2a38':id==='subaru'?'#ff8b29':'#303044';
   el(0,-14,14,7,A);ln('M-13 -13Q0 -22 13 -13',col,3);
   if(id==='psiquico'){ball(0,-18,1.3,gold);ln('M-12 -14Q0 -19 12 -14','#5d5971',.9)}
  }
  if(id==='aura'){el(0,-13,17,8,A);tr('M-10 -18L-4 -21L0 -16L5 -21L11 -18L1 -10Z',red)}
  if(id==='miku'){tr('M-12 -9L-8 -19L8 -19L12 -9Z','#607381');ln('M-9 -18Q0 -19 9 -18',B,1.6)}
  if(gi&&!bare.has(id)){ln('M-13 -7Q0 -14 9 -15',B,3);ln('M-10 -13Q0 -14 13 -8',B,2)}
  if(kind==='pack'||id==='recluta'||id==='aventurero'){
   const bag=id==='aventurero'?'#74c44e':id==='madeline'?'#ad644c':A;
   el(0,-14,12,6,bag);ln('M-11 -15Q0 -9 11 -15','#30172d70',1.2)
  }
  if(kind==='school'||kind==='coat'||kind==='horse'||kind==='show'){
   ln('M-12 -10Q0 -20 12 -10',B,1.4);ball(0,-15,1.15,gold);
   if(kind==='horse')tr('M-11 -14L0 -21L12 -14L3 -10Z',red)
  }
  if(id==='miku')coletas(wind);
  if(['shinobi','ninja','runner','scarf'].includes(kind)||id==='karateka'||id==='madeline')cinta(kind,id,A,wind);
  ctx.restore()
 }
 // puño de la manga: muñequera, vuelta, brazalete… de cada uno
 const PUÑERA={guerrero:'#19458d',prodigio:'#ce2441',karateka:'#c42d3b',broly:'#8bfa43',vegeta:'#f6fbff',thanos:'#f4cb52',shinobi:'#1c285d',boxeador:'#e9314a',tronador:'#aab6cc',paragon:null,recluta:'#3c4a26',escopetera:'#5b2a1c',explorador:'#8a5a32',mago:'#ffd25d',hechicero:'#ffb849',reyhielo:'#fce15b',frieren:'#ffd25d',espartano:'#8a5a32',estrella:'#ee3f4b',capitan:'#6b4a2c',bakugo:'#ff6c29',aang:'#a85a1c',hermano:null,verde:null,cientifico:null,mercenario:'#20192b',motosierra:'#fe610e',garras:'#284299',prod:null};
 const puñera=(id,B,kind)=>id in PUÑERA?PUÑERA[id]:['robe','coat','gi','vest','plate','runner','tunic','check','school','dress','show'].includes(kind)?B:null;
 // manos con guante de su color
 const GUANTE={doom:'#a8b2c2',tronador:'#ffca9b',titan:'#1d6ac0',estrella:'#d8323f',garras:'#2f55b8',visor:'#fdca30',forjadora:'#f4f6fb',escopetera:'#3a2a26',ingeniero:'#e8b04a',cazaespectros:'#3a3330',joker:'#e0283c',jardinero:'#e8c89a',medico:'#d8453c',segador:'#2a2638',gambito:'#c98a6a',angel:'#f0a83a',mercenario:'#20192b',blaster:'#f92639',verdugo:'#55643a',cazadora:'#f58d19',genji:'#a8b2c2',tron:'#1d2a48',escudera:'#c9ccd6',armadura:'#c41e34',wshb:'#a81c2c'};
 // Samus: el cañón es el propio antebrazo, sale del hombro y acaba en la boca (bocas.js: 16, 30)
 function canonSamus(o){
  const q=o.pl,r=q&&typeof game!=='undefined'&&game?Math.max(0,1-(game.t-(q.portR??-9))/.12)*2.6:0,G=(a,b)=>Estilo.tinta(a,b);
  ctx.translate(16.4,-r);ctx.lineJoin=ctx.lineCap='round';
  tr('M-5.4 -1L-6 6H6L5.4 -1Z','#c96a10',ink,1.3);
  tr('M-6.2 9L-5.6 24.5H5.6L6.2 9Z',G('#2f9e74','#0f4d3c'),ink,1.4);
  ln('M-3.6 11.5L-3.2 22','#a9f5cf',1.5);ln('M2.4 11V22.5','#0f4d3c',1.1);
  tr('M-7.6 4.4Q0 7 7.6 4.4L7 10.6Q0 13 -7 10.6Z',G('#4fc795','#1c6e53'),ink,1.3);ln('M-5.6 7.2Q-3 8.3 -.4 8.4','#d6ffe9',1.2);
  tr('M-6.8 23.4Q0 25.6 6.8 23.4L6.2 29Q0 31.2 -6.2 29Z',G('#4fc795','#1c6e53'),ink,1.3);
  el(0,29,4.3,1.7,'#08231c',ink,.9);el(0,29,2.7,.95,'#8dffc4',null);
  ctx.translate(-.6,r-.6);ctx.scale(1.16,1.16);Equipo.H.esfera(Estilo.tonos('#f58d19'),Estilo.tonos('#51e790'))
 }
 function sleeve(kind,item,s,A,B,o,t,id){
  if(id==='cazadora'&&s>0&&!soloMano){canonSamus(o);return false}
  const fur=paws[id],skin=tones[id]||fur||'#ffca9b',strong=bare.has(id);
  const wrapped=covered.has(id)||kind==='ninja';
  const hand=GUANTE[o.look||id]?GUANTE[o.look||id]:id==='prodigio'?cream:id==='aracnido'&&o.look?ink:mitts.has(id)?cream:id==='aracnido'?(o.look?ink:'#e4363d'):wrapped?A:skin;
  const punch=['fist','power','gems','claw','hoof'].includes(item);
  const swing=o.recoil||0;
  if(id==='shangchi')Equipo.aros(Math.max(0,5-Math.floor(((o.pl?.armaFuera||0)+(s>0?1:0))/2)));
  const cojo=soloMano||arma(item,id,s,o),pm=postura(id,s,o,cojo),sx=strong?14.6:fur?13.5:14;let giro=0,largo=0;
  ctx.translate(sx,pm?-1:(s>0?-.3:-2.3)+Math.sin(t*4+s)*.6);
  if(pm){giro=Math.atan2(sx-pm.x,pm.y+1);largo=Math.hypot(pm.x-sx,pm.y+1);ctx.rotate(giro)}
  else{ctx.rotate(-.16+(swing*.35*(o.swing===s?1:-.1)));if(o.moving)ctx.translate(0,Math.sin(t*12)*s*2.7)}
  if(o.look==='lfg4'&&o.big&&!soloMano){
   el(0,0,6.6,8.2,'#b72532',ink,1.3);
   el(1,3,6.4,8,'#2d1f32','#f65259',.85);
   ln('M-3 -3L1 0L-1 3L5 5','#fa5956',1.14);
   ctx.translate(1,10.4+5*swing+Math.sin(t*7)*.8);
   Escena.fist(0,0,Math.PI/2,6.9,'#36243a');
   ln('M-6 2Q-4 8 3 6','#ff6056',.81);
   return false
  }
  const sleeveless=strong||id==='centella'||id==='elastico'||id==='karateka'||id==='guerrero'||id==='aang';
  const dx=pm?0:4.2,dy=pm?largo:(fur?13.4:16)+(punch?5:-2)*swing+Math.sin(t*3)*.65;   // la mano, delante del hombro
  if(soloMano){   // solo colocarse en la mano: ahí se dibuja el arma, por debajo del brazo y del puño
   if(pm){ctx.translate(0,largo);ctx.rotate(-giro+(pm.a||0));if(pm.k)ctx.scale(pm.k,pm.k)}else{ctx.translate(dx,dy);ctx.rotate(.1)}
   return true
  }
  if(!(fur&&(id==='gunter'||id==='arrendajo')))Estilo.brazo(0,.5,dx,dy-1,strong?8.6:fur?7:7.6,fur||sleeveless?skin:id==='miku'?ink:id==='paragon'?'#275daa':A,puñera(id,B,kind));
  if(Equipo.tiene()&&!fur){}else if(fur){
   if(id==='gunter'||id==='arrendajo'){tr('M-3 -6Q11 -4 4 14Q-2 9 -3 -6Z',fur);if(id==='arrendajo')ln('M0 2L5 4M0 5L4 7',ink,1.6);if(s<0||id==='arrendajo')return false}
   else el(1,2,5.2,7.8,fur,ink,1.2,-.18)
  }else if(strong){
   el(-.4,-.6,6.1,7.4,skin);ln('M-1 -5.4Q3.4 -5.6 4.2 -1.6','#fff7cf60',1.4)
  }else{
   const wide=kind==='robe'||kind==='tunic'||kind==='check';
   const sleeve=id==='miku'?ink:id==='paragon'?'#275daa':sleeveless?skin:A;
   tr(wide?'M-6 -5Q1 -14 5 -5Q6 0 9 7Q1 12 -5 8Z':'M-6 -4Q0 -13 5 -5Q8 1 5 8Q0 11 -4 7Z',Arsenal.lit(sleeve,Arsenal.mix(Arsenal.hex(sleeve),'#0b0920',.5),-1,-3,11),ink,1.3);
   if(sleeveless)tr('M-6 -2Q-8 -10 1 -9Q6 -8 6 -2Q2 -5 -6 -2Z',A);
   if(!sleeveless)ln('M0 -5Q4 -4 4 -1','#fff6df40',1.2);
   if(wide||kind==='gi'||id==='miku'||kind==='horse'||kind==='show'||id==='karateka'||kind==='school'||id==='shinobi'){
    ln('M-3 5Q1 7 6 5',ink,3);ln('M-3 5Q1 7 6 5',kind==='school'?A:id==='karateka'?red:B,1.75)
   }
  }
  if(pm){ctx.translate(0,largo);ctx.rotate(-giro+(pm.a||0));if(pm.k)ctx.scale(pm.k,pm.k)}else{ctx.translate(dx,dy);ctx.rotate(.1)}
  if(id==='aura'){el(0,0,5.4,5,ink);ln('M-3 0Q0 6 3 0',gold,1.4);return false}
  if(fur&&id!=='mono'&&id!=='mapache'&&id!=='conejo'&&id!=='doraemon'){
   if(id!=='gunter')Estilo.puno(fur,5.3);
   if(item==='claw')for(let n=-1;n<=1;n++){ctx.save();ctx.translate(n*2.9,2);tr('M-1 0Q0 6 2 7L1 0Z',cream,ink,.68);ctx.restore()}
   if(item!=='bottle'&&item!=='tear')return false
  }else{
   const size=o.look==='lfg3'?8:strong?6:punch?5.6:5;
   Estilo.puno(hand,size)
  }
  if(item==='claw')for(let n=-1;n<=1;n++){ctx.save();ctx.translate(n*3,3);tr('M-1 0L0 12L1 0Z',white,ink,.65);ctx.restore()}
  if(item==='gems'&&s>0){ball(0,1,5.4,gold);for(let n=0;n<4;n++)ball(-3+n*2,0,1,[red,cyan,'#a737ff','#42fb68'][n],null)}
  if(['ki','power','psi','runes','ring','web','flame','wind','fire','void','spark','blast','ice'].includes(item)){
   if(pm)return false;   // en postura de rayo la energía ya la pone el rayo
   if(swing>.08||o.pl?.overflow>0||o.pl?.abCd>0&&o.pl.abCd>o.pl.c.ability.cd-.48){
    const glow=item==='ki'||item==='ice'?cyan:item==='fire'?red:B;
    Arsenal.halo(0,4,9,glow,.7)
   }return false
  }
  return !['fist','gems','claw','none','glove'].includes(item)
 }
 function back(kind,id,A,B,o,t){
  if(o.soft)return cloth(kind,id,A,B,o,t);
  const wind=Math.sin(t*4)*(o.moving?3:1);
  if(['cape','robe','cloak','bat','coat','dress','tunic','show','check'].includes(kind)){
   ctx.save();ctx.rotate(wind*.038);
   const bat=kind==='bat',large=['bat','cape','cloak'].includes(kind);
   if(!large)ctx.scale(.89,.8);
   tr(bat?'M-14 3L-23 -26Q-11 -19 -9 -28Q0 -21 9 -28Q13 -21 23 -26L14 3Z':'M-14 4Q-15 -12 -21 -24Q-7 -29 2 -25Q14 -28 21 -24L14 4Z',grad(A,ink));
   pair(()=>{tr('M2 -1L9 -21L13 -10L16 -23L18 -17L12 3Z',A,null);ln('M2 -23L9 -24L17 -22',bat?'#5c6288':B,1.15)});
   if(kind==='check')for(let j=-2;j<2;j++)for(let n=0;n<3;n++)hrect(j*8,-24+n*6,8,6,(j+n)%2?ink:A);
   if(kind==='show')pair(()=>ln('M12 -22L11 -11',gold,2));
   ctx.restore()
  }
  if(['dragon','wing'].includes(kind)){
   pair(()=>{ctx.rotate(.1*Math.sin(t*6));tr(kind==='dragon'?'M6 3 Q19 -23 34 -12L36 8Q28 1 24 11L16 3Z':'M6 -2L30 -20L28 -7L33 -12Q28 8 11 10Z',grad(A,ink));ln('M12 1L27 -10L20 0L29 -4',B,1.25)})
  }
  if(['tail','ape','dragon'].includes(kind)||id==='mono'||id==='mechakaiju'||id==='remolino'){
   ctx.save();ctx.rotate(wind*.08);ln('M0 -8Q-4 -28 9 -29Q21 -29 16 -21',ink,6);ln('M0 -8Q-4 -28 9 -29Q21 -29 16 -21',A,3.8);if(id==='mapache'||id==='mechakaiju')ln('M2 -21L7 -18M8 -24L9 -31',ink,2.4);ctx.restore()
  }
  if(kind==='pack'||kind==='vest'||kind==='plate'||kind==='mech'||kind==='metal'){
   hrect(-12,-19,24,17,ink,ink,2,4);hrect(-10,-19,20,10,A,ink,1,3);
   ln('M-8 -16H8',B,2);pair(()=>hrect(9,-17,5,11,A,ink,1.2,1.5))
  }
  if(kind==='ninja'||kind==='scarf'||kind==='runner'){
   ctx.save();ctx.rotate(wind*.07);tr('M-7 -9Q-14 -23 -22 -23L-14 -28L2 -12L11 -20L20 -19L11 -15L8 -8Z',A);ln('M-6 -14L-15 -23M9 -14L14 -17',B);ctx.restore()
  }
  if(kind==='idol')pair(()=>{
   ctx.rotate(.045*wind);tr('M9 -7Q22 -29 24 -14Q25 1 28 13Q18 7 17 -8L13 -1Z',grad('#59fff1','#087796'));ln('M16 -11Q21 -21 21 -11L24 4','#b1fff8',1.25);tr('M12 -12L17 -8L14 -3L9 -9Z','#ff438a')
  })
  if(kind==='drone'){pair(()=>{tr('M6 -12L18 -15L21 -8L20 10L13 14Z',ink,B);ln('M18 -6V5',B,2)});return}
  if(kind==='car'){hrect(-16,-23,32,46,A,ink,2,6);hrect(-18,-24,36,6,A,ink,1.5,2);pair(()=>{hrect(13,-16,6,11,ink);hrect(13,8,6,11,ink);hrect(6,18,7,3,cream)});return}
  if(kind==='blob'){pair(()=>el(8,-10,6,7,B));return}
  if(kind==='horse'||kind==='show'||kind==='school'||kind==='idol'){
   hrect(-12,-21,24,27,A,ink,2,4);tr('M-10 -19L-2 -12H2L10 -19L5 -8H-5Z',kind==='horse'?red:B);
   for(let j=0;j<3;j++)ball(0,-18+j*3,1,gold,ink,.5)
  }
  if(kind==='gi'||kind==='short'||kind==='suit'||kind==='hat'){
   hrect(-13,-16,26,24,A,ink,2,5);tr('M-12 -16L11 -12L12 -7L-12 -10Z',B);ln('M-9 -15L6 -12',cream,.8)
  }
  pair(s=>{
   ctx.translate(8,-12+(o.moving?3*Math.sin(t*13)*s:0));ctx.rotate(-.27);
   el(0,0,5,6,ink);ln('M-3 -3L3 -3',B,1.3)
  })
 }
 function arm(kind,item,s,A,B,o,t,id){
  const steel=['mech','plate','metal'].includes(kind),drape=kind==='robe'||kind==='show'||kind==='horse';
  const power=item==='fist'||item==='power'||item==='claw'||item==='gems';
  const swing=o.recoil||0;
  if(o.soft||alloy.has(id)&&Equipo.tiene()){
   const cojo=arma(item,id,s,o);
   if(cojo){ctx.save();soloMano=true;const ok=sleeve(kind,item,s,A,B,o,t,id);soloMano=false;if(ok){ctx.translate(id==='gunter'?-5:0,id==='gunter'?-6:METE[item]||0);empuna(item,id,A,B,o,swing,t)}ctx.restore()}
   if(!sleeve(kind,item,s,A,B,o,t,id)||cojo)return
  }else{
  const pm=o.pl&&!Bocas.fixed.has(id)?Posturas.mano(o.pl,id,s):null;
  if(pm){ctx.translate(pm.x-1,pm.y-9);ctx.rotate((pm.a||0)*.6);if(pm.k)ctx.scale(pm.k,pm.k)}else{ctx.translate(14,s===1?-.7:-2.7);ctx.rotate(-.13+.05*Math.sin(t*4)+.48*swing*(o.swing===s?1:-.1));
  if(o.moving)ctx.translate(0,Math.sin(t*12)*s*2.7);}
  if(kind==='blob'||kind==='ape'||kind==='beast'||kind==='tail'){
   el(1,4,4.6,6,A,ink,1.4);
  }else if(steel||drape||kind==='vest'){
   if(kind==='horse'||kind==='mech')ctx.scale(1.24,1.15);
   tr('M-6 -6L1 -10L7 -7L8 3L4 8L-5 6Z',grad(A,ink));
   tr('M-5 -6L2 -9L6 -6L7 0L2 3L-6 0Z',A);ln('M-3 -5L2 -7L5 -4',white,.9);
   ln('M-1 4L6 2',B,2);
   if(steel){ball(3,-3,2,B);ball(2.7,-3.3,.7,white,null)}
   if(kind==='horse'){tr('M-4 -6L3 -1L0 5Z',red);for(let n=0;n<3;n++)ball(.5,-3+n*2,.68,cream,null)}
  }else{
   tr('M-5 -8Q4 -11 6 -4L5 8L-3 10L-7 0Z',A);
   ln('M-1 -6L3 -4L3 1',B,1.6);ln('M-2 5L5 4',ink,2.7);ln('M-2 5L5 4',B,1.3);
   if(kind==='idol')ln('M4 1V-2','#ff517a',1.3)
  }
  ctx.translate(1,9+(power?6:-3)*swing+Math.sin(t*3)*.65);
  if(kind==='drone'||kind==='car')return;
  const hand=steel||kind==='ninja'||kind==='bat'||kind==='suit'||kind==='mech'||kind==='vest'||id==='aura'?ink:kind==='show'?gold:['tail','beast','blob'].includes(kind)?A:'#ffc58c';
  const gloves=power||kind==='mech'||id==='aura';
  if(gloves){
   ctx.scale(o.look==='lfg3'?1.64:1,1);
   tr('M-5 -3L1 -5L5 -3L6 3L2 6H-3L-6 3Z',grad(hand,A));ln('M-3 1H3M-1 1V4M2 1V4',B,1);
   if(item==='claw')for(let j=-1;j<2;j++){ctx.save();ctx.translate(j*3.1,3);tr('M-1 0L0 11L1 1Z',white,ink,.65);ctx.restore()}
   if(item==='hoof')ln('M-3 -1V2 Q0 6 4 2 V-1',gold,1.6)
  }else ball(0,1,4,hand,ink,1.3);
  }
  if(item==='rings')return;   // los aros van en el antebrazo (equipo.js)
  if(item==='gems'){ball(0,1,4,gold);for(let n=0;n<4;n++)ball(-3+n*2,0,1,[red,cyan,'#a737ff','#42fb68'][n],null)}
  if(item==='power'||item==='blast'||item==='ki'||item==='psi'||item==='runes'||item==='ice'||item==='void'||item==='flame'||item==='fire'||item==='wind'||item==='ring'||item==='spark'||item==='web'){
   const col=item==='ice'?cyan:item==='void'?(s>0?red:'#4988ff'):item==='ki'?cyan:B;
   ball(0,2,4.5,col,ink,.85);ball(0,2,2,white,null);
   if(item==='ice')tr('M-4 3L0 13L4 3L0 0Z','#97f5ff',white,.85);
   if(item==='fire'||item==='flame')tr('M-3 2Q-8 9 2 14L0 8L5 9L3 0Z','#ff6f23',gold);
   if(item==='psi'||item==='runes'||item==='void'){ctx.rotate(t*s);tr('M0 -7L6 -3V3L0 7L-6 3V-3Z',null,col,1.1);star(6,0,3,cream)}
  }
  if(id==='gyro'){
    if((o.pl?.armaFuera||0)<(s>0?1:2)){ball(0,3,6,'#65be4b');ball(-2,1,2,cream,null)}
    return
  }
  if(sinArma(id,s,o)||s<0&&!DOS.has(item)||cruzada(id,o))return;
  ctx.save();empuna(item,id,A,B,o,swing,t);ctx.restore();
  if(AGARRA.has(item)&&!o.soft)ball(0,1,4.4,id==='triplet'?'#c98a4a':tones[id]||'#e0a37e',ink,1.3)
 }
 // --- armas en la mano: se dibujan ANTES que el brazo y el puño, que se cierran encima del mango
 const AGARRA=new Set('blade sword knife needle twinblade nail plasma pen staff spear trident hammer maul axe scythe pick bat wrench cane rod bow card frame cash guitar mic chain book star saw drill dart bone rifle gun pistol twin cannon missile salt bottle syringe portal sound paint proton harp grenade bud'.split(' '));
 const DOS=new Set(['twin','twinblade','saw','cannon','missile']);
 // cuánto se adelanta el arma en la mano para que se vea la guarda, la boca o la cabeza por delante del puño
 const METE={blade:2.6,sword:2.6,knife:3,needle:2.6,twinblade:2.6,nail:2.6,plasma:3,pen:4,staff:1,spear:0,trident:0,hammer:-1,axe:0,scythe:0,pick:0,bat:4,wrench:1,cane:0,rod:0,bow:0,card:4,frame:4,cash:4,mic:1,chain:2,book:3,star:6,saw:4,drill:4,dart:3,bone:3,rifle:5,gun:5,pistol:4,twin:4,cannon:1,missile:3,bottle:3,salt:3,grenade:4,bud:3,portal:5,sound:5,paint:5,proton:5,syringe:5,harp:4};
 let soloMano=false;
 const sinArma=(id,s,o)=>o.pl?.armaFuera>0&&KitVistas.objeto(id)||id==='aventurero'&&o.pl?.grass>0&&s>0||o.pl?.nuSin>game?.t;   // nuSin: el arma la dibuja su técnica (dioses.js)
 const arma=(item,id,s,o)=>AGARRA.has(item)&&!cruzada(id,o)&&(s>0||DOS.has(item))&&!sinArma(id,s,o);
 // la guitarra va cruzada por delante: el cuerpo a su derecha, el mástil hacia su izquierda; una mano en los trastes y la otra rasgueando
 const cruzada=(id,o)=>id==='rockera'&&!o.look;
 function guitarra(id,A,B,o,t){
  const rc=o.recoil||0;ctx.save();ctx.translate(-10.5,21.4+.35*Math.sin(t*3)+rc*.8);ctx.rotate(-1.78-.07*rc-.22);ctx.scale(1.24,1.24);Arsenal.hold('guitar',id,A,B,o,0);ctx.restore()
 }
 function postura(id,s,o,cojo){
  if(cruzada(id,o)){const rc=o.recoil||0,q=o.pl?Posturas.mano(o.pl,id,s):null;if(q&&(q.y<8||q.o))return q;return s>0?{x:14.4-1.6*rc,y:16.2,a:.55,k:.74}:{x:3.6+1.4*rc,y:18.6+5*rc*Math.sin(rc*6),a:-.75,k:.8}}
  if(Bocas.fixed.has(id)&&!o.look)return Bocas.agarre(id,s,o.pl);
  if(!o.pl)return null;
  const p=Posturas.mano(o.pl,id,s);return p&&cojo&&(p.o||p.d)?{...p,o:0,d:0}:p   // con el arma en la mano no se abre la palma
 }
 function empuna(item,id,A,B,o,swing,t){
  ctx.rotate(-.16+(o.swinging?.45:0));
  if(Arsenal.hold(item,id,A,B,o,swing))return;
  switch(item){
   case 'bud':
    ln('M0 0L2 12','#6ddd55',2);tr('M2 9Q-8 9 -5 3Q1 3 2 9Z','#7fee76');
    el(3,14,5,6,B);tr('M1 14L0 19L6 17L9 12L4 13Z',red);break;
   case 'glove':
    el(0,0,5,6,white);ln('M-3 -3L3 -3M-1 1L0 5M2 1L3 4','#697db9',1);break;
   case 'salt':
    tr('M-5 -2L5 -2L4 9H-4Z',white);hrect(-5,-4,10,3,B,ink,1,1);ln('M-2 2L2 6M2 2L-2 6','#3888ce',1.5);break;
   case 'ray':
    ln('M-2 1L-2 9M2 1L2 9',red,1.3);star(0,7,5,gold);break;
   case 'bone':
    ln('M0 -7V13',ink,6);ln('M0 -7V13',cream,3.8);
    for(let n of [-7,13])for(let f of [-2,2])ball(f,n,2.4,cream,ink,.65);break;
   case 'watch':
    ball(0,0,6,ink,white,1.4);tr('M-3 -3H3L0 0L3 3H-3L0 0Z',B,null);break;
   case 'bubble':
    ball(-1,4,5,'#52d4ff77','#fff9da',1.2);ball(3,12,2.8,'#cc7aff88',cyan,1);star(-3,1,2,white);break;
   case 'spin':
    ball(0,0,6,B);ctx.rotate(t*6);ln('M0 0Q-1 3 2 2Q5 -2 1 -4Q-4 -5 -5 2',cream,1.2);break;
   case 'tear':tr('M0 -6Q-10 5 0 7Q10 5 0 -6Z',cyan);ball(-1,1,1.2,white,null);break;
   case 'gem':tr('M-6 2L-3 -3L5 -3L7 2L0 9Z',B);ln('M-5 2H6M-2 -2L0 7L3 -2',white,.9);break;
   case 'bottle':tr('M-3 0L-3 5L-6 9L-5 17H5L6 9L3 5L3 0Z','#77bf92');ln('M-2 8V13',white,1.4);hrect(-4,1,8,2,gold);break;
   case 'seal':ln('M0 1V12M-4 5H4',ink,4);ln('M0 1V12M-4 5H4',gold,2.2);el(0,0,3.6,4.6,ink,gold,2);break;
   case 'grenade':hrect(-6,-3,12,14,'#335747',ink,1.3,4);ln('M-5 1H5M-5 5H5M-2 -2V9M2 -2V9',ink,1);hrect(-6,8,12,3,B);break;
   case 'star':ctx.rotate(t);tr('M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z',white);ball(0,0,1.8,B);break;
   case 'guitar':
    ctx.rotate(.28);tr('M-4 -3L-9 12L-1 9L7 16L4 1Z',B);ln('M-1 -14V10',ink,4);ln('M-1 -14V10',white,.8);hrect(-3,-16,4,5,B);break;
   case 'harp':
    tr('M-7 -4L-6 5Q0 14 6 5L8 -4L4 -1H-4Z',ink,gold,2);for(let n=-3;n<=3;n+=2)ln('M'+n+' 0V6',cream,.75);break;

   case 'cane':case 'staff':case 'spear':case 'trident':case 'rod':case 'maul':case 'hammer':case 'axe':case 'scythe':case 'pick':case 'wrench':case 'bat':
    ln('M0 -13V17',ink,4);ln('M0 -13V17',item==='bat'?'#d58843':gold,2);
    ctx.translate(0,14);
    if(item==='cane'){ball(0,0,5,gold);ball(-1.6,-1,.64,ink,null);ball(1.6,-1,.64,ink,null);ln('M-2 1Q0 4 2 1',ink)}
    if(item==='staff'){tr('M-6 -5L0 1L6 -5L4 2L0 7L-4 2Z',gold);ball(0,0,3,B,white,.7)}
    if(item==='spear'||item==='trident'){tr('M-3 2L0 12L3 2L0 0Z',cream);if(item==='trident')ln('M-5 9V2H5V9',gold,2)}
    if(['maul','hammer','wrench'].includes(item)){hrect(-8,-5,16,10,'#98a8bf',ink,1.4,2);ln('M-6 -3H6V2',white);ln('M-2 -4V4',B,2)}
    if(item==='axe'||item==='pick'||item==='scythe')tr('M-5 -3Q9 -5 12 5Q5 1 -7 5Z','#b7dff4',ink,1);
    break;
   case 'plasma':case 'blade':case 'nail':case 'sword':case 'needle':case 'knife':case 'twinblade':case 'pen':case 'spike':
    ctx.rotate(.27+swing*.5);
    ctx.scale(item==='needle'?.48:1,item==='knife'||item==='pen'?.64:1);
    tr('M-3 3L-2 18L0 24L3 16L3 3Z',item==='plasma'?red:'#b5c8e3');ln('M0 5L0 21',white,1.2);ln('M-5 4H5',gold,2.4);break;
   case 'pistol':case 'twin':case 'gun':case 'rifle':case 'portal':case 'cannon':case 'sound':case 'missile':case 'paint':case 'proton':case 'syringe':
    ctx.translate(0,-swing*3);if(['pistol','twin'].includes(item))ctx.scale(.78,.68);
    hrect(-4,-3,8,15,ink,ink,1,2);hrect(-3,0,6,7,A);hrect(-2,1,2,6,'#acbccf');
    if(item==='rifle'||item==='gun'){hrect(-2,8,4,12,ink);hrect(-3,16,6,4,'#596883',ink,1,1)}
    if(item==='cannon'||item==='paint'||item==='sound'){hrect(-6,-2,12,13,A,ink,1.4,4);ln('M-3 0H3M-4 7H4',B,2.6)}
    hrect(-3,10,6,2,B);break;
   case 'card':case 'frame':case 'cash':case 'book':
    for(let i=0;i<3;i++){ctx.rotate(.23);hrect(-4,1,8,11,item==='cash'?'#86ec90':white,ink,.8,1);ball(0,6,1.7,i?red:ink,null)}break;
   case 'shield':case 'disc':case 'yo':case 'sun':case 'coin':
    ball(1,2,9,A);ball(1,2,7,B,cream,1.3);ball(1,2,4,ink);star(1,2,4,cream);break;
   case 'mic':
    ctx.rotate(.3);el(0,6,6,9,A);ln('M0 -10V8',B,2.6);ball(0,10,4,ink,B);ln('M-2 10H2',white);break;
   case 'chain':ln('M0 3Q9 15 0 15L-3 11',ink,4);ln('M0 3Q9 15 0 15L-3 11',gold,2);tr('M-6 9L-4 20L0 10Z',white);break;
   case 'wing':case 'bow':tr('M-8 0L0 6L8 0L4 6L0 9L-4 6Z',item==='wing'?ink:gold);break;
   case 'saw':case 'drill':tr('M-5 1L0 20L5 1Z','#8d9cb3');ln('M-4 2L4 5L-2 8L2 11',cream,1.45);break;
   case 'dart':case 'fang':case 'carrot':case 'bolt':tr('M-3 3L0 14L3 3Z',item==='carrot'?'#ff8b21':gold);break;
   default:if(!['fist','power','claw','gems','none'].includes(item))star(0,4,5,B)
  }
 }
 // Fichas específicas. Frente local +Y. Solo se cachean trazados constantes.
 function at(x,y,k,a,fn){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,k);fn();ctx.restore()
 }
 function enamel(a,b,c){
  return Estilo.tinta(Estilo.mix(b,a,.35),c,a)
 }
 const steel=()=>enamel('#f5fcff','#94a4b8','#36425b');
 const night=()=>enamel('#6f819b','#36405a','#15172e');
 function shine(x,y,r,c){
  ball(x,y,r*1.9,c+'36',null);ball(x,y,r,c,null);ball(x-.18*r,y-.25*r,.43*r,white,null)
 }
 function eyes(x,y,col){
  pair(()=>{el(x,y,2,2.7,white,ink,.65);el(x-.22,y+.42,1.31,2,col,null);ball(x-.3,y+.7,.88,ink,null);ball(x-.65,y-.27,.58,white,null);ln('M1 -1Q4 -3 7 -2',ink,1.05)})
 }
 function fist(x,y,col,k=1){
  at(x,y,k,0,()=>{
   el(0,0,4.2,4.8,col);ln('M-2 -2Q0 -4 2 -2','#ffffff61',.85);
   ln('M0 4V2M2 3V1',ink,.65);el(-3,0,1.65,2.5,col,ink,.72,.24)
  })
 }
 function crystal(x,y,k,a,col='#38bfff'){
  at(x,y,k,a,()=>{
   tr('M-3 0L-4 -8L0 -16L4 -7L2 1Z',col,'#103765',.8);
   tr('M0 -16L-1 -5L-4 -8Z',white,null);tr('M0 -16L4 -7L-1 -5Z','#b5fcff',null);
   tr('M-1 -5L2 1L4 -7Z','#0043a469',null);ln('M0 -14L-1 -5L0 0',white,.55)
  })
 }
 function stone(x,y,k,a){
  at(x,y,k,a,()=>{
   tr('M-7 -4L-3 -8L4 -7L8 -3L7 4L2 8L-5 6L-8 1Z',grad('#b4a994','#534641'),'#271f25');
   tr('M-7 -4L-3 -8L4 -7L1 -4L-5 -2L-8 1Z','#d4c8b3',null);
   tr('M4 -7L8 -3L7 4L2 8L4 2L2 -1Z','#534945',null);
   ln('M-6 4L-2 2L-3 -1L1 -3','#493844',1.45);ln('M-6 4L-2 2L-3 -1L1 -3','#fa92ff',.7);
   tr('M-7 -5L-4 -8L1 -7L-1 -5L-3 -6L-5 -3Z','#718342','#384223',.52);ln('M-6 -5L-4 -7H-2','#c0d56f',.75)
  })
 }
 function granite(o,t,r){
  stone(0,0,1.7,-.3);
  pair(s=>{
   crystal(7,-7,.67,.4,'#bc5bef');stone(13,-4,.99,s*.23);
   const pm=o.pl?Posturas.golpe(o.pl,'golem',s):null;if(pm?.y>16)for(let i=0;i<3;i++)stone(13+(pm.x-13)*i/3,1+(pm.y-8)*i/3,.62,i*.8+s);
   at(pm?pm.x:15,pm?pm.y:9+(s===o.swing?r*6:0),pm?.k||1,0,()=>{
    stone(0,0,.94,-.44);for(let i=-1;i<=1;i++)stone(i*3.9,5-Math.abs(i),.31,i*.16)
   })
  });
  tr('M-11 -5L-6 -11L4 -12L11 -6L10 3L7 10L0 12L-7 10L-11 3Z',grad('#beb5a5','#645751'),'#302629',1.5);
  tr('M-10 -5L-6 -10L4 -11L8 -7L-3 -8Z','#ded6c9',null);
  tr('M-8 3L0 5L8 3L6 10L0 12L-6 10Z','#807268');
  ln('M-6 7L-2 6H5L7 7','#30252a',1.7);
  tr('M-9 -6L-7 -10L-2 -11L-3 -8L-5 -9L-6 -6Z','#769141','#384626',.54);
  pair(()=>{tr('M1 0L10 -3L8 4L2 4Z','#342339');ln('M3 2L7 .6','#eb5aff',2.4);ln('M3 2L7 .6','#fff0ff',.94);
   ln('M1 0L8 -4L10 -3','#ded2ba',1.3)});
  tr('M0 0L3 5L-3 5Z','#ac9985','#493735',.8);ln('M-3 -10L0 -7L-2 -5L1 -3','#fa91ff',1.2)
 }
 function iron(o,t,r){   // chapa remachada: hombreras y antebrazos en planos, peto de caldera bajo la mandíbula
  const M='#a3b1be',S='#66788a',Z='#dfe9f0',N='#3b485a';
  pair(s=>{
   const pm=o.pl?Posturas.golpe(o.pl,'coloso',s):null;if(pm?.y>16)Posturas.brazo(pm,13,'#667889',true);
   const x=pm?pm.x:17,y=pm?pm.y-5:9+(s===o.swing?5*r:0);
   ln(`M13.4 -3L${x} ${y}`,ink,9.4);ln(`M13.4 -3L${x} ${y}`,N,7);
   tr('M5 4L5.6 -7L10 -13L17.4 -13.6L22.6 -8.4L23 -1L18.6 4.6L11 6Z',M,ink,1.5);tr('M17.4 -13.6L22.6 -8.4L23 -1L18.6 4.6L13.6 5.6L18.4 -.6L18.6 -8Z',S,null);
   ln('M7.6 -5.4L10.8 -10.4L15.4 -11.2',Z,1.7);ln('M6.4 1.4Q13 4.4 21.6 .4',N,1.3);ball(9.6,-1.2,1,N,null);ball(18,-1.8,1,N,null);
   at(x,y,pm?.k||1,0,()=>{
    tr('M-6.2 -5.4L6.2 -5.4L7 3.6L-7 3.6Z',M,ink,1.4);tr('M2.8 -5.4H6.2L7 3.6H2Z',S,null);ln('M-6.4 -2.4H6.4M-6.8 1H6.8',N,1.2);ln('M-4.4 -4V2.6',Z,1.2);
    ctx.translate(0,7.6);Estilo.puno(M,6.3)
   })
  });
  tr('M-14.6 -8L-16.4 4L-12.6 14L-5.6 19.8H5.6L12.6 14L16.4 4L14.6 -8Q8 -14 0 -14Q-8 -14 -14.6 -8Z',M,ink,1.5);
  tr('M12.4 -6L16.4 4L12.6 14L5.6 19.8H0L8.6 13L12 4Z',S,null);ln('M-13 9.6L-9 14.6L-5 17.6',Z,1.5);
  tr('M-5.6 13.4H5.6L4.4 18.6H-4.4Z',N,ink,1.1);ln('M-3 14.4V17.6M0 14.4V17.8M3 14.4V17.6','#8fa0b0',.9);pair(()=>ball(9.4,13.4,1,N,null));
  ctx.save();ctx.translate(0,-1.4);ctx.scale(1.06,1.06);
  tr('M-12.4 1L-12 -7L-7 -14L0 -16L7 -14L12 -7L12.4 1L10.4 8.4H-10.4Z',M,ink,1.5);tr('M7 -14L12 -7L12.4 1L10.4 8.4H6.4L8.6 1L8 -7L3.6 -15Z',S,null);
  ln('M-9.6 -4L-8.6 -8L-4.4 -12.4',Z,1.8);ln('M0 -15.6V-5',N,1);tr('M-2 -17.6H2L2.6 -13H-2.6Z',S,ink,1);
  tr('M-11 5.4L-4 7.6H4L11 5.4L9.4 11.6L5 14.6H-5L-9.4 11.6Z',S,ink,1.3);ln('M-6.4 11Q0 13 6.4 11',ink,1.2);ln('M-9 7.4L-4 9.2',Z,1.1);
  pair(()=>{ball(5,1,4.7,'#273345',ink,1);ball(5,1,3.7,'#fff0a0',null);ball(4.4,.4,2.5,'#fffef1',null);ball(9,9.4,.7,ink,null)});
  ln('M-10.8 -4.2L-1 -3M10.8 -4.2L1 -3',ink,1.7);
  ctx.restore()
 }
 function saw(t){
  tr('M-2.5 -1H2.5V14A2.5 2.5 0 0 1 -2.5 14Z',steel(),ink,1.5);
  pair(()=>{for(let i=0;i<6;i++)at(2.4,i*2.35+(t%1)*2.35,1,0,()=>tr('M0 0L1.55 1.7L0 1.4Z','#ecf5ff',ink,.48))});
  ln('M0 1V12','#43495a',1.1);ball(0,14,1,'#ffb247',ink,.62);
  tr('M-1 16L0 18L1 16Z',white,ink,.6)
 }
 function denji(o,t,r){
  ball(0,0,15,grad(white,'#8f9ca8'));
  pair(s=>{at(14,3+(o.swing===s?4*r:0),1,-.16+r*.28+s*(o.big?heldSwingRot(o.pl)?.rot||0:0)*.62,()=>{
   el(0,-3,5.1,8,grad(white,'#929ba8'));ln('M-4 0L4 -1M-4 2H4','#566175',.85);
   el(0,5,3.7,5,'#c58164');if(s<0||!o.pl?.armaFuera)at(0,5,.95,0,()=>saw(t*13));ball(0,5,1.9,'#fe6a13')
  })});
  tr('M-3 10H3L1 14L3 19L0 22L-2 18L-1 14Z',ink);
  tr('M-10 -3L-9 -11Q0 -16 9 -11L11 1L7 10L0 12L-8 9Z',enamel('#ffbc44','#f7680c','#922012'));
  ln('M-7 -10V-15H7V-10',ink,2.4);ln('M-6 -15H5','#777481',.65);
  tr('M-10 0L0 4L10 0L8 9L0 12L-8 9Z','#281921');
  pair(()=>{ln('M4 3L8 1',gold,1.4);for(let i=0;i<3;i++)at(4+i*1.8,6-i*.5,1,0,()=>tr('M-1 0L0 2L1 0M-1 4L0 2L1 4',cream,null));
   for(let i=0;i<3;i++)at(5,-7+i*2,1,0,()=>ln('M0 0L3 1',ink,1))});
  at(0,-1,1.32,0,()=>saw(t*15));ball(0,-2,3.3,'#ec5811');ball(0,-2,1.5,steel())
 }
 function hana(){
  ball(0,0,11,grad('#814333','#2e1929'));
  el(0,2,8.7,8.4,grad('#fff2cf','#e8987f'));
  eyes(4,2,'#73342c');ln('M-2 6Q0 8 2 6','#8f3846',.72);
  pair(()=>{
   tr('M8 -2Q10 1 8 10L11 7L13 11L11 -5Z','#592735');
   el(10,-1,2.4,4.6,white);el(10,-1,1.5,3,'#ff438b',ink,.55);
   tr('M4 5L8 3L7 5L5 6Z','#ff1c78',null);ln('M6 6L7 5.5','#ff1c78',.6)
  });
  tr('M-9 0Q-10 -10 0 -11Q9 -10 9 0L4 -2L5 0L-1 -3L-6 0L-5 -3Z',grad('#ac6246','#32162c'));
  ln('M-7 -5Q-4 -9 2 -8','#e09d75',.9);ln('M10 1L8 7H4',ink,.75);ball(4,7,.82,ink)
 }
 function pilot(o,t,r){
  const pink=enamel('#ffd0ed','#ff68ae','#a41564');
  if(o.mech===false){
   ctx.scale(.68,.68);ball(0,1,15,grad('#3187ef','#112076'));
   pair(()=>{tr('M3 9L10 1L16 4L13 11L6 15Z',white);ln('M6 13L13 6','#ff3888',2);ln('M13 8L4 13',ink,6);ln('M13 8L4 13','#225bc8',4);fist(4,13,'#1743ac',.83)});
   at(0,10-r*2,.77,0,()=>{tr('M-3 -3H3L4 10L2 14H-2L-3 10Z',pink);ln('M0 0V10',white,1.2);el(0,13,2.5,1.3,ink)});
   at(0,-2,1.1,0,hana);return
  }
  pair(s=>{
   tr('M5 -5L8 -18L14 -21L13 -12L19 -15L16 -2Z',pink);
   el(11,-11,5,7,white);el(11,-14,4,2.8,ink);el(11,-14,2.9,1.7,cyan,null);
   if(o.dash)tr('M8 -14L11 -27L14 -14Z','#baffff',cyan);
   el(13,2,6,9,pink);ln('M13 -4L17 -1V6',white,1.8);
   at(11.45,12-(-s===o.swing?r*1.6:0),1,.2,()=>{
    tr('M-4 -5H4L5 0L4 10H-4L-5 0Z',night());tr('M-4 -4H4V3L0 6L-4 3Z',pink);
    ln('M-3 6V9M3 6V9',white,1.5);el(0,10,4.2,2.65,ink,'#dbe9ff',.9);el(0,10,2.55,1.2,cyan,null)
   })
  });
  el(0,0,13,16,pink);el(0,-3,10.5,10.6,'#163556',white,1);
  at(0,-3,.74,0,hana);tr('M-9 -6Q-7 -13 3 -12L-7 -1Z','#ceffff5b',null);
  tr('M-11 5Q0 10 11 5L7 14L0 17L-7 14Z',white);
  dvBunny(0,12,1.13,o.pl?.mechDrop&&Math.sin(24*t)>0?'#ab1043':'#f41c85',0)
 }
 function hamster(o,t){
  ball(0,0,17,steel(),ink,1.5);
  if(o.wbClosed){
   // Bola cerrada rodando: la cabina se esconde, solo se ven las placas girando en la dirección de la marcha
   ctx.save();ctx.beginPath();ctx.arc(0,0,16.2,0,TAU);ctx.clip();ctx.rotate(o.wbDir||0);
   const ph=((o.roll||0)%(Math.PI/2))/(Math.PI/2);
   for(const yy of [-8.5,8.5])el(0,yy,15.5,2.2,'#2f6fae',ink,.9);
   ln('M-17 -1.4H17M-17 1.4H17',ink,1.1);
   for(let k=-3;k<=3;k++){const u=(k+ph)/2.4;if(Math.abs(u)>1)continue;const xx=Math.sin(u*Math.PI/2)*16,w=4.2*Math.cos(u*Math.PI/2)+.4,on=k%2===0;
    el(xx,0,w,17,null,'#1d2638cc',1.3);if(on){el(xx,0,w*.55+.3,1.4,gold,null);el(xx,0,w*.55+.3,1.4,null,ink,.5)}
    if(Math.cos(u*Math.PI/2)>.55){ball(xx,-5,1,'#cfd9e6',ink,.5);ball(xx,5,1,'#cfd9e6',ink,.5)}}
   ctx.restore();
   tr('M-12 -5Q-10 -13 -1 -14Q-8 -10 -11 -3Z','#ffffff70',null);ln('M-13 -2Q-12 -10 -4 -13',white,.9);
   ball(0,0,17,null,ink,1.5);return
  }
  at(0,0,1,o.roll??(o.moving?t*3:0),()=>{
   pair(()=>{
    tr('M5 -15Q20 -9 15 7L11 11L8 8L10 -5Z',enamel('#8eecff','#337bc0','#153567'));
    ln('M10 -10Q16 -3 13 3','#94eeff',.88);
    ball(12,-6,1.2,steel());ball(12,5,1.2,steel());
    tr('M0 11L11 8L13 11Q9 16 0 16Z',gold);
    ln('M2 12L4 15M7 11L9 13',ink,2.15);
    ln('M1 -14L5 -13',ink,1.4)
   })
  });
  ball(0,-1,11,grad('#76dfea','#14305d'),ink,1.55);
  pair(()=>{ball(6,-6,3.8,'#ce7635');ball(6,-6,2.25,'#ffaeae',null)});
  el(0,0,8.3,7.8,grad('#ffcc77','#b54f1d'));
  pair(()=>{
   el(4,3,4.7,3.7,'#fff0c9',null);el(3.8,-.25,1.52,2,ink,null);ball(3.4,-.9,.65,white,null);
   ln('M2 -3L5 -4','#76311d',.94);ln('M5 3L9 2M5 4L9 5','#9a522a',.6)
  });
  tr('M-1 4H1V7H-1Z',white,ink,.5);ln('M-3 3Q-2 5 0 3Q2 5 3 3',ink,.74);el(0,2,1.58,1,'#ff998c',ink,.65);
  tr('M-10 -3Q-8 -11 2 -11L-8 2Z','#dbffff55',null);ln('M-9 -5Q-7 -10 -2 -10',white,1)
 }
 function crusader(o,t,r){
  ball(0,0,15,night());
  pair(()=>{
   tr('M5 -8L12 -14L20 -10L23 -1L19 6L10 4Z',steel());
   tr('M9 -7L13 -11L18 -8L20 -2L15 0Z',night(),gold,1.1);
   tr('M12 -4L15 -8L18 -4L16 -5L15 -2Z',gold,null);
   el(14,6,5.6,7,steel());ln('M10 5L14 8L18 5',gold,1.5)
  });
  if(o.pl?.anim?.k!=='slam'){
   const swing=o.big&&o.pl?heldSwingRot(o.pl):null;
   at(0,0,swing?.sc||1,swing?.rot??(-.22+r*.72),()=>{
    ln('M-16 13H21',ink,4.6);ln('M-16 13H21','#7f8eab',2.45);ln('M-15 12H20',white,.55);
    fist(-11,13,night());fist(8,13,night());
    at(20,12,1,0,()=>{
     tr('M-7 -8L-5 -12H5L7 -7V6L9 8V13H-9V8L-7 6Z',steel());
     tr('M-6 -6H6V5L0 9L-6 5Z',night(),gold);ln('M-7 9H7',ink,2);
     pair(()=>{el(3.6,-10,3.2,2.6,ink);shine(3.6,-10,1.6,'#ff8914')});
     tr('M-3 0L0 -4L3 0L0 5Z',gold)
    })
   })
  }
  tr('M-10 -6L-5 -12L0 -16L5 -12L10 -6L8 5L0 11L-8 5Z',steel());
  tr('M-8 -3L0 0L8 -3L7 2L0 5L-7 2Z',ink);
  ln('M-6 0L0 2L6 0','#ffae14',1.45);ln('M-3 1L0 2L3 1',cream,.68);
  tr('M-3 -6L0 -16L3 -6L0 -1Z',gold);tr('M-6 4L0 2L6 4L0 11Z',night());
  ln('M0 4V8M-3 5L-2 7M3 5L2 7','#d1dce5',.7)
 }
 function spiral(o,t,r){
  ball(0,0,15,'#a31522');pair(s=>{
   tr('M8 -4L12 -15L21 -8L18 3L13 6Z',enamel('#ff8545','#eb2433','#7c0016'));
   tr('M11 -6L15 -12L19 -8L14 -3Z',gold);
   at(15,6+(o.swing===s?5*r:0),1,.08,()=>{
    el(0,0,5,7,night());tr('M-5 3L0 20L5 3Z',steel());
    for(let i=0;i<5;i++){
     const f=(i+(t*5)%1)/5;at(0,3+f*16,1-f,0,()=>ln('M-5 -1L5 2','#1af794',2))
    }
    el(0,2,5.2,1.8,'#7bfff3','#028360',.8)
   })
  });
  tr('M-13 -6L0 -10L13 -6L11 9L5 15H-5L-11 9Z',grad('#ff6236','#ae061f'));
  tr('M-10 5Q0 9 10 5L7 11Q0 15 -7 11Z',white);
  ln('M-8 8Q0 11 8 8M0 7V12M4 7V12M-4 7V12',ink,.75);
  pair(()=>{tr('M0 1L17 -6L10 5L4 6Z','#10142a');ln('M4 2L12 -2L7 3','#405488',1.2)});
  at(0,-8,.77,0,()=>{
   ball(0,0,9,grad('#17dfff','#1322a1'));tr('M-6 0L0 -2L6 0L4 6L0 9L-4 6Z',steel());
   ln('M-6 0L0 3L6 0',ink,2.7);ln('M-4 1L0 3L4 1','#30ffa9',1);
   tr('M-10 -7L0 -3L10 -7L5 -1H-5Z',gold);tr('M-3 -5L0 -18L3 -5Z',steel());ln('M-2 -8L2 -9M-1 -11L1 -12','#30ffa9',1)
  })
 }
 function cyberDragon(o,t,r,c){
  const apex=c.skin==='mzmv',light=apex?'#ff3036':'#ffce32';
  const armor=apex?()=>enamel('#cadce7','#66788e','#263046'):steel;
  let x=0,y=-8;
  for(let n=0;n<11;n++){
   const a=.1+n*.115+.22*Math.sin(t*3-n*.4);
   at(x,y,1-.072*n,a,()=>{
    tr('M-6 2L-5 -6H5L6 2Z',armor());
    ln('M-4 -5H4',apex?light:white,1);
    tr('M-2 -2L0 -9L2 -2Z',apex?light:steel(),ink,.72)
   });
   x+=Math.sin(a)*(4-n*.15);y-=Math.cos(a)*(4-n*.15)
  }
  if(apex)at(x,y,.66,1.34,()=>{tr('M-3 3L0 -9L3 3Z',steel());ln('M-2 0L2 -1M-1 -3L1 -4',light,1)});
  el(0,-1,13,16,armor());
  pair(s=>{
   el(10,-6,6,9,armor());ball(12,-5,3.8,night());ball(12,-5,2,steel());
   at(apex?14:12,apex?3+(s===o.swing?r*6:0):4-((o.pl?.mzHand?1:-1)===s?r:0),apex?1.13:1,apex ? .16 : .22,()=>{
    el(0,0,4.6,7,armor());ln('M-4 -1H4M-4 2H4',apex?light:ink,.85);
    for(let i=-1;i<=1;i++)at(i*2.7,5,1,i*.12,()=>{
     tr(apex?'M-1 0L-1 6L1 3V0Z':'M-1 0V6H1V0Z',steel(),ink,.67);if(!apex)el(0,6,.86,.54,ink,null)
    })
   });
   for(let j=0;j<4;j++)at(5,-11+j*4,1,.48,()=>{
    tr('M-2 2L0 -7L3 1Z',apex?'#b52739':steel(),ink,.68);ln('M0 -5L1 0',apex?'#ff6a63':white,.85)
   })
  });
  for(let i=0;i<5;i++)at(0,-13+i*4,1,0,()=>{
   tr(apex?'M-3 1L-2 -7L0 -10L2 -7L3 1Z':'M-4 1L-2 -7H2L4 1Z',armor());ln('M0 -6V0',apex?light:white,1.3)
  });
  at(0,9,1.08,0,()=>{
   tr('M-9 -4L-6 -9L0 -7L6 -9L9 -4L7 3L5 11H-5L-7 3Z',armor());
   pair(()=>{
    tr('M1 0L9 -5L6 2L2 4Z',light);ln('M3 1L6 -1',cream,.9);
    tr('M6 -3L10 -10L10 -3L7 0Z',steel());ball(7,-4,.71,ink,null);
    for(let j=0;j<3;j++)at(5.5,4+j*2,.76,0,()=>tr('M0 -1L2 0L0 1Z',white,ink,.65))
   });
   tr('M-4 4L0 1L4 4L5 9H-5Z',steel());
   if(!apex)pair(()=>{ball(3,4.6,.59,white,ink,.38);ball(4.2,-4,.64,white,ink,.4)});ln('M-3 6V7M3 6V7',ink,1.36);
   ln('M-4 10H4',apex?light:ink,.8);tr('M-2 -3L0 -10L2 -3L0 0Z',steel())
  })
 }
 function hunter(o,t,r){
  ball(0,0,15,night());
  pair(s=>{
   for(let j=0;j<7;j++)at(3+j*1.52,-6+j*.76,1,.36+j*.21,()=>{
    tr('M-1 2Q-4 -7 2 -15Q0 -7 2 2Z','#212437',ink,.76);
    ln('M-1 -7L1 -7',j%2?gold:'#a6afb9',1.4)
   });
   el(14,5,4.7,8,steel());fist(14,11+(s===1?r*4:0),'#93835e')
  });
  at(14,7+r*4,1,.13+(o.big?heldSwingRot(o.pl)?.rot||0:0)*.68,()=>{
   tr('M-4 -4H4V3H-4Z',night());pair(()=>tr('M1 1L1 16L3 11V1Z',steel(),ink,.7))
  });
  tr('M-12 -4Q-11 -15 0 -13Q12 -14 12 -3L10 4L6 5L4 12L0 14L-5 12L-7 5L-10 4Z',steel());
  pair(()=>{
   tr('M1 2L10 -2L7 3L3 4Z',ink);ln('M1 0L9 -4','#e4ede8',1.1);
   tr('M2 5L7 4L4 11L2 12Z',night(),ink,.7);ln('M3 7L5 6M3 9L4 8','#acbac7',.66)
  });
  ln('M0 5V12','#475460',1);for(const [x,y] of [[-6,-7],[-4,-7],[-5,-5]])shine(x,y,.72,'#ff182b');
  at(-15,-6,1,-.12,()=>{
   tr('M-4 -5H4L5 1L3 9H-3L-5 1Z',steel());ln('M-4 0H4M-3 3H3',ink,1);
   el(0,9,3.5,2.4,ink);shine(0,9,1.7,cyan)
  })
 }
 function xeno(o,t,r){
  const shell=()=>enamel('#516076','#191f30','#050812');
  at(0,-7,1,.18*Math.sin(t*3),()=>{
   const tail='M0 2C-6 -16 21 -27 25 -10Q27 -3 23 3';
   ln(tail,ink,5);ln(tail,'#526079',3);ctx.setLineDash([1,1.1]);ln(tail,'#101323',3.6);ctx.setLineDash([]);
   tr('M25 0L26 5L20 12L21 3Z',shell())
  });
  ball(0,0,14,shell());
  pair(s=>{
   for(let i=0;i<2;i++)at(8+i*4,-4,1,.22+i*.19,()=>{
    ln('M0 4V-9',ink,5.5);ln('M0 4V-9','#414a60',3.5);el(0,-9,2.4,1.5,ink,'#758597',.79)
   });
   at(14,5+(s===o.swing?r*5:0),1,.25,()=>{
    el(0,0,3.5,8,shell());ln('M-2 -4L-2 4','#8093af',.84);
    for(let i=-1;i<=1;i++)at(i*2,6,1,i*.18,()=>tr('M-1 -1L1 0L0 5L-2 7L-1 4Z','#252b3e',ink,.7))
   });
   for(let i=0;i<4;i++)at(7,i*3,1,0,()=>ln('M0 2L4 -1','#687489',1.1))
  });
  el(0,10,6,6,shell());tr('M-5 10Q0 8 5 10L4 15H-4Z','#020407');
  for(let j=-2;j<=2;j++)at(1.7*j,10,1,0,()=>tr('M-.78 0L0 2.8L.78 0M-.7 5L0 3L.7 5',white,null));
  tr('M-7 6C-7 -4 -13 -24 0 -24C12 -24 8 -5 7 6Q0 13 -7 6Z',shell(),'#020612',1.45);
  tr('M-6 -4Q-10 -24 2 -22Q-5 -18 -6 -4Z','#c6d6ef95',null);
  ln('M6 -10Q8 5 3 7','#586b89',.84);ln('M-4 6Q-1 8 3 6','#9eb1c5',.7)
 }
 function frost(o,t,r){
  const ice=enamel('#ffffff','#92edff','#398dda');
  pair(()=>{
   crystal(9,-3,1.04,.81);crystal(7,-2,1.2,.37);
   tr('M3 11L10 -7L19 0L17 11L13 7L10 15Z',ice);
   fist(14,9-r*2,ice);
   crystal(14,10-r*2,.68,Math.PI+.24);ln('M11 3L15 0L17 5',white,.89)
  });
  tr('M-12 -4Q0 -20 12 -4L10 6L0 14L-10 6Z',ice);
  tr('M-8 -3L0 -6L8 -3L7 6L0 11L-7 6Z',grad(white,'#8cddff'),'#2369a8');
  pair(()=>{
   tr('M0 -4L10 -10L13 -3L8 10L7 1Z',ice,'#1b75c7');
   tr('M1 1L7 -1L5 4L2 4Z','#0a468e','#1069ad',.68);shine(4,2,1,cyan);
   crystal(4,-4,.79,.53);crystal(9,4,.63,2.88)
  });
  crystal(0,-1,1.13,0);star(0,-4,4,white);ln('M-2 7Q0 8 2 7','#2369a8',.8)
 }
 function gambler(o,t,r){   // abrigo oscuro con capucha de pelo, camiseta clara y la bola de pachinko en el puño
  const M='#2c3247',S='#181b2b',Z='#59648a',P='#efb083',Ps='#b9704f',H='#f3dc96',Hs='#c08a48';
  pair(s=>{
   const pm=o.pl?Posturas.golpe(o.pl,'tahur',s):null;if(pm?.y>16)Posturas.brazo(pm,10,M,true);
   const x=pm?pm.x:16.4,y=pm?pm.y-1:12+(s===o.swing?4*r:0);
   ln(`M13.6 1L${x} ${y}`,ink,9.6);ln(`M13.6 1L${x} ${y}`,M,7.2);
   tr('M5 8L6 -5L10.4 -10.6L16.4 -10.4L20.6 -5L20.4 2.4L15.6 8.6Z',M,ink,1.45);tr('M16.4 -10.4L20.6 -5L20.4 2.4L15.6 8.6L11 8.4L16.4 2L16.6 -5Z',S,null);
   ln('M8.4 -3.6L11.4 -8L15 -8.4',Z,1.6);
   at(x,y,pm?.k||1,0,()=>{tr('M-4.6 -4.6L4.6 -4.6L5 -.4L-5 -.4Z',S,ink,1.1);ln('M-4 -2.6H4','#9cf082',1.1);ctx.translate(0,2.4);Estilo.puno(P,5.2);
    if(s<0){ball(0,5.6,4,enamel(white,'#b3c9df','#353a64'));ln('M-2.4 4.4Q-.8 2.6 1.6 3.2',white,1)}})
  });
  tr('M-11.6 2L-10.4 13L-5.4 18.6H5.4L10.4 13L11.6 2Z',M,ink,1.45);tr('M-5 6L0 18.4L5 6Z','#e9ecf4',ink,1);tr('M10 4L10.4 13L5.4 18.6H1L5.6 9Z',S,null);ln('M-7.6 9L-3.4 16.6','#9cf082',1.2);
  pair(()=>tr('M2 -10L6 -16.4L9 -13L13.4 -14.6L13.4 -9.6L17 -7L14 -2.6L15.6 2L10.6 5Z','#7d6b60',ink,1.2));   // pelo de la capucha
  ctx.save();ctx.translate(0,-1.6);
  pair(()=>el(11.4,2.4,2,3.2,P));
  tr('M-11.4 -2L-11 4.6L-7.4 10.6L-3 13.4H3L7.4 10.6L11 4.6L11.4 -2L6 -9H-6Z',P,ink,1.4);tr('M11.4 -2L11 4.6L7.4 10.6L3 13.4H-.6L7 8L8.4 0Z',Ps,null);
  pair(()=>{tr('M2 3.4L9.4 .4L8 4.6L3.6 5Z',white,ink,.8);ball(5.6,3,1.35,'#5a3a20',null);ln('M1.6 1.6L9.8 -1.8',ink,1.7)});
  ln('M0 4L-1 6.4H.8',Ps,1);tr('M-5.4 7.6Q1 9.4 7 6Q4.4 11.6 -.4 11.2Q-3.6 10.8 -5.4 7.6Z',white,ink,1);ln('M-3.6 9.2Q1 10.6 5.4 8.4','#9aa0b4',.7);
  tr('M-11.8 2L-14.6 -4L-11.8 -5L-14.4 -11L-9 -11.4L-8.6 -17L-3.6 -14.6L0 -19.4L4 -15L9.4 -17.4L9.6 -11.8L14.6 -10.6L12 -5L14.6 -3.4L11.8 2L9.6 -2.4L5 -4.6L0 -3.8L-5 -4.6L-9.6 -2.4Z',H,ink,1.45);
  tr('M9.4 -17.4L9.6 -11.8L14.6 -10.6L12 -5L14.6 -3.4L11.8 2L9.6 -2.4L6 -4.4L8 -10L6.4 -15.8Z',Hs,null);
  ln('M-9.4 -8L-6.6 -12.4M-4 -7L-2 -14M2.6 -7L4 -12.4',Hs,1.1);ln('M-7 -9L-4.8 -12.6M0 -9L1 -14','#fffbe4',1.3);
  ctx.restore()
 }
 function stallion(o,t,r){
  const coat=enamel('#539aff','#1b50cb','#091954'),bay=enamel('#d58b54','#984629','#4f1d20');
  el(0,0,16,15,coat);
  pair(s=>{
   at(14,4+(o.swing===s?5*r:0),1,0,()=>{
    el(0,0,5.6,9,coat);el(0,6,4.7,2,white);
    tr('M-4 7H4L5 12Q0 15 -5 12Z',night());ln('M-3 10H2','#a49a95',.77)
   });
   tr('M3 9L11 -6L15 0L12 2L14 4L6 15Z',coat);tr('M3 15L10 4L5 6Z',white)
  });
  tr('M-3 12H3L2 15L3 18L0 21L-3 18L-2 15Z','#dc303c');
  pair(()=>{ln('M6 14L12 8L10 6L14 3','#70aaff',.86);ball(9,11,.81,gold,ink,.36)});
  tr('M-9 -6Q0 -15 9 -6L8 2L5 10H-5L-8 2Z',bay);
  pair(()=>{
   tr('M4 -7Q7 -14 11 -16L10 -6L7 -4Z',bay);ln('M7 -7L10 -13','#f09577',1.25);
   el(6,0,2.2,3.2,ink);ball(5.6,-1,.86,white,null)
  });
  tr('M-2 -5L3 -5L1 3L3 9H-2L-1 1Z',cream,null);
  tr('M-6 -6L-7 -13L-1 -11L3 -17L4 -11Q11 -9 1 -2L2 -6L-5 -3Z',night());
  el(0,10,6.3,4.9,grad('#c88b6d','#5f3330'));pair(()=>el(3.2,9,1.2,1.8,ink,null,0,-.32));ln('M-3 12Q0 14 4 11',ink,.8)
 }
 function lichKing(o,t,r){
  const green=grad('#529458','#0b3027'),bone=grad('#ffefb6','#ac9774');
  tr('M-17 8L-14 -13L0 -19L14 -13L17 8L8 16L0 13L-10 17Z',green);
  pair(()=>{
   el(14,7,5,7,green);fist(14,12,bone,.85);
   at(13,-6,1,0,()=>{
    const horn='M-5 -2C3 -18 15 -3 8 4C3 9 -2 1 4 -1';
    ln(horn,ink,7);ln(horn,'#946541',5.1);ctx.setLineDash([.7,2.8]);ln(horn,'#442d25',5);ctx.setLineDash([]);
    ln('M-5 -4C3 -17 13 -4 8 2','#f6c477',.98);tr('M1 -2L6 -3L4 2Z','#cf9c64')
   })
  });
  el(0,0,12,14,green);el(0,2,10,11,'#081813');
  tr('M-9 0Q-10 -9 0 -9Q10 -9 9 0L8 5L5 6L5 11H-5L-5 6L-9 4Z',bone);
  pair(()=>{el(4,1,3.6,3.1,ink,null,0,-.35);shine(4,1,1.4,'#45ff53');ln('M2 7V11M4 7V10',ink,.69)});
  tr('M0 3L2 6H-2Z',ink,null);ln('M-6 7Q0 10 6 7',ink,1.35);
  tr('M-7 -7L-9 -14L-3 -11L0 -16L3 -11L9 -14L7 -7Z','#c69732');ball(0,-10,1.9,'#921c27');
  at(-14,14-r*2,1,.1*Math.sin(t*7),()=>{tr('M-3 -2Q-8 4 0 9L-1 4L4 7L3 0Z','#38ff67','#056834');shine(0,1,2.2,'#acff64')})
 }
 function puppet(o,t,r){
  const wood=enamel('#eabc7a','#aa6841','#59332b');
  ball(0,0,15,night());
  pair(()=>{el(13,2,5.5,9,night());el(13,7,4.4,6,wood);ln('M9 5L17 6M9 8L17 9',ink,.84)});
  fist(13,11,wood);
  at(-12,10-r*3,1,-.12,()=>{
   tr('M-4 -5H4V9H-4Z',steel());ln('M-4 -2H4M-4 3H4',ink,1);el(0,9,4.3,2.6,ink);shine(0,9,1.65,cyan)
  });
  tr('M-13 5L-12 -9L-3 -15L9 -13L14 -6L12 8L5 13L-6 13Z',night());
  tr('M-9 -5L0 -10L9 -6L10 3L5 10L0 12L-6 9L-10 3Z',wood);
  pair(()=>{
   ln('M5 -7L4 0L6 4L5 9M6 4L9 3M5 -3L9 -4',ink,.78);
   ball(4,1,2.85,ink);ball(4,1,1.95,'#78efba','#694938',.5);ball(4,1,1,ink,null);ball(3.6,.6,.41,white,null)
  });
  ln('M0 -5C4 -7 2 -1 -1 -3C-5 -5 -1 -10 3 -7',ink,.94);
  tr('M-5 6H5L4 9H-4Z','#ebd6b1',ink,.8);ln('M0 6V9M-2 6V9M2 6V9M-4 7.5H4',ink,.6)
 }
 function blueBomber(o,t,r,c){
  const pal=vlPal(o.pl),blue=enamel('#699fff',pal.dark,'#061967');
  ball(0,1,15,pal.light);pair(()=>el(13,1,5,7,blue));
  // Mismo eje que vlMuzzle y vlSpawn, con el guante en el lado opuesto.
  const armScale=o.big?VIS_SCALE/((o.scale||1)*c.r/16):16/c.r;
  at(0,0,armScale,Math.PI/2,()=>vlHeroWeapon({o,t,rc:r,r:c.r}));
  fist(c.r*.78*armScale,9*armScale,blue,armScale);
  at(-7.5*armScale,(27-r*4)*armScale,armScale,0,()=>{
   if(!o.charge&&!o.pl?.megaT)el(0,0,2.4,.86,'#38a1cc',null)
  });
  ball(0,-2,13,blue);
  tr('M-10 0L-4 -2L0 0L4 -2L10 0L9 6Q0 16 -9 6Z',grad(cream,'#f9a677'));
  eyes(4,3,'#1276ad');ln('M-2 7Q0 8 2 7',ink,.85);
  pair(()=>{el(11,-1,2.9,5,pal.light);el(11,-1,1.7,3,blue);ln('M5 -11Q8 -10 9 -7','#a5eeff',1.1)});
  tr('M-3 -15H3L4 -5L0 -2L-4 -5Z',pal.light);ln('M-3 -10H3',ink,1.1);ln('M-2 -13H1M-2 -8H1',white,.86)
 }
 // El motor de Godzilla necesita el ángulo real para la inercia de la cola.
 // Las vistas de vestuario reciben un jugador efímero, sin cambiar la partida.
 function reptile(c,o,ang){
  const s=o.gzView||gzOf(o.pl),form=s==='shin'?(o.gzPhase||o.pl?.gzForm||gzTestForm()||3):0;
  const q=o.pl?.gz===s&&!o.gzPhase?o.pl:{...o.pl,c,gz:s,gzForm:form};
  const L=GZ_LOOK[form?'s'+Math.min(3,form):s==='mv'&&o.red?'fire':s];
  const curvedPortrait=!o.pl||!!o.gzView||o.preview;
  const k=curvedPortrait ? .96 : gzVis(q)*16/14;
  ctx.scale(k,k);
  at(0,0,1,Math.PI/2-ang,()=>gzDraw(c,0,0,ang,{...o,pl:q,curvedPortrait}));
  const young=form>0&&form<3,hot=o.lit>.7||q.gzDorsal>0;
  const plate=hot?L.glow:L.plate;
  pair(()=>{
   if(s!=='sg'&&!young){
    for(let i=0;i<3;i++)at(5.4,-9+i*5,1.04-i*.13,.47+.2*i,()=>{
     const d=s==='earth'?'M-2 2Q-4 -5 1 -11Q5 -4 2 2Z':
      s==='m1'?'M-2 2L-3 -5L-1 -4L1 -14L2 -6L4 -7L2 2Z':
      s==='ult'?'M-2 2L-3 -5L2 -11L2 -6L5 -8L2 1Z':
      form?'M-2 1L-2 -6L1 -9L3 -5L2 2Z':'M-3 1L-5 -5L-2 -4L0 -10L2 -6L5 -7L3 1Z';
     const charging=s==='mv'&&q.breath?.phase==='charge',energized=charging&&o.lit>.52+i*.154;
     tr(d,charging?(energized?(o.red?'#ff8b25':'#33bfff'):L.plate):plate,L.pline,.86);
     if(energized){ctx.save();ctx.globalCompositeOperation='lighter';ln('M-1 0L0 -8L1 -3','#caffff',1.45);ctx.restore()}
     tr('M0 1L0 -7L2 -4Z','#02091666',null);
     ln('M-1 0L0 -7',form?(hot?'#ffaaff':'#fa4843'):s==='earth'?'#9ae2c1':white,.73)
    })
   }
   if(s==='sg')crystal(12,-2,1.03,.34,'#a2a3ed');
   if(s==='earth'){
    tr('M6 -7Q13 -16 17 -9L15 -7L18 -3L13 5L8 4Z',grad('#758369','#26322d'),L.dark,.83);
    ln('M9 -5L14 -9L12 -4L15 -5L12 1M9 -1L10 2','#a3ac85',.75)
   }
   if(s==='ult'){
    tr('M8 -2L12 -16L16 -11L17 -6L14 0Z',grad('#656d73','#253239'),L.dark,.9);
    ln('M10 -4L13 -12L14 -6M12 -3L15 -7','#a6b0bd',.76)
   }
   if(!young&&s!=='sg')for(let j=0;j<3;j++)at(10+j*.45,2+j*2.15,1,0,()=>{
    ln('M-1 0L1 -1L3 0',form?'#d13236':s==='earth'?'#84936a':'#87939a',.78)
   })
  });
  const open=s==="earth"?.19:Math.max(o.mouth||0,q.gzBurn>0?1:0,form>=3&&q.breath?1:0);
  at(0,s==='mv'?12:form===1?16.25:13,form===1?1.06:form?.8:1,0,()=>{
   const wide=s==='ult'?1.9:s==='mv'?4.4:s==='m1'?3.2:3.6;
   pair(()=>{
    at(wide,s==='ult'?2.5:1.5,1,0,()=>{
     if(!young){
      tr('M-2.2 -.1L1.7 -1.6L2 .3L-.5 1.6Z',L.eye,ink,.5);
      el(.1,.22,.46,.88,ink,null);ball(-.54,-.22,.39,white,null);
      ln('M-2.5 -.6L1 -2.4L2.5 -2',s==='m1'?'#bcaa8c':'#77828b',.85)
     }
    });
    if(s!=='sg'&&!open)el(1.7,s==='ult'?9:5.7,.67,1,ink,null,0,.36)
   });
   if(open>0){
    // Boca abierta al cargar el aliento: mandíbula que se separa, garganta encendida y colmillos
    const gc=L.gc?'rgb('+L.gc+')':L.glow||'#9fd3ff',my=s==='ult'?5:4;
    at(0,my,1,0,()=>{ctx.scale(1,.55+.75*open);
     tr('M-4.6 0Q0 -1.6 4.6 0L3.6 6Q0 8.6 -3.6 6Z','#16060d',ink,.75);
     ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.35+.65*open;
     el(0,3.4,3.1,2.7,gc,null);el(0,3.4,1.6,1.4,white,null);ctx.restore();
     for(let j=-2;j<=2;j++){at(j*1.6,.1-.15*Math.abs(j),1,0,()=>tr('M-.6 0L0 1.5L.6 0Z',cream,null));at(j*1.35,6.2-.25*Math.abs(j),1,0,()=>tr('M-.55 0L0 -1.3L.55 0Z',cream,null))}
    });
    return
   }
   if(s==='sg')tr('M-2 -1L0 -7L2 -1L0 2Z',gold,ink,.6);
   if(s==='ult'){
    tr('M-3.8 4L0 6L3.8 4L2.6 11L0 13L-2.6 11Z','#471620',ink,.75);
    pair(()=>{for(let i=0;i<4;i++)at(3-i*.36,6+i*1.65,1,0,()=>tr('M0 -.8L-1.6 0L0 .8Z',white,null))});
    return
   }
   if(s==='sg')return;
   if(s==='earth')tr('M-5 5L-3 10L0 8L2 11L5 5Z','#6d8265',ink,.8);
   tr('M-5 6Q0 8 5 6L3 9Q0 10 -3 9Z','#260f1b',ink,.65);
   for(let j=-2;j<=2;j++)at(j*1.54,7-.26*Math.abs(j),1,0,()=>tr('M-.7 0L0 1.6L.7 0Z',cream,null))
  })
 }
 function dsAvatar(o,t,rc){
  ctx.save();ctx.translate(0,-rc*1.5);
  ctx.save();ctx.translate(0,-11);ctx.rotate(.22*Math.sin(t*5));
  tr('M-3 5 Q-2 -3 -12 -9 Q-3 -11 0 -7 Q5 -12 12 -9 Q3 -3 3 5Z',grad('#71eaff','#375ae4'));
  ln('M-8 -8 Q-1 -5 0 0 Q1 -5 8 -8','#b9efff',1.2);ctx.restore();
  pair(()=>{tr('M11 -4 Q25 -4 22 9 Q18 6 11 7Z',grad('#4993ff','#1a368c'));ln('M14 -2 Q20 0 20 4',cyan,1.3)});
  tr('M0 -14 C-15 -14 -21 3 -12 13 Q0 23 12 13 C21 3 15 -14 0 -14Z',grad('#76dfff','#2449d8'),ink,1.65);
  tr('M-13 6 Q0 12 13 6 Q10 17 0 17 Q-10 17 -13 6Z',grad('#89ddff',white));
  ln('M-6 12 Q0 16 6 12','#457abc',1.1);
  pair(()=>{el(8,3,3.8,4.7,ink,white,.92);ball(7,2,1.35,white,null);ln('M3 -6 Q7 -10 11 -4',cyan,1.5)});
  el(0,-9,3,1.3,ink,null);star(-5,-10,3.5,white);ctx.restore()
 }
 function siAvatar(o,t,rc){
  ball(0,0,17,grad('#382052','#101436'),ink,1.6);
  for(let i=0;i<3;i++){
   ctx.save();ctx.rotate(i*TAU/3+.26*Math.sin(t*2));const f=['#55efff','#f779bc','#a774ff'][i];
   tr('M-16 -2 Q-13 -21 4 -14 Q18 -9 9 2 Q11 -8 3 -9 Q-7 -13 -16 -2Z',grad(white,f),f,.7);
   ctx.rotate(-.25);ball(0,-18-rc*2,2.4,f,ink,.8);ctx.restore()
  }
  el(0,1,13,10,grad('#504196','#10162f'),'#b6afff',1.15);
  pair(()=>{el(6,0,2.6,4.35,grad(white,cyan),ink,.9);ball(5.5,-1,1,white,null)});
  for(let j=-4;j<=4;j++){const h=1.2+Math.abs(Math.cos(t*6+j*.67))*3;
   ctx.fillStyle=j<0?cyan:'#ff95c8';ctx.fillRect(j*1.75-.55,7-h/2,1.1,h)}
  star(-10,-10,3.8,white);star(10,12,2.4,white)
 }
 function aeAvatar(o,t,rc){
  pair(()=>{tr('M11 -9L21 -6L21 6L17 11L11 7Z',grad('#496492','#132136'),ink,1.6);
   ln('M18 -3V5',cyan,2);el(17,11-rc*3,3.5,4,grad(white,'#2587c7'),ink,1.3)});
  ball(0,0,17,grad('#4f6481','#10152e'),ink,1.7);
  ball(0,0,14.4,'#101d37','#1460fa',3);
  ctx.save();ctx.rotate(Math.sin(t*3)*.65);ctx.lineWidth=2.7;ctx.strokeStyle=cyan;
  ctx.beginPath();ctx.arc(0,0,14.5,.32,2.83);ctx.stroke();ctx.restore();
  for(let y=-9;y<=-4;y+=2)for(let x=-7;x<=7;x+=3)ball(x,y,.62,'#718bae',null);
  el(0,2,11,6,grad('#18264c','#010b1c'),'#316494',1);
  pair(()=>{el(5,2,1.9,3,cyan,null);ball(5,1,1,white,null)});
  ln('M-4 9 Q0 12 4 9',white,1.1);ball(0,-11,1.4,white,null)
 }
 function qbCara(o,t){
  const fur=grad('#ffca69','#d15119');
  pair(()=>tr('M4 -7L13 -16L15 0Z',fur));
  el(0,2,14,13,fur,ink,1.35);
  pair(()=>{
   tr('M10 0L16 2L13 5L16 7L9 10Z','#f78d36',ink,.8);
   el(5.8,3,4,4.7,'#fffadf',ink,.9);
   el(5.3,3.8,2.7,3.4,'#43bc96',ink,.7);el(5.3,4,1,2.8,ink,null);
   ball(4.5,2.4,.95,white,null);
   ln('M2 -1Q6 -4 10 -2','#692c1c',1.45);
   el(3.2,9,5,3.7,'#ffe9bd',null);
   ln('M6 9L17 7M7 10L16 12','#4a2321',.7)
  });
  tr('M-2 7Q0 6 2 7L0 9Z','#9a473d',ink,.7);
  ln('M-3 11Q0 13 3 10','#472128',1);
  tr('M-15 -6L-11 -16Q-2 -23 10 -16L13 -7Z',grad('#389489','#103e50'),ink,1.5);
  tr('M-13 -10Q0 -7 12 -12L13 -8Q0 -3 -14 -6Z','#b92b58');
  tr('M-20 -7Q-12 -4 4 -8L18 -13Q18 -6 5 -4Q-16 0 -20 -7Z',grad('#216974','#0c344a'),ink,1.2);
  ln('M-17 -6Q-8 -3 13 -10',gold,1.1);
  ctx.save();ctx.translate(-9,-9);ctx.rotate(.06*Math.sin(t*5));
  tr('M0 0Q-16 -4 -13 -14L-9 -10L-10 -16Q-1 -15 0 0Z',grad('#ffecab','#e94a56'));
  ln('M0 1Q-4 -9 -10 -12',white,1.1);ctx.restore();
  ball(-9,-8,2.7,gold,ink,.9);ball(-9,-8,1.2,cyan,null)
 }
 function qbGato(o,t,rc){
  ctx.save();ctx.translate(-5,-4);ctx.rotate(.24*Math.sin(t*4));
  ln('M0 0Q-21 -12 -8 -18Q-2 -19 -4 -13',ink,6);
  ln('M0 0Q-21 -12 -8 -18Q-2 -19 -4 -13','#e57626',4);ctx.restore();
  tr('M-13 9L-17 -15Q0 -9 15 -16L13 10Z',grad('#ac2655','#542349'),ink,1.4);
  pair(s=>{
   ctx.save();ctx.translate(8,12+(o.moving?s*2*Math.sin(t*12):0));
   tr('M-4 -2L4 -2L4 5Q10 10 -3 9Z',grad('#a75c3a','#421d23'));
   tr('M-5 -3H5V1H-5Z','#b76435');ln('M-3 2H4',gold,1);ctx.restore();
   el(14,6,4,6,'#176761',ink,1,.35);ball(15,9,3.5,'#ffb952',ink)
  });
  ctx.save();ctx.translate(15,10+rc*5);ctx.rotate(-.43+rc*.58);
  tr('M-2 3L0 27L2 3Z',grad('#8eadd1',white),ink,1);ln('M0 5V21',white,.8);
  tr('M-6 2Q0 9 6 2L6 0H-6Z',gold);ball(0,-4,2,gold);ctx.restore();
  ctx.save();ctx.translate(0,-2);ctx.scale(.91,.91);qbCara(o,t);ctx.restore()
 }

 const bespoke={
  gatobotas:qbGato,
  deepseek:dsAvatar,siri:siAvatar,alexa:aeAvatar,
  golem:granite,mechakaiju:(o,t,r,c)=>Kaijus.mecha(o,t,r,c),pilota:pilot,paladin:crusader,
  motosierra:denji,bola:hamster,taladro:spiral,coloso:iron,cazador:hunter,
  acechador:xeno,escarcha:frost,tahur:gambler,aura:stallion,lich:lichKing,
  mecamaru:puppet,voltio:blueBomber
 };

 function custom(c,o,t,A,B){
  const id=c.id,q=o.pl||{},sk=c.skin;
  if(id==='psiquico'){
   const burst=q.overflow>0;
   ball(0,0,16,burst?'#fff5ff':'#ffdaaf',ink,1.5);
   tr(burst?'M-15 6L-21 -10L-14 -7L-18 -21L-9 -16L-5 -25L0 -18L7 -26L8 -13L18 -20L15 -9L21 -10L15 7L8 3L3 5L-2 2L-10 6Z':'M-16 7Q-20 -17 -2 -18Q18 -20 16 7L13 7L12 4L11 7L6 7L5 5L4 7L-4 7L-5 5L-6 7L-12 7L-13 4L-14 7Z',grad('#343147','#0c0b1c'));
   ln('M-13 -6Q-8 -13 0 -13M3 -13L7 -12','#56516a',1.45);
   pair(()=>{el(6.6,10,3.8,2.9,white,ink,.83);ball(6.6,10.6,burst?1.8:1,burst?red:ink,null);ln('M3 7L10 6',ink,.65)});
   ln('M-2 14H2',ink,.9);return true
  }
  if(id==='sonrisa'){
   if(o.trueForm){
    tr('M-15 -13L0 -20L16 -13L13 13L0 21L-13 13Z',ink,cream,2);
    pair(()=>{tr('M2 -1L13 -6L10 3L3 4Z',red);star(7,0,2.5,white)});
    for(let j=-4;j<=4;j++){ctx.save();ctx.translate(j*2.9,6-j*j*.12);tr('M-1.3 0L0 7L1.3 0Z M-1 10L0 5L1 10Z',cream,null);ctx.restore()}return true
   }
   ball(0,1,16,grad('#fff674','#efae0b'),ink,1.45);
   pair(()=>el(6,7,1.55,2.8,ink,null));
   tr('M-10 9Q0 14 10 9Q0 21 -10 9Z',white,ink,1.2);
   ctx.save();ctx.rotate(-.16);
   el(0,-4,20,8,'#ecdfba',ink,1.5);
   tr('M-13 -5L-10 -17L-3 -20L7 -19L12 -16L13 -5Q1 2 -13 -5Z',grad(white,'#d7e4f8'));el(0,-16,10.7,3.4,white,ink,.8);ln('M-6 -16Q1 -13 7 -16','#c4cbd7',1.5);
   tr('M-12 -9Q0 -4 12 -9V-5Q0 1 -12 -5Z',gold,ink,.8);star(10,-6,4,white);ctx.restore();return true
  }
  if(id==='aura'){
   pair(()=>{tr('M6 -6L16 -17Q21 -9 14 -3Z','#985336');tr('M11 -6L16 -13L15 -6Z','#ffc085',null)});
   tr('M-12 -10Q0 -19 12 -10L14 3L9 13Q0 21 -9 13L-14 3Z',grad('#bf7645','#713519'));
   tr('M-15 0Q-16 -14 -5 -17Q14 -24 18 -13L13 -14Q16 -6 8 -6Q-2 -2 -6 -6L-11 0Z',grad('#4f4343',ink));
   ln('M-11 -9Q-5 -18 9 -15M-8 -9Q-2 -13 3 -12','#816564',1.1);
   el(0,12,10,6,'#edac6a');tr('M-8 12Q0 15 8 12Q1 21 -8 12Z',white);
   ln('M-14 -1Q0 1 14 -1',gold,2);
   pair(()=>{tr('M1 1L14 -1Q14 8 6 8Q1 8 1 1Z',grad('#384558',ink),gold,1.35);ln('M5 5L10 1',white,1.4);el(4.5,10,1.3,.86,ink,null)});
   star(11,0,4,white);return true
  }
  if(['mrmiles','skbbeyond','wshb','wswm','mzmv'].includes(sk)){
   const spider=sk==='mrmiles',bat=sk==='skbbeyond';
   ball(0,0,16,grad(bat||spider?'#343252':A,ink),ink,1.4);
   if(spider){for(let j=-2;j<=2;j++){ctx.save();ctx.rotate(j*.62);ln('M0 7V-15','#991736',.7);ctx.restore()}ln('M-15 0Q0 -8 15 0M-13 -8Q0 -16 13 -8','#a8264a',.9)}
   if(!spider&&!bat)tr('M-14 -6L-8 -9L-4 -3H4L9 -9L14 -6L10 10L5 14H-5L-10 10Z',sk==='wshb'?gold:'#828c9d');
   pair(()=>{if(bat)tr('M5 -12L16 -23L14 6L5 0Z',ink);tr('M2 9L13 3L10 11L5 12Z',sk==='mzmv'?red:white,spider?red:ink,1.45)});return true
  }
  return false
 }
 function skin(c,o,t,A,B){
  const id=c.skin;
  if(!id)return;
  if(id.startsWith('mq')&&id!=='mqbum'){
   tr('M-16 3Q-14 -22 5 -16L16 -8L16 4Q0 -1 -16 3Z',grad(A,ink));ln('M-14 2Q0 -4 14 2',B,2.5);
   if(id==='mqnin')tr('M-11 10L0 13L11 10L6 16H-6Z',ink)
  }
  if(id==='lfg5'||id==='lfg4'||id==='lfg2'){
   pair(()=>{for(let n=0;n<5;n++)ball(16-n*3,-4-n*3,4.2,id==='lfg4'?ink:id==='lfg5'?white:'#ffacc3',B,.68)});
   if(id==='lfg5'){el(0,-8,16,10,white,'#9b93c1');ln('M-9 -5C-3 -4 -5 -13 0 -12Q6 -8 1 -8','#c0abe4',1.5)}
  }
  if(id==='lkbotw'||id==='lktotk'){ln('M-12 -6Q-7 -15 5 -12',gold,2);tr('M-14 -6L-4 -14L-7 -3Z','#fff2a1');star(12,-5,4,B)}
  if(c.variant===1){tr('M-15 -7L-17 -17L-7 -12L0 -21L8 -12L17 -17L15 -7Q0 -11 -15 -7Z',gold);star(0,-14,4,A)}
  if(c.variant===2){pair(()=>tr('M8 -5L18 -17L16 4L12 9Z',B));star(0,-7,7,A)}
 }
 const sat01=v=>v<0?0:v>1?1:v;
 function draw(c,x,y,ang,o){
  const id=c.id;
  if(Taller.original||(o.frontal&&!bespoke[id]&&id!=='kaiju'&&!extra.has(id))||!designs.has(id)||o.hallu||FIEL_TODO.has(id)||FIEL_CUERPO.has(id))return false;
  // Las formas con una animación corporal propia conservan su animación.
  if(id==='omni'&&(o.alien>=0||o.alienX)||id==='gloton'&&o.inhale||id==='mecamaru'&&o.pl?.megaMech>0||id==='capitan'&&o.titan||id==='gunter'&&o.orga)return false;
  let [kind,item,A,B]=designs.get(c.skin)||designs.get(id);
  if(c.variant){A=c.color;B=c.variant===1?gold:cyan}
  const t=o.t||0,sz=(o.scale||1)*c.r/16*Estilo.esc(c),an=Estilo.cuerpo(c.skin&&Estilo.TALLA[c.skin]?c.skin:id);
  if(!o.noShadow)el(x+2,y+c.r*.52,c.r*1.12,c.r*.62,'rgba(2,7,19,.35)',null);
  Equipo.quien(c.skin&&!Equipo.DE[c.skin]&&!designs.has(c.skin)?id:c.skin&&(Equipo.DE[c.skin]||designs.has(c.skin))?c.skin:id,kind,A,B,tones[id]||paws[id]);
  ctx.save();ctx.translate(x,y);ctx.rotate(ang-Math.PI/2);ctx.lineJoin=ctx.lineCap='round';
  if(o.blink)ctx.globalAlpha*=.8;
  if(Nuevas.FIG[c.skin]){
   ctx.scale(sz*an,sz);Nuevas.FIG[c.skin](c,o,t)   // skins con ficha propia (nuevas-4.js)
  }else if(id==='tirano'&&!c.skin){
   ctx.scale(sz*an,sz);Bocas.vader(o)
  }else if(id==='kaiju'){
   ctx.scale(sz,sz);Kaijus.goji(c,o,ang)
  }else if(bespoke[id]){
   const fit=o.noShadow&&!o.big&&o.roll===undefined?({paladin:.93,mechakaiju:.86,acechador:.92,voltio:1.02}[id]||1):1;
   ctx.scale(sz*an*fit,sz*fit);
   if(o.moving&&id!=='voltio'&&id!=='bola')ctx.translate(0,Math.sin(t*12)*.5);
   bespoke[id](o,t,o.recoil||0,c)
  }else{
   ctx.scale(sz*an,sz);
   if(o.moving)ctx.translate(0,Math.sin(t*12)*.5);
   if(id==='pilota'&&o.mech===false){kind='suit';item='pistol'}
   if(id==='espartano'&&o.axe&&o.axe!=='hand')item='fist';
   if(id==='mercenario'&&o.mode==='katanas')item='twinblade';
   else if(!c.skin&&Bocas.fixed.has(id))item='none';
   if(id==='sonrisa'&&o.trueForm){kind='cloak';item='claw';A='#25202f';B=cream}
   if(id==='psiquico'&&o.pl?.overflow>0)B='#fa3663';
   if(o.superForm){A=gold;B=cream}
   o={...o,soft:!o.a6&&!alloy.has(id)&&!['drone','car','metal','mech','block','wood'].includes(kind)&&!o.trueForm};
   if(o.soft&&id==='paragon')A='#c93238';
   o.look=c.skin;if(o.soft&&!paws[id]&&kind!=='drone'&&id!=='come')Arsenal.legs(id,bare.has(id)?'#4a3b5c':A,B,o,t);if(id==='paragon'&&!c.skin&&!o.flat){ctx.save();ctx.rotate(Math.PI/2);pgCape({r:15,o,t});ctx.restore();Equipo.torax()}else back(kind,id,A,B,o,t);
   if(o.soft||alloy.has(id))Bocas.arma(c,o,A,B);
   if(cruzada(id,o))guitarra(id,A,B,o,t);
   if(kind!=='drone'&&kind!=='car'&&id!=='come')pair(s=>arm(kind,item,s,A,B,o,t,id));
   if(id==='aura'){ln('M-18 5 Q0 26 18 5',ink,4);ln('M-18 5 Q0 26 18 5',gold,2);ball(0,15,2.6,gold)}
   if(id==='miku')tr('M-4 6L4 6L2 17L0 20L-3 17Z',B);
   ctx.save();ctx.translate(0,-.35+(o.recoil||0)*.8);
   let h=['blob','beast','drone','ape','tail','car'].includes(kind)?.94:.82;
   if(id==='aura'||id==='sonrisa'||id==='psiquico')h=.92;
   if(id==='miku')h=.86;
   if(o.soft)h=paws[id]?1.01:id==='aura'||id==='psiquico'||id==='sonrisa'?.94:kind==='gi'?.845:.895;
   if(o.soft&&!paws[id])ctx.translate(0,-2);
   ctx.scale(h,h);
   Estilo.cabeza(c.skin||id,()=>{
   if(o.soft){ball(.4,-.6,16.6,'rgba(9,6,24,.2)',null);ball(.2,-.2,17,'rgba(9,6,24,.16)',null)}
   if(!custom(c,o,t,A,B)){
    ctx.save();ctx.rotate(Math.PI/2);
    const v={c:c.skin?{...c,skin:''}:c,o,t,r:16,rc:o.recoil||0,swing:o.swing||1};
    if(!Retratos.head(v)&&!Taller.head(v))ball(0,0,16,A);
    ctx.restore();skin(c,o,t,A,B)
   }},'y');
   ctx.restore()
  }
  Equipo.quien(null);
  Bocas.paint(c,o,A,B);
  if(o.pl){Posturas.boca(o.pl,id);KitVistas.manos(o.pl,id)}
  if(o.hurtFlash>0){ctx.globalAlpha*=sat01(o.hurtFlash*3);ball(0,0,15,'#ff5a5a66',null)}
  ctx.restore();Estilo.cuerpo('');return true
 }
 // Invocaciones con aspecto propio (esqueletos del Lich, muñeco de nieve del Rey Hielo). Frente local +Y.
 const summons={
  skeleton(o,t,r){
   const bone=grad('#fff3cf','#b9a57f'),dark='#2a2418';
   at(0,0,1,.05*Math.sin(t*9),()=>{
    tr('M-13 6L-11 -8L0 -12L11 -8L13 6L7 11H-7Z',bone);
    ln('M-9 -4Q0 -1 9 -4M-10 0Q0 3 10 0M-10 4Q0 7 10 4',dark,1.1);ln('M0 -11V9',dark,1.3)
   });
   pair(s=>{
    ln('M9 -2Q14 2 13 9',ink,4.4);ln('M9 -2Q14 2 13 9','#efe0b8',2.6);
    ball(13,10,2.6,bone,ink,.9)
   });
   at(13,10,1,-.08+r*.9,()=>{
    ln('M0 0V18',ink,3.6);ln('M0 0V18','#8c8f99',2.1);ln('M-.4 2V16','#d6dbe4',.6);
    tr('M-4 1H4V3H-4Z','#6b4a2b',ink,.7);tr('M-1 18L0 21L1 18Z','#8c8f99',ink,.6)
   });
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.1+.06*Math.sin(t*5);ball(0,3,12,'#38ff67',null);ctx.restore();
   ball(0,2,9.6,bone,ink,1.3);
   tr('M-7 -2Q0 -7 7 -2',null,'#ffffffaa',1);
   pair(()=>{el(3.7,4.3,2.7,2.3,ink,null,0,-.3);shine(3.7,4.6,1.1,'#45ff53')});
   tr('M0 6.5L1.3 8.6H-1.3Z',ink,null);
   tr('M-4.6 9.4H4.6L3.8 11.5H-3.8Z',cream,ink,.7);ln('M-2.3 9.4V11.5M0 9.4V11.5M2.3 9.4V11.5',ink,.55);
   ln('M-4 -4L-2 -1L-3 1',dark,.6)
  },
  snowman(o,t,r){
   const snow=grad('#ffffff','#a9c8e6');
   ball(0,-4,16,snow,'#33506f',1.4);
   pair(s=>{at(12,-2,1,.4+.15*Math.sin(t*4+s),()=>{ln('M0 0L9 8M5 4L9 2M7 6L10 9',ink,2.6);ln('M0 0L9 8M5 4L9 2M7 6L10 9','#7a4a26',1.4)})});
   ball(0,1,12,snow,'#33506f',1.2);
   el(0,4,10,4.5,'#2f8de4',ink,1);ln('M-9 4Q0 8 9 4','#7dd3fc',1);
   at(-8,6,1,.3,()=>tr('M-2 0H2L3 8H-1Z','#2f8de4',ink,.8));
   ball(0,5,8.4,snow,'#33506f',1.2);
   tr('M-6 0Q0 -5 6 0',null,'#ffffffcc',1);
   pair(()=>{ball(3.2,8,1.25,ink,null);ball(2.9,7.6,.4,white,null)});
   tr('M-1.4 9.5L0 16L1.4 9.5Z','#ff8a1f',ink,.7);
   for(const [x,y] of [[-3,11.6],[-1.2,12.6],[1.2,12.6],[3,11.6]])ball(x,y,.6,ink,null);
   ball(-2,-12,1.1,ink,null);ball(2,-14,1.1,ink,null)
  }
 };
 function summon(kind,x,y,ang,o){
  const f=summons[kind];if(!f)return false;
  const t=o.t||0,sz=(o.scale||1)*(o.r||16)/16*VIS_SCALE;
  el(x+2,y+(o.r||16)*.55,(o.r||16)*1.15,(o.r||16)*.6,'rgba(2,7,19,.35)',null);
  ctx.save();ctx.translate(x,y);ctx.rotate(ang-Math.PI/2);ctx.lineJoin=ctx.lineCap='round';ctx.scale(sz,sz);
  if(o.moving)ctx.translate(0,Math.sin(t*12)*.5);
  f(o,t,o.recoil||0);ctx.restore();return true
 }
 // Registro desde fuera (elenco-caras.js): ficha por gear, tono de piel, pelaje, ficha propia e invocaciones.
 const extra=new Set();
 function add(id,spec,opt={}){
  if(spec){const [kind,item,a,b]=spec.split(' ');designs.set(id,[kind,item,'#'+a,'#'+b])}
  if(opt.tone)tones[id]=opt.tone;
  if(opt.paw)paws[id]=opt.paw;
  if(opt.bare)bare.add(id);
  if(opt.mitt)mitts.add(id);
  if(opt.covered)covered.add(id);
  if(opt.alloy)alloy.add(id);
  if(opt.body){Estilo.ELENCO.add(id);bespoke[id]=opt.body;if(!designs.has(id))designs.set(id,['suit','none','#888888','#ffffff'])}
  extra.add(id)
 }
 function addSummon(kind,fn){summons[kind]=fn}
 const kit={tr,ln,ball,el,pair,grad,star,at,enamel,steel,night,shine,eyes,fist,crystal,ink,cream,cyan,gold,red,white};
 return {draw,gear,looks,summon,qbCara,dsAvatar,siAvatar,aeAvatar,add,addSummon,kit,designs,bespoke}
})();
