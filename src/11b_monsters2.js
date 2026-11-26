// =====================================================================================
//  MORE FOES: bulwarks, void hounds, ember mites, lance turrets, husk captains, siege drones,
//  mimics, and the creatures of the six later decks. New behaviours wrap the base monster.
// =====================================================================================
Object.assign(RIGS, {
  bulwark: () => bipedRig('bulwark', { bulk: 1.2, cloth: 'cloth', tint: [.2, .2, .26], armor: 'steel', limb: 'steel', fist: 'steel', head: (k) => { k.sph('steel', 0, .13, 0, .16, .17, .17).box('gRed', 0, .13, .155, .16, .025, .02).box('steel', 0, .3, 0, .22, .05, .22); },
    torso: (k) => { k.box('steel', -.14, .14, .36, .66, 1.05, .06).box('trim', -.14, .2, .395, .2, .2, .02).box('gRed', -.14, .52, .395, .42, .03, .02).box('hazard', -.14, -.28, .395, .54, .12, .02).box('steel', -.14, .14, .3, .7, .06, .1); },
    weapon: (k) => { k.cyl('iron', 0, -.34, -.1, .03, .7, 5, HPI).sph('iron', 0, -.34, .68, .13); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.geo(G.cone4, 'steel', Math.cos(a) * .13, -.34 + Math.sin(a) * .13, .68, .03, .1, .03, 0, 0, a - HPI); } } }),
  hound: () => rigTemplate('hound', add => {
    add('body', null, 0, .55, 0, k => {
      k.tint(2.6, 2, 3.4).sph('rubber', 0, 0, -.1, .25, .23, .5).sph('rubber', 0, .05, .3, .23, .25, .3).sph('rubber', 0, .12, .62, .16, .15, .22).tint(1).box('bone', 0, .03, .78, .2, .04, .16);
      for (let i = -2; i <= 2; i++) k.geo(G.cone4, 'bone', i * .04, .01, .84, .012, .08, .012, PI);
      k.sph('gViolet', -.09, .2, .74, .035).sph('gViolet', .09, .2, .74, .035); for (let i = 0; i < 5; i++) k.geo(G.cone4, 'bone', 0, .2, .4 - i * .2, .03, .2 - i * .02, .05, -.5); k.tint(2.6, 2, 3.4).beam('rubber', 0, .05, -.55, 0, .3, -1.05, .05, 4, .3).tint(1);
    });
    for (let i = 0; i < 4; i++) { const sx = i < 2 ? -1 : 1, zz = i % 2 ? .32 : -.34; add('leg' + i, 'body', sx * .2, -.05, zz, k => { k.tint(2.6, 2, 3.4).beam('rubber', 0, 0, 0, sx * .12, -.26, .08, .06, 4).beam('rubber', sx * .12, -.26, .08, sx * .1, -.52, -.04, .045, 4).tint(1).sph('bone', sx * .1, -.52, 0, .05, .03, .08); }); }
  }),
  bomber: () => rigTemplate('bomber', add => {
    add('body', null, 0, 1.05, 0, k => { k.sph('rust', 0, 0, 0, .24).sph('gWarm', 0, 0, .2, .08).ring('gWarm', 0, 0, 0, .25, false, HPI, 0, 0, .02); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.geo(G.cone4, 'iron', Math.cos(a) * .22, (i % 2 ? .12 : -.12), Math.sin(a) * .22, .04, .16, .04, Math.sin(a) * 1.4, 0, -Math.cos(a) * 1.4); } });
    add('ring', 'body', 0, 0, 0, k => { k.ring('iron', 0, 0, 0, .36, true, HPI, 0, 0, .03).sph('gWarm', .36, 0, 0, .04).sph('gWarm', -.36, 0, 0, .04); });
  }),
  turret: () => rigTemplate('turret', add => {
    add('body', null, 0, 0, 0, k => { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; k.beam('iron', Math.cos(a) * .6, 0, Math.sin(a) * .6, Math.cos(a) * .15, .8, Math.sin(a) * .15, .05, 5); } k.cyl('iron', 0, .75, 0, .26, .2, 8).cyl('steel', 0, .95, 0, .3, .38, 8).box('hazard', 0, 1.12, -.31, .3, .2, .02).cyl('steel', 0, 1.15, .28, .09, .62, 8, HPI).cyl('iron', 0, 1.15, .8, .12, .12, 8, HPI); });
    add('eye', 'body', 0, 1.15, .95, k => { k.sph('gRed', 0, 0, 0, .07); });
  }),
  captain: () => bipedRig('captain', { cloth: 'cloth', tint: [.44, .1, .12], limb: 'bone', head: (k) => { skull('gGreen')(k); k.tint(.12, .12, .16).box('cloth', 0, .27, 0, .46, .08, .2).box('cloth', 0, .33, 0, .3, .08, .14).tint(1).box('brass', 0, .3, .105, .1, .08, .02); },
    torso: (k) => { k.sph('brass', -.24, .5, 0, .1, .05, .1).sph('brass', .24, .5, 0, .1, .05, .1).tint(.8, .7, .3).box('cloth', 0, .26, .135, .1, .46, .02, 0, 0, .5).tint(.44, .1, .12).box('cloth', 0, -.1, -.15, .4, .8, .03, .15).tint(1); for (let i = 0; i < 3; i++) k.sph('brass', -.12 + i * .08, .4, .14, .025); },
    weapon: (k) => { k.cyl('brass', 0, -1.1, .05, .022, 2.3, 5).bar('brass', 0, 1.1, .05, .5, 1.1, .05, .025).geo(G.banner2, 'banner', .26, 1.08, .05, .44, .66, 1).geo(G.oct, 'gGreen', 0, 1.3, .05, .06, .1, .06); } }),
  siege: () => rigTemplate('siege', add => {
    add('body', null, 0, 1.5, 0, k => { k.box('steel', 0, 0, 0, .5, .3, .62).box('iron', 0, .18, -.06, .34, .1, .4).cyl('iron', 0, .05, .1, .13, .52, 8, .9).cyl('iron', -.34, -.05, -.1, .1, .3, 6, HPI).cyl('iron', .34, -.05, -.1, .1, .3, 6, HPI).sph('gWarm', -.34, -.05, -.26, .07).sph('gWarm', .34, -.05, -.26, .07).box('hazard', 0, -.16, .2, .4, .02, .2); });
    add('eye', 'body', 0, -.02, .33, k => { k.sph('gWarm', 0, 0, 0, .06); });
    add('ring', 'body', 0, .3, 0, k => { k.cyl('iron', 0, -.06, 0, .04, .1, 5).box('steel', 0, .05, 0, 1.1, .02, .09).box('steel', 0, .05, 0, .09, .02, 1.1); });
  }),
  mimic: () => rigTemplate('mimic', add => {
    add('body', null, 0, .32, 0, k => {
      k.box('steel', 0, 0, 0, 1, .46, .64).box('trim', -.36, 0, 0, .08, .48, .68).box('trim', .36, 0, 0, .08, .48, .68).box('steel', 0, .42, -.2, 1.02, .14, .66, -.7).box('trim', -.36, .42, -.2, .08, .16, .7, -.7).box('trim', .36, .42, -.2, .08, .16, .7, -.7);
      k.tint(.6, .08, .1).box('cloth', 0, .2, .2, .5, .04, .6, .2).tint(1).sph('gRed', -.2, .36, -.1, .05).sph('gRed', .2, .36, -.1, .05);
      for (let i = 0; i < 7; i++) k.geo(G.cone4, 'bone', -.42 + i * .14, .23, .3, .03, .16, .03).geo(G.cone4, 'bone', -.42 + i * .14, .5, .2, .03, .16, .03, PI - .7);
    });
    for (let i = 0; i < 4; i++) { const sx = i < 2 ? -1 : 1, zz = i % 2 ? .24 : -.24; add('leg' + i, 'body', sx * .42, -.2, zz, k => { k.beam('bone', 0, 0, 0, sx * .2, .1, 0, .035, 4).beam('bone', sx * .2, .1, 0, sx * .3, -.14, 0, .028, 4); }); }
  }),
  cryptknight: () => bipedRig('cryptknight', { bulk: 1.25, cloth: 'cloth', tint: [.2, .28, .24], armor: 'bronze', limb: 'bone', fist: 'bronze', head: (k) => { skull('gGreen')(k); k.cyl('bronze', 0, .2, 0, .15, .08, 8); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.geo(G.cone4, 'bronze', Math.cos(a) * .13, .27, Math.sin(a) * .13, .03, .16, .03); } },
    torso: (k) => { k.tint(.16, .22, .18).box('cloth', 0, -.1, -.19, .5, 1.1, .03, .12).tint(1).box('relief', 0, .32, .165, .2, .2, .02); },
    weapon: (k) => { k.cyl('bronze', 0, -.32, -.3, .03, .55, 5, HPI).box('brass', 0, -.32, .26, .42, .05, .06).box('steel', 0, -.32, 1.12, .11, .03, 1.65).geo(G.cone4, 'steel', 0, -.32, 1.94, .055, .26, .015, HPI); } }),
  shade: () => bipedRig('shade', { cloth: 'mirror', limb: 'mirror', claws: true, head: (k) => { k.sph('mirror', 0, .13, 0, .13, .17, .14).box('gWhite', 0, .14, .13, .12, .02, .02); }, torso: (k) => { for (let i = 0; i < 4; i++) k.geo(G.tet, 'mirror', -.18 + i * .12, .46, -.14, .07, .2 + (i % 2) * .12, .05, -.5, i, 0); } }),
  scribe: () => rigTemplate('scribe', add => {
    add('body', null, 0, 1.2, 0, k => { k.tint(.32, .29, .27).geo(G.cone8, 'cloth', 0, .5, 0, .32, 1.2, .32, PI).box('cloth', 0, .5, 0, .58, .12, .3).geo(G.hemi, 'cloth', 0, .62, -.02, .19, .24, .2, -.2).tint(.02).sph('cloth', 0, .66, .03, .12).tint(1).sph('gWarm', -.045, .68, .14, .028).sph('gWarm', .045, .68, .14, .028).ring('gDim', 0, -.2, 0, .2, false, HPI, 0, 0, .02); });
    add('eye', 'body', 0, .28, .46, k => { k.tint(.8, .74, .6).box('bone', -.13, 0, 0, .24, .02, .32, 0, 0, .35).box('bone', .13, 0, 0, .24, .02, .32, 0, 0, -.35).tint(1).box('gWarm', 0, .03, 0, .03, .02, .3); });
    for (const [s, sx] of [['L', -1], ['R', 1]]) add('arm' + s, 'body', sx * .32, .46, 0, k => { k.cyl('bone', 0, -.46, 0, .032, .46, 5); for (let i = -1; i <= 1; i++) k.geo(G.cone4, 'bone', i * .03, -.46, .02, .012, .12, .012, PI + .2); });
  }),
  dynamo: () => rigTemplate('dynamo', add => {
    add('body', null, 0, .62, 0, k => { k.sph('gCold', 0, 0, 0, .22).ring('steel', 0, 0, 0, .44, true, 0, 0, 0, .05).ring('steel', 0, 0, 0, .44, true, 0, HPI, 0, .05); });
    add('eye', 'body', 0, 0, .3, k => { k.sph('gCold', 0, 0, 0, .05); });
    add('ring', 'body', 0, 0, 0, k => { k.ring('steel', 0, 0, 0, .56, true, HPI, 0, 0, .06); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; k.geo(G.cone4, 'steel', Math.cos(a) * .6, 0, Math.sin(a) * .6, .05, .2, .05, Math.sin(a) * HPI, 0, -Math.cos(a) * HPI).sph('gCold', Math.cos(a + .78) * .56, 0, Math.sin(a + .78) * .56, .045); } });
  }),
  horror: () => bipedRig('horror', { bulk: 1.6, cloth: 'rubber', tint: [2.2, 3.6, 2.2], limb: 'rubber', limbTint: [2, 3.3, 2], fist: 'bone', head: (k) => { k.tint(2.2, 3.6, 2.2).sph('rubber', 0, .12, .04, .22, .2, .24).tint(1).box('bone', 0, .02, .22, .32, .05, .16); for (let i = -3; i <= 3; i++) k.geo(G.cone4, 'bone', i * .045, .08, .28, .015, .1, .015, PI); k.sph('gGreen', -.1, .2, .22, .04).sph('gGreen', .1, .2, .22, .04).sph('gGreen', 0, .27, .2, .03); },
    torso: (k) => { for (let i = 0; i < 4; i++) k.geo(G.tet, 'glass', -.3 + i * .2, .5, -.2 + (i % 2) * .3, .1, .26, .06, i, i * 2, 0); k.beam('rubber', -.3, .4, -.2, -.5, -.1, -.3, .04, 4).beam('rubber', .3, .4, -.2, .55, 0, -.25, .04, 4).sph('gGreen', 0, .28, .23, .08); } }),
  gearknight: () => bipedRig('gearknight', { bulk: 1.1, cloth: 'brass', armor: 'brass', limb: 'steel', fist: 'steel', head: (k) => { k.cyl('brass', 0, .02, 0, .15, .2, 8).cyl('steel', 0, .22, 0, .18, .05, 8).sph('gWarm', 0, .12, .14, .05); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.box('steel', Math.cos(a) * .19, .245, Math.sin(a) * .19, .06, .05, .05, 0, -a, 0); } },
    torso: (k) => { k.cyl('steel', 0, .3, -.22, .3, .06, 12, HPI).cyl('gDim', 0, .34, .165, .08, .01, 8, HPI); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.box('steel', Math.cos(a) * .32, .3 + Math.sin(a) * .32, -.19, .08, .08, .06, 0, 0, a); } },
    weapon: (k) => { k.box('steel', 0, -.56, .08, .03, .6, .16).box('brass', 0, -.3, .04, .1, .08, .12); }, offhand: (k) => { k.box('steel', 0, -.56, .08, .03, .6, .16).box('brass', 0, -.3, .04, .1, .08, .12); } })
});
Object.assign(MOBS, {
  bulwark: { name: 'BULWARK', rig: 'bulwark', ai: 'melee', r: .5, hp: 5, sp: 2, dmg: 1, mass: 3, scale: 1.1, reach: 1.6, wind: .55, rec: .7, arc: 1.1, lunge: 3.5, shield: true, tele: true, gib: 'scrap', gibN: 9, blood: [.08, .02, .02], ec: [6, .5, .3], voice: 'clank', pitch: .7 },
  hound: { name: 'VOID HOUND', rig: 'hound', ai: 'melee', r: .46, hp: 3, sp: 4, dmg: 1, mass: 1.2, reach: 1.3, wind: .28, rec: .6, arc: 1, lunge: 6, pounce: true, bodyY: .55, gait: 3.6, gib: 'bone', gibN: 7, blood: [.12, .03, .1], ec: [3.5, 1, 6], voice: 'growl', pitch: 1.5 },
  bomber: { name: 'EMBER MITE', rig: 'bomber', ai: 'swarm', fly: true, bomb: true, r: .3, hp: 1, sp: 3.3, dmg: 1, mass: .5, wind: .2, rec: .5, lunge: 0, gib: 'scrap', gibN: 5, blood: [.04, .03, .02], ec: [6, 2.6, .7], voice: 'beep', pitch: 1.8 },
  turret: { name: 'LANCE TURRET', rig: 'turret', ai: 'ranged', rooted: true, r: .5, hp: 5, sp: .01, mass: 60, mz: 1.15, poise: true, shot: { wind: 1.25, cd: 3, kind: 'lance', n: 1, range: [0, 12], col: [8, .9, .4] }, gib: 'scrap', gibN: 10, blood: [.03, .03, .03], ec: [6, .5, .3], voice: 'beep', pitch: .7 },
  captain: { name: 'HUSK CAPTAIN', rig: 'captain', ai: 'ranged', r: .44, hp: 6, sp: 2.3, mass: 1.4, scale: 1.1, shot: { wind: 1, cd: 6, kind: 'raise', n: 1, range: [5, 9], col: [.6, 5, 1.2] }, gib: 'bone', gibN: 9, blood: [.1, .02, .02], ec: [.6, 5, 1.2], voice: 'chant', pitch: .9 },
  siege: { name: 'SIEGE DRONE', rig: 'siege', ai: 'ranged', fly: true, r: .5, hp: 4, sp: 1.8, mass: 1.6, scale: 1.2, shot: { wind: .9, cd: 3.4, kind: 'lob', range: [4.5, 10] }, gib: 'scrap', gibN: 10, blood: [.03, .03, .03], ec: [6, 2.6, .7], voice: 'beep', pitch: .6 },
  mimic: { name: 'MIMIC', rig: 'mimic', ai: 'melee', r: .55, hp: 7, sp: 3.6, dmg: 1, mass: 2, reach: 1.35, wind: .3, rec: .5, arc: 1.2, lunge: 6, bodyY: .32, gait: 4, gib: 'plank', gibN: 9, blood: [.3, .05, .05], ec: [6, .5, .3], voice: 'shriek', pitch: .6 },
  cryptknight: { name: 'CRYPT KNIGHT', rig: 'cryptknight', ai: 'melee', r: .48, hp: 6, sp: 2.2, dmg: 2, mass: 2.6, scale: 1.2, reach: 2.4, wind: .7, rec: .8, arc: 1.6, lunge: 2.5, sweep: true, tele: true, poise: true, revive: true, gib: 'bone', gibN: 12, blood: [.06, .1, .06], ec: [.6, 5, 1.2], voice: 'shriek', pitch: .55 },
  shade: { name: 'MIRROR SHADE', rig: 'shade', ai: 'melee', r: .42, hp: 5, sp: 3, dmg: 1, mass: 1, reach: 1.5, wind: .36, rec: .6, arc: 1.1, lunge: 5.5, mirror: true, gib: 'shard', gibN: 9, blood: [.1, .12, .2], ec: [4.5, 4.5, 4.5], voice: 'hiss', pitch: 1.6 },
  scribe: { name: 'ASH SCRIBE', rig: 'scribe', ai: 'ranged', fly: true, r: .42, hp: 4, sp: 2.2, mass: .9, shot: { wind: .7, cd: 2.8, speed: 5.2, n: 3, spread: .4, kind: 'fire', range: [4, 8], col: [8, 2.6, .4] }, gib: 'chunk', gibN: 6, blood: [.05, .04, .03], ec: [6, 2.6, .7], gcol: [.3, .28, .26], voice: 'chant', pitch: 1.3 },
  dynamo: { name: 'ARC DYNAMO', rig: 'dynamo', ai: 'melee', roll: true, r: .46, hp: 4, sp: 3, dmg: 1, mass: 1.6, reach: 1.2, wind: .3, rec: .5, arc: 1.3, lunge: 4, rush: true, gib: 'scrap', gibN: 8, blood: [.03, .04, .06], ec: [1.2, 3, 6.5], voice: 'beep', pitch: 1.2 },
  horror: { name: 'TANK HORROR', rig: 'horror', ai: 'melee', r: .7, hp: 12, sp: 1.7, dmg: 2, mass: 6, scale: 1.4, reach: 2, wind: .9, rec: 1, slam: 3.1, poise: true, spawn: ['oozelet', 2], gib: 'gib', gibN: 14, blood: [.1, .4, .12], ec: [.6, 5, 1.2], gcol: [.4, 1.5, .5], voice: 'roar', pitch: .9 },
  gearknight: { name: 'CLOCKWORK SENTINEL', rig: 'gearknight', ai: 'melee', r: .5, hp: 8, sp: 2.6, dmg: 1, mass: 3, scale: 1.15, reach: 1.9, wind: .6, rec: .7, slam: 2.5, poise: true, gib: 'scrap', gibN: 12, blood: [.06, .05, .02], ec: [6, 2.6, .7], voice: 'clank', pitch: 1 }
});
{
  const P0 = Monster.prototype, hurt0 = P0.hurt, die0 = P0.die, melee0 = P0.aiMelee, swarm0 = P0.aiSwarm, fire0 = P0.fire, update0 = P0.update, muzzle0 = P0.muzzle;
  P0.muzzle = function (out) { muzzle0.call(this, out); if (this.def.mz) out.y = this.def.mz * this.scale; return out; };
  P0.hurt = function (dmg, sx, sz, kb, heavy) {
    const def = this.def;
    if (def.shield && this.alive && !this.untouchable && !heavy && this.state !== 'strike' && this.state !== 'recover' && this.state !== 'stagger') {
      const a = Math.atan2(sx - this.x, sz - this.z);
      if (Math.abs(angDiff(this.yaw, a)) < 1.2) { this.flash = .5; if (!this.aware) this.wake(); SFX.play('deflect', this.x, this.z, .5, .6); FX.sparkDir(this.x + Math.sin(this.yaw) * .5, 1.1, this.z + Math.cos(this.yaw) * .5, Math.sin(a), Math.cos(a), 8, 6, 5, 3, 6); this.kx -= Math.sin(a) * 1.2; this.kz -= Math.cos(a) * 1.2; return; }
    }
    hurt0.call(this, dmg, sx, sz, kb, heavy);
    if (def.mirror && this.alive && !this.split && this.hp <= this.maxHp * .6) {
      this.split = true; SFX.play('blink', this.x, this.z, .7);
      for (let i = 0; i < 2; i++) { const a = R(TAU), x = this.x + Math.cos(a) * 1.7, z = this.z + Math.sin(a) * 1.7; if (deckSolidAt(cellOf(x), cellOf(z))) continue; const m = spawnMonster(deck, this.kind, x, z, false); m.maxHp = m.hp = 1; m.split = true; m.illusion = true; m.aware = true; m.state = 'chase'; m.active = true; m.cd = R(.3, .9); FX.burst(x, 1, z, 12, 3, 3.4, 5, 3, .5); }
      const a = R(TAU), nx = this.x + Math.cos(a) * 1.7, nz = this.z + Math.sin(a) * 1.7; if (!deckSolidAt(cellOf(nx), cellOf(nz))) { FX.burst(this.x, 1, this.z, 12, 3, 3.4, 5, 3, .5); this.x = nx; this.z = nz; }
    }
  };
  P0.die = function (heavy) {
    const def = this.def;
    if (def.revive && !this.revived && this.alive) { this.revived = true; this.hp = Math.ceil(this.maxHp * .5); this.state = 'down'; this.st = 0; this.untouchable = true; this.cancelTele(); FX.gibs('bone', this.x, .6, this.z, 5, 3); FX.puff(this.x, .4, this.z, 6, .16, 2, .7, .6); SFX.play('die', this.x, this.z, .6, def.pitch); this.root.scale.set(this.scale, this.scale * .2, this.scale); return; }
    if (this.illusion) { if (!this.alive) return; this.alive = false; this.cancelTele(); FX.burst(this.x, 1, this.z, 14, 3, 3.4, 5, 4, .5); FX.gibs('shard', this.x, .8, this.z, 4, 4); SFX.play('crack', this.x, this.z, .6, 1.6); this.root.visible = false; deck.group.remove(this.root); rigDispose(this.rig); return; }
    if (this.kind === 'mimic' && this.alive) dropLoot(deck, this.x, this.z, 14 + (R(8) | 0), .7, true);
    die0.call(this, heavy);
  };
  P0.aiMelee = function (dt, dx, dz, dist) {
    const def = this.def, S = this.state, h = hero;
    if (S === 'down') { if (this.st > 2.4) { this.untouchable = false; this.state = 'chase'; this.st = 0; this.cd = .4; this.root.scale.setScalar(this.scale); FX.burst(this.x, 1, this.z, 22, .6, 5, 1.2, 4, .8); SFX.play('shriek', this.x, this.z, .7, def.pitch); } else if (R() < dt * 12) FX.add.spawn(this.x + RS(.5), .1, this.z + RS(.5), 0, R(.6, 1.6), 0, R(.5, 1), .07, .6, 5, 1.2, 0, .3); return; }
    if (S === 'pounce') {
      if (this.st >= .95) { this.x = this.px; this.z = this.pz; this.tele = null; this.dng = null; FX.puff(this.x, .2, this.z, 8, .2, 3, .7, .5); SFX.play('slam', this.x, this.z, .4, 1.5); if (dist2(h.x, h.z, this.px, this.pz) < (1.5 + h.r) * (1.5 + h.r)) h.hurt(def.dmg, this.px, this.pz); this.state = 'recover'; this.st = 0; }
      return;
    }
    if (S === 'rushWind') { if (this.st >= .6) { this.state = 'rush'; this.st = 0; this.rushHit = false; this.tele = null; this.lx = this.x; this.lz = this.z; SFX.play('dash', this.x, this.z, .7, .7); } return; }
    if (S === 'rush') {
      const sx = Math.sin(this.yaw), sz = Math.cos(this.yaw); this.tvx = sx * 16; this.tvz = sz * 16; this.vx = this.tvx; this.vz = this.tvz;
      FX.sparkDir(this.x, .3, this.z, -sx, -sz, 2, 2.5, 5, 9, 5); if (!this.rushHit && dist < this.r + h.r + .3) { this.rushHit = true; h.hurt(def.dmg, this.x - sx, this.z - sz); }
      const moved = Math.hypot(this.x - this.lx, this.z - this.lz); this.lx = this.x; this.lz = this.z;
      if (this.st > .62 || (this.st > .08 && moved < 16 * dt * .35)) { this.state = 'recover'; this.st = 0; this.dng = null; this.vx = this.vz = 0; }
      return;
    }
    if (S === 'chase') {
      if (def.pounce) {
        this.hookCd -= dt;
        if (this.hookCd <= 0 && dist > 3.4 && dist < 7.5 && Nav.los(this.x, this.z, h.x, h.z)) {
          let px = h.x + h.vx * .3, pz = h.z + h.vz * .3; const W = deck.W; if (!Nav.open(cellOf(pz) * W + cellOf(px), false)) { px = h.x; pz = h.z; }
          if (Nav.open(cellOf(pz) * W + cellOf(px), false)) { this.state = 'pounce'; this.st = 0; this.px = px; this.pz = pz; this.sx0 = this.x; this.sz0 = this.z; this.yaw = Math.atan2(px - this.x, pz - this.z); this.hookCd = R(3.5, 5.5); this.tele = Tele.circle(px, pz, 1.5, .95, 4, 1, .4); this.dng = Dangers.circle(px, pz, 1.5, .95, .15, this); SFX.play('growl', this.x, this.z, .6, def.pitch * 1.3); return; }
          this.hookCd = 1;
        }
      }
      if (def.rush) {
        this.hookCd -= dt;
        if (this.hookCd <= 0 && dist > 3 && dist < 9 && Nav.los(this.x, this.z, h.x, h.z)) { this.state = 'rushWind'; this.st = 0; this.yaw = Math.atan2(dx, dz); const ex = this.x + Math.sin(this.yaw) * 9.5, ez = this.z + Math.cos(this.yaw) * 9.5; this.tele = Tele.strip(this.x, this.z, ex, ez, 1.4, .6, .8, 3, 6); this.dng = Dangers.strip(this.x, this.z, ex, ez, 1.5, .6, .65, this); this.hookCd = R(3, 5); SFX.play('charge', this.x, this.z, .5, 1.4); return; }
      }
    }
    melee0.call(this, dt, dx, dz, dist);
  };
  P0.aiSwarm = function (dt, dx, dz, dist) {
    const def = this.def, h = hero; if (!def.bomb) return swarm0.call(this, dt, dx, dz, dist);
    if (this.state === 'fuse') {
      this.flash = .5 + .5 * Math.sin(this.st * 40); if (R() < dt * 30) FX.add.spawn(this.x + RS(.2), 1.1, this.z + RS(.2), RS(1), R(1, 3), RS(1), .3, .07, 8, 3, .6, 6, 1);
      if (this.st >= .8) { const x = this.x, z = this.z; this.tele = null; this.dng = null; FX.explosion(x, 1, z, .85, 8, 3.5, .8); SFX.play('boom', x, z, .8, 1.3); if (dist2(h.x, h.z, x, z) < (2.3 + h.r) * (2.3 + h.r)) h.hurt(1, x, z); for (const m of deck.monsters) if (m !== this && m.alive && dist2(m.x, m.z, x, z) < 5.3) m.hurt(2, x, z, 6, true); this.hp = 0; this.die(true); }
      return;
    }
    if (dist < 1.7 && this.state === 'chase') { this.state = 'fuse'; this.st = 0; this.tele = Tele.circle(this.x, this.z, 2.3, .8, 5, 1.6, .3); this.dng = Dangers.circle(this.x, this.z, 2.4, .8, .15, this); SFX.play('fuse', this.x, this.z, .7, 1.3); return; }
    if (this.state !== 'chase') { this.state = 'chase'; }
    this.chase(def.sp, dist); const l = dist || 1, s = Math.sin(game.t * 5 + this.seed) * 1.2; this.tvx += -dz / l * s; this.tvz += dx / l * s;
  };
  P0.fire = function (single) {
    const sh = this.def.shot, h = hero;
    if (sh.kind === 'lance') {
      const mz = this.muzzle(_v1), a = this.lockYaw !== undefined ? this.lockYaw : this.yaw, L = this.lanceLen || 12, ex = this.x + Math.sin(a) * L, ez = this.z + Math.cos(a) * L;
      this.lance = { t: .18, x0: mz.x, y: mz.y, z0: mz.z, x1: ex, z1: ez }; SFX.play('laser', this.x, this.z, .8, .8); FX.spark(ex, mz.y, ez, 12, 8, 1.5, .6, 6, .5); Lights.flash(lerp(this.x, ex, .3), 1.4, lerp(this.z, ez, .3), 1, .3, .15, 26, .15, 10);
      if (Dangers.covers({ k: 2, x: this.x, z: this.z, x1: ex, z1: ez, w: .9 }, h.x, h.z, h.r * .5)) h.hurt(1, this.x, this.z);
      this.locked = false; this.lockYaw = undefined; return;
    }
    if (sh.kind === 'raise') {
      let mine = 0; for (const m of deck.monsters) if (m.alive && m.master === this) mine++; SFX.play('chant', this.x, this.z, .8, .8); const W = deck.W;
      for (let i = 0, n = Math.min(2, 4 - mine); i < n; i++) { const a = R(TAU), rr = R(1.6, 3), x = this.x + Math.cos(a) * rr, z = this.z + Math.sin(a) * rr; if (!Nav.open(cellOf(z) * W + cellOf(x), false)) continue; const m = spawnMonster(deck, 'husk', x, z, false); m.master = this; m.aware = true; m.state = 'stagger'; m.st = -.55; m.active = true; FX.burst(x, .3, z, 16, .6, 5, 1.2, 3, .7); Tele.ring(x, z, 1.2, .5, .6, 4, 1.2); FX.puff(x, .2, z, 6, .16, 2, .7, .6); }
      return;
    }
    if (sh.kind === 'lob' && this.def.rig === 'siege') { const mz = this.muzzle(_v1); SFX.play('lob', this.x, this.z, .7, .7); FX.glow(mz.x, mz.y, mz.z, 1.2, 6, 3, 1, .1); spawnLob(deck, mz.x, mz.y + .3, mz.z, this.tx, this.tz, .85, 1.7, 1, [7, 3, .6]); return; }
    fire0.call(this, single);
  };
  P0.update = function (dt) {
    const def = this.def; update0.call(this, dt); if (!this.alive) return;
    if (def.shot && def.shot.kind === 'lance') {
      if (this.state === 'aim') {
        if (!this.locked && this.st >= this.windT - .45) {
          this.locked = true; this.lockYaw = this.yaw; let L = 13; const sx = Math.sin(this.yaw), sz = Math.cos(this.yaw);
          for (let q = 1; q < 13; q += .5) if (deck.solid[cellOf(this.z + sz * q) * deck.W + cellOf(this.x + sx * q)]) { L = q; break; }
          this.lanceLen = L; const ex = this.x + sx * L, ez = this.z + sz * L; this.tele = Tele.strip(this.x, this.z, ex, ez, .9, .45, 5, .8, .4); this.dng = Dangers.strip(this.x, this.z, ex, ez, 1, .45, .15, this);
        }
        if (this.locked) { this.yaw = this.lockYaw; this.root.rotation.y = this.yaw; }
      } else if (this.locked) { this.locked = false; this.lockYaw = undefined; this.cancelTele(); }
      const l = this.lance; if (l) { Arcs.line(l.x0, l.y, l.z0, l.x1, l.y, l.z1, 7, 1, .5, 4); l.t -= dt; if (l.t <= 0) this.lance = null; }
    }
    if (def.rooted) { this.x = this.homeX; this.z = this.homeZ; this.kx = this.kz = this.vx = this.vz = 0; this.root.position.x = this.x; this.root.position.z = this.z; }
    if (this.state === 'pounce') { const p = sat((this.st - .5) / .45); if (this.st > .5) { this.x = lerp(this.sx0, this.px, p); this.z = lerp(this.sz0, this.pz, p); } this.root.position.set(this.x, this.root.position.y + Math.sin(p * PI) * 1.7, this.z); }
    if (this.revived && this.state !== 'down' && this.untouchable) { this.untouchable = false; this.root.scale.setScalar(this.scale); }
  };
}
