"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Tools" },
  { href: "/tools/aar-builder", label: "AAR builder" },
  { href: "/prompts", label: "Prompts" },
  { href: "/submit", label: "Submit" },
  { href: "/sponsor", label: "Sponsor" },
];

function current(path: string, href: string): boolean {
  if (href === "/") {
    return (
      path === "/" ||
      path.startsWith("/category") ||
      path.startsWith("/search") ||
      (path.startsWith("/tools/") && !path.startsWith("/tools/aar-builder"))
    );
  }
  return path === href || path.startsWith(`${href}/`);
}

export function Header() {
  const path = usePathname() || "/";
  return (
    <header className="site-header no-print">
      <div className="header-inner">
        <Link href="/" className="wordmark">
          EM AI Tools
        </Link>
        <nav className="nav" aria-label="Primary">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current(path, link.href) ? "page" : undefined}
              className={link.href.includes("aar-builder") ? "nav-aar" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
