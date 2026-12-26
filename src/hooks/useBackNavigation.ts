import { useCallback, useMemo } from 'react';
import type { MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { navigateWithMorph, shouldInterceptLinkClick } from '../components/ui/MorphTransition';

export interface BackNavigationTarget {
  to: string;
  label: string;
  isHome: boolean;
  fromHistory: boolean;
}

function readBackTo(state: unknown): string | null {
  if (!state || typeof state !== 'object') return null;
  const value = (state as { backTo?: unknown }).backTo;
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return null;
  return value;
}

function historyIndex(): number {
  if (typeof window === 'undefined') return 0;
  const idx = (window.history.state as { idx?: unknown } | null)?.idx;
  return typeof idx === 'number' && Number.isFinite(idx) ? idx : 0;
}

export function resolveBackNavigation(
  state: unknown,
  idx = historyIndex()
): BackNavigationTarget {
  const backTo = readBackTo(state);
  if (backTo === '/') return { to: '/', label: 'Home', isHome: true, fromHistory: false };
  if (backTo === '/tasks') {
    return { to: '/tasks', label: 'Back to Tasks', isHome: false, fromHistory: false };
  }
  if (backTo) return { to: backTo, label: 'Back', isHome: false, fromHistory: false };
  if (idx > 0) return { to: '/', label: 'Back', isHome: false, fromHistory: true };
  return { to: '/', label: 'Home', isHome: true, fromHistory: false };
}

export function useBackNavigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const target = useMemo(() => resolveBackNavigation(location.state), [location.state]);

  const onBack = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (!shouldInterceptLinkClick(event)) return;
      event.preventDefault();
      if (target.fromHistory) {
        navigate(-1);
        return;
      }
      navigateWithMorph(target.to, navigate, { direction: 'back' });
    },
    [navigate, target]
  );

  return { ...target, onBack };
}
