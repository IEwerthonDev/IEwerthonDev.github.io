// Manga-style effects around the head, different per expression.
// back canvas = behind the character (aura, rings, pulse); front = over it (impact lines, sparks, focus lines).
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const PURPLE = '167,127,240', HI = '205,180,255';

export class FX {
  constructor(back, front, { reducedMotion = false } = {}) {
    this.b = back?.getContext('2d'); this.f = front?.getContext('2d'); this.reduced = reducedMotion;
    this.el = { back, front }; this.cur = null; this.p = []; this.bursts = []; this.t = 0; this.shake = 0; this.lastFocus = 0; this.focusSeed = 1;
  }
  // the canvases cover the whole stage; the head position comes from the face canvas each frame
  resize() {
    const c0 = this.el.back || this.el.front; if (!c0) return;
    const r = c0.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
    if (r.width === this.w && r.height === this.h) return;
    this.w = r.width; this.h = r.height; this.dpr = dpr;
    for (const c of [this.el.back, this.el.front]) { if (!c) continue; c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
  }
  mode(m) { if (m !== this.cur) { this.cur = m; } }
  burst(kind) {
    const n = { excited: 26, laugh: 10, smile: 18, neutral: 30, glare: 34, grin: 34, skeptical: 1 }[kind] || 0;
    const type = { excited: 'star', laugh: 'ha', neutral: 'wisp', glare: 'wisp', skeptical: 'glint' }[kind] || 'ember';
    for (let i = 0; i < (this.reduced ? n >> 1 : n); i++) this._spawn(type, true);
    if (kind === 'grin') for (let i = 0; i < 2; i++) this._spawn('glint', true);
  }
  hit(intensity = 1) {
    if (this.reduced) return;
    this.bursts.push({ type: 'lines', t: 0, life: 0.2, seed: Math.random() * 1000, k: intensity });
    this.bursts.push({ type: 'ring', t: 0, life: 0.45 });
    this.bursts.push({ type: 'pulse', t: 0, life: 0.35 });
    for (let i = 0; i < 14; i++) this._spawn('spark');
    this.shake = 1;
  }

  _spawn(type, burst = false) {
    const H = this.head; if (!H) return;
    const a = rnd(0, TAU), R = this.size;
    const P = { type, t: 0, a };
    if (type === 'spark') { const sp = rnd(0.9, 1.6) * R; Object.assign(P, { x: H.x + Math.cos(a) * R * 0.3, y: H.y + Math.sin(a) * R * 0.32, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - R * 0.3, life: rnd(0.25, 0.5), len: rnd(0.03, 0.07) * R }); }
    if (type === 'star') { const r = rnd(0.34, 0.55) * R; Object.assign(P, { x: H.x + Math.cos(a) * r, y: H.y + Math.sin(a) * r * 0.9 - R * 0.05, life: burst ? rnd(0.5, 1.1) : rnd(0.7, 1.4), s: rnd(0.012, 0.03) * R, vx: burst ? Math.cos(a) * R * 0.5 : 0, vy: burst ? Math.sin(a) * R * 0.5 : 0 }); }
    if (type === 'ember') { Object.assign(P, { x: H.x + rnd(-0.32, 0.32) * R, y: H.y + rnd(0.0, 0.45) * R, vx: rnd(-0.02, 0.02) * R, vy: -rnd(0.06, 0.16) * R * (burst ? 2 : 1), life: rnd(1.5, 3), s: rnd(0.003, 0.008) * R }); }
    if (type === 'wisp') { const side = Math.random() < 0.5 ? -1 : 1; Object.assign(P, { x: H.x + side * rnd(0.15, 0.36) * R, y: H.y + rnd(-0.1, 0.4) * R, vx: side * rnd(0, 0.03) * R, vy: -rnd(0.12, 0.3) * R * (burst ? 1.8 : 1), life: rnd(0.9, 1.8), s: rnd(0.03, 0.07) * R, ph: rnd(0, TAU) }); }
    if (type === 'ha') { const side = Math.random() < 0.5 ? -1 : 1; Object.assign(P, { x: H.x + side * rnd(0.33, 0.45) * R, y: H.y + rnd(-0.2, 0.15) * R, side, life: rnd(0.35, 0.6), s: rnd(0.04, 0.07) * R }); }
    if (type === 'glint') { Object.assign(P, { x: H.x + 0.11 * R, y: H.y - 0.02 * R, life: 0.45, s: 0.08 * R }); }
    this.p.push(P);
  }

  draw(dt, st) {
    const b = this.b, f = this.f; if (!b || !f || !st || !st.view) return;
    this.t += dt;
    if (!this.w || (this.t % 0.5) < dt) this.resize();
    const [sx, sy, ox, oy] = st.view; const W = this.w, Hh = this.h;
    const fr = st.faceRect, cr = (this.el.back || this.el.front).getBoundingClientRect();
    const toPx = (p) => ({ x: fr.left - cr.left + (p[0] * sx + ox) * fr.width, y: fr.top - cr.top + (p[1] * sy + oy) * fr.height });
    this.size = Math.min(fr.width, fr.height); this.head = toPx(st.head);
    const mode = st.mode || this.cur;
    for (const c of [b, f]) { c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, W, Hh); }

    // continuous emitters per mode
    {
      const rate = { glow: 6, aura: 26, sparkle: 5, laugh: 3, forge: 22 }[mode] || 0;
      if (rate && Math.random() < rate * (this.reduced ? 0.5 : 1) * dt) this._spawn({ glow: 'ember', aura: 'wisp', sparkle: 'star', laugh: 'ha', forge: 'ember' }[mode]);
      if (mode === 'forge' && Math.random() < 0.7 * dt) this._spawn('glint');
    }
    const H = this.head, R = this.size;

    // ---- back layer ----
    if (mode === 'vibe' && !this.reduced) { // sound rings in time with the music
      const k = (this.t * 0.9) % 1;
      for (let i = 0; i < 3; i++) { const q = (k + i / 3) % 1; b.strokeStyle = `rgba(${PURPLE},${(1 - q) * 0.35 * st.bang * 2})`; b.lineWidth = 2; b.beginPath(); b.ellipse(H.x, H.y, R * (0.3 + q * 0.4), R * (0.33 + q * 0.42), 0, 0, TAU); b.stroke(); }
    }
    if (mode === 'impact') { // dark purple halo that breathes with each hit
      const g = b.createRadialGradient(H.x, H.y, R * 0.15, H.x, H.y, R * 0.75);
      g.addColorStop(0, `rgba(${PURPLE},${0.10 + st.hit * 0.35})`); g.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = g; b.fillRect(0, 0, W, Hh);
      if (!this.reduced) this._speedLines(b, H, R, 0.55 + st.hit * 0.25, 46, 0.12 + st.hit * 0.25, this.t * 0.3, `rgba(${PURPLE},`);
    }

    // ---- bursts ----
    this.bursts = this.bursts.filter((B) => (B.t += dt) < B.life);
    for (const B of this.bursts) {
      const q = B.t / B.life;
      if (B.type === 'lines') this._speedLines(f, H, R, 0.48 + q * 0.05, 64, (1 - q) * 0.95, B.seed, 'rgba(0,0,0,', true);
      if (B.type === 'ring') { b.strokeStyle = `rgba(${HI},${(1 - q) * 0.55})`; b.lineWidth = 3 * (1 - q) + 1; b.beginPath(); b.ellipse(H.x, H.y, R * (0.36 + q * 0.45), R * (0.4 + q * 0.45), 0, 0, TAU); b.stroke(); }
      if (B.type === 'pulse') { const g = b.createRadialGradient(H.x, H.y, 0, H.x, H.y, R * 0.8); g.addColorStop(0, `rgba(${PURPLE},${(1 - q) * 0.6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = g; b.fillRect(0, 0, W, Hh); }
    }

    // ---- focus lines (skeptical): manga concentration lines from the edges, redrawn at 12 fps ----
    if (mode === 'focus') {
      if (this.t - this.lastFocus > 1 / 12 && !this.reduced) { this.focusSeed = Math.random() * 1000; this.lastFocus = this.t; }
      this._focus(f, H, W, Hh, this.focusSeed);
    }

    // ---- particles ----
    this.p = this.p.filter((P) => (P.t += dt) < P.life);
    for (const P of this.p) {
      const q = P.t / P.life;
      if (P.type === 'spark') { P.vy += R * 2.2 * dt; P.x += P.vx * dt; P.y += P.vy * dt; const l = Math.hypot(P.vx, P.vy) || 1; f.strokeStyle = `rgba(${HI},${1 - q})`; f.lineWidth = 2.5; f.beginPath(); f.moveTo(P.x, P.y); f.lineTo(P.x - P.vx / l * P.len, P.y - P.vy / l * P.len); f.stroke(); }
      if (P.type === 'star') { P.x += (P.vx || 0) * dt; P.y += (P.vy || 0) * dt; P.vx *= 0.92; P.vy *= 0.92; const s = P.s * Math.sin(q * Math.PI); this._star(f, P.x, P.y, s, `rgba(${HI},${0.95})`); }
      if (P.type === 'ember') { P.x += P.vx * dt + Math.sin(P.t * 3 + P.a) * 0.3; P.y += P.vy * dt; b.fillStyle = `rgba(${HI},${Math.sin(q * Math.PI) * 0.8})`; b.beginPath(); b.arc(P.x, P.y, P.s, 0, TAU); b.fill(); }
      if (P.type === 'wisp') { P.x += P.vx * dt + Math.sin(P.t * 4 + P.ph) * R * 0.0015; P.y += P.vy * dt; const a = Math.sin(q * Math.PI) * 0.45; const g = b.createRadialGradient(P.x, P.y, 0, P.x, P.y, P.s * (1 + q)); g.addColorStop(0, `rgba(120,70,200,${a})`); g.addColorStop(1, 'rgba(40,10,70,0)'); b.fillStyle = g; b.beginPath(); b.arc(P.x, P.y, P.s * (1 + q), 0, TAU); b.fill(); }
      if (P.type === 'ha') { const j = Math.sin(P.t * 40) * 2; f.strokeStyle = `rgba(${HI},${1 - q})`; f.lineWidth = 3; f.lineCap = 'round'; for (let i = -1; i <= 1; i++) { const ang = P.side > 0 ? i * 0.35 : Math.PI + i * 0.35; const r0 = P.s * 0.5, r1 = P.s * (1 + q * 0.6); f.beginPath(); f.moveTo(P.x + Math.cos(ang) * r0 + j, P.y + Math.sin(ang) * r0); f.lineTo(P.x + Math.cos(ang) * r1 + j, P.y + Math.sin(ang) * r1); f.stroke(); } }
      if (P.type === 'glint') { this._star(f, P.x, P.y, P.s * Math.sin(q * Math.PI), 'rgba(255,255,255,0.95)', 0.08); }
    }
    this.shake *= Math.pow(0.0005, dt);
  }

  _speedLines(c, H, R, r0k, n, alpha, seed, rgba, thick = false) {
    if (alpha <= 0.01) return;
    let s = seed; const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const r0 = R * r0k, r1 = R * 1.3;
    for (let i = 0; i < n; i++) {
      const a = rand() * TAU, wdt = (thick ? 0.012 + rand() * 0.03 : 0.004 + rand() * 0.01), start = r0 * (0.9 + rand() * 0.35);
      c.fillStyle = `${rgba}${alpha * (0.5 + rand() * 0.5)})`;
      c.beginPath(); c.moveTo(H.x + Math.cos(a) * start, H.y + Math.sin(a) * start * 1.05);
      c.lineTo(H.x + Math.cos(a - wdt) * r1, H.y + Math.sin(a - wdt) * r1); c.lineTo(H.x + Math.cos(a + wdt) * r1, H.y + Math.sin(a + wdt) * r1); c.closePath(); c.fill();
    }
  }
  _focus(c, H, W, Hh, seed) {
    let s = seed; const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const R = Math.hypot(W, Hh), clear = this.size * 0.42;
    for (let i = 0; i < 90; i++) {
      const a = rand() * TAU, w = 0.003 + rand() * 0.008, inner = clear * (1 + rand() * 0.5);
      c.fillStyle = `rgba(${PURPLE},${0.10 + rand() * 0.18})`;
      c.beginPath(); c.moveTo(H.x + Math.cos(a) * inner, H.y + Math.sin(a) * inner);
      c.lineTo(H.x + Math.cos(a - w) * R, H.y + Math.sin(a - w) * R); c.lineTo(H.x + Math.cos(a + w) * R, H.y + Math.sin(a + w) * R); c.closePath(); c.fill();
    }
  }
  _star(c, x, y, s, col, thin = 0.22) {
    if (s <= 0) return; c.fillStyle = col; c.beginPath();
    for (let i = 0; i < 8; i++) { const r = i % 2 ? s * thin : s; const a = i * Math.PI / 4 - Math.PI / 2; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    c.closePath(); c.fill();
  }
}
