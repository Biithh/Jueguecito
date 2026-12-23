'use strict';
// =============================================================== Elenco · fichas y caras de los personajes nuevos
// Figuras.add(id, 'cuerpo arma colorA colorB', opciones) y Retratos.add(id, fn(piezas)). Las piezas son las mismas
// que usan los retratos de ChatGPT (face, cut, eyes, mirror, oval, dot, p, line, gem…). Frente de la cara = +Y.
(() => {
  const F = Figuras.add, R = Retratos.add, X = Figuras.kit;
  // Lo que cuelga por la espalda: capa o faldones del abrigo. [corte, color, ribete, tamaño]
  const ESPALDA = {
    saitama:['cape','#f4f6fb'], bruja:['cape','#a81c2c'], loki:['cape','#1c7a40','#facc15'], nvlokit:['cape','#14532d','#4ade80'], jinwoo:['faldon','#1b2236','#8b5cf6'], fern:['cape','#2b2838'],
    ichigo:['faldon','#1b1e2c'], nezuko:['faldon','#5a3a34'], levi:['cape','#3c6040'], tormenta:['cape','#232a3c','#e8c46a'], magneto:['cape','#682c9e'], moonknight:['cape','#f4f6fb'], omniman:['cape','#d62035'],
    kiriko:['faldon','#f8fafc','#dc3c4e'], ezio:['faldon','#f4f1e8','#c42230'], dante:['faldon','#c42230'], sefirot:['faldon','#1f2433','#9aa5bb'], yorha:['faldon','#1f2230'], jack:['faldon','#f4f6fb'],
    yoda:['cape','#c29762',null,.8], leon:['faldon','#7a4320'], harry:['cape','#23273a','#dc2640'], gandalf:['cape','#aab4c4'], neo:['faldon','#1b1f28'], ghostface:['cape','#1b1e28'],
  };
  function espalda(id,o,t){const e=ESPALDA[id];if(e)Arsenal.cape(e[0],e[1],o,t,e[2]||null,(e[3]||1)*(e[0]==='cape'?.96:1.02))}
  // Primera tanda. Las caras se proyectan con Mirada tanto en el mapa como en el selector.
  function portrait1({id,p,line:L,oval:E,dot:D,mirror:M,grad:G,face,K,W,Au,grin}) {
    const dark=G('#414966','#090c19'), ice=G('#fff','#99acc8'), sun=G('#fff598','#ed8b15');
    function eye(col,mode=0){
      p(mode===1?'M2 4 Q6 -1 12 3 Q10 10 5 8 Q3 7 2 4Z':'M2 4.7 L12 1.8 Q11 9 4 7.5Z',W,K,.78);
      E(6.6,5.25,mode===1?2.65:1.9,mode===1?2.9:2.05,col,K,.44);
      D(6.5,5.35,1,K); D(5.85,4.35,.61,W);
      L(mode===1?'M2 4 Q6 -1 12 3 L13 2':'M1.9 4.5 L12 1.5',K,1.3);
    }
    function sharingan(rin){
      eye(rin?'#bf9dfd':'#fa183b');
      if(rin){D(6.6,5.25,1.35,null,'#542784',.42);return}
      for(const [x,y] of [[6.5,3.8],[5.3,6],[7.9,5.9]])D(x,y,.38,K);
    }
    function band(slash){
      p('M-16 -7 Q0 -13 16 -7 L15 1 Q0 -3 -15 1Z',G('#374768',K));
      p('M-10 -7 Q0 -10 10 -7 L10 -2 Q0 -4 -10 -2Z',ice,K,.8);
      M(()=>{D(8,-5,.75,K);D(8,-5.3,.32,W)});
      L('M-5 -4 L-2 -7 Q2 -10 3 -6 Q3 -3 0 -4 Q-2 -5 0 -6 L1 -6 M2 -7 L5 -8',K,.85);
      if(slash)L('M-10 -5 L10 -5',K,1.05);
    }
    const stern=()=>L('M-3 11.6 Q0 10.7 3 11.6',K,.93);
    const glint=(d,c='#8999bd')=>L(d,c,.84);
    if(id==='inosuke'){
      M(()=>{p('M8 -10 Q13 -20 20 -19 L17 -5Z',G('#c6d6e3','#39465e'));p('M12 -11 L18 -17 L16 -8Z','#ed9b99',K,.7)});
      p('M-17 1 L-20 -6 L-14 -5 L-15 -13 L-9 -11 L-5 -18 L-2 -15 L2 -20 L6 -14 L13 -16 L12 -11 L18 -9 L16 -4 L20 -3 L17 2 L20 7 L16 7 L17 12 L12 11 Q0 22 -12 11 L-17 12 L-16 7 L-20 7Z',G('#bbcad8','#505e77'));
      M(()=>{p('M2 -9 L12 -12 L8 -7 L15 -7 L11 -2 L6 -1Z','#48566c',null);L('M2 0 L12 -4','#e0e6ea',2);
        E(8,3,4,4.7,'#ecfbff',K,1.35);D(8,3,3,'#35beff',K,.5);D(8,3,1.65,K);D(7,2,1,W);
        p('M7 12 Q14 14 14 6 Q17 17 7 16Z',W);});
      E(0,10,7.8,5.6,G('#ffcecd','#d37489'));M(()=>E(3,10,1.52,2.4,'#592d44',K,.6));glint('M-5 7 Q0 4 5 7','#ffe2d6');return
    }
    if(id==='buu'){
      M(()=>{E(15,1,4,5,'#fc88b1');E(16,1,1.8,3,'#92244f')});
      face('#ffcbdf','#eb5395');
      p('M-5 -12 Q-9 -26 9 -26 Q19 -26 15 -19 Q13 -16 8 -19 Q2 -21 3 -13',G('#ffc4e1','#ef5198'));
      L('M-3 -16 Q-4 -24 9 -24','#ffe3e8',1.45);
      M(()=>{for(const [x,y] of [[5,-8],[9,-5],[12,-1]])D(x,y,1,'#93255a');L('M3 5 Q6 1 11 4 M3 6 L8 5',K,1.44);E(11,8,2.4,1.2,'#ff77a5',null)});
      p('M-7 9 Q0 12 7 9 Q1 20 -7 9Z','#701835');L('M-2 13 Q0 12 2 13','#ff7b99',1.4);return
    }
    if(id==='freezer'||id==='cell'){
      const cell=id==='cell';
      M(()=>{E(15,0,3.4,5.4,ice);E(15.7,0,1.65,3,K);});
      face('#fffefa','#bab3e6');
      if(cell){
        p('M-12 -4 Q-11 -20 0 -18 Q11 -20 12 -4 L0 2Z',dark);glint('M-8 -12 Q-3 -18 5 -15');
        M(()=>{p('M0 1 Q9 -7 12 -24 L19 -14 L15 6 L10 -1 L0 3Z',G('#c0f55b','#458426'));glint('M4 0 Q11 -7 13 -19','#e0ffc3');
          for(const [x,y,r] of [[14,-15,1.4],[16,-11,1],[12,-8,1.6],[15,-4,1.25],[9,-4,.8]])D(x,y,r,'#233c31');
          p('M12 2 L15 6 L11 13 L7 14 L10 8Z','#9552a5',K,.62);L('M11 8 L13 9 M10 10 L12 11',K,.62)});
      }else{
        E(0,-7,12.4,9.3,G('#d78bff','#480380'));p('M-11 -6 Q-9 -16 3 -15 Q-6 -12 -7 -6Z','#f3c7ff',null);D(5,-11,1.4,W);
        M(()=>{L('M12 4 Q10 8 12 10 M2 3 L10 0','#797492',.95);});
      }
      M(()=>eye(cell?'#20cece':'#ed1649'));L('M-4 11 Q1 13 5 10',cell?K:'#53166e',1.32);return
    }
    if(id==='madara'||id==='rengoku'||id==='itachi'||id==='nobara'||id==='ace'){
      M(()=>{p('M0 -15 Q14 -23 20 -7 L18 -7 L22 4 L18 2 L21 14 L16 10 L15 19 L9 12 L6 17 L0 8Z',id==='rengoku'?'#d82b19':id==='nobara'?'#813622':dark);});
    }
    if(id==='maki'){p('M-6 -13 Q-10 -29 11 -27 L7 -24 L16 -23 Q8 -20 5 -12Z',G('#408679','#07272d'));L('M-5 -17 L5 -18','#c74243',2)}
    if(id==='ace'||id==='zoro'||id==='toji')face('#ffdaaa','#c67b50');
    else if(id==='yuta'||id==='itachi'||id==='madara')face('#ffebd4','#c79a86');else face();
    stern();
    switch(id){
    case 'gohan':
      M(()=>{p('M0 -8 L5 -29 L10 -15 L17 -24 L16 -11 L23 -16 L16 -2 L12 4 L11 -3 L5 -7Z',ice);glint('M12 -5 L15 -17 M16 -6 L20 -12','#fff');eye('#ef1538');L('M1 3 L11 -1','#545275',2.4);L('M2 2 L10 -1',W,1.25);});
      p('M-12 -6 L-7 -26 L-4 -17 L0 -34 L7 -10 L3 -5 Q-2 -8 -2 2 L-5 -6Z',ice);glint('M-2 -12 L0 -28 L2 -15','#fff');
      p('M-5 -9 Q7 -11 1 7 Q2 -4 -6 -5',ice,K,.94);break;
    case 'trunks':
      M(()=>eye('#319bd9'));
      M(()=>{p('M0 -16 Q16 -20 18 -5 L16 8 L13 3 L12 8 L10 -4 L6 2 L7 -8 Q3 -6 0 -2Z',G('#e8dfff','#8063bd'));glint('M3 -13 Q13 -14 15 -4 M5 -10 L3 -6','#fff4ff');L('M9 -12 Q13 -8 12 -3','#8770bb',.86)});
      p('M-2 -12 Q5 -8 1 5 L-1 -3 L-4 0Z','#c6acf0',K,.85);break;
    case 'sasuke':case 'megumi':case 'toji':case 'yuta':{
      const sp=id==='megumi', sas=id==='sasuke';
      M(s=>{if(sas)sharingan(s>0);else eye(sp?'#42618a':id==='toji'?'#44794f':'#354066');
        if(id==='yuta')L('M3 8 Q7 11 11 7 M4 10 L7 11','#8a6870',.83)});
      if(sp||sas)M(()=>{p(sp?'M0 -11 L3 -25 L8 -15 L15 -23 L14 -12 L24 -15 L17 -6 L23 -4 L15 3 L9 -4Z':'M0 -11 L9 -21 L10 -15 L19 -18 L16 -11 L22 -11 L17 -3 L19 5 L12 2Z',dark);glint('M11 -9 L16 -13 M6 -12 L8 -16')});
      p(sas?'M-14 12 Q-23 -13 -5 -17 Q13 -21 17 -8 L16 12 L12 5 L11 11 L8 -6 L3 2 L2 -5 L-3 3 L-4 -5 L-9 1 L-10 10 L-12 5Z':sp?'M-15 6 L-17 -7 L-9 -12 L4 -16 L13 -10 L17 -4 L14 7 L10 -2 L7 0 L6 -6 L2 2 L-1 -4 L-4 2 L-8 -4 L-9 1 L-12 -2Z':id==='yuta'?'M-16 7 Q-22 -13 -5 -16 Q12 -23 18 -6 L15 8 L11 -3 L10 1 L5 -8 Q3 -1 -4 3 L-1 -6 Q-5 0 -12 2 L-10 -3Z':'M-15 8 Q-22 -14 -6 -17 Q12 -21 17 -7 L15 7 L12 -2 L10 3 L7 -1 L5 3 L4 -2 L-1 5 L-2 -2 L-7 2 L-6 -2 L-11 3 L-11 -1Z',dark);
      glint('M-13 -6 Q-11 -12 -5 -13 M-8 -6 L-4 -10 M5 -12 L10 -8');
      if(id==='toji'){L('M-7 10 Q0 14 6 10',K,1.1);L('M-6 8 L-5 14 M-7 12 L-4 11','#99473b',1.1)}break}
    case 'kakashi':
      p('M-15 3 L-20 -10 L-14 -8 L-19 -19 L-10 -15 L-11 -26 L-4 -20 L4 -25 L3 -21 L16 -27 L12 -18 L23 -20 L16 -11 L21 -10 L14 1Z',ice);
      glint('M-12 -12 L-15 -16 M-6 -14 L-9 -22 M1 -15 L11 -22 M10 -12 L17 -17',W);
      band(false);L('M7 -1 L6 10','#992f38',1.1);sharingan(false);
      L('M-11 4 Q-7 2 -3 4',K,1.45);
      p('M-15 6 L0 5 L3 7 L9 7 L15 5 Q13 17 0 17 Q-13 17 -15 6Z',dark);glint('M-12 8 L-2 7 L2 9');break;
    case 'itachi':case 'madara':
      M(()=>{sharingan(false);L('M3 7 L8 12','#794e4b',.86)});
      if(id==='itachi'){band(true);M(()=>{p('M0 -14 Q14 -22 18 -5 L15 17 L12 10 L12 -1 L6 3 L10 -6 Q8 -12 0 -11Z',dark);glint('M6 -14 Q16 -12 15 -1')})}
      else {p('M-18 6 L-22 -11 L-16 -9 L-16 -19 L-11 -16 L-4 -24 L-3 -20 L9 -22 L8 -19 L18 -16 L16 -13 L22 -7 L16 -8 L15 9 L12 -3 L9 1 L7 -8 Q3 4 -11 12 L-7 4 L-15 9 L-12 1Z',dark);glint('M-14 -6 L-6 -15 M-10 0 Q0 -7 2 -15 M-5 4 L2 -5');L('M4 9 L8 14 M11 7 L13 10','#7e5851',.7)}break;
    case 'zoro':
      M(()=>{p('M0 -16 L5 -20 L6 -17 L13 -19 L12 -14 L18 -14 L16 -9 L20 -7 L15 4 L12 -3 L9 -2 L8 -5 L3 -3 L0 -5',G('#b4f782','#288345'));glint('M4 -9 L6 -14 M10 -8 L13 -12','#d7ffa2')});
      p('M-4 -12 L-2 -21 L2 -16 L4 -8 L0 -3Z','#82cd56',null);M(s=>{if(s<0)eye(K);else{L('M3 5 L11 4',K,1.7);L('M9 -3 L5 10','#963d36',1.36);for(let i=0;i<3;i++)E(13+i*2,9+i*.6,.9,3.8,Au,K,.55)}});
      grin();break;
    case 'sanji':
      eye('#354661');L('M2 1 Q5 -3 9 -2 Q12 0 9 1 Q7 1 8 -1',K,1.14);
      p('M-14 12 Q-22 -2 -13 -13 Q-5 -21 8 -16 Q21 -11 15 7 L12 0 L10 -6 L5 -8 Q3 3 -9 12 L-7 6 L-12 11 L-10 5Z',sun);
      glint('M-13 -4 Q-8 -14 1 -14 M-9 3 Q-2 -2 1 -9 M7 -14 L13 -8','#fff8c6');
      L('M-3 11 Q2 12 6 10 M-2 14 L-1 15 M1 14 L1 16 M4 13 L3 15',K,1);
      L('M4 11 L17 14',K,3);L('M4 11 L17 14',W,1.7);D(17,14,1.13,'#ff5e19');break;
    case 'ace':
      M(()=>{eye('#663e30');for(const [x,y] of [[8,9],[10,8],[11,10],[6,10]])D(x,y,.62,'#91412e')});grin();
      p('M-22 -9 Q-16 4 0 0 Q17 4 22 -9 L14 -7 L12 -18 Q9 -22 0 -19 Q-11 -23 -13 -16 L-15 -7Z',G('#ffbb50','#c44e15'));
      L('M-18 -6 Q0 -1 18 -6','#7f3018',2.8);
      for(let j=-4;j<=4;j++)D(j*3.1,-6-j*j*.12,1.45,'#eb4130',K,.46);
      M(s=>{D(4.5,-10,4.2,'#5cc8f4',K,.86);D(3,-11, .65,K);D(6,-11,.65,K);L(s>0?'M2 -8 Q4 -11 7 -8':'M2 -9 Q4 -6 7 -9',K,.85)});break;
    case 'nobara':
      M(()=>{eye('#b55627',1);L('M9 2 L12 0 M10 3 L14 2',K,1.1)});
      p('M-15 15 Q-24 -9 -9 -16 Q2 -21 8 -16 Q21 -16 18 13 L13 16 L12 -3 L8 -10 Q2 -1 -9 2 L-6 -3 L-12 3 L-11 16Z',G('#f1a054','#88341f'));
      glint('M-15 1 Q-15 -12 1 -14 M-9 -3 Q-1 -7 4 -13 M12 -11 L15 -5','#ffca87');L('M-4 11 Q0 14 5 10','#86352d',1.3);break;
    case 'maki':
      M(()=>eye('#997823'));p('M-15 10 Q-22 -18 0 -17 Q21 -19 15 10 L12 -1 L8 -6 L9 1 L3 -4 L4 1 L-3 -5 L-1 1 L-10 -3 L-12 6Z',G('#327066','#082331'));
      glint('M-13 -6 Q-11 -13 -3 -14 M1 -13 L5 -8','#75ac90');
      M(()=>{p('M1 3 L13 2 L12 8 Q8 11 3 9Z','#b0eaff25',K,1.5);L('M9 4 L7 7','#ffffffaa',1)});L('M-2 4 H2',K,1.5);break;
    case 'zenitsu':
      M(()=>{L('M2 5 Q7 7 11 4 M3 2 L10 0','#633723',1.4);p('M10 -8 L17 -6 L19 5 L16 4 L18 11 L12 9Z',sun)});
      p('M-17 3 Q-21 -12 -8 -16 L-2 -20 L1 -17 Q19 -17 17 3 L11 0 L8 -6 L8 0 L2 2 L0 -5 L-2 2 L-8 0 L-8 -5 L-12 2Z',sun);
      M(()=>{p('M2 -5 L7 -8 L8 0 L2 2Z','#ff8420',K,.6);glint('M3 -14 L5 -9 M9 -12 L12 -7','#fff8be')});break;
    case 'rengoku':
      M(()=>{p('M0 -15 L6 -23 L10 -17 L19 -19 L16 -12 L23 -10 L17 -6 L20 3 L16 0 L18 12 L13 7 L12 14 L9 -1 L5 -7 L2 -4 L0 -9',sun);
        p('M13 1 L16 5 L15 2 L19 13 L14 9 L12 16 L11 7Z','#e33414',null);
        eye('#ff9d12',1);D(6.6,5.5,1.4,'#ae2913');D(6.6,5.4,.74,W);
        p('M1 2 Q7 -7 12 -5 L10 -3 L15 -4 Q10 1 6 0Z',K,K,.6);glint('M4 -11 L7 -18 M11 -10 L15 -14','#fffac2')});grin();break;
    }
  }
  // Vestuario, equipo y postura. El arma se mueve con la mano, sin generar objetos de combate.
  function body1(o,t,rc,c){
    const {tr:P,ln:L,el:E,ball:D,pair:M,grad:G,at,ink:K,white:W,gold:Y}=X;
    const id=c.id, is=(...a)=>a.includes(id), walk=o.moving?Math.sin(13*t):0;
    const [main,trim]=palette1[id], cloth=G(main,'#11172d'), skin=is('freezer')?'#f7f4ff':is('buu')?'#ff8cb9':is('cell')?'#ece2ff':'#ffc590';
    const steel=G('#7188ac','#f6fcff');
    const stroke=(d,color,w)=>{L(d,K,w+2);L(d,color,w)};
    if(o.noShadow&&!o.big&&o.roll===undefined)ctx.scale(.87,.87);
    if(is('freezer')){stroke('M0 -7 Q-22 -32 -28 -10 Q-31 6 -23 10','#ccc1e6',6);L('M-3 -8 Q-22 -29 -27 -10',W,2);P('M-26 10 Q-21 17 -16 17 L-22 8','#eeeaff')}
    if(is('trunks','yuta')){stroke('M-21 -18 L16 14',is('trunks')?'#e46529':'#b12d34',4);L('M-21 -18 L-15 -13',Y,2)}
    if(is('maki'))stroke('M0 -9 Q-11 -24 7 -29','#19483f',6);
    if(is('itachi','buu','rengoku','zenitsu','madara','zoro','sasuke')){const c=is('buu')?'#743593':is('rengoku')?'#fff5d5':is('madara')?'#2a1a26':main;Arsenal.cape(is('itachi','buu','rengoku','zenitsu')?'cape':'faldon',c,o,t,is('rengoku')?'#e8481e':is('zenitsu')?'#ffffff':null,is('itachi','buu')?.98:.92)}
    M(s=>{
      if(is('cell')){P('M5 0 L9 -24 Q24 -20 20 9 L12 13Z',G('#364362',K));L('M11 -21 Q17 -17 18 -8','#7686aa',1.2)}
      if(walk)E(8,-10+s*walk*2.7,5,7,is('toji','buu')?W:cloth,K,1.3,s*.08);
    });
    if(!Equipo.torax())E(0,0,is('buu')?20:17,15,is('ace','inosuke','buu')?skin:cloth,K,1.6);
    if(is('buu')){stroke('M-16 -9 Q0 -15 16 -9',K,5);E(0,-14,6,3.8,Y);L('M-3 -12 L-3 -16 L0 -13 L3 -16 L3 -12',K,1.2)}
    if(is('sasuke')){stroke('M-17 -8 Q0 -17 17 -8','#694499',5);for(let j=-4;j<=4;j++)E(j*3.6,-14+j*j*.28,2.1,3.5,'#ad80db',K,.75,.65)}
    if(is('toji')){for(let j=0;j<10;j++)E(-17+j*4,-7-8*Math.sin(.35*j),3.7,5.5,G('#cf99b1','#573358'),K,.86,-.4);E(-18,-5,5,6,'#ac7398');D(-20,-4,.8,K);D(-16,-4,.8,K);E(-18,-1,2,1.3,K)}
    if(is('ace'))for(let j=-5;j<=5;j++)D(j*3.05,15-j*j*.26,1.86,'#da3524',K,.7);
    if(is('sanji','trunks','yuta','gohan','zoro','sasuke','kakashi','itachi','megumi','maki','nobara','rengoku','zenitsu')){
      M(()=>{P('M0 16 L11 5 L16 9 L9 10 L11 13Z',trim,K,.78);if(is('sanji','megumi','nobara','maki','yuta'))D(6,14,1.2,Y,K,.6)});
      if(is('sanji'))P('M-2 12 L2 12 L3 17 L0 20 L-3 17Z',K)
    }
    function equipment(s){
      if(s<0&&!is('zoro','inosuke')){
        if(is('nobara')){for(let j=-1;j<=1;j++)at(0,0,1,j*.35,()=>{stroke('M0 -3 V8','#d1dce9',1);L('M-2 -3 H2',W,1.4)})}
        return
      }
      if(is('madara')){
        ctx.rotate(Math.PI);ctx.translate(0,2);ctx.scale(.86,.86);
        stroke('M0 4 V-25','#693e31',2.8);
        P('M0 -5 C-9 -5 -11 -14 -6 -19 C-15 -33 15 -33 6 -19 C11 -14 9 -5 0 -5Z','#efe0bf',K,2.3);
        L('M0 -29 V-6 M-7 -18 H7',K,1.1);for(let y of [-24,-14])for(let x of [-4,4]){D(x,y,1.45,'#a12730',K,.4);L('M'+x+' '+y+'q2 0 2 -3','#a12730',.85)}return
      }
      if(is('maki')&&o.pl?.mkW){P('M-3 -5 H3 V19 L-2 23 L-3 15Z',steel);L('M0 5 V18',K,1.4);return}
      if(is('maki')){stroke('M0 -28 V12','#bc3236',2.5);P('M-2 10 L-1 17 Q0 25 6 27 L2 10Z',steel);L('M-2 10 H2',Y,2);return}
      if(is('itachi')){P('M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z',steel);D(0,0,1.45,K);return}
      if(is('nobara')){stroke('M0 -6 V10','#964929',2.7);P('M-7 6 L3 6 L8 4 L8 12 L3 10 L-7 11Z',steel);L('M-6 7 V10','#ee6569',2);return}
      if(is('kakashi')){if(o.pl&&game&&o.pl.knifeBack>game.t)return;D(0,-6,2,null,K,1.6);stroke('M0 -4 V5','#bbb4a7',2);P('M0 3 L4 7 L0 16 L-4 7Z','#36435d');L('M0 5 V13',W,.8);return}
      if(!is('trunks','sasuke','zoro','yuta','toji','zenitsu','rengoku','inosuke'))return;
      stroke('M0 -6 V6',is('trunks')?'#304f8a':is('inosuke')?W:K,2.8);
      L('M-1 -5 L1 -4 M-1 -2 L1 -1 M-1 1 L1 2 M-1 4 L1 5',trim,1.12);
      if(!is('inosuke','sasuke'))E(0,5,4.7,1.48,is('rengoku')?'#ff5721':Y);
      if(is('inosuke'))P('M-2 4 L2 4 L2 8 L0 10 L2 10 L2 13 L0 15 L2 15 L2 18 L0 20 L2 20 L-2 25Z',steel);
      else {P(is('trunks')?'M-3 6 H3 V21 L0 26 L-3 21Z':'M-1.6 6 L1.6 6 Q1 20 4 25 Q-1 22 -1.6 6Z',steel);L('M0 7 Q0 19 2 22',W,.9);
        if(is('zenitsu'))L('M1 7 L-1 12 L1 12 L0 17 L2 17 L1 21',Y,1.2);
        if(is('rengoku'))P('M-2 6 L-1 12 L0 10 L2 17 L1 7 L6 3 L3 4 L4 1 L0 4 L-5 2 L-4 6Z','#ffba17','#d13818',.8)}
    }
    // El arma, antes que el brazo y el puño: la mano se cierra encima del mango
    const mano=s=>{const pose=KitVistas.pose(o.pl,id,s);return {pose,mx:pose?.x??(is('megumi')?8.4:20),my:pose?.y??(is('megumi')?17.4:15+s*walk*2.4+rc*2),k:pose?.k??1,a:pose?.a??((is('madara')?.3:-.23)-rc*.4)}};
    const libre=s=>s>0&&o.pl?.armaFuera&&is('maki','toji','itachi','kakashi'),lleva=s=>!libre(s)&&(s>0?is('trunks','sasuke','zoro','yuta','toji','zenitsu','rengoku','inosuke','madara','maki','itachi','nobara','kakashi'):is('zoro','inosuke','nobara'));
    M(s=>{const {pose,mx,my,k,a}=mano(s);if(!pose?.f&&!libre(s))at(mx,my,k,a,()=>{ctx.translate(0,is('itachi')?7:is('kakashi')?5:is('nobara')?3:2.6);equipment(s)})});
    M(s=>{
      const bareArm=is('gohan','buu','freezer','ace','inosuke','toji','maki');
      const sleeve=bareArm?G(is('buu')?'#ffb5d8':'#fff4d6',skin):cloth;
      if(!Equipo.tiene())E(15,0,6.7,8,sleeve,K,1.45,-.27);
      if(is('madara','kakashi'))for(let i=0;i<3;i++)at(16,i*3.5-6,1,-.15,()=>{P('M-5 -3 L5 -3 L6 2 L-5 3Z',main);L('M-4 -1 H4',trim,.95);D(4,0,.7,Y)});
      if(is('freezer','cell')){E(16,-2,4.4,5,is('cell')?K:'#873ed1');D(15,-4,1.45,'#e3ceff',null)}
      if(is('trunks')&&s===1){D(17,-2,4,W);D(17,-2,2.8,'#206bd9');L('M18 -3 Q15 -4 15 -2 Q15 0 18 -1',W,1)}
      if(is('zenitsu'))P('M13 0 L17 -5 L20 0Z M15 5 L18 2 L20 6Z',W,null);
      if(is('itachi'))P('M12 1 Q10 -3 15 -4 Q20 -7 20 -2 Q24 1 19 3 L13 3 L16 0Z','#e12c36',W,.7);
      if(is('inosuke'))P('M9 -8 L12 -18 L14 -14 L18 -18 L18 -12 L21 -13 L18 -5Z','#956240');
      
      const {pose,mx,my}=mano(s);
      Estilo.brazo(15.6,0,mx,my-1,7.6,sleeve,is('gohan','kakashi','buu','ace','cell','maki')?trim:null);
      at(mx,my,pose?.k??1,pose?.a??((is('madara')?.48:-.23)-rc*.4),()=>{
        const mano=is('kakashi')?'#2a3040':is('buu')?Y:skin;
        if(!pose?.f)Estilo.puno(mano,5.2);Posturas.remate(lleva(s)&&pose?{...pose,o:0,d:0}:pose,s,mano,4.8);if(pose?.f)return;
        
        if(is('ace')){L('M-4 -3 H4',Y,1.7);D(1,-3,2,'#44c4e1')}
      })
    });
    at(0,-2+rc*.7,is('buu','freezer')?.92:.84,Math.PI/2,()=>Estilo.cabeza(c.id,()=>Retratos.head({c,o,t,r:16})));
    if(is('gohan')&&o.pl?.kvGesto===1){
      const h=KitVistas.pose(o.pl,id,1);
      if(h&&!h.o)M(()=>{L('M15 0 L12 -8 L'+h.x+' '+h.y,'#441d75',6);D(h.x,h.y,4.4,skin,K,1);L('M4 '+h.y+' l-3 -3 M6 '+h.y+' l-2 -4',skin,2)})
    }
    if(is('zoro')){ctx.save();ctx.translate(0,o.frontal?0:2.4);stroke('M-18 10 H10',W,2.4);E(10,10,1.65,4.6,Y);P('M11 8 Q27 9 34 6 Q30 11 11 11Z',steel);L('M-15 9 L-14 11 M-11 9 L-10 11 M-7 9 L-6 11',Y,1.35);ctx.restore()}
  }
  const palette1 = {};
  F('gohan', 'gi ki 4c1d95 1e40af');
  F('gohan', null, {body:body1}); R('gohan',portrait1);
  palette1.gohan=['#4c1d95','#1e40af'];
  F('freezer', 'tail power f5f3ff a855f7', { tone: '#f5f3ff' });
  F('freezer', null, {body:body1}); R('freezer',portrait1);
  palette1.freezer=['#f5f3ff','#a855f7'];
  F('cell', 'wing ki 84cc16 1f2937', { tone: '#f3e8ff' });
  F('cell', null, {body:body1}); R('cell',portrait1);
  palette1.cell=['#84cc16','#1f2937'];
  F('trunks', 'coat sword 1e3a8a a78bfa');
  F('trunks', null, {body:body1}); R('trunks',portrait1);
  palette1.trunks=['#1e3a8a','#a78bfa'];
  F('buu', 'blob none f9a8d4 7e22ce', { tone: '#f9a8d4', paw: '#f9a8d4' });
  F('buu', null, {body:body1}); R('buu',portrait1);
  palette1.buu=['#f9a8d4','#7e22ce'];
  F('sasuke', 'robe sword e5e7eb 6d28d9');
  F('sasuke', null, {body:body1}); R('sasuke',portrait1);
  palette1.sasuke=['#e5e7eb','#6d28d9'];
  F('kakashi', 'vest knife 3f6212 1e3a8a');
  F('kakashi', null, {body:body1}); R('kakashi',portrait1);
  palette1.kakashi=['#3f6212','#1e3a8a'];
  F('itachi', 'cloak star 111827 dc2626');
  F('itachi', null, {body:body1}); R('itachi',portrait1);
  palette1.itachi=['#111827','#dc2626'];
  F('madara', 'plate spear 7f1d1d dc2626');
  F('madara', null, {body:body1}); R('madara',portrait1);
  palette1.madara=['#7f1d1d','#dc2626'];
  F('zoro', 'gi twinblade f4f1e8 16a34a');
  F('zoro', null, {body:body1}); R('zoro',portrait1);
  palette1.zoro=['#f4f1e8','#16a34a'];
  F('sanji', 'suit none 1f2937 3b82f6');
  F('sanji', null, {body:body1}); R('sanji',portrait1);
  palette1.sanji=['#1f2937','#3b82f6'];
  F('ace', 'short fire 1f2937 f97316', { bare: true, tone: '#f0b98a' });
  F('ace', null, {body:body1}); R('ace',portrait1);
  palette1.ace=['#1f2937','#f97316'];
  F('megumi', 'school void 1e293b 334155');
  F('megumi', null, {body:body1}); R('megumi',portrait1);
  palette1.megumi=['#1e293b','#334155'];
  F('nobara', 'school hammer 1e293b c2703d');
  F('nobara', null, {body:body1}); R('nobara',portrait1);
  palette1.nobara=['#1e293b','#c2703d'];
  F('yuta', 'school sword f1f5f9 cbd5e1');
  F('yuta', null, {body:body1}); R('yuta',portrait1);
  palette1.yuta=['#f1f5f9','#cbd5e1'];
  F('toji', 'suit sword 111827 9ca3af', { tone: '#f2c7a0' });
  F('toji', null, {body:body1}); R('toji',portrait1);
  palette1.toji=['#111827','#9ca3af'];
  F('maki', 'school spear 1e293b 166534');
  F('maki', null, {body:body1}); R('maki',portrait1);
  palette1.maki=['#1e293b','#166534'];
  F('zenitsu', 'robe sword facc15 1f2937');
  F('zenitsu', null, {body:body1}); R('zenitsu',portrait1);
  palette1.zenitsu=['#facc15','#1f2937'];
  F('rengoku', 'robe sword f8fafc ef4444');
  F('rengoku', null, {body:body1}); R('rengoku',portrait1);
  palette1.rengoku=['#f8fafc','#ef4444'];
  F('inosuke', 'short twinblade 1e3a8a 64748b', { bare: true, tone: '#f2c7a0' });
  F('inosuke', null, {body:body1}); R('inosuke',portrait1);
  palette1.inosuke=['#1e3a8a','#64748b'];
  // Tanda 2. Retratos compartidos entre el selector y la proyeccion cenital.
  function portrait2({id,c,q,p:P,face,mirror:M,line:L,dot:D,oval:E,grad:G,K,W,Au:Y,grin}){
    const dark=G('#3c415c','#090c19'),gold=G('#fff293','#df8716'),red=G('#ff4a54','#800f28'),silver=G('#ffffff','#92aace');
    const is=(...a)=>a.includes(id), god=c.skin==='nvlokit'||id==='nvlokit';
    const light=(d,v='#8290af')=>L(d,v,.86);
    const mouth=(happy=false)=>L(happy?'M-3 11 Q0 13 3 11':'M-3 11 Q0 10.6 3 11',K,.94);
    function eye(f,big=false,angry=false){
      const shape=big?'M2 4 Q6 -2 12 3 Q11 10 5 9 Q2 8 2 4Z':'M2 4 L12 2 Q11 8 5 7 L3 6Z';
      P(shape,W,K,.75);
      E(6.6,big?5.3:4.85,big?2.95:2,big?3.53:2.13,f,K,.57);
      D(6.6,5,big?1.38:.97,K);D(5.75,big?3.65:4.1,big?.98:.64,W);
      L(big?'M2 4 Q6 -2 12 3 L13 2':'M2 4 L12 1.8',K,1.42);
      if(angry)L('M1 2 L10 -1',K,1.34)
    }
    function locks(col,tip){
      M(()=>{P('M0 -16 Q14 -23 18 -9 Q22 -4 18 2 L21 10 L17 8 L19 17 L12 14 L9 19 L6 11 L0 8Z',col);
        if(tip)P('M12 8 L17 12 L16 8 L19 17 L12 14 L9 19 L8 11Z',tip,null)})
    }
    if(is('pantera','venom')){
      const cat=id==='pantera',edge='#adbbde';
      if(cat)M(()=>{P('M6 -11 Q9 -18 15 -20 L15 -5Z',dark);P('M10 -12 L14 -17 L13 -9Z','#9380d6',null)});
      face('#3f4969','#030611');
      if(cat){
        M(()=>{L('M1 -15 Q2 -5 7 -3 L14 -6 M6 -14 L10 -8 L14 -9 M15 0 L12 7 L6 10 L4 14',edge,1.14);
          P('M1 3 L12 -1 L9 5 L4 6Z',K);P('M3 3 L11 1 L8 4 L5 4Z','#f0faff',null);
          L('M2 -6 L5 -4 M10 7 L14 4 M7 12 L10 10','#be91ff',1.2);
          P('M0 6 L5 7 L3 10 L0 11Z','#626c88',K,.6);L('M0 12 L4 14',edge,.76)});
        P('M0 -13 L2 -6 L0 -2 L-2 -6Z','#a796fd',null)
      }else{
        M(()=>{P('M1 2 Q4 -4 13 -11 L11 -6 L16 -7 Q14 -1 11 1 L14 1 Q10 5 4 5Z',W,K,.85);light('M2 -12 L6 -13 L4 -9','#5979a4')});
        P('M-14 3 Q0 11 14 3 Q10 18 0 17 Q-10 18 -14 3Z','#730b31');
        for(let i=-5;i<=5;i++){const x=i*2.35,a=7-i*i*.134,b=16-i*i*.35;
          P('M'+(x-1.3)+' '+a+' L'+x+' '+(a+3.9-Math.abs(i)*.45)+' L'+(x+1.3)+' '+a+'Z',W,K,.4);
          if(Math.abs(i)<5)P('M'+(x-1.15)+' '+b+' L'+x+' '+(b-3.45)+' L'+(x+1.15)+' '+b+'Z',W,K,.4)}
        P('M-3 12 Q1 9 4 14 C9 24 20 12 15 9 C25 15 10 27 2 19Z',G('#ff94ae','#dc2256'));light('M1 13 Q7 23 14 17','#ff96b0')
      }return
    }
    if(is('nezuko','yor','loki','nvlokit','mikasa'))locks(dark,id==='nezuko'?'#f47734':null);
    if(id==='power')locks(G('#ffdcc0','#ca7a62'));
    if(id==='bruja')locks(G('#ce5535','#692130'));
    if(id==='fern')M(()=>P('M0 -18 Q18 -19 18 -5 L19 18 L14 16 L9 19 L4 9Z',G('#a475c7','#442859')));
    if(is('levi','mikasa','jinwoo','killua','fern','yor'))face('#fff1dd','#d9a58d');
    else if(is('gon','joseph','allmight'))face('#ffda93','#c77748');else face('#ffe6c9','#e9a47e');
    switch(id){
    case 'nezuko':
      M(()=>{eye('#fe73a8',true);L('M7 4 V7','#913655',.6);L('M9 10 L15 6','#932339',1.65);L('M9 2 L12 0',K,1)});
      P('M-15 13 Q-22 0 -15 -10 Q-6 -23 9 -15 Q19 -12 15 9 L11 -3 Q7 -3 1 -11 Q-3 -3 -12 1 L-12 9Z',dark);
      light('M-14 -4 Q-10 -11 -4 -12 M6 -12 Q9 -6 13 -6');
      P('M12 -8 L10 -16 L15 -13 L20 -15 L18 -6 L15 -9Z','#ffadd7');D(15,-11,2,'#ee6da5',K,.65);
      P('M-10 9 Q0 8 10 9 V14 Q0 16 -10 14Z',G('#c6e283','#539536'));L('M-9 10 H9','#dfefa6',1.1);M(()=>L('M7 9 V14','#355725',1.25));break;
    case 'todoroki':
      P('M2 -5 Q9 -10 15 -3 L14 4 L11 9 L7 8 L5 10 L2 6 L3 3Z','#c66b59',null);
      M(s=>{eye(s>0?'#29dbd1':'#596778');P('M0 -17 L4 -19 L8 -16 L12 -17 L12 -14 L18 -11 L16 -8 L19 -3 L16 -4 L15 7 L11 0 L10 3 L8 -3 L5 2 L4 -4 L0 3Z',s>0?G('#d52637','#650d23'):silver,K,.95);
        light('M3 -13 L2 -6 M7 -12 L9 -7 M12 -11 L14 -6',s>0?'#fa6461':W)});mouth();break;
    case 'allmight':
      M(()=>{P('M0 -13 L8 -17 L8 -13 L17 -14 L14 -9 L18 -7 L14 3 L11 -3 L6 -6 L0 -2',gold);
        P('M1 -4 Q5 -20 20 -30 Q11 -18 9 -5 L4 -1Z',gold);light('M5 -7 Q9 -18 15 -24','#fff9bd');
        P('M1 3 L13 -2 L11 6 L8 5 L6 9 L4 6Z',K);L('M4 3 L10 1','#6ff6ff',1.36);
        L('M1 1 L12 -4','#f8c42c',2.2);L('M12 6 L10 10','#a65d40',1)});
      P('M-10 8 Q0 11 10 8 Q7 16 0 15 Q-8 15 -10 8Z',W);L('M-8 11 Q0 13 8 11 M0 10 V14','#846359',.58);break;
    case 'ichigo':
      M(()=>{eye('#854221',false,true);P('M0 -17 L5 -22 L6 -16 L14 -19 L13 -14 L19 -15 L16 -9 L21 -8 L16 -5 L19 0 L14 -1 L13 5 L10 -3 L8 0 L6 -5 L3 1 L0 -5',G('#ffb332','#d63c0b'));light('M4 -9 L5 -15 M9 -8 L12 -13 M13 -6 L16 -9','#ffe06a')});
      P('M-5 -12 L2 -21 L4 -11 L0 1 L-2 -6 L-5 -4Z','#f98415',null);mouth();
      if(q.nvHollow>0){
        P('M-14 -7 Q0 -15 14 -7 L15 4 L10 12 L6 16 L-6 16 L-10 12 L-15 4Z',silver);
        P('M-12 -8 L-8 -9 L-3 4 L-6 3Z M-15 -4 L-13 -6 L-9 4 L-11 9Z M-11 10 L-6 7 L-8 14Z','#ba1224',null);
        M(()=>{P('M1 4 L13 0 L10 6 L4 7Z',K);D(6,4.7,1.1,Y);L('M2 10 L2 15 M5 10 L5 14 M8 9 L8 12',K,1)});
        L('M-9 9 Q0 12 9 9',K,1)
      }break;
    case 'levi':case 'mikasa':{
      const levi=id==='levi';
      M(()=>{eye(levi?'#617285':'#464056');L('M3 2 L11 0 M4 8 L9 8','#674f50',.83)});
      mouth();
      if(levi){
        M(()=>{P('M0 -16 Q17 -20 17 -4 L15 6 L12 -4 L10 1 L7 -6 L6 1 L3 -5 L1 2 L0 -10Z',dark);light('M3 -13 Q11 -14 14 -6 M5 -10 L7 -8')});
        P('M-10 13 Q0 17 10 13 L6 18 L0 17 L-5 19Z',silver)
      }else{
        P('M-15 16 Q-23 -4 -13 -14 Q-6 -20 3 -16 Q19 -19 18 2 L16 15 L11 9 L12 -2 L6 -7 L3 5 L1 -4 L-10 1 L-12 12Z',dark);
        light('M-14 -3 Q-12 -12 -3 -13 M5 -13 Q14 -12 15 -5');L('M8 8 L11 10','#b36057',.84);
        P('M-15 10 Q0 17 15 10 L14 16 Q3 20 -14 16Z',red);light('M-10 13 Q-4 17 9 15','#ff7967')
      }break}
    case 'saitama':
      E(-6,-10,5.4,2.4,'#fff6dc',null,1,-.56);D(-11,-5,1.25,W);
      M(()=>{E(15.7,4,2,3.8,'#e6a479',K,.86);E(6.7,4,4.25,2.9,W,K,.74);D(6.7,4,.93,K);L('M2 1 L11 1 M3 -2 L10 -3',K,.83)});
      L('M0 6 L-1 8 L0 8 M-2 11 L3 11',K,.8);break;
    case 'genos':
      M(()=>{P('M2 4 L13 1 Q11 9 4 8Z',K);D(7,5,2.2,'#ffb116');D(7,5,.95,K);D(6,4,.57,W);P('M13 -4 L17 -2 L17 7 L13 10 L12 5Z',dark);D(15,4,1,Y);L('M10 8 L12 10 L11 12','#695556',.9);
        P('M0 -18 L8 -20 L8 -15 L16 -17 L14 -12 L20 -11 L16 -6 L19 -3 L14 -4 L12 1 L9 -4 L7 2 L5 -4 L2 2 L0 -5',gold);light('M3 -13 L4 -7 M10 -10 L13 -13','#fff8c4')});
      P('M-4 -14 L2 -22 L4 -11 L0 3 L-2 -5Z','#ffe983',null);mouth();break;
    case 'gon':
      M(()=>{eye('#a55824',true,true);P('M0 -6 L5 -27 L8 -18 L15 -26 L14 -15 L20 -19 L17 -5 L14 3 L11 -7 L8 -4 L5 -9 L0 -5Z',G('#217441','#071216'));light('M10 -9 L13 -20 M15 -8 L17 -14','#5ed26e')});
      P('M-8 -13 L-5 -26 L-3 -21 L0 -32 L5 -15 L0 -6Z','#12422c',null);light('M0 -12 L0 -26','#3ea95e');grin();break;
    case 'killua':
      M(()=>{eye('#3185d2',true);P('M0 -17 L6 -22 L7 -17 L15 -20 L13 -15 L21 -15 L16 -9 L23 -7 L16 -4 L20 0 L16 0 L14 9 L11 0 L9 2 L8 -4 L4 1 L3 -5 L0 2',silver);
        light('M4 -11 L6 -17 M10 -8 L15 -12 M13 -5 L18 -7',W)});
      P('M-6 -10 L0 -20 L3 -12 L1 3 L-3 -5 L-5 -1Z',silver,null);L('M-3 11 Q3 13 6 9',K,1.08);break;
    case 'giorno':
      M(()=>{eye('#28bb99',false,true);P('M0 -14 Q17 -20 17 -3 L14 11 L11 5 L13 -3 L6 -8 L0 -5Z',gold);D(14,9,1.7,'#4ba4e6',K,.7);L('M10 7 L11 9','#985a52',.8)});
      for(const x of [-10,10,0]){let y=x?-8:-10;E(x,y,5.8,6.6,gold);E(x,y,3.3,4,'#945118',K,.78);E(x,y-.8,2.6,2.9,K,null);E(x-1,y-4.9,2.25,.78,'#fffac2',null)}
      L('M-3 11 L1 10 L4 11 M-2 12 H2','#984757',1);break;
    case 'joseph':
      M(()=>{eye('#48a987',false,true);L('M3 1 L11 -1',K,1.8);P('M0 -10 L3 -22 L7 -16 L15 -21 L14 -15 L20 -16 L16 -9 L20 -6 L14 2 L9 -5Z',G('#9f593d','#371e2a'))});
      P('M-17 -6 Q0 -12 17 -6 L16 0 Q0 -5 -16 0Z','#eb6e35');
      for(let x=-12;x<=12;x+=6){let y=-5+x*x*.012;P('M'+(x-3)+' '+(y+2)+' L'+x+' '+(y-2)+' L'+(x+3)+' '+(y+2)+'Z','#ffe580',null)}
      P('M-13 -10 L-19 -16 L-9 -15 L-5 -23 L-2 -18 L6 -25 L6 -18 L15 -17 L8 -9 L9 -4 L2 -8 L-4 2 L-5 -7 L-11 -3Z',G('#a2643b','#32202a'));light('M-11 -12 L-6 -14 M-3 -11 L3 -19 M2 -10 L7 -13','#df975b');grin();break;
    case 'power':
      M(()=>{E(6.6,5,4.4,3.85,W,K,.9);D(6.6,5,3.12,'#ffdb3a','#b83923',.65);L('M4 5 H9 M6.5 2 V8','#d52d20',1.24);L('M2 4 Q7 0 12 2',K,1.3)});
      P('M-14 14 Q-23 -5 -12 -14 Q-5 -19 3 -16 Q18 -16 17 -2 L15 14 L11 6 L12 0 L6 -6 L4 1 L1 -4 L-2 8 L-3 -3 L-11 2 L-11 10Z',G('#ffe5bd','#e89478'));
      M(()=>{P('M5 -10 Q6 -18 11 -23 L12 -10 Q9 -7 5 -10Z',red);light('M7 -12 L10 -19','#ff9b81')});
      P('M-6 10 Q0 12 6 9 Q2 17 -6 10Z','#912631');P('M-5 10 L-2 14 L-1 11 L2 14 L5 10Z',W,K,.48);break;
    case 'jinwoo':
      M(()=>{P('M1 5 L13 1 L10 7 L5 8Z','#322451');L('M3 5 L12 3','#947aff',2.1);D(6,4.5,1.26,'#e1faff');L('M6 9 L11 7','#a68885',.75)});
      P('M-15 8 L-20 -6 L-16 -5 L-17 -13 L-10 -12 L-5 -20 L-1 -16 L9 -21 L8 -16 L17 -15 L14 -10 L20 -7 L16 -4 L15 8 L11 0 L8 2 L8 -4 L3 5 L2 -3 L-4 4 L-3 -4 L-10 1 L-11 -3Z',G('#343957','#060616'));
      light('M-15 -5 L-10 -9 M-8 -5 L-3 -12 M4 -7 L7 -14 M11 -8 L15 -7','#7473ae');mouth();break;
    case 'yor':
      M(()=>{eye('#bc1836',true);L('M9 2 L13 0',K,1.12)});
      P('M-15 16 Q-20 -1 -14 -11 Q-10 -18 0 -17 Q18 -18 17 3 L14 17 L11 9 L12 -2 L6 1 L2 -6 L2 1 L-6 -3 L-12 1 L-11 12Z',dark);
      L('M-15 -7 Q0 -22 15 -7',Y,2.3);
      M(()=>{L('M12 -7 L21 -14 M14 -6 L21 -8 M14 6 L16 15',Y,1.25);D(14,-7,4.2,gold,K,.76);L('M11 -7 Q15 -12 17 -6 L14 -4 L13 -7 L15 -8','#985818',.74);E(16,14,1.4,2.5,Y,K,.6)});mouth(true);break;
    case 'fern':
      M(()=>{eye('#8456ae');L('M2 3 H12',K,1.6);L('M6 9 H10','#d59291',1)});
      P('M-15 15 Q-22 -15 -5 -17 Q14 -21 17 -7 L16 17 L12 12 L11 0 L5 1 L4 -4 L3 1 L-6 1 L-7 -3 L-8 0 L-12 0 L-12 14Z',G('#ae81cc','#593675'));
      light('M-13 -5 Q-11 -13 -4 -14 M-4 -9 V-3 M1 -10 V-3 M9 -10 L10 -4','#d6acf0');mouth();break;
    case 'bruja':
      M(()=>{eye('#fc193c',true);P('M0 -3 L6 -10 L8 -5 L17 -19 L15 -3 L11 9 L11 -1 L6 -2 L0 2Z',red);light('M2 -2 L6 -7 L8 -3 L15 -14','#ff8a86')});
      P('M-4 -6 L0 -16 L4 -6 L0 1Z',red);P('M-1 -6 L0 -11 L2 -6 L0 -3Z','#ff9c9b',null);L('M-4 11 Q0 13 4 11','#9f1831',1.75);break;
    case 'loki':case 'nvlokit':
      M(()=>{eye(god?'#33e991':'#32844c',false,true);L('M5 8 L10 7','#ad735b',.65);
        P('M0 -17 Q17 -19 18 -4 L15 10 L12 3 L12 -5 L6 -9 L0 -5',dark);light('M3 -13 Q12 -16 15 -6')});
      P('M-15 0 L-14 -11 L-5 -13 L0 -17 L5 -13 L14 -11 L15 0 L9 -5 L0 -1 L-9 -5Z',god?G('#927e46','#232928'):gold);
      M(()=>{P(god?'M8 -8 Q16 -15 11 -24 Q9 -29 14 -33 Q12 -28 15 -23 Q20 -13 12 -6Z':'M6 -9 Q18 -20 14 -32 Q25 -17 13 -5Z',god?G('#d7ba64','#46392c'):gold);light('M10 -10 Q17 -17 15 -24','#ffedaa')});
      P('M-3 -9 L0 -14 L3 -9 L0 -5Z','#2bc47d',K,.7);L(god?'M-3 11 H3':'M-4 11 Q2 13 6 9',K,1.04);break
    }
  }

  function body2(o,t,rc,c){
    const {tr:P,ln:L,el:E,ball:D,pair:M,grad:G,at,ink:K,white:W,gold:Y}=X;
    const id=c.id,is=(...a)=>a.includes(id),god=c.skin==='nvlokit'||id==='nvlokit',aot=is('levi','mikasa');
    const [main,trim]=palette2[god?'nvlokit':id],walk=o.moving?Math.sin(13*t):0;
    const dark=G('#404d69','#0d1222'),cloth=G(main,'#17192e'),steel=G('#7f92b0','#f4faff'),flesh=G('#fff0cb','#eb985e'),gold=G('#ffec87','#b5690e'),red=G('#ff4841','#97142a');
    const bar=(d,v,w)=>{L(d,K,w+2);L(d,v,w)};
    if(o.noShadow&&!o.big&&o.roll===undefined)ctx.scale(.87,.87);
    if(is('venom')&&o.pl?.nvRage>0){const grow=1+.22*Math.min(1,o.pl.nvRage*3);ctx.scale(grow,grow)}
    if(is('joseph','mikasa'))at(-8,-9,1,-.38+walk*.1,()=>{
      P('M-3 2 Q-15 -1 -12 -15 L-7 -12 L-5 -16 Q-6 -5 5 -4Z',id==='mikasa'?red:'#eb8729');
      L('M-9 -10 Q-8 -4 -3 -3',id==='mikasa'?'#ff7a66':'#e7ff66',1.8)
    });
    if(is('giorno'))for(let j=0;j<4;j++)E(j*1.6,-21+j*3,3.8,3.3,gold);
    if(is('fern')){E(0,-14,9,7,'#70428b');M(()=>P('M0 -15 Q9 -22 8 -14 L4 -10Z','#92bbeb'))}
    if(is('yor','nezuko','power'))M(()=>P('M3 0 Q1 -15 12 -23 L11 -17 L19 -20 L14 -9 L22 -13 L15 4Z',is('power')?'#f7b997':is('nezuko')?G('#ea6527','#110f1c'):dark));
    espalda(god?'nvlokit':id,o,t);
    M(s=>{
      if(walk)E(8,-11+s*walk*2.35,5,6.7,is('saitama')?red:aot?steel:cloth,K,1.3);
      if(aot){
        P('M12 -14 L19 -17 L23 5 L16 4Z',steel);
        L('M15 -12 L18 1 M17 -13 L20 1',K,.83);D(18,-7,3.3,dark);D(18,-7,1.5,W);
      }
      if(is('venom')){
        const tendril='M10 -6 Q25 -6 22 -17 Q18 -25 12 -20 Q24 -24 19 -11 L11 -15Z';
        at(0,0,1,.07*Math.sin(t*5),()=>{P(tendril,dark);L('M20 -8 Q25 -17 18 -21','#7787ac',.8)})
      }
    });
    if(!Equipo.torax())E(0,0,is('allmight','venom')?20:16.5,15,cloth,K,1.36);
    if(is('todoroki'))bar('M-17 -6 Q0 -20 17 -6','#b6bac0',4);
    if(is('joseph','mikasa','levi','gon','nezuko','ichigo','killua','fern','power','allmight','giorno','yor','loki','nvlokit')){
      const collar=is('levi','ichigo','fern','power')?W:is('joseph')?'#fca03c':is('gon')?'#fb622a':is('killua')?'#613d90':is('nezuko')?'#ffb3cf':is('allmight','yor','giorno','loki','nvlokit')?Y:trim;
      bar('M-12 9 Q0 19 12 9',collar,3.4);
      if(is('power'))P('M-3 12 H3 L2 16 L0 21 L-2 17Z',K);
      if(is('fern','yor','giorno'))D(0,15,2.4,is('fern')?'#46c9b2':'#cf1e43',Y,.9)
    }
    function equipment(s){
      if(aot){
        ctx.rotate(id==='levi'&&s<0?-2.39:0);
        P('M-2 -5 H2 V5 L-3 7 L-5 1Z',dark);L('M-3 0 L-2 4 H2',W,.94);
        P('M-1.6 5 H1.6 V23 L-1.6 26Z',steel);L('M1 6 V22',W,.8);
        for(let y=8;y<22;y+=4)L('M-1 '+y+' L1 '+(y+1),K,.5)
      }
      if(is('ichigo')&&s===1){
        bar('M0 -7 V6',W,2.7);L('M-1 -5 L1 -4 M-1 -2 L1 -1 M-1 2 L1 3',K,.8);
        if(o.pl?.nvHollow>0){P('M-1.6 5 H1.6 L2 26 L-1 29Z',dark);L('M-4 3 H4 V6 H-4Z','#922b3b',1.6);L('M1 8 L1 25','#fb6e65',.86)}
        else{P('M-2 5 L4 7 Q6 21 -3 29 L-4 8Z',steel);P('M-3 6 L2 8 Q3 19 -3 27Z',K,null);L('M4 10 Q4 20 -2 27',W,1.2)}
        P('M-1 -7 Q7 -14 5 -20 L9 -18 Q8 -11 1 -6Z',W)
      }
      if(is('power')&&s===1){
        bar('M0 -12 V14','#c41932',3);
        P('M-10 8 L-4 10 L7 9 L11 6 V21 L7 18 L-6 18 L-11 21Z',red);
        L('M-8 11 H6 L9 9 M-8 13 L-9 18','#ff9290',1.23);L('M5 10 V18 M-6 11 V17','#741729',1.3)
      }
      if(is('fern')&&s===1){
        bar('M0 -21 V14','#684535',2.52);L('M0 -18 V8','#d8a96d',.73);
        P('M-3 8 L0 14 L3 8 L2 16 L0 20 L-2 16Z',gold);
        D(0,19,6,null,K,3.6);D(0,19,6,null,Y,1.96);D(0,19,3.86,red);D(-1,18,1.3,W,null);L('M-2 -17 H2 M-2 7 H2',Y,1.7)
      }
      if(is('gon')&&s===1&&!(o.pl?.ktF==='adulto'&&o.pl.ktFT>0)){
        bar('M0 -6 L0 5','#9d5436',2.7);bar('M0 5 Q0 20 5 28','#e7452f',1.28);
        L('M5 28 Q15 19 8 8','#c2dcec',.65);D(8,8,2.28,red);L('M8 6 Q7 3 10 4','#c2dcec',.85);D(2,4,2.33,steel)
      }
      if(is('joseph')){
        L('M0 1 Q-5 6 -4 11 M0 1 Q5 6 6 9',W,1.2);
        for(let [x,y] of [[-4,11],[6,9]]){D(x,y,3.5,steel);D(x-1,y-1,1.3,W,null)}
      }
      if(is('yor')){D(0,-5,2.52,null,Y,1.54);P('M-1 0 H1 L2 6 L0 23 L-2 6Z',gold);L('M0 5 V17','#fff5a8',.8);L('M-3 4 H3',Y,1.7)}
      if(is('jinwoo')){
        P('M-4 3 L2 5 L6 2 L4 9 L2 8 Q1 16 8 20 Q-4 19 -3 8Z',dark,'#926af1',1.24);
        L('M-2 8 Q-1 16 5 18','#c5dcff',1.22);D(0,6,1.4,'#a989ff')
      }
      if(is('loki')&&!god){P('M-2 4 H2 L3 11 L0 19 L-3 11Z',steel);L('M-4 4 H4',Y,2.05);L('M0 6 V15',W,.88)}
      if(is('pantera','killua','venom'))for(let j=-1;j<=1;j++)at(j*2.6,3,1,-j*.21,()=>P('M-1 0 L0 7 L1 0Z',is('venom')?dark:steel,is('venom')?'#7481a1':K,.77));
    }
    const mano=s=>{const h=KitVistas.pose(o.pl,id,s);return {h,mx:h?.x??((is('genos','venom','allmight')?17:15)+4),my:h?.y??(15+s*walk*2.4+rc*2),k:h?.k??1,a:h?.a??(-.23-rc*.38)}};
    const encima=is('bruja')||god,libre=s=>is('joseph','yor','loki')&&(o.pl?.armaFuera||0)>=(s>0?1:2),lleva=s=>!libre(s)&&(is('levi','mikasa','yor','jinwoo')||is('loki')&&!god||s>0&&is('ichigo','power','fern','gon'));
    M(s=>{const {mx,my,k,a}=mano(s);if(!encima&&!libre(s))at(mx,my,k,a,()=>{ctx.translate(0,is('jinwoo','loki','pantera','killua','venom')?3.4:is('joseph')?2:2.4);equipment(s)})});
    M(s=>{
      const wide=is('genos','venom','allmight'),x=wide?17:15;
      let sleeve=is('power')?'#263f76':is('killua','fern')?W:is('nezuko')?'#fca9ca':is('levi','mikasa')?'#9b5932':is('genos')?steel:is('todoroki')?s>0?'#b84337':'#a2def2':is('joseph')?flesh:cloth;
      if(!Equipo.tiene())E(x,-1,wide?8:6.4,8.5,sleeve,K,1.46,-.28);
      if(is('allmight')){P('M10 1 L15 -9 L23 -6 L24 1 L18 -4 L13 5Z',W);L('M13 1 L17 -6 L23 -3','#e8222f',2.5)}
      if(is('saitama')){P('M11 -6 L19 -13 L21 -2 L17 2Z',W);D(15,-3,3,K);D(14,-4,1.38,steel)}
      if(is('nezuko'))L('M12 -4 L20 2 L16 -6 L15 3 L20 -4 L12 -1','#b7496a',.91);
      if(aot){P('M12 -4 H19 V1 L16 4 L12 1Z','#254673',W,.72);L('M13 -3 L17 1 M14 1 L18 -3',W,1)}
      if(is('giorno')){D(16,-1,4,gold);D(16,-1,3,'#2456a3');L('M16 -4 V2',K,1);D(14.5,-1,.74,K);D(17.5,0,.7,K)}
      if(is('loki','nvlokit','yor')){P('M11 -5 L18 -9 L21 -3 L15 3Z',gold);D(16,-3,2,is('yor')?red:'#20734a')}
      if(is('pantera')){L('M10 -6 L20 0 M13 -7 L21 -3','#ab95ee',1.11);for(let j=0;j<3;j++)at(3+j*4,14-j,1,-.34,()=>P('M-1.5 0 L0 5 L1.5 0Z',steel))}
      if(is('venom'))P('M0 -14 L7 -19 L8 -14 L20 -9 L23 -3 L17 -7 L9 -8 L21 -1 L22 4 L9 -4 L0 -6Z',W,null);
      if(is('genos')){D(17,-2,5.6,dark);D(17,-2,3.56,K,'#ff9126',1.25);D(17,-2,1.4,Y);L('M12 -7 L16 -10 L22 -6',W,1)}
      if(is('gon'))L('M12 -6 L17 -2 L21 -4','#ff7627',2);
      const {h:h0,mx,my}=mano(s),h=lleva(s)&&h0?{...h0,o:0,d:0}:h0;
      Estilo.brazo(x-.4,0,mx,my-1,wide?10:7.6,sleeve,is('genos','todoroki')?steel:is('allmight','saitama')?red:is('killua')?'#533388':is('loki','nvlokit','yor')?gold:null);
      at(mx,my,h?.k??1,h?.a??(-.23-rc*.38),()=>{
        const glove=is('pantera','venom','yor','jinwoo','loki','nvlokit','levi','mikasa')?dark:is('saitama','bruja')?red:is('allmight')?gold:is('genos')?steel:flesh;
        Estilo.puno(glove,wide||is('saitama')?6.8:5.2);if(!is('genos'))Posturas.remate(h,s,glove,4.9);
        if(is('genos')){D(0,2,4.3,K);D(0,2,3,'#ff8224');D(0,2,1.6,'#fffac5',null);L('M-4 -5 H4 M-4 -3 H4',K,1);Posturas.remate(h,s,glove,4.6)}
        if(is('allmight'))L('M-5 -3 H5 M-5 -6 H5',Y,1.9);
        if(is('todoroki'))L('M-4 -3 H4 M-4 -6 H4',s>0?'#a22222':'#377bb1',1.4);
        if(encima)equipment(s)
      })
    });
    at(0,-2+rc*.68,is('venom','pantera','saitama')?.92:.84,Math.PI/2,()=>Estilo.cabeza(c.id,()=>Retratos.head({c,o,t,r:16})));
  }


  const palette2={};
  palette2.nezuko=['#f9a8d4','#7c2d12'];
  F('nezuko', 'robe fist f9a8d4 7c2d12'); F('nezuko', null, {body:body2}); R('nezuko',portrait2);
  palette2.todoroki=['#1e3a8a','#dc2626'];
  F('todoroki', 'suit ice 1e3a8a dc2626'); F('todoroki', null, {body:body2}); R('todoroki',portrait2);
  palette2.allmight=['#1d4ed8','#dc2626'];
  F('allmight', 'suit fist 1d4ed8 dc2626', { tone: '#f5c99b' }); F('allmight', null, {body:body2}); R('allmight',portrait2);
  palette2.ichigo=['#111827','#e5e7eb'];
  F('ichigo', 'robe sword 111827 e5e7eb'); F('ichigo', null, {body:body2}); R('ichigo',portrait2);
  palette2.levi=['#78350f','#e5e7eb'];
  F('levi', 'vest twinblade 78350f e5e7eb'); F('levi', null, {body:body2}); R('levi',portrait2);
  palette2.mikasa=['#78350f','#b91c1c'];
  F('mikasa', 'scarf twinblade 78350f b91c1c'); F('mikasa', null, {body:body2}); R('mikasa',portrait2);
  palette2.saitama=['#facc15','#f8fafc'];
  F('saitama', 'cape fist facc15 f8fafc', { tone: '#fde0c2' }); F('saitama', null, {body:body2}); R('saitama',portrait2);
  palette2.genos=['#374151','#fb923c'];
  F('genos', 'metal blast 374151 fb923c'); F('genos', null, {body:body2}); R('genos',portrait2);
  palette2.gon=['#16a34a','#15803d'];
  F('gon', 'short fist 16a34a 15803d'); F('gon', null, {body:body2}); R('gon',portrait2);
  palette2.killua=['#6d28d9','#e2e8f0'];
  F('killua', 'short claw 6d28d9 e2e8f0'); F('killua', null, {body:body2}); R('killua',portrait2);
  palette2.giorno=['#f472b6','#facc15'];
  F('giorno', 'suit fist f472b6 facc15'); F('giorno', null, {body:body2}); R('giorno',portrait2);
  palette2.joseph=['#1e40af','#fbbf24'];
  F('joseph', 'scarf fist 1e40af fbbf24'); F('joseph', null, {body:body2}); R('joseph',portrait2);
  palette2.power=['#f8fafc','#dc2626'];
  F('power', 'suit hammer f8fafc dc2626'); F('power', null, {body:body2}); R('power',portrait2);
  palette2.jinwoo=['#0f172a','#8b5cf6'];
  F('jinwoo', 'coat twinblade 0f172a 8b5cf6'); F('jinwoo', null, {body:body2}); R('jinwoo',portrait2);
  palette2.yor=['#111827','#facc15'];
  F('yor', 'dress needle 111827 facc15'); F('yor', null, {body:body2}); R('yor',portrait2);
  palette2.fern=['#111827','#7e22ce'];
  F('fern', 'robe staff 111827 7e22ce'); F('fern', null, {body:body2}); R('fern',portrait2);
  palette2.pantera=['#111827','#a78bfa'];
  F('pantera', 'suit claw 111827 a78bfa'); F('pantera', null, {body:body2}); R('pantera',portrait2);
  palette2.bruja=['#7f1d1d','#ef4444'];
  F('bruja', 'cape psi 7f1d1d ef4444'); F('bruja', null, {body:body2}); R('bruja',portrait2);
  palette2.loki=['#166534','#facc15'];
  F('loki', 'cape knife 166534 facc15'); F('loki', null, {body:body2}); R('loki',portrait2);
  palette2.nvlokit=['#14532d','#4ade80'];
  F('nvlokit', 'robe runes 14532d 4ade80'); F('nvlokit', null, {body:body2}); R('nvlokit',portrait2);
  palette2.venom=['#0b0b0f','#1e293b'];
  F('venom', 'suit claw 0b0b0f 1e293b', { tone: '#0b0b0f', paw: '#0b0b0f' }); F('venom', null, {body:body2}); R('venom',portrait2);
  // ------------------------------------------------ mascotas (vista desde arriba, delante = +Y)
  const A = NV.art;
  const blob = (g, x, y, rx, ry, f, l) => { g.fillStyle = f; g.strokeStyle = l || '#0b0b12'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); g.stroke(); };
  const eye2 = (g, y, dx, r, c) => { g.fillStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * dx, y, r, 0, TAU); g.fill(); } };
  const legs = (g, z, R, c) => { const w = Math.sin(z.t * 16) * R * 0.25; g.fillStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * R * 0.55, R * 0.35 + w * s, R * 0.22, 0, TAU); g.fill(); g.beginPath(); g.arc(s * R * 0.55, -R * 0.45 - w * s, R * 0.22, 0, TAU); g.fill(); } };
  function dog(g, z, body, dark, eye) { const R = z.r; legs(g, z, R, dark); g.lineWidth = 2.5; g.strokeStyle = dark; g.beginPath(); g.moveTo(0, -R * 0.8); g.quadraticCurveTo(Math.sin(z.t * 12) * R * 0.5, -R * 1.2, 0, -R * 1.4); g.stroke();
    blob(g, 0, -R * 0.1, R * 0.6, R * 0.85, body); blob(g, 0, R * 0.7, R * 0.5, R * 0.48, body); g.fillStyle = dark; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * R * 0.2, R * 0.55); g.lineTo(s * R * 0.6, R * 0.25); g.lineTo(s * R * 0.5, R * 0.75); g.fill(); }
    g.fillStyle = dark; g.beginPath(); g.ellipse(0, R * 1.08, R * 0.2, R * 0.14, 0, 0, TAU); g.fill(); eye2(g, R * 0.78, R * 0.2, R * 0.09, eye); }
  // Dibujos locales en el contexto de la invocacion, radio normalizado a 16.
  const petPaths1=new Map();
  function companion1(g,z,type){
    const K='#0b1021',W='#fff9eb',b=Math.sin(z.t*14),tiger=type==='tiger',pug=type==='pakkun',black=type==='dogb';
    g.save();g.scale(z.r/16,z.r/16);g.lineJoin=g.lineCap='round';
    const G=(a,b)=>Estilo.tinta(a,b);
    const P=(d,f,k=K,w=1)=>{let q=petPaths1.get(d);if(!q){q=new Path2D(d);petPaths1.set(d,q)}if(f)Estilo.llena(g,q,f,d);if(k){g.lineWidth=w;g.strokeStyle=k;g.stroke(q)}};
    const L=(d,k,w)=>P(d,null,k,w);
    const E=(x,y,u,v,f,k=K,w=1)=>{if(f)Estilo.llenaOval(g,x,y,u,v,0,f);g.beginPath();g.ellipse(x,y,u,v,0,0,Math.PI*2);if(k){g.strokeStyle=k;g.lineWidth=w;g.stroke()}};
    const M=fn=>{for(let s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore()}};
    if(type==='rika'){
      const bone=G('#fffff2','#9e9ab9');
      P('M-8 3 Q-17 -12 -3 -20 L-4 -14 L4 -23 L3 -16 L10 -20 Q6 -13 12 -9 L8 5Z',G('#684f92',K));
      M(s=>{
        g.save();g.rotate(s*b*.09);
        P('M5 -4 Q22 -12 20 9 L23 15 L19 13 L18 19 L16 14 L12 18 L14 10 Q16 0 7 3Z',bone);
        L('M11 -3 Q19 -4 17 9 M17 10 L18 13','#726480',1.15);g.restore();
        P('M3 -1 Q10 -9 14 -14 Q14 -2 9 5 L12 11 L9 10 L8 15 L3 18Z',bone)
      });
      E(0,6,9,10,bone);
      P('M-9 5 Q0 9 9 5 L6 15 Q0 21 -6 15Z','#30152d');
      for(let j=-4;j<=4;j++){g.save();g.translate(j*1.65,-j*j*.105);P('M-1 7 L0 11 L1 7Z M-1 16 L0 12 L1 16Z',W,K,.42);g.restore()}
      P('M-10 5 Q-14 -11 0 -12 Q13 -11 10 5 L7 3 L4 6 L0 4 L-4 6 L-7 3Z',bone);
      M(()=>{L('M4 -9 Q9 -7 8 2 M2 -8 L4 -4','#90859d',1)});
      E(0,0,5,3,K);E(0,0,2.4,2.5,'#ee82e5');E(0,0,.8,2,K,null);E(-1,-1,.6,.6,W,null)
    }else if(type==='celljr'){
      M(s=>{P('M4 1 L7 -16 Q18 -12 12 6Z',G('#3c5177',K));E(5,-9+s*b,3,5,'#398bdb');E(11,3-s*b,3.8,5.1,'#58aff3');E(12,6-s*b,3.2,3.4,W)});
      E(0,-2,9,10,K);E(0,7,9,9,G('#fff','#b7abdb'));E(0,-1,8,7,G('#475877',K));
      M(()=>{P('M0 4 Q7 -3 8 -12 L13 -5 L9 10 L7 4 L0 7Z',G('#94ecff','#135ad6'));E(9,-5,1.3,1.7,K,null);E(10,0,1,1,K,null);E(6,1,.75,.9,K,null);P('M1 8 L7 6 L5 10 L2 10Z',W,K,.62);E(4,8.5,1,1.2,'#ee2462',K,.45)});
      P('M-4 12 Q0 13 4 11 Q1 17 -4 12Z',W,K,.7)
    }else{
      const fur=tiger?G('#ffe159','#ef4b0d'):pug?G('#f1bd76','#9b572e'):black?G('#505976','#101528'):G('#fff','#acbfdd');
      const detail=black?'#78869f':tiger?'#67220e':pug?'#52332e':'#7588a5';
      g.save();g.rotate(.26*b);
      P(pug?'M-2 -9 Q-11 -18 0 -19 Q8 -18 2 -13 L0 -16 L0 -10Z':'M-4 -8 Q-12 -17 1 -23 L0 -19 L5 -21 L3 -16 L7 -16 L3 -8Z',fur);g.restore();
      M(s=>{E(8,-7+2*s*b,3.5,5,fur);E(9,7-3*s*b,3.4,6,fur);E(9,10-3*s*b,3.3,3.5,black?detail:W);});
      E(0,-3,9.3,12,pug?'#62754a':fur);
      M(()=>{P('M0 -12 Q6 -13 9 -10 L4 -10 L5 -8Z M1 -5 L9 -8 L8 -4Z',pug?'#39492e':detail,null)});
      if(tiger){
        M(()=>{g.rotate(b*.06);P('M7 6 Q19 2 13 -10 L12 -5 L8 -20 L6 -12 L0 -24 L0 -15 L-2 -4Z','#fc5212','#ffba13',.9);P('M4 5 L12 0 L9 -8 L8 -2 L3 -12Z','#ffe645',null)});
      }
      M(()=>{P(pug?'M4 2 Q15 -3 13 11 L7 7Z':tiger?'M4 3 C5 -8 16 -4 10 6Z':'M3 3 L10 -6 L11 7Z',fur);P('M6 3 L10 -1 L9 5Z',pug?K:'#bc796b',null)});
      P('M-9 5 Q-7 -2 0 -1 Q8 -2 9 5 L12 9 L9 9 L10 12 L4 14 L0 18 L-4 14 L-10 12 L-9 9 L-12 9Z',fur);
      M(()=>{P('M2 7 L8 5 L6 10 L3 10Z',pug?W:tiger?'#fff56b':black?'#5adfff':'#c22240',K,.9);E(4.6,8.1,.78,1.26,K,null);E(4,7.5,.4,.4,W,null);P('M7 11 L10 9 L8 12Z',detail,null)});
      if(pug){P('M-10 5 L-9 0 Q0 -3 9 0 L10 5Z','#213865');P('M-6 4 V0 H6 V4Z','#bdd0e2',K,.6);L('M-3 3 Q0 -1 2 2 Q2 4 -1 2 L3 1',K,.67)}
      else if(tiger){M(()=>{P('M0 5 L2 1 L7 1 L3 3 L6 4Z M6 10 L11 7 L9 10Z',K,null)});E(0,15,5,4,'#84202e');M(()=>P('M2 14 L5 13 L3 19Z',W,K,.54))}
      else {M(()=>P('M1 3 L3 1 L4 4Z','#df2949',null));P('M-2 4 L2 4 L0 7Z','#df2949',null)}
      M(()=>E(2,13,pug?4:3.2,3,pug?'#583835':black?'#697994':W,K,.6));
      P('M-3 11 Q0 9 3 11 L0 14Z',K);L('M-1 11 H1','#b5bccc',.65)
    }
    g.restore()
  }
  for(const name of ['dogw','dogb','pakkun','tiger','celljr','rika'])A[name]=(g,z)=>companion1(g,z,name);
  // Invocaciones de Jin-Woo y Loki. La pose depende del reloj local de cada criatura.
  function summon2(g,z,type){
    const K='#090f22',W='#f6f7ff',Y='#ffcf54',step=Math.sin(z.t*13);
    g.save();g.scale(z.r/16,z.r/16);g.lineCap=g.lineJoin='round';
    const G=(a,b)=>Estilo.tinta(a,b);
    const P=(d,f,k=K,w=1)=>{let q=petPaths1.get(d);if(!q){q=new Path2D(d);petPaths1.set(d,q)}if(f)Estilo.llena(g,q,f,d);if(k){g.lineWidth=w;g.strokeStyle=k;g.stroke(q)}};
    const L=(d,k,w)=>P(d,null,k,w);
    const E=(x,y,u,v,f,k=K,w=1)=>{if(f)Estilo.llenaOval(g,x,y,u,v,0,f);g.beginPath();g.ellipse(x,y,u,v,0,0,Math.PI*2);if(k){g.strokeStyle=k;g.lineWidth=w;g.stroke()}};
    const M=fn=>{for(let s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore()}};
    const gold=G('#fff794','#c17b16'),dark=G('#444d78','#0b0c1a');
    if(type==='lokiclone'||type==='lokivar'){
      const v=type==='lokiclone'?-1:z.v||0,cloth=G(['#34ad65','#699232','#32517a','#a46c3e','#299950'][v]||'#45ebae','#092828');
      if(v<0)g.globalAlpha*=.55+.15*Math.sin(z.t*9);
      if(v===1){
        g.save();g.rotate(step*.21);P('M-5 -5 Q-12 -20 6 -21 Q-3 -17 5 -7Z',cloth);g.restore();
        M(s=>{E(7,-6+s*step,4,3.3,cloth);E(8,5-s*step,4,3.7,cloth)});
        E(0,-3,8,11,cloth);E(0,5,9,7,'#75a043');E(0,12,6,6,'#93b951');
        M(()=>{E(5,6,2.6,2,Y);E(5,6,.78,1.8,K,null);E(2.6,14,1,1.2,K,null);P('M4 13 L6 11 L5 16Z',W,K,.55)});
        L('M-5 15 Q0 18 5 15',K,.8)
      }else{
        M(s=>{P('M0 4 L1 -15 L13 -14 L15 4Z',v===4?gold:cloth);E(11,2+s*step*2,4,7,cloth);E(12,7+s*step*2,3,3,v===4?gold:'#f3b785')});
        E(0,0,12,13,v===3?gold:v===4?'#238d42':dark);
        E(0,4,9.3,9.45,G('#ffedc8','#dd9868'));
        M(()=>{P('M1 6 L7 4 Q6 10 2 8Z',W,K,.7);E(4,6.6,1.22,1.54,'#18704b',K,.55)});
        L('M-2 10 Q0 12 3 10',K,.78);
        if(v===3)M(()=>P('M0 -7 Q10 -9 12 1 L10 12 L7 8 L9 1Z',gold));
        if(v===2){P('M-13 3 L-9 -5 L-3 -4 L1 -1 L8 -4 L11 4 L7 1 L1 3 L-6 0 L-8 4Z',dark);E(11,2,3.4,3.4,'#ce2438',W,.94);L('M9 2 H13',W,1.3)}
        if(v===0)P('M-10 2 L-9 -7 L-3 -11 L8 -8 L12 -2 L7 -3 L3 3 L-1 -2 L-6 1Z',K);
        if(v===4)P('M-10 1 L-10 -7 L0 -10 L10 -7 L10 1 L0 -3Z',gold)
      }
      const y=v===1?2:v===2?-4:0;
      g.translate(0,y);
      P('M-10 -4 L-4 -5 L0 -8 L4 -5 L10 -4 L8 0 L3 -1 L0 2 L-3 -1 L-8 0Z',gold);
      M(s=>{P(v===3&&s===1?'M5 -3 L8 -9 L9 -7 L12 -8 L10 -2Z':v===0||v===2?'M5 -4 Q11 -8 10 -14 Q15 -7 9 -1Z':'M4 -4 Q13 -10 10 -18 Q18 -9 9 0Z',gold);L('M7 -4 L10 -8','#fff5a6',.81)});
      if(v!==2)P('M-2 -4 L0 -7 L2 -4 L0 -1Z','#44db83',K,.6)
    }else{
      const knight=type==='igris',ant=type==='beru',edge=knight?'#f25961':ant?'#ae85ff':'#6aa6ff',metal=G(knight?'#98213e':'#504081','#0c0c25');
      M(s=>{
        if(ant){
          g.save();g.rotate(.15*step);
          P('M4 0 Q7 -19 20 -19 Q22 -8 8 4Z','#7976dca8','#ab91f9',.8);L('M8 -2 L18 -16 L15 -7','#b8b2fc',.75);g.restore()
        }else P('M0 2 L0 -15 L5 -12 L10 -18 L11 -10 L16 -14 L13 3Z',metal);
        g.save();g.translate(0,s*step*1.6);
        E(11,1,4.7,7,dark,edge,.76);
        P('M6 -3 L10 -11 L16 -7 L18 0 L12 -1 L9 2Z',metal,edge,.79);
        if(ant)P('M11 3 Q21 8 10 16 L13 10 L9 7Z',dark,edge,.88);
        else{E(12,7,3.5,3.6,metal);if(s===1&&knight){P('M10 8 L15 8 L17 19 L14 22Z',dark,edge,1);L('M8 9 L17 7',edge,1.55)}}
        g.restore()
      });
      E(0,1,10,12,metal,edge,.75);
      if(knight){g.save();g.rotate(.12*step);P('M-3 -5 Q-11 -18 9 -23 L5 -19 L15 -19 L7 -15 Q0 -15 3 -6Z',G('#ff3d54','#600f33'));L('M-2 -11 Q-2 -17 7 -19','#ff7a66',1.23);g.restore()}
      if(type==='shadow'){
        P('M-10 4 Q-10 -5 0 -12 Q10 -5 10 4 L6 11 L0 15 L-6 11Z',dark,edge,.85);
        P('M-7 3 Q0 -3 7 3 L4 10 L0 13 L-4 10Z',K);L('M-6 9 L0 12 L6 9',edge,1.1)
      }else if(ant){
        M(()=>{P('M3 0 Q8 -14 15 -13 Q9 -10 8 -1Z',dark,edge,.8);P('M5 6 Q12 12 3 18 L5 13 L1 11Z',dark,edge,.94)});
        P('M-8 2 L0 -12 L8 2 L4 10 L0 13 L-4 10Z',dark,edge,.79)
      }else{
        P('M-9 1 L0 -9 L9 1 L6 11 L0 15 L-6 11Z',dark);
        M(()=>{P('M1 1 L10 -6 L8 4 L5 11 L4 6 L1 5Z',metal,edge,.7);L('M2 8 L2 12 M4 8 L4 11',edge,.68)});
        P('M-2 0 L0 -7 L2 0 L0 9Z',metal,edge,.8)
      }
      M(()=>{P('M1 6 L8 3 L5 7 L2 8Z',ant?'#fa55ff':'#69deff',K,.55);L('M3 6 L6 5',W,.8)})
    }
    g.restore()
  }
  for(const name of ['shadow','igris','beru','lokiclone','lokivar'])A[name]=(g,z)=>summon2(g,z,name);


  // Marvel
  // Tanda 3. Retratos en coordenadas de Mirada, frente hacia +Y.
  function portrait3({id,q,face,p:P,line:L,oval:E,dot:D,mirror:M,grad:G,K,W,Au:Y,grin}){
    const dark=G('#3f4963','#0b0c1a'),ice=G('#ffffff','#94aaca'),gold=G('#fff395','#c77912'),red=G('#ff4a49','#950622'),oak=G('#c78447','#542e23'),blue=G('#46d6fa','#193d9a');
    const hi=(d,v='#8895b5',w=.92)=>L(d,v,w);
    const lips=(v='#9e4238')=>{L('M-3.8 11 Q0 12.6 3.8 10.6',v,1.52);L('M-1 12 H1','#ffc2a3',.52)};
    const mouth=()=>L('M-3 11 Q0 10.5 3 11',K,.94);
    function eye(f,big=false,lash=false){
      P(big?'M2 4 Q6 -1 12 3 Q10 10 5 8 Q3 7 2 4Z':'M2 4.5 L12 1.8 Q11 8 4 7Z',W,K,.74);
      E(6.6,big?5.2:4.85,big?2.74:1.9,big?3.04:2.08,f,K,.56);
      D(6.6,5.1,big?1.38:.97,K);D(5.8,4,big?.87:.65,W);
      L(big?'M2 4 Q6 -1 12 3':'M2 4.5 L12 1.8',K,1.32);
      if(lash)L('M10 3 L13 1 M9 2 L11 0',K,1.07);
    }
    function waves(col,light){
      M(()=>{P('M0 -16 Q14 -22 18 -10 Q22 -7 18 2 Q24 7 19 14 L22 18 L14 16 L11 20 L3 11Z',col);
        hi('M14 -10 Q20 -7 16 1 Q21 8 17 12 M13 7 L14 14',light,1.12)})
    }
    function crescent(x,y,s){
      E(x,y,s,s,Y,K,.6);E(x+s*.32,y-s*.28,s*.81,s*.86,'#e1e9fa',null)
    }
    switch(id){
    case 'rocket':
      M(()=>{P('M5 -10 Q10 -21 19 -17 L16 -4Z',oak);P('M9 -11 L16 -15 L14 -7Z','#e7b49c',K,.75)});
      P('M-16 -3 L-20 -9 L-13 -8 L-11 -14 L-5 -12 L-3 -18 L1 -15 L5 -18 L7 -13 L15 -12 L14 -6 L20 -8 L16 -1 L21 3 L17 5 L20 9 L14 9 Q0 23 -15 10 L-20 9 L-17 5 L-21 4Z',G('#b57847','#533426'));
      M(()=>{P('M2 -1 Q10 -9 16 -4 L13 -1 L18 2 L11 5 L14 9 L7 10 L2 6Z',dark);P('M1 -2 Q7 -10 15 -7 L12 -5 L16 -5 L8 -3 L3 1Z','#f3d9b0',null);
        eye('#ce6926');P('M5 8 L17 4 L14 7 L18 7 L10 12 L4 13Z','#f4e0c3',null)});
      E(0,10,7.7,5.8,'#e8c99e');P('M-4 7 Q0 5 4 7 Q1 12 0 11 Q-3 10 -4 7Z',K);hi('M-2 7 H1',W);
      L('M0 10 V12 Q3 14 6 11 M0 12 Q-2 14 -4 12',K,.87);break;
    case 'tormenta':
      waves(ice,W);face('#bd7956','#60322b');
      M(()=>{P('M2 4 Q8 0 13 1 L10 6 L5 7Z','#e3ffff',K,.94);L('M3 4 L11 2',W,1.78);L('M2 1 L10 -2',K,1.41);
        E(15,9,2,4,null,Y,1.56);P('M0 -14 Q11 -24 20 -10 L16 -11 L19 -1 L14 -4 L15 4 L10 -3 L3 -6Z',ice);hi('M4 -13 Q13 -18 16 -10',W,1.47)});
      P('M-15 -6 L-8 -10 L-3 -5 L0 -13 L3 -5 L8 -10 L15 -6 L10 -5 L0 1 L-10 -5Z',dark);
      D(0,-5,2.4,'#e92735',Y,.76);lips('#70132d');break;
    case 'magneto':
      face('#ffdbb4','#ab685b');
      M(()=>{eye('#608ec8');L('M2 2 L11 -1 M9 8 L12 10',K,1.15)});
      P('M-10 14 L-17 6 L-17 -3 Q-16 -18 0 -19 Q16 -18 17 -3 L17 6 L10 14 L10 8 L14 2 L10 -4 L3 -2 L0 3 L-3 -2 L-10 -4 L-14 2 L-10 8Z',red);
      M(()=>{P('M0 3 L0 -3 L11 -8 L16 -1 L16 5 L10 14 L10 8 L14 2 L10 -4 L3 -1Z',G('#ae76e5','#442362'),K,.67);hi('M3 -15 Q12 -13 14 -7','#ff9983')});
      P('M-8 -10 L-3 -8 L0 -16 L3 -8 L8 -10 L0 -2Z','#642590');mouth();break;
    case 'ghostrider':
      M(()=>{P('M0 -13 L7 -27 L8 -16 L17 -23 L16 -12 L23 -16 L18 -2 L22 -4 L17 9 L9 14 L0 13Z',red,'#7c210b');
        P('M0 -7 L5 -19 L8 -10 L14 -16 L14 -7 L19 -10 L14 6 L8 11 L0 8Z','#ff9318',null)});
      P('M-9 -8 Q-1 -16 -3 -29 L5 -20 L4 -13 L9 -17 L8 -8Z','#ffce30','#ff7510',1.33);
      P('M-14 -1 Q-15 -14 0 -14 Q15 -14 14 -1 L12 4 L14 6 L9 9 L7 15 L0 17 L-7 15 L-9 9 L-14 6 L-12 4Z',G('#fff8d5','#b4a592'));
      M(()=>{P('M2 1 L10 -2 Q14 3 8 6 L4 5Z',K);D(7,2.4,2.06,'#fa520e');D(7,2.4,.93,'#fff789');L('M3 10 V15 M6 10 V14 M10 7 L8 9',K,.87)});
      P('M0 5 L2 9 L0 8 L-2 9Z',K);L('M0 10 V16 M-8 11 Q0 14 8 11',K,1);break;
    case 'moonknight':
      P('M-17 15 Q-23 -7 0 -22 Q23 -7 17 15 L10 12 L0 18 L-10 12Z',ice);
      P('M-14 5 Q-11 -8 0 -13 Q11 -8 14 5 L9 13 L0 17 L-9 13Z',G('#677590','#161828'));
      M(()=>{L('M2 5 L11 2 M3 9 L12 5 M1 14 L9 10','#8e9db5',1);P('M2 4 L12 1 L9 6 L4 7Z','#e9ffff','#b3eaff',.78);
        hi('M1 -17 Q13 -10 16 3 M14 6 L16 12',W,1.7)});
      P('M-11 -6 L0 -16 L11 -6 L0 0Z',ice);crescent(0,-7,3.8);break;
    case 'omniman':
      face('#f7cd9e','#bc714e');
      M(()=>{eye('#4c709c');L('M1 2 L11 -1',K,1.94);L('M8 8 L11 11','#8a4538',.8);
        P('M0 -15 Q12 -22 18 -8 L15 6 L11 -5 L5 -6 L0 -2',dark);P('M11 -9 L17 -11 L15 6 L12 1Z',ice,K,.74);hi('M3 -10 Q8 -15 12 -14')});
      P('M-10 12 Q-7 7 0 8 Q7 7 10 12 L6 11 L5 13 L0 11 L-5 13 L-6 11Z',K);L('M-3 14 H3','#7c4636',.82);break;
    case 'wonder':
      waves(dark,'#516586');face('#ffdaac','#bd7353');
      M(()=>{eye('#356fc7',true,true);P('M0 -15 Q12 -24 18 -6 L15 8 L12 -3 L6 -5 L0 -10',dark);hi('M3 -14 Q11 -17 15 -8');D(15,9,1.48,Y,K,.65)});
      P('M-15 -8 L-6 -6 L0 -11 L6 -6 L15 -8 L13 -3 L6 -3 L0 1 L-6 -3 L-13 -3Z',gold);
      P('M0 -9 L1 -6 L4 -6 L2 -4 L3 -1 L0 -3 L-3 -1 L-2 -4 L-4 -6 L-1 -6Z','#d6172e',K,.52);lips('#c11331');break;
    case 'flash':
      face('#fc3940','#940d22');
      P('M-12 6 L-5 8 L0 6 L5 8 L12 6 Q10 16 0 17 Q-10 16 -12 6Z',G('#ffdfb5','#d28a55'));
      M(()=>{eye('#527baa');L('M2 1 L10 -2','#6e1723',1.44);L('M3 -14 L9 -9 L8 -6 L13 -3','#ff8373',.91);
        D(15,0,4.4,gold,K,.86);P('M14 4 L18 -3 L16 -3 L23 -14 L22 -6 L24 -6 L17 4Z',gold);hi('M17 0 L21 -9','#fff6a7')});L('M-4 11 Q1 14 5 10',K,1.1);break;
    case 'aquaman':
      waves(oak,'#eda14e');face('#eab27a','#985534');
      M(()=>{eye('#10caca');L('M1 2 L10 -1','#402120',1.95);P('M0 -16 C9 -22 20 -12 17 3 L12 -3 L15 5 L10 -2 L8 1 L8 -6 L2 -8 L0 -5',oak);hi('M3 -13 Q11 -16 15 -6 M6 -10 L11 -6','#f0b45c')});
      P('M-15 3 L-8 10 L0 8 L8 10 L15 3 L13 13 L8 12 L7 17 L4 15 L0 20 L-4 16 L-8 18 L-9 13 L-13 13Z',oak);
      L('M-4 12 H4','#ffcb98',1.13);M(()=>hi('M7 11 L5 14 M11 9 L10 12','#e6a558'));break;
    case 'jokerdc':
      face('#ffffff','#b0c6c0');
      M(()=>{P('M1 1 L14 -3 L11 6 L6 8 L3 6Z','#433050',null);eye('#7db525');L('M1 1 Q9 -4 13 -2',K,1.53)});
      P('M-14 5 Q-22 -6 -13 -14 L-17 -19 L-6 -17 Q1 -23 14 -21 L9 -17 L19 -16 L17 -7 L19 -6 L14 5 L11 -5 Q6 -9 0 -3 L-9 -7Z',G('#5acc37','#064d34'));
      hi('M-13 -10 L-7 -13 M-5 -10 Q1 -16 9 -18 M7 -11 L14 -14','#99fc52',1.2);
      P('M-13 6 Q0 12 13 5 Q6 17 0 15 Q-8 15 -13 6Z',W,'#ae1232',2);
      L('M-9 9 Q0 14 9 9 M-4 10 V13 M0 10 V14 M4 10 V13','#713147',.66);break;
    case 'harley':
      M(s=>{const dye=s>0?'#29aaff':'#f13e75';P('M10 -10 Q27 -19 25 0 L27 7 L22 4 L21 11 L15 1Z',G('#fff1af',dye));P('M17 -2 L21 1 L24 -3 L27 8 L22 5 L21 11Z',dye,null);E(15,-9,2.7,4.3,dye)});
      face('#fffdf3','#e9c7b9');M(s=>{E(7,4,6,5,s>0?'#72bded':'#eb79a0',null);eye('#4c98c5',true,true);
        P('M0 -16 Q18 -19 16 -2 L13 8 L11 -4 L6 -2 L2 -6 L0 -10',gold);hi('M4 -13 Q13 -13 14 -5','#fff5ba')});
      P('M-12 8 Q-11 6 -10 8 Q-7 6 -9 10 L-10 11Z',K,K,.4);lips('#dc1943');break;
    case 'cyborg':
      face('#995e42','#482736');
      M(s=>{if(s<0){eye('#7d431c');P('M0 -16 Q12 -16 16 -5 L14 1 L10 -5 L2 -6Z',K);L('M1 2 L11 0',K,1.7)}});
      P('M-6 -16 Q12 -20 17 -5 L16 7 L10 13 L4 12 L6 7 L0 4 L1 -3 L-6 -7Z',ice);
      P('M1 1 L12 -3 L16 2 L12 8 L5 7Z',dark);D(8,3,3.83,'#b20f23',K,.75);D(8,3,2.14,'#ff4538');D(7,2,1,W);
      P('M-4 -12 L1 -16 L6 -11 L2 -6 L-3 -7Z',dark);D(1,-11,2.76,'#ee292d');hi('M5 -5 L9 -7 L14 -6 M9 10 L14 6','#51637d',1.22);mouth();break;
    case 'hanzo':
      E(1,-18,7,5.8,dark);L('M-5 -15 H6',Y,2);
      face('#f5c99c','#b06446');
      M(()=>{eye('#59402b');L('M1 2 L11 -1',K,1.67);P('M0 -15 Q16 -20 17 -5 L14 5 L11 -5 L5 -6 L0 -3',dark);hi('M3 -9 L9 -14 M9 -8 L13 -10')});
      P('M-13 5 Q-7 11 0 8 Q7 11 13 5 L10 13 L5 14 L0 19 L-5 14 L-10 13Z',dark);
      L('M-4 12 H4','#ffca9e',1);L('M-10 -2 L-6 8','#9b4a3c',1);P('M-14 -8 L-23 -14 L-20 -6 L-24 -3 L-14 -4Z',Y);break;
    case 'widow':
      P('M-7 -12 Q-4 -31 15 -23 L10 -21 L18 -18 L4 -10Z',G('#713da5','#1e1646'));
      face('#9e9ae9','#5557a4');M(()=>{eye('#f8b419',false,true);P('M0 -17 Q17 -17 17 -1 L13 9 L11 -4 L0 -1',G('#543886','#180f36'))});
      P('M-16 -6 L-11 -14 L0 -11 L11 -14 L16 -6 L10 -1 L5 -4 L0 1 L-5 -4 L-10 -1Z',dark);
      M(()=>{for(const [x,y,r] of [[4,-6,3.13],[10,-8,2.3],[13,-4,1.54]]){D(x,y,r,'#e01544',K,.88);D(x-.6,y-.7,.76,'#ffc4c7')}});
      lips('#48174c');break;
    case 'winston':
      M(()=>E(15,2,4,5,dark));face('#60697a','#181c2c');
      P('M-13 3 L-15 -6 L-8 -4 L-10 -11 L-2 -7 L3 -13 L6 -6 L12 -8 L11 -2 L15 4Z',dark);
      E(0,8,12.2,9.3,G('#aaa9aa','#595563'));M(()=>{eye(q.nvRage>0?'#ff3b0f':'#754522');
        P('M1 1 L14 0 L13 7 L10 9 L3 8Z','#b3e2ff29',K,1.65);hi('M9 2 L7 6',W);E(3,9,1.54,1.04,K,null)});
      L('M-2 3 H2',K,1.5);if(q.nvRage>0)P('M-8 11 H8 Q0 20 -8 11Z',W);else L('M-6 13 Q0 14 6 13',K,1.2);break;
    case 'kiriko':
      P('M-6 -14 Q-11 -26 6 -25 L4 -21 L15 -22 L6 -13Z',G('#2e886f','#132833'));
      face();M(()=>{eye('#755032',true,true);P('M0 -14 Q17 -18 17 -2 L14 12 L12 -1 L8 1 L7 -5 L0 -2',G('#325446','#0b1925'));
        P('M2 -9 L15 -22 L14 -7 L12 -3Z',ice);P('M8 -10 L14 -18 L12 -9Z','#ce2534',null);L('M9 9 L13 7 M10 11 L14 9','#db3245',1.36)});
      P('M-15 -8 Q0 -15 15 -8 L14 -3 Q0 -7 -14 -3Z',red);P('M-5 -9 L0 -6 L5 -9 L0 -3Z',W,null);lips();break;
    case 'junkrat':
      face('#f4c489','#ab603f');M(()=>{E(7,4,6,5,'#4e322e',null);E(7,4,4.4,3.8,'#ffefc2');D(7,4,1.65,'#ea8b18',K,.52);D(7,4,.86,K);
        P('M0 -13 L5 -24 L6 -15 L15 -21 L13 -12 L21 -13 L14 -4 L18 -4 L14 2 L5 -4 L0 -2',gold);
        D(7,-6,5.35,dark,K,1);D(7,-6,3.5,'#c36e25',Y,.76);hi('M5 -6 L8 -8',W)});
      P('M-6 -12 L-5 -21 L-2 -17 L1 -27 L5 -13Z',gold);L('M-2 -6 H2',K,2.27);
      P('M-9 8 Q0 13 10 7 Q1 21 -9 8Z',W);P('M-4 10 L-1 11 L-2 14 L-4 13Z',K,null);L('M3 10 V14',K,.77);break;
    case 'jinx':
      M(()=>{L('M11 -9 Q22 -7 18 12 L21 19',K,6);L('M11 -9 Q22 -7 18 12 L21 19','#1f9eda',4);L('M16 8 L20 7 M17 13 L21 12',Y,1.4)});
      face('#ffebdb','#d7a29e');M(()=>{eye('#f0259a',true,true);L('M4 8 L9 9','#945673',.69)});
      P('M-15 9 Q-22 -12 -7 -16 L-13 -19 Q3 -22 11 -14 L16 -15 L14 -10 L19 -11 L15 8 L11 -4 L8 -6 Q5 1 -4 3 L0 -3 L-10 2 L-8 -2Z',blue);
      hi('M-13 -5 Q-9 -13 2 -13 M-5 -4 L5 -10 M11 -10 L13 -6','#88faff');grin();break;
    case 'vi':
      face('#ffdab4','#c57868');M(()=>eye('#539cca',false,true));
      P('M-16 5 L-17 -7 L-11 -14 L-6 -14 L-7 -17 Q8 -23 16 -14 L21 -12 L16 -10 L20 -7 L14 9 L12 2 L11 7 L6 -3 L-2 1 L1 -5 L-9 -1 L-10 -6Z',G('#ff718d','#a21347'));
      hi('M-7 -9 Q2 -17 12 -14 M1 -9 L9 -12 M11 -8 L14 -3','#ffc3c0',1.18);L('M-15 -4 L-11 -7 M-15 -1 L-12 -4','#752946',1.2);
      L('M-12 7 L-10 11 L-9 7 M-7 7 V10',K,.87);L('M6 -2 L8 7','#a4524d',.87);lips();break;
    case 'luigi':
      M(()=>E(15,5,3.5,4.5,'#f1a068'));face();
      M(()=>{E(6,5,3.7,5.4,W,K,.83);E(5.7,5,2.35,3.64,'#24aff4',K,.42);E(5.3,5,1.26,2.55,K,null);D(5,3.4,.8,W);L('M2 0 Q7 -3 10 0',K,1.54)});
      P('M-16 2 Q-24 -14 -7 -18 Q16 -24 18 -5 L15 2 L7 -3 L-8 -3Z',G('#77ec34','#097837'));
      E(0,-10,7.3,6.52,W,K,.8);L('M-2 -14 V-7 H3','#24993b',2.45);
      P('M-16 1 Q0 -9 16 1 Q14 -6 0 -6 Q-15 -5 -16 1Z','#35b334');
      P('M-12 7 Q-8 10 0 8 Q8 10 12 7 Q11 16 0 13 Q-11 16 -12 7Z',K);E(0,8,5.8,4.9,G('#ffd8a9','#df825d'));hi('M-3 6 L-1 5','#ffe6bd');break
    }
  }
  function body3(o,t,rc,c){
    const {tr:P,ln:L,el:E,ball:D,pair:M,grad:G,at,ink:K,white:W,gold:Y}=X;
    const id=c.id,q=o.pl||{},is=(...a)=>a.includes(id),[main,trim]=palette3[id],walk=o.moving?Math.sin(t*13):0;
    const metal=G('#7184a1','#f5fbff'),dark=G('#515e78','#101324'),cloth=G(main,'#161b32'),flesh=G('#ffe0b0','#cb805e'),red=G('#ff484c','#940e2d'),gold=G('#fff295','#a85b13'),oak=G('#d39a55','#663721'),cyan='#5cf2ff';
    const bar=(d,v,w)=>{L(d,K,w+2);L(d,v,w)};
    const groot=q.nvGroot>0,bike=q.nvBike>0;
    function sapling(){
      P('M-12 0 L-15 -13 L-10 -10 L-9 -16 L-3 -12 L1 -18 L5 -10 L12 -14 L11 -6 L15 -8 L12 5 Q10 13 0 14 Q-11 13 -12 0Z',oak,K,1.4);
      M(()=>{L('M2 -9 L4 -3 L3 0 M9 -8 L8 -3 L10 0 M9 7 L6 11','#6a3722',1.2);
        L('M5 -8 L6 -4 M1 -12 L0 -5','#f8c17c',1.2);D(5.5,4,3.05,K,'#693721',.62);D(4.7,3,1.02,W,null)});
      L('M-3 9 Q0 11 3 8',K,1.1);P('M-7 -11 Q-19 -12 -16 -18 Q-9 -18 -7 -11 M5 -9 Q4 -18 13 -18 Q12 -10 5 -9','#71bd39',K,.85)
    }
    function helmet(x,y,k){at(x,y,k,Math.PI/2,()=>Estilo.cabeza(c.id,()=>Retratos.head({c,o,t,r:16})))}
    if(o.noShadow&&!o.big&&o.roll===undefined)ctx.scale(.86,.86);
    if(is('rocket')){
      at(-8,-9,1,walk*.15,()=>{P('M0 5 Q-17 -2 -5 -18 L0 -12 Q-3 -8 6 -4Z',oak);L('M-7 -12 L-1 -9 M-8 -5 L-3 -5 M-5 0 L0 -1',K,2.77)});
      if(groot){M(()=>{P('M9 -3 L20 -13 L19 -7 L26 -10 L22 8 L14 13Z',oak);L('M17 5 L20 -5 M19 6 L22 0','#eab167',1.4);D(19,11,6.8,oak)})}
    }
    if(is('ghostrider')&&bike){
      for(const y of [-21,22])at(0,y,1,0,()=>{
        P('M-5 6 L-9 -4 L-6 -3 L-6 -13 L0 -7 L5 -14 L6 -5 L9 -7 L6 6Z','#f46812','#ac2111');
        E(0,0,5,11,dark,Y,1.65);L('M-3 -4 L0 -2 L3 -4 M-3 1 L0 3 L3 1 M-3 6 L0 8 L3 6','#8293aa',1.45)});
      M(()=>bar('M4 23 L7 -19',metal,3.2));bar('M-17 10 L0 16 L17 10',metal,3.7)
    }
    if(is('widow')){P('M-7 -7 C-28 -27 12 -39 22 -21 L12 -23 L16 -17 Q-4 -27 3 -8Z',G('#682a97','#1d153a'));L('M-8 -18 Q-9 -30 11 -26','#9e6ade',1.12)}
    if(is('junkrat'))at(-7,-11,1,.4,()=>{D(0,0,12,dark);D(0,0,6.8,'#694829',Y,1.66);for(let n=0;n<10;n++)at(0,0,1,n*Math.PI/5,()=>P('M-2 -9 L0 -15 L2 -9Z',metal))});
    if(is('hanzo'))at(10,-9,1,.48,()=>{bar('M0 -15 V5','#785130',5);for(let j=-1;j<2;j++)at(j*2.7,-9,1,j*.14,()=>P('M0 2 V-9 L-1 -14 L1 -12 L2 -6Z',W,K,.74))});
    if(is('luigi')){P('M-12 -6 L-11 -20 Q0 -24 11 -20 L13 -5Z',red);
      E(0,-17,8,4,'#67d28f',K,1.45);L('M-5 -18 H3',W,1.4);bar('M10 -15 C29 -19 28 8 17 10','#626e80',4);L('M18 -16 L17 -12 M23 -12 L20 -10 M25 -6 L22 -6 M25 0 L22 -1','#d5dce1',1)}
    espalda(id,o,t);
    M(s=>{
      if(is('jinx'))at(11,-5,1,s*.11*walk,()=>{
        P('M0 1 Q13 -4 5 -17 L2 -24 L6 -31 L0 -28 L-3 -20 L2 -12 L-2 -6Z','#1175bd');
        for(let j=0;j<6;j++){const x=[2,4,5,4,2,1][j];E(x,-3-j*3.6,3.14,3.96,'#1595df',K,.82,j%2?.6:-.6)}
        L('M0 -22 H4 M0 -5 L6 -4',Y,1.86)
      });
      if(walk)E(8,-10+s*walk*2.35,5,6.5,is('omniman','flash')?red:cloth,K,1.35);
      if(is('winston','cyborg')){P('M6 -5 L9 -17 L17 -18 L22 -6 L16 4Z',metal);L('M11 -14 L16 -15 L18 -10',is('winston')?cyan:'#fd4448',2)}
    });
    if(!Equipo.torax())E(0,0,is('winston','omniman','vi')?19:16,15,cloth,K,1.5);
    if(is('hanzo','harley','vi','kiriko','moonknight','omniman','rocket','luigi','wonder','magneto','jokerdc')){
      bar('M-13 8 Q0 20 13 8',is('kiriko','omniman','vi','harley')?red:is('moonknight','hanzo')?W:is('luigi')?'#295ec8':is('magneto')?'#863faa':Y,3.6);
      if(is('jokerdc'))P('M-6 12 L0 14 L6 12 L5 18 L0 16 L-5 18Z','#5ccb32');
      if(is('omniman'))E(0,13,5,3.3,W,red,2.35);
      if(is('wonder'))L('M-10 11 L-5 16 L0 13 L5 16 L10 11',Y,1.88);
      if(is('magneto'))D(0,14,2.8,metal);
    }
    if(is('flash','tormenta')){D(0,14,3.97,is('flash')?W:red,Y,1.13);if(is('flash'))P('M3 9 L-3 14 H0 L-3 19 L3 13 H1Z',Y,K,.5)}
    function gear(s){
      if(is('vi')){   // guanteletes: un puño grande de latón con su placa y el cristal azul
        Estilo.puno('#d9a045',8.6);
        P('M-7.6 -11 Q0 -14 7.6 -11 L8.4 -3 Q0 0 -8.4 -3Z',dark,K,1.2);L('M-6.4 -9.6 Q0 -12 6.4 -9.6',Y,1.3);
        D(0,-7,3.7,'#20547a',K,1);D(0,-7,2.4,cyan,W,.6);return
      }
      if(is('moonknight')){
        if(q.nvMk===1&&(q.armaFuera||0)<(s>0?1:2))P('M-6 11 Q-4 3 5 5 Q-3 10 5 16 Q-4 18 -6 11Z',metal);
        if(q.nvMk===2&&s>0)P('M-2 2 L3 2 L1 17 L-2 11Z',metal);
        return
      }
      if(is('ghostrider')&&s>0&&!bike)for(let j=0;j<8;j++)E(Math.sin(j*.55)*3,2+j*3,1.36+(j%2)*.6,2.33,null,j%2?'#ff8e21':W,1.25);
      if(is('wonder')&&q.kvGesto===1&&KitVistas.pose(q,id,s)){L('M-4 -1 H4 M-4 -4 H4',Y,2.4);return}
      if(is('wonder')&&s<0){D(0,1,9.5,'#7c351c',K,1.3);D(0,1,8,'#214069',Y,1.6);D(0,1,5.6,null,Y,.7);
        P('M0 -6 L2 -1 L7 0 L3 3 L4 7 L0 4 L-4 7 L-3 3 L-7 0 L-2 -1Z',gold);return}
      if(is('kiriko')&&s<0){for(let j=-1;j<=1;j++)at(0,0,1,j*.38,()=>{P('M-2 1 H2 V13 H-2Z',W,K,.7);L('M0 4 V10 M-1 6 H1','#cf3c35',.86)});return}
      if(s<0)return;
      if(is('wonder')){bar('M0 -5 V6','#a2692d',2.4);P('M-2 5 H2 V21 L0 26 L-2 21Z',metal);L('M0 6 V22',W,.94);P('M-6 3 Q0 6 6 3 L4 7 L0 8 L-4 7Z',gold)}
      if(is('aquaman')){bar('M0 -23 V14',gold,2.2);P('M-8 22 L-6 28 L-4 22 H-5 V16 L-1 14 V23 H-3 L0 31 L3 23 H1 V14 L5 16 V22 H4 L6 28 L8 22 H7 V14 L0 10 L-7 14 V22Z',gold);L('M0 13 V26','#ffeb90',.78)}
      if(is('harley')){P('M-2 -6 H2 L1 2 Q1 8 3 14 L3 24 Q0 28 -3 24 L-3 14 L-1 2Z',G('#fff1d2','#bc8665'));L('M-3 15 H3 M-3 21 H3',red,1.8);L('M-2 18 L0 16 L2 18 L0 20Z',K,.96);L('M-1 -3 H1 M-1 0 H1','#3461af',1.28)}
      if(is('jokerdc')){P('M-3 -2 L3 -1 L4 10 L-3 10Z',dark);L('M0 11 V22',W,1.3);P('M-14 11 H2 V21 H-14 L-12 16Z',red);L('M-11 14 V18 H-9 V16 H-11 H-9 V14 H-11 M-8 18 L-7 14 L-6 18 M-8 17 H-6 M-5 18 V14 L-3 18 V14 M0 14 H-2 V18 H0 V16 H-1',W,.69)}
      if(is('kiriko')&&q.armaFuera)return;
      if(is('kiriko')){D(0,-5,2,null,K,1.43);bar('M0 -3 V6','#e04837',1.9);P('M0 4 L4 8 L0 17 L-4 8Z',dark);L('M0 6 L0 14',W,.8)}
      if(is('hanzo')){
        at(0,0,1,-1.16,()=>{L('M-21 4 L0 0 L21 4','#c0d8ec',.77);bar('M-21 4 L-17 9 Q-13 4 -8 10 L0 6 L8 10 Q13 4 17 9 L21 4',dark,2.86);L('M-17 9 L-10 8 M10 8 L17 9',cyan,1.12);L('M0 -3 V16',Y,1.22);P('M-2 14 L0 20 L2 14Z',metal)})
      }
      if(is('luigi')){bar('M0 0 V14',metal,5);P('M-3 10 H3 L8 17 H-8Z',dark);L('M-8 18 H8',red,2.54);L('M-3 5 H3',Y,1.6)}
      if(is('widow')){bar('M0 -12 V26',dark,2.7);P('M-4 -11 L4 -13 L2 -6 L4 12 L-3 16 L-4 3Z',G('#9651b8','#322148'));P('M-2 23 L2 21 L3 28 H-3Z',dark);E(4,5,2.85,7,dark);D(4,10,2.25,red);L('M0 4 V12','#ef305c',1.4)}
      if(is('jinx')&&q.nvFish){
        P('M-6 -8 L0 -4 L7 -7 L5 1 L10 8 L5 7 L7 18 L0 23 L-7 18 L-6 6 L-10 7 L-5 0Z',dark);
        P('M-6 10 Q0 14 6 10 L5 18 L0 22 L-5 18Z','#db3466');P('M-5 11 L-3 16 L-1 12 L1 16 L4 12 L5 16 L0 20 L-5 16Z',W);D(-3,6,2,'#ee389c');D(3,6,2,'#ee389c');L('M-4 -1 H4',cyan,1.56)
      }else if(is('rocket','cyborg','winston','junkrat','jinx')&&!(id==='winston'&&q.nvRage>0)){
        const color=is('rocket','junkrat')?'#ff962b':id==='jinx'?'#ff4f99':id==='cyborg'?'#fe3239':cyan;
        P('M-5 -7 H5 L7 4 L5 13 L-5 13 L-7 3Z',dark);
        if(is('junkrat')){D(0,5,7.44,'#886335');for(let j=0;j<6;j++)at(0,5,1,j*Math.PI/3,()=>D(0,4.5,2.15,K,Y,.7))}
        else{P('M-6 -5 H5 L4 4 L0 7 L-5 4Z',is('jinx')?gold:metal);D(0,0,3.2,color,K,1.12);D(-1,-1,.87,W,null)}
        const len=is('rocket','jinx')?21:15;
        for(let j=-1;j<=1;j++)bar('M'+j*3.4+' 9 V'+len,j===0?color:metal,2.66);
        at(0,len,1,0,()=>{P('M-6 -3 H6 L7 2 H-7Z',dark);L('M-5 0 H5',color,1.66)});
        if(is('winston')){L('M-6 9 L-8 19 M6 9 L8 19',Y,2);D(0,17,3.8,cyan)}
      }
    }
    const canon=s=>s>0&&is('cyborg');   // el cañón es el antebrazo
    const mano=s=>{const h=KitVistas.pose(q,id,s),x=is('winston','vi','cyborg','omniman')?17:15;return {h,mx:h?.x??(is('vi')?22:x+4),my:h?.y??(15+s*walk*2.4+rc*2),k:h?.k??1,a:h?.a??((is('widow','luigi','rocket','jinx','cyborg','junkrat','winston','aquaman')?-.11:-.25)-rc*.31)}};
    const lleva=s=>is('wonder')?!(q.kvGesto===1&&KitVistas.pose(q,id,s)):s>0&&(is('aquaman','harley','jokerdc','hanzo','luigi','widow','jinx','rocket','junkrat')||is('winston')&&!(q.nvRage>0)||is('kiriko')&&!q.armaFuera);
    M(s=>{if(is('vi')||is('wonder')&&s<0)return;const {mx,my,k,a}=mano(s);at(mx,my,k,a,()=>{ctx.translate(0,is('rocket','jinx','winston','junkrat','luigi')?5:is('kiriko')?s>0?5:4:is('jokerdc')?5:is('widow')?3:is('aquaman','hanzo')?0:2.6);gear(s)})});
    M(s=>{
      const wide=is('winston','vi','cyborg','omniman'),x=wide?17:15;
      const arm=is('tormenta')?'#925036':is('winston','cyborg','wonder')?metal:is('hanzo','jinx','junkrat','harley')?flesh:is('luigi')?'#19a641':is('rocket')&&groot?oak:cloth;
      if(!Equipo.tiene())E(x,-1,wide?7.46:6.42,8.75,arm,K,1.45,-.29);
      if(is('harley'))P('M11 -7 L19 -9 L22 -2 L14 2Z',s===1?red:'#346ab5');
      if(is('ghostrider'))for(let j=-1;j<2;j++)at(20,j*3-2,1,j*.35,()=>P('M-1 -2 L5 0 L0 2Z',metal));
      if(is('cyborg','winston')){P('M11 -8 L20 -10 L24 0 L19 5 L13 1Z',metal);L('M16 -6 L19 -7 L22 0',dark,2.32);D(18,0,2.2,is('cyborg')?red:cyan)}
      if(is('aquaman'))for(let j=0;j<3;j++)at(15,j*3-5,1,.15,()=>P('M-4 -2 H5 L3 2 L0 0 L-3 2Z',gold,K,.72));
      if(is('flash'))P('M12 -5 L21 -8 L18 -3 L22 -3 L13 4 L16 -2 L12 0Z',Y,K,.64);
      if(is('jinx','hanzo')&&s<0){L('M18 -6 Q12 -5 16 -1 Q21 0 18 3 L14 2',id==='jinx'?'#41bce3':'#344669',1.75);D(18,-2,1,'#52b2da',null)}
      if(is('magneto','tormenta','luigi'))D(14,-5,2.68,is('magneto')?metal:Y);
      const {h:h0,mx,my}=mano(s),h=lleva(s)&&h0?{...h0,o:0,d:0}:h0;
      Estilo.brazo(x-.4,0,mx,my-1,wide?9.8:7.6,arm,is('wonder','ghostrider')?metal:is('magneto')?trim:is('tormenta')?gold:is('moonknight','omniman','flash','aquaman','kiriko')?dark:null);
      at(mx,my,h?.k??1,h?.a??((is('widow','luigi','rocket','jinx','cyborg','junkrat','winston','aquaman')?-.11:-.25)-rc*.31),()=>{
        const glove=is('luigi','moonknight')?W:is('omniman','flash','kiriko')?red:is('aquaman')?'#17663b':is('tormenta')?'#905337':is('magneto','jokerdc')?'#633293':is('rocket','jinx','widow','winston','hanzo','harley','junkrat','ghostrider','cyborg')?dark:flesh;
        if(!canon(s)){Estilo.puno(glove,wide?6.7:5.2);Posturas.remate(h,s,glove,4.9)}
        if(is('moonknight'))L('M-4 -3 L4 -1 M-4 1 L4 3 M-4 -5 H4','#8497ac',1.03);
        if(is('vi')||is('wonder')&&s<0)gear(s)
      })
    });
    if(is('rocket')&&groot){at(0,0,1.12,0,sapling);helmet(15,-9,.55)}
    else{helmet(0,-2+rc*.68,is('winston','moonknight')?.92:.84);if(is('rocket'))at(-14,-10,.6,-.21,sapling)}
  }
  const palette3={};
  palette3.rocket=['#ea580c','#7c4a2d'];
  F('rocket', 'tunic cannon ea580c 7c4a2d', { tone: '#7c4a2d', paw: '#7c4a2d' }); F('rocket', null, {body:body3}); R('rocket',portrait3);
  palette3.tormenta=['#111827','#e0f2fe'];
  F('tormenta', 'cape wind 111827 e0f2fe', { tone: '#8a5a3c' }); F('tormenta', null, {body:body3}); R('tormenta',portrait3);
  palette3.magneto=['#b91c1c','#6b21a8'];
  F('magneto', 'cape power b91c1c 6b21a8'); F('magneto', null, {body:body3}); R('magneto',portrait3);
  palette3.ghostrider=['#111827','#f97316'];
  F('ghostrider', 'coat flame 111827 f97316', { tone: '#e7e5e4' }); F('ghostrider', null, {body:body3}); R('ghostrider',portrait3);
  palette3.moonknight=['#f8fafc','#e2e8f0'];
  F('moonknight', 'cape knife f8fafc e2e8f0', { tone: '#f8fafc' }); F('moonknight', null, {body:body3}); R('moonknight',portrait3);
  palette3.omniman=['#f8fafc','#dc2626'];
  F('omniman', 'cape fist f8fafc dc2626'); F('omniman', null, {body:body3}); R('omniman',portrait3);
  palette3.wonder=['#b91c1c','#facc15'];
  F('wonder', 'plate sword b91c1c facc15'); F('wonder', null, {body:body3}); R('wonder',portrait3);
  palette3.flash=['#dc2626','#facc15'];
  F('flash', 'suit spark dc2626 facc15'); F('flash', null, {body:body3}); R('flash',portrait3);
  palette3.aquaman=['#f97316','#15803d'];
  F('aquaman', 'plate trident f97316 15803d'); F('aquaman', null, {body:body3}); R('aquaman',portrait3);
  palette3.jokerdc=['#7e22ce','#22c55e'];
  F('jokerdc', 'suit card 7e22ce 22c55e', { tone: '#f8fafc' }); F('jokerdc', null, {body:body3}); R('jokerdc',portrait3);
  palette3.harley=['#1e3a8a','#dc2626'];
  F('harley', 'vest bat 1e3a8a dc2626'); F('harley', null, {body:body3}); R('harley',portrait3);
  palette3.cyborg=['#94a3b8','#ef4444'];
  F('cyborg', 'metal cannon 94a3b8 ef4444', { tone: '#6b4a32', alloy: true }); F('cyborg', null, {body:body3}); R('cyborg',portrait3);
  palette3.hanzo=['#475569','#60a5fa'];
  F('hanzo', 'gi bow 475569 60a5fa'); F('hanzo', null, {body:body3}); R('hanzo',portrait3);
  palette3.widow=['#4c1d95','#c084fc'];
  F('widow', 'suit rifle 4c1d95 c084fc', { tone: '#7c8cd6' }); F('widow', null, {body:body3}); R('widow',portrait3);
  palette3.winston=['#94a3b8','#60a5fa'];
  F('winston', 'ape cannon 94a3b8 60a5fa', { tone: '#6b7280', paw: '#4b5563' }); F('winston', null, {body:body3}); R('winston',portrait3);
  palette3.kiriko=['#f8fafc','#38bdf8'];
  F('kiriko', 'robe knife f8fafc 38bdf8'); F('kiriko', null, {body:body3}); R('kiriko',portrait3);
  palette3.junkrat=['#78350f','#facc15'];
  F('junkrat', 'short blast 78350f facc15', { bare: true }); F('junkrat', null, {body:body3}); R('junkrat',portrait3);
  palette3.jinx=['#1e3a8a','#ec4899'];
  F('jinx', 'vest rifle 1e3a8a ec4899'); F('jinx', null, {body:body3}); R('jinx',portrait3);
  palette3.vi=['#b91c1c','#f472b6'];
  F('vi', 'vest fist b91c1c f472b6', { mitt: true }); F('vi', null, {body:body3}); R('vi',portrait3);
  palette3.luigi=['#1d4ed8','#16a34a'];
  F('luigi', 'gi wind 1d4ed8 16a34a'); F('luigi', null, {body:body3}); R('luigi',portrait3);
  // ---- mascotas de los héroes
  A.telar = (g, z) => { const t = z.t, n = 10; g.globalCompositeOperation = 'lighter'; for (let k = 0; k < n; k++) { const a0 = k * TAU / n + 0.2, L = Math.min(1, t * 0.8) * z.r; g.strokeStyle = 'rgba(74,222,128,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); for (let j = 1; j <= 12; j++) { const r = L * j / 12, w = Math.sin(j * 1.7 + k * 3 + t * 2) * 18 * (j / 12); g.lineTo(Math.cos(a0) * r - Math.sin(a0) * w, Math.sin(a0) * r + Math.cos(a0) * w); } g.stroke(); g.strokeStyle = 'rgba(220,252,231,.7)'; g.lineWidth = 1; g.stroke(); } g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#14532d'; g.strokeStyle = '#4ade80'; g.lineWidth = 2; g.beginPath(); g.moveTo(-22, -30); g.lineTo(22, -30); g.lineTo(26, 6); g.lineTo(-26, 6); g.closePath(); g.fill(); g.stroke(); };
  // Solo mascotas y objetos. Los efectos de zonas conservan sus dibujantes.
  function summon3(g,z,type){
    const K='#0a1021',W='#fffbec',Y='#ffd64c',step=Math.sin(z.t*14);
    g.save();g.scale(z.r/16,z.r/16);g.lineCap=g.lineJoin='round';
    const G=(a,b)=>Estilo.tinta(a,b);
    const P=(d,f,k=K,w=1)=>{let q=petPaths1.get(d);if(!q){q=new Path2D(d);petPaths1.set(d,q)}if(f)Estilo.llena(g,q,f,d);if(k){g.lineWidth=w;g.strokeStyle=k;g.stroke(q)}};
    const L=(d,k,w)=>P(d,null,k,w);
    const E=(x,y,u,v,f,k=K,w=1)=>{if(f)Estilo.llenaOval(g,x,y,u,v,0,f);g.beginPath();g.ellipse(x,y,u,v,0,0,Math.PI*2);if(k){g.strokeStyle=k;g.lineWidth=w;g.stroke()}};
    const M=fn=>{for(let s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore()}};
    const metal=G('#e8f6ff','#5b728c'),dark=G('#4d5871','#121622'),cyan='#8bffff',green=G('#9eff93','#04b34b');
    switch(type){
    case 'shark':
      g.rotate(.25*step);g.save();g.rotate(step*.22);
      P('M-3 -10 Q-6 -19 -13 -24 L0 -20 L11 -24 L3 -11Z',dark);g.restore();
      M(()=>P('M4 5 L17 -5 L8 -4 L3 -9Z',metal));
      P('M0 -18 Q-14 -1 -9 12 Q0 25 9 12 Q14 -1 0 -18Z',metal);
      P('M-3 1 L0 -12 L4 1Z',dark);P('M-9 10 Q0 17 9 10 Q5 19 0 18 Q-7 18 -9 10Z',W,K,.75);
      M(()=>{L('M6 -3 L9 -4 M6 0 L9 -1 M6 3 L9 2',K,.77);E(6,8,2,1.9,K);E(5.5,7.5,.68,.68,W,null)});
      P('M-7 11 Q0 14 7 11 Q0 21 -7 11Z','#882333',K,.64);P('M-5 12 L-3 15 L-2 13 L0 16 L2 13 L3 15 L5 12Z',W,K,.46);break;
    case 'gift':{
      const k=z.v||0,f=1+.15*step*Math.min(1,z.t),col=['#a855f7','#22c55e','#f97316'][k];
      g.scale(f,f);
      P('M-14 -9 H14 V13 L10 16 H-14Z',G(col,'#32234e'));P('M-15 -13 H15 V-6 H-15Z',col);
      L('M-14 3 H14 M0 -12 V15',Y,3);M(()=>{P('M0 -12 Q9 -23 11 -16 Q11 -11 0 -12Z',Y);L('M3 -13 L8 -16','#c07621',1.2)});
      E(0,3,8.6,8.6,W,K,1.3);
      if(k===0){E(-1,4,4.7,4.7,dark);L('M0 0 L2 -3 L5 -2','#d36a13',1.46);E(-2,2,1,1,W,null)}
      if(k===1){E(0,2,6,5,'#76ec46');M(()=>E(2.4,2,1.45,1.8,K,null));L('M-2 6 H2 M-1 6 V8 M1 6 V8',K,1.12)}
      if(k===2){M(()=>E(3,1,1.15,1.5,K,null));E(0,3,2.4,2.1,'#e21833');L('M-5 4 Q0 11 5 4','#c51838',1.4)}
      break}
    case 'turret':
      M(()=>{P('M6 -7 L12 -14 L16 -11 L12 1 L17 10 L12 13 L6 8Z',metal);L('M12 -10 L10 -6 M11 5 L14 10',K,1.6)});
      E(0,0,13,13,dark);g.translate(0,-(z.kick||0)*3);
      P('M-5 3 H5 L4 21 H-4Z',metal);P('M-6 14 H6 V22 H-6Z',dark);
      L('M-4 19 H4 M0 6 V14','#ff4348',1.89);
      P('M-10 -6 L-6 -12 H6 L10 -6 L8 6 L0 10 L-8 6Z',metal);E(0,-1,6.45,6.45,K);E(0,-1,4.65,4.65,'#ef172d');E(-1,-2,2,2,'#ffd9b2',null);break;
    case 'kitsune':{
      g.globalCompositeOperation='lighter';
      for(let k=0;k<5;k++)E(0,-16*(.6+k*.5),9.6,8,'rgba(56,189,248,'+(.25-k*.04)+')',null);
      g.globalCompositeOperation='source-over';
      const fur=G('#d8ffff','#26aaff'),ink='#135b9c';
      g.save();g.rotate(.26*step);P('M0 -3 Q-15 -11 1 -28 L0 -21 L8 -24 Q12 -13 0 -3Z',fur,ink);P('M-2 -10 L1 -21 L3 -17 L7 -21 L5 -12Z',W,null);g.restore();
      M(s=>{E(7,-6+s*step*3,3,5,fur,ink);E(7,8-s*step*3,3,6,fur,ink)});
      E(0,-2,8,12,fur,ink);L('M-7 1 Q0 6 7 1','#e15945',2.2);
      M(()=>P('M3 5 L11 -4 L9 10Z',W,ink));
      P('M-9 6 L0 2 L9 6 L13 12 L8 11 L9 14 L5 14 L0 20 L-5 14 L-9 14 L-8 11 L-13 12Z',fur,ink);
      M(()=>{L('M2 12 L7 9',ink,1.34);L('M5 7 L8 4 M6 12 L10 11','#cc3546',1)});
      E(0,17,1.9,1.35,ink,null);P('M0 4 L2 7 L0 10 L-2 7Z','#f2444a',null);break}
    case 'tire':
      g.rotate(z.t*14);E(0,0,15,15,dark);for(let n=0;n<12;n++){g.rotate(Math.PI/6);P('M-2 -11 L-3 -15 L2 -16 L3 -12Z','#455169');if(n%2===0)P('M-2 -14 L0 -20 L2 -14Z',metal)}
      E(0,0,9,9,'#b76d1a',Y,1.3);E(0,0,7,7,K);
      L('M-5 -3 L-2 -1 M2 -1 L5 -3 M-4 2 Q0 8 4 2',Y,1.65);break;
    case 'beartrap':
      E(0,0,15,15,dark);E(0,0,11,11,'#66452f');E(0,0,6,6,'#ed802e');
      L('M-4 0 H4',Y,1.65);
      M(()=>{g.translate(z.go?-6:0,0);P('M6 -14 Q24 0 6 14 L8 8 L3 6 L9 3 L3 0 L9 -3 L3 -6 L8 -8Z',metal);L('M10 -8 Q16 0 10 8',W,.94);E(2,13,2,2,Y)});break;
    case 'chomper':{
      const open=z.go?0:.5+.5*Math.sin(z.t*6);
      E(0,0,15,13,'#ea308c');M(()=>{E(7,-5,4,4,Y);E(7,-5,1.8,2.5,K);L('M2 -5 L10 -10',K,1.36)});
      g.save();g.translate(0,5);g.scale(1,.48+open*.64);E(0,0,13,6,K);
      for(let j=-2;j<=2;j++){g.save();g.translate(4.5*j,0);P('M-2 -5 L0 1 L2 -5Z M-2 5 L0 1 L2 5Z',W,K,.56);g.restore()}g.restore();
      L('M0 -12 L3 -17 L7 -18',Y,1.52);break}
    case 'gooigi':{
      const w=Math.sin(z.t*7)*.08;g.scale(1+w,1-w);g.globalAlpha*=.85;
      M(s=>{E(8,-7+step*s*2,4,6,green);E(12,5-step*s*2,4.5,6.5,green);E(14,9-step*s*2,3.8,4,'#7bff81')});
      E(0,3,12,13,green);M(()=>{E(4.5,6,2.7,4.2,'#12502f');E(4,5,1,1,W,null)});
      P('M-13 3 Q-20 -9 -7 -14 Q12 -19 14 -5 L13 3 Q0 -2 -13 3Z',green);
      E(0,-7,5.6,5.3,'#c7ff9f');L('M-1 -10 V-4 H3','#17954d',1.92);
      P('M-13 3 Q0 -5 13 3 Q9 -4 0 -4 Q-12 -4 -13 3Z','#30d95f');
      P('M-10 9 Q0 13 10 9 Q7 16 0 14 Q-8 16 -10 9Z','#107441');E(0,10,5,4,green);L('M-12 -5 Q-11 -10 -7 -11 M-2 9 H0',W,1.48);break}
    }
    g.restore()
  }
  for(const name of ['shark','gift','kitsune','tire','beartrap','chomper','gooigi'])A[name]=(g,z)=>summon3(g,z,name);
  const oldTurret3=(g, z) => { const R = z.r; blob(g, 0, 0, R, R, '#64748b'); g.fillStyle = '#334155'; g.fillRect(-3, 0, 6, R * 1.5 - (z.kick || 0) * 3); blob(g, 0, 0, R * 0.55, R * 0.55, '#94a3b8'); g.fillStyle = '#ef4444'; g.beginPath(); g.arc(0, R * 0.2, 2.2, 0, TAU); g.fill(); };
  // Dibujos locales de las invocaciones. La torreta de Cyborg mantiene el arte anterior.
  function summon4(g,z,type){
    const K='#0a1021',W='#fffbec',Y='#ffd64c',step=Math.sin(z.t*14);
    g.save();g.scale(z.r/16,z.r/16);g.lineCap=g.lineJoin='round';
    const G=(a,b)=>Estilo.tinta(a,b);
    const P=(d,f,k=K,w=1)=>{let q=petPaths1.get(d);if(!q){q=new Path2D(d);petPaths1.set(d,q)}if(f)Estilo.llena(g,q,f,d);if(k){g.lineWidth=w;g.strokeStyle=k;g.stroke(q)}};
    const L=(d,k,w)=>P(d,null,k,w);
    const E=(x,y,u,v,f,k=K,w=1)=>{if(f)Estilo.llenaOval(g,x,y,u,v,0,f);g.beginPath();g.ellipse(x,y,u,v,0,0,Math.PI*2);if(k){g.strokeStyle=k;g.lineWidth=w;g.stroke()}};
    const M=fn=>{for(let s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore()}};
    const steel=G('#f1fbff','#75879c'),dark=G('#61677a','#171d2e'),gold=G('#ffec5a','#f78d1b'),cyan='#5cf2ff';
    switch(type){
    case 'turret':
      M(()=>{P('M3 -6 L12 -14 L16 -10 L11 0 L17 10 L12 14 L4 8Z',dark);L('M9 -5 L13 -9 M10 5 L13 10',W,1.66)});
      E(0,0,13,13,gold);E(0,0,10,10,dark);
      g.translate(0,-(z.kick||0)*3);
      P('M-4 0 H4 V18 H-4Z',steel);P('M-6 10 H6 L7 18 H-7Z',gold);L('M-5 15 H5',K,1.64);
      M(()=>{P('M4 1 L15 -14 L14 -3 L9 6Z',gold);P('M8 -2 L14 -9 L12 -1Z',W,null)});
      E(0,-1,8.5,8,gold);P('M-7 0 Q0 -5 7 0 L6 4 L0 5 L-6 4Z',dark);
      M(()=>L('M2 2 L5 1',cyan,1.38));L('M-3 -6 H3',W,1.65);break;
    case 'sparx':{
      const flap=Math.sin(z.t*40)*.5;
      g.globalCompositeOperation='lighter';E(0,0,32,32,'rgba(250,204,21,.35)',null);g.globalCompositeOperation='source-over';
      M(()=>{g.rotate(flap);P('M1 -1 C8 -27 32 -17 18 -6 Q10 0 1 1Z','#cdffffd9','#f8fff8',.88);
        P('M2 0 Q20 -7 21 5 Q15 12 2 3Z','#92e9ffe0',W,.76);L('M4 -2 L17 -12 M5 1 L17 3',W,1)});
      for(let j=0;j<5;j++)E(1.7*Math.sin(z.t*7+j*.55),-4-j*3.4,4-j*.4,3.8,gold,'#a06519',.92);
      E(0,1,6,8,gold);E(0,8,7.6,6.8,gold);
      M(()=>{E(3.9,8,4,5.7,W);E(3.7,9,2,3.35,'#3475bb');E(3.3,10,1,2,K,null);E(3,8,.9,.9,W,null)});
      L('M-3 13 Q0 16 3 13',K,1);break}
    case 'zurkon':
      g.translate(0,step*.84);
      M(()=>{E(9,-2,4.7,6,dark);P('M8 -6 L11 -11 L16 -5 L15 1 L9 2Z',steel);L('M12 -5 L14 -3','#ed4b32',1.64);
        P('M10 1 H15 L17 9 L11 10Z',dark);E(13.5,9,3.65,2.52,steel);E(13,10,2,1.47,'#ee5135')});
      P('M-8 -9 L0 -15 L8 -9 L10 3 L6 12 L0 15 L-6 12 L-10 3Z',dark);
      P('M-9 -5 L-5 -12 L0 -10 L5 -12 L9 -5 L7 4 L0 7 L-7 4Z',steel);
      P('M-8 -4 L0 -1 L8 -4 L6 4 L0 5 L-6 4Z',K);M(()=>{P('M1 1 L6 -1 L5 3 L2 3Z','#ff4936',null);L('M2 9 L5 8 M2 11 L4 10',W,.9)});
      L('M0 -9 V-4','#dd3122',2.4);break;
    case 'assassin':
      M(s=>{P('M0 -3 L2 -15 L13 -17 L15 3 L8 9Z',s<0?'#ab1725':steel);
        g.translate(0,s*step*2);E(11,3,4,7,steel);E(11,7,3.7,4.5,'#693e36');P('M10 7 H12 L13 11 L11 19 L9 11Z',W);L('M8 5 H14',Y,1.22)});
      E(0,3,10,12,dark);L('M-7 10 Q0 15 7 10','#e12e37',2.65);
      P('M-12 9 Q-15 -4 0 -16 Q15 -4 12 9 L8 6 L0 12 L-8 6Z',steel);
      P('M-9 5 L-6 0 L0 3 L6 0 L9 5 L0 11Z',dark);
      M(()=>L('M2 6 L6 5','#ffe6bc',1.06));L('M-10 1 L0 4 L10 1',W,1.54);break;
    case 'pod':{
      const second=z.orbit<0,body=second?dark:G('#fffcee','#a69c84'),accent=second?'#ff8b67':'#fcda83';
      M(()=>{P('M7 -10 H13 V4 H7Z',body);L('M9 -7 V0',K,1.45);g.translate(0,-(z.kick||0)*3);P('M10 2 L16 5 L15 15 L12 19 L11 13 L8 15 L10 8 L7 5Z',dark);L('M13 6 V12',W,1.1)});
      P('M-9 -13 H9 V10 L5 14 H-5 L-9 10Z',body);
      P('M-7 -10 H7 V-2 H-7Z',K);L('M-5 -8 H5 M-5 -5 H5','#747782',1.18);
      P('M-8 3 H8 V9 H-8Z',dark);E(0,6,2.47,2.47,accent);L('M-5 0 H4',second?W:K,.96);
      P('M-3 13 H3 V19 H-3Z',steel);L('M-2 17 H2',K,1.12);break}
    }
    g.restore()
  }
  for(const name of ['sparx','pod','assassin'])A[name]=(g,z)=>summon4(g,z,name);
  A.turret=(g,z)=>z.orbit?(z.sf==='bullet'?summon4(g,z,'zurkon'):z.sf==='bolt'?summon5(g,z,'buzz'):oldTurret3(g,z)):z.sf==='orb'?summon4(g,z,'turret'):summon3(g,z,'turret');
  A.kraken = (g, z) => { const t = z.t, R = z.r; for (let k = 0; k < 7; k++) { const a = k * TAU / 7 + Math.sin(t + k) * 0.3, L = R * Math.min(1, t * 2) * (0.75 + 0.2 * Math.sin(t * 3 + k)); g.strokeStyle = '#0b0b12'; g.lineCap = 'round'; g.lineWidth = 16; g.beginPath(); g.moveTo(Math.cos(a) * R * 1.05, Math.sin(a) * R * 1.05); g.quadraticCurveTo(Math.cos(a + 0.5) * L * 0.7, Math.sin(a + 0.5) * L * 0.7, Math.cos(a) * R * 0.15, Math.sin(a) * R * 0.15); g.stroke(); g.strokeStyle = '#0f766e'; g.lineWidth = 12; g.stroke(); g.strokeStyle = '#5eead4'; g.lineWidth = 2; g.setLineDash([2, 6]); g.stroke(); g.setLineDash([]); } };
  A.flyfoe = (g, z) => { g.globalAlpha *= 0.6; g.strokeStyle = '#f472b6'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-6 + k * 6, -z.r * 2); g.lineTo(-6 + k * 6, -z.r * 3.5); g.stroke(); } };

  // ================================================ videojuegos
  // Tanda 4. Caras sobre el plano de Mirada (frente local +Y).
  function portrait4({id,q,face,p:P,line:L,oval:E,dot:D,mirror:M,grad:G,K,W,Au:Y,grin}){
    const dark=G('#43475c','#0b0c1a'),ice=G('#ffffff','#92a9cb'),gold=G('#fff48a','#e59415'),red=G('#ff4b3b','#b00822'),oak=G('#a65c31','#472124'),blue=G('#46bafa','#16418f');
    const hi=(d,v='#94a4c0',w=.94)=>L(d,v,w);
    const lips=(v='#9d433a')=>{L('M-3.5 11 Q0 12.5 3.8 10.6',v,1.35);L('M-1 12 H1','#ffc2a3',.5)};
    const calm=()=>L('M-3 11 Q0 10.6 3.1 11',K,.96);
    function eye(f,big=false,lash=false){
      P(big?'M2 4 Q6 -1 12 3 Q10 10 5 8 Q3 7 2 4Z':'M2 4.5 L12 1.8 Q11 8 4 7Z',W,K,.74);
      E(6.6,big?5.2:4.85,big?2.74:1.9,big?3.04:2.08,f,K,.56);
      D(6.6,5.1,big?1.38:.97,K);D(5.8,4,big?.87:.65,W);
      L(big?'M2 4 Q6 -1 12 3':'M2 4.5 L12 1.8',K,1.32);
      if(lash)L('M10 3 L13 1 M9 2 L11 0',K,1.07)
    }
    function furEye(col,x=6,y=3){
      E(x,y,3.55,5.76,W,K,.86);E(x-.5,y+.7,2.1,3.9,col,K,.64);E(x-.7,y+.9,1.02,2.94,K,null);D(x-1.11,y-1.25,.78,W)
    }
    switch(id){
    case 'bowser':{
      const fury=q.nvFury>0,skin=fury?dark:G('#67bc3e','#296437'),snout=fury?'#675e69':'#ffe99b';
      M(()=>{P('M8 -8 Q20 -7 20 -21 Q12 -13 8 -16Z',fury?gold:ice);L('M14 -10 L12 -14','#ac8c68',1)});
      face(fury?'#555260':'#64b841',fury?'#161123':'#215529');
      P('M-11 -9 L-16 -20 L-7 -16 L-7 -24 L-2 -20 L2 -29 L7 -17 L15 -21 L10 -9 L0 -5Z',fury?gold:red);
      P('M-6 -12 L-5 -19 L0 -15 L2 -23 L6 -12 L0 -8Z',fury?'#fff39c':'#ff9220',null);
      M(()=>{P('M1 -3 L14 -9 L13 1 Q8 5 3 2Z',skin);E(7,0,4.7,4.45,fury?'#ff8b16':W);E(6,.6,1.94,3.14,'#dc201b',K,.66);D(6,1,1,K);
        P('M1 -2 L6 -9 L15 -10 L12 -7 L17 -8 L12 -3 L3 0Z',fury?gold:red)});
      P('M-14 6 Q0 9 14 6 Q11 17 0 17 Q-12 17 -14 6Z','#711836');
      P('M-15 10 Q-20 1 -10 3 Q-4 -1 0 3 Q6 -1 10 3 Q20 1 15 10 L9 9 Q0 14 -9 9Z',snout);
      M(()=>{E(4,5,1.35,1.83,'#6a422e',null);P('M9 12 L13 6 L13 13Z M2 11 L5 15 L7 10Z',W,K,.7)});break}
    case 'dk':
      M(()=>{D(15,3,4.65,oak);D(15,3,2.68,'#e6965e')});face('#a3592c','#592326');
      P('M-12 -9 Q-7 -16 2 -21 L0 -17 Q10 -19 13 -8',oak);
      P('M-13 5 Q-16 -10 -6 -8 L0 -5 L8 -9 Q15 -9 13 5Z','#f1b66f');
      M(()=>{E(4.5,-1,3.8,5.5,W);E(4,-.7,1.84,2.99,K,null);D(3.55,-1.7,.77,W);P('M0 -2 L12 -6 L9 -9 L0 -6Z',oak,K,.72)});
      E(0,9.5,13.7,7.47,G('#ffd594','#cc7c42'));M(()=>E(3,5,1.38,.94,K,null));
      P('M-9 10 Q1 13 10 8 Q4 18 -6 14Z',W);L('M-6 12 Q0 14 7 11','#8a523a',.67);break;
    case 'pikachu':
      M(()=>{P('M5 -10 Q10 -24 25 -25 Q22 -12 12 -5Z',gold);P('M15 -21 Q21 -25 25 -25 L21 -15Z',K)});
      P('M-14 -7 Q-11 -17 0 -16 Q14 -17 15 -5 L18 6 Q16 16 0 16 Q-16 16 -18 6Z',G('#ffef5c','#efa516'));
      M(()=>{E(8,1,3.38,4,'#291d25');D(7.1,-.35,1.22,W);E(12.4,8,3.8,3.47,'#ee3225','#c74814',.62);L('M0 8 Q3 11 5 8',K,1.08)});
      P('M-1.6 5 H1.6 L0 6Z',K);P('M-3 9 Q0 10 3 9 Q1 15 -1 13Z','#d45254',K,.7);break;
    case 'lucario':{
      const mega=q.nvMega>0;
      M(()=>{P('M6 -9 L14 -26 L18 -6 L12 1Z',blue);P('M10 -8 L14 -21 L15 -7Z',K);
        P('M10 -3 Q24 0 20 17 L14 12 L12 3Z',dark);if(mega)P('M13 8 L21 14 L20 19 L14 14Z',red)});
      face('#489af4','#16458f');
      M(()=>{P('M0 -8 L5 -3 L14 -6 L17 2 L12 9 L5 10 L0 6Z',dark);P('M2 3 L12 -1 L9 5 L4 6Z',W,K,.77);E(6.5,3,1.73,2.6,'#ef312a',K,.44);D(6.5,3,1,K);D(6,2,.56,W)});
      P('M-3 1 L0 -12 L3 1 L8 11 L0 17 L-8 11Z',blue);E(0,11,6.6,4.95,dark);P('M-4 9 Q0 7 4 9 L0 12Z',K);L('M-2 9 H1',W,.69);
      if(mega)P('M-9 -10 L0 -20 L9 -10 L0 -14Z',K);break}
    case 'mewtwo':
      P('M-14 1 L-16 -20 Q-14 -24 -11 -19 L-7 -14 Q0 -16 7 -14 L11 -19 Q15 -24 16 -20 L14 0 Q16 10 5 14 L0 17 L-6 14 Q-16 10 -14 1Z',G('#fcfafe','#a69bce'));
      hi('M-12 -14 L-11 -9 Q-5 -12 1 -12',W,1.5);
      M(()=>{P('M2 4 Q7 -1 12 -1 L10 7 L5 8Z',W);E(7,4.1,2.18,3.44,'#8641d7',K,.66);E(6.7,4,1,2.72,K,null);D(6,2.9,.76,W);L('M1 3 Q6 -1 12 -3','#675683',1.57);L('M2 10 L3 9','#736389',.74)});
      L('M-3 12 Q1 13 4 11',K,.88);break;
    case 'knuckles':{   // misma cara que Sonic: hocico claro, ojos juntos y enfadados; las rastas gruesas caen hacia los lados
      const rasta=(d,h)=>{P(d,G('#ee3a34','#98101f'),K,1.35);if(h)hi(h,'#ff9a88',1.3)};
      M(()=>{
        rasta('M1 -15 Q13 -23 23 -15.6 Q28.6 -10 26 -4 Q23 -2.6 20.6 -6 Q16 -11.6 7 -9Z','M10 -15.6 Q18 -16.6 23.4 -9.6');
        rasta('M8 -11 Q23.6 -8 27.4 5 Q28.6 11.6 24 12.4 Q19 3.6 9 0Z','M15.6 -5.6 Q22 -1.6 24.6 6');
        rasta('M9 -3 Q20.4 3 20.6 15 Q19.4 21 14.4 18.2 Q14.6 11 8 8Z','M14.4 3.4 Q18 8 17.8 14.4')
      });
      face('#ff4a3e','#b30d24');hi('M-11 -7.6 Q-6 -14 2.6 -13.4','#ffb0a0',1.6);
      E(0,10,11.8,6.4,'#ffcf9c',K,1);
      ctx.save();ctx.translate(0,-2.2);{
        M(()=>{P('M0 5.6 Q5 -7 13.4 -4 Q17.4 9.6 2 9.2Z',W,K,.9);E(5.8,3.8,2.5,4.2,'#7b35c8',K,.6);E(5.6,4.2,1.15,2.8,K,null);D(4.8,2.1,.9,W);
          P('M-.4 4.4 L-.4 -3.4 L14 -10 L15.4 -3.4 Q8 -4.4 0 4.4Z','#ff4a3e',null);L('M0 4.4 Q8 -4.4 15.2 -3.6',K,1.6)});
        E(0,9,3.1,2.1,K);D(-1,8.3,.7,W)
      }ctx.restore();
      L('M-3.4 12.6 Q3 10.6 8 11.6',K,1.35);P('M5 11.4 L7.6 11.4 L6.6 13.6Z',W,K,.6);break}
    case 'tails':
      M(()=>{P('M4 -11 L19 -22 L17 -2Z',gold);P('M8 -10 L17 -18 L14 -4Z','#fff2dd',K,.57)});
      face('#ffce49','#f5940b');
      P('M-12 -9 L-19 -14 L-9 -14 L-13 -21 L-4 -17 L-6 -22 Q5 -21 8 -13',gold);
      M(()=>{furEye('#238eed',5.7,2);P('M0 9 L9 6 L20 3 L16 8 L21 9 L14 11 L16 15 L8 14 L0 17Z',W,K,.78)});
      E(0,7,3.2,2.16,K);D(-1,6,.68,W);L('M-2 12 Q1 14 5 11',K,1.05);break;
    case 'spyro':
      M(()=>{P('M5 -9 Q9 -21 21 -24 L13 -5Z',gold);L('M10 -17 L16 -14 M13 -20 L17 -18','#925317',.96);P('M10 -5 L21 -11 L17 4 L12 6Z','#8939c6')});
      face('#be65ff','#6623af');P('M-6 -8 L-9 -18 L-4 -15 L0 -24 L4 -15 L9 -18 L6 -8 L0 -5Z',G('#ffb324','#dc480f'));
      M(()=>{furEye('#663099',6,-.6);L('M1 -5 L10 -8','#633088',2)});
      P('M-11 7 Q-12 2 -6 4 Q0 0 7 4 Q14 3 12 11 Q5 19 -6 15Z',G('#c37beb','#8944ca'));
      M(()=>E(4,7,1.31,1.8,'#472264',null));L('M-5 12 Q2 15 8 10',K,1.2);break;
    case 'ratchet':
      M(()=>{P('M7 -10 Q14 -18 29 -21 L22 -2 L12 7Z',gold);P('M12 -6 L26 -17 L20 -3 L14 2Z','#e88154',K,.73);L('M15 -13 L19 -9 M20 -16 L23 -13 M17 0 L21 2','#804721',2.16)});
      face('#ffde56','#e6951c');M(()=>{eye('#51ad43',true);P('M0 -14 Q14 -21 17 -5 L13 2 L8 -4 L0 -2Z',oak);P('M1 -12 L11 -14 L14 -8 L9 -6 L2 -6Z',dark);L('M4 -9 L10 -10',Y,1.28)});
      P('M-13 8 L-7 6 L0 8 L7 6 L13 9 L7 15 L0 17 L-9 14Z','#ffdf99',null);P('M-4 7 H4 L0 10Z','#583027');L('M-4 12 Q0 15 6 11',K,1.18);break;
    case 'jefemaestro':{
      const armor=G('#87994e','#293a21');
      P('M-15 -11 L-8 -17 H8 L15 -11 L18 3 L14 12 L7 13 L5 17 H-5 L-7 13 L-14 12 L-18 3Z',armor);
      P('M-15 -6 L-9 -10 L0 -7 L9 -10 L15 -6 L13 5 L6 7 L3 10 H-3 L-6 7 L-13 5Z',K);
      P('M-13 -5 L-8 -7 L0 -5 L8 -7 L13 -5 L10 3 L4 5 L2 8 H-2 L-5 5 L-11 3Z',G('#fff27b','#b4500d'));
      hi('M-10 -3 L-7 -4 L0 -2 L9 -4','#fff4bd',1.48);
      M(()=>{P('M1 -16 L9 -15 L12 -10 L5 -11 L2 -8Z',armor);P('M7 6 L14 2 L15 9 L9 12 L6 9Z',armor);
        L('M10 7 L13 6 M10 9 L13 8',K,.95);L('M14 -9 L16 -5',q.nvSpartan>0?'#64eeff':'#bccb99',1.7)});
      P('M-6 13 L-3 9 H3 L6 13 L4 17 H-4Z',dark);L('M-3 12 H3 M-3 14 H3','#90a380',.89);break}
    case 'lara':
      E(4,-17,6.5,5,oak);face('#ffd8a4','#be7549');M(()=>{eye('#804321',true,true);L('M3 0 L10 -2','#6e3826',1.24);D(15,8,1.5,'#87d8cf',K,.53)});
      P('M-14 10 Q-22 -8 -9 -15 Q2 -20 9 -15 Q20 -13 16 5 L11 -3 L12 7 L6 -6 L1 -10 Q-4 -1 -12 0 L-11 7Z',oak);
      hi('M-14 -4 Q-12 -12 -3 -13 M4 -13 L12 -7','#e1955f');lips();break;
    case 'geralt':
      M(()=>P('M0 -17 Q17 -20 19 -5 L15 14 L10 5 L0 2Z',ice));
      face('#f0c3a0','#a26956');M(()=>{eye('#e2a72b');L('M1 2 L12 -1','#e6e2d9',2.2);L('M5 8 L11 7','#8d5446',.81)});
      P('M-15 8 Q-21 -12 -7 -16 L-9 -20 L0 -17 L7 -20 Q19 -14 16 5 L12 -2 L11 -7 L4 -6 L0 -3 L-9 -8Z',ice);
      M(()=>{hi('M4 -10 L9 -15 M9 -10 L13 -12',W);L('M7 10 L10 8','#85523f',.68)});
      P('M-14 4 L-8 10 L0 8 L8 10 L14 4 L11 13 L6 15 L0 18 L-6 15 L-11 13Z',G('#e8e3de','#747683'));
      L('M-5 12 H5',K,1);L('M10 -7 L8 1 L7 7 L4 12 M6 2 L10 0','#a03b34',1.15);break;
    case 'dante':
      M(()=>P('M5 -15 L17 -8 L18 14 L11 11 L7 16 L0 4Z',ice));face();
      M(()=>{eye('#428bb2');L('M3 1 L11 -2','#725e5a',1.35);L('M5 13 L6 12 M8 12 L9 11','#a27563',.68)});
      P('M-14 10 Q-25 -9 -8 -16 L-12 -19 L0 -17 Q15 -21 17 -6 L20 -6 L15 10 L11 0 L9 3 L7 -4 L3 2 L2 -6 L-4 6 L-4 -3 L-11 2 L-10 -4Z',ice);
      hi('M-13 -5 L-6 -13 M-5 -5 L1 -14 M5 -13 L11 -8',W,1.3);L('M-5 11 Q1 13 6 9',K,1.12);break;
    case 'cloud':
      face();M(()=>{eye('#26c6d8');L('M2 2 L11 -1','#a47032',1.27);D(15,7,1.44,ice,K,.58)});
      P('M-15 9 L-17 -2 L-23 -4 L-16 -8 L-23 -16 L-11 -14 L-14 -24 L-6 -19 L-2 -30 L4 -20 L16 -25 L12 -16 L24 -16 L16 -10 L21 -5 L14 -3 L12 7 L9 -4 L4 2 L4 -6 L-2 3 L-4 -6 L-9 2 L-12 -3Z',gold);
      P('M-10 -11 L-4 -18 L-1 -26 L2 -16 L-4 -8 L-4 -1Z','#fff190',null);
      hi('M-13 -8 L-19 -14 M4 -14 L11 -21 M9 -10 L19 -14 M-9 -15 L-12 -21','#ffface',1.22);calm();break;
    case 'sefirot':
      M(()=>P('M0 -16 Q19 -20 18 -4 L22 23 L14 17 L12 21 L7 9Z',ice));face('#ffeed8','#d8af9e');
      M(()=>{eye('#43d8b3');L('M6.6 3.5 V6.5 M2 2 L10 0',K,.79);
        P('M0 -16 Q14 -20 19 -10 L15 -7 L20 17 L14 12 L9 -5 L5 -9 L3 2 L0 -7Z',ice);
        hi('M3 -13 Q13 -16 15 -10 M11 -7 L16 8',W,1.46)});L('M-4 11 Q0 13 5 10',K,.96);break;
    case 'chunli':
      M(()=>{P('M10 -10 Q24 -13 21 3 L25 13 L20 10 L18 16 L16 -5Z',ice);D(14,-11,7.88,ice,K,1.12);E(15,-11,6.27,5.55,W,'#acb8d3',.76);L('M11 -14 L18 -8',Y,1.21)});
      face();M(()=>{eye('#7f4727',true,true);D(15,7,2.15,Y,K,.69);
        P('M0 -17 Q15 -19 16 -4 L14 9 L11 -2 L7 1 L8 -5 L3 -1 L0 -4',dark);hi('M3 -13 Q10 -12 12 -7','#838eab')});
      P('M-5 -9 L2 -13 L3 -6 L-3 1Z','#222738',null);lips();break;
    case 'raiden':
      M(()=>P('M5 -9 L16 -2 L17 16 L8 13 L4 6Z',ice));face('#e9b888','#8b5134');
      M(()=>{P('M1 5 L12 3 L9 8 L4 8Z','#eaffff','#76dfff',1.18);L('M2 3 L10 0',K,1.35);L('M11 5 L13 10','#673833',.8)});calm();
      P('M-25 3 L-3 -21 H3 L25 3 Q0 -2 -25 3Z',G('#fce49c','#895425'));
      M(()=>{L('M1 -19 L7 -2 M3 -17 L16 0 M1 -13 L12 -2','#9f6124',.85);L('M4 -14 L20 0','#f9d880',1.04)});
      L('M-25 3 Q0 -2 25 3',K,2.36);L('M-22 2 Q0 -2 22 2',Y,.87);break;
    case 'ezio':
      P('M-18 15 Q-22 -9 0 -22 Q22 -9 18 15 L10 12 L0 18 L-10 12Z',ice);
      P('M-13 7 L-9 -3 L0 -7 L9 -3 L13 7 L8 14 L0 17 L-8 14Z',G('#241822','#f3ab76'));
      M(()=>{L('M3 6 L9 5',K,1.58);P('M0 -20 Q14 -13 17 2 L15 12 L11 1 L0 6 L0 -3',ice);hi('M2 -15 Q12 -8 14 -2',W,1.4);L('M5 12 L7 13 M8 10 L10 11','#613935',.85)});
      P('M-8 -4 L0 -14 L8 -4 L0 6Z',W,null);L('M-10 0 L0 6 L10 0','#8694a8',.8);M(()=>{L('M3 6 L9 5',K,1.55);D(6,5.6,.68,'#edc399')});calm();break;
    case 'yorha':
      P('M-18 13 Q-23 -17 0 -18 Q22 -18 19 14 L11 13 L7 17 L0 13 L-9 16Z',ice);face('#ffe9da','#dba594');
      P('M-15 -1 Q0 -5 15 -1 L14 7 L6 9 L0 7 L-6 9 L-14 7Z',dark);
      L('M-11 1 Q0 0 10 1','#6b6c81',.71);D(-6,12,.76,K);lips('#ac6969');
      P('M-15 16 Q-24 -13 -6 -17 Q14 -22 18 -6 L17 14 L11 17 L12 5 L9 6 L10 -1 L4 4 L4 0 L-2 5 L0 -2 L-9 3 L-11 -1 L-11 11Z',ice);
      L('M-16 -5 Q-6 -22 14 -12',K,2.18);hi('M-12 -4 L-7 -9 M-4 -3 L1 -10 M4 -3 L9 -8',W,1.22);break;
    case 'jett':
      E(5,-16,9,7.8,ice);P('M0 -19 Q12 -30 20 -18 L13 -19 L17 -14 L7 -11Z',ice);L('M-3 -17 L10 -12','#277d98',2.43);
      face('#ffe5c7','#d19172');M(()=>{eye('#567f94',false,true);L('M3 1 L10 -2','#6d5351',1.09)});
      P('M-13 12 Q-24 -5 -11 -14 Q1 -21 14 -11 L18 -13 L16 -6 L18 -1 L14 8 L10 -2 L9 2 L6 -7 Q0 1 -10 2 L-5 -4 L-12 1Z',G('#ffffff','#9ac1da'));
      hi('M-13 -4 Q-8 -12 2 -13 M-6 -3 L3 -10 M9 -9 L13 -4',W,1.28);
      P('M-14 9 Q0 16 14 9 L11 16 Q0 21 -12 15Z','#247a98');L('M-8 13 Q0 16 9 12','#66edff',1.14);break
    }
  }
  function body4(o,t,rc,c){
    const {tr:P,ln:L,el:E,ball:D,pair:M,grad:G,at,ink:K,white:W,gold:Y}=X;
    const id=c.id,q=o.pl||{},is=(...a)=>a.includes(id),[main,trim]=palette4[id],walk=o.moving?Math.sin(t*13):0;
    const steel=G('#8299b6','#f5fbff'),dark=G('#50536b','#090c18'),cloth=G(main,'#161b32'),flesh=G('#ffdeb0','#cf835c'),red=G('#fe473c','#940e2d'),gold=G('#fff295','#d48212'),oak=G('#bb7337','#542322'),cyan='#5cf2ff';
    const bar=(d,v,w)=>{L(d,K,w+2);L(d,v,w)};
    const fury=is('bowser')&&q.nvFury>0,mega=is('lucario')&&q.nvMega>0;
    const big=is('bowser','dk','jefemaestro'),small=is('pikachu','tails','mewtwo','spyro');
    if(o.noShadow&&!o.big&&o.roll===undefined)ctx.scale(is('sefirot','cloud')?.77:.85,is('sefirot','cloud')?.77:.85);
    if(fury)ctx.scale(1.09,1.09);
    if(is('pikachu'))at(-4,-6,1,walk*.11,()=>{
      P('M-3 -2 L-9 -9 L-5 -14 L-18 -14 L-13 -21 L-24 -20 L-25 -9 L-15 -11 L-19 -6 L-8 -8 L-10 -3 L-5 0Z',gold);
      P('M-9 -8 L-5 -10 L-3 -5 L-1 -2 L-6 0 L-11 -4Z','#9a4c26',null)
    });
    if(is('mewtwo','lucario','spyro','ratchet')){
      const tail=is('mewtwo')?'#9957cb':is('lucario')?'#2261bd':is('ratchet')?'#dc9d38':'#9541d1';
      at(0,-6,1,.11*Math.sin(t*5),()=>{
        bar('M-3 1 C-21 -23 -33 -7 -25 7',tail,is('mewtwo')?6:3.37);
        if(is('mewtwo')){E(-24,7,5.3,8.5,G('#ce94fb','#8036b8'),K,1.14,-.38);L('M-27 4 L-26 8','#e5b7ff',1.33);bar('M-2 -5 Q-17 -25 -15 -3','#d7b6e5',3.3)}
        if(is('spyro'))P('M-28 3 L-21 7 L-23 13 L-29 10Z',gold);
        if(is('lucario'))P('M-23 -7 Q-36 0 -21 16 L-22 8 L-19 10 L-21 3Z',cloth);
        if(is('ratchet'))L('M-26 -5 L-23 -3 M-28 0 L-25 0 M-27 5 L-24 4','#713329',1.97)
      })
    }
    if(is('lara','geralt'))at(0,-8,1,.23*walk,()=>{
      for(let j=0;j<5;j++)E((j%2?1:-1)+.26*j,-4*j,4.4-j*.42,4.7,is('lara')?oak:steel,K,.92,j%2?.54:-.54);
      L('M-3 -15 L4 -15','#372639',1.62)
    });
    if(is('geralt')){bar('M-19 -19 L9 10','#774732',4);bar('M-22 -22 L-16 -16',dark,2.7);bar('M-21 -12 L-12 -21',q.nvSilver>0?steel:Y,1.5)}
    if(is('sefirot'))at(-6,-4,1,.07*Math.sin(t*3),()=>{
      P('M1 3 Q-4 -21 -33 -24 L-24 -16 L-32 -18 L-24 -10 L-31 -11 L-22 -3 L-28 -4 Q-14 8 1 7Z',dark);
      L('M-3 -4 Q-10 -16 -28 -21 M-9 -6 L-24 -13 M-10 -3 L-23 -7 M-6 2 L-20 -1','#737591',.88)
    });
    if(is('bowser')){
      E(0,-5,20,18.3,fury?dark:'#287638',W,2.35);
      for(let j=-2;j<=2;j++)at(0,-5,1,j*.61,()=>{
        P('M-5 -16 L0 -19 L5 -16 L5 -9 L0 -6 L-5 -9Z',fury?'#391b28':'#47983e',K,.85);
        E(0,-14,3.8,3.1,fury?red:'#ef9d22');P('M-3 -14 L0 -22 L3 -14Z',fury?gold:steel)
      })
    }
    espalda(id,o,t);
    M(s=>{
      if(walk)E(small?6:8,-10+s*walk*2.35,5,6.6,is('dk')?oak:is('bowser')?gold:is('tails','knuckles')?red:cloth,K,1.28);
      if(is('tails'))at(1,-6,1,.24+s*.12*walk,()=>{
        P('M0 5 Q-4 -21 19 -33 Q15 -21 22 -14 Q24 2 0 5Z',gold);
        P('M5 -21 L12 -17 L13 -22 L22 -14 Q15 -21 19 -33Z',W,K,.72);
        L('M6 -8 L10 -12','#ffdd75',1.2)
      });
      if(is('spyro'))at(7,-4,1,.11*Math.sin(t*7),()=>{
        P('M1 8 Q0 -11 11 -19 L24 -4 Q15 -8 16 1 Q8 -2 9 6Z',G('#ffda34','#df4a17'));
        bar('M1 7 L9 -13 L11 -19 L23 -4','#713cb2',2);
        L('M10 -15 L15 -1 M9 -12 L9 5','#8632ac',1.2);P('M9 -17 L10 -23 L13 -17Z',gold)
      });
      if(mega)for(let j=0;j<2;j++)at(6,-6,1,.27+j*.5,()=>{
        P('M-3 0 Q-6 -15 2 -24 L5 -18 L3 -9 L5 -4Z',dark);
        P('M-3 -15 L2 -24 L5 -18 L2 -12 L1 -16Z',red,null)
      });
    });
    if(!Equipo.torax())E(0,0,big?19:small?13:16,14.7,is('dk')?oak:is('bowser')?fury?dark:gold:is('mewtwo')?'#e7dafa':cloth,K,1.35);
    if(is('dk')){
      P('M-5 9 H5 L3 15 L7 23 L0 28 L-7 23 L-3 15Z',red);
      L('M-4 18 V23 Q0 23 -1 20 Q-1 18 -4 18 M1 18 V23 M4 18 L1 21 L4 23',Y,1.25)
    }
    if(is('knuckles','tails','lucario','spyro','ezio','geralt','chunli','raiden','jett','yorha')){
      bar('M-11 8 Q0 19 11 8',is('knuckles','tails','yorha')?W:is('ezio')?red:is('jett')?cyan:is('geralt')?steel:is('raiden')?'#244ba8':Y,3.5);
      if(is('geralt'))P('M-5 12 L-2 14 L0 13 L2 14 L5 12 L3 17 L0 20 L-3 17Z',steel);
      if(is('lucario'))P('M-3 13 L0 20 L3 13Z',steel);
      if(is('ezio'))P('M-4 16 L0 11 L4 16 L2 18 L0 14 L-2 18Z',steel)
    }
    if(is('jett')&&q.nvBlades>0)for(let j=-((q.jtK||0)-1)/2;j<=(q.jtK-1)/2;j++)at(0,0,1,j*.69,()=>{P('M0 -31 L3 -23 L0 -19 L-3 -23Z',steel);L('M0 -27 V-20',cyan,1.26);D(0,-18,1.5,null,W,.84)});
    function gear(s){
      if(is('knuckles')){M(()=>P('M.6 1 L3.4 10.4 L6 1Z',W,K,1));return}
      if(is('bowser','dk','chunli')){
        if(!is('dk')){P('M-6 -7 H6 L7 -1 L-6 0Z',dark);
          if(is('bowser','chunli'))for(let j=-1;j<2;j++)at(j*4,-4,1,j*.7,()=>P('M-2 0 L0 -5 L2 0Z',steel))}
        if(is('bowser'))for(const j of [-1,0,1])at(j*3.4,4,1,-j*.2,()=>P('M-2 0 L0 7 L2 0Z',W));
        if(is('dk')){L('M-2 1 L-2 6 M1 1 L1 6 M4 1 L4 5','#8b4b2a',.91);E(-4,0,2.8,4.1,flesh)}
        return
      }
      if(is('lucario')){P('M-3 0 L1 7 L3 -1Z',steel);if(mega)D(0,-5,3.72,red)}
      if(is('lara')){P('M-2 -2 H2 L3 12 H-2Z',dark);L('M0 3 V11',steel,1.72);L('M-2 10 H3',K,1.13)}
      if(is('ezio')){P('M-4 -7 H4 L3 3 H-3Z',oak);L('M-4 -6 H4 M-3 -1 H3',Y,1.24);P('M-1 -4 H1 L2 5 L0 16 L-2 5Z',steel);L('M0 2 V11',W,.69)}
      if(s<0)return;
      if(is('ratchet')){
        bar('M0 -8 V12','#606e87',3.31);L('M-2 -6 H2 M-2 -3 H2 M-2 0 H2',Y,1.12);
        P('M-3 8 L-8 12 L-7 19 L-3 22 L-3 15 L0 13 L4 15 L4 22 L8 17 L7 11 L3 8Z',steel);
        P('M-3 8 L0 6 L3 8 L0 12Z',dark);D(0,9,1.46,cyan);L('M-6 13 L-5 17 M5 12 L6 16',W,.93)
      }
      if(is('jefemaestro')){
        P('M-4 -12 L3 -11 L6 -6 L5 12 L2 14 H-3 L-5 7Z',dark);
        P('M-2 -8 H3 L4 9 H-2Z',steel);P('M-3 11 H2 V20 H-2Z',dark);L('M-2 18 H2 M-1 5 H4 M-1 7 H4',K,1.36);
        P('M-2 -5 H3 V2 H-2Z',K);L('M-1 -3 H2 M-1 -1 H2',cyan,1.11)
      }
      if(is('jett')&&q.armaFuera)return;
      if(is('jett')){D(0,-4,2,null,cyan,1.4);bar('M0 -2 V4',dark,2);P('M0 3 L4 7 L0 18 L-4 7Z',steel);L('M0 5 V14',cyan,1.1)}
      if(!is('geralt','cloud','dante','sefirot','yorha'))return;
      bar('M0 -7 V6',is('cloud','dante')?'#8f292b':K,2.73);L('M-1 -5 L1 -4 M-1 -2 L1 -1 M-1 1 L1 2',W,.86);
      if(is('cloud')){
        P('M-6 5 H6 V23 L-6 31Z',steel);P('M-6 5 H3 V24 L-6 30Z',dark,null);L('M5 6 V22 L-4 29',W,1.2);
        for(let y of [10,14])D(-1,y,1.45,q.nvLimit>=100?cyan:K,steel,.48);
        P('M-7 3 H7 V6 H-7Z',gold)
      }else if(is('dante')){
        P('M-3 6 L-2 24 L0 29 L2 24 L3 6Z',steel);L('M0 9 V24','#4f5c6e',1.23);
        P('M-8 1 L-3 4 L0 1 L3 4 L8 1 L5 7 L2 6 L0 11 L-2 6 L-5 7Z',dark);D(0,5,2.5,steel);D(1,5,.65,K);D(-1,5,.65,K)
      }else if(is('geralt')){
        P('M-1.95 5 H1.95 V23 L0 29 L-1.95 23Z',q.nvSilver>0?'#d9faff':steel);L('M0 7 V24',W,.84);
        bar(q.nvSilver>0?'M-6 8 L0 4 L6 8':'M-6 4 H6',q.nvSilver>0?steel:'#be9062',1.36);D(0,-7,2,steel)
      }else{
        P(is('sefirot')?'M-1.3 5 H1.3 Q1 26 6 36 Q-1 32 -1.3 5Z':'M-2 5 H2 L3 23 L0 28Z',steel);
        L(is('sefirot')?'M.5 6 Q1 26 5 34':'M1 6 L2 23',W,.85);
        E(0,5,4.77,1.6,is('yorha')?dark:gold);
        if(is('yorha')){L('M0 -6 Q9 -11 5 -19',W,1.66);D(0,5,1.24,Y)}
      }
    }
    const encima=is('bowser','dk','chunli','mewtwo','lucario');
    const mano=s=>{const h=KitVistas.pose(q,id,s);return {h,mx:h?.x??((big?17:small?12.5:15)+3.6),my:h?.y??((small?10.5:12.4)+s*walk*2.4+rc*2),k:h?.k??1,a:h?.a??((is('lara','jefemaestro')?-.1:is('sefirot')?-.37:-.23)-rc*.28)}};
    const lleva=s=>is('lara','ezio')||s>0&&(is('ratchet','jefemaestro','geralt','cloud','dante','sefirot','yorha')||is('jett')&&!q.armaFuera);
    M(s=>{if(encima)return;const {mx,my,k,a}=mano(s);at(mx,my,k,a,()=>{ctx.translate(0,is('lara')?5:is('jefemaestro')?6:is('jett')?4.6:is('ezio')?3:is('ratchet')?1:is('cloud')?3.4:2.4);gear(s)})});
    M(s=>{
      const x=big?17:small?12.5:15;
      const arm=is('dk')?oak:is('bowser')?fury?dark:gold:is('pikachu','tails','ratchet')?gold:is('mewtwo')?'#c9b8e4':is('lara','jett','cloud')?flesh:is('ezio','raiden')?W:is('spyro')?'#953ed4':cloth;
      if(!Equipo.tiene())E(x,-1,big?7.53:5.76,8.5,arm,K,1.46,-.27);
      if(is('sefirot')||is('cloud')&&s<0||is('jefemaestro')||is('geralt')){
        P('M10 -8 L18 -10 L23 -6 L22 4 L14 5Z',is('sefirot')?steel:is('jefemaestro')?G('#92a64e','#394927'):dark);
        L('M13 -6 L18 -7 L21 -4',is('jefemaestro')&&q.nvSpartan>0?cyan:W,1.12);
        if(is('cloud')){P('M18 -6 L24 -10 L21 -3Z M20 -1 L27 -2 L21 2Z',steel)}
        else{D(18,1,1.4,steel);L('M15 -2 L19 -3',K,.8)}
      }
      if(is('lara')){bar('M12 -7 L17 4',oak,2.77);L('M14 -2 L17 -3',Y,1.44)}
      if(is('chunli')){E(15,-3,6.65,7,cloth);L('M11 0 Q16 5 21 1',Y,1.86)}
      if(is('raiden'))L('M13 -6 L18 2','#245a9c',2.52);
      if(is('jett'))P('M10 -6 L18 -10 L20 0 L13 3Z','#279bae');
      if(is('dante')){P('M11 -7 L20 -10 L15 5Z',red);D(16,-4,1.12,steel)}
      if(is('yorha')){E(16,-3,6,6.5,dark);L('M12 1 L17 3 L21 1',W,1)}
      const {h:h0,mx,my}=mano(s),h=lleva(s)&&h0?{...h0,o:0,d:0}:h0;
      Estilo.brazo(x-.4,0,mx,my-1,big?10.4:small?6.2:7.6,arm,is('geralt','cloud','jefemaestro')?steel:is('dante')?dark:null);
      at(mx,my,h?.k??1,h?.a??((is('lara','jefemaestro')?-.1:is('sefirot')?-.37:-.23)-rc*.28),()=>{
        const glove=is('dk','chunli','raiden')?flesh:is('knuckles','tails')?W:is('pikachu','ratchet')?gold:is('bowser','mewtwo','spyro')?arm:dark;
        Estilo.puno(glove,big?7.4:is('knuckles')?7:small?4.4:5.2);Posturas.remate(h,s,glove,big?6.4:4.9);
        if(encima)gear(s)
      })
    });
    const hy=is('bowser')?4:is('ratchet')?1.6:-2;
    at(0,hy+rc*.68,is('bowser','dk','jefemaestro')?.91:is('ratchet','raiden')?.76:.85,Math.PI/2,()=>Estilo.cabeza(c.id,()=>Retratos.head({c,o,t,r:16})));
    if(is('ratchet'))at(0,-13,.75,0,()=>{
      bar('M0 -6 V-12',steel,1.37);D(0,-13,2.5,red);
      P('M-9 -6 L-5 -9 H5 L9 -6 V5 L5 8 H-5 L-9 5Z',steel);M(()=>{D(4,-1,3.18,'#8ff641',K,.94);D(3,-2,.94,W,null);E(9,0,1.47,3,dark)});
      L('M-4 4 Q0 6 4 4',K,1.14)
    })
  }
  const palette4={};
  palette4.bowser=['#15803d','#f97316'];
  F('bowser', 'beast claw 15803d f97316', { tone: '#facc15', paw: '#ca8a04' }); F('bowser', null, {body:body4}); R('bowser',portrait4);
  palette4.dk=['#dc2626','#7c4a2d'];
  F('dk', 'ape fist dc2626 7c4a2d', { tone: '#7c4a2d', paw: '#5b3520' }); F('dk', null, {body:body4}); R('dk',portrait4);
  palette4.pikachu=['#facc15','#dc2626'];
  F('pikachu', 'tail spark facc15 dc2626', { tone: '#facc15', paw: '#facc15' }); F('pikachu', null, {body:body4}); R('pikachu',portrait4);
  palette4.lucario=['#3b82f6','#1e3a8a'];
  F('lucario', 'beast fist 3b82f6 1e3a8a', { tone: '#3b82f6', paw: '#111827' }); F('lucario', null, {body:body4}); R('lucario',portrait4);
  palette4.mewtwo=['#d8b4fe','#7e22ce'];
  F('mewtwo', 'tail psi d8b4fe 7e22ce', { tone: '#e9d5ff', paw: '#e9d5ff' }); F('mewtwo', null, {body:body4}); R('mewtwo',portrait4);
  palette4.knuckles=['#dc2626','#f8fafc'];
  F('knuckles', 'beast fist dc2626 f8fafc', { tone: '#dc2626', paw: '#f8fafc', mitt: true }); F('knuckles', null, {body:body4}); R('knuckles',portrait4);
  palette4.tails=['#f59e0b','#fff7ed'];
  F('tails', 'tail none f59e0b fff7ed', { tone: '#fbbf24', paw: '#f8fafc', mitt: true }); F('tails', null, {body:body4}); R('tails',portrait4);
  palette4.spyro=['#7e22ce','#facc15'];
  F('spyro', 'dragon fire 7e22ce facc15', { tone: '#a855f7', paw: '#7e22ce' }); F('spyro', null, {body:body4}); R('spyro',portrait4);
  palette4.ratchet=['#78350f','#94a3b8'];
  F('ratchet', 'vest axe 78350f 94a3b8', { tone: '#fbbf24', paw: '#fbbf24' }); F('ratchet', null, {body:body4}); R('ratchet',portrait4);
  palette4.jefemaestro=['#4d7c0f','#a3e635'];
  F('jefemaestro', 'mech rifle 4d7c0f a3e635'); F('jefemaestro', null, {body:body4}); R('jefemaestro',portrait4);
  palette4.lara=['#0f766e','#78350f'];
  F('lara', 'vest gun 0f766e 78350f'); F('lara', null, {body:body4}); R('lara',portrait4);
  palette4.geralt=['#1f2937','#94a3b8'];
  F('geralt', 'coat sword 1f2937 94a3b8'); F('geralt', null, {body:body4}); R('geralt',portrait4);
  palette4.dante=['#b91c1c','#111827'];
  F('dante', 'coat sword b91c1c 111827'); F('dante', null, {body:body4}); R('dante',portrait4);
  palette4.cloud=['#4c1d95','#94a3b8'];
  F('cloud', 'suit sword 4c1d95 94a3b8'); F('cloud', null, {body:body4}); R('cloud',portrait4);
  palette4.sefirot=['#111827','#94a3b8'];
  F('sefirot', 'coat sword 111827 94a3b8'); F('sefirot', null, {body:body4}); R('sefirot',portrait4);
  palette4.chunli=['#1d4ed8','#facc15'];
  F('chunli', 'gi fist 1d4ed8 facc15'); F('chunli', null, {body:body4}); R('chunli',portrait4);
  palette4.raiden=['#f8fafc','#1d4ed8'];
  F('raiden', 'robe spark f8fafc 1d4ed8'); F('raiden', null, {body:body4}); R('raiden',portrait4);
  palette4.ezio=['#f8fafc','#dc2626'];
  F('ezio', 'robe knife f8fafc dc2626'); F('ezio', null, {body:body4}); R('ezio',portrait4);
  palette4.yorha=['#111827','#f8fafc'];
  F('yorha', 'robe sword 111827 f8fafc'); F('yorha', null, {body:body4}); R('yorha',portrait4);
  palette4.jett=['#1e3a8a','#bae6fd'];
  F('jett', 'suit knife 1e3a8a bae6fd'); F('jett', null, {body:body4}); R('jett',portrait4);
  // Tanda 5. Las dos siluetas completas tambien se usan en el selector.
  function portrait5({id,q,o={},face,p:P,line:L,oval:E,dot:D,mirror:M,grad:G,K,W,Au:Y,grin}){
    const dark=G('#43475c','#090c18'),ice=G('#fff','#99aecb'),gold=G('#ffed75','#e99413'),red=G('#ff5241','#ac0923'),oak=G('#b96f3a','#542924'),blue=G('#64c9ff','#1854b6');
    const hi=(d,v='#94a4c0',w=.94)=>L(d,v,w);
    const lips=(v='#9d433a')=>L('M-3.5 11 Q0 12.5 3.8 10.6',v,1.35);
    const calm=()=>L('M-3 11 Q0 10.6 3.1 11',K,.96);
    function eye(f,big=false,lash=false){
      P(big?'M2 4 Q6 -1 12 3 Q10 10 5 8 Q3 7 2 4Z':'M2 4.5 L12 1.8 Q11 8 4 7Z',W,K,.74);
      E(6.6,big?5.2:4.85,big?2.74:1.9,big?3.04:2.08,f,K,.56);
      D(6.6,5.1,big?1.38:.97,K);D(5.8,4,big?.87:.65,W);
      L(big?'M2 4 Q6 -1 12 3':'M2 4.5 L12 1.8',K,1.32);
      if(lash)L('M10 3 L13 1 M9 2 L11 0',K,1.07)
    }
    switch(id){
    case 'leon':
      face('#ffdec2','#c78f6c');M(()=>{eye('#38719b');L('M2 2 L11 -1','#623d2b',1.45);L('M6 8 L10 7','#925f4e',.75)});
      P('M-15 8 Q-21 -10 -10 -15 Q-2 -20 5 -16 Q18 -16 17 2 L14 8 L11 -2 L10 2 L6 -5 L4 -11 Q2 -1 -9 7 L-5 -2 L-12 3 L-11 -3Z',G('#d5ad76','#765339'));
      hi('M-14 -4 Q-12 -13 -1 -14 M-9 -2 Q-1 -8 2 -13 M7 -13 Q13 -10 14 -5','#f6d79d',1.18);calm();break;
    case 'freddy':
      M(()=>{D(15,-10,5.8,oak,K,1.4);D(15,-10,3.3,'#4e2822',K,.77)});
      face('#b56d38','#65351e');
      P('M-8 -14 L-9 -22 Q0 -25 9 -22 L8 -14Z',dark);E(0,-14,12,2.4,K);L('M-7 -16 L7 -16','#635364',1.58);
      M(()=>{E(7,-1,5.44,6,K);E(7,-.5,4.14,4.46,W);D(6.5,0,3,'#448bec',K,.5);D(6.5,0,1.92,K);D(5.5,-1.2,.9,W);L('M3 -8 L11 -10',K,2.26)});
      P('M-12 8 H12 L9 14 Q0 18 -9 14Z',K);
      for(let j=-2;j<=2;j++)E(j*3.65,13-Math.abs(j)*.42,1.68,1.96,W,K,.47);
      M(()=>{E(5,7.8,7.1,4.9,'#d99654');D(6,7,.61,K);D(8,9,.62,K);D(4,9,.6,K)});
      E(0,5,4.6,2.74,K);hi('M-2 4 H1',W);break;
    case 'papyrus':
      P('M-11 5 Q-17 1 -15 -9 Q-13 -18 0 -18 Q15 -17 15 -7 Q16 3 11 5 L10 13 Q0 20 -10 13Z',ice);
      M(()=>{E(6.25,-2,4.27,5.8,K);E(6,-2,1.04,2.07,W,null);L('M1 -8 Q5 -12 11 -10',K,1.1)});
      P('M0 0 L-2 5 L0 4 L2 5Z',K);P('M-12 4 Q0 11 12 4 Q9 16 0 15 Q-9 16 -12 4Z',W,K,1.3);
      L('M0 8 V15 M-4 8 L-4 14 M4 8 L4 14 M-8 6 L-7 12 M8 6 L7 12',K,.91);break;
    case 'zagreus':
      face('#ffdbb0','#be7a5a');M(s=>{eye(s>0?'#62dc81':'#f42138');L('M1 2 L11 -1',K,1.55)});
      P('M-16 7 L-18 -6 L-21 -12 L-12 -11 L-15 -19 L-6 -15 L-1 -23 L3 -16 L14 -20 L11 -14 L20 -13 L15 -7 L19 -3 L14 7 L11 -3 L8 0 L5 -6 L0 2 L-3 -5 L-10 2 L-9 -4Z',dark);
      M(s=>{P('M15 1 L9 -4 L10 -10 L14 -5 L12 -14 L14 -19 L17 -10 L21 -16 L20 -9 L15 -5Z',s===1?red:gold);L('M14 0 L16 -10',Y,1)});hi('M-9 -6 L-5 -11 M0 -8 L5 -15');L('M-4 11 Q1 13 5 10',K,1);break;
    case 'marceline':
      P('M-18 20 Q-25 -5 -12 -15 Q1 -24 14 -14 Q22 -8 21 21 L13 14 L12 18 L5 11 L-10 14 L-14 19Z',dark);
      M(()=>P('M12 1 L21 -3 L15 6Z','#a0acc8'));face('#c5d5e8','#8596b2');
      M(()=>{E(7,4,1.55,2.36,K);L('M4 0 L10 -1',K,1.04)});
      P('M-15 13 Q-23 -6 -11 -15 Q9 -23 17 -8 L17 12 L12 0 L9 -6 Q2 -1 -10 0 L-7 -4 L-13 1Z',dark);
      hi('M-14 -5 Q-8 -14 2 -14 M-6 -5 L4 -10 M11 -10 L14 -5','#64728d');
      P('M-7 9 Q0 11 7 8 Q2 16 -5 12Z','#6e2644');M(()=>P('M2 10 L3 14 L5 9Z',W,K,.56));break;
    case 'patricio':{
      const roll=q.nvRoll>0,pink=G('#ffadb0','#f26d78');
      if(roll)face('#ffc2b6','#ee6674');
      else P('M-7 -7 Q-4 -25 2 -24 Q5 -23 7 -8 Q14 -6 15 3 Q15 14 0 16 Q-15 14 -15 3Z',pink);
      M(()=>{E(3.4,-3,3.66,5.33,W,K,.78);D(2.86,-2.36,1.28,K);L('M1 -9 L6 -10 M2 -10 L5 -9',K,.99);
        D(10,4,.85,'#d64462');D(8,7,.58,'#d64462')});
      P('M-7 2 Q0 6 8 1 Q5 11 -4 7Z','#772943');P('M-3 7 Q0 4 4 7 Q0 10 -3 7Z','#ff98aa',null);
      L('M-1 10 Q0 12 1 10','#b63d53',.82);
      P('M-14 9 Q0 15 14 9 L14 16 Q0 22 -14 16Z',G('#d9ff4f','#8fc934'));
      M(()=>{P('M6 17 Q0 17 4 14 Q4 11 7 14 Q11 12 10 16 L8 16 L8 18Z','#8242af',null)});
      break}
    case 'homer':
      face('#fff36a','#f7ba18');L('M-10 -12 C-9 -22 3 -23 6 -13 M-5 -14 Q3 -25 11 -12 M-16 1 L-14 -4 L-12 1 L-10 -3',K,.9);
      M(()=>{D(15,5,2.73,Y,K,.87);D(6.3,1,6.51,W,K,.9);D(5.45,1.5,1.26,K)});
      E(1,10.36,11.1,6.83,'#d5a674');P('M-3 5 Q4 3 6 6 Q7 9 -3 8',Y,K,.84);L('M-7 11 Q2 15 10 10 L11 11',K,1.07);break;
    case 'shrek':
      M(()=>{P('M10 -6 L19 -13 L22 -9 L14 -1Z','#8eb838');E(20,-11,3.2,5.46,'#bad251',K,.92,-.59);E(21,-12,1.67,3.67,'#587023',null,1,-.59)});
      face('#cbe555','#6b9128');
      M(()=>{E(6.45,.8,4.58,3.78,W,K,.8);D(6,1,2.62,'#925029',K,.45);D(6,1,1.54,K);D(5.46,.13,.68,W);L('M2 -3 Q7 -7 12 -5','#453324',2.24)});
      E(0,5,6.34,3.24,'#a2bf40','#70822a',.67);M(()=>E(3.44,5.72,1.36,.74,'#56631d',null));
      P('M-9 9 Q1 12 10 8 Q4 16 -5 13Z',W,K,.9);L('M-6 10 Q2 12 8 10','#b28c64',.57);break;
    case 'po':
      M(()=>D(13,-11,6,dark,K,1.27));E(0,1,17.1,15.8,G('#fffef6','#d1c8b9'),K,1.41);
      M(()=>{E(7,1,5.24,7.12,dark,K,.77,-.49);D(6,1,3.4,W,K,.76);D(5.8,1,2.33,'#58a35b',K,.48);D(5.8,1,1.43,K);D(5,.25,.68,W);L('M2 -4 L10 -7',K,1.45)});
      E(0,9,9.3,6.32,'#fff6df',null);P('M-5 5 Q0 3 5 5 Q3 9 0 9 Q-3 9 -5 5Z',K);hi('M-3 5 H0','#9b9ba0');L('M0 9 V11 Q3 13 6 10 M0 11 Q-3 13 -6 10',K,1.06);break;
    case 'stitch':
      M(()=>{P('M9 -6 Q16 -15 29 -21 L26 -10 L22 -9 L25 -7 Q24 4 12 8Z',blue);P('M14 0 Q16 -9 27 -18 L23 -11 L20 -8 L22 -5 Q21 0 13 5Z','#e989b2',null);
        if(q.nvMad>0){L('M6 -11 Q9 -21 16 -22',K,2.1);D(16,-22,2.13,blue,K,.84)}});
      P('M-18 5 Q-17 -11 -6 -12 L-8 -17 L-1 -13 L3 -18 L5 -13 Q17 -13 18 5 Q17 16 0 16 Q-16 16 -18 5Z',blue);
      M(()=>{E(9,1,6.75,7.63,'#7bd8ff',null,1,.49);E(9,1,4.4,6.16,K,null,1,.38);D(8,-1,1.42,W);if(q.nvMad>0)L('M2 0 L13 -6','#183d8b',2.65)});
      E(0,4,6.2,4.41,'#152c65',K,.88);hi('M-3 2 Q-1 1 2 2','#778fce');
      P('M-14 6 Q0 14 14 6 Q9 16 0 16 Q-10 15 -14 6Z','#611941');
      M(()=>P('M4 10 L6 14 L7 9 L10 13 L12 8Z',W,K,.47));break;
    case 'buzz':
      face('#a46de5','#42166d');
      P('M-12 -7 Q0 -13 12 -7 L13 5 L9 14 Q1 20 -9 14 L-13 5Z',G('#ffe0b4','#ca815c'));
      M(()=>{eye('#4c87b1');L('M2 0 Q9 -6 11 -2',K,1.73);E(15,3,2.85,5.36,ice);D(15,3,1.81,'#7bb337',K,.57)});
      P('M-5 10 Q0 11 7 8 Q2 15 -5 10Z',W,K,.79);L('M-1 14 Q3 16 3 13 Q2 12 1 13','#814b41',.77);
      D(0,0,18.3,'#afeaff0e','#d1f6ff',1.03);hi('M-15 -7 Q-11 -15 -3 -16',W,1.74);break;
    case 'zuko':
      face('#ffdaa8','#c17b54');
      P('M2 -5 L10 -9 L16 -1 L13 7 L10 10 L5 8 L2 5 L3 2Z','#ad4b43',null);
      M(s=>{eye('#d49b31');L('M2 2 L11 -1',s>0?'#7c302e':K,1.46)});
      P('M-15 9 Q-22 -8 -9 -15 L-11 -19 L-4 -17 L2 -21 L5 -17 L14 -17 L13 -12 L19 -10 L16 6 L12 0 L9 2 L9 -4 L4 0 L5 -5 L-2 3 L-3 -4 L-11 1 L-10 -4Z',dark);
      hi('M-13 -6 L-7 -12 M-4 -8 L2 -14 M8 -12 L13 -8');calm();break;
    case 'toph':
      E(0,-13,15.5,9.64,dark);face();M(()=>{eye('#abcabd',true,true);D(6.66,5.15,1.93,'#c8dbcf');D(6,4.25,.78,W)});
      P('M-14 13 Q-23 -6 -10 -16 Q3 -23 14 -12 Q20 -7 14 13 L11 0 L7 2 L8 -2 L1 2 L-4 0 L-8 2 L-11 -2 L-10 8Z',dark);
      L('M-16 -5 Q-1 -24 16 -5','#9ebc48',3.3);M(()=>{D(15,-4,4.66,'#fffae3',K,.75);D(15,-4,2.76,'#e1d9af')});
      hi('M-8 -5 L-5 -9 M1 -4 L3 -10');L('M-4 11 Q1 13 5 10',K,1);break;
    case 'korra':
      P('M-6 -11 Q-11 -27 13 -23 L9 -18 L17 -16 L6 -10Z',dark);L('M-4 -17 H6','#54bbdc',2.55);
      face('#d69767','#965137');
      M(()=>{eye('#38c1ef',true,true);L('M2 1 L10 -1',K,1.37);
        P('M0 -16 Q19 -19 17 -1 L15 10 L18 17 L12 14 L11 -3 L5 -8 L0 -10',dark);
        L('M12 5 L16 4 M12 8 L16 7','#54c2e0',1.46);hi('M4 -13 Q12 -13 14 -6')});lips('#752520');break;
    case 'jack':
      P('M-4 -13 L-5 -21 L-10 -25 L3 -25 L6 -21 L4 -12Z',K);L('M-4 -19 L4 -19','#b28156',1.76);
      P('M-15 -7 Q0 -17 15 -7 L13 13 L0 17 L-13 13Z',G('#f1b878','#ae6242'));
      P('M-14 8 L-17 -10 L-9 -16 L7 -16 L16 -10 L14 8 L10 -4 L0 -1 L-11 -4Z',K);
      M(()=>{P('M2 5 L12 1 L9 7 L4 7Z',W,K,.7);D(6.3,4.9,1.42,K);L('M2 3 L11 0',K,1.78)});
      L('M0 5 L-2 9 H1 M-4 12 H4',K,.96);break;
    case 'bill':   // inclinado hacia delante: el ojo se va al borde y mira al frente, no al techo
      if(o.frontal){
        P('M-5 -11 L-6 -22 Q0 -24.5 6 -22 L5 -11Z',K);E(0,-22,6,2.1,'#2b2831',K,1);hi('M-4 -20 L-3.4 -14','#514b55');
        P('M0 -14 L19 13 Q0 17.5 -19 13Z',gold,K,1.61);P('M-19 13 Q0 17.5 19 13 L17.6 16.4 Q0 20.6 -17.6 16.4Z','#b06a12',K,1.2);
        L('M-5 -7 H5 M-8 -3 H8 M-12.6 4 H-10 M10 4 H12.6 M-15 8.4 H-9.6 M9.6 8.4 H15 M-2 -11 V-7 M3 -7 V-3 M-4 -7 V-3','#b57b23',.69);L('M-7 -11.4 Q0 -8.6 7 -11.4',K,2.7);
        P('M-10 5.4 Q0 -3.6 10 5.4 Q0 15.4 -10 5.4Z',W,K,1.33);E(0,8.2,1.75,4.1,K,null);D(-.7,6,.6,W);
        P('M-10 5.4 Q0 -3.6 10 5.4 Q0 .9 -10 5.4Z',G('#ffd94a','#d18a12'),K,1);
        M(()=>L('M3.4 .6 L5 -2.4 M6.9 2.7 L9.6 .6 M3.6 10.8 L4.6 13 M7 8.6 L9.2 10.4',K,1));L('M0 .2 V-3.2',K,1.07);
        P('M-6 14.6 L0 17.4 L6 14.6 V21.4 L0 18.8 L-6 21.4Z',K);break
      }
      P('M0 -17 L19 15 H-19Z',gold,K,1.61);
      L('M-12 5 H12 M-14 9 H14 M-16 12 H16 M-10 5 V9 M9 5 V9 M-13 9 V12 M13 9 V12 M-8 12 V15 M8 12 V15','#b57b23',.69);
      P('M-9 0 Q0 -9 9 0 Q0 10 -9 0Z',W,K,1.33);E(0,0,1.58,4.24,K,null);
      M(()=>L('M3 -4 L4 -7 M6 -2 L8 -5 M3 4 L4 7 M6 2 L8 5',K,.97));L('M0 -4 V-7 M0 4 V7',K,1.07);
      P('M-5 -16 L-6 -29 H6 L5 -16Z',K);L('M-9 -16 H9',K,2.7);hi('M-4 -27 L-3 -19','#514b55');
      P('M-5 7 L0 10 L5 7 V14 L0 11 L-5 14Z',K);break;
    case 'perry':
      P('M-15 -7 Q0 -14 15 -7 L14 12 Q0 18 -14 12Z',G('#29cebf','#00837d'));
      M(()=>{E(7,2,6.13,5.7,W);D(6.44,2,2.54,'#54362c',K,.62);D(6,1, .74,W);L('M1 1 L13 -3',K,2.21)});
      P('M-13 8 Q-1 3 5 7 L18 8 L15 12 L10 13 L15 16 L-4 14 L-13 11Z',G('#ffd64d','#f08314'));L('M-9 11 L12 12',K,.85);
      if(q?.armaFuera>0)break;P('M-15 -6 L-12 -17 L-3 -15 L8 -20 L14 -9Z',oak);L('M-13 -9 L13 -12',K,3.12);P('M-22 -6 L17 -13 L22 -8 L-16 -3Z',oak);break;
    case 'gumball':
      M(()=>{D(12,-10,6.11,blue,K,1.26);D(12,-10,3.66,'#397eac')});
      E(0,1,18,15.2,G('#74defd','#339bdd'));
      M(()=>{E(6.2,-1,6.03,7,W,K,.87);E(5.6,-.6,3.45,5.03,K,null);D(4.44,-2.8,1.13,W);
        L('M3 -9 Q7 -12 11 -10',K,1.22);L('M13 5 L17 4 M13 7 L17 8',K,.82)});
      E(0,5,2.31,1.31,'#33435e');P('M-8 7 Q-2 11 9 6 Q2 19 -8 7Z','#682739');
      P('M-6 8 L1 9 L1 11 L-3 11Z',W,null);L('M1 12 L4 11','#ff8584',1.5);break;
    case 'yoda':
      M(()=>{P('M7 -7 Q18 -7 29 -13 Q25 -1 12 5Z',G('#bdde76','#679348'));P('M11 -4 L25 -10 L13 2Z','#8e8353',null)});
      face('#b3d47c','#5a863a');
      M(()=>{E(7,3,5.3,3.32,'#739948',K,.73);eye('#8c6229');L('M2 1 Q7 -3 13 0','#4d6727',1.34);L('M4 8 L10 7 M6 9 L9 9 M4 10 L7 13','#536e32',.81);P('M13 -3 L20 -9 L15 -8 L17 -14 L10 -8Z',ice,null)});
      L('M-8 -7 Q0 -4 8 -7 M-6 -10 Q0 -8 6 -10 M-2 8 L0 5 L2 8','#537329',.81);calm();break;
    case 'mando':
      P('M-16 11 L-16 -3 Q-15 -17 0 -18 Q16 -17 16 -3 L16 11 L5 16 H-5Z',G('#eef6fc','#52657d'),K,1.46);
      M(()=>{P('M4 5 L14 1 L15 10 L6 15Z',dark);P('M7 6 L13 4 L13 10 L8 13Z',ice,K,.67);P('M15 -7 L18 -6 V8 L15 9Z',ice);
        hi('M4 -15 Q10 -13 13 -8',W,1.26);L('M3 -16 V-5','#667a8b',.94)});
      P('M-15 -4 H15 L14 0 L3 4 L2 16 H-2 L-3 4 L-14 0Z',K);
      L('M-14 -5 H14',W,1.26);L('M-10 -2 H8','#425168',.82);break
    }
  }
  function body5(o,t,rc,c){
    const {tr:P,ln:L,el:E,ball:D,pair:M,grad:G,at,ink:K,white:W,gold:Y}=X;
    const id=c.id,q=o.pl||{},is=(...a)=>a.includes(id),[main,trim]=palette5[id],walk=o.moving?Math.sin(t*13):0;
    const steel=G('#8299b6','#f5fbff'),dark=G('#50536b','#090c18'),cloth=G(main,'#161b32'),flesh=G('#ffdeb0','#cf835c'),red=G('#fe473c','#940e2d'),gold=G('#fff295','#d48212'),oak=G('#bb7337','#542322'),cyan='#5cf2ff';
    const bar=(d,v,w)=>{L(d,K,w+2);L(d,v,w)};
    const head=(x,y,k)=>at(x,y,k,Math.PI/2,()=>Estilo.cabeza(c.id,()=>Retratos.head({c,o:is('bill','patricio')?{...o,frontal:true}:o,t,r:16})));
    if(o.noShadow&&!o.big&&o.roll===undefined)ctx.scale(.85,.85);
    if(is('bill')){
      if(q.blTr>0)M(()=>D(24,0,5,'#38bcff66',null));
      ctx.translate(0,1.5*Math.sin(3*t));
      M(s=>{bar('M12 5 Q27 15 24 0',K,1.6);D(24,0,2.4,K);L('M22 0 L21 -4 M24 0 L25 -5 M25 0 L28 -2',K,1.51);
        at(8,11,1,s*.16*walk,()=>L('M0 0 L2 9 L6 10',K,2.66))});
      head(0,0,1);return
    }
    if(is('patricio')){
      if(q.ktF==='wumbo'&&q.ktFT>0){const k=1+.38*Math.min(1,q.ktFT*3,(q.ktFM-q.ktFT)*3);ctx.scale(k,k)}
      if(q.nvRock>0){
        E(0,2,20,17,oak);P('M-16 7 Q-15 -15 0 -15 Q16 -13 18 5 Q6 12 -16 7Z','#98604d');
        L('M-12 -6 L-8 -9 M-2 -12 L4 -11 M11 -4 L14 0','#d49973',1.57);
        bar('M0 -12 V-22 M-6 -19 H6 M-5 -22 L5 -16',Y,1.29);
        M(()=>{E(3.2,12,3,3.8,W);D(3,13,1.3,K)});return
      }
      if(q.nvRoll>0){ctx.rotate(t*7);head(0,0,1.18);return}
      ctx.rotate(Math.sin(10*t)*.08);
      M(s=>{
        const m=Posturas.golpe(q,id,s);
        if(m?.y>16){   // el brazo de la estrella se estira hacia el golpe
          P('M0 -5 L8 11 Q18 18 13 21 Q6 22 0 14Z',G('#ffb7af','#f27384'));
          at(7,1,1,-.12,()=>{ctx.scale(m.k*.8,m.y/20);P('M-7 -3 Q-6 10 -2 19 Q0 22 3 19 Q8 9 8 -4Z',G('#ffb7af','#f27384'))})
        }else P('M6 -5 Q16 -6 22 2 Q24 7 11 6 L8 11 Q18 18 13 21 Q6 22 0 14Z',G('#ffb7af','#f27384'))
      });
      head(0,-1,.91);return
    }
    const wide=is('freddy','shrek','po','buzz'),tiny=is('yoda','gumball','stitch','perry');
    const skin={freddy:'#94522d',papyrus:W,marceline:'#afbad6',homer:'#ffdb35',shrek:'#9dc33a',po:'#202131',stitch:'#3d83e2',buzz:W,korra:'#b9754b',perry:'#20b8ac',gumball:'#55c3f6',yoda:'#94b86c'}[id]||flesh;
    if(is('perry'))at(0,-8,1,.21*walk+.26,()=>{
      P('M-4 3 Q-19 -18 -4 -21 Q12 -23 8 -8 L4 1Z',G('#fda84e','#c66b36'));
      L('M-9 -16 L6 -5 M-6 -20 L8 -11 M-1 -21 L8 -16 M-8 -8 L5 -19 M-5 -4 L8 -15 M-10 -13 L0 -21','#8d4733',.96)
    });
    espalda(id,o,t);
    if(is('gumball'))bar('M-3 -8 C-18 -26 -27 -16 -22 -12',skin,3.52);
    if(is('papyrus'))at(-6,-5,1,.16*walk,()=>{P('M0 2 L-6 -13 L-21 -18 L-16 -12 L-24 -9 L-10 -6 L-7 1Z',red);L('M-16 -14 L-6 -9','#ff9a51',1.28)});
    if(is('mando')){P('M-14 3 L-26 -21 L-12 -18 L-8 -22 L11 -17 L15 0Z',G('#6d5044','#352b2d'));L('M-18 -16 L-12 -8 M-8 -16 L-5 -11','#ac8670',1.12)}
    if(is('korra'))at(0,-7,1,.18*walk,()=>{P('M-6 2 Q-13 -21 11 -19 L8 -13 L17 -11 L8 -9 L2 1Z',dark);L('M-5 -12 L3 -16','#8b675f',1.25)});
    if(is('marceline'))P('M-16 6 Q-25 -14 -12 -24 L-12 -19 Q-4 -28 6 -29 L5 -23 L16 -26 Q24 -14 15 6Z',dark);
    M(s=>{
      if(is('buzz')){
        P('M8 -8 L9 -17 L32 -13 L32 -6 L12 -8Z',steel);
        P('M10 -17 L31 -14 L31 -10 L10 -13Z','#9050b8');
        L('M18 -16 L20 -13 M24 -15 L26 -12 M29 -14 L31 -11',W,1.69);D(32,-10,2.15,s>0?'#62fe5e':red)
      }
      if(walk)E(8,-10+s*walk*2.35,5,6.6,is('homer')?'#3764ba':is('papyrus')?red:is('po')?'#97612c':is('shrek')?'#ebd9b8':cloth,K,1.27)
    });
    if(!Equipo.torax())E(0,0,wide?19:tiny?13.5:16,15,is('po','homer','jack','papyrus')?W:is('perry')?skin:cloth,K,1.4);
    if(is('freddy','papyrus','jack','buzz','korra','gumball','yoda','leon','shrek','zuko','toph','zagreus')){
      const collar=is('leon','yoda','shrek')?'#efd7b0':is('buzz')?'#95d732':is('papyrus')?red:is('jack','korra')?W:is('freddy')?K:is('gumball')?'#debc89':Y;
      bar('M-12 9 Q0 20 12 9',collar,4);
      if(is('freddy'))P('M-8 12 L0 15 L8 12 V19 L0 16 L-8 19Z',dark);
      if(is('jack'))L('M-11 9 L3 16 L10 8',K,1.2);
      if(is('buzz')){D(-7,13,1.88,red);L('M3 15 L8 13','#734caf',1.82)}
      if(is('korra'))D(0,15,2.32,['#38bdf8','#a16207','#f97316','#e2e8f0'][q.nvEl||0],K,.75);
      if(is('zagreus'))D(0,15,2.28,['#ffe454','#36b5f7','#ebeeff','#ff4953','#ff82bd'][q.nvBoon||0],K,.8)
    }
    function plasma(){
      P('M-4 0 L3 -2 L5 5 L3 10 L-3 10 L-5 5Z',red);D(0,4,2.2,'#83ec42',K,.71);E(0,11,3.8,2,dark);L('M-2 11 H2',cyan,1.23)
    }
    function gear(s){
      if(is('stitch')){plasma();return}
      if(id==='zuko'||(id==='jack'&&s>0)){
        bar('M0 -5 V6',dark,2.56);E(0,5,4.52,1.36,is('jack')?K:gold);
        P(is('jack')?'M-1.6 6 H1.6 Q1 20 4 28 Q-1 26 -1.6 6Z':'M-2 6 H2 Q2 16 6 22 Q0 22 -2 17Z',steel);
        L('M0 7 Q0 18 2 21',W,1.03);L('M-1 -3 L1 -2 M-1 0 L1 1 M-1 3 L1 4',is('jack')?W:Y,.9);return
      }
      if(s<0){

        return
      }
      switch(id){
      case 'leon':return;
      case 'mando':
        P('M-3 -3 H3 L4 6 L2 10 L-3 10Z',dark);L('M-1 1 V8',steel,1.56);
        if(id==='mando'){bar('M0 9 V16',steel,2.27);L('M-2 14 H2',K,1.45)}break;
      case 'freddy':
        bar('M0 -3 V10',dark,2.7);D(0,12,5.55,steel);L('M-5 12 H5 M-4 9 H4 M-4 15 H4 M-2 8 V16 M2 8 V16','#333948',.8);break;
      case 'papyrus':
        if(q.armaFuera)return;
        P('M-2 -4 C-9 -5 -4 -11 0 -8 C5 -11 8 -5 2 -4 V12 C8 11 8 19 0 16 C-8 19 -8 11 -2 12Z',steel);break;
      case 'zagreus':
        bar('M0 -5 V6','#7f2827',2.52);P('M-3 5 L3 5 L4 20 L0 29 L-4 20Z',steel);
        P('M-8 2 L0 5 L8 2 L5 9 L1 8 L0 19 L-1 8 L-5 9Z',gold);D(0,6,2.82,red);L('M0 19 V25',K,.84);break;
      case 'marceline':
        bar('M0 -17 V12','#903832',3);P('M-3 -13 L-3 -21 L3 -19 L2 -12Z',red);
        P('M0 6 L7 3 L11 0 L9 10 L5 13 L10 20 L4 19 L0 16 L-4 19 L-10 20 L-5 13 L-9 10 L-11 0 L-7 3Z',red);
        P('M-3 7 H3 V15 H-3Z',K);L('M-1 -15 V14 M1 -15 V14','#f9d1c5',.7);D(5,9,1.06,W);break;
      case 'homer':
        if(q.armaFuera)return;
        D(0,4,7.63,'#d78936');D(0,4,6.71,'#ff89c5','#ac3c77',.58);D(0,4,2.48,'#995327',K,.74);
        L('M-4 1 L-3 2 M2 -1 L4 0 M-1 9 H1',W,1.27);L('M-5 5 L-4 6 M4 6 L5 4',cyan,1.34);break;
      case 'yoda':
        bar('M0 -4 V6',steel,2.96);L('M-2 -2 H2 M-2 1 H2 M-2 4 H2',K,1.13);
        L('M0 7 V27','#36eb61',5.38);L('M0 7 V27','#dbffbc',2.51);break
      }
    }
    const bajo=is('marceline')&&!KitVistas.pose(q,id,1)&&!KitVistas.pose(q,id,-1);   // en reposo, el hacha-bajo cruzado por delante
    const mano=s=>{const h=bajo?(s>0?{x:15,y:15.8,a:.5,k:.78}:{x:2.4+rc*2,y:18.4+rc*4,a:-.75,k:.84}):KitVistas.pose(q,id,s),x=wide?17:tiny?13.7:15;return {h,mx:h?.x??(x+3.6),my:h?.y??((is('stitch')?14:12.5)+s*walk*2.4+rc*2),k:h?.k??1,a:h?.a??(is('mando','leon','marceline')?-.1:-.21-rc*.3)}};
    const lleva=s=>is('zuko','stitch')||s>0&&(is('jack','mando','freddy','zagreus','yoda')||is('marceline')&&!bajo||is('papyrus','homer')&&!q.armaFuera);
    if(bajo)at(-11.5,20.6+.35*Math.sin(3*t)+rc,1.16,1.38-.07*rc,()=>{ctx.translate(0,-11);gear(1)});
    M(s=>{const {h,mx,my,k,a}=mano(s);if(!bajo&&!h?.d)at(mx,my,k,a,()=>{ctx.translate(0,is('stitch','mando')?5:is('homer')?6:is('freddy')?2:is('papyrus')?4:is('yoda')?2.4:is('marceline')?-1:2.6);gear(s)})});
    M(s=>{
      const x=wide?17:tiny?13.7:15;
      const arm=is('shrek')?'#efdeb7':is('po')?dark:is('toph','korra','zagreus')?flesh:is('yoda')?'#b18c60':is('mando')?steel:is('homer','jack','papyrus','buzz')?W:is('perry','stitch','marceline','freddy')?skin:cloth;
      if(!Equipo.tiene())E(x,-1,wide?7.54:6.11,8.73,arm,K,1.41,-.26);
      if(is('zuko','mando'))for(let j=0;j<3;j++)at(16,-6+3.75*j,1,-.16,()=>{P('M-5 -3 L5 -3 L6 2 L-5 3Z',id==='zuko'?red:steel);L('M-4 1 H4',id==='zuko'?Y:W,1.05);D(3,-1,.72,K)});
      if(is('toph')){L('M12 -5 L21 -3','#2e943d',3.3);L('M12 -3 L21 -1',Y,1.2)}
      if(is('papyrus')){E(16,-3,6.61,7.14,steel);L('M12 0 L19 2','#e9482d',1.9)}
      if(is('buzz')){E(17,-4,6.57,6.81,'#78c934');L('M12 -3 L22 -2',W,1.76)}
      if(is('zagreus')&&s<0){P('M9 -8 L16 -12 L23 -7 L20 -1 L18 3 L12 1Z',steel);D(15,-5,2,K);D(20,-5,1.46,K);L('M14 -1 L15 2 M17 -1 L17 2',K,.81)}
      if(is('leon'))L('M12 -6 L20 -2','#f2d5a5',3);
      if(is('stitch')&&q.nvArms>0)at(21,3,1,-.54,()=>{E(-2,-3,4,6,skin);E(0,2,4.55,4.23,skin);plasma()});
      const {h:h0,mx,my}=mano(s),h=lleva(s)&&h0?{...h0,o:0,d:0}:h0;
      Estilo.brazo(x-.4,0,mx,my-1,wide?10:7.5,arm,is('korra','toph')?cloth:is('jack')?W:is('zuko','zagreus')?dark:null);
      at(mx,my,h?.k??1,h?.a??(is('mando','leon','marceline')?-.1:-.21-rc*.3),()=>{
        const hand=is('mando','leon','zagreus','po')?dark:is('papyrus')?red:skin;
        Estilo.puno(hand,wide?6.8:5.2);Posturas.remate(h,s,hand,wide?5.8:4.9);
        if(is('buzz')){L('M-5 -3 H5','#82c63e',3.41);if(s>0)D(0,-3,2.33,red)}
        if(is('perry')&&s<0){E(0,-3,5,3.56,K);D(0,-3,2.42,cyan)}
      })
    });
    head(0,-2+rc*.68,is('stitch','yoda')?.74:wide?.89:.85);
    if(is('mando')){
      const active=q.kvGesto===2&&KitVistas.pose(q,id,-1), b=active?Math.sin(Math.PI*(q.kvHasta-(typeof game!=='undefined'&&game?game.t:performance.now()/1000))/q.kvDur):0;
      at(-19-b*10,-8+Math.sin(3*t)*1.12+b*8,.77+.38*b,-.21,()=>{
      E(0,0,11.44,11.07,steel,K,1.57);E(0,-1,10,8.77,dark);
      M(()=>{P('M4 -5 L17 -8 Q14 -2 6 0Z','#82bc6c');L('M7 -4 L13 -6','#d19c87',1.45)});
      E(0,-2,7.72,6.25,'#98c77d');M(()=>{D(3.67,-1,2.08,K);D(3.2,-1.7,.67,W,null)});
      P('M-9 2 Q0 5 9 2 L7 7 H-7Z','#d4b68c');P('M-11 4 Q0 10 11 4 Q0 19 -11 4Z',steel);L('M-4 8 H4','#c47142',1.65)
    })}
  }


  const palette5={};
  palette5.leon=['#78350f', '#e7d3b0'];
  F('leon', 'coat gun 78350f e7d3b0');
  F('leon', null, {body:body5}); R('leon',portrait5);
  palette5.freddy=['#7c4a2d', '#111827'];
  F('freddy', 'beast fist 7c4a2d 111827', { tone: '#7c4a2d', paw: '#7c4a2d' });
  F('freddy', null, {body:body5}); R('freddy',portrait5);
  palette5.papyrus=['#f8fafc', '#dc2626'];
  F('papyrus', 'plate bone f8fafc dc2626', { tone: '#f8fafc', paw: '#dc2626', mitt: true });
  F('papyrus', null, {body:body5}); R('papyrus',portrait5);
  palette5.zagreus=['#7f1d1d', '#ef4444'];
  F('zagreus', 'gi sword 7f1d1d ef4444');
  F('zagreus', null, {body:body5}); R('zagreus',portrait5);
  palette5.marceline=['#1f2937', '#dc2626'];
  F('marceline', 'robe axe 1f2937 dc2626', { tone: '#94a3b8' });
  F('marceline', null, {body:body5}); R('marceline',portrait5);
  palette5.patricio=['#ffab98', '#b4de40'];
  F('patricio', null, {body:body5}); R('patricio',portrait5);
  palette5.homer=['#f8fafc', '#1d4ed8'];
  F('homer', 'suit none f8fafc 1d4ed8', { tone: '#fde047' });
  F('homer', null, {body:body5}); R('homer',portrait5);
  palette5.shrek=['#78350f', '#fef3c7'];
  F('shrek', 'vest fist 78350f fef3c7', { tone: '#84cc16' });
  F('shrek', null, {body:body5}); R('shrek',portrait5);
  palette5.po=['#78350f', '#3b2a1a'];
  F('po', 'short fist 78350f 3b2a1a', { tone: '#f8fafc', paw: '#111827' });
  F('po', null, {body:body5}); R('po',portrait5);
  palette5.stitch=['#3b82f6', '#1e3a8a'];
  F('stitch', 'beast gun 3b82f6 1e3a8a', { tone: '#3b82f6', paw: '#3b82f6' });
  F('stitch', null, {body:body5}); R('stitch',portrait5);
  palette5.buzz=['#f8fafc', '#22c55e'];
  F('buzz', 'mech blast f8fafc 22c55e');
  F('buzz', null, {body:body5}); R('buzz',portrait5);
  palette5.zuko=['#991b1b', '#1f2937'];
  F('zuko', 'plate fire 991b1b 1f2937');
  F('zuko', null, {body:body5}); R('zuko',portrait5);
  palette5.toph=['#16a34a', '#facc15'];
  F('toph', 'gi fist 16a34a facc15');
  F('toph', null, {body:body5}); R('toph',portrait5);
  palette5.korra=['#1e3a8a', '#0ea5e9'];
  F('korra', 'vest ice 1e3a8a 0ea5e9', { tone: '#a0704c' });
  F('korra', null, {body:body5}); R('korra',portrait5);
  palette5.jack=['#f8fafc', '#e2e8f0'];
  F('jack', 'gi sword f8fafc e2e8f0');
  F('jack', null, {body:body5}); R('jack',portrait5);
  palette5.bill=['#ffcc11', '#232434'];
  F('bill', null, {body:body5}); R('bill',portrait5);
  palette5.perry=['#14b8a6', '#f97316'];
  F('perry', 'beast none 14b8a6 f97316', { tone: '#14b8a6', paw: '#f97316' });
  F('perry', null, {body:body5}); R('perry',portrait5);
  palette5.gumball=['#78350f', '#3b2a1a'];
  F('gumball', 'short none 78350f 3b2a1a', { tone: '#60a5fa', paw: '#60a5fa' });
  F('gumball', null, {body:body5}); R('gumball',portrait5);
  palette5.yoda=['#78350f', '#a16207'];
  F('yoda', 'robe sword 78350f a16207', { tone: '#86efac' });
  F('yoda', null, {body:body5}); R('yoda',portrait5);
  palette5.mando=['#94a3b8', '#78350f'];
  F('mando', 'plate gun 94a3b8 78350f', { alloy: true });
  F('mando', null, {body:body5}); R('mando',portrait5);
  // ---- mascotas de los videojuegos
  A.dragons = (g, z) => { const L = z.len || 600, t = z.t; g.rotate(z.a); g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) { const head = Math.min(L, t * 1400); g.strokeStyle = 'rgba(59,130,246,.5)'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); for (let x = 0; x <= head; x += 14) g.lineTo(x, s * Math.sin(x * 0.02 + t * 8) * 22); g.stroke(); g.strokeStyle = 'rgba(224,242,254,.85)'; g.lineWidth = 4; g.stroke();
      const hy = s * Math.sin(head * 0.02 + t * 8) * 22; g.fillStyle = 'rgba(147,197,253,.9)'; g.beginPath(); g.ellipse(head, hy, 18, 11, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(head + 6, hy - 4 * s, 2.5, 0, TAU); g.fill(); g.strokeStyle = 'rgba(224,242,254,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(head - 6, hy); g.quadraticCurveTo(head - 20, hy - 22 * s, head - 34, hy - 18 * s); g.stroke(); } g.globalCompositeOperation = 'source-over'; };
  A.disco = (g, z) => { const t = z.t; g.save(); g.rotate(t * 2); for (let k = 0; k < 10; k++) { g.rotate(TAU / 10); g.globalCompositeOperation = 'lighter'; g.fillStyle = `hsla(${(k * 36 + t * 200) % 360},90%,60%,.12)`; g.beginPath(); g.moveTo(0, 0); g.lineTo(z.r, -30); g.lineTo(z.r, 30); g.fill(); } g.restore(); g.globalCompositeOperation = 'source-over'; blob(g, 0, 0, 16, 16, '#cbd5e1'); g.fillStyle = '#f8fafc'; for (let k = 0; k < 8; k++) { g.fillRect(-12 + (k % 4) * 6, -6 + Math.floor(k / 4) * 6, 4, 4); } };
  // Dibujos en coordenadas de la invocacion, radio normalizado a 16.
  function summon5(g,z,type){
    const K='#0a1021',W='#fffbec',Y='#ffd64c',step=Math.sin(z.t*14);
    g.save();g.scale(z.r/16,z.r/16);g.lineCap=g.lineJoin='round';
    const G=(a,b)=>Estilo.tinta(a,b);
    const P=(d,f,k=K,w=1)=>{let q=petPaths1.get(d);if(!q){q=new Path2D(d);petPaths1.set(d,q)}if(f)Estilo.llena(g,q,f,d);if(k){g.lineWidth=w;g.strokeStyle=k;g.stroke(q)}};
    const L=(d,k,w)=>P(d,null,k,w);
    const E=(x,y,u,v,f,k=K,w=1)=>{if(f)Estilo.llenaOval(g,x,y,u,v,0,f);g.beginPath();g.ellipse(x,y,u,v,0,0,Math.PI*2);if(k){g.strokeStyle=k;g.stroke()}};
    const M=fn=>{for(let s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore()}};
    const steel=G('#f1fbff','#75879c'),dark=G('#61677a','#171d2e'),gold=G('#ffec5a','#f78d1b'),cyan='#5cf2ff';
    switch(type){
    case 'animatronic':{
      const v=z.v||0,fur=[G('#9493ff','#413899'),gold,G('#fd6c43','#8b1d24'),G('#faca39','#92611c')][v];
      M(s=>{
        E(6,-8+s*step,4,6,fur);E(11,2-s*step,4.6,6.6,fur);E(12,7-s*step,3.8,4,fur);
        if(v===0){E(6,-11,3.82,10,fur,K,1,s*.12);E(6,-11,1.79,7,'#c7c3fd',null);L('M2 -12 L10 -11',K,.89)}
        if(v===2){P('M3 -6 L15 -14 L13 1Z',fur);P('M7 -6 L13 -11 L11 -3Z','#592238',null)}
        if(v===3){E(11,-5,4.72,4.72,fur);E(11,-5,2.7,2.7,'#6a411b')}
      });
      E(0,3,12.35,12.68,fur,K,1.38);
      if(v===1)P('M-6 -7 L-9 -16 L-3 -12 L1 -18 L3 -11 L9 -13 L5 -6Z',gold);
      if(v===2){P('M-5 -7 L-2 -15 L2 -10 L7 -13 L5 -5Z',fur);L('M-13 9 L-14 14',K,2.1);L('M-14 13 Q-15 20 -20 16 L-20 13',W,1.42)}
      if(v===3){P('M-6 -7 L-7 -15 H7 L6 -7Z',dark);L('M-9 -7 H9',K,2.41)}
      M(s=>{
        E(5,2,4.38,4.86,K);
        if(v===3){E(5,2,1.06,1.32,W,null);return}
        if(v===2&&s<0){L('M1 3 L12 -4',K,1.95);return}
        E(5,2,3.34,3.68,W);E(5,2,2.41,2.86,['#d83645','#963ea2','#fac53a'][v]);E(5,2,1.24,2,K,null);
        L('M2 -3 L9 -5',K,1.36);
        g.shadowColor='#fde047';g.shadowBlur=6;E(4,1,.6+.4*Math.sin(z.t*9+v),.96,W,null);g.shadowBlur=0
      });
      if(v===1){P('M-8 9 L0 5 L8 9 L0 14Z','#ff8927');L('M-6 10 H6',K,.95)}
      else{
        P('M-9 8 H9 L6 14 L0 16 L-7 14Z',K);
        M(()=>{P('M1 10 L3 14 L4 10 L6 13 L7 10Z',W,null);E(3.2,8,4.87,2.77,v===0?'#cbc7f9':'#f3b056',K,.65)});
        E(0,6,3.25,1.95,K);if(v===0)P('M-6 14 L0 16 L6 14 V20 L0 18 L-6 20Z','#e92940')
      }break}
    case 'bat':{
      const f=Math.sin(30*z.t);
      M(()=>{g.save();g.rotate(f*.36);P('M3 0 Q11 -13 24 -7 Q18 -3 20 3 Q12 0 12 7 Q6 3 3 9Z',dark,'#8879a8',.8);
        L('M5 0 L12 -5 L18 1 M12 -5 L11 4','#af5785',.84);g.restore()});
      E(0,-2,5.3,9.3,dark);
      M(()=>P('M2 3 L8 -5 L7 6Z',dark,'#bf87a9',.7));
      E(0,6,7.36,6.31,dark);
      M(()=>{L('M2 5 L5 4','#ff4877',1.68);P('M1 8 L2 12 L4 8Z',W,null)});break}
    case 'donkey':
      L('M0 -7 Q-7 -18 -3 -20',K,2.36);E(-3,-19,2.53,3.47,dark);
      M(s=>{E(7,-6+step*2*s,3.74,5.68,steel);E(8,7-step*2*s,3.31,5.31,steel);E(8,11-step*2*s,3.27,2.58,dark)});
      E(0,-3,8.48,11.37,steel);
      P('M-3 -2 L-5 -10 L-2 -9 L0 -15 L2 -10 L4 -11 L3 1Z',dark);
      M(()=>{P('M3 1 Q4 -9 12 -16 Q18 -5 7 5Z',steel);L('M7 0 L12 -11','#d49292',1.96)});
      E(0,6,9,10,steel);M(()=>{E(3.77,4,3.2,4.17,W);E(3.44,4.47,1.68,2.24,'#452e20');E(3.08,4,.63,.63,W,null)});
      E(0,12,8.6,6.3,'#efd8b7');M(()=>E(3,10,1.3,1,K,null));
      P('M-6 13 Q0 15 6 12 Q2 19 -5 16Z',W);L('M0 14 V17',K,.64);break;
    case 'ogrito':{
      const skin=G('#cced72','#85ac25');
      M(s=>{E(6,-8+s*step,4.4,5.6,skin);E(11,5-s*step,4,5,skin)});
      E(0,-4,9,9,W);E(0,4,11.68,10.81,skin);
      M(()=>{P('M7 0 L15 -6 L17 -3 L10 3Z',skin);E(16,-5,2.48,3.41,skin);E(16,-5,1.3,2,'#597328',null);
        E(4.5,3,3.28,3.5,W);E(4.5,3,1.85,2.2,'#6a4528');E(4,2,.77,.77,W,null)});
      L('M-2 -4 Q4 -8 3 -3 Q-1 -2 0 -4','#719224',1.23);E(0,7,3.82,1.7,'#98c332','#5b782e',.69);
      P('M-4 9 Q0 11 4 9 Q0 16 -4 9Z','#782131');P('M-1 10 H1 V12 H-1Z',W,null);break}
    case 'buzz':
      M(()=>{P('M5 -12 L23 -7 L22 -2 L7 -4Z',steel);L('M8 -9 L22 -5','#8138a6',2.21);E(22,-5,1.52,1.75,'#a2eb35');
        E(11,3,4.69,7,W);E(11,1,4.48,3.59,'#94d936');E(11,8,3.81,3.89,W)});
      E(0,1,11,13,'#85c831');E(0,0,10.76,10.76,'#653690',W,1.18);
      P('M-8 -3 Q0 -10 8 -3 V6 L3 11 H-3 L-8 6Z','#ffcf98');
      M(()=>{E(3.7,1,2.36,2.41,W);E(3.6,1,1.21,1.51,'#2064b2');L('M1 -1 L6 -3',K,1.12)});
      L('M-3 6 Q1 8 4 5',K,1);E(0,0,11.54,11.72,'#90dcff17',cyan,.85);E(11,6,1.72,1.72,'#ff3344');break;
    case 'darwin':{
      const orange=G('#ffbe3f','#fa6e1d');
      M(s=>{g.save();g.translate(0,s*step*1.72);L('M5 -4 L6 -14',K,4.3);L('M5 -4 L6 -14','#ff8a2a',2.83);
        E(6,-14,3.8,5.07,'#59cf56');L('M3 -13 H9 M4 -10 H8',W,1.46);g.restore()});
      P('M-9 2 L-18 -6 L-17 6 L-9 4Z',orange);E(0,4,13.66,11.62,orange);
      M(()=>{E(5,2,4.68,5.86,W);E(4.6,2,2.71,3.93,K,null);E(4,1,.88,.88,W,null);
        L('M6 -3 L7 -5 M8 -2 L10 -4 M10 6 L12 5',K,.83)});
      P('M-6 8 Q0 11 6 7 Q2 17 -6 8Z','#782033');L('M-2 12 L2 11','#ff728c',1.68);break}
    }
    g.restore()
  }
  for(const name of ['animatronic','bat','donkey','ogrito','darwin'])A[name]=(g,z)=>summon5(g,z,name);
  // Tanda 6. Retratos, con variantes vinculadas a los estados existentes.
  function portrait6({id,q,g,o,face,p:P,line:L,oval:E,dot:D,mirror:M,grad:G,K,W,Au:Y}){
    const dark=G('#404861','#070910'),ice=G('#fff','#99aeca'),gold=G('#fff294','#b66a12'),oak=G('#9f5a37','#3a2221');
    const hi=(d,v='#94a4c0',w=.94)=>L(d,v,w);
    const calm=()=>L('M-3.5 11 Q0 10.5 3.5 11',K,.97);
    function eye(f,big=false){
      P(big?'M2 4 Q6 -1 12 3 Q10 10 5 8 Q3 7 2 4Z':'M2 4.5 L12 1.8 Q11 8 4 7Z',W,K,.74);
      E(6.6,big?5.2:4.85,big?2.74:1.9,big?3.04:2.08,f,K,.56);
      D(6.6,5.1,big?1.38:.97,K);D(5.8,4,big?.87:.65,W);
      L(big?'M2 4 Q6 -1 12 3':'M2 4.5 L12 1.8',K,1.32)
    }
    switch(id){
    case 'harry':
      face('#ffdfb6','#dc9162');
      M(()=>{eye('#26955b',true);L('M3 0 Q7 -3 11 0','#553632',1.22)});
      P('M-15 8 L-19 -3 L-16 -5 L-21 -10 L-14 -10 L-15 -16 L-8 -14 L-5 -20 L1 -16 L8 -20 L9 -16 L18 -16 L15 -11 L20 -10 L15 -5 L17 -3 L14 6 L11 -1 L8 0 L6 -5 L3 0 L0 -5 L-4 -1 L-3 -8 L-9 -6 L-12 1Z',dark);
      hi('M-13 -6 L-9 -11 M-6 -10 L-4 -14 M4 -10 L7 -14 M10 -7 L13 -10','#756363');
      L('M-7 -7 L-9 -4 L-6 -4 L-8 -1','#a53724',1.24);
      M(()=>{D(7.13,4.52,6.03,'#afebff1a',K,1.46);L('M13 4 L16 2',K,1.46);L('M3 3 Q4 1 6 1','#fffdf1',.88)});
      L('M-1.6 4 Q0 2.8 1.6 4',K,1.23);L('M-3 12 Q0 14 4 11',K,1);break;
    case 'gandalf':
      M(()=>P('M0 -10 L15 -7 L19 11 L16 9 L17 16 L9 12 L7 18 L0 10Z',ice));face('#efc79b','#be8669');
      P('M-15 5 L-9 10 L-4 8 L0 10 L7 8 L11 10 L15 5 L14 14 L11 13 L10 19 L6 17 L3 23 L0 21 L-4 25 L-6 18 L-10 20 L-11 13 L-15 15Z',ice);
      M(()=>{eye('#4685be');L('M2 2 L8 -1 L12 0',W,2.38);L('M2 14 L3 18 M6 13 L8 16 M10 10 L12 12','#8893a7',.81);P('M0 9 Q5 7 10 12 L6 12 L7 14 L0 11Z',W,'#7c8294',.72)});
      L('M-3 12 H3',K,.85);
      E(0,-5,24.5,5.64,G('#9fadbf','#454d64'),K,1.25,-.08);
      P('M-14 -6 L-8 -20 L-9 -24 L6 -31 L17 -28 L9 -24 L11 -19 L9 -17 L15 -8 Q0 -3 -14 -6Z',G('#b9c9dc','#53617a'));
      hi('M-10 -9 L-5 -18 L-6 -21 L5 -27 M-18 -5 Q-11 -3 1 -4','#e3edf6',1.21);L('M-8 -13 L6 -15 L1 -12 M0 -22 L9 -24','#515a70',1.17);break;
    case 'wick':
      M(()=>P('M0 -16 Q14 -22 18 -6 L17 3 L21 13 L16 11 L17 17 L11 15 L7 17 L4 8Z',dark));
      face('#f4cba3','#ba765a');
      M(()=>{eye('#5a321d');L('M2 2 L11 -1',K,1.6);L('M4 8 L9 7','#8d5448',.83);
        P('M0 -16 Q16 -21 17 -4 L15 11 L11 4 L11 -3 L7 -9 L4 -3 L0 -8',dark);
        hi('M3 -13 Q13 -15 14 -4 M13 0 L15 6','#706467')});
      P('M-14 3 L-10 7 L-6 10 L-2 8 H2 L7 10 L11 7 L14 3 L13 12 L7 16 L0 18 L-8 16 L-13 12Z',G('#543a30','#19161a'));
      L('M-4 12 Q0 11 4 12','#e4aa88',1.05);M(()=>L('M6 12 L7 14 M10 9 L10 12','#926e5b',.76));break;
    case 'terminator':{
      const full=q.nvT800>0;
      if(full){
        P('M-16 -5 L-13 -13 L-6 -17 H6 L13 -13 L16 -5 L15 7 L10 11 L8 16 H-8 L-10 11 L-15 7Z',ice);
        M(()=>{P('M1 -14 L10 -12 L13 -6 L5 -7 L1 -4Z',dark);L('M3 -11 L9 -10',W,1.13)});
        P('M0 3 L3 8 H-3Z',K);P('M-9 9 H9 L7 15 H-7Z',K);
        for(let i=-3;i<=3;i++)E(i*2.08,11.86,1,2.33,ice,K,.36);L('M-7 12 H7',K,.83)
      }else{
        face('#efba8b','#a46048');
        P('M-15 5 L-17 -9 L-13 -16 L-7 -15 L-5 -19 L-1 -16 L4 -19 L6 -16 L12 -17 L17 -10 L15 3 L11 -6 L1 -7 L-9 -6Z',G('#573b2d',K));
        hi('M-11 -9 L-8 -13 M-5 -10 L-2 -15 M3 -10 L6 -14 M9 -10 L11 -13','#936449');
        P('M-16 0 H0 L2 4 L-2 4 L-4 8 H-12 L-15 5Z',K);hi('M-12 2 H-6 L-10 5','#7a8598',1.15);
        P('M3 -10 L11 -7 L9 -4 L16 -3 L14 8 L8 13 L6 8 L2 7 L0 1 L4 -2Z',ice,'#7b2c26',1.14);calm()
      }
      M(s=>{if(!full&&s<0)return;
        P('M1 0 L5 -4 L14 -3 L13 6 L8 9 L4 6Z',dark);E(7.5,2,4.8,4.1,K);
        D(7.5,2,3.04,'#b20f23');D(7.5,2,1.83,'#ff4537');D(7,1.6,.84,W);
        L('M3 0 L6 -2 L13 -2 M10 7 L14 4',W,.94);L('M11 8 L9 13','#47556b',1.3)});break}
    case 'neo':
      face('#f1caa3','#b97961');P('M-14 6 L-17 -6 Q-13 -18 0 -17 Q16 -18 17 -6 L14 6 L11 -5 L5 -6 L1 -4 L-7 -7 L-12 -4Z',dark);
      hi('M-12 -8 L-7 -13 M-6 -9 L-1 -14 M1 -9 L6 -14 M8 -8 L12 -10','#697487');
      M(()=>{L('M3 0 L11 -1',K,1.42);E(7,4.45,5.85,3.65,G('#304b43','#050908'),K,1.26,-.13);L('M12 4 L16 2',K,1.16);L('M4 4 L6 2.5 M6 5 L9 3','#64af91',.7)});
      L('M-2 4 Q0 2 2 4 M-3 11 H3',K,1.05);break;
    case 'eleven':
      face('#ffdebb','#d79470');
      P('M-15 5 Q-20 -5 -12 -13 Q0 -23 12 -13 Q20 -5 15 5 L11 -3 Q0 -8 -11 -3Z',G('#9d6747','#472b25'));
      M(()=>{eye('#64382a',true);L('M2 1 L10 -2','#573126',1.44);L('M4 9 L9 9','#c58171',.62);
        for(let j=0;j<4;j++){let x=2+j*3;L('M'+x+' '+(-12+j)+' L'+(x-1)+' '+(-10+j),'#c78d61',.85)}
        E(11,9,2,1,'#ed9a84',null)});
      L('M-4 12 Q0 11 4 12','#ac5349',1.35);
      if(q.nvNose>0){L('M-1 8 Q-2 9 -1 12 L-2 14','#9c101e',1.17);D(-2,14,.86,'#bf1d26')}break;
    case 'ghostface':
      P('M-19 18 Q-16 9 -19 -2 Q-19 -16 -2 -21 Q9 -21 17 -11 L20 16 L14 12 L12 20 L0 16 L-11 20 L-13 11Z',dark);
      P('M-13 -4 Q-14 -15 0 -16 Q14 -15 13 -4 L10 3 L12 6 L7 9 L4 18 Q0 23 -4 18 L-7 9 L-12 6 L-10 3Z',ice);
      M(()=>{P('M1 -2 Q3 -9 9 -9 Q13 -8 8 -1 Q5 5 2 3Z',K);
        L('M3 -8 L8 -11 M9 2 L7 6 L6 11','#8a92a4',.85);hi('M14 -10 Q18 -6 16 6','#65718b')});
      P('M0 0 L2 4 L0 3 L-2 4Z',K);P('M-4 9 Q0 1 4 9 L2 17 Q0 20 -2 17Z',K);break;
    case 'kong':
      M(()=>{D(15,1,4.5,oak,K,1.3);E(16,1,2.35,2.9,K)});
      P('M-16 11 L-20 1 L-16 1 L-19 -8 L-14 -7 L-11 -15 L-7 -13 L-1 -19 L4 -15 L11 -16 L13 -10 L18 -11 L16 -3 L20 -4 L17 7 L13 6 L14 13 L8 11 L5 16 L-7 15 L-11 10Z',G('#715143','#211d21'));
      M(()=>{E(6,-1,6.33,5.13,dark);E(6,0,3.28,2.25,'#f3a133');D(6,0,1.6,K);D(5.4,-.54,.6,W);
        P('M0 -2 L6 -8 L14 -7 L10 -3 L3 0Z',G('#836451','#342726'));L('M12 4 L16 1 M11 7 L14 5','#9a7863',1.12)});
      E(0,9,11.5,8.35,G('#928071','#473b38'));
      P('M-7 5 Q0 -1 7 5 L5 9 L0 8 L-5 9Z',dark);M(()=>E(3.21,6,1.76,1.16,K,null));
      P('M-9 10 Q0 12 9 10 Q6 18 0 17 Q-6 18 -9 10Z','#571f24');M(()=>P('M4 11 L6 16 L8 10Z',W,K,.48));break;
    case 'ghidorah':{
      function dragonFace(){
      M(()=>{P('M4 -7 L9 -24 L11 -16 L18 -21 L14 -10 L21 -12 L14 1 L18 2 L11 10 L4 8Z',gold);
        P('M6 -6 L10 -14 L9 -7 L15 -12 L11 -3Z','#af5815',null)});
      P('M-13 -4 L-9 -12 L-3 -10 L0 -19 L4 -10 L10 -12 L13 -4 L10 8 L5 14 L-5 14 L-10 8Z',gold);
      M(()=>{P('M1 1 L13 -4 L9 4 L4 5Z',K);D(7,1,2.12,'#fc5b19');E(7,1,.6,1.88,K,null);
        L('M2 -1 L10 -6 M4 -6 L7 -9','#fff6a1',1.4)});
      P('M-9 6 L0 3 L9 6 L7 14 L0 18 L-7 14Z','#752518');
      M(()=>P('M2 7 L4 13 L5 8 L7 12 L9 6Z',W,K,.54));
      P('M-6 7 L0 0 L6 7 L0 10Z',gold);M(()=>D(2.62,6,.99,K));L('M-3 15 L0 13 L3 15','#ee6942',1.2)
      }
      if(o.singleHydra)dragonFace();
      else{
        M(()=>{L('M2 14 Q13 14 15 1',K,6);L('M2 14 Q13 14 15 1',gold,4);
          g.save();g.translate(14,3);g.rotate(.26);g.scale(.48,.48);dragonFace();g.restore()});
        g.save();g.translate(0,-4);g.scale(.66,.66);dragonFace();g.restore()
      }
      break}
    case 'mothra':
      M(()=>{L('M4 -7 Q7 -23 17 -24',K,3.5);L('M4 -7 Q7 -23 17 -24','#fff2c6',1.84);
        L('M9 -15 L8 -21 M12 -20 L12 -25 M15 -22 L17 -27','#e7c786',1.1)});
      P('M-16 4 L-18 -6 L-13 -5 L-12 -13 L-6 -10 L-2 -16 L2 -12 L7 -15 L9 -9 L15 -11 L15 -5 L19 -3 L16 6 L12 7 L8 14 L0 17 L-9 13Z',G('#fff6de','#e3ad5a'));
      M(()=>{E(9,1,6.65,8.42,G('#91f7ff','#0958b2'),K,1.4,.36);
        E(8.7,2,4.03,5,'#103968',null,1,.34);D(7,-1,2.02,W);D(11,3,1.12,'#70e1ff');P('M0 10 L8 8 L4 16 L0 13Z',dark);L('M2 -8 L4 -5',W,1.65)});
      E(0,9,3.93,3.26,W,K,.72);break;
    case 'skibidi':
      face('#efbb87','#aa6046');P('M-15 5 Q-21 -16 -3 -17 Q17 -20 16 2 L13 -2 L9 -8 Q0 -4 -10 -8 L-12 -1Z',G('#483124',K));
      M(()=>{E(6.44,0,4.83,4.85,W,K,.96);D(6,0,2.11,'#327088',K,.62);D(6,0,1.36,K);D(5.4,-.7,.58,W);L('M2 -4 Q6 -9 12 -5',K,1.72)});
      P('M-12 4 Q0 10 12 4 Q9 15 0 16 Q-9 15 -12 4Z','#4a1724');
      P('M-11 5 Q0 10 11 5 L8 9 Q0 13 -8 9Z M-6 13 Q0 10 6 13 Q0 17 -6 13Z',W,K,.58);
      L('M-4 8 V10 M0 8 V11 M4 8 V10','#814336',.54);break;
    case 'nyan':{
      const pixels=['##.........##','#x#.......#x#','#xx#######xx#','#xxxxxxxxxxx#','#xxxxxxxxxxx#','#xxw#xxxw#xx#','#xx##x#x##xx#','#ppxxxxxxxpp#','#pp#xx#xx#pp#','#xxx##x##xxx#','.##xxxxxxx##.','...#######...'];
      const colors={'#':K,x:'#a8acbb',w:W,p:'#ff91bd'};
      for(let y=0;y<pixels.length;y++)for(let x=0;x<13;x++){const f=colors[pixels[y][x]];if(f){g.fillStyle=f;g.fillRect((x-6.5)*2.5,(y-6)*2.5,2.55,2.55)}}
      break}
    }
  }
  function body6(o,t,rc,c){
    const {tr:P,ln:L,el:E,ball:D,pair:M,grad:G,at,ink:K,white:W,gold:Y}=X;
    const id=c.id,q=o.pl||{},is=(...a)=>a.includes(id),[main,trim]=palette6[id],walk=o.moving?Math.sin(t*13):0;
    const steel=G('#8299b6','#f5fbff'),dark=G('#50536b','#090c18'),cloth=G(main,'#161b32'),flesh=G('#ffdeb0','#cf835c'),red=G('#fe473c','#940e2d'),gold=G('#fff295','#d48212'),oak=G('#bb7337','#542322'),cyan='#5cf2ff';
    const bar=(d,v,w)=>{L(d,K,w+2);L(d,v,w)};
    const head=(x,y,k,a=0)=>at(x,y,k,Math.PI/2+a,()=>Estilo.cabeza(c.id,()=>Retratos.head({c,o:id==='ghidorah'?{...o,singleHydra:true}:o,t,r:16})));
    if(o.noShadow&&!o.big&&o.roll===undefined)ctx.scale(.83,.83);
    if(id==='ghidorah'){
      M(s=>{
        at(4,-6,1,.1*Math.sin(t*6+s),()=>{
          P('M-3 0 Q1 -15 12 -23 L15 -18 Q30 -12 34 8 Q27 2 21 9 Q17 1 11 8 L5 4Z',G('#ffcd45','#9b490e'),K,1.36);
          P('M2 -1 L10 -20 L13 -27 L15 -18 L23 -14 L30 -3 L14 -14 L11 -10 L7 2Z',gold);
          L('M14 -15 Q20 -7 21 8 M13 -13 Q13 -3 11 7 M16 -15 Q27 -7 32 6','#663714',1.8);
          L('M14 -15 L20 4 M12 -13 L11 4 M17 -14 L28 -3','#ffed95',1.12)
        });
        at(3,-7,1,.11*Math.sin(t*5+s),()=>{
          bar('M0 0 Q8 -15 1 -24','#d98b22',2.24);
          P('M1 -20 L-3 -25 L0 -25 L-1 -30 L3 -27 L6 -29 L5 -24Z',gold)
        })
      });
      E(0,0,10.5,14.4,gold,K,1.36);
      for(let j=0;j<4;j++)at(0,-8+j*4,1,0,()=>P('M-8 -2 L0 0 L8 -2 L6 1 L0 4 L-6 1Z',gold,'#925815',.84));
      for(const s of [-1,1,0]){
        const a=s*.99+.08*Math.sin(t*4+s*2);
        at(6*s,4,1,-a,()=>{
          bar('M0 0 Q-3 7 0 16','#d6942f',5.04);L('M-1 0 Q-4 9 0 15','#fff09a',1.2);
          L('M-3 4 L1 5 M-3 8 L1 9','#86521e',.82);
          head(0,s?16:18,s?.42:.49,a*.64)
        })
      }return
    }
    if(id==='mothra'){
      M(()=>{
        at(2,0,1,-Math.sin(t*9)*.18,()=>{
          P('M1 0 C8 -10 15 -21 26 -18 Q30 -16 25 -10 L29 -11 L23 -5 L24 0 L10 7Z',dark);
          P('M5 0 L16 -14 L23 -16 L18 -10 L23 -10 L18 -4 L12 1Z','#f07d20',null);
          for(let j=0;j<3;j++)D(16+j*3,-11+j*2,1.36,'#83deff',K,.54);
          P('M0 6 Q17 -8 34 -4 Q37 4 25 14 L18 17 L15 14 L10 15 L3 10Z',G('#211c2a','#080d1a'),K,1.54);
          P('M3 6 Q17 -4 31 -2 Q30 8 19 14 L14 10 L9 12Z',G('#ffa92e','#d85310'),null);
          L('M5 5 L20 13 M12 2 L14 11 M17 0 L16 5 M7 5 L28 -1',K,1.15);
          P('M13 5 Q20 -4 29 1 Q26 12 17 10Z','#ffeab1',K,1);
          E(21.3,4.4,5.87,4.49,'#278de5',K,1.3,-.48);E(21,4.36,3.54,2.7,'#102442',null,1,-.48);
          D(20,3.2,1.42,W,null);D(23,5.8,1,cyan,null);
          for(const [x,y] of [[30,6],[27,10],[23,13],[18,15],[11,13],[9,-4]])D(x,y,1.15,W,null)
        });
        L('M4 3 L10 9 L9 15 M3 -5 L9 -8 L10 -14',K,1.4)
      });
      E(0,-2,5.7,14.6,G('#fff2d6','#be7023'));
      for(let j=0;j<4;j++)at(0,-11+j*4,1,0,()=>L('M-4 0 Q0 -3 4 0','#995222',1.4));
      head(0,10,.48);return
    }
    if(id==='skibidi'){
      P('M-14 -18 Q0 -21 14 -18 L15 -6 L10 -3 H-10 L-15 -6Z',steel);
      P('M-14 -18 Q0 -21 14 -18 L12 -14 H-12Z',W,K,.89);
      E(6,-16.5,2.85,1.05,'#768294',K,.54);
      E(0,3,14,17,steel,K,1.56);E(0,2,11.86,14.44,'#ecf6ff','#657ca1',.84);
      E(0,3,9.81,11.91,G('#325784','#93dcfb'));L('M-6 10 Q0 16 6 10',W,1.39);
      E(0,5,5.8,6.32,flesh);head(0,.1+Math.sin(t*9)*1.6,.59+Math.sin(t*9)*.021);return
    }
    if(id==='nyan'){
      const b=Math.round(Math.sin(t*14)),frame=Math.floor(t*8)%2;
      ctx.translate(0,b);
      const box=(x,y,w,h,f)=>{ctx.fillStyle=f;ctx.fillRect(x,y,w,h)};
      const C=['#ef4444','#f97316','#facc15','#22c55e','#3b82f6','#a855f7'];
      for(let k=0;k<6;k++)for(let j=0;j<4;j++)box(-9+k*3,-16-j*6-((j+frame)%2)*2,3,6,C[k]);
      M(s=>{
        for(let j=0;j<2;j++){const y=-11+j*16+((frame+j)%2)*3;box(9,y,8,6,K);box(11,y+1,4,4,'#afb4c0')}
        if(s<0){box(2,-20,5,8,K);box(5,-23,6,6,K);box(9,-26+b,5,6,K);box(3,-19,3,6,'#a9aeb9');box(5,-22,5,4,'#a9aeb9');box(10,-25+b,3,4,'#a9aeb9')}
      });
      box(-11,-15,22,25,K);box(-13,-13,26,21,K);box(-11,-13,22,21,'#ffd7a1');
      box(-9,-11,18,17,'#ff88bd');box(-7,-12,14,19,'#ffadd5');
      for(const [x,y] of [[-5,-9],[4,-7],[-2,-2],[6,2],[-8,2],[-8,-5],[1,-10],[2,1]])box(x,y,2,2,'#ee3680');
      head(0,11,.66);return
    }
    const wide=is('terminator','kong'),metal=id==='terminator'&&q.nvT800>0;
    espalda(id,o,t);
    M(s=>{
      if(walk)E(8,-10+s*walk*2.35,5,6.6,cloth,K,1.31)
    });
    if(!Equipo.torax())E(0,0,wide?19:16,15,metal?steel:cloth,K,1.4);
    if(id==='harry'){
      P('M-12 -7 L-23 -12 L-20 -17 L-26 -21 L-11 -22 L-5 -14Z',red);
      L('M-19 -21 L-14 -15 M-15 -21 L-10 -15',Y,1.66);
      bar('M-13 9 Q0 20 13 9',red,4.26);M(()=>L('M6 11 L9 15 M2 13 L3 17',Y,1.52))
    }
    if(id==='wick'){P('M-12 8 L0 19 L12 8Z',W);P('M-3 12 H3 L1 15 L3 20 L0 22 L-3 20 L-1 15Z',K)}
    if(id==='eleven'){bar('M-10 9 Q0 20 10 9','#f795b5',4.4);M(()=>P('M0 12 L12 7 L7 16Z',W))}
    if(id==='gandalf')bar('M-15 7 Q0 23 15 7','#8d99af',3.3);
    if(id==='terminator')M(()=>P('M8 11 L15 2 L17 9 L10 16Z',metal?steel:dark));
    function gear(s){
      if(id==='gandalf'&&s<0){bar('M0 -4 V6',oak,2.7);P('M-2 5 H2 L2.3 20 L0 27 L-2.3 20Z',steel);L('M0 8 V23',W,.94);P('M-6 3 Q0 6 6 3 L5 7 L0 6 L-5 7Z',gold);return}
      if(id==='wick'&&s<0){bar('M0 -2 V10',Y,1.3);P('M-1 10 L0 14 L1 10Z',W,K,.6);return}
      if(id==='eleven'||id==='neo')return;
      if(s<0)return;
      switch(id){
      case 'harry':
        P('M-1.8 -3 H1.8 L.76 22 H-.76Z',oak,K,.96);L('M-1 2 H1 M-1 4 H1 M0 6 V20','#e5b675',.91);break;
      case 'gandalf':
        bar('M0 -24 L0 12','#865134',2.78);L('M0 -20 L0 11','#d4a579',.84);
        P('M-1 8 L-5 15 L-3 23 L0 19 L3 24 L6 16 L2 10Z',oak);
        P('M0 11 L3 17 L0 22 L-3 16Z','#c6f7ff','#faffff',1.35);L('M-1 11 L-3 18 L-1 21 M1 10 L4 17 L2 22','#c09065',1.22);break;
      case 'wick':
        P('M-3 -3 H3 L4 6 L2 12 L-3 12Z',dark);L('M-1 1 V10',steel,1.46);L('M-3 9 H3',K,1.07);break;
      case 'terminator':
        P('M-5 -7 H5 L7 -1 L6 8 H-6 L-7 -1Z',dark);D(0,0,4.51,steel);D(0,0,2.35,K);
        for(let j=-2;j<=2;j++)bar('M'+(j*2.5)+' 6 V22',steel,1.64);
        for(let j=0;j<3;j++)at(0,8+j*7,1,0,()=>{P('M-7 -2 H7 V2 H-7Z',dark);L('M-5 -1 H5','#8c9caa',.84)});
        L('M-4 -5 H4','#c52522',1.17);break;
      case 'ghostface':
        bar('M0 -4 V6',K,2.66);P('M-2 5 H3 V13 Q2 19 -2 23Z',steel);L('M2 7 Q3 15 -1 20',W,1.25);L('M-4 5 H4',steel,1.78);break;
      case 'kong':
        bar('M0 -10 L1 19','#744126',3.48);
        P('M-4 10 L3 9 L8 5 L12 9 L16 8 L14 18 L8 25 L4 21 L1 24 L-3 18Z',G('#13768b','#033356'),K,1.35);
        L('M3 12 L8 8 L10 12 L14 10 L10 19 L7 21 M9 13 L4 18',cyan,1.34);L('M-3 11 L3 12 L-3 15 L3 17','#dcb57e',1.7);break
      }
    }
    const mano=s=>{const h=KitVistas.pose(q,id,s);return {h,mx:h?.x??((wide?17:15)+4),my:h?.y??(15+s*walk*2.4+rc*2),k:h?.k??1,a:h?.a??((is('gandalf','terminator','kong','wick')?-.12:-.26)-rc*.31)}};
    const lleva=s=>is('gandalf')||s>0&&is('harry','wick','terminator','ghostface','kong');
    M(s=>{const {mx,my,k,a}=mano(s);at(mx,my,k,a,()=>{ctx.translate(0,id==='wick'?s>0?5:4:id==='terminator'?6:id==='harry'?4:id==='kong'?1:id==='gandalf'&&s>0?1:2.6);gear(s)})});
    M(s=>{
      const x=wide?17:15;
      const arm=id==='kong'?G('#79513c','#211b1b'):metal?steel:id==='gandalf'?steel:cloth;
      if(!Equipo.tiene())E(x,-1,wide?7.68:6.25,8.75,arm,K,1.45,-.27);
      if(id==='kong')P('M11 -6 L19 -11 L18 -6 L24 -8 L22 -3 L26 -3 L21 6 L14 4Z',arm);
      if(id==='terminator'){P('M12 -6 L20 -10 L24 0 L16 4Z',metal?steel:dark);D(18,-3,3,dark);D(18,-3,1.44,metal?'#ff3e34':steel)}
      if(id==='eleven')L('M12 -3 L20 -1 M12 0 L19 2','#687fa5',1.43);
      if(id==='harry')P('M13 -5 H20 V0 L17 3 L13 1Z',red,Y,.87);
      if(id==='wick')L('M12 -6 L17 -3 L21 -4','#7d8499',.85);
      const {h:h0,mx,my}=mano(s),h=lleva(s)&&h0?{...h0,o:0,d:0}:h0;
      Estilo.brazo(x-.4,0,mx,my-1,wide?10:7.6,arm,id==='harry'?red:null);
      at(mx,my,h?.k??1,h?.a??((is('gandalf','terminator','kong','wick')?-.12:-.26)-rc*.31),()=>{
        const mano=is('kong','ghostface','terminator')?metal?steel:dark:flesh;Estilo.puno(mano,wide?7:5.2);Posturas.remate(h,s,mano,wide?6:4.9);
        if(id==='kong'){E(-4,1,2.67,4.2,dark);L('M-2 0 L-2 5 M1 0 V5 M4 0 V4','#857069',1.03)}
        if(id==='ghostface')P('M-5 0 L-8 -10 L-3 -7 L0 -12 L5 -5 L8 -9 L6 2 L1 -2Z',dark);
      })
    });
    head(0,-2+rc*.68,id==='gandalf'?.77:wide?.92:.85)
  }
  const palette6={};
  palette6.harry=['#111827', '#dc2626'];
  F('harry', 'school pen 111827 dc2626');
  F('harry', null, {body:body6}); R('harry',portrait6);
  palette6.gandalf=['#94a3b8', '#e5e7eb'];
  F('gandalf', 'robe staff 94a3b8 e5e7eb');
  F('gandalf', null, {body:body6}); R('gandalf',portrait6);
  palette6.wick=['#111827', '#1f2937'];
  F('wick', 'suit pistol 111827 1f2937');
  F('wick', null, {body:body6}); R('wick',portrait6);
  palette6.terminator=['#111827', '#374151'];
  F('terminator', 'coat rifle 111827 374151');
  F('terminator', null, {body:body6}); R('terminator',portrait6);
  palette6.neo=['#111827', '#22c55e'];
  F('neo', 'coat fist 111827 22c55e');
  F('neo', null, {body:body6}); R('neo',portrait6);
  palette6.eleven=['#1e3a8a', '#f472b6'];
  F('eleven', 'vest psi 1e3a8a f472b6');
  F('eleven', null, {body:body6}); R('eleven',portrait6);
  palette6.ghostface=['#111827', '#f8fafc'];
  F('ghostface', 'cloak knife 111827 f8fafc');
  F('ghostface', null, {body:body6}); R('ghostface',portrait6);
  palette6.kong=['#3b2a1a', '#38bdf8'];
  F('kong', 'ape axe 3b2a1a 38bdf8', { tone: '#57340f', paw: '#3b2a1a' });
  F('kong', null, {body:body6}); R('kong',portrait6);
  palette6.ghidorah=['#232435', '#ffda91'];
  F('ghidorah', null, {body:body6}); R('ghidorah',portrait6);
  palette6.mothra=['#232435', '#ffda91'];
  F('mothra', null, {body:body6}); R('mothra',portrait6);
  palette6.skibidi=['#232435', '#ffda91'];
  F('skibidi', null, {body:body6}); R('skibidi',portrait6);
  palette6.nyan=['#232435', '#ffda91'];
  F('nyan', null, {body:body6}); R('nyan',portrait6);
  function summon6(g,z,type){
    const K='#0a1021',W='#fffbec',Y='#ffd64c',step=Math.sin(z.t*14);
    g.save();g.scale(z.r/16,z.r/16);g.lineCap=g.lineJoin='round';
    const G=(a,b)=>Estilo.tinta(a,b);
    const P=(d,f,k=K,w=1)=>{let q=petPaths1.get(d);if(!q){q=new Path2D(d);petPaths1.set(d,q)}if(f)Estilo.llena(g,q,f,d);if(k){g.lineWidth=w;g.strokeStyle=k;g.stroke(q)}};
    const L=(d,k,w)=>P(d,null,k,w);
    const E=(x,y,u,v,f,k=K,w=1)=>{if(f)Estilo.llenaOval(g,x,y,u,v,0,f);g.beginPath();g.ellipse(x,y,u,v,0,0,Math.PI*2);if(k){g.lineWidth=w;g.strokeStyle=k;g.stroke()}};
    const M=fn=>{for(let s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore()}};
    const steel=G('#f1fbff','#75879c'),dark=G('#61677a','#171d2e'),oak=G('#a75c32','#4b271c');
    switch(type){
    case 'stag':{
      const pale='#efffff',rim='#78cfed',fur=G('#8adeff','#f9ffff');
      g.globalCompositeOperation='lighter';E(0,0,25.6,25.6,'rgba(224,242,254,.25)',null);g.globalCompositeOperation='source-over';
      M(s=>{
        g.save();g.translate(0,s*step*3.1);L('M4 5 L8 11 L9 17 M4 -6 L7 -10 L6 -18',rim,3);L('M4 5 L8 11 L9 17 M4 -6 L7 -10 L6 -18',pale,1.51);g.restore()
      });
      E(0,-3,6.52,12.55,fur,rim,1.18);P('M-3 -10 L0 -18 L3 -10Z',pale,rim,.76);
      M(()=>{P('M3 9 Q9 4 13 6 L6 11Z',fur,rim);
        const horns='M3 10 Q16 3 17 -13 M11 4 L10 -5 L8 -9 M15 -3 L22 -10 L22 -15 M17 -9 L13 -16 M9 6 L18 3 L22 -1';
        L(horns,'#42b5e3',2.93);L(horns,pale,1.56)});
      P('M-6 10 L-3 6 H3 L6 10 L3 19 H-3Z',fur,rim);
      M(()=>E(3.43,12,1,1.54,'#154585',null));E(0,18,2.1,1.15,'#316ca0',null);break}
    case 'eagle':
      P('M-3 -7 L-9 -18 L-2 -17 L0 -20 L3 -17 L8 -18 L4 -7Z',steel);
      M(()=>{
        g.save();g.rotate(Math.sin(z.t*12)*.3);
        P('M1 -5 L10 -11 L19 -10 L30 -15 L26 -10 L35 -11 L28 -6 L36 -6 L30 -1 L35 0 L23 6 L15 4 L6 9Z',oak);
        P('M5 6 Q7 -3 20 -5 L30 -2 L22 4 L15 2 L8 8Z','#bf8141',K,.76);
        L('M9 -3 L12 -8 M14 -5 L18 -9 M21 -5 L27 -10 M24 -3 L31 -6 M26 0 L31 -1','#e6b578',1.18);
        L('M12 5 L16 -1 M18 3 L22 -2 M23 3 L26 -1','#633620',1.05);g.restore()
      });
      E(0,-1,6.8,12.25,oak);M(()=>L('M2 -9 L4 -5 M2 -2 L5 3','#d9954e',1.15));
      P('M-7 12 L-5 3 L-2 5 L0 2 L3 5 L6 3 L7 12 L0 18Z',steel);
      M(()=>{E(3.32,11,1.67,1.48,Y);E(3.3,11,.77,.81,K,null)});
      P('M-3 14 L0 11 L3 14 L1 21 L-1 18Z',Y);break;
    case 'beagle':
      g.save();g.rotate(.26*step);L('M0 -9 Q7 -14 2 -21',K,4);L('M0 -9 Q7 -14 2 -21','#a5612b',2.6);L('M4 -18 L2 -21',W,2.4);g.restore();
      M(s=>{E(7,-7+s*step*2.7,3.54,5.4,W);E(8,6-s*step*3,3.32,5.9,W)});
      E(0,-3,8.52,11,W);E(0,-5,7.36,8.4,dark);L('M-7 2 Q0 5 7 2','#c92a32',2.75);
      E(0,9,9.43,9.4,oak);
      M(()=>{g.save();g.rotate(step*.12);P('M7 3 Q18 -1 16 11 Q14 18 9 12Z',oak);L('M11 4 L13 10','#e3a165',1.1);g.restore();
        E(4.53,8.17,2.06,2.61,K);E(4,7.62,.76,.76,W,null)});
      P('M0 1 L2 10 Q10 12 5 17 L0 19 L-6 17 Q-9 12 -2 10Z',W);E(0,14,3.06,2.12,K);L('M-2 17 Q0 19 2 17',K,.8);break;
    case 'toilet':
      P('M-14 -16 Q0 -20 14 -16 V-6 H-14Z',steel);L('M-12 -14 H12',W,1.58);E(7,-14,2.25,1,'#667b8f',null);
      E(0,3,14,16,steel);E(0,3,11,13,'#8dc6ef','#ecfbff',1.8);
      g.translate(0,step*1.57);E(0,3,8.8,10.48,G('#ffd39a','#a25b3d'));
      P('M-9 2 Q-12 -11 4 -8 L9 -4 L9 2 L5 -2 L-5 -2Z',dark);
      M(()=>{E(3.7,2,2.8,2.84,W);E(3.7,2,1.3,1.55,K,null)});
      P('M-7 5 Q0 9 7 5 Q0 18 -7 5Z','#60192b');L('M-5 6 Q0 9 5 6',W,1.68);break
    }
    g.restore()
  }
  for(const name of ['stag','eagle','beagle','toilet'])A[name]=(g,z)=>summon6(g,z,name);
  A.weird = (g, z) => { const t = z.t, R = z.r; g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 7; k++) { const a = k * 0.9 + t * 0.7, r = R * (0.25 + (k * 0.17) % 0.7); g.fillStyle = k % 2 ? 'rgba(250,204,21,.18)' : 'rgba(56,189,248,.18)'; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(t * (k % 2 ? 2 : -2)); g.beginPath(); g.moveTo(0, -18); g.lineTo(16, 12); g.lineTo(-16, 12); g.fill(); g.restore(); } g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(250,204,21,.7)'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(-40 + k * 10, -R * 0.6 + (k % 2 ? -8 : 8)); g.stroke(); };
  A.code = (g, z) => { const R = Math.min(z.r, 520), t = z.t; g.font = 'bold 11px monospace'; g.textAlign = 'center'; for (let k = 0; k < 40; k++) { const x = ((k * 97) % (R * 2)) - R, y = (((k * 53) + t * 160 * (1 + k % 3)) % (R * 2)) - R; g.fillStyle = `rgba(74,222,128,${0.15 + (k % 4) * 0.08})`; g.fillText(String.fromCharCode(0x30A0 + (k * 7 + Math.floor(t * 8)) % 90), x, y); } };
  A.dust = (g, z) => { const R = z.r, t = z.t; g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 24; k++) { const a = k * 2.4 + t * 0.6, r = R * ((k * 0.13 + t * 0.1) % 1); g.fillStyle = `rgba(253,224,71,${0.5 * (1 - r / R)})`; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 2, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over'; };
  A.rainbow = (g, z) => { g.globalAlpha *= 0.5; g.fillStyle = z.col; g.fillRect(-z.r, -z.r * 0.5, z.r * 2, z.r); };
  A.rainbowring = (g, z) => { const C = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7']; g.rotate(z.t * 4); for (let k = 0; k < 6; k++) { g.strokeStyle = C[k]; g.lineWidth = 4; g.globalAlpha = 0.7; g.beginPath(); g.arc(0, 0, z.r - k * 4, 0, Math.PI * 1.4); g.stroke(); } };
})();
