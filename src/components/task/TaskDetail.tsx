import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import type { Category, Priority, Todo } from '../../types/todo';
import { CATEGORIES, ESTIMATES } from '../../lib/tasks';

interface TaskDetailProps {
  todo: Todo;
  onChange: (patch: Partial<Todo>) => void;
  onDelete: () => void;
  onClose: () => void;
}

const field =
  'h-7 rounded-md border border-border-strong bg-surface px-1.5 text-xs text-muted transition-colors hover:border-subtle';

export function TaskDetail({ todo, onChange, onDelete, onClose }: TaskDetailProps) {
  const [saved, setSaved] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function touch() {
    setSaved(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaved(true), 800);
  }

  const estimates =
    todo.estimatedTime && !ESTIMATES.includes(todo.estimatedTime)
      ? [todo.estimatedTime, ...ESTIMATES]
      : ESTIMATES;

  return (
    <motion.div
      initial={{ opacity: 0, y: -6, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      className="mb-1 ml-8 mr-2 mt-1 space-y-2.5 rounded-lg border border-border bg-surface p-3"
    >
      <input
        type="text"
        value={todo.title}
        maxLength={150}
        aria-label="Task title"
        onChange={e => {
          onChange({ title: e.target.value });
          touch();
        }}
        onBlur={() => {
          if (!todo.title.trim()) onChange({ title: 'Untitled task' });
        }}
        className="w-full bg-transparent text-sm font-medium"
      />

      <textarea
        value={todo.notes ?? ''}
        maxLength={5000}
        rows={3}
        placeholder="Add a note…"
        aria-label="Note"
        onChange={e => {
          onChange({ notes: e.target.value });
          touch();
        }}
        className="w-full resize-y rounded-md border border-border bg-bg p-2 font-reading text-[15px] leading-[26px] placeholder:text-subtle"
      />

      <div className="flex flex-wrap items-center gap-1.5">
        <input
          type="date"
          value={todo.dueDate ?? ''}
          onChange={e => onChange({ dueDate: e.target.value || undefined })}
          aria-label="Due date"
          className={`${field} w-[8.5rem]`}
        />

        <select
          value={todo.estimatedTime ?? ''}
          onChange={e => onChange({ estimatedTime: e.target.value || undefined })}
          aria-label="Estimate"
          className={field}
        >
          <option value="">No estimate</option>
          {estimates.map(t => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={todo.priority}
          onChange={e => onChange({ priority: e.target.value as Priority })}
          aria-label="Priority"
          className={field}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <select
          value={todo.category}
          onChange={e => onChange({ category: e.target.value as Category })}
          aria-label="Collection"
          className={field}
        >
          {CATEGORIES.map(c => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <span
          className="ml-auto flex items-center gap-1 text-[11px] text-success transition-opacity"
          style={{ opacity: saved ? 1 : 0 }}
          aria-live="polite"
        >
          <CheckCircle2 className="h-3 w-3" strokeWidth={2} />
          Saved
        </span>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onDelete}
          className="text-xs text-danger transition-colors hover:underline"
        >
          Delete task
        </button>
        <button
          type="button"
          onClick={onClose}
          className="h-7 rounded-md px-2 text-xs text-muted transition-colors hover:bg-surface-hover hover:text-fg"
        >
          Done
        </button>
      </div>
    </motion.div>
  );
}
