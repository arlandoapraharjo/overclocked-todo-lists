import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface TooltipProps {
  content?: React.ReactNode;
  text?: React.ReactNode;
  shortcut?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
  children: React.ReactElement;
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = React.memo(function Tooltip({
  content,
  text,
  shortcut,
  position = 'top',
  delay = 200,
  children,
  className,
}) {
  const displayContent = content ?? text;
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const show = () => {
    timeoutRef.current = window.setTimeout(() => {
      setIsVisible(true);
    }, delay);
  };

  const hide = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsVisible(false);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  const motionOffsets = {
    top: { initial: { opacity: 0, y: 4, scale: 0.95 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 2, scale: 0.95 } },
    bottom: { initial: { opacity: 0, y: -4, scale: 0.95 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: -2, scale: 0.95 } },
    left: { initial: { opacity: 0, x: 4, scale: 0.95 }, animate: { opacity: 1, x: 0, scale: 1 }, exit: { opacity: 0, x: 2, scale: 0.95 } },
    right: { initial: { opacity: 0, x: -4, scale: 0.95 }, animate: { opacity: 1, x: 0, scale: 1 }, exit: { opacity: 0, x: -2, scale: 0.95 } },
  };

  return (
    <div
      className={cn("relative inline-flex items-center", className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}

      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={motionOffsets[position].initial}
            animate={motionOffsets[position].animate}
            exit={motionOffsets[position].exit}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            className={cn(
              "absolute z-50 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium tracking-tight rounded-md whitespace-nowrap shadow-lg",
              "bg-zinc-950/95 dark:bg-zinc-850/95 text-zinc-100 border border-zinc-800 dark:border-zinc-700/80 backdrop-blur-md",
              positionClasses[position]
            )}
            role="tooltip"
          >
            <span>{displayContent}</span>
            {shortcut && (
              <kbd className="px-1 py-0.5 text-[9px] font-mono font-medium rounded bg-zinc-800 dark:bg-zinc-700 text-zinc-300 border border-zinc-700/60 leading-none">
                {shortcut}
              </kbd>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
