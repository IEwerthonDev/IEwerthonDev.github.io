// Music drivers. Each one answers, every frame: { intensity 0..1, phase 0..1 } where
// phase is the position inside the current headbang cycle.
//   synth   – an original riff generated in the browser (no copyright, always available)
//   file    – an audio file you have the rights to; beat comes from its BPM or live analysis
//   youtube – licensed playback via the YouTube player; a hand-written section map drives the bang
import { playlist, fallback } from './playlist.js?v=2612041814';

const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Look up intensity in a section map [[seconds, intensity], ...] with short ramps between parts. */
function mapIntensity(sections, t) {
  let cur = sections[0]?.[1] ?? 0.5;
  for (let i = 0; i < sections.length; i++) {
    const [s, v] = sections[i];
    if (t < s) { const prev = sections[i - 1]; if (prev && s - t < 0.3) cur = v + (prev[1] - v) * ((s - t) / 0.3); break; } // sections switch on the hit, not 1.5 s early
    cur = v;
  }
  return cur;
}

// ---------------- synth demo ----------------
class SynthTrack {
  constructor(ctx, out, def) { this.ctx = ctx; this.out = out; this.def = def; this.bpm = def.bpm; }
  start() {
    const c = this.ctx; this.t0 = c.currentTime + 0.1; this.next = this.t0; this.step = 0;
    this.shaper = c.createWaveShaper(); const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(x * 6); }
    this.shaper.curve = curve; this.guitarBus = c.createGain(); this.guitarBus.gain.value = 0.16;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    this.shaper.connect(lp).connect(this.guitarBus).connect(this.out);
    this.timer = setInterval(() => this._schedule(), 25);
  }
  stop() { clearInterval(this.timer); }
  get t() { return this.ctx.currentTime - this.t0; }
  // 16 bars loop: 4 calm, 6 heavy, 2 calm, 4 heavy. 16th-note grid.
  _section(bar) { const b = bar % 16; return (b < 4 || (b >= 10 && b < 12)) ? 'calm' : 'heavy'; }
  _schedule() {
    const c = this.ctx, sp = 60 / this.bpm / 4;
    while (this.next < c.currentTime + 0.12) {
      const s = this.step, bar = Math.floor(s / 16), i = s % 16, sec = this._section(bar), t = this.next;
      const riff = [0, 0, 3, 0, 0, 5, 0, 7, 0, 0, 3, 0, 8, 7, 5, 3]; // E phrygian-ish, in semitones
      const root = 41.2 * 2 ** ((bar % 4 === 3 ? -2 : 0) / 12);       // low E, drops a tone every 4th bar
      if (sec === 'heavy') {
        if (i % 2 === 0) this._kick(t, 0.9);
        if (i === 4 || i === 12) this._snare(t);
        if (i % 2 === 0) this._hat(t, 0.25);
        if (riff[i] !== null) this._chug(t, root * 2 ** (riff[i] / 12), sp * 0.9, riff[i] === 0 ? 0.9 : 1);
      } else {
        if (i === 0) this._kick(t, 0.5);
        if (i === 8) this._snare(t, 0.25);
        if (i % 2 === 0) this._pluck(t, root * 4 * 2 ** ([0, 7, 12, 15, 19, 15, 12, 7][(i / 2) % 8] / 12));
      }
      this.next += sp; this.step++;
    }
  }
  _env(g, t, a, d, peak) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  _kick(t, v) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); this._env(g, t, 0.002, 0.22, v); o.connect(g).connect(this.out); o.start(t); o.stop(t + 0.3); }
  _noise(t, dur, freq, v, type = 'bandpass') { const c = this.ctx, b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; const g = c.createGain(); this._env(g, t, 0.001, dur, v); s.connect(f).connect(g).connect(this.out); s.start(t); }
  _snare(t, v = 0.5) { this._noise(t, 0.18, 1800, v); }
  _hat(t, v) { this._noise(t, 0.04, 8000, v, 'highpass'); }
  _chug(t, f, dur, v) { const c = this.ctx; for (const det of [-7, 7]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; this._env(g, t, 0.003, dur, 0.5 * v); o.connect(g).connect(this.shaper); o.start(t); o.stop(t + dur + 0.05); } }
  _pluck(t, f) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; this._env(g, t, 0.004, 0.6, 0.12); o.connect(g).connect(this.out); o.start(t); o.stop(t + 0.7); }
  read() {
    const t = Math.max(0, this.t), beats = t * this.bpm / 60, bar = Math.floor(beats / 4);
    const heavy = this._section(bar) === 'heavy';
    // smooth the switch over the last beat of a section
    const nextHeavy = this._section(bar + 1) === 'heavy', inBar = (beats % 4) / 4;
    let intensity = heavy ? 1 : 0.18; if (nextHeavy !== heavy && inBar > 0.75) intensity += ((nextHeavy ? 1 : 0.18) - intensity) * (inBar - 0.75) * 4;
    return { intensity, phase: ((heavy ? beats : beats / 2) + 0.5) % 1, accent: 1 };
  }
}

// ---------------- audio file ----------------
class FileTrack {
  constructor(ctx, out, def) { this.ctx = ctx; this.out = out; this.def = def; }
  start() {
    this.el = new Audio(this.def.src); this.el.crossOrigin = 'anonymous'; this.el.loop = false;
    this.el.addEventListener('ended', () => this.onEnded?.());
    const src = this.ctx.createMediaElementSource(this.el); this.an = this.ctx.createAnalyser(); this.an.fftSize = 1024;
    src.connect(this.an); this.an.connect(this.out); this.buf = new Uint8Array(this.an.frequencyBinCount);
    this.level = 0; this.peak = 0.2; this.lastOnset = 0; this.period = 60 / (this.def.bpm || 120); this.phase = 0; this.prevT = 0;
    this.el.play();
  }
  stop() { this.el?.pause(); }
  read() {
    const t = this.el.currentTime;
    if (this.def.bpm) {   // known tempo: phase locked to the clock, intensity from the map or the level
      const beats = (t - (this.def.offset || 0)) * this.def.bpm / 60;
      const intensity = this.def.sections ? mapIntensity(this.def.sections, t) : this._level();
      if (this.def.sections) return beatState(this.def, t);
      return { intensity, phase: (((beats + 0.5) % 1) + 1) % 1, accent: 1 };
    }
    // unknown tempo: low-band onsets estimate the period
    const lvl = this._level(), dt = t - this.prevT; this.prevT = t;
    if (lvl > this.level * 1.35 && t - this.lastOnset > 0.25) { const p = t - this.lastOnset; if (p < 1.2) this.period += (p - this.period) * 0.2; this.lastOnset = t; this.phase = 0; }
    this.phase = (this.phase + dt / this.period) % 1; this.level += (lvl - this.level) * 0.1;
    return { intensity: lvl, phase: this.phase };
  }
  _level() {
    this.an.getByteFrequencyData(this.buf); let low = 0; for (let i = 1; i < 24; i++) low += this.buf[i]; low /= 23 * 255;
    this.peak = Math.max(this.peak * 0.9995, low); return clamp((low / this.peak - 0.35) / 0.55);
  }
}

/** Beat clock -> what the headbang needs. phase 0.5 is ON the beat (the bottom of the nod);
 *  calm parts sway every 2 beats, groove and heavy hit every beat (very fast songs: every 2), bar downbeats hit a bit harder. */
const LEAD = 0.05;   // the head starts dropping a hair early, the way a listener anticipates the beat
function beatState(def, t) {
  const intensity = mapIntensity(def.sections || [[0, 0.6]], t);
  const beats = (t + LEAD - (def.offset || 0)) * def.bpm / 60;
  const half = intensity < 0.4 || (intensity > 0.78 && def.bpm > 150);
  const b = half ? beats / 2 : beats, phase = (((b + 0.5) % 1) + 1) % 1;
  const idx = Math.round(b), perBar = half ? 2 : 4, accent = ((idx % perBar) + perBar) % perBar === 0 ? 1 : 0.82;
  return { intensity, phase, accent };
}

// ---------------- YouTube ----------------
let ytReady;
export function loadYT() {
  if (window.YT?.Player) return Promise.resolve();
  ytReady ??= new Promise((res, rej) => {
    window.onYouTubeIframeAPIReady = res; const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { ytReady = null; rej(new Error('yt blocked')); }; document.head.append(s);
    setTimeout(() => { if (!window.YT?.Player) { ytReady = null; rej(new Error('yt timeout')); } }, 8000);
  });
  return ytReady;
}
class YouTubeTrack {
  constructor(ctx, out, def, mount) { this.def = def; this.mount = mount; }
  async start() {
    await loadYT(); this.mount.hidden = false; const el = document.createElement('div'); this.mount.replaceChildren(el);
    this.player = new YT.Player(el, { width: 240, height: 135, videoId: this.def.youtube, playerVars: { autoplay: 1, controls: 1, playsinline: 1, rel: 0 },
      events: {
        onReady: (e) => e.target.playVideo(),
        onStateChange: (e) => { if (e.data === YT.PlayerState.ENDED) this.onEnded?.(); if (e.data === YT.PlayerState.PLAYING) this.onPlaying?.(); },
        onError: () => this.onFailed?.(), // embedding blocked or video gone: skip it
      } });
  }
  get time() { return this.player?.getCurrentTime?.() ?? 0; }
  get duration() { return this.player?.getDuration?.() ?? 0; }
  stop() { this.player?.destroy?.(); this.mount.hidden = true; }
  read() {
    const playing = this.player?.getPlayerState?.() === 1;
    if (!playing) { this.clock = null; return { intensity: 0, phase: 0, accent: 1 }; }
    // the player reports its time in coarse steps; a local clock runs smoothly between them and is gently pulled back to it
    const yt = this.player.getCurrentTime?.() ?? 0, now = performance.now() / 1000;
    if (!this.clock || Math.abs(this.clock.t + (now - this.clock.at) - yt) > 0.25) this.clock = { t: yt, at: now };
    else { const cur = this.clock.t + (now - this.clock.at); this.clock = { t: cur + (yt - cur) * 0.04, at: now }; }
    return beatState(this.def, this.clock.t);
  }
}

// ---------------- player ----------------
export class Music {
  constructor({ ytMount }) { this.ytMount = ytMount; this.index = 0; this.on = false; this.tracks = shuffle(playlist); this.failures = 0; }
  get current() { return this.tracks[this.index]; }
  async play(i = this.index) {
    this.ctx ??= new AudioContext(); await this.ctx.resume();
    if (!this.master) { this.master = this.ctx.createGain(); this.master.gain.value = 0.8; this.master.connect(this.ctx.destination); }
    this.track?.stop(); this.index = (i + this.tracks.length) % this.tracks.length;
    let def = this.current;
    if (def.youtube && this.failures >= 4) def = fallback; // YouTube unreachable: play the demo riff
    const K = def.youtube ? YouTubeTrack : def.src ? FileTrack : SynthTrack;
    this.track = new K(this.ctx, this.master, def, this.ytMount); this.playing = def;
    this.track.onEnded = () => this.next();
    this.track.onPlaying = () => { this.failures = 0; };
    this.track.onFailed = () => { this.failures++; this.next(); };
    this.on = true; this.onchange?.();
    try { await this.track.start(); } catch { this.track.onFailed(); }
  }
  stop() { this.track?.stop(); this.track = null; this.on = false; this.onchange?.(); }
  next() { return this.play(this.index + 1); }
  reshuffle() { const cur = this.on ? this.tracks[this.index] : null; this.tracks = shuffle(playlist); if (cur) { this.tracks = [cur, ...this.tracks.filter((t) => t !== cur)]; this.index = 0; } this.onchange?.(); }
  prev() { return this.play(this.index - 1); }
  read() { return this.on && this.track ? this.track.read() : { intensity: 0, phase: 0 }; }
  progress() { const t = this.track?.time ?? 0, d = this.track?.duration ?? 0; return d ? t / d : 0; }
}
