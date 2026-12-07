'use client';

import { useLayoutEffect, useRef, type MouseEvent } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type * as PageTree from 'fumadocs-core/page-tree';
import { SidebarItem as BaseSidebarItem, useFolderDepth } from 'fumadocs-ui/components/sidebar/base';
import { ChevronRight, Layers } from 'lucide-react';
import { cn } from '@/lib/cn';
import {
  SectionIcon,
  activeSectionUrl,
  drillSectionFor,
  sectionOwning,
  stripSectionSuffix,
  type Section,
} from '@/components/section-nav';

/**
 * Moving into and out of a section that is its own product (Humanik Cloud), 2026-12-01.
 *
 * Modelled on the CRM "focus mode" in hos-frontend (src/components/workspace/workspace-sidebar.tsx):
 * the row you click travels to the top of the sidebar, then that section's pages unfold below it.
 * Here the row lands where the section banner sits, the banner takes its place, and the pages cascade
 * in. The banner has a back button that plays the same thing in reverse.
 *
 * Three parts:
 * - `SidebarTreeItem` replaces Fumadocs' sidebar item. Ordinary pages render as before. A link to a
 *   section with its own sidebar renders as a stacked card with a layers mark, so readers can see
 *   before they click that it opens a new layer, and clicking it plays the "leave" half.
 * - `SectionDrillStage` sits in the sidebar header on every page. When the section changes (by the
 *   row, the back button, or the header switcher) it plays the "arrive" half before the first paint.
 * - `leaveSection` is the shared "leave" half used by the row and the back button.
 *
 * No animation library: the docs have none, so this uses the Web Animations API and inline styles.
 * Everything is skipped when the reader asks for reduced motion.
 *
 * The page tree has a link to /docs/cloud inside HumanikOS. layout.tsx gives that link a
 * `#section` URL so Fumadocs stops treating /docs/cloud as a HumanikOS page; see SECTION_LINK_SUFFIX in
 * section-nav.tsx (kept there, not here, because the server layout uses it).
 */

const TRAVEL_MS = 340;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function reducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** The sidebar's list of top level rows: the parent of any depth 0 row. */
function findList(scope: Element | null) {
  return scope?.querySelector('[data-sidebar-row][data-depth="0"]')?.parentElement ?? null;
}

/**
 * The "leave" half. `traveller` (the clicked row) moves to the top of the sidebar while everything
 * else fades, then the router moves on. With no traveller, everything fades (the back button).
 */
function leaveSection(from: HTMLElement, href: string, push: (href: string) => void, traveller?: HTMLElement) {
  const aside = from.closest('aside');
  if (!aside || reducedMotion()) {
    push(href);
    return;
  }

  const list = findList(aside);
  const faded: HTMLElement[] = [];
  const fade = (el: Element | null | undefined) => {
    if (!(el instanceof HTMLElement) || el === traveller) return;
    el.style.transition = 'opacity 160ms ease-out';
    el.style.opacity = '0';
    faded.push(el);
  };

  list && Array.from(list.children).forEach(fade);
  fade(aside.querySelector('[data-section-banner]'));

  if (traveller) {
    // Land where the first row of the sidebar starts, which is also where the banner will appear.
    const top = (list?.getBoundingClientRect().top ?? aside.getBoundingClientRect().top);
    const dy = Math.min(0, top - traveller.getBoundingClientRect().top);
    traveller.style.position = 'relative';
    traveller.style.zIndex = '1';
    traveller.style.transition = `transform ${TRAVEL_MS}ms ${EASE}`;
    traveller.style.transform = `translateY(${dy}px)`;
    faded.push(traveller);
  }

  window.setTimeout(() => push(href), traveller ? TRAVEL_MS : 180);

  // If the page never changes (a failed navigation), put the sidebar back.
  window.setTimeout(() => {
    for (const el of faded) {
      if (!el.isConnected) continue;
      el.style.opacity = '';
      el.style.transform = '';
      el.style.transition = '';
    }
  }, 4000);
}

/** The "back to HumanikOS docs" handler for the section banner. */
export function useLeaveSection() {
  const router = useRouter();
  return (event: MouseEvent<HTMLElement>, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    leaveSection(event.currentTarget, href, (to) => router.push(to));
  };
}

// Fumadocs' notebook sidebar item styles (layouts/notebook/slots/sidebar.js, `itemVariants`). That
// module does not export its item, and overriding `Item` replaces it for every page, so they are copied.
const ITEM =
  'relative flex flex-row items-center gap-2 rounded-lg p-2 text-start text-fd-muted-foreground wrap-anywhere [&_svg]:size-4 [&_svg]:shrink-0 transition-colors hover:bg-fd-accent/50 hover:text-fd-accent-foreground/80 hover:transition-none data-[active=true]:bg-fd-primary/10 data-[active=true]:text-fd-primary data-[active=true]:hover:transition-colors';
const ITEM_HIGHLIGHT =
  "data-[active=true]:before:content-[''] data-[active=true]:before:bg-fd-primary data-[active=true]:before:absolute data-[active=true]:before:w-px data-[active=true]:before:inset-y-2.5 data-[active=true]:before:start-2.5";

const offset = (depth: number) => `calc(${2 + 3 * depth} * var(--spacing))`;

function normalize(url: string) {
  return url.length > 1 && url.endsWith('/') ? url.slice(0, -1) : url;
}

/**
 * The sidebar item for every page in the tree (passed as `sidebar.components.Item`).
 *
 * The glossy "opens a layer deeper" card is only for a link that leaves the section you are
 * currently reading. Once you are inside Humi (or Cloud, or Workplaces), that section's own first
 * page shows up again as the "Start here" row — same url as the section itself — and without this
 * check it kept the stacked-card look there too: a card that claims to open a layer you are
 * already standing in. The back button at the top of the banner is the only way in or out; this
 * row is just the current section's own page list (2026-12-07).
 */
export function SidebarTreeItem({ item }: { item: PageTree.Item }) {
  const pathname = usePathname();
  const here = activeSectionUrl(pathname);
  if (!item.external) {
    const section = drillSectionFor(item.url);
    if (section && section.url !== here) return <SectionEntryItem item={item} section={section} />;

    // A page listed from inside another section's tree: draw it as that section's child.
    const owner = sectionOwning(item.url);
    if (owner && owner.url !== here) return <SectionChildItem item={item} section={owner} />;
  }
  return <PageItem item={item} />;
}

function PageItem({ item }: { item: PageTree.Item }) {
  const depth = useFolderDepth();
  const pathname = usePathname();
  return (
    <BaseSidebarItem
      href={item.url}
      external={item.external}
      active={normalize(item.url) === normalize(pathname)}
      icon={item.icon}
      data-sidebar-row=""
      data-depth={depth}
      className={cn(ITEM, depth >= 1 && ITEM_HIGHLIGHT)}
      style={{ paddingInlineStart: offset(depth) }}
    >
      {item.name}
    </BaseSidebarItem>
  );
}

/**
 * A link that opens another section's sidebar. It looks like a card on a stack of cards, with a
 * layers mark and a chevron, so it reads as "this goes a layer deeper" rather than "this is a page".
 */
function SectionEntryItem({ item, section }: { item: PageTree.Item; section: Section }) {
  const depth = useFolderDepth();
  const router = useRouter();

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    leaveSection(event.currentTarget, section.url, (to) => router.push(to), event.currentTarget);
  }

  return (
    <BaseSidebarItem
      href={section.url}
      active={false}
      icon={<SectionIcon section={section} className="size-4 shrink-0 object-contain" />}
      onClick={onClick}
      onPointerEnter={() => router.prefetch(section.url)}
      title={`Opens the ${section.text} docs`}
      data-sidebar-row=""
      data-depth={depth}
      className={cn(
        ITEM,
        'group my-1 border bg-fd-card text-fd-foreground',
        // The card under this one: a second edge just below, so the row reads as a stack.
        'shadow-[0_4px_0_-1px_var(--color-fd-card),0_4px_0_0_var(--color-fd-border)]',
      )}
      style={{ paddingInlineStart: offset(depth) }}
    >
      <span className="flex-1 truncate">{item.name}</span>
      <span className="ms-auto inline-flex items-center gap-0.5 text-fd-muted-foreground" aria-hidden>
        <Layers className="size-3.5!" />
        <ChevronRight className="size-3.5! transition-transform group-hover:translate-x-0.5" />
      </span>
    </BaseSidebarItem>
  );
}

/**
 * One of a section's own pages, listed under its card in the HumanikOS sidebar (2026-12-07).
 *
 * Why these exist at all: Workplaces and Humi are read from inside HumanikOS, and when the only
 * row was the section card, nothing on screen said that Offices and Managed agents were in there.
 * Both are top-level ideas, not details, so the sidebar names them where a reader is already
 * looking. Clicking one goes straight to that page and drills into the section, the same as
 * clicking the card, so the card stays the way in and these are shortcuts past it.
 *
 * Drawn as children, not peers: indented under the card, on the same hairline rule Fumadocs uses
 * inside a folder, and a size down. The card above keeps the layers mark, so the group still reads
 * as "another layer, and here is some of what is in it".
 */
function SectionChildItem({ item, section }: { item: PageTree.Item; section: Section }) {
  const router = useRouter();
  const href = stripSectionSuffix(item.url);

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    leaveSection(event.currentTarget, href, (to) => router.push(to));
  }

  return (
    <BaseSidebarItem
      href={href}
      active={false}
      onClick={onClick}
      onPointerEnter={() => router.prefetch(href)}
      title={`${item.name}, in the ${section.text} docs`}
      data-sidebar-row=""
      data-depth={0}
      className={cn(
        ITEM,
        'py-1.5 text-[0.8125rem]',
        // The rule down the left, matching SidebarFolderContent inside an open folder.
        "before:content-[''] before:absolute before:w-px before:inset-y-0 before:start-2.5 before:bg-fd-border",
      )}
      style={{ paddingInlineStart: offset(1) }}
    >
      {item.name}
    </BaseSidebarItem>
  );
}

/**
 * The "arrive" half. Rendered in the sidebar header on every page, so it stays mounted across
 * navigation and can see the section change. Runs in a layout effect, before the new tree paints.
 */
export function SectionDrillStage() {
  const ref = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();
  const section = activeSectionUrl(pathname);
  const previous = useRef(section);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = section;
    if (from === section || reducedMotion()) return;

    const entering = !!(section && drillSectionFor(section));
    const leaving = !!(from && drillSectionFor(from));
    if (!entering && !leaving) return;

    const aside = ref.current?.closest('aside');
    if (!aside) return;

    const banner = aside.querySelector('[data-section-banner]');
    banner?.animate(
      [
        { opacity: 0, transform: 'translateY(4px) scale(0.98)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 240, easing: EASE, fill: 'backwards' },
    );

    // Pages unfold below the banner, one after another; the first few carry the effect.
    const rows = Array.from(findList(aside)?.children ?? []);
    rows.forEach((row, i) => {
      row.animate(
        [
          { opacity: 0, transform: 'translateY(-6px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 220, delay: (entering ? 140 : 40) + Math.min(i, 14) * 28, easing: 'ease-out', fill: 'backwards' },
      );
    });
  }, [section]);

  return <span ref={ref} hidden />;
}
