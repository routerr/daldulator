import { useEffect, useRef } from 'react';
import type { Profile } from '../types';
import type { ProfileRenameControls } from './profileBar';

type Orientation = 'horizontal' | 'vertical';

interface ProfileTabProps extends ProfileRenameControls {
  profile: Profile;
  isActive: boolean;
  /** Result to show next to the name (committed y, or live preview y'). */
  resultValue: number;
  /** Whether the shown result is a preview (drives accent styling). */
  isPreview: boolean;
  /** Layout: 'vertical' for the sidebar, 'horizontal' for the mobile top bar. */
  orientation: Orientation;
  onSelect: (id: string) => void;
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
  onRemove,
  editingProfileId,
  renameDraft,
  renameFocusTarget,
  onStartRename,
  onRenameDraftChange,
  onCommitRename,
  onCancelRename,
  onRenameBlur,
}: ProfileTabProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const isHorizontal = orientation === 'horizontal';
  const editing = editingProfileId === profile.id;

  useEffect(() => {
    if (editing && renameFocusTarget === orientation) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing, orientation, renameFocusTarget]);

  // Keep the active tab visible inside its scrolling container.
  useEffect(() => {
    if (isActive && !editing) {
      rootRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [isActive, editing]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onCommitRename();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancelRename();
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
          value={renameDraft}
          size={isHorizontal ? Math.max(renameDraft.length + 1, 4) : undefined}
          data-profile-name-editor={profile.id}
          onChange={(e) => onRenameDraftChange(e.target.value)}
          onBlur={onRenameBlur}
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
      onDoubleClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onStartRename(profile.id, orientation);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(profile.id);
        } else if (e.key === 'F2') {
          e.preventDefault();
          onStartRename(profile.id, orientation);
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
