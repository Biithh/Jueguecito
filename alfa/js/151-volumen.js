// Volumen de las fichas: cada personaje se dibuja en un lienzo aparte y se ilumina como una figura esculpida, con la misma luz que los mapas y los enemigos modelados
// (sol cálido arriba a la izquierda, cielo azulado, brillo y sombra en los recovecos). No cambia ningún dibujo de HEROES: solo la luz.
// El relieve sale del propio dibujo: la silueta desenfocada da el bulto y los detalles claros sobresalen de los oscuros. Con efectos en básico o sin WebGL 2 se ve el dibujo de siempre.
const VO = { on: false, gl: null, no: false, A: null, n: 0 };   // n: fichas esculpidas en este fotograma (tope 14)
const VO_FS = `#version 300 es
precision highp float; uniform sampler2D u; uniform float n, q; in vec2 v; out vec4 o;
vec4 B(vec2 p, float r) { float l = max(0., log2(r)); vec4 s = textureLod(u, p, l) * 2.; float e = r / n; for (int i = 0; i < 8; i++) { float a = float(i) * .7853982 + .3; s += textureLod(u, p + vec2(cos(a), sin(a)) * e, l); } return s / 10.; }
float Y(vec4 c) { return dot(c.rgb, vec3(.3, .55, .15)); }
float H(vec2 p) { vec4 a = B(p, 1.1 * q), b = B(p, 3.4 * q); float g = B(p, 6.5 * q).a, m = b.a; return 7.5 * smoothstep(.12, 1., g) + 2.6 * smoothstep(.25, 1., m) + 2.1 * (Y(a) - Y(b)) + 1.1 * Y(a); }
void main() {
  vec4 c = texture(u, v); if (c.a < .004) { o = vec4(0); return; }
  float e = .9 * q / n; vec2 g = vec2(H(v + vec2(e, 0)) - H(v - vec2(e, 0)), H(v + vec2(0, e)) - H(v - vec2(0, e))) / 1.8; vec3 N = normalize(vec3(-g * 1.3, 1.));
  vec4 b1 = B(v, 1.6 * q), b2 = B(v, 3.6 * q); vec3 k = c.rgb / c.a, w = b2.rgb / max(b2.a, .01); float y = dot(k, vec3(.3, .55, .15)), yw = dot(w, vec3(.3, .55, .15)), li = smoothstep(.10, .34, yw - y) * smoothstep(.42, .12, y);
  k = mix(k, w * .50, li * .7); k = pow(max(k, 0.), vec3(2.2)); k += .003;
  vec3 L = normalize(vec3(-.60, -.66, .72)); float d = max(dot(N, L), 0.), s = pow(max(dot(N, normalize(L + vec3(0, 0, 1))), 0.), 34.), sky = .5 + .5 * N.z, bo = pow(1. - N.z, 2.);
  float piel = smoothstep(.02, .16, k.r - k.g) * smoothstep(.0, .10, k.g - k.b) * smoothstep(.22, .5, k.g);   // la piel deja pasar la luz: la cara no se apaga al mirar hacia la sombra
  float ao = 1. - .42 * smoothstep(.0, .20, yw - Y(b1) / max(b1.a, .01)) - .34 * (1. - smoothstep(.45, 1., b2.a));
  vec3 r = k * (vec3(1.86, 1.70, 1.40) * d + vec3(.40, .42, .54) * sky + vec3(.62, .56, .52) * max(dot(N, vec3(.52, .52, .68)), 0.) * (.55 + .8 * piel)) * ao + vec3(1., .95, .85) * s * (.05 + .42 * dot(k, vec3(.33))) + k * vec3(.5, .6, 1.) * bo * .35 * max(0., -N.x - N.y);
  r = r * 1.02 / (1. + .16 * r); r = pow(r, vec3(1. / 2.2)); float f = smoothstep(.55, .95, c.a); o = vec4(mix(c.rgb, r * c.a, f), c.a);
}`;
function voInicia() {
  try {
    const c = document.createElement('canvas'), g = c.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!g) { VO.no = true; return; }
    const S = (t, s) => { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); return h; }, p = g.createProgram();
    g.attachShader(p, S(g.VERTEX_SHADER, '#version 300 es\nout vec2 v; void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; v = p; gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0, 1); }')); g.attachShader(p, S(g.FRAGMENT_SHADER, VO_FS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
    g.useProgram(p); g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.disable(g.BLEND);
    VO.gl = g; VO.C = c; VO.un = g.getUniformLocation(p, 'n'); VO.uq = g.getUniformLocation(p, 'q'); c.addEventListener('webglcontextlost', () => { VO.gl = null; VO.no = true; });
  } catch (e) { VO.no = true; }
}
function voFicha(x, y, R, pinta) {   // pinta() dibuja con el ctx global alrededor de (x, y); devuelve false si no toca esculpir (y entonces no ha dibujado nada)
  if (VO.on || VO.no || OPT.fx === 'bajo' || (VO.n > 14 && ctx === mainCtx)) return false; VO.n++; if (!VO.gl) { voInicia(); if (!VO.gl) return false; }
  const T = ctx.getTransform(), z = Math.hypot(T.a, T.b), h = R * 5, n = z * h * 2 > 190 ? 512 : 256, k = n / (h * 2), O = ctx, al = O.globalAlpha; let A = VO.A; if (!A) { A = VO.A = document.createElement('canvas'); A._g = A.getContext('2d'); }
  if (A.width !== n) A.width = A.height = n; const a = A._g; a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, n, n); a.save(); a.setTransform(k, 0, 0, k, n / 2 - x * k, n / 2 - y * k);
  VO.on = true; ctx = a; try { pinta(); } finally { ctx = O; VO.on = false; a.restore(); }
  const g = VO.gl, sal = im => { O.save(); O.globalAlpha = al; O.imageSmoothingQuality = 'high'; O.drawImage(im, x - h, y - h, h * 2, h * 2); O.restore(); return true; }; if (VO.C.width !== n) { VO.C.width = VO.C.height = n; g.viewport(0, 0, n, n); } try { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, A); } catch (e) { VO.A = null; return sal(A); }   // archivo local con imágenes: no se puede leer y sale sin luz
  g.generateMipmap(g.TEXTURE_2D); g.uniform1f(VO.un, n); g.uniform1f(VO.uq, k); g.drawArrays(g.TRIANGLES, 0, 3);
  return sal(VO.C);
}
