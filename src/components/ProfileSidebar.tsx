import type { ProfileBarProps } from './profileBar';
import { ProfileTab } from './ProfileTab';

/**
 * Vertical left sidebar (desktop / wider windows): a stacked list of full-width
 * tabs with a "+" add button and a pinned reset-all button at the bottom.
 */
export function ProfileSidebar({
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
  return (
    <aside
      className={`w-56 shrink-0 flex-col bg-surface p-3 ${className}`}
    >
      <div role="tablist" className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {profiles.map((profile) => {
          const isActive = profile.id === activeId;
          return (
            <ProfileTab
              key={profile.id}
              profile={profile}
              isActive={isActive}
              resultValue={resultFor(profile)}
              isPreview={isActive && isPreviewing}
              orientation="vertical"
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
        <button
          type="button"
          onClick={onAdd}
          aria-label="新增分頁"
          className="mt-1 flex items-center justify-center gap-1 rounded-lg border border-transparent px-3 py-2.5 text-sm font-medium text-subtext transition-colors duration-150 hover:border-blue hover:text-blue"
        >
          <span className="text-base leading-none">+</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onResetAll}
        aria-label="重設全部"
        className="mt-3 shrink-0 rounded-lg border border-maroon px-3 py-2.5 text-sm font-medium text-maroon transition-colors duration-150 hover:bg-maroon hover:text-ground"
      >
        重設全部
      </button>
    </aside>
  );
}
