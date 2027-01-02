'use strict';
// =============================================================== Personajes y enemigos en 3D de verdad (01-01-2027). Prefijo: t3
// Modelos con esqueleto y movimientos grabados, vistos con la cámara inclinada (T3_IN grados desde la vertical), sobre los mapas de siempre.
// Cada fotograma, t3Prepara() coloca a todos los que se ven en una lámina WebGL (una sola pasada) y luego cada uno se copia en su sitio con drawImage:
// así el orden, las copas, los efectos y los estados de siempre siguen igual. Sin WebGL 2 (o con OPT.tresd = false) sale el dibujo plano antiguo.
// Los modelos son js/modelos/<nombre>.js (los hace arte/tresd/cuece.mjs) y se cargan solos, también al abrir el juego con doble clic.
const T3_IN = 51 * Math.PI / 180, T3_C = Math.cos(T3_IN), T3_S = Math.sin(T3_IN);
const T3 = { on: false, no: false, R: null, cv: null, A: 2048, banda: 620, q: 1, M: new Map(), C: {}, pide: new Map(), I: new Map(), caidos: [], f: 0, tms: 0, n: 0, V: null };
const T3_RUTA = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
function t3Script(f, ok) { const s = document.createElement('script'); s.src = T3_RUTA + f; s.onload = ok || null; s.onerror = () => { if (/tres\.js$/.test(f)) T3.no = true; }; document.head.appendChild(s); }
// ---------------------------------------------------------------- material: luz cálida de arriba a la izquierda, sombra morada, canto de luz y brillo en lo metálico
const T3_VS = `
#include <common>
#include <skinning_pars_vertex>
attribute vec4 tinta; varying vec4 vC; varying vec3 vN; varying vec3 vP; varying vec3 vB; uniform float uGros; uniform vec4 uSuelo;
void main(){ vC = tinta; vB = position;
#include <skinbase_vertex>
  vec3 objectNormal = normal; 
#include <skinnormal_vertex>
  vec3 transformed = position;
#include <skinning_vertex>
  vec4 w = modelMatrix * vec4(transformed, 1.0); vec3 n = normalize(mat3(modelMatrix) * objectNormal);
#ifdef SOMBRA
  float h = max(w.y - uSuelo.y, 0.0); w.x += h * 0.42; w.z += h * 0.30; w.y = uSuelo.y;
#endif
#ifdef BORDE
  w.xyz += n * (tinta.a > 0.7 && tinta.a < 0.8 ? 0.0 : uGros * HINCHA);   // los rasgos de la cara (acabado .75) van sin tinta alrededor: parecían gafas y bigotes
#endif
  vN = n; vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
#ifdef HALO
  gl_Position.z = gl_Position.w * 0.9999;   // al fondo del todo: solo asoma por fuera de la silueta
#endif
}`;
const T3_FS = `
varying vec4 vC; varying vec3 vN; varying vec3 vP; varying vec3 vB; uniform vec3 uMira; uniform vec4 uTinte, uFlash, uCanto, uLuz; uniform float uAl, uDis, uT, uEsc; uniform vec4 uSuelo; uniform vec3 uBorde; uniform float uCar; uniform vec4 uCel;
float ru(vec3 p){ return fract(sin(dot(floor(p), vec3(12.99, 78.23, 37.7))) * 43758.5); }
float rs(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(ru(i),ru(i+vec3(1,0,0)),f.x),mix(ru(i+vec3(0,1,0)),ru(i+vec3(1,1,0)),f.x),f.y),mix(mix(ru(i+vec3(0,0,1)),ru(i+vec3(1,0,1)),f.x),mix(ru(i+vec3(0,1,1)),ru(i+vec3(1,1,1)),f.x),f.y),f.z); }
void main(){
  if (gl_FragCoord.x < uCel.x || gl_FragCoord.y < uCel.y || gl_FragCoord.x > uCel.z || gl_FragCoord.y > uCel.w) discard;   // cada cuerpo, dentro de su celda: si se sale no ensucia la del vecino
#ifdef SOMBRA
  gl_FragColor = vec4(0.03, 0.02, 0.07, 1.0) * (0.42 * uAl); return;
#endif
  float ds = 0.0; if (uDis > 0.0) { float k = rs(vP * 0.075 + uT) * 0.72 + rs(vP * 0.17 - uT) * 0.28; if (k < uDis) discard; ds = smoothstep(uDis + 0.10, uDis, k); }
  vec3 c = pow(vC.rgb, vec3(2.2)); c = mix(c, pow(uTinte.rgb, vec3(2.2)) * (0.35 + 1.1 * dot(c, vec3(0.3, 0.6, 0.1)) + 0.25), uTinte.a * (vC.a < 0.3 ? 0.15 : 1.0));
#ifdef HALO
  float ha = max(uBorde.r, max(uBorde.g, uBorde.b)); gl_FragColor = vec4(pow(uBorde / max(ha, 0.001), vec3(0.4545)), 1.0) * min(1.0, ha) * uAl; return;
#endif
#ifdef BORDE
  vec3 b = c * 0.16 + vec3(0.006, 0.004, 0.014); b = mix(b, uCanto.rgb, ds); gl_FragColor = vec4(pow(b, vec3(0.4545)), 1.0) * uAl; return;
#endif
  vec3 n = normalize(vN); float lk = dot(n, normalize(vec3(-0.55, 0.78, 0.42))), d = smoothstep(-0.28, 0.72, lk), ar = n.y * 0.5 + 0.5, bri = 1.0 - smoothstep(0.35, 0.95, vC.a), lp = 1.0 - smoothstep(0.22, 0.4, vC.a), on = 1.0;
  if (vC.a < 0.18) { float k = floor((vC.a - 0.02) / 0.025 + 0.5); on = clamp(uCar - k, 0.0, 1.0); }   // luces numeradas (las fisuras del Maestro): se encienden según uCar
  vec3 luz = mix(vec3(0.36, 0.30, 0.52), vec3(1.30, 1.16, 0.98), d) + mix(vec3(0.20, 0.13, 0.10), vec3(0.20, 0.27, 0.40), ar); vec3 o = c * luz * uLuz.rgb;
  vec3 h = normalize(normalize(vec3(-0.55, 0.78, 0.42)) + uMira); float sp = pow(max(dot(n, h), 0.0), mix(18.0, 46.0, bri)); o += sp * mix(vec3(0.05), c * 1.6 + 0.35, bri) * uLuz.rgb;
  float fr = pow(1.0 - max(dot(n, uMira), 0.0), 2.6), rl = smoothstep(-0.1, 0.9, dot(n, normalize(vec3(0.45, 0.5, -0.75)))); o += uCanto.rgb * uCanto.a * fr * (0.25 + rl) * (0.5 + c);
  o = mix(o, mix(vec3(0.10, 0.04, 0.27), c * 1.9 + vec3(0.10) * smoothstep(0.02, 0.2, max(c.r, max(c.g, c.b))), on), lp); float g = dot(o, vec3(0.3, 0.6, 0.1)); o = mix(vec3(g), o, 1.16);
  o = mix(o, uFlash.rgb, uFlash.a); o = mix(o, uCanto.rgb * 2.2, ds);
  gl_FragColor = vec4(pow(clamp(o, 0.0, 1.0), vec3(0.4545)), 1.0) * uAl; }`;
function t3Arranca() {
  const T = TRES; let R; try { const cv = typeof OffscreenCanvas === 'function' && OffscreenCanvas.prototype.transferToImageBitmap ? new OffscreenCanvas(16, 16) : document.createElement('canvas'); cv.width = cv.height = 16; R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true, stencil: true, powerPreference: 'high-performance' }); } catch (e) { T3.no = true; return; }
  cvPierde(R.domElement); const mx = Math.min(4096, R.capabilities.maxTextureSize); T3.A = mx >= 4096 && !MOBILE ? 3072 : 2048; R.setPixelRatio(1); T3.H = 1024; R.setSize(T3.A, T3.H, false); R.setClearColor(0, 0); R.autoClear = false; R.outputColorSpace = T.LinearSRGBColorSpace; T3.R = R; T3.cv = R.domElement;
  T3.esc = new T.Scene(); T3.esc.matrixWorldAutoUpdate = true; T3.cam = new T.OrthographicCamera(0, 1, 0, -1, -4000, 4000); T3.cam.rotation.x = -(Math.PI / 2 - T3_IN); T3.cam.updateMatrixWorld(); T3.U = new T.Vector3(0, T3_S, -T3_C); T3.Qi = new T.Quaternion(); T3.Vi = new T.Vector3();
  const u = () => ({ uGros: { value: 1.5 }, uSuelo: { value: new T.Vector4() }, uMira: { value: new T.Vector3(0, T3_C, T3_S) }, uTinte: { value: new T.Vector4(1, 1, 1, 0) }, uFlash: { value: new T.Vector4(1, 1, 1, 0) }, uCanto: { value: new T.Vector4(0.75, 0.9, 1.2, 0.85) }, uLuz: { value: new T.Vector4(1, 1, 1, 1) }, uAl: { value: 1 }, uDis: { value: 0 }, uT: { value: 0 }, uEsc: { value: 1 }, uBorde: { value: new T.Vector3() }, uCar: { value: 0 }, uCel: { value: new T.Vector4(0, 0, 9999, 9999) } });
  T3.mat = (def, o) => new T.ShaderMaterial(Object.assign({ vertexShader: T3_VS, fragmentShader: T3_FS, uniforms: {}, defines: def, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }, o)); T3.uni = u;
  T3.mC = T3.mat({}, {}); T3.mB = T3.mat({ BORDE: 1, HINCHA: '1.0' }, { side: T.BackSide }); T3.mH = T3.mat({ BORDE: 1, HALO: 1, HINCHA: '2.1' }, { side: T.BackSide, depthWrite: false }); T3.mS = T3.mat({ SOMBRA: 1 }, { depthTest: false, depthWrite: false, stencilWrite: true, stencilFunc: 514, stencilRef: 0, stencilZPass: 7682 });
  T3.L = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder); T3.ya = true; for (const [n, b] of T3.esp || []) T3_MOD(n, b); T3.esp = null;
}
function cvPierde(c) { c.addEventListener('webglcontextlost', e => { e.preventDefault(); T3.on = false; T3.no = true; }); }
function T3_MOD(n, b64) {   // lo llama cada js/modelos/<nombre>.js
  if (!T3.ya) { (T3.esp = T3.esp || []).push([n, b64]); return; }
  const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  T3.L.parse(a.buffer, '', g => {
    if (/^c[mg]-/.test(n)) { const F = T3.C[n.slice(0, 2)] = T3.C[n.slice(0, 2)] || {}; for (const c of g.animations) F[c.name] = c; }
    else { const M = { esc: g.scene, clips: {}, alto: g.scene.userData.alto || 1, pie: g.scene.userData.pie || 0, an: g.scene.userData.an || 1 }; for (const c of g.animations) M.clips[c.name] = c; T3.M.set(n, M); }
    T3.pide.set(n, 2); if (T3.alLlegar) T3.alLlegar(n);
  }, e => { T3.pide.set(n, -1); console.warn('modelo', n, e); });
}
function t3Pide(...L) { for (const n of L) if (!T3.pide.has(n)) { T3.pide.set(n, 1); t3Script('modelos/' + n + '.js'); } }
const t3Hay = n => T3.on && T3.M.has(n);
// ---------------------------------------------------------------- un cuerpo: esqueleto propio, mezcla de movimientos a mano y tres mallas (sombra, borde, cuerpo)
const T3_ARR = /^(spine|chest|head|upperarm|lowerarm|wrist|hand|handslot|Torso|Abdomen|Chest|Head|Neck|Shoulder|UpperArm|LowerArm|Fist|Palm|Arm)/i;
function t3Parte(c, arr) { const k = arr ? '_arr' : '_aba'; if (c[k]) return c[k]; const q = c.clone(); q.tracks = c.tracks.filter(t => T3_ARR.test(t.name) === arr); return c[k] = q; }
function t3Crea(n, fam) {
  const T = TRES, M = T3.M.get(n); if (!M) return null; const g = T.clone(M.esc), raiz = new T.Group(), U = T3.uni(), I = { n, M, raiz, g, U, mallas: [], ac: new Map(), W: new Map(), huesos: {}, fam, yaw: null, ph: Math.random() * 6, x: 0, y: 0, v: 0, t: -1, esc: 1 }; raiz.add(g);
  const L = []; g.traverse(o => { if (o.isBone || !o.isMesh) I.huesos[o.name] = o; if (o.isMesh) L.push(o); });
  for (const o of L) { const G = o.geometry; if (G.attributes.color && !G.attributes.tinta) G.setAttribute('tinta', G.attributes.color); const pon = (m, ord) => { const mt = m.clone(); mt.uniforms = U; let q; if (ord === 2) { q = o; o.material = mt; } else { q = o.isSkinnedMesh ? new T.SkinnedMesh(G, mt) : new T.Mesh(G, mt); if (o.isSkinnedMesh) q.bind(o.skeleton, o.bindMatrix); q.position.copy(o.position); q.quaternion.copy(o.quaternion); q.scale.copy(o.scale); o.parent.add(q); } q.renderOrder = ord; q.frustumCulled = false; return q; };
    I.mallas.push([pon(T3.mS, 0), pon(T3.mB, 1), pon(T3.mC, 2), pon(T3.mH, 2.5)]); }
  I.mix = new T.AnimationMixer(g); raiz.visible = false; T3.esc.add(raiz); return I;
}
function t3Quita(I) { if (!I) return; I.mix.stopAllAction(); T3.esc.remove(I.raiz); for (const m of I.mallas) for (const q of m) q.material.dispose(); }
const t3Clip = (I, n) => I.M.clips[n] || (I.fam && T3.C[I.fam] && T3.C[I.fam][n]) || null;
function t3Accion(I, n, parte) { const k = n + (parte || ''); let a = I.ac.get(k); if (a !== undefined) return a; const c = t3Clip(I, n); if (!c) { return null; } a = I.mix.clipAction(parte ? t3Parte(c, parte === '^') : c); a.play(); a.paused = true; a.setEffectiveWeight(0); I.ac.set(k, a); return a; }
// mezcla: [[movimiento, segundo (o fracción si es negativo), peso, parte ('' todo, '^' de cintura para arriba, '_' piernas)], …]; los pesos se suavizan solos
function t3Mezcla(I, L, dt, vel = 16) { if (I.guarda) { for (const [b, q] of I.guarda) b.quaternion.copy(q); I.guarda = null; }
  const k = dt > 0 ? 1 - Math.exp(-dt * vel) : I.W.size ? 0 : 1, vis = new Map(); for (const [n, s, w, p] of L) { const c = t3Clip(I, n); if (!c) continue; const D = c.duration, t = s < 0 ? Math.min(0.999, -s) * D : s % D; for (const q of p ? [p] : ['^', '_']) { const a = t3Accion(I, n, q); if (!a) continue; a.time = t; vis.set(n + q, (vis.get(n + q) || 0) + w); } }
  const su = { '^': 0, '_': 0 }; for (const [key, a] of I.ac) { const ob = vis.get(key) || 0, w0 = I.W.get(key) || 0, w = I.nuevo ? ob : w0 + (ob - w0) * k; I.W.set(key, w < 0.004 && !ob ? 0 : w); su[key.slice(-1)] += I.W.get(key); }
  for (const [key, a] of I.ac) { const s = su[key.slice(-1)] || 1; a.setEffectiveWeight(I.W.get(key) / s); } I.nuevo = false; I.mix.update(0);
}
const t3Yaw = a => Math.atan2(Math.cos(a), Math.sin(a) / T3_C);   // hacia dónde girar el modelo para que en pantalla mire al ángulo a
const t3Gira = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
// ---------------------------------------------------------------- lámina: quién sale este fotograma y dónde
// p: { x, y (mundo), alto (unidades), lado (celda en unidades), z (altura sobre el suelo), esc }
function t3Coloca(I, lado, alto) { I.lado = lado; I.alto = alto; I.esc = alto / I.M.alto; }
function t3Reparte(L, q) { const A = T3.A; let x = 0, y = T3.banda, h = 0; for (const I of L) { const s = Math.ceil(I.lado * q * (I.fino || 1)); if (x + s > A) { x = 0; y += h; h = 0; } if (y + s > A) return false; I.cx = x; I.cy = y; I.cs = s; x += s; h = Math.max(h, s); } return true; }
function t3Posa(I, q) { I.U.uCel.value.set(I.cx, T3.H - I.cy - I.cs, I.cx + I.cs, T3.H - I.cy);    // sitúa el cuerpo dentro de su celda; los pies quedan a T3_PIE de la altura de la celda
  const k = q * (I.fino || 1), u = 1 / q, px = (I.cx + I.cs / 2) * u, py = (I.cy + I.cs * (I.pf || T3_PIE)) * u, e = I.esc * (I.cs / I.lado) * u, r = I.raiz; r.position.set(px, 0, 0).addScaledVector(T3.U, -py); I.U.uSuelo.value.set(0, r.position.y, 0, 0); if (I.z) r.position.y += I.z * e / I.esc; r.scale.setScalar(e); if (I.sz) r.scale.z = e * I.sz; I.g.position.y = -I.M.pie - (I.cn ? I.M.alto / 2 : 0); r.rotation.set(0, I.yaw || 0, 0); if (I.ladeo) r.rotation.z = I.ladeo; if (I.cabeceo) r.rotation.x = I.cabeceo; if (I.incX || I.incZ) r.quaternion.premultiply(T3.Qi.setFromAxisAngle(T3.Vi.set(I.incZ, 0, -I.incX).normalize(), Math.hypot(I.incX, I.incZ))); I.U.uGros.value = (I.gros || 1.35) * e / I.esc; if (!I.fx) { const B = I.U.uBorde.value, v = B.x + B.y + B.z > 0.01; for (const m of I.mallas) if (m[3]) m[3].visible = v; } r.visible = true;
}
const T3_PIE = 0.66;
function t3Camara(x, y, w, h, q) { const c = T3.cam; c.left = x / q; c.right = (x + w) / q; c.top = -y / q; c.bottom = -(y + h) / q; c.updateProjectionMatrix(); T3.R.setViewport(x, T3.H - y - h, w, h); T3.R.setScissor(x, T3.H - y - h, w, h); T3.R.setScissorTest(true); }
// la lámina solo es tan alta como haga falta (de 512 en 512): copiarla entera en cada fotograma es lo que más cuesta
function t3Alto(y) { const h = Math.min(T3.A, Math.max(1024, Math.ceil(y / 512) * 512)); if (h > T3.H || (h < T3.H && ++T3.bajo > 240)) { T3.H = h; T3.R.setSize(T3.A, h, false); T3.bajo = 0; } else if (h >= T3.H) T3.bajo = 0; }
T3.bajo = 0;
function t3Pinta(L) {   // toda la lista de una vez. Antes se apaga TODO: uno que se quede encendido de otro fotograma tapa o ensucia la celda de los demás
  if (!L.length) return; let q = clamp(cv.width / VW, 0.75, MOBILE ? 1.6 : 2); if (OPT.fx === 'bajo') q = Math.min(q, 1.1); while (!t3Reparte(L, q) && q > 0.3) q *= 0.88; for (const r of T3.esc.children) r.visible = false; const y1 = Math.min(T3.A, Math.max(...L.map(I => I.cy + I.cs))); t3Alto(y1); for (const I of L) { t3Posa(I, q); I.f = T3.f; }
  T3.V = L; T3.q = q; t3Camara(0, T3.banda, T3.A, y1 - T3.banda, q); T3.R.clear(true, true, true); T3.R.render(T3.esc, T3.cam); if (T3.cv.transferToImageBitmap) { if (T3.bm) T3.bm.close(); T3.bm = T3.cv.transferToImageBitmap(); }   // una sola copia por fotograma, aunque haya cien cuerpos
}
function t3Copia(g, I, x, y) { const k = I.lado / I.cs, s = I.cs; g.drawImage(T3.bm || T3.cv, I.cx, I.cy, s, s, x - s * k / 2, y - s * k * (I.pf || T3_PIE), s * k, s * k); }
// uno suelto, fuera de la pasada (menús, retratos, siluetas): se pinta al momento en la banda de arriba. cám: { in: inclinación, px: lado en píxeles }
function t3Suelto(g, I, x, y, lado, o = {}) {
  const px = Math.min(T3.banda, Math.ceil(lado * (o.px || 2))), V = T3.V || []; for (const r of T3.esc.children) r.visible = false; const sv = [I.cx, I.cy, I.cs, I.lado, I.fino]; I.cx = 0; I.cy = 0; I.cs = px; I.lado = o.ve || lado; I.fino = 1; const q = px / I.lado;
  const c = T3.cam, U0 = T3.U.clone(), rx = c.rotation.x; if (o.in !== undefined) { c.rotation.x = -(Math.PI / 2 - o.in); T3.U.set(0, Math.sin(o.in), -Math.cos(o.in)); c.updateMatrixWorld(); I.U.uMira.value.set(0, Math.cos(o.in), Math.sin(o.in)); } const so = I.mallas.map(m => m[0].visible); if (o.sinSombra) for (const m of I.mallas) m[0].visible = false;
  const P0 = o.pie !== undefined ? o.pie : T3_PIE; t3Posa(I, q); I.raiz.position.addScaledVector(T3.U, -(P0 - T3_PIE) * px / q); I.U.uSuelo.value.y = I.raiz.position.y; t3Camara(0, 0, px, px, q); T3.R.clear(true, true, true); T3.R.render(T3.esc, c); I.raiz.visible = false; for (const J of V) J.raiz.visible = true;
  g.drawImage(T3.cv, 0, 0, px, px, x - lado / 2, y - lado * P0, lado, lado); c.rotation.x = rx; c.updateMatrixWorld(); T3.U.copy(U0); I.U.uMira.value.set(0, T3_C, T3_S); I.mallas.forEach((m, i) => { m[0].visible = so[i]; }); [I.cx, I.cy, I.cs, I.lado, I.fino] = sv; if (T3.V !== V || !V.includes(I)) I.raiz.visible = false;
}
// dónde cae en pantalla (unidades del mundo, desde los pies) un hueso o un punto suyo: para que los efectos salgan de la mano o del arma
function t3Hueso(I, n, p) { const h = I.huesos[n]; if (!h || I.cs === undefined) return null; const v = (T3._v = T3._v || new TRES.Vector3()); I.raiz.updateWorldMatrix(true, true); if (p) v.set(p[0], p[1], p[2]).applyMatrix4(h.matrixWorld); else v.setFromMatrixPosition(h.matrixWorld); v.sub(T3._b = (T3._b || new TRES.Vector3()).copy(I.raiz.position)); const e = I.esc / I.raiz.scale.x; return { x: v.x * e, y: -(v.y * T3_S - v.z * T3_C) * e - (I.z || 0) * T3_S, h: v.y * e + (I.z || 0) }; }
function t3Estado(I, e, al = 1) { const U = I.U; U.uAl.value = al; }
t3Script('lib/tres.js', () => setTimeout(() => { if (OPT.tresd === false) { T3.no = true; return; } t3Arranca(); if (!T3.no) { T3.on = true; t3Empieza(); } }, 30));
