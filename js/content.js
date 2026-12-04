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
      projects: 'Itens únicos, forjados fora do expediente.',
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
      { name: 'Harpia Radar', base: 'Amuleto da Comunidade', flavour: 'Quem carrega um projeto sozinho merece ajuda.', what: 'A saúde dos projetos open source dos quais o Brasil depende, atualizada todo dia. Mostra quais projetos estão ativos mas carregados por uma pessoa só, pra comunidade saber onde ajudar.', tech: 'PHP, Docker, GitHub Actions, dados abertos', url: 'https://iewerthondev.github.io/harpia-radar/', repo: 'https://github.com/IEwerthonDev/harpia-radar' },
      { name: 'System Design Quest', base: 'Tomo de Arquitetura', flavour: 'Desenhe a arquitetura. O juiz não perdoa.', what: 'Jogo no navegador pra aprender system design montando arquiteturas em 3D. Um juiz com dois LLMs avalia o desenho e explica o que falta.', tech: 'TypeScript, Three.js, Nx, Playwright, LLMs', repo: 'https://github.com/IEwerthonDev/system-design-quest' },
      { name: 'Trancify', base: 'Anel de Agendamento', flavour: 'Feito pra uma trancista de verdade.', what: 'SaaS multi-tenant de agendamento para salões de tranças afro, com painel de admin, área do salão e página pública de agendamento.', tech: 'React 19, Express 5, PostgreSQL, Drizzle, Docker', repo: 'https://github.com/IEwerthonDev/trancify' },
      { name: 'Simplifica Brasil', base: 'Pergaminho do Cidadão', flavour: 'Nenhum cidadão deveria se perder num balcão.', what: 'Plataforma pra ajudar o cidadão a resolver serviços do governo sem se perder. PRD e especificação completa em Spec-Driven Development.', tech: 'Especificação, PRD, AGPL-3.0', repo: 'https://github.com/IEwerthonDev/simplifica-brasil' },
      { name: 'Animation Engine', base: 'Forja de Quadros', flavour: 'Um quadro de cada vez, até virar movimento.', what: 'Motor que renderiza vídeos curtos quadro a quadro com Three.js num Chrome sem tela e junta tudo com ffmpeg. Base do canal de animação.', tech: 'Three.js, Playwright, Python, ffmpeg', private: true },
    ],
    backstage: [
      { when: 'nov 2026', what: 'Certificado de desempenho de destaque na entrevista técnica com IA da micro1.' },
      { when: '2026', what: 'Lendo "Projetando Aplicações com Uso Intensivo de Dados" (2ª edição), do Kleppmann e Riccomini, pra subir o nível em system design.', imgs: [['ddia', 'Eu segurando o livro Projetando Aplicações com Uso Intensivo de Dados']] },
      { when: '2026', what: 'Contribuo com a HarpyBR, comunidade open source brasileira. O Harpia Radar nasceu de uma discussão lá.' },
      { when: '2021', what: 'PHP Community Summit (Locaweb e PHPSP). A palestra da Camila Costa sobre microsserviço e monólito mudou como eu penso arquitetura: depende da maturidade do projeto. Teve até o Nicolas Grekas, do Symfony.', imgs: [['php-summit-camila', 'Palestra da Camila Costa no PHP Community Summit 2021, slide sobre microsserviços'], ['php-summit-grekas', 'Nicolas Grekas mostrando código Symfony no PHP Community Summit 2021']] },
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
      projects: 'Unique items, forged after hours.',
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
      { name: 'Harpia Radar', base: 'Community Amulet', flavour: 'Whoever carries a project alone deserves help.', what: 'The health of the open source projects Brazil depends on, updated daily. It shows which projects are active but carried by a single person, so the community knows where to help.', tech: 'PHP, Docker, GitHub Actions, open data', url: 'https://iewerthondev.github.io/harpia-radar/', repo: 'https://github.com/IEwerthonDev/harpia-radar' },
      { name: 'System Design Quest', base: 'Architecture Tome', flavour: 'Draw the architecture. The judge shows no mercy.', what: 'A browser game for learning system design by building architectures in 3D. A two-LLM judge grades the design and explains what\'s missing.', tech: 'TypeScript, Three.js, Nx, Playwright, LLMs', repo: 'https://github.com/IEwerthonDev/system-design-quest' },
      { name: 'Trancify', base: 'Booking Ring', flavour: 'Built for a real braider.', what: 'Multi-tenant scheduling SaaS for Afro braiding salons, with an admin panel, salon dashboard and public booking page.', tech: 'React 19, Express 5, PostgreSQL, Drizzle, Docker', repo: 'https://github.com/IEwerthonDev/trancify' },
      { name: 'Simplifica Brasil', base: 'Citizen\'s Scroll', flavour: 'No citizen should get lost at a counter.', what: 'A platform that helps citizens get government services done without getting lost. Full PRD and spec written for Spec-Driven Development.', tech: 'Spec, PRD, AGPL-3.0', repo: 'https://github.com/IEwerthonDev/simplifica-brasil' },
      { name: 'Animation Engine', base: 'Frame Forge', flavour: 'One frame at a time, until it moves.', what: 'Renders short videos frame by frame with Three.js in headless Chrome and stitches them with ffmpeg. Powers an animation channel.', tech: 'Three.js, Playwright, Python, ffmpeg', private: true },
    ],
    backstage: [
      { when: 'Nov 2026', what: 'Certified for outstanding performance in micro1\'s AI technical interview.' },
      { when: '2026', what: 'Reading "Designing Data-Intensive Applications" (2nd edition) by Kleppmann and Riccomini to level up in system design.', imgs: [['ddia', 'Me holding the Designing Data-Intensive Applications book']] },
      { when: '2026', what: 'Contributing to HarpyBR, a Brazilian open source community. Harpia Radar started as a discussion there.' },
      { when: '2021', what: 'PHP Community Summit (Locaweb and PHPSP). Camila Costa\'s talk on microservices vs. monoliths changed how I think about architecture: it depends on the project\'s maturity. Symfony\'s Nicolas Grekas spoke too.', imgs: [['php-summit-camila', 'Camila Costa\'s talk at PHP Community Summit 2021, slide about microservices'], ['php-summit-grekas', 'Nicolas Grekas showing Symfony code at PHP Community Summit 2021']] },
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
