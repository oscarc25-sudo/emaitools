"use client";

import dynamic from "next/dynamic";

const AarBuilder = dynamic(() => import("@/components/aar/AarBuilder"), {
  ssr: false,
  loading: () => <p>Loading the builder…</p>,
});

export function AarBuilderLoader() {
  return <AarBuilder />;
}
