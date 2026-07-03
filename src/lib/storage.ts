import type { Profile } from '../types';
import { DEFAULT_FORMULA, isValidFormulaConfig } from './calc';

const STORAGE_KEY = 'daldulator.profiles.v1';

/** Validate the always-required core fields (id/name/storage). */
function hasCoreFields(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    typeof p.name === 'string' &&
    typeof p.storage === 'number' &&
    Number.isFinite(p.storage)
  );
}

/** Ensure a profile carries a valid formula, falling back to the default (legacy data). */
function normalizeProfile(value: unknown): Profile | null {
  if (!hasCoreFields(value)) return null;
  const p = value as Profile;
  return { ...p, formula: isValidFormulaConfig(p.formula) ? p.formula : { ...DEFAULT_FORMULA } };
}

/** Load profiles from localStorage; returns null on missing/invalid data so the caller can seed defaults. */
export function loadProfiles(): Profile[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const profiles = parsed.map(normalizeProfile).filter((p): p is Profile => p !== null);
    return profiles.length > 0 ? profiles : null;
  } catch {
    return null;
  }
}

/** Persist profiles to localStorage; silently skips when storage is unavailable. */
export function saveProfiles(profiles: readonly Profile[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    /* Storage unavailable: run in-memory only. */
  }
}
