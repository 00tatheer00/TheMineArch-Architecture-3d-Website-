"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

interface NewsProps {
  isActive: boolean;
}

const NEWS_ITEMS = [
  {
    title: "Modern Interior Design Trends",
    date: "AUGUST 15, 2021",
    excerpt:
      "Exploring the latest trends in interior design that combine minimalist aesthetics with functional living spaces.",
    image: "/images/project-1.jpg",
  },
  {
    title: "Architecture Awards 2021",
    date: "JULY 22, 2021",
    excerpt:
      "Our studio received recognition at the International Architecture Awards for innovative residential design.",
    image: "/images/project-2.jpg",
  },
  {
    title: "Sustainable Building Materials",
    date: "JUNE 10, 2021",
    excerpt:
      "How we integrate sustainable and eco-friendly materials into our architectural projects without compromising design.",
    image: "/images/project-3.jpg",
  },
];

export default function News({ isActive }: NewsProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (isActive && !hasAnimated.current && sectionRef.current) {
      hasAnimated.current = true;

      const header = sectionRef.current.querySelector(".news__header");
      const cards = sectionRef.current.querySelectorAll(".news__card");

      const tl = gsap.timeline({ delay: 0.2 });

      tl.fromTo(
        header,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }
      ).fromTo(
        cards,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.12,
          ease: "power3.out",
        },
        "-=0.3"
      );
    }
  }, [isActive]);

  return (
    <section className="section news" aria-label="News" ref={sectionRef}>
      <div className="news__inner">
        <div className="news__header" style={{ opacity: 0 }}>
          <div>
            <p className="news__label">LATEST NEWS</p>
            <h2 className="news__title">From Our Blog</h2>
          </div>
          <a href="#" className="news__all-link">
            All articles
            <svg
              width="16"
              height="16"
              viewBox="0 0 64 64"
              fill="currentColor"
            >
              <path d="M46.8 28.5L20.6.8c-1.1-1.1-2.7-1.1-3.7 0-1.1 1.1-1.1 2.7 0 3.7L42.8 32 16.6 59.5c-1.1 1.1-1.1 2.7 0 3.7.5.5 1.1.8 1.9.8s1.3-.3 1.9-.8l26.1-27.7c2.1-1.9 2.1-5.1.3-7z" />
            </svg>
          </a>
        </div>
        <div className="news__grid">
          {NEWS_ITEMS.map((item) => (
            <article
              key={item.title}
              className="news__card"
              style={{ opacity: 0 }}
            >
              <div className="news__card-image-wrap">
                <Image
                  src={item.image}
                  alt={item.title}
                  width={400}
                  height={220}
                  className="news__card-image"
                  style={{ objectFit: "cover", width: "100%", height: "100%" }}
                />
              </div>
              <div className="news__card-body">
                <p className="news__card-date">{item.date}</p>
                <h3 className="news__card-title">{item.title}</h3>
                <p className="news__card-excerpt">{item.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
