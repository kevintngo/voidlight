// =====================================================================================
//  THE STAR-KNIGHT: rig, procedural animation, verlet cloak, pendulum lantern, blade combat
// =====================================================================================
const faceTo = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);
const BLADE_LV = [
  { name: 'EMBER EDGE', c: [7, 3.4, 1.1], len: 1 }, { name: 'TEMPERED STARSTEEL', c: [7.5, 5, 2.2], len: 1.1 }, { name: 'COLDFIRE EDGE', c: [2.4, 5.5, 8], len: 1.2 },
  { name: 'VOIDGLASS BLADE', c: [7, 2.2, 7.5], len: 1.3 }, { name: 'THE DAWNBRAND', c: [9, 8, 6], len: 1.42 }
];
const LANT_LV = [
  { name: 'PLASMA LANTERN', c: [1, .68, .38], i: 19, r: 17 }, { name: 'STOKED LANTERN', c: [1, .72, .42], i: 21, r: 18.5 }, { name: 'TWIN-CORE LANTERN', c: [1, .78, .52], i: 23, r: 20 },
  { name: 'HALOED LANTERN', c: [1, .82, .6], i: 25, r: 21.5 }, { name: 'THE STAR IN A CAGE', c: [1, .88, .7], i: 27.5, r: 23 }
];
function heroTemplate() {
  return rigTemplate('hero', add => {
    const dk = k => k.tint(.26, .28, .36), cl = k => k.tint(.2, .25, .44);
    add('hips', null, 0, .92, 0, k => { k.box('armor', 0, 0, 0, .34, .2, .24).box('brass', 0, .08, 0, .37, .06, .27); cl(k).box('cloth', 0, -.3, .13, .2, .5, .03).tint(1).box('armor', -.2, -.12, 0, .08, .26, .2).box('armor', .2, -.12, 0, .08, .26, .2); });
    add('torso', 'hips', 0, .1, 0, k => { k.box('armor', 0, .28, 0, .42, .44, .28).box('brass', 0, .34, .145, .16, .16, .02).box('steel', 0, .3, -.2, .3, .36, .14).box('gDim', -.08, .3, -.275, .05, .2, .01).box('gDim', .08, .3, -.275, .05, .2, .01).cyl('armor', 0, .48, 0, .13, .08, 8); });
    add('head', 'torso', 0, .56, 0, k => { k.sph('armor', 0, .12, .01, .14, .15, .15).box('gWarm', 0, .13, .135, .16, .028, .02); cl(k).geo(G.hemi, 'cloth', 0, .1, -.03, .2, .23, .21, -.25).cone('cloth', 0, .27, -.1, .1, .16, 6, -1.1).box('cloth', 0, 0, -.12, .34, .14, .16).tint(1); });
    for (const [s, sx] of [['L', -1], ['R', 1]]) {
      add('arm' + s, 'torso', .28 * sx, .44, 0, k => { k.sph('armor', 0, .02, 0, .13, .11, .13).ring('brass', 0, -.04, 0, .12, true, HPI, 0, 0, .025); dk(k).cyl('cloth', 0, -.3, 0, .065, .3, 6).tint(1); });
      add('fore' + s, 'arm' + s, 0, -.3, 0, k => { k.cyl('armor', 0, -.28, 0, .07, .28, 6, 0, 0, 1.15).sph('steel', 0, -.31, 0, .065); });
      add('leg' + s, 'hips', .11 * sx, -.06, 0, k => { dk(k).cyl('cloth', 0, -.42, 0, .09, .42, 6, 0, 0, 1.1).tint(1).sph('armor', 0, -.42, .04, .085, .09, .07); });
      add('shin' + s, 'leg' + s, 0, -.42, 0, k => { k.cyl('armor', 0, -.4, 0, .07, .4, 6, 0, 0, 1.2).box('steel', 0, -.42, .05, .13, .1, .26); });
    }
    add('blade', 'foreR', 0, -.32, 0, k => { k.cyl('steel', 0, 0, -.09, .028, .2, 6, HPI).box('brass', 0, 0, .12, .2, .04, .05).sph('brass', 0, 0, -.1, .04); });
  });
}
const CL_C = 7, CL_R = 8;
class Hero {
  constructor() {
    this.x = 0; this.z = 0; this.y = 0; this.yaw = 0; this.vx = 0; this.vz = 0; this.kx = 0; this.kz = 0; this.r = .38; this.mass = 3;
    this.maxHp = 6; this.hp = 6; this.med = 1; this.credits = 0; this.hasKey = false; this.bladeLv = 0; this.lanternLv = 0; this.kills = 0;
    this.state = 'free'; this.st = 0; this.atk = 0; this.struck = false; this.queued = false; this.comboT = 0; this.dashCd = 0; this.iT = 0; this.chill = 0; this.dead = false;
    this.ph = 0; this.move = 0; this.run = 0; this.flashV = 0; this.aim = 0; this.dashX = 0; this.dashZ = 1; this.lastStep = 0; this.speedNow = 0;
    this.rig = rigInstance(heroTemplate(), true); const b = this.rig.b; this.root = this.rig.root; scene.add(this.root);
    for (const n of ['armL', 'armR', 'torso', 'head', 'blade']) b[n].rotation.order = 'YXZ';
    this.rig.mats.cloth.side = DoubleSide;
    // energy blade: a thin white-hot core and a wider glow sheath
    this.bladeMat = new MeshBasicMaterial(); this.bladeGlow = new MeshBasicMaterial(Object.assign({}, ADD_BLEND));
    this.bladeMesh = new Mesh(new BoxGeometry(.034, .012, 1).translate(0, 0, .5), this.bladeMat); this.bladeMesh.position.z = .15;
    this.bladeSheath = new Mesh(new BoxGeometry(.11, .05, 1.04).translate(0, 0, .5), this.bladeGlow); this.bladeSheath.position.z = .14;
    this.prongs = partObj(buildPart(k => { k.box('brass', -.12, 0, .2, .03, .03, .2, 0, .5).box('brass', .12, 0, .2, .03, .03, .2, 0, -.5); })); this.prongs.visible = false;
    b.blade.add(this.bladeMesh, this.bladeSheath, this.prongs);
    // the plasma lantern: hangs from the raised left hand, sways as a damped pendulum
    this.lan = new Group(); scene.add(this.lan);
    const cage = partObj(buildPart(k => {
      k.beam('steel', 0, 0, 0, 0, -.1, 0, .012, 4).ring('brass', 0, -.02, 0, .035, true, 0, 0, 0, .012).cone('brass', 0, -.2, 0, .1, .1, 6).cyl('brass', 0, -.46, 0, .09, .04, 6).cyl('steel', 0, -.5, 0, .05, .04, 6);
      for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; k.beam('brass', Math.cos(a) * .085, -.2, Math.sin(a) * .085, Math.cos(a) * .085, -.44, Math.sin(a) * .085, .009, 4); }
    })); for (const m of cage.children) m.castShadow = false; this.lan.add(cage);
    this.coreMat = new MeshBasicMaterial(); this.core = new Mesh(G.sph, this.coreMat); this.core.position.y = -.32; this.core.scale.setScalar(.06); this.lan.add(this.core);
    this.halo = partObj(buildPart(k => { k.ring('brass', 0, -.32, 0, .16, false, HPI, 0, 0, .012).ring('brass', 0, -.32, 0, .16, false, 0, 0, 0, .012); })); for (const m of this.halo.children) m.castShadow = false; this.halo.visible = false; this.lan.add(this.halo);
    this.crown = partObj(buildPart(k => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.geo(G.cone4, 'brass', Math.cos(a) * .09, -.14, Math.sin(a) * .09, .018, .09, .018, Math.sin(a) * .5, 0, -Math.cos(a) * .5); } })); for (const m of this.crown.children) m.castShadow = false; this.crown.visible = false; this.lan.add(this.crown);
    this.sw = { ax: 0, az: 0, vax: 0, vaz: 0, pvx: 0, pvz: 0 }; this.lanPos = V3(); this.orbT = 0;
    // blade arc: one full ring; the shader reveals the swept sector
    const ag = new BufferGeometry(), seg = 48, ap = [], au = [], ai = [];
    for (let i = 0; i <= seg; i++) { const th = -PI + i / seg * TAU; for (let j = 0; j < 2; j++) { const rr = j ? 1 : .42; ap.push(Math.sin(th) * rr, 0, Math.cos(th) * rr); au.push(th, j); } }
    for (let i = 0; i < seg; i++) { const a = i * 2; ai.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    ag.setAttribute('position', new Float32BufferAttribute(ap, 3)); ag.setAttribute('uv', new Float32BufferAttribute(au, 2)); ag.setIndex(ai);
    this.arcU = { uTail: { value: 0 }, uHead: { value: 0 }, uAlpha: { value: 0 }, uCol: { value: new Color() } };
    this.arc = new Mesh(ag, new ShaderMaterial(Object.assign({
      uniforms: this.arcU, side: DoubleSide,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
      fragmentShader: `uniform float uTail, uHead, uAlpha; uniform vec3 uCol; varying vec2 vU;
        void main(){ float t = (vU.x - uTail)/(uHead - uTail + 1e-5); if (t < 0. || t > 1.) discard; float rad = smoothstep(0., .25, vU.y)*smoothstep(1., .82, vU.y)*(.35 + .65*vU.y*vU.y);
          float edge = smoothstep(.8, .97, vU.y)*smoothstep(1., .97, vU.y)*2.; gl_FragColor = vec4(uCol*(rad*t*t*.13 + edge*t*.3)*uAlpha, 1.); }`
    }, ADD_BLEND)));
    this.arc.frustumCulled = false; this.arc.renderOrder = 14; this.arc.position.y = 1.05; this.root.add(this.arc); this.arcA = 0; this.arcFrom = 0; this.arcTo = 0;
    // cloak
    const n = CL_C * CL_R; this.cp = new Float32Array(n * 3); this.cq = new Float32Array(n * 3);
    const cg = new BufferGeometry(), cu = [], ci = [];
    for (let r = 0; r < CL_R; r++) for (let c = 0; c < CL_C; c++) cu.push(c / (CL_C - 1) * 1.5, r / (CL_R - 1) * 2);
    for (let r = 0; r < CL_R - 1; r++) for (let c = 0; c < CL_C - 1; c++) { const a = r * CL_C + c; ci.push(a, a + CL_C, a + 1, a + 1, a + CL_C, a + CL_C + 1); }
    this.cPos = new BufferAttribute(new Float32Array(n * 3), 3).setUsage();
    cg.setAttribute('position', this.cPos); cg.setAttribute('uv', new Float32BufferAttribute(cu, 2)); cg.setAttribute('color', new Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); cg.setIndex(ci);
    this.cloakMat = cloneMat(MATS.cloth.m); this.cloakMat.color.setRGB(.17, .22, .42); this.cloakMat.side = DoubleSide;
    this.cloak = new Mesh(cg, this.cloakMat); this.cloak.frustumCulled = false; this.cloak.castShadow = true; this.cloak.receiveShadow = true; scene.add(this.cloak);
    this.wind = V3();
    this.applyUpgrades(); this.resetCloak();
  }
  get reach() { return 1.85 + this.bladeLv * .13; }
  applyUpgrades() {
    const bl = BLADE_LV[this.bladeLv], ll = LANT_LV[this.lanternLv];
    this.bladeMat.color.setRGB(bl.c[0] * .2 + .5, bl.c[1] * .2 + .5, bl.c[2] * .2 + .5); this.bladeGlow.color.setRGB(bl.c[0] * .045, bl.c[1] * .045, bl.c[2] * .045);
    this.bladeMesh.scale.set(1 + this.bladeLv * .12, 1, .95 * bl.len); this.bladeSheath.scale.set(1 + this.bladeLv * .2, 1, .95 * bl.len); this.prongs.visible = this.bladeLv >= 2;
    this.arcU.uCol.value.setRGB(bl.c[0], bl.c[1], bl.c[2]);
    this.coreMat.color.setRGB(ll.c[0] * 1.9, ll.c[1] * 1.9, ll.c[2] * 1.9); this.core.scale.setScalar(.06 + this.lanternLv * .008); this.halo.visible = this.lanternLv >= 2; this.crown.visible = this.lanternLv >= 3;
    lantern.color.setRGB(ll.c[0], ll.c[1], ll.c[2]); lantern.distance = ll.r;
  }
  place(x, z, yaw = 0) { this.x = x; this.z = z; this.yaw = yaw; this.vx = this.vz = this.kx = this.kz = 0; this.root.position.set(x, 0, z); this.root.rotation.y = yaw; this.root.updateMatrixWorld(true); this.resetCloak(); this.sw.pvx = this.sw.pvz = 0; }
  pin(c, out) { const u = c / (CL_C - 1) * 2 - 1; return out.set(u * .27, 1.5 - Math.abs(u) * .05, -.13 - (1 - u * u) * .07).applyMatrix4(this.root.matrixWorld); }
  resetCloak() {
    this.root.updateMatrixWorld(true);
    for (let r = 0; r < CL_R; r++) for (let c = 0; c < CL_C; c++) {
      const u = c / (CL_C - 1) * 2 - 1, i = (r * CL_C + c) * 3; _v1.set(u * (.27 + r * .025), 1.5 - Math.abs(u) * .05 - r * .16, -.13 - (1 - u * u) * .07 - r * .035).applyMatrix4(this.root.matrixWorld);
      this.cp[i] = this.cq[i] = _v1.x; this.cp[i + 1] = this.cq[i + 1] = Math.max(.06, _v1.y); this.cp[i + 2] = this.cq[i + 2] = _v1.z;
    }
  }
  simCloak(dt) {
    const p = this.cp, q = this.cq, n = CL_C * CL_R, t = uTime.value, fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    const h = Math.min(dt, 1 / 40), damp_ = .965, wx = this.wind.x + Math.sin(t * 1.7) * .6, wy = this.wind.y, wz = this.wind.z + Math.cos(t * 1.3) * .6;
    for (let i = CL_C; i < n; i++) {
      const j = i * 3, nx = p[j] + (p[j] - q[j]) * damp_ + (wx + Math.sin(t * 5 + i) * .8) * h * h, ny = p[j + 1] + (p[j + 1] - q[j + 1]) * damp_ + (-7.5 + wy) * h * h, nz = p[j + 2] + (p[j + 2] - q[j + 2]) * damp_ + (wz + Math.cos(t * 4 + i * 1.3) * .8) * h * h;
      q[j] = p[j]; q[j + 1] = p[j + 1]; q[j + 2] = p[j + 2]; p[j] = nx; p[j + 1] = ny; p[j + 2] = nz;
    }
    for (let c = 0; c < CL_C; c++) { this.pin(c, _v1); const j = c * 3; p[j] = q[j] = _v1.x; p[j + 1] = q[j + 1] = _v1.y; p[j + 2] = q[j + 2] = _v1.z; }
    for (let it = 0; it < 3; it++) {
      for (let r = 0; r < CL_R; r++) for (let c = 0; c < CL_C; c++) {
        const i = r * CL_C + c;
        if (c < CL_C - 1) this.link(i, i + 1, .09 + r * .0085, r === 0 ? 2 : 0);
        if (r < CL_R - 1) this.link(i, i + CL_C, .16, r === 0 ? 1 : 0);
      }
      for (let i = CL_C; i < n; i++) {       // keep the cloth behind the back plane, off the body, above the deck
        const j = i * 3, dx = p[j] - this.x, dz = p[j + 2] - this.z, lz = dx * fx + dz * fz;
        if (lz > -.11 && p[j + 1] < 1.5) { const push = lz + .11; p[j] -= fx * push; p[j + 2] -= fz * push; }
        if (p[j + 1] < .06) p[j + 1] = .06;
      }
    }
    const a = this.cPos.array; a.set(p); this.cPos.needsUpdate = true; this.cloak.geometry.computeVertexNormals();
  }
  link(a, b, rest, pinA) {
    const p = this.cp, ja = a * 3, jb = b * 3, dx = p[jb] - p[ja], dy = p[jb + 1] - p[ja + 1], dz = p[jb + 2] - p[ja + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4, f = (d - rest) / d;
    if (pinA === 2) return; if (pinA === 1) { p[jb] -= dx * f; p[jb + 1] -= dy * f; p[jb + 2] -= dz * f; return; }
    const h = f * .5; p[ja] += dx * h; p[ja + 1] += dy * h; p[ja + 2] += dz * h; p[jb] -= dx * h; p[jb + 1] -= dy * h; p[jb + 2] -= dz * h;
  }
  // ---------------------------------------------------------------- actions
  startAttack(aim) {
    if (this.comboT <= 0) this.atk = 0; else this.atk = Math.min(2, this.atk + 1);
    this.state = 'attack'; this.st = 0; this.struck = false; this.queued = false;
    if (aim !== null && aim !== undefined) this.yaw = aim;
    const dir = this.atk === 1 ? -1 : 1, wide = this.atk === 2 ? 2.25 : 1.35; this.arcFrom = -wide * dir; this.arcTo = wide * dir; this.arcA = 1;
    this.arc.rotation.z = this.atk === 2 ? 0 : .22 * dir; this.arc.scale.setScalar(this.reach * (this.atk === 2 ? 1.12 : 1));
    SFX.play(this.atk === 2 ? 'swingBig' : 'swing', this.x, this.z, .7, 1 + this.atk * .08 + this.bladeLv * .04);
  }
  startDash(dx, dz) {
    const l = Math.hypot(dx, dz); if (l > .1) { this.dashX = dx / l; this.dashZ = dz / l; } else { this.dashX = Math.sin(this.yaw); this.dashZ = Math.cos(this.yaw); }
    this.state = 'dash'; this.st = 0; this.dashCd = .7; this.iT = Math.max(this.iT, .26); this.yaw = Math.atan2(this.dashX, this.dashZ);
    SFX.play('dash', this.x, this.z, .6); FX.puff(this.x, .2, this.z, 5, .16, 2, .5, .4);
  }
  startDeflect(aim) { this.state = 'deflect'; this.st = 0; if (aim !== null && aim !== undefined) this.yaw = aim; SFX.play('swing', this.x, this.z, .4, 1.5); }
  strike() {
    const d = deck, heavy = this.atk === 2, reach = this.reach * (heavy ? 1.12 : 1), half = heavy ? 1.9 : 1.15, dmg = (heavy ? 2 : 1) * (1 + this.bladeLv * .4), kb = heavy ? 8.5 : 4.2, bc = BLADE_LV[this.bladeLv].c;
    let hits = 0;
    const tryHit = (m) => {
      if (!m.alive || m.untouchable) return; const dx = m.x - this.x, dz = m.z - this.z, dd = Math.hypot(dx, dz); if (dd > reach + m.r) return;
      if (dd > .3 && Math.abs(angDiff(this.yaw, Math.atan2(dx, dz))) > half) return;
      m.hurt(dmg, this.x, this.z, kb, heavy); hits++;
      const px = m.x - dx / (dd || 1) * m.r * .6, pz = m.z - dz / (dd || 1) * m.r * .6;
      FX.sparkDir(px, 1 + R(.4), pz, dx, dz, 9, bc[0], bc[1], bc[2], 8); FX.glow(px, 1.1, pz, 1.2, bc[0], bc[1], bc[2], .12);
    };
    for (const m of d.monsters) tryHit(m); if (d.boss) tryHit(d.boss);
    for (const b of d.breakables) { if (!b.alive) continue; const dx = b.x - this.x, dz = b.z - this.z, dd = Math.hypot(dx, dz); if (dd > reach + b.r || Math.abs(angDiff(this.yaw, Math.atan2(dx, dz))) > half) continue; b.hit(dmg, this.x, this.z); hits++; }
    for (const h of d.hazards) if (h.strikable && h.alive) { const dx = h.x - this.x, dz = h.z - this.z; if (Math.hypot(dx, dz) < reach + .5 && Math.abs(angDiff(this.yaw, Math.atan2(dx, dz))) < half) { h.struck(); hits++; } }
    hits += this.deflectBolts(reach + .3, half + .2);
    if (hits) { Touch.buzz(heavy ? 18 : 9); FX.hitStop(heavy ? .085 : .045); FX.shake(heavy ? .3 : .13); Lights.flash(this.x + Math.sin(this.yaw), 1.2, this.z + Math.cos(this.yaw), bc[0] / 7, bc[1] / 7, bc[2] / 7, 26, .12, 8); }
  }
  deflectBolts(reach, half) {
    let n = 0;
    for (const p of deck.projectiles) {
      if (p.dead || p.team !== 1 || !p.deflectable) continue; const dx = p.x - this.x, dz = p.z - this.z, dd = Math.hypot(dx, dz);
      if (dd > reach || Math.abs(angDiff(this.yaw, Math.atan2(dx, dz))) > half) continue;
      p.deflect(this); n++; FX.spark(p.x, p.y, p.z, 10, 8, 7, 4, 6, .35, .1); FX.glow(p.x, p.y, p.z, 1.6, 6, 6, 5, .1); SFX.play('deflect', p.x, p.z, .8);
    }
    return n;
  }
  hurt(dmg, sx, sz, opts) {
    if (this.dead || this.iT > 0 || this.state === 'ride' || game.state !== 'play') return false;
    this.hp -= dmg; Touch.buzz(45); this.iT = .7; this.flashV = 1; game.hurt = 1; FX.shake(.35); FX.hitStop(.07);
    const dx = this.x - sx, dz = this.z - sz, l = Math.hypot(dx, dz) || 1; this.kx = dx / l * 7; this.kz = dz / l * 7;
    FX.spark(this.x, 1.1, this.z, 12, 6, 1.2, .6, 5, .4, .1); SFX.play('hurt', this.x, this.z, .9);
    if (opts && opts.chill) this.chill = 2.2;
    if (this.hp <= 0) { this.hp = 0; this.die(); return true; }
    this.state = 'flinch'; this.st = 0; return true;
  }
  die() { this.dead = true; this.state = 'dead'; this.st = 0; SFX.play('fall', this.x, this.z, 1); FX.slowmo(.9, .35); FX.burst(this.x, 1, this.z, 20, 5, 2, .6, 4, .9, .14); onHeroFall(); }
  heal(n) { this.hp = Math.min(this.maxHp, this.hp + n); FX.burst(this.x, 1, this.z, 16, .6, 5, 1.6, 2.2, .8, .13); Lights.flash(this.x, 1.2, this.z, .3, 1, .5, 16, .35, 7); }
  useMed() { if (this.med <= 0 || this.hp >= this.maxHp || this.dead) return false; this.med--; this.heal(3); SFX.play('heal', this.x, this.z, .8); HUD.toast('MED-CELL USED'); return true; }
  // ---------------------------------------------------------------- per-frame
  update(dt, I) {
    this.st += dt; this.iT -= dt; this.dashCd -= dt; this.comboT -= dt; this.chill -= dt; this.flashV = Math.max(0, this.flashV - dt * 5);
    const slow = this.chill > 0 ? .6 : 1; let tvx = 0, tvz = 0, acc = 14; const ml = Math.hypot(I.mx, I.mz);
    if (this.state === 'free') {
      if (ml > .05) { const sp = 4.7 * slow * Math.min(1, ml); tvx = I.mx / ml * sp; tvz = I.mz / ml * sp; this.yaw = angDamp(this.yaw, I.face !== null && I.face !== undefined ? I.face : Math.atan2(I.mx, I.mz), 14, dt); }
      else if (I.face !== null && I.face !== undefined) this.yaw = angDamp(this.yaw, I.face, 12, dt);
      if (I.dash && this.dashCd <= 0) this.startDash(I.mx, I.mz); else if (I.deflect) this.startDeflect(I.face); else if (I.attack) this.startAttack(I.aim);
    } else if (this.state === 'attack') {
      const a = this.atk, wind = a === 2 ? .13 : .07, act = a === 2 ? .14 : .1, rec = a === 2 ? .3 : .17, T = wind + act + rec, t = this.st;
      const lunge = t < wind + act ? (a === 2 ? 5 : 2.4) * (1 - t / (wind + act) * .6) : 0; tvx = Math.sin(this.yaw) * lunge; tvz = Math.cos(this.yaw) * lunge; acc = 30;
      if (t < wind && I.aim !== null && I.aim !== undefined) this.yaw = angDamp(this.yaw, I.aim, 25, dt);
      if (!this.struck && t >= wind) { this.struck = true; this.strike(); }
      if (I.attack && t > wind * .5) this.queued = true;
      this.comboT = .5;
      if (t > wind + act + rec * .4) { if (I.dash && this.dashCd <= 0) this.startDash(I.mx, I.mz); else if (this.queued && a < 2) this.startAttack(I.aim); }
      if (this.state === 'attack' && t >= T) { this.state = 'free'; this.st = 0; if (a === 2) this.comboT = 0; }
    } else if (this.state === 'dash') {
      tvx = this.dashX * 15.5; tvz = this.dashZ * 15.5; acc = 80;
      if (R() < .9) FX.glow(this.x + RS(.2), .9 + RS(.5), this.z + RS(.2), .5, 1.2, 1.6, 3, .25);
      if (this.st >= .17) { this.state = 'free'; this.st = 0; }
    } else if (this.state === 'deflect') {
      if (this.st > .04 && this.st < .24) { if (this.deflectBolts(this.reach * .95, 1.9)) { FX.hitStop(.05); FX.shake(.12); } }
      if (this.st >= .3) { this.state = 'free'; this.st = 0; }
    } else if (this.state === 'flinch') { if (this.st >= .26) { this.state = 'free'; this.st = 0; } }
    else if (this.state === 'rise') { if (this.st >= 1) { this.state = 'free'; this.st = 0; } }
    this.vx = damp(this.vx, tvx, acc, dt); this.vz = damp(this.vz, tvz, acc, dt); this.kx = damp(this.kx, 0, 7, dt); this.kz = damp(this.kz, 0, 7, dt);
    const mvx = this.vx + this.kx, mvz = this.vz + this.kz, dist = Math.hypot(mvx, mvz) * dt, steps = Math.max(1, Math.ceil(dist / .22)), ox = this.x, oz = this.z;
    if (this.state !== 'dead' && this.state !== 'ride') for (let s = 0; s < steps; s++) { this.x += mvx * dt / steps; this.z += mvz * dt / steps; collideWorld(this, false); }
    this.speedNow = Math.hypot(this.x - ox, this.z - oz) / Math.max(dt, 1e-4);
    this.animate(dt);
  }
  animate(dt) {
    const b = this.rig.b, t = uTime.value, st = this.st, S = this.state;
    const sp = S === 'free' ? Math.min(this.speedNow, 6) : 0; this.move = damp(this.move, sat(sp / 3.2), 12, dt); this.run = damp(this.run, sat((sp - 2.6) / 1.6), 8, dt);
    const m = this.move, run = this.run; this.ph += sp * dt * 2.35; const ph = this.ph, s1 = Math.sin(ph), c1 = Math.cos(ph);
    const stepN = Math.floor(ph / PI);
    if (stepN !== this.lastStep && m > .35) { this.lastStep = stepN; SFX.step(this.x, this.z); this.sw.vax += RS(1.2); this.sw.vaz += RS(1.2); if (deck && deck.theme.water) { FX.spark(this.x, .2, this.z, 4, .5, .8, 1, 2, .4, .07, 9); } else if (R() < .5) FX.puff(this.x, .08, this.z, 1, .12, .7, .35, .5); }
    const A = (.5 + .35 * run) * m, Bk = (.9 + .5 * run) * m;
    let hipY = .92 - .04 * m + Math.abs(c1) * .06 * m, torX = .1 * m + .15 * run + Math.sin(t * 1.6) * .015, torY = 0, headX = -.08 * m, headY = (1 - m) * Math.sin(t * .6) * .25;
    let aLx = -2.2 + Math.sin(ph * 2) * .04 * m, aLz = .12, fLx = -.5, aRx = -.3 - s1 * .36 * m, aRy = 0, aRz = -.12, fRx = -.45 - Math.max(0, -s1) * .3 * m, blX = HPI - .95, blY = 0;
    let lLx = -s1 * A, sLx = Math.max(0, c1) * Bk, lRx = s1 * A, sRx = Math.max(0, -c1) * Bk, rootX = 0, k = 18;
    if (S === 'attack') {
      const a = this.atk, wind = a === 2 ? .13 : .07, act = a === 2 ? .14 : .1, pw = sat(st / wind), pa = sat((st - wind) / act), e = pa * pa * (3 - 2 * pa);
      const phi = st < wind ? this.arcFrom * (.75 + .25 * pw) : lerp(this.arcFrom, this.arcTo, e);
      aRx = -1.42 + (a === 2 ? -.25 * (1 - pa) : 0); aRy = phi * .82; aRz = 0; fRx = -.12; blX = HPI; blY = phi * .15; torY = phi * (a === 2 ? .5 : .36); torX = .2 + (a === 2 ? .15 : 0); k = 60;
      lLx = -.5; lRx = .45; sRx = .5; hipY = .84;
      this.arcU.uTail.value = this.arcFrom; this.arcU.uHead.value = st < wind ? this.arcFrom + (this.arcTo - this.arcFrom) * .001 : lerp(this.arcFrom, this.arcTo, e);
      this.arcA = st < wind ? 0 : 1;
    } else this.arcA = Math.max(0, this.arcA - dt * 7);
    if (S === 'dash') { torX = .6; aRx = .9; aLx = -1.9; lLx = -1; lRx = .8; sRx = 1; hipY = .8; k = 50; }
    else if (S === 'deflect') { aRx = -1.5; aRy = .55; fRx = -1; blX = HPI + .95; blY = -.9; torY = .3; k = 55; }
    else if (S === 'flinch') { torX = -.4; headX = -.35; aRx = .5; aRz = -.8; aLx = -1.6; k = 45; hipY = .86; }
    else if (S === 'dead' || S === 'rise') { const p = S === 'dead' ? sat(st / .9) : 1 - sat(st / .9), e = p * p * (3 - 2 * p); hipY = lerp(.92, .34, e); torX = e * 1.25; headX = e * .5; aLx = lerp(-2.2, -.6, e); aRx = lerp(-.3, .3, e); lLx = -1.3 * e; sLx = 2.2 * e; lRx = -.2 * e; sRx = 1.6 * e; k = 30; }
    const f = 1 - Math.exp(-k * dt), L = (o, key, v) => { o.rotation[key] += (v - o.rotation[key]) * f; };
    b.hips.position.y += (hipY - b.hips.position.y) * f; L(b.torso, 'x', torX); L(b.torso, 'y', torY); L(b.head, 'x', headX); L(b.head, 'y', headY - torY * .6);
    L(b.armL, 'x', aLx); L(b.armL, 'z', aLz); L(b.foreL, 'x', fLx); L(b.armR, 'x', aRx); L(b.armR, 'y', aRy); L(b.armR, 'z', aRz); L(b.foreR, 'x', fRx); L(b.blade, 'x', blX); L(b.blade, 'y', blY);
    L(b.legL, 'x', lLx); L(b.shinL, 'x', sLx); L(b.legR, 'x', lRx); L(b.shinR, 'x', sRx);
    this.arcU.uAlpha.value = this.arcA * .75;
    this.root.position.set(this.x, this.y, this.z); this.root.rotation.y = this.yaw; this.root.visible = !(this.iT > 0 && this.state !== 'dash' && !this.dead && Math.sin(t * 50) > .55);
    this.root.updateMatrixWorld(true);
    rigFlash(this.rig, this.flashV, 1, .25, .2);
    // blade shimmer
    const hum = 1 + .1 * Math.sin(t * 43) + (S === 'attack' || S === 'deflect' ? .6 : 0); this.bladeSheath.scale.x = (1 + this.bladeLv * .2) * hum;
    if (this.bladeLv >= 3 && R() < .5) { b.blade.getWorldPosition(_v1); const bc = BLADE_LV[this.bladeLv].c; _v2.set(0, 0, R(.3, 1.2)).applyQuaternion(b.blade.getWorldQuaternion(_q1)); FX.add.spawn(_v1.x + _v2.x, _v1.y + _v2.y, _v1.z + _v2.z, RS(.2), R(.2, .7), RS(.2), R(.3, .6), .06, bc[0], bc[1], bc[2], -.4, 1); }
    // lantern pendulum, driven by the knight's own accelerations
    const sw = this.sw, vx = this.vx + this.kx, vz = this.vz + this.kz, axc = clamp((vx - sw.pvx) / Math.max(dt, .004), -60, 60), azc = clamp((vz - sw.pvz) / Math.max(dt, .004), -60, 60); sw.pvx = vx; sw.pvz = vz;
    sw.vaz += (-sw.az * 70 - sw.vaz * 3.2 + axc * 1.5) * dt; sw.vax += (-sw.ax * 70 - sw.vax * 3.2 - azc * 1.5) * dt; sw.az = clamp(sw.az + sw.vaz * dt, -1, 1); sw.ax = clamp(sw.ax + sw.vax * dt, -1, 1);
    b.foreL.getWorldPosition(_v1); _v2.set(0, -.34, 0).applyQuaternion(b.foreL.getWorldQuaternion(_q1)); _v1.add(_v2);
    this.lan.position.copy(_v1); this.lan.rotation.set(sw.ax, t * .0, sw.az); this.lan.updateMatrixWorld(true);
    this.lanPos.set(0, -.3, 0).applyEuler(this.lan.rotation).add(this.lan.position);
    const ll = LANT_LV[this.lanternLv]; let li = ll.i * (1 + .13 * (vnoise(t * 9, 3.1) - .5) * 2 + .05 * Math.sin(t * 37));
    if (S === 'dead') li *= lerp(1, .12, sat(st / 1)); else if (S === 'rise') li *= lerp(.12, 1.5, sat(st / .8));
    lantern.intensity = li; lantern.position.set(this.lanPos.x, this.lanPos.y + .1, this.lanPos.z);
    this.core.scale.setScalar((.06 + this.lanternLv * .008) * (1 + .12 * Math.sin(t * 31)));
    if (this.halo.visible) { this.halo.rotation.y = t * 1.3; this.halo.rotation.x = t * .7; }
    if (R() < dt * (5 + this.lanternLv * 3)) FX.add.spawn(this.lanPos.x + RS(.05), this.lanPos.y, this.lanPos.z + RS(.05), RS(.3), R(.4, 1.2), RS(.3), R(.6, 1.4), R(.035, .07), 5 * ll.c[0], 3.2 * ll.c[1], 1.6 * ll.c[2], -.5, .6);
    if (this.lanternLv >= 1) { this.orbT += dt * 3; for (let i = 0; i < this.lanternLv; i++) { const a = this.orbT + i * TAU / this.lanternLv; FX.add.spawn(this.lanPos.x + Math.cos(a) * .24, this.lanPos.y + Math.sin(a * 1.3) * .08, this.lanPos.z + Math.sin(a) * .24, 0, 0, 0, .09, .05, 6, 5, 3.4, 0, 0); } }
    this.simCloak(dt);
  }
}
let hero = null;
