'use strict';
// =============================================================== Elenco · videojuegos (Overwatch, Arcane, Nintendo, Pokémon y otros)
// Kits con el motor de elenco.js.
(() => {
  const { def, hurt, status, blast, cone, lineHit, beam, dash, blink, shot, fan, ringShots, zone, mine, aura, buff, guard, cure, clearShots, pullAll, pushAll, rep, after, say, pop, rain, foes, near, strong, big } = NV;
  const aim = d => H.aim(d);
  const angTo = e => Math.atan2(e.y - P.y, e.x - P.x);
  const hopTo = (e, back) => { const a = Math.atan2(P.y - e.y, P.x - e.x); const x = e.x + Math.cos(a) * (back || 30), y = e.y + Math.sin(a) * (back || 30); if (!obstacleAt(x, y)) { P.x = clamp(x, P.r, WORLD.w - P.r); P.y = clamp(y, P.r, WORLD.h - P.r); } P.angle = Math.atan2(e.y - P.y, e.x - P.x); P.hurtCd = Math.max(P.hurtCd || 0, 0.3); };
  const pet = (art, n, life, o) => { for (let k = 0; k < n; k++) { const a = P.angle + (k - (n - 1) / 2) * 0.9; zone('pet', P.x + Math.cos(a) * 40, P.y + Math.sin(a) * 40, o.r || 14, life, Object.assign({ art, seek: 250, bite: 26, bev: 0.5, a: P.angle }, o)); } };

  // ================================================ Overwatch
  // Videojuegos I · efectos en coordenadas de combate.
  const {signatures:S,shape,visual,halo,ink,oval,arc,path,spark,lightning,ribbon,sat}=NV.paint;
  const {cos,sin,PI}=Math,ice='#a5edff',snow='#fff',gold='#ffd34d',pink='#ff469e',mint='#6bffb1',blue='#308dff',coal='#15203a';
  function cast(id,r,life,c,x=P.x,y=P.y,a=P.angle){return visual(id,x,y,r,life,c,a)}
  function at(x,y,a,fn){ctx.save();ctx.translate(x,y);ctx.rotate(a);fn();ctx.restore()}
  function around(n,a,fn){for(let i=0;i<n;i++)at(0,0,a+i*TAU/n,()=>fn(i))}
  function gem(x,y,w,h,c){path(c,1,0,x-w,y,x,y-h,x+w,y,x,y+h)}
  function curve(c,w,alpha,...p){ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.bezierCurveTo(...p.slice(2));ink(c,alpha,w)}
  function polygon(n,r,c,a,w=0){
    ctx.beginPath();for(let i=0;i<n;i++)ctx.lineTo(r*cos(i*TAU/n),r*sin(i*TAU/n));ctx.closePath();ink(c,a,w)
  }
  function glove(x,y,r,c,trim){
    at(x,y,0,()=>{
      oval(-r*.36,0,r,r*.87,c);path(trim,1,5,-r,-r*.68,-r,r*.68);
      for(let j=-3;j<=3;j+=2){
        oval(r*.28,r*.24*j,r*.64,r*.29,c);oval(r*.28,r*.24*j,r*.64,r*.29,'#271b31',.8,1.3);
        path(trim,.88,2,r*.18,j*r*.24,r*.54,j*r*.24)
      }
      oval(-r*.25,r*.78,r*.58,r*.31,c,.98,0,-.55);halo(0,0,r*1.35,trim,.32);
    })
  }
  function pulse(L,w,t,c){
    for(let i of [-1,1])path(c,.69,0,0,i*w,L,i*w*.45,L,0,0,i*w*.68);
    if(NV.fxOn())for(let j=0;j<7;j++){
      const x=L*((t*2+j*.37)%1),y=w*sin(j*9);
      path(snow,.82,1,x,y,Math.min(L,x+28),y)
    }
  }
  function dart(r,c){
    path('#273953',1,3,-r*4,0,r,0);path(c,1,1.3,-r*4,-1,r,-1);
    path(snow,1,0,r*2,0,-r,-r,0,0,-r,r);
    for(let i of [-1,1])path(c,.97,0,-r*3,0,-r*4.8,i*r,-r*3.4,i*r,-r*2,0)
  }
  shape('stormBow',(b,r)=>dart(r,ice));
  shape('scatter',(b,r,t)=>{dart(r,'#69ccff');gem(0,0,r*1.6,r,blue);spark(2,0,r,snow,1,t*5)});
  S.hanzo={pool(z,f,r){
    arc(r*((z.t*.85)%1),0,TAU,ice,.9,3);arc(r*((z.t*.85+.5)%1),0,TAU,blue,.83,2);
    around(4,.25,()=>path(ice,.93,2,r-9,-12,r,0,r-9,12));dart(7,ice);return true
  }};
  NV.art.ryuPair=(g,z,f)=>{
    g.rotate(z.a);const L=z.len,w=z.r,t=z.t;
    path(blue,.12,0,0,-w,L,-w,L,w,0,w);
    for(let j of [-1,1]){
      path(ice,.6,1,0,w*j,L,w*j);
      const n=NV.fxOn()?64:28;
      for(let i=0;i<=n;i++){
        const u=i/n,x=u*(L-31),p=u*PI*5-t*6,y=j*sin(p)*w*.6;
        at(x,y,j*cos(p)*.49,()=>{
          const d=6+8*Math.sqrt(u);
          oval(0,0,L/n*.86,d,j>0?'#2665df':'#1092b7',.96);
          path(ice,.8,1.6,-5,-d*.76,3,0,-5,d*.76);
          if(i%2===0)path(j>0?'#77cdff':'#d7ffff',.95,0,-9,-d,-19,-d-7,4,-d+3)
        })
      }
      at(L-32,j*w*.52,0,()=>{
        halo(0,0,37,ice,.49);path('#2670cb',1,0,-25,-19,8,-14,31,-6,32,6,8,14,-25,19,-13,0);
        for(let k of [-1,1]){
          path(snow,.97,0,-12,k*7,-44,k*20,-8,k*15,12,k*8);
          oval(9,k*7,8,4,coal,1,0,-k*.43);oval(10,k*7,6,2,gold,1,0,-k*.43);
          curve(ice,2,1,28,5*k,5,k*31,-21,k*3,-49,k*18)
        }
        path(ice,1,2,18,-6,25,0,18,6)
      })
    }
  };

  shape('infra',(b,r)=>{path('#cc69ff',.95,3,-45,0,6,0);path(snow,1,1,-32,0,8,0);spark(3,0,5,'#ff4979',1)});
  S.widow={
    ray(z){if(z.k==='trail')pulse(z.len,8,z.t,'#9244bf');else{
      path('#e6c6ff',1,2,0,0,z.len,0);
      for(let j of [-1,1])path('#ad99cf',1,3,z.len-13,j*9,z.len,0,z.len-12,0)
    }return true},
    pool(z,f,r){
      if(z.k==='mark'){
        arc(70,0,TAU,'#edc2ff',.55,1);
        around(8,.33,()=>{path('#8f52d9',1,4,8,0,19,6,32,1);path(ice,.93,1,19,6,31,1);ribbon(63,0,.24,3,pink,.85)});
        oval(0,0,13,15,coal);gem(0,0,6,10,pink);halo(0,0,27,pink,.72)
      }else if(z.dps)around(9,z.t*.6,i=>oval(r*.56,0,r*.31,r*.36,i%2?'#982ee5':'#e697ff',.29));
      else{
        const a=z.t*2;around(4,a,()=>{ribbon(r,0,.68,9,'#ff3b64',.94);path('#ff5778',.8,2,0,0,r,0)});
        for(let d of [54,77])arc(d,0,TAU,'#ff5472',.92,1.5);
        around(4,0,()=>path(snow,.94,2,44,0,89,0))
      }return true
    }
  };
  S.winston={
    ray(z){for(let i=0;i<(NV.fxOn()?3:1);i++)lightning(z.len,z.r,z.t+i*.16,blue);spark(z.len,0,17,ice,1);return true},
    pool(z,f,r){
      around(12,z.t*.18,i=>{ctx.translate(r*.83,0);polygon(6,r*.165,ice,.87,2);if(i%3===0)polygon(6,r*.14,blue,.45)});
      arc(.7*r,3.55,4.87,snow,.64,4);
      around(6,z.t*.18,()=>{ctx.translate(r*.5,0);polygon(6,r*.165,blue,.58,1.5);spark(0,0,5,ice,.94)});halo(0,0,r*.75,blue,.31,true);return true
    },
    aura(Q,t){ctx.rotate(Q.angle);for(let j of [-1,1])glove(23+8*sin(t*10*j),22*j,15,'#505973','#ff8241')}
  };
  NV.art.jumpJets=(g,z,f)=>{
    g.rotate(z.a);for(let j of [-1,1])curve(ice,3,.83,0,j*15,z.r*.33,j*56,z.r*.71,j*44,z.r,0);
    g.translate(z.r,0);arc(120,-PI/2,-PI/2+TAU*sat(z.t/.35),blue,.94,3);
    around(6,z.t,()=>path(ice,.85,0,112,0,91,9,91,-9))
  };
  NV.art.rageFist=(g,z,f)=>{g.rotate(z.a);ribbon(110,-.8,1.6,18,'#ff973c',.9);glove(85,0,23,'#4e5565',gold)};

  shape('foxBlade',(b,r)=>{gem(3,0,10,r,snow);path('#e63c43',1,3,-9,0,-2,0);oval(-11,0,3,3,ice,1,1.5)});
  shape('ofuda',(b,r,t)=>{ctx.rotate(.2*sin(t*18));ctx.fillStyle='#ffecb3';ctx.fillRect(-10,-5,20,10);path('#bb232c',1,1.7,-8,-3,-8,3,7,3,7,-3,-8,-3);gem(0,0,5,2,'#d13b37')});
  S.kiriko={
    pool(z,f,r){ctx.rotate(z.gateAngle||0);
      for(let j of [-1,1]){path('#69faff',.96,6,-36,j*37,36,j*37);oval(0,j*37,10,10,'#c93234');oval(0,j*37,6,6,gold)}
      path('#ee4a36',1,8,0,-46,0,46);path('#fff0ad',1,3,7,-41,7,41);
      const x=60*((z.t*2)%1)-30;path(snow,.93,2,x,-8,x+6,0,x,8);return true},
    pet(z){for(let j of [-1,1])curve(ice,3,.91,-40,j*13,-32,0,-24,j*21,0,0)}
  };
  NV.art.suzu=(g,z,f)=>{arc(140*Math.sqrt(f),0,TAU,gold,.9,3);around(6,z.t*2,()=>{ctx.translate(52,0);oval(0,0,10,10,gold);path('#904930',1,2,-9,0,8,0);oval(0,0,2,3,coal);spark(12,0,6,snow,1-f)})};
  NV.art.paperCure=(g,z,f)=>around(8,f,()=>{ctx.translate(z.r*(1-f),0);path(gold,.84,3,-6,0,6,0);path(gold,.84,3,0,-6,0,6)});

  shape('scrapBall',(b,r,t)=>{ctx.rotate(t*13);polygon(8,r,'#3a4859',1);polygon(8,r,gold,1,1.5);path(gold,1,2,-r,0,r,0);spark(-r-3,0,4,'#ff7b12',1)});
  S.junkrat={
    pool(z,f,r,q){
      if(z.art==='beartrap'){around(8,.1,()=>path('#ff9935',.94,0,r+6,-3,r,0,r+6,3));return true}
      around(8,z.t*3,()=>{ribbon(r*.96,0,.51,12,gold,.89);path('#353341',1,0,15,-9,30,0,15,9)});
      polygon(8,40,'#d56b18',1);polygon(8,35,coal,1);arc(25,0,TAU,gold,1,3);
      around(8,0,()=>{gem(32,0,4,5,'#c7cddd');path('#ff8146',.81,2,43,0,64,0,76,6)});
      for(let j of [-1,1])path(gold,1,3,j*7,-12,j*14,-6,j*6,-4);
      curve(gold,3,1,-14,3,-4,19,4,19,14,3);spark(0,0,9*q,'#ff4612',1);return true
    },
    pet(z,f){arc(160,-PI/2,-PI/2+TAU*f,gold,.62,2);around(10,z.t*8,()=>path('#ffb937',.96,0,19,-3,26,0,19,3))}
  };
  function fish(r,t){
    const c='#2cbbdf';path(pink,1,0,-r,-r,-r*.4,0,-r,r,-r*2.4,0);
    oval(0,0,1.37*r,r,c);path(coal,1,0,-r*.3,-r*.55,r*1.32,0,-r*.3,r*.55);
    for(let j of [-1,1]){oval(.04*r,j*r*.72,r*.26,r*.14,gold);for(let i=0;i<4;i++){const x=(i*.31-.21)*r,y=j*r*(.48-i*.1);path(snow,1,0,x,y,x+.24*r,y*.77,x+.12*r,y*.2)}}
    spark(-r*1.7,0,r*.7,gold,1,t)
  }
  shape('fishbones',(b,r,t)=>fish(r,t));
  shape('powPow',(b,r)=>{path(pink,.94,3,-21,-1,5,0);path(ice,1,1,-17,2,6,1);gem(3,0,6,3,gold)});
  S.jinx={pool(z,f,r){if(z.art!=='chomper')return false;around(4,z.t*2,()=>{ribbon(r*1.3,0,1.04,5,pink,.95);spark(r,0,5,ice,1)});return true}};
  NV.art.switcheroo=(g,z,f)=>{g.rotate(z.a);g.translate(39,0);if(z.fish)fish(15,z.t);else around(3,z.t*10,()=>{oval(9,0,8,8,coal);oval(9,0,7,7,pink,1,2);oval(9,0,4,4,ice)})};

  function gauntlet(x,r){glove(x,0,r,'#b56031','#ffcf81');at(x-r*.7,0,0,()=>{polygon(6,r*.53,coal,1);polygon(6,r*.37,ice,1);spark(0,0,r*.65,snow,.92)})}
  S.vi={
    slash(r){gauntlet(r*.77,21)},
    ray(z){pulse(z.len,z.r,z.t,blue);gauntlet(z.len-26,32);return true},
    aura(Q,t){if(Q.nvAuK==='glow'){ctx.rotate(t*.7);polygon(6,47,ice,.96,3);polygon(6,39,blue,.8,2);around(6,0,()=>gem(47,0,5,6,gold))}else{ctx.rotate(Q.angle);gauntlet(34,17)}}
  };
  NV.art.lockOn=(g,z,f)=>{g.rotate(z.a);around(4,f,()=>path(pink,.93,4,49,-18,65,0,49,18));gauntlet(-33+31*f,26);spark(16,0,27,ice,1-f)};
  S.luigi={
    ray(z){const L=z.len;for(let i=0;i<5;i++){const x=L*(1-(i/5+z.t*3)%1);oval(x,0,7+7*x/L,12+26*x/L,mint,.85,2)}
      for(let j of [-1,1])curve('#a6ffed',2,.91,0,0,L*.31,j*40,L*.7,-j*40,L,j*26);return true},
    pet(z){oval(0,0,25,16,'#3aff46',.35);around(5,z.t,()=>oval(20,0,4,3,mint,.95))}
  };
  NV.art.strobo=(g,z,f)=>{g.rotate(z.a);g.beginPath();g.moveTo(0,0);g.arc(0,0,260,-.55,.55);g.closePath();ink('#fff9a4',.39*(1-f));ribbon(260,-.55,1.1,14,snow,.93);
    for(let i=-3;i<=3;i++)at(0,0,i*.155,()=>{path('#fff0ad',.68,0,22,0,251,-4,251,4);spark(170+45*sin(i*7+z.t*9),0,11,gold,.78)});
    halo(52,0,63,gold,.88);spark(38,0,42,snow,1-f)};
  NV.art.plunger=(g,z,f)=>{g.rotate(z.a);const d=380*sat(f*2.1);curve('#eae6d7',2,1,0,0,d*.27,24,d*.6,-26,d,0);path('#ba7941',1,5,d-39,0,d,0);path('#ed3148',1,0,d,-18,d-17,-5,d-17,5,d,18);path('#ff8892',1,3,d,-18,d,18);for(let j of [-1,1])path(mint,.52,1,0,j*30,380,j*30)};
  shape('magma',(b,r,t)=>{path('#fa4325',1,0,-22,-5,5,0,-22,7,-13,0);oval(0,0,r,r,'#ff9b19');spark(0,0,r,snow,.94,t)});
  S.bowser={
    slash(r,a,b){for(let j=0;j<3;j++)ribbon(r*.91-j*11,a,b,6,'#ffe7bb',1)},
    ray(z,f){pulse(z.len,z.r,z.t,'#25ba55');for(let i=1;i<6;i++)oval(z.len*i/6,0,8,30,'#a4f587',.66,1.6);at(z.len*sat(f*2),0,z.t*16,()=>{polygon(8,33,'#168046',1);polygon(8,32,'#fff4c4',1,4);around(6,0,()=>{oval(20,0,8,8,'#da6711');path(snow,1,0,16,-6,29,0,16,6)});polygon(6,10,'#73bd3e',1)});return true},
    pool(z,f,r,q){if(z.k!=='mark')return false;const d=10+q*29;halo(0,0,d*2,'#ff7b21',1);polygon(9,d,'#352136',.96);around(5,z.t*4,()=>{ribbon(d,0,1.36,9,'#ff5b11',1);path(gold,.96,2,d,0,d*.48,5,0,0)});return true},
    aura(Q,t){around(7,t*2,()=>path('#fb5e12',.86,0,18,-8,50,0,18,8))}
  };
  NV.art.flameBreath=(g,z,f)=>{g.rotate(z.a);for(let j=-2;j<=2;j++)at(0,0,j*.135,()=>{const d=220*(.84+.16*cos(j*4+z.t*21));path('#fc3714',.73,0,13,0,d*.72,-16,d,0,d*.68,15);path(gold,.91,0,18,0,d*.61,-8,d*.86,0,d*.55,9)});arc(220,-.35,.35,gold,.91,2)};
  shape('kongBarrel',(b,r,t)=>{ctx.rotate(t*10);ctx.fillStyle='#985420';ctx.fillRect(-r,-r,r*2,r*2);
    for(let j of [-1,1])path('#d8e1de',1,3,-r,r*j*.81,r,r*j*.81);path(gold,1,2,-5,-4,-5,4,-1,2,-1,-2,-5,-4);path(gold,1,2,2,-4,2,4,2,0,6,-4,2,0,6,4)});
  S.dk={slash(r){glove(r*.76,0,21,'#ad632e','#f8be78')},aura(Q,t){ctx.rotate(Q.angle+t*9);glove(35,0,20,'#965025',gold)}};
  NV.art.palms=(g,z,f)=>{for(let j of [-1,1]){glove(26,j*34,19,'#9b5325','#ffc17e');at(26,j*34,0,()=>arc(92*f,0,TAU,gold,1-f,4))}around(8,0,()=>path('#e2aa52',.89,2,41,0,78,-7,109,12,150,0))};
  NV.art.giantPunch=(g,z,f)=>{g.rotate(z.a);ribbon(260,-.7,1.4,32,gold,.9);
    for(let i=-4;i<=4;i++)at(0,0,i*.155,()=>path('#f6811d',.87,0,90,0,243,-8,225,0,246,8));pulse(196,42,z.t,'#ff9f20');glove(190,0,49,'#ac5d2f','#ffd689');spark(231,0,49,snow,1-f)};
  shape('thundershock',(b,r,t)=>{ctx.translate(-19,0);lightning(24,7,t,gold);spark(19,0,8,gold,1)});
  S.pikachu={
    ray(z){pulse(z.len,z.r,z.t,gold);path(snow,.98,3,0,0,z.len*.49,-16,z.len*.4,15,z.len,0);return true},
    pool(z,f,r){around(8,z.t*.55,i=>{oval(r*.78,0,47,72,'#3a4769',.44);if(i%2===0)lightning(r*.87,39,z.t+i,gold)});return true}
  };
  NV.art.ironTail=(g,z,f)=>{g.rotate(z.a+f*TAU);halo(0,0,98,ice,.45,true);ribbon(100,-3.9,3.9,18,ice,1);path('#b9c9e2',1,0,12,5,41,-16,35,0,68,-26,98,1,59,22,63,5,26,17);path(snow,.97,3,21,8,39,-6,35,8,68,-15,94,1);spark(93,1,20,snow,1-f);ribbon(81,-2.8,2.7,5,snow,.88)};
  NV.art.thunder=(g,z,f)=>{around(3,z.t*3,()=>lightning(46,15,z.t,gold));spark(0,0,34,snow,1-f)};
  shape('auraSphere',(b,r,t)=>{oval(0,0,r,r,'#104fbf');around(3,t*10,()=>{oval(0,0,r,r*.42,ice,.95,1.6);spark(r*.9,0,4,snow,1)});halo(0,0,r,ice,1);oval(0,0,r*.38,r*.38,snow)});
  S.lucario={
    slash(r){halo(r*.7,0,30,blue,.9);path(ice,1,0,18,-8,r,0,18,8);spark(r*.8,0,13,snow,.95)},
    aura(Q,t){if(Q.nvAuK==='glow'){around(4,t*2,()=>{ribbon(46,0,1.42,11,ice,.95);gem(39,0,6,4,blue)})}
      else around(6,t*.9,()=>{path('#2065ef',.94,0,17,-8,53,0,17,8);gem(33,0,14,4,ice);spark(52,0,5,snow,.96)})}
  };
  shape('psyBall',(b,r,t)=>{oval(0,0,r,r,'#451562');around(3,t*6,()=>ribbon(r,0,2.4,r*.41,'#ed9aff',1));oval(0,0,r*.51,r*.51,'#d79cff');spark(0,0,r*.55,snow,.97)});
  shape('psyStrike',(b,r,t)=>{halo(0,0,r*1.6,'#ea47eb',.87);oval(0,0,r,r,'#492071',.92);around(5,t*4,()=>{ribbon(r,0,1.8,7,'#e99ffc',.97);gem(r*.76,0,6,3,snow)});oval(0,0,r*.66,r*.35,'#f1daff');oval(0,0,r*.16,r*.33,coal)});
  S.mewtwo={aura(Q,t){around(3,t*4,()=>oval(0,0,51,24,'#c98fff',.91,2))}};
  NV.art.psychic=(g,z,f)=>{arc(240,0,TAU,'#da92ff',.9,2);around(7,f*2,()=>{ribbon(240*(1-f),0,1.1,14,'#dc83ff',.97);gem(210*(1-f),0,13,6,snow)})};
  NV.art.warp=(g,z,f)=>{around(3,f*3,()=>oval(0,0,46*(1-f),21,'#e392ff',.93,2));spark(0,0,33,snow,1-f)};
  function emerald(r){
    path('#00bb72',1,0,-r,-r*.19,-r*.61,-r*.74,r*.61,-r*.74,r,-r*.19,0,r*.86);
    path('#99ffe1',1,0,-r,-r*.19,-r*.61,-r*.74,r*.61,-r*.74,r,-r*.19);
    path('#106850',.91,0,-r*.51,-r*.19,r*.51,-r*.19,0,r*.86);
    path(snow,.88,1.4,-r*.61,-r*.74,-r*.45,-r*.19,0,r*.86,r*.45,-r*.19,r*.61,-r*.74)
  }
  S.knuckles={
    slash(r){glove(r*.7,0,18,'#e7eaf0','#c7d6ef');for(let j of [-1,1])path(snow,1,0,r*.68,10*j-4,r,11*j,r*.68,10*j+4)},
    ray(z){for(let j of [-1,1])path('#ff3448',.93,0,0,0,z.len,j*z.r,z.len-30,j*7);return true},
    aura(Q,t){around(3,t*2,()=>{ctx.translate(42,0);emerald(11)})}
  };
  NV.art.dig=(g,z,f)=>{arc(110,0,TAU,'#e3ac72',.85,2);oval(0,0,54*f,42*f,'#1f1524',.78);around(12,z.seed,i=>{g.translate(28+f*66,0);g.rotate(i+f*4);polygon(5,6+6*sin(i)**2,'#ae6530',1);path('#ffdb98',1,2,-6,-2,0,-6,6,-3)})};
  NV.art.masterGem=(g,z,f)=>{halo(0,0,180,mint,.7,true);around(7,f*.8,()=>{g.translate(155*f,0);emerald(17)});g.translate(0,-46);emerald(28)};
  shape('twinPulse',(b,r,t)=>{oval(0,0,r,r,ice);for(let j of [-1,1])curve(j>0?gold:ice,2,.95,-23,6*j,-12,-6*j,-10,6*j,0,0)});
  shape('tailsTurret',(b,r)=>{arc(r,0,TAU,gold,.38,1);spark(0,0,12,gold,1);oval(0,0,5,5,snow)});
  S.tails={
    pet(z){around(3,z.t*2,()=>{ribbon(23,0,1.61,4,gold,.94);spark(21,0,4,snow,.93)})},
    pool(z,f,r,q){if(z.k==='mark'){arc(r*(1-q),0,TAU,gold,.95,2);gem(0,0,7,10,snow)}
      else around(2,z.t*12,()=>{ribbon(r,0,3,24,'#ffad17',.97);ribbon(r,1.8,1.24,17,snow,1)});return true}
  };
  NV.art.tornadoPlane=(g,z,f)=>{
    g.rotate(z.a);g.translate((f-.5)*660,-55);g.globalAlpha*=.89;
    path('#df2837',1,0,-50,0,-28,-8,33,-11,48,0,33,11,-28,8);
    path('#f63737',1,0,-2,-63,19,-58,22,58,-2,63,-7,0);
    path('#ffcf42',1,4,2,-50,17,-47);path('#ffcf42',1,4,2,50,17,47);
    path('#f73b38',1,0,-48,-23,-33,-19,-33,19,-48,23);
    oval(-9,0,11,7,coal);oval(-7,-2,6,3,ice);oval(46,0,6,31,snow,.55,2);path(ice,.88,2,-40,-6,-94,-6);path(ice,.88,2,-40,6,-94,6)
  };
  S.spyro={
    ray(z){const L=z.len;if(z.k==='trail'){pulse(L,z.r,z.t,'#b454ff');for(let j of [-1,1])path(gold,1,0,L-59,j*23,L,0,L-50,7*j)}
      else{for(let j=-2;j<=2;j++){const h=j*12,d=L*(.77+.22*sin(j*15+z.t*30));path('#ff5612',.86,0,0,0,d*.71,h-10,d,h,d*.64,h+10);path(gold,.86,0,3,0,d*.64,h-6,d*.87,h,d*.53,h+6)}
      for(let j of [-1,1]){curve('#ff8318',3,.97,5,j*9,L*.39,j*47,L*.68,-j*19,L,j*26);if(NV.fxOn())for(let i=0;i<6;i++)spark(L*((z.t*2+i*.18)%1),j*(19+8*sin(i)),5,gold,.92)}
      halo(L*.65,0,34,'#f55a17',.9);spark(L,0,15,gold,.87)}return true},
    pet(z){for(let j of [-1,1])oval(j*7,-6,4,9,ice,.63,0,j*.68);halo(0,0,19,gold,.89)},
    aura(Q,t){ctx.rotate(Q.angle);for(let j of [-1,1]){path('#ff7121',.98,0,29,0,-26,j*45,-18,j*19,-48,j*24,0,j*6);path(gold,.96,2,28,0,-24,j*41);spark(-25,j*37,8,snow,.88,t)}}
  };


  NV.steps.sonicMark = q => { for (const e of foes(q.x, q.y, q.r)) e.nvWeak = game.t + 0.5; };
  NV.steps.poisonMine = q => { if (!q.go && foes(q.x, q.y, 70).length) { q.go = 1; q.life = q.t + 0.1; zone('field', q.x, q.y, 120, 5, { col: '#a855f7', c2: '#e9d5ff', dps: P.evoAb ? 45 : 30, slow: 0.4 }); } };
  NV.steps.steelTrap = q => { if (q.go) return; const e = foes(q.x, q.y, 22)[0]; if (e) { q.go = 1; q.life = q.t + 2.5; hurt(e, 80, { stun: 2.5 }); pop(q.x, q.y, '¡CLAC!', '#e2e8f0'); } };
  NV.steps.ripTire = q => { if (obstacleAt(q.x + q.vx * 0.05, q.y + q.vy * 0.05)) { q.vx *= -1; q.vy = q.vy * -1 + rand(-80, 80); } if (!q.boomed && q.t > 0.5 && foes(q.x, q.y, 20).length) q.boomAt = q.t; };
  NV.steps.chomp = q => { if (q.go) return; const e = foes(q.x, q.y, 24)[0]; if (e) { q.go = 1; q.life = q.t + 0.6; hurt(e, 60, { stun: 1.5 }); blast(q.x, q.y, 60, 30, null, '#ec4899', 1); } };
  def({ id: 'hanzo', name: 'Hanzo', role: 'dano', rare: 'epico', color: '#60a5fa', body: '#475569', hp: 110, speed: 245, dmg: 26, rate: 1.4, range: 760, weapon: 'Arco Storm Bow',
    desc: 'El arquero de los Shimada. Flechas que atraviesan, una flecha sónica que revela y dos dragones azules que lo arrasan todo en línea.',
    atk: { t: 'shot', o: { f: 'stormBow', c: '#cbd5e1', c2: '#60a5fa', sp: 1500, r: 4, pierce: 2, life: 0.7 }, snd: 'dart' },
    ab: ['Flecha de dispersión', 8, 'Una flecha que, al chocar, se parte en 6 que rebotan (40 cada una).', () => shot(P.angle, { f: 'scatter', d: 50, c: '#93c5fd', sp: 1200, r: 4, life: 0.6, z: (b, e) => { const ox = P.x, oy = P.y; P.x = b.x; P.y = b.y; ringShots(P.evoAb ? 9 : 6, { f: 'scatter', d: 40, c: '#bfdbfe', sp: 900, r: 3, bounce: 2, life: 0.5 }, Math.random()); P.x = ox; P.y = oy; } })],
    sec: ['Flecha sónica', 10, 'Una flecha que se clava y marca 6 s a todos los de alrededor (reciben un 25 % más).', () => { const p = aim(360); zone('mark', p.x, p.y, 200, 6, { col: '#93c5fd', sym: '◎', nvStep: 'sonicMark' }); sfx('dart'); }],
    ult: ['Ataque del dragón', 'Dos dragones espirituales recorren una franja de 900 de largo y 92 de ancho durante 2,4 s. Infligen 150 de daño por segundo.', () => { const a = P.angle; zone('beam', P.x, P.y, 46, 2.4, { a, len: 900, col: '#3b82f6', c2: '#e0f2fe', beamDps: 150, nvArtOnly: 'ryuPair' }); say('¡Ryū ga waga teki wo kurau!', '#93c5fd', 20); game.shake = 6; }],
    abEvo: ['Más dispersión', 'Se parte en 9.'],
    ultEvo: ['Dragones gemelos', 'Un segundo par de dragones un poco abierto.', () => zone('beam', P.x, P.y, 40, 2, { a: P.angle + 0.35, len: 800, col: '#3b82f6', beamDps: 160, nvArtOnly: 'ryuPair' })],
    perks: [['hzD', 'Ojo del dragón', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['hzT', 'Tensar', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['Señor de Shimada', 'Las flechas atraviesan a 2 más y hacen un 30 % más.', () => { P.pierce += 2; P.wDmg *= 1.3; }],
    anims: ['throw', 'charge', 'throw'] });

  def({ id: 'widow', name: 'Widowmaker', role: 'dano', rare: 'epico', color: '#c084fc', body: '#4c1d95', hp: 95, speed: 240, dmg: 45, rate: 0.85, range: 900, weapon: 'Rifle Beso de la viuda',
    desc: 'La francotiradora de Talon. Disparos lentos que hacen mucho daño, mina venenosa y un visor que deja ver a todos.',
    atk: { t: 'shot', o: { f: 'infra', c: '#e9d5ff', c2: '#a855f7', sp: 2600, r: 3, pierce: 3, life: 0.5 }, snd: 'rifle' },
    ab: ['Mina venenosa', 9, 'Tiras una mina que suelta gas venenoso cuando se acerca alguien (30 por segundo, 5 s).', () => { const p = aim(200); zone('mark', p.x, p.y, 26, 20, { col: '#a855f7', sym: '✸', nvStep: 'poisonMine' }); sfx('throw'); }],
    sec: ['Gancho', 6, 'Disparas el gancho y sales volando hacia donde apuntas.', () => { const p = aim(300); zone('beam', P.x, P.y, 3, 0.25, { a: P.angle, len: Math.hypot(p.x - P.x, p.y - P.y), col: '#e9d5ff' }); dash(Math.hypot(p.x - P.x, p.y - P.y), 0, null, '#c084fc', 10); }],
    ult: ['Visor infrarrojo', '10 s viendo a todos a través de las paredes: tus disparos y los del equipo hacen un 40 % más y los tuyos atraviesan todo.', () => { for (const Q of players) if (!Q.dead) Q.bDmg = Math.max(Q.bDmg || 0, 10); P.nvIR = 10; P.pierce += 5; zone('field', P.x, P.y, 700, 10, { follow: true, col: '#ef4444', c2: '#fecaca' }); after(10, () => { P.pierce -= 5; }); say('Ningún lugar donde esconderse.', '#fecaca', 20); }],
    abEvo: ['Veneno fuerte', 'El gas hace un 50 % más.'],
    ultEvo: ['Tiro a la cabeza', 'Durante el visor, los críticos son seguros contra los débiles.', () => { P.critChance = (P.critChance || 0) + 0.25; after(10, () => { P.critChance -= 0.25; }); }],
    perks: [['wmS', 'Disparo cargado', '+18 % de daño.', 2, () => { P.wDmg *= 1.18; }], ['wmC', 'Sangre fría', '+10 % de probabilidad de crítico.', 2, () => { P.critChance = (P.critChance || 0) + 0.1; }]],
    leg: ['Araña de Talon', 'Los disparos hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['throw', 'power', 'throw'] });

  def({ id: 'winston', name: 'Winston', role: 'tanque', rare: 'epico', color: '#60a5fa', body: '#94a3b8', hp: 190, speed: 245, dmg: 6, rate: 10, range: 200, weapon: 'Cañón de tesla',
    desc: 'El científico gorila de la Luna. Un cañón de tesla que da a todos los de delante, saltos con propulsores y una barrera.',
    atk: { t: 'beam', c: '#60a5fa', len: 200, w: 26, fx: { slow: 0.2 } },
    ab: ['Salto con propulsores', 7, 'Saltas hacia donde apuntas y caes con un golpe (70) que empuja.', () => { const p = aim(300); P.hurtCd = Math.max(P.hurtCd || 0, 0.5); cast('jumpJets',Math.hypot(p.x-P.x,p.y-P.y),.52,ice,P.x,P.y,Math.atan2(p.y-P.y,p.x-P.x)); after(0.35, () => { P.x = p.x; P.y = p.y; pushOutWalls(P); blast(P.x, P.y, 120, 70, { kb: 60 }, '#93c5fd'); game.shake = 8; }); sfx('dash'); }],
    sec: ['Barrera', 12, 'Pones una cúpula de energía 5 s que para todas las balas enemigas.', () => zone('dome', P.x, P.y, 130, 5, { eat: 1, col: '#60a5fa', c2: '#dbeafe' })],
    ult: ['Furia primigenia', 'Te pones furioso 8 s: más vida, pegas puñetazos que mandan lejos a todos (40, gran empuje) y saltas más a menudo.', () => { P.nvRage = 8; P.maxHp += 80; heal(80); aura(8, 'flame', '#94a3b8'); P.abCdMult *= 0.4; say('¡GRAAAH!', '#cbd5e1', 24); after(8, () => { P.maxHp -= 80; P.hp = Math.min(P.hp, P.maxHp); P.abCdMult /= 0.4; P.nvRage = 0; }); }],
    abEvo: ['Caída pesada', 'El golpe al caer aturde 0,8 s.', () => after(0.36, () => { for (const e of foes(P.x, P.y, 120)) stun(e, 0.8); })],
    ultEvo: ['Mantequilla de cacahuete', 'Al acabar te curas un 30 %.', () => after(8, () => H.heal(0.3))],
    perks: [['wnT', 'Tesla mejorado', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['wnA', 'Armadura', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }]],
    leg: ['Ciencia', 'El cañón llega más lejos y hace un 30 % más.', () => { P.wDmg *= 1.3; P.reachMult = (P.reachMult || 1) * 1.25; }],
    tick(dt) { if (P.nvRage > 0) { P.nvRage -= dt; P._nvRg = (P._nvRg || 0) - dt; if (P._nvRg <= 0) { P._nvRg = 0.6; cast('rageFist',110,.3,gold); cone(110, 1.6, 40, { kb: 90 }); } } },
    anims: ['charge', 'roar', 'plant'] });

  def({ id: 'kiriko', name: 'Kiriko', role: 'apoyo', rare: 'epico', color: '#38bdf8', body: '#f8fafc', hp: 110, speed: 260, dmg: 16, rate: 2.6, weapon: 'Kunais',
    desc: 'La protectora de Kanezaka. Talismanes que buscan a los aliados y los curan, kunais rápidos, teletransporte y el zorro espiritual.',
    atk: { t: 'shot', o: { f: 'foxBlade', c: '#e2e8f0', c2: '#38bdf8', sp: 1200, r: 4 }, n: 3, cone: 0.12, snd: 'knife' },
    ab: ['Ofuda curativos', 7, 'Lanzas 5 talismanes que curan al equipo (12 cada uno) y dañan a los enemigos (20).', () => { cast('paperCure',300,.58,gold); cure(60, 300); fan(5, 0.8, { f: 'ofuda', d: 20, c: '#fef3c7', c2: '#dc2626', sp: 700, r: 5, homing: 4 }); sfx('card'); }],
    sec: ['Suzu protector', 10, 'Concedes 0,8 s de escudo a cada aliado vivo. La campana marca el instante de protección.', () => { for (const Q of players) if (!Q.dead) Q.shield = Math.max(Q.shield || 0, 0.8); cast('suzu',140,.72,gold); blast(P.x, P.y, 140, 0, null, '#fde68a', 1); pop(P.x, P.y, '🔔', '#fde68a', 20); }],
    ult: ['Marcha del kitsune', 'El zorro golpea por 40 y deja seis puertas que curan 8 por segundo durante 7 s. Ganas velocidad y cadencia y reduces a la mitad la recarga de tu habilidad.', () => { const a = P.angle; for (let k = 1; k <= 6; k++) zone('field', P.x + Math.cos(a) * k * 75, P.y + Math.sin(a) * k * 75, 60, 7, { col: '#38bdf8', c2: '#e0f2fe', gateAngle:a, heal: 8 }); pet('kitsune', 1, 2, { r: 16, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, seek: 0, bite: 40, bev: 0.2, bn: 5, col: '#38bdf8' }); buff(7, false, true, true); P.abCdMult *= 0.5; after(7, () => { P.abCdMult /= 0.5; }); say('¡Kitsune Rush!', '#bae6fd', 22); }],
    abEvo: ['Más ofuda', 'Lanzas 3 talismanes más.', () => fan(3, 1.4, { f: 'ofuda', d: 20, c: '#fef3c7', c2: '#dc2626', sp: 700, r: 5, homing: 4 })],
    ultEvo: ['Bendición del zorro', 'El camino hace más daño a los enemigos (25/s).', () => { for (const z of mine('field')) if (z.sym === '⛩') z.dps = 25 * P.wDmg; }],
    perks: [['krK', 'Kunais afilados', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['krO', 'Ofuda', 'Los talismanes se recargan un 15 % antes.', 2, () => { P.abCdMult *= 0.85; }]],
    leg: ['Guardiana de Kanezaka', 'Kunais un 30 % más fuertes y curas el doble.', () => { P.wDmg *= 1.3; }],
    anims: ['throw', 'call', 'power'] });

  def({ id: 'junkrat', name: 'Junkrat', role: 'dano', rare: 'epico', color: '#facc15', body: '#78350f', hp: 115, speed: 245, dmg: 24, rate: 1.6, range: 520, weapon: 'Lanzagranadas',
    desc: 'El loco de las explosiones de Junkertown. Granadas que rebotan, una trampa de oso y la Rueda Explosiva.',
    atk: { t: 'shot', o: { f: 'scrapBall', c: '#475569', c2: '#facc15', sp: 560, r: 6, bounce: 2, boom: 60, bd: 0, life: 0.9 }, snd: 'throw' },
    ab: ['Mina de conmoción', 6, 'Lanzas una mina y la haces explotar al momento: empuja a todos lejos (60).', () => { const p = aim(160); zone('mark', p.x, p.y, 110, 0.35, { col: '#facc15', boomAt: 0.3, boomR: 110, boomD: 60, boomFx: { kb: 120 } }); sfx('throw'); }],
    sec: ['Trampa de acero', 10, 'Pones una trampa de oso: atrapa al primero que la pisa 2,5 s (80).', () => { const p = aim(120); zone('mark', p.x, p.y, 22, 30, { col: '#94a3b8', art: 'beartrap', nvStep: 'steelTrap' }); }],
    ult: ['Rueda explosiva', 'Lanzas la Rueda Explosiva: rueda hacia donde apuntas 3 s rebotando y estalla (280 en 160 de radio). Puedes pulsar Q para que estalle antes.', () => { const a = P.angle; const z = zone('pet', P.x + Math.cos(a) * 30, P.y + Math.sin(a) * 30, 14, 3, { art: 'tire', vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, col: '#facc15', boomAt: 2.95, boomR: 160, boomD: 280, boomFx: { kb: 80 } }); z.nvStep = 'ripTire'; say('¡Rueda va!', '#fde047', 22); }],
    abEvo: ['Dos minas', 'Lanzas otra mina un poco más lejos.', () => { const p = aim(260); zone('mark', p.x, p.y, 110, 0.35, { col: '#facc15', boomAt: 0.3, boomR: 110, boomD: 60, boomFx: { kb: 120 } }); }],
    ultEvo: ['Sorpresa total', 'Al estallar suelta 6 granadas más.', () => after(3, () => { const z = mine('pet').filter(q => q.art === 'tire').pop(); if (z) rain(6, 70, 60, null, '#facc15', 0.5); })],
    perks: [['jrB', 'Más pólvora', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jrR', 'Mecha corta', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }]],
    leg: ['Rey de la chatarra', 'Las granadas hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['throw', 'throw', 'plant'] });

  // ================================================ Arcane
  def({ id: 'jinx', name: 'Jinx', role: 'dano', rare: 'legendario', color: '#ec4899', body: '#1e3a8a', hp: 105, speed: 255, dmg: 7, rate: 11, range: 560, weapon: 'Pow-Pow y Fishbones',
    desc: 'La loca de Zaun. Cambia entre la minigun Pow-Pow (que se acelera) y el lanzacohetes de tiburón Fishbones. Deja grafitis rosas.',
    atk: () => (P.nvFish ? FISH() : POW()),
    ab: ['¡Cambiazo!', 1, 'Alternas entre Pow-Pow, que acelera con cada disparo, y Fishbones, que añade 30 de daño en un radio de 80 al impactar.', () => { P.nvFish = !P.nvFish; cast('switcheroo',60,.59,pink).fish=P.nvFish?1:0; P.nvSpin = 0; say(P.nvFish ? 'Fishbones' : 'Pow-Pow', '#f9a8d4'); sfx('reload'); }],
    sec: ['Mascafuegos', 12, 'Tres trampas infligen 60 de daño al morder, aturden 1,5 s y explotan por otros 30 en un radio de 60.', () => { for (let k = -1; k <= 1; k++) { const a = P.angle + k * 0.5; zone('mark', P.x + Math.cos(a) * 140, P.y + Math.sin(a) * 140, 24, 12, { col: '#ec4899', art: 'chomper', nvStep: 'chomp' }); } }],
    ult: ['¡Supermegacohete mortal!', 'Lanzas un cohete gigante con cara de tiburón que cruza el mapa y estalla en lo primero que toca (300 en el centro, 150 alrededor).', () => { shot(P.angle, { f: 'fishbones', d: 300, c: '#ec4899', c2: '#fde047', sp: 900, r: 16, life: 2.5, boom: 220, bd: 150, kb: 40 }); say('¡SUPERMEGACOHETE MORTAL!', '#f9a8d4', 22); game.shake = 8; sfx('boom'); }],
    abEvo: ['¡Emoción!', 'Al cambiar de arma ganas velocidad 3 s.', () => buff(3, false, true)],
    ultEvo: ['Grafiti', 'Donde estalla quedan grafitis rosas que queman 5 s.', () => after(0.6, () => rain(5, 60, 30, { burn: 10 }, '#ec4899', 0.4))],
    perks: [['jxP', 'Pow-Pow', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }], ['jxF', 'Fishbones', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Loca de Zaun', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    tick(dt) { if (!mouse.down) P.nvSpin = Math.max(0, (P.nvSpin || 0) - dt * 2); },
    bar: () => [P.nvFish ? 1 : Math.min(1, (P.nvSpin || 0) / 3), '#ec4899', P.nvFish ? 'Fishbones' : 'Pow-Pow'], anims: [null, 'plant', 'throw'] });
  const POW0 = NV.basic({ t: 'shot', o: { f: 'powPow', c: '#f9a8d4', c2: '#fff', sp: 1300, r: 3 }, cone: 0.16, snd: 'rifle' });
  const FISH0 = NV.basic({ t: 'shot', o: { f: 'fishbones', c: '#ec4899', c2: '#fde047', sp: 700, r: 8, boom: 80, bd: 30 }, snd: 'boom' });
  function POW() { const ok = POW0(); if (ok) { P.nvSpin = Math.min(3, (P.nvSpin || 0) + 0.12); P.fireCd /= 1 + (P.nvSpin || 0) * 0.35; } return ok; }
  function FISH() { const ok = FISH0(); if (ok) P.fireCd *= 6; return ok; }

  def({ id: 'vi', name: 'Vi', role: 'tanque', rare: 'legendario', color: '#f472b6', body: '#b91c1c', hp: 175, speed: 255, melee: true, reach: 78, dmg: 20, rate: 2.4, weapon: 'Guanteletes Hextech',
    desc: 'La hermana de Jinx, de Piltover. Dos guanteletes Hextech enormes que lo rompen todo. Cada tercer golpe rompe la armadura.',
    atk: { t: 'melee', reach: 78, arc: 1.3, c: '#93c5fd', look: 'punch', combo: 3, finMul: 2.2, finFx: { weak: 3, kb: 50 } },
    ab: ['Rompemuros', 8, 'Tras 0,35 s de carga avanzas hasta 260, infliges 110 de daño, empujas y aturdes durante 0,5 s.', () => { aura(0.4, 'spark', '#93c5fd'); after(0.35, () => { dash(260, 110, { kb: 90, stun: 0.5 }, '#93c5fd', 34); game.shake = 9; }); sfx('dash'); }],
    sec: ['Escudo Hextech', 9, 'Los guanteletes se cargan y te dan escudo 2 s. Tu siguiente golpe hace el doble.', () => { guard(2); P.nvDbl = 1; aura(2, 'glow', '#60a5fa'); }],
    ult: ['Cese y desistimiento', 'Saltas al enemigo más fuerte y lo aturdes 1,6 s. Das tres golpes de 100, cada uno con una onda de 30 en un radio de 80. El último lo lanza hacia atrás.', () => { const e = strong(P.x, P.y, 1, 520)[0]; if (!e) return; hopTo(e, 24); stun(e, 1.6); rep(3, 0.3, k => { if (!e.dead) { cast('lockOn',80,.28,ice,e.x,e.y,P.angle+k*2.1); hurt(e, 100, { kb: k === 2 ? 120 : 0 }); blast(e.x, e.y, 80, 30, null, '#93c5fd', 1); game.shake = 8; } }); say('¡Vamos!', '#f9a8d4', 22); }],
    abEvo: ['Onda Hextech', 'Al acabar la carga, onda de 120 alrededor (60).', () => after(0.7, () => blast(P.x, P.y, 120, 60, { kb: 50 }, '#93c5fd'))],
    ultEvo: ['Sin piedad', 'Cada golpe da también a los de alrededor (40).', () => rep(3, 0.3, () => blast(P.x, P.y, 110, 40, null, '#f472b6', 1))],
    perks: [['viP', 'Puños de Piltover', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['viH', 'Hextech', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }]],
    leg: ['Defensora de Piltover', 'Los puños hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['charge', 'lunge', 'power'] });

  // ================================================ Nintendo
  def({ id: 'luigi', name: 'Luigi', role: 'apoyo', rare: 'epico', color: '#16a34a', body: '#1d4ed8', hp: 130, speed: 255, dmg: 5, rate: 10, range: 230, weapon: 'Succionaentes',
    desc: 'El hermano de Mario, de Luigi\'s Mansion. Aspira a los enemigos con la Succionaentes y los dispara contra los demás.',
    atk: { t: 'beam', c: '#a7f3d0', len: 230, w: 40, fx: { pull: { x: 0, y: 0, f: 0 }, slow: 0.4 } },
    ab: ['Linterna estroboscópica', 8, 'Un fogonazo de luz delante: aturde a todos 1,5 s (40).', () => { cast('strobo',260,.37,snow); cone(260, 1.1, 40, { stun: 1.5 }); game.flash = 0.2; sfx('zap'); }],
    sec: ['Disparo de succión', 8, 'Aspiras al de delante y lo escupes contra los demás (90 a él, 60 a los que golpea).', () => { const e = near(P.x + Math.cos(P.angle) * 80, P.y + Math.sin(P.angle) * 80, 1, 150)[0]; if (!e) return; hurt(e, 90); cast('plunger',380,.46,mint); lineHit(P.x, P.y, P.angle, 380, 30, 60, { kb: 60 }, new Set([e])); sfx('boomer'); }],
    ult: ['Gooigi', 'Invocas a tu doble de gel durante 12 s. Atrae a los enemigos y golpea hasta a tres a la vez por 40.', () => { pet('gooigi', 1, 12, { r: 15, bite: 40, bev: 0.4, bn: 3, seek: 280, pull: 120, col: '#22c55e' }); say('¡Gooigi!', '#86efac', 22); }],
    abEvo: ['Fogonazo fuerte', 'El fogonazo deja débiles 4 s a los que aturde.', () => cone(260, 1.1, 0, { weak: 4 })],
    ultEvo: ['Dos Gooigis', 'Salen dos.', () => pet('gooigi', 1, 12, { r: 15, bite: 40, bev: 0.4, seek: 280, col: '#22c55e' })],
    perks: [['lgS', 'Succión fuerte', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lgV', 'Valiente', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['El año de Luigi', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['power', 'force', 'call'] });

  def({ id: 'bowser', name: 'Bowser', role: 'tanque', rare: 'legendario', color: '#f97316', body: '#15803d', hp: 210, speed: 220, melee: true, reach: 88, dmg: 22, rate: 2, weapon: 'Garras y fuego',
    desc: 'El rey de los Koopa. Garras, fuego por la boca y un caparazón con pinchos con el que gira y aplasta.',
    atk: { t: 'melee', reach: 88, arc: 1.6, c: '#fb923c', look: 'heavy', combo: 3, finMul: 1.8, finFx: { kb: 60 } },
    ab: ['Aliento de fuego', 8, 'Echas fuego por la boca 1,5 s en cono (quema).', () => rep(6, 0.25, () => { cast('flameBreath',220,.26,gold); cone(220, 0.7, 18, { burn: P.evoAb ? 18 : 12, bt: 3 }); for (let k = 0; k < 2; k++) shot(P.angle + rand(-0.3, 0.3), { f: 'magma', d: 0, c: '#f97316', c2: '#fde047', sp: 420, r: 8, life: 0.45, pierce: 99 }); })],
    sec: ['Caparazón giratorio', 9, 'Te metes en el caparazón y giras hacia delante (70 a todo lo que tocas, recibes menos daño).', () => { guard(0.8); dash(300, 70, { kb: 60 }, '#15803d', 34); sfx('spin'); }],
    ult: ['Bowser Furia', 'Te conviertes en Bowser Furia 8 s: enorme, con pelo en llamas. Cada segundo cae un meteorito de fuego cerca de ti (110).', () => { aura(8, 'flame', '#f97316'); P.armor += 4; P.nvFury = 8; rep(8, 1, () => rain(2, 90, 110, { burn: 15 }, '#f97316', 0.5)); say('¡GRAAAAH!', '#fdba74', 24); after(8, () => { P.armor -= 4; P.nvFury = 0; }); }],
    abEvo: ['Fuego azul', 'El fuego quema un 50 % más.'],
    ultEvo: ['Gran aplastón', 'Al empezar, saltas y aplastas (160 alrededor).', () => blast(P.x, P.y, 180, 160, { kb: 80 }, '#f97316')],
    perks: [['bwP', 'Pinchos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['bwC', 'Caparazón duro', 'Recibes un 10 % menos de daño.', 2, () => { P.armor += 1.2; }]],
    leg: ['Rey Koopa', 'Las garras hacen un 30 % más y tienes 50 de vida más.', () => { P.wDmg *= 1.3; P.maxHp += 50; heal(50); }],
    tick(dt) { if (P.nvFury > 0) P.nvFury -= dt; }, anims: ['roar', 'roar', 'spin'] });

  def({ id: 'dk', name: 'Donkey Kong', role: 'tanque', rare: 'epico', color: '#dc2626', body: '#7c4a2d', hp: 195, speed: 245, melee: true, reach: 84, dmg: 21, rate: 2.2, weapon: 'Puños',
    desc: 'El gorila de la corbata roja. Puñetazos gigantes, barriles y plátanos.',
    atk: { t: 'melee', reach: 84, arc: 1.4, c: '#fde047', look: 'punch', combo: 3, finMul: 2, finFx: { kb: 70 } },
    ab: ['Barril', 7, 'Lanzas un barril que inflige 90 al impactar, aturde 1 s y se rompe con una onda de 40 en un radio de 70.', () => { shot(P.angle, { f: 'kongBarrel', d: 90, c: '#a16207', c2: '#422006', sp: 600, r: 11, life: 1.2, fx: { stun: 1 }, boom: P.evoAb ? 130 : 70, bd: P.evoAb ? 70 : 40 }); sfx('throw'); }],
    sec: ['Palmadas al suelo', 9, 'Golpeas el suelo con las dos manos 4 veces: cada palmada es una onda que aturde un poco (40).', () => rep(4, 0.25, () => { cast('palms',150,.28,gold); blast(P.x, P.y, 150, 40, { stun: 0.3 }, '#a16207'); game.shake = 5; }) ],
    ult: ['Puñetazo gigante', 'Giras el brazo para cargar y sueltas un puñetazo enorme que manda todo lejos (300 en un cono grande).', () => { aura(0.8, 'spark', '#fde047'); after(0.7, () => { cast('giantPunch',260,.45,gold); cone(260, 1.4, 300, { kb: 150, stun: 1 }); game.shake = 14; game.flash = 0.2; }); say('¡DK!', '#fde047', 26); }],
    abEvo: ['Barril explosivo', 'El barril explota en más radio.'],
    ultEvo: ['Plátanos dorados', 'Después del puñetazo te curas un 25 %.', () => after(0.8, () => H.heal(0.25))],
    perks: [['dkP', 'Puño de gorila', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['dkB', 'Plátanos', '+30 de vida máxima.', 2, () => { P.maxHp += 30; heal(30); }]],
    leg: ['Rey de la jungla', 'Los puños hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['throw', 'stomp', 'charge'] });

  // ================================================ Pokémon
  def({ id: 'pikachu', name: 'Pikachu', role: 'dano', rare: 'legendario', color: '#facc15', body: '#facc15', hp: 95, speed: 285, dmg: 12, rate: 3.6, weapon: 'Impactrueno',
    desc: 'El Pokémon eléctrico más famoso. Pequeño, rapidísimo, con rayos que saltan de enemigo en enemigo.',
    atk: { t: 'shot', o: { f: 'thundershock', c: '#fde047', c2: '#fff', sp: 1300, r: 4, chain: 1 }, snd: 'zap' },
    ab: ['Ataque rápido', 6, 'Te mueves tan rápido que solo se ve una estela: cruzas a los enemigos (60) y vuelves a por otro.', () => { dash(220, 60, null, '#fde047', 26); after(0.2, () => dash(160, 40, null, '#fde047', 26)); sfx('dash'); }],
    sec: ['Cola férrea', 8, 'Giras y golpeas con la cola de rayo a todos los de alrededor (80, aturde).', () => { cast('ironTail',100,.38,ice); blast(P.x, P.y, 100, 80, { stun: 0.7, kb: 40 }, '#e2e8f0'); sfx('spin'); }],
    ult: ['Trueno', 'Llamas a una tormenta 5 s: cada 0,4 s cae un rayo sobre un enemigo (50 en área).', () => { zone('storm', P.x, P.y, 360, 5, { follow: true, col: '#475569' }); rep(13, 0.4, () => { const e = near(P.x, P.y, 6, 420)[Math.floor(Math.random() * 6)] || near(P.x, P.y, 1, 420)[0]; if (e) {cast('thunder',46,.25,gold,e.x,e.y);lightningAt(e.x, e.y, 33 * P.wDmg);} }); say('¡PIKAAA... CHUUU!', '#fde047', 24); }],
    abEvo: ['Electrizado', 'El Ataque rápido aturde 0,5 s.', () => { for (const e of foes(P.x, P.y, 220)) stun(e, 0.5); }],
    ultEvo: ['Placaje eléctrico', 'Al acabar, cargas contra todos (150 en línea).', () => after(5, () => dash(300, 150, { stun: 1 }, '#fde047', 40))],
    perks: [['pkE', 'Electricidad estática', 'Los rayos saltan a 1 enemigo más.', 2, () => { P.nvChain = (P.nvChain || 0) + 1; }], ['pkV', 'Agilidad', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Bola luminosa', 'Los rayos hacen un 50 % más.', () => { P.wDmg *= 1.5; }],
    anims: ['charge', 'spin', 'power'] });

  def({ id: 'lucario', name: 'Lucario', role: 'dano', rare: 'epico', color: '#3b82f6', body: '#1e3a8a', hp: 125, speed: 260, melee: true, reach: 82, dmg: 16, rate: 3, weapon: 'Aura',
    desc: 'El Pokémon aura. Pega más fuerte cuanta menos vida tiene, lanza esferas aura y ve la energía de los enemigos.',
    atk: { t: 'melee', reach: 82, arc: 1.4, c: '#60a5fa', look: 'punch', combo: 3, finMul: 1.8, on: () => {} },
    ab: ['Esfera aural', 7, 'Lanzas una esfera aura azul que persigue al enemigo (90, más daño cuanta menos vida tengas).', () => { const k = 1 + (1 - P.hp / P.maxHp) * 1.2; shot(P.angle, { f: 'auraSphere', d: 90 * k, c: '#3b82f6', c2: '#dbeafe', sp: 680, r: 10 * k, homing: 5, life: 1.4 }); sfx('magic'); }],
    sec: ['Contraataque', 8, 'Te pones en guardia 1 s: si te golpean, desapareces y contraatacas a todos los de alrededor (120).', () => { guard(1); P.nvCounter = 1; aura(1, 'glow', '#60a5fa'); after(1, () => { if (P.nvCounter === 2) { blast(P.x, P.y, 150, 120, { kb: 60 }, '#3b82f6'); } P.nvCounter = 0; }); }],
    ult: ['Megaevolución', 'Megaevolucionas 8 s: el aura se dispara (más daño y velocidad) y cada golpe suelta una pequeña esfera aural.', () => { aura(8, 'flame', '#3b82f6'); buff(8, true, true); P.nvMega = 8; blast(P.x, P.y, 160, 80, { kb: 50 }, '#93c5fd'); say('¡Megaevolución!', '#93c5fd', 22); }],
    abEvo: ['Doble esfera', 'Lanzas dos esferas.', () => shot(P.angle + 0.25, { f: 'auraSphere', d: 60, c: '#3b82f6', c2: '#dbeafe', sp: 680, r: 8, homing: 5, life: 1.4 })],
    ultEvo: ['Aura vital', 'Te curas un 25 % al megaevolucionar.', () => H.heal(0.25)],
    perks: [['lcA', 'Aura', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lcV', 'Velocidad extrema', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Guardián del aura', 'Golpes y esferas hacen un 30 % más.', () => { P.wDmg *= 1.3; }],
    tick(dt) { if (P.nvMega > 0) P.nvMega -= dt; if (P.nvCounter === 1 && P._nvCh !== undefined && P.hp < P._nvCh) P.nvCounter = 2; P._nvCh = P.hp; P.nvAuraBoost = 1 + (1 - P.hp / P.maxHp) * 0.6; },
    anims: ['throw', 'power', 'power'] });

  def({ id: 'mewtwo', name: 'Mewtwo', role: 'dano', rare: 'legendario', color: '#a855f7', body: '#d8b4fe', hp: 120, speed: 250, dmg: 15, rate: 2.6, weapon: 'Bola sombra',
    desc: 'El Pokémon creado en un laboratorio. Psíquico puro: bolas sombra, levitación y una barrera que devuelve los ataques.',
    atk: { t: 'shot', o: { f: 'psyBall', c: '#7e22ce', c2: '#e9d5ff', sp: 700, r: 8 }, snd: 'magic' },
    ab: ['Psíquico', 8, 'Levantas a todos los enemigos de alrededor y los aplastas contra el suelo (80, aturde 1 s).', () => { cast('psychic',240,.55,'#ac65ff'); for (const e of foes(P.x, P.y, 240)) stun(e, 0.5); after(0.45, () => blast(P.x, P.y, 240, 80, { stun: 1 }, '#c084fc')); sfx('magic'); }],
    sec: ['Teletransporte', 5, 'Desapareces y apareces donde apuntas.', () => {cast('warp',46,.39,'#c084fc');blink(260, '#c084fc');cast('warp',46,.44,'#c084fc')}],
    ult: ['Onda mental', 'Cargas una bola sombra gigante 0,8 s y la lanzas: atraviesa todo (150) y deja aturdidos a los que toca.', () => { aura(0.8, 'glow', '#7e22ce'); after(0.8, () => shot(P.angle, { f: 'psyStrike', d: 150, c: '#581c87', c2: '#f3e8ff', sp: 520, r: 30, pierce: 99, life: 2, fx: { stun: 1.2 }, boom: P.evoUlt ? 200 : 0, bd: 100 })); say('¿Quién soy yo?', '#e9d5ff', 22); }],
    abEvo: ['Barrera', 'Después de Psíquico, una barrera que para las balas 2 s.', () => zone('dome', P.x, P.y, 90, 2, { follow: true, eat: 1, col: '#c084fc' })],
    ultEvo: ['Megamewtwo Y', 'La bola explota al chocar contra el primero (100 en área).'],
    perks: [['mwP', 'Poder psíquico', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['mwC', 'Mente fría', 'Todo se recarga un 10 % antes.', 2, () => { P.cdMult *= 0.9; P.abCdMult *= 0.9; }]],
    leg: ['El más poderoso', 'Las bolas sombra hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['force', 'charge', 'vanish'] });

  // ================================================ Otros videojuegos
  def({ id: 'knuckles', name: 'Knuckles', role: 'tanque', rare: 'epico', color: '#dc2626', body: '#dc2626', hp: 170, speed: 260, melee: true, reach: 76, dmg: 20, rate: 2.6, weapon: 'Puños con pinchos',
    desc: 'El guardián de la Esmeralda Maestra. Puños con pinchos, planea y excava bajo tierra.',
    atk: { t: 'melee', reach: 76, arc: 1.3, c: '#f8fafc', look: 'punch', combo: 3, finMul: 1.9 },
    ab: ['Excavar', 8, 'Te metes bajo tierra 1 s (no te tocan) y sales donde apuntas con un uppercut (110).', () => { const p = aim(260); P.hurtCd = Math.max(P.hurtCd || 0, 1); cast('dig',110,1.08,'#a16207',p.x,p.y); P.stealth = Math.max(P.stealth || 0, 0.9); after(0.9, () => { P.x = p.x; P.y = p.y; pushOutWalls(P); blast(P.x, P.y, 110, 110, { stun: 0.8 }, '#a16207'); game.shake = 8; }); }],
    sec: ['Planear', 8, 'Saltas y planeas hacia delante; al caer, puñetazo al suelo (70).', () => { dash(320, 30, null, '#dc2626', 20); after(0.3, () => blast(P.x, P.y, 120, 70, { kb: 50 }, '#dc2626')); }],
    ult: ['Esmeralda Maestra', 'La Esmeralda te llena de poder 8 s: cada golpe suelta una onda verde y recibes menos daño.', () => { aura(8, 'glow', '#22c55e'); buff(8, true, true); P.armor += 2; after(8, () => { P.armor -= 2; }); cast('masterGem',180,.68,mint); blast(P.x, P.y, 180, 100, { kb: 60 }, '#22c55e'); say('¡No soy de los que sonríen!', '#86efac', 20); }],
    abEvo: ['Terremoto', 'Al salir, el suelo tiembla (60 en más radio).', () => after(0.92, () => blast(P.x, P.y, 200, 60, null, '#a16207'))],
    ultEvo: ['Guardián', 'Te curas un 25 % al empezar.', () => H.heal(0.25)],
    perks: [['knP', 'Pinchos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['knE', 'Equidna', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Guardián de la Esmeralda', 'Los puños hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['vanish', 'power', 'charge'] });

  def({ id: 'tails', name: 'Tails', role: 'apoyo', rare: 'epico', color: '#fbbf24', body: '#f59e0b', hp: 110, speed: 270, dmg: 10, rate: 4, weapon: 'Cañón de energía',
    desc: 'El zorro de dos colas, el inventor amigo de Sonic. Vuela girando las colas y llena el campo de inventos.',
    atk: { t: 'shot', o: { f: 'twinPulse', c: '#38bdf8', c2: '#fff', sp: 820, r: 5 }, snd: 'zap' },
    ab: ['Torreta casera', 10, 'Montas una torreta que dispara 10 s (18 por bala).', () => { const p = aim(60); zone('pet', p.x, p.y, 13, 10, { art: 'turret', col: '#fbbf24', shoot: 0.3, sd: 18, sf: 'orb', nvShot:'tailsTurret', sr: 440 }); sfx('mech'); }],
    sec: ['Vuelo de cola', 8, 'Giras las colas como hélices y vuelas 2 s (no te tocan) dejando un remolino que corta (25/s).', () => { P.hurtCd = Math.max(P.hurtCd || 0, 2); buff(2, false, true); zone('vortex', P.x, P.y, 60, 2, { follow: true, dps: 25, col: '#fbbf24', c2: '#fff' }); }],
    ult: ['El Tornado', 'Tu avioneta hace tres pasadas. Cada una provoca seis impactos de 60 en un radio de 50 por impacto y cura 20 a cada aliado vivo.', () => { rep(3, 1, k => { const a = P.angle + k * 2.1; cast('tornadoPlane',360,.92,gold,P.x,P.y,a); rain(6, 50, 60, null, '#fbbf24', 0.4); for (const Q of players) if (!Q.dead) asP(Q, () => heal(20)); }); say('¡Allá voy, Sonic!', '#fde68a', 22); }],
    abEvo: ['Torreta doble', 'Montas dos torretas.', () => { const p = aim(60); zone('pet', p.x + 30, p.y, 13, 10, { art: 'turret', col: '#fbbf24', shoot: 0.3, sd: 18, sf: 'orb', nvShot:'tailsTurret', sr: 440 }); }],
    ultEvo: ['Anillos de reparación', 'Al acabar el equipo se cura un 20 % más.', () => after(3, () => { for (const Q of players) if (!Q.dead) asP(Q, () => H.heal(0.2)); })],
    perks: [['tlI', 'Inventor', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['tlV', 'Hélice', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Genio', 'Todo hace un 30 % más.', () => { P.wDmg *= 1.3; }],
    anims: ['plant', 'call', 'spin'] });

  def({ id: 'spyro', name: 'Spyro', role: 'dano', rare: 'epico', color: '#a855f7', body: '#7e22ce', hp: 125, speed: 265, dmg: 9, rate: 8, range: 260, weapon: 'Fuego',
    desc: 'El pequeño dragón morado. Echa fuego, embiste con los cuernos y le acompaña Sparx, la libélula que lo protege.',
    atk: { t: 'beam', c: '#f97316', len: 240, w: 30, fx: { burn: 6, bt: 2 } },
    ab: ['Embestida', 6, 'Bajas los cuernos y embistes: arrollas y lanzas a los de la línea (80).', () => { dash(260, 80, { kb: 80 }, '#a855f7', 30); sfx('dash'); }],
    sec: ['Sparx', 14, 'Sparx vuela a tu alrededor 12 s, pica a los enemigos cercanos (20) y te cura un poco.', () => zone('pet', P.x, P.y, 7, 12, { art: 'sparx', orbit: 3, od: 34, bite: 20, bev: 0.4, col: '#facc15', heal: 3 })],
    ult: ['Supercarga', 'Corres envuelto en fuego 6 s: todo lo que tocas recibe 50 y sale volando; las llamas van delante.', () => { P.nvSuper = 6; buff(6, false, true); aura(6, 'flame', '#f97316'); say('¡Supercarga!', '#fdba74', 22); }],
    abEvo: ['Cuernos de oro', 'La embestida aturde 0,8 s.', () => { for (const e of foes(P.x, P.y, 260)) stun(e, 0.8); }],
    ultEvo: ['Aliento de hielo', 'Al acabar, aliento de hielo que congela a los de delante.', () => after(6, () => cone(260, 0.8, 50, { freeze: 1.5 }))],
    perks: [['spF', 'Fuego caliente', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['spG', 'Gemas', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Dragón legendario', 'El fuego hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    tick(dt) { if (P.nvSuper > 0) { P.nvSuper -= dt; for (const e of foes(P.x, P.y, P.r + 18)) if (!(e._nvRun > game.t)) { e._nvRun = game.t + 0.4; hurt(e, 50, { kb: 70, burn: 10 }); } } },
    anims: ['charge', 'call', 'charge'] });

  // Videojuegos II. Los efectos de secuencias se calculan con el tiempo de la zona.
  const ruby='#ff3658',lilac='#d9adff',ivory='#fff4d3';
  function shard(x,y,d,w,c){
    path(c,.96,0,x-d,y,x,y-w,x+d,y,x,y+w);
    path(snow,.78,0,x-d,y,x,y-w,x+d*.52,y)
  }
  function bladeArc(r,a,b,w,c){
    ribbon(r,a,b,w,c,.88);ribbon(r,a,b,Math.min(3,w*.26),snow,.97)
  }
  function slashLine(L,w,c,f){
    path(c,.8,0,-L,0,0,-w,L,0,0,w);
    path(snow,.96,1.8,-L,0,L,0);spark(0,0,w*2,snow,1-f,.36)
  }
  function bits(n,r,t,c){
    if(!NV.fxOn())return;
    around(n,t,i=>{const p=(i*.618+t*1.1)%1;
      ctx.translate(r*(.55+.45*p),0);ctx.rotate(i+t*2);
      ctx.fillStyle=c;ctx.globalAlpha*=sin(p*PI);ctx.fillRect(-2,-2,4,4)})
  }
  function seal(r,t,c){
    around(6,t,()=>{bladeArc(r,0,.91,6,c);gem(r*.85,0,6,3,c)});
    halo(0,0,r,c,.36,true)
  }
  function streak(L,c,w=3){path(c,.9,0,-L,0,0,-w,6,0,0,w);path(snow,.97,1,-L*.55,0,5,0)}
  shape('blaster',(b,r,t)=>{streak(24,ice);oval(-6,0,2,5,blue,1,1.5)});
  shape('bounceCore',(b,r,t)=>{ctx.rotate(t*7);polygon(8,r,coal,1);polygon(8,r,gold,1,1.6);around(3,0,()=>gem(r*.54,0,4,2,'#ff742e'));spark(0,0,4,snow,1)});
  S.ratchet={
    slash(r,a,b){at(0,0,a+b,()=>{path('#8fa8bf',1,5,14,0,r-20,0);path(gold,1,3,23,0,42,0);
      path(ice,1,6,r,-12,r-17,-14,r-24,0,r-17,14,r,12);oval(r-19,0,5,5,coal)})},
    ray(z,f){pulse(z.len,10,z.t,ice);at(z.len*sat(f*2),0,z.t*21,()=>{around(3,0,()=>{bladeArc(43,0,1.46,8,ice);path('#d8efff',.95,5,0,0,42,0)});oval(0,0,8,8,gold)});return true},
    pool(z,f,r){if(z.art!=='disco')return false;
      around(16,z.t*.54,i=>{const c=[pink,gold,mint,ice][i%4];
        ribbon(r,0,.32,13,c,.89);ctx.translate(r*.67,0);ctx.rotate(-z.t*2);gem(0,0,8,13,c)});
      arc(r*((z.t*2)%1),0,TAU,ice,.65,2);return true}
  };
  NV.art.wool=(g,z,f)=>{
    halo(0,0,42,ice,.83);around(8,f,()=>oval(16,0,10,9,ivory));
    oval(0,0,14,13,'#433950');for(const j of [-1,1]){oval(j*11,-7,8,4,coal);oval(j*5,-1,2,3,snow)}
    bits(12,48,z.t,gold)
  };

  shape('spartanTrace',()=>{streak(34,gold,2);path('#ff9623',1,1,-18,3,-7,3)});
  shape('stickyBlue',(b,r,t)=>{oval(0,0,r,r,'#1266a7');arc(r,0,TAU,ice,1,1.6);around(3,t*8,()=>gem(r*.56,0,4,2,snow));halo(0,0,r*2,ice,.85)});
  S.jefemaestro={
    pool(z,f,r,q){around(6,z.t*2,()=>{ribbon(r*.88,0,.91,8,blue,.86);path(ice,.94,2,r*.66,-10,r*(1-q*.78),0,r*.66,10)});
      halo(0,0,21+q*28,blue,1);oval(0,0,12,12,ice);spark(0,0,13+q*14,snow,.98,z.t);return true},
    aura(Q,t){around(8,t*.45,()=>at(37,0,0,()=>{polygon(6,9,'#afa039',.5);polygon(6,9,gold,.94,1.6)}));arc(49,-1.7,-1.7+TAU*sat(Q.nvAuT/8),ice,.96,2)}
  };
  NV.art.bash=(g,z,f)=>{g.rotate(z.a);bladeArc(90,-.5,1,15,gold);path('#85a264',1,12,17,-22,73,4,70,19);spark(76,6,21,ivory,1-f)};

  shape('relicTrace',(b,r)=>{streak(22,'#f9c271',2);gem(-7,0,5,3,snow)});
  shape('relicArrow',(b,r,t)=>{path('#bd7336',1,2,-19,0,7,0);for(let j of [-1,1])path(ivory,.95,2,-18,4*j,-11,0);
    path('#ff5211',1,0,-14,5,0,-6,10,0,-6,4);spark(4,0,8,gold,1,t*9)});
  shape('relicVolley',(b,r)=>{streak(31,gold,3);path('#f07838',.94,1,-27,-3,-9,-3)});
  S.lara={ray(z,f){for(let j=0;j<4;j++)at(z.len*(j+.5)/4,0,j+f*6,()=>{ribbon(17,0,4.2,6,'#cf9557',.81);bits(5,22,z.t,ivory)});return true}};
  NV.art.twinSpin=(g,z,f)=>{g.rotate(z.a+Math.floor(z.t*6)*.35);around(4,0,()=>{bladeArc(48,0,.9,6,gold);path('#bec3c8',.9,5,23,0,44,0);spark(47,0,15,ivory,1-(z.t*6)%1)})};

  shape('ignis',(b,r,t)=>{path('#ec3f12',.95,0,-22,-4,-10,1,-17,7,6,0);oval(0,0,r,r*.75,gold);spark(0,0,r,snow,1,t)});
  function glyph(n,r){
    const c=['#ff6c28',ice,gold][n];
    ctx.save();ctx.scale(r/24,r/24);
    if(n===0)path(c,1,3,-19,15,0,-19,19,15,-19,15,-9,3);
    if(n===1)path(c,1,3,0,19,-21,-14,21,-14,0,19,0,-4,8,-4);
    if(n===2)path(c,1,3,0,-21,-19,12,19,12,0,-21,0,2,-8,2);
    ctx.restore()
  }
  S.geralt={
    slash(r,a,b){ribbon(r*.81,a-.12,b,4,'#afe3ef',1);spark(r*cos(a+b),r*sin(a+b),12,snow,.95)},
    ray(z){path('#c4d2ec',.95,0,0,14,z.len,-16,z.len*.54,5);path(snow,1,2,0,-12,z.len,14);return true},
    aura(Q,t){if(Q.nvAuC===gold||Q.nvAuC==='#facc15'){seal(49,t,gold);around(3,t,()=>{ctx.translate(35,0);glyph(2,10)})}
      else{around(2,t*2,()=>{bladeArc(49,.1,2.4,8,'#d7e3fc');shard(32,0,13,5,ice)});bits(9,60,t,snow)}}
  };
  NV.art.witchSign=(g,z,f)=>{
    g.rotate(z.a);const fire=z.r===200,h=fire?.4:.5,c=fire?'#ff8521':ice;
    arc(z.r,-h,h,c,.82,2);
    if(fire)for(let i=-3;i<=3;i++)at(0,0,i*.108,()=>{const d=160+31*cos(i*11+z.t*10);path('#ff4c18',.76,0,27,0,d*.71,-13,d,0,d*.64,12);path(gold,.93,0,31,0,d*.66,-6,d*.87,1,d*.62,6)});
    else for(let j=0;j<3;j++)bladeArc(z.r*((f+j/3)%1),-h,2*h,13,ice);
    g.translate(59,0);g.rotate(-z.a);oval(0,0,28,28,coal,.75);glyph(fire?0:1,26)
  };
  shape('ebonyIvory',b=>{const light=b.color==='#f8fafc';path(light?ruby:snow,1,4,-21,0,6,0);path(light?snow:coal,1,2,-20,0,6,0);spark(3,0,5,ruby,1)});
  S.dante={
    slash(r,a,b){bladeArc(r*.85,a-.15,b,13,ruby);ribbon(r*.75,a+.15,b,5,'#4d102a',1)},
    ray(z){const L=z.len;path(ruby,.8,0,0,-25,L,0,0,25,L*.22,0);path(snow,1,0,0,-6,L,0,0,6);spark(L,0,23,ivory,1);return true},
    aura(Q,t){ctx.rotate(Q.angle);for(let j of [-1,1]){ctx.save();ctx.scale(1,j);ctx.rotate(.12*sin(t*9));
      path('#620929',.95,0,10,14,-10,53,-56,69,-41,42,-62,43,-26,19);
      path('#ff3857',1,3,8,15,-10,53,-56,69,-16,41,-62,43,-19,29,5,14);path('#ff9287',.9,1,6,16,-56,69);ctx.restore()}}
  };

  S.cloud={slash(r,a,b){at(0,0,a+b,()=>{path('#70808a',1,0,19,-10,r-15,-10,r,9,19,9);path(snow,1,2,19,9,r,9,r-15,-10);for(let x of [30,39])oval(x,0,3,3,mint)})}};
  NV.art.beamBlade=(g,z,f)=>{g.rotate(z.a);pulse(340,26,z.t,mint);bladeArc(320*sat(f*2),-.09,.18,22,mint);spark(126,0,29,gold,1-f)};
  NV.art.crossLimit=(g,z,f)=>{g.rotate(z.a);g.translate(86,0);g.rotate(z.second?-.82:.82);slashLine(71,z.full?17:10,z.full?gold:mint,f)};
  NV.art.omniCut=(g,z,f)=>{g.rotate(z.a);slashLine(65,10,gold,f);bits(7,48,z.t,ice)};
  NV.art.limitEnd=(g,z,f)=>{around(10,f,()=>{shard(120*f,0,35,7,gold);spark(133*f,0,10,snow,1-f)});arc(160*f,0,TAU,mint,1-f,4)};

  function feather(r){
    path('#0a0c1e',1,0,-r,0,-r*.52,-r*.38,r*.36,-r*.29,r,0,r*.24,r*.34,-r*.68,r*.21);
    path('#a4a4c9',.94,1,-r,0,r,0);
    for(let i=-2;i<=1;i++)path('#625d83',.88,1,i*r*.27,0,(i+1)*r*.27,r*.23)
  }
  shape('blackPlume',(b,r,t)=>{ctx.rotate(t*7);feather(2.2*r)});
  S.sefirot={
    slash(r,a,b){ribbon(r*.82,a,b,3,lilac,.95);at(0,0,a+b,()=>{path(snow,.9,1.4,13,0,r,0);spark(r,0,11,lilac,1)})},
    ray(z,f){pulse(z.len,21,z.t,lilac);for(let j=0;j<9;j++)at(z.len*(j+.6)/10,-6,-.65,()=>feather(15+j));return true},
    pool(z,f,r,q){
      const d=r*(.08+.39*q*q);halo(0,0,d*1.8,'#ff651c',.97);
      around(3,z.t*.42,i=>{const v=r*(.54+.15*i);oval(0,0,v,v*.53,'#ffcb94',.72,2);at(v*cos(z.t*4),v*.53*sin(z.t*4),0,()=>{oval(0,0,14,14,i?lilac:ice);oval(-4,-2,10,10,coal,.49)})});
      oval(0,0,d,d,'#ea4014',.83);around(11,z.t*2,()=>{ribbon(d,0,.81,d*.24,gold,.95);shard(d*.96,0,d*.29,8,'#ff8028')});oval(0,0,d*.63,d*.63,'#ffe587',.98);spark(0,0,d*.64,snow,.86,z.t);
      return true
    }
  };
  NV.art.octa=(g,z,f)=>{g.rotate(z.a);g.translate(90,0);g.rotate(z.flip?.93:-.93);slashLine(82,6,lilac,f)};

  shape('kikoken',(b,r,t)=>{oval(0,0,r,r,'#2c67de');around(3,t*12,()=>{bladeArc(r,0,2.22,7,ice);gem(r*.53,0,4,2,snow)});spark(0,0,r*.65,snow,.99)});
  function boot(r,c){path(c,1,9,15,0,r-11,0);oval(r-8,0,11,6,snow,1,0,.52);path(gold,1,3,r-26,-5,r-26,5)}
  S.chunli={slash(r,a,b){at(0,0,a+b,()=>boot(r,blue));bladeArc(r*.79,a,b,6,gold)}};
  NV.art.kicks=(g,z,f)=>{
    g.rotate(z.a);const special=z.r>100;arc(z.r,special?-.7:-.65,special?.7:.65,ice,.87,2);
    for(let j=0;j<3;j++)at(0,0,.52*sin((z.kickIndex-j)*2.4),()=>{g.globalAlpha*=1-j*.28;boot(z.r,special?gold:blue);spark(z.r-5,0,10,ice,1)});
  };
  NV.art.phoenixKick=(g,z,f)=>{g.rotate(z.a);for(let j of [-1,1])at(0,0,0,()=>{g.scale(1,j);path(gold,.9,0,20,0,68,61,65,41,108,58,87,29,118,32,93,0);path(snow,1,3,26,0,84,24,110,28)});boot(120,blue)};
  shape('stormGod',(b,r,t)=>{ctx.translate(-24,0);lightning(30,7,t,ice);oval(21,0,5,5,snow)});
  S.raiden={
    ray(z){for(let j of [-1,1])at(0,j*15,0,()=>lightning(z.len,15,z.t+j*.09,blue));pulse(z.len,z.r,z.t,ice);return true},
    aura(Q,t){around(5,t*4,()=>{lightning(48,12,t,blue);spark(46,0,7,ice,1)})}
  };
  NV.art.thunderDoor=(g,z,f)=>{around(5,z.t,()=>lightning(z.r*(1-f),12,z.t,blue));arc(z.r*f,0,TAU,ice,1-f,3)};
  NV.art.divine=(g,z,f)=>{around(3,z.seed,()=>{lightning(54,16,z.t,ice);bladeArc(34*f,0,1.8,4,blue)});spark(0,0,26,snow,1-f)};

  S.ezio={
    slash(r,a,b){at(0,0,a+b,()=>{shard(r*.68,0,r*.32,4,snow);path('#b92536',1,3,20,5,47,5)})},
    pool(z,f,r){around(NV.fxOn()?14:7,z.t*.37,i=>{const d=r*(.22+.43*sin(i*7+z.t)**2);oval(d,0,r*.33,r*.27,i%2?'#9faab8':'#576474',.28);ribbon(r*.91,0,.5,4,snow,.52)});return true},
    pet(z){ctx.rotate(z.a||0);path('#ce1936',.86,0,-32,-9,0,-5,0,5,-25,7,-18,0);ctx.rotate(-(z.a||0))}
  };
  NV.art.eagleDive=(g,z,f)=>{g.rotate(z.a);for(let j of [-1,1]){g.save();g.scale(1,j);for(let i=0;i<6;i++)path(i%2?snow:'#c4d3ec',.93,0,13,4,-17-i*8,26+i*7,-22-i*6,11+i*7);path(ruby,1,2,0,0,-58,51);g.restore()}spark(4,0,21,gold,.95)};
  S.yorha={
    slash(r,a,b){ribbon(r*.92,a,b,12,coal,.92);ribbon(r*.77,a,b,3,snow,1);bits(8,r,a,ivory)},
    ray(z,f){if(z.k==='trail'){for(let i=1;i<=5;i++)at(z.len*i/6,0,.7,()=>{polygon(4,14,coal,.8);polygon(4,14,snow,.9,1);bits(5,22,z.t,snow)})}
      else{path('#f2ddaf',.59,2*z.r,0,0,z.len,0);path(snow,1,6,0,0,z.len,0);for(let j=0;j<6;j++)oval(z.len*((z.t*2+j/6)%1),0,4,z.r,ivory,.87,2);spark(z.len,0,24,snow,.93)}return true},
    pet(z){bits(6,22,z.t,ruby)},
    aura(Q,t){around(4,t*2,()=>{path(ruby,.95,2,25,-13,43,-13,43,6);gem(34,0,5,4,snow)});bits(14,48,t,ruby)}
  };
  shape('podPulse',()=>{streak(17,ivory);gem(0,0,4,3,ruby)});
  function windBlade(r){path(ice,1,0,-r,0,-r*.33,-r*.39,r,0,-r*.33,r*.39);path('#317b99',1,0,-r,0,r,0,-r*.33,r*.31);oval(-r,0,3,3,snow,1,1.5)}
  shape('windKnife',(b,r)=>windBlade(2.5*r));
  shape('knifeStorm',(b,r)=>{windBlade(3*r);path(ice,.88,2,-26,0,-9,0)});
  S.jett={
    ray(z){for(let i of [-1,1])curve(ice,3,.94,0,i*11,z.len*.42,-i*30,z.len*.68,i*30,z.len,0);return true},
    pool(z,f,r){around(4,z.t*(z.k==='vortex'?7:2),i=>{bladeArc(r*(.96-.16*i),0,2.8,11,ice);if(z.k==='field')oval(r*.36,0,r*.55,r*.33,'#87cfde',.22)});return true}
  };
  NV.art.bladeRing=(g,z,f)=>{around(5,z.t*2,()=>{g.translate(41+3*sin(z.t*10),0);windBlade(14);bladeArc(21,2.8,.65,3,ice)})};

  shape('leonShot',()=>{streak(24,'#f5c27e');oval(4,0,3,2,ivory)});
  shape('leonSpread',()=>{streak(13,'#ffab47',2);spark(0,0,4,gold,1)});
  shape('finalImpact',(b,r,t)=>{path('#ff601b',.9,0,-r*4,0,-r,-r*.7,-r,r*.7);path(gold,1,0,-r*2.7,0,-r,-5,-r,5);path('#62714e',1,0,-r,-6,5,-6,14,0,5,6,-r,6);path('#e5dfac',1,3,-4,-6,-4,6);spark(-r,0,7,snow,1,t)});
  NV.art.roundhouse=(g,z,f)=>{g.rotate(z.a+TAU*f);bladeArc(100,-3.9,3.9,14,'#dbc3a0');path('#53352a',1,14,20,0,87,0);oval(88,0,11,7,coal,1,0,.66);spark(96,0,12,gold,.9)};
  NV.art.fanFlash=(g,z,f)=>{g.rotate(z.a);for(let i=0;i<8;i++)at(0,0,-.3+.6*i/7,()=>path(gold,1-f,1,16,0,38+f*64,0));spark(21,0,18,ivory,1-f)};

  S.freddy={
    slash(r,a,b){at(0,0,a+b,()=>{path('#4b382d',1,10,18,0,r-9,0);oval(r-12,0,14,14,coal);for(let j of [-1,0,1])path('#c39765',.95,1,r-22,j*6,r-2,j*6)})},
    pool(z,f,r){around(8,z.seed,()=>{const d=r*.68;oval(d,0,r*.28,r*.15,'#070917',.39);for(let j of [-1,1])oval(d,j*12,7,4,gold,.72+.22*sin(z.t*12));ribbon(r,0,.41,12,'#515776',.66)});bits(22,r,z.t,ivory);return true},
    pet(z){around(4,z.t*2,()=>{gem(21,0,4,3,z.col);ribbon(24,0,1,3,z.col,.92)})}
  };
  NV.art.jumpScare=(g,z,f)=>{
    arc(140,0,TAU,gold,.67,2);const d=62-22*f;
    around(16,.05,()=>{path('#fff0c8',.94,0,d+13,-8,d-7,0,d+13,8);path('#8c5836',.82,3,d+18,0,117,0)});
    for(let j of [-1,1]){oval(j*19,-24,14,17,coal);oval(j*19,-24,5,7,snow);spark(j*19,-24,10,ruby,.83)}
    if(NV.fxOn())for(let j=0;j<9;j++){const y=104*sin(z.seed+j*9+Math.floor(z.t*21));path(ivory,.54,1,-76,y,80,y)}
  };
  function boneBar(r,c){
    path(coal,1,9,-r,0,r,0);path(c,1,5,-r,0,r,0);
    for(let j of [-1,1])for(let i of [-1,1])oval(r*j,i*3,4,4,c)
  }
  shape('flyingBone',(b,r,t)=>{ctx.rotate(t*11);boneBar(10,snow)});
  S.papyrus={pool(z,f,r,q){
    if(z.k==='mark'){ctx.rotate(z.seed+z.t*5);boneBar(7+q*16,z.col);return true}
    if(z.nvBone){ctx.rotate(z.a+PI/2);boneBar(20,z.col);return true}
    ctx.fillStyle=z.col;ctx.globalAlpha*=.28;ctx.fillRect(-27,-27,54,54);ctx.globalAlpha/=.28;
    ctx.strokeStyle=z.col;ctx.lineWidth=2;ctx.strokeRect(-27,-27,54,54);
    if(z.slow){for(let j of [-1,1])path(snow,.95,2,-9,j*6,0,j*6+5,9,j*6)}
    else if(z.dps)path(gold,.95,0,-10,9,-6,-7,0,0,5,-15,11,9);
    else path(snow,.94,3,5,-14,-6,1,4,1,-4,14);return true
  }};
  NV.art.boneWave=(g,z,f)=>{g.rotate(z.a);arc(400,-.8,.8,ivory,.65,2);for(let i=-6;i<=6;i++)at(0,0,i*.12,()=>{g.translate(400*sat(f*1.65),0);boneBar(26,i%2?snow:ice)})};

  const gods=[gold,ice,ivory,ruby,pink];
  for(let i=0;i<5;i++)shape('bloodstone'+i,(b,r,t)=>{shard(0,0,2*r,r,ruby);oval(0,0,r*1.52,r,gods[i],1,1.6,t*8);spark(0,0,r*.73,gods[i],1)});
  S.zagreus={
    slash(r,a,b){bladeArc(r*.81,a-.18,b,9,ruby);ribbon(r*.74,a,b,3,gold,.97)},
    ray(z){for(let j of [-1,1])curve(ruby,5,.9,0,j*8,z.len*.35,25*j,z.len*.59,-22*j,z.len,j*8);bits(8,24,z.t,gold);return true},
    pool(z,f,r,q){around(4,z.t*5,()=>bladeArc(r*.87,0,1.4,11,ruby));shard(0,0,9+q*22,6,ivory);return true}
  };
  NV.art.olympian=(g,z,f)=>{
    const r=z.r;
    if(z.god===0){around(3,z.t*4,()=>lightning(r,11,z.t,gold));spark(0,0,17,snow,1-f)}
    if(z.god===1){g.rotate(z.a);const d=r*(.17+.83*sat(f*1.5));bladeArc(d,-1,2,55,'#1ea7db');bladeArc(d*.88,-1,2,16,ice);
      for(let j=-9;j<=9;j++)at(0,0,j*.1,()=>oval(d,0,5,11,snow,.86));for(let j of [-1,0,1])path(gold,.9,4,20,0,100,36*j,161,36*j)}
    if(z.god===2){seal(55,z.t,ivory);around(8,z.t,()=>shard(38,0,6,5,gold))}
    if(z.god===3){around(3,z.t*4,()=>bladeArc(59,0,1.68,15,ruby))}
    if(z.god===4){g.beginPath();g.moveTo(0,21);g.bezierCurveTo(-43,-9,-12,-29,0,-10);g.bezierCurveTo(12,-29,43,-9,0,21);ink(pink,.92);bits(9,34,z.t,pink)}
  };


  def({ id: 'ratchet', name: 'Ratchet y Clank', role: 'dano', rare: 'epico', color: '#facc15', body: '#78350f', hp: 125, speed: 255, melee: true, reach: 90, dmg: 18, rate: 2.8, weapon: 'OmniLlave',
    desc: 'Un lombax con su llave inglesa y un pequeño robot en la espalda. Lleva el arsenal más raro de la galaxia.',
    atk: { t: 'melee', reach: 90, arc: 1.5, c: '#cbd5e1', look: 'heavy', combo: 3, finMul: 1.8 },
    ab: ['Arsenal', 7, 'Disparas el arma del momento (cambia cada vez): Desintegrador (balas), Bombardero (granadas) o Transformador (convierte a los débiles en ovejas).', () => { const w = P.nvArs = ((P.nvArs || 0) + 1) % 3, m = P.evoAb ? 1.4 : 1; if (w === 0) fan(5, 0.4, { f: 'blaster', d: 30 * m, c: '#38bdf8', sp: 1200, r: 3 }); else if (w === 1) fan(3, 0.5, { f: 'bounceCore', d: 40 * m, c: '#475569', c2: '#f97316', sp: 520, r: 7, boom: 80, bd: 50 }); else for (const e of near(P.x, P.y, 4, 300)) { cast('wool',48,.48,ice,e.x,e.y); if (!big(e) && e.hp < e.maxHp * 0.5) { hurt(e, e.hp + 1); pop(e.x, e.y, '¡BEEE!', '#f8fafc'); } else hurt(e, 50 * m, { stun: 1 }); } say(['Desintegrador', 'Bombardero', 'Transformador'][w], '#fde047'); }],
    sec: ['Clank: helipack', 6, 'Clank saca las hélices: saltas largo y planeas (no te tocan).', () => { P.hurtCd = Math.max(P.hurtCd || 0, 0.6); dash(300, 0, null, '#94a3b8', 10); }],
    ult: ['Groovitrón', 'Lanzas una bola de discoteca: todos los enemigos de alrededor se ponen a bailar 5 s (no hacen nada) y les pegas un 25 % más.', () => { const p = aim(200); zone('field', p.x, p.y, 300, 5, { col: '#f472b6', c2: '#fde047', sym: '♫', art: 'disco', pulse: 0.5, pr: 300, pd: 0, pfx: { stun: 0.6, weak: 1 } }); say('¡A bailar!', '#f9a8d4', 22); sfx('note'); }],
    abEvo: ['Arsenal mejorado', 'Las armas hacen un 40 % más.'],
    ultEvo: ['Mr. Zurkon', 'Sale Mr. Zurkon, el robot que dispara 10 s.', () => zone('pet', P.x, P.y, 9, 10, { art: 'turret', orbit: 2, od: 40, shoot: 0.35, sd: 20, sf: 'bullet', col: '#ef4444' })],
    perks: [['rcL', 'Llave mejorada', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['rcN', 'Nanotecnología', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['RYNO', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['throw', 'throw', 'spin'] });

  def({ id: 'jefemaestro', name: 'Jefe Maestro', role: 'tanque', rare: 'legendario', color: '#facc15', body: '#4d7c0f', hp: 180, speed: 240, dmg: 9, rate: 8, range: 600, weapon: 'Fusil de asalto',
    desc: 'El Spartan John-117. Fusil de asalto, granadas de plasma que se pegan y un escudo de energía que se recarga.',
    atk: { t: 'shot', o: { f: 'spartanTrace', c: '#fde047', c2: '#fff', sp: 1400, r: 3 }, cone: 0.1, snd: 'rifle' },
    ab: ['Granada de plasma', 7, 'Lanzas una granada azul que se pega al primero que toca y estalla 1 s después (130).', () => shot(P.angle, { f: 'stickyBlue', d: 0, c: '#38bdf8', c2: '#e0f2fe', sp: 640, r: 7, life: 1, z: (b, e) => { NV.attach(zone('mark', e.x, e.y, 120, 1, { col: '#38bdf8', boomAt: 0.95, boomR: 120, boomD: 130 }), e); pop(e.x, e.y, '¡Pegada!', '#bae6fd'); } })],
    sec: ['Golpe cuerpo a cuerpo', 4, 'Un culatazo que deja aturdido al de delante (70).', () => { cast('bash',90,.32,gold); cone(90, 1, 70, { stun: 1, kb: 40 }); }],
    ult: ['Sobrescudo', 'Te proteges durante 1,5 s y ganas 5 de armadura y mayor cadencia durante 8 s.', () => { guard(1.5); P.armor += 5; buff(8, false, false, true); aura(8, 'glow', '#facc15'); P.nvSpartan = 8; after(8, () => { P.armor -= 5; }); say('Termina la pelea.', '#fde68a', 22); }],
    abEvo: ['Dos granadas', 'Lanzas una de fragmentación también (70 en área).', () => shot(P.angle + 0.3, { f: 'stickyBlue', d: 30, c: '#4d7c0f', c2: '#facc15', sp: 560, r: 6, boom: 90, bd: 70, life: 0.9 })],
    ultEvo: ['Escudo de energía', 'Al acabar te curas un 30 %.', () => after(8, () => H.heal(0.3))],
    perks: [['mcA', 'MJOLNIR', 'Recibes un 8 % menos de daño.', 2, () => { P.armor += 1; }], ['mcF', 'Fusil MA5', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }]],
    leg: ['Spartan-117', 'El fusil hace un 30 % más y el escudo se recarga solo (+2 de vida por segundo).', () => { P.wDmg *= 1.3; P.regen = (P.regen || 0) + 2; }],
    tick(dt) { if (P.nvSpartan > 0) P.nvSpartan -= dt; }, anims: ['throw', 'power', 'punch'] });

  def({ id: 'lara', name: 'Lara Croft', role: 'dano', rare: 'epico', color: '#78350f', body: '#0f766e', hp: 110, speed: 265, dmg: 8, rate: 7, range: 520, weapon: 'Pistolas dobles',
    desc: 'La exploradora de tumbas. Dos pistolas que disparan a la vez, un arco con flechas de fuego y piruetas para esquivar.',
    atk: { t: 'shot', o: { f: 'relicTrace', c: '#fde68a', c2: '#fff', sp: 1300, r: 3 }, alt: true, cone: 0.08, snd: 'rifle' },
    ab: ['Flecha de fuego', 7, 'Tensas el arco y sueltas una flecha que estalla en llamas (90 y quema).', () => shot(P.angle, { f: 'relicArrow', d: 90, c: '#f97316', c2: '#78350f', sp: 1200, r: 4, boom: 80, bd: 30, fx: { burn: 12 } })],
    sec: ['Voltereta', 4, 'Ruedas hacia donde vas y no te tocan mientras.', () => { P.hurtCd = Math.max(P.hurtCd || 0, 0.4); dash(160, 0, null, '#78350f', 8); }],
    ult: ['Saqueadora de tumbas', 'Disparas 18 ráfagas giratorias en 3 s. Cada una lanza cuatro balas de 20 de daño.', () => { cast('twinSpin',55,3,gold).follow=true; rep(18, 1 / 6, k => { ringShots(4, { f: 'relicVolley', d: 20, c: '#fde68a', sp: 1200, r: 3 }, k * 0.35); }); say('Todo tiene un precio.', '#fde68a', 20); }],
    abEvo: ['Tres flechas', 'Sueltas tres flechas en abanico.', () => fan(2, 0.5, { f: 'relicArrow', d: 60, c: '#f97316', sp: 1200, r: 4, boom: 60, bd: 20 })],
    ultEvo: ['Ganzúa', 'Al acabar te curas un 20 %.', () => after(3, () => H.heal(0.2))],
    perks: [['lcP', 'Pistolas doradas', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lcS', 'Superviviente', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Leyenda', 'Las pistolas atraviesan a 1 enemigo y hacen un 25 % más.', () => { P.pierce += 1; P.wDmg *= 1.25; }],
    anims: ['throw', 'spin', 'castp'] });

  def({ id: 'geralt', name: 'Geralt de Rivia', role: 'dano', rare: 'legendario', color: '#e5e7eb', body: '#1f2937', hp: 140, speed: 250, melee: true, reach: 96, dmg: 18, rate: 2.6, weapon: 'Espadas de acero y plata',
    desc: 'El brujo. Espada de acero para los humanos y de plata para los monstruos, y las Señales mágicas: Igni, Aard y Quen.',
    atk: { t: 'melee', reach: 96, arc: 1.5, c: '#e2e8f0', look: 'cut', combo: 3, finMul: 1.8 },
    ab: ['Señales de brujo', 6, 'Alternas entre Igni (70 y quemadura), Aard (40, empuje y 1,2 s de aturdimiento) y Quen (3 s de protección).', () => { const s = P.nvSign || 0, m = P.evoAb ? 1.5 : 1; if (s === 0) { cast('witchSign',200,.36,gold); cone(200, 0.8, 70 * m, { burn: 15 * m }); for (let k = 0; k < 6; k++) shot(P.angle + rand(-0.4, 0.4), { f: 'ignis', d: 0, c: '#f97316', sp: 500, r: 7, life: 0.35, pierce: 99 }); } else if (s === 1) { cast('witchSign',240,.42,ice); cone(240, 1, 40 * m, { kb: 110, stun: 1.2 * m }); } else { guard(3); aura(3, 'glow', '#facc15'); } say(['Igni', 'Aard', 'Quen'][s], ['#f97316', '#93c5fd', '#facc15'][s]); P.nvSign = (s + 1) % 3; sfx('magic'); }],
    sec: ['Esquiva', 4, 'Un paso rápido de lado; si pasas junto a un enemigo, le cortas (50).', () => dash(140, 50, null, '#e5e7eb', 22)],
    ult: ['Plata para los monstruos', 'Sacas la espada de plata 8 s: los golpes hacen el doble a los jefes y a los mobs grandes y bebes la poción Golondrina (te curas 5 por segundo).', () => { P.nvSilver = 8; aura(8, 'glow', '#e5e7eb'); buff(8, true); P.regen = (P.regen || 0) + 5; after(8, () => { P.regen -= 5; }); say('El mal es el mal.', '#f1f5f9', 20); }],
    abEvo: ['Señales potentes', 'Las Señales hacen un 50 % más.'],
    ultEvo: ['Ojos de gato', 'Durante la ulti haces un 15 % más de crítico.', () => { P.critChance = (P.critChance || 0) + 0.15; after(8, () => { P.critChance -= 0.15; }); }],
    perks: [['grA', 'Acero', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['grS', 'Mutaciones', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Lobo Blanco', 'Las espadas hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    tick(dt) { if (P.nvSilver > 0) P.nvSilver -= dt; },
    bar: () => [((P.nvSign || 0) + 1) / 3, ['#f97316', '#93c5fd', '#facc15'][P.nvSign || 0], 'Siguiente: ' + ['Igni', 'Aard', 'Quen'][P.nvSign || 0]], anims: ['castp', 'power', null] });

  def({ id: 'dante', name: 'Dante', role: 'dano', rare: 'legendario', color: '#dc2626', body: '#b91c1c', hp: 135, speed: 265, melee: true, reach: 100, dmg: 17, rate: 3, weapon: 'Rebellion, Ebony e Ivory',
    desc: 'El cazador de demonios de Devil May Cry. Espada Rebellion, pistolas Ebony e Ivory y un medidor de estilo que sube de la D a la SSS.',
    atk: { t: 'melee', reach: 100, arc: 1.6, c: '#fecaca', look: 'cut', combo: 4, finMul: 1.8, on: () => { P.nvStyle = Math.min(6, (P.nvStyle || 0) + 0.12); P._nvSt = game.t; } },
    ab: ['Ebony e Ivory', 6, 'Disparas las dos pistolas sin parar 1,2 s (14 por bala) mientras sube el estilo.', () => rep(12, 0.1, k => { shot(P.angle + (k % 2 ? 0.05 : -0.05), { f: 'ebonyIvory', d: 14, pierce: P.evoAb ? 3 : 1, c: k % 2 ? '#f8fafc' : '#111827', c2: '#fff', sp: 1300, r: 3 }); P.nvStyle = Math.min(6, (P.nvStyle || 0) + 0.04); P._nvSt = game.t; })],
    sec: ['Stinger', 6, 'Te lanzas con la espada por delante (90).', () => { dash(240, 90, { kb: 50 }, '#dc2626', 30); P.nvStyle = Math.min(6, (P.nvStyle || 0) + 0.5); P._nvSt = game.t; }],
    ult: ['Devil Trigger', 'Te transformas en demonio 8 s: más daño (según el estilo), velocidad y te curas 6 por segundo.', () => { const s = P.nvStyle || 0; aura(8, 'flame', '#dc2626'); buff(8, true, true, true); P.regen = (P.regen || 0) + 6; after(8, () => { P.regen -= 6; }); blast(P.x, P.y, 160, 60 + s * 25, { kb: 60 }, '#dc2626'); say('¡Que empiece la fiesta!', '#fecaca', 22); }],
    abEvo: ['Lluvia de balas', 'Las balas atraviesan.'],
    ultEvo: ['Sin piedad', 'Al empezar, el estilo sube al máximo.', () => { P.nvStyle = 6; P._nvSt = game.t; }],
    perks: [['dnS', 'Estilo', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['dnP', 'Pizza', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Hijo de Sparda', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    tick(dt) { if (game.t - (P._nvSt || 0) > 2) P.nvStyle = Math.max(0, (P.nvStyle || 0) - dt * 0.8); P.nvStyleMul = 1 + (P.nvStyle || 0) * 0.05; },
    bar: () => { const s = Math.floor(P.nvStyle || 0); return [(P.nvStyle || 0) / 6, '#dc2626', 'Estilo ' + ['D', 'C', 'B', 'A', 'S', 'SS', 'SSS'][s]]; }, anims: ['castp', 'roar', 'lunge'] });

  def({ id: 'cloud', name: 'Cloud', role: 'dano', rare: 'legendario', color: '#facc15', body: '#4c1d95', hp: 140, speed: 250, melee: true, reach: 110, dmg: 23, rate: 1.9, weapon: 'Espada Mortedarma',
    desc: 'El ex-SOLDADO de Final Fantasy VII. Una espada enorme, el Límite que se llena al pegar y el Omnilátigo.',
    atk: { t: 'melee', reach: 110, arc: 1.7, c: '#e2e8f0', look: 'heavy', combo: 3, finMul: 1.9, on: () => { P.nvLimit = Math.min(100, (P.nvLimit || 0) + 3); } },
    ab: ['Haz espada', 8, 'La onda inflige 60 en línea. El estallido cercano causa 130 en un radio de 100 y aturde 0,6 s.', () => { const p = aim(120); blast(p.x, p.y, 100, 130, { stun: 0.6 }, '#facc15'); cast('beamBlade',340,.45,mint); lineHit(P.x, P.y, P.angle, 340, 26, 60); game.shake = 9; }],
    sec: ['Golpe cruzado', 8, 'Dos tajos en cruz delante (80 + 80). Si el Límite está lleno, son el doble.', () => { const k = (P.nvLimit || 0) >= 100 ? 2 : 1; if (k === 2) P.nvLimit = 0; cast('crossLimit',140,.35,gold).full=k===2?1:0; cone(140, 0.9, 80 * k, { kb: 30 }); after(0.15, () => { Object.assign(cast('crossLimit',140,.34,gold),{second:1,full:k===2?1:0}); cone(140, 0.9, 80 * k, { stun: 0.5 }); }); }],
    ult: ['Omnilátigo', 'Saltas de enemigo en enemigo dando 15 tajos (60 cada uno) y acabas con un golpe desde arriba (200).', () => { rep(15, 0.08, k => { const e = near(P.x, P.y, 3, 380)[Math.floor(Math.random() * 3)] || near(P.x, P.y, 1, 380)[0]; if (e) { hopTo(e, 30); cast('omniCut',65,.19,gold,e.x,e.y,k*2.4); hurt(e, 60); } }); after(1.3, () => { cast('limitEnd',160,.52,gold); blast(P.x, P.y, 160, 200, { kb: 70 }, '#facc15'); game.shake = 12; }); say('¡Omnilátigo!', '#fde047', 22); }],
    abEvo: ['Onda doble', 'La onda sale también hacia atrás.', () => lineHit(P.x, P.y, P.angle + Math.PI, 300, 26, 60)],
    ultEvo: ['Límite', 'Después de la ulti, el Límite se llena.', () => after(1.4, () => { P.nvLimit = 100; })],
    perks: [['clS', 'SOLDADO', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['clM', 'Materia', 'El Límite se llena un 50 % más rápido.', 2, () => { P.nvLimitMul = (P.nvLimitMul || 1) * 1.5; }]],
    leg: ['El ex-SOLDADO', 'La espada hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    bar: () => [(P.nvLimit || 0) / 100, '#facc15', 'Límite'], anims: ['slam', 'lunge', 'castp'] });

  def({ id: 'sefirot', name: 'Sefirot', role: 'dano', rare: 'legendario', color: '#e5e7eb', body: '#111827', hp: 135, speed: 255, melee: true, reach: 140, dmg: 19, rate: 2.2, weapon: 'Masamune',
    desc: 'El héroe caído de SOLDADO. Una katana larguísima, un ala negra y meteoritos que caen del cielo.',
    atk: { t: 'melee', reach: 140, arc: 1.1, c: '#f8fafc', look: 'cut', combo: 3, finMul: 1.8 },
    ab: ['Octaslash', 8, '8 tajos en un instante delante de ti (35 cada uno).', () => rep(8, 0.05, k => { cast('octa',150,.16,lilac,P.x,P.y,P.angle+(k%2?.3:-.3)).flip=k%2; cone(150, 1.2, 35, { kb: 8 }, P.angle + (k % 2 ? 0.3 : -0.3)); })],
    sec: ['Ala negra', 8, 'Sale tu ala negra: vuelas a donde apuntas y dejas caer plumas que cortan (40).', () => { const p = aim(280); dash(Math.hypot(p.x - P.x, p.y - P.y), 40, null, '#111827', 24); for (let k = 0; k < 5; k++) shot(rand(0, TAU), { f: 'blackPlume', d: 25, c: '#1f2937', c2: '#94a3b8', sp: 300, r: 5, life: 0.8 }); }],
    ult: ['Supernova', 'Invocas un meteorito del espacio: 1,2 s después cae y lo quema todo a tu alrededor (180 en 340 de radio).', () => { const p = aim(160); zone('mark', p.x, p.y, 340, 1.3, { col: '#f97316', boomAt: 1.2, boomR: 340, boomD: 180, boomFx: { burn: 15 } }); after(1.2, () => { game.flash = 0.5; game.shake = 18; }); say('Arrodíllate ante mí.', '#e5e7eb', 22); }],
    abEvo: ['16 tajos', 'Octaslash da 8 tajos más.', () => after(0.4, () => rep(8, 0.05, k => { cast('octa',150,.16,lilac,P.x,P.y,P.angle+(k%2?.3:-.3)).flip=k%2; cone(150, 1.2, 25, null, P.angle + (k % 2 ? 0.3 : -0.3)); }))],
    ultEvo: ['Meteoro', 'Caen también 6 meteoritos pequeños (80).', () => after(0.6, () => rain(6, 70, 80, { burn: 10 }, '#f97316', 0.6))],
    perks: [['sfM', 'Masamune', '+12 % de alcance.', 2, () => { P.reachMult = (P.reachMult || 1) * 1.12; }], ['sfJ', 'Células de Jénova', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Ángel de un ala', 'La katana hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['castp', 'force', 'vanish'] });

  def({ id: 'chunli', name: 'Chun-Li', role: 'dano', rare: 'epico', color: '#1d4ed8', body: '#1d4ed8', hp: 120, speed: 275, melee: true, reach: 76, dmg: 10, rate: 6, weapon: 'Patadas',
    desc: 'La luchadora más fuerte del mundo, de Street Fighter. Patadas rapidísimas, la Patada de las cien piernas y el Kikoken.',
    atk: { t: 'melee', reach: 76, arc: 1.4, c: '#93c5fd', look: 'kick', combo: 4, finMul: 1.7 },
    ab: ['Hyakuretsukyaku', 7, 'Encadenas 12 patadas de 12 de daño en 1,2 s. Cada golpe empuja al enemigo.', () => { rep(12, 0.1, k => { cast('kicks',100,.14,ice).kickIndex=k; cone(100, 1.3, 12, { kb: 4 }); }); }],
    sec: ['Kikoken', 7, 'Una bola de energía azul que avanza despacio y atraviesa (80).', () => shot(P.angle, { f: 'kikoken', d: 80, c: '#3b82f6', c2: '#dbeafe', sp: 420, r: 14, pierce: 99, life: 1.4 })],
    ult: ['Hoyokusen', 'Una ráfaga de patadas sobre el de delante y la patada final hacia arriba (30 × 10 y 150).', () => { const e = near(P.x + Math.cos(P.angle) * 60, P.y + Math.sin(P.angle) * 60, 1, 200)[0]; if (e) hopTo(e, 26); rep(10, 0.08, k => { cast('kicks',110,.12,ice).kickIndex=k; cone(110, 1.4, 30, { stun: 0.3 }); }); after(0.85, () => { cast('phoenixKick',120,.38,gold); cone(120, 1.4, 150, { kb: 100 }); game.shake = 10; }); say('¡Hoyokusen!', '#93c5fd', 22); }],
    abEvo: ['Patadas de grulla', 'Las patadas aturden.', () => after(1.2, () => cone(100, 1.3, 0, { stun: 0.7 }))],
    ultEvo: ['Spinning Bird Kick', 'Antes del Hoyokusen, giras boca abajo con las piernas abiertas (60 alrededor).', () => blast(P.x, P.y, 110, 60, { kb: 40 }, '#93c5fd')],
    perks: [['chP', 'Piernas fuertes', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['chV', 'Agilidad', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['La mujer más fuerte del mundo', 'Las patadas hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: [null, 'throw', 'lunge'] });

  def({ id: 'raiden', name: 'Raiden', role: 'dano', rare: 'legendario', color: '#60a5fa', body: '#f8fafc', hp: 125, speed: 255, dmg: 13, rate: 3, weapon: 'Rayos',
    desc: 'El dios del trueno de Mortal Kombat, con su sombrero de paja. Lanza rayos, se teletransporta y vuela como un torpedo.',
    atk: { t: 'shot', o: { f: 'stormGod', c: '#93c5fd', c2: '#fff', sp: 1400, r: 4, chain: 1 }, snd: 'zap' },
    ab: ['Torpedo', 7, 'Vuelas en horizontal hacia delante como un torpedo y empujas a todos (90).', () => { dash(320, 90, { kb: 90 }, '#60a5fa', 32); sfx('dash'); }],
    sec: ['Teletransporte', 6, 'Desapareces en un rayo y apareces donde apuntas, soltando una descarga (50).', () => { cast('thunderDoor',76,.38,ice); blink(260, '#93c5fd'); cast('thunderDoor',100,.38,ice); blast(P.x, P.y, 100, 50, { stun: 0.5 }, '#93c5fd'); }],
    ult: ['Ira divina', 'Llamas diez rayos de 22 de daño cada uno. Cada descarga aturde 0,5 s.', () => { rep(10, 0.18, () => { const e = near(P.x, P.y, 5, 500)[Math.floor(Math.random() * 5)] || near(P.x, P.y, 1, 500)[0]; if (e) { cast('divine',55,.26,ice,e.x,e.y); lightningAt(e.x, e.y, 22 * P.wDmg); stun(e, 0.5); } }); aura(2, 'spark', '#93c5fd'); say('¡Ira divina!', '#bfdbfe', 22); }],
    abEvo: ['Electrocución', 'Después del torpedo, descarga alrededor (60).', () => after(0.25, () => blast(P.x, P.y, 120, 60, { stun: 0.6 }, '#93c5fd'))],
    ultEvo: ['Tormenta', 'Caen 5 rayos más.', () => after(1.8, () => rep(5, 0.18, () => { const e = near(P.x, P.y, 1, 500)[0]; if (e) lightningAt(e.x, e.y, 22 * P.wDmg); }))],
    perks: [['rdT', 'Trueno', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['rdC', 'Cadena', 'Los rayos saltan a 1 enemigo más.', 2, () => { P.nvChain = (P.nvChain || 0) + 1; }]],
    leg: ['Dios del trueno', 'Los rayos hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    anims: ['charge', 'vanish', 'power'] });

  def({ id: 'ezio', name: 'Ezio', role: 'dano', rare: 'epico', color: '#dc2626', body: '#f8fafc', hp: 115, speed: 270, melee: true, reach: 64, dmg: 22, rate: 2.6, weapon: 'Hoja oculta',
    desc: 'Ezio Auditore, de Assassin\'s Creed. La hoja oculta remata a los débiles, se esconde entre la gente y llama a sus asesinos.',
    atk: { t: 'melee', reach: 64, arc: 1, c: '#e2e8f0', look: 'cut', combo: 3, finMul: 2.2, fx: { exec: 0.12 } },
    ab: ['Asesinato aéreo', 9, 'Saltas sobre el enemigo más fuerte a tu alcance, infliges 160 y ejecutas por debajo del 30 % de vida.', () => { const e = strong(P.x, P.y, 1, 420)[0]; if (!e) return; hopTo(e, 10); cast('eagleDive',88,.52,ivory,e.x,e.y); hurt(e, 160, { exec: 0.3 }); pop(e.x, e.y, '¡Requiescat in pace!', '#f8fafc', 14); }],
    sec: ['Bomba de humo', 10, 'Una bomba de humo: los de dentro no ven (aturdidos 2 s) y tú te vuelves invisible 2 s.', () => { zone('field', P.x, P.y, 140, 3, { col: '#94a3b8', c2: '#e2e8f0' }); for (const e of foes(P.x, P.y, 140)) stun(e, 2); P.stealth = Math.max(P.stealth || 0, 2); }],
    ult: ['Hermandad', 'Llamas a 3 asesinos que caen del cielo y luchan 10 s (35 por golpe, rematan a los débiles).', () => { pet('assassin', 3, 10, { r: 13, bite: 35, bev: 0.5, seek: 300, bfx: { exec: 0.2 }, col: '#f8fafc' }); say('Nada es verdad, todo está permitido.', '#f8fafc', 18); }],
    abEvo: ['Doble asesinato', 'Al caer, remata también al más cercano si está débil.', () => { const e = near(P.x, P.y, 2, 100)[1]; if (e) hurt(e, 80, { exec: 0.3 }); }],
    ultEvo: ['Águila', 'Un águila vuela en círculos y marca a los enemigos (reciben más daño).', () => { for (const e of foes(P.x, P.y, 500)) e.nvWeak = game.t + 10; }],
    perks: [['ezH', 'Hoja afilada', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ezA', 'Parkour', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Mentor', 'La hoja remata a los que tienen menos del 20 % y hace un 25 % más.', () => { P.wDmg *= 1.25; }],
    anims: ['lunge', 'call', 'vanish'] });

  def({ id: 'yorha', name: '2B', role: 'dano', rare: 'legendario', color: '#f8fafc', body: '#111827', hp: 120, speed: 265, melee: true, reach: 100, dmg: 16, rate: 3, weapon: 'Espadas y Pod',
    desc: 'La androide de YoRHa, de NieR: Automata. Una katana blanca, una espada grande y el Pod 042 que dispara solo.',
    atk: { t: 'melee', reach: 100, arc: 1.6, c: '#f8fafc', look: 'cut', combo: 4, finMul: 1.7 },
    ab: ['Pod: láser', 8, 'El Pod dispara un láser largo hacia donde apuntas (40 cada 0,2 s durante 1 s).', () => zone('beam', P.x, P.y, 14, 1, { a: P.angle, len: 520, col: '#f8fafc', c2: '#fef3c7', beamDps: 200, follow2: 1, max: 520 })],
    sec: ['Esquiva perfecta', 4, 'Esquivas hacia donde vas; si un enemigo estaba cerca, contraatacas (70).', () => { P.hurtCd = Math.max(P.hurtCd || 0, 0.5); const near1 = foes(P.x, P.y, 90).length; dash(150, near1 ? 70 : 0, null, '#f8fafc', 20); }],
    ult: ['Modo berserker', 'Durante 8 s aumentan tu daño, velocidad y cadencia. Pierdes 2 de regeneración y el Pod dispara por 18 cada 0,25 s.', () => { aura(8, 'flame', '#ef4444'); buff(8, true, true, true); P.regen = (P.regen || 0) - 2; after(8, () => { P.regen += 2; }); zone('pet', P.x, P.y, 9, 8, { art: 'pod', orbit: 2.2, od: 34, shoot: 0.25, sd: 18, sf: 'bullet', nvShot:'podPulse', col: '#f8fafc' }); say('La gloria para la humanidad.', '#f8fafc', 18); }],
    abEvo: ['Pod mejorado', 'El láser es más ancho.', () => { for (const z of mine('beam')) z.r *= 1.6; }],
    ultEvo: ['Pod 153', 'Sale un segundo Pod.', () => zone('pet', P.x, P.y, 9, 8, { art: 'pod', orbit: -2.2, od: 40, shoot: 0.3, sd: 18, sf: 'bullet', nvShot:'podPulse', col: '#f8fafc' })],
    perks: [['ybK', 'Katana virtuosa', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ybC', 'Chip de ataque', '+10 % de cadencia.', 2, () => { P.rateMult *= 1.1; }]],
    leg: ['YoRHa', 'Las espadas hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['castp', 'roar', null] });

  def({ id: 'jett', name: 'Jett', role: 'dano', rare: 'epico', color: '#bae6fd', body: '#1e3a8a', hp: 100, speed: 285, dmg: 22, rate: 2, range: 560, weapon: 'Kunais de viento',
    desc: 'La duelista coreana de Valorant. Ráfagas de viento, nubes de humo y un abanico de kunais que vuelven solos.',
    atk: { t: 'shot', o: { f: 'windKnife', c: '#e0f2fe', c2: '#38bdf8', sp: 1500, r: 4, pierce: 1 }, snd: 'knife' },
    ab: ['Viento de cola', 5, 'Te impulsas 260 en la dirección apuntada y esquivas el daño durante 0,4 s.', () => { P.hurtCd = Math.max(P.hurtCd || 0, 0.4); dash(260, 0, null, '#bae6fd', 10); zone('vortex', P.x, P.y, 50, 0.6, { col: '#bae6fd' }); }],
    sec: ['Nube', 9, 'Lanzas una nube de humo que tapa la vista a los de dentro (no disparan) 4 s.', () => { const p = aim(240); zone('field', p.x, p.y, 110, 4, { col: '#bae6fd', c2: '#fff', pulse: 0.5, pr: 110, pd: 0, pfx: { stun: 0.6 } }); }],
    ult: ['Tormenta de filos', 'Durante 10 s, al mantener el disparo lanzas cinco cuchillos de 60 de daño cada 0,45 s.', () => { cast('bladeRing',60,10,ice).follow=true; P.nvBlades = 10; say('¡Ven aquí!', '#e0f2fe', 22); }],
    abEvo: ['Viento cortante', 'La ráfaga corta a los que pasas (50).', () => dash(1, 50, null, '#bae6fd', 30)],
    ultEvo: ['Abanico', 'Al acabar, lanzas 10 kunais en círculo (40).', () => after(10, () => ringShots(10, { f: 'knifeStorm', d: 40, c: '#e0f2fe', sp: 1200, r: 4 }))],
    perks: [['jtK', 'Kunais', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jtV', 'Viento', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Duelista', 'Los kunais hacen un 35 % más.', () => { P.wDmg *= 1.35; }],
    tick(dt) { if (P.nvBlades > 0) { P.nvBlades -= dt; if (mouse.down && P === me && !(P._nvBl > game.t)) { P._nvBl = game.t + 0.45; fan(5, 0.3, { f: 'knifeStorm', d: 60, c: '#e0f2fe', c2: '#38bdf8', sp: 1600, r: 4 }); } } },
    anims: [null, 'throw', 'power'] });

  def({ id: 'leon', name: 'Leon Kennedy', role: 'dano', rare: 'epico', color: '#78350f', body: '#78350f', hp: 125, speed: 250, dmg: 18, rate: 2.4, range: 600, weapon: 'Pistola y cuchillo',
    desc: 'El agente de Resident Evil 4. Pistola, escopeta, cuchillo para rematar y una patada que lo cambia todo.',
    atk: { t: 'shot', o: { f: 'leonShot', c: '#fde68a', c2: '#fff', sp: 1500, r: 3 }, snd: 'rifle' },
    ab: ['Escopeta', 6, 'Un disparo de escopeta en cono que empuja (8 perdigones de 20).', () => { cast('fanFlash',110,.2,gold); fan(8, 0.6, { f: 'leonSpread', d: 20, c: '#fde68a', sp: 1100, r: 3, kb: 25, life: 0.35 }); sfx('shotgun'); }],
    sec: ['Patada giratoria', 6, 'Una patada en círculo que tira al suelo a todos los de alrededor (60).', () => { cast('roundhouse',100,.39,gold); blast(P.x, P.y, 100, 60, { kb: 70, stun: 0.8 }, '#78350f'); }],
    ult: ['Lanzacohetes especial', 'El impacto causa 150 y la explosión inflige otros 300 en un radio de 200.', () => { shot(P.angle, { f: 'finalImpact', d: 150, c: '#f97316', c2: '#fde68a', sp: 800, r: 10, life: 2, boom: 200, bd: 300 }); say('¿Dónde está todo el mundo?', '#fde68a', 18); sfx('boom'); }],
    abEvo: ['Perdigones dobles', 'Sale un segundo disparo.', () => after(0.2, () => fan(6, 0.6, { f: 'leonSpread', d: 20, c: '#fde68a', sp: 1100, r: 3, kb: 25, life: 0.35 }))],
    ultEvo: ['Spray', 'Al acabar te curas un 30 %.', () => H.heal(0.3)],
    perks: [['lnP', 'Puntería', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['lnC', 'Cuchillo', 'Más crítico (+10 %).', 2, () => { P.critChance = (P.critChance || 0) + 0.1; }]],
    leg: ['Superviviente de Raccoon City', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['throw', 'throw', 'spin'] });

  def({ id: 'freddy', name: 'Freddy Fazbear', role: 'tanque', rare: 'epico', color: '#7c4a2d', body: '#7c4a2d', hp: 185, speed: 225, melee: true, reach: 84, dmg: 20, rate: 2.2, weapon: 'Micrófono',
    desc: 'El oso animatrónico de Five Nights at Freddy\'s. Golpea con el micrófono, apaga las luces y llama a sus amigos animatrónicos.',
    atk: { t: 'melee', reach: 84, arc: 1.5, c: '#a16207', look: 'heavy', combo: 3, finMul: 1.8, finFx: { stun: 0.5 } },
    ab: ['Susto', 8, 'Saltas a la cara del enemigo más cercano con un grito: lo aturdes 2 s y a los de alrededor 1 s (80).', () => { const e = near(P.x, P.y, 1, 260)[0]; if (!e) return; hopTo(e, 22); cast('jumpScare',140,.47,gold); hurt(e, 80, { stun: 2 }); for (const q of foes(P.x, P.y, 140)) stun(q, 1); pop(e.x, e.y, '¡AAAAH!', '#fde68a', 22); game.shake = 8; sfx('roar'); }],
    sec: ['Apagón', 12, 'Se apagan las luces 5 s: los enemigos van muy lentos y tú eres casi invisible.', () => { zone('field', P.x, P.y, 600, 5, { col: '#020617', c2: '#fde047', slow: 0.6 }); P.stealth = Math.max(P.stealth || 0, 3); pop(P.x, P.y, '♪ Toreador ♪', '#fde68a'); }],
    ult: ['La banda', 'Salen Bonnie, Chica y Foxy y luchan 10 s (30 por golpe; Foxy corre más).', () => { for (let k = 0; k < 3; k++) { const a = P.angle + (k - 1) * 1; zone('pet', P.x + Math.cos(a) * 44, P.y + Math.sin(a) * 44, 14, 10, { art: 'animatronic', v: k, seek: k === 2 ? 360 : 240, bite: 30, bev: 0.5, col: ['#6366f1', '#facc15', '#b91c1c'][k], a }); } say('¡Es hora del espectáculo!', '#fde68a', 20); }],
    abEvo: ['Susto en grupo', 'El grito también hace daño a los de alrededor (40).', () => blast(P.x, P.y, 140, 40, null, '#fde68a', 1)],
    ultEvo: ['Golden Freddy', 'Sale también Golden Freddy, que aturde al morder.', () => zone('pet', P.x, P.y, 15, 10, { art: 'animatronic', v: 3, seek: 240, bite: 40, bfx: { stun: 0.5 }, col: '#eab308' })],
    perks: [['fzP', 'Pizza', '+30 de vida máxima.', 2, () => { P.maxHp += 30; heal(30); }], ['fzM', 'Micrófono', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Freddy Fazbear\'s Pizza', 'Todo hace un 30 % más.', () => { P.wDmg *= 1.3; }],
    anims: ['lunge', 'power', 'call'] });

  def({ id: 'papyrus', name: 'Papyrus', role: 'tanque', rare: 'epico', color: '#f97316', body: '#f8fafc', hp: 165, speed: 245, dmg: 13, rate: 3, weapon: 'Huesos',
    desc: 'El hermano de Sans, de Undertale. Lanza huesos, monta puzles y tiene un ATAQUE ESPECIAL MUY GUAY. ¡NYEH HEH HEH!',
    atk: { t: 'shot', o: { f: 'flyingBone', c: '#f8fafc', c2: '#f97316', sp: 760, r: 6 }, snd: 'throw' },
    ab: ['Huesos azules', 8, 'Una fila de huesos azules delante: los enemigos que se mueven al tocarlos reciben 60 y los que están quietos nada.', () => { const a = P.angle; for (let k = 1; k <= 5; k++) zone('field', P.x + Math.cos(a) * k * 50, P.y + Math.sin(a) * k * 50, 30, 3, { nvBone:1,a, col: P.evoAb ? '#f97316' : '#38bdf8', c2: '#e0f2fe', sym: '🦴', dps: P.evoAb ? 45 : 30 }); }],
    sec: ['Puzle de baldosas', 12, 'Pones un suelo de baldosas de colores 6 s: las rosas frenan, las naranjas queman y las azules aturden.', () => { const p = aim(220); const C = ['#f472b6', '#f97316', '#38bdf8']; for (let k = 0; k < 9; k++) { const x = p.x + (k % 3 - 1) * 60, y = p.y + (Math.floor(k / 3) - 1) * 60, c = C[k % 3]; zone('field', x, y, 30, 6, { col: c, slow: c === C[0] ? 0.6 : 0, dps: c === C[1] ? 25 : 0, pulse: c === C[2] ? 1.5 : 0, pr: 30, pd: 0, pfx: { stun: 0.8 } }); } }],
    ult: ['Ataque especial muy guay', '¡NYEH HEH HEH! Caen huesos del cielo, una ola de huesos gigante y... un perro se lleva un hueso. (200 en total a cada uno, en 3 tandas.)', () => { rain(10, 50, 60, null, '#f8fafc', 0.5); after(0.8, () => { cast('boneWave',400,.43,ivory); cone(400, 1.6, 80, { kb: 60 }); }); after(1.5, () => rain(10, 50, 60, null, '#f97316', 0.4)); pop(P.x + 60, P.y, '🐕', '#fff', 26); say('¡NYEH HEH HEH!', '#fdba74', 24); }],
    abEvo: ['Huesos naranjas', 'Los huesos queman también.'],
    ultEvo: ['¡El gran Papyrus!', 'Al acabar te curas un 30 % (espaguetis).', () => after(2, () => H.heal(0.3))],
    perks: [['ppH', 'Huesos duros', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['ppE', 'Espaguetis', '+30 de vida máxima.', 2, () => { P.maxHp += 30; heal(30); }]],
    leg: ['Guardia real', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['plant', 'plant', 'call'] });

  def({ id: 'zagreus', name: 'Zagreus', role: 'dano', rare: 'legendario', color: '#ef4444', body: '#7f1d1d', hp: 130, speed: 275, melee: true, reach: 96, dmg: 17, rate: 3, weapon: 'Espada Stygia',
    desc: 'El príncipe del Inframundo, de Hades. Espada Stygia, el Disparo con gemas de sangre y bendiciones aleatorias de los dioses del Olimpo.',
    atk: { t: 'melee', reach: 96, arc: 1.5, c: '#fecaca', look: 'cut', combo: 3, finMul: 1.8 },
    ab: ['Disparo', 6, 'Lanzas una gema de sangre que se clava y estalla (80). La bendición del momento añade su efecto.', () => { const b = P.nvBoon || 0; shot(P.angle, { f: 'bloodstone'+(P.nvBoon||0), d: 80, c: '#ef4444', c2: '#fecaca', sp: 900, r: 6, fx: [{ stun: 0.5 }, { burn: 15 }, { freeze: 1 }, { weak: 4 }, { kb: 80 }][b] }); }],
    sec: ['Esquiva', 3, 'Una esquiva rápida (no te tocan).', () => { P.hurtCd = Math.max(P.hurtCd || 0, 0.3); dash(150, 0, null, '#ef4444', 10); }],
    ult: ['Llamada de los dioses', 'Un dios del Olimpo te ayuda (cambia cada vez): Zeus (rayos), Poseidón (ola), Atenea (escudo), Ares (espadas) o Afrodita (corazones que hechizan).', () => { const b = P.nvBoon = Math.floor(Math.random() * 5); const N = ['Zeus', 'Poseidón', 'Atenea', 'Ares', 'Afrodita'][b]; say('¡' + N + '!', '#fde68a', 22);
      if(b===1)cast('olympian',420,.63,ice).god=b;if(b===2)Object.assign(cast('olympian',60,5,ivory),{god:b,follow:true});if(b===3)cast('olympian',65,.56,ruby).god=b; if (b === 0) rep(8, 0.2, () => { const e = near(P.x, P.y, 1, 500)[0]; if(e){cast('olympian',44,.3,gold,e.x,e.y).god=b;lightningAt(e.x,e.y,45*P.wDmg);} });
      else if (b === 1) { cone(420, 2, 160, { kb: 160 }); }
      else if (b === 2) { guard(5); for (const Q of players) if (!Q.dead) Q.shield = Math.max(Q.shield || 0, 3); }
      else if (b === 3) rain(8, 60, 110, null, '#ef4444', 0.5);
      else for (const e of near(P.x, P.y, 5, 360)) if(!big(e)){cast('olympian',35,.55,pink,e.x,e.y).god=b;e.charm=Math.max(e.charm||0,6);} }],
    abEvo: ['Gema doble', 'Lanzas dos gemas.', () => shot(P.angle + 0.2, { f: 'bloodstone'+(P.nvBoon||0), d: 50, c: '#ef4444', c2: '#fecaca', sp: 900, r: 6 })],
    ultEvo: ['Doble bendición', 'Te ayuda también un segundo dios (Ares).', () => rain(5, 60, 80, null, '#ef4444', 0.6)],
    perks: [['zgS', 'Stygia', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['zgM', 'Espejo de la Noche', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }]],
    leg: ['Príncipe del Inframundo', 'La espada hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    bar: () => [((P.nvBoon || 0) + 1) / 5, '#fde68a', 'Bendición: ' + ['Zeus', 'Poseidón', 'Atenea', 'Ares', 'Afrodita'][P.nvBoon || 0]], anims: ['throw', 'call', null] });
})();
