/**
 * Default name sequence: 檔案1, 檔案2, 檔案3, … (a simple 1-based counter).
 */
export function nameForIndex(i: number): string {
  return `檔案${i + 1}`;
}

/**
 * Returns the first unused default name in the sequence.
 *
 * - Reuses names freed by deletion (e.g. after deleting A, the next add yields A again).
 * - Naturally returns 'A' when everything is gone (existingNames is empty).
 */
export function nextDefaultName(existingNames: readonly string[]): string {
  const used = new Set(existingNames);
  for (let i = 0; ; i += 1) {
    const candidate = nameForIndex(i);
    if (!used.has(candidate)) {
      return candidate;
    }
  }
}
