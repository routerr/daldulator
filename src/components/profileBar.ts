import type { FocusEvent } from 'react';
import type { Profile } from '../types';

export type RenameFocusTarget = 'horizontal' | 'vertical' | 'panel';

export interface ProfileRenameControls {
  editingProfileId: string | null;
  renameDraft: string;
  renameFocusTarget: RenameFocusTarget | null;
  onStartRename: (id: string, target: RenameFocusTarget) => void;
  onRenameDraftChange: (next: string) => void;
  onCommitRename: () => void;
  onCancelRename: () => void;
  onRenameBlur: (event: FocusEvent<HTMLInputElement>) => void;
}

/** Shared props for both profile-bar layouts (sidebar and mobile top bar). */
export interface ProfileBarProps extends ProfileRenameControls {
  profiles: Profile[];
  activeId: string;
  /** Result (y or live preview y') to show for a given profile. */
  resultFor: (profile: Profile) => number;
  /** Whether the active profile is currently showing a preview value. */
  isPreviewing: boolean;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onAdd: () => void;
  /** Remove every profile and return the app to its initial default state. */
  onResetAll: () => void;
  /** Responsive visibility classes applied to the root element. */
  className?: string;
}
