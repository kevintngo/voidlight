// =====================================================================================
//  MONSTERS: rigs built in code, procedural animation, state-machine AI
// =====================================================================================
function bipedRig(key, o) {
  return rigTemplate(key, add => {
    const b = o.bulk || 1, tc = o.tint || [1, 1, 1], lm = o.limb || 'bone', lt = o.limbTint || [1, 1, 1];
    add('hips', null, 0, .9, 0, k => {
      k.tint(tc[0], tc[1], tc[2]).box(o.cloth, 0, 0, 0, .32 * b, .2, .22 * b);
      if (o.robe) k.cyl(o.cloth, 0, -.88, 0, .36 * b, .92, 8, 0, 0, o.nolegs ? .25 : .5); else k.box(o.cloth, 0, -.24, -.11 * b, .3 * b, .4, .04, .2).box(o.cloth, 0, -.2, .11 * b, .22 * b, .3, .03, -.1);
      k.tint(1);
    });
    add('torso', 'hips', 0, .1, 0, k => {
      k.tint(tc[0], tc[1], tc[2]).box(o.cloth, 0, .26, 0, .4 * b, .44, .26 * b).tint(1);
      if (o.armor) k.box(o.armor, 0, .32, .01, .45 * b, .32, .3 * b).box(o.armor, 0, .1, 0, .37 * b, .1, .28 * b); else for (let i = 0; i < 3; i++) k.box('bone', 0, .17 + i * .1, .132 * b, .26 * b, .03, .02);
      if (o.torso) o.torso(k, b);
    });
    add('head', 'torso', 0, .54, 0, k => o.head(k, b));
    for (const [s, sx] of [['L', -1], ['R', 1]]) {
      add('arm' + s, 'torso', .27 * b * sx, .42, 0, k => { if (o.armor) k.sph(o.armor, 0, .03, 0, .14 * b, .1, .14 * b); k.tint(lt[0], lt[1], lt[2]).cyl(lm, 0, -.3, 0, .05 * b, .3, 5).tint(1); });
      add('fore' + s, 'arm' + s, 0, -.3, 0, k => {
        k.tint(lt[0], lt[1], lt[2]).cyl(lm, 0, -.3, 0, .042 * b, .3, 5, 0, 0, 1.25).tint(1);
        if (o.claws) for (let i = -1; i <= 1; i++) k.geo(G.cone4, 'bone', i * .035, -.3, .02, .014, .14, .014, PI + .2, 0, 0);
        if (o.fist) k.sph(o.fist, 0, -.36, 0, .13 * b); if (s === 'R' && o.weapon) o.weapon(k, b); if (s === 'L' && o.offhand) o.offhand(k, b);
      });
      if (!o.robe) {
        add('leg' + s, 'hips', .11 * b * sx, -.06, 0, k => { k.tint(tc[0], tc[1], tc[2]).cyl(o.cloth, 0, -.42, 0, .085 * b, .42, 6, 0, 0, 1.1).tint(1); });
        add('shin' + s, 'leg' + s, 0, -.42, 0, k => { k.tint(lt[0], lt[1], lt[2]).cyl(o.armor || lm, 0, -.4, 0, .055 * b + (o.armor ? .02 : 0), .4, 5, 0, 0, 1.15).tint(1).box(o.armor || 'rubber', 0, -.42, .05, .12 * b, .09, .24 * b); });
      }
    }
  });
}
const skull = (eye) => (k) => { k.sph('bone', 0, .12, .02, .12, .13, .14).box('bone', 0, .02, .07, .1, .06, .09).sph(eye, -.045, .13, .13, .03).sph(eye, .045, .13, .13, .03); };
function skitterRig(key, o) {
  return rigTemplate(key, add => {
    add('body', null, 0, .26, 0, k => {
      k.tint(o.tint[0], o.tint[1], o.tint[2]).sph(o.shell, 0, 0, -.08, .2, .12, .28).sph(o.shell, 0, .02, .22, .13, .1, .14).tint(1);
      k.geo(G.cone4, 'bone', -.06, 0, .36, .02, .14, .02, HPI, 0, .3).geo(G.cone4, 'bone', .06, 0, .36, .02, .14, .02, HPI, 0, -.3).sph(o.eye, -.06, .08, .3, .032).sph(o.eye, .06, .08, .3, .032);
      if (o.extra) o.extra(k);
    });
    for (let i = 0; i < 6; i++) { const sx = i < 3 ? -1 : 1, zz = (i % 3 - 1) * .2; add('leg' + i, 'body', sx * .14, 0, zz, k => { k.beam(o.leg, 0, 0, 0, sx * .26, .16, 0, .022, 4).beam(o.leg, sx * .26, .16, 0, sx * .46, -.26, 0, .016, 4); }); }
  });
}
const RIGS = {
  husk: () => bipedRig('husk', { cloth: 'cloth', tint: [.34, .4, .36], limb: 'bone', claws: true, head: (k) => { skull('gGreen')(k); k.tint(.2, .24, .22).box('cloth', 0, .25, 0, .27, .07, .27).box('cloth', 0, .22, .13, .2, .02, .12).tint(1); }, torso: (k) => { k.box('rust', -.1, .36, .135, .12, .12, .02).tint(.3, .36, .32).box('cloth', .1, .1, -.14, .2, .5, .03, .25).tint(1); } }),
  huskE: () => bipedRig('huskE', { cloth: 'cloth', tint: [.25, .27, .32], limb: 'bone', armor: 'rust', claws: true, head: (k) => { k.sph('rust', 0, .13, 0, .16, .17, .17).box('gRed', 0, .13, .15, .17, .03, .02).box('rust', 0, .32, 0, .04, .12, .3); }, torso: (k) => { k.tint(.5, .1, .1).box('cloth', 0, .1, -.17, .4, .7, .03, .2).tint(1); } }),
  sleeper: () => bipedRig('sleeper', { cloth: 'cloth', tint: [.5, .62, .75], limb: 'ice', limbTint: [.8, .92, 1], claws: true, head: (k) => { skull('gCold')(k); for (let i = 0; i < 4; i++) k.geo(G.tet, 'ice', -.1 + i * .07, .27, -.02, .05, .12 + (i % 2) * .08, .05, .2, i, .1); }, torso: (k) => { for (let i = 0; i < 5; i++) k.geo(G.tet, 'ice', -.2 + i * .1, .5, -.14, .08, .2 + (i % 3) * .1, .08, -.4, i * 1.3, 0); } }),
  automaton: () => bipedRig('automaton', { bulk: 1.15, cloth: 'brass', armor: 'brass', limb: 'steel', head: (k, b) => { k.sph('brass', 0, .13, 0, .15, .17, .16).box('gWarm', 0, .13, .14, .14, .025, .02).tint(.6, .08, .1).cone('cloth', 0, .28, -.04, .06, .34, 6, -.5).tint(1); }, torso: (k) => { k.tint(.55, .08, .1).box('cloth', 0, .05, -.18, .46, .9, .03, .12).tint(1).box('relief', 0, .32, .165, .22, .22, .02); },
    weapon: (k) => { k.cyl('steel', 0, -.32, -.7, .024, 2.3, 5, HPI).box('steel', 0, -.2, 1.42, .02, .44, .4).geo(G.cone4, 'steel', 0, -.32, 1.6, .04, .34, .04, HPI).box('brass', 0, -.32, 1.2, .06, .06, .1); } }),
  golem: () => bipedRig('golem', { bulk: 1.7, cloth: 'rust', armor: 'rust', limb: 'stone', limbTint: [.5, .42, .38], fist: 'stone', head: (k) => { k.box('rust', 0, .1, 0, .26, .22, .26).box('gWarm', 0, .1, .135, .18, .05, .02); }, torso: (k, b) => { k.box('gWarm', 0, .22, .24, .2, .14, .02).box('gWarm', -.2, .4, .24, .03, .2, .02).box('gWarm', .22, .16, .24, .03, .22, .02).cyl('iron', -.2, .5, -.2, .08, .4, 6).cyl('iron', .2, .5, -.2, .08, .32, 6); } }),
  warden: () => bipedRig('warden', { bulk: 1.35, cloth: 'cloth', tint: [.16, .17, .22], armor: 'steel', limb: 'steel', fist: 'steel', head: (k) => { k.sph('steel', 0, .13, 0, .17, .18, .18).box('gRed', 0, .13, .16, .08, .08, .02).box('steel', 0, .3, 0, .05, .1, .32); }, torso: (k) => { k.box('hazard', 0, .1, .22, .3, .5, .02); },
    weapon: (k) => { let y = -.36; for (let i = 0; i < 5; i++) { k.geo(G.torusFat, 'steel', 0, y, 0, .045, .06, .5, 0, (i % 2) * HPI); y -= .1; } k.geo(G.arc, 'steel', -.08, y - .1, 0, .12, .12, 1.2, 0, 0, PI).geo(G.cone4, 'steel', -.2, y - .1, 0, .03, .12, .03); } }),
  acolyte: () => bipedRig('acolyte', { robe: true, cloth: 'cloth', tint: [.17, .15, .34], limb: 'bone', head: (k) => { k.tint(.13, .11, .26).geo(G.hemi, 'cloth', 0, .08, -.02, .2, .26, .22, -.2).tint(.02).sph('cloth', 0, .1, .04, .13).tint(1).sph('gCold', -.045, .12, .16, .028).sph('gCold', .045, .12, .16, .028); },
    weapon: (k) => { k.cyl('brass', 0, -1.1, .05, .02, 1.9, 5).geo(G.oct, 'gCold', 0, .9, .05, .09, .15, .09).ring('brass', 0, .9, .05, .17, false, 0, 0, 0, .015); } }),
  drifter: () => bipedRig('drifter', { robe: true, nolegs: true, cloth: 'cloth', tint: [.42, .36, .55], limb: 'bone', claws: true, head: (k) => { skull('gViolet')(k); k.tint(.3, .26, .42).geo(G.hemi, 'cloth', 0, .1, -.04, .19, .22, .2, -.3).tint(1); }, torso: (k) => { k.sph('gViolet', 0, .28, .1, .06); } }),
  scuttler: () => skitterRig('scuttler', { shell: 'rust', leg: 'steel', eye: 'gRed', tint: [.5, .42, .4] }),
  brood: () => skitterRig('brood', { shell: 'resin', leg: 'bone', eye: 'gViolet', tint: [.9, .75, 1], extra: (k) => { k.sph('resin', 0, .2, -.32, .25, .3, .3).geo(G.cone6, 'resin', 0, .1, .3, .06, .2, .06, HPI); } }),
  ooze: () => rigTemplate('ooze', add => { add('body', null, 0, 0, 0, k => { k.sph('ooze', 0, .34, 0, .55, .36, .55).sph('gGreen', .12, .34, .14, .09).sph('bone', -.2, .22, .1, .07).beam('bone', .15, .15, -.2, .32, .3, -.1, .025, 4); }); }),
  drone: () => rigTemplate('drone', add => {
    add('body', null, 0, 1.45, 0, k => { k.sph('steel', 0, 0, 0, .24, .2, .26).box('iron', 0, .16, -.02, .3, .08, .34).box('iron', -.26, 0, 0, .1, .16, .3).box('iron', .26, 0, 0, .1, .16, .3).cyl('iron', 0, -.3, .1, .05, .14, 6).box('brass', 0, -.05, .22, .14, .06, .06); });
    add('eye', 'body', 0, .02, .25, k => { k.sph('gRed', 0, 0, 0, .07); });
    add('ring', 'body', 0, 0, 0, k => { k.ring('brass', 0, 0, 0, .42, true, HPI, 0, 0, .035).box('steel', .42, 0, 0, .1, .05, .1).box('steel', -.42, 0, 0, .1, .05, .1); });
  }),
  hunter: () => rigTemplate('hunter', add => {
    add('body', null, 0, 1.5, 0, k => { k.sph('steel', 0, 0, .05, .18, .15, .34).box('steel', -.36, .02, -.08, .5, .04, .3, 0, .25, .12).box('steel', .36, .02, -.08, .5, .04, .3, 0, -.25, -.12).cyl('iron', -.2, -.1, .0, .04, .34, 5, HPI).cyl('iron', .2, -.1, .0, .04, .34, 5, HPI).box('steel', 0, .16, -.26, .03, .2, .2); });
    add('eye', 'body', 0, .03, .36, k => { k.sph('gCyan', 0, 0, 0, .06); });
    add('ring', 'body', 0, 0, -.3, k => { k.sph('gCyan', -.2, 0, 0, .05).sph('gCyan', .2, 0, 0, .05); });
  }),
  sentinel: () => rigTemplate('sentinel', add => {
    add('body', null, 0, 1.4, 0, k => { k.geo(G.oct, 'crystal', 0, 0, 0, .32, .56, .32).geo(G.oct, 'gCyan', 0, .62, 0, .06, .1, .06).geo(G.oct, 'gCyan', 0, -.62, 0, .06, .1, .06); });
    add('eye', 'body', 0, 0, .2, k => { k.sph('gCyan', 0, 0, 0, .08); });
    add('ring', 'body', 0, 0, 0, k => { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.geo(G.tet, 'crystal', Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1, .16, .26, .16, i, a, 0).sph('gCyan', Math.cos(a) * 1.1, .2, Math.sin(a) * 1.1, .035); } k.ring('steel', 0, 0, 0, 1.1, false, HPI, 0, 0, .012); });
  }),
  cinder: () => rigTemplate('cinder', add => {
    add('body', null, 0, 1.15, 0, k => { k.tint(.14, .11, .1).geo(G.cone8, 'cloth', 0, .5, 0, .32, 1.15, .32, PI).box('cloth', 0, .5, 0, .6, .12, .3).tint(1).sph('gWarm', 0, .3, .12, .11).flame(-.3, .5, 0, .3, .5, 6, 2, .4).flame(.3, .5, 0, .3, .5, 6, 2, .4); });
    add('eye', 'body', 0, .74, .02, k => { skull('gWarm')(k); });
    add('armL', 'body', -.34, .46, 0, k => { k.cyl('bone', 0, -.5, 0, .035, .5, 5); for (let i = -1; i <= 1; i++) k.geo(G.cone4, 'bone', i * .03, -.5, .02, .012, .13, .012, PI + .2); });
    add('armR', 'body', .34, .46, 0, k => { k.cyl('bone', 0, -.5, 0, .035, .5, 5); for (let i = -1; i <= 1; i++) k.geo(G.cone4, 'bone', i * .03, -.5, .02, .012, .13, .012, PI + .2); });
  }),
  stalker: () => rigTemplate('stalker', add => {
    add('body', null, 0, 0, 0, k => { k.tint(.5, .7, .5).sph('leaf', 0, .25, 0, .42, .3, .42).tint(1); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.beam('leaf', Math.cos(a) * .3, .15, Math.sin(a) * .3, Math.cos(a) * .75, .02, Math.sin(a) * .75, .05, 4, .4); } });
    add('ring', 'body', 0, .45, 0, k => { k.cyl('leaf', 0, 0, 0, .11, .8, 6, 0, 0, .8); });
    add('eye', 'ring', 0, .8, 0, k => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.tint(1.6, .4, 1.1).geo(G.cone4, 'leaf', Math.cos(a) * .1, .05, Math.sin(a) * .1, .16, .5, .04, Math.sin(a) * .9, 0, -Math.cos(a) * .9); } k.tint(1).sph('gGreen', 0, .12, 0, .14); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.geo(G.cone4, 'bone', Math.cos(a) * .12, .14, Math.sin(a) * .12, .02, .1, .02); } });
  }),
  lurker: () => rigTemplate('lurker', add => {
    add('body', null, 0, 0, 0, k => { k.tint(.3, .6, .65).sph('ooze', 0, .46, .1, .3, .24, .5).sph('ooze', 0, .2, -.3, .24, .22, .3).sph('ooze', 0, -.1, -.5, .18).tint(1).box('bone', 0, .34, .5, .3, .04, .2).beam('ooze', -.14, .6, .3, -.18, .86, .34, .02, 4).beam('ooze', .14, .6, .3, .18, .86, .34, .02, 4).sph('gCyan', -.18, .88, .34, .045).sph('gCyan', .18, .88, .34, .045); for (let i = 0; i < 3; i++) k.geo(G.cone4, 'ooze', 0, .66, -.1 - i * .2, .03, .22 - i * .04, .12, -.4); for (let i = -2; i <= 2; i++) k.geo(G.cone4, 'bone', i * .05, .34, .56, .012, .09, .012, PI); });
  })
};
RIGS.oozelet = RIGS.ooze;
const MOBS = {
  husk: { name: 'HUSK', rig: 'husk', eRig: 'huskE', ai: 'melee', r: .42, hp: 3, sp: 2.5, dmg: 1, mass: 1.2, reach: 1.5, wind: .42, rec: .55, arc: 1.1, lunge: 5, gib: 'bone', gibN: 8, blood: [.1, .02, .02], ec: [.6, 5, 1.2], voice: 'shriek', pitch: 1 },
  scuttler: { name: 'SCUTTLER', rig: 'scuttler', ai: 'swarm', r: .3, hp: 1, sp: 5.2, dmg: 1, mass: .4, wind: .18, rec: .45, lunge: 7, gib: 'scrap', gibN: 4, blood: [.1, .08, .02], ec: [6, .5, .3], voice: 'chitter', pitch: 1.6, gait: 5 },
  ooze: { name: 'COOLANT OOZE', rig: 'ooze', ai: 'ooze', r: .55, hp: 4, sp: 1.7, dmg: 1, mass: 2.2, split: 2, gib: 'gib', gibN: 9, blood: [.05, .5, .3], ec: [.6, 5, 1.2], gcol: [.3, 1.6, .9], voice: 'gurgle', pitch: .8 },
  oozelet: { name: 'OOZELET', rig: 'ooze', ai: 'ooze', r: .34, hp: 1, sp: 2.6, dmg: 1, mass: .7, scale: .6, gib: 'gib', gibN: 4, blood: [.05, .5, .3], ec: [.6, 5, 1.2], gcol: [.3, 1.6, .9], voice: 'gurgle', pitch: 1.3 },
  drone: { name: 'SENTRY DRONE', rig: 'drone', ai: 'ranged', fly: true, r: .4, hp: 2, sp: 2.8, mass: .8, shot: { wind: .75, cd: 2.5, speed: 6.5, n: 1, range: [4.5, 8.5], col: [7, .9, .4] }, gib: 'scrap', gibN: 8, blood: [.03, .03, .03], ec: [6, .5, .3], voice: 'beep', pitch: 1 },
  cinder: { name: 'CINDER WRAITH', rig: 'cinder', ai: 'ranged', fly: true, r: .42, hp: 4, sp: 2.4, mass: .9, shot: { wind: .6, cd: 2.8, speed: 5.5, n: 1, kind: 'fire', range: [3.5, 7.5], col: [8, 2.6, .4] }, gib: 'chunk', gibN: 6, blood: [.03, .02, .02], ec: [6, 2.6, .7], gcol: [.25, .2, .18], voice: 'hiss', pitch: .9 },
  stalker: { name: 'SPORE STALKER', rig: 'stalker', ai: 'ranged', r: .5, hp: 5, sp: 1.3, mass: 2, shot: { wind: .8, cd: 3.2, kind: 'lob', range: [3, 9] }, gib: 'gib', gibN: 9, blood: [.08, .3, .1], ec: [.6, 5, 1.2], gcol: [.5, 1.5, .5], voice: 'gurgle', pitch: 1.1 },
  sleeper: { name: 'FROST SLEEPER', rig: 'sleeper', ai: 'melee', r: .45, hp: 6, sp: 2.1, dmg: 1, mass: 1.6, reach: 1.55, wind: .5, rec: .6, arc: 1.1, lunge: 4.5, chill: true, gib: 'shard', gibN: 10, blood: [.3, .4, .5], ec: [1.2, 3, 6.5], voice: 'shriek', pitch: .75 },
  automaton: { name: 'GILDED AUTOMATON', rig: 'automaton', ai: 'melee', r: .5, hp: 9, sp: 2.2, dmg: 2, mass: 3, scale: 1.22, reach: 2.6, wind: .8, rec: .8, arc: 1.7, lunge: 2, poise: true, tele: true, sweep: true, gib: 'scrap', gibN: 12, blood: [.05, .04, .02], ec: [6, 2.6, .7], voice: 'clank', pitch: .8 },
  hunter: { name: 'HUNTER DRONE', rig: 'hunter', ai: 'ranged', fly: true, strafe: true, r: .4, hp: 3, sp: 4.2, mass: .7, shot: { wind: .5, cd: 2, speed: 8, n: 2, burst: .18, range: [4, 7.5], col: [.6, 5, 7] }, gib: 'scrap', gibN: 8, blood: [.03, .03, .03], ec: [.5, 4, 5], voice: 'beep', pitch: 1.4 },
  brood: { name: 'BROOD GUARD', rig: 'brood', ai: 'ranged', r: .62, hp: 6, sp: 2.2, mass: 2.4, scale: 1.9, shot: { wind: .55, cd: 2.6, speed: 6, n: 1, kind: 'acid', range: [3, 7.5], col: [2, 6, .6] }, spawn: ['scuttler', 2], gib: 'gib', gibN: 12, blood: [.3, .1, .4], ec: [3.5, 1, 6], gcol: [1.2, .5, 1.6], voice: 'chitter', pitch: .7, gait: 3.4 },
  sentinel: { name: 'GLYPH SENTINEL', rig: 'sentinel', ai: 'ranged', fly: true, r: .45, hp: 5, sp: 1.8, mass: 1.4, orbit: true, shot: { wind: .7, cd: 3, speed: 6, n: 3, spread: .35, range: [4, 8], col: [.6, 5, 7] }, gib: 'shard', gibN: 12, blood: [.05, .2, .25], ec: [.5, 4, 5], voice: 'chime', pitch: 1 },
  golem: { name: 'SLAG GOLEM', rig: 'golem', ai: 'melee', r: .72, hp: 13, sp: 1.5, dmg: 2, mass: 7, scale: 1.45, reach: 2, wind: .95, rec: 1, slam: 3.3, poise: true, gib: 'chunk', gibN: 14, blood: [.25, .08, .02], ec: [6, 2.6, .7], gcol: [.6, .35, .25], voice: 'roar', pitch: .7 },
  lurker: { name: 'BILGE LURKER', rig: 'lurker', ai: 'melee', r: .45, hp: 4, sp: 3.4, dmg: 1, mass: 1.5, reach: 1.7, wind: .42, rec: .95, arc: 1, lunge: 9, submerge: true, gib: 'gib', gibN: 9, blood: [.05, .3, .35], ec: [.5, 4, 5], gcol: [.3, 1.2, 1.3], voice: 'gurgle', pitch: .6 },
  acolyte: { name: 'VOID ACOLYTE', rig: 'acolyte', ai: 'ranged', r: .42, hp: 4, sp: 2.2, mass: 1.1, blink: true, shot: { wind: .7, cd: 2.8, speed: 4.6, n: 3, spread: .55, kind: 'homing', range: [4.5, 8.5], col: [2, 3.4, 8] }, gib: 'bone', gibN: 7, blood: [.06, .05, .2], ec: [1.2, 3, 6.5], voice: 'chant', pitch: 1 },
  warden: { name: 'WARDEN SHACKLER', rig: 'warden', ai: 'melee', r: .55, hp: 9, sp: 2, dmg: 2, mass: 4.5, scale: 1.25, reach: 1.9, wind: .6, rec: .8, arc: 1.2, lunge: 3, hook: true, poise: true, tele: true, gib: 'scrap', gibN: 12, blood: [.08, .02, .02], ec: [6, .5, .3], voice: 'roar', pitch: 1 },
  drifter: { name: 'VOID DRIFTER', rig: 'drifter', ai: 'melee', fly: true, r: .42, hp: 4, sp: 2.8, dmg: 1, mass: .9, reach: 1.55, wind: .4, rec: .7, arc: 1.1, lunge: 6, phase: true, gib: 'chunk', gibN: 6, blood: [.2, .08, .3], ec: [3.5, 1, 6], gcol: [.5, .4, .7], voice: 'hiss', pitch: 1.3 }
};
class Monster {
  constructor(d, kind, x, z, elite) {
    const def = MOBS[kind]; this.def = def; this.kind = kind; this.elite = !!elite;
    this.x = x; this.z = z; this.y = 0; this.yaw = R(TAU); this.vx = this.vz = this.kx = this.kz = this.tvx = this.tvz = 0;
    this.maxHp = this.hp = Math.ceil(def.hp * (1 + (d.depth - 1) * .11) * (elite ? 2.4 : 1)); this.r = def.r * (elite ? 1.15 : 1); this.mass = (def.mass || 1) * (elite ? 1.6 : 1);
    this.alive = true; this.active = false; this.aware = false; this.state = 'idle'; this.st = 0; this.cd = R(.3, 1.4); this.flash = 0; this.ph = R(TAU); this.moveAmt = 0; this.seed = R(100);
    this.untouchable = false; this.tele = null; this.dng = null; this.wanderT = R(3); this.wx = x; this.wz = z; this.homeX = x; this.homeZ = z; this.sub = !!def.submerge; this.subY = this.sub ? -.62 : 0;
    this.blinkCd = R(2, 5); this.hookCd = R(1.5, 4); this.touchCd = 0; this.trailD = 0; this.burst = 0; this.burstT = 0; this.windT = .5; this.chainT = 0; this.wakeSoon = -1; this.small = kind === 'oozelet'; this.poise = !!def.poise || elite;
    this.rig = rigInstance(RIGS[elite && def.eRig ? def.eRig : def.rig](), true); this.root = this.rig.root; this.scale = (def.scale || 1) * (elite ? 1.22 : 1); this.root.scale.setScalar(this.scale); this.root.position.set(x, 0, z); this.root.visible = false;
    if (def.rig === 'ooze') { const c = elite ? [1.6, .4, 1.3] : [.3, 1.3, .8]; this.rig.mats.ooze.color.setRGB(c[0], c[1], c[2]); this.rig.mats.ooze.emissive.setRGB(c[0] * .12, c[1] * .12, c[2] * .12); }
    if (elite) { const a = d.theme.accent; for (const k in this.rig.mats) { const m = this.rig.mats[k]; m.emissive.setRGB(m.emissive.r + a[0] * .14, m.emissive.g + a[1] * .14, m.emissive.b + a[2] * .14); } }
    const b = this.rig.b; if (b.armL) for (const n of ['armL', 'armR', 'torso', 'head']) if (b[n]) b[n].rotation.order = 'YXZ';
    d.group.add(this.root);
  }
  get reach() { return (this.def.reach || 1.4) * (this.elite ? 1.12 : 1); }
  dispose() { rigDispose(this.rig); }
  cancelTele() { if (this.tele) { Tele.cancel(this.tele); this.tele = null; } if (this.dng) { Dangers.cancel(this.dng); this.dng = null; } }
  wake() {
    if (this.aware || !this.alive) return; this.aware = true; this.state = 'chase'; this.st = 0; this.wakeSoon = -1;
    SFX.play(this.def.voice, this.x, this.z, .5, this.def.pitch * R(.9, 1.1));
    for (const o of deck.monsters) if (!o.aware && o.alive && o.wakeSoon < 0 && dist2(o.x, o.z, this.x, this.z) < 56) o.wakeSoon = .15 + R(.5);
  }
  seek(tx, tz, speed) { const dx = tx - this.x, dz = tz - this.z, l = Math.hypot(dx, dz) || 1; this.tvx = dx / l * speed; this.tvz = dz / l * speed; }
  chase(speed, dist) {
    const d = deck, W = d.W, h = hero;
    if (dist < 2.8 || (dist < 7 && Nav.clear(this.x, this.z, h.x, h.z, false))) { this.seek(h.x, h.z, speed); return true; }
    const gx = cellOf(this.x), gz = cellOf(this.z); let best = d.flow[gz * W + gx], bx = -1, bz = -1;
    for (let k = 0; k < 8; k++) {
      const nx = gx + NB8X[k], nz = gz + NB8Z[k], f = d.flow[nz * W + nx]; if (f >= best) continue;
      if (NB8X[k] && NB8Z[k] && (d.flow[gz * W + nx] === 65535 || d.flow[nz * W + gx] === 65535)) continue;
      best = f; bx = nx; bz = nz;
    }
    if (bx < 0) return false; this.seek(cellC(bx), cellC(bz), speed); return true;
  }
  wander(dt) {
    this.wanderT -= dt;
    if (this.wanderT <= 0) { this.wanderT = R(2, 6); const a = R(TAU), l = R(1, 3); this.wx = this.homeX + Math.cos(a) * l; this.wz = this.homeZ + Math.sin(a) * l; if (deckSolidAt(cellOf(this.wx), cellOf(this.wz))) { this.wx = this.homeX; this.wz = this.homeZ; } }
    if (this.def.submerge) return;
    if (dist2(this.x, this.z, this.wx, this.wz) > .3) this.seek(this.wx, this.wz, this.def.sp * .3);
  }
  telegraph() {
    const def = this.def, reach = this.reach;
    if (def.slam) { this.tele = Tele.circle(this.x, this.z, def.slam, this.windT, 4, 1.3, .3); this.dng = Dangers.circle(this.x, this.z, def.slam, this.windT, .2, this); }
    else { const half = def.arc || 1.1; if (def.tele || this.elite) this.tele = Tele.sector(this.x, this.z, reach + .4, this.yaw, half, this.windT, 4, .8, .3); this.dng = Dangers.sector(this.x, this.z, reach + .5 + (def.lunge || 0) * .1, this.yaw, half, this.windT, .22, this); }
  }
  doHit() {
    const h = hero, def = this.def, dx = h.x - this.x, dz = h.z - this.z, dist = Math.hypot(dx, dz); this.tele = null; this.dng = null;
    if (def.slam) {
      FX.shake(.35); FX.puff(this.x, .2, this.z, 14, .2, 5, 1, .7); FX.spark(this.x, .2, this.z, 24, 7, 3, .6, 8, .6); Tele.ring(this.x, this.z, def.slam, .3, 6, 2.4, .5); SFX.play('slam', this.x, this.z, 1); FX.burn(this.x, this.z, 2.4);
      if (dist < def.slam + h.r) h.hurt(def.dmg, this.x, this.z); return;
    }
    if (dist < this.reach + h.r + .15 && (dist < .8 || Math.abs(angDiff(this.yaw, Math.atan2(dx, dz))) < (def.arc || 1.1) + .2)) h.hurt(def.dmg, this.x, this.z, def.chill ? { chill: true } : null);
  }
  aiMelee(dt, dx, dz, dist) {
    const def = this.def, h = hero, S = this.state;
    if (S === 'chase') {
      if (def.submerge) {
        if (!this.sub && this.cd <= 0) { this.sub = true; FX.spark(this.x, .25, this.z, 8, .5, 1, 1.3, 3, .5, .08, 9); }
        if (this.sub) { this.untouchable = true; if (dist < 3.1) { this.sub = false; this.untouchable = false; this.state = 'wind'; this.st = 0; this.windT = def.wind; this.yaw = Math.atan2(dx, dz); this.telegraph(); FX.spark(this.x, .3, this.z, 16, .6, 1.4, 1.8, 5, .6, .09, 10); SFX.play('splash', this.x, this.z, .7); } else this.chase(def.sp * 1.15, dist); return; }
      }
      if (def.phase) {
        this.blinkCd -= dt;
        if (this.blinkCd <= 0 && dist > 2.2 && dist < 10) {
          const bx = h.x - Math.sin(h.yaw) * 1.7, bz = h.z - Math.cos(h.yaw) * 1.7;
          if (!deckSolidAt(cellOf(bx), cellOf(bz))) { FX.burst(this.x, 1, this.z, 16, 3.5, 1, 6, 3, .5); this.x = bx; this.z = bz; FX.burst(bx, 1, bz, 16, 3.5, 1, 6, 3, .5); SFX.play('blink', bx, bz, .6); this.blinkCd = R(4, 6.5); this.state = 'wind'; this.windT = .6; this.st = 0; this.yaw = Math.atan2(h.x - bx, h.z - bz); this.telegraph(); return; }
          this.blinkCd = 1;
        }
      }
      if (def.hook) {
        this.hookCd -= dt;
        if (this.hookCd <= 0 && dist > 3.6 && dist < 7.5 && Nav.los(this.x, this.z, h.x, h.z)) {
          this.state = 'hookWind'; this.st = 0; this.yaw = Math.atan2(dx, dz); this.hx = this.x + Math.sin(this.yaw) * 8.2; this.hz = this.z + Math.cos(this.yaw) * 8.2;
          this.tele = Tele.strip(this.x, this.z, this.hx, this.hz, 1.1, .65, 4, .7, .2); this.dng = Dangers.strip(this.x, this.z, this.hx, this.hz, 1.2, .65, .15, this); SFX.play('charge', this.x, this.z, .6, .7); return;
        }
      }
      const want = this.reach * .8 + h.r;
      if (dist < want && this.cd <= 0) { this.state = 'wind'; this.st = 0; this.windT = def.wind * (this.elite ? .88 : 1); this.yaw = Math.atan2(dx, dz); this.telegraph(); SFX.play('growl', this.x, this.z, .45, def.pitch); }
      else if (dist > want * .75) this.chase(def.sp * (this.elite ? 1.1 : 1), dist); else this.yaw = angDamp(this.yaw, Math.atan2(dx, dz), 8, dt);
    } else if (S === 'wind') {
      if (this.st >= this.windT) { this.state = 'strike'; this.st = 0; this.hitDone = false; const lg = def.lunge || 0; this.kx += Math.sin(this.yaw) * lg; this.kz += Math.cos(this.yaw) * lg; SFX.play('whoosh', this.x, this.z, .5, def.pitch); }
    } else if (S === 'strike') {
      if (!this.hitDone && this.st >= .07) { this.hitDone = true; this.doHit(); }
      if (this.st >= .22) { this.state = 'recover'; this.st = 0; }
    } else if (S === 'recover') { if (this.st >= def.rec) { this.state = 'chase'; this.st = 0; this.cd = def.submerge ? .1 : R(.1, .5); } }
    else if (S === 'hookWind') {
      if (this.st >= .65) {
        this.tele = null; const dg = this.dng; this.dng = null; this.hookCd = R(4.5, 6.5); this.chainT = .35; this.state = 'recover'; this.st = def.rec * .5; SFX.play('chain', this.x, this.z, .8);
        if (dg && Dangers.covers(dg, h.x, h.z, h.r) && h.hurt(1, h.x + Math.sin(this.yaw), h.z + Math.cos(this.yaw))) { const l = dist || 1; h.kx = -dx / l * 15; h.kz = -dz / l * 15; this.cd = 0; }
      }
    }
  }
  aiSwarm(dt, dx, dz, dist) {
    const h = hero, def = this.def, S = this.state, l = dist || 1;
    if (S === 'chase') {
      if (dist < 1.2 + h.r && this.cd <= 0) { this.state = 'wind'; this.st = 0; this.windT = def.wind; this.yaw = Math.atan2(dx, dz); this.dng = Dangers.circle(this.x + dx / l * .8, this.z + dz / l * .8, 1, def.wind, .2, this); }
      else { this.chase(def.sp, dist); const s = Math.sin(game.t * 7 + this.seed) * 2.4; this.tvx += -dz / l * s; this.tvz += dx / l * s; }
    } else if (S === 'wind') { if (this.st >= this.windT) { this.state = 'strike'; this.st = 0; this.hitDone = false; this.kx += Math.sin(this.yaw) * def.lunge; this.kz += Math.cos(this.yaw) * def.lunge; } }
    else if (S === 'strike') { if (!this.hitDone && this.st > .06) { this.hitDone = true; this.dng = null; if (dist < 1 + h.r) h.hurt(def.dmg, this.x, this.z); } if (this.st > .18) { this.state = 'recover'; this.st = 0; } }
    else if (S === 'recover') { this.tvx = -dx / l * def.sp * .6; this.tvz = -dz / l * def.sp * .6; if (this.st > def.rec) { this.state = 'chase'; this.cd = R(.2, .9); } }
  }
  aiOoze(dt, dx, dz, dist) {
    const h = hero, def = this.def; this.chase(def.sp * (1 + .45 * Math.sin(game.t * 3 + this.seed)), dist);
    const c = this.rig.mats.ooze.color;
    if (dist < this.r + h.r + .15 && this.touchCd <= 0) { this.touchCd = 1.1; if (h.hurt(def.dmg, this.x, this.z)) FX.splat(h.x, h.z, 1.2, c.r * .3, c.g * .3, c.b * .3); }
    this.trailD += Math.hypot(this.vx, this.vz) * dt; if (this.trailD > 2.4) { this.trailD = 0; FX.splat(this.x, this.z, this.r * 1.7, c.r * .16, c.g * .16, c.b * .16); }
  }
  muzzle(out) { const s = this.scale, f = this.r + .25; return out.set(this.x + Math.sin(this.yaw) * f, (this.def.fly ? 1.4 : this.def.rig === 'stalker' ? 1.4 : .75) * s, this.z + Math.cos(this.yaw) * f); }
  aiRanged(dt, dx, dz, dist) {
    const h = hero, def = this.def, sh = def.shot, S = this.state, l = dist || 1, los = dist < 13 && Nav.los(this.x, this.z, h.x, h.z), ya = Math.atan2(dx, dz);
    if (def.blink) {
      this.blinkCd -= dt;
      if (dist < 2.7 && this.blinkCd <= 0) {
        for (let t = 0; t < 10; t++) { const a = R(TAU), rr = R(5, 7.5), bx = h.x + Math.cos(a) * rr, bz = h.z + Math.sin(a) * rr; if (deckSolidAt(cellOf(bx), cellOf(bz)) || !Nav.los(bx, bz, h.x, h.z)) continue; FX.burst(this.x, 1, this.z, 16, 2, 3.4, 8, 3, .5); this.x = bx; this.z = bz; FX.burst(bx, 1, bz, 16, 2, 3.4, 8, 3, .5); SFX.play('blink', bx, bz, .6); break; }
        this.blinkCd = R(3, 5); this.cancelTele(); this.state = 'chase';
      }
    }
    if (def.orbit && dist < 1.4 + h.r && this.touchCd <= 0) { this.touchCd = 1; h.hurt(1, this.x, this.z); }
    if (S === 'chase') {
      const lo = sh.range[0], hi = sh.range[1];
      if (!los || dist > hi) this.chase(def.sp, dist);
      else if (dist < lo) { this.tvx = -dx / l * def.sp; this.tvz = -dz / l * def.sp; }
      else { const dir = (this.seed > 50 ? 1 : -1) * (def.strafe ? 1 : .4); this.tvx = -dz / l * def.sp * dir; this.tvz = dx / l * def.sp * dir; }
      if (los) this.yaw = angDamp(this.yaw, ya, 8, dt);
      if (los && dist < hi + 1 && this.cd <= 0) {
        this.state = 'aim'; this.st = 0; this.windT = sh.wind * (this.elite ? .8 : 1); SFX.play('charge', this.x, this.z, .4, def.pitch);
        if (sh.kind === 'lob') { this.tx = h.x + h.vx * .45; this.tz = h.z + h.vz * .45; this.tele = Tele.circle(this.tx, this.tz, 1.7, this.windT + .75, 1, 3.2, 1.2); this.dng = Dangers.circle(this.tx, this.tz, 1.7, this.windT + .75, .25, this); }
      }
    } else if (S === 'aim') {
      this.yaw = angDamp(this.yaw, ya, 10, dt);
      if (def.strafe) { const dir = this.seed > 50 ? 1 : -1; this.tvx = -dz / l * def.sp * dir * .5; this.tvz = dx / l * def.sp * dir * .5; }
      if (!los && sh.kind !== 'lob' && this.st > .25) { this.state = 'chase'; this.cd = .6; }
      else if (this.st >= this.windT) { this.fire(false); this.burst = sh.burst ? sh.n - 1 : 0; this.burstT = sh.burst || 0; this.state = this.burst ? 'burst' : 'chase'; this.st = 0; this.cd = sh.cd * R(.8, 1.2) * (this.elite ? .8 : 1); this.tele = null; this.dng = null; }
    } else if (S === 'burst') { this.yaw = angDamp(this.yaw, ya, 10, dt); this.burstT -= dt; if (this.burstT <= 0) { this.fire(true); this.burst--; this.burstT = sh.burst; if (this.burst <= 0) this.state = 'chase'; } }
  }
  fire(single) {
    const def = this.def, sh = def.shot, mz = this.muzzle(_v1); SFX.play(sh.kind === 'lob' ? 'lob' : 'bolt', this.x, this.z, .55, def.pitch);
    FX.glow(mz.x, mz.y, mz.z, 1, 6, 3, 1.5, .1);
    if (sh.kind === 'lob') { spawnLob(deck, mz.x, mz.y, mz.z, this.tx, this.tz, .75, 1.7, 1, [.7, 4, 1.4]); return; }
    const n = (sh.burst || single) ? 1 : sh.n, spread = sh.spread || 0, cnt = this.elite && !sh.burst && n === 1 ? 3 : n, spr = cnt > n ? .3 : spread;
    for (let i = 0; i < cnt; i++) { const a = this.yaw + (cnt > 1 ? (i / (cnt - 1) - .5) * 2 * spr : 0); spawnBolt(deck, mz.x, mz.y, mz.z, Math.sin(a) * sh.speed, Math.cos(a) * sh.speed, { kind: sh.kind || 'bolt', owner: this, col: sh.col, homing: sh.kind === 'homing' }); }
  }
  hurt(dmg, sx, sz, kb, heavy) {
    if (!this.alive || this.untouchable) return; this.hp -= dmg; this.flash = 1; if (!this.aware) this.wake();
    const dx = this.x - sx, dz = this.z - sz, l = Math.hypot(dx, dz) || 1; this.kx += dx / l * kb / this.mass * 1.4; this.kz += dz / l * kb / this.mass * 1.4;
    SFX.play('hit', this.x, this.z, .7, R(.9, 1.15));
    const c = this.def.blood; FX.burst(this.x, .9, this.z, 5, c[0] * 6 + .4, c[1] * 6 + .4, c[2] * 6 + .4, 3, .4, .1);
    if (this.hp <= 0) { this.die(heavy); return; }
    if (!this.poise || heavy) { if (this.state !== 'stagger' && (!this.poise || this.state !== 'strike')) { this.cancelTele(); this.state = 'stagger'; this.st = this.poise ? .15 : 0; if (this.def.submerge) { this.sub = false; } } }
  }
  die(heavy) {
    if (!this.alive) return; this.alive = false; const def = this.def, d = deck, s = this.scale; this.cancelTele(); game.slain++; hero.kills++;
    const g = def.gcol || [1, 1, 1], bl = def.blood;
    FX.gibs(def.gib, this.x, .6 * s, this.z, Math.round(def.gibN * (this.elite ? 1.5 : 1)), heavy ? 6.5 : 4.2, s, g[0], g[1], g[2]);
    if (def.gib === 'bone') FX.gibs('skull', this.x, 1.3 * s, this.z, 1, 3, s); if (def.gib === 'scrap' && R() < .5) FX.gibs('bone', this.x, .5, this.z, 2, 3, 1);
    FX.splat(this.x, this.z, this.r * 3.4 * R(.8, 1.2), bl[0], bl[1], bl[2]); FX.burst(this.x, .9 * s, this.z, 16, def.ec[0], def.ec[1], def.ec[2], 4.5, .6, .15); FX.puff(this.x, .5, this.z, 6, .14, 2.4, .8, .6);
    if (def.fly && def.gib === 'scrap') { FX.spark(this.x, 1.3, this.z, 20, 7, 4, 1.4, 7, .6); Lights.flash(this.x, 1.3, this.z, 1, .6, .25, 22, .2, 8); FX.burn(this.x, this.z, 1.3); }
    SFX.play('die', this.x, this.z, .8, def.pitch * R(.9, 1.1)); FX.shake(this.elite ? .32 : .14); FX.hitStop(this.elite ? .11 : .055);
    dropLoot(d, this.x, this.z, this.elite ? 6 + (R(5) | 0) : (R() < .75 ? 1 + (R(2.4) | 0) : 0), this.elite ? .45 : .07);
    if (def.split && !this.small) for (let i = 0; i < def.split + (this.elite ? 1 : 0); i++) { const m = spawnMonster(d, 'oozelet', this.x + RS(.4), this.z + RS(.4), false); m.aware = true; m.state = 'chase'; m.active = true; m.kx = RS(6); m.kz = RS(6); m.rig.mats.ooze.color.copy(this.rig.mats.ooze.color); }
    if (def.spawn) for (let i = 0; i < def.spawn[1]; i++) { const m = spawnMonster(d, def.spawn[0], this.x + RS(.5), this.z + RS(.5), false); m.aware = true; m.state = 'chase'; m.active = true; m.kx = RS(6); m.kz = RS(6); }
    this.root.visible = false; d.group.remove(this.root); rigDispose(this.rig);
  }
  update(dt) {
    const h = hero, dx = h.x - this.x, dz = h.z - this.z, dist = Math.hypot(dx, dz), def = this.def;
    this.st += dt; this.cd -= dt; this.flash = Math.max(0, this.flash - dt * 6); this.touchCd -= dt; this.chainT -= dt; this.tvx = this.tvz = 0;
    if (!this.aware) {
      if (this.wakeSoon >= 0) { this.wakeSoon -= dt; if (this.wakeSoon < 0) this.wake(); }
      else if (!h.dead && game.state === 'play' && (dist < 3.6 || (dist < 10.5 && Nav.los(this.x, this.z, h.x, h.z)))) this.wake();
      else this.wander(dt);
    } else if (h.dead || game.state !== 'play') { this.aware = false; this.state = 'idle'; this.cancelTele(); this.homeX = this.x; this.homeZ = this.z; this.wx = this.x; this.wz = this.z; if (def.submerge) { this.sub = true; } this.untouchable = this.sub; }
    else if (this.state === 'stagger') { if (this.st > .34) { this.state = 'chase'; this.st = 0; this.cd = Math.max(this.cd, .25); } }
    else if (def.ai === 'melee') this.aiMelee(dt, dx, dz, dist);
    else if (def.ai === 'swarm') this.aiSwarm(dt, dx, dz, dist);
    else if (def.ai === 'ooze') this.aiOoze(dt, dx, dz, dist);
    else this.aiRanged(dt, dx, dz, dist);
    if (!this.alive) return;
    this.vx = damp(this.vx, this.tvx, 9, dt); this.vz = damp(this.vz, this.tvz, 9, dt); this.kx = damp(this.kx, 0, 6, dt); this.kz = damp(this.kz, 0, 6, dt);
    this.x += (this.vx + this.kx) * dt; this.z += (this.vz + this.kz) * dt; collideWorld(this, !!def.fly);
    const sp = Math.hypot(this.vx, this.vz); this.moveAmt = damp(this.moveAmt, sat(sp / (def.sp * .8)), 10, dt); this.ph += sp * dt * (def.gait || 2.6);
    const S = this.state; if (sp > .3 && S !== 'wind' && S !== 'strike' && S !== 'aim' && S !== 'burst' && S !== 'hookWind') this.yaw = angDamp(this.yaw, Math.atan2(this.vx, this.vz), 9, dt);
    this.animate(dt);
  }
  animate(dt) {
    const b = this.rig.b, def = this.def, S = this.state, st = this.st, t = uTime.value, m = this.moveAmt, ph = this.ph, s1 = Math.sin(ph), c1 = Math.cos(ph), f = 1 - Math.exp(-22 * dt);
    const L = (o, key, v) => { o.rotation[key] += (v - o.rotation[key]) * f; }, pw = S === 'wind' || S === 'aim' || S === 'hookWind' ? sat(st / this.windT) : 0;
    let y = 0;
    if (b.torso) {      // bipeds
      let aL = -.2 + s1 * .32 * m, aR = -.2 - s1 * .32 * m, aRy = 0, fL = -.35, fR = -.35, torX = .28, torY = 0, lL = -s1 * .5 * m, lR = s1 * .5 * m, sL = Math.max(0, c1) * .8 * m, sR = Math.max(0, -c1) * .8 * m, hipY = .9 + Math.abs(c1) * .04 * m, headX = .12;
      if (!this.aware) { headX = .3 + Math.sin(t * .7 + this.seed) * .1; aL = aR = -.05 + Math.sin(t + this.seed) * .05; }
      if (S === 'wind') { if (def.sweep) { torY = -1.1 * pw; aR = -1.45; aRy = -.6 * pw; fR = -.1; } else if (def.slam) { aL = aR = lerp(-.3, -3, pw); torX = lerp(.28, -.3, pw); } else { aL = aR = lerp(-.3, -2.5, pw); torX = .28 - .45 * pw; } }
      else if (S === 'strike') { const p = sat(st / .14); if (def.sweep) { torY = lerp(-1.1, 1.2, p); aR = -1.45; aRy = lerp(-.6, .5, p); fR = -.1; } else { aL = aR = lerp(-2.7, -.8, p); torX = lerp(-.25, .65, p); } }
      else if (S === 'stagger') { torX = -.35; headX = -.4; aL = aR = .5; }
      else if (S === 'aim' || S === 'burst') { aR = -1.5 - .3 * pw; fR = -.1; torX = .1; }
      else if (S === 'hookWind') { aR = lerp(-.3, -2.8, pw); torY = -.6 * pw; } else if (S === 'recover' && this.chainT > 0) { aR = -1.4; }
      if (def.sweep && S !== 'wind' && S !== 'strike') { aR = -.9; fR = -.5; }
      b.hips.position.y += (hipY - b.hips.position.y) * f; L(b.torso, 'x', torX); L(b.torso, 'y', torY); L(b.head, 'x', headX); L(b.armL, 'x', aL); L(b.armR, 'x', aR); L(b.armR, 'y', aRy); L(b.foreL, 'x', fL); L(b.foreR, 'x', fR);
      if (b.legL) { L(b.legL, 'x', lL); L(b.legR, 'x', lR); L(b.shinL, 'x', sL); L(b.shinR, 'x', sR); }
      if (def.fly) y = .22 + Math.sin(t * 2 + this.seed) * .1;
    } else if (b.leg0) {   // skitterers
      for (let i = 0; b['leg' + i]; i++) { const o = b['leg' + i], sx = o.position.x < 0 ? -1 : 1, p = ph + (i % 2) * PI; o.rotation.y = Math.sin(p) * .55 * m; o.rotation.z = sx * Math.max(0, Math.cos(p)) * .4 * m; }
      b.body.position.y = (def.bodyY || .26) + Math.sin(ph * 2) * .02 + (S === 'strike' ? .2 : 0); L(b.body, 'x', S === 'wind' ? -.5 * pw : S === 'aim' ? -.35 : 0);
    } else if (def.rig === 'ooze') {
      const sy = 1 + Math.sin(t * 4.2 + this.seed) * .13 + m * Math.sin(ph * 1.5) * .12; b.body.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy));
    } else if (def.rig === 'stalker') {
      b.ring.rotation.x = Math.sin(t * 1.4 + this.seed) * .12 + (S === 'aim' ? -.7 * pw : 0); b.eye.rotation.x = S === 'aim' ? -.5 * pw : .3; b.body.rotation.z = Math.sin(ph) * .08 * m;
    } else if (def.rig === 'lurker') {
      this.subY = damp(this.subY, this.sub ? -.62 : 0, 9, dt); y = this.subY; b.body.rotation.x = S === 'wind' ? -.35 * pw : S === 'strike' ? .3 : 0;
      if (this.sub && R() < dt * 4) FX.add.spawn(this.x + RS(.3), .2, this.z + RS(.3), 0, .2, 0, .5, .1, .3, .8, 1, 0, 0);
    } else {               // hovering machines and spirits
      y = def.rooted || def.roll ? 0 : Math.sin(t * 2.2 + this.seed) * .09; if (b.ring) b.ring.rotation.y += dt * (def.orbit ? 2.6 : 4 + pw * 14); b.body.rotation.x = damp(b.body.rotation.x, m * .25 + (S === 'stagger' ? -.5 : 0), 8, dt);
      if (b.eye) b.eye.scale.setScalar(1 + pw * 1.3 + (S === 'aim' ? Math.sin(t * 40) * .15 : 0));
      if (b.armL) { b.armL.rotation.x = -.4 - pw * 1.6 + Math.sin(t * 2 + this.seed) * .15; b.armR.rotation.x = -.4 - pw * 1.6 + Math.cos(t * 2 + this.seed) * .15; }
      if (def.rig === 'cinder' && R() < dt * 14) FX.add.spawn(this.x + RS(.25), R(.4, 1.6), this.z + RS(.25), RS(.2), R(.4, 1.2), RS(.2), R(.5, 1.1), R(.05, .09), 6, 2, .4, -.4, .5);
    }
    if ((S === 'aim') && def.shot && def.shot.kind !== 'lob') { const mz = this.muzzle(_v1), k = .35 + pw * 1.2 + (pw > .7 ? Math.sin(t * 60) * .5 : 0), c = def.shot.col; Arcs.line(mz.x, mz.y, mz.z, hero.x, 1, hero.z, c[0] * .12 * k, c[1] * .12 * k, c[2] * .12 * k); FX.glow(mz.x, mz.y, mz.z, .3 + pw * .5, c[0], c[1], c[2], .05); }
    if (this.chainT > 0) Arcs.line(this.x, 1.3, this.z, lerp(this.x, this.hx, .98), 1.1, lerp(this.z, this.hz, .98), 1.2, 1.2, 1.4, 2);
    if (this.elite && R() < dt * 5) { const a = deck.theme.accent; FX.add.spawn(this.x + RS(this.r), R(.2, 1.6) * this.scale, this.z + RS(this.r), 0, R(.3, .9), 0, R(.5, 1), .07, a[0] * 5, a[1] * 5, a[2] * 5, 0, .4); }
    this.root.position.set(this.x, y, this.z); this.root.rotation.y = this.yaw;
    if (this.flash > 0 || this.rig.flash > 0) { rigFlash(this.rig, this.flash); this.rig.flash = this.flash; }
  }
}
function spawnMonster(d, kind, x, z, elite) { const m = new Monster(d, kind, x, z, elite); d.monsters.push(m); return m; }
function updateMonsters(dt) {
  const d = deck, h = hero, ms = d.monsters;
  for (let i = 0; i < ms.length; i++) {
    const m = ms[i]; if (!m.alive) continue;
    const dd = dist2(m.x, m.z, h.x, h.z); m.active = dd < 40 * 40; m.root.visible = dd < 34 * 34;
    if (m.active) m.update(dt);
  }
  for (let i = ms.length - 1; i >= 0; i--) if (!ms[i].alive) { ms[i] = ms[ms.length - 1]; ms.pop(); }
}
function resolveBodies() {
  const d = deck, ms = d.monsters, h = hero, n = ms.length; let moved = false;
  for (let i = 0; i < n; i++) {
    const a = ms[i]; if (!a.alive || !a.active) continue;
    for (let j = i + 1; j < n; j++) {
      const b = ms[j]; if (!b.alive || !b.active) continue; const dx = b.x - a.x, dz = b.z - a.z, rr = a.r + b.r; if (dx > rr || dx < -rr || dz > rr || dz < -rr) continue;
      const d2 = dx * dx + dz * dz; if (d2 >= rr * rr || d2 < 1e-6) continue; const dd = Math.sqrt(d2), p = (rr - dd) / dd, wa = b.mass / (a.mass + b.mass), wb = 1 - wa;
      a.x -= dx * p * wa; a.z -= dz * p * wa; b.x += dx * p * wb; b.z += dz * p * wb;
    }
    if (a.sub || h.state === 'ride') continue;
    const dx = a.x - h.x, dz = a.z - h.z, rr = a.r + h.r, d2 = dx * dx + dz * dz;
    if (d2 < rr * rr && d2 > 1e-6) { const dd = Math.sqrt(d2), p = (rr - dd) / dd, wm = h.mass / (h.mass + a.mass), wh = 1 - wm; a.x += dx * p * wm; a.z += dz * p * wm; h.x -= dx * p * wh; h.z -= dz * p * wh; moved = true; }
  }
  const bs = d.boss;
  if (bs && bs.alive && h.state !== 'ride') { const dx = h.x - bs.x, dz = h.z - bs.z, rr = bs.r + h.r, d2 = dx * dx + dz * dz; if (d2 < rr * rr && d2 > 1e-6) { const dd = Math.sqrt(d2), p = (rr - dd) / dd; h.x += dx * p; h.z += dz * p; moved = true; } }
  if (moved) collideWorld(h, false);
}
