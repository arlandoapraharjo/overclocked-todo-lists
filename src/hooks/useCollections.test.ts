import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCollections } from './useCollections';

beforeEach(() => {
  localStorage.clear();
});

describe('useCollections', () => {
  it('seeds default collections and persists custom additions, renames, and deletions', () => {
    const { result } = renderHook(() => useCollections());
    expect(result.current.collections.map(c => c.name)).toContain('General');

    act(() => {
      expect(result.current.addCollection('Roadmap', 'star')).toBe(true);
    });
    expect(result.current.collections.some(c => c.name === 'Roadmap' && c.icon === 'star')).toBe(
      true
    );

    // Duplicate (case-insensitive) is rejected
    act(() => {
      expect(result.current.addCollection('roadmap')).toBe(false);
    });

    act(() => {
      expect(result.current.renameCollection('Roadmap', 'Goals')).toBe(true);
    });
    expect(result.current.collections.some(c => c.name === 'Goals')).toBe(true);

    // General is protected from rename and deletion
    act(() => {
      expect(result.current.renameCollection('General', 'Other')).toBe(false);
      result.current.deleteCollection('General');
    });
    expect(result.current.collections.some(c => c.name === 'General')).toBe(true);

    act(() => {
      result.current.deleteCollection('Goals');
    });
    expect(result.current.collections.some(c => c.name === 'Goals')).toBe(false);
  });
});
