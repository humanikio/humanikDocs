/**
 * Product marks drawn as components in the app: Tether by Humanik and Humanik Custom Plugins.
 *
 * The drawing is copied unchanged from hos-frontend `src/components/brand/TetherMark.tsx` and
 * `src/components/brand/HumanikCustomPluginsMark.tsx` (design notes there and in hos-frontend
 * `docs/design/product-marks.md`). Only the imports changed: the colour ramp is inlined (hos-frontend
 * `src/components/huma/HumaAvatar.tsx` HUMA_RAMP), and each copy gets its own gradient ids from `useId()`.
 * Fixed ids do not work here: the header draws the Tether mark in a row that is hidden at some
 * widths, and Chrome does not paint a gradient whose definition sits in a hidden SVG, so a second
 * copy with the same id came out blank (2026-12-08).
 *
 * To change a mark, change it in hos-frontend and copy it across. Do not redraw it here.
 * Decorative where used: the product name is always next to it.
 */

import { useId } from 'react';

const HUMA_RAMP = ['#36D1F4', '#4C7BF3', '#6A5CFF', '#9B4DFF', '#D65CF2', '#F27AD8'] as const;
const INK = '#17171A';

/** Below this size the simple form is drawn. */
const PRODUCT_MARK_SIMPLE_BELOW = 20;

type MarkProps = { size?: number; simple?: boolean; className?: string };

const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

const RING_TRANSFORM = 'translate(24 29) rotate(-16)';
const RING = ellipse(0, 0, 21.5, 7.5) + ellipse(0, -1.5, 17.8, 4.8);
const RING_SMALL = ellipse(0, 0, 21.5, 8.2) + ellipse(0, -2.2, 17.2, 4.2);
const RIM = 'M-18.4 -1.5A18.4 5.4 0 0 0 18.4 -1.5';
const BACK_CLIP = 'M12 0H36V25.6L12 32.4Z';
const FRONT_CLIP = `M0 0H48V48H0Z${BACK_CLIP}`;

export function HumanikCustomPluginsMark({ size = 40, simple, className }: MarkProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const bodyId = `hcp-b-${uid}`;
  const ribbonId = `hcp-r-${uid}`;
  const backId = `hcp-bk-${uid}`;
  const frontId = `hcp-fr-${uid}`;
  const small = simple ?? size < PRODUCT_MARK_SIMPLE_BELOW;
  const prongW = small ? 5 : 4;
  const prongs = small ? [16.5, 26.5] : [17.5, 26.5];

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className ?? 'shrink-0'} aria-hidden>
      <defs>
        <linearGradient id={bodyId} gradientUnits="userSpaceOnUse" x1={12} y1={6} x2={36} y2={44}>
          {HUMA_RAMP.slice(0, 4).map((c, i) => (
            <stop key={c} offset={i / 3} stopColor={c} />
          ))}
        </linearGradient>
        <linearGradient id={ribbonId} gradientUnits="userSpaceOnUse" x1={3} y1={35} x2={45} y2={23}>
          {HUMA_RAMP.map((c, i) => (
            <stop key={c} offset={i / (HUMA_RAMP.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
        <clipPath id={backId}>
          <path d={BACK_CLIP} />
        </clipPath>
        <clipPath id={frontId}>
          <path d={FRONT_CLIP} clipRule="evenodd" />
        </clipPath>
      </defs>

      {!small && (
        <g clipPath={`url(#${backId})`}>
          <g transform={RING_TRANSFORM}>
            <path d={RING} fillRule="evenodd" fill={`url(#${ribbonId})`} />
            <path d={RING} fillRule="evenodd" fill={INK} opacity={0.35} />
          </g>
        </g>
      )}

      <g fill={`url(#${bodyId})`}>
        {prongs.map((x) => (
          <rect key={x} x={x} y={4} width={prongW} height={12} rx={prongW / 2} />
        ))}
        <rect x={21.5} y={34} width={5} height={10} rx={2.5} />
        <rect x={12} y={14} width={24} height={22} rx={7} />
      </g>
      {!small && (
        <ellipse cx={18} cy={19.5} rx={3.6} ry={2.2} fill="#fff" opacity={0.3} transform="rotate(-30 18 19.5)" />
      )}

      <g clipPath={`url(#${frontId})`}>
        <g transform={RING_TRANSFORM}>
          <path d={small ? RING_SMALL : RING} fillRule="evenodd" fill={`url(#${ribbonId})`} />
          {!small && (
            <path d={RIM} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={0.8} strokeLinecap="round" />
          )}
        </g>
      </g>
    </svg>
  );
}

const TETHER = 'M17.5 21C17.5 11.5 23 8.5 29 13.5';

export function TetherMark({ size = 40, simple, className }: MarkProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const machineId = `tth-m-${uid}`;
  const cloudId = `tth-c-${uid}`;
  const tetherId = `tth-t-${uid}`;
  const small = simple ?? size < PRODUCT_MARK_SIMPLE_BELOW;

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className ?? 'shrink-0'} aria-hidden>
      <defs>
        <linearGradient id={machineId} gradientUnits="userSpaceOnUse" x1={2} y1={19} x2={33} y2={43}>
          <stop offset={0} stopColor={HUMA_RAMP[0]} />
          <stop offset={0.55} stopColor={HUMA_RAMP[1]} />
          <stop offset={1} stopColor={HUMA_RAMP[2]} />
        </linearGradient>
        <linearGradient id={cloudId} gradientUnits="userSpaceOnUse" x1={27} y1={5} x2={46} y2={18}>
          <stop offset={0} stopColor={HUMA_RAMP[3]} />
          <stop offset={0.6} stopColor={HUMA_RAMP[4]} />
          <stop offset={1} stopColor={HUMA_RAMP[5]} />
        </linearGradient>
        <linearGradient id={tetherId} gradientUnits="userSpaceOnUse" x1={17.5} y1={21} x2={29} y2={11}>
          <stop offset={0} stopColor={HUMA_RAMP[1]} />
          <stop offset={0.5} stopColor={HUMA_RAMP[2]} />
          <stop offset={1} stopColor={HUMA_RAMP[3]} />
        </linearGradient>
      </defs>

      <path d={TETHER} fill="none" stroke={`url(#${tetherId})`} strokeWidth={small ? 4.6 : 3.6} strokeLinecap="round" />
      {!small && (
        <path d={TETHER} fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={0.9} strokeLinecap="round" />
      )}

      <g fill={`url(#${machineId})`}>
        <rect x={4} y={19} width={27} height={18} rx={3.5} />
        <rect x={1} y={38} width={33} height={5.5} rx={2.75} />
      </g>
      <rect x={7} y={22} width={21} height={12} rx={1.6} fill="#fff" opacity={0.3} />

      <g fill={`url(#${cloudId})`}>
        <circle cx={35.5} cy={10.5} r={5.5} />
        <circle cx={41.5} cy={13} r={4.5} />
        <circle cx={30.5} cy={13.7} r={3.8} />
        <rect x={30.5} y={12} width={11} height={5.5} />
      </g>
      {!small && (
        <ellipse cx={33.4} cy={8.4} rx={2.4} ry={1.4} fill="#fff" opacity={0.35} transform="rotate(-30 33.4 8.4)" />
      )}
    </svg>
  );
}

export const PRODUCT_MARKS = { tether: TetherMark, customPlugins: HumanikCustomPluginsMark } as const;
export type ProductMarkName = keyof typeof PRODUCT_MARKS;
