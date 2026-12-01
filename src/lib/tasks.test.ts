import { describe, expect, it } from 'vitest';
import { normalizeTodo } from './tasks';

describe('normalizeTodo', () => {
  it('rejects non-objects and tasks without a title', () => {
    expect(normalizeTodo(null)).toBeNull();
    expect(normalizeTodo(undefined)).toBeNull();
    expect(normalizeTodo('task')).toBeNull();
    expect(normalizeTodo({})).toBeNull();
    expect(normalizeTodo({ title: '   ' })).toBeNull();
    expect(normalizeTodo({ title: 42 })).toBeNull();
  });

  it('fills safe defaults', () => {
    const result = normalizeTodo({ title: '  Buy milk  ' });
    expect(result).toMatchObject({
      title: 'Buy milk',
      completed: false,
      priority: 'medium',
      category: 'General',
      dueDate: undefined,
    });
    expect(result?.id).toBeTruthy();
    expect(typeof result?.createdAt).toBe('number');
  });

  it('keeps valid fields and drops invalid enums and dates', () => {
    const result = normalizeTodo({
      id: 'fixed-id',
      title: 'Ship it',
      notes: 'note',
      completed: true,
      priority: 'high',
      category: 'Work',
      dueDate: '2026-03-01',
      estimatedTime: '1h',
      createdAt: 10,
      updatedAt: 20,
      completedAt: 30,
    });
    expect(result).toEqual({
      id: 'fixed-id',
      title: 'Ship it',
      notes: 'note',
      completed: true,
      priority: 'high',
      category: 'Work',
      dueDate: '2026-03-01',
      estimatedTime: '1h',
      createdAt: 10,
      updatedAt: 20,
      completedAt: 30,
    });

    expect(normalizeTodo({ title: 'x', priority: 'urgent', category: 'Home' })).toMatchObject({
      priority: 'medium',
      category: 'General',
    });
    expect(normalizeTodo({ title: 'x', dueDate: '03/01/2026' })?.dueDate).toBeUndefined();
  });

  it('caps long strings', () => {
    expect(normalizeTodo({ title: 'a'.repeat(200) })?.title).toHaveLength(150);
    expect(normalizeTodo({ title: 'x', notes: 'n'.repeat(6000) })?.notes).toHaveLength(5000);
  });
});
