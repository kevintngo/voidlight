// =====================================================================================
//  BOSSES: one colossus per theme, each with its own arena fight, patterns and rig
// =====================================================================================
const ringPts = (n, r, fn) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; fn(Math.cos(a) * r, Math.sin(a) * r, a, i); } };
const BRIG = {
  core: () => rigTemplate('b_core', add => {
    add('body', null, 0, 2.7, 0, k => {
      k.sph('gHot', 0, 0, 0, .7).ring('brass', 0, 0, 0, 1.1, true, HPI, 0, 0, .09).ring('brass', 0, 0, 0, 1.1, true, 0, 0, 0, .09).ring('brass', 0, 0, 0, 1.1, true, 0, HPI, 0, .09);
      ringPts(6, 1.32, (x, z, a, i) => k.box('iron', x, i % 2 ? .5 : -.5, z, .75, .9, .1, 0, -a + HPI, 0)); ringPts(4, .8, (x, z) => k.beam('rubber', x, -.9, z, x * 1.4, -2.3, z * 1.4, .05, 5).sph('gWarm', x * 1.4, -2.34, z * 1.4, .08));
    });
    add('ring1', 'body', 0, 0, 0, k => { k.ring('steel', 0, 0, 0, 1.75, true, HPI, 0, 0, .08); ringPts(4, 1.75, (x, z) => k.boxB('iron', x, -.2, z, .22, .5, .22).sph('gWarm', x, .42, z, .1)); });
    add('ring2', 'body', 0, 0, 0, k => { k.ring('brass', 0, 0, 0, 2.15, false, HPI, 0, 0, .05); ringPts(6, 2.15, (x, z) => k.sph('gWarm', x, 0, z, .09)); });
  }),
  thornroot: () => rigTemplate('b_thorn', add => {
    add('body', null, 0, 0, 0, k => { k.tint(.45, .6, .4).sph('leaf', 0, .5, 0, 1.5, .9, 1.5).tint(1); ringPts(9, 1.2, (x, z, a, i) => k.tint(.5, .45, .35).beam('leaf', x, .4, z, x * 2.4, .05, z * 2.4, .16, 5, .3).tint(1)); ringPts(5, .9, (x, z) => k.sph('gGreen', x, 1.1, z, .1)); });
    add('ring1', 'body', 0, 1.1, 0, k => { k.cyl('leaf', 0, 0, 0, .46, 1.9, 8, 0, 0, .75); ringPts(6, .42, (x, z, a, i) => k.geo(G.cone4, 'bone', x, .3 + i * .25, z, .05, .3, .05, Math.sin(a) * 1.4, 0, -Math.cos(a) * 1.4)); });
    add('head', 'ring1', 0, 1.9, 0, k => { ringPts(9, .3, (x, z, a) => k.tint(1.7, .35, 1.1).geo(G.cone4, 'leaf', x, .1, z, .5, 1.5, .1, Math.sin(a) * 1.05, 0, -Math.cos(a) * 1.05).tint(1)); k.sph('gGreen', 0, .3, 0, .5); ringPts(8, .42, (x, z) => k.geo(G.cone4, 'bone', x, .4, z, .05, .32, .05)); });
    for (const [s, sx] of [['L', -1], ['R', 1]]) add('arm' + s, 'body', sx * 1.1, 1.3, 0, k => { k.tint(.5, .7, .45).beam('leaf', 0, 0, 0, sx * .9, 1, .3, .16, 5).beam('leaf', sx * .9, 1, .3, sx * 1.5, .3, 1.5, .12, 5).tint(1).sph('resin', sx * 1.5, .3, 1.6, .3).geo(G.cone4, 'bone', sx * 1.5, .3, 1.85, .08, .4, .08, HPI); });
  }),
  firstsleeper: () => bipedRig('b_sleeper', { bulk: 1.5, cloth: 'cloth', tint: [.45, .58, .72], armor: 'ice', limb: 'ice', limbTint: [.8, .92, 1], fist: 'ice', claws: true,
    head: (k) => { skull('gCold')(k); ringPts(7, .12, (x, z, a) => k.geo(G.tet, 'ice', x, .28, z, .05, .2, .05, .2, a, 0)); }, torso: (k) => { for (let i = 0; i < 6; i++) k.geo(G.tet, 'ice', -.3 + i * .12, .56, -.16, .1, .26 + (i % 3) * .14, .1, -.4, i * 1.3, 0); k.cyl('steel', -.16, .1, -.24, .07, .5, 6).cyl('steel', .16, .1, -.24, .07, .5, 6).box('gCold', 0, .3, .2, .16, .16, .02); },
    weapon: (k) => { k.cyl('steel', 0, -.34, -.2, .035, 1.5, 5, HPI).geo(G.dod, 'ice', 0, -.34, 1.3, .26, .3, .34).geo(G.tet, 'ice', 0, -.2, 1.5, .14, .3, .14).geo(G.tet, 'ice', .1, -.4, 1.2, .12, .26, .12, 2); } }),
  regent: () => bipedRig('b_regent', { bulk: 1.3, cloth: 'brass', armor: 'brass', limb: 'steel', fist: 'brass',
    head: (k) => { k.sph('brass', 0, .13, 0, .16, .18, .17).box('gRed', 0, .14, .15, .16, .028, .02); ringPts(7, .14, (x, z) => k.geo(G.cone4, 'brass', x, .26, z, .025, .2, .025)); k.sph('gRed', 0, .34, 0, .04); },
    torso: (k) => { k.tint(.55, .06, .1).box('cloth', 0, -.1, -.2, .62, 1.3, .03, .1).tint(1).box('relief', 0, .32, .17, .26, .26, .02).sph('brass', -.3, .5, 0, .16, .1, .16).sph('brass', .3, .5, 0, .16, .1, .16); },
    weapon: (k) => { k.cyl('brass', 0, -.34, -.5, .03, 1.9, 6, HPI).sph('gRed', 0, -.34, 1.5, .13).ring('brass', 0, -.34, 1.5, .2, true, 0, 0, 0, .03).ring('brass', 0, -.34, 1.5, .2, true, 0, HPI, 0, .03); } }),
  talon: () => rigTemplate('b_talon', add => {
    add('body', null, 0, 2.3, 0, k => {
      k.cyl('steel', 0, 0, -1.2, .6, 2.6, 10, HPI, 0, .7).geo(G.cone8, 'steel', 0, 0, 1.4, .42, 1, .42, HPI).geo(G.hemi, 'glass', 0, .25, .5, .36, .36, .7).sph('gCyan', 0, .1, 1.1, .16);
      k.box('steel', 1.2, .1, -.3, 1.7, .1, 1.3, 0, -.3, .3).box('steel', -1.2, .1, -.3, 1.7, .1, 1.3, 0, .3, -.3).box('hazard', 1.6, .26, -.5, .5, .1, .5, 0, -.3, .3).box('hazard', -1.6, .26, -.5, .5, .1, .5, 0, .3, -.3);
      k.cyl('iron', .45, -.45, 0, .12, 1.3, 6, HPI).cyl('iron', -.45, -.45, 0, .12, 1.3, 6, HPI).sph('gCyan', .45, -.45, 1.32, .08).sph('gCyan', -.45, -.45, 1.32, .08).cyl('iron', 0, 0, -1.5, .4, .5, 8, HPI);
    });
    add('ring1', 'body', 0, .62, -.4, k => { k.cyl('iron', 0, 0, 0, .1, .3, 6).geo(G.bowl, 'steel', 0, .3, 0, .5, .4, .5, .7).sph('gCyan', 0, .5, .2, .06); });
    for (let i = 0; i < 4; i++) { const sx = i < 2 ? -1 : 1, sz = i % 2 ? -1 : 1; add('leg' + i, 'body', sx * .6, -.2, sz * .7, k => { k.beam('iron', 0, 0, 0, sx * 1.1, .7, sz * .3, .13, 6).beam('steel', sx * 1.1, .7, sz * .3, sx * 1.6, -2.1, sz * .5, .1, 6).sph('brass', sx * 1.1, .7, sz * .3, .18).boxB('iron', sx * 1.6, -2.12, sz * .5, .5, .12, .6); }); }
  }),
  empress: () => rigTemplate('b_empress', add => {
    add('body', null, 0, 1.4, 0, k => {
      k.tint(.9, .75, 1).sph('resin', 0, 0, .2, 1, .7, 1.2).sph('resin', 0, .3, -1.7, 1.4, 1.25, 1.8).sph('resin', 0, .1, 1.5, .6, .5, .7).tint(1);
      for (const sx of [-1, 1]) { k.geo(G.cone4, 'bone', sx * .25, 0, 2.2, .08, .7, .08, HPI, 0, sx * -.4); for (let i = 0; i < 3; i++) k.sph('gViolet', sx * (.2 + i * .12), .35 - i * .08, 1.95 - i * .1, .06); }
      ringPts(7, 1.1, (x, z, a, i) => k.sph('gViolet', x * .9, .9 + Math.sin(i * 2) * .3, -1.7 + z, .16));
    });
    for (let i = 0; i < 6; i++) { const sx = i < 3 ? -1 : 1, zz = (i % 3 - 1) * .8; add('leg' + i, 'body', sx * .8, 0, zz + .2, k => { k.beam('bone', 0, 0, 0, sx * 1.3, .9, 0, .1, 5).beam('bone', sx * 1.3, .9, 0, sx * 2.2, -1.4, 0, .07, 5, .3); }); }
    for (const [s, sx] of [['L', -1], ['R', 1]]) add('arm' + s, 'body', sx * .6, .4, 1.3, k => { k.beam('bone', 0, 0, 0, sx * .5, 1.1, .3, .1, 5).bar('bone', sx * .5, 1.1, .3, sx * .7, .1, 1.7, .06, .26).sph('resin', sx * .5, 1.1, .3, .16); });
  }),
  archivist: () => rigTemplate('b_archive', add => {
    add('body', null, 0, 2.6, 0, k => { k.geo(G.dod, 'crystal', 0, 0, 0, 1.15, 1.3, 1.15).sph('gCyan', 0, 0, .95, .26, .26, .08); ringPts(5, .9, (x, z) => k.geo(G.oct, 'gCyan', x, .7, z, .09, .16, .09).geo(G.oct, 'gCyan', -x, -.7, -z, .09, .16, .09)); k.geo(G.oct, 'gCyan', 0, 1.5, 0, .1, .22, .1).geo(G.oct, 'gCyan', 0, -1.5, 0, .1, .22, .1); });
    add('ring1', 'body', 0, 0, 0, k => { ringPts(6, 2, (x, z, a) => { k.box('crystal', x, 0, z, .12, 1.1, .7, 0, -a, 0).box('gCyan', x * 1.03, 0, z * 1.03, .01, 1.1, .04, 0, -a, 0); }); });
    add('ring2', 'body', 0, 0, 0, k => { k.tint(.7, 3, 3.6); ringPts(8, 2.7, (x, z, a, i) => k.geo(G['glyph' + (i * 3 % 16)], 'glyph', x, 0, z, .7, .7, 1, 0, -a + HPI, 0)); k.tint(1); });
  }),
  forgemaster: () => bipedRig('b_forge', { bulk: 1.8, cloth: 'rust', armor: 'rust', limb: 'stone', limbTint: [.5, .42, .38], fist: 'stone',
    head: (k) => { k.box('rust', 0, .1, 0, .28, .24, .28).box('gWarm', 0, .1, .145, .2, .06, .02).cyl('iron', 0, .22, 0, .16, .1, 6); },
    torso: (k) => { k.box('gWarm', 0, .2, .3, .3, .2, .02).box('iron', 0, .2, .31, .34, .03, .02).box('iron', 0, .13, .31, .34, .03, .02).cyl('iron', -.3, .5, -.22, .1, .6, 6).cyl('iron', .3, .5, -.22, .1, .46, 6).cyl('iron', 0, .5, -.28, .08, .7, 6).box('gWarm', -.34, .4, .3, .03, .22, .02); },
    weapon: (k) => { k.cyl('iron', 0, -.36, -.3, .04, 1.7, 6, HPI).box('iron', 0, -.36, 1.4, .5, .5, .6).box('gWarm', 0, -.36, 1.71, .34, .34, .02).box('brass', 0, -.36, 1.1, .1, .1, .1); } }),
  leviathan: () => rigTemplate('b_levi', add => {
    add('body', null, 0, 0, 0, k => { k.tint(.3, .62, .68).ring('ooze', 0, .3, 0, 1.7, true, HPI, 0, 0, .5).ring('ooze', .3, .7, .2, 1.2, true, HPI + .15, 0, 0, .45).tint(1); });
    add('ring1', 'body', 0, .5, 0, k => { k.tint(.3, .62, .68).cyl('ooze', 0, 0, 0, .62, 1.7, 8, 0, 0, .88).tint(1); for (let i = 0; i < 4; i++) k.geo(G.cone4, 'ooze', 0, .3 + i * .4, -.6, .05, .4, .3, -.5); });
    add('ring2', 'ring1', 0, 1.6, 0, k => { k.tint(.3, .62, .68).cyl('ooze', 0, 0, 0, .54, 1.5, 8, 0, 0, .85).tint(1); for (let i = 0; i < 3; i++) k.geo(G.cone4, 'ooze', 0, .3 + i * .4, -.52, .05, .36, .26, -.5); });
    add('head', 'ring2', 0, 1.4, 0, k => { k.tint(.28, .58, .66).sph('ooze', 0, .2, .5, .7, .5, 1.15).tint(1).box('bone', 0, -.15, .8, .9, .08, 1.1); for (const sx of [-1, 1]) { k.sph('gCyan', sx * .5, .4, 1, .1).sph('gCyan', sx * .58, .34, .6, .07).geo(G.cone4, 'ooze', sx * .7, .3, -.2, .06, .7, .4, 0, 0, sx * -1.2); } ringPts(10, .4, (x, z) => k.geo(G.cone4, 'bone', x * 1.05, -.12, .8 + z * 1.2, .04, .26, .04, PI)); });
  }),
  seraph: () => rigTemplate('b_seraph', add => {
    add('body', null, 0, 2.9, 0, k => { k.sph('gCold', 0, 0, 0, .5).ring('gWhite', 0, 1.5, 0, .7, false, HPI, 0, 0, .03); k.tint(.9, .88, .8).sph('bone', 0, .1, .5, .3, .4, .12).tint(1).sph('gCold', -.11, .18, .6, .04).sph('gCold', .11, .18, .6, .04); });
    add('ring1', 'body', 0, 0, 0, k => { k.ring('brass', 0, 0, 0, 1, true, HPI, 0, 0, .07); ringPts(4, 1, (x, z) => k.geo(G.oct, 'gCold', x, 0, z, .07, .12, .07)); });
    add('ring2', 'body', 0, 0, 0, k => { k.ring('brass', 0, 0, 0, 1.3, true, 0, 0, 0, .07); });
    add('ring3', 'body', 0, 0, 0, k => { k.ring('brass', 0, 0, 0, 1.6, true, 0, HPI, 0, .07); });
    for (const [s, sx] of [['L', -1], ['R', 1]]) add('arm' + s, 'body', sx * .7, .3, -.3, k => { for (let i = 0; i < 4; i++) k.box('steel', sx * (1.4 + i * .1), .9 - i * .7, -.1 * i, 2.6 - i * .3, .5, .03, 0, 0, sx * (.6 - i * .32)).box('brass', sx * .3, .5 - i * .35, 0, .5, .08, .06, 0, 0, sx * (.6 - i * .32)); });
  }),
  vex: () => bipedRig('b_vex', { bulk: 1.5, cloth: 'cloth', tint: [.14, .15, .2], armor: 'steel', limb: 'steel', fist: 'steel',
    head: (k) => { k.sph('steel', 0, .14, 0, .17, .2, .18).box('gRed', 0, .14, .165, .1, .1, .02).box('steel', 0, .36, 0, .05, .18, .34).box('steel', -.17, .1, 0, .04, .2, .2).box('steel', .17, .1, 0, .04, .2, .2); },
    torso: (k) => { k.box('hazard', 0, .1, .24, .34, .5, .02).tint(.12, .12, .16).box('cloth', 0, -.1, -.22, .6, 1.2, .03, .1).tint(1); },
    weapon: (k) => { let y = -.38; for (let i = 0; i < 6; i++) { k.geo(G.torusFat, 'steel', 0, y, 0, .05, .07, .5, 0, (i % 2) * HPI); y -= .12; } k.sph('iron', 0, y - .22, 0, .28); ringPts(6, .28, (x, z) => k.geo(G.cone4, 'steel', x, y - .22, z, .06, .22, .06, z * 5.6, 0, -x * 5.6)); k.geo(G.cone4, 'steel', 0, y - .5, 0, .06, .22, .06, PI); },
    offhand: (k) => { k.box('steel', 0, -.3, .16, .9, 1.4, .08).box('hazard', 0, -.3, .21, .7, .3, .02).box('relief', 0, .05, .21, .3, .3, .02).box('brass', 0, -.3, .2, .92, .06, .04); } }),
  maw: () => rigTemplate('b_maw', add => {
    add('body', null, 0, 2.5, 0, k => { k.sph('black', 0, 0, 0, 1.05).ring('gViolet', 0, 0, 0, 1.12, false, HPI, 0, 0, .04).ring('gViolet', 0, 0, 0, 1.12, false, .5, 0, 0, .03).sph('gViolet', 0, .05, 1.02, .34, .1, .06); });
    add('ring1', 'body', 0, 0, 0, k => { k.ring('gViolet', 0, 0, 0, 1.55, false, HPI, 0, 0, .03); ringPts(12, 1.9, (x, z, a, i) => k.tint(.6 + (i % 3) * .15).box(i % 2 ? 'rust' : 'iron', x, (i % 3 - 1) * .12, z, .34 + (i % 4) * .08, .08, .26, i, a, i * .7).tint(1)); });
    add('ring2', 'body', 0, 0, 0, k => { ringPts(7, 2.4, (x, z, a, i) => k.geo(G.tet, 'gViolet', x, 0, z, .1, .2, .1, i, a, 0)); });
    for (const [s, sx] of [['L', -1], ['R', 1]]) add('arm' + s, 'body', sx * .8, -.4, 0, k => { k.beam('black', 0, 0, 0, sx * .7, -.9, .3, .14, 6, .7).beam('black', sx * .7, -.9, .3, sx * .9, -2, .9, .1, 6, .5).sph('gViolet', sx * .9, -2.05, .95, .09); k.beam('black', 0, 0, -.3, sx * .5, -1.1, -.8, .12, 6, .6).beam('black', sx * .5, -1.1, -.8, sx * .3, -2.1, -1.3, .08, 6, .5).sph('gViolet', sx * .3, -2.15, -1.33, .07); });
  })
};
function animHover(B, b, dt, t, y0) {
  b.body.position.y = y0 + Math.sin(t * 1.4) * .18 + B.hop - (B.state === 'dying' ? B.st * .35 : 0) - (B.state === 'dormant' ? .8 : 0);
  if (b.ring1) b.ring1.rotation.y += dt * (.8 + B.windup * 4.5 + (B.rage ? .7 : 0)); if (b.ring2) { b.ring2.rotation.y -= dt * (.5 + B.windup * 3); b.ring2.rotation.x = .35 + Math.sin(t * .7) * .12; }
  if (b.ring3) { b.ring3.rotation.x += dt * (.6 + B.windup * 3); b.ring1.rotation.z = Math.sin(t * .5) * .3; }
  b.body.rotation.x = damp(b.body.rotation.x, B.charging ? .5 : B.windup * -.15, 6, dt);
  if (b.armL) { const fl = Math.sin(t * 2.2) * .12 + B.windup * .5; b.armL.rotation.z = -fl; b.armR.rotation.z = fl; b.armL.rotation.x = b.armR.rotation.x = B.windup * -.4; }
}
function animBossBiped(B, b, dt, t) {
  const f = 1 - Math.exp(-14 * dt), m = B.moveAmt, s1 = Math.sin(B.ph), c1 = Math.cos(B.ph), w = B.windup, P = B.pat, S = B.state, L = (o, key, v) => { o.rotation[key] += (v - o.rotation[key]) * f; };
  let aL = -.2 + s1 * .3 * m, aR = -.2 - s1 * .3 * m, aRy = 0, torX = .15, torY = 0, lL = -s1 * .45 * m, lR = s1 * .45 * m, sL = Math.max(0, c1) * .7 * m, sR = Math.max(0, -c1) * .7 * m, hipY = .9 + Math.abs(c1) * .04 * m, fR = -.35;
  if (S === 'attack') {
    if (P === 'slam') { if (B.pt < 1.05) { aL = aR = lerp(-.3, -3, w); torX = lerp(.15, -.3, w); } else { aL = aR = -.7; torX = .65; } }
    else if (P === 'sweep') { torY = B.sweepP; aR = -1.5; aRy = B.sweepP * .4; fR = -.1; }
    else if (P === 'charge') { torX = .55; aL = aR = .7; }
    else { aR = -1.6 - .9 * w; aL = -1.3 * w; torX = -.12 * w; fR = -.1; }
  } else if (S === 'intro') { const p = sat(B.st / 1.2); aL = aR = -2.7 * p; torX = -.3 * p; } else if (S === 'dying') { torX = .4 + B.st * .35; aL = aR = .6; hipY -= B.st * .16; } else if (S === 'dormant') { torX = .55; aL = aR = .1; hipY = .82; }
  b.hips.position.y += (hipY + B.hop / B.scale - b.hips.position.y) * f; L(b.torso, 'x', torX); L(b.torso, 'y', torY); L(b.armL, 'x', aL); L(b.armR, 'x', aR); L(b.armR, 'y', aRy); L(b.foreR, 'x', fR);
  if (b.legL) { L(b.legL, 'x', lL); L(b.legR, 'x', lR); L(b.shinL, 'x', sL); L(b.shinR, 'x', sR); }
}
function animLegs(B, b, n, dt) { for (let i = 0; i < n; i++) { const o = b['leg' + i], sx = i < n / 2 ? -1 : 1, p = B.ph + (i % 2) * PI; o.rotation.y = Math.sin(p) * .4 * B.moveAmt; o.rotation.z = sx * Math.max(0, Math.cos(p)) * .28 * B.moveAmt; } }
const BOSSES = {
  core: { name: 'THE UNSHIELDED CORE', sub: 'A FUSION HEART THAT WILL NOT DIE', rig: 'core', scale: 1, r: 1.5, hp: 44, sp: 1.1, fly: true, col: [8, 2.8, .5], pats: ['nova', 'spiral', 'rain', 'summon', 'beam'], adds: 'cinder', gib: 'scrap', anim: (B, b, dt, t) => { animHover(B, b, dt, t, 2.7); if (R() < dt * 30) FX.add.spawn(B.x + RS(1), R(1.5, 3.8), B.z + RS(1), RS(.5), R(.5, 2), RS(.5), R(.6, 1.2), R(.06, .12), 7, 2.4, .5, -.5, .5); } },
  thornroot: { name: 'MOTHER THORNROOT', sub: 'THE GARDEN GREW A HUNGER', rig: 'thornroot', scale: 1.15, r: 1.6, hp: 48, sp: 0, col: [1.2, 6, 1.6], pats: ['fan', 'rain', 'sweep', 'summon', 'nova'], adds: 'scuttler', gib: 'gib', gcol: [.5, 1.5, .5],
    anim: (B, b, dt, t) => { b.ring1.rotation.x = Math.sin(t * .9) * .14 + B.windup * -.4 + (B.pat === 'sweep' && B.state === 'attack' ? .5 : 0); b.ring1.rotation.z = Math.cos(t * .7) * .12; b.head.rotation.x = .9 + Math.sin(t * 1.3) * .1 - B.windup * .6; b.armL.rotation.y = Math.sin(t * 1.1) * .3 - B.sweepP * .8; b.armR.rotation.y = Math.cos(t * 1.2) * .3 - B.sweepP * .8; b.armL.rotation.x = b.armR.rotation.x = -B.windup * .7; } },
  firstsleeper: { name: 'THE FIRST SLEEPER', sub: 'FROZEN BEFORE THE EMPIRE HAD A NAME', rig: 'firstsleeper', scale: 2.3, r: 1.3, hp: 46, sp: 2, col: [1.4, 3.4, 8], pats: ['slam', 'charge', 'fan', 'nova', 'sweep'], gib: 'shard', chill: true, anim: animBossBiped },
  regent: { name: 'THE HOLLOW REGENT', sub: 'STILL HOLDING COURT', rig: 'regent', scale: 2.25, r: 1.25, hp: 46, sp: 2.2, col: [8, .7, .5], pats: ['sweep', 'fan', 'charge', 'summon', 'rain'], adds: 'husk', gib: 'scrap', anim: animBossBiped },
  talon: { name: 'WRECK-WARDEN TALON', sub: 'BUILT FROM WHAT THE BAY LEFT BEHIND', rig: 'talon', scale: 1.1, r: 1.7, hp: 50, sp: 2.4, col: [.6, 5, 7.5], pats: ['charge', 'spiral', 'rain', 'slam', 'fan'], gib: 'scrap',
    anim: (B, b, dt, t) => { b.body.position.y = 2.3 + Math.sin(B.ph * 2) * .06 + B.hop - (B.state === 'dormant' ? .9 : 0) - (B.state === 'dying' ? Math.min(1.2, B.st * .5) : 0); animLegs(B, b, 4, dt); b.ring1.rotation.y += dt * (1.5 + B.windup * 6); b.body.rotation.x = damp(b.body.rotation.x, B.charging ? .25 : -B.windup * .15, 6, dt); } },
  empress: { name: 'THE BROOD EMPRESS', sub: 'MOTHER OF THE HIVE DECK', rig: 'empress', scale: 1, r: 1.7, hp: 50, sp: 1.6, col: [3, 6, .8], pats: ['fan', 'summon', 'slam', 'rain', 'sweep'], adds: 'scuttler', gib: 'gib', gcol: [1.2, .5, 1.6],
    anim: (B, b, dt, t) => { b.body.position.y = 1.4 + Math.sin(t * 2) * .05 + B.hop - (B.state === 'dormant' ? .6 : 0) - (B.state === 'dying' ? Math.min(.9, B.st * .4) : 0); animLegs(B, b, 6, dt); b.armL.rotation.x = b.armR.rotation.x = -B.windup * 1.2 + Math.sin(t * 1.5) * .1 + (B.pat === 'sweep' ? B.sweepP * .5 : 0); b.armL.rotation.y = -B.sweepP * .6; b.armR.rotation.y = -B.sweepP * .6; } },
  archivist: { name: 'ARCHIVIST PRIME', sub: 'IT REMEMBERS EVERY ORDER. IT OBEYS NONE.', rig: 'archivist', scale: 1, r: 1.5, hp: 44, sp: 1.2, fly: true, col: [.6, 5.5, 8], pats: ['beam', 'spiral', 'nova', 'fan', 'rain'], gib: 'shard', anim: (B, b, dt, t) => { animHover(B, b, dt, t, 2.6); b.body.rotation.y += dt * .25; } },
  forgemaster: { name: 'FORGEMASTER SLAG', sub: 'THE LAST SHIFT NEVER ENDED', rig: 'forgemaster', scale: 2.2, r: 1.5, hp: 52, sp: 1.7, col: [9, 3, .5], pats: ['slam', 'rain', 'charge', 'sweep', 'fan'], gib: 'chunk', gcol: [.6, .35, .25], anim: animBossBiped },
  leviathan: { name: 'THE DROWNED LEVIATHAN', sub: 'THE BALLAST WAS NEVER EMPTY', rig: 'leviathan', scale: 1.1, r: 1.6, hp: 48, sp: 0, col: [.8, 5, 6.5], pats: ['sweep', 'fan', 'rain', 'nova', 'beam'], gib: 'gib', gcol: [.3, 1.2, 1.3],
    anim: (B, b, dt, t) => { const sl = B.pat === 'sweep' && B.state === 'attack'; b.ring1.rotation.x = damp(b.ring1.rotation.x, .25 + Math.sin(t * .8) * .12 + (sl ? .55 : 0) - B.windup * .35, 8, dt); b.ring1.rotation.z = Math.cos(t * .6) * .15 + B.sweepP * .5; b.ring2.rotation.x = damp(b.ring2.rotation.x, .3 + Math.sin(t * 1.1 + 1) * .15 + (sl ? .5 : 0) - B.windup * .4, 8, dt); b.head.rotation.x = damp(b.head.rotation.x, .2 + B.windup * -.5, 8, dt); b.body.position.y = B.state === 'dormant' ? -2.6 : damp(b.body.position.y, B.state === 'dying' ? -B.st * 1.2 : 0, 3, dt); } },
  seraph: { name: 'THE ORRERY SERAPH', sub: 'IT KEPT THE STARS TURNING', rig: 'seraph', scale: 1, r: 1.4, hp: 44, sp: 1.4, fly: true, col: [2.4, 3.6, 9], pats: ['beam', 'spiral', 'nova', 'summon', 'rain'], adds: 'acolyte', gib: 'scrap', anim: (B, b, dt, t) => animHover(B, b, dt, t, 2.9) },
  vex: { name: 'HIGH WARDEN VEX', sub: 'NO ONE LEAVES THE BRIG', rig: 'vex', scale: 2.2, r: 1.3, hp: 50, sp: 2.1, col: [8, .9, .4], pats: ['charge', 'sweep', 'fan', 'slam', 'summon'], adds: 'husk', gib: 'scrap', anim: animBossBiped },
  maw: { name: 'THE VOID MAW', sub: 'WHAT TORE THE HULL IS STILL HERE', rig: 'maw', scale: 1, r: 1.5, hp: 46, sp: 1.3, fly: true, col: [5, 1.4, 9], pats: ['nova', 'beam', 'rain', 'spiral', 'summon'], adds: 'drifter', gib: 'chunk', gcol: [.5, .4, .7], anim: (B, b, dt, t) => { animHover(B, b, dt, t, 2.5); if (R() < dt * 26) { const a = R(TAU), rr = R(2, 3.6); FX.add.spawn(B.x + Math.cos(a) * rr, R(.6, 4), B.z + Math.sin(a) * rr, -Math.cos(a) * 2, 0, -Math.sin(a) * 2, .7, .08, 4, 1.2, 7, 0, .2); } } }
};
class Boss {
  constructor(d, spec) {
    const def = BOSSES[spec.kind]; this.def = def; this.kind = spec.kind; this.x = this.homeX = spec.x; this.z = this.homeZ = spec.z; this.y = 0; this.yaw = PI * .25; this.r = def.r; this.scale = def.scale;
    this.maxHp = this.hp = Math.round(def.hp * (1 + d.depth * .13)); this.alive = true; this.state = 'dormant'; this.st = 0; this.pat = ''; this.pt = 0; this.pv = null; this.patI = 0; this.order = rnd.shuffle(def.pats.slice());
    this.flash = 0; this.windup = 0; this.hop = 0; this.charging = false; this.rage = false; this.sweepP = 0; this.moveAmt = 0; this.ph = 0; this.vx = 0; this.vz = 0; this.idleT = 1; this.mass = 99; this.arenaR = 9.2; this.elite = true; this.seen = false;
    this.rig = rigInstance(BRIG[def.rig](), true); this.root = this.rig.root; this.root.scale.setScalar(def.scale); this.root.position.set(this.x, 0, this.z); this.root.rotation.y = this.yaw; d.group.add(this.root);
    const b = this.rig.b; if (b.torso) for (const n of ['armL', 'armR', 'torso', 'head']) if (b[n]) b[n].rotation.order = 'YXZ';
  }
  get untouchable() { return this.state === 'intro' || this.state === 'dying' || this.state === 'dormant'; }
  dispose() { rigDispose(this.rig); }
  awaken() {
    if (this.state !== 'dormant') return; this.state = 'intro'; this.st = 0; SFX.play('roar', this.x, this.z, 1.2, .6); FX.shake(.5); onBossAwake(this);
    FX.burst(this.x, 2, this.z, 40, this.def.col[0], this.def.col[1], this.def.col[2], 7, 1, .2); Lights.flash(this.x, 3, this.z, this.def.col[0] / 8, this.def.col[1] / 8, this.def.col[2] / 8, 80, .6, 18);
  }
  calm() { if (!this.alive || this.state === 'dying') return; this.state = 'dormant'; this.st = 0; this.windup = 0; this.hop = 0; this.charging = false; this.sweepP = 0; this.pv = null; }
  faceHero(dt, k = 5) { this.yaw = angDamp(this.yaw, Math.atan2(hero.x - this.x, hero.z - this.z), k, dt); }
  hdist() { return Math.hypot(hero.x - this.x, hero.z - this.z); }
  clampArena() { const dx = this.x - this.homeX, dz = this.z - this.homeZ, l = Math.hypot(dx, dz), m = this.arenaR - this.r; if (l > m) { this.x = this.homeX + dx / l * m; this.z = this.homeZ + dz / l * m; return true; } return false; }
  bolt(a, speed, y = 1.4, opt) { const c = this.def.col; spawnBolt(deck, this.x + Math.sin(a) * (this.r + .2), y, this.z + Math.cos(a) * (this.r + .2), Math.sin(a) * speed, Math.cos(a) * speed, Object.assign({ owner: this, col: c, big: true }, opt || {})); }
  impact(x, z, rad, dmg, big) {
    const c = this.def.col; FX.shake(big ? .65 : .3); FX.puff(x, .2, z, big ? 18 : 8, .2, 6, 1.1, .8); FX.spark(x, .3, z, big ? 40 : 16, c[0], c[1], c[2], 10, .7, .13); Lights.flash(x, 1, z, c[0] / 8, c[1] / 8, c[2] / 8, big ? 70 : 30, .25, 12);
    SFX.play('slam', x, z, big ? 1.1 : .6, big ? .8 : 1.2); FX.burn(x, z, rad * .9); if (dist2(hero.x, hero.z, x, z) < (rad + hero.r) * (rad + hero.r)) hero.hurt(dmg, x, z, this.def.chill ? { chill: true } : null);
  }
  // ---- attack patterns: each returns true when finished
  p_slam(dt, t, v) {
    const h = hero, R0 = 3.9, c = this.def.col;
    if (!v.init) { v.init = true; v.sx = this.x; v.sz = this.z; v.tx = this.def.sp > 0 ? h.x : this.x; v.tz = this.def.sp > 0 ? h.z : this.z; const dx = v.tx - this.homeX, dz = v.tz - this.homeZ, l = Math.hypot(dx, dz), m = this.arenaR - this.r; if (l > m) { v.tx = this.homeX + dx / l * m; v.tz = this.homeZ + dz / l * m; }
      Tele.circle(v.tx, v.tz, R0, 1.05, c[0] * .6, c[1] * .6, c[2] * .6); Dangers.circle(v.tx, v.tz, R0, 1.05, .2, this); SFX.play('charge', this.x, this.z, .8, .6); }
    if (t < 1.05) { const p = t / 1.05, e = p * p * (3 - 2 * p); this.x = lerp(v.sx, v.tx, e); this.z = lerp(v.sz, v.tz, e); this.hop = Math.sin(p * PI) * (this.def.sp > 0 ? 2.4 : .6); this.windup = p; this.faceHero(dt, 3); return false; }
    if (!v.hit) { v.hit = true; this.hop = 0; this.windup = 0; this.impact(v.tx, v.tz, R0, 2, true); if (this.rage) { Tele.ring(this.x, this.z, 10, 1.1, c[0] * .7, c[1] * .7, c[2] * .7); Dangers.ring(this.x, this.z, 9, 10, .7, 0, this); v.ringT = 0; } }
    if (v.ringT !== undefined) { v.ringT += dt; const rr = v.ringT * 9; if (rr < 10 && Math.abs(Math.hypot(h.x - v.tx, h.z - v.tz) - rr) < .65) h.hurt(1, v.tx, v.tz); }
    return t > 1.05 + (this.rage ? 1.3 : .95);
  }
  p_fan(dt, t, v) {
    const n = this.rage ? 4 : 3; if (v.k === undefined) { v.k = 0; v.next = .6; SFX.play('charge', this.x, this.z, .7, .9); } this.faceHero(dt, 6); this.windup = sat((v.next - t) < .3 ? 1 - (v.next - t) / .3 : .3);
    if (t >= v.next && v.k < n) { v.k++; v.next += .58; const cnt = this.rage ? 9 : 7; for (let i = 0; i < cnt; i++) this.bolt(this.yaw + (i / (cnt - 1) - .5) * 1.9 + (v.k % 2 ? 0 : .13), 5.6); SFX.play('bolt', this.x, this.z, .8, .7); }
    if (v.k >= n) this.windup = 0; return v.k >= n && t > v.next;
  }
  p_spiral(dt, t, v) {
    if (v.a === undefined) { v.a = this.yaw; v.acc = 0; v.dir = rnd.sign(); } const arms = this.rage ? 3 : 2; this.windup = t < 3.3 ? .7 : 0; v.acc += dt;
    while (v.acc > .09 && t < 3.3) { v.acc -= .09; v.a += .38 * v.dir; for (let i = 0; i < arms; i++) this.bolt(v.a + i * TAU / arms, 4.7); if ((v.n = (v.n | 0) + 1) % 3 === 0) SFX.play('bolt', this.x, this.z, .35, 1.3); }
    return t > 3.9;
  }
  p_charge(dt, t, v) {
    const h = hero, c = this.def.col;
    if (!v.init) { v.init = true; this.yaw = Math.atan2(h.x - this.x, h.z - this.z); v.dx = Math.sin(this.yaw); v.dz = Math.cos(this.yaw); v.go = 0;
      Tele.strip(this.x, this.z, this.x + v.dx * 17, this.z + v.dz * 17, this.r * 2 + .5, .9, c[0] * .6, c[1] * .6, c[2] * .6); Dangers.strip(this.x, this.z, this.x + v.dx * 17, this.z + v.dz * 17, this.r * 2 + .9, .9, .85, this); SFX.play('charge', this.x, this.z, .9, .5); }
    if (t < .9) { this.windup = t / .9; return false; }
    if (!v.done) {
      this.windup = 0; this.charging = true; const stp = 21 * dt; this.x += v.dx * stp; this.z += v.dz * stp; v.go += stp; const wall = collideWorld(this, true) || this.clampArena();
      FX.sparkDir(this.x, .2, this.z, -v.dx, -v.dz, 3, c[0], c[1], c[2], 6); if (this.hdist() < this.r + h.r + .25) h.hurt(2, this.x - v.dx, this.z - v.dz);
      if (wall || v.go > 16) { v.done = t; this.charging = false; if (wall) { FX.shake(.5); SFX.play('slam', this.x, this.z, .9); FX.spark(this.x + v.dx * this.r, 1, this.z + v.dz * this.r, 30, 7, 5, 2, 9, .6); } }
      return false;
    }
    return t > v.done + (this.rage ? .8 : 1.2);
  }
  p_summon(dt, t, v) {
    this.windup = sat(t / .7);
    if (!v.done && t > .7) { v.done = true; this.windup = 0; const n = this.rage ? 4 : 3, kind = this.def.adds || 'husk'; let live = 0; for (const m of deck.monsters) if (m.alive && dist2(m.x, m.z, this.homeX, this.homeZ) < 14 * 14) live++;
      SFX.play('roar', this.x, this.z, .8, 1.1);
      for (let i = 0; i < n && live + i < 7; i++) { const a = this.yaw + (i / n) * TAU + .6, x = this.x + Math.cos(a) * (this.r + 2.2), z = this.z + Math.sin(a) * (this.r + 2.2); if (deckSolidAt(cellOf(x), cellOf(z))) continue; const m = spawnMonster(deck, kind, x, z, false); m.aware = true; m.state = 'chase'; m.active = true; m.cd = .8; FX.burst(x, 1, z, 18, this.def.col[0], this.def.col[1], this.def.col[2], 4, .6); Tele.ring(x, z, 1.4, .4, 3, 3, 3); } }
    return t > 1.5;
  }
  p_beam(dt, t, v) {
    const h = hero, c = this.def.col, warm = .95, dur = this.rage ? 3.3 : 3.9, w = this.rage ? 1.7 : 1.4;
    if (!v.init) { v.init = true; v.dir = rnd.sign(); v.a = Math.atan2(h.x - this.x, h.z - this.z) - v.dir * 1.0; SFX.play('charge', this.x, this.z, .9, 1.4); }
    let len = 13; for (let s = 1; s < 13; s += .5) { if (deckSolidAt(cellOf(this.x + Math.sin(v.a) * s), cellOf(this.z + Math.cos(v.a) * s))) { len = s; break; } }
    const ex = this.x + Math.sin(v.a) * len, ez = this.z + Math.cos(v.a) * len, y = 1.25; this.yaw = angDamp(this.yaw, v.a, 10, dt);
    if (t < warm) { this.windup = t / warm; const k = .15 + this.windup * .5; Arcs.line(this.x, y, this.z, ex, y, ez, c[0] * k, c[1] * k, c[2] * k); Dangers.sector(this.x, this.z, 13, v.a + v.dir * .2, .4, 0, .1, this); return false; }
    if (t < warm + dur) {
      this.windup = .6; v.a += v.dir * w * dt; Arcs.line(this.x, y, this.z, ex, y, ez, c[0] * 1.6, c[1] * 1.6, c[2] * 1.6, 4); Arcs.bolt(this.x, y, this.z, ex, y, ez, c[0], c[1], c[2], .25);
      for (let i = 0; i < 5; i++) { const s = R(len); FX.glow(this.x + Math.sin(v.a) * s, y, this.z + Math.cos(v.a) * s, .7, c[0], c[1], c[2], .07); } FX.spark(ex, y, ez, 2, c[0], c[1], c[2], 4, .4); Lights.flash(lerp(this.x, ex, .5), 1.6, lerp(this.z, ez, .5), c[0] / 8, c[1] / 8, c[2] / 8, 26, .08, 12);
      const dg = Dangers.sector(this.x, this.z, 13, v.a + v.dir * .3, .36, 0, .1, this); dg.beam = v.dir; dg.ba = v.a;
      const d = this.hdist(); if (d < len && d > this.r * .4 && Math.abs(angDiff(v.a, Math.atan2(h.x - this.x, h.z - this.z))) < Math.atan2(.5, d)) h.hurt(1, this.x, this.z);
      if ((v.sf = (v.sf || 0) + dt) > .25) { v.sf = 0; SFX.play('beam', this.x, this.z, .5); }
      return false;
    }
    this.windup = 0; return t > warm + dur + .6;
  }
  p_rain(dt, t, v) {
    const h = hero, c = this.def.col;
    if (!v.list) { v.list = []; const n = this.rage ? 12 : 8; this.windup = 1; SFX.play('charge', this.x, this.z, .7, 1.1);
      for (let i = 0; i < n; i++) { let x, z; if (i < 3) { x = h.x + h.vx * .5 * i + RS(1.2); z = h.z + h.vz * .5 * i + RS(1.2); } else { const a = R(TAU), rr = Math.sqrt(R()) * (this.arenaR + 1); x = this.homeX + Math.cos(a) * rr; z = this.homeZ + Math.sin(a) * rr; }
        const at = .9 + i * .16; v.list.push({ x, z, at, done: false }); Tele.circle(x, z, 1.7, at, c[0] * .6, c[1] * .6, c[2] * .6); Dangers.circle(x, z, 1.7, at, .2, this); } }
    let all = true; for (const p of v.list) { if (p.done) continue; if (t >= p.at) { p.done = true; this.impact(p.x, p.z, 1.7, 1, false); FX.add.spawn(p.x, 8, p.z, 0, -40, 0, .2, .5, c[0], c[1], c[2], 0, 0); } else all = false; }
    if (t > .8) this.windup = 0; return all && t > v.list[v.list.length - 1].at + .5;
  }
  p_nova(dt, t, v) {
    const c = this.def.col; this.windup = t < 1.1 ? t / 1.1 : 0;
    if (t < 1.1) { if (R() < dt * 60) { const a = R(TAU), rr = R(3, 5); FX.add.spawn(this.x + Math.cos(a) * rr, R(.5, 3), this.z + Math.sin(a) * rr, -Math.cos(a) * rr * 2, 0, -Math.sin(a) * rr * 2, .45, .1, c[0], c[1], c[2], 0, 0); } if (!v.s) { v.s = true; SFX.play('charge', this.x, this.z, .9, .7); } return false; }
    const ring = (off) => { for (let i = 0; i < 22; i++) this.bolt(i / 22 * TAU + off, 5.2); SFX.play('bolt', this.x, this.z, 1, .5); FX.shake(.3); Lights.flash(this.x, 2, this.z, c[0] / 8, c[1] / 8, c[2] / 8, 60, .25, 14); Tele.ring(this.x, this.z, 5, .5, c[0] * .5, c[1] * .5, c[2] * .5); };
    if (!v.r1) { v.r1 = true; ring(0); } if (this.rage && !v.r2 && t > 1.65) { v.r2 = true; ring(TAU / 44); }
    return t > 1.1 + (this.rage ? 1.3 : .8);
  }
  p_sweep(dt, t, v) {
    const h = hero, c = this.def.col, rad = 5.3, half = 1.35, tw = v.second ? .55 : .9;
    if (!v.init) { v.init = true; v.t0 = t; this.yaw = Math.atan2(h.x - this.x, h.z - this.z); Tele.sector(this.x, this.z, rad, this.yaw, half, tw, c[0] * .6, c[1] * .6, c[2] * .6, this.r * .5 / rad); Dangers.sector(this.x, this.z, rad, this.yaw, half, tw, .2, this); SFX.play('growl', this.x, this.z, .9, .5); v.dir = v.second ? -1 : 1; }
    const lt = t - v.t0;
    if (lt < tw) { this.windup = lt / tw; this.sweepP = -1.1 * v.dir * this.windup; return false; }
    if (!v.hit) { v.hit = true; this.windup = 0; SFX.play('swingBig', this.x, this.z, 1, .6); FX.shake(.4); const d = this.hdist(); for (let i = 0; i < 14; i++) { const a = this.yaw + (i / 13 - .5) * 2 * half; FX.sparkDir(this.x + Math.sin(a) * rad * .8, 1, this.z + Math.cos(a) * rad * .8, Math.sin(a), Math.cos(a), 2, c[0], c[1], c[2], 5); }
      if (d < rad + h.r && Math.abs(angDiff(this.yaw, Math.atan2(h.x - this.x, h.z - this.z))) < half + .1) h.hurt(2, this.x, this.z, this.def.chill ? { chill: true } : null); }
    this.sweepP = lerp(-1.1 * v.dir, 1.2 * v.dir, sat((lt - tw) / .16));
    if (lt > tw + .5 && this.rage && !v.second) { v.second = true; v.init = false; v.hit = false; return false; }
    if (lt > tw + .9) { this.sweepP = 0; return true; } return false;
  }
  hurt(dmg, sx, sz, kb, heavy) {
    if (!this.alive || this.state === 'dying') return; if (this.state === 'dormant') { this.awaken(); return; } if (this.state === 'intro') return;
    this.hp -= dmg; this.flash = 1; SFX.play('hit', this.x, this.z, .8, .7); const c = this.def.col; FX.spark(lerp(this.x, sx, .5), 1.4, lerp(this.z, sz, .5), 8, c[0], c[1], c[2], 6, .5);
    if (!this.rage && this.hp < this.maxHp * .5) { this.rage = true; SFX.play('roar', this.x, this.z, 1, .8); FX.shake(.5); FX.burst(this.x, 2, this.z, 40, c[0], c[1], c[2], 8, 1, .2); HUD.toast(this.def.name + ' ENRAGES'); }
    if (this.hp <= 0) { this.hp = 0; this.state = 'dying'; this.st = 0; this.windup = 0; this.charging = false; this.hop = 0; Tele.clear(); Dangers.clear(); FX.slowmo(1.7, .14); FX.hitStop(.2); FX.shake(.8); SFX.play('bossDie', this.x, this.z, 1.3); onBossDying(this); }
  }
  update(dt) {
    if (!this.alive) return; const def = this.def, h = hero, t = uTime.value; this.st += dt; this.flash = Math.max(0, this.flash - dt * 6);
    const ox = this.x, oz = this.z;
    if (this.state === 'dormant') { if (!h.dead && game.state === 'play' && dist2(h.x, h.z, this.homeX, this.homeZ) < 10.5 * 10.5) this.awaken(); }
    else if (this.state === 'intro') { this.faceHero(dt, 3); if (this.st > 2.3) { this.state = 'idle'; this.st = 0; this.idleT = .8; } }
    else if (this.state === 'idle') {
      if (h.dead || game.state !== 'play') { this.calm(); }
      else {
        this.faceHero(dt, 4); this.idleT -= dt; const d = this.hdist();
        if (def.sp > 0) { const want = def.fly ? 5 : this.r + 2.2; if (d > want) { this.x += (h.x - this.x) / d * def.sp * (this.rage ? 1.3 : 1) * dt; this.z += (h.z - this.z) / d * def.sp * (this.rage ? 1.3 : 1) * dt; } else if (def.fly && d < want - 1.5) { this.x -= (h.x - this.x) / d * def.sp * dt; this.z -= (h.z - this.z) / d * def.sp * dt; } collideWorld(this, true); this.clampArena(); }
        if (this.idleT <= 0) { let p = this.order[this.patI++ % this.order.length]; if (p === 'summon' && !def.adds) p = 'fan'; if ((p === 'sweep' || p === 'slam') && def.sp === 0 && d > 6.5) p = 'rain'; this.pat = p; this.pt = 0; this.pv = {}; this.state = 'attack'; }
      }
    } else if (this.state === 'attack') {
      this.pt += dt; if (this['p_' + this.pat](dt, this.pt, this.pv)) { this.state = 'idle'; this.st = 0; this.idleT = this.rage ? R(.6, 1) : R(1.1, 1.7); this.windup = 0; this.charging = false; this.hop = 0; this.sweepP = 0; }
      if (h.dead) { this.calm(); Tele.clear(); Dangers.clear(); }
    } else if (this.state === 'dying') {
      if (R() < dt * 9) { const a = R(TAU), c = def.col; FX.explosion(this.x + Math.cos(a) * R(this.r), R(.8, 3.2), this.z + Math.sin(a) * R(this.r), .6, c[0], c[1], c[2]); SFX.play('boom', this.x, this.z, .5, R(.8, 1.4)); }
      if (this.st > 2.4) this.finish();
    }
    const sp = Math.hypot(this.x - ox, this.z - oz) / Math.max(dt, 1e-4); this.moveAmt = damp(this.moveAmt, sat(sp / 2), 6, dt); this.ph += sp * dt * (1.6 / this.scale + .5);
    this.root.position.set(this.x, 0, this.z); this.root.rotation.y = this.yaw; def.anim(this, this.rig.b, dt, t);
    if (this.state === 'dying') { this.root.position.x += RS(.08); this.root.position.z += RS(.08); }
    rigFlash(this.rig, Math.max(this.flash, this.state === 'dying' ? .4 + .4 * Math.sin(t * 30) : 0, this.windup * .12));
  }
  finish() {
    const def = this.def, d = deck, c = def.col, g = def.gcol || [1, 1, 1]; this.alive = false; game.slain++; hero.kills++;
    FX.explosion(this.x, 1.8, this.z, 2.6, c[0], c[1], c[2]); FX.gibs(def.gib, this.x, 1.5, this.z, 46, 9, 1.7, g[0], g[1], g[2]); FX.gibs('scrap', this.x, 1.5, this.z, 14, 8, 1.6); FX.gibs('bone', this.x, 1, this.z, 10, 6, 1.4);
    FX.splat(this.x, this.z, 7, .06, .03, .05); game.flash = .9; SFX.play('boom', this.x, this.z, 1.4, .5);
    dropLoot(d, this.x, this.z, 24 + d.depth * 3, 2); { const p = openSpot(d, this.x, this.z); d.pickups.push(new Pickup(d, 'key', p[0], p[1], true)); }
    this.root.visible = false; d.group.remove(this.root); rigDispose(this.rig); onBossDead(this);
  }
}
