// =====================================================================================
//  CONTROL: optional player input (keys / gamepad) and the autopilot that plays the game itself
// =====================================================================================
const Input = {
  keys: Object.create(null), tap: Object.create(null), I: { mx: 0, mz: 0, attack: false, dash: false, deflect: false, face: null, aim: null }, dashHeld: false, medHeld: false, any: false,
  init() {
    const map = { 'KeyW': 'u', 'ArrowUp': 'u', 'KeyS': 'd', 'ArrowDown': 'd', 'KeyA': 'l', 'ArrowLeft': 'l', 'KeyD': 'r', 'ArrowRight': 'r', 'Space': 'atk', 'ShiftLeft': 'dash', 'ShiftRight': 'dash', 'KeyE': 'med', 'KeyQ': 'med',
      'w': 'u', 's': 'd', 'a': 'l', 'd': 'r', ' ': 'atk', 'Shift': 'dash', 'e': 'med', 'q': 'med' };
    // physical key first (layout independent), then the typed character for keyboards that report no code
    const look = e => e.ctrlKey || e.metaKey || e.altKey ? null : map[e.code] || map[e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key];
    window.addEventListener('keydown', e => { const k = look(e); if (k) { this.keys[k] = true; this.tap[k] = true; e.preventDefault(); } else if (e.code === 'KeyM' || e.key === 'm' || e.key === 'M') AudioSys.toggleMute(); if (!e.repeat && (k || e.code === 'Enter')) AudioSys.enable(); });
    window.addEventListener('keyup', e => { const k = map[e.code] || map[e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) this.keys[k] = false; });
    window.addEventListener('blur', () => { for (const k in this.keys) this.keys[k] = false; });
  },
  // returns true when the player is at the controls this frame
  poll() {
    const K = this.keys, T = this.tap, I = this.I; let sx = (K.r || T.r ? 1 : 0) - (K.l || T.l ? 1 : 0), sy = (K.u || T.u ? 1 : 0) - (K.d || T.d ? 1 : 0), atk = !!(K.atk || T.atk), dash = !!(K.dash || T.dash), med = !!(K.med || T.med);
    for (const k in T) T[k] = false;       // a tap shorter than one frame still counts once
    const pads = navigator.getGamepads ? navigator.getGamepads() : null;
    if (pads) for (const p of pads) { if (!p || !p.connected) continue; const ax = p.axes[0] || 0, ay = p.axes[1] || 0; if (Math.hypot(ax, ay) > .28) { sx += ax; sy -= ay; } const b = p.buttons; if (b[0] && b[0].pressed || b[2] && b[2].pressed || b[7] && b[7].pressed) atk = true; if (b[1] && b[1].pressed || b[5] && b[5].pressed) dash = true; if (b[3] && b[3].pressed) med = true; if (b[12] && b[12].pressed) sy += 1; if (b[13] && b[13].pressed) sy -= 1; if (b[14] && b[14].pressed) sx -= 1; if (b[15] && b[15].pressed) sx += 1; }
    const th = Touch.poll(); if (th) { sx += Touch.sx; sy += Touch.sy; if (Touch.atk || Touch.atkIds.size) atk = true; if (Touch.dash) dash = true; if (Touch.med) med = true; }
    const active = th || sx !== 0 || sy !== 0 || atk || dash || med; this.any = active;
    // screen axes -> world: up-screen is (-x,-z), right-screen is (+x,-z)
    const l = Math.hypot(sx, sy) || 1, nx = sx / Math.max(1, l), ny = sy / Math.max(1, l);
    I.mx = (nx - ny) * Math.SQRT1_2; I.mz = (-nx - ny) * Math.SQRT1_2; I.attack = atk; I.dash = dash && !this.dashHeld; this.dashHeld = dash; I.deflect = false; I.face = null; I.aim = null;
    if (med && !this.medHeld && hero) hero.useMed(); this.medHeld = med;
    if (atk && hero && deck) {      // gentle aim assist toward the nearest foe in front
      let best = null, bd = 3.6; const h = hero, test = (m) => { if (!m.alive || m.untouchable) return; const dd = Math.hypot(m.x - h.x, m.z - h.z) - m.r; if (dd < bd && Math.abs(angDiff(h.yaw, Math.atan2(m.x - h.x, m.z - h.z))) < 1.9) { bd = dd; best = m; } };
      for (const m of deck.monsters) test(m); if (deck.boss) test(deck.boss); if (best) I.aim = Math.atan2(best.x - h.x, best.z - h.z);
    }
    return active;
  }
};
const Brain = {
  I: { mx: 0, mz: 0, attack: false, dash: false, deflect: false, face: null, aim: null },
  goal: null, path: null, pi: 0, pathT: 0, pathKey: '', thinkT: 0, stuck: 0, wait: 0, side: 1, sideT: 0, tgt: null, nearN: 0, deckT: 0, lastGoalT: 0,
  reset() { this.goal = null; this.path = null; this.tgt = null; this.stuck = 0; this.wait = 0; this.thinkT = 0; this.deckT = 0; this.pathKey = ''; },
  known(x, z) { const rg = regionAt(x, z); if (rg >= 0) return !!deck.rooms[rg].seen; return dist2(x, z, hero.x, hero.z) < 144; },
  frac() { let n = 0, s = 0; for (const r of deck.rooms) { if (r.tags.lift) continue; n++; if (r.seen || r.aiSkip > game.t) s++; } return n ? s / n : 1; },
  valid(g) {
    const d = deck;
    switch (g.type) {
      case 'pick': return !g.ref.dead; case 'coin': return Coins.items.indexOf(g.ref) >= 0 && !g.ref.mag; case 'cache': return !g.ref.opened; case 'break': return g.ref.alive;
      case 'explore': return !g.ref.seen || game.t - g.ref.seenT < 1.6; case 'boss': return !!(d.boss && d.boss.alive && (d.boss.state === 'dormant' || d.boss.state === 'intro')); case 'exit': return hero.hasKey;
      default: return game.t - g.t < 6;
    }
  },
  setGoal(type, x, z, ref) { this.goal = { type, x, z, ref, t: game.t }; this.path = null; this.pathKey = ''; this.wait = 0; },
  reach(x, z) { return Nav.path(hero.x, hero.z, x, z, hero.hasKey); },
  think(nearOnly) {
    const d = deck, h = hero, t = game.t; let best = null, bd = 1e9;
    // upgrades, the key and med-cells first
    for (const p of d.pickups) {
      if (p.dead || p.aiSkip > t || !this.known(p.x, p.z)) continue; if (p.kind === 'med' && h.med >= 6 && h.hp >= h.maxHp) continue;
      let dd = Math.hypot(p.x - h.x, p.z - h.z); if (p.kind === 'med' && dd > 14) continue; if (p.kind !== 'med') dd *= .5; if (dd < bd) { bd = dd; best = p; }
    }
    if (best) { if (this.reach(best.x, best.z)) return this.setGoal('pick', best.x, best.z, best); best.aiSkip = t + 15; }
    let coin = null; bd = 8; for (const c of Coins.items) { if (c.mag || c.t < .6 || c.aiSkip > t) continue; const dd = Math.hypot(c.x - h.x, c.z - h.z); if (dd < bd && Nav.los(h.x, h.z, c.x, c.z)) { bd = dd; coin = c; } }
    if (coin) return this.setGoal('coin', coin.x, coin.z, coin);
    best = null; bd = 16; for (const c of d.caches) { if (c.opened || c.aiSkip > t || !this.known(c.x, c.z)) continue; const dd = Math.hypot(c.x - h.x, c.z - h.z); if (dd < bd) { bd = dd; best = c; } }
    if (best) { if (this.reach(best.x, best.z)) return this.setGoal('cache', best.x, best.z, best); best.aiSkip = t + 20; }
    best = null; bd = 6; for (const b of d.breakables) { if (!b.alive || b.type !== 'crate') continue; if (b.aiWant === undefined) b.aiWant = R() < .5; if (!b.aiWant || b.aiSkip > t) continue; const dd = Math.hypot(b.x - h.x, b.z - h.z); if (dd < bd && Nav.los(h.x, h.z, b.x, b.z)) { bd = dd; best = b; } }
    if (best) return this.setGoal('break', best.x, best.z, best);
    if (nearOnly) return;
    const fr = this.frac();
    if (h.hasKey && (fr >= .7 || this.deckT > 210) && !d.rooms.some(r => r.tags.vault && !r.seen && !(r.aiSkip > t))) return this.setGoal('exit', d.exitX, d.exitZ, null);
    if (d.boss && d.boss.alive && d.boss.state === 'dormant' && (fr >= .5 || this.deckT > 150)) return this.setGoal('boss', d.boss.homeX, d.boss.homeZ, d.boss);
    // explore: the nearest room not yet seen (by walking distance)
    let room = null; bd = 1e9;
    for (const r of d.rooms) {
      if (r.seen || r.tags.lift || r.aiSkip > t) continue; if (r.tags.arena && d.boss && d.boss.alive) continue;
      const p = this.reach((r.ax + 1) * TILE, (r.az + 1) * TILE); if (!p) { r.aiSkip = t + 25; continue; }
      const len = p.length + (r.tags.vault ? -6 : 0); if (len < bd) { bd = len; room = r; }
    }
    if (room) return this.setGoal('explore', (room.ax + 1) * TILE, (room.az + 1) * TILE, room);
    if (d.boss && d.boss.alive && d.boss.state === 'dormant') return this.setGoal('boss', d.boss.homeX, d.boss.homeZ, d.boss);
    if (h.hasKey) return this.setGoal('exit', d.exitX, d.exitZ, null);
    if (d.keyPos && !h.hasKey) return this.setGoal('wander', d.keyPos.x, d.keyPos.z, null);
    const rr = rnd.pick(d.rooms); this.setGoal('wander', (rr.ax + 1) * TILE, (rr.az + 1) * TILE, null);
  },
  scan() {
    const h = hero, d = deck; let best = null, bs = 1e9, n = 0;
    for (const m of d.monsters) {
      if (!m.alive || !m.aware || !m.active) continue; const dd = Math.hypot(m.x - h.x, m.z - h.z); if (dd < 2.6) n++; if (m.untouchable || dd > 12.5 || m.aiIgnore > game.t) continue;
      const los = Nav.los(h.x, h.z, m.x, m.z); if (!los && dd > 7) continue;
      const sc = dd + (los ? 0 : 5) - (m.state === 'stagger' ? 1 : 0) - (m === this.tgt ? 1.3 : 0) - (m.def.ai === 'ranged' ? .7 : 0); if (sc < bs) { bs = sc; best = m; }
    }
    const b = d.boss; if (b && b.alive && !b.untouchable) { const sc = Math.hypot(b.x - h.x, b.z - h.z) - b.r + 1.5; if (sc < bs) { bs = sc; best = b; } }
    this.tgt = best; this.nearN = n;
  },
  // don't walk into something that will be live when we get there
  gated(dx, dz, dd) {
    const h = hero; if (Dangers.at(h.x, h.z, 0, .4, .3)) return false;
    for (let s = .7; s <= Math.min(dd, 2.8) + .01; s += .7) { const ta = s / 4.7, dg = Dangers.at(h.x + dx * s, h.z + dz * s, Math.max(0, ta - .3), ta + .5, .5); if (dg && !(dg.src instanceof Monster)) return true; }
    return false;
  },
  steer(x, z, dt) {
    const h = hero, I = this.I, dx = x - h.x, dz = z - h.z, dd = Math.hypot(dx, dz); if (dd < .05) return;
    const ux = dx / dd, uz = dz / dd;
    if (this.gated(ux, uz, dd)) { this.wait += dt; I.face = Math.atan2(ux, uz); if (this.wait > 2.4 && h.dashCd <= 0) { I.mx = ux; I.mz = uz; I.dash = true; this.wait = 1.2; } return; }
    this.wait = Math.max(0, this.wait - dt * .5); I.mx = ux; I.mz = uz;
  },
  navTo(x, z, key, every, dt) {
    const h = hero; this.pathT -= dt;
    if (this.pathKey !== key || !this.path || this.pathT <= 0) { this.pathKey = key; this.pathT = every; this.path = Nav.path(h.x, h.z, x, z, h.hasKey); this.pi = 1; if (!this.path) return false; }
    const p = this.path; if (this.pi >= p.length) this.pi = p.length - 1;
    for (let k = 0; k < 2 && this.pi < p.length - 1; k++) { if (Nav.clear(h.x, h.z, p[this.pi + 1].x, p[this.pi + 1].z, h.hasKey)) this.pi++; else break; }
    const t = p[this.pi]; if (this.pi < p.length - 1 && dist2(h.x, h.z, t.x, t.z) < .2) this.pi++;
    if (this.pi >= p.length - 1 && dist2(h.x, h.z, p[p.length - 1].x, p[p.length - 1].z) < .2) return 2;     // at the end of the walkable path
    this.steer(p[this.pi].x, p[this.pi].z, dt); return 1;
  },
  dodge(dt) {
    const h = hero, I = this.I, dg = Dangers.at(h.x, h.z, 0, .55, .35); if (!dg) return false;
    const now = game.t, tl = Math.max(0, dg.at - now); let ex = 0, ez = 0, need = 1;
    if (dg.beam) {
      const dx = h.x - dg.x, dz = h.z - dg.z, th = Math.atan2(dx, dz), dd = Math.hypot(dx, dz); ex = -dg.beam * Math.cos(th); ez = dg.beam * Math.sin(th);
      if (h.dashCd <= 0 && Math.abs(angDiff(dg.ba, th)) * dd < 2.6) { I.mx = ex; I.mz = ez; I.dash = true; } else { I.mx = -ex; I.mz = -ez; }
      return true;
    }
    if (dg.k === 3) { const dx = dg.x - h.x, dz = dg.z - h.z, dd = Math.hypot(dx, dz) || 1, gap = dd - (now - dg.at) * dg.speed; if (gap < 1.7 && gap > -.6 && h.dashCd <= 0) { I.mx = dx / dd; I.mz = dz / dd; I.dash = true; } else if (gap > 0) { I.mx = -dx / dd; I.mz = -dz / dd; } return true; }
    if (dg.k === 0) { const dx = h.x - dg.x, dz = h.z - dg.z, dd = Math.hypot(dx, dz); if (dd < .2) { ex = Math.cos(h.yaw); ez = -Math.sin(h.yaw); } else { ex = dx / dd; ez = dz / dd; } need = dg.r + .5 - dd; }
    else if (dg.k === 1) {
      const dx = h.x - dg.x, dz = h.z - dg.z, dd = Math.hypot(dx, dz) || 1, th = Math.atan2(dx, dz), off = angDiff(dg.yaw, th), radial = dg.r + .5 - dd, lateral = (dg.half + .3 - Math.abs(off)) * dd;
      if (radial < lateral) { ex = dx / dd; ez = dz / dd; need = radial; } else { const sg = off >= 0 ? 1 : -1; ex = sg * Math.cos(th); ez = -sg * Math.sin(th); need = lateral; }
    } else { const ax = dg.x1 - dg.x, az = dg.z1 - dg.z, l = Math.hypot(ax, az) || 1, nx = -az / l, nz = ax / l, sd = (h.x - dg.x) * nx + (h.z - dg.z) * nz, sg = sd >= 0 ? 1 : -1; ex = nx * sg; ez = nz * sg; need = dg.w * .5 + .5 - Math.abs(sd); }
    // if the way out is a bulkhead, try the other ways
    if (deckSolidAt(cellOf(h.x + ex * 1.1), cellOf(h.z + ez * 1.1))) { const alts = [[-ez, ex], [ez, -ex], [-ex, -ez]]; for (const a of alts) if (!deckSolidAt(cellOf(h.x + a[0] * 1.1), cellOf(h.z + a[1] * 1.1))) { ex = a[0]; ez = a[1]; need += 1; break; } }
    const src = dg.src;      // a quick cut beats a retreat when the thing winding up can be staggered
    if (src instanceof Monster && src.alive && !src.poise && tl > .1 && h.state !== 'flinch') { const sd = Math.hypot(src.x - h.x, src.z - h.z); if (sd < h.reach + src.r - .2) { const a = Math.atan2(src.x - h.x, src.z - h.z); I.face = a; I.aim = a; I.attack = true; return true; } }
    I.mx = ex; I.mz = ez; if (h.dashCd <= 0 && (tl < need / 4.7 + .12 || need > 2.4)) I.dash = true; return true;
  },
  bolts() {
    const h = hero, I = this.I; let worst = null, wt = 9;
    for (const p of deck.projectiles) {
      if (p.dead || p.team !== 1 || p.kind === 'lob') continue; const rx = h.x - p.x, rz = h.z - p.z, v2 = p.vx * p.vx + p.vz * p.vz; if (v2 < .01) continue;
      const tca = (rx * p.vx + rz * p.vz) / v2; if (tca < 0 || tca > .7) continue; const cx = rx - p.vx * tca, cz = rz - p.vz * tca, lim = h.r + p.r + .3; if (cx * cx + cz * cz > lim * lim) continue; if (tca < wt) { wt = tca; worst = p; }
    }
    if (!worst) return false; const p = worst; if (p.aiMiss === undefined) p.aiMiss = R() < .1;
    const a = Math.atan2(p.x - h.x, p.z - h.z);
    if (!p.aiMiss) { if (wt < .2 && h.state === 'free') { I.deflect = true; I.face = a; return true; } return false; }
    if (wt < .5) { const v = Math.hypot(p.vx, p.vz), cr = (h.x - p.x) * p.vz - (h.z - p.z) * p.vx, sg = cr >= 0 ? 1 : -1; I.mx = p.vz / v * sg; I.mz = -p.vx / v * sg; return true; }
    return false;
  },
  fight(dt) {
    const h = hero, m = this.tgt, I = this.I, dx = m.x - h.x, dz = m.z - h.z, dd = Math.hypot(dx, dz) || 1, ang = Math.atan2(dx, dz), reach = h.reach + m.r - .3;
    if (dd < reach) { I.face = ang; I.aim = ang; I.attack = true; this.wait = 0; this.chaseT = 0; return; }
    this.chaseT = (this.chaseT || 0) + dt; if (this.chaseT > 9) { m.aiIgnore = game.t + 15; this.chaseT = 0; return; }
    if (this.nearN >= 3 && h.hp <= 2 && h.dashCd <= 0 && h.med <= 0) { I.mx = -dx / dd; I.mz = -dz / dd; I.dash = true; return; }
    if (dd < 8 && Nav.clear(h.x, h.z, m.x, m.z, h.hasKey)) { this.steer(m.x, m.z, dt); this.pathKey = ''; }
    else { const r = this.navTo(m.x, m.z, 'f' + (m.seed || 0), .4, dt); if (!r) I.face = ang; else if (r === 2) { if (dd < 4.5) this.steer(m.x, m.z, dt); else I.face = ang; } }
  },
  pursue(dt) {
    const g = this.goal, h = hero, I = this.I, d = deck, dd = Math.hypot(g.x - h.x, g.z - h.z);
    if (g.type === 'boss' && d.boss && d.boss.state === 'intro') { I.face = Math.atan2(d.boss.x - h.x, d.boss.z - h.z); return; }
    if (g.type === 'break' && dd < h.reach + .35) { const a = Math.atan2(g.x - h.x, g.z - h.z); I.face = a; I.aim = a; I.attack = true; return; }
    const arrive = g.type === 'cache' ? 1.45 : g.type === 'explore' ? (g.ref.seen ? 2.4 : .35) : g.type === 'wander' ? 1.5 : g.type === 'boss' ? 5 : .4;
    if (dd < arrive) { if (g.type !== 'pick' && g.type !== 'exit' && g.type !== 'cache' && g.type !== 'coin') { this.goal = null; this.thinkT = 0; } else if (g.type === 'coin' && dd < .3) { this.goal = null; this.thinkT = 0; } else if (dd > .12) this.steer(g.x, g.z, dt); return; }
    if (dd < 6 && Nav.clear(h.x, h.z, g.x, g.z, h.hasKey)) { this.steer(g.x, g.z, dt); this.pathKey = ''; return; }
    const r = this.navTo(g.x, g.z, 'g' + g.t, 2.5, dt);
    if (!r) { if (g.ref) g.ref.aiSkip = game.t + 20; this.goal = null; this.thinkT = 0; }
    else if (r === 2) { if (dd < 5.5) this.steer(g.x, g.z, dt); else { if (g.ref) g.ref.aiSkip = game.t + 20; this.goal = null; this.thinkT = 0; } }
  },
  unstick(dt) {
    const h = hero, I = this.I, moving = Math.hypot(I.mx, I.mz) > .3 && h.state === 'free' && !I.attack;
    if (moving && h.speedNow < .7) this.stuck += dt; else this.stuck = Math.max(0, this.stuck - dt * 2.5);
    this.sideT -= dt;
    if (this.stuck > .7) { if (this.sideT <= 0) { this.side = R() < .5 ? 1 : -1; this.sideT = .45; this.path = null; this.pathKey = ''; } const px = -I.mz * this.side, pz = I.mx * this.side; I.mx = I.mx * .35 + px; I.mz = I.mz * .35 + pz; }
    if (this.stuck > 1.9 && h.dashCd <= 0) I.dash = true;
    if (this.stuck > 3.6) {       // last resort: step to the nearest open cell so the show never stalls
      const d = deck, W = d.W; let c = -1; if (this.path && this.pi < this.path.length) c = this.path[this.pi].c; if (c < 0 || !Nav.open(c, h.hasKey)) c = Nav.nearestOpen(cellOf(h.z) * W + cellOf(h.x), h.hasKey);
      if (c >= 0) { FX.puff(h.x, .6, h.z, 8, .2, 2, .7, .5); h.place(cellC(c % W), cellC((c / W) | 0), h.yaw); FX.puff(h.x, .6, h.z, 8, .2, 2, .7, .5); } this.stuck = 0; this.path = null; this.pathKey = ''; this.goal = null;
    }
  },
  update(dt) {
    const I = this.I, h = hero, d = deck; I.mx = I.mz = 0; I.attack = I.dash = I.deflect = false; I.face = null; I.aim = null; this.deckT += dt;
    if (h.dead || h.state === 'ride' || h.state === 'rise' || game.state !== 'play') return I;
    this.scan();
    if (h.med > 0 && h.hp <= h.maxHp - 3 && (h.hp <= 2 || this.nearN === 0)) h.useMed();
    if (this.dodge(dt)) { this.unstick(dt); return I; }
    if (this.bolts()) return I;
    if (this.tgt) { this.fight(dt); this.unstick(dt); return I; }
    this.thinkT -= dt;
    if (!this.goal || !this.valid(this.goal)) { this.goal = null; this.think(); this.thinkT = 1.2; }
    else if (this.thinkT <= 0) { this.thinkT = 1.2; const g = this.goal; if (g.type === 'explore' || g.type === 'wander' || g.type === 'exit' || g.type === 'boss') { const keep = g, kp = this.path, kk = this.pathKey; this.goal = null; this.think(true); if (!this.goal) { this.goal = keep; this.path = kp; this.pathKey = kk; } } }
    if (this.goal) { const g = this.goal, lim = g.type === 'explore' || g.type === 'exit' || g.type === 'boss' || g.type === 'wander' ? 75 : 14; if (game.t - g.t > lim) { if (g.ref) g.ref.aiSkip = game.t + 40; this.goal = null; this.thinkT = 0; } }     // never dither on one errand
    if (this.goal) this.pursue(dt);
    this.unstick(dt);
    return I;
  }
};
