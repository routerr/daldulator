import { useEffect, useRef, useState } from 'react';
import { useProfiles } from './hooks/useProfiles';
import { useTheme } from './hooks/useTheme';
import { calcResult } from './lib/calc';
import type { Profile } from './types';
import { ProfileSidebar } from './components/ProfileSidebar';
import { ProfileTopBar } from './components/ProfileTopBar';
import { CalculatorPanel } from './components/CalculatorPanel';

export default function App() {
  const {
    profiles,
    activeId,
    activeProfile,
    selectProfile,
    addProfile,
    renameProfile,
    removeProfile,
    commitToActive,
    resetActive,
    resetAll,
  } = useProfiles();

  const { theme, toggle: toggleTheme } = useTheme();

  // Draft lives here so the tab bar can also show the active profile's preview (y').
  const [draft, setDraft] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const focusInput = () => {
    // Focus after the state switch so we grab the currently mounted input.
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  // Clear the draft whenever the active profile changes.
  useEffect(() => {
    setDraft('');
  }, [activeId]);

  const draftNum = draft === '' ? null : Number.parseInt(draft, 10);
  // Empty or 0 -> show committed y; otherwise preview y' (storage + input).
  const isPreviewing = draftNum !== null && draftNum !== 0;

  // Per-profile result: only the active profile reflects the live preview.
  const resultFor = (profile: Profile): number => {
    if (profile.id === activeId && isPreviewing) {
      return calcResult(profile.storage + (draftNum ?? 0));
    }
    return calcResult(profile.storage);
  };

  const handleSelect = (id: string) => {
    selectProfile(id);
    focusInput();
  };

  const handleAdd = () => {
    addProfile();
    focusInput();
  };

  const handleCommit = () => {
    if (draftNum !== null && draftNum > 0) {
      commitToActive(draftNum);
    }
    setDraft('');
    inputRef.current?.focus();
  };

  const handleReset = () => {
    resetActive();
    setDraft('');
    inputRef.current?.focus();
  };

  const handleResetAll = () => {
    resetAll();
    setDraft('');
    focusInput();
  };

  // Shared props for both layouts; only one is visible at a time (responsive).
  const barProps = {
    profiles,
    activeId,
    resultFor,
    isPreviewing,
    onSelect: handleSelect,
    onRename: renameProfile,
    onRemove: removeProfile,
    onAdd: handleAdd,
    onResetAll: handleResetAll,
  };

  return (
    // Column on small/phone windows (top bar above panel); row on wider windows
    // (left sidebar beside panel).
    <div className="flex h-screen flex-col bg-ground text-text md:flex-row">
      <ProfileTopBar {...barProps} className="flex md:hidden" />
      <ProfileSidebar {...barProps} className="hidden md:flex" />
      {activeProfile && (
        <CalculatorPanel
          profile={activeProfile}
          inputRef={inputRef}
          draft={draft}
          onDraftChange={setDraft}
          isPreview={isPreviewing}
          displayValue={resultFor(activeProfile)}
          onCommit={handleCommit}
          onReset={handleReset}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      )}
    </div>
  );
}
