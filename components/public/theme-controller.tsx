"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Full-page reading routes follow the reading theme (IV-LP-012 §12.1).
// The landing page keeps its dark hero, Four Minds and diagram; only its
// reading panels opt into the theme via .iv-reading-surface.
const READING_PAGE = [/^\/docs(?:\/|$)/, /^\/research(?:\/|$)/, /^\/impressum$/, /^\/privacy$/];

export function ThemeController() {
  const path = usePathname();
  useEffect(() => {
    const reading = READING_PAGE.some((pattern) => pattern.test(path));
    document.documentElement.dataset.readingPage = reading ? "true" : "false";
  }, [path]);
  return null;
}