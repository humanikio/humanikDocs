import { source } from '@/lib/source';
import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import { baseOptions } from '@/lib/layout.shared';
import { MobileSectionMenu } from '@/components/mobile-section-menu';
import { DocsHeader } from '@/components/docs-header';
import { SectionBanner } from '@/components/section-banner';
import { SectionDrillStage, SidebarTreeItem } from '@/components/section-drill';
import { SECTION_LINK_SUFFIX, drillSectionFor, sectionOwning } from '@/components/section-nav';
import type * as PageTree from 'fumadocs-core/page-tree';

/**
 * HumanikOS lists Humanik Cloud as a link to /docs/cloud (content/docs/meta.json). Fumadocs picks the
 * sidebar by finding the current URL in the tree, and that link matched /docs/cloud before the Cloud
 * folder did, so the Cloud index page kept the HumanikOS sidebar. Giving the link its own URL fixes
 * the match; SidebarTreeItem still sends the click to /docs/cloud.
 *
 * The same applies to the pages HumanikOS lists from inside a section (Offices, Managed agents and
 * Your own machines, under the Workplaces card). Without the suffix, Fumadocs found those URLs in
 * the HumanikOS tree first and kept the HumanikOS sidebar on them, so opening Managed agents never
 * drilled into Workplaces (2026-12-07).
 */
function sidebarTree(tree: PageTree.Root): PageTree.Root {
  return {
    ...tree,
    children: tree.children.map((node) =>
      node.type === 'page' && !node.external && (drillSectionFor(node.url) || sectionOwning(node.url))
        ? { ...node, url: node.url + SECTION_LINK_SUFFIX }
        : node,
    ),
  };
}

// The `notebook` layout puts a persistent full width header above the sidebar,
// which is what lets the header own section switching. The default `docs`
// layout folds the nav into the sidebar on desktop, leaving nowhere to put it.
export default function Layout({ children }: LayoutProps<'/docs'>) {
  return (
    <DocsLayout
      tree={sidebarTree(source.getPageTree())}
      {...baseOptions()}
      // 'top': the header runs the full width with the title in it, and the sidebar sits
      // below it (platform.claude.com/docs). DocsHeader lays the row out; see its header.
      nav={{ ...baseOptions().nav, mode: 'top' }}
      slots={{ header: DocsHeader }}
      // The header switches sections, so the sidebar's own tab dropdown would be
      // a second control doing the same job.
      // On phones the drawer switches sections with MobileSectionMenu instead.
      // SectionBanner marks a section that is its own product (Humanik Cloud) at every width.
      // SectionDrillStage and SidebarTreeItem animate moving into and out of such a section.
      sidebar={{
        tabs: false,
        banner: [
          <MobileSectionMenu key="section-menu" />,
          <SectionBanner key="section-banner" />,
          <SectionDrillStage key="section-drill" />,
        ],
        components: { Item: SidebarTreeItem },
      }}
    >
      {children}
    </DocsLayout>
  );
}
