"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { Code, Linkedin, Instagram, Github } from "lucide-react";
import { Modal } from "@/components/Modal";
import { DEVELOPER_INFO } from "@/lib/developer";

export function AboutDeveloperTrigger() {
  const [isOpen, setIsOpen] = useState(false);
  const [imageError, setImageError] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const activeLinks = DEVELOPER_INFO.links.filter((link) => Boolean(link.href && link.href.trim()));

  const getLinkIcon = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes("linkedin")) return Linkedin;
    if (l.includes("instagram")) return Instagram;
    return Github;
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1.5 text-xs text-temple-warmGrey hover:text-temple-charcoal transition-colors cursor-pointer min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C2323] focus-visible:ring-offset-1 rounded-xs"
      >
        <Code className="w-3.5 h-3.5" aria-hidden="true" />
        <span>About Developer</span>
      </button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        titleId="developer-dialog-name"
        variant="centered"
        maxWidthClass="max-w-sm"
        triggerRef={triggerRef}
      >
        <div className="p-6 pt-7 overflow-y-auto max-h-[85vh] flex flex-col items-center text-center space-y-3.5 font-sans">
          {/* Circular Avatar / Initials fallback */}
          <div className="relative shrink-0">
            {imageError ? (
              <div
                className="w-20 h-20 rounded-full border-2 border-[#8C2323]/20 bg-[#FAF7F2] flex items-center justify-center font-serif text-2xl font-bold text-[#8C2323] shadow-xs"
                aria-label={DEVELOPER_INFO.name}
              >
                {DEVELOPER_INFO.initials}
              </div>
            ) : (
              <Image
                src={DEVELOPER_INFO.imageSrc}
                alt={DEVELOPER_INFO.name}
                width={80}
                height={80}
                onError={() => setImageError(true)}
                className="w-20 h-20 rounded-full object-cover border-2 border-[#8C2323]/20 shadow-xs"
              />
            )}
          </div>

          {/* Developer Name & Role */}
          <div className="space-y-1">
            <h3
              id="developer-dialog-name"
              className="font-serif text-xl sm:text-2xl font-bold text-[#8C2323] leading-tight"
            >
              {DEVELOPER_INFO.name}
            </h3>
            <p className="text-xs sm:text-sm text-temple-warmGrey font-medium leading-relaxed max-w-xs">
              {DEVELOPER_INFO.role}
            </p>
          </div>

          {/* Bio */}
          <p className="text-xs sm:text-sm text-temple-charcoal leading-relaxed font-sans px-1">
            {DEVELOPER_INFO.bio}
          </p>

          {/* Social Links */}
          {activeLinks.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {activeLinks.map((link) => {
                const Icon = getLinkIcon(link.label);
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${link.label} profile (opens in a new tab)`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stone-200 bg-white hover:bg-stone-50 hover:border-[#8C2323]/30 text-xs font-medium text-temple-charcoal transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C2323]"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#8C2323]" aria-hidden="true" />
                    <span>{link.label}</span>
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
