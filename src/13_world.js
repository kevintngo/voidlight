// =====================================================================================
//  WORLD OBJECTS: blast doors, supply caches, breakable cargo, pickups, projectiles, traps
// =====================================================================================
const PARTS = {};
function cachedPart(key, fn) { return PARTS[key] || (PARTS[key] = buildPart(fn)); }
function addObst(d, x, z, r) { const c = cellOf(z) * d.W + cellOf(x), o = { x, z, r, on: true }; (d.obst[c] || (d.obst[c] = [])).push(o); return o; }
class Door {
  constructor(d, s) {
    this.idx = d.doors.length; this.c1 = s.c1; this.c2 = s.c2; this.x = s.x * TILE; this.z = s.z * TILE; this.rot = s.ax ? HPI : 0; this.exit = s.exit; this.vault = s.vault; this.locked = !!s.exit; this.open = 0; this.unsealT = -1;
    d.doorAt[s.c1] = d.doorAt[s.c2] = this.idx + 1; d.doorBlock[s.c1] = d.doorBlock[s.c2] = 1;
    const leaf = cachedPart('doorLeaf', k => { k.box('iron', 0, 1.3, 0, 1.84, 2.56, .26).box('hazard', 0, .5, .135, 1.84, .34, .02).box('hazard', 0, .5, -.135, 1.84, .34, .02).box('trim', 0, 1.8, .135, 1.2, .5, .03).box('trim', 0, 1.8, -.135, 1.2, .5, .03).box('steel', 0, 1.3, 0, 1.9, .12, .3); });
    this.grp = new Group(); this.grp.position.set(this.x, 0, this.z); this.grp.rotation.y = this.rot;
    this.L = partObj(leaf); this.R = partObj(leaf); this.grp.add(this.L, this.R);
    this.lights = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const m = new Mesh(G.box, this.locked ? MATS.gRed.m : MATS.gAccent.m); m.scale.set(.5, .07, .05); m.position.set(sx * .9, 2.42, sz * .16); this.grp.add(m); this.lights.push(m); }
    d.group.add(this.grp); this.pose();
  }
  pose() { const e = this.open * this.open * (3 - 2 * this.open); this.L.position.x = -(.92 + .83 * e); this.R.position.x = .92 + .83 * e; this.L.scale.x = this.R.scale.x = 1 - .85 * e; this.lights[0].position.x = this.lights[1].position.x = this.L.position.x; this.lights[2].position.x = this.lights[3].position.x = this.R.position.x; for (const l of this.lights) l.scale.x = .5 * (1 - .85 * e); }
  unseal() { if (!this.locked || this.unsealT >= 0) return; this.unsealT = 0; SFX.play('unseal', this.x, this.z, 1); HUD.toast('BLAST DOOR UNSEALING'); FX.shake(.25); }
  update(dt) {
    const d = deck, h = hero; let near = false;
    if (this.unsealT >= 0 && this.locked) {
      this.unsealT += dt; if (R() < dt * 30) FX.soft.spawn(this.x + RS(1.8), R(.1, 2.6), this.z + RS(1.8), RS(1), R(.3, 1.2), RS(1), R(.5, 1.1), R(.5, 1), .2, .2, .22, 0, 2);
      const on = Math.sin(this.unsealT * 30) > 0; for (const l of this.lights) l.material = on ? MATS.gAccent.m : MATS.gRed.m;
      if (this.unsealT > 1.1) { this.locked = false; for (const l of this.lights) l.material = MATS.gAccent.m; FX.spark(this.x, 2.4, this.z, 24, 7, 5, 2, 6, .7); Lights.flash(this.x, 2, this.z, d.theme.accent[0], d.theme.accent[1], d.theme.accent[2], 40, .4, 10); }
    }
    if (!this.locked) {
      if (dist2(h.x, h.z, this.x, this.z) < 3.5 * 3.5 && h.state !== 'ride') near = true;
      else for (const m of d.monsters) if (m.active && m.alive && dist2(m.x, m.z, this.x, this.z) < 2.9 * 2.9) { near = true; break; }
    } else if (this.exit && h.hasKey && dist2(h.x, h.z, this.x, this.z) < 3.6 * 3.6) this.unseal();
    const o = this.open; this.open = clamp(o + (near ? 1 : -1) * dt * 2.6, 0, 1);
    if (o === 0 && this.open > 0) { SFX.play('door', this.x, this.z, .8); FX.puff(this.x, .2, this.z, 6, .18, 2, .6, .5); }
    if (this.open !== o || o === 0) { const b = this.open < .62 ? 1 : 0; d.doorBlock[this.c1] = d.doorBlock[this.c2] = b; this.pose(); }
  }
  dispose() { }
}
class Cache {
  constructor(d, s) {
    this.x = s.x; this.z = s.z; this.rich = s.rich; this.opened = false; this.t = 0; this.mimic = !s.rich && d.depth > 1 && R() < .12; this.obst = addObst(d, s.x, s.z, .52);
    const base = cachedPart('cacheBase', k => { k.boxB('steel', 0, 0, 0, 1, .5, .64).boxB('trim', -.36, 0, 0, .08, .52, .68).boxB('trim', .36, 0, 0, .08, .52, .68).box('gAccent', 0, .42, .325, .5, .04, .01).box('iron', 0, .25, .33, .14, .16, .03); });
    const lid = cachedPart('cacheLid', k => { k.boxB('steel', 0, 0, .32, 1.02, .14, .66).boxB('trim', -.36, 0, .32, .08, .16, .7).boxB('trim', .36, 0, .32, .08, .16, .7).box('relief', 0, .145, .32, .3, .01, .3); });
    this.grp = new Group(); this.grp.position.set(s.x, 0, s.z); this.grp.rotation.y = s.rot || 0; this.grp.add(partObj(base)); this.lid = partObj(lid); this.lid.position.set(0, .5, -.32); this.grp.add(this.lid); d.group.add(this.grp);
  }
  update(dt) {
    const h = hero;
    if (!this.opened) { if (!h.dead && dist2(h.x, h.z, this.x, this.z) < 1.55 * 1.55) this.openUp(); else if (R() < dt * 1.5) { const a = deck.theme.accent; FX.add.spawn(this.x + RS(.4), .6, this.z + RS(.3), 0, R(.3, .8), 0, R(.6, 1.2), .06, a[0] * 5, a[1] * 5, a[2] * 5, 0, .3); } }
    else if (this.t < 1) { this.t = Math.min(1, this.t + dt * 2.6); this.lid.rotation.x = -1.9 * easeOut(this.t); }
  }
  openUp() {
    if (this.mimic) return this.spring();
    this.opened = true; const d = deck, a = d.theme.accent; SFX.play('cache', this.x, this.z, .9); FX.burst(this.x, .7, this.z, 22, a[0] * 5 + 1, a[1] * 5 + 1, a[2] * 5 + 1, 4, .8, .14); Lights.flash(this.x, 1, this.z, a[0], a[1], a[2], 22, .4, 8);
    dropLoot(d, this.x, this.z, this.rich ? 16 + (R(10) | 0) : 5 + (R(8) | 0), this.rich ? 1 : .35 + (hero.hp < hero.maxHp * .6 ? .3 : 0), true);
  }
  spring() {
    const d = deck; this.opened = true; this.obst.on = false; d.blocked[cellOf(this.z) * d.W + cellOf(this.x)] = 0; d.group.remove(this.grp);
    const m = spawnMonster(d, 'mimic', this.x, this.z, false); m.aware = true; m.state = 'stagger'; m.st = 0; m.active = true; m.yaw = Math.atan2(hero.x - this.x, hero.z - this.z);
    SFX.play('shriek', this.x, this.z, .9, .6); FX.burst(this.x, .6, this.z, 20, 6, .6, .3, 4, .6); FX.shake(.25); HUD.toast('A MIMIC!');
  }
  dispose() { }
}
class Breakable {
  constructor(d, s, idx, mesh) { this.type = s.type; this.x = s.x; this.z = s.z; this.rot = s.rot; this.cx = s.cx; this.cz = s.cz; this.idx = idx; this.mesh = mesh; this.r = s.type === 'drum' ? .46 : .62; this.hp = s.type === 'drum' ? 1 : 2; this.alive = true; this.fuse = -1; this.jit = 0; this.obst = addObst(d, s.x, s.z, this.r); this.write(1); }
  write(sc) { _e1.set(0, this.rot, 0); _q1.setFromEuler(_e1); if (this.type === 'drum') _m1.compose(_v1.set(this.x + RS(this.jit), 0, this.z + RS(this.jit)), _q1, _v2.set(.42 * sc, 1.12 * sc, .42 * sc)); else _m1.compose(_v1.set(this.x + RS(this.jit), .475 * sc, this.z + RS(this.jit)), _q1, _v2.set(.95 * sc, .95 * sc, .95 * sc)); this.mesh.setMatrixAt(this.idx, _m1); this.mesh.instanceMatrix.needsUpdate = true; }
  hit(dmg, sx, sz) {
    if (!this.alive) return;
    if (this.type === 'drum') { if (this.fuse < 0) { this.fuse = dmg > 5 ? .16 : .6; Tele.circle(this.x, this.z, 2.7, this.fuse, 5, 1.5, .3); Dangers.circle(this.x, this.z, 2.9, this.fuse, .15, this); SFX.play('fuse', this.x, this.z, .7); } return; }
    this.hp -= dmg; this.jit = .06; SFX.play('crack', this.x, this.z, .6, R(.9, 1.2)); FX.puff(this.x, .6, this.z, 3, .2, 1.5, .5, .4);
    if (this.hp <= 0) this.smash();
  }
  remove() { this.alive = false; this.obst.on = false; deck.blocked[this.cz * deck.W + this.cx] = 0; this.jit = 0; this.write(0); }
  smash() { this.remove(); FX.gibs('plank', this.x, .5, this.z, 7, 4.5); FX.puff(this.x, .4, this.z, 8, .2, 2.4, .8, .7); SFX.play('smash', this.x, this.z, .8); if (R() < .4) dropLoot(deck, this.x, this.z, 1 + (R(3) | 0), .04); }
  explode() {
    this.remove(); const d = deck, h = hero; FX.explosion(this.x, .7, this.z, 1.25); FX.gibs('scrap', this.x, .6, this.z, 8, 8); SFX.play('boom', this.x, this.z, 1);
    for (const m of d.monsters) if (m.alive && dist2(m.x, m.z, this.x, this.z) < (2.7 + m.r) * (2.7 + m.r)) m.hurt(4, this.x, this.z, 9, true);
    if (d.boss && d.boss.alive && dist2(d.boss.x, d.boss.z, this.x, this.z) < (2.7 + d.boss.r) * (2.7 + d.boss.r)) d.boss.hurt(4, this.x, this.z, 0, true);
    if (dist2(h.x, h.z, this.x, this.z) < 2.75 * 2.75) h.hurt(1, this.x, this.z);
    for (const b of d.breakables) if (b.alive && b !== this && dist2(b.x, b.z, this.x, this.z) < 3 * 3) b.hit(9, this.x, this.z);
  }
  update(dt) {
    if (this.jit > 0) { this.jit = Math.max(0, this.jit - dt * .3); this.write(1); }
    if (this.fuse >= 0) { this.fuse -= dt; this.jit = .035; if (R() < dt * 40) FX.add.spawn(this.x + RS(.3), 1.15, this.z + RS(.3), RS(1), R(1, 3), RS(1), .3, .08, 8, 3, .6, 6, 1); if (this.fuse <= 0) { this.fuse = -1; this.explode(); } }
  }
}
function makeBreakableMeshes(d) {
  const out = {}, by = { crate: [], drum: [] }; for (const s of d.breakSpecs) by[s.type].push(s);
  for (const type in by) {
    const list = by[type]; if (!list.length) continue;
    const mesh = new InstancedMesh(type === 'crate' ? G.box : G.cyl12, MATS[type].m, list.length); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; d.group.add(mesh); out[type] = mesh;
    list.forEach((s, i) => d.breakables.push(new Breakable(d, s, i, mesh)));
  }
  return out;
}
// ---- credits: instanced coins that pop, bounce, settle and fly to the knight
const Coins = {
  cap: 260, items: [], mesh: null, chain: 0, chainT: 0,
  init() { this.mesh = new InstancedMesh(G.cyl8, MATS.brass.m, this.cap); this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.instanceMatrix.setUsage(); scene.add(this.mesh); },
  clear() { this.items.length = 0; this.mesh.count = 0; },
  spawn(x, z, pop = 1) { if (this.items.length >= this.cap) return; const a = R(TAU), s = R(1, 4) * pop; this.items.push({ x, y: .6, z, vx: Math.cos(a) * s, vy: R(4, 7.5) * pop, vz: Math.sin(a) * s, t: 0, spin: R(TAU), mag: false }); },
  update(dt) {
    const h = hero, it = this.items; this.chainT -= dt; if (this.chainT <= 0) this.chain = 0;
    for (let i = it.length - 1; i >= 0; i--) {
      const c = it[i]; c.t += dt; c.spin += dt * 7;
      const dx = h.x - c.x, dz = h.z - c.z, dd = Math.hypot(dx, dz);
      if (c.t > .45 && dd < 3.9 && !h.dead && h.state !== 'ride') c.mag = true;
      if (c.mag) { const sp = 6 + c.t * 9; c.x += dx / (dd || 1) * sp * dt; c.z += dz / (dd || 1) * sp * dt; c.y = damp(c.y, 1, 8, dt); if (dd < .55) { h.credits++; this.chain = Math.min(12, this.chain + 1); this.chainT = .6; SFX.play('coin', c.x, c.z, .5, 1 + this.chain * .06); FX.glow(c.x, c.y, c.z, .5, 7, 5, 1.6, .12); it[i] = it[it.length - 1]; it.pop(); continue; } }
      else { c.vy -= 20 * dt; const ox = c.x, oz = c.z; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; if (deckSolidAt(cellOf(c.x), cellOf(c.z))) { c.x = ox; c.z = oz; c.vx *= -.5; c.vz *= -.5; } if (c.y < .12) { c.y = .12; c.vy = c.vy < -2 ? -c.vy * .4 : 0; c.vx *= .6; c.vz *= .6; } }
    }
    const n = it.length; this.mesh.count = n;
    for (let i = 0; i < n; i++) { const c = it[i]; _e1.set(HPI * .7, c.spin, 0); _q1.setFromEuler(_e1); _m1.compose(_v1.set(c.x, c.y, c.z), _q1, _v2.set(.11, .03, .11)); this.mesh.setMatrixAt(i, _m1); }
    if (n) this.mesh.instanceMatrix.needsUpdate = true;
  }
};
function dropLoot(d, x, z, credits, medChance, pop) {
  for (let i = 0; i < credits; i++) Coins.spawn(x + RS(.2), z + RS(.2), pop ? 1.2 : 1);
  let mc = medChance; while (mc > 0) { if (R() < mc) { const p = openSpot(d, x + RS(.5), z + RS(.5)); d.pickups.push(new Pickup(d, 'med', p[0], p[1], true)); } mc -= 1; }
}
function openSpot(d, x, z) {      // loot must land where the knight can reach it
  const W = d.W, c = cellOf(z) * W + cellOf(x); if (c >= 0 && c < d.N && !d.solid[c] && !d.blocked[c] && !d.voidc[c]) return [x, z];
  for (let r = 1; r < 5; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) { const gx = cellOf(x) + dx, gz = cellOf(z) + dz; if (gx < 1 || gz < 1 || gx >= W - 1 || gz >= d.H - 1) continue; const n = gz * W + gx; if (!d.solid[n] && !d.blocked[n] && !d.voidc[n]) return [cellC(gx), cellC(gz)]; }
  return [x, z];
}
class Pickup {
  constructor(d, kind, x, z, pop) {
    this.kind = kind; this.x = x; this.z = z; this.y = pop ? .4 : 1.15; this.vy = pop ? 6 : 0; this.t = 0; this.dead = false; this.pop = !!pop;
    if (kind === 'relic') this.sub = (d.relicCount = (d.relicCount || 0) + 1, (hero && (hero.bladeLv + hero.lanternLv + d.relicCount) % 2 === 0) ? 'blade' : 'lantern');
    const parts = kind === 'med' ? cachedPart('pkMed', k => { k.cyl('glass', 0, -.14, 0, .09, .28, 8).cyl('gGreen', 0, -.1, 0, .05, .2, 6).cyl('steel', 0, .14, 0, .1, .05, 8).cyl('steel', 0, -.18, 0, .1, .05, 8).box('gGreen', 0, 0, .1, .1, .03, .01).box('gGreen', 0, 0, .1, .03, .1, .01); })
      : kind === 'key' ? cachedPart('pkKey', k => { k.ring('brass', 0, .22, 0, .14, true, 0, 0, 0, .035).box('brass', 0, -.1, 0, .05, .5, .04).box('brass', .08, -.28, 0, .14, .05, .04).box('brass', .06, -.16, 0, .1, .05, .04).geo(G.oct, 'gAccent', 0, .22, 0, .07, .1, .07); })
        : this.sub === 'blade' ? cachedPart('pkBlade', k => { k.geo(G.oct, 'gCold', 0, 0, 0, .06, .5, .02).box('brass', 0, -.32, 0, .26, .04, .05).cyl('steel', 0, -.5, 0, .025, .18, 6).ring('brass', 0, 0, 0, .34, false, 0, 0, 0, .012); })
          : cachedPart('pkLant', k => { k.sph('gHot', 0, 0, 0, .12).ring('brass', 0, 0, 0, .2, true, HPI, 0, 0, .025).ring('brass', 0, 0, 0, .2, true, 0, 0, 0, .025).ring('brass', 0, 0, 0, .3, false, .6, 0, 0, .012); });
    this.obj = partObj(parts); for (const m of this.obj.children) m.castShadow = false; this.obj.position.set(x, this.y, z); if (kind === 'key') this.obj.scale.setScalar(1.5); d.group.add(this.obj);
  }
  update(dt) {
    const h = hero, d = deck; this.t += dt;
    if (this.pop) { this.vy -= 18 * dt; this.y += this.vy * dt; if (this.y < .7) { this.y = .7; this.vy = this.vy < -2 ? -this.vy * .35 : 0; if (this.vy === 0) this.pop = false; } }
    const base = this.kind === 'relic' ? 1.45 : this.kind === 'key' ? 1.2 : .7; if (!this.pop) this.y = damp(this.y, base + Math.sin(this.t * 2.2) * .1, 6, dt);
    this.obj.position.set(this.x, this.y, this.z); this.obj.rotation.y = this.t * (this.kind === 'med' ? 1.5 : 2.2);
    if (R() < dt * 6) { const c = this.kind === 'med' ? [.6, 5, 1.2] : this.kind === 'relic' ? [3, 4, 7] : [d.theme.accent[0] * 5, d.theme.accent[1] * 5, d.theme.accent[2] * 5]; FX.add.spawn(this.x + RS(.25), this.y + RS(.2), this.z + RS(.25), 0, R(.2, .7), 0, R(.5, 1), .06, c[0], c[1], c[2], 0, .3); }
    if (h.dead || h.state === 'ride' || this.t < .35) return;
    const rr = this.kind === 'relic' ? 1.6 : 1.25;
    if (dist2(h.x, h.z, this.x, this.z) < rr * rr) {
      if (this.kind === 'med') { if (h.med >= 6) { if (h.hp < h.maxHp) { h.heal(3); SFX.play('heal', this.x, this.z, .8); } else return; } else { h.med++; SFX.play('pickup', this.x, this.z, .8); HUD.toast('MED-CELL'); } }
      else if (this.kind === 'key') { h.hasKey = true; SFX.play('key', this.x, this.z, 1); HUD.toast('COMMAND KEY ACQUIRED'); FX.burst(this.x, 1.2, this.z, 30, 6, 5, 2, 5, .9); Lights.flash(this.x, 1.4, this.z, 1, .9, .5, 30, .5, 10); }
      else {
        if (this.sub === 'blade' && h.bladeLv < BLADE_LV.length - 1) { h.bladeLv++; HUD.toast('BLADE REFORGED: ' + BLADE_LV[h.bladeLv].name, 3.2); }
        else if (h.lanternLv < LANT_LV.length - 1) { h.lanternLv++; HUD.toast('LANTERN REKINDLED: ' + LANT_LV[h.lanternLv].name, 3.2); }
        else if (h.bladeLv < BLADE_LV.length - 1) { h.bladeLv++; HUD.toast('BLADE REFORGED: ' + BLADE_LV[h.bladeLv].name, 3.2); }
        else { h.maxHp = Math.min(10, h.maxHp + 1); HUD.toast('VITALITY RESTORED', 3); }
        if ((h.bladeLv + h.lanternLv) % 3 === 0) h.maxHp = Math.min(10, h.maxHp + 1);
        h.hp = h.maxHp; h.applyUpgrades(); SFX.play('relic', this.x, this.z, 1); FX.slowmo(.5, .3); game.flash = .5; FX.burst(this.x, 1.4, this.z, 50, 5, 6, 8, 6, 1.1, .16); Lights.flash(this.x, 1.6, this.z, .8, .9, 1, 60, .7, 14);
      }
      this.dead = true; d.group.remove(this.obj);
    }
  }
  dispose() { }
}
// ---- projectiles: slow, bright, deflectable bolts; lobbed pods; lingering fire
const Bolts = {
  cap: 320, mesh: null,
  init() { const m = new MeshBasicMaterial(); this.mesh = new InstancedMesh(G.sphLo, m, this.cap); this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.instanceMatrix.setUsage(); this.mesh.setColorAt(0, _c1.setRGB(1, 1, 1)); scene.add(this.mesh); },
  draw(list) {
    const n = Math.min(this.cap, list.length); this.mesh.count = n;
    for (let i = 0; i < n; i++) { const p = list[i], s = p.r * (1 + .15 * Math.sin(uTime.value * 30 + i)); _e1.set(0, Math.atan2(p.vx, p.vz), 0); _q1.setFromEuler(_e1); _m1.compose(_v1.set(p.x, p.y, p.z), _q1, _v2.set(s * .8, s * .8, s * (p.kind === 'lob' ? .8 : 1.7))); this.mesh.setMatrixAt(i, _m1); this.mesh.setColorAt(i, _c1.setRGB(p.col[0] * .8, p.col[1] * .8, p.col[2] * .8)); }
    if (n) { this.mesh.instanceMatrix.needsUpdate = true; this.mesh.instanceColor.needsUpdate = true; }
  }
};
function spawnBolt(d, x, y, z, vx, vz, o) {
  const p = { x, y, z, vx, vz, r: o.big ? .27 : .21, team: 1, deflectable: true, col: o.col || [7, .9, .4], owner: o.owner || null, kind: o.kind || 'bolt', homing: !!o.homing, t: 0, dead: false,
    deflect(h) { const ow = this.owner, sp = Math.hypot(this.vx, this.vz) * 1.7; let dx, dz; if (ow && ow.alive) { dx = ow.x - this.x; dz = ow.z - this.z; } else { dx = -this.vx; dz = -this.vz; } const l = Math.hypot(dx, dz) || 1; this.vx = dx / l * sp; this.vz = dz / l * sp; this.team = 0; this.homing = false; this.col = BLADE_LV[h.bladeLv].c; this.t = 0; } };
  d.projectiles.push(p); return p;
}
function spawnLob(d, x, y, z, tx, tz, T, rad, dmg, col) { d.projectiles.push({ x, y, z, x0: x, y0: y, z0: z, tx, tz, T, rad, dmg, vx: tx - x, vz: tz - z, r: .26, team: 1, deflectable: false, col, kind: 'lob', t: 0, dead: false }); }
function updateProjectiles(dt) {
  const d = deck, h = hero, list = d.projectiles, W = d.W;
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i]; p.t += dt;
    if (p.kind === 'lob') {
      const k = p.t / p.T; p.x = lerp(p.x0, p.tx, k); p.z = lerp(p.z0, p.tz, k); p.y = lerp(p.y0, .2, k) + Math.sin(k * PI) * 3.2; FX.add.spawn(p.x, p.y, p.z, RS(.3), RS(.3), RS(.3), .4, .1, p.col[0], p.col[1], p.col[2], 0, 1);
      if (k >= 1) { p.dead = true; FX.burst(p.tx, .4, p.tz, 26, p.col[0], p.col[1], p.col[2], 4, 1, .16); FX.smoke(p.tx, .3, p.tz, 6, .5, 1.3, .6, 1.6, .7, p.col[0] * .16, p.col[1] * .16, p.col[2] * .16); SFX.play('splat', p.tx, p.tz, .8); FX.splat(p.tx, p.tz, 2.2, p.col[0] * .06, p.col[1] * .06, p.col[2] * .06); if (dist2(h.x, h.z, p.tx, p.tz) < (p.rad + h.r) * (p.rad + h.r)) h.hurt(p.dmg, p.tx, p.tz); }
    } else {
      if (p.homing && p.t < 3.2 && !h.dead) { const want = Math.atan2(h.x - p.x, h.z - p.z), cur = Math.atan2(p.vx, p.vz), sp = Math.hypot(p.vx, p.vz), na = cur + clamp(angDiff(cur, want), -1.3 * dt, 1.3 * dt); p.vx = Math.sin(na) * sp; p.vz = Math.cos(na) * sp; }
      p.x += p.vx * dt; p.z += p.vz * dt;
      if (R() < dt * 34) FX.add.spawn(p.x + RS(.06), p.y + RS(.06), p.z + RS(.06), -p.vx * .05, R(.2), -p.vz * .05, .28, p.r * .8, p.col[0] * .7, p.col[1] * .7, p.col[2] * .7, 0, 1);
      const gx = cellOf(p.x), gz = cellOf(p.z), c = gz * W + gx; let hit = gx < 0 || gz < 0 || gx >= W || gz >= d.H || d.solid[c] === 1 || d.doorBlock[c] === 1 || p.t > 7;
      if (!hit) {
        if (p.team === 1) { if (!h.dead && h.state !== 'ride' && dist2(p.x, p.z, h.x, h.z) < (p.r + h.r) * (p.r + h.r)) { if (h.iT <= 0 || h.state !== 'dash') { h.hurt(1, p.x - p.vx, p.z - p.vz); hit = true; } } }
        else {
          for (const m of d.monsters) if (m.alive && !m.untouchable && dist2(p.x, p.z, m.x, m.z) < (p.r + m.r) * (p.r + m.r)) { m.hurt(2 + h.bladeLv * .6, p.x - p.vx, p.z - p.vz, 6, true); hit = true; break; }
          const bs = d.boss; if (!hit && bs && bs.alive && !bs.untouchable && dist2(p.x, p.z, bs.x, bs.z) < (p.r + bs.r) * (p.r + bs.r)) { bs.hurt(2 + h.bladeLv * .6, p.x - p.vx, p.z - p.vz, 0, true); hit = true; }
        }
      }
      if (hit) { p.dead = true; FX.spark(p.x, p.y, p.z, 8, p.col[0], p.col[1], p.col[2], 5, .4, .09); FX.glow(p.x, p.y, p.z, 1.1, p.col[0], p.col[1], p.col[2], .1); if (p.kind === 'fire') d.zones.push({ x: p.x, z: p.z, r: 1.15, t: 0, dur: 2.6, tick: 0 }); else if (p.kind === 'acid') FX.splat(p.x, p.z, 1.3, .1, .3, .03); }
    }
    if (p.dead) { list[i] = list[list.length - 1]; list.pop(); }
  }
  Bolts.draw(list);
  const zs = d.zones;
  for (let i = zs.length - 1; i >= 0; i--) {
    const z = zs[i]; if (z.t === 0) { Dangers.circle(z.x, z.z, z.r, 0, z.dur, z); FX.burn(z.x, z.z, z.r * 1.6); } z.t += dt; z.tick -= dt;
    if (R() < dt * 40) FX.add.spawn(z.x + RS(z.r * .8), .1, z.z + RS(z.r * .8), RS(.3), R(1, 2.6), RS(.3), R(.3, .7), R(.12, .24), 7, 2.4, .4, -.5, .5);
    if (z.tick <= 0 && dist2(h.x, h.z, z.x, z.z) < (z.r + .2) * (z.r + .2)) { if (h.hurt(1, z.x, z.z)) z.tick = .6; }
    if ((Post.frame & 7) === 0) Lights.flash(z.x, .6, z.z, 1, .45, .12, 9, .2, 6);
    if (z.t > z.dur) { zs[i] = zs[zs.length - 1]; zs.pop(); }
  }
}
// ---- traps: laser grids, crusher pistons, vent bursts, arc pylons, a sweeping cutter beam, egg clusters
function hazardStatic(k, s) {
  const t = s.type;
  if (t === 'laser') { k.at(s.x, 0, s.z, s.alongX ? 0 : HPI); for (const e of [-1, 1]) { k.boxB('iron', 0, 0, e * 1.9, .3, 1.9, .2).box('hazard', 0, 1.95, e * 1.9, .34, .1, .24); for (const y of [.55, 1.05, 1.55]) k.sph('gRed', 0, y, e * 1.77, .05); } }
  else if (t === 'crusher') { k.at(s.x, 0, s.z, 0).box('hazard', 0, .014, 0, 1.8, .02, 1.8); for (const sx of [-.9, .9]) for (const sz of [-.9, .9]) k.boxB('iron', sx, 0, sz, .14, 3.4, .14); for (const e of [-.9, .9]) k.box('iron', 0, 3.4, e, 1.94, .16, .14).box('iron', e, 3.4, 0, .14, .16, 1.94); k.cyl('steel', 0, 3.1, 0, .16, .4, 8); }
  else if (t === 'vent') { k.at(s.x, 0, s.z, 0).box('grate', 0, .02, 0, 1.3, .04, 1.3); for (const e of [-.68, .68]) k.box('iron', 0, .03, e, 1.44, .07, .08).box('iron', e, .03, 0, .08, .07, 1.44); }
  else if (t === 'arc') { for (const p of [[s.x, s.z], [s.x2, s.z2]]) { k.at(p[0], 0, p[1], 0).cyl('iron', 0, 0, 0, .3, .2, 8).beam('steel', 0, .2, 0, 0, 1.25, 0, .07, 6); for (let i = 0; i < 3; i++) k.ring('trim', 0, .5 + i * .26, 0, .17, true, HPI, 0, 0, .03); k.sph('gCold', 0, 1.36, 0, .12); B.obst(p[0], p[1], .3); } }
  else if (t === 'cutter') { k.at(s.x, 0, s.z, 0).cyl('iron', 0, 0, 0, .62, .5, 8, 0, 0, .8).cyl('hazard', 0, .5, 0, .5, .1, 8); B.obst(s.x, s.z, .66); }
}
class Hazard {
  constructor(d, s) {
    this.s = s; this.type = s.type; this.x = s.x; this.z = s.z; this.ph = s.ph || 0; this.alive = true; this.strikable = s.type === 'eggs'; this.obj = null; this.dng = null; this.hitCd = 0; this.sfxT = 0; this.was = 0; this.a = s.ph || 0; this.t = 0;
    if (s.type === 'crusher') { this.obj = partObj(cachedPart('crushHead', k => { k.boxB('iron', 0, 0, 0, 1.66, .55, 1.66).box('hazard', 0, .01, 0, 1.68, .04, 1.68).cyl('steel', 0, .55, 0, .14, 2.6, 8).boxB('trim', 0, .5, 0, 1.3, .1, 1.3); })); this.obj.position.set(s.x, 2.4, s.z); d.group.add(this.obj); }
    else if (s.type === 'cutter') { this.obj = partObj(cachedPart('cutHead', k => { k.cyl('steel', 0, 0, 0, .34, .36, 8).box('iron', 0, .2, .3, .2, .16, .5).sph('gRed', 0, .2, .56, .08).cyl('trim', 0, .36, 0, .2, .08, 8); })); this.obj.position.set(s.x, .6, s.z); d.group.add(this.obj); }
    else if (s.type === 'eggs') { this.obj = partObj(cachedPart('eggs', k => { const pts = [[0, 0, 1], [.42, .2, .8], [-.36, .3, .85], [.1, -.42, .7], [-.3, -.3, .6]]; for (const p of pts) { k.tint(.9, .8, 1).sph('resin', p[0], .34 * p[2], p[1], .26 * p[2], .4 * p[2], .26 * p[2]).tint(1).sph('gViolet', p[0], .5 * p[2], p[1] + .2 * p[2], .05); } k.sph('resin', 0, .05, 0, .7, .1, .7); })); this.obj.position.set(s.x, 0, s.z); this.obj.rotation.y = R(TAU); d.group.add(this.obj); this.obst = addObst(d, s.x, s.z, .55); this.fuse = -1; }
  }
  activate() { }
  dispose() { }
  near() { return dist2(hero.x, hero.z, this.x, this.z) < 26 * 26; }
  hitHero(dmg, opt) { if (this.hitCd <= 0 && hero.hurt(dmg, this.x, this.z, opt)) this.hitCd = .5; }
  window(P, on0, on1, mk) {     // keep one Danger entry describing the next (or current) live window
    const cyc = (game.t + this.ph) % P, now = game.t; let st = now - cyc + on0; if (cyc > on1) st += P;
    if (!this.dng || this.dng.until < now) { this.dng = mk(st - now, on1 - on0); }
    return cyc >= on0 && cyc < on1;
  }
  struck() {
    if (!this.alive) return; this.alive = false; this.obst.on = false; deck.blocked[this.s.cz * deck.W + this.s.cx] = 0; deck.group.remove(this.obj);
    FX.gibs('gib', this.x, .5, this.z, 12, 4, 1, 1.2, .6, 1.6); FX.splat(this.x, this.z, 2.4, .25, .08, .32); FX.burst(this.x, .6, this.z, 18, 3.5, 1, 6, 4, .6); SFX.play('splat', this.x, this.z, .8);
  }
  update(dt) {
    if (!this.alive) return; const s = this.s, h = hero, t = game.t; this.hitCd -= dt; this.sfxT -= dt;
    if (!this.near()) { if (this.obj && this.type === 'crusher') this.obj.position.y = 2.4; return; }
    if (this.type === 'laser') {
      const P = 3.8, on = this.window(P, 1.9, 3.5, (dl, du) => Dangers.strip(s.alongX ? this.x : this.x - 2, s.alongX ? this.z - 2 : this.z, s.alongX ? this.x : this.x + 2, s.alongX ? this.z + 2 : this.z, .7, dl, du, this));
      const cyc = (t + this.ph) % P, warn = cyc > 1.35 && cyc < 1.9, ax = s.alongX;
      if (on || warn) for (const y of [.55, 1.05, 1.55]) { const k = on ? 1 : .12 + .1 * Math.sin(t * 40); if (ax) Arcs.line(this.x, y, this.z - 1.77, this.x, y, this.z + 1.77, 7 * k, .5 * k, .3 * k, on ? 2 : 1); else Arcs.line(this.x - 1.77, y, this.z, this.x + 1.77, y, this.z, 7 * k, .5 * k, .3 * k, on ? 2 : 1); }
      if (on) { if (!this.was) SFX.play('laser', this.x, this.z, .5); const dp = ax ? Math.abs(h.x - this.x) : Math.abs(h.z - this.z), da = ax ? Math.abs(h.z - this.z) : Math.abs(h.x - this.x); if (dp < .34 && da < 1.9) this.hitHero(1); if (R() < dt * 20) FX.glow(ax ? this.x : this.x + RS(1.7), R(.5, 1.6), ax ? this.z + RS(1.7) : this.z, .35, 7, .5, .3, .08); }
      this.was = on;
    } else if (this.type === 'crusher') {
      const P = 2.8, cyc = (t + this.ph) % P; this.window(P, 1.72, 2.05, (dl, du) => Dangers.circle(this.x, this.z, 1.05, dl, du, this));
      let y = 2.4; if (cyc > 1.35 && cyc < 1.75) y = 2.4 + RS(.04); else if (cyc >= 1.75 && cyc < 1.85) y = lerp(2.4, .04, (cyc - 1.75) / .1); else if (cyc >= 1.85 && cyc < 2.1) y = .04; else if (cyc >= 2.1) y = lerp(.04, 2.4, (cyc - 2.1) / .7);
      this.obj.position.y = y; const down = cyc >= 1.83 && cyc < 2.1;
      if (down && !this.was) { SFX.play('slam', this.x, this.z, .7, 1.1); FX.shake(dist2(h.x, h.z, this.x, this.z) < 100 ? .22 : 0); FX.puff(this.x, .1, this.z, 8, .2, 3, .6, .5); FX.spark(this.x, .1, this.z, 10, 7, 4, 1.5, 5, .4); if (Math.abs(h.x - this.x) < 1 && Math.abs(h.z - this.z) < 1) this.hitHero(2); }
      this.was = down;
    } else if (this.type === 'vent') {
      const P = 3.6, th = deck.theme, cyc = (t + this.ph) % P, on = this.window(P, 2.3, 3.4, (dl, du) => Dangers.circle(this.x, this.z, 1, dl, du, this)), warn = cyc > 1.6 && cyc < 2.3, f = th.flame;
      const cold = th.id === 'cryo', bio = th.id === 'hydro' || th.id === 'hive';
      if (warn && R() < dt * 12) FX.soft.spawn(this.x + RS(.4), .1, this.z + RS(.4), RS(.3), R(.6, 1.4), RS(.3), .6, .5, .22, .22, .24, 0, 1);
      if (on) {
        if (!this.was) SFX.play('vent', this.x, this.z, .7);
        for (let i = 0; i < 3; i++) { if (cold) FX.soft.spawn(this.x + RS(.3), .1, this.z + RS(.3), RS(.8), R(4, 8), RS(.8), R(.4, .8), R(.6, 1.2), .5, .6, .7, 0, 1.5); else if (bio) FX.add.spawn(this.x + RS(.3), .1, this.z + RS(.3), RS(.9), R(4, 8), RS(.9), R(.4, .8), R(.15, .3), .8, 5, 1.6, 2, 1.5); else FX.add.spawn(this.x + RS(.3), .1, this.z + RS(.3), RS(.8), R(5, 10), RS(.8), R(.3, .6), R(.2, .42), f[0] * 1.3, f[1] * 1.3, f[2] * 1.3, -1, 1.5); }
        if ((Post.frame & 3) === 0) Lights.flash(this.x, 1.2, this.z, cold ? .5 : bio ? .3 : f[0] / 6, cold ? .7 : bio ? 1 : f[1] / 6, cold ? 1 : bio ? .5 : f[2] / 6, 18, .12, 8);
        if (dist2(h.x, h.z, this.x, this.z) < .95 * .95) this.hitHero(1, cold ? { chill: true } : null);
      }
      this.was = on;
    } else if (this.type === 'arc') {
      const P = 4.2, cyc = (t + this.ph) % P, on = this.window(P, 2.6, 3.9, (dl, du) => Dangers.strip(this.x, this.z, s.x2, s.z2, 1.1, dl, du, this)), warn = cyc > 1.8 && cyc < 2.6;
      if (warn && R() < dt * 16) { const e = R() < .5; FX.spark(e ? this.x : s.x2, 1.36, e ? this.z : s.z2, 2, 2.5, 5, 9, 2, .3, .06, 6); }
      if (on) {
        Arcs.bolt(this.x, 1.36, this.z, s.x2, 1.36, s.z2, 3, 6, 10, .3); Arcs.bolt(this.x, 1.36, this.z, s.x2, 1.36, s.z2, 1.5, 3, 6, .5);
        if (this.sfxT <= 0) { this.sfxT = .16; SFX.play('zap', (this.x + s.x2) / 2, (this.z + s.z2) / 2, .4); Lights.flash((this.x + s.x2) / 2, 1.6, (this.z + s.z2) / 2, .4, .7, 1, 16, .12, 9); }
        const ex = s.x2 - this.x, ez = s.z2 - this.z, l2 = ex * ex + ez * ez, u = sat(((h.x - this.x) * ex + (h.z - this.z) * ez) / l2); if (dist2(h.x, h.z, this.x + ex * u, this.z + ez * u) < .55 * .55) this.hitHero(1);
      }
    } else if (this.type === 'cutter') {
      this.a += s.dir * .85 * dt; const L = s.len * TILE * .5 + 1.2; let len = L;
      for (let q = 1; q < L; q += .5) if (deckSolidAt(cellOf(this.x + Math.sin(this.a) * q), cellOf(this.z + Math.cos(this.a) * q))) { len = q; break; }
      const ex = this.x + Math.sin(this.a) * len, ez = this.z + Math.cos(this.a) * len; this.obj.rotation.y = this.a;
      Arcs.line(this.x + Math.sin(this.a) * .6, .82, this.z + Math.cos(this.a) * .6, ex, .82, ez, 9, .8, .4, 3); if (R() < dt * 40) FX.spark(ex, .82, ez, 1, 8, 2, .6, 3, .3, .07); if (R() < dt * 30) { const q = R(.6, len); FX.glow(this.x + Math.sin(this.a) * q, .82, this.z + Math.cos(this.a) * q, .4, 8, .8, .4, .07); }
      const dg = Dangers.sector(this.x, this.z, len + .3, this.a + s.dir * .3, .36, 0, .1, this); dg.beam = s.dir; dg.ba = this.a;
      const d = Math.hypot(h.x - this.x, h.z - this.z); if (d < len && d > .7 && Math.abs(angDiff(this.a, Math.atan2(h.x - this.x, h.z - this.z))) < Math.atan2(.42, d)) this.hitHero(1);
      if (this.sfxT <= 0) { this.sfxT = .5; SFX.play('beam', this.x, this.z, .22); }
    } else if (this.type === 'eggs') {
      const d2 = dist2(h.x, h.z, this.x, this.z); this.obj.scale.y = 1 + Math.sin(t * 3 + this.ph) * .06 + (this.fuse >= 0 ? Math.sin(t * 40) * .1 : 0);
      if (this.fuse < 0 && d2 < 3 * 3 && !h.dead) { this.fuse = .7; SFX.play('gurgle', this.x, this.z, .6, 1.4); }
      if (this.fuse >= 0) { this.fuse -= dt; if (this.fuse <= 0) { this.struck(); for (let i = 0; i < 3; i++) { const m = spawnMonster(deck, 'scuttler', this.x + RS(.5), this.z + RS(.5), false); m.aware = true; m.state = 'chase'; m.active = true; m.kx = RS(7); m.kz = RS(7); } } }
    }
  }
}
function updateWorld(dt) {
  const d = deck;
  for (const dr of d.doors) dr.update(dt);
  for (const c of d.caches) c.update(dt);
  for (const b of d.breakables) if (b.alive && (b.jit > 0 || b.fuse >= 0)) b.update(dt);
  for (let i = d.pickups.length - 1; i >= 0; i--) { const p = d.pickups[i]; p.update(dt); if (p.dead) { d.pickups[i] = d.pickups[d.pickups.length - 1]; d.pickups.pop(); } }
  for (const hz of d.hazards) hz.update(dt);
  for (const a of d.anim) a.fn(dt, uTime.value);
  updateProjectiles(dt); Coins.update(dt);
}
