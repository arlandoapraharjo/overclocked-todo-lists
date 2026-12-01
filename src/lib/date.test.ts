import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addDaysISO, formatDue, isOverdue, nextWeekdayISO, todayISO } from './date';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-06-15T10:00:00'));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('todayISO', () => {
  it('formats the local date as YYYY-MM-DD', () => {
    expect(todayISO()).toBe('2026-06-15');
  });
});

describe('isOverdue', () => {
  it('is only true for dates before today', () => {
    expect(isOverdue('2026-06-14')).toBe(true);
    expect(isOverdue('2026-06-15')).toBe(false);
    expect(isOverdue('2026-06-16')).toBe(false);
    expect(isOverdue(undefined)).toBe(false);
  });
});

describe('formatDue', () => {
  it('names nearby days and formats the rest', () => {
    expect(formatDue('2026-06-15')).toBe('Today');
    expect(formatDue('2026-06-16')).toBe('Tomorrow');
    expect(formatDue('2026-06-14')).toBe('Yesterday');
    expect(formatDue('2026-06-18')).toBe('Thu, Jun 18');
  });
});

describe('addDaysISO and nextWeekdayISO', () => {
  it('adds calendar days and resolves next weekdays', () => {
    // 2026-06-15 is Monday
    expect(addDaysISO(2)).toBe('2026-06-17');
    expect(nextWeekdayISO('fri')).toBe('2026-06-19');
    expect(nextWeekdayISO('monday')).toBe('2026-06-22');
    expect(nextWeekdayISO('notaday')).toBeUndefined();
  });
});
