import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import { work } from '../work-profile.mjs';

const text = JSON.stringify(work, null, 2);
const title = 'Work with ' + work.name;
const description = 'Read Fabien Gréard’s services, USD day rate, project examples and contact details.';

const handler = createMcpHandler(() => {
  const server = new McpServer({ name: 'fabiengreard', version: '1.0.0', websiteUrl: work.website });

  server.registerTool(work.mcp.tool, {
    title,
    description,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  }, async () => ({ content: [{ type: 'text', text }], structuredContent: work }));

  server.registerResource('work-profile', work.profile, {
    title, description, mimeType: 'application/json',
  }, async uri => ({ contents: [{ uri: uri.href, mimeType: 'application/json', text }] }));

  return server;
}, { maxRequestBodySize: 64 * 1024 });

export default {
  async fetch(request) {
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(work.website).origin && origin !== new URL(request.url).origin) {
      return new Response('Forbidden', { status: 403 });
    }
    return handler.fetch(request);
  },
};
