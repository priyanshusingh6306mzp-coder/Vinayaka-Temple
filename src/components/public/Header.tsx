"use client";

import { useState } from "react";
import Link from "next/link";
import { Phone, Menu, X } from "lucide-react";
import { SITE_CONFIG } from "@/content/site";
import { templeDisplayPhone, templeTelHref } from "@/lib/phone";
import { Button } from "@/components/ui/button";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: "About", href: "/#about" },
    { label: "Darshan Timings", href: "/#timings" },
    { label: "Schedule", href: "/schedule" },
    { label: "Location & Directions", href: "/#location" },
    { label: "Gallery", href: "/gallery" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#16130F]/10 bg-temple-ivory/95 backdrop-blur-md transition-all">
      <div className="max-w-6xl mx-auto px-4 h-16 sm:h-20 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <Link
          href="/"
          className="flex items-center gap-2 sm:gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 rounded-md shrink-0"
        >
          <span
            className="text-2xl sm:text-3xl text-temple-goldText font-serif select-none transition-transform group-hover:scale-105 shrink-0 leading-none"
            aria-hidden="true"
          >
            ॐ
          </span>
          <div className="shrink-0">
            <span className="font-serif text-base sm:text-lg xl:text-xl font-bold tracking-wide text-temple-charcoal leading-tight block whitespace-nowrap">
              {SITE_CONFIG.name}
            </span>
            <span className="text-[11px] sm:text-xs text-temple-goldText font-devanagari font-semibold block leading-tight mt-0.5 whitespace-nowrap">
              {SITE_CONFIG.nameHindi}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-2.5 xl:gap-5 shrink-0" aria-label="Main Navigation">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="temple-link-hover text-xs xl:text-sm font-medium text-temple-charcoal hover:text-temple-kumkum transition-colors py-2 px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 rounded whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Action Buttons */}
        {templeTelHref && templeDisplayPhone && (
          <div className="hidden sm:flex items-center gap-2 xl:gap-3 shrink-0">
            <a
              href={templeTelHref}
              className="inline-flex items-center gap-1.5 xl:gap-2 text-xs xl:text-sm font-semibold text-temple-charcoal hover:text-temple-kumkum transition-colors h-11 px-2.5 xl:px-3 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 active:scale-[0.985] whitespace-nowrap"
              aria-label={`Call temple at ${templeDisplayPhone}`}
            >
              <Phone className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-temple-kumkum shrink-0" />
              <span>{templeDisplayPhone}</span>
            </a>
          </div>
        )}

        {/* Mobile / Tablet Hamburger Toggle */}
        <div className="flex lg:hidden items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="text-temple-charcoal"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-[#16130F]/10 bg-temple-ivory px-4 py-4 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-medium text-temple-charcoal hover:text-temple-kumkum py-2.5 px-3 rounded-lg hover:bg-stone-100 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {templeTelHref && templeDisplayPhone && (
            <div className="pt-2 border-t border-[#16130F]/10 space-y-2">
              <a
                href={templeTelHref}
                className="flex items-center gap-3 w-full h-12 px-3 rounded-lg bg-stone-100 font-medium text-sm text-temple-charcoal"
              >
                <Phone className="w-4 h-4 text-temple-kumkum" />
                <span>Call: {templeDisplayPhone}</span>
              </a>
            </div>
          )}
        </div>
      )}
    </header>
  );
}