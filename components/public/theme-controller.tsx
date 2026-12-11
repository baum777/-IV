"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const READING_PAGE = [/^\/docs(?:\/|$)/, /^\/research(?:\/|$)/, /^\/impressum$/, /^\/privacy$/];

export function ThemeController() {
  const path = usePathname();
  useEffect(() => {
    const reading = READING_PAGE.some((pattern) => pattern.test(path));
    document.documentElement.dataset.readingPage = reading ? "true" : "false";
  }, [path]);
  return null;
}
