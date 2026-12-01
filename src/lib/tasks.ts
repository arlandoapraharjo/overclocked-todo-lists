import type { Category, CollectionItem, Priority, RecurrenceRule, Subtask, Todo } from '../types/todo';

export const DEFAULT_COLLECTIONS: CollectionItem[] = [
  { name: 'Work', icon: 'briefcase' },
  { name: 'Personal', icon: 'user' },
  { name: 'Design', icon: 'palette' },
  { name: 'Urgent', icon: 'flame' },
  { name: 'General', icon: 'folder' },
];

export const CATEGORIES: Category[] = DEFAULT_COLLECTIONS.map(c => c.name);
export const ESTIMATES = ['5m', '15m', '30m', '45m', '1h', '2h', '1d'];
export const RECURRENCES: RecurrenceRule[] = ['daily', 'weekly', 'weekdays', 'monthly'];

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
  const rawCategory = typeof raw.category === 'string' ? raw.category.slice(0, 32).trim() : '';
  const category = rawCategory || 'General';
  const dueDate =
    typeof raw.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.dueDate)
      ? raw.dueDate
      : undefined;

  const subtasks: Subtask[] | undefined = Array.isArray(raw.subtasks)
    ? raw.subtasks
        .slice(0, 50)
        .map(item => {
          if (!item || typeof item !== 'object') return null;
          const s = item as Record<string, unknown>;
          const st = typeof s.title === 'string' ? s.title.slice(0, 150).trim() : '';
          if (!st) return null;
          return {
            id: typeof s.id === 'string' && s.id ? s.id : uid(),
            title: st,
            completed: s.completed === true,
          };
        })
        .filter((s): s is Subtask => s !== null)
    : undefined;

  const recurrence = RECURRENCES.find(r => r === raw.recurrence);

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : uid(),
    title,
    notes: typeof raw.notes === 'string' ? raw.notes.slice(0, 5000) : undefined,
    subtasks: subtasks?.length ? subtasks : undefined,
    completed: raw.completed === true,
    priority,
    category,
    dueDate,
    recurrence,
    estimatedTime:
      typeof raw.estimatedTime === 'string' ? raw.estimatedTime.slice(0, 20).trim() : undefined,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : undefined,
    completedAt: typeof raw.completedAt === 'number' ? raw.completedAt : undefined,
  };
}
