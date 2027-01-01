"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/ui/brand-logo";
import { useAuth } from "@/components/context/auth-context";
import {
  Search,
  ShieldCheck,
  Layers,
  Terminal,
  Briefcase,
  CreditCard,
  User,
} from "lucide-react";

const NAV_ITEMS = [
  { name: "Denials", short: "Denials", href: "/#hero", id: "hero", icon: ShieldCheck },
  { name: "6 Gates", short: "Gates", href: "/#gates", id: "gates", icon: Layers },
  { name: "Sandbox", short: "Sandbox", href: "/#sandbox", id: "sandbox", icon: Terminal },
  { name: "Offers", short: "Offers", href: "/#offers", id: "offers", icon: Briefcase },
  { name: "Pricing", short: "Pricing", href: "/#pricing", id: "pricing", icon: CreditCard },
  { name: "Founder", short: "Founder", href: "/#proof", id: "proof", icon: User },
] as const;

/**
 * Menu Is the Moment — Shorter Centered Floating Liquid Glass Pill Nav
 * - Removed gate dots per request
 * - Keeps Denials / 6 Gates / Sandbox / Offers / Pricing / Founder + ⌘K search + Sign In
 * - Mobile: Compact top glass pill + iPhone-style floating bottom glass tab bar
 */
export function ResizableNavbar() {
  const { user, openAuthModal } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>("hero");

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const next = window.scrollY > 36;
        setScrolled((prev) => (prev === next ? prev : next));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const best = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (best?.target?.id) setActiveId(best.target.id);
      },
      { threshold: [0.15, 0.35, 0.6], rootMargin: "-20% 0px -35% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    id: string
  ) => {
    if (!href.startsWith("/#") || window.location.pathname !== "/") return;
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
      setActiveId(id);
    }
  };

  return (
    <>
      {/* Desktop Top Centered Floating Liquid Glass Pill Nav (Compact, No Gate Dots) */}
      <header className="sticky top-0 z-40 w-full pointer-events-none pt-2.5 px-4">
        <div
          className={cn(
            "pointer-events-auto lg-glass-nav mx-auto flex items-center justify-between gap-2 transition-all duration-300 ease-[cubic-bezier(0.22,1.2,0.36,1)]",
            scrolled
              ? "lg-glass-nav-scrolled max-w-[790px] px-2.5 py-1"
              : "max-w-[830px] px-3 py-1.5"
          )}
        >
          {/* Left: Chrome Liquid-Metal Shield Logo */}
          <Link
            href="/"
            className="flex items-center gap-1.5 shrink-0 group min-w-0"
            aria-label="Denial Control Room Home"
          >
            <BrandLogo size={scrolled ? 24 : 26} />
          </Link>

          {/* Center: Exact Monospace Nav Items */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-0.5 font-mono text-[11.5px] tracking-[0.03em]"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href, item.id)}
                  className={cn(
                    "px-2.5 py-1.5 rounded-full transition-all duration-200 whitespace-nowrap",
                    isActive
                      ? "bg-white/[0.14] text-[#F2FAF8] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                      : "text-[#B9D2DC] hover:text-[#F2FAF8] hover:bg-white/[0.08]"
                  )}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Right: ⌘K Command Search Pill + Sign In (Gate Dots Removed) */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Command Search Pill with ⌘K */}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("dcr:open-cmdk"))}
              aria-label="Open command search"
              className="lg-btn-pill h-8 px-2.5 flex items-center gap-1.5 font-mono text-[11px] text-[#B9D2DC] hover:text-[#F2FAF8] cursor-pointer whitespace-nowrap"
            >
              <Search className="w-3.5 h-3.5 text-[#14C8B4] shrink-0" />
              <span className="tracking-[0.06em]">⌘K</span>
            </button>

            {/* Exact item #7: Sign In */}
            {user ? (
              <Link
                href="/account"
                className="lg-btn-teal h-8 px-3 flex items-center font-mono text-[11px] font-semibold whitespace-nowrap"
              >
                Account
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal("signin")}
                className="lg-btn-pill h-8 px-3 flex items-center font-mono text-[11px] font-medium whitespace-nowrap cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile iPhone-Style Floating Bottom Liquid Glass Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-3 inset-x-3 z-40 rounded-full px-1.5 py-1.5 flex items-center justify-around gap-0.5 max-w-[440px] mx-auto bg-[#06121F]/80 backdrop-blur-2xl saturate-150 border border-white/[0.24] shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_16px_40px_-10px_rgba(2,8,18,0.88)]"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href, item.id)}
              className={cn(
                "flex-1 min-w-0 py-1.5 px-1 rounded-full flex flex-col items-center justify-center gap-0.5 transition-all duration-200",
                isActive
                  ? "bg-white/[0.16] text-[#14C8B4] shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                  : "text-[#B9D2DC]"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="font-mono text-[9.5px] leading-none truncate">
                {item.short}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
