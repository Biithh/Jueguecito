// 156-sonido.js — sonido por capas (prefijo «au»). Cada efecto se calcula una vez (ruido filtrado, resonancias, cuerdas pulsadas) y luego solo se reproduce.
// Con OPT.snd = 'clasico' suena como antes. No carga archivos: todo se calcula, así que funciona al abrir el juego con doble clic.
const AU_SR = 44100;

function auTaller() {   // va entero dentro de una función para poder calcularse en un hilo aparte sin parar el juego
  const AU_SR = 44100;
  // ---------------------------------------------------------------- piezas de síntesis (sin nada del juego: se pueden probar fuera)
  const auF = (f, u) => typeof f === 'function' ? f(u) : f;
  function auEnv(u, tt, o) { const a = o.a || 0.002, c = o.c === undefined ? 5 : o.c; return (tt < a ? tt / a : Math.exp(-c * u)) * Math.min(1, (1 - u) * 12); }   // ataque corto, caída exponencial y cierre sin chasquido
  function auN(b, t0, dur, amp, o) {   // ruido por un filtro que se mueve: t 'l' grave, 'h' agudo, 'b' banda; f0→f1 en Hz; q resonancia
    let i0 = Math.floor(t0 * AU_SR), n = Math.floor(dur * AU_SR), lo = 0, bd = 0; const q = 1 / (o.q || 0.8), f0 = o.f0, f1 = o.f1 || f0, r = typeof f0 === 'function' ? null : f1 / f0; let g = 0;
    for (let i = 0; i < n && i0 + i < b.length; i++) {
      const u = i / n; if (i % 16 === 0) { const f = r === null ? f0(u) : f0 * Math.pow(r, Math.pow(u, o.k || 0.6)); g = 2 * Math.sin(Math.PI * Math.min(0.16, f / AU_SR)); }
      const x = Math.random() * 2 - 1, hi = x - lo - q * bd; bd += g * hi; lo += g * bd; const s = o.t === 'h' ? hi : o.t === 'b' ? bd * q : lo;
      if (i0 + i >= 0) b[i0 + i] += s * amp * (o.e ? o.e(u) : auEnv(u, i / AU_SR, o));
    }
  }
  function auO(b, t0, dur, amp, o) {   // oscilador: w 's' seno, 't' triángulo, 'z' sierra, 'q' cuadrada (sin dientes digitales); f0→f1; fm/fr = timbre metálico; v/vr = vibrato
    const i0 = Math.floor(t0 * AU_SR), n = Math.floor(dur * AU_SR), f0 = o.f0, f1 = o.f1 || f0, w = o.w || 's'; let p = o.p || 0, m = 0;
    const blep = (t, d) => t < d ? (t /= d, t + t - t * t - 1) : t > 1 - d ? (t = (t - 1) / d, t * t + t + t + 1) : 0;
    for (let i = 0; i < n && i0 + i < b.length; i++) {
      const u = i / n, tt = i / AU_SR; let f = typeof f0 === 'function' ? f0(u) : f1 + (f0 - f1) * Math.exp(-(o.k || 4) * u); if (o.v) f *= 1 + o.v * Math.sin(TAU_AU * (o.vr || 6) * tt);
      let ph = p; if (o.fm) { m += f * (o.fr || 1.41) / AU_SR; ph += o.fm * Math.exp(-(o.fc || 3) * u) * Math.sin(TAU_AU * m); } p += f / AU_SR; if (p >= 1) p -= 1; ph -= Math.floor(ph); const d = f / AU_SR;
      const s = w === 's' ? Math.sin(TAU_AU * ph) : w === 't' ? 1 - 4 * Math.abs(ph - 0.5) : w === 'z' ? 2 * ph - 1 - blep(ph, d) : (ph < 0.5 ? 1 : -1) + blep(ph, d) - blep((ph + 0.5) % 1, d);
      b[i0 + i] += s * amp * (o.e ? o.e(u) : auEnv(u, tt, o));
    }
  }
  const TAU_AU = Math.PI * 2;
  function auM(b, t0, amp, L, a) {   // cuerpo que resuena: [Hz, fuerza, segundos]; por recurrencia, que es mucho más rápida que un seno por muestra
    const i0 = Math.max(0, Math.floor(t0 * AU_SR)), at = Math.max(1, (a || 0.0008) * AU_SR); for (const [f, g, d] of L) { const n = Math.min(b.length - i0, Math.floor(d * 6 * AU_SR)), w = TAU_AU * f / AU_SR, r = Math.exp(-1 / (d * AU_SR)), c = 2 * r * Math.cos(w), r2 = r * r, ph = Math.random() * TAU_AU; let y1 = Math.sin(ph - w) / r, y2 = Math.sin(ph - 2 * w) / r2; if (w > 2.8) continue; for (let i = 0; i < n; i++) { const y = c * y1 - r2 * y2; y2 = y1; y1 = y; b[i0 + i] += y * amp * g * (i < at ? i / at : 1); } }
  }
  function auK(b, t0, f, dur, amp, br, dr) {   // cuerda pulsada: br brillo 0-1, dr distorsión
    const N = Math.max(2, Math.round(AU_SR / f)), L = new Float32Array(N); let y = 0; for (let i = 0; i < N; i++) { y += (Math.random() * 2 - 1 - y) * (br || 0.5); L[i] = y; } let j = 0; const n = Math.floor(dur * AU_SR), i0 = Math.floor(t0 * AU_SR), g = Math.pow(0.02, 1 / (f * dur));
    for (let i = 0; i < n && i0 + i < b.length; i++) { const k = (j + 1) % N, s = L[j]; L[j] = (L[j] + L[k]) * 0.5 * g; j = k; const e = Math.min(1, (n - i) / 400); b[i0 + i] += (dr ? Math.tanh(s * dr) : s) * amp * e; }
  }
  function auG(b, t0, dur, n, fn) { for (let i = 0; i < n; i++) fn(t0 + dur * Math.random(), i / n); }   // granos sueltos repartidos al azar
  const auRz = (a, b) => a + (b - a) * Math.random();
  function auSat(b, k) { for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * k); }
  function auLp(b, f) { const k = 1 - Math.exp(-TAU_AU * f / AU_SR); let y = 0; for (let i = 0; i < b.length; i++) b[i] = y += (b[i] - y) * k; }
  function auFin(b, pico) { let m = 0, y = 0, x0 = 0; for (let i = 0; i < b.length; i++) { const x = b[i]; y = x - x0 + 0.9975 * y; x0 = x; b[i] = y; const v = Math.abs(y); if (v > m) m = v; } const k = pico / (m || 1), n = Math.min(300, b.length); for (let i = 0; i < b.length; i++) b[i] *= k; for (let i = 0; i < n; i++) b[b.length - 1 - i] *= i / n; return b; }
  const auCamp = (u, p = 0.35) => u < p ? Math.sin(u / p * Math.PI / 2) ** 2 : Math.cos((u - p) / (1 - p) * Math.PI / 2) ** 2;   // campana: entra y sale (aire que pasa)
  const auMetal = (f, d) => [[f, 1, d], [f * 1.506, 0.7, d * 0.8], [f * 2.27, 0.55, d * 0.62], [f * 2.93, 0.4, d * 0.5], [f * 3.86, 0.3, d * 0.36], [f * 5.12, 0.2, d * 0.24]];
  const auCris = (f, d) => [[f, 1, d], [f * 2.32, 0.5, d * 0.6], [f * 4.25, 0.28, d * 0.35], [f * 6.63, 0.14, d * 0.2]];
  const auCamp2 = (f, d) => [[f, 1, d], [f * 2, 0.45, d * 0.7], [f * 3.01, 0.22, d * 0.45], [f * 4.17, 0.13, d * 0.3]];
  const auPenta = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
  
  // ---------------------------------------------------------------- recetas: [segundos, pico, función]
  const AU_R = {
    // golpes
    punch: [0.34, 0.5, b => { const r = auRz(0.92, 1.1); auO(b, 0, 0.26, 1, { f0: 165 * r, f1: 46 * r, k: 9, c: 5 }); auN(b, 0, 0.1, 1.1, { t: 'l', f0: 3200, f1: 350, c: 5, a: 0.001 }); auN(b, 0.004, 0.07, 0.5, { t: 'b', f0: 950 * r, q: 1.6, c: 4 }); auM(b, 0, 0.25, [[215 * r, 1, 0.045], [348 * r, 0.6, 0.03]]); auSat(b, 1.7); }],
    jab: [0.2, 0.26, b => { const r = auRz(0.9, 1.15); auN(b, 0, 0.07, 0.5, { t: 'b', f0: 1500, f1: 700, q: 0.9, e: u => auCamp(u, 0.6) }); auO(b, 0.03, 0.15, 0.9, { f0: 190 * r, f1: 62 * r, k: 9, c: 6 }); auN(b, 0.03, 0.06, 1, { t: 'l', f0: 3000, f1: 500, c: 5, a: 0.001 }); auSat(b, 1.4); }],
    maza: [0.5, 0.46, b => { const r = auRz(0.92, 1.08); auN(b, 0, 0.12, 0.35, { t: 'b', f0: 500, f1: 900, e: u => auCamp(u, 0.75) }); auO(b, 0.06, 0.34, 1, { f0: 130 * r, f1: 38, k: 8, c: 5 }); auN(b, 0.06, 0.14, 1, { t: 'l', f0: 2000, f1: 260, c: 5, a: 0.001 }); auM(b, 0.06, 0.14, auMetal(330 * r, 0.09)); auSat(b, 1.7); }],
    hit: [0.09, 0.15, b => { const r = auRz(0.85, 1.2); auN(b, 0, 0.05, 0.8, { t: 'b', f0: 2100 * r, f1: 900, q: 1, c: 5, a: 0.0008 }); auO(b, 0, 0.08, 0.9, { f0: 290 * r, f1: 110, k: 7, c: 5 }); }],
    kill: [0.24, 0.13, b => { const r = auRz(0.85, 1.2); auN(b, 0, 0.2, 0.7, { t: 'l', f0: 2600, f1: 260, c: 5 }); auO(b, 0, 0.13, 0.9, { f0: 520 * r, f1: 95, k: 6, c: 4 }); auG(b, 0.02, 0.12, 5, t => auO(b, t, 0.03, 0.25, { f0: auRz(300, 900), f1: 200, c: 5 })); }],
    hurt: [0.32, 0.42, b => { auO(b, 0, 0.24, 1, { f0: 170, f1: 52, k: 6, c: 5 }); auN(b, 0, 0.1, 1, { t: 'l', f0: 1700, f1: 300, c: 5 }); auO(b, 0.01, 0.26, 0.3, { w: 'z', f0: 168, f1: 84, k: 3, c: 5 }); auO(b, 0.01, 0.26, 0.25, { w: 'z', f0: 179, f1: 87, k: 3, c: 5 }); auSat(b, 1.4); auLp(b, 1900); }],
    kick: [0.22, 0.4, b => { auO(b, 0, 0.2, 1, { f0: 165, f1: 44, k: 10, c: 5 }); auN(b, 0, 0.012, 0.5, { t: 'h', f0: 2500, c: 4 }); }],
    hat: [0.07, 0.07, b => auN(b, 0, 0.06, 1, { t: 'h', f0: 7500, c: 6 })],
    bigclap: [1.1, 0.7, b => { for (const t of [0, 0.007, 0.016]) auN(b, t, 0.07, 1, { t: 'b', f0: 1500, f1: 900, q: 0.9, c: 6, a: 0.0006 }); auO(b, 0.01, 0.6, 0.9, { f0: 120, f1: 30, k: 6, c: 5 }); auN(b, 0.02, 1, 0.6, { t: 'l', f0: 1400, f1: 140, c: 5 }); auSat(b, 1.8); }],
    // aire y filos
    dash: [0.34, 0.2, b => { const r = auRz(0.9, 1.15); auN(b, 0, 0.33, 1, { t: 'b', f0: u => r * (420 + 1700 * Math.sin(Math.PI * Math.pow(u, 0.7))), q: 1.1, e: u => auCamp(u, 0.3) }); auN(b, 0, 0.3, 0.4, { t: 'l', f0: 500, f1: 200, e: u => auCamp(u, 0.35) }); auLp(b, 2600); }],
    throw: [0.2, 0.16, b => { const r = auRz(0.9, 1.15); auN(b, 0, 0.19, 1, { t: 'b', f0: u => r * (500 + 1100 * Math.sin(Math.PI * u)), q: 1.3, e: u => auCamp(u, 0.4) }); auLp(b, 2600); }],
    sword: [0.32, 0.15, b => { const r = auRz(0.9, 1.12); auN(b, 0, 0.17, 1, { t: 'b', f0: u => r * (1300 + 3600 * Math.sin(Math.PI * Math.pow(u, 0.8))), q: 1.5, e: u => auCamp(u, 0.45) }); auM(b, 0.05, 0.1, [[2730 * r, 1, 0.07], [4110 * r, 0.7, 0.05], [6290 * r, 0.4, 0.03]], 0.02); auLp(b, 4200); }],
    swing: [0.24, 0.13, b => { auN(b, 0, 0.23, 1, { t: 'b', f0: u => 700 + 1900 * Math.sin(Math.PI * Math.pow(u, 0.8)), q: 1.2, e: u => auCamp(u, 0.45) }); auLp(b, 3000); }],
    knife: [0.13, 0.1, b => { const r = auRz(0.9, 1.15); auN(b, 0, 0.1, 1, { t: 'b', f0: u => r * (2300 + 3600 * u), q: 1.6, e: u => auCamp(u, 0.4) }); auM(b, 0.01, 0.12, [[3950 * r, 1, 0.03], [5830 * r, 0.6, 0.02]]); auLp(b, 6000); }],
    boomer: [0.36, 0.15, b => { const r = auRz(0.92, 1.1); auN(b, 0, 0.35, 1, { t: 'b', f0: u => r * (900 + 700 * Math.sin(TAU_AU * 5.2 * u)), q: 1.6, e: u => auCamp(u, 0.2) * (0.45 + 0.55 * Math.sin(TAU_AU * 5.2 * u) ** 2) }); auLp(b, 2800); }],
    spin: [0.42, 0.19, b => { auN(b, 0, 0.41, 1, { t: 'b', f0: u => 600 + 1700 * u + 420 * Math.sin(TAU_AU * 6 * u), q: 1.8, e: u => auCamp(u, 0.6) * (0.55 + 0.45 * Math.sin(TAU_AU * 6 * u)) }); auO(b, 0, 0.4, 0.13, { f0: u => 190 + 420 * u, w: 't', e: u => auCamp(u, 0.6) }); auLp(b, 2600); }],
    claw: [0.2, 0.24, b => { const r = auRz(0.88, 1.14); [0, 0.018, 0.036].forEach((t, i) => auN(b, t, 0.09, 0.9 - i * 0.16, { t: 'b', f0: r * (3900 - i * 500), f1: 1200, q: 1.3, c: 3.5, a: 0.004 })); auO(b, 0.02, 0.12, 0.5, { f0: 170 * r, f1: 70, c: 5 }); auN(b, 0.02, 0.08, 0.5, { t: 'l', f0: 1000, f1: 300, c: 4 }); auLp(b, 4600); }],
    bite: [0.17, 0.28, b => { auG(b, 0, 0.09, 9, t => auN(b, t, 0.018, auRz(0.4, 1), { t: 'b', f0: auRz(900, 2900), q: 2, c: 4, a: 0.0006 })); auO(b, 0, 0.1, 0.8, { f0: 200, f1: 75, c: 5 }); auM(b, 0.055, 0.3, [[1150, 1, 0.012], [2350, 0.6, 0.008]]); auSat(b, 1.3); }],
    whistle: [0.46, 0.06, b => { const f = u => u < 0.42 ? 2050 + 500 * u : 2450 - 700 * (u - 0.42); auO(b, 0, 0.44, 1, { f0: f, v: 0.012, vr: 19, e: u => auCamp(u, 0.2) * (Math.abs(u - 0.42) < 0.035 ? 0.15 : 1) }); auN(b, 0, 0.44, 0.35, { t: 'b', f0: f, q: 6, e: u => auCamp(u, 0.2) }); }],
    // explosiones y tierra
    boom: [1.15, 0.62, b => { const r = auRz(0.88, 1.12); auN(b, 0, 0.03, 1, { t: 'h', f0: 1200, c: 5, a: 0.0006 }); auN(b, 0, 0.95, 1.5, { t: 'l', f0: 4200 * r, f1: 130, k: 0.42, c: 5 }); auO(b, 0, 0.6, 1.1, { f0: 105 * r, f1: 29, k: 6, c: 4.5 }); auG(b, 0.1, 0.65, 16, (t, u) => auN(b, t, 0.04, 0.32, { t: 'b', f0: auRz(500, 2400), q: 2, c: 5 })); auSat(b, 2.1); }],
    nuke: [2.9, 0.85, b => { auN(b, 0, 0.05, 1, { t: 'h', f0: 900, c: 5, a: 0.0006 }); auN(b, 0, 2.7, 1.6, { t: 'l', f0: 3400, f1: 75, k: 0.36, c: 3.6 }); auO(b, 0, 1.5, 1.2, { f0: 90, f1: 23, k: 6, c: 3.4 }); auN(b, 0.32, 1.9, 0.9, { t: 'l', f0: 1500, f1: 90, k: 0.5, c: 4, a: 0.1 }); auN(b, 0.2, 2.5, 0.9, { t: 'l', f0: 120, f1: 60, e: u => auCamp(u, 0.25) * (0.7 + 0.3 * Math.sin(u * 120)) }); auG(b, 0.4, 1.7, 30, t => auN(b, t, 0.06, 0.24, { t: 'b', f0: auRz(300, 1900), q: 2, c: 5 })); auSat(b, 2.2); }],
    meteor: [1.1, 0.26, b => { auN(b, 0, 1.08, 1, { t: 'b', f0: 3400, f1: 420, k: 1, q: 2.2, e: u => u * u * (1 - u ** 12) }); auO(b, 0, 1.08, 0.3, { f0: u => 1300 * Math.pow(0.14, u), v: 0.01, vr: 24, e: u => u * (1 - u ** 12) }); auN(b, 0.3, 0.78, 1, { t: 'l', f0: 160, f1: 300, e: u => u * u * (1 - u ** 14) }); }],
    pillar: [1.4, 0.42, b => { auN(b, 0, 1.35, 1.2, { t: 'l', f0: u => 300 + 1500 * Math.sin(Math.PI * Math.sqrt(u)), e: u => auCamp(u, 0.12) }); auO(b, 0, 1.2, 0.6, { w: 'z', f0: 62, f1: 96, c: 2, a: 0.05 }); auG(b, 0, 1.1, 22, t => auN(b, t, 0.05, 0.4, { t: 'b', f0: auRz(500, 2200), q: 2, c: 5 })); auSat(b, 1.6); auLp(b, 4200); }],
    wall: [0.36, 0.42, b => { const r = auRz(0.88, 1.12); auO(b, 0, 0.2, 0.9, { f0: 118 * r, f1: 52, k: 7, c: 5 }); auN(b, 0, 0.12, 1, { t: 'l', f0: 1700, f1: 280, c: 5 }); auM(b, 0, 0.3, [[176 * r, 1, 0.05], [283 * r, 0.8, 0.035], [447 * r, 0.5, 0.022]]); auG(b, 0.05, 0.2, 9, t => auN(b, t, 0.02, 0.22, { t: 'b', f0: auRz(1200, 3600), q: 2, c: 5 })); auSat(b, 1.4); }],
    dig: [0.36, 0.34, b => { auG(b, 0, 0.24, 15, t => auN(b, t, 0.05, auRz(0.3, 0.9), { t: 'l', f0: auRz(500, 1400), f1: 240, c: 4 })); auO(b, 0, 0.28, 0.6, { f0: 84, f1: 46, c: 4 }); auN(b, 0, 0.3, 0.4, { t: 'l', f0: 420, f1: 180, e: u => auCamp(u, 0.3) }); auSat(b, 1.3); }],
    aarock: [0.42, 0.42, b => { AU_R.wall[2](b); auO(b, 0, 0.3, 0.5, { f0: 92, f1: 40, c: 4 }); }],
    // armas de fuego y máquinas
    rifle: [0.24, 0.24, b => { const r = auRz(0.93, 1.08); auN(b, 0, 0.014, 1.2, { t: 'h', f0: 1900, c: 4, a: 0.0004 }); auN(b, 0, 0.1, 1.2, { t: 'l', f0: 5600 * r, f1: 520, c: 5.5, a: 0.0006 }); auO(b, 0, 0.09, 1, { f0: 215 * r, f1: 62, k: 7, c: 5 }); auN(b, 0.03, 0.2, 0.2, { t: 'b', f0: 900, f1: 420, c: 4 }); auSat(b, 1.9); }],
    smg: [0.17, 0.19, b => { auN(b, 0, 0.01, 1.1, { t: 'h', f0: 2400, c: 4, a: 0.0004 }); auN(b, 0, 0.07, 1.1, { t: 'l', f0: 6200, f1: 800, c: 5.5, a: 0.0006 }); auO(b, 0, 0.06, 0.8, { f0: 260, f1: 85, k: 7, c: 5 }); auN(b, 0.02, 0.14, 0.15, { t: 'b', f0: 1200, f1: 500, c: 4 }); auSat(b, 1.7); }],
    shotgun: [0.55, 0.36, b => { const r = auRz(0.93, 1.07); auN(b, 0, 0.02, 1.2, { t: 'h', f0: 1300, c: 4, a: 0.0004 }); auN(b, 0, 0.24, 1.5, { t: 'l', f0: 5200, f1: 260, k: 0.5, c: 5, a: 0.0006 }); auO(b, 0, 0.2, 1.1, { f0: 150 * r, f1: 42, k: 8, c: 5 }); auN(b, 0.06, 0.45, 0.28, { t: 'b', f0: 700, f1: 260, c: 4 }); auSat(b, 2.1); }],
    reload: [0.3, 0.14, b => { for (const [t, f] of [[0, 1500], [0.13, 1950]]) { auN(b, t, 0.02, 0.9, { t: 'b', f0: f * 1.8, q: 1.6, c: 4, a: 0.0005 }); auM(b, t, 0.4, [[f, 1, 0.014], [f * 1.83, 0.7, 0.01], [f * 2.71, 0.4, 0.007]]); auO(b, t, 0.04, 0.35, { f0: 240, f1: 130, c: 5 }); } }],
    mech: [0.3, 0.26, b => { auM(b, 0, 0.5, auMetal(236, 0.05)); auN(b, 0, 0.05, 0.7, { t: 'b', f0: 1500, f1: 700, c: 4 }); auO(b, 0, 0.1, 0.8, { f0: 160, f1: 60, c: 5 }); auO(b, 0.06, 0.2, 0.12, { w: 'z', f0: 210, f1: 330, c: 2, a: 0.02 }); auSat(b, 1.4); }],
    bossShot: [0.26, 0.2, b => { auO(b, 0, 0.22, 1, { f0: 300, f1: 92, k: 6, c: 4, fm: 0.28, fr: 1.5 }); auN(b, 0, 0.12, 0.6, { t: 'l', f0: 1800, f1: 420, c: 5 }); }],
    saw: [0.24, 0.26, b => { const f = auRz(86, 104); auO(b, 0, 0.23, 0.7, { w: 'z', f0: f, f1: f * 1.18, k: 1, c: 1.2, a: 0.02 }); auO(b, 0, 0.23, 0.5, { w: 'q', f0: f * 0.5, c: 1.2, a: 0.02 }); auN(b, 0, 0.23, 1.1, { t: 'b', f0: 1500, q: 1, e: u => auCamp(u, 0.15) * (0.35 + 0.65 * ((u * 0.23 * f) % 1)) }); auSat(b, 1.8); auLp(b, 3600); }],
    pan: [0.7, 0.3, b => { const r = auRz(0.94, 1.08); auM(b, 0, 0.5, auMetal(418 * r, 0.16)); auN(b, 0, 0.02, 0.9, { t: 'h', f0: 1500, c: 4 }); auO(b, 0, 0.1, 0.6, { f0: 190, f1: 85, c: 5 }); }],
    chain: [0.42, 0.2, b => { for (let i = 0; i < 13; i++) { const t = i * 0.026 + auRz(0, 0.012), f = auRz(1500, 2700); auM(b, t, auRz(0.3, 0.8), [[f, 1, 0.022], [f * 1.62, 0.7, 0.016], [f * 2.4, 0.4, 0.01]]); auN(b, t, 0.012, 0.3, { t: 'h', f0: 3500, c: 4 }); } }],
    // materias
    magic: [0.55, 0.13, b => { const f = auPenta[Math.floor(Math.random() * 5)]; auM(b, 0, 0.42, auCamp2(f, 0.14)); auM(b, 0.055, 0.3, auCamp2(f * 1.5, 0.12)); auN(b, 0, 0.34, 0.32, { t: 'b', f0: 1800, f1: 5200, k: 1, q: 2.4, e: u => auCamp(u, 0.25) }); auO(b, 0, 0.3, 0.3, { f0: 300, f1: 640, k: 3, c: 4, a: 0.012 }); }],
    ki: [0.5, 0.17, b => { const r = auRz(0.92, 1.1); auO(b, 0, 0.42, 0.8, { f0: 420 * r, f1: 128 * r, k: 5, c: 4, fm: 0.5, fr: 0.5, fc: 4 }); auN(b, 0, 0.46, 0.9, { t: 'b', f0: 2600, f1: 500, k: 0.5, q: 1, c: 4 }); auO(b, 0, 0.22, 0.6, { f0: 160, f1: 52, k: 7, c: 4 }); auSat(b, 1.3); }],
    plasma: [0.24, 0.18, b => { const r = auRz(0.93, 1.1); auO(b, 0, 0.2, 0.8, { f0: 1500 * r, f1: 260 * r, k: 5, c: 4, fm: 0.35, fr: 2, fc: 5 }); auN(b, 0, 0.06, 0.6, { t: 'h', f0: 2600, c: 5 }); auO(b, 0, 0.12, 0.5, { f0: 230, f1: 85, c: 5 }); auLp(b, 6500); }],
    zap: [0.32, 0.22, b => { let v = 0; const n = Math.floor(0.3 * AU_SR); let p = 0, f = 160, g = 1; for (let i = 0; i < n; i++) { if (i % 180 === 0) { f = auRz(90, 420); g = Math.random() < 0.3 ? 0.15 : auRz(0.5, 1); } p += f / AU_SR; if (p > 1) p -= 1; v = (p < 0.5 ? 1 : -1) * 0.35 + (Math.random() * 2 - 1) * 0.65; b[i] += v * g * Math.exp(-4.4 * i / n) * Math.min(1, i / 40); } const y = b.slice(); auLp(y, 700); for (let i = 0; i < b.length; i++) b[i] -= y[i] * 0.85; auN(b, 0, 0.01, 1, { t: 'h', f0: 3000, c: 3, a: 0.0003 }); auG(b, 0.05, 0.22, 7, t => auN(b, t, 0.01, 0.6, { t: 'h', f0: 3500, c: 4, a: 0.0004 })); auLp(b, 7500); auLp(b, 5200); }],
    flame: [0.3, 0.2, b => { const f = [auRz(20, 28), auRz(33, 47)]; auN(b, 0, 0.29, 1, { t: 'l', f0: 1500, f1: 420, k: 0.8, e: u => auCamp(u, 0.2) * (0.72 + 0.2 * Math.sin(u * f[0]) + 0.16 * Math.sin(u * f[1])) }); auN(b, 0, 0.28, 0.3, { t: 'b', f0: 230, q: 1.2, e: u => auCamp(u, 0.2) }); auG(b, 0, 0.24, 4, t => auN(b, t, 0.008, 0.4, { t: 'h', f0: 2600, c: 4, a: 0.0004 })); }],
    aafire: [0.42, 0.24, b => { auN(b, 0, 0.4, 1.1, { t: 'l', f0: u => 300 + 2300 * Math.sin(Math.PI * Math.sqrt(u)), e: u => auCamp(u, 0.16) }); auO(b, 0, 0.3, 0.4, { f0: 130, f1: 62, c: 4, a: 0.02 }); auG(b, 0.05, 0.3, 7, t => auN(b, t, 0.01, 0.4, { t: 'h', f0: 2400, c: 4 })); }],
    frost: [0.42, 0.14, b => { auG(b, 0, 0.26, 11, (t, u) => { const f = auRz(2500, 6400); auM(b, t, auRz(0.25, 0.8), [[f, 1, auRz(0.015, 0.06)], [f * 1.53, 0.5, 0.02]]); }); auN(b, 0, 0.22, 0.4, { t: 'h', f0: 4200, c: 5 }); }],
    gqcrys: [0.6, 0.12, b => { [1720, 2310, 3080].forEach((f, i) => auM(b, i * 0.035, 0.6, auCris(f * auRz(0.97, 1.03), 0.11))); auG(b, 0, 0.2, 8, t => auN(b, t, 0.012, 0.4, { t: 'h', f0: 3800, c: 4 })); }],
    agua: [0.42, 0.18, b => { auN(b, 0, 0.36, 1, { t: 'b', f0: 1500, f1: 480, q: 0.8, e: u => auCamp(u, 0.15) }); auG(b, 0, 0.28, 7, t => { const f = auRz(380, 1150); auO(b, t, 0.06, 0.4, { f0: f, f1: f * 1.7, k: 2, c: 4, a: 0.004 }); }); }],
    ink: [0.16, 0.16, b => { const f = auRz(300, 420); auO(b, 0, 0.12, 1, { f0: f, f1: f * 2.3, k: 2, c: 4, a: 0.003 }); auN(b, 0, 0.05, 0.4, { t: 'l', f0: 1700, f1: 500, c: 5 }); }],
    paint: [0.26, 0.2, b => { auN(b, 0, 0.17, 1, { t: 'l', f0: 2600, f1: 320, c: 5 }); auG(b, 0.01, 0.14, 6, t => { const f = auRz(260, 820); auO(b, t, 0.05, 0.4, { f0: f, f1: f * 1.6, k: 2, c: 4 }); }); auO(b, 0, 0.09, 0.6, { f0: 190, f1: 80, c: 5 }); }],
    spit: [0.18, 0.13, b => { const r = auRz(0.85, 1.2); auO(b, 0, 0.13, 0.8, { f0: 640 * r, f1: 190, k: 5, c: 4 }); auN(b, 0, 0.12, 0.6, { t: 'b', f0: 1900, f1: 600, q: 1, c: 4 }); }],
    dart: [0.13, 0.13, b => { const r = auRz(0.88, 1.15); auN(b, 0, 0.09, 1, { t: 'b', f0: 3300 * r, f1: 1300, q: 1.2, c: 4, a: 0.003 }); auM(b, 0, 0.16, [[1650 * r, 1, 0.012], [2480 * r, 0.5, 0.008]]); auO(b, 0, 0.05, 0.35, { f0: 330, f1: 170, c: 5 }); }],
    burbuja: [0.2, 0.16, b => { const f = auRz(360, 560); auO(b, 0, 0.1, 1, { f0: f, f1: f * 2.1, k: 2, c: 3.5, a: 0.006 }); auO(b, 0.07, 0.08, 0.5, { f0: f * 1.5, f1: f * 2.9, k: 2, c: 4, a: 0.004 }); }],
    hueso: [0.2, 0.18, b => { const f = auRz(820, 1080); auM(b, 0, 0.8, [[f, 1, 0.022], [f * 1.72, 0.6, 0.015], [f * 2.6, 0.35, 0.01]]); auN(b, 0, 0.012, 0.6, { t: 'b', f0: 2600, q: 1.4, c: 4 }); auM(b, 0.05, 0.4, [[f * 1.2, 1, 0.018]]); }],
    tiroHielo: [0.26, 0.1, b => { const f = auRz(1900, 2500); auN(b, 0, 0.09, 0.8, { t: 'b', f0: 3600, f1: 1700, q: 1.2, c: 4 }); auM(b, 0, 0.45, auCris(f, 0.05)); auG(b, 0.02, 0.1, 3, t => auM(b, t, 0.2, [[auRz(3800, 6000), 1, 0.02]])); }],
    tec: [0.18, 0.13, b => { const f = [880, 988, 1175, 1319][Math.floor(Math.random() * 4)]; auO(b, 0, 0.06, 0.8, { w: 't', f0: f, c: 3, fm: 0.1, fr: 2 }); auO(b, 0.055, 0.1, 0.8, { w: 't', f0: f * 1.5, c: 4, fm: 0.1, fr: 2 }); auN(b, 0, 0.02, 0.2, { t: 'h', f0: 4000, c: 4 }); }],
    runa: [0.5, 0.12, b => { const f = [392, 440, 523, 587][Math.floor(Math.random() * 4)]; auO(b, 0, 0.42, 0.6, { f0: f, fm: 0.7, fr: 1.41, fc: 3, c: 4, a: 0.01 }); auN(b, 0, 0.36, 0.5, { t: 'b', f0: 900, f1: 3600, k: 1, q: 2, e: u => auCamp(u, 0.3) }); auG(b, 0.05, 0.25, 5, t => auN(b, t, 0.008, 0.4, { t: 'h', f0: 3000, c: 4 })); }],
    sombraS: [0.6, 0.3, b => { auN(b, 0, 0.55, 1, { t: 'b', f0: u => 260 + 900 * u * u, q: 2, e: u => auCamp(u, 0.6) }); auO(b, 0, 0.5, 0.6, { f0: 110, f1: 73, c: 3, a: 0.05, fm: 0.4, fr: 1.06 }); auO(b, 0.02, 0.5, 0.3, { f0: 155.6, f1: 103, c: 3, a: 0.05 }); }],
    pluma: [0.24, 0.12, b => { auN(b, 0, 0.23, 1, { t: 'b', f0: u => 1900 + 900 * Math.sin(u * 9), q: 0.9, e: u => auCamp(u, 0.3) }); auLp(b, 3600); }],
    sierraT: [0.22, 0.2, b => { auM(b, 0, 0.4, auMetal(690, 0.05)); auN(b, 0, 0.2, 0.9, { t: 'b', f0: 3000, f1: 1700, q: 1.6, c: 3 }); auO(b, 0, 0.18, 0.3, { w: 'z', f0: 140, f1: 90, c: 3 }); }],
    cuerda: [0.6, 0.18, b => { const f = [220, 261.6, 293.7, 329.6, 392][Math.floor(Math.random() * 5)]; auK(b, 0, f, 0.55, 0.8, 0.5); auK(b, 0.004, f * 1.5, 0.5, 0.4, 0.5); }],
    // recogidas, menús y avisos
    pickup: [0.4, 0.16, b => { auO(b, 0, 0.09, 0.8, { f0: 520, f1: 1040, k: 2, c: 2, a: 0.004 }); auM(b, 0.06, 0.5, auCamp2(1046.5, 0.09)); auM(b, 0.06, 0.25, auCamp2(1568, 0.07)); }],
    gem: [0.2, 0.07, b => { const f = 988; auM(b, 0, 1, [[f, 1, 0.034], [f * 2, 0.3, 0.02], [f * 3.9, 0.1, 0.008]], 0.0022); auO(b, 0, 0.05, 0.25, { f0: 495, c: 4, a: 0.003 }); auLp(b, 4200); }],   // a altura fija: la escala de la cadena la pone la mezcla
    // menús: madera y campana grave
    uiabre: [0.42, 0.11, b => { auN(b, 0, 0.2, 0.35, { t: 'b', f0: 420, f1: 1500, k: 1, q: 0.9, e: u => auCamp(u, 0.5) }); auM(b, 0.03, 0.7, [[392, 1, 0.05], [784, 0.25, 0.03]], 0.003); auM(b, 0.1, 0.6, [[587.3, 1, 0.07], [1174.6, 0.18, 0.03]], 0.003); auLp(b, 3400); }],
    uicierra: [0.32, 0.09, b => { auN(b, 0, 0.16, 0.35, { t: 'b', f0: 1300, f1: 380, k: 1, q: 0.9, e: u => auCamp(u, 0.3) }); auM(b, 0.02, 0.7, [[440, 1, 0.04], [880, 0.2, 0.02]], 0.003); auM(b, 0.08, 0.6, [[293.7, 1, 0.05], [587.3, 0.2, 0.02]], 0.003); auLp(b, 3000); }],
    uielige: [0.6, 0.14, b => { auO(b, 0, 0.1, 0.8, { f0: 196, f1: 130, k: 5, c: 5 }); auM(b, 0, 0.5, [[392, 1, 0.09], [784, 0.3, 0.05]], 0.002); auM(b, 0.06, 0.55, [[587.3, 1, 0.12], [1174.6, 0.22, 0.05]], 0.002); auLp(b, 4000); }],
    coin: [0.5, 0.13, b => { for (const [t, f] of [[0, 1975], [0.075, 2637]]) { auM(b, t, 0.8, [[f, 1, 0.07], [f * 1.504, 0.35, 0.04], [f * 2.76, 0.3, 0.03]]); auN(b, t, 0.006, 0.3, { t: 'h', f0: 5000, c: 4 }); } }],
    ready: [0.6, 0.13, b => { auM(b, 0, 0.8, auCamp2(783.99, 0.12)); auM(b, 0.085, 0.8, auCamp2(1174.7, 0.14)); }],
    level: [1.25, 0.24, b => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { auM(b, i * 0.075, 0.6, auCamp2(f, 0.32)); auO(b, i * 0.075, 1.1, 0.09, { w: 't', f0: f / 2, c: 3, a: 0.03 }); }); auN(b, 0.2, 0.8, 0.07, { t: 'b', f0: 2600, f1: 3800, q: 1.6, e: u => auCamp(u, 0.2) }); auG(b, 0.3, 0.7, 9, t => auM(b, t, 0.12, [[auPenta[Math.floor(Math.random() * 8)] * 4, 1, 0.05]])); }],
    card: [0.12, 0.13, b => { const r = auRz(0.88, 1.15); auN(b, 0, 0.05, 0.8, { t: 'b', f0: 5200 * r, f1: 2600, q: 0.9, c: 4, a: 0.002 }); auN(b, 0.028, 0.03, 1, { t: 'b', f0: 2300 * r, q: 1.4, c: 4, a: 0.0006 }); }],
    jackpot: [1.7, 0.26, b => { [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) => { auM(b, i * 0.09, 0.55, auCamp2(f, 0.16)); auO(b, i * 0.09, 0.2, 0.1, { w: 'q', f0: f / 2, c: 4 }); }); auG(b, 0.5, 1, 20, t => { const f = auRz(1900, 3100); auM(b, t, 0.22, [[f, 1, 0.05], [f * 1.5, 0.4, 0.03]]); }); }],
    slot: [1.4, 0.16, b => { for (let i = 0; i < 10; i++) { const t = 0.055 * i + 0.0035 * i * i; auM(b, t, 0.5, [[1250, 1, 0.012], [2130, 0.6, 0.008]]); auN(b, t, 0.01, 0.4, { t: 'b', f0: 2600, c: 4 }); } auM(b, 1, 0.6, auCamp2(1318.5, 0.09)); }],
    smoke: [0.85, 0.2, b => { auN(b, 0, 0.82, 1, { t: 'l', f0: 4600, f1: 480, k: 0.5, c: 4, a: 0.008 }); auO(b, 0, 0.12, 0.7, { f0: 170, f1: 60, c: 5 }); }],
    howl: [1.7, 0.24, b => { const f = u => u < 0.3 ? 215 + 260 * Math.sin(u / 0.3 * Math.PI / 2) : 475 - 190 * ((u - 0.3) / 0.7) ** 2, y = new Float32Array(b.length); auO(y, 0, 1.65, 0.6, { w: 'z', f0: f, v: 0.014, vr: 5.5, e: u => auCamp(u, 0.25) }); auN(y, 0, 1.65, 0.1, { t: 'b', f0: 900, e: u => auCamp(u, 0.25) }); for (const [c, q, a] of [[520, 5, 1], [980, 6, 0.6], [2300, 6, 0.16]]) { let lo = 0, bd = 0; const g = 2 * Math.sin(Math.PI * c / AU_SR); for (let i = 0; i < b.length; i++) { const hi = y[i] - lo - bd / q; bd += g * hi; lo += g * bd; b[i] += bd / q * a; } } }],
    aaavatar: [1.8, 0.4, b => { [110, 164.8, 220, 329.6, 440].forEach((f, i) => auO(b, i * 0.03, 1.6, 0.26, { w: i < 2 ? 'z' : 't', f0: f, v: 0.004, vr: 5 + i, e: u => auCamp(u, 0.22) })); auN(b, 0, 1.7, 0.9, { t: 'b', f0: u => 400 + 2200 * Math.sin(Math.PI * u), q: 1, e: u => auCamp(u, 0.3) }); auO(b, 0.05, 0.8, 0.8, { f0: 95, f1: 38, c: 4 }); auLp(b, 5200); }],
  };
  function auKs(L, tr, dr) { return [1.0, 0.2, b => { for (const [i, f] of L.entries()) auK(b, i * 0.006, f * tr, 0.95, 0.5, 0.75, dr); auLp(b, 3800); auSat(b, 1.8); }]; }   // acorde de guitarra
  AU_R.strum = auKs([82.4, 123.5, 164.8, 246.9], 1, 5); AU_R.strumperfect = auKs([164.8, 246.9, 329.6, 415.3], 1, 5); AU_R.strummiss = [0.3, 0.12, b => { auK(b, 0, 82.4, 0.12, 0.7, 0.3); auN(b, 0, 0.05, 0.4, { t: 'b', f0: 900, c: 4 }); }];
  [82.4, 98, 110, 123.5].forEach((f, i) => { AU_R['bajo' + i] = [0.4, 0.24, b => { auK(b, 0, f, 0.38, 0.9, 0.22, 1.6); auO(b, 0, 0.3, 0.5, { f0: f, c: 4 }); }]; });
  [329.6, 392, 440, 493.9, 587.3].forEach((f, i) => { AU_R['nota' + i] = [0.6, 0.16, b => { auM(b, 0, 0.6, auCamp2(f, 0.12)); auK(b, 0, f, 0.5, 0.5, 0.6); }]; });

  // pájaros, gotas, truenos… sueltos en el ambiente
  Object.assign(AU_R, {
    pajaro: [1, 0.09, b => { const f = auRz(2300, 4300), n = 2 + Math.floor(Math.random() * 5), m = Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { const g = f * auRz(0.85, 1.18); auO(b, i * auRz(0.1, 0.15), 0.085, 0.9, { f0: m === 0 ? u => g * (1 + 0.28 * Math.sin(Math.PI * u)) : m === 1 ? u => g * (1.25 - 0.4 * u) : u => g * (1 + 0.11 * Math.sin(u * 34)), e: u => auCamp(u, 0.3) }); } }],
    buho: [1.5, 0.12, b => { for (const [t, d] of [[0, 0.22], [0.42, 0.16], [0.66, 0.5]]) { auO(b, t, d, 1, { f0: 355, f1: 335, v: 0.008, vr: 6, e: u => auCamp(u, 0.25) }); auN(b, t, d, 0.12, { t: 'b', f0: 700, q: 2, e: u => auCamp(u, 0.25) }); } }],
    gota: [0.5, 0.09, b => { const f = auRz(780, 1500); auO(b, 0, 0.09, 1, { f0: f, f1: f * 1.55, k: 2, c: 4, a: 0.002 }); auO(b, 0.1, 0.1, 0.35, { f0: f * 1.2, f1: f * 1.9, k: 2, c: 4 }); }],
    trueno: [4, 0.5, b => { auN(b, 0, 0.3, 0.5, { t: 'l', f0: 2600, f1: 400, c: 4 }); auN(b, 0.05, 3.8, 1.4, { t: 'l', f0: 420, f1: 70, e: u => Math.min(1, u * 14) * Math.exp(-3.2 * u) * (0.6 + 0.4 * Math.sin(u * 41 + 2 * Math.sin(u * 17))) }); auSat(b, 1.6); auLp(b, 900); }],
    crujido: [0.9, 0.12, b => { let t = 0; for (let i = 0; i < 22 && t < 0.8; i++) { t += auRz(0.012, 0.055); auM(b, t, auRz(0.3, 1), [[auRz(380, 520), 1, 0.012], [auRz(900, 1300), 0.6, 0.008]]); } }],
    gaviota: [1.3, 0.06, b => { for (let i = 0; i < 3; i++) auO(b, i * 0.36, 0.3, 1, { w: 't', f0: u => 1250 + 650 * Math.sin(Math.PI * Math.pow(u, 0.6)) - 260 * u, v: 0.02, vr: 27, e: u => auCamp(u, 0.2) }); auLp(b, 3600); }],
    lejano: [2.4, 0.26, b => { const f = auRz(70, 105), y = new Float32Array(b.length); auO(y, 0, 2.2, 1, { w: 'z', f0: u => f * (1 + 0.7 * Math.sin(Math.PI * u)), v: 0.03, vr: 21, e: u => auCamp(u, 0.3) }); auN(y, 0, 2.2, 0.5, { t: 'l', f0: 500, e: u => auCamp(u, 0.3) }); for (let i = 0; i < b.length; i++) b[i] = y[i]; auLp(b, 620); auLp(b, 900); }],
    coche: [3.4, 0.2, b => { auN(b, 0, 3.3, 1, { t: 'l', f0: u => 260 + 620 * Math.sin(Math.PI * u) ** 3, e: u => Math.sin(Math.PI * u) ** 3 }); auO(b, 0, 3.3, 0.18, { w: 'z', f0: u => u < 0.5 ? 92 : 92 - 26 * Math.min(1, (u - 0.5) * 5), e: u => Math.sin(Math.PI * u) ** 3 }); auLp(b, 1300); }],
    pitido: [0.5, 0.06, b => { auO(b, 0, 0.09, 1, { f0: 1480, c: 1.5 }); auO(b, 0.16, 0.09, 1, { f0: 1480, c: 1.5 }); }],
    metal: [2, 0.13, b => { auM(b, 0, 0.6, auMetal(auRz(120, 210), 0.32), 0.004); auLp(b, 1500); }],
    burbujon: [0.6, 0.24, b => { const f = auRz(62, 120); auO(b, 0, 0.26, 1, { f0: f, f1: f * 2.3, k: 1.5, c: 3, a: 0.02 }); auN(b, 0.16, 0.12, 0.4, { t: 'l', f0: 900, f1: 300, c: 5 }); }],
    campanita: [2.2, 0.08, b => { const f = auPenta[Math.floor(Math.random() * 8)] * 2; auM(b, 0, 0.7, auCamp2(f, 0.5)); auM(b, 0.16, 0.4, auCamp2(f * 1.5, 0.4)); }],
    ovacion: [2.6, 0.2, b => { for (let i = 0; i < 9; i++) { const f = auRz(420, 1150); auN(b, 0, 2.5, 0.6, { t: 'b', f0: u => f * (1 + 0.12 * Math.sin(u * auRz(9, 11) + i)), q: 5, e: u => auCamp(u, 0.3) }); } auN(b, 0, 2.5, 0.4, { t: 'b', f0: 1900, q: 0.8, e: u => auCamp(u, 0.35) }); }],
    latido: [0.55, 0.42, b => { auO(b, 0, 0.16, 1, { f0: 74, f1: 40, k: 5, c: 4, a: 0.006 }); auO(b, 0.19, 0.18, 0.7, { f0: 64, f1: 36, k: 5, c: 4, a: 0.006 }); auLp(b, 260); }],
  });
  // capas de ambiente: bucles de ocho segundos cuyo final se funde con el principio
  const bucle = (fn, pico) => () => { const d = 8, x = 1, b = new Float32Array((d + x) * AU_SR); fn(b, d + x); const n = d * AU_SR, k = x * AU_SR, o = b.slice(0, n); for (let i = 0; i < k; i++) { const u = i / k; o[i] = b[i] * Math.sqrt(u) + b[n + i] * Math.sqrt(1 - u); } let m = 0; for (const v of o) m = Math.max(m, Math.abs(v)); for (let i = 0; i < n; i++) o[i] *= pico / m; return o; };
  const plano = () => 1, onda = (a, n, p) => u => 1 - a + a * Math.sin(u * n + p) * Math.sin(u * n * 0.37 + p * 2);
  const AU_CAPA = {
    viento: bucle((b, D) => { auN(b, 0, D, 1, { t: 'b', f0: u => 330 + 170 * Math.sin(u * 13) + 90 * Math.sin(u * 31 + 1), q: 1.6, e: onda(0.45, 14, 1) }); auN(b, 0, D, 0.6, { t: 'l', f0: 170, e: onda(0.4, 9, 0) }); auLp(b, 1400); }, 0.2),
    ventisca: bucle((b, D) => { auN(b, 0, D, 1, { t: 'b', f0: u => 620 + 330 * Math.sin(u * 15) + 130 * Math.sin(u * 37 + 1), q: 5, e: onda(0.5, 17, 2) }); auN(b, 0, D, 1, { t: 'b', f0: 420, q: 0.8, e: onda(0.35, 11, 0) }); auLp(b, 2400); }, 0.22),
    hojas: bucle((b, D) => { auN(b, 0, D, 1, { t: 'b', f0: 3300, q: 0.7, e: u => Math.max(0.04, Math.sin(u * 23) * Math.sin(u * 7 + 1)) ** 2 }); auG(b, 0, D - 0.1, 60, t => auN(b, t, 0.02, 0.25, { t: 'b', f0: auRz(2500, 5200), q: 1.5, c: 4 })); auLp(b, 5200); }, 0.07),
    rio: bucle((b, D) => { auN(b, 0, D, 1, { t: 'b', f0: 780, q: 0.6, e: onda(0.18, 29, 0) }); auN(b, 0, D, 0.5, { t: 'l', f0: 300, e: plano }); auG(b, 0, D - 0.1, 170, t => { const f = auRz(320, 1250); auO(b, t, auRz(0.03, 0.08), 0.16, { f0: f, f1: f * auRz(1.2, 1.9), k: 2, c: 3, a: 0.006 }); }); auLp(b, 2600); }, 0.2),
    mar: bucle((b, D) => { for (const [n, p] of [[1, 0], [2, 1.9]]) auN(b, 0, D, 1 / n, { t: 'l', f0: u => 420 + 900 * Math.max(0, Math.sin(u * TAU_AU * 1.125 * n + p)) ** 2, e: u => 0.3 + 0.7 * Math.max(0, Math.sin(u * TAU_AU * 1.125 * n + p)) ** 2 }); auLp(b, 2200); }, 0.24),
    lluvia: bucle((b, D) => { auN(b, 0, D, 1, { t: 'b', f0: 2700, q: 0.55, e: onda(0.12, 21, 1) }); auG(b, 0, D - 0.1, 420, t => auN(b, t, 0.012, auRz(0.2, 0.9), { t: 'b', f0: auRz(1200, 4200), q: 2, c: 5, a: 0.0006 })); auLp(b, 5200); }, 0.17),
    grillos: bucle((b, D) => { for (const [f, r, a, o] of [[4150, 0.62, 1, 0], [3720, 0.83, 0.5, 0.3], [4590, 1.13, 0.3, 0.7]]) for (let t = o; t < D - 0.2; t += r * auRz(0.97, 1.04)) for (let i = 0; i < 4; i++) auO(b, t + i * 0.034, 0.024, a, { f0: f, e: u => Math.sin(Math.PI * u) }); }, 0.045),
    ciudad: bucle((b, D) => { auN(b, 0, D, 1, { t: 'l', f0: 190, e: onda(0.25, 11, 0) }); auN(b, 0, D, 0.4, { t: 'b', f0: 620, q: 0.8, e: onda(0.4, 9, 2) }); auLp(b, 1100); }, 0.2),
    lava: bucle((b, D) => { auN(b, 0, D, 1.3, { t: 'l', f0: 105, e: onda(0.3, 19, 0) }); auG(b, 0, D - 0.4, 26, t => { const f = auRz(55, 150); auO(b, t, 0.2, auRz(0.15, 0.5), { f0: f, f1: f * 2, k: 1.4, c: 3, a: 0.02 }); }); auG(b, 0, D - 0.1, 50, t => auN(b, t, 0.01, 0.12, { t: 'h', f0: 2200, c: 4 })); }, 0.26),
    nave: bucle((b, D) => { for (const [f, a] of [[55, 1], [55.5, 0.8], [110.25, 0.4], [164.75, 0.2], [220.5, 0.1]]) auO(b, 0, D, a, { f0: f, e: plano }); auN(b, 0, D, 0.7, { t: 'b', f0: 460, q: 0.6, e: plano }); }, 0.16),
    tren: bucle((b, D) => { auN(b, 0, D, 1, { t: 'l', f0: 150, e: onda(0.15, 33, 0) }); auN(b, 0, D, 0.3, { t: 'b', f0: 900, q: 0.8, e: plano }); for (let t = 0.1; t < D - 0.4; t += 1) for (const k of [0, 0.13, 0.5, 0.63]) { auO(b, t + k, 0.1, 0.55, { f0: 125, f1: 60, c: 5 }); auM(b, t + k, 0.1, auMetal(640, 0.025)); } }, 0.27),
    publico: bucle((b, D) => { for (let i = 0; i < 16; i++) { const f = auRz(260, 950), p = auRz(0, 6), n = auRz(24, 60); auN(b, 0, D, 0.6, { t: 'b', f0: f, q: 6, e: u => (0.5 + 0.5 * Math.sin(u * n + p)) ** 2 }); } auN(b, 0, D, 0.25, { t: 'b', f0: 1500, q: 0.7, e: plano }); auLp(b, 1700); }, 0.18),
    fuego: bucle((b, D) => { auN(b, 0, D, 0.6, { t: 'l', f0: 330, e: onda(0.4, 41, 0) }); auG(b, 0, D - 0.1, 130, t => auN(b, t, auRz(0.004, 0.014), auRz(0.15, 1), { t: 'b', f0: auRz(1200, 4200), q: 1.6, c: 4, a: 0.0005 })); }, 0.16),
    neon: bucle((b, D) => { for (const [f, a] of [[100, 1], [200, 0.55], [300, 0.4], [500, 0.2], [700, 0.12]]) auO(b, 0, D, a, { f0: f, e: onda(0.08, 47, f) }); auN(b, 0, D, 0.25, { t: 'b', f0: 3100, q: 2, e: onda(0.3, 61, 1) }); }, 0.08),
    cueva: bucle((b, D) => { for (const [f, a] of [[73.5, 1], [110.25, 0.6], [146.75, 0.4], [220.5, 0.22]]) auO(b, 0, D, a, { f0: f, e: onda(0.45, 9 + f / 40, f) }); auN(b, 0, D, 0.8, { t: 'b', f0: 240, q: 2, e: onda(0.4, 12, 0) }); }, 0.15),
    magico: bucle((b, D) => { [261.625, 329.625, 392, 523.25, 659.25].forEach((f, i) => { auO(b, 0, D, 0.5, { f0: f, e: u => (0.5 + 0.5 * Math.sin(u * (7 + i * 1.7) + i * 1.3)) ** 2 }); auO(b, 0, D, 0.3, { f0: f * 1.0025, e: u => (0.5 + 0.5 * Math.sin(u * (7 + i * 1.7) + i * 1.3)) ** 2 }); }); }, 0.09),
    reloj: bucle((b, D) => { for (let t = 0.05, i = 0; t < D - 0.1; t += 0.5, i++) auM(b, t, 1, [[i % 2 ? 1750 : 2150, 1, 0.012], [i % 2 ? 2900 : 3500, 0.5, 0.008]]); auO(b, 0, D, 0.12, { f0: 82.5, e: plano }); auN(b, 0, D, 0.12, { t: 'l', f0: 200, e: plano }); }, 0.09),
  };
  // sonidos de las materias (sonido-materias.js)
  const formantes = (y, b, L) => { for (const [c, q, a] of L) { let lo = 0, bd = 0; const g = 2 * Math.sin(Math.PI * c / AU_SR); for (let i = 0; i < b.length; i++) { const hi = y[i] - lo - bd / q; bd += g * hi; lo += g * bd; b[i] += bd / q * a; } } };
  const MB = auMaterias({ auN, auO, auM, auK, auG, auRz, auSat, auLp, auCamp, auMetal, auCris, auCamp2, auPenta, formantes }); Object.assign(AU_R, MB.R); Object.assign(AU_CAPA, MB.C);
  return { R: AU_R, C: AU_CAPA, haz: n => { if (AU_CAPA[n]) return AU_CAPA[n](); const r = AU_R[n], b = new Float32Array(Math.floor(r[0] * AU_SR)); r[2](b); return auFin(b, r[1]); } };
}
// ---------------------------------------------------------------- a quién le suena qué
const AU_IGUAL = { mzpunch: 'maza', wspunch: 'maza', wsmg: 'smg', mzfire: 'plasma', mqlaser: 'plasma', mqsnipe: 'shotgun', mqswish: 'knife', aawater: 'agua', aawind: 'dash', geting: 'reload', swing: 'swing' };
const AU_MAT = {};   // materia de cada personaje: da el timbre de «magic»
for (const [m, l] of Object.entries({
  ki: 'guerrero vegeta broly piccolo furia aura infinito psiquico boxeador hermano prodigio karateka shinobi verde paragon titan', aafire: 'demonio kai cadena volcan segador', frost: 'escarcha glacial reyhielo zane gunter nieve', agua: 'respiro mancha tinta esponja enten',
  tec: 'claude chatgpt grok gemini copilot perplexity metaai cientifico ingeniero mecamaru mechakaiju armadura cibernetico voltio pilota tron visor doraemon forjadora coloso cazaespectros', runa: 'hechicero doom lich subaru tirano thanos',
  sombraS: 'sombra sonrisa caos acechador proyector joker dio anima impostor', cuerda: 'rockera miku ritmo aventurero arrendajo mapache', gqcrys: 'madeline kaiju', zap: 'tronador jay blaster', aarock: 'golem cole topo minero' })) for (const id of l.split(' ')) AU_MAT[id] = m;
const AU_PROPIO = {};   // ataque básico: cuando suena el «sound» de su ficha
for (const [m, l] of Object.entries({
  jab: 'titan prodigio boxeador elastico paragon anima impostor arrendajo mapache perrito omni aura hermano dio josuke blaster thanos estrella karateka proyector broly', maza: 'paladin kaiju coloso golem verde triplet escudera cole', ki: 'guerrero vegeta piccolo', plasma: 'voltio armadura cazadora visor', runa: 'hechicero doom', tec: 'claude chatgpt grok gemini copilot perplexity metaai forjadora',
  burbuja: 'esponja', hueso: 'huesos', tiroHielo: 'reyhielo escarcha', aafire: 'demonio furia', sombraS: 'infinito', frost: 'glacial madeline', cuerda: 'miku ritmo', ink: 'isaac tinta', sierraT: 'motosierra', swing: 'explorador', wall: 'minero', pluma: 'angel', spit: 'gloton cientifico', zap: 'cazaespectros jay caos mecamaru perplexity' })) for (const id of l.split(' ')) if (!AU_PROPIO[id]) AU_PROPIO[id] = m;
const AU_BUF = {}, AU_PIDE = new Set(); let auHilo = null, auNom = null, auCapaOn = {}, auLugarK = '', auSuelto = {}, auLat = 0;
const auNombres = () => auNom || (auNom = auTaller());
// Sonidos grabados (sonidos-datos.js): van los primeros de su lista (L.fx = cuántos). Se descodifican una vez, al abrir el sonido.
function auGrabados(a) {
  if (typeof SONIDOS_FX === 'undefined' || auGrabados.ya) return; auGrabados.ya = true;
  for (const n in SONIDOS_FX) for (const [g, m] of SONIDOS_FX[n].c) {
    const t = atob(m), u = new Uint8Array(t.length); for (let i = 0; i < u.length; i++) u[i] = t.charCodeAt(i);
    const pon = B => {
      const d = B.getChannelData(0); let i0 = 0, p = 0; for (let i = 0; i < d.length; i++) p = Math.max(p, Math.abs(d[i])); while (i0 < d.length && Math.abs(d[i0]) < p * .012) i0++;   // el mp3 mete un silencio delante
      i0 = Math.max(0, i0 - 60); const C = a.createBuffer(1, d.length - i0, B.sampleRate), o = C.getChannelData(0); for (let i = 0; i < o.length; i++) o[i] = d[i + i0] * g * (i < 40 ? i / 40 : 1);
      const L = AU_BUF[n] || (AU_BUF[n] = []); L.unshift(C); L.fx = (L.fx || 0) + 1;
    };
    try { a.decodeAudioData(u.buffer, pon, () => { }); } catch (e) { }
  }
}
const auSolo = n => typeof SONIDOS_FX !== 'undefined' && SONIDOS_FX[n] && !SONIDOS_FX[n].mas;   // solo el grabado: el calculado no hace falta
function auHecho(n, b) { AU_PIDE.delete(n); if (!SFX.ctx) return; const B = SFX.ctx.createBuffer(1, b.length, AU_SR); B.copyToChannel ? B.copyToChannel(b, 0) : B.getChannelData(0).set(b); (AU_BUF[n] || (AU_BUF[n] = [])).push(B); }
function auPide(n) {   // manda calcular un sonido (tres versiones de los cortos, para que no se repita igual)
  const T = auNombres(); if (AU_PIDE.has(n) || !(T.R[n] || T.C[n])) return; const L = AU_BUF[n]; if (auSolo(n) && auGrabados.ya) return; const tope = T.C[n] || T.R[n][0] > 1.2 ? 1 : MOBILE ? 2 : 3; if (L && L.length - (L.fx || 0) >= tope) return; AU_PIDE.add(n);
  if (auHilo === null) { try { const u = URL.createObjectURL(new Blob([`const TAU_AU=Math.PI*2;const auMaterias=${auMaterias};const T=(${auTaller})();onmessage=e=>{const b=T.haz(e.data);postMessage([e.data,b],[b.buffer])}`], { type: 'text/javascript' })); auHilo = new Worker(u); auHilo.onmessage = e => auHecho(e.data[0], e.data[1]); auHilo.onerror = () => { auHilo = false; AU_PIDE.clear(); }; } catch (e) { auHilo = false; } }
  if (auHilo) auHilo.postMessage(n); else setTimeout(() => { if (AU_PIDE.has(n)) auHecho(n, T.haz(n)); }, 60 + AU_PIDE.size * 40);
}
function auSalida(a) {   // mesa de mezclas: todo pasa por un compresor suave y por el eco del lugar
  if (SFX.out) return SFX.out; auGrabados(a); const c = a.createDynamicsCompressor(); c.threshold.value = -16; c.knee.value = 14; c.ratio.value = 5; c.attack.value = 0.003; c.release.value = 0.16; c.connect(a.destination);
  SFX.out = a.createGain(); SFX.out.connect(c); SFX.pri = a.createGain(); SFX.pri.connect(c); SFX.eco = a.createConvolver(); SFX.ecoG = a.createGain(); SFX.ecoG.gain.value = 0; SFX.out.connect(SFX.ecoG); SFX.ecoG.connect(SFX.eco); SFX.eco.connect(c); SFX.amb = a.createGain(); SFX.amb.gain.value = 0; SFX.amb.connect(c); return SFX.out;
}
function auEco(a, seg, brillo) { const n = Math.floor(seg * a.sampleRate), B = a.createBuffer(2, n, a.sampleRate); for (let c = 0; c < 2; c++) { const d = B.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const u = i / n; y += (Math.random() * 2 - 1 - y) * brillo * (1 - 0.6 * u); d[i] = y * Math.exp(-6 * u) * (i < 300 ? i / 300 : 1); } } return B; }
function auToca(n, vol, ritmo, dest, espera, o) {   // o = lo que ha decidido la mezcla (mezcla.js)
  const L = AU_BUF[n]; auPide(n); if (ensayando) return true; if (!L || !L.length) return false; Mezcla.toca(n, L, vol, ritmo, dest, espera, o); return true;
}
const auMatN = m => { const n = Estallidos.LISTA[m] || 'fuego'; return AU_DEMAT[n] || n; };
const auMat = () => { let m = 0; try { if (P && P.c) m = Estallidos.mia() | 0; } catch (e) { } return auMatN(m); };   // de qué está hecho lo que hace el jugador actual
const auMatId = id => { const D = Estallidos.DE, m = D[id] ?? D[id + '1'] ?? D[id + '0'] ?? D[id + '2']; return m === undefined ? null : auMatN(m); };
function auPropio(c) {   // su ataque básico: el de la lista, o el de su «sound» ajustado a su peso y a su materia
  if (AU_PROPIO[c.id]) return AU_PROPIO[c.id]; if (c.sound === 'punch') return ['pesado', 'nudillos'].includes(Andares.de(c, {}).n) ? 'maza' : 'jab'; if (c.sound === 'magic') return AU_DEMAGIA[auMatId(c.id)] || 'magic'; return null;
}
function auRayo(m, dur, vol, ritmo) {   // rayo sostenido: el bucle de su materia mientras dura
  const a = SFX.ctx, n = 'r_' + m; if (!AU_BUF[n]) { auPide(n); return false; } if (ensayando) return true; const t = a.currentTime, s = a.createBufferSource(), g = a.createGain(), v = vol; s.buffer = AU_BUF[n][0]; s.loop = true; s.playbackRate.value = ritmo;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .06); g.gain.setValueAtTime(v, t + Math.max(.07, dur - .22)); g.gain.linearRampToValueAtTime(.0001, t + dur + .06); s.connect(g); g.connect(auSalida(a)); s.start(t, Math.random() * 1.5); s.stop(t + dur + .1); return true;
}
function auSfx(type, arg) {   // lo llama sfx(): devuelve true si ya ha sonado aquí
  if (type === 'tec' && arg) { if (OPT.snd === 'clasico') { const [[n]] = TecSon.lee(arg); sfx(n); return true; } return TecSon.toca(arg); } if (OPT.snd === 'clasico') return false; auSalida(SFX.ctx); const T = auNombres(), c = P && P.c, id = c ? c.id : '', propio = c && c.sound === type, kaiju = id === 'kaiju' && P.breath; let n = AU_IGUAL[type] || type, R = 1, k = 1;
  let V = OPT.vol / 70 * AU_VOL; const tono = .9 + sndHash(id) * .22;
  if (type === 'beam' || type === 'charge') {   // el aliento de Godzilla conserva el suyo, que va al paso de las placas
    if (kaiju || !(arg > 0)) return false; const m = auMat(); if (type === 'beam') { if (!auRayo(m, arg, V * .95, tono)) return false; auToca('x_' + m, V * .4, 1.15); return true; }
    if (!AU_BUF['c_' + m]) { auPide('c_' + m); return false; } return auToca('c_' + m, V, Math.min(3, Math.max(.4, 2 / arg)));
  }
  if (type === 'ult') { if (P && me && P !== me) { const o = Mezcla.pide('ult', 'tecnica'); if (o) V *= o.v; } const q = arg || id, m = auMatId(q) || auMat(); if (!auToca('u_' + m, V, .92 + sndHash(q) * .18)) return false; if (T.R['mel_' + q]) auToca('mel_' + q, V * .8); else if (q === 'lobo') auToca('howl', V); return true; }
  if (type === 'boom') { n = 'x_' + (typeof arg === 'string' ? arg : auMat()); if (arg === 'fuego') n = 'boom'; }
  else if (type === 'magic') n = AU_DEMAGIA[auMat()] || AU_MAT[id] || n;
  if (propio && !P.skin) n = auPropio(c) || n;
  if ((type === 'hit' || type === 'kill') && auFoe[arg]) n = type + '_' + auFoe[arg];
  if (type === 'strum') n = arg === 'perfect' || arg === 'miss' ? 'strum' + arg : n; else if (type === 'bass') n = 'bajo' + (arg % 8 === 2 ? 1 : arg % 8 === 3 || arg % 8 === 7 ? 2 : arg % 8 === 6 ? 3 : 0); else if (type === 'note') n = 'nota' + (arg % 5);
  if (!T.R[n]) return false; const v = V * (propio ? 0.8 : 1); if (v <= 0) return true; if (!AU_BUF[n]) { auPide(n); return n.startsWith('ui'); } if (ensayando) return true; const o = Mezcla.pide(type, propio ? 'basico' : ''); if (!o) return true;
  if (!auToca(n, v, propio ? 0.86 + sndHash(id) * 0.3 : AU_TONO.has(type) ? 0.87 + sndHash(id + type) * 0.28 : 1, null, 0, o)) return false; return true;
}
const AU_VOL = 0.34;
const AU_TONO = new Set(['dash', 'zap', 'throw', 'sword', 'slam', 'shield', 'jump', 'slash', 'whoosh', 'magic', 'punch', 'swing', 'smoke', 'rock', 'fire', 'freeze', 'laser']);   // los usa medio plantel: cada personaje, a su altura de tono

// ---------------------------------------------------------------- cada lugar con su aire
const AU_ECOS = { campo: [0.5, 0.35, 0.1], calle: [0.9, 0.4, 0.2], sala: [1.3, 0.5, 0.26], cueva: [2.6, 0.35, 0.4], metal: [1.5, 0.7, 0.24] };   // segundos, brillo, cantidad
const AU_LUGAR = {   // c: capas con su volumen; s: sonidos sueltos [de, a segundos, volumen]; eco
  base: { c: { rio: 0.6, viento: 0.5, magico: 0.4 }, s: { pajaro: [3, 9, 0.5], campanita: [9, 20, 0.4] }, n: { grillos: 0.8 }, ns: { buho: [14, 30, 0.6], campanita: [9, 20, 0.4] }, eco: 'campo' },
  olimpo: { c: { viento: 0.6, magico: 0.6 }, s: { campanita: [6, 15, 0.7], pajaro: [5, 13, 0.5] }, eco: 'sala' }, duat: { c: { viento: 0.6, cueva: 0.7 }, s: { lejano: [18, 40, 0.5], gota: [6, 15, 0.4] }, eco: 'cueva' }, maravillas: { c: { hojas: 0.6, magico: 0.7 }, s: { campanita: [4, 11, 0.6], pajaro: [3, 9, 0.6] }, eco: 'campo' }, atlantida: { c: { mar: 0.5, cueva: 0.7 }, s: { burbujon: [2, 6, 0.8], lejano: [20, 45, 0.5] }, eco: 'cueva' },
  bifrost: { c: { magico: 0.9, nave: 0.4 }, s: { campanita: [5, 13, 0.7] }, eco: 'sala' }, nautilus: { c: { nave: 0.7, mar: 0.5 }, s: { metal: [6, 15, 0.9], burbujon: [3, 9, 0.7] }, eco: 'metal' }, oz: { c: { viento: 0.4, hojas: 0.6, magico: 0.4 }, s: { pajaro: [2, 7, 0.6], campanita: [12, 28, 0.4] }, eco: 'campo' }, bosque: { c: { viento: 0.5, hojas: 0.9 }, s: { pajaro: [2, 8, 0.7] }, eco: 'campo' }, desierto: { c: { viento: 1 }, s: { lejano: [22, 45, 0.4] }, eco: 'campo' }, nieve: { c: { ventisca: 0.9 }, s: { lejano: [25, 50, 0.35] }, eco: 'campo' },
  cementerio: { c: { viento: 0.8, grillos: 0.5 }, s: { buho: [7, 18, 0.8], crujido: [9, 22, 0.8] }, eco: 'calle' }, volcan: { c: { lava: 1, fuego: 0.6 }, s: { burbujon: [1.5, 5, 0.8] }, eco: 'cueva' }, ciudad: { c: { ciudad: 1 }, s: { coche: [5, 14, 0.7] }, eco: 'calle' }, pantano: { c: { rio: 0.3, grillos: 0.8 }, s: { gota: [2, 6, 0.7], buho: [18, 40, 0.5], burbujon: [4, 11, 0.4] }, eco: 'campo' },
  cristal: { c: { cueva: 0.9 }, s: { gota: [1.5, 5, 1], campanita: [6, 14, 0.8] }, eco: 'cueva' }, laberinto: { c: { neon: 1 }, s: { crujido: [18, 40, 0.5] }, eco: 'sala' }, agencia: { c: { reloj: 0.8, nave: 0.3 }, s: { pitido: [10, 24, 0.6] }, eco: 'sala' }, nave: { c: { nave: 1 }, s: { metal: [6, 16, 0.9], pitido: [9, 22, 0.6] }, eco: 'metal' }, estrella: { c: { nave: 1 }, s: { pitido: [6, 15, 0.7], metal: [14, 30, 0.6] }, eco: 'metal' },
  reino: { c: { viento: 0.35, magico: 0.6 }, s: { pajaro: [3, 9, 0.6] }, eco: 'campo' }, helado: { c: { ventisca: 0.8 }, s: { campanita: [8, 20, 0.5] }, eco: 'campo' }, tren: { c: { tren: 1, viento: 0.6 }, s: {}, eco: 'campo' }, barco: { c: { lluvia: 0.9, mar: 1 }, s: { trueno: [6, 16, 0.9], crujido: [4, 10, 1] }, eco: 'campo' }, hogwarts: { c: { cueva: 0.35, fuego: 0.7 }, s: { campanita: [8, 20, 0.6], buho: [12, 30, 0.6] }, eco: 'cueva' },
  ooo: { c: { viento: 0.4, magico: 0.4 }, s: { pajaro: [2, 7, 0.6], campanita: [10, 24, 0.5] }, eco: 'campo' }, sanctum: { c: { fuego: 0.7, cueva: 0.4 }, s: { gota: [5, 13, 0.5] }, eco: 'cueva' }, claro: { c: { viento: 0.7 }, s: { crujido: [7, 18, 0.7], lejano: [15, 35, 0.6] }, eco: 'calle' }, camping: { c: { rio: 0.5, grillos: 0.8, fuego: 0.3 }, s: { buho: [10, 25, 0.7] }, eco: 'campo' },
  jurasico: { c: { hojas: 0.8, rio: 0.4 }, s: { lejano: [8, 20, 1], pajaro: [2, 6, 0.8] }, eco: 'campo' }, coliseo: { c: { publico: 1, viento: 0.3 }, s: { ovacion: [9, 22, 0.8] }, eco: 'calle' }, shibuya: { c: { ciudad: 0.9, publico: 0.6 }, s: { coche: [5, 12, 0.7], pitido: [6, 14, 0.7] }, eco: 'calle' }, super: { c: { neon: 0.9, publico: 0.15 }, s: { pitido: [4, 12, 0.7] }, eco: 'sala' },
  namek: { c: { viento: 0.7, mar: 0.4 }, s: { lejano: [25, 50, 0.3], gaviota: [14, 34, 0.4] }, eco: 'campo' }, cubos: { c: { viento: 0.4, rio: 0.3 }, s: { pajaro: [4, 11, 0.5], nota2: [20, 45, 0.5] }, eco: 'campo' } };
function auAire() {   // unas veces por segundo: funde las capas del lugar, cambia el eco y suelta algún sonido
  const a = SFX.ctx; if (!a || a.state !== 'running' || !SFX.out) return; const t = a.currentTime, clas = OPT.snd === 'clasico', lob = game && game.lobby, k = !game ? '' : lob ? 'base' : (BIOMES[curBiome] || {}).snd || curBiome, L = AU_LUGAR[k], on = L && !clas && !SFX.muted && !document.hidden;
  const am = OPT.amb === undefined ? 60 : OPT.amb, paro = !lob && state !== 'playing' && state !== 'netguest', V = on ? am / 60 * OPT.vol / 70 * AU_VOL * 0.42 * (paro ? 0.4 : 1) : 0; SFX.amb.gain.setTargetAtTime(V, t, 0.5);
  if (k !== auLugarK || clas !== auAire.c) { auLugarK = k; auAire.c = clas; auSuelto = {}; const E = L && !clas && OPT.fx !== 'bajo' ? AU_ECOS[L.eco] : null; if (E) SFX.eco.buffer = auEco(a, E[0], E[1]); SFX.ecoG.gain.setTargetAtTime(E ? E[2] : 0, t, 0.3); }
  if (!on || am <= 0) { if (!on) for (const n in auCapaOn) auCapa(a, n, 0); return; } const noche = lob && L.n ? cdHora(game.t)[0] : 0, C = Object.assign({}, L.c); if (L.n) for (const n in L.n) C[n] = L.n[n] * noche; for (const n of new Set([...Object.keys(auCapaOn), ...Object.keys(C)])) auCapa(a, n, C[n] || 0);
  const S = noche > 0.5 ? L.ns : L.s; for (const n in S) { const [lo, hi, v] = S[n]; if (auSuelto[n] === undefined) { auPide(n); auSuelto[n] = t + 1 + Math.random() * hi; } if (t > auSuelto[n]) { auSuelto[n] = t + lo + Math.random() * (hi - lo); if (!paro) auToca(n, v * (0.6 + Math.random() * 0.4), 0.9 + Math.random() * 0.2, SFX.amb); } }
  if (!lob && state === 'playing' && me && !me.dead && me.hp > 0 && me.hp < me.maxHp * 0.25 && t > auLat) { auLat = t + 0.75 + me.hp / me.maxHp; auToca('latido', OPT.vol / 70 * AU_VOL * 0.8); }   // con poca vida se oye el corazón
}
function auCapa(a, n, v) {
  let c = auCapaOn[n]; if (!c) { if (v <= 0) return; if (!AU_BUF[n]) { auPide(n); return; } c = auCapaOn[n] = { s: a.createBufferSource(), g: a.createGain() }; c.s.buffer = AU_BUF[n][0]; c.s.loop = true; c.g.gain.value = 0; c.s.connect(c.g); c.g.connect(SFX.amb); c.s.start(0, Math.random() * 7); }
  c.g.gain.setTargetAtTime(v, a.currentTime, 0.8); if (v <= 0) { c.x = (c.x || 0) + 1; if (c.x > 14) { try { c.s.stop(); } catch (e) { } delete auCapaOn[n]; } } else c.x = 0;
}
let auPre = 0; setInterval(() => {   // primero lo que suena siempre y lo del personaje que llevas; luego el resto, poco a poco
  if (!SFX.ctx || SFX.ctx.state !== 'running') return; auSalida(SFX.ctx); auAire(); if (OPT.snd === 'clasico') return;
  if (game) for (const Q of players) if (Q && Q.c && AU_PIDE.size < 6) { TecSon.prepara(Q.c.id); const m = auMatId(Q.c.id) || 'fuego'; for (const n of [auPropio(Q.c), Q.c.sound, AU_DEMAGIA[m], 'x_' + m, 'u_' + m, 'r_' + m, 'c_' + m]) if (n) auPide(n); }
  if (auPre < 0 || AU_PIDE.size > 3) return; const T = auNombres(), B = ['punch', 'hit', 'kill', 'hurt', 'boom', 'pickup', 'gem', 'coin', 'magic', 'dash', 'zap', 'slam', 'ready', 'boton', 'uiabre', 'uicierra', 'uielige'], L = MOBILE ? B : [...B, ...Object.keys(T.R).filter(n => !/^(u|c|mel)_|^(bajo|nota|strum)/.test(n))];
  for (let i = 0; i < 3; i++) { auPide(L[auPre % L.length]); if (++auPre >= L.length * 2) { auPre = -1; return; } }
}, 400);
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button, .card, select'); if (b && !b.disabled && SFX.ctx && (OPT.snd === 'clasico' || performance.now() - Mezcla.suena > 60)) sfx('boton'); });   // si el botón ya ha sonado por su cuenta, no se dobla
