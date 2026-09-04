"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

const NAV_ITEMS = [
  { label: "HOME", hasDropdown: true },
  { label: "ABOUT", hasDropdown: true },
  { label: "PROJECTS", hasDropdown: true },
  { label: "NEWS", hasDropdown: true },
  { label: "CONTACT", hasDropdown: false },
  { label: "SHOP", hasDropdown: false },
];

interface HeaderProps {
  onMobileMenuToggle: () => void;
}

export default function Header({ onMobileMenuToggle }: HeaderProps) {
  return (
    <header className="header" role="banner">
      <Link href="/" className="header__logo" aria-label="TheMineArch Home">
        <div className="header__logo-icon-wrap">
          <Image
            src="/images/logo-icon.png"
            alt="TheMineArch Emblem"
            width={38}
            height={56}
            className="header__logo-icon"
            priority
          />
        </div>
        <div className="header__logo-text">
          <span className="header__logo-the">The</span>
          <span className="header__logo-brand">MineArch</span>
        </div>
      </Link>

      <nav className="header__nav" role="navigation" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => (
          <button key={item.label} className="header__nav-item" type="button">
            {item.label}
            {item.hasDropdown && <span className="header__nav-chevron">▾</span>}
          </button>
        ))}
      </nav>

      <div className="header__social" aria-label="Social media links">
        <a
          href="#"
          className="header__social-icon"
          aria-label="Facebook"
          tabIndex={0}
        >
          <svg width="8" height="16" viewBox="0 0 8 16" fill="currentColor">
            <path d="M5.2 16V8.7h2.5l.4-2.8H5.2V4.1c0-.8.2-1.4 1.4-1.4H8V0H5.6C3.1 0 2.2 1.2 2.2 3.7v2.2H0v2.8h2.2V16h3z" />
          </svg>
        </a>
        <a
          href="#"
          className="header__social-icon"
          aria-label="X (Twitter)"
          tabIndex={0}
        >
          <svg width="16" height="14" viewBox="0 0 16 14" fill="currentColor">
            <path d="M12.6 0h2.5L9.7 5.9 16 14h-5.6l-3.8-5-4.4 5H.1l5.7-6.5L0 0h5.7L8.9 4.5 12.6 0zM11.7 12.6h1.4L4.4 1.4H2.9l8.8 11.2z" />
          </svg>
        </a>
        <a
          href="#"
          className="header__social-icon"
          aria-label="YouTube"
          tabIndex={0}
        >
          <svg width="18" height="13" viewBox="0 0 18 13" fill="currentColor">
            <path d="M17.6 2S17.4.7 16.8.3C16.1-.2 15.3-.2 15-.2 12.5-.4 9-.4 9-.4S5.5-.4 3-.2c-.3 0-1.1 0-1.8.5C.6.7.4 2 .4 2S.2 3.5.2 5v1.4c0 1.5.2 3 .2 3s.2 1.3.8 1.7c.7.5 1.5.5 1.9.5 1.4.1 6 .2 6 .2s3.5 0 6-.2c.3 0 1.1 0 1.8-.5.6-.4.8-1.7.8-1.7s.2-1.5.2-3V5c0-1.5-.1-3-.1-3zM7.1 8.8V3.4L12 6.1 7.1 8.8z" />
          </svg>
        </a>
        <a
          href="#"
          className="header__social-icon"
          aria-label="Instagram"
          tabIndex={0}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 1.4c2.1 0 2.4 0 3.2.1.8 0 1.2.2 1.5.3.4.1.6.3.9.6.3.3.5.5.6.9.1.3.2.7.3 1.5 0 .8.1 1.1.1 3.2s0 2.4-.1 3.2c0 .8-.2 1.2-.3 1.5-.1.4-.3.6-.6.9-.3.3-.5.5-.9.6-.3.1-.7.2-1.5.3-.8 0-1.1.1-3.2.1s-2.4 0-3.2-.1c-.8 0-1.2-.2-1.5-.3-.4-.1-.6-.3-.9-.6-.3-.3-.5-.5-.6-.9-.1-.3-.2-.7-.3-1.5C1.4 10.4 1.4 10.1 1.4 8s0-2.4.1-3.2c0-.8.2-1.2.3-1.5.1-.4.3-.6.6-.9.3-.3.5-.5.9-.6.3-.1.7-.2 1.5-.3.8 0 1.1-.1 3.2-.1M8 0C5.8 0 5.5 0 4.7 0 3.9.1 3.3.2 2.8.4c-.5.2-1 .5-1.4.9-.4.4-.7.9-.9 1.4C.2 3.3.1 3.9 0 4.7 0 5.5 0 5.8 0 8s0 2.5 0 3.3c.1.8.2 1.4.4 1.9.2.5.5 1 .9 1.4.4.4.9.7 1.4.9.5.2 1.1.4 1.9.4.8 0 1.1.1 3.3.1s2.5 0 3.3-.1c.8-.1 1.4-.2 1.9-.4.5-.2 1-.5 1.4-.9.4-.4.7-.9.9-1.4.2-.5.4-1.1.4-1.9 0-.8.1-1.1.1-3.3s0-2.5-.1-3.3c-.1-.8-.2-1.4-.4-1.9-.2-.5-.5-1-.9-1.4-.4-.4-.9-.7-1.4-.9C12.7.2 12.1.1 11.3 0 10.5 0 10.2 0 8 0zm0 3.9A4.1 4.1 0 108 12.1 4.1 4.1 0 008 3.9zm0 6.8A2.7 2.7 0 118 5.3a2.7 2.7 0 010 5.4zm5.2-7a1 1 0 11-2 0 1 1 0 012 0z" />
          </svg>
        </a>
      </div>

      <button
        className="header__menu-btn"
        onClick={onMobileMenuToggle}
        aria-label="Toggle mobile menu"
        type="button"
      >
        <span />
        <span />
        <span />
      </button>
    </header>
  );
}
