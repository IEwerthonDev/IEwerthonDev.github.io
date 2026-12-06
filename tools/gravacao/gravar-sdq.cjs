// node tools/gravacao/gravar-sdq.cjs <pasta-saida>
// Grava as duas tomadas da prévia do Systems Grimoire (site no ar, sem login) e escreve marcas.json.
// Depois: sh tools/gravacao/montar-sdq.sh <pasta-saida>
const path = require('node:path');
const fs = require('node:fs');
const load = (m) => { try { return require(m); } catch { return require(path.join(process.env.PW_DIR || '/opt/npm-tools/node_modules', m)); } };
const { chromium } = load('playwright');

const URL = process.env.SDQ_URL || 'https://systems-grimoire.vercel.app';
const OUT = path.resolve(process.argv[2] || 'gravacao-sdq');
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const VIEW = { width: 1440, height: 900 };

// Desenho ótimo da F1 com o cache em 60 %: falta só a meta "Lembrar o que é lido".
function rascunho() {
  const pos = [[80, 300], [340, 300], [600, 300], [880, 180], [880, 420]];
  const nodes = [
    { id: 'client', type: 'client_web', label: 'Web', replicas: 1 },
    { id: 'lb', type: 'load_balancer', label: 'Load Balancer', replicas: 2 },
    { id: 'app', type: 'app_server', label: 'App Server', replicas: 9 },
    { id: 'cache', type: 'cache_redis', label: 'Cache', replicas: 2, config: { kind: 'cache', hitRate: 60, eviction: 'lru', maxMemoryGb: 4 } },
    { id: 'db', type: 'sql_db', label: 'SQL', replicas: 1, config: { kind: 'sql_db', shardCount: 2, partitioningStrategy: 'hash', keySkew: 0, accessPattern: 'read_write', topologyRole: 'primary', replicationFactor: 3, consistency: 'strong' } },
  ].map((n, i) => ({ ...n, position: { x: pos[i][0], y: pos[i][1] } }));
  const e = (f, t) => ({ id: `${f}-${t}`, from: f, to: t, direction: 'forward' });
  return {
    v: 1, sessionId: `gravacao-${Date.now()}`, problemId: 'url-shortener', mode: 'study', phase: 'canvas',
    requirements: { functional: ['Criar um link curto a partir de um endereço longo', 'Redirecionar o código curto para o endereço original'], nonFunctional: ['Redirecionamento com p99 ≤ 80 ms', 'Disponibilidade ≥ 99,9 %'] },
    graph: { nodes, edges: [e('client', 'lb'), e('lb', 'app'), e('app', 'cache'), e('app', 'db')], simulation: { running: false, speed: 1, traffic: 1, readRatio: 80 } },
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
  const box = await page.locator(sel).first().boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 10 });
  await page.waitForTimeout(espera);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

async function tomada(browser, nome, preparo, roteiro) {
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

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: CHROME });
  const semIntro = { fn: () => localStorage.setItem('sdq-intro-seen', '1') };

  const a = await tomada(browser, 'a', null, async (page, marca) => {
    await page.goto(`${URL}/`, { waitUntil: 'networkidle' });
    await page.mouse.move(900, 700);
    await page.waitForTimeout(600);
    marca('inicio');
    await page.waitForTimeout(300);
    const r = await page.locator('input[type=range]').first().boundingBox();
    const v = await page.locator('input[type=range]').first().evaluate((el) => (el.value - el.min) / (el.max - el.min));
    const y = r.y + r.height / 2;
    await deslizar(page, r.x + r.width * v, r.x + r.width * 0.9, y, 20, 40);
    await page.waitForTimeout(700);
    await clicar(page, '[data-testid=landing-play-guest]');
    marca('jogar');
    await page.waitForSelector('[data-testid=problem-study-url-shortener]');
    await page.waitForTimeout(400);
    marca('quadro');
    await page.mouse.move(1010, 380, { steps: 14 });
    await page.waitForTimeout(900);
    await clicar(page, '[data-testid=problem-study-url-shortener]', 450);
    marca('f1');
    await page.waitForSelector('[data-testid=briefing-start]');
    await page.waitForTimeout(600);
    await clicar(page, '[data-testid=briefing-start]', 250);
    await page.waitForSelector('[data-testid=estimate-input-writes]');
    await page.waitForTimeout(400);
    marca('estimativa');
    await clicar(page, '[data-testid=estimate-input-writes]', 150);
    await page.keyboard.type('1.200', { delay: 110 });
    await page.waitForTimeout(250);
    await clicar(page, '[data-testid=estimate-check-writes]', 200);
    await page.waitForTimeout(1600);
    marca('fim');
  });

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
    await page.waitForTimeout(1200);
    await page.click('[data-testid=canvas-left-mission]');
    await page.click('[data-testid=mission-tab-goals]');
    await page.click('[data-testid=canvas-fit]');
    await page.mouse.move(700, 760);
    await page.waitForTimeout(700);
    marca('inicio');
    await page.waitForTimeout(500);
    await clicar(page, '.sdq-node[data-node-id=cache]', 300);
    await page.waitForTimeout(300);
    await clicar(page, '[data-testid=component-configure]', 250);
    await page.waitForTimeout(600);
    const s = await page.locator('[data-testid=config-hit-rate]').boundingBox();
    const x = (pct) => s.x + (s.width * pct) / 100;
    await deslizar(page, x(60), x(92), s.y + s.height / 2, 16, 55);
    await page.mouse.move(600, 700, { steps: 12 });
    await page.waitForTimeout(2600);
    await page.screenshot({ path: path.join(OUT, 'metas.png') });
    marca('fim');
  });

  await browser.close();
  fs.writeFileSync(path.join(OUT, 'marcas.json'), JSON.stringify({ a, b }, null, 2));
  console.log(JSON.stringify({ a, b }));
})();
