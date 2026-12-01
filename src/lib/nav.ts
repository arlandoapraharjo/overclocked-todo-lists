import type { Category, Todo, View } from '../types/todo';
import { CATEGORIES } from './tasks';
import { todayISO } from './date';

export interface ViewCounts {
  inbox: number;
  today: number;
  upcoming: number;
  all: number;
  completed: number;
  categories: Record<Category, number>;
}

export function viewTodos(todos: Todo[], view: View, query = ''): Todo[] {
  const today = todayISO();
  const q = query.trim().toLowerCase();

  let list = todos.filter(t => {
    if (view === 'inbox') return !t.completed;
    if (view === 'completed') return t.completed;
    if (view === 'today') return !t.completed && !!t.dueDate && t.dueDate <= today;
    if (view === 'upcoming') return !t.completed && !!t.dueDate && t.dueDate > today;
    if (view.startsWith('category:')) return !t.completed && t.category === view.slice(9);
    return true;
  });

  if (q) {
    list = list.filter(
      t =>
        t.title.toLowerCase().includes(q) ||
        (t.notes ?? '').toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }

  if (view === 'completed') {
    return [...list].sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0));
  }
  return list;
}

export function viewTitle(view: View): string {
  if (view === 'inbox') return 'Inbox';
  if (view === 'today') return 'Today';
  if (view === 'upcoming') return 'Upcoming';
  if (view === 'all') return 'All tasks';
  if (view === 'completed') return 'Completed';
  return view.slice(9);
}

export function countViews(todos: Todo[]): ViewCounts {
  const today = todayISO();
  const categories = Object.fromEntries(CATEGORIES.map(c => [c, 0])) as Record<Category, number>;
  const counts: ViewCounts = { inbox: 0, today: 0, upcoming: 0, all: todos.length, completed: 0, categories };

  for (const t of todos) {
    if (t.completed) {
      counts.completed += 1;
      continue;
    }
    counts.inbox += 1;
    categories[t.category] += 1;
    if (t.dueDate && t.dueDate <= today) counts.today += 1;
    else if (t.dueDate) counts.upcoming += 1;
  }
  return counts;
}
