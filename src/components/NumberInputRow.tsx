import { forwardRef } from 'react';

interface NumberInputRowProps {
  /** Controlled input string (digits only). */
  value: string;
  onChange: (next: string) => void;
  /** Press "+" or Enter: commit the accumulation. */
  onCommit: () => void;
  /** Press reset: set storage back to 0. */
  onReset: () => void;
}

/** Whether the key is a single printable character (length 1, no modifier combos). */
function isPrintableChar(e: React.KeyboardEvent): boolean {
  return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
}

/** Right-column input row: [box][+][reset]. Accepts non-negative integers; Enter equals "+". */
export const NumberInputRow = forwardRef<HTMLInputElement, NumberInputRowProps>(
  function NumberInputRow({ value, onChange, onCommit, onReset }, ref) {
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onCommit();
        return;
      }
      // Allow non-printable keys (arrows, Backspace, Delete, Home/End…).
      // Block any non-digit printable character (letters, symbols, dot, minus, etc.).
      if (isPrintableChar(e) && !/^\d$/.test(e.key)) {
        e.preventDefault();
      }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      // Safety net for paste, etc.: keep digits only and strip leading zeros.
      const digits = e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
      onChange(digits);
    };

    return (
      <div className="flex w-full items-stretch gap-2">
        <input
          ref={ref}
          type="text"
          inputMode="numeric"
          autoFocus
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="輸入數字…"
          aria-label="數字輸入"
          className="min-w-0 flex-1 rounded-xl bg-surface px-4 py-3.5 text-lg tabular-nums text-text outline-none transition duration-150 placeholder:text-overlay focus:ring-2 focus:ring-blue/50"
        />
        <button
          type="button"
          onClick={onCommit}
          aria-label="累加"
          className="flex w-12 items-center justify-center rounded-xl border border-green text-2xl font-semibold text-green transition-colors duration-150 hover:bg-green hover:text-ground"
        >
          +
        </button>
        <button
          type="button"
          onClick={onReset}
          className="rounded-xl border border-maroon px-4 text-sm font-medium text-maroon transition-colors duration-150 hover:bg-maroon hover:text-ground"
        >
          重設
        </button>
      </div>
    );
  },
);
