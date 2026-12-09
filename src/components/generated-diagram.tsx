// A generated diagram: a light and a dark image made from one drawing (see the
// private authoring guide, "Generated diagrams"). The image shown follows the
// site's theme class, never prefers-color-scheme. The light image's alt carries
// every label and arrow in full sentences, so readers who cannot see it, and
// /llms-full.txt, lose nothing; the dark copy is hidden from them.
export function GeneratedDiagram({
  src,
  alt,
  caption,
  width,
  height,
}: {
  /** Path without the theme suffix, e.g. /diagrams/managed-agents/map */
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
}) {
  const img = 'block w-full h-auto rounded-lg border border-fd-border';
  return (
    <figure className="not-prose my-8">
      <img src={`${src}-light.webp`} alt={alt} width={width} height={height} loading="lazy" className={`${img} dark:hidden`} />
      <img src={`${src}-dark.webp`} alt="" aria-hidden="true" width={width} height={height} loading="lazy" className={`${img} hidden dark:block`} />
      {caption ? (
        <figcaption className="mt-3 text-xs leading-relaxed text-fd-muted-foreground">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
