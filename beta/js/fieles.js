'use strict';
// Excepciones que conservan el cuerpo y el arma originales.
const FIEL_TODO = new Set();
const FIEL_CUERPO = new Set();   // Kratos, Superman, Naoya y Hollow Knight ya llevan el cuerpo de todos: con el antiguo no se les veían las manos (24-12-2026)
// Colores de los destellos al lanzar habilidades: los del propio personaje (principal, acento).
const PULSO_PAL = {
  caballerito: ['#f1f5f9', '#0b0d12'], espina: ['#ef4444', '#f5f5f4'], huesos: ['#60a5fa', '#f8fafc'], infinito: ['#60a5fa', '#c084fc'],
  proyector: ['#fbbf24', '#e2e8f0'], motosierra: ['#f97316', '#e5e7eb'], segador: ['#e2e8f0', '#111827'], gunter: ['#f8fafc', '#111827'],
  miku: ['#2dd4bf', '#ff65bc'], psiquico: ['#c084fc', '#57fff9'], sonrisa: ['#facc15', '#ff577d'], aura: ['#c084fc', '#facc15'],
  reyhielo: ['#7dd3fc', '#facc15'], lich: ['#4ade80', '#1c1917'], sombra: ['#475569', '#facc15'], guerrero: ['#fb923c', '#38bdf8'],
};
function pulsoPal(c) { const p = PULSO_PAL[c.id]; if (p) return p; const b = c.body && c.body !== c.color ? c.body : '#faffff'; return [c.color, b]; }
