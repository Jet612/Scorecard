import React, { useState } from 'react';

interface ScoreInputProps {
  label: string;
  score: number | undefined;
  isLast: boolean;
  onChange: (score: number | undefined) => void;
  onEnter: (input: HTMLInputElement) => void;
}

export const ScoreInput: React.FC<ScoreInputProps> = ({ label, score, isLast, onChange, onEnter }) => {
  // What is being typed, so a lone "-" can exist on the way to "-5".
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? (score === undefined ? '' : String(score));

  const update = (next: string) => {
    if (!/^-?\d{0,7}$/.test(next)) return;
    setDraft(next);
    onChange(/\d/.test(next) ? parseInt(next, 10) : undefined);
  };

  return (
    <div className="score-input relative">
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        enterKeyHint={isLast ? 'done' : 'next'}
        data-score-input
        aria-label={label}
        placeholder="–"
        value={text}
        onChange={(e) => update(e.target.value)}
        onFocus={(e) => e.target.select()}
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onEnter(e.currentTarget);
        }}
        className="block w-20 rounded-lg border border-stone-300 bg-stone-50 py-2.5 pl-6 pr-2 sm:w-24 sm:pr-3 text-right text-lg font-bold tabular-nums text-stone-900 placeholder:font-normal placeholder:text-stone-300 focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary-500"
      />
      {/* Phone number pads often have no minus key. index.css shows this on touch screens only. */}
      <button
        type="button"
        tabIndex={-1}
        aria-label="Switch between plus and minus"
        onPointerDown={(e) => e.preventDefault()}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => update(text.startsWith('-') ? text.slice(1) : `-${text}`)}
        className="sign-toggle absolute inset-y-0 left-0 w-7 items-center justify-center text-lg text-stone-500"
      >
        ±
      </button>
    </div>
  );
};
