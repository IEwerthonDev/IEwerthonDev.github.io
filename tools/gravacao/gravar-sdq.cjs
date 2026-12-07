// node tools/gravacao/gravar-sdq.cjs <pasta-saida>
// Grava as tomadas da prévia do Systems Grimoire contra o site no ar, sem login, e escreve marcas.json.
// Produção não tem o hook de e2e: tudo é dirigido pela interface; só o rascunho da missão e a corrida do Ultimato
// entram pelo localStorage, do mesmo jeito que o jogo guarda (sdq-draft e sdq-rogue-run).
// Depois: sh tools/gravacao/montar-sdq.sh <pasta-saida>
// SO=b,c regrava só essas tomadas e reaproveita as outras (e as marcas) que já estão na pasta.
const path = require('node:path');
const fs = require('node:fs');
const load = (m) => { try { return require(m); } catch { return require(path.join(process.env.PW_DIR || '/opt/npm-tools/node_modules', m)); } };
const { chromium } = load('playwright');

const URL = process.env.SDQ_URL || 'https://systems-grimoire.vercel.app';
const OUT = path.resolve(process.argv[2] || 'gravacao-sdq');
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const VIEW = { width: 1440, height: 900 };
const SEED = Number(process.env.SDQ_SEED || 123);

// F1 com o App Server em 3 réplicas: o contrato fica em 5 de 8 e a simulação acusa o gargalo.
function rascunho() {
  const pos = { client: [60, 260], lb: [300, 260], app: [540, 260], cache: [800, 140], db: [800, 380] };
  const nodes = [
    { id: 'client', type: 'client_web', label: 'Web', replicas: 1 },
    { id: 'lb', type: 'load_balancer', label: 'Load Balancer', replicas: 2 },
    { id: 'app', type: 'app_server', label: 'App Server', replicas: 3 },
    { id: 'cache', type: 'cache_redis', label: 'Cache', replicas: 2, config: { kind: 'cache', hitRate: 85.6, eviction: 'lru', maxMemoryGb: 8, ttlSeconds: 3600 } },
    { id: 'db', type: 'sql_db', label: 'SQL', replicas: 1, config: { kind: 'sql_db', shardCount: 2, partitioningStrategy: 'hash', keySkew: 0, accessPattern: 'read_write', topologyRole: 'primary', replicationFactor: 3, consistency: 'strong' } },
  ].map((n) => ({ ...n, position: { x: pos[n.id][0], y: pos[n.id][1] } }));
  const e = (f, t) => ({ id: `${f}-${t}`, from: f, to: t, direction: 'forward' });
  return {
    v: 1, sessionId: `gravacao-${Date.now()}`, problemId: 'url-shortener', mode: 'study', phase: 'canvas',
    requirements: {
      functional: ['Criar um link curto a partir de um endereço longo', 'Redirecionar o código curto para o endereço original', 'Validade opcional do link'],
      nonFunctional: ['100 milhões de links novos por dia (~1.160 escritas/s)', '10 leituras por escrita (~11.600 leituras/s)', 'Redirecionamento com p99 ≤ 80 ms', 'Disponibilidade ≥ 99,9 %', 'Código com no máximo 7 caracteres'],
    },
    graph: { nodes, edges: [e('client', 'lb'), e('lb', 'app'), e('app', 'cache'), e('app', 'db')], simulation: { running: false, speed: 1, traffic: 1, readRatio: 91, rps: 12800, readRps: 11648, writeRps: 1152, growthFactor: 1 } },
    elapsedMs: 240000, savedAt: Date.now(),
  };
}

async function deslizar(page, x0, x1, y, passos = 18, pausa = 45) {
  await page.mouse.move(x0, y, { steps: 6 });
  await page.mouse.down();
  for (let i = 1; i <= passos; i++) { await page.mouse.move(x0 + ((x1 - x0) * i) / passos, y); await page.waitForTimeout(pausa); }
  await page.mouse.up();
}

async function clicar(page, sel, espera = 350) {
  const el = page.locator(sel).first();
  await el.scrollIntoViewIfNeeded();
  const box = await el.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 10 });
  await page.waitForTimeout(espera);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

async function esperarTexto(page, sel, re, ms = 60000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const t = await page.locator(sel).first().textContent().catch(() => '');
    if (re.test(t || '')) return t;
    await page.waitForTimeout(120);
  }
  throw new Error(`timeout esperando ${re} em ${sel}`);
}

const SO = process.env.SO ? process.env.SO.split(',') : null;
const ANTES = (() => { try { return JSON.parse(fs.readFileSync(path.join(OUT, 'marcas.json'), 'utf8')); } catch { return {}; } })();

async function tomada(browser, nome, preparo, roteiro) {
  if (SO && !SO.includes(nome) && ANTES[nome]) return ANTES[nome];
  const dir = path.join(OUT, nome);
  fs.rmSync(dir, { recursive: true, force: true });
  const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1, locale: 'pt-BR', recordVideo: { dir, size: VIEW } });
  if (preparo) await ctx.addInitScript(preparo.fn, preparo.arg);
  const page = await ctx.newPage();
  const t0 = Date.now();
  const marcas = {};
  const marca = (k) => { marcas[k] = (Date.now() - t0) / 1000; };
  await roteiro(page, marca);
  await ctx.close();
  const webm = fs.readdirSync(dir).find((f) => f.endsWith('.webm'));
  fs.renameSync(path.join(dir, webm), path.join(OUT, `${nome}.webm`));
  fs.rmSync(dir, { recursive: true, force: true });
  return marcas;
}

// Joga as rodadas 1 e 2 do Ultimato (semente fixa, acelerado, sem gravar) e devolve a corrida parada na Encruzilhada.
async function corridaAteEncruzilhada(browser) {
  const ctx = await browser.newContext({ viewport: VIEW, locale: 'pt-BR' });
  await ctx.addInitScript(() => { localStorage.setItem('sdq-intro-seen', '1'); localStorage.setItem('sdq-ultimato-intro-count', '9'); });
  const page = await ctx.newPage();
  await page.goto(`${URL}/play?ultimato=${SEED}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid=rogue-start-wave]');
  for (let onda = 1; onda <= 2; onda++) {
    await page.click('[data-testid=rogue-start-wave]');
    await page.waitForTimeout(400);
    if (/Acelerar/.test(await page.textContent('[data-testid=rogue-start-wave]'))) await page.click('[data-testid=rogue-start-wave]');
    if (onda === 1) await esperarTexto(page, '[data-testid=rogue-start-wave]', /Iniciar/, 120000);
    else await page.waitForSelector('[data-testid=rogue-crossroads-choose]', { timeout: 120000 });
    await page.waitForTimeout(800);
  }
  const run = await page.evaluate(() => localStorage.getItem('sdq-rogue-run'));
  await ctx.close();
  return run;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME });
  const semIntro = { fn: () => { localStorage.setItem('sdq-intro-seen', '1'); } };

  // A: landing → Quadro (Missões e Ultimato) → passo único da F1.
  const a = await tomada(browser, 'a', null, async (page, marca) => {
    await page.goto(`${URL}/`, { waitUntil: 'networkidle' });
    await page.mouse.move(900, 700);
    await page.waitForTimeout(600);
    marca('inicio');
    await page.waitForTimeout(300);
    const r = await page.locator('[data-testid=landing-traffic] input[type=range], input[type=range]').first();
    const box = await r.boundingBox();
    const v = await r.evaluate((el) => (el.value - el.min) / (el.max - el.min));
    await deslizar(page, box.x + box.width * v, box.x + box.width * 0.95, box.y + box.height / 2, 18, 40);
    await page.waitForTimeout(600);
    await clicar(page, '[data-testid=landing-play-guest]');
    marca('jogar');
    await page.waitForSelector('[data-testid=library-ultimatum]');
    await page.waitForTimeout(400);
    marca('quadro');
    await page.mouse.move(420, 400, { steps: 12 });
    await page.waitForTimeout(500);
    await page.mouse.move(1010, 400, { steps: 14 });
    await page.waitForTimeout(600);
    await clicar(page, '[data-testid=problem-study-url-shortener]', 350);
    marca('f1');
    await page.waitForSelector('[data-testid=briefing-start]');
    await page.waitForTimeout(400);
    marca('passo');
    await page.waitForTimeout(500);
    await clicar(page, '[data-testid=briefing-start]', 200);
    await page.waitForSelector('[data-testid=estimate-input-writes]');
    await page.waitForTimeout(250);
    await clicar(page, '[data-testid=estimate-input-writes]', 100);
    await page.keyboard.type('1.160', { delay: 80 });
    await clicar(page, '[data-testid=estimate-check-writes]', 150);
    await page.waitForTimeout(900);
    marca('fim');
  });

  // B: canvas com "Seu contrato" ao vivo → gargalo vermelho → conserto → resultado "Prometido × entregue".
  const preparoB = {
    fn: (d) => {
      if (sessionStorage.getItem('gravacao')) return;
      sessionStorage.setItem('gravacao', '1');
      localStorage.setItem('sdq-intro-seen', '1');
      localStorage.setItem('sdq-draft', JSON.stringify(d));
    },
    arg: rascunho(),
  };
  const b = await tomada(browser, 'b', preparoB, async (page, marca) => {
    await page.goto(`${URL}/play`, { waitUntil: 'networkidle' });
    await page.click('[data-testid=resume-draft]');
    await page.waitForSelector('[data-testid=canvas-left-mission]');
    await page.waitForTimeout(1000);
    await page.click('[data-testid=canvas-left-mission]');
    if (!(await page.getByTestId('contract-goals').isVisible())) await page.click('[data-testid=mission-tab-goals]');
    await page.click('[data-testid=canvas-fit]');
    await page.mouse.move(700, 760);
    await page.waitForTimeout(700);
    marca('inicio');
    await page.waitForTimeout(500);
    await clicar(page, '[data-testid=sim-start]', 250);
    await page.waitForTimeout(2800);
    await clicar(page, '.sdq-node[data-node-id=app]', 250);
    await page.waitForTimeout(400);
    for (let i = 0; i < 5; i++) { await clicar(page, '[data-testid=component-replicas-plus]', 60); await page.waitForTimeout(140); }
    await esperarTexto(page, '[data-testid=contract-count]', /8 de 8/, 10000);
    await page.mouse.move(700, 800, { steps: 10 });
    await page.waitForTimeout(1800);
    marca('consertado');
    await clicar(page, '[data-testid=submit-button]', 200);
    await page.waitForSelector('[data-testid=result-tab-requirements]', { timeout: 90000 });
    await page.waitForTimeout(500);
    marca('resultado');
    await clicar(page, '[data-testid=result-tab-requirements]', 250);
    await page.waitForSelector('[data-testid=result-contract]');
    await page.locator('[data-testid=result-contract]').evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    await page.waitForTimeout(2300);
    marca('fim');
  });

  // C: Ultimato: Encruzilhada por cima do canvas → carta pega → onda ao vivo (Acelerar ↔ Velocidade normal) → gargalo resolvido.
  const run = !SO || SO.includes('c') ? await corridaAteEncruzilhada(browser) : null;
  const preparoC = {
    fn: (r) => {
      if (sessionStorage.getItem('gravacao')) return;
      sessionStorage.setItem('gravacao', '1');
      localStorage.setItem('sdq-intro-seen', '1');
      localStorage.setItem('sdq-ultimato-intro-count', '9');
      localStorage.setItem('sdq-rogue-run', r);
    },
    arg: run,
  };
  const c = await tomada(browser, 'c', preparoC, async (page, marca) => {
    await page.goto(`${URL}/play?ultimato=${SEED}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid=rogue-card-1]');
    await page.mouse.move(300, 500);
    await page.waitForTimeout(800);
    marca('inicio');
    await page.mouse.move(720, 450, { steps: 12 });
    await page.waitForTimeout(500);
    await clicar(page, '[data-testid=rogue-card-1]', 200);
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(OUT, 'cartas.png') });
    await clicar(page, '[data-testid=rogue-crossroads-choose]', 250);
    await page.waitForTimeout(1900);
    marca('carta');
    // Arruma a cena da onda sem gravar: Grimório recolhido e desenho enquadrado.
    await page.click('[data-testid=palette-collapse]').catch(() => {});
    await page.click('[data-testid=canvas-fit]').catch(() => {});
    await page.waitForTimeout(500);
    marca('onda');
    await clicar(page, '[data-testid=rogue-start-wave]', 250);
    await page.waitForTimeout(500);
    if (/Acelerar/.test(await page.textContent('[data-testid=rogue-start-wave]'))) await clicar(page, '[data-testid=rogue-start-wave]', 150);
    // Seleciona o App Server enquanto a onda corre acelerada, volta ao normal antes do pico e conserta durante o pico.
    await page.waitForTimeout(1200);
    marca('acelerado');
    await clicar(page, '.sdq-node:has-text("App Server")', 150);
    await esperarTexto(page, '[data-testid=rogue-wave-clock]', /^0:(1[7-9]|[2-5]\d)/, 60000);
    await clicar(page, '[data-testid=rogue-start-wave]', 100);
    await esperarTexto(page, '[data-testid=rogue-wave-outcome]', /Dano/i, 60000);
    marca('dano');
    await page.waitForTimeout(700);
    for (let i = 0; i < 4; i++) { await clicar(page, '[data-testid=component-replicas-plus]', 40); await page.waitForTimeout(90); }
    await esperarTexto(page, '[data-testid=fx-status]', /Gargalo resolvido/, 25000).catch(async (e) => { await page.screenshot({ path: path.join(OUT, 'erro-c.png') }); throw e; });
    await page.waitForTimeout(1200);
    await clicar(page, '[data-testid=rogue-start-wave]', 200);
    await page.waitForTimeout(1600);
    marca('fim');
  });

  // D: ficha da runa WAF.
  const d = await tomada(browser, 'd', semIntro, async (page, marca) => {
    await page.goto(`${URL}/runas/waf`, { waitUntil: 'networkidle' });
    await page.mouse.move(700, 450);
    await page.waitForTimeout(700);
    marca('inicio');
    await page.waitForTimeout(1000);
    await page.mouse.wheel(0, 380);
    await page.waitForTimeout(1500);
    marca('fim');
  });

  await browser.close();
  // [tomada, início, fim, velocidade]: a prévia fica em ~25 s, como as outras.
  const cortes = [
    ['a', a.inicio, a.jogar + 0.3, 1.5],
    ['a', a.quadro, a.f1 + 0.2, 1.3],
    ['a', a.passo, a.fim, 1.5],
    ['b', b.inicio, b.consertado, 2],
    ['b', b.resultado + 0.4, b.fim, 1.2],
    ['c', c.inicio, c.carta, 1.5],
    ['c', c.onda, c.acelerado, 1.3],
    ['c', c.dano - 0.8, c.fim, 2.2],
    ['d', d.inicio, d.fim, 1.2],
  ];
  fs.writeFileSync(path.join(OUT, 'marcas.json'), JSON.stringify({ a, b, c, d, cortes }, null, 2));
  console.log(JSON.stringify({ a, b, c, d }));
})();
