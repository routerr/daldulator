import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useProfiles } from './useProfiles';
import { DEFAULT_FORMULA } from '../lib/calc';

beforeEach(() => {
  localStorage.clear();
});

describe('useProfiles', () => {
  it('starts with a single default profile 檔案1 at storage 0', () => {
    const { result } = renderHook(() => useProfiles());
    expect(result.current.profiles).toHaveLength(1);
    expect(result.current.profiles[0].name).toBe('檔案1');
    expect(result.current.activeProfile.storage).toBe(0);
  });

  it('accumulates committed amounts onto the active profile', () => {
    const { result } = renderHook(() => useProfiles());
    act(() => result.current.commitToActive(40));
    act(() => result.current.commitToActive(10));
    expect(result.current.activeProfile.storage).toBe(50);
  });

  it('ignores non-positive commits', () => {
    const { result } = renderHook(() => useProfiles());
    act(() => result.current.commitToActive(0));
    act(() => result.current.commitToActive(-5));
    expect(result.current.activeProfile.storage).toBe(0);
  });

  it('reset sets the active storage back to 0', () => {
    const { result } = renderHook(() => useProfiles());
    act(() => result.current.commitToActive(25));
    act(() => result.current.resetActive());
    expect(result.current.activeProfile.storage).toBe(0);
  });

  it('keeps formula when resetting only active storage', () => {
    const { result } = renderHook(() => useProfiles());
    const id = result.current.activeProfile.id;
    act(() =>
      result.current.updateFormula(id, {
        base: 40,
        floor: 12,
        baseScale: 20,
        maxScale: 80,
        tiers: 4,
      }),
    );
    act(() => result.current.commitToActive(25));
    act(() => result.current.resetActive());
    expect(result.current.activeProfile.storage).toBe(0);
    expect(result.current.activeProfile.formula).toEqual({
      base: 40,
      floor: 12,
      baseScale: 20,
      maxScale: 80,
      tiers: 4,
    });
  });

  it('adds a new profile named 檔案2 and makes it active', () => {
    const { result } = renderHook(() => useProfiles());
    act(() => result.current.addProfile());
    expect(result.current.profiles).toHaveLength(2);
    expect(result.current.activeProfile.name).toBe('檔案2');
  });

  it('renames a profile, ignoring blank names', () => {
    const { result } = renderHook(() => useProfiles());
    const id = result.current.activeProfile.id;
    act(() => result.current.renameProfile(id, 'Work'));
    expect(result.current.activeProfile.name).toBe('Work');
    act(() => result.current.renameProfile(id, '   '));
    expect(result.current.activeProfile.name).toBe('Work');
  });

  it('resetAll wipes everything back to a single default 檔案1', () => {
    const { result } = renderHook(() => useProfiles());
    act(() => result.current.addProfile());
    act(() => result.current.addProfile());
    act(() => result.current.commitToActive(99));
    act(() => result.current.resetAll());
    expect(result.current.profiles).toHaveLength(1);
    expect(result.current.profiles[0].name).toBe('檔案1');
    expect(result.current.activeProfile.storage).toBe(0);
    expect(result.current.activeProfile.formula).toEqual(DEFAULT_FORMULA);
    expect(result.current.activeId).toBe(result.current.profiles[0].id);
  });

  it('stores formula per profile independently', () => {
    const { result } = renderHook(() => useProfiles());

    const firstId = result.current.activeProfile.id;
    act(() =>
      result.current.updateFormula(firstId, {
        base: 35,
        floor: 10,
        baseScale: 25,
        maxScale: 95,
        tiers: 3,
      }),
    );

    act(() => result.current.addProfile());
    const secondId = result.current.activeProfile.id;
    expect(result.current.activeProfile.formula).toEqual(DEFAULT_FORMULA);

    act(() =>
      result.current.updateFormula(secondId, {
        base: 28,
        floor: 14,
        baseScale: 30,
        maxScale: 75,
        tiers: 2,
      }),
    );

    act(() => result.current.selectProfile(firstId));
    expect(result.current.activeProfile.formula).toEqual({
      base: 35,
      floor: 10,
      baseScale: 25,
      maxScale: 95,
      tiers: 3,
    });

    act(() => result.current.selectProfile(secondId));
    expect(result.current.activeProfile.formula).toEqual({
      base: 28,
      floor: 14,
      baseScale: 30,
      maxScale: 75,
      tiers: 2,
    });
  });

  it('recreates a default 檔案1 when the last profile is removed', () => {
    const { result } = renderHook(() => useProfiles());
    const id = result.current.activeProfile.id;
    act(() => result.current.removeProfile(id));
    expect(result.current.profiles).toHaveLength(1);
    expect(result.current.profiles[0].name).toBe('檔案1');
    expect(result.current.profiles[0].id).not.toBe(id);
  });
});
