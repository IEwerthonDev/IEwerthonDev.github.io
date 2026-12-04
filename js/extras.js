// Extras: recruiter card, SpiralOut OS terminal, the Lateralus spiral, orb drops, UI sounds and a few more reactions.
// Everything reads from content.js, so it stays true when the content changes.

const T = {
  pt: {
    recruiter: 'Modo recrutador', recruiterTitle: 'Em 30 segundos', years: '6 anos em produção', open: 'Disponível',
    stack: 'Stack principal', cv: 'Baixar currículo (PDF)', mail: 'Mandar e-mail', closeR: 'Fechar',
    termTitle: 'SpiralOut OS', termHint: 'digite help e Enter. Esc fecha.',
    help: [
      'help               esta lista', 'whoami             quem é o dono da cabeça', 'ls                 seções do site',
      'open <seção>       abre uma seção (ex.: open projects)', 'projects           os itens únicos', 'contact            como falar comigo',
      'cv                 baixa o currículo', 'play [banda]       liga o som (ex.: play tool)', 'next | stop        próxima música / parar',
      'sudo headbang      ...', 'lateralus          ?', 'clear | exit',
    ],
    notFound: (c) => `comando não encontrado: ${c}. tente help`, vimTrap: 'você entrou no vim. boa sorte. (dica: :q)', vimOut: 'saiu do vim. respeito.',
    noBand: (b) => `nenhuma música de ${b} no setlist`, playing: (t) => `tocando: ${t}`, sudo: 'senha? brincadeira. bate-cabeça liberado.',
    zz: 'zZ', fib: '1 · 1 · 2 · 3 · 5 · 8 · 13',
  },
  en: {
    recruiter: 'Recruiter mode', recruiterTitle: 'In 30 seconds', years: '6 years in production', open: 'Available',
    stack: 'Main stack', cv: 'Download résumé (PDF)', mail: 'Send an email', closeR: 'Close',
    termTitle: 'SpiralOut OS', termHint: 'type help and Enter. Esc closes.',
    help: [
      'help               this list', 'whoami             whose head this is', 'ls                 site sections',
      'open <section>     opens a section (e.g. open projects)', 'projects           the unique items', 'contact            how to reach me',
      'cv                 downloads the résumé', 'play [band]        turns the sound on (e.g. play tool)', 'next | stop        next song / stop',
      'sudo headbang      ...', 'lateralus          ?', 'clear | exit',
    ],
    notFound: (c) => `command not found: ${c}. try help`, vimTrap: 'you are in vim now. good luck. (hint: :q)', vimOut: 'you escaped vim. respect.',
    noBand: (b) => `no ${b} songs in the setlist`, playing: (t) => `playing: ${t}`, sudo: 'password? kidding. headbang unlocked.',
    zz: 'zZ', fib: '1 · 1 · 2 · 3 · 5 · 8 · 13',
  },
};

export function initExtras({ face, music, open, close, getLang, content, links, sections, reduced }) {
  const $ = (s) => document.querySelector(s);
  const L = () => T[getLang()] || T.en;
  const C = () => content[getLang()];
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  // ---------------- UI sounds (only once the visitor turned the sound on) ----------------
  let ac;
  const sfx = (kind) => {
    if (!music.on || reduced) return;
    try {
      ac ||= new AudioContext(); const t = ac.currentTime, g = ac.createGain(); g.connect(ac.destination);
      if (kind === 'hover') {   // a muted, palm-muted pluck
        const o = ac.createOscillator(), f = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 82.4; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(160, t + 0.12);
        o.connect(f).connect(g); g.gain.setValueAtTime(0.035, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); o.start(t); o.stop(t + 0.18);
      } else {                  // a filtered noise whoosh, up when opening, down when closing
        const n = ac.createBufferSource(), buf = ac.createBuffer(1, ac.sampleRate * 0.45, ac.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; const up = kind === 'open';
        f.frequency.setValueAtTime(up ? 300 : 2400, t); f.frequency.exponentialRampToValueAtTime(up ? 2400 : 300, t + 0.4);
        n.buffer = buf; n.connect(f).connect(g); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42); n.start(t);
      }
    } catch { /* audio not available */ }
  };
  document.addEventListener('pointerenter', (e) => { if (e.target.closest?.('.menu .item')) sfx('hover'); }, true);

  // ---------------- toast ----------------
  const toast = document.createElement('div'); toast.className = 'toast'; toast.setAttribute('role', 'status'); document.body.append(toast);
  let toastT; const say = (msg, ms = 2600) => { toast.textContent = msg; toast.classList.add('in'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('in'), ms); };

  // ---------------- Lateralus: a golden spiral grows behind him ----------------
  const spiralC = document.createElement('canvas'); spiralC.className = 'spiral'; spiralC.setAttribute('aria-hidden', 'true'); $('.stage')?.prepend(spiralC);
  let spiralOn = false;
  function lateralus() {
    if (spiralOn) return; spiralOn = true; say(L().fib, 4000);
    const prev = face.want; face.setExpression('closed', 'aura');
    const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight; spiralC.width = W * dpr; spiralC.height = H * dpr;
    const g = spiralC.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const fr = $('#face').getBoundingClientRect(), cx = fr.left + fr.width * 0.5, cy = fr.top + fr.height * 0.42;
    // fibonacci squares and quarter arcs, built outwards from the head
    const fib = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55], unit = Math.max(W, H) / 150;
    const steps = []; let x = 0, y = 0, dir = 0;
    for (let i = 0; i < fib.length; i++) {
      const s = fib[i] * unit; let ax, ay, a0;
      if (dir === 0) { ax = x; ay = y + s; a0 = -Math.PI / 2; } else if (dir === 1) { ax = x - s; ay = y; a0 = 0; } else if (dir === 2) { ax = x; ay = y - s; a0 = Math.PI / 2; } else { ax = x + s; ay = y; a0 = Math.PI; }
      steps.push({ ax, ay, s, a0 });
      x = ax + s * Math.cos(a0 + Math.PI / 2); y = ay + s * Math.sin(a0 + Math.PI / 2); dir = (dir + 1) % 4;
    }
    const t0 = performance.now(), dur = reduced ? 1 : 3200, hold = 2600;
    const frame = (now) => {
      const k = Math.min(1, (now - t0) / dur), fade = Math.max(0, 1 - (now - t0 - dur - hold) / 900);
      g.clearRect(0, 0, W, H); g.save(); g.translate(cx, cy); g.rotate((now - t0) / 9000);
      g.lineCap = 'round'; const shown = k * steps.length;
      steps.forEach((st, i) => {
        const p = Math.max(0, Math.min(1, shown - i)); if (!p) return;
        g.strokeStyle = `rgba(205,180,255,${0.85 * fade})`; g.lineWidth = 2 + i * 0.35; g.shadowColor = 'rgba(167,127,240,.9)'; g.shadowBlur = 14;
        g.beginPath(); g.arc(st.ax, st.ay, st.s, st.a0, st.a0 + (Math.PI / 2) * p); g.stroke();
      });
      g.restore();
      if (fade > 0) requestAnimationFrame(frame); else { g.clearRect(0, 0, W, H); spiralOn = false; face.setExpression(prev === 'closed' ? 'neutral' : prev); }
    };
    requestAnimationFrame(frame);
  }

  // ---------------- orb drops: click him a few times ----------------
  const ORBS = [['Chaos Orb', '#C9A43A'], ['Divine Orb', '#F2E6C9'], ['Exalted Orb', '#E8C873'], ['Mirror of Kalandra', '#9FE3F5'], ['Orb of Alchemy', '#E0B24A']];
  let clicks = [];
  $('#face')?.addEventListener('click', (e) => {
    const now = performance.now(); clicks = clicks.filter((t) => now - t < 1500); clicks.push(now);
    if (clicks.length >= 4) { clicks = []; dropOrbs(e.clientX, e.clientY); }
  });
  function dropOrbs(x0, y0) {
    face.react('excited');
    const n = reduced ? 1 : 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const rare = Math.random() < 0.04, [name, col] = rare ? ORBS[3] : ORBS[[0, 0, 0, 1, 2, 4][Math.floor(Math.random() * 6)]];
      const el = document.createElement('div'); el.className = 'orb'; el.innerHTML = `<i style="--c:${col}"></i><span style="color:${col}">${name}</span>`; document.body.append(el);
      let x = x0, y = y0, vx = (Math.random() - 0.5) * 9, vy = -7 - Math.random() * 5, life = 0; const floor = innerHeight - 90 - Math.random() * 60;
      const step = () => {
        life++; vy += 0.45; x += vx; y += vy; if (y > floor) { y = floor; vy *= -0.42; vx *= 0.7; if (Math.abs(vy) < 1) vy = 0; }
        el.style.transform = `translate(${x}px, ${y}px)`; el.style.opacity = life > 180 ? String(Math.max(0, 1 - (life - 180) / 40)) : '1';
        if (life < 220) requestAnimationFrame(step); else el.remove();
      };
      requestAnimationFrame(step);
    }
  }

  // ---------------- idle: he dozes off; fast mouse: he gets dizzy; late night: sleepy eyes ----------------
  let lastMove = performance.now(), asleep = false, speedAcc = 0, lastP = null;
  const zz = document.createElement('div'); zz.className = 'zz'; zz.setAttribute('aria-hidden', 'true'); zz.textContent = L().zz; $('.stage')?.append(zz);
  const wake = () => { lastMove = performance.now(); if (asleep) { asleep = false; zz.classList.remove('in'); face.setExpression('neutral'); } };
  addEventListener('pointermove', (e) => {
    wake();
    if (lastP) { const v = Math.hypot(e.clientX - lastP.x, e.clientY - lastP.y) / Math.max(1, e.timeStamp - lastP.t); speedAcc = speedAcc * 0.9 + v * 0.1; if (speedAcc > 4.5 && !dizzy) getDizzy(); }
    lastP = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  }, { passive: true });
  addEventListener('keydown', wake); addEventListener('scroll', wake, true);
  let dizzy = false;
  function getDizzy() { if (face.want !== 'neutral' || music.on) return; dizzy = true; face.setExpression('skeptical', 'focus'); setTimeout(() => { face.setExpression('neutral'); dizzy = false; speedAcc = 0; }, 1400); }
  setInterval(() => {
    const idle = performance.now() - lastMove;
    if (!asleep && idle > 25000 && !music.on && face.want === 'neutral' && !document.querySelector('.stage[data-state="open"]')) {
      asleep = true; face.setExpression('closed'); const fr = $('#face').getBoundingClientRect(); zz.style.left = `${fr.left + fr.width * 0.68}px`; zz.style.top = `${fr.top + fr.height * 0.2}px`; zz.classList.add('in');
    }
  }, 1000);
  const hour = new Date().getHours();
  if (hour >= 0 && hour < 5) face.setExpression?.('half');      // up too late, like the visitor

  // ---------------- recruiter mode ----------------
  const tools = $('.tools'); const rb = document.createElement('button'); rb.className = 'tool'; rb.type = 'button'; rb.id = 'recruiter'; tools?.prepend(rb);
  const dlg = document.createElement('dialog'); dlg.className = 'rcard'; document.body.append(dlg);
  const renderR = () => {
    const c = C(), l = L(), lang = getLang();
    rb.innerHTML = getLang() === 'pt' ? '<span class="long">Modo recrutador</span><span class="short">Recrutador</span>' : '<span class="long">Recruiter mode</span><span class="short">Recruiter</span>';
    dlg.innerHTML = `<form method="dialog"><button class="rclose" aria-label="${esc(l.closeR)}">×</button></form>
      <p class="rkicker">${esc(l.recruiterTitle)}</p>
      <h2>${esc(c.name)}</h2><p class="rrole">${esc(c.role)} · ${esc(l.years)}</p>
      <p>${esc(c.contact.lead)}</p>
      <h3>${esc(l.stack)}</h3><p class="rstack">${c.stack.flat().slice(0, 10).map(esc).join(' · ')}</p>
      <h3>${esc(c.titles.projects)}</h3><ul>${c.projects.slice(0, 3).map((p) => `<li><b>${esc(p.name)}</b>: ${esc(p.what)}</li>`).join('')}</ul>
      <p class="ractions"><a href="cv/ewerthon-silva-cv-${lang}.pdf" download>${esc(l.cv)}</a><a href="mailto:${esc(links.email)}">${esc(l.mail)}</a><a href="${esc(links.linkedin)}" target="_blank" rel="noopener">LinkedIn</a><a href="${esc(links.github)}" target="_blank" rel="noopener">GitHub</a></p>`;
  };
  rb.addEventListener('click', () => { renderR(); dlg.showModal(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  // ---------------- SpiralOut OS terminal (~, or tap the nick) ----------------
  const term = document.createElement('dialog'); term.className = 'term';
  term.innerHTML = `<div class="tbar"><span></span><form method="dialog"><button aria-label="Fechar">×</button></form></div><div class="tout" aria-live="polite"></div><label class="tline"><span>spiralout@portfolio:~$</span><input autocomplete="off" spellcheck="false" aria-label="Terminal"></label>`;
  document.body.append(term);
  const out = term.querySelector('.tout'), inp = term.querySelector('input'); let hist = [], hi = 0, vim = false;
  const print = (txt, cls = '') => { const p = document.createElement('pre'); if (cls) p.className = cls; p.textContent = txt; out.append(p); out.scrollTop = out.scrollHeight; };
  const openTerm = () => { term.querySelector('.tbar span').textContent = L().termTitle; if (!out.childElementCount) print(`${L().termTitle} 1.0 · ${L().termHint}`, 'dim'); term.showModal(); inp.focus(); };
  const ids = () => sections.map((s) => s.id);
  const cmds = {
    help: () => print(L().help.join('\n')),
    whoami: () => { const c = C(); print(`${c.name} (SpiralOut)\n${c.role}\n${c.flavour.about}`); },
    ls: () => print(ids().map((id) => `${id.padEnd(12)} ${C().subs[id]}`).join('\n')),
    open: (a) => { if (!ids().includes(a)) return print(`ls → ${ids().join(', ')}`); term.close(); open(a); },
    projects: () => print(C().projects.map((p) => `◆ ${p.name} · ${p.base}\n  ${p.tech}`).join('\n')),
    contact: () => print(`${links.email}\n${links.linkedin}\n${links.github}`),
    cv: () => { const a = document.createElement('a'); a.href = `cv/ewerthon-silva-cv-${getLang()}.pdf`; a.download = ''; a.click(); },
    play: (a) => {
      face.loadBang?.();
      if (!a) { music.play(); return print(L().playing(music.current?.title || '')); }
      const i = music.tracks.findIndex((t) => t.artist.toLowerCase().includes(a.toLowerCase()));
      if (i < 0) return print(L().noBand(a)); music.play(i); print(L().playing(`${music.tracks[i].title} · ${music.tracks[i].artist}`));
    },
    next: () => music.next(), stop: () => music.stop(),
    sudo: (a) => { if (a === 'headbang' || a === 'bate-cabeca' || a === 'bate-cabeça') { print(L().sudo); face.loadBang?.(); window.__forceBang = { intensity: 0.95, bpm: 120 }; setTimeout(() => { window.__forceBang = null; }, 6000); } else print('sudo: ' + a); },
    lateralus: () => { term.close(); lateralus(); },
    clear: () => { out.innerHTML = ''; }, exit: () => term.close(),
    vim: () => { vim = true; print(L().vimTrap, 'warn'); }, vi: () => cmds.vim(), nano: () => print('nano? aqui é vim.'),
    neofetch: () => { const c = C(); print(`   ◢◤   ${c.name}\n  ◢◤◢◤  os: SpiralOut OS\n ◢◤◢◤◢◤ shell: php, go\n  ◥◣◥◣  music: ${music.on ? (music.playing?.artist || '') : 'off'}\n   ◥◣   stack: ${c.stack[0].join(', ')}`); },
  };
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const line = inp.value.trim(); inp.value = ''; if (!line) return; print(`$ ${line}`, 'cmd'); hist.push(line); hi = hist.length;
      if (vim) { if (/^:(q|q!|wq|x)$/.test(line)) { vim = false; print(L().vimOut); } else print('~'); return; }
      const [c, ...rest] = line.split(/\s+/); const fn = cmds[c.toLowerCase()]; fn ? fn(rest.join(' ')) : print(L().notFound(c), 'warn');
    } else if (e.key === 'ArrowUp') { hi = Math.max(0, hi - 1); inp.value = hist[hi] || ''; e.preventDefault(); }
    else if (e.key === 'ArrowDown') { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ''; e.preventDefault(); }
    else if (e.key === 'Tab') { e.preventDefault(); const m = Object.keys(cmds).filter((k) => k.startsWith(inp.value)); if (m.length === 1) inp.value = m[0] + ' '; else if (m.length) print(m.join('  '), 'dim'); }
  });
  document.querySelector('.nick')?.addEventListener('click', openTerm);

  // ---------------- keyboard: ~ opens the terminal, "lateralus" or the Konami code spins the spiral ----------------
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let typed = '', kon = [];
  addEventListener('keydown', (e) => {
    const inField = e.target.closest?.('input, textarea, [contenteditable]'); if (inField || term.open || dlg.open) return;
    if (e.key === '~' || e.key === '`' || e.key === "'") { e.preventDefault(); openTerm(); return; }
    typed = (typed + (e.key.length === 1 ? e.key.toLowerCase() : '')).slice(-12); if (typed.endsWith('lateralus')) { typed = ''; lateralus(); }
    kon = [...kon, e.key].slice(-10); if (kon.join() === KONAMI.join()) { kon = []; lateralus(); }
  });

  renderR();
  return { sfx, rerender: () => { renderR(); zz.textContent = L().zz; } };
}
