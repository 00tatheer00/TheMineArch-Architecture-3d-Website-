"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";

interface ServicesProps {
  isActive: boolean;
}

const SERVICES = [
  {
    title: "Architecture",
    text: "Founded in 2007, TheMineArch specializes in providing innovative architectural planning and contemporary design solutions.",
  },
  {
    title: "Interior",
    text: "Evening. Grass whales man isn't. Midst cattle form. Saw life winged a he behold isn't. Together can't Whose dominion after.",
  },
  {
    title: "Landscape",
    text: "Man moveth second creepeth sixth fowl green to dry isn't him void fruitful divide. Be fish. They're you deep fowl which.",
  },
  {
    title: "Building",
    text: "Founded in 2007, TheMineArch delivers comprehensive building design, structural innovation, and sustainable development.",
  },
];

export default function Services({ isActive }: ServicesProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (isActive && !hasAnimated.current && sectionRef.current) {
      hasAnimated.current = true;

      const number = sectionRef.current.querySelector(".services__number");
      const experience = sectionRef.current.querySelector(".services__experience");
      const heading = sectionRef.current.querySelector(".services__heading");
      const cards = sectionRef.current.querySelectorAll(".services__card");

      const tl = gsap.timeline({ delay: 0.2 });

      tl.fromTo(
        number,
        { opacity: 0, y: 40 },
        { opacity: 0.9, y: 0, duration: 0.7, ease: "power3.out" }
      )
        .fromTo(
          experience,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" },
          "-=0.4"
        )
        .fromTo(
          heading,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" },
          "-=0.3"
        )
        .fromTo(
          cards,
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.12,
            ease: "power3.out",
          },
          "-=0.3"
        );

      // Number count up
      if (number) {
        const obj = { val: 0 };
        gsap.to(obj, {
          val: 6,
          duration: 1.2,
          delay: 0.3,
          ease: "power2.out",
          onUpdate: () => {
            number.textContent = Math.round(obj.val).toString();
          },
        });
      }
    }
  }, [isActive]);

  return (
    <section className="section services" aria-label="Services" ref={sectionRef}>
      <div className="services__left">
        <div className="services__number-wrap">
          <span className="services__number" style={{ opacity: 0 }}>
            0
          </span>
          <span className="services__plus">+</span>
        </div>
        <div className="services__experience" style={{ opacity: 0 }}>
          YEARS
          <br />
          EXPERIENCE
          <br />
          WORKING
        </div>
      </div>

      <div className="services__right">
        <h2 className="services__heading" style={{ opacity: 0 }}>
          We using <em>top leading</em> design
        </h2>
        <div className="services__grid">
          {SERVICES.map((service) => (
            <div
              key={service.title}
              className="services__card"
              style={{ opacity: 0 }}
            >
              <h3 className="services__card-title">{service.title}</h3>
              <p className="services__card-text">{service.text}</p>
              <a href="#" className="services__card-link">
                Learn more
                <svg viewBox="0 0 64 64">
                  <path d="M46.8 28.5L20.6.8c-1.1-1.1-2.7-1.1-3.7 0-1.1 1.1-1.1 2.7 0 3.7L42.8 32 16.6 59.5c-1.1 1.1-1.1 2.7 0 3.7.5.5 1.1.8 1.9.8s1.3-.3 1.9-.8l26.1-27.7c2.1-1.9 2.1-5.1.3-7z" />
                </svg>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
