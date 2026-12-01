import { useEffect, useRef, useState } from 'react';

interface UsePopoverOptions {
  menuWidth: number;
  menuHeight: number;
}

/** Shared positioning, outside-click, and scroll-close state for fixed popovers. */
export function usePopover<TMenu extends HTMLElement = HTMLDivElement>({
  menuWidth,
  menuHeight,
}: UsePopoverOptions) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<TMenu>(null);

  function openMenu() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      setPos({
        top: Math.min(window.innerHeight - menuHeight, rect.bottom + 4),
        left: Math.min(window.innerWidth - menuWidth, Math.max(8, rect.left)),
      });
    }
    setOpen(true);
  }

  function closeMenu(restoreFocus = false) {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }

  useEffect(() => {
    if (!open) return;

    const onDocPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) {
        setOpen(false);
      }
    };

    const onScroll = (e: Event) => {
      const target = e.target as Node | null;
      if (target && menuRef.current?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener('pointerdown', onDocPointer);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('pointerdown', onDocPointer);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open]);

  return { open, pos, triggerRef, menuRef, openMenu, closeMenu };
}
