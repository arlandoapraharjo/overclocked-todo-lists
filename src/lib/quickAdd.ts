import type { Category, Priority, RecurrenceRule } from '../types/todo';
import { addDaysISO, nextWeekdayISO } from './date';
import { CATEGORIES, RECURRENCES } from './tasks';

export interface QuickAddToken {
  kind: 'dueDate' | 'estimatedTime' | 'category' | 'priority' | 'recurrence';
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
  recurrence?: RecurrenceRule;
  tokens: QuickAddToken[];
}

function resolveDateToken(word: string): string | undefined {
  const lower = word.toLowerCase();
  if (lower === 'today') return addDaysISO(0);
  if (lower === 'tomorrow' || lower === 'besok') return addDaysISO(1);
  if (lower === 'lusa') return addDaysISO(2);
  return nextWeekdayISO(lower);
}

/**
 * Extracts inline quick-add tokens (#category, !priority, 30m, tomorrow/besok/fri)
 * from the composer input without mutating the user's draft text.
 */
export function parseQuickAdd(input: string, categories: Category[] = CATEGORIES): QuickAddResult {
  const tokens: QuickAddToken[] = [];
  let dueDate: string | undefined;
  let estimatedTime: string | undefined;
  let category: Category | undefined;
  let priority: Priority | undefined;
  let recurrence: RecurrenceRule | undefined;

  const parts = input.split(/(\s+)/);
  const kept: string[] = [];

  for (const part of parts) {
    if (/^\s+$/.test(part) || !part) {
      kept.push(part);
      continue;
    }

    if (part.startsWith('#') && part.length > 1) {
      const name = part.slice(1).toLowerCase();
      const matched = categories.find(c => c.toLowerCase().replace(/\s+/g, '-') === name || c.toLowerCase() === name);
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
      const rec = RECURRENCES.find(r => r === p);
      if (rec) {
        recurrence = rec;
        tokens.push({ kind: 'recurrence', raw: part, label: rec, value: rec });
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
  return { cleanTitle, dueDate, estimatedTime, category, priority, recurrence, tokens };
}

export function stripQuickAddToken(input: string, raw: string): string {
  const idx = input.indexOf(raw);
  if (idx === -1) return input;
  const before = input.slice(0, idx);
  const after = input.slice(idx + raw.length);
  return `${before} ${after}`.replace(/\s{2,}/g, ' ').trimStart();
}
