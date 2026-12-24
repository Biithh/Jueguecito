'use strict';
// =============================================================== modo Laboratorio (solo con el modo developer)
// Entras a un mapa sin oleadas y desde un panel pones los enemigos y jefes que quieras para probarlo todo.
const isDev = () => store('asedio_dev') === '1';
const LAB = { n: 1, god: true, hold: false, nocd: false };
function labActive() { return game && game.mode === 'lab' && !game.lobby && state === 'playing'; }
function labSpawnPos(i, n) {   // en corro delante del jugador, sin salirse del mapa
  const a = P.angle + (n > 1 ? (i / n - 0.5) * 1.8 : 0) + rand(-0.15, 0.15), d = 230 + rand(-30, 60);
  return { x: clamp(P.x + Math.cos(a) * d, 40, WORLD.w - 40), y: clamp(P.y + Math.sin(a) * d, 40, WORLD.h - 40) };
}
function labEnemy(type) {
  for (let i = 0; i < LAB.n; i++) { const e = spawnEnemy(type, labSpawnPos(i, LAB.n)); if (e) { e.xp = 0; e.coin = 0; if (LAB.hold) { e.labSp = e.speed; e.speed = 0; } } }
  sfx('pickup');
}
function labBoss(bk) {
  const p = labSpawnPos(0, 1), boss = spawnEnemy('jefe', p);
  boss.kind = bk.kind; boss.name = bk.name; boss.r = bk.r; boss.hp = boss.maxHp = boss.maxHp * bk.hp; boss.xp = 0;
  boss.ringT = 2.5; boss.aimT = 1.6; boss.sumT = 6; boss.ringOff = 0; boss.st = 'walk'; boss.stT = 1.5; boss.spin = 0; boss.shotT = 0; boss.mortT = 3; boss.lzT = 3; boss.globT = 2; boss.jumpT = 3; boss.tpT = 7; boss.hitP = [];
  if (LAB.hold) { boss.labSp = boss.speed; boss.speed = 0; }
  game.boss = boss; Jefes.presenta(boss, bk.sub);
}
function labClear() { for (const e of enemies) if (!e.dead) { burst(e.x, e.y, '#64748b', 5, 120, 3); e.dead = true; } enemies = []; ebullets = []; game.boss = null; sfx('dig'); }
function labHold(on) { LAB.hold = on; for (const e of enemies) { if (e.dead) continue; if (on) { if (e.labSp === undefined) { e.labSp = e.speed; e.speed = 0; } } else if (e.labSp !== undefined) { e.speed = e.labSp; delete e.labSp; } if (!on) { delete e.hx; delete e.hy; } } }
function labTick() {   // cada fotograma en el laboratorio
  if (!labActive()) { if ($('labPanel')) $('labPanel').style.display = 'none'; return; }
  if ($('labPanel')) $('labPanel').style.display = '';
  game.phase = 'lab'; game.phaseT = 1e9;
  if (LAB.nocd) { P.abCd = 0; P.secCd = 0; P.ult = 1; }
  if (LAB.hold) for (const e of enemies) { if (e.dead) continue; if (e.labSp === undefined) { e.labSp = e.speed; e.speed = 0; } if (e.hx === undefined) { e.hx = e.x; e.hy = e.y; } e.x += (e.hx - e.x) * 0.08; e.y += (e.hy - e.y) * 0.08; }   // anclados: los empujones se ven y luego vuelven
}
function buildLabPanel() {
  let box = $('labPanel');
  if (!box) {
    box = document.createElement('div'); box.id = 'labPanel'; document.body.appendChild(box);
    box.addEventListener('mousedown', e => e.stopPropagation()); box.addEventListener('pointerdown', e => e.stopPropagation());
  }
  const bt = (label, fn, cls, title) => `<button class="lb${cls ? ' ' + cls : ''}" data-f="${fn}"${title ? ` title="${title}"` : ''}>${label}</button>`;
  const types = Object.keys(ETYPES).filter(k => k !== 'jefe' && k !== 'pieza');
  box.innerHTML = `<div class="lh"><b>🛠️ Laboratorio</b><button class="lb lmin" data-f="min">${box.classList.contains('min') ? '▸' : '▾'}</button></div>
    <div class="lbody">
      <div class="lsec">Cantidad ${[1, 5, 10].map(n => bt('×' + n, 'n' + n, LAB.n === n ? 'on' : '')).join('')}</div>
      <div class="lsec"><div class="lt">Enemigos</div><div class="lgrid">${types.map(k => bt(ETYPES[k].name, 'e:' + k)).join('')}</div></div>
      <div class="lsec"><div class="lt">Jefes</div><div class="lgrid">${BOSS_KINDS.map(b => bt(b.name.replace(/^(El|La|Los|Las) /, ''), 'b:' + b.kind, '', b.name)).join('')}</div></div>
      <div class="lsec"><div class="lt">Eventos</div><div class="lgrid">${bt('Invasión', 'ev:inv')}${bt('Aliado atrapado', 'ev:res')}${bt('Horda dorada', 'ev:oro')}${bt('Cofre custodiado', 'ev:cofre')}</div></div>
      <div class="lsec"><div class="lt">Ulti combinada</div><div class="lgrid">${Duos.parejas(me).length ? Duos.parejas(me).map(k => bt('Traer a ' + charById(k).name, 'duo:' + k)).join('') : Duos.L.map(d => charById(d.a).name + ' + ' + charById(d.b).name).join(' · ')}</div></div>
      <div class="lsec"><div class="lt">Herramientas</div><div class="lgrid">
        ${bt((LAB.god ? '✅' : '⬜') + ' Inmortal', 'god', LAB.god ? 'on' : '')}${bt((LAB.hold ? '✅' : '⬜') + ' Enemigos quietos', 'hold', LAB.hold ? 'on' : '')}
        ${bt((LAB.nocd ? '✅' : '⬜') + ' Sin esperas + ulti', 'nocd', LAB.nocd ? 'on' : '')}${bt('⚡ Ulti llena', 'ult')}
        ${bt('⬆️ Subir nivel', 'lvl')}${bt('❤️ Curar', 'heal')}${bt('🧹 Borrar enemigos', 'clear', 'warn')}${bt('🏠 Volver a la base', 'home', 'warn')}
      </div></div>
      <div class="lnote">Los enemigos salen delante de ti. No dan monedas ni experiencia.</div>
    </div>`;
  box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => labAction(b.dataset.f)));
}
function labAction(f) {
  if (f === 'min') { $('labPanel').classList.toggle('min'); buildLabPanel(); return; }
  if (f[0] === 'n') { LAB.n = +f.slice(1); buildLabPanel(); return; }
  if (f.startsWith('e:')) return labEnemy(f.slice(2));
  if (f.startsWith('b:')) return labBoss(BOSS_KINDS.find(b => b.kind === f.slice(2)));
  if (f.startsWith('ev:')) { const k = f.slice(3); if (k === 'inv') Eventos.invasion(); else if (k === 'res') Eventos.aliado(); else startEvent(k); return; }
  if (f.startsWith('duo:')) return Duos.trae(f.slice(4));
  if (f === 'god') LAB.god = !LAB.god;
  else if (f === 'hold') labHold(!LAB.hold);
  else if (f === 'nocd') LAB.nocd = !LAB.nocd;
  else if (f === 'ult') { P.ult = 1; sfx('ult'); }
  else if (f === 'lvl') gainXp(P.xpNext - P.xp + 0.01);
  else if (f === 'heal') { P.hp = P.maxHp; sfx('level'); }
  else if (f === 'clear') labClear();
  else if (f === 'home') { $('labPanel').style.display = 'none'; goMenu(); return; }
  buildLabPanel();
}
function labStart() { game.phase = 'lab'; game.phaseT = 1e9; game.wave = 0; LAB.hold = false; buildLabPanel(); banner('🛠️ Laboratorio', 'Pon enemigos y jefes desde el panel de la derecha'); }
