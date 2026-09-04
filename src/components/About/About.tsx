"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

interface AboutProps {
  isActive: boolean;
}

export default function About({ isActive }: AboutProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (isActive && !hasAnimated.current && sectionRef.current) {
      hasAnimated.current = true;

      const leftEl = sectionRef.current.querySelector(".about__left");
      const rightEls = sectionRef.current.querySelectorAll(
        ".about__label, .about__title, .about__text, .about__stats"
      );

      const tl = gsap.timeline({ delay: 0.25 });

      tl.fromTo(
        leftEl,
        { opacity: 0, x: -40, scale: 0.98 },
        { opacity: 1, x: 0, scale: 1, duration: 0.8, ease: "power3.out" }
      ).fromTo(
        rightEls,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: "power3.out",
        },
        "-=0.4"
      );

      // Staggered animated counter for stats
      const statEls = sectionRef.current.querySelectorAll(".about__stat-number");
      const targets = [12, 6, 86];
      statEls.forEach((el, i) => {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: targets[i],
          duration: 1.5,
          delay: 0.5,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = Math.round(obj.val).toString();
          },
        });
      });
    }
  }, [isActive]);

  return (
    <section className="section about" aria-label="About" ref={sectionRef}>
      <div className="about__left" style={{ opacity: 0 }}>
        <Image
          src="/images/about-bg.jpg"
          alt="Architecture studio workspace"
          width={600}
          height={500}
          className="about__image"
          style={{ objectFit: "cover" }}
        />
      </div>
      <div className="about__right">
        <p className="about__label" style={{ opacity: 0 }}>
          ABOUT STUDIO
        </p>
        <h2 className="about__title" style={{ opacity: 0 }}>
          We create
          <br />
          amazing interiors
        </h2>
        <p className="about__text" style={{ opacity: 0 }}>
          Founded in 2007, TheMineArch Architecture Studio is specializing in
          providing innovative interior and architectural design services. Our
          team of experienced designers creates unique spaces that blend
          functionality with aesthetic beauty.
        </p>
        <p className="about__text" style={{ opacity: 0 }}>
          Every project is approached with creativity, precision, and a deep
          understanding of our clients&apos; vision. We transform spaces into
          inspiring environments that tell a story.
        </p>
        <div className="about__stats" style={{ opacity: 0 }}>
          <div>
            <div className="about__stat-number">0</div>
            <div className="about__stat-label">Awards</div>
          </div>
          <div>
            <div className="about__stat-number">0</div>
            <div className="about__stat-label">Years</div>
          </div>
          <div>
            <div className="about__stat-number">0</div>
            <div className="about__stat-label">Projects</div>
          </div>
        </div>
      </div>
    </section>
  );
}
