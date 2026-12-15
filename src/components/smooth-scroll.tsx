"use client";

import { useEffect, useRef } from "react";

/**
 * Inertial scrolling + custom scrollbar thumb (no track background).
 *
 * The inertia is velocity-based (like the reference site): the wheel adds to a
 * velocity accumulator, every frame we scroll by it and apply friction. This
 * avoids fighting the browser's own scroll position, which is what made the
 * previous target/lerp version feel floaty and jerky.
 */
export function SmoothScroll() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const thumb = thumbRef.current;
    if (!wrap || !thumb) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(pointer: fine)");
    const root = document.documentElement;

    let raf = 0;
    let vel = 0;
    let looping = false;
    let dragging = false;
    let grabOffset = 0;
    let stretch = 1;

    const maxScroll = () => Math.max(0, root.scrollHeight - window.innerHeight);

    const updateThumb = () => {
      const max = maxScroll();
      if (max <= 0 || !fine.matches) {
        wrap.style.opacity = "0";
        wrap.style.pointerEvents = "none";
        return;
      }
      wrap.style.opacity = "1";
      wrap.style.pointerEvents = "none";
      const view = window.innerHeight;
      const total = root.scrollHeight;
      const thumbH = Math.max(28, (view / total) * view);
      const top = (window.scrollY / max) * (view - thumbH);
      thumb.style.height = `${thumbH.toFixed(1)}px`;
      thumb.style.transform = `translate3d(0, ${top.toFixed(1)}px, 0) scaleY(${stretch.toFixed(3)})`;
    };

    const tick = () => {
      if (Math.abs(vel) > 0.05) {
        const max = maxScroll();
        const next = Math.max(0, Math.min(max, window.scrollY + vel));
        window.scrollTo(0, next);
        vel *= 0.93;
        if (next <= 0 || next >= max - 1) vel = 0;
      } else {
        vel = 0;
      }
      // thumb stretch follows current velocity
      const targetStretch = 1 + Math.min(0.8, Math.abs(vel) * 0.02);
      stretch += (targetStretch - stretch) * 0.25;
      updateThumb();
      if (Math.abs(vel) > 0.05 || Math.abs(stretch - 1) > 0.01 || dragging) {
        raf = requestAnimationFrame(tick);
      } else {
        stretch = 1;
        updateThumb();
        looping = false;
      }
    };

    const startLoop = () => {
      if (looping) return;
      looping = true;
      raf = requestAnimationFrame(tick);
    };

    const canConsumeInside = (el: HTMLElement | null, deltaY: number) => {
      while (el && el !== document.body && el !== root) {
        const style = window.getComputedStyle(el);
        const oy = style.overflowY;
        const scrollable = (oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1;
        if (scrollable) {
          const canDown = deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1;
          const canUp = deltaY < 0 && el.scrollTop > 0;
          if (canDown || canUp) return true;
        }
        el = el.parentElement;
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || reduce.matches || !fine.matches) return;
      if (e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest("[data-native-scroll]")) return;
      if (canConsumeInside(target, e.deltaY)) return;

      e.preventDefault();
      const d =
        e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      vel = Math.max(-55, Math.min(55, vel + d * 0.16));
      startLoop();
    };

    const onScroll = () => updateThumb();

    // Drag the custom thumb.
    const onThumbDown = (e: PointerEvent) => {
      if (!fine.matches) return;
      e.preventDefault();
      const rect = thumb.getBoundingClientRect();
      grabOffset = e.clientY - rect.top;
      dragging = true;
      vel = 0;
      thumb.style.cursor = "grabbing";
      try {
        thumb.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      startLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const max = maxScroll();
      const view = window.innerHeight;
      const thumbH = thumb.offsetHeight;
      const top = e.clientY - grabOffset;
      const pct = top / Math.max(1, view - thumbH);
      window.scrollTo(0, Math.max(0, Math.min(1, pct)) * max);
      updateThumb();
    };

    const endDrag = () => {
      dragging = false;
      thumb.style.cursor = "";
      updateThumb();
    };

    const onResize = () => updateThumb();

    // Smooth same-page anchors (CSS scroll-behavior stays auto for the inertia loop).
    const onAnchorClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const hash = a.getAttribute("href");
      if (!hash || hash === "#") return;
      let el: HTMLElement | null = null;
      try {
        el = document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {
        el = null;
      }
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
      if (history.replaceState) history.replaceState(null, "", hash);
    };

    if (fine.matches) root.classList.add("has-custom-scrollbar");
    document.addEventListener("click", onAnchorClick);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    thumb.addEventListener("pointerdown", onThumbDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    updateThumb();

    return () => {
      root.classList.remove("has-custom-scrollbar");
      document.removeEventListener("click", onAnchorClick);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      thumb.removeEventListener("pointerdown", onThumbDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={wrapRef} className="cscroll" aria-hidden="true">
      <div ref={thumbRef} className="cscroll-thumb" />
    </div>
  );
}
