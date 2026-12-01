import type { Todo } from '../types/todo';
import { normalizeTodo } from './tasks';
import { todayISO } from './date';

export function exportTodos(todos: Todo[]): void {
  const blob = new Blob([JSON.stringify(todos, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `oc-tasks-${todayISO()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Throws a user-facing Error when the file is not a task backup. */
export function parseBackup(text: string): Todo[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }

  const arr = Array.isArray(data)
    ? data
    : data && typeof data === 'object' && Array.isArray((data as { todos?: unknown }).todos)
      ? ((data as { todos: unknown[] }).todos)
      : null;
  if (!arr) throw new Error('Expected an array of tasks.');

  const todos = arr.slice(0, 5000).map(normalizeTodo).filter((t): t is Todo => t !== null);
  if (arr.length > 0 && todos.length === 0) throw new Error('No valid tasks found in that file.');
  return todos;
}
