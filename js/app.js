import { content, sections, links } from './content.js';
import { Head } from './head.js';
import { Music, loadYT } from './music.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileMQ = matchMedia('(max-width: 760px)');
const touch = matchMedia('(hover: none)').matches;

let lang = new URLSearchParams(location.search).get('lang') || store.get('lang') || (navigator.language?.startsWith('pt') ? 'pt' : 'en');
if (!content[lang]) lang = 'pt';
let openId = null, hoverId = null;

const stage = $('#stage'), orbit = $('#orbit'), panel = $('#panel');
const head = new Head($('#head'), { reducedMotion: reduced });
const music = new Music({ ytMount: $('#yt') });

// ---------- text ----------
function t(path) { return path.split('.').reduce((o, k) => o?.[k], content[lang]); }
function renderStatic() {
  const c = content[lang];
  document.documentElement.lang = c.lang;
  document.title = `${c.name} · ${c.role.split('·')[0].trim()}`;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  const L = $('#lang'); L.textContent = c.ui.switchLang; L.setAttribute('aria-label', c.ui.switchLangLabel);
  $('#close').textContent = c.ui.close;
  $('#hint').textContent = touch ? c.ui.hintTouch : c.ui.hint;
  $('#next-label').textContent = c.ui.next;
  updateSoundUI(); renderOrbit();
  if (openId) fillPanel(openId);
}

function renderOrbit() {
  const c = content[lang];
  orbit.replaceChildren(...sections.map((s) => {
    const li = document.createElement('li'); li.dataset.id = s.id;
    const b = document.createElement('button'); b.type = 'button';
    b.innerHTML = `<span class="name">${esc(c.titles[s.id])}</span><span class="sub">${esc(c.subs[s.id])}</span>`;
    b.setAttribute('aria-controls', 'panel'); b.setAttribute('aria-expanded', String(openId === s.id));
    b.addEventListener('pointerenter', () => hover(s.id)); b.addEventListener('focus', () => hover(s.id));
    b.addEventListener('pointerleave', () => hover(null)); b.addEventListener('blur', () => hover(null));
    b.addEventListener('click', () => open(s.id, b));
    li.append(b); return li;
  }));
  placeOrbit();
}

function placeOrbit() {
  if (mobileMQ.matches) { orbit.querySelectorAll('li').forEach((li) => { li.style.left = li.style.top = ''; li.classList.remove('left'); }); return; }
  const w = innerWidth, h = innerHeight, cx = w / 2, cy = h * 0.5;
  const rx = Math.min(w * 0.2, 380), ry = Math.min(h * 0.3, 300);
  orbit.querySelectorAll('li').forEach((li) => {
    const s = sections.find((x) => x.id === li.dataset.id); const a = s.angle * Math.PI / 180;
    const left = Math.cos(a) < 0; li.classList.toggle('left', left);
    li.style.left = `${cx + Math.cos(a) * rx + (left ? -40 : 40)}px`;
    li.style.top = `${cy - Math.sin(a) * ry}px`;
  });
}

// ---------- head behaviour ----------
function lookFor(id) { const s = sections.find((x) => x.id === id); const a = s.angle * Math.PI / 180; return [Math.cos(a) * 28, Math.sin(a) * 16]; }
function idlePose() {
  if (mobileMQ.matches) head.frame(0, 0.42, 0.62); else head.frame(0, -0.02, 1);
  head.look(0, mobileMQ.matches ? -4 : 0); head.setExpression('neutral');
}
function hover(id) {
  if (openId) return; hoverId = id;
  stage.dataset.state = id ? 'hover' : 'idle';
  if (!id) return idlePose();
  const s = sections.find((x) => x.id === id); head.look(...lookFor(id)); head.setExpression(s.expression);
}

// ---------- panel ----------
function open(id, fromBtn) {
  const s = sections.find((x) => x.id === id); openId = id; hoverId = null;
  const side = Math.cos(s.angle * Math.PI / 180) >= 0 ? 'right' : 'left';
  panel.dataset.side = side; panel.hidden = false; fillPanel(id);
  stage.dataset.state = 'open';
  orbit.querySelectorAll('button').forEach((b) => b.setAttribute('aria-expanded', String(b.closest('li').dataset.id === id)));
  head.setExpression(s.expression);
  if (mobileMQ.matches) { head.frame(0, 0.79, 0.2); head.look(0, -24); } // small head peeking over the sheet, reading it
  else { // head slides into the free 25%, partly cut by the screen edge, looking at the content
    head.frame(side === 'right' ? -0.78 : 0.78, -0.05, 1.35); head.look(side === 'right' ? 38 : -38, -4);
  }
  requestAnimationFrame(() => {
    panel.classList.add('in');
    // the title travels from where it sat around the head to the top of the panel
    const h2 = $('#panel-title');
    if (fromBtn && !reduced) {
      const a = fromBtn.querySelector('.name').getBoundingClientRect(), b = h2.getBoundingClientRect();
      h2.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.height / b.height})`, transformOrigin: 'left top' }, { transform: 'none', transformOrigin: 'left top' }], { duration: 650, easing: 'cubic-bezier(.2,.7,.1,1)' });
    }
    h2.focus({ preventScroll: true });
  });
  history.replaceState(null, '', `#${id}`);
}
function close() {
  if (!openId) return; const id = openId; openId = null;
  panel.classList.remove('in'); stage.dataset.state = 'idle'; idlePose();
  setTimeout(() => { if (!openId) panel.hidden = true; }, reduced ? 0 : 600);
  orbit.querySelectorAll('button').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  orbit.querySelector(`[data-id="${id}"] button`)?.focus({ preventScroll: true });
  history.replaceState(null, '', location.pathname + location.search);
}

function fillPanel(id) {
  const c = content[lang]; $('#panel-title').textContent = c.titles[id];
  const body = $('#panel-body'); body.className = id;
  const ext = (u, label) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  const html = {
    about: () => `<p class="lead">${esc(c.about.lead)}</p>${c.about.body.map((p) => `<p>${esc(p)}</p>`).join('')}
      <div class="quotes">${c.about.quotes.map((q) => `<figure class="quote"><blockquote>“${esc(q.text)}”</blockquote><figcaption>${esc(q.who)}, LinkedIn</figcaption></figure>`).join('')}</div>`,
    experience: () => c.experience.map((j) => `<article class="job"><h3>${esc(j.role)}</h3><span class="org">${esc(j.org)}</span><span class="when">${esc(j.when)}</span>
      <ul>${j.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></article>`).join('') + `<p class="job">${esc(c.education)}</p>`,
    stack: () => `<dl>${c.stack.map((row, i) => `<dt>${esc(c.stackLabels[i])}</dt><dd>${row.map(esc).join(', ')}</dd>`).join('')}</dl><p>${esc(c.stackNote)}</p>`,
    projects: () => c.projects.map((p) => `<article class="project"><h3>${esc(p.name)}</h3><p>${esc(p.what)}</p><p class="tech">${esc(p.tech)}</p>
      <p class="links">${p.url ? ext(p.url, lang === 'pt' ? 'Ver ao vivo' : 'See it live') : ''}${p.repo ? ext(p.repo, lang === 'pt' ? 'Código' : 'Code') : ''}${p.private ? `<span class="private">${lang === 'pt' ? 'Repositório privado' : 'Private repository'}</span>` : ''}</p></article>`).join(''),
    backstage: () => `<ol class="timeline">${c.backstage.map((b) => `<li><time>${esc(b.when)}</time><div><p>${esc(b.what)}</p>${b.imgs ? `<div class="shots">${b.imgs.map(([f, alt]) => `<a href="assets/backstage/${f}.webp" target="_blank" rel="noopener"><img src="assets/backstage/${f}.webp" alt="${esc(alt)}" loading="lazy"></a>`).join('')}</div>` : ''}</div></li>`).join('')}</ol>`,
    contact: () => `<p class="lead">${esc(c.contact.lead)}</p><a class="big" href="mailto:${links.email}">${links.email}</a>
      <ul><li>${ext(links.linkedin, 'LinkedIn')}</li><li>${ext(links.github, 'GitHub')}</li><li><a href="cv/${lang === 'pt' ? 'ewerthon-silva-cv-pt.pdf' : 'ewerthon-silva-cv-en.pdf'}" download>${esc(c.contact.cv)}</a></li></ul>`,
  };
  body.innerHTML = html[id]();
}

// ---------- sound ----------
function updateSoundUI() {
  const c = content[lang], on = music.on, b = $('#sound');
  b.setAttribute('aria-pressed', String(on)); $('#sound-label').textContent = on ? c.ui.soundOff : c.ui.soundOn; b.title = $('#sound-label').textContent;
  document.body.classList.toggle('stage-on', on); head.setStage(on);
  document.querySelector('meta[name="theme-color"]').content = on ? '#121C26' : '#DCE1E5';
  $('#track-title').textContent = on ? music.playing.title : c.ui.soundOn;
  $('#track-artist').textContent = on ? music.playing.artist : '';
}
music.onchange = updateSoundUI;
// load the YouTube API early so the first click starts playback within the user gesture
(window.requestIdleCallback || setTimeout)(() => loadYT().catch(() => {}));

// ?mapear: helper to write a song's section map while listening (C calm, G groove, H heavy, T tap tempo, E copy)
if (new URLSearchParams(location.search).has('mapear')) {
  const marks = [], taps = []; const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;left:1rem;bottom:1rem;z-index:99;max-width:44ch;background:#000c;color:#fff;padding:.6rem;font:12px/1.4 monospace;white-space:pre-wrap';
  document.body.append(box);
  const show = () => { const bpm = taps.length > 3 ? Math.round(60 / ((taps.at(-1) - taps[0]) / (taps.length - 1))) : '?'; box.textContent = `${music.playing?.artist ?? ''} - ${music.playing?.title ?? ''}\nbpm≈${bpm}\nsections: ${JSON.stringify(marks)}\nC calm · G groove · H heavy · T beat · E copy`; return bpm; };
  addEventListener('keydown', (e) => {
    const t = Math.round((music.track?.time ?? 0) * 10) / 10; const k = e.key.toLowerCase();
    if (k === 'c') marks.push([t, 0.2]); if (k === 'g') marks.push([t, 0.5]); if (k === 'h') marks.push([t, 0.95]);
    if (k === 't') taps.push(performance.now() / 1000);
    const bpm = show();
    if (k === 'e') navigator.clipboard?.writeText(JSON.stringify({ youtube: music.playing?.youtube, bpm, sections: marks }));
  });
  setInterval(show, 1000);
}
$('#sound').addEventListener('click', () => (music.on ? music.stop() : music.play()));
$('#next').addEventListener('click', () => music.next());

// ---------- wiring ----------
$('#lang').addEventListener('click', () => { lang = lang === 'pt' ? 'en' : 'pt'; store.set('lang', lang); renderStatic(); });
$('#close').addEventListener('click', close);
addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
stage.addEventListener('click', (e) => { if (openId && !panel.contains(e.target) && !e.target.closest('.orbit')) close(); });
addEventListener('pointermove', (e) => {
  head.mouse((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1));
  document.body.style.setProperty('--spot-x', `${(e.clientX / innerWidth) * 100}%`);
});
addEventListener('resize', () => { placeOrbit(); if (!openId) idlePose(); });
mobileMQ.addEventListener('change', () => { placeOrbit(); openId ? open(openId) : idlePose(); });

// every frame: music → head
(function loop() {
  const { intensity, phase } = music.read();
  const canBang = music.on && !hoverId;
  const cap = openId ? 0.35 : 1; // while reading, just nod along
  head.setBang(canBang, Math.min(intensity, cap), phase);
  document.body.style.setProperty('--beat', music.on ? (Math.pow(1 - phase, 3) * intensity).toFixed(3) : 0);
  requestAnimationFrame(loop);
})();

renderStatic(); idlePose();
const deep = location.hash.slice(1); if (sections.some((s) => s.id === deep)) open(deep);
