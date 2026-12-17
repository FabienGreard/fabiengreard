import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const home = 'https://fabiengreard.com/';
const name = 'Fabien Gréard';
const handle = '@FabienGreard';
const x = `https://x.com/${handle.slice(1)}`;

const intro = [
  'I’m a software engineer and founder. These days I’m building Foule and writing code with Codex and Claude.',
  'I’ve worked at Omi, Cajoo (later Flink), SeLoger and Orange. I also co-founded Roooffer and mentored web developers at OpenClassrooms.',
  'I think AI is the only way we have left to get our time back and focus on what matters most. For me, that’s human connection.',
];

const projects = [
  ['Foule', 'https://foule.me/en', 'A bio page for sales and bookings'],
  ['TouchGrassBar', 'https://touchgrassbar.com/', 'Codex and Claude limits on macOS'],
  ['Samedi', 'https://getsamedi.com/', 'Matches receipts to bank payments'],
  ['Baton', 'https://github.com/FabienGreard/baton', 'Tools for coordinating Codex agents'],
  ['SyncFit AI', 'https://apps.apple.com/app/syncfit-ai/id6751171805', 'Workout log and AI coach for iOS'],
];

const github = 'https://github.com/FabienGreard/';
const otherProjects = [
  ['X Hero Siege', github + 'x-hero-siege', 'A co-op action RPG in the browser'],
  ['AstroChart', 'https://astrochart-red.vercel.app/', 'A birth chart calculator'],
  ['markdown-it-rn', github + 'markdown-it-rn', 'Markdown rendering for React Native'],
  ['Game of Life', 'https://game-of-life-rouge.vercel.app/', 'Conway’s Game of Life on a 30×30 grid'],
  ['Kirby', github + 'kirby-boilerplate', 'A React starter with tests and CI'],
  ['Taleur', github + 'taleur', 'A meeting scheduler'],
  ['RequestWatcher', github + 'RequestWatcher', 'Time and memory use for serverless functions'],
  ['Aix Talks', github + 'pwa-aixtalks', 'A step-by-step PWA demo for a talk'],
  ['fakeStoreJs', github + 'fakeStoreJs', 'Mock data stores for JavaScript'],
  ['cnys', github + 'cnys', 'Sync files over SSH as they change'],
  ['RWC', github + 'RWC', 'A JavaScript compiler built with Babel'],
  ['DetectCocaPy', github + 'DetectCocaPy', 'A Raspberry Pi robot with computer vision'],
  ['Esports Moments', github + 'esports-moments', 'A collection of esports highlights'],
];

const skills = [
  ['loop', 'Coordinate tasks and review results'],
  ['implement', 'Turn a spec into tested code'],
  ['ship-it', 'Verify a change from PR to release'],
  ['go-deeper', 'Rewrite a prompt for more depth'],
].map(([name, summary]) => [name, `/skills/${name}/SKILL.md`, summary]);

const sections = [
  ['Things I build', projects],
  ['Agent skills I use most', skills],
  ['Other things I’ve built', otherProjects],
];

const profile = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: home,
  mainEntity: {
    '@type': 'Person',
    '@id': home + '#me',
    name,
    alternateName: handle,
    jobTitle: 'Software engineer',
    url: home,
    sameAs: [x],
    description: intro.join(' '),
  },
  mentions: [...projects, ...otherProjects].map(([name, url, description]) => ({
    '@type': 'CreativeWork',
    name, url, description,
    creator: { '@id': home + '#me' },
  })),
};

// All text comes from the same lists in HTML and Markdown.
function html(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
}

const page = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${html(name)}</title>
    <meta name="description" content="${html(intro[0])} My projects and the agent skills I use most.">
    <link rel="canonical" href="${home}">
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon/favicon-16x16.png">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon/favicon-32x32.png">
    <link rel="apple-touch-icon" sizes="180x180" href="/favicon/apple-touch-icon.png">
    <link rel="manifest" href="/favicon/site.webmanifest">
    <link rel="stylesheet" href="/style.css">
    <link rel="alternate" type="text/plain" href="/llms.txt" title="Plain text">
    <script type="application/ld+json">${JSON.stringify(profile).replaceAll('<', '\\u003c')}</script>
  </head>
  <body>
    <main>
      <h1><span aria-hidden="true"># </span>${html(name)}</h1>
${intro.map(text => `      <p>${html(text)}</p>`).join('\n')}
      <a href="${x}" rel="me">${handle} on X</a>
${sections.map(([title, items]) => `
      <h2><span aria-hidden="true">## </span>${html(title)}</h2>
      <ul>
${items.map(([label, url, summary]) =>
  `        <li><a href="${html(url)}">${html(label)}</a> <span>${html(summary)}</span></li>`
).join('\n')}
      </ul>`).join('\n')}
    </main>
    <footer>
      <a href="/llms.txt">llms.txt</a>
      <a href="/.well-known/agent-skills/index.json">skills index</a>
    </footer>
  </body>
</html>
`;

const markdown = [
  `# ${name}`,
  `> ${intro[0]}`,
  ...intro.slice(1),
  `[Website](${home}) · [${handle} on X](${x})`,
  ...sections.flatMap(([title, items]) => [
    `## ${title}`,
    items.map(([label, url, summary]) =>
      `- [${label}](${url}) — ${summary}`
    ).join('\n'),
  ]),
].join('\n\n');

// Each entry describes a standalone SKILL.md, with a digest of the bytes we serve.
const index = {
  $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
  skills: skills.map(([name, url]) => {
    const file = readFileSync('public' + url, 'utf8');
    const header = file.replaceAll('\r\n', '\n').split('---\n')[1];
    const description = header?.match(/^description: (.+)$/m)?.[1];
    if (!description || !header.split('\n').includes('name: ' + name)) {
      throw new Error(`Invalid name or description in ${url}`);
    }
    const digest = 'sha256:' + createHash('sha256').update(file).digest('hex');
    return { name, description, type: 'skill-md', url, digest };
  }),
};

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[home, ...index.skills.map(skill => new URL(skill.url, home))].map(
  url => `  <url><loc>${url}</loc></url>`
).join('\n')}
</urlset>
`;

rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });
cpSync('public/favicon/favicon.ico', 'dist/favicon.ico');
writeFileSync('dist/index.html', page);
writeFileSync('dist/sitemap.xml', sitemap);
writeFileSync('dist/llms.txt', markdown + '\n');
mkdirSync('dist/.well-known/agent-skills', { recursive: true });
writeFileSync('dist/.well-known/agent-skills/index.json', JSON.stringify(index, null, 2) + '\n');
