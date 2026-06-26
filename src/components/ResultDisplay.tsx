import { useFittedFontSize } from '../hooks/useFittedFontSize';

interface ResultDisplayProps {
  /** The result to display (committed y, or previewed y'). */
  value: number;
  /** Whether we are previewing (input has a non-zero value); drives style and label. */
  isPreview: boolean;
}

/**
 * Large result readout above the input. The number auto-sizes so each digit is
 * ~1/7 of the area width (fixed default up to 6 digits), shrinking to fit when
 * the value is longer. Shows y by default, switches to preview y' while typing.
 */
export function ResultDisplay({ value, isPreview }: ResultDisplayProps) {
  const text = value.toLocaleString();
  const { containerRef, fontSize } = useFittedFontSize(text);

  return (
    <div className="flex flex-col items-center gap-2 py-6 sm:py-8">
      <span
        className={`text-xs font-medium uppercase tracking-widest transition-colors duration-150 ${
          isPreview ? 'text-blue' : 'text-subtext'
        }`}
      >
        {isPreview ? '預覽結果' : '目前結果'}
      </span>
      <div
        ref={containerRef}
        className="flex w-full justify-center overflow-hidden"
      >
        <span
          style={{ fontSize: `${fontSize}px` }}
          className={`font-semibold leading-none tabular-nums tracking-tight transition-colors duration-150 ${
            isPreview ? 'text-blue' : 'text-text'
          }`}
        >
          {text}
        </span>
      </div>
    </div>
  );
}
