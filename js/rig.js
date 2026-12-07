// 2D rig, VTuber style. Layers drawn from the approved drawing:
//   body (shirt + neck)  ·  head (one texture per expression, mesh-warped to turn and nod)
//   hair (same warp, lags behind on a spring)  ·  goatee (pinned to the chin, swings with physics)
// Expressions swap like anime frames; eyes blink and dart; the headbang is a real nod with
// secondary motion. Plain WebGL1, no dependencies.
import { FX } from './fx.js?v=2612062209';
const V = '?v=2612062209'; // same stamp as the imports: textures always match the code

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
uniform vec4 uTexR, uTexRB; // texture sub-rects (atlas), (0,0,1,1) = whole texture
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
  vUV = uTexR.xy + vUV * uTexR.zw; vUVb = uTexRB.xy + vUVb * uTexRB.zw;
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
    this.u = {}; for (const n of ['uBox', 'uMode', 'uWarp', 'uT', 'uG', 'uChin', 'uView', 'uBreath', 'tA', 'tB', 'uMix', 'uDim', 'uTurn', 'uOff', 'uTexR', 'uTexRB']) this.u[n] = gl.getUniformLocation(pr, n);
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
      if (cfg.eyes) { jobs.push(['eyes', 'eyes']); const e = cfg.eyes, b = e.box; this.eyesCfg = e; this.box.eyes = [b[0] / N, b[1] / N, b[2] / N, b[3] / N]; this.grid.eyes = this._grid(24, 6); }
      await Promise.all(jobs.map(([k, f]) => this._load(`${base}${f}.webp${V}`).then((t) => { this.tex[k] = t; })));
    });
    // real turns: frames of the drawing turning, scrubbed by the mouse (loaded after the first paint)
    this.clips = {}; this.vidTex = [null, null]; this.vidKey = ['', ''];
    this.ready.then(() => this._loadClips(base.replace(/rig\/$/, 'turn/')));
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
  setBang(active, intensity, phase, accent = 1) { this.in.active = active; this.in.bangT = active ? intensity : 0; this.in.phase = phase; this.in.accent = accent; }

  // the turns load with the page; the headbang loops only when the visitor shows interest in the sound
  loadBang() { this._bangReq ||= this.ready.then(() => this._loadClips(this._clipDir, ['groove', 'bang'])).then(() => { this._prefetch('bang', 27, 20); this._prefetch('groove', 6, 8); }); return this._bangReq; }
  async _loadClips(dir, names = ['turnL', 'turnR']) {
    this._clipDir = dir;
    for (const name of names) {
      try {
        const meta = await fetch(`${dir}${name}.json${V}`).then((r) => (r.ok ? r.json() : null)); if (!meta) continue;
        // the compressed files stay in memory; frames are decoded off the main thread only when they are about to show
        const blobs = await Promise.all(Array.from({ length: meta.count }, (_, k) => fetch(`${dir}${name}_${String(k).padStart(2, '0')}.webp${V}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })));
        this.clips[name] = { ...meta, blobs };
      } catch (e) { /* the rig still works without the clips */ }
    }
    // the first frames of each turn and the bang loop are ready before the visitor moves
    if (names.includes('turnL')) { this._prefetch('turnL', 3, 4); this._prefetch('turnR', 3, 4); }
  }
  // two textures hold the frames being blended; a frame is uploaded only when it changes
  // frames near the current one are decoded ahead of time into GPU-ready bitmaps (off the main thread),
  // so swapping frames is a fast copy instead of a decode + premultiply on every step
  _prefetch(name, k, span) {
    const clip = this.clips[name]; if (!clip || typeof createImageBitmap !== 'function') return;
    this.bmp ||= new Map();
    for (let d = -span; d <= span; d++) {
      const j = k + d; if (j < 0 || j >= clip.count) continue; const key = `${name}:${j}`;
      if (this.bmp.has(key)) { const v = this.bmp.get(key); this.bmp.delete(key); this.bmp.set(key, v); continue; }   // LRU touch
      this.bmp.set(key, null);
      createImageBitmap(clip.blobs[j], { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }).then((b) => { if (this.bmp.has(key)) this.bmp.set(key, b); else b.close?.(); }, () => this.bmp.delete(key));
    }
    while (this.bmp.size > 56) { const [key, b] = this.bmp.entries().next().value; b?.close?.(); this.bmp.delete(key); }
  }
  // two textures hold the frames being shown; a frame is uploaded only when it changes
  _vidFrame(slot, name, k) {
    const key = `${name}:${k}`; if (this.vidKey[slot] === key) return this.vidTex[slot];
    const gl = this.gl; let t = this.vidTex[slot];
    if (!t) { t = this.vidTex[slot] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    gl.bindTexture(gl.TEXTURE_2D, t);
    let b = this.bmp?.get(key);
    if (!b) { // not decoded yet: keep the frame already on screen, or the nearest one that is ready
      if (this.vidKey[slot]?.startsWith(name + ':')) return t;
      for (let d = 1; d < 64 && !b; d++) b = this.bmp?.get(`${name}:${k - d}`) || this.bmp?.get(`${name}:${k + d}`);
      if (!b) return t;
    }
    const src = b;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);   // bitmaps are already premultiplied
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    this.vidSize ||= [0, 0];
    if (this.vidSize[slot] === src.width) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src);
    else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); this.vidSize[slot] = src.width; }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
    this.vidKey[slot] = b === this.bmp.get(key) ? key : `${name}:~`; return t;
  }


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
  _draw(mesh, box, mode, texA, texB, mix = 1, dim = 1, offA = 0, offB = 0, rA = [0, 0, 1, 1], rB = rA) {
    const gl = this.gl; gl.uniform4fv(this.u.uTexR, rA); gl.uniform4fv(this.u.uTexRB, rB);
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
    const mxh = Math.max(0, Math.abs(I.mx) - 0.24) / 0.76; // eyes lead: near the centre only the pupils follow
    let yawT = I.lookX + Math.sign(I.mx) * Math.pow(mxh, 0.85) * (exprOn ? 0.3 : 1.15), pitchT = I.lookY + I.my * 0.25, rollT = -I.lookX * 0.05, tyT = 0, squash = 1;
    // idle life: slow sway and breathing
    if (!R) { yawT += Math.sin(t * 0.43) * 0.05; pitchT += Math.sin(t * 0.61) * 0.03; tyT += Math.sin(t * 1.3) * 0.0025; }
    let frame = this.want, hit = 0, heavy = false, fxMode = null, groove = -1;

    if (I.active && I.bang > 0.06) {
      const ph = I.phase * Math.PI * 2;
      if (I.bang > 0.78) { // headbang (only the heavy parts)
        heavy = true;
        const down = (1 - Math.cos(ph)) / 2; hit = Math.pow(down, 2.2);
        pitchT = 0.55 - hit * 2.1; tyT = hit * 0.045 - 0.008; squash = 1 - hit * 0.035; yawT = Math.sin(ph / 2) * 0.22; rollT = Math.sin(ph / 2) * 0.06;
        frame = hit > 0.3 ? 'scream' : 'closed';
        if (this.prevPhase < 0.5 && I.phase >= 0.5) this.fx.hit(I.bang);
      } else if (this.clips.bang && !exprOn) { // groove: the drawn calm frames (eyes shut, mouth closed), a gentle nod on the beat
        // a real nod: a short hang at the top, the head drops into the beat (phase 0.5) and comes back up slower
        const u = I.phase; groove = u < 0.5 ? Math.pow(clamp((u - 0.08) / 0.42, 0, 1), 2.2) : Math.pow(1 - (u - 0.5) / 0.5, 1.6);
        groove *= I.accent ?? 1;
        pitchT = 0; yawT *= 0.3; rollT = 0;
      } else { // a section is open: keep its face and just nod
        const nod = Math.sin(ph); pitchT = nod * (0.1 + I.bang * 0.32) - 0.03; // just enjoying the song tyT = Math.max(0, -nod) * 0.01; rollT = Math.sin(ph / 2) * 0.04;
        frame = I.bang > 0.15 && this.want === 'neutral' ? 'closed' : frame; // with a section open he keeps its face and just nods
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
      if (!this.eyesCfg) { const gx = I.lookX + I.mx; if (gx > 0.45) frame = 'lookR'; else if (gx < -0.45) frame = 'lookL'; }
      if (t > this.blink.next) { this.blink.t = t; this.blink.next = t + 2.2 + Math.random() * 3.5 + (Math.random() < 0.2 ? -1.8 : 0); }
      const bt = t - this.blink.t; if (bt < 0.04 || (bt >= 0.11 && bt < 0.15)) frame = 'half'; else if (bt < 0.11) frame = 'closed';
    }

    // springs: head is snappy and slightly bouncy, hair and goatee lag behind it
    const kH = heavy ? 900 : 110, cH = heavy ? 48 : 16;
    const NEUTRALS = ['neutral', 'lookL', 'lookR', 'half', 'closed'];
    const cap = (exprOn || heavy || I.active || !NEUTRALS.includes(frame)) ? 0.14 : 1;
    const yaw = spring(s.yaw, clamp(yawT, -cap, cap), kH, cH, dt), pitch = spring(s.pitch, clamp(pitchT, -1.6, 1.2), kH, cH, dt);
    const roll = spring(s.roll, rollT, kH, cH, dt), ty = spring(s.ty, tyT, kH, cH, dt);
    const hy = spring(s.hy, yaw, 260, 14, dt), hp = spring(s.hp, pitch, 260, 13, dt), hty = spring(s.hty, ty, 300, 12, dt);
    // goatee: pendulum driven by head acceleration (velocity change)
    const ax = (s.yaw.v - (this._pv?.y ?? 0)) / dt, ay = (s.pitch.v - (this._pv?.p ?? 0)) / dt; this._pv = { y: s.yaw.v, p: s.pitch.v };
    spring(s.ga, -roll * 0.6, 70, 4.5, dt); s.ga.v += -ax * 0.0009 * dt * 60; s.ga.x = clamp(s.ga.x, -0.45, 0.45);
    spring(s.gs, 0, 90, 6, dt); s.gs.v += ay * 0.0006 * dt * 60; s.gs.x = clamp(s.gs.x, -0.15, 0.25);
    // turning is done by the drawn frames (below); the mesh only adds a hint of yaw at the front
    // following the cursor and banging when the visitor turns the sound on answer their own actions,
    // so they stay on with reduced motion; idle sway and particles are what reduced motion turns off
    const vidOk = NEUTRALS.includes(frame) && !heavy && !I.active;
    const still = 1 - (this.vidCover || 0);
    this.w = { yaw: vidOk ? 0 : yaw, pitch: vidOk ? pitch * still : pitch, roll: vidOk ? roll * still : roll, squash, tx: 0, ty: vidOk ? ty * still : ty, turn: 0 };
    this.wh = { ...this.w, squash: squash * (1 + (hty - ty) * 0.6), ty: ty + (hty - ty) * 0.35 }; // hair stays on the head
    this.vid = vidOk && this.clips[yaw < 0 ? 'turnL' : 'turnR'] ? clamp(yaw, -1, 1) : 0;
    // drawn turn in or out: decided with hysteresis and faded over time, so a cursor resting near the
    // centre never flickers between the front drawing and the first frame of the clip
    // the drawn turn takes over with the motion itself: its first frames melt out of the still, so the
    // cover follows how far the head has turned (no timed fade, no visible swap)
    const av = Math.abs(this.vid);
    if (av > 0.004) this.vidSide = this.vid < 0 ? -1 : 1;
    this.vidCover = clamp((av - 0.004) / 0.06, 0, 1);
    // headbang: the drawn loop, its frame chosen by the beat phase so the bottom of the nod lands on the beat
    const bangOn = (heavy || groove >= 0) && this.clips.bang;
    if (groove >= 0) { const lv = clamp(I.bang / 0.78, 0, 1), gn = this.clips.groove?.count || 4; const real = this.clips.groove?.real; this.grooveK = groove * (real ? 0.3 + 0.7 * Math.pow(lv, 1.5) : (1 + 2 * lv) / 3) * (gn - 1); this.grooveDy = real ? 0 : groove * (0.006 + 0.018 * lv); } else this.grooveK = -1;   // same nod as the original groove, on HQ frames
    this.bangCover = clamp((this.bangCover || 0) + (bangOn ? 1 : -1) * dt / 0.28, 0, 1);
    if (this.clips.bang) {
      const B = this.clips.bang;
      if (B.bottomIdx != null) {
        // the beat lands at phase 0.5 on the deepest frame: the head accelerates down into it and eases back up
        // eyes stay shut the whole time: down through the shut-eye frames, and back up through the same frames reversed
        const u = ((I.phase % 1) + 1) % 1, [top, bot] = B.loop || [0, B.bottomIdx];
        this.bangF = u < 0.5 ? top + (bot - top) * Math.pow(u / 0.5, 1.7) : bot - (bot - top) * (1 - Math.pow(1 - (u - 0.5) / 0.5, 1.7));
      } else this.bangF = ((((I.phase - 0.5 + B.bottom) % 1) + 1) % 1) * B.count;
    }

    // frame swap with a very short dissolve (anime-like: reads as a cut, never as a slideshow)
    // expressions cross-dissolve (eased); blinks stay a quick cut. Interrupting a dissolve continues from what is mostly on screen.
    if (frame !== this.expr) { const quick = ['closed', 'half'].includes(frame) || ['closed', 'half'].includes(this.expr) || heavy; this.prevTex = this.mix < 0.5 && this.prevTex ? this.prevTex : this.expr; this.expr = frame; this.mix = quick ? 1 : 0; }
    this.mix = Math.min(1, this.mix + dt / 0.3);
    this.breath = R ? 0 : Math.sin(t * 1.3) * 0.004;
    const chin = this._warp(this.pivot, this.w);
    this.fxState = { mode: fxMode, hit, bang: I.bang, yaw, pitch, head: this._warp([0.5, 0.42], this.w), chin, view: this.view, faceRect: this.c.getBoundingClientRect() };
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
    // how much the drawn turn covers the rig (fades in over the first few degrees)
    const vname = (this.vidSide || -1) < 0 ? 'turnL' : 'turnR';
    const ss = (x) => x * x * (3 - 2 * x);   // smoothstep: transitions ease in and out
    const va = Math.abs(this.vid), cover = this.clips[vname] ? ss(this.vidCover || 0) : 0, bc = ss(this.bangCover || 0);
    // the still drawing stays fully opaque underneath while a clip fades in over it: a real cross-dissolve, no see-through dip
    const rig = Math.max(cover, bc) >= 0.999 ? 0 : 1;
    const em = ss(this.mix);
    // the clips carry their own shoulders: once one fully covers, the still body underneath is not drawn (no double shoulder line)
    if (Math.max(cover, bc) < 0.999) this._draw(this.grid.quad, this.box.full, 0, this.tex.body);
    gl.uniform1f(this.u.uTurn, 0);
    if (rig > 0.001) {
      setW(w);
      gl.uniform4f(this.u.uG, this.s.ga.x, this.s.gs.x, this.pivot[0], this.pivot[1]); gl.uniform2f(this.u.uChin, chin[0] - this.pivot[0], chin[1] - this.pivot[1]);
      const pa = this.prevTex || this.expr, pb = this.expr;
      this._draw(this.grid.big, this.box.full, 1, this.tex[`head_${pa}`], this.tex[`head_${pb}`], em, rig);
      // pupils follow the cursor, shyly, never leaving the eye (atlas of pre-clipped positions)
      const E = this.eyesCfg;
      const eyeA = pb === 'neutral' ? (pa === 'neutral' ? 1 : em) : (pa === 'neutral' ? 1 - em : 0);   // the tracking eyes dissolve with the face
      if (E && this.tex.eyes && eyeA > 0.01) {
        const I = this.in, ex = clamp(I.mx * 3.2 + I.lookX * 0.8, -1, 1), ey = clamp(-I.my * 1.6 - I.lookY * 0.6, -1, 1);
        this.eye = this.eye || { x: 0, y: 0 }; this.eye.x += (ex - this.eye.x) * 0.18; this.eye.y += (ey - this.eye.y) * 0.18;
        const nx = E.dx.length, ny = E.dy.length, fx = (this.eye.x + 1) / 2 * (nx - 1), j = Math.round((this.eye.y + 1) / 2 * (ny - 1));
        const i0 = Math.min(nx - 2, Math.floor(fx)), w = 1 / ny, h = 1 / nx; // atlas: rows = dx, cols = dy
        this._draw(this.grid.eyes, this.box.eyes, 1, this.tex.eyes, this.tex.eyes, fx - i0, rig * eyeA, 0, 0, [j * w, i0 * h, w, h], [j * w, (i0 + 1) * h, w, h]);
      }
      // open mouths drop the chin: the goatee hangs from where the chin is in that drawing
      // open mouths: the goatee grows from right under the lower lip (its top is stretched up to meet it)
      const LIFT = { excited: 6 }, lA = LIFT[pa] || 0, lB = LIFT[pb] || 0, lift = (lA + (lB - lA) * em) / 1024;
      const gbx = this.box.goat; this._draw(this.grid.goat, [gbx[0], gbx[1] - lift, gbx[2], gbx[3]], 2, this.tex.goatee_neutral, null, 1, rig);
      setW(wh); this._draw(this.grid.big, this.box.full, 1, this.tex.hair, null, 1, rig);
    }
    if (cover > 0) {
      const name = vname, clip = this.clips[name], v = Math.sign(this.vid) === this.vidSide ? va : 0;
      // every frame sits at its real place in the motion (prog), so the head speed follows the mouse evenly
      let f; if (clip.prog) { const P = clip.prog; let k0 = 0; while (k0 < P.length - 2 && P[k0 + 1] <= v) k0++; f = k0 + clamp((v - P[k0]) / Math.max(1e-4, P[k0 + 1] - P[k0]), 0, 1); } else f = v * (clip.count - 1);
      const k = Math.min(clip.count - 2, Math.floor(f)); this._prefetch(name, k, 6);
      const A = this._vidFrame(k & 1, name, k), B = this._vidFrame((k + 1) & 1, name, k + 1); // neighbours in alternating slots: one upload per step
      setW({ yaw: 0, pitch: 0, roll: 0, squash: 1, tx: 0, ty: 0 });
      this._draw(this.grid.quad, this.box.full, 0, A, B, f - k, cover);
    }
    if (bc > 0 && this.clips.bang) {
      // calm parts: the drawn calm frames (eyes shut, mouth closed); heavy parts: the full headbang
      const gname = this.grooveK >= 0 && this.clips.groove ? 'groove' : 'bang', n = this.clips[gname].count, f = this.bangF || 0;
      const ff = gname === 'groove' ? Math.min(n - 1, this.grooveK) : f, k = Math.min(n - 1, Math.floor(ff));
      const smooth = (gname === 'groove' || this.clips.bang.bottomIdx != null) && k < n - 1;   // neighbours are close: blend them for sub-frame motion
      this._prefetch(gname, k, 8);
      const A = this._vidFrame(k & 1, gname, k), B = smooth ? this._vidFrame((k + 1) & 1, gname, k + 1) : A;
      const bmix = smooth ? ff - k : 0; // hard cuts: only the shown frame is uploaded
      setW({ yaw: 0, pitch: 0, roll: 0, squash: 1, tx: 0, ty: 0 });
      const gy = this.grooveK >= 0 ? this.grooveDy : 0, bf = this.box.full;
      this._draw(this.grid.quad, [bf[0], bf[1] + gy, bf[2], bf[3] + gy], 0, A, B, bmix, bc);
    }
  }
}
