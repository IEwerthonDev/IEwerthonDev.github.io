// The head. Placeholder geometry today; swap for the Tripo GLB later (loadModel).
// The face (eyes + mouth) is a drawn canvas texture, so expressions are 2D anime drawings
// laid on the 3D head. The same face layer will be anchored on the real model.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const deg = THREE.MathUtils.degToRad;
const EXPRESSIONS = ['neutral', 'smile', 'focused', 'skeptical', 'excited', 'laugh', 'wink', 'scream'];
// where the face sits in the expression images (fractions of the image): hair top, face ellipse
const FACE = { top: 0.025, cx: 0.5, cy: 0.53, rx: 0.25, ry: 0.27 };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export class Head {
  constructor(canvas, { reducedMotion = false } = {}) {
    this.reducedMotion = reducedMotion;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    this.camera.position.set(0, 0.15, 7.2);

    // dark stage: warm key from above-front, purple rim from behind, little fill
    const key = new THREE.DirectionalLight(0xffe6cc, 2.6); key.position.set(1.8, 3, 4);
    this.rim = new THREE.DirectionalLight(0xa97ee8, 3.2); this.rim.position.set(-3, 2, -3);
    const rim2 = new THREE.DirectionalLight(0xa97ee8, 1.6); rim2.position.set(3, 1, -2.5);
    this.scene.add(key, this.rim, rim2, new THREE.AmbientLight(0xb8a8d0, 0.55));

    this.root = new THREE.Group();   // position on screen (layout)
    this.neck = new THREE.Group();   // pitch/yaw/roll (look + headbang)
    this.neck.position.y = -1.0;     // pivot at the neck, not the head center
    this.head = new THREE.Group(); this.head.position.y = 1.0;
    this.neck.add(this.head); this.root.add(this.neck); this.scene.add(this.root);

    this.state = {
      yaw: 0, pitch: 0, roll: 0, tYaw: 0, tPitch: 0,
      frame: { x: 0, y: 0, s: 1 }, tFrame: { x: 0, y: 0, s: 1 },
      bang: 0, bangPhase: 0, bangActive: false, mouse: { x: 0, y: 0 },
      blinkAt: 2, blinkT: 1,
    };
    this.expression = 'neutral';

    this.face = this._makeFace();
    this._buildPlaceholder();
    this._resize();
    addEventListener('resize', () => this._resize());
    this.clock = new THREE.Clock();
    this.renderer.setAnimationLoop(() => this._tick());
  }

  // ---------- public API ----------
  /** Look toward a direction, degrees. yaw: + right; pitch: + up. */
  look(yaw, pitch) { this.state.tYaw = yaw; this.state.tPitch = pitch; }
  /** Normalized screen frame: x,y in [-1,1] of the viewport, s = scale. */
  frame(x, y, s = 1) { Object.assign(this.state.tFrame, { x, y, s }); }
  mouse(x, y) { this.state.mouse.x = x; this.state.mouse.y = y; }
  setExpression(name) {
    if (name === this.expression) return;
    this.expression = name;
    if (this.faceU) { // real model: crossfade the projected expression
      const key = name === 'bang' ? 'scream' : (this.exprTex[name] ? name : 'neutral');
      const u = this.faceU; u.uTexA.value = this._blendTo ?? u.uTexB.value; u.uTexB.value = this.exprTex[key]; this._blendTo = this.exprTex[key];
      u.uMix.value = 0; this._mixT = 0;
    } else this._drawFace();
  }
  /** Called every frame by the music driver. active=false stops headbanging. */
  setBang(active, intensity = 0, phase = 0) {
    this.state.bangActive = active && !this.reducedMotion;
    this.state.bangTarget = intensity; this.state.bangPhase = phase;
  }
  setStage(on) { this.rim.intensity = on ? 4.5 : 3.2; }

  async loadModel(url) {
    const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(url);
    const model = gltf.scene;
    // Tripo exports face either +x or +z. Shoulders make the scan widest across the body,
    // so the forward axis is the narrower horizontal one.
    const rawBox = new THREE.Box3().setFromObject(model); const rs = rawBox.getSize(new THREE.Vector3());
    const fwdX = rs.x < rs.z;
    if (fwdX) model.rotation.y = -Math.PI / 2;
    const holder = new THREE.Group(); holder.add(model);
    const box = new THREE.Box3().setFromObject(holder); const size = box.getSize(new THREE.Vector3());
    holder.scale.setScalar(2.7 / size.y);
    box.setFromObject(holder); holder.position.sub(box.getCenter(new THREE.Vector3()));
    // Expressions: front-view images generated from the same front that built the model,
    // projected from the front onto the face (eyes, brows, mouth) with soft edges.
    const tl = new THREE.TextureLoader(); this.exprTex = {};
    await Promise.all(EXPRESSIONS.map((n) => tl.loadAsync(`assets/face/${n}.webp`).then((t) => { t.colorSpace = THREE.SRGBColorSpace; this.exprTex[n] = t; }).catch(() => {})));
    const hasFaces = !!this.exprTex.neutral;
    this.faceU = hasFaces ? { uTexA: { value: this.exprTex.neutral }, uTexB: { value: this.exprTex.neutral }, uMix: { value: 1 } } : null;
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.geometry.computeBoundingBox(); const gb = o.geometry.boundingBox; // mesh-local, independent of animation
      const y0 = gb.min.y, y1 = gb.min.y + (gb.max.y - gb.min.y) * 0.24;
      // image framing: hair top at v=FACE.top, image bottom at the bottom of the scan, centred on the head
      const sc = (gb.max.y - gb.min.y) / (1 - FACE.top);
      const cz = fwdX ? (gb.min.z + gb.max.z) / 2 : (gb.min.x + gb.max.x) / 2; // centre of the screen-horizontal axis
      const m = o.material; // matte skin: no specular sheen from the default PBR material
      if (m && 'roughness' in m) { m.roughness = 1; m.metalness = 0; m.envMapIntensity = 0; }
      m.transparent = true;
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, { uY0: { value: y0 }, uY1: { value: y1 }, uTop: { value: gb.max.y }, uSc: { value: sc }, uCz: { value: cz }, uFaces: { value: hasFaces ? 1 : 0 } });
        if (hasFaces) Object.assign(sh.uniforms, this.faceU);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj; varying vec3 vObjN;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position; vObjN = normal;');
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', `#include <common>
            varying vec3 vObj; varying vec3 vObjN;
            uniform float uY0, uY1, uTop, uSc, uCz, uFaces, uMix; uniform sampler2D uTexA, uTexB;`)
          .replace('#include <map_fragment>', `#include <map_fragment>
            if (uFaces > 0.5) {
              // facing +x: screen-right is -z.  facing +z: screen-right is +x.
              float hx = ${fwdX ? '-(vObj.z - uCz)' : '(vObj.x - uCz)'};
              vec2 fuv = vec2(0.5 + hx / uSc, ${FACE.top.toFixed(4)} + (uTop - vObj.y) / uSc);
              float facing = smoothstep(0.25, 0.65, normalize(vObjN).${fwdX ? 'x' : 'z'});
              vec2 d = (fuv - vec2(${FACE.cx}, ${FACE.cy})) / vec2(${FACE.rx}, ${FACE.ry});
              float mask = (1.0 - smoothstep(0.62, 1.0, length(d))) * facing;
              vec2 iuv = vec2(fuv.x, 1.0 - fuv.y);
              vec3 ex = mix(texture2D(uTexA, iuv).rgb, texture2D(uTexB, iuv).rgb, uMix);
              diffuseColor.rgb = mix(diffuseColor.rgb, ex * 0.92, mask);
            }`)
          .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a *= smoothstep(uY0, uY1, vObj.y);');
      };
      m.needsUpdate = true;
    });
    this.head.clear(); this.head.add(holder);
    // pivot the neck lower, at the base of the head, so the headbang reads as a nod and not a spin
    this.neck.position.y = -0.75; this.head.position.y = 0.75;
    this.model = holder;
  }

  // ---------- internals ----------
  _resize() {
    const c = this.renderer.domElement; const w = c.clientWidth, h = c.clientHeight;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    this.view = { w, h };
  }

  _toon(color) {
    const grad = new THREE.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, THREE.RedFormat);
    grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
    return new THREE.MeshToonMaterial({ color, gradientMap: grad });
  }
  _outline(mesh, w = 1.035) {
    const o = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ color: 0x16202b, side: THREE.BackSide }));
    o.scale.setScalar(w); mesh.add(o);
  }

  _buildPlaceholder() {
    const skin = this._toon(0x8a5a3c), hair = this._toon(0x1c1a1f), gold = this._toon(0xe2b04a);
    // egg-shaped skull, narrower toward the chin (anime proportions)
    const sg = new THREE.SphereGeometry(1, 48, 32); const pos = sg.attributes.position;
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); if (y < 0) { const k = 1 + y * 0.28; pos.setX(i, pos.getX(i) * k); pos.setZ(i, pos.getZ(i) * (1 + y * 0.12)); } }
    sg.computeVertexNormals(); this.skullGeo = sg;
    const skull = new THREE.Mesh(sg, skin);
    skull.scale.set(0.92, 1.05, 0.95); this._outline(skull); this.head.add(skull);
    // short curly hair as clustered bumps
    const curl = new THREE.SphereGeometry(0.26, 12, 10);
    for (let i = 0; i < 70; i++) {
      const u = Math.random(), v = Math.random() * 0.55;
      const th = u * Math.PI * 2, ph = v * Math.PI;
      const p = new THREE.Vector3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
      if (p.z > 0.55 && p.y < 0.75) continue; // keep the forehead clear
      const m = new THREE.Mesh(curl, hair); m.position.copy(p.multiplyScalar(0.98)); m.scale.setScalar(0.8 + Math.random() * 0.5);
      this.head.add(m);
    }
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), skin);
      ear.position.set(side * 0.9, -0.05, 0); ear.scale.set(0.5, 1, 0.8); this._outline(ear, 1.08); this.head.add(ear);
      if (side === -1) { // earring on his left ear
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 10, 24), gold);
        ring.position.set(-0.95, -0.24, 0.05); ring.rotation.y = Math.PI / 2; this.head.add(ring);
      }
    }
    // face layer: a curved strip on the front of the head
    // phi range centred on +z (front), theta from forehead to chin; same chin taper as the skull
    const g = new THREE.SphereGeometry(1, 48, 24, Math.PI * 0.2, Math.PI * 0.6, Math.PI * 0.34, Math.PI * 0.4);
    const fp = g.attributes.position;
    for (let i = 0; i < fp.count; i++) { const y = fp.getY(i); if (y < 0) { fp.setX(i, fp.getX(i) * (1 + y * 0.28)); fp.setZ(i, fp.getZ(i) * (1 + y * 0.12)); } }
    const faceMesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({
      map: this.face.tex, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    }));
    faceMesh.scale.set(0.925, 1.052, 0.955); faceMesh.renderOrder = 2;
    this.head.add(faceMesh);
  }

  _makeFace() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return { c, ctx: c.getContext('2d'), tex, blink: 0 };
  }

  _drawFace() {
    const { ctx, c } = this.face; const W = c.width, H = c.height; const blink = this.face.blink;
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#16202b'; ctx.fillStyle = '#16202b';
    const L = { x: W * 0.36, y: H * 0.42 }, R = { x: W * 0.64, y: H * 0.42 }, M = { x: W * 0.5, y: H * 0.8 };
    const e = this.expression;
    const arc = (p, up = true, w = 70) => { ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(p.x, p.y + (up ? 20 : -20), w, up ? Math.PI * 1.15 : Math.PI * 0.15, up ? Math.PI * 1.85 : Math.PI * 0.85); ctx.stroke(); };
    const eye = (p, s = 1, pupil = 1) => {
      if (blink > 0.6) return arc(p, false, 60);
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, 1 - blink);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, 62 * s, 84 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 12; ctx.stroke();
      ctx.fillStyle = '#2b1d14'; ctx.beginPath(); ctx.ellipse(0, 10, 44 * s * pupil, 62 * s * pupil, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-16 * s, -18 * s, 14 * s, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };
    const brow = (p, tilt) => { ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(p.x - 70, p.y - 120 + tilt); ctx.lineTo(p.x + 70, p.y - 120 - tilt); ctx.stroke(); };
    const star = (p) => { ctx.save(); ctx.translate(p.x, p.y); ctx.fillStyle = '#e2b04a'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 30 : 78; const a = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.lineWidth = 10; ctx.stroke(); ctx.restore(); };
    const mouth = (kind) => {
      ctx.lineWidth = 16; ctx.beginPath();
      if (kind === 'smile') { ctx.arc(M.x, M.y - 50, 70, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
      else if (kind === 'flat') { ctx.moveTo(M.x - 45, M.y); ctx.lineTo(M.x + 45, M.y); ctx.stroke(); }
      else if (kind === 'o') { ctx.ellipse(M.x, M.y, 26, 34, 0, 0, Math.PI * 2); ctx.fill(); }
      else if (kind === 'open') { ctx.moveTo(M.x - 80, M.y - 30); ctx.quadraticCurveTo(M.x, M.y + 90, M.x + 80, M.y - 30); ctx.closePath(); ctx.fill(); }
      else if (kind === 'grin') { ctx.moveTo(M.x - 110, M.y - 40); ctx.quadraticCurveTo(M.x, M.y + 70, M.x + 110, M.y - 40); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(M.x - 100, M.y - 22); ctx.lineTo(M.x + 100, M.y - 22); ctx.stroke(); }
      else if (kind === 'shout') { ctx.ellipse(M.x, M.y, 54, 70, 0, 0, Math.PI * 2); ctx.fill(); }
      else if (kind === 'smirk') { ctx.moveTo(M.x - 50, M.y); ctx.quadraticCurveTo(M.x + 20, M.y + 20, M.x + 70, M.y - 30); ctx.stroke(); }
    };
    switch (e) {
      case 'wink': eye(L); arc(R, true); mouth('smirk'); break;
      case 'focused': eye(L, 0.9, 0.7); eye(R, 0.9, 0.7); brow(L, -16); brow(R, 16); mouth('flat'); break;
      case 'nerd': arc(L, true, 55); arc(R, true, 55);
        ctx.lineWidth = 12; for (const p of [L, R]) { ctx.beginPath(); ctx.rect(p.x - 90, p.y - 70, 180, 130); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(L.x + 90, L.y - 20); ctx.lineTo(R.x - 90, R.y - 20); ctx.stroke(); mouth('smile'); break;
      case 'excited': star(L); star(R); mouth('open'); break;
      case 'surprised': eye(L, 1.1, 0.35); eye(R, 1.1, 0.35); brow(L, 0); brow(R, 0); mouth('o'); break;
      case 'grin': arc(L, true); arc(R, true); mouth('grin'); break;
      case 'bang': // > <  shouting with the riff
        ctx.lineWidth = 18; for (const [p, d] of [[L, 1], [R, -1]]) { ctx.beginPath(); ctx.moveTo(p.x - 50 * d, p.y - 40); ctx.lineTo(p.x + 40 * d, p.y); ctx.lineTo(p.x - 50 * d, p.y + 40); ctx.stroke(); }
        mouth('shout'); break;
      default: eye(L); eye(R); mouth('smile');
    }
    this.face.tex.needsUpdate = true;
  }

  _tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05); const t = this.clock.elapsedTime; const s = this.state;
    // layout frame
    for (const k of ['x', 'y', 's']) s.frame[k] = damp(s.frame[k], s.tFrame[k], 6, dt);
    const dist = this.camera.position.z; const vh = 2 * Math.tan(deg(this.camera.fov / 2)) * dist; const vw = vh * this.camera.aspect;
    this.root.position.set(s.frame.x * vw / 2, s.frame.y * vh / 2, 0); this.root.scale.setScalar(s.frame.s);

    // look target + a little cursor follow
    const yawT = s.tYaw + s.mouse.x * 8, pitchT = s.tPitch + s.mouse.y * 5;
    s.yaw = damp(s.yaw, yawT, 7, dt); s.pitch = damp(s.pitch, pitchT, 7, dt);

    // headbang
    s.bang = damp(s.bang, s.bangActive ? (s.bangTarget ?? 0) : 0, 4, dt);
    const ph = s.bangPhase * Math.PI * 2;
    const hit = Math.pow((1 - Math.cos(ph)) / 2, 1.6);            // sharp down, soft up
    const amp = THREE.MathUtils.lerp(5, 30, s.bang);              // calm sway → full bang
    const bangPitch = s.bang > 0.02 ? -hit * amp : 0;
    const roll = s.bang > 0.02 ? Math.sin(ph / 2) * THREE.MathUtils.lerp(4, 2, s.bang) : 0;
    const breathe = this.reducedMotion ? 0 : Math.sin(t * 1.4) * 0.6;

    // +x rotation tips the top of the head toward the camera (nod down)
    this.neck.rotation.set(deg(-s.pitch - bangPitch + breathe), deg(s.yaw), deg(roll - s.yaw * 0.05));
    this.neck.position.z = s.bang > 0.02 ? hit * 0.25 * s.bang : 0;

    // expression while banging, blinking otherwise
    if (s.bang > 0.55 && this.expression !== 'bang' && !this._held) { this._prevExpr = this.expression; this.setExpression('bang'); }
    if (s.bang < 0.4 && this.expression === 'bang') this.setExpression(this._prevExpr || 'neutral');
    if (this.faceU && this.faceU.uMix.value < 1) this.faceU.uMix.value = Math.min(1, this.faceU.uMix.value + dt * (this.reducedMotion ? 100 : 5));
    if (!this.reducedMotion && !this.faceU) {
      if (t > s.blinkAt) { s.blinkT = 0; s.blinkAt = t + 2.5 + Math.random() * 3; }
      if (s.blinkT < 1) { s.blinkT += dt * 7; this.face.blink = Math.sin(Math.min(s.blinkT, 1) * Math.PI); this._drawFace(); }
      else if (this.face.blink) { this.face.blink = 0; this._drawFace(); }
    }
    this.renderer.render(this.scene, this.camera);
  }
}
