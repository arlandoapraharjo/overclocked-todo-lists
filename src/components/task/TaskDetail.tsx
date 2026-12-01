import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, CheckCircle2, Plus, Repeat, X } from 'lucide-react';
import type { Category, Priority, RecurrenceRule, Subtask, Todo } from '../../types/todo';
import { CATEGORIES, RECURRENCES, uid } from '../../lib/tasks';
import { ChipSelect, type ChipOption } from '../ui/ChipSelect';
import { DatePicker } from '../ui/DatePicker';
import { EstimateCombobox } from '../ui/EstimateCombobox';

interface TaskDetailProps {
  todo: Todo;
  categories?: Category[];
  onChange: (patch: Partial<Todo>) => void;
  onDelete: () => void;
  onClose: () => void;
}

const PRIORITY_OPTIONS: ChipOption<Priority>[] = [
  { value: 'low', label: 'Low', dotClass: 'bg-subtle' },
  { value: 'medium', label: 'Medium', dotClass: 'bg-warning' },
  { value: 'high', label: 'High', dotClass: 'bg-danger' },
];
const RECURRENCE_OPTIONS: ChipOption<'' | RecurrenceRule>[] = [
  { value: '', label: 'No repeat' },
  ...RECURRENCES.map(r => ({ value: r, label: r.charAt(0).toUpperCase() + r.slice(1) })),
];

export function TaskDetail({
  todo,
  categories = CATEGORIES,
  onChange,
  onDelete,
  onClose,
}: TaskDetailProps) {
  const categoryOptions: ChipOption<Category>[] = categories.map(c => ({ value: c, label: c }));
  const [saved, setSaved] = useState(false);
  const [subtaskDraft, setSubtaskDraft] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const subtasks = todo.subtasks ?? [];

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function touch() {
    setSaved(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaved(true), 800);
  }

  function updateSubtasks(next: Subtask[]) {
    onChange({ subtasks: next.length ? next : undefined });
    touch();
  }

  function addSubtask() {
    const title = subtaskDraft.trim().slice(0, 150);
    if (!title) return;
    updateSubtasks([...subtasks, { id: uid(), title, completed: false }]);
    setSubtaskDraft('');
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

      <div className="space-y-1.5" aria-label="Subtasks">
        {subtasks.length > 0 && (
          <ul className="space-y-1">
            {subtasks.map(sub => (
              <li key={sub.id} className="group/sub flex items-center gap-2 rounded-md px-1 py-0.5 hover:bg-surface-hover">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={sub.completed}
                  aria-label={`Toggle subtask ${sub.title}`}
                  onClick={() =>
                    updateSubtasks(
                      subtasks.map(s => (s.id === sub.id ? { ...s, completed: !s.completed } : s))
                    )
                  }
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                    sub.completed
                      ? 'border-accent bg-accent text-accent-fg'
                      : 'border-border-strong bg-transparent hover:border-muted'
                  }`}
                >
                  {sub.completed && <Check className="h-3 w-3" strokeWidth={2.5} />}
                </button>
                <input
                  type="text"
                  value={sub.title}
                  maxLength={150}
                  aria-label="Subtask title"
                  onChange={e =>
                    updateSubtasks(
                      subtasks.map(s => (s.id === sub.id ? { ...s, title: e.target.value } : s))
                    )
                  }
                  onBlur={() => {
                    if (!sub.title.trim()) {
                      updateSubtasks(subtasks.filter(s => s.id !== sub.id));
                    }
                  }}
                  className={`min-w-0 flex-1 rounded bg-transparent px-1 text-xs ${
                    sub.completed ? 'text-muted line-through' : 'text-fg'
                  }`}
                />
                <button
                  type="button"
                  aria-label={`Remove subtask ${sub.title}`}
                  onClick={() => updateSubtasks(subtasks.filter(s => s.id !== sub.id))}
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-subtle opacity-0 transition-opacity hover:text-danger focus-visible:opacity-100 group-hover/sub:opacity-100"
                >
                  <X className="h-3 w-3" strokeWidth={2} />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={subtaskDraft}
            maxLength={150}
            onChange={e => setSubtaskDraft(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSubtask();
              }
            }}
            placeholder="Add subtask…"
            aria-label="New subtask title"
            className="h-7 min-w-0 flex-1 rounded-md border border-border bg-bg px-2 text-xs text-fg placeholder:text-subtle"
          />
          <button
            type="button"
            onClick={addSubtask}
            disabled={!subtaskDraft.trim()}
            aria-label="Add subtask"
            className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-bg px-2 text-xs text-muted transition-colors hover:bg-surface-hover hover:text-fg disabled:opacity-50"
          >
            <Plus className="h-3 w-3" strokeWidth={2} />
            Add
          </button>
        </div>
      </div>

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
          options={categoryOptions}
          onChange={c => onChange({ category: c })}
          ariaLabel="Collection"
        />

        <ChipSelect
          value={todo.recurrence ?? ''}
          options={RECURRENCE_OPTIONS}
          onChange={r => onChange({ recurrence: r || undefined })}
          ariaLabel="Repeat"
          icon={<Repeat className="h-3 w-3 text-muted" strokeWidth={1.75} />}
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
