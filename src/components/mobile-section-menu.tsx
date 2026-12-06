'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useNotebookLayout } from 'fumadocs-ui/layouts/notebook';
import { cn } from '@/lib/cn';
import { REFERENCE, SECTIONS, SectionIcon, activeSectionUrl } from '@/components/section-nav';

/**
 * Section switching at the top of the phone drawer (rewritten 2026-12-05).
 *
 * Below `md` the header is only the title, search and the menu button (DocsHeader), so this is
 * where a phone reader changes section. Every section is always on screen, in one bordered grid,
 * with the current one filled in like the desktop pills (docs-header.tsx `SectionPill`): no tap to
 * reveal them first. A 2-column grid, not a horizontally scrolling row, because the active section
 * has to be visible without scrolling sideways to find it — with 5 entries (4 sections, the API
 * reference) a row would start scrolled to the left, hiding "Devices" and its highlight off the
 * right edge most of the time. The grid sits in the drawer's header block, above
 * `SidebarViewport` (the scrolling page tree), so it never scrolls out of view; picking a section
 * still swaps the tree below it.
 *
 * 2026-11-27 to 2026-12-05 this was a closed "Devices  Sections ⌄" row a reader had to tap, which
 * read as a page label rather than a switcher and hid the other sections until opened. The border
 * around the whole grid is what now says "this is the section switcher", not a menu item: nothing
 * in the page tree below is ever boxed like this.
 *
 * 2026-12-05: the drawer's own header (Fumadocs' `renderHeader`) only ever puts the close button
 * above `banner`, never the title, because `nav.mode: 'top'` (docs-header.tsx) draws the title
 * once, full width, above everything else. Opening the drawer covers that title with the drawer
 * panel itself, so the reader loses it; `slots.navTitle` here is the exact same logo and text,
 * reused rather than copied, so the two can never drift apart.
 *
 * Rendered as the sidebar `banner` and hidden from `md` up, where the header does this job.
 */
const ALL = [...SECTIONS, REFERENCE];

export function MobileSectionMenu() {
  const pathname = usePathname();
  const activeUrl = activeSectionUrl(pathname);
  const { slots } = useNotebookLayout();

  return (
    <div className="flex flex-col gap-1.5 md:hidden">
      {slots.navTitle && (
        <slots.navTitle className="mb-1 inline-flex w-fit items-center gap-2.5 text-[0.9375rem] font-semibold" />
      )}
      <nav aria-label="Documentation sections" className="grid grid-cols-2 gap-1 rounded-xl border bg-fd-card p-1.5">
        {ALL.map((s) => {
          const active = s.url === activeUrl;
          return (
            <Link
              key={s.url}
              href={s.url}
              data-active={active}
              className={cn(
                'inline-flex items-center gap-1.5 truncate rounded-lg px-3 py-2 text-[0.9375rem] transition-colors',
                'text-fd-muted-foreground hover:bg-fd-accent/50 hover:text-fd-accent-foreground',
                'data-[active=true]:bg-fd-accent data-[active=true]:font-medium data-[active=true]:text-fd-foreground',
              )}
            >
              {s.url === REFERENCE.url && (
                <span aria-hidden className="font-mono text-xs opacity-70">
                  {'{}'}
                </span>
              )}
              <SectionIcon section={s} />
              <span className="truncate">{s.text}</span>
            </Link>
          );
        })}
      </nav>
      <Link
        href="https://www.humanik.io"
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-fd-muted-foreground hover:bg-fd-accent/50 hover:text-fd-accent-foreground"
      >
        Main site
        <ArrowUpRight className="size-4 opacity-60" aria-hidden />
      </Link>
    </div>
  );
}
