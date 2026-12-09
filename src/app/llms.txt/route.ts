import { source } from '@/lib/source';
import { llms } from 'fumadocs-core/source';
import humiMeta from '../../../content/docs/humi/meta.json';
import workplacesMeta from '../../../content/docs/workplaces/meta.json';
import managedAgentsMeta from '../../../content/docs/managed-agents/meta.json';
import devicesMeta from '../../../content/docs/devices/meta.json';
import cloudMeta from '../../../content/docs/cloud/meta.json';
import novaMeta from '../../../content/docs/nova/meta.json';
import humachatMeta from '../../../content/docs/humachat/meta.json';
import signingMeta from '../../../content/docs/signing/meta.json';
import pluginsMeta from '../../../content/docs/plugins/meta.json';
import appMeta from '../../../content/docs/app/meta.json';
import accessControlMeta from '../../../content/docs/access-control/meta.json';
import apiReferenceMeta from '../../../content/docs/api-reference/meta.json';

export const revalidate = false;

/**
 * The docs index, read by people's AI tools and by Nova (hos-api `src/lib/docs`).
 *
 * `llms(source).index()` only walks the main sidebar tree. A folder whose meta.json has
 * `"root": true` is its own sidebar, so the main tree lists it as one link and none of its
 * pages. Every root section is appended here in its own meta.json order. Access control,
 * Devices and the API reference were added on 2026-10-14, Humanik Cloud on 2026-11-28, and
 * Humi, Workplaces, Managed agents, Nova, HumaChat, HumaDocs, Custom Plugins and the
 * Humanik app on 2026-12-08. A new root section must be added to SECTIONS, or its pages are missing here.
 *
 * The API reference lists one page per system, not the ~400 generated endpoint
 * pages: endpoint pages have no markdown body, and each system page links them.
 */

type Page = ReturnType<typeof source.getPages>[number];

const OVERVIEW = `> The public documentation for HumanikOS, the operating system for an organisation's AI agents.
> In Humanik one AI agent is called a huma (plural humi). A huma has its own identity, memory,
> skills, plugins and secrets, and it runs in a workplace: on managed agents (run by Humanik
> Cloud, with no machine of its own) or on an office (a machine of its own on Humanik Cloud).
> A huma can also think with a machine you own, through Tether. Older pages and the console may
> still say "employee" or "AI employee" for a huma.

What is in these docs:
- First steps: what HumanikOS is, a first API request, and API keys.
- Humi: what a huma is, what belongs to it, its identity and states, and copying one.
- Workplaces: where a huma runs (managed agents or an office), and moving a huma between them.
- Managed agents: how Humanik Cloud runs a huma with no machine of its own, one turn step by step,
  approvals, billing and fallback, limits and security.
- Tether: "Your machine thinks. Humanik acts." A huma thinks with a computer you own (Tether Model
  or Tether Runtime) while its tool calls, secrets and permission checks stay in Humanik Cloud
  (Cloud Hands). Run modes, frameworks, fallback, limits and billing.
- Humanik app: the desktop app for macOS and Windows. It runs Tether on this computer and lets you
  chat with your humi. Installing it and humanikd, first steps, its screens, updating, uninstalling
  and troubleshooting.
- Humanik Cloud: the hosting part of HumanikOS. It runs the managed agents service, the machines
  behind offices, cloud browsers and web services you deploy from GitHub: sizes, pricing, sleep
  and scaling, deploys, secrets, scheduled requests and reliability.
- Products: Nova (each person's own assistant, and what it asks you to approve), HumaChat (direct
  messages, groups and channels with people and humi), HumaDocs (documents and signing) and
  Humanik Custom Plugins (connecting other systems' APIs to a huma).
- Building with HumanikOS: workspaces, connected agents, contacts, phone, calendars, the bulletin,
  data (namespaces, tables, files), workflows, notifications, delegation, models, and billing and
  budgets.
- Platform behaviour: the response format, errors, pagination and rate limits.
- The Humanik IAM layer (Humanik Identity and Access Management): the permission system Humanik built to check every request to your account. Roles, permissions (including the huma and vault actions), workspaces, service accounts and how Nova acts for you.
- API reference: one page per system, each with its permissions and its endpoints.

Every page is also available as markdown at /llms.mdx/docs/<path>/content.md.`;

function line(page: Page, indent = ''): string {
  const description = page.data.description?.trim();
  const link = `[${page.data.title}](${page.url})`;
  return description ? `${indent}- ${link}: ${description}` : `${indent}- ${link}`;
}

function section(dir: string, meta: { title?: string; description?: string; pages?: string[] }): string {
  const pages = source.getPages().filter((p) => p.slugs[0] === dir);
  const bySlug = new Map(pages.map((p) => [p.slugs.slice(1).join('/') || 'index', p]));
  const out = [`\n- **${meta.title ?? dir}**`];

  for (const name of meta.pages ?? []) {
    const separator = /^---(.*)---$/.exec(name);
    if (separator) {
      out.push(`  - ${separator[1]}`);
      continue;
    }
    // A folder entry (an API system) is listed by its own index page.
    const page = bySlug.get(name) ?? bySlug.get(`${name}/index`) ?? bySlug.get(name.replace(/\/index$/, ''));
    if (page) out.push(line(page, separatorOpen(out) ? '    ' : '  '));
  }
  return out.join('\n');
}

// Pages under a separator heading are indented one level further.
function separatorOpen(out: string[]): boolean {
  for (let i = out.length - 1; i >= 1; i--) {
    if (out[i].startsWith('  - ') && !out[i].includes('](')) return true;
  }
  return false;
}

/** Every root section, in the order the main sidebar lists them. */
const SECTIONS: [string, { title?: string; pages?: string[] }][] = [
  ['humi', humiMeta],
  ['workplaces', workplacesMeta],
  ['managed-agents', managedAgentsMeta],
  ['devices', devicesMeta],
  ['app', appMeta],
  ['cloud', cloudMeta],
  ['nova', novaMeta],
  ['humachat', humachatMeta],
  ['signing', signingMeta],
  ['plugins', pluginsMeta],
  ['access-control', accessControlMeta],
  ['api-reference', apiReferenceMeta],
];

export function GET() {
  const main = llms(source).index();
  const [title, ...rest] = main.split('\n');
  const body = [
    title,
    '',
    OVERVIEW,
    rest.join('\n'),
    ...SECTIONS.map(([dir, meta]) => section(dir, meta)),
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
