import { useEffect } from 'react';
import { ListTodo } from 'lucide-react';
import { Reorder } from 'motion/react';
import type { Todo, View } from '../../types/todo';
import { viewTitle } from '../../lib/nav';
import { TaskRow } from './TaskRow';

interface TaskListProps {
  todos: Todo[];
  view: View;
  query: string;
  selectedId: string | null;
  openId: string | null;
  onSelect: (id: string | null) => void;
  onOpen: (id: string | null) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onChange: (id: string, patch: Partial<Todo>) => void;
  onReorder: (todos: Todo[]) => void;
  onNavigate: (view: View) => void;
  onFocusComposer: () => void;
  onClearSearch: () => void;
}

export function TaskList({
  todos,
  view,
  query,
  selectedId,
  openId,
  onSelect,
  onOpen,
  onToggle,
  onDelete,
  onChange,
  onReorder,
  onNavigate,
  onFocusComposer,
  onClearSearch,
}: TaskListProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (document.querySelector('dialog[open]')) return;
      const target = e.target as HTMLElement;
      const typing = target.closest('input, textarea, select, [contenteditable="true"]');
      if (typing) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const interactive = target.closest('button, a');
      if (interactive && (e.key === 'Enter' || e.key === ' ')) return;

      const index = todos.findIndex(t => t.id === selectedId);
      const current = todos[index];

      const move = (next: number) => {
        const item = todos[Math.max(0, Math.min(todos.length - 1, next))];
        if (!item) return;
        onSelect(item.id);
        document.getElementById(`task-${item.id}`)?.scrollIntoView({ block: 'nearest' });
      };

      switch (e.key) {
        case 'ArrowDown':
        case 'j':
          e.preventDefault();
          move(index + 1);
          break;
        case 'ArrowUp':
        case 'k':
          e.preventDefault();
          move(index - 1);
          break;
        case 'x':
        case ' ':
          if (current) {
            e.preventDefault();
            onToggle(current.id);
          }
          break;
        case 'Enter':
          if (current) {
            e.preventDefault();
            onOpen(openId === current.id ? null : current.id);
          }
          break;
        case 'Backspace':
        case 'Delete':
          if (current) {
            e.preventDefault();
            onDelete(current.id);
          }
          break;
        case 'Escape':
          onOpen(null);
          break;
      }
    }

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [todos, selectedId, openId, onSelect, onOpen, onToggle, onDelete]);

  if (todos.length === 0) {
    const empty = query
      ? {
          title: `No results for “${query}”`,
          hint: 'Try a different word, or clear the search.',
          action: 'Clear search',
          run: onClearSearch,
        }
      : view === 'completed'
        ? {
            title: 'Nothing completed yet',
            hint: 'Tasks you finish will show up here.',
            action: 'Back to Inbox',
            run: () => onNavigate('inbox'),
          }
        : view === 'today'
          ? {
              title: 'Nothing due today',
              hint: 'Tasks due today or earlier will show up here.',
              action: 'Add a task',
              run: onFocusComposer,
            }
          : view === 'upcoming'
            ? {
                title: 'Nothing scheduled',
                hint: 'Tasks with a future due date will show up here.',
                action: 'Add a task',
                run: onFocusComposer,
              }
            : view.startsWith('category:')
              ? {
                  title: `Nothing in ${viewTitle(view)}`,
                  hint: 'Add a task to this collection.',
                  action: 'Add a task',
                  run: onFocusComposer,
                }
              : {
                  title: 'No tasks yet',
                  hint: 'Add your first task above and it will show up here.',
                  action: 'Add a task',
                  run: onFocusComposer,
                };

    return (
      <div className="panel-in py-16 text-center">
        <ListTodo className="empty-float mx-auto h-5 w-5 text-subtle" strokeWidth={1.5} />
        <p className="mt-3 text-[15px] font-semibold">{empty.title}</p>
        <p className="mt-1 text-[13px] text-muted">{empty.hint}</p>
        <button
          type="button"
          onClick={empty.run}
          className="mt-4 h-8 rounded-md bg-accent px-3 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
        >
          {empty.action}
        </button>
      </div>
    );
  }

  return (
    <>
      <Reorder.Group axis="y" values={todos} onReorder={onReorder} className="space-y-0.5">
        {todos.map(todo => (
          <TaskRow
            key={todo.id}
            todo={todo}
            open={openId === todo.id}
            selected={selectedId === todo.id}
            showCategory={view === 'inbox' || view === 'all'}
            onSelect={() => onSelect(todo.id)}
            onOpen={() => onOpen(openId === todo.id ? null : todo.id)}
            onToggle={() => onToggle(todo.id)}
            onDelete={() => onDelete(todo.id)}
            onChange={patch => onChange(todo.id, patch)}
          />
        ))}
      </Reorder.Group>

      <p className="mt-6 hidden items-center gap-3 font-mono text-[11px] text-subtle sm:flex">
        <span>j k move</span>
        <span>x done</span>
        <span>↵ open</span>
        <span>⌫ delete</span>
      </p>
    </>
  );
}
