"use client";

import React from "react";
import { StickyBanner } from "@/components/ui/sticky-banner";
import { ResizableNavbar } from "@/components/ui/resizable-navbar";

export function NavbarSection() {
  return (
    <>
      <StickyBanner />
      <ResizableNavbar />
    </>
  );
}
