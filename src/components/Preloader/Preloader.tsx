"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";

interface PreloaderProps {
  onComplete: () => void;
}

export default function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [hidden, setHidden] = useState(false);
  const preloaderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + Math.random() * 15 + 5;
      });
    }, 120);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress >= 100) {
      const timer = setTimeout(() => {
        if (preloaderRef.current) {
          gsap.to(preloaderRef.current, {
            opacity: 0,
            duration: 0.6,
            ease: "power2.inOut",
            onComplete: () => {
              setHidden(true);
              onComplete();
            },
          });
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [progress, onComplete]);

  if (hidden) return null;

  return (
    <div
      className={`preloader ${hidden ? "preloader--hidden" : ""}`}
      ref={preloaderRef}
      aria-label="Loading"
      role="progressbar"
      aria-valuenow={Math.min(100, Math.round(progress))}
    >
      <div className="preloader__brand">
        <Image
          src="/images/logo-icon.png"
          alt="TheMineArch Logo"
          width={64}
          height={96}
          className="preloader__icon"
          priority
        />
        <div className="preloader__logo-text">
          <span className="preloader__logo-the">The</span>
          <span className="preloader__logo-brand">MineArch</span>
        </div>
      </div>
      <div className="preloader__bar">
        <div
          className="preloader__bar-fill"
          style={{ width: `${Math.min(100, progress)}%` }}
        />
      </div>
    </div>
  );
}
