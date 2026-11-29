'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpLeft } from 'lucide-react';
import { SECTIONS, SectionIcon, activeSectionUrl } from '@/components/section-nav';

/**
 * A banner at the top of the sidebar for a section that is its own product (2026-11-28).
 *
 * Only sections with a brand mark (`icon` in section-nav.tsx) get one; today that is Humanik Cloud.
 * It says which product the reader is in, its role in one line, and links back to HumanikOS, so the
 * section reads as separate but still part of the whole. Every width: it sits in the sidebar, which
 * on phones is the drawer, under MobileSectionMenu.
 */
export function SectionBanner() {
  const pathname = usePathname();
  const activeUrl = activeSectionUrl(pathname);
  const section = SECTIONS.find((s) => s.url === activeUrl && s.icon);
  if (!section) return null;

  return (
    <div className="mt-2 rounded-xl border bg-fd-card p-3 md:mt-0">
      <Link href={section.url} className="flex items-center gap-2.5">
        <SectionIcon section={section} className="size-8 shrink-0 object-contain" />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-fd-foreground">{section.text}</span>
          <span className="block text-xs text-fd-muted-foreground">Part of HumanikOS</span>
        </span>
      </Link>
      {section.blurb && <p className="mt-2 text-xs leading-relaxed text-fd-muted-foreground">{section.blurb}</p>}
      <Link
        href="/docs"
        className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground"
      >
        <ArrowUpLeft className="size-3.5" aria-hidden />
        HumanikOS docs
      </Link>
    </div>
  );
}
