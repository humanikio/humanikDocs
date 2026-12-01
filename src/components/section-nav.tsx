/**
 * The documentation sections, shared by DocsHeader (pills, and the dropdown from md to 2xl) and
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
  { text: 'Access Control (IAM)', url: '/docs/access-control' },
  { text: 'Devices', url: '/docs/devices' },
];

/** The brand mark beside a section name. Decorative: the name is always next to it. */
export function SectionIcon({ section, className }: { section: Section; className?: string }) {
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

/** A section with its own sidebar: today, every section with a brand mark. */
export function drillSectionFor(url: string): Section | undefined {
  const bare = url.endsWith(SECTION_LINK_SUFFIX) ? url.slice(0, -SECTION_LINK_SUFFIX.length) : url;
  return SECTIONS.find((s) => s.icon && s.url === bare);
}

export const REFERENCE: Section = { text: 'API reference', url: '/docs/api-reference' };

const BY_SPECIFICITY = [...SECTIONS, REFERENCE].sort((a, b) => b.url.length - a.url.length);

/** The section the reader is in: the most specific URL that prefixes the path. */
export function activeSectionUrl(pathname: string) {
  return BY_SPECIFICITY.find((s) => pathname.startsWith(s.url))?.url;
}
