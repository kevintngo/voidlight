// =====================================================================================
//  DECK LAYOUT GENERATOR  (pure data, seed -> rooms / corridors / doors, fully validated)
// =====================================================================================
const CORR = -2;
class MinHeap {
  constructor() { this.k = []; this.v = []; }
  get size() { return this.k.length; }
  push(v, k) { const K = this.k, V = this.v; let i = K.length; K.push(k); V.push(v); while (i > 0) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; V[i] = V[p]; i = p; } K[i] = k; V[i] = v; }
  pop() {
    const K = this.k, V = this.v, top = V[0], lk = K.pop(), lv = V.pop(), n = K.length;
    if (n) { let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= lk) break; K[i] = K[c]; V[i] = V[c]; i = c; } K[i] = lk; V[i] = lv; }
    return top;
  }
}
function genLayout(seed, depth, boss) {
  for (let a = 0; a < 60; a++) { const L = tryLayout((seed + a * 7919) >>> 0, depth, boss, false); if (L) return L; }
  for (let a = 0; a < 20; a++) { const L = tryLayout((seed + a * 104729 + 17) >>> 0, depth, boss, true); if (L) return L; }
  throw new Error('layout generation failed');
}
function tryLayout(seed, depth, boss, simple) {
  const rng = new RNG(seed);
  const S = simple ? 46 : Math.min(84, 42 + Math.floor(depth * 2.4) + rng.int(0, 4));
  const W = S, H = S, N = W * H;
  const solid = new Uint8Array(N).fill(1), region = new Int16Array(N).fill(-1), rooms = [];
  function inShape(type, x, z, w, h, p) {
    if (type === 'round' || type === 'arena') { const cx = (w - 1) / 2, cz = (h - 1) / 2, r = w / 2; return (x - cx) * (x - cx) + (z - cz) * (z - cz) <= r * r; }
    if (p.cut) { const dx = Math.min(x, w - 1 - x), dz = Math.min(z, h - 1 - z); return dx + dz >= p.cut; }
    if (type === 'cross') { const a = (w - 3) / 2; return (x >= a && x < a + 3) || (z >= a && z < a + 3); }
    if (type === 'ell') { const mx = (p.q & 1) ? w - 1 - x : x, mz = (p.q & 2) ? h - 1 - z : z; return !(mx >= p.kx && mz >= p.kz); }
    return true;
  }
  function dims(type) {
    switch (type) {
      case 'hall': { const a = rng.int(9, 13), b = rng.int(6, 8); return rng.chance(.5) ? [a, b] : [b, a]; }
      case 'gallery': { const a = rng.int(10, 15), b = rng.int(3, 4); return rng.chance(.5) ? [a, b] : [b, a]; }
      case 'round': { const d = rng.pick([7, 9, 9, 11]); return [d, d]; }
      case 'cabin': return [rng.int(3, 5), rng.int(3, 5)];
      case 'chamber': return [rng.int(5, 7), rng.int(5, 7)];
      case 'cross': { const d = rng.pick([7, 9]); return [d, d]; }
      case 'ell': return [rng.int(6, 9), rng.int(6, 9)];
      case 'arena': return [13, 13];
      case 'start': return [5, 5];
      default: return [4, 4];
    }
  }
  function canPlace(x0, z0, w, h, gap) {
    if (x0 < 4 || z0 < 4 || x0 + w > W - 4 || z0 + h > H - 4) return false;
    for (const r of rooms) if (x0 - gap <= r.x1 && x0 + w + gap > r.x0 && z0 - gap <= r.z1 && z0 + h + gap > r.z0) return false;
    return true;
  }
  function addRoom(type, x0, z0, w, h) {
    const id = rooms.length, cells = [], p = {};
    if (type === 'chamber' && rng.chance(.5)) p.cut = 1; if (type === 'hall' && rng.chance(.4)) p.cut = 2;
    if (type === 'ell') { p.q = rng.int(0, 3); p.kx = rng.int(3, w - 3); p.kz = rng.int(3, h - 3); }
    for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) { if (!inShape(type, x, z, w, h, p)) continue; const i = (z0 + z) * W + x0 + x; solid[i] = 0; region[i] = id; cells.push(i); }
    const room = { id, type, x0, z0, x1: x0 + w - 1, z1: z0 + h - 1, w, h, cells, cx: x0 + w / 2, cz: z0 + h / 2, tags: {}, doors: [], links: [], p, ax: x0, az: z0, dist: 0 };
    let best = 1e9;
    for (const i of cells) {
      if (region[i + 1] !== id || region[i + W] !== id || region[i + W + 1] !== id) continue;
      const x = i % W, z = (i / W) | 0, d = (x + 1 - room.cx) * (x + 1 - room.cx) + (z + 1 - room.cz) * (z + 1 - room.cz); if (d < best) { best = d; room.ax = x; room.az = z; }
    }
    rooms.push(room); return room;
  }
  function placeRandom(type, tries, gap = 3, pred) {
    for (let t = 0; t < tries; t++) {
      const [w, h] = dims(type), x0 = rng.int(4, W - 4 - w), z0 = rng.int(4, H - 4 - h);
      if (!canPlace(x0, z0, w, h, gap)) continue; if (pred && !pred(x0 + w / 2, z0 + h / 2)) continue;
      return addRoom(type, x0, z0, w, h);
    }
    return null;
  }
  // ---- special rooms first
  let arena = null, lift = null, start = null;
  if (simple) {
    start = addRoom('start', 6, (H >> 1) - 2, 5, 5);
    if (boss) { arena = addRoom('arena', 17, (H >> 1) - 6, 13, 13); lift = addRoom('lift', 36, (H >> 1) - 2, 4, 4); }
    else { addRoom('chamber', 17, (H >> 1) - 3, 7, 7); lift = addRoom('lift', 31, (H >> 1) - 2, 4, 4); }
  } else {
    if (boss) {
      arena = placeRandom('arena', 200, 3, (cx, cz) => cx > W * .25 && cx < W * .75 && cz > H * .25 && cz < H * .75);
      if (!arena) return null;
      for (let t = 0; t < 80 && !lift; t++) { const a = rng.int(0, 3), d = 12 + rng.int(0, 2), cx = arena.cx + DX4[a] * d + rng.int(-2, 2) * (DZ4[a] ? 1 : 0), cz = arena.cz + DZ4[a] * d + rng.int(-2, 2) * (DX4[a] ? 1 : 0), x0 = Math.round(cx - 2), z0 = Math.round(cz - 2); if (canPlace(x0, z0, 4, 4, 3)) lift = addRoom('lift', x0, z0, 4, 4); }
    } else lift = placeRandom('lift', 200);
    if (!lift) return null;
    const far = S * .5;
    start = placeRandom('start', 300, 3, (cx, cz) => Math.hypot(cx - lift.cx, cz - lift.cz) > far) || placeRandom('start', 300, 3, (cx, cz) => Math.hypot(cx - lift.cx, cz - lift.cz) > far * .7);
    if (!start) return null;
    const target = clamp(7 + depth, 8, 22), bag = [['hall', 2], ['gallery', 2], ['round', 2.2], ['chamber', 3], ['cabin', 2.6], ['cross', 1.6], ['ell', 1.6]];
    let halls = 0, fails = 0;
    while (rooms.length < target + (boss ? 3 : 2) && fails < 60) {
      let type = rng.weighted(bag); if (type === 'hall' && halls >= 2 + (depth > 5 ? 1 : 0)) type = 'chamber';
      const r = placeRandom(type, 30); if (r) { if (type === 'hall') halls++; } else fails++;
    }
    const nv = 1 + (depth > 3 ? 1 : 0) + (rng.chance(.4) ? 1 : 0);
    for (let i = 0; i < nv; i++) { const v = placeRandom('vault', 120, 3); if (v) v.tags.vault = true; }
  }
  lift.tags.lift = true; lift.tags.sealed = true; start.tags.start = true; if (arena) arena.tags.arena = true;
  if (rooms.length < (simple ? 3 : 6)) return null;
  // ---- connectivity graph
  const main = rooms.filter(r => !r.tags.lift && !r.tags.vault);
  const dist = (a, b) => Math.hypot(a.cx - b.cx, a.cz - b.cz);
  const edges = [], inTree = new Set([main[0].id]), key = (a, b) => a < b ? a * 1000 + b : b * 1000 + a, have = new Set();
  while (inTree.size < main.length) {
    let bd = 1e9, ba = null, bb = null;
    for (const a of main) { if (!inTree.has(a.id)) continue; for (const b of main) { if (inTree.has(b.id)) continue; const d = dist(a, b); if (d < bd) { bd = d; ba = a; bb = b; } } }
    inTree.add(bb.id); edges.push([ba.id, bb.id]); have.add(key(ba.id, bb.id));
  }
  const cand = [];
  for (let i = 0; i < main.length; i++) for (let j = i + 1; j < main.length; j++) { const d = dist(main[i], main[j]); if (d < S * .42 && !have.has(key(main[i].id, main[j].id))) cand.push([d, main[i].id, main[j].id]); }
  cand.sort((a, b) => a[0] - b[0]); let extra = 0; const maxExtra = Math.max(1, Math.round(main.length * .34));
  for (const c of cand) { if (extra >= maxExtra) break; if (rng.chance(.45)) { edges.push([c[1], c[2]]); have.add(key(c[1], c[2])); extra++; } }
  let gate = arena;
  if (!gate) { let bd = 1e9; for (const r of main) { if (r.tags.start) continue; const d = dist(r, lift); if (d < bd) { bd = d; gate = r; } } }
  if (!gate) return null;
  edges.push([gate.id, lift.id]);
  for (const v of rooms) if (v.tags.vault) { let bd = 1e9, b = null; for (const r of main) { if (r.tags.arena) continue; const d = dist(r, v); if (d < bd) { bd = d; b = r; } } if (b) edges.push([b.id, v.id]); }
  // ---- corridor routing (2-wide brush, A* with turn and proximity costs)
  const near = new Int16Array(N).fill(-1), seal = new Uint8Array(N);
  for (const r of rooms) for (const i of r.cells) {
    const x = i % W, z = (i / W) | 0;
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      const j = (z + dz) * W + x + dx; if (region[j] >= 0) continue; if (near[j] === -1) near[j] = r.id;
      if ((r.tags.sealed || r.tags.vault) && Math.abs(dx) <= 1 && Math.abs(dz) <= 1) seal[j] = r.id + 1;
    }
  }
  const gC = new Float32Array(N * 4), from = new Int32Array(N * 4), closed = new Uint8Array(N * 4);
  function brushCost(x, z, a, b) {
    if (x < 2 || z < 2 || x + 1 > W - 3 || z + 1 > H - 3) return -1;
    let c = 0;
    for (let k = 0; k < 4; k++) {
      const i = (z + (k >> 1)) * W + x + (k & 1), rg = region[i];
      if (rg === a || rg === b) continue; if (rg >= 0) return -1;
      if (seal[i] && seal[i] - 1 !== a && seal[i] - 1 !== b) return -1;
      if (rg === CORR) { c += .05; continue; }
      c += .5; const nr = near[i]; if (nr >= 0 && nr !== a && nr !== b) c += 10;
    }
    return c;
  }
  function route(a, b) {
    const A = rooms[a], B = rooms[b]; gC.fill(Infinity); closed.fill(0); const heap = new MinHeap();
    for (let d = 0; d < 4; d++) { const s = (A.az * W + A.ax) * 4 + d; gC[s] = 0; from[s] = -1; heap.push(s, 0); }
    const hx = B.ax, hz = B.az; let goal = -1;
    while (heap.size) {
      const s = heap.pop(); if (closed[s]) continue; closed[s] = 1; const d = s & 3, c = s >> 2, x = c % W, z = (c / W) | 0;
      if (x === hx && z === hz) { goal = s; break; }
      for (let nd = 0; nd < 4; nd++) {
        if (((nd + 2) & 3) === d && from[s] >= 0) continue;
        const nx = x + DX4[nd], nz = z + DZ4[nd], bc = brushCost(nx, nz, a, b); if (bc < 0) continue;
        const ns = (nz * W + nx) * 4 + nd; if (closed[ns]) continue;
        const g = gC[s] + 1 + bc + (nd !== d && from[s] >= 0 ? 1.2 : 0);
        if (g < gC[ns]) { gC[ns] = g; from[ns] = s; heap.push(ns, g + Math.abs(nx - hx) + Math.abs(nz - hz)); }
      }
    }
    if (goal < 0) return null;
    const path = []; for (let s = goal; s >= 0; s = from[s]) path.push(s); path.reverse(); return path;
  }
  const lead = (x, z, d) => d === 0 ? [z * W + x + 1, (z + 1) * W + x + 1] : d === 1 ? [(z + 1) * W + x, (z + 1) * W + x + 1] : d === 2 ? [z * W + x, (z + 1) * W + x] : [z * W + x, z * W + x + 1];
  function findDoor(path, id, rev) {
    const n = path.length;
    for (let t = 1; t < n; t++) {
      const k = rev ? n - 1 - t : t, s = path[k], c = s >> 2, x = c % W, z = (c / W) | 0, d = rev ? ((path[k + 1] & 3) + 2) & 3 : s & 3;
      const l = lead(x, z, d); if (region[l[0]] !== id && region[l[1]] !== id) return { c1: l[0], c2: l[1], ax: (d & 1) === 0, room: id };
    }
    return null;
  }
  const corridors = [], doorCands = [];
  for (const e of edges) {
    const path = route(e[0], e[1]); if (!path) return null;
    const dA = findDoor(path, e[0], false), dB = findDoor(path, e[1], true);
    if (dA) { dA.other = e[1]; doorCands.push(dA); } if (dB) { dB.other = e[0]; doorCands.push(dB); }
    const anchors = [];
    for (const s of path) { const c = s >> 2, x = c % W, z = (c / W) | 0; anchors.push(c); for (let k = 0; k < 4; k++) { const i = (z + (k >> 1)) * W + x + (k & 1); if (solid[i]) { solid[i] = 0; region[i] = CORR; } } }
    corridors.push({ a: e[0], b: e[1], anchors });
    rooms[e[0]].links.push(e[1]); rooms[e[1]].links.push(e[0]);
  }
  // ---- dead-end spurs with a nook at the end
  const nooks = [];
  if (!simple) for (let t = 0, made = 0; t < 60 && made < 2 + Math.min(3, depth >> 1); t++) {
    const cor = rng.pick(corridors); if (cor.anchors.length < 8) continue;
    const c = cor.anchors[rng.int(3, cor.anchors.length - 4)], x = c % W, z = (c / W) | 0; if (region[c] !== CORR) continue;
    const d = rng.int(0, 3), len = rng.int(3, 6); let ok = true;
    for (let s = 2; s <= len + 1 && ok; s++) {
      const nx = x + DX4[d] * s, nz = z + DZ4[d] * s; if (nx < 4 || nz < 4 || nx > W - 6 || nz > H - 6) { ok = false; break; }
      for (let k = 0; k < 4; k++) { const i = (nz + (k >> 1)) * W + nx + (k & 1); if (!solid[i] || near[i] >= 0 || seal[i]) ok = false; }
      for (let k = -1; k <= 2 && ok; k++) { const sx = nx + (DZ4[d] ? k : 0), sz = nz + (DX4[d] ? k : 0); const i2 = (sz + (DX4[d] ? 0 : 0)) * W + sx; if (!solid[i2] && s > 2) ok = false; }
    }
    if (!ok) continue;
    for (let s = 1; s <= len; s++) { const nx = x + DX4[d] * s, nz = z + DZ4[d] * s; for (let k = 0; k < 4; k++) { const i = (nz + (k >> 1)) * W + nx + (k & 1); if (solid[i]) { solid[i] = 0; region[i] = CORR; } } }
    nooks.push({ x: x + DX4[d] * len, z: z + DZ4[d] * len }); made++;
  }
  // ---- doors: validate against the final carve, dedupe
  const doors = [], seen = new Set();
  let exitDoor = null;
  for (const dc of doorCands) {
    const { c1, c2 } = dc; if (seen.has(c1) || seen.has(c2)) continue;
    if (solid[c1] || solid[c2] || region[c1] !== CORR || region[c2] !== CORR) continue;
    const x = c1 % W, z = (c1 / W) | 0; let ok;
    if (dc.ax) ok = solid[(z - 1) * W + x] && solid[(z + 2) * W + x] && !solid[z * W + x - 1] && !solid[z * W + x + 1] && !solid[(z + 1) * W + x - 1] && !solid[(z + 1) * W + x + 1];
    else ok = solid[z * W + x - 1] && solid[z * W + x + 2] && !solid[(z - 1) * W + x] && !solid[(z + 1) * W + x] && !solid[(z - 1) * W + x + 1] && !solid[(z + 1) * W + x + 1];
    if (!ok) continue;
    const r = rooms[dc.room];
    if (r.tags.arena) continue;
    const isExit = r.tags.lift, isVault = !!r.tags.vault;
    if (!isExit && !isVault && !rng.chance(.68)) continue;
    const door = { c1, c2, ax: dc.ax, room: dc.room, other: dc.other, exit: !!isExit, vault: isVault, x: dc.ax ? x + .5 : x + 1, z: dc.ax ? z + 1 : z + .5 };
    seen.add(c1); seen.add(c2); doors.push(door); r.doors.push(door); if (isExit) exitDoor = door;
  }
  if (!exitDoor) return null;
  // ---- validation: everything but the lift is reachable with the exit sealed; the lift opens behind it
  const q = new Int32Array(N), dS = new Int16Array(N).fill(-1);
  function bfs(sx, sz, block) {
    dS.fill(-1); let qh = 0, qt = 0; const s = sz * W + sx; dS[s] = 0; q[qt++] = s;
    while (qh < qt) { const c = q[qh++], x = c % W, d = dS[c] + 1; for (let k = 0; k < 4; k++) { const nx = x + DX4[k]; if (nx < 0 || nx >= W) continue; const n = c + DX4[k] + DZ4[k] * W; if (n < 0 || n >= N || solid[n] || dS[n] >= 0 || (block && (n === block.c1 || n === block.c2))) continue; dS[n] = d; q[qt++] = n; } }
  }
  bfs(start.ax, start.az, exitDoor);
  for (let i = 0; i < N; i++) {
    if (solid[i] || dS[i] >= 0 || i === exitDoor.c1 || i === exitDoor.c2) continue;
    if (region[i] === lift.id) continue;
    if (region[i] === CORR) { solid[i] = 1; region[i] = -1; continue; }      // stray corridor fragment
    return null;                                                              // an unreachable room
  }
  for (const i of lift.cells) if (dS[i] >= 0) return null;                    // the lift must sit behind its door
  const distStart = Int16Array.from(dS);
  for (const r of rooms) r.dist = Math.max(0, distStart[r.az * W + r.ax]);
  bfs(start.ax, start.az, null); if (dS[lift.az * W + lift.ax] < 0) return null;
  lift.dist = dS[lift.az * W + lift.ax];
  // ---- the command key: far from the start, never behind the exit
  let keyRoom = -1;
  if (!boss) {
    const c = rooms.filter(r => !r.tags.lift && !r.tags.start && !r.tags.vault).sort((a, b) => b.dist - a.dist);
    if (!c.length) return null; keyRoom = c[rng.int(0, Math.min(2, c.length - 1))].id; rooms[keyRoom].tags.key = true;
  }
  const arenaGates = [];
  if (arena) for (let i = 0; i < N; i++) { if (region[i] !== CORR) continue; if (region[i - 1] === arena.id || region[i + 1] === arena.id || region[i - W] === arena.id || region[i + W] === arena.id) arenaGates.push(i); }
  // ---- wall classification for the cut-away: 1 low stub (would hide floor), 2 tall, 3 grand (nothing behind for a long way)
  const wallH = new Uint8Array(N), fill = new Uint8Array(N);
  const fl = (x, z) => x >= 0 && z >= 0 && x < W && z < H && !solid[z * W + x];
  for (let z = 1; z < H - 1; z++) for (let x = 1; x < W - 1; x++) {
    const i = z * W + x; if (!solid[i]) continue;
    let adj = false; for (let dz = -1; dz <= 1 && !adj; dz++) for (let dx = -1; dx <= 1; dx++) if (!solid[i + dz * W + dx]) { adj = true; break; }
    if (!adj) continue;
    if (fl(x - 1, z) || fl(x, z - 1) || fl(x - 1, z - 1)) { wallH[i] = 1; continue; }
    let grand = true; for (let dz = 0; dz <= 4 && grand; dz++) for (let dx = 0; dx <= 4; dx++) { if (!dx && !dz) continue; if (fl(x - dx, z - dz)) { grand = false; break; } }
    wallH[i] = grand ? 3 : 2;
  }
  for (let z = 1; z < H - 1; z++) for (let x = 1; x < W - 1; x++) { const i = z * W + x; if (wallH[i] === 3 && wallH[i - 1] !== 3 && wallH[i + 1] !== 3 && wallH[i - W] !== 3 && wallH[i + W] !== 3) wallH[i] = 2; }
  // slab fill: solid mass within 3 cells of any floor gets a poché cap
  { const dF = new Uint8Array(N).fill(255); let qh = 0, qt = 0; for (let i = 0; i < N; i++) if (!solid[i]) { dF[i] = 0; q[qt++] = i; }
    while (qh < qt) { const c = q[qh++], x = c % W, z = (c / W) | 0, d = dF[c] + 1; if (d > 3) continue; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue; const n = nz * W + nx; if (dF[n] <= d) continue; dF[n] = d; q[qt++] = n; } }
    for (let i = 0; i < N; i++) if (solid[i] && dF[i] <= 3) fill[i] = 1; }
  return { seed, depth, boss: !!boss, W, H, solid, region, rooms, corridors, doors, exitDoor, start: start.id, lift: lift.id, gate: gate.id, arena: arena ? arena.id : -1, keyRoom, nooks, wallH, fill, distStart, arenaGates };
}
const DX4 = [1, 0, -1, 0], DZ4 = [0, 1, 0, -1];
