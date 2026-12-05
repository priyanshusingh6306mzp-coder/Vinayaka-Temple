/**
 * Reusable Procedural Floral Canvas Animations for Sri Vinayaka Temple
 *
 * Exports:
 *  - FLOWER_CONFIG: Centralized config for petal counts, speeds, sizes, and colors.
 *  - bloomFlower(canvasOrEl, type, options): IntersectionObserver-triggered bloom + gentle sway.
 *  - petalDrift(container, options): Sparse ambient falling petals with viewport/tab pause.
 *  - petalShower(container, options): Short (~1.5s) celebratory petal shower for modal opens.
 */

export type FlowerType = "lotus" | "marigold" | "hibiscus";
export type PetalKind = "lotus" | "marigold" | "hibiscus" | "rose";

/**
 * Centralized tuning constants. Adjust petal counts, animation speeds,
 * opacity, and colors here in one place.
 */
export const FLOWER_CONFIG = {
  limits: {
    mobileBreakpointPx: 480,
    mobileMaxPetals: 12,
    desktopMaxPetals: 25,
    maxDevicePixelRatio: 2,
  },
  bloom: {
    durationMs: 1350,
    threshold: 0.4,
    swaySpeed: 0.0012, // radians per ms phase increment
    swayAmplitudeRad: 0.04,
    defaultSize: 44,
  },
  drift: {
    defaultDesktopCount: 10,
    defaultMobileCount: 6,
    minSpeedY: 14, // CSS px / sec
    maxSpeedY: 28,
    swayRangePx: 14,
    minAlpha: 0.35,
    maxAlpha: 0.65,
  },
  shower: {
    durationMs: 1500,
    defaultDesktopCount: 24,
    defaultMobileCount: 12,
    minSpeedY: 110,
    maxSpeedY: 195,
    minAlpha: 0.45,
    maxAlpha: 0.68,
  },
  colors: {
    lotus: {
      inner: "#e8799f",
      mid: "#f4a8c1",
      outer: "#fbd3df",
      stroke: "rgba(232, 121, 159, 0.48)",
      center: "#d9a95b",
      stamen: "#fbbf24",
    },
    marigold: {
      inner: "#f59e0b",
      outer: "#fbbf24",
      deep: "#d97706",
      stroke: "rgba(180, 83, 9, 0.35)",
      center: "#b8893b",
    },
    hibiscus: {
      inner: "#8c2323",
      mid: "#c0392b",
      outer: "#e06253",
      stroke: "rgba(140, 35, 35, 0.4)",
      stamen: "#fbbf24",
    },
    rose: {
      inner: "#cf5b7b",
      outer: "#f5b8c9",
    },
    leaf: {
      dark: "#2d5a3c",
      light: "#437a55",
    },
    gold: "#b8893b",
  },
} as const;

export interface BloomFlowerOptions {
  /** Target CSS size in pixels (square canvas). Defaults to 44. */
  size?: number;
  /** IntersectionObserver threshold (0–1). Defaults to 0.4. */
  threshold?: number;
  /** Optional IntersectionObserver rootMargin (e.g. "-15% 0px -25% 0px"). */
  rootMargin?: string;
  /** Whether to continue a gentle idle sway after blooming. Defaults to true. */
  sway?: boolean;
  /** Whether to reset when leaving the zone and replay on re-entry. Defaults to false. */
  replay?: boolean;
  /** Delay in ms after entering the trigger zone before blooming starts. Defaults to 0. */
  delayMs?: number;
  /** Bloom duration in ms. Defaults to FLOWER_CONFIG.bloom.durationMs. */
  durationMs?: number;
}

export interface PetalDriftOptions {
  /** Which petal palettes to mix. Defaults to ["marigold", "rose"]. */
  types?: PetalKind[];
  /** Override petal count for all viewports (capped at 12 mobile / 25 desktop). */
  count?: number;
  /** Override petal count for mobile viewports (<480px, capped at 12). */
  mobileCount?: number;
  /** Override petal count for desktop viewports (>=480px, capped at 25). */
  desktopCount?: number;
  /** Multiplier for fall speed. Defaults to 1. */
  speedMultiplier?: number;
  /** Minimum petal alpha (0–1). Defaults to FLOWER_CONFIG.drift.minAlpha. */
  minAlpha?: number;
  /** Maximum petal alpha (0–1). Defaults to FLOWER_CONFIG.drift.maxAlpha. */
  maxAlpha?: number;
  /** Opacity multiplier (0–1). Defaults to 1. */
  opacityMultiplier?: number;
  /** Petal base size in CSS px. Defaults to 7.5. */
  petalSize?: number;
  /** Favor side margins around centered hero content. Defaults to false. */
  marginBias?: boolean;
}

export interface PetalShowerOptions {
  /** Which petal palettes to mix. Defaults to ["marigold", "rose"]. */
  types?: PetalKind[];
  /** Override petal count (capped at 12 mobile / 25 desktop). */
  count?: number;
  /** Override petal count for mobile viewports (<480px, capped at 12). */
  mobileCount?: number;
  /** Override petal count for desktop viewports (>=480px, capped at 25). */
  desktopCount?: number;
  /** Duration of shower in ms. Defaults to 1500. */
  durationMs?: number;
  /** Keep canvas behind z-10 modal content. Defaults to true. */
  behindContent?: boolean;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function prefersReducedMotion(): boolean {
  if (!isBrowser() || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getDpr(): number {
  if (!isBrowser()) return 1;
  return Math.min(window.devicePixelRatio || 1, FLOWER_CONFIG.limits.maxDevicePixelRatio);
}

function getMaxPetalsForViewport(): number {
  if (!isBrowser()) return FLOWER_CONFIG.limits.mobileMaxPetals;
  return window.innerWidth < FLOWER_CONFIG.limits.mobileBreakpointPx
    ? FLOWER_CONFIG.limits.mobileMaxPetals
    : FLOWER_CONFIG.limits.desktopMaxPetals;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function resolveCanvas(
  canvasOrEl: HTMLCanvasElement | HTMLElement,
  cssWidth: number,
  cssHeight: number
): { canvas: HTMLCanvasElement; created: boolean } {
  if (typeof HTMLCanvasElement !== "undefined" && canvasOrEl instanceof HTMLCanvasElement) {
    canvasOrEl.style.pointerEvents = "none";
    canvasOrEl.setAttribute("aria-hidden", "true");
    return { canvas: canvasOrEl, created: false };
  }

  const canvas = document.createElement("canvas");
  canvas.style.pointerEvents = "none";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.display = "block";
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;
  canvasOrEl.appendChild(canvas);
  return { canvas, created: true };
}

function configureCanvasSize(
  canvas: HTMLCanvasElement,
  cssWidth: number,
  cssHeight: number
): CanvasRenderingContext2D | null {
  const dpr = getDpr();
  const targetW = Math.max(1, Math.round(cssWidth * dpr));
  const targetH = Math.max(1, Math.round(cssHeight * dpr));
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function drawSepalLeaves(ctx: CanvasRenderingContext2D, radius: number, count: number, alpha: number) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  const leafLen = radius * 0.92;
  const leafWidth = radius * 0.24;

  for (let i = 0; i < count; i++) {
    const angle = (i * Math.PI * 2) / count + Math.PI / count;
    ctx.save();
    ctx.rotate(angle);
    const grad = ctx.createLinearGradient(0, 0, 0, -leafLen);
    grad.addColorStop(0, FLOWER_CONFIG.colors.leaf.dark);
    grad.addColorStop(1, FLOWER_CONFIG.colors.leaf.light);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(leafWidth, -leafLen * 0.5, 0, -leafLen);
    ctx.quadraticCurveTo(-leafWidth, -leafLen * 0.5, 0, 0);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawLotus(ctx: CanvasRenderingContext2D, size: number, bloomProgress: number, swayAngle: number) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.44;
  const p = easeOutCubic(clamp(bloomProgress, 0, 1));
  const innerP = easeOutCubic(clamp((bloomProgress - 0.14) / 0.86, 0, 1));

  ctx.clearRect(0, 0, size, size);
  if (p <= 0.01) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(swayAngle + (1 - p) * -0.32);
  ctx.globalAlpha = 0.25 + p * 0.75;

  // Subtle green sepals behind outer lotus petals
  drawSepalLeaves(ctx, maxR * (0.45 + 0.55 * p), 4, 0.72 * p);

  // Outer ring: 8 lotus petals
  const outerCount = 8;
  const outerLen = maxR * (0.35 + 0.65 * p);
  const outerSpread = maxR * (0.2 + 0.24 * p);

  for (let i = 0; i < outerCount; i++) {
    const angle = (i * Math.PI * 2) / outerCount;
    ctx.save();
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(0, -outerLen * 0.1, 0, -outerLen);
    grad.addColorStop(0, FLOWER_CONFIG.colors.lotus.inner);
    grad.addColorStop(0.55, FLOWER_CONFIG.colors.lotus.mid);
    grad.addColorStop(1, FLOWER_CONFIG.colors.lotus.outer);

    ctx.beginPath();
    ctx.moveTo(0, -outerLen * 0.08);
    ctx.bezierCurveTo(outerSpread, -outerLen * 0.36, outerSpread * 0.82, -outerLen * 0.78, 0, -outerLen);
    ctx.bezierCurveTo(-outerSpread * 0.82, -outerLen * 0.78, -outerSpread, -outerLen * 0.36, 0, -outerLen * 0.08);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 0.7;
    ctx.strokeStyle = FLOWER_CONFIG.colors.lotus.stroke;
    ctx.stroke();
    ctx.restore();
  }

  // Inner ring: 6 cupped petals staggered
  const innerCount = 6;
  const innerLen = maxR * 0.74 * (0.3 + 0.7 * innerP);
  const innerSpread = maxR * 0.24 * (0.35 + 0.65 * innerP);

  for (let i = 0; i < innerCount; i++) {
    const angle = (i * Math.PI * 2) / innerCount + Math.PI / 6;
    ctx.save();
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(0, 0, 0, -innerLen);
    grad.addColorStop(0, FLOWER_CONFIG.colors.lotus.inner);
    grad.addColorStop(0.75, FLOWER_CONFIG.colors.lotus.mid);
    grad.addColorStop(1, "#fde6ee");

    ctx.beginPath();
    ctx.moveTo(0, -innerLen * 0.05);
    ctx.bezierCurveTo(innerSpread, -innerLen * 0.38, innerSpread * 0.7, -innerLen * 0.82, 0, -innerLen);
    ctx.bezierCurveTo(-innerSpread * 0.7, -innerLen * 0.82, -innerSpread, -innerLen * 0.38, 0, -innerLen * 0.05);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 0.6;
    ctx.strokeStyle = FLOWER_CONFIG.colors.lotus.stroke;
    ctx.stroke();
    ctx.restore();
  }

  // Temple gold receptacle + delicate stamen dots
  const centerR = Math.max(2.2, maxR * 0.18 * (0.5 + 0.5 * innerP));
  const centerGrad = ctx.createRadialGradient(0, 0, 0.5, 0, 0, centerR);
  centerGrad.addColorStop(0, FLOWER_CONFIG.colors.lotus.stamen);
  centerGrad.addColorStop(1, FLOWER_CONFIG.colors.lotus.center);

  ctx.beginPath();
  ctx.arc(0, 0, centerR, 0, Math.PI * 2);
  ctx.fillStyle = centerGrad;
  ctx.fill();

  const stamenDots = 8;
  const stamenOrbit = centerR * 1.28;
  ctx.fillStyle = FLOWER_CONFIG.colors.lotus.stamen;
  for (let i = 0; i < stamenDots; i++) {
    const a = (i * Math.PI * 2) / stamenDots;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * stamenOrbit, Math.sin(a) * stamenOrbit, Math.max(0.7, size * 0.022), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawMarigold(ctx: CanvasRenderingContext2D, size: number, bloomProgress: number, swayAngle: number) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.44;
  const p = easeOutCubic(clamp(bloomProgress, 0, 1));

  ctx.clearRect(0, 0, size, size);
  if (p <= 0.01) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(swayAngle + (1 - p) * -0.4);
  ctx.globalAlpha = 0.25 + p * 0.75;

  drawSepalLeaves(ctx, maxR * (0.4 + 0.5 * p), 5, 0.7 * p);

  const rings = [
    { count: 12, radius: maxR * (0.35 + 0.65 * p), spread: maxR * 0.24, c1: FLOWER_CONFIG.colors.marigold.deep, c2: FLOWER_CONFIG.colors.marigold.inner },
    { count: 10, radius: maxR * 0.74 * (0.3 + 0.7 * p), spread: maxR * 0.2, c1: FLOWER_CONFIG.colors.marigold.inner, c2: FLOWER_CONFIG.colors.marigold.outer },
    { count: 7, radius: maxR * 0.46 * (0.3 + 0.7 * p), spread: maxR * 0.16, c1: FLOWER_CONFIG.colors.marigold.inner, c2: "#fde047" },
  ];

  rings.forEach((ring, rIdx) => {
    for (let i = 0; i < ring.count; i++) {
      const a = (i * Math.PI * 2) / ring.count + rIdx * 0.35;
      ctx.save();
      ctx.rotate(a);

      const grad = ctx.createLinearGradient(0, 0, 0, -ring.radius);
      grad.addColorStop(0, ring.c1);
      grad.addColorStop(1, ring.c2);

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(ring.spread, -ring.radius * 0.35, ring.spread * 0.9, -ring.radius * 0.92, 0, -ring.radius);
      ctx.bezierCurveTo(-ring.spread * 0.9, -ring.radius * 0.92, -ring.spread, -ring.radius * 0.35, 0, 0);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 0.55;
      ctx.strokeStyle = FLOWER_CONFIG.colors.marigold.stroke;
      ctx.stroke();
      ctx.restore();
    }
  });

  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.8, maxR * 0.14), 0, Math.PI * 2);
  ctx.fillStyle = FLOWER_CONFIG.colors.marigold.center;
  ctx.fill();

  ctx.restore();
}

function drawHibiscus(ctx: CanvasRenderingContext2D, size: number, bloomProgress: number, swayAngle: number) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.44;
  const p = easeOutCubic(clamp(bloomProgress, 0, 1));

  ctx.clearRect(0, 0, size, size);
  if (p <= 0.01) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(swayAngle + (1 - p) * -0.3);
  ctx.globalAlpha = 0.25 + p * 0.75;

  drawSepalLeaves(ctx, maxR * (0.4 + 0.52 * p), 5, 0.75 * p);

  const petalCount = 5;
  const len = maxR * (0.36 + 0.64 * p);
  const spread = maxR * 0.44 * (0.35 + 0.65 * p);

  for (let i = 0; i < petalCount; i++) {
    const angle = (i * Math.PI * 2) / petalCount;
    ctx.save();
    ctx.rotate(angle);

    const grad = ctx.createRadialGradient(0, 0, len * 0.08, 0, -len * 0.5, len);
    grad.addColorStop(0, FLOWER_CONFIG.colors.hibiscus.inner);
    grad.addColorStop(0.42, FLOWER_CONFIG.colors.hibiscus.mid);
    grad.addColorStop(1, FLOWER_CONFIG.colors.hibiscus.outer);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(spread, -len * 0.25, spread * 1.05, -len * 0.88, 0, -len);
    ctx.bezierCurveTo(-spread * 1.05, -len * 0.88, -spread, -len * 0.25, 0, 0);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 0.65;
    ctx.strokeStyle = FLOWER_CONFIG.colors.hibiscus.stroke;
    ctx.stroke();
    ctx.restore();
  }

  // Deep crimson center + golden stamen filament
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2, maxR * 0.16), 0, Math.PI * 2);
  ctx.fillStyle = FLOWER_CONFIG.colors.hibiscus.inner;
  ctx.fill();

  const stamenLen = maxR * 0.42 * p;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(stamenLen * 0.25, -stamenLen * 0.5, stamenLen * 0.15, -stamenLen);
  ctx.lineWidth = Math.max(1, size * 0.032);
  ctx.strokeStyle = FLOWER_CONFIG.colors.gold;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(stamenLen * 0.15, -stamenLen, Math.max(1.2, size * 0.036), 0, Math.PI * 2);
  ctx.fillStyle = FLOWER_CONFIG.colors.hibiscus.stamen;
  ctx.fill();

  ctx.restore();
}

function drawFlowerFrame(
  ctx: CanvasRenderingContext2D,
  type: FlowerType,
  size: number,
  bloomProgress: number,
  swayAngle: number
) {
  if (type === "marigold") {
    drawMarigold(ctx, size, bloomProgress, swayAngle);
  } else if (type === "hibiscus") {
    drawHibiscus(ctx, size, bloomProgress, swayAngle);
  } else {
    drawLotus(ctx, size, bloomProgress, swayAngle);
  }
}

/**
 * Triggers a procedural single-bloom flower animation once scrolled into view,
 * followed by an optional ultra-gentle sway. Pauses automatically off-screen or
 * when the browser tab is hidden. Renders statically if prefers-reduced-motion.
 */
export function bloomFlower(
  canvasOrEl: HTMLCanvasElement | HTMLElement,
  type: FlowerType = "lotus",
  options: BloomFlowerOptions = {}
): () => void {
  if (!isBrowser()) return () => {};

  const size = options.size ?? FLOWER_CONFIG.bloom.defaultSize;
  const threshold = options.threshold ?? FLOWER_CONFIG.bloom.threshold;
  const rootMargin = options.rootMargin;
  const enableSway = options.sway !== false;
  const replay = options.replay === true;
  const delayMs = Math.max(0, options.delayMs ?? 0);
  const durationMs = options.durationMs ?? FLOWER_CONFIG.bloom.durationMs;
  const debounceMs = replay ? 100 : 0;

  const { canvas, created } = resolveCanvas(canvasOrEl, size, size);
  const ctx = configureCanvasSize(canvas, size, size);
  if (!ctx) {
    if (created && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    return () => {};
  }

  let rafId: number | null = null;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let delayTimer: ReturnType<typeof setTimeout> | null = null;
  let isIntersecting = false;
  let hasStartedBloom = false;
  let bloomComplete = false;
  let bloomElapsed = 0;
  let swayPhase = 0;
  let lastFrameTime: number | null = null;
  let destroyed = false;

  const clearTimers = () => {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (delayTimer !== null) {
      clearTimeout(delayTimer);
      delayTimer = null;
    }
  };

  const stopLoop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastFrameTime = null;
  };

  const clearCanvas = () => {
    const context = configureCanvasSize(canvas, size, size);
    context?.clearRect(0, 0, size, size);
  };

  const renderStaticFull = () => {
    const context = configureCanvasSize(canvas, size, size);
    if (context) {
      drawFlowerFrame(context, type, size, 1, 0);
    }
  };

  const shouldAnimate = (): boolean => {
    return (
      !destroyed &&
      !prefersReducedMotion() &&
      isIntersecting &&
      !document.hidden &&
      hasStartedBloom &&
      (!bloomComplete || enableSway)
    );
  };

  const tick = (now: number) => {
    if (!shouldAnimate()) {
      stopLoop();
      return;
    }

    const dt = lastFrameTime === null ? 16 : Math.min(now - lastFrameTime, 64);
    lastFrameTime = now;

    if (!bloomComplete) {
      bloomElapsed += dt;
      if (bloomElapsed >= durationMs) {
        bloomElapsed = durationMs;
        bloomComplete = true;
      }
    }

    if (bloomComplete && enableSway) {
      swayPhase += dt * FLOWER_CONFIG.bloom.swaySpeed;
    }

    const progress = clamp(bloomElapsed / durationMs, 0, 1);
    const swayAngle = bloomComplete && enableSway ? Math.sin(swayPhase) * FLOWER_CONFIG.bloom.swayAmplitudeRad : 0;

    const context = configureCanvasSize(canvas, size, size);
    if (context) {
      drawFlowerFrame(context, type, size, progress, swayAngle);
    }

    if (shouldAnimate()) {
      rafId = requestAnimationFrame(tick);
    } else {
      stopLoop();
    }
  };

  const ensureLoop = () => {
    if (prefersReducedMotion()) {
      clearTimers();
      stopLoop();
      renderStaticFull();
      return;
    }
    if (shouldAnimate() && rafId === null) {
      lastFrameTime = null;
      rafId = requestAnimationFrame(tick);
    } else if (!shouldAnimate()) {
      stopLoop();
    }
  };

  const resetToClosed = () => {
    if (delayTimer !== null) {
      clearTimeout(delayTimer);
      delayTimer = null;
    }
    stopLoop();
    hasStartedBloom = false;
    bloomComplete = false;
    bloomElapsed = 0;
    swayPhase = 0;
    clearCanvas();
  };

  const startBloom = () => {
    if (destroyed || prefersReducedMotion() || !isIntersecting) return;

    if (replay) {
      // Restart cleanly with no double animation loops
      stopLoop();
      if (delayTimer !== null) {
        clearTimeout(delayTimer);
        delayTimer = null;
      }
      hasStartedBloom = false;
      bloomComplete = false;
      bloomElapsed = 0;
      swayPhase = 0;
      clearCanvas();

      const begin = () => {
        delayTimer = null;
        if (destroyed || prefersReducedMotion() || !isIntersecting) return;
        hasStartedBloom = true;
        ensureLoop();
      };

      if (delayMs > 0) {
        delayTimer = setTimeout(begin, delayMs);
      } else {
        begin();
      }
      return;
    }

    if (!hasStartedBloom) {
      if (delayMs > 0) {
        if (delayTimer === null) {
          delayTimer = setTimeout(() => {
            delayTimer = null;
            if (destroyed || prefersReducedMotion() || !isIntersecting) return;
            hasStartedBloom = true;
            ensureLoop();
          }, delayMs);
        }
      } else {
        hasStartedBloom = true;
        ensureLoop();
      }
    } else {
      ensureLoop();
    }
  };

  const applyIntersection = (nextIntersecting: boolean) => {
    if (prefersReducedMotion()) {
      hasStartedBloom = true;
      bloomComplete = true;
      renderStaticFull();
      return;
    }

    if (replay) {
      if (nextIntersecting === isIntersecting) return;
      isIntersecting = nextIntersecting;
      if (nextIntersecting) {
        startBloom();
      } else {
        resetToClosed();
      }
      return;
    }

    isIntersecting = nextIntersecting;
    if (nextIntersecting) {
      startBloom();
    } else {
      ensureLoop();
    }
  };

  const motionQuery =
    typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;

  const handleMotionChange = () => {
    if (prefersReducedMotion()) {
      clearTimers();
      hasStartedBloom = true;
      bloomComplete = true;
      renderStaticFull();
      stopLoop();
    } else if (isIntersecting) {
      startBloom();
    } else if (replay) {
      resetToClosed();
    }
  };

  const handleVisibilityChange = () => {
    ensureLoop();
  };

  let observer: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== "undefined") {
    const observerInit: IntersectionObserverInit = rootMargin ? { threshold, rootMargin } : { threshold };
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const intersectingNow = entry.isIntersecting;
        if (debounceMs > 0) {
          if (debounceTimer !== null) {
            clearTimeout(debounceTimer);
          }
          debounceTimer = setTimeout(() => {
            debounceTimer = null;
            if (!destroyed) applyIntersection(intersectingNow);
          }, debounceMs);
        } else {
          applyIntersection(intersectingNow);
        }
      }
    }, observerInit);
    observer.observe(canvas);
  } else {
    isIntersecting = true;
    startBloom();
  }

  if (prefersReducedMotion()) {
    hasStartedBloom = true;
    bloomComplete = true;
    renderStaticFull();
  }

  document.addEventListener("visibilitychange", handleVisibilityChange);
  motionQuery?.addEventListener("change", handleMotionChange);

  return () => {
    destroyed = true;
    clearTimers();
    stopLoop();
    observer?.disconnect();
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    motionQuery?.removeEventListener("change", handleMotionChange);
    if (created && canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
  };
}

interface PetalParticle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  swayPhase: number;
  swayFreq: number;
  tiltPhase: number;
  tiltSpeed: number;
  alpha: number;
  kind: PetalKind;
}

function getPetalColors(kind: PetalKind): [string, string] {
  if (kind === "marigold") {
    return [FLOWER_CONFIG.colors.marigold.inner, FLOWER_CONFIG.colors.marigold.outer];
  }
  if (kind === "hibiscus") {
    return [FLOWER_CONFIG.colors.hibiscus.mid, FLOWER_CONFIG.colors.hibiscus.outer];
  }
  if (kind === "rose") {
    return [FLOWER_CONFIG.colors.rose.inner, FLOWER_CONFIG.colors.rose.outer];
  }
  return [FLOWER_CONFIG.colors.lotus.inner, FLOWER_CONFIG.colors.lotus.outer];
}

function drawSinglePetal(ctx: CanvasRenderingContext2D, p: PetalParticle, globalFade = 1) {
  const [c1, c2] = getPetalColors(p.kind);
  const scaleY = 0.45 + 0.55 * Math.abs(Math.cos(p.tiltPhase));

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.scale(1, scaleY);
  ctx.globalAlpha = p.alpha * globalFade;

  const s = p.size;
  const grad = ctx.createLinearGradient(0, -s, 0, s);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);

  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.bezierCurveTo(s * 0.78, -s * 0.45, s * 0.65, s * 0.7, 0, s);
  ctx.bezierCurveTo(-s * 0.65, s * 0.7, -s * 0.78, -s * 0.45, 0, -s);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

function pickMarginBiasedX(width: number): number {
  const roll = Math.random();
  if (width >= 900) {
    // Desktop hero: outer left edge, center gap beside photo, outer right margin
    if (roll < 0.25) return Math.random() * width * 0.14;
    if (roll < 0.6) return width * (0.48 + Math.random() * 0.16);
    if (roll < 0.88) return width * (0.86 + Math.random() * 0.14);
    return Math.random() * width;
  }
  // Mobile hero: left & right margins flanking the centered photo
  if (roll < 0.45) return Math.random() * width * 0.2;
  if (roll < 0.9) return width * (0.8 + Math.random() * 0.2);
  return Math.random() * width;
}

function createPetalParticle(
  width: number,
  height: number,
  options: {
    types: PetalKind[];
    minSpeedY: number;
    maxSpeedY: number;
    baseSize: number;
    minAlpha: number;
    maxAlpha: number;
    spawnAnywhereY?: boolean;
    marginBias?: boolean;
  }
): PetalParticle {
  const kind = options.types[Math.floor(Math.random() * options.types.length)] || "lotus";
  const x = options.marginBias ? pickMarginBiasedX(width) : Math.random() * Math.max(width, 60);
  return {
    x,
    y: options.spawnAnywhereY ? Math.random() * Math.max(height, 60) : -12 - Math.random() * 40,
    vy: options.minSpeedY + Math.random() * (options.maxSpeedY - options.minSpeedY),
    vx: (Math.random() - 0.5) * 14,
    size: options.baseSize * (0.75 + Math.random() * 0.55),
    rotation: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 1.4,
    swayPhase: Math.random() * Math.PI * 2,
    swayFreq: 0.9 + Math.random() * 1.1,
    tiltPhase: Math.random() * Math.PI * 2,
    tiltSpeed: 1.2 + Math.random() * 1.5,
    alpha: options.minAlpha + Math.random() * (options.maxAlpha - options.minAlpha),
    kind,
  };
}

/**
 * Ambient drifting petals inside a positioned container (hero or footer shloka).
 * Automatically caps petal count on mobile (<480px at <=12, desktop <=25), pauses
 * when off-screen or hidden, and disables completely on prefers-reduced-motion.
 */
export function petalDrift(container: HTMLElement, options: PetalDriftOptions = {}): () => void {
  if (!isBrowser()) return () => {};

  const types: PetalKind[] = options.types?.length ? options.types : ["marigold", "rose"];
  const speedMult = options.speedMultiplier ?? 1;
  const opacityMult = options.opacityMultiplier ?? 1;
  const minAlpha = (options.minAlpha ?? FLOWER_CONFIG.drift.minAlpha) * opacityMult;
  const maxAlpha = (options.maxAlpha ?? FLOWER_CONFIG.drift.maxAlpha) * opacityMult;
  const baseSize = options.petalSize ?? 7.5;
  const marginBias = options.marginBias ?? false;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.position = "absolute";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.pointerEvents = "none";

  // Ensure container creates a containing block if currently static
  const computedPos = window.getComputedStyle(container).position;
  let restoredPosition = false;
  if (computedPos === "static") {
    container.style.position = "relative";
    restoredPosition = true;
  }

  container.insertBefore(canvas, container.firstChild);

  let width = container.clientWidth || 320;
  let height = container.clientHeight || 160;
  let petals: PetalParticle[] = [];
  let rafId: number | null = null;
  let isIntersecting = false;
  let lastTime: number | null = null;
  let destroyed = false;

  const computeCount = () => {
    const cap = getMaxPetalsForViewport();
    const isMobile = window.innerWidth < FLOWER_CONFIG.limits.mobileBreakpointPx;
    const requested = isMobile
      ? options.mobileCount ?? options.count ?? FLOWER_CONFIG.drift.defaultMobileCount
      : options.desktopCount ?? options.count ?? FLOWER_CONFIG.drift.defaultDesktopCount;
    return Math.min(cap, requested);
  };

  const syncDimensionsAndPetals = () => {
    width = Math.max(container.clientWidth, 1);
    height = Math.max(container.clientHeight, 1);
    configureCanvasSize(canvas, width, height);

    const targetCount = computeCount();
    if (petals.length > targetCount) {
      petals = petals.slice(0, targetCount);
    }
    while (petals.length < targetCount) {
      petals.push(
        createPetalParticle(width, height, {
          types,
          minSpeedY: FLOWER_CONFIG.drift.minSpeedY * speedMult,
          maxSpeedY: FLOWER_CONFIG.drift.maxSpeedY * speedMult,
          baseSize,
          minAlpha,
          maxAlpha,
          spawnAnywhereY: true,
          marginBias,
        })
      );
    }
  };

  const stopLoop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTime = null;
  };

  const clearCanvas = () => {
    const ctx = configureCanvasSize(canvas, width, height);
    ctx?.clearRect(0, 0, width, height);
  };

  const shouldAnimate = () => !destroyed && !prefersReducedMotion() && isIntersecting && !document.hidden;

  const tick = (now: number) => {
    if (!shouldAnimate()) {
      stopLoop();
      return;
    }

    const dtSec = lastTime === null ? 0.016 : Math.min((now - lastTime) / 1000, 0.064);
    lastTime = now;

    const ctx = configureCanvasSize(canvas, width, height);
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    for (const p of petals) {
      p.y += p.vy * dtSec;
      p.swayPhase += p.swayFreq * dtSec;
      p.x += (p.vx + Math.sin(p.swayPhase) * FLOWER_CONFIG.drift.swayRangePx) * dtSec;
      p.rotation += p.rotSpeed * dtSec;
      p.tiltPhase += p.tiltSpeed * dtSec;

      if (p.y > height + 16) {
        p.y = -12;
        p.x = marginBias ? pickMarginBiasedX(width) : Math.random() * width;
      }
      if (p.x < -16) p.x = width + 12;
      if (p.x > width + 16) p.x = -12;

      drawSinglePetal(ctx, p);
    }

    if (shouldAnimate()) {
      rafId = requestAnimationFrame(tick);
    } else {
      stopLoop();
    }
  };

  const ensureLoop = () => {
    if (prefersReducedMotion()) {
      stopLoop();
      clearCanvas();
      return;
    }
    if (shouldAnimate() && rafId === null) {
      syncDimensionsAndPetals();
      lastTime = null;
      rafId = requestAnimationFrame(tick);
    } else if (!shouldAnimate()) {
      stopLoop();
    }
  };

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(() => {
      syncDimensionsAndPetals();
    });
    resizeObserver.observe(container);
  }

  let io: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== "undefined") {
    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isIntersecting = entry.isIntersecting;
          ensureLoop();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(container);
  } else {
    isIntersecting = true;
  }

  const motionQuery =
    typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const handleMotionChange = () => ensureLoop();
  const handleVisibilityChange = () => ensureLoop();

  document.addEventListener("visibilitychange", handleVisibilityChange);
  motionQuery?.addEventListener("change", handleMotionChange);
  syncDimensionsAndPetals();
  ensureLoop();

  return () => {
    destroyed = true;
    stopLoop();
    io?.disconnect();
    resizeObserver?.disconnect();
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    motionQuery?.removeEventListener("change", handleMotionChange);
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    if (restoredPosition) container.style.position = "";
  };
}

/**
 * Short (~1.5s) celebratory petal shower overlaid cleanly when a modal opens.
 * Fades out smoothly and cleans itself up. Skips cleanly if prefers-reduced-motion.
 */
export function petalShower(container: HTMLElement, options: PetalShowerOptions = {}): () => void {
  if (!isBrowser() || prefersReducedMotion()) return () => {};

  const durationMs = options.durationMs ?? FLOWER_CONFIG.shower.durationMs;
  const types: PetalKind[] = options.types?.length ? options.types : ["marigold", "rose"];
  const behindContent = options.behindContent !== false;

  const cap = getMaxPetalsForViewport();
  const isMobile = window.innerWidth < FLOWER_CONFIG.limits.mobileBreakpointPx;
  const defaultCount = isMobile
    ? options.mobileCount ?? options.count ?? FLOWER_CONFIG.shower.defaultMobileCount
    : options.desktopCount ?? options.count ?? FLOWER_CONFIG.shower.defaultDesktopCount;
  const count = Math.min(cap, defaultCount);

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.position = "absolute";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = behindContent ? "0" : "20";

  const computedPos = window.getComputedStyle(container).position;
  let restoredPosition = false;
  if (computedPos === "static") {
    container.style.position = "relative";
    restoredPosition = true;
  }

  if (behindContent && container.firstChild) {
    container.insertBefore(canvas, container.firstChild);
  } else {
    container.appendChild(canvas);
  }

  const width = Math.max(container.clientWidth, 240);
  const height = Math.max(container.clientHeight, 200);
  configureCanvasSize(canvas, width, height);

  const petals: PetalParticle[] = Array.from({ length: count }, (_, idx) => {
    const p = createPetalParticle(width, height, {
      types,
      minSpeedY: FLOWER_CONFIG.shower.minSpeedY,
      maxSpeedY: FLOWER_CONFIG.shower.maxSpeedY,
      baseSize: 7.5,
      minAlpha: FLOWER_CONFIG.shower.minAlpha,
      maxAlpha: FLOWER_CONFIG.shower.maxAlpha,
      spawnAnywhereY: false,
    });
    // Start near top edge so petals immediately cascade cleanly behind modal content
    p.y = 8 - (idx % 4) * 14 - Math.random() * 14;
    return p;
  });

  let rafId: number | null = null;
  let elapsed = 0;
  let lastTime: number | null = null;
  let destroyed = false;

  const cleanup = () => {
    destroyed = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    document.removeEventListener("visibilitychange", handleVisibility);
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    if (restoredPosition) container.style.position = "";
  };

  const handleVisibility = () => {
    if (document.hidden && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
      lastTime = null;
    } else if (!document.hidden && !destroyed && rafId === null && elapsed < durationMs) {
      lastTime = null;
      rafId = requestAnimationFrame(tick);
    }
  };

  const tick = (now: number) => {
    if (destroyed || document.hidden || prefersReducedMotion()) return;

    const dtMs = lastTime === null ? 16 : Math.min(now - lastTime, 64);
    lastTime = now;
    elapsed += dtMs;

    if (elapsed >= durationMs) {
      cleanup();
      return;
    }

    const dtSec = dtMs / 1000;
    const progress = elapsed / durationMs;
    const fadeOut = progress > 0.65 ? 1 - (progress - 0.65) / 0.35 : 1;

    const ctx = configureCanvasSize(canvas, width, height);
    if (!ctx) {
      cleanup();
      return;
    }

    ctx.clearRect(0, 0, width, height);
    for (const p of petals) {
      p.y += p.vy * dtSec;
      p.swayPhase += p.swayFreq * dtSec;
      p.x += (p.vx + Math.sin(p.swayPhase) * 18) * dtSec;
      p.rotation += p.rotSpeed * dtSec;
      p.tiltPhase += p.tiltSpeed * dtSec;
      drawSinglePetal(ctx, p, fadeOut);
    }

    rafId = requestAnimationFrame(tick);
  };

  document.addEventListener("visibilitychange", handleVisibility);
  rafId = requestAnimationFrame(tick);

  return cleanup;
}
