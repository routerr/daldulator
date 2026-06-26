/**
 * Tiered result formula:
 *   y = x*30 + max(0, x-30)*25 + max(0, x-50)*20
 *
 * x is expected to be a non-negative integer (storage or preview value).
 * For robustness, negative values are treated as 0.
 */
export function calcResult(x: number): number {
  const base = Math.max(0, x);
  return base * 30 + Math.max(0, base - 30) * 25 + Math.max(0, base - 50) * 20;
}
