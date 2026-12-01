import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, Plus, Sparkles, X } from 'lucide-react';
import { parseTasksFromText, type ParsedTask } from '../../services/aiParser';
import { CATEGORIES, ESTIMATES } from '../../lib/tasks';
import type { NewTodo } from '../../hooks/useTodos';
import type { Category, Priority } from '../../types/todo';

interface ComposerProps {
  onAdd: (todo: NewTodo) => void;
  onAddBatch: (todos: NewTodo[]) => void;
  onOpenSettings: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
}

const field =
  'h-7 rounded-md border border-border-strong bg-surface px-1.5 text-xs text-muted transition-colors hover:border-subtle';

export function Composer({ onAdd, onAddBatch, onOpenSettings, inputRef }: ComposerProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('General');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [estimate, setEstimate] = useState('');
  const [focused, setFocused] = useState(false);

  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parsed, setParsed] = useState<ParsedTask[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (notesOpen) notesRef.current?.focus();
  }, [notesOpen]);

  const showMeta =
    focused || !!title || !!dueDate || !!estimate || notesOpen || priority !== 'medium' || category !== 'General';

  function resetNotes() {
    setNotesOpen(false);
    setNotes('');
    setParsed(null);
    setError(null);
    setWarning(null);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      title,
      category,
      priority,
      dueDate: dueDate || undefined,
      estimatedTime: estimate || undefined,
    });
    setTitle('');
    setDueDate('');
    setEstimate('');
    inputRef.current?.focus();
  }

  async function extract() {
    if (!notes.trim() || parsing) return;
    setParsing(true);
    setError(null);
    setWarning(null);
    setParsed(null);
    try {
      const result = await parseTasksFromText(notes);
      setWarning(result.warning ?? null);
      if (!result.tasks.length) {
        setError('No tasks found. Add a little more detail and try again.');
      } else {
        setParsed(result.tasks);
      }
    } catch {
      setError('Extraction failed. Check your AI settings or try again.');
    } finally {
      setParsing(false);
    }
  }

  function addParsed() {
    if (!parsed) return;
    onAddBatch(parsed);
    resetNotes();
  }

  return (
    <div
      className="group rounded-lg border border-border bg-surface transition-colors focus-within:border-border-strong"
      onFocus={() => setFocused(true)}
    >
      <form onSubmit={submit} className="flex items-center gap-2 px-3">
        <Plus
          className="h-4 w-4 shrink-0 text-subtle transition-[transform,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within:rotate-90 group-focus-within:text-accent"
          strokeWidth={2}
        />
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          maxLength={150}
          placeholder="Add a task…"
          aria-label="New task title"
          className="h-11 min-w-0 flex-1 bg-transparent text-sm placeholder:text-subtle"
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="h-7 shrink-0 rounded-md bg-accent px-2.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover disabled:opacity-50"
        >
          Add
        </button>
      </form>

      <AnimatePresence initial={false}>
        {showMeta && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.15 },
            }}
            className="overflow-hidden border-t border-border"
          >
            <div className="flex flex-wrap items-center gap-1.5 px-3 py-2">
          <select
            value={category}
            onChange={e => setCategory(e.target.value as Category)}
            aria-label="Collection"
            className={field}
          >
            {CATEGORIES.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
            aria-label="Due date"
            className={`${field} w-[8.5rem]`}
          />

          <select
            value={estimate}
            onChange={e => setEstimate(e.target.value)}
            aria-label="Estimate"
            className={field}
          >
            <option value="">No estimate</option>
            {ESTIMATES.map(t => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={e => setPriority(e.target.value as Priority)}
            aria-label="Priority"
            className={`${field} capitalize`}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <button
            type="button"
            onClick={() => (notesOpen ? resetNotes() : setNotesOpen(true))}
            className="ml-auto flex h-7 items-center gap-1 rounded-md px-1.5 text-[11px] text-muted transition-colors hover:bg-surface-hover hover:text-fg"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            Paste notes
          </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {notesOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.15 },
            }}
            className="overflow-hidden border-t border-border"
          >
            <div className="space-y-2 p-3">
          <textarea
            ref={notesRef}
            value={notes}
            onChange={e => {
              setNotes(e.target.value);
              setError(null);
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                void extract();
              }
            }}
            rows={4}
            maxLength={4000}
            placeholder="Paste a paragraph of notes. Each line or sentence becomes a task."
            aria-label="Notes to extract tasks from"
            className="w-full resize-none rounded-md border border-border bg-bg p-2 text-xs leading-relaxed placeholder:text-subtle"
          />

          {error && <p className="text-xs text-danger">{error}</p>}

          {warning && (
            <div className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning/10 px-2 py-1.5 text-[11px] text-warning">
              <span className="flex-1">{warning}</span>
              <button
                type="button"
                onClick={() => setWarning(null)}
                aria-label="Dismiss notice"
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded text-warning hover:bg-warning/15"
              >
                <X className="h-3 w-3" strokeWidth={2} />
              </button>
            </div>
          )}

          {parsed && (
            <ul className="space-y-0.5 text-xs text-muted">
              {parsed.map((task, i) => (
                <li key={i} className="truncate">
                  {task.title}
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void extract()}
              disabled={!notes.trim() || parsing}
              className="flex h-7 items-center gap-1.5 rounded-md border border-border px-2 text-xs text-fg transition-colors hover:bg-surface-hover disabled:opacity-50"
            >
              {parsing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2} />
              ) : (
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              {parsing ? 'Extracting…' : 'Extract'}
            </button>

            {parsed && (
              <button
                type="button"
                onClick={addParsed}
                className="h-7 rounded-md bg-accent px-2.5 text-xs font-medium text-accent-fg transition-colors hover:bg-accent-hover"
              >
                Add {parsed.length} {parsed.length === 1 ? 'task' : 'tasks'}
              </button>
            )}

            <button
              type="button"
              onClick={onOpenSettings}
              className="ml-auto text-[11px] text-muted hover:text-fg"
            >
              AI settings
            </button>
            <button
              type="button"
              onClick={resetNotes}
              aria-label="Close notes"
              className="flex h-6 w-6 items-center justify-center rounded text-subtle hover:text-fg"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
