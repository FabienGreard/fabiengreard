import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import app from './api/mcp.js';
import { work } from './work-profile.mjs';

const read = file => readFileSync('dist/' + file, 'utf8');

test('skills stay discoverable by agents but out of search results', () => {
  const catalog = '/.well-known/agent-skills/index.json';
  const { skills } = JSON.parse(read(catalog.slice(1)));
  const sitemap = read('sitemap.xml');
  assert.ok(sitemap.includes(`<loc>${work.website}</loc>`));
  assert.doesNotMatch(sitemap, /\/skills\/|\/agent-skills\//);
  assert.ok(skills.length > 0);
  for (const { url } of skills) {
    assert.match(url, /^\/skills\/[^/]+\/SKILL\.md$/);
    assert.ok(read('index.html').includes(`href="${url}"`));
    assert.ok(read(url.slice(1)).length > 0);
  }
  const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8'));
  for (const path of ['/skills/:name/SKILL.md', catalog]) {
    const rule = headers.find(({ source }) => source === path);
    assert.ok(rule?.headers.some(({ key, value }) =>
      key.toLowerCase() === 'x-robots-tag' && value === 'noindex'), path);
  }
});

test('social cards use the full-size PNG and the surprise loads only on demand', () => {
  const page = read('index.html');
  const png = readFileSync('dist/og.png');
  assert.equal(png.toString('ascii', 1, 4), 'PNG');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
  for (const tag of ['og:image', 'twitter:image']) {
    assert.ok(page.includes(`"${tag}" content="${work.website}og.png"`));
  }
  assert.doesNotMatch(page, /<video[^>]*\bsrc=|<source\b|youtube\.com/i);
  for (const file of ['work-with-me.json', 'llms.txt', 'sitemap.xml']) {
    assert.doesNotMatch(read(file), /rickroll|git roll/i);
  }
});

test('HTML, structured data and plain text agree with the work profile', () => {
  const page = read('index.html');
  const person = JSON.parse(page.match(/application\/ld\+json">(.+?)<\/script>/)[1]).mainEntity;
  assert.deepEqual(JSON.parse(read('work-with-me.json')), work);
  assert.equal(person.email, work.contact.email);
  assert.deepEqual(person.alumniOf, work.previousCompanies.map(company => ({ '@type': 'Organization', ...company })));
  for (const { name, url } of work.previousCompanies) {
    assert.ok(page.includes(`<a href="${url}">${name}</a>`));
    assert.ok(read('llms.txt').includes(`[${name}](${url})`));
  }
  const price = person.makesOffer.priceSpecification;
  assert.equal(price.price, work.rate.amount);
  assert.equal(price.priceCurrency, work.rate.currency);
  assert.equal(price.unitText, work.rate.unit);
  for (const body of [page, read('llms.txt')]) {
    for (const value of [...Object.values(work.contact), ...work.services, work.mcp.url]) {
      assert.ok(body.includes(value), value);
    }
  }
});

async function rpc(method, params = {}) {
  const response = await app.fetch(new Request(work.mcp.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  }));
  assert.equal(response.status, 200);
  const body = await response.text();
  const message = JSON.parse(body.match(/^data: (.*)$/m)?.[1] ?? body);
  assert.equal(message.error, undefined);
  return message.result;
}

test('the only MCP tool is read-only and matches the resource', async () => {
  const { tools } = await rpc('tools/list');
  assert.deepEqual(tools.map(tool => tool.name), [work.mcp.tool]);
  assert.equal(tools[0].annotations.readOnlyHint, true);
  const result = await rpc('tools/call', { name: work.mcp.tool, arguments: {} });
  assert.deepEqual(result.structuredContent, work);
  const { contents } = await rpc('resources/read', { uri: work.profile });
  assert.deepEqual(JSON.parse(contents[0].text), work);
});

test('DNS is discoverable and its diagram works without client scripts', () => {
  const path = '/handbook/dns/';
  assert.ok(read('index.html').includes(`href="${path}"`));
  assert.ok(read('llms.txt').includes(`[DNS](${path})`));
  assert.ok(read('sitemap.xml').includes(`<loc>${new URL(path, work.website)}</loc>`));
  const page = read('handbook/dns/index.html');
  assert.match(page, /<h1>DNS<\/h1>/);
  assert.match(page, /<svg[\s\S]*Final answer cached[\s\S]*Cold lookup[\s\S]*<\/svg>/);
  assert.doesNotMatch(page, /<script|@import|sequenceDiagram/);
  assert.equal(page.match(/<details>/g)?.length, 8);
  for (const question of [
    'If my hosting provider changes its IP, do I need to update my CNAME?',
    'Does DNSSEC encrypt my DNS queries?',
    'Why minimize the query name?',
    'How does a resolver find the IP of a name server?',
  ]) {
    assert.ok(page.includes(`<summary>${question}</summary>`), question);
  }
  assert.equal(page.match(/<table>/g)?.length, 2);
});
