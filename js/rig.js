// 2D rig, VTuber style. Layers drawn from the approved drawing:
//   body (shirt + neck)  ·  head (one texture per expression, mesh-warped to turn and nod)
//   hair (same warp, lags behind on a spring)  ·  goatee (pinned to the chin, swings with physics)
// Expressions swap like anime frames; eyes blink and dart; the headbang is a real nod with
// secondary motion. Plain WebGL1, no dependencies.
import { FX } from './fx.js?v=2612032341';
const V = '?v=2612032341'; // same stamp as the imports: textures always match the code

const VS = `
attribute vec2 aUV, aDL, aDR;
uniform float uTurn;    // signed turn amount: <0 toward image-left, >0 toward image-right
uniform vec2 uOff;      // per texture (A,B): 0 = drawn facing front, 1 = drawn turned (sampled at p + D)
uniform vec4 uBox;      // layer rect in image uv (x0,y0,x1,y1), y down
uniform int uMode;      // 0 body, 1 head/hair warp, 2 goatee
uniform vec4 uWarp;     // yaw, pitch, roll, squash
uniform vec2 uT;        // head translation
uniform vec4 uG;        // goatee: angle, stretch, pivot.x, pivot.y
uniform vec2 uChin;     // where the chin moved to (offset)
uniform vec4 uView;     // image uv -> canvas uv: sx, sy, ox, oy
uniform float uBreath;
varying vec2 vUV, vUVb;
vec2 headWarp(vec2 p){
  vec2 c = vec2(0.5, 0.42), r = vec2(0.33, 0.38);
  vec2 d = (p - c) / r; float w = pow(clamp(1.0 - dot(d, d), 0.0, 1.0), 0.55);
  p += vec2(uWarp.x * 0.012, -uWarp.y * 0.05) * w;                 // the face moves more than the outline: nod (the turn comes from the drawings)
  vec2 piv = vec2(0.5, 0.76);
  p.y = piv.y + (p.y - piv.y) * (1.0 - 0.07 * max(0.0, -uWarp.y)) * uWarp.w; // foreshorten when nodding down, squash
  float s = sin(uWarp.z), co = cos(uWarp.z); vec2 q = p - piv; p = piv + vec2(q.x * co - q.y * s, q.x * s + q.y * co);
  return p + uT;
}
void main(){
  vUV = aUV; vUVb = aUV;
  vec2 p = mix(uBox.xy, uBox.zw, aUV);
  if (uMode == 0) { p.y = 1.0 - (1.0 - p.y) * (1.0 + uBreath); }
  else if (uMode == 1) {
    // turning: every point travels along the path measured between the front and the turned drawing
    vec2 D = uTurn < 0.0 ? aDL : aDR;
    vUV = aUV + D * uOff.x; vUVb = aUV + D * uOff.y;
    vec2 pt = p + D * abs(uTurn);
    // the neck stretches: full head motion down to the chin, none at the collar
    p = mix(headWarp(pt), pt, smoothstep(0.84, 0.97, aUV.y * (uBox.w - uBox.y) + uBox.y));
  }
  else {
    vec2 piv = uG.zw; vec2 q = p - piv;
    float k = pow(clamp((p.y - piv.y) / (uBox.w - piv.y), 0.0, 1.0), 1.25);
    float a = uG.x * k; float s = sin(a), co = cos(a);
    q = vec2(q.x * co - q.y * s, q.x * s + q.y * co); q.y *= 1.0 + uG.y * k;
    p = piv + q + uChin;
  }
  vec2 v = vec2(p.x * uView.x + uView.z, p.y * uView.y + uView.w);
  gl_Position = vec4(v.x * 2.0 - 1.0, 1.0 - v.y * 2.0, 0.0, 1.0);
}`;
const FS = `precision mediump float;
varying vec2 vUV, vUVb; uniform sampler2D tA, tB; uniform float uMix, uDim;
void main(){ vec4 c = mix(texture2D(tA, vUV), texture2D(tB, vUVb), uMix); gl_FragColor = c * uDim; }`;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const EXPR = ['neutral', 'smile', 'excited', 'skeptical', 'laugh', 'scream', 'closed', 'half', 'lookL', 'lookR', 'glare', 'grin'];
const TURNED = { turnL: -1, turnR: 1 };
// spring: x'' = k (target - x) - c x'
// semi-implicit Euler with substeps so stiff springs stay stable at low frame rates
const spring = (s, target, k, c, dt) => { const n = Math.ceil(dt / (1 / 240)), h = dt / n; for (let i = 0; i < n; i++) { s.v += (k * (target - s.x) - c * s.v) * h; s.x += s.v * h; } return s.x; };
const S = (x = 0) => ({ x, v: 0 });

export class Rig {
  constructor(canvas, { base = 'assets/rig/', reducedMotion = false, fxBack, fxFront } = {}) {
    this.c = canvas; this.base = base; this.reduced = reducedMotion; if (location.search.includes('debug')) window.__rig = this;
    this.fx = new FX(fxBack, fxFront, { reducedMotion });
    const gl = this.gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true });
    if (!gl) { const img = new Image(); img.src = 'assets/rig/fallback.webp'; img.className = canvas.className + ' ready'; canvas.replaceWith(img); return; }
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    this.u = {}; for (const n of ['uBox', 'uMode', 'uWarp', 'uT', 'uG', 'uChin', 'uView', 'uBreath', 'tA', 'tB', 'uMix', 'uDim', 'uTurn', 'uOff']) this.u[n] = gl.getUniformLocation(pr, n);
    gl.uniform1i(this.u.tA, 0); gl.uniform1i(this.u.tB, 1);
    this.aUV = gl.getAttribLocation(pr, 'aUV'); this.aDL = gl.getAttribLocation(pr, 'aDL'); this.aDR = gl.getAttribLocation(pr, 'aDR');
    this.grid = { big: this._grid(56, 56), goat: this._grid(14, 28), quad: this._grid(1, 1) };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    this.expr = 'neutral'; this.prevTex = null; this.mix = 1; this.want = 'neutral'; this.fam = 0; this.hfam = 0;
    this.s = { yaw: S(), pitch: S(), roll: S(), ty: S(), hy: S(), hp: S(), hty: S(), ga: S(), gs: S() };
    this.in = { lookX: 0, lookY: 0, mx: 0, my: 0, bang: 0, bangT: 0, phase: 0, active: false };
    this.blink = { next: 2 + Math.random() * 3, t: -1 }; this.dart = { t: 0, frame: null };
    this.reaction = null; this.lastHit = 0; this.prevPhase = 0;
    this.ready = fetch(`${base}rig.json${V}`).then((r) => r.json()).then(async (cfg) => {
      this.cfg = cfg; const N = cfg.size, gb = cfg.goatee.box;
      this.box = { full: [0, 0, 1, 1], goat: [gb[0] / N, gb[1] / N, gb[2] / N, gb[3] / N] };
      this.pivot = [cfg.goatee.pivot[0] / N, cfg.goatee.pivot[1] / N];
      this.tex = {};
      const jobs = [['body', 'body'], ['hair', 'hair'], ['goatee_neutral', 'goatee_neutral'], ...EXPR.map((e) => [`head_${e}`, `head_${e}`])];
      if (cfg.turn) {
        jobs.push(['head_turnL', 'head_turnL'], ['head_turnR', 'head_turnR'], ['hair_turnL', 'hair_turnL'], ['hair_turnR', 'hair_turnR']);
        this.turn = cfg.turn; const gl = this.gl;
        const buf = (a) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); return b; };
        this.grid.big.dl = buf(cfg.turn.L); this.grid.big.dr = buf(cfg.turn.R);
      }
      await Promise.all(jobs.map(([k, f]) => this._load(`${base}${f}.webp${V}`).then((t) => { this.tex[k] = t; })));
    });
    // resize the drawing buffers only once the size settles (the face animates its size when a section
    // opens; reallocating three canvases every frame of that transition stalls some GPUs)
    this._resize(); let rt = 0;
    new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => this._resize(), 180); }).observe(canvas);
    this.ready.then(() => { canvas.classList.add('ready'); this.last = performance.now(); requestAnimationFrame((t) => this._loop(t)); });
  }

  // ---------- API (same shape as the old Face) ----------
  look(x, y) { this.in.lookX = x; this.in.lookY = y; }
  mouse(x, y) { this.in.mx = x; this.in.my = y; }
  /** name: expression; fx: effect mode for the section (optional) */
  setExpression(name, fx) { this.want = EXPR.includes(name) ? name : 'neutral'; this.fx.mode(fx || null); }
  /** a short performed reaction when a section is opened */
  react(kind) { this.reaction = { kind, t: 0 }; this.fx.burst(kind); }
  setBang(active, intensity, phase) { this.in.active = active; this.in.bangT = active ? intensity : 0; this.in.phase = phase; }

  // ---------- internals ----------
  _grid(nx, ny) {
    const gl = this.gl, v = [], idx = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(i / nx, j / ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    return { vb, ib, n: idx.length };
  }
  _load(src) {
    return new Promise((res, rej) => {
      const img = new Image(); img.decoding = 'async';
      img.onload = () => {
        const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        res(t);
      };
      img.onerror = rej; img.src = src;
    });
  }
  _resize() {
    // the buffers are sized for the biggest the face ever gets on this screen (open sections zoom it in),
    // so opening or closing a section only rescales them in CSS and never reallocates GPU memory
    const r = this.c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    const most = matchMedia('(max-width: 760px)').matches ? innerWidth * 1.12 : Math.max(innerHeight, Math.min(innerWidth * 0.72, innerHeight));
    const S = Math.max(r.width, r.height, most), px = Math.max(64, Math.min(2048, Math.round(S * dpr)));
    if (this._sized && Math.abs(px - this.c.width) / px < 0.04) return; this._sized = true;
    this.c.width = px; this.c.height = px;
    this.fx.resize(S, S, px / S);
  }
  // turn displacement at an image point (bilinear on the mesh grid)
  _turnD(p, t) {
    if (!this.turn || !t) return [0, 0];
    const a = t < 0 ? this.turn.L : this.turn.R, n = this.turn.grid;
    const fx = clamp(p[0], 0, 1) * n, fy = clamp(p[1], 0, 1) * n, i = Math.min(n - 1, Math.floor(fx)), j = Math.min(n - 1, Math.floor(fy)), u = fx - i, v = fy - j;
    const g = (ii, jj, k) => a[(jj * (n + 1) + ii) * 2 + k];
    const at = (k) => (g(i, j, k) * (1 - u) + g(i + 1, j, k) * u) * (1 - v) + (g(i, j + 1, k) * (1 - u) + g(i + 1, j + 1, k) * u) * v;
    return [at(0) * Math.abs(t), at(1) * Math.abs(t)];
  }
  // JS copy of headWarp, to know where the chin went
  _warp(p0, w) {
    const td = this._turnD(p0, w.turn || 0), p = [p0[0] + td[0], p0[1] + td[1]];
    const e = clamp((p0[1] - 0.84) / 0.13, 0, 1), nk = 1 - e * e * (3 - 2 * e);
    const c = [0.5, 0.42], r = [0.33, 0.38], d = [(p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1]];
    const k = Math.pow(clamp(1 - d[0] * d[0] - d[1] * d[1], 0, 1), 0.55);
    let x = p[0] + w.yaw * 0.012 * k, y = p[1] - w.pitch * 0.05 * k;
    const piv = [0.5, 0.76]; y = piv[1] + (y - piv[1]) * (1 - 0.07 * Math.max(0, -w.pitch)) * w.squash;
    const s = Math.sin(w.roll), co = Math.cos(w.roll), qx = x - piv[0], qy = y - piv[1];
    const hx = piv[0] + qx * co - qy * s + w.tx, hy = piv[1] + qx * s + qy * co + w.ty;
    return [p[0] + (hx - p[0]) * nk, p[1] + (hy - p[1]) * nk];
  }
  _draw(mesh, box, mode, texA, texB, mix = 1, dim = 1, offA = 0, offB = 0) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb); gl.enableVertexAttribArray(this.aUV); gl.vertexAttribPointer(this.aUV, 2, gl.FLOAT, false, 0, 0);
    for (const [loc, b] of [[this.aDL, mesh.dl], [this.aDR, mesh.dr]]) {
      if (loc < 0) continue;
      if (b) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0); }
      else { gl.disableVertexAttribArray(loc); gl.vertexAttrib2f(loc, 0, 0); }
    }
    gl.uniform2f(this.u.uOff, offA, offB);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
    gl.uniform4fv(this.u.uBox, box); gl.uniform1i(this.u.uMode, mode); gl.uniform1f(this.u.uMix, mix); gl.uniform1f(this.u.uDim, dim);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texA);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texB || texA);
    gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_SHORT, 0);
  }

  _loop(now) {
    const dt = Math.min((now - this.last) / 1000, 1 / 30); this.last = now; const t = now / 1000;
    this._update(dt, t); this._render(); this.fx.draw(dt, this.fxState);
    const sh = this.fx.shake * 7; this.c.style.transform = sh > 0.2 ? `translate(${(Math.random() - .5) * sh}px, ${(Math.random() - .5) * sh}px)` : '';
    requestAnimationFrame((n) => this._loop(n));
  }

  _update(dt, t) {
    const s = this.s, I = this.in, R = this.reduced;
    I.bang += ((I.active ? I.bangT : 0) - I.bang) * (1 - Math.exp(-4 * dt));
    // free mouse: he turns all the way to follow it; with a section in focus he keeps a half turn so the expression reads
    const exprOn = this.want !== 'neutral' || !!this.reaction;
    let yawT = I.lookX + Math.sign(I.mx) * Math.pow(Math.abs(I.mx), 0.8) * (exprOn ? 0.3 : 1.15), pitchT = I.lookY + I.my * 0.25, rollT = -I.lookX * 0.05, tyT = 0, squash = 1;
    // idle life: slow sway and breathing
    if (!R) { yawT += Math.sin(t * 0.43) * 0.05; pitchT += Math.sin(t * 0.61) * 0.03; tyT += Math.sin(t * 1.3) * 0.0025; }
    let frame = this.want, hit = 0, heavy = false, fxMode = null;

    if (I.active && I.bang > 0.06) {
      const ph = I.phase * Math.PI * 2;
      if (I.bang > 0.55) { // headbang
        heavy = true;
        const down = (1 - Math.cos(ph)) / 2; hit = Math.pow(down, 2.2);
        pitchT = 0.55 - hit * 2.1; tyT = hit * 0.045 - 0.008; squash = 1 - hit * 0.035; yawT = Math.sin(ph / 2) * 0.22; rollT = Math.sin(ph / 2) * 0.06;
        frame = hit > 0.3 ? 'scream' : 'closed';
        if (this.prevPhase < 0.5 && I.phase >= 0.5) this.fx.hit(I.bang);
      } else { // groove: eyes closed, nodding along
        const nod = Math.sin(ph); pitchT = nod * (0.25 + I.bang * 0.9) - 0.05; tyT = Math.max(0, -nod) * 0.01; rollT = Math.sin(ph / 2) * 0.04;
        frame = I.bang > 0.3 && this.want === 'neutral' ? 'closed' : frame; // with a section open he keeps its face and just nods
      }
      fxMode = heavy ? 'impact' : 'vibe';
    }
    this.prevPhase = I.phase;

    // reaction performance on click
    if (this.reaction) {
      const rx = this.reaction; rx.t += dt; const k = rx.t;
      const env = Math.exp(-k * 3.5) * Math.sin(k * 18);
      if (rx.kind === 'excited') { tyT -= 0.03 * Math.max(0, Math.sin(Math.min(k, 0.3) / 0.3 * Math.PI)); pitchT += 0.4 * env; }
      if (rx.kind === 'laugh') { pitchT += 0.25 * Math.sin(k * 22) * Math.exp(-k * 1.5); rollT += 0.05 * Math.sin(k * 11) * Math.exp(-k * 1.5); }
      if (rx.kind === 'skeptical') { rollT += 0.12 * (1 - Math.exp(-k * 6)); yawT -= 0.2; }
      if (rx.kind === 'smile') { pitchT -= 0.35 * Math.sin(Math.min(k, 0.5) / 0.5 * Math.PI); }
      if (rx.kind === 'glare') { pitchT += 0.28 * (1 - Math.exp(-k * 4)); tyT += 0.012 * (1 - Math.exp(-k * 4)); rollT += 0.03 * env; }
      if (rx.kind === 'grin') { rollT -= 0.1 * (1 - Math.exp(-k * 5)); pitchT -= 0.22 * Math.sin(Math.min(k, 0.6) / 0.6 * Math.PI) - 0.08; }
      if (rx.kind === 'neutral') { pitchT += 0.2 * (1 - Math.exp(-k * 5)); yawT += 0.1 * env; }
      if (k > 2.2) this.reaction = null;
    }

    // eyes: dart toward the cursor and blink, only on the neutral face (other frames have their own eyes)
    if (frame === 'neutral' && !R && this.fam === 0) {
      const gx = I.lookX + I.mx; if (gx > 0.45) frame = 'lookR'; else if (gx < -0.45) frame = 'lookL';
      if (t > this.blink.next) { this.blink.t = t; this.blink.next = t + 2.2 + Math.random() * 3.5 + (Math.random() < 0.2 ? -1.8 : 0); }
      const bt = t - this.blink.t; if (bt < 0.04 || (bt >= 0.11 && bt < 0.15)) frame = 'half'; else if (bt < 0.11) frame = 'closed';
    }

    // springs: head is snappy and slightly bouncy, hair and goatee lag behind it
    const kH = heavy ? 900 : 110, cH = heavy ? 48 : 16;
    const NEUTRALS = ['neutral', 'lookL', 'lookR', 'half', 'closed'];
    const cap = (exprOn || heavy || I.active || !NEUTRALS.includes(frame)) ? 0.46 : 1;
    const yaw = spring(s.yaw, clamp(yawT, -cap, cap), kH, cH, dt), pitch = spring(s.pitch, clamp(pitchT, -1.6, 1.2), kH, cH, dt);
    const roll = spring(s.roll, rollT, kH, cH, dt), ty = spring(s.ty, tyT, kH, cH, dt);
    const hy = spring(s.hy, yaw, 260, 14, dt), hp = spring(s.hp, pitch, 260, 13, dt), hty = spring(s.hty, ty, 300, 12, dt);
    // goatee: pendulum driven by head acceleration (velocity change)
    const ax = (s.yaw.v - (this._pv?.y ?? 0)) / dt, ay = (s.pitch.v - (this._pv?.p ?? 0)) / dt; this._pv = { y: s.yaw.v, p: s.pitch.v };
    spring(s.ga, -roll * 0.6, 70, 4.5, dt); s.ga.v += -ax * 0.0009 * dt * 60; s.ga.x = clamp(s.ga.x, -0.45, 0.45);
    spring(s.gs, 0, 90, 6, dt); s.gs.v += ay * 0.0006 * dt * 60; s.gs.x = clamp(s.gs.x, -0.15, 0.25);
    this.w = { yaw, pitch, roll, squash, tx: yaw * 0.004, ty, turn: this.turn ? clamp(yaw, -1, 1) : 0 };
    this.wh = { yaw: hy, pitch: hp, roll, squash: squash * (1 + (hty - ty) * 1.5), tx: hy * 0.004, ty: hty, turn: this.turn ? clamp(hy, -1, 1) : 0 };
    // past half way the front drawing hands over to the turned one; both sit on the same geometry there,
    // so the swap is a matched cut. Hysteresis keeps it from flickering at the threshold.
    const fam = (cur, v) => { const a = Math.abs(v); if (!this.turn || R) return 0; if (cur === 0 && a > 0.56) return Math.sign(v); if (cur !== 0 && (a < 0.44 || Math.sign(v) !== cur)) return 0; return cur; };
    this.fam = NEUTRALS.includes(frame) && !heavy && !I.active ? fam(this.fam, this.w.turn) : 0; this.hfam = fam(this.hfam, this.wh.turn);
    if (this.fam) frame = this.fam < 0 ? 'turnL' : 'turnR';

    // frame swap with a very short dissolve (anime-like: reads as a cut, never as a slideshow)
    if (frame !== this.expr) { const quick = ['closed', 'half'].includes(frame) || ['closed', 'half'].includes(this.expr) || heavy; this.prevTex = this.expr; this.expr = frame; this.mix = quick ? 1 : 0; }
    this.mix = Math.min(1, this.mix + dt / 0.07);
    this.breath = R ? 0 : Math.sin(t * 1.3) * 0.004;
    const chin = this._warp(this.pivot, this.w);
    this.fxState = { mode: fxMode, hit, bang: I.bang, yaw, pitch, head: this._warp([0.5, 0.42], this.w), chin, view: this.view };
  }

  _render() {
    const gl = this.gl, W = this.c.width, H = this.c.height;
    gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    // fit the square drawing into the canvas (contain, anchored bottom)
    const sc = Math.min(W, H), sx = sc / W, sy = sc / H; this.view = [sx, sy, (1 - sx) / 2, 1 - sy];
    gl.uniform4fv(this.u.uView, this.view); gl.uniform1f(this.u.uBreath, this.breath);
    const w = this.w, wh = this.wh, chin = this._warp(this.pivot, w);
    const setW = (o) => { gl.uniform4f(this.u.uWarp, o.yaw, o.pitch, o.roll, o.squash); gl.uniform2f(this.u.uT, o.tx, o.ty); };
    setW({ yaw: 0, pitch: 0, roll: 0, squash: 1, tx: 0, ty: 0 });
    this._draw(this.grid.quad, this.box.full, 0, this.tex.body);
    setW(w); gl.uniform1f(this.u.uTurn, w.turn || 0);
    // goatee goes under the head: the chin of each frame covers its top, the rest hangs free
    gl.uniform4f(this.u.uG, this.s.ga.x, this.s.gs.x, this.pivot[0], this.pivot[1]); gl.uniform2f(this.u.uChin, chin[0] - this.pivot[0], chin[1] - this.pivot[1]);
    const pa = this.prevTex || this.expr, pb = this.expr;
    this._draw(this.grid.big, this.box.full, 1, this.tex[`head_${pa}`], this.tex[`head_${pb}`], this.mix, 1, pa in TURNED ? 1 : 0, pb in TURNED ? 1 : 0);
    // the hanging goatee rides on top; the turned drawings carry their own
    const gA = (pa in TURNED) ? 0 : 1, gB = (pb in TURNED) ? 0 : 1, gk = gA + (gB - gA) * this.mix;
    if (gk > 0.01) this._draw(this.grid.goat, this.box.goat, 2, this.tex.goatee_neutral, null, 1, gk);
    setW(wh); gl.uniform1f(this.u.uTurn, wh.turn || 0);
    const hk = this.hfam ? (this.hfam < 0 ? 'hair_turnL' : 'hair_turnR') : 'hair';
    if (hk !== this.hairK) { this.hairPrev = this.hairK || hk; this.hairK = hk; this.hairMix = 0; }
    this.hairMix = Math.min(1, (this.hairMix ?? 1) + 1 / 5);
    const ho = (k) => (k === 'hair' ? 0 : 1);
    this._draw(this.grid.big, this.box.full, 1, this.tex[this.hairPrev], this.tex[this.hairK], this.hairMix, 1, ho(this.hairPrev), ho(this.hairK));
  }
}
