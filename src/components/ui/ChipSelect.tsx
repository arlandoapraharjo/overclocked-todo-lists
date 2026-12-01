import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ChipOption<T extends string> {
  value: T;
  label: string;
  dotClass?: string;
}

interface ChipSelectProps<T extends string> {
  value: T;
  options: readonly ChipOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  icon?: ReactNode;
  className?: string;
}

export function ChipSelect<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  icon,
  className,
}: ChipSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(
      0,
      options.findIndex(o => o.value === value)
    )
  );
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const current = options.find(o => o.value === value) ?? options[0];

  function openMenu() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      setPos({
        top: Math.min(window.innerHeight - 200, rect.bottom + 4),
        left: Math.min(window.innerWidth - 176, Math.max(8, rect.left)),
      });
    }
    setActiveIndex(
      Math.max(
        0,
        options.findIndex(o => o.value === value)
      )
    );
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    menuRef.current?.focus();

    function onDocPointer(e: PointerEvent) {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) {
        setOpen(false);
      }
    }
    document.addEventListener('pointerdown', onDocPointer);
    return () => document.removeEventListener('pointerdown', onDocPointer);
  }, [open]);

  function selectIndex(idx: number) {
    const opt = options[idx];
    if (!opt) return;
    onChange(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function onMenuKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveIndex(i => (i + 1) % options.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveIndex(i => (i - 1 + options.length) % options.length);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        selectIndex(activeIndex);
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
        aria-haspopup="listbox"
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
          'inline-flex h-7 items-center gap-1.5 rounded-md border border-border-strong bg-surface px-2 text-xs text-muted transition-colors hover:border-subtle hover:text-fg',
          className
        )}
      >
        {icon}
        {current?.dotClass && <span className={cn('h-1.5 w-1.5 rounded-full', current.dotClass)} />}
        <span>{current?.label}</span>
        <ChevronDown className="h-3 w-3 text-subtle" strokeWidth={1.75} />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label={ariaLabel}
          onKeyDown={onMenuKeyDown}
          style={{ top: pos.top, left: pos.left }}
          className="fixed z-50 min-w-[140px] rounded-lg border border-border bg-surface p-1 shadow-[0_8px_24px_rgb(0_0_0/0.16)] outline-none"
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isActive = idx === activeIndex;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => selectIndex(idx)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors',
                  isActive ? 'bg-surface-hover text-fg' : 'text-muted hover:bg-surface-hover hover:text-fg'
                )}
              >
                {opt.dotClass && <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', opt.dotClass)} />}
                <span className="flex-1 truncate">{opt.label}</span>
                {isSelected && <Check className="h-3 w-3 shrink-0 text-accent" strokeWidth={2} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
