import React from 'react';

// Gold, silver, bronze; everyone else gets a plain outline.
const medals: { [place: number]: string } = {
  1: 'bg-[#f7c93e] text-[#4a3200]',
  2: 'bg-[#c8ced5] text-[#2f353b]',
  3: 'bg-[#dc9a63] text-[#46230a]'
};

// `place` is null until someone has scored. The empty circle keeps names from shifting.
export const PlaceBadge: React.FC<{ place: number | null }> = ({ place }) => (
  <span
    role={place ? 'img' : undefined}
    aria-label={place ? `Place ${place}` : undefined}
    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
      place === null ? 'bg-stone-100' : medals[place] ?? 'border border-stone-300 text-stone-500'
    }`}
  >
    {place}
  </span>
);
