// Inline SVG icon library — unified stroke style, inherits currentColor
// Replace all emoji characters with these icons for visual consistency

import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

function icon(
  path: React.ReactNode,
  viewBox = '0 0 16 16',
  fill?: string,
) {
  return ({ size = 16, className }: IconProps) => (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill={fill || 'none'}
      stroke={fill ? undefined : 'currentColor'}
      strokeWidth={fill ? undefined : 1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ flexShrink: 0 }}
    >
      {path}
    </svg>
  );
}

// ── Semantic Icons ──

export const IconCalendar = icon(
  <>
    <rect x="1.5" y="2.5" width="13" height="12" rx="1.5" />
    <path d="M1.5 5.5h13M4.5 1v3M11.5 1v3" />
  </>,
);

export const IconSearch = icon(
  <>
    <circle cx="6.5" cy="6.5" r="4.5" />
    <path d="M10 10l4.5 4.5" />
  </>,
);

export const IconStar = icon(
  <path d="M8 1.3l1.8 3.7 4 .6-2.9 2.8.7 4L8 10.5l-3.6 1.9.7-4-2.9-2.8 4-.6z" />,
  '0 0 16 16',
  'currentColor',
);

export const IconClock = icon(
  <>
    <circle cx="8" cy="8" r="6.5" />
    <path d="M8 4.5V8l3 1.5" />
  </>,
);

export const IconDownload = icon(
  <>
    <path d="M3 10.5v3a1 1 0 001 1h8a1 1 0 001-1v-3" />
    <path d="M8 1.5v9M4.5 7L8 10.5 11.5 7" />
  </>,
);

export const IconUpload = icon(
  <>
    <path d="M3 10.5v3a1 1 0 001 1h8a1 1 0 001-1v-3" />
    <path d="M4.5 5.5L8 2l3.5 3.5M8 2v9" />
  </>,
);

export const IconEdit = icon(
  <>
    <path d="M11 1.5l3.5 3.5-8 8L2.5 13.5l.5-4z" />
  </>,
);

export const IconTrash = icon(
  <>
    <path d="M2.5 3.5h11M6 3V2a1 1 0 011-1h2a1 1 0 011 1v1" />
    <path d="M3.5 3.5l.8 9.5a1 1 0 001 1h5.4a1 1 0 001-1l.8-9.5" />
  </>,
);

export const IconBarChart = icon(
  <>
    <path d="M2.5 13.5h11" />
    <rect x="3.5" y="7.5" width="2.5" height="6" rx="0.5" />
    <rect x="7" y="4.5" width="2.5" height="9" rx="0.5" />
    <rect x="10.5" y="1.5" width="2.5" height="12" rx="0.5" />
  </>,
);

export const IconClipboard = icon(
  <>
    <rect x="3.5" y="2" width="9" height="12.5" rx="1.5" />
    <path d="M5.5 1.5h5a1 1 0 011 1v.75a.25.25 0 01-.25.25H4.75A.25.25 0 014.5 3.25V2.5a1 1 0 011-1z" />
    <path d="M6 5.5h4M6 8h4M6 10.5h2.5" />
  </>,
);

export const IconPlus = icon(
  <>
    <path d="M8 2v12M2 8h12" />
  </>,
);

export const IconArrowLeft = icon(
  <path d="M10 3L4.5 8 10 13" />,
);

// ── Status & UI Icons ──

export const IconCheck = icon(
  <path d="M3 8l3.5 3.5L13 5" />,
);

export const IconClose = icon(
  <>
    <path d="M3 3l10 10M13 3L3 13" />
  </>,
);

export const IconMore = icon(
  <>
    <circle cx="3" cy="8" r="1" fill="currentColor" stroke="none" />
    <circle cx="8" cy="8" r="1" fill="currentColor" stroke="none" />
    <circle cx="13" cy="8" r="1" fill="currentColor" stroke="none" />
  </>,
);

export const IconDrag = icon(
  <>
    <circle cx="4" cy="3.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="12" cy="3.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="4" cy="8" r="1" fill="currentColor" stroke="none" />
    <circle cx="12" cy="8" r="1" fill="currentColor" stroke="none" />
    <circle cx="4" cy="12.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12.5" r="1" fill="currentColor" stroke="none" />
  </>,
);

// ── Compound status icon: traffic light dot ──
// Used in place of 🔴🟢🟡⚪ emoji circles
export function StatusDot({ color, size = 8 }: { color: string; size?: number }) {
  return (
    <span
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        flexShrink: 0,
      }}
    />
  );
}
