import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import type { Category, Priority, Todo } from '../../types/todo';
import { CATEGORIES } from '../../lib/tasks';
import { ChipSelect, type ChipOption } from '../ui/ChipSelect';
import { DatePicker } from '../ui/DatePicker';
import { EstimateCombobox } from '../ui/EstimateCombobox';

interface TaskDetailProps {
  todo: Todo;
  onChange: (patch: Partial<Todo>) => void;
  onDelete: () => void;
  onClose: () => void;
}

const CATEGORY_OPTIONS: ChipOption<Category>[] = CATEGORIES.map(c => ({ value: c, label: c }));
const PRIORITY_OPTIONS: ChipOption<Priority>[] = [
  { value: 'low', label: 'Low', dotClass: 'bg-subtle' },
  { value: 'medium', label: 'Medium', dotClass: 'bg-warning' },
  { value: 'high', label: 'High', dotClass: 'bg-danger' },
];

export function TaskDetail({ todo, onChange, onDelete, onClose }: TaskDetailProps) {
  const [saved, setSaved] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function touch() {
    setSaved(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaved(true), 800);
  }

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
        <DatePicker
          value={todo.dueDate}
          onChange={d => onChange({ dueDate: d })}
          ariaLabel="Due date"
        />

        <EstimateCombobox
          value={todo.estimatedTime}
          onChange={e => onChange({ estimatedTime: e })}
          ariaLabel="Estimate"
        />

        <ChipSelect
          value={todo.priority}
          options={PRIORITY_OPTIONS}
          onChange={p => onChange({ priority: p })}
          ariaLabel="Priority"
        />

        <ChipSelect
          value={todo.category}
          options={CATEGORY_OPTIONS}
          onChange={c => onChange({ category: c })}
          ariaLabel="Collection"
        />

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
          className="h-7 rounded-md border border-danger/30 px-2 text-xs font-medium text-danger transition-colors hover:bg-danger/10"
        >
          Delete task
        </button>
        <button
          type="button"
          onClick={onClose}
          className="h-7 rounded-md border border-border px-2.5 text-xs text-muted transition-colors hover:bg-surface-hover hover:text-fg"
        >
          Done
        </button>
      </div>
    </motion.div>
  );
}
