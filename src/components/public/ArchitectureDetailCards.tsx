"use client";

import React, { useState, useRef, useCallback } from "react";
import { ChevronRight } from "lucide-react";
import { Modal } from "@/components/Modal";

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

  const openModal = (item: DetailContent) => {
    setActiveItem(item);
  };

  const closeModal = useCallback(() => {
    setActiveItem(null);
  }, []);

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
      <Modal
        isOpen={!!activeItem}
        onClose={closeModal}
        titleId="detail-modal-title"
        title={activeItem?.title}
        subtitle={activeItem?.subtitle}
        variant="bottom-sheet"
        maxWidthClass="sm:max-w-md"
        triggerRef={activeItem ? { current: cardTriggerRefs.current[activeItem.id] } : undefined}
        petalShower
      >
        {activeItem && (
          <div className="relative z-10 p-5 sm:p-6 overflow-y-auto space-y-4 font-sans text-temple-charcoal text-sm leading-relaxed pb-safe">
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
        )}
      </Modal>
    </>
  );
}
