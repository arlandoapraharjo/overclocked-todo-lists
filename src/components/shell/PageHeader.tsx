import { motion } from 'motion/react';

interface PageHeaderProps {
  title: string;
  meta: string;
  percent: number | null;
}

export function PageHeader({ title, meta, percent }: PageHeaderProps) {
  return (
    <header className="space-y-3">
      <div>
        <h1 className="text-xl font-semibold tracking-[-0.02em]">{title}</h1>
        <p className="mt-1 text-xs text-muted">{meta}</p>
      </div>
      {percent !== null && (
        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Tasks completed"
          className="h-[3px] w-full overflow-hidden rounded-full bg-border"
        >
          <motion.div
            initial={false}
            animate={{ width: `${percent}%` }}
            transition={{ type: 'spring', stiffness: 140, damping: 22 }}
            className="h-full rounded-full bg-accent"
          />
        </div>
      )}
    </header>
  );
}
