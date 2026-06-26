import { useEffect, useRef, useState } from 'react';
import type { Profile } from '../types';

type Orientation = 'horizontal' | 'vertical';

interface ProfileTabProps {
  profile: Profile;
  isActive: boolean;
  /** Result to show next to the name (committed y, or live preview y'). */
  resultValue: number;
  /** Whether the shown result is a preview (drives accent styling). */
  isPreview: boolean;
  /** Layout: 'vertical' for the sidebar, 'horizontal' for the mobile top bar. */
  orientation: Orientation;
  onSelect: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
}

/**
 * A single tab showing [name][result][×]. Single click/tap switches, double
 * click/tap renames inline. In horizontal (mobile) mode the tab sizes to its
 * content and the "×" stays visible while active so it is reachable by touch;
 * in vertical (desktop) mode the tab is full width and "×" appears on hover.
 */
export function ProfileTab({
  profile,
  isActive,
  resultValue,
  isPreview,
  orientation,
  onSelect,
  onRename,
  onRemove,
}: ProfileTabProps) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const isHorizontal = orientation === 'horizontal';

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  // Keep the active tab visible inside its scrolling container.
  useEffect(() => {
    if (isActive && !editing) {
      rootRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [isActive, editing]);

  const startEditing = () => {
    setDraftName(profile.name);
    setEditing(true);
  };

  const commitName = () => {
    onRename(profile.id, draftName); // Hook restores the original name when blank
    setEditing(false);
  };

  const cancelEditing = () => {
    setDraftName(profile.name);
    setEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitName();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEditing();
    }
  };

  const shape = isHorizontal
    ? 'inline-flex shrink-0 whitespace-nowrap'
    : 'flex w-full';
  const base = `group items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150 cursor-pointer select-none ${shape}`;
  const activeCls = isActive
    ? 'border-transparent bg-ground text-text hover:border-blue'
    : 'border-transparent text-subtext hover:border-blue hover:text-text';

  if (editing) {
    return (
      <div ref={rootRef} className={`${base} border-blue bg-ground`}>
        <input
          ref={inputRef}
          value={draftName}
          size={isHorizontal ? Math.max(draftName.length + 1, 4) : undefined}
          onChange={(e) => setDraftName(e.target.value)}
          onBlur={commitName}
          onKeyDown={handleKeyDown}
          className={`bg-transparent text-sm text-text outline-none ${
            isHorizontal ? '' : 'w-full'
          }`}
          aria-label={`重新命名分頁 ${profile.name}`}
        />
      </div>
    );
  }

  const nameCls = isHorizontal
    ? 'max-w-[10rem] truncate'
    : 'min-w-0 flex-1 truncate';
  const deleteVisibility =
    isHorizontal && isActive ? 'opacity-100' : 'opacity-0';

  return (
    <div
      ref={rootRef}
      role="tab"
      aria-selected={isActive}
      tabIndex={0}
      onClick={() => onSelect(profile.id)}
      onDoubleClick={startEditing}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(profile.id);
        }
      }}
      className={`${base} ${activeCls}`}
      title="單擊切換,雙擊改名"
    >
      <span className={nameCls}>{profile.name}</span>
      <span
        className={`shrink-0 tabular-nums text-xs transition-colors duration-150 ${
          isPreview ? 'text-blue' : isActive ? 'text-subtext' : 'text-subtext/70'
        }`}
        title={isPreview ? '預覽結果' : '目前結果'}
      >
        {resultValue.toLocaleString()}
      </span>
      <button
        type="button"
        aria-label={`刪除分頁 ${profile.name}`}
        onClick={(e) => {
          e.stopPropagation();
          onRemove(profile.id);
        }}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-base leading-none text-subtext transition-opacity duration-150 hover:bg-maroon/20 hover:text-maroon focus:opacity-100 group-hover:opacity-100 ${deleteVisibility}`}
      >
        ×
      </button>
    </div>
  );
}
