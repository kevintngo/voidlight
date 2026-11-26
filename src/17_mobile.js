// =====================================================================================
//  TOUCH CONTROLS (portrait and landscape) and the responsive HUD
//  A floating stick appears under the left thumb; strike / dash / heal sit under the right.
//  Nothing shows until the screen is touched, and the autopilot resumes when the thumbs lift.
// =====================================================================================
const TOUCH_DEV = (navigator.maxTouchPoints || 0) > 0 && !!window.matchMedia && matchMedia('(pointer: coarse)').matches;
const Touch = {
  used: false, stickId: -1, ox: 0, oy: 0, sx: 0, sy: 0, atkIds: new Set(), atk: false, dash: false, med: false, last: 0, el: null, stick: null, knob: null,
  wake() { if (!this.used) { this.used = true; this.el.classList.add('on'); } this.last = performance.now(); this.el.classList.remove('idle'); },
  place() { this.stick.style.left = this.ox + 'px'; this.stick.style.top = this.oy + 'px'; },
  buzz(ms) { if (this.used && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) { } } },
  init() {
    this.el = document.getElementById('touch'); this.stick = document.getElementById('stick'); this.knob = document.getElementById('knob');
    const isT = e => e.pointerType === 'touch' || e.pointerType === 'pen', RAD = 52;
    window.addEventListener('pointerdown', e => {
      if (!isT(e)) return; this.wake(); if (e.target && e.target.closest && e.target.closest('.tb')) return;
      if (e.clientX < window.innerWidth * .5 && this.stickId < 0) { this.stickId = e.pointerId; this.ox = e.clientX; this.oy = e.clientY; this.sx = this.sy = 0; this.place(); this.stick.style.opacity = 1; this.knob.style.transform = 'translate(0px,0px)'; }
      else this.atkIds.add(e.pointerId);
    }, { passive: true });
    window.addEventListener('pointermove', e => {
      if (e.pointerId !== this.stickId) return; let dx = e.clientX - this.ox, dy = e.clientY - this.oy; const l = Math.hypot(dx, dy);
      if (l > RAD) { const k = 1 - RAD / l; this.ox += dx * k; this.oy += dy * k; dx *= RAD / l; dy *= RAD / l; this.place(); }      // the stick follows a thumb that drifts
      const m = Math.min(1, l / RAD), dead = l < 8; this.sx = dead ? 0 : dx / RAD; this.sy = dead ? 0 : -dy / RAD; this.knob.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)'; this.last = performance.now();
    }, { passive: true });
    const up = e => { if (e.pointerId === this.stickId) { this.stickId = -1; this.sx = this.sy = 0; this.stick.style.opacity = 0; } this.atkIds.delete(e.pointerId); };
    window.addEventListener('pointerup', up, { passive: true }); window.addEventListener('pointercancel', up, { passive: true });
    for (const [id, key] of [['bAtk', 'atk'], ['bDash', 'dash'], ['bMed', 'med']]) {
      const b = document.getElementById(id), off = () => { this[key] = false; b.classList.remove('down'); };
      b.addEventListener('pointerdown', e => { this.wake(); this[key] = true; b.classList.add('down'); try { b.setPointerCapture(e.pointerId); } catch (x) { } e.preventDefault(); });
      b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
    }
    // the page is the game: no scrolling, pinch-zoom, long-press menus or double-tap zoom
    const stop = e => { if (e.cancelable) e.preventDefault(); };
    for (const ev of ['touchstart', 'touchmove', 'gesturestart', 'gesturechange', 'contextmenu', 'dblclick']) document.addEventListener(ev, stop, { passive: false });
    for (const ev of ['pointerup', 'touchend']) window.addEventListener(ev, () => AudioSys.enable(), { passive: true });
  },
  poll() { if (this.used && performance.now() - this.last > 4500 && this.stickId < 0 && !this.atkIds.size) this.el.classList.add('idle'); return this.stickId >= 0 || this.atkIds.size > 0 || this.atk || this.dash || this.med; }
};
Touch.init();
{
  const resize0 = HUD.resize;
  HUD.resize = function () {
    resize0.call(this); const cs = getComputedStyle(document.getElementById('safe')), k = this.w / Math.max(1, window.innerWidth), f = v => Math.ceil((parseFloat(v) || 0) * k);
    this.it = f(cs.paddingTop); this.ir = f(cs.paddingRight); this.ib = f(cs.paddingBottom); this.il = f(cs.paddingLeft); if (deck) deck.exploredDirty = true;
  };
  HUD.drawMap = function () {
    const d = deck, W = d.W, H = d.H, ms = this.w >= 760 ? 2 : 1; this.mapMs = ms; const mw = (W + H) * ms + 4, mh = Math.ceil((W + H) * ms / 2) + 4;
    if (this.map.width !== mw || this.map.height !== mh) { this.map.width = mw; this.map.height = mh; this.mapG = this.map.getContext('2d'); }
    const g = this.mapG; g.clearRect(0, 0, mw, mh); const ex = d.explored;
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
      const i = z * W + x; if (!ex[i]) continue; let col; const v = d.voidc[i];
      if (d.solid[i]) col = d.wallH[i] ? '#2a3040' : null; else if (d.doorAt[i]) col = d.doors[d.doorAt[i] - 1].locked ? '#c0392b' : '#c9a24b'; else if (v) col = v === 2 || v === 4 ? '#c8641e' : '#141926'; else col = d.region[i] === CORR ? '#566076' : '#7f8aa3';
      if (!col) continue; g.fillStyle = col; g.fillRect((x - z + H) * ms, Math.floor((x + z) * ms / 2), 2 * ms, ms);
    }
    d.exploredDirty = false;
  };
  HUD.draw = function (raw) {
    const g = this.g, w = this.w, h = this.h; if (!g) return; this.t += raw; g.clearRect(0, 0, w, h); g.globalAlpha = 1;
    const amber = '#ffb347', bone = '#e6dcc6', dim = '#b6ad96', acc = this.accent, compact = w < 330, touch = Touch.used || TOUCH_DEV;
    const L = 8 + (this.il | 0), T = 8 + (this.it | 0), RR = w - 8 - (this.ir | 0), BB = h - 8 - (this.ib | 0);
    if (game.state === 'boot') {
      const s = w > 560 ? 4 : w > 300 ? 3 : 2; drawTextShadow(g, 'VOIDLIGHT', w / 2, h * .34, amber, s, 1); drawTextShadow(g, 'DEPTHS', w / 2, h * .34 + s * 9, amber, s, 1); drawText(g, 'A DESCENT BY LANTERN LIGHT', w / 2, h * .34 + s * 19 + 6, bone, 1, 1);
      const bw = Math.min(140, w - 60); g.fillStyle = '#1b1d26'; g.fillRect((w - bw) / 2, h * .66, bw, 4); g.fillStyle = amber; g.fillRect((w - bw) / 2, h * .66, Math.round(bw * this.boot), 4); drawText(g, this.bootMsg, w / 2, h * .66 + 10, dim, 1, 1);
    } else if (hero) {
      const hr = hero, d = deck;
      for (let i = 0; i < hr.maxHp; i++) this.pip(g, L + i * 8, T, i < hr.hp ? (hr.hp <= 2 && Math.sin(this.t * 10) > 0 ? '#ff5a3c' : amber) : '#4a3c2a', i >= hr.hp);
      for (let i = 0; i < hr.med; i++) { const x = L + i * 8; g.fillStyle = '#58d68d'; g.fillRect(x + 2, T + 11, 2, 6); g.fillRect(x, T + 13, 6, 2); }
      if (hr.hasKey) { const x = L + hr.med * 8 + 4, y = T + 12; g.fillStyle = acc; g.fillRect(x, y, 4, 4); g.fillStyle = '#04050a'; g.fillRect(x + 1, y + 1, 2, 2); g.fillStyle = acc; g.fillRect(x + 4, y + 1, 6, 2); g.fillRect(x + 7, y + 3, 1, 2); g.fillRect(x + 9, y + 3, 1, 2); }
      if (!compact) { drawTextShadow(g, BLADE_LV[hr.bladeLv].name, L, T + 22, dim, 1); drawTextShadow(g, LANT_LV[hr.lanternLv].name, L, T + 31, dim, 1); }
      if (d) {
        const th = d.theme;
        if (compact) { drawTextShadow(g, 'DECK ' + pad(d.depth, 2), L, T + 22, bone, 1); drawTextShadow(g, th.name.length > 20 ? th.name.replace('THE ', '') : th.name, L, T + 31, acc, 1); }
        else { drawTextShadow(g, 'DECK ' + pad(d.depth, 2), w / 2, T - 1, bone, 1, 1); drawTextShadow(g, th.name, w / 2, T + 9, acc, 1, 1); }
        // minimap: a window on the explored deck, centred on the knight
        if (d.exploredDirty) this.drawMap();
        const mw = compact ? 76 : (w >= 760 ? 156 : 104), mh = Math.round(mw * .58), mx = RR - mw, my = T, hp = this.mapPt(hr.x, hr.z), ox = Math.round(hp[0] - mw / 2), oy = Math.round(hp[1] - mh / 2);
        g.globalAlpha = .55; g.fillStyle = '#05060b'; g.fillRect(mx - 2, my - 2, mw + 4, mh + 4); g.globalAlpha = 1;
        g.save(); g.beginPath(); g.rect(mx, my, mw, mh); g.clip(); g.drawImage(this.map, mx - ox, my - oy); g.restore();
        g.strokeStyle = '#3b4254'; g.lineWidth = 1; g.strokeRect(mx - 2.5, my - 2.5, mw + 5, mh + 5);
        const blink = Math.sin(this.t * 8) > 0, dot = (wx, wz, col, s = 2) => { const p = this.mapPt(wx, wz); g.fillStyle = col; g.fillRect(Math.round(clamp(mx + p[0] - ox, mx, mx + mw - s) - s / 2 + 1), Math.round(clamp(my + p[1] - oy, my + 1, my + mh - s)), s, s); };
        const lr = d.rooms[d.L.lift]; if (lr.seen || hr.hasKey) dot(d.exitX, d.exitZ, acc, 3);
        if (d.keyPos && !hr.hasKey && d.rooms[d.L.keyRoom] && d.rooms[d.L.keyRoom].seen && blink) dot(d.keyPos.x, d.keyPos.z, '#ffe08a', 3);
        if (d.boss && d.boss.alive && d.boss.seen) dot(d.boss.x, d.boss.z, '#ff4d3a', 3);
        for (const p of d.pickups) if (p.kind === 'relic' && !p.dead && Brain.known(p.x, p.z)) dot(p.x, p.z, '#8fd6ff', 2);
        dot(hr.x, hr.z, blink ? '#ffffff' : amber, 3);
        drawTextShadow(g, (compact ? 'CR ' : 'CREDITS ') + pad(hr.credits, 5), RR, my + mh + 6, amber, 1, 2); drawTextShadow(g, (compact ? 'KILLS ' : 'SLAIN ') + pad(game.slain, 4), RR, my + mh + 16, bone, 1, 2);
        const b = d.boss;
        if (b && b.alive && b.state !== 'dormant') {
          const bw = Math.min(260, Math.round(w * (compact ? .8 : .5))), bx = Math.round((w - bw) / 2), by = touch ? my + mh + (compact ? 42 : 22) : BB - 18;
          drawTextShadow(g, b.def.name, w / 2, by - 11, b.rage ? '#ff5a3c' : bone, 1, 1); g.fillStyle = '#05060b'; g.fillRect(bx - 2, by - 2, bw + 4, 9); g.fillStyle = '#3a1512'; g.fillRect(bx, by, bw, 5); g.fillStyle = b.flash > .5 ? '#ffffff' : (b.rage ? '#ff5a3c' : '#d6402b'); g.fillRect(bx, by, Math.round(bw * b.hp / b.maxHp), 5); g.fillStyle = '#c9a24b'; g.fillRect(bx - 2, by - 2, 2, 9); g.fillRect(bx + bw, by - 2, 2, 9); g.fillRect(bx + Math.round(bw / 2), by - 1, 1, 7);
        }
      }
      const manual = game.real < game.manualUntil;
      if (touch) { if (!manual) drawTextShadow(g, compact ? 'TOUCH TO TAKE OVER' : 'AUTOPILOT - TOUCH TO TAKE OVER', w / 2, BB - 6, dim, 1, 1); }
      else { drawTextShadow(g, manual ? 'MANUAL CONTROL' : 'AUTOPILOT', L, BB - 14, manual ? amber : dim, 1); drawTextShadow(g, manual ? 'WASD MOVE  SPACE STRIKE  SHIFT DASH  E HEAL' : 'WASD OR ARROWS TO TAKE OVER', L, BB - 4, dim, 1); }
      let ty = touch ? Math.round(h * .58) : BB - 50;
      for (let i = this.toasts.length - 1; i >= 0; i--) { const t = this.toasts[i]; t.t += raw; if (t.t > t.dur) { this.toasts.splice(i, 1); continue; } g.globalAlpha = sat(Math.min(t.t / .15, (t.dur - t.t) / .4)); drawTextShadow(g, t.text, w / 2, ty, i === this.toasts.length - 1 ? bone : dim, 1, 1); ty -= 11; }
      g.globalAlpha = 1;
      if (hr.dead) { this.fell += raw; g.globalAlpha = sat(this.fell / .6); drawTextShadow(g, compact ? 'THE KNIGHT FALLS' : 'THE STAR-KNIGHT FALLS', w / 2, h * .4, '#ff5a3c', 2, 1); drawTextShadow(g, 'THE LANTERN WILL BE REKINDLED', w / 2, h * .4 + 22, dim, 1, 1); g.globalAlpha = 1; } else this.fell = 0;
      const c = this.card;
      if (c) {
        c.t += raw; if (!c.hold) c.out = (c.out || 0) + raw; const a = sat(Math.min((c.t - .5) / .6, c.hold ? 1 : 1 - c.out / .7)); if (!c.hold && c.out > .7) this.card = null;
        if (a > 0) { g.globalAlpha = a; const cy = Math.round(h * .3), s = w > 560 ? 4 : w > 300 ? 3 : 2, s2 = textW(c.name, 2) > w - 12 ? 1 : 2, hw = Math.min(90, w / 2 - 10); g.fillStyle = acc; g.fillRect(w / 2 - hw, cy - 9, hw * 2, 1); g.fillRect(w / 2 - hw, cy + s * 7 + 36, hw * 2, 1);
          drawTextShadow(g, c.big, w / 2, cy, bone, s, 1); drawTextShadow(g, c.name, w / 2, cy + s * 7 + 8 + (s2 === 1 ? 4 : 0), acc, s2, 1); if (textW(c.sub, 1) <= w - 8) drawTextShadow(g, c.sub, w / 2, cy + s * 7 + 44, dim, 1, 1); if (c.extra) drawTextShadow(g, c.extra, w / 2, cy + s * 7 + 56, '#ff5a3c', 1, 1); g.globalAlpha = 1; }
      }
      const bc = this.bcard;
      if (bc) { bc.t += raw; const a = sat(Math.min(bc.t / .3, (bc.dur - bc.t) / .6)); if (bc.t > bc.dur) this.bcard = null; else { g.globalAlpha = a; const by = Math.round(h * .66), s = textW(bc.name, 3) < w - 16 && w > 560 ? 3 : textW(bc.name, 2) < w - 12 ? 2 : 1, hw = Math.min(110, w / 2 - 10); g.fillStyle = '#ff5a3c'; g.fillRect(w / 2 - hw, by - 6, hw * 2, 1); drawTextShadow(g, bc.name, w / 2, by, bone, s, 1); if (textW(bc.sub, 1) <= w - 8) drawTextShadow(g, bc.sub, w / 2, by + s * 7 + 6, '#ff8a6a', 1, 1); g.globalAlpha = 1; } }
    }
    const sx = touch ? w / 2 : RR, sa = touch ? 1 : 2, sy = touch ? BB - 18 : (w < 460 ? BB - 26 : BB - 4);
    if (this.sndHint) { g.globalAlpha = .8 + .2 * Math.sin(this.t * 2.2); drawTextShadow(g, touch ? 'TAP FOR SOUND' : 'CLICK FOR SOUND', sx, sy, '#e0c88c', 1, sa); g.globalAlpha = 1; }
    else if (this.sndT > 0) { this.sndT -= raw; g.globalAlpha = sat(this.sndT); drawTextShadow(g, touch ? 'SOUND ON' : 'SOUND ON - M MUTES', sx, sy, '#e0c88c', 1, sa); g.globalAlpha = 1; }
  };
}
