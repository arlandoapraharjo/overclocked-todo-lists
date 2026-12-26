import { describe, expect, it } from 'vitest';
import { resolveBackNavigation } from './useBackNavigation';

describe('resolveBackNavigation', () => {
  it('uses an explicit safe back target', () => {
    expect(resolveBackNavigation({ backTo: '/tasks' }, 0)).toEqual({
      to: '/tasks',
      label: 'Back to Tasks',
      isHome: false,
      fromHistory: false,
    });
    expect(resolveBackNavigation({ backTo: '/privacy' }, 0)).toEqual({
      to: '/privacy',
      label: 'Back',
      isHome: false,
      fromHistory: false,
    });
    expect(resolveBackNavigation({ backTo: '/' }, 4)).toEqual({
      to: '/',
      label: 'Home',
      isHome: true,
      fromHistory: false,
    });
  });

  it('ignores unsafe back targets and falls back to history or Home', () => {
    expect(resolveBackNavigation({ backTo: '//evil.example' }, 0)).toEqual({
      to: '/',
      label: 'Home',
      isHome: true,
      fromHistory: false,
    });
    expect(resolveBackNavigation(undefined, 2)).toEqual({
      to: '/',
      label: 'Back',
      isHome: false,
      fromHistory: true,
    });
    expect(resolveBackNavigation(undefined, 0)).toEqual({
      to: '/',
      label: 'Home',
      isHome: true,
      fromHistory: false,
    });
  });
});
