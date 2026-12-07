// Single source of truth for every text on the site (animated page, accessible page and llms.txt).
// Positions: angle in degrees around the head (0 = right, 90 = up), used for label placement and head yaw/pitch.
export const sections = [
  { id: 'about',      angle: 150, expression: 'smile',     fx: 'glow' },
  { id: 'experience', angle: 200, expression: 'glare',     fx: 'aura' },
  { id: 'stack',      angle: 245, expression: 'skeptical', fx: 'focus' },
  { id: 'projects',   angle: 30,  expression: 'grin',      fx: 'forge' },
  { id: 'backstage',  angle: -20, expression: 'laugh',     fx: 'laugh' },
  { id: 'contact',    angle: -65, expression: 'smile',     fx: 'glow' },
];

export const links = {
  email: 'lrewerthon@gmail.com',
  linkedin: 'https://www.linkedin.com/in/ewerthon-silva/',
  github: 'https://github.com/IEwerthonDev',
  // where to find me playing (nick: SpiralOut)
  games: [
    { k: 'Steam', v: 'Spiral Out' },
    { k: 'Twitch', v: 'spiralout9', url: 'https://www.twitch.tv/spiralout9' },
    { k: 'Xbox', v: 'SpiralOut9' },
    { k: 'Riot', v: 'Spiral Out#TOOL' },
  ],
};

const shared = {
  name: 'Ewerthon Silva',
  stack: [
    ['PHP', 'Go', 'JavaScript', 'SQL'],
    ['Symfony', 'Laravel', 'CakePHP', 'CodeIgniter'],
    ['PostgreSQL', 'MySQL', 'MariaDB', 'Redis'],
    ['AWS S3', 'Oracle Cloud (Object Storage, OCR)'],
    ['Zabbix', 'Grafana', 'Sentry'],
    ['Docker', 'Git', 'GitHub Actions', 'Jenkins', 'Linux'],
    ['AI agents', 'MCP', 'Spec-Driven Development'],
  ],
};

export const content = {
  pt: {
    ...shared,
    lang: 'pt-BR',
    role: 'Software Engineer · PHP, Symfony e Go',
    ui: {
      switchLang: 'English', switchLangLabel: 'Ver o site em inglês',
      soundOn: 'Ligar o som', soundOff: 'Desligar o som',
      simple: 'Versão acessível', back: 'Voltar', close: 'Fechar',
      playlist: 'Playlist', next: 'Próxima música', prev: 'Música anterior',
      hint: 'Passe o mouse num assunto. Ligue o som pra ver o bate-cabeça.',
      hintTouch: 'Toque num assunto. Ligue o som pra ver o bate-cabeça.',
      skins: 'Trocar visual', loading: 'Montando o palco',
      back3d: 'Voltar pra versão animada', llms: 'llms.txt (texto puro pra IAs)',
      nowPlaying: 'Tocando agora',
    },
    titles: {
      about: 'Sobre', experience: 'Experiência', stack: 'Stack',
      projects: 'Projetos', backstage: 'Bastidores', contact: 'Contato',
    },
    subs: {
      about: 'Quem é o dono da cabeça', experience: '6 anos em produção', stack: 'Com o que eu trabalho',
      projects: 'O que eu construí', backstage: 'Eventos, estudos, comunidade', contact: 'Bora conversar',
    },
    flavour: {
      about: 'Backend de dia, bate-cabeça de noite.',
      experience: 'Cada bug em produção é um boss com fase dois.',
      stack: 'As gemas que eu uso no build.',
      projects: 'Do item único à relíquia, tudo forjado fora do expediente.',
      backstage: 'O caminho até aqui.',
      contact: 'Chama no whisper.',
    },
    whisper: '@Ewerthon Olá, vi seu backend listado em São Paulo. Bora trocar uma ideia?',
    whisperHint: 'Clique pra copiar a mensagem e abrir o e-mail.',
    copied: 'Mensagem copiada.',
    reqLabel: 'Período',
    about: {
      lead: 'Sou o Ewerthon, dev backend de Guarulhos. Há mais de 6 anos coloco sistemas PHP e Go em produção, e meu lugar favorito é dentro de código legado que precisa ficar rápido.',
      body: [
        'Trabalho com Symfony, Laravel e CakePHP, arquitetura orientada a eventos, banco de dados que precisa de índice e integrações com API de terceiros. Cuido também do que acontece depois do deploy: Zabbix, Grafana e Sentry fazem parte do meu dia.',
        'Uso IA no fluxo de trabalho todo dia (agentes, MCP, Spec-Driven Development) e sei revisar e corrigir o código que ela gera.',
        'Fora do código: metal progressivo no fone, PoE2 no PC e desenho no caderno.',
      ],
      quotes: [
        { text: 'É aquela pessoa que não se acomoda, gosta sempre de estar por dentro das novidades.', who: 'Luan Novais, engenheiro de software' },
        { text: 'Um cara muito humano, com potenciais e interesses diversos.', who: 'Nathan Holanda Lima, dev frontend' },
      ],
    },
    experience: [
      {
        role: 'Desenvolvedor Backend', org: 'Loop Brasil', when: 'jun 2022 – hoje',
        highlights: [['10 min → 40 s', 'requisições críticas'], ['8 h → 1 h', 'cadastro de veículos'], ['−90%', 'tempo de digitação com OCR']],
        points: [
          'Reduzi o tempo de requisições críticas de 10 minutos para 40 segundos (93% mais rápido) com webhooks, Symfony Messenger, cache no Redis e índices no PostgreSQL.',
          'Criei um sistema de leitura de placas de veículos com o OCR da Oracle Cloud, integrado a Symfony e PostgreSQL: 90% menos tempo de digitação e fim dos erros manuais.',
          'Automatizei o cadastro de veículos cruzando três bancos diferentes (MySQL, MariaDB e PostgreSQL): a tarefa caiu de 8 horas para menos de 1.',
          'Implantei observabilidade em 12 VMs de produção com Zabbix, Grafana e Sentry, pra pegar incidentes antes do cliente.',
          'Refatorei sistemas legados com Clean Architecture e DDD: endpoints principais 70% mais rápidos.',
          'Ajudei a desenhar uma plataforma SaaS multi-tenant em PHP 8.5 e Symfony, com isolamento automático por cliente.',
          'Montei um pipeline que lê PDFs anexados em e-mail (Power Automate + Symfony + pdftotext) e grava os dados no banco em tempo real.',
          'Integrei AWS S3, Object Storage da OCI e a API do WhatsApp para notificações automáticas.',
        ],
      },
      {
        role: 'Desenvolvedor Full Stack (júnior)', org: 'SQG Soluções', when: 'abr 2021 – mai 2022',
        points: [
          'Fiz a integração em PHP entre PDVs, totens de autoatendimento e maquininhas de pagamento, automatizando o faturamento.',
          'Liderei o redesenho das telas de PDV e totem (JavaScript, jQuery, CSS), diminuindo o tempo médio de checkout.',
        ],
      },
      { role: 'Desenvolvedor Full Stack PHP (júnior)', org: 'Quik Dev', when: 'jan – mai 2021', points: ['Funcionalidades em Laravel e integrações com Twilio e Pagar.me.'] },
      { role: 'Desenvolvedor Backend PHP (júnior)', org: 'OKN Group', when: 'set 2020 – jan 2021', points: ['Novos endpoints e consumo de APIs externas em CakePHP.'] },
      { role: 'Desenvolvedor PHP (júnior)', org: 'Open Data Informática', when: 'fev – set 2020', points: ['Funcionalidades em CakePHP e relatórios com Jasper Reports.'] },
      { role: 'Estágio em desenvolvimento web', org: 'DKMA Tecnologia', when: 'ago 2019 – fev 2020', points: ['Sites e e-commerce em WordPress, sistemas em CodeIgniter.'] },
    ],
    education: 'Tecnólogo em Análise e Desenvolvimento de Sistemas, Faculdade Anhanguera (2018–2021). Inglês avançado.',
    stackLabels: ['Linguagens', 'Frameworks', 'Bancos e cache', 'Nuvem', 'Observabilidade', 'DevOps', 'Desenvolvimento com IA'],
    stackNote: 'Arquitetura: Clean Architecture, DDD, SOLID, APIs REST, orientação a eventos e SaaS multi-tenant.',
    projects: [
      { name: 'Systems Grimoire', rarity: 'unique', preview: 'sdq', base: 'Tomo de Arquitetura', flavour: 'Desenhe a arquitetura. Os juízes não perdoam.', what: 'Jogo de system design no navegador, com 5 missões das que mais caem em entrevista, do encurtador de links ao app de entregas. Você faz as contas, fecha um contrato com os requisitos que promete e desenha a arquitetura. Aí o simulador joga a carga da missão em cima e a peça que não aguenta fica vermelha. Ele calcula fila pela Lei de Little, acerto do cache pela memória e pelo TTL e disponibilidade pelas réplicas, e o juiz confere as metas nessa simulação. No fim aparece o que você prometeu e o que o desenho entregou. Tem também o Ultimato, um roguelike de 10 ondas: de duas em duas você escolhe uma carta de maldição tirada do seu próprio desenho (às vezes vem uma Bênção), conserta o gargalo com a onda rolando e acelera quando quiser. O ranking do dia é conferido no servidor, que roda a corrida inteira de novo. Pra quem tá começando, 26 fichas de runas explicam cada peça, tipo WAF, cache e fila. Joga sem login, até no celular.', tech: 'TypeScript, Vite, Nx, simulação de filas, chaos engineering, Vercel Functions, Redis (Upstash)', url: 'https://systems-grimoire.vercel.app/', repo: 'https://github.com/IEwerthonDev/systems-grimoire' },
      { name: 'Harpia Radar', rarity: 'unique', preview: 'harpia', base: 'Amuleto da Comunidade', flavour: 'Quem carrega um projeto sozinho merece ajuda.', what: 'A saúde dos projetos open source dos quais o Brasil depende, atualizada todo dia. Mostra quais projetos estão ativos mas carregados por uma pessoa só, pra comunidade saber onde ajudar.', tech: 'PHP, Docker, GitHub Actions, dados abertos', url: 'https://iewerthondev.github.io/harpia-radar/', repo: 'https://github.com/IEwerthonDev/harpia-radar' },
      { name: 'Sentinela', rarity: 'unique', preview: 'sentinela', base: 'Olho do Guardião', flavour: 'A IA sugere, o código confere e uma pessoa aprova.', what: 'Triagem de issues com IA pra qualquer repositório do GitHub, nascida das filas de issues acumuladas que vi nos projetos open source enquanto montava o Harpia Radar. Regras determinísticas resolvem o óbvio antes de chamar qualquer modelo, a resposta do modelo é validada pelo código e nada é escrito no GitHub sem uma pessoa aprovar. Tem avaliação com 40 issues rotuladas: só com as regras, 92,5% de acerto em tipo e em prioridade.', tech: 'PHP 8.3, Symfony 7, LLMs, avaliação automatizada', repo: 'https://github.com/IEwerthonDev/sentinela' },
      { name: 'Trancify', rarity: 'rare', thumb: 'trancify', base: 'Anel de Agendamento', flavour: 'Feito pra uma trancista de verdade.', what: 'SaaS multi-tenant de agendamento para salões de tranças afro, com painel de admin, área do salão e página pública de agendamento.', tech: 'React 19, Express 5, PostgreSQL, Drizzle, Docker', private: true },
      { name: 'Simplifica Brasil', rarity: 'rare', thumb: 'simplifica', base: 'Pergaminho do Cidadão', flavour: 'Nenhum cidadão deveria se perder num balcão.', what: 'Plataforma pra ajudar o cidadão a resolver serviços do governo sem se perder. PRD e especificação completa em Spec-Driven Development.', tech: 'Especificação, PRD, AGPL-3.0', repo: 'https://github.com/IEwerthonDev/simplifica-brasil' },
      { name: 'Animation Engine', rarity: 'rare', thumb: 'animation', base: 'Forja de Quadros', flavour: 'Um quadro de cada vez, até virar movimento.', what: 'Motor que renderiza vídeos curtos quadro a quadro com Three.js num Chrome sem tela e junta tudo com ffmpeg. Base do canal de animação.', tech: 'Three.js, Playwright, Python, ffmpeg', private: true },
      { name: 'Spiral Webchat', rarity: 'magic', preview: 'webchat', base: 'Relíquia de Estudo', flavour: 'Projeto de estudo de 2020.', what: 'Meu primeiro chat em tempo real, feito pra aprender eventos, broadcast e WebSockets com Laravel e Vue.', tech: 'Laravel 8, Vue, Vuex, WebSockets, Tailwind', repo: 'https://github.com/IEwerthonDev/Spiral_Webchat' },
      { name: 'Spiral Vagas', rarity: 'magic', preview: 'vagas', base: 'Relíquia de Estudo', flavour: 'Projeto de estudo de novembro de 2020.', what: 'Mural de vagas com cadastro, edição e exclusão, pra praticar CRUD e componentes em Vue.', tech: 'Laravel 8, Vue, Tailwind, MySQL', repo: 'https://github.com/IEwerthonDev/Spiral_Vagas' },
      { name: 'Primeiro Portfólio', rarity: 'normal', thumb: 'portfolio', base: 'Pergaminho Simples', flavour: 'De quando eu ainda era júnior. Fica de lembrança.', what: 'Minha primeira tentativa de portfólio: página única com sobre, habilidades, projetos e formulário de contato.', tech: 'HTML, CSS, JavaScript', url: 'https://ewerthondev.github.io/' },
      { name: 'Busca de Perfil do GitHub', rarity: 'normal', thumb: 'github', base: 'Pena do CodePen', flavour: 'Estudo antigo de consumo de API.', what: 'Digita um username e a página busca o perfil na API do GitHub.', tech: 'JavaScript, Fetch API, CSS', url: 'https://codepen.io/ewerthon-dev/pen/Exjyeob' },
      { name: 'Lista de Afazeres', rarity: 'normal', thumb: 'todo', base: 'Pena do CodePen', flavour: 'O primeiro to-do a gente nunca esquece.', what: 'Lista de tarefas simples pra praticar manipulação de DOM.', tech: 'JavaScript, HTML, CSS', url: 'https://codepen.io/ewerthon-dev/pen/abOZNLx' },
    ],
    backstage: [
      { when: 'nov 2026', what: 'Certificado de desempenho de destaque na entrevista técnica com IA da micro1.' },
      { when: '2026', what: 'Lendo "Projetando Aplicações com Uso Intensivo de Dados" (2ª edição), do Kleppmann e Riccomini, pra subir o nível em system design.', imgs: [['ddia', 'Eu segurando o livro Projetando Aplicações com Uso Intensivo de Dados']] },
      { when: '2026', what: 'Contribuo com a HarpyBR, comunidade open source brasileira. O Harpia Radar nasceu de uma discussão lá.' },
      { when: '2021', what: 'PHP Community Summit (Locaweb e PHPSP). A palestra da Camila Costa sobre microsserviço e monólito mudou como eu penso arquitetura: depende da maturidade do projeto. Teve até o Nicolas Grekas, do Symfony. Também vi a Morvana Bonin explicando Arquitetura Hexagonal, a Jucy Cabrera falando de refatoração, o Larry Garfield ensinando a não abusar de arrays e o Jeferson (LinuxTips) descomplicando observabilidade.', imgs: [['php-summit-selfie', 'Eu de fone no PHP Community Summit 2021, com a palestra de Arquitetura Hexagonal na tela'], ['php-summit-camila', 'Palestra da Camila Costa no PHP Community Summit 2021, slide sobre microsserviços'], ['php-summit-grekas', 'Nicolas Grekas mostrando código Symfony no PHP Community Summit 2021']] },
      { when: '2020', what: 'Formação PHP na Alura: orientação a objetos, SOLID, TDD com PHPUnit, Composer, Docker e Linux. E um projeto pessoal em Laravel, Vue e websockets.', imgs: [['alura-cursos', 'Lista de cursos concluídos na Alura']] },
      { when: 'jan 2020', what: 'Meetup HTML SP, em São Paulo. Fui pra aprender e saí com amigos novos.', imgs: [['meetup-html-sp', 'Slide de abertura do Meetup HTML SP'], ['meetup-html-sp-foto-1', 'Eu com um participante do Meetup HTML SP'], ['meetup-html-sp-foto-2', 'Eu com um amigo no Meetup HTML SP']] },
      { when: 'out 2019', what: 'Oficina de desenvolvimento de jogos 2D com Godot. Também passei pela The Developer\'s Conference (TDC).', imgs: [['oficina-godot', 'Slide da oficina de jogos digitais 2D com Godot']] },
    ],
    contact: {
      lead: 'Hoje estou trabalhando com backend, mas sempre topo uma boa conversa: uma proposta interessante, PHP, Go ou metal progressivo.',
      email: 'Mandar e-mail', cv: 'Baixar currículo (PDF)', games: 'Pra jogar junto',
    },
  },

  en: {
    ...shared,
    lang: 'en',
    role: 'Software Engineer · PHP, Symfony and Go',
    ui: {
      switchLang: 'Português', switchLangLabel: 'View the site in Portuguese',
      soundOn: 'Turn sound on', soundOff: 'Turn sound off',
      simple: 'Accessible version', back: 'Back', close: 'Close',
      playlist: 'Playlist', next: 'Next song', prev: 'Previous song',
      hint: 'Hover a topic. Turn the sound on to see the headbanging.',
      hintTouch: 'Tap a topic. Turn the sound on to see the headbanging.',
      skins: 'Change look', loading: 'Setting up the stage',
      back3d: 'Back to the animated version', llms: 'llms.txt (plain text for AIs)',
      nowPlaying: 'Now playing',
    },
    titles: {
      about: 'About', experience: 'Experience', stack: 'Stack',
      projects: 'Projects', backstage: 'Backstage', contact: 'Contact',
    },
    subs: {
      about: 'Whose head this is', experience: '6 years in production', stack: 'What I work with',
      projects: 'Things I built', backstage: 'Events, studies, community', contact: 'Let\'s talk',
    },
    flavour: {
      about: 'Backend by day, headbanging by night.',
      experience: 'Every production bug is a boss with a second phase.',
      stack: 'The gems in my build.',
      projects: 'From uniques to relics, all forged after hours.',
      backstage: 'The road so far.',
      contact: 'Send me a whisper.',
    },
    whisper: '@Ewerthon Hi, I saw your backend listed in São Paulo. Up for a chat?',
    whisperHint: 'Click to copy the message and open email.',
    copied: 'Message copied.',
    reqLabel: 'Period',
    about: {
      lead: 'I\'m Ewerthon, a backend developer from Guarulhos, Brazil. For 6+ years I\'ve been shipping PHP and Go systems to production, and my favorite place is inside legacy code that needs to get fast.',
      body: [
        'I work with Symfony, Laravel and CakePHP, event-driven architecture, databases that need the right index and third-party API integrations. I also own what happens after the deploy: Zabbix, Grafana and Sentry are part of my day.',
        'I use AI in my workflow every day (agents, MCP, Spec-Driven Development) and I know how to review and fix the code it writes.',
        'Off the clock: progressive metal in my headphones, Path of Exile 2 on the PC and drawing in my sketchbook.',
      ],
      quotes: [
        { text: 'Someone who never settles and always keeps up with what\'s new.', who: 'Luan Novais, software engineer' },
        { text: 'A very human guy, with wide-ranging talents and interests.', who: 'Nathan Holanda Lima, frontend developer' },
      ],
    },
    experience: [
      {
        role: 'Backend Developer', org: 'Loop Brasil', when: 'Jun 2022 – present',
        highlights: [['10 min → 40 s', 'critical requests'], ['8 h → 1 h', 'vehicle listing'], ['−90%', 'data entry time with OCR']],
        points: [
          'Cut critical request time from 10 minutes to 40 seconds (93% faster) with webhooks, Symfony Messenger, Redis caching and PostgreSQL indexes.',
          'Built a license plate recognition system with Oracle Cloud OCR, Symfony and PostgreSQL: 90% less data entry time and no more manual errors.',
          'Automated vehicle listing by cross-referencing three differently designed databases (MySQL, MariaDB, PostgreSQL): from 8 hours to under 1.',
          'Rolled out observability across 12 production VMs with Zabbix, Grafana and Sentry, catching incidents before customers do.',
          'Refactored legacy systems with Clean Architecture and DDD: key endpoints 70% faster.',
          'Helped design a multi-tenant SaaS platform on PHP 8.5 and Symfony with automated tenant isolation.',
          'Built a real-time pipeline that reads PDF email attachments (Power Automate + Symfony + pdftotext) and stores the data.',
          'Integrated AWS S3, OCI Object Storage and the WhatsApp API for automated notifications.',
        ],
      },
      {
        role: 'Full Stack Developer (Junior)', org: 'SQG Soluções', when: 'Apr 2021 – May 2022',
        points: [
          'Designed the PHP integration between POS systems, self-service kiosks and payment terminals, automating billing.',
          'Led the redesign of POS and kiosk screens (JavaScript, jQuery, CSS), reducing average checkout time.',
        ],
      },
      { role: 'Full Stack PHP Developer (Junior)', org: 'Quik Dev', when: 'Jan – May 2021', points: ['Laravel features and Twilio and Pagar.me integrations.'] },
      { role: 'Backend PHP Developer (Junior)', org: 'OKN Group', when: 'Sep 2020 – Jan 2021', points: ['New CakePHP endpoints consuming external APIs.'] },
      { role: 'PHP Developer (Junior)', org: 'Open Data Informática', when: 'Feb – Sep 2020', points: ['CakePHP features and Jasper Reports.'] },
      { role: 'Web Development Intern', org: 'DKMA Tecnologia', when: 'Aug 2019 – Feb 2020', points: ['WordPress sites and stores, CodeIgniter systems.'] },
    ],
    education: 'Associate degree in Systems Analysis and Development, Faculdade Anhanguera (2018–2021). Advanced English.',
    stackLabels: ['Languages', 'Frameworks', 'Databases & cache', 'Cloud', 'Observability', 'DevOps', 'AI-assisted development'],
    stackNote: 'Architecture: Clean Architecture, DDD, SOLID, REST APIs, event-driven design and multi-tenant SaaS.',
    projects: [
      { name: 'Systems Grimoire', rarity: 'unique', preview: 'sdq', base: 'Architecture Tome', flavour: 'Draw the architecture. The judges show no mercy.', what: 'A system design game in the browser, with 5 missions taken from the ones that show up most in interviews, from a URL shortener to a delivery app. You do the math, sign a contract with the requirements you promise and draw the architecture. Then the simulator throws the mission load at it and whatever can\'t keep up turns red. It works out queues with Little\'s Law, cache hit rate from memory and TTL, and availability from replicas, and the judge checks the goals against that simulation. At the end you see what you promised next to what the design delivered. There\'s also the Ultimato, a 10-wave roguelike: every two waves you pick a curse card drawn from your own design (sometimes a Blessing shows up), fix the bottleneck while the wave is running and speed it up whenever you want. The daily ranking is checked on the server, which replays the whole run. For beginners, 26 rune sheets explain each piece, like WAF, cache and queue. No login needed, and it runs on phones too.', tech: 'TypeScript, Vite, Nx, queueing simulation, chaos engineering, Vercel Functions, Redis (Upstash)', url: 'https://systems-grimoire.vercel.app/', repo: 'https://github.com/IEwerthonDev/systems-grimoire' },
      { name: 'Harpia Radar', rarity: 'unique', preview: 'harpia', base: 'Community Amulet', flavour: 'Whoever carries a project alone deserves help.', what: 'The health of the open source projects Brazil depends on, updated daily. It shows which projects are active but carried by a single person, so the community knows where to help.', tech: 'PHP, Docker, GitHub Actions, open data', url: 'https://iewerthondev.github.io/harpia-radar/', repo: 'https://github.com/IEwerthonDev/harpia-radar' },
      { name: 'Sentinela', rarity: 'unique', preview: 'sentinela', base: 'Warden\'s Eye', flavour: 'The AI suggests, the code checks, a person approves.', what: 'AI-assisted issue triage for any GitHub repository, born from the piled-up issue queues I saw across open source projects while building Harpia Radar. Deterministic rules settle the obvious before any model is called, the model\'s output is validated by code, and nothing is written to GitHub until a person approves. It ships with an eval of 40 labeled issues: rules alone get 92.5% right on type and on priority.', tech: 'PHP 8.3, Symfony 7, LLMs, automated evals', repo: 'https://github.com/IEwerthonDev/sentinela' },
      { name: 'Trancify', rarity: 'rare', thumb: 'trancify', base: 'Booking Ring', flavour: 'Built for a real braider.', what: 'Multi-tenant scheduling SaaS for Afro braiding salons, with an admin panel, salon dashboard and public booking page.', tech: 'React 19, Express 5, PostgreSQL, Drizzle, Docker', private: true },
      { name: 'Simplifica Brasil', rarity: 'rare', thumb: 'simplifica', base: 'Citizen\'s Scroll', flavour: 'No citizen should get lost at a counter.', what: 'A platform that helps citizens get government services done without getting lost. Full PRD and spec written for Spec-Driven Development.', tech: 'Spec, PRD, AGPL-3.0', repo: 'https://github.com/IEwerthonDev/simplifica-brasil' },
      { name: 'Animation Engine', rarity: 'rare', thumb: 'animation', base: 'Frame Forge', flavour: 'One frame at a time, until it moves.', what: 'Renders short videos frame by frame with Three.js in headless Chrome and stitches them with ffmpeg. Powers an animation channel.', tech: 'Three.js, Playwright, Python, ffmpeg', private: true },
      { name: 'Spiral Webchat', rarity: 'magic', preview: 'webchat', base: 'Study Relic', flavour: 'A 2020 study project.', what: 'My first real-time chat, built to learn events, broadcasting and WebSockets with Laravel and Vue.', tech: 'Laravel 8, Vue, Vuex, WebSockets, Tailwind', repo: 'https://github.com/IEwerthonDev/Spiral_Webchat' },
      { name: 'Spiral Vagas', rarity: 'magic', preview: 'vagas', base: 'Study Relic', flavour: 'A November 2020 study project.', what: 'A job board with create, edit and delete, to practice CRUD and Vue components.', tech: 'Laravel 8, Vue, Tailwind, MySQL', repo: 'https://github.com/IEwerthonDev/Spiral_Vagas' },
      { name: 'First Portfolio', rarity: 'normal', thumb: 'portfolio', base: 'Plain Scroll', flavour: 'From back when I was a junior. Kept as a keepsake.', what: 'My first portfolio attempt: a single page with about, skills, projects and a contact form.', tech: 'HTML, CSS, JavaScript', url: 'https://ewerthondev.github.io/' },
      { name: 'GitHub Profile Search', rarity: 'normal', thumb: 'github', base: 'CodePen Quill', flavour: 'An old API-consumption study.', what: 'Type a username and the page fetches the profile from the GitHub API.', tech: 'JavaScript, Fetch API, CSS', url: 'https://codepen.io/ewerthon-dev/pen/Exjyeob' },
      { name: 'To-do List', rarity: 'normal', thumb: 'todo', base: 'CodePen Quill', flavour: 'Nobody forgets their first to-do app.', what: 'A simple task list to practice DOM manipulation.', tech: 'JavaScript, HTML, CSS', url: 'https://codepen.io/ewerthon-dev/pen/abOZNLx' },
    ],
    backstage: [
      { when: 'Nov 2026', what: 'Certified for outstanding performance in micro1\'s AI technical interview.' },
      { when: '2026', what: 'Reading "Designing Data-Intensive Applications" (2nd edition) by Kleppmann and Riccomini to level up in system design.', imgs: [['ddia', 'Me holding the Designing Data-Intensive Applications book']] },
      { when: '2026', what: 'Contributing to HarpyBR, a Brazilian open source community. Harpia Radar started as a discussion there.' },
      { when: '2021', what: 'PHP Community Summit (Locaweb and PHPSP). Camila Costa\'s talk on microservices vs. monoliths changed how I think about architecture: it depends on the project\'s maturity. Symfony\'s Nicolas Grekas spoke too. I also caught Morvana Bonin on Hexagonal Architecture, Jucy Cabrera on refactoring, Larry Garfield on not abusing arrays and Jeferson (LinuxTips) making observability simple.', imgs: [['php-summit-selfie', 'Me with headphones at PHP Community Summit 2021, the Hexagonal Architecture talk on screen'], ['php-summit-camila', 'Camila Costa\'s talk at PHP Community Summit 2021, slide about microservices'], ['php-summit-grekas', 'Nicolas Grekas showing Symfony code at PHP Community Summit 2021']] },
      { when: '2020', what: 'PHP track at Alura: OOP, SOLID, TDD with PHPUnit, Composer, Docker and Linux. Plus a personal Laravel, Vue and websockets project.', imgs: [['alura-cursos', 'List of completed Alura courses']] },
      { when: 'Jan 2020', what: 'HTML SP meetup in São Paulo. Went to learn, left with new friends.', imgs: [['meetup-html-sp', 'Opening slide of the HTML SP meetup'], ['meetup-html-sp-foto-1', 'Me with an attendee at the HTML SP meetup'], ['meetup-html-sp-foto-2', 'Me with a friend at the HTML SP meetup']] },
      { when: 'Oct 2019', what: '2D game development workshop with Godot. I also attended The Developer\'s Conference (TDC).', imgs: [['oficina-godot', 'Slide from the 2D game workshop with Godot']] },
    ],
    contact: {
      lead: 'Currently working in backend, but always up for a good chat: an interesting proposal, PHP, Go or prog metal.',
      email: 'Send an email', cv: 'Download résumé (PDF)', games: 'Play with me',
    },
  },
};
