"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";

interface TestimonialsProps {
  isActive: boolean;
}

export default function Testimonials({ isActive }: TestimonialsProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (isActive && !hasAnimated.current && sectionRef.current) {
      hasAnimated.current = true;

      const label = sectionRef.current.querySelector(".testimonials__label");
      const quoteIcon = sectionRef.current.querySelector(
        ".testimonials__quote-icon"
      );
      const text = sectionRef.current.querySelector(".testimonials__text");
      const author = sectionRef.current.querySelector(".testimonials__author");
      const role = sectionRef.current.querySelector(".testimonials__role");

      const tl = gsap.timeline({ delay: 0.25 });

      tl.fromTo(
        label,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }
      )
        .fromTo(
          quoteIcon,
          { opacity: 0, scale: 0.7 },
          { opacity: 0.4, scale: 1, duration: 0.6, ease: "back.out(1.5)" },
          "-=0.3"
        )
        .fromTo(
          text,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
          "-=0.3"
        )
        .fromTo(
          [author, role],
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: "power3.out" },
          "-=0.3"
        );
    }
  }, [isActive]);

  return (
    <section
      className="section testimonials"
      aria-label="Testimonials"
      ref={sectionRef}
    >
      <div className="testimonials__inner">
        <p className="testimonials__label" style={{ opacity: 0 }}>
          TESTIMONIALS
        </p>
        <svg
          className="testimonials__quote-icon"
          viewBox="0 0 83 62"
          style={{ opacity: 0 }}
        >
          <path d="M18.6.2c6.267 0 11 2.267 14.2 6.8 3.333 4.4 5 9.667 5 15.8 0 8.267-2.467 15.933-7.4 23-4.8 7.067-10.867 12.333-18.2 15.8L.4 52.2c5.333-2.133 10-5.067 14-8.8 4-3.867 6.733-7.867 8.2-12l-1-.6c-.667.533-1.467.933-2.4 1.2-.933.267-2.267.4-4 .4-3.067 0-6.2-1.2-9.4-3.6-3.067-2.533-4.6-6.333-4.6-11.4 0-5.333 1.733-9.533 5.2-12.6S13.933.2 18.6.2zm44.8 0c6.267 0 11 2.267 14.2 6.8 3.333 4.4 5 9.667 5 15.8 0 8.267-2.467 15.933-7.4 23-4.8 7.067-10.867 12.333-18.2 15.8l-11.8-9.4c5.333-2.133 10-5.067 14-8.8 4-3.867 6.733-7.867 8.2-12l-1-.6c-.667.533-1.467.933-2.4 1.2-.933.267-2.267.4-4 .4-3.067 0-6.2-1.2-9.4-3.6-3.067-2.533-4.6-6.333-4.6-11.4 0-5.333 1.733-9.533 5.2-12.6S58.733.2 63.4.2z" />
        </svg>
        <p className="testimonials__text" style={{ opacity: 0 }}>
          &ldquo;Man moveth likeness creature second. Unto bearing above which
          gathering also. Without darkness waters bring you&apos;re don&apos;t
          face fruitful. Man two said unto face also void.&rdquo;
        </p>
        <p className="testimonials__author" style={{ opacity: 0 }}>
          Robert Smith
        </p>
        <p className="testimonials__role" style={{ opacity: 0 }}>
          CEO & Founder
        </p>
      </div>
    </section>
  );
}
