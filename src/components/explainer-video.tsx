// A short explainer video from /public/videos, shown at the top of a docs page.
// The page text stays complete without it: the video repeats what the page says.
export function ExplainerVideo({
  src = '/videos/humanik-cloud-explainer.mp4',
  poster = '/videos/humanik-cloud-explainer.jpg',
  title = 'Humanik Cloud in two and a half minutes',
  caption,
}: {
  src?: string;
  poster?: string;
  title?: string;
  caption?: string;
}) {
  return (
    <figure className="not-prose my-6">
      <video
        controls
        preload="metadata"
        playsInline
        poster={poster}
        aria-label={title}
        className="block w-full aspect-video rounded-xl border bg-fd-muted"
      >
        <source src={src} type="video/mp4" />
      </video>
      <figcaption className="mt-2 text-sm text-fd-muted-foreground">{caption ?? title}</figcaption>
    </figure>
  );
}
