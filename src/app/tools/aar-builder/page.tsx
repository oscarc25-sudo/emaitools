import { AarBuilderLoader } from "@/components/aar/AarBuilderLoader";
import { AAR_DISCLAIMER } from "@/lib/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "HSEEP After-Action Report builder",
  description:
    "A free browser-only HSEEP After-Action Report and Improvement Plan form. Drafts stay on your device.",
  alternates: { canonical: "/tools/aar-builder" },
  openGraph: { url: "/tools/aar-builder" },
};

export default function AarBuilderPage() {
  return (
    <main id="content" className="wrap builder-page">
      <p className="kicker">After-action reports</p>
      <h1>HSEEP After-Action Report builder</h1>
      <p className="lede">
        A step-by-step form for an After-Action Report / Improvement Plan, following the public HSEEP structure.
        No AI writing in this version.
      </p>
      <p className="device-note" role="note">
        <strong>Your data never leaves your device.</strong> Drafts are saved only in this browser.
      </p>
      <AarBuilderLoader />
      <p className="fine">{AAR_DISCLAIMER}</p>
      <noscript>This builder needs JavaScript. It runs in your browser and does not upload the report.</noscript>
    </main>
  );
}
