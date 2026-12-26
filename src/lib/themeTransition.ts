import type { KeyboardEvent, MouseEvent } from 'react';
import { flushSync } from 'react-dom';

export interface TransitionOrigin {
  x: number;
  y: number;
}

interface ThemePalette {
  bg: string;
  fg: string;
  subtle: string;
  accent: string;
}

const OVERLAY_ID = 'oc-theme-ascii-reveal';
const GLYPHS = '.:-=+*#%@';
const CELL_W = 12;
const CELL_H = 15;
const FONT_SIZE = 11;
const MONO_FONT = '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
const DURATION_MS = 460;
const RING_WIDTH = 58;
const TAU = Math.PI * 2;
let inFlight = false;

/** Resolves viewport coordinates from a pointer click, keyboard-activated element, or screen center. */
export function getTransitionOrigin(
  e?: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>
): TransitionOrigin {
  if (typeof window === 'undefined') return { x: 0, y: 0 };
  if (e) {
    if ('clientX' in e && (e.clientX !== 0 || e.clientY !== 0)) {
      return { x: e.clientX, y: e.clientY };
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
  }
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}

function readPalette(): ThemePalette {
  const styles =
    typeof window !== 'undefined' ? window.getComputedStyle(document.documentElement) : null;
  const read = (name: string, fallback: string) => styles?.getPropertyValue(name).trim() || fallback;
  const fg = read('--fg', '#e8eff8');
  return {
    bg: read('--bg', '#0b1320'),
    fg,
    subtle: read('--subtle', fg),
    accent: read('--accent', fg),
  };
}

function glyphAt(col: number, row: number, shift = 0): string {
  const index = (Math.imul(col + 1, 37) + Math.imul(row + 1, 17) + shift) & 0x7fffffff;
  return GLYPHS[index % GLYPHS.length] ?? '.';
}

/** Paints the outgoing theme as a dim matrix of monospace glyphs. */
function paintCover(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: ThemePalette
): void {
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, width, height);
  ctx.font = `${FONT_SIZE}px ${MONO_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = palette.subtle;
  for (let row = 0; row * CELL_H < height; row++) {
    for (let col = 0; col * CELL_W < width; col++) {
      ctx.globalAlpha = 0.28 + ((col * 5 + row * 3) % 4) * 0.05;
      ctx.fillText(glyphAt(col, row), col * CELL_W + CELL_W / 2, row * CELL_H + CELL_H / 2);
    }
  }
  ctx.globalAlpha = 1;
}

/**
 * Runs a theme change under an ASCII dissolve: the old theme is covered with a
 * monospace glyph matrix that scrambles away from the click origin to reveal the new theme.
 */
export function runThemeTransition(
  origin: TransitionOrigin | undefined,
  apply: () => void
): void {
  const reducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typeof window === 'undefined' || typeof document === 'undefined' || reducedMotion || inFlight) {
    apply();
    return;
  }

  const canvas = document.createElement('canvas');
  let context: CanvasRenderingContext2D | null = null;
  try {
    context = canvas.getContext('2d');
  } catch {
    context = null;
  }
  if (!context || typeof window.requestAnimationFrame !== 'function') {
    apply();
    return;
  }

  const cover = document.createElement('canvas');
  let coverContext: CanvasRenderingContext2D | null = null;
  try {
    coverContext = cover.getContext('2d');
  } catch {
    coverContext = null;
  }
  if (!coverContext) {
    apply();
    return;
  }

  inFlight = true;
  const width = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1);
  const height = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 1);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const { x, y } = origin ?? getTransitionOrigin();
  const oldPalette = readPalette();

  try {
    flushSync(apply);
  } catch (error) {
    inFlight = false;
    throw error;
  }
  const newPalette = readPalette();

  cover.width = Math.max(1, Math.ceil(width * dpr));
  cover.height = Math.max(1, Math.ceil(height * dpr));
  coverContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  paintCover(coverContext, width, height, oldPalette);

  canvas.id = OVERLAY_ID;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = Math.max(1, Math.ceil(width * dpr));
  canvas.height = Math.max(1, Math.ceil(height * dpr));
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '2147483647';
  document.getElementById(OVERLAY_ID)?.remove();
  document.body.appendChild(canvas);

  const cols = Math.ceil(width / CELL_W);
  const rows = Math.ceil(height / CELL_H);
  const maxRadius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) + RING_WIDTH;
  const ctx = context;
  let rafId = 0;
  let startMs: number | null = null;
  let cleaned = false;
  let safetyTimer = 0;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (rafId) window.cancelAnimationFrame(rafId);
    window.clearTimeout(safetyTimer);
    canvas.remove();
    inFlight = false;
  };
  safetyTimer = window.setTimeout(cleanup, DURATION_MS + 500);

  const draw = (nowMs: number) => {
    if (cleaned) return;
    if (startMs === null) startMs = nowMs;
    const progress = Math.min(1, Math.max(0, (nowMs - startMs) / DURATION_MS));
    if (progress >= 1) {
      cleanup();
      return;
    }

    const eased = 1 - Math.pow(1 - progress, 3);
    const radius = maxRadius * eased;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.drawImage(cover, 0, 0, width, height);

    // Punch the incoming theme out from the origin, then quantize the leading edge into glyph cells.
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.1, radius), 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    const inner = Math.max(0, radius - RING_WIDTH * 0.35);
    const outer = radius + RING_WIDTH * 0.65;
    const minCol = Math.max(0, Math.floor((x - outer) / CELL_W));
    const maxCol = Math.min(cols - 1, Math.ceil((x + outer) / CELL_W));
    const minRow = Math.max(0, Math.floor((y - outer) / CELL_H));
    const maxRow = Math.min(rows - 1, Math.ceil((y + outer) / CELL_H));
    const shift = Math.floor(nowMs / 42) * 11;

    ctx.font = `${FONT_SIZE}px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let row = minRow; row <= maxRow; row++) {
      const cy = row * CELL_H + CELL_H / 2;
      const dy = cy - y;
      for (let col = minCol; col <= maxCol; col++) {
        const cx = col * CELL_W + CELL_W / 2;
        const dx = cx - x;
        const distSq = dx * dx + dy * dy;
        if (distSq < inner * inner || distSq > outer * outer) continue;
        const hash = (Math.imul(col + 1, 53) + Math.imul(row + 1, 97) + shift) & 0x7fffffff;
        if (hash % 6 === 0) continue;
        const glyph = GLYPHS[hash % GLYPHS.length] ?? '.';
        if (distSq <= radius * radius) {
          ctx.fillStyle = newPalette.bg;
          ctx.fillRect(col * CELL_W, row * CELL_H, CELL_W + 0.5, CELL_H + 0.5);
        }
        ctx.fillStyle = (hash & 8) === 0 ? newPalette.accent : newPalette.fg;
        ctx.fillText(glyph, cx, cy);
      }
    }

    rafId = window.requestAnimationFrame(draw);
  };

  rafId = window.requestAnimationFrame(draw);
}
