// =====================================================================================
//  HUD (crisp pixel font on its own canvas), game flow, lift rides, camera direction, main loop
// =====================================================================================
const css = (c, k = 1) => 'rgb(' + Math.round(clamp(c[0] * k, 0, 1) * 255) + ',' + Math.round(clamp(c[1] * k, 0, 1) * 255) + ',' + Math.round(clamp(c[2] * k, 0, 1) * 255) + ')';
const HUD = {
  cv: document.getElementById('hud'), g: null, w: 0, h: 0, toasts: [], card: null, bcard: null, map: document.createElement('canvas'), mapG: null, mapMs: 1, sndHint: true, sndT: 0, boot: 0, bootMsg: '', accent: '#ffb347', t: 0, fell: 0,
  resize() { this.cv.width = this.w = VIEW.hudW; this.cv.height = this.h = VIEW.hudH; this.g = this.cv.getContext('2d'); this.g.imageSmoothingEnabled = false; },
  toast(text, dur = 2.2) { if (this.toasts.length && this.toasts[this.toasts.length - 1].text === text) return; this.toasts.push({ text, t: 0, dur }); if (this.toasts.length > 4) this.toasts.shift(); },
  title(big, name, sub, extra) { this.card = { big, name, sub, extra, t: 0, hold: true }; },
  bossIntro(name, sub) { this.bcard = { name, sub, t: 0, dur: 3.4 }; },
  soundOn() { this.sndHint = false; this.sndT = 3; },
  pip(g, x, y, col, hollow) { g.fillStyle = col; if (hollow) { g.fillRect(x + 2, y, 2, 1); g.fillRect(x + 1, y + 1, 1, 1); g.fillRect(x + 4, y + 1, 1, 1); g.fillRect(x, y + 2, 1, 2); g.fillRect(x + 5, y + 2, 1, 2); g.fillRect(x + 1, y + 4, 1, 1); g.fillRect(x + 4, y + 4, 1, 1); g.fillRect(x + 2, y + 5, 2, 1); } else { g.fillRect(x + 2, y, 2, 6); g.fillRect(x + 1, y + 1, 4, 4); g.fillRect(x, y + 2, 6, 2); } },
  mapPt(wx, wz) { const d = deck, ms = this.mapMs, x = wx / TILE, z = wz / TILE; return [(x - z + d.H) * ms, (x + z) * ms / 2]; }
};
// ------------------------------------------------------------------ camera direction
const Cine = { mode: null, t: 0, dur: 1, ax: 0, az: 0, ah: 18, start(mode, x, z, h, dur) { this.mode = mode; this.t = 0; this.dur = dur; this.ax = x; this.az = z; this.ah = h; }, stop() { this.mode = null; } };
function updateCamera(raw) {
  const h = hero; let tx = h.x + h.vx * .32, tz = h.z + h.vz * .32, th = VIEW.h, k = 5;
  if (game.state === 'ride') { tx = h.x; tz = h.z; th = 13.5; }
  else if (deck && deck.boss && deck.boss.alive && deck.boss.state !== 'dormant') { const b = deck.boss; tx = lerp(tx, b.x, .3); tz = lerp(tz, b.z, .3); th = 19.5; }
  else if (Brain.tgt && game.real >= game.manualUntil) th = 14.5;
  if (Cine.mode) {
    Cine.t += raw; const p = sat(Cine.t / Cine.dur);
    if (Cine.mode === 'arrive') { const e = easeInOut(p); tx = lerp(Cine.ax, tx, e); tz = lerp(Cine.az, tz, e); th = lerp(Cine.ah, th, e); k = 40; CAM.h = th * VIEW.fit; }
    else { const wv = Math.pow(Math.sin(p * PI), .6); tx = lerp(tx, Cine.ax, wv * .8); tz = lerp(tz, Cine.az, wv * .8); th = lerp(th, Cine.ah, wv); k = 7; }
    if (p >= 1) Cine.mode = null;
  }
  CAM.x = damp(CAM.x, tx, k, raw); CAM.z = damp(CAM.z, tz, k, raw); CAM.h = damp(CAM.h, th * VIEW.fit, 4.5, raw); CAM.y = 0;
  game.trauma = Math.max(0, game.trauma - raw * 1.7); const sh = game.trauma * game.trauma, t = game.real;
  CAM.shx = (vnoise(t * 27, 1.3) - .5) * .9 * sh; CAM.shy = (vnoise(t * 27, 7.7) - .5) * .9 * sh;
  applyCamera();
  worldToScreen(h.x, 1, h.z, _v1); Post.focusZ = damp(Post.focusZ, _v1.z, 14, raw); Post.focusY = damp(Post.focusY, clamp(_v1.y, .22, .78), 9, raw);
}
// ------------------------------------------------------------------ lift ride set (built once, far from any deck)
const RIDE = { x: -400, z: -400, grp: null, scroll: null };
function buildRideSet() {
  const g = new Group(); g.position.set(RIDE.x, 0, RIDE.z); g.visible = false; scene.add(g); RIDE.grp = g;
  g.add(partObj(buildPart(k => {
    k.at(0, 0, 0, PI / 6).cyl('steel', 0, -.34, 0, 2.6, .34, 6).cyl('grate', 0, .001, 0, 2.2, .02, 6).ring('brass', 0, .02, 0, 2.4, true, HPI, 0, 0, .07).ring('gAccent', 0, .03, 0, 2.05, false, HPI, 0, 0, .04);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.boxB('iron', Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4, .2, .9, .2, 0, -a).box('gAccent', Math.cos(a) * 2.4, .96, Math.sin(a) * 2.4, .12, .1, .12, 0, -a); }
    k.at(0, 0, 0, 0).beam('steel', -2.9, -30, -1.2, -2.9, 40, -1.2, .09, 6).beam('steel', -1.2, -30, -2.9, -1.2, 40, -2.9, .09, 6).beam('rubber', -3.1, -30, 1.6, -3.1, 40, 1.6, .05, 5).beam('rubber', 1.6, -30, -3.1, 1.6, 40, -3.1, .05, 5);
  })));
  const mod = buildPart(k => {
    k.box('iron', -3.7, 2, 0, .4, 4, 9.4).box('iron', 0, 2, -3.7, 9.4, 4, .4).box('brass', -3.46, .2, 0, .1, .3, 9.4).box('brass', 0, .2, -3.46, 9.4, .3, .1).box('gAccentDim', -3.47, 2.2, 0, .04, .12, 6).box('gAccentDim', 0, 2.2, -3.47, 6, .12, .04);
    for (const s of [-3.3, 0, 3.3]) k.box('steel', -3.4, 2, s, .2, 4, .34).box('steel', s, 2, -3.4, .34, 4, .2);
    k.box('hazard', -3.47, 3.4, 2, .04, .5, 1.4).box('relief', -1.6, 2.6, -3.47, 1.2, 1.2, .04);
  });
  RIDE.scroll = new Group(); g.add(RIDE.scroll);
  for (let i = -7; i < 10; i++) { const o = partObj(mod); o.position.y = i * 4; RIDE.scroll.add(o); }
}
// ------------------------------------------------------------------ flow
const Flow = { gen: null, built: null, warm: null, rideT: 0, phase: 0, theme: null, first: true, deathT: -1, respawning: false, flowT: 0, seenT: 0, gateFx: null };
function startRide() {
  if (game.state === 'ride') return;
  game.state = 'ride'; Flow.rideT = 0; Flow.phase = Flow.first ? 1 : 0; Flow.built = null; Flow.gen = null; Flow.warm = null; game.deckNo++; Flow.theme = ThemeBag.next();
  hero.state = 'ride'; hero.vx = hero.vz = hero.kx = hero.kz = 0; Cine.stop(); Tele.clear(); Dangers.clear();
  if (!Flow.first) { SFX.play('door', hero.x, hero.z, .8, .7); game.fadeTo = 0; }
}
function enterShaft() {
  const th = Flow.theme; disposeDeck(deck); deck = null; FX.clearDeck(); Coins.clear(); Bolts.mesh.count = 0; Lights.clear(); Post.hazes = [];
  applyTheme(th); HUD.accent = css([.32 + th.accent[0] * .68, .32 + th.accent[1] * .68, .32 + th.accent[2] * .68], 1); Music.setTheme(th.id); Music.boss = false; Music.target = 0; Music.fanfare();
  RIDE.grp.visible = true; hero.place(RIDE.x, RIDE.z, PI * .25); hero.state = 'ride'; hero.hasKey = false; CAM.x = RIDE.x; CAM.z = RIDE.z; CAM.h = 13.5 * VIEW.fit;
  const a = th.accent; Lights.add(RIDE.x - 2.4, 3.2, RIDE.z - 2.4, a[0], a[1], a[2], 12, 12, .3); Lights.add(RIDE.x + 1.5, 1, RIDE.z + 1.5, 1, .6, .3, 4, 8, .2);
  const boss = game.deckNo % 3 === 0;
  HUD.title('DECK ' + pad(game.deckNo, 2), th.name, th.sub, boss ? 'A COLOSSUS WAITS BELOW' : null);
  Flow.gen = buildDeck(((Date.now() & 0xffffff) * 31 + game.deckNo * 7919 + (rnd.next() * 1e6 | 0)) >>> 0, game.deckNo, th);
  game.fadeTo = 1; AudioSys.setRoom(.55); Flow.phase = 1; Flow.rideT = 0;
}
function* warmDeck(d) {
  scene.add(d.group); for (const m of d.monsters) m.root.visible = true; yield;
  const sx = CAM.x, sz = CAM.z, sh = CAM.h;
  const step = 22, span = d.W * TILE;
  for (let z = step / 2; z < span; z += step) for (let x = step / 2; x < span; x += step) {
    const gx = cellOf(x), gz = cellOf(z); let any = false; for (let dz = -6; dz <= 6 && !any; dz += 3) for (let dx = -6; dx <= 6; dx += 3) { const cx = gx + dx, cz = gz + dz; if (cx >= 0 && cz >= 0 && cx < d.W && cz < d.H && (d.fill[cz * d.W + cx] || !d.solid[cz * d.W + cx])) { any = true; break; } }
    if (!any) continue;
    CAM.x = x; CAM.z = z; CAM.h = 26; applyCamera(); Post.warm();
    CAM.x = sx; CAM.z = sz; CAM.h = sh; yield;
  }
  for (const m of d.monsters) m.root.visible = false;
}
function arriveDeck() {
  const d = Flow.built; activateDeck(d); RIDE.grp.visible = false; Flow.built = null; Flow.first = false;
  const sr = d.rooms[d.L.start]; hero.place(d.startX, d.startZ, Math.atan2(sr.cx * TILE - d.startX + .01, sr.cz * TILE - d.startZ + 1)); hero.state = 'free'; hero.st = 0; hero.wind.set(0, 0, 0); hero.iT = 1.5;
  if (d.bossSpec) { d.boss = new Boss(d, d.bossSpec); }
  Brain.reset(); Nav.flow(hero.x, hero.z); markSeen(true);
  const cx = d.W * TILE / 2, cz = d.H * TILE / 2, dx = cx - hero.x, dz = cz - hero.z, l = Math.hypot(dx, dz) || 1, off = Math.min(13, l);
  Cine.start('arrive', hero.x + dx / l * off, hero.z + dz / l * off, 28, 3); CAM.x = Cine.ax; CAM.z = Cine.az; CAM.h = 28 * VIEW.fit;
  game.state = 'play'; game.fadeTo = 1; game.fade = 0; if (HUD.card) HUD.card.hold = false; SFX.play('door', hero.x, hero.z, .9, .8); FX.puff(hero.x, .2, hero.z, 12, .2, 3, .9, .9);
  HUD.toast(d.boss ? 'SOMETHING VAST STIRS ON THIS DECK' : 'FIND THE COMMAND KEY', 3);
}
function updateRide(dt, raw) {
  Flow.rideT += raw; const th = Flow.theme;
  if (Flow.phase === 0) { if (game.fade < .03 || Flow.rideT > 1) enterShaft(); return; }
  // shaft streaming past
  RIDE.scroll.position.y = (game.real * 9) % 4; hero.wind.set(0, 13, 0);
  const a = th.accent; if (R() < raw * 50) FX.add.spawn(RIDE.x + (R() < .5 ? -3.3 : RS(3.2)), -3, RIDE.z + (R() < .5 ? -3.3 : RS(3.2)), 0, R(10, 18), 0, .8, R(.05, .1), a[0] * 5 + 1, a[1] * 5 + 1, a[2] * 5 + 1, 0, 0);
  if (R() < raw * 6) FX.spark(RIDE.x - 3.2, R(0, 3), RIDE.z + RS(3), 5, 7, 4, 1.5, 3, .5, .07, 8);
  game.trauma = Math.max(game.trauma, .09);
  // generate the next deck inside a per-frame time budget so the ride never hitches
  const t0 = performance.now();
  if (Flow.gen) { while (performance.now() - t0 < 6.5) { const r = Flow.gen.next(); if (r.done) { Flow.built = r.value; Flow.gen = null; Flow.warm = warmDeck(Flow.built); break; } } }
  else if (Flow.warm) { let n = 0; while (n++ < 2 && performance.now() - t0 < 7) { if (Flow.warm.next().done) { Flow.warm = null; break; } } }
  else if (Flow.built && Flow.rideT > 4.8) {
    if (Flow.phase === 1) { Flow.phase = 2; game.fadeTo = 0; Flow.outT = 0; }
    else { Flow.outT += raw; if (game.fade < .03 || Flow.outT > .8) arriveDeck(); }
  }
}
function markSeen(force) {
  const d = deck, h = hero, W = d.W, rg = regionAt(h.x, h.z);
  const rev = (i) => { if (d.explored[i]) return; d.explored[i] = 1; d.exploredDirty = true; };
  if (rg >= 0) {
    const r = d.rooms[rg];
    if (!r.seen) { r.seen = true; r.seenT = game.t; d.roomsSeen++; for (const i of r.cells) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) rev(i + dz * W + dx); if (r.tags.vault) HUD.toast('A SEALED VAULT: SOMETHING GLEAMS'); else if (r.tags.key && !h.hasKey) HUD.toast('THE COMMAND KEY IS HERE'); AudioSys.setRoom(clamp(r.cells.length / 95, .12, 1)); }
    else if (force) AudioSys.setRoom(clamp(r.cells.length / 95, .12, 1));
    Flow.lastReg = rg;
  } else {
    if (Flow.lastReg !== -2) { Flow.lastReg = -2; AudioSys.setRoom(.16); }
    const gx = cellOf(h.x), gz = cellOf(h.z); for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) { const x = gx + dx, z = gz + dz; if (x < 1 || z < 1 || x >= W - 1 || z >= d.H - 1) continue; const i = z * W + x; if (d.region[i] >= 0 && !d.rooms[d.region[i]].seen) continue; rev(i); }
  }
}
function setGates(on) {
  const d = deck; if (!d || !d.L.arenaGates.length) return; d.gatesOn = on;
  for (const i of d.L.arenaGates) d.doorBlock[i] = on ? 1 : 0;
  if (on && !d.gateFx) {
    const a = d.theme.accent, parts = B_own(d, buildPart(k => { k.tint(a[0] * 2, a[1] * 2, a[2] * 2); for (const i of d.L.arenaGates) { const x = cellC(i % d.W), z = cellC((i / d.W) | 0); k.geo(G.plane, 'field', x, 1.3, z, 2, 2.6, 1).geo(G.plane, 'field', x, 1.3, z, 2, 2.6, 1, 0, HPI, 0); } }));
    d.gateFx = partObj(parts); d.group.add(d.gateFx);
  }
  if (d.gateFx) d.gateFx.visible = on;
}
function B_own(d, parts) { for (const p of parts) d.ownGeoms.push(p.geometry); return parts; }
function onBossAwake(b) { setGates(true); b.seen = true; Music.boss = true; HUD.bossIntro(b.def.name, b.def.sub); if (game.real >= game.manualUntil) Cine.start('boss', b.x, b.z, 12.5, 2.4); SFX.play('unseal', b.x, b.z, .7); }
function onBossDying(b) { Music.boss = false; Music.target = 0; if (game.real >= game.manualUntil) Cine.start('boss', b.x, b.z, 11.5, 2.6); }
function onBossDead(b) { setGates(false); HUD.toast(b.def.name + ' IS DESTROYED', 4); Music.sting(true); }
function onHeroFall() { Flow.deathT = 0; Flow.respawning = false; Music.sting(false); }
function updateDeath(raw) {
  if (Flow.deathT < 0) return; Flow.deathT += raw; const d = deck, h = hero;
  if (!Flow.respawning && Flow.deathT > 2.3) { Flow.respawning = true; game.fadeTo = 0; }
  if (Flow.respawning && (game.fade < .03 || Flow.deathT > 3.2)) {
    d.projectiles.length = 0; d.zones.length = 0; Tele.clear(); Dangers.clear(); if (d.boss && d.boss.alive) { d.boss.calm(); if (d.boss.seen) d.boss.hp = Math.max(1, d.boss.hp - d.boss.maxHp * .08); } setGates(false); Music.boss = false;
    h.place(d.startX, d.startZ, PI * .25); h.hp = h.maxHp; h.dead = false; h.state = 'rise'; h.st = 0; h.iT = 3; h.chill = 0; CAM.x = h.x; CAM.z = h.z; Brain.reset(); Nav.flow(h.x, h.z);
    FX.burst(h.x, 1, h.z, 40, 6, 4, 1.6, 5, 1.2, .16); Lights.flash(h.x, 1.5, h.z, 1, .7, .4, 50, .8, 12); SFX.play('rise', h.x, h.z, 1); HUD.toast('THE LANTERN IS REKINDLED', 3);
    game.fadeTo = 1; Flow.deathT = -1;
  }
}
function updatePlay(dt, raw) {
  const d = deck, h = hero;
  const manualNow = Input.poll(); if (manualNow) { game.manualUntil = game.real + 4; Cine.stop(); }
  const manual = game.real < game.manualUntil, I = manual ? Input.I : Brain.update(dt);
  Flow.flowT -= dt; if (Flow.flowT <= 0) { Flow.flowT = .2; Nav.flow(h.x, h.z); }
  h.update(dt, I);
  updateMonsters(dt); if (d.boss) { if (d.boss.alive) d.boss.update(dt); else d.boss = null; }
  resolveBodies(); updateWorld(dt);
  Flow.seenT -= dt; if (Flow.seenT <= 0) { Flow.seenT = .2; markSeen(false); }
  // adaptive music: tension when hunted, full battle when blades are out
  let near = 9e9; for (const m of d.monsters) if (m.alive && m.aware) { const dd = dist2(m.x, m.z, h.x, h.z); if (dd < near) near = dd; }
  Music.target = (d.boss && d.boss.alive && d.boss.state !== 'dormant') ? 1 : near < 49 ? 1 : near < 196 ? .42 : 0;
  updateDeath(raw);
  // step onto the lift once the blast door stands open
  if (!h.dead && h.state !== 'ride' && !d.L.exitDoor.lockedNow && dist2(h.x, h.z, d.exitX, d.exitZ) < 1.2 * 1.2) { const dr = d.doors.find(x => x.exit); if (dr && !dr.locked && !(d.boss && d.boss.alive)) startRide(); }
}
// ------------------------------------------------------------------ boot + main loop
function* bootSeq() {
  const n = TEX_JOBS.length;
  for (let i = 0; i < n; i++) { HUD.bootMsg = 'FORGING MATERIALS'; TEX_JOBS[i](); HUD.boot = (i + 1) / n * .8; yield; }
  HUD.bootMsg = 'RAISING THE DREADNOUGHT'; initGeoms(); initPropGeoms(); initMaterials(); initMaterials2(); yield;
  FX.init(); Coins.init(); Bolts.init(); Post.resize(); Post.applyQuality(); HUD.boot = .9; yield;
  buildRideSet(); hero = new Hero(); Input.init(); HUD.boot = 1; yield;
  game.state = 'idle'; game.fade = 0; game.fadeTo = 1; startRide(); enterShaft();
}
let _boot = bootSeq(), _last = performance.now(), _errSeen = new Set(), _resize = true;
window.addEventListener('resize', () => { _resize = true; });
window.addEventListener('pointerdown', () => AudioSys.enable());
document.getElementById('snd').addEventListener('click', () => AudioSys.enable());
function tick(raw) {
    game.real += raw;
    let ts = 1; if (game.hitStop > 0) { game.hitStop -= raw; ts = .04; } else if (game.slowT > 0) { game.slowT -= raw; ts = lerp(1, game.slowK, sat(game.slowT / .25)); }
    const dt = Math.min(1 / 30, raw) * ts; game.dt = dt; game.t += dt; uTime.value += dt;
    Arcs.begin();
    if (game.state === 'ride') { updateRide(dt, raw); hero.update(dt, Brain.I); }
    else if (game.state === 'play') updatePlay(dt, raw);
    Arcs.end();
    updateCamera(raw); Lights.update(dt, CAM.x, CAM.z); FX.update(dt, CAM.x, CAM.z); SFX.update(raw);
    game.fade = damp(game.fade, game.fadeTo, game.fadeTo > game.fade ? 5 : 9, raw); game.hurt = Math.max(0, game.hurt - raw * 2.2); game.flash = Math.max(0, game.flash - raw * 2.5);
    game.desat = damp(game.desat, hero.dead ? .85 : 0, 4, raw);
    FINU.uFade.value = game.fade; FINU.uHurt.value = game.hurt * .8 + (hero.hp <= 2 && !hero.dead ? .1 + .08 * Math.sin(game.real * 5) : 0); FINU.uFlash.value = game.flash; FINU.uDesat.value = game.desat;
}
function frame(now) {
  requestAnimationFrame(frame);
  const rawFull = (now - _last) / 1000; _last = now; const raw = clamp(rawFull, 0, .1);
  try {
    if (_resize) { _resize = false; Post.resize(); }
    if (_boot) { const t0 = performance.now(); while (_boot && performance.now() - t0 < 14) { if (_boot.next().done) _boot = null; } HUD.draw(raw); if (_boot || game.state === 'boot') return; }
    Post.tickQuality(rawFull); tick(raw); Post.render(); HUD.draw(raw);
  } catch (e) { const k = String(e && e.stack || e); if (!_errSeen.has(k)) { _errSeen.add(k); console.error(e); } }
}
// small inspection hooks (used for testing; harmless otherwise)
window.__vd = { game, Q, VIEW, Flow, Brain, Post, CAM, THEMES, Nav, Coins, Lights, FX, FINU, VOLU, DOFU, SKYP, AOU, RESU, BLU, hemi, moon, lantern, scene, get deck() { return deck; }, get hero() { return hero; }, get errors() { return [..._errSeen]; }, GX,
  fast(n) { let e = null; for (let i = 0; i < n; i++) { try { tick(1 / 60); } catch (x) { e = String(x && x.stack || x); _errSeen.add(e); break; } } return e; },
  descend() { startRide(); },
  room(pred) { const r = deck.rooms.find(pred); if (!r) return false; hero.place((r.ax + 1) * TILE, (r.az + 1) * TILE, 0); CAM.x = hero.x; CAM.z = hero.z; Brain.reset(); return true; },
  async go(theme, ticks = 600) { if (theme) ThemeBag.force = theme; if (game.state === 'play') startRide(); for (let i = 0; i < 400 && (game.state !== 'play' || i < 3); i++) { this.fast(30); await new Promise(r => setTimeout(r, 20)); } this.fast(ticks); if (HUD.card) HUD.card = null; return game.state + ' ' + (deck && deck.theme.id) + ' d' + game.deckNo + ' ' + JSON.stringify([..._errSeen]).slice(0, 500); }, theme(id) { ThemeBag.force = id; }, lockQ(n) { Q.lock = true; Post.setLevel(n); } };
requestAnimationFrame(frame);
