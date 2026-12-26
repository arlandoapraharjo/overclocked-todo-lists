import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getTransitionOrigin, runThemeTransition } from './themeTransition';

const OVERLAY_ID = 'oc-theme-ascii-reveal';

function createMockContext() {
  return {
    fillStyle: '',
    font: '',
    textAlign: '',
    textBaseline: '',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    setTransform: vi.fn(),
    fillRect: vi.fn(),
    fillText: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
  };
}

function stubCanvas(ctx: ReturnType<typeof createMockContext>) {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    (() => ctx) as unknown as HTMLCanvasElement['getContext']
  );
}

function stubAnimation() {
  let frame: FrameRequestCallback | null = null;
  const raf = vi.fn((callback: FrameRequestCallback) => {
    frame = callback;
    return 42;
  });
  const caf = vi.fn();
  vi.stubGlobal('requestAnimationFrame', raf);
  vi.stubGlobal('cancelAnimationFrame', caf);
  return { raf, caf, runFrame: (time: number) => frame?.(time) };
}

beforeEach(() => {
  document.getElementById(OVERLAY_ID)?.remove();
  vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(120);
  vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(90);
});

afterEach(() => {
  document.getElementById(OVERLAY_ID)?.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('runThemeTransition', () => {
  it('falls back to applying immediately when reduced motion is requested', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })));
    const apply = vi.fn();
    runThemeTransition({ x: 100, y: 200 }, apply);
    expect(apply).toHaveBeenCalledTimes(1);
    expect(document.getElementById(OVERLAY_ID)).toBeNull();
  });

  it('falls back to applying immediately when a 2D canvas context is unavailable', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const apply = vi.fn();
    runThemeTransition({ x: 40, y: 60 }, apply);
    expect(apply).toHaveBeenCalledTimes(1);
    expect(document.getElementById(OVERLAY_ID)).toBeNull();
  });

  it('covers the old theme with ASCII glyphs, punches a radial reveal, and cleans up', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })));
    const ctx = createMockContext();
    stubCanvas(ctx);
    const { raf, caf, runFrame } = stubAnimation();
    const apply = vi.fn(() => {
      document.documentElement.classList.toggle('dark');
    });

    runThemeTransition({ x: 40, y: 60 }, apply);

    expect(apply).toHaveBeenCalledTimes(1);
    expect(raf).toHaveBeenCalledTimes(1);
    const overlay = document.getElementById(OVERLAY_ID);
    expect(overlay).not.toBeNull();
    expect(overlay?.getAttribute('aria-hidden')).toBe('true');

    runFrame(1000);
    expect(ctx.drawImage).toHaveBeenCalled();
    expect(ctx.arc).toHaveBeenCalled();
    expect(ctx.fillText).toHaveBeenCalled();

    runFrame(2000);
    expect(document.getElementById(OVERLAY_ID)).toBeNull();
    expect(caf).toHaveBeenCalled();
  });

  it('applies immediately without starting another animation while one is running', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })));
    const ctx = createMockContext();
    stubCanvas(ctx);
    const { runFrame } = stubAnimation();
    const first = vi.fn();
    runThemeTransition({ x: 10, y: 10 }, first);

    const second = vi.fn();
    runThemeTransition({ x: 10, y: 10 }, second);
    expect(second).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll(`#${OVERLAY_ID}`)).toHaveLength(1);

    runFrame(1000);
    runFrame(2000);
    expect(document.getElementById(OVERLAY_ID)).toBeNull();
  });

  it('resolves transition origins from pointer coordinates, element bounds, and viewport center', () => {
    const pointer = {
      clientX: 12,
      clientY: 18,
      currentTarget: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) },
    } as unknown as Parameters<typeof getTransitionOrigin>[0];
    expect(getTransitionOrigin(pointer)).toEqual({ x: 12, y: 18 });

    const element = {
      clientX: 0,
      clientY: 0,
      currentTarget: { getBoundingClientRect: () => ({ left: 10, top: 20, width: 30, height: 40 }) },
    } as unknown as Parameters<typeof getTransitionOrigin>[0];
    expect(getTransitionOrigin(element)).toEqual({ x: 25, y: 40 });

    expect(getTransitionOrigin()).toEqual({ x: 60, y: 45 });
  });
});
