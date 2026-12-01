import type { Category, Priority, Todo } from '../types/todo';

export const CATEGORIES: Category[] = ['Work', 'Personal', 'Design', 'Urgent', 'General'];
export const ESTIMATES = ['5m', '15m', '30m', '45m', '1h', '2h', '1d'];

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Coerces unknown data (old storage, imported JSON, AI output) into a valid Todo. */
export function normalizeTodo(input: unknown): Todo | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;

  const title = typeof raw.title === 'string' ? raw.title.slice(0, 150).trim() : '';
  if (!title) return null;

  const priority = PRIORITIES.find(p => p === raw.priority) ?? 'medium';
  const category = CATEGORIES.find(c => c === raw.category) ?? 'General';
  const dueDate =
    typeof raw.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.dueDate)
      ? raw.dueDate
      : undefined;

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid(),
    title,
    notes: typeof raw.notes === 'string' ? raw.notes.slice(0, 5000) : undefined,
    completed: raw.completed === true,
    priority,
    category,
    dueDate,
    estimatedTime:
      typeof raw.estimatedTime === 'string' ? raw.estimatedTime.slice(0, 20).trim() : undefined,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : undefined,
    completedAt: typeof raw.completedAt === 'number' ? raw.completedAt : undefined,
  };
}
