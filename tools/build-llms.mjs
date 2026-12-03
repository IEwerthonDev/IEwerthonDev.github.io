// node tools/build-llms.mjs  →  writes llms.txt (English + Portuguese) from js/content.js
import { writeFileSync } from 'node:fs';
import { content, sections, links } from '../js/content.js';

const md = (c) => {
  const out = [`# ${c.name}`, '', `> ${c.role}`, ''];
  for (const s of sections) {
    out.push(`## ${c.titles[s.id]}`, '');
    if (s.id === 'about') out.push(c.about.lead, '', ...c.about.body.flatMap((p) => [p, '']));
    if (s.id === 'experience') { for (const j of c.experience) out.push(`### ${j.role}, ${j.org} (${j.when})`, ...j.points.map((p) => `- ${p}`), ''); out.push(c.education, ''); }
    if (s.id === 'stack') out.push(...c.stack.map((r, i) => `- ${c.stackLabels[i]}: ${r.join(', ')}`), '', c.stackNote, '');
    if (s.id === 'projects') for (const p of c.projects) out.push(`### ${p.name}`, p.what, `Tech: ${p.tech}`, ...(p.url ? [`Live: ${p.url}`] : []), ...(p.repo ? [`Code: ${p.repo}`] : []), '');
    if (s.id === 'backstage') out.push(...c.backstage.map((b) => `- ${b.when}: ${b.what}`), '');
    if (s.id === 'contact') out.push(c.contact.lead, '', `- Email: ${links.email}`, `- LinkedIn: ${links.linkedin}`, `- GitHub: ${links.github}`, '');
  }
  return out.join('\n');
};
writeFileSync(new URL('../llms.txt', import.meta.url), `${md(content.en)}\n---\n\n${md(content.pt)}`);
console.log('llms.txt written');
