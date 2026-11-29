"use client";

import React, { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { getDarshanStatus, DarshanStatus } from "@/lib/darshan-status";
import {
  FormattedDarshanTimings,
  formatDarshanTimings,
  DEFAULT_DARSHAN_TIMINGS,
} from "@/lib/darshan-timings";

interface LiveDarshanTimingsCardProps {
  timings?: FormattedDarshanTimings;
}

export function LiveDarshanTimingsCard({ timings }: LiveDarshanTimingsCardProps) {
  const effectiveTimings = timings || formatDarshanTimings(DEFAULT_DARSHAN_TIMINGS);
  const [status, setStatus] = useState<DarshanStatus | null>(null);

  useEffect(() => {
    // Initial client evaluation
    setStatus(getDarshanStatus(new Date(), effectiveTimings));

    // Refresh every 60 seconds
    const interval = setInterval(() => {
      setStatus(getDarshanStatus(new Date(), effectiveTimings));
    }, 60000);

    return () => clearInterval(interval);
  }, [effectiveTimings]);

  // Determine active session
  const isMorningActive =
    status?.state === "open_morning" ||
    status?.state === "closed_morning" ||
    status?.state === "closed_night";

  const isEveningActive =
    status?.state === "open_evening" ||
    status?.state === "between_sessions";

  const morningFormatted = effectiveTimings.morning.formatted;
  const eveningFormatted = effectiveTimings.evening.formatted;

  // Build inline status pill text: e.g. "Open Now" or "Closed · Opens 5:30 PM"
  let inlineStatusText = "Closed";
  if (status) {
    if (status.isOpen) {
      inlineStatusText = "Open Now";
    } else {
      // Shorten label like "Opens at 5:30 PM" -> "Opens 5:30 PM"
      const cleanTime = status.label.replace(/^Opens at\s+/i, "Opens ").replace(/^Opens tomorrow at\s+/i, "Opens Tomorrow ");
      inlineStatusText = `Closed · ${cleanTime}`;
    }
  }

  return (
    <div className="p-4 sm:p-5 rounded-xl border border-stone-200 bg-white shadow-xs flex flex-col justify-between transition-all hover:shadow-md">
      {/* Header Row: Title + Inline Status Pill */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-stone-100 flex items-center justify-center text-temple-kumkum shrink-0">
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
          </div>
          <h3 className="font-serif text-lg sm:text-xl font-bold text-temple-charcoal">
            Daily Darshan Timings
          </h3>
        </div>

        {/* Inline Status Pill */}
        {status && (
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 ${
              status.isOpen
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-stone-100 text-stone-700 border-stone-200"
            }`}
          >
            {status.isOpen ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 motion-reduce:hidden" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
                </span>
                <span className="whitespace-nowrap">Open Now</span>
              </>
            ) : (
              <span className="whitespace-nowrap">{inlineStatusText}</span>
            )}
          </div>
        )}
      </div>

      {/* Morning & Evening Timings Grid (2-column compact on all viewports) */}
      <div className="grid grid-cols-2 gap-2.5 pt-3">
        {/* Morning Column */}
        <div
          className={`p-2.5 rounded-lg border transition-all ${
            isMorningActive
              ? "border-[#8C2323]/40 bg-amber-50/50 shadow-xs"
              : "border-stone-200 bg-stone-50/60"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-temple-charcoal">Morning</span>
            {isMorningActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-temple-goldText inline-block" />
            )}
          </div>
          <p className="font-serif font-bold text-sm sm:text-base text-temple-kumkum mt-1 whitespace-nowrap">
            {morningFormatted}
          </p>
        </div>

        {/* Evening Column */}
        <div
          className={`p-2.5 rounded-lg border transition-all ${
            isEveningActive
              ? "border-[#8C2323]/40 bg-amber-50/50 shadow-xs"
              : "border-stone-200 bg-stone-50/60"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-temple-charcoal">Evening</span>
            {isEveningActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-temple-goldText inline-block" />
            )}
          </div>
          <p className="font-serif font-bold text-sm sm:text-base text-temple-kumkum mt-1 whitespace-nowrap">
            {eveningFormatted}
          </p>
        </div>
      </div>
    </div>
  );
}
