import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import ToolsPage from './ToolsPage';

function Destination({ name }: { name: string }) {
  const location = useLocation();
  return (
    <div data-testid="destination">
      {name}:{location.pathname}:{JSON.stringify(location.state)}
    </div>
  );
}

function renderTools(initialEntry: { pathname: string; state?: unknown }) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/tools" element={<ToolsPage />} />
        <Route path="/tasks" element={<Destination name="tasks" />} />
        <Route path="/" element={<Destination name="home" />} />
        <Route path="/tools/pdf/merge" element={<Destination name="tool" />} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  window.history.replaceState(null, '');
});

afterEach(() => {
  cleanup();
});

describe('ToolsPage back navigation', () => {
  it('returns to Tasks when Tools was opened from the task workspace', () => {
    renderTools({ pathname: '/tools', state: { backTo: '/tasks' } });

    const back = screen.getByRole('link', { name: 'Back to Tasks' });
    expect(back.getAttribute('href')).toBe('/tasks');
    fireEvent.click(back);

    expect(screen.getByTestId('destination').textContent).toBe('tasks:/tasks:null');
  });

  it('falls back to Home on a direct visit', () => {
    renderTools({ pathname: '/tools' });

    expect(screen.getByRole('link', { name: 'Home' }).getAttribute('href')).toBe('/');
  });

  it('carries the back context into a selected tool', () => {
    renderTools({ pathname: '/tools', state: { backTo: '/tasks' } });

    fireEvent.click(screen.getByRole('link', { name: /Merge PDF/ }));

    expect(screen.getByTestId('destination').textContent).toBe(
      'tool:/tools/pdf/merge:{"backTo":"/tasks"}'
    );
  });
});
