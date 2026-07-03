/**
 * Tiered result formula, configurable per profile.
 *
 * Given a {@link FormulaConfig}:
 *   base      = 最高   (the peak / base rate, e.g. 30)
 *   floor     = 最低   (the floor rate reached for very large x, e.g. 15)
 *   baseScale = 基礎刻度 (first threshold s0, e.g. 30)
 *   maxScale  = 最大刻度 (last threshold s(分階-1), e.g. 90)
 *   tiers     = 分階   (number of deduction terms, e.g. 3)
 *
 * Derived:
 *   d          = (base - floor) / tiers            // per-tier deduction coefficient
 *   step       = (maxScale - baseScale) / (tiers-1) // uniform threshold spacing
 *   thresholds = [baseScale, baseScale+step, ..., maxScale]   // `tiers` values
 *
 * Result (computed in float, then ceiled to an int for display):
 *   y = base*x - Σ max(0, x - s_i) * d
 *
 * Default config (最高=30, 最低=15, 基礎刻度=30, 最大刻度=90, 分階=3) reproduces
 *   y = x*30 - max(0,x-30)*5 - max(0,x-60)*5 - max(0,x-90)*5
 */

export interface FormulaConfig {
  /** 最高 — peak / base rate (the leading multiplier of x). */
  base: number;
  /** 最低 — floor rate reached for very large x. */
  floor: number;
  /** 基礎刻度 — first threshold (s0). */
  baseScale: number;
  /** 最大刻度 — last threshold (s(tiers-1)). */
  maxScale: number;
  /** 分階 — number of deduction terms (>= 1). */
  tiers: number;
}

/** Default config: reproduces x*30 - max(0,x-30)*5 - max(0,x-60)*5 - max(0,x-90)*5. */
export const DEFAULT_FORMULA: FormulaConfig = {
  base: 30,
  floor: 15,
  baseScale: 30,
  maxScale: 90,
  tiers: 3,
};

export interface BuiltFormula {
  base: number;
  /** Per-tier deduction coefficient d = (base - floor) / tiers. */
  d: number;
  /** Sorted deduction thresholds; length === tiers. */
  thresholds: number[];
}

/** Expand a {@link FormulaConfig} into the numeric pieces used for evaluation. */
export function buildFormula(config: FormulaConfig): BuiltFormula {
  const { base, floor, baseScale, maxScale, tiers } = config;
  const d = (base - floor) / tiers;
  const thresholds: number[] = [];
  if (tiers <= 1) {
    thresholds.push(baseScale);
  } else {
    const step = (maxScale - baseScale) / (tiers - 1);
    for (let i = 0; i < tiers; i += 1) {
      thresholds.push(baseScale + step * i);
    }
  }
  return { base, d, thresholds };
}

/**
 * Whether a config is well-formed enough to evaluate:
 * all fields finite, tiers a positive integer, base >= floor, maxScale >= baseScale.
 */
export function isValidFormulaConfig(config: unknown): config is FormulaConfig {
  if (typeof config !== 'object' || config === null) return false;
  const c = config as Record<string, unknown>;
  return (
    typeof c.base === 'number' &&
    Number.isFinite(c.base) &&
    typeof c.floor === 'number' &&
    Number.isFinite(c.floor) &&
    typeof c.baseScale === 'number' &&
    Number.isFinite(c.baseScale) &&
    typeof c.maxScale === 'number' &&
    Number.isFinite(c.maxScale) &&
    typeof c.tiers === 'number' &&
    Number.isFinite(c.tiers) &&
    Number.isInteger(c.tiers) &&
    c.tiers >= 1 &&
    c.base >= c.floor &&
    c.maxScale >= c.baseScale
  );
}

/**
 * Evaluate y for a given x under the supplied config.
 *
 * x is clamped to 0 (negatives treated as 0). All arithmetic is done in float;
 * the final result is ceiled to an integer for display.
 */
export function calcResult(x: number, config: FormulaConfig = DEFAULT_FORMULA): number {
  const baseX = Math.max(0, x);
  const { base, d, thresholds } = buildFormula(config);
  let y = base * baseX;
  for (const s of thresholds) {
    y -= Math.max(0, baseX - s) * d;
  }
  return Math.ceil(y);
}
