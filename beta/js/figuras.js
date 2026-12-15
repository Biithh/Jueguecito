'use strict';
// Cuerpo, atuendo, accesorios, manos y cabeza se dibujan en una única pasada.
// Coordenadas locales de 16 unidades. El frente es +Y y el centro es la colisión.
const Figuras=(()=>{
 const ink='#0b1021',cream='#fff5d5',cyan='#5af1ff',gold='#ffd25d',red='#ff4259',white='#f6fbff';
 const paths=new Map();
 function tr(d,f,b=ink,w=1.15){
  let a=paths.get(d);if(!a){a=new Path2D(d);paths.set(d,a)}
  if(f){ctx.fillStyle=f;ctx.fill(a)}if(b){ctx.strokeStyle=b;ctx.lineWidth=w;ctx.stroke(a)}
 }
 const ln=(d,c,w=1)=>tr(d,null,c,w);
 const ball=(x,y,r,f,b=ink,w=1)=>hcirc(x,y,r,f,b,w);
 const el=(x,y,u,v,f,b=ink,w=1,a=0)=>hell(x,y,u,v,a,f,b,w);
 function pair(fn){for(let s of [-1,1]){ctx.save();ctx.scale(s,1);fn(s);ctx.restore()}}
 function grad(a,b){const g=ctx.createLinearGradient(-7,-12,7,15);g.addColorStop(0,a);g.addColorStop(1,b);return g}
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
  proyector: 'robe frame 363245 eedb7e',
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
  shangchi: 'gi rings 9d1425 66c4ff',
  genji: 'plate star 808c93 7ffd3c',
  joker: 'cloak knife 211c32 f52a42',
  doom: 'cape blast 0d7041 c8d6e5',
  mrbeast: 'runner cash 1544b2 f966ae',
  bakugo: 'vest grenade 243638 ff6c29',
  piccolo: 'cape ki f4eddb 974bd5',
  medusa: 'robe fang 23816a 89ffd7',
  anubis: 'robe seal 222144 fdd359',
  alicia: 'dress card 398bd9 f7f5ea',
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
   if(!long)ctx.scale(.93,.85);
   const fabric=id==='espina'?'#d51b39':id==='caballerito'?'#434660':id==='respiro'?'#299165':A;
   tr(kind==='bat'?'M-14 3Q-27 -12 -24 -29Q-17 -19 -12 -27Q-7 -20 0 -29Q7 -20 12 -27Q17 -19 24 -29Q27 -12 14 3Z':
    'M-14 4C-17 -8 -23 -16 -18 -24Q-12 -22 -7 -26Q-1 -29 6 -26Q13 -21 19 -25C23 -12 13 -4 14 4Z',fabric);
   pair(()=>{tr('M5 -1Q13 -14 10 -24Q14 -21 17 -23Q12 -14 12 -3Z','#26192e44',null);ln('M4 -7Q9 -16 6 -23','#fff1d335',1.8)});
   if(kind==='check')for(let j=-2;j<2;j++)for(let n=0;n<3;n++)hrect(j*8,-23+n*6,8,6,(j+n)%2?ink:fabric);
   if(['frieren','hechicero','reyhielo','sonrisa','mago'].includes(id))ln('M-18 -21Q-13 -19 -6 -23Q0 -26 6 -23Q14 -19 18 -22',gold,1.3);
   if(id==='piccolo'||id==='frieren')pair(()=>el(13,-9,7,9,'#fffae9',ink,1.1,.42));
  }
  if(kind==='wing')pair(()=>{ctx.rotate(wind*.05);tr('M7 0Q16 -6 33 -21Q33 -11 26 -6Q33 -10 32 -7Q26 2 14 4Z',A);ln('M13 -1Q23 -5 28 -12',B,1.4)});
  const shirt=bare.has(id)?f:A;
  el(0,-5,16,13,shirt,ink,1.25);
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
  if(id==='miku'){
   pair(()=>{ctx.rotate(.052*wind);tr('M9 -7C17 -34 29 -21 26 -6Q24 6 30 12Q18 11 18 -8Q18 -15 12 -5Z',grad('#73f7e3','#12949b'));ln('M16 -14Q25 -26 23 -6Q22 1 25 6','#acfbea',1.2);tr('M12 -14L17 -10L14 -4L10 -9Z','#ff438a')});
  }
  if(['shinobi','ninja','runner','scarf'].includes(kind)||id==='karateka'||id==='madeline'){
   const color=id==='karateka'?'#c62238':id==='madeline'?'#f04142':id==='shinobi'?ink:A;
   if(kind!=='runner'||id==='subaru'){ctx.rotate(wind*.08);tr('M-3 -8Q-15 -28 -26 -20Q-21 -20 -19 -16Q-10 -18 0 -8Q-10 -27 -16 -29Q-5 -29 2 -12Z',color)}
  }
  ctx.restore()
 }
 function sleeve(kind,item,s,A,B,o,t,id){
  const fur=paws[id],skin=tones[id]||fur||'#ffca9b',strong=bare.has(id);
  const wrapped=covered.has(id)||kind==='ninja';
  const hand=id==='prodigio'?cream:id==='aracnido'&&o.look?ink:mitts.has(id)?cream:id==='aracnido'?(o.look?ink:'#e4363d'):wrapped?A:skin;
  const punch=['fist','power','gems','claw','hoof'].includes(item);
  const swing=o.recoil||0;
  ctx.translate(strong?16.7:fur?13.5:15.7,(s>0?-.3:-2.3)+Math.sin(t*4+s)*.6);
  ctx.rotate(-.16+(swing*.35*(o.swing===s?1:-.1)));
  if(o.moving)ctx.translate(0,Math.sin(t*12)*s*2.7);
  const sleeveless=strong||id==='elastico'||id==='karateka'||id==='guerrero'||id==='aang';
  if(fur){
   if(id==='gunter'||id==='arrendajo'){tr('M-3 -6Q11 -4 4 14Q-2 9 -3 -6Z',fur);if(id==='arrendajo')ln('M0 2L5 4M0 5L4 7',ink,1.6);if(s<0||id==='arrendajo')return false}
   else el(1,2,5.2,7.8,fur,ink,1.2,-.18)
  }else if(strong){
   el(0,-1,7.3,8.5,skin);el(1.7,5,6.2,6.7,skin);ln('M1 -5Q5 -5 5 -1','#fff7cf60',1.55)
  }else{
   const wide=kind==='robe'||kind==='tunic'||kind==='check';
   const sleeve=id==='miku'?ink:id==='paragon'?'#275daa':sleeveless?skin:A;
   tr(wide?'M-6 -5Q1 -14 5 -5Q6 0 9 7Q1 12 -5 8Z':'M-6 -4Q0 -13 5 -5Q8 1 5 8Q0 11 -4 7Z',sleeve,ink,1.25);
   if(sleeveless)tr('M-6 -2Q-8 -10 1 -9Q6 -8 6 -2Q2 -5 -6 -2Z',A);
   if(!sleeveless)ln('M0 -5Q4 -4 4 -1','#fff6df40',1.2);
   if(wide||kind==='gi'||id==='miku'||kind==='horse'||kind==='show'||id==='karateka'||kind==='school'||id==='shinobi'){
    ln('M-3 5Q1 7 6 5',ink,3);ln('M-3 5Q1 7 6 5',kind==='school'?A:id==='karateka'?red:B,1.75)
   }
  }
  ctx.translate(1,10.6+(punch?5:-2)*swing+Math.sin(t*3)*.65);
  if(id==='aura'){el(0,0,5.4,5,ink);ln('M-3 0Q0 6 3 0',gold,1.4);return false}
  if(fur&&id!=='mono'&&id!=='mapache'&&id!=='conejo'&&id!=='doraemon'){
   if(id!=='gunter')el(0,0,4.7,4.8,fur,ink,1);
   if(item==='claw')for(let n=-1;n<=1;n++){ctx.save();ctx.translate(n*2.9,2);tr('M-1 0Q0 6 2 7L1 0Z',cream,ink,.68);ctx.restore()}
   if(item!=='bottle'&&item!=='tear')return false
  }else{
   const size=o.look==='lfg3'?8:strong?6:punch?5:3.85;
   el(.4,1,size,size*.94,hand,ink,1.13);
   if(!fur){el(-size*.62,.6,size*.42,size*.54,hand,ink,.74,.5);if(punch)ln('M0 4L.2 2M2.3 3.6L2.4 2.1','#24172875',.74)}
  }
  if(id==='guerrero'||id==='prodigio'||id==='karateka'||id==='broly'){
   ln('M-4 -3Q0 -1 5 -3',ink,4);ln('M-4 -3Q0 -1 5 -3',id==='guerrero'?'#19458d':id==='prodigio'?'#ce2441':B,2.7)
  }
  if(item==='claw')for(let n=-1;n<=1;n++){ctx.save();ctx.translate(n*3,3);tr('M-1 0L0 12L1 0Z',white,ink,.65);ctx.restore()}
  if(item==='gems'&&s>0){ball(0,1,5.4,gold);for(let n=0;n<4;n++)ball(-3+n*2,0,1,[red,cyan,'#a737ff','#42fb68'][n],null)}
  if(['ki','power','psi','runes','ring','web','flame','wind','fire','void','spark','blast','ice'].includes(item)){
   if(swing>.08||o.pl?.overflow>0||o.pl?.breath||o.pl?.abCd>0&&o.pl.abCd>o.pl.c.ability.cd-.48){
    const glow=item==='ki'||item==='ice'?cyan:item==='fire'?red:B;
    ball(0,4,5,glow,null);star(0,4,5.6,white)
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
  if(o.soft){if(!sleeve(kind,item,s,A,B,o,t,id))return}else{
  ctx.translate(14,s===1?-.7:-2.7);ctx.rotate(-.13+.05*Math.sin(t*4)+.48*swing*(o.swing===s?1:-.1));
  if(o.moving)ctx.translate(0,Math.sin(t*12)*s*2.7);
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
  if(item==='rings')for(let n=0;n<4;n++)hrect(-4,-9+n*2.4,9,1.8,s<0?cyan:gold,ink,.4,.6);
  if(item==='gems'){ball(0,1,4,gold);for(let n=0;n<4;n++)ball(-3+n*2,0,1,[red,cyan,'#a737ff','#42fb68'][n],null)}
  if(item==='power'||item==='blast'||item==='ki'||item==='psi'||item==='runes'||item==='ice'||item==='void'||item==='flame'||item==='fire'||item==='wind'||item==='ring'||item==='spark'||item==='web'){
   const col=item==='ice'?cyan:item==='void'?(s>0?red:'#4988ff'):item==='ki'?cyan:B;
   ball(0,2,4.5,col,ink,.85);ball(0,2,2,white,null);
   if(item==='ice')tr('M-4 3L0 13L4 3L0 0Z','#97f5ff',white,.85);
   if(item==='fire'||item==='flame')tr('M-3 2Q-8 9 2 14L0 8L5 9L3 0Z','#ff6f23',gold);
   if(item==='psi'||item==='runes'||item==='void'){ctx.rotate(t*s);tr('M0 -7L6 -3V3L0 7L-6 3V-3Z',null,col,1.1);star(6,0,3,cream)}
  }
  if(s<0&&!['twin','twinblade','saw','cannon','missile'].includes(item))return;
  ctx.rotate(-.16+(o.swinging?.45:0));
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
   default:if(!power&&item!=='none')star(0,4,5,B)
  }
 }
 const gzPal={
  mv:['#38566a','#152438','#5eeaff'],m1:['#77634f','#271f22','#74c1ff'],shin:['#632334','#190f24','#ff3653'],
  earth:['#38685a','#132934','#7affc4'],ult:['#593c5f','#241c32','#f76af2'],sg:['#304e95','#11214c','#9ef1ff']
 };
 function reptile(c,o,t){
  const q=o.pl||{},style=o.gzView||gzOf(o.pl),shin=style==='shin',form=shin?(o.gzPhase||q.gzForm||gzTestForm()||3):0;
  let [shell,belly,light]=gzPal[style]||gzPal.mv;
  const rock=style==='earth',sat=style==='sg',minus=style==='m1',ult=style==='ult';
  const power=Math.max(o.lit||0,q.gzDorsal>0?1:0,o.red?1:0),recoil=o.recoil||0;
  if(shin&&form<3){shell=form===1?'#bd784b':'#8c4540';belly='#452021';light='#ff964d'}
  if(shin&&power)light='#ed87ff';
  if(o.red)light=o.pink?'#ff7ac4':'#ff8321';
  if(form===4){shell='#272131';belly='#33132e';light=power?white:'#f54da3'}
  const narrow=form===1?.59:form===2?.8:rock?1.13:1;
  ctx.save();ctx.scale(narrow,1);
  // Cola articulada, placas y patas traseras
  let dx=0,dy=-8,theta=0;
  const bits=[];
  // La geometría jugable conduce la cola, incluido el punto de salida
  // del rayo. En las fichas usamos una pose compacta para el encuadre.
  if(o.big&&q.c?.id==='kaiju'&&Number.isFinite(q.angle)){
   const pts=shin?gzNoodle(0,0,q.angle,t,q,false):kaijuTail(0,0,q.angle,t,o.tailAim);
   const v=Math.PI/2-q.angle,cs=Math.cos(v),sn=Math.sin(v);
   const ratio=16/14*(shin?q.r/c.r:1)/(o.scale||1);
   const end=(pts.length-1)*3;
   for(let j=0;j<=end;j++){
    const u=j/3,l=Math.min(pts.length-2,Math.floor(u)),f=u-l;
    const px=pts[l].x*(1-f)+pts[l+1].x*f,py=pts[l].y*(1-f)+pts[l+1].y*f;
    const nx=(px*cs-py*sn)*ratio/narrow,ny=(px*sn+py*cs)*ratio;
    theta=Math.atan2(nx-dx,dy-ny);
    bits.push([nx,ny,theta,6.7*(1-j/end)+.82]);dx=nx;dy=ny
   }
  }else{
   const count=shin?23:ult?19:15;
   for(let i=0;i<count;i++){
    const k=i/count;theta=.24+.86*Math.sin(t*2.35-2.7*k)+.86*k;
    const nx=dx+Math.sin(theta)*2.34,ny=dy-Math.cos(theta)*2.34;
    bits.push([nx,ny,theta,6.7*(1-k)+.55]);dx=nx;dy=ny
   }
  }
  const count=bits.length;
  for(let n=count-1;n>=0;n--){const [x,y,a,r]=bits[n];ctx.save();ctx.translate(x,y);ctx.rotate(a);
   el(0,0,r,r*.79+1,belly,ink,.84);el(-.3,1,r*.82,r*.66+1,shell,null);
   if(n%2===0)tr('M-1 0L0 -3L1 0L0 2Z',power>1-n/count?white:light,null);ctx.restore()}
  if(form===4){
   ctx.save();ctx.translate(dx,dy);ctx.rotate(theta);
   for(let n=-1;n<=1;n++){
    ctx.save();ctx.translate(n*3.1,-3+Math.abs(n)*2);ctx.rotate(n*.52);
    ln('M0 6V-3M-3 -4L0 1L3 -4','#da91a3',1.25);
    ball(0,-3,1.9,cream,ink,.58);lnHead(0,-3);ctx.restore()
   }ctx.restore()
  }
  function lnHead(x,y){ball(x-.8,y,.4,red,null);ball(x+.8,y,.4,red,null)}
  pair(s=>{
   ctx.translate(9,-7+Math.sin(t*9)*s*(o.moving?2:.4));el(0,0,6.6,8,grad(shell,belly));ln('M-3 -5L2 -3L4 0',shell,1.3);
   for(let j=0;j<3;j++){ctx.save();ctx.translate(1+j*1.7,4);tr('M-1 0L0 4L1 0Z',cream,ink,.56);ctx.restore()}
  });
  tr('M0 -18Q-8 -17 -11 -7L-14 3L-9 12L9 12L14 3L11 -7Q9 -17 0 -18Z',grad(shell,belly));
  pair(s=>{
   for(let j=0;j<4;j++){ctx.save();ctx.translate(6+j*.8,j*3-9);ln('M0 0L4 -1L6 1',shin||o.red?light:belly,1.1);ctx.restore()}
   if(form===1||form===2){for(let j=0;j<3;j++){ctx.save();ctx.translate(8,3+j*3);tr('M0 0L9 -4L6 1L1 3Z','#af2431',ink,.8);ln('M1 1L6 -1','#ff9568',.85);ctx.restore()}}
   if(form===4){tr('M6 -3L17 -13L14 -5L18 -8L12 3L8 5Z',belly);ln('M9 2L14 -7L12 0',light,1.2)}
   if(minus)tr('M5 -1L12 -14L13 -10L17 -15L16 -7L10 3Z',shell,ink,1);
   if(ult){tr('M7 3L14 -7L17 2L11 7Z',belly);ln('M9 3L14 -4L15 0',light,1)}
   if(form!==1){ctx.save();ctx.translate(10,4);if(shin)ctx.scale(.58,.65);
    ctx.rotate(.24+(o.swing===s?recoil*.35:0));ctx.translate(3,(o.swing===s?recoil*4:0));
    tr('M-4 -5Q4 -6 6 0L5 8L0 10L-3 6Z',grad(shell,belly));
    for(let n=-1;n<=1;n++){ctx.save();ctx.translate(1+n*2.8,7);tr('M-1 0L0 5L1.5 0Z',cream,ink,.6);ctx.restore()}
    ctx.restore()}
   if(sat){tr('M6 3L8 -13L15 -22L19 -15L16 2Z','#80caff');tr('M8 -12L15 -21L13 -3Z',white,null);ln('M15 -20L16 -9L10 0',cyan,1.4)}
  });
  for(let n=0;n<6;n++){
   ctx.save();ctx.translate(0,-14+n*3.65);
   const sz=(.68+.37*Math.sin(n*.65))*(minus?1.15:1)*(1+power*.22);ctx.scale(sz,sz);
   const lit=power>(n+1)*.14;
   tr(rock?'M-9 -5L-6 -9L0 -12L6 -9L9 -5L4 2H-4Z':shin?'M-6 0L-9 -7L-3 -4L0 -11L3 -4L9 -7L6 0L0 2Z':'M-9 -6L-5 -3L-5 -8L-2 -6L0 -12L3 -6L5 -8L5 -3L9 -6L6 0L0 3L-6 0Z',lit?light:belly,lit?white:ink,.85);
   ln('M-6 -3L-2 0L0 -8L2 0L6 -3',lit?white:light,lit?1.45:1);ctx.restore()
  }
  ctx.restore();ctx.save();ctx.translate(0,10+(o.moving?Math.sin(t*8)*.6:0));
  ctx.scale(form===1?1.13:shin?.87:minus?.91:1,form===1?.93:ult||shin?1.16:1);
  const jaw=ult||shin;
  tr(jaw?'M-10 -5L-7 -9L0 -6L7 -9L10 -5L7 9L5 14L-5 14L-7 9Z':'M-11 -3L-7 -9L0 -6L7 -9L11 -3L9 5L6 12L-6 12L-9 5Z',grad(shell,belly));
  pair(()=>{
   tr('M1 -3L10 -6L8 4L3 6Z',shell,ink,.85);ln('M3 0L9 -3',rock?'#76ae8a':'#96a1b0',.8);
   if(shin)ball(6,1,form<3?2.45:1.55,cream);else tr('M3 1L9 -1L7 3L4 3Z',sat?red:light,ink,.7);
   ball(6,1.5,.7,ink,null);ln('M7 5L10 2',belly,1);
  });
  if(sat){tr('M-4 -4L0 -12L4 -4L0 -1Z',gold);ball(0,-5,1.3,red)}
  tr('M-7 5L-4 1H4L7 5L5 11H-5Z',shell,ink,.8);pair(()=>el(2.6,4,.86,.54,ink,null));
  tr('M-7 6Q0 8 7 6L5 12Q0 14 -5 12Z',power>.68?light:ink,ink,.8);
  for(let i=-2;i<=2;i++){ctx.save();ctx.translate(2.25*i,7.4-.26*Math.abs(i));tr('M-1 0L0 2L1 0Z',white,null);if(jaw||minus)tr('M-1 4L0 2L1 4Z',cream,null);ctx.restore()}
  if(power>.3){star(0,10,5*power,white);el(0,10,4*power,2,white,null)}
  ctx.restore()
 }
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
 function draw(c,x,y,ang,o){
  const id=c.id;
  if(Taller.original||o.frontal||!designs.has(id)||o.hallu||FIEL_TODO.has(id)||FIEL_CUERPO.has(id))return false;
  // Las formas con una animación corporal propia conservan su animación.
  if(id==='omni'&&(o.alien>=0||o.alienX)||id==='gloton'&&o.inhale||id==='bola'&&o.sawOn||id==='capitan'&&o.titan||id==='gunter'&&o.orga)return false;
  let [kind,item,A,B]=designs.get(c.skin)||designs.get(id);
  if(c.variant){A=c.color;B=c.variant===1?gold:cyan}
  const t=o.t||0,sz=(o.scale||1)*c.r/16;
  if(!o.noShadow)el(x+2,y+c.r*.52,c.r*1.12,c.r*.62,'rgba(2,7,19,.35)',null);
  ctx.save();ctx.translate(x,y);ctx.rotate(ang-Math.PI/2);ctx.lineJoin=ctx.lineCap='round';
  if(o.blink)ctx.globalAlpha*=.56;
  if(id==='kaiju'){
   const k=sz*(o.pl?gzVis(o.pl):1);ctx.scale(k,k);reptile(c,o,t)
  }else{
   ctx.scale(sz,sz);
   if(o.moving)ctx.translate(0,Math.sin(t*12)*.5);
   if(id==='pilota'&&o.mech===false){kind='suit';item='pistol'}
   if(id==='espartano'&&o.axe&&o.axe!=='hand')item='fist';
   if(id==='mercenario'&&o.mode==='katanas')item='twinblade';
   if(id==='sonrisa'&&o.trueForm){kind='cloak';item='claw';A='#25202f';B=cream}
   if(id==='psiquico'&&o.pl?.overflow>0)B='#fa3663';
   if(o.superForm){A=gold;B=cream}
   o={...o,soft:!o.a6&&!alloy.has(id)&&!['drone','car','metal','mech','block','wood'].includes(kind)&&!o.trueForm};
   if(o.soft&&id==='paragon')A='#c93238';
   o.look=c.skin;back(kind,id,A,B,o,t);
   if(kind!=='drone'&&kind!=='car'&&id!=='come')pair(s=>arm(kind,item,s,A,B,o,t,id));
   if(id==='aura'){ln('M-18 5 Q0 26 18 5',ink,4);ln('M-18 5 Q0 26 18 5',gold,2);ball(0,15,2.6,gold)}
   if(id==='miku')tr('M-4 6L4 6L2 17L0 20L-3 17Z',B);
   ctx.save();ctx.translate(0,-.35+(o.recoil||0)*.8);
   let h=['blob','beast','drone','ape','tail','car'].includes(kind)?.94:.82;
   if(id==='aura'||id==='sonrisa'||id==='psiquico')h=.92;
   if(id==='miku')h=.86;
   if(o.soft)h=paws[id]?1.01:id==='aura'||id==='psiquico'||id==='sonrisa'?.94:kind==='gi'?.845:.895;
   if(o.soft&&!paws[id])ctx.translate(0,1.3);
   ctx.scale(h,h);
   if(!custom(c,o,t,A,B)){
    ctx.save();ctx.rotate(Math.PI/2);
    const v={c:c.skin?{...c,skin:''}:c,o,t,r:16,rc:o.recoil||0,swing:o.swing||1};
    if(!Retratos.head(v)&&!Taller.head(v))ball(0,0,16,A);
    ctx.restore();skin(c,o,t,A,B)
   }
   ctx.restore()
  }
  if(o.hurtFlash>0)ball(0,0,16,'#ffe8e982',null);
  ctx.restore();return true
 }
 return {draw,gear,looks}
})();
