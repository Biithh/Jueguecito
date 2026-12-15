'use strict';
// =============================================================== Elenco · héroes (Marvel y DC)
// Kits con el motor de elenco.js. Loki lleva la variante «Dios de las Historias» como skin (final de la temporada 2).
(() => {
  const { def, hurt, status, blast, cone, lineHit, beam, dash, blink, shot, fan, ringShots, zone, mine, aura, buff, guard, cure, clearShots, pullAll, pushAll, rep, after, say, pop, rain, foes, near, strong, big } = NV;
  const aim = d => H.aim(d);
  const hopTo = (e, back) => { const a = Math.atan2(P.y - e.y, P.x - e.x); const x = e.x + Math.cos(a) * (back || 30), y = e.y + Math.sin(a) * (back || 30); if (!obstacleAt(x, y)) { P.x = clamp(x, P.r, WORLD.w - P.r); P.y = clamp(y, P.r, WORLD.h - P.r); } P.angle = Math.atan2(e.y - P.y, e.x - P.x); P.hurtCd = Math.max(P.hurtCd || 0, 0.3); };
  const pet = (art, n, life, o) => { for (let k = 0; k < n; k++) { const a = P.angle + (k - (n - 1) / 2) * 0.9; zone('pet', P.x + Math.cos(a) * 40, P.y + Math.sin(a) * 40, o.r || 14, life, Object.assign({ art, seek: 250, bite: 26, bev: 0.5, a: P.angle }, o)); } };
  const charm = (e, t) => { if (!big(e)) { e.charm = Math.max(e.charm || 0, t); pop(e.x, e.y, '♥', '#4ade80', 16); } };

  // ================================================ Marvel
  // Black Panther: el traje guarda la energía de los golpes que recibe y la suelta de golpe
  // Firmas de los héroes. Las zonas nuevas son visuales y solo llevan datos planos.
  const {signatures:S,shape,visual,halo,ink,oval,arc,path,spark,lightning,ribbon,sat}=NV.paint;
  const {sin,cos,PI}=Math,white='#fff',gold='#ffcf57',aqua='#8feaff',red='#ff374e',night='#100f20';
  function cast(id,r,life,c,x=P.x,y=P.y,a=P.angle){return visual(id,x,y,r,life,c,a)}
  function turn(a,fn){ctx.save();ctx.rotate(a);fn();ctx.restore()}
  function repeat(n,a,fn){for(let i=0;i<n;i++)turn(a+TAU*i/n,()=>fn(i))}
  function diamond(x,y,w,h,c){path(c,1,0,x-w,y,x,y-h,x+w,y,x,y+h)}
  function curve(c,w,a,...p){
    ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.bezierCurveTo(...p.slice(2));ink(c,a,w);
  }
  function star(r,c,n=5){
    ctx.beginPath();for(let i=0;i<2*n;i++){const a=i*PI/n-PI/2,d=i%2?r*.44:r;ctx.lineTo(d*cos(a),d*sin(a))}ctx.closePath();ink(c,1)
  }
  function cracks(r,t,c){
    repeat(NV.fxOn()?11:6,t,i=>{const d=r*(.78+.21*sin(i*35)**2);path(c,.84,2,7,0,d*.46,9,d*.55,-5,d,0);if(NV.fxOn())path(c,.65,1,d*.46,9,d*.69,19)})
  }
  function crescent(r,c){
    ctx.beginPath();ctx.moveTo(r*.64,-r*.77);ctx.bezierCurveTo(-r*.64,-r*.55,-r*.64,r*.55,r*.64,r*.77);
    ctx.bezierCurveTo(-r*1.39,r*1.16,-r*1.39,-r*1.16,r*.64,-r*.77);ink(c,1)
  }
  function tooth(r,w,h,c){path(c,.94,0,r,-w,r-h,0,r,w,r+3,0)}
  function jets(L,w,c,t){
    for(let i=-1;i<=1;i++)path(i?c:white,.85,0,0,i*w,L,i*w*.15,0,i*w+4);
    if(NV.fxOn())for(let j=0;j<8;j++){const x=L*((t*2+j*.377)%1),y=w*sin(j*9);path(c,.89,1,x,y,Math.min(L,x+28),y)}
  }

  S.pantera={
    slash(r,a,b){for(let i=0;i<3;i++){ribbon(r*(.94-i*.14),a+i*.06,b,9,'#7635dc',1);ribbon(r*(.94-i*.14),a+i*.06,b,3,'#e1ceff',1)}},
    aura(Q,t,r){repeat(9,t*.46,()=>{tooth(r*2.7,6,14,'#e8cfff');diamond(r*2.5,0,4,2,'#992aff')})}
  };
  NV.art.kinetic=(g,z,f)=>{
    const d=z.r*Math.sqrt(f);halo(0,0,d,'#9f44ff',.85,true);
    repeat(12,.1,i=>{path('#bc89ff',.9,2,d*.4,0,d*.71,-9,d,0,d*.71,9,d*.4,0);spark(d,0,8,white,1-f)});
  };
  NV.art.pounce=(g,z,f)=>{g.rotate(z.a);for(let i=-1;i<=1;i++)ribbon(46+i*10,-1.2,2.4,8,i?'#c793ff':white,.98)};

  function chaos(r,t){
    repeat(3,t,()=>{oval(0,0,r*.91,r*.33,'#f32959',.97,3);spark(r*.91,0,8,'#ffb4bc',1)});
    halo(0,0,r,'#fe163b',.68);
  }
  S.bruja={
    ray(z){const L=z.len;for(let i of [-1,1])curve('#ff3861',3,.97,0,0,L*.3,i*22,L*.6,-i*24,L,0);spark(L,0,13,'#ff8195',1,z.t*9);return true},
    pool(z,f,r,q){if(z.k==='mark'){chaos(r,z.t*4);diamond(0,0,6+q*7,12+q*8,'#ffe6e7');return true}}
  };
  NV.art.hexMind=(g,z,f)=>{chaos(29,z.t*2);path('#ff567b',1,3,-23,-10,-15,-24,-6,-12,0,-29,6,-12,15,-24,23,-10)};
  NV.art.rewrite=(g,z,f)=>{
    const r=650*sat(z.t/.5);arc(650,0,TAU,'#ef3156',.53,2);
    repeat(8,z.t*.09,i=>{ribbon(r,0,.84,30,'#fe1b4e',.77);diamond(.72*r,0,r*.17,r*.065,'#cc174d');spark(.72*r,0,35,white,.84,z.t*2);path('#ffb6ba',.74,2,r*.46,0,r*.72,-r*.16,r,0,r*.72,r*.16,r*.46,0)});
    chaos(r*.48,z.t*.8);
  };

  shape('lokiRune',(b,r,t)=>{path(gold,1,0,-11,-3,8,0,-11,3);path('#36e59a',1,0,-6,-3,12,0,-6,0);path(gold,1,2,-6,-5,-6,5);oval(-11,0,2,2,'#72ff9f')});
  function branch(L,t){
    curve('#18c875',5,.83,0,0,L*.37,-12,L*.65,15,L,0);
    for(let j=1;j<=4;j++){const x=L*j/5,h=(j%2?1:-1)*L*.16;curve('#90ffbd',1.8,.94,x,0,x+5,h,x+23,h*.4,x+L*.15,h);spark(x+L*.15,h,5,gold,.96,t)}
  }
  const timeTree={
    ray(z){branch(z.len,z.t);return true},
    pool(z,f,r){if(z.art==='telar'){repeat(8,0,()=>branch(r*.94,z.t));return true}
      if(z.k==='mark'){for(let i of [-1,1])path(gold,1,3,-r*.7,i*r*.7,r*.7,-i*r*.7)}
      else repeat(3,z.t*.5,()=>branch(r*.83,z.t));return true}
  };
  S.nvlokit=timeTree;
  S.loki={...timeTree,pet(z,f){
    const clone=z.art==='lokiclone',r=z.r;
    if(clone){arc(130,-PI/2,-PI/2+TAU*sat(z.t/3.9),'#5bf594',.77,2);repeat(2,z.t*2,()=>ribbon(r*2,0,2,6,'#a6ffbb',.86))}
    else{const c=['#80ed99','#79f9d1','#facc15','#f3acff','#ffac54'][z.v]||gold;arc(r*1.4,0,TAU,c,.85,2);spark(0,-r*1.6,6,c,1,z.t)}
  }};
  NV.art.swapGate=(g,z,f)=>{repeat(2,z.t*4,()=>{ribbon(z.r,0,2.9,11,'#3cf392',.91);ribbon(z.r*.8,0,2,3,gold,.95)});halo(0,0,z.r,'#22cf54',.65,true)};

  function tendril(L,w,t){
    const h=w*.72*sin(t*16+L);
    ctx.beginPath();ctx.moveTo(0,-w*.53);ctx.bezierCurveTo(L*.4,h*2,L*.7,-h*2,L,0);ctx.bezierCurveTo(L*.72,-h*1.6,L*.4,2*h+w,0,w*.7);ink('#080911',.98);ink('#c4d2ec',.97,1.7);
    if(NV.fxOn())for(let j=1;j<6;j++){
      const x=L*j/6,d=j%2?1:-1;
      curve('#8490ae',1.25,.84,x-12,0,x,0,x,9*d,x+9,13*d);
    }
    curve('#ebeef7',1.5,.87,0,-w*.22,L*.4,h*2,L*.7,-h*2,L,0);
    for(let i of [-1,1]){curve('#bbc4d8',7,.96,L-24,0,L-1,-21*i,L+8,18*i,L-12,11*i);curve('#070916',4,1,L-24,0,L-1,-21*i,L+8,18*i,L-12,11*i)};
  }
  S.venom={
    slash(r,a,b){for(let i=0;i<9;i++)turn(a+b*(i+.5)/9,()=>tooth(r*.94,5,16-i%3*3,white))},
    ray(z){tendril(z.len,20,z.t);return true},
    pool(z,f,r){repeat(8,z.t*.8,i=>{ribbon(r,0,.94,17,'#070713',.96);ribbon(r*.98,0,.8,2,white,.78);tendril(r*(.71+.16*cos(z.t*TAU/.6)),12,z.t+i)});return true}
  };
  NV.art.jaws=(g,z,f)=>{
    g.rotate(z.a);const d=18+26*(1-f);
    for(let j of [-1,1]){g.save();g.scale(1,j);curve('#0c0b14',14,1,-38,0,-32,-d*1.55,32,-d*1.55,38,0);
      for(let i=-4;i<=4;i++){const y=-d*(1.12-.039*i*i);path(white,1,0,i*7-4,y,i*7,y+11+5*(i%2===0),i*7+4,y)}g.restore()}
    curve('#fb3761',5,.92,-32,0,-8,39,23,-12,47,19);
  };

  shape('rocketTracer',()=>{path('#ff7618',1,0,-30,0,3,-4,8,0,3,4);path('#fff3bc',1,3,-12,0,6,0)});
  function bark(L,t){
    for(let j=-1;j<=1;j++){
      const d=j*6;curve(j?'#5c3220':'#b07537',6,.98,0,d,L*.23,d+9,L*.61,d-11,L,d);
      for(let i=1;i<5;i++){const x=L*i/5;oval(x,d+sin(i*4)*6,6,2.5,i%2?'#b8e563':'#539531',.96,0,i+t*.25)}
    }
  }
  S.rocket={
    wall(z){const h=z.len/2;ctx.rotate(z.a+PI/2);ctx.translate(-h,0);bark(z.len,z.t);ctx.translate(h,0);arc(z.r,0,TAU,'#e4be6c',.76,1.6)},
    pool(z,f,r){if(z.k==='vortex'){
      repeat(4,-z.t*4,()=>{ribbon(r,0,2,r*.14,'#b078ff',.86);ribbon(r*.6,1,2,5,'#edd5ff',1)});
      oval(0,0,20,20,'#202338');arc(18,0,TAU,'#f09afa',1,3);spark(0,0,14,white,1);arc(z.boomR,0,TAU,'#d7baff',f,1.7)
    }else repeat(8,z.t*.22,()=>{ctx.translate(r*.83,-r*.36);ctx.rotate(PI/2);bark(r*.72,z.t);spark(0,2,6,gold,.86);curve('#765632',7,.86,0,0,32,28,13,39,26,60);oval(24,49,15,7,'#86cd41',.92,0,1)});
    return true}
  };
  shape('hailBolt',(b,r,t)=>{ctx.translate(-21,0);lightning(27,5,t,'#38c8ff');spark(24,0,7,white,1)});
  S.tormenta={pool(z,f,r,q){
    if(z.k==='mark'){diamond(0,0,6+9*q,10+12*q,aqua);path(white,1,0,-9,0,0,-15,0,8)}
    else if(z.k==='vortex'){repeat(4,z.t*5,i=>{ribbon(r*(1-i*.15),0,3.8,14,white,.76);ribbon(r*(.96-i*.15),0,3.8,4,aqua,1)});arc(z.boomR,0,TAU,aqua,.42,1);
      if(NV.fxOn())repeat(3,-z.t*3,()=>{lightning(r*.87,r*.18,z.t,'#61a9ff');spark(r*.9,0,7,white,.85)})}
    else if(z.dps){repeat(NV.fxOn()?20:9,z.t*.52,i=>{const p=(i*.382+z.t*2)%1;diamond(r*(.2+.65*((i*7)%11)/10),12*p,3+3*p,7,aqua)})}
    else repeat(7,z.t*.58,i=>{oval(r*.75,0,r*.18,r*.31,'#334164',.39);ribbon(r*.95,0,.86,13,aqua,.75);if(i%2===0)lightning(r*.88,r*.11,z.t+i,'#a4deff')});
    return true
  }};
  function steel(r){path('#46455b',1,0,-r,-r,r,-r,r,r,-r,r);path('#d2dfed',1,0,-r,-r,r,-r,r*.53,-r*.32,-r*.6,-r*.32);path('#92a5c1',1,3,0,-r,0,r);path(white,1,1,-r,r,r,r)}
  shape('shrapnel',(b,r,t)=>{ctx.rotate(t*7);steel(r)});
  shape('returnMetal',(b,r)=>{path('#e5b3ff',1,2,-19,0,0,0);steel(r)});
  function poles(r,t){
    repeat(2,t,()=>{for(let i=1;i<=4;i++)oval(r*.4,0,r*.54,r*i*.17,i%2?'#ba71ff':'#fe87d4',.83,1.7);ctx.translate(r*.84,0);steel(7)});
  }
  S.magneto={
    pool(z,f,r){if(z.k==='mark')return false;poles(r,z.t);return true},
    ray(z){const L=z.len;ctx.rotate(z.t*TAU);arc(L,0,TAU,'#d79aff',.72,2);
      path('#35455e',.94,36,0,0,L,0);
      for(let j of [-1,1]){
        for(let i of [.21,.78])path('#ed5925',1,12,L*i,-38,L*i,38);
        curve('#fe7835',5,1,L*.2,36*j,L*.43,9*j,L*.58,9*j,L*.8,36*j);
      }for(let i of [-1,1])path('#c5d6e5',1,4,0,i*17,L,i*17);
      for(let i=0;i<8;i++)path('#8fa0b0',1,3,i*L/8,-16,(i+.5)*L/8,16,(i+1)*L/8,-16);
      spark(L,0,22,'#daa2ff',1);return true}
  };
  NV.art.polarity=(g,z,f)=>{arc(z.r,0,TAU,'#dfaaff',.65,2);poles(z.r*(1-f),f*2)};

  S.ghostrider={
    slash(r,a,b){for(let i=1;i<12;i++)turn(a+b*i/12,()=>oval(r*.87,0,i%2?3:6,10,'#ffd9a3',1,2))},
    ray(z){
      if(z.k==='trail')for(let j of [-1,1]){path('#3e201b',1,8,0,10*j,z.len,10*j);path(gold,.9,2,0,10*j,z.len,10*j)}
      else {for(let j of [-1,1])path('#ff6933',.96,3,0,j*6,z.len,0);ctx.translate(z.len,0);halo(0,0,46,'#ff5e19',.87);oval(0,0,20,18,'#ffde9e');for(let j of [-1,1])oval(j*8,0,6,7,night,1,0,j*.45);for(let i=-2;i<=2;i++)path(white,1,3,i*4,12,i*4,22);
        path('#722520',1,0,-3,11,0,4,3,11);
        for(let j of [-1,1]){path('#fc8024',1,0,0,-21,j*8,-36,j*10,-24,j*21,-32,j*18,-8);path('#9a2c15',1,3,0,-2,j*15,-11);spark(j*8,0,6,'#ff4014',1,z.t*4)}}
      return true
    },
    pool(z,f,r){repeat(5,z.seed+z.t*2,i=>{ribbon(r*.89,0,1.55,8,'#fc4516',.82);path(gold,.9,0,5,-4,r*.8,4,6,6)});return true},
    aura(Q,t){ctx.rotate(Q.angle);for(let j of [-1,1]){oval(j*24,0,13,7,'#251824');oval(j*24,0,13,7,'#ff8923',1,3);path('#b5bdcc',1,3,13,0,18,14*j);path('#ff601b',.96,0,-24,j*9,-59,j*(5+4*sin(t*23)),-26,0)}}
  };
  shape('moonDart',(b,r,t)=>{ctx.rotate(t*14);crescent(r*1.43,white)});
  S.moonknight={
    slash(r,a,b,w,f,c,s){if(s.look==='punch'){ctx.translate(r*.78,0);crescent(16,gold)}else ribbon(r*.76,a,b,5,'#92c4ea',1)},
    pool(z,f,r,q){if(z.k==='mark'){ctx.rotate(-.8);cracks(r*q,.3,'#9cc5d8');halo(0,0,r*.86,'#75aeef',.84,true);crescent(r*(.93-.35*q),'#fff4d6');
        repeat(8,z.t,()=>{diamond(r*.86,0,9,4,gold);spark(r*.79,0,6,white,1)})}
      else repeat(6,z.t*.35,()=>{ctx.translate(r*.79,0);crescent(38,'#d8e6ff');spark(10,0,15,gold,.86)});return true}
  };
  NV.art.identity=(g,z,f)=>repeat(3,f*2,i=>{g.translate(44,0);crescent(14,i===z.a?gold:'#8392ac')});
  S.omniman={
    slash(r){path('#cf0c28',1,0,0,-6,r,-16,r,15,0,6);oval(r*.88,0,14,17,'#f3d0be');for(let i=-1;i<=1;i++)path('#7e302c',1,1,r*.84,i*7,r,i*7)},
    ray(z){jets(z.len,z.r,red,z.t);if(z.r===20){for(let j of [-1,1])curve(white,4,1,0,9*j,z.len*.35,24*j,z.len*.8,26*j,z.len,0)}
      else for(let j=1;j<=4;j++)oval(z.len*j/5,0,9,z.r,white,.78,2);return true},
    pool(z,f,r,q){cracks(r*q,.3,'#ef8985');repeat(10,z.seed,i=>{const d=r*(.86-.53*q);path('#ef5241',.84,0,d,-11,d+36,0,d,11);oval(d+34,8,11,6,'#aa6959',.94,0,i)});
      halo(0,0,r*.46,'#ff4549',q);repeat(3,.3,()=>ribbon(r*(1-q),0,1.88,16,white,.93));return true}
  };

  function aegis(r,t){
    halo(0,0,r,gold,.6,true);arc(r,0,TAU,gold,.96,4);arc(.82*r,0,TAU,'#a34742',.97,5);
    repeat(10,t,()=>diamond(.91*r,0,r*.068,r*.05,gold));turn(-t,()=>star(.67*r,'#ffdc84'));
  }
  S.wonder={
    slash(r,a,b){ribbon(r*.87,a,b,6,'#ce2e44',1);turn(a+b,()=>{ctx.translate(r*.8,0);star(12,gold)})},
    ray(z,f){const L=z.len*(1-.74*f);curve(gold,5,1,0,0,L*.41,55*sin(PI*f),L*.67,-14,L,0);
      curve(white,1,1,0,0,L*.41,55*sin(PI*f),L*.67,-14,L,0);
      oval(L,0,19,29,gold,1,4,z.t*5);halo(L,0,39,gold,.76,true);return true}
  };
  NV.art.bracelets=(g,z,f)=>{
    const r=200-40*sat(f*3);arc(r,0,TAU,gold,.78,2);aegis(78,z.t);
    for(let j of [-1,1]){path('#a7b5ca',1,11,-39,j*33,39,-j*33);path(white,1,2,-39,j*33,39,-j*33)}spark(0,0,30,white,1-f)
  };
  NV.art.olympus=(g,z,f)=>{aegis(86,z.t*2);repeat(8,.4,i=>{ribbon(380*sat(z.t/.3),0,.8,24,gold,.85);spark(380,0,16,white,1-f)});arc(380,0,TAU,gold,.68,2)};
  function speedBolt(r){path(gold,1,0,-r,r*.84,-r*.16,-r*.1,-r*.41,-r*.1,r,-r*.86,r*.21,0,r*.42,0)}
  S.flash={
    slash(r,a,b){turn(a+b,()=>{ctx.translate(r*.76,0);speedBolt(14)})},
    ray(z){jets(z.len,z.r,'#ff4e21',z.t);lightning(z.len,z.r*.9,z.t,gold);return true},
    pool(z,f,r){if(z.k==='vortex')repeat(4,z.t*7,i=>{ribbon(r-i*21,0,3.8,11,i%2?gold:red,.86);
        turn(.5,()=>{ctx.translate(r-i*21,0);ctx.rotate(2.4);speedBolt(16)});
        if(NV.fxOn())path('#ffe898',.92,2,38,10,57,-4,52,5,109,-16)});
      else repeat(8,z.t*1.4,i=>{ribbon(r*.97,0,.72,13,gold,.8);ctx.translate(102+i%3*126,0);speedBolt(18)});return true}
  };
  NV.art.mass=(g,z,f)=>{g.rotate(z.a);jets(380,40,gold,z.t);lightning(380,38,z.t,red);spark(380,0,44,white,1-f)};
  S.aquaman={
    slash(r,a,b){turn(a+b,()=>{path(gold,1,4,0,0,r,0);for(let i of [-1,1])path(gold,1,3,r-34,0,r-24,i*13,r-7,i*13)})},
    pet(z){ctx.rotate(z.a||0);for(let j of [-1,1])path(aqua,.82,1.7,-38,j*17,4,j*7);ctx.rotate(-(z.a||0))},
    pool(z,f,r){if(z.k!=='vortex')return false;repeat(5,z.t*2,()=>{ribbon(r,0,1.6,16,aqua,.83);ribbon(r*.74,.7,1.8,8,white,.75)});
      oval(0,0,r*.32,r*.29,'#04344e',.96);oval(0,0,r*.24,r*.12,'#ffc554');oval(0,0,r*.05,r*.12,'#041022');spark(11,-9,10,white,1);;return true}
  };
  NV.art.tide=(g,z,f)=>{g.rotate(z.a);const d=300*(.3+.7*Math.sqrt(f));ribbon(d,-.6,1.2,72,'#0e99d5',.82);ribbon(d,-.6,1.2,15,aqua,.94);
    for(let i=0;i<15;i++)turn(-.56+.08*i,()=>oval(d-7*sin(z.t*12+i),0,6,10,white,.84))};

  shape('wildCard',(b,r,t)=>{ctx.rotate(t*10);ctx.fillStyle='#faf0ff';ctx.fillRect(-r*.8,-r,r*1.6,r*2);diamond(0,0,r*.56,r*.75,'#772ebd');path('#59ff3d',1,1.5,-3,0,0,2,3,0)});
  S.jokerdc={
    pool(z,f,r){if(z.k!=='field')return false;repeat(9,z.t*.64,i=>oval(r*.59,0,r*.36,r*.29,i%2?'#61db37':'#a3ec40',.21));
      for(let i of [-1,1])oval(i*r*.31,-r*.24,r*.1,r*.19,'#281344',.95,0,i*.5);
      curve('#57215f',9,.96,-r*.65,0,-r*.43,r*.84,r*.43,r*.84,r*.65,0);curve(white,3,.94,-r*.65,0,-r*.43,r*.84,r*.43,r*.84,r*.65,0);return true},
    pet(z,f){arc(100,-PI/2,-PI/2+TAU*sat(z.t/1.5),z.v===1?'#91ff41':'#d388ff',.78,2);repeat(4,z.t*5,()=>diamond(23,0,4,3,gold))}
  };
  NV.art.bang=(g,z,f)=>{g.rotate(z.a);ribbon(170,-.45,.9,11,gold,.92);path('#fff2c7',1,3,0,0,113,0);path('#a834cd',1,0,87,-35,148,-21,135,0,146,17,87,27);spark(105,0,17,gold,1-f)};
  shape('partyBall',(b,r,t)=>{ctx.rotate(t*7);oval(0,0,r,r,'#48bbff');diamond(0,0,r,r,'#ff3680');spark(0,0,5,white,1);path(gold,1,2,-r,0,-r*1.6,-4)});
  S.harley={
    slash(r,a,b){ribbon(r*.8,a,b,10,'#47bafe',1);for(let i=1;i<5;i++)turn(a+b*i/5,()=>diamond(r*.73,0,6,7,'#ff609c'))},
    pet(z){for(let i of [-1,1])path(i>0?'#62caff':'#fb4597',.96,3,-58,i*10,0,0)},
    aura(Q,t){repeat(6,t*3,i=>diamond(43,0,6,9,i%2?'#ff3888':'#47caff'))}
  };
  NV.art.bat=(g,z,f)=>{g.rotate(z.a-.5+f);path('#bf753d',1,7,0,0,105,0);path('#ffe0a6',1,14,61,0,105,0);for(let i=0;i<4;i++)path(i%2?'#e83364':'#4599ee',1,4,67+i*8,-7,71+i*8,7);spark(110,0,24,white,1-f)};
  NV.art.mallet=(g,z,f)=>{g.rotate(z.a+f*.42);path('#ca974b',1,11,-100,0,0,0);arc(110,0,TAU,'#fe89c2',.94,2);
    repeat(10,z.t*.6,i=>{const d=106*Math.sqrt(f);diamond(d,0,9,5,i%2?'#61eaff':'#ff439f');spark(d+14,0,6,white,1-f)});
    for(let i of [-1,1]){g.fillStyle=i>0?'#229ce4':'#e73172';g.fillRect(-31,i>0?0:-63,62,63);diamond(0,i*31,19,24,night);diamond(0,i*31,10,14,white);path(gold,1,5,-31,i*56,31,i*56);path(white,.65,2,-27,0,-27,i*52);
      path('#44133c',.67,6,28,0,28,i*54);path(white,.98,2,-30,i*62,29,i*62)}};

  shape('sonicDisc',(b,r)=>{for(let i=0;i<3;i++)oval(-i*7,0,r*.36,r-i*1.6,i===0?white:'#78c3ff',1,1.6)});
  shape('towerPulse',(b,r)=>{arc(r,0,TAU,red,.42,1);spark(0,0,10,red,1);path(white,1,2,-20,0,6,0)});
  S.cyborg={
    pet(z){repeat(4,z.t,()=>path(red,.97,2,19,-6,23,-6,23,6,19,6))},
    pool(z,f,r){if(z.k!=='dome')return false;repeat(8,z.t*.35,i=>{
      path(i%2?red:'#8fceff',.86,2,r*.37,0,r*.57,0,r*.67,19,r*.84,19,r*.93,0);
      diamond(r*.93,0,9,9,white);diamond(r*.93,0,6,6,red);
      path('#f5354a',.91,4,r*.63,0,r*.7,-15,r*.88,-15);
      path('#9fd3f9',.84,2,r*.46,0,r*.52,-18,r*.55,-18);
      diamond(r*.38,0,12,9,'#94bcca');diamond(r*.38,0,7,5,'#fc2f55');
      ribbon(r*.73,0,.38,6,'#94d4ff',.85)});return true}
  };
  NV.art.sonar=(g,z,f)=>{g.rotate(z.a);for(let i=0;i<4;i++){const d=260*((f+i*.25)%1);ribbon(d,-.5,1,12,aqua,.96);arc(d,-.5,.5,white,.78,2)}};
  NV.art.boxLink=(g,z,f)=>{g.rotate(z.a);path(red,.8,4,0,0,z.r*.4,0,z.r*.6,8,z.r,0);spark(z.r,0,11,white,1-f)};

  NV.art.foam=(g,z,f)=>{if(NV.fxOn())repeat(7,z.seed,()=>oval(z.r*f,0,2,4,white,1-f))};
  NV.art.echo=(g,z,f)=>{g.rotate(z.a);arc(z.r*f,-.72,.72,aqua,1-f,3)};

  def({ id: 'pantera', name: 'Black Panther', role: 'dano', rare: 'legendario', color: '#a78bfa', body: '#111827', hp: 140, speed: 270, melee: true, reach: 82, dmg: 15, rate: 3.6, weapon: 'Garras de vibranio',
    desc: 'El rey de Wakanda. El traje de vibranio absorbe la energía de los golpes (y de sus propios zarpazos) y la devuelve en una onda morada.',
    atk: { t: 'melee', reach: 82, arc: 1.5, c: '#c4b5fd', look: 'cut', combo: 3, finMul: 1.7, on: () => { P.nvKin = Math.min(100, (P.nvKin || 0) + 4); } },
    ab: ['Descarga cinética', 8, 'Sueltas toda la energía guardada en una onda morada (40 + 2 por cada punto de energía) que empuja.', () => { const k = P.nvKin || 0; cast('kinetic',130+k,.49,'#b495ff'); blast(P.x, P.y, 130 + k, 40 + k * 2, { kb: 30, stun: 0.3 }, '#a78bfa'); pushAll(P.x, P.y, 130 + k, 60); P.nvKin = 0; game.shake = 6 + k / 15; sfx('boom'); }],
    sec: ['Salto de pantera', 7, 'Saltas sobre el enemigo más fuerte cercano y le clavas las garras (90, lo deja débil 4 s).', () => { const e = strong(P.x, P.y, 1, 420)[0]; if (!e) { blink(200);cast('pounce',56,.34,'#c38aff');return; } hopTo(e, 26);cast('pounce',56,.34,'#c38aff',e.x,e.y); hurt(e, 90, { weak: 4, kb: 14 }); P.nvKin = Math.min(100, (P.nvKin || 0) + 15); sfx('claw'); }],
    ult: ['Sobrecarga de vibranio', 'El traje mantiene la energía al máximo y suma 3 de armadura durante 8 s. Al terminar libera una descarga de 180 de daño en un radio de 230.', () => { P.nvKing = 8; P.nvKin = 100; aura(8, 'spark', '#a78bfa'); P.armor += 3; say('¡WAKANDA POR SIEMPRE!', '#c4b5fd', 22); after(8, () => { P.armor -= 3; cast('kinetic',230,.57,'#c38aff'); blast(P.x, P.y, 230, 180, { kb: 40 }, '#c4b5fd'); P.nvKin = 0; game.shake = 12; }); }],
    abEvo: ['Ecos de vibranio', 'La descarga se repite 0,4 s después con la mitad de daño.', () => after(0.4, () => blast(P.x, P.y, 160, 40, null, '#a78bfa'))],
    ultEvo: ['Hierba en forma de corazón', 'Al empezar te curas un 30 %.', () => H.heal(0.3)],
    perks: [['bpK', 'Vibranio reforzado', 'Guardas un 50 % más de energía al recibir golpes.', 2, () => { P.nvKinMul = (P.nvKinMul || 1) * 1.5; }], ['bpS', 'Sigilo de Wakanda', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Los Ancestros', 'Las garras hacen un 30 % más y guardan el doble de energía.', () => { P.wDmg *= 1.3; P.nvKinMul = (P.nvKinMul || 1) * 2; }],
    tick(dt) { if (P.nvKing > 0) { P.nvKing -= dt; P.nvKin = 100; } if ((P._nvHp || P.hp) > P.hp) P.nvKin = Math.min(100, (P.nvKin || 0) + (P._nvHp - P.hp) * 1.5 * (P.nvKinMul || 1)); P._nvHp = P.hp; },
    bar: () => [(P.nvKin || 0) / 100, '#a78bfa', 'Energía cinética'], anims: ['power', 'roar', 'lunge'] });

  // Bruja Escarlata: magia del caos que se acumula en los enemigos y los hechiza
  def({ id: 'bruja', name: 'Bruja Escarlata', role: 'dano', rare: 'legendario', color: '#ef4444', body: '#7f1d1d', hp: 110, speed: 245, dmg: 9, rate: 6, range: 420, weapon: 'Magia del caos',
    desc: 'Wanda Maximoff. Rayos de magia del caos que no fallan y un hechizo que reescribe la realidad.',
    atk: { t: 'beam', c: '#ef4444', len: 420, w: 8, fx: { mark: 2 } },
    ab: ['Hechizo del caos', 9, 'Los enemigos marcados flotan, se encogen de miedo y caen (70) aturdidos 1,2 s.', () => { let n = 0; for (const e of foes(P.x, P.y, 600)) if (e.nvMark > game.t || n < 3) { n++; zone('mark', e.x, e.y, 34, 0.6, { boomAt: 0.55, boomR: 40, boomD: 70, boomFx: { stun: 1.2 }, col: '#ef4444' }); } sfx('magic'); }],
    sec: ['Hex', 10, 'Hechizas a 3 enemigos: luchan a tu lado 6 s.', () => { for (const e of near(P.x, P.y, 3, 420)) {charm(e, 6);if(!big(e))cast('hexMind',30,.8,'#fc1041',e.x,e.y);} say('Hex', '#fca5a5'); }],
    ult: ['No más mutantes', 'A los 0,5 s una onda escarlata inflige 200 de daño en un radio de 650. Elimina a los enemigos normales por debajo del 25 % de vida.', () => { zone('field', P.x, P.y, 60, 1.2, { col: '#dc2626', c2: '#fecaca', nvArtOnly:'rewrite', grow: 700 }); after(0.5, () => { blast(P.x, P.y, 650, 200, { exec: 0.25, kb: 30 }, '#ef4444'); game.flash = 0.4; game.shake = 14; }); say('No más mutantes.', '#fecaca', 22); }],
    abEvo: ['Caos persistente', 'Los que caen quedan marcados de nuevo.', () => { for (const e of foes(P.x, P.y, 600)) e.nvMark = game.t + 2; }],
    ultEvo: ['Darkhold', 'Después de la ola, 6 rayos del caos a los más fuertes (120).', () => after(1, () => { for (const e of strong(P.x, P.y, 6, 650)) hurt(e, 120, { stun: 0.4 }); })],
    perks: [['wsC', 'Caos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['wsR', 'Westview', 'Hex se recarga un 20 % antes.', 2, () => { P.cdMult *= 0.9; }]],
    leg: ['Ser del caos', 'El rayo es un 40 % más fuerte y llega más lejos.', () => { P.wDmg *= 1.4; P.reachMult = (P.reachMult || 1) * 1.2; }],
    anims: ['cast', 'power', 'castp'] });

  // Loki (normal): ilusiones, puñales y cambio de forma. Variante «Dios de las Historias» con las ramas del tiempo.
  def({ id: 'loki', name: 'Loki', role: 'dano', rare: 'legendario', color: '#22c55e', body: '#166534', hp: 115, speed: 260, dmg: 12, rate: 3.6, weapon: 'Puñales',
    desc: 'El dios del engaño. Lanza puñales, deja copias suyas que explotan y cambia de sitio con ellas.',
    skinName: 'Loki', skinDesc: 'El Loki de siempre: cuernos dorados, puñales e ilusiones.',
    atk: { t: 'shot', o: { f: 'lokiRune', c: '#86efac', c2: '#facc15', sp: 900, r: 5 }, n: 2, cone: 0.14, snd: 'knife' },
    ab: ['Ilusión', 8, 'Dejas una copia tuya que atrae a los enemigos 4 s y explota en llamas verdes (90). Tú te vuelves invisible 1,5 s.', () => { const z = zone('pet', P.x, P.y, 16, 4, { art: 'lokiclone', col: '#22c55e', taunt: 1, boomAt: 3.9, boomR: 130, boomD: 90 }); P.stealth = Math.max(P.stealth || 0, 1.5); blink(120); sfx('smoke'); }],
    sec: ['Cambio de sitio', 6, 'Cambias de sitio con tu última ilusión y aturdes a los de alrededor (40).', () => { const c = mine('pet').filter(z => z.art === 'lokiclone').pop(); cast('swapGate',44,.45,'#49e68a');if (!c){blink(220);cast('swapGate',44,.45,'#49e68a');return;} const x = P.x, y = P.y; P.x = c.x; P.y = c.y; c.x = x; c.y = y; cast('swapGate',63,.45,'#49e68a'); blast(P.x, P.y, 110, 40, { stun: 0.8 }, '#22c55e'); }],
    ult: ['Glorioso propósito', 'Salen 5 Lokis variantes (Kid Loki, el Loki cocodrilo, el Loki presidente, Sylvie y el clásico) que luchan 10 s.', () => { for (let k = 0; k < 5; k++) { const a = k * TAU / 5; zone('pet', P.x + Math.cos(a) * 50, P.y + Math.sin(a) * 50, k === 1 ? 13 : 15, 10, { art: 'lokivar', v: k, seek: 260, bite: 34, bev: 0.5, col: '#22c55e', a }); } say('¡Glorioso propósito!', '#86efac', 22); sfx('magic'); }],
    abEvo: ['Dos ilusiones', 'Sale una segunda ilusión al otro lado.', () => { const a = P.angle + Math.PI / 2; zone('pet', P.x + Math.cos(a) * 80, P.y + Math.sin(a) * 80, 16, 4, { art: 'lokiclone', col: '#22c55e', boomAt: 3.9, boomR: 130, boomD: 90 }); }],
    ultEvo: ['Variantes furiosas', 'Las variantes estallan al acabar (80).', () => after(9.9, () => { for (const z of mine('pet')) if (z.art === 'lokivar') blast(z.x, z.y, 90, 80, null, '#22c55e', 1); })],
    perks: [['lkD', 'Puñales afilados', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lkE', 'Embaucador', 'La ilusión se recarga un 15 % antes.', 2, () => { P.abCdMult *= 0.85; }]],
    leg: ['Rey de Asgard', 'Lanzas un puñal más y haces un 25 % más de daño.', () => { P.extraProj = (P.extraProj || 0) + 1; P.wDmg *= 1.25; }],
    anims: ['vanish', 'call', 'force'],
    skins: [{ id: 'nvlokit', name: 'Loki, Dios de las Historias', short: 'Dios de las Historias', color: '#4ade80', body: '#14532d', weapon: 'Ramas del tiempo',
      desc: 'El final de la temporada 2: Loki en el trono al final del Telar, sosteniendo las ramas del tiempo con las manos. Hilos verdes que salen de él como raíces.',
      atk: { t: 'beam', c: '#4ade80', len: 460, w: 6, fx: { slow: 0.6 } },
      ab: ['Tejer una rama', 9, 'Una rama del tiempo brota del suelo hacia donde apuntas, enreda y frena a los que toca 5 s (30 por segundo).', () => { const a = P.angle; for (let k = 1; k <= 5; k++) zone('field', P.x + Math.cos(a) * k * 80, P.y + Math.sin(a) * k * 80, 52, 5, { col: '#22c55e', c2: '#bbf7d0', sym: '⌇', dps: 30, slow: 0.7 }); sfx('magic'); }],
      sec: ['Podar', 9, 'Cortas la rama de un enemigo: el más fuerte cercano se queda en el sitio 2 s y recibe 140.', () => { const e = strong(P.x, P.y, 1, 480)[0]; if (!e) return; hurt(e, 140, { stun: 2 }); zone('mark', e.x, e.y, 46, 0.6, { col: '#4ade80' }); }],
      ult: ['Sostener el Telar', 'Te sientas en el trono 7 s: no te puedes mover, pero recibes la mitad de daño y las ramas del tiempo (raíces verdes) salen hacia todos los enemigos de la pantalla (40 por segundo, frenan). Acaba con un pulso que los congela en el tiempo 2 s.', () => { P.nvThrone = 7; P.armor += 4; zone('field', P.x, P.y, 640, 7, { follow: true, col: '#16a34a', c2: '#bbf7d0', dps: 40, slow: 0.6, art: 'telar' }); say('Por todos nosotros.', '#bbf7d0', 22); after(7, () => { P.armor -= 4; P.nvThrone = 0; blast(P.x, P.y, 640, 60, { stun: 2 }, '#4ade80'); game.flash = 0.3; }); }],
      abEvo: ['Ramas que florecen', 'La rama hace un 50 % más de daño.', () => { for (const z of mine('field')) if (z.sym === '⌇') z.dps *= 1.5; }],
      ultEvo: ['Dios de las Historias', 'El pulso final hace 160 de daño.', () => after(7.05, () => blast(P.x, P.y, 640, 160, null, '#4ade80', 1))],
      perks: [['lgR', 'Raíces profundas', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lgT', 'Tiempo sin fin', 'Las ramas se recargan un 15 % antes.', 2, () => { P.abCdMult *= 0.85; }]],
      leg: ['El Telar', 'Las ramas del tiempo hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
      tick(dt) { if (P.nvThrone > 0) { P.nvThrone -= dt; P.vx = 0; P.vy = 0; P.x = P._nvTx ?? P.x; P.y = P._nvTy ?? P.y; } else { P._nvTx = P.x; P._nvTy = P.y; } } }] });

  // Venom: el simbionte crece cuanto más come
  def({ id: 'venom', name: 'Venom', role: 'tanque', rare: 'legendario', color: '#e5e7eb', body: '#0b0b0f', hp: 185, speed: 245, melee: true, reach: 92, dmg: 17, rate: 2.6, weapon: 'Simbionte',
    desc: 'Eddie Brock y el simbionte. Zarcillos negros, una lengua enorme y hambre: crece cada vez que se come a un enemigo.',
    atk: { t: 'melee', reach: 92, arc: 1.7, c: '#0b0b0f', c2: '#e5e7eb', look: 'heavy', combo: 3, finMul: 1.8, finFx: { kb: 30 } },
    ab: ['Zarcillos', 8, 'Lanzas zarcillos en abanico que atraen a los enemigos hacia ti (55).', () => { for (let k = -2; k <= 2; k++) lineHit(P.x, P.y, P.angle + k * 0.25, 300, 22, 55, { pull: { x: P.x, y: P.y, f: 0.7 } }); for (let k = -2; k <= 2; k++) zone('beam', P.x, P.y, 5, 0.35, { a: P.angle + k * 0.25, len: 300, col: '#111827' }); sfx('boomer'); }],
    sec: ['¡Somos Venom!', 10, 'Muerdes al objetivo por 90. Si un enemigo normal tiene menos del 35 % de vida, lo devoras, recuperas 25 y sumas 6 de vida máxima hasta cinco veces.', () => { const e = near(P.x + Math.cos(P.angle) * 50, P.y + Math.sin(P.angle) * 50, 1, 110)[0]; if (!e) return; cast('jaws',45,.46,'#ff3159',e.x,e.y); const kill = e.hp < e.maxHp * 0.35 && !big(e); hurt(e, kill ? e.hp + 1 : 90, { exec: 0.35 }); if (kill) { heal(25); P.nvGrow = Math.min(5, (P.nvGrow || 0) + 1); P.maxHp += 6; pop(e.x, e.y, '¡ÑAM!', '#e5e7eb', 20); } sfx('bite'); }],
    ult: ['Simbionte desatado', 'El simbionte se expande 8 s: pegas en todo tu alrededor, robas vida y los zarcillos atrapan a los que se acercan.', () => { P.nvFeral = 8; aura(8, 'flame', '#1f2937'); buff(8, true, true); P.lifesteal = (P.lifesteal || 0) + 0.12; zone('dome', P.x, P.y, 150, 8, { follow: true, col: '#111827', c2: '#e5e7eb', pulse: 0.6, pr: 150, pd: 35, pfx: { pull: { x: 0, y: 0, f: 0 } } }); say('¡SOMOS VENOM!', '#f8fafc', 24); after(8, () => { P.lifesteal -= 0.12; }); }],
    abEvo: ['Zarcillos espinosos', 'Los zarcillos aturden 0,6 s.', () => { for (const e of foes(P.x, P.y, 300)) if (Math.abs(angDiff(Math.atan2(e.y - P.y, e.x - P.x), P.angle)) < 0.6) stun(e, 0.6); }],
    ultEvo: ['Hambre', 'Al empezar te comes a los más débiles cerca (hasta 3).', () => { for (const e of foes(P.x, P.y, 200).filter(e => !big(e) && e.hp < e.maxHp * 0.5).slice(0, 3)) hurt(e, e.hp + 1); }],
    perks: [['vnH', 'Hambre', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }], ['vnF', 'Fauces', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Rey de los simbiontes', 'Robas vida con cada golpe y los golpes hacen un 25 % más.', () => { P.lifesteal = (P.lifesteal || 0) + 0.08; P.wDmg *= 1.25; }],
    tick(dt) { if (P.nvFeral > 0) P.nvFeral -= dt; P.nvSize = 1 + (P.nvGrow || 0) * 0.04 + (P.nvFeral > 0 ? 0.15 : 0); },
    bar: () => [(P.nvGrow || 0) / 5, '#e5e7eb', 'Tamaño'], anims: ['throw', 'roar', 'lunge'] });

  // Rocket y Groot: Rocket dispara, Groot protege
  def({ id: 'rocket', name: 'Rocket y Groot', role: 'apoyo', rare: 'epico', color: '#ea580c', body: '#7c4a2d', hp: 140, speed: 240, dmg: 8, rate: 9, range: 560, weapon: 'Cañón enorme',
    desc: 'Un mapache con un cañón demasiado grande y un árbol que solo sabe decir «Yo soy Groot». Rocket dispara y Groot protege.',
    atk: { t: 'shot', o: { f: 'rocketTracer', c: '#fb923c', c2: '#fff7ed', sp: 1100, r: 3.5 }, cone: 0.1, snd: 'rifle' },
    ab: ['Raíces de Groot', 9, 'Groot clava las raíces: un muro de madera delante que para a los enemigos 5 s y les hace daño al tocarlo (25/s).', () => { const p = aim(110); zone('wall', p.x, p.y, 20, 5, { a: P.angle, len: 180, col: '#7c4a2d', dps: 25, blockFoes: 1 }); say('Yo soy Groot.', '#a3e635'); sfx('wall'); }],
    sec: ['Bomba de gravedad', 12, 'Rocket tira una bomba que aspira a los de alrededor 1,5 s y luego revienta (120).', () => { const p = aim(320); zone('vortex', p.x, p.y, 130, 1.6, { pull: 220, col: '#a855f7', c2: '#f3e8ff', sym: '◉', boomAt: 1.5, boomR: 140, boomD: 120 }); sfx('throw'); }],
    ult: ['¡Soy Groot!', 'Durante 8 s disparas más deprisa. Groot cura 12 por segundo a los aliados en un radio de 140 y emite pulsos de 40 que empujan a los enemigos.', () => { P.nvGroot = 8; buff(8, false, false, true); aura(8, 'glow', '#84cc16'); zone('dome', P.x, P.y, 140, 8, { follow: true, col: '#65a30d', c2: '#ecfccb', heal: 12, pulse: 1, pr: 140, pd: 40, pfx: { kb: 30 } }); say('¡YO SOY GROOT!', '#bef264', 24); }],
    abEvo: ['Corteza dura', 'El muro dura 3 s más.', () => { for (const z of mine('wall')) z.life += 3; }],
    ultEvo: ['Flor de Groot', 'Al acabar, Groot suelta esporas que curan un 20 % a todo el equipo.', () => after(8, () => { for (const Q of players) if (!Q.dead) asP(Q, () => H.heal(0.2)); })],
    perks: [['rkB', 'Más balas', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }], ['rkG', 'Raíz profunda', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Guardianes de la Galaxia', 'Las balas atraviesan a 1 enemigo y haces un 25 % más.', () => { P.pierce += 1; P.wDmg *= 1.25; }],
    tick(dt) { if (P.nvGroot > 0) P.nvGroot -= dt; }, anims: ['plant', 'call', 'throw'] });

  // Tormenta: el tiempo cambia a su alrededor
  def({ id: 'tormenta', name: 'Tormenta', role: 'dano', rare: 'epico', color: '#e0f2fe', body: '#111827', hp: 115, speed: 260, dmg: 13, rate: 3.2, weapon: 'Rayos',
    desc: 'Ororo Munroe, de los X-Men. Controla el tiempo: rayos, viento y granizo. Sus ojos se vuelven blancos al usar el poder.',
    atk: (() => { const f = NV.basic({ t: 'shot', o: { f: 'hailBolt', c: '#bae6fd', c2: '#fff', sp: 1400, r: 4, chain: 2 }, snd: 'zap' }); return f; })(),
    ab: ['Ciclón', 9, 'Un torbellino de viento avanza hacia donde apuntas, arrastra a los enemigos y los lanza por los aires (25/s, al final 70).', () => { const a = P.angle; zone('vortex', P.x + Math.cos(a) * 40, P.y + Math.sin(a) * 40, 70, 3, { vx: Math.cos(a) * 180, vy: Math.sin(a) * 180, pull: 160, dps: 25, col: '#bae6fd', c2: '#fff', sym: '🌀', boomAt: 2.9, boomR: 100, boomD: 70, boomFx: { stun: 1 } }); sfx('spin'); }],
    sec: ['Granizo', 10, 'Cae granizo en una zona 4 s: frena y hace 30 por segundo.', () => { const p = aim(300); zone('storm', p.x, p.y, 140, 4, { col: '#e0f2fe', dps: 30, slow: 0.6 }); rain(8, 40, 20, { slow: 0.5 }, '#e0f2fe', 0.3); }],
    ult: ['Diosa de la tormenta', 'Flotas 8 s: una tormenta te sigue y cada medio segundo cae un rayo en un enemigo (60 en área).', () => { aura(8, 'spark', '#bae6fd'); zone('storm', P.x, P.y, 320, 8, { follow: true, col: '#94a3b8' }); rep(16, 0.5, () => { const e = near(P.x, P.y, 1, 420)[0]; if (e) { lightningAt(e.x, e.y, 40 * P.wDmg); stun(e, 0.3); } }); say('¡Diosa de la tormenta!', '#e0f2fe', 22); }],
    abEvo: ['Ojo del huracán', 'El ciclón es un 40 % más grande.', () => { for (const z of mine('vortex')) z.r *= 1.4; }],
    ultEvo: ['Rayos dobles', 'Caen dos rayos cada vez.', () => rep(16, 0.5, () => { const e = near(P.x, P.y, 2, 420)[1]; if (e) lightningAt(e.x, e.y, 30 * P.wDmg); })],
    perks: [['stR', 'Rayos en cadena', 'Los rayos saltan a 1 enemigo más.', 2, () => { P.nvChain = (P.nvChain || 0) + 1; }], ['stV', 'Viento a favor', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Omega', 'Los rayos hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['cast', 'power', 'castp'] });

  // Magneto: hace levitar el metal y lo usa como arma
  def({ id: 'magneto', name: 'Magneto', role: 'tanque', rare: 'legendario', color: '#a855f7', body: '#b91c1c', hp: 160, speed: 235, dmg: 14, rate: 2.8, weapon: 'Magnetismo',
    desc: 'El amo del magnetismo. Lanza trozos de metal, desvía las balas y arranca el metal del suelo.',
    atk: { t: 'shot', o: { f: 'shrapnel', c: '#94a3b8', c2: '#e9d5ff', sp: 720, r: 7, pierce: 1 }, snd: 'throw' },
    ab: ['Campo magnético', 9, 'Las balas enemigas de alrededor se paran en el aire y vuelven contra quien las disparó (25 cada una).', () => { const n = clearShots(P.x, P.y, 260); for (let k = 0; k < n; k++) { const e = near(P.x, P.y, 1, 600)[0]; if (e) shot(Math.atan2(e.y - P.y, e.x - P.x) + rand(-0.2, 0.2), { f: 'returnMetal', d: 25, c: '#c084fc', r: 4, sp: 900 }); } zone('dome', P.x, P.y, 200, 2.5, { follow: true, eat: 1, col: '#a855f7', c2: '#f3e8ff' }); sfx('magic'); }],
    sec: ['Atracción', 9, 'Atraes a todos los enemigos de una zona hacia un punto y los aplastas entre ellos (80).', () => { const p = aim(280); cast('polarity',200,.48,'#d58aff',p.x,p.y); pullAll(p.x, p.y, 200, 0.85, 0.6); blast(p.x, p.y, 80, 80, null, '#a855f7'); }],
    ult: ['Puente del Golden Gate', 'Haces girar una sección del puente durante 3 s. Cada una de las tres ondas inflige 90 de daño y empuja en un radio de 300.', () => { zone('beam', P.x, P.y, 26, 3, { follow: true, a: P.angle, len: 300, col: '#94a3b8', c2: '#e9d5ff' }); // El giro visual se calcula con el tiempo de la zona.
       rep(3, 1, () => blast(P.x, P.y, 300, 90, { kb: 50 }, '#a855f7')); say('¡Tú no puedes con el magnetismo!', '#e9d5ff', 20); game.shake = 10; }],
    abEvo: ['Polos opuestos', 'Al acabar el campo, empuja a todos lejos.', () => after(2.5, () => pushAll(P.x, P.y, 220, 140, 0.5))],
    ultEvo: ['Lluvia de metal', 'Al final caen 8 vigas en los enemigos (90).', () => after(3, () => rain(8, 60, 90, { stun: 0.5 }, '#94a3b8', 0.4))],
    perks: [['mgM', 'Más metal', 'Los trozos atraviesan a 1 enemigo más.', 2, () => { P.pierce += 1; }], ['mgH', 'Casco', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }]],
    leg: ['Señor del magnetismo', 'Los trozos de metal hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['force', 'power', 'castp'] });

  // Ghost Rider: mirada de penitencia y cadena en llamas
  def({ id: 'ghostrider', name: 'Ghost Rider', role: 'dano', rare: 'legendario', color: '#f97316', body: '#111827', hp: 145, speed: 250, melee: true, reach: 140, dmg: 16, rate: 2.4, weapon: 'Cadena en llamas',
    desc: 'El Espíritu de la Venganza: una calavera en llamas con una cadena ardiente. Su mirada hace sentir a los enemigos todo el daño que han hecho.',
    atk: { t: 'melee', reach: 140, arc: 1.2, c: '#f97316', look: 'fire', combo: 3, finMul: 1.7, fx: { burn: 6, bt: 2 } },
    ab: ['Mirada de penitencia', 10, 'Miras fijamente al enemigo más fuerte: se queda quieto 2 s y recibe 60 + un 25 % de la vida que le falta... a ti.', () => { const e = strong(P.x, P.y, 1, 400)[0]; if (!e) return; const d = 60 + (P.maxHp - P.hp) * 1.5; hurt(e, big(e) ? d * 0.6 : d, { stun: 2, burn: 10 }); zone('beam', P.x, P.y, 5, 0.8, { a: Math.atan2(e.y - P.y, e.x - P.x), len: Math.hypot(e.x - P.x, e.y - P.y), col: '#fb923c' }); say('Mira a mis ojos.', '#fdba74'); }],
    sec: ['Rastro de fuego', 8, 'Avanzas 240, infliges 50 de daño y quemas a los alcanzados. El rastro permanece 4 s e inflige 30 por segundo.', () => { const a = P.angle, x = P.x, y = P.y; dash(240, 50, { burn: 10 }, '#f97316', 30); for (let k = 0; k < 5; k++) zone('field', x + Math.cos(a) * k * 50, y + Math.sin(a) * k * 50, 36, 4, { col: '#f97316', c2: '#fde047', dps: 30 }); }],
    ult: ['La moto del infierno', 'Te subes a la moto en llamas 6 s: vas mucho más rápido, atropellas (60) y dejas un rastro de fuego. Al bajar, la cadena gira a tu alrededor (150).', () => { P.nvBike = 6; buff(6, false, true); aura(6, 'flame', '#f97316'); say('¡VENGANZA!', '#fdba74', 24); after(6, () => blast(P.x, P.y, 200, 150, { burn: 15 }, '#f97316')); }],
    abEvo: ['Penitencia en grupo', 'La mirada alcanza también a los 3 más cercanos (la mitad).', () => { for (const e of near(P.x, P.y, 3, 300)) hurt(e, 40, { stun: 1 }); }],
    ultEvo: ['Ruedas de fuego', 'La moto deja un fuego que dura el doble.', () => { P.nvBikeLong = 1; }],
    perks: [['grF', 'Fuego del infierno', 'Las quemaduras hacen un 30 % más.', 2, () => { P.wDmg *= 1.1; }], ['grC', 'Cadena larga', '+12 % de alcance.', 2, () => { P.reachMult = (P.reachMult || 1) * 1.12; }]],
    leg: ['Espíritu de la Venganza', 'La cadena hace un 35 % más y quema más.', () => { P.wDmg *= 1.35; }],
    tick(dt) { if (P.nvBike > 0) { P.nvBike -= dt; P._nvBk = (P._nvBk || 0) - dt; for (const e of foes(P.x, P.y, P.r + 14)) if (!(e._nvRun > game.t)) { e._nvRun = game.t + 0.5; hurt(e, 60, { kb: 40, burn: 10 }); } if (P._nvBk <= 0) { P._nvBk = 0.12; zone('field', P.x, P.y, 26, P.nvBikeLong ? 6 : 3, { col: '#f97316', c2: '#fde047', dps: 20 }); } } },
    anims: ['force', 'call', 'lunge'] });

  // Moon Knight: tres personalidades (Marc, Steven y Jake), cambias con la habilidad
  const MK = [
    NV.basic({ t: 'melee', reach: 86, arc: 1.5, c: '#f8fafc', look: 'punch', combo: 3, finMul: 1.8, finFx: { stun: 0.4 } }),
    NV.basic({ t: 'shot', o: { f: 'moonDart', c: '#e2e8f0', c2: '#fff', sp: 820, r: 6, bounce: 2 }, n: 2, cone: 0.2, snd: 'knife' }),
    NV.basic({ t: 'melee', reach: 70, arc: 1.1, c: '#cbd5e1', look: 'cut', combo: 4, finMul: 2.4, finFx: { exec: 0.15 } }),
  ];
  const MKN = ['Marc Spector', 'Steven Grant', 'Jake Lockley'];
  def({ id: 'moonknight', name: 'Moon Knight', role: 'dano', rare: 'epico', color: '#f8fafc', body: '#e5e7eb', hp: 135, speed: 260, melee: true, reach: 86, dmg: 15, rate: 3, weapon: 'Dardos lunares',
    desc: 'El puño de Khonshu. Tres personalidades en un cuerpo: Marc pega duro, Steven lanza dardos de media luna y Jake es rápido y letal.',
    atk: () => MK[P.nvMk || 0](),
    ab: ['Cambiar de personalidad', 1, 'Pasas a la siguiente personalidad: Marc (puños que aturden), Steven (dardos que rebotan) o Jake (cuchillo con remate).', () => { P.nvMk = ((P.nvMk || 0) + 1) % 3; cast('identity',58,.76,'#fff',P.x,P.y,P.nvMk); say(MKN[P.nvMk], '#f8fafc'); sfx('card'); }],
    sec: ['Golpe de Khonshu', 9, 'Saltas hacia donde apuntas y caes con una media luna en el suelo (110, aturde).', () => { const p = aim(240); P.x = p.x; P.y = p.y; pushOutWalls(P); blast(P.x, P.y, 130, 110, { stun: 0.8 }, '#e2e8f0'); zone('mark', P.x, P.y, 130, 0.7, { col: '#e2e8f0', sym: '☾' }); }],
    ult: ['Avatar de Khonshu', 'Khonshu, con su calavera de pájaro, se aparece en el cielo 6 s: la noche cae y una media luna gigante golpea cada segundo al enemigo más fuerte (150).', () => { zone('field', P.x, P.y, 520, 6, { follow: true, col: '#1e293b', c2: '#f8fafc', sym: '☾' }); rep(6, 1, () => { const e = strong(P.x, P.y, 1, 520)[0]; if (e) { zone('mark', e.x, e.y, 70, 0.4, { col: '#f8fafc', sym: '☾', boomAt: 0.35, boomR: 70, boomD: 150 }); } }); say('Khonshu', '#f8fafc', 22); }],
    abEvo: ['Cambio de golpe', 'Al cambiar, onda de luna a tu alrededor (40).', () => blast(P.x, P.y, 110, 40, null, '#f8fafc')],
    ultEvo: ['Tres en uno', 'Las tres personalidades a la vez: más daño durante la ulti.', () => buff(6, true, true, true)],
    perks: [['mkM', 'Marc', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['mkS', 'Steven', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Puño de Khonshu', 'Todas las personalidades hacen un 30 % más.', () => { P.wDmg *= 1.3; }],
    bar: () => [((P.nvMk || 0) + 1) / 3, '#f8fafc', MKN[P.nvMk || 0]], anims: [null, 'call', 'stomp'] });

  // Omni-Man: el más fuerte, y lo sabe
  def({ id: 'omniman', name: 'Omni-Man', role: 'tanque', rare: 'legendario', color: '#dc2626', body: '#f8fafc', hp: 190, speed: 265, melee: true, reach: 80, dmg: 22, rate: 2.2, weapon: 'Puños',
    desc: 'Nolan Grayson, viltrumita. Pega tan fuerte que los enemigos salen volando. Agarra a uno y lo usa para golpear a los demás.',
    atk: { t: 'melee', reach: 80, arc: 1.3, c: '#fecaca', look: 'punch', combo: 3, finMul: 2, finFx: { kb: 70 } },
    ab: ['Agarre viltrumita', 8, 'Agarras al de delante, vuelas con él y lo estampas contra el suelo más adelante (140; 60 a los de alrededor).', () => { const e = near(P.x + Math.cos(P.angle) * 50, P.y + Math.sin(P.angle) * 50, 1, 120)[0]; dash(220, 0, null, '#dc2626', 20); if (e && !big(e)) { e.x = P.x + Math.cos(P.angle) * 24; e.y = P.y + Math.sin(P.angle) * 24; } if (e) hurt(e, 140, { stun: 1 }); blast(P.x, P.y, 120, 60, { kb: 40 }, '#fecaca'); game.shake = 8; sfx('punch'); }],
    sec: ['Embestida aérea', 8, 'Despegas y atraviesas a todos en línea a velocidad supersónica (100).', () => dash(360, 100, { kb: 60 }, '#dc2626', 36)],
    ult: ['¡Piensa, Mark!', 'Te elevas y caes como un meteorito donde apuntas: cráter enorme (220) y onda que tira a todos.', () => { const p = aim(420); P.hurtCd = Math.max(P.hurtCd || 0, 1); zone('mark', p.x, p.y, 220, 0.8, { col: '#dc2626', boomAt: 0.75, boomR: 220, boomD: 220, boomFx: { kb: 90, stun: 1 } }); after(0.75, () => { P.x = p.x; P.y = p.y; pushOutWalls(P); game.shake = 18; game.flash = 0.3; }); say('¡PIENSA, MARK!', '#fecaca', 24); }],
    abEvo: ['Lanzamiento', 'Después de estamparlo, sale otra onda (60).', () => after(0.25, () => blast(P.x, P.y, 160, 60, { kb: 50 }, '#dc2626'))],
    ultEvo: ['Imperio viltrumita', 'Después del cráter, 6 s de más daño y velocidad.', () => after(0.8, () => buff(6, true, true))],
    perks: [['omF', 'Fuerza viltrumita', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['omR', 'Regeneración', '+1 de vida por segundo.', 2, () => { P.regen = (P.regen || 0) + 1; }]],
    leg: ['Conquistador', 'Los puños hacen un 30 % más y recibes un 15 % menos.', () => { P.wDmg *= 1.3; P.armor += 2; }],
    anims: ['lunge', 'stomp', 'charge'] });

  // ================================================ DC
  def({ id: 'wonder', name: 'Wonder Woman', role: 'tanque', rare: 'legendario', color: '#facc15', body: '#b91c1c', hp: 170, speed: 255, melee: true, reach: 92, dmg: 18, rate: 2.6, weapon: 'Espada y escudo',
    desc: 'Diana de Temiscira. Espada, escudo, brazaletes que paran las balas y el Lazo de la Verdad.',
    atk: { t: 'melee', reach: 92, arc: 1.5, c: '#fde68a', look: 'cut', combo: 3, finMul: 1.8 },
    ab: ['Lazo de la Verdad', 8, 'Lanzas el lazo dorado: atrapa al de delante, lo trae y lo deja sin atacar 3 s (60).', () => { const e = near(P.x + Math.cos(P.angle) * 120, P.y + Math.sin(P.angle) * 120, 1, 200)[0]; zone('beam', P.x, P.y, 4, 0.5, { a: e ? Math.atan2(e.y - P.y, e.x - P.x) : P.angle, len: e ? Math.hypot(e.x - P.x, e.y - P.y) : 280, col: '#fde047' }); if (e) { hurt(e, 60, { stun: 3, pull: { x: P.x + Math.cos(P.angle) * 40, y: P.y + Math.sin(P.angle) * 40, f: 0.9 } }); } sfx('boomer'); }],
    sec: ['Brazaletes de sumisión', 6, 'Despejas los proyectiles en un radio de 200 y obtienes escudo durante 1,5 s. Al soltar los brazaletes infliges 70 en un radio de 160.', () => { cast('bracelets',200,1.5,'#ffeb9c').follow=true; guard(1.5); clearShots(P.x, P.y, 200); after(1.5, () => blast(P.x, P.y, 160, 70, { kb: 40 }, '#e5e7eb')); sfx('wall'); }],
    ult: ['Golpe de los dioses', 'Cruzas los brazaletes y sale un estallido divino que lo arrasa todo (170) y te da escudo 2 s.', () => { guard(2); zone('field', P.x, P.y, 60, 0.8, { col: '#fde047', c2: '#fff', nvArtOnly:'olympus', grow: 420 }); after(0.3, () => { blast(P.x, P.y, 380, 170, { kb: 80, stun: 1 }, '#fde047'); game.flash = 0.35; game.shake = 14; }); say('¡Por Temiscira!', '#fde68a', 22); }],
    abEvo: ['Lazo doble', 'El lazo atrapa a un segundo enemigo.', () => { const e = near(P.x, P.y, 2, 240)[1]; if (e) hurt(e, 40, { stun: 2 }); }],
    ultEvo: ['Égida', 'El escudo dura 3 s más.', () => guard(5)],
    perks: [['wwA', 'Amazona', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['wwB', 'Brazaletes de plata', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }]],
    leg: ['Diosa de la guerra', 'La espada hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['throw', 'power', 'force'] });

  def({ id: 'flash', name: 'Flash', role: 'dano', rare: 'legendario', color: '#facc15', body: '#dc2626', hp: 105, speed: 330, melee: true, reach: 72, dmg: 8, rate: 9, weapon: 'Puños a supervelocidad',
    desc: 'Barry Allen, el hombre más rápido del mundo. Golpes tan seguidos que no se ven y rayos amarillos detrás de él.',
    atk: { t: 'melee', reach: 72, arc: 1.4, c: '#fde047', look: 'elec', combo: 5, finMul: 1.5 },
    ab: ['Puñetazo de masa infinita', 9, 'Corres en círculo para coger velocidad y sueltas un puñetazo que lo atraviesa todo en línea (180).', () => { aura(0.6, 'spark', '#facc15'); after(0.5, () => { cast('mass',380,.36,'#ffde25'); lineHit(P.x, P.y, P.angle, 380, 40, 180, { kb: 80, stun: 0.6 }); dash(200, 0, null, '#facc15', 28); game.shake = 10; }); sfx('dash'); }],
    sec: ['Torbellino', 9, 'Corres en círculos a toda velocidad: un tornado que aspira a los enemigos y les quita el aire (20/s, 3 s).', () => zone('vortex', P.x, P.y, 140, 3, { follow: true, pull: 140, dps: 20, col: '#fde047', c2: '#fff' })],
    ult: ['La Fuerza de la Velocidad', 'El tiempo casi se para 6 s: los enemigos van a cámara lenta y tú pegas más fuerte y más rápido.', () => { for (const e of foes(P.x, P.y, 900)) e.slow = Math.max(e.slow || 0, 0.9); rep(12, 0.5, () => { for (const e of foes(P.x, P.y, 900)) e.slow = Math.max(e.slow || 0, 0.9); }); buff(6, true, true, true); aura(6, 'spark', '#facc15'); zone('field', P.x, P.y, 900, 6, { follow: true, col: '#facc15', c2: '#fff' }); say('¡Speed Force!', '#fde047', 22); }],
    abEvo: ['Masa infinita doble', 'Un segundo puñetazo justo detrás (90).', () => after(0.8, () => lineHit(P.x, P.y, P.angle, 300, 30, 90, { kb: 50 }))],
    ultEvo: ['Viaje en el tiempo', 'Al acabar vuelves a tener toda la vida que tenías al empezar.', () => { const hp = P.hp; after(6, () => { P.hp = Math.max(P.hp, hp); }); }],
    perks: [['flV', 'Más rápido', '+10 % de velocidad.', 2, () => { P.speed *= 1.1; }], ['flG', 'Golpes seguidos', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }]],
    leg: ['Velocidad terminal', 'Los golpes hacen un 30 % más y vas aún más rápido.', () => { P.wDmg *= 1.3; P.speed *= 1.1; }],
    anims: ['charge', 'power', 'spin'] });

  def({ id: 'aquaman', name: 'Aquaman', role: 'tanque', rare: 'epico', color: '#f97316', body: '#15803d', hp: 170, speed: 245, melee: true, reach: 120, dmg: 17, rate: 2.4, weapon: 'Tridente',
    desc: 'Arthur Curry, rey de la Atlántida. Tridente dorado, olas que empujan y las criaturas del mar a su lado.',
    atk: { t: 'melee', reach: 120, arc: 1, c: '#fde047', look: 'water', combo: 3, finMul: 1.8, finFx: { kb: 40 } },
    ab: ['Tridente de Atlan', 9, 'Invocas una ola frontal que alcanza 300, inflige 70 de daño, empuja y ralentiza.', () => { cast('tide',300,.7,'#96edff'); cone(300, 1.2, 70, { kb: 80, slow: 0.6 }); for (let k = 0; k < 4; k++) zone('field', P.x + Math.cos(P.angle) * (60 + k * 60), P.y + Math.sin(P.angle) * (60 + k * 60), 50 + k * 10, 0.7, { nvArtOnly:'foam', col: '#38bdf8', c2: '#e0f2fe' }); sfx('frost'); }],
    sec: ['Tiburones', 12, 'Llamas a 3 tiburones que persiguen y muerden a los enemigos 8 s (30).', () => pet('shark', 3, 8, { r: 13, bite: 30, seek: 300, col: '#64748b' })],
    ult: ['El Kraken', 'Unos tentáculos gigantes salen del suelo donde apuntas, agarran a todo lo que hay y lo aplastan (25/s durante 5 s y 100 al final).', () => { const p = aim(300); zone('vortex', p.x, p.y, 200, 5, { pull: 90, dps: 25, col: '#0e7490', c2: '#a5f3fc', art: 'kraken', boomAt: 4.9, boomR: 200, boomD: 100 }); say('¡Por la Atlántida!', '#a5f3fc', 22); game.shake = 8; }],
    abEvo: ['Marea alta', 'La ola llega un 30 % más lejos.', () => cone(380, 1, 30, { kb: 40 })],
    ultEvo: ['Ejército del mar', 'Salen también 2 tiburones.', () => pet('shark', 2, 8, { r: 13, bite: 30, seek: 300, col: '#64748b' })],
    perks: [['aqT', 'Tridente de Poseidón', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['aqP', 'Piel atlante', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Rey de los siete mares', 'El tridente hace un 30 % más y llega más lejos.', () => { P.wDmg *= 1.3; P.reachMult = (P.reachMult || 1) * 1.15; }],
    anims: ['slam', 'call', 'call'] });

  def({ id: 'jokerdc', name: 'El Joker', role: 'dano', rare: 'legendario', color: '#22c55e', body: '#7e22ce', hp: 110, speed: 255, dmg: 12, rate: 3.2, weapon: 'Pistola de «BANG»',
    desc: 'El Príncipe Payaso del Crimen, el enemigo de Batman. Pistola con bandera de «BANG», cartas, gas de la risa y una flor que echa ácido.',
    atk: { t: 'shot', o: { f: 'wildCard', c: '#a855f7', c2: '#22c55e', sp: 860, r: 6 }, snd: 'card' },
    ab: ['Gas de la risa', 9, 'Una nube verde 4 s: los de dentro se ríen sin parar (no atacan, van lentos y reciben 20 por segundo).', () => { const p = aim(240); zone('field', p.x, p.y, 120, 4, { col: '#22c55e', c2: '#bbf7d0', sym: 'JA', dps: 20, slow: 0.7, pulse: 1, pr: 120, pd: 0, pfx: { stun: 0.9 } }); sfx('smoke'); }],
    sec: ['¡BANG!', 7, 'La bandera salta en un cono frontal de alcance 170. Inflige 80 de daño, empuja y aturde durante 0,8 s.', () => { cast('bang',170,.45,'#ffca1c'); cone(170, 0.9, 80, { kb: 70, stun: 0.8 }); pop(P.x + Math.cos(P.angle) * 70, P.y + Math.sin(P.angle) * 70, 'BANG!', '#facc15', 26); sfx('boom'); }],
    ult: ['El chiste final', 'Repartes regalos sorpresa por toda la zona (8): cada uno es una bomba, gas de la risa o un muñeco de cuerda que muerde. Explotan a la vez (60).', () => { const L = foes(P.x, P.y, 520).slice(0, 8); while (L.length < 8) { const a = Math.random() * TAU; L.push({ x: P.x + Math.cos(a) * rand(80, 320), y: P.y + Math.sin(a) * rand(80, 320) }); } L.forEach((e, i) => zone('pet', e.x, e.y, 13, 1.6, { art: 'gift', v: i % 3, col: '#a855f7', boomAt: 1.5, boomR: 100, boomD: 60, boomFx: i % 3 === 1 ? { stun: 1.5 } : { kb: 50 } })); say('¿Por qué tan serio?', '#bbf7d0', 22); }],
    abEvo: ['Gas más denso', 'La nube es un 30 % más grande.', () => { for (const z of mine('field')) if (z.sym === 'JA') z.r *= 1.3; }],
    ultEvo: ['Sorpresa doble', 'Repartes 4 regalos más.', () => after(0.2, () => rain(4, 90, 50, null, '#a855f7', 1.4))],
    perks: [['jkC', 'Cartas trucadas', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }], ['jkR', 'Risa', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Agente del caos', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    rotulo: ['comic'], anims: ['throw', 'call', 'castp'] });

  def({ id: 'harley', name: 'Harley Quinn', role: 'dano', rare: 'epico', color: '#f472b6', body: '#1e3a8a', hp: 125, speed: 270, melee: true, reach: 92, dmg: 16, rate: 3, weapon: 'Bate de béisbol',
    desc: 'Harleen Quinzel. Un bate, un mazo gigante, coletas de dos colores y cero miedo.',
    atk: { t: 'melee', reach: 92, arc: 1.6, c: '#f472b6', c2: '#60a5fa', look: 'heavy', combo: 3, finMul: 2, finFx: { kb: 90 } },
    ab: ['¡Home run!', 8, 'Cargas el bate y mandas al de delante volando: choca con otros y les hace daño (110 al primero, 60 a los que golpea).', () => { const e = near(P.x + Math.cos(P.angle) * 50, P.y + Math.sin(P.angle) * 50, 1, 110)[0]; cast('bat',110,.3,'#ec456c'); if (!e) return cone(110, 1, 60, { kb: 60 }); hurt(e, 110, { kb: 0 }); if (!big(e)) { const a = P.angle; zone('pet', e.x, e.y, e.r, 0.6, { art: 'flyfoe', vx: Math.cos(a) * 700, vy: Math.sin(a) * 700, bite: P.evoAb ? 90 : 60, bev: 0.1, bn: 4, bfx: { kb: 40 }, col: '#f472b6' }); const L = P.evoAb ? 420 : 300; e.x += Math.cos(a) * L; e.y += Math.sin(a) * L; pushOutWalls(e); stun(e, 1); } pop(P.x, P.y - 10, '¡HOME RUN!', '#f472b6', 20); sfx('punch'); }],
    sec: ['Mazo gigante', 9, 'Sacas el mazo y das un golpe enorme delante (140, aturde 1 s).', () => { const p = aim(80); cast('mallet',110,.42,'#ed456b',p.x,p.y); blast(p.x, p.y, 110, 140, { stun: 1 }, '#f472b6'); game.shake = 9; sfx('boom'); }],
    ult: ['Fiesta de Harley', 'Lanzas 10 bombas de confeti y purpurina en todas direcciones (90 cada una) y te ríes 6 s: más velocidad y daño.', () => { ringShots(10, { f: 'partyBall', d: 30, c: '#f472b6', c2: '#60a5fa', r: 8, sp: 420, boom: 90, bd: 90, life: 0.8 }); buff(6, true, true); aura(6, 'spark', '#f472b6'); say('¡Hora de la fiesta, cariño!', '#fbcfe8', 22); }],
    abEvo: ['Rebote', 'El enemigo vuela más lejos y hace más daño al chocar.'],
    ultEvo: ['Más purpurina', 'Las bombas dejan una nube que frena.', () => after(0.8, () => { for (let k = 0; k < 10; k++) { const a = k * TAU / 10; zone('field', P.x + Math.cos(a) * 330, P.y + Math.sin(a) * 330, 60, 3, { col: '#f472b6', slow: 0.6 }); } })],
    perks: [['hqB', 'Bate de clavos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['hqP', 'Patines', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Reina de Gotham', 'El bate hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['charge', 'throw', 'slam'] });

  def({ id: 'cyborg', name: 'Cyborg', role: 'apoyo', rare: 'epico', color: '#ef4444', body: '#94a3b8', hp: 150, speed: 235, dmg: 13, rate: 3, weapon: 'Cañón sónico',
    desc: 'Victor Stone: medio hombre, medio máquina. Cañón sónico en el brazo, ojo rojo y conexión a cualquier aparato.',
    atk: { t: 'shot', o: { f: 'sonicDisc', c: '#60a5fa', c2: '#e0f2fe', sp: 760, r: 9, pierce: 1, kb: 10 }, snd: 'zap' },
    ab: ['Onda sónica', 9, 'El cañón suelta un pulso sónico en cono que aturde (70).', () => { cast('sonar',260,.45,'#6adaff'); cone(260, 1, 70, { stun: 1, kb: 40 }); for (let k = 1; k <= 3; k++) zone('mark', P.x + Math.cos(P.angle) * k * 70, P.y + Math.sin(P.angle) * k * 70, 30 + k * 18, 0.4, { nvArtOnly:'echo',a:P.angle,col: '#60a5fa' }); sfx('beam'); }],
    sec: ['Torreta de apoyo', 12, 'Despliegas una torreta durante 8 s. Cada disparo inflige 20 de daño.', () => { const p = aim(60); zone('pet', p.x, p.y, 14, 8, { art: 'turret', col: '#ef4444', shoot: 0.35, sd: 20, sf: 'towerPulse', sr: 420 }); say('Conectado.', '#fca5a5'); }],
    ult: ['Caja Madre', 'Otorgas 1,5 s de escudo al equipo. Durante 6 s curas 10 por segundo en un radio de 220 y lanzas 12 descargas de 35 contra hasta tres enemigos a distancia 320.', () => { zone('dome', P.x, P.y, 220, 6, { follow: true, col: '#ef4444', c2: '#fee2e2', heal: 10 }); for (const Q of players) if (!Q.dead) Q.shield = Math.max(Q.shield || 0, 1.5); rep(12, 0.5, () => { for (const e of near(P.x, P.y, 3, 320)) {cast('boxLink',Math.hypot(e.x-P.x,e.y-P.y),.23,'#ed233b',P.x,P.y,Math.atan2(e.y-P.y,e.x-P.x));hurt(e, 35, { slow: 0.5 });} }); say('¡Booyah!', '#fecaca', 22); }],
    abEvo: ['Sobrecarga', 'La onda llega más lejos.', () => cone(340, 0.7, 30, { kb: 30 })],
    ultEvo: ['Tecnología apokolipsiana', 'Al acabar, todos se curan un 20 %.', () => after(6, () => { for (const Q of players) if (!Q.dead) asP(Q, () => H.heal(0.2)); })],
    perks: [['cyC', 'Cañón mejorado', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['cyA', 'Armadura', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }]],
    leg: ['Liga de la Justicia', 'El cañón atraviesa a 2 enemigos más y hace un 25 % más.', () => { P.pierce += 2; P.wDmg *= 1.25; }],
    anims: ['force', 'plant', 'power'] });
})();
