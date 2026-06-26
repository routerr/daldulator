import type { Theme } from '../hooks/useTheme';

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
}

function SunIcon() {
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
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

/** Sun/moon button that switches between the Mocha (dark) and Latte (light) themes. */
export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'mocha';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? '切換為淺色主題' : '切換為深色主題'}
      title={isDark ? '切換為淺色主題' : '切換為深色主題'}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-subtext transition-colors duration-150 hover:border-blue hover:text-blue"
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
