import type { ProfileBarProps } from './profileBar';
import { useHorizontalScroll } from '../hooks/useHorizontalScroll';
import { ProfileTab } from './ProfileTab';

/**
 * Horizontal top tab bar (small / phone-sized windows). Tabs size to their
 * content and scroll horizontally when they overflow (native swipe on touch,
 * arrow buttons on desktop). The "+" and "Reset all" controls stay pinned.
 */
export function ProfileTopBar({
  profiles,
  activeId,
  resultFor,
  isPreviewing,
  onSelect,
  onRemove,
  onAdd,
  onResetAll,
  editingProfileId,
  renameDraft,
  renameFocusTarget,
  onStartRename,
  onRenameDraftChange,
  onCommitRename,
  onCancelRename,
  onRenameBlur,
  className = '',
}: ProfileBarProps) {
  const { ref, canScrollLeft, canScrollRight, scrollByDir } =
    useHorizontalScroll([profiles.length]);

  const arrowCls =
    'hidden h-9 w-7 shrink-0 items-center justify-center rounded-md text-xl leading-none text-subtext transition-colors duration-150 enabled:hover:bg-surface1 enabled:hover:text-text disabled:opacity-25 sm:flex';

  return (
    <header
      className={`shrink-0 items-center gap-1.5 bg-surface px-2 py-2 ${className}`}
    >
      <button
        type="button"
        aria-label="向左捲動"
        onClick={() => scrollByDir('left')}
        disabled={!canScrollLeft}
        className={arrowCls}
      >
        ‹
      </button>

      <div
        ref={ref}
        role="tablist"
        className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto"
      >
        {profiles.map((profile) => {
          const isActive = profile.id === activeId;
          return (
            <ProfileTab
              key={profile.id}
              profile={profile}
              isActive={isActive}
              resultValue={resultFor(profile)}
              isPreview={isActive && isPreviewing}
              orientation="horizontal"
              onSelect={onSelect}
              onRemove={onRemove}
              editingProfileId={editingProfileId}
              renameDraft={renameDraft}
              renameFocusTarget={renameFocusTarget}
              onStartRename={onStartRename}
              onRenameDraftChange={onRenameDraftChange}
              onCommitRename={onCommitRename}
              onCancelRename={onCancelRename}
              onRenameBlur={onRenameBlur}
            />
          );
        })}
      </div>

      <button
        type="button"
        aria-label="向右捲動"
        onClick={() => scrollByDir('right')}
        disabled={!canScrollRight}
        className={arrowCls}
      >
        ›
      </button>

      <button
        type="button"
        onClick={onAdd}
        aria-label="新增分頁"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-xl leading-none text-subtext transition-colors duration-150 hover:border-blue hover:text-blue"
      >
        +
      </button>

      <button
        type="button"
        onClick={onResetAll}
        aria-label="重設全部"
        title="重設全部"
        className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-maroon px-2.5 text-maroon transition-colors duration-150 hover:bg-maroon hover:text-ground"
      >
        <span className="text-base leading-none">⟲</span>
        <span className="hidden text-sm font-medium sm:inline">重設全部</span>
      </button>
    </header>
  );
}
