import React from 'react';
import { Search, X } from 'lucide-react';
import type { FilterStatus, Category, Priority } from '../types/todo';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { Tooltip } from './Tooltip';

interface FilterBarProps {
  status: FilterStatus;
  onStatusChange: (status: FilterStatus) => void;
  selectedCategory: Category | 'all';
  onCategoryChange: (category: Category | 'all') => void;
  selectedPriority: Priority | 'all';
  onPriorityChange: (priority: Priority | 'all') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeCount: number;
  completedCount: number;
  totalCount: number;
}

const CATEGORIES: (Category | 'all')[] = ['all', 'Work', 'Personal', 'Design', 'Urgent'];

export const FilterBar = React.memo(function FilterBar({
  status,
  onStatusChange,
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  activeCount,
  completedCount,
  totalCount,
}: FilterBarProps) {
  const STATUS_TABS: { key: FilterStatus; label: string; count: number; tooltip: string }[] = [
    { key: 'all', label: 'All', count: totalCount, tooltip: 'Show all tasks' },
    { key: 'active', label: 'Active', count: activeCount, tooltip: 'Filter to active / pending tasks' },
    { key: 'completed', label: 'Done', count: completedCount, tooltip: 'Filter to completed tasks' },
  ];

  return (
    <div className="w-full space-y-2.5">
      {/* Top filter row: Segmented control & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        {/* Status Segmented Tabs - Styled matching user reference */}
        <div className="flex items-center p-1 rounded-full bg-zinc-900/80 dark:bg-zinc-900/90 border border-zinc-800/80 shadow-inner text-xs select-none">
          {STATUS_TABS.map(tab => {
            const isActive = status === tab.key;
            return (
              <Tooltip key={tab.key} content={tab.tooltip}>
                <button
                  type="button"
                  onClick={() => onStatusChange(tab.key)}
                  className={cn(
                    "relative flex items-center gap-1.5 px-3 py-1.5 rounded-full font-medium transition-colors select-none cursor-pointer",
                    isActive
                      ? "text-white font-semibold"
                      : "text-zinc-400 hover:text-zinc-200"
                  )}
                  aria-label={tab.tooltip}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeFilterPill"
                      className="absolute inset-0 bg-zinc-800/90 dark:bg-zinc-800/95 border border-zinc-750/70 rounded-full shadow-sm"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  <span
                    className={cn(
                      "relative z-10 text-[10px] font-mono px-1.5 py-0.5 rounded-full leading-none transition-colors",
                      isActive
                        ? "bg-zinc-900/90 text-zinc-200 border border-zinc-700/50"
                        : "bg-zinc-800/40 text-zinc-500"
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              </Tooltip>
            );
          })}
        </div>

        {/* Compact Search Bar */}
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 absolute left-2.5 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            className="w-full sm:w-44 text-xs pl-8 pr-7 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-850 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 border border-zinc-200 dark:border-zinc-800 outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Category Pills & Reorder Hint */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-0.5 pt-0.5 no-scrollbar">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[11px] font-medium text-zinc-400 mr-0.5">Domain:</span>
          {CATEGORIES.map(cat => (
            <Tooltip key={cat} content={cat === 'all' ? 'All domains' : `Filter by ${cat}`}>
              <motion.button
                type="button"
                onClick={() => onCategoryChange(cat)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={cn(
                  "text-[11px] px-2.5 py-0.5 rounded-full transition-colors font-medium cursor-pointer",
                  selectedCategory === cat
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 shadow-xs font-semibold"
                    : "bg-zinc-100 dark:bg-zinc-850 text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700"
                )}
              >
                {cat === 'all' ? 'All' : cat}
              </motion.button>
            </Tooltip>
          ))}
        </div>

        <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-zinc-400/80 dark:text-zinc-500 shrink-0">
          <span>↕ Drag grip to reorder</span>
        </div>
      </div>
    </div>
  );
});
