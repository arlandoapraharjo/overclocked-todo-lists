import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Calendar, Check } from 'lucide-react';
import { formatDue } from '../../lib/date';
import { cn } from '../../lib/utils';

interface DatePickerProps {
  value?: string;
  onChange: (value: string | undefined) => void;
  ariaLabel?: string;
  className?: string;
}

function offsetISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function DatePicker({ value, onChange, ariaLabel = 'Due date', className }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const quickPicks = [
    { label: 'Today', value: offsetISO(0) },
    { label: 'Tomorrow', value: offsetISO(1) },
    { label: 'Next week', value: offsetISO(7) },
    { label: 'No date', value: '' },
  ];

  function openMenu() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      setPos({
        top: Math.min(window.innerHeight - 220, rect.bottom + 4),
        left: Math.min(window.innerWidth - 208, Math.max(8, rect.left)),
      });
    }
    setActiveIndex(0);
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    listboxRef.current?.focus();

    function onDocPointer(e: PointerEvent) {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', onDocPointer);
    return () => document.removeEventListener('pointerdown', onDocPointer);
  }, [open]);

  function pick(nextValue: string) {
    onChange(nextValue || undefined);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function onMenuKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).tagName === 'INPUT') {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex(i => (i + 1) % quickPicks.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex(i => (i - 1 + quickPicks.length) % quickPicks.length);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        pick(quickPicks[activeIndex].value);
        break;
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  }

  return (
    <div className="relative inline-flex">
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={e => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            openMenu();
          }
        }}
        className={cn(
          'inline-flex h-7 items-center gap-1.5 rounded-md border border-border-strong bg-surface px-2 text-xs transition-colors hover:border-subtle hover:text-fg',
          value ? 'text-fg' : 'text-muted',
          className
        )}
      >
        <Calendar className="h-3 w-3 text-subtle" strokeWidth={1.75} />
        <span>{value ? formatDue(value) : 'Due date'}</span>
      </button>

      {open && (
        <div
          ref={menuRef}
          id={listId}
          role="dialog"
          aria-label="Choose due date"
          style={{ top: pos.top, left: pos.left }}
          className="fixed z-50 w-48 rounded-lg border border-border bg-surface p-1 shadow-[0_8px_24px_rgb(0_0_0/0.16)]"
        >
          <div
            ref={listboxRef}
            role="listbox"
            tabIndex={-1}
            aria-label="Quick date picks"
            onKeyDown={onMenuKeyDown}
            className="outline-none"
          >
            {quickPicks.map((item, idx) => {
              const isSelected = (value ?? '') === item.value;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.label}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => pick(item.value)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors',
                    isActive ? 'bg-surface-hover text-fg' : 'text-muted hover:bg-surface-hover hover:text-fg'
                  )}
                >
                  <span>{item.label}</span>
                  {isSelected && <Check className="h-3 w-3 text-accent" strokeWidth={2} />}
                </button>
              );
            })}
          </div>
          <div className="mt-1 border-t border-border p-1 pt-1.5">
            <input
              type="date"
              value={value ?? ''}
              aria-label="Custom date"
              onChange={e => pick(e.target.value)}
              onKeyDown={onMenuKeyDown}
              className="h-7 w-full rounded-md border border-border bg-bg px-2 text-xs text-fg"
            />
          </div>
        </div>
      )}
    </div>
  );
}
