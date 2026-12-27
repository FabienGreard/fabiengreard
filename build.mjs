import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

import { lessons, buildHandbook } from './handbook.mjs';
import { home, name, handle, x, work, projects, otherProjects } from './work-profile.mjs';

const { rate, contact, services, previousCompanies } = work;
const companyList = new Intl.ListFormat('en-GB');
const dayRate = 'US$' + rate.amount.toLocaleString('en-US') + ' per ' + rate.unit;
const title = name + ' | AI Engineer | Product Engineer & Hands-on CTO';
const card = home + 'og.png';
const video = 'https://litev4.github.io/rickroll/rickroll.mp4';
const cardAlt = name + ' — Product engineer & hands-on CTO, with a wizard beside his name';
const summary = `I help founders build products, AI agents and automated workflows as a hands-on CTO or full-stack engineer. ${dayRate}. Based in France.`;

const intro = [
  'I’m a software engineer and founder. I code with Codex and Claude.',
  'I think AI is the only way we have left to get our time back and focus on what matters most. For me, that’s human connection.',
];

const skills = [
  ['loop', 'Coordinate tasks and review results'],
  ['implement', 'Turn a spec into tested code'],
  ['ship-it', 'Verify a change from PR to release'],
  ['go-deeper', 'Rewrite a prompt for more depth'],
].map(([name, summary]) => [name, `/skills/${name}/SKILL.md`, summary]);

const sections = [
  ['Things I’m currently building', projects],
  ['Agent skills I use most', skills],
  ['Engineering handbook', lessons.map(({ title, path, summary }) => [title, path, summary])],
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
    sameAs: [x, contact.linkedin],
    email: contact.email,
    knowsLanguage: work.languages,
    alumniOf: previousCompanies.map(company => ({ '@type': 'Organization', ...company })),
    knowsAbout: [...work.expertise, work.preferredStack],
    makesOffer: {
      '@type': 'Offer',
      url: home + '#work-with-me',
      itemOffered: {
        '@type': 'Service',
        name: 'Product engineering, CTO services and AI development',
        description: services.join(' '),
        provider: { '@id': home + '#me' },
      },
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: rate.amount, priceCurrency: rate.currency, unitCode: 'DAY', unitText: rate.unit,
      },
    },
    description: intro.join(' '),
  },
  mentions: work.projects.map(project => ({
    '@type': 'CreativeWork',
    ...project,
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
    <meta name="google-site-verification" content="8tVkc6XwXQHFkE3Zh8DMuud091oLAJh5vahu7YrghVQ">
    <meta name="msvalidate.01" content="C7C8733C65D9A164ED57C2D69DAF89B4">
    <title>${html(title)}</title>
    <meta name="description" content="${html(summary)}">
    <meta property="og:type" content="profile">
    <meta property="og:title" content="${html(title)}">
    <meta property="og:description" content="${html(summary)}">
    <meta property="og:url" content="${home}">
    <meta property="og:image" content="${card}">
    <meta property="og:image:type" content="image/png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${html(cardAlt)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:image" content="${card}">
    <meta name="twitter:image:alt" content="${html(cardAlt)}">
    <meta name="twitter:creator" content="${handle}">
    <link rel="describedby" type="application/json" href="/work-with-me.json">
    <link rel="canonical" href="${home}">
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon/favicon-16x16.png">
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon/favicon-32x32.png">
    <link rel="apple-touch-icon" sizes="180x180" href="/favicon/apple-touch-icon.png">
    <link rel="manifest" href="/favicon/site.webmanifest">
    <link rel="stylesheet" href="/style.css">
    <link rel="alternate" type="text/plain" href="/llms.txt" title="Plain text">
    <script type="module" src="/console.js"></script>
    <script type="application/ld+json">${JSON.stringify(profile).replaceAll('<', '\\u003c')}</script>
  </head>
  <body>
    <main>
      <header>
        <a href="${video}" rel="nofollow noreferrer" aria-label="Play a surprise video" title="git roll">#</a>
        <h1>${html(name)}</h1>
      </header>
${intro.map(text => `      <p>${html(text)}</p>`).join('\n')}
      <p>Previously at ${companyList.format(previousCompanies.map(({ name, url }) => `<a href="${html(url)}">${html(name)}</a>`))}.</p>
      <section aria-labelledby="work-with-me">
        <h2 id="work-with-me"><span aria-hidden="true">## </span>Work with me</h2>
${services.map(text => `        <p>${html(text)}</p>`).join('\n')}
        <dl>
          <dt>Rate</dt><dd>${dayRate}</dd>
          <dt>Based in</dt><dd>${work.location} · ${work.languages.join(' / ')}</dd>
          <dt>Preferred stack</dt><dd>${work.preferredStack}</dd>
          <dt>Contact</dt><dd><a href="mailto:${contact.email}">${contact.email}</a> <span class="separator">·</span> <a href="${contact.linkedin}" rel="me">LinkedIn</a> <span class="separator">·</span> <a href="${x}" rel="me">${handle} on X</a></dd>
          <dt>GET</dt><dd><a href="/work-with-me.json">/work-with-me.json</a></dd>
          <dt>MCP</dt><dd><code>${work.mcp.url}</code></dd>
        </dl>
      </section>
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
    <dialog aria-label="Secret terminal" data-nosnippet>
      <form method="dialog" class="bar">
        <span>fabien@home ~/1987</span>
        <button autofocus>[close]</button>
      </form>
      <div class="screen">
        <video playsinline controls crossorigin="anonymous" aria-label="Rick Astley — Never Gonna Give You Up"></video>
        <pre aria-hidden="true" hidden></pre>
      </div>
      <p class="offline" hidden>Video unavailable. <a href="${video}" rel="nofollow noreferrer">Open the MP4</a>.</p>
      <output aria-live="polite"></output>
      <div class="commands"></div>
      <form class="prompt">
        <label for="command">$</label>
        <input id="command" aria-label="Terminal command" placeholder="type a command" maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false">
        <button>run</button>
      </form>
    </dialog>
  </body>
</html>
`;

const markdown = [
  `# ${name}`,
  `> ${intro[0]}`,
  ...intro.slice(1),
  `Previously at ${companyList.format(previousCompanies.map(({ name, url }) => `[${name}](${url})`))}.`,
  '## Work with me',
  ...services,
  `${dayRate}. Based in ${work.location}. Languages include ${work.languages.join(' and ')}. My preferred stack is ${work.preferredStack}.`,
  work.inquiry,
  [
    `- [Email ${contact.email}](mailto:${contact.email})`,
    `- [LinkedIn](${contact.linkedin})`,
    `- [${handle} on X](${x})`,
    `- [Work profile](${work.profile}) — services, day rate, projects and contact details`,
    `- [MCP endpoint](${work.mcp.url}) — Streamable HTTP, read-only tool ${work.mcp.tool}`,
  ].join('\n'),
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
  <url><loc>${home}</loc></url>
${lessons.map(({ path }) => `  <url><loc>${new URL(path, home)}</loc></url>`).join('\n')}
</urlset>
`;

rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });
cpSync('public/favicon/favicon.ico', 'dist/favicon.ico');
writeFileSync('dist/index.html', page);
buildHandbook();
writeFileSync('dist/work-with-me.json', JSON.stringify(work, null, 2) + '\n');
writeFileSync('dist/sitemap.xml', sitemap);
writeFileSync('dist/llms.txt', markdown + '\n');
mkdirSync('dist/.well-known/agent-skills', { recursive: true });
writeFileSync('dist/.well-known/agent-skills/index.json', JSON.stringify(index, null, 2) + '\n');
