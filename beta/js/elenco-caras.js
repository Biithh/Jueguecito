'use strict';
// =============================================================== Elenco · fichas y caras de los personajes nuevos
// Figuras.add(id, 'cuerpo arma colorA colorB', opciones) y Retratos.add(id, fn(piezas)). Las piezas son las mismas
// que usan los retratos de ChatGPT (face, cut, eyes, mirror, oval, dot, p, line, gem…). Frente de la cara = +Y.
(() => {
  const F = Figuras.add, R = Retratos.add, X = Figuras.kit;
  // ------------------------------------------------ Dragon Ball
  F('gohan', 'gi ki 4c1d95 1e40af');
  R('gohan', ({ face, cut, p, eyes, line, grad, K }) => { p('M-6 -12 L-2 -30 L3 -14 L9 -27 L10 -12Z', grad('#ffffff', '#94a3b8')); face(); cut('#ffffff', '#94a3b8', 0); eyes('#ef4444', 2); line('M-3 -14 Q-1 -8 -4 -3', '#cbd5e1', 1.6); });
  F('freezer', 'tail power f5f3ff a855f7', { tone: '#f5f3ff' });
  R('freezer', ({ face, oval, p, eyes, line, dot, mirror, K, W }) => { face('#ffffff', '#c7d2fe'); oval(0, -6, 12, 9.5, '#a855f7', K, 1.2); oval(-3, -9, 4, 2.5, '#e9d5ff', null); mirror(() => { p('M11 0 Q14 4 12 8', null, '#c084fc', 1.2); }); eyes('#dc2626', 2); line('M-3 11 Q0 12 3 11', '#7e22ce', 1.2); });
  F('cell', 'wing ki 84cc16 1f2937', { tone: '#f3e8ff' });
  R('cell', ({ face, p, eyes, mirror, dot, line, K, grad }) => { face('#f5f3ff', '#c4b5fd'); mirror(() => p('M3 -3 L12 -20 L18 -10 L14 4 L9 -2Z', grad('#a3e635', '#3f6212'))); p('M-6 -6 L0 -17 L6 -6 L0 -3Z', grad('#a3e635', '#3f6212')); mirror(() => { dot(10, -12, 1.4, K); dot(14, -8, 1.1, K); dot(7, -9, 1, K); line('M10 6 L13 11', '#a855f7', 1.4); }); eyes('#be185d', 2); });
  F('trunks', 'coat sword 1e3a8a a78bfa');
  R('trunks', ({ face, cut, eyes, line, K }) => { face(); cut('#c4b5fd', '#6d28d9', 1); eyes('#3b82f6'); line('M-5 11 Q0 13 5 11', K, .9); });
  F('buu', 'blob none f9a8d4 7e22ce', { tone: '#f9a8d4', paw: '#f9a8d4' });
  R('buu', ({ face, p, line, dot, mirror, eyes, grin, K, W }) => { face('#fbcfe8', '#ec4899'); line('M0 -12 Q-4 -24 6 -26 Q12 -27 8 -20', K, 5); line('M0 -12 Q-4 -24 6 -26 Q12 -27 8 -20', '#f472b6', 3.2); mirror(() => { dot(8, -6, 1.2, '#be185d'); dot(12, -2, 1, '#be185d'); line('M3 5 Q6 3 9 5', K, 1.4); }); grin(); });
  // ------------------------------------------------ Naruto
  F('sasuke', 'robe sword e5e7eb 6d28d9');
  R('sasuke', ({ face, cut, p, eyes, mirror, dot, K, grad }) => { face(); cut('#1e1b4b', K, 2); p('M-15 2 Q-20 -6 -15 -14 L-9 -8 Q-12 -2 -11 6Z', grad('#1e1b4b', K)); eyes(K, 2); mirror(s => { if (s > 0) { dot(6.3, 5.6, 1.7, '#dc2626'); dot(6.3, 5.6, .6, K); } else { dot(6.3, 5.6, 1.7, '#c4b5fd'); dot(6.3, 5.6, 1, null, '#4c1d95', .5); } }); });
  F('kakashi', 'vest knife 3f6212 1e3a8a');
  R('kakashi', ({ face, cut, p, eyes, mirror, dot, line, K, grad }) => { face(); cut('#f1f5f9', '#94a3b8', 0); p('M-15 2 Q0 -2 15 2 L14 -4 Q0 -8 -14 -4Z', '#1e3a8a'); dot(0, -2, 2.6, '#cbd5e1', K, .8); p('M-14 6 Q0 4 14 6 Q13 16 0 17 Q-13 16 -14 6Z', '#1e293b'); mirror(s => { if (s > 0) { line('M3 3 Q7 1 11 3', K, 1.4); } else { dot(6.5, 3.5, 2, '#dc2626', K, .7); line('M5 -2 L8 8', '#7f1d1d', 1); } }); });
  F('itachi', 'cloak star 111827 dc2626');
  R('itachi', ({ face, cut, p, eyes, mirror, dot, line, K, grad }) => { face(); cut('#111827', K, 3); p('M-15 -2 Q0 -6 15 -2 L14 -7 Q0 -11 -14 -7Z', '#1e3a8a'); line('M-8 -5 L8 -5', '#cbd5e1', 1.2); eyes(K, 2); mirror(() => { dot(6.3, 5.4, 1.8, '#dc2626'); dot(6.3, 5.4, .6, K); line('M3 7 L4 11', '#78350f', .9); }); });
  F('madara', 'plate spear 7f1d1d dc2626');
  R('madara', ({ face, p, eyes, mirror, dot, K, grad }) => { p('M-19 14 Q-26 -10 -12 -20 Q0 -27 13 -20 Q26 -10 19 14 L14 4 L16 14 L9 6 L10 -6 Q0 -2 -10 -6 L-9 6 L-16 14 L-14 4Z', grad('#1f2937', K)); face(); p('M-15 4 Q-20 -12 -8 -17 Q0 -20 9 -17 Q20 -12 15 4 L11 -3 L13 6 L6 -2 L-2 0 L-6 -4 L-9 3 L-12 -4Z', grad('#1f2937', K)); eyes(K, 2); mirror(() => { dot(6.3, 5.4, 1.8, '#dc2626'); dot(6.3, 5.4, .6, K); }); });
  // ------------------------------------------------ One Piece
  F('zoro', 'gi twinblade f4f1e8 16a34a');
  R('zoro', ({ face, cut, eyes, mirror, dot, line, p, K }) => { face(); cut('#4ade80', '#14532d', 5); eyes(K, 2); mirror(s => { if (s < 0) for (let j = 0; j < 3; j++) dot(15.5, -1 + j * 3, 1.2, '#facc15', K, .5); }); line('M-6 -3 L-3 6', '#7f1d1d', 1.3); });
  F('sanji', 'suit none 1f2937 3b82f6');
  R('sanji', ({ face, p, eyes, line, dot, mirror, K, W, grad }) => { face(); p('M-15 8 Q-21 -10 -6 -17 Q10 -20 16 -6 Q18 4 14 12 L9 2 Q2 -2 -3 2 L-6 -6 Q-10 1 -13 4Z', grad('#fde68a', '#ca8a04'));
    p('M-2 1 Q4 -6 13 -1 Q16 6 12 12 Q6 3 -2 1Z', grad('#fde68a', '#b45309')); mirror(s => { if (s < 0) { p('M2 4 Q7 3 11 2 Q10 7 6 7 Q3 7 2 4Z', W, K, .7); dot(6.5, 5, 1.4, K); line('M2 1 Q7 -2 11 0', K, 1.1); dot(10.5, -0.5, 1, null, K, .7); } });
    line('M4 11 L13 13', '#f5f5f4', 1.6); dot(13.5, 13.2, .9, '#f97316'); });
  F('ace', 'short fire 1f2937 f97316', { bare: true, tone: '#f0b98a' });
  R('ace', ({ face, cut, p, eyes, mirror, dot, line, oval, K, grad }) => { face('#f4c79a', '#c98a5a'); cut('#111827', K, 2); eyes(K, 1); mirror(() => { dot(8, 9, .6, '#9a5a32'); dot(10, 8, .6, '#9a5a32'); dot(9, 10.5, .5, '#9a5a32'); });
    oval(0, -9, 19, 9, grad('#fb923c', '#c2410c'), K, 1.3); oval(0, -10, 10, 7.5, grad('#fdba74', '#ea580c'), K, 1); line('M-10 -6 Q0 -3 10 -6', '#7c2d12', 1.6); dot(-5, -5, 1.6, '#3b82f6', K, .5); dot(5, -5, 1.6, '#ef4444', K, .5); });
  // ------------------------------------------------ Jujutsu Kaisen
  F('megumi', 'school void 1e293b 334155');
  R('megumi', ({ face, cut, p, eyes, K, grad }) => { p('M-14 -2 L-20 -16 L-11 -12 L-12 -24 L-4 -15 L0 -27 L4 -15 L12 -24 L11 -12 L20 -16 L14 -2Z', grad('#1e293b', K)); face(); cut('#1e293b', K, 0); eyes('#1e3a8a', 2); });
  F('nobara', 'school hammer 1e293b c2703d');
  R('nobara', ({ face, cut, eyes, smile, K }) => { face(); cut('#c2703d', '#7c2d12', 5); eyes('#7c2d12'); smile(); });
  F('yuta', 'school sword f1f5f9 cbd5e1');
  R('yuta', ({ face, cut, eyes, mirror, line, K }) => { face('#fde7cf', '#e2b38f'); cut('#111827', K, 2); eyes('#1e293b', 1); mirror(() => line('M3 8 Q6 9 9 8', '#64748b', 1)); });
  F('toji', 'suit spear 111827 9ca3af', { tone: '#f2c7a0' });
  R('toji', ({ face, cut, eyes, line, K }) => { face(); cut('#111827', K, 4); eyes('#14532d', 2); line('M-6 10 L-2 12', '#b45f4a', 1.3); line('M-5 9 L-4 13', '#b45f4a', .8); });
  F('maki', 'school spear 1e293b 166534');
  R('maki', ({ face, cut, p, glasses, eyes, K, grad }) => { p('M-4 -14 Q-2 -28 6 -26 Q4 -20 4 -14Z', grad('#166534', '#052e16')); face(); cut('#166534', '#052e16', 1); eyes('#3f6212', 2); glasses('#1f2937'); });
  // ------------------------------------------------ Kimetsu no Yaiba
  F('zenitsu', 'robe sword facc15 1f2937');
  R('zenitsu', ({ face, cut, eyes, p, K, grad }) => { face(); cut('#fde047', '#f97316', 2); eyes('#ca8a04', 1); p('M-4 -15 L0 -20 L4 -15Z', '#fb923c', null); });
  F('rengoku', 'robe sword f8fafc ef4444');
  R('rengoku', ({ face, p, eyes, line, mirror, K, grad }) => { p('M-18 10 Q-26 -8 -14 -18 L-18 -24 L-6 -20 Q0 -30 6 -20 L18 -24 L14 -18 Q26 -8 18 10 L12 0 L4 4 L0 -4 L-4 4 L-12 0Z', grad('#fde047', '#ef4444')); face(); p('M-15 6 Q-20 -10 -8 -16 Q0 -20 8 -16 Q20 -10 15 6 L10 -2 L4 1 L0 -6 L-4 1 L-10 -2Z', grad('#fde047', '#dc2626')); eyes('#f59e0b', 0); mirror(() => line('M2 0 Q7 -3 12 -1', '#dc2626', 2)); });
  F('inosuke', 'short twinblade 1e3a8a 64748b', { bare: true, tone: '#f2c7a0' });
  R('inosuke', ({ face, p, oval, dot, mirror, line, K, W, grad }) => { face('#94a3b8', '#475569'); mirror(() => { p('M8 -12 L18 -19 L14 -6Z', '#64748b'); }); p('M-11 -16 Q0 -22 11 -16 L8 -6 L-8 -6Z', '#334155', null); oval(0, 9, 7.5, 5.5, grad('#cbd5e1', '#64748b'), K, 1); mirror(() => { dot(2.6, 9, 1.2, K); p('M7 12 Q11 13 12 9 L9 11Z', W, K, .6); dot(7, 3, 1.6, '#e0f2fe', K, .6); dot(7, 3, .7, K); }); });
  F('nezuko', 'robe fist f9a8d4 7c2d12');
  R('nezuko', ({ face, cut, p, eyes, rect, mirror, line, K, grad }) => { p('M-16 14 Q-24 -2 -14 -16 Q0 -24 14 -16 Q24 -2 16 14 L12 4 L10 12 L6 0 L-6 0 L-10 12 L-12 4Z', grad('#111827', '#f97316')); face(); cut('#111827', K, 5); eyes('#ec4899', 1); p('M8 -14 L15 -20 L16 -11Z', '#f9a8d4'); rect(-9, 9, 18, 4, '#65a30d'); line('M-9 11 H9', '#365314', .8); });
  // ------------------------------------------------ Otros animes
  F('todoroki', 'suit ice 1e3a8a dc2626');
  R('todoroki', ({ face, p, eyes, mirror, line, K, grad }) => { face(); mirror(s => p('M0 -18 Q-12 -18 -15 -8 L-16 6 L-12 -2 L-9 2 L-6 -5 L0 -3Z', s > 0 ? grad('#ffffff', '#cbd5e1') : grad('#ef4444', '#991b1b'))); eyes('#64748b', 2); mirror(s => { if (s < 0) p('M3 -1 Q10 -4 14 2 Q13 9 6 8 Q2 5 3 -1Z', '#b45f4a88', null); }); });
  F('allmight', 'suit fist 1d4ed8 dc2626', { tone: '#f5c99b' });
  R('allmight', ({ face, p, eyes, mirror, grin, line, K, grad }) => { mirror(() => p('M2 -10 Q8 -30 14 -34 Q12 -22 9 -8Z', grad('#fde047', '#ca8a04'))); face(); p('M-15 4 Q-18 -12 -6 -16 Q6 -19 15 -10 L14 4 L9 -4 L0 0 L-9 -4Z', grad('#fde047', '#ca8a04')); mirror(() => { p('M3 2 L11 0 L10 5 L4 5Z', '#1e3a8a', K, .7); }); grin(); line('M-7 11 L7 11', K, .7); });
  F('ichigo', 'robe sword 111827 e5e7eb');
  R('ichigo', ({ face, cut, eyes, line, q, mask, K }) => { face(); cut('#fb923c', '#c2410c', 0); if (q.nvHollow > 0) { mask('#f8fafc', '#dc2626'); } else { eyes('#78350f', 2); line('M-6 -3 L-2 -2 M2 -2 L6 -3', K, 1.3); } });
  F('levi', 'vest twinblade 78350f e5e7eb');
  R('levi', ({ face, p, eyes, line, K, grad }) => { face(); p('M-14 4 Q-18 -14 0 -16 Q18 -14 14 4 L10 -4 L1 -6 L0 -1 L-1 -6 L-10 -4Z', grad('#1f2937', K)); eyes('#475569', 2); line('M-6 13 L6 13', '#f8fafc', 3); });
  F('mikasa', 'scarf twinblade 78350f b91c1c');
  R('mikasa', ({ face, cut, eyes, p, K, grad }) => { face(); cut('#111827', K, 5); eyes('#1f2937', 1); p('M-14 10 Q0 18 14 10 L13 15 Q0 22 -13 15Z', grad('#ef4444', '#991b1b')); });
  F('saitama', 'cape fist facc15 f8fafc', { tone: '#fde0c2' });
  R('saitama', ({ face, eyes, dot, line, mirror, K, W }) => { face('#ffe6cc', '#e9b98f'); line('M-11 -9 Q-6 -15 1 -14', '#ffffffcc', 2.4); dot(-8, -12, 1.6, '#ffffffdd'); mirror(() => { dot(6, 4.5, 1, K); line('M3 2 L9 2', K, 1); }); line('M-3 11 L3 11', K, .9); });
  F('genos', 'metal blast 374151 fb923c');
  R('genos', ({ face, cut, eyes, mirror, line, K }) => { face(); cut('#fde047', '#ca8a04', 2); mirror(() => { line('M8 -2 L15 0', '#374151', 1.5); }); eyes('#111827', 2); mirror(() => { line('M5 4 L10 4', '#f97316', .8); }); });
  F('gon', 'short fist 16a34a 15803d');
  R('gon', ({ face, p, eyes, smile, K, grad }) => { p('M-14 -2 L-18 -20 L-9 -15 L-8 -30 L-2 -18 L2 -34 L6 -18 L10 -30 L11 -15 L19 -20 L14 -2Z', grad('#14532d', K)); face(); p('M-15 2 Q-18 -12 -6 -14 Q6 -17 15 -8 L14 2 L9 -5 L4 -2 L0 -7 L-5 -2 L-10 -5Z', grad('#111827', '#14532d')); eyes('#78350f', 1); smile(); });
  F('killua', 'short claw 6d28d9 e2e8f0');
  R('killua', ({ face, cut, eyes, K }) => { face(); cut('#f8fafc', '#94a3b8', 2); eyes('#3b82f6', 1); });
  F('giorno', 'suit fist f472b6 facc15');
  R('giorno', ({ face, p, eyes, dot, mirror, K, grad }) => { face(); p('M-15 6 Q-19 -14 0 -16 Q19 -14 15 6 L13 -6 Q0 -10 -13 -6Z', grad('#fde047', '#ca8a04')); for (const x of [-6, 0, 6]) { dot(x, -9, 2.6, null, '#ca8a04', 1.4); } p('M-14 -3 Q-17 6 -14 13 L-12 3Z', grad('#fde047', '#ca8a04')); eyes('#0ea5e9', 1); });
  F('joseph', 'scarf fist 1e40af fbbf24');
  R('joseph', ({ face, cut, eyes, smile, K }) => { face(); cut('#78350f', '#451a03', 4); eyes('#16a34a'); smile(); });
  F('power', 'suit hammer f8fafc dc2626');
  R('power', ({ face, cut, p, eyes, mirror, line, K, grad }) => { face(); cut('#fca5a5', '#ca8a04', 3); mirror(() => p('M3 -10 L7 -20 L9 -9Z', grad('#ef4444', '#7f1d1d'))); eyes('#f97316', 1); mirror(() => line('M5 4 L8 7 M8 4 L5 7', '#7c2d12', .7)); p('M-3 10 L0 13 L3 10Z', '#fff', K, .6); });
  F('jinwoo', 'coat twinblade 0f172a 8b5cf6');
  R('jinwoo', ({ face, cut, eyes, p, K, grad }) => { p('M-17 10 Q-21 -14 0 -19 Q21 -14 17 10 L13 0 Q0 -6 -13 0Z', grad('#1e1b4b', K)); face(); cut('#111827', K, 1); eyes('#a78bfa', 2); });
  F('yor', 'dress needle 111827 facc15');
  R('yor', ({ face, cut, p, eyes, dot, smile, K, grad }) => { p('M-16 12 Q-23 -6 -13 -16 Q0 -22 13 -16 Q23 -6 16 12 L12 0 L-12 0Z', grad('#111827', K)); face(); cut('#111827', K, 3); p('M-13 -8 Q0 -15 13 -8 L12 -5 Q0 -12 -12 -5Z', '#facc15', K, .8); for (const x of [-9, 0, 9]) dot(x, -10, 1.8, '#fde047', '#a16207', .6); eyes('#dc2626', 1); smile(); });
  F('fern', 'robe staff 111827 7e22ce');
  R('fern', ({ face, p, eyes, K, grad }) => { p('M-16 14 Q-23 -6 -13 -16 Q0 -22 13 -16 Q23 -6 16 14 L13 2 L-13 2Z', grad('#a855f7', '#581c87')); face(); p('M-15 6 Q-19 -12 0 -16 Q19 -12 15 6 L13 -4 Q8 -1 0 -2 Q-8 -1 -13 -4Z', grad('#a855f7', '#581c87')); eyes('#7e22ce', 1); });

  // ------------------------------------------------ mascotas (vista desde arriba, delante = +Y)
  const A = NV.art;
  const blob = (g, x, y, rx, ry, f, l) => { g.fillStyle = f; g.strokeStyle = l || '#0b0b12'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); g.stroke(); };
  const eye2 = (g, y, dx, r, c) => { g.fillStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * dx, y, r, 0, TAU); g.fill(); } };
  const legs = (g, z, R, c) => { const w = Math.sin(z.t * 16) * R * 0.25; g.fillStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * R * 0.55, R * 0.35 + w * s, R * 0.22, 0, TAU); g.fill(); g.beginPath(); g.arc(s * R * 0.55, -R * 0.45 - w * s, R * 0.22, 0, TAU); g.fill(); } };
  function dog(g, z, body, dark, eye) { const R = z.r; legs(g, z, R, dark); g.lineWidth = 2.5; g.strokeStyle = dark; g.beginPath(); g.moveTo(0, -R * 0.8); g.quadraticCurveTo(Math.sin(z.t * 12) * R * 0.5, -R * 1.2, 0, -R * 1.4); g.stroke();
    blob(g, 0, -R * 0.1, R * 0.6, R * 0.85, body); blob(g, 0, R * 0.7, R * 0.5, R * 0.48, body); g.fillStyle = dark; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * R * 0.2, R * 0.55); g.lineTo(s * R * 0.6, R * 0.25); g.lineTo(s * R * 0.5, R * 0.75); g.fill(); }
    g.fillStyle = dark; g.beginPath(); g.ellipse(0, R * 1.08, R * 0.2, R * 0.14, 0, 0, TAU); g.fill(); eye2(g, R * 0.78, R * 0.2, R * 0.09, eye); }
  A.dogw = (g, z) => dog(g, z, '#f1f5f9', '#475569', '#1e293b');
  A.dogb = (g, z) => dog(g, z, '#1f2937', '#030712', '#f8fafc');
  A.pakkun = (g, z) => { dog(g, z, '#a16207', '#422006', '#111'); g.fillStyle = '#1e3a8a'; g.fillRect(-z.r * 0.45, z.r * 0.4, z.r * 0.9, z.r * 0.16); };
  A.tiger = (g, z) => { const R = z.r, fl = Math.sin(z.t * 20); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? 'rgba(251,146,60,.5)' : 'rgba(239,68,68,.45)'; g.beginPath(); g.ellipse(Math.sin(k * 2.1 + z.t * 9) * R * 0.4, -R * (0.6 + k * 0.25), R * (0.5 - k * 0.06), R * 0.4, 0, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'source-over'; legs(g, z, R, '#c2410c'); blob(g, 0, -R * 0.1, R * 0.62, R * 0.9, '#f97316'); g.strokeStyle = '#7c2d12'; g.lineWidth = 2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(-R * 0.55, k * R * 0.3); g.quadraticCurveTo(0, k * R * 0.3 + R * 0.15, R * 0.55, k * R * 0.3); g.stroke(); }
    blob(g, 0, R * 0.78, R * 0.52, R * 0.48, '#fb923c'); eye2(g, R * 0.85, R * 0.2, R * 0.1, '#fde047'); g.fillStyle = '#fef3c7'; g.beginPath(); g.arc(0, R * 1.1 + fl, R * 0.18, 0, TAU); g.fill(); };
  A.celljr = (g, z) => { const R = z.r; legs(g, z, R, '#1e3a8a'); blob(g, 0, 0, R * 0.7, R * 0.95, '#60a5fa'); g.fillStyle = '#1e3a8a'; for (const [x, y] of [[-.3, -.3], [.25, -.1], [0, .3], [-.2, .1], [.3, -.5]]) { g.beginPath(); g.arc(x * R, y * R, R * 0.09, 0, TAU); g.fill(); }
    for (const s of [-1, 1]) { g.fillStyle = '#93c5fd'; g.beginPath(); g.moveTo(s * R * 0.3, -R * 0.4); g.lineTo(s * R * 0.95, -R * 1.0); g.lineTo(s * R * 0.4, -R * 0.1); g.fill(); }
    blob(g, 0, R * 0.75, R * 0.45, R * 0.42, '#e9d5ff'); eye2(g, R * 0.9, R * 0.17, R * 0.09, '#be185d'); };
  A.rika = (g, z) => { const R = z.r, b = Math.sin(z.t * 3); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(168,85,247,.25)'; g.beginPath(); g.arc(0, 0, R * 1.4, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
    for (const s of [-1, 1]) { g.strokeStyle = '#0b0b12'; g.lineWidth = R * 0.32; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * R * 0.6, R * 0.2); g.quadraticCurveTo(s * R * 1.4, R * 0.6 + b * 3, s * R * 0.9, R * 1.4); g.stroke(); g.strokeStyle = '#e2e8f0'; g.lineWidth = R * 0.2; g.stroke(); }
    blob(g, 0, 0, R * 0.95, R * 1.05, '#cbd5e1'); g.fillStyle = '#94a3b8'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.arc(k * R * 0.3, -R * 0.55, R * 0.18, 0, TAU); g.fill(); }
    blob(g, 0, R * 0.7, R * 0.55, R * 0.42, '#e2e8f0'); g.fillStyle = '#0b0b12'; g.beginPath(); g.ellipse(0, R * 0.95, R * 0.42, R * 0.15, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; for (let k = -3; k <= 3; k++) g.fillRect(k * R * 0.11 - 1, R * 0.86, 2, R * 0.12); eye2(g, R * 0.6, R * 0.22, R * 0.12, '#f0abfc'); };
  function shade(g, z, armor, glow, horns) { const R = z.r, fl = 0.5 + 0.5 * Math.sin(z.t * 8); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(124,58,237,${0.18 + 0.12 * fl})`; g.beginPath(); g.arc(0, 0, R * 1.35, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
    for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(15,10,30,.6)'; g.beginPath(); g.arc(Math.sin(k * 1.7 + z.t * 5) * R * 0.5, -R * (0.7 + k * 0.18), R * (0.4 - k * 0.05), 0, TAU); g.fill(); }
    for (const s of [-1, 1]) blob(g, s * R * 0.62, R * 0.2, R * 0.3, R * 0.3, armor); blob(g, 0, 0, R * 0.6, R * 0.75, armor); blob(g, 0, R * 0.45, R * 0.42, R * 0.4, '#0f0a1e');
    if (horns) { g.fillStyle = armor; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * R * 0.2, R * 0.3); g.lineTo(s * R * 0.75, -R * 0.2); g.lineTo(s * R * 0.35, R * 0.55); g.fill(); } }
    g.shadowColor = glow; g.shadowBlur = 8; eye2(g, R * 0.6, R * 0.15, R * 0.09, glow); g.shadowBlur = 0; }
  A.shadow = (g, z) => shade(g, z, '#1e1b4b', '#a78bfa', 0);
  A.igris = (g, z) => { shade(g, z, '#450a0a', '#f87171', 1); g.strokeStyle = '#991b1b'; g.lineWidth = 2; g.beginPath(); g.moveTo(-z.r * 0.6, z.r * 0.4); g.quadraticCurveTo(0, z.r * 1.2, z.r * 0.7, z.r * 0.3); g.stroke(); };
  A.beru = (g, z) => { const R = z.r; shade(g, z, '#1e1b4b', '#c4b5fd', 0); g.strokeStyle = '#312e81'; g.lineWidth = 2.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * R * 0.4, R * 0.6); g.quadraticCurveTo(s * R * 0.9, R * 1.1, s * R * 0.3, R * 1.35); g.stroke(); } };

  // ================================================ Marvel
  F('pantera', 'suit claw 111827 a78bfa');
  R('pantera', ({ face, p, mirror, line, dot, K, grad }) => { face('#1f2937', '#030712'); mirror(() => { p('M7 -12 L12 -19 L14 -9Z', '#111827', K, 1); line('M4 -12 Q9 -6 12 2', '#a78bfa', .9); p('M3 2 Q8 -1 12 2 Q9 6 4 5Z', '#f8fafc', K, .7); }); line('M0 -15 L0 -4', '#a78bfa', 1); p('M-4 8 L0 11 L4 8', null, '#a78bfa', 1); });
  F('bruja', 'cape psi 7f1d1d ef4444');
  R('bruja', ({ face, cut, p, eyes, mirror, line, K, grad }) => { face(); cut('#b91c1c', '#7f1d1d', 3); p('M-11 -8 L-6 -12 L0 -22 L6 -12 L11 -8 L6 -9 L0 -14 L-6 -9Z', grad('#ef4444', '#7f1d1d'), K, 1); mirror(() => p('M8 -9 L14 -20 L13 -7Z', grad('#ef4444', '#7f1d1d'), K, .8)); eyes('#dc2626', 1); });
  F('loki', 'cape knife 166534 facc15');
  F('nvlokit', 'robe runes 14532d 4ade80');
  R('loki', ({ c, face, cut, p, eyes, mirror, line, K, grad }) => { const god = c.skin === 'nvlokit'; p('M-15 14 Q-22 -4 -12 -14 L12 -14 Q22 -4 15 14 L11 2 L-11 2Z', grad('#111827', K)); face(); cut('#111827', K, 5); eyes(god ? '#4ade80' : '#15803d', 2);
    if (god) { mirror(() => { line('M9 -10 Q14 -20 10 -30 Q8 -34 11 -37', '#a16207', 2.2); line('M9 -10 Q14 -20 10 -30 Q8 -34 11 -37', '#fde047', 1); }); line('M-6 13 Q0 16 6 13', '#4ade80', .8); }
    else { p('M-13 -6 Q-14 -16 0 -18 Q14 -16 13 -6 L9 -10 L-9 -10Z', grad('#fde047', '#a16207'), K, 1); mirror(() => p('M8 -12 Q16 -20 14 -36 Q22 -22 13 -8Z', grad('#fde047', '#a16207'), K, 1)); } });
  F('venom', 'suit claw 0b0b0f 1e293b', { tone: '#0b0b0f', paw: '#0b0b0f' });
  R('venom', ({ face, p, mirror, line, K, W, grad }) => { face('#1f2937', '#030712'); mirror(() => p('M2 -2 Q10 -10 15 -2 Q12 6 4 4Z', W, K, 1)); p('M-10 5 Q0 18 10 5 Q0 9 -10 5Z', '#7f1d1d', K, .8); for (let k = -4; k <= 4; k++) p(`M${k * 2.2 - 1} ${6 + Math.abs(k) * -.3} L${k * 2.2} ${9.5 - Math.abs(k) * .4} L${k * 2.2 + 1} ${6 + Math.abs(k) * -.3}Z`, W); line('M1 11 Q3 16 -1 19', '#ec4899', 2); line('M-6 -14 Q0 -10 6 -14', '#475569', 1); });
  F('rocket', 'tunic cannon ea580c 7c4a2d', { tone: '#7c4a2d', paw: '#7c4a2d' });
  R('rocket', ({ face, p, mirror, dot, line, oval, K, W, grad }) => { mirror(() => p('M7 -8 L14 -17 L15 -5Z', grad('#a16207', '#422006'), K, 1)); face('#a16207', '#57340f'); p('M-15 -1 Q0 4 15 -1 L14 7 Q0 4 -14 7Z', '#1f2937'); mirror(() => { dot(6, 3, 2, W, K, .6); dot(6.5, 3.3, 1, K); }); oval(0, 9, 5.5, 4.2, '#e7d3b0', K, .8); dot(0, 7.5, 1.4, K); line('M-3 12 Q0 13 3 12', K, .7); line('M-8 -12 L8 -12', '#ea580c', 1.2); });
  F('tormenta', 'cape wind 111827 e0f2fe', { tone: '#8a5a3c' });
  R('tormenta', ({ face, p, mirror, dot, K, W, grad }) => { p('M-17 16 Q-25 -4 -12 -17 Q0 -24 12 -17 Q25 -4 17 16 L13 3 L-13 3Z', grad('#ffffff', '#cbd5e1')); face('#9a6744', '#5c3a24'); p('M-15 4 Q-19 -12 0 -16 Q19 -12 15 4 L12 -5 Q0 -9 -12 -5Z', grad('#ffffff', '#cbd5e1')); p('M-8 -10 L0 -15 L8 -10 L0 -12Z', '#94a3b8', K, .6); mirror(() => { dot(6, 4.5, 2.4, W); dot(6, 4.5, 3.6, 'rgba(224,242,254,.35)'); }); });
  F('magneto', 'cape power b91c1c 6b21a8');
  R('magneto', ({ face, p, eyes, mirror, line, K, grad }) => { face(); p('M-15 6 Q-18 -16 0 -19 Q18 -16 15 6 L11 6 L11 -2 Q0 -6 -11 -2 L-11 6Z', grad('#ef4444', '#7f1d1d'), K, 1.2); p('M-2 -19 L0 -26 L2 -19Z', '#7f1d1d', K, .8); mirror(() => line('M5 -14 L9 -6', '#6b21a8', 1.5)); eyes('#1e3a8a', 2); line('M-4 12 L4 12', K, .8); });
  F('ghostrider', 'coat flame 111827 f97316', { tone: '#e7e5e4' });
  R('ghostrider', ({ face, p, mirror, dot, line, q, K, W, grad }) => { const t = performance.now() / 1000; for (let k = 0; k < 7; k++) { const x = -12 + k * 4, h = 10 + ((k * 7 + Math.floor(t * 10)) % 5) * 2; p(`M${x - 4} -6 Q${x} ${-6 - h - 4} ${x + 4} -6Z`, k % 2 ? '#f97316' : '#fde047'); }
    face('#f5f5f4', '#a8a29e'); mirror(() => { p('M2 1 Q7 -3 11 2 Q8 7 3 6Z', K); dot(6.5, 3, 1.3, '#f97316'); }); p('M-2 8 L0 6 L2 8Z', K); line('M-7 11 H7', K, 1); for (let k = -3; k <= 3; k++) line(`M${k * 2} 10 V12.5`, K, .7); });
  F('moonknight', 'cape knife f8fafc e2e8f0', { tone: '#f8fafc' });
  R('moonknight', ({ face, p, mirror, line, K, W, grad }) => { p('M-17 14 Q-24 -10 0 -21 Q24 -10 17 14 L13 4 Q0 -2 -13 4Z', grad('#ffffff', '#cbd5e1'), K, 1); face('#f8fafc', '#cbd5e1'); mirror(() => p('M3 2 Q8 -1 12 2 Q8 5 3 4Z', K)); line('M-2 -15 Q4 -10 -2 -5', '#94a3b8', 1.6); });
  F('omniman', 'cape fist f8fafc dc2626');
  R('omniman', ({ face, p, eyes, mirror, line, K, grad }) => { face(); p('M-15 4 Q-18 -14 0 -17 Q18 -14 15 4 L12 -6 Q0 -10 -12 -6Z', grad('#1f2937', K)); eyes('#1e3a8a', 2); p('M-9 8 Q-5 6 0 8 Q5 6 9 8 Q10 12 6 12 Q3 10 0 11 Q-3 10 -6 12 Q-10 12 -9 8Z', grad('#1f2937', K)); });
  // ================================================ DC
  F('wonder', 'plate sword b91c1c facc15');
  R('wonder', ({ face, cut, p, eyes, dot, smile, K, grad }) => { p('M-17 16 Q-25 -4 -12 -17 Q0 -24 12 -17 Q25 -4 17 16 L13 3 L-13 3Z', grad('#1f2937', K)); face(); cut('#111827', K, 3); p('M-12 -7 Q0 -13 12 -7 L11 -4 Q0 -10 -11 -4Z', grad('#fde047', '#a16207'), K, .8); p('M0 -13 L1.5 -9.5 L-1.5 -9.5Z', '#dc2626'); dot(0, -10, 1.6, '#dc2626'); eyes('#1e3a8a', 1); smile(); });
  F('flash', 'suit spark dc2626 facc15');
  R('flash', ({ face, p, mirror, line, K, W, grad }) => { face('#ef4444', '#991b1b'); p('M-11 6 Q0 16 11 6 Q8 14 0 15 Q-8 14 -11 6Z', '#f2c7a0'); mirror(() => { p('M12 -6 L19 -10 L15 -4 L21 -3 L13 2Z', grad('#fde047', '#ca8a04'), K, .8); p('M3 2 Q8 -1 12 2 Q8 5 3 4Z', W, K, .7); }); line('M-3 12 Q0 13 3 12', K, .8); });
  F('aquaman', 'plate trident f97316 15803d');
  R('aquaman', ({ face, p, eyes, beard, K, grad }) => { p('M-17 16 Q-24 -4 -12 -17 Q0 -23 12 -17 Q24 -4 17 16 L13 3 L-13 3Z', grad('#a16207', '#422006')); face(); p('M-15 2 Q-18 -13 0 -16 Q18 -13 15 2 L11 -7 Q0 -11 -11 -7Z', grad('#a16207', '#422006')); eyes('#0ea5e9', 2); beard('#78350f', '#422006'); });
  F('jokerdc', 'suit card 7e22ce 22c55e', { tone: '#f8fafc' });
  R('jokerdc', ({ face, cut, p, mirror, dot, line, K, W, grad }) => { face('#ffffff', '#d4d4d8'); cut('#22c55e', '#14532d', 4); mirror(() => { p('M3 1 Q7 -1 11 1 Q8 6 4 5Z', '#3f3f46'); dot(7, 3, 1.2, '#16a34a'); }); p('M-11 7 Q0 17 11 7 Q0 12 -11 7Z', '#dc2626', K, .8); line('M-9 9 Q0 13 9 9', W, 1.2); });
  F('harley', 'vest bat 1e3a8a dc2626');
  R('harley', ({ face, p, mirror, eyes, dot, smile, K, grad }) => { p('M-12 -6 Q-24 -10 -24 6 Q-20 0 -14 2Z', grad('#f8fafc', '#f472b6')); p('M12 -6 Q24 -10 24 6 Q20 0 14 2Z', grad('#f8fafc', '#60a5fa')); face('#fdf2f8', '#f5d0c5'); p('M-15 2 Q-18 -14 0 -16 Q18 -14 15 2 L11 -6 Q0 -10 -11 -6Z', grad('#fef9c3', '#fde68a')); eyes('#2563eb', 1); dot(-8.5, 9, .9, K); smile(); });
  F('cyborg', 'metal cannon 94a3b8 ef4444', { tone: '#6b4a32', alloy: true });
  R('cyborg', ({ face, p, mirror, dot, line, K, W, grad }) => { face('#7a5236', '#4a2f1c'); p('M0 -16 Q16 -14 15 4 Q12 13 0 15Z', grad('#e2e8f0', '#64748b'), K, 1); line('M3 -12 L12 -6 M3 8 L12 4', '#475569', .8); dot(6.5, 3, 2.6, '#7f1d1d', K, .6); dot(6.5, 3, 1.5, '#ef4444'); dot(6.5, 3, 4, 'rgba(239,68,68,.25)'); dot(-6.5, 3.5, 1.4, K); line('M-3 11 Q0 12 3 11', K, .7); });
  // ---- mascotas de los héroes
  A.lokiclone = (g, z) => { g.globalAlpha *= 0.55 + 0.15 * Math.sin(z.t * 9); blob(g, 0, 0, z.r, z.r, '#166534', '#4ade80'); g.fillStyle = '#facc15'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 4, z.r * 0.5); g.quadraticCurveTo(s * 14, z.r * 0.9, s * 12, z.r * 1.6); g.lineTo(s * 8, z.r * 0.6); g.fill(); } };
  A.lokivar = (g, z) => { const R = z.r, v = z.v || 0; const C = ['#16a34a', '#166534', '#1e3a8a', '#7c2d12', '#15803d'][v]; legs(g, z, R, '#0b0b12'); blob(g, 0, 0, R * 0.8, R * 0.8, C); blob(g, 0, R * 0.5, R * 0.48, R * 0.45, v === 1 ? '#4d7c0f' : '#f2c7a0');
    if (v === 1) { g.fillStyle = '#365314'; g.beginPath(); g.ellipse(0, R * 1, R * 0.3, R * 0.25, 0, 0, TAU); g.fill(); } g.fillStyle = '#facc15'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3, R * 0.4); g.quadraticCurveTo(s * R * 0.9, R * 0.7, s * R * 0.8, R * 1.3); g.lineTo(s * R * 0.4, R * 0.5); g.fill(); } };
  A.telar = (g, z) => { const t = z.t, n = 10; g.globalCompositeOperation = 'lighter'; for (let k = 0; k < n; k++) { const a0 = k * TAU / n + 0.2, L = Math.min(1, t * 0.8) * z.r; g.strokeStyle = 'rgba(74,222,128,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); for (let j = 1; j <= 12; j++) { const r = L * j / 12, w = Math.sin(j * 1.7 + k * 3 + t * 2) * 18 * (j / 12); g.lineTo(Math.cos(a0) * r - Math.sin(a0) * w, Math.sin(a0) * r + Math.cos(a0) * w); } g.stroke(); g.strokeStyle = 'rgba(220,252,231,.7)'; g.lineWidth = 1; g.stroke(); } g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#14532d'; g.strokeStyle = '#4ade80'; g.lineWidth = 2; g.beginPath(); g.moveTo(-22, -30); g.lineTo(22, -30); g.lineTo(26, 6); g.lineTo(-26, 6); g.closePath(); g.fill(); g.stroke(); };
  A.shark = (g, z) => { const R = z.r, w = Math.sin(z.t * 14) * 0.25; g.save(); g.rotate(w); g.fillStyle = '#64748b'; g.beginPath(); g.moveTo(0, R * 1.3); g.quadraticCurveTo(R * 0.8, 0, 0, -R * 1.2); g.quadraticCurveTo(-R * 0.8, 0, 0, R * 1.3); g.fill(); g.strokeStyle = '#0b0b12'; g.lineWidth = 1.3; g.stroke();
    g.fillStyle = '#475569'; g.beginPath(); g.moveTo(0, -R * 1.1); g.lineTo(-R * 0.6, -R * 1.6); g.lineTo(R * 0.6, -R * 1.6); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * R * 0.4, R * 0.2); g.lineTo(s * R * 1.1, -R * 0.2); g.lineTo(s * R * 0.4, -R * 0.2); g.fill(); } g.fillStyle = '#e2e8f0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-3, -R * 0.4); g.lineTo(3, -R * 0.4); g.fill(); eye2(g, R * 0.8, R * 0.25, 1.4, '#0b0b12'); g.restore(); };
  A.kraken = (g, z) => { const t = z.t, R = z.r; for (let k = 0; k < 7; k++) { const a = k * TAU / 7 + Math.sin(t + k) * 0.3, L = R * Math.min(1, t * 2) * (0.75 + 0.2 * Math.sin(t * 3 + k)); g.strokeStyle = '#0b0b12'; g.lineCap = 'round'; g.lineWidth = 16; g.beginPath(); g.moveTo(Math.cos(a) * R * 1.05, Math.sin(a) * R * 1.05); g.quadraticCurveTo(Math.cos(a + 0.5) * L * 0.7, Math.sin(a + 0.5) * L * 0.7, Math.cos(a) * R * 0.15, Math.sin(a) * R * 0.15); g.stroke(); g.strokeStyle = '#0f766e'; g.lineWidth = 12; g.stroke(); g.strokeStyle = '#5eead4'; g.lineWidth = 2; g.setLineDash([2, 6]); g.stroke(); g.setLineDash([]); } };
  A.gift = (g, z) => { const s = 1 + 0.15 * Math.sin(z.t * 14) * Math.min(1, z.t), R = z.r * s, C = ['#a855f7', '#22c55e', '#f97316'][z.v || 0]; g.fillStyle = C; g.strokeStyle = '#0b0b12'; g.lineWidth = 1.4; g.fillRect(-R, -R, R * 2, R * 2); g.strokeRect(-R, -R, R * 2, R * 2); g.fillStyle = '#facc15'; g.fillRect(-2, -R, 4, R * 2); g.fillRect(-R, -2, R * 2, 4); g.beginPath(); g.arc(-4, -R, 4, 0, TAU); g.arc(4, -R, 4, 0, TAU); g.fill(); };
  A.flyfoe = (g, z) => { g.globalAlpha *= 0.6; g.strokeStyle = '#f472b6'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-6 + k * 6, -z.r * 2); g.lineTo(-6 + k * 6, -z.r * 3.5); g.stroke(); } };
  A.turret = (g, z) => { const R = z.r; blob(g, 0, 0, R, R, '#64748b'); g.fillStyle = '#334155'; g.fillRect(-3, 0, 6, R * 1.5 - (z.kick || 0) * 3); blob(g, 0, 0, R * 0.55, R * 0.55, '#94a3b8'); g.fillStyle = '#ef4444'; g.beginPath(); g.arc(0, R * 0.2, 2.2, 0, TAU); g.fill(); };

  // ================================================ videojuegos
  F('hanzo', 'gi bow 475569 60a5fa');
  R('hanzo', ({ face, cut, p, eyes, beard, line, K, grad }) => { face(); cut('#111827', K, 1); line('M-13 -8 Q0 -12 13 -8', '#facc15', 2); eyes('#1e293b', 2); p('M-9 9 Q0 14 9 9 Q8 15 0 16 Q-8 15 -9 9Z', '#111827'); });
  F('widow', 'suit rifle 4c1d95 c084fc', { tone: '#7c8cd6' });
  R('widow', ({ face, cut, p, eyes, mirror, dot, K, grad }) => { face('#8b9ae0', '#5b67b0'); cut('#4c1d95', '#2e1065', 3); p('M10 -14 Q20 -22 22 -6 Q18 -10 14 -8Z', grad('#4c1d95', '#2e1065')); eyes('#facc15', 2); });
  F('winston', 'ape cannon 94a3b8 60a5fa', { tone: '#6b7280', paw: '#4b5563' });
  R('winston', ({ face, p, oval, mirror, dot, line, glasses, K, W, grad }) => { face('#6b7280', '#374151'); oval(0, 8, 9, 6.5, '#9ca3af', K, 1); mirror(() => dot(2.5, 7.5, 1.1, K)); line('M-4 12 Q0 13 4 12', K, .8); glasses('#bfdbfe'); });
  F('kiriko', 'robe knife f8fafc 38bdf8');
  R('kiriko', ({ face, cut, p, eyes, mirror, smile, K, W, grad }) => { face(); cut('#111827', K, 3); p('M-2 -16 Q4 -24 12 -18 Q10 -12 4 -12Z', W, K, .9); p('M3 -17 L6 -21 L8 -16Z', '#dc2626'); eyes('#1e293b', 1); smile(); });
  F('junkrat', 'short blast 78350f facc15', { bare: true });
  R('junkrat', ({ face, p, eyes, grin, line, K, grad }) => { for (let k = 0; k < 6; k++) p(`M${-12 + k * 5} -10 L${-10 + k * 5} -24 L${-7 + k * 5} -10Z`, k % 2 ? '#facc15' : '#f97316'); face('#f4c79a', '#c98a5a'); p('M-13 -6 Q0 -14 13 -6 L12 -2 Q0 -9 -12 -2Z', grad('#fde047', '#ca8a04')); eyes('#f97316', 2); grin(); line('M-8 2 L-4 4', '#7c2d12', 1); });
  F('jinx', 'vest rifle 1e3a8a ec4899');
  R('jinx', ({ face, p, eyes, mirror, line, grin, K, grad }) => { mirror(() => { line('M10 -4 Q22 6 18 22 Q16 30 20 36', '#1e3a8a', 5.2); line('M10 -4 Q22 6 18 22 Q16 30 20 36', '#3b82f6', 3.4); }); face(); p('M-15 2 Q-18 -14 0 -16 Q18 -14 15 2 L12 -5 L7 -2 L4 -6 L0 -1 L-4 -6 L-7 -2 L-12 -5Z', grad('#3b82f6', '#1e3a8a')); eyes('#ec4899', 1); grin(); line('M-12 6 Q-9 9 -11 12', '#60a5fa', 1); });
  F('vi', 'vest fist b91c1c f472b6', { mitt: true });
  R('vi', ({ face, cut, eyes, line, mirror, K }) => { face(); cut('#f472b6', '#9d174d', 4); eyes('#1e3a8a', 2); line('M-11 6 L-9 9 L-7 6 M-6 6 V9', '#1f2937', .9); line('M-3 12 Q0 13 3 12', K, .8); });
  F('luigi', 'gi wind 1d4ed8 16a34a');
  R('luigi', ({ face, p, eyes, mirror, line, dot, oval, K, W, grad }) => { face(); p('M-16 0 Q-18 -18 0 -19 Q18 -18 16 0 L18 2 Q0 -4 -18 2Z', grad('#22c55e', '#14532d'), K, 1.2); dot(0, -11, 4.6, W, K, .7); line('M-1.5 -13.5 V-8.5 H2', '#16a34a', 1.5); eyes('#1e3a8a', 1); oval(0, 9, 3.4, 3, '#f9a8a8', K, .7); mirror(() => p('M1 11 Q6 9 11 12 Q6 13 1 12Z', '#3b1f0e')); });
  F('bowser', 'beast claw 15803d f97316', { tone: '#facc15', paw: '#ca8a04' });
  R('bowser', ({ face, p, mirror, dot, line, oval, K, W, grad }) => { for (let k = 0; k < 6; k++) p(`M${-12 + k * 5} -12 Q${-10 + k * 5} -26 ${-6 + k * 5} -12Z`, '#ea580c'); mirror(() => p('M7 -12 L14 -22 L13 -8Z', '#fef3c7', K, 1)); face('#facc15', '#a16207'); oval(0, 9, 10, 6, '#fde68a', K, 1); mirror(() => { dot(6, 1, 2.2, W, K, .7); dot(6.5, 1.5, 1.1, '#dc2626'); line('M2 -3 L10 -5', '#ea580c', 2); p('M4 12 L6 15 L7 12Z', W); }); });
  F('dk', 'ape fist dc2626 7c4a2d', { tone: '#7c4a2d', paw: '#5b3520' });
  R('dk', ({ face, p, oval, mirror, dot, line, K, W, grad }) => { face('#7c4a2d', '#4a2a17'); p('M-6 -14 Q0 -22 6 -14Z', '#5b3520'); oval(0, 7, 11, 8, grad('#e7c29a', '#b58858'), K, 1); mirror(() => { dot(4.5, -1, 2, W, K, .6); dot(4.5, -0.5, 1, K); dot(2.5, 6, 1, K); }); line('M-6 11 Q0 14 6 11', K, 1); });
  F('pikachu', 'tail spark facc15 dc2626', { tone: '#facc15', paw: '#facc15' });
  R('pikachu', ({ face, p, mirror, dot, line, K, W, grad }) => { mirror(() => { p('M5 -10 L12 -30 L15 -8Z', grad('#fde047', '#ca8a04'), K, 1); p('M10 -24 L12 -30 L13.6 -22Z', K); }); face('#fde047', '#ca8a04'); mirror(() => { dot(6, 1, 2.3, K); dot(6.6, .2, .8, W); dot(10, 7, 3, '#ef4444'); }); p('M-1 5 L0 6 L1 5Z', K); line('M-3 8 Q-1.5 9.5 0 8 Q1.5 9.5 3 8', K, .8); });
  F('lucario', 'beast fist 3b82f6 1e3a8a', { tone: '#3b82f6', paw: '#111827' });
  R('lucario', ({ face, p, mirror, dot, line, K, W, grad }) => { mirror(() => { p('M5 -10 L13 -24 L14 -6Z', grad('#3b82f6', '#1e3a8a'), K, 1); }); face('#3b82f6', '#1e40af'); p('M-14 0 Q-10 -6 -4 -2 L0 4 L4 -2 Q10 -6 14 0 L12 6 L0 8 L-12 6Z', '#111827'); mirror(() => { dot(6, 1, 2, '#dc2626', K, .5); line('M12 2 L19 6 M12 5 L18 10', K, 1.8); }); p('M-5 9 Q0 14 5 9', null, K, .8); });
  F('mewtwo', 'tail psi d8b4fe 7e22ce', { tone: '#e9d5ff', paw: '#e9d5ff' });
  R('mewtwo', ({ face, p, mirror, dot, line, K, W, grad }) => { line('M0 -10 Q0 -22 6 -28', '#c4b5fd', 4.4); line('M0 -10 Q0 -22 6 -28', K, .8); mirror(() => p('M6 -12 L12 -20 L13 -8Z', grad('#e9d5ff', '#a78bfa'), K, 1)); face('#ede9fe', '#c4b5fd'); mirror(() => { p('M2 0 Q8 -3 12 1 Q9 5 3 4Z', W, K, .7); dot(7.5, 1.8, 1.4, '#7e22ce'); }); line('M-3 10 Q0 11 3 10', K, .7); });
  F('knuckles', 'beast fist dc2626 f8fafc', { tone: '#dc2626', paw: '#f8fafc', mitt: true });
  R('knuckles', ({ face, p, mirror, dot, line, oval, K, W, grad }) => { mirror(() => { p('M4 -6 Q14 -10 20 4 Q14 0 10 2Z', grad('#ef4444', '#991b1b'), K, 1); p('M2 -12 Q10 -22 18 -14 Q12 -14 8 -8Z', grad('#ef4444', '#991b1b'), K, 1); }); face('#ef4444', '#991b1b'); oval(0, 7, 10, 7, '#f2c7a0', K, .9); mirror(() => { p('M1 -2 Q7 -6 11 0 Q8 5 2 3Z', W, K, .7); dot(6, 0, 1.4, '#7c3aed'); }); dot(0, 5, 1.5, K); line('M-4 10 Q0 11 4 9', K, .8); });
  F('tails', 'tail none f59e0b fff7ed', { tone: '#fbbf24', paw: '#f8fafc', mitt: true });
  R('tails', ({ face, p, mirror, dot, oval, smile, K, W, grad }) => { mirror(() => p('M5 -10 L14 -22 L15 -6Z', grad('#fbbf24', '#d97706'), K, 1)); p('M-4 -15 L0 -23 L2 -14 L5 -20 L5 -13Z', '#f59e0b', K, .8); face('#fbbf24', '#d97706'); oval(0, 7, 11, 7, '#fff7ed', K, .8); mirror(() => { p('M1 -2 Q7 -6 11 0 Q8 5 2 3Z', W, K, .7); dot(6, .5, 1.5, '#1e3a8a'); }); dot(0, 5, 1.4, K); smile(); });
  F('spyro', 'dragon fire 7e22ce facc15', { tone: '#a855f7', paw: '#7e22ce' });
  R('spyro', ({ face, p, mirror, dot, line, oval, K, W, grad }) => { mirror(() => p('M5 -10 Q10 -24 16 -26 Q12 -16 12 -6Z', grad('#fde047', '#ca8a04'), K, 1)); p('M-4 -14 L0 -20 L4 -14Z', '#facc15', K, .8); face('#a855f7', '#6b21a8'); oval(0, 9, 9, 6, '#c084fc', K, .8); mirror(() => { p('M1 -1 Q7 -5 11 1 Q8 5 2 3Z', W, K, .7); dot(6.5, 1, 1.4, '#16a34a'); dot(3, 9, .9, K); }); });
  F('ratchet', 'vest axe 78350f 94a3b8', { tone: '#fbbf24', paw: '#fbbf24' });
  R('ratchet', ({ face, p, mirror, dot, line, oval, smile, K, W, grad }) => { mirror(() => { p('M6 -8 Q22 -24 26 -18 Q22 -6 12 -2Z', grad('#fbbf24', '#b45309'), K, 1); line('M12 -9 L20 -16', '#78350f', 1.4); }); face('#fbbf24', '#b45309'); line('M-6 -14 L-3 -8 M0 -16 L0 -10 M6 -14 L3 -8', '#78350f', 1.6); oval(0, 9, 8, 5, '#fef3c7', K, .7); mirror(() => { dot(6, 2, 2.2, '#16a34a', K, .6); dot(6.4, 1.5, .8, W); }); dot(0, 7, 1.4, '#d97706'); smile(); });
  F('jefemaestro', 'mech rifle 4d7c0f a3e635');
  R('jefemaestro', ({ helmet, visor, line, K }) => { helmet('#65a30d', '#365314', '#facc15'); visor('#fde047', '#a16207'); line('M-14 -8 L14 -8', '#365314', 1.2); });
  F('lara', 'vest gun 0f766e 78350f');
  R('lara', ({ face, p, eyes, line, smile, K, grad }) => { line('M0 -14 Q-2 -2 4 14 Q6 24 2 32', '#3b1f0e', 4.6); face(); p('M-15 4 Q-19 -14 0 -16 Q19 -14 15 4 L12 -6 Q0 -11 -12 -6Z', grad('#78350f', '#3b1f0e')); eyes('#78350f', 1); smile(); });
  F('geralt', 'coat sword 1f2937 94a3b8');
  R('geralt', ({ face, p, eyes, line, mirror, dot, K, grad }) => { line('M0 -14 Q0 -2 0 10', '#e5e7eb', 4); face(); p('M-15 4 Q-19 -14 0 -16 Q19 -14 15 4 L12 -6 Q6 -11 0 -9 Q-6 -11 -12 -6Z', grad('#ffffff', '#cbd5e1')); mirror(() => { p('M2 3 Q7 0 12 3 Q8 6 3 5Z', '#facc15', K, .7); line('M6.5 2 V5', K, .9); }); line('M-9 -2 L-6 10', '#9a3412', 1); line('M-8 10 Q0 14 8 10', '#94a3b8', 1.8); });
  F('dante', 'coat sword b91c1c 111827');
  R('dante', ({ face, cut, eyes, line, K }) => { face(); cut('#f8fafc', '#cbd5e1', 1); eyes('#1e3a8a', 2); line('M-3 12 Q1 13 5 11', K, .8); });
  F('cloud', 'suit sword 4c1d95 94a3b8');
  R('cloud', ({ face, p, eyes, line, K, grad }) => { p('M-15 -2 L-24 -10 L-14 -14 L-20 -26 L-8 -18 L-4 -32 L2 -18 L10 -30 L10 -16 L22 -20 L16 -8 L24 -2 L14 2Z', grad('#fde047', '#ca8a04'), K, 1); face(); p('M-15 4 Q-18 -12 0 -15 Q18 -12 15 4 L11 -6 L7 2 L3 -8 L-2 0 L-6 -8 L-11 0Z', grad('#fde047', '#ca8a04')); eyes('#38bdf8', 2); });
  F('sefirot', 'coat sword 111827 94a3b8');
  R('sefirot', ({ face, p, eyes, mirror, line, K, grad }) => { p('M-18 24 Q-24 -4 -12 -16 Q0 -22 12 -16 Q24 -4 18 24 L12 4 L-12 4Z', grad('#f1f5f9', '#94a3b8')); face(); p('M-15 6 Q-19 -14 0 -16 Q19 -14 15 6 L12 -4 L6 -8 L0 -2 L-6 -8 L-12 -4Z', grad('#f8fafc', '#cbd5e1')); mirror(() => { p('M2 3 Q7 0 12 3 Q8 6 3 5Z', '#4ade80', K, .7); line('M6.5 2 V5', K, 1); }); });
  F('chunli', 'gi fist 1d4ed8 facc15');
  R('chunli', ({ face, p, eyes, mirror, dot, smile, K, W, grad }) => { face(); p('M-15 2 Q-18 -14 0 -16 Q18 -14 15 2 L11 -6 Q0 -10 -11 -6Z', grad('#3b1f0e', '#111827')); mirror(() => { dot(11, -11, 6, grad('#3b1f0e', '#111827'), K, 1); dot(11, -11, 4.4, W, '#facc15', 1); }); eyes('#3b1f0e', 1); smile(); });
  F('raiden', 'robe spark f8fafc 1d4ed8');
  R('raiden', ({ face, p, mirror, dot, line, K, W, grad }) => { face(); p('M-26 2 L0 -26 L26 2 Q0 -4 -26 2Z', grad('#fde68a', '#a16207'), K, 1.2); line('M-18 -4 L0 -20 L18 -4', '#a16207', .8); mirror(() => { dot(6, 5, 2.4, W); dot(6, 5, 3.8, 'rgba(147,197,253,.4)'); }); p('M-8 11 Q0 18 8 11 L6 16 L0 19 L-6 16Z', '#f8fafc'); });
  F('ezio', 'robe knife f8fafc dc2626');
  R('ezio', ({ face, p, eyes, line, K, W, grad }) => { face(); p('M-17 12 Q-22 -14 0 -20 Q22 -14 17 12 L12 2 Q8 -6 0 -4 Q-8 -6 -12 2Z', grad('#ffffff', '#cbd5e1'), K, 1.2); p('M-3 -4 L0 2 L3 -4Z', W, K, .7); p('M-12 4 Q0 -4 12 4 L14 0 Q0 -10 -14 0Z', 'rgba(0,0,0,.25)'); eyes('#3b1f0e', 2); line('M-3 12 L3 12', K, .8); });
  F('yorha', 'robe sword 111827 f8fafc');
  R('yorha', ({ face, cut, p, line, K, W, grad }) => { face(); cut('#f8fafc', '#cbd5e1', 0); p('M-16 0 L16 0 L15 7 L-15 7Z', '#111827', K, .8); line('M-3 12 Q0 13 3 12', '#be123c', .9); });
  F('jett', 'suit knife 1e3a8a bae6fd');
  R('jett', ({ face, cut, p, eyes, smile, K, grad }) => { p('M8 -10 Q20 -14 22 2 Q16 -2 12 -2Z', grad('#bae6fd', '#38bdf8')); face(); cut('#f1f5f9', '#94a3b8', 3); eyes('#78350f', 1); smile(); });
  F('leon', 'coat gun 78350f e7d3b0');
  R('leon', ({ face, p, eyes, line, K, grad }) => { face(); p('M-15 4 Q-19 -14 0 -16 Q19 -14 15 4 L13 -6 Q6 -10 -2 -4 Q-10 -2 -14 6 Z', grad('#a16207', '#57340f')); p('M-2 -4 Q-10 0 -14 12 L-15 2Z', grad('#a16207', '#57340f')); eyes('#1e3a8a', 2); line('M-3 12 L3 12', K, .8); });
  F('freddy', 'beast fist 7c4a2d 111827', { tone: '#7c4a2d', paw: '#7c4a2d' });
  R('freddy', ({ face, p, mirror, dot, oval, line, rect, K, W, grad }) => { mirror(() => dot(12, -10, 4.6, '#7c4a2d', K, 1)); face('#8b5a35', '#5b3520'); rect(-6, -26, 12, 12, '#111827'); rect(-9, -15, 18, 3, '#111827'); oval(0, 8, 9, 6, '#c69c6d', K, .8); mirror(() => { dot(6, 0, 2.6, W, K, .6); dot(6, 0, 1.1, '#38bdf8'); dot(2, 6, 1.1, K); }); line('M-5 11 H5', K, 1); for (let k = -2; k <= 2; k++) line(`M${k * 2} 10 V12`, K, .5); p('M-5 16 L0 14 L5 16 L5 18 L0 16 L-5 18Z', K); });
  F('papyrus', 'plate bone f8fafc dc2626', { tone: '#f8fafc', paw: '#dc2626', mitt: true });
  R('papyrus', ({ face, p, mirror, dot, line, K, W, grad }) => { face('#f8fafc', '#d4d4d8'); mirror(() => { p('M2 0 Q7 -4 11 1 Q8 5 3 4Z', K); line('M3 -4 L11 -2', K, 1.4); }); p('M-1 6 L0 4 L1 6Z', K); p('M-9 9 Q0 15 9 9 Q0 12 -9 9Z', W, K, .9); for (let k = -3; k <= 3; k++) line(`M${k * 2.4} 9.5 V12.5`, K, .6); p('M-16 13 Q0 20 16 13 L14 18 Q0 24 -14 18Z', grad('#ef4444', '#991b1b')); });
  F('zagreus', 'gi sword 7f1d1d ef4444');
  R('zagreus', ({ face, cut, p, mirror, dot, line, K, grad }) => { face(); cut('#111827', K, 2); for (let k = -3; k <= 3; k++) p(`M${k * 4 - 2} -12 Q${k * 4} -22 ${k * 4 + 2} -12Z`, k % 2 ? '#22c55e' : '#16a34a'); for (let k = -3; k <= 3; k += 2) p(`M${k * 4 - 1.5} -14 Q${k * 4} -24 ${k * 4 + 1.5} -14Z`, '#ef4444'); mirror(s => { dot(6, 4, 1.7, s > 0 ? '#ef4444' : '#22c55e'); }); line('M-3 12 Q0 13 3 12', K, .8); });
  // ---- mascotas de los videojuegos
  A.dragons = (g, z) => { const L = z.len || 600, t = z.t; g.rotate(z.a); g.globalCompositeOperation = 'lighter'; for (const s of [-1, 1]) { const head = Math.min(L, t * 1400); g.strokeStyle = 'rgba(59,130,246,.5)'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); for (let x = 0; x <= head; x += 14) g.lineTo(x, s * Math.sin(x * 0.02 + t * 8) * 22); g.stroke(); g.strokeStyle = 'rgba(224,242,254,.85)'; g.lineWidth = 4; g.stroke();
      const hy = s * Math.sin(head * 0.02 + t * 8) * 22; g.fillStyle = 'rgba(147,197,253,.9)'; g.beginPath(); g.ellipse(head, hy, 18, 11, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(head + 6, hy - 4 * s, 2.5, 0, TAU); g.fill(); g.strokeStyle = 'rgba(224,242,254,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(head - 6, hy); g.quadraticCurveTo(head - 20, hy - 22 * s, head - 34, hy - 18 * s); g.stroke(); } g.globalCompositeOperation = 'source-over'; };
  A.kitsune = (g, z) => { const R = z.r; g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(56,189,248,${0.25 - k * 0.04})`; g.beginPath(); g.ellipse(0, -R * (0.6 + k * 0.5), R * 0.6, R * 0.5, 0, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over'; legs(g, z, R, '#0ea5e9'); blob(g, 0, 0, R * 0.55, R * 0.9, '#7dd3fc', '#0369a1'); blob(g, 0, R * 0.8, R * 0.45, R * 0.42, '#bae6fd', '#0369a1'); g.fillStyle = '#bae6fd'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * R * 0.2, R * 0.7); g.lineTo(s * R * 0.5, R * 0.3); g.lineTo(s * R * 0.45, R * 0.85); g.fill(); } g.fillStyle = '#e0f2fe'; g.beginPath(); g.arc(0, R * 1.2, R * 0.13, 0, TAU); g.fill(); };
  A.tire = (g, z) => { const R = z.r; g.rotate(z.t * 14); blob(g, 0, 0, R, R, '#1f2937'); g.strokeStyle = '#475569'; g.lineWidth = 2; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.stroke(); } blob(g, 0, 0, R * 0.45, R * 0.45, '#facc15'); g.fillStyle = '#dc2626'; g.beginPath(); g.arc(0, 0, R * 0.2 * (1 + 0.4 * Math.sin(z.t * 20)), 0, TAU); g.fill(); };
  A.beartrap = (g, z) => { const R = z.r, sh = z.go ? 0.2 : 1; g.strokeStyle = '#475569'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.fillStyle = '#94a3b8'; for (let k = 0; k < 10; k++) { const a = k * TAU / 10; g.beginPath(); g.moveTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(a + 0.15) * R * (1 - 0.5 * sh), Math.sin(a + 0.15) * R * (1 - 0.5 * sh)); g.lineTo(Math.cos(a + 0.3) * R, Math.sin(a + 0.3) * R); g.fill(); } };
  A.chomper = (g, z) => { const R = z.r, o = z.go ? 0 : 0.5 + 0.5 * Math.sin(z.t * 6); blob(g, 0, 0, R, R * 0.8, '#ec4899'); g.fillStyle = '#0b0b12'; g.beginPath(); g.ellipse(0, 0, R * 0.8, R * 0.5 * o + 1, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(k * R * 0.22 - 2, -R * 0.1); g.lineTo(k * R * 0.22, R * 0.15); g.lineTo(k * R * 0.22 + 2, -R * 0.1); g.fill(); } eye2(g, -R * 0.55, R * 0.3, 2, '#fde047'); };
  A.gooigi = (g, z) => { const R = z.r, w = Math.sin(z.t * 7) * 0.08; g.scale(1 + w, 1 - w); g.globalAlpha *= 0.85; legs(g, z, R, '#15803d'); blob(g, 0, 0, R * 0.8, R * 0.8, '#4ade80', '#166534'); blob(g, 0, R * 0.55, R * 0.55, R * 0.48, '#86efac', '#166534'); g.fillStyle = '#16a34a'; g.beginPath(); g.ellipse(0, R * 0.35, R * 0.6, R * 0.25, 0, Math.PI, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(-R * 0.3, -R * 0.2, R * 0.2, 0, TAU); g.fill(); };
  A.sparx = (g, z) => { const R = z.r, f = Math.sin(z.t * 40) * 0.5; g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(250,204,21,.35)'; g.beginPath(); g.arc(0, 0, R * 2, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(224,242,254,.75)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * R * 1.1, 0, R * 1.1, R * (0.4 + f * 0.2), s * 0.3, 0, TAU); g.fill(); } blob(g, 0, 0, R * 0.45, R * 1, '#facc15', '#a16207'); };
  A.disco = (g, z) => { const t = z.t; g.save(); g.rotate(t * 2); for (let k = 0; k < 10; k++) { g.rotate(TAU / 10); g.globalCompositeOperation = 'lighter'; g.fillStyle = `hsla(${(k * 36 + t * 200) % 360},90%,60%,.12)`; g.beginPath(); g.moveTo(0, 0); g.lineTo(z.r, -30); g.lineTo(z.r, 30); g.fill(); } g.restore(); g.globalCompositeOperation = 'source-over'; blob(g, 0, 0, 16, 16, '#cbd5e1'); g.fillStyle = '#f8fafc'; for (let k = 0; k < 8; k++) { g.fillRect(-12 + (k % 4) * 6, -6 + Math.floor(k / 4) * 6, 4, 4); } };
  A.pod = (g, z) => { blob(g, 0, 0, z.r * 1.2, z.r * 0.8, '#d6d3c2', '#3f3f46'); g.fillStyle = '#3f3f46'; g.fillRect(-z.r * 0.3, 0, z.r * 0.6, z.r * 1.3 - (z.kick || 0) * 3); g.fillStyle = '#f8fafc'; g.fillRect(-z.r, -z.r * 0.2, z.r * 2, 2); };
  A.assassin = (g, z) => { const R = z.r; legs(g, z, R, '#334155'); blob(g, 0, 0, R * 0.8, R * 0.8, '#e2e8f0'); blob(g, 0, R * 0.5, R * 0.5, R * 0.45, '#cbd5e1'); g.fillStyle = '#334155'; g.beginPath(); g.moveTo(-R * 0.15, R * 0.85); g.lineTo(0, R * 1.15); g.lineTo(R * 0.15, R * 0.85); g.fill(); g.fillStyle = '#dc2626'; g.fillRect(-R * 0.8, -R * 0.1, R * 1.6, R * 0.2); };
  A.animatronic = (g, z) => { const R = z.r, v = z.v || 0, C = ['#6366f1', '#facc15', '#b91c1c', '#eab308'][v]; legs(g, z, R, '#0b0b12'); blob(g, 0, 0, R * 0.85, R * 0.85, C); blob(g, 0, R * 0.55, R * 0.55, R * 0.5, C); g.fillStyle = C; if (v === 0) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * R * 0.3, R * 0.1, R * 0.16, R * 0.5, s * 0.2, 0, TAU); g.fill(); g.stroke(); }
    else for (const s of [-1, 1]) { g.beginPath(); g.arc(s * R * 0.45, R * 0.25, R * 0.2, 0, TAU); g.fill(); } if (v === 1) { g.fillStyle = '#f97316'; g.beginPath(); g.moveTo(-R * 0.2, R * 0.85); g.lineTo(0, R * 1.15); g.lineTo(R * 0.2, R * 0.85); g.fill(); } if (v === 2) { g.strokeStyle = '#fde047'; g.lineWidth = 2; g.beginPath(); g.moveTo(R * 0.6, 0); g.quadraticCurveTo(R * 1.1, R * 0.3, R * 0.9, R * 0.7); g.stroke(); }
    const gl = 0.6 + 0.4 * Math.sin(z.t * 9 + v); g.shadowColor = '#fde047'; g.shadowBlur = 6; eye2(g, R * 0.6, R * 0.2, R * 0.08 + gl, v === 2 ? '#fde047' : '#f8fafc'); g.shadowBlur = 0; };

  // ================================================ dibujos, películas, series e internet
  const { tr, ln, ball, el, pair, grad: kg, star } = X;
  const INK = '#0b1021';
  // cuerpos propios (vista desde arriba, delante = +Y, radio 16)
  function starBody(o, t) { const w = Math.sin(t * 10) * 0.08; ctx.save(); ctx.rotate(w); tr('M0 -20 L5 -7 L19 -6 L8 3 L12 17 L0 9 L-12 17 L-8 3 L-19 -6 L-5 -7Z', kg('#fbcfe8', '#ec4899'), INK, 1.5); tr('M-9 2 Q0 6 9 2 L8 9 Q0 12 -8 9Z', kg('#4ade80', '#15803d'), INK, 1); ball(-4, 6, 1.2, '#a855f7', null); ball(4, 7, 1.2, '#a855f7', null);
    pair(() => { el(4, -2, 2.4, 3, '#fff', INK, .7); ball(4, -1.5, 1.1, INK, null); ln('M2 -6 L6 -6', INK, .9); }); ln('M-4 3 Q0 5 4 3', INK, .9); ball(-3, -10, 1, '#f472b6', null); ctx.restore(); }
  function triBody(o, t) { const fl = Math.sin(t * 3) * 1.5; ctx.save(); ctx.translate(0, fl); el(0, 22, 10, 3, 'rgba(0,0,0,.2)', null); tr('M0 -18 L18 14 L-18 14Z', kg('#fde047', '#ca8a04'), INK, 1.6); for (let k = 0; k < 3; k++) ln(`M${-12 + k * 2} ${4 + k * 3} H${12 - k * 2}`, '#a16207', .7); for (let k = -1; k <= 1; k++) ln(`M${k * 5} 4 V14`, '#a16207', .6);
    el(0, 0, 6.5, 4.6, '#fff', INK, 1); ball(0, .5, 2.3, INK, null); ln('M-6 -2 Q0 -7 6 -2', INK, .8); tr('M-6 -18 L6 -18 L5 -27 L-5 -27Z', INK, null); tr('M-9 -18 H9 V-16 H-9Z', INK, null); tr('M-4 14 L0 17 L4 14 L4 18 L0 16 L-4 18Z', INK, null); ln('M-14 8 L-22 10', INK, 1.4); ln('M14 8 L22 10', INK, 1.4); ctx.restore(); }
  function toiletBody(o, t) { const sing = Math.sin(t * 9); el(0, 4, 13, 16, kg('#f8fafc', '#cbd5e1'), INK, 1.5); el(0, 4, 9.5, 12, kg('#bfdbfe', '#60a5fa'), INK, 1); tr('M-12 -12 H12 V-20 H-12Z', kg('#f1f5f9', '#cbd5e1'), INK, 1.3); ball(8, -16, 1.6, '#cbd5e1', INK, .7);
    ball(0, 6, 7.5, kg('#ffdeae', '#e69868'), INK, 1.1); tr('M-7 3 Q0 -3 7 3 L6 0 Q0 -5 -6 0Z', '#3b2414', null); pair(() => { ball(3, 6, 1.2, INK, null); }); el(0, 10 + sing * .4, 2.4, 1.4 + Math.abs(sing) * 1.6, '#7f1d1d', INK, .6); }
  function nyanBody(o, t) { const b = Math.round(Math.sin(t * 14) * 1); ctx.save(); ctx.translate(0, b); const C = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'];
    for (let k = 0; k < 6; k++) { ctx.fillStyle = C[k]; for (let j = 0; j < 4; j++) ctx.fillRect(-9 + k * 3, -16 - j * 6 - ((j + Math.floor(t * 8)) % 2) * 2, 3, 6); }
    ctx.fillStyle = INK; ctx.fillRect(-11, -14, 22, 22); ctx.fillStyle = '#fcd5a5'; ctx.fillRect(-10, -13, 20, 20); ctx.fillStyle = '#f9a8d4'; ctx.fillRect(-8, -11, 16, 16); ctx.fillStyle = '#db2777'; for (const [x, y] of [[-5, -8], [3, -6], [-2, -1], [4, 2], [-6, 2]]) ctx.fillRect(x, y, 2, 2);
    ctx.fillStyle = INK; ctx.fillRect(-8, 6, 16, 12); ctx.fillStyle = '#9ca3af'; ctx.fillRect(-7, 7, 14, 10); ctx.fillRect(-7, 5, 3, 3); ctx.fillRect(4, 5, 3, 3); ctx.fillStyle = INK; ctx.fillRect(-4, 10, 2, 2); ctx.fillRect(2, 10, 2, 2); ctx.fillRect(-2, 14, 4, 1); ctx.fillStyle = '#f9a8d4'; ctx.fillRect(-6, 13, 2, 2); ctx.fillRect(4, 13, 2, 2);
    ctx.fillStyle = '#9ca3af'; for (const s of [-1, 1]) { ctx.fillRect(s > 0 ? 9 : -12, -10 + ((Math.floor(t * 8) % 2) * 3), 3, 3); ctx.fillRect(s > 0 ? 9 : -12, 2 - ((Math.floor(t * 8) % 2) * 3), 3, 3); } ctx.restore(); }
  function hydraBody(o, t) { pair(s => { const f = Math.sin(t * 6 + s) * 0.15; ctx.save(); ctx.rotate(f); tr('M6 -4 Q28 -14 34 6 Q26 0 20 4 Q16 -2 10 4Z', kg('#fde047', '#a16207'), INK, 1.2); ln('M10 -2 Q22 -6 30 4', '#a16207', .7); ctx.restore(); });
    for (const s of [-1, 1]) ln(`M${s * 3} -10 Q${s * 6} -24 ${s * 2} -32`, INK, 3.4); el(0, 0, 11, 13, kg('#facc15', '#a16207'), INK, 1.4);
    for (let k = -1; k <= 1; k++) { const a = k * 0.55 + Math.sin(t * 4 + k * 2) * 0.12, x = Math.sin(a) * 18, y = Math.cos(a) * 16; ln(`M${k * 4} 6 Q${x * 0.6} ${y * 0.7} ${x} ${y}`, INK, 5); ln(`M${k * 4} 6 Q${x * 0.6} ${y * 0.7} ${x} ${y}`, '#eab308', 3.4); el(x, y + 2, 4, 5, kg('#fde047', '#a16207'), INK, 1); ball(x - 1.6, y + 3, .8, '#ef4444', null); ball(x + 1.6, y + 3, .8, '#ef4444', null); ln(`M${x - 3} ${y - 2} L${x - 5} ${y - 6} M${x + 3} ${y - 2} L${x + 5} ${y - 6}`, '#fde047', 1); } }
  function mothBody(o, t) { const fl = Math.sin(t * 9) * 0.18; pair(() => { ctx.save(); ctx.rotate(-fl); tr('M3 -2 Q24 -22 34 -6 Q32 8 4 6Z', kg('#fb923c', '#c2410c'), INK, 1.3); el(20, -6, 5, 4, '#38bdf8', INK, .9); ball(20, -6, 1.6, '#fde047', null); tr('M3 4 Q18 8 24 22 Q12 22 3 10Z', kg('#fde047', '#ea580c'), INK, 1.1); ball(14, 13, 2.5, '#38bdf8', INK, .7); ctx.restore(); });
    el(0, 0, 5.5, 14, kg('#fef3c7', '#a16207'), INK, 1.2); for (let k = -2; k <= 2; k++) ln(`M-5 ${k * 4} H5`, '#a16207', .6); ball(0, 12, 5, kg('#fef3c7', '#d6a34a'), INK, 1); pair(() => { ball(2.4, 14, 1.8, '#38bdf8', INK, .6); ln('M2 16 Q6 22 8 24', INK, .9); }); }
  F('marceline', 'robe axe 1f2937 dc2626', { tone: '#94a3b8' });
  R('marceline', ({ face, p, eyes, mirror, K, W, grad }) => { p('M-17 28 Q-26 -4 -12 -17 Q0 -24 12 -17 Q26 -4 17 28 L12 4 L-12 4Z', grad('#1f2937', K)); face('#a5b4c8', '#64748b'); p('M-15 4 Q-18 -14 0 -16 Q18 -14 15 4 L12 -6 Q0 -10 -12 -6Z', grad('#1f2937', K)); eyes('#7f1d1d', 1); mirror(() => p('M2 10 L3 13.5 L4 10Z', W, K, .5)); });
  F('patricio', null, { body: starBody });
  R('patricio', ({ face, mirror, dot, line, K, W }) => { face('#fbcfe8', '#ec4899'); mirror(() => { dot(5, 0, 3.2, W, K, .8); dot(5, .5, 1.5, K); line('M2 -5 L8 -5', K, 1); }); line('M-6 7 Q0 12 6 7', K, 1.2); });
  F('homer', 'suit none f8fafc 1d4ed8', { tone: '#fde047' });
  R('homer', ({ face, p, mirror, dot, line, oval, K, W, grad }) => { face('#fde047', '#ca8a04'); line('M-4 -14 Q-2 -22 0 -14 M0 -14 Q2 -22 5 -14', '#3b2414', 1); mirror(() => { dot(5.5, 1, 3.6, W, K, .8); dot(5.5, 1.5, 1, K); }); oval(0, 10, 10, 6, '#c8a073', K, .8); line('M-5 11 Q0 13 5 11', K, 1); line('M-12 -2 Q-15 3 -12 6', '#3b2414', .8); });
  F('shrek', 'vest fist 78350f fef3c7', { tone: '#84cc16' });
  R('shrek', ({ face, p, mirror, dot, line, oval, K, W, grad }) => { mirror(() => { p('M13 -6 Q20 -10 22 -14 Q22 -8 16 -2Z', grad('#a3e635', '#4d7c0f'), K, 1); dot(21.5, -13.5, 1.4, '#365314'); }); face('#a3e635', '#4d7c0f'); mirror(() => { dot(5.5, 1, 2.2, W, K, .7); dot(5.5, 1.3, 1, '#78350f'); line('M2 -4 L9 -3', '#365314', 1.6); }); oval(0, 7, 3.4, 2.4, '#84cc16', K, .7); line('M-6 11 Q0 14 6 11', K, 1); });
  F('po', 'short fist 78350f 3b2a1a', { tone: '#f8fafc', paw: '#111827' });
  R('po', ({ face, mirror, dot, oval, smile, K, W, grad }) => { mirror(() => dot(12, -11, 4.6, '#111827', K, 1)); face('#f8fafc', '#cbd5e1'); mirror(() => { oval(6, 2, 4.6, 3.8, '#111827', null); dot(6, 2, 1.8, W); dot(6, 2.3, 1, '#16a34a'); }); dot(0, 7, 2, '#111827'); smile(); });
  F('stitch', 'beast gun 3b82f6 1e3a8a', { tone: '#3b82f6', paw: '#3b82f6' });
  R('stitch', ({ face, p, mirror, dot, oval, line, K, W, grad }) => { mirror(() => { p('M8 -6 Q22 -18 26 -4 Q20 0 12 2Z', grad('#3b82f6', '#1e3a8a'), K, 1); p('M12 -4 Q20 -12 22 -4Z', '#f9a8d4', null); }); face('#3b82f6', '#1e40af'); oval(0, 4, 11, 9, '#93c5fd', null); mirror(() => { oval(6, 0, 4, 4.6, K, null); dot(6.6, -1, 1.2, W); }); oval(0, 7, 4.6, 3.2, '#1e3a8a', K, .8); line('M-7 11 Q0 14 7 11', K, 1); });
  F('buzz', 'mech blast f8fafc 22c55e');
  R('buzz', ({ face, p, eyes, dot, line, smile, K, W, grad }) => { face(); p('M-14 0 Q-14 -14 0 -16 Q14 -14 14 0 L10 -8 Q0 -12 -10 -8Z', '#a855f7'); eyes('#3b82f6', 2); smile(); dot(0, 0, 18.5, 'rgba(186,230,253,.18)', '#e0f2fe', 1.2); line('M-10 -12 Q-6 -16 -2 -15', W, 1.6); });
  F('zuko', 'plate fire 991b1b 1f2937');
  R('zuko', ({ face, p, eyes, mirror, line, K, grad }) => { face(); p('M-4 -14 Q0 -30 4 -14Z', grad('#111827', K)); p('M-12 -10 Q0 -16 12 -10 L11 -6 Q0 -11 -11 -6Z', '#111827'); p('M0 -15 L-3 -12 L0 -11 L3 -12Z', '#facc15', K, .5); eyes('#d97706', 2); p('M1 -4 Q9 -7 14 0 Q13 9 5 9 Q1 5 1 -4Z', 'rgba(185,28,28,.55)', null); });
  F('toph', 'gi fist 16a34a facc15');
  R('toph', ({ face, cut, p, mirror, dot, K, W, grad }) => { face(); cut('#111827', K, 3); p('M-12 -9 Q0 -14 12 -9 L11 -7 Q0 -12 -11 -7Z', '#facc15'); mirror(() => { dot(6, 4, 2.4, '#e2e8f0', K, .6); dot(6, 4, 1.2, '#cbd5e1'); }); p('M-3 11 Q0 13 3 11', null, K, .8); });
  F('korra', 'vest ice 1e3a8a 0ea5e9', { tone: '#a0704c' });
  R('korra', ({ face, p, eyes, mirror, line, smile, K, grad }) => { line('M0 -14 Q0 -24 -2 -30', '#3b2414', 4); face('#b07a52', '#6f4529'); p('M-15 4 Q-18 -14 0 -16 Q18 -14 15 4 L11 -5 Q0 -9 -11 -5Z', grad('#3b2414', '#1c0f08')); mirror(() => line('M13 -2 Q16 6 13 12', '#3b2414', 2.6)); eyes('#0ea5e9', 2); smile(); });
  F('jack', 'gi sword f8fafc e2e8f0');
  R('jack', ({ face, p, eyes, dot, line, K, grad }) => { dot(0, -16, 5, '#111827', K, 1); face(); p('M-15 2 Q-18 -14 0 -16 Q18 -14 15 2 L11 -6 Q0 -10 -11 -6Z', '#111827'); eyes('#1f2937', 2); line('M-3 12 L3 12', K, .8); });
  F('bill', null, { body: triBody });
  R('bill', ({ p, dot, line, oval, K, W, grad }) => { p('M0 -18 L18 14 L-18 14Z', grad('#fde047', '#ca8a04'), K, 1.5); oval(0, 2, 6.5, 4.6, W, K, 1); dot(0, 2.5, 2.3, K); p('M-6 -18 L6 -18 L5 -27 L-5 -27Z', K); });
  F('perry', 'beast none 14b8a6 f97316', { tone: '#14b8a6', paw: '#f97316' });
  R('perry', ({ face, p, mirror, dot, oval, rect, K, W, grad }) => { face('#2dd4bf', '#0f766e'); p('M-14 -6 Q-15 -16 0 -18 Q15 -16 14 -6 L19 -4 Q0 -10 -19 -4Z', grad('#a16207', '#57340f'), K, 1); rect(-12, -9, 24, 2.4, '#111827'); mirror(() => { dot(5, 1, 2.2, W, K, .6); dot(5.4, 1.4, 1, K); }); oval(0, 9, 8, 5, '#f97316', K, 1); });
  F('gumball', 'short none 78350f 3b2a1a', { tone: '#60a5fa', paw: '#60a5fa' });
  R('gumball', ({ face, p, mirror, dot, smile, K, W, grad }) => { mirror(() => p('M6 -10 L14 -24 L16 -6Z', grad('#60a5fa', '#1d4ed8'), K, 1)); face('#60a5fa', '#2563eb'); mirror(() => { dot(5, 0, 3.6, W, K, .8); dot(5, .5, 1.6, K); }); smile(); dot(0, 6, 1.2, K); });
  F('yoda', 'robe sword 78350f a16207', { tone: '#86efac' });
  R('yoda', ({ face, p, mirror, dot, line, K, W, grad }) => { mirror(() => p('M10 -4 Q24 -10 30 -12 Q24 0 12 4Z', grad('#86efac', '#4d7c0f'), K, 1)); face('#a7f3d0', '#65a30d'); line('M-6 -12 Q0 -15 6 -12', '#4d7c0f', .8); line('M-4 -14 L-3 -20 M2 -14 L3 -19', '#e5e7eb', .8); mirror(() => { dot(5.5, 2, 2.6, '#3b2414', K, .6); dot(5, 1.4, .8, W); }); line('M-4 10 Q0 12 4 10', K, .8); });
  F('mando', 'plate gun 94a3b8 78350f', { alloy: true });
  R('mando', ({ helmet, p, K, grad }) => { helmet('#cbd5e1', '#64748b'); p('M-12 -1 H12 L12 3 H2 L2 13 H-2 L-2 3 H-12Z', '#0b0b12'); });
  F('harry', 'school pen 111827 dc2626');
  R('harry', ({ face, cut, glasses, line, smile, K }) => { face(); cut('#111827', K, 2); line('M-4 -12 L-1 -8 L-4 -6 L-1 -2', '#b91c1c', 1.2); glasses('#cbd5e1'); smile(); });
  F('gandalf', 'robe staff 94a3b8 e5e7eb');
  R('gandalf', ({ face, p, eyes, beard, mirror, K, W, grad }) => { face(); beard('#f8fafc', '#cbd5e1'); p('M-26 -2 Q0 -10 26 -2 Q0 4 -26 -2Z', grad('#9ca3af', '#4b5563'), K, 1.2); p('M-10 -6 Q0 -40 14 -34 Q6 -22 10 -6Z', grad('#9ca3af', '#4b5563'), K, 1.2); eyes('#1e3a8a', 2); mirror(() => p('M2 -3 L10 -5 L10 -2Z', '#e5e7eb')); });
  F('wick', 'suit pistol 111827 1f2937');
  R('wick', ({ face, p, eyes, beard, K, grad }) => { p('M-17 14 Q-24 -4 -12 -16 Q0 -22 12 -16 Q24 -4 17 14 L13 2 L-13 2Z', grad('#1f2937', K)); face(); p('M-15 4 Q-18 -14 0 -16 Q18 -14 15 4 L11 -6 L0 -2 L-11 -6Z', grad('#1f2937', K)); eyes('#3b2414', 2); beard('#1f2937', '#111827'); });
  F('terminator', 'coat rifle 111827 374151');
  R('terminator', ({ face, cut, p, mirror, dot, line, K, grad }) => { face(); cut('#3b2414', K, 4); p('M-15 1 L-1 1 L0 3 L1 1 L15 1 L13 7 L3 7 L0 4 L-3 7 L-13 7Z', '#0b0b12'); p('M2 -6 Q14 -8 14 2 Q14 12 4 14Z', grad('#e2e8f0', '#64748b'), K, .8); dot(7.5, 4, 2.4, '#7f1d1d'); dot(7.5, 4, 1.4, '#ef4444'); dot(7.5, 4, 4, 'rgba(239,68,68,.25)'); line('M-4 12 L4 12', K, .8); });
  F('neo', 'coat fist 111827 22c55e');
  R('neo', ({ face, cut, p, mirror, line, K }) => { face(); cut('#111827', K, 1); line('M-14 3 H14', K, 1.2); mirror(() => p('M2 1 Q7 -1 12 1 Q11 6 6 6 Q3 5 2 1Z', '#0b0b12', K, .6)); line('M-3 12 L3 12', K, .8); });
  F('eleven', 'vest psi 1e3a8a f472b6');
  R('eleven', ({ q, face, cut, eyes, line, K }) => { face(); cut('#78350f', '#3b1f0e', 4); eyes('#3b1f0e', 1); if ((q.nvNose || 0) > 0) line('M-1 6 Q-1.5 9 -1 12', '#dc2626', 1.4); line('M-3 12 Q0 13 3 12', K, .8); });
  F('ghostface', 'cloak knife 111827 f8fafc');
  R('ghostface', ({ face, p, mirror, oval, K, W, grad }) => { p('M-18 16 Q-24 -10 0 -22 Q24 -10 18 16 L14 8 Q0 -2 -14 8Z', grad('#1f2937', K), K, 1); oval(0, 2, 11, 15, grad('#ffffff', '#cbd5e1'), K, 1); mirror(() => p('M2 -4 Q6 -10 9 -2 Q7 4 3 2Z', K)); oval(0, 11, 3, 5.4, K, null); });
  F('kong', 'ape axe 3b2a1a 38bdf8', { tone: '#57340f', paw: '#3b2a1a' });
  R('kong', ({ face, p, oval, mirror, dot, line, K, W, grad }) => { face('#3b2a1a', '#1c120a'); oval(0, 6, 11, 8, grad('#57534e', '#292524'), K, 1); mirror(() => { dot(5, -2, 1.8, '#facc15', K, .5); dot(5, -1.8, .8, K); line('M2 -6 L9 -5', '#1c120a', 2); dot(2.5, 5, 1, K); }); line('M-6 10 Q0 12 6 10', K, 1); });
  F('ghidorah', null, { body: hydraBody });
  R('ghidorah', ({ face, p, mirror, dot, line, K, W, grad }) => { face('#facc15', '#a16207'); mirror(() => { p('M5 -10 L10 -22 L12 -8Z', '#fde047', K, .8); dot(6, 1, 1.8, '#dc2626'); }); line('M-6 10 Q0 6 6 10', K, 1); mirror(() => p('M3 10 L4 13 L5 10Z', W)); });
  F('mothra', null, { body: mothBody });
  R('mothra', ({ face, mirror, dot, line, K, grad }) => { face('#fef3c7', '#d6a34a'); mirror(() => { dot(6, 2, 3.4, '#38bdf8', K, .8); dot(5, 1, 1, '#fff'); line('M3 -8 Q8 -20 14 -24', K, 1); }); });
  F('skibidi', null, { body: toiletBody });
  R('skibidi', ({ face, p, mirror, dot, oval, K }) => { face(); p('M-12 -6 Q0 -16 12 -6 L11 -9 Q0 -18 -11 -9Z', '#3b2414'); mirror(() => dot(5, 1, 1.6, K)); oval(0, 9, 4, 3.2, '#7f1d1d', K, .8); });
  F('nyan', null, { body: nyanBody });
  R('nyan', ({ rect, K }) => { rect(-14, -12, 28, 24, '#9ca3af'); rect(-9, -4, 4, 4, K); rect(5, -4, 4, 4, K); rect(-3, 4, 6, 2, K); rect(-12, 2, 3, 3, '#f9a8d4'); rect(9, 2, 3, 3, '#f9a8d4'); });
  // ---- mascotas
  A.bat = (g, z) => { const R = z.r, f = Math.sin(z.t * 30); g.fillStyle = '#1f2937'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * R * 1.4, -R * (0.6 + f * 0.4), s * R * 1.8, R * 0.3); g.quadraticCurveTo(s * R, 0, 0, R * 0.3); g.fill(); } blob(g, 0, 0, R * 0.5, R * 0.7, '#111827'); eye2(g, R * 0.4, R * 0.18, 1.2, '#ef4444'); };
  A.donkey = (g, z) => { const R = z.r; legs(g, z, R, '#475569'); blob(g, 0, 0, R * 0.6, R * 0.9, '#94a3b8'); blob(g, 0, R * 0.8, R * 0.42, R * 0.45, '#94a3b8'); g.fillStyle = '#64748b'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * R * 0.32, R * 0.4, R * 0.12, R * 0.5, s * 0.4, 0, TAU); g.fill(); } g.fillStyle = '#e2e8f0'; g.beginPath(); g.ellipse(0, R * 1.1, R * 0.3, R * 0.18, 0, 0, TAU); g.fill(); };
  A.ogrito = (g, z) => { const R = z.r; blob(g, 0, 0, R * 0.8, R * 0.8, '#a3e635', '#3f6212'); for (const s of [-1, 1]) { g.fillStyle = '#84cc16'; g.fillRect(s * R * 0.8 - 2, -2, 4, 4); } eye2(g, R * 0.3, R * 0.25, 1.2, '#111'); };
  A.darwin = (g, z) => { const R = z.r; legs(g, z, R, '#0b0b12'); blob(g, 0, 0, R * 0.8, R, '#fb923c', '#9a3412'); g.fillStyle = '#fdba74'; g.beginPath(); g.moveTo(0, -R); g.lineTo(-R * 0.6, -R * 1.5); g.lineTo(R * 0.6, -R * 1.5); g.fill(); eye2(g, R * 0.5, R * 0.3, 2, '#fff'); eye2(g, R * 0.55, R * 0.3, 1, '#111'); };
  A.stag = (g, z) => { const R = z.r; g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(224,242,254,.25)'; g.beginPath(); g.arc(0, 0, R * 1.6, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; legs(g, z, R, 'rgba(224,242,254,.8)'); blob(g, 0, 0, R * 0.5, R * 0.95, 'rgba(240,249,255,.9)', '#bae6fd'); blob(g, 0, R * 0.95, R * 0.3, R * 0.38, 'rgba(240,249,255,.95)', '#bae6fd');
    g.strokeStyle = '#e0f2fe'; g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3, R * 0.9); g.lineTo(s * R * 0.8, R * 0.5); g.lineTo(s * R * 1.1, R * 0.8); g.moveTo(s * R * 0.6, R * 0.6); g.lineTo(s * R * 0.7, R * 0.15); g.stroke(); } };
  A.eagle = (g, z) => { const R = z.r, f = Math.sin(z.t * 12) * 0.3; g.fillStyle = '#78350f'; for (const s of [-1, 1]) { g.save(); g.rotate(s * f); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * R * 1.5, -R * 0.2, s * R * 2.2, R * 0.2); g.lineTo(s * R * 0.4, R * 0.4); g.fill(); g.restore(); } blob(g, 0, 0, R * 0.4, R * 0.9, '#57340f'); blob(g, 0, R * 0.8, R * 0.3, R * 0.3, '#f8fafc'); g.fillStyle = '#facc15'; g.beginPath(); g.moveTo(-2, R * 1.05); g.lineTo(0, R * 1.35); g.lineTo(2, R * 1.05); g.fill(); };
  A.beagle = (g, z) => dog(g, z, '#f5f5f4', '#a16207', '#111');
  A.toilet = (g, z) => { const R = z.r; blob(g, 0, 0, R * 0.9, R, '#f8fafc', '#475569'); blob(g, 0, 0, R * 0.6, R * 0.7, '#93c5fd', '#475569'); blob(g, 0, R * 0.1, R * 0.5, R * 0.5, '#ffdeae', '#0b0b12'); g.fillStyle = '#7f1d1d'; g.beginPath(); g.ellipse(0, R * 0.35, R * 0.15, R * 0.1 + Math.abs(Math.sin(z.t * 9)) * R * 0.12, 0, 0, TAU); g.fill(); };
  A.weird = (g, z) => { const t = z.t, R = z.r; g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 7; k++) { const a = k * 0.9 + t * 0.7, r = R * (0.25 + (k * 0.17) % 0.7); g.fillStyle = k % 2 ? 'rgba(250,204,21,.18)' : 'rgba(56,189,248,.18)'; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(t * (k % 2 ? 2 : -2)); g.beginPath(); g.moveTo(0, -18); g.lineTo(16, 12); g.lineTo(-16, 12); g.fill(); g.restore(); } g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(250,204,21,.7)'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(-40 + k * 10, -R * 0.6 + (k % 2 ? -8 : 8)); g.stroke(); };
  A.code = (g, z) => { const R = Math.min(z.r, 520), t = z.t; g.font = 'bold 11px monospace'; g.textAlign = 'center'; for (let k = 0; k < 40; k++) { const x = ((k * 97) % (R * 2)) - R, y = (((k * 53) + t * 160 * (1 + k % 3)) % (R * 2)) - R; g.fillStyle = `rgba(74,222,128,${0.15 + (k % 4) * 0.08})`; g.fillText(String.fromCharCode(0x30A0 + (k * 7 + Math.floor(t * 8)) % 90), x, y); } };
  A.dust = (g, z) => { const R = z.r, t = z.t; g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 24; k++) { const a = k * 2.4 + t * 0.6, r = R * ((k * 0.13 + t * 0.1) % 1); g.fillStyle = `rgba(253,224,71,${0.5 * (1 - r / R)})`; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 2, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over'; };
  A.rainbow = (g, z) => { g.globalAlpha *= 0.5; g.fillStyle = z.col; g.fillRect(-z.r, -z.r * 0.5, z.r * 2, z.r); };
  A.rainbowring = (g, z) => { const C = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7']; g.rotate(z.t * 4); for (let k = 0; k < 6; k++) { g.strokeStyle = C[k]; g.lineWidth = 4; g.globalAlpha = 0.7; g.beginPath(); g.arc(0, 0, z.r - k * 4, 0, Math.PI * 1.4); g.stroke(); } };
})();
