import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';

beforeEach(() => {
  localStorage.clear();
});

describe('App profile renaming', () => {
  it('focuses the left tab rename input and mirrors edits into the right title', () => {
    render(<App />);

    const tabs = screen.getAllByTitle('單擊切換,雙擊改名');
    const leftTab = tabs[tabs.length - 1];
    expect(leftTab).toBeDefined();

    fireEvent.doubleClick(leftTab as HTMLElement);

    const editors = screen.getAllByLabelText('重新命名分頁 檔案1');
    expect(editors.length).toBeGreaterThanOrEqual(2);
    expect(document.activeElement).toBe(editors[editors.length - 2]);

    fireEvent.change(document.activeElement as HTMLInputElement, {
      target: { value: 'Work' },
    });

    for (const editor of screen.getAllByDisplayValue('Work')) {
      expect(editor).toHaveAttribute('data-profile-name-editor');
    }

    fireEvent.keyDown(document.activeElement as HTMLInputElement, {
      key: 'Enter',
    });

    expect(screen.getAllByText('Work').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByLabelText('數字輸入')).not.toHaveFocus();
  });

  it('supports starting the same mirrored rename from the right title', () => {
    render(<App />);

    fireEvent.doubleClick(screen.getByTitle('雙擊改名'));

    const editors = screen.getAllByLabelText('重新命名分頁 檔案1');
    expect(editors.length).toBeGreaterThanOrEqual(2);
    expect(document.activeElement).toBe(editors[editors.length - 1]);

    fireEvent.change(document.activeElement as HTMLInputElement, {
      target: { value: 'Personal' },
    });
    fireEvent.keyDown(document.activeElement as HTMLInputElement, {
      key: 'Enter',
    });

    expect(screen.getAllByText('Personal').length).toBeGreaterThanOrEqual(2);
  });
});
