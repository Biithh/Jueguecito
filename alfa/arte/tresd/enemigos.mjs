// Recetas de los enemigos. Modelos CC0: «Ultimate Monsters», «Animated…» de Quaternius (Q) y esqueletos de KayKit, de Kay Lousberg (K).
const Q = '_netforge_asset-library-files/package/library/lowpoly/', N = '_nice2dev_assets-3d-games/package/files/', K = N + 'kaykit-skeletons/', A = N + 'kaykit-weapons/', C = N + 'kaykit-animations/';
// cambia el tono de los colores vivos: [tono nuevo, saturación ×, luz ×] para lo que esté a menos de `an` del tono `h0`
const gira = (L) => (c, d) => { const { h, s, l } = d.U.hsl(c); for (const [h0, an, h1, ks, kl, smin] of L) { const q = Math.abs(((h - h0 + 1.5) % 1) - 0.5); if (s > (smin ?? 0.15) && q < an) return d.U.deHsl(h1, s * ks, l * kl); } return null; };
const todo = (h1, s1, kl) => (c, d) => { const { s, l } = d.U.hsl(c); return l > 0.8 && s < 0.25 ? null : d.U.deHsl(h1, s1, l * kl); };
const grande = { quieto: 'Idle', anda: 'Walk', corre: 'Run', ataca: 'Punch', golpe: 'HitReact', muere: 'Death', salta: 'Jump' }, vuela = { quieto: 'Flying_Idle', anda: 'Fast_Flying', ataca: 'Headbutt', golpe: 'HitReact', muere: 'Death' }, bola = { quieto: 'Idle', anda: 'Walk', ataca: 'Bite_Front', golpe: 'HitRecieve', muere: 'Death', salta: 'Jump' };
export const RECETAS = {
  zombi: { glb: Q + 'zombie.glb', clips: { quieto: 'Idle', anda: 'Walk', corre: 'Run_Arms', ataca: 'Idle_Attack', golpe: 'HitReact', muere: 'Death' }, color: gira([[0.25, 0.14, 0.27, 1.25, 1.12]]) },
  corredor: { glb: Q + 'fox.glb', clips: { quieto: 'Idle', anda: 'Gallop', ataca: 'Attack', muere: 'Death' }, color: gira([[0.06, 0.12, 0.115, 1.35, 1.25]]) },
  tanque: { glb: Q + 'orc_brute.glb', clips: { ...grande, ataca: 'Weapon' }, color: gira([[0.2, 0.13, 0.06, 1.35, 1.25]]) },
  escupidor: { glb: Q + 'dino.glb', clips: grande, color: gira([[0.95, 0.12, 0.47, 1.1, 1.2]]) },
  murcielago: { glb: Q + 'bat.glb', clips: { quieto: 'Bat_Flying', anda: 'Bat_Flying', ataca: 'Bat_Attack', golpe: 'Bat_Hit', muere: 'Bat_Death' }, color: gira([[0.72, 0.16, 0.76, 1.5, 2.1, 0.05]]) },
  babosa: { glb: Q + 'slime_horned.glb', clips: bola, color: gira([[0.34, 0.12, 0.24, 1.1, 1.15]]) },
  babosita: { glb: Q + 'slime_pink.glb', clips: bola, color: gira([[0.94, 0.15, 0.14, 1.5, 1.5]]) },
  kamikaze: { glb: Q + 'skull_hopper.glb', clips: bola, color: (c, d) => { const y = d.p[1], k = 0.35 + 0.5 * d.U.hsl(c).l; return d.U.hsl(c).l < 0.28 ? [1, 0.5, 0.08, 0.2] : [0.3 * k, 0.28 * k, 0.36 * k, 0.6]; } },
  golem: { glb: K + 'skeleton-golem.glb', clips: {}, color: null },
  fantasma: { glb: Q + 'ghost_skull.glb', clips: vuela, color: (c, d) => { const { s, l, h } = d.U.hsl(c); return h > 0.55 && h < 0.95 ? d.U.deHsl(0.64, 0.75, 0.52 + l * 1.1) : [0.97, 0.98, 1]; } },
  chaman: { glb: Q + 'mushroom_king.glb', clips: { ...grande, ataca: 'Weapon' }, color: gira([[0.55, 0.12, 0.38, 0.85, 0.95]]) },
  arquero: { glb: K + 'skeleton-rogue.glb', mas: [{ glb: A + 'bow-with-string.glb', hueso: 'handslot.l', nom: 'arco' }], color: gira([[0.68, 0.14, 0.09, 1.3, 0.95]]) },
  blindado: { glb: K + 'skeleton-warrior.glb', mas: [{ glb: A + 'skeleton-axe.glb', hueso: 'handslot.r', nom: 'hacha' }, { glb: A + 'skeleton-shield-large-a.glb', hueso: 'handslot.l', nom: 'escudo' }] },
  saltador: { glb: Q + 'frog.glb', clips: { quieto: 'Frog_Idle', anda: 'Frog_Jump', salta: 'Frog_Jump', ataca: 'Frog_Attack', muere: 'Frog_Death' } },
  nigromante: { glb: K + 'necromancer.glb', mas: [{ glb: A + 'skeleton-staff.glb', hueso: 'handslot.r', nom: 'vara' }] },
  mortero: { glb: Q + 'robot_gunner.glb', clips: { quieto: 'Idle', anda: 'Walk', corre: 'Run', ataca: 'Shoot', muere: 'Death' } },
  tambor: { glb: Q + 'yeti.glb', clips: grande, color: (c, d) => { const { h, s, l } = d.U.hsl(c); return s > 0.25 && h > 0.4 && h < 0.65 ? d.U.deHsl(0.08, 0.5, l * 1.5) : s < 0.2 ? d.U.deHsl(0.92, 0.75, 0.25 + l * 0.5) : null; } },
  esqueleto: { glb: K + 'skeleton-minion.glb', mas: [{ glb: A + 'skeleton-blade.glb', hueso: 'handslot.r', nom: 'hoja' }] },
  raptor: { glb: Q + 'raptor.glb', clips: { quieto: 'Velociraptor_Idle', anda: 'Velociraptor_Walk', corre: 'Velociraptor_Run', ataca: 'Velociraptor_Attack', muere: 'Velociraptor_Death' }, color: gira([[0.06, 0.15, 0.1, 1.5, 1.7, 0.05]]) },
  leon: { glb: Q + 'shiba.glb', clips: { quieto: 'Idle', anda: 'Gallop', ataca: 'Attack', muere: 'Death' } },
  // bibliotecas de movimientos de KayKit: esqueleto mediano (cm) y grande (cg)
  'cm-general': { glb: C + 'rig-medium-general.glb', soloClips: 1, clips: { muere: 'Death_A', muere2: 'Death_B', golpe: 'Hit_A', golpe2: 'Hit_B', quieto: 'Idle_A', quieto2: 'Idle_B', lanza: 'Throw', cae: 'Spawn_Air', sale: 'Spawn_Ground', usa: 'Use_Item', coge: 'PickUp' } },
  'cm-mueve': { glb: C + 'rig-medium-movement-basic.glb', soloClips: 1, clips: { corre: 'Running_A', corre2: 'Running_B', anda: 'Walking_A', anda2: 'Walking_C', salto: 'Jump_Full_Short', saltoLargo: 'Jump_Full_Long', saltoAire: 'Jump_Idle', aterriza: 'Jump_Land', despega: 'Jump_Start' } },
  'cm-mueve2': { glb: C + 'rig-medium-movement-advanced.glb', soloClips: 1, clips: { esquiva: 'Dodge_Forward', correFusil: 'Running_HoldingRifle', sigilo: 'Sneaking', atras: 'Walking_Backwards', gatea: 'Crawling', agachado: 'Crouching' } },
  'cm-melee': { glb: C + 'rig-medium-combat-melee.glb', soloClips: 1, clips: { tajo: 'Melee_1H_Attack_Chop', tajoSalto: 'Melee_1H_Attack_Jump_Chop', tajoDiag: 'Melee_1H_Attack_Slice_Diagonal', tajoHor: 'Melee_1H_Attack_Slice_Horizontal', estoca: 'Melee_1H_Attack_Stab', dosTajo: 'Melee_2H_Attack_Chop', dosBarre: 'Melee_2H_Attack_Slice', dosGiro: 'Melee_2H_Attack_Spin', dosGira: 'Melee_2H_Attack_Spinning', dosEstoca: 'Melee_2H_Attack_Stab', dosQuieto: 'Melee_2H_Idle', cubre: 'Melee_Blocking', cubreGolpe: 'Melee_Block_Attack', parTajo: 'Melee_Dualwield_Attack_Chop', parBarre: 'Melee_Dualwield_Attack_Slice', patada: 'Melee_Unarmed_Attack_Kick', puño: 'Melee_Unarmed_Attack_Punch_A', guardia: 'Melee_Unarmed_Idle' } },
  'cm-rango': { glb: C + 'rig-medium-combat-ranged.glb', soloClips: 1, clips: { pistola: 'Ranged_1H_Aiming', pistolaTira: 'Ranged_1H_Shoot', pistolaCarga: 'Ranged_1H_Reload', fusil: 'Ranged_2H_Aiming', fusilTira: 'Ranged_2H_Shoot', fusilRafaga: 'Ranged_2H_Shooting', fusilCarga: 'Ranged_2H_Reload', arco: 'Ranged_Bow_Aiming_Idle', arcoTensa: 'Ranged_Bow_Draw', arcoSuelta: 'Ranged_Bow_Release', alza: 'Ranged_Magic_Raise', conjura: 'Ranged_Magic_Shoot', invoca: 'Ranged_Magic_Summon', hechizo: 'Ranged_Magic_Spellcasting', hechizoLargo: 'Ranged_Magic_Spellcasting_Long' } },
  'cm-extra': { glb: C + 'rig-medium-special.glb', soloClips: 1, clips: { despierta: 'Skeletons_Awaken_Floor', burla: 'Skeletons_Taunt', hueso: 'Skeletons_Idle', huesoAnda: 'Skeletons_Walking', huesoMuere: 'Skeletons_Death', brota: 'Skeletons_Spawn_Ground' } },
  'cm-vida': { glb: C + 'rig-medium-simulation.glb', soloClips: 1, clips: { celebra: 'Cheering', saluda: 'Waving' } },
  'cm-oficio': { glb: C + 'rig-medium-tools.glb', soloClips: 1, clips: { corta: 'Chopping', martillo: 'Hammer', cava: 'Dig', trabaja: 'Working_B', sierra: 'Sawing' } },
  'cg-general': { glb: C + 'rig-large-general.glb', soloClips: 1, clips: { muere: 'Death_A', golpe: 'Hit_A', quieto: 'Idle_A', quieto2: 'Idle_B' } },
  'cg-mueve': { glb: C + 'rig-large-movement-basic.glb', soloClips: 1, clips: { corre: 'Running_A', anda: 'Walking_A' } },
  'cg-melee': { glb: C + 'rig-large-combat-melee.glb', soloClips: 1, clips: { tajo: 'Melee_1H_Slash', estoca: 'Melee_1H_Stab', dosTajo: 'Melee_2H_Attack', dosGolpe: 'Melee_2H_Slam', parBarre: 'Melee_Dualwield_Slash', combo: 'Melee_Dualwield_SlashCombo', guardia: 'Melee_Unarmed_Idle', patada: 'Melee_Unarmed_Kick', puño: 'Melee_Unarmed_Punch', machaca: 'Melee_Unarmed_Smash', cubre: 'Melee_Blocking' } },
  'cg-vida': { glb: C + 'rig-large-simulation.glb', soloClips: 1, clips: { musculo: 'Flexing' } },
};
