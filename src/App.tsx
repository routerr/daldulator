import { useCallback, useEffect, useRef, useState } from 'react';
import { useProfiles } from './hooks/useProfiles';
import { useTheme } from './hooks/useTheme';
import { calcResult } from './lib/calc';
import type { Profile } from './types';
import { ProfileSidebar } from './components/ProfileSidebar';
import { ProfileTopBar } from './components/ProfileTopBar';
import { CalculatorPanel } from './components/CalculatorPanel';
import type { RenameFocusTarget } from './components/profileBar';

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
    updateFormula,
    resetActive,
    resetAll,
  } = useProfiles();

  const { theme, toggle: toggleTheme } = useTheme();

  // Draft lives here so the tab bar can also show the active profile's preview (y').
  const [draft, setDraft] = useState('');
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [renameFocusTarget, setRenameFocusTarget] =
    useState<RenameFocusTarget | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const editingProfileIdRef = useRef<string | null>(null);
  const focusInput = () => {
    // Focus after the state switch so we grab the currently mounted input.
    requestAnimationFrame(() => {
      if (!editingProfileIdRef.current) {
        inputRef.current?.focus();
      }
    });
  };

  const commitRename = useCallback(() => {
    if (!editingProfileIdRef.current) return;
    renameProfile(editingProfileIdRef.current, renameDraft);
    editingProfileIdRef.current = null;
    setEditingProfileId(null);
    setRenameFocusTarget(null);
  }, [renameDraft, renameProfile]);

  const cancelRename = useCallback(() => {
    editingProfileIdRef.current = null;
    setEditingProfileId(null);
    setRenameDraft('');
    setRenameFocusTarget(null);
  }, []);

  const startRename = useCallback(
    (id: string, target: RenameFocusTarget) => {
      const profile = profiles.find((p) => p.id === id);
      if (!profile) return;
      editingProfileIdRef.current = id;
      setEditingProfileId(id);
      setRenameDraft(profile.name);
      setRenameFocusTarget(target);
      selectProfile(id);
    },
    [profiles, selectProfile],
  );

  const handleRenameBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const nextTarget = e.relatedTarget as HTMLElement | null;
    if (
      nextTarget?.dataset.profileNameEditor === editingProfileIdRef.current
    ) {
      return;
    }
    commitRename();
  };

  const renameControls = {
    editingProfileId,
    renameDraft,
    renameFocusTarget,
    onStartRename: startRename,
    onRenameDraftChange: setRenameDraft,
    onCommitRename: commitRename,
    onCancelRename: cancelRename,
    onRenameBlur: handleRenameBlur,
  };

  // Clear the draft whenever the active profile changes.
  useEffect(() => {
    setDraft('');
  }, [activeId]);

  useEffect(() => {
    if (
      editingProfileId !== null &&
      !profiles.some((profile) => profile.id === editingProfileId)
    ) {
      cancelRename();
    }
  }, [cancelRename, editingProfileId, profiles]);

  const draftNum = draft === '' ? null : Number.parseInt(draft, 10);
  // Empty or 0 -> show committed y; otherwise preview y' (storage + input).
  const isPreviewing = draftNum !== null && draftNum !== 0;

  // Per-profile result: only the active profile reflects the live preview.
  const resultFor = (profile: Profile): number => {
    if (profile.id === activeId && isPreviewing) {
      return calcResult(profile.storage + (draftNum ?? 0), profile.formula);
    }
    return calcResult(profile.storage, profile.formula);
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
    onRemove: removeProfile,
    onAdd: handleAdd,
    onResetAll: handleResetAll,
    ...renameControls,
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
          onFormulaChange={updateFormula}
          theme={theme}
          onToggleTheme={toggleTheme}
          {...renameControls}
        />
      )}
    </div>
  );
}
