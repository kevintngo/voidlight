// =====================================================================================
//  SIX MORE COLOSSI and two more attack patterns (lance barrages, gapped bolt waves)
// =====================================================================================
Object.assign(BRIG, {
  entombed: () => bipedRig('b_entombed', { bulk: 1.4, cloth: 'cloth', tint: [.18, .26, .22], armor: 'bronze', limb: 'bone', fist: 'bronze',
    head: (k) => { skull('gGreen')(k); k.tint(.1, .12, .12).box('cloth', 0, .28, 0, .52, .09, .22).box('cloth', 0, .35, 0, .34, .09, .15).tint(1).box('brass', 0, .32, .115, .12, .1, .02); ringPts(6, .13, (x, z) => k.geo(G.cone4, 'brass', x, .4, z, .025, .16, .025)); },
    torso: (k) => { k.tint(.14, .2, .17).box('cloth', 0, -.15, -.2, .66, 1.35, .03, .1).tint(1).sph('brass', -.3, .5, 0, .16, .08, .16).sph('brass', .3, .5, 0, .16, .08, .16).box('gGreen', 0, .28, .135, .2, .26, .01); for (let i = 0; i < 4; i++) k.sph('brass', -.15 + i * .1, .46, .16, .028); },
    weapon: (k) => { k.cyl('bronze', 0, -.34, -.35, .035, .6, 6, HPI).box('brass', 0, -.34, .26, .5, .06, .07).box('steel', 0, -.34, 1.25, .13, .035, 1.9).geo(G.cone4, 'steel', 0, -.34, 2.2, .065, .3, .018, HPI).box('gGreen', 0, -.34, 1.2, .02, .04, 1.7); } }),
  reflected: () => rigTemplate('b_reflect', add => {
    add('body', null, 0, 2.6, 0, k => { k.geo(G.oct, 'mirror', 0, 0, 0, .7, 1.5, .5).sph('mirror', 0, 1.5, 0, .3, .38, .3).box('gWhite', 0, 1.52, .29, .26, .03, .02); for (let i = 0; i < 5; i++) k.geo(G.tet, 'mirror', -.8 + i * .4, .9 + Math.abs(i - 2) * -.2, -.1, .22, .5, .12, .2, i, (i - 2) * .3); k.geo(G.oct, 'gWhite', 0, -1.7, 0, .08, .2, .08); });
    add('ring1', 'body', 0, 0, 0, k => { ringPts(6, 2.1, (x, z, a) => k.box('mirror', x, 0, z, .9, 1.7, .04, 0, -a + HPI, 0).box('trim', x, .88, z, .96, .06, .06, 0, -a + HPI, 0).box('trim', x, -.88, z, .96, .06, .06, 0, -a + HPI, 0)); });
    add('ring2', 'body', 0, 0, 0, k => { ringPts(9, 2.8, (x, z, a, i) => k.geo(G.tet, 'gWhite', x, 0, z, .08, .18, .08, i, a, 0)); });
    for (const [s, sx] of [['L', -1], ['R', 1]]) add('arm' + s, 'body', sx * .7, .6, 0, k => { k.box('mirror', sx * .7, -.5, .3, .08, 1.9, .34, .3, 0, sx * -.5).geo(G.tet, 'mirror', sx * 1.2, -1.4, .5, .12, .4, .1); });
  }),
  librarian: () => rigTemplate('b_librarian', add => {
    add('body', null, 0, 2.7, 0, k => { k.tint(.3, .27, .25).geo(G.cone8, 'cloth', 0, 1, 0, .9, 3, .9, PI).box('cloth', 0, 1, 0, 1.7, .3, .8).geo(G.hemi, 'cloth', 0, 1.4, -.05, .5, .62, .52, -.2).tint(.02).sph('cloth', 0, 1.5, .08, .34).tint(1).sph('gWarm', -.12, 1.56, .38, .06).sph('gWarm', .12, 1.56, .38, .06).sph('gWarm', 0, .6, .5, .2).ring('gDim', 0, -.8, 0, .5, false, HPI, 0, 0, .04); });
    add('ring1', 'body', 0, .3, 0, k => { ringPts(6, 2.1, (x, z, a) => { k.tint(.8, .74, .6).box('bone', x - Math.sin(a) * .22, 0, z + Math.cos(a) * .22, .42, .04, .56, 0, -a, .35).box('bone', x + Math.sin(a) * .22, 0, z - Math.cos(a) * .22, .42, .04, .56, 0, -a, -.35).tint(1).flame(x, .05, z, .3, .5, 6, 2.4, .5); }); });
    add('ring2', 'body', 0, -.4, 0, k => { ringPts(10, 2.8, (x, z, a) => k.geo(G.plane, 'gDim', x, 0, z, .3, .4, 1, .4, -a, .3)); });
    for (const [s, sx] of [['L', -1], ['R', 1]]) add('arm' + s, 'body', sx * .9, .9, 0, k => { k.cyl('bone', 0, -1.3, 0, .07, 1.3, 5).beam('bone', 0, -1.3, 0, 0, -2.3, .5, .06, 5); for (let i = -1; i <= 1; i++) k.geo(G.cone4, 'bone', i * .08, -2.3, .55, .03, .34, .03, PI + .4); });
  }),
  colossus: () => rigTemplate('b_colossus', add => {
    add('body', null, 0, 1.9, 0, k => { k.sph('gCold', 0, 0, 0, .55).box('steel', -.9, 0, 0, .3, 1.5, 1.2).box('steel', .9, 0, 0, .3, 1.5, 1.2).box('hazard', -1.06, 0, 0, .02, .4, 1).box('hazard', 1.06, 0, 0, .02, .4, 1).cyl('iron', -1.2, 0, 0, .3, 2.4, 8, 0, -HPI).box('gCold', 0, .85, .5, 1, .06, .04).sph('gCold', -.4, .5, .62, .08).sph('gCold', .4, .5, .62, .08); });
    add('ring1', 'body', 0, 0, 0, k => { k.ring('steel', 0, 0, 0, 1.75, true, 0, HPI, 0, .5).ring('trim', 0, 0, 0, 1.4, false, 0, HPI, 0, .06); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.box('iron', 0, Math.cos(a) * 1.0, Math.sin(a) * 1.0, .12, 1.3, .16, a, 0, 0).box('steel', 0, Math.cos(a) * 1.9, Math.sin(a) * 1.9, .5, .16, .4, a, 0, 0); } });
    add('ring2', 'body', 0, 0, 0, k => { ringPts(5, 2.5, (x, z) => k.geo(G.oct, 'gCold', x, 0, z, .1, .2, .1)); k.ring('steel', 0, 0, 0, 2.5, false, HPI, 0, 0, .02); });
  }),
  apex: () => rigTemplate('b_apex', add => {
    add('body', null, 0, 1.5, 0, k => {
      k.tint(2, 3.4, 2).sph('rubber', 0, 0, -.3, 1.1, .85, 1.7).sph('rubber', 0, .25, 1.3, .8, .7, .9).sph('rubber', 0, .3, 2.2, .6, .5, .7).tint(1).box('bone', 0, -.05, 2.7, .9, .1, .7);
      ringPts(9, .5, (x, z) => k.geo(G.cone4, 'bone', x * .9, .0, 2.6 + z * .7, .05, .32, .05, PI)); for (const sx of [-1, 1]) { k.sph('gGreen', sx * .34, .62, 2.55, .09).sph('gGreen', sx * .46, .52, 2.2, .06); }
      for (let i = 0; i < 6; i++) k.geo(i % 2 ? G.tet : G.cone4, i % 2 ? 'glass' : 'bone', (i % 3 - 1) * .3, .8, 1 - i * .5, .16, .7 - i * .06, .2, -.4, i, 0); k.tint(2, 3.4, 2).beam('rubber', 0, 0, -1.8, 0, .6, -3.4, .3, 6, .2).tint(1);
    });
    for (let i = 0; i < 4; i++) { const sx = i < 2 ? -1 : 1, zz = i % 2 ? 1.2 : -1.1; add('leg' + i, 'body', sx * .8, -.1, zz, k => { k.tint(2, 3.4, 2).beam('rubber', 0, 0, 0, sx * .5, -.6, .2, .28, 6).beam('rubber', sx * .5, -.6, .2, sx * .5, -1.42, -.1, .2, 6).tint(1); for (let j = -1; j <= 1; j++) k.geo(G.cone4, 'bone', sx * .5 + j * .12, -1.42, .2, .05, .3, .05, HPI + .4); }); }
  }),
  mainspring: () => rigTemplate('b_mainspring', add => {
    add('body', null, 0, 0, 0, k => { k.cyl('brass', 0, 0, 0, 1.6, .5, 16).cyl('iron', 0, .5, 0, 1.1, .2, 12).cyl('brass', 0, .7, 0, .7, 2.1, 12, 0, 0, .8).cyl('gWarm', 0, 1.9, .57, .34, .02, 12, HPI).box('iron', 0, 2.05, .6, .03, .32, .02).box('iron', .1, 1.9, .6, .24, .03, .02).cyl('steel', 0, 2.8, 0, .9, .16, 12); ringPts(16, 1.62, (x, z, a) => k.box('brass', x, .25, z, .26, .5, .3, 0, -a, 0)); });
    add('head', 'body', 0, 2.96, 0, k => { k.cyl('brass', 0, 0, 0, .34, .5, 10).box('gWarm', 0, .26, .33, .4, .06, .02).cyl('steel', 0, .5, 0, .4, .08, 10); ringPts(8, .42, (x, z, a) => k.box('steel', x, .54, z, .1, .08, .1, 0, -a, 0)); });
    add('ring1', 'body', 0, 3.9, 0, k => { k.cyl('brass', 0, -.06, 0, 1.5, .12, 16).cyl('iron', 0, -.1, 0, .3, .2, 8); ringPts(14, 1.55, (x, z, a) => k.box('brass', x, 0, z, .24, .12, .3, 0, -a, 0)); ringPts(4, .8, (x, z, a) => k.box('iron', x, .07, z, 1.2, .03, .14, 0, -a, 0)); });
    add('ring2', 'body', 0, 1.2, 0, k => { k.ring('steel', 0, 0, 0, 1.05, true, HPI, 0, 0, .08); ringPts(10, 1.1, (x, z, a) => k.box('steel', x, 0, z, .16, .14, .2, 0, -a, 0)); });
    for (const [s, sx] of [['L', -1], ['R', 1]]) add('arm' + s, 'body', sx * .85, 2.5, 0, k => { k.sph('brass', 0, 0, 0, .3).beam('steel', 0, 0, 0, sx * .5, -.5, 1, .12, 6).box('steel', sx * .5, -.5, 2.3, .05, .5, 2.6).box('brass', sx * .5, -.5, 1.05, .12, .6, .14).box('gWarm', sx * .5, -.5, 2.3, .06, .04, 2.4); });
  })
});
Object.assign(BOSSES, {
  entombed: { name: 'THE ENTOMBED ADMIRAL', sub: 'HE WILL NOT STRIKE HIS COLOURS', rig: 'entombed', scale: 2.3, r: 1.3, hp: 50, sp: 2, col: [1.4, 6, 2.4], pats: ['sweep', 'lances', 'summon', 'slam', 'fan'], adds: 'husk', gib: 'bone', anim: animBossBiped },
  reflected: { name: 'THE REFLECTED ONE', sub: 'IT WEARS YOUR SHAPE BADLY', rig: 'reflected', scale: 1, r: 1.4, hp: 46, sp: 1.4, fly: true, col: [4.5, 5, 8], pats: ['beam', 'waves', 'nova', 'summon', 'lances'], adds: 'shade', gib: 'shard', anim: (B, b, dt, t) => animHover(B, b, dt, t, 2.6) },
  librarian: { name: 'THE LAST LIBRARIAN', sub: 'SILENCE. FOREVER.', rig: 'librarian', scale: 1, r: 1.4, hp: 46, sp: 1.2, fly: true, col: [8, 3, .5], pats: ['rain', 'spiral', 'fan', 'summon', 'waves'], adds: 'scribe', gib: 'chunk', gcol: [.3, .28, .26],
    anim: (B, b, dt, t) => { animHover(B, b, dt, t, 2.7); if (R() < dt * 26) FX.add.spawn(B.x + RS(1.2), R(.5, 3.5), B.z + RS(1.2), RS(.4), R(.5, 1.8), RS(.4), R(.6, 1.3), R(.06, .11), 6, 2.2, .4, -.4, .5); } },
  colossus: { name: 'DYNAMO COLOSSUS', sub: 'TEN THOUSAND REVOLUTIONS A MINUTE', rig: 'colossus', scale: 1, r: 1.7, hp: 52, sp: 2.5, col: [1.4, 3.6, 9], pats: ['charge', 'nova', 'lances', 'spiral', 'slam'], gib: 'scrap',
    anim: (B, b, dt, t) => { b.body.position.y = 1.9 + B.hop - (B.state === 'dormant' ? .3 : 0) - (B.state === 'dying' ? Math.min(.9, B.st * .4) : 0); b.ring1.rotation.x += dt * (B.state === 'dormant' ? .2 : 2.5 + B.moveAmt * 8 + B.windup * 10 + (B.charging ? 14 : 0)); b.ring2.rotation.y += dt * (1 + B.windup * 4); b.body.rotation.z = Math.sin(t * 1.3) * .04; if (B.state !== 'dormant' && R() < dt * 20) Arcs.bolt(B.x + RS(1.6), R(.3, 3.4), B.z + RS(1.6), B.x + RS(1.6), R(.3, 3.4), B.z + RS(1.6), 1.2, 2.6, 6, .3); } },
  apex: { name: 'THE APEX SPECIMEN', sub: 'EVERY CAGE WAS BUILT FOR IT', rig: 'apex', scale: 1, r: 1.7, hp: 52, sp: 2.2, col: [2, 6.5, 1], pats: ['slam', 'charge', 'fan', 'summon', 'sweep'], adds: 'hound', gib: 'gib', gcol: [.5, 1.5, .5],
    anim: (B, b, dt, t) => { b.body.position.y = 1.5 + Math.sin(B.ph * 2) * .06 + B.hop - (B.state === 'dormant' ? .7 : 0) - (B.state === 'dying' ? Math.min(1, B.st * .45) : 0); animLegs(B, b, 4, dt); b.body.rotation.x = damp(b.body.rotation.x, B.charging ? .2 : -B.windup * .3 + (B.pat === 'sweep' && B.state === 'attack' ? .2 : 0), 6, dt); b.body.rotation.y = B.sweepP * .5; } },
  mainspring: { name: 'THE MAINSPRING', sub: 'WOUND TIGHT FOR A THOUSAND YEARS', rig: 'mainspring', scale: 1.1, r: 1.6, hp: 50, sp: 0, col: [8, 4, 1], pats: ['sweep', 'beam', 'rain', 'waves', 'summon'], adds: 'drone', gib: 'scrap',
    anim: (B, b, dt, t) => { const on = B.state !== 'dormant'; b.ring1.rotation.y += dt * (on ? .8 + B.windup * 5 + (B.rage ? .8 : 0) : .08); b.ring2.rotation.y -= dt * (on ? 1.4 + B.windup * 4 : .1); b.head.rotation.y = on ? Math.sin(t * .8) * .3 : 0; b.armL.rotation.y = damp(b.armL.rotation.y, -B.sweepP * 1.1 + .25, 12, dt); b.armR.rotation.y = damp(b.armR.rotation.y, -B.sweepP * 1.1 - .25, 12, dt); b.armL.rotation.x = b.armR.rotation.x = damp(b.armL.rotation.x, on ? -B.windup * .5 : .7, 6, dt); b.body.position.y = B.state === 'dying' ? -Math.min(1.2, B.st * .5) : 0; } }
});
Boss.prototype.p_lances = function (dt, t, v) {
  const h = hero, c = this.def.col;
  if (!v.list) { v.list = []; const n = this.rage ? 6 : 4; SFX.play('charge', this.x, this.z, .8, 1.2); for (let i = 0; i < n; i++) v.list.push({ at: 1 + i * .45, set: false, done: false, fx: 0 }); }
  this.windup = t < 1 ? t : .4; this.faceHero(dt, 4);
  for (const L of v.list) {
    if (!L.set && t >= L.at - .75) { L.set = true; const a = R(TAU), ox = h.x + h.vx * .3, oz = h.z + h.vz * .3, sx = Math.sin(a) * 12, sz = Math.cos(a) * 12; L.x0 = ox - sx; L.z0 = oz - sz; L.x1 = ox + sx; L.z1 = oz + sz; Tele.strip(L.x0, L.z0, L.x1, L.z1, 1.3, .75, c[0] * .6, c[1] * .6, c[2] * .6); L.d = Dangers.strip(L.x0, L.z0, L.x1, L.z1, 1.4, .75, .15, this); }
    if (L.set && !L.done && t >= L.at) { L.done = true; L.fx = .2; SFX.play('laser', this.x, this.z, .9, .6); FX.shake(.2); if (Dangers.covers(L.d, h.x, h.z, h.r * .6)) h.hurt(1, L.x0, L.z0); }
    if (L.fx > 0) { L.fx -= dt; Arcs.line(L.x0, 1.1, L.z0, L.x1, 1.1, L.z1, c[0] * 1.1, c[1] * 1.1, c[2] * 1.1, 4); for (let i = 0; i < 4; i++) { const q = R(); FX.glow(lerp(L.x0, L.x1, q), 1.1, lerp(L.z0, L.z1, q), .6, c[0], c[1], c[2], .07); } }
  }
  const last = v.list[v.list.length - 1]; if (t > last.at + .6) { this.windup = 0; return true; } return false;
};
Boss.prototype.p_waves = function (dt, t, v) {
  const n = this.rage ? 4 : 3, c = this.def.col; if (v.k === undefined) { v.k = 0; v.next = .8; SFX.play('charge', this.x, this.z, .7, .8); }
  this.faceHero(dt, 4); this.windup = v.k < n ? sat(1 - (v.next - t) / .5) : 0;
  if (t >= v.next && v.k < n) {
    v.k++; v.next += .9; const cnt = 28, gap = R(TAU);
    for (let i = 0; i < cnt; i++) { const a = i / cnt * TAU; if (Math.abs(angDiff(a, gap)) < .5 || Math.abs(angDiff(a, gap + PI)) < .36) continue; this.bolt(a, 4.2); }
    SFX.play('bolt', this.x, this.z, 1, .55); Tele.ring(this.x, this.z, 4, .4, c[0] * .5, c[1] * .5, c[2] * .5); FX.shake(.2);
  }
  return v.k >= n && t > v.next;
};
