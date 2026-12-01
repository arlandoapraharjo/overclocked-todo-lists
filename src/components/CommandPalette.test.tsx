import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { CommandPalette } from './CommandPalette';

beforeAll(() => {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute('open', '');
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute('open');
    };
  }
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
});

describe('CommandPalette', () => {
  it('filters items and activates the highlighted option with Enter', () => {
    const onClose = vi.fn();
    const onOpenSettings = vi.fn();
    const onOpenTask = vi.fn();

    render(
      <CommandPalette
        open
        onClose={onClose}
        todos={[
          {
            id: 't1',
            title: 'Review settings copy',
            completed: false,
            priority: 'medium',
            category: 'Work',
            createdAt: 1,
          },
        ]}
        theme="dark"
        onNavigate={vi.fn()}
        onOpenTask={onOpenTask}
        onNewTask={vi.fn()}
        onToggleTheme={vi.fn()}
        onOpenSettings={onOpenSettings}
        onExport={vi.fn()}
        onClearCompleted={vi.fn()}
      />
    );

    const input = screen.getByRole('combobox', { name: 'Search tasks or commands' });
    fireEvent.change(input, { target: { value: 'settings' } });

    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(2);
    expect(options[0].getAttribute('aria-selected')).toBe('true');

    // Move to the matching task option ("Review settings copy") and press Enter
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    expect(options[1].getAttribute('aria-selected')).toBe('true');
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onOpenTask).toHaveBeenCalledWith(expect.objectContaining({ id: 't1' }));
  });
});
