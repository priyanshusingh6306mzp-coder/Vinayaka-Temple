"use client";

import React, { useEffect, useRef } from "react";
import { bloomFlower, FlowerType } from "@/lib/flowers";

interface BloomFlowerProps {
  type?: FlowerType;
  size?: number;
  threshold?: number;
  rootMargin?: string;
  sway?: boolean;
  replay?: boolean;
  delayMs?: number;
  durationMs?: number;
  className?: string;
}

export function BloomFlower({
  type = "lotus",
  size = 44,
  threshold = 0.4,
  rootMargin,
  sway = true,
  replay = false,
  delayMs = 0,
  durationMs,
  className = "",
}: BloomFlowerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    return bloomFlower(canvas, type, {
      size,
      threshold,
      rootMargin,
      sway,
      replay,
      delayMs,
      durationMs,
    });
  }, [type, size, threshold, rootMargin, sway, replay, delayMs, durationMs]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ width: `${size}px`, height: `${size}px` }}
      className={`block shrink-0 pointer-events-none select-none ${className}`}
    />
  );
}
