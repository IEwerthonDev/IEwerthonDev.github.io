// The face: real rendered portraits (one per expression, same framing) on a single quad,
// pushed into 3D with a depth map rendered from the Tripo model. No geometry, no overlays:
// the shader offsets each pixel by its depth, so turning and nodding read as volume.
// Plain WebGL1, no dependencies.

const VS = `attribute vec2 p; varying vec2 uv; void main(){ uv = p*0.5+0.5; uv.y = 1.0-uv.y; gl_Position = vec4(p,0.,1.); }`;
const FS = `precision highp float;
varying vec2 uv;
uniform sampler2D tA, tB, tD;
uniform float uMix, uFade;
uniform vec2 uLook;      // -1..1, where the head points (x right, y up)
uniform vec2 uShift;     // whole-head motion in uv units (headbang)
uniform float uZoom;
float depthAt(vec2 q){ return texture2D(tD, q).r; }
vec4 sampleAt(sampler2D t, vec2 q){ return (q.x<0.||q.x>1.||q.y<0.||q.y>1.) ? vec4(0.) : texture2D(t, q); }
void main(){
  vec2 q = (uv - 0.5) / uZoom + 0.5 - uShift;
  // two-step parallax: estimate depth, then refine with the displaced lookup
  float d = depthAt(q);
  vec2 off = uLook * vec2(0.034, 0.03) * (d - 0.35);
  d = depthAt(q - off);
  off = uLook * vec2(0.034, 0.03) * (d - 0.35);
  vec2 s = q - off;
  vec4 a = sampleAt(tA, s), b = sampleAt(tB, s);
  vec4 c = mix(a, b, uMix);
  // fade the cut at the bottom of the bust into the black page
  float fade = smoothstep(0.0, uFade, 1.0 - uv.y) * smoothstep(0.0, 0.1, s.x) * smoothstep(0.0, 0.1, 1.0 - s.x);
  // a hint of shading on the side that turns away
  c.rgb *= 1.0 - 0.18 * max(0.0, -uLook.x * (s.x - 0.5) * 2.0) - 0.18 * max(0.0, uLook.x * (0.5 - s.x) * 2.0);
  gl_FragColor = vec4(c.rgb * c.a * fade, c.a * fade);
}`;

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const EXPRESSIONS = ['neutral', 'smile', 'focused', 'skeptical', 'excited', 'laugh', 'wink', 'bangdown', 'bangup'];

export class Face {
  constructor(canvas, { base = 'assets/face/', reducedMotion = false } = {}) {
    this.c = canvas; this.reduced = reducedMotion;
    const gl = this.gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) { this.fallback(base); return; }
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = this.pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = Object.fromEntries(['tA', 'tB', 'tD', 'uMix', 'uFade', 'uLook', 'uShift', 'uZoom'].map((n) => [n, gl.getUniformLocation(pr, n)]));
    gl.uniform1i(this.u.tA, 0); gl.uniform1i(this.u.tB, 1); gl.uniform1i(this.u.tD, 2);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    this.tex = {}; this.cur = 'neutral'; this.prev = 'neutral'; this.mix = 1;
    this.s = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, mx: 0, my: 0, bang: 0, bangT: 0, phase: 0, active: false, shiftY: 0, zoom: 1 };
    this.ready = Promise.all([
      this._load(`${base}depth.webp`).then((t) => { this.tex.depth = t; }),
      ...EXPRESSIONS.map((n) => this._load(`${base}${n}.webp`).then((t) => { this.tex[n] = t; }).catch(() => {})),
    ]);
    this._resize(); new ResizeObserver(() => this._resize()).observe(canvas);
    this.last = performance.now();
    const loop = (t) => { this._tick(Math.min((t - this.last) / 1000, 0.05)); this.last = t; this.raf = requestAnimationFrame(loop); };
    this.ready.then(() => { canvas.classList.add('ready'); this.raf = requestAnimationFrame(loop); });
  }

  fallback(base) { // no WebGL: show the neutral image
    const img = new Image(); img.src = `${base}neutral.webp`; img.alt = ''; img.className = this.c.className + ' ready';
    this.c.replaceWith(img); this.c = img; this.gl = null;
  }

  // ---------- API ----------
  look(yaw, pitch) { this.s.tYaw = yaw; this.s.tPitch = pitch; }
  mouse(x, y) { this.s.mx = x; this.s.my = y; }
  setExpression(name) {
    if (!this.gl || name === this.cur || this.s.bang > 0.5) { this.want = name; return; }
    this.prev = this.mix > 0.5 ? this.cur : this.prev; this.cur = name; this.mix = 0; this.want = name;
  }
  /** active: music playing; intensity 0..1; phase 0..1 inside the current beat cycle */
  setBang(active, intensity, phase) { this.s.active = active; this.s.bangT = active ? intensity : 0; this.s.phase = phase; }

  // ---------- internals ----------
  _load(src) {
    return new Promise((res, rej) => {
      const img = new Image(); img.crossOrigin = 'anonymous'; img.decoding = 'async';
      img.onload = () => {
        const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        res(t);
      };
      img.onerror = rej; img.src = src;
    });
  }
  _resize() {
    const r = this.c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    this.c.width = Math.max(2, Math.round(r.width * dpr)); this.c.height = Math.max(2, Math.round(r.height * dpr));
  }
  _bind(unit, t) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); }

  _tick(dt) {
    const gl = this.gl, s = this.s; if (!gl) return;
    // bang intensity follows the music smoothly
    s.bang = damp(s.bang, s.bangT, 5, dt);
    let frameA = this.cur, frameB = this.cur, mix = this.mix;
    let lookX = s.tYaw + s.mx * 0.25, lookY = s.tPitch + s.my * 0.18, shiftY = 0, zoom = 1;
    if (s.active && s.bang > 0.05) {
      const ph = s.phase * Math.PI * 2;
      if (s.bang > 0.55) {
        // heavy: real headbang. swap the two headbang frames on the beat and throw the whole head
        const down = (1 - Math.cos(ph)) / 2;               // 0 up .. 1 down, sharp at the hit
        const hit = Math.pow(down, 1.8);
        frameA = 'bangup'; frameB = 'bangdown'; mix = hit > 0.5 ? 1 : 0;
        shiftY = -0.035 + hit * 0.075; lookY = 0.6 - hit * 1.4; lookX = Math.sin(ph / 2) * 0.25;
        zoom = 1 + hit * 0.03;
      } else {
        // calm part: eyes closed, slow groove nod
        frameA = frameB = s.bang > 0.25 ? 'smile' : this.cur; mix = 1;
        const nod = Math.sin(ph) * (0.25 + s.bang * 0.9);
        lookY = nod * 0.7; shiftY = Math.max(0, nod) * 0.015; lookX += Math.sin(ph / 2) * 0.15;
      }
      if (this.cur !== this.want) this.setExpression(this.want);
    } else {
      this.mix = Math.min(1, this.mix + dt * (this.reduced ? 100 : 7)); mix = this.mix; frameA = this.prev; frameB = this.cur;
      if (this.want && this.want !== this.cur && this.mix >= 1) this.setExpression(this.want);
    }
    s.yaw = damp(s.yaw, lookX, 8, dt); s.pitch = damp(s.pitch, lookY, s.bang > 0.55 ? 22 : 8, dt);
    s.shiftY = damp(s.shiftY, shiftY, s.bang > 0.55 ? 22 : 8, dt); s.zoom = damp(s.zoom, zoom, 14, dt);
    if (this.reduced && !s.active) { s.yaw = lookX; s.pitch = lookY; }

    gl.viewport(0, 0, this.c.width, this.c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    this._bind(0, this.tex[frameA] || this.tex.neutral); this._bind(1, this.tex[frameB] || this.tex.neutral); this._bind(2, this.tex.depth);
    gl.uniform1f(this.u.uMix, mix); gl.uniform1f(this.u.uFade, 0.2);
    gl.uniform2f(this.u.uLook, Math.max(-1.2, Math.min(1.2, s.yaw)), Math.max(-1.2, Math.min(1.2, s.pitch)));
    gl.uniform2f(this.u.uShift, 0, s.shiftY); gl.uniform1f(this.u.uZoom, s.zoom);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
