"use client";

import { useEffect } from "react";

/** Makes every [data-tilt] element lean towards the pointer. Placed once in the layout. */
export function Tilt() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let current: HTMLElement | null = null;
    const reset = () => {
      current?.style.removeProperty("--tilt-x");
      current?.style.removeProperty("--tilt-y");
      current = null;
    };
    const move = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>("[data-tilt]");
      if (el !== current) reset();
      if (!el) return;
      current = el;
      const box = el.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (e.clientX - box.left) / box.width));
      const y = Math.max(0, Math.min(1, (e.clientY - box.top) / box.height));
      el.style.setProperty("--tilt-x", (x - 0.5).toFixed(3));
      el.style.setProperty("--tilt-y", (y - 0.5).toFixed(3));
      el.style.setProperty("--light-x", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--light-y", `${(y * 100).toFixed(1)}%`);
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", reset);
    };
  }, []);
  return null;
}
