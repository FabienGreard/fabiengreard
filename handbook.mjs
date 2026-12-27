import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Marked } from 'marked';
import { renderMermaidSVG } from 'beautiful-mermaid';
import { home, name } from './work-profile.mjs';

export const lessons = [
  {
    title: 'DNS',
    path: '/handbook/dns/',
    topic: 'System Design',
    summary: 'Resolution, delegation and caching',
    diagram: 'A resolver answers from cache or follows root and .com referrals to the authoritative server.',
  },
];

export function buildHandbook() {
  for (const [index, lesson] of lessons.entries()) {
    const { title, path, topic, summary, diagram } = lesson;
    const markdown = new Marked({
      renderer: {
        code({ lang, text }) {
          if (lang !== 'mermaid') return false;
          // Keep the diagram self-contained, including on offline copies.
          const svg = renderMermaidSVG(text, {
            font: 'Arial', bg: 'var(--paper)', fg: 'currentColor', transparent: true,
          }).replace(/@import url\([^)]+\);/g, '');
          return `<figure tabindex="0" role="img" aria-label="${diagram}">${svg}</figure>`;
        },
      },
    });
    const source = readFileSync(`.${path.slice(0, -1)}.md`, 'utf8');
    const page = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title} | Engineering Handbook | ${name}</title>
    <meta name="description" content="${title} — ${summary}">
    <link rel="canonical" href="${new URL(path, home)}">
    <link rel="stylesheet" href="/style.css">
    <link rel="stylesheet" href="/handbook.css">
  </head>
  <body>
    <nav><a href="/">${name}</a> / Handbook / <span>${topic} / ${String(index + 1).padStart(2, '0')}</span></nav>
    <main>
${markdown.parse(source)}
    </main>
  </body>
</html>
`;
    mkdirSync('dist' + path, { recursive: true });
    writeFileSync('dist' + path + 'index.html', page);
  }
}
