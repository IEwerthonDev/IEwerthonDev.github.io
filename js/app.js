import { content, sections, links } from './content.js';
import { Head } from './head.js';
import { Music, loadYT } from './music.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileMQ = matchMedia('(max-width: 760px)');
const touch = matchMedia('(hover: none)').matches;
const SVGNS = 'http://www.w3.org/2000/svg';
const PHI = 1.618;

let lang = new URLSearchParams(location.search).get('lang') || store.get('lang') || (navigator.language?.startsWith('pt') ? 'pt' : 'en');
if (!content[lang]) lang = 'pt';
let openId = null, hoverId = null, geo = null;

const stage = $('#stage'), nodesEl = $('#nodes'), panel = $('#panel'), tree = $('#tree'), ring = $('#ring');
const head = new Head($('#head'), { reducedMotion: reduced });
head.loadModel('assets/model/head.glb').catch(() => {}); // keeps the placeholder if the model is missing
const music = new Music({ ytMount: $('#yt') });

// line icons for each notable, drawn for this site
const ICONS = {
  about: '<circle cx="12" cy="12" r="3.2"/><path d="M2 12c3-5 6.5-7 10-7s7 2 10 7c-3 5-6.5 7-10 7S5 17 2 12z"/>',
  experience: '<path d="M4 15h11l3-3h2v3l-2 2H4z"/><path d="M9 15V8h4l2 3"/><path d="M7 20h8"/>',
  stack: '<path d="M12 2l7 6-7 14L5 8z"/><path d="M5 8h14M12 2l-3 6 3 14 3-14z"/>',
  projects: '<path d="M14 4l6 6-3 3-6-6z"/><path d="M11 7L3 15l3 3 8-8"/><path d="M3 21h8"/>',
  backstage: '<path d="M4 4h12l4 4v12H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  contact: '<path d="M3 5h18v11H9l-5 4v-4H3z"/><path d="M7 10h.01M12 10h.01M17 10h.01"/>',
};

// ---------- text ----------
function t(path) { return path.split('.').reduce((o, k) => o?.[k], content[lang]); }
function renderStatic() {
  const c = content[lang];
  document.documentElement.lang = c.lang;
  document.title = `${c.name} · Software Engineer`;
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  const L = $('#lang'); L.textContent = c.ui.switchLang; L.setAttribute('aria-label', c.ui.switchLangLabel);
  $('#close').textContent = c.ui.close;
  $('#hint').textContent = touch ? c.ui.hintTouch : c.ui.hint;
  $('#next-label').textContent = c.ui.next;
  updateSoundUI(); renderNodes();
  if (openId) fillPanel(openId);
}

function renderNodes() {
  const c = content[lang];
  nodesEl.replaceChildren(...sections.map((s) => {
    const li = document.createElement('li'); li.dataset.id = s.id;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'node';
    b.innerHTML = `<span class="gem"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[s.id]}</svg></span><span class="txt"><span class="name">${esc(c.titles[s.id])}</span><span class="sub">${esc(c.subs[s.id])}</span></span>`;
    b.setAttribute('aria-controls', 'panel'); b.setAttribute('aria-expanded', String(openId === s.id));
    b.addEventListener('pointerenter', () => hover(s.id)); b.addEventListener('focus', () => hover(s.id));
    b.addEventListener('pointerleave', () => hover(null)); b.addEventListener('blur', () => hover(null));
    b.addEventListener('click', () => open(s.id, b));
    li.append(b); return li;
  }));
  layout();
}

// ---------- the tree: notables around the head, a golden spiral behind ----------
function layout() {
  const w = innerWidth, h = innerHeight, mob = mobileMQ.matches;
  const cx = w / 2, cy = mob ? h * 0.27 : h * 0.52;
  const R = mob ? Math.min(w * 0.3, h * 0.17) : Math.min(w, h) * 0.19;
  ring.style.cssText = `left:${cx - R}px;top:${cy - R}px;width:${2 * R}px;height:${2 * R}px`;
  tree.setAttribute('viewBox', `0 0 ${w} ${h}`); tree.replaceChildren();
  geo = { cx, cy, R, nodes: {} };

  const sp = document.createElementNS(SVGNS, 'path'); let d = '';
  for (let a = 0; a <= Math.PI * 6; a += 0.05) { const r = R * 0.16 * Math.pow(PHI, a / (Math.PI / 2)); d += `${a ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(1)},${(cy - Math.sin(a) * r).toFixed(1)}`; }
  sp.setAttribute('d', d); sp.setAttribute('class', 'spiral'); tree.append(sp);

  if (mob) {
    nodesEl.querySelectorAll('li').forEach((li) => { li.style.left = li.style.top = li.style.transform = ''; li.classList.remove('left'); });
    // two branches hang from the ring; each node connects to the one above it in its column
    requestAnimationFrame(() => {
      const lis = [...nodesEl.querySelectorAll('li')]; const prev = {};
      lis.forEach((li, i) => {
        const col = i % 2, g = li.querySelector('.gem').getBoundingClientRect();
        const from = prev[col] || { x: cx + (col ? 1 : -1) * R * 0.45, y: cy + R * 0.9, id: null };
        addPath(li.dataset.id, from.x, from.y, g.left + g.width / 2, g.top - 4, true, from.id);
        prev[col] = { x: g.left + g.width / 2, y: g.bottom + 4, id: li.dataset.id };
      });
    });
    return;
  }
  const rx = Math.min(w * 0.36, R * 2.6), ry = Math.min(h * 0.36, R * 1.85);
  sections.forEach((s, i) => {
    const a = s.angle * Math.PI / 180; const k = 0.86 + 0.07 * (i % 3);
    const x = cx + Math.cos(a) * rx * k, y = cy - Math.sin(a) * ry * k;
    const li = nodesEl.querySelector(`[data-id="${s.id}"]`);
    const left = Math.cos(a) < 0; li.classList.toggle('left', left);
    li.style.left = `${x}px`; li.style.top = `${y}px`;
    li.style.transform = left ? 'translate(calc(-100% + 29px), -50%)' : 'translate(-29px, -50%)';
    const sx = cx + Math.cos(a) * (R + 16), sy = cy - Math.sin(a) * (R + 16);
    addPath(s.id, sx, sy, x - Math.cos(a) * 34, y + Math.sin(a) * 34, false);
  });
}

function addPath(id, x1, y1, x2, y2, vertical, parent = null) {
  geo.parent = geo.parent || {}; geo.parent[id] = parent;
  const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / (L || 1), ny = (x2 - x1) / (L || 1);
  const qx = (x1 + x2) / 2 + nx * L * 0.16, qy = (y1 + y2) / 2 + ny * L * 0.16;
  const dPath = vertical ? `M${x1},${y1} C${x1},${(y1 + y2) / 2} ${x2},${(y1 + y2) / 2} ${x2},${y2}` : `M${x1},${y1} Q${qx},${qy} ${x2},${y2}`;
  const base = document.createElementNS(SVGNS, 'path'); base.setAttribute('d', dPath); base.setAttribute('class', 'path');
  const lit = document.createElementNS(SVGNS, 'path'); lit.setAttribute('d', dPath); lit.setAttribute('class', 'lit'); lit.dataset.id = id;
  tree.append(base, lit);
  const len = lit.getTotalLength(); lit.style.setProperty('--len', len);
  for (const f of [0.36, 0.68]) {
    const p = lit.getPointAtLength(len * f); const c = document.createElementNS(SVGNS, 'circle');
    c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 6); c.setAttribute('class', 'minor'); c.dataset.id = id; tree.append(c);
  }
  geo.nodes[id] = { x: x2, y: y2 };
}

function allocate(id) {
  const chain = new Set(); for (let n = id; n; n = geo?.parent?.[n]) chain.add(n); // the whole route from the ring
  tree.querySelectorAll('.lit, .minor').forEach((el) => el.classList.toggle('on', chain.has(el.dataset.id)));
  nodesEl.querySelectorAll('li').forEach((li) => li.classList.toggle('on', li.dataset.id === id));
}

// ---------- head behaviour ----------
function lookAtNode(id) {
  const n = geo?.nodes[id]; if (!n) return [0, 0];
  const dx = (n.x - geo.cx) / innerWidth, dy = (n.y - geo.cy) / innerHeight;
  // looking down hides the face (and the expression), so downward glances stay small
  return [Math.max(-40, Math.min(40, dx * 90)), Math.max(-9, Math.min(20, -dy * 60))];
}
function headFrame() {
  const x = (geo.cx / innerWidth) * 2 - 1, y = -((geo.cy / innerHeight) * 2 - 1);
  return [x, y - (geo.R * 0.18) / innerHeight * 2, (geo.R * 1.85) / innerHeight / 0.62];
}
function idlePose() { if (!geo) return; head.frame(...headFrame()); head.look(0, 0); head.setExpression('neutral'); allocate(null); }
function hover(id) {
  if (openId) return; hoverId = id;
  stage.dataset.state = id ? 'hover' : 'idle';
  if (!id) return idlePose();
  const s = sections.find((x) => x.id === id); head.look(...lookAtNode(id)); head.setExpression(s.expression); allocate(id);
}

// ---------- panel ----------
function open(id, fromBtn) {
  const s = sections.find((x) => x.id === id); openId = id; hoverId = null;
  const side = mobileMQ.matches ? 'right' : (Math.cos(s.angle * Math.PI / 180) >= 0 ? 'right' : 'left');
  panel.dataset.side = side; panel.hidden = false; fillPanel(id); panel.scrollTop = 0;
  stage.dataset.state = 'open'; allocate(id);
  nodesEl.querySelectorAll('.node').forEach((b) => b.setAttribute('aria-expanded', String(b.closest('li').dataset.id === id)));
  head.setExpression(s.expression);
  if (mobileMQ.matches) { head.frame(0, 0.79, 0.2); head.look(0, -24); }
  else { head.frame(side === 'right' ? -0.78 : 0.78, -0.05, 1.35); head.look(side === 'right' ? 38 : -38, -4); }
  requestAnimationFrame(() => {
    panel.classList.add('in');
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
  nodesEl.querySelectorAll('.node').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  nodesEl.querySelector(`[data-id="${id}"] .node`)?.focus({ preventScroll: true });
  history.replaceState(null, '', location.pathname + location.search);
}

const GEM_COLORS = ['#C9524A', '#5BA65B', '#5E7FD6', '#5E7FD6', '#E8E0D2', '#5BA65B', '#B48CF0'];
function fillPanel(id) {
  const c = content[lang]; $('#panel-title').textContent = c.titles[id]; $('#panel-sub').textContent = c.flavour[id];
  const body = $('#panel-body'); body.className = id;
  const ext = (u, label) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  const html = {
    about: () => `<p class="lead">${esc(c.about.lead)}</p>${c.about.body.map((p) => `<p>${esc(p)}</p>`).join('')}
      ${c.about.quotes.map((q) => `<blockquote class="flavour">“${esc(q.text)}”<cite>${esc(q.who)}, LinkedIn</cite></blockquote>`).join('')}`,
    experience: () => c.experience.map((j, i) => `<article class="item${i > 1 ? ' small' : ''}"><header><h3>${esc(j.org)}</h3><span class="base">${esc(j.role)}</span></header>
      <div class="body"><p class="req">${esc(c.reqLabel)}: ${esc(j.when)}</p><ul class="mods">${j.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div></article>`).join('')
      + `<p class="req">${esc(c.education)}</p>`,
    stack: () => `<dl class="gems">${c.stack.map((row, i) => `<div class="gemrow"><dt>${esc(c.stackLabels[i])}</dt><dd>${row.map((g) => `<span class="socket" style="--c:${GEM_COLORS[i]}">${esc(g)}</span>`).join('')}</dd></div>`).join('')}</dl><p class="flavour">${esc(c.stackNote)}</p>`,
    projects: () => c.projects.map((p) => `<article class="item"><header><h3>${esc(p.name)}</h3><span class="base">${esc(p.tech)}</span></header>
      <div class="body"><ul class="mods"><li>${esc(p.what)}</li></ul>
      <p class="links">${p.url ? ext(p.url, lang === 'pt' ? 'Ver ao vivo' : 'See it live') : ''}${p.repo ? ext(p.repo, lang === 'pt' ? 'Código' : 'Code') : ''}${p.private ? `<span class="private">${lang === 'pt' ? 'Repositório privado' : 'Private repository'}</span>` : ''}</p></div></article>`).join(''),
    backstage: () => `<ol class="journal">${c.backstage.map((b) => `<li><time>${esc(b.when)}</time><p>${esc(b.what)}</p>${b.imgs ? `<div class="shots">${b.imgs.map(([f, alt]) => `<a href="assets/backstage/${f}.webp" target="_blank" rel="noopener"><img src="assets/backstage/${f}.webp" alt="${esc(alt)}" loading="lazy"></a>`).join('')}</div>` : ''}</li>`).join('')}</ol>`,
    contact: () => `<p class="lead">${esc(c.contact.lead)}</p>
      <button class="whisper" type="button" id="whisper">${esc(c.whisper)}<small id="whisper-hint">${esc(c.whisperHint)}</small></button>
      <ul class="contact-links"><li><a href="mailto:${links.email}">${links.email}</a></li><li>${ext(links.linkedin, 'LinkedIn')}</li><li>${ext(links.github, 'GitHub')}</li>
      <li><a href="cv/${lang === 'pt' ? 'ewerthon-silva-cv-pt.pdf' : 'ewerthon-silva-cv-en.pdf'}" download>${esc(c.contact.cv)}</a></li></ul>`,
  };
  body.innerHTML = html[id]();
  $('#whisper')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(c.whisper); $('#whisper-hint').textContent = c.copied; } catch {}
    location.href = `mailto:${links.email}?subject=${encodeURIComponent('Portfolio')}&body=${encodeURIComponent(c.whisper)}`;
  });
}

// ---------- sound ----------
function updateSoundUI() {
  const c = content[lang], on = music.on, b = $('#sound');
  b.setAttribute('aria-pressed', String(on)); $('#sound-label').textContent = on ? c.ui.soundOff : c.ui.soundOn; b.title = $('#sound-label').textContent;
  document.body.classList.toggle('stage-on', on); head.setStage(on);
  $('#track-title').textContent = on ? music.playing?.title ?? '' : c.ui.soundOn;
  $('#track-artist').textContent = on ? music.playing?.artist ?? '' : '';
}
music.onchange = updateSoundUI;
$('#sound').addEventListener('click', () => (music.on ? music.stop() : music.play()));
$('#next').addEventListener('click', () => music.next());
(window.requestIdleCallback || setTimeout)(() => loadYT().catch(() => {}));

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
$('#lang').addEventListener('click', () => { lang = lang === 'pt' ? 'en' : 'pt'; store.set('lang', lang); renderStatic(); if (!openId) idlePose(); });
$('#close').addEventListener('click', close);
addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
stage.addEventListener('click', (e) => { if (openId && !panel.contains(e.target) && !e.target.closest('.nodes')) close(); });
addEventListener('pointermove', (e) => head.mouse((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)));
addEventListener('resize', () => { layout(); if (!openId) idlePose(); });
mobileMQ.addEventListener('change', () => { layout(); openId ? open(openId) : idlePose(); });

(function loop() {
  const { intensity, phase } = music.read();
  const canBang = music.on && !hoverId;
  head.setBang(canBang, Math.min(intensity, openId ? 0.35 : 1), phase);
  document.body.style.setProperty('--beat', music.on ? (Math.pow(1 - phase, 3) * intensity).toFixed(3) : 0);
  requestAnimationFrame(loop);
})();

renderStatic(); idlePose();
const deep = location.hash.slice(1); if (sections.some((s) => s.id === deep)) open(deep);
