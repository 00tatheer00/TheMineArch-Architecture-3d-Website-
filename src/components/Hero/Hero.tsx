"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

interface HeroProps {
  isActive: boolean;
}

export default function Hero({ isActive }: HeroProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (isActive && !hasAnimated.current && contentRef.current) {
      hasAnimated.current = true;

      const subtitle = contentRef.current.querySelector(".hero__subtitle");
      const titleLines = contentRef.current.querySelectorAll(".hero__title-line");
      const line = lineRef.current;

      const tl = gsap.timeline({ delay: 0.25 });

      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { scale: 1.08 },
          { scale: 1, duration: 2, ease: "power2.out" }
        );
      }

      tl.fromTo(
        subtitle,
        { opacity: 0, y: 25 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }
      )
        .fromTo(
          titleLines,
          { opacity: 0, y: 45 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.14,
            ease: "power3.out",
          },
          "-=0.35"
        )
        .fromTo(
          line,
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 0.8, ease: "power3.out" },
          "-=0.3"
        );
    }
  }, [isActive]);

  return (
    <section className="section hero" aria-label="Hero">
      <div className="hero__bg" ref={bgRef}>
        <Image
          src="/images/hero-bg.jpg"
          alt="Luxury dark interior with marble walls and wooden elements"
          fill
          priority
          sizes="100vw"
          style={{ objectFit: "cover" }}
        />
      </div>
      <div className="hero__overlay" />
      <div className="hero__content" ref={contentRef}>
        <p className="hero__subtitle" style={{ opacity: 0 }}>
          Welcome to TheMineArch
        </p>
        <h1 className="hero__title">
          <span className="hero__title-line" style={{ display: "block", opacity: 0 }}>
            THEMINEARCH
          </span>
          <span
            className="hero__title-line text-accent"
            style={{ display: "block", opacity: 0 }}
          >
            INTERIOR
          </span>
          <span className="hero__title-line" style={{ display: "block", opacity: 0 }}>
            STUDIO
          </span>
        </h1>
        <div
          className="hero__line"
          ref={lineRef}
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </section>
  );
}
