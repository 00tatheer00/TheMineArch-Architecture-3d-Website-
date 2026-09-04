"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

interface ContactProps {
  isActive: boolean;
}

export default function Contact({ isActive }: ContactProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (isActive && !hasAnimated.current && sectionRef.current) {
      hasAnimated.current = true;

      const leftEls = sectionRef.current.querySelectorAll(
        ".contact__title, .contact__desc, .contact__address, .contact__phone, .contact__email"
      );
      const rightEls = sectionRef.current.querySelectorAll(
        ".contact__form-heading, .contact__input, .contact__textarea, .contact__submit"
      );

      const tl = gsap.timeline({ delay: 0.25 });

      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { scale: 1.06 },
          { scale: 1, duration: 1.8, ease: "power2.out" }
        );
      }

      tl.fromTo(
        leftEls,
        { opacity: 0, x: -35 },
        {
          opacity: 1,
          x: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: "power3.out",
        }
      ).fromTo(
        rightEls,
        { opacity: 0, x: 35 },
        {
          opacity: 1,
          x: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
        },
        "-=0.4"
      );
    }
  }, [isActive]);

  return (
    <section className="section contact" aria-label="Contact" ref={sectionRef}>
      <div className="contact__bg" ref={bgRef}>
        <Image
          src="/images/contact-bg.jpg"
          alt="Interior with lamp"
          fill
          sizes="100vw"
          style={{ objectFit: "cover" }}
        />
      </div>
      <div className="contact__overlay" />

      <div className="contact__content">
        <div>
          <h2 className="contact__title" style={{ opacity: 0 }}>
            Contact
          </h2>
          <p className="contact__desc" style={{ opacity: 0 }}>
            You&apos;ll called for yielding male, so lights
            Stars abundantly, is their.
          </p>
          <p className="contact__address" style={{ opacity: 0 }}>
            69 Queen St, Melbourne
            <br />
            Australia
          </p>
          <p className="contact__phone" style={{ opacity: 0 }}>
            (+706) 898-0751
          </p>
          <p className="contact__email" style={{ opacity: 0 }}>
            contact@theminearch.com
          </p>
        </div>

        <div>
          <h3 className="contact__form-heading" style={{ opacity: 0 }}>
            Let&apos;s grab a coffee and jump on
            <br />
            conversation <span className="text-accent">chat with us.</span>
          </h3>
          <form
            className="contact__form"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="text"
              className="contact__input"
              placeholder="Name"
              aria-label="Name"
              style={{ opacity: 0 }}
            />
            <input
              type="email"
              className="contact__input"
              placeholder="Email"
              aria-label="Email"
              style={{ opacity: 0 }}
            />
            <textarea
              className="contact__textarea"
              placeholder="Message"
              aria-label="Message"
              rows={3}
              style={{ opacity: 0 }}
            />
            <button
              type="submit"
              className="contact__submit"
              style={{ opacity: 0 }}
            >
              SEND MESSAGE
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
