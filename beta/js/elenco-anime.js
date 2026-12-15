'use strict';
// =============================================================== Elenco · anime (Dragon Ball, Naruto, One Piece, Jujutsu Kaisen, Kimetsu no Yaiba y otros)
// Kits con el motor de elenco.js. Daños parecidos a los del resto del juego.
(() => {
  const { def, hurt, status, blast, cone, lineHit, beam, dash, blink, shot, fan, ringShots, zone, mine, aura, buff, guard, cure, clearShots, pullAll, pushAll, rep, after, say, pop, rain, foes, near, strong, big } = NV;
  const aim = d => H.aim(d);
  const ang = e => Math.atan2(e.y - P.y, e.x - P.x);
  const hopTo = (e, back) => { const a = Math.atan2(P.y - e.y, P.x - e.x); const x = e.x + Math.cos(a) * (back || 30), y = e.y + Math.sin(a) * (back || 30); if (!obstacleAt(x, y)) { P.x = clamp(x, P.r, WORLD.w - P.r); P.y = clamp(y, P.r, WORLD.h - P.r); } P.angle = Math.atan2(e.y - P.y, e.x - P.x); P.hurtCd = Math.max(P.hurtCd || 0, 0.3); };
  const pet = (art, n, life, o) => { for (let k = 0; k < n; k++) { const a = P.angle + (k - (n - 1) / 2) * 0.9; zone('pet', P.x + Math.cos(a) * 40, P.y + Math.sin(a) * 40, o.r || 14, life, Object.assign({ art, seek: 250, bite: 26, bev: 0.5, a: P.angle }, o)); } };

  // Firmas cenitales. Los nombres de proyectil viajan en style.
  const {signatures:S,shape,visual,halo,ink,oval,arc,path,spark,lightning,ribbon,sat}=NV.paint;
  const {sin,cos,PI}=Math, white='#fff';
  function radial(n,phase,fn){
    for(let i=0;i<n;i++){ctx.save();ctx.rotate(phase+i*TAU/n);fn(i);ctx.restore()}
  }
  function helix(L,w,t,c,turns){
    for(let j=0;j<2;j++){
      ctx.beginPath();
      for(let i=0;i<=48;i++)ctx.lineTo(L*i/48,w*sin(i*TAU*turns/48+t*14+j*PI));
      ink(c,.55,5);ink(j?white:c,.95,1.5);
    }
  }
  function sun(r,t,c){
    halo(0,0,r*1.35,c,.9);oval(0,0,r*.87,r*.87,'#e54113',.54);
    radial(NV.fxOn()?9:4,t*1.6,i=>{
      ribbon(r*(.96+.04*sin(t*9+i)),0,1.6,r*.36,i%2?c:'#ffda56',.82);
      ribbon(r*.73,0,1.3,r*.25,'#ffec93',.68);
    });
    oval(0,0,r*.48,r*.48,'#ffe083',.54);
  }
  function nail(r){
    path('#142335',1,5,-2*r,0,r,0);path('#dff4ff',1,2,-2*r,0,r,0);
    path('#83bbef',1,3,-2*r,-r*.8,-2*r,r*.8);spark(r,0,r,white,.95);
  }
  shape('beastKi',(b,r,t)=>{path('#f87171',.85,0,-r*5,0,0,-r,0,r);oval(0,0,r,r,white);spark(0,0,r*1.6,white,1,t*5)});
  shape('deathRay',(b,r)=>{path('#fc45c7',.96,5,-32,0,r,0);path(white,1,1.6,-29,0,r,0);spark(0,0,7,'#ffc4ff',1)});
  shape('saucer',(b,r,t)=>{oval(0,0,r,r,'#ec48cd',.82);arc(r,0,TAU,white,1,1.5);radial(3,t*17,()=>ribbon(r*1.4,0,1.8,4,'#ffbafa',.97))});
  shape('cellSpore',(b,r,t)=>{ctx.rotate(t*7);radial(3,0,()=>oval(r*.43,0,r*.7,r*.56,'#bdf740'));oval(0,0,r*.52,r*.52,'#1c370d');spark(0,0,r,white,1)});
  shape('burningKi',(b,r,t)=>{oval(0,0,r,r,'#ffb627');radial(4,t*6,()=>path(white,1,1.6,-r,0,0,-r,r,0));spark(0,0,r,white,1)});
  shape('gum',(b,r,t)=>{oval(-r,0,r*1.4,r*.5,'#ff7ac4',.65);oval(0,0,r,r*(1+.12*sin(20*t)),'#ff8fd2');oval(2,-3,3,2,white)});
  shape('copyKunai',(b,r)=>{path('#2b3646',1,4,-14,0,0,0);oval(-14,0,3,3,'#c7e4f9',1,1.5);path(white,1,0,-4,0,0,-r,11,0,0,r);path('#64748b',1,0,-4,0,11,0,0,r);path('#fb4444',1,2,-9,-2,-7,2)});
  shape('crowStar',(b,r,t)=>{radial(4,t*16,()=>path('#d0d5df',1,0,-2,-3,r*1.7,-2,2,3));oval(0,0,2,2,'#ac1836')});
  shape('katon',(b,r,t)=>{path('#ef3612',.78,0,-r*3,0,0,-r,0,r);sun(r,t,'#ff581b');radial(3,t*4,()=>oval(r*.56,0,r*.2,r*.1,'#812511'))});
  shape('crow',(b,r,t)=>{const h=8+5*sin(t*23);for(const d of [-1,1])path('#121323',1,0,5,0,1,h*d,-8,h*d,-4,5*d,-11,6*d,-4,0);oval(1,0,8,3,'#151326');oval(6,-1,1,1,'#ff3939')});
  shape('hotHeel',(b,r,t)=>{ribbon(r*1.4,t*10,4,7,'#ffba22',1);oval(0,0,r,r*.49,'#421e25',1,0,.7);path('#ffed87',1,3,-9,-3,4,7,9,7)});
  shape('fireFinger',(b,r,t)=>{for(let j=-1;j<=1;j++)path(j?'#ff6015':'#fff4a8',.92,0,-r*(j?3:4),sin(t*19+j)*r,1,j*r-r*.38,r,0,1,j*r+r*.38);oval(1,0,r*.69,r*.69,'#ffef9a')});
  shape('inkDrop',(b,r,t)=>{oval(0,0,r,r,'#080c20');for(let i=0;i<3;i++)oval(-r*(1+i),sin(i+t*13)*r*.55,r*.56,r*.36,'#19143e',.86);path('#bcc6ff',1,1,0,-4,4,0,0,4)});
  shape('strawNail',(b,r)=>nail(r));
  S.gohan={
    ray(z){
      if(z.col==='#ef4444')helix(z.len,z.r,z.t,'#ff3656',6);
      else radial(8,z.t*2,()=>path('#ffe96c',.84,2,4,0,32,0));
    },
    aura(Q,t,r){
      radial(6,t*.45,()=>{ctx.translate(r*1.5,0);lightning(26,9,t,'#ed315f')});
      const p=sat((1.7-Q.nvBeast)/1.3);
      if(p>0&&Q.nvBeast>.4){ctx.rotate(Q.angle);ctx.translate(19,0);halo(0,0,36*p,'#ff2455',1);spark(0,0,19*p,white,1,t*5);arc(29*(1-p),0,TAU,'#ff5685',1,2)}
    }
  };
  NV.art.beastWave=(g,z,f)=>radial(12,f*.3,()=>{g.translate(z.r*Math.sqrt(f),0);lightning(26*(1-f),10,f,'#fb4368')});
  S.freezer={pool(z,f,r,q){
    if(z.k==='mark')radial(5,z.t,()=>{const d=r*(1-.65*q);path('#e5b3ff',1,3,d+12,-9,d,0,d+12,9);oval(d,0,6,4,'#644e69')});
    else{sun(r,z.t,'#ff7514');radial(4,z.t,()=>lightning(r,r*.31,z.t,'#78135c'))}
    return true;
  }};
  S.cell={
    ray(z,f){
      const L=z.len;arc(L,-.45,.45,'#9bdb42',.8,2);
      for(let j=0;j<16;j++)oval(L*j/16,12*sin(j*.44+f*7)*sin(j*PI/16),9,7-j*.22,j%2?'#344812':'#90c537');
      path('#ff974a',1,0,L-25,-7,L,0,L-25,7);return true;
    },
    pool(z,f,r){radial(12,z.t*.3,()=>{path('#c6ff6b',.89,2,r*.88,-r*.23,r*.76,0,r*.88,r*.23,r,0,r*.88,-r*.23)});return true},
    pet(z){radial(3,z.t*4,()=>oval(z.r*1.32,0,3,2,'#c6f960',.91))}
  };
  S.trunks={
    slash(r,a,b,w){ribbon(r*.81,a-.1,b,5,'#6ccaff',.9);spark(r*cos(a+b),r*sin(a+b),w,white,1)},
    ray(z,f){
      if(z.col==='#fde047')return;
      const L=z.len,w=z.r;
      if(z.k==='trail'){for(let i=1;i<=5;i++){const x=i*L/6;path('#afddff',.85,2,x-14,-w,x+14,w)}path(white,.95,2,0,w,L,-w);path('#60b9ff',.85,6,0,-w,L,w);return true}
      path('#5abaff',.79,0,0,-w,L*.86,-w,L,0,L*.86,w,0,w);path(white,.9,0,0,0,L,0,L*.86,w*.74,0,w*.74);
      path('#ffe292',1,6,12,-w*1.4,12,w*1.4);spark(L,0,32,white,.97,f);return true;
    }
  };
  S.buu={ray(z,f){
    if(z.k==='trail'){for(let i=0;i<5;i++){const x=z.len*(i+.5)/5;oval(x,0,z.r*.78,z.r*.78,'#fda5d5',.44,4);oval(x-6,-12,7,3,white,.65)}}
    else{helix(z.len,6,z.t,'#ff81d0',3);ctx.translate(z.len,0);ctx.rotate(.6);for(let i=-1;i<=1;i++)for(let j=-1;j<=0;j++){ctx.fillStyle='#622a19';ctx.fillRect(i*9-5,j*9,9,9);ctx.fillStyle='#b46938';ctx.fillRect(i*9-4,j*9+1,7,6)}}
    return true;
  }};
  NV.art.steam=(g,z,f)=>radial(8,f*.6,i=>{const r=z.r*Math.sqrt(f);oval(r,0,12+f*21,8+f*14,i%2?white:'#ff96ce',.49*(1-f))});
  S.sasuke={
    slash(r,a,b){ribbon(r*.86,a,b,6,'#481c9f',.94)},
    ray(z,f){
      if(z.k==='trail'){radial(1,0,()=>{for(let i=0;i<(NV.fxOn()?4:1);i++)lightning(z.len,z.r,z.t+i*.12,'#49acff')});halo(z.len,0,50,'#3ea8ff',1)}
      else{path('#a855f7',.95,0,z.len-85,-z.r,z.len,0,z.len-85,z.r,z.len-56,0);helix(z.len,z.r*.6,z.t,'#bf82ff',3)}
    },
    aura(Q,t,r){if(Q.nvSus>0){ctx.rotate(Q.angle);for(let i=0;i<4;i++){const u=r*(2+i*.58);arc(u,.32,TAU-.32,'#852bd1',.65,7);arc(u,.32,TAU-.32,'#d0a6ff',.79,1.5)}path('#d697ff',1,3,29,-49,55,0,29,49,6,0,29,-49)}}
  };
  NV.art.blackFire=(g,z,f)=>radial(11,z.t*.65,i=>{const r=z.r*(.61+.17*sin(i*14+z.t*9));path('#b336cb',.72,2,r*.38,-6,r,0,r*.45,10);path('#100d20',.96,0,8,0,r*.66,-9,r,0,r*.62,3,r*.76,12)});
  S.kakashi={
    ray(z){lightning(z.len,z.r*.6,z.t,'#1bdafa');path(white,.97,2,0,z.r,z.len,-z.r);spark(z.len,0,z.r,'#b0faff',1,z.t*7)},
    pet(z){if(z.t<.65)radial(6,1,()=>oval(z.r+z.t*25,0,5,3,'#a78061',1-z.t))},
    pool(z,f,r){oval(0,0,r*.35,r*.35,'#0e071b',.68);radial(3,-z.t*4,()=>{ctx.beginPath();for(let i=0;i<=35;i++){const d=r*i/35;ctx.lineTo(d*cos(i*.14),d*sin(i*.14))}ink('#221534',.77,14);ink('#d8baff',.93,2)});return true}
  };
  S.itachi={pool(z,f,r){
    oval(0,0,r*.66,r*.66,'#b60d26',.26);arc(r*.65,0,TAU,'#170914',.86,5);
    radial(3,z.t*1.6,()=>{oval(r*.49,0,r*.12,r*.12,'#130a15',.83);ribbon(r*.57,-1.7,1.8,r*.16,'#130a15',.85)});
    oval(0,0,r*.15,r*.15,'#180b18',.76);return true;
  }};
  S.madara={
    slash(r,a,b,w){ribbon(r*.89,a,b,w,'#431726',.9);for(let i=1;i<4;i++)oval(r*.84*cos(a+b*i/4),r*.84*sin(a+b*i/4),4,4,'#ff4747')},
    pool(z,f,r,q){
      if(z.k==='mark'){
        const d=r*(.16+.68*q*q);ctx.rotate(z.t*1.8);halo(0,0,d*1.4,'#ff751a',.94);
        oval(0,0,d,d,'#402f2c',.91);
        arc(d,0,TAU,'#ff9730',.95,6);
        if(NV.fxOn())radial(15,z.t*.3,i=>{
          const v=d*(1+.18*sin(i+z.t*13));
          path('#fb6517',.96,0,d*.9,-9,v+14,12,d*.97,16);
          oval(d*.86,0,9,5,'#ffbe63',.95);
        });radial(8,0,i=>{path('#ff8732',.97,2,d,0,d*.63,6,d*.3,-d*.13,0,0);oval(d*.68,0,d*.21,d*.15,i%2?'#6b4c42':'#87604e',.62)});
      }else radial(13,z.t*.4,i=>{path(z.col,.68,0,r*.18,0,r*.8,-18,r,12*sin(i+z.t*12),r*.64,15)});
      return true;
    }
  };
  NV.art.madaraBreath=(g,z,f)=>{
    g.rotate(z.a);arc(z.r,-.7,.7,'#ffbd55',.95,3);
    const n=NV.fxOn()?15:6;
    for(let i=0;i<n;i++){
      g.save();g.rotate(-.64+1.28*i/(n-1));const d=z.r*(.75+.25*sin(8*i+f*10)**2);
      path('#ff5611',.58,0,18,0,d*.76,-15,d,0,d*.65,16);
      path('#ffdb69',.91,0,23,0,d*.51,-9,d*.83,4,d*.54,9);g.restore();
    }
  };
  NV.art.fanGuard=(g,z,f)=>{g.rotate(z.a);arc(200,0,TAU,'#ffc69b',.55,2);arc(160,-.9,.9,'#ff9174',1,4);g.rotate(-.8+1.6*f);path('#441815',1,7,0,0,105,0);for(let j=0;j<2;j++){oval(77+j*43,0,32,28,'#ebd3b7',.93);oval(77+j*43,0,32,28,'#391e23',1,3);oval(77+j*43,0,8,8,'#a52c2c')}};
  S.zoro={
    slash(r,a,b){for(let j=1;j<=2;j++)ribbon(r*(1-.15*j),a-.13*j,b,8,j===1?'#18c77b':'#daffcf',1)},
    ray(z){
      const L=z.len,w=z.r;
      if(z.k==='beam'){for(let j=-1;j<=1;j++){const h=w*j;path('#14392a',.91,8,0,h,L*.85,h);path('#99ffa8',1,0,0,h-4,L,h,0,h+4);spark(L*.8,h,14,white,1,z.t*6)}return true}
      for(let i=-1;i<=1;i++){path('#16ca79',.82,7,0,w*i,L,-w*i);path('#eaffcf',1,2,0,w*i,L,-w*i)}
      spark(L*.5,0,w,white,1,z.t*3);return true;
    },
    pool(z,f,r){radial(3,z.t*5,()=>{ribbon(r,0,2.4,17,'#44dc79',.86);ribbon(r*.94,0,2.4,4,white,1);ribbon(r*.6,1,2.6,10,'#b5ff92',.91)});return true},
    aura(Q,t,r){radial(3,t*2,()=>{path('#ceffb7',.9,3,r*1.5,-11,r*3,0,r*1.5,11)})}
  };
  S.sanji={
    slash(r,a,b){ribbon(r*.83,a,b,10,'#ff702a',.94);ribbon(r*.77,a,b,4,'#ffe581',.98)},
    ray(z){for(let i=0;i<5;i++){const x=(i+.5)*z.len/5;oval(x,i%2?9:-9,13,6,white,.8,2);oval(x,0,20,19,'#ffecad',.43,1.4)}return true},
    pool(z,f,r){radial(3,z.t*3,i=>{
        const d=r*(.6+.19*i);
        ribbon(d,0,1.9,27,'#ff4e16',.93);ribbon(d*.95,0,1.87,10,'#ffe56c',.98);
        if(NV.fxOn())for(let j=0;j<9;j++){
          ctx.rotate(.19);const u=d*(.56+.21*sin(j*9+z.t*14));
          path('#ff7022',.84,0,d,0,u,-32,d*.87,21);
          path('#ffda5c',.92,0,d*.94,1,(u+d)*.5,-12,d*.89,16);
        }
        spark(d,0,20,'#fff5bb',.94);
      });return true},
    aura(Q,t,r){ctx.rotate(Q.angle+t*8);ribbon(r*1.64,0,4,8,'#ff6c11',1)}
  };
  S.ace={
    ray(z){const L=z.len,w=z.r;path('#fb501b',.78,0,0,-w*.51,L,-w,L,w,0,w*.51);for(let i=-3;i<=3;i+=2)oval(L-10,i*w/4,13,w/4,'#ffe892',.96);helix(L,w*.68,z.t,'#ff9623',3);return true},
    pool(z,f,r,q){
      if(z.drop){
        const d=r*(.12+.88*q);
        halo(0,0,d*1.35,'#f96b0d',.94);
        oval(0,0,d*.77,d*.77,'#ff6011',.63);
        radial(NV.fxOn()?21:9,z.t*1.7,i=>{
          const h=d*(.87+.13*sin(i*25+z.t*13));
          ctx.beginPath();ctx.moveTo(d*.54,-d*.22);
          ctx.quadraticCurveTo(d*.75,-d*.25,h,d*.17);
          ctx.quadraticCurveTo(d*.77,0,d*.58,d*.12);
          ink(i%3?'#ffc127':'#ff5216',.92);
          ribbon(.68*d,0,.92,9,'#ffea76',.8);
        });
        halo(0,0,d*.84,'#ffcb35',.95);
        spark(0,0,d*.54,'#fff2a4',.87,z.t*1.3);
      }
      else{const x=9*sin(z.t*6+z.seed);halo(x,0,25,'#b8ff34',1);oval(x,0,5,5,'#f7ff8c');for(const i of [-1,1])oval(x+i*7,0,6,3,white,.78,0,i*sin(z.t*24))}
      return true;
    }
  };
  S.megumi={
    pet(z){oval(0,0,z.r*1.65,z.r*1.3,'#090d22',.78);arc(z.r*1.38,z.t*3,z.t*3+4,z.art==='dogw'?white:'#7974e4',.85,2)},
    pool(z,f,r){oval(0,0,r,r,'#060819',.48);radial(14,z.t*.22,i=>{const d=r*(.48+.38*sin(i*8)**2),h=(1-(z.t%.8)/.8)*r*.4;oval(d,0,27,14,'#030311',.89);path('#070512',1,0,d-17,-14,d-h,-12,d+13,9);path('#998dfc',.93,3,d-17,-14,d-h,-12,d+13,9);oval(d,-5,7,2,'#b3c9ff',.94)});return true}
  };
  NV.art.nueFlash=(g,z,f)=>{g.rotate(z.a);for(const j of [-1,1])path('#c86a3f',.9,0,-8,0,7,24*j,-18,56*j,-11,29*j,-22,35*j,-8,12*j);oval(0,0,13,8,'#f4dbc3');lightning(z.r,12,z.t,'#b4a1ff')};
  S.nobara={pool(z,f,r,q){ctx.rotate(-.9);ctx.translate(-(1-q)*r*.6,0);nail(9);radial(4,z.t*3,()=>lightning(r*q,5,z.t,'#54adff'));return true}};
  NV.art.resonate=(g,z,f)=>{radial(5,f,()=>lightning(z.r*(1-f),7,f,'#61c5ff'));arc(z.r*f,0,TAU,'#a5eaff',1,2)};
  NV.art.straw=(g,z,f)=>{g.rotate(.32);oval(0,-29,11,11,'#ebbd6b');for(let i=-2;i<=2;i++){path('#ebbd6b',1,3,i*3,-18,i*3,10,i*8,34);path('#e1a650',1,3,-24,-8+i*2,24,-8+i*2)}path('#b11936',1,6,-10,5,10,5);g.rotate(-1.3);nail(12);spark(0,0,32,white,1-f)};
  S.yuta={
    slash(r,a,b){ribbon(r*.88,a,b,11,'#403672',.98);ribbon(r*.82,a,b,3,'#e0adff',.98)},
    pet(z){radial(3,z.t,()=>ribbon(z.r*1.6,0,1.7,7,'#c4a4ff',.88));if(z.t-z.hitT<.24){ctx.rotate(z.a);for(let j=-1;j<=1;j++)path(white,.9,2,0,j*7,36,j*10)}},
    ray(z){helix(z.len,z.r*.92,z.t,'#df80ff',4);halo(0,0,65,'#bf7bff',1);arc(34,0,TAU,'#ffda80',1,4)}
  };
  NV.art.speech=(g,z,f)=>{g.rotate(z.a);for(let i=0;i<4;i++)arc(z.r*((f+i/4)%1),-.6,.6,i%2?white:'#a88bff',.94,3);path('#ae99ff',.8,1,264,-181,0,0,264,181);oval(45,0,18,18,'#251c3b',.94);oval(45,0,11,11,white,1,2);path(white,1,2,35,0,45,-8,55,0,45,8,35,0)};


  // ================================================ Dragon Ball
  def({ id: 'gohan', name: 'Gohan Bestia', role: 'dano', rare: 'legendario', color: '#e5e7eb', body: '#4c1d95', hp: 130, speed: 255, dmg: 11, rate: 4.2, weapon: 'Ki',
    desc: 'Gohan en su forma Bestia: ráfagas de ki muy rápidas y una melena blanca que se eriza cuando se enfada.',
    atk: { t: 'shot', o: { f: 'beastKi', c: '#f8fafc', c2: '#fca5a5', sp: 980, r: 5 }, alt: true, cone: 0.12, snd: 'zap' },
    ab: ['Masenko', 9, 'Juntas las manos sobre la cabeza y lanzas un rayo amarillo que atraviesa todo (130 de daño).', () => { beam(P.angle, 560, 16, 130, { kb: 20 }, '#fde047', 0.45); say('¡MASENKO!', '#fde047'); sfx('beam'); }],
    sec: ['Onda explosiva', 8, 'Liberas de golpe el ki de la Bestia. Inflige 60 de daño, empuja y aturde durante 0,6 s en un radio de 150.', () => { visual('beastWave',P.x,P.y,150,.4,'#ff577b'); const h = blast(P.x, P.y, 150, 60, { stun: 0.6 }, '#f8fafc'); pushAll(P.x, P.y, 150, 90); }],
    ult: ['Makankosappo de la Bestia', 'Durante 8 s aumentan tu daño, velocidad y cadencia. A los 7,6 s disparas en la dirección de la mira un rayo en espiral que atraviesa a los enemigos e inflige 220 de daño.', () => {
      aura(8, 'spark', '#f87171'); buff(8, true, true, true); say('¡BESTIA!', '#fecaca', 24); P.nvBeast = 8;
      after(7.6, () => { beam(P.angle, 700, 12, 220, { kb: 30 }, '#ef4444', 0.6); sfx('beam'); game.shake = Math.max(game.shake, 10); }); }],
    abEvo: ['Masenko doble', 'Sale un segundo Masenko un poco abierto.', () => after(0.15, () => beam(P.angle + 0.2, 480, 12, 80, null, '#fde047', 0.35))],
    ultEvo: ['Furia de la Bestia', 'Al despertar, onda de choque de 160 de radio (90).', () => blast(P.x, P.y, 160, 90, { stun: 0.5 }, '#f87171')],
    perks: [['ghK', 'Hijo de Goku', '+15 % de daño del ki.', 2, () => { P.wDmg *= 1.15; }], ['ghP', 'Alumno de Piccolo', 'Masenko se recarga un 15 % antes.', 2, () => { P.abCdMult *= 0.85; }]],
    leg: ['Potencial oculto', 'Las ráfagas atraviesan a 2 enemigos y haces un 30 % más de daño.', () => { P.pierce += 1; P.wDmg *= 1.3; }],
    tick(dt) { if (P.nvBeast > 0) P.nvBeast -= dt; }, anims: ['force', 'roar', 'power'] });

  def({ id: 'freezer', name: 'Freezer', role: 'dano', rare: 'legendario', color: '#c084fc', body: '#f5f3ff', hp: 115, speed: 240, dmg: 15, rate: 2.6, weapon: 'Rayo mortal',
    desc: 'El emperador del universo. Dispara rayos finos de un dedo que atraviesan y juega con los enemigos con telequinesis.',
    atk: { t: 'shot', o: { f: 'deathRay', c: '#e879f9', c2: '#fff', sp: 1300, r: 4, pierce: 2, life: 0.6 }, snd: 'zap' },
    ab: ['Disco destructor', 9, 'Lanzas un disco de energía que corta todo lo que toca y vuelve a tu mano (95 por pasada).', () => { shot(P.angle, { f: 'saucer', d: 95, c: '#f0abfc', r: 9, sp: 640, pierce: 99, life: 1.4, boomer: true }); say('Kienzan', '#f0abfc'); sfx('spin'); }],
    sec: ['Telequinesis', 9, 'Levantas a los enemigos donde apuntas y los estampas contra el suelo 0,7 s después (80).', () => { const p = aim(380); for (const e of foes(p.x, p.y, 120)) stun(e, 0.8); zone('mark', p.x, p.y, 120, 0.75, { boomAt: 0.7, boomR: 120, boomD: 80, col: '#c084fc' }); }],
    ult: ['Bola de la muerte', 'Levantas una bola de energía gigante que avanza despacio y estalla al tocar algo o a los 2,5 s (260 en 230 de radio).', () => {
      const z = zone('field', P.x + Math.cos(P.angle) * 60, P.y + Math.sin(P.angle) * 60, 70, 2.6, { vx: Math.cos(P.angle) * 160, vy: Math.sin(P.angle) * 160, col: '#f97316', c2: '#fff7ed', sym: '●', boomAt: 2.5, boomR: 230, boomD: 260 });
      z.nvContact = 1; say('¡Supernova!', '#fdba74', 22); }],
    abEvo: ['Doble disco', 'Lanzas dos discos en tijera.', () => shot(P.angle + 0.3, { f: 'saucer', d: 70, c: '#f0abfc', r: 9, sp: 620, pierce: 99, life: 1.3, boomer: true })],
    ultEvo: ['Forma dorada', 'Tu cuerpo se vuelve dorado 6 s: más daño.', () => { aura(6, 'glow', '#facc15'); buff(6, true); }],
    perks: [['frD', 'Dedo fino', 'Los rayos atraviesan a 1 enemigo más.', 2, () => { P.pierce += 1; }], ['frC', '¡Zarbon, Dodoria!', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }]],
    leg: ['Emperador', 'Los rayos hacen un 40 % más y la Bola de la muerte es un 25 % más grande.', () => { P.wDmg *= 1.4; }],
    anims: ['throw', 'call', 'force'] });

  def({ id: 'cell', name: 'Cell', role: 'tanque', rare: 'legendario', color: '#84cc16', body: '#14532d', hp: 175, speed: 225, dmg: 13, rate: 3, weapon: 'Ki perfecto',
    desc: 'El androide perfecto. Absorbe la energía de los enemigos con la cola y llena el campo de Cell Juniors.',
    atk: { t: 'shot', o: { f: 'cellSpore', c: '#a3e635', c2: '#ecfccb', sp: 820, r: 6 }, n: 2, cone: 0.16, snd: 'magic' },
    ab: ['Absorber', 9, 'La cola atrapa a los de delante, los atrae y les roba 70 de vida (te curas una parte).', () => { const h = cone(230, 0.9, 70, { leech: 0.25, pull: { x: P.x, y: P.y, f: 0.5 } }); zone('beam', P.x, P.y, 7, 0.4, { a: P.angle, len: 230, col: '#4d7c0f' }); sfx('bite'); }],
    sec: ['Barrera perfecta', 10, 'Una cúpula de radio 120 absorbe proyectiles durante 3 s y emite pulsos de 25 de daño cada segundo. Ganas escudo durante 1 s.', () => { zone('dome', P.x, P.y, 120, 3, { follow: true, eat: 1, col: '#84cc16', pulse: 1, pr: 120, pd: 25 }); guard(1); }],
    ult: ['Cell Juniors', 'Salen 5 Cell Juniors que persiguen y muerden a los enemigos 12 s (30 por mordisco).', () => { pet('celljr', 5, 12, { r: 11, bite: 30, seek: 290, col: '#60a5fa' }); say('¡Jugad, hijos míos!', '#bef264'); }],
    abEvo: ['Regeneración', 'Absorber te cura también un 8 % de tu vida.', () => H.heal(0.08)],
    ultEvo: ['Juniors furiosos', 'Los Juniors sueltan un estallido de ki al salir.', () => blast(P.x, P.y, 140, 60, null, '#60a5fa')],
    perks: [['clP', 'Células de Piccolo', '+30 de vida máxima.', 2, () => { P.maxHp += 30; heal(30); }], ['clV', 'Células de Vegeta', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Perfección', 'Absorber roba el doble y recibes un 15 % menos de daño.', () => { P.armor += 2; }],
    anims: ['lunge', 'call', 'force'] });

  def({ id: 'trunks', name: 'Trunks del futuro', role: 'dano', rare: 'epico', color: '#a78bfa', body: '#1e3a8a', hp: 125, speed: 255, melee: true, reach: 98, dmg: 17, rate: 2.7, weapon: 'Espada',
    desc: 'Viene de un futuro destruido con su espada y su chaqueta de la Capsule Corp.',
    atk: { t: 'melee', reach: 98, arc: 1.6, c: '#c4b5fd', look: 'cut', combo: 3, finMul: 1.9 },
    ab: ['Burning Attack', 8, 'Lanzas una esfera de ki que inflige 60 de daño directo y otros 110 en un radio de 100 al impactar.', () => { shot(P.angle, { f: 'burningKi', d: 60, c: '#fb923c', r: 11, sp: 680, boom: 100, bd: 110, life: 1 }); say('¡Burning Attack!', '#fdba74'); }],
    sec: ['Espada brillante', 7, 'Cruzas a tus rivales con una sucesión de cortes de luz. El cruce inflige 90 de daño en total por enemigo.', () => dash(200, 90, null, '#93c5fd', 32)],
    ult: ['Espada de la Esperanza', 'Tras 0,5 s, tu hoja de ki inflige 300 en línea y libera una onda de 80 en un radio de 180 a mitad del recorrido.', () => {
      aura(1.5, 'spark', '#60a5fa'); say('¡Espada de la Esperanza!', '#93c5fd', 22);
      after(0.5, () => { beam(P.angle, 620, 30, 300, { kb: 40 }, '#60a5fa', 0.8); blast(P.x + Math.cos(P.angle) * 300, P.y + Math.sin(P.angle) * 300, 180, 80, null, '#bfdbfe'); game.shake = 12; }); }],
    abEvo: ['Masenko del futuro', 'Después de la bola, un Masenko corto (60).', () => after(0.4, () => beam(P.angle, 380, 10, 60, null, '#fde047'))],
    ultEvo: ['Súper Saiyan Rage', 'Tras la espada, 6 s de aura y más daño.', () => { aura(6, 'spark', '#93c5fd'); buff(6, true); }],
    perks: [['tkE', 'Filo templado', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['tkM', 'Máquina del tiempo', 'Tajo veloz se recarga antes.', 1, () => { P.cdMult *= 0.9; }]],
    leg: ['Héroe del futuro', 'Los tajos llegan un 25 % más lejos y hacen un 30 % más.', () => { P.reachMult *= 1.25; P.wDmg *= 1.3; }],
    anims: ['force', 'power', 'lunge'] });

  def({ id: 'buu', name: 'Majin Buu', role: 'tanque', rare: 'epico', color: '#f9a8d4', body: '#7e22ce', hp: 200, speed: 210, dmg: 12, rate: 2.6, weapon: 'Chicle de ki',
    desc: 'Rosa, gordo y de goma: rebota, se regenera y convierte a los enemigos en golosinas.',
    atk: { t: 'shot', o: { f: 'gum', c: '#f472b6', c2: '#fff', sp: 620, r: 8, kb: 14, fx: { slow: 1 } }, snd: 'spit' },
    ab: ['¡Conviértete en chocolate!', 10, 'Tu antena alcanza al enemigo más fuerte en un radio de 420. Lo aturde 3 s y lo debilita 4 s (+25 % de daño recibido). El rayo inflige 120 de daño base y recuperas 10 de vida.', () => {
      const t = strong(P.x, P.y, 1, 420)[0]; if (!t) return; zone('beam', P.x, P.y, 5, 0.5, { a: ang(t), len: Math.sqrt(d2(P.x, P.y, t.x, t.y)), col: '#f472b6' });
      status(t, { stun: 3, weak: 4 }); hurt(t, 120); heal(10); pop(t.x, t.y, '🍫', '#a16207', 22); sfx('magic'); }],
    sec: ['Rebote de goma', 7, 'Te lanzas rodando como una pelota y rebotas: empujas a todos (60).', () => { dash(230, 60, { kb: 40 }, '#f9a8d4', 40); }],
    ult: ['Explosión de ira', 'Recuperas un 20 % de vida y liberas seis pulsos de vapor rosa que empujan e infligen 45 de daño cada uno, hasta 270 en total.', () => {
      aura(4, 'flame', '#f9a8d4'); H.heal(0.2); say('¡BUUUU!', '#f472b6', 26); sfx('whistle');
      rep(6, 0.6, () => { visual('steam',P.x,P.y,190,.58,'#ffadd5'); blast(P.x, P.y, 190, 45, { kb: 25 }, '#fbcfe8'); }); }],
    abEvo: ['Caramelos', 'Los enemigos de alrededor también se vuelven caramelo 1 s.', () => { for (const e of foes(P.x, P.y, 160)) stun(e, 1); }],
    ultEvo: ['Buu Kid', 'El vapor quema más (+20 por pulso).', () => zone('field', P.x, P.y, 190, 4, { follow: true, dps: 50, col: '#f472b6' })],
    perks: [['buG', 'Goma', 'Recibes un 10 % menos de daño.', 2, () => { P.armor += 1; }], ['buH', 'Hambre', 'Curas 3 de vida al matar.', 1, () => { P.lifesteal += 0.02; }]],
    leg: ['Buu el Grande', '+60 de vida máxima y el chicle frena más.', () => { P.maxHp += 60; heal(60); }],
    anims: ['call', 'roar', 'lunge'] });

  // ================================================ Naruto
  def({ id: 'sasuke', name: 'Sasuke', role: 'dano', rare: 'legendario', color: '#a855f7', body: '#1e1b4b', hp: 120, speed: 262, melee: true, reach: 96, dmg: 16, rate: 2.9, weapon: 'Kusanagi',
    desc: 'Último Uchiha. Sharingan y Rinnegan, la espada Kusanagi cargada de rayo y el Susanoo morado.',
    atk: { t: 'melee', reach: 96, arc: 1.5, c: '#c4b5fd', look: 'elec', combo: 3, finMul: 1.8, finFx: { stun: 0.3 } },
    ab: ['Chidori', 8, 'Cargas rayo en la mano y atraviesas en línea recta (130, aturde 0,6 s).', () => { aura(0.5, 'spark', '#93c5fd'); const h = dash(260, 130, { stun: 0.6 }, '#60a5fa', 30); say('¡Chidori!', '#bfdbfe'); sfx('zap'); }],
    sec: ['Amaterasu', 10, 'Las llamas negras alcanzan al enemigo más fuerte y a los enemigos en un radio de 70 a su alrededor. Infligen 20 de daño inicial y 35 por segundo durante 6 s.', () => {
      const t = strong(P.x, P.y, 1, 520)[0]; if (!t) return; visual('blackFire',t.x,t.y,70,.85,'#181223'); for (const e of foes(t.x, t.y, 70)) hurt(e, 20, { burn: 35, bt: 6, bc: '#111827' }); pop(t.x, t.y, '天照', '#ef4444', 20); }],
    ult: ['Susanoo', 'Te envuelve el Susanoo morado 6 s (escudo) y dispara la flecha de Indra: un rayo enorme (280).', () => {
      guard(6); aura(6, 'glow', '#7c3aed'); P.nvSus = 6; say('須佐能乎', '#c4b5fd', 26);
      after(0.8, () => { beam(P.angle, 760, 26, 280, { kb: 30 }, '#a855f7', 0.7); game.shake = 12; sfx('beam'); }); }],
    abEvo: ['Chidori Nagashi', 'Al acabar, el rayo se suelta alrededor (60, aturde).', () => after(0.2, () => blast(P.x, P.y, 120, 60, { stun: 0.6 }, '#60a5fa'))],
    ultEvo: ['Flecha doble', 'El Susanoo dispara otra flecha 1 s después.', () => after(1.8, () => beam(P.angle, 700, 20, 160, null, '#a855f7', 0.6))],
    perks: [['ssS', 'Sharingan', '+10 % de probabilidad de crítico.', 2, () => { P.critChance += 0.1; }], ['ssR', 'Rayo', 'Los remates aturden más.', 1, () => { P.wDmg *= 1.08; }]],
    leg: ['Rinnegan', 'Chidori se recarga un 35 % antes y haces un 30 % más.', () => { P.abCdMult *= 0.65; P.wDmg *= 1.3; }],
    tick(dt) { if (P.nvSus > 0) P.nvSus -= dt; }, anims: ['charge', 'power', 'cast'] });

  def({ id: 'kakashi', name: 'Kakashi', role: 'dano', rare: 'epico', color: '#93c5fd', body: '#14532d', hp: 120, speed: 258, dmg: 12, rate: 3.6, weapon: 'Kunais',
    desc: 'El ninja copia: lanza kunais, llama a sus perros ninja y abre portales con el Kamui.',
    atk: { t: 'shot', o: { f: 'copyKunai', c: '#e5e7eb', sp: 980, r: 5 }, snd: 'knife' },
    ab: ['Raikiri', 8, 'Un tajo de rayo que corta en línea (150, aturde 0,4 s).', () => { const h = dash(200, 150, { stun: 0.4 }, '#bfdbfe', 26); say('¡Raikiri!', '#e0f2fe'); sfx('zap'); }],
    sec: ['Perros ninja', 12, 'Pakkun y la jauría salen del suelo: 4 perros que muerden e inmovilizan 1 s (20).', () => pet('pakkun', 4, 8, { r: 11, bite: 20, bfx: { stun: 1 }, col: '#a16207' })],
    ult: ['Kamui', 'Abres un vórtice que se traga a los enemigos 3 s (los atrae y les hace 60 por segundo).', () => { const p = aim(320); zone('vortex', p.x, p.y, 170, 3, { pull: 220, dps: 60, col: '#7c3aed', sym: '神威' }); say('Kamui', '#c4b5fd', 22); }],
    abEvo: ['Chidori copiado', 'El Raikiri suelta un rayo hacia delante (60).', () => beam(P.angle, 300, 8, 60, null, '#bfdbfe')],
    ultEvo: ['Mangekyō', 'El Kamui es un 30 % más grande.', () => { const z = NV.mine('vortex').pop(); if (z) z.r *= 1.3; }],
    perks: [['kkC', 'Mil técnicas', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['kkL', 'Icha Icha', '+10 % de velocidad.', 1, () => { P.speed *= 1.1; }]],
    leg: ['Sexto Hokage', 'Lanzas 2 kunais más en abanico.', () => { P.extraProj += 2; }],
    anims: ['charge', 'cast', 'call'] });

  def({ id: 'itachi', name: 'Itachi', role: 'dano', rare: 'legendario', color: '#ef4444', body: '#111827', hp: 115, speed: 250, dmg: 10, rate: 3, weapon: 'Shurikens',
    desc: 'Genio del clan Uchiha con la capa de Akatsuki: fuego, cuervos y el genjutsu del Tsukuyomi.',
    atk: { t: 'shot', o: { f: 'crowStar', c: '#9ca3af', sp: 900, r: 5 }, n: 3, cone: 0.28, snd: 'knife' },
    ab: ['Bola de fuego', 8, 'Katon: escupes una bola de fuego enorme que quema todo lo que toca (100 y quemadura).', () => { shot(P.angle, { f: 'katon', d: 100, c: '#f97316', r: 18, sp: 520, pierce: 99, life: 1.2, fx: { burn: 15 } }); say('火遁', '#fdba74', 20); sfx('flame'); }],
    sec: ['Cuervos', 9, 'Te deshaces en cuervos que vuelan hacia los enemigos y los confunden (aturden 1 s, 30).', () => { for (let k = 0; k < 8; k++) shot(P.angle + (k - 3.5) * 0.18, { f: 'crow', d: 30, c: '#1f2937', sp: 520, homing: 4, fx: { stun: 1 } }); blink(140, '#111827'); }],
    ult: ['Tsukuyomi', 'Una luna roja: todos los enemigos cercanos quedan atrapados en el genjutsu 3 s (quietos) y sufren 60 por segundo.', () => { zone('sigil', P.x, P.y, 300, 3, { dps: 60, slow: 2, col: '#dc2626', sym: '月読' }); say('Tsukuyomi', '#fca5a5', 24); }],
    abEvo: ['Gran fuego', 'Sale una segunda bola un poco abierta.', () => shot(P.angle + 0.25, { f: 'katon', d: 60, c: '#f97316', r: 14, sp: 520, pierce: 99, life: 1.1, fx: { burn: 10 } })],
    ultEvo: ['Totsuka', 'Al acabar, la espada de Totsuka sella al más fuerte (200).', () => after(3, () => { const t = strong(P.x, P.y, 1, 400)[0]; if (t) hurt(t, 200); })],
    perks: [['itS', 'Sharingan', '+10 % de crítico.', 2, () => { P.critChance += 0.1; }], ['itA', 'Akatsuki', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Genio Uchiha', 'Tsukuyomi dura más y las bolas de fuego hacen un 40 % más.', () => { P.wDmg *= 1.25; }],
    anims: ['cast', 'cast', 'vanish'] });

  def({ id: 'madara', name: 'Madara', role: 'tanque', rare: 'legendario', color: '#dc2626', body: '#7f1d1d', hp: 175, speed: 228, melee: true, reach: 110, dmg: 18, rate: 2.2, weapon: 'Gunbai',
    desc: 'El fundador Uchiha con su armadura roja y el abanico de guerra: muros de fuego y meteoritos.',
    atk: { t: 'melee', reach: 110, arc: 1.8, c: '#fca5a5', look: 'heavy', combo: 3, finMul: 2, snd: 'punch' },
    ab: ['Gran muro de fuego', 9, 'Gōka Mekkyaku: una ola de fuego enorme delante de ti (70 y quemadura).', () => { visual('madaraBreath',P.x,P.y,300,.39,'#ff6a19',P.angle); cone(300, 1.4, 70, { burn: 12 }); zone('field', P.x + Math.cos(P.angle) * 160, P.y + Math.sin(P.angle) * 160, 130, 1.2, { dps: 25, col: '#ea580c', sym: '火' }); sfx('flame'); }],
    sec: ['Gunbai', 8, 'El abanico despeja las balas en un radio de 200 y empuja a los enemigos que tienes delante con un golpe de 50.', () => { visual('fanGuard',P.x,P.y,200,.48,'#ec7568',P.angle); clearShots(P.x, P.y, 200); cone(160, 1.8, 50, { kb: 60 }); }],
    ult: ['Tengai Shinsei', 'Dos meteoritos gigantes caen del cielo donde apuntas (250 y 200).', () => { const p = aim(360); zone('mark', p.x, p.y, 200, 1.4, { boomAt: 1.3, boomR: 200, boomD: 250, col: '#f97316', drop: 1, c2: '#57534e' });
      after(1.6, () => zone('mark', p.x + 80, p.y - 60, 170, 1.2, { boomAt: 1.1, boomR: 170, boomD: 200, col: '#f97316', drop: 1, c2: '#57534e' })); say('天碍震星', '#fdba74', 24); }],
    abEvo: ['Susanoo completo', 'El muro de fuego dura el doble.', () => zone('field', P.x, P.y, 140, 2, { dps: 30, col: '#7c3aed' })],
    ultEvo: ['Rinnegan', 'Al caer, los enemigos quedan aturdidos 1 s.', () => after(1.4, () => { const p = aim(360); for (const e of foes(p.x, p.y, 220)) stun(e, 1); })],
    perks: [['mdA', 'Armadura roja', '+1 de armadura.', 2, () => { P.armor += 1; }], ['mdF', 'Uchiha', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Fantasma Uchiha', '+50 de vida y los golpes del abanico llegan un 25 % más lejos.', () => { P.maxHp += 50; heal(50); P.reachMult *= 1.25; }],
    anims: ['cast', 'call', 'force'] });

  // ================================================ One Piece
  def({ id: 'zoro', name: 'Zoro', role: 'dano', rare: 'epico', color: '#22c55e', body: '#166534', hp: 135, speed: 238, melee: true, reach: 100, dmg: 16, rate: 2.8, weapon: 'Tres espadas',
    desc: 'Espadachín del estilo de las tres espadas: cada tercer tajo es un corte triple que llega más lejos.',
    atk: { t: 'melee', reach: 100, arc: 1.7, c: '#86efac', look: 'cut', combo: 3, finMul: 2, snd: 'sword' },
    ab: ['Oni Giri', 8, 'Cruzas en línea recta con las tres espadas: 100 de daño y sangrado a todo lo que atraviesas.', () => {
      const h = dash(240, 100, { bt: 3, burn: 10, bc: '#dc2626' }, '#86efac', 40); say('鬼斬り', '#bbf7d0', 20); for (const e of h) pop(e.x, e.y, '✕', '#bbf7d0'); }],
    sec: ['Tatsumaki', 9, 'Giras las espadas y levantas un tornado cortante 2 s que atrae a los de alrededor (80 por segundo).', () => { zone('vortex', P.x, P.y, 120, 2, { follow: true, dps: 80, pull: 160, col: '#4ade80', sym: '竜' }); sfx('spin'); }],
    ult: ['Asura: Ichibugin', 'Te salen tres cabezas y seis brazos (Asura): 6 tajos en estrella sobre los más fuertes, 70 cada uno.', () => {
      aura(3, 'glow', '#22c55e'); say('阿修羅', '#4ade80', 26);
      rep(6, 0.22, k => { const t = strong(P.x, P.y, 6, 520)[k % 6] || near(P.x, P.y, 1, 600)[0]; const a = t ? ang(t) : P.angle + k; beam(a, 520, 18, 70, { stun: 0.3 }, '#86efac', 0.3); game.shake = Math.max(game.shake, 6); sfx('sword'); }); }],
    abEvo: ['Oni Giri doble', 'Al terminar el cruce vuelves a cruzar de vuelta.', () => after(0.25, () => { P.angle += Math.PI; dash(200, 70, null, '#86efac', 36); })],
    ultEvo: ['Rey del Infierno', 'Asura deja fuego verde en el suelo.', () => zone('field', P.x, P.y, 160, 3, { dps: 50, col: '#16a34a' })],
    perks: [['zrHon', 'Tercera espada', '+10 % de daño.', 2, () => { P.wDmg *= 1.1; }], ['zrPerd', 'Perdido', '+6 % de velocidad.', 2, () => { P.speed *= 1.06; }]],
    leg: ['Gran espadachín', 'Los tajos hacen un 40 % más y Oni Giri se recarga un 30 % antes.', () => { P.wDmg *= 1.4; P.abCdMult *= 0.7; }],
    anims: ['lunge', 'power', 'spin'] });

  def({ id: 'sanji', name: 'Sanji', role: 'dano', rare: 'epico', color: '#f5d76e', body: '#1f2937', hp: 125, speed: 262, melee: true, reach: 95, dmg: 15, rate: 3.2, weapon: 'Patadas',
    desc: 'Pelea solo con las piernas y las manos en los bolsillos. Su pierna se enciende en llamas con Diable Jambe.',
    atk: { t: 'melee', reach: 95, arc: 1.4, c: '#fde68a', look: 'kick', combo: 4, finMul: 2.2, snd: 'kick', on: h => { if (P.nvJambe > 0) for (const e of h) status(e, { burn: 12 }); } },
    ab: ['Diable Jambe', 10, 'La pierna se pone al rojo 6 s: las patadas queman (12 por segundo) y sale una patada en llamas hacia delante (90).', () => {
      P.nvJambe = 6; aura(6, 'flame', '#fb923c'); say('Diable Jambe', '#fdba74');
      shot(P.angle, { f: 'hotHeel', d: 90, c: '#f97316', r: 10, sp: 700, pierce: 4, fx: { burn: 12 } }); sfx('flame'); }],
    sec: ['Sky Walk', 8, 'Saltas por el aire dando patadas: avanzas 220 y caes con una patada en área (70).', () => { dash(220, 0, null, '#fde68a'); blast(P.x, P.y, 100, 70, { kb: 30 }, '#fde68a'); }],
    ult: ['Hell Memories', 'Arde tu rabia: 3 columnas de fuego crecientes a tu alrededor (55 cada una) y 6 s de Diable Jambe.', () => {
      P.nvJambe = 6; aura(6, 'flame', '#ef4444'); buff(6, true); zone('field', P.x, P.y, 210, 1.2, { col: '#f97316', sym: '炎' });
      rep(3, 0.3, k => blast(P.x, P.y, 140 + k * 40, 55, { burn: 16 }, '#fb923c')); sfx('flame'); }],
    abEvo: ['Concassé', 'Una patada cae del cielo donde apuntas (60 en área).', () => after(0.3, () => { const p = aim(260); blast(p.x, p.y, 90, 60, { burn: 10 }, '#f97316'); })],
    ultEvo: ['Ifrit Jambe', 'Las llamas arden en azul y quedan en el suelo.', () => zone('field', P.x, P.y, 180, 3, { dps: 60, col: '#3b82f6' })],
    perks: [['sjChef', 'Cocinero', '+25 de vida máxima.', 2, () => { P.maxHp += 25; heal(25); }], ['sjVel', 'Piernas de acero', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Pierna negra', 'Las patadas hacen un 35 % más y Diable Jambe se recarga antes.', () => { P.wDmg *= 1.35; P.abCdMult *= 0.8; }],
    tick(dt) { if (P.nvJambe > 0) P.nvJambe -= dt; }, anims: ['power', 'roar', 'lunge'] });

  def({ id: 'ace', name: 'Ace', role: 'dano', rare: 'epico', color: '#f97316', body: '#1f2937', hp: 120, speed: 250, dmg: 13, rate: 3.2, weapon: 'Puños de fuego',
    desc: 'Puño de Fuego Ace, del fruto Mera Mera: todo lo que toca arde, y su Entei crece con cada enemigo en llamas.',
    atk: { t: 'shot', o: { f: 'fireFinger', c: '#fb923c', sp: 760, r: 7, fx: { burn: 6, bt: 2 } }, alt: true, snd: 'flame' },
    ab: ['Hiken', 8, 'Puño de Fuego: una columna de fuego que sale del puño y lo atraviesa todo (110 y quemadura).', () => { beam(P.angle, 480, 22, 110, { burn: 14 }, '#f97316', 0.5); say('火拳', '#fdba74', 22); sfx('flame'); }],
    sec: ['Hotarubi', 9, 'Sueltas 10 luciérnagas de fuego que flotan alrededor y estallan a la vez 1,5 s después (35 cada una).', () => {
      for (let k = 0; k < 10; k++) { const a = k * TAU / 10, r = rand(60, 160); zone('mark', P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, 40, 1.55, { boomAt: 1.5, boomR: 55, boomD: 35, boomFx: { burn: 8 }, col: '#fde047' }); } sfx('flame'); }],
    ult: ['Entei', 'Levantas un sol de fuego gigante que crece 2 s (más cuantos más enemigos ardan) y lo lanzas (200 + 15 por enemigo ardiendo).', () => {
      const burning = enemies.filter(e => !e.dead && e.dot > 0 && d2(e.x, e.y, P.x, P.y) < 700 * 700).length, p = aim(340);
      zone('mark', p.x, p.y, 150 + burning * 6, 2, { boomAt: 1.95, boomR: 150 + burning * 6, boomD: 200 + burning * 15, boomFx: { burn: 20 }, col: '#f97316', drop: 1, c2: '#fde047' }); aura(2, 'flame', '#f97316'); say('炎帝', '#fb923c', 26); }],
    abEvo: ['Higan', 'El Hiken dispara además 5 balas de fuego en abanico.', () => NV.fan(5, 0.6, { f: 'fireFinger', d: 25, c: '#fdba74', sp: 800, r: 5 })],
    ultEvo: ['Hijo de Roger', 'El Entei deja el suelo ardiendo.', () => after(2, () => { const p = aim(340); zone('field', p.x, p.y, 160, 3, { dps: 50, col: '#ea580c' }); })],
    perks: [['acM', 'Mera Mera', 'Las quemaduras duran más.', 2, () => { P.wDmg *= 1.1; }], ['acL', 'Logia', '+30 de vida.', 1, () => { P.maxHp += 30; heal(30); }]],
    leg: ['Comandante de Barbablanca', 'Todo hace un 35 % más y el fuego atraviesa.', () => { P.wDmg *= 1.35; P.pierce += 1; }],
    anims: ['punch', 'power', 'cast'] });

  // ================================================ Jujutsu Kaisen
  def({ id: 'megumi', name: 'Megumi', role: 'apoyo', rare: 'epico', color: '#6366f1', body: '#1e293b', hp: 115, speed: 245, dmg: 11, rate: 3, weapon: 'Diez Sombras',
    desc: 'Usa las sombras para invocar shikigamis: los perros divinos, Nue y, en su dominio, todo un jardín de sombras.',
    atk: { t: 'shot', o: { f: 'inkDrop', c: '#312e81', c2: '#a5b4fc', sp: 760, r: 6, fx: { slow: 0.6 } }, snd: 'magic' },
    ab: ['Perros divinos', 12, 'Las sombras de tus manos forman a los perros divinos (uno blanco y uno negro) que muerden 10 s (32 por mordisco).', () => {
      zone('pet', P.x - 30, P.y, 14, 10, { art: 'dogw', seek: 270, bite: 32, bev: 0.55, col: '#f1f5f9', a: P.angle }); zone('pet', P.x + 30, P.y, 14, 10, { art: 'dogb', seek: 270, bite: 32, bev: 0.55, col: '#111827', a: P.angle }); say('玉犬', '#c7d2fe', 20); }],
    sec: ['Nue', 9, 'El búho Nue vuela y descarga rayos sobre los 4 enemigos más cercanos (55, aturde 0,5 s).', () => { for (const e of near(P.x, P.y, 4, 500)) { visual('nueFlash',e.x-65*Math.cos(P.angle),e.y-65*Math.sin(P.angle),65,.44,'#be9fff',P.angle); bolts.push({ pts: jagged(e.x, e.y - 160, e.x, e.y, 6), t: 0, life: 0.25 }); hurt(e, 55, { stun: 0.5 }); } sfx('zap'); }],
    ult: ['Jardín de sombras quiméricas', 'Expansión de dominio: el suelo se llena de sombras 6 s; los enemigos se hunden (frenados) y les salen pinchos de sombra (cada 0,8 s, 45).', () => {
      zone('sigil', P.x, P.y, 280, 6, { slow: 0.7, pulse: 0.8, pr: 280, pd: 45, col: '#4338ca', sym: '嵌合暗翳庭' }); }],
    abEvo: ['Gran serpiente', 'Una serpiente sale del suelo bajo el enemigo más fuerte y lo atrapa 2 s.', () => { const t = strong(P.x, P.y, 1, 500)[0]; if (t) hurt(t, 60, { stun: 2 }); }],
    ultEvo: ['Mahoraga', 'El dominio te cura 5 por segundo.', () => zone('field', P.x, P.y, 280, 6, { heal: 5, col: '#a5b4fc' })],
    perks: [['mgS', 'Sombras densas', 'Las sombras frenan más.', 1, () => { P.wDmg *= 1.08; }], ['mgP', 'Diez shikigamis', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Heredero de las Diez Sombras', 'Los perros duran el doble y todo hace un 30 % más.', () => { P.wDmg *= 1.3; }],
    rotulo: ['dominio', ['嵌合暗翳庭', 'KAGŌ ANEI NIWA', 'Jardín de sombras quiméricas']], anims: ['cast', 'cast', 'call'] });

  def({ id: 'nobara', name: 'Nobara', role: 'dano', rare: 'epico', color: '#c2703d', body: '#1e293b', hp: 115, speed: 250, dmg: 13, rate: 2.8, weapon: 'Martillo y clavos',
    desc: 'Clava clavos a martillazos y les manda su energía maldita a distancia con la Resonancia.',
    atk: { t: 'shot', o: { f: 'strawNail', c: '#94a3b8', c2: '#e2e8f0', sp: 900, r: 5, fx: { mark: 6 } }, n: 2, cone: 0.15, snd: 'knife' },
    ab: ['Resonancia', 7, 'Golpeas los clavos clavados: cada enemigo marcado por un clavo recibe 80 y suelta un chispazo azul.', () => {
      let n = 0; for (const e of enemies) if (!e.dead && e.nvMark > game.t) { hurt(e, 80, { stun: 0.3 }); e.nvMark = 0; if(n<12) visual('resonate',e.x,e.y,38,.36,'#60a5fa'); n++; if (NV.fxOn()) rkRing(e.x, e.y, 4, 40, 0.3, 3, '96,165,250', 0); } pop(P.x, P.y - 20, n ? '共鳴 ×' + n : '共鳴', '#93c5fd', 20); sfx('punch'); }],
    sec: ['Horquilla', 9, 'Lanzas 5 clavos en abanico que se quedan clavados en el suelo y explotan 1 s después (45 cada uno).', () => {
      for (let k = 0; k < 5; k++) { const a = P.angle + (k - 2) * 0.22, p = { x: P.x + Math.cos(a) * 220, y: P.y + Math.sin(a) * 220 }; zone('mark', p.x, p.y, 60, 1.05, { boomAt: 1, boomR: 65, boomD: 45, col: '#60a5fa' }); } sfx('throw'); }],
    ult: ['Muñeca de paja', 'Clavas un clavo en la muñeca de paja: los 3 enemigos más fuertes reciben 260 cada uno y la onda daña a los de al lado (90).', () => {
      for (const t of strong(P.x, P.y, 3, 700)) { visual('straw',t.x,t.y,90,.63,'#efc788'); hurt(t, 260, { stun: 0.8 }); blast(t.x, t.y, 90, 90, null, '#60a5fa', true); pop(t.x, t.y, '芻霊呪法', '#bfdbfe', 16); } game.shake = 10; sfx('boom'); }],
    abEvo: ['Clavos extra', 'La resonancia también marca a los de alrededor de cada clavo.', () => { for (const e of foes(P.x, P.y, 300)) e.nvMark = game.t + 4; }],
    ultEvo: ['Resonancia total', 'La muñeca golpea a 2 enemigos más.', () => { for (const t of strong(P.x, P.y, 5, 700).slice(3)) hurt(t, 200); }],
    perks: [['nbC', 'Clavos afilados', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['nbM', 'De pueblo', '+20 de vida.', 2, () => { P.maxHp += 20; heal(20); }]],
    leg: ['Hechicera de grado 1', 'La resonancia hace el doble.', () => { P.wDmg *= 1.3; }],
    anims: ['slam', 'slam', 'throw'] });

  def({ id: 'yuta', name: 'Yuta', role: 'dano', rare: 'legendario', color: '#e2e8f0', body: '#f1f5f9', hp: 130, speed: 250, melee: true, reach: 100, dmg: 16, rate: 2.8, weapon: 'Katana',
    desc: 'El hechicero de grado especial con el uniforme blanco. Lucha con la katana y le protege Rika, la maldición que le quiere.',
    atk: { t: 'melee', reach: 100, arc: 1.5, c: '#f1f5f9', look: 'cut', combo: 3, finMul: 1.8 },
    ab: ['Rika', 14, 'Rika aparece detrás de ti 10 s: persigue a los enemigos y les da zarpazos (40 a 2 a la vez).', () => { zone('pet', P.x, P.y - 30, 22, 10, { art: 'rika', seek: 230, bite: 40, bn: 2, bev: 0.6, col: '#e5e7eb', a: P.angle }); say('リカ', '#e5e7eb', 22); }],
    sec: ['Habla maldita', 9, '«¡Quietos!» La orden inflige 15 de daño y paraliza durante 1,5 s a los enemigos dentro del cono frontal.', () => { visual('speech',P.x,P.y,320,.53,'#bf99ff',P.angle); cone(320, 1.2, 15, { stun: 1.5 }); pop(P.x + Math.cos(P.angle) * 60, P.y + Math.sin(P.angle) * 60, '¡QUIETOS!', '#fff', 18); sfx('howl'); }],
    ult: ['Amor puro', 'Rika aparece entera y dispara contigo un rayo de energía maldita enorme (300) y una onda alrededor (100).', () => {
      zone('pet', P.x, P.y - 20, 30, 2.2, { art: 'rika', col: '#e5e7eb', a: P.angle }); say('純愛砲', '#f8fafc', 26);
      after(0.6, () => { beam(P.angle, 760, 34, 300, { kb: 40 }, '#e0e7ff', 0.8); blast(P.x, P.y, 170, 100, null, '#c7d2fe'); game.shake = 14; sfx('beam'); }); }],
    abEvo: ['Rika furiosa', 'Rika empieza con un zarpazo en área (60).', () => blast(P.x, P.y - 30, 110, 60, null, '#e5e7eb')],
    ultEvo: ['Copia', 'Tras el rayo, copias el Chidori... digo, la energía de Rika: 6 s de aura y más daño.', () => { aura(6, 'glow', '#e2e8f0'); buff(6, true); }],
    perks: [['yuK', 'Kendo', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['yuR', 'Energía infinita', 'Rika se recarga antes.', 1, () => { P.abCdMult *= 0.85; }]],
    leg: ['Grado especial', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['call', 'power', 'roar'] });

  // Anime 02 · los efectos de trayectoria usan la longitud que calculó el combate.
  const fxAt=(id,r,life,c,x=P.x,y=P.y,a=P.angle)=>visual(id,x,y,r,life,c,a);
  const frost='#baf5ff',gold='#ffd352',red='#ff364b',inkBlue='#0b1132';
  function atAngle(a,fn){ctx.save();ctx.rotate(a);fn();ctx.restore()}
  function ringOf(n,phase,fn){radial(NV.fxOn()?n:Math.ceil(n/2),phase,fn)}
  function links(L,t){
    for(let i=0,n=Math.min(24,Math.ceil(L/12));i<n;i++)
      oval((i+.5)*L/n,4*sin(i*.7+t*16),L/n*.67,2+1.6*cos(i*PI),'#d0cadc',.95,1.8);
  }
  function fist(x,r,c){
    oval(x-r*.28,0,r*.88,r,c);
    for(let i=-3;i<=3;i+=2){oval(x+r*.16,i*r*.23,r*.52,r*.26,c);oval(x+r*.16,i*r*.23,r*.52,r*.26,'#370f28',.8,1)}
    oval(x-r*.25,r*.54,r*.52,r*.31,c,1,0,-.7);
    path(white,.72,1.6,x-r*.8,-r*.52,x-r*.42,-r*.8,x,-r*.8);
  }
  function frostShard(x,y,h,w){
    path('#4892de',.85,0,x,y-w,x+h,y,x,y+w,x-h*.25,y);
    path(frost,.96,0,x,y-w,x+h,y,x-h*.25,y);
    path(white,.95,1,x,y+w,x+h,y);
  }
  function wheel(r,t,c,n){
    arc(r,0,TAU,c,.87,2);arc(r*.85,0,TAU,c,.72,1);
    radial(n,t,i=>{path(c,.92,1.5,r*.84,0,r*.57,r*.18,r*.42,0,r*.57,-r*.18,r*.84,0);spark(.93*r,0,5,white,1)});
  }
  function rose(r,t){
    radial(6,t,()=>{oval(r*.56,0,r*.46,r*.3,'#ac1031',.94,0,.4);ribbon(r,0,.91,r*.33,red,.82)});
    radial(4,-t,()=>ribbon(r*.58,0,2,r*.46,'#ff7382',1));spark(0,0,r*.42,gold,1);
  }
  function pole(r){
    path('#162033',1,4,-r,0,r*.54,0);path('#93ecbc',1,1.5,-r,0,r*.54,0);
    path('#cdfce7',1,0,r*.4,-3,r*.77,-5,r,-12,r*.88,-2,r*.47,4);
    path('#309669',1,3,r*.37,-6,r*.37,6);
  }
  S.toji={
    slash(r,a,b,w,f,c,s){
      if(s.look==='heavy')atAngle(a+b,()=>links(r,f));
      else if(s.look==='punch'){for(let i=0;i<3;i++)path('#a6273e',1,6,r*i/3,0,r*(i+.83)/3,0)}
      else atAngle(a+b,()=>path(white,1,0,r*.25,1,r*.84,-5,r,-2,r*.78,3,r*.85,12,r*.72,3));
    },
    ray(z){links(z.len,z.t);path(white,1,0,0,0,z.len,-7,z.len-13,0,z.len,7);return true}
  };
  NV.art.inventory=(g,z,f)=>{
    for(let i=0;i<13;i++){const u=i*.31+f*3;oval(39*cos(u),39*sin(u),7+i*.36,8,i%2?'#945483':'#623b70',.94,0,u);oval(42*cos(u),42*sin(u),4,2,'#d58ab9',.65,0,u+1.57)}
    const u=3.72+f*3;oval(39*cos(u),39*sin(u),6,4,'#ffe7ce');oval(39*cos(u),39*sin(u),2,3,'#2c152e');
    if(z.a===1)links(69,f);else if(z.a===2)radial(3,f,()=>path('#f34d61',1,6,24,0,59,0));else path(white,1,0,20,0,60,-4,71,0,53,7);
  };
  NV.art.assassin=(g,z,f)=>{g.rotate(z.a);for(let i of [-1,1])path(i>0?white:'#be5672',1,3,-50,28*i,50,-28*i);spark(0,0,31,white,1-f)};
  shape('jadePole',(b,r,t)=>{ctx.rotate(t*19);pole(r*2.35)});
  S.maki={
    slash(r,a,b,w){ribbon(r*.76,a,b,6,'#67ffb5',.86);atAngle(a+b,()=>pole(r))},
    aura(Q,t,r){radial(4,t*3,()=>{ribbon(r*2.8,0,1.1,8,'#78ffab',.82);path('#d1ffe4',.94,2,24,0,36,6,53,0)})}
  };
  function makiGuard(Q,cx,cy){
    if(!(Q.nvGuard>0))return;
    ctx.save();ctx.translate(Q.x-cx+30*cos(Q.angle),Q.y-cy+30*sin(Q.angle));ctx.rotate(Q.nvGuard*13);
    arc(95,0,TAU,'#7ffac1',.65,2);ribbon(94,0,4,14,'#5ee7ac',.7);pole(94);
    radial(Math.min(12,Q.nvStuck||0),0,()=>spark(79,0,6,white,1));ctx.restore();
  }
  S.zenitsu={
    slash(r,a,b){for(let i=0;i<4;i++)atAngle(a+b*i/4,()=>path(gold,1,0,r*.56,-5,r*.75,0,r*.56,5))},
    ray(z){
      const L=z.len,w=z.r;
      lightning(L,w*.76,z.t,gold);
      if(z.k==='beam'){
        for(let i=0;i<29;i++){const d=L*i/31,y=sin(i*.51-z.t*13)*w*.55;
          oval(d,y,22,12,'#ff8317',.96);oval(d,y-3,17,7,gold,1);
          path(white,.88,1,d-8,y-6,d+2,y,d-8,y+6);
        }
        path(gold,1,0,L-85,0,L-108,-39,L-42,-19,L,0,L-42,19,L-108,39);
        for(let j of [-1,1])oval(L-41,9*j,8,3,'#981d12',1,0,-j*.4);
        for(let j of [-1,1])path(white,.92,2,L-5,0,L-42,j*6,L-77,j*35,L-120,j*19);
        return true;
      }else if(z.len<180){path(white,.95,2,0,-w,L*.5,w,L,0);return true}
    },
    pool(z,f,r){radial(3,z.t*2,()=>path(z.col,.97,0,r*.16,-6,r*.9,0,r*.16,6,r*.38,0));return true}
  };
  shape('flameFold',(b,r,t)=>{ribbon(r,-1.7,3.4,8,'#ff4718',1);ribbon(r*.81,-1.7,3.4,4,gold,1);spark(0,0,r,white,.84,t)});
  S.rengoku={
    slash(r,a,b){ribbon(r*.82,a,b,12,'#dc2010',1);ribbon(r*.81,a,b,5,gold,1)},
    ray(z){const L=z.len,w=z.r;
      for(let j of [-1,1])for(let i=0;i<4;i++){
        const h=j*w*(i+1)*.23;
        ctx.beginPath();ctx.moveTo(0,h);ctx.bezierCurveTo(L*.33,-h,L*.65,h*1.8,L,h*.4);
        ink(i%2?gold:'#ff4818',.8,5);
      }
      halo(L,0,64,'#ff5919',.75);return true},
    pool(z,f,r){ctx.globalAlpha*=.68;
      ringOf(7,z.t*1.6+z.seed,i=>{
        const d=r*(.69+.22*sin(i+z.t*7));
        ribbon(r,0,.86,9,'#ff401d',.88);
        ctx.beginPath();ctx.moveTo(d*.63,1);ctx.quadraticCurveTo(d,-10,r*.97,14);ctx.quadraticCurveTo(d,6,d*.63,9);ink(gold,.8);
        spark(d,-4,4,white,.7);
      });return true},
    pet(z){radial(5,z.t*6,()=>ribbon(59,0,1.65,16,gold,.9))}
  };
  NV.art.flameTide=(g,z,f)=>{g.rotate(z.a);for(let i=0;i<3;i++)ribbon(z.r*(1-i*.15),-.8,1.6,26,[gold,'#ff5417','#c01e23'][i],1-f)};
  function tusks(r,a,b){
    for(let j=0;j<2;j++){const d=r*(.96-.24*j);ribbon(d,a,b,9,'#def4ff',1);for(let i=1;i<8;i++)atAngle(a+b*i/8,()=>path('#8bc6e6',.95,0,d-4,-6,d-17,-8,d-3,6))}
  }
  S.inosuke={
    slash:tusks,
    ray(z){for(let i of [-1,1]){path(white,1,0,0,i*26,z.len,i*5,0,i*15);for(let j=1;j<8;j++)path(frost,1,0,25*j,i*16,25*j-7,i*4,25*j+9,i*15)}return true},
    pool(z,f,r){
      if(z.k==='field'){arc(r*Math.sqrt(f),0,TAU,frost,.95,5);radial(16,.15,()=>path(frost,.47,1,18,0,r,0))}
      else radial(3,z.t*7,()=>tusks(r,-.8,1.7));return true;
    }
  };
  function petal(d,c){ctx.beginPath();ctx.moveTo(d*.29,0);ctx.bezierCurveTo(d*.64,-22,d*1.12,-26,d*.93,0);ctx.bezierCurveTo(d*1.12,26,d*.64,22,d*.29,0);ink(c,.85);path('#ffcfdd',.82,1,d*.4,0,d*.91,0)}
  S.nezuko={
    slash(r,a,b){atAngle(a+b,()=>{path('#ff66a1',1,5,15,0,r,0);oval(r*.81,0,8,13,'#451c32')})},
    pool(z,f,r){radial(6,z.t*.6,()=>{ribbon(r*.92,0,1.46,5,'#8dc46a',.87);ribbon(r*.58,0,1.4,8,'#e6307c',.85);petal(r*(.8+.15*sin(z.t*TAU)), '#ff6096');oval(r*.63,17,14,6,'#68bd84',.9,0,.65)});return true}
  };
  NV.art.bloodBloom=(g,z,f)=>ringOf(16,f,i=>petal(z.r*Math.sqrt(f),i%2?'#ff1b77':'#ffb4d7'));
  NV.art.shrink=(g,z,f)=>radial(6,f*2,()=>petal(20+48*(1-f)**4,'#f99cbf'));
  shape('halfIce',(b,r)=>frostShard(-4,0,r*2,r));
  shape('halfHeat',(b,r,t)=>{path('#ff4617',1,0,-17,-6,5,0,-17,6,-6,0);oval(0,0,r,r,gold);spark(0,0,r,white,.9,t)});
  S.todoroki={
    ray(z,f){const L=z.len;
      path('#62adff',.18,0,0,-60,L,-60,L,60,0,60);
      for(let j of [-1,1])path(frost,.83,1.5,0,j*60,L,j*60);
      for(let i=0;i<10;i++)for(let j=-1;j<=1;j++){
        const x=14+36*i,y=35*j+sin(i*8+j*4)*8,h=Math.min(L-x,(36+14*sin(i*7+j*3))*(.77+.23*sat(z.t*8-i*.33)));
        ctx.save();ctx.translate(x,y);ctx.rotate(.29*sin(i*9+j*2));frostShard(0,0,h,10+6*cos(i+j*8)**2);
        if(NV.fxOn()){frostShard(0,9,h*.53,5);spark(2,0,6,white,.6+.4*sin(i+z.t*9))}
        ctx.restore();
      }return true},
    pool(z,f,r){
      if(z.col==='#bae6fd')ringOf(18,.3,i=>{frostShard(r*.58,0,r*.4,24);ribbon(r*.48,0,.4,14,'#79dfff',1);if(f>.52)petal(r*(f-.5)*2,'#ff6213')});
      else ringOf(9,z.t*4,()=>ribbon(r,0,1.4,25,'#ff7024',.92));return true;
    }
  };
  NV.art.thermal=(g,z,f)=>radial(12,f,()=>{frostShard(z.r*f,0,20,8);ribbon(z.r*Math.sqrt(f),0,.54,24,'#ff6627',.96)});
  shape('texas',(b,r,t)=>{for(let i=0;i<3;i++)ribbon(r*(1-i*.24),-1.6,3.2,6,[white,'#74c5ff',gold][i],1);path(white,.86,2,-33,0,0,0)});
  S.allmight={
    slash(r,a,b,w,f){fist(r*.82,17,'#4774dd');spark(r,0,17,gold,.9)},
    pool(z,f,r,q){radial(5,-z.t*3,()=>{ribbon(r,0,1.8,32,'#397bdb',.93);ribbon(r*.82,0,1.7,19,red,.9);spark(r*.69,0,25,white,1);path(gold,.78,0,44,0,r*.58,-22,r*.45,0,r*.6,28)});fist(0,24+q*40,gold);return true}
  };
  NV.art.detroit=(g,z,f)=>{g.rotate(z.a);ribbon(140,-.7,1.4,28,'#2568ce',1);fist(104,26,gold);spark(131,0,30,white,1-f)};
  shape('getsuga',(b,r,t)=>{ribbon(r,-1.64,3.28,13,b.color,1);ribbon(r,-1.64,3.28,3,b.color===inkBlue||b.color==='#111827'?red:white,1);path(b.color,.67,0,-35,-16,3,0,-35,16,-14,0)});
  S.ichigo={
    slash(r,a,b){ribbon(r*.93,a,b,19,'#101427',.96);ribbon(r*.9,a,b,3,red,1)},
    aura(Q,t,r){radial(2,t*2,()=>{ribbon(r*2.8,0,2.4,17,'#fff6df',.94);for(let i=1;i<5;i++)atAngle(.38*i,()=>path('#c41131',1,0,r*1.86,-4,r*2.78,0,r*2.4,5))})}
  };
  NV.art.shunpo=(g,z,f)=>{g.rotate(z.a);for(let i=-3;i<=3;i++)path(i%2?inkBlue:white,.87,2,0,i*4,z.r*(1-f*.42),i*3)};
  S.levi={
    slash(r,a,b){ribbon(r*.71,a,b,9,white,.95);atAngle(a+b,()=>path('#67b19a',.82,2,0,0,r,0))},
    ray(z){const L=z.len;if(z.k==='beam'){path('#cbecff',1,2,0,0,L,0);path(white,1,3,L-10,-9,L,0,L-10,9)}
      else for(let j of [-1,1]){path('#a5dccc',.88,2,0,20*j,L,-13*j);for(let i=0;i<6;i++)oval(i*L/6,0,9,31,white,.72,1.6,.41)}return true},
    pool(z,f,r){radial(2,z.t*10,()=>{ribbon(r,0,2.6,11,white,.96);ribbon(r*.75,.6,2.6,7,'#7ae8c1',.95);path(white,.76,1,12,0,r,0)});return true}
  };
  function spear(d){path('#324157',1,7,-d,0,d*.7,0);path('#d6e0e8',1,3,-d,-2,d*.7,-2);path(gold,1,0,d*.5,-5,d,0,d*.5,5);path(red,1,3,-d*.6,-4,-d*.6,4)}
  shape('thunderSpear',()=>spear(15));
  S.mikasa={
    slash(r,a,b){ribbon(r*.77,a-.45,b,11,'#bd1032',.92);ribbon(r*.87,a,b,4,white,1)},
    pool(z,f,r,q){ctx.rotate(-.8);ctx.translate(-r*(1-q),0);spear(30);spark(26,0,q*25,gold,1,z.t*9);return true}
  };
  S.saitama={
    slash(r,a,b,w,f){path('#a01729',.82,0,6,-4,r*.83,-13,r*.83,12,6,4);fist(r*.83,15,'#ed2834')},
    ray(z){for(let i of [-1,1]){ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(z.len*.42,120*i,z.len,120*i);
        ctx.quadraticCurveTo(z.len*.56,81*i,0,0);ink(white,.76);
        path('#ff4a42',.58,2,0,i*120,z.len,i*120);
        if(NV.fxOn())for(let j=0;j<13;j++){const x=(z.t*1.7+j*.37)%1;path(j%2?white:red,.65,2,x*z.len,i*(j*8),Math.min(x+.14,1)*z.len,i*(j*8+9))}}
      halo(120,0,134,'#ff291b',.76);fist(130,53,'#dc2235');for(let i=1;i<=5;i++)oval(z.len*i/6,0,28,119,white,.81,3);return true}
  };
  NV.art.landing=(g,z,f)=>{arc(140,0,TAU,'#ffecb3',1,2);ringOf(10,0,()=>path('#ffe2a4',.93,2,18,0,65,9,77,-6,139,0))};
  shape('coreShot',(b,r,t)=>{path('#ff821e',1,0,-24,-4,r,-r,r,r,-24,4,-12,0);oval(0,0,r*.65,r*.65,white);oval(-6,0,2,r,gold,1,2)});
  S.genos={ray(z){const L=z.len,w=z.r;
    for(let j of [-1,1])path('#ff6d14',.91,0,0,j*w,L,j*w*.32,0,j*w*.25);
    if(z.k==='beam'){halo(4,0,45,'#ff912a',.94);halo(L,0,55,'#ff711d',.9);spark(L,0,33,white,.94,z.t*4);for(let i=0;i<7;i++)oval(L*i/7,0,5,w,gold,.9,2);path(white,1,5,0,0,L,0)}
    else for(let j of [-1,1])path(white,.89,2,0,j*w,L,j*6);return true
  }};
  NV.art.pistons=(g,z,f)=>{g.rotate(z.a);for(let j of [-1,1]){const d=110+j*49*sin(z.t*42);path('#8098b1',.87,8,20,j*17,d,j*29);fist(d,15,'#ff922d')}};
  shape('nenPaper',(b,r,t)=>{oval(0,0,r,r,gold);radial(5,t*4,()=>spark(r*.75,0,4,white,1));oval(0,0,r*.46,r*.46,white)});
  shape('nenScissors',(b,r)=>{for(let j of [-1,1])path('#70ff98',1,0,-16,j*r,r,0,-16,j*r*.48)});
  S.gon={
    slash(r,a,b){atAngle(a+b,()=>{path('#f99c42',1,3,0,0,r,0);oval(r,0,6,6,gold,1,2)})},
    ray(z,f){ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(z.len*.5,50*sin(PI*f),z.len,0);ink(white,1,2);oval(z.len,0,8,8,gold,1,3);return true},
    aura(Q,t,r){ringOf(9,t,()=>{path('#1e1127',.92,0,17,-8,57+13*sin(t*9),0,20,6);spark(41,0,7,gold,1)})}
  };
  NV.art.rockNen=(g,z,f)=>{g.rotate(z.a);ribbon(z.r,-.5,1,16,gold,.92);fist(z.r*.72,z.r*.18,'#ff9b31');halo(z.r*.77,0,z.r*.52,gold,.92)};
  shape('yoYo',(b,r,t)=>{oval(0,0,r,r,'#415175');arc(r,0,TAU,frost,1,2);radial(3,t*12,()=>ribbon(r*.7,0,1.6,4,white,1));path('#c6daea',.82,1,-29,0,0,0)});
  S.killua={
    slash(r,a,b){for(let i=1;i<=3;i++)ribbon(r-i*9,a,b,3,white,1)},
    aura(Q,t){radial(3,t*5,()=>{ribbon(55,0,1.9,9,frost,1);lightning(54,16,t,'#64a4ff');spark(53,0,10,white,1,t)})}
  };
  NV.art.narukami=(g,z,f)=>{g.rotate(z.a);lightning(z.r,12,z.t,'#61cfff');spark(z.r,0,18,white,1-f)};
  shape('ladybug',(b,r,t)=>{oval(0,0,r*1.2,r,inkBlue);oval(-2,0,r,r,red);path(inkBlue,1,1,-r,0,r,0);for(let j of [-1,1])oval(0,3*j,1.6,1.6,inkBlue);arc(r,0,TAU,gold,.94,1)});
  S.giorno={
    slash(r,a,b){fist(r*.8,17,gold);oval(r*.76,0,5,5,'#8641d8')},
    pool(z,f,r){if(z.k==='sigil'){wheel(r*.9,-z.t,gold,8);radial(3,-z.t*3,()=>{ribbon(r*.67,0,1.9,16,'#c465fa',.93);fist(r*.56,21,gold)})}
      else ringOf(8,z.t*.45,()=>{ribbon(r*.9,0,1.8,7,'#8dd632',1);oval(r*.74,0,19,8,'#93ec69',.9,0,.6);spark(r*.82,13,9,gold,1)});return true}
  };
  shape('clacker',(b,r,t)=>{ctx.rotate(t*16);path(white,1,1,-r,0,r,0);for(let j of [-1,1]){oval(j*r*.65,0,r*.7,r*.7,'#bd5e16');oval(j*r*.65,0,r*.7,r*.7,gold,1,1.6);spark(j*r*.65,-2,4,white,1)}});
  S.joseph={pool(z,f,r,q){radial(2,z.t*7,()=>{ribbon(r*.8,0,2.4,9,gold,.92);lightning(r*.78,9,z.t,gold);oval(r*.68,0,12,12,'#e99831');arc(r*.68,0,.31,white,.94,2)});return true}};
  NV.art.hamon=(g,z,f)=>{g.rotate(z.a);for(let i=0;i<5;i++)atAngle(i*.27-.54,()=>lightning(z.r,12,z.t,gold))};
  NV.art.predict=(g,z,f)=>{g.rotate(z.a);for(let i=0;i<3;i++)ribbon(z.r*(.99-.23*i),-.65,1.3,9,'#ae79ef',1);g.translate(158,0);g.rotate(-z.a);oval(0,0,42,23,white,.95);path(white,1,0,-31,10,-44,27,0,12);for(let i of [-1,0,1])oval(i*16,0,4,4,inkBlue)};
  shape('bloodSpike',(b,r)=>{path('#930927',1,0,-17,0,-6,-r,15,0,-6,r);path('#ff5369',1,0,-17,0,-6,-r,15,0);path(white,.8,1,-6,-4,7,-1)});
  S.power={
    slash(r,a,b){atAngle(a+b,()=>{path('#94152b',1,6,0,0,r*.78,0);path(red,.92,0,r*.63,-19,r,-25,r,25,r*.63,19)})},
    pool(z,f,r,q){radial(5,z.t,()=>path(red,.97,0,0,-7,r*q,0,0,7));return true}
  };
  NV.art.drain=(g,z,f)=>ringOf(11,f,i=>{const d=z.r*(1-f);oval(d,0,11,6,red,.96);path('#a10e27',1,2,d,0,d+17,4)});
  NV.art.hammer=(g,z,f)=>{g.rotate(z.a+.9*(1-f));arc(z.r,0,TAU,red,.79,3);path('#9a1435',1,13,-135,0,0,0);path('#8f0d26',.93,0,-45,-78,42,-78,42,78,-45,78);path(red,.92,0,-45,-78,42,-78,28,-52,-45,-47);for(let j of [-1,1])path('#ff7182',1,4,-35,j*48,34,j*48)};
  S.jinwoo={
    slash(r,a,b){ribbon(r*.66,a-.25,b,13,'#853bfd',.95);ribbon(r*.64,a-.25,b,3,frost,1)},
    pet(z){const c=z.art==='igris'?red:z.art==='beru'?'#38dfef':'#8c58fb';oval(0,0,z.r*1.55,z.r*1.24,'#09051f',.87);radial(3,z.t*3,()=>ribbon(z.r*1.69,0,1.7,5,c,1))},
    aura(Q,t){radial(5,t,()=>path('#a783ff',.92,0,23,-12,52,0,23,12,31,0))}
  };
  NV.art.shadowVeil=(g,z,f)=>radial(5,z.t*3,()=>ribbon(45-24*f,0,2,12,'#7443cb',1-f));
  shape('thorn',(b,r)=>{oval(-11,0,4,4,gold,1,1.6);path(gold,1,0,-7,-3,15,0,-7,3);path(white,1,1,-6,-1,11,0)});
  S.yor={slash(r,a,b,w,f){ribbon(r*.85,a,b,6,red,1);for(let i=1;i<=4;i++)atAngle(a+b*i/4,()=>{ctx.translate(r*.78,0);rose(r*.12,f)})}};
  NV.art.heel=(g,z,f)=>{g.rotate(z.a);ribbon(100,-.5,1,14,red,1);path('#141222',1,8,16,0,86,0,85,-13);spark(92,0,17,gold,1-f)};
  shape('zolt',(b,r)=>{path('#ce99ff',1,0,-33,0,0,-r,r,0,0,r);path(white,1,2,-25,0,r,0);oval(-4,0,2,r,'#f5deff',1,1)});
  S.fern={pool(z,f,r){halo(0,0,r,'#9b37ec',.35);wheel(r,z.t*.7,'#e3b2fb',9);wheel(r*.54,-z.t*1.1,white,6);return true}};
  NV.art.manaSeal=(g,z,f)=>{g.rotate(z.a);g.translate(26,0);g.scale(.41,1);wheel(42,z.t*4,'#dcacff',6)};
  NV.art.hideMana=(g,z,f)=>{wheel(64*(1-f),-z.t*4,'#ad94d8',5)};
  NV.art.zoltHit=(g,z,f)=>{arc(40*f,0,TAU,'#edc0ff',1-f,2);spark(0,0,25,white,1-f,z.seed)};


  { // Toji cambia de arma con el clic derecho
    const W = [NV.basic({ t: 'melee', reach: 140, arc: 0.7, c: '#cbd5e1', look: 'cut', combo: 3, finMul: 2, snd: 'sword' }),
      NV.basic({ t: 'melee', reach: 190, arc: 2.2, c: '#94a3b8', look: 'heavy', combo: 4, finMul: 1.6, snd: 'whistle' }),
      NV.basic({ t: 'melee', reach: 85, arc: 1.4, c: '#fca5a5', look: 'punch', combo: 3, finMul: 2.4, snd: 'punch' })];
    def({ id: 'toji', name: 'Toji', role: 'dano', rare: 'legendario', color: '#94a3b8', body: '#111827', hp: 140, speed: 270, melee: true, reach: 140, dmg: 17, rate: 2.7, weapon: 'Lanza Invertida del Cielo',
      desc: 'Sin nada de energía maldita, pero con un cuerpo perfecto. Saca sus armas del gusano que lleva enrollado: lanza, cadena y la Nube Juguetona.',
      atk() { const k = P.nvW || 0; const r = W[k](); if (r && k === 2) P.fireCd *= 0.62; return r; },
      ab: ['Cambiar de arma', 1, 'Sacas otra arma del gusano: Lanza (larga y precisa) → Cadena (barre un arco enorme) → Nube Juguetona (golpes muy rápidos).', () => { P.nvW = ((P.nvW || 0) + 1) % 3; fxAt('inventory',72,.65,'#bf87c1',P.x,P.y,P.nvW); say(['Lanza', 'Cadena', 'Nube Juguetona'][P.nvW], '#e2e8f0', 16); sfx('reload'); }],
      sec: ['Embestida celestial', 7, 'Te lanzas tan rápido que dejas una estela: atraviesas a todos (120) y les rompe la guardia (reciben +25 % 4 s).', () => { dash(300, 120, { weak: 4, kb: 30 }, '#e2e8f0', 36); sfx('dash'); }],
      ult: ['Asesino de hechiceros', 'Saltas de enemigo en enemigo 8 veces sin que te vean: cada golpe hace 110, levanta cascotes y hace temblar el suelo.', () => {
        P.hurtCd = Math.max(P.hurtCd || 0, 2); const used = new Set();
        rep(8, 0.16, () => { const t = near(P.x, P.y, 6, 480).find(e => !used.has(e)) || near(P.x, P.y, 1, 480)[0]; if (!t) return; used.add(t); fxAt('assassin',60,.28,'#fff',t.x,t.y,ang(t)); hopTo(t, 26); hurt(t, 110, { stun: 0.4 }); blast(t.x, t.y, 60, 30, null, '#cbd5e1', true); if (NV.fxOn()) for (let j = 0; j < 4; j++) rkChunk(t.x, t.y, Math.random() * TAU, 160, '#78716c'); game.shake = Math.max(game.shake, 7); sfx('punch'); }); }],
      abEvo: ['Gusano del inventario', 'Al cambiar de arma, la cadena barre alrededor (60).', () => blast(P.x, P.y, 150, 60, { kb: 40 }, '#94a3b8')],
      ultEvo: ['Restricción celestial', 'Después, 6 s con más velocidad y daño.', () => after(1.4, () => { buff(6, true, true); aura(6, 'glow', '#e2e8f0'); })],
      perks: [['tjM', 'Músculos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['tjS', 'Sentidos agudos', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
      leg: ['Hechicero asesino', 'Todo hace un 40 % más.', () => { P.wDmg *= 1.4; }],
      bar() { return [((P.nvW || 0) + 1) / 3, '#cbd5e1', ['Lanza', 'Cadena', 'Nube Juguetona'][P.nvW || 0]]; }, anims: [null, 'charge', 'lunge'] });
  }

  def({ id: 'maki', name: 'Maki', role: 'tanque', rare: 'epico', color: '#16a34a', body: '#1e293b', hp: 150, speed: 252, melee: true, reach: 150, dmg: 16, rate: 2.6, weapon: 'Naginata',
    desc: 'Del clan Zenin, sin energía maldita pero con una fuerza enorme y su naginata. Ve las maldiciones con sus gafas.',
    atk: { t: 'melee', reach: 150, arc: 1.2, c: '#bbf7d0', look: 'cut', combo: 3, finMul: 1.9 },
    ab: ['Guardia de la naginata', 9, 'Giras la naginata delante de ti 1,5 s: las balas que paras se quedan clavadas en ella y al acabar las devuelves todas en un barrido (40 + 12 por bala).', () => {
      P.nvGuard = 1.5; P.nvStuck = 0; guard(1.5); sfx('spin'); }],
    sec: ['Lanzar la naginata', 8, 'La lanzas: atraviesa a todos en línea (100) y vuelve.', () => shot(P.angle, { f: 'jadePole', d: 100, c: '#bbf7d0', sp: 900, r: 8, pierce: 99, life: 0.9, boomer: true, sz: 2 })],
    ult: ['Despertar celestial', 'Tu cuerpo se despierta del todo: 8 s más rápida y fuerte, y cada golpe suelta una onda (40).', () => { P.nvAwake = 8; buff(8, true, true); aura(8, 'glow', '#4ade80'); say('天与呪縛', '#86efac', 22); }],
    abEvo: ['Barrido doble', 'El barrido devuelve las balas dos veces.', () => {}],
    ultEvo: ['Clan Zenin', 'Al despertar, un barrido de 360° (120).', () => blast(P.x, P.y, 170, 120, { kb: 50 }, '#86efac')],
    perks: [['mkG', 'Gafas', '+10 % de crítico.', 2, () => { P.critChance += 0.1; }], ['mkF', 'Fuerza bruta', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Igual que Toji', 'Recibes un 20 % menos de daño y haces un 30 % más.', () => { P.armor += 2; P.wDmg *= 1.3; }],
    tick(dt) {
      if (P.nvAwake > 0) { P.nvAwake -= dt; if (P.recoil > 0.9 && !P._mkW) { P._mkW = 1; blast(P.x + Math.cos(P.angle) * 70, P.y + Math.sin(P.angle) * 70, 70, 40, null, '#4ade80', true); } if (P.recoil < 0.5) P._mkW = 0; }
      if (P.nvGuard > 0) { P.nvGuard -= dt; P.nvStuck += clearShots(P.x + Math.cos(P.angle) * 30, P.y + Math.sin(P.angle) * 30, 95);
        if (P.nvGuard <= 0) { const n = Math.min(12, P.nvStuck); for (let k = 0; k < (P.evoAb ? 2 : 1); k++) after(k * 0.25, () => cone(200, 2.6, 40 + 12 * n, { kb: 40 })); slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: 2.6, range: 200, t: 0, life: 0.3, style: 'nv', nvId:P.c.id, look: 'heavy', col: '#86efac', flip: 1, follow: true }); if (n) say('×' + n, '#bbf7d0'); sfx('sword'); } } },
    air: makiGuard,
    bar() { return P.nvGuard > 0 ? [P.nvGuard / 1.5, '#bbf7d0', 'Balas: ' + (P.nvStuck || 0)] : [1, '#16a34a', 'Naginata']; }, anims: [null, 'power', 'throw'] });

  // ================================================ Kimetsu no Yaiba
  def({ id: 'zenitsu', name: 'Zenitsu', role: 'dano', rare: 'legendario', color: '#fde047', body: '#1f2937', hp: 110, speed: 275, melee: true, reach: 105, dmg: 18, rate: 2.2, weapon: 'Katana del trueno',
    desc: 'Usuario de la Respiración del Trueno. Desenvaina tan rápido que solo se ve un rayo amarillo.',
    atk: { t: 'melee', reach: 105, arc: 0.9, c: '#fde047', look: 'elec', combo: 3, finMul: 2.2, finFx: { stun: 0.3 }, snd: 'zap' },
    ab: ['Primera forma: Rayo', 7, 'Desenvainas y cruzas como un rayo (130): dejas en el suelo un rastro de rayo que electrocuta 2 s (60 por segundo) y suena el trueno.', () => {
      const sx = P.x, sy = P.y, a = P.angle; dash(280, 130, { stun: 0.4 }, '#fde047', 28); const L = Math.hypot(P.x - sx, P.y - sy);
      for (let k = 0; k < 5; k++) zone('field', sx + Math.cos(a) * L * (k + 0.5) / 5, sy + Math.sin(a) * L * (k + 0.5) / 5, 34, 2, { dps: 60, col: '#facc15' });
      bolts.push({ pts: jagged(sx, sy, P.x, P.y, 9), t: 0, life: 0.3 }); game.shake = 8; say('¡雷!', '#fef08a', 22); sfx('zap'); }],
    sec: ['Seis pliegues', 10, 'La Primera forma seis veces seguidas en zigzag hacia los enemigos (70 cada una).', () => { rep(6, 0.13, k => { const t = near(P.x, P.y, 6, 360)[k % 3]; if (t) P.angle = ang(t) + (k % 2 ? 0.4 : -0.4); dash(150, 70, { stun: 0.2 }, '#fde047', 26); }); }],
    ult: ['Séptima forma: Honoikazuchi no Kami', 'La técnica que creó él: un dragón de fuego y rayo que cruza la pantalla en línea (320) y deja el suelo ardiendo.', () => {
      const sx = P.x, sy = P.y; say('火雷神', '#fde047', 28); aura(1.2, 'spark', '#f97316');
      after(0.5, () => { beam(P.angle, 820, 40, 320, { burn: 20, stun: 0.6 }, '#f59e0b', 0.9); dash(420, 0, null, '#fde047'); for (let k = 0; k < 6; k++) zone('field', sx + Math.cos(P.angle) * k * 120, sy + Math.sin(P.angle) * k * 120, 60, 2.5, { dps: 40, col: '#f97316' }); game.shake = 16; sfx('boom'); }); }],
    abEvo: ['Divino', 'El rastro de rayo dura el doble.', () => {}],
    ultEvo: ['Rayo infinito', 'Tras el dragón, 3 rayos caen sobre los más fuertes (100).', () => after(1, () => { for (const e of strong(P.x, P.y, 3, 600)) { bolts.push({ pts: jagged(e.x, e.y - 200, e.x, e.y, 8), t: 0, life: 0.3 }); hurt(e, 100, { stun: 0.5 }); } })],
    perks: [['znD', 'Dormido', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['znM', 'Miedica', '+10 % de velocidad.', 1, () => { P.speed *= 1.1; }]],
    leg: ['Pilar del Trueno', 'La Primera forma se recarga un 40 % antes.', () => { P.abCdMult *= 0.6; }],
    anims: ['charge', 'charge', null] });

  def({ id: 'rengoku', name: 'Rengoku', role: 'tanque', rare: 'legendario', color: '#ef4444', body: '#f8fafc', hp: 160, speed: 245, melee: true, reach: 110, dmg: 18, rate: 2.4, weapon: 'Katana de llama',
    desc: 'El Pilar de la Llama. Su Respiración de la Llama corta con olas de fuego. «¡Enciende tu corazón!»',
    atk: { t: 'melee', reach: 110, arc: 1.7, c: '#fb923c', look: 'fire', combo: 3, finMul: 1.9, fx: { burn: 6, bt: 2 } },
    ab: ['Primera forma: Sol naciente', 8, 'Saltas hacia delante con un tajo de fuego que arde en el suelo (90).', () => { dash(220, 90, { burn: 10 }, '#f97316', 34); zone('field', P.x, P.y, 80, 1.5, { dps: 25, col: '#f97316' }); }],
    sec: ['Cuarta forma: Ola de flamas', 9, 'Un tajo en ola delante de ti que lanza fuego y quema (90).', () => { fxAt('flameTide',240,.36,'#ff9123'); cone(240, 1.6, 90, { burn: 14, kb: 30 }); for (let k = 0; k < 5; k++) shot(P.angle + (k - 2) * 0.25, { f: 'flameFold', d: 25, c: '#fb923c', sp: 600, r: 9, life: 0.5 }); sfx('flame'); }],
    ult: ['Novena forma: Rengoku', 'El golpe que da nombre al Pilar: te lanzas envuelto en un tigre de fuego gigante (220 a todo el camino y quemadura).', () => {
      say('¡Enciende tu corazón!', '#fdba74', 22); aura(1, 'flame', '#ef4444');
      after(0.45, () => { const sx = P.x, sy = P.y; zone('pet', P.x, P.y, 46, 0.7, { art: 'tiger', col: '#f97316', a: P.angle, follow: true }); dash(420, 220, { burn: 18, kb: 50 }, '#f97316', 60); for (let k = 0; k < 5; k++) zone('field', sx + (P.x - sx) * k / 4, sy + (P.y - sy) * k / 4, 70, 2, { dps: 40, col: '#ea580c' }); game.shake = 16; sfx('boom'); }); }],
    abEvo: ['Segunda forma: Sol ascendente', 'Al caer, un tajo hacia arriba en círculo (60).', () => after(0.25, () => blast(P.x, P.y, 120, 60, { burn: 10 }, '#fb923c'))],
    ultEvo: ['Corazón ardiente', 'Después te curas un 25 %.', () => after(0.6, () => H.heal(0.25))],
    perks: [['rgC', 'Respiración total', '+30 de vida.', 2, () => { P.maxHp += 30; heal(30); }], ['rgL', 'Llama', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Pilar de la Llama', 'Recibes un 20 % menos y todo quema más.', () => { P.armor += 2; P.wDmg *= 1.2; }],
    anims: ['lunge', 'power', 'force'] });

  def({ id: 'inosuke', name: 'Inosuke', role: 'dano', rare: 'epico', color: '#64748b', body: '#1e3a8a', hp: 135, speed: 268, melee: true, reach: 92, dmg: 15, rate: 3.4, weapon: 'Dos espadas dentadas',
    desc: 'Criado por jabalíes, con la máscara de jabalí y dos espadas melladas como sierras. Respiración de la Bestia.',
    atk: { t: 'melee', reach: 92, arc: 2, c: '#cbd5e1', look: 'heavy', combo: 2, finMul: 1.7, fx: { burn: 4, bt: 2, bc: '#dc2626' } },
    ab: ['Primer colmillo: Perforar', 7, 'Embistes con las dos espadas por delante (110) y las clavas en el primero (sangrado).', () => { dash(200, 110, { burn: 12, bc: '#dc2626', kb: 30 }, '#94a3b8', 30); say('¡JABALÍ!', '#e2e8f0'); }],
    sec: ['Percepción espacial', 12, 'Sientes a todos los enemigos de alrededor (600): quedan marcados 6 s y reciben un 25 % más.', () => { for (const e of foes(P.x, P.y, 600)) status(e, { mark: 6, weak: 6 }); NV.zone('field', P.x, P.y, 600, 0.6, { col: '#94a3b8' }); sfx('howl'); }],
    ult: ['Décimo colmillo · Colmillos giratorios', 'Tus dos hojas giran durante 4 s a tu alrededor. Aumenta tu velocidad y causas 120 de daño por segundo en un radio de 120.', () => { zone('vortex', P.x, P.y, 120, 4, { follow: true, dps: 120, col: '#94a3b8' }); buff(4, false, true); say('¡CUCHILLADA LOCA!', '#e2e8f0', 20); sfx('spin'); }],
    abEvo: ['Segundo colmillo', 'Cortas también en cruz al llegar (60).', () => after(0.15, () => cone(110, TAU, 60))],
    ultEvo: ['Rey de la montaña', 'El torbellino te cura 6 por segundo.', () => zone('field', P.x, P.y, 60, 4, { follow: true, heal: 6, col: '#64748b' })],
    perks: [['inJ', 'Cabeza dura', '+1 de armadura.', 2, () => { P.armor += 1; }], ['inS', 'Salvaje', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }]],
    leg: ['Señor de la montaña', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['lunge', 'roar', 'roar'] });

  def({ id: 'nezuko', name: 'Nezuko', role: 'apoyo', rare: 'epico', color: '#f9a8d4', body: '#7c2d12', hp: 140, speed: 260, melee: true, reach: 85, dmg: 15, rate: 3, weapon: 'Patadas',
    desc: 'La hermana de Tanjiro, convertida en demonio. Ataca a patadas, lleva el bambú en la boca y quema con su sangre rosa.',
    atk: { t: 'melee', reach: 85, arc: 1.4, c: '#f9a8d4', look: 'kick', combo: 3, finMul: 2, snd: 'kick' },
    ab: ['Sangre explosiva', 9, 'Tu sangre arde en llamas rosas alrededor: 90 a los enemigos y quemadura (tus aliados no se queman).', () => { fxAt('bloodBloom',170,.56,'#ff5096'); blast(P.x, P.y, 170, 90, { burn: 14, bc: '#ec4899' }, '#f472b6'); sfx('flame'); }],
    sec: ['Encoger', 10, 'Te haces pequeña 2 s: no te tocan, vas más rápida y te curas un 10 %.', () => { fxAt('shrink',68,2,'#ff99ba').follow=true; P.nvSmall = 2; P.hurtCd = Math.max(P.hurtCd || 0, 2); buff(2, false, true); H.heal(0.1); sfx('pickup'); }],
    ult: ['Forma despertada', 'Despiertas el demonio 8 s: crecen los cuernos, cada patada quema y cada 1 s sueltas fuego rosa (40) que cura a tus aliados (8).', () => {
      aura(8, 'flame', '#ec4899'); buff(8, true); zone('field', P.x, P.y, 160, 8, { follow: true, pulse: 1, pr: 160, pd: 40, pfx: { burn: 8, bc: '#ec4899' }, heal: 8, col: '#f472b6' }); say('¡Mmmh!', '#f9a8d4', 22); }],
    abEvo: ['Llama que cura', 'La sangre explosiva te cura 12.', () => cure(12, 200)],
    ultEvo: ['Sol', 'Al acabar, una explosión rosa gigante (150).', () => after(8, () => blast(P.x, P.y, 220, 150, { burn: 16 }, '#f472b6'))],
    perks: [['nzB', 'Bambú', '+30 de vida.', 2, () => { P.maxHp += 30; heal(30); }], ['nzP', 'Patada de demonio', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Conquistó el sol', 'Te regeneras 3 de vida por segundo.', () => { P.regen += 3; }],
    tick(dt) { if (P.nvSmall > 0) P.nvSmall -= dt; }, anims: ['power', 'roar', null] });

  // ================================================ Otros animes
  const TD = [NV.basic({ t: 'shot', o: { f: 'halfIce', c: '#7dd3fc', sp: 820, r: 6, fx: { slow: 1.2 } }, alt: true, snd: 'zap', combo: 2, finMul: 1 }), NV.basic({ t: 'shot', o: { f: 'halfHeat', c: '#f97316', sp: 760, r: 7, fx: { burn: 8 } }, alt: true, snd: 'flame', combo: 2, finMul: 1 })];
  def({ id: 'todoroki', name: 'Todoroki', role: 'dano', rare: 'epico', color: '#dc2626', body: '#1e3a8a', hp: 125, speed: 245, dmg: 13, rate: 3, weapon: 'Hielo y fuego',
    desc: 'Mitad hielo, mitad fuego: dispara con la mano derecha hielo que frena y con la izquierda fuego que quema.',
    atk() { return TD[(P.nvN || 0) % 2](); },
    ab: ['Glaciar', 9, 'Pisas el suelo con el pie derecho y una ola de hielo enorme congela todo lo de delante 2 s (80).', () => { lineHit(P.x, P.y, P.angle, 380, 60, 80, { freeze: 2 }); zone('beam', P.x, P.y, 34, 1.2, { a: P.angle, len: 380, col: '#bae6fd' }); sfx('frost'); }],
    sec: ['Llamarada', 9, 'Fuego de la mano izquierda en cono (95 y quemadura fuerte).', () => { cone(250, 1.1, 95, { burn: 20 }); zone('field', P.x + Math.cos(P.angle) * 130, P.y + Math.sin(P.angle) * 130, 110, 0.8, { col: '#f97316' }); sfx('flame'); }],
    ult: ['Onda térmica de congelación instantánea', 'Congelas a los enemigos cercanos durante 2 s. Tras 1,2 s liberas una onda de fuego de 240 de daño y quemadura en un radio de 280.', () => {
      for (const e of foes(P.x, P.y, 280)) status(e, { freeze: 2 }); zone('field', P.x, P.y, 280, 1.2, { col: '#bae6fd', sym: '❄' }); say('半冷半燃', '#fca5a5', 22);
      after(1.2, () => { fxAt('thermal',280,.53,'#ff8736'); blast(P.x, P.y, 280, 240, { burn: 16 }, '#f97316'); game.shake = 14; }); }],
    abEvo: ['Muro de hielo', 'Al final del glaciar se queda un muro que para balas.', () => zone('dome', P.x + Math.cos(P.angle) * 200, P.y + Math.sin(P.angle) * 200, 70, 4, { eat: 1, col: '#bae6fd' })],
    ultEvo: ['Puño ardiente', 'El fuego quema durante más tiempo.', () => {}],
    perks: [['tdI', 'Mano derecha', 'El hielo frena más.', 1, () => { P.wDmg *= 1.08; }], ['tdF', 'Mano izquierda', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Héroe número uno', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['stomp', 'power', 'cast'] });

  def({ id: 'allmight', name: 'All Might', role: 'tanque', rare: 'legendario', color: '#facc15', body: '#1d4ed8', hp: 190, speed: 240, melee: true, reach: 95, dmg: 22, rate: 2.2, weapon: 'Puños',
    desc: 'El Símbolo de la Paz: cada puñetazo levanta un viento enorme. «¡Ya estoy aquí!»',
    atk: { t: 'melee', reach: 95, arc: 1.3, c: '#fde68a', look: 'punch', combo: 3, finMul: 2, finFx: { kb: 60 }, snd: 'punch' },
    ab: ['Texas Smash', 7, 'Un puñetazo al aire que lanza una onda de viento enorme hacia delante (120, empuja mucho).', () => { shot(P.angle, { f: 'texas', d: 120, c: '#e0f2fe', sp: 900, r: 22, pierce: 99, life: 0.6, kb: 70 }); say('TEXAS SMASH!', '#fde68a', 20); sfx('punch'); }],
    sec: ['Detroit Smash', 9, 'Un puñetazo de arriba abajo delante de ti: 160 y aturde a los que pilla.', () => { fxAt('detroit',140,.35,'#faca31'); cone(140, 1.4, 160, { stun: 0.8, kb: 80 }); blast(P.x + Math.cos(P.angle) * 90, P.y + Math.sin(P.angle) * 90, 90, 0, null, '#fde68a'); sfx('punch'); }],
    ult: ['United States of Smash', 'Saltas muy alto y caes con un puñetazo que lo arrasa todo (350 en 260 de radio).', () => {
      P.hurtCd = Math.max(P.hurtCd || 0, 1.2); say('UNITED STATES OF SMASH!', '#fde68a', 20); const p = aim(300); zone('mark', p.x, p.y, 260, 0.9, { col: '#facc15' });
      after(0.9, () => { P.x = p.x; P.y = p.y; pushOutWalls(P); blast(P.x, P.y, 260, 350, { kb: 90, stun: 1 }, '#facc15'); game.shake = 20; game.flash = 0.4; sfx('boom'); }); }],
    abEvo: ['Carolina Smash', 'Un tajo en cruz con los brazos (60 en área).', () => cone(130, 2.4, 60)],
    ultEvo: ['One For All', 'Después, 6 s de aura y más daño.', () => after(1, () => { aura(6, 'spark', '#facc15'); buff(6, true); })],
    perks: [['amS', 'Sonrisa', '+40 de vida.', 2, () => { P.maxHp += 40; heal(40); }], ['amP', 'Plus Ultra', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Símbolo de la Paz', 'Recibes un 25 % menos de daño.', () => { P.armor += 3; }],
    anims: ['punch', 'stomp', 'punch'] });

  def({ id: 'ichigo', name: 'Ichigo', role: 'dano', rare: 'legendario', color: '#fb923c', body: '#111827', hp: 140, speed: 250, melee: true, reach: 115, dmg: 20, rate: 2.1, weapon: 'Zangetsu',
    desc: 'Shinigami sustituto con la espada gigante Zangetsu. En la ulti se le pone la máscara de hollow.',
    atk: { t: 'melee', reach: 115, arc: 1.8, c: '#e5e7eb', look: 'heavy', combo: 3, finMul: 1.8 },
    ab: ['Getsuga Tensho', 7, 'Lanzas una media luna de energía azul enorme que atraviesa todo (120).', () => { shot(P.angle, { f: 'getsuga', d: 120, c: '#60a5fa', sp: 820, r: 18, pierce: 99, life: 0.8 }); say('月牙天衝', '#bfdbfe', 22); sfx('sword'); }],
    sec: ['Shunpo', 5, 'Paso instantáneo: desapareces y apareces donde apuntas.', () => { const x=P.x,y=P.y; blink(260, '#111827'); fxAt('shunpo',Math.hypot(P.x-x,P.y-y),.32,'#eee',x,y,Math.atan2(P.y-y,P.x-x)); }],
    ult: ['Máscara de hollow', 'Te pones la máscara 8 s: más daño y velocidad, y el Getsuga sale negro y rojo cada 1 s hacia el enemigo más cercano (100).', () => {
      P.nvHollow = 8; aura(8, 'spark', '#dc2626'); buff(8, true, true); say('¡BANKAI!', '#fca5a5', 24);
      rep(8, 1, () => { const t = near(P.x, P.y, 1, 600)[0]; shot(t ? ang(t) : P.angle, { f: 'getsuga', d: 100, c: '#111827', c2: '#ef4444', sp: 860, r: 18, pierce: 99, life: 0.8 }); sfx('sword'); }); }],
    abEvo: ['Getsuga doble', 'Sale un segundo Getsuga cruzado.', () => after(0.12, () => shot(P.angle, { f: 'getsuga', d: 70, c: '#93c5fd', sp: 780, r: 14, pierce: 99, life: 0.8 }))],
    ultEvo: ['Mugetsu', 'Al acabar, un último tajo negro que lo cubre todo delante (260).', () => after(8, () => beam(P.angle, 700, 60, 260, null, '#111827', 0.9))],
    perks: [['icZ', 'Zangetsu', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['icS', 'Shinigami', 'Shunpo se recarga antes.', 1, () => { P.cdMult *= 0.85; }]],
    leg: ['Bankai', 'Todo hace un 35 % más y el Getsuga se recarga antes.', () => { P.wDmg *= 1.35; P.abCdMult *= 0.75; }],
    tick(dt) { if (P.nvHollow > 0) P.nvHollow -= dt; }, anims: ['force', 'roar', 'vanish'] });

  def({ id: 'levi', name: 'Levi', role: 'dano', rare: 'legendario', color: '#e5e7eb', body: '#78350f', hp: 115, speed: 285, melee: true, reach: 88, dmg: 13, rate: 4, weapon: 'Dos espadas',
    desc: 'El soldado más fuerte de la humanidad. Gira por el aire con el equipo de maniobras y corta con dos espadas al revés.',
    atk: { t: 'melee', reach: 88, arc: 1.6, c: '#f1f5f9', look: 'cut', combo: 4, finMul: 1.8 },
    ab: ['Maniobra tridimensional', 6, 'Disparas los ganchos donde apuntas, vuelas hasta allí girando y cortas a todo lo del camino (90).', () => { const p = aim(320); P.angle = Math.atan2(p.y - P.y, p.x - P.x); zone('beam', P.x, P.y, 2, 0.3, { a: P.angle, len: Math.hypot(p.x - P.x, p.y - P.y), col: '#cbd5e1' }); dash(320, 90, { kb: 20 }, '#e5e7eb', 34); sfx('whistle'); }],
    sec: ['Torbellino', 9, 'Giras como una peonza con las espadas: 1,5 s cortando a todo lo de alrededor (140 por segundo).', () => zone('vortex', P.x, P.y, 95, 1.5, { follow: true, dps: 140, col: '#e5e7eb' })],
    ult: ['El más fuerte de la humanidad', 'Saltas de enemigo en enemigo 10 veces cortando (80 cada uno) tan rápido que no te tocan.', () => {
      P.hurtCd = Math.max(P.hurtCd || 0, 1.8); say('人類最強', '#f1f5f9', 24);
      rep(10, 0.13, () => { const t = near(P.x, P.y, 4, 480)[Math.floor(Math.random() * 3)]; if (!t) return; hopTo(t, 22); hurt(t, 80); slashes.push({ x: t.x, y: t.y, ang: Math.random() * TAU, arc: 2, range: 50, t: 0, life: 0.2, style: 'nv', nvId:P.c.id, look: 'cut', col: '#fff', flip: 1 }); sfx('sword'); }); }],
    abEvo: ['Gas extra', 'Puedes engancharte dos veces seguidas.', () => after(0.4, () => { P.abCd = Math.min(P.abCd, 0.5); })],
    ultEvo: ['Ackerman', 'Cada corte de la ulti hace un 30 % más.', () => { buff(2, true); }],
    perks: [['lvT', 'Té negro', '+10 % de velocidad.', 1, () => { P.speed *= 1.1; }], ['lvL', 'Limpieza', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Capitán', 'Las espadas cortan un 30 % más y el gancho se recarga antes.', () => { P.wDmg *= 1.3; P.abCdMult *= 0.75; }],
    anims: [null, 'charge', null] });

  def({ id: 'mikasa', name: 'Mikasa', role: 'dano', rare: 'epico', color: '#b91c1c', body: '#78350f', hp: 125, speed: 270, melee: true, reach: 90, dmg: 14, rate: 3.4, weapon: 'Espadas y lanzas relámpago',
    desc: 'Ackerman con la bufanda roja. Corta con dos espadas y lleva las lanzas relámpago que explotan.',
    atk: { t: 'melee', reach: 90, arc: 1.6, c: '#fecaca', look: 'cut', combo: 3, finMul: 1.9 },
    ab: ['Lanza relámpago', 7, 'Lanzas una lanza explosiva que se clava en el primero y explota 0,5 s después (130 en área).', () => { shot(P.angle, { f: 'thunderSpear', d: 40, c: '#fbbf24', sp: 1000, r: 6, life: 0.8, z: (b, e) => { const x = e.x, y = e.y; zone('mark', x, y, 90, 0.55, { boomAt: 0.5, boomR: 100, boomD: 130, col: '#f59e0b' }); } }); sfx('throw'); }],
    sec: ['Corte en espiral', 8, 'Giras sobre ti misma con los ganchos y cortas en círculo (100).', () => { cone(130, TAU, 100, { kb: 30 }); slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: TAU, range: 130, t: 0, life: 0.3, style: 'nv', nvId:P.c.id, look: 'cut', col: '#fecaca', flip: 1, follow: true }); sfx('spin'); }],
    ult: ['Lluvia de lanzas', 'Lanzas las 6 lanzas relámpago a los enemigos más fuertes: explotan una detrás de otra (160 cada una).', () => { const L = strong(P.x, P.y, 6, 600); L.forEach((e, i) => zone('mark', e.x, e.y, 100, 0.5 + i * 0.15, { boomAt: 0.48 + i * 0.15, boomR: 110, boomD: 160, col: '#f59e0b' })); say('¡Por la humanidad!', '#fecaca'); }],
    abEvo: ['Doble lanza', 'Lanzas otra lanza un poco abierta.', () => shot(P.angle + 0.2, { f: 'thunderSpear', d: 40, c: '#fbbf24', sp: 1000, r: 6, life: 0.8, boom: 90, bd: 90 })],
    ultEvo: ['Bufanda', 'Después te curas un 20 %.', () => H.heal(0.2)],
    perks: [['mkB', 'Bufanda roja', '+25 de vida.', 2, () => { P.maxHp += 25; heal(25); }], ['mkA', 'Ackerman', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Guardiana', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['throw', 'call', 'spin'] });

  def({ id: 'saitama', name: 'Saitama', role: 'tanque', rare: 'legendario', color: '#facc15', body: '#facc15', hp: 200, speed: 240, melee: true, reach: 85, dmg: 26, rate: 1.6, weapon: 'Puñetazo normal',
    desc: 'Héroe por diversión, calvo de tanto entrenar. Derrota a todo de un puñetazo... y se aburre.',
    atk: { t: 'melee', reach: 85, arc: 1.2, c: '#fef9c3', look: 'punch', combo: 5, finMul: 3, finFx: { kb: 90 }, snd: 'punch' },
    ab: ['Puñetazos normales consecutivos', 8, 'Una lluvia de puñetazos delante de ti 1,2 s (12 golpes de 22).', () => { rep(12, 0.1, () => { cone(110, 1.3, 22, { kb: 8 }); slashes.push({ x: P.x, y: P.y, ang: P.angle + rand(-0.5, 0.5), arc: 0.5, range: 100, t: 0, life: 0.12, style: 'nv', nvId:P.c.id, look: 'punch', col: '#fef9c3', flip: 1, follow: true }); }); sfx('punch'); }],
    sec: ['Salto normal', 9, 'Das un salto normal (para ti) y caes donde apuntas (90, empuja).', () => { const p = aim(320); fxAt('landing',140,.59,'#ffdf98',p.x,p.y); P.hurtCd = Math.max(P.hurtCd || 0, 0.6); after(0.45, () => { P.x = p.x; P.y = p.y; pushOutWalls(P); blast(P.x, P.y, 140, 90, { kb: 60 }, '#fef9c3'); }); }],
    ult: ['Puñetazo serio', 'Por una vez te pones serio: un puñetazo que parte el mapa en línea (600 a todo lo que no sea un jefe, 350 a los jefes).', () => {
      say('Puñetazo serio.', '#fff', 26); after(0.6, () => { const a = P.angle, L = 1100; for (const e of foes(P.x, P.y, L)) { const ex = e.x - P.x, ey = e.y - P.y, al = ex * Math.cos(a) + ey * Math.sin(a); if (al < -20 || Math.abs(ex * Math.sin(a) - ey * Math.cos(a)) > 120 + e.r) continue; hurt(e, e.type === 'jefe' ? 350 : 600, { kb: 120 }); }
        zone('beam', P.x, P.y, 90, 1.2, { a, len: L, col: '#fef9c3' }); game.shake = 25; game.flash = 0.6; sfx('boom'); }); }],
    abEvo: ['Rebajas', 'Al acabar los puñetazos, ¡te acuerdas de las rebajas! +velocidad 3 s.', () => buff(3, false, true)],
    ultEvo: ['OK', 'El puñetazo deja una onda en círculo (150).', () => after(0.7, () => blast(P.x, P.y, 240, 150, { kb: 80 }, '#fef9c3'))],
    perks: [['stE', '100 flexiones', '+40 de vida.', 2, () => { P.maxHp += 40; heal(40); }], ['stA', 'Aburrimiento', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Calvo con capa', 'Recibes un 30 % menos de daño.', () => { P.armor += 4; }],
    anims: [null, 'power', 'stomp'] });

  def({ id: 'genos', name: 'Genos', role: 'dano', rare: 'epico', color: '#fb923c', body: '#374151', hp: 125, speed: 250, dmg: 14, rate: 3, weapon: 'Cañones incendiarios',
    desc: 'El cíborg discípulo de Saitama. Dispara fuego por las palmas y sale disparado con los propulsores.',
    atk: { t: 'shot', o: { f: 'coreShot', c: '#fb923c', sp: 800, r: 7, fx: { burn: 6, bt: 2 } }, alt: true, snd: 'flame' },
    ab: ['Cañón incinerador', 9, 'Juntas las palmas y sueltas un chorro de fuego enorme (110 y quemadura).', () => { beam(P.angle, 520, 22, 110, { burn: 14 }, '#f97316', 0.6); sfx('flame'); }],
    sec: ['Propulsión', 7, 'Los propulsores te lanzan hacia delante y explotas al llegar (80).', () => { dash(260, 0, null, '#f97316'); blast(P.x, P.y, 110, 80, { burn: 10 }, '#fb923c'); }],
    ult: ['Puñetazos de ametralladora', 'Encadenas 16 golpes de 35 de daño en cono con quemadura. Cada golpe dispara un proyectil de 20.', () => { rep(16, 0.15, k => { fxAt('pistons',180,.17,'#ff8627'); cone(180, 0.9, 35, { burn: 6 }); shot(P.angle + rand(-0.3, 0.3), { f: 'coreShot', d: 20, c: '#fdba74', sp: 900, r: 6, life: 0.4 }); }); say('Machine Gun Blows', '#fed7aa', 18); }],
    abEvo: ['Sobrecalentado', 'El chorro deja el suelo en llamas.', () => zone('field', P.x + Math.cos(P.angle) * 240, P.y + Math.sin(P.angle) * 240, 120, 2.5, { dps: 40, col: '#ea580c' })],
    ultEvo: ['Núcleo al máximo', 'Al final, autodestrucción controlada (180 alrededor).', () => after(2.5, () => blast(P.x, P.y, 200, 180, { burn: 16 }, '#f97316'))],
    perks: [['gnA', 'Piezas nuevas', '+1 de armadura.', 2, () => { P.armor += 1; }], ['gnN', 'Núcleo', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Cíborg demonio', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['force', 'punch', null] });

  def({ id: 'gon', name: 'Gon', role: 'dano', rare: 'epico', color: '#16a34a', body: '#16a34a', hp: 135, speed: 260, melee: true, reach: 120, dmg: 15, rate: 2.8, weapon: 'Caña de pescar',
    desc: 'Cazador con su caña de pescar y su técnica Piedra, papel, tijera: cada ataque especial es una jugada distinta.',
    atk: { t: 'melee', reach: 120, arc: 1, c: '#bbf7d0', look: 'cut', combo: 3, finMul: 1.8, finFx: { pull: null } },
    ab: ['Jajanken', 7, 'Alternas Papel (30 al impactar y 110 en área), Tijera (120 y atraviesa) y Piedra (170, empuja y aturde 0,5 s).', () => {
      const k = P.nvJ = ((P.nvJ || 0) + 1) % 3; say(['¡Piedra!', '¡Papel!', '¡Tijera!'][k], '#bbf7d0');
      if (k === 0) { fxAt('rockNen',120,.32,'#ffc812'); cone(120, 1, 170, { kb: 70, stun: 0.5 }); blast(P.x + Math.cos(P.angle) * 70, P.y + Math.sin(P.angle) * 70, 70, 0, null, '#fde047'); }
      else if (k === 1) shot(P.angle, { f: 'nenPaper', d: 30, c: '#fde047', sp: 650, r: 12, boom: 110, bd: 110 });
      else shot(P.angle, { f: 'nenScissors', d: 120, c: '#86efac', sp: 900, r: 12, pierce: 99, life: 0.6 }); sfx('punch'); }],
    sec: ['Caña', 8, 'Lanzas el anzuelo al enemigo más fuerte de delante y lo traes hasta ti (50, aturde 1 s).', () => { const t = strong(P.x + Math.cos(P.angle) * 200, P.y + Math.sin(P.angle) * 200, 1, 220)[0]; if (!t) return; zone('beam', P.x, P.y, 2, 0.3, { a: ang(t), len: Math.sqrt(d2(P.x, P.y, t.x, t.y)), col: '#e5e7eb' }); hurt(t, 50, { stun: 1, pull: { x: P.x, y: P.y, f: 0.8 } }); sfx('whistle'); }],
    ult: ['Gon adulto', 'Das todo tu nen y creces de golpe 8 s: muchísimo más daño, aura enorme y al acabar un último «¡Piedra!» gigante (400).', () => {
      P.nvAdult = 8; aura(8, 'spark', '#fde047'); buff(8, true, true); say('¡JAJANKEN!', '#fde047', 24);
      after(7.5, () => { fxAt('rockNen',220,.55,'#ffc812'); cone(220, 1.3, 400, { kb: 120, stun: 1 }); blast(P.x + Math.cos(P.angle) * 120, P.y + Math.sin(P.angle) * 120, 160, 100, null, '#fde047'); game.shake = 20; }); }],
    abEvo: ['Jugada doble', 'Cada jugada sale dos veces.', () => {}],
    ultEvo: ['Promesa', 'El aura te cura 5 por segundo.', () => zone('field', P.x, P.y, 60, 8, { follow: true, heal: 5, col: '#fde047' })],
    perks: [['gnR', 'Isla Ballena', '+30 de vida.', 2, () => { P.maxHp += 30; heal(30); }], ['gnZ', 'Refuerzo', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Cazador', 'Las jugadas hacen un 40 % más.', () => { P.wDmg *= 1.4; }],
    tick(dt) { if (P.nvAdult > 0) P.nvAdult -= dt; }, anims: ['punch', 'roar', 'throw'] });

  def({ id: 'killua', name: 'Killua', role: 'dano', rare: 'legendario', color: '#e2e8f0', body: '#6d28d9', hp: 115, speed: 290, melee: true, reach: 80, dmg: 13, rate: 4.2, weapon: 'Garras y rayo',
    desc: 'Asesino de la familia Zoldyck. Uñas como garras, yoyós de acero y su nen convertido en rayo.',
    atk: { t: 'melee', reach: 80, arc: 1.4, c: '#93c5fd', look: 'elec', combo: 3, finMul: 1.8, finFx: { stun: 0.2 } },
    ab: ['Narukami', 7, 'Un rayo sale de tus manos y salta entre 6 enemigos (70 cada uno, aturde).', () => { let x = P.x, y = P.y; const used = new Set(); for (let k = 0; k < 6; k++) { const t = nearestEnemy(x, y, 300, [...used]); if (!t) break; used.add(t); fxAt('narukami',Math.hypot(t.x-x,t.y-y),.32,'#87dfff',x,y,Math.atan2(t.y-y,t.x-x)); bolts.push({ pts: jagged(x, y, t.x, t.y, 6), t: 0, life: 0.3 }); hurt(t, 70, { stun: 0.5 }); x = t.x; y = t.y; } sfx('zap'); }],
    sec: ['Yoyós', 8, 'Lanzas dos yoyós de acero que vuelven (60 cada pasada).', () => { shot(P.angle - 0.25, { f: 'yoYo', d: 60, c: '#cbd5e1', sp: 700, r: 8, pierce: 99, life: 1, boomer: true }); shot(P.angle + 0.25, { f: 'yoYo', d: 60, c: '#cbd5e1', sp: 700, r: 8, pierce: 99, life: 1, boomer: true }); sfx('throw'); }],
    ult: ['Godspeed', 'Kanmuru: 8 s a la velocidad del rayo. Cada 0,4 s saltas al enemigo más cercano con un rayo (60).', () => {
      aura(8, 'spark', '#93c5fd'); buff(8, false, true, true); say('神速', '#bfdbfe', 24);
      rep(20, 0.4, () => { const t = near(P.x, P.y, 1, 300)[0]; if (!t) return; const sx = P.x, sy = P.y; hopTo(t, 20); bolts.push({ pts: jagged(sx, sy, P.x, P.y, 6), t: 0, life: 0.25 }); hurt(t, 60, { stun: 0.3 }); }); }],
    abEvo: ['Rayo más largo', 'El rayo salta a 3 enemigos más.', () => { for (const t of near(P.x, P.y, 3, 400)) hurt(t, 40, { stun: 0.3 }); }],
    ultEvo: ['Voltaje', 'Los saltos del Godspeed sueltan una descarga alrededor (30).', () => {}],
    perks: [['klZ', 'Zoldyck', '+10 % de crítico.', 2, () => { P.critChance += 0.1; }], ['klC', 'Chocolate', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Asesino de élite', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['cast', 'charge', 'throw'] });

  def({ id: 'giorno', name: 'Giorno', role: 'apoyo', rare: 'legendario', color: '#f472b6', body: '#ec4899', hp: 125, speed: 250, melee: true, reach: 90, dmg: 14, rate: 3.6, weapon: 'Gold Experience',
    desc: 'Gangstar con un sueño. Su stand Gold Experience da vida a las cosas y pega con «¡MUDA MUDA!».',
    atk: { t: 'melee', reach: 90, arc: 1.3, c: '#fde047', look: 'punch', combo: 5, finMul: 2, snd: 'punch' },
    ab: ['Dar vida', 9, 'Golpeas el suelo y nacen enredaderas donde apuntas: atrapan 2 s a los que están dentro (60) y te curan.', () => { const p = aim(300); zone('field', p.x, p.y, 110, 2.2, { slow: 2, dps: 30, col: '#22c55e', sym: '🌿' }); for (const e of foes(p.x, p.y, 110)) hurt(e, 60); cure(12, 200); sfx('magic'); }],
    sec: ['Mariquitas', 8, 'El broche lanza 6 mariquitas que persiguen a los enemigos (40) y curan al que está cerca.', () => { for (let k = 0; k < 6; k++) shot(P.angle + (k - 2.5) * 0.3, { f: 'ladybug', d: 40, c: '#ef4444', sp: 520, homing: 5, life: 1.4 }); cure(8, 200); }],
    ult: ['Gold Experience Requiem', 'Vuelves todo a cero 4 s: los enemigos cercanos se quedan atrapados en el bucle (quietos) y les cae una ráfaga de MUDA (24 golpes de 30).', () => {
      zone('sigil', P.x, P.y, 260, 4, { slow: 2, col: '#facc15', sym: '✦' }); say('ゴールド・E・レクイエム', '#fde047', 20);
      rep(24, 0.16, () => { const t = foes(P.x, P.y, 260)[Math.floor(Math.random() * 6)]; if (t) { hurt(t, 30); pop(t.x, t.y, 'MUDA', '#fde047', 14); } }); }],
    abEvo: ['Ranas', 'Una de las enredaderas es una rana que devuelve el daño (aturde 1 s).', () => { const p = aim(300); for (const e of foes(p.x, p.y, 110)) stun(e, 1); }],
    ultEvo: ['Volver a cero', 'Mientras dura, nadie te hace daño.', () => { P.hurtCd = Math.max(P.hurtCd || 0, 4); }],
    perks: [['gdM', 'MUDA', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }], ['gdV', 'Vida', 'Te regeneras 1 por segundo.', 2, () => { P.regen += 1; }]],
    leg: ['Jefe de Passione', 'Todo hace un 30 % más y te regeneras 2 por segundo.', () => { P.wDmg *= 1.3; P.regen += 2; }],
    rotulo: ['jojo', null, 'ゴールド・エクスペリエンス'], anims: ['punch', 'power', 'throw'] });

  def({ id: 'joseph', name: 'Joseph Joestar', role: 'apoyo', rare: 'epico', color: '#fbbf24', body: '#1e40af', hp: 130, speed: 255, dmg: 14, rate: 2.6, weapon: 'Clackers',
    desc: 'El Joestar más tramposo: clackers cargados de Hamon y «¡Tu siguiente frase será...!».',
    atk: { t: 'shot', o: { f: 'clacker', c: '#fbbf24', c2: '#fff7ed', sp: 650, r: 8, pierce: 3, boomer: true, life: 0.9 }, snd: 'throw' },
    ab: ['Overdrive de Hamon', 8, 'Un golpe de Hamon del sol: 110 al de delante y la onda amarilla salta a los de alrededor (50).', () => { fxAt('hamon',110,.36,'#ffde47'); const h = cone(110, 1.2, 110, { stun: 0.4 }); for (const e of h) blast(e.x, e.y, 80, 50, null, '#fbbf24', true); say('¡Overdrive!', '#fde68a'); sfx('zap'); }],
    sec: ['Tu siguiente frase será...', 12, '«¡...esto no puede estar pasando!»: los enemigos de delante se quedan pasmados 2 s y reciben un 25 % más.', () => { fxAt('predict',320,.65,'#bd8af0'); cone(320, 1.3, 10, { stun: 2, weak: 4 }); say('¡Tu siguiente frase será...!', '#fde68a', 16); }],
    ult: ['Descarga de clackers', 'Haces girar las bolas cargadas de Hamon en ocho puntos a tu alrededor. Cada impacto inflige 120 de daño. Curas 30 de vida en un radio de 300.', () => { for (let k = 0; k < 8; k++) { const a = k * TAU / 8, x = P.x + Math.cos(a) * 160, y = P.y + Math.sin(a) * 160; zone('mark', x, y, 70, 0.6 + k * 0.08, { boomAt: 0.58 + k * 0.08, boomR: 80, boomD: 120, col: '#fde047' }); } cure(30, 300); say('ゴゴゴゴ', '#fde68a', 22); }],
    abEvo: ['Clackers volantes', 'El golpe lanza también los clackers (2 de 40).', () => { shot(P.angle - 0.3, { f: 'clacker', d: 40, c: '#fbbf24', sp: 650, r: 8, boomer: true, pierce: 3 }); shot(P.angle + 0.3, { f: 'clacker', d: 40, c: '#fbbf24', sp: 650, r: 8, boomer: true, pierce: 3 }); }],
    ultEvo: ['¡Huir!', 'Después, 3 s más rápido y sin que te toquen.', () => { buff(3, false, true); P.hurtCd = Math.max(P.hurtCd || 0, 3); }],
    perks: [['jjH', 'Hamon', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jjT', 'Trampas', '+10 % de crítico.', 2, () => { P.critChance += 0.1; }]],
    leg: ['Joestar', 'Los clackers atraviesan a 2 más y haces un 30 % más.', () => { P.pierce += 2; P.wDmg *= 1.3; }],
    rotulo: ['jojo', null, 'ハーミット・パープル'], anims: ['punch', 'power', 'roar'] });

  def({ id: 'power', name: 'Power', role: 'dano', rare: 'epico', color: '#dc2626', body: '#f8fafc', hp: 130, speed: 255, melee: true, reach: 105, dmg: 18, rate: 2.4, weapon: 'Martillo de sangre',
    desc: 'La Demonio de la Sangre, con dos cuernos rojos. Hace martillos y lanzas con su propia sangre. ¡Soy la mejor!',
    atk: { t: 'melee', reach: 105, arc: 1.6, c: '#ef4444', look: 'heavy', combo: 3, finMul: 1.9, snd: 'punch' },
    ab: ['Lanza de sangre', 7, 'Lanzas una lanza de sangre que lo atraviesa todo (110 y sangrado).', () => { shot(P.angle, { f: 'bloodSpike', d: 110, c: '#dc2626', c2: '#fecaca', sp: 1000, r: 7, pierce: 99, life: 0.8, sz: 2, fx: { burn: 10, bc: '#dc2626' } }); say('¡Toma!', '#fecaca'); sfx('throw'); }],
    sec: ['Chupar sangre', 9, 'Absorbes la sangre de los enemigos cercanos: les quitas 50 y te curas una parte.', () => { fxAt('drain',160,.59,'#de1933'); blast(P.x, P.y, 160, 50, { leech: 0.3 }, '#991b1b'); }],
    ult: ['Martillo gigante', 'Un martillo de sangre gigante cae delante de ti (280) y del suelo salen púas de sangre (70).', () => { const p = { x: P.x + Math.cos(P.angle) * 120, y: P.y + Math.sin(P.angle) * 120 }; say('¡SOY LA MEJOR!', '#fca5a5', 22);
      fxAt('hammer',180,.52,'#ba1731',p.x,p.y); after(0.4, () => { blast(p.x, p.y, 180, 280, { kb: 60, stun: 0.8 }, '#dc2626'); for (let k = 0; k < 8; k++) { const a = k * TAU / 8; zone('mark', p.x + Math.cos(a) * 150, p.y + Math.sin(a) * 150, 45, 0.5, { boomAt: 0.45, boomR: 50, boomD: 70, col: '#ef4444' }); } game.shake = 16; }); }],
    abEvo: ['Tres lanzas', 'Salen dos lanzas más abiertas.', () => { for (const s of [-0.25, 0.25]) shot(P.angle + s, { f: 'bloodSpike', d: 60, c: '#dc2626', sp: 1000, r: 7, pierce: 99, life: 0.8, sz: 2 }); }],
    ultEvo: ['Meowy', 'Después te curas un 25 %.', () => H.heal(0.25)],
    perks: [['pwC', 'Cuernos', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['pwS', 'Sangre', 'Robas un 3 % de vida.', 2, () => { P.lifesteal += 0.03; }]],
    leg: ['Demonio de la Sangre', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['throw', 'slam', 'roar'] });

  def({ id: 'jinwoo', name: 'Sung Jin-Woo', role: 'dano', rare: 'legendario', color: '#8b5cf6', body: '#0f172a', hp: 125, speed: 265, melee: true, reach: 85, dmg: 14, rate: 3.8, weapon: 'Dos dagas',
    desc: 'El Monarca de las Sombras. Corta con dos dagas y levanta a los enemigos caídos como soldados de su ejército.',
    atk: { t: 'melee', reach: 85, arc: 1.5, c: '#a78bfa', look: 'dark', combo: 4, finMul: 1.8 },
    ab: ['¡Levántate!', 12, '«Arise»: 3 soldados de sombra salen del suelo y luchan 12 s (28 por golpe).', () => { pet('shadow', 3, 12, { r: 13, bite: 28, seek: 260, col: '#4c1d95' }); say('¡LEVÁNTATE!', '#c4b5fd', 22); sfx('howl'); }],
    sec: ['Sigilo', 10, 'Desapareces en las sombras 3 s: nadie te toca y tu próximo golpe hace el triple.', () => { fxAt('shadowVeil',45,.66,'#963eee'); P.stealth = Math.max(P.stealth || 0, 3); P.hurtCd = Math.max(P.hurtCd || 0, 3); buff(3, true, true); }],
    ult: ['Monarca de las Sombras', 'Llamas a tu ejército: Igris, Beru y 4 soldados más luchan 15 s, y tus dagas brillan de morado.', () => {
      pet('igris', 1, 15, { r: 18, bite: 55, bn: 2, seek: 280, col: '#7f1d1d' }); pet('beru', 1, 15, { r: 17, bite: 45, bn: 3, seek: 320, col: '#1e1b4b' }); pet('shadow', 4, 15, { r: 13, bite: 28, seek: 260, col: '#4c1d95' });
      aura(15, 'glow', '#8b5cf6'); say('君主', '#c4b5fd', 26); }],
    abEvo: ['Más soldados', 'Sale un soldado más.', () => pet('shadow', 1, 12, { r: 13, bite: 28, col: '#4c1d95' })],
    ultEvo: ['Dominio del monarca', 'Tu ejército hace un 30 % más (y tú también).', () => buff(15, true)],
    perks: [['jwS', 'Subir de nivel', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['jwD', 'Dagas de Kamish', '+10 % de crítico.', 2, () => { P.critChance += 0.1; }]],
    leg: ['Rey de las Sombras', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['call', 'call', 'vanish'] });

  def({ id: 'yor', name: 'Yor', role: 'dano', rare: 'epico', color: '#facc15', body: '#111827', hp: 115, speed: 275, dmg: 15, rate: 3.2, weapon: 'Agujas de oro',
    desc: 'La Princesa Espina: asesina con la diadema de rosas y dos estiletes de oro. De día, una oficinista muy amable.',
    atk: { t: 'shot', o: { f: 'thorn', c: '#facc15', c2: '#fef9c3', sp: 1050, r: 5, pierce: 2 }, n: 2, cone: 0.1, snd: 'knife' },
    ab: ['Danza de la espina', 8, 'Giras con los estiletes: cortas a todos los de alrededor (100 y sangrado).', () => { cone(120, TAU, 100, { burn: 12, bc: '#dc2626' }); slashes.push({ x: P.x, y: P.y, ang: P.angle, arc: TAU, range: 120, t: 0, life: 0.3, style: 'nv', nvId:P.c.id, look: 'cut', col: '#facc15', flip: 1, follow: true }); sfx('spin'); }],
    sec: ['Patada', 7, 'Una patada tan fuerte que manda lejos al de delante (130).', () => { fxAt('heel',100,.3,'#eb1c44'); cone(100, 1, 130, { kb: 140, stun: 0.6 }); sfx('kick'); }],
    ult: ['Princesa Espina', 'Marcas a los 5 enemigos más fuertes y vas a por cada uno sin que te vean (220 cada uno).', () => {
      const L = strong(P.x, P.y, 5, 650); for (const e of L) status(e, { mark: 2 }); say('いばら姫', '#fde68a', 22); P.hurtCd = Math.max(P.hurtCd || 0, 1.6);
      L.forEach((e, i) => after(0.3 + i * 0.25, () => { if (e.dead) return; hopTo(e, 22); hurt(e, 220, { exec: 0.25 }); slashes.push({ x: e.x, y: e.y, ang: Math.random() * TAU, arc: 1.4, range: 50, t: 0, life: 0.2, style: 'nv', nvId:P.c.id, look: 'cut', col: '#facc15', flip: 1 }); sfx('sword'); })); }],
    abEvo: ['Rosas', 'La danza lanza 8 agujas alrededor.', () => NV.ringShots(8, { f: 'thorn', d: 25, c: '#facc15', sp: 900 })],
    ultEvo: ['Familia Forger', 'Después te curas un 20 %.', () => after(1.6, () => H.heal(0.2))],
    perks: [['yrE', 'Espinas', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }], ['yrA', 'Ágil', '+8 % de velocidad.', 2, () => { P.speed *= 1.08; }]],
    leg: ['Asesina de élite', 'Todo hace un 35 % más.', () => { P.wDmg *= 1.35; }],
    anims: ['spin', 'vanish', 'punch'] });

  def({ id: 'fern', name: 'Fern', role: 'dano', rare: 'epico', color: '#7e22ce', body: '#111827', hp: 110, speed: 245, dmg: 8, rate: 6, weapon: 'Bastón mágico',
    desc: 'La alumna de Frieren. Lanza la magia ofensiva más rápido que nadie: ráfagas y ráfagas de rayos.',
    atk: { t: 'shot', o: { f: 'zolt', c: '#c084fc', sp: 1150, r: 4, life: 0.7 }, spread: 0.06, snd: 'zap' },
    ab: ['Zoltraak en ráfaga', 7, 'Disparas 14 proyectiles mágicos guiados de 24 de daño cada uno.', () => { fxAt('manaSeal',48,.78,'#edc0ff').follow=true; rep(14, 0.05, () => shot(P.angle + rand(-0.4, 0.4), { f: 'zolt', d: 24, c: '#d8b4fe', sp: 900, homing: 6, life: 1.1 })); sfx('zap'); }],
    sec: ['Ocultar el maná', 12, 'Escondes tu maná: los enemigos te pierden 3 s y tus rayos hacen un 25 % más 5 s.', () => { fxAt('hideMana',64,.8,'#be9eff'); P.stealth = Math.max(P.stealth || 0, 3); buff(5, true); }],
    ult: ['Zoltraak en barrido', 'En 3 s descargas 60 rayos sobre la zona elegida. Cada impacto inflige 22 de daño en un radio de 40.', () => { const p = aim(340); zone('field', p.x, p.y, 160, 3, { col: '#a855f7' }); rep(30, 0.1, () => { for (let j = 0; j < 2; j++) { const x = p.x + rand(-150, 150), y = p.y + rand(-150, 150); fxAt('zoltHit',40,.19,'#e6b5ff',x,y); bolts.push({ pts: jagged(x, y - 60, x, y, 4), t: 0, life: 0.15 }); for (const e of foes(x, y, 40)) hurt(e, 22); } }); say('¡Fuego a discreción!', '#e9d5ff'); }],
    abEvo: ['Más rayos', 'La ráfaga lanza 8 rayos más.', () => rep(8, 0.05, () => shot(P.angle + rand(-0.4, 0.4), { f: 'zolt', d: 20, c: '#d8b4fe', sp: 900, homing: 6, life: 1.1 }))],
    ultEvo: ['Discípula de Frieren', 'El bombardeo frena a los enemigos.', () => { const p = aim(340); zone('field', p.x, p.y, 160, 3, { slow: 0.6, col: '#a855f7' }); }],
    perks: [['fnR', 'Rapidez', '+12 % de cadencia.', 2, () => { P.rateMult *= 1.12; }], ['fnM', 'Maná', '+15 % de daño.', 2, () => { P.wDmg *= 1.15; }]],
    leg: ['Maga de primera clase', 'Los rayos atraviesan a 1 más y hacen un 30 % más.', () => { P.pierce += 1; P.wDmg *= 1.3; }],
    anims: ['cast', 'cast', 'vanish'] });
})();
