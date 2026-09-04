"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import gsap from "gsap";

interface UseFullPageScrollOptions {
  totalSections: number;
  transitionDuration?: number;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export function useFullPageScroll({
  totalSections,
  transitionDuration = 1000,
  containerRef,
}: UseFullPageScrollOptions) {
  const [activeSection, setActiveSection] = useState(0);
  const isAnimating = useRef(false);
  const touchStartY = useRef(0);
  const touchStartX = useRef(0);
  const lastScrollTime = useRef(0);
  const accumulatedDelta = useRef(0);
  const deltaTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefersReducedMotion = useRef(false);

  // Check reduced motion preference once
  useEffect(() => {
    prefersReducedMotion.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
  }, []);

  const goToSection = useCallback(
    (index: number) => {
      if (isAnimating.current) return;
      if (index < 0 || index >= totalSections) return;

      const container = containerRef.current;
      if (!container) return;

      const currentIndex = activeSection;
      if (index === currentIndex) return;

      isAnimating.current = true;

      const duration = prefersReducedMotion.current
        ? 0.2
        : transitionDuration / 1000;

      // GSAP-powered section transition — cinematic easing
      gsap.to(container, {
        y: `-${index * 100}vh`,
        duration,
        ease: "power3.inOut",
        onComplete: () => {
          isAnimating.current = false;
        },
      });

      setActiveSection(index);
    },
    [activeSection, totalSections, transitionDuration, containerRef]
  );

  const goNext = useCallback(() => {
    goToSection(activeSection + 1);
  }, [activeSection, goToSection]);

  const goPrev = useCallback(() => {
    goToSection(activeSection - 1);
  }, [activeSection, goToSection]);

  // Wheel handler — accumulates delta for trackpad compatibility
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (isAnimating.current) return;

      const now = Date.now();
      // Hard throttle: ignore if within cooldown window
      if (now - lastScrollTime.current < transitionDuration + 100) return;

      // Accumulate delta for trackpad (many small events vs mouse single large event)
      accumulatedDelta.current += e.deltaY;

      if (deltaTimeout.current) clearTimeout(deltaTimeout.current);

      deltaTimeout.current = setTimeout(() => {
        accumulatedDelta.current = 0;
      }, 150);

      const threshold = Math.abs(e.deltaY) > 80 ? 30 : 100;

      if (Math.abs(accumulatedDelta.current) >= threshold) {
        lastScrollTime.current = now;
        accumulatedDelta.current = 0;

        if (e.deltaY > 0) {
          goNext();
        } else {
          goPrev();
        }
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", handleWheel);
      if (deltaTimeout.current) clearTimeout(deltaTimeout.current);
    };
  }, [goNext, goPrev, transitionDuration]);

  // Keyboard handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowDown":
        case "PageDown":
          e.preventDefault();
          goNext();
          break;
        case "ArrowUp":
        case "PageUp":
          e.preventDefault();
          goPrev();
          break;
        case "Home":
          e.preventDefault();
          goToSection(0);
          break;
        case "End":
          e.preventDefault();
          goToSection(totalSections - 1);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, goToSection, totalSections]);

  // Touch/swipe handler
  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0].clientY;
      touchStartX.current = e.touches[0].clientX;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isAnimating.current) return;
      const touchEndY = e.changedTouches[0].clientY;
      const touchEndX = e.changedTouches[0].clientX;
      const deltaY = touchStartY.current - touchEndY;
      const deltaX = Math.abs(touchStartX.current - touchEndX);

      // Require clear vertical swipe intent
      if (Math.abs(deltaY) < 50 || deltaX > Math.abs(deltaY) * 0.7) return;

      if (deltaY > 0) {
        goNext();
      } else {
        goPrev();
      }
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [goNext, goPrev]);

  return {
    activeSection,
    goToSection,
    goNext,
    goPrev,
  };
}
