"use client";

import React from "react";
import { ResizableNavbar } from "@/components/ui/resizable-navbar";
import { ThemeTogglePill } from "@/components/ui/theme-toggle-pill";

export function NavbarSection() {
  return (
    <>
      {/* Clean Top-Right Corner Utility Dock: Light/Dark Theme Switcher Only */}
      <div className="pavon-corner-dock fixed z-50 pointer-events-auto">
        <div className="scale-[0.82] origin-right flex items-center">
          <ThemeTogglePill variant="compact" thumbLayoutId="iosThemeThumbDesktopCorner" />
        </div>
      </div>

      <ResizableNavbar />
    </>
  );
}
