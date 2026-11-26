// =====================================================================================
//  DECK BUILDER: layout -> decorated, lit, populated 3D deck (time-sliced generator), plus navigation
// =====================================================================================
let deck = null;                       // the live deck
const WALL_H = [0, .8, 3.0, 5.6], SKIRT = -2.6;
function deckSolidAt(gx, gz) {
  const d = deck; if (gx < 0 || gz < 0 || gx >= d.W || gz >= d.H) return true;
  const i = gz * d.W + gx; return d.solid[i] === 1 || d.voidc[i] !== 0 || d.doorBlock[i] !== 0;
}
const D = {
  rng: null, deck: null,
  free(x, z) { const d = this.deck, i = z * d.W + x; return !d.solid[i] && !d.occ[i] && !d.keep[i] && !d.voidc[i]; },
  walk(x, z) { const d = this.deck, i = z * d.W + x; return !d.solid[i] && !d.blocked[i] && !d.voidc[i]; },
  canBlock(x, z) {            // would blocking this cell split the walkable area around it?
    const w = (dx, dz) => this.walk(x + dx, z + dz) ? 1 : 0;
    const n = w(0, -1), e = w(1, 0), s = w(0, 1), ww = w(-1, 0), orth = n + e + s + ww;
    const links = (n & e & w(1, -1)) + (e & s & w(1, 1)) + (s & ww & w(-1, 1)) + (ww & n & w(-1, -1));
    return orth === 0 || orth - links <= 1;
  },
  block(x, z) { if (!this.free(x, z) || !this.canBlock(x, z)) return false; const d = this.deck, i = z * d.W + x; d.occ[i] = 1; d.blocked[i] = 1; return true; },
  take(x, z) { const d = this.deck; d.occ[z * d.W + x] = 1; },
  spots(room, n, o = {}) {
    const d = this.deck, W = d.W, out = []; if (n <= 0) return out;
    const cand = [];
    for (const i of room.cells) {
      const x = i % W, z = (i / W) | 0; if (!this.free(x, z)) continue;
      let rot = 0;
      if (o.wall) { const nW = d.wallH[i - W] >= 2, wW = d.wallH[i - 1] >= 2; if (!nW && !wW) continue; rot = nW ? 0 : HPI; }
      if (o.inner || o.rows || o.big) { let ok = true; const rr = o.big ? 2 : 1; for (let dz = -rr; dz <= rr && ok; dz++) for (let dx = -rr; dx <= rr; dx++) if (d.solid[i + dz * W + dx]) { ok = false; break; } if (!ok) continue; }
      if (o.rows && (((x - room.x0) & 1) === 0 || ((z - room.z0) & 1) === 0)) continue;
      cand.push({ x: cellC(x), z: cellC(z), cx: x, cz: z, rot });
    }
    this.rng.shuffle(cand);
    for (const c of cand) {
      if (out.length >= n) break;
      if (o.big) { let ok = true; for (let dz = -1; dz <= 1 && ok; dz++) for (let dx = -1; dx <= 1; dx++) if (!this.free(c.cx + dx, c.cz + dz)) { ok = false; break; } if (!ok) continue; }
      if (o.block) { if (!this.block(c.cx, c.cz)) continue; } else this.take(c.cx, c.cz);
      if (o.big) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) this.take(c.cx + dx, c.cz + dz);
      out.push(c);
    }
    return out;
  },
  pickSlots(room, n, pred) {
    const c = room.slots.filter(s => !s.used && !s.pil && (!pred || pred(s))); this.rng.shuffle(c); const out = c.slice(0, Math.max(0, n)); for (const s of out) s.used = true; return out;
  },
  rectFree(x0, z0, w, h) {
    for (let z = z0; z < z0 + h; z++) for (let x = x0; x < x0 + w; x++) if (!this.free(x, z)) return false;
    for (let z = z0 - 1; z <= z0 + h; z++) for (let x = x0 - 1; x <= x0 + w; x++) { if (x >= x0 && x < x0 + w && z >= z0 && z < z0 + h) continue; if (!this.walk(x, z)) return false; }
    return true;
  },
  rectBlock(x0, z0, w, h) { const d = this.deck; for (let z = z0; z < z0 + h; z++) for (let x = x0; x < x0 + w; x++) { d.occ[z * d.W + x] = 1; d.blocked[z * d.W + x] = 1; } for (let z = z0 - 1; z <= z0 + h; z++) for (let x = x0 - 1; x <= x0 + w; x++) d.occ[z * d.W + x] = 1; },
  centerpiece(room, fn) {
    if (room.center || room.w < 5 || room.h < 5) return false;
    if (!this.rectFree(room.ax, room.az, 2, 2)) return false;
    this.rectBlock(room.ax, room.az, 2, 2); room.center = true; fn((room.ax + 1) * TILE, (room.az + 1) * TILE); return true;
  },
  area(room, w, h) {
    for (let t = 0; t < 40; t++) {
      const rot = this.rng.chance(.5), cw = rot ? h : w, ch = rot ? w : h;
      if (room.w - cw - 2 < 0 || room.h - ch - 2 < 0) continue;
      const x0 = room.x0 + 1 + this.rng.int(0, room.w - cw - 2), z0 = room.z0 + 1 + this.rng.int(0, room.h - ch - 2);
      if (!this.rectFree(x0, z0, cw, ch)) continue;
      this.rectBlock(x0, z0, cw, ch); return { x: (x0 + cw / 2) * TILE, z: (z0 + ch / 2) * TILE, rotated: rot };
    }
    return null;
  },
  backFeature(room, fn) {
    const north = room.w >= room.h;
    if (north) { const cx0 = Math.round(room.cx) - 1, z0 = room.z0; if (!this.rectFree(cx0, z0, 2, 1) && !this.rectFreeLoose(cx0, z0, 2, 1)) return false; this.rectBlock(cx0, z0, 2, 1); fn((cx0 + 1) * TILE, (z0 + .5) * TILE + .1, 0); }
    else { const cz0 = Math.round(room.cz) - 1, x0 = room.x0; if (!this.rectFree(x0, cz0, 1, 2) && !this.rectFreeLoose(x0, cz0, 1, 2)) return false; this.rectBlock(x0, cz0, 1, 2); fn((x0 + .5) * TILE + .1, (cz0 + 1) * TILE, HPI); }
    return true;
  },
  rectFreeLoose(x0, z0, w, h) {    // against a wall: only the floor-side perimeter must stay walkable
    const d = this.deck;
    for (let z = z0; z < z0 + h; z++) for (let x = x0; x < x0 + w; x++) if (!this.free(x, z)) return false;
    for (let z = z0 - 1; z <= z0 + h; z++) for (let x = x0 - 1; x <= x0 + w; x++) { if (x >= x0 && x < x0 + w && z >= z0 && z < z0 + h) continue; if (d.solid[z * d.W + x]) continue; if (!this.walk(x, z)) return false; }
    // the walkable perimeter must be a single run: require the row/col directly in front fully walkable
    return true;
  },
  bayMouth(room) {
    const sl = room.slots.filter(s => !s.used && s.h >= 3);
    for (const s of sl) {
      const mates = sl.filter(o => o.rot === s.rot && (s.rot === 0 ? (o.cz === s.cz && Math.abs(o.cx - s.cx) === 1) : (o.cx === s.cx && Math.abs(o.cz - s.cz) === 1)));
      if (mates.length < 2) continue;
      s.used = true; for (const m of mates) m.used = true;
      const k = B.k, top = Math.min(s.h - .45, 4.6), a = B.theme.accent;
      P.viewport(k, s, 5.5, .45, top, false);
      k.at(s.x, 0, s.z, s.rot).tint(a[0] * 1.3, a[1] * 1.3, a[2] * 1.3).geo(G.plane, 'field', 0, (.45 + top) / 2, .16, 5.5, top - .45, 1).tint(1).box('hazard', 0, .25, .12, 5.9, .4, .14).box('hazard', 0, top + .22, .12, 5.9, .26, .14);
      const w = k.wp(0, 2, .8); B.light(w[0], w[1], w[2], a[0], a[1], a[2], 9, 10, .25);
      return true;
    }
    return false;
  },
  hazard(type, cx, cz, extra) { const d = this.deck, s = Object.assign({ type, cx, cz, x: cellC(cx), z: cellC(cz) }, extra || {}); d.hazSpecs.push(s); d.hazardCell[cz * d.W + cx] = 1; hazardStatic(B.k, s); return s; },
  lavaChannel(room) {
    const d = this.deck, W = d.W;
    for (let t = 0; t < 30; t++) {
      const i = this.rng.pick(room.cells), x = i % W, z = (i / W) | 0, dir = this.rng.int(0, 1), len = this.rng.int(3, 6), run = [];
      for (let s = 0; s < len; s++) { const nx = x + (dir ? 0 : s), nz = z + (dir ? s : 0); if (d.region[nz * W + nx] !== room.id || !this.block(nx, nz)) break; run.push([nx, nz]); }
      if (run.length < 3) { for (const c of run) { d.occ[c[1] * W + c[0]] = 0; d.blocked[c[1] * W + c[0]] = 0; } continue; }
      for (let s = 0; s < run.length; s++) { const c = run[s]; d.voidc[c[1] * W + c[0]] = 2; if (s % 2 === 0) B.light(cellC(c[0]), .5, cellC(c[1]), 1, .45, .1, 10, 7, .3); B.emit('ember', cellC(c[0]), .1, cellC(c[1]), 2.5, 7, 2.6, .5); }
      const m = run[run.length >> 1]; B.haze(cellC(m[0]), .3, cellC(m[1]), run.length * .8, 1); return true;
    }
    return false;
  },
  hole(room) {
    const d = this.deck, W = d.W, c = this.spots(room, 1, { big: true, block: true })[0]; if (!c) return false;
    const cells = [[c.cx, c.cz]]; d.occ[c.cz * W + c.cx] = 1;
    for (let t = 0; t < 3; t++) { const b = this.rng.pick(cells), k = this.rng.int(0, 3), nx = b[0] + DX4[k], nz = b[1] + DZ4[k]; if (d.region[nz * W + nx] !== room.id || d.keep[nz * W + nx] || d.solid[nz * W + nx] || d.blocked[nz * W + nx] || !this.canBlock(nx, nz)) continue; d.occ[nz * W + nx] = 1; d.blocked[nz * W + nx] = 1; cells.push([nx, nz]); }
    let mx = 0, mz = 0; for (const h of cells) { d.voidc[h[1] * W + h[0]] = 1; mx += cellC(h[0]); mz += cellC(h[1]); }
    P.tornEdge(B.k, mx / cells.length, mz / cells.length, 9, 1.2 + cells.length * .28);
    B.spot(mx / cells.length + 1.5, 5, mz / cells.length + 1.5, mx / cells.length, 0, mz / cells.length, .6, .4, .9, 45, .7);
    return true;
  }
};
function wallSide(bt, mat, gx, gz, dir, y0, y1, cb, ct, tr = 1, tg = 1, tb = 1) {
  const X0 = gx * TILE, X1 = X0 + TILE, Z0 = gz * TILE, Z1 = Z0 + TILE;
  if (dir === 0) bt.quad(mat, X1, y0, Z1, X1, y0, Z0, X1, y1, Z0, X1, y1, Z1, 1, 0, 0, cb, cb, ct, ct, tr, tg, tb);
  else if (dir === 1) bt.quad(mat, X0, y0, Z1, X1, y0, Z1, X1, y1, Z1, X0, y1, Z1, 0, 0, 1, cb, cb, ct, ct, tr, tg, tb);
  else if (dir === 2) bt.quad(mat, X0, y0, Z0, X0, y0, Z1, X0, y1, Z1, X0, y1, Z0, -1, 0, 0, cb, cb, ct, ct, tr, tg, tb);
  else bt.quad(mat, X1, y0, Z0, X0, y0, Z0, X0, y1, Z0, X1, y1, Z0, 0, 0, -1, cb, cb, ct, ct, tr, tg, tb);
}
function decorRoom(room) {
  const d = D.deck, r = D.rng, k = B.k, th = B.theme, big = room.cells.length > 40, special = room.tags.lift || room.tags.start || room.tags.arena;
  // architecture on every visible wall face: skirting, cornice, pilasters with (for grand walls) sectioned vault ribs
  for (const s of room.slots) { k.at(s.x, 0, s.z, s.rot).boxB('trim', 0, 0, .04, 2, .16, .08).boxB('trim', 0, s.h - .16, .06, 2, .16, .12); if (s.pil) P.pilaster(k, s, s.h > 4); }
  const nS = room.slots.length;
  for (const s of D.pickSlots(room, Math.max(1, Math.round(nS / 6)))) P.sconce(k, s, s.h > 4 ? 2.4 : 2.05);
  if (!special && !room.tags.vault && !room.tags.key) carveRoom(room);
  if (room.tags.start) { P.liftPad(k, d.startX, d.startZ, false); }
  if (room.tags.lift) { P.liftPad(k, d.exitX, d.exitZ, true); return; }
  if (room.tags.arena) {
    const R0 = 5.2 * TILE, cx = room.cx * TILE, cz = room.cz * TILE;
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .31, gx = cellOf(cx + Math.cos(a) * R0), gz = cellOf(cz + Math.sin(a) * R0); if (D.block(gx, gz)) P.column(k, cellC(gx), cellC(gz), 4.2, i % 2 ? 1 : 2); }
    k.at(cx, 0, cz, 0).tint(th.accent[0] * .5, th.accent[1] * .5, th.accent[2] * .5).geo(G.ring, 'pool', 0, .035, 0, 7.5, 1, 7.5).geo(G.ring, 'pool', 0, .035, 0, 4, 1, 4).tint(1);
    for (const s of D.pickSlots(room, 4, s => s.h > 4)) P.banner(k, s, r.int(0, 5), s.h - .5);
    for (const s of D.pickSlots(room, 2, s => s.h >= 3)) P.viewport(k, s, 1.6, 1.3, s.h - .7);
    return;
  }
  if (room.tags.vault) {
    const x = (room.ax + 1) * TILE, z = (room.az + 1) * TILE; for (let dz = 0; dz < 2; dz++) for (let dx = 0; dx < 2; dx++) D.take(room.ax + dx, room.az + dz);
    k.at(x, 0, z, 0).cyl('stone', 0, 0, 0, .7, .22, 8).cyl('trim', 0, .22, 0, .5, .7, 8, 0, 0, .7).cyl('trim', 0, .92, 0, .45, .08, 8).ring('gAccent', 0, .05, 0, 1.1, false, HPI, 0, 0, .03);
    B.obst(x, z, .6); B.spot(x + .1, 5.5, z + .1, x, 0, z, .7, .8, 1, 60, .42);
    if (!d.relics.length && (d.depth % 2 === 1 || d.depth === 2)) d.relics.push({ x, z, room: room.id }); else { k.geo(G.bowl, 'trim', 0, 1, 0, .5, .5, .5); const f = th.flame; k.flame(0, 1.2, 0, .5, .8, f[0], f[1], f[2]); B.light(x, 1.8, z, f[0] / 5, f[1] / 5, f[2] / 5, 12, 9); for (const s of D.spots(room, 1, { wall: true, block: true })) d.cacheSpecs.push({ x: s.x, z: s.z, rot: s.rot, rich: true }); }
    for (const s of D.spots(room, 1, { wall: true, block: true })) d.cacheSpecs.push({ x: s.x, z: s.z, rot: s.rot, rich: true });
    for (const s of D.pickSlots(room, 2)) P.relief(k, s, 1.9);
    return;
  }
  if (room.tags.key) { const x = (room.ax + 1) * TILE, z = (room.az + 1) * TILE; for (let dz = -1; dz < 3; dz++) for (let dx = -1; dx < 3; dx++) D.take(room.ax + dx, room.az + dz); k.at(x, 0, z, 0).cyl('trim', 0, 0, 0, .55, .1, 8).ring('gAccent', 0, .06, 0, .9, false, HPI, 0, 0, .03); d.keyPos = { x, z }; B.light(x, 1.6, z, th.accent[0], th.accent[1], th.accent[2], 7, 7, .2); room.center = true; }
  if (!special) th.decor(D, room);
  // colonnades in the great halls, a ring of columns in the large round chambers
  if (room.type === 'hall') {
    const horiz = room.w >= room.h; let n = 0;
    if (horiz) for (let x = room.x0 + 1; x <= room.x1 - 1; x += 2) for (const z of [room.z0 + 1, room.z1 - 1]) { if (D.block(x, z)) P.column(k, cellC(x), cellC(z), z === room.z0 + 1 ? 4.4 : 3.3, (n++ % 3 === 0) ? 1 : (r.chance(.25) ? 3 : 0)); }
    else for (let z = room.z0 + 1; z <= room.z1 - 1; z += 2) for (const x of [room.x0 + 1, room.x1 - 1]) { if (D.block(x, z)) P.column(k, cellC(x), cellC(z), x === room.x0 + 1 ? 4.4 : 3.3, (n++ % 3 === 0) ? 1 : (r.chance(.25) ? 3 : 0)); }
  } else if (room.type === 'round' && room.w >= 9) {
    const rr = (room.w / 2 - 1.6) * TILE, cx = room.cx * TILE, cz = room.cz * TILE;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .52, gx = cellOf(cx + Math.cos(a) * rr), gz = cellOf(cz + Math.sin(a) * rr); if (D.block(gx, gz)) P.column(k, cellC(gx), cellC(gz), 3.6, i % 3 === 0 ? 2 : 0); }
  }
  if (!special && r.chance(th.statues === undefined ? .45 : th.statues) && room.cells.length > 20) for (const s of D.spots(room, big ? 2 : 1, { block: true, wall: true })) P.statue(k, s.x, s.z, s.rot + (s.rot === 0 ? 0 : 0), r.range(1.25, 1.7), r.chance(.25));
  for (const s of D.pickSlots(room, r.int(0, 2) + (room.type === 'hall' ? 2 : 0), s => s.h > 2.5)) P.banner(k, s, r.int(0, 5), s.h - .45);
  const grand = room.slots.some(s => s.h > 4);
  for (const s of D.pickSlots(room, grand ? r.int(1, 2) : (r.chance(.35) ? 1 : 0), s => s.h >= 3)) P.viewport(k, s, 1.5, 1.25, s.h - .7);
  for (const s of D.pickSlots(room, r.int(0, 2))) P.relief(k, s, 1.85);
  if (!special) for (const s of D.pickSlots(room, r.int(0, 1) + (big ? 1 : 0))) { if (d.occ[s.cz * d.W + s.cx] || d.keep[s.cz * d.W + s.cx]) continue; D.take(s.cx, s.cz); P.console(k, s, r.int(0, 3)); }
  for (const s of room.slots) if (!s.used && !s.pil && r.chance(.22)) { s.used = true; P.pipes(k, s, 2.45, false); }
  if (nS > 5 && r.chance(.45)) { const a = r.pick(room.slots), b = r.pick(room.slots), dd = Math.hypot(a.x - b.x, a.z - b.z); if (a !== b && dd > 2.5 && dd < 9) P.cables(k, a.x, a.h - .2, a.z, b.x, b.h - .2, b.z, .5 + dd * .12, true); }
  if (special) return;
  if (r.chance(.55)) for (const s of D.spots(room, big ? 2 : 1, { block: true })) P.brazier(k, s.x, s.z, 1);
  for (const s of D.spots(room, r.int(0, 3), {})) P.bones(k, s.x + r.range(-.4, .4), s.z + r.range(-.4, .4));
  if (r.chance(.4)) for (const s of D.spots(room, 1, { block: true })) P.droid(k, s.x, s.z);
  if (r.chance(.3)) for (const s of D.spots(room, 1, { block: true })) P.wreckage(k, s.x, s.z);
  // breakable cargo: crates and fuel drums
  const nb = r.int(0, big ? 3 : 2);
  for (let c = 0; c < nb; c++) for (const s of D.spots(room, r.int(1, 3), { block: true, wall: r.chance(.6) })) d.breakSpecs.push({ type: r.chance(.28) ? 'drum' : 'crate', x: s.x + r.range(-.2, .2), z: s.z + r.range(-.2, .2), rot: r.range(0, TAU), cx: s.cx, cz: s.cz });
  if (r.chance(.5)) for (const s of D.spots(room, 1, { wall: true, block: true })) d.cacheSpecs.push({ x: s.x, z: s.z, rot: s.rot, rich: false });
}
function decorCorridors() {
  const d = D.deck, r = D.rng, k = B.k, W = d.W; let n = 0;
  for (const s of d.corrSlots) {
    k.at(s.x, 0, s.z, s.rot).boxB('trim', 0, 0, .04, 2, .16, .08).boxB('trim', 0, s.h - .16, .06, 2, .16, .12);
    if (s.pil) { P.pilaster(k, s, s.h > 4); continue; }
    n++;
    if (n % 5 === 2) P.sconce(k, s, 2.05); else if (r.chance(.2)) P.pipes(k, s, 2.45, r.chance(.2)); else if (s.h > 2.5 && r.chance(.07)) P.banner(k, s, r.int(0, 5), s.h - .45); else if (s.h >= 3 && r.chance(.06)) P.viewport(k, s, 1.4, 1.3, s.h - .7); else if (r.chance(.05)) P.relief(k, s, 1.85);
  }
  for (const c of d.L.corridors) for (let i = 4; i < c.anchors.length - 4; i += r.int(5, 9)) {
    const a = c.anchors[i], x = a % W, z = (a / W) | 0; if (d.region[a] !== CORR || d.keep[a]) continue;
    if (r.chance(.3)) P.bones(k, cellC(x) + r.range(0, 2), cellC(z) + r.range(0, 2));
    else if (r.chance(.2) && d.wallH[a - W] >= 2 && d.solid[a + 2 * W]) P.cables(k, cellC(x), 2.8, z * TILE, cellC(x) + 1, .9, (z + 2) * TILE, .6, true);
  }
  for (const nk of d.L.nooks) { if (D.free(nk.x, nk.z)) d.cacheSpecs.push({ x: (nk.x + 1) * TILE, z: (nk.z + 1) * TILE, rot: 0, rich: false }); }
}
// ------------------------------------------------------------------ the time-sliced build
function* buildDeck(seed, deckNo, theme) {
  const boss = deckNo % 3 === 0;
  const L = genLayout(seed, deckNo, boss); yield;
  const W = L.W, H = L.H, N = W * H, rng = new RNG(seed ^ 0x9e3779b9);
  const d = {
    L, W, H, N, seed, depth: deckNo, theme, boss, solid: L.solid, region: L.region, wallH: L.wallH, fill: L.fill, rooms: L.rooms,
    occ: new Uint8Array(N), blocked: new Uint8Array(N), voidc: new Uint8Array(N), keep: new Uint8Array(N), doorBlock: new Uint8Array(N), doorAt: new Uint8Array(N), hazardCell: new Uint8Array(N), explored: new Uint8Array(N),
    obst: new Array(N), lights: [], spots: [], emits: [], hazes: [], anim: [], ownGeoms: [], group: new Group(), slots: [], corrSlots: [],
    hazSpecs: [], cacheSpecs: [], breakSpecs: [], relics: [], keyPos: null, monsters: [], doors: [], hazards: [], caches: [], breakables: [], pickups: [], projectiles: [], zones: [], boss: null, bossSpec: null,
    startX: 0, startZ: 0, exitX: 0, exitZ: 0, roomsSeen: 0, gatesOn: false, flow: new Uint16Array(N), exploredDirty: true
  };
  const sr = L.rooms[L.start], lr = L.rooms[L.lift];
  d.startX = (sr.ax + 1) * TILE; d.startZ = (sr.az + 1) * TILE; d.exitX = (lr.ax + 1) * TILE; d.exitZ = (lr.az + 1) * TILE;
  d.isBoss = boss;
  B.deck = d; B.theme = theme; B.rng = rng; B.batch = new Batcher(16); B.k = new Kit(B.batch); D.rng = rng; D.deck = d;
  // keep-clear zones: doorways, lift pads, arena floor
  const keepR = (cx, cz, rr) => { for (let dz = -rr; dz <= rr; dz++) for (let dx = -rr; dx <= rr; dx++) { const x = cx + dx, z = cz + dz; if (x > 0 && z > 0 && x < W && z < H) d.keep[z * W + x] = 1; } };
  for (const dr of L.doors) { keepR(dr.c1 % W, (dr.c1 / W) | 0, 2); keepR(dr.c2 % W, (dr.c2 / W) | 0, 2); }
  for (const g of L.arenaGates) keepR(g % W, (g / W) | 0, 1);
  for (const i of lr.cells) d.keep[i] = 1; keepR(sr.ax, sr.az, 1); keepR(sr.ax + 1, sr.az + 1, 1);
  if (L.arena >= 0) { const ar = L.rooms[L.arena]; for (const i of ar.cells) { const x = i % W, z = (i / W) | 0; if (Math.hypot(x + .5 - ar.cx, z + .5 - ar.cz) < 4.6) d.keep[i] = 1; } }
  // room boundary cells that open onto corridors stay clear too
  for (let i = W; i < N - W; i++) if (L.region[i] >= 0 && (L.region[i - 1] === CORR || L.region[i + 1] === CORR || L.region[i - W] === CORR || L.region[i + W] === CORR)) keepR(i % W, (i / W) | 0, 1);
  // wall slots: every tall wall face the camera can see
  for (const r of L.rooms) { r.slots = []; r.center = false; }
  for (let z = 1; z < H - 1; z++) for (let x = 1; x < W - 1; x++) {
    const i = z * W + x, wh = L.wallH[i]; if (wh < 2) continue; const h = WALL_H[wh];
    if (!L.solid[i + W]) { const rg = L.region[i + W], s = { x: (x + .5) * TILE, z: (z + 1) * TILE, rot: 0, h, cx: x, cz: z + 1, pil: (x & 1) === 0, used: false }; if (!d.keep[i + W] || rg >= 0) (rg >= 0 ? L.rooms[rg].slots : d.corrSlots).push(s); }
    if (!L.solid[i + 1]) { const rg = L.region[i + 1], s = { x: (x + 1) * TILE, z: (z + .5) * TILE, rot: HPI, h, cx: x + 1, cz: z, pil: (z & 1) === 0, used: false }; if (!d.keep[i + 1] || rg >= 0) (rg >= 0 ? L.rooms[rg].slots : d.corrSlots).push(s); }
  }
  yield;
  for (const r of L.rooms) { decorRoom(r); yield; }
  decorCorridors(); yield;
  // ---- hazards / traps
  placeHazards(d, rng); yield;
  // ---- floors, water, voids
  const bt = B.batch, sol = L.solid, isS = (x, z) => x < 0 || z < 0 || x >= W || z >= H || sol[z * W + x] === 1;
  const water = !!theme.water;
  for (let z = 0; z < H; z++) {
    for (let x = 0; x < W; x++) {
      const i = z * W + x; if (sol[i]) continue;
      const X0 = x * TILE, X1 = X0 + TILE, Z0 = z * TILE, Z1 = Z0 + TILE;
      if (d.voidc[i]) {
        const vt = d.voidc[i], lava = vt === 2 || vt === 4, deep = vt > 2, y = vt === 2 ? -.14 : vt === 1 ? -.55 : vt === 3 ? -3.6 : -2.3;
        bt.quad(lava ? 'lava' : 'portal', X0, y, Z1, X1, y, Z1, X1, y, Z0, X0, y, Z0, 0, 1, 0);
        for (let k = 0; k < 4; k++) { const nx = x + DX4[k], nz = z + DZ4[k]; if (d.voidc[nz * W + nx]) continue; wallSide(bt, deep ? 'wall' : lava ? 'iron' : 'hull', nx, nz, (k + 2) & 3, y, 0, lava ? 1.7 : deep ? .3 : .6, lava ? .7 : 1, lava ? 1.4 : 1, lava ? .6 : 1, lava ? .3 : 1); if (deep) wallSide(bt, 'trim', nx, nz, (k + 2) & 3, -.14, 0, 1, 1); }
        continue;
      }
      const g = .9 + hash2i(x, z, seed) * .2;
      const c00 = (isS(x - 1, z - 1) || isS(x, z - 1) || isS(x - 1, z)) ? .58 : 1, c10 = (isS(x + 1, z - 1) || isS(x, z - 1) || isS(x + 1, z)) ? .58 : 1;
      const c01 = (isS(x - 1, z + 1) || isS(x, z + 1) || isS(x - 1, z)) ? .58 : 1, c11 = (isS(x + 1, z + 1) || isS(x, z + 1) || isS(x + 1, z)) ? .58 : 1;
      bt.quad('floor', X0, 0, Z1, X1, 0, Z1, X1, 0, Z0, X0, 0, Z0, 0, 1, 0, c01, c11, c10, c00, g, g, g);
      if (water) bt.quad('water', X0, .17, Z1, X1, .17, Z1, X1, .17, Z0, X0, .17, Z0, 0, 1, 0, 1, 1, 1, 1, .04 + theme.accent[0] * .05, .1 + theme.accent[1] * .1, .12 + theme.accent[2] * .1);
    }
    if ((z & 15) === 15) yield;
  }
  // ---- bulkheads: low cut-away stubs in front, tall and grand walls behind, poché caps, slab skirt
  const hAt = (x, z) => { if (x < 0 || z < 0 || x >= W || z >= H) return SKIRT; const i = z * W + x; if (!sol[i]) return 0; if (L.wallH[i]) return WALL_H[L.wallH[i]]; return L.fill[i] ? WALL_H[1] : SKIRT; };
  for (let z = 0; z < H; z++) {
    for (let x = 0; x < W; x++) {
      const i = z * W + x; if (!sol[i] || (!L.wallH[i] && !L.fill[i])) continue;
      const h = hAt(x, z), X0 = x * TILE, X1 = X0 + TILE, Z0 = z * TILE, Z1 = Z0 + TILE, g = .88 + hash2i(x, z, seed + 5) * .24;
      bt.quad('cap', X0, h, Z1, X1, h, Z1, X1, h, Z0, X0, h, Z0, 0, 1, 0, 1, 1, 1, 1, g, g, g);
      for (let k = 0; k < 4; k++) {
        const hn = hAt(x + DX4[k], z + DZ4[k]); if (hn >= h) continue;
        if (hn < 0) { wallSide(bt, 'wall', x, z, k, 0, h, .5, 1); wallSide(bt, 'hull', x, z, k, SKIRT, 0, .35, .9); }
        else wallSide(bt, 'wall', x, z, k, hn, h, hn < .01 ? .5 : .8, 1);
      }
      // ribs under the slab edge, so the deck reads as a thick sectioned plate
      if (hAt(x + 1, z) < 0 && (z & 1) === 0) B.k.at(X1, 0, Z0 + 1, 0).tint(.7).box('hull', .12, -1.3, 0, .24, 2.4, .3).tint(1);
      if (hAt(x, z + 1) < 0 && (x & 1) === 0) B.k.at(X0 + 1, 0, Z1, 0).tint(.7).box('hull', 0, -1.3, .12, .3, 2.4, .24).tint(1);
    }
    if ((z & 15) === 15) yield;
  }
  // ---- door frames (the leaves are dynamic)
  for (const dr of L.doors) { const x = dr.x * TILE, z = dr.z * TILE, rot = dr.ax ? HPI : 0; P.doorFrame(B.k, dr, x, z, rot); }
  yield;
  // ---- commit static geometry
  for (const mesh of B.batch.build(d.group)) { d.ownGeoms.push(mesh.geometry); yield; }
  // ---- dynamic inhabitants
  for (const dr of L.doors) { d.doors.push(new Door(d, dr)); }
  for (const hs of d.hazSpecs) { d.hazards.push(new Hazard(d, hs)); }
  for (const cs of d.cacheSpecs) d.caches.push(new Cache(d, cs));
  d.breakMeshes = makeBreakableMeshes(d);
  yield;
  if (d.keyPos) d.pickups.push(new Pickup(d, 'key', d.keyPos.x, d.keyPos.z));
  for (const rl of d.relics) d.pickups.push(new Pickup(d, 'relic', rl.x, rl.z));
  yield* populate(d, rng);
  // nav: breakables block until smashed
  for (const b of d.breakables) d.blocked[b.cz * W + b.cx] = 1;
  return d;
}
function placeHazards(d, rng) {
  const L = d.L, W = d.W, th = d.theme, want = Math.min(11, 1 + Math.floor(d.depth * .9)), types = th.hazards; let made = 0;
  const corrOK = (x, z) => { const i = z * W + x; return d.region[i] === CORR && !d.occ[i] && !d.keep[i] && !d.hazardCell[i]; };
  for (let t = 0; t < 90 && made < want; t++) {
    const type = rng.pick(types);
    if (type === 'laser' || type === 'crusher' || type === 'vent') {
      const c = rng.pick(L.corridors); if (c.anchors.length < 9) continue; const k = rng.int(3, c.anchors.length - 5), a = c.anchors[k], b = c.anchors[k + 1], x = a % W, z = (a / W) | 0, alongX = Math.abs(b - a) === 1;
      const c1x = x, c1z = z, c2x = alongX ? x : x + 1, c2z = alongX ? z + 1 : z;
      if (!corrOK(c1x, c1z) || !corrOK(c2x, c2z)) continue;
      const f1 = alongX ? (z - 1) * W + x : z * W + x - 1, f2 = alongX ? (z + 2) * W + x : z * W + x + 2;
      if (!d.solid[f1] || !d.solid[f2]) continue;
      if (type === 'vent') { D.hazard('vent', rng.chance(.5) ? c1x : c2x, rng.chance(.5) ? c1z : c2z, { ph: rng.range(0, 4) }); }
      else if (type === 'laser') { const s = D.hazard('laser', c1x, c1z, { alongX, x: alongX ? cellC(x) : (x + 1) * TILE, z: alongX ? (z + 1) * TILE : cellC(z), ph: rng.range(0, 4) }); d.hazardCell[c2z * W + c2x] = 1; s.c2 = c2z * W + c2x; }
      else { D.hazard('crusher', c1x, c1z, { ph: 0 }); D.hazard('crusher', c2x, c2z, { ph: 1.4 }); D.take(c1x, c1z); D.take(c2x, c2z); }
      made++;
    } else if (type === 'arc' || type === 'cutter' || type === 'eggs') {
      const cand = L.rooms.filter(r => !r.tags.lift && !r.tags.start && !r.tags.arena && !r.tags.vault && r.cells.length > 20 && !r.haz); if (!cand.length) continue;
      const room = rng.pick(cand);
      if (type === 'arc') { const s = D.spots(room, 2, { block: true, inner: true }); if (s.length === 2 && Math.hypot(s[0].x - s[1].x, s[0].z - s[1].z) > 5) { D.hazard('arc', s[0].cx, s[0].cz, { x2: s[1].x, z2: s[1].z, ph: rng.range(0, 4) }); room.haz = true; made++; } }
      else if (type === 'cutter') { const s = D.spots(room, 1, { block: true, big: true }); if (s.length) { D.hazard('cutter', s[0].cx, s[0].cz, { len: Math.min(7, Math.min(room.w, room.h) * .8), ph: rng.range(0, TAU), dir: rng.sign() }); room.haz = true; made++; } }
      else { const s = D.spots(room, 1, { block: true }); if (s.length) { D.hazard('eggs', s[0].cx, s[0].cz); made++; } }
    }
  }
}
function* populate(d, rng) {
  const L = d.L, W = d.W, th = d.theme, depth = d.depth, eliteP = Math.min(.34, .05 + depth * .022);
  const pickKind = () => rng.weighted(th.mobs);
  const freeCell = (cells) => { for (let t = 0; t < 30; t++) { const i = rng.pick(cells); if (d.solid[i] || d.blocked[i] || d.voidc[i] || d.keep[i] === 2) continue; return i; } return -1; };
  const put = (kind, i, elite) => { const x = cellC(i % W) + rng.range(-.5, .5), z = cellC((i / W) | 0) + rng.range(-.5, .5); if (dist2(x, z, d.startX, d.startZ) < 9 * 9) return; spawnMonster(d, kind, x, z, elite); };
  let c = 0;
  for (const r of L.rooms) {
    if (r.tags.start || r.tags.lift) continue;
    if (r.tags.arena) { d.bossSpec = { kind: th.boss, x: r.cx * TILE, z: r.cz * TILE, room: r.id }; continue; }
    let n = clamp(Math.round(r.cells.length / 9 * (.85 + depth * .06)), 2, 12);
    if (r.tags.vault) { n = 2; }
    for (let k = 0; k < n; k++) {
      const kind = pickKind(), elite = r.tags.vault || (r.tags.key && k === 0) || rng.chance(eliteP);
      const cnt = kind === 'scuttler' ? 3 : kind === 'bomber' ? 2 : 1;
      for (let j = 0; j < cnt; j++) { const i = freeCell(r.cells); if (i >= 0) put(kind, i, elite && j === 0); }
    }
    if (++c % 3 === 0) yield;
  }
  for (const cor of L.corridors) for (let k = 5; k < cor.anchors.length - 5; k += rng.int(7, 10)) {
    if (!rng.chance(.7)) continue; const a = cor.anchors[k]; if (d.region[a] !== CORR || d.blocked[a]) continue;
    const kind = rng.weighted([['scuttler', 3], ['husk', 3], ['drone', 2], ['ooze', 1.5]]), cnt = kind === 'scuttler' ? rng.int(2, 3) : (kind === 'husk' ? rng.int(1, 2) : 1);
    for (let j = 0; j < cnt; j++) put(kind, a + (j & 1) + ((j >> 1) & 1) * W, false);
  }
  yield;
}
function activateDeck(d) {
  deck = d; scene.add(d.group); Lights.clear(); Post.hazes = d.hazes;
  for (const l of d.lights) Lights.add(l[0], l[1], l[2], l[3], l[4], l[5], l[6], l[7], l[8]);
  for (const s of d.spots) Lights.addSpot(s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7], s[8], s[9], s[10]);
  FX.emitters.length = 0; for (const e of d.emits) FX.emitter(e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7]);
  for (const h of d.hazards) h.activate();
}
function disposeDeck(d) {
  if (!d) return; scene.remove(d.group);
  for (const g of d.ownGeoms) g.dispose();
  for (const m of d.monsters) m.dispose(); if (d.boss) d.boss.dispose();
  for (const h of d.hazards) h.dispose(); for (const dr of d.doors) dr.dispose(); for (const p of d.pickups) p.dispose(); for (const c of d.caches) c.dispose();
  if (d.breakMeshes) for (const k in d.breakMeshes) { d.breakMeshes[k].dispose(); }
  d.group.clear();
}

// =====================================================================================
//  NAVIGATION: grid A* for the hero, flow field for monsters, line-of-sight
// =====================================================================================
const Nav = {
  heap: new MinHeap(), g: null, from: null, stamp: null, st: 0, q: null, flowT: 0,
  ensure(N) { if (!this.g || this.g.length !== N) { this.g = new Float32Array(N); this.from = new Int32Array(N); this.stamp = new Uint32Array(N); this.q = new Int32Array(N); } },
  // can a body stand in / cross this cell
  open(i, hasKey) {
    const d = deck; if (d.solid[i] || d.voidc[i] || d.blocked[i]) return false;
    const da = d.doorAt[i]; if (da) { const dr = d.doors[da - 1]; if (dr.locked && !(dr.exit && hasKey)) return false; } else if (d.doorBlock[i]) return false;
    return true;
  },
  path(sx, sz, tx, tz, hasKey, avoidHaz = true) {       // world -> list of world points (cell centres), or null
    const d = deck, W = d.W, N = d.N; this.ensure(N);
    let s = cellOf(sz) * W + cellOf(sx), t = cellOf(tz) * W + cellOf(tx);
    if (s < 0 || s >= N || t < 0 || t >= N) return null;
    if (!this.open(t, hasKey)) { t = this.nearestOpen(t, hasKey, tx, tz); if (t < 0) return null; }
    if (!this.open(s, hasKey)) { const s2 = this.nearestOpen(s, hasKey); if (s2 < 0) return null; s = s2; }
    const st = ++this.st, g = this.g, from = this.from, stamp = this.stamp, heap = this.heap; heap.k.length = 0; heap.v.length = 0;
    const txc = t % W, tzc = (t / W) | 0; g[s] = 0; from[s] = -1; stamp[s] = st; heap.push(s, 0); let found = false, guard = 0;
    while (heap.size && guard++ < 20000) {
      const c = heap.pop(); if (c === t) { found = true; break; }
      const x = c % W, z = (c / W) | 0, gc = g[c];
      for (let k = 0; k < 8; k++) {
        const dx = NB8X[k], dz = NB8Z[k], n = c + dx + dz * W; if (!this.open(n, hasKey)) continue;
        if (dx && dz && (!this.open(c + dx, hasKey) || !this.open(c + dz * W, hasKey))) continue;
        let cost = (dx && dz ? 1.414 : 1) + (avoidHaz && d.hazardCell[n] ? 5 : 0);
        if (d.solid[n - 1] || d.solid[n + 1] || d.solid[n - W] || d.solid[n + W]) cost += .25;
        const ng = gc + cost; if (stamp[n] === st && g[n] <= ng) continue;
        g[n] = ng; from[n] = c; stamp[n] = st; const hx = Math.abs(x + dx - txc), hz = Math.abs(z + dz - tzc); heap.push(n, ng + Math.max(hx, hz) + .414 * Math.min(hx, hz));
      }
    }
    if (!found) return null;
    const cells = []; for (let c = t; c >= 0; c = from[c]) cells.push(c); cells.reverse();
    const pts = []; for (const c of cells) pts.push({ x: cellC(c % W), z: cellC((c / W) | 0), c });
    return pts;
  },
  nearestOpen(i, hasKey, wx, wz) {     // nearest standable cell to a (possibly blocked) cell; ties broken by distance to the exact point
    const d = deck, W = d.W, x = i % W, z = (i / W) | 0; if (wx === undefined) { wx = cellC(x); wz = cellC(z); }
    for (let r = 1; r < 6; r++) {
      let best = -1, bd = 1e9;
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue; const nx = x + dx, nz = z + dz; if (nx < 1 || nz < 1 || nx >= W - 1 || nz >= d.H - 1) continue; const n = nz * W + nx; if (!this.open(n, hasKey)) continue; const dd = dist2(cellC(nx), cellC(nz), wx, wz); if (dd < bd) { bd = dd; best = n; } }
      if (best >= 0) return best;
    }
    return -1;
  },
  // straight walk possible for a body of radius ~.45? (samples the swept corridor)
  clear(x0, z0, x1, z1, hasKey) {
    const d = deck, W = d.W, dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz); if (len < .01) return true;
    const n = Math.ceil(len / .5), px = -dz / len * .46, pz = dx / len * .46;
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + dx * t, z = z0 + dz * t; if (!this.open(cellOf(z + pz) * W + cellOf(x + px), hasKey) || !this.open(cellOf(z - pz) * W + cellOf(x - px), hasKey)) return false; }
    return true;
  },
  los(x0, z0, x1, z1) {              // sight line blocked only by bulkheads and closed doors
    const d = deck, W = d.W, dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), n = Math.ceil(len / .7);
    for (let i = 1; i < n; i++) { const t = i / n, gx = cellOf(x0 + dx * t), gz = cellOf(z0 + dz * t), c = gz * W + gx; if (d.solid[c] || d.doorBlock[c]) return false; }
    return true;
  },
  // breadth-first distance field from the hero, read by every monster
  flow(hx, hz) {
    const d = deck, W = d.W, N = d.N, f = d.flow; this.ensure(N); f.fill(65535); const q = this.q; let qh = 0, qt = 0;
    const s = cellOf(hz) * W + cellOf(hx); if (s < 0 || s >= N) return; f[s] = 0; q[qt++] = s;
    while (qh < qt) {
      const c = q[qh++], dd = f[c] + 1; if (dd > 44) continue;
      for (let k = 0; k < 4; k++) { const n = c + DX4[k] + DZ4[k] * W; if (f[n] !== 65535 || d.solid[n] || d.voidc[n] || d.blocked[n]) continue; const da = d.doorAt[n]; if (da ? d.doors[da - 1].locked : d.doorBlock[n]) continue; f[n] = dd; q[qt++] = n; }
    }
  }
};
const NB8X = [1, 0, -1, 0, 1, 1, -1, -1], NB8Z = [0, 1, 0, -1, 1, -1, 1, -1];
// circle body vs bulkheads, doors, voids and prop obstacles
function collideWorld(e, fly) {
  const d = deck, r = e.r, W = d.W; let hit = false;
  if (e.okX !== undefined && deckSolidAt(cellOf(e.x), cellOf(e.z)) && !deckSolidAt(cellOf(e.okX), cellOf(e.okZ))) { e.x = e.okX; e.z = e.okZ; hit = true; }
  for (let pass = 0; pass < 2; pass++) {
    const gx0 = cellOf(e.x - r), gx1 = cellOf(e.x + r), gz0 = cellOf(e.z - r), gz1 = cellOf(e.z + r);
    for (let gz = gz0; gz <= gz1; gz++) for (let gx = gx0; gx <= gx1; gx++) {
      if (!deckSolidAt(gx, gz)) continue;
      const minx = gx * TILE, maxx = minx + TILE, minz = gz * TILE, maxz = minz + TILE, cx = clamp(e.x, minx, maxx), cz = clamp(e.z, minz, maxz), dx = e.x - cx, dz = e.z - cz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue; hit = true;
      if (d2 > 1e-8) { const dd = Math.sqrt(d2), p = r - dd; e.x += dx / dd * p; e.z += dz / dd * p; }
      else { const l = e.x - minx, rr = maxx - e.x, t = e.z - minz, b = maxz - e.z, m = Math.min(l, rr, t, b); if (m === l) e.x = minx - r; else if (m === rr) e.x = maxx + r; else if (m === t) e.z = minz - r; else e.z = maxz + r; }
    }
  }
  if (!fly) {
    const gx = cellOf(e.x), gz = cellOf(e.z);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const x = gx + dx, z = gz + dz; if (x < 0 || z < 0 || x >= W || z >= d.H) continue; const list = d.obst[z * W + x]; if (!list) continue;
      for (const o of list) { if (!o.on) continue; const ox = e.x - o.x, oz = e.z - o.z, rr = r + o.r, d2 = ox * ox + oz * oz; if (d2 < rr * rr && d2 > 1e-6) { const dd = Math.sqrt(d2), p = rr - dd; e.x += ox / dd * p; e.z += oz / dd * p; hit = true; } }
    }
  }
  if (!deckSolidAt(cellOf(e.x), cellOf(e.z))) { e.okX = e.x; e.okZ = e.z; }
  return hit;
}
function regionAt(x, z) { const d = deck, gx = cellOf(x), gz = cellOf(z); if (gx < 0 || gz < 0 || gx >= d.W || gz >= d.H) return -1; return d.region[gz * d.W + gx]; }
