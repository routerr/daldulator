import { describe, expect, it } from 'vitest';
import { nameForIndex, nextDefaultName } from './naming';

describe('nameForIndex — default name sequence (檔案N, 1-based)', () => {
  it('maps index 0 to 檔案1', () => {
    expect(nameForIndex(0)).toBe('檔案1');
  });

  it('increments the counter with the index', () => {
    expect(nameForIndex(1)).toBe('檔案2');
    expect(nameForIndex(25)).toBe('檔案26');
    expect(nameForIndex(99)).toBe('檔案100');
  });
});

describe('nextDefaultName — first unused name in the sequence', () => {
  it('returns 檔案1 when nothing exists', () => {
    expect(nextDefaultName([])).toBe('檔案1');
  });

  it('returns the next sequential name for a full prefix', () => {
    expect(nextDefaultName(['檔案1', '檔案2', '檔案3'])).toBe('檔案4');
  });

  it('reuses a freed-up gap rather than always appending', () => {
    // '檔案2' was deleted -> the gap is reused.
    expect(nextDefaultName(['檔案1', '檔案3'])).toBe('檔案2');
  });

  it('ignores custom (renamed) names not in the sequence', () => {
    expect(nextDefaultName(['Hello', 'World'])).toBe('檔案1');
  });
});
