import { loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { statusBadgesPlugin } from 'fumadocs-core/source/status-badges';
import { MethodBadge } from '@/components/method-badge';
import { docsContentRoute, docsImageRoute, docsRoute } from './shared';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { openapiPlugin } from 'fumadocs-openapi/server';
import { apis } from './openapi';
import { PebbleMark, PEBBLE_GLYPHS, type PebbleName } from '@/components/pebble-mark';
import { PRODUCT_MARKS, type ProductMarkName } from '@/components/product-marks';

/**
 * A page whose frontmatter says `icon: pebble-cloud` (or pebble-office, pebble-devices, pebble-person)
 * gets the app's own pebble mark beside its sidebar row, the same mark the console shows for that
 * thing (src/components/pebble-mark.tsx, copied from hos-frontend). Runs before lucideIconsPlugin,
 * which then leaves the already drawn mark alone. `pebbleNameOf` is also read by the page title.
 */
export function pebbleNameOf(icon: unknown): PebbleName | null {
  if (typeof icon !== 'string' || !icon.startsWith('pebble-')) return null;
  const name = icon.slice('pebble-'.length);
  return name in PEBBLE_GLYPHS ? (name as PebbleName) : null;
}

/**
 * `icon: mark-cloudHands` (or mark-tether, mark-customPlugins) draws a product mark instead
 * (src/components/product-marks.tsx). Read by the sidebar plugin below and by the page title.
 */
export function productMarkOf(icon: unknown): ProductMarkName | null {
  if (typeof icon !== 'string' || !icon.startsWith('mark-')) return null;
  const name = icon.slice('mark-'.length);
  return name in PRODUCT_MARKS ? (name as ProductMarkName) : null;
}

function pebbleIconsPlugin() {
  const replace = <T extends { icon?: unknown }>(node: T): T => {
    const name = pebbleNameOf(node.icon);
    if (name) (node as { icon?: unknown }).icon = <PebbleMark name={name} />;
    const mark = productMarkOf(node.icon);
    if (mark) {
      const Mark = PRODUCT_MARKS[mark];
      (node as { icon?: unknown }).icon = <Mark size={16} />;
    }
    return node;
  };
  return { name: 'humanik:pebble-icons', transformPageTree: { file: replace, folder: replace, separator: replace } };
}

/**
 * `pageSchema` is a Zod object, so it strips any frontmatter key it does not
 * declare. Endpoint pages carry `status: POST` for the sidebar method badge,
 * which would be silently dropped. Passing it through explicitly keeps the
 * validation `pageSchema` provides and adds the one field we need.
 */
const docsPageSchema = pageSchema.extend({
  status: pageSchema.shape.icon,
});

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: docsPageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

/**
 * One virtual page set per system, merged with the hand written MDX. Nothing is
 * written to `content/` — pages exist only at build time, so the spec stays the
 * single source of truth and there is no generated output to edit by mistake.
 *
 * `groupBy: 'tag'` turns each spec's tags into sidebar section headings. The
 * per-system folder comes from each server's own `baseDir` (see openapi.ts).
 */
const openapiPageSets = await Promise.all(
  apis.map(({ server, baseDir }) =>
    server.staticSource({
      baseDir,
      groupBy: 'tag',
      meta: { folderStyle: 'separator' },
    }),
  ),
);

const mdxPages = docs.toFumadocsSource();

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader({
  baseUrl: docsRoute,
  source: {
    files: [...mdxPages.files, ...openapiPageSets.flatMap((set) => set.files)],
  },
  plugins: [
    pebbleIconsPlugin(),
    lucideIconsPlugin(),
    // Endpoint pages carry `status: POST` (or GET, PATCH, DELETE) in frontmatter.
    // This renders it as a colour coded method badge in the sidebar.
    statusBadgesPlugin({
      renderBadge: (status) => <MethodBadge method={status} />,
    }),
    // ONE plugin, not one per server. `server.loaderPlugin()` appends a method
    // badge to every generated page, so registering it per system rendered the
    // badge once per system — three servers, three badges on every row. The
    // standalone plugin is server agnostic and does the job once.
    openapiPlugin(),
  ],
});

export function getPageImageUrl(page: (typeof source)['$inferPage']) {
  const segments = [...page.slugs, 'image.png'];

  return {
    segments,
    url: '/' + [page.locale, ...docsImageRoute.split('/'), ...segments].filter(Boolean).join('/'),
  };
}

export function getPageMarkdownUrl(page: (typeof source)['$inferPage']) {
  const segments = [...page.slugs, 'content.md'];

  return {
    segments,
    url: '/' + [page.locale, ...docsContentRoute.split('/'), ...segments].filter(Boolean).join('/'),
  };
}

/**
 * Drop source comments (`{/* ... *\/}` and `<!-- ... -->`) from the plain-text copy of a page.
 * The web page hides them, but `getText('processed')` keeps them, so an internal note left in a
 * page used to reach /llms-full.txt, /llms.mdx/... and every AI that reads them, including
 * Nova's docs reader (2026-11-26: draft notes on the HumaDocs pages read as "not live").
 * Fenced code blocks are left alone, so a code example that shows a comment stays intact.
 */
export function stripSourceComments(text: string): string {
  return text
    .split(/(^```[\s\S]*?^```)/m)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(/\{\/\*[\s\S]*?\*\/\}\n?/g, '').replace(/<!--[\s\S]*?-->\n?/g, '')))
    .join('');
}

export async function getLLMText(page: (typeof source)['$inferPage']) {
  // Only MDX pages carry `getText`. Generated OpenAPI pages have no markdown
  // source, so they contribute their title and description rather than a body.
  const data = page.data as { getText?: (mode: 'processed') => Promise<string> };
  const processed = stripSourceComments(data.getText ? await data.getText('processed') : (page.data.description ?? ''));

  return `# ${page.data.title} (${page.url})

${processed}`;
}
