import type { Profile } from '../types';

const STORAGE_KEY = 'daldulator.profiles.v1';

/** Validate unknown data as a well-formed Profile to guard against tampered/legacy state. */
function isValidProfile(value: unknown): value is Profile {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    typeof p.name === 'string' &&
    typeof p.storage === 'number' &&
    Number.isFinite(p.storage)
  );
}

/** Load profiles from localStorage; returns null on missing/invalid data so the caller can seed defaults. */
export function loadProfiles(): Profile[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const profiles = parsed.filter(isValidProfile);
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
