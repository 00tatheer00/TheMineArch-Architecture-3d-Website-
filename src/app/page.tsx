"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import gsap from "gsap";
import { useFullPageScroll } from "@/hooks/useFullPageScroll";
import Preloader from "@/components/Preloader/Preloader";
import Header from "@/components/Header/Header";
import Hero from "@/components/Hero/Hero";
import Services from "@/components/Services/Services";
import FeaturedWorks from "@/components/FeaturedWorks/FeaturedWorks";
import About from "@/components/About/About";
import Testimonials from "@/components/Testimonials/Testimonials";
import News from "@/components/News/News";
import Contact from "@/components/Contact/Contact";

const SECTION_LABELS = [
  "INTRODUCE",
  "SERVICES",
  "FEATURED WORKS",
  "ABOUT",
  "TESTIMONIALS",
  "NEWS",
  "CONTACT",
];

const TOTAL_SECTIONS = 7;

export default function Home() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const prevSection = useRef(0);

  const { activeSection, goToSection } = useFullPageScroll({
    totalSections: TOTAL_SECTIONS,
    transitionDuration: 1000,
    containerRef,
  });

  // Animate section label change
  useEffect(() => {
    if (prevSection.current !== activeSection && labelRef.current) {
      gsap.to(labelRef.current, {
        opacity: 0,
        duration: 0.2,
        onComplete: () => {
          if (labelRef.current) {
            labelRef.current.textContent = SECTION_LABELS[activeSection];
            gsap.to(labelRef.current, { opacity: 1, duration: 0.3, delay: 0.3 });
          }
        },
      });
      prevSection.current = activeSection;
    }
  }, [activeSection]);

  const handleLoadComplete = useCallback(() => {
    setIsLoaded(true);
  }, []);

  return (
    <>
      <Preloader onComplete={handleLoadComplete} />

      {isLoaded && (
        <>
          <Header onMobileMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)} />

          {/* Left section label — CSS animated via GSAP */}
          <div className="section-label" ref={labelRef} aria-hidden="true">
            {SECTION_LABELS[0]}
          </div>

          {/* Right dot navigation */}
          <nav className="dot-nav" aria-label="Section navigation">
            {Array.from({ length: TOTAL_SECTIONS }).map((_, i) => (
              <button
                key={i}
                className={`dot-nav__dot ${
                  i === activeSection ? "dot-nav__dot--active" : ""
                }`}
                onClick={() => goToSection(i)}
                aria-label={`Go to ${SECTION_LABELS[i]}`}
                aria-current={i === activeSection ? "true" : undefined}
                type="button"
              />
            ))}
          </nav>

          {/* Footer bar */}
          <footer className="footer-bar">
            <span className="footer-bar__copyright">© TheMineArch 2026</span>
            <div className="footer-bar__langs">
              <button
                className="footer-bar__lang footer-bar__lang--active"
                type="button"
              >
                ENG
              </button>
              <button className="footer-bar__lang" type="button">
                FRA
              </button>
              <button className="footer-bar__lang" type="button">
                GER
              </button>
            </div>
          </footer>

          {/* Full-page scroll container — GSAP controlled, no CSS transition */}
          <div className="fullpage" ref={containerRef}>
            <Hero isActive={activeSection === 0} />
            <Services isActive={activeSection === 1} />
            <FeaturedWorks isActive={activeSection === 2} />
            <About isActive={activeSection === 3} />
            <Testimonials isActive={activeSection === 4} />
            <News isActive={activeSection === 5} />
            <Contact isActive={activeSection === 6} />
          </div>

          {/* Mobile menu overlay */}
          <div
            className={`mobile-menu ${
              mobileMenuOpen ? "mobile-menu--open" : ""
            }`}
          >
            <button
              className="mobile-menu__close"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              type="button"
            >
              ✕
            </button>
            {["HOME", "ABOUT", "PROJECTS", "NEWS", "CONTACT", "SHOP"].map(
              (item) => (
                <button
                  key={item}
                  className="mobile-menu__item"
                  onClick={() => setMobileMenuOpen(false)}
                  type="button"
                >
                  {item}
                </button>
              )
            )}
          </div>
        </>
      )}
    </>
  );
}
