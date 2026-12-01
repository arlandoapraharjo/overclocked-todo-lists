import type { Category, Priority } from '../types/todo';
import { CATEGORIES } from './tasks';

export interface QuickAddToken {
  kind: 'dueDate' | 'estimatedTime' | 'category' | 'priority';
  raw: string;
  label: string;
  value: string;
}

export interface QuickAddResult {
  cleanTitle: string;
  dueDate?: string;
  estimatedTime?: string;
  category?: Category;
  priority?: Priority;
  tokens: QuickAddToken[];
}

const WEEKDAYS: Record<string, number> = {
  sunday: 0,
  sun: 0,
  monday: 1,
  mon: 1,
  tuesday: 2,
  tue: 2,
  tues: 2,
  wednesday: 3,
  wed: 3,
  thursday: 4,
  thu: 4,
  thur: 4,
  thurs: 4,
  friday: 5,
  fri: 5,
  saturday: 6,
  sat: 6,
};

function offsetISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function resolveDateToken(word: string): string | undefined {
  const lower = word.toLowerCase();
  if (lower === 'today') return offsetISO(0);
  if (lower === 'tomorrow' || lower === 'besok') return offsetISO(1);
  if (lower === 'lusa') return offsetISO(2);
  const target = WEEKDAYS[lower];
  if (target !== undefined) {
    const current = new Date().getDay();
    const diff = (target - current + 7) % 7 || 7;
    return offsetISO(diff);
  }
  return undefined;
}

/**
 * Extracts inline quick-add tokens (#category, !priority, 30m, tomorrow/besok/fri)
 * from the composer input without mutating the user's draft text.
 */
export function parseQuickAdd(input: string): QuickAddResult {
  const tokens: QuickAddToken[] = [];
  let dueDate: string | undefined;
  let estimatedTime: string | undefined;
  let category: Category | undefined;
  let priority: Priority | undefined;

  const parts = input.split(/(\s+)/);
  const kept: string[] = [];

  for (const part of parts) {
    if (/^\s+$/.test(part) || !part) {
      kept.push(part);
      continue;
    }

    if (part.startsWith('#') && part.length > 1) {
      const name = part.slice(1).toLowerCase();
      const matched = CATEGORIES.find(c => c.toLowerCase() === name);
      if (matched) {
        category = matched;
        tokens.push({ kind: 'category', raw: part, label: `#${matched}`, value: matched });
        continue;
      }
    }

    if (part.startsWith('!') && part.length > 1) {
      const p = part.slice(1).toLowerCase();
      const normalized: Priority | undefined =
        p === 'high' ? 'high' : p === 'medium' || p === 'med' ? 'medium' : p === 'low' ? 'low' : undefined;
      if (normalized) {
        priority = normalized;
        tokens.push({ kind: 'priority', raw: part, label: `!${normalized}`, value: normalized });
        continue;
      }
    }

    const durMatch = part.match(/^(\d+(?:m|min|mins|h|hr|hrs|d))$/i);
    if (durMatch) {
      const val = durMatch[1].toLowerCase().replace(/mins?$/, 'm').replace(/hrs?$/, 'h');
      estimatedTime = val;
      tokens.push({ kind: 'estimatedTime', raw: part, label: val, value: val });
      continue;
    }

    const resolvedDate = resolveDateToken(part);
    if (resolvedDate) {
      dueDate = resolvedDate;
      tokens.push({ kind: 'dueDate', raw: part, label: part.toLowerCase(), value: resolvedDate });
      continue;
    }

    kept.push(part);
  }

  const cleanTitle = kept.join('').replace(/\s{2,}/g, ' ').trim();
  return { cleanTitle, dueDate, estimatedTime, category, priority, tokens };
}

export function stripQuickAddToken(input: string, raw: string): string {
  const idx = input.indexOf(raw);
  if (idx === -1) return input;
  const before = input.slice(0, idx);
  const after = input.slice(idx + raw.length);
  return `${before} ${after}`.replace(/\s{2,}/g, ' ').trimStart();
}
