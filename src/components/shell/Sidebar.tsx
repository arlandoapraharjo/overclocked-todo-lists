import type { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import {
  Briefcase,
  CalendarDays,
  Check,
  CheckCircle2,
  Flame,
  Folder,
  Inbox,
  ListTodo,
  MoonStar,
  Palette,
  Settings,
  Sun,
  SunMedium,
  User,
} from 'lucide-react';
import { CATEGORIES } from '../../lib/tasks';
import type { ViewCounts } from '../../lib/nav';
import type { Category, View } from '../../types/todo';
import { cn } from '../../lib/utils';

interface SidebarProps {
  view: View;
  counts: ViewCounts;
  open: boolean;
  onNavigate: (view: View) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  Work: Briefcase,
  Personal: User,
  Design: Palette,
  Urgent: Flame,
  General: Folder,
};

const SMART_LISTS: { view: View; label: string; icon: LucideIcon }[] = [
  { view: 'inbox', label: 'Inbox', icon: Inbox },
  { view: 'today', label: 'Today', icon: Sun },
  { view: 'upcoming', label: 'Upcoming', icon: CalendarDays },
  { view: 'all', label: 'All tasks', icon: ListTodo },
  { view: 'completed', label: 'Completed', icon: CheckCircle2 },
];

function NavItem({
  active,
  icon: Icon,
  label,
  count,
  onClick,
}: {
  active: boolean;
  icon: LucideIcon;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative flex h-[30px] w-full items-center gap-2.5 rounded-md px-2 text-[13px] transition-colors',
        active
          ? 'bg-surface-hover text-fg'
          : 'text-muted hover:bg-surface-hover hover:text-fg'
      )}
    >
      {active && (
        <motion.span
          layoutId="sidebar-active"
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-accent"
          aria-hidden
        />
      )}
      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
      <span className="flex-1 truncate text-left">{label}</span>
      {count > 0 && (
        <span className="font-mono text-[11px] tabular-nums text-subtle">{count}</span>
      )}
    </button>
  );
}

export function Sidebar({
  view,
  counts,
  open,
  onNavigate,
  theme,
  onToggleTheme,
  onOpenSettings,
}: SidebarProps) {
  const smartCount = (v: View) =>
    v === 'inbox'
      ? counts.inbox
      : v === 'today'
        ? counts.today
        : v === 'upcoming'
          ? counts.upcoming
          : v === 'completed'
            ? counts.completed
            : counts.all;

  return (
    <aside
      aria-label="Workspace"
      className={cn(
        'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-panel transition-transform duration-200',
        'min-[900px]:static min-[900px]:w-[248px] min-[900px]:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      <div className="flex h-11 shrink-0 items-center gap-2 px-4">
        <div className="flex h-5 w-5 items-center justify-center rounded bg-accent text-accent-fg">
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
        </div>
        <span className="text-[13px] font-semibold tracking-tight">Overclocked</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-2">
        <div className="space-y-0.5">
          {SMART_LISTS.map(item => (
            <NavItem
              key={item.view}
              active={view === item.view}
              icon={item.icon}
              label={item.label}
              count={smartCount(item.view)}
              onClick={() => onNavigate(item.view)}
            />
          ))}
        </div>

        <p className="px-2 pb-1 pt-5 text-[11px] font-medium text-subtle">Collections</p>
        <div className="space-y-0.5">
          {CATEGORIES.map(category => (
            <NavItem
              key={category}
              active={view === `category:${category}`}
              icon={CATEGORY_ICONS[category]}
              label={category}
              count={counts.categories[category]}
              onClick={() => onNavigate(`category:${category}`)}
            />
          ))}
        </div>
      </nav>

      <div className="flex items-center gap-1 border-t border-border px-2 py-2">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-hover hover:text-fg"
        >
          {theme === 'dark' ? (
            <SunMedium className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <MoonStar className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          className="flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-hover hover:text-fg"
        >
          <Settings className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
    </aside>
  );
}
