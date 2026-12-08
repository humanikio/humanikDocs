import { PebbleMark, type PebbleName } from '@/components/pebble-mark';

/**
 * The documentation sections, shared by DocsHeader (pills, and the dropdown from md to xl) and
 * MobileSectionMenu (the phone drawer). The row itself moved into docs-header.tsx on 2026-11-27.
 *
 * **These are product areas, not document types.** "Get started" used to sit
 * here, which made it a peer of "API reference" when it is really the first
 * group *inside* the platform section. Renaming it to the product name puts the
 * sections on the same footing, and the reading order is: what it is, where it
 * runs, who may do what, your own hardware.
 *
 * Humanik Cloud became its own section on 2026-11-28. It runs the machines behind offices, cloud
 * browsers and web services, so it is a product area with its own role rather than one topic among
 * the HumanikOS pages. It carries its brand mark (`icon`), shown in the pill, the dropdown, the phone
 * menu and the banner at the top of its sidebar (SectionBanner). HumanikOS still lists it, as a link,
 * where it used to sit, so nobody reading HumanikOS loses the way in.
 *
 * The API reference is deliberately not in this list — it is rendered apart, on
 * the right, because it is a different kind of document rather than another
 * product area.
 *
 * Active state cannot use Fumadocs' `active: 'nested-url'`, because that cannot
 * express "active for /docs except when a more specific section matches" and
 * would leave HumanikOS lit while you read the API reference. Matching
 * therefore runs longest-URL-first, independently of display order.
 */
export type Section = {
  text: string;
  url: string;
  /** A product's brand mark (a transparent PNG in public/), shown next to its name. */
  icon?: string;
  /**
   * A pebble mark instead of a PNG: the exact icon the app uses for this thing
   * (src/components/pebble-mark.tsx, copied from hos-frontend). A section sets one or the other,
   * never both.
   */
  mark?: PebbleName;
  /** One line for the section banner at the top of the sidebar. Only sections with an icon have one. */
  blurb?: string;
};

export const SECTIONS: Section[] = [
  { text: 'HumanikOS', url: '/docs' },
  {
    text: 'Humanik Cloud',
    url: '/docs/cloud',
    icon: '/humanikCloud-mark.png',
    blurb: 'Runs the machines behind offices, cloud browsers and web services.',
  },
  { text: 'Humanik IAM', url: '/docs/access-control' },
  { text: 'Devices', url: '/docs/devices' },
];

/**
 * Sections with their own sidebar and banner (drillSectionFor), a superset of the header's
 * SECTIONS (2026-12-07). Humi and Workplaces get the same "own product" sidebar, banner and drill
 * animation Humanik Cloud has, without a pill in the header or the phone drawer: they are read from
 * inside HumanikOS (the Infrastructure / Building with HumanikOS groups in content/docs/meta.json),
 * not offered as a peer product area the way Cloud, IAM and Devices are. If that ever changes, move
 * the entry from here into SECTIONS instead: nothing else needs to change.
 *
 * Both carry a pebble `mark` rather than an `icon`, so the mark beside "Workplaces" in the docs is
 * the same drawing as the one beside Workplaces in the app's own nav.
 */
const HUMI: Section = {
  text: 'Humi',
  url: '/docs/humi',
  mark: 'person',
  blurb: 'Your AI employees: what one is, its mind, skills, plugins and vault, wherever it runs.',
};
const WORKPLACES: Section = {
  text: 'Workplaces',
  url: '/docs/workplaces',
  mark: 'office',
  blurb: 'Where a huma runs: managed agents or an office, and the machines it can think with.',
};
export const SIDEBAR_SECTIONS: Section[] = [...SECTIONS, HUMI, WORKPLACES];

/** The brand mark beside a section name. Decorative: the name is always next to it. */
export function SectionIcon({ section, className }: { section: Section; className?: string }) {
  if (section.mark) return <PebbleMark name={section.mark} className={className ?? 'size-4 shrink-0'} />;
  if (!section.icon) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={section.icon} alt="" aria-hidden draggable={false} className={className ?? 'size-4 shrink-0 object-contain'} />
  );
}

/**
 * Added to section links in the HumanikOS tree (layout.tsx). Without it, /docs/cloud matched the
 * HumanikOS link first and kept the HumanikOS sidebar (2026-12-01; see section-drill.tsx).
 */
export const SECTION_LINK_SUFFIX = '#section';

/** The real page URL behind a tree link carrying the suffix. */
export function stripSectionSuffix(url: string) {
  return url.endsWith(SECTION_LINK_SUFFIX) ? url.slice(0, -SECTION_LINK_SUFFIX.length) : url;
}

/** A section with its own sidebar: today, every section with a brand mark (header pill or not). */
export function drillSectionFor(url: string): Section | undefined {
  const bare = url.endsWith(SECTION_LINK_SUFFIX) ? url.slice(0, -SECTION_LINK_SUFFIX.length) : url;
  return SIDEBAR_SECTIONS.find((s) => (s.icon || s.mark) && s.url === bare);
}

/**
 * The section a page belongs to, when the page is inside one but is not the section's own landing
 * page. Used by the HumanikOS sidebar to draw a section's main pages underneath its card, so
 * "Managed agents" and "Offices" are readable without opening Workplaces first (2026-12-07).
 */
export function sectionOwning(url: string): Section | undefined {
  const bare = stripSectionSuffix(url);
  return SIDEBAR_SECTIONS.find((s) => (s.icon || s.mark) && bare.startsWith(`${s.url}/`));
}

export const REFERENCE: Section = { text: 'API reference', url: '/docs/api-reference' };

const BY_SPECIFICITY = [...SIDEBAR_SECTIONS, REFERENCE].sort((a, b) => b.url.length - a.url.length);

/** The section the reader is in: the most specific URL that prefixes the path. */
export function activeSectionUrl(pathname: string) {
  return BY_SPECIFICITY.find((s) => pathname.startsWith(s.url))?.url;
}
