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
const DISSOLVE_RAMP = '█▓▒░#@%*+:-·';
const CELL_W = 14;
const CELL_H = 16;
const FONT_SIZE = 12;
const MONO_FONT =
  '"Geist Mono Variable", "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
const DURATION_MS = 560;
const CELL_SPAN = 0.44;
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
    accent: read('--accent-strong', read('--accent', fg)),
  };
}

/** Deterministic 0..1 pseudo-random value per grid cell. */
function cellNoise(col: number, row: number, seed: number): number {
  let h =
    Math.imul(col + 17, 374761393) +
    Math.imul(row + 31, 668265263) +
    Math.imul(seed + 11, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967295;
}

/** Soft value-noise cluster so neighboring cells loosely dissolve together like halftone grain. */
function clusteredThreshold(col: number, row: number): number {
  const fine = cellNoise(col, row, 1);
  const coarse = cellNoise(Math.floor(col / 4), Math.floor(row / 3), 7);
  return (fine * 0.62 + coarse * 0.38) * (1 - CELL_SPAN);
}

/**
 * Full-screen ASCII dissolve theme transition:
 * Every cell on the screen transitions independently from the outgoing background
 * through the density ramp (`█▓▒░#@%*+:-·`) and fades cleanly into the new theme underneath.
 */
export function runThemeTransition(
  _origin: TransitionOrigin | undefined,
  apply: () => void
): void {
  const reducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    reducedMotion ||
    inFlight
  ) {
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

  inFlight = true;
  const width = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 1);
  const height = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 1);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const oldPalette = readPalette();

  try {
    flushSync(apply);
  } catch (error) {
    inFlight = false;
    throw error;
  }
  const newPalette = readPalette();

  const cols = Math.ceil(width / CELL_W);
  const rows = Math.ceil(height / CELL_H);
  const thresholds = new Float32Array(cols * rows);
  const accents = new Uint8Array(cols * rows);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = row * cols + col;
      thresholds[idx] = clusteredThreshold(col, row);
      accents[idx] = cellNoise(col, row, 23) > 0.72 ? 1 : 0;
    }
  }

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

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.font = `500 ${FONT_SIZE}px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxGlyphIdx = DISSOLVE_RAMP.length - 1;
    for (let row = 0; row < rows; row++) {
      const py = row * CELL_H;
      const cy = py + CELL_H / 2;
      for (let col = 0; col < cols; col++) {
        const idx = row * cols + col;
        const start = thresholds[idx] ?? 0;
        const local = (progress - start) / CELL_SPAN;
        if (local >= 1) continue;

        const px = col * CELL_W;
        if (local <= 0) {
          // Cell hasn't dissolved yet: hold the outgoing background cleanly.
          ctx.globalAlpha = 1;
          ctx.fillStyle = oldPalette.bg;
          ctx.fillRect(px, py, CELL_W + 0.5, CELL_H + 0.5);
          continue;
        }

        // Fade the old tile out during the first half of the cell's dissolve.
        const bgAlpha = Math.max(0, 1 - local * 1.6);
        if (bgAlpha > 0.02) {
          ctx.globalAlpha = bgAlpha;
          ctx.fillStyle = oldPalette.bg;
          ctx.fillRect(px, py, CELL_W + 0.5, CELL_H + 0.5);
        }

        // Step down the ASCII density ramp as the cell clears into the new theme.
        const glyphIdx = Math.min(maxGlyphIdx, Math.floor(local * DISSOLVE_RAMP.length));
        const ch = DISSOLVE_RAMP[glyphIdx] ?? '·';
        const glyphAlpha = Math.sin(Math.PI * local);
        ctx.globalAlpha = Math.min(1, glyphAlpha * 1.15);
        ctx.fillStyle =
          accents[idx] === 1
            ? newPalette.accent
            : local < 0.45
              ? oldPalette.fg
              : newPalette.fg;
        ctx.fillText(ch, px + CELL_W / 2, cy);
      }
    }

    ctx.globalAlpha = 1;
    rafId = window.requestAnimationFrame(draw);
  };

  rafId = window.requestAnimationFrame(draw);
}
