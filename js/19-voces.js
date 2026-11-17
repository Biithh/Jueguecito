'use strict';
// =============================================================== frases míticas (voz sintetizada del navegador) y efectos de sonido propios
// [texto, idioma, tono, velocidad] para la habilidad (a), la ulti (u), la 2ª habilidad (s) y el kamehameha al soltarlo (k); fx: efecto sintetizado extra
const VOICES = {
  cadena: { a: ['Get over here!', 'en', 0.45, 0.95], s: ['Come here!', 'en', 0.45, 1], fx: { a: 'chain', s: 'chain' } },
  dio: { a: ['無駄無駄無駄無駄!', 'ja', 1.1, 1.5], u: ['ザ・ワールド！時よ止まれ！', 'ja', 0.9, 1.05], s: ['ウリィィィィ！', 'ja', 1.3, 1] },
  verde: { u: ['Hulk smash!', 'en', 0.2, 0.85], fx: { u: 'bigclap' } },
  thanos: { u: ['I am inevitable.', 'en', 0.45, 0.8] },
  guerrero: { k: ['かめはめ', 'ja', 1.1, 1], kf: ['波ー！', 'ja', 1.1, 1], u: ['元気玉！', 'ja', 1.1, 1] },
  vegeta: { a: ['Big Bang Attack!', 'en', 0.9, 1.05], u: ['ファイナルフラッシュ！', 'ja', 0.9, 1], s: ['ギャリック砲！', 'ja', 0.9, 1.05] },
  karateka: { a: ['波動拳！', 'ja', 0.9, 1.1], u: ['真空波動拳！', 'ja', 0.85, 1], s: ['昇龍拳！', 'ja', 0.9, 1.1] },
  shinobi: { a: ['影分身の術！', 'ja', 1.2, 1.1], u: ['螺旋手裏剣！', 'ja', 1.2, 1.05], s: ['螺旋丸！', 'ja', 1.2, 1.1] },
  infinito: { a: ['術式順転、蒼', 'ja', 0.9, 0.9], u: ['領域展開。無量空処', 'ja', 0.85, 0.85], s: ['術式反転、赫', 'ja', 0.9, 0.9] },
  boxeador: { a: ['黒閃！', 'ja', 1, 1.1] },
  respiro: { a: ['水の呼吸！', 'ja', 1.1, 1.05], u: ['水の呼吸、拾ノ型、生生流転！', 'ja', 1.1, 1.05] },
  capitan: { u: ['戦え！', 'ja', 0.7, 0.9] },
  broly: { u: ['カカロット！', 'ja', 0.3, 0.8] },
  paladin: { u: ['Hammer down!', 'en', 0.55, 0.9] },
  ritmo: { u: ["Oh, let's break it down!", 'en', 1.2, 1.05] },
  angel: { u: ['Heroes never die!', 'en', 1.3, 1] },
  estrella: { u: ['Avengers... assemble!', 'en', 0.9, 0.85] },
  espartano: { u: ['BOY!', 'en', 0.3, 0.8] },
  saltarin: { a: ['Wahoo!', 'en', 1.8, 1.2], u: ["Let's-a go!", 'en', 1.7, 1.15] },
  arrendajo: { u: ['Ooooooooooh!', 'en', 1.2, 0.8] },
  mapache: { a: ['Death punch!', 'en', 1.4, 1.1] },
  duo: { a: ['¡Es hora de tu lección!', 'es', 1.3, 1.1], u: ['¿No has hecho tu lección?', 'es', 0.7, 0.9] },
  omni: { a: ["It's hero time!", 'en', 1.2, 1.1] },
  huesos: { u: ['Get dunked on.', 'en', 1.1, 0.9] },
  kai: { u: ['Ninjago!', 'en', 1.1, 1] }, cole: { u: ['Ninjago!', 'en', 0.8, 1] }, jay: { u: ['Ninjago!', 'en', 1.3, 1.1] }, zane: { u: ['Ninjago!', 'en', 1, 0.95] },
  segador: { u: ['Die! Die! Die!', 'en', 0.3, 0.9] },
  lich: { u: ['Caed.', 'es', 0.2, 0.7] },
  gunter: { u: ['Orgalorg.', 'en', 0.2, 0.7] },
  mercenario: { u: ['Maximum effort!', 'en', 1, 1.05] },
  explorador: { a: ['Hyaaah!', 'en', 1.4, 1.1] },
  claude: { u: ['Déjame pensarlo con calma.', 'es', 1, 1] },
  chatgpt: { u: ['Modo voz activado.', 'es', 1.1, 1.1] },
  balatro: { u: ['¡Escalera real!', 'es', 1, 1.05] },
  tron: { u: ['End of line.', 'en', 0.7, 0.9] },
  aura: { u: ['Aura infinita.', 'es', 0.6, 0.9] },
  tirano: { fx: { a: 'saber' } },
};
const VOICE_LANG = { en: 'en-US', ja: 'ja-JP', es: 'es-ES' };
let voiceList = null, voiceLast = {};
function pickVoice(lang) {
  try { if (!voiceList || !voiceList.length) voiceList = speechSynthesis.getVoices(); } catch (e) { return null; }
  const want = VOICE_LANG[lang] || lang; return voiceList.find(v => v.lang === want) || voiceList.find(v => v.lang && v.lang.startsWith(lang)) || null;
}
// si pones tu propio audio en sonidos/<personaje>_<hueco>.mp3 (por ejemplo sonidos/cadena_a.mp3), suena ese en vez de la voz sintetizada
const VOICE_FILE = {};   // key -> 'ok' | 'no'
function playVoiceFile(key, fallback) {
  const [id, slot] = key.split(':');
  if (VOICE_FILE[key] === 'no' || typeof VOICE_FILES === 'undefined' || !VOICE_FILES.includes(id + '_' + slot)) { fallback(); return; }   // solo los que estén en sonidos/lista.js
  const au = new Audio(`sonidos/${id}_${slot}.mp3`); au.volume = Math.min(1, OPT.vol / 70);
  let done = false; const fail = () => { if (done) return; done = true; VOICE_FILE[key] = 'no'; fallback(); };
  au.addEventListener('error', fail, { once: true });
  const pr = au.play(); if (pr && pr.then) pr.then(() => { done = true; VOICE_FILE[key] = 'ok'; }).catch(fail);
}
function sayLine(key) {   // key = "personaje:hueco"
  if (OPT.voices === false || OPT.voices === 0 || !(OPT.vol > 0)) return;
  const [id, slot] = key.split(':'), V = VOICES[id], L = V && V[slot]; if (!L) return;
  const now = performance.now(); if (voiceLast[key] && now - voiceLast[key] < 2500) return; voiceLast[key] = now;
  playVoiceFile(key, () => {});   // si no hay audio, no se dice nada (la voz del navegador sonaba mal)
}
function speakTTS(L) {
  if (typeof speechSynthesis === 'undefined') return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(L[0]); u.lang = VOICE_LANG[L[1]] || L[1]; const v = pickVoice(L[1]); if (v) u.voice = v; u.pitch = L[2]; u.rate = L[3]; u.volume = Math.min(1, OPT.vol / 70); speechSynthesis.speak(u); } catch (e) { /* sin voz en este navegador */ }
}
// dice la frase (y su efecto) del personaje que está actuando; pasa por sfx para que también suene en los invitados
function voiceFor(slot) {
  if (!P || game.lobby && P !== me) return;
  const id = P.c.id, V = VOICES[id]; if (!V) return;
  if (V.fx && V.fx[slot]) sfx(V.fx[slot]);
  if (V[slot] && (P === me || !me || d2(P.x, P.y, me.x, me.y) < 900 * 900)) sfx('voice', id + ':' + slot);
}
// efectos sintetizados nuevos
const SFX_EXTRA = {
  chain(a) { for (let i = 0; i < 10; i++) noiseBurst(a, 0.035, 0.05, 'bandpass', 2600 + Math.random() * 2400, i * 0.028); tone(a, 'square', 1400, 900, 0.25, 0.02, 0, 3000); },   // cadena metálica
  saber(a) { tone(a, 'sawtooth', 90, 140, 0.45, 0.05, 0, 700); tone(a, 'sawtooth', 92, 150, 0.45, 0.04, 0.02, 900); noiseBurst(a, 0.3, 0.03, 'bandpass', 400); },   // zumbido de sable
  bigclap(a) { noiseBurst(a, 0.12, 0.3, 'highpass', 1200); noiseBurst(a, 0.9, 0.18, 'lowpass', 300, 0.05); tone(a, 'sine', 90, 30, 0.8, 0.12, 0.03); },   // palmada brutal
};
