import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Profile } from '../types';
import { DEFAULT_FORMULA, type FormulaConfig, isValidFormulaConfig } from '../lib/calc';
import { nameForIndex, nextDefaultName } from '../lib/naming';
import { loadProfiles, saveProfiles } from '../lib/storage';

/** Generate a stable unique id, preferring crypto.randomUUID with a random fallback. */
function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
}

/** Create a brand-new profile with the given name (storage starts at 0, default formula). */
function createProfile(name: string): Profile {
  return { id: makeId(), name, storage: 0, formula: { ...DEFAULT_FORMULA } };
}

/** Create a new profile carrying the "next default name" derived from existing profiles. */
function createNext(profiles: readonly Profile[]): Profile {
  return createProfile(nextDefaultName(profiles.map((p) => p.name)));
}

/** Create the initial/default profile (the first name in the sequence). */
function createDefaultProfile(): Profile {
  return createProfile(nameForIndex(0));
}

export interface UseProfiles {
  profiles: Profile[];
  activeId: string;
  activeProfile: Profile;
  selectProfile: (id: string) => void;
  addProfile: () => void;
  renameProfile: (id: string, name: string) => void;
  removeProfile: (id: string) => void;
  commitToActive: (amount: number) => void;
  updateFormula: (id: string, formula: FormulaConfig) => void;
  resetActive: () => void;
  resetAll: () => void;
}

/** Central store for all profile state, actions, and localStorage persistence. */
export function useProfiles(): UseProfiles {
  const [profiles, setProfiles] = useState<Profile[]>(() => {
    const loaded = loadProfiles();
    return loaded ?? [createDefaultProfile()];
  });
  const [activeId, setActiveId] = useState<string>(() => '');

  // Keep activeId pointing at an existing profile (on first mount / after data changes).
  useEffect(() => {
    if (profiles.length > 0 && !profiles.some((p) => p.id === activeId)) {
      setActiveId(profiles[0].id);
    }
  }, [profiles, activeId]);

  // Persist to localStorage on every profiles change.
  useEffect(() => {
    saveProfiles(profiles);
  }, [profiles]);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeId) ?? profiles[0],
    [profiles, activeId],
  );

  const selectProfile = useCallback((id: string) => setActiveId(id), []);

  const addProfile = useCallback(() => {
    setProfiles((prev) => {
      const next = createNext(prev);
      setActiveId(next.id);
      return [...prev, next];
    });
  }, []);

  const renameProfile = useCallback((id: string, name: string) => {
    const trimmed = name.trim();
    if (trimmed === '') return; // Blank name -> keep the original (no update).
    setProfiles((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name: trimmed } : p)),
    );
  }, []);

  const removeProfile = useCallback(
    (id: string) => {
      setProfiles((prev) => {
        const idx = prev.findIndex((p) => p.id === id);
        if (idx === -1) return prev;
        const remaining = prev.filter((p) => p.id !== id);

        if (remaining.length === 0) {
          // Deleted the last one -> recreate the default profile and make it active.
          const fresh = createDefaultProfile();
          setActiveId(fresh.id);
          return [fresh];
        }

        // If the deleted profile was active, pick a neighbor to take over.
        if (id === activeId) {
          const neighbor = remaining[Math.min(idx, remaining.length - 1)];
          setActiveId(neighbor.id);
        }
        return remaining;
      });
    },
    [activeId],
  );

  const commitToActive = useCallback(
    (amount: number) => {
      if (!Number.isFinite(amount) || amount <= 0) return;
      setProfiles((prev) =>
        prev.map((p) =>
          p.id === activeId ? { ...p, storage: p.storage + amount } : p,
        ),
      );
    },
    [activeId],
  );

  const updateFormula = useCallback((id: string, formula: FormulaConfig) => {
    if (!isValidFormulaConfig(formula)) return; // Ignore invalid configs (keep the last valid).
    setProfiles((prev) =>
      prev.map((p) => (p.id === id ? { ...p, formula: { ...formula } } : p)),
    );
  }, []);

  const resetActive = useCallback(() => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === activeId ? { ...p, storage: 0 } : p)),
    );
  }, [activeId]);

  const resetAll = useCallback(() => {
    // Remove every profile and return the app to its initial single-default state.
    const fresh = createDefaultProfile();
    setActiveId(fresh.id);
    setProfiles([fresh]);
  }, []);

  return {
    profiles,
    activeId: activeProfile?.id ?? activeId,
    activeProfile,
    selectProfile,
    addProfile,
    renameProfile,
    removeProfile,
    commitToActive,
    updateFormula,
    resetActive,
    resetAll,
  };
}
