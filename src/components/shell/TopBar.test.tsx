import { createRef } from 'react';
import { MemoryRouter } from 'react-router';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TopBar } from './TopBar';

afterEach(() => {
  cleanup();
});

function renderTopBar(props: Partial<React.ComponentProps<typeof TopBar>> = {}) {
  return render(
    <MemoryRouter>
      <TopBar
        title="Inbox"
        query=""
        onQueryChange={vi.fn()}
        onOpenPalette={vi.fn()}
        onOpenSidebar={vi.fn()}
        searchRef={createRef()}
        {...props}
      />
    </MemoryRouter>
  );
}

describe('TopBar', () => {
  it('keeps visible Home and Tools links in the task workspace', () => {
    renderTopBar();

    expect(screen.getByRole('link', { name: 'Home' }).getAttribute('href')).toBe('/');
    expect(screen.getByRole('link', { name: 'Tools' }).getAttribute('href')).toBe('/tools');
  });

  it('clears an active search and blurs the field on Escape', () => {
    const onQueryChange = vi.fn();
    renderTopBar({ query: 'dentist', onQueryChange });

    const input = screen.getByRole('searchbox', { name: 'Search tasks' });
    input.focus();
    fireEvent.keyDown(input, { key: 'Escape' });

    expect(onQueryChange).toHaveBeenCalledWith('');
    expect(document.activeElement).not.toBe(input);
  });
});
