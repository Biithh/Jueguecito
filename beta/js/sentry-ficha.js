'use strict';
// Coordenadas locales de ficha. El frente mira hacia +Y, como en Figuras de Asedio.
const Sentry=(()=>{
 const paths=new Map(),ink='#110e1b',black='#030509';
 function draw(g,x,y,angle,time,o={}){
  const dark=!!o.void,edge=dark?'#605c7b':ink;
  g.save();g.translate(x,y);g.rotate(angle-Math.PI/2);g.scale(o.scale||1,o.scale||1);
  g.lineJoin=g.lineCap='round';
  function path(d,c,b=edge,w=1){
   if(!paths.has(d))paths.set(d,new Path2D(d));
   const p=paths.get(d);
   if(c){g.fillStyle=c;g.fill(p)}
   if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke(p)}
  }
  const line=(d,c,w=1)=>path(d,null,c,w);
  const el=(x,y,a,b,c,k=edge,w=1,rot=0)=>{
   g.beginPath();g.ellipse(x,y,a,b,rot,0,Math.PI*2);
   if(c){g.fillStyle=c;g.fill()}if(k){g.lineWidth=w;g.strokeStyle=k;g.stroke()}
  };
  function both(fn){for(let s of [-1,1]){g.save();g.scale(s,1);fn(s);g.restore()}}
  function grad(x,y,u,v,...colors){let h=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>h.addColorStop(i/(colors.length-1),c));return h}
  const gold=dark?black:grad(-9,-7,7,17,'#ffffa8','#ffcb42','#cf711a','#ffda5f');
  const skin=dark?black:grad(-5,-6,4,10,'#ffe395','#ffbc78','#db7548','#9e442a');
  const hair=dark?'#05080c':grad(-9,-15,7,8,'#fffaa5','#ffda52','#f49e28','#a0471d');
  // La capa se ondula por paneles sin desplazar el cuerpo ni el punto de mira.
  const wind=Math.sin(time*3.2)*.08+(o.drift||0)*.26;
  g.save();g.rotate(wind);g.scale(1,1+Math.sin(time*4)*.03+(o.speed||0)*.23);
  path('M-14 -3Q-23 -12 -24 -30L-18 -26L-19 -34Q-8 -29 -5 -34L-1 -31Q6 -29 14 -35L13 -30L23 -33Q18 -21 22 -17L13 0Z',dark?black:grad(-18,-31,17,-4,'#a8e2ff','#366eae','#122653','#599edc','#213568'),edge,1.35);
  both(s=>{
   g.rotate(Math.sin(4*time+s)*.065);
   path('M6 -3L19 -29L15 -25L15 -32Q11 -20 6 -19L4 -28L2 -12Z',dark?'#090b13':'#162954',null);
   line('M9 -9Q15 -16 17 -24M4 -16L3 -26',dark?'#292a38':'#88d0ff',.85)
  });
  g.restore();
  // Torso, hombreras de tela y brazos. Las manos se adelantan por separado.
  el(0,2,14.4,15.2,gold,ink,1.25);
  both(s=>{
   const hit=(s===o.side?o.punch||0:0),lunge=o.cast||0;
   g.translate(13,0);g.rotate(-.08+hit*.34-lunge*.65);
   g.translate(0,hit*8+lunge*2);
   el(0,-1.5,6.6,7.8,dark?black:grad(-4,-7,5,4,'#fff7a4','#ffcb3d','#ab4e1c'),edge,1.15);
   if(!dark){
    line('M-3 -6Q2 -9 5 -3','#fff6b8',1.25);
    path('M-6 -6L-1 -9L3 -8Q-4 -6 -3 0Z','#71bafa',ink,.68);
    line('M-4 -6L0 -8','#ddf8ff',.75)
   }
   el(1,5,4.6,6,gold,ink,.96);
   if(!dark)line('M3 2Q5 3 4 6','#ffeb91',.87);
   path('M-4 5Q0 3 6 6L5 14Q1 17 -3 14Z',dark?black:grad(-3,6,6,10,'#0b1021','#344254','#070913','#101523'),ink,1);
   if(!dark)line('M-3 6Q1 5 5 7','#777b8d',.64);
   g.translate(1,15);g.scale(1+hit*.32,1+hit*.32);
   path('M-4 -1Q-5 -4 0 -4Q4 -4 4 0L4 3L1 5L-3 4L-4 2Z',skin,edge,.91);
   el(-3.2,-.25,1.76,2.25,skin,ink,.65,.25);
   if(!dark){line('M-1 4V2M1 4V2M3 3V1','#803524',.6);line('M-1 -2Q1 -3 3 -1','#ffeab7',.96)}
  });
  if(!dark){
   both(()=>{path('M0 5L12 1L11 9L5 12L0 11Z',gold,ink,.7);line('M2 9L10 6','#ffe480',.95)});
   path('M-11 10Q0 14 11 10L10 15Q0 20 -10 15Z','#11101c');
   el(0,14.2,6.2,4.64,'#090815','#e7a338',.66);
   path('M4 11.6Q-1 10 -4.4 13L.8 15.3L-4 16.4Q1 18 4.5 15L-1 12.9Z','#fff6b2',null)
  }
  // Melena en capas, mechones de las sienes y frente despejada.
  g.translate(0,-1.7+(o.punch||0)*1.2);
  path('M-10 9L-14 7L-12 5L-15 3L-13 0L-14 -5L-11 -7L-10 -12L-7 -11L-3 -15L1 -14L8 -18L6 -14L14 -16L9 -11L15 -12L11 -7Q15 -4 13 0L15 5L12 4L13 9L7 7H-7Z',hair,edge,1.15);
  both(()=>{
   path('M7 -6Q14 -4 11 1L13 6L10 4L11 9L6 7L6 0Z',dark?'#080a10':grad(8,-5,13,5,'#ffb831','#fff694','#e98a21'),ink,.67);
   if(!dark)line('M10 -2L11 3M8 3L9 6','#fff89e',.82);
   el(8.5,2,1.75,2.65,skin,ink,.75)
  });
  path('M-8 -6Q-4 -9 0 -6Q6 -10 8 -6L8.7 2L7 7L3 11H-3L-7 7L-8.7 2Z',skin,ink,1);
  if(!dark){
   path('M-7 4L-3 6L-2 9L2 9L3 6L7 4L6 7L3 10H-3L-6 7Z','#bf6842',null);
   both(()=>{
    path('M1.3 1L7 -1L5.5 2.8L2 3Z','#fffbea',ink,.62);
    el(3.64,1.64,1.22,1.42,'#4e9bbc',ink,.46);
    el(3.6,1.8,.65,.86,ink,null);el(3.36,1.14,.42,.42,'#fff',null);
    line('M1 .5L5 -1.6L7.2 -1.6','#431b13',1.2);
    line('M2 -1L1 -2.6M6 3L4 4','#a24b2a',.51);
    line('M4 8L4.6 7M5.5 6L5 5.5','#75321b',.4)
   });
   path('M0 1L-1.6 5L1.4 5Z','#b35332',null);line('M-.2 2L-.5 4','#fff0ad',.6);
   line('M-3 7.3Q-.3 6 3 7.2','#5a2118',.86);line('M-1.3 8H1.5','#ffd499',.59);
   path('M-9 -4L-6 -9L0 -7L7 -10L9 -4L5 -6L1 -5L0 -3L-3 -6L-6 -5L-8 -2Z',hair,'#8e411e',.72);
   line('M-10 -6L-8 -9M-6 -8L-4 -12M-2 -8L0 -12M1 -8L6 -13M5 -8L10 -11','#fff5a4',1.2);
   line('M0 -4L-1 -7M-7 -6L-5 -10M3 -6L7 -9','#ac551f',.68)
  }else{
   // Rostro en sombra, sin ojos añadidos.
   path('M-7 -5Q-4 -10 3 -8L7 -10L4 -6L0 -4L-4 -6Z','#0a0c12',null);
   line('M-8 1L-7 6L-3 10H1','#282636',.63);
   line('M-10 -9L-6 -12L-3 -13M-13 1L-12 4','#57546a',.62)
  }
  g.restore()
 }
 return {draw};
})();
