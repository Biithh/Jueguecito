// Volumen de las fichas: cada personaje se dibuja en un lienzo aparte y se ilumina como una figura esculpida, con la misma luz que los mapas y los enemigos modelados
// (sol cálido arriba a la izquierda, cielo azulado, brillo y sombra en los recovecos). No cambia ningún dibujo de HEROES: solo la luz.
// El relieve sale del propio dibujo: la silueta desenfocada da el bulto y los detalles claros sobresalen de los oscuros. Con efectos en básico o sin WebGL 2 se ve el dibujo de siempre.
const VO = { on: false, gl: null, no: false, A: null, n: 0, tope: 24, ms: 0, k: 0 };   // n: fichas esculpidas en este fotograma (tope `tope`); ms: lo que cuesta cada una de media; si la máquina va justa, el tope y el detalle bajan solos
// Dos pasadas: la primera calcula el relieve (altura en dos canales de 8 bits) y los desenfoques; la segunda, la luz. Así cada píxel lee unas 25 veces la textura y no 126.
const VO_CAB = `#version 300 es
precision highp float; uniform sampler2D u; uniform float n, q; in vec2 v; out vec4 o;
vec4 B(vec2 p, float r, int N) { float l = max(0., log2(r)), e = r * .95 / n; vec4 s = textureLod(u, p, l) * 1.5; for (int i = 0; i < N; i++) { float a = float(i) * 6.2831853 / float(N) + .3; s += textureLod(u, p + vec2(cos(a), sin(a)) * e, l); } return s / (float(N) + 1.5); }
float Y(vec4 c) { return dot(c.rgb, vec3(.3, .55, .15)); }
`, VO_F1 = VO_CAB + `void main() {
  if (textureLod(u, v, 4.).a < .004) { o = vec4(0); return; }
  vec4 a = B(v, 1.1 * q, 4), b = B(v, 3.4 * q, 6), w = B(v, 1.6 * q, 4); float g = B(v, 6.5 * q, 7).a;
  float h = clamp((7.5 * smoothstep(.12, 1., g) + 2.6 * smoothstep(.25, 1., b.a) + 2.1 * (Y(a) - Y(b)) + 1.1 * Y(a) + 2.) / 16., 0., 1.) * 255.;
  o = vec4(floor(h) / 255., fract(h), Y(w) / max(w.a, .01), b.a);
}`, VO_F2 = VO_CAB + `uniform sampler2D m;
vec4 G(ivec2 p) { int z = int(n) - 1; return texelFetch(m, clamp(ivec2(p.x, z - p.y), ivec2(0), ivec2(z)), 0); }   // el relieve se guardó con el eje vertical al revés
float H(ivec2 p) { vec4 a = G(p); return (a.r * 255. + a.g) * 16. / 255.; }
void main() {
  vec4 c = texture(u, v); if (c.a < .004) { o = vec4(0); return; }
  ivec2 P = ivec2(v * n); int d1 = max(1, int(.9 * q + .5)); float e = float(d1) * 2. / q; vec2 g = vec2(H(P + ivec2(d1, 0)) - H(P - ivec2(d1, 0)), H(P + ivec2(0, d1)) - H(P - ivec2(0, d1))) / e; vec3 N = normalize(vec3(-g * 1.3, 1.));
  vec4 M = G(P), b2 = B(v, 3.6 * q, 6); vec3 k = c.rgb / c.a, w = b2.rgb / max(b2.a, .01); float y = dot(k, vec3(.3, .55, .15)), yw = dot(w, vec3(.3, .55, .15)), li = smoothstep(.10, .34, yw - y) * smoothstep(.42, .12, y);
  k = mix(k, w * .50, li * .7); k = pow(max(k, 0.), vec3(2.2)); k += .003;
  vec3 L = normalize(vec3(-.60, -.66, .72)); float d = max(dot(N, L), 0.), s = pow(max(dot(N, normalize(L + vec3(0, 0, 1))), 0.), 34.), sky = .5 + .5 * N.z, bo = pow(1. - N.z, 2.);
  float piel = smoothstep(.02, .16, k.r - k.g) * smoothstep(.0, .10, k.g - k.b) * smoothstep(.22, .5, k.g);   // la piel deja pasar la luz: la cara no se apaga al mirar hacia la sombra
  float ao = 1. - .42 * smoothstep(.0, .20, yw - M.b) - .34 * (1. - smoothstep(.45, 1., b2.a));
  vec3 r = k * (vec3(1.86, 1.70, 1.40) * d + vec3(.40, .42, .54) * sky + vec3(.62, .56, .52) * max(dot(N, vec3(.52, .52, .68)), 0.) * (.55 + .8 * piel)) * ao + vec3(1., .95, .85) * s * (.05 + .42 * dot(k, vec3(.33))) + k * vec3(.5, .6, 1.) * bo * .35 * max(0., -N.x - N.y);
  float kl = dot(k, vec3(.3, .55, .15)), ne = smoothstep(.006, .0115, kl) * (1. - smoothstep(.02, .06, kl)) * (1. - li) * smoothstep(.5, .95, b2.a) * (1. - smoothstep(.004, .02, k.r - k.b)); r += vec3(.30, .38, .62) * ne * (.12 * d * d + .32 * bo * max(0., .3 - N.x - N.y)) + vec3(.8, .9, 1.) * ne * s * .12;   // la tela negra brilla como el terciopelo (los contornos, más negros, se quedan como están): sin esto capa y capucha se funden en una mancha
  r = r * 1.02 / (1. + .16 * r); r = pow(r, vec3(1. / 2.2)); float f = smoothstep(.55, .95, c.a); o = vec4(mix(c.rgb, r * c.a, f), c.a);
}`;
function voInicia() {
  try {
    const c = document.createElement('canvas'), g = c.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!g) { VO.no = true; return; }
    const S = (t, s) => { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); return h; }, V = S(g.VERTEX_SHADER, '#version 300 es\nout vec2 v; void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; v = p; gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0, 1); }'), haz = f => { const p = g.createProgram(); g.attachShader(p, V); g.attachShader(p, S(g.FRAGMENT_SHADER, f)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); return { p, n: g.getUniformLocation(p, 'n'), q: g.getUniformLocation(p, 'q') }; };
    VO.p1 = haz(VO_F1); VO.p2 = haz(VO_F2); g.useProgram(VO.p2.p); g.uniform1i(g.getUniformLocation(VO.p2.p, 'm'), 1);
    g.activeTexture(g.TEXTURE1); VO.m = g.createTexture(); g.bindTexture(g.TEXTURE_2D, VO.m); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); VO.f = g.createFramebuffer(); VO.fn = 0;
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.disable(g.BLEND);
    VO.gl = g; VO.C = c; c.addEventListener('webglcontextlost', () => { VO.gl = null; VO.no = true; });
  } catch (e) { VO.no = true; }
}
function voFicha(x, y, R, pinta) {   // pinta() dibuja con el ctx global alrededor de (x, y); devuelve false si no toca esculpir (y entonces no ha dibujado nada)
  if (VO.on || VO.no || OPT.fx === 'bajo' || (VO.n > VO.tope && ctx === mainCtx)) return false; VO.n++; if (!VO.gl) { voInicia(); if (!VO.gl) return false; }
  const T = ctx.getTransform(), z = Math.hypot(T.a, T.b), h = R * 5, t0 = performance.now(), px = z * h * 2, n = VO.tope < 12 || px <= 240 ? 256 : px <= 360 ? 384 : 512, k = n / (h * 2), O = ctx, al = O.globalAlpha; let A = VO.A; if (!A) { A = VO.A = document.createElement('canvas'); A._g = A.getContext('2d'); }
  if (A.width !== n) A.width = A.height = n; const a = A._g; a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, n, n); a.save(); a.setTransform(k, 0, 0, k, n / 2 - x * k, n / 2 - y * k);
  VO.on = true; ctx = a; try { pinta(); } finally { ctx = O; VO.on = false; a.restore(); }
  const g = VO.gl, sal = im => { O.save(); O.globalAlpha = al; O.imageSmoothingQuality = 'high'; O.drawImage(im, x - h, y - h, h * 2, h * 2); O.restore(); return true; }; if (VO.C.width !== n) { VO.C.width = VO.C.height = n; g.viewport(0, 0, n, n); } try { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, A); } catch (e) { VO.A = null; return sal(A); }   // archivo local con imágenes: no se puede leer y sale sin luz
  g.generateMipmap(g.TEXTURE_2D); g.bindFramebuffer(g.FRAMEBUFFER, VO.f); if (VO.fn !== n) { VO.fn = n; g.activeTexture(g.TEXTURE1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, n, n, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.activeTexture(g.TEXTURE0); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, VO.m, 0); }
  for (const P of [VO.p1, VO.p2]) { if (P === VO.p2) g.bindFramebuffer(g.FRAMEBUFFER, null); g.useProgram(P.p); g.uniform1f(P.n, n); g.uniform1f(P.q, k); g.drawArrays(g.TRIANGLES, 0, 3); }
  sal(VO.C); if (O === mainCtx) { VO.ms += (performance.now() - t0 - VO.ms) * 0.04; if (++VO.k > 90) { VO.k = 0; VO.tope = VO.ms > 9 ? Math.min(VO.tope, 6) : VO.ms > 4 ? Math.min(VO.tope, 11) : VO.tope; } }
  return true;
}
