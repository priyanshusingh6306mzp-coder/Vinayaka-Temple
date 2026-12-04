"use client";

import React, { useEffect, useRef, useCallback } from "react";
import { X } from "lucide-react";
import { petalShower as triggerPetalShower } from "@/lib/flowers";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  titleId?: string;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  maxWidthClass?: string;
  variant?: "centered" | "bottom-sheet";
  triggerRef?: React.RefObject<HTMLElement | null>;
  showCloseButton?: boolean;
  petalShower?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  titleId = "modal-dialog-title",
  title,
  subtitle,
  children,
  maxWidthClass = "max-w-sm",
  variant = "centered",
  triggerRef,
  showCloseButton = true,
  petalShower = false,
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);
  const triggerRefLatest = useRef(triggerRef);
  triggerRefLatest.current = triggerRef;

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  // Focus trap, Escape key handling, Body scroll locking, Focus restoration
  useEffect(() => {
    if (!isOpen) return;

    // Save previous active element for focus restoration
    previousActiveElementRef.current = (triggerRefLatest.current?.current || document.activeElement) as HTMLElement | null;

    // Lock body scroll
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Focus close button or first focusable element
    const focusTimer = setTimeout(() => {
      if (closeButtonRef.current) {
        closeButtonRef.current.focus();
      } else if (modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length > 0) {
          focusables[0].focus();
        } else {
          modalRef.current.focus();
        }
      }
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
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

      // Restore focus to trigger
      if (previousActiveElementRef.current && typeof previousActiveElementRef.current.focus === "function") {
        previousActiveElementRef.current.focus();
      }
    };
  }, [isOpen, handleClose]);

  // Short celebratory petal shower behind modal content when enabled
  useEffect(() => {
    if (!isOpen || !petalShower || !modalRef.current) return;

    return triggerPetalShower(modalRef.current, {
      types: ["marigold", "rose"],
      durationMs: 1500,
      mobileCount: 12,
      desktopCount: 24,
      behindContent: true,
    });
  }, [isOpen, petalShower]);

  if (!isOpen) return null;

  const isBottomSheet = variant === "bottom-sheet";

  return (
    <div
      role="presentation"
      className={`fixed inset-0 z-50 flex justify-center bg-black/50 backdrop-blur-xs transition-opacity duration-200 ${
        isBottomSheet
          ? "items-end sm:items-center p-0 sm:p-4"
          : "items-center p-4"
      }`}
      onClick={handleClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${maxWidthClass} bg-[#FAF7F2] border border-stone-200/80 shadow-2xl overflow-hidden flex flex-col transition-all duration-200 motion-reduce:animate-none motion-reduce:transition-none ${
          isBottomSheet
            ? "rounded-t-2xl sm:rounded-xl max-h-[85vh] sm:max-h-[90vh] animate-in fade-in-0 slide-in-from-bottom-6 sm:slide-in-from-bottom-2"
            : "rounded-xl max-h-[90vh] mx-4 animate-in fade-in-0 zoom-in-95"
        }`}
      >
        {/* Render structured header if title exists */}
        {title ? (
          <div className="relative z-10 p-5 pb-3 sm:p-6 sm:pb-4 flex items-start justify-between gap-3 border-b border-stone-200/60 bg-white/80">
            <div className="min-w-0">
              <h3
                id={titleId}
                className="font-serif text-xl sm:text-2xl font-bold text-[#8C2323] leading-tight"
              >
                {title}
              </h3>
              {subtitle && (
                <p className="text-xs sm:text-sm text-temple-warmGrey mt-1 font-sans">
                  {subtitle}
                </p>
              )}
            </div>
            {showCloseButton && (
              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleClose}
                aria-label="Close dialog"
                className="p-2 -mr-2 -mt-2 rounded-lg text-temple-warmGrey hover:text-temple-charcoal hover:bg-stone-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C2323]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>
        ) : (
          /* Render standalone top-right close button if no title bar */
          showCloseButton && (
            <div className="absolute top-3 right-3 z-10">
              <button
                ref={closeButtonRef}
                type="button"
                onClick={handleClose}
                aria-label="Close dialog"
                className="p-2 rounded-lg text-temple-warmGrey hover:text-temple-charcoal hover:bg-stone-200/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C2323]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          )
        )}

        {/* Modal Body */}
        {children}
      </div>
    </div>
  );
}
