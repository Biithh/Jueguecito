'use strict';
// =============================================================== Efectos en 3D de los personajes esculpidos (usa 172-tresd.js). Prefijo: t3
// Piezas con cuerpo y materia propia: tajos, ondas, bocanadas, púas, garras, cascotes, cúpulas, rayos, remolinos y marcas del suelo.
// T3_FX[k](o, f, e, t) describe cómo se ve un efecto suelto (rfx/kfx de nombre k); T3_HE[id].fx(S, e), lo que dura mientras un personaje hace algo.
// e(capa, tipo, x, y, radio, {…}) pide una pieza para este fotograma: capa 0 suelo, 1 aire; f 0-1 por dónde va; c1 luz, c2 cuerpo, c3 sombra; s semilla.
// Sale todo de las mismas listas que ya viajan por la red: el invitado ve lo mismo. Sin WebGL 2 se queda el dibujo de siempre.
const T3_FX = {}, T3F = { pool: {}, n: {}, L: [[], []], mat: {}, geo: {} };
const T3_RU = `
float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float no(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ return no(p) * .55 + no(p * 2.1 + 3.1) * .3 + no(p * 4.3 + 7.7) * .15; }
float ea(float x, float n){ return 1. - pow(1. - clamp(x, 0., 1.), n); }
uniform float F, T, S, A, AL; uniform vec4 P, Q; uniform vec3 C1, C2, C3; uniform vec3 uMira;`;
const T3_FXV = `
attribute vec4 dat; varying vec2 vU; varying vec3 vN; varying vec3 vL; varying vec4 vD; varying float vF, vY, vH; ${T3_RU}
#ifdef RAYO
vec3 HJ(float q, float se, float dx){ return vec3(h3(vec3(q, se, 1. + dx)), h3(vec3(q, se, 2. + dx)), h3(vec3(q, se, 3. + dx))) - .5; }
vec3 puntoR(float l, vec3 a, vec3 b, float se, float dx){ float kq = l * P.y * 1.5, k = floor(kq), q2 = kq * 2.6, k2 = floor(q2); float am = P.z * sin(3.1416 * clamp(l, 0., 1.)); return mix(a, b, l) + (mix(HJ(k, se, dx), HJ(k + 1., se, dx), kq - k) * 2. + mix(HJ(k2 + 40., se, dx), HJ(k2 + 41., se, dx), q2 - k2) * .45) * am * (1. + dx * .7); }
#endif
mat3 ry(float a){ float c = cos(a), s = sin(a); return mat3(c, 0., s, 0., 1., 0., -s, 0., c); }
void main(){ vU = uv; vH = 0.; vec3 p = position, n = normal; vD = dat; vF = F; vL = p;
#ifdef TAJO
  float an = A + mix(P.x, P.y, uv.x), w = P.z * pow(sin(3.1416 * clamp(uv.x * .96 + .02, 0., 1.)), .6), ra = 1. - w * (1. - uv.y); p = vec3(cos(an) * ra, P.w + Q.x * (uv.x - .5) + .05 * sin(uv.y * 3.14), sin(an) * ra); n = vec3(0., 1., 0.);
#endif
#ifdef ONDA
  float e = ea(F, P.z), ra = mix(P.w, 1., e) + Q.x * uv.y * .2 * e; float an = Q.y > 0. ? A + (uv.x - .5) * 2. * Q.y : uv.x * 6.28318, ce = Q.z > .5 ? 0. : smoothstep(-.35, .9, sin(an)); ra -= ce * uv.y * (.07 + .5 * P.x) * ra * (1. - F * F); p = vec3(cos(an) * ra, uv.y * P.x * min(1., ra * ra * 2.4) * (1. - F * F) * (Q.z > .5 || Q.w > .5 ? 1. : 0.55 + 0.9 * no(vec3(cos(an) * 4., sin(an) * 4., S + F * 3.))), sin(an) * ra); n = vec3(cos(an), .3, sin(an)); vL = p;
#endif
#ifdef BOCA
  float f = P.w > 0. ? fract(T * P.w + dat.w) : clamp(F * (1. + .35 * dat.w) - .12 * dat.w, 0., 1.), e = ea(f, 2.6); vF = f; float si = dat.z * (P.w > 0. ? sin(3.1416 * pow(f, .6)) : (.35 + .65 * ea(f * 3., 2.)) * (1. - smoothstep(.42 + .2 * dat.w, 1., f))) * Q.y;
#ifdef FUEGO
  si *= .5 + .95 * fract(dat.w * 7.3);
#endif
  vec3 c = vec3(cos(dat.x + A * step(.001, Q.z)), 0., sin(dat.x + A * step(.001, Q.z))) * dat.y * mix(Q.x, 1., e) * P.x; if (Q.z > 0.) { float g = A + (fract(dat.x / 6.28318 + .5) - .5) * Q.z; c = vec3(cos(g), 0., sin(g)) * mix(Q.x, 1., e) * P.x * (.35 + .65 * dat.y); } if (Q.z < 0.) c = vec3(cos(dat.x), 0., sin(dat.x)) * mix(Q.x, 1., e) * P.x * (.84 + .16 * dat.y);
  c.y = P.z + P.y * e * (.4 + .6 * h3(vec3(dat.xy, S))) + si * .4; vec3 q = position;
#ifdef LLAMA
  vH = q.y * .5 + .5; if (Q.w < .5) c.y -= si * .95;
#endif
#ifdef LLAMA
  float hy = q.y * .5 + .5; q.xz *= (1. - .97 * pow(hy, 1.35)) * 1.05; q.y = q.y * 2.05 + 1.1; q.x += sin(T * 7. + dat.x * 5. + hy * 3.) * .34 * hy * hy; q.z += cos(T * 6. + dat.x * 3. + hy * 2.) * .2 * hy * hy; if (Q.w > .5) { float ca = cos(A), sa = sin(A); q = vec3(ca * q.y - sa * q.x, q.z, sa * q.y + ca * q.x); }
#endif
  vec3 qo = q * 1.9 + vec3(S + dat.x * 7., -T * .9, dat.y * 9.); float d = no(qo); vec3 gr = vec3(no(qo + vec3(.25, 0., 0.)) - d, no(qo + vec3(0., .25, 0.)) - d, no(qo + vec3(0., 0., .25)) - d); p = q * si * (.84 + .34 * d) + c; n = normalize(normal - gr * (Q.w > 0. ? 2.2 : .9));
#ifdef FUEGO
  float d2_ = 1. - abs(no(qo * 2.1 + 4.) * 2. - 1.); p = q * si * (.62 + .5 * d + .3 * d2_) + c; n = normalize(normal - gr * mix(3.4, 1.6, f));
#endif
#if !defined(LLAMA) && !defined(FUEGO)
  if (P.w <= 0.) n = normalize(n * .62 + normalize(p + vec3(0., .25, 0.)) * .85);
#endif
  vL = q * 1.6 + dat.x * 5.;
#endif
#ifdef PICOS
  float f = clamp((F - dat.w * P.w) / .16, 0., 1.), su = 1. + .28 * sin(f * 3.1416) * (1. - f) - pow(1. - f, 3.), ba = 1. - smoothstep(Q.w > 0. ? Q.w : .72, 1., F); float h = dat.z * P.x * su * mix(1., ba, .999), t = position.y; vec3 dir = vec3(cos(dat.x + A), 0., sin(dat.x + A)); float ro = P.y * t + P.z * t * t * (Q.z > 0. ? smoothstep(.1, .3, F) * 1.5 : 1.); bool cr = Q.x < 0.; if (cr) { h = dat.z * P.x * su * (.4 + .85 * fract(dat.w * 7.3)); ro = P.y * t; } vec3 b = dir * (dat.y + ro * h); float g = (cr ? (t < .72 ? mix(.8, 1., t / .72) : (1. - t) / .28) * 1.25 : 1. - t * (t * .55 + .45)) * abs(Q.x) * (.6 + .4 * dat.z) * (.35 + .65 * f) * (.3 + .7 * ba); vec3 sd = vec3(-dir.z, 0., dir.x); p = b + (sd * position.x + dir * position.z) * g + vec3(0., t * h - .03 - (cr ? (1. - ba) * h * 1.1 : 0.), 0.); n = normalize(sd * normal.x + dir * normal.z + vec3(0., cr && t > .72 ? .8 : .35, 0.)); vU.y = t; vF = cr ? 9. : ba; vL = p;   // Q.x < 0: cristal tallado (prisma con punta) que sale del suelo y se vuelve a hundir entero
#endif
#ifdef ROCAS
  float ti = F * P.w, v0 = dat.z; vec3 dir = vec3(cos(dat.x), 0., sin(dat.x)); if (Q.z > 0.) { float g = A + (fract(dat.x / 6.28318) - .5) * Q.z; dir = vec3(cos(g), 0., sin(g)); } float y = P.y * v0 * ti - P.z * ti * ti * .5, tb = 2. * P.y * v0 / P.z, yb = ti > tb ? max(0., P.y * v0 * .32 * (ti - tb) - P.z * (ti - tb) * (ti - tb) * .5) : y; vec3 c = dir * (Q.x + dat.y * P.x * ea(ti / max(.01, tb * 1.25), 1.5)); c.y = yb + .02; float sz = Q.y * (.45 + .8 * dat.w) * (1. - smoothstep(.72, 1., F)); mat3 R = ry(dat.x * 9. + ti * 7. * (1. - smoothstep(tb, tb * 1.4, ti))); vec3 q = R * position; q = vec3(q.x, q.y * cos(ti * 8. + dat.x) - q.z * sin(ti * 8. + dat.x), q.y * sin(ti * 8. + dat.x) + q.z * cos(ti * 8. + dat.x)); p = q * sz + c; n = normalize(q);
  if (Q.w > .5) {   // chispa: una astilla estirada en la dirección en que vuela, con la cola fina; no rueda ni bota
    vec3 ve = normalize(dir * max(.15, P.x * (1. - ti / (tb * 1.25 + .01))) + vec3(0., (P.y * v0 - P.z * ti) * .5, 0.)), la = normalize(cross(ve, uMira)), h2 = cross(ve, la); c.y = max(y, .02); float zz = Q.y * (.5 + .7 * dat.w) * (1. - smoothstep(.3, .7, F)), co = position.x * .5 + .5; p = c + ve * position.x * zz * 3.4 + (la * position.y + h2 * position.z) * zz * .55 * (.15 + co); n = normalize(la * position.y + h2 * position.z + ve * .3);
  }
#endif
#ifdef DOMO
  p = position * vec3(1., P.x, 1.) * (1. + .03 * sin(T * 6. + position.y * 8.)); p.y += P.y; n = normal; vL = position;
#endif
#ifdef SUELO
  p = vec3(position.x, .004, position.z); vL = position; n = vec3(0., 1., 0.);
#endif
#ifdef HAZ
  float l = uv.x, an = uv.y * 6.28318, g = P.y * (.93 + .07 * sin(T * 40. + l * 14.)) * mix(Q.y, 1., smoothstep(0., .12, l)) * sqrt(max(0., 1. - pow(smoothstep(.9, 1., l), 2.))) * (1. - F); vec3 dir = vec3(cos(A), 0., sin(A)), sd = vec3(-sin(A), 0., cos(A)); p = dir * (P.x * l + Q.x) + (sd * cos(an) + vec3(0., 1., 0.) * sin(an)) * g + vec3(0., P.z, 0.); n = sd * cos(an) + vec3(0., 1., 0.) * sin(an);
#endif
#ifdef RAYO
  float l = uv.x, se = floor(T * 22.) + S, dx = dat.x; vec3 a = vec3(0., Q.x, 0.), b = vec3(P.x * cos(A), Q.y, P.x * sin(A));
  vec3 m = puntoR(l, a, b, se, dx), m0 = puntoR(max(0., l - .011), a, b, se, dx), m1 = puntoR(min(1., l + .011), a, b, se, dx); vec3 d = normalize(m1 - m0), si = normalize(cross(d, uMira));   // la cinta gira con cada codo: con el ancho siempre hacia el mismo lado parecían tablones sueltos
  float g = P.w * (1. - F * .8) * (dx > 0. ? .4 : 1.) * (.72 + .5 * no(vec3(l * P.y * 1.6, se, 5.))) * (1. - .55 * l * step(.5, dx)) * (Q.z > 0. ? smoothstep(-.03, .34, l) : 1.) * (Q.z < 0. ? smoothstep(-.03, .34, 1. - l) : 1. - .8 * smoothstep(.93, 1., l)); p = m + si * (uv.y - .5) * 2. * g; n = uMira;
#endif
#ifdef GIRO
  float l = uv.x, an = dat.x + A + l * P.y + T * P.z, ra = mix(P.x, Q.x, pow(l, .7)) * (.92 + .1 * sin(dat.x * 3. + T * 5.)); float y = l * P.w; p = vec3(cos(an) * ra, y + (uv.y - .5) * Q.y * sin(3.1416 * l), sin(an) * ra); n = vec3(cos(an), .2, sin(an));
#endif
#ifdef PILAR
  float an = uv.x * 6.28318, w = (.8 + .2 * sin(T * 30. + uv.y * 9.)) * mix(1., P.y, uv.y) * (1. + .5 * pow(1. - uv.y, 6.)); p = vec3(cos(an) * w, uv.y * P.x, sin(an) * w); n = vec3(cos(an), 0., sin(an)); vL = p;
#endif
#ifdef ASTRO
  p = vec3(position.x, 0., 0.) + vec3(0., uMira.z, -uMira.y) * -position.z * ${(1 / (T3_S * T3_S + T3_C)).toFixed(4)}; n = uMira; vU = position.xz;   // mira a la cámara
#endif
  vY = p.y; vN = normalize(n); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const T3_FXF = `
varying vec2 vU; varying vec3 vN; varying vec3 vL; varying vec4 vD; varying float vF, vY, vH; ${T3_RU}
vec3 tono(vec3 n, float k){ float l = dot(n, normalize(vec3(-.55, .78, .42))) * .5 + .5 + k; vec3 c = mix(C3, C2, smoothstep(.34, .44, l)); return mix(c, C1, smoothstep(.70, .80, l)); }
uniform vec4 uCel;
void main(){ if (gl_FragCoord.x < uCel.x || gl_FragCoord.y < uCel.y || gl_FragCoord.x > uCel.z || gl_FragCoord.y > uCel.w) discard; vec3 c = C2; float a = 1.; vec3 n = normalize(vN);
#ifdef TAJO
  float he = ea(F * P2_, 2.2), ta = smoothstep(.18, .95, F); float u = vU.x, v = vU.y; if (u > he) discard; { float pu = clamp((min(he, 1.) - u) / .2, 0., 1.); if (abs(v - .62) > .72 * sqrt(pu)) discard; } float co = (he - u), nz = no(vec3(u * 5. - T * 6., v * 11. + S, S)); float q = v * 1.15 - .1 - co * .55 - ta * 1.15 + (nz - .5) * .7; if (q < 0.) discard; c = mix(C3, C2, smoothstep(0., .28, q)); c = mix(c, C1, smoothstep(.36, .5, q + .25 * smoothstep(.72, .96, v))); a = smoothstep(0., .1, q); 
#endif
#ifdef ONDA
  float nz = fb(vec3(vL.xz * 5., vU.y * 2. - F * 5. + S)); float q = nz + .42 - vU.y * .9 - F * 1.1 * P.y; if (Q.y > 0.) q -= 1.1 * smoothstep(.55, 1., abs(vU.x * 2. - 1.));   // con q[1], solo un abanico de esa media abertura
  if (Q.z > .5) { float k = vU.x * Q.z, i = floor(k), b = abs(fract(k) - .5) * 2., al = (.28 + .72 * h3(vec3(i, S, 2.))) * (.75 + .25 * sin(T * 26. + i * 1.7)) * (1. - F * .5); if (b > .72 || vU.y > al) discard; c = mix(C2, C1, smoothstep(al - .3, al - .12, vU.y)); c = mix(c, C3, smoothstep(.5, .66, b) * .8); a = 1. - smoothstep(.55, 1., F); }   // barras de ecualizador en corro
  else if (Q.w > 2.5) { float n1 = floor(T * 20.) + S, k = vU.x * 46., i = floor(k), h1 = mix(h3(vec3(i, n1, 1.)), h3(vec3(mod(i + 1., 46.), n1, 1.)), k - i), h2 = mix(h3(vec3(i, n1, 7.)), h3(vec3(mod(i + 1., 46.), n1, 7.)), k - i), v = min(abs(vU.y - .12 - .5 * h1) / .13, abs(vU.y - .3 - .62 * h2) / .065); v /= 1. - .6 * F; if (v > 1. || q < .0) discard; c = mix(C1, C2, smoothstep(.3, .6, v)); c = mix(c, C3, smoothstep(.72, .95, v)); a = smoothstep(1., .85, v) * smoothstep(1., .75, F); }   // 3: corro de descargas
  else if (Q.w > 1.5) { float v = abs(vU.y - .22) / .2, w = abs(vU.y - .68) / (.1 * (1. - F)); if (min(v, w) > 1.) discard; c = v < 1. ? mix(C1, C2, smoothstep(.35, .75, v)) : mix(C2, C3, .25); c = mix(c, C3, v < 1. ? smoothstep(.8, .98, v) : 0.); a = (v < 1. ? 1. : .7) * smoothstep(1., .55, F); }   // 2: aro limpio con su eco
  else if (Q.w > .5) { float k = vU.x * 40. + .3 * sin(vU.x * 50.27 + S), i = mod(floor(k), 40.), g = fract(k) - .5, h1 = h3(vec3(i, S, 3.)), h2 = h3(vec3(i, S, 8.)), b = abs(g) * 2. + .5 * vU.y * h2, al = h1 < .34 ? 0. : (.2 + .75 * h1) * (1. - 1.7 * abs(g - (h2 - .5) * .6)) * (1. - smoothstep(.3, .95, F)); if (vU.y > al || b > .93) discard; vec3 pi = Q.w > 1.1 ? vec3(.56, .5, .46) : vec3(.47, .5, .68); c = mix(pi * .72, pi * 1.12, h3(vec3(i, S, 5.))); c = mix(c, pi * .42, smoothstep(.55, .8, b)); c = mix(c, C2, smoothstep(.5, .0, vU.y / al) * .75 * (1. - F)); c = mix(c, mix(pi * 1.5, C1, .5), smoothstep(al * .74, al * .8, vU.y)); }   // 1: losas que se levantan al paso de la onda
  else { if (q < .12) discard; c = mix(C3, C2, smoothstep(.12, .3, q)); c = mix(c, C1, smoothstep(.42, .6, q)); a = smoothstep(.12, .2, q); }
#endif
#ifdef FUEGO
  // explosión: del blanco al naranja, al rojo y al humo según se enfría; por dentro arde más que por el borde, y se va a jirones
  { float er = fb(vL * 1.5 + vec3(0., -vF * 2.4, S)), fr = max(dot(n, uMira), 0.), di = smoothstep(.2, .74, vF); if (er < di * .95) discard; float te = 1.34 - vF * (1.5 - Q.w) - (1. - fr) * .5 + (er - .5) * .5;
  c = mix(C3 * .62, C3, smoothstep(.02, .14, te));   // se deshace en lengüetas rojas: la costra gris de antes parecía una roca
  c = mix(c, C2, smoothstep(.34, .44, te)); c = mix(c, mix(C2, C1, .62), smoothstep(.6, .68, te)); c = mix(c, C1, smoothstep(.84, .92, te)); c = mix(c, C2, smoothstep(.09, .0, er - di * .95) * step(.02, di) * (1. - vF)); }
#elif defined(BOCA)
  float er = fb(vL * 1.7 + vec3(0., -vF * 2., S)); float di = smoothstep(.84, 1., vF) * .6; if (er < di * .8) discard;
#ifdef LLAMA
  if (Q.w < .5 && P.z <= 0. && vY < 0.) discard;
#endif
  float fr = max(dot(n, uMira), 0.); float ca = 1. - smoothstep(0., Q.w, vF); c = tono(n, (er - .5) * .14 - .11); vec3 hot = mix(C2 * 1.35 + .1, C1, smoothstep(.45, .8, fr + er * .3 - vF)); c = mix(c, hot, ca * .9); 
#ifdef LLAMA
  float k = vH * .6 + (1. - fr) * .62 + (er - .5) * .22; c = mix(C1, C2, smoothstep(.4, .5, k)); c = mix(c, C3, smoothstep(.8, .9, k)); 
#endif
#ifndef LLAMA
  c = mix(c, mix(C2, C3, Q.w > 0. ? .8 : .25), smoothstep(.44, .3, fr)); if (Q.w <= 0.) { c = mix(c, C1, .35); a *= 1. - .75 * smoothstep(.45, 1., vF); }   // polvo: bolas blandas que se aclaran, no piedras
#endif
   c = mix(c, C1, smoothstep(.1, 0., er - di * .8) * step(.02, di) * .6); 
#endif
#ifdef PICOS
  if (vF > 5. && vL.y < 0.) discard; float t = vU.y, fr = abs(dot(n, uMira)); float nz = no(vec3(vL.xz * 3. + vD.x * 5., t * 6.)); c = tono(n, (nz - .5) * .3 + t * .18 - .1); c = mix(c, C3 * .5, smoothstep(.35, .05, t) * .7); c = mix(c, C1, smoothstep(.72, 1., t) * .8); c = mix(c, C1 * 1.1, smoothstep(.3, .0, fr) * Q.y); if (nz > vF + .25) discard; if (vF > 5.) { c = mix(tono(n, t * .25 - .1), C3 * .8, smoothstep(.3, .0, t) * .75); c = mix(c, C1, smoothstep(.7, .74, t) * .4); }
#endif
#ifdef ROCAS
  c = tono(n, 0.); c = mix(c, C3 * .5, smoothstep(.3, .1, abs(dot(n, uMira))));
#endif
#ifdef DOMO
  float fr = 1. - abs(dot(n, uMira)), nz = fb(vL * P.w + vec3(0., -T * .8, S)); float q = pow(fr, P.z) + (nz - .5) * .75 * (1. - .4 * fr) + Q.x; q *= AL; if (q < .22) discard; c = mix(C3, C2, smoothstep(.22, .5, q)); c = mix(c, C1, smoothstep(.72, .95, q)); a = smoothstep(.22, .34, q) * Q.y;
#endif
#ifdef SUELO
  vec2 p = vL.xz; float d = length(p), an = atan(p.y, p.x); a = 0.;
 #ifdef GRIETA
  // suelo roto: rajas que nacen del golpe, quiebran y se afilan hacia fuera, con alguna rama; el fondo brilla un instante y el labio de abajo coge la luz
  float ab = ea(F * 9., 2.), va = 1. - smoothstep(.0, .3, F * 1.15 + d * .45 - .62), nn = floor(clamp(P.x * .62, 4., 9.)), me = -9., gw = 1., sd = 0., pxg = fwidth(p.x);
  for (int i = 0; i < 9; i++) { float k = float(i); if (k >= nn) break; float a0 = (k + .7 * (h3(vec3(k, S, 1.)) - .5)) / nn * 6.28318 + S, L = (.66 + .34 * h3(vec3(k, S, 2.))) * ab, z = d * 10. + k * 3., z0 = floor(z), zf = smoothstep(0., 1., z - z0), hA = h3(vec3(z0, S, k)), hB = h3(vec3(z0 + 1., S, k)), wb = mix(hA, hB, zf) - .5, pen = (hB - hA) * 6. * (z - z0) * (1. - z + z0) * 1.5 / (d + .12) * d;
    float dd = mod(an - a0 + 3.14159, 6.28318) - 3.14159 - wb * .15 / (d + .12), w = .05 * (1. - .5 * smoothstep(.16, .5, F)) * pow(max(0., 1. - d / max(L, .01)), .7) * smoothstep(-.06, .3, d) * (.55 + .6 * h3(vec3(k, S, 4.)));
    if (d < L && abs(dd) < 1.5) { float x = w - d * abs(sin(dd)) / sqrt(1. + pen * pen); if (x / max(w, .001) > me) { me = x / max(w, .001); gw = w; sd = sign(dd); } }
    float r0 = (.26 + .3 * h3(vec3(k, S, 5.))) * ab, sg = h3(vec3(k, S, 6.)) > .5 ? 1. : -1., d2_ = dd - sg * (d - r0) * 1.5 / (d + .2), w2 = .034 * smoothstep(L * .95, r0, d); if (d > r0 && d < L * .95 && abs(d2_) < 1.5) { float p2 = pen + sg * 1.5 * (r0 + .2) / ((d + .2) * (d + .2)) * d, x = w2 - d * abs(sin(d2_)) / sqrt(1. + p2 * p2); if (x / max(w2, .001) > me) { me = x / max(w2, .001); gw = w2; sd = sign(d2_); } } }
  float luB = P.y * (1. - smoothstep(.1, .42, F)) * (1. - .8 * d), bl = pxg * 1.2 / max(gw, .0005), lado = sd * dot(vec2(-sin(an), cos(an)), vec2(-.5, -.8)); if (me < -.55 - bl) discard;
  if (me > 0.) { vec3 so = Q.w > 0. ? Q.rgb : C3 * .3; float ar = sd * cos(an); c = mix(so * .62, so * .26, smoothstep(.1, .7, me)); if (ar < 0.) c = mix(so * 1.25, c, smoothstep(.15, .5, me));   // la pared de arriba se ve desde la cámara: coge luz y hace que la raja tenga hondura
    float lk = smoothstep(.12, .42, luB) * smoothstep(0., .18, me); c = mix(c, C2, lk); c = mix(c, C1, lk * smoothstep(.45, .8, me + luB * .3 - .15)); a = .95 * va * smoothstep(0., max(bl, .08), me); }
  else { c = lado < 0. ? vec3(1., .93, .8) : vec3(.05, .03, .06); a = (lado < 0. ? .5 : .34) * abs(lado) * va * smoothstep(-.55, -.05, me); }
 #endif
 #ifdef CHARCO
  float am = Q.x > 0. ? Q.x : 1., bo = mix(.95, .8, am) + am * (.1 * sin(an * 5. + S) + .09 * sin(an * 9. - T * 1.7 + S * 2.) + .13 * (no(vec3(cos(an) * 3., sin(an) * 3., T * .8 + S)) - .5)); bo *= AL; bo = min(bo, .8 + .17 * (1. - exp(-max(bo - .8, 0.) * 5.))); float q = bo - d; if (q < -.03) discard; float gi = log(d + .06) * 2.6 + T * P.x; vec2 pg = mat2(cos(gi), -sin(gi), sin(gi), cos(gi)) * p; float sw = fb(vec3(pg * 2.6, T * .35 + S)); c = mix(C3, C2, smoothstep(.48, .72, sw) * P.y * smoothstep(0., .3, q + .1)); c = mix(c, C1, smoothstep(.05, 0., abs(q - .01)) * P.z); a = smoothstep(-.03, .0, q) * P.w;
 #endif
 #ifdef SURCO
  float ca = cos(A), sa = sin(A); vec2 q = vec2(p.x * ca + p.y * sa, -p.x * sa + p.y * ca); float u = (q.x + 1.) * .5, op = ea(F * P.y, 1.6), ci = 1. - smoothstep(P.z, 1., F), je = (no(vec3(u * P.w, S, 1.)) - .5) * .75 + (no(vec3(u * P.w * 2.7, S, 5.)) - .5) * .35; float env = sin(3.1416 * clamp(u / max(op, .01) * .93 + .07, 0., 1.)); float an1 = P.x * (.35 + .65 * env) * (.65 + .6 * no(vec3(u * P.w * 1.4, S, 9.))) * ci, cr = an1 - abs(q.y - je * P.x * Q.x); float ra = an1 * .5 - abs(q.y - je * P.x * Q.x - (fract(u * P.w * .8) - .25) * P.x * 2.4 * (h3(vec3(floor(u * P.w * .8), S, 2.)) > .5 ? 1. : -1.)); cr = max(cr, ra); if (u > op || u < 0. || cr < -P.x * .3) discard; c = mix(C3, C2, smoothstep(P.x * .5, P.x * .05, cr)); c = mix(c, C1, smoothstep(P.x * .16, -P.x * .05, cr) * (1. - .6 * smoothstep(.3, 1., F))); a = smoothstep(-P.x * .3, -P.x * .05, cr) * min(1., ci * 2.);
 #endif
 #ifdef SELLO
  float g = T * P.x, r = d, W = 1. + P.w; float li = 0.; li = max(li, smoothstep(.018 * W, .006 * W, abs(r - .95))); li = max(li, smoothstep(.012 * W, .004 * W, abs(r - .78))); li = max(li, smoothstep(.01 * W, .003 * W, abs(r - .5))); float se = an + g; float ru = step(.8, r) * step(r, .93); float gl = floor((se / 6.28318 + 1.) * P.y); vec2 lu = vec2(fract((se / 6.28318 + 1.) * P.y), (r - .8) / .13); vec2 lv = lu - vec2(.5, .48); float gi = mod(gl, 2.) < .5 ? step(abs(lv.x) * .9 + abs(lv.y) * .8, .34) - step(abs(lv.x) * .9 + abs(lv.y) * .8, .17) : step(abs(lv.x), .3 * (1. - lu.y)) * step(.14, lu.y) * step(lu.y, .86); li = max(li, ru * gi); float nn = P.z, a2 = mod(an - g * .7, 6.28318 / nn) - 3.14159 / nn; float pe = r * cos(a2); li = max(li, smoothstep(.014 * W, .005 * W, abs(pe - .5 * cos(3.14159 / nn))) * step(r, .52)); a2 = mod(an + g * .5, 6.28318 / nn) - 3.14159 / nn; pe = r * cos(a2); li = max(li, smoothstep(.014 * W, .005 * W, abs(pe - .76 * cos(3.14159 / nn))) * step(r, .78)); float ap = ea(F * 3., 2.); if (r > ap * 1.02) discard; float fi = smoothstep(1., .96, r) * P.w; a = max(li, fi * (.5 + .5 * r)) * AL; c = mix(C3, mix(C2, C1, li), max(li, .15)); if (a < .01) discard;
 #endif
 #ifdef LUZ
  a = pow(max(0., 1. - d), P.x) * AL; c = mix(C2, C1, pow(max(0., 1. - d), 3.)); if (a < .004) discard;
 #endif
 #ifdef QUEMA
  float q = .86 - d + (fb(vec3(p * 4., S)) - .5) * .7; if (q < 0.) discard; a = smoothstep(0., .3, q) * AL; c = mix(C3, C2, smoothstep(.55, .75, fb(vec3(p * 9., S + 3.))) * P.x);
 #endif
#endif
#ifdef HAZ
  float fr = abs(dot(n, uMira)), nz = no(vec3(vU.x * P.x * 1.5 - T * 16., vU.y * 6., S)); float q = fr * .9 + (nz - .5) * .7; if (P.w > .5) { c = mix(C2, C1, .5 * smoothstep(.7, 1., fr)); a = smoothstep(.0, .75, fr) * (1. - smoothstep(.25, 1., vU.x)) * smoothstep(0., .04, vU.x); } else { if (q < .16) discard; c = mix(C3, C2, smoothstep(.16, .36, q)); c = mix(c, C1, smoothstep(.55, .72, q)); a = smoothstep(.16, .26, q); }   // p[3] = 1: haz de foco, liso y que se apaga a lo largo
#endif
#ifdef PILAR
  float fr = abs(dot(n, normalize(vec3(uMira.x, 0., uMira.z)))), nz = fb(vec3(vL.x * 3., vU.y * P.x * .6 + T * 5., vL.z * 3. + S)); float q = fr * 1.05 + (nz - .5) * .9 - smoothstep(.55, 1., vU.y) * .8 - (1. - AL) * 1.3; if (q < .2) discard; c = mix(C3, C2, smoothstep(.2, .42, q)); c = mix(c, C1, smoothstep(.55, .8, q)); a = smoothstep(.2, .4, q) * P.z;
#endif
#ifdef RAYO
  float v = abs(vU.y - .5) * 2.; c = mix(C1, C2, smoothstep(.3, .62, v)); c = mix(c, C3, smoothstep(.7, .95, v)); a = (1. - smoothstep(.86, 1., v)) * smoothstep(1., .7, F) * (Q.z > 0. ? smoothstep(0., .2, vU.x) : Q.z < 0. ? smoothstep(0., .2, 1. - vU.x) : 1.);
#endif
#ifdef GIRO
  float nz = no(vec3(vU.x * 9. - T * 7., vU.y * 3. + vD.x, S)), v = 1. - abs(vU.y - .5) * 2.; float q = v * .9 + (nz - .5) * .9 - (1. - AL) * 1.2 - smoothstep(.8, 1., vU.x) * .5; if (q < .2) discard; c = mix(C3, C2, smoothstep(.2, .4, q)); c = mix(c, C1, smoothstep(.62, .8, q)); a = smoothstep(.2, .3, q);
#endif
#ifdef ASTRO
  vec2 p = mat2(cos(A), -sin(A), sin(A), cos(A)) * vU;
  if (P.x < -2.5) {   // ondas de sonido: tres medias lunas gordas que corren desde el centro, cada una de un color (C1, C2, C3) con el núcleo blanco. P.y media abertura
    float r = length(p), an = atan(p.y, p.x), ab = abs(an) / P.y; if (ab > 1.) discard; float pun = P.y > 3.1 ? .8 : sqrt(1. - pow(ab, 2.6)); a = 0.; c = C1;
    for (int i = 0; i < 3; i++) { float fi = float(i), q = F * 1.55 - fi * .2; if (q <= 0. || q >= 1.) continue; float k = 1. - (1. - q) * (1. - q), rk = .1 + .82 * k +  .05 * (abs(fract(an * 3.5014 + .5 * fi + .25) * 2. - 1.) - .5) * k * pun, w = (.05 + .075 * k) * pun * (1. - smoothstep(.62, 1., q)) * (1. - fi * .14), sv = (r - rk + w * .25) / max(w, .001), v = abs(sv); vec3 co = i == 0 ? C1 : i == 1 ? C2 : C3; if (v > 1.) { float es = smoothstep(-4.2, -1., sv) * step(sv, 0.) * pun * .5 * (1. - smoothstep(.5, 1., q)); if (es > a) { c = co; a = es; } continue; } float lz = .5 - .5 * sin(an + A); c = mix(co * .5, co, smoothstep(-.95, -.1, sv)); c = mix(c, mix(co, vec3(1.), .55 + .45 * lz), smoothstep(.02, .2, sv) * smoothstep(.72, .5, sv)); c = mix(c, co * .3, smoothstep(.76, .86, v)); a = max(a, smoothstep(1., .92, v)); }   // frente con cuerpo: claro por delante, en sombra por detrás y una estela de su color
    if (a < .01) discard;
  } else if (P.x < -1.5) {   // estallido de fuego: masa de bocanadas unidas que se abre, se vacía por dentro, se adelgaza y se vuelve humo. F avance, P.y bocanadas a lo ancho, P.z cuánto se vacía el centro, P.w humo al final (0-1; negativo = polvo, sin contorno)
    p *= 1.16; float bl = step(P.w, -.01), ul = max(P.w, 0.), n = clamp(floor(P.y * P.y * 1.3 + 5.), 6., 22.), k = 1. - pow(1. - min(F * 1.7, 1.), 3.), va = clamp(P.z, 0., 1.4), r0 = 1.12 / sqrt(n), me = -9., al = 0., li = 0., q0 = 0., idb = 0., ma = 0., ca = 0.; vec3 N = vec3(0., 0., 1.);
    vec2 on = (vec2(no(vec3(p * 2.1 / r0, S + F * 3.)), no(vec3(p * 2.1 / r0 + 9., S + F * 3.))) - .5) * (.22 + .4 * F) * r0;
    for (int i = 0; i < 22; i++) { float fi = float(i); if (fi >= n) break; float h1 = h3(vec3(fi, S, 1.)), h2 = h3(vec3(fi, S, 2.)), h3b = h3(vec3(fi, S, 3.)), rh = sqrt((fi + .4) / n); rh = mix(rh, va > 1. ? .84 + .16 * rh : .66 + .3 * rh, min(va, 1.) * smoothstep(0., .16, F)); float an = fi * 2.39996 + S * 1.7 + .35 * F;
      vec2 c0 = vec2(cos(an), sin(an)) * rh * (.1 + (.94 - r0 * .9) * k); float vi = clamp((F - .1 * h1 - .12 * (1. - rh) * va) / (.66 + .24 * h2), 0., 1.), rr = r0 * (.68 + .62 * h3b) * (va > 1. ? .8 : 1.) * (.45 + .55 * smoothstep(0., .14, F)) * (1. + .25 * k) * sqrt(max(0., 1. - pow(vi, 2.6))); c0.y -= (.05 + .2 * h2) * F; if (rr < .01) continue;
      vec2 d = p + on - c0; float q = 1. - dot(d, d) / (rr * rr); if (q <= 0.) continue; al = max(al, smoothstep(0., mix(.09, .09 + .5 * vi, bl), q)); ma += q * sqrt(q); ca += q * (1. - vi); float z = c0.y * .9 + rr * sqrt(q) + h2 * .05; if (z > me) { me = z; N = vec3(d / rr, sqrt(q)); li = vi; q0 = q; idb = h1; } }   // bolas de verdad: cada una con su luz, su sombra y su vida; manda la que está más cerca
    if (al <= 0.) discard; float luz = dot(normalize(N + vec3(on * 1.6, 0.)), vec3(-.42, -.6, .68)) * .5 + .5, te = 1.06 - li * 1.25 - ul * li * .5 + (idb - .5) * .16; vec3 k1, k2, k3; 
    if (bl > .5) { k1 = C1; k2 = mix(C2, C1, .25); k3 = mix(C2, C3, .7); }
    else { vec3 gr = mix(C3 * .55, vec3(.27, .24, .27), .78); k1 = gr * 1.35; k2 = gr * 1.05; k3 = gr * .62; }
    luz += (no(vec3(N.xy * 2.6 + idb * 9., S)) - .5) * .16; c = mix(k3, k2, smoothstep(.5, .57, luz)); c = mix(c, k1, smoothstep(.7, .77, luz)); c = mix(c, k3 * mix(.72, .9, bl), smoothstep(.2, .04, q0) * .85); 
    if (P.w < -.5) { float ra = length(N.xy), sg = idb > .5 ? 1. : -1., sp = abs(fract(sg * atan(N.y, N.x) / 6.2832 + ra * 1.45 + idb) - .5); c = mix(c, k3 * .82, smoothstep(.37, .41, sp) * smoothstep(.1, .2, ra) * smoothstep(.84, .74, ra) * (1. - li)); }   // P.w < -0,5: nube de voluta, con su espiral dibujada en cada bola
    if (bl < .5) {   // el fuego da luz, no la recibe: las bolas se funden y el color sale de lo gordo y lo caliente que está cada punto (blanco, amarillo, naranja, rojo); solo el humo, que nace por los bordes, tiene luz y sombra
      float fq = (P.y > 5. ? 2.7 : 1.7) / r0, n1 = no(vec3(p.x * fq, p.y * fq + F * 7., S)) + .5 * no(vec3(p.x * fq * 2.5, p.y * fq * 2.5 + F * 12., S + 4.)) - .75, g = mix(ca / (1. + ca * .62) * .78, ca * .78, smoothstep(.16, .42, F)) + (.14 * q0 - .07 + n1 * .62) * mix(1.35, 1., smoothstep(.1, .4, F)) - F * .95 - ul * F * .35 + .2;
      vec3 fu = mix(C3 * .55, C3, smoothstep(-.02, .06, g)); fu = mix(fu, mix(C3, C2, .6), smoothstep(.16, .2, g)); fu = mix(fu, C2, smoothstep(.34, .38, g)); fu = mix(fu, mix(C2, C1, .5), smoothstep(.56, .6, g)); fu = mix(fu, C1, smoothstep(.8, .85, g)); fu = mix(fu, C1, smoothstep(.07, .0, F));
      c = mix(c, fu, smoothstep(-.2, -.12, g)); } a = al * (1. - .55 * smoothstep(.72, 1., F)) * (1. - mix(.8, .92, bl) * smoothstep(mix(.55, .3, bl), 1., li));
  } else if (P.x < -.5) {   // chorro de fuego: nace en -x y corre hacia +x. P.y medio ancho al final, P.z al salir, P.w hasta dónde ha llegado (0-1), F desde dónde queda (al apagarse), Q.x lenguas más hondas, Q.y velocidad
    p *= 1.4; float u = p.x * .5 + .5, ve = Q.y > 0. ? Q.y : 1., w = mix(P.z, P.y, pow(max(u, 0.), .75)) * sqrt(max(.02, 1. - pow(1. - clamp(u / max(P.z * .55, .04), 0., 1.), 2.))); if (u < 0. || u > 1.) discard;
    float se = (no(vec3(u * 3.2 - T * 6. * ve, 1.7, S)) - .5) * w * 1.1 * u, v = abs(p.y - se) / max(w, .001);
    float cw = P.z > P.y ? max(w, P.z * .45) : P.y, n1 = no(vec3(u * 4.6 - T * 8.5 * ve, p.y / cw * 2.6, S)), n2 = no(vec3(u * 10. - T * 14. * ve, p.y / cw * 6., S + 5.));
    float q = 1.02 - v * v * .8 - u * .34 + ((n1 - .5) * 1.5 + (n2 - .5) * .55) * (.25 + u) * (1. + Q.x); q -= smoothstep(P.w - .42, P.w, u) * 1.35 + smoothstep(.76, 1., u + min(v, 1.2) * min(v, 1.2) * .2) * (1.1 + Q.x); q -= (1. - smoothstep(F - .02, F + .3, u)) * step(.001, F) * 1.6; if (q < .02) discard;
    a = smoothstep(.02, .06, q); q = q < .12 ? q : max(.12, q - Q.z); c = mix(C3 * .5, C3, smoothstep(.05, .1, q)); c = mix(c, C2, smoothstep(.27, .33, q)); c = mix(c, mix(C2, C1, .5), smoothstep(.6, .65, q)); c = mix(c, C1, smoothstep(.9, .96, q));
  } else if (P.x < 1.5) {   // estela: una sola cola que se afila hacia atrás (la cabeza está en +x)
    float u = clamp(p.x * .5 + .5, 0., 1.), w = P.y * pow(u, .8) * sqrt(max(0., 1. - pow(u, 9.))), on = .1 * sin(p.x * 7. + T * 26. + S) * (1. - u); float v = abs(p.y - on) / max(w, .001); if (v > 1. || u < .03) discard; float nz = no(vec3(p.x * 5. + T * 12., p.y * 9., S)); c = mix(C1, C2, smoothstep(.2, .55, v + (nz - .5) * .7 + (1. - u) * .5)); c = mix(c, C3, smoothstep(.66, .84, v)); a = smoothstep(1., .9, v) * smoothstep(.02, .3, u);
  } else {   // estrella de P.x puntas y filo P.y
    float an = atan(p.y, p.x), g = 6.28318 / P.x, h = abs(mod(an, g) - g * .5) / (g * .5), d = length(p), R = mix(P.y, 1., pow(h, 2.4)) * .97, v = d / R; if (v > 1.) discard; c = P.z > .5 ? C3 : mix(C1, C2, smoothstep(.34, .5, v)); if (P.z < .5) c = mix(c, C3, smoothstep(.72, .9, v)); a = smoothstep(1., .93, v);
  }
  a *= AL;
#endif
  a *= Q2A; gl_FragColor = vec4(c, 1.) * a; }`;
function t3FxGeo(k) {
  const T = TRES, mk = (pos, nor, uv, dat, ix) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor || pos.map(() => 0), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('dat', new T.Float32BufferAttribute(dat || Array(pos.length / 3 * 4).fill(0), 4)); if (ix) g.setIndex(ix); return g; };
  const malla = (nx, ny, rep = 1, da) => { const pos = [], uv = [], dat = [], ix = []; for (let q = 0; q < rep; q++) { const b = pos.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { pos.push(i / nx, j / ny, 0); uv.push(i / nx, j / ny); dat.push(...(da ? da(q) : [0, 0, 0, 0])); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = b + j * (nx + 1) + i; ix.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); } } return mk(pos, null, uv, dat, ix); };
  const copias = (G, n, da) => { const g = G.index ? G.toNonIndexed() : G, p = g.attributes.position.array, m = g.attributes.normal.array, pos = [], nor = [], uv = [], dat = []; for (let q = 0; q < n; q++) { const d = da(q); for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(m[i], m[i + 1], m[i + 2]); uv.push(0, 0); dat.push(...d); } } return mk(pos, nor, uv, dat); };
  const su = G => { const p = G.attributes.position.array, n = []; for (let i = 0; i < p.length; i += 3) { const l = Math.hypot(p[i], p[i + 1], p[i + 2]) || 1; n.push(p[i] / l, p[i + 1] / l, p[i + 2] / l); } G.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return G; };
  const r = (i, s) => srnd(i, s), [t, n0] = k.split(':'), n = +n0 || 1;
  switch (t) {
    case 'TAJO': return malla(40, 8); case 'ONDA': return malla(72, 8); case 'HAZ': return malla(26, 14); case 'PILAR': return malla(30, 12); case 'GIRO': return malla(44, 4, n, q => [q / n * TAU, 0, 0, 0]); case 'RAYO': return malla(64, 2, n, q => [q, 0, 0, 0]);
    case 'BOCA': case 'LLAMA': case 'FUEGO': return copias(su(new T.IcosahedronGeometry(1, 3)), n, q => [q * 2.39996 + r(q, 11) * 0.5, Math.sqrt((q + 0.35) / n), 0.62 + 0.5 * r(q, 12), r(q, 13)]);
    case 'PICOS': { const c = new T.ConeGeometry(1, 1, 7, 7, true); c.translate(0, 0.5, 0); const g = c.toNonIndexed(), p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const y = p[i + 1], l = Math.hypot(p[i], p[i + 2]) || 1; p[i] /= l; p[i + 2] /= l; if (y > 0.999) p[i] = p[i + 2] = 0; } return copias(g, n, q => [q / n * TAU + (r(q, 21) - 0.5) * 2.2 / n, 0.72 + 0.28 * r(q, 22), 0.62 + 0.5 * r(q, 23), r(q, 24)]); }
    case 'ROCAS': return copias(new T.IcosahedronGeometry(1, 0), n, q => [q * 2.39996 + r(q, 31), 0.35 + 0.65 * r(q, 32), 0.55 + 0.6 * r(q, 33), r(q, 34)]);
    case 'DOMO': { const g = new T.SphereGeometry(1, 48, 18, 0, TAU, 0, Math.PI / 2); g.setAttribute('dat', new T.Float32BufferAttribute(Array(g.attributes.position.count * 4).fill(0), 4)); return g; }
  }
  const g = new T.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); g.setAttribute('dat', new T.Float32BufferAttribute(Array(16).fill(0), 4)); return g;
}
const T3_SU = new Set(['GRIETA', 'CHARCO', 'SELLO', 'LUZ', 'QUEMA', 'SURCO']);
function t3FxToma(k) {
  const n = T3F.n[k] = (T3F.n[k] || 0) + 1, L = T3F.pool[k] || (T3F.pool[k] = []); if (L[n - 1]) return L[n - 1]; const T = TRES, t = k.split(':')[0];
  const U = { F: { value: 0 }, T: { value: 0 }, S: { value: 0 }, A: { value: 0 }, AL: { value: 1 }, P: { value: new T.Vector4() }, Q: { value: new T.Vector4() }, C1: { value: new T.Vector3() }, C2: { value: new T.Vector3() }, C3: { value: new T.Vector3() }, uMira: { value: new T.Vector3(0, T3_C, T3_S) }, uSuelo: { value: new T.Vector4() }, uGros: { value: 0 }, uOp: { value: 1 }, uPr: { value: 2.8 }, uCel: { value: new T.Vector4(0, 0, 9999, 9999) } };
  let m = T3F.mat[t]; if (!m) { const def = { [t]: 1 }; if (T3_SU.has(t)) def.SUELO = 1; if (t === 'LLAMA' || t === 'FUEGO') def.BOCA = 1; m = T3F.mat[t] = new T.ShaderMaterial({ vertexShader: T3_FXV, fragmentShader: 'uniform float uOp, uPr;\n#define Q2A uOp\n#define P2_ uPr\n' + T3_FXF, uniforms: {}, defines: def, transparent: true, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, depthWrite: !T3_SU.has(t) && t !== 'DOMO' && t !== 'HAZ' && t !== 'PILAR', depthTest: !T3_SU.has(t) }); }
  const mt = m.clone(); mt.uniforms = U; const g = new T.Mesh(T3F.geo[k] || (T3F.geo[k] = t3FxGeo(k)), mt), raiz = new T.Group(); raiz.add(g); g.frustumCulled = false; raiz.visible = false; T3.esc.add(raiz);
  const I = { fx: 1, n: k, M: { alto: 1, pie: 0 }, raiz, g, U, mallas: [], sz: 1 / T3_C, yaw: 0, z: 0 }; L.push(I); return I;
}
const T3_ONDAS = {};   // colores de un personaje → la forma de sus ondas (la llena 177): 0 llamas, 1 losas, 2 aro limpio, 3 descargas, 9 barras de sonido
const T3_COLS = new Map(), t3RGB = c => { if (Array.isArray(c)) return c; let v = T3_COLS.get(c); if (!v) { const n = parseInt(c.slice(1), 16); v = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; T3_COLS.set(c, v); } return v; };
// chorro de fuego desde (x, y) hacia `a`, largo L; an, medio ancho al final; bo, al salir. `hasta` 0-1 = lo que ha corrido, `ap` 0-1 = desde dónde queda al apagarse
function t3Chorro(e, capa, x, y, a, L, an, bo, s, Pa, hasta = 1, ap = 0, o) { if (L < 6) return; const h = L / 2; e(capa, 'ASTRO', x + Math.cos(a) * h, y + Math.sin(a) * h, h * 1.4, { c1: Pa.c1, c2: Pa.c2, c3: Pa.c3, f: ap, s, a, p: [-1, an / h, bo / h, hasta], q: [0, 0, 0, 0], h: 4, w: 1.05, ...o }); }
// capa 0 suelo, 1 aire (por encima de los personajes), 2 entre los personajes (ordenado con ellos no: se pinta justo antes)
function t3Fx(capa, k, x, y, r, o) {
  const V = T3F.V; if (!V || r < 2 || !cdSee(x, y, r * 1.6 + 60) || T3F.cu > (OPT.fx === 'bajo' ? 26 : 90)) return; T3F.cu++; if (OPT.fx === 'bajo' && o.bajo === 0) return; const I = t3FxToma(k), U = I.U, u = U.P.value, q = U.Q.value; I.x = x; I.y = y;
  U.F.value = o.f || 0; U.T.value = o.t === undefined ? T3F.t : o.t; U.S.value = (o.s || 0) % 97; U.A.value = o.a || 0; U.AL.value = o.al === undefined ? 1 : o.al; u.set(...(o.p || [0, 0, 0, 0])); q.set(...(o.q || [0, 0, 0, 0])); if (k === 'GRIETA' && !q.w) { const s = t3RGB(t3Mat().c3); q.set(s[0], s[1], s[2], 1); } if (k === 'ONDA' && !q.z && !q.w) { const e = T3_ONDAS[(o.c2 || '') + (o.c3 || '')] || 0; if (e === 9) q.z = 72; else q.w = e; } U.C1.value.set(...t3RGB(o.c1 || '#ffffff')); U.C2.value.set(...t3RGB(o.c2 || '#ffc040')); U.C3.value.set(...t3RGB(o.c3 || '#a03010')); U.uOp.value = o.op === undefined ? 1 : o.op; U.uPr.value = o.pr || 2.8; I.z = o.z || 0;
  const bo = k[0] === 'B' || k[1] === 'L' || k[0] === 'F', w = o.w || (bo && o.p ? Math.max(1.1, o.p[0] + 1.15 * o.q[1] + (o.q[3] > 0.5 && k[1] === 'L' ? 1.8 * o.q[1] : 0)) : 1.1), h = o.h || 0; I.lado = r * 2 * w + h * T3_S; I.pf = (r * w + h * T3_S) / I.lado; I.esc = r; I.alto = r; const qm = T3.q || 1; I.fino = Math.min(1, (o.px || (OPT.fx === 'bajo' ? 260 : 560)) / (I.lado * qm)) * (o.fino || 1); I.suma = o.suma; I.corte = k[0] === 'G' && k[1] === 'R' ? t3Abanico(x, y, r) : null; V.push(I); T3F.L[capa].push(I); return I;
}
function t3FxPrepara(V, t) {
  T3F.V = V; T3F.t = t; T3F.cu = 0; for (const k in T3F.n) { T3F.n[k] = 0; for (const I of T3F.pool[k]) I.raiz.visible = false; } for (const L of T3F.L) L.length = 0;
  T3F.en = 1; for (const Q of T3.hv) { if (!Q._t3p && Q.c) { Q._t3p = 1; for (const n in T3_PD) if (T3_PD[n] === Q.c.id) t3Pide(T3_HE[n].m); for (const n of { rockera: ['altavoz'], chef: ['cuchillo', 'tarta'], medico: ['jeringa'] }[Q.c.id] || []) t3Pide(T3_HE[n].m); }   // las piezas de su ulti se piden en cuanto aparece
    const I = Q._t3h, D = I && T3_HE[I.id]; if (D && D.fx) D.fx(I.S, t3Fx, t); }
  for (const L of [KFX, RFX]) for (const o of L) { const h = T3_FX[o.k]; if (!h || o.t < 0 || !(o.life > 0)) { o._f3 = 0; continue; } o._f3 = T3.f; h(o, clamp(o.t / o.life, 0, 1), t3Fx, t); }
  if (typeof t3Sueltos === 'function') t3Sueltos(t3Fx, t); T3F.en = 0;
}
// hasta dónde llega una rotura del suelo en cada dirección: se para en muros, rocas y edificios (se calcula una vez por sitio). null = nada la corta
const T3_AB = new Map();
function t3Abanico(x, y, r) {
  const k = Math.round(x) + ',' + Math.round(y) + ',' + Math.round(r) + ',' + curBiome; let v = T3_AB.get(k); if (v !== undefined) return v; if (T3_AB.size > 60) T3_AB.clear(); v = null;
  const n = r > 120 ? 72 : 40, L = []; let hay = 0; for (let i = 0; i < n; i++) { const a = i * TAU / n, d = rayClip(x, y, a, r * 1.15); if (d < r * 1.1) hay = 1; L.push(Math.cos(a) * d, Math.sin(a) * d); } if (hay) v = L; T3_AB.set(k, v); return v;
}
function t3FxPinta(capa, cx, cy) { const g = ctx; for (const I of T3F.L[capa]) { if (I.f !== T3.f) continue; if (I.corte) { const L = I.corte; g.save(); g.beginPath(); for (let i = 0; i < L.length; i += 2) g.lineTo(I.x - cx + L[i], I.y - cy + L[i + 1]); g.closePath(); g.clip(); t3Copia(g, I, I.x - cx, I.y - cy); g.restore(); continue; } if (I.suma) g.globalCompositeOperation = 'lighter'; t3Copia(g, I, I.x - cx, I.y - cy); if (I.suma) g.globalCompositeOperation = 'source-over'; } }
