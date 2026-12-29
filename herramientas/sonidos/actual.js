const vm=require('vm'),fs=require('fs');const J='/home/user/Jueguecito/beta/js/';
let s=fs.readFileSync(J+'156-sonido.js','utf8');const i=s.indexOf('function auTaller'),j=s.indexOf('const AU_IGUAL');
const c=vm.createContext({console,Math,Float32Array});
vm.runInContext('var TAU_AU=Math.PI*2;'+fs.readFileSync(J+'sonido-materias.js','utf8').match(/function auMaterias[\s\S]*?\n}\n/)[0]+s.slice(i,j)+';var T=auTaller();',c);
const K=vm.runInContext('Object.keys(T.R)',c);if(process.argv[2]==='l'){console.log(K.join(' '));process.exit()}
for(const n of process.argv.slice(3)){const b=vm.runInContext(`T.haz('${n}')`,c);const B=Buffer.alloc(44+b.length*2);B.write('RIFF',0);B.writeUInt32LE(36+b.length*2,4);B.write('WAVEfmt ',8);B.writeUInt32LE(16,16);B.writeUInt16LE(1,20);B.writeUInt16LE(1,22);B.writeUInt32LE(44100,24);B.writeUInt32LE(88200,28);B.writeUInt16LE(2,32);B.writeUInt16LE(16,34);B.write('data',36);B.writeUInt32LE(b.length*2,40);for(let k=0;k<b.length;k++)B.writeInt16LE(Math.max(-32768,Math.min(32767,b[k]*32767))|0,44+k*2);fs.writeFileSync(process.argv[2]+'/'+n+'.wav',B)}
