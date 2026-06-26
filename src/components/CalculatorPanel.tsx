import { type RefObject } from 'react';
import type { Profile } from '../types';
import type { Theme } from '../hooks/useTheme';
import { ResultDisplay } from './ResultDisplay';
import { NumberInputRow } from './NumberInputRow';
import { ThemeToggle } from './ThemeToggle';

interface CalculatorPanelProps {
  profile: Profile;
  inputRef: RefObject<HTMLInputElement>;
  draft: string;
  onDraftChange: (next: string) => void;
  isPreview: boolean;
  displayValue: number;
  onCommit: () => void;
  onReset: () => void;
  theme: Theme;
  onToggleTheme: () => void;
}

/** Right column: result display + number input row. Fully controlled by App. */
export function CalculatorPanel({
  profile,
  inputRef,
  draft,
  onDraftChange,
  isPreview,
  displayValue,
  onCommit,
  onReset,
  theme,
  onToggleTheme,
}: CalculatorPanelProps) {
  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-8 sm:py-4">
        <h2 className="truncate text-base font-semibold text-text sm:text-lg">
          {profile.name}
        </h2>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-4 sm:px-8">
        <div className="w-full max-w-md">
          <ResultDisplay value={displayValue} isPreview={isPreview} />
          <NumberInputRow
            ref={inputRef}
            value={draft}
            onChange={onDraftChange}
            onCommit={onCommit}
            onReset={onReset}
          />
        </div>
      </div>
    </section>
  );
}
