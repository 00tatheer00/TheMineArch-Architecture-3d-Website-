"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import gsap from "gsap";

interface FeaturedWorksProps {
  isActive: boolean;
}

const PROJECTS = [
  {
    title: "Spain\nInterior",
    desc: "Projects for many large domestic and foreign corporations, enterprises in many fields such as finance, banking, F&B, education, communication.",
    image: "/images/project-1.jpg",
    date: "MAY 2020",
    category: "BRANDING",
  },
  {
    title: "Modern\nHouse",
    desc: "A contemporary residential project blending minimalist architecture with natural materials and expansive living spaces.",
    image: "/images/project-2.jpg",
    date: "JAN 2021",
    category: "ARCHITECTURE",
  },
  {
    title: "Office\nDesign",
    desc: "An executive corporate workspace featuring dark wood paneling, premium furnishings, and sophisticated ambient lighting.",
    image: "/images/project-3.jpg",
    date: "MAR 2021",
    category: "INTERIOR",
  },
];

export default function FeaturedWorks({ isActive }: FeaturedWorksProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isSliding, setIsSliding] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  const switchSlide = useCallback(
    (targetIndex: number) => {
      if (isSliding) return;
      setIsSliding(true);

      const titleEl = contentRef.current?.querySelector(".featured__title");
      const descEl = contentRef.current?.querySelector(".featured__desc");
      const metaEl = metaRef.current;

      gsap.to([titleEl, descEl, metaEl], {
        opacity: 0,
        y: -12,
        duration: 0.22,
        ease: "power2.in",
        onComplete: () => {
          setCurrentSlide(targetIndex);
          requestAnimationFrame(() => {
            gsap.fromTo(
              [titleEl, descEl, metaEl],
              { opacity: 0, y: 22 },
              {
                opacity: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.08,
                ease: "power3.out",
                onComplete: () => setIsSliding(false),
              }
            );
          });
        },
      });
    },
    [isSliding]
  );

  const nextSlide = useCallback(() => {
    const nextIdx = (currentSlide + 1) % PROJECTS.length;
    switchSlide(nextIdx);
  }, [currentSlide, switchSlide]);

  const prevSlide = useCallback(() => {
    const prevIdx = (currentSlide - 1 + PROJECTS.length) % PROJECTS.length;
    switchSlide(prevIdx);
  }, [currentSlide, switchSlide]);

  useEffect(() => {
    if (isActive && !hasAnimated.current && contentRef.current) {
      hasAnimated.current = true;
      const elements = contentRef.current.querySelectorAll(
        ".featured__label, .featured__title, .featured__desc, .featured__btn"
      );
      const metaEl = metaRef.current;

      const tl = gsap.timeline({ delay: 0.25 });

      tl.fromTo(
        elements,
        { opacity: 0, y: 35 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: "power3.out",
        }
      );

      if (metaEl) {
        tl.fromTo(
          metaEl,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
          "-=0.4"
        );
      }
    }
  }, [isActive]);

  const project = PROJECTS[currentSlide];

  return (
    <section className="section featured" aria-label="Featured Works">
      {PROJECTS.map((proj, idx) => (
        <div
          key={idx}
          className="featured__bg"
          style={{
            opacity: idx === currentSlide ? 1 : 0,
            transform: idx === currentSlide ? "scale(1)" : "scale(1.04)",
            transition: "opacity 0.7s cubic-bezier(0.2, 0, 0, 1), transform 1.2s cubic-bezier(0.2, 0, 0, 1)",
          }}
        >
          <Image
            src={proj.image}
            alt={proj.title.replace("\n", " ")}
            fill
            sizes="100vw"
            style={{ objectFit: "cover" }}
            priority={idx === 0}
          />
        </div>
      ))}
      <div className="featured__overlay" />

      <div className="featured__content" ref={contentRef}>
        <p className="featured__label" style={{ opacity: 0 }}>
          FEATURED WORKS
        </p>
        <h2
          className="featured__title"
          style={{ whiteSpace: "pre-line", opacity: 0 }}
        >
          {project.title}
        </h2>
        <p className="featured__desc" style={{ opacity: 0 }}>
          {project.desc}
        </p>
        <button
          className="featured__btn"
          type="button"
          style={{ opacity: 0 }}
        >
          SEE PROJECT
        </button>
      </div>

      <div className="featured__meta" ref={metaRef} style={{ opacity: 0 }}>
        <p className="featured__meta-date">{project.date}</p>
        <p className="featured__meta-cat">{project.category}</p>
      </div>

      <button
        className="featured__arrow featured__arrow--left"
        onClick={prevSlide}
        aria-label="Previous project"
        type="button"
      >
        <svg viewBox="0 0 64 64">
          <path d="M21.1 32L47.2 4.5c1.1-1.1 1.1-2.7 0-3.7s-2.7-1.1-3.7 0L17.4 28.5c-1.9 1.9-1.9 5.1 0 6.9l26.1 27.7c.5.5 1.3.8 1.9.8.5 0 1.3-.3 1.9-.8 1.1-1.1 1.1-2.7 0-3.7L21.1 32z" />
        </svg>
      </button>
      <button
        className="featured__arrow featured__arrow--right"
        onClick={nextSlide}
        aria-label="Next project"
        type="button"
      >
        <svg viewBox="0 0 64 64">
          <path d="M46.8 28.5L20.6.8c-1.1-1.1-2.7-1.1-3.7 0-1.1 1.1-1.1 2.7 0 3.7L42.8 32 16.6 59.5c-1.1 1.1-1.1 2.7 0 3.7.5.5 1.1.8 1.9.8s1.3-.3 1.9-.8l26.1-27.7c2.1-1.9 2.1-5.1.3-7z" />
        </svg>
      </button>
    </section>
  );
}
