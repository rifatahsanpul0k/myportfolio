"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icon";

const links = [
  { href: "/", name: "Home" },
  { href: "/work", name: "Work" },
  { href: "/journey", name: "Journey" },
  { href: "/photography", name: "Photography" },
  { href: "/about", name: "About" },
];
export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
      if (event.key === "Tab") {
        const items = panel.current?.querySelectorAll<HTMLAnchorElement>("a");
        if (!items?.length) return;
        if (
          !event.shiftKey &&
          document.activeElement === items[items.length - 1]
        ) {
          event.preventDefault();
          menuButton.current?.focus();
        } else if (
          event.shiftKey &&
          document.activeElement === menuButton.current
        ) {
          event.preventDefault();
          items[items.length - 1].focus();
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open]);
  function toggleTheme() {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* Preference remains usable without storage. */
    }
  }
  return (
    <header className="site-header">
      <div className="header-inner wrap">
        <Link
          href="/"
          className="wordmark"
          aria-label="Rifat Pulock — home"
          onClick={() => setOpen(false)}
        >
          rifat<span className="wordmark-dot">.</span>
          <span className="wordmark-surname">pulock</span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={
                (link.href === "/" ? path === "/" : path.startsWith(link.href))
                  ? "page"
                  : undefined
              }
            >
              {link.name}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="icon-button theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle light and dark theme"
          >
            <Icon name="sun" className="theme-sun" />
            <Icon name="moon" className="theme-moon" />
          </button>
          <Link className="contact-link" href="/#contact">
            Let’s talk <Icon name="external" size={17} />
          </Link>
          <button
            ref={menuButton}
            className="icon-button mobile-menu-button"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>
      {open && (
        <div className="mobile-menu" id="mobile-navigation" ref={panel}>
          <nav aria-label="Mobile navigation">
            {[
              ...links,
              { href: "/resume", name: "Résumé" },
              { href: "/#contact", name: "Contact" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={path === link.href ? "page" : undefined}
              >
                {link.name}
                <Icon name="arrow" />
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
