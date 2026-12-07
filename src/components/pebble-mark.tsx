/**
 * Pebble marks: the product icons the app itself uses, drawn here as inline SVG.
 *
 * The path data, gradients and part order are copied exactly from hos-frontend
 * `src/components/icons/pebble/glyphs.ts` (generated there by `scripts/pebble-icons/build.mjs`),
 * so a reader sees the same mark on a docs page that they see on the matching nav row in the app:
 * `person` for a huma, `office` for an office, `cloud` for managed agents, `devices` for a machine.
 *
 * Inline SVG rather than a PNG, per `authoring.md` ("Diagrams: inline SVG"): it stays sharp at any
 * size, needs no second file per theme, and carries its own colour, so it reads the same on the
 * light and the dark site. The marks are decorative: every place one is used, its name is next to
 * it, so they carry no alt text and are hidden from screen readers.
 *
 * To change a mark, change the drawing in hos-frontend and copy the glyph across. Do not redraw it
 * here: the point is that the two stay identical.
 */
type Kind = 'back' | 'body' | 'body2' | 'lite' | 'sheen' | 'ink' | 'spark';

const FILL: Record<Kind, { fill: string; opacity?: number }> = {
  back: { fill: 'g', opacity: 0.45 },
  body: { fill: 'g' },
  body2: { fill: 'h' },
  lite: { fill: '#fff', opacity: 0.3 },
  sheen: { fill: '#fff', opacity: 0.22 },
  ink: { fill: '#17171A' },
  spark: { fill: '#fff' },
};

/** The second gradient, used by any glyph that does not name its own. */
const SECOND: readonly [string, string] = ['#D65CF2', '#F27AD8'];

type Glyph = {
  g: readonly [string, string];
  g2?: readonly [string, string];
  parts: readonly (readonly [Kind, string])[];
};

export const PEBBLE_GLYPHS = {
  person: {
    g: ['#9B4DFF', '#D65CF2'],
    parts: [
      ['body', 'M7.6,8c0,-2.43 1.97,-4.4 4.4,-4.4c2.43,0 4.4,1.97 4.4,4.4c0,2.43 -1.97,4.4 -4.4,4.4c-2.43,0 -4.4,-1.97 -4.4,-4.4zM3.8,21.5c0,-4.42 3.67,-8 8.2,-8c4.53,0 8.2,3.58 8.2,8z'],
      ['sheen', 'M16.32,8.83c-1.57,1.41 -4.11,2.4 -7.05,2.62c-1.02,-0.81 -1.67,-2.05 -1.67,-3.45c0,-2.43 1.97,-4.4 4.4,-4.4c2.43,0 4.4,1.97 4.4,4.4c0,0.28 -0.03,0.56 -0.08,0.83z'],
    ],
  },
  office: {
    g: ['#6A5CFF', '#9B4DFF'],
    g2: ['#4C7BF3', '#6A5CFF'],
    parts: [
      ['body', 'M6,21.5c-1.66,0 -3,-1.34 -3,-3v-13c0,-1.66 1.34,-3 3,-3h6c1.66,0 3,1.34 3,3v13c0,1.66 -1.34,3 -3,3z'],
      ['body2', 'M15.4,21.5c-1.33,0 -2.4,-1.07 -2.4,-2.4v-7.7c0,-1.33 1.07,-2.4 2.4,-2.4h3.2c1.33,0 2.4,1.07 2.4,2.4v7.7c0,1.33 -1.07,2.4 -2.4,2.4z'],
      ['lite', 'M16.2,14c-0.33,0 -0.6,-0.27 -0.6,-0.6v-0.8c0,-0.33 0.27,-0.6 0.6,-0.6h1.4c0.33,0 0.6,0.27 0.6,0.6v0.8c0,0.33 -0.27,0.6 -0.6,0.6zM16.2,17.6c-0.33,0 -0.6,-0.27 -0.6,-0.6v-0.8c0,-0.33 0.27,-0.6 0.6,-0.6h1.4c0.33,0 0.6,0.27 0.6,0.6v0.8c0,0.33 -0.27,0.6 -0.6,0.6z'],
      ['sheen', 'M16.12,9c-1.82,1.51 -4.78,2.5 -8.12,2.5c-1.82,0 -3.53,-0.29 -5,-0.8v-5.2c0,-1.66 1.34,-3 3,-3h6c1.66,0 3,1.34 3,3v3.53c0.13,-0.02 0.26,-0.03 0.4,-0.03z'],
      ['ink', 'M7.4,21.5v-2.6c0,-0.88 0.72,-1.6 1.6,-1.6c0.88,0 1.6,0.72 1.6,1.6v2.6z'],
      ['spark', 'M6.6,7.7c-0.33,0 -0.6,-0.27 -0.6,-0.6v-1c0,-0.33 0.27,-0.6 0.6,-0.6h1c0.33,0 0.6,0.27 0.6,0.6v1c0,0.33 -0.27,0.6 -0.6,0.6zM6.6,11.5c-0.33,0 -0.6,-0.27 -0.6,-0.6v-1c0,-0.33 0.27,-0.6 0.6,-0.6h1c0.33,0 0.6,0.27 0.6,0.6v1c0,0.33 -0.27,0.6 -0.6,0.6zM6.6,15.3c-0.33,0 -0.6,-0.27 -0.6,-0.6v-1c0,-0.33 0.27,-0.6 0.6,-0.6h1c0.33,0 0.6,0.27 0.6,0.6v1c0,0.33 -0.27,0.6 -0.6,0.6zM10.4,7.7c-0.33,0 -0.6,-0.27 -0.6,-0.6v-1c0,-0.33 0.27,-0.6 0.6,-0.6h1c0.33,0 0.6,0.27 0.6,0.6v1c0,0.33 -0.27,0.6 -0.6,0.6zM10.4,11.5c-0.33,0 -0.6,-0.27 -0.6,-0.6v-1c0,-0.33 0.27,-0.6 0.6,-0.6h1c0.33,0 0.6,0.27 0.6,0.6v1c0,0.33 -0.27,0.6 -0.6,0.6zM10.4,15.3c-0.33,0 -0.6,-0.27 -0.6,-0.6v-1c0,-0.33 0.27,-0.6 0.6,-0.6h1c0.33,0 0.6,0.27 0.6,0.6v1c0,0.33 -0.27,0.6 -0.6,0.6z'],
    ],
  },
  cloud: {
    g: ['#36D1F4', '#4C7BF3'],
    parts: [
      ['body', 'M3.1,14c0,-2.3 1.59,-4.23 3.73,-4.76c0.58,-2.88 3.13,-5.04 6.17,-5.04c3.45,0 6.25,2.77 6.3,6.2c1.74,0.55 3,2.18 3,4.1c0,1.53 -0.8,2.88 -2.01,3.64c-0.53,0.93 -1.54,1.56 -2.69,1.56h-11.2c-1.71,0 -3.1,-1.39 -3.1,-3.1c0,-0.3 0.04,-0.58 0.12,-0.86c-0.21,-0.54 -0.32,-1.13 -0.32,-1.74z'],
      ['sheen', 'M17.86,6.49c-0.79,2.84 -4.91,5.01 -9.86,5.01c-1.38,0 -2.7,-0.17 -3.9,-0.47c0.67,-0.87 1.62,-1.52 2.72,-1.79c0.58,-2.88 3.13,-5.04 6.17,-5.04c1.96,0 3.71,0.89 4.86,2.29z'],
      ['ink', 'M9.55,17.3c-0.64,0 -1.15,-0.51 -1.15,-1.15v0c0,-0.64 0.51,-1.15 1.15,-1.15h4.9c0.64,0 1.15,0.51 1.15,1.15v0c0,0.64 -0.51,1.15 -1.15,1.15z'],
      ['spark', 'M9.8,16.15c0,-0.33 0.27,-0.6 0.6,-0.6c0.33,0 0.6,0.27 0.6,0.6c0,0.33 -0.27,0.6 -0.6,0.6c-0.33,0 -0.6,-0.27 -0.6,-0.6zM12,16.15c0,-0.33 0.27,-0.6 0.6,-0.6c0.33,0 0.6,0.27 0.6,0.6c0,0.33 -0.27,0.6 -0.6,0.6c-0.33,0 -0.6,-0.27 -0.6,-0.6z'],
    ],
  },
  devices: {
    g: ['#4C7BF3', '#6A5CFF'],
    parts: [
      ['body', 'M7.6,15.6c-1.99,0 -3.6,-1.61 -3.6,-3.6v-4.6c0,-1.99 1.61,-3.6 3.6,-3.6h8.8c1.99,0 3.6,1.61 3.6,3.6v4.6c0,1.99 -1.61,3.6 -3.6,3.6zM3.9,20.1c-1.05,0 -1.9,-0.85 -1.9,-1.9c0,-1.05 0.85,-1.9 1.9,-1.9h16.2c1.05,0 1.9,0.85 1.9,1.9c0,1.05 -0.85,1.9 -1.9,1.9z'],
      ['lite', 'M8,13.7c-1.16,0 -2.1,-0.94 -2.1,-2.1v-3.8c0,-1.16 0.94,-2.1 2.1,-2.1h8c1.16,0 2.1,0.94 2.1,2.1v3.8c0,1.16 -0.94,2.1 -2.1,2.1z'],
      ['sheen', 'M17.7,4.04c0.19,0.47 0.3,0.95 0.3,1.46c0,3.31 -4.48,6 -10,6c-1.42,0 -2.78,-0.18 -4,-0.5v-3.6c0,-1.99 1.61,-3.6 3.6,-3.6h8.8c0.46,0 0.9,0.09 1.3,0.24z'],
      ['ink', 'M10.65,17.6c-0.36,0 -0.65,-0.29 -0.65,-0.65v0c0,-0.36 0.29,-0.65 0.65,-0.65h2.7c0.36,0 0.65,0.29 0.65,0.65v0c0,0.36 -0.29,0.65 -0.65,0.65z'],
    ],
  },
} satisfies Record<string, Glyph>;

export type PebbleName = keyof typeof PEBBLE_GLYPHS;

/**
 * One mark. `name` picks the glyph; everything else is fixed so every mark looks the same wherever
 * it appears. Gradient ids are per-instance, so two marks on one page cannot collide.
 */
export function PebbleMark({ name, className }: { name: PebbleName; className?: string }) {
  const glyph: Glyph = PEBBLE_GLYPHS[name];
  const g2 = glyph.g2 ?? SECOND;
  const uid = `pb-${name}`;
  const url = (f: string) => (f === 'g' ? `url(#${uid}g)` : f === 'h' ? `url(#${uid}h)` : f);
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className ?? 'size-4 shrink-0'}>
      <defs>
        <linearGradient id={`${uid}g`} gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="21" y2="21">
          <stop offset="0" stopColor={glyph.g[0]} />
          <stop offset="1" stopColor={glyph.g[1]} />
        </linearGradient>
        <linearGradient id={`${uid}h`} gradientUnits="userSpaceOnUse" x1="3" y1="3" x2="21" y2="21">
          <stop offset="0" stopColor={g2[0]} />
          <stop offset="1" stopColor={g2[1]} />
        </linearGradient>
      </defs>
      {glyph.parts.map(([kind, d], i) => (
        <path key={i} d={d} fill={url(FILL[kind].fill)} opacity={FILL[kind].opacity} />
      ))}
    </svg>
  );
}
