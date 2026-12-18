"use client";

import { useEffect, useState } from "react";

const KEY = "em-sponsor-bar-hidden-until";
const WEEK = 7 * 24 * 60 * 60 * 1000;

export function SponsorBar({ href, label }: { href: string; label: string }) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const until = Number(localStorage.getItem(KEY) || 0);
    if (until > Date.now()) setOpen(false);
  }, []);
  if (!open) return null;
  return (
    <div className="sponsor-bar no-print">
      <span className="sponsor-kicker">Sponsor</span>
      <a href={href}>{label}</a>
      <button
        type="button"
        aria-label="Close sponsor bar"
        onClick={() => {
          localStorage.setItem(KEY, String(Date.now() + WEEK));
          document.documentElement.classList.add("sponsor-hidden");
          setOpen(false);
        }}
      >
        Close
      </button>
    </div>
  );
}
