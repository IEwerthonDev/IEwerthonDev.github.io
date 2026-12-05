import { content, sections, links } from './content.js?v=2612051713';
import { Rig } from './rig.js?v=2612051713';
import { Music, loadYT } from './music.js?v=2612051713';
import { initExtras } from './extras.js?v=2612051713';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileMQ = matchMedia('(max-width: 760px)');
const touch = matchMedia('(hover: none)').matches;
const SVGNS = 'http://www.w3.org/2000/svg';

let lang = new URLSearchParams(location.search).get('lang') || store.get('lang') || (navigator.language?.startsWith('pt') ? 'pt' : 'en');
if (!content[lang]) lang = 'pt';
let openId = null, hoverId = null;

const stage = $('#stage'), panel = $('#panel'), lines = $('#lines'), faceWrap = $('#faceWrap');
// every expression and the effects that suit it (one picked at random each time)
const MOODS = { smile: ['glow', 'sparkle'], excited: ['sparkle', 'glow'], skeptical: ['focus'], laugh: ['laugh', 'sparkle'], glare: ['aura', 'focus'], grin: ['forge', 'aura'] };
let lastMood = null;
let extras = null;
const face = new Rig($('#face'), { reducedMotion: reduced, fxBack: $('#fxBack'), fxFront: $('#fxFront') });
const music = new Music({ ytMount: $('#yt') });
const sideOf = (s) => (Math.cos(s.angle * Math.PI / 180) < 0 ? 'left' : 'right');

// ---------- text ----------
const t = (path) => path.split('.').reduce((o, k) => o?.[k], content[lang]);
function renderStatic() {
  const c = content[lang];
  document.documentElement.lang = c.lang;
  document.title = `${c.name} · Software Engineer`;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  const L = $('#lang'); L.textContent = lang === 'pt' ? 'EN' : 'PT'; L.setAttribute('aria-label', c.ui.switchLangLabel);
  $('#close-label').textContent = c.ui.back;
  $('#hint').textContent = touch ? c.ui.hintTouch : c.ui.hint;
  $('#next-label').textContent = c.ui.next;
  $('#pl-label').textContent = 'Setlist';
  renderMenu(); renderPlaylist(); updatePlayerUI();
  if (openId) fillPanel(openId);
}

function renderMenu() {
  const c = content[lang];
  const make = (s) => {
    const li = document.createElement('li'); li.dataset.id = s.id;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'item';
    b.innerHTML = `<span class="t">${esc(c.titles[s.id])}</span><span class="s">${esc(c.subs[s.id])}</span>`;
    b.setAttribute('aria-controls', 'panel'); b.setAttribute('aria-expanded', 'false');
    b.addEventListener('pointerenter', () => hover(s.id)); b.addEventListener('focus', () => hover(s.id));
    b.addEventListener('pointerleave', () => hover(null)); b.addEventListener('blur', () => hover(null));
    b.addEventListener('click', () => open(s.id, b));
    li.append(b); return li;
  };
  // left column top to bottom by angle (150, 200, 245); right column (30, -20, -65)
  $('#menuLeft').replaceChildren(...sections.filter((s) => sideOf(s) === 'left').map(make));
  $('#menuRight').replaceChildren(...sections.filter((s) => sideOf(s) === 'right').map(make));
  requestAnimationFrame(drawLines);
}

// ---------- energy lines from each item to the face ----------
function drawLines() {
  lines.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`); lines.replaceChildren();
  if (mobileMQ.matches) return;
  const f = faceWrap.getBoundingClientRect();
  const cx = f.left + f.width / 2, headY = f.top + f.height * 0.42, rx = f.width * 0.24;
  document.querySelectorAll('.menu li').forEach((li) => {
    const r = li.querySelector('.t').getBoundingClientRect(); const left = li.closest('.left');
    const x1 = left ? r.right + 18 : r.left - 18, y1 = r.top + r.height / 2;
    const x2 = cx + (left ? -rx : rx), y2 = headY + (y1 - headY) * 0.35;
    const mx = (x1 + x2) / 2;
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`); p.dataset.id = li.dataset.id;
    const dot = document.createElementNS(SVGNS, 'circle'); dot.setAttribute('cx', x2); dot.setAttribute('cy', y2); dot.setAttribute('r', 3.5); dot.dataset.id = li.dataset.id;
    lines.append(p, dot); p.style.setProperty('--len', p.getTotalLength());
  });
}
function light(id) {
  lines.querySelectorAll('[data-id]').forEach((el) => el.classList.toggle('on', el.dataset.id === id));
  document.querySelectorAll('.menu li').forEach((li) => li.classList.toggle('on', li.dataset.id === id));
}

// ---------- face behaviour ----------
function hover(id) {
  if (openId) return; hoverId = id;
  stage.dataset.state = id ? 'hover' : 'idle'; light(id);
  if (!id) { face.look(0, 0); face.setExpression('neutral'); return; }
  const s = sections.find((x) => x.id === id), a = s.angle * Math.PI / 180;
  face.look(Math.cos(a) * 0.85, Math.sin(a) * 0.45);
  // a different face every time: drawn at random from every expression, never the same twice in a row
  const pool = Object.keys(MOODS).filter((m) => m !== lastMood); lastMood = pool[Math.floor(Math.random() * pool.length)];
  const fxs = MOODS[lastMood]; face.setExpression(lastMood, fxs[Math.floor(Math.random() * fxs.length)]);
}

// ---------- panel ----------
function open(id, fromBtn) {
  extras?.sfx('open');
  const s = sections.find((x) => x.id === id); openId = id; hoverId = null; light(null);
  const side = sideOf(s) === 'left' ? 'left' : 'right'; // content comes in on the side the title was on
  stage.dataset.state = 'open'; document.body.dataset.state = 'open'; stage.dataset.side = side;
  panel.dataset.side = side; panel.hidden = false; fillPanel(id); panel.scrollTop = 0;
  document.querySelectorAll('.item').forEach((b) => b.setAttribute('aria-expanded', String(b.closest('li').dataset.id === id)));
  const mood = lastMood || s.expression; face.setExpression(mood, MOODS[mood]?.[0] || s.fx); face.react(mood);
  if (mobileMQ.matches) face.look(0, -0.4); else face.look(side === 'right' ? 0.8 : -0.8, -0.1); // he looks at the content
  requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add('in')));
  setTimeout(() => $('#panel-title').focus({ preventScroll: true }), reduced ? 0 : 300);
  history.replaceState(null, '', `#${id}`);
}
function close() {
  if (openId) extras?.sfx('close');
  if (!openId) return; const id = openId; openId = null;
  panel.classList.remove('in'); stage.dataset.state = 'idle'; document.body.dataset.state = 'idle'; face.look(0, 0); face.setExpression('neutral');
  setTimeout(() => { if (!openId) { panel.hidden = true; drawLines(); } }, reduced ? 0 : 700);
  document.querySelectorAll('.item').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  document.querySelector(`.menu li[data-id="${id}"] .item`)?.focus({ preventScroll: true });
  history.replaceState(null, '', location.pathname + location.search);
}

let previewObserver = null;
function watchPreviews() {
  previewObserver?.disconnect();
  const videos = [...document.querySelectorAll('#panel-body video.preview')];
  if (!videos.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const timers = new Map();
  previewObserver = new IntersectionObserver((entries) => {
    for (const e of entries) {
      clearTimeout(timers.get(e.target));
      if (e.isIntersecting) timers.set(e.target, setTimeout(() => e.target.play().catch(() => {}), 1400));
      else e.target.pause();
    }
  }, { threshold: 0.4 });
  videos.forEach((v) => previewObserver.observe(v));
}

function fillPanel(id) {
  const c = content[lang]; $('#panel-title').textContent = c.titles[id]; $('#panel-sub').textContent = c.flavour[id];
  const ext = (u, label) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  const html = {
    about: () => `<p class="lead">${esc(c.about.lead)}</p>${c.about.body.map((p) => `<p>${esc(p)}</p>`).join('')}
      <div class="quotes">${c.about.quotes.map((q) => `<figure class="quote"><blockquote>${esc(q.text)}</blockquote><figcaption>${esc(q.who)} · LinkedIn</figcaption></figure>`).join('')}</div>`,
    experience: () => c.experience.map((j) => `<article class="job"><span class="when">${esc(j.when)}</span><div><h3>${esc(j.org)}</h3><span class="role">${esc(j.role)}</span>
      ${j.highlights ? `<div class="metrics">${j.highlights.map(([v, l]) => `<div class="metric"><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>` : ''}
      <ul>${j.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div></article>`).join('') + `<p class="edu">${esc(c.education)}</p>`,
    stack: () => `<div class="stackgrid">${c.stack.map((row, i) => `<div class="stackrow"><h3>${esc(c.stackLabels[i])}</h3><div class="chips">${row.map((g) => `<span class="chip">${esc(g)}</span>`).join('')}</div></div>`).join('')}</div><p class="note">${esc(c.stackNote)}</p>`,
    // each project is a Path of Exile item; rarity says how much weight it carries
    projects: () => `<div class="items">${c.projects.map((p, i) => `${p.rarity === 'magic' && c.projects[i - 1]?.rarity !== 'magic' ? `<h3 class="relics">${lang === 'pt' ? 'Relíquias de estudo' : 'Study relics'}</h3>` : ''}<article class="uitem" data-rarity="${esc(p.rarity || 'unique')}">
      <header><h3>${esc(p.name)}</h3><span class="base">${esc(p.base || '')}</span></header>
      ${p.preview ? `<video class="preview" src="assets/previews/${p.preview}.mp4?v=2612051713" poster="assets/previews/${p.preview}.jpg?v=2612051713" muted loop playsinline preload="none" aria-label="${esc((lang === 'pt' ? 'Prévia em vídeo de ' : 'Video preview of ') + p.name)}"></video>` : p.thumb ? `<img class="preview" src="assets/previews/${p.thumb}.jpg?v=2612051713" width="960" height="600" alt="" loading="lazy">` : ''}
      <div class="uitem-body">
        <p class="implicit">${esc(p.what)}</p>
        <hr>
        <ul class="affixes">${p.tech.split(/,\s*/).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        ${p.flavour ? `<hr><p class="flavour">${esc(p.flavour)}</p>` : ''}
        ${p.private ? `<p class="corrupted">${lang === 'pt' ? 'Corrompido · repositório privado' : 'Corrupted · private repository'}</p>` : ''}
      </div>
      <p class="links">${p.url ? ext(p.url, lang === 'pt' ? 'Ver ao vivo' : 'See it live') : ''}${p.repo ? ext(p.repo, lang === 'pt' ? 'Código' : 'Code') : ''}</p>
    </article>`).join('')}</div>`,
    backstage: () => `<ol class="timeline">${c.backstage.map((b) => `<li><time>${esc(b.when)}</time><div><p>${esc(b.what)}</p>${b.imgs ? `<div class="shots">${b.imgs.map(([f, alt]) => `<a href="assets/backstage/${f}.webp" target="_blank" rel="noopener"><img src="assets/backstage/${f}.webp" alt="${esc(alt)}" loading="lazy"></a>`).join('')}</div>` : ''}</div></li>`).join('')}</ol>`,
    contact: () => `<p class="lead">${esc(c.contact.lead)}</p><a class="mail" href="mailto:${links.email}">${esc(links.email).replace('@', '@<wbr>')}</a>
      <ul class="contact-links"><li>${ext(links.linkedin, 'LinkedIn')}</li><li>${ext(links.github, 'GitHub')}</li>
      <li><a href="cv/ewerthon-silva-cv-${lang}.pdf" download>${esc(c.contact.cv)}</a></li></ul>
      <h3 class="games-title">${esc(c.contact.games)}</h3>
      <dl class="games">${links.games.map((g) => `<div><dt>${esc(g.k)}</dt><dd>${g.url ? ext(g.url, g.v) : esc(g.v)}</dd></div>`).join('')}</dl>`,
  };
  $('#panel-body').innerHTML = html[id]();
  watchPreviews();
}

// ---------- player ----------
let bandFilter = null;
// how heavy a song gets, from its section map: a strip of calm (dark) to full headbang (bright purple)
function heat(tr) {
  const sec = tr.sections || [[0, 0.6]]; const end = Math.max(sec.at(-1)[0] * 1.5, 240);
  const parts = sec.map(([st, v], i) => [((sec[i + 1]?.[0] ?? end) - st) / end, v]);
  const max = Math.max(...sec.map(([, v]) => v));
  return { parts, max };
}
const heatColor = (v) => `color-mix(in srgb, #2B1F45, #CDB4FF ${Math.round(Math.min(1, v) * 100)}%)`;
function heatLabel(max) {
  if (lang === 'pt') return max >= 0.9 ? 'bate-cabeça garantido' : max >= 0.6 ? 'groove pesado' : 'pra balançar a cabeça';
  return max >= 0.9 ? 'full headbang' : max >= 0.6 ? 'heavy groove' : 'slow nod';
}
function renderPlaylist() {
  const bands = [...new Set(music.tracks.map((t) => t.artist))].sort();
  const all = lang === 'pt' ? 'Todas' : 'All';
  $('#pl-bands').replaceChildren(...[null, ...bands].map((b) => {
    const el = document.createElement('button'); el.type = 'button'; el.textContent = b ?? all;
    el.setAttribute('aria-pressed', String(bandFilter === b));
    el.addEventListener('click', () => { bandFilter = b; renderPlaylist(); updatePlayerUI(); }); return el;
  }));
  $('#pl-list').replaceChildren(...music.tracks.map((tr, i) => {
    if (bandFilter && tr.artist !== bandFilter) return null;
    const { parts, max } = heat(tr);
    const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button'; b.dataset.i = i;
    b.innerHTML = `<span class="n">${String(i + 1).padStart(2, '0')}</span><span class="eq" aria-hidden="true"><b></b><b></b><b></b></span>
      <span>${esc(tr.title)} <span class="ar">· ${esc(tr.artist)}</span></span>
      <span class="heat" aria-hidden="true">${parts.map(([w, v]) => `<i style="flex:${w.toFixed(3)};background:${heatColor(v)}"></i>`).join('')}</span>
      <span class="heat-label">${heatLabel(max)}</span>`;
    b.addEventListener('click', () => { face.loadBang(); music.play(i); }); li.append(b); return li;
  }).filter(Boolean));
  $('#pl-title').textContent = 'Setlist';
  $('#pl-sub').textContent = lang === 'pt' ? 'O que toca no meu fone enquanto eu codo' : 'What plays in my headphones while I code';
  const shown = bandFilter ? music.tracks.filter((t) => t.artist === bandFilter).length : music.tracks.length;
  $('#pl-count').textContent = bandFilter
    ? (lang === 'pt' ? `${shown} de ${music.tracks.length} faixas` : `${shown} of ${music.tracks.length} tracks`)
    : `${music.tracks.length} ${lang === 'pt' ? 'faixas, no aleatório' : 'tracks, shuffled'}`;
  $('#pl-shuffle-label').textContent = lang === 'pt' ? 'Embaralhar' : 'Shuffle';
}
$('#pl-shuffle').addEventListener('click', () => { music.reshuffle(); renderPlaylist(); updatePlayerUI(); });
function updatePlayerUI() {
  const c = content[lang], on = music.on, cur = music.playing || music.current;
  $('#play').setAttribute('aria-pressed', String(on)); $('#play-label').textContent = on ? c.ui.soundOff : c.ui.soundOn;
  document.body.classList.toggle('on', on);
  $('#track-title').textContent = on ? cur.title : c.ui.soundOn;
  $('#track-artist').textContent = on ? cur.artist : (lang === 'pt' ? 'e veja o bate-cabeça' : 'and watch the headbang');
  $('#pl-list').querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', String(on && +b.dataset.i === music.index)));
}
music.onchange = updatePlayerUI;
$('#play').addEventListener('click', () => { face.loadBang(); music.on ? music.stop() : music.play(); });
for (const ev of ['pointerenter', 'focus']) $('#play').addEventListener(ev, () => face.loadBang(), { once: true });   // intent: start fetching the headbang
$('#next').addEventListener('click', () => music.next());
const pl = $('#playlist');
const togglePl = (show = pl.hidden) => { pl.hidden = !show; $('#pl-open').setAttribute('aria-expanded', String(show)); };
$('#pl-open').addEventListener('click', () => togglePl()); $('#pl-close').addEventListener('click', () => togglePl(false));
(window.requestIdleCallback || setTimeout)(() => loadYT().catch(() => {}));
// on phones the open panel ends above the player, so nothing you read ever sits under it
function reservePlayer() {
  const tops = [...document.querySelectorAll('#player .pill, #player .screen')].map((el) => el.getBoundingClientRect()).filter((r) => r.height).map((r) => r.top);
  document.documentElement.style.setProperty('--player-h', `${Math.round(innerHeight - Math.min(innerHeight, ...tops))}px`);
}
const playerRO = new ResizeObserver(reservePlayer);
document.querySelectorAll('#player .pill, #player .screen').forEach((el) => playerRO.observe(el));
addEventListener('resize', reservePlayer);

// ?mapear: write a song's section map while listening (C calm, G groove, H heavy, T tap tempo, E copy)
if (new URLSearchParams(location.search).has('mapear')) {
  const marks = [], taps = []; const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;left:1rem;bottom:1rem;z-index:99;max-width:44ch;background:#000c;color:#fff;padding:.6rem;font:12px/1.4 monospace;white-space:pre-wrap';
  document.body.append(box);
  const show = () => { const bpm = taps.length > 3 ? Math.round(60 / ((taps.at(-1) - taps[0]) / (taps.length - 1))) : '?'; box.textContent = `${music.playing?.artist ?? ''} - ${music.playing?.title ?? ''}\nbpm≈${bpm}\nsections: ${JSON.stringify(marks)}\nC calm · G groove · H heavy · T beat · E copy`; return bpm; };
  addEventListener('keydown', (e) => {
    const tm = Math.round((music.track?.time ?? 0) * 10) / 10; const k = e.key.toLowerCase();
    if (k === 'c') marks.push([tm, 0.2]); if (k === 'g') marks.push([tm, 0.5]); if (k === 'h') marks.push([tm, 0.95]);
    if (k === 't') taps.push(performance.now() / 1000);
    const bpm = show();
    if (k === 'e') navigator.clipboard?.writeText(JSON.stringify({ youtube: music.playing?.youtube, bpm, sections: marks }));
  });
  setInterval(show, 1000);
}

// ---------- wiring ----------
$('#lang').addEventListener('click', () => { lang = lang === 'pt' ? 'en' : 'pt'; store.set('lang', lang); renderStatic(); extras.rerender(); });
$('#close').addEventListener('click', close);
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!pl.hidden) togglePl(false); else close(); } });
stage.addEventListener('click', (e) => { if (openId && !panel.contains(e.target) && !e.target.closest('.menu')) close(); });
// mouse: he follows the cursor. touch: he follows your finger while it is down, then looks back at you
addEventListener('pointermove', (e) => { if (openId) return; const coarse = matchMedia('(pointer: coarse)').matches; if ((e.pointerType !== 'mouse' || coarse) && !e.pressure) return; if (!e.clientX && !e.clientY) return; face.mouse((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)); });
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, (e) => { if (e.pointerType !== 'mouse') face.mouse(0, 0); });
addEventListener('resize', () => requestAnimationFrame(drawLines));
faceWrap.addEventListener('transitionend', () => { if (!openId) drawLines(); });

function loop() {
  const { intensity, phase, accent = 1 } = music.read();
  // sound on is an explicit opt-in, so the headbang runs even with reduced motion; it pauses while hovering a topic
  const fb = window.__forceBang; // test hook: { intensity, bpm }
  if (fb) face.loadBang();
  if (fb) face.setBang(true, fb.intensity, ((performance.now() / 1000) * fb.bpm / 60 + 0.5) % 1);
  else {
    // calm and groove blend over a couple of seconds; the heavy parts (marked in the section map) come in on the hit
    const target = music.on ? Math.min(intensity, openId ? 0.45 : 1) : 0, now = performance.now();
    const dt = Math.min(0.1, (now - (loop.t || now)) / 1000); loop.t = now;
    if (music.on && !loop.was) loop.lvl = 0; loop.was = music.on;
    loop.lvl = (loop.lvl || 0) + (target - (loop.lvl || 0)) * (1 - Math.exp(-dt / (target > (loop.lvl || 0) ? (target > 0.85 ? 0.3 : 2.2) : 0.5)));
    face.setBang(music.on && !hoverId, loop.lvl, phase, accent);
  }
  document.body.style.setProperty('--beat', music.on ? (Math.pow(1 - ((phase + 0.5) % 1), 3) * intensity).toFixed(3) : 0);
  $('#bar').style.width = `${(music.progress() * 100).toFixed(2)}%`;
  const eq = document.querySelectorAll('#pl-list [aria-current="true"] .eq b');
  eq.forEach((b, k) => b.style.setProperty('--h', music.on ? Math.abs(Math.sin(phase * Math.PI * 2 + k * 1.3)) * (0.3 + intensity * 0.7) : 0));
  requestAnimationFrame(loop);
}
loop();

extras = initExtras({ face, music, open, close, getLang: () => lang, content, links, sections, reduced });
renderStatic();
const deep = location.hash.slice(1); if (sections.some((s) => s.id === deep)) open(deep);
