import { useCallback, useEffect, useRef, useState } from 'react';

export interface HorizontalScroll {
  /** Attach to the scrollable container. */
  ref: React.RefObject<HTMLDivElement>;
  canScrollLeft: boolean;
  canScrollRight: boolean;
  /** Smoothly scroll the container in the given direction. */
  scrollByDir: (dir: 'left' | 'right') => void;
}

/**
 * Track horizontal-overflow state for a scrollable container and expose
 * directional scroll controls. `deps` re-evaluates the state when the
 * content changes (e.g. tabs added/removed).
 */
export function useHorizontalScroll(deps: readonly unknown[]): HorizontalScroll {
  const ref = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 1);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 1);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    el.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [update]);

  // Re-check overflow when the dependent content (tab list) changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(update, [update, ...deps]);

  const scrollByDir = useCallback((dir: 'left' | 'right') => {
    const el = ref.current;
    if (!el) return;
    const amount = Math.max(160, el.clientWidth * 0.7);
    el.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  }, []);

  return { ref, canScrollLeft, canScrollRight, scrollByDir };
}
