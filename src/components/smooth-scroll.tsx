"use client";

import { useEffect } from "react";

export function SmoothScroll() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    // Skip on touch-primary devices (they already have natural inertia)
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) return;

    let current = window.scrollY;
    let target = window.scrollY;
    let raf = 0;
    let running = false;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const clamp = (v: number) => Math.max(0, Math.min(maxScroll(), v));

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // allow browser zoom
      if (e.defaultPrevented) return;
      // ignore if inside a scrollable element that can consume the delta
      let el = e.target as HTMLElement | null;
      while (el && el !== document.body && el !== document.documentElement) {
        const style = window.getComputedStyle(el);
        const oy = style.overflowY;
        const scrollable = (oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1;
        if (scrollable) {
          const canDown = e.deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1;
          const canUp = e.deltaY < 0 && el.scrollTop > 0;
          if (canDown || canUp) return; // let inner scroll handle it
        }
        el = el.parentElement;
      }

      e.preventDefault();
      const delta = normalizeDelta(e);
      target = clamp(target + delta);
      if (!running) {
        running = true;
        current = window.scrollY;
        raf = requestAnimationFrame(tick);
      }
    };

    const normalizeDelta = (e: WheelEvent) => {
      let d = e.deltaY;
      if (e.deltaMode === 1) d *= 16; // lines
      if (e.deltaMode === 2) d *= window.innerHeight; // pages
      // cap extreme jumps
      return Math.max(-1200, Math.min(1200, d));
    };

    const tick = () => {
      current += (target - current) * 0.12;
      if (Math.abs(target - current) < 0.5) {
        current = target;
        window.scrollTo(0, current);
        running = false;
        return;
      }
      window.scrollTo(0, current);
      raf = requestAnimationFrame(tick);
    };

    const sync = () => {
      if (!running) {
        current = window.scrollY;
        target = window.scrollY;
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", () => {
      target = clamp(target);
      current = clamp(current);
    });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", sync);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
