import { motion, Reorder, useDragControls } from 'motion/react';
import { GripVertical, Trash2 } from 'lucide-react';
import type { Priority, Todo } from '../../types/todo';
import { cn } from '../../lib/utils';
import { formatDue, isOverdue, todayISO } from '../../lib/date';
import { TaskDetail } from './TaskDetail';

interface TaskRowProps {
  todo: Todo;
  open: boolean;
  selected: boolean;
  showCategory: boolean;
  onSelect: () => void;
  onOpen: () => void;
  onToggle: () => void;
  onDelete: () => void;
  onChange: (patch: Partial<Todo>) => void;
}

const PRIORITY_DOT: Record<Priority, string> = {
  high: 'bg-danger',
  medium: 'bg-warning',
  low: 'bg-subtle',
};

export function TaskRow({
  todo,
  open,
  selected,
  showCategory,
  onSelect,
  onOpen,
  onToggle,
  onDelete,
  onChange,
}: TaskRowProps) {
  const dragControls = useDragControls();
  const today = todayISO();

  return (
    <Reorder.Item
      value={todo}
      id={`task-${todo.id}`}
      dragListener={false}
      dragControls={dragControls}
      layout="position"
      whileHover={{ y: -1 }}
      whileDrag={{ zIndex: 30, boxShadow: '0 12px 32px rgb(0 0 0 / 0.24)' }}
      className="group relative rounded-md"
    >
      <div
        onClick={onSelect}
        className={cn(
          'row-in relative flex min-h-10 items-center gap-2.5 rounded-md px-2 pr-1.5 transition-colors',
          selected ? 'bg-surface-hover' : 'hover:bg-surface-hover'
        )}
      >
        {selected && (
          <motion.span
            layoutId="task-selected"
            transition={{ type: 'spring', stiffness: 480, damping: 38 }}
            className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-accent"
            aria-hidden
          />
        )}

        <div
          aria-hidden
          onPointerDown={e => dragControls.start(e)}
          className="-ml-1 hidden h-7 w-4 cursor-grab touch-none items-center justify-center text-subtle opacity-0 transition-opacity hover:text-fg active:cursor-grabbing group-hover:opacity-100 sm:flex"
        >
          <GripVertical className="h-3.5 w-3.5" strokeWidth={1.75} />
        </div>

        <button
          type="button"
          aria-label={todo.completed ? 'Mark task active' : 'Mark task completed'}
          onClick={e => {
            e.stopPropagation();
            onToggle();
          }}
          className="-m-1 flex h-6 w-6 shrink-0 items-center justify-center"
        >
          <motion.span
            initial={false}
            animate={todo.completed ? { scale: [1, 0.9, 1.06, 1] } : { scale: 1 }}
            transition={
              todo.completed
                ? { duration: 0.34, times: [0, 0.3, 0.7, 1], ease: 'easeOut' }
                : { duration: 0.14 }
            }
            className={cn(
              'flex h-4 w-4 items-center justify-center rounded-sm border transition-colors',
              todo.completed
                ? 'border-accent bg-accent text-accent-fg'
                : 'border-border-strong hover:border-muted'
            )}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3 w-3"
              aria-hidden
            >
              <motion.path
                d="M5 12.5L10 17.5L19 7.5"
                initial={false}
                animate={{ pathLength: todo.completed ? 1 : 0, opacity: todo.completed ? 1 : 0 }}
                transition={{
                  pathLength: { duration: 0.2, ease: 'easeOut' },
                  opacity: { duration: 0.1 },
                }}
              />
            </svg>
          </motion.span>
        </button>

        <button
          type="button"
          onClick={e => {
            e.stopPropagation();
            onSelect();
            onOpen();
          }}
          aria-expanded={open}
          className="min-w-0 flex-1 text-left"
        >
          <span
            className={cn(
              'block truncate text-sm transition-colors duration-150',
              todo.completed ? 'text-muted' : 'text-fg'
            )}
          >
            <span className="strike" data-done={todo.completed}>
              {todo.title}
            </span>
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-2.5">
          {showCategory && (
            <span className="hidden text-[11px] text-subtle md:inline">{todo.category}</span>
          )}
          {todo.dueDate && (
            <span
              className={cn(
                'text-[11px]',
                isOverdue(todo.dueDate)
                  ? 'text-danger'
                  : todo.dueDate === today
                    ? 'text-accent'
                    : 'text-subtle'
              )}
            >
              {formatDue(todo.dueDate)}
            </span>
          )}
          {todo.estimatedTime && (
            <span className="font-mono text-[11px] tabular-nums text-subtle">
              {todo.estimatedTime}
            </span>
          )}
          <span
            key={todo.priority}
            role="img"
            aria-label={`${todo.priority} priority`}
            title={`${todo.priority} priority`}
            className={cn('dot-pop h-1.5 w-1.5 rounded-full', PRIORITY_DOT[todo.priority])}
          />
        </div>

        <button
          type="button"
          aria-label="Delete task"
          onClick={e => {
            e.stopPropagation();
            onDelete();
          }}
          className={cn(
            'flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-subtle opacity-0 transition-[opacity,transform,background-color,color] duration-150 hover:scale-110 hover:bg-surface hover:text-danger focus-visible:opacity-100 group-hover:opacity-100',
            selected && 'opacity-100'
          )}
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {open && (
        <TaskDetail
          todo={todo}
          onChange={onChange}
          onDelete={onDelete}
          onClose={onOpen}
        />
      )}
    </Reorder.Item>
  );
}
