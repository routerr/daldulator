import { useEffect, useRef, type RefObject } from 'react';
import type { Profile } from '../types';
import type { Theme } from '../hooks/useTheme';
import { ResultDisplay } from './ResultDisplay';
import { NumberInputRow } from './NumberInputRow';
import { ThemeToggle } from './ThemeToggle';
import { FormulaSettings } from './FormulaSettings';
import type { ProfileRenameControls } from './profileBar';
import type { FormulaConfig } from '../lib/calc';

interface CalculatorPanelProps extends ProfileRenameControls {
  profile: Profile;
  inputRef: RefObject<HTMLInputElement>;
  draft: string;
  onDraftChange: (next: string) => void;
  isPreview: boolean;
  displayValue: number;
  onCommit: () => void;
  onReset: () => void;
  onFormulaChange: (id: string, formula: FormulaConfig) => void;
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
  onFormulaChange,
  theme,
  onToggleTheme,
  editingProfileId,
  renameDraft,
  renameFocusTarget,
  onStartRename,
  onRenameDraftChange,
  onCommitRename,
  onCancelRename,
  onRenameBlur,
}: CalculatorPanelProps) {
  const titleInputRef = useRef<HTMLInputElement>(null);
  const isRenaming = editingProfileId === profile.id;

  useEffect(() => {
    if (isRenaming && renameFocusTarget === 'panel') {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    }
  }, [isRenaming, renameFocusTarget]);

  const handleRenameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onCommitRename();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancelRename();
    }
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-8 sm:py-4">
        {isRenaming ? (
          <input
            ref={titleInputRef}
            value={renameDraft}
            data-profile-name-editor={profile.id}
            onChange={(e) => onRenameDraftChange(e.target.value)}
            onBlur={onRenameBlur}
            onKeyDown={handleRenameKeyDown}
            aria-label={`重新命名分頁 ${profile.name}`}
            className="min-w-0 flex-1 rounded-lg bg-surface px-2 py-1 text-base font-semibold text-text outline-none transition duration-150 focus:ring-2 focus:ring-blue/50 sm:text-lg"
          />
        ) : (
          <h2
            className="min-w-0 flex-1 truncate text-base font-semibold text-text sm:text-lg"
            onDoubleClick={() => onStartRename(profile.id, 'panel')}
            title="雙擊改名"
          >
            {profile.name}
          </h2>
        )}
        <div className="flex items-center gap-1">
          <FormulaSettings
            formula={profile.formula}
            onChange={(next) => onFormulaChange(profile.id, next)}
          />
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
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
