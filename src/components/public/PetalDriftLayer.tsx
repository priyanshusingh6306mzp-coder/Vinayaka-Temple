"use client";

import React, { useEffect, useRef } from "react";
import { petalDrift, PetalKind } from "@/lib/flowers";

interface PetalDriftLayerProps {
  types?: PetalKind[];
  mobileCount?: number;
  desktopCount?: number;
  speedMultiplier?: number;
  minAlpha?: number;
  maxAlpha?: number;
  opacityMultiplier?: number;
  petalSize?: number;
  marginBias?: boolean;
  className?: string;
}

export function PetalDriftLayer({
  types = ["marigold", "rose"],
  mobileCount,
  desktopCount,
  speedMultiplier,
  minAlpha,
  maxAlpha,
  opacityMultiplier,
  petalSize,
  marginBias,
  className = "",
}: PetalDriftLayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const typesKey = types.join(",");

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const resolvedTypes = typesKey.split(",").filter(Boolean) as PetalKind[];
    return petalDrift(el, {
      types: resolvedTypes,
      mobileCount,
      desktopCount,
      speedMultiplier,
      minAlpha,
      maxAlpha,
      opacityMultiplier,
      petalSize,
      marginBias,
    });
  }, [typesKey, mobileCount, desktopCount, speedMultiplier, minAlpha, maxAlpha, opacityMultiplier, petalSize, marginBias]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    />
  );
}
