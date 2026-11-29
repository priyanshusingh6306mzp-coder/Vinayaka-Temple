"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ChevronRight, X } from "lucide-react";

export interface DetailContent {
  id: "architecture" | "idol";
  cardLabel: string;
  cardValue: string;
  title: string;
  subtitle: string;
  points: React.ReactNode[];
}

export const ARCHITECTURE_DETAILS: Record<"architecture" | "idol", DetailContent> = {
  architecture: {
    id: "architecture",
    cardLabel: "ARCHITECTURAL STYLE",
    cardValue: "South Indian Chola Architecture",
    title: "South Indian Chola Architecture",
    subtitle: "Traditional Dravidian Temple Design",
    points: [
      <>
        Inspired by classical Chola-era Dravidian architecture, known for balanced proportions, a serene sanctum (<em>Garbhagriha</em>), and intricate traditional motifs.
      </>,
      <>
        Designed to create a quiet, meditative environment away from everyday campus bustle.
      </>,
      <>
        Brings the heritage of South Indian temple craftsmanship to the JSS University campus in Noida.
      </>,
    ],
  },
  idol: {
    id: "idol",
    cardLabel: "MAIN IDOL",
    cardValue: "Black Stone Ganesha Idol",
    title: "Black Stone Ganesha Idol",
    subtitle: "Traditional Krishna Shila Carving",
    points: [
      <>
        Hand-carved from dense black stone (<em>Krishna Shila</em>), traditionally favored in South Indian temples for its fine detail and longevity.
      </>,
      <>
        Well suited to daily <em>abhishekam</em> and traditional rituals.
      </>,
      <>
        Revered as <em>Vighnaharta</em> (remover of obstacles), offering a calm focal point for daily prayer and meditation.
      </>,
    ],
  },
};

export function ArchitectureDetailCards() {
  const [activeItem, setActiveItem] = useState<DetailContent | null>(null);
  const cardTriggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const modalRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const openModal = (item: DetailContent) => {
    setActiveItem(item);
  };

  const closeModal = useCallback(() => {
    const closedId = activeItem?.id;
    setActiveItem(null);
    if (closedId && cardTriggerRefs.current[closedId]) {
      cardTriggerRefs.current[closedId]?.focus();
    }
  }, [activeItem]);

  // Focus trapping & escape key handling & scroll locking
  useEffect(() => {
    if (!activeItem) return;

    // Lock body scroll
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Focus close button or modal container on open
    const focusTimer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }

      if (e.key === "Tab" && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeItem, closeModal]);

  return (
    <>
      {/* 2 Interactive Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {(["architecture", "idol"] as const).map((key) => {
          const item = ARCHITECTURE_DETAILS[key];
          return (
            <button
              key={item.id}
              ref={(el) => {
                cardTriggerRefs.current[item.id] = el;
              }}
              type="button"
              aria-haspopup="dialog"
              onClick={() => openModal(item)}
              className="group p-4 rounded-lg bg-white border border-stone-200 shadow-xs flex items-center justify-between text-left cursor-pointer min-h-[48px] transition-all duration-200 hover:border-[#8C2323]/30 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C2323] focus-visible:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
            >
              <div className="min-w-0 pr-2">
                <span className="text-xs uppercase font-bold text-temple-goldText block mb-1 tracking-wider">
                  {item.cardLabel}
                </span>
                <span className="text-sm font-medium text-temple-charcoal block leading-snug">
                  {item.cardValue}
                </span>
              </div>
              <ChevronRight
                className="w-4 h-4 text-[#8C2323]/70 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none"
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      {/* Detail Modal / Bottom Sheet */}
      {activeItem && (
        <div
          role="presentation"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs transition-opacity duration-200"
          onClick={closeModal}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-[#FAF7F2] rounded-t-2xl sm:rounded-xl border border-stone-200/80 shadow-2xl overflow-hidden max-h-[85vh] sm:max-h-[90vh] flex flex-col transition-all duration-200 animate-in fade-in-0 slide-in-from-bottom-6 sm:slide-in-from-bottom-2 motion-reduce:animate-none"
          >
            {/* Header */}
            <div className="p-5 pb-3 sm:p-6 sm:pb-4 flex items-start justify-between gap-3 border-b border-stone-200/60 bg-white/80">
              <div className="min-w-0">
                <h3
                  id="detail-modal-title"
                  className="font-serif text-xl sm:text-2xl font-bold text-[#8C2323] leading-tight"
                >
                  {activeItem.title}
                </h3>
                <p className="text-xs sm:text-sm text-temple-warmGrey mt-1 font-sans">
                  {activeItem.subtitle}
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeModal}
                aria-label="Close dialog"
                className="p-2 -mr-2 -mt-2 rounded-lg text-temple-warmGrey hover:text-temple-charcoal hover:bg-stone-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C2323]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 font-sans text-temple-charcoal text-sm leading-relaxed pb-safe">
              <ul className="space-y-3.5">
                {activeItem.points.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[#8C2323] shrink-0 mt-2"
                      aria-hidden="true"
                    />
                    <span className="flex-1">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
