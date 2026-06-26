import { useEffect, useRef, useState, type RefObject } from 'react';

const REF_FONT_PX = 100; // Reference size used for canvas measurement.
const DEFAULT_DIGITS = 4; // Up to 4 digits render at the default (max) size.
const FILL_RATIO = 0.92; // A 4-digit number fills ~92% of the area at default size.
const FONT_WEIGHT = '600'; // Matches the result's font-semibold.
const MIN_FONT_PX = 24;

/** Largest formatted number that should still use the default size, e.g. "9,999". */
const DEFAULT_SAMPLE = (10 ** DEFAULT_DIGITS - 1).toLocaleString();

interface FittedFontSize {
  containerRef: RefObject<HTMLDivElement>;
  fontSize: number;
}

/**
 * Size `text` so a DEFAULT_DIGITS-digit number fills most of the container at a
 * fixed default (maximum) size; shorter numbers keep that size, and longer ones
 * shrink to fit the full container width. Recomputes on text change and resize.
 */
export function useFittedFontSize(text: string): FittedFontSize {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fontSize, setFontSize] = useState(96);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) return;

    const compute = () => {
      const width = el.clientWidth;
      if (width <= 0) return;
      const family = getComputedStyle(el).fontFamily;
      ctx.font = `${FONT_WEIGHT} ${REF_FONT_PX}px ${family}`;
      const sampleAtRef = ctx.measureText(DEFAULT_SAMPLE).width;
      const textAtRef = ctx.measureText(text).width || sampleAtRef;

      // Default size: a DEFAULT_DIGITS number spans FILL_RATIO of the width.
      const maxFont = (width * FILL_RATIO * REF_FONT_PX) / sampleAtRef;
      const textAtMax = (textAtRef * maxFont) / REF_FONT_PX;

      // Shrink to fit the full width once the number outgrows the default size.
      const fitted = textAtMax > width ? (maxFont * width) / textAtMax : maxFont;
      setFontSize(Math.max(MIN_FONT_PX, Math.round(fitted * 10) / 10));
    };

    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text]);

  return { containerRef, fontSize };
}
