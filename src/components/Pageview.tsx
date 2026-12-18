"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function Pageview() {
  const path = usePathname();
  useEffect(() => {
    if (!path || path.startsWith("/api") || path.startsWith("/go")) return;
    const controller = new AbortController();
    fetch("/api/pageview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ path }),
      signal: controller.signal,
    }).catch(() => undefined);
    return () => controller.abort();
  }, [path]);
  return null;
}
