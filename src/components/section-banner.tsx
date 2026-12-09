'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { SIDEBAR_SECTIONS, SectionIcon, activeSectionUrl, hasMark } from '@/components/section-nav';
import { useLeaveSection } from '@/components/section-drill';

/**
 * A banner at the top of the sidebar for a section that is its own product (2026-11-28).
 *
 * Only sections with a brand mark (`icon`, `mark` or `brand` in section-nav.tsx, SIDEBAR_SECTIONS) get one:
 * Humanik Cloud, Humi and Workplaces (2026-12-07). Humi and Workplaces are not header pills
 * (SECTIONS), so this is the one place readers see they are "their own product": the banner and
 * "Back to HumanikOS docs" link still apply, same as Cloud.
 * It says which product the reader is in and its role in one line. Every width: it sits in the
 * sidebar header, which stays put while the pages below scroll, and on phones is the drawer, under
 * MobileSectionMenu.
 *
 * 2026-12-01: the way back to HumanikOS is a back button at the top of the banner, not a small link
 * under the blurb. The HumanikOS row for this section travels to the top when clicked and this
 * banner takes its place (section-drill.tsx); the back button plays that in reverse.
 */
export function SectionBanner() {
  const pathname = usePathname();
  const leave = useLeaveSection();
  const activeUrl = activeSectionUrl(pathname);
  const section = SIDEBAR_SECTIONS.find((s) => s.url === activeUrl && hasMark(s));
  if (!section) return null;

  return (
    <div data-section-banner="" className="mt-2 flex flex-col gap-2 md:mt-0">
      <Link
        href="/docs"
        onClick={(e) => leave(e, '/docs')}
        className="inline-flex w-fit items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-fd-muted-foreground transition-colors hover:bg-fd-accent/50 hover:text-fd-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        Back to HumanikOS docs
      </Link>
      <div className="rounded-xl border bg-fd-card p-3">
        <Link href={section.url} className="flex items-center gap-2.5">
          <SectionIcon section={section} className="size-8 shrink-0" />
          <span className="min-w-0">
            <span className="block text-sm leading-snug font-semibold text-fd-foreground">{section.text}</span>
            <span className="block text-xs text-fd-muted-foreground">Part of HumanikOS</span>
          </span>
        </Link>
        {section.blurb && <p className="mt-2 text-xs leading-relaxed text-fd-muted-foreground">{section.blurb}</p>}
      </div>
    </div>
  );
}
