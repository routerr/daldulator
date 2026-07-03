import type { FormulaConfig } from './lib/calc';

/** Data model for a single profile (tab). */
export interface Profile {
  /** Stable unique id, decoupled from the display name so rename/delete is safe. */
  id: string;
  /** Display name, generated from the sequence by default (A, B…, A1…); user-renamable. */
  name: string;
  /** Accumulator value, starts at 0; the current input is added on pressing "+". */
  storage: number;
  /** Per-profile tiered formula config; reset only by "重設全部". */
  formula: FormulaConfig;
}
