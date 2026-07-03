import { useEffect, useMemo, useRef, useState } from 'react';
import {
  buildFormula,
  calcResult,
  DEFAULT_FORMULA,
  isValidFormulaConfig,
  type FormulaConfig,
} from '../lib/calc';

interface FormulaSettingsProps {
  formula: FormulaConfig;
  onChange: (next: FormulaConfig) => void;
}

type FieldKey = keyof FormulaConfig;

interface FieldDef {
  key: FieldKey;
  label: string;
  hint: string;
}

interface PlotPoint {
  x: number;
  y: number;
}

const FIELDS: FieldDef[] = [
  { key: 'base', label: '最高', hint: '基礎倍率(x 的係數)' },
  { key: 'floor', label: '最低', hint: 'x 極大時的底線倍率' },
  { key: 'baseScale', label: '基礎刻度', hint: '第一個門檻 s₀' },
  { key: 'maxScale', label: '最大刻度', hint: '最後一個門檻 s(分階-1)' },
  { key: 'tiers', label: '分階', hint: '扣減項目數量(正整數)' },
];

/** Format a number for display, trimming trailing zeros (5 -> "5", 4.5 -> "4.5"). */
function formatNum(n: number): string {
  if (!Number.isFinite(n)) return '—';
  const rounded = Math.round(n * 1e6) / 1e6;
  return String(rounded);
}

/** Create a [0, xMax] sample line with evenly spaced x values. */
function makeLinePoints(xMax: number, config: FormulaConfig): PlotPoint[] {
  const samples = Math.max(80, Math.ceil(xMax));
  const points: PlotPoint[] = [];
  for (let i = 0; i <= samples; i += 1) {
    const x = (xMax * i) / samples;
    points.push({ x, y: calcResult(x, config) });
  }
  return points;
}

/** Points marked at x = 5n (within [0, xMax]). */
function makeFiveStepMarks(xMax: number, config: FormulaConfig): PlotPoint[] {
  const points: PlotPoint[] = [];
  const maxN = Math.floor(xMax / 5);
  for (let n = 0; n <= maxN; n += 1) {
    const x = n * 5;
    points.push({ x, y: calcResult(x, config) });
  }
  return points;
}

/** Compare two configs by their five numeric fields. */
function sameConfig(a: FormulaConfig, b: FormulaConfig): boolean {
  return (
    a.base === b.base &&
    a.floor === b.floor &&
    a.baseScale === b.baseScale &&
    a.maxScale === b.maxScale &&
    a.tiers === b.tiers
  );
}

/** Build the initial draft strings from a config. */
function draftsFromConfig(config: FormulaConfig): Record<FieldKey, string> {
  return {
    base: String(config.base),
    floor: String(config.floor),
    baseScale: String(config.baseScale),
    maxScale: String(config.maxScale),
    tiers: String(config.tiers),
  };
}

/** Parse drafts into a config, or null if any field is empty/non-finite. */
function tryParse(drafts: Record<FieldKey, string>): FormulaConfig | null {
  const parsed: Partial<FormulaConfig> = {};
  for (const def of FIELDS) {
    const raw = drafts[def.key].trim();
    if (raw === '') return null;
    const n = Number(raw);
    if (!Number.isFinite(n)) return null;
    parsed[def.key] = n;
  }
  return parsed as FormulaConfig;
}

function GearIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

/** Settings modal that dynamically configures the per-profile tiered formula. */
export function FormulaSettings({ formula, onChange }: FormulaSettingsProps) {
  const [open, setOpen] = useState(false);
  const [viewportW, setViewportW] = useState<number>(() =>
    typeof window === 'undefined' ? 1200 : window.innerWidth,
  );
  const [drafts, setDrafts] = useState<Record<FieldKey, string>>(() =>
    draftsFromConfig(formula),
  );
  // Last config the drafts were synced from, so external changes (reset全部) resync
  // while local valid commits don't clobber in-progress typing.
  const lastSyncedRef = useRef<FormulaConfig>(formula);

  // Resync drafts when the prop changes externally (e.g. 重設全部 / profile switch).
  useEffect(() => {
    if (!sameConfig(lastSyncedRef.current, formula)) {
      setDrafts(draftsFromConfig(formula));
      lastSyncedRef.current = formula;
    }
  }, [formula]);

  const parsed = useMemo(() => tryParse(drafts), [drafts]);
  const isValid = parsed !== null && isValidFormulaConfig(parsed);

  const built = useMemo(
    () => (parsed && isValidFormulaConfig(parsed) ? buildFormula(parsed) : null),
    [parsed],
  );

  // Auto-save whenever the inputs form a valid config.
  useEffect(() => {
    if (parsed && isValidFormulaConfig(parsed) && !sameConfig(parsed, lastSyncedRef.current)) {
      lastSyncedRef.current = parsed;
      onChange(parsed);
    }
  }, [parsed, onChange]);

  const handleChange = (key: FieldKey, raw: string) => {
    // Keep digits, decimal point and a leading minus; reject anything else.
    const cleaned = raw.replace(/[^\d.\-]/g, '');
    setDrafts((prev) => ({ ...prev, [key]: cleaned }));
  };

  const handleRestoreDefaults = () => {
    setDrafts(draftsFromConfig(DEFAULT_FORMULA));
  };

  // Close on Escape while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onResize = () => setViewportW(window.innerWidth);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const sampleX = Math.max(parsed?.maxScale ?? formula.maxScale, 100);

  const plotConfig = parsed && isValidFormulaConfig(parsed) ? parsed : null;
  const xMax = plotConfig ? Math.max(5, plotConfig.maxScale * 1.5) : 5;
  const linePoints = useMemo(
    () => (plotConfig ? makeLinePoints(xMax, plotConfig) : []),
    [plotConfig, xMax],
  );
  const markedPoints = useMemo(
    () => (plotConfig ? makeFiveStepMarks(xMax, plotConfig) : []),
    [plotConfig, xMax],
  );

  const yMax = useMemo(() => {
    if (!plotConfig || linePoints.length === 0) return 1;
    const maxY = linePoints.reduce((m, p) => Math.max(m, p.y), 0);
    return Math.max(1, maxY);
  }, [plotConfig, linePoints]);

  const viewW = 1200;
  const viewH = 500;
  const padLeft = 44;
  const padRight = 12;
  const padTop = 12;
  const padBottom = 28;
  const chartW = viewW - padLeft - padRight;
  const chartH = viewH - padTop - padBottom;
  const sx = (x: number) => padLeft + (x / xMax) * chartW;
  const sy = (y: number) => padTop + chartH - (y / yMax) * chartH;

  const pathD =
    linePoints.length > 0
      ? linePoints
          .map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p.x)} ${sy(p.y)}`)
          .join(' ')
      : '';

  const labelEvery = viewportW < 640 ? 3 : viewportW < 1024 ? 2 : 1;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="公式設定"
        title="公式設定"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-subtext transition-colors duration-150 hover:border-blue hover:text-blue"
      >
        <GearIcon />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <div
            className="my-6 w-full max-w-6xl rounded-2xl bg-surface p-5 shadow-2xl ring-1 ring-black/20"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="公式設定"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-text">公式設定</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="關閉"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-subtext transition-colors duration-150 hover:bg-surface1 hover:text-text"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="flex flex-col gap-3">
                {FIELDS.map((def) => (
                  <label key={def.key} className="flex flex-col gap-1">
                    <span className="flex items-baseline justify-between">
                      <span className="text-sm font-medium text-text">{def.label}</span>
                      <span className="text-xs text-overlay">{def.hint}</span>
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={drafts[def.key]}
                      onChange={(e) => handleChange(def.key, e.target.value)}
                      className={`rounded-lg bg-ground px-3 py-2 text-sm tabular-nums text-text outline-none transition duration-150 focus:ring-2 ${
                        isValid
                          ? 'border border-surface1 focus:ring-blue/50'
                          : 'border border-maroon/70 focus:ring-maroon/60'
                      }`}
                    />
                  </label>
                ))}

                {!isValid && (
                  <p className="mt-1 text-xs text-maroon">
                    數值無效:五欄皆須為數字、分階為正整數、最高 ≥ 最低、最大刻度 ≥ 基礎刻度。
                  </p>
                )}

                {built && (
                  <div className="rounded-lg bg-ground/70 p-3 text-xs leading-relaxed text-subtext">
                    <div className="mb-1 font-medium text-text">預覽公式</div>
                    <div className="tabular-nums">
                      y = x·{formatNum(built.base)}
                      {built.thresholds.map((s, i) => (
                        <span key={i}>
                          {' '}− max(0, x−{formatNum(s)})·{formatNum(built.d)}
                        </span>
                      ))}
                    </div>
                    <div className="mt-1 tabular-nums">
                      每階扣減 d = {formatNum(built.d)} · 門檻 = [
                      {built.thresholds.map((s) => formatNum(s)).join(', ')}]
                    </div>
                    <div className="mt-1 tabular-nums">
                      範例 x = {sampleX} → y ={' '}
                      <span className="font-medium text-text">
                        {calcResult(sampleX, parsed as FormulaConfig)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-lg bg-ground/70 p-3">
                <div className="mb-2 text-xs font-medium text-text">公式預覽圖</div>
                {plotConfig ? (
                  <svg
                    viewBox={`0 0 ${viewW} ${viewH}`}
                    className="h-[26rem] w-full rounded-md bg-ground md:h-[32rem]"
                    role="img"
                    aria-label="公式圖表"
                  >
                    <line
                      x1={padLeft}
                      y1={padTop + chartH}
                      x2={padLeft + chartW}
                      y2={padTop + chartH}
                      className="stroke-overlay"
                      strokeWidth="1"
                    />
                    <line
                      x1={padLeft}
                      y1={padTop}
                      x2={padLeft}
                      y2={padTop + chartH}
                      className="stroke-overlay"
                      strokeWidth="1"
                    />

                    <text
                      x={padLeft + chartW + 4}
                      y={padTop + chartH + 12}
                      className="fill-subtext text-[11px]"
                    >
                      x
                    </text>
                    <text x={padLeft - 14} y={padTop - 2} className="fill-subtext text-[11px]">
                      y
                    </text>

                    <text
                      x={padLeft - 4}
                      y={padTop + chartH + 16}
                      textAnchor="end"
                      className="fill-overlay text-[10px] tabular-nums"
                    >
                      0
                    </text>
                    <text
                      x={padLeft + chartW}
                      y={padTop + chartH + 16}
                      textAnchor="middle"
                      className="fill-overlay text-[10px] tabular-nums"
                    >
                      {formatNum(xMax)}
                    </text>
                    <text
                      x={padLeft - 6}
                      y={padTop + 4}
                      textAnchor="end"
                      className="fill-overlay text-[10px] tabular-nums"
                    >
                      {formatNum(yMax)}
                    </text>

                    <path d={pathD} className="fill-none stroke-blue" strokeWidth="2" />

                    {markedPoints.map((p, i) => (
                      <g key={i}>
                        <line
                          x1={sx(p.x)}
                          y1={padTop + chartH}
                          x2={sx(p.x)}
                          y2={padTop}
                          className="stroke-surface1"
                          strokeWidth="0.6"
                          strokeDasharray="2 3"
                        />
                        <circle
                          cx={sx(p.x)}
                          cy={sy(p.y)}
                          r="2.4"
                          className="fill-green"
                        />
                        {i % labelEvery === 0 && (
                          <text
                            x={sx(p.x)}
                            y={Math.max(padTop + 10, sy(p.y) - 6)}
                            textAnchor="middle"
                            className="fill-text text-[8px] tabular-nums"
                          >
                            {formatNum(p.x)},{formatNum(p.y)}
                          </text>
                        )}
                      </g>
                    ))}
                  </svg>
                ) : (
                  <div className="flex h-[26rem] items-center justify-center rounded-md bg-ground text-xs text-overlay md:h-[32rem]">
                    參數有效後會顯示圖表
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleRestoreDefaults}
                className="rounded-lg border border-maroon px-3 py-1.5 text-xs font-medium text-maroon transition-colors duration-150 hover:bg-maroon hover:text-ground"
              >
                恢復預設
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
