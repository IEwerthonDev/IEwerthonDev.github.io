# python3 tools/build_cv.py  ->  cv/ewerthon-silva-cv-en.pdf and cv/ewerthon-silva-cv-pt.pdf
import asyncio, html, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
E = html.escape

CV = {
 'en': {
  'title': 'Software Engineer · PHP / Symfony · Go',
  'loc': 'Guarulhos, SP, Brazil',
  'h': ['Summary', 'Technical skills', 'Professional experience', 'Education', 'Languages'],
  'summary': 'Software engineer with 6+ years of experience building and maintaining production systems in PHP (Symfony, Laravel, CakePHP) and Go. Strong background in reading, reviewing and refactoring large legacy codebases, event-driven architecture, database performance tuning and third-party API integrations. Hands-on with production observability (Zabbix, Grafana, Sentry) and cloud services on AWS and Oracle Cloud. Daily user of AI-assisted development workflows (AI agents, MCP, spec-driven development), with hands-on experience evaluating and correcting AI-generated code. Professional working proficiency in English.',
  'skills': [('Languages', 'PHP, Go, JavaScript, SQL'), ('Frameworks', 'Symfony, Laravel, CakePHP, CodeIgniter'), ('Databases & cache', 'PostgreSQL, MySQL, MariaDB, Redis'), ('Cloud', 'AWS (S3), Oracle Cloud Infrastructure (Object Storage, OCR)'), ('Observability', 'Zabbix, Grafana, Sentry'), ('Architecture', 'Clean Architecture, DDD, SOLID, RESTful APIs, event-driven architecture, multi-tenant SaaS'), ('DevOps & tools', 'Docker, Git, GitHub Actions, Jenkins, CI/CD pipelines, SSH, Linux VMs'), ('AI-assisted development', 'AI agents, Model Context Protocol (MCP), Spec-Driven Development (Specify → Plan → Tasks), agent skills, code review of AI-generated output')],
  'jobs': [
   ('Backend Developer', 'Loop Brasil', 'Jun 2022 – Present', [
    'Built a vehicle license plate recognition system using Oracle Cloud (OCI) OCR integrated with Symfony and PostgreSQL, eliminating manual entry errors and cutting data entry time by 90%.',
    'Implemented observability across 12 production VMs: infrastructure monitoring and alerting with Zabbix, Grafana dashboards and application error tracking with Sentry, enabling proactive incident detection.',
    'Integrated AWS S3 and OCI Object Storage into Symfony applications for file storage and retrieval.',
    'Automated vehicle listing by cross-referencing data from three differently designed databases (MySQL, MariaDB, PostgreSQL), reducing the task from 8 hours to under 1 hour (87.5% faster).',
    'Reduced response time of critical requests from 10 minutes to 40 seconds (93% faster) by designing event-driven solutions with webhooks, Symfony Messenger, Redis caching and PostgreSQL index optimization.',
    'Refactored legacy systems using Clean Architecture and DDD, improving performance of key endpoints by 70% and significantly increasing maintainability.',
    'Helped design and build a multi-tenant SaaS platform on PHP 8.5 and Symfony with a decoupled backend, ensuring scalability and automated tenant isolation.',
    'Built a real-time pipeline with Microsoft Power Automate and Symfony that extracts data from email PDF attachments (pdftotext), structures it and stores it in the database.',
    'Integrated the WhatsApp API to send automated user notifications, speeding up communication with customers.']),
   ('Full Stack Developer (Junior)', 'SQG Soluções', 'Apr 2021 – May 2022', [
    'Designed the PHP integration between retail checkout (POS) systems, self-service kiosks and payment terminals, automating billing flows.',
    'Shipped new features in legacy codebases while introducing decoupled architecture and modern coding standards.',
    'Led the redesign of POS and kiosk interfaces with JavaScript, jQuery and CSS, reducing average checkout time.',
    'Maintained retail automation software, ensuring high availability through better error handling and script optimization.']),
   ('Full Stack PHP Developer (Junior)', 'Quik Dev', 'Jan 2021 – May 2021', ['Built features and web interfaces for a corporate system using Laravel.', 'Integrated the Twilio and Pagar.me (payments) APIs.']),
   ('Backend PHP Developer (Junior)', 'OKN Group', 'Sep 2020 – Jan 2021', ['Maintained client backends in CakePHP, developing new endpoints and consuming external APIs.']),
   ('PHP Developer (Junior)', 'Open Data Informática', 'Feb 2020 – Sep 2020', ['Developed features and pages, fixed bugs in CakePHP systems and built advanced reports with Jasper Reports.']),
   ('Web Development Intern', 'DKMA Tecnologia', 'Aug 2019 – Feb 2020', ['Worked on websites and e-commerce platforms with WordPress and built web systems with CodeIgniter.'])],
  'edu': ('Associate Degree in Systems Analysis and Development (IT)', 'Faculdade Anhanguera', 'Mar 2018 – Jul 2021'),
  'langs': 'Portuguese: Native · English: Advanced (professional working proficiency)',
 },
 'pt': {
  'title': 'Software Engineer · PHP / Symfony · Go',
  'loc': 'Guarulhos, SP, Brasil',
  'h': ['Resumo', 'Competências técnicas', 'Experiência profissional', 'Formação', 'Idiomas'],
  'summary': 'Engenheiro de software com mais de 6 anos de experiência construindo e mantendo sistemas em produção com PHP (Symfony, Laravel, CakePHP) e Go. Forte experiência em ler, revisar e refatorar grandes bases de código legado, arquitetura orientada a eventos, otimização de performance de banco de dados e integrações com APIs de terceiros. Prática com observabilidade em produção (Zabbix, Grafana, Sentry) e serviços de nuvem na AWS e na Oracle Cloud. Uso diário de fluxos de desenvolvimento assistidos por IA (agentes de IA, MCP, desenvolvimento orientado a especificação), com experiência prática em avaliar e corrigir código gerado por IA. Inglês profissional.',
  'skills': [('Linguagens', 'PHP, Go, JavaScript, SQL'), ('Frameworks', 'Symfony, Laravel, CakePHP, CodeIgniter'), ('Bancos de dados e cache', 'PostgreSQL, MySQL, MariaDB, Redis'), ('Nuvem', 'AWS (S3), Oracle Cloud Infrastructure (Object Storage, OCR)'), ('Observabilidade', 'Zabbix, Grafana, Sentry'), ('Arquitetura', 'Clean Architecture, DDD, SOLID, APIs RESTful, arquitetura orientada a eventos, SaaS multi-tenant'), ('DevOps e ferramentas', 'Docker, Git, GitHub Actions, Jenkins, pipelines de CI/CD, SSH, VMs Linux'), ('Desenvolvimento com IA', 'Agentes de IA, Model Context Protocol (MCP), Spec-Driven Development (Specify → Plan → Tasks), skills de agentes, revisão de código gerado por IA')],
  'jobs': [
   ('Desenvolvedor Backend', 'Loop Brasil', 'jun 2022 – atual', [
    'Desenvolvi um sistema de reconhecimento de placas de veículos com o OCR da Oracle Cloud (OCI) integrado a Symfony e PostgreSQL, eliminando erros de digitação manual e reduzindo em 90% o tempo de entrada de dados.',
    'Implantei observabilidade em 12 VMs de produção: monitoramento e alertas de infraestrutura com Zabbix, dashboards no Grafana e rastreamento de erros da aplicação com Sentry, permitindo detectar incidentes de forma proativa.',
    'Integrei AWS S3 e OCI Object Storage a aplicações Symfony para armazenamento e recuperação de arquivos.',
    'Automatizei o cadastro de veículos cruzando dados de três bancos com modelagens diferentes (MySQL, MariaDB, PostgreSQL), reduzindo a tarefa de 8 horas para menos de 1 hora (87,5% mais rápido).',
    'Reduzi o tempo de resposta de requisições críticas de 10 minutos para 40 segundos (93% mais rápido) com soluções orientadas a eventos usando webhooks, Symfony Messenger, cache no Redis e otimização de índices no PostgreSQL.',
    'Refatorei sistemas legados com Clean Architecture e DDD, melhorando em 70% a performance dos endpoints principais e aumentando muito a manutenibilidade.',
    'Ajudei a projetar e construir uma plataforma SaaS multi-tenant em PHP 8.5 e Symfony com backend desacoplado, garantindo escalabilidade e isolamento automático entre clientes.',
    'Criei um pipeline em tempo real com Microsoft Power Automate e Symfony que extrai dados de PDFs anexados em e-mails (pdftotext), estrutura e grava no banco.',
    'Integrei a API do WhatsApp para enviar notificações automáticas aos usuários, agilizando a comunicação com os clientes.']),
   ('Desenvolvedor Full Stack (Júnior)', 'SQG Soluções', 'abr 2021 – mai 2022', [
    'Projetei a integração em PHP entre sistemas de PDV, totens de autoatendimento e maquininhas de pagamento, automatizando os fluxos de faturamento.',
    'Entreguei novas funcionalidades em bases de código legado, introduzindo arquitetura desacoplada e padrões modernos de código.',
    'Liderei o redesenho das interfaces de PDV e totem com JavaScript, jQuery e CSS, reduzindo o tempo médio de checkout.',
    'Mantive softwares de automação comercial, garantindo alta disponibilidade com melhor tratamento de erros e otimização de scripts.']),
   ('Desenvolvedor Full Stack PHP (Júnior)', 'Quik Dev', 'jan 2021 – mai 2021', ['Desenvolvi funcionalidades e interfaces web para um sistema corporativo em Laravel.', 'Integrei as APIs da Twilio e da Pagar.me (pagamentos).']),
   ('Desenvolvedor Backend PHP (Júnior)', 'OKN Group', 'set 2020 – jan 2021', ['Mantive backends de clientes em CakePHP, desenvolvendo novos endpoints e consumindo APIs externas.']),
   ('Desenvolvedor PHP (Júnior)', 'Open Data Informática', 'fev 2020 – set 2020', ['Desenvolvi funcionalidades e páginas, corrigi bugs em sistemas CakePHP e criei relatórios avançados com Jasper Reports.']),
   ('Estagiário de Desenvolvimento Web', 'DKMA Tecnologia', 'ago 2019 – fev 2020', ['Trabalhei em sites e lojas virtuais com WordPress e desenvolvi sistemas web com CodeIgniter.'])],
  'edu': ('Tecnólogo em Análise e Desenvolvimento de Sistemas', 'Faculdade Anhanguera', 'mar 2018 – jul 2021'),
  'langs': 'Português: nativo · Inglês: avançado (profissional)',
 }}

CSS = """
@page { size: A4; margin: 16mm 16mm 15mm; }
* { box-sizing: border-box; }
body { font: 10pt/1.45 'Atkinson Hyperlegible', Arial, sans-serif; color: #16202B; margin: 0; }
h1 { font: 900 26pt/1 'Darker Grotesque', Arial, sans-serif; margin: 0; }
.role { font-weight: 700; color: #2F7F73; margin: 3px 0 4px; font-size: 11pt; }
.contact { color: #5B6B78; font-size: 9pt; }
.contact a { color: inherit; text-decoration: none; }
h2 { font: 900 14pt/1 'Darker Grotesque', Arial, sans-serif; margin: 16px 0 6px; padding-bottom: 3px; border-bottom: 1.5px solid #16202B; }
p { margin: 0; }
dl { display: grid; grid-template-columns: 38mm 1fr; gap: 2px 10px; margin: 0; }
dt { font-weight: 700; } dd { margin: 0; }
.job { margin-top: 9px; break-inside: avoid-page; }
.job .head { display: flex; justify-content: space-between; gap: 8px; }
.job strong { font-size: 10.5pt; } .job .org { color: #2F7F73; font-weight: 700; } .job .when { color: #5B6B78; white-space: nowrap; }
ul { margin: 3px 0 0; padding-left: 14px; } li { margin: 1.5px 0; }
"""

def page(c):
    jobs = ''.join(f"<div class='job'><div class='head'><span><strong>{E(r)}</strong> · <span class='org'>{E(o)}</span></span><span class='when'>{E(w)}</span></div><ul>{''.join(f'<li>{E(p)}</li>' for p in pts)}</ul></div>" for r, o, w, pts in c['jobs'])
    skills = ''.join(f'<dt>{E(k)}</dt><dd>{E(v)}</dd>' for k, v in c['skills'])
    e = c['edu']; h = c['h']
    return f"""<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Darker+Grotesque:wght@700;900&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
<h1>Ewerthon Silva de Moraes</h1><p class="role">{E(c['title'])}</p>
<p class="contact">{E(c['loc'])} · <a href="mailto:lrewerthon@gmail.com">lrewerthon@gmail.com</a> · <a href="https://www.linkedin.com/in/ewerthon-silva/">linkedin.com/in/ewerthon-silva</a> · <a href="https://github.com/IEwerthonDev">github.com/IEwerthonDev</a></p>
<h2>{h[0]}</h2><p>{E(c['summary'])}</p>
<h2>{h[1]}</h2><dl>{skills}</dl>
<h2>{h[2]}</h2>{jobs}
<h2>{h[3]}</h2><div class="job"><div class="head"><span><strong>{E(e[0])}</strong> · <span class="org">{E(e[1])}</span></span><span class="when">{E(e[2])}</span></div></div>
<h2>{h[4]}</h2><p>{E(c['langs'])}</p>
</body></html>"""

async def main():
    out = ROOT / 'cv'; out.mkdir(exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        for lang, c in CV.items():
            await pg.set_content(page(c), wait_until='networkidle')
            await pg.pdf(path=str(out / f'ewerthon-silva-cv-{lang}.pdf'), format='A4', print_background=True, prefer_css_page_size=True)
        await b.close()
    print('ok')

asyncio.run(main())
